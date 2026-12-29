window.pixelBatch("6971-16bit",[
function(){
const wooden_fife_flute_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const WOOD = [rgb("#2e0f17"), rgb("#541a24"), rgb("#802832"), rgb("#ad4246"), rgb("#d96f66"), rgb("#ffbab0")];
  const BRASS = [rgb("#593312"), rgb("#8f591a"), rgb("#c48828"), rgb("#ebba4a"), rgb("#fff09e")];
  const HOLE = rgb("#1c0b12");
  const NOTE = [rgb("#d2dce8"), rgb("#eef4fc"), rgb("#ffffff")];
  const GOLD = rgb("#ffe97d");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          if (typeof fn === "function") px(x, y, fn(t, ex, ey, w, x, y));
          else {
            const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
            const idx = Math.max(0, Math.min(fn.length - 1, Math.floor((l + 0.85) / 1.7 * fn.length)));
            px(x, y, fn[idx]);
          }
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawEighthNote(cx, cy, doubleFlag) {
    part(() => {
      oval(cx, cy, 2.7, 2.1, (u, v) => v < -0.25 ? NOTE[2] : u > 0.3 ? NOTE[0] : NOTE[1]);
      seg(cx + 2, cy, cx + 2, cy - 8, NOTE[2]);
      seg(cx + 1, cy, cx + 1, cy - 8, NOTE[1]);
      if (doubleFlag) {
        oval(cx + 6.5, cy - 2, 2.5, 2.0, NOTE[2]);
        seg(cx + 8, cy - 2, cx + 8, cy - 10, NOTE[2]);
        seg(cx + 2, cy - 8, cx + 8, cy - 10, NOTE[2]);
        seg(cx + 2, cy - 7, cx + 8, cy - 9, NOTE[1]);
      } else {
        seg(cx + 2, cy - 8, cx + 6, cy - 5, NOTE[2]);
        seg(cx + 2, cy - 7, cx + 5, cy - 4, NOTE[1]);
      }
    }, K);
  }

  function drawScene(f) {
    const ph = (f / 36) * Math.PI * 2;
    const xA = 11, yA = 53; // bottom-left foot end
    const xB = 56, yB = 22; // top-right mouth head end
    const dx = xB - xA, dy = yB - yA;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = -uy, ny = ux;
    const gleamT = ((f / 36) * 1.4 - 0.2);

    // Slight jaunty musical bob on flute
    const bobY = Math.round(Math.sin(ph) * 0.8);

    part(() => {
      // Main slender deep rosewood barrel cylinder
      cap(xA, yA + bobY, xB, yB + bobY, 3.6, 4.1, (t, ex, ey, w, x, y) => {
        // Subtle gleaming specular stripe traveling smoothly down the rosewood tube
        const r = (ex * nx + ey * ny) / (w || 1);
        const lit = 0.48 + r * 0.52;
        if (r > 0.36 && r < 0.72 && Math.abs(t - gleamT) < 0.14) return WOOD[5];
        if (r > 0.45 && r < 0.65) return WOOD[4];
        const grain = ((Math.floor(t * 28) + Math.round(r * 2)) % 5 === 0) ? -1 : 0;
        return WOOD[Math.max(0, Math.min(4, Math.floor(lit * 4.2) + grain))];
      });

      // Decorative gleaming brass ferrules (end bands & mid joint collar)
      for (const ft of [0.02, 0.08, 0.63, 0.94, 0.99]) {
        const fx = xA + dx * ft, fy = yA + dy * ft + bobY;
        const w = 3.6 + 0.5 * ft + (ft === 0.63 ? 0.5 : 0);
        cap(fx - ux * 1.1, fy - uy * 1.1, fx + ux * 1.1, fy + uy * 1.1, w, w, BRASS);
      }

      // Rounded wooden bore opening dark recess at lower-left end
      oval(xA - ux * 1.2, yA + bobY - uy * 1.2, 2.2, 2.6, HOLE);

      // Elliptical embouchure blowhole near upper-right end with crisp brass/pale lip!
      const ex = xA + dx * 0.82, ey = yA + dy * 0.82 + bobY + ny * 0.4;
      oval(ex, ey, 2.6, 1.5, HOLE);
      px(ex - 1, ey - 1.5, WOOD[5]);

      // Six crisp recessed dark finger tone holes lined along lower-mid rosewood shaft!
      for (let i = 0; i < 6; i++) {
        const ht = 0.21 + i * 0.068;
        const hx = xA + dx * ht + nx * 0.2;
        const hy = yA + dy * ht + bobY + ny * 0.2;
        oval(hx, hy, 1.45, 1.45, HOLE);
        px(hx + 1, hy + 1, WOOD[4]);
      }
    }, K);

    // Floating crisp white musical notes hopping joyfully high above the fife barrel!
    const notes = [
      { at: 0, sx: 41, sy: 19, vx: -0.46, vy: -0.58, dbl: false },
      { at: 12, sx: 27, sy: 25, vx: -0.32, vy: -0.58, dbl: true },
      { at: 24, sx: 44, sy: 16, vx: -0.18, vy: -0.50, dbl: false }
    ];
    for (const n of notes) {
      const age = (f - n.at + 36) % 36;
      if (age < 24) {
        const hop = Math.sin((age / 24) * Math.PI) * 2.4;
        const cx = Math.round(n.sx + age * n.vx * 0.55);
        const cy = Math.round(n.sy + age * n.vy * 0.42 - hop);
        if (cx >= 10 && cx <= 52 && cy >= 11 && cy <= 34) {
          drawEighthNote(cx, cy, n.dbl);
        }
      }
    }

    // Subtle crisp sparkle dot near embouchure when a fresh note pops out
    cur = main;
    if (f % 12 < 4) {
      px(52, 17, GOLD);
      px(51, 17, NOTE[2]);
      px(53, 17, NOTE[2]);
      px(52, 16, NOTE[2]);
      px(52, 18, NOTE[2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_fife_flute_16bit;
},
function(){
const river_cobble_ford_pad_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const SOIL = [rgb("#3b2822"), rgb("#593e31"), rgb("#785643")];
  const BED_SIDE = [rgb("#194059"), rgb("#245c7d"), rgb("#367ea3")];
  const WATER = [rgb("#1d6a96"), rgb("#2d94bf"), rgb("#52bede"), rgb("#91dcf2"), rgb("#d9f6ff")];
  const FOAM = [rgb("#b8e7f7"), rgb("#ffffff")];

  // Rich river cobble palettes (cool slate grey, warm river brown, pale limestone cream)
  const STONES_PAL = [
    [rgb("#3f4552"), rgb("#636c7d"), rgb("#8c96a8"), rgb("#bcc5d4")],
    [rgb("#4a3a30"), rgb("#705949"), rgb("#997c66"), rgb("#c4a68d")],
    [rgb("#7a7673"), rgb("#a39f9a"), rgb("#cfc9c2"), rgb("#f2ede6")]
  ];

  // Carefully placed rounded river cobbles so stepping stones look organic and charming!
  const COBBLES = [
    { x: 18, y: 26, rx: 5.5, ry: 3.8, p: 0, dry: true },
    { x: 31, y: 22, rx: 6.2, ry: 4.1, p: 1, dry: true },
    { x: 46, y: 24, rx: 5.6, ry: 3.6, p: 2, dry: true },
    { x: 25, y: 34, rx: 6.4, ry: 4.4, p: 2, dry: true },
    { x: 40, y: 33, rx: 5.8, ry: 4.0, p: 0, dry: true },
    { x: 52, y: 35, rx: 4.8, ry: 3.3, p: 1, dry: true },
    { x: 15, y: 38, rx: 4.5, ry: 3.1, p: 1, dry: false },
    { x: 33, y: 43, rx: 6.0, ry: 3.9, p: 0, dry: true },
    { x: 48, y: 44, rx: 5.4, ry: 3.5, p: 2, dry: true },
    { x: 21, y: 46, rx: 4.6, ry: 3.0, p: 0, dry: false },
    { x: 36, y: 28, rx: 3.6, ry: 2.5, p: 1, dry: false },
    { x: 44, y: 39, rx: 3.4, ry: 2.3, p: 2, dry: false }
  ];

  function inPad(x, y, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }

  function drawScene(f) {
    const ph = (f / 24) * Math.PI * 2;
    const x0 = 7, y0 = 15, x1 = 60, y1 = 50, rad = 9.0;
    const thickness = 8;

    // Thick cutaway riverbed tile edge along bottom (earthy soil + translucent blue water lip!)
    for (let y = y0 - 1; y <= y1 + thickness + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const onTop = inPad(x, y, x0, y0, x1, y1, rad);
        const onSide = !onTop && inPad(x, y - thickness, x0, y0, x1, y1, rad) ||
                       (y >= y0 + rad && y <= y1 + thickness && x >= x0 && x <= x1 &&
                        inPad(x, Math.min(y1, y), x0, y0, x1, y1, rad));

        if (!onTop && !onSide) {
          // Crisp dark plum outer border around entire riverbed slab
          if (inPad(x, y, x0 - 1, y0 - 1, x1 + 1, y1 + 1, rad + 1) ||
              inPad(x, y - thickness, x0 - 1, y0 - 1, x1 + 1, y1 + 1, rad + 1)) {
            main[y * N + x] = K;
          }
          continue;
        }

        if (onTop) {
          // Flowing shallow clear stream bed base moving diagonally lower-right!
          const flow = Math.sin((x * 0.25 + y * 0.22) - ph) * 0.5 + 0.5;
          const streak = Math.sin((x * 0.42 - y * 0.18) - ph * 1.0);
          let col = WATER[flow > 0.65 ? 2 : 1];
          if (streak > 0.72) col = WATER[3];
          // Darker shadowed edges inside slab bank rim
          if (!inPad(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, rad - 1)) {
            col = y < 30 ? WATER[4] : WATER[0];
          }

          // Check rounded river cobbles & foam wakes!
          let hitStone = false;
          for (const st of COBBLES) {
            const u = (x - st.x) / st.rx;
            const v = (y - st.y) / st.ry;
            const d = u * u + v * v;
            if (d <= 1.0) {
              hitStone = true;
              const pal = STONES_PAL[st.p];
              if (st.dry) {
                const z = Math.sqrt(Math.max(0, 1 - d));
                const lit = -0.42 * u - 0.58 * v + 0.65 * z;
                if (d > 0.78) col = WATER[0]; // wet dark plum-blue ring where stone meets water
                else if (u < -0.25 && v < -0.25 && d < 0.45) col = FOAM[1];
                else col = pal[Math.max(0, Math.min(3, Math.floor((lit + 0.08) * 3.6)))];
              } else {
                // Submerged cobble softly tinted cool aqua!
                col = d > 0.65 ? WATER[1] : (u < 0 && v < 0 ? WATER[3] : WATER[2]);
              }
              break;
            }
          }

          // White frothy animated ripple foam hugging the upstream edge of dry cobbles!
          if (!hitStone) {
            for (const st of COBBLES) {
              if (!st.dry) continue;
              const u = (x - st.x + Math.sin(ph + st.x * 0.3) * 0.5) / (st.rx + 1.6);
              const v = (y - st.y) / (st.ry + 1.4);
              const d = u * u + v * v;
              if (d >= 0.76 && d <= 1.15) {
                const wave = Math.sin((u * 4 + v * 3) + ph * 1.0);
                if (u < 0.3 && wave > 0.1) col = FOAM[1];
                else if (d < 0.96 && (x + y + Math.floor(f / 3)) % 2 === 0) col = FOAM[0];
              }
            }
            // Flowing sparkling water crest glints passing between stones
            const glintBand = ((x - y * 0.5 - f * 1.2 + 120) % 16);
            if (glintBand >= 0 && glintBand < 2.2 && ((x + y) % 3 === 0)) {
              col = FOAM[1];
            }
          }

          main[y * N + x] = col;
        } else {
          // Cutaway side edge showing clear shallow water layer over dark wet river gravel/soil!
          let distBelow = 0;
          for (let k = 1; k <= thickness + 1; k++) {
            if (inPad(x, y - k, x0, y0, x1, y1, rad)) { distBelow = k; break; }
          }
          if (distBelow <= 3) {
            const wBand = ((x + Math.floor(f / 4)) % 6 === 0);
            main[y * N + x] = distBelow === 1 ? FOAM[0] : (wBand ? WATER[3] : BED_SIDE[distBelow - 1]);
          } else {
            const pebble = ((x * 13 + y * 29) % 7 === 0);
            main[y * N + x] = distBelow >= thickness ? SOIL[0] : (pebble ? SOIL[2] : SOIL[1]);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return river_cobble_ford_pad_16bit;
},
function(){
const harbor_dredger_barge_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const HULL = [rgb("#5c131d"), rgb("#961e2b"), rgb("#cc3438"), rgb("#f06454")];
  const DECK = [rgb("#454b5c"), rgb("#687187"), rgb("#95a0b8")];
  const CABIN = [rgb("#b8c0cf"), rgb("#e8edf5"), rgb("#ffffff")];
  const GLASS = [rgb("#1f4d78"), rgb("#3c8bc4"), rgb("#87d1f7")];
  const CRANE = [rgb("#8c5508"), rgb("#cf8714"), rgb("#f5ba25"), rgb("#ffdf5c"), rgb("#fff7a8")];
  const STEEL = [rgb("#2f3542"), rgb("#4f586b"), rgb("#7d89a1"), rgb("#c2cde0")];
  const WAVE = [rgb("#1c5b8f"), rgb("#2d86c4"), rgb("#69c2eb"), rgb("#e3f7ff"), rgb("#ffffff")];
  const BEACON = [rgb("#ff6e2b"), rgb("#ffdb66")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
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
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.85) / 1.7 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph) * 1.3);
    const craneLift = Math.sin(ph) * 0.16; // slow up-down dredging cycle!
    const pivotX = 33, pivotY = 39 + bobY;
    const boomAng = -0.68 + craneLift;
    const boomLen = 22.5;
    const tipX = pivotX + Math.cos(boomAng) * boomLen;
    const tipY = pivotY + Math.sin(boomAng) * boomLen;
    const dropLen = 10 + (craneLift + 0.16) * 20; // hangs deeper when boom dips low!
    const grabX = tipX;
    const grabY = Math.min(48, tipY + dropLen);
    const jawsClosed = craneLift > 0.04;

    // Harbor barge wheelhouse cabin (left-back side)
    part(() => {
      rect(11, 28 + bobY, 13, 14, (x, y) => {
        if (y === 28 + bobY || x === 11) return CABIN[2];
        if (x > 21) return CABIN[0];
        return CABIN[1];
      });
      // Navy bridge stripe band & glossy cyan wheelhouse panes
      rect(11, 30 + bobY, 13, 5, GLASS[0]);
      rect(13, 31 + bobY, 4, 3, (x, y) => x === 13 && y === 31 + bobY ? WAVE[4] : GLASS[2]);
      rect(19, 31 + bobY, 4, 3, GLASS[1]);
      // Cabin roof visor + orange beacon mast
      rect(9, 26 + bobY, 16, 2, CABIN[2]);
      seg(15, 25 + bobY, 15, 19 + bobY, STEEL[2]);
      const blinkOn = (f % 16) < 8;
      oval(15, 18.5 + bobY, 1.8, 1.8, blinkOn ? BEACON[1] : BEACON[0]);
    }, K);

    // Yellow steel dredging crane turntable house & angled boom arm
    part(() => {
      // Crane operator housing mounted centrally on deck
      rect(27, 33 + bobY, 11, 9, (x, y) => {
        if (y === 33 + bobY) return CRANE[4];
        if (x > 35) return CRANE[0];
        return x < 31 ? CRANE[3] : CRANE[2];
      });
      // Small side cab glass pane
      rect(33, 34 + bobY, 4, 4, GLASS[1]);
      px(33, 34 + bobY, GLASS[2]);
      // Main yellow articulated lattice crane boom extending right!
      cap(pivotX, pivotY - 2, tipX, tipY, 2.5, 1.7, CRANE);
      // Subtle dark steel lattice diagonal braces along the yellow crane boom
      for (let i = 1; i <= 4; i++) {
        const t = i / 5;
        const bx = pivotX + (tipX - pivotX) * t;
        const by = (pivotY - 2) + (tipY - (pivotY - 2)) * t;
        px(bx, by, CRANE[0]);
        px(bx + 1, by + 1, CRANE[0]);
      }
      // Pulley sheave wheel at boom tip
      oval(tipX, tipY, 2.2, 2.2, STEEL[1]);
      px(tipX - 1, tipY - 1, STEEL[3]);
      // Taut support cable from boom roof back to mast
      seg(29, 33 + bobY, tipX - 1, tipY - 1, STEEL[0]);
    }, K);

    // Wide sturdy vermilion-red flat dredger barge hull
    part(() => {
      poly([[7, 42 + bobY], [49, 42 + bobY], [52, 46 + bobY], [48, 52 + bobY], [9, 52 + bobY]], (x, y) => {
        if (y === 42 + bobY || y === 43 + bobY) return DECK[2];
        if (y === 44 + bobY) return HULL[3];
        if (y >= 49 + bobY) return HULL[0];
        return x > 42 ? HULL[1] : HULL[2];
      });
      // Clean grey steel deck lip trim stripe & tiny bollard
      seg(9, 42 + bobY, 49, 42 + bobY, DECK[2]);
      // Dark dangling rubber bumper tires along red hull side!
      for (const tx of [15, 25, 35, 44]) {
        oval(tx, 47.5 + bobY, 2.2, 2.4, STEEL[0]);
        px(tx, 47.5 + bobY, HULL[1]);
      }
      // Subtle bold white hull waterline stripe
      seg(9, 50 + bobY, 49, 50 + bobY, CABIN[1]);
    }, K);

    // Hanging steel cable & articulated clamshell dredge bucket over the bow!
    part(() => {
      seg(tipX, tipY + 1, grabX, grabY - 3, STEEL[0]);
      // Bucket top hinge head
      oval(grabX, grabY - 3, 2.2, 1.8, CRANE[2]);
      // Two chunky curved clamshell jaws (close together slightly as bucket lifts!)
      const spread = jawsClosed ? 1.5 : 3.2;
      poly([[grabX - 1, grabY - 2], [grabX - spread - 3.5, grabY + 2], [grabX - spread - 1.5, grabY + 5], [grabX - 1, grabY + 3]], STEEL[1]);
      poly([[grabX + 1, grabY - 2], [grabX + spread + 3.5, grabY + 2], [grabX + spread + 1.5, grabY + 5], [grabX + 1, grabY + 3]], STEEL[2]);
      px(grabX - spread - 1, grabY + 1, STEEL[3]);
    }, K);

    // Splash droplet leaping cleanly when bucket grazes harbor water!
    cur = main;
    if (grabY >= 44) {
      const sp = (f % 12) / 12;
      px(Math.round(grabX - 4 - sp * 3), Math.round(49 - Math.sin(sp * Math.PI) * 4), WAVE[4]);
      px(Math.round(grabX + 4 + sp * 3), Math.round(49 - Math.sin(sp * Math.PI) * 4), WAVE[4]);
    }

    // Vivid cerulean harbor ripple ribbon along waterline (zero edge touch!)
    part(() => {
      for (let x = 6; x <= 61; x++) {
        const wTop = 51 + Math.round(Math.sin(x * 0.28 + ph * 2) * 1.4);
        const wBot = 57 + Math.round(Math.cos(x * 0.2 - ph) * 0.9);
        for (let y = wTop; y <= wBot; y++) {
          if (x < 9 || x > 58) {
            if (y < wTop + 1 || y > wBot - 1) continue;
          }
          if (y === wTop && ((x + Math.floor(f / 3)) % 5 < 3)) px(x, y, WAVE[4]);
          else if (y <= wTop + 1) px(x, y, WAVE[3]);
          else if (y >= wBot - 1) px(x, y, WAVE[0]);
          else px(x, y, ((x + y + f) % 7 === 0) ? WAVE[3] : WAVE[1]);
        }
      }
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_dredger_barge_16bit;
},
function(){
const wooden_stacking_rainbow_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const BIRCH = [rgb("#997a5c"), rgb("#c9ab89"), rgb("#ebd2b2")];
  // Rich 4-tone painted wood ramps for all 7 rainbow arches (dark side -> mid -> warm top -> specular!)
  const RAINBOW = [
    [rgb("#6e1420"), rgb("#ba2b33"), rgb("#ed584e"), rgb("#ffa18c")], // 0: Red (outermost)
    [rgb("#80320d"), rgb("#cc5e18"), rgb("#f7922d"), rgb("#ffcb78")], // 1: Orange
    [rgb("#78520b"), rgb("#c99412"), rgb("#f5c731"), rgb("#fff08a")], // 2: Yellow
    [rgb("#174d26"), rgb("#298a42"), rgb("#52ba58"), rgb("#a1eb98")], // 3: Green
    [rgb("#123b66"), rgb("#1f69ad"), rgb("#429ce0"), rgb("#91dbff")], // 4: Sky Blue
    [rgb("#191e54"), rgb("#2b388f"), rgb("#4f62c7"), rgb("#94a7f7")], // 5: Indigo
    [rgb("#3a1654"), rgb("#682c8f"), rgb("#9c52c9"), rgb("#d999fa")]  // 6: Violet (inner core)
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawArch(cx, baseY, rOut, rIn, depthX, depthY, pal, edgeCol) {
    part(() => {
      // Back extruded painted 3D depth rim (slightly upper-right for charming 3/4 view!)
      for (let y = Math.floor(baseY - rOut + depthY); y <= Math.floor(baseY + depthY); y++) {
        for (let x = Math.floor(cx - rOut + depthX); x <= Math.ceil(cx + rOut + depthX); x++) {
          const dx = x - (cx + depthX), dy = y - (baseY + depthY);
          const d = Math.hypot(dx, dy);
          if (d <= rOut && d >= rIn && dy <= 0.1) {
            px(x, y, dx > 0 ? pal[0] : pal[1]);
          }
        }
      }
      // Connect front-to-back outer curve top bevel edge
      for (let s = 1; s < depthX; s++) {
        const ox = cx + s, oy = baseY - s * (depthY / -depthX);
        for (let i = 0; i <= 48; i++) {
          const a = Math.PI + (i / 48) * Math.PI;
          px(ox + Math.cos(a) * rOut, oy + Math.sin(a) * rOut, a < Math.PI * 1.65 ? pal[3] : pal[1]);
        }
      }
      // Front carved painted wooden arch face (vibrant saturated colors!)
      for (let y = Math.floor(baseY - rOut); y <= Math.floor(baseY); y++) {
        for (let x = Math.floor(cx - rOut); x <= Math.ceil(cx + rOut); x++) {
          const dx = x - cx, dy = y - baseY;
          const d = Math.hypot(dx, dy);
          if (d <= rOut && d >= rIn && dy <= 0.1) {
            let idx = 2;
            if (dy < -rOut * 0.55 && dx < rOut * 0.35) idx = 3;
            else if (dx > rOut * 0.42) idx = 1;
            if (d > rOut - 1.0 && dx < 0) idx = 3;
            px(x, y, pal[idx]);
          }
        }
      }
      // Flat bottom cut ends (warm birch wood grain!)
      if (rIn > 0) {
        for (let x = Math.ceil(cx - rOut); x <= Math.floor(cx - rIn); x++) px(x, baseY, BIRCH[1]);
        for (let x = Math.ceil(cx + rIn); x <= Math.floor(cx + rOut); x++) px(x, baseY, BIRCH[2]);
      } else {
        for (let x = Math.ceil(cx - rOut); x <= Math.floor(cx + rOut); x++) px(x, baseY, BIRCH[1]);
      }
    }, edgeCol);
  }

  function drawScene(f) {
    const cx = 32, baseY = 54;
    const depthX = 4.0, depthY = -3.0;

    // Ground contact shadow pad underneath rainbow blocks
    cur = main;
    for (let x = 7; x <= 61; x++) {
      for (let y = 53; y <= 58; y++) {
        const u = (x - 34) / 27, v = (y - 55.5) / 3.0;
        if (u * u + v * v <= 1) main[y * N + x] = rgb("#a9b5ca");
      }
    }

    // Draw from largest outermost Red arch (0) inward to Violet semicircle core (6),
    // using crisp hue-matched inner borders so all 7 rainbow colors glow brightly!
    const totalFrames = 42;
    const lifts = [];
    for (let i = 0; i < 7; i++) {
      const stagger = ((f - i * 4) + totalFrames) % totalFrames;
      lifts.push(stagger < 16 ? Math.sin((stagger / 16) * Math.PI) * (5.2 - i * 0.35) : 0);
    }
    for (let i = 0; i < 7; i++) {
      const rOut = 25.0 - i * 3.15;
      const rIn = (i === 6) ? 0 : rOut - 3.05;
      const edge = (i === 0 || lifts[i] > 0.8) ? K : RAINBOW[i][0];
      drawArch(cx, Math.round(baseY - lifts[i]), rOut, rIn, depthX, depthY, RAINBOW[i], edge);
    }
    // Crisp shared outer dark plum silhouette around any pixel bordering transparent background
    const snapshot = main.slice();
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const idx = y * N + x;
        if (snapshot[idx] || snapshot[idx] === K) continue;
        if ((snapshot[idx - 1] && snapshot[idx - 1] !== rgb("#a9b5ca")) ||
            (snapshot[idx + 1] && snapshot[idx + 1] !== rgb("#a9b5ca")) ||
            (snapshot[idx - N] && snapshot[idx - N] !== rgb("#a9b5ca")) ||
            (snapshot[idx + N] && snapshot[idx + N] !== rgb("#a9b5ca"))) {
          main[idx] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 42) + 42) % 42;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_stacking_rainbow_16bit;
},
function(){
const pet_fountain_bowl_post_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const GREEN = [rgb("#0f2e26"), rgb("#195240"), rgb("#27785b"), rgb("#46a67e"), rgb("#89deac")];
  const SILVER = [rgb("#455066"), rgb("#73839e"), rgb("#b0bfd4"), rgb("#dce6f2"), rgb("#ffffff")];
  const WATER = [rgb("#1b6c9e"), rgb("#2fa1db"), rgb("#6ed2f7"), rgb("#c2f3ff"), rgb("#ffffff")];
  const STONE = [rgb("#4e5361"), rgb("#798091"), rgb("#a6adbd")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.72 * ey) / (w || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.85) / 1.7 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawScene(f) {
    const ph = (f / 24) * Math.PI * 2;
    const postX = 23;

    // Ground stone pad plinth beneath park drinking fountain post & dog bowl
    part(() => {
      oval(33, 56.5, 22, 5.2, (u, v) => v > 0.2 ? STONE[0] : (u < -0.2 ? STONE[2] : STONE[1]));
    }, K);

    // Tall fluted forest-green cast-iron water fountain post
    part(() => {
      // Stepped bolted circular base flange
      oval(postX, 55, 8.2, 3.0, (u, v) => v > 0.2 ? GREEN[0] : GREEN[2]);
      rect(postX - 6, 48, 12, 7, (x) => {
        const u = (x - postX) / 6;
        return u < -0.35 ? GREEN[4] : u < 0.05 ? GREEN[3] : u < 0.45 ? GREEN[2] : GREEN[0];
      });
      // Decorative cast-iron collar band
      oval(postX, 48, 6.8, 2.2, (u) => u < -0.2 ? GREEN[4] : GREEN[1]);
      // Fluted vertical shaft
      rect(postX - 4.5, 16, 9, 32, (x) => {
        const dx = x - postX;
        if (dx === -3) return GREEN[4];
        if (dx === -2 || dx === -1) return GREEN[3];
        if (dx === 0 || dx === 1) return GREEN[2];
        if (dx === 2) return GREEN[1];
        return GREEN[0];
      });
      // Molded decorative ring collars along pillar
      for (const ry of [24, 34]) {
        oval(postX, ry, 5.6, 1.8, (u, v) => v < 0 ? GREEN[3] : GREEN[0]);
      }
      // Upper domed finial cap + tiny knob top
      oval(postX, 15.5, 6.4, 3.4, (u, v) => v < -0.3 && u < 0.2 ? GREEN[4] : u > 0.4 ? GREEN[0] : GREEN[2]);
      oval(postX, 10.5, 4.2, 4.2, (u, v) => {
        const l = -0.5 * u - 0.6 * v + 0.6;
        return GREEN[Math.max(0, Math.min(4, Math.floor((l + 0.1) * 4.2)))];
      });
      px(postX - 1.5, 9, GREEN[4]);
    }, K);

    // Side chrome push-button valve on upper-left & curved spigot spout pointing right!
    part(() => {
      cap(postX - 5, 21, postX - 8, 21, 1.8, 1.8, SILVER);
      oval(postX - 8.5, 21, 1.7, 2.2, SILVER[4]);
      // Curved silver spout extending right toward dog bowl
      cap(postX + 4, 21, postX + 13, 21, 1.8, 1.6, SILVER);
      cap(postX + 13, 21, postX + 15.5, 24, 1.6, 1.5, SILVER);
      px(postX + 10, 20, SILVER[4]);
    }, K);

    // Sturdy dark green bracket arm supporting the low rounded dog bowl
    part(() => {
      cap(postX + 4, 51, 39, 51, 2.6, 2.4, GREEN);
      cap(postX + 4, 48, 33, 51, 1.5, 1.3, GREEN);
    }, K);

    // Low gleaming silver stainless-steel pet water bowl + ripples!
    const bx = 39.5, by = 48.0;
    part(() => {
      // Rounded steel bowl outer wall
      for (let y = by; y <= by + 7; y++) {
        const t = (y - by) / 7;
        const hw = 10.5 - t * t * 3.0;
        for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x++) {
          const u = (x - bx) / hw;
          const lit = 0.55 - u * 0.45 - t * 0.25;
          px(x, y, SILVER[Math.max(0, Math.min(4, Math.floor(lit * 4.2)))]);
        }
      }
      // Rolled bright stainless lip rim
      oval(bx, by, 11.2, 4.0, (u, v) => (v < 0 ? SILVER[3] : SILVER[4]));
      // Clear sky-blue cool drinking water surface inside bowl!
      oval(bx, by + 0.4, 9.2, 2.9, (u, v) => {
        const d = Math.hypot(u * 1.1, v * 1.6);
        const ripple = Math.sin(d * 10.0 - ph * 2.0);
        if (ripple > 0.65 && d < 0.92) return WATER[4];
        if (ripple > 0.25) return WATER[3];
        return v < -0.1 ? WATER[2] : WATER[1];
      });
      // Center splash bright target directly under water stream!
      oval(bx - 1, by + 0.2, 1.8, 0.9, WATER[4]);
    }, K);

    // Crisp shimmering vertical water ribbon pouring from spigot down into bowl!
    cur = main;
    for (let y = 25; y <= 48; y++) {
      const sway = Math.round(Math.sin(y * 0.4 - ph * 2.0) * 0.55);
      const sx = postX + 15.5 + sway;
      const highlight = ((y - f) % 5 + 5) % 5 < 2;
      px(sx, y, highlight ? WATER[4] : WATER[2]);
      if (y % 2 === 0 || y > 40) px(sx + 1, y, WATER[3]);
    }

    // Little bouncing water splash beads around impact point in the dog bowl!
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 16) / 16;
      const dir = i === 0 ? -1 : i === 1 ? 1 : 0.3;
      const dx = Math.round(bx - 1 + dir * (2 + t * 5.2));
      const dy = Math.round(by - Math.sin(t * Math.PI) * (4.0 - i * 0.8));
      px(dx, dy, WATER[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pet_fountain_bowl_post_16bit;
},
function(){
const spiky_hedgehog_hair_16bit = (() => {
  // ツンツン逆立つハリネズミ髪 12fps・48コマ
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
  const INK = rgb("#1e131a");
  // Deep cool-espresso dark-brown hair ramp ("黒褐色") with bright warm gloss
  const H0 = rgb("#21161b");
  const H1 = rgb("#362226");
  const H2 = rgb("#523232");
  const H3 = rgb("#75483e");
  const H4 = rgb("#a06852");
  const H5 = rgb("#cf946e");
  const GL = rgb("#f6d2aa");
  const SP = rgb("#fff8ec");
  const YL = rgb("#ffe268");
  const RAMP = [H0, H1, H2, H3, H4, H5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) {
          xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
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
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function tuft(bx, by, tx, ty, w, bend, colorFn) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const mx = (bx + tx) * 0.52 + nx * bend;
    const my = (by + ty) * 0.52 + ny * bend;
    poly([
      [bx + nx * w, by + ny * w],
      [mx + nx * w * 0.54, my + ny * w * 0.54],
      [tx, ty],
      [mx - nx * w * 0.44, my - ny * w * 0.44],
      [bx - nx * w, by - ny * w]
    ], colorFn);
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawStar(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, i === 0 ? SP : col);
      px(cx, cy + i, i === 0 ? SP : col);
    }
    px(cx, cy, SP);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.sin(ph * 2) * 0.6;
    const wind = Math.sin(ph) * 1.1;
    const sheenX = 33 + Math.sin(ph) * 6;
    const cx = 34, cy = 39 + bob;

    // Single cohesive sculpted spiky short-hair silhouette (clean cel-shaded anime/16bit volume!)
    part(() => {
      // Back lower fringe shadow arc (shows it is a hollow wearable hair top)
      oval(cx, cy + 7.5, 14.5, 5.2, H0);

      // Base head-hugging hair crown dome
      oval(cx, cy + 1, 16.5, 11.2, (x, y, u, v) => {
        const l = -0.35 * u - 0.68 * v + 0.36;
        return RAMP[Math.max(0, Math.min(4, Math.floor(l * 4.4)))];
      });

      // Energetic radial hedgehog spikes (10 bold asymmetrical overlapping tufts)
      const spikes = [
        // [bx, by, tx, ty, width, bend, phase, brightnessBias]
        [cx - 12, cy + 5,  cx - 24, cy + 2,  5.0,  1.6, 0.2, 0.0],
        [cx - 12, cy - 1,  cx - 24, cy - 9,  5.8, -2.2, 0.7, 0.14],
        [cx - 8,  cy - 6,  cx - 17, cy - 22, 6.2, -2.2, 1.3, 0.22],
        [cx - 3,  cy - 9,  cx - 7,  cy - 27, 6.2, -1.6, 1.8, 0.28],
        [cx + 3,  cy - 9,  cx + 4,  cy - 28, 6.4,  1.4, 2.3, 0.25],
        [cx + 8,  cy - 6,  cx + 16, cy - 22, 6.0,  2.4, 2.8, 0.12],
        [cx + 12, cy - 1,  cx + 24, cy - 9,  5.6,  2.4, 3.3, 0.02],
        [cx + 12, cy + 5,  cx + 23, cy + 3,  4.8, -1.6, 3.8, -0.06]
      ];
      for (const s of spikes) {
        const sway = Math.sin(ph * 2 - s[6]) * 2.1 + wind;
        const bounce = Math.cos(ph * 2 - s[6]) * 1.1;
        const dx = s[2] + sway - s[0], dy = s[3] + bounce - s[1];
        const L2 = dx * dx + dy * dy || 1;
        tuft(s[0], s[1], s[2] + sway, s[3] + bounce, s[4], s[5], (x, y) => {
          const t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / L2));
          const lit = (cx - x) / 62 + s[7] + t * 0.42 + (cy - y) / 72;
          return RAMP[Math.max(0, Math.min(4, Math.floor(lit * 4.1)))];
        });
      }

      // Layered front glossy spiky bangs dipping along hairline (reads instantly as hair!)
      const bangs = [
        [cx - 13, cy + 1, cx - 16, cy + 12, 4.4,  2.2, 0.4],
        [cx - 7,  cy + 2, cx - 9,  cy + 14, 4.8,  1.6, 1.0],
        [cx,      cy + 2, cx + 1,  cy + 15, 5.2, -1.1, 1.6],
        [cx + 7,  cy + 2, cx + 10, cy + 13, 4.5, -1.8, 2.2],
        [cx + 13, cy + 1, cx + 16, cy + 11, 4.0, -2.0, 2.8]
      ];
      for (const b of bangs) {
        const sway = Math.sin(ph * 2 - b[6]) * 1.1 + wind * 0.4;
        tuft(b[0], b[1], b[2] + sway, b[3], b[4], b[5], (x, y) => {
          const t = (y - b[1]) / 13;
          const sheen = Math.exp(-Math.pow((x - sheenX) / 9, 2)) * 0.25;
          const v = 0.24 + (1 - Math.abs(t - 0.5)) * 0.35 + (cx - x) / 70 + sheen;
          return RAMP[Math.max(1, Math.min(4, Math.floor(v * 4.6)))];
        });
      }

      // Clean dark cel-line strand separations between bangs
      for (const sx of [-10, -4, 4, 10]) {
        for (let k = 0; k < 5; k++) px(cx + sx + (sx < 0 ? -k * 0.2 : k * 0.2), cy + 5 + k, H0);
      }

      // Soft brighter base tone sweeping over upper-front crown so spikes feel unified & sunlit
      oval(cx - 2, cy - 3, 12.5, 6.2, (x, y, u, v) => {
        if (v > 0.35 || (x > cx + 7 && y > cy - 2)) return 0;
        const l = -0.35 * u - 0.65 * v;
        return l > 0.55 ? H4 : l > 0.15 ? H3 : H2;
      });

      // Convex upward-arching glossy hair-shine streaks (curves WITH crown, no eyelid look!)
      for (let i = -11; i <= 10; i++) {
        const xx = cx + i;
        const yy = Math.round(cy - 8 + (i * i) / 48);
        if (i === -5 || i === 0 || i === 5) continue; // broken tufts = hair gloss!
        const d = Math.abs(xx - sheenX);
        if (d < 4) {
          px(xx, yy - 1, H5);
          px(xx, yy, SP);
          px(xx, yy + 1, GL);
        } else if (d < 9) {
          px(xx, yy, GL);
          if (i % 2 === 0) px(xx, yy + 1, H5);
        } else {
          px(xx, yy, H4);
        }
      }
      // Subtle glossy sheen streaks rising upward into top hero spikes
      px(cx - 12, cy - 11, H5); px(cx - 13, cy - 13, GL);
      px(cx - 4, cy - 15, H5);  px(cx - 5, cy - 17, GL);
      px(cx + 3, cy - 15, H5);  px(cx + 4, cy - 17, H5);
      px(cx + 11, cy - 11, H4);
    }, INK);

    // Subtle crisp animated glint star near bouncy top-left & upper-right spikes
    const k = f % 24;
    if (k < 10) {
      const r = [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][k];
      if (r > 0) drawStar(f < 24 ? cx - 10 : cx + 15, f < 24 ? cy - 21 : cy - 17, r, YL);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spiky_hedgehog_hair_16bit;
},
function(){
const climbing_quickdraw_clip_16bit = (() => {
  // 登攀を支える二連クイックドロー 12fps・48コマ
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
  const INK = rgb("#211626");
  const RED = [rgb("#6e1022"), rgb("#aa1d32"), rgb("#de3842"), rgb("#ff6b62"), rgb("#ffc4ba")];
  const BLU = [rgb("#102c62"), rgb("#1c52aa"), rgb("#3082e4"), rgb("#6cbcff"), rgb("#ccf0ff")];
  const YEL = [rgb("#7c540e"), rgb("#bc8818"), rgb("#ecbe2e"), rgb("#ffe262"), rgb("#fff6bd")];
  const SIL = [rgb("#3c485a"), rgb("#64768e"), rgb("#96abc4"), rgb("#ccdae8"), rgb("#ffffff")];
  const RUB = [rgb("#26222c"), rgb("#3f3a4a"), rgb("#605970")];
  const SP = rgb("#ffffff");
  const CY = rgb("#bff4ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r, rampFn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) px(x, y, rampFn(x, y, ex, ey, r, t));
      }
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) px(x, y, c);
      }
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function metal(ramp, sheen) {
    return (x, y, ex, ey, r) => {
      const l = (-0.55 * ex - 0.72 * ey) / (r || 1);
      let idx = Math.floor((l + 1) * 2.15);
      const band = Math.abs((x + y * 0.8) - sheen);
      if (band < 2.2) idx += 2;
      else if (band < 4.5) idx += 1;
      return ramp[Math.max(0, Math.min(ramp.length - 1, idx))];
    };
  }
  function drawStar(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? c2 : c1);
      px(cx, cy + i, Math.abs(i) === r ? c2 : c1);
    }
    px(cx, cy, c1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const sheen = 14 + ((f * 2.3) % 72);
    const swing = Math.sin(ph) * 2.2;

    // Gate open curve for bottom blue carabiner: crisp click open & snap shut
    let openAmt = 0;
    if (f >= 8 && f < 16) openAmt = Math.sin((f - 8) / 8 * Math.PI * 0.5);
    else if (f >= 16 && f < 23) openAmt = 1;
    else if (f >= 23 && f < 27) openAmt = Math.cos((f - 23) / 4 * Math.PI * 0.5);
    else if (f >= 27 && f < 30) openAmt = 0.14 * Math.sin((f - 27) / 3 * Math.PI);

    // Top red carabiner (slightly angled left-up)
    const tr = metal(RED, sheen);
    part(() => {
      // D-frame spine (left side) + top basket + bottom loop
      cap(22, 13, 18, 25, 2.5, tr);
      cap(18, 25, 25, 31, 2.5, tr);
      cap(22, 13, 29, 9, 2.4, tr);
      cap(29, 9, 36, 13, 2.3, tr);
      cap(25, 31, 33, 28, 2.4, tr);
      // Keylock nose tab
      cap(36, 13, 35, 16, 2.0, tr);
    }, INK);
    // Silver gate on top red carabiner
    const sm = metal(SIL, sheen - 6);
    part(() => {
      cap(33, 28, 36, 15, 1.5, sm);
      disc(33, 27, 1.4, SIL[1]);
      px(33, 27, SIL[4]);
    }, INK);

    // Yellow woven dogbone sling connecting top carabiner to bottom carabiner
    const sx0 = 29, sy0 = 29;
    const sx1 = 36 + swing, sy1 = 41;
    part(() => {
      // Flat thick woven nylon strap with subtle curve
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = sx0 + (sx1 - sx0) * t + Math.sin(t * Math.PI) * 1.2;
        const y = sy0 + (sy1 - sy0) * t;
        cap(x - 3.6, y, x + 3.6, y, 1.4, (pxX, pxY, ex, ey) => {
          const edge = Math.abs(pxX - x);
          if (edge > 2.8) return YEL[0];
          const weave = ((Math.round(pxX) + Math.round(pxY)) & 1) ? 1 : 0;
          const shine = Math.abs((pxX + pxY) - sheen) < 3.5 ? 1 : 0;
          if (shine) return YEL[4];
          return YEL[Math.min(3, (edge < 1.2 ? 2 : 1) + weave)];
        });
      }
      // Red & blue bar-tack safety stitching bars
      for (let k = -2; k <= 2; k++) {
        px(sx0 + 1 + k, sy0 + 3, RED[2]);
        px(sx0 + 1 + k, sy0 + 5, RED[1]);
        px(sx1 - 1 + k, sy1 - 4, BLU[2]);
        px(sx1 - 1 + k, sy1 - 2, BLU[1]);
      }
    }, INK);

    // Dark rubber keeper sleeve gripping bottom loop of sling
    part(() => {
      cap(sx1 - 3.2, sy1 - 1, sx1 + 3.2, sy1 + 1, 2.0, (x, y, ex, ey, r) => {
        return ey < -0.5 ? RUB[2] : ey < 0.7 ? RUB[1] : RUB[0];
      });
    }, INK);

    // Bottom blue bent-gate carabiner (pivots slightly with swing)
    const bx = 37 + swing * 1.25;
    const by = 43;
    const bm = metal(BLU, sheen - 12);
    part(() => {
      // Top loop attached to keeper
      cap(bx - 5, by - 1, bx + 4, by - 2, 2.4, bm);
      // Spine curve on left
      cap(bx - 5, by - 1, bx - 9, by + 11, 2.5, bm);
      cap(bx - 9, by + 11, bx - 2, by + 18, 2.6, bm);
      // Wide bottom rope-basket curve
      cap(bx - 2, by + 18, bx + 7, by + 16, 2.5, bm);
      cap(bx + 7, by + 16, bx + 10, by + 12, 2.3, bm);
      // Nose latch at upper right
      cap(bx + 4, by - 2, bx + 8, by + 2, 2.1, bm);
      px(bx + 7, by + 3, BLU[0]);
    }, INK);

    // Animated bottom silver gate (hinges at bottom right, swings inward when open)
    const hx = bx + 9.5, hy = by + 12;
    const closedTx = bx + 7.2, closedTy = by + 1.8;
    const openTx = bx + 0.5, openTy = by + 5.8;
    const tx = closedTx + (openTx - closedTx) * openAmt;
    const ty = closedTy + (openTy - closedTy) * openAmt;
    part(() => {
      cap(hx, hy, tx, ty, 1.55, metal(SIL, sheen - 18));
      // Bent-gate dimple highlight on gate midpoint
      const mx = (hx + tx) * 0.5 + 0.4, my = (hy + ty) * 0.5;
      px(mx - 1, my, SIL[4]);
      // Pivot rivet
      disc(hx, hy, 1.6, SIL[1]);
      px(hx, hy, SIL[4]);
    }, INK);

    // Crisp click spark right when the lower gate snaps shut!
    if (f >= 26 && f <= 31) {
      const r = [1, 3, 4, 3, 2, 1][f - 26];
      drawStar(bx + 8, by + 2, r, SP, CY);
    }
    // Periodic bright metallic glint on top red carabiner
    if (f >= 4 && f <= 10) {
      const r = [0, 1, 2, 3, 2, 1, 0][f - 4];
      if (r > 0) drawStar(26, 9, r, SP, RED[4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return climbing_quickdraw_clip_16bit;
},
function(){
const raw_kyanite_blade_16bit = (() => {
  // 深い青の藍晶石ブレード原石 12fps・48コマ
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
  const INK = rgb("#14162c");
  const KYA = [
    rgb("#0c1c5c"), rgb("#153494"), rgb("#2054d4"),
    rgb("#3880ff"), rgb("#6eb8ff"), rgb("#b6e2ff"), rgb("#effaff")
  ];
  const ROCK = [rgb("#2a2936"), rgb("#4a485a"), rgb("#706c82"), rgb("#9a96ab"), rgb("#c6c2d4")];
  const SP = rgb("#ffffff");
  const CY = rgb("#a6e4ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) {
          xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function blade(bx, by, tx, ty, hw, bevel, sheenPos, shadeBias) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const tipBaseX = tx - ux * bevel, tipBaseY = ty - uy * bevel;
    const pts = [
      [bx - nx * hw, by - ny * hw],
      [tipBaseX - nx * hw * 0.92, tipBaseY - ny * hw * 0.92],
      [tx + nx * hw * 0.08, ty],
      [tipBaseX + nx * hw * 0.92, tipBaseY + ny * hw * 0.92],
      [bx + nx * hw, by + ny * hw]
    ];
    part(() => {
      poly(pts, (x, y) => {
        const rx = x - bx, ry = y - by;
        const along = rx * ux + ry * uy; // 0 .. len
        const across = rx * nx + ry * ny; // -hw .. hw
        const u = across / hw;
        const v = along / len;
        // Sharp longitudinal cleavage striations characteristic of kyanite
        const stria = Math.sin(across * 1.9 + 0.5);
        const facet = u < -0.2 ? 0.58 : u < 0.35 ? 0.34 : 0.14;
        const tipGlow = v > 0.82 ? 0.25 : 0;
        // Traveling blue-silver vertical sheen sweeping smoothly up & down
        const dist = Math.abs(v - sheenPos);
        const sheen = Math.max(0, 1 - dist / 0.18);
        const edgeGlow = Math.abs(u + 0.72) < 0.16 ? 0.24 : 0;
        const ridge = Math.abs(u - 0.12) < 0.11 ? -0.14 : 0;
        const val = facet + shadeBias + stria * 0.09 + tipGlow + edgeGlow + ridge + sheen * 0.52;
        if (sheen > 0.65 && u > -0.85 && u < 0.5 && stria > -0.3) return KYA[6];
        if (sheen > 0.35 && u > -0.85 && u < 0.6) return KYA[5];
        return KYA[Math.max(0, Math.min(5, Math.floor(val * 5.6)))];
      });
      // Crisp bright ridge line along blade left-center cleavage edge
      const steps = Math.ceil(len - bevel);
      for (let i = 2; i < steps; i++) {
        const t = i / len;
        const dist = Math.abs(t - sheenPos);
        const lx = bx + ux * i - nx * (hw * 0.48);
        const ly = by + uy * i - ny * (hw * 0.48);
        px(lx, ly, dist < 0.14 ? SP : KYA[4]);
        // Subtle darker vertical striation line on right facet
        const rx = bx + ux * i + nx * (hw * 0.26);
        const ry = by + uy * i + ny * (hw * 0.26);
        px(rx, ry, dist < 0.09 ? KYA[5] : KYA[0]);
      }
    }, INK);
  }
  function drawStar(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? c2 : c1);
      px(cx, cy + i, Math.abs(i) === r ? c2 : c1);
    }
    px(cx, cy, c1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    // Oscillating vertical blue-silver luster waves along each blade
    const sBack = 0.5 + 0.44 * Math.sin(ph - 1.3);
    const sLeft = 0.5 + 0.44 * Math.sin(ph + 0.8);
    const sMain = 0.5 + 0.44 * Math.sin(ph);

    // Subtle ground contact base rock matrix (chunky slate-quartz)
    part(() => {
      poly([
        [14, 52], [22, 46], [35, 44], [48, 47], [55, 53],
        [52, 58], [38, 60], [21, 59], [13, 55]
      ], (x, y) => {
        const l = (58 - y) / 16 + (34 - x) / 68;
        const grain = ((x * 7 + y * 13) % 5) === 0 ? -0.15 : 0;
        return ROCK[Math.max(0, Math.min(4, Math.floor((l + grain) * 3.8)))];
      });
      // Highlight bevel planes on matrix rock
      poly([[22, 46], [35, 44], [41, 50], [25, 52]], ROCK[3]);
      poly([[15, 52], [22, 46], [25, 52], [18, 56]], ROCK[2]);
    }, INK);

    // Back-right overlapping kyanite blade
    blade(40, 51, 53, 18, 6.2, 6, sBack, -0.05);

    // Small base side shard on right
    blade(44, 53, 57, 36, 3.8, 4, sLeft, -0.02);

    // Center tall hero kyanite blade
    blade(33, 51, 36, 8, 7.6, 8, sMain, 0.08);

    // Front-left angled kyanite blade
    blade(26, 52, 13, 16, 6.5, 6.5, sLeft, 0.04);

    // Small bright front crystal chip nestled on rock
    blade(29, 55, 22, 39, 3.5, 3.5, sMain, 0.14);

    // Crisp shimmering edge sparkles when the silver luster reaches the chisel tips
    if (f >= 7 && f <= 16) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][f - 7];
      if (r > 0) drawStar(35, 11, r, SP, CY);
    }
    if (f >= 28 && f <= 36) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0, 0][f - 28];
      if (r > 0) drawStar(14, 19, r, SP, CY);
    }
    if (f >= 38 && f <= 45) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][f - 38];
      if (r > 0) drawStar(52, 21, r, SP, CY);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_kyanite_blade_16bit;
},
function(){
const wooden_pasta_drying_rack_16bit = (() => {
  // 生パスタを干す木製スタンド 12fps・48コマ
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
  const INK = rgb("#2c1b18");
  const WOOD = [rgb("#6e4424"), rgb("#9a6539"), rgb("#c69058"), rgb("#e6bc84"), rgb("#fae2b8")];
  const PAST = [rgb("#9c6210"), rgb("#cc8c1a"), rgb("#f0ba30"), rgb("#ffdc62"), rgb("#fff4a8")];
  const PBACK = [rgb("#7c4e0e"), rgb("#aa7218"), rgb("#cf9826")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) px(x, y, fn(x, y, ex, ey, r, t));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawArm(hx, hy, tx, ty, bright) {
    part(() => {
      cap(hx, hy, tx, ty, 1.45, (x, y, ex, ey) => {
        const shade = ey < -0.3 ? 3 : ey < 0.5 ? 2 : 1;
        return WOOD[Math.min(4, shade + (bright ? 1 : 0))];
      });
      // Rounded bead end-cap
      oval(tx, ty, 1.9, 1.9, (x, y, u, v) => {
        return (-u - v) > 0.4 ? WOOD[4] : (-u - v) > -0.4 ? WOOD[2] : WOOD[0];
      });
    }, INK);
  }
  function drawPastaStrand(ax, ay, len, swayAmp, ph, seed, isBack) {
    const pal = isBack ? PBACK : PAST;
    part(() => {
      // Draped ribbon of 3 clustered thin golden noodles
      for (let s = -1; s <= 1; s++) {
        const ox = s * 1.9;
        for (let k = 0; k <= len; k++) {
          const t = k / len;
          const sway = Math.sin(ph + seed + t * 1.8) * swayAmp * (t * t);
          const wave = Math.sin(t * 6.5 + seed + s) * 0.4;
          const pxX = ax + ox + sway + wave;
          const pxY = ay + k;
          const col = isBack
            ? pal[s === -1 ? 2 : s === 0 ? 1 : 0]
            : (s === -1 ? (t < 0.4 ? pal[4] : pal[3])
               : s === 0 ? (t < 0.6 ? pal[2] : pal[1])
               : pal[1]);
          px(pxX, pxY, col);
          if (s === 0 && !isBack) px(pxX + 1, pxY, pal[0]);
        }
      }
      // Curved draped saddle resting over top of peg
      oval(ax, ay, 2.7, 1.5, isBack ? pal[2] : pal[4]);
    }, INK);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const cx = 34, hubY = 20;

    // 8 radial arms in 3/4 ellipse perspective (angles around vertical axis)
    const armAngles = [
      Math.PI * 1.15, Math.PI * 1.38, Math.PI * 1.62, Math.PI * 1.85,
      Math.PI * 0.08, Math.PI * 0.34, Math.PI * 0.66, Math.PI * 0.92
    ];
    const arms = armAngles.map((a, idx) => ({
      a,
      idx,
      tx: cx + Math.cos(a) * 23,
      ty: hubY + Math.sin(a) * 7.5,
      depth: Math.sin(a)
    }));
    const backArms = arms.filter(o => o.depth < 0).sort((a, b) => a.depth - b.depth);
    const frontArms = arms.filter(o => o.depth >= 0).sort((a, b) => a.depth - b.depth);

    // Back-half radial pegs & draped pasta (behind central post)
    for (const o of backArms) {
      drawArm(cx, hubY, o.tx, o.ty, false);
      const pxMid = cx + (o.tx - cx) * 0.68;
      const pyMid = hubY + (o.ty - hubY) * 0.68;
      drawPastaStrand(pxMid, pyMid, 24, 3.0, ph, o.idx * 0.85, true);
    }

    // Round wooden pedestal base plate
    part(() => {
      oval(cx, 54, 17, 6.2, (x, y, u, v) => {
        return v > 0.35 ? WOOD[0] : v > -0.1 ? WOOD[1] : WOOD[2];
      });
      oval(cx, 52, 16.5, 5.2, (x, y, u, v) => {
        const l = -0.35 * u - 0.55 * v + 0.55;
        return WOOD[Math.max(1, Math.min(4, Math.floor(l * 4.4)))];
      });
      // Subtle circular wood-grain arc on base top
      for (let i = -9; i <= 9; i++) {
        px(cx + i, 53 + Math.round((i * i) / 55), WOOD[1]);
      }
    }, INK);

    // Central turned light-wood dowel pillar
    part(() => {
      cap(cx, 12, cx, 52, 2.7, (x, y, ex, ey) => {
        const nx = (x - cx) / 2.7;
        if (nx < -0.35) return WOOD[4];
        if (nx < 0.15) return WOOD[3];
        if (nx < 0.55) return WOOD[2];
        return WOOD[1];
      });
      // Hub collar ring where 8 pegs plug in
      oval(cx, hubY, 5.2, 3.0, (x, y, u, v) => {
        return (-u * 0.4 - v * 0.6) > 0.2 ? WOOD[4] : (-u * 0.4 - v * 0.6) > -0.2 ? WOOD[2] : WOOD[0];
      });
      // Cute rounded top finial knob
      oval(cx, 11, 3.8, 3.4, (x, y, u, v) => {
        const l = -0.45 * u - 0.6 * v + 0.55;
        return WOOD[Math.max(0, Math.min(4, Math.floor(l * 4.8)))];
      });
    }, INK);

    // Front-half radial pegs & fluttering golden fresh pasta ribbons
    for (const o of frontArms) {
      drawArm(cx, hubY, o.tx, o.ty, true);
      const pxMid = cx + (o.tx - cx) * 0.64;
      const pyMid = hubY + (o.ty - hubY) * 0.64;
      const len = o.depth > 0.5 ? 25 : 27;
      drawPastaStrand(pxMid, pyMid, len, 4.4, ph, o.idx * 0.65, false);
    }
    // Slight sunlit breeze glint dots sweeping past outer noodles
    const gx = 10 + ((f * 1.4) % 50);
    const gy = 34 + Math.round(Math.sin(ph + gx * 0.1) * 4);
    if (f % 16 < 10 && gx > 12 && gx < 56) {
      px(gx, gy, PAST[4]);
      px(gx + 1, gy, PAST[3]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pasta_drying_rack_16bit;
},
function(){
const nasal_speculum_tool_16bit = (() => {
  // 鼻腔を診察する銀の鼻鏡 12fps・48コマ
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
  const INK = rgb("#1b2130");
  const SIL = [
    rgb("#2e3a4c"), rgb("#4f617a"), rgb("#7e94ae"),
    rgb("#b2c6dc"), rgb("#e0edf8"), rgb("#ffffff")
  ];
  const BRASS = [rgb("#6e4e18"), rgb("#b8882c"), rgb("#f2cf68"), rgb("#fff2b2")];
  const SP = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) px(x, y, fn(x, y, ex, ey, r, t));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) {
          xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function curveStroke(pts, r, fn) {
    for (let i = 1; i < pts.length; i++) {
      cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, fn);
    }
  }
  function drawStar(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? SIL[3] : SP);
      px(cx, cy + i, Math.abs(i) === r ? SIL[3] : SP);
    }
    px(cx, cy, SP);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    // Smooth rhythmic squeeze cycle: 0 = relaxed closed, 1 = squeezed open beak
    const sq = 0.5 - 0.5 * Math.cos(ph);
    const sheenY = 58 - ((f * 1.9) % 52);
    const pxPivot = 34, pyPivot = 31;
    const hSpread = 16 - sq * 5.2;  // handles pinch inward on squeeze
    const bSpread = 2.6 + sq * 5.4; // beak blades open cleanly outward

    const steel = (x, y, ex, ey, r) => {
      const l = (-0.55 * ex - 0.65 * ey) / (r || 1);
      const band = Math.abs(y - sheenY) < 3.2 ? 1.5 : 0;
      const idx = Math.floor((l + 1) * 2.4 + band);
      return SIL[Math.max(0, Math.min(5, idx))];
    };

    // Leaf spring steel arch bridging inside the handles
    part(() => {
      const midY = 47 + (1 - sq) * 1.2;
      const pts = [
        [pxPivot - hSpread * 0.68, 43],
        [pxPivot - hSpread * 0.36, midY],
        [pxPivot, midY + 1.8],
        [pxPivot + hSpread * 0.36, midY],
        [pxPivot + hSpread * 0.68, 43]
      ];
      curveStroke(pts, 1.35, steel);
    }, INK);

    // Left handle & crossed right duckbill blade (back piece of box joint)
    part(() => {
      // Bowed left handle from bottom-left curving into central pivot
      const hPts = [
        [pxPivot - hSpread - 1, 56],
        [pxPivot - hSpread - 2, 47],
        [pxPivot - hSpread * 0.72, 38],
        [pxPivot - 2, pyPivot + 1],
        [pxPivot + 1, pyPivot - 1]
      ];
      curveStroke(hPts, 2.5, steel);
      // Right-angled beak blade extending upward from pivot
      const bx0 = pxPivot + 1, by0 = pyPivot - 2;
      const bx1 = pxPivot + bSpread, by1 = 10;
      const nx = bx1 - bx0, ny = by1 - by0;
      poly([
        [bx0 - 2.4, by0 + 1],
        [bx0 + nx * 0.45 - 2.5, by0 + ny * 0.45],
        [bx1 - 1.2, by1 + 2],
        [bx1 + 1.6, by1],
        [bx0 + nx * 0.55 + 2.8, by0 + ny * 0.55],
        [bx0 + 3.0, by0]
      ], (x, y) => {
        const inner = (x - (bx0 + (bx1 - bx0) * (by0 - y) / (by0 - by1 || 1)));
        const band = Math.abs(y - sheenY) < 3.0 ? 2 : 0;
        const base = inner < -0.5 ? 1 : inner < 0.8 ? 3 : 4;
        return SIL[Math.min(5, base + band)];
      });
      oval(bx1 + 0.2, by1 + 0.5, 2.0, 2.0, (x, y, u, v) => (-u - v > 0.2 ? SIL[5] : SIL[2]));
    }, INK);

    // Right handle & crossed left duckbill blade (front piece of box joint)
    part(() => {
      const hPts = [
        [pxPivot + hSpread + 1, 56],
        [pxPivot + hSpread + 2, 47],
        [pxPivot + hSpread * 0.72, 38],
        [pxPivot + 2, pyPivot + 1],
        [pxPivot - 1, pyPivot - 1]
      ];
      curveStroke(hPts, 2.5, steel);
      // Subtle grip ridges on lower outer handles
      for (let k = 0; k < 4; k++) {
        px(pxPivot + hSpread + 3, 45 + k * 2, SIL[0]);
      }
      // Left-angled beak blade extending upward
      const bx0 = pxPivot - 1, by0 = pyPivot - 2;
      const bx1 = pxPivot - bSpread, by1 = 10;
      const nx = bx1 - bx0, ny = by1 - by0;
      poly([
        [bx0 - 3.0, by0],
        [bx0 + nx * 0.55 - 2.8, by0 + ny * 0.55],
        [bx1 - 1.6, by1],
        [bx1 + 1.2, by1 + 2],
        [bx0 + nx * 0.45 + 2.5, by0 + ny * 0.45],
        [bx0 + 2.4, by0 + 1]
      ], (x, y) => {
        const inner = (x - (bx0 + (bx1 - bx0) * (by0 - y) / (by0 - by1 || 1)));
        const band = Math.abs(y - sheenY) < 3.0 ? 2 : 0;
        const base = inner < -0.7 ? 4 : inner < 0.6 ? 3 : 1;
        return SIL[Math.min(5, base + band)];
      });
      oval(bx1 - 0.2, by1 + 0.5, 2.0, 2.0, (x, y, u, v) => (-u - v > 0.2 ? SIL[5] : SIL[3]));
    }, INK);

    // Matching outer finger grip ridges on left handle
    for (let k = 0; k < 4; k++) {
      px(pxPivot - hSpread - 3, 45 + k * 2, SIL[0]);
    }

    // Center box-joint pivot boss + gleaming brass screw pin
    part(() => {
      oval(pxPivot, pyPivot, 4.4, 4.0, (x, y, u, v) => {
        const l = -0.5 * u - 0.55 * v + 0.45;
        return SIL[Math.max(1, Math.min(5, Math.floor(l * 5.2)))];
      });
      oval(pxPivot, pyPivot, 2.1, 2.1, (x, y, u, v) => {
        const l = -0.5 * u - 0.6 * v + 0.55;
        return BRASS[Math.max(0, Math.min(3, Math.floor(l * 3.8)))];
      });
      px(pxPivot - 1, pyPivot - 1, BRASS[3]);
    }, INK);

    // Metallic twinkle glints at open peak & pivot sheen
    if (f >= 20 && f <= 28) {
      const r = [0, 1, 2, 3, 3, 2, 1, 1, 0][f - 20];
      if (r > 0) drawStar(pxPivot - bSpread, 10, r);
    }
    if (f >= 6 && f <= 13) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][f - 6];
      if (r > 0) drawStar(pxPivot + 1, pyPivot - 2, r);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nasal_speculum_tool_16bit;
}
]);
