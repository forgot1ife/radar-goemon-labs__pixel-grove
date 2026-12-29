window.pixelBatch("7151-mono",[
function(){
const automatic_page_turner_mono = (() => {
  // 楽譜をめくる足踏みペダル機器　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) plot(x + dx, y + dy, c);
  }
  function rbox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
        const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
        if (dx * dx + dy * dy <= r * r + 0.8) {
          plot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }
  function pulse(t, start, dur) {
    if (t < start || t >= start + dur) return 0;
    return Math.sin((t - start) / dur * Math.PI);
  }

  function drawScene(t) {
    const lPress = pulse(t, 4, 12);
    const rPress = pulse(t, 28, 12);
    const lShift = Math.round(lPress * 5.5);
    const rShift = Math.round(rPress * 5.5);
    const ledBurst = Math.max(lPress, rPress);

    // Ground hatched contact shadow beneath chassis
    stamp(() => {
      rbox(18, 121, 138, 135, 9, (x, y) => (y % 2 === 0 || (x + y) % 3 === 0) ? BLACK : 0);
    }, 0, 0);

    // Matte-black rounded-corner dual pedal base chassis (3/4 elevated view)
    stamp(() => {
      // Lower thick rubber base wall (bold woodcut black with subtle left reflection edge)
      rbox(16, 82, 140, 127, 13, (x, y) => {
        if (y >= 119) return BLACK;
        if (x <= 21 && y > 86 && y < 116 && ((x + y) % 2 === 0)) return WHITE;
        return (x < 42 && y < 114 && bayer(x, y) < 0.25) ? WHITE : BLACK;
      });
      // Top rounded bezel deck plate (stark black casing with crisp white top bevel rim!)
      rbox(16, 57, 140, 111, 13, (x, y) => {
        if (y <= 59 || (y <= 61 && x < 105)) return WHITE;
        if (y <= 64) return bayer(x, y) < 0.65 ? WHITE : BLACK;
        if (y >= 107) return BLACK;
        return (x < 78 && bayer(x, y) < 0.22) ? WHITE : BLACK;
      });
      // Side rubber bumper notches
      box(17, 92, 4, 16, WHITE);
      box(135, 92, 4, 16, (x, y) => (y % 2 === 0 ? WHITE : BLACK));
      // Deeply recessed pedal mounting wells
      rbox(24, 65, 65, 105, 7, BLACK);
      rbox(91, 65, 132, 105, 7, BLACK);
    }, BLACK, 3);

    // Left & right rocker foot pedals (alternate clack press down!)
    function drawPedal(x0, x1, pressAmt, shiftY, isLeft) {
      stamp(() => {
        const topY = 62 + shiftY;
        const botY = 99 + shiftY;
        // Pedal side thickness edge shrinking into well when pressed
        rbox(x0, topY, x1, botY + 5, 7, BLACK);
        // Sloped ergonomic rubber tread face
        rbox(x0, topY, x1, botY, 7, (x, y) => {
          const lit = pressAmt > 0.35;
          if (y <= topY + 1) return WHITE;
          if (y <= topY + 3 && !lit) return bayer(x, y) < 0.78 ? WHITE : BLACK;
          // Raised horizontal anti-slip rubber grip ribs near top & bottom
          if ((y === topY + 7 || y === topY + 8 || y === botY - 8 || y === botY - 7) && x >= x0 + 7 && x <= x1 - 7) {
            return (y === topY + 7 || y === botY - 8) ? WHITE : BLACK;
          }
          if ((y === topY + 9 || y === botY - 6) && x >= x0 + 7 && x <= x1 - 7) {
            return BLACK;
          }
          // Subtle shaded diagonal grain distinguishing unpressed vs pressed depth
          const mid = (x0 + x1) * 0.5;
          const lum = lit ? (x < mid ? 0.28 : 0.14) : (x < mid ? 0.52 : 0.32);
          return bayer(x, y) < lum ? WHITE : BLACK;
        });

        // Bold crisp left/right geometric chevron page-turn arrow (zero text!)
        const mx = Math.round((x0 + x1) * 0.5);
        const my = Math.round((topY + botY) * 0.5);
        const dir = isLeft ? -1 : 1;
        for (let k = -6; k <= 6; k++) {
          const ax = mx + dir * (6 - Math.abs(k));
          box(ax - (dir > 0 ? 2 : 0), my + k, 4, 1, WHITE);
          if (pressAmt > 0.35) {
            plot(ax + dir * 2, my + k, WHITE);
          }
          plot(ax - dir * 3, my + k, BLACK);
        }
      }, BLACK, 3);
    }

    drawPedal(25, 64, lPress, lShift, true);
    drawPedal(92, 131, rPress, rShift, false);

    // Center glossy indicator lens housing with glowing wireless LED dome
    stamp(() => {
      rbox(69, 71, 87, 100, 5, BLACK);
      box(72, 73, 12, 2, WHITE);
      // Glowing circular LED bulb dome
      const lcx = 78, lcy = 84;
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        if (ledBurst > 0.35) {
          plot(lcx + dx, lcy + dy, WHITE);
        } else {
          const blink = (t % 24 < 12) ? 0.72 : 0.38;
          plot(lcx + dx, lcy + dy, (d < 3.4 || bayer(lcx + dx, lcy + dy) < blink) ? WHITE : BLACK);
        }
      }
      // Subtle glow burst rays hugging LED bezel when active
      if (ledBurst > 0.25) {
        box(71, 83, 2, 2, WHITE);
        box(83, 83, 2, 2, WHITE);
        box(77, 77, 2, 2, WHITE);
      }
      // Small lower silver mode stud
      box(76, 94, 4, 3, WHITE);
    }, BLACK, 2);

    // Animated expanding crisp wireless radio-wave arcs radiating upward from LED!
    function drawWaveArc(radius, thick) {
      const cx = 78, cy = 59;
      const steps = Math.max(24, Math.round(radius * 3.0));
      stamp(() => {
        for (let i = 0; i <= steps; i++) {
          const a = -Math.PI * 0.78 + (i / steps) * (Math.PI * 0.56);
          const wx = cx + Math.cos(a) * radius;
          const wy = cy + Math.sin(a) * radius;
          if (wx < 12 || wx > N - 13 || wy < 12) continue;
          box(wx - 1, wy - 1, thick, thick, WHITE);
        }
      }, BLACK, 2);
    }

    const wL = (t >= 5 && t < 20) ? (t - 5) / 15 : -1;
    const wR = (t >= 29 && t < 44) ? (t - 29) / 15 : -1;
    const waveP = wL >= 0 ? wL : wR;
    if (waveP >= 0) {
      const r1 = 12 + waveP * 32;
      const r2 = r1 - 12.5;
      if (r1 <= 44) drawWaveArc(r1, waveP < 0.5 ? 3 : 2);
      if (r2 >= 10 && r2 <= 36) drawWaveArc(r2, 3);

      // Small bright direction pulse chevron floating cleanly above pressed pedal
      const sideX = wL >= 0 ? 44 : 112;
      const liftY = Math.round(48 - waveP * 11);
      if (waveP < 0.8) {
        stamp(() => {
          const d = wL >= 0 ? -1 : 1;
          box(sideX - 1, liftY - 1, 3, 3, WHITE);
          box(sideX - d * 3 - 1, liftY - 4, 2, 2, WHITE);
          box(sideX - d * 3 - 1, liftY + 2, 2, 2, WHITE);
        }, BLACK, 2);
      }
    } else {
      // Crisp idle wireless signal arc visible even on standby frame 0
      drawWaveArc(12, 3);
      if (Math.sin(t / P * Math.PI * 4) >= -0.1) {
        drawWaveArc(22, 2);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return automatic_page_turner_mono;
},
function(){
const salted_lychee_cooler_mono = (() => {
  // 白い果肉入りの塩ライチドリンク　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) plot(x + dx, y + dy, c);
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin - r), y1 = Math.min(N - 4, yMax + r);
    const x0 = Math.max(3, xMin - r), x1 = Math.min(N - 4, xMax + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (layer[idx]) {
          main[idx] = layer[idx];
          continue;
        }
        if (r > 0) {
          for (let k = 0; k < offs.length; k++) {
            if (layer[(y + offs[k][1]) * N + (x + offs[k][0])]) {
              main[idx] = edgeCol;
              break;
            }
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const cx = 78;
    const bob1 = Math.sin(ph) * 2.5;
    const bob2 = Math.sin(ph + 2.2) * 2.2;
    const tilt = Math.sin(ph) * 1.4;

    // Hatched ground contact shadow beneath tumbler glass
    stamp(() => {
      for (let y = 128; y <= 139; y++) {
        for (let x = 38; x <= 118; x++) {
          const u = (x - cx) / 38.5, v = (y - 133.5) / 5.4;
          if (u * u + v * v <= 1 && (y % 2 === 0 || (x + y) % 3 === 0)) plot(x, y, BLACK);
        }
      }
    }, 0, 0);

    function halfW(y) {
      const v = (y - 50) / 80;
      return 43.0 - Math.pow(Math.max(0, v), 0.92) * 9.5;
    }

    // Tapered crystal-clear short tumbler glass, milky juice, ice cubes & plump lychees
    stamp(() => {
      // Back rim ellipse interior wall
      for (let y = 39; y <= 59; y++) {
        for (let x = 34; x <= 122; x++) {
          const u = (x - cx) / 42.5, v = (y - 49.5) / 9.5;
          if (u * u + v * v <= 1) {
            const dark = v < -0.25 ? bayer(x, y) < 0.55 : bayer(x, y) < 0.22;
            plot(x, y, dark ? BLACK : WHITE);
          }
        }
      }

      // Main glass tumbler body with milky lychee juice gradient
      for (let y = 48; y <= 131; y++) {
        const hw = halfW(y);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y > 122 && y > 123.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 7.8) continue;
          const ov = (y - 49.5) / 9.5;
          if (y < 50 && u * u + ov * ov > 1) continue;

          const liquidY = 63 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.8 + u * tilt;
          const isSideGlass = Math.abs(u) > 0.85;
          const isHeavyBase = y >= 114.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;

          if (isHeavyBase) {
            // Heavy crystal glass bottom with stark internal refraction contrast!
            const reflBand = y >= 116 && y <= 119 && Math.abs(u) < 0.68;
            const darkBand = y >= 121 && y <= 126 && Math.abs(u) < 0.78;
            const isBlack = !reflBand && (darkBand || bayer(x, y) > (Math.abs(u) > 0.65 ? 0.75 : 0.35));
            plot(x, y, isBlack ? BLACK : WHITE);
            continue;
          }
          if (isSideGlass) {
            const dark = u > 0.88 && bayer(x, y) < 0.62;
            plot(x, y, dark ? BLACK : WHITE);
            continue;
          }
          if (y < liquidY) {
            plot(x, y, (u < -0.55 || ((x + y) % 5 === 0)) ? WHITE : BLACK);
          } else {
            // Cool airy milky salted lychee juice fading slightly darker toward bottom
            const depth = (y - liquidY) / 54;
            let lum = 0.90 - depth * 0.42;
            if (u > 0.55) lum -= 0.16;
            if (y < liquidY + 3.0) lum = 1.0;
            const isBlack = bayer(x, y) > lum;
            plot(x, y, isBlack ? BLACK : WHITE);
          }
        }
      }

      // Soft meniscus oval surface visible across top of drink
      for (let y = 55; y <= 73; y++) {
        for (let x = 41; x <= 115; x++) {
          const u = (x - cx) / 36.2, v = (y - (62.8 + u * tilt)) / 7.2;
          const d2 = u * u + v * v;
          if (d2 <= 1) {
            const rim = d2 > 0.80 && d2 < 0.94;
            plot(x, y, rim ? BLACK : WHITE);
          }
        }
      }

      // Crisp pale translucent ice cubes bobbing gently at top
      function iceCube(ix, iy, sz) {
        const x0 = Math.round(ix - sz), y0 = Math.round(iy - sz);
        for (let dy = 0; dy < sz * 2; dy++) {
          for (let dx = 0; dx < sz * 2; dx++) {
            if ((dx === 0 || dx === sz * 2 - 1) && (dy === 0 || dy === sz * 2 - 1)) continue;
            const border = dx <= 1 || dy <= 1 || dx >= sz * 2 - 2 || dy >= sz * 2 - 2;
            const innerHi = (dx >= 2 && dx <= 4 && dy >= 2 && dy <= sz * 2 - 5);
            const innerShade = (dx >= sz * 2 - 4 || dy >= sz * 2 - 4) && !border;
            let c = WHITE;
            if (dx === sz * 2 - 1 || dy === sz * 2 - 1 || dx === 0 || dy === 0) c = BLACK;
            else if (innerHi) c = WHITE;
            else if (innerShade) c = bayer(x0 + dx, y0 + dy) < 0.55 ? BLACK : WHITE;
            else if (dx + dy === sz * 2 - 2 && dx > 3 && dx < sz * 2 - 4) c = BLACK;
            plot(x0 + dx, y0 + dy, c);
          }
        }
      }
      iceCube(59, 67 + bob1, 11);
      iceCube(96, 78 + bob2, 9);

      // Two plump pearl-white peeled lychee fruits (soft shaded flesh, ZERO dark pupils!)
      function lychee(lx, ly, r) {
        for (let y = Math.floor(ly - r); y <= Math.ceil(ly + r); y++) {
          for (let x = Math.floor(lx - r); x <= Math.ceil(lx + r); x++) {
            const u = (x - lx) / r, v = (y - ly) / r;
            const d2 = u * u + v * v;
            if (d2 > 1) continue;
            const z = Math.sqrt(1 - d2);
            let lum = 0.25 + 0.85 * Math.max(0, -0.35 * u - 0.50 * v + 0.72 * z);
            // Delicate stippled contour shading & shallow stem dimple (never dark eye dot!)
            if (d2 > 0.86) lum = 0.0;
            if (Math.hypot(u - 0.35, v + 0.25) < 0.22) lum = 0.35;
            const spec = Math.hypot(u + 0.30, v + 0.34) < 0.28;
            const isBlack = !spec && bayer(x, y) > lum * 1.15;
            plot(x, y, isBlack ? BLACK : WHITE);
          }
        }
      }
      lychee(76, 89 - bob1 * 0.6, 13.2);
      lychee(90, 105 + bob2 * 0.5, 11.2);

      // Glossy glass front rim arc + frosty sea-salt rim crust!
      for (let x = 35; x <= 121; x++) {
        const u = (x - cx) / 43.0;
        if (Math.abs(u) > 1) continue;
        const drop = Math.sqrt(1 - u * u) * 8.6;
        plot(x, 49.5 + drop, WHITE);
        plot(x, 51.0 + drop, BLACK);
        plot(x, 49.5 - drop * 0.9, BLACK);
        plot(x, 50.8 - drop * 0.9, WHITE);
        // Sparkling sea-salt crystal frosting clustered on left curve rim
        if (x >= 38 && x <= 71 && ((x * 7) % 5 !== 0)) {
          box(x, Math.round(47.5 + drop), 2, 2, WHITE);
          if ((x % 4) === 0) plot(x - 1, 46.5 + drop, BLACK);
          if ((x % 3) === 0) plot(x + 1, 49.5 + drop, BLACK);
        }
      }

      // Tall crisp specular glass reflection stripes running down left & right walls
      for (let y = 59; y <= 115; y++) {
        const lx = Math.round(cx - halfW(y) + 5.5);
        box(lx, y, 3, 1, WHITE);
        plot(lx - 1, y, BLACK);
        const rx = Math.round(cx + halfW(y) - 5.2);
        if (y % 2 === 0 && y > 66 && y < 109) box(rx, y, 2, 1, WHITE);
      }
    }, BLACK, 3);

    // Graceful separate two-leaf fresh mint sprig perched cleanly on upper-right rim!
    const mintSway = Math.sin(ph + 0.5) * 1.6;
    stamp(() => {
      // Short stem anchoring nicely into ice
      for (let k = 0; k < 10; k++) {
        box(82 + k * 0.5, 51 - k * 0.8, 2, 2, BLACK);
      }
      function mintLeaf(sx, sy, angle, len, wid) {
        const ca = Math.cos(angle), sa = Math.sin(angle);
        for (let i = 0; i <= len; i++) {
          const u = i / len;
          const waveEdge = Math.sin(u * 18) * 0.45;
          const hw = Math.sin(Math.pow(u, 0.78) * Math.PI) * wid + waveEdge;
          for (let j = -Math.ceil(hw); j <= Math.ceil(hw); j++) {
            const lx = sx + ca * i - sa * j;
            const ly = sy + sa * i + ca * j;
            let c;
            if (Math.abs(j) < 0.7 && u < 0.82) c = WHITE; // crisp bright midrib vein
            else if (j < 0) c = ((Math.floor(i + j * 0.6) % 5 === 0) ? BLACK : WHITE); // sunlit engraved upper half
            else c = ((Math.floor(i - j * 0.6) % 3 === 0) ? WHITE : BLACK); // darker hatched lower half
            plot(lx, ly, c);
          }
        }
      }
      // Arching right leaf + curving upper-left leaf with clean transparent separation!
      mintLeaf(86, 43 + mintSway * 0.4, -0.32 + mintSway * 0.04, 32, 8.6);
      mintLeaf(84, 43 + mintSway * 0.4, -2.18 + mintSway * 0.04, 29, 7.8);
    }, BLACK, 3);

    // Chilled condensation water droplets rolling & gleaming down outside glass
    const d1Y = 73 + ((t * 1.1) % 34);
    const d2Y = 82 + (((t + 20) * 0.9) % 30);
    const drops = [
      [44, Math.min(110, d1Y)],
      [103, Math.min(112, d2Y)],
      [60, 100],
      [96, 71]
    ];
    for (const [dx, dy] of drops) {
      box(dx - 1, dy - 1, 4, 5, BLACK);
      box(dx, dy, 2, 2, WHITE);
      plot(dx + 1, dy + 2, WHITE);
    }

    // Crisp frosty cool shimmer stars twinkling beside glass
    const s1 = Math.sin(ph * 2);
    if (s1 > 0.18) glint(31, 67, s1 > 0.65 ? 7 : 4);
    const s2 = Math.sin(ph * 2 + 2.2);
    if (s2 > 0.22) glint(122, 94, s2 > 0.68 ? 5 : 3);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salted_lychee_cooler_mono;
},
function(){
const tram_overhead_catenary_mono = (() => {
  // 路面電車を支える装飾架線柱　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
      plot(x + dx, y + dy, typeof c === "function" ? c(x + dx, y + dy) : c);
    }
  }
  function stroke(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) plot(x, y, c);
      else {
        const rr = Math.ceil(rad);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) plot(x + dx, y + dy, c);
        }
      }
    }
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
      if (Math.abs(i) <= Math.floor(r * 0.45)) {
        plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
        plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  function drawScene(t) {
    const cx = 78;

    // Ground hatched shadow beneath cast-iron plinth
    stamp(() => {
      box(55, 134, 46, 5, (x, y) => (y % 2 === 0 || (x & 1) === 0) ? BLACK : 0);
    }, 0, 0);

    // Taut steel overhead catenary wires & sagging messenger wire (trimmed cleanly inside margins!)
    stamp(() => {
      // Lower contact wire
      stroke(18, 66, 138, 66, BLACK, 2);
      stroke(18, 64, 138, 64, WHITE, 1);
      // Gently sagging parabolic upper messenger wire
      for (let x = 18; x <= 138; x++) {
        const seg = x < cx ? (x - 24) / (cx - 24) : (x - cx) / (132 - cx);
        const sag = (1 - Math.pow(Math.max(-1.2, Math.min(1.2, seg * 2 - 1)), 2)) * 7.2;
        box(x, Math.round(41 + sag), 1, 2, BLACK);
      }
      // Vertical dropper hanger clips linking messenger wire to contact wire
      for (const hx of [36, 55, 101, 120]) {
        const seg = hx < cx ? (hx - 24) / (cx - 24) : (hx - cx) / (132 - cx);
        const sag = (1 - Math.pow(seg * 2 - 1, 2)) * 7.2;
        stroke(hx, Math.round(41 + sag), hx, 64, BLACK, 2);
      }
    }, 0, 0);

    // Ornate deep-green cast-iron central pole & sweeping symmetrical arch truss arms
    stamp(() => {
      // Fluted stepped cast-iron plinth base
      box(60, 126, 36, 9, (x, y) => (x >= 63 && x <= 68 && y > 126 && y < 134) || (x === 73 && y % 2 === 0) ? WHITE : BLACK);
      box(64, 115, 28, 11, (x, y) => (x >= 66 && x <= 70) || (x === 75 && y % 2 === 0) ? WHITE : BLACK);
      box(67, 104, 22, 11, (x, y) => (x >= 69 && x <= 72) || (x === 77 && y % 2 === 0) ? WHITE : BLACK);
      // Decorative collar molding rings with rivet studs
      box(62, 113, 32, 4, (x, y) => y === 113 ? WHITE : BLACK);
      box(65, 114, 3, 2, WHITE); box(88, 114, 3, 2, WHITE);
      box(64, 102, 28, 4, (x, y) => y === 102 ? WHITE : BLACK);
      box(67, 95, 22, 4, (x, y) => y === 95 ? WHITE : BLACK);

      // Tall slender dark cast-iron central shaft
      box(73, 30, 11, 72, (x, y) => {
        if (x === 74 || x === 75) return WHITE;
        if (x === 78 && y % 3 === 0) return WHITE;
        return BLACK;
      });
      // Mid-shaft collar band & finial spear spire top
      box(69, 61, 19, 5, (x, y) => y === 61 ? WHITE : BLACK);
      box(71, 62, 3, 2, WHITE); box(83, 62, 3, 2, WHITE);
      box(71, 29, 15, 4, (x, y) => y === 29 ? WHITE : BLACK);
      box(74, 22, 9, 7, (x, y) => x <= 77 ? WHITE : BLACK);
      stroke(78, 18, 78, 23, WHITE, 2);

      // Sweeping ornate wrought-iron arch truss bracket arms (left & right!)
      for (const dir of [-1, 1]) {
        const xEnd = cx + dir * 54;
        // Upper horizontal chord bar
        stroke(cx + dir * 5, 40, xEnd, 40, WHITE, 3);
        stroke(cx + dir * 5, 43, xEnd, 43, BLACK, 2);
        // Sweeping concave lower iron arch brace
        for (let i = 0; i <= 54; i++) {
          const u = i / 54;
          const ax = cx + dir * (5 + u * 49);
          const ay = 78 - Math.pow(u, 0.58) * 34;
          box(ax - 1, ay - 1, 3, 4, BLACK);
          if (i < 42) plot(ax, ay - 1, WHITE);
        }
        // Decorative wrought-iron scroll ring tucked inside each arch
        const rcx = cx + dir * 25, rcy = 54, rr = 7.5;
        for (let k = 0; k < 36; k++) {
          const a = k / 36 * Math.PI * 2;
          box(rcx + Math.cos(a) * rr - 1, rcy + Math.sin(a) * rr - 1, 2, 2, Math.sin(a) < 0 ? WHITE : BLACK);
        }
        // Small outer diamond ornament + vertical tie tip cap
        const sx = cx + dir * 41;
        box(sx - 1, 48, 3, 4, WHITE);
        box(xEnd - (dir > 0 ? 3 : 0), 38, 4, 9, BLACK);
        box(xEnd - 1, 36, 3, 3, WHITE);
      }
    }, BLACK, 3);

    // Ribbed crisp white ceramic porcelain insulators hanging beneath bracket tips
    for (const ix of [24, 132]) {
      stamp(() => {
        box(ix - 3, 48, 7, 13, WHITE);
        box(ix - 5, 50, 11, 2, WHITE);
        box(ix - 5, 52, 11, 2, BLACK);
        box(ix - 5, 55, 11, 2, WHITE);
        box(ix - 5, 57, 11, 2, BLACK);
        box(ix - 2, 61, 5, 4, BLACK);
        // Suspension clamp onto wire
        box(ix - 3, 62, 7, 3, WHITE);
        plot(ix + 3, 63, BLACK);
      }, BLACK, 2);
    }

    // Re-draw crisp continuous taut contact wire cleanly over clamps
    stroke(19, 66, 137, 66, BLACK, 2);
    stroke(19, 64, 137, 64, WHITE, 1);

    // Fast electric discharge comet bolt zipping left-to-right across contact wire!
    const cycle = t % 24;
    if (cycle < 22) {
      const boltX = 24 + (cycle / 22) * 108;
      stamp(() => {
        // Tapered white electric flare comet streaking along wire
        for (let k = 0; k < 24; k++) {
          const tx = boltX - k;
          if (tx < 19 || tx > 137) continue;
          if (k < 12) box(tx, 63, 2, 4, WHITE);
          else if (k < 20 && (k % 2 === 0)) box(tx, 64, 2, 2, WHITE);
          else if (k % 3 === 0) plot(tx, 64, WHITE);
        }
        // Crisp jagged electric mini-arc popping off wire tip
        const jag = (t & 1) ? 2 : -2;
        stroke(boltX, 64, boltX + jag, 56, WHITE, 2);
        stroke(boltX + jag, 56, boltX - jag, 52, WHITE, 1);
        stroke(boltX, 66, boltX - jag, 73, WHITE, 2);
      }, BLACK, 2);

      // Brief explosive diamond flash star when passing under either ceramic insulator!
      if (Math.abs(boltX - 24) < 9 || Math.abs(boltX - 132) < 9) {
        glint(boltX, 64, 10);
      } else {
        glint(boltX, 64, 5);
      }
    }

    // Subtle alternating quiet spark glint on porcelain insulators
    const qg = Math.sin(t / P * Math.PI * 2);
    if (qg > 0.35) {
      glint(24, 62, 3);
      glint(132, 62, qg > 0.65 ? 4 : 3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tram_overhead_catenary_mono;
},
function(){
const windmill_marsh_sunrise_mono = (() => {
  // 朝焼けに染まる湿原の風車群　12fps・48コマ（丸角風景フレーム）
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const X0 = 13, Y0 = 17, X1 = 142, Y1 = 138, R = 14;
  function inCard(x, y, pad = 0) {
    const ix0 = X0 + pad, iy0 = Y0 + pad, ix1 = X1 - pad, iy1 = Y1 - pad;
    if (x < ix0 || x > ix1 || y < iy0 || y > iy1) return false;
    const r = Math.max(2, R - pad);
    const dx = x < ix0 + r ? ix0 + r - x : x > ix1 - r ? x - (ix1 - r) : 0;
    const dy = y < iy0 + r ? iy0 + r - y : y > iy1 - r ? y - (iy1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.6;
  }
  function spx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (inCard(ix, iy, 5)) main[iy * N + ix] = c;
  }
  function sline(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) spx(x, y, c);
      else {
        const rr = Math.ceil(rad);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) spx(x + dx, y + dy, c);
        }
      }
    }
  }

  function drawWindmill(cx, baseY, h, baseW, topW, bladeLen, angle, rimRight) {
    const topY = baseY - h;
    // Tapered silhouette tower with crisp sunrise rim line
    for (let y = Math.round(topY); y <= Math.round(baseY); y++) {
      const v = (y - topY) / h;
      const hw = topW + (baseW - topW) * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        let c = BLACK;
        if (rimRight && x === Math.round(cx + hw)) c = WHITE;
        if (!rimRight && x === Math.round(cx - hw)) c = WHITE;
        spx(x, y, c);
      }
    }
    // Rounded windmill cap roof
    for (let dy = -6; dy <= 0; dy++) {
      const hw = topW + 1.2 - Math.abs(dy) * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        spx(x, topY + dy, dy === -6 ? WHITE : BLACK);
      }
    }
    // Glowing bright white slit on hero mill tower
    if (h >= 30) {
      spx(cx, baseY - Math.round(h * 0.42), WHITE);
      spx(cx + 1, baseY - Math.round(h * 0.42), WHITE);
      spx(cx, baseY - Math.round(h * 0.42) + 1, WHITE);
      spx(cx, baseY - Math.round(h * 0.42) + 2, WHITE);
      spx(cx + 1, baseY - Math.round(h * 0.42) + 2, WHITE);
    }

    // Four rotating slatted wooden lattice sails rotating smoothly!
    const hubX = cx, hubY = topY + 2;
    for (let i = 0; i < 4; i++) {
      const a = angle + i * Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca;
      // Solid central spar arm
      sline(hubX, hubY, hubX + ca * bladeLen, hubY + sa * bladeLen, BLACK, bladeLen >= 22 ? 2 : 1);
      // Slatted sail lattice wing flanking one edge of each spar
      const sailW = bladeLen >= 22 ? 6.0 : 3.8;
      for (let k = 5.5; k <= bladeLen; k += 2.2) {
        const bx = hubX + ca * k, by = hubY + sa * k;
        sline(bx, by, bx + px0 * sailW, by + py0 * sailW, BLACK, 1);
        if (Math.floor(k) % 4 === 0 && sailW > 4.5) {
          spx(bx + px0 * sailW, by + py0 * sailW, WHITE);
        }
      }
      sline(hubX + ca * 5.5 + px0 * sailW, hubY + sa * 5.5 + py0 * sailW,
            hubX + ca * bladeLen + px0 * sailW, hubY + sa * bladeLen + py0 * sailW,
            BLACK, 1);
    }
    spx(hubX, hubY, WHITE);
    spx(hubX + 1, hubY, WHITE);
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const horizonY = 96;
    const sunX = 78, sunY = 89;
    const cloudOff = Math.round(t / P * 42);

    // 1. Crisp double-bordered rounded postcard frame
    for (let y = Y0 - 3; y <= Y1 + 3; y++) {
      for (let x = X0 - 3; x <= X1 + 3; x++) {
        if (inCard(x, y, 0) && !inCard(x, y, 5)) {
          const innerWhite = inCard(x, y, 3) && !inCard(x, y, 5);
          main[y * N + x] = innerWhite ? WHITE : BLACK;
        } else if (inCard(x, y, -3) && !inCard(x, y, 0)) {
          main[y * N + x] = BLACK;
        }
      }
    }

    // 2. Woodblock engraved sunrise sky fading downward from dark dusk top to bright white horizon!
    for (let y = Y0 + 5; y < horizonY; y++) {
      const v = (y - (Y0 + 5)) / (horizonY - (Y0 + 5));
      for (let x = X0 + 5; x <= X1 - 5; x++) {
        if (!inCard(x, y, 5)) continue;
        const dSun = Math.hypot((x - sunX) / 48, (y - sunY) / 32);
        const lum = Math.max(0, Math.min(1.0, Math.pow(v, 0.78) * 1.05 + Math.max(0, 1 - dSun) * 0.42));
        // Classic horizontal engraving lines mixed with airy Bayer 4x4 halftone!
        const horizLine = (y % 4 === 0) && lum < 0.72;
        const isBlack = horizLine ? (bayer(x, y) > lum * 0.85) : (bayer(x, y) > lum * 1.15);
        main[y * N + x] = isBlack ? BLACK : WHITE;
      }
    }

    // 3. Stark luminous white rising sun disc peeking up over distant marsh ridge
    for (let y = 71; y < horizonY; y++) {
      for (let x = 56; x <= 100; x++) {
        const d = Math.hypot(x - sunX, y - sunY);
        if (d <= 15.8) spx(x, y, WHITE);
        else if (d <= 17.5 && ((x + y) % 2 === 0)) spx(x, y, WHITE);
      }
    }

    // 4. Slowly drifting slender morning clouds (white sunlit tops, thin shaded under-edge)
    const clouds = [
      { bx: 38, y: 42, w: 28 },
      { bx: 102, y: 35, w: 24 },
      { bx: 64, y: 58, w: 36 }
    ];
    for (const cl of clouds) {
      for (let dx = -cl.w; dx <= cl.w; dx++) {
        const span = X1 - X0 - 14;
        const cx = X0 + 7 + (((cl.bx + dx + cloudOff) % span) + span) % span;
        const k = 1 - Math.abs(dx) / cl.w;
        if (k < 0.14) continue;
        spx(cx, cl.y, WHITE);
        if (k > 0.30) spx(cx, cl.y + 1, WHITE);
        if (k > 0.55) spx(cx, cl.y + 2, WHITE);
        spx(cx, cl.y + (k > 0.55 ? 3 : 2), BLACK);
      }
    }

    // 5. Shimmering marsh pond water below horizon with rippling vertical sunrise reflection column!
    for (let y = horizonY; y <= Y1 - 5; y++) {
      const v = (y - horizonY) / (Y1 - 5 - horizonY);
      for (let x = X0 + 5; x <= X1 - 5; x++) {
        if (!inCard(x, y, 5)) continue;
        // Woodblock horizontal water waves darkening toward foreground
        const waterDark = v > 0.55 ? (y % 3 !== 0) : (y % 2 === 0);
        let c = (waterDark || bayer(x, y) > (0.48 - v * 0.35)) ? BLACK : WHITE;

        // Rippling bright white sunrise reflection path down center of pond
        const w1 = Math.sin(y * 0.55 - ph * 2) * 6.0;
        const w2 = Math.sin(y * 1.1 + ph * 2) * 3.2;
        const distX = Math.abs(x - (sunX + w1 * 0.45 + w2 * 0.35));
        const maxRefW = 6.5 + (1 - v) * 18.0 + Math.sin(y * 0.9 - ph) * 3.5;
        const dash = ((Math.floor(x * 0.18 + y * 0.45 - ph) % 3) !== 0) || distX < 5.0;
        if (distX < maxRefW && dash && (y % 2 === 0 || (distX < maxRefW * 0.50))) {
          c = WHITE;
        }
        main[y * N + x] = c;
      }
    }

    // Distant marsh horizon bank silhouette line
    for (let x = X0 + 5; x <= X1 - 5; x++) {
      const hBump = Math.round(Math.sin(x * 0.085) * 2.4 + Math.cos(x * 0.16) * 1.5);
      for (let y = horizonY - 2 + hBump; y <= horizonY + 2; y++) spx(x, y, BLACK);
    }

    // 6. Three graceful silhouette windmills rotating together!
    const bladeAng = ph;
    drawWindmill(60, horizonY, 22, 6.8, 3.0, 15.8, bladeAng + 0.45, true);
    drawWindmill(37, horizonY + 4, 33, 9.8, 4.0, 22.0, bladeAng + 0.15, true);
    drawWindmill(106, horizonY + 6, 42, 12.2, 4.8, 28.0, bladeAng, false);

    // 7. Two tiny distant gliding birds flapping gently across morning sky
    for (let b = 0; b < 2; b++) {
      const bx = 30 + ((t * 2 + b * 52) % 98);
      const by = 34 + b * 11 + Math.round(Math.sin(ph * 2 + b) * 2.5);
      const wing = Math.sin(ph * 4 + b * 1.5) > 0 ? -2 : 2;
      sline(bx, by, bx - 3, by + wing, BLACK, 1);
      sline(bx, by, bx + 3, by + wing, BLACK, 1);
    }

    // 8. Foreground gently swaying marsh reeds & cattails framing lower corners
    const sway = Math.sin(ph) * 3.2;
    const reeds = [
      { x: 22, h: 33, c: false }, { x: 28, h: 42, c: true }, { x: 35, h: 27, c: false },
      { x: 43, h: 24, c: false }, { x: 52, h: 17, c: false },
      { x: 100, h: 19, c: false }, { x: 111, h: 29, c: false },
      { x: 121, h: 40, c: true }, { x: 128, h: 33, c: false }, { x: 134, h: 26, c: false }
    ];
    for (let i = 0; i < reeds.length; i++) {
      const rd = reeds[i];
      const sw = sway * (0.6 + (i % 3) * 0.25);
      for (let k = 0; k <= rd.h; k++) {
        const u = k / rd.h;
        const rx = rd.x + sw * u * u;
        const ry = Y1 - 5 - k;
        spx(rx, ry, BLACK);
        spx(rx + 1, ry, BLACK);
        if (rd.c && k >= rd.h - 9 && k <= rd.h - 2) {
          spx(rx - 1, ry, BLACK);
          spx(rx + 2, ry, BLACK);
          if (k === rd.h - 5) spx(rx + 2, ry, WHITE);
        }
      }
    }
    // Foreground marsh bank strip anchoring reeds at bottom edge
    for (let x = X0 + 5; x <= X1 - 5; x++) {
      spx(x, Y1 - 5, BLACK);
      spx(x, Y1 - 6, BLACK);
      if (x < 56 || x > 96) {
        spx(x, Y1 - 7, BLACK);
        spx(x, Y1 - 8, BLACK);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windmill_marsh_sunrise_mono;
},
function(){
const moth_feathery_antennae_mono = (() => {
  // 羽根状のふわふわ蛾の触角　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) plot(x + dx, y + dy, c);
  }
  function stroke(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) plot(x, y, c);
      else {
        const rr = Math.ceil(rad);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) plot(x + dx, y + dy, c);
        }
      }
    }
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
      if (Math.abs(i) <= Math.floor(r * 0.45)) {
        plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
        plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  // Draw one graceful feathery silk-moth pectinate antenna
  function drawAntenna(dir, phase, shimmerU) {
    stamp(() => {
      const steps = 48;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const wave = Math.sin(phase - u * 2.9) * (u * u * 7.2);
        const flare = Math.pow(u, 0.78) * 46.5 + Math.sin(u * Math.PI) * 5.8;
        const cx = 78 + dir * (7.2 + flare + wave * 0.55);
        const cy = 117 - Math.sin(u * Math.PI * 0.58) * 79.0 + Math.pow(u, 2.3) * 13.5 + wave * 0.35;
        pts.push([cx, cy]);
      }

      // Fine lush comb-like feathery barbs fanning from both sides of the curved shaft
      for (let i = 3; i < steps; i++) {
        if (i % 2 !== 0 && i !== steps - 1) continue;
        const u = i / steps;
        const p = pts[i];
        const q = pts[i + 1];
        const tx = q[0] - pts[i - 1][0], ty = q[1] - pts[i - 1][1];
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;

        const env = Math.sin(Math.pow(u, 0.85) * Math.PI) * (1 - Math.pow(u, 3.0) * 0.35);
        const outerLen = 3.8 + env * 18.8;
        const innerLen = 3.2 + env * 15.2;
        const flutter = Math.sin(phase * 2 - u * 5.0) * 1.4;
        const isGlint = Math.abs(u - shimmerU) < 0.14;

        // Outer feathery barb curving gently forward
        const ox = p[0] + nx * dir * outerLen + tx / tl * (2.6 + flutter);
        const oy = p[1] + ny * dir * outerLen + ty / tl * 3.0 - 1.8;
        stroke(p[0], p[1], ox, oy, WHITE, isGlint ? 3 : 2);
        // Subtle engraved dark mid-stripe shadow near root for woodcut fluff texture
        if (!isGlint) {
          stroke(p[0] + nx * dir * 2.5, p[1] + ny * dir * 2.5 + 1, p[0] + nx * dir * (outerLen * 0.45), p[1] + ny * dir * (outerLen * 0.45) + 1, BLACK, 1);
        }

        // Inner feathery barb curving gracefully inward (luminous white plume with soft root shadow!)
        const ix = p[0] - nx * dir * innerLen + tx / tl * (2.0 - flutter * 0.5);
        const iy = p[1] - ny * dir * innerLen + ty / tl * 2.6 - 1.2;
        stroke(p[0], p[1], ix, iy, WHITE, isGlint ? 3 : 2);
        if (!isGlint) {
          stroke(p[0] - nx * dir * 2.2, p[1] - ny * dir * 2.2 + 1, p[0] - nx * dir * (innerLen * 0.45), p[1] - ny * dir * (innerLen * 0.45) + 1, BLACK, 1);
        }
      }

      // Sculpted central curving shaft drawn on top of barb roots
      for (let i = 1; i < pts.length; i++) {
        const u = i / steps;
        const isGlint = Math.abs(u - shimmerU) < 0.16;
        stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], WHITE, u < 0.55 ? 4 : 2);
        if (!isGlint && u < 0.65) {
          plot(pts[i][0] + dir * 1.6, pts[i][1] + 1.5, BLACK);
        }
      }
      // Curled tip plume tuft
      const tip = pts[pts.length - 1];
      box(tip[0] - 1, tip[1] - 1, 3, 3, WHITE);
    }, BLACK, 2);
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const shL = ((t % 36) / 36);
    const shR = (((t + 18) % 36) / 36);

    drawAntenna(-1, ph, shL);
    drawAntenna(1, ph + 1.9, shR);

    // Sculpted velvety tufted moth forehead collar anchoring the antenna pair
    stamp(() => {
      for (let y = 110; y <= 137; y++) {
        const v = (y - 110) / 27;
        const hw = 24.0 - Math.pow(Math.abs(v - 0.35), 1.4) * 18.0;
        for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
          const u = (x - 78) / hw;
          const fluff = Math.sin(u * 9) * 1.8;
          if (v < 0.18 + fluff * 0.06) continue;
          // Velvety woodblock fur hatching transitioning from bright crown to dark collar base
          const fur = ((x * 3 + y) % 5 === 0) ? 0.16 : 0;
          const lum = 0.72 - 0.28 * u - 0.58 * v + (Math.abs(u) < 0.35 && v < 0.5 ? 0.25 : 0) - fur;
          plot(x, y, bayer(x, y) < lum ? WHITE : BLACK);
        }
      }
      // Two bright round golden-white antenna socket buds at collar corners
      for (const sx of [69, 87]) {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) plot(sx + dx, 117 + dy, (dx + dy <= 1) ? WHITE : BLACK);
        }
      }
    }, BLACK, 3);

    // Delicate floating pollen/scent sparkle motes drifting past
    const m1 = Math.sin(ph * 2);
    if (m1 > 0.14) glint(78 + Math.sin(ph) * 9, 55 - Math.round(m1 * 7), m1 > 0.62 ? 6 : 3);
    const m2 = Math.sin(ph * 2 + 2.2);
    if (m2 > 0.22) glint(32, 41 + Math.round(m2 * 5), 5);
    const m3 = Math.sin(ph * 2 + 4.4);
    if (m3 > 0.22) glint(124, 43 + Math.round(m3 * 5), 5);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moth_feathery_antennae_mono;
},
function(){
const brass_botanical_mobile_mono = (() => {
  // 真鍮の葉が巡る吊り下げ飾り　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function part(fn, edgeCol = K, thick = 2.6) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function seg(x0, y0, x1, y1, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0.3) px(x, y, c);
      else {
        for (let dy = -rr; dy <= rr; dy++) {
          for (let dx = -rr; dx <= rr; dx++) {
            if (dx * dx + dy * dy <= r2) px(x + dx, y + dy, c);
          }
        }
      }
    }
  }

  function curve(x0, y0, cx, cy, x1, y1, c, r = 0.6) {
    const n = Math.max(20, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    let px0 = x0, py0 = y0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      seg(px0, py0, x, y, c, r);
      px0 = x; py0 = y;
    }
  }

  function bead(cx, cy, r) {
    part(() => {
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r + 0.35) continue;
          const z = Math.sqrt(Math.max(0, r * r - d2)) / r;
          const u = dx / r, v = dy / r;
          const l = -0.48 * u - 0.6 * v + 0.64 * z;
          if (l > 0.72) px(cx + dx, cy + dy, W);
          else if (l < 0.08) px(cx + dx, cy + dy, K);
          else px(cx + dx, cy + dy, bayer(Math.round(cx + dx), Math.round(cy + dy)) < (1 - l) * 0.9 ? K : W);
        }
      }
    }, K, 1.8);
  }

  function sparkle(cx, cy, r, overLight) {
    const ir = Math.round(r);
    if (ir < 2) return;
    if (overLight) {
      for (let i = -ir - 1; i <= ir + 1; i++) {
        plotMain(cx + i, cy, K);
        plotMain(cx, cy + i, K);
      }
      for (let j = -ir; j <= ir; j++) {
        for (let i = -ir; i <= ir; i++) {
          if (Math.abs(i) + Math.abs(j) <= 3) plotMain(cx + i, cy + j, K);
        }
      }
      for (let i = -ir + 1; i <= ir - 1; i++) {
        plotMain(cx + i, cy, W);
        plotMain(cx, cy + i, W);
      }
      plotMain(cx, cy, W);
    } else {
      for (let i = -ir - 1; i <= ir + 1; i++) {
        for (let d = -1; d <= 1; d++) {
          plotMain(cx + i, cy + d, K);
          plotMain(cx + d, cy + i, K);
        }
      }
      for (let i = -ir; i <= ir; i++) {
        plotMain(cx + i, cy, W);
        plotMain(cx, cy + i, W);
      }
      plotMain(cx - 1, cy - 1, W);
      plotMain(cx + 1, cy - 1, W);
      plotMain(cx - 1, cy + 1, W);
      plotMain(cx + 1, cy + 1, W);
    }
  }

  function drawLeaf(cx, cy, w, h, tilt, sheen, dim, outlineThick) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rr = Math.ceil(Math.max(w, h)) + 4;
    part(() => {
      for (let ly = -rr; ly <= rr; ly++) {
        for (let lx = -rr; lx <= rr; lx++) {
          const u0 = lx * ca + ly * sa;
          const v0 = -lx * sa + ly * ca;
          const v = v0 / h;
          if (v < -1 || v > 1) continue;
          const profile = Math.pow(Math.max(0, 1 - v * v), 0.78) * (1 - 0.2 * v);
          const hw = w * profile;
          if (Math.abs(u0) > hw + 0.15) continue;
          const un = hw > 0.05 ? u0 / hw : 0;
          const sx = Math.round(cx + lx), sy = Math.round(cy + ly);

          // 打ち出しの凹凸・光沢スイープ・左上からの陰影
          const dent = Math.sin(lx * 0.62 + ly * 0.42) * Math.cos(ly * 0.58 - lx * 0.35) * 0.16;
          const sweep = Math.exp(-Math.pow((v - sheen) * 2.5, 2)) * 0.42;
          const shade = 0.46 + 0.32 * un + 0.18 * v - dim * 0.24 - sweep + dent;

          // 中央の葉脈と斜めの側脈
          const midrib = Math.abs(u0) < (v < 0 ? 1.1 : 0.85) && v > -0.92 && v < 0.86;
          const latCoord = (v * 3.1 - Math.abs(un) * 0.95);
          const sideVein = v > -0.6 && v < 0.65 && Math.abs(un) > 0.12 && Math.abs(un) < 0.84 &&
            Math.abs(((latCoord % 0.72) + 0.72) % 0.72 - 0.36) < 0.055;

          let isBlack;
          if (midrib) {
            isBlack = (u0 >= -0.15 || v > 0.35) && sweep < 0.3;
          } else if (sideVein) {
            isBlack = true;
          } else if (un > 0.64 && v > -0.3) {
            // 影側の縁に濃い黒ベタと細い白反射リム
            isBlack = un < 0.84;
          } else if (un < -0.7 && v < 0.45) {
            isBlack = false;
          } else {
            // 斜線ハッチング＋Bayer網点で金属の打ち出し質感を表現
            const hatchLine = ((sx + sy) % 4 === 0) && shade > 0.42;
            const d = Math.max(0, Math.min(1, shade));
            if (d < 0.24) isBlack = false;
            else if (d > 0.86) isBlack = true;
            else if (d > 0.62 && (((sx - sy) & 3) === 0)) isBlack = true;
            else isBlack = bayer(sx, sy) < (d - 0.14) * 0.95 || (hatchLine && d > 0.56);
          }

          // 付け根の吊り穴
          const holeDist = Math.hypot(u0, v0 + h * 0.84);
          if (holeDist < 1.9) isBlack = true;
          else if (holeDist < 2.8) isBlack = false;

          px(sx, sy, isBlack ? K : W);
        }
      }
    }, K, outlineThick);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const sway = Math.sin(a) * 3.8;
    const cx = 78;

    // 天井フックの輪と吊り金具
    part(() => {
      for (let i = 0; i < 32; i++) {
        const ang = i * Math.PI * 2 / 32;
        const x = cx + Math.cos(ang) * 6.5;
        const y = 17 + Math.sin(ang) * 6.5;
        seg(x, y, x, y, Math.cos(ang) + Math.sin(ang) < 0 ? W : K, 1.4);
      }
      seg(cx, 23, cx, 35, W, 1.2);
    }, K, 1.6);
    bead(cx, 35, 5.2);

    // 上段アーム
    const ax1 = cx + Math.cos(a + 0.25) * 48;
    const az1 = Math.sin(a + 0.25);
    const ay1 = 46 + az1 * 6.0;
    const ax2 = cx - Math.cos(a + 0.25) * 39;
    const az2 = -az1;
    const ay2 = 50 - az1 * 5.2;

    // 下段アームの支点
    const mx = cx + Math.cos(a + 0.25 + Math.PI) * 16 + sway * 0.45;
    const my = 74;
    const bx1 = mx + Math.cos(a + 2.1) * 35;
    const bz1 = Math.sin(a + 2.1);
    const by1 = 85 + bz1 * 5.6;
    const bx2 = mx + Math.cos(a + 4.2) * 32;
    const bz2 = Math.sin(a + 4.2);
    const by2 = 90 + bz2 * 5.0;
    const bx3 = mx + Math.cos(a) * 21;
    const bz3 = Math.sin(a);
    const by3 = 98 + bz3 * 5.8;

    const leaves = [
      { id: 0, x: ax1, y: ay1 + 32, z: az1, w: 14.5, h: 24.5, ph: 0.0, topX: ax1, topY: ay1 },
      { id: 1, x: ax2, y: ay2 + 27, z: az2, w: 12.8, h: 21.5, ph: 1.1, topX: ax2, topY: ay2 },
      { id: 2, x: bx1, y: by1 + 25, z: bz1, w: 12.0, h: 20.8, ph: 2.3, topX: bx1, topY: by1 },
      { id: 3, x: bx2, y: by2 + 25, z: bz2, w: 11.2, h: 19.6, ph: 3.7, topX: bx2, topY: by2 },
      { id: 4, x: bx3, y: by3 + 23, z: bz3, w: 10.4, h: 18.8, ph: 4.9, topX: bx3, topY: by3 }
    ];

    function drawWireRig() {
      part(() => {
        curve(ax1, ay1, cx, 29, ax2, ay2, W, 1.3);
        seg(cx, 36, mx, my, W, 1.2);
        curve(bx1, by1, mx, my - 9, bx2, by2, W, 1.2);
        curve(mx, my, (mx + bx3) * 0.5, my + 5, bx3, by3, W, 1.2);
      }, K, 1.6);
      bead(mx, my, 4.6);
      for (const q of [[ax1, ay1], [ax2, ay2], [bx1, by1], [bx2, by2], [bx3, by3]]) {
        bead(q[0], q[1], 3.0);
      }
    }

    const back = leaves.filter(l => l.z < 0).sort((u, v) => u.z - v.z);
    const front = leaves.filter(l => l.z >= 0).sort((u, v) => u.z - v.z);

    for (const lf of back) {
      part(() => seg(lf.topX, lf.topY, lf.x, lf.y - lf.h + 2, W, 0.7), K, 1.2);
      const face = 0.36 + 0.64 * Math.abs(Math.cos(a + lf.ph));
      const tilt = Math.sin(a + lf.ph) * 0.28 + (lf.id % 2 ? 0.14 : -0.14);
      const sheen = Math.sin(a * 2 + lf.ph) * 0.85;
      drawLeaf(lf.x, lf.y, lf.w * face, lf.h, tilt, sheen, lf.z * 0.6, 2.3);
    }

    drawWireRig();

    for (const lf of front) {
      part(() => seg(lf.topX, lf.topY, lf.x, lf.y - lf.h + 2, W, 0.8), K, 1.3);
      const face = 0.38 + 0.62 * Math.abs(Math.cos(a + lf.ph));
      const tilt = Math.sin(a + lf.ph) * 0.28 + (lf.id % 2 ? 0.14 : -0.14);
      const sheen = Math.sin(a * 2 + lf.ph) * 0.85;
      drawLeaf(lf.x, lf.y, lf.w * face, lf.h, tilt, sheen, lf.z * 0.65, 2.8);
    }

    // 旋回する葉面のきらめき
    for (const lf of leaves) {
      const t = (f - Math.round(lf.ph * 7) + P) % P;
      if (t < 8 && lf.z > -0.25) {
        const r = [0, 3, 5, 7, 5, 3, 1, 0][t];
        if (r >= 2) sparkle(lf.x - 2, lf.y - 7, r, true);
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
return brass_botanical_mobile_mono;
},
function(){
const spice_drying_tower_mono = (() => {
  // 赤い唐辛子を干す土壁の乾燥塔　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edgeCol = K, thick = 2.6) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, r = 0.5) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.4) px(x, y, c);
      else for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) px(x + dx, y + dy, c);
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

  function adobeFront(x, y, shade) {
    // 明るい日干しレンガ壁：すっきりした白基調＋繊細な目地と点描
    const row = Math.floor(y / 11);
    const off = (row & 1) * 11;
    const mortar = (y % 11 === 0 && hash2(x >> 2, row) > 0.35) ||
      ((x + off) % 21 === 0 && hash2(row, x >> 3) > 0.45);
    if (mortar) return K;
    const grit = hash2(x, y);
    if (grit > 0.94) return K;
    return bayer(x, y) < shade ? K : W;
  }

  function adobeSide(x, y, shade) {
    // 陰面：斜線ハッチング＋レンガ目地で木版風の深み
    const row = Math.floor(y / 11);
    const off = (row & 1) * 9;
    if (y % 11 === 0 || (x + off) % 16 === 0) return K;
    const hatch = ((x + y) % 3 === 0);
    if (shade > 0.58) return (hatch || bayer(x, y) < shade - 0.15) ? K : W;
    return (hatch || bayer(x, y) < shade * 0.6) ? K : W;
  }

  function drawPod(ax, ay, dir, len, highlight) {
    const sx = Math.round(ax), sy = Math.round(ay);
    // 細く反り返った唐辛子（濃い黒ベタ＋鋭い白ハイライト筋）
    for (let k = 0; k < len; k++) {
      const t = k / len;
      const cx = sx + Math.round(dir * t * t * 3.8);
      const cy = sy + k;
      const hw = t < 0.18 ? 1.8 : (1 - t * 0.72) * 2.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        // 左側面に細いツヤ白筋を入れて房の輪郭を際立たせる
        const glint = highlight && dx === -1 && k >= 2 && k <= len - 4;
        px(cx + dx, cy, glint ? W : K);
      }
    }
    // ヘタ
    px(sx, sy - 1, K);
    px(sx - 1, sy, K);
    px(sx + 1, sy, K);
  }

  function chiliBundle(ax, ay, len, sway, phase, highlightOn) {
    part(() => {
      // 掛け紐
      seg(ax, ay, ax, ay + 5, K, 0.7);
      const rows = Math.max(2, Math.floor(len / 7));
      for (let r = rows - 1; r >= 0; r--) {
        const t = r / rows;
        const ry = ay + 6 + Math.round(r * 6.8);
        const rx = ax + Math.round(sway * (0.2 + t * 0.85));
        drawPod(rx - 4, ry, -1, 11, true);
        drawPod(rx + 4, ry, 1, 11, highlightOn && r === 1);
        drawPod(rx, ry + 2, (r + phase) & 1 ? 1 : -1, 12, true);
      }
      // てっぺんのヘタ束結び目（白いハイライト付き）
      rect(ax + Math.round(sway * 0.18) - 2, ay + 4, 5, 4, W);
      px(ax + Math.round(sway * 0.18), ay + 5, K);
    }, W, 1.0);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const wind = Math.sin(a) * 3.1 + Math.sin(a * 2 + 0.7) * 1.0;

    // 1. 石積みの土台基礎
    part(() => {
      poly([[24, 129], [96, 129], [130, 120], [130, 136], [96, 143], [24, 140]], (x, y) => {
        if (x > 96) return adobeSide(x, y, 0.65);
        const v = (y - 129) / 14;
        if (y <= 131) return W;
        return adobeFront(x, y, 0.12 + v * 0.35);
      });
      // 石ブロック割れ線
      seg(46, 130, 44, 140, K, 0.5);
      seg(72, 130, 72, 141, K, 0.5);
      seg(112, 124, 112, 139, K, 0.5);
    }, K, 2.8);

    // 2. 塔本体（左・正面は日向の白基調、右側面はハッチング陰面）
    part(() => {
      // 正面壁
      poly([[33, 25], [95, 25], [95, 130], [32, 130]], (x, y) => {
        const light = (x - 32) / 64 * 0.22 + (y - 25) / 145 * 0.16;
        return adobeFront(x, y, 0.03 + light);
      });
      // 左上角の強い日当たり縁
      seg(34, 27, 93, 27, W, 1.0);
      seg(34, 27, 34, 128, W, 1.0);
      // 右側面壁
      poly([[95, 25], [123, 32], [123, 122], [95, 130]], (x, y) => {
        const sh = 0.42 + (x - 95) / 48 + (y - 25) / 260;
        return adobeSide(x, y, sh);
      });
      // 正面・側面境界の締まった縦ペン線
      seg(95, 25, 95, 130, K, 1.1);

      // 屋上の胸壁（クレネル）
      for (const cx of [32, 55, 78]) {
        rect(cx, 15, 16, 11, (x, y) => (y < 18 ? W : adobeFront(x, y, 0.08)));
        seg(cx, 15, cx + 15, 15, K, 0.8);
        seg(cx, 15, cx, 25, K, 0.8);
        seg(cx + 16, 15, cx + 16, 25, K, 0.8);
      }
      poly([[95, 15], [106, 18], [106, 28], [95, 25]], (x, y) => adobeSide(x, y, 0.55));
      poly([[113, 20], [123, 23], [123, 32], [113, 29]], (x, y) => adobeSide(x, y, 0.65));

      // 上部の換気スリット小窓
      rect(57, 31, 13, 7, K);
      rect(55, 29, 17, 2, K);

      // 正面の低いアーチ扉（黒ベタ内腔＋白い木戸板スジ）
      poly([[50, 130], [50, 111], [55, 105], [64, 102], [73, 105], [78, 111], [78, 130]], (x, y) => {
        if (x < 55 || y < 107) return K;
        return (x % 6 === 0 && y > 109) ? W : K;
      });
      // アーチ縁の彫り線
      seg(48, 100, 80, 100, K, 1.8);
      seg(49, 99, 79, 99, W, 0.6);

      // 右側面の小さな格子窓
      poly([[104, 102], [116, 99], [116, 114], [104, 117]], K);
      seg(110, 101, 110, 115, W, 0.8);
      seg(104, 108, 116, 106, W, 0.7);
    }, K, 3.0);

    // 3. 壁から突き出た木の梁（ビガス）と乾燥横棒
    part(() => {
      for (const vx of [39, 53, 68, 82]) {
        rect(vx, 28, 5, 5, K);
        px(vx + 1, 29, W);
      }
      for (const py of [39, 67, 94]) {
        rect(29, py, 70, 5, (x, y) => (y === py + 1 ? W : K));
      }
      for (const py of [44, 71]) {
        seg(95, py, 125, py + 5, K, 2.2);
        seg(95, py - 1, 125, py + 4, W, 0.5);
      }
    }, K, 1.8);

    // 唐辛子の壁面落とし影（軽い点描）
    for (const bx of [37, 54, 71, 88]) {
      rect(bx + 2, 46, 8, 16, (x, y) => bayer(x, y) < 0.35 ? K : W);
    }
    for (const bx of [39, 61, 82]) {
      rect(bx + 2, 74, 8, 16, (x, y) => bayer(x, y) < 0.32 ? K : W);
    }

    // 4. 吊るされた真っ赤な唐辛子束（風でゆらり）
    const glintIdx = Math.floor(f / 6) % 8;
    const frontTop = [36, 53, 70, 86];
    frontTop.forEach((bx, i) => {
      const s = wind * 0.9 + Math.sin(a + i * 1.1) * 1.6;
      chiliBundle(bx, 42, 21 + (i & 1) * 2, s, i, glintIdx === i);
    });
    const frontMid = [38, 60, 81];
    frontMid.forEach((bx, i) => {
      const s = wind * 1.05 + Math.sin(a + i * 1.4 + 0.8) * 1.4;
      chiliBundle(bx, 69, 23 - (i === 1 ? 2 : 0), s, i + 2, glintIdx === i + 4);
    });
    chiliBundle(36, 96, 22, wind + Math.sin(a + 2.2) * 1.3, 5, false);
    chiliBundle(89, 96, 22, wind + Math.sin(a + 0.4) * 1.3, 6, glintIdx === 7);

    chiliBundle(104, 46, 20, wind * 0.7 + Math.sin(a + 1.9) * 1.1, 3, false);
    chiliBundle(116, 48, 18, wind * 0.65 + Math.sin(a + 2.8) * 1.1, 4, false);
    chiliBundle(105, 73, 20, wind * 0.7 + Math.sin(a + 3.4) * 1.1, 1, false);
    chiliBundle(117, 76, 18, wind * 0.65 + Math.sin(a + 0.9) * 1.1, 2, false);

    // 乾いた風に舞う小さな砂ぼこり粒
    const d1 = (f + 4) % P;
    if (d1 < 22) {
      const dx = 104 + d1 * 1.6;
      const dy = 24 - Math.sin(d1 * 0.25) * 4;
      part(() => {
        rect(dx, dy, 3, 2, W);
        if (d1 > 4 && d1 < 18) rect(dx + 4, dy + 2, 2, 2, W);
      }, K, 1.0);
    }
    const d2 = (f + 26) % P;
    if (d2 < 20) {
      const dx = 118 + d2 * 1.2;
      const dy = 128 - Math.sin(d2 * 0.25) * 5;
      part(() => { rect(dx, dy, 3, 2, W); }, K, 1.0);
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
return spice_drying_tower_mono;
},
function(){
const ribbon_maypole_dance_mono = (() => {
  // 虹色の紐が編まれる五月柱遊び　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edgeCol = K, thick = 2.4) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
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

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }

  // 4種のリボン模様（赤・黄・青・緑の対比を2色木版表現で描き分け）
  function ribbonColor(kind, x, y, dx, w, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (kind === 0) {
      // 濃い黒リボン＋中央の白い光沢スジ
      return (dx === 0 && z > -0.1) ? W : K;
    } else if (kind === 1) {
      // 明るい白リボン（影側だけ薄い点）
      return (z < -0.25 && bayer(xi, yi) < 0.3) ? K : W;
    } else if (kind === 2) {
      // 斜線ストライプリボン
      return (((xi + yi) % 4 === 0) || (z < -0.2 && ((xi + yi) % 2 === 0))) ? K : W;
    } else {
      // 網点ハーフトーンリボン
      return bayer(xi, yi) < (z > 0.25 ? 0.32 : 0.6) ? K : W;
    }
  }

  function drawRibbonSlice(points, kind) {
    part(() => {
      for (let i = 0; i < points.length; i++) {
        const [x, y, w, z] = points[i];
        const iw = Math.round(w);
        for (let dx = -iw; dx <= iw; dx++) {
          px(x + dx, y, ribbonColor(kind, x + dx, y, dx, iw, z));
        }
        // 前後セグメント間の隙間埋め
        if (i > 0) {
          const [px0, py0] = points[i - 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(x - px0, y - py0)));
          for (let s = 1; s < steps; s++) {
            const t = s / steps;
            const ix = px0 + (x - px0) * t;
            const iy = py0 + (y - py0) * t;
            for (let dx = -iw; dx <= iw; dx++) {
              px(ix + dx, iy, ribbonColor(kind, ix + dx, iy, dx, iw, z));
            }
          }
        }
      }
    }, K, 1.8);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 78;

    // 1. 地面の芝生マウンドと草花
    part(() => {
      oval(cx, 131, 41, 10.5, (x, y, u, v) => {
        if (v > 0.45) return K;
        if (v < -0.35 && u < 0.3) return W;
        return bayer(Math.round(x), Math.round(y)) < (0.14 + (v + 0.4) * 0.45 + Math.max(0, u) * 0.25) ? K : W;
      });
      // 小さな草芽と白い花点
      for (const gx of [46, 59, 97, 110]) {
        px(gx, 123, K); px(gx - 2, 125, K); px(gx + 2, 126, K);
        px(gx, 124, W);
      }
      oval(53, 129, 2.2, 1.8, W);
      oval(101, 131, 2.2, 1.8, W);
      oval(66, 133, 2.0, 1.6, W);
    }, K, 2.8);

    // 2. 8本のリボンを編み上がる螺旋軌道で計算（奥・手前に分割）
    const segsBack = [];
    const segsFront = [];
    const steps = 64;
    const wrapBase = 42;
    const totalH = 82;
    for (let r = 0; r < 8; r++) {
      const kind = r & 3;
      const dir = (r & 1) === 0 ? 1 : -1;
      const startAng = r * Math.PI / 4 + dir * a;
      let run = [];
      let prevFront = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = wrapBase + t * totalH;
        const flare = Math.pow(Math.max(0, (t - 0.14) / 0.86), 1.42) * 53;
        const radius = 7.5 + flare + Math.sin(t * 7 - a * 2 + r) * 3.0 * t;
        const theta = startAng + dir * t * 2.55;
        const x = cx + Math.cos(theta) * radius;
        const z = Math.sin(theta);
        const front = z >= 0;
        const w = t > 0.88 ? 1.5 : 2.6;
        const pt = [x, y, w, z];
        if (prevFront === null || prevFront === front) {
          run.push(pt);
        } else {
          if (run.length) (prevFront ? segsFront : segsBack).push({ pts: run, kind });
          run = [pt];
        }
        prevFront = front;
      }
      if (run.length) (prevFront ? segsFront : segsBack).push({ pts: run, kind });
    }

    for (const s of segsBack) drawRibbonSlice(s.pts, s.kind);

    // 3. 白い五月柱本体＋上部で斜め格子に編み込まれるリボン帯
    part(() => {
      rect(cx - 5, 27, 11, 102, (x, y) => {
        const u = (x - cx) / 5;
        // 編み込み区間
        if (y >= 42 && y <= 84) {
          const p1 = (Math.floor((y - f * 0.55 + (x - cx) * 1.1) + 100) >> 2) & 3;
          const p2 = (Math.floor((y + f * 0.55 - (x - cx) * 1.1) + 100) >> 2) & 3;
          const pick = ((Math.floor(y / 3) + Math.floor((x - cx) / 2)) & 1) ? p1 : p2;
          return ribbonColor(pick, x, y, x - cx, 4, -u);
        }
        // 輝く白い柱面＋右側の細かい木版陰影
        if (u > 0.5) return K;
        if (u > 0.15) return bayer(x, y) < 0.42 ? K : W;
        return W;
      });
      // 柱の根元リング
      rect(cx - 8, 121, 17, 5, (x, y) => y === 122 ? W : (x > cx + 4 ? K : (bayer(x, y) < 0.45 ? K : W)));
    }, K, 2.8);

    for (const s of segsFront) drawRibbonSlice(s.pts, s.kind);

    // 4. 頂点の飾り玉フィニアルと花輪クラウン
    part(() => {
      oval(cx, 22, 7.2, 6.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.45 * u - 0.58 * v + 0.68 * z;
        if (l > 0.68) return W;
        if (l < 0.12) return K;
        return bayer(Math.round(x), Math.round(y)) < (1 - l) ? K : W;
      });
      rect(cx - 5, 28, 11, 5, (x, y) => (y === 29 && x < cx + 2) ? W : K);

      // 葉っぱのリース輪（広めで華やかな花輪シルエット）
      oval(cx, 39, 31, 9.8, (x, y, u, v) => {
        const tex = Math.sin(u * 12 + v * 5) * 0.22;
        const dark = v > 0.42 ? 0.76 : (0.28 + v * 0.32 + u * 0.2 + tex);
        return bayer(Math.round(x), Math.round(y)) < dark ? K : W;
      });
      // リース上の白い小花（ゆっくり回転）
      for (let i = 0; i < 8; i++) {
        const fa = i * Math.PI / 4 + a * 0.5;
        const fx = cx + Math.cos(fa) * 26.0;
        const fy = 39 + Math.sin(fa) * 6.2;
        oval(fx, fy, 3.6, 3.0, (x, y, u, v) => Math.hypot(u, v) < 0.4 ? K : W);
      }
      // 下辺の花飾りドット
      for (let i = 0; i < 6; i++) {
        const fa = i * Math.PI / 3 - a * 0.5;
        if (Math.sin(fa) > -0.2) {
          const fx = cx + Math.cos(fa) * 18.5;
          const fy = 45 + Math.sin(fa) * 3.5;
          oval(fx, fy, 2.2, 2.0, W);
        }
      }
    }, K, 2.8);

    // 5. 舞い散る小さな花びら2枚
    const fx1 = 34 + Math.sin(a + 0.5) * 9;
    const fy1 = 50 + ((f * 1.3) % 64);
    if (fy1 < 118) part(() => oval(fx1, fy1, 2.6, 1.8, W), K, 1.4);

    const fx2 = 122 - Math.sin(a + 2.0) * 9;
    const fy2 = 46 + (((f + 22) * 1.15) % 64);
    if (fy2 < 114) part(() => oval(fx2, fy2, 2.6, 1.8, W), K, 1.4);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ribbon_maypole_dance_mono;
},
function(){
const stained_glass_solderer_mono = (() => {
  // 鉛線を組むステンド窓ガラス師　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function part(fn, edgeCol = K, thick = 2.6) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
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

  function seg(x0, y0, x1, y1, c, r = 0.6) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.4) px(x, y, c);
      else for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) px(x + dx, y + dy, c);
      }
    }
  }

  function sparkle(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        plotMain(cx + i, cy + d, K);
        plotMain(cx + d, cy + i, K);
      }
    }
    for (let i = -ir; i <= ir; i++) {
      plotMain(cx + i, cy, W);
      plotMain(cx, cy + i, W);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.round(Math.sin(a * 2) * 1.4);
    const tipT = 0.5 + 0.5 * Math.sin(a);
    const tipX = Math.round(39 + tipT * 16);
    const tipY = Math.round(94 - tipT * 9);
    const sweep = (f % 24) * 4.5 - 32;

    // 1. 左の木製作業台と青いステンドグラスパネル
    part(() => {
      rect(18, 121, 57, 14, (x, y) => {
        if (y < 125) return W;
        return ((x % 7 === 0) || bayer(x, y) < 0.4) ? K : W;
      });
      rect(23, 128, 7, 9, K);
      rect(64, 128, 7, 9, K);

      poly([[21, 69], [64, 64], [69, 119], [25, 124]], (x, y) => {
        const dx = x - 44, dy = y - 94;
        const sheen = Math.abs((x - 23) - (y - 69) - sweep) <= 3.2;
        if (sheen) return W;
        // 中央の菱形ガラス（明るく抜けて宝石感を際立たせる）
        if (Math.abs(dx) + Math.abs(dy) < 10.5) return (Math.abs(dx) + Math.abs(dy) > 8.2) ? K : W;
        // 鉛線グリッド
        if (Math.abs(dx) <= 1.6 || Math.abs(dy) <= 1.6 || Math.abs(Math.abs(dx) - Math.abs(dy) * 0.9) < 1.9) return K;
        // ガラス片ごとの対比（斜線ガラス・網点ガラス・濃いガラス）
        if (dx * dy > 0) {
          return (((x + y) % 5 === 0) || bayer(x, y) < 0.52) ? K : W;
        }
        return ((x - y) % 7 === 0) ? K : W;
      });
      seg(21, 69, 64, 64, K, 2.0);
      seg(64, 64, 69, 119, K, 2.0);
      seg(21, 69, 25, 124, K, 2.0);
      seg(25, 124, 69, 119, K, 2.0);
    }, K, 2.8);

    const cx = 101;

    // 2. ブーツ
    part(() => {
      oval(cx - 11, 131, 9.2, 5.6, (x, y, u, v) => (v < -0.35 && u < 0.3) ? W : K);
      oval(cx + 11, 131, 9.2, 5.6, (x, y, u, v) => (v < -0.35 && u < 0.3) ? W : K);
    }, K, 2.6);

    // 3. 白シャツ袖と作業エプロン胴体
    part(() => {
      poly([[cx - 21, 76 + bob], [cx + 21, 76 + bob], [cx + 25, 103 + bob], [cx - 25, 103 + bob]], (x, y) => {
        if (x > cx + 14) return bayer(x, y) < 0.45 ? K : W;
        return W;
      });
      // 作業エプロン（クロスハッチと布のひだ）
      poly([[cx - 16, 73 + bob], [cx + 14, 73 + bob], [cx + 21, 126 + bob], [cx - 23, 126 + bob]], (x, y) => {
        const fold = (Math.abs(x - (cx - 2)) < 1.5 || Math.abs(x - (cx + 7)) < 1.5) && y > 92 + bob;
        if (fold) return K;
        const sh = 0.25 + (x - (cx - 18)) / 52 + (y - 73) / 145;
        if (sh > 0.78) return (((x + y) % 2 === 0) || ((x - y) % 3 === 0)) ? K : W;
        return (((x + y) % 3 === 0) || bayer(x, y) < sh * 0.85) ? K : W;
      });
      // 肩紐と真鍮バックル
      rect(cx - 14, 73 + bob, 5, 11, K);
      rect(cx + 9, 73 + bob, 5, 11, K);
      rect(cx - 14, 80 + bob, 5, 5, W);
      rect(cx + 9, 80 + bob, 5, 5, W);
      px(cx - 12, 82 + bob, K);
      px(cx + 11, 82 + bob, K);
      // 前ポケットと工具の頭
      rect(cx - 9, 101 + bob, 18, 14, (x, y) => (x < cx - 7 || x > cx + 6 || y < 103 + bob || y > 112 + bob) ? K : (bayer(x, y) < 0.35 ? K : W));
      rect(cx - 3, 96 + bob, 3, 6, W);
      rect(cx + 2, 97 + bob, 3, 5, K);
    }, K, 2.8);

    // 4. 頭部（髪・表情・保護眼鏡）
    part(() => {
      // 後ろ髪（黒ベタ＋漫画調の白いツヤ線）
      oval(cx + 2, 46 + bob, 25.5, 24.0, (x, y, u, v) => {
        if (v < -0.1 && Math.abs(Math.atan2(v, u) + 2.1) < 0.9 && Math.abs(Math.hypot(u, v) - 0.72) < 0.08) return W;
        return K;
      });
      oval(cx + 20, 53 + bob, 8.2, 9.2, K);
      oval(cx + 18, 35 + bob, 9.2, 7.2, K);
      // 首と顔（清潔な白肌＋右頬の小さな点描影）
      rect(cx - 9, 66 + bob, 16, 7, (x, y) => bayer(x, y) < 0.32 ? K : W);
      oval(cx - 5, 50 + bob, 19.5, 18.2, (x, y, u, v) => {
        if (u > 0.52 || v > 0.62) return bayer(Math.round(x), Math.round(y)) < 0.25 ? K : W;
        return W;
      });
      // 前髪房分け
      poly([
        [cx - 23, 41 + bob], [cx - 16, 25 + bob], [cx + 9, 23 + bob],
        [cx + 25, 37 + bob], [cx + 21, 46 + bob], [cx + 9, 34 + bob],
        [cx - 2, 39 + bob], [cx - 11, 34 + bob], [cx - 16, 44 + bob]
      ], (x, y) => {
        const gloss = y > 28 + bob && y < 32 + bob && ((x - cx) % 9 === 0 || (x - cx) % 9 === 1);
        return gloss ? W : K;
      });
      // 優しい口元と頬ライン
      seg(cx - 17, 57 + bob, cx - 15, 58 + bob, K, 0.5);
      seg(cx - 3, 57 + bob, cx - 1, 58 + bob, K, 0.5);
      seg(cx - 11, 62 + bob, cx - 5, 62 + bob, K, 0.9);

      // 保護眼鏡（丸枠・反射斜線入りクリアレンズ・瞳）
      rect(cx - 25, 44 + bob, 44, 4, K);
      for (const gx of [cx - 14, cx + 5]) {
        oval(gx, 48 + bob, 8.8, 8.0, K);
        oval(gx, 48 + bob, 6.0, 5.4, (x, y, u, v) => {
          if (Math.abs(u + v + 0.35) < 0.22) return W;
          if (Math.hypot(u - 0.1, v - 0.18) < 0.32) return K;
          return bayer(Math.round(x), Math.round(y)) < 0.14 ? K : W;
        });
        px(gx - 2, 46 + bob, W);
        px(gx - 1, 46 + bob, W);
      }
      // 眼鏡ベルト
      rect(cx + 14, 46 + bob, 11, 4, K);
    }, K, 2.8);

    // 5. 右腕とハンダごて
    const handX = 80, handY = 90 + bob;
    part(() => {
      seg(cx + 9, 83 + bob, handX + 2, handY, W, 5.0);
      oval(handX, handY, 5.6, 5.2, W);
      seg(handX - 2, handY, handX - 14, handY - 2, K, 3.6);
      seg(handX - 4, handY - 2, handX - 12, handY - 4, W, 0.8);
      seg(handX - 16, handY - 2, tipX + 4, tipY + 2, W, 2.0);
      seg(tipX + 4, tipY + 2, tipX, tipY, K, 1.4);
    }, K, 2.4);

    // 支える左手
    part(() => { oval(64, 106, 5.2, 4.8, W); }, K, 2.2);

    // 6. 先端の光・火花・細い煙
    if ((f % 8) < 5) sparkle(tipX, tipY, (f % 4 < 2) ? 6 : 4);
    for (let s = 0; s < 2; s++) {
      const st = (f + s * 10) % 18;
      if (st < 8) {
        const sx = tipX + (s === 0 ? -st * 2.1 : st * 1.2);
        const sy = tipY - st * 2.6 + st * st * 0.32;
        part(() => { rect(sx - 1, sy - 1, 3, 3, W); }, K, 1.0);
      }
    }
    for (let k = 0; k < 12; k++) {
      if ((k - Math.floor(f / 2) + 48) % 9 >= 6) continue;
      const mx = Math.round(tipX + Math.sin(k * 0.6 - a * 3) * 3.5);
      const my = Math.round(tipY - 8 - k * 2.5);
      part(() => { oval(mx, my, 2.2, 2.0, W); }, K, 1.0);
    }

    // 7. ステンドグラス片のきらめき
    const tw1 = (f - 6 + P) % P;
    if (tw1 < 10) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0, 0, 0][tw1];
      if (r >= 2) sparkle(34, 78, r);
    }
    const tw2 = (f - 28 + P) % P;
    if (tw2 < 10) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0, 0, 0][tw2];
      if (r >= 2) sparkle(55, 105, r);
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
return stained_glass_solderer_mono;
},
function(){
const lace_fingerless_gloves_mono = (() => {
  // 指先が出る白いレース手袋　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function part(fn, edgeCol = K, thick = 2.8) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function setPx(x, y, c) {
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function sparkle(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -ir - 1; i <= ir + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        plotMain(cx + i, cy + d, K);
        plotMain(cx + d, cy + i, K);
      }
    }
    for (let i = -ir; i <= ir; i++) {
      plotMain(cx + i, cy, W);
      plotMain(cx, cy + i, W);
    }
  }

  const fCenters = [-16.5, -5.8, 5.0, 15.6];
  const fTops = [-38.0, -42.5, -41.5, -35.0];
  const fWidths = [4.8, 4.8, 4.8, 4.2];

  function drawGlove(cx, cy, angle, flip, phase, a, sheenPos) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const icx = Math.round(cx), icy = Math.round(cy);
    const wavePhase = a * 2 + phase;
    // Precompute sine tables for u range [-42..42]
    const tipLut = new Float32Array(85);
    const cuffLut = new Float32Array(85);
    const scalLut = new Float32Array(85);
    const pleatLut = new Float32Array(85);
    for (let k = 0; k < 85; k++) {
      const uu = k - 42;
      tipLut[k] = Math.sin(wavePhase + uu * 0.2) * 2.4;
      const cw = Math.sin(wavePhase + uu * 0.24 + 1.0) * 2.1;
      cuffLut[k] = cw;
      scalLut[k] = Math.sin(uu * 0.5 + cw * 0.2) * 3.4;
      pleatLut[k] = Math.sin(uu * 0.46);
    }

    part(() => {
      for (let py = -54; py <= 48; py++) {
        const sy = icy + py;
        if (sy < 6 || sy > N - 7) continue;
        const bRow = (sy & 3) << 2;
        const pySa = py * sa;
        const pyCa = py * ca;
        for (let px0 = -36; px0 <= 36; px0++) {
          const sx = icx + px0;
          if (sx < 6 || sx > N - 7) continue;
          const u = (px0 * ca + pySa) * flip;
          const v = -px0 * sa + pyCa;
          if (v < -47 || v > 44 || u < -34 || u > 34) continue;

          const uIdx = Math.max(0, Math.min(84, (u + 42.5) | 0));
          const tipWave = tipLut[uIdx];
          let hit = false;
          let shade = 0; // 0..16 Bayer threshold

          // 4本の指先カフ（オープンフィンガー＋ピコレース縁）
          if (v >= -45 && v <= -21) {
            for (let fi = 0; fi < 4; fi++) {
              const fu = u - fCenters[fi];
              const fw = fWidths[fi];
              if (fu > fw || fu < -fw) continue;
              const fTop = fTops[fi] + tipWave;
              if (v >= fTop) {
                hit = true;
                if (v < fTop + 3.0) shade = 0;
                else if (fu > fw - 1.3) shade = 7;
                else if (v < fTop + 5.0 && fu > -1.0 && fu < 1.0) shade = 14;
                else shade = fu > 1.2 ? 2 : 0;
                break;
              }
            }
          }

          // 親指カフ
          if (!hit && u < -12 && v > -24 && v < 12) {
            const tu = (u + 24.0) * 0.8 + (v + 7.0) * 0.6;
            const tv = -(u + 24.0) * 0.6 + (v + 7.0) * 0.8;
            if (tu >= -6.6 && tu <= 6.6 && tv >= -12.5 + tipWave * 0.5 && tv <= 9.2) {
              hit = true;
              shade = tv < -9.5 ? 0 : (tu > 2.2 ? 4 : 0);
            }
          }

          // 手のひら本体（透かしレースの繊細なダイヤ穴＋中央小花メダリオン）
          if (!hit && v >= -25 && v <= 21) {
            const hw = 20.5 + (v > 4 ? (v - 4) * 0.14 : 0) - (v < -18 ? (-18 - v) * 0.12 : 0);
            const au = u < 0 ? -u : u;
            if (au <= hw) {
              hit = true;
              const d2 = u * u + (v + 4.5) * (v + 4.5);
              if (au <= hw - 3.2 && d2 > 72) {
                const s1 = ((u + v + 184) % 9.2) - 4.6;
                const s2 = ((u - v + 184) % 9.2) - 4.6;
                const manh = (s1 < 0 ? -s1 : s1) + (s2 < 0 ? -s2 : s2);
                if (manh < 1.65) shade = 16;
                else shade = u > 7 ? 3 : 1;
              } else if (d2 <= 72 && d2 > 6.5) {
                const ang = Math.atan2(v + 4.5, u);
                const p3 = Math.sin(ang * 3.0);
                shade = (p3 > -0.22 && p3 < 0.22) ? 14 : 0;
              } else if (d2 <= 6.5) {
                shade = 13;
              } else {
                shade = u > 6 ? 4 : (u < -8 ? 0 : 1);
              }
            }
          }

          // 手首のスカラップ・フリルカフ（優雅なギャザー陰影＋白いレース縁）
          if (!hit && v > 21 && v <= 43) {
            const cuffWave = cuffLut[uIdx];
            const scallop = scalLut[uIdx];
            const flare = 19.8 + (v - 21) * 0.52;
            if ((u < 0 ? -u : u) <= flare && v <= 38 + scallop + cuffWave * 0.6) {
              hit = true;
              const pleat = pleatLut[uIdx];
              if (v > 32.5 + scallop * 0.6) shade = 0;
              else if (v > 28 && v < 31.8 && pleat > -0.18 && pleat < 0.18) shade = 16;
              else if (pleat < -0.52) shade = 8;
              else if (pleat < 0.05) shade = 3;
              else shade = 0;
            }
          }

          if (!hit) continue;

          // 滑る柔らかな白い光沢帯
          const sd = u * 0.7 + v * 0.9 - sheenPos;
          if (sd > -6 && sd < 6 && shade < 12) shade = 0;
          else if (sd > -12 && sd < 12 && shade < 9) shade = shade >> 1;

          setPx(sx, sy, BAYER[bRow + (sx & 3)] < shade ? K : W);
        }
      }

      // 手首のサテンリボン結び＋パール玉
      const rx = icx + Math.round(-sa * 22);
      const ry = icy + Math.round(ca * 22);
      for (let i = -12; i <= 12; i++) {
        const bx = rx + Math.round(ca * i);
        const by = ry + Math.round(sa * i);
        for (let t = -2; t <= 2; t++) {
          const sx = bx - Math.round(sa * t), sy = by + Math.round(ca * t);
          setPx(sx, sy, (t === 2 || t === -2 || i < -9 || i > 9) ? K : (BAYER[((sy & 3) << 2) + (sx & 3)] < 5 ? K : W));
        }
      }
      for (const s of [-1, 1]) {
        const lx = rx + Math.round(ca * s * 8.0);
        const ly = ry + Math.round(sa * s * 8.0);
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = dx * dx / 25 + dy * dy / 16;
            if (d <= 1) setPx(lx + dx, ly + dy, d > 0.58 ? K : W);
          }
        }
      }
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 14) setPx(rx + dx, ry + dy, (dx + dy > 2.2) ? K : W);
        }
      }
    }, K, 2.8);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const swayL = Math.sin(a) * 0.08;
    const swayR = Math.sin(a + 1.4) * 0.08;
    const liftL = Math.sin(a + 0.3) * 3.2;
    const liftR = Math.sin(a + 1.8) * 3.2;
    const sheen = -42 + (f % 32) * 2.9;

    drawGlove(51, 78 + liftL, -0.22 + swayL, 1, 0.0, a, sheen);
    drawGlove(105, 81 + liftR, 0.22 + swayR, -1, 1.8, a, sheen - 16);

    const t1 = (f - 4 + P) % P;
    if (t1 < 10) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0, 0, 0][t1];
      if (r >= 2) sparkle(39, 46 + liftL, r);
    }
    const t2 = (f - 26 + P) % P;
    if (t2 < 10) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0, 0, 0][t2];
      if (r >= 2) sparkle(112, 99 + liftR, r);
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
return lace_fingerless_gloves_mono;
}
]);
