window.pixelBatch("6901-16bit",[
function(){
const collarbone_ribbon_neck_16bit = (() => {
  // 鎖骨が美しい首元 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const S0 = rgb("#8c4a55");
  const S1 = rgb("#b86d6d");
  const S2 = rgb("#dc9689");
  const S3 = rgb("#f2beac");
  const S4 = rgb("#ffe0cc");
  const S5 = rgb("#fff4eb");
  const R0 = rgb("#461b39");
  const R1 = rgb("#782d59");
  const R2 = rgb("#b84b7d");
  const R3 = rgb("#e67ea6");
  const R4 = rgb("#ffc4da");
  const G0 = rgb("#7d4f1c");
  const G1 = rgb("#c99330");
  const G2 = rgb("#f5cf64");
  const G3 = rgb("#fff5bf");
  const C0 = rgb("#232945");
  const C1 = rgb("#37416b");
  const C2 = rgb("#526194");
  const C3 = rgb("#7d8ebf");
  const C4 = rgb("#b5c2e6");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let d = -r; d <= r; d++) {
      px(x + d, y, d === 0 ? W : c);
      px(x, y + d, d === 0 ? W : c);
    }
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const breath = Math.sin(a);
    const by = Math.round(breath * 1.15);
    const glowPhase = (Math.sin(a) + 1) * 0.5;
    const sway = Math.sin(a - 0.6) * 1.2;

    // Back dark velvet collar shadow hint behind shoulders
    part(() => {
      poly([
        [8, 46 + by], [20, 40 + by], [48, 40 + by], [60, 46 + by],
        [56, 56], [34, 60], [12, 56]
      ], C0);
    }, K);

    // Main neck, graceful V-tapered chin/jaw silhouette, and sloping rounded shoulders
    part(() => {
      const torso = [
        [28, 13], [40, 13],
        [41, 20], [41, 27], [44, 33 + by],
        [53, 37 + by], [59, 43 + by], [57, 51],
        [49, 55], [34, 57], [19, 55],
        [11, 51], [9, 43 + by], [15, 37 + by],
        [24, 33 + by], [27, 27], [27, 20]
      ];
      poly(torso, (x, y) => {
        const dx = (x - 34) / 25;
        if (y < 29 + by) {
          const nx = (x - 34) / 7.5;
          const l = -0.35 * nx + (y < 18 ? -0.35 : 0.1);
          // Rich soft under-chin cast shadow on upper throat
          if (y < 18.5 && Math.abs(x - 34) < 7.5) return y < 16.5 ? S0 : S1;
          if (l > 0.22) return S4;
          if (l > -0.05) return S3;
          if (l > -0.28) return S2;
          return S1;
        }
        const distY = y - (35 + by);
        if (dx > 0.55 || distY > 15) return S1;
        if (dx < -0.2 && distY < 9) return S4;
        if (dx < 0.22) return S3;
        return S2;
      });

      // Unmistakable delicate human chin, jawline & tucked soft ear lobes framing top!
      poly([
        [23, 7], [45, 7], [44, 12], [38, 16], [34, 17], [30, 16], [24, 12]
      ], (x, y) => {
        const u = (x - 34) / 11;
        if (y > 14 && Math.abs(x - 34) > 3) return S2;
        if (u < -0.18) return S4;
        if (u < 0.35) return S3;
        return S2;
      });
      // Soft rose lower-lip hint peeking right at top edge so silhouette reads unmistakably as neck & face crop!
      oval(34, 8.6, 4.2, 1.3, R2);
      oval(34, 8.2, 2.8, 0.7, R3);
      px(33, 8.0, R4);
      // Warm under-jaw shadow line
      curve([[25, 13], [30, 16], [34, 17], [38, 16], [43, 13]], S0, 1);
      // Soft delicate neck-side ear hints tucked behind jaw corners
      oval(23, 8.5, 1.5, 2.2, S2);
      oval(45, 8.5, 1.5, 2.2, S1);

      // Tender vertical sternocleidomastoid tendons leading cleanly to center hollow
      curve([[28.5, 18], [29.5, 25], [31.5, 32 + by]], S1, 1);
      curve([[29.5, 19], [30.5, 25], [32.5, 31 + by]], S4, 1);
      curve([[39.5, 18], [38.5, 25], [36.5, 32 + by]], S1, 1);
      curve([[38.5, 19], [37.5, 25], [35.5, 31 + by]], S2, 1);

      // Warm suprasternal hollow (the delicate dip between collarbones)
      oval(34, 34 + by, 3.6, 2.4, S0);
      oval(34, 33.2 + by, 2.5, 1.6, S1);
      if (glowPhase > 0.2) {
        oval(34, 34.4 + by, 1.7, 0.9, glowPhase > 0.65 ? S5 : S4);
      }

      // Sweeping gull-wing left & right collarbone hollows & sculpted bright ridges
      const clL = [[31, 35.5 + by], [24, 36.2 + by], [17, 37.8 + by], [11.5, 39.8 + by]];
      const clR = [[37, 35.5 + by], [44, 36.2 + by], [51, 37.8 + by], [56.5, 39.8 + by]];
      poly([[29, 33.5 + by], [22, 31.8 + by], [16, 34.2 + by], [19, 36.2 + by], [29, 34.8 + by]], S1);
      poly([[39, 33.5 + by], [46, 31.8 + by], [52, 34.2 + by], [49, 36.2 + by], [39, 34.8 + by]], S1);
      curve(clL.map(q => [q[0], q[1] + 2]), S0, 1);
      curve(clR.map(q => [q[0], q[1] + 2]), S0, 1);
      curve(clL.map(q => [q[0], q[1] + 1]), S1, 2);
      curve(clR.map(q => [q[0], q[1] + 1]), S1, 2);
      curve(clL, S4, 2);
      curve(clR, S4, 2);
      curve([[29, 35 + by], [22, 35.8 + by], [15, 37.5 + by]], S5, 1);
      curve([[39, 35 + by], [46, 35.8 + by], [53, 37.5 + by]], S4, 1);

      const shimmer = (f % 48) / 48;
      if (shimmer < 0.7) {
        const d = shimmer / 0.7 * 19;
        px(32 - d, 35 + by + d * 0.16, W);
        px(31 - d, 35 + by + d * 0.16, S5);
        px(36 + d, 35 + by + d * 0.16, W);
        px(37 + d, 35 + by + d * 0.16, S5);
      }

      curve([[11, 40.5 + by], [16, 37 + by], [22, 35.5 + by]], S5, 1);
      curve([[57, 40.5 + by], [52, 37 + by]], S3, 1);
      oval(23, 44.5 + by, 5, 2.5, S4);
      oval(45, 44.5 + by, 5, 2.5, S3);
    }, K);

    // Off-shoulder draped midnight-blue knit garment framing bottom edge cleanly
    part(() => {
      poly([
        [9, 46 + by], [16, 44.5 + by], [25, 48 + by], [34, 49 + by],
        [43, 48 + by], [52, 44.5 + by], [59, 46 + by],
        [56, 54], [48, 58], [34, 59.5], [20, 58], [12, 54]
      ], (x, y) => {
        const v = (y - (45 + by)) / 15;
        if (v < 0.18) return C3;
        if (v < 0.45) return (x < 32 ? C2 : C1);
        if (v < 0.78) return C1;
        return C0;
      });
      for (let x = 11; x <= 57; x += 4) {
        const ny = 45.5 + by + Math.round(Math.cos((x - 34) / 23 * Math.PI) * 3.0);
        oval(x, ny, 2.0, 1.4, x < 38 ? C4 : C3);
        px(x, ny - 1, W);
      }
      curve([[21, 51 + by], [23, 56]], C0, 1);
      curve([[34, 52 + by], [34, 58]], C0, 1);
      curve([[47, 51 + by], [45, 56]], C0, 1);
    }, K);

    // Delicate dusty-rose velvet ribbon choker curving smoothly around slender neck
    const ry = 22 + Math.round(breath * 0.5);
    curve([[26, ry + 3], [34, ry + 5], [42, ry + 3]], S0, 1);
    part(() => {
      poly([
        [26, ry - 1], [34, ry + 1], [42, ry - 1],
        [42, ry + 3], [34, ry + 5], [26, ry + 3]
      ], (x, y) => {
        if (y === ry || (y === ry + 1 && x < 38)) return R3;
        if (y === ry + 2 && x < 34) return R2;
        return R1;
      });
      line(26, ry, 32, ry + 1, R4, 1);

      // Trailing ribbon tails gently swaying with breath
      poly([
        [33, ry + 3], [30 + sway, ry + 10], [26 + sway, ry + 9],
        [28 + sway * 0.5, ry + 6], [31, ry + 3]
      ], (x, y) => (y < ry + 6 ? R2 : R1));
      poly([
        [35, ry + 3], [38 + sway, ry + 10], [42 + sway, ry + 9],
        [40 + sway * 0.5, ry + 6], [37, ry + 3]
      ], (x, y) => (y < ry + 6 ? R3 : R2));

      // Pretty bow loops
      oval(28, ry + 2.5, 4.0, 2.3, (x, y) => (y < ry + 2 ? R3 : R1));
      oval(28, ry + 2.0, 1.5, 0.8, R0);
      oval(40, ry + 2.5, 4.0, 2.3, (x, y) => (y < ry + 2 ? R3 : R2));
      oval(40, ry + 2.0, 1.5, 0.8, R0);
      px(27, ry + 1, R4); px(39, ry + 1, R4);

      // Center knot & gold pearl teardrop charm resting near hollow
      oval(34, ry + 3, 2.2, 2.0, R2);
      px(33, ry + 2, R4);
      line(34, ry + 5, 34, ry + 7, G1, 1);
      oval(34, ry + 8, 2.0, 2.0, (x, y) => (x < 34 && y < ry + 8 ? G3 : y < ry + 9 ? G2 : G0));
      px(33, ry + 7, W);
    }, R0);

    // Expressive soft breath sparkle glints near hollow and left clavicle
    if (f >= 6 && f <= 20) {
      const r = f < 13 ? (f - 6) >> 1 : (20 - f) >> 1;
      star(34, 34 + by, Math.min(3, r), S5);
    }
    if (f >= 24 && f <= 36) {
      const r = f < 30 ? (f - 24) >> 1 : (36 - f) >> 1;
      star(18, 37 + by, Math.min(2, r), G3);
    }
    if (f >= 38 && f <= 46) {
      star(49, 37 + by, (f > 40 && f < 44) ? 2 : 1, S5);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return collarbone_ribbon_neck_16bit;
},
function(){
const golden_turmeric_latte_16bit = (() => {
  // 黄金色のターメリックラテ 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mist = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const M0 = rgb("#7d5e49");
  const M1 = rgb("#ab886b");
  const M2 = rgb("#d4ba96");
  const M3 = rgb("#ede0c5");
  const M4 = rgb("#fff8e8");
  const C0 = rgb("#5e2e1d");
  const C1 = rgb("#8f4b30");
  const C2 = rgb("#ba6e47");
  const T0 = rgb("#8a3906");
  const T1 = rgb("#bd5d0c");
  const T2 = rgb("#e88c14");
  const T3 = rgb("#ffbd2b");
  const T4 = rgb("#ffe373");
  const F0 = rgb("#d9b47e");
  const F1 = rgb("#f5e3bd");
  const F2 = rgb("#fffaf0");
  const S0 = rgb("#4a1e0a");
  const S1 = rgb("#7a3712");
  const MIST = rgb("#f7f9ff");
  const MIST_E = rgb("#827fa3");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.48, w * 0.48, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function steam(x, y0, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f * 0.5) + seed * 7 + 96) % 14;
      if (p >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 2) * 2.1);
      const sy = y0 - k;
      if (sx > 3 && sy > 3 && sx < N - 4 && sy < N - 4) {
        mist.push([sx, sy]);
        if (k < h - 5 && p > 1 && p < 7) mist.push([sx + 1, sy]);
      }
    }
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const cx = 31;

    // Grounded subtle saucer / coaster rim underneath mug
    part(() => {
      oval(cx, 58, 22, 4.5, (x, y) => {
        const u = (x - cx) / 22;
        if (y > 59) return C0;
        if (u < -0.25) return C2;
        return C1;
      });
      oval(cx, 56, 20, 3.8, (x, y) => (x < cx - 3 ? M2 : M1));
    }, K);

    // Chunky ear-handle on right side
    part(() => {
      for (let i = 0; i <= 24; i++) {
        const ang = -1.25 + i / 24 * 2.55;
        const hx = 47 + Math.cos(ang) * 9.5;
        const hy = 41 + Math.sin(ang) * 8.2;
        oval(hx, hy, 2.9, 2.9, (x, y) => {
          if (y > hy + 0.6 || x > hx + 1.0) return M0;
          if (y < hy - 0.8) return M4;
          return M2;
        });
      }
      // Subtle warm highlight stripe on outer handle arc
      for (let i = 4; i <= 11; i++) {
        const ang = -1.25 + i / 24 * 2.55;
        px(47 + Math.cos(ang) * 10.2, 40 + Math.sin(ang) * 8.8, M4);
      }
    }, K);

    // Handmade stoneware ceramic mug body
    part(() => {
      // Lower curved bowl + straighter upper cylinder
      for (let y = 29; y <= 55; y++) {
        const t = (y - 29) / 26;
        const halfW = t < 0.7 ? 17 - t * 0.8 : 16.4 - (t - 0.7) * 8.5;
        for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
          const u = (x - cx) / halfW;
          let col;
          if (y >= 50) {
            // Unglazed warm terracotta clay foot
            if (u < -0.35) col = C2;
            else if (u < 0.25) col = C1;
            else col = C0;
          } else {
            // Cream speckled glazed body with subtle horizontal throwing rings
            const ring = (y === 36 || y === 42 || y === 47) ? 1 : 0;
            if (u < -0.58) col = ring ? M2 : M4;
            else if (u < -0.18) col = ring ? M2 : M3;
            else if (u < 0.32) col = ring ? M1 : M2;
            else if (u < 0.72) col = ring ? M0 : M1;
            else col = M0;
          }
          px(x, y, col);
        }
      }
      // Rounded mug bottom cap
      oval(cx, 54, 13.5, 3.0, (x, y) => (x < cx - 2 ? C1 : C0));

      // Hand-thrown stoneware clay speckles
      const specks = [
        [20, 35], [24, 44], [28, 38], [33, 46], [37, 35], [41, 43], [19, 46],
        [30, 41], [43, 37], [25, 33], [39, 48], [22, 41], [35, 39]
      ];
      for (const [sx, sy] of specks) px(sx, sy, sy < 48 ? M0 : C0);

      // Bold bright glossy vertical ceramic reflection on left flank
      line(18, 34, 19, 46, M4, 2);
      line(18, 35, 18, 43, W, 1);

      // Cream lip rim framing the vibrant golden turmeric latte surface
      oval(cx, 29, 17.6, 7.6, (x, y) => {
        const u = (x - cx) / 17.6;
        if (y > 31) return u < 0 ? M3 : M1;
        return u < 0.2 ? M4 : M2;
      });
      oval(cx, 28.8, 16.5, 6.7, (x, y) => (y < 29 ? M1 : M2));

      // Vibrant saffron-turmeric golden milk filling the oval top!
      oval(cx, 29.2, 15.2, 5.7, (x, y) => {
        const u = (x - cx) / 15.2, v = (y - 29.2) / 5.7;
        const d = Math.hypot(u, v);
        if (d > 0.86) return v < 0 ? T0 : T1;
        if (u < -0.25 && v < 0.2) return T3;
        if (d < 0.52) return T4;
        return T2;
      });

      // Creamy milk-foam rosette / swirl drifting softly on top
      const sw = Math.sin(a) * 0.9;
      const foamArc = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const ang = t * Math.PI * 2.2 + a * 0.5;
        const r = 2.0 + t * 8.2;
        foamArc.push([cx + Math.cos(ang) * r, 29.2 + Math.sin(ang) * r * 0.36]);
      }
      for (let i = 0; i < foamArc.length; i++) {
        const [fx, fy] = foamArc[i];
        oval(fx, fy, i < 10 ? 1.5 : 1.0, 0.9, i < 8 ? F2 : F1);
      }
      // Cozy heart foam motif near center
      oval(cx - 2 + sw * 0.4, 28.8, 2.3, 1.3, F2);
      oval(cx + 2 + sw * 0.4, 28.8, 2.3, 1.3, F2);
      poly([[cx - 4 + sw * 0.4, 29.2], [cx + 4 + sw * 0.4, 29.2], [cx + sw * 0.4, 31.8]], F2);
      px(cx + sw * 0.4, 31.0, F1);

      // Crescent cream foam bubbles around inner ceramic edge
      for (let i = 0; i < 10; i++) {
        const ang = i / 10 * Math.PI * 2 + 0.3;
        const bx = cx + Math.cos(ang) * 13.0;
        const by = 29.2 + Math.sin(ang) * 4.5;
        oval(bx, by, 1.3, 0.9, i % 2 ? F1 : F0);
      }

      // Fine cinnamon spice flecks swirling gently on the turmeric surface
      const spices = [
        [2.5, 0.1, 0], [5.2, 1.3, 1], [7.8, 2.7, 0], [9.4, 3.8, 1],
        [4.1, 4.9, 0], [11.0, 0.6, 1], [6.5, 5.4, 0], [8.8, 1.9, 1],
        [3.3, 3.2, 1], [10.4, 4.5, 0], [1.6, 2.1, 0], [6.9, 0.8, 1]
      ];
      for (const [r, ph, k] of spices) {
        const ang = ph + a * (k ? 1 : -1) * 0.25;
        const sx = cx + Math.cos(ang) * r;
        const sy = 29.2 + Math.sin(ang) * r * 0.34;
        px(sx, sy, k ? S0 : S1);
      }

      // Tiny bright crisp golden-white specular glint near rim edge
      px(21, 27, W); px(22, 27, W); px(20, 28, T4);
      // Warm decorative leaf/sun motif carved on front side of mug
      oval(cx, 40, 4.2, 4.2, T2);
      oval(cx, 40, 2.8, 2.8, T3);
      px(cx - 1, 39, T4);
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4;
        px(cx + Math.round(Math.cos(ang) * 6), 40 + Math.round(Math.sin(ang) * 5.6), T1);
      }
    }, K);

    // Rising fragrant white steam wisps (outlined cool slate so crisp on #eef2f8)
    steam(23, 21, 11, f, 0);
    steam(31, 20, 13, f, 1);
    steam(39, 21, 11, f, 2);

    // Tiny cozy sparkle twinkling above mug rim
    const sp = (f + 10) % 48;
    if (sp < 10) {
      const r = sp < 5 ? (sp >> 1) + 1 : ((10 - sp) >> 1);
      const sx = 50, sy = 19;
      for (let d = -r; d <= r; d++) {
        px(sx + d, sy, d === 0 ? W : T4);
        px(sx, sy + d, d === 0 ? W : T4);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0;
    draw(f);
    // Composite outlined steam softly above everything
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + dx, ny = my + dy;
        if (nx >= 2 && ny >= 2 && nx < N - 2 && ny < N - 2 && !main[ny * N + nx]) {
          main[ny * N + nx] = MIST_E;
        }
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 2 && my >= 2 && mx < N - 2 && my < N - 2) main[my * N + mx] = MIST;
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_turmeric_latte_16bit;
},
function(){
const stained_glass_tiffany_lamp_16bit = (() => {
  // 花柄ステンドの卓上ランプ 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const B0 = rgb("#361f12");
  const B1 = rgb("#5e381d");
  const B2 = rgb("#8f5d2b");
  const B3 = rgb("#c28e40");
  const B4 = rgb("#edc468");
  const B5 = rgb("#fff0a8");
  const G0 = rgb("#164531");
  const G1 = rgb("#28704a");
  const G2 = rgb("#4da35c");
  const G3 = rgb("#80cc6e");
  const G4 = rgb("#c4ed9a");
  const R0 = rgb("#691529");
  const R1 = rgb("#a62137");
  const R2 = rgb("#de3e4b");
  const R3 = rgb("#fa736b");
  const R4 = rgb("#ffbbb0");
  const A0 = rgb("#8f4b14");
  const A1 = rgb("#c9791c");
  const A2 = rgb("#f2a829");
  const A3 = rgb("#ffd452");
  const A4 = rgb("#fff19e");
  const A5 = rgb("#fffce0");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const pulse = (Math.sin(a) + 1) * 0.5;
    const flicker = Math.sin(a * 3) * 0.12 + pulse * 0.88;
    const hi = flicker > 0.58 ? 1 : 0;
    const mid = flicker > 0.28 ? 1 : 0;
    const cx = 34;

    // Warm inner lampshade amber backlight pooling underneath dome rim
    part(() => {
      oval(cx, 35, 22, 6, (x, y) => {
        const d = Math.hypot((x - cx) / 22, (y - 35) / 6);
        if (d < 0.45) return hi ? A5 : A4;
        if (d < 0.78) return hi ? A4 : A3;
        return A2;
      });
    }, K);

    // Ornate antique brass/bronze sculpted stem and wide lotus-flared base
    part(() => {
      // Wide scalloped foot base
      oval(cx, 57, 17, 5.2, (x, y) => {
        const u = (x - cx) / 17;
        if (y > 58) return B0;
        if (u < -0.28) return hi ? B4 : B3;
        if (u < 0.25) return B2;
        return B1;
      });
      oval(cx, 54, 14, 4.2, (x, y) => {
        const u = (x - cx) / 14;
        if (u < -0.3) return hi ? B5 : B4;
        if (u < 0.15) return B3;
        return B1;
      });
      // Decorative embossed leaves along base rim
      for (let i = -3; i <= 3; i++) {
        px(cx + i * 4, 57, i < 0 ? B4 : B2);
        px(cx + i * 4, 58, B0);
      }
      // Fluted brass tapered pedestal column reflecting amber glow from above!
      for (let y = 36; y <= 53; y++) {
        const t = (y - 36) / 17;
        const bulge = (y >= 42 && y <= 46) ? Math.sin((y - 42) / 4 * Math.PI) * 2.2 : 0;
        const hw = 2.6 + t * t * 4.5 + bulge;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          let col;
          if (y < 41) col = u < 0 ? B5 : B3; // strong top amber bounce light
          else if (u < -0.35) col = hi ? B4 : B3;
          else if (u < 0.12) col = B2;
          else if (u < 0.6) col = B1;
          else col = B0;
          px(x, y, col);
        }
      }
      // Center vertical flute highlights
      rect(cx - 2, 41, 1, 11, hi ? B5 : B4);
      rect(cx + 1, 41, 1, 11, B1);
      // Warm carved ring collars
      oval(cx, 44, 5.2, 1.8, (x, y) => (x < cx ? B4 : B1));
      oval(cx, 50, 5.0, 1.7, (x, y) => (x < cx ? B3 : B0));
    }, K);

    // Delicate swaying beaded pull-chain hanging right beneath dome
    const chainDx = Math.round(Math.sin(a) * 1.1);
    part(() => {
      for (let y = 36; y <= 45; y++) px(25 + (y > 41 ? chainDx : 0), y, y % 2 ? B4 : B2);
      oval(25 + chainDx, 46, 1.6, 1.8, hi ? B5 : B3);
    }, K);

    // Glowing inner bulb halo glimpsed just inside dome rim center
    oval(cx, 37, 4, 2.2, hi ? W : A5);
    oval(cx, 37, 2.2, 1.2, W);

    // Ornate Tiffany stained-glass dome shade!
    part(() => {
      // Brass top finial & crown cap
      oval(cx, 8, 2.6, 2.6, (x, y) => (x < cx && y < 8 ? B5 : B2));
      rect(cx - 1, 10, 3, 2, B1);
      oval(cx, 12, 7, 2.6, (x, y) => (x < cx ? B4 : B1));

      // Dome glass geometry (y 13..35, gracefully rounded hemisphere curving to rx=25)
      for (let y = 13; y <= 35; y++) {
        const t = (y - 13) / 22;
        const hw = Math.round(6.5 + Math.pow(t, 0.55) * 18.2);
        // Scalloped apron bottom edge wave
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw;
          if (y === 35 && Math.abs(Math.sin(u * Math.PI * 5)) < 0.35) continue;
          const radial = Math.abs(u);

          // Lead came horizontal rings & vertical ribs
          const ribAng = Math.asin(Math.max(-1, Math.min(1, u))) / (Math.PI / 2);
          const isHLead = (y === 17 || y === 30);
          const isVLead = (Math.abs((ribAng * 3) - Math.round(ribAng * 3)) < 0.08 && y < 31) ||
                          (y >= 31 && Math.abs((u * 6) - Math.round(u * 6)) < 0.09);

          let col;
          if (isHLead || isVLead) {
            col = K;
          } else if (y < 17) {
            // Top amber sun-glass collar
            col = radial < 0.4 ? (hi ? A5 : A4) : radial < 0.72 ? (mid ? A3 : A2) : A1;
          } else if (y >= 31) {
            // Lower geometric jewel apron border (alternating ruby, emerald, amber panes)
            const seg = Math.floor((u + 1) * 3);
            if (seg % 3 === 1) col = hi ? R3 : R2;
            else if (seg % 3 === 2) col = hi ? G3 : G2;
            else col = hi ? A4 : A3;
            if (y === 34) col = (seg % 2 ? A2 : G1);
          } else {
            // Lush flower & leaf stained-glass band!
            const f1 = Math.hypot((x - (cx - 11)) / 5.2, (y - 24) / 4.2);
            const f2 = Math.hypot((x - cx) / 5.6, (y - 23.5) / 4.5);
            const f3 = Math.hypot((x - (cx + 11)) / 5.2, (y - 24) / 4.2);
            const dLeaf1 = Math.hypot((x - (cx - 16)) / 4.5, (y - 20.5) / 3.0);
            const dLeaf2 = Math.hypot((x - (cx - 6)) / 3.6, (y - 27.2) / 2.6);
            const dLeaf3 = Math.hypot((x - (cx + 6)) / 3.6, (y - 27.2) / 2.6);
            const dLeaf4 = Math.hypot((x - (cx + 16)) / 4.5, (y - 20.5) / 3.0);
            const dLeaf5 = Math.hypot((x - (cx - 6)) / 3.4, (y - 19.6) / 2.2);
            const dLeaf6 = Math.hypot((x - (cx + 6)) / 3.4, (y - 19.6) / 2.2);

            const minF = Math.min(f1, f2, f3);
            if (minF < 0.36) {
              col = hi ? A5 : A4; // golden flower core
            } else if (minF < 0.92) {
              // Crimson-coral petals glowing from within
              col = minF < 0.65 ? (hi ? R4 : R3) : (mid ? R2 : R1);
            } else if (minF < 1.12) {
              col = K; // lead rim around flowers
            } else if (dLeaf1 < 0.95 || dLeaf2 < 0.95 || dLeaf3 < 0.95 || dLeaf4 < 0.95 || dLeaf5 < 0.95 || dLeaf6 < 0.95) {
              const inner = Math.min(dLeaf1, dLeaf2, dLeaf3, dLeaf4, dLeaf5, dLeaf6);
              col = inner < 0.55 ? (hi ? G4 : G3) : (mid ? G2 : G1);
            } else {
              // Warm backlit amber cathedral glass background
              const warm = 1 - Math.abs(u) * 0.55 - Math.abs(t - 0.55) * 0.4;
              if (warm > 0.72) col = hi ? A5 : A4;
              else if (warm > 0.5) col = mid ? A4 : A3;
              else if (warm > 0.3) col = A2;
              else col = A1;
            }
          }
          px(x, y, col);
        }
      }
      // Crisp dome specular highlight curve on left amber glass panes
      px(24, 16, W); px(23, 17, W); px(22, 18, W); px(21, 19, A5);
      // Lower brass beaded hem accent dots
      for (let x = 12; x <= 56; x += 6) {
        px(x, 34, B4); px(x, 35, B2);
      }
    }, K);

    // Subtle glowing floating warm motes around lamp when pulse peaks
    if (pulse > 0.45) {
      const mY = 27 - Math.round((f % 16) * 0.4);
      px(10, mY, pulse > 0.75 ? A5 : A4);
      px(58, mY + 2, pulse > 0.75 ? A5 : A4);
    }
    if (f >= 18 && f <= 30) {
      const r = f < 24 ? (f - 18) >> 1 : (30 - f) >> 1;
      for (let d = -r; d <= r; d++) {
        px(24 + d, 16, d === 0 ? W : A5);
        px(24, 16 + d, d === 0 ? W : A5);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_tiffany_lamp_16bit;
},
function(){
const amber_beehive_orchard_16bit = (() => {
  // 陽だまりのリンゴ果樹園風景 12fps・48コマ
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
  const FRAME_HI = rgb("#9c6632");
  const FRAME_MD = rgb("#693f1f");
  const SKY0 = rgb("#6eb3e8");
  const SKY1 = rgb("#99d1f5");
  const SKY2 = rgb("#ccebfa");
  const SKY3 = rgb("#fff4cf");
  const SUN = rgb("#ffdf66");
  const SUN_C = rgb("#fff9d4");
  const CLD = rgb("#fffdf5");
  const CLD_S = rgb("#d9e9f5");
  const HILL_F0 = rgb("#6fa16e");
  const HILL_F1 = rgb("#8ac476");
  const GR0 = rgb("#326939");
  const GR1 = rgb("#4c9443");
  const GR2 = rgb("#7ac255");
  const GR3 = rgb("#b8e06c");
  const GR4 = rgb("#e6f296");
  const TR0 = rgb("#3d2214");
  const TR1 = rgb("#663b22");
  const TR2 = rgb("#8f5934");
  const LF0 = rgb("#1e5434");
  const LF1 = rgb("#2f7d40");
  const LF2 = rgb("#52ab49");
  const LF3 = rgb("#94d95b");
  const LF4 = rgb("#d8f084");
  const AP0 = rgb("#7d1828");
  const AP1 = rgb("#c92a36");
  const AP2 = rgb("#f5564e");
  const AP3 = rgb("#ffc4a8");
  const PATH0 = rgb("#b3844d");
  const PATH1 = rgb("#d9b173");
  const PATH2 = rgb("#f2d699");
  const HV0 = rgb("#8594ab");
  const HV1 = rgb("#c9d4e6");
  const HV2 = rgb("#eef3fa");
  const HV3 = rgb("#ffffff");
  const RF0 = rgb("#753e24");
  const RF1 = rgb("#b06635");
  const RF2 = rgb("#d99252");
  const BEE = rgb("#ffcf33");
  const BEE_K = rgb("#251728");

  const X0 = 6, Y0 = 6, X1 = 61, Y1 = 61, RAD = 6;
  function insideVignette(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = Math.max(0, (X0 + RAD) - x, x - (X1 - RAD));
    const dy = Math.max(0, (Y0 + RAD) - y, y - (Y1 - RAD));
    return dx * dx + dy * dy <= RAD * RAD;
  }
  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= X0 && x <= X1 && y >= Y0 && y <= Y1 && insideVignette(x, y)) {
      main[y * N + x] = c;
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      const sx = rx * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        set(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  function tree(tx, ty, r, sunShift, apples) {
    // Ground shadow
    oval(tx + 1, ty + 1, r * 0.85, 2.5, GR0);
    // Trunk
    for (let y = ty - 11; y <= ty; y++) {
      set(tx - 2, y, TR0); set(tx - 1, y, TR1); set(tx, y, TR2); set(tx + 1, y, TR1); set(tx + 2, y, TR0);
    }
    // Fluffy layered canopy
    const puffs = [[-r * 0.45, -13, r * 0.62], [r * 0.42, -13, r * 0.6], [0, -17, r * 0.72], [0, -11, r * 0.75]];
    for (const [ox, oy, pr] of puffs) {
      oval(tx + ox, ty + oy, pr, pr * 0.88, (x, y) => {
        const dx = (x - (tx + ox)) / pr, dy = (y - (ty + oy)) / pr;
        const l = -0.45 * dx - 0.6 * dy + sunShift * 0.2;
        if (l > 0.42) return LF4;
        if (l > 0.16) return LF3;
        if (l > -0.14) return LF2;
        if (l > -0.42) return LF1;
        return LF0;
      });
    }
    // Ripe glossy apples dotted cleanly inside canopy
    for (const [ax, ay] of apples) {
      set(tx + ax, ty + ay, AP1);
      set(tx + ax + 1, ty + ay, AP0);
      set(tx + ax, ty + ay + 1, AP0);
      set(tx + ax + 1, ty + ay + 1, AP0);
      set(tx + ax, ty + ay, AP2);
      set(tx + ax - 1, ty + ay - 1, LF0);
      if (ax < 2) set(tx + ax, ty + ay, AP3);
    }
  }
  function beehive(hx, hy, stories) {
    // Ground contact shadow + wooden legs
    oval(hx + 4, hy + 1, 5.5, 1.8, GR0);
    rect(hx, hy - 2, 2, 3, TR0);
    rect(hx + 7, hy - 2, 2, 3, TR0);
    rect(hx, hy - 3, 9, 1, TR1);
    // White painted stacked boxes
    for (let s = 0; s < stories; s++) {
      const by = hy - 3 - (s + 1) * 4;
      rect(hx, by, 9, 4, HV1);
      rect(hx + 1, by, 4, 3, HV3);
      rect(hx, by, 1, 4, HV2);
      rect(hx + 7, by, 2, 4, HV0);
      rect(hx, by + 3, 9, 1, HV0);
      // Little dark hive entrance slot on bottom box
      if (s === 0) rect(hx + 2, by + 2, 4, 1, BEE_K);
      // Tiny grip handle cleat
      rect(hx + 2, by + 1, 3, 1, HV0);
    }
    // Sloped warm cedar copper-shingle lid
    const ry = hy - 3 - stories * 4;
    rect(hx - 1, ry - 2, 11, 2, RF1);
    rect(hx, ry - 3, 9, 1, RF2);
    rect(hx + 8, ry - 2, 2, 2, RF0);
    rect(hx - 1, ry, 11, 1, RF0);
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const beamShift = Math.sin(a) * 2.5;
    const cloudOff = Math.round((f / 48) * 14);

    // Warm sunlit sky gradient
    for (let y = Y0; y <= 34; y++) {
      const t = (y - Y0) / (34 - Y0);
      const col = t < 0.35 ? SKY0 : t < 0.65 ? SKY1 : t < 0.88 ? SKY2 : SKY3;
      for (let x = X0; x <= X1; x++) set(x, y, col);
    }
    // Warm golden morning sun glow top-left
    oval(16, 15, 7, 7, SKY3);
    oval(16, 15, 5, 5, SUN);
    oval(15, 14, 2.8, 2.8, SUN_C);

    // Drifting puffy cream clouds (wrapped smoothly inside sky)
    const cx1 = 36 + ((cloudOff) % 24) - 8;
    for (const [ox, oy, rx, ry] of [[0, 0, 5.5, 3.0], [-4, 1, 3.8, 2.3], [4, 1, 4.0, 2.4]]) {
      oval(cx1 + ox, 15 + oy, rx, ry, (x, y) => (y > 16 ? CLD_S : CLD));
    }
    const cx2 = 52 + ((cloudOff + 10) % 22) - 10;
    oval(cx2, 21, 4.2, 2.1, CLD);
    oval(cx2 + 3, 21.5, 2.8, 1.8, CLD_S);

    // Distant rolling sunlit orchard hill
    for (let x = X0; x <= X1; x++) {
      const hy = Math.round(28 + Math.sin(x * 0.11 + 0.5) * 3.2);
      for (let y = hy; y <= 40; y++) set(x, y, y < hy + 2 ? HILL_F1 : HILL_F0);
    }
    // Main lush golden-green meadow hillside
    for (let x = X0; x <= X1; x++) {
      const hy = Math.round(33 + Math.sin(x * 0.08 + 2.3) * 2.5);
      for (let y = hy; y <= Y1; y++) {
        const d = (y - hy) / (Y1 - hy);
        // Winding warm dirt path narrowing toward distant trees
        const pathC = 35 + Math.sin((y - 34) * 0.12) * 5.0;
        const pathW = 2.0 + d * 6.5;
        if (y >= 34 && Math.abs(x - pathC) < pathW) {
          set(x, y, Math.abs(x - pathC) < pathW * 0.45 ? PATH2 : (x < pathC ? PATH1 : PATH0));
        } else {
          // Soft mowing / sunlit pasture stripes
          const stripe = Math.sin(x * 0.25 + y * 0.15) > 0.2 ? 1 : 0;
          set(x, y, d < 0.22 ? (stripe ? GR3 : GR2) : d < 0.65 ? (stripe ? GR2 : GR1) : GR1);
        }
      }
    }

    // Dappled swaying wood-split fence along mid-hill
    for (let x = 23; x <= 57; x += 7) rect(x, 34, 2, 5, TR1);
    rect(22, 35, 36, 1, TR2);
    rect(22, 37, 36, 1, TR0);

    // Three abundant apple trees framing the orchard lane!
    tree(17, 42, 10, 1, [[-5, -16], [1, -19], [5, -14], [-2, -11], [4, -10], [-6, -10]]);
    tree(50, 41, 10, 0.5, [[-4, -17], [3, -18], [5, -12], [-1, -12], [-6, -12], [2, -9]]);
    tree(33, 36, 7.5, 0.7, [[-3, -14], [2, -15], [3, -10], [-2, -9]]);

    // Foreground meadow wildflowers & fallen red apples
    for (const [fx, fy, c] of [
      [11, 49, AP1], [13, 50, AP2], [19, 53, GR4], [24, 57, CLD],
      [44, 56, SUN], [47, 54, AP1], [54, 48, CLD], [57, 52, GR4], [26, 48, SUN]
    ]) {
      set(fx, fy, c);
      if (c === AP1 || c === AP2) set(fx + 1, fy, AP0);
    }

    // Two classic white stacked Langstroth beehives in foreground right/left meadow
    beehive(40, 56, 2);
    beehive(15, 57, 2);

    // Soft dappled golden sunbeams gently swaying diagonally across trees & hives
    for (const b0 of [12, 26, 41]) {
      for (let y = Y0; y <= 55; y++) {
        const bx = Math.round(b0 + (y - Y0) * 0.42 + beamShift);
        const w = 2;
        for (let i = 0; i < w; i++) {
          const px = bx + i;
          if (!insideVignette(px, y)) continue;
          const idx = y * N + px;
          const cur = main[idx];
          if ((px + y) % 3 === 0) {
            if (cur === GR2) main[idx] = GR3;
            else if (cur === GR1) main[idx] = GR2;
            else if (cur === LF2) main[idx] = LF3;
            else if (cur === LF1) main[idx] = LF2;
            else if (cur === SKY1) main[idx] = SKY2;
            else if (cur === SKY2) main[idx] = SKY3;
          }
        }
      }
    }

    // Tiny golden honeybee motes fluttering in graceful figure-8s around beehives & trees!
    const bees = [
      [44, 46, 5, 3, 0, 1],
      [20, 48, 6, 3.5, 2.1, -1],
      [33, 44, 4.5, 2.5, 4.2, 1],
      [51, 49, 3.5, 2.5, 1.0, -1]
    ];
    for (const [bx, by, rx, ry, ph, dir] of bees) {
      const mx = Math.round(bx + Math.sin(a * dir + ph) * rx);
      const my = Math.round(by + Math.sin((a * 2) + ph) * ry);
      set(mx, my, BEE);
      set(mx + 1, my, BEE_K);
      set(mx, my - 1, (f % 4 < 2) ? CLD : SKY2);
    }

    // Crisp outer dark plum frame with subtle warm inner wood bevel
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      for (let x = X0 - 1; x <= X1 + 1; x++) {
        if (!insideVignette(x, y)) {
          if (insideVignette(x - 1, y) || insideVignette(x + 1, y) || insideVignette(x, y - 1) || insideVignette(x, y + 1)) {
            main[y * N + x] = K;
          }
        } else {
          // Warm slim inner vignette trim line
          if (!insideVignette(x - 1, y) || !insideVignette(x, y - 1)) main[y * N + x] = FRAME_HI;
          else if (!insideVignette(x + 1, y) || !insideVignette(x, y + 1)) main[y * N + x] = FRAME_MD;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_beehive_orchard_16bit;
},
function(){
const tabletop_shuffleboard_16bit = (() => {
  // 卓上シャッフルボードの滑走 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const W0 = rgb("#6b3616");
  const W1 = rgb("#9c5824");
  const W2 = rgb("#cc8439");
  const W3 = rgb("#ebad59");
  const W4 = rgb("#ffd88f");
  const M0 = rgb("#331410");
  const M1 = rgb("#59231b");
  const M2 = rgb("#87392a");
  const M3 = rgb("#b3553e");
  const G0 = rgb("#1f161e");
  const G1 = rgb("#36262f");
  const LN_W = rgb("#fff4db");
  const LN_G = rgb("#f5c23b");
  const LN_R = rgb("#cc333b");
  const LN_B = rgb("#2b6cb0");
  const ST0 = rgb("#3a3e54");
  const ST1 = rgb("#69708f");
  const ST2 = rgb("#a3abc9");
  const ST3 = rgb("#dce2f2");
  const RC0 = rgb("#701424");
  const RC1 = rgb("#b32234");
  const RC2 = rgb("#e8484f");
  const RC3 = rgb("#ff998a");
  const BC0 = rgb("#1b2e66");
  const BC1 = rgb("#2b52a3");
  const BC2 = rgb("#4f87de");
  const BC3 = rgb("#a3ccff");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Isometric lane mapping: u in [0..1] along length (near bottom-left -> far top-right), v in [-1..1] across width
  function lanePt(u, v) {
    const cx = 20 + u * 27;
    const cy = 46 - u * 24;
    const scale = 1 - u * 0.24;
    const pxX = cx + v * 9.5 * scale;
    const pxY = cy + v * 5.2 * scale;
    return [pxX, pxY];
  }
  function drawQuad(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function puck(u, v, isRed) {
    const [cx, cy] = lanePt(u, v);
    const s = 1 - u * 0.22;
    const rx = 5.0 * s, ry = 3.0 * s;
    // Contact shadow
    oval(cx + 1, cy + 1.5, rx + 0.4, ry + 0.3, W0);
    part(() => {
      // Steel beveled cylindrical base
      for (let dy = 0; dy <= 2; dy++) {
        oval(cx, cy - dy + 1, rx, ry, (x, y) => {
          const d = (x - cx) / rx;
          if (dy === 0) return d < -0.2 ? ST2 : ST0;
          return d < -0.35 ? ST3 : d < 0.2 ? ST2 : ST1;
        });
      }
      // Glossy enamel cap
      oval(cx, cy - 2.3, rx * 0.78, ry * 0.75, (x, y) => {
        const d = (x - cx) / (rx * 0.78), dv = (y - (cy - 2.3)) / (ry * 0.75);
        if (isRed) {
          if (d < -0.2 && dv < -0.1) return RC3;
          if (d < 0.25 && dv < 0.35) return RC2;
          return dv > 0.45 ? RC0 : RC1;
        } else {
          if (d < -0.2 && dv < -0.1) return BC3;
          if (d < 0.25 && dv < 0.35) return BC2;
          return dv > 0.45 ? BC0 : BC1;
        }
      });
      px(cx - 1.5 * s, cy - 3.0 * s, W);
    }, K);
  }

  function draw(f) {
    // Frame timing: red puck smoothly glides forward (0..26), stops sharply right before gold line (26..38), resets cleanly (38..47)
    let redU;
    if (f <= 24) {
      const t = f / 24;
      redU = 0.08 + (1 - Math.pow(1 - t, 3)) * 0.56; // ease-out slide to 0.64 right before zone!
    } else if (f <= 38) {
      redU = 0.64; // crisp stop!
    } else {
      const t = (f - 38) / 10;
      const ease = t * t * (3 - 2 * t);
      redU = 0.64 * (1 - ease) + 0.08 * ease;
    }

    // Outer mahogany cradle cabinet + deep vertical sides
    part(() => {
      const pBL = lanePt(-0.04, 1.38), pBR = lanePt(1.04, 1.38);
      const pTL = lanePt(-0.04, -1.38), pTR = lanePt(1.04, -1.38);
      // Lower skirt thickness (front-right & front-left visible faces)
      drawQuad([pBL, pBR, [pBR[0], pBR[1] + 7], [pBL[0], pBL[1] + 7]], (x, y) => {
        const d = (y - pBL[1]);
        if (x < 34) return d > 5 ? M0 : M1;
        return M0;
      });
      drawQuad([pTL, pBL, [pBL[0], pBL[1] + 7], [pTL[0], pTL[1] + 7]], (x, y) => (y - pTL[1] > 4 ? M0 : M2));

      // Top mahogany rim rails
      drawQuad([pTL, pTR, pBR, pBL], (x, y) => ((x + y) % 7 === 0 ? M2 : M3));

      // Recessed dark felt gutter channel framing the honey-maple lane
      const gBL = lanePt(-0.01, 1.18), gBR = lanePt(1.01, 1.18);
      const gTL = lanePt(-0.01, -1.18), gTR = lanePt(1.01, -1.18);
      drawQuad([gTL, gTR, gBR, gBL], (x, y) => ((x + y) % 3 ? G1 : G0));

      // Gleaming honey-maple plank shuffleboard playing lane (raised slightly!)
      const bBL = lanePt(0, 0.96), bBR = lanePt(1.0, 0.96);
      const bTL = lanePt(0, -0.96), bTR = lanePt(1.0, -0.96);
      drawQuad([bBL, bBR, [bBR[0], bBR[1] + 2], [bBL[0], bBL[1] + 2]], W0);
      drawQuad([bTL, bTR, bBR, bBL], (x, y) => {
        // Compute approx lane u coord aligned directly with lane direction (27, -24)
        const approxU = Math.max(0, Math.min(1, ((x - 20) * 0.75 + (46 - y) * 0.66) / 36));
        const plank = Math.floor((x * 0.54 + y * 0.84) / 2.2) % 4;
        const shimmer = (approxU > 0.35 && approxU < 0.55) ? 1 : 0;
        if (plank === 0) return shimmer ? W4 : W3;
        if (plank === 1) return W2;
        if (plank === 2) return W3;
        return W1;
      });

      // Painted crisp diagonal foul & scoring lines directly over the maple board
      const stripes = [
        [0.68, LN_G], [0.79, LN_W], [0.89, LN_R], [0.22, LN_W]
      ];
      for (const [su, sc] of stripes) {
        const s0 = lanePt(su, -0.94), s1 = lanePt(su, 0.94);
        const steps = 18;
        for (let i = 0; i <= steps; i++) {
          const sx = s0[0] + (s1[0] - s0[0]) * i / steps;
          const sy = s0[1] + (s1[1] - s0[1]) * i / steps;
          px(sx, sy, sc);
        }
      }

      // Colored scoring triangles/dots representing 1, 2, 3 zones cleanly
      const z1 = lanePt(0.735, -0.45); px(z1[0], z1[1], LN_G); px(z1[0] + 1, z1[1], LN_G);
      const z2 = lanePt(0.84, -0.45); px(z2[0], z2[1], LN_B); px(z2[0] + 1, z2[1], LN_B); px(z2[0] - 1, z2[1], LN_B);
      const z3 = lanePt(0.94, 0.0); px(z3[0], z3[1], LN_R); px(z3[0] + 1, z3[1], LN_R);

      // Tiny brass corner rail bumper studs
      for (const [bu, bv] of [[-0.02, -1.25], [1.02, -1.25], [-0.02, 1.25], [1.02, 1.25]]) {
        const bp = lanePt(bu, bv);
        px(bp[0], bp[1], LN_G);
        px(bp[0] - 1, bp[1] - 1, W);
      }
    }, K);

    // Waiting blue metal puck resting neatly near scoring edge
    puck(0.83, 0.36, false);

    // Sliding glossy red puck + subtle speed trail wax glint when gliding fast!
    if (f > 1 && f < 22) {
      const [tx, ty] = lanePt(redU - 0.10, -0.18);
      px(tx, ty - 1, LN_W);
      if (f < 14) {
        const [tx2, ty2] = lanePt(redU - 0.17, -0.18);
        px(tx2, ty2 - 1, W4);
      }
    }
    puck(redU, -0.18, true);

    // Crisp sparkle star right at red puck's nose when it stops RIGHT before the gold line!
    if (f >= 24 && f <= 36) {
      const [sx, sy] = lanePt(0.67, -0.22);
      const r = f < 30 ? (f - 24) >> 1 : (36 - f) >> 1;
      for (let d = -r; d <= r; d++) {
        px(sx + d, sy - 4, d === 0 ? W : LN_G);
        px(sx, sy - 4 + d, d === 0 ? W : LN_G);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tabletop_shuffleboard_16bit;
},
function(){
const wooden_salad_tongs_pair_16bit = (() => {
  // 木製オリーブのサラダサーバー 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const O0 = rgb("#3d2212");
  const O1 = rgb("#5e361c");
  const O2 = rgb("#8c5529");
  const O3 = rgb("#bf8143");
  const O4 = rgb("#e3ad68");
  const O5 = rgb("#fae0a5");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Flowing olive wood figure grain texture helper in local server coords (u along handle, v across)
  function woodColor(u, v, isBowl, rimDist, shinePos) {
    const swirl = Math.sin(u * 0.22 + Math.sin(v * 0.48) * 1.8) + Math.cos(u * 0.11 - v * 0.32) * 0.6;
    const isGrain = Math.abs(swirl) > 1.05;
    if (isBowl) {
      // Scooped concave interior shading: light on lower-right inner wall, shadow upper-left
      if (rimDist > 0.78) return v < 0 ? O4 : O2;
      if (Math.abs(u - shinePos) < 2.2 && v < 0.2) return O5;
      if (isGrain) return O1;
      if (v > 0.3) return O3;
      if (v < -0.3) return O1;
      return O2;
    }
    // Glossy oiled convex handle/neck
    if (Math.abs(u - shinePos) < 2.0 && v < 0.0) return O5;
    if (isGrain) return v > 0.25 ? O0 : O1;
    if (v < -0.35) return O4;
    if (v < 0.15) return O3;
    if (v < 0.55) return O2;
    return O1;
  }

  function drawServer(ang, isFork, shinePos, holeFlip) {
    const cx = 34, cy = 36;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Transform local coords (u from -27 handle bottom to +27 head tip, v across) into screen space
    for (let y = 4; y <= 63; y++) {
      for (let x = 4; x <= 63; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * sa - dy * ca; // negative = bottom handle, positive = top spoon/fork head
        const v = dx * ca + dy * sa;

        let halfW = 0;
        let isBowl = false;
        let rimDist = 0;

        if (u >= -26 && u <= 7) {
          // Tapered rounded ergonomic olive-wood handle
          const t = (u + 26) / 33; // 0 handle butt -> 1 neck
          if (t < 0.12) {
            const p = t / 0.12;
            halfW = 4.2 * Math.sqrt(Math.max(0, 1 - (1 - p) * (1 - p)));
          } else {
            halfW = 4.2 - (t - 0.12) * 2.1;
          }
          // Carved hanging hole near handle end
          const hu = u + 20.5, hv = v;
          if (hu * hu + hv * hv < (holeFlip ? 2.1 : 2.1)) continue;
        } else if (u > 7 && u <= 27.5) {
          // Wide rounded salad spoon or 3-tine salad fork head!
          const lu = (u - 17.5) / 10.2;
          if (Math.abs(lu) > 1.0) continue;
          halfW = 8.4 * Math.sqrt(Math.max(0, 1 - lu * lu));
          if (isFork && u > 17.2) {
            // Cut 2 crisp wide slots between 3 fork tines
            if (Math.abs(v - 2.65) < 1.35 || Math.abs(v + 2.65) < 1.35) continue;
            // Taper outer tines gently
            if (u > 23 && Math.abs(v) > 6.0 - (u - 23) * 0.5) continue;
          }
          if (!isFork) {
            const bv = v / Math.max(0.5, halfW);
            rimDist = Math.hypot(lu * 0.92, bv * 0.92);
            isBowl = rimDist < 0.85;
          } else {
            const bv = v / Math.max(0.5, halfW);
            rimDist = Math.hypot(lu * 0.92, bv * 0.92);
            isBowl = u < 17 && rimDist < 0.8;
          }
        } else {
          continue;
        }

        if (Math.abs(v) <= halfW) {
          const vn = v / (halfW || 1);
          let col = woodColor(u, vn, isBowl, rimDist, shinePos);
          // Crisp gleaming edge rim catchlight on upper-left curves
          if (Math.abs(v + halfW) < 1.0 && !isBowl && u > -22 && u < 24) col = O4;
          if (Math.abs(u - shinePos) < 1.2 && vn < -0.15 && vn > -0.65) col = W;
          px(x, y, col);
        }
      }
    }
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const spread = 0.44 + Math.sin(a) * 0.14; // graceful scissor open/close!
    const shine = -22 + ((f * 1.4) % 52);

    // Subtle soft oil-sparkle accent behind upper left spoon
    if (f >= 14 && f <= 26) {
      const r = f < 20 ? (f - 14) >> 1 : (26 - f) >> 1;
      for (let d = -r; d <= r; d++) {
        px(19 + d, 13, d === 0 ? W : O5);
        px(19, 13 + d, d === 0 ? W : O5);
      }
    }

    // Back server: carved 3-tine olive-wood salad fork
    part(() => {
      drawServer(spread, true, shine - 10, true);
    }, K);

    // Front server: sculpted rounded olive-wood salad spoon
    part(() => {
      drawServer(-spread, false, shine, false);
    }, K);

    // Warm subtle contact shadow tie/cord wrap right at the pivot intersection
    part(() => {
      for (let i = -3; i <= 3; i++) {
        px(34 + i, 35, i < 0 ? O4 : O2);
        px(34 + i, 36, i < 0 ? O3 : O1);
      }
      px(33, 35, O5);
    }, O0);

    // Second tiny glint at fork tip near max open
    if (f >= 32 && f <= 44) {
      const r = f < 38 ? (f - 32) >> 1 : (44 - f) >> 1;
      for (let d = -r; d <= r; d++) {
        px(49 + d, 15, d === 0 ? W : O5);
        px(49, 15 + d, d === 0 ? W : O5);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_salad_tongs_pair_16bit;
},
function(){
const amber_fossil_sprite_16bit = (() => {
  // 琥珀の翼を持つ小さな古代精霊 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const A0 = rgb("#5e220b");
  const A1 = rgb("#993c10");
  const A2 = rgb("#cc6618");
  const A3 = rgb("#f29c24");
  const A4 = rgb("#ffd04d");
  const A5 = rgb("#fff09e");
  const A6 = rgb("#fffce0");
  const V0 = rgb("#753711");
  const V1 = rgb("#b86b24");
  const V2 = rgb("#e8a846");
  const V3 = rgb("#ffdf85");
  const V4 = rgb("#fff7cc");
  const F0 = rgb("#4f230e");
  const F1 = rgb("#783a14");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function wing(cx, cy, side, ang, len, wid, phase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Draw sculpted amber-veined fairy wing cell!
    for (let u = 0; u <= len; u += 0.6) {
      const t = u / len;
      const hw = wid * Math.sin(Math.pow(t, 0.72) * Math.PI);
      for (let v = -hw; v <= hw; v += 0.6) {
        const sx = cx + side * (u * ca - v * sa);
        const sy = cy + (u * sa + v * ca);
        const edge = Math.abs(v) > hw - 1.1 || t > 0.92;
        const veinMain = Math.abs(v) < 0.75 && t > 0.1 && t < 0.85;
        const veinSub = (Math.abs(t - 0.42) < 0.05 || Math.abs(t - 0.68) < 0.04) && Math.abs(v) < hw * 0.9;
        let col;
        if (edge) col = V0;
        else if (veinMain || veinSub) col = V1;
        else if (t > 0.25 && t < 0.65 && Math.abs(v) < hw * 0.55) col = (phase ? V4 : V3);
        else col = t < 0.45 ? V3 : V2;
        px(sx, sy, col);
      }
    }
    // Crisp specular glint dot near wing leading edge
    px(cx + side * (len * 0.45 * ca + wid * 0.35 * sa), cy + (len * 0.45 * sa - wid * 0.35 * ca), W);
  }

  function draw(f) {
    const a = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 2.0);
    const flapUp = Math.sin(a * 4) * 0.16;
    const flapLo = Math.sin(a * 4 - 0.7) * 0.14;
    const cy = 33 + bob;
    const glow = Math.sin(a * 2) > 0;
    const blink = (f >= 28 && f <= 31);

    // Lower pair of delicate veined amber wings
    part(() => {
      wing(26, cy + 4, -1, 0.52 + flapLo, 15.0, 5.0, !glow);
      wing(42, cy + 4, 1, 0.52 + flapLo, 15.0, 5.0, !glow);
    }, K);

    // Upper grand pair of swept amber wings
    part(() => {
      wing(25, cy - 1, -1, -0.44 + flapUp, 19.0, 6.6, glow);
      wing(43, cy - 1, 1, -0.44 + flapUp, 19.0, 6.6, glow);
    }, K);

    // Cute twin amber-tipped ancient feeler antennae curling overhead
    part(() => {
      const sway = Math.round(Math.sin(a * 2) * 1.0);
      line(30, cy - 10, 26 + sway, cy - 16, A1, 1);
      oval(25.5 + sway, cy - 16.5, 1.8, 1.8, A4);
      px(25 + sway, cy - 17, W);
      line(38, cy - 10, 42 - sway, cy - 16, A1, 1);
      oval(42.5 - sway, cy - 16.5, 1.8, 1.8, A4);
      px(42 - sway, cy - 17, W);
    }, K);

    // Glowing translucent faceted golden amber orb body!
    part(() => {
      oval(34, cy, 12.2, 13.0, (x, y) => {
        const u = (x - 34) / 12.2, v = (y - cy) / 13.0;
        const d = Math.hypot(u, v);
        // Faceted gem light model
        if (d > 0.9) return A0;
        const l = -0.42 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d * d));
        if (d < 0.34 && v > 0.05) return glow ? A6 : A5; // warm glowing inner core
        if (l > 0.66) return A5;
        if (l > 0.38) return A4;
        if (l > 0.1) return A3;
        if (l > -0.2) return A2;
        return A1;
      });

      // Tiny ancient curled fern fossil silhouette floating inside lower belly amber!
      px(33, cy + 7, F0); px(34, cy + 8, F0); px(35, cy + 7, F0);
      px(32, cy + 5, F1); px(33, cy + 6, F1); px(35, cy + 6, F1); px(36, cy + 5, F1);
      px(34, cy + 5, F0); px(34, cy + 4, F1);

      // Cute warm inner blush cheeks & glossy gem rim highlight
      oval(27.5, cy + 1.2, 1.8, 1.0, A2);
      oval(40.5, cy + 1.2, 1.8, 1.0, A2);
      px(26, cy - 7, W); px(27, cy - 8, W); px(25, cy - 6, A6); px(28, cy - 8, A5);
      // Warm bottom subsurface refraction bounce
      oval(34, cy + 10.2, 5.2, 1.5, glow ? A5 : A4);

      // Expressive glossy dark eyes (blinks once gracefully around f=28..31)
      if (blink) {
        line(28, cy - 1, 31, cy - 1, K, 1);
        line(37, cy - 1, 40, cy - 1, K, 1);
      } else {
        oval(29.5, cy - 1.5, 2.0, 2.5, K);
        oval(38.5, cy - 1.5, 2.0, 2.5, K);
        px(29, cy - 2.6, W); px(38, cy - 2.6, W);
        px(30, cy - 0.5, A4); px(39, cy - 0.5, A4);
      }
      // Tiny calm gentle smile dot
      px(33, cy + 1.5, A0); px(34, cy + 2.0, A0); px(35, cy + 1.5, A0);
    }, K);

    // Floating falling golden amber spark motes spilling gently below the sprite!
    const motes = [
      [24, 0], [31, 12], [38, 24], [45, 36], [28, 42]
    ];
    for (const [mx, off] of motes) {
      const t = (f + off) % 48;
      if (t > 24) continue;
      const my = Math.round(cy + 12 + t * 0.42);
      const sx = mx + Math.round(Math.sin(t * 0.4 + off) * 1.4);
      if (my > 58 || my < 4) continue;
      const col = t < 10 ? W : t < 19 ? A5 : A4;
      if (t < 15) {
        px(sx, my, col);
        px(sx - 1, my, A1); px(sx + 1, my, A1);
        px(sx, my - 1, A1); px(sx, my + 1, A1);
      } else {
        px(sx, my, col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_fossil_sprite_16bit;
},
function(){
const brass_astrolabe_pendant_16bit = (() => {
  // 精密な目盛りの真鍮星盤飾り 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const B0 = rgb("#3b230d");
  const B1 = rgb("#6b4417");
  const B2 = rgb("#9e6b22");
  const B3 = rgb("#cfa03c");
  const B4 = rgb("#f5cf64");
  const B5 = rgb("#fff4b8");
  const S0 = rgb("#161d36");
  const S1 = rgb("#243054");
  const S2 = rgb("#354978");
  const S3 = rgb("#526ea3");
  const S4 = rgb("#88a7d6");
  const R0 = rgb("#691229");
  const R1 = rgb("#b82346");
  const R2 = rgb("#ff6685");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let d = -r; d <= r; d++) {
      px(x + d, y, d === 0 ? W : c);
      px(x, y + d, d === 0 ? W : c);
    }
  }

  function draw(f) {
    const rot = f / 48 * Math.PI * 2; // smooth full rotation of openwork star rete!
    const cx = 34, cy = 38;
    const R = 21.5;

    // Suspension bail ring & scalloped antique throne lug at top
    part(() => {
      // Hollow oval brass bail ring
      for (let y = 6; y <= 14; y++) {
        for (let x = cx - 5; x <= cx + 5; x++) {
          const d = Math.hypot((x - cx) / 4.2, (y - 9.8) / 4.0);
          if (d >= 0.56 && d <= 1.04) px(x, y, x < cx && y < 10 ? B5 : y > 11 ? B1 : B3);
        }
      }
      // Ornate triangular throne lug mounting ring to disc
      oval(cx, 15.5, 6.2, 3.6, (x, y) => (x < cx ? B4 : B2));
      oval(cx, 15.2, 2.2, 1.5, S1);
    }, K);

    // Main circular beveled brass astrolabe mater body!
    part(() => {
      for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
        for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r > R) continue;
          const ang = Math.atan2(dy, dx);
          const l = -0.5 * (dx / R) - 0.6 * (dy / R);

          if (r >= 15.8) {
            // Heavy graduated brass outer rim bezel with crisp degree tick marks!
            const rimPhase = (r - 15.8) / (R - 15.8);
            const deg = ((ang * 180 / Math.PI) + 360) % 360;
            const isMajorTick = Math.abs((deg % 30) - 0) < 3.0 && r >= 16.5 && r <= 20.0;
            const isMinorTick = Math.abs((deg % 15) - 0) < 2.2 && r >= 17.5 && r <= 19.6;

            if (rimPhase > 0.85 || rimPhase < 0.08) {
              px(x, y, l > 0.15 ? B5 : l > -0.25 ? B3 : B0);
            } else if (isMajorTick) {
              px(x, y, B0);
            } else if (isMinorTick) {
              px(x, y, B1);
            } else {
              px(x, y, l > 0.35 ? B4 : l > -0.05 ? B3 : l > -0.35 ? B2 : B1);
            }
          } else {
            // Deep twilight-indigo engraved tympan altitude plate behind rete
            const distGrid1 = Math.abs(Math.hypot(dx, dy + 4) - 8.5);
            const distGrid2 = Math.abs(Math.hypot(dx, dy + 7) - 12.2);
            const cross = Math.abs(dx) < 0.55 || Math.abs(dy) < 0.55;
            if (r > 14.8) px(x, y, S0);
            else if (distGrid1 < 0.55 || distGrid2 < 0.55 || cross) px(x, y, S4);
            else if (l > 0.25) px(x, y, S2);
            else px(x, y, S1);
          }
        }
      }

      // Crisp specular white arc along top-left brass bezel
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 1.12 + i * 0.055;
        px(cx + Math.cos(a) * 19.8, cy + Math.sin(a) * 19.8, W);
      }

      // Tiny recessed brass studs at N/E/S/W cardinal bezel points
      for (const [ox, oy] of [[0, -18.5], [18.5, 0], [0, 18.5], [-18.5, 0]]) {
        oval(cx + ox, cy + oy, 1.3, 1.3, B5);
        px(cx + ox + 0.6, cy + oy + 0.6, B0);
      }
    }, K);

    // Slowly rotating ornate gold openwork star-pointer RETE ring!
    part(() => {
      // Off-center ecliptic ring rotating inside dial
      const ex = cx + Math.cos(rot) * 2.2;
      const ey = cy + Math.sin(rot) * 2.2;
      for (let a = 0; a < 90; a++) {
        const th = a / 90 * Math.PI * 2;
        const rx = ex + Math.cos(th) * 8.2;
        const ry = ey + Math.sin(th) * 8.2;
        if (Math.hypot(rx - cx, ry - cy) < 15.0) {
          oval(rx, ry, 0.9, 0.9, Math.cos(th + 0.8) < 0 ? B4 : B2);
        }
      }
      // Four sweeping curved openwork star pointers (like antique Gothic astrolabe daggers)
      for (let i = 0; i < 4; i++) {
        const baseA = rot + i * Math.PI * 0.5;
        const tipX = cx + Math.cos(baseA) * 14.2;
        const tipY = cy + Math.sin(baseA) * 14.2;
        const midX = cx + Math.cos(baseA + 0.22) * 8.6;
        const midY = cy + Math.sin(baseA + 0.22) * 8.6;
        const rootX = cx + Math.cos(baseA) * 3.0;
        const rootY = cy + Math.sin(baseA) * 3.0;
        line(rootX, rootY, midX, midY, B3, 2);
        line(midX, midY, tipX, tipY, i % 2 === 0 ? B5 : B4, 1);
        // Tiny gleaming spear-tip diamond
        px(tipX, tipY, W);
      }
      // Slender straight brass alidade rule needle sweeping across slightly offset angle
      const ruleA = rot * -0.5 + 0.4;
      const r0x = cx + Math.cos(ruleA) * -13.5, r0y = cy + Math.sin(ruleA) * -13.5;
      const r1x = cx + Math.cos(ruleA) * 13.5, r1y = cy + Math.sin(ruleA) * 13.5;
      line(r0x, r0y, r1x, r1y, B2, 1);

      // Center axle boss + faceted ruby cabochon pin!
      oval(cx, cy, 3.6, 3.6, (x, y) => (x < cx && y < cy ? B5 : B2));
      oval(cx, cy, 2.1, 2.1, (x, y) => (x < cx && y < cy ? R2 : x > cx ? R0 : R1));
      px(cx - 1, cy - 1, W);
    }, B0);

    // Sequential traveling crisp star twinkles flashing off the rotating star tips!
    const tipIdx = Math.floor(f / 12) % 4;
    const localT = f % 12;
    if (localT < 9) {
      const tipA = rot + tipIdx * Math.PI * 0.5;
      const sx = cx + Math.cos(tipA) * 14.5;
      const sy = cy + Math.sin(tipA) * 14.5;
      const rad = localT < 4 ? localT : Math.max(0, 8 - localT);
      star(sx, sy, Math.min(3, rad), B5);
    }
    // Second subtle gleam on brass bezel upper-left
    if (f >= 20 && f <= 30) {
      star(20, 23, f < 25 ? (f - 20) >> 1 : (30 - f) >> 1, B5);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_astrolabe_pendant_16bit;
},
function(){
const heron_fountain_glass_16bit = (() => {
  // 水圧で吹き上がるヘロンの噴水 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const G0 = rgb("#294a6e");
  const G1 = rgb("#5285b3");
  const G2 = rgb("#8cc2e6");
  const G3 = rgb("#ccebff");
  const W0 = rgb("#124878");
  const W1 = rgb("#1e72b0");
  const W2 = rgb("#3ea7e6");
  const W3 = rgb("#8cd9ff");
  const W4 = rgb("#def7ff");
  const BR0 = rgb("#4d2f12");
  const BR1 = rgb("#8f5e24");
  const BR2 = rgb("#cfa042");
  const BR3 = rgb("#f7d472");
  const WD0 = rgb("#361b12");
  const WD1 = rgb("#5e3422");
  const WD2 = rgb("#8a5034");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.48, w * 0.48, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function globe(cx, cy, rx, ry, waterLevel, f, phase) {
    part(() => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const wave = Math.sin(u * 4.5 + f / 48 * Math.PI * 2 + phase) * 0.06;
        if (v > waterLevel + wave) {
          // Clear bright cobalt-cyan water inside globe
          if (v < waterLevel + wave + 0.14) return W3;
          if (Math.abs(u) > 0.78) return W0;
          if (u < -0.2) return W2;
          return W1;
        }
        // Clear sky-blue air dome above water
        if (Math.hypot(u, v) > 0.85) return G1;
        if (u < -0.25 && v < 0.0) return G3;
        return G2;
      });
      // Glossy white glass curve highlight on left side
      line(cx - rx * 0.65, cy - ry * 0.4, cx - rx * 0.6, cy + ry * 0.25, W, 1);
      px(cx - rx * 0.55, cy - ry * 0.5, W);
    }, K);
  }

  function draw(f) {
    const cx = 34;

    // Grounded dark walnut wooden stand base & sleek brass vertical support rods
    part(() => {
      rect(14, 58, 40, 4, (x, y) => (y === 58 ? WD2 : y === 61 ? WD0 : WD1));
      rect(12, 60, 44, 2, WD0);
      // Twin slender brass side frame rods
      rect(17, 25, 2, 33, (x, y) => (x === 17 ? BR3 : BR1));
      rect(49, 25, 2, 33, (x, y) => (x === 49 ? BR2 : BR0));
      // Decorative cross cradle brackets
      rect(17, 44, 34, 2, BR1);
      rect(17, 26, 34, 2, BR1);
    }, K);

    // Three slender glass connecting siphon tubes arched neatly outside flasks!
    // Left tube: top basin -> bottom flask (water descending)
    part(() => {
      line(21, 24, 21, 52, G1, 3);
      line(21, 24, 21, 52, W2, 1);
      for (let k = 0; k < 4; k++) {
        const py = 25 + ((k * 7 + Math.floor(f * 0.6)) % 27);
        px(21, py, W4);
      }
    }, K);
    // Right tube: bottom flask -> middle flask (rising compressed air bubbles!)
    part(() => {
      line(47, 36, 47, 52, G2, 3);
      line(47, 36, 47, 52, G3, 1);
      for (let k = 0; k < 3; k++) {
        const py = 51 - ((k * 5 + Math.floor(f * 0.7)) % 15);
        px(47, py, W);
      }
    }, K);

    // Bottom sealed glass flask (high pressure water bottom half)
    globe(cx, 52, 11.5, 6.2, 0.02, f, 1.2);
    // Middle sealed glass globe (supply water tank pushing upward!)
    globe(cx, 37, 12.2, 7.2, -0.08, f, 0);

    // Central pressurized brass/glass vertical fountain riser tube (middle -> nozzle!)
    part(() => {
      rect(cx - 1, 18, 3, 18, (x, y) => (x === cx - 1 ? W4 : x === cx ? W2 : W1));
      // Brass neck collars clamping glass globes
      rect(cx - 3, 29, 7, 2, (x, y) => (x < cx ? BR3 : BR1));
      rect(cx - 3, 44, 7, 2, (x, y) => (x < cx ? BR3 : BR1));
    }, K);

    // Top open flared glass collection basin!
    part(() => {
      // Lower curved bowl glass
      for (let y = 18; y <= 26; y++) {
        const t = (y - 18) / 8;
        const hw = Math.round(14.5 - t * t * 6.5);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw;
          if (y >= 21) px(x, y, Math.abs(u) > 0.78 ? W0 : u < -0.2 ? W2 : W1);
          else px(x, y, u < -0.3 ? G3 : G2);
        }
      }
      // Oval open basin mouth rim with rippling water surface
      oval(cx, 19.5, 14.8, 3.6, (x, y) => {
        const d = Math.hypot((x - cx) / 14.8, (y - 19.5) / 3.6);
        if (d > 0.85) return x < cx ? G3 : G1;
        return (Math.abs((x - cx) % 4) < 1 && (f % 8 < 4)) ? W4 : W2;
      });
      // Center gleaming brass fountain jet nozzle peeking above water surface
      rect(cx - 2, 16, 5, 4, (x, y) => (x < cx ? BR3 : x === cx ? BR2 : BR0));
      rect(cx - 1, 14, 3, 2, BR3);
      // Basin rim highlight
      line(22, 18, 28, 17, W, 1);
    }, K);

    // Continuous crystal-blue twin water arcs spraying out of Heron's nozzle!
    part(() => {
      for (const side of [-1, 1]) {
        for (let i = 0; i <= 16; i++) {
          const t = i / 16;
          // Parabolic jet fountain arc curving cleanly back into the open basin!
          const ax = cx + side * (t * 9.5);
          const ay = 14 - Math.sin(t * Math.PI) * 7.8 + t * 5.0;
          const phase = (i + Math.floor(f * 0.9)) % 5;
          const col = phase < 2 ? W : phase < 4 ? W3 : W2;
          px(ax, ay, col);
          if (i > 1 && i < 14 && (i + f) % 2 === 0) px(ax, ay + 1, W2);
        }
      }
      // Central sparkling vertical plume crown
      const peakH = 1 + (f % 4 < 2 ? 1 : 0);
      rect(cx, 11 - peakH, 1, 3 + peakH, W);
      px(cx - 1, 12, W3); px(cx + 1, 12, W3);

      // Tiny bouncing splash droplets inside top basin rim
      const sp = f % 12;
      if (sp < 6) {
        px(cx - 9, 17 - Math.round(Math.sin(sp / 6 * Math.PI) * 2.5), W4);
        px(cx + 9, 17 - Math.round(Math.sin((sp + 3) % 6 / 6 * Math.PI) * 2.5), W4);
      }
    }, G0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heron_fountain_glass_16bit;
},
function(){
const corner_rounder_punch_16bit = (() => {
  // 紙の角を丸めるかどまるパンチ 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const BD0 = rgb("#566285");
  const BD1 = rgb("#8291b3");
  const BD2 = rgb("#b5c2db");
  const BD3 = rgb("#dde6f5");
  const BD4 = rgb("#f5f9ff");
  const R0 = rgb("#5e1020");
  const R1 = rgb("#a11b2e");
  const R2 = rgb("#d93242");
  const R3 = rgb("#fa6661");
  const R4 = rgb("#ffb0a3");
  const M0 = rgb("#32394f");
  const M1 = rgb("#647091");
  const M2 = rgb("#a8b4cf");
  const P0 = rgb("#aba08f");
  const P1 = rgb("#dbd2c1");
  const P2 = rgb("#fffaf0");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(2, Math.floor(lo)); hi = Math.min(N - 3, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.round(xs[i])), x1 = Math.min(N - 3, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.01) continue;
      const sx = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx - 0.5); x <= Math.floor(cx + sx + 0.5); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.45, w * 0.45, c);
    }
  }
  function part(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function draw(f) {
    // Smooth press cycle: up (0..7), press down firmly (7..16), hold squish (16..20), spring up (20..30), idle (30..47)
    let press = 0;
    if (f >= 7 && f < 16) press = (f - 7) / 9;
    else if (f >= 16 && f < 21) press = 1;
    else if (f >= 21 && f < 31) press = 1 - (f - 21) / 10;
    const leverDrop = Math.round(press * 7.2);
    const squish = press > 0.8 ? 1 : 0;

    // Cream cardstock corner card feeding into front dark punch mouth!
    part(() => {
      poly([[9, 51], [28, 42], [44, 52], [22, 61]], (x, y) => {
        if (y > 57) return P0;
        if (x < 22 && y < 53) return W;
        return P2;
      });
      line(9, 51, 22, 61, P1, 1);
      px(26, 48, P0); px(27, 49, P0);
    }, K);

    // Chunky molded white rounded corner-rounder punch housing (3/4 view)
    part(() => {
      const by = squish;
      // Right darker shaded side wall
      poly([[36, 39 + by], [55, 31 + by], [57, 47], [38, 56]], (x, y) => {
        if (y > 50) return BD0;
        return x > 49 ? BD0 : BD1;
      });
      // Left-front bright rounded face wall
      poly([[13, 35 + by], [36, 39 + by], [38, 56], [15, 49]], (x, y) => {
        if (y > 49) return BD1;
        if (x < 22) return BD3;
        return BD2;
      });
      // Top sculpted curved plastic deck
      poly([[13, 35 + by], [34, 24 + by], [55, 31 + by], [36, 39 + by]], (x, y) => {
        if (x < 26) return BD4;
        if (x < 40) return BD3;
        return BD2;
      });

      // Dark rubber anti-slip feet underneath corners
      oval(16, 51, 2.5, 1.5, M0);
      oval(38, 57, 3.0, 1.6, M0);
      oval(55, 48, 2.6, 1.5, M0);

      // Front recessed dark paper guide mouth slot (receiving card corner!)
      poly([[15, 44], [34, 49], [34, 53], [15, 47]], M0);
      line(16, 45, 33, 49, M2, 1); // gleaming steel anvil blade lip edge

      // Cute embossed red rounded-corner guide icon on top deck edge
      line(19, 34 + by, 24, 34 + by, R2, 1);
      line(19, 34 + by, 19, 38 + by, R2, 1);

      // Crisp metallic hinge knuckle housing at rear right corner
      oval(47, 29 + by, 3.4, 2.8, M1);
      oval(47, 29 + by, 1.5, 1.5, M2);
      px(46, 28 + by, W);

      // Side waste confetti ejection slit on right flank
      poly([[43, 46], [51, 42], [51, 46], [43, 50]], M0);
      // White deck highlight
      line(15, 34 + by, 31, 26 + by, W, 1);
    }, K);

    // Vibrant crimson-red arched push lever hinged on rear right!
    part(() => {
      const ly = leverDrop;
      // Arched top crimson paddle
      poly([
        [16, 22 + ly], [33, 12 + Math.round(ly * 0.45)],
        [49, 19 + Math.round(ly * 0.15)], [48, 27 + Math.round(ly * 0.15)],
        [33, 21 + Math.round(ly * 0.45)], [17, 29 + ly]
      ], (x, y) => {
        if (y < 16 + ly * 0.5) return R4;
        if (x < 28) return R3;
        if (y < 23 + ly * 0.5) return R2;
        return R1;
      });
      // Rounded thick lever underside bevel
      poly([
        [16, 28 + ly], [33, 20 + Math.round(ly * 0.45)],
        [48, 26 + Math.round(ly * 0.15)], [46, 30 + Math.round(ly * 0.15)],
        [32, 24 + Math.round(ly * 0.45)], [17, 32 + ly]
      ], R0);
      // Crisp glossy red top specular highlight ribbon
      line(19, 21 + ly, 32, 14 + Math.round(ly * 0.45), R4, 1);
      px(23, 18 + ly, W); px(24, 17 + ly, W);
      // Hinge pivot cap rivet
      oval(46, 26 + Math.round(ly * 0.15), 2.1, 2.1, M2);
      px(45, 25 + Math.round(ly * 0.15), W);
      // Subtle molded thumb-press indent lines on lever pad
      line(21, 24 + ly, 27, 21 + ly, R1, 1);
      line(24, 26 + ly, 30, 23 + ly, R1, 1);
    }, K);

    // Snipped tiny white curved paper corner chip hopping joyfully out on punch!
    if (f >= 15 && f <= 35) {
      const t = (f - 15) / 20;
      const sx = 49 + Math.sin(t * Math.PI * 0.85) * 8.5;
      const sy = 43 - Math.sin(t * Math.PI) * 20.5 + t * 5.0;
      part(() => {
        if (f % 6 < 3) {
          poly([[sx - 2, sy - 1], [sx + 2, sy - 2], [sx + 1, sy + 2]], W);
          px(sx + 1, sy + 1, P1);
        } else {
          poly([[sx - 2, sy - 2], [sx + 2, sy], [sx - 1, sy + 2]], W);
          px(sx - 1, sy + 1, P1);
        }
      }, K);
    }

    // Crisp punch "snip!" sparkle flash near front slot when lever hits bottom
    if (f >= 15 && f <= 23) {
      const r = f < 19 ? f - 15 : 23 - f;
      for (let d = -Math.min(3, r); d <= Math.min(3, r); d++) {
        px(13 + d, 43, d === 0 ? W : R4);
        px(13, 43 + d, d === 0 ? W : R4);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    draw(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corner_rounder_punch_16bit;
}
]);
