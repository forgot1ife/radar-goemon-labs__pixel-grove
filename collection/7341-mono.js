window.pixelBatch("7341-mono",[
function(){
const keyhole_mimic_locket_mono = (() => {
  // 小さな舌を出す黄金の錠前おばけ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawWing(side, cx, cy, flap) {
    const lift = flap * 10;
    const tips = [
      [cx + side * 26, cy - 15 - lift],
      [cx + side * 30, cy - 5 - lift * 0.6],
      [cx + side * 25, cy + 5 - lift * 0.25],
      [cx + side * 19, cy + 14 + lift * 0.1]
    ];
    part(() => {
      // Three layered feathered wing tips fanning out cleanly
      for (let f = 2; f >= 0; f--) {
        const ty = tips[f][1];
        const tx = tips[f][0];
        const by = cy + (f - 1) * 7;
        poly([
          [cx, by - 5],
          [tx, ty - 3],
          [tx + side * 2, ty + 3],
          [cx, by + 6]
        ], (x, y) => {
          const u = Math.abs(x - cx) / 28;
          let dark = 0.08 + f * 0.18 + (1 - u) * 0.18;
          if (y < ty + 1) dark = 0.0; // crisp white feather top highlight
          return bayer(x, y) < dark ? K : W;
        });
        line(cx + side * 2, by + 4, tx - side * 2, ty + 2, K, 1);
      }
    }, K, 2);
  }

  function drawShackle(cy, openAmt) {
    // Heavy tubular arched steel shackle, lifting & tilting open around right pivot
    const lift = openAmt * 10;
    part(() => {
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const a = Math.PI + (i / steps) * Math.PI;
        const x = 78 + Math.cos(a) * 23;
        const y = cy - 12 - lift + Math.sin(a) * 24;
        oval(x, y, 5.5, 5.5, (px0, py0) => {
          const u = (px0 - x) / 5.5;
          const v = (py0 - y) / 5.5;
          let dark = 0.28 + u * 0.25 + v * 0.35;
          if (v < -0.35 && u < 0.25) dark = 0.0; // polished top steel rim
          return bayer(px0, py0) < dark ? K : W;
        });
      }
      // Vertical steel legs descending into body sockets
      for (let y = cy - 12 - lift; y <= cy + (openAmt > 0.2 ? 0 : 12); y++) {
        // Left leg lifts free when open!
        for (let dx = -5; dx <= 5; dx++) {
          px(55 + dx, y, dx < -1 ? W : (bayer(55 + dx, y) < 0.65 ? K : W));
        }
      }
      for (let y = cy - 12 - lift; y <= cy + 12; y++) {
        // Right hinge leg always anchored inside socket
        for (let dx = -5; dx <= 5; dx++) {
          px(101 + dx, y, dx < -1 ? W : (bayer(101 + dx, y) < 0.65 ? K : W));
        }
      }
    }, K, 3);
  }

  function render(t) {
    const ph = t / 48;
    const bob = Math.sin(ph * Math.PI * 2) * 5.0;
    const flap = Math.sin(ph * Math.PI * 4); // brisk double flap per loop!
    const openAmt = Math.max(0, Math.sin(ph * Math.PI * 4)); // clacks open twice per loop
    const tongueWag = Math.sin(ph * Math.PI * 4 + 0.8) * 3.0;
    const cy = 84 + bob;

    // Silver mini wings behind padlock body
    drawWing(-1, 46, cy + 2, flap);
    drawWing( 1, 110, cy + 2, flap);

    // Arched steel shackle popping open & shut
    drawShackle(cy - 20, openAmt);

    // Main antique golden padlock body (thick rounded woodcut block!)
    part(() => {
      for (let y = Math.round(cy - 26); y <= Math.round(cy + 40); y++) {
        const v = (y - (cy - 26)) / 66;
        let hw = 34;
        if (v < 0.14) hw = 28 + (v / 0.14) * 6;
        else if (v > 0.82) hw = 34 - ((v - 0.82) / 0.18) * 10;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const u = (x - 78) / 34;
          // Brushed brass woodcut halftone shading (luminous warm gold!)
          let dark = 0.16 + v * 0.24 + Math.max(0, u + 0.14) * 0.28;
          // Bright crisp white bevel along top and left flank
          if (v < 0.16 && u < 0.45) dark = 0.0;
          else if (u < -0.70 && v < 0.78) dark = 0.04;
          // Beveled lower plate shadow & corner hatch
          if (v > 0.80) dark = Math.min(0.82, dark + 0.24);
          if (u > 0.48 && ((x + y) & 3) === 0) dark = Math.min(0.88, dark + 0.26);
          px(x, y, bayer(x, y) < dark ? K : W);
        }
      }
      // Decorative embossed bevel rim inset
      line(50, cy - 20, 106, cy - 20, W, 2);
      line(49, cy - 18, 49, cy + 28, W, 1);
      line(55, cy + 36, 101, cy + 36, W, 1);
      // Four tiny antique brass rivets at corners
      for (const [rx, ry] of [[54, cy - 16], [102, cy - 16], [55, cy + 27], [101, cy + 27]]) {
        oval(rx, ry, 2.5, 2.5, K);
        px(rx - 1, ry - 1, W);
      }

      // Expressive fierce angled eyes & dark arched brows!
      for (const side of [-1, 1]) {
        const ex = 78 + side * 16;
        const ey = cy - 4;
        // White sclera socket
        rect(ex - 6, ey - 4, 12, 8, W);
        // Dark fierce brow bar slanted inward
        line(ex - side * 7, ey - 2, ex + side * 7, ey - 6, K, 3);
        // Sharp ink pupil looking playfully slightly right/left
        const look = Math.round(Math.sin(ph * Math.PI * 2) * 2);
        rect(ex - 2 + look, ey - 1, 4, 5, K);
        px(ex - 1 + look, ey, W);
        // Lower lid ink line
        line(ex - 6, ey + 4, ex + 6, ey + 4, K, 1);
      }

      // Iconic black keyhole mouth/nose cavity
      oval(78, cy + 9, 8.2, 8.0, K);
      poly([[72, cy + 12], [84, cy + 12], [86, cy + 27], [70, cy + 27]], K);
      // Crisp bright white keyhole rim edge highlight
      line(71, cy + 27, 85, cy + 27, W, 1);

      // Mischievous wagging bright tongue sticking out from lower keyhole!
      const tx = 78 + tongueWag;
      const ty = cy + 21;
      oval(tx, ty + 3, 5.2, 7.2, (x, y) => {
        const u = (x - tx) / 5.2;
        return bayer(x, y) < (u > 0.45 ? 0.45 : 0.0) ? K : W;
      });
      line(tx, ty - 2, tx, ty + 5, K, 1);
    }, K, 3);

    // Cute mischievous corner sparkle when shackle snaps open
    if (openAmt > 0.6) {
      const r = Math.round(3 + (openAmt - 0.6) * 8);
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(108 + i, cy - 36, W);
          px(108, cy - 36 + i, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return keyhole_mimic_locket_mono;
},
function(){
const electric_lint_vacuum_dock_mono = (() => {
  // 充電台付きの電動糸くず吸引器　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(t) {
    const ph = t / 48;
    const vib = Math.sin(ph * Math.PI * 16) * 0.7; // brisk fine motor hum
    const ledOn = Math.sin(ph * Math.PI * 2) > 0;

    // 1. Dark angled charging dock stand at bottom-right (matches approved 16bit!)
    part(() => {
      // Rear tall cradle spine supporting handheld vacuum tail
      poly([
        [98, 60], [128, 64], [134, 128], [96, 128]
      ], (x, y) => {
        const u = (x - 96) / 38;
        let dark = 0.68 + u * 0.25;
        if (u < 0.14) dark = 0.18;
        return bayer(x, y) < dark ? K : W;
      });
      // Solid wide horizontal charging footplate
      poly([
        [44, 114], [134, 110], [138, 128], [130, 134], [48, 134], [40, 126]
      ], (x, y) => {
        const v = (y - 110) / 24;
        const u = (x - 40) / 98;
        let dark = 0.56 + v * 0.34 + u * 0.14;
        // Crisp bright white top ledge highlight
        if (v < 0.22) dark = 0.08;
        else if (v > 0.76) dark = 0.90;
        return bayer(x, y) < dark ? K : W;
      });
      // Status indicator slot on dock front
      rect(86, 120, 18, 5, ledOn ? W : (x, y) => bayer(x, y) < 0.45 ? K : W);
      line(46, 116, 128, 113, W, 1);
    }, K, 3);

    // 2. Rounded mint-equivalent handheld lint vacuum nested into stand facing LEFT
    const vy = vib;
    part(() => {
      // Top curved ergonomic handle arch
      for (let i = 0; i <= 32; i++) {
        const a = Math.PI + (i / 32) * Math.PI * 0.95;
        const hx = 92 + Math.cos(a) * 21;
        const hy = 46 + vy + Math.sin(a) * 20;
        oval(hx, hy, 6.2, 6.2, (x, y) => {
          const v = (y - (hy - 6)) / 12;
          let dark = 0.08 + v * 0.40;
          if (v < 0.26) dark = 0.0;
          return bayer(x, y) < dark ? K : W;
        });
      }
      // Power thumb button on top of handle
      rect(77, 24 + vy, 12, 4, W);

      // Main bulbous streamlined body tapering from back motor cylinder to front nozzle
      poly([
        [44, 52 + vy], [76, 42 + vy], [110, 48 + vy], [118, 66 + vy],
        [108, 92 + vy], [74, 96 + vy], [44, 88 + vy]
      ], (x, y) => {
        const u = (x - 44) / 74;
        const v = (y - (42 + vy)) / 54;
        // Fresh mint-green woodcut tone: airy light upper dome, crisp mid halftone curve
        let dark = 0.14 + v * 0.34 + Math.max(0, u - 0.3) * 0.28;
        // Bright specular white highlight crest across top curve
        if (v < 0.24 && u > 0.18 && u < 0.78) dark = 0.0;
        // Underside shadow tuck
        if (v > 0.72) dark = Math.min(1, dark + 0.32);
        return bayer(x, y) < dark ? K : W;
      });
      // Rounded front motor belly dome
      oval(94, 70 + vy, 24, 22, (x, y) => {
        const u = (x - 94) / 24, v = (y - (70 + vy)) / 22;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.45 * u - 0.55 * v + 0.70 * z;
        let dark = Math.max(0, (0.58 - lit) * 0.85);
        if (u > -0.55 && u < 0.2 && v < -0.25) dark = 0.0;
        return bayer(x, y) < dark ? K : W;
      });
      // Clear dust chamber bevel seam & vent louvers
      line(66, 46 + vy, 66, 92 + vy, K, 2);
      line(68, 48 + vy, 68, 90 + vy, W, 1);
      for (let i = 0; i < 4; i++) {
        line(88 + i * 5, 62 + vy, 86 + i * 5, 76 + vy, K, 2);
      }
      // Small arched handle negative-space cutout opening
      oval(89, 44 + vy, 11, 7.5, 0);
      // Redraw clean dark inner cutout rim
      oval(89, 44 + vy, 9, 5.5, 0);

      // Front tapered dark nozzle head facing LEFT
      poly([
        [34, 48 + vy], [52, 50 + vy], [52, 92 + vy], [34, 96 + vy], [29, 88 + vy], [29, 56 + vy]
      ], (x, y) => {
        const u = (x - 29) / 23;
        const v = (y - (48 + vy)) / 48;
        let dark = 0.58 + v * 0.28 + u * 0.14;
        if (v < 0.14) dark = 0.12;
        return bayer(x, y) < dark ? K : W;
      });

      // Recessed dark suction intake slot with SPINNING striped lint roller brush!
      for (let y = 55; y <= 88; y++) {
        for (let x = 32; x <= 42; x++) {
          const u = (x - 32) / 10;
          // Helical rotating diagonal brush stripes driven by animation phase!
          const stripe = Math.sin((y * 0.55 + ph * Math.PI * 16)) > 0.15;
          if (u < 0.18 || u > 0.85) px(x, y + vy, K);
          else px(x, y + vy, stripe ? W : K);
        }
      }
    }, K, 3);

    // Clear hollow cutout inside handle (transparent so background shows through!)
    oval(90, 42 + vy, 9, 5, 0);
    // Crisp dark outline ring inside handle opening
    for (let a = 0; a < 36; a++) {
      const ang = a / 36 * Math.PI * 2;
      px(90 + Math.cos(ang) * 9.5, 42 + vy + Math.sin(ang) * 5.5, K);
      px(90 + Math.cos(ang) * 10.5, 42 + vy + Math.sin(ang) * 6.5, K);
    }

    // 3. Animated crisp white ink-outlined suction wind streaks & tumbling lint specks flying into nozzle!
    for (let i = 0; i < 3; i++) {
      const w = (ph * 2 + i * 0.33) % 1;
      const sx = 12 + w * 18;
      const sy = 58 + i * 13 + Math.sin((w + i) * Math.PI * 2) * 3;
      const len = 7 + (1 - w) * 6;
      if (w < 0.90) {
        part(() => {
          line(sx, sy, Math.min(28, sx + len), sy + (72 - sy) * 0.15, W, 2);
        }, K, 1);
      }
    }
    // Cute tiny swirling lint puff beads sucked inward
    for (let i = 0; i < 2; i++) {
      const w = (ph * 2.5 + i * 0.5) % 1;
      const lx = 11 + w * 18;
      const ly = 64 + i * 16 - Math.sin(w * Math.PI) * 5;
      if (w < 0.88) {
        part(() => {
          oval(lx, ly, 2.2, 2.2, W);
        }, K, 1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_lint_vacuum_dock_mono;
},
function(){
const bookbinder_bone_folder_mono = (() => {
  // 紙に折り目をつける白い折りべら　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const hw = Math.floor(w / 2);
        for (let dy = -hw; dy <= hw; dy++) for (let dx = -hw; dx <= hw; dx++) px(x + dx, y + dy, c);
      }
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static isometric closed clothbound book base (matching approved 16bit!)
  const base = new Uint32Array(N * N);
  main.fill(0);

  // Isometric corners
  const BL = [23, 108]; // left-front spine corner
  const BF = [67, 134]; // bottom-front corner
  const BR = [125, 97]; // right corner
  const BT = [81, 71];  // back-top corner

  part(() => {
    // 1. Thick lower stacked white paper block visible on right-front edge
    poly([BF, BR, [BR[0], BR[1] + 12], [BF[0], BF[1] + 12]], (x, y) => {
      // Crisp horizontal stacked page engraving lines
      const rel = y - (BF[1] + (x - BF[0]) * (BR[1] - BF[1]) / (BR[0] - BF[0]));
      if (Math.abs(rel - 3) < 0.7 || Math.abs(rel - 6.5) < 0.7 || Math.abs(rel - 10) < 0.7) return K;
      return bayer(x, y) < 0.14 ? K : W;
    });
    // Rounded dark cloth spine binding wrapping around lower-left edge
    poly([BL, BF, [BF[0], BF[1] + 13], [BL[0] + 2, BL[1] + 13]], (x, y) => {
      const u = (x - BL[0]) / (BF[0] - BL[0]);
      let dark = 0.65 + u * 0.25;
      if (((x + y) & 3) === 0) dark = Math.min(1, dark + 0.25);
      return bayer(x, y) < dark ? K : W;
    });
    // Crisp dark bottom cover lip under pages
    line(BF[0], BF[1] + 12, BR[0], BR[1] + 12, K, 2);

    // 2. Main flat angled book cover (rich linen cross-hatch halftone!)
    poly([BL, BT, BR, BF], (x, y) => {
      const u = (x - 23) / 102;
      const v = (y - 71) / 63;
      let dark = 0.44 + u * 0.16 + v * 0.16;
      // Subtle linen bookcloth weave cross-hatch
      if (((x & 3) === 0 && (y & 1) === 0) || ((y & 3) === 0 && (x & 1) === 0)) dark = Math.min(1, dark + 0.22);
      // Bright crisp top edge chamfer highlight
      const dTop = Math.abs((y - BL[1]) - (BT[1] - BL[1]) * (x - BL[0]) / (BT[0] - BL[0]));
      if (x < BT[0] && dTop < 3.5) dark = 0.06;
      return bayer(x, y) < dark ? K : W;
    });

    // Embossed crisp white spine fold crease line along left side
    line(BL[0] + 8, BL[1] - 3, BF[0] + 9, BF[1] - 4, W, 2);
    line(BL[0] + 5, BL[1] - 1, BF[0] + 6, BF[1] - 2, K, 2);
    // Crisp front corner highlight
    line(BF[0], BF[1] - 1, BR[0] - 2, BR[1] - 1, W, 1);
  }, K, 3);

  base.set(main);

  // Smooth ivory bone folder sliding diagonally across the crease!
  function drawBoneFolder(slide, glintPos) {
    // Axis from lower-left narrow tip to upper-right smooth rounded handle
    const dx = 0.72, dy = -0.69;
    const nx = 0.69, ny = 0.72;
    const ax = 48 + dx * slide;
    const ay = 95 + dy * slide;
    const len = 90;

    // Soft cast shadow on the book cover underneath bone folder
    part(() => {
      for (let s = 2; s <= len - 4; s += 1.0) {
        const t = s / len;
        const hw = t < 0.2 ? 3.5 + t * 28 : (t > 0.85 ? 10.5 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.85) / 0.15, 2))) : 9.1 + t * 1.4);
        const cx = ax + dx * s + 5;
        const cy = ay + dy * s + 10;
        if (cx < 120 && cy < 130 && cy > 74) {
          for (let w = -hw; w <= hw; w += 1.5) {
            const sx = cx + nx * w, sy = cy + ny * w;
            if (bayer(Math.round(sx), Math.round(sy)) < 0.72) px(sx, sy, K);
          }
        }
      }
    }, 0, 0);

    // Ivory polished bone folder body
    part(() => {
      for (let s = 0; s <= len; s += 0.65) {
        const t = s / len; // 0 rounded tip -> 1 rounded handle end
        let hw;
        if (t < 0.12) {
          const u = (0.12 - t) / 0.12;
          hw = 7.6 * Math.sqrt(Math.max(0, 1 - u * u));
        } else if (t < 0.86) {
          hw = 7.6 + (t - 0.12) / 0.74 * 3.8;
        } else {
          const u = (t - 0.86) / 0.14;
          hw = 11.4 * Math.sqrt(Math.max(0, 1 - u * u));
        }
        const cx = ax + dx * s;
        const cy = ay + dy * s;
        for (let w = -hw; w <= hw; w += 0.65) {
          const x = cx + nx * w;
          const y = cy + ny * w;
          const u = w / Math.max(0.8, hw); // -1 upper sunlit edge .. +1 lower bevel edge
          let dark = 0.0;
          if (u > 0.35) {
            // Smooth warm ivory underside bevel shading
            dark = (u - 0.35) * 0.68;
          } else if (u < -0.78) {
            dark = 0.0;
          } else if (t > 0.05 && t < 0.94 && u > -0.15 && u < 0.25) {
            // Subtle traveling specular sheen along bone ridge
            const dg = Math.abs(t - glintPos);
            dark = dg < 0.10 ? 0.0 : 0.06;
          }
          // Subtle longitudinal bone fiber engraving stipple near lower edge
          if (u > 0.58 && ((Math.round(s) & 3) === 0)) dark = Math.min(1, dark + 0.16);
          px(x, y, bayer(Math.round(x), Math.round(y)) < dark ? K : W);
        }
      }
      // Crisp engraved specular ridge highlight line along sunlit upper curve
      const r0x = ax + dx * 12 - nx * 4, r0y = ay + dy * 12 - ny * 4;
      const r1x = ax + dx * 76 - nx * 5.5, r1y = ay + dy * 76 - ny * 5.5;
      line(r0x, r0y, r1x, r1y, W, 2);

      // Subtle bevel edge separation line running near lower curve
      const e0x = ax + dx * 18 + nx * 4.5, e0y = ay + dy * 18 + ny * 4.5;
      const e1x = ax + dx * 72 + nx * 6.5, e1y = ay + dy * 72 + ny * 6.5;
      line(e0x, e0y, e1x, e1y, (x, y) => bayer(x, y) < 0.48 ? K : W, 1);
    }, K, 3);
  }

  function render(t) {
    main.set(base);
    const ph = t / 48;
    const sweep = Math.sin(ph * Math.PI * 2);
    const slide = sweep * 11;
    const glintPos = 0.20 + (0.5 + 0.5 * sweep) * 0.62;

    drawBoneFolder(slide, glintPos);

    // Crisp traveling shine star twinkling along the ivory blade & pressed crease!
    if (Math.abs(sweep) > 0.25) {
      const sp = 0.5 + 0.5 * Math.sin(ph * Math.PI * 4);
      const sx = 44 + 0.72 * slide - 2;
      const sy = 99 - 0.69 * slide + 2;
      const r = Math.round(3 + sp * 5);
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(sx + i, sy, W);
          px(sx, sy + i, W);
        }
      }, K, 1);
    }
    // Second dainty gleam sliding along handle crest
    const gx = 48 + 0.72 * (slide + glintPos * 85) - 4;
    const gy = 95 - 0.69 * (slide + glintPos * 85) - 4;
    if (Math.sin(ph * Math.PI * 2) > 0.35) {
      part(() => {
        for (let i = -5; i <= 5; i++) {
          px(gx + i, gy, W);
          px(gx, gy + i, W);
        }
        px(gx - 1, gy - 1, W); px(gx + 1, gy + 1, W);
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bookbinder_bone_folder_mono;
},
function(){
const thunder_drum_gauntlet_mono = (() => {
  // 雷紋を刻んだ赤銅の打撃籠手　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute heavy diagonal copper armored gauntlet (matching approved 16bit orientation!)
  const base = new Uint32Array(N * N);
  main.fill(0);

  // 1. Armored curled fingers along upper-right ridge
  const fingers = [
    [90, 44, 12, 10],
    [102, 54, 12, 10],
    [110, 66, 11, 10],
    [114, 79, 10, 9]
  ];
  for (const [fx, fy, rx, ry] of fingers) {
    part(() => {
      oval(fx, fy, rx, ry, (x, y) => {
        const u = (x - fx) / rx, v = (y - fy) / ry;
        let dark = 0.28 + u * 0.32 + v * 0.36;
        if (v < -0.35 && u < 0.25) dark = 0.04;
        return bayer(x, y) < dark ? K : W;
      });
    }, K, 3);
  }

  // 2. Heavy bronze forearm cuff + flanged wrist rim at bottom-left
  part(() => {
    poly([
      [28, 108], [62, 68], [108, 92], [72, 134]
    ], (x, y) => {
      const u = (x - 28) / 80;
      const v = (y - 68) / 66;
      let dark = 0.44 + v * 0.30 + u * 0.14;
      // Rich copper engraving diagonal hatch texture
      if (((x - y) & 3) === 0 && v > 0.3) dark = Math.min(1, dark + 0.28);
      if (v < 0.22 && u > 0.15) dark = 0.14;
      return bayer(x, y) < dark ? K : W;
    });
    // Dark recessed wrist cavity at bottom-left cuff opening
    poly([[28, 108], [46, 128], [68, 134], [52, 112]], (x, y) => bayer(x, y) < 0.88 ? K : W);
    // Crisp bright white cuff edge separation trim
    line(34, 105, 68, 131, W, 2);
  }, K, 3);

  // 3. Broad copper plated back-of-hand armor dome
  part(() => {
    poly([
      [56, 70], [88, 38], [116, 62], [116, 86], [84, 108], [56, 92]
    ], (x, y) => {
      const u = (x - 56) / 60;
      const v = (y - 38) / 70;
      let dark = 0.32 + u * 0.26 + v * 0.28;
      // Crisp bright bevel ridge along upper knuckle curve
      if (v < 0.24 && u < 0.65) dark = 0.05;
      // Engraved directional armor hatch along shadow flank
      if (u + v > 1.15 && ((x + y) & 3) === 0) dark = Math.min(1, dark + 0.32);
      return bayer(x, y) < dark ? K : W;
    });
    // Riveted knuckle divider seam
    line(82, 46, 110, 74, K, 2);
    line(80, 48, 108, 76, W, 1);
    // Brass corner rivets
    for (const [rx, ry] of [[65, 112], [75, 122], [90, 96], [62, 76]]) {
      oval(rx, ry, 2.5, 2.5, W);
    }
  }, K, 3);

  // 4. Lower-right golden-trimmed armored lip bar
  part(() => {
    poly([[84, 108], [114, 86], [118, 92], [88, 116]], (x, y) => bayer(x, y) < 0.14 ? K : W);
    line(85, 108, 114, 87, K, 1);
  }, K, 2);

  base.set(main);

  // Raised golden square thunder-drum plaque on back of hand with engraved spiral thunder-crest!
  function drawCrest(glow) {
    part(() => {
      // Raised gold square frame rotated slightly along gauntlet plane
      const plate = [[61, 72], [87, 57], [103, 78], [77, 94]];
      poly(plate, (x, y) => {
        if (glow > 0.65) return W;
        return bayer(x, y) < 0.16 ? K : W;
      });
      // Recessed inner dark copper square showing bright thunder-spiral!
      const inner = [[67, 73], [86, 62], [97, 77], [78, 89]];
      poly(inner, (x, y) => bayer(x, y) < (glow > 0.5 ? 0.55 : 0.88) ? K : W);
      // Iconic bold white spiral thunder-crest (raimon meander)
      line(72, 75, 85, 68, W, 2);
      line(85, 68, 91, 77, W, 2);
      line(91, 77, 78, 84, W, 2);
      line(78, 84, 74, 77, W, 2);
      line(74, 77, 81, 73, W, 2);
    }, K, 2);
  }

  function drawBolt(pts) {
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], W, 2);
      }
    }, K, 1);
  }

  function render(t) {
    main.set(base);
    const ph = t / 48;
    const pulse = 0.5 + 0.5 * Math.sin(ph * Math.PI * 4);
    const crestGlow = pulse;

    drawCrest(crestGlow);

    // Top signature zigzag lightning horn discharging off upper knuckle ridge (matches 16bit!)
    const sway = Math.round(Math.sin(ph * Math.PI * 8) * 3);
    if (ph < 0.85) {
      drawBolt([
        [89, 44],
        [85 + sway, 32],
        [93 - sway, 26],
        [87 + sway, 17]
      ]);
    }

    // Secondary crackle sparks dancing across spiral crest & lower forearm
    const sp = t % 24;
    if (sp < 8) {
      drawBolt([[66, 68], [58, 60], [63, 53]]);
    } else if (sp < 16) {
      drawBolt([[104, 62], [116, 56], [122, 48]]);
    } else {
      drawBolt([[96, 86], [108, 92], [114, 98]]);
    }

    // Tiny electric diamond spark stars blinking near crest corners
    if (pulse > 0.55) {
      const r = Math.round(3 + (pulse - 0.55) * 6);
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(76 + i, 56, W);
          px(76, 56 + i, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunder_drum_gauntlet_mono;
},
function(){
const iced_grapefruit_tonic_mono = (() => {
  // 二層が綺麗なグレープフルーツ炭酸　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawIceCube(cx, cy, size, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const r = size;
    const pts = [
      [cx + (-r) * c - (-r) * s, cy + (-r) * s + (-r) * c],
      [cx + ( r) * c - (-r) * s, cy + ( r) * s + (-r) * c],
      [cx + ( r) * c - ( r) * s, cy + ( r) * s + ( r) * c],
      [cx + (-r) * c - ( r) * s, cy + (-r) * s + ( r) * c]
    ];
    part(() => {
      poly(pts, (x, y) => {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        let dark = 0.0;
        if (dx > 0.25 && dy > 0.15) dark = 0.28;
        else if (dy > 0.48) dark = 0.18;
        return bayer(x, y) < dark ? K : W;
      });
      // Crisp bright white top-left inner bevel
      line(pts[0][0] + 2, pts[0][1] + 2, pts[1][0] - 2, pts[1][1] + 2, W, 1);
    }, K, 1);
  }

  function render(t) {
    const ph = t / 48;
    const iceBob = Math.sin(ph * Math.PI * 2) * 1.8;

    // 1. Classic grapefruit wheel slice perched on upper-right rim (behind glass front lip)
    part(() => {
      const gx = 104, gy = 40;
      // Dark textured rind outer ring
      oval(gx, gy, 21, 21, (x, y) => bayer(x, y) < 0.72 ? K : W);
      // Thick pure white pith ring
      oval(gx, gy, 17, 17, W);
      // Juicy segmented pulp interior (rich halftone ruby-pink equivalent!)
      oval(gx, gy, 14, 14, (x, y) => {
        const dx = x - gx, dy = y - gy;
        const a = Math.atan2(dy, dx);
        // Radial pith segment membranes
        const seg = Math.abs(((a / (Math.PI / 4)) + 8) % 1 - 0.5);
        if (seg > 0.41) return W;
        return bayer(x, y) < 0.42 ? K : W;
      });
      oval(gx, gy, 2.2, 2.2, W);
    }, K, 3);

    // 2. Bent striped drinking straw emerging from upper-left!
    part(() => {
      // Horizontal/angled tip top-left
      const straw = [
        [45, 42], [45, 19], [58, 16], [60, 22], [53, 24], [53, 42]
      ];
      poly(straw, (x, y) => {
        return (((x + y) >> 2) & 1) ? K : W;
      });
    }, K, 2);

    // 3. Tall clear highball glass body centered slightly left (x=37..101, y=34..136)
    part(() => {
      const topY = 34, botY = 134;
      for (let y = topY; y <= botY; y++) {
        const frac = (y - topY) / (botY - topY);
        const hw = 32 - frac * 3.5; // slight graceful taper
        for (let x = Math.round(69 - hw); x <= Math.round(69 + hw); x++) {
          const u = (x - 69) / hw; // -1..1
          const inner = Math.abs(u) < 0.88 && y < 126;

          if (!inner) {
            // Thick clear glass wall & heavy refracting base slab!
            let dark = 0.08;
            if (y >= 126) dark = y < 129 ? 0.55 : (u > 0.35 ? 0.42 : 0.14);
            else if (u > 0.88) dark = 0.28;
            px(x, y, bayer(x, y) < dark ? K : W);
          } else if (y < 44) {
            // Open airy air gap above tonic water meniscus
            px(x, y, W);
          } else if (y < 83) {
            // Upper sparkling clear tonic layer (crisp pale white with ultra-delicate ripple sheen)
            let dark = Math.abs(u) > 0.68 ? 0.12 : 0.0;
            // Subtle straw shadow seen through clear tonic
            if (x > 46 && x < 54 && y < 80) {
              dark = (((x + y) >> 2) & 1) ? 0.48 : 0.0;
            }
            px(x, y, bayer(x, y) < dark ? K : W);
          } else {
            // Lower rich ruby-pink grapefruit juice layer! (balanced 40-62% halftone woodcut)
            const layerV = (y - 83) / 43;
            let dark = 0.34 + layerV * 0.28 + Math.max(0, u) * 0.16;
            // Bright crisp frothy pink-white separation line at meniscus boundary
            if (y < 86) dark = 0.0;
            else if (y < 89) dark = 0.18;
            // Bright vertical glass reflection streak on left wall even through dark juice
            if (u > -0.78 && u < -0.58) dark = Math.max(0, dark - 0.36);
            px(x, y, bayer(x, y) < dark ? K : W);
          }
        }
      }

      // Crisp thick liquid surface meniscus oval
      oval(69, 44, 29, 3.8, W);
      line(41, 44, 97, 44, (x, y) => bayer(x, y) < 0.32 ? K : W, 1);

      // Subtle two-layer gradient transition wave band right at y=83
      for (let x = 42; x <= 96; x++) {
        const wy = 83 + Math.round(Math.sin((x * 0.18) + ph * Math.PI * 2) * 1.2);
        px(x, wy, W);
        if ((x & 1) === 0) px(x, wy + 1, K);
      }
      // Thick glass rim top ellipse
      for (let a = 0; a < 64; a++) {
        const ang = a / 64 * Math.PI * 2;
        px(69 + Math.cos(ang) * 31.5, 34 + Math.sin(ang) * 4.2, K);
      }
    }, K, 3);

    // 4. Floating translucent ice cubes gently bobbing in upper tonic layer
    drawIceCube(58, 56 + iceBob, 8.2, -0.22);
    drawIceCube(79, 53 - iceBob * 0.8, 7.6, 0.28);
    drawIceCube(71, 70 + iceBob * 0.6, 7.8, -0.10);

    // Re-draw crisp continuous vertical white glass reflection streaks OVER liquid & cubes!
    line(44, 46, 46, 120, W, 2);
    line(92, 50, 90, 118, W, 1);

    // 5. Animated fizzy bubbles continually rising from the two-layer boundary (y=84 -> 44)!
    const bubbles = [
      { x: 52, ph: 0.00, r: 2.2 },
      { x: 64, ph: 0.18, r: 1.8 },
      { x: 74, ph: 0.36, r: 2.4 },
      { x: 84, ph: 0.54, r: 1.8 },
      { x: 59, ph: 0.72, r: 2.0 },
      { x: 80, ph: 0.88, r: 1.6 }
    ];
    for (const b of bubbles) {
      const k = (ph * 2 + b.ph) % 1;
      const by = 85 - k * 41;
      const bx = b.x + Math.sin((k + b.ph) * Math.PI * 4) * 2.2;
      if (by > 44 && by < 85) {
        part(() => {
          oval(bx, by, b.r, b.r, W);
        }, K, 1);
      }
    }

    // Crisp glass sparkle twinkling on upper rim
    const sp = Math.sin(ph * Math.PI * 4);
    if (sp > 0.35) {
      const r = Math.round(2 + (sp - 0.35) * 6);
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(38 + i, 44, W);
          px(38, 44 + i, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_grapefruit_tonic_mono;
},
function(){
const night_greenhouse_firefly_mono = (() => {
  // 蛍が舞う夜のガラス温室風景　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
    const a = rx + 0.3, b = ry + 0.3;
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
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function inRoundedBadge(x, y, margin, rad) {
    const lo = margin, hi = N - 1 - margin;
    if (x < lo || x > hi || y < lo || y > hi) return -1;
    const cx = x < lo + rad ? lo + rad : (x > hi - rad ? hi - rad : x);
    const cy = y < lo + rad ? lo + rad : (y > hi - rad ? hi - rad : y);
    const d = Math.hypot(x - cx, y - cy);
    if (cx !== x && cy !== y) {
      if (d > rad) return -1;
      return rad - d;
    }
    return Math.min(x - lo, hi - x, y - lo, hi - y);
  }

  // Precompute the entire rich woodcut night greenhouse diorama inside a crisp rounded frame!
  const base = new Uint32Array(N * N);
  const STARS = [
    [58, 28], [72, 24], [98, 26], [116, 30], [124, 46],
    [106, 40], [32, 62], [52, 48], [128, 66], [26, 46],
    [66, 38], [88, 32], [112, 54], [46, 22]
  ];

  // Fill deep dramatic night sky + rounded woodcut border
  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const d = inRoundedBadge(x, y, 14, 22);
      if (d < 0) continue;
      if (d < 3.6) {
        base[y * N + x] = K;
      } else if (d < 5.0) {
        // Subtle crisp white inner engraved keyline around night frame
        base[y * N + x] = W;
      } else if (d < 6.4) {
        base[y * N + x] = K;
      } else {
        // Dramatic nocturnal woodcut sky gradient: dense ink top, rich Bayer dusk horizon
        const skyV = (y - 20) / 96;
        let dark = 0.96 - Math.max(0, skyV - 0.15) * 0.42;
        // Subtle soft glowing halo radiating behind glasshouse dome!
        const gDist = Math.hypot((x - 78) / 48, (y - 78) / 42);
        if (gDist < 1.35) dark = Math.max(0.46, dark - (1.35 - gDist) * 0.34);
        base[y * N + x] = bayer(x, y) < dark ? K : W;
      }
    }
  }

  // Tiny pinprick stars in deep ink sky
  main.set(base);
  for (const [sx, sy] of STARS) {
    if (inRoundedBadge(sx, sy, 20, 18) > 0) px(sx, sy, W);
  }

  // Glowing pure white crescent moon tucked in upper-left sky (matches 16bit!)
  for (let y = 26; y <= 50; y++) {
    for (let x = 28; x <= 52; x++) {
      const dOuter = Math.hypot(x - 41, y - 38);
      const dCut = Math.hypot(x - 46, y - 35);
      if (dOuter <= 10.5 && dCut >= 8.8) px(x, y, W);
    }
  }

  // Background silhouette distant treeline hills
  for (let x = 21; x < 135; x++) {
    const hillY = 92 + Math.sin(x * 0.08) * 5 + Math.cos(x * 0.21) * 3;
    for (let y = Math.round(hillY); y < 126; y++) {
      if (inRoundedBadge(x, y, 20, 18) > 0) {
        px(x, y, bayer(x, y) < 0.88 ? K : W);
      }
    }
  }

  // Iconic Victorian Iron-Framed Glasshouse centered at x=78!
  const gx0 = 39, gx1 = 117;
  const wallTop = 74, wallBot = 115;

  // Arched glowing glass dome roof (y=46..74)
  for (let y = 46; y <= wallTop; y++) {
    const t = (wallTop - y) / 28; // 0 eaves .. 1 ridge
    const hw = 39 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 1.85)));
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const u = (x - 78) / 39;
      // Glowing backlit ivory glass fading slightly toward outer curves!
      let dark = 0.04 + Math.abs(u) * 0.30 + t * 0.16;
      // Warm brightest center peak lantern glow
      if (Math.abs(u) < 0.26 && t < 0.65) dark = 0.0;
      px(x, y, bayer(x, y) < dark ? K : W);
    }
  }

  // Luminous glowing glass walls (y=74..115)
  for (let y = wallTop; y <= wallBot; y++) {
    const v = (y - wallTop) / (wallBot - wallTop);
    for (let x = gx0; x <= gx1; x++) {
      const u = (x - 78) / 39;
      // Bright warm interior backlight stronger near doorway & lower-center
      let dark = 0.12 + Math.abs(u) * 0.28 + (1 - v) * 0.08;
      // Center conservatory lantern brightness
      if (Math.abs(x - 78) < 16 && y > 82) dark = 0.0;
      px(x, y, bayer(x, y) < dark ? K : W);
    }
  }

  // Lush tropical palm & monstera silhouettes INSIDE the glowing glasshouse!
  // Left potted palm fronds
  for (const [fx, fy, dx, dy] of [
    [52, 108, -10, -20], [52, 108, 6, -24], [52, 108, -12, -10],
    [104, 108, 10, -22], [104, 108, -6, -26], [104, 108, 12, -12]
  ]) {
    line(fx, fy, fx + dx, fy + dy, K, 3);
    oval(fx + dx, fy + dy, 4.5, 2.8, K);
  }
  // Low lush dark foliage banks lining glass walls inside
  for (const [bx, by, brx, bry] of [
    [47, 108, 9, 9], [58, 111, 10, 7], [98, 111, 10, 7], [109, 108, 9, 9],
    [66, 67, 7, 5], [90, 68, 7, 5]
  ]) {
    oval(bx, by, brx, bry, (x, y) => bayer(x, y) < 0.85 ? K : W);
  }

  // Crisp glowing arched double doorway in center base
  rect(68, 90, 20, 25, W);
  line(78, 90, 78, 115, K, 2); // center mullion between doors
  // Door crossbars
  line(68, 99, 88, 99, K, 1);
  line(68, 108, 88, 108, K, 1);

  // Bold iron-framed conservatory mullions, arches & finial spire!
  for (let i = 0; i <= 6; i++) {
    const u = i / 6 * 2 - 1; // -1..1
    const mx = 78 + u * 38;
    // Vertical iron wall ribs
    line(mx, wallTop, mx, wallBot, K, (i === 0 || i === 6 || i === 2 || i === 4) ? 2 : 1);
    // Curved iron dome ribs converging toward center ridge apex (78, 45)
    for (let s = 0; s <= 20; s++) {
      const k = s / 20;
      const rx = 78 + u * 38 * Math.sqrt(Math.max(0, 1 - Math.pow(k, 1.85)));
      const ry = wallTop - k * 28;
      rect(Math.round(rx) - 1, Math.round(ry), 2, 2, K);
    }
  }
  // Horizontal iron transom bars
  line(gx0 - 1, wallTop, gx1 + 1, wallTop, K, 3);
  line(gx0, 88, gx1, 88, K, 2);
  line(gx0, 102, gx1, 102, K, 1);
  line(gx0 - 2, wallBot, gx1 + 2, wallBot, K, 3);
  // Roof peak finial spire silhouette
  line(78, 39, 78, 47, K, 2);
  oval(78, 40, 2.5, 2.5, W);

  // Foreground night ground & curved flagstone stepping path leading from doorway!
  for (let y = 116; y < 137; y++) {
    for (let x = 20; x < 136; x++) {
      if (inRoundedBadge(x, y, 20, 18) <= 0) continue;
      // Rich dark garden soil & grass tufts
      px(x, y, bayer(x, y) < 0.86 ? K : W);
    }
  }
  // Crisp white stepping stones fanning out gently toward bottom frame
  for (const [px0, py0, rx, ry] of [
    [78, 118, 9, 2.5], [76, 124, 11, 3.0], [73, 130, 13, 3.2]
  ]) {
    oval(px0, py0, rx, ry, (x, y) => bayer(x, y) < (y > py0 ? 0.36 : 0.06) ? K : W);
  }

  // Lush rounded foreground bushes framing lower-left and lower-right corners with white rim highlights!
  const bushes = [
    [32, 114, 16, 14], [48, 122, 14, 11], [28, 128, 14, 12],
    [124, 114, 16, 14], [108, 122, 14, 11], [128, 128, 14, 12]
  ];
  for (const [bx, by, brx, bry] of bushes) {
    oval(bx, by, brx, bry, (x, y) => {
      if (inRoundedBadge(x, y, 20, 18) <= 0) return 0;
      const u = (x - bx) / brx, v = (y - by) / bry;
      const d = Math.hypot(u, v);
      // Delicate crisp pale rim highlight facing the glowing glasshouse!
      const facing = bx < 78 ? u > 0.25 : u < -0.25;
      if (facing && d > 0.72 && v < 0.3) return bayer(x, y) < 0.28 ? K : W;
      return bayer(x, y) < 0.90 ? K : W;
    });
  }

  base.set(main);

  // Drifting glowing fireflies both inside the conservatory & outside over night sky/bushes!
  const FLIES = [
    { x: 34, y: 74, ax: 6, ay: 5, ph: 0.22, s: 1.0 },
    { x: 56, y: 84, ax: 4, ay: 6, ph: 0.16, s: 0.9 },
    { x: 78, y: 66, ax: 6, ay: 4, ph: 0.30, s: 1.1 },
    { x: 98, y: 92, ax: 5, ay: 5, ph: 0.48, s: 0.9 },
    { x: 118, y: 48, ax: 5, ay: 4, ph: 0.25, s: 1.05 }, // bright upper-right sky firefly visible at frame 0!
    { x: 120, y: 82, ax: 6, ay: 6, ph: 0.64, s: 1.0 },
    { x: 112, y: 114, ax: 5, ay: 4, ph: 0.28, s: 0.95 },
    { x: 42, y: 108, ax: 5, ay: 4, ph: 0.20, s: 0.95 },
    { x: 88, y: 102, ax: 4, ay: 5, ph: 0.42, s: 0.85 }
  ];

  function render(t) {
    main.set(base);
    const ph = t / 48;

    // Gentle breathing warmth in upper lantern star
    const breath = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
    if (breath > 0.4) {
      for (let i = -2; i <= 2; i++) {
        px(78 + i, 56, W);
        px(78, 56 + i, W);
      }
    }

    // Crisp twinkling white fireflies with protective ink halo rings!
    for (const f of FLIES) {
      const fx = f.x + Math.sin((ph + f.ph) * Math.PI * 2) * f.ax;
      const fy = f.y + Math.sin((ph + f.ph) * Math.PI * 4) * f.ay;
      const glow = 0.5 + 0.5 * Math.sin((ph + f.ph) * Math.PI * 2);
      if (inRoundedBadge(Math.round(fx), Math.round(fy), 21, 17) <= 0) continue;

      if (glow > 0.25) {
        const r = Math.round((2 + (glow - 0.25) * 4.5) * f.s);
        part(() => {
          for (let i = -r; i <= r; i++) {
            px(fx + i, fy, W);
            px(fx, fy + i, W);
          }
          if (r >= 4) {
            px(fx - 1, fy - 1, W); px(fx + 1, fy - 1, W);
            px(fx - 1, fy + 1, W); px(fx + 1, fy + 1, W);
          }
        }, K, 1);
      } else {
        px(fx, fy, W);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return night_greenhouse_firefly_mono;
},
function(){
const ankle_ice_wrap_mono = (() => {
  // 足首を包む青白の保冷バンド　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static L-shaped ankle cold-pack wrap (matching approved 16bit profile!)
  const base = new Uint32Array(N * N);
  main.fill(0);

  // Dark inner cuff opening at very top of shin sleeve
  part(() => {
    oval(62, 24, 24, 8.5, (x, y) => bayer(x, y) < 0.88 ? K : W);
    oval(62, 24, 18, 4.5, K);
  }, K, 2);

  // Main quilted L-shaped icy wrap body
  part(() => {
    poly([
      [38, 24], [86, 24], [86, 82],
      [121, 98], [130, 117], [125, 134],
      [46, 134], [38, 121]
    ], (x, y) => {
      const u = (x - 38) / 92;
      const v = (y - 24) / 110;
      let dark = 0.14 + v * 0.24 + u * 0.24;
      if (x < 50 && y < 110) dark = 0.02;
      if (y > 121) dark = Math.min(1, dark + 0.42);
      if (Math.abs((y - 94) - (x - 86) * 0.8) < 1.2 && x > 54 && x < 118 && y > 84) dark = 0.85;
      return bayer(x, y) < dark ? K : W;
    });

    // Darker rounded heel cushion patch (bottom-left)
    oval(43, 121, 11, 13, (x, y) => {
      const u = (x - 43) / 11;
      return bayer(x, y) < (u < -0.2 ? 0.06 : 0.48) ? K : W;
    });

    // Dark rubberized toe-cap edge trim along right tip
    poly([[114, 96], [130, 117], [125, 134], [110, 134], [110, 110]], (x, y) => {
      const u = (x - 110) / 20;
      let dark = 0.62 + u * 0.28;
      if (y < 104) dark = 0.14;
      return bayer(x, y) < dark ? K : W;
    });
  }, K, 3);

  // Overlapping quilted velcro fastening straps across top collar and diagonal instep!
  part(() => {
    poly([[37, 26], [87, 26], [87, 43], [37, 43]], (x, y) => {
      const v = (y - 26) / 17;
      return bayer(x, y) < (v < 0.28 ? 0.0 : (v > 0.78 ? 0.48 : 0.18)) ? K : W;
    });
    for (let x = 43; x < 83; x += 6) px(x, 40, K);
  }, K, 2);

  part(() => {
    poly([[58, 124], [95, 82], [110, 93], [75, 132]], (x, y) => {
      const d = ((x - 58) * 0.7 - (y - 124) * 0.7);
      return bayer(x, y) < (d > 4 ? 0.36 : 0.62) ? K : W;
    });
    line(60, 123, 95, 84, W, 1);
  }, K, 2);

  // Crisp engraved white snowflake emblem on side of ankle cuff (matches 16bit!)
  const fx = 62, fy = 72;
  line(fx, fy - 11, fx, fy + 11, W, 2);
  line(fx - 10, fy - 6, fx + 10, fy + 6, W, 2);
  line(fx + 10, fy - 6, fx - 10, fy + 6, W, 2);
  // Delicate branched snowflake tips
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 - Math.PI / 2;
    const bx = fx + Math.cos(a) * 7.5;
    const by = fy + Math.sin(a) * 7.5;
    line(bx, by, bx + Math.cos(a + 0.7) * 3.5, by + Math.sin(a + 0.7) * 3.5, W, 1);
    line(bx, by, bx + Math.cos(a - 0.7) * 3.5, by + Math.sin(a - 0.7) * 3.5, W, 1);
  }
  oval(fx, fy, 2.5, 2.5, K);
  px(fx, fy, W);

  base.set(main);

  // Animated floating frost crystals & chill diamond puffs rising cleanly off wrap!
  const CRYSTALS = [
    { x: 112, y0: 78, rise: 32, ph: 0.00, r: 5.5 },
    { x: 129, y0: 90, rise: 24, ph: 0.28, r: 4.0 },
    { x: 100, y0: 52, rise: 26, ph: 0.56, r: 4.8 },
    { x: 24,  y0: 88, rise: 26, ph: 0.72, r: 4.5 },
    { x: 29,  y0: 54, rise: 22, ph: 0.42, r: 4.0 }
  ];

  function render(t) {
    main.set(base);
    const ph = t / 48;

    // Subtle cool sheen sweep gliding down left shin wrap edge
    const sy = 44 + ph * 68;
    if (sy < 110) {
      part(() => {
        line(46, sy, 46, sy + 7, W, 2);
      }, 0, 0);
    }

    // Crisp geometric ice crystals bobbing and twinkling around wrap
    for (const c of CRYSTALS) {
      const k = (ph + c.ph) % 1;
      const cy = c.y0 - k * c.rise;
      const cx = c.x + Math.sin(k * Math.PI * 2) * 3.5;
      const s = Math.sin(k * Math.PI);
      if (s < 0.20) continue;
      const r = Math.round(c.r * (0.45 + 0.75 * s));
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(cx + i, cy, W);
          px(cx, cy + i, W);
        }
        if (r >= 4) {
          for (let i = -2; i <= 2; i++) {
            px(cx + i, cy + i, W);
            px(cx + i, cy - i, W);
          }
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ankle_ice_wrap_mono;
},
function(){
const co_op_ping_beacon_ui_mono = (() => {
  // 仲間へ合図を送る光のビーコンUI　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Ground perspective ring helper (hollow elliptical band with thick ink border)
  function drawRing(cx, cy, rx, ry, band, dashed, mode) {
    part(() => {
      const y0 = Math.floor(cy - ry - band), y1 = Math.ceil(cy + ry + band);
      const x0 = Math.floor(cx - rx - band), x1 = Math.ceil(cx + rx + band);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          const d = Math.hypot(dx, dy);
          const half = band / Math.max(rx, 1) * 1.15;
          if (Math.abs(d - 1.0) > half) continue;
          if (dashed) {
            const ang = Math.atan2(dy, dx);
            const seg = ((ang + Math.PI) / (Math.PI / 6)) % 1;
            if (seg > 0.65) continue;
          }
          let dark = mode === 0 ? 0.0 : (mode === 1 ? 0.32 : 0.62);
          if (Math.abs(d - 1.0) < half * 0.35) dark = 0.0;
          px(x, y, bayer(x, y) < dark ? K : W);
        }
      }
    }, K, 2);
  }

  function drawDiamondMarker(cx, cy, rx, ry) {
    // Crisp faceted 3D octahedron ping crystal hovering above beam!
    part(() => {
      const top = [cx, cy - ry];
      const right = [cx + rx, cy];
      const bot = [cx, cy + ry];
      const left = [cx - rx, cy];
      const mid = [cx, cy + 4];
      // Upper-left bright white facet
      poly([top, left, mid], W);
      // Upper-right light cool stipple facet
      poly([top, mid, right], (x, y) => bayer(x, y) < 0.16 ? K : W);
      // Lower-left medium halftone facet
      poly([left, bot, mid], (x, y) => bayer(x, y) < 0.38 ? K : W);
      // Lower-right crisp shaded facet
      poly([mid, bot, right], (x, y) => bayer(x, y) < 0.72 ? K : W);

      // Crisp engraved internal facet ridges
      line(top[0], top[1] + 2, mid[0], mid[1], W, 2);
      line(left[0] + 2, left[1], mid[0], mid[1], K, 1);
      line(right[0] - 2, right[1], mid[0], mid[1], K, 1);
      line(mid[0], mid[1], bot[0], bot[1] - 2, K, 1);
    }, K, 3);
  }

  function render(t) {
    const ph = t / 48;
    const bob = Math.sin(ph * Math.PI * 2) * 5.0;

    // 1. Expanding concentric ground ripple wave rings along floor ellipse (cx=78, cy=118)
    for (let i = 0; i < 2; i++) {
      const w = (ph + i * 0.5) % 1;
      const rx = 20 + w * 32;
      const ry = 7 + w * 11;
      if (w < 0.90) {
        drawRing(78, 118, rx, ry, w < 0.5 ? 4.5 : 3.0, w > 0.45, w < 0.5 ? 1 : 2);
      }
    }

    // Core solid target base ring anchoring the light beam
    drawRing(78, 118, 28, 9.5, 4.8, false, 0);

    // 2. Vertical luminous beacon light pillar shooting straight up from (78,118) to (78,42)
    part(() => {
      for (let y = 46; y <= 118; y++) {
        const v = (y - 46) / 72; // 0 top .. 1 base
        const hw = 10 + v * 3.5; // sleek flare toward ground pad
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const u = Math.abs(x - 78) / hw; // 0 core .. 1 edge
          let dark = 0.0;
          if (u > 0.62) dark = 0.46; // crisp halftone glow skirt along outer walls
          else if (u > 0.42) dark = 0.14;
          // Animated rising energy pulse bands traveling UP the light pillar!
          const band = ((1 - v) * 3 - ph * 3 + 10) % 1;
          if (band < 0.18 && u < 0.78) dark = 0.0;
          px(x, y, bayer(x, y) < dark ? K : W);
        }
      }
      // Bright glowing white base flare inside anchor ring
      oval(78, 117, 15, 4.5, W);
    }, K, 2);

    // Rising vertical dash accents outside beam flanks
    for (let i = 0; i < 3; i++) {
      const k = (ph * 2 + i * 0.33) % 1;
      const side = (i & 1) ? 1 : -1;
      const ry = 106 - k * 48;
      const rx = 78 + side * (20 + (i === 2 ? 4 : 0));
      part(() => {
        line(rx, ry, rx, ry - 7, W, 2);
      }, K, 1);
    }

    // 3. Hovering faceted diamond ping beacon bobbing smoothly above pillar!
    const dy = 38 + bob;
    drawDiamondMarker(78, dy, 22, 20);

    // Tiny corner ping sparkle glints beside diamond
    const sp = Math.sin(ph * Math.PI * 4);
    if (sp > 0.25) {
      const r = Math.round(2 + (sp - 0.25) * 6);
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(108 + i, dy - 10, W);
          px(108, dy - 10 + i, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return co_op_ping_beacon_ui_mono;
},
function(){
const shell_cameo_oval_brooch_mono = (() => {
  // 横顔が浮かぶ桃色貝のカメオ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute Victorian shell cameo brooch base!
  const base = new Uint32Array(N * N);
  main.fill(0);

  // Top decorative scrolled gold bail crest + bottom bezel drop pearl
  part(() => {
    oval(78, 22, 10, 7, (x, y) => bayer(x, y) < (y < 22 ? 0.14 : 0.65) ? K : W);
    oval(78, 17, 5, 4, W);
    oval(78, 134, 6.5, 6.5, (x, y) => bayer(x, y) < (x < 77 && y < 134 ? 0.0 : 0.58) ? K : W);
    // Tiny east/west filigree scroll accents
    oval(33, 78, 4.5, 7, (x, y) => bayer(x, y) < 0.36 ? K : W);
    oval(123, 78, 4.5, 7, (x, y) => bayer(x, y) < 0.52 ? K : W);
  }, K, 3);

  // Main oval gilded beaded bezel frame
  part(() => {
    oval(78, 78, 45, 55, (x, y) => {
      const u = (x - 78) / 45, v = (y - 78) / 55;
      // Rich antique gold bezel gradation (bright upper-left, dark lower-right)
      let dark = 0.44 + u * 0.28 + v * 0.24;
      if (u < -0.35 && v < -0.25) dark = 0.14;
      return bayer(x, y) < dark ? K : W;
    });
  }, K, 3);

  // Carved concave coral shell oval ground (rich uniform Bayer halftone so white cameo pops cleanly!)
  part(() => {
    oval(78, 78, 33, 43, (x, y) => {
      const u = (x - 78) / 33;
      const v = (y - 78) / 43;
      const r = Math.hypot(u, v);
      // Warm deep coral-shell halftone (62-78% ink density around edge for dramatic relief contrast)
      let dark = 0.62 + v * 0.12 + (r > 0.70 ? (r - 0.70) * 0.72 : 0.0);
      // Slight deep pocket right in front of profile nose & lips so ivory silhouette cuts sharply!
      if (u < -0.20 && v > -0.35 && v < 0.35) dark = Math.max(dark, 0.72);
      return bayer(x, y) < dark ? K : W;
    });
  }, K, 2);

  // Crisp bright white beaded rim framing the cameo (28 gold beads evenly spaced around ellipse!)
  const BEAD_COUNT = 28;
  const BEADS = [];
  for (let i = 0; i < BEAD_COUNT; i++) {
    const a = (i / BEAD_COUNT) * Math.PI * 2 - Math.PI / 2;
    const bx = 78 + Math.cos(a) * 39;
    const by = 78 + Math.sin(a) * 49;
    BEADS.push([bx, by, a]);
    part(() => {
      oval(bx, by, 4.0, 4.0, (x, y) => {
        const du = (x - bx) / 4, dv = (y - by) / 4;
        return bayer(x, y) < (du + dv > 0.45 ? 0.52 : 0.0) ? K : W;
      });
    }, K, 1);
  }

  // Hero: Classical ivory white carved woman profile facing LEFT (matching approved 16bit!)
  // Sculpted pure PAPER white relief standing starkly against the rich halftone shell oval!
  part(() => {
    // Graceful sloped draped classical bust shoulder at bottom of oval
    poly([
      [56, 111], [63, 102], [72, 95], [84, 92], [93, 99],
      [98, 108], [86, 116], [70, 116]
    ], (x, y) => {
      const v = (y - 92) / 24;
      // Crisp bright white collarbone & draped folds with ultra-delicate carving shade
      return bayer(x, y) < (v > 0.72 ? 0.16 : 0.0) ? K : W;
    });

    // Slender curved ivory neck rising to jaw
    poly([
      [67, 99], [71, 84], [86, 84], [88, 99]
    ], (x, y) => {
      const u = (x - 67) / 21;
      return bayer(x, y) < (u > 0.78 ? 0.16 : 0.0) ? K : W;
    });

    // Sculpted classic Greek/Victorian face silhouette facing LEFT
    // Smooth brow -> straight nose -> delicate upper/lower lips -> poised chin -> jaw!
    const faceProfile = [
      [81, 47], [71, 47], [63, 52], [60, 60], // crown & forehead
      [60, 65], [55, 73], [59, 75],           // straight nose bridge & tip!
      [57, 78], [60, 80], [58, 82], [62, 85], // upper lip, lower lip & chin
      [70, 88], [82, 86], [90, 74], [91, 58]  // jawline & ear curve
    ];
    poly(faceProfile, (x, y) => {
      // Nearly pure crisp white ivory cameo relief!
      if (x > 84 && y > 68) return bayer(x, y) < 0.14 ? K : W;
      return W;
    });

    // Sculpted swept-back wavy hair coiffure & elegant low chignon bun at back-right
    oval(81, 59, 13.5, 13.5, W);
    oval(93, 72, 9.5, 9.5, W); // classic chignon bun!
    // Delicate carved hair wave lines (single fine ink engraving strokes)
    line(67, 56, 82, 50, K);
    line(70, 60, 88, 56, K);
    line(75, 65, 94, 64, K);
    line(82, 70, 98, 71, K);
    line(86, 75, 96, 77, K);

    // Subtle tiny cameo rose/blossom ornament perched in hair near temple!
    oval(85, 59, 4.2, 4.2, W);
    px(85, 59, K);
    px(83, 58, K); px(87, 58, K);

    // Ultra-delicate carved facial profile details (eye lash tick, faint nostril, lip curve, shoulder drape!)
    line(62, 66, 67, 66, K); // poised downcast eye
    px(65, 67, K);
    px(60, 74, K); // nose wing
    line(59, 80, 64, 80, K); // parted lips crease
    line(69, 98, 80, 108, (x, y) => bayer(x, y) < 0.55 ? K : W); // collarbone/drapery fold
    line(77, 94, 91, 107, (x, y) => bayer(x, y) < 0.55 ? K : W);
  }, K, 1);

  base.set(main);

  function render(t) {
    main.set(base);
    const ph = t / 48;

    // Orbiting specular gleam racing gracefully around the beaded gold bezel!
    const orbitIdx = (ph * BEAD_COUNT) % BEAD_COUNT;
    for (let i = 0; i < BEAD_COUNT; i++) {
      let dist = Math.abs(i - orbitIdx);
      dist = Math.min(dist, BEAD_COUNT - dist);
      if (dist < 2.2) {
        const [bx, by] = BEADS[i];
        oval(bx, by, 4.1, 4.1, W);
      }
    }

    // Crisp traveling diamond gleam star on the active orbiting rim bead
    const a = ph * Math.PI * 2 - Math.PI / 2;
    const gx = 78 + Math.cos(a) * 39;
    const gy = 78 + Math.sin(a) * 49;
    part(() => {
      for (let i = -6; i <= 6; i++) {
        px(gx + i, gy, W);
        px(gx, gy + i, W);
      }
      px(gx - 1, gy - 1, W); px(gx + 1, gy + 1, W);
    }, K, 1);

    // Subtle secondary twinkle on cameo hair blossom during peak
    const bl = Math.sin(ph * Math.PI * 4);
    if (bl > 0.6) {
      part(() => {
        for (let i = -3; i <= 3; i++) {
          px(85 + i, 59, W);
          px(85, 59 + i, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shell_cameo_oval_brooch_mono;
},
function(){
const audio_noise_cancel_ui_mono = (() => {
  // 雑音を消す青いヘッドホン波UI　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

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
    const a = rx + 0.3, b = ry + 0.3;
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
      else rect(Math.round(x - w * 0.5 + 0.5), Math.round(y - w * 0.5 + 0.5), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const y0 = Math.max(2, by0 - e), y1 = Math.min(N - 3, by1 + e);
    const x0 = Math.max(2, bx0 - e), x1 = Math.min(N - 3, bx1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.35 && temp[(y + dy) * N + (x + dx)]) {
              hit = true; break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static bold navy-equivalent woodcut headphones silhouette!
  const base = new Uint32Array(N * N);
  main.fill(0);

  // Curved arched headband (deep navy halftone with bright white glossy top highlight!)
  part(() => {
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI + (i / 48) * Math.PI;
      const hx = 78 + Math.cos(a) * 34;
      const hy = 72 + Math.sin(a) * 41;
      oval(hx, hy, 7.6, 7.6, (x, y) => {
        const dTop = (y - (hy - 7.5)) / 15;
        let dark = 0.62 + dTop * 0.34;
        if (dTop < 0.28 && a > Math.PI + 0.45 && a < Math.PI * 2 - 0.45) dark = 0.04;
        return bayer(x, y) < dark ? K : W;
      });
    }
    // Thick cushioned inner headband pad underside
    for (let i = 6; i <= 42; i++) {
      const a = Math.PI + (i / 48) * Math.PI;
      const px0 = 78 + Math.cos(a) * 28;
      const py0 = 72 + Math.sin(a) * 34;
      oval(px0, py0, 3.8, 3.8, (x, y) => bayer(x, y) < 0.90 ? K : W);
    }
  }, K, 3);

  // Side connector hinge arms & plush vertical oval over-ear cups
  for (const side of [-1, 1]) {
    const cx = 78 + side * 35;
    part(() => {
      rect(cx - 4, 62, 8, 22, (x, y) => bayer(x, y) < (x < cx ? 0.14 : 0.72) ? K : W);
    }, K, 2);

    part(() => {
      oval(cx + side * 2, 95, 11.5, 22.5, (x, y) => {
        const u = (x - (cx + side * 2)) / 11.5;
        const v = (y - 95) / 22.5;
        let dark = 0.68 + v * 0.22 + side * u * 0.20;
        if ((side < 0 ? u < -0.45 : u > 0.35) && Math.abs(v) < 0.70) dark = 0.10;
        return bayer(x, y) < dark ? K : W;
      });
      oval(cx - side * 7.5, 95, 6.5, 20, (x, y) => {
        const v = (y - 95) / 20;
        return bayer(x, y) < (0.86 - (1 - Math.abs(v)) * 0.18) ? K : W;
      });
      oval(cx + side * 5, 94, 2.0, 7.5, W);
    }, K, 3);
  }

  base.set(main);

  function drawZigZag(side, xBase, amp, jitter) {
    if (amp < 0.15) return;
    part(() => {
      const pts = [];
      const steps = 6;
      for (let i = 0; i <= steps; i++) {
        const y = 73 + (i / steps) * 44;
        const zig = ((i & 1) ? 1 : -1) * (5.5 * amp + jitter);
        pts.push([Math.max(15, Math.min(141, xBase + side * zig)), y]);
      }
      for (let i = 1; i < pts.length; i++) {
        line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], W, amp > 0.5 ? 3 : 2);
      }
    }, K, 2);
  }

  function render(t) {
    main.set(base);
    const ph = t / 48;
    const cancel = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
    const noiseAmp = Math.max(0, 1.0 - cancel * 0.92);
    const jitter = Math.sin(ph * Math.PI * 16) * 1.8 * noiseAmp;

    // 1. Left & right outer jagged noise wave lines shrinking cleanly away!
    for (const side of [-1, 1]) {
      drawZigZag(side, 78 + side * (54 + (1 - noiseAmp) * 2), noiseAmp, jitter);
      if (noiseAmp > 0.45) {
        drawZigZag(side, 78 + side * 62, noiseAmp * 0.52, -jitter);
      }
    }

    // 2. Central serene white-cored concentric silence ring pulsing calmly between earcups!
    const ringR = 10 + cancel * 7.5;
    const coreR = 6.5 + cancel * 2.5;
    part(() => {
      // Crisp outer calming ripple ring
      for (let y = Math.floor(95 - ringR - 3); y <= Math.ceil(95 + ringR + 3); y++) {
        for (let x = Math.floor(78 - ringR - 3); x <= Math.ceil(78 + ringR + 3); x++) {
          const d = Math.hypot(x - 78, y - 95);
          if (Math.abs(d - ringR) <= 2.3) px(x, y, W);
        }
      }
    }, K, 2);

    // Central calm core emblem disc
    part(() => {
      oval(78, 95, coreR, coreR, (x, y) => {
        const d = Math.hypot(x - 78, y - 95) / Math.max(1, coreR);
        return bayer(x, y) < (d > 0.65 ? 0.25 : 0.0) ? K : W;
      });
      // Serene flat-line mute wave inside glowing disc when noise is cancelled!
      if (cancel > 0.55) {
        line(78 - 4, 95, 78 + 4, 95, K, 2);
      } else {
        px(76, 95, K); px(78, 95, K); px(80, 95, K);
      }
    }, K, 2);

    // Delicate calm sparkle stars twinkling above center silence ring at peak calm!
    if (cancel > 0.68) {
      const r = Math.round(3 + (cancel - 0.68) * 10);
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(78 + i, 68, W);
          px(78, 68 + i, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return audio_noise_cancel_ui_mono;
}
]);
