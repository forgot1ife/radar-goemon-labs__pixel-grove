window.pixelBatch("7331-16bit",[
function(){
const plush_mushroom_house_toy_16bit = (() => {
  // 扉が開く布製キノコのおうち玩具　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#2d1620");
  const W = c32("#fffdf7");
  const CAP = [c32("#5e1022"), c32("#941b30"), c32("#c92e36"), c32("#ed544a"), c32("#ff8773")];
  const SPOT = [c32("#c9b5a0"), c32("#eddec9"), c32("#fff6e8")];
  const STEM = [c32("#785c52"), c32("#ad8e79"), c32("#dbc2a7"), c32("#f2e1c9"), c32("#fff6e8")];
  const GILL = [c32("#8c6d5e"), c32("#bd9c88"), c32("#e0c4ad")];
  const DOOR = [c32("#4a291a"), c32("#78452a"), c32("#a8683d"), c32("#d18c54")];
  const GLOW = [c32("#d97e1c"), c32("#ffb636"), c32("#ffe36e"), c32("#fff9cc")];
  const LEAF = [c32("#265e39"), c32("#459150"), c32("#79c96c")];
  const GOLD = c32("#ffd447");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;
    // Smooth plush door opening angle: 0 (closed) .. 1 (swung wide open!)
    let open = 0;
    if (f >= 6 && f <= 42) {
      open = Math.sin(((f - 6) / 36) * Math.PI);
      open = Math.min(1, open * 1.35);
    }
    const squish = open * 0.85; // Cute subtle beanbag plush puff!

    // 1. Cream rounded plush mushroom stem body!
    part(() => {
      for (let y = 31; y <= 59; y++) {
        const v = (y - 31) / 28;
        // Chubby tapered beanbag shape widening warmly toward bottom
        const hw = 13.5 + Math.sin(v * Math.PI * 0.78) * 5.8 + squish * 0.5;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw;
          // Soft bottom beanbag rounding
          const bottomLim = 58.8 - u * u * 3.0;
          if (y > bottomLim) continue;
          const capShadow = v < 0.2 ? -(0.2 - v) * 2.1 : 0;
          // Warm light spillage across doorstep when door opens!
          const distDoor = Math.hypot((x - 34) / 14, (y - 51) / 12);
          const spill = open > 0.1 && distDoor < 1.0 ? (1 - distDoor) * open * 0.45 : 0;
          const lit = 0.68 - u * 0.22 - Math.abs(v - 0.5) * 0.14 + capShadow;
          let col = STEM[Math.max(0, Math.min(4, Math.floor(lit * 5)))];
          if (spill > 0.25) col = GLOW[2];
          else if (spill > 0.12 && lit > 0.45) col = GLOW[3];
          // Plush stitched side seam lines
          if ((Math.abs(x - (34 - hw + 4)) < 0.6 || Math.abs(x - (34 + hw - 4)) < 0.6) && (y & 2) === 0 && y > 37 && y < 56) {
            col = STEM[1];
          }
          px(x, y, col);
        }
      }

      // Cozy round mini felt side porthole on upper-right wall
      oval(45, 42, 3.2, 3.2, DOOR[1]);
      oval(45, 42, 2.2, 2.2, open > 0.2 ? GLOW[2] : GLOW[0]);
      px(45, 40, DOOR[0]); px(45, 41, DOOR[0]); px(45, 42, DOOR[0]); px(45, 43, DOOR[0]);
      px(43, 42, DOOR[0]); px(44, 42, DOOR[0]); px(46, 42, DOOR[0]); px(47, 42, DOOR[0]);
    }, K);

    // 2. Arched cozy doorway cavity glowing warmly when door swings open!
    part(() => {
      for (let y = 41; y <= 57; y++) {
        const hw = y < 48 ? Math.sqrt(Math.max(0, 49 - (48 - y) * (48 - y))) : 7;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const d = Math.hypot((x - 34) / 7, (y - 50) / 8.5);
          const g = Math.max(0, Math.min(3, Math.floor((1 - d * 0.72) * 4)));
          px(x, y, open > 0.05 ? GLOW[g] : DOOR[0]);
        }
      }
      if (open > 0.35) {
        // Warm bright center hearth glow inside doorway
        oval(34, 51, 3.2, 3.8, GLOW[3]);
      }
    }, K);

    // 3. Swinging brown felt fabric door hinged on LEFT side (x=27)
    part(() => {
      const doorWidth = Math.max(2, Math.round(14 * (1 - open * 0.78)));
      const tiltOut = open * 2.5;
      for (let dy = 0; dy <= 16; dy++) {
        const y = 41 + dy;
        const archFrac = dy < 7 ? Math.sqrt(Math.max(0, 1 - Math.pow((7 - dy) / 7, 2))) : 1;
        const curW = Math.round(doorWidth * archFrac);
        const startX = 27 - Math.round(open * 2.5);
        for (let dx = 0; dx <= curW; dx++) {
          const x = startX + dx;
          const yOff = open * (dx / Math.max(1, doorWidth)) * tiltOut * 0.35;
          let col = DOOR[dx < curW * 0.35 ? 3 : dx < curW * 0.75 ? 2 : 1];
          // Cute dashed cream blanket stitches along felt door rim!
          if ((dx === 1 || dx === curW - 1 || dy === 1 || dy === 15) && ((dx + dy) & 1) === 0) col = SPOT[2];
          px(x, y + yOff, col);
        }
      }
      // Cute tiny golden button doorknob
      const kx = 27 - Math.round(open * 2.5) + Math.max(1, Math.round(doorWidth * 0.74));
      px(kx, 50 + Math.round(open * 0.6), GOLD);
      px(kx, 49 + Math.round(open * 0.6), W);
    }, K);

    // 4. Tiny cute green felt leaves tucked beside base of plush house
    part(() => {
      oval(19, 57, 4.2, 2.2, (x, y, u, v) => v < 0 ? LEAF[2] : LEAF[1]);
      oval(49, 57, 4.5, 2.3, (x, y, u, v) => v < 0 ? LEAF[2] : LEAF[0]);
      px(17, 56, LEAF[2]); px(50, 56, LEAF[2]);
    }, K);

    // 5. Underside ribbed cream plush mushroom gills
    part(() => {
      oval(34, 31.5 - squish * 0.5, 21.5, 5.2, (x, y, u, v) => {
        const rib = ((Math.round((x - 34) / 2.2)) & 1) ? 0 : 1;
        return GILL[Math.max(0, Math.min(2, rib + (v < 0 ? 0 : 1)))];
      });
    }, K);

    // 6. Plump oversized berry-red felt polka-dot mushroom cap roof!
    part(() => {
      const cy = 26.5 - squish * 0.7;
      for (let y = 7; y <= 34; y++) {
        const t = (y - 7) / 27; // 0 top .. 1 brim
        const hw = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.62) * 24.5;
        if (hw < 1) continue;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / Math.max(1, hw);
          const brimCurve = 31.8 - squish * 0.7 + (1 - u * u) * -1.4;
          if (y > brimCurve + 1.5) continue;
          // Rich fabric dome illumination
          const lit = 0.74 - u * 0.25 - t * 0.32 + (t < 0.25 ? 0.1 : 0);
          let col = CAP[Math.max(0, Math.min(4, Math.floor(lit * 5)))];
          // Dashed cream blanket-stitch seam along lower plush rim!
          if (y >= brimCurve - 0.3 && y <= brimCurve + 1.1 && (x & 2) === 0) col = SPOT[2];
          px(x, y, col);
        }
      }
      // Cute sculpted puffy cream-white polka dots curving over the red dome!
      const dots = [
        { x: 24, y: 17 - squish * 0.7, rx: 4.1, ry: 3.3 },
        { x: 38, y: 13 - squish * 0.7, rx: 4.4, ry: 3.1 },
        { x: 46, y: 22 - squish * 0.7, rx: 3.8, ry: 3.3 },
        { x: 33, y: 24 - squish * 0.7, rx: 4.8, ry: 3.6 },
        { x: 17, y: 25 - squish * 0.7, rx: 3.1, ry: 2.8 }
      ];
      for (const d of dots) {
        oval(d.x, d.y, d.rx, d.ry, (x, y, u, v) => {
          return SPOT[v < -0.15 && u < 0.25 ? 2 : v > 0.45 ? 0 : 1];
        });
      }
      // Soft top dome plush highlight dot
      px(29, 10 - squish * 0.7, CAP[4]); px(30, 10 - squish * 0.7, CAP[4]);
    }, K);

    // 7. Tiny warm golden light motes drifting cheerfully out the open doorway!
    if (open > 0.45) {
      for (let m = 0; m < 2; m++) {
        const u = ((f / F * 2 + m * 0.5) % 1);
        const mx = 34 + Math.sin(phase * 3 + m * 3.1) * 3.2;
        const my = 53 - u * 9;
        px(mx, my, W);
        px(mx + 1, my, GLOW[2]);
      }
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_mushroom_house_toy_16bit;
},
function(){
const capillary_rainbow_cups_16bit = (() => {
  // 色水を繋ぐ虹のキッチン紙実験　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#20243b");
  const W = c32("#ffffff");
  const GLASS = [c32("#5a7496"), c32("#94b5d6"), c32("#d2e6fa"), c32("#f0f8ff")];
  const RED_L = [c32("#7a1428"), c32("#c42535"), c32("#f04d4d"), c32("#ff9482")];
  const YEL_L = [c32("#9e5c0a"), c32("#e09c14"), c32("#ffd438"), c32("#fff299")];
  const BLU_L = [c32("#12347d"), c32("#2163c4"), c32("#459cf0"), c32("#99d9ff")];
  const ORG = c32("#ff8826"), GRN = c32("#36c96e"), CYN = c32("#4ce3e0");
  const PAPER = [c32("#a8b8cf"), c32("#dbe6f2"), W];
  const RBOW1 = [RED_L[2], ORG, c32("#ffb62e"), YEL_L[2]];
  const RBOW2 = [YEL_L[2], c32("#a8e036"), GRN, CYN, BLU_L[2]];
  const SHD = c32("#8b99b5");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function drawCup(cx, liquid, wobble, isMid) {
    const topY = 27, botY = 55;
    part(() => {
      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / (botY - topY);
        const hw = 7.6 - t * 1.3;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const liqTop = 36 + Math.sin(u * 2.5 + wobble) * 0.7 + (isMid ? -1.2 : 0);
          if (y >= botY - 2) {
            px(x, y, GLASS[Math.abs(u) < 0.45 ? 2 : 0]);
          } else if (y >= liqTop) {
            const v = (y - liqTop) / (botY - 2 - liqTop);
            const idx = Math.max(0, Math.min(3, Math.floor((0.68 - u * 0.28 - v * 0.22 + (y < liqTop + 1.4 ? 0.28 : 0)) * 4)));
            let col = liquid[idx];
            if (isMid && y < liqTop + 2.5) {
              if (u < -0.35) col = ORG;
              else if (u > 0.35) col = GRN;
            }
            px(x, y, col);
          } else {
            px(x, y, Math.abs(u) > 0.72 ? GLASS[1] : GLASS[3]);
          }
        }
      }
      const lTop = 36 + (isMid ? -1.2 : 0);
      oval(cx, lTop, 6.8, 1.8, (x, y, u) => {
        if (isMid) {
          if (u < -0.42) return ORG;
          if (u > 0.42) return GRN;
        }
        return liquid[u < -0.2 ? 3 : 2];
      });
      for (let y = topY + 2; y <= botY - 3; y++) {
        const t = (y - topY) / (botY - topY);
        px(cx - (4.7 - t * 0.7), y, W);
      }
      oval(cx, topY, 7.8, 2.2, (x, y, u, v) => v > 0.2 ? GLASS[0] : GLASS[2]);
      oval(cx, topY, 6.3, 1.2, GLASS[3]);
      px(cx + 5, topY + 1, W);
    }, K);
  }
  function drawSmoothBridge(cx, rx, topY, botY, ramp, phase, seed) {
    // Clean thick rounded inverted-U folded kitchen paper bridge dipping smoothly into both cups!
    part(() => {
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps; // 0 left dip -> 0.5 arch crown -> 1 right dip
        const ang = Math.PI - u * Math.PI;
        const bx = cx + Math.cos(ang) * rx;
        const by = botY - Math.sin(ang) * (botY - topY);
        // Normal pointing outward from arch center
        const nx = Math.cos(ang);
        const ny = -Math.sin(ang);
        const cIdx = Math.max(0, Math.min(ramp.length - 1, Math.floor(u * ramp.length)));
        const pulse = Math.sin(phase * 2 - u * 5.0 + seed) * 0.5 + 0.5;
        for (let w = -2.2; w <= 2.2; w += 0.55) {
          const px0 = bx + nx * w;
          const py0 = by + ny * w;
          let col;
          if (w > 1.35) col = pulse > 0.65 ? W : PAPER[2]; // Crisp white top paper fold edge
          else if (w < -1.35) col = PAPER[0]; // Soft shaded underside paper fold
          else col = pulse > 0.8 ? W : ramp[cIdx];
          px(px0, py0, col);
        }
      }
    }, K);
  }
  function star(x, y, r, col) {
    if (r < 1) return;
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function scene(f) {
    main.fill(0);
    const phase = (f / F) * Math.PI * 2;

    for (const cx of [15, 34, 53]) oval(cx, 56, 6.4, 1.5, SHD);

    drawCup(15, RED_L, phase, false);
    drawCup(34, YEL_L, phase + 1.5, true);
    drawCup(53, BLU_L, phase + 3.0, false);

    // Smooth thick rounded rainbow kitchen-paper bridges!
    drawSmoothBridge(24.5, 8.2, 16, 36, RBOW1, phase, 0);
    drawSmoothBridge(43.5, 8.2, 16, 36, RBOW2, phase, 2.2);

    const t1 = Math.sin(phase * 2);
    if (t1 > 0.25) star(24, 10, t1 > 0.72 ? 2 : 1, ORG);
    const t2 = Math.sin(phase * 2 + 2.5);
    if (t2 > 0.25) star(44, 10, t2 > 0.72 ? 2 : 1, GRN);
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return capillary_rainbow_cups_16bit;
},
function(){
const fencing_piste_reel_16bit = (() => {
  // 剣線を巻き取るフェンシングリール　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#1e2136");
  const W = c32("#ffffff");
  const CASE = [c32("#7a8ea8"), c32("#aebfd4"), c32("#d9e4f0"), c32("#f0f6fc"), W];
  const SIDE = [c32("#52647d"), c32("#7589a3"), c32("#9eb2cc")];
  const RED = [c32("#6e1424"), c32("#b02032"), c32("#e63946"), c32("#ff7878")];
  const HUB = [c32("#454e63"), c32("#7d89a3"), c32("#bcc6db"), W];
  const BOOT = [c32("#1c202e"), c32("#343c52"), c32("#55617d")];

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      px(x, y, col);
      if (w >= 2) { px(x, y + 1, col); }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }

  function scene(f) {
    main.fill(0);
    // Smooth cable payout then zippy snap-back retract!
    let ext = 0;
    let retractStreak = false;
    if (f < 22) {
      // Smooth ease-out pull extending cable rightward
      const u = f / 22;
      ext = (1 - Math.pow(1 - u, 2)) * 9.5;
    } else if (f < 30) {
      // Brief taut pause with subtle tremor
      ext = 9.5 + Math.sin(f * 2.5) * 0.35;
    } else if (f < 42) {
      // Zippy smooth retraction ("シュルッと巻き戻る"!)
      const u = (f - 30) / 12;
      ext = (1 - u * u) * 9.5;
      if (u > 0.15 && u < 0.85) retractStreak = true;
    } else {
      // Cute tiny spring settle right at nozzle dock
      const u = (f - 42) / 6;
      ext = Math.sin(u * Math.PI * 2) * (1 - u) * 0.9;
    }
    const spin = ext * 0.55; // Spool rotates in exact sync with cord payout!
    const cx = 24, cy = 34;

    // 1. Flat weighted floor-stand base foot beneath drum
    part(() => {
      poly([[11, 51], [41, 51], [43, 55], [9, 55]], (x, y) => y < 53 ? BOOT[2] : BOOT[0]);
      // Side support brackets
      poly([[13, 44], [18, 44], [18, 52], [12, 52]], BOOT[1]);
      poly([[34, 44], [39, 44], [40, 52], [34, 52]], BOOT[0]);
    }, K);

    // 2. White circular drum casing 3/4 side depth cylinder behind front plate
    part(() => {
      oval(cx + 5.2, cy, 17.5, 17.5, (x, y, u, v) => SIDE[v < -0.25 ? 2 : v < 0.4 ? 1 : 0]);
    }, K);

    // 3. White circular front drum face with crisp sporty rings & spinning hub!
    part(() => {
      oval(cx, cy, 17.5, 17.5, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        // Subtle chamfered outer rim bevel
        if (d > 0.86) return CASE[v < 0 ? 4 : 0];
        // Crisp red sporty racing accent ring!
        if (d > 0.62 && d < 0.72) return RED[v < 0.1 ? 2 : 1];
        // Subtle concentric drum groove ring
        if (d > 0.42 && d < 0.46) return CASE[1];
        const l = -0.38 * u - 0.45 * v + 0.72;
        return CASE[Math.max(1, Math.min(4, Math.floor(l * 5)))];
      });
      // Spinning internal indicator marks (proves reel is winding!)
      for (let i = 0; i < 4; i++) {
        const a = spin + i * (Math.PI / 2);
        const sx = cx + Math.cos(a) * 9.5;
        const sy = cy + Math.sin(a) * 9.5;
        oval(sx, sy, 1.5, 1.5, i === 0 ? RED[2] : HUB[1]);
      }
      // 4 perimeter corner casing screws
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * 0.25 + i * (Math.PI / 2);
        px(cx + Math.cos(a) * 13.8, cy + Math.sin(a) * 13.8, HUB[0]);
      }
      // Recessed center metallic spool hub cap with screw slot
      oval(cx, cy, 5.2, 5.2, (x, y, u, v) => {
        const l = -0.45 * u - 0.5 * v + 0.65;
        return HUB[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
      // Rotating screw slot across hub face
      seg(cx + Math.cos(spin) * 3.2, cy + Math.sin(spin) * 3.2, cx - Math.cos(spin) * 3.2, cy - Math.sin(spin) * 3.2, K, 1);
      // Crisp top-left drum gleam
      for (let s = -2; s <= 2; s++) {
        const a = -2.35 + s * 0.08;
        px(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, W);
      }
    }, K);

    // 4. Red rubberized guide nozzle grommet on right side of reel
    part(() => {
      poly([[40, 31], [46, 32], [46, 37], [40, 38]], (x, y) => y < 34 ? RED[3] : y < 36 ? RED[2] : RED[0]);
    }, K);

    // 5. Sleek thin vibrant red fencing cord extending cleanly rightward!
    const plugX = 48 + ext;
    const sag = Math.max(0, 1.1 - ext * 0.11);
    for (let x = 45; x <= Math.round(plugX); x++) {
      const u = (x - 45) / Math.max(1, plugX - 45);
      const y = Math.round(34.5 + Math.sin(u * Math.PI) * sag);
      px(x, y - 1, K);
      px(x, y, RED[3]);
      px(x, y + 1, K);
    }

    // 6. Rubberized fencing body-wire connector boot + crisp slender silver plug prongs!
    part(() => {
      poly([[plugX, 32], [plugX + 5.5, 31.5], [plugX + 5.5, 37.5], [plugX, 37]], (x, y) => y < 33 ? BOOT[2] : y < 36 ? BOOT[1] : BOOT[0]);
      for (let y = 32; y <= 37; y++) px(plugX + 1, y, RED[2]);
    }, K);
    // Clean un-bloated slender metallic plug prongs extending right!
    for (let x = Math.round(plugX + 6); x <= Math.round(plugX + 8); x++) {
      px(x, 32, K); px(x, 33, x === Math.round(plugX + 6) ? W : HUB[2]); px(x, 34, K);
      px(x, 35, K); px(x, 36, HUB[2]); px(x, 37, K);
    }

    // 7. Crisp speed motion lines during snappy zip-retraction!
    if (retractStreak) {
      seg(plugX - 3, 29, plugX + 2, 29, W, 1);
      seg(plugX - 5, 40, plugX + 1, 40, CASE[3], 1);
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fencing_piste_reel_16bit;
},
function(){
const brass_rivet_assortment_16bit = (() => {
  // 真鍮の丸頭リベット小粒セット　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#2b150c");
  const W = c32("#ffffff");
  const BRASS = [c32("#59280b"), c32("#994d12"), c32("#d18219"), c32("#f2b82e"), c32("#ffdf5e"), c32("#fff6bd")];
  const SHD = c32("#8f9cb5");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d2) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function drawDomeRivet(cx, cy, rx, ry, shineBoost) {
    oval(cx + 0.5, cy + ry * 0.45 + 2.2, rx * 0.96, ry * 0.44, SHD);
    part(() => {
      // Crisp wider base flange skirt
      oval(cx, cy + ry * 0.42, rx + 0.8, ry * 0.48, (x, y, u, v) => BRASS[v < -0.1 ? 3 : 0]);
      // Rounded gleaming hemispherical brass dome!
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry * 0.48); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const u = (x - cx) / rx;
          const v = (y - (cy + ry * 0.28)) / (ry * 1.28);
          const d2 = u * u + v * v;
          if (d2 <= 1 && v <= 0.14) {
            const z = Math.sqrt(Math.max(0, 1 - d2));
            const l = -0.45 * u - 0.58 * v + 0.68 * z + shineBoost * 0.28;
            let idx = Math.max(0, Math.min(5, Math.floor(l * 6)));
            // Bright reflected warm gold lower rim!
            if (v > -0.12 && d2 > 0.58 && u > -0.2) idx = Math.max(idx, 2);
            px(x, y, BRASS[idx]);
          }
        }
      }
      // Crisp gleaming specular oval dot
      px(cx - rx * 0.34, cy - ry * 0.4, W);
      if (rx >= 6.5) {
        px(cx - rx * 0.34 + 1, cy - ry * 0.4, BRASS[5]);
        px(cx - rx * 0.34, cy - ry * 0.4 + 1, BRASS[5]);
      }
    }, K);
  }
  function drawWasher(cx, cy, rxOut, ryOut, rxIn, ryIn) {
    oval(cx + 0.5, cy + 2.2, rxOut, ryOut * 0.92, SHD);
    part(() => {
      // Bottom thickness ring
      for (let y = Math.floor(cy - ryOut); y <= Math.ceil(cy + ryOut + 2); y++) {
        for (let x = Math.floor(cx - rxOut); x <= Math.ceil(cx + rxOut); x++) {
          const dOut = (x - cx) * (x - cx) / (rxOut * rxOut) + (y - (cy + 1.5)) * (y - (cy + 1.5)) / (ryOut * ryOut);
          const dIn = (x - cx) * (x - cx) / (rxIn * rxIn) + (y - (cy + 1.5)) * (y - (cy + 1.5)) / (ryIn * ryIn);
          if (dOut <= 1 && dIn >= 1) px(x, y, BRASS[x < cx ? 1 : 0]);
        }
      }
      // Glossy top flat brass washer annulus with super crisp hole!
      for (let y = Math.floor(cy - ryOut); y <= Math.ceil(cy + ryOut); y++) {
        for (let x = Math.floor(cx - rxOut); x <= Math.ceil(cx + rxOut); x++) {
          const dOut = (x - cx) * (x - cx) / (rxOut * rxOut) + (y - cy) * (y - cy) / (ryOut * ryOut);
          const dIn = (x - cx) * (x - cx) / (rxIn * rxIn) + (y - cy) * (y - cy) / (ryIn * ryIn);
          if (dOut <= 1 && dIn >= 1) {
            const u = (x - cx) / rxOut, v = (y - cy) / ryOut;
            const lit = 0.68 - u * 0.32 - v * 0.28;
            px(x, y, BRASS[Math.max(1, Math.min(5, Math.floor(lit * 6)))]);
          }
        }
      }
      px(cx - rxOut * 0.58, cy - ryOut * 0.38, W);
    }, K);
  }
  function star(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? BRASS[5] : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function scene(f) {
    main.fill(0);
    // Clean, well-spaced balanced showcase of 5 rivets (L->R sequential glint!) + 2 crisp washers!
    const rivets = [
      { x: 14, y: 26, rx: 5.5, ry: 4.5, sx: 12, sy: 22 }, // 0: small-med left
      { x: 21, y: 45, rx: 6.8, ry: 5.6, sx: 18.5, sy: 40 }, // 1: medium front-left
      { x: 34, y: 26, rx: 10.6, ry: 8.6, sx: 30, sy: 18 }, // 2: LARGE HERO center dome!
      { x: 47, y: 45, rx: 5.4, ry: 4.4, sx: 45, sy: 41 }, // 3: small front-right
      { x: 54, y: 27, rx: 7.0, ry: 5.8, sx: 51.5, sy: 22 } // 4: medium right
    ];
    const wavePos = (f / F) * 6.0 - 0.5;
    const boosts = rivets.map((r, i) => Math.max(0, 1 - Math.abs(wavePos - i) * 1.15));

    // Back row rivets (0, 2, 4)
    drawDomeRivet(rivets[0].x, rivets[0].y, rivets[0].rx, rivets[0].ry, boosts[0]);
    drawDomeRivet(rivets[2].x, rivets[2].y, rivets[2].rx, rivets[2].ry, boosts[2]);
    drawDomeRivet(rivets[4].x, rivets[4].y, rivets[4].rx, rivets[4].ry, boosts[4]);

    // Two super crisp brass washer rings centered neatly between foreground rivets!
    drawWasher(34, 49, 6.8, 3.8, 2.7, 1.4);
    drawWasher(48, 36, 4.9, 2.8, 2.0, 1.0);

    // Foreground rivets (1, 3)
    drawDomeRivet(rivets[1].x, rivets[1].y, rivets[1].rx, rivets[1].ry, boosts[1]);
    drawDomeRivet(rivets[3].x, rivets[3].y, rivets[3].rx, rivets[3].ry, boosts[3]);

    // Sharp crisp white 4-point star glint flashing sequentially left -> right across all 5 domes!
    for (let i = 0; i < rivets.length; i++) {
      const b = boosts[i];
      if (b > 0.28) {
        const rad = b > 0.72 ? (i === 2 ? 4 : 3) : b > 0.48 ? 2 : 1;
        star(rivets[i].sx, rivets[i].sy, rad);
      }
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_rivet_assortment_16bit;
},
function(){
const wooden_bowling_mini_16bit = (() => {
  // 卓上ミニ木製ボウリング盤　12fps・48コマ
  const N = 68;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const K = c32("#2a1714");
  const W = c32("#ffffff");
  const OAK = [c32("#5c331b"), c32("#8f542a"), c32("#bd793e"), c32("#e0a660"), c32("#f2cb8a")];
  const LANE = [c32("#99663a"), c32("#c9945d"), c32("#e8be82"), c32("#f7dfb0")];
  const PIN = [c32("#8f7e6c"), c32("#c9b9a3"), c32("#ede3d2"), c32("#fffaf0")];
  const RED = [c32("#8c1628"), c32("#d92b3b"), c32("#ff6969")];
  const BALL = [c32("#102963"), c32("#1d4ca6"), c32("#367de0"), c32("#7ec2ff"), W];
  const SPARK = c32("#ffe666");

  let cur = main;
  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    cur[y * N + x] = col;
  }
  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    temp.fill(0);
    cur = temp;
    fn();
    cur = main;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!temp[i] && edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function drawPin(bx, by, tilt, liftY, scale = 1.0) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function rpt(lx, ly) {
      return [bx + (lx * ca - ly * sa) * scale, by - liftY + (lx * sa + ly * ca) * scale];
    }
    part(() => {
      // Plump classic wooden bowling pin silhouette (height 16px local, base y=0)
      for (let ly = -16; ly <= 0; ly += 0.65) {
        let hw = 2.6;
        if (ly > -5) hw = 3.2 - ((ly + 5) / 5) * 0.6; // plump belly
        else if (ly > -9) hw = 2.9 - ((-5 - ly) / 4) * 1.4; // tapered waist to neck
        else if (ly > -12) hw = 1.5; // crisp narrow neck
        else if (ly > -15) hw = 2.2 - Math.abs(ly + 13.5) * 0.35; // cute rounded head
        else hw = 1.4;

        for (let lx = -hw; lx <= hw; lx += 0.65) {
          const p = rpt(lx, ly);
          const u = lx / Math.max(0.5, hw);
          let col;
          // Vivid crimson stripe band around pin neck!
          if (ly >= -11.4 && ly <= -9.8) col = RED[u < -0.2 ? 2 : u < 0.45 ? 1 : 0];
          else col = PIN[u < -0.35 ? 3 : u < 0.2 ? 2 : u < 0.65 ? 1 : 0];
          px(p[0], p[1], col);
        }
      }
    }, K);
  }
  function star(x, y, r) {
    if (r < 1) return;
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? SPARK : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function scene(f) {
    main.fill(0);

    // Ball roll & pin hit + playful upright spring-back loop (48 frames)!
    let ballX = 14, ballY = 47, ballScale = 1.0, showImpact = false;
    let knock = 0, bounce = 0;

    if (f < 14) {
      // Smooth acceleration rolling down the lane toward the 6 wooden pins!
      const u = f / 14;
      const e = u * u * 0.8 + u * 0.2;
      ballX = 14 + e * 22;
      ballY = 47 - e * 10;
      ballScale = 1.05 - e * 0.14;
    } else if (f < 25) {
      // Impact! Pins scatter/tilt cheerfully outward & ball bounces gently forward-left!
      const u = (f - 14) / 11;
      if (f <= 18) showImpact = true;
      knock = Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5);
      ballX = 36 + u * 4 - Math.sin(u * Math.PI) * 3;
      ballY = 37 - u * 2;
      ballScale = 0.91;
    } else if (f < 36) {
      // Pins playfully spring right back upright with energetic overshoot!
      const u = (f - 25) / 11;
      knock = (1 - u) * Math.cos(u * Math.PI * 1.6);
      bounce = Math.sin(u * Math.PI) * 3.8;
      // Ball glides gently back down the outer lane edge to starting position
      ballX = 40 - u * 26;
      ballY = 35 + u * 12;
      ballScale = 0.91 + u * 0.14;
    } else {
      // Short calm ready stance anticipating next roll!
      const u = (f - 36) / 12;
      ballX = 14;
      ballY = 47 - Math.sin(u * Math.PI * 2) * 0.4;
      ballScale = 1.05;
      knock = 0;
    }

    // 1. Sleek honey-oak miniature wooden tabletop bowling lane board!
    part(() => {
      // Thick bottom wood slab side wall
      poly([[7, 48], [32, 60], [60, 41], [60, 46], [32, 64], [7, 52]], (x, y) => x < 32 ? OAK[2] : OAK[0]);
      // Main flat maple/birch lane playing surface!
      poly([[7, 47], [32, 59], [59, 40], [34, 29]], (x, y) => {
        // Longitudinal wooden lane planks running toward pin deck!
        const strip = Math.floor((x * 0.65 - y * 0.85) / 2.2) & 1;
        // Crisp red foul line stripe across near foreground!
        const foul = (x - y * 1.38);
        if (Math.abs(x - 24 + (y - 47) * 0.72) < 0.75) return RED[1];
        return LANE[strip ? 3 : 2];
      });
      // Raised oak side gutter rails framing both sides of the alley!
      poly([[7, 44], [32, 56], [32, 59], [7, 47]], OAK[3]);
      poly([[32, 56], [59, 37], [59, 40], [32, 59]], OAK[1]);
      // Curved raised wooden pin-deck backstop bumper wall!
      poly([[34, 24], [59, 36], [59, 40], [34, 28]], (x, y) => y < 29 || x < 42 ? OAK[3] : OAK[1]);
      // Top bevel highlight edge on far bumper rail
      poly([[34, 24], [37, 22], [61, 34], [59, 36]], OAK[4]);
    }, K);

    // 2. Subtle wood grain arrow lane-guide marks!
    px(26, 45, OAK[1]); px(29, 43, OAK[1]); px(32, 41, OAK[1]);

    // 3. Six clearly separated cute white-birch bowling pins in a 3-2-1 triangle!
    const pins = [
      { x: 42, y: 30, t: -0.68, b: 0.7, sc: 0.85 },
      { x: 49, y: 33, t: 0.45, b: 0.6, sc: 0.86 },
      { x: 56, y: 36, t: 0.78, b: 0.9, sc: 0.86 },
      { x: 40, y: 35, t: -0.82, b: 1.0, sc: 0.92 },
      { x: 48, y: 39, t: 0.58, b: 0.85, sc: 0.92 },
      { x: 38, y: 41, t: -0.52, b: 1.15, sc: 0.98 }
    ];
    for (let i = 0; i < pins.length; i++) {
      const p = pins[i];
      const tilt = knock * p.t;
      const lift = Math.max(0, bounce * p.b + Math.abs(knock) * 1.4);
      // Soft pin shadow ellipse
      oval(p.x, p.y, 2.5, 1.0, LANE[0]);
      drawPin(p.x, p.y, tilt, lift, p.sc);
    }

    // 4. Glossy royal-blue wooden bowling ball rolling smoothly along the lane!
    oval(ballX, ballY + 2.5, 4.4 * ballScale, 1.8 * ballScale, LANE[0]);
    part(() => {
      const r = 4.9 * ballScale;
      oval(ballX, ballY, r, r, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
        const l = -0.45 * u - 0.58 * v + 0.65 * z;
        return BALL[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
      // Rolling finger holes!
      const ang = (ballX - 14) * 0.25;
      px(ballX + Math.cos(ang) * 1.9, ballY + Math.sin(ang) * 1.9, BALL[0]);
      px(ballX + Math.cos(ang + 0.9) * 2.1, ballY + Math.sin(ang + 0.9) * 2.1, BALL[0]);
      // Crisp glossy white specular dot!
      px(ballX - r * 0.35, ballY - r * 0.35, W);
    }, K);

    // 5. Crisp energetic impact burst star & speed lines!
    if (showImpact) {
      star(37, 34, f === 15 || f === 16 ? 4 : 2);
      star(45, 25, 2);
    } else if (f >= 4 && f <= 13) {
      px(ballX - 7, ballY + 1, W); px(ballX - 9, ballY + 2, BALL[3]);
      px(ballX - 6, ballY + 4, W);
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % F) + F) % F);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_bowling_mini_16bit;
},
function(){
const rainbow_prism_spark_fx_16bit = (() => {
  // 七色の菱形閃光が弾ける祝福光 12fps・48コマ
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
    K: rgb("#2d1f47"),
    W: rgb("#ffffff"),
    w1: rgb("#fff7d6"),
    w2: rgb("#d8f3ff"),
    w3: rgb("#f3dcff"),
    gl: rgb("#fffbe8"),
    // Rainbow diamond ramps: [outline, dark, mid, bright]
    rK: rgb("#631530"), rD: rgb("#b8254a"), rM: rgb("#ff4d6d"), rB: rgb("#ffb3c1"),
    oK: rgb("#632f10"), oD: rgb("#c45c16"), oM: rgb("#ff9924"), oB: rgb("#ffd98a"),
    yK: rgb("#5e470c"), yD: rgb("#c49014"), yM: rgb("#ffe13b"), yB: rgb("#fff8ad"),
    gK: rgb("#104d34"), gD: rgb("#1d945a"), gM: rgb("#42e385"), gB: rgb("#b8ffd0"),
    bK: rgb("#14336e"), bD: rgb("#2063c9"), bM: rgb("#47b2ff"), bB: rgb("#bde8ff"),
    vK: rgb("#3b1566"), vD: rgb("#7b30c9"), vM: rgb("#bd6bff"), vB: rgb("#e6c7ff"),
    tK: rgb("#104659"), tD: rgb("#1e8ca3"), tM: rgb("#4ae4eb"), tB: rgb("#c7fbff"),
    pK: rgb("#611752"), pD: rgb("#b82d94"), pM: rgb("#ff69d4"), pB: rgb("#ffc7ef"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function diamond(cx, cy, rx, ry, colK, colD, colM, colB) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (rx < 1 || ry < 1) return;
    part(() => {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        const t = Math.abs(dy) / ry;
        if (t > 1) continue;
        const w = (1 - t) * rx;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const dist = Math.abs(dx) / rx + t;
          if (dist > 1.02) continue;
          let c = colM;
          if (dx <= -0.2 && dy <= -0.2) c = colB;
          else if (dx >= 0.4 || dy >= 0.5) c = colD;
          if (Math.abs(dx) + Math.abs(dy) <= 0.6 && rx >= 2.2) c = C.W;
          px(cx + dx, cy + dy, c);
        }
      }
      if (rx >= 3 && ry >= 3) {
        px(cx - 1, cy - 1, C.W);
        px(cx, cy, C.W);
      } else if (rx >= 2) {
        px(cx, cy, C.W);
      }
    }, colK);
  }

  function tinyCross(cx, cy, r, c, edge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 0) return;
    part(() => {
      px(cx, cy, C.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : C.W;
        px(cx + k, cy, col); px(cx - k, cy, col);
        px(cx, cy + k, col); px(cx, cy - k, col);
      }
    }, edge);
  }

  function drawCenterStar(cx, cy, arm, fat, phase) {
    const tint = phase % 2 === 0 ? C.w2 : C.w1;
    part(() => {
      for (let y = -arm; y <= arm; y++) {
        for (let x = -arm; x <= arm; x++) {
          const ax = Math.abs(x), ay = Math.abs(y);
          // Four-pointed sleek star
          const s = (1 - ax / arm) * (1 - ay / arm);
          const core = ax + ay <= fat;
          const onH = ay <= Math.max(0, Math.floor((1 - ax / arm) * 3.1));
          const onV = ax <= Math.max(0, Math.floor((1 - ay / arm) * 3.1));
          const diag = ax === ay && ax <= 4 + (phase % 2);
          if (core || onH || onV || diag || s > 0.42) {
            let col = C.W;
            if (ax > arm - 4 || ay > arm - 4) col = tint;
            else if (diag && ax >= 2) col = C.w3;
            else if ((ax + ay >= fat && (x > 0 && y > 0)) || (ay === 2 && x > 3) || (ax === 2 && y > 3)) col = C.w2;
            px(cx + x, cy + y, col);
          }
        }
      }
      // Subtle warm top-left diagonal bevel & pure white core
      for (let k = -3; k <= 3; k++) {
        px(cx + k, cy, C.W);
        px(cx, cy + k, C.W);
      }
    }, C.K);
  }

  const GEMS = [
    // [angleDeg, baseR, ampR, rx, ry, phase, k, d, m, b]
    [-90, 18.5, 3.2, 3.4, 4.8, 0,  C.rK, C.rD, C.rM, C.rB],
    [-45, 19.0, 3.0, 3.2, 3.2, 6,  C.oK, C.oD, C.oM, C.oB],
    [  0, 18.5, 3.2, 4.8, 3.4, 12, C.yK, C.yD, C.yM, C.yB],
    [ 45, 19.0, 3.0, 3.2, 3.2, 18, C.gK, C.gD, C.gM, C.gB],
    [ 90, 18.5, 3.2, 3.4, 4.8, 24, C.tK, C.tD, C.tM, C.tB],
    [135, 19.0, 3.0, 3.2, 3.2, 30, C.bK, C.bD, C.bM, C.bB],
    [180, 18.5, 3.2, 4.8, 3.4, 36, C.vK, C.vD, C.vM, C.vB],
    [225, 19.0, 3.0, 3.2, 3.2, 42, C.pK, C.pD, C.pM, C.pB],
  ];

  const INNER = [
    [-67, 11.8, 0,  C.yK, C.yD, C.yM, C.yB],
    [-22, 11.8, 12, C.gK, C.gD, C.gM, C.gB],
    [ 22, 11.8, 24, C.bK, C.bD, C.bM, C.bB],
    [ 67, 11.8, 36, C.vK, C.vD, C.vM, C.vB],
    [112, 11.8, 6,  C.rK, C.rD, C.rM, C.rB],
    [157, 11.8, 18, C.oK, C.oD, C.oM, C.oB],
    [202, 11.8, 30, C.tK, C.tD, C.tM, C.tB],
    [247, 11.8, 42, C.pK, C.pD, C.pM, C.pB],
  ];

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const cx = 34, cy = 34;

    // Soft dashed outer blessing halo ring pixels for extra cohesion
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 + 22.5) * Math.PI / 180;
      const dist = 22.0 + Math.sin(t * 2 + i * 1.1) * 1.2;
      const blink = Math.sin(t * 3 + i * 1.57);
      if (blink > 0.15) {
        tinyCross(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, blink > 0.72 ? 2 : 1, i % 2 ? C.yM : C.bM, C.K);
      }
    }

    // Inner small alternating rainbow diamonds
    for (let i = 0; i < INNER.length; i++) {
      const [deg, r0, ph, k, d, m, b] = INNER[i];
      const w = Math.sin(((f + ph) % 48) / 48 * Math.PI * 4);
      const scale = 0.68 + 0.44 * (0.5 + 0.5 * w);
      const rad = r0 + 1.8 * w;
      const a = deg * Math.PI / 180;
      diamond(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 2.3 * scale, 2.3 * scale, k, d, m, b);
    }

    // Connecting sparkle trail dots behind main gems
    for (let i = 0; i < GEMS.length; i++) {
      const [deg, baseR, ampR, , , ph, k, , m] = GEMS[i];
      const p = ((f + ph) % 48) / 48;
      const wave = 0.5 + 0.5 * Math.sin(p * Math.PI * 4);
      const a = deg * Math.PI / 180;
      const rTrail = 11.5 + wave * 4.5;
      if (wave > 0.35) {
        const tx = Math.round(cx + Math.cos(a) * rTrail);
        const ty = Math.round(cy + Math.sin(a) * rTrail);
        part(() => px(tx, ty, m), k);
      }
    }

    // Outer primary 8 rainbow diamonds radiating & twinkling in alternating groups
    for (let i = 0; i < GEMS.length; i++) {
      const [deg, baseR, ampR, rx, ry, ph, k, d, m, b] = GEMS[i];
      const p = ((f + ph) % 48) / 48;
      const pulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 4);
      const a = deg * Math.PI / 180;
      const dist = baseR + (pulse - 0.5) * ampR * 1.1;
      const sc = 0.8 + 0.34 * pulse;
      diamond(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, rx * sc, ry * sc, k, d, m, b);
    }

    // Crisp pure-white central cross star with deep violet-ink outline
    const breath = Math.sin(t * 2);
    const arm = Math.round(11 + breath * 1.6);
    const fat = Math.round(5 + breath * 0.6);
    drawCenterStar(cx, cy, arm, fat, Math.floor(f / 6));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainbow_prism_spark_fx_16bit;
},
function(){
const smart_plant_soil_probe_16bit = (() => {
  // 土に挿す二本針の水分センサー 12fps・48コマ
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
    K: rgb("#20263a"),
    // White ceramic sensor head ramp (cool shadow -> pure highlight)
    w0: rgb("#899cb8"), w1: rgb("#b8cadf"), w2: rgb("#dce8f5"), w3: rgb("#f2f7fc"), w4: rgb("#ffffff"),
    // Mint collar accent (garden feel)
    m0: rgb("#1f6359"), m1: rgb("#369e85"), m2: rgb("#63d4af"), m3: rgb("#b8f5dc"),
    // Dark faceplate screen
    s0: rgb("#132036"), s1: rgb("#1e3152"), s2: rgb("#2e4a73"), s3: rgb("#496b99"),
    // Silver dual probes
    p0: rgb("#3e4c66"), p1: rgb("#6c7e9c"), p2: rgb("#a6b8d1"), p3: rgb("#dce6f2"), p4: rgb("#ffffff"),
    // Rubber sleeve
    g0: rgb("#2c3448"), g1: rgb("#4d5975"), g2: rgb("#7482a1"),
    // Glowing blue drop LED ramp
    d0: rgb("#174f8a"), d1: rgb("#2483db"), d2: rgb("#4cc4ff"), d3: rgb("#a8ebff"), d4: rgb("#ffffff"),
    // Soil dust crumb ticks at bottom tip? Tiny dark soil accent ring not needed unless subtle
    r0: rgb("#2e7d32"), r1: rgb("#59b846"), r2: rgb("#a4e66e"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, d, x, y) : fn);
      }
    }
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawProbe(pxCenter, topY, botY) {
    part(() => {
      // Tapered shaft
      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / (botY - topY);
        const hw = t < 0.72 ? 2.6 : 2.6 * (1 - (t - 0.72) / 0.30);
        const iHw = Math.max(0, Math.round(hw));
        for (let dx = -iHw; dx <= iHw; dx++) {
          let c = C.p2;
          if (dx === -iHw && iHw >= 1) c = C.p1;
          if (dx === -1) c = C.p3;
          if (dx === 0 && y < botY - 5 && y % 2 === 0) c = C.p4;
          if (dx === 1) c = C.p1;
          if (dx >= 2) c = C.p0;
          if (t > 0.78 && dx <= 0) c = C.p3;
          px(pxCenter + dx, y, c);
        }
      }
      // Subtle brass/gold contact depth ticks on silver shaft
      for (const ty of [topY + 6, topY + 11, topY + 16]) {
        px(pxCenter + 2, ty, C.p0);
        px(pxCenter + 1, ty, C.p0);
      }
      // Rubber mounting collar
      rect(pxCenter - 4, topY - 2, 9, 4, C.g1);
      rect(pxCenter - 3, topY - 2, 4, 2, C.g2);
      rect(pxCenter + 2, topY - 1, 3, 3, C.g0);
    }, C.K);
  }

  function drawDrop(cx, cy, level) {
    // Crisp glowing water droplet inside dark faceplate screen
    const pal = level > 0.75 ? [C.d2, C.d3, C.d4] : level > 0.4 ? [C.d1, C.d2, C.d3] : [C.d0, C.d1, C.d2];
    for (let dy = -6; dy <= 5; dy++) {
      const half = dy <= 0 ? (dy + 6) * 0.72 : Math.sqrt(Math.max(0, 1 - (dy - 0.5) * (dy - 0.5) / 22)) * 4.5;
      const w = Math.floor(half);
      for (let dx = -w; dx <= w; dx++) {
        let c = pal[0];
        if (dy < 3 && dx <= 1) c = pal[1];
        if (dx === -2 && dy >= 0 && dy <= 2) c = pal[2];
        if (dx === -1 && dy === 1) c = C.d4;
        px(cx + dx, cy + dy, c);
      }
    }
    // Single bright glint when pulse peaks
    if (level > 0.65) {
      px(cx - 1, cy + 0, C.d4);
      px(cx, cy - 3, pal[2]);
    }
  }

  function drawSignalArc(cx, cy, r, col, edge) {
    part(() => {
      for (let a = -0.95; a <= 0.15; a += 0.06) {
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        px(x, y, col);
      }
    }, edge);
  }

  function scene(f) {
    const t = f / 48 * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    const cx = 33, headY = 23;

    // Two silver probes descending from the round sensor head
    drawProbe(cx - 8, 38, 58);
    drawProbe(cx + 8, 38, 58);

    // Subtle soft neck bridge linking head to dual probe collars
    part(() => {
      rect(cx - 12, 34, 25, 5, C.m1);
      rect(cx - 11, 34, 15, 2, C.m2);
      rect(cx - 8, 34, 6, 1, C.m3);
      rect(cx + 6, 35, 6, 4, C.m0);
    }, C.K);

    // Big cute rounded-white ceramic smart head
    part(() => {
      const ramp = [C.w0, C.w1, C.w2, C.w3, C.w4];
      oval(cx, headY, 17.5, 14.5, (u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = 0.25 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        return ramp[Math.max(0, Math.min(4, Math.floor(l * 4.5)))];
      });
      // Outer crisp glossy mint bezel trim ring
      oval(cx, headY, 13.0, 10.6, (u, v, d) => {
        if (d > 0.78) return u + v < 0 ? C.m2 : C.m0;
        return null;
      });
      // Subtle top-left ceramic specular arc
      px(cx - 11, headY - 8, C.w4); px(cx - 10, headY - 9, C.w4);
      px(cx - 9, headY - 10, C.w4); px(cx - 8, headY - 10, C.w4);
      px(cx - 12, headY - 6, C.w4);
      // Small side grip ridges for ergonomic outdoor sensor feel
      px(cx - 16, headY - 1, C.w1); px(cx - 16, headY + 1, C.w0); px(cx - 16, headY + 3, C.w0);
      px(cx + 16, headY - 1, C.w0); px(cx + 16, headY + 1, C.w0); px(cx + 16, headY + 3, C.w0);
    }, C.K);

    // Recessed glossy dark sensor screen
    part(() => {
      oval(cx, headY, 11.2, 8.8, (u, v, d) => {
        if (v < -0.68 && u < 0.25) return C.s3;
        if (d > 0.76) return v > 0.1 ? C.s2 : C.s0;
        return C.s1;
      });
      // Subtle glass diagonal glare strip across screen
      px(cx - 7, headY - 5, C.s3); px(cx - 6, headY - 6, C.s3);
      px(cx - 8, headY - 4, C.s2);
      // Tiny glowing pixel aura inside screen when lamp pulses brightly
      if (pulse > 0.45) {
        oval(cx, headY, 6.2 + pulse * 1.4, 5.8 + pulse * 0.8, (u, v, d) => {
          return d > 0.45 ? C.d0 : null;
        });
      }
      // Center water-droplet LED lamp smoothly breathing
      drawDrop(cx, headY - 1, pulse);
      // Tiny 3-bar moisture level ticks underneath drop inside display
      for (let i = 0; i < 3; i++) {
        const lit = pulse > 0.2 + i * 0.22;
        rect(cx - 5 + i * 4, headY + 5, 2, 1, lit ? (i === 2 ? C.d3 : C.d2) : C.s2);
      }
    }, C.K);

    // Gentle blinking wireless notification arcs at top-right!
    const sigPhase = (f % 24) / 24;
    if (sigPhase < 0.72) {
      drawSignalArc(cx + 11, headY - 10, 7, C.d2, C.K);
    }
    if (sigPhase > 0.20 && sigPhase < 0.88) {
      drawSignalArc(cx + 11, headY - 10, 11, C.d3, C.K);
    }
    // Tiny top-left twinkle glint on ceramic casing
    const tw = Math.sin(t * 2 + 1.0);
    if (tw > 0.6) {
      const gx = cx - 14, gy = headY - 11;
      part(() => {
        px(gx, gy, C.d4);
        if (tw > 0.82) {
          px(gx - 1, gy, C.d3); px(gx + 1, gy, C.d3);
          px(gx, gy - 1, C.d3); px(gx, gy + 1, C.d3);
        }
      }, C.K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_plant_soil_probe_16bit;
},
function(){
const desktop_paper_spike_16bit = (() => {
  // 伝票を刺す真鍮の伝票差し 12fps・48コマ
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
    K: rgb("#291a16"),
    // Rich antique brass weighted base ramp
    b0: rgb("#4f2c12"), b1: rgb("#8a521e"), b2: rgb("#c9882c"), b3: rgb("#f2c852"), b4: rgb("#fff3ad"),
    // Steel needle ramp
    s0: rgb("#3b4459"), s1: rgb("#6d7a94"), s2: rgb("#aebcd4"), s3: rgb("#e6eef7"), s4: rgb("#ffffff"),
    // Receipt paper ramps (warm cream + subtle blue-gray underside)
    p0: rgb("#b8ad9f"), p1: rgb("#d9cfc1"), p2: rgb("#f0e9dd"), p3: rgb("#faf6ee"), p4: rgb("#ffffff"),
    // Printed ink details on receipts
    iR: rgb("#d44656"), iB: rgb("#4c74a8"), iG: rgb("#5b6170"), iY: rgb("#ffcf4d"),
    // Tiny shadow hole around skewer
    sh: rgb("#54463c"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, d, x, y) : fn);
      }
    }
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawReceipt(cx, cy, rotDeg, shade, accentCol, skewered) {
    const a = rotDeg * Math.PI / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    const hw = 18.5, hh = 6.2;
    const tr = (lx, ly) => [cx + lx * ca - ly * sa * 1.15, cy + lx * sa * 0.42 + ly * ca];
    const pts = [tr(-hw, -hh), tr(hw, -hh), tr(hw, hh), tr(-hw, hh)];
    part(() => {
      poly(pts, (x, y) => {
        // Gentle gradient from top-left bright cream to bottom-right warm shade
        const dx = x - cx, dy = y - cy;
        if (dy > 2.5) return shade === 0 ? C.p1 : C.p0;
        if (dx < -4 && dy < 0) return C.p4;
        return shade === 0 ? C.p3 : C.p2;
      });
      // Printed receipt ledger lines + tiny header accent
      for (let k = -2; k <= 2; k += 2) {
        const p0 = tr(-13, k * 1.5), p1 = tr(k === 0 ? 7 : 11, k * 1.5);
        const steps = 14;
        for (let i = 0; i <= steps; i++) {
          const lx = p0[0] + (p1[0] - p0[0]) * i / steps;
          const ly = p0[1] + (p1[1] - p0[1]) * i / steps;
          if (i % 5 !== 4) px(lx, ly, k === -2 ? accentCol : C.iG);
        }
      }
      // Red/blue total stamp dot at lower-right corner
      const st = tr(12, 2.5);
      px(st[0], st[1], accentCol);
      px(st[0] + 1, st[1], accentCol);
      if (skewered) {
        // Tiny dark puncture hole right at spike intersection
        px(34, Math.round(cy), C.sh);
        px(33, Math.round(cy), C.p0);
        px(35, Math.round(cy), C.p0);
      }
    }, C.K);
  }

  function drawNeedle(fromY, toY) {
    part(() => {
      for (let y = toY; y <= fromY; y++) {
        if (y <= toY + 2) { px(34, y, C.s4); continue; }
        px(34, y, y % 4 === 0 ? C.s4 : C.s3);
        if (y >= toY + 10) px(35, y, C.s1);
      }
    }, C.K);
  }

  function scene(f) {
    // 48-frame cycle:
    // 0..24: 4th sheet floats gently down from top (y=12 -> y=34) with playful side sway & tilt
    // 24..30: lands with crisp micro-bounce + sparkle on needle puncture
    // 30..47: stack settles subtly downward by 1 step so frame 47 matches frame 0 seamlessly!
    const fallT = f < 26 ? f / 26 : 1;
    const easeFall = 1 - Math.pow(1 - fallT, 2.2);
    const settleT = f >= 26 ? (f - 26) / 22 : 0;
    const smoothSettle = settleT * settleT * (3 - 2 * settleT);
    const bump = (f >= 25 && f <= 30) ? Math.sin((f - 25) / 5 * Math.PI) * 1.4 : 0;

    // 1. Thick domed circular brass weighted base at bottom
    part(() => {
      const ramp = [C.b0, C.b1, C.b2, C.b3, C.b4];
      // Lower skirt cylinder rim
      oval(34, 56, 22, 6.2, (u, v, d) => {
        if (v < 0) return C.b1;
        return u < -0.3 ? C.b2 : u < 0.25 ? C.b1 : C.b0;
      });
      // Beveled side ring
      for (let y = 51; y <= 55; y++) {
        const w = 22 - (55 - y) * 0.4;
        for (let x = Math.round(34 - w); x <= Math.round(34 + w); x++) {
          const u = (x - 34) / w;
          px(x, y, u < -0.45 ? C.b3 : u < 0.05 ? C.b2 : u < 0.55 ? C.b1 : C.b0);
        }
      }
      // Top glossy convex brass dome
      oval(34, 51, 20.8, 5.4, (u, v, d) => {
        const l = 0.28 + 0.85 * Math.max(0, -0.55 * u - 0.55 * v + 0.6 * Math.sqrt(Math.max(0, 1 - d)));
        return ramp[Math.max(0, Math.min(4, Math.floor(l * 4.4)))];
      });
      // Rim highlight curve
      for (let x = 18; x <= 32; x++) px(x, 48 + Math.round(Math.abs(x - 24) * 0.14), C.b4);
    }, C.K);

    // Turned brass ferrule collar around needle base
    part(() => {
      oval(34, 48.5, 6.2, 2.5, (u, v) => u < -0.2 ? C.b3 : u < 0.35 ? C.b2 : C.b0);
      for (let y = 45; y <= 48; y++) {
        for (let x = 31; x <= 37; x++) px(x, y, x <= 32 ? C.b4 : x <= 34 ? C.b3 : x === 35 ? C.b1 : C.b0);
      }
    }, C.K);

    // Needle behind receipts inside bottom zone
    drawNeedle(44, 9);

    // 3 skewered receipts gently descending by 1 slot thickness during settleT so loop stays seamless!
    const dy = smoothSettle * 3.8 + bump * 0.35;
    drawReceipt(33.5, 43.2 + Math.min(1.6, dy * 0.42), -6, 1, C.iB, true);
    drawReceipt(35.0, 39.2 + dy * 0.72, 11, 1, C.iR, true);
    drawReceipt(33.2, 35.0 + dy * 1.0, -10, 0, C.iB, true);

    // Re-draw exposed upper portion of the steel needle above the top skewered sheet
    const topSheetY = Math.round(35.0 + dy * 1.0);
    drawNeedle(topSheetY - 1, 9);

    // 4th falling sheet drifting smoothly down from above the needle tip!
    if (f < 26) {
      const sway = Math.sin(fallT * Math.PI * 2.5) * (1 - fallT * 0.85) * 4.5;
      const tilt = -10 + Math.cos(fallT * Math.PI * 2.5) * (1 - fallT * 0.7) * 14;
      const fy = 12.5 + easeFall * 19.2;
      const skewered = fy >= 15;
      drawReceipt(34 + sway * (1 - easeFall * 0.6), fy, tilt, 0, C.iR, skewered);
      // Draw upper needle poking back through once pierced!
      if (skewered && fy > 15) {
        drawNeedle(Math.round(fy) - 1, 9);
      }
    } else {
      // Newly skewered sheet glides down its final few px onto top of stack
      const fy = 31.7 + smoothSettle * 3.3 + bump * 0.45;
      const tilt = -10;
      drawReceipt(33.2 + (1 - smoothSettle) * 0.8, fy, tilt, 0, C.iR, true);
      drawNeedle(Math.round(fy) - 1, 9);
    }

    // Crisp playful spark when the falling sheet lands/punctures!
    if (f >= 24 && f <= 31) {
      const r = f < 28 ? f - 24 : 31 - f;
      part(() => {
        px(49, 28, C.p4);
        if (r >= 1) {
          px(48, 28, C.iY); px(50, 28, C.iY);
          px(49, 27, C.iY); px(49, 29, C.iY);
        }
        px(20, 31, C.p4);
      }, C.K);
    }
    // Gentle glint on needle tip
    if (f % 24 < 6) {
      part(() => {
        px(34, 8, C.s4);
        px(33, 9, C.s4);
        px(35, 9, C.s4);
      }, C.K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desktop_paper_spike_16bit;
},
function(){
const town_bell_fire_post_16bit = (() => {
  // 軒下の小さな半鐘付き通報柱 12fps・48コマ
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
    K: rgb("#221720"),
    // Vermilion red wooden mini-roof
    r0: rgb("#57131a"), r1: rgb("#942424"), r2: rgb("#cf4130"), r3: rgb("#f0714d"), r4: rgb("#ffa67d"),
    // Dark weathered timber post
    w0: rgb("#361d14"), w1: rgb("#5c331e"), w2: rgb("#8a522e"), w3: rgb("#ba7a49"),
    // Stone base plinth
    st0: rgb("#393d4d"), st1: rgb("#636c82"), st2: rgb("#949eb5"), st3: rgb("#c9d2e3"),
    // Black cast-iron half-bell (hanshou)
    i0: rgb("#161724"), i1: rgb("#282c3d"), i2: rgb("#444c66"), i3: rgb("#707d9c"), i4: rgb("#b8c8e0"),
    // Warm cedar wooden mallet
    m0: rgb("#592b12"), m1: rgb("#995121"), m2: rgb("#d18138"), m3: rgb("#f5ba69"),
    // Golden ridge trim & sound waves
    g0: rgb("#73410b"), g1: rgb("#c28019"), g2: rgb("#ffd94a"), g3: rgb("#fff7bd"),
    // Red alarm box on post
    a0: rgb("#6b1020"), a1: rgb("#c92838"), a2: rgb("#ff6670"), wh: rgb("#ffffff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }

  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawBell(pivotX, pivotY, angle) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const put = (lx, ly, c) => px(pivotX + lx * ca - ly * sa, pivotY + lx * sa + ly * ca, c);
    part(() => {
      // Short iron suspension hook
      put(0, 1, C.i2); put(0, 2, C.i3); put(0, 3, C.i1);
      put(-1, 4, C.i2); put(0, 4, C.i3); put(1, 4, C.i1);
      // Bell dome & gently flaring skirt
      for (let ly = 5; ly <= 22; ly++) {
        const t = (ly - 5) / 17;
        const hw = ly <= 8 ? 3.5 + (ly - 5) * 1.4 : 7.0 + Math.pow(t, 1.8) * 3.8;
        const iHw = Math.round(hw);
        for (let lx = -iHw; lx <= iHw; lx++) {
          const u = lx / (iHw || 1);
          let c = C.i2;
          if (u < -0.5) c = C.i3;
          else if (u < -0.15) c = ly === 11 || ly === 17 ? C.i4 : C.i3;
          else if (u > 0.45) c = C.i0;
          else if (u > 0.12) c = C.i1;
          // Raised cast iron horizontal bands
          if (ly === 10 || ly === 16 || ly === 20) {
            c = u < 0 ? C.i3 : C.i0;
          }
          // Vertical seam & rivet pips on collar
          if (ly === 8 && (lx === -4 || lx === 0 || lx === 4)) c = C.g2;
          // Bright upper-left metal sheen
          if (u > -0.65 && u < -0.28 && ly >= 7 && ly <= 18) c = ly % 3 === 0 ? C.i4 : C.i3;
          put(lx, ly, c);
        }
      }
      // Dark interior bell mouth lip
      for (let lx = -8; lx <= 8; lx++) put(lx, 22, lx < -2 ? C.i1 : C.i0);
      // Bottom rim gold highlight catch
      put(-7, 21, C.i4); put(-6, 21, C.i4);
    }, C.K);
  }

  function drawMallet(pivotX, pivotY, swingAngle) {
    // swingAngle: 0 = resting away right, negative = hitting bell left
    const hx = pivotX + Math.sin(swingAngle) * 14;
    const hy = pivotY + Math.cos(swingAngle) * 14;
    part(() => {
      // Wooden handle rod
      seg(pivotX, pivotY, hx, hy, C.m1, 2);
      seg(pivotX - 0.5, pivotY, hx - 0.5, hy, C.m2, 1);
      // Rounded sturdy wooden mallet head oriented perpendicular to handle
      const nx = Math.cos(swingAngle), ny = -Math.sin(swingAngle);
      for (let t = -5; t <= 5; t++) {
        for (let w = -2.5; w <= 2.5; w++) {
          if (Math.abs(t) === 5 && Math.abs(w) > 1.5) continue;
          const x = hx + nx * t + Math.sin(swingAngle) * w;
          const y = hy + ny * t + Math.cos(swingAngle) * w;
          let c = C.m2;
          if (t < -2) c = C.m3;
          else if (t > 2) c = C.m0;
          else if (w > 0.5) c = C.m1;
          px(x, y, c);
        }
      }
      // Small brass band collar around handle-head joint
      px(hx, hy, C.g2);
    }, C.K);
  }

  function drawWaveArc(cx, cy, r, col, edge) {
    part(() => {
      for (let a = -0.82; a <= 0.72; a += 0.08) {
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, col);
      }
    }, edge);
  }

  function scene(f) {
    // Strike timing: 0..14 pull back, 14..18 swift tap, 18..47 bell rings & golden sound waves expand
    let malletAng = 0.62;
    let bellAng = 0;
    let waveAge = -1;
    if (f < 10) {
      malletAng = 0.62 + (f / 10) * 0.42;
    } else if (f < 16) {
      malletAng = 1.04 - ((f - 10) / 6) * 1.48; // strikes left!
    } else if (f < 26) {
      malletAng = -0.44 + ((f - 16) / 10) * 1.06;
    } else {
      malletAng = 0.62;
    }
    if (f >= 16) {
      const k = (f - 16) / 32;
      bellAng = Math.sin(k * Math.PI * 5) * (1 - k) * 0.24;
      waveAge = f - 16;
    }

    // 1. Stone mounting plinth at bottom left
    part(() => {
      rect(11, 55, 16, 6, C.st1);
      rect(11, 55, 15, 2, C.st2);
      rect(12, 55, 7, 1, C.st3);
      rect(22, 57, 5, 4, C.st0);
    }, C.K);

    // 2. Sturdy timber post & diagonal support strut
    part(() => {
      rect(15, 17, 8, 39, C.w1);
      rect(15, 17, 3, 39, C.w2);
      rect(15, 17, 1, 38, C.w3);
      rect(21, 17, 2, 39, C.w0);
      // Crossbeam supporting the bell
      rect(22, 20, 29, 5, C.w2);
      rect(22, 20, 29, 2, C.w3);
      rect(22, 23, 29, 2, C.w0);
      // Diagonal brace bracket
      seg(22, 33, 32, 24, C.w1, 3);
      seg(22, 32, 31, 24, C.w2, 1);
    }, C.K);

    // Cute tiny red town fire-alarm push box mounted on post
    part(() => {
      rect(12, 36, 13, 11, C.a1);
      rect(12, 36, 12, 2, C.a2);
      rect(22, 38, 3, 9, C.a0);
      rect(16, 39, 5, 5, C.wh);
      rect(17, 40, 3, 3, C.a1);
    }, C.K);

    // 3. Vermilion-red wooden mini gabled roof overhead
    part(() => {
      poly([[9, 21], [15, 14], [32, 8], [49, 14], [55, 21]], (x, y) => {
        if (y < 11) return C.g2;
        const stripe = Math.floor((x + y * 0.2) / 5) % 2;
        if (y >= 19) return C.r0;
        if (y < 14) return stripe ? C.r3 : C.r2;
        return stripe ? C.r2 : C.r1;
      });
      // Underside eave shadow trim
      rect(11, 20, 42, 2, C.r0);
      // Golden ridge cap & ornament finials
      rect(26, 7, 12, 3, C.g1);
      rect(27, 7, 10, 1, C.g3);
      rect(24, 6, 3, 4, C.g2); px(25, 6, C.g3);
      rect(37, 6, 3, 4, C.g2); px(38, 6, C.g3);
    }, C.K);

    // 4. Cast-iron half bell hanging underneath crossbeam
    drawBell(35, 23, bellAng);

    // 5. Pivoted wooden mallet next to bell (slightly lower & clear of crossbeam!)
    drawMallet(48, 25, malletAng);

    // 6. Contact spark right when mallet hits bell (f=15..19)
    if (f >= 15 && f <= 19) {
      part(() => {
        px(44, 37, C.wh);
        px(43, 36, C.g2); px(45, 36, C.g2);
        px(43, 38, C.g2); px(45, 38, C.g2);
      }, C.K);
    }

    // 7. Expanding golden sound wave arcs on right of bell
    if (waveAge >= 0 && waveAge < 22) {
      const r1 = 8 + waveAge * 0.6;
      if (r1 < 20) drawWaveArc(41, 38, r1, waveAge < 12 ? C.g3 : C.g2, C.g0);
    }
    if (waveAge >= 5 && waveAge < 27) {
      const r2 = 6 + (waveAge - 5) * 0.55;
      if (r2 < 18) drawWaveArc(41, 38, r2, C.g2, C.g0);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return town_bell_fire_post_16bit;
},
function(){
const gecko_sticky_toepad_16bit = (() => {
  // 細かな溝が並ぶヤモリの足裏 12fps・48コマ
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
    K: rgb("#1d2b24"),
    // Chartreuse-lime gecko skin ramp
    g0: rgb("#265934"), g1: rgb("#429442"), g2: rgb("#72c949"), g3: rgb("#b0f065"), g4: rgb("#e8ffa3"),
    // Sticky underside lamellae ridges (cool groove -> bright cream pad)
    l0: rgb("#89a69d"), l1: rgb("#b8d1c8"), l2: rgb("#e0f0e8"), l3: rgb("#f7fcf7"), l4: rgb("#ffffff"),
    // Subtle cyan contact-suction sheen
    cy: rgb("#9eeeff"), cw: rgb("#ffffff"),
    // Tiny cute orange-lime spot freckles
    sp: rgb("#c8f56c"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawToe(baseX, baseY, angleDeg, len, padW, press) {
    const a = angleDeg * Math.PI / 180;
    const dx = Math.sin(a), dy = -Math.cos(a); // 0 deg points straight up
    const nx = -dy, ny = dx;

    part(() => {
      const curLen = len * (0.86 + 0.14 * press);
      const curPadW = padW * (0.84 + 0.20 * press);
      // Sample along toe axis from palm joint to paddle tip
      const steps = Math.ceil(curLen * 2);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps; // 0 = base, 1 = tip
        const pxAxis = baseX + dx * (t * curLen);
        const pyAxis = baseY + dy * (t * curLen);
        // Spatula silhouette: slender stem widening into plump rounded paddle tip
        let halfW;
        if (t < 0.42) halfW = 3.2 - t * 0.4;
        else if (t < 0.85) halfW = 3.0 + Math.sin((t - 0.42) / 0.43 * Math.PI * 0.65) * (curPadW - 2.6);
        else halfW = (3.0 + (curPadW - 2.6) * Math.sin(0.65 * Math.PI)) * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.85) / 0.15, 2)));
        const iw = Math.round(halfW);
        for (let w = -iw; w <= iw; w++) {
          const x = pxAxis + nx * w;
          const y = pyAxis + ny * w;
          const u = w / (halfW || 1);
          // Sticky white lamellae ridges on the underside paddle!
          if (t >= 0.36 && Math.abs(w) <= halfW - 1.2 && t <= 0.92) {
            const groove = Math.floor(t * 14) % 2;
            let c;
            if (groove === 0) {
              c = press > 0.65 ? (Math.abs(u) < 0.45 ? C.l4 : C.l3) : C.l2;
            } else {
              c = Math.abs(u) > 0.55 ? C.l0 : C.l1;
            }
            // Subtle center seam crease down sticky pad
            if (Math.abs(w) <= 0.35 && groove === 1) c = C.l0;
            px(x, y, c);
          } else {
            // Lime-green fleshy toe rim
            let c = C.g2;
            if (u < -0.35) c = C.g3;
            if (u > 0.45) c = C.g0;
            if (t < 0.36 && Math.abs(w) < 1.2) c = C.l2;
            px(x, y, c);
          }
        }
      }
      // Subtle toe tip contact glint when fully stuck to glass
      if (press > 0.78) {
        const tx = baseX + dx * (curLen * 0.72);
        const ty = baseY + dy * (curLen * 0.72);
        px(tx - nx * 1.4, ty - ny * 1.4, C.l4);
        px(tx + nx * 0.5, ty + ny * 0.5, C.cy);
      }
    }, C.K);
  }

  function scene(f) {
    const cx = 34, palmY = 46;
    // 5 fanned toes sized cleanly to fit ~83% occupancy with generous margin!
    const TOES = [
      [-66, 17, 4.8, 0],
      [-33, 22, 5.2, 7],
      [  0, 24, 5.6, 14],
      [ 33, 22, 5.2, 21],
      [ 66, 17, 4.8, 28],
    ];

    // Draw fleshy gecko ankle/wrist stalk + toes + seamless soft palm pad as ONE unified layer!
    part(() => {
      for (let y = 45; y <= 57; y++) {
        const t = (y - 45) / 12;
        const hw = 10.0 - Math.sin(t * 1.1) * 2.8;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          let c = C.g2;
          if (u < -0.45) c = C.g3;
          else if (u > 0.5) c = C.g0;
          else if (u > 0.1) c = C.g1;
          if (y < 52 && Math.abs(u) < 0.62) c = (y % 2 === 0 && Math.abs(u) < 0.42) ? C.l2 : C.l1;
          px(x, y, c);
        }
      }
      px(cx - 5, 53, C.sp); px(cx + 4, 54, C.g1); px(cx - 3, 55, C.g3);
      px(cx + 5, 50, C.g0);
    }, C.K);

    // Draw the 5 fanned toes radiating from palm
    for (let i = 0; i < TOES.length; i++) {
      const [ang, len, pw, delay] = TOES[i];
      const p = ((f - delay + 48) % 48) / 48;
      const press = 0.5 + 0.5 * Math.sin(p * Math.PI * 2);
      const spreadAng = ang * (0.90 + 0.10 * press);
      const bx = cx + Math.sin(ang * Math.PI / 180) * 6.5;
      const by = palmY - Math.cos(ang * Math.PI / 180) * 4.5;
      drawToe(bx, by, spreadAng, len, pw, press);
    }

    // Soft seamless palm pad blending gently into wrist without a harsh dark bowl outline
    for (let y = 39; y <= 49; y++) {
      for (let x = 24; x <= 44; x++) {
        const u = (x - cx) / 9.8, v = (y - 44.0) / 5.0;
        const d = u * u + v * v;
        if (d <= 1.0) {
          let c = C.l2;
          if (d > 0.72) c = u + v > 0 ? C.g1 : C.g2;
          else if (v < -0.25) c = C.l3;
          else if (v > 0.35) c = C.l1;
          if (y === 42 && Math.abs(x - cx) < 5) c = C.l0;
          if (y === 45 && Math.abs(x - cx) < 3) c = C.l0;
          main[y * N + x] = c;
        }
      }
    }
    main[40 * N + 32] = C.l4; main[40 * N + 33] = C.l4;

    // Subtle glass-contact sparkle ticks popping at tips of whichever toe is pressing hardest
    for (let i = 0; i < TOES.length; i++) {
      const [ang, len, , delay] = TOES[i];
      const p = ((f - delay + 48) % 48) / 48;
      if (p > 0.18 && p < 0.32) {
        const a = ang * 1.01 * Math.PI / 180;
        const bx = cx + Math.sin(ang * Math.PI / 180) * 8;
        const by = palmY - Math.cos(ang * Math.PI / 180) * 5;
        const sx = bx + Math.sin(a) * (len + 3.5);
        const sy = by - Math.cos(a) * (len + 3.5);
        part(() => {
          px(sx, sy, C.cw);
          px(sx + Math.sin(a) * 1.5, sy - Math.cos(a) * 1.5, C.cy);
        }, C.K);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gecko_sticky_toepad_16bit;
}
]);
