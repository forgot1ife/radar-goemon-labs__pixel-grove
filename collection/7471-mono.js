window.pixelBatch("7471-mono",[
function(){
const ui_game_crafting_anvil_mono = (() => {
  // 鍛冶製作ボタンUI（金枠バッジ・鉄の金床・打撃ハンマー・火花）12fps・24コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) * 0.5), Math.round(y - (w - 1) * 0.5), w, w, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(target, fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x >= k && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y >= k && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit && e >= 2 && !(temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          // diagonal check keeps corners crisp and engraved
          if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) target[i] = edge;
          else target[i] = edge;
        } else if (hit) {
          target[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = x < x0 + r ? x0 + r : (x > x1 - r ? x1 - r : x);
    const cy = y < y0 + r ? y0 + r : (y > y1 - r ? y1 - r : y);
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }

  // Static rounded gold bezel badge + recessed forged background silhouette (size: 16..140 -> 124px = 79.5%)
  const X0 = 16, Y0 = 15, X1 = 139, Y1 = 134, R0 = 24;
  const IX0 = 28, IY0 = 27, IX1 = 127, IY1 = 122, RI = 16;

  // Drop thickness shadow
  part(base, () => {
    for (let y = Y0 + 6; y <= Y1 + 6; y++) {
      for (let x = X0; x <= X1; x++) {
        if (inRR(x, y, X0, Y0 + 6, X1, Y1 + 6, R0)) {
          px(x, y, hatch(x, y, 3, 1, 1, 2) ? K : W);
        }
      }
    }
  }, K, 2);

  // Outer carved gold bezel frame
  part(base, () => {
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inRR(x, y, X0, Y0, X1, Y1, R0)) continue;
        if (inRR(x, y, IX0, IY0, IX1, IY1, RI)) {
          // Leave interior clear in base; rendered dynamically with forge impact glow
          px(x, y, K);
          continue;
        }
        const inLip = inRR(x, y, IX0 - 3, IY0 - 3, IX1 + 3, IY1 + 3, RI + 2);
        if (inLip) {
          px(x, y, (x + y < 146) ? K : W);
          continue;
        }
        const outEdge = !inRR(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, R0 - 1);
        if (outEdge) {
          px(x, y, (y > 90 || x > 100) ? K : W);
          continue;
        }
        // Rich metallic gold engraving ramp across bezel
        const diag = ((X1 - x) * 0.45 + (Y1 - y) * 0.55) / 120; // 1 top-left .. 0 bottom-right
        const rib = (Math.abs(x - X0 - 6) < 1.2 || Math.abs(X1 - 6 - x) < 1.2 || Math.abs(y - Y0 - 6) < 1.2 || Math.abs(Y1 - 6 - y) < 1.2);
        let d = 0.62 - diag * 0.56;
        if (rib) d += 0.22;
        if (diag > 0.78) d -= 0.15;
        if (y >= Y0 + 2 && y <= Y0 + 4 && x >= 44 && x <= 84) d = 0; // crisp specular bezel gleam
        const black = (d > 0.42 && hatch(x, y, 4, 1, -1, 1)) || bayer(x, y) < d;
        px(x, y, black ? K : W);
      }
    }
    // 4 carved corner rivets
    for (const [rx, ry] of [[28, 27], [127, 27], [28, 122], [127, 122]]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const r = Math.hypot(dx, dy);
          if (r > 5.1) continue;
          if (r > 3.7) px(rx + dx, ry + dy, K);
          else if (dx + dy < -1.2) px(rx + dx, ry + dy, W);
          else px(rx + dx, ry + dy, bayer(rx + dx, ry + dy) < 0.38 ? K : W);
        }
      }
    }
    // Top specular stripe
    seg(46, Y0 + 3, 86, Y0 + 3, W, 2);
  }, K, 2);

  function drawForgeBackdrop(glow) {
    // Warm woodcut radial forge glow inside rounded viewport
    for (let y = IY0; y <= IY1; y++) {
      for (let x = IX0; x <= IX1; x++) {
        if (!inRR(x, y, IX0, IY0, IX1, IY1, RI)) continue;
        if (x <= IX0 + 1 || y <= IY0 + 1) { main[y * N + x] = K; continue; }
        const u = (x - 72) / 52, v = (y - 80) / 48;
        const r = Math.hypot(u, v);
        // Stronger bright burst behind hammer impact during glow
        const radLight = Math.max(0, 1 - r * 1.08) * (0.28 + 0.56 * glow);
        const den = 0.88 - radLight;
        // Engrave horizontal lines in dark recesses so backdrop feels crafted, never dead black
        let isK = bayer(x, y) < den;
        if (r > 0.72 && (y % 4 === 0) && (x % 6 === 0)) isK = false;
        main[y * N + x] = isK ? K : W;
      }
    }
  }

  function drawAnvil(glow) {
    const anvil = [
      [30, 77], [51, 75], [105, 75], [112, 77],
      [112, 84], [106, 89], [89, 91], [87, 101],
      [98, 107], [103, 114], [85, 114], [80, 109],
      [64, 109], [59, 114], [41, 114], [46, 107],
      [57, 101], [55, 91], [43, 89], [36, 82]
    ];
    part(main, () => {
      // Crisp forged ground contact shadow
      rect(42, 113, 61, 4, K);
      poly(anvil, (x, y) => {
        if (y <= 78) {
          // Flat sunlit anvil top face: gleams crisp white on impact
          if (glow > 0.3 && x >= 48 && x <= 104) return W;
          return (x >= 50 && x <= 104) ? (bayer(x, y) < 0.08 ? K : W) : (bayer(x, y) < 0.35 ? K : W);
        }
        if (y <= 81) {
          return (x < 54 || (glow > 0.35 && x < 98)) ? (bayer(x, y) < 0.25 ? K : W) : (bayer(x, y) < 0.55 ? K : W);
        }
        if (y <= 90) {
          const d = x < 68 ? 0.52 : (x < 96 ? 0.68 : 0.80);
          return (hatch(x, y, 5, 1, 1, 1) || bayer(x, y) < d) ? K : W;
        }
        if (y <= 100) {
          // Waist curve with subtle forge bounce highlight on left curve
          let d = 0.68 + (x - 56) * 0.005;
          if (glow > 0.25 && x < 62) d -= 0.36;
          if (x > 78 && hatch(x, y, 4, 1, -1, 1)) return K;
          return bayer(x, y) < d ? K : W;
        }
        // Splayed iron feet with bevel rim light
        let d = x < 60 ? 0.44 : (x < 86 ? 0.64 : 0.78);
        if (y >= 111) d -= 0.22;
        return bayer(x, y) < d ? K : W;
      });
      // Crisp top bevel specular line
      seg(34, 77, 51, 75, W, 2);
      seg(51, 75, 105, 75, W, 2);
      seg(52, 79, 105, 79, K, 2);
      // Square hardy hole carved into shoulder
      rect(96, 82, 7, 5, K);
      rect(98, 83, 3, 2, glow > 0.3 ? W : (bayer(98, 83) < 0.5 ? K : W));
      // Subtle lower bevel highlight
      seg(43, 112, 57, 112, W, 1);
      seg(85, 112, 101, 112, W, 1);
    }, K, 2);
  }

  function drawHammer(ang) {
    const px0 = 114, py0 = 71;
    const handle = [
      rot(64, 66, px0, py0, ang),
      rot(119, 67, px0, py0, ang),
      rot(119, 75, px0, py0, ang),
      rot(64, 74, px0, py0, ang)
    ];
    const grip = [
      rot(101, 66.8, px0, py0, ang),
      rot(117, 67, px0, py0, ang),
      rot(117, 74.8, px0, py0, ang),
      rot(101, 74.6, px0, py0, ang)
    ];
    const head = [
      rot(57, 50, px0, py0, ang),
      rot(77, 50, px0, py0, ang),
      rot(80, 55, px0, py0, ang),
      rot(80, 80, px0, py0, ang),
      rot(77, 84, px0, py0, ang),
      rot(57, 84, px0, py0, ang),
      rot(54, 80, px0, py0, ang),
      rot(54, 55, px0, py0, ang)
    ];
    const headHi = [
      rot(57, 52, px0, py0, ang),
      rot(75, 52, px0, py0, ang),
      rot(75, 62, px0, py0, ang),
      rot(57, 62, px0, py0, ang)
    ];
    const headLo = [
      rot(57, 73, px0, py0, ang),
      rot(77, 73, px0, py0, ang),
      rot(77, 82, px0, py0, ang),
      rot(57, 82, px0, py0, ang)
    ];
    const collar = [
      rot(64, 65.5, px0, py0, ang),
      rot(71, 65.5, px0, py0, ang),
      rot(71, 74.5, px0, py0, ang),
      rot(64, 74.5, px0, py0, ang)
    ];
    part(main, () => {
      // Wood grain handle
      poly(handle, (x, y) => {
        const stripe = hatch(x, y, 5, 0, 1, 1);
        return (bayer(x, y) < 0.30 || stripe) ? K : W;
      });
      // Leather cross-wrapped grip
      poly(grip, (x, y) => {
        const cross = hatch(x, y, 6, 1, 1, 1) || hatch(x, y, 6, 1, -1, 1);
        return cross ? W : K;
      });
      // Forged steel hammer head
      poly(head, (x, y) => {
        return (bayer(x, y) < 0.45 || hatch(x, y, 6, 1, 1, 1)) ? K : W;
      });
      poly(headHi, (x, y) => (bayer(x, y) < 0.08 ? K : W));
      poly(headLo, (x, y) => (hatch(x, y, 3, 1, -1, 1) ? W : K));
      poly(collar, W);
    }, K, 2);
  }

  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(main, () => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
        if (Math.abs(i) < r * 0.6) {
          px(cx + i, cy - 1, W); px(cx + i, cy + 1, W);
          px(cx - 1, cy + i, W); px(cx + 1, cy + i, W);
        }
      }
      const k = Math.max(1, Math.floor(r * 0.35));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 2);
  }

  function drawSparks(f) {
    if (f >= 12) return;
    if (f <= 4) {
      const br = [12, 9, 6, 4, 2][f];
      star(63, 76, br);
    }
    const rays = [
      [-32, -34, 0], [-20, -41, 1], [14, -39, 0], [30, -30, 2],
      [-39, -16, 1], [34, -12, 1], [-14, -22, 0], [21, -20, 2]
    ];
    for (let i = 0; i < rays.length; i++) {
      const [vx, vy, delay] = rays[i];
      const u = (f - delay * 0.6) / 10;
      if (u <= 0 || u >= 1) continue;
      const sx = 68 + vx * u * 1.15;
      const sy = 73 + vy * u + 27 * u * u;
      const sz = u < 0.42 ? 4 : (u < 0.72 ? 3 : 2);
      part(main, () => {
        rect(Math.round(sx - sz * 0.5), Math.round(sy - sz * 0.5), sz, sz, W);
        if (u < 0.5) {
          rect(Math.round(sx - vx * 0.08 - 1), Math.round(sy - vy * 0.08 - 1), 2, 2, W);
        }
      }, K, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.set(base);
    let ang;
    if (f === 0) ang = 0.08;
    else if (f <= 2) ang = 0.08 + f * 0.07;
    else if (f <= 6) ang = 0.22 + (f - 2) * 0.08;
    else if (f <= 16) {
      const u = (f - 6) / 10;
      ang = 0.54 + 0.16 * Math.sin(u * Math.PI * 0.5);
    } else if (f <= 19) {
      ang = 0.70 + (f - 16) * 0.02;
    } else {
      const u = (f - 19) / 5;
      ang = 0.76 - 0.68 * u * u;
    }
    const glow = f < 10 ? Math.max(0, 1 - f / 9) : 0;
    drawForgeBackdrop(glow);
    drawAnvil(glow);
    drawHammer(ang);
    drawSparks(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_crafting_anvil_mono;
},
function(){
const venetian_vaporetto_ferry_mono = (() => {
  // ベネチア風水上バス乗合船（波のうねり・白い航跡・上下揺れ）12fps・32コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) * 0.5), Math.round(y - (w - 1) * 0.5), w, w, c);
    }
  }
  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawBoat(bob, f) {
    const oy = bob;
    // Mast, radar dome, masthead lantern, fluttering Venetian pennant
    part(() => {
      rect(60, 32 + oy, 4, 24, K);
      rect(61, 33 + oy, 1, 22, W);
      oval(50, 46 + oy, 7, 3.5, (x, y, u, v) => (v < 0 ? W : (bayer(x, y) < 0.32 ? K : W)));
      // Masthead lamp
      rect(58, 28 + oy, 7, 5, (f & 8) ? W : K);
      rect(59, 29 + oy, 5, 3, W);
      // Fluttering pennant banner flying right
      const w1 = Math.round(Math.sin(f * Math.PI / 8) * 2.4);
      const w2 = Math.round(Math.sin(f * Math.PI / 8 - 1.2) * 3.0);
      poly([
        [64, 32 + oy], [76, 33 + oy + w1], [86, 35 + oy + w2],
        [76, 39 + oy + w1], [64, 40 + oy]
      ], (x, y) => {
        if (y === 36 + oy + w1 || y === 35 + oy + w1) return W;
        return hatch(x, y, 4, 1, 1, 1) ? K : (bayer(x, y) < 0.65 ? K : W);
      });
    }, K, 2);

    // Aft open boarding deck (right side) + small passenger figure + iron railing
    part(() => {
      rect(104, 67 + oy, 25, 24, W);
      for (let y = 69 + oy; y <= 90 + oy; y++) {
        for (let x = 106; x <= 124; x++) {
          px(x, y, bayer(x, y) < 0.2 ? K : W);
        }
      }
      // Small standing passenger silhouette facing canal
      oval(115, 70 + oy, 4.5, 4.5, (x, y, u, v) => v < -0.2 ? K : W);
      poly([[110, 75 + oy], [120, 75 + oy], [121, 88 + oy], [109, 88 + oy]], (x, y) => (bayer(x, y) < 0.65 ? K : W));
      // Awning post + metal handrails
      rect(125, 58 + oy, 3, 32, K);
      rect(106, 78 + oy, 22, 2, W);
      rect(106, 84 + oy, 22, 2, K);
      rect(113, 78 + oy, 2, 12, K);
      rect(120, 78 + oy, 2, 12, K);
    }, K, 2);

    // Main white cabin superstructure with captain bridge + row of 4 arched/framed glass bays
    part(() => {
      const cab = [
        [37, 56 + oy], [109, 56 + oy], [109, 88 + oy],
        [30, 88 + oy], [33, 70 + oy]
      ];
      poly(cab, (x, y) => {
        if (y <= 59 + oy) return hatch(x, y, 4, 0, 1, 1) ? K : (bayer(x, y) < 0.35 ? K : W);
        if (y >= 83 + oy) return bayer(x, y) < 0.14 ? K : W;
        return bayer(x, y) < 0.05 ? K : W;
      });
      // Front angled captain bridge glass
      poly([
        [35, 61 + oy], [49, 61 + oy], [47, 76 + oy], [33, 76 + oy]
      ], (x, y) => {
        const stripe = ((x + y - oy) % 10 < 3) && x < 44;
        if (stripe) return W;
        return (bayer(x, y) < 0.72 || hatch(x, y, 4, 1, 1, 1)) ? K : W;
      });
      rect(41, 71 + oy, 3, 3, W);
      // 4 side passenger glass bays with diagonal light reflection + moving glint + subtle figures
      const glint = ((f * 4) % 64) - 8;
      for (let i = 0; i < 4; i++) {
        const wx = 53 + i * 13;
        rect(wx, 63 + oy, 11, 14, K);
        for (let wy = 65 + oy; wy <= 75 + oy; wy++) {
          for (let qx = wx + 2; qx <= wx + 8; qx++) {
            let isW = false;
            // crisp diagonal light sheen across dark glass
            if ((qx - wx) + (wy - (65 + oy)) <= 4) isW = true;
            const gx = wx + 4 - Math.floor(glint * 0.12);
            if (qx === gx && (wy === 68 + oy || wy === 69 + oy) && (f % 32) < 16) isW = true;
            // tiny passenger bust inside bays 0 & 2
            if ((i === 0 || i === 2) && wy >= 71 + oy && qx >= wx + 4 && qx <= wx + 6) isW = false;
            px(qx, wy, isW ? W : (bayer(qx, wy) < 0.74 ? K : W));
          }
        }
        rect(wx, 77 + oy, 11, 2, (bayer(wx, 77) < 0.4 ? K : W));
      }
      // Decorative mid-tone stripe band beneath cabin glass
      for (let x = 33; x <= 108; x++) {
        px(x, 81 + oy, W);
        px(x, 82 + oy, hatch(x, 82, 4, 1, 0, 2) ? K : W);
        px(x, 83 + oy, hatch(x, 83, 4, 1, 0, 2) ? K : W);
        px(x, 84 + oy, K);
      }
    }, K, 2);

    // Signature Venetian BLUE arched canopy roof (engraved dark horizontal cross-ribs!)
    part(() => {
      const roof = [
        [35, 49 + oy], [126, 49 + oy], [131, 53 + oy],
        [131, 58 + oy], [31, 58 + oy], [31, 53 + oy]
      ];
      poly(roof, (x, y) => {
        if (y <= 50 + oy) return bayer(x, y) < 0.18 ? K : W;
        if (y <= 52 + oy) return (bayer(x, y) < 0.48 || hatch(x, y, 5, 1, 1, 1)) ? K : W;
        if (y <= 55 + oy) return (bayer(x, y) < 0.68 || hatch(x, y, 4, 1, -1, 1)) ? K : W;
        return bayer(x, y) < 0.85 ? K : W;
      });
      seg(38, 50 + oy, 102, 50 + oy, W, 1);
      for (let rx = 54; rx <= 118; rx += 16) {
        seg(rx, 50 + oy, rx, 57 + oy, K, 2);
        seg(rx + 2, 50 + oy, rx + 2, 55 + oy, W, 1);
      }
    }, K, 2);

    // White & golden-yellow hull with curved bow, dark waterline, rub-rail, bumpers, lifebuoy ring
    part(() => {
      const hull = [
        [15, 81 + oy], [33, 86 + oy], [129, 86 + oy], [134, 90 + oy],
        [132, 110 + oy], [31, 110 + oy], [22, 101 + oy]
      ];
      poly(hull, (x, y) => {
        if (x <= 22 && y <= 92 + oy) return bayer(x, y) < 0.82 ? K : W;
        if (y >= 103 + oy) return (bayer(x, y) < 0.82 || hatch(x, y, 4, 0, 1, 1)) ? K : W;
        // Bold mid-tone yellow-striped hull band rendered with crisp diagonal engraving
        if (y >= 92 + oy && y <= 97 + oy) {
          if (y === 92 + oy) return W;
          if (y === 97 + oy) return K;
          return (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < 0.28) ? K : W;
        }
        // Clean cream white upper & lower hull planks
        if (y <= 91 + oy) return (bayer(x, y) < 0.04) ? K : W;
        return (bayer(x, y) < 0.16) ? K : W;
      });
      // Rub-rail & plank seam
      seg(22, 88 + oy, 132, 88 + oy, K, 2);
      seg(28, 100 + oy, 131, 100 + oy, K, 1);
      // Black rubber hull bumper fenders
      for (const bx of [40, 76, 112]) {
        rect(bx, 90 + oy, 9, 5, K);
        rect(bx + 1, 91 + oy, 3, 1, W);
      }
      // Classic mounted lifebuoy ring on aft hull side
      oval(100, 95 + oy, 6, 6, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.36) return bayer(x, y) < 0.5 ? K : W;
        const stripe = (Math.abs(u) < 0.32 || Math.abs(v) < 0.32);
        return stripe ? W : K;
      });
      // Bow lantern & crest dot
      rect(26, 93 + oy, 5, 4, W);
      rect(20, 81 + oy, 4, 3, W);
    }, K, 2);
  }

  function drawWavesAndWake(f) {
    // Tight engraved wave ribbon + white bow splash + trailing stern wake foam
    part(() => {
      for (let x = 13; x <= 142; x++) {
        const wv = Math.sin((x - f * 4) * 0.15) * 3.1;
        const topY = Math.round(108 + wv + (x > 122 ? (x - 122) * 0.3 : 0));
        const botY = Math.round(121 + (x < 27 ? -(27 - x) * 0.5 : 0) - (x > 124 ? (x - 124) * 0.55 : 0) + Math.sin((x - f * 4) * 0.11 + 1) * 2.0);
        for (let y = topY; y <= botY; y++) {
          let c;
          if (y <= topY + 2) c = ((x + f * 2) % 15 < 10) ? W : K;
          else if (y <= topY + 5) c = (hatch(x, y, 5, 1, 0, 1) || bayer(x, y) < 0.42) ? K : W;
          else if (y <= topY + 8) c = (bayer(x, y) < 0.68) ? K : W;
          else c = (bayer(x, y) < 0.84) ? K : W;
          if (x >= 28 && x <= 128 && y <= 110 && y > topY + 1) c = K;
          px(x, y, c);
        }
      }
      // Curled white bow splash on the left
      const sp = (f % 16) < 8 ? 2 : 0;
      oval(22, 105 - sp, 5.5, 3.8, W);
      oval(16, 102 - sp, 3.2, 2.5, W);
      // Trailing white wake foam puffs drifting behind stern
      for (let i = 0; i < 4; i++) {
        const u = ((f + i * 8) % 32) / 32;
        const wx = 124 + u * 16;
        const wy = 110 + Math.sin(u * 5 + i) * 3.0;
        if (u < 0.85) {
          oval(wx, wy, u < 0.5 ? 4.2 : 2.6, 2.2, W);
        }
      }
      // Crisp horizontal shimmering crest lines across waves
      const crest = (f * 4) % 52;
      for (let k = 0; k < 4; k++) {
        const cx = 24 + ((k * 32 + crest) % 98);
        seg(cx, 114 + (k & 1) * 2, cx + 10, 114 + (k & 1) * 2, W, 1);
      }
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    const bob = Math.round(Math.sin(f * Math.PI / 16) * 3.5);
    drawBoat(bob, f);
    drawWavesAndWake(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return venetian_vaporetto_ferry_mono;
},
function(){
const oast_house_hop_kiln_mono = (() => {
  // 英国のホップ乾燥小屋（赤レンガ丸胴・白い円錐屋根・回転する換気フード）12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) * 0.5), Math.round(y - (w - 1) * 0.5), w, w, c);
    }
  }
  function part(target, fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { target[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 78;

  // Build static ground mound, red-brick drum, ivy, door, panes, and white conical roof into base
  // Grassy base mound & stone steps (span y=14..141 -> 127px = 81.4%)
  part(base, () => {
    oval(CX, 132, 48, 9.5, (x, y, u, v) => {
      const d = v > 0.2 ? 0.72 : (v > -0.25 ? 0.44 : (u < 0 ? 0.22 : 0.36));
      return (bayer(x, y) < d || (v > 0 && hatch(x, y, 4, 1, 0, 1))) ? K : W;
    });
    // Garden stone step
    rect(69, 132, 18, 5, W);
    seg(69, 136, 86, 136, K, 1);
    // Tiny daisy & hop tufts
    oval(43, 128, 3, 3, W);
    oval(113, 128, 3, 3, W);
    seg(41, 130, 46, 129, K, 2);
    seg(110, 130, 116, 129, K, 2);
  }, K, 2);

  // Round brick drum tower (y=88..131, hw=36)
  part(base, () => {
    const hw = 36;
    for (let y = 89; y <= 130; y++) {
      for (let x = CX - hw; x <= CX + hw; x++) {
        const u = (x - CX) / hw;
        const row = Math.floor((y - 89) / 6);
        const mortarH = ((y - 89) % 6) === 5;
        const off = (row & 1) ? 7 : 0;
        const mortarV = ((x + off) % 14) === 0;
        const shade = u * 0.78 + 0.08;
        if (y <= 92) {
          px(x, y, (hatch(x, y, 3, 1, 1, 2) || bayer(x, y) < 0.78) ? K : W);
          continue;
        }
        if (y >= 126) {
          // Stone plinth base course
          px(x, y, bayer(x, y) < (u < 0 ? 0.24 : 0.56) ? K : W);
          continue;
        }
        if (mortarH || mortarV) {
          px(x, y, shade < 0.2 ? W : (bayer(x, y) < 0.5 ? K : W));
          continue;
        }
        let d = 0.28 + (shade + 0.8) * 0.30;
        const brickRnd = ((Math.floor((x + off) / 14) * 13 + row * 7) & 3);
        d += (brickRnd - 1.5) * 0.05;
        if (u > 0.3 && hatch(x, y, 4, 1, -1, 1)) px(x, y, K);
        else px(x, y, bayer(x, y) < d ? K : W);
      }
    }
    // Arched cottage timber door
    for (let y = 109; y <= 130; y++) {
      for (let x = 69; x <= 87; x++) {
        const dx = x - CX, dy = y - 118;
        if (y < 118 && dx * dx + dy * dy > 81) continue;
        const frame = (x <= 70 || x >= 86 || (y < 118 && dx * dx + dy * dy > 56));
        if (frame) px(x, y, x < CX ? W : (bayer(x, y) < 0.4 ? K : W));
        else {
          const seam = (x === 74 || x === 78 || x === 82);
          px(x, y, seam ? K : (bayer(x, y) < (x < CX ? 0.42 : 0.62) ? K : W));
        }
      }
    }
    rect(81, 120, 2, 2, W); // brass knob glint
    // Right smaller glass pane
    rect(93, 102, 12, 12, K);
    rect(95, 104, 8, 8, (x, y) => bayer(x, y) < 0.6 ? K : W);
    for (let y = 104; y <= 111; y++) {
      for (let x = 95; x <= 102; x++) {
        px(x, y, ((x - 95) + (y - 104) <= 3) ? W : (bayer(x, y) < 0.62 ? K : W));
      }
    }
    // Climbing ivy leaves crawling up left wall
    const ivy = [[45, 98], [48, 101], [43, 105], [46, 110], [49, 114], [45, 119], [50, 122], [47, 126]];
    for (const [ix, iy] of ivy) {
      oval(ix, iy, 3.6, 3.2, (x, y, u, v) => (u + v < -0.3 ? W : K));
    }
    // Eaves fascia white trim ring separating drum and cone
    rect(40, 86, 76, 4, K);
    seg(41, 87, 114, 87, W, 1);
  }, K, 2);

  // Iconic snowy-white British oast conical roof (y=39..87, base hw=44)
  part(base, () => {
    for (let y = 39; y <= 87; y++) {
      const t = (y - 39) / 48;
      const hw = Math.max(5, Math.round(5.5 + t * 39));
      for (let x = CX - hw; x <= CX + hw; x++) {
        const u = (x - CX) / hw;
        const course = ((y - 39) % 6) === 5;
        const seam = ((x + (Math.floor((y - 39) / 6) & 1) * 5) % 10) === 0;
        let d = 0.0;
        if (u < -0.30) d = 0.02;
        else if (u < 0.12) d = 0.12;
        else if (u < 0.48) d = 0.28;
        else d = 0.52;
        if (course) d += 0.18;
        if (course && seam) d += 0.20;
        const useHatch = (u > 0.48 && hatch(x, y, 4, 1, 1, 1));
        px(x, y, (useHatch || bayer(x, y) < d) ? K : W);
      }
    }
    // Crisp sunlit white edge along left slope
    seg(CX - 5, 40, CX - 42, 85, W, 2);
    // Wooden dormer hatch on right slope
    rect(87, 66, 10, 10, K);
    rect(89, 68, 6, 6, W);
    for (let y = 68; y <= 73; y++) {
      for (let x = 89; x <= 94; x++) px(x, y, bayer(x, y) < 0.72 ? K : W);
    }
    seg(88, 67, 95, 67, W, 1);
    // Rotating brass collar neck ring at cone apex
    rect(CX - 7, 37, 15, 4, K);
    seg(CX - 6, 38, CX + 3, 38, W, 1);
  }, K, 2);

  function drawWindowGlow(f) {
    // Warm flickering lantern mullion pane on left brick wall
    const warm = (f % 48) < 24;
    part(main, () => {
      rect(49, 102, 14, 14, W);
      rect(51, 104, 10, 10, W);
      for (let y = 104; y <= 113; y++) {
        for (let x = 51; x <= 60; x++) {
          const lit = warm || bayer(x, y) < 0.85;
          px(x, y, lit ? W : K);
        }
      }
      seg(56, 104, 56, 113, K, 2);
      seg(51, 108, 60, 108, K, 2);
      rect(49, 116, 14, 2, K);
    }, K, 1);
  }

  function drawCowl(f) {
    const ang = (f / 48) * Math.PI * 2;
    const dir = Math.cos(ang);
    const front = Math.sin(ang);

    // Rising wispy steam puffs drifting off exhaust mouth
    if (front > -0.35) {
      part(main, () => {
        for (let k = 0; k < 3; k++) {
          const u = ((f + k * 16) % 48) / 48;
          const sx = CX + dir * (9 + u * 16) + Math.sin(u * 6 + k) * 1.8;
          const sy = 24 - u * 9;
          if (u < 0.72) {
            const r = u < 0.35 ? 3.4 : 2.2;
            oval(sx, sy, r, r, W);
          }
        }
      }, K, 1);
    }

    part(main, () => {
      // Cylindrical neck on spindle
      for (let y = 30; y < 38; y++) {
        for (let x = CX - 7; x <= CX + 7; x++) {
          const u = (x - CX) / 7;
          const d = u < -0.1 ? 0.04 : (u < 0.4 ? 0.25 : 0.56);
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }
      // Iconic white scoop hood body
      const hood = [
        [CX - 9, 32], [CX - 11, 24], [CX - 5, 15],
        [CX + 7, 15], [CX + 11, 22], [CX + 9, 32]
      ];
      poly(hood, (x, y) => {
        const u = (x - CX) / 11;
        let d = u < -0.15 ? 0.0 : (u < 0.3 ? 0.16 : 0.48);
        if (y <= 18) d = 0.0;
        if (u > 0.45 && hatch(x, y, 4, 1, 1, 1)) return K;
        return bayer(x, y) < d ? K : W;
      });
      // Shifting dark circular exhaust mouth opening
      const mx = CX + dir * 8.4;
      const mw = 3.6 + Math.abs(front) * 4.8;
      if (front > -0.45) {
        oval(mx, 25, mw, 7.0, (x, y, u, v) => {
          return (Math.hypot(u, v) < 0.72) ? K : (bayer(x, y) < 0.72 ? K : W);
        });
      }
      // Pointed rear weathervane tail fin pointing opposite the mouth
      const vx = CX - dir * 19;
      if (Math.abs(dir) > 0.18) {
        poly([
          [CX - dir * 7, 18], [vx, 15], [vx - dir * 5.5, 20],
          [vx, 27], [CX - dir * 7, 28]
        ], (x, y) => (y <= 20 ? W : (bayer(x, y) < 0.24 ? K : W)));
        seg(CX - dir * 7, 20, vx, 20, K, 1);
      } else {
        rect(CX - 2, 14, 4, 11, W);
      }
      seg(CX - 4, 16, CX + 5, 16, W, 1);
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    drawWindowGlow(f);
    drawCowl(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oast_house_hop_kiln_mono;
},
function(){
const clockwork_astrolabe_shield_mono = (() => {
  // 黄金の星盤歯車が逆回転する天球儀の円盾　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(target, fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { target[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 78, CY = 78;

  // Static round shield with 4 cardinal crest lugs (radius ~59 + crest 4 = 63 -> 126px = 80.8%)
  part(base, () => {
    for (let y = CY - 64; y <= CY + 64; y++) {
      for (let x = CX - 64; x <= CX + 64; x++) {
        const dx = x - CX, dy = y - CY;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const crest = Math.pow(Math.abs(Math.cos(ang * 2)), 18) * 4.5;
        if (r > 59 + crest) continue;

        if (r >= 50.5) {
          // Outer carved antique gold beveled rim
          const lit = ((CX - x) * 0.4 + (CY - y) * 0.55) / 60;
          let d = 0.34 - lit * 0.36;
          if (r > 56.5 + crest * 0.5 && dx + dy > 0) d = 0.85;
          else if (r > 54.0 && r < 56.2) d -= 0.22;
          px(x, y, (d > 0.55 && hatch(x, y, 4, 1, -1, 1)) || bayer(x, y) < d ? K : W);
        } else {
          // Deep domed midnight enamel field with delicate radial engraving
          const u = dx / 50.5, v = dy / 50.5;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const lit = Math.max(0, -0.35 * u - 0.45 * v + 0.65 * z);
          let d = 0.90 - lit * 0.28;
          // Crisp light orbital hairlines engraved subtly into navy enamel
          if (Math.abs(r - 34) < 0.7 || Math.abs(r - 16) < 0.6) d = 0.35;
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }
    }
    // 8 bezel rivet studs
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rx = Math.round(CX + Math.cos(a) * 55);
      const ry = Math.round(CY + Math.sin(a) * 55);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.1) continue;
          if (d > 2.0) px(rx + dx, ry + dy, K);
          else px(rx + dx, ry + dy, (i & 1) === 0 ? W : (dx + dy < 0 ? W : K));
        }
      }
    }
  }, K, 2);

  const stars = [
    [45, 60], [107, 56], [49, 102], [111, 98], [67, 40], [91, 114], [38, 80], [116, 76]
  ];

  function drawAstrolabeRings(f) {
    const a1 = (f / 48) * Math.PI * 2;
    const a2 = -(f / 48) * Math.PI * 2;

    // Tiny twinkling stars inside enamel background
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const tw = ((f + i * 7) % 24) < 6;
      px(sx, sy, W);
      if (tw) {
        px(sx - 1, sy, W); px(sx + 1, sy, W);
        px(sx, sy - 1, W); px(sx, sy + 1, W);
      }
    }

    // Outer clockwise toothed golden gear ring (r=37.5..43.8 + teeth 3.2)
    part(main, () => {
      for (let y = CY - 49; y <= CY + 49; y++) {
        for (let x = CX - 49; x <= CX + 49; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r < 36.5 || r > 48.0) continue;
          const ang = Math.atan2(dy, dx) - a1;
          const teeth = Math.cos(ang * 12) > 0.35 ? 3.2 : 0;
          if (r < 37.5 || r > 43.8 + teeth) continue;
          const tick = Math.abs(Math.sin(ang * 12)) < 0.12 && r > 39 && r < 42.8;
          if (tick) px(x, y, K);
          else if (r > 43.0) px(x, y, W);
          else if (r < 39.2) px(x, y, K);
          else {
            const lit = ((CX - x) * 0.4 + (CY - y) * 0.5) / 48;
            px(x, y, bayer(x, y) < (0.28 - lit * 0.25) ? K : W);
          }
        }
      }
      // 4 bright rotating jewel pins on outer ring
      for (let i = 0; i < 4; i++) {
        const a = a1 + i * Math.PI * 0.5;
        const gx = Math.round(CX + Math.cos(a) * 40.6);
        const gy = Math.round(CY + Math.sin(a) * 40.6);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 2.3) px(gx + dx, gy + dy, d < 1.2 ? W : K);
          }
        }
      }
    }, K, 2);

    // Inner counter-rotating gear ring + 4 diagonal cross spokes
    part(main, () => {
      for (let y = CY - 34; y <= CY + 34; y++) {
        for (let x = CX - 34; x <= CX + 34; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r < 12 || r > 32.5) continue;
          const ang = Math.atan2(dy, dx) - a2;
          const gear = Math.cos(ang * 8) > 0.25 ? 2.6 : 0;
          const inRing = r >= 22.0 && r <= 28.0 + gear;
          const inSpoke = r >= 12.0 && r <= 22.6 && Math.abs(Math.sin(ang * 2)) < 0.20;
          if (!inRing && !inSpoke) continue;
          if (inSpoke && !inRing) {
            px(x, y, Math.sin(ang * 2) > 0 ? W : (bayer(x, y) < 0.45 ? K : W));
          } else if (r < 23.6) {
            px(x, y, K);
          } else {
            const lit = ((CX - x) * 0.35 + (CY - y) * 0.45) / 34;
            px(x, y, bayer(x, y) < (0.22 - lit * 0.22) ? K : W);
          }
        }
      }
      for (let i = 0; i < 4; i++) {
        const a = a2 + Math.PI * 0.25 + i * Math.PI * 0.5;
        const bx = Math.round(CX + Math.cos(a) * 25.4);
        const by = Math.round(CY + Math.sin(a) * 25.4);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) px(bx + dx, by + dy, W);
      }
    }, K, 2);
  }

  function drawCrescentAndCore(f) {
    const cAng = (f / 48) * Math.PI * 2;
    part(main, () => {
      for (let y = CY - 21; y <= CY + 21; y++) {
        for (let x = CX - 21; x <= CX + 21; x++) {
          const dx = x - CX, dy = y - CY;
          const lx = dx * Math.cos(-cAng) - dy * Math.sin(-cAng);
          const ly = dx * Math.sin(-cAng) + dy * Math.cos(-cAng);
          const dOut = Math.hypot(lx, ly);
          const dIn = Math.hypot(lx - 5.8, ly);
          const inCres = dOut <= 17.5 && dIn >= 12.2;
          const inNeedle = Math.abs(ly) <= 2.6 && lx >= 9 && lx <= 20.5 && (20.5 - lx) * 0.46 >= Math.abs(ly);
          if (inCres || inNeedle) {
            px(x, y, (ly < 0 || dOut > 14.5) ? W : (bayer(x, y) < 0.3 ? K : W));
          }
        }
      }
      // Glowing celestial core boss orb
      const pulse = Math.sin((f / 48) * Math.PI * 2) > 0.25;
      for (let y = CY - 9; y <= CY + 9; y++) {
        for (let x = CX - 9; x <= CX + 9; x++) {
          const r = Math.hypot(x - CX, y - CY);
          if (r > 8.6) continue;
          if (r < 3.4) px(x, y, W);
          else if (x - CX + y - CY < -2.2) px(x, y, W);
          else if (r < 6.4) px(x, y, pulse ? W : (bayer(x, y) < 0.4 ? K : W));
          else px(x, y, bayer(x, y) < 0.72 ? K : W);
        }
      }
    }, K, 2);

    // Delicate magic sparkle on upper-left rim
    const sp = f % 24;
    if (sp < 7) {
      const r = [0, 3, 5, 7, 5, 3, 0][sp];
      if (r > 0) {
        const sx = 45, sy = 42;
        part(main, () => {
          for (let k = -r; k <= r; k++) { px(sx + k, sy, W); px(sx, sy + k, W); }
          px(sx - 1, sy - 1, W); px(sx + 1, sy - 1, W);
          px(sx - 1, sy + 1, W); px(sx + 1, sy + 1, W);
        }, K, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    cur = main;
    drawAstrolabeRings(f);
    drawCrescentAndCore(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_astrolabe_shield_mono;
},
function(){
const sea_glass_pebbles_cluster_mono = (() => {
  // 波に磨かれ淡く透き通る海色のシーグラス群（五粒の小石と巡る透過光）12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Five distinct smooth frosted pebbles spanning x=18..137 (119px = 76.3%), y=31..126
  const PEBBLES = [
    // 1. Back-left Emerald (medium-dark frosted tone)
    { cx: 50, cy: 59, rx: 27, ry: 21.5, ang: -0.35, phase: 0, baseDark: 0.48, skew: (u, v) => u * v * 0.16, style: "diag" },
    // 2. Back-right Cobalt (deepest jewel halftone!)
    { cx: 104, cy: 55, rx: 25, ry: 25.5, ang: 0.25, phase: 11, baseDark: 0.66, skew: (u, v) => -u * 0.12, style: "cross" },
    // 3. Center-top Milky White / Frosted Opal (clean snowy tone!)
    { cx: 80, cy: 82, rx: 20.5, ry: 17, ang: -0.1, phase: 20, baseDark: 0.14, skew: (u, v) => 0.08 * Math.sin(u * 2), style: "dot" },
    // 4. Front-left Aqua Cyan (bright airy frosted tone!)
    { cx: 46, cy: 99, rx: 28, ry: 20, ang: 0.18, phase: 30, baseDark: 0.26, skew: (u, v) => -u * v * 0.15, style: "dot" },
    // 5. Front-right Seafoam Mint (soft mid-tone engraved!)
    { cx: 106, cy: 101, rx: 26, ry: 20.5, ang: -0.28, phase: 39, baseDark: 0.38, skew: (u, v) => v * 0.14, style: "horiz" }
  ];

  function drawPebble(p, f) {
    const dist = Math.min(((f - p.phase + 48) % 48), ((p.phase - f + 48) % 48));
    const glow = Math.max(0, 1 - dist / 11);
    const wavePos = -1.3 + (((f - p.phase + 48) % 48) / 14) * 2.6;
    const ca = Math.cos(p.ang), sa = Math.sin(p.ang);
    const R = Math.ceil(Math.max(p.rx, p.ry)) + 2;

    part(() => {
      for (let y = Math.floor(p.cy - R); y <= Math.ceil(p.cy + R); y++) {
        for (let x = Math.floor(p.cx - R); x <= Math.ceil(p.cx + R); x++) {
          const dx = x - p.cx, dy = y - p.cy;
          const lu = (dx * ca + dy * sa) / p.rx;
          const lv = (-dx * sa + dy * ca) / p.ry;
          const d2 = lu * lu + lv * lv + p.skew(lu, lv);
          if (d2 > 1.0) continue;
          const r = Math.sqrt(Math.max(0, d2));

          // Translucent frosted glass shading: deeper rim edge, luminous backlit lower-right core!
          let dark = p.baseDark;
          if (r > 0.78) dark += 0.28;
          else if (r > 0.60) dark += 0.08;
          const transCore = Math.max(0, 0.56 - Math.hypot(lu - 0.18, lv - 0.24)) * 0.62;
          const topLit = Math.max(0, -0.45 * lu - 0.50 * lv) * 0.34;
          const band = glow > 0 ? Math.max(0, 1 - Math.abs((lu + lv * 0.6) - wavePos) * 2.5) * glow * 0.45 : 0;
          dark = dark - transCore - topLit - band;

          // Distinct engraving flavor per pebble type so all 5 colors read distinctly in 1-bit!
          let isK;
          if (p.style === "cross" && dark > 0.55) {
            isK = hatch(x, y, 5, 1, 1, 1) || hatch(x, y, 5, 1, -1, 1) || bayer(x, y) < dark;
          } else if (p.style === "diag" && dark > 0.42) {
            isK = hatch(x, y, 5, 1, -1, 1) || bayer(x, y) < dark * 0.85;
          } else if (p.style === "horiz" && dark > 0.32) {
            isK = hatch(x, y, 5, 0, 1, 1) || bayer(x, y) < dark * 0.82;
          } else {
            isK = bayer(x, y) < dark;
          }

          // Crisp wet frosted highlight crescent on upper-left shoulder
          if (r > 0.42 && r < 0.70 && lu < -0.15 && lv < -0.18 && (lu + lv) < -0.72) isK = false;
          // Backlit subsurface caustic rim flash when wave passes
          if (r > 0.64 && r < 0.82 && lu > 0.1 && lv > 0.2 && glow > 0.25) isK = false;

          px(x, y, isK ? K : W);
        }
      }
      // Wet specular glint dot
      const gx = Math.round(p.cx - p.rx * 0.36), gy = Math.round(p.cy - p.ry * 0.34);
      px(gx, gy, W); px(gx + 1, gy, W); px(gx, gy + 1, W);
    }, K, 2);

    // Dainty tapered diamond caustic glint with crisp ink halo when light crests
    if (dist <= 5) {
      const sr = [6, 5, 4, 2, 1, 0][dist];
      if (sr >= 1) {
        const sx = Math.round(p.cx - p.rx * 0.3);
        const sy = Math.round(p.cy - p.ry * 0.3);
        part(() => {
          for (let k = -sr; k <= sr; k++) { px(sx + k, sy, W); px(sx, sy + k, W); }
          if (sr >= 3) {
            px(sx - 1, sy - 1, W); px(sx + 1, sy + 1, W);
            px(sx - 1, sy + 1, W); px(sx + 1, sy - 1, W);
          }
          if (sr >= 5) {
            px(sx - 2, sy, W); px(sx + 2, sy, W);
            px(sx, sy - 2, W); px(sx, sy + 2, W);
            px(sx - 2, sy - 1, W); px(sx + 2, sy - 1, W);
          }
        }, K, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    // Crisp wet-sand contact shadow beneath the cluster
    for (const p of PEBBLES) {
      const sy = Math.round(p.cy + p.ry * 0.78);
      for (let x = Math.round(p.cx - p.rx * 0.74); x <= Math.round(p.cx + p.rx * 0.74); x++) {
        for (let dy = 0; dy <= 3; dy++) {
          if (bayer(x, sy + dy) < (dy < 2 ? 0.75 : 0.45)) px(x, sy + dy, K);
        }
      }
    }
    cur = main;
    for (const p of PEBBLES) drawPebble(p, f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_glass_pebbles_cluster_mono;
},
function(){
const blacksmith_scroll_tongs_mono = (() => {
  // 赤熱の鉄を掴む鍛冶職人の長い鉄やっとこ（脈動する熱・跳ねる火花）12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(4, Math.floor(Math.min(x0, x1) - R));
    const xb = Math.min(N - 5, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(4, Math.floor(Math.min(y0, y1) - R));
    const yb = Math.min(N - 5, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, fn(x, y, ex, ey, r));
      }
    }
  }
  function curve(pts, r0, r1, fn) {
    const n = pts.length - 1;
    for (let i = 1; i <= n; i++) {
      const a = pts[i - 1], b = pts[i];
      cap(a[0], a[1], b[0], b[1], r0 + (r1 - r0) * ((i - 1) / n), r0 + (r1 - r0) * (i / n), fn);
    }
  }
  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ironShade(heat) {
    return (x, y, ex, ey, r) => {
      const lit = (-0.55 * ex - 0.72 * ey) / (r || 1);
      // Warm bright reflection near the glowing hot billet at upper-left
      const dHot = Math.hypot(x - 42, y - 42);
      if (dHot < 30 && (ex + ey > -0.2) && heat > 0.25) {
        return bayer(x, y) < (0.58 - heat * 0.34) ? K : W;
      }
      // Classic forged iron cross-hatch texture with crisp white top edge highlight
      if (lit > 0.60) return W;
      if (lit > 0.22) return bayer(x, y) < 0.42 ? K : W;
      if (lit > -0.22) return (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < 0.68) ? K : W;
      return (hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < 0.85) ? K : W;
    };
  }

  function drawHotIron(heat) {
    // Glowing radiant forged iron piece nestled between scroll jaws (white-hot core -> stippled heat edge!)
    part(() => {
      const billet = [
        [26, 35], [40, 23], [59, 37], [54, 54], [37, 59], [23, 47]
      ];
      poly(billet, (x, y) => {
        const d = Math.hypot(x - 41, y - 41);
        const core = (1 - d / 21) + heat * 0.42;
        if (core > 0.78) return W;
        if (core > 0.56) return bayer(x, y) < 0.12 ? K : W;
        if (core > 0.36) return bayer(x, y) < 0.38 ? K : W;
        if (core > 0.20) return bayer(x, y) < 0.64 ? K : W;
        return K;
      });
      // Beveled corner specular facets
      rect(37, 30, 5, 3, W);
      rect(36, 39, 6, 4, W);
    }, K, 2);
  }

  function drawTongs(heat) {
    const steel = ironShade(heat);
    // Span diagonally x=22..139 (117px = 75%), y=18..137 (119px = 76.3%)
    // Lower/back arm
    part(() => {
      curve([[69, 69], [60, 65], [44, 65], [30, 60], [24, 49], [28, 41]], 5.8, 3.3, steel);
      curve([[69, 69], [85, 90], [104, 114], [122, 132]], 5.6, 3.8, steel);
      oval(124, 133, 5.2, 5.2, (x, y, u, v) => {
        if (u + v < -0.35) return W;
        return bayer(x, y) < (u + v < 0.5 ? 0.52 : 0.85) ? K : W;
      });
    }, K, 2);

    drawHotIron(heat);

    // Upper/front arm
    part(() => {
      curve([[69, 69], [64, 53], [64, 37], [53, 26], [42, 22], [35, 26]], 5.8, 3.3, steel);
      curve([[69, 69], [91, 82], [114, 100], [133, 114]], 5.6, 3.8, steel);
      oval(135, 116, 5.2, 5.2, (x, y, u, v) => {
        if (u + v < -0.35) return W;
        return bayer(x, y) < (u + v < 0.5 ? 0.52 : 0.85) ? K : W;
      });
    }, K, 2);

    // Heavy round forged pivot boss rivet joining both arms
    part(() => {
      oval(69, 69, 10.5, 10.5, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.72) return (u + v < 0) ? (bayer(x, y) < 0.35 ? K : W) : (bayer(x, y) < 0.84 ? K : W);
        return (u + v < -0.28) ? W : (bayer(x, y) < 0.56 ? K : W);
      });
      oval(69, 69, 4.6, 4.6, (x, y, u, v) => (u + v < -0.2 ? W : (bayer(x, y) < 0.5 ? K : W)));
    }, K, 2);
  }

  function drawSparks(f) {
    // Crisp ember sparks popping off the red-hot iron billet with clean ink halos
    const sparks = [
      { s: 0, dx: -11, dy: -11 },
      { s: 18, dx: -15, dy: -7 },
      { s: 10, dx: -5, dy: -13 }
    ];
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const age = (f - sp.s + 36) % 36;
      if (age >= 13) continue;
      const u = age / 12;
      const sx = 32 + sp.dx * u;
      const sy = 27 + sp.dy * u + 8 * u * u;
      part(() => {
        if (i === 0 && age < 4) {
          const r = age < 2 ? 4 : 3;
          rect(Math.round(sx - 1), Math.round(sy - 1), 3, 3, W);
          for (let k = -r; k <= r; k++) {
            px(sx + k, sy, W);
            px(sx, sy + k, W);
          }
        } else {
          const sz = u < 0.45 ? 3 : 2;
          rect(Math.round(sx), Math.round(sy), sz, sz, W);
        }
      }, K, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    const heat = 0.55 + 0.45 * Math.sin((f / 36) * Math.PI * 2 + 0.5);
    drawTongs(heat);
    drawSparks(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blacksmith_scroll_tongs_mono;
},
function(){
const mon_accordion_mimic_imp_mono = (() => {
  // 蛇腹を伸び縮みさせ陽気に鳴くアコーディオン妖精　12fps・32コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) * 0.5), Math.round(y - (w - 1) * 0.5), w, w, c);
    }
  }
  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawNote(cx, cy) {
    part(() => {
      oval(cx, cy + 9, 4.6, 3.6, W);
      rect(cx + 3, cy - 3, 2, 12, W);
      rect(cx + 3, cy - 3, 6, 3, W);
      rect(cx + 7, cy, 2, 3, W);
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);

    const ph = (f / 32) * Math.PI * 2;
    const stretch = Math.sin(ph);
    const hop = Math.round(Math.abs(Math.sin(ph)) * 11);
    const gap = Math.round(30 + stretch * 10); // 20px tight .. 40px wide open!
    const bodyH = Math.round(48 - stretch * 4);
    const cx = 78;
    const cy = 85 - hop;
    const topY = cy - Math.floor(bodyH / 2);
    const botY = topY + bodyH;
    const lx0 = cx - Math.floor(gap / 2) - 24;
    const lx1 = cx - Math.floor(gap / 2);
    const rx0 = cx + Math.ceil(gap / 2);
    const rx1 = rx0 + 24;

    // Ground contact shadow shrinking during high hop
    const shR = 45 - hop * 1.4;
    cur = main;
    oval(cx, 130, shR, 6.5, (x, y, u, v) => bayer(x, y) < (0.72 - Math.hypot(u, v) * 0.35) ? K : W);

    // Cute hopping legs & boots
    const kick = Math.round(Math.sin(ph * 2) * 4);
    part(() => {
      rect(lx0 + 9, botY - 2, 8, 12 + Math.max(0, -kick), K);
      oval(lx0 + 11, botY + 12 + Math.max(0, -kick), 9, 5.5, (x, y, u, v) => (v < -0.25 ? W : (bayer(x, y) < 0.72 ? K : W)));
      rect(rx0 + 8, botY - 2, 8, 12 + Math.max(0, kick), K);
      oval(rx0 + 14, botY + 12 + Math.max(0, kick), 9, 5.5, (x, y, u, v) => (v < -0.25 ? W : (bayer(x, y) < 0.72 ? K : W)));
    }, K, 2);

    // Waving arms & crisp white gloved hands
    const armY = cy + Math.round(Math.cos(ph * 2) * 6);
    part(() => {
      seg(lx0 + 2, cy + 4, lx0 - 10, armY - 2, K, 6);
      seg(lx0 + 1, cy + 2, lx0 - 9, armY - 3, W, 1);
      oval(lx0 - 12, armY - 4, 6.2, 5.8, (x, y, u, v) => (u + v < 0.2 ? W : (bayer(x, y) < 0.3 ? K : W)));
      seg(rx1 - 2, cy + 4, rx1 + 10, armY - 2, K, 6);
      seg(rx1 - 1, cy + 2, rx1 + 9, armY - 3, W, 1);
      oval(rx1 + 12, armY - 4, 6.2, 5.8, (x, y, u, v) => (u + v < 0.2 ? W : (bayer(x, y) < 0.3 ? K : W)));
    }, K, 2);

    // Accordion pleated bellows stretching wide & compressing tight!
    part(() => {
      const pleats = 5;
      for (let y = topY + 2; y <= botY - 2; y++) {
        const v = (y - cy) / (bodyH * 0.5);
        for (let x = lx1; x < rx0; x++) {
          const u = (x - lx1) / Math.max(1, rx0 - lx1);
          const wave = Math.sin(u * pleats * Math.PI * 2);
          let d = 0.38 - wave * 0.32;
          if (Math.abs(v) > 0.85) d += 0.20;
          if (wave < -0.78) px(x, y, K);
          else if (wave > 0.30 && Math.abs(v) < 0.85) px(x, y, W);
          else px(x, y, bayer(x, y) < d ? K : W);
        }
      }
      // Open cheerful singing mouth across bellows with crisp black halo so it reads clearly
      const mw = Math.round(10 + Math.max(0, stretch) * 6);
      const mh = Math.round(7.5 + Math.max(0, stretch) * 4.5);
      oval(cx, cy + 9, mw + 2, mh + 2, K);
      oval(cx, cy + 9, mw, mh, (x, y, u, v) => {
        if (v < -0.45 && Math.abs(u) < 0.72) return W; // smiling top teeth
        if (v > 0.35 && Math.abs(u) < 0.65) return bayer(x, y) < 0.30 ? K : W; // tongue
        return K;
      });
    }, K, 2);

    // Little curved imp horns perched atop each casing
    part(() => {
      poly([[lx0 + 8, topY + 2], [lx0 + 2, topY - 15], [lx0 + 20, topY + 2]], (x, y) => {
        if (y < topY - 8) return K;
        return x < lx0 + 11 ? W : (bayer(x, y) < 0.4 ? K : W);
      });
      poly([[rx1 - 8, topY + 2], [rx1 - 2, topY - 15], [rx1 - 20, topY + 2]], (x, y) => {
        if (y < topY - 8) return K;
        return x < rx1 - 11 ? W : (bayer(x, y) < 0.4 ? K : W);
      });
    }, K, 2);

    // Left red casing (engraved deep tone with crisp white trim, piano keys, big expressive eye)
    part(() => {
      for (let y = topY; y <= botY; y++) {
        for (let x = lx0; x <= lx1; x++) {
          if (y <= topY + 2 || y >= botY - 2) {
            px(x, y, y <= topY + 2 ? W : (bayer(x, y) < 0.5 ? K : W));
          } else {
            const d = (y < cy ? 0.56 : 0.74) + (x > lx1 - 4 ? 0.16 : 0);
            px(x, y, (hatch(x, y, 5, 1, 1, 1) || bayer(x, y) < d) ? K : W);
          }
        }
      }
      // Crisp ivory piano keys along left edge
      for (let k = 0; k < 4; k++) {
        const ky = topY + 17 + k * 7;
        if (ky + 4 >= botY) break;
        rect(lx0 + 2, ky, 11, 5, W);
        if (k < 3) rect(lx0 + 2, ky + 4, 7, 2, K);
      }
      // Big round expressive eye with catchlight
      oval(lx1 - 7, topY + 13, 6.8, 8.2, K);
      oval(lx1 - 7, topY + 13, 4.8, 6.0, W);
      oval(lx1 - 6, topY + 13, 2.4, 3.4, K);
      rect(lx1 - 9, topY + 9, 2, 2, W);
      // Rosy stippled cheek
      oval(lx1 - 7, topY + 25, 4, 2.2, (x, y) => hatch(x, y, 3, 1, -1, 1) ? W : K);
    }, K, 2);

    // Right red casing (pearl bass buttons + big expressive eye)
    part(() => {
      for (let y = topY; y <= botY; y++) {
        for (let x = rx0; x <= rx1; x++) {
          if (y <= topY + 2 || y >= botY - 2) {
            px(x, y, y <= topY + 2 ? W : (bayer(x, y) < 0.5 ? K : W));
          } else {
            const d = (y < cy ? 0.56 : 0.74) + (x > rx1 - 6 ? 0.16 : 0);
            px(x, y, (hatch(x, y, 5, 1, -1, 1) || bayer(x, y) < d) ? K : W);
          }
        }
      }
      // Neat round pearl bass buttons along right outer edge
      for (let k = 0; k < 4; k++) {
        const by = topY + 18 + k * 7;
        if (by + 3 >= botY) break;
        oval(rx1 - 5, by, 2.4, 2.2, W);
      }
      // Big round expressive eye with catchlight
      oval(rx0 + 7, topY + 13, 6.8, 8.2, K);
      oval(rx0 + 7, topY + 13, 4.8, 6.0, W);
      oval(rx0 + 6, topY + 13, 2.4, 3.4, K);
      rect(rx0 + 4, topY + 9, 2, 2, W);
      oval(rx0 + 7, topY + 25, 4, 2.2, (x, y) => hatch(x, y, 3, 1, 1, 1) ? W : K);
    }, K, 2);

    // Two cheerful floating music notes
    const n1 = (f % 16) / 16;
    drawNote(cx - 12 - Math.round(n1 * 6), Math.round(topY - 15 - n1 * 12));
    const n2 = ((f + 8) % 16) / 16;
    drawNote(cx + 16 + Math.round(n2 * 6), Math.round(topY - 13 - n2 * 12));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_accordion_mimic_imp_mono;
},
function(){
const person_bell_founder_mono = (() => {
  // 溶けた青銅を鋳型へ注ぐエプロン姿の鐘鋳物師　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) * 0.5), Math.round(y - (w - 1) * 0.5), w, w, c);
    }
  }
  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawBaseShadow() {
    cur = main;
    oval(76, 134, 54, 7.2, (x, y, u, v) => bayer(x, y) < (0.76 - Math.hypot(u, v) * 0.35) ? K : W);
  }

  function drawBellMold(glow) {
    part(() => {
      const mold = [
        [96, 86], [118, 86], [123, 98], [128, 116], [132, 132],
        [83, 132], [87, 116], [92, 98]
      ];
      poly(mold, (x, y) => {
        const u = (x - 107) / 22;
        if (y <= 93 && glow > 0.35) return bayer(x, y) < 0.25 ? K : W;
        const d = 0.42 + u * 0.36;
        return (u > 0.35 && hatch(x, y, 4, 1, 1, 1)) || bayer(x, y) < d ? K : W;
      });
      // Two forged iron clamping hoops encircling the bell mold
      for (const hy of [102, 120]) {
        const hw = hy === 102 ? 18 : 22;
        for (let x = 107 - hw; x <= 107 + hw; x++) {
          px(x, hy, x < 100 ? W : (bayer(x, hy) < 0.6 ? K : W));
          px(x, hy + 1, K);
          px(x, hy + 2, K);
          px(x, hy + 3, K);
        }
        rect(107 - hw + 2, hy + 1, 3, 2, W);
        rect(107 + hw - 5, hy + 1, 3, 2, W);
      }
      // Subtle molded rib contour
      seg(96, 94, 92, 128, W, 1);
      seg(118, 94, 122, 128, K, 2);
      // Molten pouring basin glowing bright white inside clay funnel
      oval(107, 87.5, 14, 5.8, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.72) return v < 0 ? (bayer(x, y) < 0.4 ? K : W) : K;
        return r < 0.48 ? W : (bayer(x, y) < (glow > 0.3 ? 0.16 : 0.35) ? K : W);
      });
    }, K, 2);
  }

  function drawArtisan(shift, glow) {
    // Heavy leather boots
    part(() => {
      rect(35, 122, 14, 11, K);
      rect(38, 124, 6, 3, W);
      rect(33, 131, 18, 4, K);
      rect(55, 122, 14, 11, K);
      rect(58, 124, 6, 3, W);
      rect(55, 131, 18, 4, K);
    }, K, 2);

    // Trousers, linen shirt & thick hatched leather founder apron
    part(() => {
      rect(38, 102, 27, 22, (x, y) => bayer(x, y) < 0.8 ? K : W);
      // Light cream linen shirt
      poly([
        [33, 55 + shift], [67, 55 + shift], [69, 85 + shift], [31, 85 + shift]
      ], (x, y) => {
        if (x > 58 && glow > 0.25) return W;
        return bayer(x, y) < (x < 50 ? 0.08 : 0.22) ? K : W;
      });
      // Thick leather apron (distinct diagonal cross-hatching so it contrasts crisply with shirt!)
      poly([
        [40, 57 + shift], [63, 57 + shift], [69, 85 + shift],
        [72, 121], [35, 121], [36, 85 + shift]
      ], (x, y) => {
        if (x >= 62 && y < 107 && glow > 0.25) return bayer(x, y) < 0.18 ? K : W;
        const d = x < 48 ? 0.42 : (x < 60 ? 0.56 : 0.72);
        return (hatch(x, y, 5, 1, 1, 1) || bayer(x, y) < d) ? K : W;
      });
      // Straps, waist belt, brass buckle, stitched tool pocket
      seg(40, 55 + shift, 42, 66 + shift, K, 4);
      seg(60, 55 + shift, 62, 66 + shift, K, 4);
      rect(60, 62 + shift, 4, 4, W);
      rect(36, 83 + shift, 34, 4, K);
      rect(58, 83 + shift, 5, 4, W);
      rect(44, 94, 16, 11, (x, y) => hatch(x, y, 4, 1, -1, 1) ? K : W);
      seg(44, 94, 59, 94, W, 1);
    }, K, 2);

    // Expressive head, rolled cloth cap, focused eye looking down toward pour
    part(() => {
      rect(45, 48 + shift, 13, 9, bayer(45, 48) < 0.2 ? K : W);
      oval(51, 39 + shift, 13.8, 14.8, (x, y, u, v) => {
        if (u > 0.3 && v > -0.1) return W; // warm firelight illuminating face!
        return bayer(x, y) < (u < -0.25 ? 0.38 : 0.12) ? K : W;
      });
      // Focused eye, brow & tiny sculpted nose contour looking toward crucible
      rect(58, 37 + shift, 4, 4, K);
      px(58, 37 + shift, W);
      seg(55, 33 + shift, 62, 35 + shift, K, 2);
      rect(63, 40 + shift, 3, 2, W);
      px(64, 42 + shift, K);
      // Curly dark hair & sideburn
      oval(40, 38 + shift, 7, 9.5, (x, y) => (hatch(x, y, 3, 1, 1, 2) || bayer(x, y) < 0.78) ? K : W);
      // Classic rolled cloth founder cap
      oval(50, 27 + shift, 15, 8.2, (x, y, u, v) => {
        if (v > 0.22) return bayer(x, y) < 0.45 ? K : W;
        return (hatch(x, y, 5, 1, -1, 1) || bayer(x, y) < 0.62) ? K : W;
      });
      seg(36, 30 + shift, 64, 30 + shift, W, 2);
    }, K, 2);

    // Arms + heavy leather gauntlets gripping crucible rod
    part(() => {
      seg(54, 64 + shift, 72, 66 + shift, W, 6);
      oval(74, 65 + shift, 7, 5.5, (x, y) => bayer(x, y) < 0.7 ? K : W);
      seg(40, 64 + shift, 65, 71 + shift, W, 9);
      seg(38, 69 + shift, 64, 76 + shift, K, 2);
      rect(63, 66 + shift, 4, 9, bayer(63, 66) < 0.3 ? K : W);
      oval(74, 73 + shift, 8.5, 5.8, (x, y, u, v) => u > 0.2 ? (bayer(x, y) < 0.45 ? K : W) : (bayer(x, y) < 0.72 ? K : W));
      seg(72, 72 + shift, 85, 65 + shift, K, 4);
    }, K, 2);
  }

  function drawCrucibleAndPour(shift, f) {
    const cx = 92, cy = 62 + shift;
    part(() => {
      const pot = [
        [cx - 13, cy - 7], [cx + 9, cy - 2], [cx + 16, cy + 5],
        [cx + 3, cy + 14], [cx - 13, cy + 9]
      ];
      poly(pot, (x, y) => {
        if (y <= cy - 2) return W;
        return (bayer(x, y) < (x > cx + 4 ? 0.48 : 0.76) || hatch(x, y, 4, 1, 1, 1)) ? K : W;
      });
      oval(cx + 2, cy - 2, 10, 4.5, W);
    }, K, 2);

    // Rippling bright white-core molten bronze stream pouring into bell mold funnel
    part(() => {
      const sx0 = 104, sy0 = 65 + shift;
      const sx1 = 107, sy1 = 87.5;
      for (let y = Math.floor(sy0); y <= Math.ceil(sy1); y++) {
        const u = (y - sy0) / (sy1 - sy0);
        const mx = sx0 + (sx1 - sx0) * u + Math.sin(u * 6 - f * 0.55) * 1.1;
        const w = u < 0.25 ? 4.8 : 3.4;
        for (let x = Math.round(mx - w); x <= Math.round(mx + w); x++) {
          const dist = Math.abs(x - mx);
          if (dist <= w * 0.65) px(x, y, W);
          else px(x, y, bayer(x, y) < 0.4 ? K : W);
        }
      }
      const sp = (f % 6) < 3 ? 2 : 0;
      oval(100 - sp, 82, 2, 2, W);
      oval(114 + sp, 82, 2, 2, W);
    }, K, 2);

    // Rising delicate ember sparks floating up from molten pour
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 9) % 36) / 36;
      const sx = 103 + i * 3.2 + Math.sin(u * 8 + i * 2) * 7.8;
      const sy = 80 - u * 56;
      if (sy < 18) continue;
      part(() => {
        rect(Math.round(sx), Math.round(sy), i % 2 === 0 && u < 0.55 ? 3 : 2, 3, W);
      }, K, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    const shift = Math.sin((f / 36) * Math.PI * 2) > 0.45 ? 2 : 0;
    const glow = 0.5 + 0.5 * Math.sin((f / 36) * Math.PI * 4);
    drawBaseShadow();
    drawBellMold(glow);
    drawArtisan(shift, glow);
    drawCrucibleAndPour(shift, f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_bell_founder_mono;
},
function(){
const animal_chevrotain_mouse_deer_mono = (() => {
  // 鉛筆のように細い脚を持つ森の小さなマメジカ（白斑点列・大きな瞳・踏み出す前脚）12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) * 0.5), Math.round(y - (w - 1) * 0.5), w, w, c);
    }
  }
  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    const stepPhase = f >= 14 && f <= 30 ? Math.sin(((f - 14) / 16) * Math.PI) : 0;
    const twitch = (f === 8 || f === 9 || f === 38 || f === 39) ? 1 : 0;
    const blink = (f === 32 || f === 33);
    const tailWag = (f % 24) < 6 ? 2 : 0;

    // Small mossy ground tuft base anchor with organic grass blades
    part(() => {
      oval(80, 132, 52, 6, (x, y, u, v) => (v > 0.1 ? K : (bayer(x, y) < 0.42 ? K : W)));
      seg(34, 129, 58, 129, W, 2);
      seg(92, 129, 118, 129, W, 2);
      seg(35, 129, 31, 123, K, 2);
      seg(39, 129, 41, 124, K, 2);
      seg(112, 129, 115, 123, K, 2);
      seg(118, 129, 123, 124, K, 2);
    }, K, 2);

    // FAR pencil-thin back & front legs
    part(() => {
      seg(66, 90, 64, 128, K, 4);
      rect(60, 128, 6, 4, K);
      seg(101, 86, 106, 106, K, 4);
      seg(106, 106, 102, 128, K, 4);
      rect(98, 128, 6, 4, K);
    }, K, 2);

    // Short fluffy mouse-deer tail with bright white underside
    part(() => {
      oval(126, 69 - tailWag, 7.2, 9.6, (x, y, u, v) => (u < -0.15 ? (bayer(x, y) < 0.62 ? K : W) : W));
    }, K, 2);

    // Plump arched body with engraved fur coat, crisp creamy white belly/throat bib & rows of white spots!
    part(() => {
      oval(92, 73, 35, 24, (x, y, u, v) => {
        if (v > 0.62 && u < 0.48) return W; // bright white belly
        if (v < -0.52) return bayer(x, y) < 0.24 ? K : W; // sunlit warm ridge
        const d = 0.44 + v * 0.22 + (u > 0.35 ? 0.20 : 0);
        return bayer(x, y) < d ? K : W;
      });
      // Rounded chest shoulder contour + bright white chest bib
      oval(65, 75, 17, 17, (x, y, u, v) => {
        if (u < -0.25 && v > 0.08) return W;
        return bayer(x, y) < (v < -0.2 ? 0.30 : 0.50) ? K : W;
      });
      // Slender arched neck connecting body smoothly to dainty head
      poly([
        [55, 48], [67, 57], [69, 77], [48, 73], [46, 55]
      ], (x, y) => {
        if (x < 53 && y > 55) return W; // white throat stripe
        return bayer(x, y) < (y < 59 ? 0.34 : 0.52) ? K : W;
      });
      // Signature horizontal rows of crisp white chevrotain flank spots!
      const spots = [
        [75, 64], [87, 64], [99, 64], [111, 66],
        [71, 73], [83, 73], [95, 73], [107, 73], [118, 75],
        [78, 82], [90, 82], [102, 82], [113, 82]
      ];
      for (const [sx, sy] of spots) {
        oval(sx, sy, 3.2, 1.8, W);
      }
    }, K, 2);

    // NEAR pencil-thin hind leg (graceful deer hock bend)
    part(() => {
      oval(112, 82, 10.5, 14, (x, y, u, v) => (u < -0.15 ? (bayer(x, y) < 0.36 ? K : W) : (bayer(x, y) < 0.62 ? K : W)));
      seg(114, 92, 119, 106, K, 4);
      seg(119, 106, 117, 128, K, 3);
      seg(115, 106, 114, 127, W, 1); // sunlit slender front shin highlight!
      rect(112, 128, 7, 4, K);
    }, K, 1);

    // NEAR pencil-thin front leg (gently lifts, bends & steps forward!)
    part(() => {
      const liftY = Math.round(stepPhase * 13);
      const fwdX = Math.round(stepPhase * 13);
      const kneeX = 55 - Math.round(stepPhase * 9);
      const kneeY = 108 - Math.round(stepPhase * 7);
      const hoofX = 53 - fwdX;
      const hoofY = 128 - liftY;
      seg(57, 88, kneeX, kneeY, K, 4);
      seg(kneeX, kneeY, hoofX, hoofY, K, 3);
      seg(kneeX - 1, kneeY, hoofX - 1, hoofY, W, 1);
      rect(hoofX - 3, hoofY, 7, 4, K);
    }, K, 2);

    // Far ear behind head
    part(() => {
      poly([[53, 44], [58, 25], [64, 29], [60, 46]], (x, y) => bayer(x, y) < 0.68 ? K : W);
    }, K, 2);

    // Delicate dainty head + huge luminous dewy eye + pointed nose
    part(() => {
      oval(46, 50, 16.5, 14, (x, y, u, v) => {
        if (v < -0.45) return bayer(x, y) < 0.22 ? K : W;
        if (v > 0.44) return W;
        return bayer(x, y) < (u < -0.2 ? 0.34 : 0.50) ? K : W;
      });
      // Pointed tapering snout facing left
      poly([
        [34, 43], [18, 52], [23, 59], [39, 61]
      ], (x, y) => {
        if (y >= 54) return W;
        return bayer(x, y) < (x < 28 ? 0.58 : 0.36) ? K : W;
      });
      // Shiny dark nose tip
      oval(20, 54, 3.2, 2.8, K);
      px(19, 53, W);
      // Huge adorable dewy mouse-deer eye (with quick cute blink)
      if (blink) {
        seg(37, 49, 46, 49, K, 2);
      } else {
        oval(41, 49, 6.4, 6.8, K);
        rect(38, 45, 3, 3, W); // primary crisp bright glint
        rect(43, 51, 2, 2, W); // secondary dewy glint
      }
      seg(40, 40, 45, 40, W, 1);
    }, K, 2);

    // Near teardrop ear (twitches cheerfully!)
    part(() => {
      const tx = twitch ? 4 : 0;
      const ty = twitch ? 4 : 0;
      poly([
        [48, 41], [50 + tx, 25 + ty], [59 + tx, 30 + ty], [55, 44]
      ], (x, y) => {
        if (x >= 51 + tx * 0.5 && x <= 56 + tx * 0.5 && y >= 30 + ty && y <= 39 + ty) {
          return bayer(x, y) < 0.14 ? K : W;
        }
        return bayer(x, y) < 0.45 ? K : W;
      });
    }, K, 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_chevrotain_mouse_deer_mono;
},
function(){
const food_paris_brest_ring_mono = (() => {
  // 輪形のシューにクリームが輝くパリブレスト（焼きアーモンド・粉砂糖）12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(target, fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { target[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 78;

  // Cast shadow beneath pastry wheel (width span 18..138 -> 120px = 76.9%)
  part(base, () => {
    oval(CX, 102, 57, 30, (x, y) => (hatch(x, y, 3, 1, 1, 2) || bayer(x, y) < 0.78) ? K : W);
  }, K, 2);

  function drawChoux(target, cy, rxOut, ryOut, rxIn, ryIn, isTop) {
    part(target, () => {
      for (let y = Math.floor(cy - ryOut - 2); y <= Math.ceil(cy + ryOut + 2); y++) {
        for (let x = Math.floor(CX - rxOut - 2); x <= Math.ceil(CX + rxOut + 2); x++) {
          const dx = x - CX, dy = y - cy;
          const rOut = Math.hypot(dx / rxOut, dy / ryOut);
          const rIn = Math.hypot(dx / rxIn, dy / ryIn);
          if (rOut > 1.0 || rIn < 1.0) continue;
          const ang = Math.atan2(dy / ryOut, dx / rxOut);
          const bump = Math.sin(ang * 10) * 0.08;
          const t = Math.max(0, Math.min(1, (rOut - rxIn / rxOut) / (1 - rxIn / rxOut)));
          const dome = Math.sin(t * Math.PI);
          const lit = -0.35 * (dx / rxOut) - 0.55 * (dy / ryOut) + 0.58 * dome + bump;
          let d = isTop ? (0.48 - lit * 0.52) : (0.62 - lit * 0.45);
          // Delicate powdered sugar clusters scattered across upper crown dome!
          if (isTop && dome > 0.42 && dy / ryOut < 0.72) {
            const dust = bayer(x, y) + 0.16 * Math.sin(ang * 7);
            if (dust > 0.68) d = 0.0;
          }
          const isK = (d > 0.58 && hatch(x, y, 5, 1, -1, 1)) || bayer(x, y) < d;
          px(x, y, isK ? K : W);
        }
      }
      if (isTop) {
        for (let a = 0; a < 90; a++) {
          const ang = (a / 90) * Math.PI * 2;
          px(CX + Math.cos(ang) * (rxIn + 1.0), cy + Math.sin(ang) * (ryIn + 1.0), K);
        }
      }
    }, K, 2);
  }

  // Lower baked choux half into base
  drawChoux(base, 91, 58, 33, 24, 14, false);

  function drawCreamSwirls(f) {
    const sweep = (f / 48) * Math.PI * 2;
    const count = 14;
    const list = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      list.push({ a, y: Math.sin(a) });
    }
    list.sort((p, q) => p.y - q.y);

    part(main, () => {
      for (const s of list) {
        const px0 = CX + Math.cos(s.a) * 44;
        const py0 = 77 + Math.sin(s.a) * 28;
        let dAng = Math.abs(s.a - (sweep - Math.PI));
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
        const shine = Math.max(0, 1 - dAng / 0.85);
        oval(px0, py0, 10.2, 8.8, (x, y, u, v) => {
          const r = Math.hypot(u, v);
          const swirl = Math.sin(Math.atan2(v, u) * 3 + r * 3.5);
          const lit = -0.35 * u - 0.5 * v + (1 - r) * 0.45 + swirl * 0.24 + shine * 0.36;
          return bayer(x, y) < (0.58 - lit * 0.62) ? K : W;
        });
      }
    }, K, 2);
  }

  // Pre-build static top crown + hollow dark opening + sliced almonds overlay
  const topBuf = new Uint32Array(N * N);
  // Hollow center cavity
  part(topBuf, () => {
    oval(CX, 63, 20.5, 9.8, (x, y, u, v) => (v > 0.28 ? (bayer(x, y) < 0.65 ? K : W) : K));
  }, K, 1);
  // Top domed sugar-dusted choux ring
  drawChoux(topBuf, 56, 56, 31, 22.5, 12.6, true);
  // Toasted sliced almonds crowning the top ring
  const almonds = [
    { x: 41, y: 46, ang: -0.5 }, { x: 60, y: 34, ang: 0.2 },
    { x: 83, y: 32, ang: -0.15 }, { x: 108, y: 39, ang: 0.55 },
    { x: 119, y: 55, ang: 1.1 }, { x: 32, y: 62, ang: 1.2 },
    { x: 48, y: 71, ang: -0.35 }, { x: 74, y: 78, ang: 0.15 },
    { x: 101, y: 74, ang: -0.4 }, { x: 115, y: 67, ang: 0.3 }
  ];
  for (const a of almonds) {
    const ca = Math.cos(a.ang), sa = Math.sin(a.ang);
    part(topBuf, () => {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const u = (dx * ca + dy * sa) / 7.8;
          const v = (-dx * sa + dy * ca) / 4.2;
          if (u * u + v * v > 1) continue;
          if (u * u + v * v > 0.68) px(a.x + dx, a.y + dy, bayer(a.x + dx, a.y + dy) < 0.68 ? K : W);
          else px(a.x + dx, a.y + dy, W);
        }
      }
    }, K, 1);
  }

  function twinkle(f, at, cx, cy) {
    const t = (f - at + 48) % 48;
    if (t >= 7) return;
    const r = [0, 3, 5, 7, 5, 3, 0][t];
    if (r === 0) return;
    part(main, () => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W);
      px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W);
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    drawCreamSwirls(f);
    for (let i = 0; i < N * N; i++) if (topBuf[i]) main[i] = topBuf[i];
    cur = main;
    twinkle(f, 0, 50, 41);
    twinkle(f, 16, 106, 46);
    twinkle(f, 32, 76, 80);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_paris_brest_ring_mono;
}
]);
