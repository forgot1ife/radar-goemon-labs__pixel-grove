window.pixelBatch("7261-mono",[
function(){
const folder_color_tab_clip_mono = (() => {
  // 見出し色分けの矢印クリップ束　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - (w - 1) * 0.5), Math.round(y - (w - 1) * 0.5), w, w, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, c);
      }
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(r * 0.35));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  // Four distinctive 1-bit engraved patterns distinguishing the 4 color tabs
  const CLIPS = [
    { cx: 34, mode: 0 }, // Red: bold diagonal dark engraving
    { cx: 63, mode: 1 }, // Yellow: crisp bright white + light stipple
    { cx: 92, mode: 2 }, // Green: classic mid-tone Bayer weave
    { cx: 121, mode: 3 } // Blue: deep cross-hatched dark metallic enamel
  ];

  function tabTone(mode, x, y, dx, dy) {
    if (mode === 0) {
      if (dx <= -4) return bayer(x, y) < 0.2 ? K : W;
      const band = ((x + y) % 5 + 5) % 5;
      if (dx >= 4 || dy > 32) return band < 3 ? K : W;
      return band < 2 ? K : (bayer(x, y) < 0.42 ? K : W);
    }
    if (mode === 1) {
      if (dx <= -2) return W;
      if (dx >= 5 || dy > 34) return bayer(x, y) < 0.32 ? K : W;
      return bayer(x, y) < 0.14 ? K : W;
    }
    if (mode === 2) {
      if (dx <= -4) return bayer(x, y) < 0.12 ? K : W;
      const d = 0.44 + (dx > 2 ? 0.18 : 0) + (dy > 30 ? 0.16 : 0);
      return bayer(x, y) < d ? K : W;
    }
    // mode === 3 (deep blue)
    if (dx <= -4 && dy < 24) return bayer(x, y) < 0.25 ? K : W;
    const h1 = ((x + y) % 4 + 4) % 4 === 0;
    const h2 = ((x - y) % 4 + 4) % 4 === 0;
    if (dx >= 4 || dy > 32) return (h1 || h2 || bayer(x, y) < 0.72) ? K : W;
    return (h1 || h2 || bayer(x, y) < 0.56) ? K : W;
  }

  // Static kraft folder sleeve + stacked white index cards
  function buildBase() {
    main.fill(0);
    // Kraft folder backing
    part(() => {
      rect(15, 84, 126, 46, (x, y) => {
        if (y < 88) return W;
        if (y >= 123) return bayer(x, y) < 0.78 ? K : W;
        const grain = ((y % 4 === 0) && hash2(x >> 2, y) > 0.35) || hash2(x, y) > 0.88;
        const dens = y > 116 ? 0.56 : 0.34;
        return (grain || bayer(x, y) < dens) ? K : W;
      });
      // Bevel fold ridge near bottom
      seg(19, 118, 136, 118, W, 2);
      seg(19, 120, 136, 120, K, 1);
      // Engraved brass corner rivets
      for (const rx of [22, 130]) {
        rect(rx, 117, 6, 6, K);
        rect(rx + 1, 118, 4, 4, W);
        px(rx + 4, 121, K);
        px(rx + 3, 121, K);
        px(rx + 4, 120, K);
      }
      // Subtle vertical shadow edge on right of folder
      rect(137, 87, 4, 41, (x, y) => bayer(x, y) < 0.72 ? K : W);
    }, K, 3);

    // Stepped crisp white index card sheets tucked inside sleeve
    part(() => {
      rect(20, 72, 116, 41, (x, y) => {
        if (y < 76) return W;
        if (y >= 109) return bayer(x, y) < 0.42 ? K : W;
        if (y >= 105) return bayer(x, y) < 0.16 ? K : W;
        if (x > 130) return bayer(x, y) < 0.22 ? K : W;
        return W;
      });
      // Slight stacked paper leaf hint on upper edge
      seg(21, 75, 134, 75, K, 1);
      seg(21, 76, 134, 76, W, 1);
      // Horizontal crisp index ruling lines
      for (const ly of [83, 91, 99]) {
        for (let x = 24; x <= 131; x += 2) px(x, ly, K);
      }
      // Vertical fold divider ticks separating each tab lane
      for (const dx of [48, 77, 106]) {
        for (let y = 76; y <= 106; y += 3) {
          px(dx, y, K);
          px(dx, y + 1, K);
        }
      }
      // Matching engraved index swatch dots printed under each clip lane
      for (const cl of CLIPS) {
        rect(cl.cx - 8, 95, 16, 7, K);
        rect(cl.cx - 7, 96, 14, 5, (x, y) => tabTone(cl.mode, x, y, x - cl.cx, 18));
        seg(cl.cx - 6, 96, cl.cx + 2, 96, W, 1);
      }
    }, K, 2);

    bg.set(main);
  }

  function drawClip(info, hop, spark) {
    const cx = info.cx;
    const baseY = 102 - hop;

    // Shrinking crisp hatched cast shadow on paper strip during hop
    if (hop > 1) {
      const sh = Math.max(4, 12 - Math.floor(hop * 0.4));
      for (let y = 104; y <= 108; y++) {
        for (let x = cx - sh; x <= cx + sh; x++) {
          if (bayer(x, y) < 0.72) main[y * N + x] = K;
        }
      }
    }

    // Back spring-wire silver clasp legs gripping card edge
    part(() => {
      rect(cx - 8, baseY - 28, 5, 31, (x, y) => x === cx - 7 ? W : (x >= cx - 4 ? K : (bayer(x, y) < 0.25 ? K : W)));
      rect(cx + 3, baseY - 28, 5, 31, (x, y) => x === cx + 4 ? W : (x >= cx + 6 ? K : (bayer(x, y) < 0.42 ? K : W)));
      rect(cx - 9, baseY - 3, 18, 6, (x, y) => {
        if (y === baseY - 3) return W;
        if (y >= baseY + 1) return K;
        return bayer(x, y) < 0.35 ? K : W;
      });
    }, K, 2);

    // Arrow-shaped engraved metal tab head pointing sharply upward
    part(() => {
      const arrow = [
        [cx, baseY - 68],
        [cx + 14, baseY - 47],
        [cx + 8, baseY - 47],
        [cx + 8, baseY - 24],
        [cx - 8, baseY - 24],
        [cx - 8, baseY - 47],
        [cx - 14, baseY - 47]
      ];
      poly(arrow, (x, y) => tabTone(info.mode, x, y, x - cx, y - (baseY - 68)));
      // Crisp engraved white bevel highlight tracing left sunlit slopes
      seg(cx - 1, baseY - 65, cx - 11, baseY - 49, W, 2);
      seg(cx - 6, baseY - 46, cx - 6, baseY - 27, W, 2);
      // Heavy engraved shadow inner rim on right side
      seg(cx + 2, baseY - 63, cx + 11, baseY - 49, K, 2);
      seg(cx + 6, baseY - 46, cx + 6, baseY - 26, K, 2);
      // Recessed vertical metal emblem groove at neck
      rect(cx - 3, baseY - 41, 6, 12, K);
      rect(cx - 2, baseY - 40, 2, 10, W);
      rect(cx, baseY - 40, 2, 10, (x, y) => bayer(x, y) < 0.45 ? K : W);
      // Crisp bottom neck band
      seg(cx - 7, baseY - 26, cx + 7, baseY - 26, K, 2);
    }, K, 2);

    // Front steel clip prong notch holding card edge
    part(() => {
      rect(cx - 5, baseY - 7, 10, 12, (x, y) => {
        if (x <= cx - 2) return W;
        if (x >= cx + 3 || y >= baseY + 3) return K;
        return bayer(x, y) < 0.3 ? K : W;
      });
      seg(cx - 3, baseY - 5, cx - 3, baseY + 1, W, 1);
      px(cx + 1, baseY + 2, K);
    }, K, 2);

    if (spark >= 2) {
      star(cx + 11, baseY - 66, spark * 2);
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(bg);

    const segLen = 12;
    const active = Math.floor(f / segLen);
    const local = f % segLen;

    for (let i = 0; i < CLIPS.length; i++) {
      let hop = 0, spark = 0;
      if (i === active) {
        const t = local / segLen;
        hop = Math.round(Math.sin(t * Math.PI) * 16);
        if (local >= 3 && local <= 7) spark = [1, 2, 3, 2, 1][local - 3];
      }
      drawClip(CLIPS[i], hop, spark);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return folder_color_tab_clip_mono;
},
function(){
const pinecone_hedgehog_kin_mono = (() => {
  // 松ぼっくりの鱗を纏う森の小獣　12fps・48コマ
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

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, c);
      }
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawLeaf(bx, by, tx, ty, w) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    part(() => {
      const pts = [
        [bx, by],
        [bx + dx * 0.36 + nx * w, by + dy * 0.36 + ny * w],
        [bx + dx * 0.72 + nx * w * 0.65, by + dy * 0.72 + ny * w * 0.65],
        [tx, ty],
        [bx + dx * 0.72 - nx * w * 0.65, by + dy * 0.72 - ny * w * 0.65],
        [bx + dx * 0.36 - nx * w, by + dy * 0.36 - ny * w]
      ];
      poly(pts, (x, y) => {
        const u = ((x - bx) * dx + (y - by) * dy) / (len * len);
        const side = (x - bx) * nx + (y - by) * ny;
        // One sunlit clean half, one delicately hatched leaf half
        if (side > 0.8) {
          const vein = Math.abs((u * 14 - side * 0.6) % 3) < 0.7;
          return vein ? K : (bayer(x, y) < 0.28 ? K : W);
        }
        if (side < -0.6) return bayer(x, y) < 0.08 ? K : W;
        return W;
      });
      // Crisp white central leaf midrib & tiny engraved stem line
      seg(bx + dx * 0.14, by + dy * 0.14, tx - dx * 0.1, ty - dy * 0.1, K, 1);
      seg(bx + dx * 0.16 - nx * 1.2, by + dy * 0.16 - ny * 1.2, tx - dx * 0.18 - nx * 1.2, ty - dy * 0.18 - ny * 1.2, W, 1);
    }, K, 2);
  }

  const shellBuf = new Uint32Array(N * N);
  const feetBuf = new Uint32Array(N * N);

  function drawScale(cx, cy, rx, ry, shadeBias) {
    part(() => {
      const pts = [
        [cx - rx, cy - 3],
        [cx - rx + 2, cy + ry * 0.56],
        [cx, cy + ry],
        [cx + rx - 2, cy + ry * 0.56],
        [cx + rx, cy - 3],
        [cx, cy - ry * 0.48]
      ];
      poly(pts, (x, y) => {
        const t = (y - (cy - ry * 0.48)) / (ry * 1.48);
        const sx = (x - cx) / rx;
        // Deep woodcut scale recess near base fading cleanly to bright chiselled rim lip
        let dens = 0.74 - t * 0.62 + sx * 0.2 - shadeBias * 0.34;
        if (Math.abs((x - cx) % 4) === 0 && t < 0.65) dens += 0.16;
        return bayer(x, y) < dens ? K : W;
      });
      // Bright sunlit carved outer lip ridge framing each woody scale
      seg(cx - rx + 2, cy + Math.round(ry * 0.48), cx, cy + ry - 2, W, 2);
      seg(cx, cy + ry - 2, cx + rx - 3, cy + Math.round(ry * 0.46), W, 1);
      ell(cx, cy - 2, rx * 0.5, 2.0, K);
    }, K, 2);
  }

  const ROWS = [
    { y: 54, xs: [79, 98], rx: 12, ry: 10.5, b: 0.42 },
    { y: 66, xs: [66, 86, 107], rx: 13, ry: 11.5, b: 0.28 },
    { y: 81, xs: [57, 78, 99, 118], rx: 13.5, ry: 12, b: 0.12 },
    { y: 97, xs: [54, 75, 96, 116], rx: 13.8, ry: 12.2, b: -0.02 },
    { y: 114, xs: [64, 85, 106], rx: 13.2, ry: 11.2, b: -0.14 }
  ];

  // Cache static ground shadow + hind feet
  function buildFeet() {
    main.fill(0);
    for (let y = 132; y <= 137; y++) {
      for (let x = 35; x <= 116; x++) {
        const u = (x - 75) / 41, v = (y - 134.5) / 2.8;
        if (u * u + v * v <= 1 && bayer(x, y) < 0.55 - u * u * 0.3) main[y * N + x] = K;
      }
    }
    part(() => {
      ell(105, 129, 10.5, 6.5, (x, y, u, v) => v < 0.1 ? W : (bayer(x, y) < 0.65 ? K : W));
      seg(100, 130, 100, 134, K, 2);
      seg(107, 130, 107, 134, K, 2);
    }, K, 2);
    part(() => {
      ell(70, 129, 10.5, 6.5, (x, y, u, v) => v < 0.1 ? W : (bayer(x, y) < 0.58 ? K : W));
      seg(65, 130, 65, 134, K, 2);
      seg(72, 130, 72, 134, K, 2);
    }, K, 2);
    feetBuf.set(main);
  }

  // Cache static pinecone shell + overlapping carved scales + tail tuft (shifted vertically by bob!)
  function buildShell() {
    main.fill(0);
    part(() => {
      ell(89, 89, 40, 42, (x, y, u, v) => {
        const dens = 0.64 - (-0.45 * u - 0.55 * v) * 0.35;
        return bayer(x, y) < dens ? K : W;
      });
    }, K, 3);
    for (const row of ROWS) {
      for (const sx of row.xs) {
        drawScale(sx, row.y, row.rx, row.ry, row.b + (sx < 88 ? 0.2 : -0.18));
      }
    }
    part(() => {
      rect(121, 99, 7, 7, (x, y) => x < 124 && y < 103 ? W : K);
    }, K, 2);
    shellBuf.set(main);
  }

  buildFeet();
  buildShell();

  function blitShifted(src, dy) {
    if (dy === 0) {
      for (let i = 0; i < src.length; i++) if (src[i]) main[i] = src[i];
      return;
    }
    const yStart = dy < 0 ? 6 - dy : 6;
    const yEnd = dy < 0 ? N - 7 : N - 7 - dy;
    for (let y = yStart; y <= yEnd; y++) {
      const dstRow = (y + dy) * N;
      const srcRow = y * N;
      for (let x = 6; x <= N - 7; x++) {
        const v = src[srcRow + x];
        if (v) main[dstRow + x] = v;
      }
    }
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.6);
    const leafSway = Math.sin(ph);
    const leafSway2 = Math.sin(ph + 1.45);
    const blink = f === 22 || f === 23;
    let noseX = 0, noseY = 0;
    if (f === 7 || f === 10 || f === 31 || f === 34) noseY = -2;
    if (f === 8 || f === 32) noseX = -2;

    main.set(feetBuf);

    // Sprouting young leaves peeking from pinecone crest & flanks
    const sw1 = Math.round(leafSway * 5.5);
    const sw2 = Math.round(leafSway2 * 5.5);
    drawLeaf(82, 44 + bob, 60 + sw1, 18 + bob, 9.5);
    drawLeaf(91, 42 + bob, 114 + sw2, 16 + bob, 10.5);
    part(() => {
      seg(85, 52 + bob, 86, 40 + bob, W, 3);
      seg(88, 52 + bob, 88, 42 + bob, K, 1);
    }, K, 2);
    drawLeaf(116, 76 + bob, 139, 62 + bob + Math.round(leafSway * 4.5), 8.2);
    drawLeaf(54, 65 + bob, 29, 52 + bob - Math.round(leafSway2 * 4.5), 7.8);

    // Fast blit of cached carved pinecone shell & scales
    blitShifted(shellBuf, bob);

    // Soft peeking forest-sprite head & rounded snout facing left
    part(() => {
      ell(49, 105 + bob, 22, 19, (x, y, u, v) => {
        const l = -0.38 * u - 0.55 * v;
        if (l > 0.1) return W;
        if (l > -0.35) return bayer(x, y) < 0.2 ? K : W;
        return bayer(x, y) < 0.48 ? K : W;
      });
      // Rounded muzzle cone extending left
      ell(29 + noseX, 107 + bob + noseY, 12.5, 9.8, (x, y, u, v) => {
        if (v < 0.22) return W;
        return bayer(x, y) < (v > 0.55 ? 0.42 : 0.18) ? K : W;
      });
      // Glossy button nose tip
      ell(20 + noseX, 104 + bob + noseY, 5.2, 4.6, K);
      ell(18.5 + noseX, 102.5 + bob + noseY, 1.8, 1.4, W);

      // Cute manga cheek blush hatch ticks
      for (let i = 0; i < 3; i++) {
        seg(49 + i * 4, 111 + bob, 47 + i * 4, 115 + bob, K, 1);
      }

      // Expressive round black eye with bright catchlight / blink
      if (blink) {
        seg(37, 101 + bob, 45, 101 + bob, K, 3);
      } else {
        ell(41, 98 + bob, 4.5, 5.5, K);
        rect(38, 94 + bob, 3, 3, W);
        px(42, 101 + bob, W);
      }

      // Subtle smiling mouth crease
      seg(36, 112 + bob, 42, 113 + bob, K, 2);
      px(43, 112 + bob, K);
    }, K, 3);

    // Adorable peeking cream front paw reaching forward
    part(() => {
      ell(45, 124 + bob, 11.5, 7.5, (x, y, u, v) => {
        if (v < 0.15) return W;
        return bayer(x, y) < 0.42 ? K : W;
      });
      seg(38, 124 + bob, 38, 129 + bob, K, 2);
      seg(43, 125 + bob, 43, 130 + bob, K, 2);
      seg(48, 125 + bob, 48, 129 + bob, K, 2);
    }, K, 2);

    // Drifting forest pollen motes rising peacefully upward
    const m1t = f % 24;
    const m1y = 62 - m1t * 2;
    if (m1y >= 16 && m1y <= 62) {
      const m1x = Math.round(39 + Math.sin(f * 0.35) * 5);
      part(() => {
        rect(m1x - 1, m1y - 1, 3, 3, W);
      }, K, 1);
    }
    const m2t = (f + 12) % 24;
    const m2y = 66 - m2t * 2;
    if (m2y >= 16 && m2y <= 66) {
      const m2x = Math.round(123 + Math.cos(f * 0.3) * 5);
      part(() => {
        rect(m2x - 1, m2y - 1, 3, 3, W);
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pinecone_hedgehog_kin_mono;
},
function(){
const hot_lemon_black_tea_cup_mono = (() => {
  // 輪切りレモン入りのガラス紅茶杯　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static glass mug body & handle shell
  function buildCupBase() {
    main.fill(0);
    // Curved heatproof glass handle on the right
    part(() => {
      for (let a = -1.25; a <= 1.25; a += 0.03) {
        const hx = 109 + Math.cos(a) * 23;
        const hy = 94 + Math.sin(a) * 24;
        ell(hx, hy, 5.4, 5.4, (x, y, u, v) => {
          if (a < -0.25 && v < 0.2) return W;
          if (a > 0.45 && v > 0.1) return bayer(x, y) < 0.58 ? K : W;
          return bayer(x, y) < 0.18 ? K : W;
        });
      }
      // Crisp bright specular arc along outer handle curve
      for (let a = -0.95; a <= 0.35; a += 0.05) {
        const hx = 109 + Math.cos(a) * 25.2;
        const hy = 94 + Math.sin(a) * 26.2;
        ell(hx, hy, 1.3, 1.3, W);
      }
      // Engraved dark underside contour stroke on handle
      for (let a = -0.8; a <= 1.1; a += 0.05) {
        px(109 + Math.cos(a) * 19.2, 94 + Math.sin(a) * 20.2, K);
      }
    }, K, 3);

    // Clear heatproof glass mug silhouette
    part(() => {
      for (let y = 59; y <= 135; y++) {
        const t = (y - 59) / 76;
        const hw = Math.round(43 - t * t * 9.0);
        for (let x = 70 - hw; x <= 70 + hw; x++) {
          const edge = Math.abs(x - 70) >= hw - 5;
          if (y >= 125) {
            if (y <= 128) px(x, y, W);
            else if (y <= 131) px(x, y, bayer(x, y) < 0.28 ? K : W);
            else px(x, y, bayer(x, y) < 0.65 ? K : W);
          } else if (edge) {
            px(x, y, x < 70 ? W : (bayer(x, y) < 0.32 ? K : W));
          } else {
            px(x, y, bayer(x, y) < (t < 0.28 ? 0.08 : 0.18) ? K : W);
          }
        }
      }
      // Top opening glass rim ellipse
      ell(70, 59, 43, 12.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.72) return bayer(x, y) < (v < 0 ? 0.36 : 0.18) ? K : W;
        return v < 0 ? W : (bayer(x, y) < 0.22 ? K : W);
      });
      // Thin inner glass wall outline on rim
      for (let a = 0; a < Math.PI * 2; a += 0.04) {
        const rx = 70 + Math.cos(a) * 36.8;
        const ry = 59 + Math.sin(a) * 9.4;
        px(rx, ry, K);
      }
    }, K, 3);

    bg.set(main);
  }

  function drawSteam(baseX, baseY, h, f, phase) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const cyc = (h - k - Math.floor(f * 0.85) + 128) % 28;
        if (cyc >= 18) continue;
        const sx = baseX + Math.sin(k * 0.2 - f * Math.PI / 12 + phase) * 5.2;
        const sy = baseY - k;
        const w = cyc < 5 || cyc > 13 ? 1.5 : 2.8;
        ell(sx, sy, w, 1.3, W);
      }
    }, K, 1);
  }

  buildCupBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const wave = Math.sin(ph);
    const wave2 = Math.cos(ph * 2);

    main.set(bg);

    // Rich dark engraved black tea body seen through clear glass wall
    const topY = 76;
    for (let y = topY; y <= 123; y++) {
      const t = (y - 59) / 76;
      const hw = Math.round(37.5 - t * t * 8.5);
      for (let x = 70 - hw; x <= 70 + hw; x++) {
        const sway = Math.round(Math.sin((x - 32) * 0.12 + ph) * 1.4);
        if (y === topY && y + sway > topY) continue;
        const depth = (y - topY) / 47;
        const side = Math.abs(x - 70) / hw;
        // Deep dramatic ink at bottom, horizontal engraving ripples in mid tea!
        let dens = 0.42 + depth * 0.54 + (side > 0.72 ? 0.18 : 0);
        if ((y % 4 === 0) && depth < 0.72 && Math.sin(x * 0.16 + y * 0.25 + ph) > 0.1) dens -= 0.28;
        if (depth < 0.15 && x < 84) dens -= 0.18;
        main[y * N + x] = bayer(x, y) < dens ? K : W;
      }
    }

    // Floating round lemon wheel emerging above/across tea surface
    const lemBob = Math.round(wave * 1.8);
    const lcx = 70, lcy = 78 + lemBob;
    part(() => {
      ell(lcx, lcy - 2, 26, 11.5, (x, y, u, v) => {
        const d = u * u + v * v;
        // Outer hatched rind ring
        if (d > 0.78) return bayer(x, y) < (v < 0 ? 0.35 : 0.72) ? K : W;
        // Crisp bright white pith ring
        if (d > 0.63) return W;
        // 8 crisp citrus slice spokes
        const ang = Math.atan2(v, u);
        const spoke = Math.abs(((ang + Math.PI * 2) % (Math.PI / 4)) - Math.PI / 8);
        if (spoke > 0.34 || d < 0.08) return W;
        // Airy stippled citrus pulp wedges
        return bayer(x, y) < (v < 0 ? 0.18 : 0.34) ? K : W;
      });
      // Wet specular dot on lemon rim
      rect(lcx - 11, lcy - 8, 5, 3, W);
    }, K, 2);

    // Liquid tea surface rim rocking around floating lemon slice
    for (let y = 69; y <= 85; y++) {
      for (let x = 33; x <= 107; x++) {
        const u = (x - 70) / 37, v = (y - 76) / 9;
        if (u * u + v * v > 1) continue;
        const lu = (x - lcx) / 26.8, lv = (y - (lcy - 2)) / 12.2;
        if (lu * lu + lv * lv < 1.05) continue;
        const ripple = Math.sin(u * 4.5 + ph) * 0.25;
        let dens = v > 0.5 ? 0.12 : v < -0.2 ? 0.65 : 0.42;
        if (ripple > 0.14) dens -= 0.22;
        main[y * N + x] = bayer(x, y) < dens ? K : W;
      }
    }

    // Refracted glowing lemon crescent visible behind front glass tea wall
    for (let y = 87; y <= 97; y++) {
      const hw = Math.round(22 - (y - 87) * 2.1);
      for (let x = lcx - hw; x <= lcx + hw; x++) {
        if (y === 89 || y === 90) main[y * N + x] = W;
        else if (bayer(x, y) < 0.32) main[y * N + x] = W;
      }
    }

    // Signature white potion-bottle style curved glass highlights on front-left wall
    for (let y = 67; y <= 121; y++) {
      const t = (y - 59) / 76;
      const lx = Math.round(70 - (36 - t * t * 8.2));
      for (let dx = 1; dx <= 5; dx++) {
        if (dx <= 3 || (y > 75 && y < 112 && y % 2 === 0)) main[y * N + (lx + dx)] = W;
      }
      const rx = Math.round(70 + (36 - t * t * 8.2));
      if (y > 80 && y < 118 && y % 2 === 0) main[y * N + (rx - 2)] = W;
      if (y > 84 && y < 114 && y % 3 === 0) main[y * N + (rx - 3)] = W;
    }

    // Crisp thick bottom glass pedestal highlight bar
    seg(47, 126, 93, 126, W, 3);
    seg(45, 130, 95, 130, K, 1);

    // Front glass lip bright highlight curve
    for (let x = 30; x <= 110; x++) {
      const u = (x - 70) / 40.5;
      if (Math.abs(u) <= 1) {
        const ly = Math.round(59 + Math.sqrt(1 - u * u) * 11.4);
        main[ly * N + x] = W;
        main[(ly + 1) * N + x] = W;
        main[(ly + 2) * N + x] = K;
      }
    }

    // Silky rising white steam ribbons
    drawSteam(53, 52, 34, f, 0);
    drawSteam(72, 50, 39, f, 2.1);
    drawSteam(91, 52, 32, f, 4.0);

    // Traveling glass shimmer star along left wall
    if (f >= 10 && f <= 20) {
      const gy = Math.round(72 + (f - 10) * 3.4);
      const gx = Math.round(42 + wave2 * 1.2);
      const r = f >= 13 && f <= 17 ? 5 : 3;
      part(() => {
        for (let i = -r; i <= r; i++) {
          px(gx + i, gy, W);
          px(gx, gy + i, W);
        }
        rect(gx - 1, gy - 1, 3, 3, W);
      }, K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_lemon_black_tea_cup_mono;
},
function(){
const amethyst_rune_orbit_fx_mono = (() => {
  // 紫の結晶片が周回する守護軌道　12fps・48コマ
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

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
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
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, c);
      }
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(r * 0.34));
      for (let j = -k; j <= k; j++) {
        for (let i = -k; i <= k; i++) {
          if (Math.abs(i) + Math.abs(j) <= k + 1) px(cx + i, cy + j, W);
        }
      }
      // Crisp diagonal rays on big apex flash
      if (r >= 9) {
        const dr = Math.floor(r * 0.48);
        for (let d = 1; d <= dr; d++) {
          px(cx - d, cy - d, W); px(cx + d, cy - d, W);
          px(cx - d, cy + d, W); px(cx + d, cy + d, W);
        }
      }
    }, K, 2);
  }

  const CX = 78, CY = 80;
  const RX = 55, RY = 31;
  const TILT = -0.44;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);

  function orbitPt(a, rx = RX, ry = RY) {
    const ex = Math.cos(a) * rx;
    const ey = Math.sin(a) * ry;
    return [CX + ex * CT - ey * ST, CY + ex * ST + ey * CT];
  }

  function drawShard(cx, cy, size, front, flash) {
    const hw = Math.round(size * 0.72);
    const hh = Math.round(size * 1.18);
    part(() => {
      const pts = [
        [cx, cy - hh],
        [cx + hw, cy],
        [cx, cy + hh],
        [cx - hw, cy]
      ];
      poly(pts, (x, y) => {
        if (flash >= 0.65) return W;
        const dx = x - cx, dy = y - cy;
        // 4 razor-sharp engraved crystal facets!
        if (dx <= 0 && dy <= 0) return W;
        if (dx > 0 && dy <= 0) return bayer(x, y) < (front ? 0.25 : 0.45) ? K : W;
        if (dx <= 0 && dy > 0) return bayer(x, y) < (front ? 0.56 : 0.68) ? K : W;
        return bayer(x, y) < (front ? 0.85 : 0.92) ? K : W;
      });
      // Crisp engraved vertical & horizontal facet bevel ridge lines
      for (let y = cy - hh + 2; y <= cy + hh - 2; y++) {
        px(cx, y, y < cy ? W : K);
      }
      for (let x = cx - hw + 2; x <= cx + hw - 2; x++) {
        px(x, cy, x < cx ? W : K);
      }
      // Sharp inner white diamond sparkle near center facet
      rect(cx - 1, cy - 3, 2, 3, W);
      px(cx, cy - hh + 2, W);
    }, K, 2);
  }

  function render(f) {
    const rot = (f / 48) * Math.PI * 2;

    // Back arc of tilted protective rune orbit ring
    part(() => {
      for (let i = 0; i < 240; i++) {
        const a = Math.PI + (i / 240) * Math.PI;
        const [x, y] = orbitPt(a);
        const dash = (i + f * 3) % 28;
        const c = dash < 8 ? W : (bayer(Math.round(x), Math.round(y)) < 0.72 ? K : W);
        px(x, y, c);
        px(x, y + 1, c);
      }
      // Dotted inner concentric ward ring (back arc)
      for (let i = 0; i < 72; i++) {
        const a = Math.PI + (i / 72) * Math.PI;
        if ((i + Math.floor(f / 2)) % 4 !== 0) continue;
        const [x, y] = orbitPt(a, RX - 13, RY - 8);
        rect(Math.round(x), Math.round(y), 2, 2, K);
      }
    }, K, 1);

    // Subtle pulsing central ward compass star anchor
    const coreR = Math.round(7 + Math.sin(rot * 2) * 2.5);
    star(CX, CY, coreR);
    // Tiny engraved inner ring framing core star
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + rot;
      if (i % 2 === 0) {
        const [ix, iy] = orbitPt(a, 16, 9);
        px(ix, iy, K);
      }
    }

    // Compute 6 diamond amethyst shards evenly spaced around the tilted ellipse
    const shards = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      const [x, y] = orbitPt(a);
      const apexNorm = Math.max(0, 1 - (y - (CY - 43)) / 21);
      const flash = apexNorm * apexNorm;
      shards.push({ x, y, a, flash });
    }

    // Back shards drawn behind front orbital ribbon
    shards.filter((s) => s.y < CY).sort((p, q) => p.y - q.y).forEach((s) => {
      // Crisp trailing sparkle specks behind shard
      for (const lag of [0.14, 0.25]) {
        const [tx, ty] = orbitPt(s.a - lag);
        part(() => rect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2, W), K, 1);
      }
      const sz = 10.6 + (s.y - CY) / 16 + (s.flash > 0.35 ? 2.2 : 0);
      drawShard(Math.round(s.x), Math.round(s.y), sz, false, s.flash);
      if (s.flash > 0.25) {
        star(Math.round(s.x), Math.round(s.y), Math.round(5 + s.flash * 12));
      }
    });

    // Front half of tilted orbital ribbon (bold engraved band!)
    part(() => {
      for (let i = 0; i < 260; i++) {
        const a = (i / 260) * Math.PI;
        const [x, y] = orbitPt(a);
        const dash = (i + f * 4) % 24;
        const c = dash < 9 ? W : (dash < 15 ? (bayer(Math.round(x), Math.round(y)) < 0.4 ? K : W) : K);
        rect(Math.round(x), Math.round(y), 2, 2, c);
        if (Math.sin(a) > 0.25) px(x, y + 2, dash < 12 ? W : K);
      }
    }, K, 1);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI;
      if ((i + Math.floor(f / 2)) % 4 !== 0) continue;
      const [x, y] = orbitPt(a, RX - 13, RY - 8);
      part(() => rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, W), K, 1);
    }

    // Front shards crossing boldly in front of the ribbon
    shards.filter((s) => s.y >= CY).sort((p, q) => p.y - q.y).forEach((s) => {
      for (const lag of [0.13, 0.24, 0.34]) {
        const [tx, ty] = orbitPt(s.a - lag);
        part(() => rect(Math.round(tx) - 1, Math.round(ty) - 1, lag < 0.2 ? 3 : 2, lag < 0.2 ? 3 : 2, W), K, 1);
      }
      const sz = 12.6 + (s.y - CY) / 16;
      drawShard(Math.round(s.x), Math.round(s.y), sz, true, 0);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amethyst_rune_orbit_fx_mono;
},
function(){
const cliffside_white_village_mono = (() => {
  // 青い海を見下ろす白い段々街　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Rounded-corner woodcut landscape postcard frame (126x122 -> ~81% occupancy, >=15px margin!)
  const X0 = 15, Y0 = 17, X1 = 140, Y1 = 138;
  function inside(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = x < X0 + 9 ? (X0 + 9 - x) : x > X1 - 9 ? (x - (X1 - 9)) : 0;
    const dy = y < Y0 + 9 ? (Y0 + 9 - y) : y > Y1 - 9 ? (y - (Y1 - 9)) : 0;
    return dx * dx + dy * dy <= 90;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!inside(x, y) || !c) return;
    main[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w * 0.5), Math.round(y - w * 0.5), w, w, c);
    }
  }

  function cliffEdge(y) {
    return Math.round(64 + (y - 62) * 0.62 + Math.sin(y * 0.17) * 4.5);
  }

  function drawHouse(x, y, w, h, sideW) {
    // Crisp dark engraved outer house perimeter
    rect(x - 1, y - 3, w + sideW + 3, h + 4, K);
    // Blinding sunlit whitewashed front wall
    rect(x, y, w, h, W);
    // Cool shaded side wall (Bayer 4x4 woodcut mid-dark)
    rect(x + w, y, sideW, h, (pxx, pyy) => bayer(pxx, pyy) < 0.52 ? K : W);
    // Parapet roof overhang cap
    rect(x - 2, y - 2, w + sideW + 2, 4, W);
    rect(x + w, y - 2, sideW + 2, 2, (pxx, pyy) => bayer(pxx, pyy) < 0.35 ? K : W);
    seg(x - 2, y + 2, x + w + sideW - 1, y + 2, K, 1);
    seg(x + w, y, x + w, y + h, K, 1);

    // Crisp dark cobalt-blue recessed windows
    if (w >= 16) {
      rect(x + 4, y + 7, 5, 7, K);
      px(x + 5, y + 8, W);
      if (w >= 24) {
        rect(x + w - 9, y + 7, 5, 7, K);
        px(x + w - 8, y + 8, W);
      }
    } else if (w >= 10) {
      rect(x + 3, y + 6, 4, 5, K);
    }
    if (h >= 19 && w >= 18) {
      const dx = x + Math.floor(w * 0.5) - 3;
      rect(dx, y + h - 9, 6, 9, K);
      px(dx + 1, y + h - 8, W);
    }
    // Crisp base anchor shadow
    seg(x, y + h, x + w + sideW - 1, y + h, K, 2);
  }

  function buildStatic() {
    main.fill(0);

    // Engraved azure sky: fine airy horizontal lines lightening toward horizon (y: 17..68)
    for (let y = Y0; y <= 68; y++) {
      const t = (y - Y0) / 51;
      for (let x = X0; x <= X1; x++) {
        const line = t < 0.3 ? (y % 3 === 0) : t < 0.65 ? (y % 4 === 0 && (x & 1) === 0) : false;
        px(x, y, line ? K : W);
      }
    }

    // Deep Mediterranean sea base (y: 69..138)
    for (let y = 69; y <= Y1; y++) {
      const t = (y - 69) / 69;
      const dens = 0.84 - t * 0.28;
      for (let x = X0; x <= X1; x++) {
        const waveLine = (y % 4 === 0) && Math.sin(x * 0.14 + y) > 0.3;
        px(x, y, (!waveLine && bayer(x, y) < dens) ? K : W);
      }
    }
    // Gleaming horizon glint bar
    seg(X0, 69, X1, 69, W, 2);
    seg(X0, 71, X1, 71, K, 1);

    // Dramatic steep sandstone cliff cascading into sea
    for (let y = 62; y <= Y1; y++) {
      const edge = cliffEdge(y);
      for (let x = X0; x <= Math.min(X1, edge); x++) {
        const dist = edge - x;
        const h1 = ((x + y) % 6 + 6) % 6 === 0;
        const h2 = ((x - y * 2) % 7 + 7) % 7 === 0;
        const crack = hash2(x >> 2, y >> 2) > 0.82;
        if (dist <= 3) px(x, y, K);
        else if (dist <= 10 || h1 || crack) px(x, y, bayer(x, y) < 0.72 ? K : W);
        else px(x, y, (h2 || bayer(x, y) < 0.38) ? K : W);
      }
    }

    // Stacked whitewashed cliffside houses & iconic dark domed church
    drawHouse(43, 52, 18, 16, 7);
    drawHouse(18, 59, 28, 22, 9);
    // Iconic dark engraved blue dome crowning upper church
    for (let dy = -14; dy <= 0; dy++) {
      const hw = Math.round(Math.sqrt(Math.max(0, 196 - dy * dy)));
      for (let dx = -hw; dx <= hw; dx++) {
        const c = (dx < -4 && dy < -4) ? W : (Math.abs(dx) === hw || dx > 4 || bayer(32 + dx, 57 + dy) < 0.76) ? K : W;
        px(32 + dx, 57 + dy, c);
      }
    }
    // Crisp white specular arch rib on dome + bright cross atop
    seg(25, 52, 29, 46, W, 2);
    rect(31, 36, 3, 9, K);
    rect(28, 39, 9, 3, K);
    px(32, 37, W); px(32, 40, W);

    // Mid-tier & lower-tier white houses
    drawHouse(45, 70, 22, 20, 7);
    drawHouse(19, 81, 25, 22, 9);
    drawHouse(52, 92, 23, 20, 7);
    drawHouse(23, 105, 27, 22, 9);
    drawHouse(61, 112, 23, 20, 7);

    // Zigzagging stone staircases linking terraces (bold alternating risers!)
    const stairA = [[46, 70], [49, 73], [52, 76], [55, 79], [52, 82], [49, 85], [46, 88], [43, 91]];
    for (const [sx, sy] of stairA) {
      rect(sx - 1, sy - 1, 9, 4, K);
      rect(sx, sy, 7, 2, W);
    }
    const stairB = [[48, 95], [51, 98], [54, 101], [57, 104], [60, 107], [63, 110], [66, 113]];
    for (const [sx, sy] of stairB) {
      rect(sx - 1, sy - 1, 9, 4, K);
      rect(sx, sy, 7, 2, W);
    }
    const stairC = [[32, 127], [35, 130], [38, 133], [41, 136]];
    for (const [sx, sy] of stairC) {
      rect(sx - 1, sy - 1, 9, 4, K);
      rect(sx, sy, 7, 2, W);
    }

    // Little cypress olive tree silhouette beside middle house
    rect(18, 98, 5, 9, K);
    px(19, 99, W); px(20, 102, W);

    bg.set(main);
  }

  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(bg);

    // Drifting fluffy white cumulus clouds (clean ink undersides!)
    const clShift1 = Math.floor(f / 4);
    const clShift2 = Math.floor(f / 6);
    const clouds = [
      { x: ((64 + clShift1) % 96) + 18, y: 31, w: 28 },
      { x: ((22 + clShift2) % 96) + 18, y: 24, w: 22 }
    ];
    for (const cl of clouds) {
      rect(cl.x, cl.y, cl.w, 6, W);
      rect(cl.x + 5, cl.y - 4, cl.w - 10, 5, W);
      rect(cl.x + 9, cl.y - 6, cl.w - 18, 3, W);
      seg(cl.x + 1, cl.y + 6, cl.x + cl.w - 2, cl.y + 6, K, 1);
      for (let dx = 4; dx < cl.w - 4; dx += 4) px(cl.x + dx, cl.y + 5, K);
    }

    // Tiny white sailboat bobbing softly on horizon sea
    const boatY = 76 + Math.round(Math.sin((f / 48) * Math.PI * 2) * 1.4);
    const bx = 117;
    rect(bx - 1, boatY - 5, 4, 7, K);
    rect(bx, boatY - 4, 2, 5, W);
    px(bx + 2, boatY - 1, W);
    seg(bx - 4, boatY + 2, bx + 5, boatY + 2, K, 2);
    seg(bx - 3, boatY + 3, bx + 4, boatY + 3, W, 1);

    // Endless sparkling white sunlight glints dancing across the dark engraved sea!
    for (let i = 0; i < 42; i++) {
      const gx = 72 + ((i * 23 + 11) % 64);
      const gy = 73 + ((i * 17 + 7) % 61);
      if (gx <= cliffEdge(gy) + 6) continue;
      const ph = (f + i * 5) % 16;
      if (ph < 4) {
        rect(gx, gy, 2, 2, W);
        if (ph === 1 || ph === 2) {
          rect(gx - 2, gy, 2, 1, W);
          rect(gx + 2, gy, 2, 1, W);
        }
      }
    }
    // Rolling horizontal crisp wave crest dashes
    for (let row = 0; row < 6; row++) {
      const wy = 82 + row * 9;
      const off = (Math.floor(f / 3) + row * 7) % 18;
      for (let x = cliffEdge(wy) + 10 + off; x <= X1 - 5; x += 18) {
        rect(x, wy, 5, 1, W);
        rect(x + 1, wy + 1, 3, 1, K);
      }
    }

    // Pulsing white sea-foam splash kissing cliff foot
    for (let y = 104; y <= Y1; y++) {
      const edge = cliffEdge(y);
      const foam = (f + y * 2) % 12 < 6;
      px(edge + 1, y, W);
      px(edge + 2, y, foam ? W : K);
      if (foam && (y % 2 === 0)) {
        px(edge + 3, y, W);
        px(edge + 4, y, W);
      }
    }

    // Bougainvillea clusters gently stirring over terrace ledges
    const flSway = Math.round(Math.sin((f / 48) * Math.PI * 2 * 2) * 1.2);
    for (const [fx, fy] of [[41, 82], [44, 85], [40, 87], [68, 105], [71, 107], [73, 104]]) {
      rect(fx - 2 + flSway, fy - 2, 5, 5, K);
      px(fx - 1 + flSway, fy - 1, W);
      px(fx + 1 + flSway, fy + 1, W);
    }

    // Bold 3px rounded woodcut vignette frame
    for (let y = Y0 - 3; y <= Y1 + 3; y++) {
      for (let x = X0 - 3; x <= X1 + 3; x++) {
        if (inside(x, y)) continue;
        let hit = false;
        for (let dy = -3; dy <= 3 && !hit; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 10 && inside(x + dx, y + dy)) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[y * N + x] = K;
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cliffside_white_village_mono;
},
function(){
const magnetic_grapple_anchor_mono = (() => {
  // 四本爪が開く銀の投げ鉤錨　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(r * 0.35));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 2);
  }

  // Static braided rope coil, knot & forged eye-ring
  function buildTop() {
    main.fill(0);
    part(() => {
      // Coiled rope loop at top-left
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        const lx = 50 + Math.cos(a) * 13;
        const ly = 30 + Math.sin(a) * 7.2;
        const twist = Math.floor(a * 3.5) % 2;
        ell(lx, ly, 3.8, 3.6, (x, y) => twist ? W : (bayer(x, y) < 0.58 ? K : W));
      }
      // Lead braid arching down into ring knot
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const rx = 57 + t * 21;
        const ry = 30 + t * 12 - Math.sin(t * Math.PI) * 5.2;
        const braid = Math.floor(i / 3) % 3;
        ell(rx, ry, 4.4, 3.9, (x, y, u, v) => {
          if (braid === 0 && v < 0.2) return W;
          if (braid === 2) return bayer(x, y) < 0.72 ? K : W;
          return bayer(x, y) < 0.36 ? K : W;
        });
      }
    }, K, 2);

    // Wrapped rope knot gripping hanging ring
    part(() => {
      rect(71, 35, 14, 12, (x, y) => {
        if (y === 39 || y === 43) return K;
        if (x < 76) return W;
        return bayer(x, y) < 0.55 ? K : W;
      });
    }, K, 2);

    // Hollow forged steel hanging ring
    part(() => {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const ex = 78 + Math.cos(a) * 10.2;
        const ey = 53 + Math.sin(a) * 7.2;
        ell(ex, ey, 2.9, 2.9, (x, y) => Math.sin(a) < 0.1 ? W : (bayer(x, y) < 0.58 ? K : W));
      }
    }, K, 2);

    bg.set(main);
  }

  function drawCurvedClaw(dir, openT, isBack, sheenPos) {
    const xBase = 78 + dir * (isBack ? 5 : 9);
    const yBase = isBack ? 105 : 114;
    const outReach = isBack ? (9.5 + openT * 19.5) : (15 + openT * 30.5);
    const tipDrop = isBack ? (30 - openT * 4) : (35 - openT * 2);

    const p0x = xBase, p0y = yBase;
    const p1x = xBase + dir * outReach * 0.92;
    const p1y = yBase + 9 - openT * 3.5;
    const p2x = xBase + dir * outReach;
    const p2y = yBase - tipDrop;

    part(() => {
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const it = 1 - t;
        const cx = it * it * p0x + 2 * it * t * p1x + t * t * p2x;
        const cy = it * it * p0y + 2 * it * t * p1y + t * t * p2y;
        const r = (isBack ? 4.8 : 6.4) * (1 - t * 0.72);
        const flash = sheenPos > 0 && Math.abs((cx + cy * 0.65) - sheenPos) < 9;
        ell(cx, cy, r, r, (x, y, u, v) => {
          if (flash) return W;
          if (isBack) {
            if (v < -0.35 && u * dir < 0) return W;
            return (((x + y) % 4 === 0) || bayer(x, y) < 0.58) ? K : W;
          }
          if (t > 0.78 || v < -0.25 || u * dir < -0.22) return W;
          if (v > 0.42) return K;
          return bayer(x, y) < 0.34 ? K : W;
        });
      }
      // Sharp barbed tip hook angled cleanly inward
      const bx = p2x - dir * (isBack ? 5.2 : 7.8);
      const by = p2y + (isBack ? 6.2 : 8.6);
      seg(p2x, p2y, bx, by, isBack ? K : W, isBack ? 3 : 4);
      seg(p2x, p2y, bx, by, K, 1);
    }, K, 2);
  }

  buildTop();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const tShift = (f + 4) % 48;
    let openT = 0;
    if (tShift < 8) {
      openT = 1 - Math.pow(1 - tShift / 7, 3);
      if (tShift === 7) openT = 1.05;
    } else if (tShift < 28) {
      openT = 1;
    } else if (tShift < 36) {
      openT = Math.pow(1 - (tShift - 28) / 7, 2);
    } else {
      openT = 0;
    }
    const sheenPos = (tShift >= 11 && tShift <= 25) ? 62 + (tShift - 11) * 9.5 : -1;

    main.set(bg);

    // Back pair of depth-offset cross-hatched steel claws (#3 & #4)
    drawCurvedClaw(-1, openT, true, sheenPos);
    drawCurvedClaw(1, openT, true, sheenPos);

    // Central forged steel shaft + glowing magnetic band collar + bolted hinge
    part(() => {
      rect(71, 60, 14, 58, (x, y) => {
        if (x <= 75) return W;
        if (x >= 82) return K;
        return bayer(x, y) < 0.36 ? K : W;
      });
      seg(73, 62, 73, 112, W, 2);
      const magPulse = openT > 0.8 && (f % 6 < 3);
      rect(66, 78, 24, 13, K);
      rect(67, 79, 22, 11, (x, y) => {
        if (y === 80) return W;
        if (y >= 88) return K;
        if (y >= 82 && y <= 86) {
          if (magPulse) return ((x + f) % 4 === 0) ? K : W;
          return ((x - y) % 5 === 0) ? W : K;
        }
        return bayer(x, y) < 0.45 ? K : W;
      });

      // Heavy bolted hinge collar housing all 4 claws
      ell(78, 117, 13.5, 9.8, (x, y, u, v) => {
        if (v < -0.32 && u < 0.25) return W;
        if (u > 0.35 || v > 0.46) return K;
        return bayer(x, y) < 0.36 ? K : W;
      });
      // Twin bolt rivets
      ell(71, 115, 2.2, 2.2, W);
      ell(85, 115, 2.2, 2.2, W);
      // Bottom forged cap
      rect(73, 126, 10, 5, (x, y) => x < 77 ? W : (x > 80 || y === 130 ? K : W));
    }, K, 2);

    // Front wide pair of gleaming silver grappling claws (#1 & #2)
    drawCurvedClaw(-1, openT, false, sheenPos);
    drawCurvedClaw(1, openT, false, sheenPos);

    // Subtle crisp magnetic ripple arcs when claws snap wide open
    if (openT > 0.9 && (f % 8 < 5)) {
      for (const side of [-1, 1]) {
        const ax = 78 + side * 19;
        for (let dy = -6; dy <= 6; dy += 3) px(ax + side * (Math.abs(dy) === 6 ? -1 : 1), 84 + dy, K);
      }
    }

    if (tShift === 7 || tShift === 8) {
      star(78, 117, tShift === 8 ? 8 : 5);
    }
    if (tShift >= 16 && tShift <= 20) {
      const r = [3, 6, 8, 6, 3][tShift - 16];
      star(118, 88, r);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_grapple_anchor_mono;
},
function(){
const dried_lavender_wreath_mono = (() => {
  // 紫が香るドライラベンダーの輪　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WX = 78, WY = 68;
  const SPIKES = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const tilt = ((i % 3) - 1) * 0.14;
    const len = 17.5 + (i % 2) * 5.0;
    SPIKES.push({ a, tilt, len, rOff: ((i * 7) % 3) - 1 });
  }

  function buildWreath() {
    main.fill(0);

    // Hanging twine loop at top center
    part(() => {
      seg(WX - 7, 25, WX, 15, W, 3.2);
      seg(WX + 7, 25, WX, 15, (x, y) => bayer(x, y) < 0.48 ? K : W, 3.2);
      px(WX, 15, W);
    }, K, 2);

    // Woven twig & silver-sage stem base ring
    part(() => {
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const rMid = 38 + Math.sin(a * 5) * 1.9;
        const x = WX + Math.cos(a) * rMid;
        const y = WY + Math.sin(a) * rMid;
        const strand = i % 3;
        ell(x, y, 8.8, 8.8, (pxx, pyy) => {
          if (strand === 0) return bayer(pxx, pyy) < 0.46 ? K : W;
          if (strand === 1) return bayer(pxx, pyy) < 0.24 ? K : W;
          return (((pxx + pyy) % 4 === 0) || bayer(pxx, pyy) < 0.62) ? K : W;
        });
      }
      // Subtle top/bottom directional engraved highlights on ring
      for (let i = 0; i < 80; i++) {
        const a = (i / 80) * Math.PI * 2;
        const lx = WX + Math.cos(a) * (39 + Math.cos(a * 4) * 3.5);
        const ly = WY + Math.sin(a) * (39 + Math.cos(a * 4) * 3.5);
        if (Math.sin(a) < 0) ell(lx, ly, 1.5, 1.5, W);
        else ell(lx, ly, 1.6, 1.6, K);
      }
      // Outward silver-sage leaf sprigs tucked between lavender spikes
      for (let i = 0; i < 12; i++) {
        const a = ((i + 0.5) / 12) * Math.PI * 2;
        const x0 = WX + Math.cos(a) * 40;
        const y0 = WY + Math.sin(a) * 40;
        const x1 = WX + Math.cos(a + 0.24) * 53;
        const y1 = WY + Math.sin(a + 0.24) * 53;
        seg(x0, y0, x1, y1, i % 2 ? W : (x, y) => bayer(x, y) < 0.25 ? K : W, 3.6);
      }
    }, K, 2);

    // Richly layered dried lavender flower spikes fanning clockwise
    part(() => {
      for (let idx = 0; idx < SPIKES.length; idx++) {
        const sp = SPIKES[idx];
        const a0 = sp.a;
        const sx0 = WX + Math.cos(a0) * (33.5 + sp.rOff * 2.2);
        const sy0 = WY + Math.sin(a0) * (33.5 + sp.rOff * 2.2);
        const dirA = a0 + 1.15 + sp.tilt;
        const tipX = sx0 + Math.cos(dirA) * sp.len;
        const tipY = sy0 + Math.sin(dirA) * sp.len;
        // Slender bright sage stem
        seg(sx0, sy0, (sx0 + tipX) * 0.5, (sy0 + tipY) * 0.5, W, 2.2);
        // Tiered dark engraved teardrop floret buds
        for (let b = 0; b <= 3; b++) {
          const u = 0.2 + b * 0.25;
          const bx = sx0 + (tipX - sx0) * u;
          const by = sy0 + (tipY - sy0) * u;
          const topLight = Math.sin(a0) < 0.2;
          const rad = b === 3 ? 2.6 : 4.0;
          ell(bx, by, rad, rad, (x, y, eu, ev) => {
            if (b >= 1 && topLight && ev < -0.1 && eu < 0.15) return W;
            const dens = (idx % 2 === 0 ? 0.56 : 0.72) - (b >= 2 && topLight ? 0.25 : 0);
            return bayer(x, y) < dens ? K : W;
          });
          if (b >= 1) px(bx - 1, by - 1, W);
        }
      }
      // Delicate inner accent bud tufts
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.2;
        const ix = WX + Math.cos(a) * 31;
        const iy = WY + Math.sin(a) * 31;
        ell(ix, iy, 3.3, 3.3, (x, y, eu, ev) => (ev < -0.2 ? W : (bayer(x, y) < 0.68 ? K : W)));
      }
    }, K, 2);

    bg.set(main);
  }

  buildWreath();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    const sway2 = Math.sin(ph - 0.8);

    main.set(bg);

    // Fluttering natural-linen swallowtail ribbon tails (crisp light woven cloth!)
    part(() => {
      // Left ribbon tail
      for (let t = 0; t <= 36; t++) {
        const u = t / 36;
        const flutter = Math.sin(u * 2.2) * sway * 6.8 + sway2 * u * 3.2;
        const tx = 71 - u * 19.5 + flutter;
        const ty = 104 + u * 30;
        const hw = 4.4 + u * 1.6;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (t >= 31 && Math.abs(dx) < 2) continue;
          const x = Math.round(tx + dx), y = Math.round(ty);
          const weave = (x % 4 === 0 && y % 3 === 0);
          if (dx < -1) px(x, y, W);
          else if (dx > hw - 2) px(x, y, bayer(x, y) < 0.55 ? K : W);
          else px(x, y, (weave || bayer(x, y) < 0.14) ? K : W);
        }
      }
      // Right ribbon tail (delayed wave phase)
      for (let t = 0; t <= 36; t++) {
        const u = t / 36;
        const flutter = Math.sin(u * 2.2 - 0.9) * sway2 * 6.8 + sway * u * 3.6;
        const tx = 85 + u * 19.5 + flutter;
        const ty = 104 + u * 30;
        const hw = 4.4 + u * 1.6;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (t >= 31 && Math.abs(dx) < 2) continue;
          const x = Math.round(tx + dx), y = Math.round(ty);
          const weave = (x % 4 === 0 && y % 3 === 0);
          if (dx < -1) px(x, y, W);
          else if (dx > hw - 2) px(x, y, bayer(x, y) < 0.55 ? K : W);
          else px(x, y, (weave || bayer(x, y) < 0.16) ? K : W);
        }
      }
    }, K, 2);

    // Puffy tied linen bow loops & woven central knot
    part(() => {
      const bShift = Math.round(sway * 1.2);
      ell(62 + bShift, 102, 13.5, 8.2, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.36) return bayer(x, y) < 0.72 ? K : W;
        if (v < -0.25) return W;
        if (v > 0.45) return bayer(x, y) < 0.48 ? K : W;
        return bayer(x, y) < 0.16 ? K : W;
      });
      ell(94 + bShift, 102, 13.5, 8.2, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.36) return bayer(x, y) < 0.72 ? K : W;
        if (v < -0.25) return W;
        if (v > 0.45) return bayer(x, y) < 0.56 ? K : W;
        return bayer(x, y) < 0.22 ? K : W;
      });
      // Center knot
      ell(78, 102, 7.8, 6.8, (x, y, u, v) => {
        if (v < -0.25) return W;
        if (u > 0.3 || v > 0.42) return bayer(x, y) < 0.52 ? K : W;
        return bayer(x, y) < 0.18 ? K : W;
      });
    }, K, 2);

    // Delicate drifting lilac scent specks rising around wreath
    const motes = [
      { bx: 34, by: 46, off: 0 },
      { bx: 122, by: 60, off: 16 },
      { bx: 55, by: 27, off: 32 }
    ];
    for (const m of motes) {
      const t = (f + m.off) % 48;
      if (t < 20) {
        const mx = Math.round(m.bx + Math.sin(t * 0.45) * 4.5);
        const my = Math.round(m.by - t * 0.85);
        part(() => {
          px(mx, my, W);
          px(mx - 1, my, W); px(mx + 1, my, W);
          px(mx, my - 1, W); px(mx, my + 1, W);
        }, K, 1);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dried_lavender_wreath_mono;
},
function(){
const cordless_ice_shaver_hand_mono = (() => {
  // 手持ち式のコードレス氷削り器　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BX = 78;

  // Static nozzle + ergonomic slim cylinder body + grip fin
  function buildBody() {
    main.fill(0);

    // Side ergonomic thumb-grip fin
    part(() => {
      rect(BX + 21, 32, 7, 23, (x, y) => {
        if (x <= BX + 23) return W;
        if (x >= BX + 26 || y >= 52) return K;
        return bayer(x, y) < 0.45 ? K : W;
      });
    }, K, 2);

    // Slim vertical cylinder housing (top y=21 to nozzle y=90)
    part(() => {
      for (let y = 23; y <= 88; y++) {
        const taper = y < 32 ? (32 - y) * 1.8 : (y > 81 ? (y - 81) * 1.6 : 0);
        const hw = Math.round(22 - taper);
        for (let x = BX - hw; x <= BX + hw; x++) {
          const u = (x - BX) / (hw || 1);
          if (u < -0.52) px(x, y, W);
          else if (u < -0.15) px(x, y, bayer(x, y) < 0.14 ? K : W);
          else if (u < 0.25) px(x, y, bayer(x, y) < 0.34 ? K : W);
          else if (u < 0.62) px(x, y, bayer(x, y) < 0.56 ? K : W);
          else px(x, y, (((x + y) % 4 === 0) || bayer(x, y) < 0.72) ? K : W);
        }
      }
      // Crisp dome top cap
      ell(BX, 25, 18, 8.2, (x, y, u, v) => {
        if (v < -0.25 && u < 0.25) return W;
        if (u > 0.45) return bayer(x, y) < 0.65 ? K : W;
        return bayer(x, y) < 0.22 ? K : W;
      });
      // Vertical specular white inlay stripe along handle
      rect(BX - 12, 37, 4, 25, W);
      // Metallic horizontal separation seam dividing upper motor & lower chamber
      seg(BX - 21, 55, BX + 21, 55, W, 2);
      seg(BX - 21, 57, BX + 21, 57, K, 2);
      seg(BX - 19, 60, BX + 19, 60, (x, y) => bayer(x, y) < 0.25 ? K : W, 1);

      // Ergonomic grip grooves on right side
      for (const gy of [39, 44, 49]) seg(BX + 11, gy, BX + 17, gy, K, 2);
    }, K, 3);

    // Bottom silver rotary blade discharge nozzle ring
    part(() => {
      rect(BX - 16, 90, 32, 9, (x, y) => {
        if (x < BX - 6) return W;
        if (x > BX + 8 || y >= 97) return K;
        return bayer(x, y) < 0.35 ? K : W;
      });
      for (const tx of [BX - 10, BX - 3, BX + 4, BX + 10]) {
        rect(tx, 95, 2, 3, K);
      }
    }, K, 2);

    bg.set(main);
  }

  buildBody();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const lit = 0.55 + 0.45 * Math.sin(ph * 2);

    main.fill(0);

    // Billowing fluffy powdery white snow-ice plume pouring from bottom nozzle!
    part(() => {
      for (let k = 0; k < 44; k++) {
        const y = 98 + k;
        const spread = 6 + Math.floor(k * 0.92);
        const sway = Math.sin(k * 0.22 - f * 0.52) * 3.0;
        for (let dx = -spread; dx <= spread; dx++) {
          const hash = (((dx * 17 + k * 23 - f * 7) % 13) + 13) % 13;
          if (k > 29 && hash > (44 - k) * 0.9) continue;
          if (Math.abs(dx) >= spread - 1 && hash > 5) continue;
          const x = Math.round(BX + dx + sway);
          if (hash === 0 || (k > 14 && hash === 4 && Math.abs(dx) > spread * 0.45)) px(x, y, K);
          else px(x, y, W);
        }
      }
      // Sideways fluttering crisp ice-flake tufts
      for (let i = 0; i < 16; i++) {
        const cyc = (f + i * 5) % 24;
        const u = cyc / 24;
        const side = i % 2 === 0 ? -1 : 1;
        const fx = Math.round(BX + side * (10 + u * 29 + (i % 3) * 4) + Math.sin(u * 4 + i) * 3.2);
        const fy = Math.round(99 + u * 39);
        if (fy <= 140) {
          rect(fx, fy, 2, 2, W);
          if (cyc < 10 && i % 3 === 0) px(fx + 2, fy, W);
        }
      }
    }, K, 1);

    // Composite cached body over snow plume
    for (let i = 0; i < bg.length; i++) {
      if (bg[i]) main[i] = bg[i];
    }

    // Clear translucent lower ice chamber pane showing chunky tumbling white ice cubes!
    rect(BX - 15, 64, 30, 21, K);
    rect(BX - 14, 65, 28, 19, (x, y) => bayer(x, y) < 0.62 ? K : W);
    const jx = (f % 6 < 3) ? 0 : 2;
    const jy = (f % 4 < 2) ? 0 : 2;
    // Chunky crisp white ice blocks with dark inner bevel edge
    const cubes = [
      { x: BX - 12 + jx, y: 69, w: 9, h: 9 },
      { x: BX + 1 - jx, y: 71 + jy, w: 9, h: 9 },
      { x: BX - 5, y: 66, w: 7, h: 7 }
    ];
    for (const cb of cubes) {
      rect(cb.x - 1, cb.y - 1, cb.w + 2, cb.h + 2, K);
      rect(cb.x, cb.y, cb.w, cb.h, W);
      seg(cb.x + 1, cb.y + cb.h - 1, cb.x + cb.w - 1, cb.y + cb.h - 1, K, 1);
      seg(cb.x + cb.w - 1, cb.y + 1, cb.x + cb.w - 1, cb.y + cb.h - 1, K, 1);
    }
    // Diagonal clear-plastic pane glare
    seg(BX - 11, 66, BX - 11, 82, W, 2);

    // Prominent round lit power button on upper front face!
    part(() => {
      ell(BX - 2, 35, 8.2, 8.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.72) return K;
        if (lit > 0.68) return W;
        return d < 0.36 ? W : (bayer(x, y) < 0.36 ? K : W);
      });
      // Power bar indicator icon centered on button
      if (lit > 0.65) {
        rect(BX - 3, 32, 2, 5, K);
      } else {
        rect(BX - 3, 32, 2, 5, W);
      }
      // Small LED indicator pill beneath button
      rect(BX - 4, 46, 5, 2, lit > 0.55 ? W : K);
    }, K, 2);

    // Luminous pulsing light rays radiating around upper button when lit!
    if (lit > 0.62) {
      const len = lit > 0.86 ? 6 : 3;
      part(() => {
        for (let i = 0; i < len; i++) {
          px(BX - 16 - i, 35, W);
          px(BX - 2, 18 - i, W);
          px(BX - 13 - i, 24 - i, W);
        }
      }, K, 1);
    }

    // Small blinking battery status dot on top-right shoulder
    rect(BX + 8, 34, 3, 3, (f % 16 < 12) ? W : K);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cordless_ice_shaver_hand_mono;
},
function(){
const bolero_cropped_jacket_mono = (() => {
  // 金縁飾りの赤い短丈ボレロ　12fps・48コマ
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

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, c);
      }
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function velvetTone(x, y, shade) {
    // Rich engraved crimson velvet texture with smooth Bayer + fine diagonal weave
    const h = ((x + y) % 5 + 5) % 5 === 0;
    return (bayer(x, y) < shade || (shade > 0.6 && h)) ? K : W;
  }

  function drawGoldBraid(x0, y0, x1, y1, w = 5.5) {
    seg(x0, y0, x1, y1, K, w + 1.8);
    seg(x0, y0, x1, y1, W, w);
    // Tiny braided stitch ticks down center of pure white metallic trim!
    const n = Math.max(1, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 5));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, K);
    }
  }

  function drawSleeve(dir, bob, flare) {
    part(() => {
      const shx = 78 + dir * 25;
      const shy = 50 + bob;
      const elx = 78 + dir * (38 + flare * 0.72);
      const ely = 78 + bob;
      const cfx = 78 + dir * (41 + flare * 1.0);
      const cfy = 110 + bob;

      const pts = [
        [shx - dir * 6, shy - 9],
        [shx + dir * 12, shy - 7],
        [elx + dir * 10, ely + 2],
        [cfx + dir * 9, cfy - 2],
        [cfx - dir * 10, cfy + 2],
        [elx - dir * 8, ely + 5],
        [shx - dir * 6, shy + 19]
      ];
      poly(pts, (x, y) => {
        const dist = (x - 78) * dir;
        if (y < 52 + bob && dist < 44) return velvetTone(x, y, 0.35);
        if (dist < 33 || y > 91 + bob) return velvetTone(x, y, 0.68);
        return velvetTone(x, y, dist < 41 ? 0.44 : 0.56);
      });

      // Puffed shoulder cap highlight & sweeping fold line
      ell(shx + dir * 3.0, shy + 2, 11.4, 10.0, (x, y, u, v) => {
        if (v < -0.3 && u * dir < 0.3) return bayer(x, y) < 0.16 ? K : W;
        if (v > 0.5) return velvetTone(x, y, 0.72);
        return velvetTone(x, y, 0.48);
      });

      // Gold braided epaulette shoulder trim arc
      for (let a = -0.9; a <= 1.2; a += 0.12) {
        const ex = shx + dir * (3.5 + Math.cos(a) * 9.5);
        const ey = shy - 7 + Math.sin(a) * 9.5;
        ell(ex, ey, 2.0, 2.0, W);
        px(ex, ey + 2, K);
      }

      // Ornate double-band gleaming white gold embroidery cuff!
      drawGoldBraid(cfx - dir * 10, cfy - 4, cfx + dir * 9, cfy - 6, 5.0);
      drawGoldBraid(cfx - dir * 10, cfy + 2, cfx + dir * 9, cfy, 4.0);
      for (let k = -7; k <= 7; k += 4) {
        ell(cfx + k, cfy - 9, 1.4, 1.4, W);
      }
      // Dark inner sleeve rim opening
      seg(cfx - dir * 8, cfy + 6, cfx + dir * 6, cfy + 4, K, 3);
    }, K, 2);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const dance = Math.sin(ph * 2);
    const bob = Math.round(Math.sin(ph * 2) * 3.2);
    const flare = (Math.sin(ph * 2 - 0.5) + 1) * 0.5 * 11.5;
    const glint = (f * 2) % 48;

    // Deep dark cross-hatched inner back lining peeking inside open cropped chest
    part(() => {
      poly([
        [54, 41 + bob],
        [102, 41 + bob],
        [111, 88 + bob],
        [45, 88 + bob]
      ], (x, y) => {
        const h1 = ((x + y) % 4 + 4) % 4 === 0;
        const h2 = ((x - y) % 4 + 4) % 4 === 0;
        if (Math.abs(x - 78) < 12) return K;
        return (h1 || h2 || bayer(x, y) < 0.8) ? K : W;
      });
      // Woven gold collar label tag
      rect(70, 45 + bob, 16, 6, K);
      rect(71, 46 + bob, 14, 4, W);
      seg(74, 48 + bob, 82, 48 + bob, K, 1);
    }, K, 2);

    // Flared puffed-shoulder crimson sleeves
    drawSleeve(-1, bob, flare * 0.4);
    drawSleeve(1, bob, flare * 0.4);

    // High curved standing crimson collar with ornate white gold rim
    part(() => {
      poly([
        [56, 33 + bob],
        [78, 25 + bob],
        [100, 33 + bob],
        [104, 46 + bob],
        [96, 46 + bob],
        [78, 39 + bob],
        [60, 46 + bob],
        [52, 46 + bob]
      ], (x, y) => velvetTone(x, y, 0.58));
      drawGoldBraid(56, 33 + bob, 78, 25 + bob, 4.2);
      drawGoldBraid(78, 25 + bob, 100, 33 + bob, 4.2);
    }, K, 2);

    // Left & right dancing open cropped front panels flaring gracefully!
    for (const dir of [-1, 1]) {
      part(() => {
        const innerTop = 78 + dir * 6;
        const innerMid = 78 + dir * (14 + flare * 0.65);
        const innerBot = 78 + dir * (25 + flare);
        const outerTop = 78 + dir * 30;
        const outerBot = 78 + dir * (37 + flare * 0.55);
        const topY = 42 + bob;
        const botY = 102 + bob - Math.round(flare * 0.25);

        const panel = [
          [innerTop, topY],
          [outerTop, topY + 5],
          [outerBot, botY - 11],
          [innerBot, botY],
          [innerMid, Math.round((topY + botY) * 0.55)]
        ];
        poly(panel, (x, y) => {
          const u = (y - topY) / (botY - topY);
          const side = (x - 78) * dir;
          if (side < 21 && u < 0.35) return velvetTone(x, y, 0.36);
          if (u > 0.72) return velvetTone(x, y, 0.78);
          if (side > 25 && u > 0.4) return velvetTone(x, y, 0.68);
          return velvetTone(x, y, u < 0.45 ? 0.44 : 0.58);
        });
        // Deep velvet cloth crease sweeping with flare motion
        seg(outerTop - dir * 5, topY + 14, innerBot + dir * 5, botY - 12, K, 2);

        // Ornate woven gold-braid lapel & curved lower hem trim!
        drawGoldBraid(innerTop, topY, innerMid, Math.round((topY + botY) * 0.55), 5.2);
        drawGoldBraid(innerMid, Math.round((topY + botY) * 0.55), innerBot, botY, 5.2);
        drawGoldBraid(innerBot, botY, outerBot, botY - 11, 5.2);

        // Decorative braided gold frog fasteners across chest
        for (let k = 0; k < 3; k++) {
          const fy = topY + 14 + k * 14;
          const fx = innerTop + dir * (8 + k * 3.8 + flare * k * 0.14);
          seg(fx - dir * 4, fy, fx + dir * 6, fy + 1, K, 4.5);
          seg(fx - dir * 3, fy, fx + dir * 5, fy + 1, W, 2.5);
          if (Math.abs(fy - (32 + glint * 1.6)) < 7) {
            ell(fx, fy, 3.2, 3.2, W);
          }
        }
      }, K, 2);
    }

    // Crisp hem star twinkles at widest open dance sway
    if (flare > 9.0 && dance > 0.5) {
      for (const sx of [78 - 31, 78 + 31]) {
        part(() => {
          const sy = 97 + bob;
          for (let i = -5; i <= 5; i++) { px(sx + i, sy, W); px(sx, sy + i, W); }
          rect(sx - 1, sy - 1, 3, 3, W);
        }, K, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bolero_cropped_jacket_mono;
},
function(){
const stealth_sound_ripple_ui_mono = (() => {
  // 足音の大きさを示す靴音波紋UI　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bg = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.6) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < N && ny >= 0 && ny < N && temp[ny * N + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 78, CY = 78, R = 60;

  function buildMedallion() {
    main.fill(0);
    part(() => {
      ell(CX, CY, R, R, (x, y, u, v) => {
        const d = u * u + v * v;
        const l = -0.55 * u - 0.55 * v;
        // Sculpted outer metallic UI bezel ring
        if (d > 0.82) {
          if (l > 0.36) return W;
          if (l > -0.05) return bayer(x, y) < 0.25 ? K : W;
          if (l > -0.45) return bayer(x, y) < 0.56 ? K : W;
          return K;
        }
        // Recessed bevel groove separating bezel from deep midnight dial
        if (d > 0.72) {
          return l > 0.08 ? K : (bayer(x, y) < 0.68 ? K : W);
        }
        // Deep dark navy radar dial (slightly lighter center glow via Bayer)
        const dens = 0.68 + d * 0.28;
        return bayer(x, y) < dens ? K : W;
      });
      // Crisp white curved lens reflection arc along upper-left bezel rim
      for (let a = Math.PI * 1.07; a <= Math.PI * 1.48; a += 0.03) {
        const hx = CX + Math.cos(a) * 51.5;
        const hy = CY + Math.sin(a) * 51.5;
        ell(hx, hy, 1.5, 1.5, W);
      }
      // N/E/S/W stealth sensor tick marks around inner bezel
      for (const [tx, ty] of [[CX, CY - 53], [CX, CY + 53], [CX - 53, CY], [CX + 53, CY]]) {
        ell(tx, ty, 1.8, 1.8, W);
      }
      // Diagonal inner ticks
      for (const [tx, ty] of [[CX - 37, CY - 37], [CX + 37, CY - 37], [CX - 37, CY + 37], [CX + 37, CY + 37]]) {
        ell(tx, ty, 1.4, 1.4, W);
      }
      // Faint dark crosshairs inside dial
      for (let k = -42; k <= 42; k += 8) {
        if (Math.abs(k) > 19) {
          main[CY * N + (CX + k)] = K;
          main[(CY + k) * N + CX] = K;
        }
      }
    }, K, 3);

    bg.set(main);
  }

  function drawRipple(cx, cy, t) {
    const r = 14 + t * 35;
    const steps = Math.max(48, Math.round(r * 6.4));
    for (let i = 0; i < steps; i++) {
      // Smoothly fragment into quiet dotted sound-wave arcs as ring fades outward
      if (t > 0.78 && i % 4 !== 0) continue;
      if (t > 0.56 && i % 3 === 0) continue;
      if (t > 0.36 && i % 2 === 0 && i % 6 === 0) continue;
      const a = (i / steps) * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(a) * r);
      const ry = Math.round(cy + Math.sin(a) * r * 0.88);
      if (Math.hypot(rx - CX, ry - CY) > 49) continue;
      main[ry * N + rx] = W;
      if (t < 0.34) {
        main[(ry + (Math.sin(a) > 0 ? -1 : 1)) * N + rx] = W;
      }
    }
  }

  buildMedallion();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    let sink = 0;
    if (f >= 4 && f < 16) sink = Math.sin(((f - 4) / 12) * Math.PI) * 5.0;
    else if (f >= 28 && f < 40) sink = Math.sin(((f - 28) / 12) * Math.PI) * 3.2;
    const fy = Math.round(sink);

    main.set(bg);

    // Expanding concentric sound-wave ripples radiating quietly outward
    const r1 = ((f - 6 + 48) % 48) / 48;
    const r2 = ((f - 30 + 48) % 48) / 48;
    if (r1 < 0.82) drawRipple(CX, CY + 4, r1 / 0.82);
    if (r2 < 0.82) drawRipple(CX, CY + 4, r2 / 0.82);

    // Subtle soft shadow ring beneath lifted footprint
    if (fy === 0) {
      for (let y = CY + 24; y <= CY + 31; y++) {
        for (let x = CX - 13; x <= CX + 13; x++) {
          const u = (x - CX) / 13, v = (y - (CY + 27.5)) / 3.8;
          if (u * u + v * v <= 1) main[y * N + x] = K;
        }
      }
    }

    // Bold crisp white footprint silhouette centered inside dark dial!
    part(() => {
      // Ball of foot
      ell(CX + 2, CY - 11 + fy, 13.5, 11.5, (x, y, u, v) => v > 0.62 ? (bayer(x, y) < 0.2 ? K : W) : W);
      // Curved outer arch bridge joining ball to heel
      ell(CX + 7, CY + 2 + fy, 6.4, 9.6, (x, y, u, v) => u > 0.52 ? (bayer(x, y) < 0.22 ? K : W) : W);
      // Tapered heel pad
      ell(CX - 1, CY + 16 + fy, 8.6, 9.8, (x, y, u, v) => v > 0.58 ? (bayer(x, y) < 0.25 ? K : W) : W);
      // Five crisp graduated toes curving cleanly across top
      const toes = [
        { x: CX - 11.2, y: CY - 28.0, rx: 4.8, ry: 5.5 },
        { x: CX - 1.5, y: CY - 30.8, rx: 3.7, ry: 4.4 },
        { x: CX + 6.5, y: CY - 29.4, rx: 3.4, ry: 4.0 },
        { x: CX + 13.0, y: CY - 25.8, rx: 3.1, ry: 3.7 },
        { x: CX + 18.0, y: CY - 20.6, rx: 2.7, ry: 3.2 }
      ];
      for (const toe of toes) {
        ell(toe.x, toe.y + fy, toe.rx, toe.ry, (x, y, u, v) => v > 0.55 ? (bayer(x, y) < 0.18 ? K : W) : W);
      }
    }, K, 2);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stealth_sound_ripple_ui_mono;
}
]);
