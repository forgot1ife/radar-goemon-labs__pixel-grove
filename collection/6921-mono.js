window.pixelBatch("6921-mono",[
function(){
const wooden_spoke_shave_mono = (() => {
  // 曲面を削る両手持ちの南京かんな　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const staticBuf = new Uint8Array(N * N); // 0 clear, 1 white, 2 black
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function outlineStamp(src, dst, thick) {
    const tmp = new Uint8Array(N * N);
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (src[i]) { tmp[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.6) {
              const j = (y + dy) * N + (x + dx);
              if (src[j]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[i] = 2;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) dst[i] = tmp[i];
    }
  }

  function drawCurvedBoard(dst) {
    const part = new Uint8Array(N * N);
    for (let x = 22; x <= 134; x++) {
      const u = (x - 78) / 56;
      const topY = 93 + u * u * 9;
      const botY = topY + 20 - Math.abs(u) * 1.5;
      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        const v = (y - topY) / (botY - topY);
        let dark;
        if (v < 0.24) {
          // Top planed sunlit face curving smoothly
          dark = 0.08 + v * 0.4;
          if (Math.abs(v - 0.22) < 0.04) dark = 0.92;
        } else {
          // Front curved hardwood side with horizontal grain strokes
          dark = 0.34 + v * 0.42;
          const grain = Math.sin(y * 0.92 + Math.sin(x * 0.09) * 1.9);
          if (grain > 0.72) dark += 0.28;
          else if (grain < -0.78) dark -= 0.16;
          // Cast shadow right under central iron body
          if (Math.abs(x - 78) < 28 && v < 0.56) {
            dark += (1 - Math.abs(x - 78) / 28) * 0.28;
          }
        }
        setPix(part, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
    // End-grain vertical edges
    for (const ex of [22, 134]) {
      const topY = 102;
      for (let y = topY; y <= topY + 18; y++) setPix(part, ex, y, 2);
    }
    outlineStamp(part, dst, 2);
  }

  function drawHandlesAndBody(dst) {
    // 1. Winged wooden left & right handles
    const hPart = new Uint8Array(N * N);
    for (let side = -1; side <= 1; side += 2) {
      for (let t = 0; t <= 140; t++) {
        const s = t / 140; // 0 inner throat -> 1 flared wing tip
        const cx = 78 + side * (20 + s * 31);
        const cy = 74 + Math.sin(s * Math.PI * 0.85) * 8 - (s < 0.3 ? (0.3 - s) * 5 : 0) + s * 7;
        const rx = 7.8 + s * 3.6 - (s > 0.86 ? (s - 0.86) * 22 : 0);
        const ry = 7.8 + Math.sin(s * Math.PI) * 4.5 - (s > 0.85 ? (s - 0.85) * 15 : 0);
        const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
        const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const dx = (x - cx) / Math.max(1, rx);
            const dy = (y - cy) / Math.max(1, ry);
            if (dx * dx + dy * dy <= 1.0) {
              // Warm sculpted hardwood shading (deep red-brown tone in mono)
              const light = clamp(0.65 - dy * 0.62 - dx * side * 0.14, 0, 1);
              let dark = 0.78 - light * 0.62;
              // Crisp top sunlit rim band
              if (dy < -0.35 && dy > -0.80) dark = 0.06;
              // Fine woodgrain hatch lines following curve
              if ((((y + Math.round(Math.sin(x * 0.14) * 2.2)) % 5) + 5) % 5 === 0 && dy > -0.2) dark += 0.24;
              // Deep under-belly hatch
              if (dy > 0.38 && ((x + y) & 1) === 0) dark += 0.18;
              setPix(hPart, x, y, bayer(x, y) < dark ? 2 : 1);
            }
          }
        }
      }
    }
    outlineStamp(hPart, dst, 3);

    // 2. Central cast-metal spokeshave body plate
    const bPart = new Uint8Array(N * N);
    for (let y = 58; y <= 98; y++) {
      for (let x = 51; x <= 105; x++) {
        const dx = (x - 78) / 27;
        const dy = (y - 78) / 20;
        // Rounded trapezoidal body with arched shoulders
        const halfW = y < 68 ? 19 + (y - 58) * 0.85 : y > 88 ? 27 - (y - 88) * 0.55 : 27;
        if (Math.abs(x - 78) > halfW) continue;
        // Corner fillet
        if (y > 92 && Math.abs(x - 78) > 19) continue;
        let dark = 0.18 + Math.max(0, dy) * 0.28 + Math.abs(dx) * 0.16;
        // Clean diagonal steel reflection sheen
        if (Math.abs((x - 70) + (y - 66) * 0.85) < 4.2) dark = 0.0;
        // Engraved recessed throat pocket at bottom
        if (y >= 88 && Math.abs(x - 78) < 13) dark = 0.88;
        // Side bevel hatch lines
        if (Math.abs(x - 78) > 18 && ((x - y) & 3) === 0) dark += 0.22;
        setPix(bPart, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
    // Inner frame lines on steel plate
    for (let x = 58; x <= 98; x++) setPix(bPart, x, 66, 2);
    for (let x = 60; x <= 96; x++) setPix(bPart, x, 87, 2);
    outlineStamp(bPart, dst, 2);

    // 3. Central blade cap iron & gleaming chamfer
    const cPart = new Uint8Array(N * N);
    for (let y = 66; y <= 87; y++) {
      for (let x = 65; x <= 91; x++) {
        let dark = 0.24 + (y - 66) / 22 * 0.35;
        if (x < 71) dark = 0.05;
        if (Math.abs((x - 74) + (y - 72) * 0.7) < 3.0) dark = 0.0;
        setPix(cPart, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
    // Brass center bolt knob
    for (let y = 70; y <= 82; y++) {
      for (let x = 72; x <= 84; x++) {
        const d = Math.hypot(x - 78, y - 76);
        if (d <= 5.8) {
          const dark = d > 4.2 ? 1.0 : (x < 78 && y < 76 ? 0.0 : 0.45);
          setPix(cPart, x, y, bayer(x, y) < dark ? 2 : 1);
        }
      }
    }
    // Left & right brass adjuster wheels peeking above shoulder
    for (const kx of [62, 94]) {
      for (let y = 51; y <= 65; y++) {
        for (let x = kx - 7; x <= kx + 7; x++) {
          const dx = (x - kx) / 7, dy = (y - 58) / 6.5;
          if (dx * dx + dy * dy <= 1.0) {
            let dark = dy > 0.2 ? 0.62 : 0.14;
            if ((x & 1) === 0 && Math.abs(dy) < 0.75) dark += 0.35;
            setPix(cPart, x, y, bayer(x, y) < dark ? 2 : 1);
          }
        }
      }
    }
    outlineStamp(cPart, dst, 2);
  }

  function drawShaving(dst, t) {
    const ph = (t / 48) * Math.PI * 2;
    const sPart = new Uint8Array(N * N);
    const sway = Math.sin(ph) * 4.5;
    const lift = Math.cos(ph) * 3.0;
    // Spiral ribbon emerging from throat mouth up and curling gracefully
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 throat -> 1 curled tip
      let cx, cy, w;
      if (u < 0.38) {
        const k = u / 0.38;
        cx = 78 - Math.sin(k * Math.PI * 0.65) * 13 + sway * k * 0.3;
        cy = 62 - k * 19 - lift * k * 0.2;
        w = 4.2 + k * 2.0;
      } else {
        const k = (u - 0.38) / 0.62;
        const a = Math.PI * 1.15 - k * Math.PI * 1.72;
        const r = 15.5 - k * 8.2;
        cx = 82 + sway * 0.55 + Math.cos(a) * r;
        cy = 41 - lift * 0.45 + Math.sin(a) * r * 0.80;
        w = 6.0 - k * 3.5;
      }
      const x0 = Math.floor(cx - w), x1 = Math.ceil(cx + w);
      const y0 = Math.floor(cy - w * 0.65), y1 = Math.ceil(cy + w * 0.65);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / Math.max(1, w);
          const dy = (y - cy) / Math.max(1, w * 0.65);
          if (dx * dx + dy * dy <= 1.0) {
            // Crisp papery cream ribbon with delicate curling shade
            const dark = u > 0.68 ? 0.28 + (u - 0.68) * 0.8 : (dy > 0.35 ? 0.26 : 0.0);
            setPix(sPart, x, y, bayer(x, y) < dark ? 2 : 1);
          }
        }
      }
    }
    outlineStamp(sPart, dst, 2);
  }

  function drawChip(dst, cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.0) setPix(dst, cx + dx, cy + dy, d <= r - 0.3 ? 1 : 2);
      }
    }
  }

  function drawPullLines(dst, t) {
    const ph = (t / 48) * Math.PI * 2;
    const shift = Math.sin(ph) * 2.0;
    for (const sx of [32, 118]) {
      for (let i = 0; i < 8; i++) {
        setPix(dst, sx + i, Math.round(125 + shift), 2);
        setPix(dst, sx + i, Math.round(126 + shift), 2);
      }
    }
  }

  // Bake static board first, then dynamic tool bobbing on top
  const boardBuf = new Uint8Array(N * N);
  const toolBuf = new Uint8Array(N * N);
  drawCurvedBoard(boardBuf);
  drawHandlesAndBody(toolBuf);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(boardBuf);

    // Subtle pulling motion of tool along board
    const tx = Math.round(Math.sin(ph) * 2.0);
    const ty = Math.round(Math.sin(ph * 2) * 1.4);
    for (let y = 4; y < N - 4; y++) {
      const sy = y - ty;
      if (sy < 4 || sy >= N - 4) continue;
      for (let x = 4; x < N - 4; x++) {
        const sx = x - tx;
        if (sx < 4 || sx >= N - 4) continue;
        const v = toolBuf[sy * N + sx];
        if (v) workBuf[y * N + x] = v;
      }
    }

    // Dynamic curling white wood shaving rising from central throat
    drawShaving(workBuf, t);

    // Tiny wood flakes fluttering off
    const f1 = (t / 48);
    drawChip(workBuf, 54 - f1 * 16, 46 - Math.sin(f1 * Math.PI) * 14, 2);
    const f2 = ((t + 22) % 48) / 48;
    drawChip(workBuf, 102 + f2 * 14, 52 - Math.sin(f2 * Math.PI) * 12, 2);

    // Subtle wood-pull action lines
    drawPullLines(workBuf, t);

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spoke_shave_mono;
},
function(){
const street_umbrella_share_box_mono = (() => {
  // 街角の貸し傘シェアボックス　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const backBuf = new Uint8Array(N * N);
  const frontFrame = new Uint8Array(N * N);
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
    const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  // Bake cabinet body & dark recessed umbrella bay
  for (let y = 14; y <= 142; y++) {
    for (let x = 32; x <= 124; x++) {
      if (!inRoundRect(x, y, 32, 14, 124, 142, 8)) continue;
      // Outer 3px black border
      if (!inRoundRect(x, y, 35, 17, 121, 139, 6)) {
        setPix(backBuf, x, y, 2);
        continue;
      }
      // Inside upper header panel (y: 17..41)
      if (y <= 41) {
        let dark = 0.28 + (y - 17) / 24 * 0.22;
        if (x < 40) dark = 0.04;
        if (x > 116) dark = 0.68;
        // Diagonal glossy top sheen band
        if (Math.abs((x - 54) + (y - 17) * 0.9) < 8) dark = 0.04;
        if (y >= 40) dark = 1.0;
        // Abstract horizontal pill emblem on left (no text!)
        if (y >= 24 && y <= 33 && x >= 44 && x <= 90) {
          if (y === 24 || y === 33 || x === 44 || x === 90) dark = 1.0;
          else if (y >= 27 && y <= 30 && x >= 50 && x <= 84) dark = 0.0;
          else dark = 0.85;
        }
        setPix(backBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      } else if (x >= 44 && x <= 112 && y >= 47 && y <= 119) {
        // Dark recessed umbrella bay inside cabinet
        let dark = 0.72 + (1 - (y - 47) / 72) * 0.14;
        if (x < 47 || y < 50) dark = 1.0;
        // Subtle vertical divider rails behind umbrellas
        if (x === 57 || x === 71 || x === 85 || x === 99) dark = 0.95;
        setPix(backBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      } else {
        // Side columns & lower tray rim (blue enameled steel in mono)
        let dark = 0.38;
        if (x < 41) dark = 0.08;
        if (x > 115) dark = 0.62;
        if (y > 120) {
          // Lower drip tray plinth
          dark = y < 126 ? 0.18 : 0.48;
          if (y >= 120 && y <= 122) dark = 1.0;
          if (y >= 134 && y <= 136) dark = 1.0;
          if (x >= 46 && x <= 110 && y >= 127 && y <= 132) {
            dark = (y === 127 || y === 132 || x === 46 || x === 110) ? 1.0 : 0.82;
          }
        }
        // Small vertical hatch shading along right pillar
        if (x > 112 && y < 120 && ((y + x) & 3) === 0) dark += 0.25;
        setPix(backBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }
  // Base feet notches
  for (let x = 38; x <= 52; x++) { setPix(backBuf, x, 141, 2); setPix(backBuf, x, 142, 2); }
  for (let x = 104; x <= 118; x++) { setPix(backBuf, x, 141, 2); setPix(backBuf, x, 142, 2); }

  // Bake inner rim lip around bay
  for (let x = 42; x <= 114; x++) {
    setPix(frontFrame, x, 45, 2); setPix(frontFrame, x, 46, 2);
    setPix(frontFrame, x, 120, 2); setPix(frontFrame, x, 121, 2);
  }
  for (let y = 45; y <= 121; y++) {
    setPix(frontFrame, 42, y, 2); setPix(frontFrame, 43, y, 2);
    setPix(frontFrame, 113, y, 2); setPix(frontFrame, 114, y, 2);
  }
  // Lower horizontal locking bar across umbrella handles
  for (let x = 42; x <= 114; x++) {
    setPix(frontFrame, x, 110, 2);
    setPix(frontFrame, x, 111, 1);
    setPix(frontFrame, x, 112, 1);
    setPix(frontFrame, x, 113, 2);
    setPix(frontFrame, x, 114, 2);
  }

  function drawUmbrella(dst, cx, baseY, patternIdx, isHero) {
    const topY = baseY - 56;
    const hY = baseY - 46;
    // Tip ferrule & handle top
    for (let y = topY; y <= hY; y++) {
      const w = y < topY + 6 ? 2 : 3;
      for (let x = cx - w; x <= cx + w; x++) {
        if (Math.abs(x - cx) === w || y === topY) setPix(dst, x, y, 2);
        else setPix(dst, x, y, (x < cx) ? 1 : 2);
      }
    }
    // Folded fabric cone
    for (let y = hY + 1; y <= baseY; y++) {
      const v = (y - hY) / (baseY - hY);
      const halfW = 3.2 + v * 3.1;
      for (let x = Math.floor(cx - halfW - 1.6); x <= Math.ceil(cx + halfW + 1.6); x++) {
        const ax = Math.abs(x - cx);
        if (ax > halfW) {
          setPix(dst, x, y, 2);
          continue;
        }
        // Varied halftone patterns so all 5 umbrellas read distinct in 1-bit!
        let dark;
        const nu = (x - cx) / halfW;
        if (patternIdx === 0) {
          // Crisp light striped
          dark = (Math.abs(nu) > 0.35 && nu > 0) ? 0.48 : 0.08;
        } else if (patternIdx === 1) {
          // Diagonal woodcut hatch
          dark = (((x + y) % 4) === 0 ? 0.92 : 0.14) + (nu > 0.25 ? 0.22 : 0);
        } else if (patternIdx === 2) {
          // Hero center umbrella: bright crisp white with bold rib folds
          dark = Math.abs(nu) < 0.18 ? 0.0 : (nu > 0.4 ? 0.42 : 0.04);
          if (isHero && (y % 9 === 0)) dark += 0.32;
        } else if (patternIdx === 3) {
          // Dense halftone dark grey
          dark = 0.56 + nu * 0.22;
        } else {
          // Cross-hatch plaid feel
          dark = (((x - y) & 3) === 0 || ((x + y) & 3) === 0) ? 0.65 : 0.16;
        }
        // Central pleat crease
        if (Math.abs(x - cx) < 0.6) dark = 0.85;
        setPix(dst, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
    // Strap wrap band around waist
    const sy = baseY - 22;
    for (let y = sy; y <= sy + 3; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        setPix(dst, x, y, (y === sy || y === sy + 3) ? 2 : 1);
      }
    }
    // Curved bottom handle hook / knob peeking downward
    for (let y = baseY + 1; y <= baseY + 6; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        setPix(dst, x, y, (Math.abs(x - cx) >= 2 || y === baseY + 6) ? 2 : 1);
      }
    }
  }

  function sparkle(dst, cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPix(dst, cx + i, cy - 1, 2); setPix(dst, cx + i, cy + 1, 2);
      setPix(dst, cx - 1, cy + i, 2); setPix(dst, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      setPix(dst, cx + i, cy, 1);
      setPix(dst, cx, cy + i, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(backBuf);

    // Smooth pop-up wave for center umbrella (#2)
    const raw = Math.sin(ph - Math.PI * 0.5) * 0.5 + 0.5;
    const pop = Math.round(Math.pow(raw, 1.35) * 15);

    const xs = [50, 64, 78, 92, 106];
    for (let i = 0; i < 5; i++) {
      if (i === 2) continue;
      drawUmbrella(workBuf, xs[i], 109, i, false);
    }
    // Render front frame lip before elevated hero umbrella so it rises neatly out of slot
    for (let i = 0; i < N * N; i++) {
      if (frontFrame[i]) workBuf[i] = frontFrame[i];
    }
    // Hero center umbrella lifts right up!
    drawUmbrella(workBuf, xs[2], 109 - pop, 2, true);

    // Status indicator lamp top-right (glowing white core pulsing!)
    const lx = 104, ly = 29;
    const glow = raw > 0.35;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.5) {
          if (d > 4.0) setPix(workBuf, lx + dx, ly + dy, 2);
          else if (glow) setPix(workBuf, lx + dx, ly + dy, d < 2.8 ? 1 : (bayer(lx + dx, ly + dy) < 0.25 ? 2 : 1));
          else setPix(workBuf, lx + dx, ly + dy, bayer(lx + dx, ly + dy) < 0.65 ? 2 : 1);
        }
      }
    }
    if (raw > 0.45) {
      const sr = Math.round(3 + raw * 5);
      sparkle(workBuf, lx, ly, sr);
      // Small pop sparkle above rising center umbrella tip
      sparkle(workBuf, xs[2] + 10, 46 - pop, Math.round(raw * 5));
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_umbrella_share_box_mono;
},
function(){
const terracotta_roof_clay_mono = (() => {
  // 素焼き赤土のカーブ瓦パーツ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Pixel metadata baked at init so sunlit band animates in ~0.1ms!
  // type: 0 clear, 1 black ink, 2 white highlight, 3 tile surface (u, theta encoded), 4 rail/cavity
  const metaType = new Uint8Array(N * N);
  const metaU = new Float32Array(N * N);
  const metaA = new Float32Array(N * N);
  const baseDark = new Float32Array(N * N);

  function setInk(x, y) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) {
      metaType[y * N + x] = 1;
      baseDark[y * N + x] = 1.0;
    }
  }

  // Bake wooden batten support rails beneath tiles
  function bakeRail(x0, y0, x1, y1, halfThick) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const px = x - x0, py = y - y0;
        const proj = (px * dx + py * dy) / len;
        if (proj < -1 || proj > len + 1) continue;
        const perp = px * nx + py * ny;
        if (Math.abs(perp) <= halfThick + 1.8) {
          const i = y * N + x;
          if (Math.abs(perp) > halfThick - 0.5 || proj < 1.2 || proj > len - 1.2) {
            metaType[i] = 1;
            baseDark[i] = 1.0;
          } else {
            metaType[i] = 4;
            let d = perp > 0.2 ? 0.72 : 0.34;
            if (((x + y) & 3) === 0) d += 0.18;
            baseDark[i] = d;
          }
        }
      }
    }
  }

  // Paint an oblique semicircular clay barrel tile going from front-left (cx0, cy0) back-right (cx1, cy1)
  function bakeTile(cx0, cy0, cx1, cy1, radX, radY, thick) {
    const layers = new Uint8Array(N * N);
    const lu = new Float32Array(N * N);
    const la = new Float32Array(N * N);
    const ld = new Float32Array(N * N);

    // 1. Dark shadowed inner barrel cavity (far-underneath concave curve)
    for (let s = 120; s >= 0; s--) {
      const u = s / 120; // 0 front lip -> 1 back end
      const cx = cx0 + (cx1 - cx0) * u;
      const cy = cy0 + (cy1 - cy0) * u;
      const rInX = radX - thick;
      const rInY = radY - thick;
      for (let a = 0; a <= 180; a++) {
        const th = (a / 180) * Math.PI; // 0 right -> PI left across arch
        const x = Math.round(cx + Math.cos(th) * rInX);
        const y = Math.round(cy - Math.sin(th) * rInY);
        if (x >= 5 && x < N - 5 && y >= 5 && y < N - 5) {
          const i = y * N + x;
          if (!layers[i]) {
            layers[i] = 4;
            // Inside underside gets deeply hatched near front lip
            ld[i] = u < 0.3 ? 0.65 + (1 - Math.sin(th)) * 0.28 : 0.85;
            if (Math.sin(th) < 0.35) ld[i] = 0.92;
          }
        }
      }
    }
    // Fill floor opening of arch cleanly so front mouth looks hollow & recessed
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const cx = cx0 + (cx1 - cx0) * u;
      const cy = cy0 + (cy1 - cy0) * u;
      for (let dx = -(radX - thick); dx <= (radX - thick); dx++) {
        const f = Math.max(0, 1 - (dx / (radX - thick)) * (dx / (radX - thick)));
        const hMax = Math.sqrt(f) * (radY - thick);
        for (let dy = 0; dy <= hMax; dy++) {
          const px = Math.round(cx + dx);
          const py = Math.round(cy - dy);
          if (px >= 5 && px < N - 5 && py >= 5 && py < N - 5) {
            const i = py * N + px;
            if (!layers[i]) {
              layers[i] = 4;
              // Cross-hatched shadow interior under terracotta arch
              ld[i] = dy < 10 ? 0.35 + (dx / radX) * 0.25 : 0.62 + dy / hMax * 0.3;
              if (((px + py) & 3) === 0) ld[i] += 0.22;
            }
          }
        }
      }
    }

    // 2. Curved top outer clay shell (sweep from back to front so front lip wins)
    for (let s = 220; s >= 0; s--) {
      const u = s / 220;
      const cx = cx0 + (cx1 - cx0) * u;
      const cy = cy0 + (cy1 - cy0) * u;
      for (let a = 0; a <= 240; a++) {
        const th = (a / 240) * Math.PI;
        const px = Math.round(cx + Math.cos(th) * radX);
        const py = Math.round(cy - Math.sin(th) * radY);
        if (px < 5 || px >= N - 5 || py < 5 || py >= N - 5) continue;
        const i = py * N + px;
        layers[i] = 3;
        lu[i] = u;
        la[i] = th;
        // Terracotta warm matte tone: bright top-left ridge (th ~ 2.1), deeper shaded right flank (th ~ 0.4)
        const sun = Math.sin(th - 0.32);
        const grain = (hash2(px, py) - 0.5) * 0.14;
        const rib = Math.sin(u * 42.0) * 0.04;
        let d = 0.56 - sun * 0.44 + grain + rib;
        // Subtle earthy cross-hatching on shadow flank
        if (th < 1.15 && ((px + py) % 5) === 0) d += 0.18;
        if (th < 0.72 && ((px - py) % 4) === 0) d += 0.18;
        // Subtle clay speckle pits
        if (hash2(px >> 1, py >> 1) > 0.90) d += 0.16;
        // Top longitudinal rim highlight edge
        if (th > 1.8 && th < 2.25) d -= 0.10;
        ld[i] = Math.max(0.06, Math.min(0.92, d));
      }
    }

    // 3. Thick front lip rim crescent (at u = 0)
    for (let a = 0; a <= 240; a++) {
      const th = (a / 240) * Math.PI;
      for (let rr = radX - thick; rr <= radX; rr += 0.7) {
        const rx = rr;
        const ry = rr * (radY / radX);
        const px = Math.round(cx0 + Math.cos(th) * rx);
        const py = Math.round(cy0 - Math.sin(th) * ry);
        if (px < 5 || px >= N - 5 || py < 5 || py >= N - 5) continue;
        const i = py * N + px;
        const isEdge = rr < radX - thick + 1.5 || rr > radX - 1.5;
        layers[i] = isEdge ? 1 : 2;
        ld[i] = isEdge ? 1.0 : (th < 1.0 ? 0.55 : 0.12);
      }
    }
    // Bottom cut foot edges of front lip
    for (let dx = -radX; dx <= -radX + thick; dx++) {
      setInk(Math.round(cx0 + dx), Math.round(cy0));
      setInk(Math.round(cx0 + dx), Math.round(cy0 + 1));
    }
    for (let dx = radX - thick; dx <= radX; dx++) {
      setInk(Math.round(cx0 + dx), Math.round(cy0));
      setInk(Math.round(cx0 + dx), Math.round(cy0 + 1));
    }

    // Composite into global static meta buffers with crisp 2px ink outline
    for (let y = 5; y < N - 5; y++) {
      for (let x = 5; x < N - 5; x++) {
        const i = y * N + x;
        if (layers[i]) {
          metaType[i] = layers[i];
          metaU[i] = lu[i];
          metaA[i] = la[i];
          baseDark[i] = ld[i];
        } else {
          // Check neighbor for crisp silhouette outline
          let hit = false;
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy <= 4.5 && layers[(y + dy) * N + (x + dx)]) { hit = true; break; }
            }
          }
          if (hit && !metaType[i]) {
            metaType[i] = 1;
            baseDark[i] = 1.0;
          }
        }
      }
    }
    // Re-stamp inner crease at back tile seam
    for (let s = 0; s <= 120; s++) {
      const u = s / 120;
      const cx = cx0 + (cx1 - cx0) * u;
      const cy = cy0 + (cy1 - cy0) * u;
      setInk(Math.round(cx - radX), Math.round(cy));
      setInk(Math.round(cx + radX), Math.round(cy));
    }
  }

  // Build scene: wooden batten rails under lower-right, back upper tile, foreground tile
  bakeRail(64, 127, 134, 92, 3.2);
  bakeRail(44, 114, 114, 78, 3.2);
  bakeTile(90, 86, 114, 58, 34, 32, 6.2); // back overlapping tile
  bakeTile(56, 111, 88, 72, 38, 36, 7.0); // main foreground curved tile

  // Crisp 2px outer ink finish around batten rails & seam contrast
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Gliding sunlight highlight band moving smoothly across curved terracotta tops!
    const sweepPos = -0.35 + (t / 48) * 1.7;
    const pulseLift = Math.sin(ph) * 0.04;

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        const tp = metaType[i];
        if (!tp) { out[i] = 0; continue; }
        if (tp === 1) { out[i] = BLACK; continue; }
        if (tp === 2) {
          out[i] = bayer(x, y) < baseDark[i] ? BLACK : WHITE;
          continue;
        }
        let d = baseDark[i];
        if (tp === 3) {
          const u = metaU[i];
          const th = metaA[i];
          // Angled sunlit band traveling down-and-across the clay curve
          const bandCoord = u * 0.72 + (1 - th / Math.PI) * 0.48;
          const dist = Math.abs(bandCoord - sweepPos);
          if (dist < 0.16) {
            d -= (1 - dist / 0.16) * 0.34;
          } else if (dist < 0.24) {
            d -= (1 - dist / 0.24) * 0.10;
          }
          d += pulseLift;
        }
        out[i] = bayer(x, y) < d ? BLACK : WHITE;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terracotta_roof_clay_mono;
},
function(){
const oyster_drying_shack_mono = (() => {
  // 貝殻が吊るされた海辺の牡蠣小屋　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const staticBuf = new Uint8Array(N * N);
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function rect(b, x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPix(b, x, y, fn(x, y));
    }
  }

  // 1. Stone / dock plinth foundation (y: 125..138, x: 20..136)
  rect(staticBuf, 20, 125, 136, 138, (x, y) => {
    if (x <= 22 || x >= 134 || y <= 126 || y >= 136) return 2;
    const stone = ((x + (y > 131 ? 7 : 0)) % 14) === 0 || y === 131;
    if (stone) return 2;
    const d = y > 131 ? 0.62 : 0.34;
    return bayer(x, y) < d ? 2 : 1;
  });

  // 2. Main weathered wooden shack wall (x: 28..128, y: 78..125)
  rect(staticBuf, 28, 78, 128, 125, (x, y) => {
    if (x <= 30 || x >= 126) return 2;
    // Vertical plank joints every 10px
    const seam = ((x - 28) % 10) === 0;
    if (seam) return 2;
    // Eaves shadow fading downward
    const shadow = y < 86 ? 0.68 : y < 94 ? 0.44 : 0.28 + ((x - 28) / 100) * 0.16;
    const grain = ((x + Math.floor(y / 6)) & 3) === 0 ? 0.14 : 0;
    return bayer(x, y) < (shadow + grain) ? 2 : 1;
  });

  // Corner timber posts
  for (const px of [28, 122]) {
    rect(staticBuf, px, 78, px + 6, 125, (x, y) => {
      if (x === px || x === px + 6) return 2;
      return bayer(x, y) < (x < px + 3 ? 0.18 : 0.65) ? 2 : 1;
    });
  }

  // 3. Warm glowing paned casement on left (x: 42..72, y: 92..114)
  rect(staticBuf, 40, 90, 74, 116, (x, y) => {
    if (x <= 42 || x >= 72 || y <= 92 || y >= 114) return 2;
    // Lower sill bar
    if (y >= 111) return bayer(x, y) < 0.45 ? 2 : 1;
    // Cross mullions
    if (x === 56 || x === 57 || y === 101 || y === 102) return 2;
    // Bright cozy glowing panes with diagonal glass glint
    const glint = Math.abs((x - 48) + (y - 96)) < 3;
    return glint ? 1 : (bayer(x, y) < 0.08 ? 2 : 1);
  });

  // 4. Planked wooden door on right (x: 84..107, y: 88..125)
  rect(staticBuf, 82, 86, 109, 125, (x, y) => {
    if (x <= 84 || x >= 107 || y <= 88) return 2;
    if (((x - 84) % 6) === 0) return 2;
    // Diagonal wood cross-hatch
    const d = 0.56 + (y - 88) / 38 * 0.14;
    if (Math.abs(x - 101) <= 1 && Math.abs(y - 107) <= 1) return 1; // brass knob
    return bayer(x, y) < d ? 2 : 1;
  });

  // 5. Oyster basket right beside door (x: 109..124, y: 112..126)
  rect(staticBuf, 108, 110, 125, 126, (x, y) => {
    if (y < 115) {
      // heaped bumpy oyster shells
      const dx = (x - 116.5) / 8.0, dy = (y - 115) / 5.0;
      if (dx * dx + dy * dy <= 1.0) {
        if (dx * dx + dy * dy > 0.72) return 2;
        return bayer(x, y) < 0.18 ? 2 : 1;
      }
      return 0;
    }
    const taper = (y - 115) * 0.2;
    if (Math.abs(x - 116.5) > 8.2 - taper) return 0;
    if (Math.abs(x - 116.5) > 6.6 - taper || y === 115 || y === 126) return 2;
    // Woven wicker cross-hatch
    return ((x + y) & 3) === 0 || ((x - y) & 3) === 0 ? 2 : 1;
  });

  // 6. Brick chimney on left slope (x: 34..49, y: 36..62)
  rect(staticBuf, 34, 36, 49, 62, (x, y) => {
    if (y <= 41) {
      if (x <= 33 || x >= 50 || y <= 37 || y === 41) return 2;
      return bayer(x, y) < 0.35 ? 2 : 1;
    }
    if (x <= 35 || x >= 48) return 2;
    const brickRow = Math.floor((y - 41) / 5);
    if ((y - 41) % 5 === 0) return 2;
    if (((x + (brickRow & 1) * 4) % 7) === 0) return 2;
    return bayer(x, y) < (x < 41 ? 0.36 : 0.66) ? 2 : 1;
  });

  // 7. Pitched shingle roof overhanging wall (y: 44..80)
  for (let y = 44; y <= 80; y++) {
    const v = (y - 44) / 36;
    const halfW = 36 + v * 28;
    const x0 = Math.round(78 - halfW);
    const x1 = Math.round(78 + halfW);
    for (let x = x0; x <= x1; x++) {
      // Crisp 3px outer outline & ridge beam
      if (y <= 47 || x <= x0 + 2 || x >= x1 - 2 || y >= 78) {
        setPix(staticBuf, x, y, 2);
        continue;
      }
      // Shingle courses
      const course = Math.floor((y - 47) / 6);
      const localY = (y - 47) % 6;
      const offset = (course & 1) * 5;
      if (localY === 5) {
        setPix(staticBuf, x, y, 2);
        continue;
      }
      if (((x + offset) % 10) === 0) {
        setPix(staticBuf, x, y, 2);
        continue;
      }
      // Classic woodcut slope value: sunlit upper courses, deeper lower eaves
      let dark = 0.24 + v * 0.28 + (x > 84 ? 0.16 : 0);
      if (localY === 0) dark -= 0.18;
      if (localY === 4) dark += 0.22;
      setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
    }
  }
  // White sunlit fascia highlight along roof ridge
  for (let x = 44; x <= 112; x++) {
    setPix(staticBuf, x, 48, 1);
    setPix(staticBuf, x, 49, 1);
  }

  // Hanging scalloped oyster shell helper
  function drawShell(dst, cx, cy, sway) {
    // Twine vertical cord
    for (let y = 78; y <= cy - 4; y++) {
      const lx = Math.round(cx + sway * ((y - 78) / (cy - 78)));
      setPix(dst, lx, y, 2);
    }
    const sx = cx + sway;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        // Fan scallop silhouette narrower at top
        const w = 3.2 + (dy + 5) * 0.22;
        if (Math.abs(dx) <= w && dy * dy / 25 + dx * dx / (w * w + 0.5) <= 1.0) {
          const isEdge = Math.abs(dx) > w - 1.1 || dy === -5 || dy === 5;
          if (isEdge) setPix(dst, Math.round(sx + dx), Math.round(cy + dy), 2);
          else {
            // Subtle vertical fan ribs on bright white oyster shell
            const rib = (dx === 0 || Math.abs(dx) === 2) && dy > -1;
            setPix(dst, Math.round(sx + dx), Math.round(cy + dy), rib ? 2 : 1);
          }
        }
      }
    }
  }

  // Drifting white smoke puff helper with crisp black outline
  function drawPuff(dst, cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.4) {
          if (d > r - 0.6) setPix(dst, cx + dx, cy + dy, 2);
          else {
            // Crisp snowy white top, gentle stipple shadow bottom-right
            const shade = dx > 1 && dy > 1 ? 0.32 : 0.0;
            setPix(dst, cx + dx, cy + dy, bayer(cx + dx, cy + dy) < shade ? 2 : 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticBuf);

    // 1. Drifting aromatic chimney smoke clouds looping smoothly upward
    for (let i = 0; i < 3; i++) {
      const life = ((t / 48) + i / 3) % 1;
      const sx = 42 + life * 24 + Math.sin(life * Math.PI * 2) * 3;
      const sy = 33 - life * 21;
      const sr = Math.round(4 + Math.sin(life * Math.PI) * 5.2);
      if (sr >= 3) drawPuff(workBuf, sx, sy, sr);
    }

    // 2. Curved sagging twine rope across eaves holding 7 white shells swaying
    for (let x = 26; x <= 130; x++) {
      const u = (x - 78) / 52;
      const y = Math.round(80 + (1 - u * u) * 3.5);
      setPix(workBuf, x, y, 2);
    }
    const xs = [30, 46, 62, 78, 94, 110, 126];
    for (let i = 0; i < xs.length; i++) {
      const hang = 88 + (i % 2) * 2;
      const sway = Math.sin(ph + i * 0.65) * 2.8;
      drawShell(workBuf, xs[i], hang, sway);
    }

    // 3. Subtle sea-breeze shimmer dashes near roof
    const waveX = Math.round(108 + Math.sin(ph) * 6);
    for (let i = 0; i < 8; i++) {
      setPix(workBuf, waveX + i, 30, 2);
      setPix(workBuf, waveX - 10 + i, 34, 2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oyster_drying_shack_mono;
},
function(){
const amber_pollen_swirl_fx_mono = (() => {
  // 黄金の花粉が舞う森の癒やし風　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const buf = new Uint8Array(N * N);

  function setPix(x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) buf[y * N + x] = v;
  }

  function stampDisc(cx, cy, r, fn) {
    const x0 = Math.floor(cx - r - 2), x1 = Math.ceil(cx + r + 2);
    const y0 = Math.floor(cy - r - 2), y1 = Math.ceil(cy + r + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r + 1.8) {
          if (d > r - 0.1) setPix(x, y, 2);
          else setPix(x, y, fn(x, y, d / r));
        }
      }
    }
  }

  function drawPollenOrb(cx, cy, r) {
    stampDisc(cx, cy, r, (x, y, f) => {
      if (f < 0.45 && (x <= cx) && (y <= cy)) return 1;
      const dark = 0.08 + Math.max(0, (x - cx + y - cy) / (r * 2.2)) * 0.45;
      return bayer(x, y) < dark ? 2 : 1;
    });
  }

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPix(cx + i, cy - 1, 2); setPix(cx + i, cy + 1, 2);
      setPix(cx - 1, cy + i, 2); setPix(cx + 1, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) setPix(cx + dx, cy + dy, 2);
      }
    }
    for (let i = -r; i <= r; i++) {
      setPix(cx + i, cy, 1);
      setPix(cx, cy + i, 1);
    }
  }

  // Draw one spiral ribbon segment using clean layered ink + halftone/hatch
  function drawRibbonSlice(cx, cy, halfW, isMain, isFront, u) {
    const r = halfW;
    const x0 = Math.floor(cx - r - 2), x1 = Math.ceil(cx + r + 2);
    const y0 = Math.floor(cy - r * 0.65 - 2), y1 = Math.ceil(cy + r * 0.65 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / Math.max(1, r);
        const dy = (y - cy) / Math.max(1, r * 0.65);
        const d = Math.hypot(dx, dy);
        if (d > 1.28) continue;
        if (d > 0.96) {
          setPix(x, y, 2);
          continue;
        }
        if (isMain) {
          // Leafy green forest wind ribbon: bright crest, diagonal engraved hatch on belly
          let dark = isFront ? 0.16 + dy * 0.34 : 0.48 + dy * 0.25;
          if (dy < -0.35 && isFront) dark = 0.0;
          if (((x + y) & 3) === 0 && dy > 0.15) dark += 0.22;
          setPix(x, y, bayer(x, y) < dark ? 2 : 1);
        } else {
          // Delicate golden breeze secondary band
          let dark = isFront ? 0.06 + Math.max(0, dy) * 0.24 : 0.32 + Math.max(0, dy) * 0.28;
          if (Math.sin(u * 30) > 0.35 && dy > 0.1) dark += 0.2;
          setPix(x, y, bayer(x, y) < dark ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Collect spiral samples for both helix strands & depth sort (back first, front second)
    const samples = [];
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 bottom -> 1 top
      const taper = Math.sin(u * Math.PI);
      const y = 136 - u * 116;
      const radX = 16 + taper * 34;
      const a1 = u * Math.PI * 3.15 - ph;
      const a2 = a1 + Math.PI;
      samples.push({ x: 78 + Math.sin(a1) * radX, y, z: Math.cos(a1), w: 2.5 + taper * 4.4, main: true, u });
      samples.push({ x: 78 + Math.sin(a2) * radX, y, z: Math.cos(a2), w: 1.8 + taper * 3.0, main: false, u });
    }
    samples.sort((a, b) => a.z - b.z);

    // Draw back helix halves
    for (const s of samples) {
      if (s.z >= 0) break;
      drawRibbonSlice(s.x, s.y, s.w, s.main, false, s.u);
    }

    // Back rising pollen specks
    for (let i = 0; i < 10; i++) {
      const u = ((i / 10) + (t / 48)) % 1;
      const a = u * Math.PI * 3.5 + i * 1.4 - ph;
      if (Math.cos(a) < 0) {
        const px = 78 + Math.sin(a) * (20 + Math.sin(u * Math.PI) * 38);
        const py = 134 - u * 112;
        drawPollenOrb(px, py, i % 3 === 0 ? 4.5 : 3);
      }
    }

    // Draw front helix halves
    for (const s of samples) {
      if (s.z < 0) continue;
      drawRibbonSlice(s.x, s.y, s.w, s.main, true, s.u);
    }

    // Front glowing golden pollen orbs & twinkling diamond sparkles
    for (let i = 0; i < 12; i++) {
      const u = ((i / 12) + (t / 48)) % 1;
      const a = u * Math.PI * 3.5 + i * 1.4 - ph;
      if (Math.cos(a) >= 0) {
        const px = 78 + Math.sin(a) * (20 + Math.sin(u * Math.PI) * 38);
        const py = 134 - u * 112;
        if (i % 4 === 0) {
          sparkle(px, py, 5 + Math.round(Math.sin(u * Math.PI) * 4));
        } else {
          drawPollenOrb(px, py, i % 2 === 0 ? 4.8 : 3.2);
        }
      }
    }

    // Fixed anchor big healing sparkles gently breathing at crest & base
    sparkle(114, 42 + Math.sin(ph) * 4, Math.round(6 + Math.sin(ph) * 2.5));
    sparkle(42, 114 - Math.sin(ph) * 4, Math.round(6 - Math.sin(ph) * 2.5));

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_pollen_swirl_fx_mono;
},
function(){
const picture_frame_aspect_ui_mono = (() => {
  // 縦横比を切り替える比率枠UI　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const staticBuf = new Uint8Array(N * N);
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
    const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  // Bake sturdy rounded outer UI frame (landscape proportions matching 16bit_b2)
  for (let y = 26; y <= 130; y++) {
    for (let x = 14; x <= 142; x++) {
      if (!inRoundRect(x, y, 14, 26, 142, 130, 14)) continue;
      // Bold 3px outer black ink border
      if (!inRoundRect(x, y, 17, 29, 139, 127, 11)) {
        setPix(staticBuf, x, y, 2);
        continue;
      }
      // Inner matte viewport screen
      if (inRoundRect(x, y, 28, 39, 128, 117, 5)) {
        if (!inRoundRect(x, y, 30, 41, 126, 115, 4)) {
          setPix(staticBuf, x, y, 2);
          continue;
        }
        // Dark slate screen interior with crisp engraving dot grid & diagonal sheen
        let dark = 0.62 + (y - 41) / 74 * 0.14;
        if (Math.abs((x - 52) + (y - 41) * 1.1) < 12) dark -= 0.14;
        if (((x - 32) % 12 === 0) && ((y - 44) % 12 === 0)) dark = 0.28;
        setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      } else {
        // Thick glossy rounded frame bezel
        let dark = 0.22 + (y - 29) / 98 * 0.26;
        // Upper-left soft diagonal glass specular highlight sweep
        const diag = (x - 20) + (y - 28) * 1.45;
        if (diag < 66 && y < 44) dark = 0.04;
        else if (diag < 74 && y < 44) dark = 0.14;
        if (x < 28 && y < 74) dark = 0.08;
        // Lower-right engraved shadow plane
        if (y > 116 || x > 128) dark += 0.24;
        if (y > 120 && ((x + y) & 3) === 0) dark += 0.20;
        // Corner bevel sheen lines matching 16bit UI style
        if (Math.abs((x - 17) + (y - 29)) < 18 && x < 42 && y < 54) dark = 0.0;
        setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }

  // Outer corner L-brackets baked lightly inside frame corners for crisp UI polish
  function drawCornerBracket(b, cx, cy, sx, sy, len, thick, col) {
    for (let i = 0; i < len; i++) {
      for (let t = 0; t < thick; t++) {
        setPix(b, cx + sx * i, cy + sy * t, col);
        setPix(b, cx + sx * t, cy + sy * i, col);
      }
    }
  }
  drawCornerBracket(staticBuf, 22, 34, 1, 1, 12, 2, 1);
  drawCornerBracket(staticBuf, 134, 122, -1, -1, 12, 2, 1);
  drawCornerBracket(staticBuf, 134, 34, -1, 1, 10, 2, 1);
  drawCornerBracket(staticBuf, 22, 122, 1, -1, 10, 2, 1);

  function drawDashLine(b, x0, y0, x1, y1, phase) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.round(Math.hypot(dx, dy)));
    for (let i = 0; i <= len; i++) {
      const m = ((i + phase) % 8 + 8) % 8;
      if (m < 4) {
        const px = Math.round(x0 + (dx * i) / len);
        const py = Math.round(y0 + (dy * i) / len);
        setPix(b, px, py, 1);
        setPix(b, px + (dy !== 0 ? 1 : 0), py + (dx !== 0 ? 1 : 0), 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticBuf);

    // Smooth morphing aspect box oscillating between portrait (24x33 half) and landscape (42x25 half)
    const s = 0.5 + 0.5 * Math.sin(ph - Math.PI * 0.5);
    const e = s * s * (3 - 2 * s); // smoothstep
    const halfW = Math.round(23 + e * 21);
    const halfH = Math.round(33 - e * 10);
    const x0 = 78 - halfW;
    const x1 = 78 + halfW;
    const y0 = 78 - halfH;
    const y1 = 78 + halfH;

    // Subtle light highlight tint inside active aspect rectangle
    for (let y = y0 + 2; y <= y1 - 2; y++) {
      for (let x = x0 + 2; x <= x1 - 2; x++) {
        let d = 0.44 + (y - y0) / (y1 - y0) * 0.14;
        if (Math.abs((x - x0) + (y - y0) * 1.1 - 28) < 9) d -= 0.18;
        setPix(workBuf, x, y, bayer(x, y) < d ? 2 : 1);
      }
    }

    // Center crosshair dot pair (no text!)
    for (let d = -3; d <= 3; d++) {
      setPix(workBuf, 78 + d, 78, 1);
      setPix(workBuf, 78, 78 + d, 1);
    }
    setPix(workBuf, 78, 78, 2);

    // Animated marching dashed inner outline
    const dashShift = Math.floor(t / 3);
    drawDashLine(workBuf, x0, y0, x1, y0, dashShift);
    drawDashLine(workBuf, x1, y0, x1, y1, dashShift);
    drawDashLine(workBuf, x1, y1, x0, y1, dashShift);
    drawDashLine(workBuf, x0, y1, x0, y0, dashShift);

    // Crisp black outline rim behind bright corner drag handles
    for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      for (let i = -2; i <= 10; i++) {
        for (let k = -2; k <= 4; k++) {
          setPix(workBuf, cx + sx * i, cy + sy * k, 2);
          setPix(workBuf, cx + sx * k, cy + sy * i, 2);
        }
      }
      drawCornerBracket(workBuf, cx, cy, sx, sy, 9, 3, 1);
    }

    // Tiny subtle arrow ticks pulsing along horizontal/vertical stretch axis
    const pulse = Math.abs(Math.cos(ph));
    if (pulse > 0.25) {
      const off = Math.round(3 + pulse * 4);
      const axL = x0 - off, axR = x1 + off;
      if (axL > 32) {
        setPix(workBuf, axL, 78, 1);
        setPix(workBuf, axL + 1, 77, 1); setPix(workBuf, axL + 1, 79, 1);
      }
      if (axR < 124) {
        setPix(workBuf, axR, 78, 1);
        setPix(workBuf, axR - 1, 77, 1); setPix(workBuf, axR - 1, 79, 1);
      }
      const ayT = y0 - off, ayB = y1 + off;
      if (ayT > 43) {
        setPix(workBuf, 78, ayT, 1);
        setPix(workBuf, 77, ayT + 1, 1); setPix(workBuf, 79, ayT + 1, 1);
      }
      if (ayB < 113) {
        setPix(workBuf, 78, ayB, 1);
        setPix(workBuf, 77, ayB - 1, 1); setPix(workBuf, 79, ayB - 1, 1);
      }
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return picture_frame_aspect_ui_mono;
},
function(){
const calligraphy_seal_carver_mono = (() => {
  // 赤い印石を彫る篆刻職人　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const staticBuf = new Uint8Array(N * N);
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function stampPart(dst, src, thick, x0 = 4, y0 = 4, x1 = N - 5, y1 = N - 5) {
    const lx0 = Math.max(4, x0), ly0 = Math.max(4, y0);
    const lx1 = Math.min(N - 5, x1), ly1 = Math.min(N - 5, y1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.6 && src[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) dst[i] = 2;
      }
    }
  }

  // 1. Torso & artisan smock/apron
  const bodyPart = new Uint8Array(N * N);
  for (let y = 78; y <= 116; y++) {
    const halfW = 28 + Math.sin(((y - 78) / 38) * Math.PI * 0.65) * 14;
    for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
      const nu = (x - 78) / halfW;
      // Inner pale collar vs darker apron smock
      let dark;
      if (Math.abs(x - 78) < 12 && y < 92) {
        dark = 0.08 + ((y - 78) / 14) * 0.14;
      } else {
        dark = 0.44 + Math.abs(nu) * 0.24;
        if (((x + y) % 5) === 0) dark += 0.20;
        if (nu > 0.35 && ((x - y) % 4) === 0) dark += 0.20;
      }
      setPix(bodyPart, x, y, bayer(x, y) < dark ? 2 : 1);
    }
  }
  // White collar V-rim
  for (let i = 0; i <= 14; i++) {
    setPix(bodyPart, 64 + i, 80 + Math.round(i * 0.7), 1);
    setPix(bodyPart, 92 - i, 80 + Math.round(i * 0.7), 1);
  }
  stampPart(staticBuf, bodyPart, 3);

  // 2. Artisan rounded head, ears, glasses, calm eyes & dark hair
  const headPart = new Uint8Array(N * N);
  // Ears
  for (const ex of [44, 112]) {
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx * dx) / 25 + (dy * dy) / 81 <= 1.0) {
          setPix(headPart, ex + dx, 57 + dy, bayer(ex + dx, 57 + dy) < (dx * (ex < 78 ? -1 : 1) > 1 ? 0.25 : 0.08) ? 2 : 1);
        }
      }
    }
  }
  // Face oval
  for (let y = 20; y <= 84; y++) {
    for (let x = 44; x <= 112; x++) {
      const dx = (x - 78) / 31;
      const dy = (y - 54) / 28;
      if (dx * dx + dy * dy <= 1.0) {
        let dark = 0.02 + Math.max(0, dy - 0.3) * 0.28 + Math.max(0, dx - 0.35) * 0.16;
        // Soft cheek hatch ticks
        if (dy > 0.25 && dy < 0.55 && Math.abs(dx) > 0.38 && Math.abs(dx) < 0.72 && ((x + y) & 3) === 0) dark = 0.35;
        setPix(headPart, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }
  // Dense dark hair cap with engraved strand sheen
  for (let y = 14; y <= 55; y++) {
    for (let x = 42; x <= 114; x++) {
      const dx = (x - 78) / 33;
      const dy = (y - 42) / 26;
      if (dx * dx + dy * dy > 1.02) continue;
      // Front fringe wave
      const fringeY = 39 + Math.sin((x - 50) * 0.18) * 3.5 + Math.abs(x - 78) * 0.08;
      const isSideburn = (x < 52 || x > 104) && y < 56;
      if (y > fringeY && !isSideburn) continue;
      let dark = 0.78 + (y - 16) / 38 * 0.14;
      // Glossy engraved hair highlight band across crown
      if (y > 22 && y < 30 && Math.abs(dx) < 0.65 && ((x + 1) % 3 !== 0)) dark = 0.28;
      if (Math.abs(x - 78) < 2 && y < 36) dark = 0.18;
      setPix(headPart, x, y, bayer(x, y) < dark ? 2 : 1);
    }
  }
  stampPart(staticBuf, headPart, 3);

  // Glasses frames, bridge, eyes, brows & gentle focused mouth
  for (const gx of [65, 91]) {
    for (let y = 48; y <= 63; y++) {
      for (let x = gx - 10; x <= gx + 10; x++) {
        const edge = Math.abs(x - gx) >= 8 || y <= 50 || y >= 61;
        if (edge) setPix(staticBuf, x, y, 2);
        else if (x === gx - 6 && y === 53) setPix(staticBuf, x, y, 1);
      }
    }
    // Focused dark pupils looking down toward the seal
    for (let dy = 0; dy <= 4; dy++) {
      for (let dx = -2; dx <= 2; dx++) setPix(staticBuf, gx + dx, 55 + dy, 2);
    }
    setPix(staticBuf, gx - 1, 56, 1);
    // Eyebrow
    for (let dx = -6; dx <= 6; dx++) setPix(staticBuf, gx + dx, 44 + (Math.abs(dx) > 4 ? 1 : 0), 2);
  }
  // Glasses bridge & side arms
  for (let x = 75; x <= 81; x++) { setPix(staticBuf, x, 53, 2); setPix(staticBuf, x, 54, 2); }
  for (let x = 47; x <= 55; x++) { setPix(staticBuf, x, 52, 2); setPix(staticBuf, x, 53, 2); }
  for (let x = 101; x <= 109; x++) { setPix(staticBuf, x, 52, 2); setPix(staticBuf, x, 53, 2); }
  // Small nose & calm mouth
  setPix(staticBuf, 78, 65, 2); setPix(staticBuf, 79, 65, 2);
  for (let x = 74; x <= 82; x++) setPix(staticBuf, x, 72 + (Math.abs(x - 78) > 3 ? -1 : 0), 2);

  // 3. Heavy carved wooden desk across foreground (x: 20..136, y: 112..140)
  for (let y = 112; y <= 140; y++) {
    for (let x = 20; x <= 136; x++) {
      if (x <= 22 || x >= 134 || y <= 114 || y >= 138) {
        setPix(staticBuf, x, y, 2);
        continue;
      }
      if (y < 121) {
        // Sunlit tabletop surface bevel
        const d = 0.14 + (y - 114) / 7 * 0.16;
        setPix(staticBuf, x, y, bayer(x, y) < d ? 2 : 1);
      } else if (y === 121 || y === 122) {
        setPix(staticBuf, x, y, 2);
      } else {
        // Front vertical timber apron with horizontal woodgrain hatch
        let d = 0.42 + (y - 122) / 18 * 0.34;
        if (Math.sin(y * 0.85 + Math.sin(x * 0.08) * 1.6) > 0.72) d += 0.25;
        setPix(staticBuf, x, y, bayer(x, y) < d ? 2 : 1);
      }
    }
  }

  // Dynamic carved stone seal + left steadying hand + right hand with knife
  function drawSealAndHands(dst, t) {
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 2.5; // rhythmic carving strokes!
    const rock = Math.cos(ph * 2) * 1.4;

    // Carved upright red stone seal block (x: 61..81, y: 88..113)
    const sealPart = new Uint8Array(N * N);
    for (let y = 89; y <= 114; y++) {
      for (let x = 62; x <= 82; x++) {
        // Deep cinnabar red represented as crisp rich halftone with bright bevel ridge
        let d = x < 67 ? 0.22 : (x < 75 ? 0.56 : 0.74);
        if (y < 93) d = 0.14;
        if (((x + y) % 5) === 0 && x > 68) d += 0.18;
        setPix(sealPart, x, y, bayer(x, y) < d ? 2 : 1);
      }
    }
    // Red silk tassel ribbon hanging from side
    for (let y = 96; y <= 110; y++) {
      setPix(sealPart, 84, y, 2);
      setPix(sealPart, 85, y, 1);
    }
    stampPart(dst, sealPart, 2, 58, 86, 89, 118);

    // Left steadying hand gripping seal block
    const lHand = new Uint8Array(N * N);
    for (let y = 96; y <= 112; y++) {
      for (let x = 51; x <= 68; x++) {
        const dx = (x - 59) / 9, dy = (y - 104) / 8;
        if (dx * dx + dy * dy <= 1.0) {
          let d = 0.04 + Math.max(0, dy) * 0.22;
          if (y === 101 || y === 106) d = 0.85;
          setPix(lHand, x, y, bayer(x, y) < d ? 2 : 1);
        }
      }
    }
    stampPart(dst, lHand, 2, 48, 93, 72, 116);

    // Engraving knife angled into top of red seal stone
    const knifePart = new Uint8Array(N * N);
    const tipX = 72 + rock;
    const tipY = 91 + Math.abs(bob) * 0.7;
    const endX = 114 + rock * 1.4;
    const endY = 74 + bob;
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const cx = tipX + (endX - tipX) * u;
      const cy = tipY + (endY - tipY) * u;
      const r = u < 0.25 ? 1.8 : 3.2;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            // Gleaming white blade tip, hatched wrapped grip handle
            const v = u < 0.28 ? 1 : (((px + py) & 3) === 0 ? 2 : 1);
            setPix(knifePart, px, py, v);
          }
        }
      }
    }
    stampPart(dst, knifePart, 2, 65, 65, 124, 102);

    // Right hand holding knife shaft
    const rHand = new Uint8Array(N * N);
    const hx = 94 + rock, hy = 94 + bob * 0.8;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if ((dx * dx) / 64 + (dy * dy) / 56 <= 1.0) {
          setPix(rHand, Math.round(hx + dx), Math.round(hy + dy), bayer(Math.round(hx + dx), Math.round(hy + dy)) < (dy > 3 ? 0.28 : 0.05) ? 2 : 1);
        }
      }
    }
    stampPart(dst, rHand, 2, Math.floor(hx - 12), Math.floor(hy - 12), Math.ceil(hx + 12), Math.ceil(hy + 12));

    // Crisp flying white stone-dust chips popping off chisel tip!
    for (let i = 0; i < 4; i++) {
      const life = ((t / 24) + i * 0.25) % 1;
      const px = Math.round(tipX + (i % 2 === 0 ? -1 : 1) * (4 + life * 16));
      const py = Math.round(tipY - Math.sin(life * Math.PI) * (8 + i * 2.5));
      if (px > 12 && px < 144 && py > 12 && py < 120) {
        setPix(dst, px, py, 1);
        setPix(dst, px + 1, py, 2); setPix(dst, px - 1, py, 2);
        setPix(dst, px, py + 1, 2); setPix(dst, px, py - 1, 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    workBuf.set(staticBuf);
    drawSealAndHands(workBuf, t);

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_seal_carver_mono;
},
function(){
const foxglove_bell_spire_mono = (() => {
  // 紫の釣鐘花が連なるジギタリス　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const buf = new Uint8Array(N * N);
  const scratch = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function stampPart(dst, src, thick, x0, y0, x1, y1) {
    const lx0 = Math.max(4, Math.floor(x0)), ly0 = Math.max(4, Math.floor(y0));
    const lx1 = Math.min(N - 5, Math.ceil(x1)), ly1 = Math.min(N - 5, Math.ceil(y1));
    const w = N;
    for (let y = ly0; y <= ly1; y++) {
      const row = y * w;
      for (let x = lx0; x <= lx1; x++) {
        const i = row + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        if (src[i - 1] || src[i + 1] || src[i - w] || src[i + w] ||
            src[i - w - 1] || src[i - w + 1] || src[i + w - 1] || src[i + w + 1] ||
            (thick >= 2 && (src[i - 2] || src[i + 2] || src[i - w * 2] || src[i + w * 2] ||
            src[i - w * 2 - 1] || src[i - w * 2 + 1] || src[i + w * 2 - 1] || src[i + w * 2 + 1] ||
            src[i - w - 2] || src[i - w + 2] || src[i + w - 2] || src[i + w + 2]))) {
          dst[i] = 2;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) src.fill(0, y * w + lx0, y * w + lx1 + 1);
  }

  function drawBell(dst, cx, cy, w, h, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const bound = Math.ceil(Math.max(w, h) + 5);
    for (let dy = -bound; dy <= bound; dy++) {
      for (let dx = -bound; dx <= bound; dx++) {
        const u = (dx * ca - dy * sa) / w;
        const v = (dx * sa + dy * ca + h * 0.45) / h;
        if (v < 0 || v > 1.02) continue;
        // Plump rounded tubular lantern profile (less cone/pine-like!)
        const halfW = 0.38 + Math.sin(Math.min(1, v) * Math.PI * 0.72) * 0.62;
        if (Math.abs(u) > halfW) continue;
        if (v > 0.90 && Math.abs(u) > halfW * 0.78) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        let dark;
        if (v > 0.66) {
          // Recessed speckled foxglove mouth opening
          const throat = (v - 0.66) / 0.34;
          const distCenter = Math.abs(u) / halfW;
          dark = 0.70 + throat * 0.24 - distCenter * 0.22;
          const sp = ((Math.round(u * 5.5) & 1) === 0 && (Math.round(v * 12) & 1) === 0);
          if (sp && distCenter < 0.72) dark = 0.0;
        } else {
          dark = 0.22 + (u > 0.12 ? 0.32 : 0) + v * 0.18;
          if (u < -0.14 && u > -0.66 && v > 0.12 && v < 0.68) dark = 0.02;
          if (Math.abs(u) < 0.07) dark += 0.18;
        }
        setPix(scratch, px, py, bayer(px, py) < dark ? 2 : 1);
      }
    }
    stampPart(dst, scratch, 2, cx - bound - 3, cy - bound - 3, cx + bound + 3, cy + bound + 3);
  }

  function drawLeaf(dst, x0, y0, ang, len, halfW) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (let s = 0; s <= len; s++) {
      const u = s / len;
      const w = Math.sin(u * Math.PI) * halfW * (1 - u * 0.22);
      const cx = x0 + ca * s, cy = y0 + sa * s;
      for (let t = -w; t <= w; t++) {
        const px = Math.round(cx - sa * t);
        const py = Math.round(cy + ca * t);
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
        const f = Math.abs(t) / Math.max(1, w);
        let dark = t < 0 ? 0.18 + f * 0.22 : 0.52 + f * 0.26;
        if (Math.abs(t) < 0.9) dark = 0.0;
        if (t > 0 && ((px + py) & 3) === 0) dark += 0.20;
        setPix(scratch, px, py, bayer(px, py) < dark ? 2 : 1);
      }
    }
    stampPart(dst, scratch, 2, minX - 3, minY - 3, maxX + 3, maxY + 3);
  }

  // Pre-bake static basal leaves during init
  const leafBuf = new Uint8Array(N * N);
  drawLeaf(leafBuf, 75, 134, -2.62, 38, 10);
  drawLeaf(leafBuf, 81, 134, -0.52, 38, 10);
  drawLeaf(leafBuf, 76, 136, -2.96, 44, 11);
  drawLeaf(leafBuf, 80, 136, -0.18, 44, 11);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.set(leafBuf);

    // Gently waving central upright stalk
    for (let y = 18; y <= 140; y++) {
      const u = (140 - y) / 122;
      const sway = Math.sin(ph - u * 2.2) * (u * u * 6.5);
      const sx = 78 + sway;
      const hw = 4.2 - u * 2.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        setPix(scratch, Math.round(sx + dx), y, dx < 0 ? 1 : (bayer(Math.round(sx + dx), y) < 0.55 ? 2 : 1));
      }
    }
    stampPart(buf, scratch, 2, 62, 14, 94, 144);

    // Sleeker vertical foxglove raceme matching 16bit_b2 proportions
    const tiers = [
      { y: 118, n: 3, spread: 19, w: 12.5, h: 24 },
      { y: 95,  n: 3, spread: 17, w: 11.5, h: 22 },
      { y: 73,  n: 3, spread: 14, w: 10.5, h: 20 },
      { y: 52,  n: 2, spread: 11, w: 9.5,  h: 18 },
      { y: 35,  n: 2, spread: 8,  w: 8.0,  h: 15 },
      { y: 22,  n: 1, spread: 0,  w: 5.5,  h: 11 }
    ];
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      const u = (140 - tr.y) / 122;
      const stemSway = Math.sin(ph - u * 2.2) * (u * u * 6.5);
      const bellTiltWave = Math.sin(ph - u * 2.8) * 0.14;
      if (tr.n === 3) {
        drawBell(buf, 78 + stemSway - tr.spread, tr.y + 1, tr.w, tr.h, -0.32 + bellTiltWave);
        drawBell(buf, 78 + stemSway + tr.spread, tr.y + 1, tr.w, tr.h, 0.32 + bellTiltWave);
        drawBell(buf, 78 + stemSway, tr.y + 5, tr.w * 1.05, tr.h * 1.02, bellTiltWave * 0.7);
      } else if (tr.n === 2) {
        drawBell(buf, 78 + stemSway - tr.spread, tr.y, tr.w, tr.h, -0.26 + bellTiltWave);
        drawBell(buf, 78 + stemSway + tr.spread, tr.y, tr.w, tr.h, 0.26 + bellTiltWave);
      } else {
        // Crown green unopened tip bud
        drawBell(buf, 78 + stemSway, tr.y, tr.w, tr.h, bellTiltWave);
      }
    }

    // Subtle floating pollen speck drifting beside spire in breeze
    for (let i = 0; i < 3; i++) {
      const life = ((t / 48) + i * 0.33) % 1;
      const px = Math.round(36 + life * 84);
      const py = Math.round(48 + i * 24 + Math.sin(life * Math.PI * 2) * 6);
      setPix(buf, px, py, 2);
      setPix(buf, px + 1, py, 1);
    }

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foxglove_bell_spire_mono;
},
function(){
const callus_palm_lifeline_mono = (() => {
  // 手相が刻まれた手のひら　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const staticHand = new Uint8Array(N * N);
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function capsule(b, x0, y0, x1, y1, r0, r1, shadeFn) {
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = Math.max(1, dx * dx + dy * dy);
    const minX = Math.max(5, Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 1));
    const maxX = Math.min(N - 6, Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 1));
    const minY = Math.max(5, Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 1));
    const maxY = Math.min(N - 6, Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len2));
        const cx = x0 + dx * u, cy = y0 + dy * u;
        const r = r0 + (r1 - r0) * u;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) {
          setPix(b, x, y, shadeFn(x, y, d / r, u, x - cx));
        }
      }
    }
  }

  function stampOutline(src, dst, thick, x0 = 4, y0 = 4, x1 = N - 5, y1 = N - 5) {
    const lx0 = Math.max(4, x0), ly0 = Math.max(4, y0);
    const lx1 = Math.min(N - 5, x1), ly1 = Math.min(N - 5, y1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.6 && src[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) dst[i] = 2;
      }
    }
  }

  function skinShade(x, y, f, u, offX) {
    // Crisp sculpted warm palm halftone: bright lit ridges, gentle stipple shadow on right & edges
    let dark = 0.02 + Math.max(0, offX / 12) * 0.22 + Math.pow(f, 2.2) * 0.16;
    if (offX < -1.5) dark = 0.0;
    return bayer(x, y) < dark ? 2 : 1;
  }

  // Bake wrist, palm, and 4 main upright fingers (thumb animates slightly!)
  const palmRaw = new Uint8Array(N * N);

  // Wrist base (compact span inside 24..132)
  capsule(palmRaw, 79, 125, 79, 108, 16, 20, (x, y, f, u, ox) => {
    let dark = 0.10 + Math.max(0, ox / 16) * 0.34 + (1 - u) * 0.16;
    if (((x + y) & 3) === 0 && ox > 4) dark += 0.18;
    return bayer(x, y) < dark ? 2 : 1;
  });

  // Main rounded palm cushion
  for (let y = 58; y <= 116; y++) {
    for (let x = 49; x <= 112; x++) {
      const dx = (x - 80.5) / 29.0;
      const dy = (y - 87) / 28.0;
      const dist = dx * dx + dy * dy;
      if (dist <= 1.0) {
        let dark = 0.03 + Math.max(0, dx - 0.15) * 0.34 + Math.max(0, dy - 0.25) * 0.22;
        if (Math.hypot(x - 67, y - 95) < 14) dark = 0.0;
        if (Math.hypot(x - 96, y - 92) < 11) dark += 0.14;
        if (dx > 0.55 && ((x + y) & 3) === 0) dark += 0.18;
        setPix(palmRaw, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }

  // 4 fingers gently fanned upward (index, middle, ring, pinky)
  const fingers = [
    { x0: 62, y0: 67, x1: 60, y1: 31, r0: 8.2, r1: 7.0 },
    { x0: 76, y0: 63, x1: 76, y1: 23, r0: 8.6, r1: 7.2 },
    { x0: 91, y0: 65, x1: 93, y1: 30, r0: 8.2, r1: 6.8 },
    { x0: 104, y0: 73, x1: 110, y1: 45, r0: 7.2, r1: 5.8 }
  ];
  for (const fg of fingers) {
    capsule(palmRaw, fg.x0, fg.y0, fg.x1, fg.y1, fg.r0, fg.r1, skinShade);
  }

  stampOutline(palmRaw, staticHand, 3);

  // Crisp finger joint crease ticks & subtle inter-finger separation shadows
  for (const fg of fingers) {
    for (const frac of [0.34, 0.66]) {
      const cx = fg.x0 + (fg.x1 - fg.x0) * frac;
      const cy = fg.y0 + (fg.y1 - fg.y0) * frac;
      for (let dx = -4; dx <= 4; dx++) setPix(staticHand, Math.round(cx + dx), Math.round(cy), 2);
    }
  }
  // Finger web separators
  for (const [wx, wy] of [[68, 65], [84, 63], [100, 68]]) {
    for (let i = 0; i < 6; i++) setPix(staticHand, wx, wy + i, 2);
  }

  // Engraved wrist crease lines
  for (let x = 67; x <= 90; x++) setPix(staticHand, x, 120 + (Math.abs(x - 78) > 8 ? -1 : 0), 2);
  for (let x = 70; x <= 88; x++) setPix(staticHand, x, 125, 2);

  // Precompute palm reading curve samples (life, head, heart, fate)
  const lifeLine = [];
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    lifeLine.push([Math.round(62 + Math.sin(u * Math.PI * 0.65) * 18), Math.round(77 + u * 35)]);
  }
  const headLine = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    headLine.push([Math.round(62 + u * 35), Math.round(79 + u * 11 + Math.sin(u * 2.2) * 2)]);
  }
  const heartLine = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    heartLine.push([Math.round(67 + u * 36), Math.round(73 - Math.sin(u * Math.PI * 0.6) * 4 + (1 - u) * 2)]);
  }
  const fateLine = [];
  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    fateLine.push([Math.round(80 - u * 1.5), Math.round(112 - u * 38)]);
  }
  const lines = [lifeLine, headLine, heartLine, fateLine];

  function drawLineWithGlint(b, pts, glintPos, glintLen) {
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      const u = i / (pts.length - 1);
      const dist = Math.abs(u - glintPos);
      if (dist < glintLen) {
        // Golden glowing pulse highlight: crisp white core edged with black ink
        setPix(b, px - 1, py - 1, 2); setPix(b, px + 1, py + 1, 2);
        setPix(b, px, py, 1); setPix(b, px + 1, py, 1);
        setPix(b, px, py + 1, 1);
      } else {
        setPix(b, px, py, 2);
        setPix(b, px, py + 1, 2);
      }
    }
  }

  function sparkle(b, cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPix(b, cx + i, cy - 1, 2); setPix(b, cx + i, cy + 1, 2);
      setPix(b, cx - 1, cy + i, 2); setPix(b, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      setPix(b, cx + i, cy, 1);
      setPix(b, cx, cy + i, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticHand);

    // Subtle thumb rocking movement
    const thumbRock = Math.sin(ph) * 4.5;
    const thumbPart = new Uint8Array(N * N);
    capsule(thumbPart, 56, 98, 37 + thumbRock * 0.5, 74 + thumbRock * 0.4, 8.8, 7.0, skinShade);
    stampOutline(thumbPart, workBuf, 3, 24, 62, 68, 112);
    // Thumb joint tick
    const tx = Math.round(45 + thumbRock * 0.25), ty = Math.round(89 + thumbRock * 0.2);
    for (let d = -3; d <= 3; d++) setPix(workBuf, tx + d, ty + d, 2);

    // Engraved palm lines with traveling shimmer highlights!
    for (let li = 0; li < lines.length; li++) {
      const gp = ((t / 48) * 1.4 - li * 0.22 + 2) % 1.4;
      drawLineWithGlint(workBuf, lines[li], gp, 0.14);
    }

    // Small traveling star spark along lifeline peak
    const sparkIdx = Math.min(lifeLine.length - 1, Math.floor(((t / 48) * 1.2) % 1 * lifeLine.length));
    const [sx, sy] = lifeLine[sparkIdx];
    const sPulse = Math.sin((t / 48) * Math.PI * 2);
    if (sPulse > -0.2) sparkle(workBuf, sx, sy, Math.round(3 + (sPulse + 0.2) * 3.5));

    // Tiny halo twinkle outside fingertips
    const fSpark = Math.sin(ph + 1.2);
    if (fSpark > 0.2) sparkle(workBuf, 128, 30, Math.round(2 + fSpark * 4));

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return callus_palm_lifeline_mono;
},
function(){
const bamboo_leaf_zongzi_mono = (() => {
  // 笹の葉で包んだ三角の中華ちまき　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const staticBuf = new Uint8Array(N * N);
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay;
    const v1x = bx - ax, v1y = by - ay;
    const v2x = px - ax, v2y = py - ay;
    const d00 = v0x * v0x + v0y * v0y;
    const d01 = v0x * v1x + v0y * v1y;
    const d02 = v0x * v2x + v0y * v2y;
    const d11 = v1x * v1x + v1y * v1y;
    const d12 = v1x * v2x + v1y * v2y;
    const inv = 1 / (d00 * d11 - d01 * d01);
    const u = (d11 * d02 - d01 * d12) * inv;
    const v = (d00 * d12 - d01 * d02) * inv;
    return u >= 0 && v >= 0 && u + v <= 1;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function stampOutline(src, dst, thick, x0 = 4, y0 = 4, x1 = N - 5, y1 = N - 5) {
    const lx0 = Math.max(4, x0), ly0 = Math.max(4, y0);
    const lx1 = Math.min(N - 5, x1), ly1 = Math.min(N - 5, y1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.6 && src[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) dst[i] = 2;
      }
    }
  }

  // Ground cast shadow ellipse under zongzi base
  for (let y = 128; y <= 140; y++) {
    for (let x = 28; x <= 128; x++) {
      const dx = (x - 78) / 48, dy = (y - 134) / 6;
      if (dx * dx + dy * dy <= 1.0 && bayer(x, y) < 0.78 - (dx * dx + dy * dy) * 0.45) {
        setPix(staticBuf, x, y, 2);
      }
    }
  }

  // 3D Pyramid bamboo-leaf zongzi faces
  const zRaw = new Uint8Array(N * N);
  const apex = [78, 46];
  const left = [24, 125];
  const mid = [76, 134];
  const right = [132, 121];

  for (let y = 44; y <= 136; y++) {
    for (let x = 22; x <= 134; x++) {
      const inLeft = pointInTri(x, y, apex[0], apex[1], left[0], left[1], mid[0], mid[1]);
      const inRight = pointInTri(x, y, apex[0], apex[1], mid[0], mid[1], right[0], right[1]);
      if (!inLeft && !inRight) continue;
      const dSeam = distSeg(x, y, apex[0], apex[1], mid[0], mid[1]);
      if (dSeam < 1.3) {
        setPix(zRaw, x, y, 2);
        continue;
      }
      if (inLeft) {
        // Sunlit bamboo leaf face: crisp light halftone with pale bamboo ribs
        const vein = Math.abs((((x * 0.8 + y * 0.55) % 8) + 8) % 8);
        let dark = 0.14 + (y - 46) / 88 * 0.12;
        if (vein < 1.3) dark = 0.0;
        else if (vein > 6.8) dark += 0.22;
        if (distSeg(x, y, 48, 86, 84, 108) < 2.2) dark = 0.82;
        setPix(zRaw, x, y, bayer(x, y) < dark ? 2 : 1);
      } else {
        // Deeper shaded right bamboo leaf face with diagonal hatch lines
        const vein = Math.abs((((x * 0.7 - y * 0.65) % 8) + 8) % 8);
        let dark = 0.56 + (x - 76) / 56 * 0.18;
        if (vein < 1.1) dark = 0.30;
        else if (vein > 6.6) dark += 0.22;
        if (((x + y) & 3) === 0 && x > 92) dark += 0.18;
        setPix(zRaw, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }
  stampOutline(zRaw, staticBuf, 3);

  // Subtle folded front leaf tip tucking over base ridge
  const flapRaw = new Uint8Array(N * N);
  for (let y = 84; y <= 134; y++) {
    for (let x = 44; x <= 112; x++) {
      if (pointInTri(x, y, 44, 118, 76, 88, 102, 128)) {
        const d = (y - 88) / 46;
        let dark = 0.18 + d * 0.22;
        if ((((x + y) % 7) + 7) % 7 === 0) dark = 0.02;
        if (x > 82) dark += 0.18;
        setPix(flapRaw, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }
  stampOutline(flapRaw, staticBuf, 2);

  // Crisscrossing binding cords (twine wrapped firmly around triangle)
  function drawCord(b, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    for (let i = 0; i <= len; i++) {
      const cx = x0 + dx * (i / len), cy = y0 + dy * (i / len);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= 2.3) {
            setPix(b, Math.round(cx + ox), Math.round(cy + oy), d > 1.3 ? 2 : ((i % 4 < 2) ? 1 : 2));
          }
        }
      }
    }
  }
  drawCord(staticBuf, 50, 88, 106, 127);
  drawCord(staticBuf, 104, 86, 52, 129);
  drawCord(staticBuf, 44, 105, 112, 103);

  function drawBow(b, sway) {
    const bowPart = new Uint8Array(N * N);
    // Left & right ribbon loops
    for (const side of [-1, 1]) {
      const lx = 78 + side * 12;
      const ly = 104 + side * sway * 0.4;
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const f = (dx * dx) / 100 + (dy * dy) / 42;
          if (f <= 1.0 && f >= 0.22) {
            setPix(bowPart, Math.round(lx + dx), Math.round(ly + dy), bayer(Math.round(lx + dx), Math.round(ly + dy)) < (dy > 2 ? 0.58 : 0.14) ? 2 : 1);
          }
        }
      }
    }
    // Hanging fluttering cord tails swaying gently
    for (let s = 0; s <= 22; s++) {
      const u = s / 22;
      const tx1 = 75 - u * 16 + sway * u;
      const ty1 = 106 + u * 20;
      const tx2 = 81 + u * 18 + sway * u * 1.1;
      const ty2 = 106 + u * 19;
      for (let r = -1; r <= 1; r++) {
        setPix(bowPart, Math.round(tx1 + r), Math.round(ty1), Math.abs(r) === 0 ? 1 : 2);
        setPix(bowPart, Math.round(tx2 + r), Math.round(ty2), Math.abs(r) === 0 ? 1 : 2);
      }
    }
    // Center knot bead
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 16) setPix(bowPart, 78 + dx, 104 + dy, dx < 1 && dy < 1 ? 1 : 2);
      }
    }
    stampOutline(bowPart, b, 2, 50, 92, 106, 134);
  }

  function drawSteamWisp(b, baseX, phase, amp) {
    const wisp = new Uint8Array(N * N);
    for (let i = 0; i <= 40; i++) {
      const u = i / 40; // 0 bottom -> 1 top fading out
      const cy = 44 - u * 28;
      const cx = baseX + Math.sin(u * Math.PI * 2.2 - phase) * amp;
      const r = Math.sin(u * Math.PI) * 4.4 + 0.8;
      const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
      const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (Math.hypot(x - cx, y - cy) <= r) setPix(wisp, x, y, 1);
        }
      }
    }
    stampOutline(wisp, b, 1, Math.floor(baseX - amp - 8), 10, Math.ceil(baseX + amp + 8), 49);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticBuf);

    // Rising engraved white steam wisps curling gently upward above apex
    drawSteamWisp(workBuf, 60, ph, 4.5);
    drawSteamWisp(workBuf, 78, ph + 2.1, 5.2);
    drawSteamWisp(workBuf, 96, ph + 4.2, 4.0);

    // Gentle fluttering bow tails
    drawBow(workBuf, Math.sin(ph) * 4.0);

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_leaf_zongzi_mono;
}
]);
