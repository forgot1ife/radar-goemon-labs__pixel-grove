window.pixelBatch("7201-mono",[
function(){
const puppet_shadow_performer_mono = (() => {
  // 影絵棒を操る黒衣の影絵師 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(val, x, y) { return bayer(x, y) < val ? K : W; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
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
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  // Woodcut robe texture: deep diagonal cross-hatch with crisp lit ridges
  function robeFill(cx, cy, w, h) {
    return (x, y) => {
      const u = (x - cx) / w;
      const v = (y - cy) / h;
      const lit = Math.max(0, -0.55 * u - 0.35 * v + 0.18);
      if (lit > 0.36 && ((x + y) % 5 === 0 || (x - y + 400) % 6 === 0)) return W;
      const d1 = ((x + y) & 3) === 0;
      const d2 = ((x - y + 400) % 5) === 0;
      if (lit > 0.22) return dither(0.68 - lit * 0.45, x, y);
      if (d1 || (d2 && v > -0.1)) return K;
      return bayer(x, y) < 0.78 - lit * 0.35 ? K : W;
    };
  }

  function birdFill(cx, cy, light) {
    return (x, y) => {
      const dx = (x - cx) / 28, dy = (y - cy) / 20;
      const shade = clamp(light - dx * 0.18 + dy * 0.22, 0.08, 0.72);
      // Engraved feather striations
      if (((x - y * 1.4 + 400) % 5 + 5) % 5 < 1.2) return bayer(x, y) < shade + 0.22 ? K : W;
      return dither(shade, x, y);
    };
  }

  function drawBird(cx, cy, flapL, flapR, tailW, shimmer) {
    // Trailing ribbon tails
    part(() => {
      poly([
        [cx - 10, cy + 4],
        [cx - 30, cy + 2 + tailW * 0.9],
        [cx - 42, cy - 3 + tailW * 1.4],
        [cx - 34, cy + 9 + tailW * 1.1],
        [cx - 18, cy + 12 + tailW * 0.5],
        [cx - 8, cy + 10]
      ], (x, y) => (((x + y * 2) % 6) < 2 ? K : dither(0.32, x, y)));
      poly([
        [cx - 8, cy + 8],
        [cx - 26, cy + 14 + tailW * 0.7],
        [cx - 38, cy + 18 + tailW * 1.2],
        [cx - 24, cy + 20 + tailW * 0.6],
        [cx - 6, cy + 13]
      ], (x, y) => dither(0.46, x, y));
    }, K, 2);

    // Back (left) flapping wing
    const lx = cx - 22, ly = cy - 11 + flapL;
    part(() => {
      poly([
        [cx - 4, cy + 2],
        [cx - 16, cy - 10 + flapL * 0.6],
        [cx - 34, cy - 18 + flapL],
        [cx - 44, cy - 10 + flapL * 1.05],
        [cx - 36, cy - 2 + flapL * 0.85],
        [cx - 26, cy + 3 + flapL * 0.6],
        [cx - 10, cy + 6]
      ], (x, y) => {
        const band = ((x * 0.8 - y * 1.1 + 400) % 6 + 6) % 6;
        if (Math.abs((x - cx) + (y - cy) * 1.2) < 3) return W;
        return band < 2.2 ? K : dither(0.38, x, y);
      });
      // Wing feather engraving notches
      seg(cx - 10, cy - 2 + flapL * 0.25, cx - 34, cy - 11 + flapL * 0.9, W, 1);
      seg(cx - 14, cy + 1 + flapL * 0.3, cx - 36, cy - 4 + flapL * 0.85, K, 2);
      seg(cx - 10, cy + 3 + flapL * 0.25, cx - 28, cy + 1 + flapL * 0.65, K, 2);
    }, K, 2);

    // Puppet body & head (facing right)
    part(() => {
      oval(cx + 2, cy + 5, 17, 9, birdFill(cx, cy + 3, 0.22), -0.18);
      // Bright belly curve highlight
      seg(cx - 6, cy + 2, cx + 10, cy - 1, W, 2);
      // Neck + head
      poly([
        [cx + 8, cy + 2],
        [cx + 18, cy - 10],
        [cx + 27, cy - 12],
        [cx + 30, cy - 5],
        [cx + 21, cy + 4],
        [cx + 12, cy + 9]
      ], birdFill(cx + 18, cy - 4, 0.18));
      // Crest plumes
      poly([[cx + 19, cy - 10], [cx + 11, cy - 18], [cx + 22, cy - 13]], W);
      poly([[cx + 22, cy - 12], [cx + 19, cy - 20], [cx + 26, cy - 12]], (x, y) => dither(0.35, x, y));
      // Pointed beak
      poly([[cx + 28, cy - 9], [cx + 42, cy - 6], [cx + 28, cy - 2]], (x, y) => y < cy - 6 ? W : dither(0.55, x, y));
      // Shadow-puppet cutout eye
      oval(cx + 22, cy - 7, 3.2, 3.2, K);
      px(cx + 23, cy - 8, W);
      // Decorative shadow-cutout scroll dots on body
      for (const [dx, dy] of [[-5, 5], [1, 4], [7, 5]]) {
        oval(cx + dx, cy + dy, 2, 2, W);
      }
      // Traveling gleam
      const gx = cx - 8 + shimmer * 32;
      seg(gx, cy - 5, gx - 4, cy + 10, W, 1);
    }, K, 2);

    // Front (right) sweeping wing
    part(() => {
      poly([
        [cx + 2, cy + 3],
        [cx - 4, cy - 12 + flapR * 0.6],
        [cx + 6, cy - 22 + flapR],
        [cx + 20, cy - 18 + flapR * 1.1],
        [cx + 16, cy - 6 + flapR * 0.7],
        [cx + 8, cy + 3 + flapR * 0.3]
      ], (x, y) => {
        const edgeDist = Math.hypot(x - (cx + 10), y - (cy - 14 + flapR));
        if (edgeDist < 6) return W;
        return ((x + y * 1.3) % 5 + 5) % 5 < 1.8 ? K : dither(0.28, x, y);
      });
      seg(cx + 4, cy - 2 + flapR * 0.2, cx + 10, cy - 16 + flapR * 0.9, K, 2);
      seg(cx + 8, cy + 0 + flapR * 0.2, cx + 16, cy - 11 + flapR * 0.85, K, 2);
      // White backlit rim along leading edge
      seg(cx - 2, cy - 11 + flapR * 0.55, cx + 6, cy - 20 + flapR * 0.95, W, 2);
    }, K, 2);
    void lx; void ly;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bodyBob = Math.sin(ph * 2) * 1.8;
    const armL = Math.sin(ph) * 5.5;
    const armR = Math.sin(ph + Math.PI * 0.85) * 5.5;
    const birdY = 40 + Math.sin(ph * 2 + 0.5) * 2.0;
    const birdX = 76 + Math.sin(ph) * 2.0;
    const flapL = Math.sin(ph * 2) * 8.0;
    const flapR = Math.sin(ph * 2 + 0.5) * 7.2;
    const tailW = Math.sin(ph * 2 - 0.8) * 5.0;
    const handLX = 47 + Math.cos(ph) * 2;
    const handLY = 88 + armL;
    const handRX = 107 - Math.cos(ph) * 2;
    const handRY = 88 + armR;
    const tipLX = birdX - 24;
    const tipLY = birdY - 2 + flapL * 0.65;
    const tipRX = birdX + 12;
    const tipRY = birdY + 1 + flapR * 0.4;

    // 1. Two slender diagonal bamboo rods behind hands, rising to puppet
    part(() => {
      seg(handLX, handLY + 16, tipLX, tipLY, (x, y) => {
        const node = Math.abs(((x * 0.4 + y * 0.9) % 18) - 9) < 1.2;
        return node ? K : dither(0.32, x, y);
      }, 4);
      seg(handLX - 1, handLY + 14, tipLX - 1, tipLY, W, 1);
    }, K, 2);
    part(() => {
      seg(handRX, handRY + 16, tipRX, tipRY, (x, y) => {
        const node = Math.abs(((y * 0.9 - x * 0.4) % 18) - 9) < 1.2;
        return node ? K : dither(0.36, x, y);
      }, 4);
      seg(handRX - 1, handRY + 14, tipRX - 1, tipRY, W, 1);
    }, K, 2);

    // 2. Flowing black robe lower body & legs (standing grounded at y~140)
    const cx = 78, by = Math.round(bodyBob);
    part(() => {
      // Wide hakama/robe silhouette
      poly([
        [cx - 24, 98 + by],
        [cx + 24, 98 + by],
        [cx + 29, 126 + by],
        [cx + 20, 132 + by],
        [cx + 5, 131 + by],
        [cx + 2, 118 + by],
        [cx - 2, 118 + by],
        [cx - 5, 131 + by],
        [cx - 20, 132 + by],
        [cx - 29, 126 + by]
      ], robeFill(cx - 4, 114 + by, 29, 22));
      // Crisp white vertical pleat highlights so dark robe never looks muddy
      seg(cx - 12, 102 + by, cx - 16, 127 + by, W, 2);
      seg(cx + 12, 102 + by, cx + 16, 127 + by, W, 2);
      seg(cx, 102 + by, cx, 118 + by, W, 1);
      // Folded bottom hems (socks/tabi sandals peeks)
      oval(cx - 16, 134, 9.5, 3.8, (x, y) => y < 134 ? W : dither(0.6, x, y));
      oval(cx + 16, 134, 9.5, 3.8, (x, y) => y < 134 ? W : dither(0.6, x, y));
    }, K, 3);

    // 3. Upper torso & kimono sleeves
    part(() => {
      // Sleeves sloping out to hands
      poly([
        [cx - 18, 82 + by],
        [handLX + 2, handLY - 5],
        [handLX + 4, handLY + 11],
        [cx - 18, 104 + by]
      ], robeFill(cx - 20, 92 + by, 18, 16));
      poly([
        [cx + 18, 82 + by],
        [handRX - 2, handRY - 5],
        [handRX - 4, handRY + 11],
        [cx + 18, 104 + by]
      ], robeFill(cx + 14, 92 + by, 18, 16));
      // Core torso
      poly([
        [cx - 22, 82 + by],
        [cx + 22, 82 + by],
        [cx + 23, 104 + by],
        [cx - 23, 104 + by]
      ], robeFill(cx - 4, 92 + by, 24, 16));
      // Crisp white kimono V-collar lapel lines
      seg(cx - 10, 81 + by, cx + 2, 95 + by, W, 2);
      seg(cx + 10, 81 + by, cx - 2, 95 + by, W, 2);
      // Obi waist sash (lighter mid-tone woodcut band with vertical stripes)
      rect(cx - 23, 97 + by, 46, 9, (x, y) => {
        if (y === 97 + by || y === 105 + by) return W;
        return (x % 6 === 0) ? K : dither(0.32, x, y);
      });
      // Knot highlight in center of sash
      oval(cx, 101 + by, 6, 4.5, (x, y) => dither(0.18 + Math.max(0, y - 101 - by) * 0.12, x, y));
      // Shoulder rim highlights
      seg(cx - 20, 82 + by, handLX + 3, handLY - 4, W, 2);
      seg(cx + 20, 82 + by, handRX - 3, handRY - 4, W, 2);
    }, K, 3);

    // 4. Hooded head (cute kuroko proportions with visible face slit & glint eyes)
    const hy = 72 + by;
    part(() => {
      oval(cx, hy, 22, 19, (x, y) => {
        const u = (x - cx) / 22, v = (y - hy) / 19;
        const rim = u * u + v * v;
        if (rim > 0.72 && u < 0.25 && v < 0.25) return W; // crisp top-left hood rim
        if (rim > 0.65 && ((x + y) & 3) === 0) return W;
        return robeFill(cx - 5, hy - 4, 24, 20)(x, y);
      });
      // Hood tie crest
      poly([[cx - 10, hy - 14], [cx, hy - 17], [cx + 10, hy - 14]], W);
      // Rounded rectangular face opening (clean pale stippled skin)
      oval(cx, hy + 2, 14, 9, (x, y) => {
        const v = (y - (hy + 2)) / 9;
        return dither(0.08 + Math.max(0, v) * 0.16, x, y);
      });
      // Hood edge shading above face
      seg(cx - 12, hy - 6, cx + 12, hy - 6, K, 2);
      // Expressive eyes gazing upward at the shadow bird
      for (const ex of [cx - 6, cx + 6]) {
        oval(ex, hy + 1, 3.0, 3.6, K);
        px(ex - 1, hy - 1, W);
        px(ex, hy - 1, W);
      }
      // Subtle cheek stipple
      px(cx - 10, hy + 5, K); px(cx + 10, hy + 5, K);
    }, K, 3);

    // 5. Left & right gripping hands holding the bamboo rods
    for (const [hx, hy2] of [[handLX, handLY], [handRX, handRY]]) {
      part(() => {
        oval(hx, hy2, 6.5, 6.0, (x, y) => {
          const v = (y - hy2) / 6;
          return dither(0.14 + Math.max(0, v) * 0.3, x, y);
        });
        seg(hx - 4, hy2 + 1, hx + 4, hy2 + 1, K, 1);
      }, K, 2);
    }

    // 6. Red shadow-puppet bird soaring overhead
    const shim = (f % 48) / 48;
    drawBird(birdX, birdY, flapL, flapR, tailW, shim);

    // 7. Engraved lantern sparks drifting around the bird
    const p1 = Math.max(0, Math.sin(ph * 2));
    const p2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    sparkle(34, 38 - Math.round(p1 * 2), Math.round(2 + p1 * 5));
    sparkle(122, 48 - Math.round(p2 * 2), Math.round(2 + p2 * 4));
    if (hash2(f, 7) >= 0) {
      const p3 = Math.max(0, Math.sin(ph * 2 + 4.2));
      sparkle(58, 28, Math.round(1 + p3 * 3));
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
return puppet_shadow_performer_mono;
},
function(){
const pomegranate_blossom_bud_mono = (() => {
  // 朱色の花びらが開くザクロの花 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    const s = N;
    for (let y = y0; y <= y1; y++) {
      const row = y * s;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - s] || temp[i + s] ||
            (t > 1 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * s] || temp[i + 2 * s] ||
                       temp[i - s - 1] || temp[i - s + 1] || temp[i + s - 1] || temp[i + s + 1]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  function leaf(bx, by, len, wid, ang, sway) {
    const a = ang + sway;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa, ny = ca;
    const left = [], right = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const w = Math.sin(Math.pow(t, 0.8) * Math.PI) * wid;
      const curve = t * t * sway * 16;
      const px0 = bx + ca * t * len + nx * curve;
      const py0 = by + sa * t * len + ny * curve;
      left.push([px0 + nx * w, py0 + ny * w]);
      right.unshift([px0 - nx * w, py0 - ny * w]);
    }
    part(() => {
      poly(left.concat(right), (x, y) => {
        const dx = x - bx, dy = y - by;
        const along = (dx * ca + dy * sa) / len;
        const across = (-dx * sa + dy * ca) / wid;
        // Woodcut leaf: darker shadowed half, lighter sunlit half, engraved veins
        const vein = Math.abs((along * 11 - Math.abs(across) * 2.2) % 2 - 1);
        let d = across > 0 ? 0.52 + along * 0.14 : 0.24 + along * 0.14;
        if (Math.abs(across) < 0.12) d = 0.05; // crisp white central midrib
        else if (vein > 0.72) d += 0.24;
        return dither(clamp(d, 0.05, 0.85), x, y);
      });
      // Center rib line
      seg(bx + ca * 4, by + sa * 4, bx + ca * len * 0.9, by + sa * len * 0.9, W, 2);
    }, K, 2);
  }

  function petal(cx, cy, ang, len, wid, shadeBase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const ripple = Math.sin(t * Math.PI * 3) * (t > 0.55 ? 2.5 : 0.8);
      const w = Math.sin(Math.pow(t, 0.65) * Math.PI) * wid + ripple * (i % 2 === 0 ? 1 : -0.6);
      const px0 = cx + ca * t * len;
      const py0 = cy + sa * t * len;
      pts.push([px0 + nx * w, py0 + ny * w]);
    }
    for (let i = 10; i >= 0; i--) {
      const t = i / 10;
      const ripple = Math.sin(t * Math.PI * 3 + 1.2) * (t > 0.55 ? 2.2 : 0.8);
      const w = Math.sin(Math.pow(t, 0.65) * Math.PI) * wid + ripple;
      const px0 = cx + ca * t * len;
      const py0 = cy + sa * t * len;
      pts.push([px0 - nx * w, py0 - ny * w]);
    }
    part(() => {
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const along = clamp((dx * ca + dy * sa) / len, 0, 1);
        const across = (-dx * sa + dy * ca) / wid;
        // Classic floral engraving: radiating curved ridges & crinkles
        const crease = Math.sin(across * 9.5 + along * 2.5);
        let d = shadeBase + (1 - along) * 0.28 + Math.abs(across) * 0.12;
        if (along > 0.78) d -= 0.18; // bright ruffled rim
        if (crease > 0.55 && along > 0.2) d += 0.22;
        if (crease < -0.7 && along > 0.35) d -= 0.18;
        return dither(clamp(d, 0.06, 0.86), x, y);
      });
      // Delicate radial crease ink lines inside ruffled petal
      for (const s of [-0.45, 0, 0.45]) {
        const mx = cx + ca * len * 0.45 + nx * wid * s * 0.6;
        const my = cy + sa * len * 0.45 + ny * wid * s * 0.6;
        const ex = cx + ca * len * 0.82 + nx * wid * s * 0.9;
        const ey = cy + sa * len * 0.82 + ny * wid * s * 0.9;
        seg(mx, my, ex, ey, K, 1);
      }
      // Crisp white sunlit edge crescent along outer lip
      const lx = cx + ca * len * 0.93;
      const ly = cy + sa * len * 0.93;
      seg(lx - nx * wid * 0.45, ly - ny * wid * 0.45, lx + nx * wid * 0.35, ly + ny * wid * 0.35, W, 2);
    }, K, 2);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.08;
    const sway2 = Math.sin(ph + 1.1) * 0.09;
    const budBob = Math.sin(ph + 0.6) * 2.2;
    const flwX = 93 + Math.sin(ph) * 1.4;
    const flwY = 67 + Math.cos(ph) * 1.6;

    // 1. Back leaves fanning gracefully from twig
    leaf(64, 96, 40, 11, 2.35, sway * 1.2);
    leaf(74, 102, 46, 13, 0.58, -sway2 * 1.2);
    leaf(101, 86, 30, 10, 0.12, sway2);
    leaf(84, 48, 28, 9, -1.75, -sway);

    // 2. Woody curved pomegranate twig spanning bottom-center up to bud & blossom
    part(() => {
      seg(42, 128, 62, 106, (x, y) => ((x + y) % 5 === 0 ? K : dither(0.62, x, y)), 7);
      seg(62, 106, 86, 85, (x, y) => ((x - y + 200) % 5 === 0 ? K : dither(0.55, x, y)), 6);
      seg(62, 106, 45, 83 + budBob, (x, y) => dither(0.52, x, y), 5);
      // Bark highlight edge
      seg(41, 125, 82, 83, W, 2);
      // Small twig knots
      oval(58, 110, 3.5, 2.5, K);
      oval(72, 95, 3, 2, K);
    }, K, 2);

    // 3. Glossy round scarlet pomegranate bud on the left with flared crown calyx
    const bx = 44, by = 66 + budBob;
    part(() => {
      // Flared calyx crown teeth at top
      poly([[bx - 12, by - 14], [bx - 16, by - 27], [bx - 5, by - 17]], (x, y) => dither(0.45, x, y));
      poly([[bx - 5, by - 18], [bx, by - 31], [bx + 6, by - 18]], (x, y) => dither(0.28, x, y));
      poly([[bx + 5, by - 17], [bx + 15, by - 26], [bx + 11, by - 14]], (x, y) => dither(0.58, x, y));
      // Rounded glossy bud bulb
      oval(bx, by, 18, 22, (x, y) => {
        const u = (x - bx) / 18, v = (y - by) / 22;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(-0.55 * u - 0.55 * v + 0.65 * z, 0, 1);
        // Glossy specular oval at top-left
        const spec = Math.hypot((u + 0.36) * 1.4, (v + 0.36) * 1.0);
        if (spec < 0.32) return W;
        // Curved engraving contour lines around bulb bottom
        if (lit < 0.42 && Math.abs((Math.hypot(u, v * 0.85) * 10) % 2 - 1) > 0.65) return K;
        return dither(0.76 - lit * 0.72, x, y);
      });
      // Highlight dot
      oval(bx - 7, by - 8, 3.2, 5.2, W, -0.35);
      // Base sepal ring
      seg(bx - 11, by + 18, bx + 11, by + 18, K, 2);
    }, K, 3);

    // 4. Open ruffled pomegranate blossom on the right (back ring + front ring petals)
    const backAngs = [-2.25, -1.05, 0.05, 1.15, 2.25];
    for (let i = 0; i < backAngs.length; i++) {
      petal(flwX, flwY, backAngs[i] + sway * 0.5, 37, 16, 0.46);
    }
    const frontAngs = [-1.62, -0.45, 0.65, 1.72, 2.82];
    for (let i = 0; i < frontAngs.length; i++) {
      petal(flwX, flwY, frontAngs[i] - sway * 0.4, 34, 15, 0.24);
    }

    // 5. Glowing golden-white stamen core with crisp engraved dark anthers
    part(() => {
      oval(flwX, flwY, 15, 14, (x, y) => {
        const r = Math.hypot(x - flwX, y - flwY) / 15;
        return r < 0.58 ? W : dither(0.28 + (r - 0.58) * 0.6, x, y);
      });
      const spin = Math.sin(ph) * 0.08;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + spin;
        const rr = i % 2 === 0 ? 11.5 : 8.5;
        const tx = flwX + Math.cos(a) * rr;
        const ty = flwY + Math.sin(a) * rr;
        seg(flwX, flwY, tx, ty, K, 1);
        oval(tx, ty, 2.1, 2.1, (x, y) => (x < tx ? W : K));
      }
      oval(flwX, flwY, 4.5, 4.5, W);
      px(flwX, flwY, K);
    }, K, 2);

    // 6. Small front leaf accent below twig
    leaf(64, 112, 26, 9, 1.85, -sway);

    // 7. Gentle pollen/glow sparkles around the open flower core
    const g1 = Math.max(0, Math.sin(ph * 2));
    const g2 = Math.max(0, Math.sin(ph * 2 + Math.PI));
    sparkle(flwX + 18, flwY - 14 - Math.round(g1 * 3), Math.round(2 + g1 * 6));
    sparkle(bx - 12, by - 16 - Math.round(g2 * 2), Math.round(1 + g2 * 4));
    sparkle(flwX - 8, flwY + 10, Math.round(1 + g2 * 4));
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pomegranate_blossom_bud_mono;
},
function(){
const pelican_throat_pouch_mono = (() => {
  // ぷっくり膨らむ喉袋 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    const s = N;
    for (let y = y0; y <= y1; y++) {
      const row = y * s;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - s] || temp[i + s] ||
            (t > 1 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * s] || temp[i + 2 * s] ||
                       temp[i - s - 1] || temp[i - s + 1] || temp[i + s - 1] || temp[i + s + 1]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const swell = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.9);
    const wob = Math.sin(ph * 3) * (3.2 * swell);
    const bob = Math.round(swell * -3.0);

    // Coordinates on native 156x156
    const beakY = 58 + bob;
    const tipX = 136;
    const pLeft = 48 - swell * 4;
    const pRight = 132;
    const pDepth = 36 + swell * 36; // 36px -> 72px billowing throat pouch!
    const pMidX = (pLeft + pRight) * 0.5 + wob;

    // 1. Curved white pelican neck & breast feathers on left
    part(() => {
      poly([
        [18, 48 + bob],
        [48, 36 + bob],
        [62, 62 + bob],
        [58, 128],
        [34, 134],
        [20, 122],
        [18, 86 + bob]
      ], (x, y) => {
        const u = (x - 18) / 44;
        const v = (y - 38) / 96;
        // Soft pale woodcut feathers with scalloped shadow lines
        const scallop = Math.sin(y * 0.35 + x * 0.12) * 0.5 + Math.cos(x * 0.25) * 0.5;
        let d = 0.06 + Math.max(0, u - 0.35) * 0.32 + Math.max(0, v - 0.55) * 0.28;
        if (scallop > 0.72 && x > 22 && y > 68) d += 0.24;
        if (u > 0.72 && y > 68) d += 0.22; // cast shadow near pouch seam
        return dither(clamp(d, 0.03, 0.76), x, y);
      });
      // Tufted crown feathers behind head
      poly([[28, 39 + bob], [16, 36 + bob], [25, 48 + bob]], W);
      poly([[24, 46 + bob], [14, 52 + bob], [24, 58 + bob]], (x, y) => dither(0.18, x, y));
      // Rounded feather tufts on breast
      seg(26, 128, 28, 136, K, 2);
      seg(42, 131, 44, 136, K, 2);
      // Engraved curved plumage strokes
      seg(26, 86 + bob, 32, 102, K, 1);
      seg(36, 98, 42, 114, K, 1);
      seg(28, 106, 35, 122, K, 1);
    }, K, 3);

    // 2. Huge billowing cream throat pouch (swells dynamically with water!)
    const pouchPts = [];
    const steps = 22;
    pouchPts.push([pLeft, beakY + 4]);
    pouchPts.push([pRight, beakY + 6]);
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const x = pLeft + (pRight - pLeft) * t + Math.sin(t * Math.PI) * wob * 0.55;
      const bell = Math.pow(Math.sin(t * Math.PI), 0.78);
      // Slightly fuller near the front-middle
      const skew = 0.88 + Math.sin(t * Math.PI * 0.85) * 0.22;
      const y = beakY + 6 + bell * pDepth * skew;
      pouchPts.push([x, y]);
    }
    part(() => {
      poly(pouchPts, (x, y) => {
        const u = (x - pLeft) / (pRight - pLeft);
        const v = clamp((y - (beakY + 6)) / pDepth, 0, 1);
        // Sculptural translucent cream pouch with radial water-weight fullness
        const dome = Math.sin(u * Math.PI);
        let d = 0.08 + v * v * 0.52 + (1 - dome) * 0.14;
        // Soft sunlit water-gloss highlight in upper-center-left
        const hl = Math.hypot((u - 0.42) * 1.6, (v - 0.34) * 1.9);
        if (hl < 0.35 + swell * 0.12) d = 0.02;
        // Crisp contour hatching creases converging upward toward the mandible
        const fan = (x - (pLeft + pRight) * 0.5) / (26 + v * 48);
        const rib = Math.abs((fan * 7) % 1);
        if (rib < 0.1 && v > 0.15 && v < 0.92 && swell < 0.85) d += 0.32;
        // Dense engraved shadow curve near bottom under-belly
        if (v > 0.74) d += (v - 0.74) * 1.1;
        // Top rim shadow under upper beak overhang
        if (v < 0.1) d = Math.max(d, 0.45);
        return dither(clamp(d, 0.02, 0.92), x, y);
      });
      // Delicate curved stretch folds spanning pouch surface
      for (const s of [-0.52, -0.18, 0.18, 0.52]) {
        const topX = 90 + s * 52;
        const botX = pMidX + s * 32;
        const botY = beakY + 6 + pDepth * (0.86 - Math.abs(s) * 0.35);
        seg(topX, beakY + 12, botX, botY - 8, (x, y) => ((x + y) & 1 ? K : 0), 1);
      }
      // Glossy wet crescent highlight bulging when water-filled
      const hlX = 78 + wob * 0.4;
      const hlY = beakY + 18 + swell * 10;
      oval(hlX, hlY, 10 + swell * 6, 4.5 + swell * 2.5, W, 0.18);
      // Lower curved rim highlight inside dark belly shadow
      seg(pLeft + 18, beakY + 6 + pDepth * 0.62, pLeft + 36, beakY + 6 + pDepth * 0.8, W, 2);
    }, K, 3);

    // 3. Slender lower mandible bar curving slightly under weight
    part(() => {
      seg(48, beakY + 3, pRight, beakY + 5, (x, y) => dither(0.32, x, y), 6);
      seg(50, beakY + 1, pRight - 2, beakY + 3, W, 2);
    }, K, 2);

    // 4. Long horizontal orange upper beak with engraved ridge & hooked tip
    part(() => {
      poly([
        [44, beakY - 12],
        [124, beakY - 9],
        [tipX, beakY - 5],
        [tipX + 3, beakY + 3],
        [tipX - 5, beakY + 7],
        [tipX - 9, beakY + 2],
        [46, beakY + 3]
      ], (x, y) => {
        const u = (x - 44) / (tipX - 44);
        const v = (y - (beakY - 12)) / 18;
        // Upper sunlit bevel, engraved mid-tone ridge, shaded underside
        if (v < 0.24) return dither(0.14 + u * 0.1, x, y);
        if (u > 0.88) return dither(0.55 + v * 0.28, x, y); // darker hooked tip
        if (v > 0.72) return ((x - y + 400) % 3 === 0 ? K : dither(0.66, x, y));
        // Classic horizontal engraving lines along long bill
        if (Math.abs(v - 0.5) < 0.08) return K;
        return dither(0.36 + u * 0.08, x, y);
      });
      // Specular light strip along top ridge
      seg(50, beakY - 9, 118, beakY - 6, W, 2);
      // Nostril slit
      seg(60, beakY - 4, 67, beakY - 4, K, 2);
    }, K, 3);

    // 5. Rounded pelican head cap over beak seam + bright gazing eye
    part(() => {
      oval(41, 46 + bob, 19, 17, (x, y) => {
        const u = (x - 41) / 19, v = (y - (46 + bob)) / 17;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(-0.45 * u - 0.65 * v + 0.65 * z, 0, 1);
        return dither(0.45 - lit * 0.44, x, y);
      });
      // Eye patch & crisp dark iris facing right
      oval(46, 44 + bob, 6.2, 6.0, (x, y) => dither(0.2, x, y));
      oval(47, 44 + bob, 3.6, 3.8, K);
      px(46, 42 + bob, W); px(47, 42 + bob, W);
    }, K, 2);

    // 6. Small splash/water droplets falling from swelling pouch & beak
    for (let i = 0; i < 3; i++) {
      const cyc = (f + i * 16) % 48;
      if (cyc < 22) {
        const t = cyc / 22;
        const dx = 114 - i * 18 + Math.round(t * 6);
        const dy = beakY + 12 + Math.round(pDepth * 0.72) + Math.round(t * t * 24);
        if (dy < 142) {
          part(() => {
            oval(dx, dy, 2.2, 3.2, W);
            px(dx - 1, dy - 1, W);
          }, K, 2);
        }
      }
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
return pelican_throat_pouch_mono;
},
function(){
const an_butter_brioche_mono = (() => {
  // 厚切りバターを挟むあんバターパン 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    const s = N;
    for (let y = y0; y <= y1; y++) {
      const row = y * s;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - s] || temp[i + s] ||
            (t > 1 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * s] || temp[i + 2 * s] ||
                       temp[i - s - 1] || temp[i - s + 1] || temp[i + s - 1] || temp[i + s + 1]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph * 2)) * 5.0;
    const sq = Math.sin(ph * 2 + 0.3) * 0.04;
    const cx = 78;
    const baseY = Math.round(98 - hop);
    const sx = 1 + sq;
    const sy = 1 - sq;

    // 1. Subtle ground contact shadow beneath bouncing brioche
    const shR = Math.round(48 + sq * 8 - hop * 1.4);
    for (let y = 128; y <= 139; y++) {
      for (let x = cx - shR; x <= cx + shR; x++) {
        const u = (x - cx) / shR, v = (y - 134) / 5.5;
        if (u * u + v * v <= 1 && bayer(x, y) < (1 - u * u) * 0.45) px(x, y, K);
      }
    }

    // 2. Lower baked brioche bun base with toasted cross-hatch shadow
    part(() => {
      oval(cx, baseY + 12, 54 * sx, 22 * sy, (x, y) => {
        const u = (x - cx) / (54 * sx);
        const v = (y - (baseY + 12)) / (22 * sy);
        if (v < 0.0) return dither(0.14 + Math.abs(u) * 0.14, x, y); // soft cut crumb lip
        // Golden toasted crust curving darkly underneath
        let d = 0.26 + v * 0.56 + Math.max(0, u) * 0.16;
        if (v > 0.52 && ((x + y) % 4 === 0 || (x - y + 300) % 5 === 0)) return K;
        if (hash2(x >> 1, y >> 1) > 0.88 && v < 0.45) d -= 0.15;
        return dither(clamp(d, 0.08, 0.92), x, y);
      });
      // Pale sliced crumb shelf rim
      oval(cx, baseY + 3, 52 * sx, 13 * sy, (x, y) => {
        const grain = hash2(x >> 1, y >> 1) > 0.82 ? 0.22 : 0;
        return dither(0.08 + grain, x, y);
      });
    }, K, 3);

    // 3. Generous heaped mound of glossy dark azuki red bean paste
    part(() => {
      const pastePts = [
        [cx - 49 * sx, baseY + 3],
        [cx - 44 * sx, baseY - 12],
        [cx - 18 * sx, baseY - 18],
        [cx + 14 * sx, baseY - 16],
        [cx + 42 * sx, baseY - 9],
        [cx + 48 * sx, baseY + 4],
        [cx + 28 * sx, baseY + 11],
        [cx - 2 * sx, baseY + 13],
        [cx - 32 * sx, baseY + 10]
      ];
      poly(pastePts, (x, y) => {
        const u = (x - cx) / 50;
        const v = (y - (baseY - 4)) / 18;
        // Rich dark glossy red bean paste rendered with tight cross-hatching
        const cross = ((x + y) % 3 === 0) || ((x - y + 400) % 4 === 0);
        if (cross && v > -0.25) return K;
        return dither(0.68 + u * 0.12 + v * 0.14, x, y);
      });
      // Sculpted shiny whole azuki beans with crisp white specular dots
      const beans = [
        [-34, 1, 7.5, 4.5, 0.2], [-20, -5, 8.5, 5, -0.1], [-18, 6, 7, 4, 0.3],
        [-4, -2, 8, 5, -0.25], [8, 7, 7.5, 4.5, 0.15], [32, 3, 7, 4, -0.2]
      ];
      for (const [ox, oy, rx, ry, rot] of beans) {
        oval(cx + ox * sx, baseY + oy, rx, ry, (x, y) => dither(0.76, x, y), rot);
        oval(cx + (ox - 2) * sx, baseY + oy - 1.5, 2.2, 1.4, W, rot);
      }
      // Glossy top lip highlight
      seg(cx - 38 * sx, baseY - 9, cx - 18 * sx, baseY - 14, W, 2);
    }, K, 2);

    // 4. Thick sculpted square slab of pale butter jutting diagonally out front-right
    const bx = cx + 10;
    const by = baseY - 1;
    part(() => {
      // Top bright butter face
      poly([
        [bx - 24, by - 14],
        [bx + 18, by - 18],
        [bx + 36, by - 4],
        [bx - 4, by + 2]
      ], (x, y) => {
        const shine = Math.abs((x - bx) * 0.7 - (y - (by - 8)) * 1.4 - ((f % 48) - 24) * 1.4);
        if (shine < 7) return W;
        return dither(0.05 + Math.max(0, (y - (by - 16)) * 0.008), x, y);
      });
      // Left front thickness face
      poly([
        [bx - 24, by - 14],
        [bx - 4, by + 2],
        [bx - 4, by + 16],
        [bx - 24, by + 0]
      ], (x, y) => dither(0.18 + (y - by) * 0.012, x, y));
      // Right front thickness face (subtle shaded cream tone)
      poly([
        [bx - 4, by + 2],
        [bx + 36, by - 4],
        [bx + 36, by + 10],
        [bx - 4, by + 16]
      ], (x, y) => dither(0.32 + (x - bx) * 0.004, x, y));
      // Crisp bevel edge lines between faces
      seg(bx - 24, by - 14, bx - 4, by + 2, K, 2);
      seg(bx - 4, by + 2, bx + 36, by - 4, K, 2);
      seg(bx - 4, by + 2, bx - 4, by + 16, K, 2);
      // Bright specular top edge
      seg(bx - 18, by - 12, bx + 14, by - 15, W, 2);
      // Tiny melting sheen line
      seg(bx + 4, by + 4, bx + 18, by + 2, W, 2);
    }, K, 2);

    // 5. Plump rounded golden brioche dome lid on top (slightly tilted open showing filling!)
    const lidY = baseY - 22;
    part(() => {
      oval(cx - 2, lidY, 55 * sx, 34 * sy, (x, y) => {
        const u = (x - (cx - 2)) / (55 * sx);
        const v = (y - lidY) / (34 * sy);
        if (v > 0.36) return 0; // trim bottom along natural curved lip
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(-0.5 * u - 0.65 * v + 0.6 * z, 0, 1);
        // Baked pore stippling near crust rim
        const crust = v > 0.14 ? 0.22 : 0;
        let d = 0.64 - lit * 0.62 + crust;
        // Soft glossy baked egg-wash sheen oval on top-left
        const gloss = Math.hypot((u + 0.26) * 1.1, (v + 0.44) * 1.5);
        if (gloss < 0.32) return W;
        // Crisp contour hatching along right shadowed cheek
        if (u > 0.45 && v > -0.25 && ((x + y) % 4 === 0)) return K;
        return dither(clamp(d, 0.02, 0.85), x, y);
      });
      // Pale curved crumb underside lip peaking beneath upper crust
      seg(cx - 50 * sx, lidY + 8, cx + 48 * sx, lidY + 8, W, 3);
      seg(cx - 48 * sx, lidY + 11, cx + 46 * sx, lidY + 11, K, 2);
      // Decorative sesame/gloss highlight strokes on brioche crown
      oval(cx - 22, lidY - 16, 12, 4.5, W, -0.24);
      oval(cx + 8, lidY - 22, 5, 2.2, W, -0.05);
    }, K, 3);

    // 6. Gleaming sparkle pulsing on the thick butter corner!
    const g1 = Math.max(0, Math.sin(ph * 2 - 0.2));
    const g2 = Math.max(0, Math.sin(ph * 2 + 2.4));
    sparkle(bx + 30, by - 6, Math.round(2 + g1 * 7));
    sparkle(cx - 32, lidY - 18, Math.round(1 + g2 * 4));
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return an_butter_brioche_mono;
},
function(){
const smart_door_peephole_cam_mono = (() => {
  // 玄関扉用の小型ドアモニター機 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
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
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, i - (w - 1 - r), 0);
        const dy = Math.max(r - j, j - (h - 1 - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.4) px(x + i, y + j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Build static brushed metallic chassis once into cached buffer for high speed
  const baseBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // 1. 3/4 rear housing depth block
    part(() => {
      rrect(24, 24, 114, 102, 14, (x, y) => {
        if (y < 32) return dither(0.45, x, y);
        return ((x + y) % 3 === 0 || (x - y + 300) % 4 === 0) ? K : dither(0.76, x, y);
      });
    }, K, 3);

    // 2. Front brushed-silver aluminum bezel faceplate
    part(() => {
      rrect(16, 28, 114, 94, 13, (x, y) => {
        const u = (x - 16) / 114;
        const v = (y - 28) / 94;
        // Brushed horizontal aluminum grain + diagonal metallic sheen
        const brush = (y % 5 === 0) ? 0.08 : (y % 3 === 0 ? -0.04 : 0);
        const sheen = Math.abs(u * 0.7 + v * 0.45 - 0.34) < 0.14 ? -0.14 : 0;
        const d = clamp(0.14 + u * 0.24 + v * 0.24 + brush + sheen, 0.02, 0.65);
        return dither(d, x, y);
      });
      // Sunlit top & left chamfer highlights
      seg(28, 31, 116, 31, W, 3);
      seg(19, 41, 19, 107, W, 2);
      // Dark bottom & right recessed bevel
      seg(28, 118, 116, 118, K, 2);
      seg(127, 41, 127, 107, K, 2);
      // Slotted precision corner screws
      for (const [sx, sy] of [[26, 38], [120, 38], [26, 112], [120, 112]]) {
        oval(sx, sy, 4.2, 4.2, (x, y) => dither(0.48, x, y));
        seg(sx - 2, sy - 2, sx + 2, sy + 2, K, 1);
        px(sx - 2, sy - 1, W);
      }
    }, K, 3);

    // 3. Left circular protruding peephole camera bezel + lens rings
    const lx = 48, ly = 68;
    part(() => {
      // Side cylinder extrusion shadow
      oval(lx + 4, ly + 4, 24, 24, (x, y) => dither(0.68, x, y));
      // Outer metallic knurled lens ring
      oval(lx, ly, 24, 24, (x, y) => {
        const ang = Math.atan2(y - ly, x - lx);
        const knurl = Math.sin(ang * 24) > 0.45 ? 0.15 : 0;
        const r = Math.hypot(x - lx, y - ly);
        if (r > 18) return dither(0.18 + (x - lx) * 0.015 + (y - ly) * 0.015 + knurl, x, y);
        return dither(0.56 - ((x - lx) + (y - ly)) * 0.008, x, y);
      });
      // Inner step ring
      oval(lx, ly, 16, 16, K);
      oval(lx, ly, 14, 14, (x, y) => {
        const dx = (x - lx) / 14, dy = (y - ly) / 14;
        const r = Math.hypot(dx, dy);
        if (r > 0.78) return dither(0.32 + dx * 0.25 + dy * 0.25, x, y);
        return ((x + y) & 1 ? K : dither(0.84, x, y));
      });
      // Crisp bright optical crescent highlight inside lens glass
      oval(lx - 4.5, ly - 5, 4.5, 2.8, W);
      px(lx + 5, ly + 5, W);
    }, K, 3);

    // 4. Recessed dark speaker grille slits below lens
    for (let i = 0; i < 4; i++) {
      seg(31, 102 + i * 4, 65, 102 + i * 4, K, 2);
      seg(32, 101 + i * 4, 64, 101 + i * 4, W, 1);
    }

    // 5. Recessed monitor bezel frame on the right
    part(() => {
      rrect(77, 42, 42, 46, 5, (x, y) => dither(0.68, x, y));
      rrect(80, 45, 36, 40, 3, K);
    }, K, 2);

    // 6. Lower right standby LED housing + doorbell button bar
    part(() => {
      oval(88, 102, 7.5, 7.5, (x, y) => dither(0.45, x, y));
      rect(101, 97, 17, 10, (x, y) => dither(y < 101 ? 0.14 : 0.42, x, y));
      seg(104, 102, 115, 102, K, 1);
    }, K, 2);

    baseBuf.set(main);
  }

  function render(f) {
    main.set(baseBuf);
    const ph = (f / 48) * Math.PI * 2;
    const scanT = ((f + 8) % 24) / 24;
    const scanY = 47 + Math.round(scanT * 34);
    const ledGlow = 0.5 + 0.5 * Math.sin(ph * 2);

    // Live LCD monitor feed (dark engraved grid + tiny visitor silhouette wire + sweeping scanline)
    for (let y = 46; y < 84; y++) {
      for (let x = 81; x < 115; x++) {
        const distScan = Math.abs(y - scanY);
        let col = K;
        // Subtle raster grid texture
        if ((y % 4 === 0 && x % 2 === 0)) col = dither(0.76, x, y);
        // Simple crisp doorway perspective grid lines inside screen
        if (Math.abs(y - 72) === 0 || (Math.abs(x - 98) < 1 && y > 54 && y < 74)) col = dither(0.55, x, y);
        // Tiny iconic head+shoulder outline appearing subtly as radar sweeps
        const dH = Math.hypot(x - 98, y - 59);
        const dS = Math.hypot((x - 98) * 0.72, (y - 72) * 1.1);
        if (dH < 5.5 || dS < 8.5) {
          col = distScan < 5 ? W : dither(0.35, x, y);
        }
        // Bright crisp scanning beam sweeping vertically
        if (distScan === 0) col = W;
        else if (distScan <= 2) col = dither(0.18 + distScan * 0.14, x, y);
        else if (distScan <= 5 && y > scanY) col = dither(0.52, x, y);
        main[y * N + x] = col;
      }
    }

    // Subtle moving glint across the peephole camera glass
    const gAng = ph;
    const gx = 48 + Math.round(Math.cos(gAng) * 5);
    const gy = 68 + Math.round(Math.sin(gAng) * 3);
    px(gx, gy, W); px(gx + 1, gy, W); px(gx, gy + 1, W);

    // Pulsing green standby LED rendered with concentric crisp halftone glow
    const ledR = 3.2 + ledGlow * 1.8;
    for (let y = 96; y <= 108; y++) {
      for (let x = 82; x <= 94; x++) {
        const d = Math.hypot(x - 88, y - 102);
        if (d <= ledR) {
          main[y * N + x] = d < 2.2 + ledGlow * 0.8 ? W : K;
        } else if (d <= ledR + 2.5 && ledGlow > 0.45 && bayer(x, y) < 0.35) {
          main[y * N + x] = W;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_door_peephole_cam_mono;
},
function(){
const mountain_funicular_car_mono = (() => {
  // 斜めに傾いた赤い急坂ケーブル車 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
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
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static inclined track bed & wooden sleepers cached once
  const trackBuf = new Uint32Array(N * N);
  const ax = 24, ay = 128, bx = 132, by = 62;
  const slope = (by - ay) / (bx - ax); // steep alpine incline
  {
    main.fill(0);
    // Sleepers / cross-ties descending steeply beneath rails
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const cx = ax + (bx - ax) * t;
      const cy = ay + (by - ay) * t;
      part(() => {
        poly([
          [cx - 5, cy + 1],
          [cx + 5, cy - 3],
          [cx + 11, cy + 8],
          [cx + 1, cy + 12]
        ], (x, y) => ((x + y) % 4 === 0 ? K : dither(0.62, x, y)));
        seg(cx - 4, cy + 2, cx + 4, cy - 2, W, 1);
      }, K, 2);
    }
    // Lower rack gear beam & twin steel rails
    part(() => {
      seg(ax, ay + 4, bx, by + 4, (x, y) => dither(0.72, x, y), 5);
      seg(ax, ay - 2, bx, by - 2, (x, y) => dither(0.24, x, y), 4);
      seg(ax, ay - 3, bx, by - 3, W, 2);
    }, K, 2);
    // Haulage cable running up center of track
    seg(ax + 4, ay - 6, bx - 2, by - 6, K, 1);
    trackBuf.set(main);
  }

  function drawCabin(ox, oy, w, h, shinePos, isFront) {
    // Undercarriage bogie + flanged steel wheels
    part(() => {
      poly([
        [ox + 3, oy + h - 2],
        [ox + w - 3, oy + h - 2 + w * slope * 0.45],
        [ox + w - 5, oy + h + 8],
        [ox + 5, oy + h + 8]
      ], (x, y) => dither(0.72, x, y));
      oval(ox + 9, oy + h + 8, 4.8, 4.8, (x, y) => dither(0.5, x, y));
      oval(ox + w - 9, oy + h + 2, 4.8, 4.8, (x, y) => dither(0.5, x, y));
      px(ox + 8, oy + h + 7, W); px(ox + w - 10, oy + h + 1, W);
    }, K, 2);

    // Main red funicular cabin body (classic woodcut mid-dark engraved hatch with crisp trim band)
    part(() => {
      rect(ox, oy, w, h, (x, y) => {
        const u = (x - ox) / w;
        const v = (y - oy) / h;
        // White/cream trim stripe along beltline
        if (v > 0.56 && v < 0.68) return dither(0.06, x, y);
        // Dark lower skirting panel
        if (v >= 0.68) {
          const hatch = ((x + y) % 4 === 0);
          return hatch ? K : dither(0.58 + (v - 0.68) * 0.5, x, y);
        }
        // Mid-tone red upper body with sunlit front cheek
        let d = isFront ? 0.36 + u * 0.14 : 0.48 + u * 0.16;
        if (((x - y + 300) % 5) === 0) d += 0.14;
        // Moving metallic shine sweep across car paint
        const sh = Math.abs((x - (ox + shinePos * 1.1)) + (y - oy) * 0.55);
        if (sh < 3.5) return W;
        return dither(clamp(d, 0.08, 0.85), x, y);
      });
      // Sunlit front edge highlight
      seg(ox + 1, oy + 2, ox + 1, oy + h - 3, W, 2);
      // Side doorway vertical crease
      seg(ox + Math.round(w * 0.5), oy + 5, ox + Math.round(w * 0.5), oy + h - 2, K, 1);

      // Pair of crisp glass panes inside cabin
      for (const pxOff of [4, Math.round(w * 0.54)]) {
        const pw = Math.round(w * 0.38);
        const ph2 = Math.round(h * 0.42);
        const py0 = oy + 4;
        rect(ox + pxOff, py0, pw, ph2, K);
        rect(ox + pxOff + 1, py0 + 1, pw - 2, ph2 - 2, (x, y) => {
          const d = (x - (ox + pxOff)) + (y - py0);
          if (Math.abs(d - 5) <= 1.2 || Math.abs(d - 9) <= 0.7) return W;
          return dither(0.76, x, y);
        });
        // Warm bright passenger sheen inside pane
        seg(ox + pxOff + 2, py0 + ph2 - 3, ox + pxOff + pw - 3, py0 + 2, W, 1);
      }

      // Light arched alpine roof overhanging cabin
      poly([
        [ox - 3, oy + 2],
        [ox + 2, oy - 5],
        [ox + w - 2, oy - 5],
        [ox + w + 3, oy + 2]
      ], (x, y) => {
        if (y < oy - 2) return W;
        return dither(0.24 + (x - ox) * 0.008, x, y);
      });
      seg(ox - 1, oy + 1, ox + w + 1, oy + 1, K, 2);
      seg(ox, oy + 3, ox + w, oy + 3, K, 1);
    }, K, 2);
  }

  function render(f) {
    main.set(trackBuf);
    const ph = (f / 48) * Math.PI * 2;
    // Smooth climbing & descending oscillation along the diagonal cable incline
    const slide = Math.sin(ph) * 9.0;
    const dx = slide;
    const dy = slide * slope;
    const shine = ((f % 48) / 48) * 58 - 10;

    // 3 stepped alpine funicular compartments climbing up-right!
    // Back (highest right) car -> Middle car -> Front (lowest left) car
    drawCabin(Math.round(87 + dx), Math.round(37 + dy), 31, 29, shine - 18, false);
    drawCabin(Math.round(62 + dx), Math.round(53 + dy), 31, 31, shine - 9, false);
    drawCabin(Math.round(36 + dx), Math.round(69 + dy), 33, 33, shine, true);

    // Front brass headlamp glowing subtly on lead car nose
    const hx = Math.round(34 + dx) + 2;
    const hy = Math.round(69 + dy) + 25;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    part(() => {
      oval(hx, hy, 3.2, 3.2, W);
      if (pulse > 0.45) {
        seg(hx - 4, hy + 1, hx - 9 - Math.round(pulse * 4), hy + 4, W, 1);
      }
    }, K, 1);

    // Tiny speed/motion breeze ticks parallel to track behind rear car
    if (Math.cos(ph) > 0) {
      seg(Math.round(22 + dx), Math.round(92 + dy), Math.round(30 + dx), Math.round(87 + dy), K, 1);
    } else {
      seg(Math.round(123 + dx), Math.round(42 + dy), Math.round(132 + dx), Math.round(36 + dy), K, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mountain_funicular_car_mono;
},
function(){
const airport_windsock_pole_mono = (() => {
  // 風向きを示す赤白縞の吹き流し柱 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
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
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static tall white metal pole + stepped concrete pedestal cached once
  const poleBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    const px0 = 33;
    // Stepped mounting base plate
    part(() => {
      rect(px0 - 15, 130, 30, 10, (x, y) => {
        const u = (x - (px0 - 15)) / 30;
        if (y < 133) return W;
        return dither(0.32 + u * 0.42 + (y - 130) * 0.03, x, y);
      });
      rect(px0 - 9, 122, 18, 8, (x, y) => dither(0.28 + (x - (px0 - 9)) * 0.025, x, y));
      // Anchor bolts
      px(px0 - 11, 133, K); px(px0 + 10, 133, K);
    }, K, 2);

    // Tall cylindrical white mast with warning band stripe
    part(() => {
      rect(px0 - 4, 24, 9, 98, (x, y) => {
        const u = (x - (px0 - 4)) / 9;
        // Warning mid-pole band
        if (y > 76 && y < 86) return dither(0.45 + u * 0.35, x, y);
        if (u < 0.35) return W;
        if (u > 0.72) return dither(0.62, x, y);
        return dither(0.14 + (u - 0.35) * 0.5, x, y);
      });
      // Finial ball on pole top
      oval(px0 + 0.5, 21, 6, 6, (x, y) => {
        const u = (x - px0) / 6, v = (y - 21) / 6;
        const lit = clamp(-0.5 * u - 0.55 * v + 0.65, 0, 1);
        return dither(0.6 - lit * 0.58, x, y);
      });
      // Pivot collar & swivel boom arm holding windsock mouth
      rect(px0 - 6, 36, 13, 8, (x, y) => dither(0.45 + (y - 36) * 0.04, x, y));
      seg(px0 + 4, 40, 56, 36, K, 3);
      seg(px0 + 4, 42, 56, 54, K, 2);
      seg(px0 + 4, 39, 54, 35, W, 1);
    }, K, 2);

    poleBuf.set(main);
  }

  function render(f) {
    main.set(poleBuf);
    const ph = (f / 48) * Math.PI * 2;
    const xStart = 55;
    const totalLen = 84;
    const segCount = 5;

    // Build 5 undulating red-and-white windsock segments with traveling wave
    const segData = [];
    for (let i = 0; i <= segCount; i++) {
      const t = i / segCount;
      const x = xStart + t * totalLen + Math.sin(ph * 2 - t * 3.8) * (1.2 + t * 1.5);
      // Waves grow noticeably wider toward the trailing nozzle end!
      const cy = 46 + t * 14 + Math.sin(ph * 2 - t * 4.2) * (1.8 + t * 9.5) + Math.sin(ph * 4 - t * 6.0) * (t * 2.5);
      const halfH = 22 - t * 10.5 + Math.cos(ph * 2 - t * 4.2) * (t * 1.8);
      segData.push([x, cy, halfH]);
    }

    // Open mouth shadow rim ellipse on the left
    part(() => {
      oval(segData[0][0], segData[0][1], 5, segData[0][2], (x, y) => {
        const u = (x - segData[0][0]) / 5;
        return u < 0 ? dither(0.76, x, y) : dither(0.45, x, y);
      });
    }, K, 2);

    // Draw stripes right-to-left (or back-to-front) so front mouth ring overlays nicely
    for (let i = segCount - 1; i >= 0; i--) {
      const [x0, y0, r0] = segData[i];
      const [x1, y1, r1] = segData[i + 1];
      const isRed = (i % 2 === 0); // 5 bands: Red - White - Red - White - Red!
      const quad = [
        [x0, y0 - r0],
        [x1, y1 - r1],
        [x1, y1 + r1],
        [x0, y0 + r0]
      ];
      part(() => {
        poly(quad, (x, y) => {
          const u = clamp((x - x0) / Math.max(1, x1 - x0), 0, 1);
          const cy = y0 + (y1 - y0) * u;
          const rr = r0 + (r1 - r0) * u;
          const v = (y - cy) / Math.max(1, rr); // -1 top, +1 bottom
          // Cylindrical cloth fold wave
          const crease = Math.sin(u * Math.PI * 2 + i * 0.7) * 0.08;
          if (isRed) {
            // Bold classic woodcut mid-dark stripe with engraved diagonal lines & crisp lit top edge
            let d = 0.56 + v * 0.24 + crease;
            if (v < -0.58) d = 0.28 + (v + 0.58) * 0.3;
            else if (((x - y + 400) % 4) === 0) d += 0.22;
            return dither(clamp(d, 0.14, 0.92), x, y);
          } else {
            // Crisp clean white band with gentle underside curve shadow
            let d = 0.03 + Math.max(0, v - 0.15) * 0.34 + crease * 0.5;
            if (v > 0.72) d += 0.22;
            return dither(clamp(d, 0.0, 0.65), x, y);
          }
        });
        // Soft curved rib seam line between cloth segments
        seg(x0, y0 - r0 + 1, x0, y0 + r0 - 1, K, 1);
        // Sunlit upper silhouette highlight along cloth crest
        seg(x0 + 1, y0 - r0 + 2, x1 - 1, y1 - r1 + 2, W, isRed ? 1 : 2);
      }, K, 2);
    }

    // Hollow dark interior ellipse at the trailing right tip nozzle
    const [tx, ty, tr] = segData[segCount];
    part(() => {
      oval(tx, ty, 3.6, Math.max(5, tr), (x, y) => {
        return dither(0.84, x, y);
      });
    }, K, 2);

    // Subtle dashed engraved wind-gust wisps flowing past the fluttering cone
    const wShift1 = (f * 2.6) % 36;
    const wShift2 = (f * 2.6 + 18) % 36;
    for (let k = 0; k < 3; k++) {
      px(118 - wShift1 * 0.65 - k * 5, 22, K);
      px(119 - wShift1 * 0.65 - k * 5, 22, K);
      px(126 - wShift2 * 0.65 - k * 5, 88, K);
      px(127 - wShift2 * 0.65 - k * 5, 88, K);
    }
    seg(108 - wShift1 * 0.45, 25, 118 - wShift1 * 0.45, 25, K, 1);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airport_windsock_pole_mono;
},
function(){
const kite_reel_spool_play_mono = (() => {
  // 糸を巻き取る木製凧糸巻き 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    const s = N;
    for (let y = y0; y <= y1; y++) {
      const row = y * s;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - s] || temp[i + s] ||
            (t > 1 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * s] || temp[i + 2 * s] ||
                       temp[i - s - 1] || temp[i - s + 1] || temp[i + s - 1] || temp[i + s + 1]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + (i / 6) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.94]);
    }
    return pts;
  }

  function woodFill(cx, cy, light) {
    return (x, y) => {
      const grain = Math.sin((y - cy) * 0.45 + Math.sin((x - cx) * 0.08) * 1.4);
      const u = (x - cx) / 48, v = (y - cy) / 48;
      let d = light + u * 0.14 + v * 0.18;
      if (grain > 0.68) d += 0.2;
      return dither(clamp(d, 0.08, 0.78), x, y);
    };
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const rot = ph; // smooth full 360-degree rotation per 48 frames (hex repeats every 60deg)
    const backX = 96, backY = 54;
    const frontX = 62, frontY = 90;
    const outerR = 45;
    const innerR = 30;
    const hexBack = hexPts(backX, backY, outerR * 0.88, rot);
    const hexFront = hexPts(frontX, frontY, outerR, rot);

    // 1. Rear hexagonal wooden cheek plate (darker woodcut depth tone)
    part(() => {
      poly(hexBack, woodFill(backX, backY, 0.36));
      // Sunlit edge
      seg(hexBack[3][0], hexBack[3][1], hexBack[4][0], hexBack[4][1], W, 2);
      seg(hexBack[4][0], hexBack[4][1], hexBack[5][0], hexBack[5][1], W, 2);
    }, K, 3);

    // 2. Plump thick drum of tightly wound red kite string connecting rear & front hubs
    part(() => {
      const sPts = [
        [frontX - 24, frontY - 18],
        [backX - 22, backY - 18],
        [backX + 20, backY + 14],
        [frontX + 24, frontY + 18]
      ];
      poly(sPts, (x, y) => {
        // Curved parallel wound thread engraving grooves!
        const along = ((x - frontX) + (frontY - y)) * 0.5;
        const wrap = Math.abs((along * 0.65 - (f % 8) * 0.12) % 3);
        const shade = 0.32 + ((y - backY) / 70) * 0.32;
        if (wrap < 0.8) return K;
        return dither(clamp(shade, 0.18, 0.86), x, y);
      });
      // Connecting wooden dowels peeking at rim edges
      for (let i = 0; i < 6; i++) {
        const a = rot + (i / 6) * Math.PI * 2;
        if (Math.sin(a - Math.PI * 0.75) < 0.4) {
          seg(
            frontX + Math.cos(a) * (outerR - 6),
            frontY + Math.sin(a) * (outerR - 6) * 0.94,
            backX + Math.cos(a) * (outerR * 0.88 - 6),
            backY + Math.sin(a) * (outerR * 0.88 - 6) * 0.94,
            dither(0.32, Math.round(frontX), Math.round(frontY)),
            6
          );
        }
      }
      // Glossy top thread highlight band
      seg(frontX - 18, frontY - 15, backX - 18, backY - 14, W, 2);
    }, K, 2);

    // 3. Taut crimson kite string stretching cleanly up-right off the top drum!
    const pull = Math.sin(ph * 4) * 1.4;
    part(() => {
      seg(backX + 10, backY - 22, 138, 19 + pull, (x, y) => ((x + y) % 5 === 0 ? W : K), 3);
    }, K, 1);

    // 4. Front hexagonal wooden reel plate with engraved red starburst spokes
    part(() => {
      poly(hexFront, woodFill(frontX, frontY, 0.18));
      // Sunlit outer bevel on upper-left edges
      for (let i = 0; i < 6; i++) {
        const p1 = hexFront[i], p2 = hexFront[(i + 1) % 6];
        const midY = (p1[1] + p2[1]) * 0.5;
        if (midY < frontY) seg(p1[0], p1[1], p2[0], p2[1], W, 2);
      }
      // Inner recessed drum showing wound red kite string pattern radiating from axle!
      oval(frontX, frontY, innerR, innerR * 0.94, (x, y) => {
        const dx = x - frontX, dy = y - frontY;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx) - rot;
        const spoke = Math.cos(ang * 6);
        if (r < 9) return W;
        // 6 bold dark-hatched string wedges separated by crisp pale wood spoke slats!
        if (spoke > 0.35) {
          const grain = (Math.round(r) % 4 === 0);
          return grain ? W : dither(0.22, x, y);
        }
        const wind = Math.abs((r * 0.7) % 3);
        return wind < 0.75 ? K : dither(0.56 + (dx + dy) * 0.005, x, y);
      });
      // Outer crisp ring around inner cutout
      for (let i = 0; i < 6; i++) {
        const a = rot + (i / 6) * Math.PI * 2;
        const px1 = frontX + Math.cos(a) * 11;
        const py1 = frontY + Math.sin(a) * 11 * 0.94;
        const px2 = frontX + Math.cos(a) * innerR;
        const py2 = frontY + Math.sin(a) * innerR * 0.94;
        seg(px1, py1, px2, py2, K, 2);
      }
      // Central brass axle boss & cap screw
      oval(frontX, frontY, 10, 9.5, (x, y) => {
        const u = (x - frontX) / 10, v = (y - frontY) / 9.5;
        const lit = clamp(-0.5 * u - 0.55 * v + 0.65, 0, 1);
        return dither(0.58 - lit * 0.56, x, y);
      });
      oval(frontX - 3, frontY - 3, 2.2, 2.2, W);
    }, K, 3);

    // 5. Rotating wooden crank handle knob orbiting front face
    const ha = rot + 0.55;
    const kx = frontX + Math.cos(ha) * 31;
    const ky = frontY + Math.sin(ha) * 29;
    part(() => {
      oval(kx + 4, ky + 3, 7, 7, (x, y) => dither(0.72, x, y));
      oval(kx, ky, 7.5, 7.5, (x, y) => {
        const u = (x - kx) / 7.5, v = (y - ky) / 7.5;
        const lit = clamp(-0.5 * u - 0.55 * v + 0.65, 0, 1);
        return dither(0.62 - lit * 0.6, x, y);
      });
      oval(kx - 2.5, ky - 2.5, 2.2, 2.2, W);
    }, K, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kite_reel_spool_play_mono;
},
function(){
const fig_milk_smoothie_jar_mono = (() => {
  // 果肉がマーブルのイチジクミルク 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, i - (w - 1 - r), 0);
        const dy = Math.max(r - j, j - (h - 1 - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.4) px(x + i, y + j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const wave = Math.sin(ph * 2) * 3.0;
    const cx = 78;

    // 1. Striped drinking straw leaning right out of jar top
    part(() => {
      seg(82, 66, 118, 17, (x, y) => {
        const stripe = Math.floor((x - y + 200) / 8) % 2;
        return stripe === 0 ? dither(0.54, x, y) : W;
      }, 10);
      // Straw highlight spine
      seg(80, 65, 115, 16, W, 2);
      // Hollow oval tip
      oval(118, 17, 4.5, 2.5, K);
    }, K, 2);

    // 2. Wide-mouth glass jar body with swirling milk & dark marbled fig puree!
    part(() => {
      rrect(40, 44, 76, 94, 18, (x, y) => {
        const u = (x - 40) / 76;
        const v = (y - 44) / 94;
        // Clear glass headroom near top rim
        if (v < 0.14) {
          return (u < 0.16 || u > 0.86) ? dither(0.28, x, y) : W;
        }
        // Thick glass refraction base cushion at bottom
        if (v > 0.88) {
          return (u < 0.25 || u > 0.78) ? dither(0.5, x, y) : dither(0.18, x, y);
        }
        // Swirled milk + dark crimson-purple fig marble boundary!
        const surfY = 58 + Math.sin(u * Math.PI * 2 + ph * 2) * 2.4;
        if (y < surfY) return W;
        const swirl =
          Math.sin(u * Math.PI * 1.9 + 0.5 + Math.sin(ph) * 0.3) * 15 +
          Math.sin(u * Math.PI * 3.8 + v * 2.8) * 5;
        const boundary = 94 + swirl + wave * 0.5;
        const ribbon = Math.abs(y - (80 - u * 12 + Math.sin(u * Math.PI * 2 + ph) * 6)) < 4.5 && u > 0.12 && u < 0.88;
        const isFig = y > boundary || ribbon;
        if (isFig) {
          // Rich dark fig puree rendered in engraved cross-hatch with crisp pale seeds!
          const seed = hash2(Math.floor(x / 6), Math.floor(y / 6));
          if (seed > 0.87 && u > 0.16 && u < 0.84 && y > boundary + 4) return W;
          const hatch = ((x + y) % 3 === 0) || ((x - y + 400) % 4 === 0);
          return hatch ? K : dither(0.74 + (v - 0.4) * 0.22, x, y);
        }
        // Creamy pale milk top layer with delicate curved shading near right glass wall
        return dither(0.03 + Math.max(0, u - 0.68) * 0.42, x, y);
      });

      // Crisp curved milk meniscus ellipse
      const waveOff = wave * 0.4;
      oval(cx, 57 + waveOff, 34, 6, (x, y) => {
        return y < 56 + waveOff ? dither(0.18, x, y) : W;
      });
      // Vertical glass highlight ribbons on left & subtle bounce light on right
      seg(48, 54, 48, 122, W, 4);
      seg(55, 58, 55, 114, W, 2);
      seg(108, 60, 108, 120, W, 2);
      // Lower rim highlight curve
      seg(56, 131, 98, 131, W, 2);
    }, K, 3);

    // 3. Screw-thread wide glass Mason jar neck rim
    part(() => {
      rrect(44, 34, 68, 16, 6, (x, y) => {
        if (y === 39 || y === 44) return K;
        return dither(0.12 + (x - 44) * 0.005, x, y);
      });
      seg(50, 36, 102, 36, W, 2);
      seg(50, 42, 102, 42, W, 2);
    }, K, 2);

    // 4. Sliced halved fig garnish perched on top-left jar rim!
    const fx = 42, fy = 40;
    part(() => {
      oval(fx, fy, 17, 17, (x, y) => {
        const dx = x - fx, dy = y - fy;
        const r = Math.hypot(dx, dy);
        // Dark outer fig skin
        if (r > 13.5) return dither(0.84, x, y);
        // Bright creamy inner rind ring
        if (r > 10) return W;
        // Rich stippled dark fig seed cavity with white pips radiating from center!
        const ang = Math.atan2(dy, dx);
        const seedRing = (Math.abs(r - 5.5) < 1.3 && Math.sin(ang * 9) > 0.35);
        if (seedRing || r < 2.2) return W;
        return dither(0.72, x, y);
      });
      oval(fx - 5, fy - 6, 3.0, 1.8, W);
    }, K, 3);

    // 5. Shimmering sparkles on glossy fig layer & rim
    const g1 = Math.max(0, Math.sin(ph * 2));
    const g2 = Math.max(0, Math.sin(ph * 2 + 2.8));
    sparkle(96, 98 + Math.round(wave * 0.4), Math.round(2 + g1 * 5));
    sparkle(58, 72, Math.round(1 + g2 * 4));
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fig_milk_smoothie_jar_mono;
},
function(){
const lotus_pond_morning_mist_mono = (() => {
  // 朝霧の蓮池に咲く桃色の大輪 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, i - (w - 1 - r), 0);
        const dy = Math.max(r - j, j - (h - 1 - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.4) px(x + i, y + j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  function lilyPad(cx, cy, rx, ry, notchAng, shade) {
    part(() => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const a = notchAng + 0.25 + t * (Math.PI * 2 - 0.5);
        const wave = 1 + Math.sin(t * Math.PI * 10) * 0.03;
        pts.push([cx + Math.cos(a) * rx * wave, cy + Math.sin(a) * ry * wave]);
      }
      pts.push([cx, cy]);
      poly(pts, (x, y) => {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const vein = Math.abs(Math.sin(a * 5)) < 0.08 && r > 0.14;
        if (vein) return W;
        return dither(clamp(shade + r * 0.18 + (dx + dy) * 0.08, 0.18, 0.78), x, y);
      });
      // Soft top rim highlight
      seg(cx - rx * 0.65, cy - ry * 0.5, cx + rx * 0.3, cy - ry * 0.75, W, 1);
    }, K, 2);
  }

  function lotusBloom(cx, cy, r, petals) {
    // Back outer petals
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 + 0.2;
      const px0 = cx + Math.cos(a) * r * 0.62;
      const py0 = cy + Math.sin(a) * r * 0.54;
      part(() => {
        oval(px0, py0, r * 0.42, r * 0.24, (x, y) => {
          const d = Math.hypot(x - cx, y - cy) / r;
          return dither(clamp(0.18 - (d - 0.4) * 0.15, 0.02, 0.34), x, y);
        }, a);
      }, K, 1);
    }
    // Front inner luminous petals
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 + 0.58;
      const px0 = cx + Math.cos(a) * r * 0.44;
      const py0 = cy + Math.sin(a) * r * 0.38;
      part(() => {
        oval(px0, py0, r * 0.32, r * 0.2, W, a);
      }, K, 1);
    }
    // Golden-stippled center pod
    part(() => {
      oval(cx, cy, r * 0.26, r * 0.22, (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / (r * 0.26);
        return dither(0.12 + d * 0.38, x, y);
      });
      px(cx - 2, cy - 1, K); px(cx + 2, cy, K); px(cx, cy + 2, K);
    }, K, 1);
  }

  // Build static pond scene inside rounded square frame once for super speed!
  const pondBuf = new Uint32Array(N * N);
  const clipMask = new Uint8Array(N * N);
  {
    main.fill(0);
    // Deep calm water base inside rounded square emblem (18..138 -> 121px = 78%)
    rrect(18, 18, 120, 120, 22, (x, y) => {
      clipMask[y * N + x] = 1;
      // Quiet deep water with crisp horizontal wave engraving lines
      const rip = Math.sin(y * 0.52 + Math.sin(x * 0.12) * 1.4);
      if (rip > 0.72) return W;
      return dither(0.72 + (y - 18) * 0.0014, x, y);
    });
    // Dense layered overlapping lily pads
    lilyPad(46, 52, 26, 22, 0.8, 0.38);
    lilyPad(96, 44, 24, 20, -2.1, 0.46);
    lilyPad(112, 82, 26, 22, 2.3, 0.36);
    lilyPad(44, 108, 28, 22, -0.7, 0.42);
    lilyPad(78, 86, 29, 25, 1.4, 0.34);
    lilyPad(84, 118, 24, 18, -1.8, 0.48);

    // Three radiant lotus blooms!
    lotusBloom(68, 72, 22, 8);
    lotusBloom(108, 48, 14, 7);
    lotusBloom(108, 110, 15, 7);

    // Mask strictly inside rounded square emblem + crisp 3px engraved frame border
    for (let y = 14; y <= 142; y++) {
      for (let x = 14; x <= 142; x++) {
        if (!clipMask[y * N + x]) main[y * N + x] = 0;
      }
    }
    pondBuf.set(main);
  }

  // Precompute frame outline pixels
  const frameBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    rrect(18, 18, 120, 120, 22, K);
    rrect(21, 21, 114, 114, 19, 0);
    // Keep inner clear and mark border
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const dx = Math.max(22 - (x - 18), (x - 18) - 97, 0);
        const dy = Math.max(22 - (y - 18), (y - 18) - 97, 0);
        const d = Math.hypot(dx, dy);
        const inOuter = x >= 18 && x < 138 && y >= 18 && y < 138 && d <= 22.4;
        const inInner = x >= 21 && x < 135 && y >= 21 && y < 135 && Math.hypot(Math.max(19 - (x - 21), (x - 21) - 94, 0), Math.max(19 - (y - 21), (y - 21) - 94, 0)) <= 19.4;
        if (inOuter && !inInner) frameBuf[y * N + x] = K;
      }
    }
  }

  function render(f) {
    main.set(pondBuf);
    const ph = (f / 48) * Math.PI * 2;
    const drift1 = Math.sin(ph) * 16;
    const drift2 = Math.cos(ph) * 18;

    // Drifting crisp 1-bit stippled morning mist wisps gliding slowly over the pond
    const wisps = [
      [54 + drift1, 38, 32, 6.5],
      [96 - drift2, 92, 34, 7.0],
      [58 + drift2 * 0.7, 124, 28, 5.5]
    ];
    for (const [wx, wy, wrx, wry] of wisps) {
      for (let y = Math.floor(wy - wry); y <= Math.ceil(wy + wry); y++) {
        for (let x = Math.floor(wx - wrx); x <= Math.ceil(wx + wrx); x++) {
          const idx = y * N + x;
          if (x < 21 || y < 21 || x >= 135 || y >= 135 || !clipMask[idx]) continue;
          const u = (x - wx) / wrx, v = (y - wy) / wry;
          const m = 1 - (u * u + v * v);
          if (m > 0 && bayer(x, y) < m * 0.72) main[idx] = W;
        }
      }
    }

    // Re-apply clean rounded square emblem border so mist stays neatly framed & clip stray specks
    for (let i = 0; i < frameBuf.length; i++) {
      if (frameBuf[i]) main[i] = K;
      else if (!clipMask[i]) main[i] = 0;
    }

    // Twinkling dew droplets shining on the lily pads
    const g1 = Math.max(0, Math.sin(ph * 2));
    const g2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    const g3 = Math.max(0, Math.sin(ph * 2 + 4.2));
    sparkle(42, 54, Math.round(1 + g1 * 5));
    sparkle(114, 82, Math.round(1 + g2 * 5));
    sparkle(48, 108, Math.round(1 + g3 * 4));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lotus_pond_morning_mist_mono;
}
]);
