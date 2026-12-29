window.pixelBatch("6931-mono",[
function(){
const cargo_bike_front_box_mono = (() => {
  // 前荷台に花を積むカーゴ自転車　12fps・48コマ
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

  function line(b, x0, y0, x1, y1, r, col) {
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= len; i++) {
      const cx = x0 + ((x1 - x0) * i) / len;
      const cy = y0 + ((y1 - y0) * i) / len;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setPix(b, Math.round(cx + dx), Math.round(cy + dy), col);
        }
      }
    }
  }

  function stampOutline(src, dst, thick) {
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.5 && src[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) dst[i] = 2;
      }
    }
  }

  // Ground speed line shadow beneath bike
  for (let x = 18; x <= 136; x++) {
    setPix(staticBuf, x, 132, 2);
    if (bayer(x, 133) < 0.55) setPix(staticBuf, x, 133, 2);
  }

  // Cargo bike green tubular frame facing RIGHT (front cargo box on LEFT matching 16bit_b2)
  const framePart = new Uint8Array(N * N);
  function tube(x0, y0, x1, y1, r) {
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= len; i++) {
      const cx = x0 + ((x1 - x0) * i) / len;
      const cy = y0 + ((y1 - y0) * i) / len;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            setPix(framePart, px, py, (dy < 0 && dx <= 0) ? 1 : (bayer(px, py) < 0.55 ? 2 : 1));
          }
        }
      }
    }
  }

  // Rear axle (114, 108), bottom bracket (84, 106), seat cluster (98, 69), steering head (74, 65), front axle (40, 108)
  tube(40, 108, 72, 104, 3); // low chassis under box
  tube(72, 104, 84, 106, 3);
  tube(84, 106, 114, 108, 2.5); // chainstay
  tube(114, 108, 98, 69, 2.5); // seatstay
  tube(84, 106, 98, 69, 3); // seat tube
  tube(74, 65, 84, 106, 3.2); // down tube
  tube(74, 65, 98, 69, 2.8); // top tube
  tube(74, 65, 68, 52, 2.6); // handlebar stem
  // Curved handlebars & grip
  tube(68, 52, 79, 49, 2.5);
  // Saddle post & saddle seat
  tube(98, 69, 100, 61, 2.4);
  for (let x = 90; x <= 111; x++) {
    const h = x < 98 ? 3 : 4;
    for (let y = 58 - h + 3; y <= 61; y++) setPix(framePart, x, y, y < 59 ? 1 : 2);
  }
  stampOutline(framePart, staticBuf, 2);

  // Slatted wooden cargo box resting on front LEFT (x: 18..68, y: 66..99)
  const boxPart = new Uint8Array(N * N);
  for (let y = 66; y <= 99; y++) {
    for (let x = 18; x <= 68; x++) {
      if (y === 66 || y === 77 || y === 88 || y === 99) {
        setPix(boxPart, x, y, 2);
        continue;
      }
      if (x <= 20 || x >= 66) {
        setPix(boxPart, x, y, 2);
        continue;
      }
      const plankRow = Math.floor((y - 66) / 11);
      let dark = 0.24 + plankRow * 0.14 + (x > 52 ? 0.16 : 0);
      if (Math.sin(y * 1.1 + Math.sin(x * 0.12) * 1.5) > 0.72) dark += 0.22;
      setPix(boxPart, x, y, bayer(x, y) < dark ? 2 : 1);
    }
  }
  // Vertical corner plank struts & nail rivets
  for (const sx of [25, 61]) {
    for (let y = 66; y <= 99; y++) {
      setPix(boxPart, sx, y, 2);
      setPix(boxPart, sx + 1, y, 1);
      setPix(boxPart, sx + 2, y, 2);
    }
  }
  stampOutline(boxPart, staticBuf, 2);

  function drawWheel(b, cx, cy, outerR, rot) {
    // Mudguard arc above wheel
    for (let a = -Math.PI * 0.92; a <= -Math.PI * 0.08; a += 0.06) {
      const mx = Math.round(cx + Math.cos(a) * (outerR + 4));
      const my = Math.round(cy + Math.sin(a) * (outerR + 4));
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        setPix(b, mx + dx, my + dy, (dx === 0 && dy === 0) ? 1 : 2);
      }
    }
    // Thick black tire + white rim edge + rotating spokes
    const y0 = Math.floor(cy - outerR - 1), y1 = Math.ceil(cy + outerR + 1);
    const x0 = Math.floor(cx - outerR - 1), x1 = Math.ceil(cx + outerR + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= outerR && d >= outerR - 5.2) {
          setPix(b, x, y, d >= outerR - 3.6 ? 2 : 1);
        }
      }
    }
    // Crisp rotating spokes (8 spokes)
    for (let s = 0; s < 8; s++) {
      const a = rot + (s * Math.PI) / 4;
      line(b, cx, cy, cx + Math.cos(a) * (outerR - 4.5), cy + Math.sin(a) * (outerR - 4.5), 0.7, 2);
    }
    // Hub cap
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4) setPix(b, cx + dx, cy + dy, d < 2.2 ? 1 : 2);
      }
    }
  }

  function drawFlowers(b, bob) {
    const fPart = new Uint8Array(N * N);
    // Foliage mound behind blossoms
    for (let dy = -16; dy <= 0; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        if ((dx * dx) / 484 + (dy * dy) / 256 <= 1.0) {
          const px = Math.round(43 + dx), py = Math.round(67 + dy + bob * 0.4);
          setPix(fPart, px, py, bayer(px, py) < (dy > -5 ? 0.62 : 0.34) ? 2 : 1);
        }
      }
    }
    // 5 charming distinct blossoms (tulips & daisies) peeking out of box!
    const blooms = [
      { cx: 28, cy: 52, r: 8, dark: 0.25 },
      { cx: 43, cy: 44, r: 9, dark: 0.08 },
      { cx: 58, cy: 50, r: 8, dark: 0.52 },
      { cx: 36, cy: 58, r: 6.5, dark: 0.44 },
      { cx: 51, cy: 58, r: 6.5, dark: 0.16 }
    ];
    for (let i = 0; i < blooms.length; i++) {
      const bl = blooms[i];
      const by = bl.cy + bob * (i % 2 === 0 ? 1 : -0.6);
      for (let dy = -bl.r; dy <= bl.r; dy++) {
        for (let dx = -bl.r; dx <= bl.r; dx++) {
          const ang = Math.atan2(dy, dx);
          const pr = bl.r * (0.78 + 0.22 * Math.cos(ang * 5));
          if (Math.hypot(dx, dy) <= pr) {
            const px = Math.round(bl.cx + dx), py = Math.round(by + dy);
            const isCenter = Math.hypot(dx, dy) < 2.6;
            setPix(fPart, px, py, isCenter ? 2 : (bayer(px, py) < bl.dark ? 2 : 1));
          }
        }
      }
    }
    stampOutline(fPart, b, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticBuf);

    // Subtle wheel rotation + pedal crank rotation + flower gentle bobbing!
    drawFlowers(workBuf, Math.sin(ph) * 2.2);
    drawWheel(workBuf, 40, 108, 22, -ph * 2);
    drawWheel(workBuf, 114, 108, 22, -ph * 2);

    // Spinning crank arm & pedal at bottom bracket (84, 106)
    const crankX = Math.round(84 + Math.cos(-ph * 2) * 10);
    const crankY = Math.round(106 + Math.sin(-ph * 2) * 10);
    line(workBuf, 84, 106, crankX, crankY, 1.5, 2);
    for (let dx = -4; dx <= 4; dx++) {
      setPix(workBuf, crankX + dx, crankY, 2);
      setPix(workBuf, crankX + dx, crankY - 1, 1);
    }

    // Trailing breeze dashes gliding backward across bottom-right
    for (let i = 0; i < 3; i++) {
      const life = ((t / 48) + i * 0.33) % 1;
      const wx = Math.round(140 - life * 24);
      const wy = 120 - i * 4;
      for (let k = 0; k < 6; k++) setPix(workBuf, wx + k, wy, 2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cargo_bike_front_box_mono;
},
function(){
const drop_leaf_bistro_table_mono = (() => {
  // 天板が畳める小さな折り畳み机　12fps・48コマ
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

  const staticBase = new Uint8Array(N * N);
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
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

  // Ground cast shadow under tripod feet
  for (let y = 130; y <= 140; y++) {
    for (let x = 36; x <= 120; x++) {
      const dx = (x - 78) / 40, dy = (y - 135) / 5;
      if (dx * dx + dy * dy <= 1.0 && bayer(x, y) < 0.65 - (dx * dx + dy * dy) * 0.45) {
        setPix(staticBase, x, y, 2);
      }
    }
  }

  // Bake central turned pedestal column & 3 splayed curved tripod legs
  const legRaw = new Uint8Array(N * N);
  // Rear center leg peeking back slightly
  for (let y = 104; y <= 124; y++) {
    for (let x = 74; x <= 82; x++) {
      setPix(legRaw, x, y, bayer(x, y) < 0.65 ? 2 : 1);
    }
  }
  // Left & right splayed curved wooden legs
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 50; s++) {
      const u = s / 50;
      const cx = 78 + side * (5 + Math.pow(u, 0.85) * 32);
      const cy = 98 + u * 35;
      const r = 6.2 - u * 1.4;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            const shade = dy < -1 && dx * side < 1 ? 0.08 : (dx * side > 2 ? 0.72 : 0.40);
            setPix(legRaw, px, py, bayer(px, py) < shade ? 2 : 1);
          }
        }
      }
    }
  }
  // Turned center column shaft (y: 74..116)
  for (let y = 74; y <= 116; y++) {
    const v = (y - 74) / 42;
    const hw = 7.5 + Math.sin(v * Math.PI * 3.0) * 1.6 + (v > 0.7 ? 2.5 : 0);
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nu = (x - 78) / hw;
      let dark = 0.28 + (nu + 1) * 0.26;
      if (nu < -0.25 && nu > -0.68) dark = 0.04;
      if (v < 0.24) dark += 0.28; // shadow cast by tabletop
      setPix(legRaw, x, y, bayer(x, y) < dark ? 2 : 1);
    }
  }
  stampOutline(legRaw, staticBase, 3);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticBase);

    // Subtle folding flap animation for left & right hinged drop-leaves
    const fold = 0.5 + 0.5 * Math.sin(ph - Math.PI * 0.5); // 0 flat -> 1 partially dropped
    const dropPx = fold * 14.0;
    const sheenX = 28 + (t / 48) * 100;

    // Draw tabletop (center fixed plank + left/right folding leaves!)
    const topRaw = new Uint8Array(N * N);
    const cy = 54;
    const rx = 56, ry = 34;

    // Bottom thick table rim apron beneath top surface
    for (let y = cy - ry; y <= cy + ry + 18; y++) {
      for (let x = 78 - rx; x <= 78 + rx; x++) {
        const dx = x - 78;
        const isLeft = dx < -15;
        const isRight = dx > 15;
        const leafDist = isLeft ? (-15 - dx) / (rx - 15) : isRight ? (dx - 15) / (rx - 15) : 0;
        const yOff = leafDist * dropPx;
        const xScale = 1.0 - leafDist * fold * 0.06;
        const ex = dx / (rx * xScale);
        const ey = (y - (cy + yOff)) / ry;
        const r2 = ex * ex + ey * ey;
        if (r2 > 1.0) continue;

        // Check thickness skirt rim under bottom half
        const edgeDist = (y - (cy + yOff)) / ry;
        const px = x, py = y;
        let dark;
        // Woodgrain planks running vertically
        const grainWave = Math.sin(x * 0.38 + Math.sin(y * 0.14) * 1.4);
        const seamL = Math.abs(dx + 15) <= 1.2;
        const seamR = Math.abs(dx - 15) <= 1.2;
        if (seamL || seamR) {
          dark = 1.0;
        } else {
          // Amber sunlit wood tone: left side lighter, subtle warm sheen band moving smoothly!
          dark = 0.22 + (dx / rx) * 0.16 + (ey + 1) * 0.10;
          if (grainWave > 0.72) dark += 0.24;
          else if (grainWave < -0.78) dark -= 0.14;
          // Angled gleaming highlight sweeping across top surface
          const distSheen = Math.abs((x + (y - cy) * 0.55) - sheenX);
          if (distSheen < 10) dark -= (1 - distSheen / 10) * 0.28;
          // Slight drop shadow shading along drooping leaves
          if (leafDist > 0) dark += leafDist * fold * 0.26;
        }
        setPix(topRaw, px, py, bayer(px, py) < dark ? 2 : 1);

        // Exposed thick underside edge rim beneath front curve
        if (edgeDist > 0.65 && y < cy + yOff + ry) {
          for (let k = 1; k <= 6; k++) {
            const sy = py + k;
            if (!topRaw[sy * N + px]) {
              setPix(topRaw, px, sy, bayer(px, sy) < (0.62 + k * 0.04) ? 2 : 1);
            }
          }
        }
      }
    }

    // Pairs of dark metal hinge straps across left & right leaf seams
    for (const [hx, sign] of [[63, -1], [93, 1]]) {
      for (const hy of [40, 68]) {
        const yOff = Math.round(dropPx * 0.14);
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -7; dx <= 7; dx++) {
            const px = hx + dx;
            const py = hy + dy + (dx * sign > 0 ? yOff : 0);
            if (Math.abs(dy) === 4 || Math.abs(dx) === 7) setPix(topRaw, px, py, 2);
            else if ((dx === -4 || dx === 4) && dy === 0) setPix(topRaw, px, py, 1); // brass rivet
            else setPix(topRaw, px, py, bayer(px, py) < (dy < 0 ? 0.52 : 0.85) ? 2 : 1);
          }
        }
      }
    }

    stampOutline(topRaw, workBuf, 3, 18, 16, 138, 112);

    // Subtle crisp flap motion tick marks outside edges when leaves tilt
    if (fold > 0.22) {
      for (let i = 0; i < 2; i++) {
        setPix(workBuf, 14, Math.round(52 + dropPx + i * 8), 2);
        setPix(workBuf, 15, Math.round(52 + dropPx + i * 8), 2);
        setPix(workBuf, 141, Math.round(52 + dropPx + i * 8), 2);
        setPix(workBuf, 142, Math.round(52 + dropPx + i * 8), 2);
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
return drop_leaf_bistro_table_mono;
},
function(){
const wooden_cribbage_board_mono = (() => {
  // 木製クリベッジの点挿し盤　12fps・48コマ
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

  function stampOutline(src, dst, thick, x0 = 4, y0 = 4, x1 = N - 5, y1 = N - 5) {
    const lx0 = Math.max(4, Math.floor(x0)), ly0 = Math.max(4, Math.floor(y0));
    const lx1 = Math.min(N - 5, Math.ceil(x1)), ly1 = Math.min(N - 5, Math.ceil(y1));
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

  // Oblique rounded racetrack capsule distance function
  // Centerline runs diagonally from (44, 58) down-right to (108, 92)
  const ax = 46, ay = 60, bx = 108, by = 92;
  const vx = bx - ax, vy = by - ay;
  const vlen2 = vx * vx + vy * vy;

  function boardDist(x, y) {
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / vlen2));
    const cx = ax + vx * t, cy = ay + vy * t;
    // Slight perspective vertical squash so racetrack reads angled cleanly
    return Math.hypot((x - cx) * 0.88, (y - cy) * 1.18);
  }

  // 1. Thick extruded hardwood side wall base shifted downward +15px
  const boardRaw = new Uint8Array(N * N);
  for (let y = 26; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      const dSide = boardDist(x, y - 14);
      const dTop = boardDist(x, y);
      if (dSide <= 30.0 && dTop > 29.0) {
        // Vertical beveled side wall with crisp dark wood cross-hatching!
        let dark = 0.62 + (y - 75) / 60 * 0.22;
        if (((x + y) % 4) === 0) dark += 0.20;
        if (x < 50) dark -= 0.14;
        setPix(boardRaw, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }
  // Fill middle band cleanly
  for (let y = 26; y <= 134; y++) {
    for (let x = 14; x <= 142; x++) {
      for (let off = 13; off >= 1; off--) {
        if (boardDist(x, y - off) <= 30.0 && boardDist(x, y) > 29.0) {
          let dark = 0.56 + (off / 14) * 0.26;
          if (Math.sin(x * 0.25 + off * 0.5) > 0.72) dark += 0.18;
          setPix(boardRaw, x, y, bayer(x, y) < dark ? 2 : 1);
          break;
        }
      }
    }
  }

  // 2. Top sunlit mahogany woodgrain deck
  for (let y = 26; y <= 128; y++) {
    for (let x = 14; x <= 142; x++) {
      const d = boardDist(x, y);
      if (d > 30.0) continue;
      if (d > 27.2) {
        // Crisp rim bevel lip
        setPix(boardRaw, x, y, d > 28.6 ? 2 : 1);
        continue;
      }
      // Subtle diagonal woodgrain lines flowing along board length
      const grain = Math.sin((x * 0.32 - y * 0.58) * 1.15 + Math.sin(x * 0.08) * 1.4);
      let dark = 0.22 + (x - 40) / 100 * 0.16 + (y - 50) / 70 * 0.12;
      if (grain > 0.72) dark += 0.24;
      else if (grain < -0.78) dark -= 0.12;
      // Central inlaid ivory/brass decorative strip
      const t = ((x - ax) * vx + (y - ay) * vy) / vlen2;
      if (t > 0.05 && t < 0.92 && d < 3.6) {
        dark = d > 2.2 ? 0.95 : 0.04;
      }
      setPix(boardRaw, x, y, bayer(x, y) < dark ? 2 : 1);
    }
  }
  stampOutline(boardRaw, staticBuf, 3);

  // Bake crisp curved rows of scoring peg holes across outer & inner tracks
  const pegPath = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const cx = ax + vx * u - 10;
    const cy = ay + vy * u + 12;
    if (u > 0.06 && u < 0.94) {
      pegPath.push([Math.round(cx), Math.round(cy)]);
    }
  }
  function punchHole(b, hx, hy) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) {
          setPix(b, hx + dx, hy + dy, dx > -1 && dy > -1 ? 2 : 2);
        }
      }
    }
    setPix(b, hx - 1, hy - 1, 1); // tiny lip rim glint
  }
  // Outer track holes
  for (const [hx, hy] of pegPath) punchHole(staticBuf, hx, hy);
  // Second parallel inner track
  for (let i = 1; i <= 13; i++) {
    const u = i / 14;
    punchHole(staticBuf, Math.round(ax + vx * u + 10), Math.round(ay + vy * u - 12));
  }
  // Curved turnaround arc holes around top-left end
  for (let a = 1; a <= 4; a++) {
    const ang = Math.PI * 0.6 + a * 0.42;
    punchHole(staticBuf, Math.round(ax + Math.cos(ang) * 18), Math.round(ay + Math.sin(ang) * 13));
  }
  // Bottom-right end finish arc holes
  for (let a = 1; a <= 4; a++) {
    const ang = -Math.PI * 0.35 + a * 0.42;
    punchHole(staticBuf, Math.round(bx + Math.cos(ang) * 18), Math.round(by + Math.sin(ang) * 13));
  }

  function drawPeg(b, px, py, style) {
    // Ground contact shadow dot
    for (let dx = -3; dx <= 3; dx++) setPix(b, Math.round(px + dx + 1), Math.round(py + 1), 2);
    const pegPart = new Uint8Array(N * N);
    // Tapered shaft
    for (let dy = -14; dy <= 0; dy++) {
      const hw = dy < -10 ? 4.4 : 2.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const isHead = dy < -9;
        let dark;
        if (style === 0) {
          // Bright red/white hero peg
          dark = dx > 1 ? 0.42 : 0.04;
        } else if (style === 1) {
          // Hatched blue mid peg
          dark = (((dx + dy) & 1) === 0 ? 0.78 : 0.22);
        } else {
          // Deep dark wood/brass rear peg
          dark = dx < 0 && isHead ? 0.15 : 0.85;
        }
        setPix(pegPart, Math.round(px + dx), Math.round(py + dy), bayer(Math.round(px + dx), Math.round(py + dy)) < dark ? 2 : 1);
      }
    }
    // Rounded finial knob cap
    for (let dy = -20; dy <= -12; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx * dx) / 25 + ((dy + 16) * (dy + 16)) / 18 <= 1.0) {
          const isLit = dx < 0 && dy < -16;
          const dark = isLit ? 0.0 : (style === 0 ? 0.22 : style === 1 ? 0.62 : 0.82);
          setPix(pegPart, Math.round(px + dx), Math.round(py + dy), bayer(Math.round(px + dx), Math.round(py + dy)) < dark ? 2 : 1);
        }
      }
    }
    stampOutline(pegPart, b, 2, px - 8, py - 24, px + 8, py + 4);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    workBuf.set(staticBuf);

    // Static marker pegs sitting neatly in tracks
    const p1 = pegPath[4];
    const p2 = pegPath[7];
    const p3 = pegPath[9];

    // Back dark peg & mid striped peg stay planted
    drawPeg(workBuf, p1[0] + 20, p1[1] - 24, 2);
    drawPeg(workBuf, p2[0] + 20, p2[1] - 24, 1);

    // Hero red/white peg hops crisply in an arc from hole #7 to #9!
    let hopX, hopY;
    if (t < 24) {
      const u = t / 24;
      const e = u * u * (3 - 2 * u);
      hopX = p2[0] + (p3[0] - p2[0]) * e;
      hopY = p2[1] + (p3[1] - p2[1]) * e - Math.sin(u * Math.PI) * 18;
    } else {
      const u = (t - 24) / 24;
      const e = u * u * (3 - 2 * u);
      hopX = p3[0] + (p2[0] - p3[0]) * e;
      hopY = p3[1] + (p2[1] - p3[1]) * e - Math.sin(u * Math.PI) * 12;
    }
    drawPeg(workBuf, hopX, hopY, 0);

    // Tiny landing click ticks when peg clicks cleanly down!
    if ((t > 20 && t < 28) || t > 44 || t < 4) {
      const lx = t < 28 ? p3[0] : p2[0];
      const ly = t < 28 ? p3[1] : p2[1];
      setPix(workBuf, Math.round(lx - 8), Math.round(ly - 2), 2);
      setPix(workBuf, Math.round(lx + 8), Math.round(ly - 2), 2);
      setPix(workBuf, Math.round(lx - 7), Math.round(ly - 4), 2);
      setPix(workBuf, Math.round(lx + 7), Math.round(ly - 4), 2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_cribbage_board_mono;
},
function(){
const lavender_iced_lemonade_mono = (() => {
  // 紫に輝くラベンダーレモネード　12fps・48コマ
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
  const workBuf = new Uint8Array(N * N);

  function setPix(b, x, y, v) {
    if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) b[y * N + x] = v;
  }

  function stampOutline(src, dst, thick, x0 = 4, y0 = 4, x1 = N - 5, y1 = N - 5) {
    const lx0 = Math.max(4, Math.floor(x0)), ly0 = Math.max(4, Math.floor(y0));
    const lx1 = Math.min(N - 5, Math.ceil(x1)), ly1 = Math.min(N - 5, Math.ceil(y1));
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

  // Helper returning glass bowl half-width at given y
  function glassHalfW(y) {
    if (y < 54 || y > 134) return 0;
    const u = (y - 54) / 80; // 0 lip -> 1 bottom base
    return 32 + Math.sin(u * Math.PI * 0.88) * 14 - Math.pow(Math.max(0, u - 0.72) / 0.28, 2) * 16;
  }

  // 1. Striped bent straw poking top-left
  const strawPart = new Uint8Array(N * N);
  for (let i = 0; i <= 54; i++) {
    const u = i / 54;
    let cx, cy;
    if (u < 0.36) {
      cx = 38 + (u / 0.36) * 14;
      cy = 24 - (u / 0.36) * 4;
    } else {
      const k = (u - 0.36) / 0.64;
      cx = 52 + k * 14;
      cy = 20 + k * 38;
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 16) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          const stripe = ((Math.floor((i) / 4)) & 1) === 0;
          setPix(strawPart, px, py, stripe ? 2 : 1);
        }
      }
    }
  }
  stampOutline(strawPart, backBuf, 2);

  // 2. Lavender flower sprig rising top-right
  const lavPart = new Uint8Array(N * N);
  for (let i = 0; i <= 42; i++) {
    const u = i / 42;
    const cx = 92 + u * 8;
    const cy = 58 - u * 36;
    setPix(lavPart, Math.round(cx), Math.round(cy), 2);
    setPix(lavPart, Math.round(cx + 1), Math.round(cy), 2);
    if (u > 0.25 && i % 4 === 0) {
      for (const side of [-1, 1]) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 8.5) {
              const px = Math.round(cx + side * 3.5 + dx);
              const py = Math.round(cy + dy);
              setPix(lavPart, px, py, bayer(px, py) < (dy > 0 ? 0.65 : 0.28) ? 2 : 1);
            }
          }
        }
      }
    }
  }
  stampOutline(lavPart, backBuf, 2);

  // 3. Notched lemon slice wheel resting on right glass lip
  const lemonPart = new Uint8Array(N * N);
  const lx = 111, ly = 56, lr = 16;
  for (let dy = -lr; dy <= lr; dy++) {
    for (let dx = -lr; dx <= lr; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= lr) {
        const px = lx + dx, py = ly + dy;
        const ang = Math.atan2(dy, dx);
        if (d > lr - 3.2) setPix(lemonPart, px, py, bayer(px, py) < 0.28 ? 2 : 1); // outer peel
        else if (d > lr - 5.2) setPix(lemonPart, px, py, 1); // white pith ring
        else if (Math.abs(Math.sin(ang * 4)) < 0.16) setPix(lemonPart, px, py, 1); // crisp radial ribs
        else setPix(lemonPart, px, py, bayer(px, py) < 0.18 + (d / lr) * 0.18 ? 2 : 1);
      }
    }
  }
  stampOutline(lemonPart, backBuf, 2);

  // Precompute static rounded glass goblet rim & clear wall silhouette
  const glassWall = new Uint8Array(N * N);
  for (let y = 52; y <= 136; y++) {
    const hw = glassHalfW(y);
    if (hw <= 0) continue;
    for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
      const ax = Math.abs(x - 76);
      if (ax >= hw - 2.6 || y >= 131) {
        setPix(glassWall, x, y, 2);
      }
    }
  }
  // Curved ellipse lip rim across top opening
  for (let x = 44; x <= 108; x++) {
    const u = (x - 76) / 32;
    if (Math.abs(u) <= 1.0) {
      const yTop = Math.round(54 - Math.sqrt(1 - u * u) * 5.5);
      const yBot = Math.round(54 + Math.sqrt(1 - u * u) * 5.5);
      setPix(glassWall, x, yTop, 2); setPix(glassWall, x, yTop + 1, 2);
      setPix(glassWall, x, yBot, 2);
    }
  }

  function drawIceCube(b, cx, cy, sz, tilt) {
    const cubePart = new Uint8Array(N * N);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const r = sz + 1;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) <= sz && Math.abs(v) <= sz) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          // Crisp gleaming top corner, pale stipple shaded bottom-right
          const dark = (u < -1 && v < -1) ? 0.0 : (u > 1 && v > 1 ? 0.34 : 0.08);
          setPix(cubePart, px, py, bayer(px, py) < dark ? 2 : 1);
        }
      }
    }
    stampOutline(cubePart, b, 2, cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(backBuf);

    // Fill clear glass interior first (crisp airy white)
    for (let y = 55; y <= 130; y++) {
      const hw = glassHalfW(y) - 2.6;
      if (hw <= 0) continue;
      for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
        setPix(workBuf, x, y, 1);
      }
    }

    // Lavender lemonade liquid with subtle rippling meniscus & gradient tone
    for (let y = 69; y <= 130; y++) {
      const hw = glassHalfW(y) - 2.6;
      if (hw <= 0) continue;
      for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
        const waveY = 72 + Math.sin(ph + (x - 46) * 0.14) * 1.8;
        if (y < waveY) continue;
        // Layered gradient: light lavender top -> rich stippled citrus base!
        const depth = (y - 72) / 58;
        let dark = 0.18 + depth * 0.28 + Math.abs((x - 76) / hw) * 0.14;
        if (depth > 0.72) dark += 0.14;
        if (Math.abs(y - waveY) < 1.6) dark = 0.90;
        if (y > 125) dark = 0.78;
        setPix(workBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }

    // Three floating bobbing ice cubes inside glass
    drawIceCube(workBuf, 61, 86 + Math.sin(ph) * 2.4, 7.5, -0.22 + Math.sin(ph) * 0.06);
    drawIceCube(workBuf, 86, 84 + Math.cos(ph) * 2.2, 7.0, 0.28 + Math.cos(ph) * 0.05);
    drawIceCube(workBuf, 73, 108 + Math.sin(ph + 1.8) * 1.8, 6.5, 0.14);

    // Rising sparkling effervescent bubbles floating gently up inside glass
    for (let i = 0; i < 6; i++) {
      const life = ((t / 48) + i * 0.17) % 1;
      const bx = Math.round(56 + ((i * 19) % 40) + Math.sin(life * Math.PI * 2 + i) * 3);
      const by = Math.round(124 - life * 50);
      const r = i % 2 === 0 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) {
            setPix(workBuf, bx + dx, by + dy, (dx === 0 && dy === 0) ? 1 : 2);
          }
        }
      }
    }

    // Crisp bright curved glass specular highlight streaks along left & right walls
    for (let y = 64; y <= 118; y++) {
      const hw = glassHalfW(y);
      if (hw > 10) {
        const hx = Math.round(76 - hw + 6);
        setPix(workBuf, hx, y, 1); setPix(workBuf, hx + 1, y, 1); setPix(workBuf, hx + 2, y, 1);
      }
    }

    // Re-stamp bold black glass outline wall & elliptical top rim
    for (let i = 0; i < N * N; i++) {
      if (glassWall[i]) workBuf[i] = glassWall[i];
    }

    // Subtle tiny floating condensation sparkles near glass rim
    const sx = 34, sy = 72;
    if (Math.sin(ph) > 0.25) {
      for (let k = -3; k <= 3; k++) { setPix(workBuf, sx + k, sy, 2); setPix(workBuf, sx, sy + k, 2); }
      setPix(workBuf, sx, sy, 1);
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lavender_iced_lemonade_mono;
},
function(){
const coastal_salt_terraces_mono = (() => {
  // 海辺に広がる白い塩田の朝景　12fps・48コマ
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
  const maskBuf = new Uint8Array(N * N);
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

  // Build rounded-square coastal morning frame mask (matching 16bit_b2!)
  for (let y = 16; y <= 140; y++) {
    for (let x = 16; x <= 140; x++) {
      if (!inRoundRect(x, y, 16, 16, 140, 140, 18)) continue;
      if (!inRoundRect(x, y, 19, 19, 137, 137, 15)) {
        maskBuf[y * N + x] = 2; // outer border frame
      } else {
        maskBuf[y * N + x] = 1; // interior sky/sea/salt scene
      }
    }
  }

  // Bake static layers inside frame
  for (let y = 19; y <= 137; y++) {
    for (let x = 19; x <= 137; x++) {
      if (maskBuf[y * N + x] !== 1) continue;

      if (y < 58) {
        // Morning sky with soft sun glow gradient & drifting wispy clouds
        const dSun = Math.hypot(x - 54, y - 56);
        let dark = 0.04 + (1 - y / 60) * 0.14;
        if (dSun < 22) dark = 0.0;
        else if (dSun < 34) dark *= 0.4;
        // Soft sunlit morning cloud banks on right
        if (y > 26 && y < 38 && x > 86 && x < 126) {
          const cf = Math.pow((x - 106) / 20, 2) + Math.pow((y - 32) / 6, 2);
          if (cf < 1.0) dark = 0.0;
        }
        // Soft sunrise disc peeking just above horizon (x=54, y=58)
        if (dSun < 13.5) {
          setPix(staticBuf, x, y, dSun > 11.8 ? 2 : 1);
          continue;
        }
        // Distant misty headland hill behind windmill on right
        if (x > 84 && y > 47 + Math.sin((x - 84) * 0.06) * -3) {
          setPix(staticBuf, x, y, bayer(x, y) < 0.62 ? 2 : 1);
          continue;
        }
        setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      } else if (y < 90) {
        // Calm morning sea with engraved horizontal wave stipple
        let dark = 0.44 + (y - 58) / 32 * 0.22;
        if (y % 4 === 0 && ((x + y * 2) % 9 < 4)) dark += 0.22;
        // Rising sun reflection column rippling downward
        if (Math.abs(x - 54) < (8 + (y - 58) * 0.35)) {
          if (y % 3 === 0) dark = 0.04;
        }
        if (y === 58) dark = 1.0; // crisp horizon line
        setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      } else {
        // Geometric white terraced salt pans separated by wooden dikes!
        // Perspective radiating grid lines from vanishing point (76, 62)
        const py = (y - 90) / 48;
        const slopeX = (x - 76) / (1 + py * 1.45);
        const isDikeV = Math.abs(Math.sin(slopeX * 0.145)) < 0.095;
        const isDikeH = (y === 90 || y === 104 || y === 121);
        if (isDikeV || isDikeH) {
          setPix(staticBuf, x, y, bayer(x, y) < 0.68 ? 2 : 1);
        } else {
          // Bright snowy salt pan surface with ultra-crisp delicate stipple reflection
          const d = 0.02 + py * 0.10 + (Math.sin(x * 0.12 + y * 0.15) > 0.7 ? 0.06 : 0);
          setPix(staticBuf, x, y, bayer(x, y) < d ? 2 : 1);
        }
      }
    }
  }

  // Windmill tower resting firmly on right bank (x: 100..118, y: 60..98)
  for (let y = 58; y <= 98; y++) {
    const v = (y - 58) / 40;
    const hw = 4.5 + v * 5.0;
    for (let x = Math.round(109 - hw); x <= Math.round(109 + hw); x++) {
      if (Math.abs(x - 109) > hw - 1.4 || y === 58 || y === 98) setPix(staticBuf, x, y, 2);
      else setPix(staticBuf, x, y, bayer(x, y) < (x > 109 ? 0.62 : 0.24) ? 2 : 1);
    }
  }
  // Tiny dark doorway on windmill base
  for (let y = 89; y <= 97; y++) {
    for (let x = 107; x <= 111; x++) setPix(staticBuf, x, y, 2);
  }

  function drawWindmillSails(b, ang) {
    const hx = 109, hy = 63;
    for (let s = 0; s < 4; s++) {
      const a = ang + (s * Math.PI) / 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = -sa, py = ca;
      for (let d = 3; d <= 26; d++) {
        // Main wooden spar
        const sx = Math.round(hx + ca * d);
        const sy = Math.round(hy + sa * d);
        if (maskBuf[sy * N + sx] === 1) {
          setPix(b, sx, sy, 2);
          setPix(b, Math.round(sx + px), Math.round(sy + py), 2);
        }
        // Lattice cloth sail blade
        if (d > 7) {
          for (let w = 1; w <= 6; w++) {
            const bx = Math.round(hx + ca * d + px * w);
            const by = Math.round(hy + sa * d + py * w);
            if (maskBuf[by * N + bx] === 1) {
              const grid = (d % 4 === 0 || w === 6);
              setPix(b, bx, by, grid ? 2 : 1);
            }
          }
        }
      }
    }
    // Hub pin
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) setPix(b, hx + dx, hy + dy, (dx === 0 && dy === 0) ? 1 : 2);
      }
    }
  }

  function sparkle(b, cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      if (maskBuf[cy * N + (cx + i)] === 1) setPix(b, cx + i, cy, 2);
      if (maskBuf[(cy + i) * N + cx] === 1) setPix(b, cx, cy + i, 2);
    }
    setPix(b, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticBuf);

    // Animated morning sun shimmer ripples moving down sea column
    for (let y = 61; y < 88; y += 4) {
      const sh = Math.round(Math.sin(ph + y * 0.35) * 4);
      const half = Math.round(5 + (y - 60) * 0.25);
      for (let x = 54 - half + sh; x <= 54 + half + sh; x++) {
        if (maskBuf[y * N + x] === 1) setPix(workBuf, x, y, 1);
      }
    }

    // Slowly spinning wooden windmill sails
    drawWindmillSails(workBuf, ph);

    // Sparkling morning sunlight twinkling across white salt terraces!
    const glints = [
      [38, 108, 0], [64, 114, 12], [92, 128, 24], [50, 128, 36], [116, 112, 18]
    ];
    for (const [gx, gy, off] of glints) {
      const p = Math.sin(((t + off) % 48) / 48 * Math.PI * 2);
      if (p > 0.35) sparkle(workBuf, gx, gy, Math.round(p * 4.5));
    }

    // Re-stamp crisp outer black rounded frame cleanly
    for (let i = 0; i < N * N; i++) {
      if (maskBuf[i] === 2) workBuf[i] = 2;
      else if (maskBuf[i] === 0) workBuf[i] = 0;
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coastal_salt_terraces_mono;
},
function(){
const hand_grip_dynamometer_mono = (() => {
  // 握力を測る医療用握力計　12fps・48コマ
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

  // 1. Sturdy metallic U-frame body & left/right vertical rails (y: 78..140)
  for (let y = 78; y <= 140; y++) {
    for (let x = 30; x <= 126; x++) {
      // Top crossbar collar mounting gauge
      if (y <= 92 && inRoundRect(x, y, 30, 78, 126, 92, 6)) {
        if (!inRoundRect(x, y, 33, 81, 123, 89, 4)) setPix(staticBuf, x, y, 2);
        else setPix(staticBuf, x, y, bayer(x, y) < (y < 85 ? 0.08 : 0.42) ? 2 : 1);
        continue;
      }
      // Left & right cylindrical guide columns
      const inLeft = x >= 32 && x <= 44 && y >= 88 && y <= 136;
      const inRight = x >= 112 && x <= 124 && y >= 88 && y <= 136;
      if (inLeft || inRight) {
        const cx = inLeft ? 38 : 118;
        const ax = Math.abs(x - cx);
        if (ax >= 5 || y >= 135) setPix(staticBuf, x, y, 2);
        else setPix(staticBuf, x, y, bayer(x, y) < (x < cx ? 0.06 : 0.56) ? 2 : 1);
        continue;
      }
      // Fixed bottom outer anchor bar
      if (y >= 126 && inRoundRect(x, y, 30, 126, 126, 140, 6)) {
        if (!inRoundRect(x, y, 33, 129, 123, 137, 4)) setPix(staticBuf, x, y, 2);
        else {
          let dark = y < 133 ? 0.14 : 0.52;
          if (Math.abs((x - 52) + (y - 129)) < 6) dark = 0.0;
          setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
        }
      }
    }
  }

  // 2. Central mounting neck post linking dial to crossbar
  for (let y = 70; y <= 82; y++) {
    for (let x = 66; x <= 90; x++) {
      if (x <= 68 || x >= 88) setPix(staticBuf, x, y, 2);
      else setPix(staticBuf, x, y, bayer(x, y) < (x < 75 ? 0.08 : 0.54) ? 2 : 1);
    }
  }

  // 3. Large circular dial gauge bezel & snowy white face (cx=78, cy=46, r=32)
  const gx = 78, gy = 46, gr = 32;
  for (let y = gy - gr; y <= gy + gr; y++) {
    for (let x = gx - gr; x <= gx + gr; x++) {
      const d = Math.hypot(x - gx, y - gy);
      if (d > gr) continue;
      if (d > gr - 3.0 || (d < gr - 6.8 && d > gr - 8.6)) {
        setPix(staticBuf, x, y, 2);
      } else if (d >= gr - 6.8) {
        // Metallic brushed rim ring
        const ang = Math.atan2(y - gy, x - gx);
        const dark = Math.sin(ang - 0.8) > 0.2 ? 0.45 : 0.06;
        setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      } else {
        // Crisp white dial face with delicate subtle top rim shadow
        const shade = (y < gy - 16 && x > gx - 16) ? 0.08 : 0.0;
        setPix(staticBuf, x, y, bayer(x, y) < shade ? 2 : 1);
      }
    }
  }

  // Radial gauge tick marks around dial perimeter (NO text or numbers!)
  for (let i = 0; i <= 16; i++) {
    const a = -Math.PI * 1.25 + (i / 16) * (Math.PI * 1.5);
    const r0 = i % 4 === 0 ? 15 : 18.5;
    const r1 = 22.5;
    for (let r = r0; r <= r1; r += 0.7) {
      const tx = Math.round(gx + Math.cos(a) * r);
      const ty = Math.round(gy + Math.sin(a) * r);
      setPix(staticBuf, tx, ty, 2);
      if (i % 4 === 0) setPix(staticBuf, tx + 1, ty, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticBuf);

    // Smooth grip squeeze curve: 0 relaxed -> 1 tightly squeezed
    const grip = 0.5 + 0.5 * Math.sin(ph - Math.PI * 0.5);
    const e = grip * grip * (3 - 2 * grip);

    // Moving ergonomic lower squeeze bar sliding UP smoothly as gripped!
    const barY = Math.round(111 - e * 14);
    for (let y = barY; y <= barY + 13; y++) {
      for (let x = 36; x <= 120; x++) {
        if (!inRoundRect(x, y, 36, barY, 120, barY + 13, 5)) continue;
        if (!inRoundRect(x, y, 39, barY + 3, 117, barY + 10, 3)) {
          setPix(workBuf, x, y, 2);
          continue;
        }
        // Subtle grip-knurl grooves across sliding handle
        let dark = y < barY + 6 ? 0.14 : 0.48;
        if (x > 48 && x < 108 && ((x - 48) % 6 < 2)) dark += 0.34;
        setPix(workBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }

    // Center tension spring rod visible between crossbar & squeeze handle
    for (let y = 92; y < barY; y++) {
      const coil = ((y % 4) < 2);
      for (let x = 74; x <= 82; x++) {
        setPix(workBuf, x, y, (x === 74 || x === 82 || coil) ? 2 : 1);
      }
    }

    // Bold swinging red-style measurement needle across dial face!
    const needleAng = -Math.PI * 1.15 + e * (Math.PI * 1.32);
    const ca = Math.cos(needleAng), sa = Math.sin(needleAng);
    for (let r = -5; r <= 20; r += 0.5) {
      const nx = Math.round(gx + ca * r);
      const ny = Math.round(gy + sa * r);
      // White halo rim behind dark needle for razor sharpness over tick marks
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 2.4) setPix(workBuf, nx + dx, ny + dy, 2);
        }
      }
    }
    for (let r = -3; r <= 18; r += 0.5) {
      const nx = Math.round(gx + ca * r);
      const ny = Math.round(gy + sa * r);
      setPix(workBuf, nx, ny, 1);
    }
    // Center dial hub pin
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.2) setPix(workBuf, gx + dx, gy + dy, d < 1.8 ? 1 : 2);
      }
    }

    // Subtle squeeze stress tick marks beside sliding bar near peak grip
    if (e > 0.65) {
      for (let i = 0; i < 2; i++) {
        setPix(workBuf, 24, barY + 4 + i * 5, 2); setPix(workBuf, 25, barY + 4 + i * 5, 2);
        setPix(workBuf, 130, barY + 4 + i * 5, 2); setPix(workBuf, 131, barY + 4 + i * 5, 2);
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
return hand_grip_dynamometer_mono;
},
function(){
const barometer_mercury_tube_mono = (() => {
  // 大気圧を測るトリチェリの水銀柱　12fps・48コマ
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

  // 1. Heavy carved walnut base plinth (x: 28..128, y: 126..140)
  for (let y = 126; y <= 140; y++) {
    for (let x = 28; x <= 128; x++) {
      if (x <= 30 || x >= 126 || y <= 127 || y >= 138) {
        setPix(staticBuf, x, y, 2);
        continue;
      }
      if (y < 132) {
        setPix(staticBuf, x, y, bayer(x, y) < 0.22 ? 2 : 1);
      } else {
        let dark = 0.54 + (y - 132) / 8 * 0.26;
        if (Math.sin(y * 1.1 + x * 0.08) > 0.72) dark += 0.20;
        setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }

  // 2. Upright wooden/brass graduated scale board on RIGHT (x: 82..118, y: 20..126)
  for (let y = 20; y <= 126; y++) {
    for (let x = 82; x <= 118; x++) {
      if (x <= 84 || x >= 116 || y <= 22) {
        setPix(staticBuf, x, y, 2);
        continue;
      }
      // Subtle warm vertical backing with crisp light inner scale strip
      if (x >= 90 && x <= 110 && y >= 28 && y <= 104) {
        setPix(staticBuf, x, y, (x === 90 || x === 110 || y === 28 || y === 104) ? 2 : 1);
      } else {
        let dark = 0.36 + (x > 100 ? 0.22 : 0);
        if (((x + y) % 5) === 0) dark += 0.14;
        setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }
  // Crisp engraved scale graduation ticks (NO text/numbers!)
  for (let y = 34; y <= 98; y += 4) {
    const major = ((y - 34) % 12 === 0);
    const len = major ? 12 : 7;
    for (let dx = 0; dx < len; dx++) {
      setPix(staticBuf, 91 + dx, y, 2);
      if (major) setPix(staticBuf, 91 + dx, y + 1, 2);
    }
  }

  // 3. Glass mercury cistern dish bottom-LEFT (x: 34..84, y: 100..126)
  for (let y = 100; y <= 126; y++) {
    for (let x = 34; x <= 84; x++) {
      const isEdge = x <= 36 || x >= 82 || y <= 102 || y >= 124;
      if (isEdge) { setPix(staticBuf, x, y, 2); continue; }
      if (y < 110) {
        // Clear upper air space inside cistern glass
        const glare = x < 44;
        setPix(staticBuf, x, y, glare ? 1 : (bayer(x, y) < 0.08 ? 2 : 1));
      } else {
        // Dense gleaming silvery mercury pool filling bottom dish
        let dark = 0.44 + (y - 110) / 16 * 0.32;
        if (x > 40 && x < 50) dark = 0.06; // mirror gleam strip
        if (y === 110 || y === 111) dark = 0.90;
        setPix(staticBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }

  // 4. Tall upright glass barometer tube shell (cx=60, r=9, y: 18..116)
  const tx = 60, tHalf = 10;
  function drawTubeOverlay(b) {
    // Rounded glass dome cap top
    for (let y = 14; y <= 26; y++) {
      for (let x = tx - tHalf; x <= tx + tHalf; x++) {
        const dx = (x - tx) / tHalf;
        const dy = (y - 24) / 10;
        const d = Math.hypot(dx, dy);
        if (y <= 24 && d <= 1.0 && d >= 0.72) setPix(b, x, y, 2);
      }
    }
    // Outer vertical glass walls
    for (let y = 24; y <= 118; y++) {
      setPix(b, tx - tHalf, y, 2); setPix(b, tx - tHalf + 1, y, 2);
      setPix(b, tx + tHalf - 1, y, 2); setPix(b, tx + tHalf, y, 2);
    }
    // Specular white highlight band down left edge
    for (let y = 25; y <= 115; y++) {
      setPix(b, tx - 6, y, 1); setPix(b, tx - 5, y, 1);
    }
    // Twin brass clamping collars gripping tube
    for (const cy of [46, 86]) {
      for (let y = cy; y <= cy + 7; y++) {
        for (let x = tx - 12; x <= 86; x++) {
          if (y === cy || y === cy + 7 || x === tx - 12) setPix(b, x, y, 2);
          else setPix(b, x, y, bayer(x, y) < (y < cy + 3 ? 0.14 : 0.56) ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set(staticBuf);

    // Smooth barometric rise & fall of mercury meniscus (higher rest level so column gleams immediately!)
    const levelWave = 0.5 + 0.5 * Math.sin(ph - Math.PI * 0.5);
    const meniscusY = Math.round(62 - levelWave * 22);

    // Clear vacuum space above mercury column
    for (let y = 18; y <= 116; y++) {
      for (let x = tx - tHalf + 2; x <= tx + tHalf - 2; x++) {
        if (y < 24 && Math.hypot((x - tx) / (tHalf - 2), (y - 24) / 8) > 1.0) continue;
        setPix(workBuf, x, y, 1);
      }
    }

    // Gleaming silvery mercury column inside tube up to domed meniscus
    for (let y = meniscusY; y <= 118; y++) {
      for (let x = tx - tHalf + 2; x <= tx + tHalf - 2; x++) {
        const nu = (x - tx) / (tHalf - 2);
        // Convex liquid mercury meniscus cap!
        const capRise = (1 - nu * nu) * 3.8;
        if (y < meniscusY + (3.8 - capRise)) continue;
        let dark = 0.42 + (nu + 1) * 0.24;
        // High-contrast vertical liquid metal highlight strip
        if (nu > -0.68 && nu < -0.22) dark = 0.02;
        if (nu > 0.45 && ((x + y) & 1) === 0) dark += 0.25;
        if (y <= meniscusY + 4.5 - capRise) dark = 0.90;
        setPix(workBuf, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }

    // Re-stamp crisp outer glass walls, specular streak & brass clamps
    drawTubeOverlay(workBuf);

    // Tiny traveling pointer tick beside graduated scale tracking meniscus!
    const py = meniscusY + 2;
    for (let dx = 0; dx <= 6; dx++) {
      setPix(workBuf, 88 - dx, py, 2);
      if (dx > 2) {
        setPix(workBuf, 88 - dx, py - 1, 2);
        setPix(workBuf, 88 - dx, py + 1, 2);
      }
    }

    // Subtle rising shimmer glint on meniscus dome
    if (Math.sin(ph) > -0.2) {
      setPix(workBuf, tx - 3, meniscusY + 2, 1);
      setPix(workBuf, tx - 2, meniscusY + 1, 1);
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barometer_mercury_tube_mono;
},
function(){
const accordion_receipt_wallet_mono = (() => {
  // じゃばら仕切りの領収書ファイル　12fps・48コマ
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

  const staticFront = new Uint8Array(N * N);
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

  // Bake front ochre-tan leather accordion cover (x: 24..132, y: 66..134)
  for (let y = 66; y <= 134; y++) {
    for (let x = 24; x <= 132; x++) {
      if (!inRoundRect(x, y, 24, 66, 132, 134, 8)) continue;
      // Outer 3px black leather border
      if (!inRoundRect(x, y, 27, 69, 129, 131, 6)) {
        setPix(staticFront, x, y, 2);
        continue;
      }
      // Subtle warm leather grain halftone
      let dark = 0.24 + (y - 69) / 62 * 0.22;
      if (y > 122) dark += 0.20;
      if (((x * 3 + y * 7) & 15) === 0) dark += 0.08;
      // Saddle-stitch border dashes just inside edges
      const stitchRim = (x === 31 || x === 125 || y === 73 || y === 127);
      if (stitchRim && (((x + y) & 3) < 2)) dark = 0.92;
      setPix(staticFront, x, y, bayer(x, y) < dark ? 2 : 1);
    }
  }

  // Curved front flap lip overlapping top portion of cover
  for (let y = 66; y <= 104; y++) {
    for (let x = 24; x <= 132; x++) {
      const u = (x - 78) / 54;
      const flapBottom = 86 + (1 - u * u) * 16;
      if (y > flapBottom + 2) continue;
      if (!inRoundRect(x, y, 24, 66, 132, 108, 8)) continue;
      if (y >= flapBottom - 1) {
        setPix(staticFront, x, y, 2);
        continue;
      }
      if (!inRoundRect(x, y, 27, 69, 129, 106, 6)) {
        setPix(staticFront, x, y, 2);
        continue;
      }
      let dark = 0.14 + (y - 69) / 36 * 0.16;
      if (Math.abs(y - (flapBottom - 4)) < 1.0 && (x % 6 < 3)) dark = 0.92; // stitch line
      setPix(staticFront, x, y, bayer(x, y) < dark ? 2 : 1);
    }
  }

  // Central brass diamond clasp button on flap peak (78, 92)
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const man = Math.abs(dx) + Math.abs(dy);
      if (man <= 7) {
        if (man >= 5) setPix(staticFront, 78 + dx, 92 + dy, 2);
        else setPix(staticFront, 78 + dx, 92 + dy, (dx < 0 && dy < 0) ? 1 : (bayer(78 + dx, 92 + dy) < 0.35 ? 2 : 1));
      }
    }
  }

  // Stacked side pleated accordion gusset folds peeking left & right
  function drawGussets(b, spread) {
    for (const side of [-1, 1]) {
      for (let g = 0; g < 3; g++) {
        const y0 = 76 + g * 18;
        const xBase = side < 0 ? 24 : 132;
        const depth = Math.round(7 + spread * 4);
        for (let y = y0; y <= y0 + 14; y++) {
          const mid = y0 + 7;
          const outLen = Math.round((1 - Math.abs(y - mid) / 7) * depth);
          for (let k = 0; k <= outLen; k++) {
            const px = xBase + side * k;
            const edge = (k >= outLen - 1 || y === y0 || y === y0 + 14);
            setPix(b, px, y, edge ? 2 : (bayer(px, y) < (y < mid ? 0.16 : 0.62) ? 2 : 1));
          }
        }
      }
    }
  }

  // Individual rainbow index divider tab with unique woodcut pattern!
  function drawTab(b, cx, topY, w, h, pat) {
    const x0 = Math.round(cx - w / 2), x1 = Math.round(cx + w / 2);
    for (let y = topY; y <= topY + h; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, topY, x1, topY + h + 8, 4)) continue;
        if (!inRoundRect(x, y, x0 + 2, topY + 2, x1 - 2, topY + h + 8, 2)) {
          setPix(b, x, y, 2);
          continue;
        }
        let dark;
        if (pat === 0) dark = 0.08;
        else if (pat === 1) dark = (((x + y) % 4) === 0 ? 0.90 : 0.12);
        else if (pat === 2) dark = 0.34;
        else if (pat === 3) dark = (((x - y) % 4) === 0 ? 0.88 : 0.22);
        else if (pat === 4) dark = 0.56;
        else if (pat === 5) dark = (((x + y) & 3) === 0 || ((x - y) & 3) === 0) ? 0.72 : 0.20;
        else dark = 0.76;
        setPix(b, x, y, bayer(x, y) < dark ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    workBuf.set([]);
    workBuf.fill(0);

    // Smooth breathing accordion fan open/close wave
    const open = 0.5 + 0.5 * Math.sin(ph - Math.PI * 0.5);
    const fanSpread = open * 8.0;

    // Back leather backing peeking behind white receipts
    for (let y = Math.round(32 - open * 6); y <= 76; y++) {
      const halfW = 54 + Math.round((76 - y) * 0.12 * open);
      for (let x = 78 - halfW; x <= 78 + halfW; x++) {
        if (x <= 78 - halfW + 2 || x >= 78 + halfW - 2 || y <= Math.round(34 - open * 6)) {
          setPix(workBuf, x, y, 2);
        } else {
          setPix(workBuf, x, y, bayer(x, y) < 0.42 ? 2 : 1);
        }
      }
    }

    // Stacked white paper receipts peeking neatly between dividers
    for (let p = 0; p < 3; p++) {
      const py = Math.round(40 + p * 7 - open * (6 - p * 2));
      for (let y = py; y <= 72; y++) {
        for (let x = 32 + p * 2; x <= 124 - p * 2; x++) {
          if (y === py || x === 32 + p * 2 || x === 124 - p * 2) setPix(workBuf, x, y, 2);
          else setPix(workBuf, x, y, (y % 4 === 0 && x > 42 && x < 110) ? 2 : 1);
        }
      }
    }

    // 7 stepped rainbow divider tabs fanning & rippling smoothly across top!
    const tabX = [36, 50, 64, 78, 92, 106, 120];
    for (let i = 0; i < 7; i++) {
      const wave = Math.sin(ph - i * 0.55) * 4.2 + open * 7.5;
      const arch = Math.abs(i - 3) * 3.0;
      const tx = tabX[i] + (i - 3) * (fanSpread * 0.28);
      const ty = Math.round(25 + arch - wave * 0.85);
      drawTab(workBuf, tx, ty, 15, 48, i);
    }

    // Side pleated gussets expand outward harmoniously
    drawGussets(workBuf, open);

    // Stamp bold hard leather front cover & brass clasp on top
    for (let i = 0; i < N * N; i++) {
      if (staticFront[i]) workBuf[i] = staticFront[i];
    }

    for (let i = 0; i < N * N; i++) {
      const v = workBuf[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accordion_receipt_wallet_mono;
},
function(){
const porcelain_carousel_box_mono = (() => {
  // 木馬が回る白磁のオルゴール飾り　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(d) { return (x, y) => bayer(x, y) < d ? K : W; }
  function hatch(gap, dx, dy, w = 1) { return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? K : W); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  // Pre-bake static back and front layers for ultra-fast frames
  const backLayer = new Uint32Array(N * N);
  const frontLayer = new Uint32Array(N * N);

  const cx = 76;
  // Build back layer: recessed interior ceiling, rear columns/curtain shade, lower pedestal back & shadow
  cur = buf;
  buf.fill(0);
  // Pedestal base (porcelain tiered platform)
  part(() => {
    // Bottom rim foot
    oval(cx, 128, 49, 12, (x, y) => {
      const u = (x - cx) / 49;
      return bayer(x, y) < 0.15 + Math.max(0, u + 0.25) * 0.52 ? K : W;
    });
    rect(cx - 49, 118, 98, 10, (x, y) => {
      const u = (x - cx) / 49;
      const d = 0.22 + Math.max(0, u + 0.35) * 0.48 + (y > 124 ? 0.18 : 0);
      return bayer(x, y) < d ? K : W;
    });
    // Mid gold bead band
    oval(cx, 118, 50, 12, (x, y) => {
      const u = (x - cx) / 50;
      const d = y > 122 ? 0.72 : 0.28 + Math.max(0, u + 0.2) * 0.35;
      return bayer(x, y) < d ? K : W;
    });
    // Upper recessed stage rim
    oval(cx, 111, 45, 11, (x, y) => {
      const u = (x - cx) / 45, v = (y - 111) / 11;
      const d = 0.12 + Math.max(0, -v * 0.15) + Math.max(0, u * 0.25 + 0.15);
      return bayer(x, y) < d ? K : W;
    });
  }, K, 3);
  // Engrave base rim rings & flutes
  for (let x = cx - 44; x <= cx + 44; x++) {
    const u = (x - cx) / 44;
    const dy = Math.sqrt(Math.max(0, 1 - u * u));
    px(x, 122 + dy * 10, K);
    if (Math.abs(u) < 0.96 && ((x - cx) % 9 === 0)) {
      line(x, 119 + dy * 8, x, 127 + dy * 9, u > 0 ? K : tone(0.55));
    }
    px(x, 116 + dy * 9, K);
  }
  // Stage deck dark recess ellipse under the horses
  oval(cx, 108, 40, 8, (x, y) => {
    const d = Math.hypot((x - cx) / 40, (y - 108) / 8);
    return bayer(x, y) < 0.38 + (1 - d) * 0.35 ? K : W;
  });
  // Dark shadowed dome underside backdrop
  part(() => {
    oval(cx, 62, 46, 9, (x, y) => bayer(x, y) < 0.85 ? K : W);
    rect(cx - 42, 62, 84, 24, (x, y) => {
      const u = (x - cx) / 42;
      const d = 0.72 + Math.abs(u) * 0.18 - (y - 62) * 0.01;
      return bayer(x, y) < d ? K : W;
    });
    // Back fluted carousel wall panel
    rect(cx - 12, 62, 24, 46, (x, y) => {
      const u = (x - cx) / 12;
      const stripe = ((x + 12) % 6 < 2) ? 0.25 : 0;
      return bayer(x, y) < 0.52 + u * 0.22 + stripe ? K : W;
    });
  }, K, 2);
  // Central brass pole
  part(() => {
    rect(cx - 3, 62, 6, 48, (x) => x < cx ? W : (x === cx ? K : tone(0.65)));
  }, K, 1);
  // Base cast underside highlight dots
  oval(cx - 18, 108, 10, 3, tone(0.28));
  backLayer.set(buf);

  // Build front layer: porcelain dome roof, scalloped gold valance, finial spire
  buf.fill(0);
  part(() => {
    // Dome main sphere cap
    for (let y = 26; y <= 63; y++) {
      const v = (63 - y) / 37;
      const hw = 51 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - v, 2) * 0.0 + (1 - (63 - y) / 37) * 0));
      const r = 51 * Math.cos(Math.asin(Math.min(1, v)));
      const archW = 51 * Math.pow(Math.max(0, 1 - Math.pow(v, 1.85)), 0.58);
      for (let x = Math.round(cx - archW); x <= Math.round(cx + archW); x++) {
        const u = (x - cx) / Math.max(1, archW);
        // Smooth woodcut porcelain lighting (bright left, soft Bayer right)
        let d = Math.max(0, (u + 0.15) * 0.52 - v * 0.18 + (1 - v) * 0.12);
        // Ribbed panel shading
        const rib = Math.sin(u * Math.PI * 3.0);
        if (Math.abs(rib) < 0.09 && v > 0.08 && v < 0.92) d += 0.35;
        if (u < -0.25 && v > 0.2 && v < 0.8) d *= 0.25;
        if (u > 0.55) d += 0.16;
        // Soft curved bottom porcelain flare
        px(x, y, bayer(x, y) < d ? K : W);
      }
    }
    // Lower dome eave ring
    oval(cx, 62, 52, 8, (x, y) => {
      const u = (x - cx) / 52;
      const d = 0.18 + Math.max(0, u + 0.2) * 0.42 + (y > 64 ? 0.32 : 0);
      return bayer(x, y) < d ? K : W;
    });
    // Gold scalloped valance hanging from eave
    for (let i = -4; i <= 4; i++) {
      const sx = cx + i * 11;
      const dx = Math.abs(i) / 4;
      const sy = 67 - dx * dx * 3;
      const isAlt = (i + 10) % 2 === 0;
      oval(sx, sy, 6.2, 5.5, (x, y) => {
        const d = isAlt ? (y > sy + 2 ? 0.78 : 0.42) : (y > sy + 2 ? 0.45 : 0.1);
        return bayer(x, y) < d ? K : W;
      });
    }
    // Top crown spire finial
    oval(cx, 25, 11, 4, (x) => (x < cx - 1 ? W : tone(0.6)));
    rect(cx - 5, 19, 10, 6, (x) => (x < cx - 1 ? W : (x === cx + 1 ? K : tone(0.55))));
    oval(cx, 16, 4.2, 4.2, (x, y) => (x < cx && y < 17 ? W : tone(0.65)));
    line(cx, 12, cx, 10, K, 2);
  }, K, 3);
  // Crisp engraved dome rib lines & gold band dots
  for (const frac of [-0.66, -0.32, 0.0, 0.32, 0.66]) {
    for (let y = 27; y <= 60; y++) {
      const v = (63 - y) / 37;
      const archW = 51 * Math.pow(Math.max(0, 1 - Math.pow(v, 1.85)), 0.58);
      px(cx + frac * archW, y, K);
    }
  }
  for (let x = cx - 50; x <= cx + 50; x++) {
    const u = (x - cx) / 50;
    const ey = 61 + Math.sqrt(Math.max(0, 1 - u * u)) * 6;
    px(x, ey, K);
    px(x, ey - 3, (Math.round(x) % 5 === 0) ? K : W);
  }
  // White specular highlight crescent on dome
  for (let y = 33; y <= 52; y++) {
    const v = (63 - y) / 37;
    const archW = 51 * Math.pow(Math.max(0, 1 - Math.pow(v, 1.85)), 0.58);
    const hx = cx - 0.52 * archW;
    rect(hx, y, 4, 1, W);
  }
  // Tiny scalloped pearls
  for (let i = -4; i <= 4; i++) {
    const sx = cx + i * 11;
    const sy = 67 - (i * i / 16) * 3;
    px(sx, sy + 1, W);
    px(sx - 1, sy, K);
    px(sx + 1, sy, K);
  }
  // Clean woodcut rim highlight along bottom lip of front base
  frontLayer.set(buf);

  function drawHorse(hx, hy, facing, shade, bob) {
    const y0 = hy + bob;
    // Vertical brass carousel pole
    part(() => {
      rect(hx - 1, 64, 3, Math.round(109 - 64), (x) => (x < hx ? W : tone(0.55)));
    }, K, 1);
    // Cute pastel porcelain horse body (1-bit engraved!)
    const f = facing; // +1 facing right, -1 facing left
    part(() => {
      // Back & front legs
      const lx1 = hx - 6 * f, lx2 = hx + 6 * f;
      line(lx1, y0 + 4, lx1 - 3 * f, y0 + 13, shade ? tone(0.52) : tone(0.2), 3);
      line(lx2, y0 + 4, lx2 + 4 * f, y0 + 12, shade ? tone(0.42) : W, 3);
      // Tail
      poly([[hx - 8 * f, y0 - 1], [hx - 14 * f, y0 + 3], [hx - 13 * f, y0 + 8], [hx - 9 * f, y0 + 4]], shade ? tone(0.75) : tone(0.45));
      // Rounded barrel torso
      oval(hx, y0 + 1, 10, 6.2, (x, y) => {
        const d = (shade ? 0.36 : 0.08) + ((y - y0) / 6.2) * 0.28 + ((x - hx) * f < -2 ? 0.14 : 0);
        return bayer(x, y) < d ? K : W;
      });
      // Saddle blanket band
      rect(hx - 4, y0 - 5, 8, 7, (x, y) => hatch(3, 1, 1, 1)(x, y) === K || shade ? tone(0.72)(x, y) : W);
      // Graceful neck & head
      poly([
        [hx + 4 * f, y0 - 1],
        [hx + 9 * f, y0 - 12],
        [hx + 13 * f, y0 - 10],
        [hx + 10 * f, y0 + 2]
      ], shade ? tone(0.42) : W);
      // Head muzzle
      oval(hx + 11 * f, y0 - 10, 5.5, 3.6, (x, y) => (y > y0 - 9 && shade) ? tone(0.55)(x, y) : W);
      // Mane crest
      poly([
        [hx + 4 * f, y0 - 12],
        [hx + 8 * f, y0 - 15],
        [hx + 5 * f, y0 - 4],
        [hx + 1 * f, y0 - 5]
      ], tone(0.78));
      // Tiny ear
      poly([[hx + 8 * f, y0 - 13], [hx + 7 * f, y0 - 17], [hx + 11 * f, y0 - 14]], W);
    }, K, 2);
    // Crisp eye & hoof dots
    px(hx + 12 * f, y0 - 11, K);
    px(hx - 9 * f, y0 + 13, K);
    px(hx + 10 * f, y0 + 12, K);
    // Saddle trim highlight
    px(hx - 2, y0 - 3, W);
    px(hx + 2, y0 - 3, W);
  }

  function drawKey(t) {
    const spin = Math.cos(t / 48 * Math.PI * 4);
    const ry = 4 + Math.round(Math.abs(spin) * 5.5);
    const rx = 5.5;
    // Key shaft jutting out lower right side of base (kept well inside canvas margin)
    part(() => {
      rect(cx + 42, 121, 9, 5, (x, y) => y > 123 ? tone(0.65)(x, y) : W);
      oval(cx + 55, 123, rx, ry, (x, y) => {
        const d = Math.hypot((x - (cx + 55)) / rx, (y - 123) / ry);
        return d < 0.42 ? 0 : (y > 123 ? tone(0.62)(x, y) : W);
      });
    }, K, 2);
    if (ry >= 5) {
      oval(cx + 55, 123, 2, Math.max(1, ry - 4), 0);
      oval(cx + 55, 123, 2, Math.max(1, ry - 4), K);
      rect(cx + 54, 122, 2, Math.max(1, ry - 3), 0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(backLayer);
    drawKey(t);

    // 3 rotating carousel horses with true 3D depth sorting
    const horses = [];
    for (let i = 0; i < 3; i++) {
      const ang = (t / 48) * Math.PI * 2 + (i * Math.PI * 2) / 3;
      const hx = cx + Math.sin(ang) * 28;
      const depth = Math.cos(ang); // +1 front, -1 back
      const hy = 91 + depth * 5.5;
      const bob = Math.sin(ang * 2 + t / 48 * Math.PI * 4) * 5.5;
      const facing = depth >= -0.05 ? 1 : -1;
      const shade = i === 1 || depth < 0;
      horses.push({ hx, hy, depth, bob, facing, shade });
    }
    horses.sort((a, b) => a.depth - b.depth);
    for (const h of horses) {
      if (h.depth < 0) drawHorse(h.hx, h.hy, h.facing, true, h.bob);
    }
    // Redraw front half of center pole so back horses go behind it
    for (let y = 65; y < 109; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const v = backLayer[y * N + x];
        if (x >= cx - 4 && x <= cx + 4 && y >= 65 && y <= 108) {
          if (Math.abs(x - cx) === 4) buf[y * N + x] = K;
          else buf[y * N + x] = x < cx ? W : (x === cx ? K : tone(0.55)(x, y));
        }
      }
    }
    for (const h of horses) {
      if (h.depth >= 0) drawHorse(h.hx, h.hy, h.facing, h.shade, h.bob);
    }

    // Stamp front dome overhang & finial on top
    for (let i = 0; i < N * N; i++) {
      if (frontLayer[i]) buf[i] = frontLayer[i];
    }

    // Twinkling porcelain sparkles
    const s1 = Math.max(0, Math.sin((t / 48) * Math.PI * 2));
    const s2 = Math.max(0, Math.sin(((t + 20) / 48) * Math.PI * 2));
    if (s1 > 0.35) star(30, 42, 3 + s1 * 5.5);
    if (s2 > 0.45) star(120, 36, 2 + s2 * 4.5);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_carousel_box_mono;
},
function(){
const striped_rugby_jersey_mono = (() => {
  // 白襟の太縞ラガーシャツ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const B4 = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).map(v => (v + 0.5) / 16);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pxFast(dst, x, y, c) {
    if (x < 10 || y < 10 || x > N - 11 || y > N - 11) return;
    dst[y * N + x] = c;
    if (dst === tmp) {
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }
  }
  function bayer(x, y) { return B4[(y & 3) * 4 + (x & 3)]; }
  function plotTone(dst, x, y, isGreen, u, foldWave) {
    x = x | 0; y = y | 0;
    if (x < 10 || y < 10 || x > N - 11 || y > N - 11) return;
    const shade = (u > 0.1 ? (u - 0.1) * 0.42 : 0) + (foldWave < 0 ? -foldWave * 0.24 : 0) + (u < -0.58 ? 0.12 : 0);
    let d;
    if (isGreen) {
      const weave = ((x + y) & 3) === 0 ? 0.072 : 0;
      d = 0.68 + shade * 0.36 + weave;
      if (d > 0.92) d = 0.92;
    } else {
      d = shade * 0.68 + (y > 120 ? 0.15 : 0);
      if (d > 0.54) d = 0.54;
    }
    pxFast(dst, x, y, bayer(x, y) < d ? K : W);
  }
  function line(dst, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) pxFast(dst, x, y, c);
      else for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) pxFast(dst, x + k, y + j, c);
    }
  }
  function poly(dst, pts, colFn) {
    let lo = 156, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(10, Math.round(lo)), y1 = Math.min(N - 11, Math.round(hi));
    for (let y = y0; y <= y1; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      let nxs = 0, xA = 0, xB = 0;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(10, Math.round(xs[i])), xb = Math.min(N - 11, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) pxFast(dst, x, y, colFn(x, y));
      }
    }
  }
  function flushOutline(t) {
    if (bx1 < bx0) return;
    const x0 = Math.max(10, bx0 - t), x1 = Math.min(N - 11, bx1 + t);
    const y0 = Math.max(10, by0 - t), y1 = Math.min(N - 11, by1 + t);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) buf[i] = K;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function drawSleeve(sx0, sy0, ex, ey, cxEnd, cyEnd, side, ph) {
    const steps = 82;
    const nx0 = side < 0 ? -Math.sin(Math.atan2(cyEnd - sy0, cxEnd - sx0)) : Math.sin(Math.atan2(cyEnd - sy0, cxEnd - sx0));
    const ny0 = side < 0 ? Math.cos(Math.atan2(cyEnd - sy0, cxEnd - sx0)) : -Math.cos(Math.atan2(cyEnd - sy0, cxEnd - sx0));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const omt = 1 - s;
      const lx = omt * omt * sx0 + 2 * omt * s * ex + s * s * cxEnd;
      const ly = omt * omt * sy0 + 2 * omt * s * ey + s * s * cyEnd;
      const hw = 13 - s * 3.5;
      const isCuff = s > 0.86;
      const isGreen = isCuff || (Math.floor((s + 0.04) * 5.0) % 2 === 0);
      const fold = Math.sin(s * 12 + ph + (side > 0 ? 1.4 : 0)) * 0.5;
      const nHalf = Math.ceil(hw);
      for (let w = -nHalf; w <= nHalf; w++) {
        const pxX = Math.round(lx + nx0 * w);
        const pxY = Math.round(ly + ny0 * w);
        if (isCuff) {
          pxFast(tmp, pxX, pxY, (((w + 20) % 3 === 0) || bayer(pxX, pxY) < 0.78) ? K : W);
        } else {
          plotTone(tmp, pxX, pxY, isGreen, (w / hw) * (side < 0 ? -0.7 : 0.75) + 0.28, fold);
        }
      }
    }
    flushOutline(3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph) * 2.2);
    const sway = Math.sin(ph) * 3.5;
    const sSwing = Math.cos(ph) * 3.8;
    const cx = 78;
    const topY = 29 + bounce;

    buf.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;

    // Back inner collar recess
    poly(tmp, [[cx - 17, topY - 4], [cx + 17, topY - 4], [cx + 15, topY + 12], [cx - 15, topY + 12]], (x, y) => bayer(x, y) < 0.72 ? K : W);
    flushOutline(2);

    // Left & Right bouncing sleeves kept safely within x=20..136
    drawSleeve(cx - 31, topY + 10, 34 + sSwing * 0.4, topY + 48 + bounce, 25 + sSwing, topY + 80 + Math.sin(ph - 0.7) * 3.2, -1, ph);
    drawSleeve(cx + 31, topY + 10, 122 + sSwing * 0.4, topY + 48 - bounce, 131 + sSwing, topY + 80 + Math.sin(ph + 0.9) * 3.2, 1, ph);

    // Main jersey torso with rippling bold rugby stripes
    const bodyH = 95;
    for (let yy = 0; yy <= bodyH; yy++) {
      const v = yy / bodyH;
      const yBase = topY + yy;
      const hw = v < 0.14 ? 29 + v * 58 : 37 + (v - 0.14) * 3.5 - Math.sin(v * Math.PI) * 2.5;
      const hemWave = v > 0.75 ? Math.sin(ph - v * 2.5) * (v - 0.75) * 11 : 0;
      const xShift = Math.sin(ph - v * 1.4) * sway * v * 0.4 + hemWave * 0.22;
      const nHalf = Math.ceil(hw);
      for (let xx = -nHalf; xx <= nHalf; xx++) {
        const u = xx / hw;
        const yOff = v > 0.9 ? Math.sin(u * Math.PI * 2 + ph) * 1.8 + (1 - u * u) * 2.6 : 0;
        const ry = Math.round(yBase + yOff);
        const rx = Math.round(cx + xx + xShift);
        const curveStripe = v * 6.0 + Math.cos(u * 1.4) * 0.14 + Math.sin(ph - u * 1.5) * 0.04;
        const band = Math.floor(curveStripe);
        const frac = curveStripe - band;
        if ((frac < 0.035 || frac > 0.965) && band > 0) pxFast(tmp, rx, ry, K);
        else if (v > 0.95) pxFast(tmp, rx, ry, bayer(rx, ry) < 0.85 ? K : W);
        else plotTone(tmp, rx, ry, (band & 1) === 0, u, Math.sin(u * 7.5 + ph + v * 3.0) * 0.55);
      }
    }
    flushOutline(3);

    // Subtle fabric creases
    for (const s of [-1, 1]) {
      line(buf, cx + s * 31, topY + 25, cx + s * 25, topY + 36, K, 2);
      line(buf, cx + s * 30, topY + 52, cx + s * 26, topY + 63, K, 1);
    }

    // Small stitched crest emblem (no text)
    const ex = cx + 16, ey = topY + 38;
    poly(tmp, [[ex - 5, ey - 5], [ex + 5, ey - 5], [ex + 5, ey + 2], [ex, ey + 7], [ex - 5, ey + 2]], () => W);
    flushOutline(2);
    line(buf, ex - 3, ey - 1, ex + 3, ey - 1, K, 1);
    line(buf, ex, ey - 4, ex, ey + 4, K, 1);

    // Pure white rugby collar & placket
    poly(tmp, [[cx - 5, topY + 8], [cx + 5, topY + 8], [cx + 5, topY + 31], [cx - 5, topY + 31]], (x, y) => x > cx + 2 && bayer(x, y) < 0.3 ? K : W);
    poly(tmp, [[cx - 21, topY + 2], [cx - 15, topY - 8], [cx, topY + 8], [cx - 11, topY + 18], [cx - 24, topY + 10]], (x, y) => y > topY + 13 && bayer(x, y) < 0.25 ? K : W);
    poly(tmp, [[cx + 21, topY + 2], [cx + 15, topY - 8], [cx, topY + 8], [cx + 11, topY + 18], [cx + 24, topY + 10]], (x, y) => (x > cx + 13 || y > topY + 13) && bayer(x, y) < 0.28 ? K : W);
    flushOutline(2);
    line(buf, cx - 1, topY + 16, cx - 1, topY + 17, K, 2);
    line(buf, cx - 1, topY + 24, cx - 1, topY + 25, K, 2);
    line(buf, cx - 22, topY + 12, cx - 11, topY + 20, K, 2);
    line(buf, cx + 22, topY + 12, cx + 11, topY + 20, K, 2);
    line(buf, cx - 1, topY + 9, cx - 1, topY + 29, K, 1);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return striped_rugby_jersey_mono;
}
]);
