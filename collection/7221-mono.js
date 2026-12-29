window.pixelBatch("7221-mono",[
function(){
const glass_herb_keeper_pod_mono = (() => {
  // 葉を新鮮に保つガラスのハーブ容器 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function leafCluster(cx, cy, r, sway, shadeBias) {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.5 + (i - 2) * 1.15;
      const lx = cx + Math.cos(a) * r * 0.62 + sway;
      const ly = cy + Math.sin(a) * r * 0.54;
      oval(lx, ly, r * 0.38, r * 0.34, (x, y) => {
        const u = (x - lx) / (r * 0.38), v = (y - ly) / (r * 0.34);
        const edgeDist = Math.hypot(u, v);
        if (edgeDist > 0.78) return K;
        // Fresh crisp sunlit leaf midtone contrasting sharply against clean glass
        if (u < -0.15 && v < -0.15) return W;
        const d = 0.28 + shadeBias + u * 0.22 + v * 0.22;
        return hatch(x, y, 5, 1, -1, 1) === K ? K : ink(d, x, y);
      });
      px(lx + Math.cos(a) * r * 0.14, ly + Math.sin(a) * r * 0.14, W);
    }
    oval(cx + sway, cy, r * 0.29, r * 0.27, (x, y) => ink(0.48 + shadeBias, x, y));
    px(cx + sway - 1, cy - 1, W);
  }

  function drawStar(sx, sy, r) {
    if (r < 2) return;
    const x0 = Math.round(sx), y0 = Math.round(sy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x0 + i, y0 - 1, K); px(x0 + i, y0 + 1, K);
      px(x0 - 1, y0 + i, K); px(x0 + 1, y0 + i, K);
    }
    for (let i = -r; i <= r; i++) { px(x0 + i, y0, W); px(x0, y0 + i, W); }
  }

  const cx = 78;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    const sway = Math.sin(ph) * 1.6;
    main.fill(0);

    // Outer glass canister & domed lid knob + heavy base collar (scaled cleanly ~81% occ)
    part(() => {
      // Lid knob
      oval(cx, 24, 10, 5.8, (x, y) => (y < 23 ? W : ink(0.38 + (x - cx) * 0.03, x, y)));
      // Lid rim
      oval(cx, 32, 35, 9.5, (x, y) => {
        const u = (x - cx) / 35, v = (y - 32) / 9.5;
        if (v < -0.2) return ink(0.14 + Math.max(0, u) * 0.2, x, y);
        return ink(0.38 + u * 0.28 + v * 0.22, x, y);
      });
      // Crystal clear cylinder body (bright airy interior with curved glass side shading)
      rect(cx - 33, 34, 67, 86, (x, y) => {
        const u = (x - cx) / 33;
        if (Math.abs(u) > 0.88) return ink(0.62, x, y);
        if (Math.abs(u) > 0.72) return ink(0.28, x, y);
        return W;
      });
      // Rounded glass lower bowl curve
      oval(cx, 119, 34.2, 10, (x, y) => ink(0.22 + Math.abs((x - cx) / 34) * 0.35, x, y));
      // Sturdy silicone base collar
      for (let y = 115; y <= 130; y++) {
        const half = y > 126 ? 31 : 36;
        for (let x = cx - half; x <= cx + half; x++) {
          const u = (x - cx) / half;
          px(x, y, (y === 115 || y === 116) ? W : (hatch(x, y, 4, 1, 1, 2) === K ? K : ink(0.55 + u * 0.25, x, y)));
        }
      }
      oval(cx, 130, 33, 5.4, (x, y) => ink(0.75 + (x - cx) * 0.008, x, y));
    }, K, 3);

    // Shallow pool of water near bottom with expanding ripple ellipses
    for (let y = 93; y <= 114; y++) {
      const d = (y - 93) / 21;
      for (let x = cx - 30; x <= cx + 30; x++) {
        const u = Math.abs(x - cx) / 30;
        if (d > 0.86 && u > 0.9) continue;
        main[y * N + x] = bay(x, y) < 0.24 + d * 0.56 + u * 0.16 ? K : W;
      }
    }
    // Meniscus surface ellipse
    oval(cx, 93, 30, 6.2, (x, y) => {
      const u = Math.abs(x - cx) / 30;
      return ink(0.08 + u * 0.25, x, y);
    });
    // Expanding concentric ripple rings
    const r1 = 5 + ((f % 24) / 24) * 21;
    const r2 = 5 + (((f + 12) % 24) / 24) * 21;
    for (const rr of [r1, r2]) {
      if (rr < 25) {
        for (let a = 0; a < 64; a++) {
          const ang = a * Math.PI * 2 / 64;
          const rx = cx + Math.cos(ang) * rr;
          const ry = 93 + Math.sin(ang) * (rr * 0.2);
          px(rx, ry, rr < 16 ? K : ink(0.5, rx, ry));
        }
      }
    }

    // Lush swaying parsley stems and clustered engraved leaves
    part(() => {
      const stems = [
        [cx - 6, 110, cx - 15, 68],
        [cx, 112, cx + 2, 57],
        [cx + 6, 110, cx + 17, 70]
      ];
      for (const st of stems) {
        seg(st[0], st[1], st[2] + sway * 0.6, st[3], K, 3.6);
        seg(st[0] - 1, st[1], st[2] + sway * 0.6 - 1, st[3], W, 1.5);
      }
      leafCluster(cx - 15, 70, 11.4, sway * 0.8, 0.06);
      leafCluster(cx + 16, 72, 11.0, sway * 0.7, 0.12);
      leafCluster(cx - 2, 76, 10.4, sway * 0.5, 0.14);
      leafCluster(cx - 8, 57, 10.8, sway, -0.02);
      leafCluster(cx + 10, 59, 10.8, sway, 0.04);
      leafCluster(cx, 48, 11.2, sway * 1.1, -0.08);
    }, K, 2);

    // Front glass gleaming vertical refraction ribbons
    for (let y = 42; y <= 112; y++) {
      main[y * N + (cx - 24)] = K;
      main[y * N + (cx - 23)] = W;
      main[y * N + (cx - 22)] = W;
      main[y * N + (cx - 21)] = W;
      if (y > 49 && y < 107) {
        main[y * N + (cx - 20)] = W;
        main[y * N + (cx - 19)] = bay(cx - 19, y) < 0.25 ? K : W;
      }
      if (y > 46 && y < 109) {
        main[y * N + (cx + 24)] = W;
        main[y * N + (cx + 25)] = W;
      }
    }
    // Crisp curved meniscus lip highlights
    for (let x = cx - 26; x <= cx + 26; x++) {
      const y = Math.round(98 - (1 - Math.abs(x - cx) / 30) * 1.5);
      if (x % 4 !== 0) main[y * N + x] = W;
      const ly = Math.round(40 + (1 - Math.abs(x - cx) / 33) * 2.5);
      main[ly * N + x] = W;
    }

    // Crisp dew sparkle stars
    const t1 = f % 24;
    if (t1 < 10) {
      const r = [0, 2, 4, 5, 4, 2, 1, 0, 0, 0][t1];
      drawStar(cx - 9, 55, r);
    }
    const t2 = (f + 12) % 24;
    if (t2 < 8) {
      const r = [0, 2, 4, 3, 2, 1, 0, 0][t2];
      drawStar(cx + 14, 69, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_herb_keeper_pod_mono;
},
function(){
const hanging_macrame_hammock_mono = (() => {
  // フリンジ揺れる吊り編み椅子 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    const sway = Math.sin(ph) * 6.5;
    const lag = Math.sin(ph - 0.75) * 9.8;

    const topX = 78, topY = 20;
    const midX = 78 + sway * 0.55;
    const seatX = 78 + sway;
    const seatY = 95;
    main.fill(0);

    // Gentle breeze engraving lines
    if (Math.sin(ph) > 0.2) {
      seg(22, 114, 34, 114, K, 2);
      seg(18, 122, 28, 122, K, 1);
    } else if (Math.sin(ph) < -0.2) {
      seg(122, 112, 134, 112, K, 2);
      seg(126, 120, 136, 120, K, 1);
    }

    // Top brass ring (slim open hoop with clear transparent hole!) + delicate fanned cords
    part(() => {
      oval(topX, topY + 2, 7.6, 6.2, (x, y) => (y < topY + 1 ? W : ink(0.45, x, y)));
      oval(topX, topY + 2, 4.4, 3.4, 0);
    }, K, 1);

    part(() => {
      const anchors = [
        [seatX - 42, seatY - 9],
        [seatX - 24, seatY - 8],
        [seatX + 24, seatY - 8],
        [seatX + 42, seatY - 9]
      ];
      for (const a of anchors) {
        seg(topX, topY + 9, a[0], a[1], (x, y) => ink(0.18 + ((x + y) & 1) * 0.14, x, y), 2.2);
      }
      // Small whipping knot just below ring
      oval(topX + sway * 0.08, topY + 11, 3.8, 2.8, W);
    }, K, 1);

    // Backrest slim rope-wrapped hoop arch
    part(() => {
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const t = Math.PI + (i / steps) * Math.PI;
        const ax = midX + sway * 0.45 + Math.cos(t) * 39;
        const ay = 82 + Math.sin(t) * 36;
        oval(ax, ay, 4.0, 4.0, (x, y) => {
          const u = (x - ax) / 4.0, v = (y - ay) / 4.0;
          return ((i & 1) && u > -0.2) ? ink(0.42, x, y) : ink(0.1 + v * 0.28 + u * 0.2, x, y);
        });
      }
    }, K, 1);

    // Airy macrame diamond lattice with wooden bead knots
    part(() => {
      for (let row = 0; row < 4; row++) {
        const y = 55 + row * 10;
        const w = 31 + (row > 1 ? 5 : row * 2);
        for (let k = -2; k <= 2; k++) {
          const x = midX + sway * 0.35 + k * (w * 0.35);
          if (Math.hypot(x - (midX + sway * 0.45), y - 82) > 34) continue;
          seg(x, y, x - 7, y + 9, W, 1.5);
          seg(x, y, x + 7, y + 9, W, 1.5);
          oval(x, y, 2.2, 2.2, row % 2 === 0 ? K : W);
          if (row % 2 === 0) px(x - 1, y - 1, W);
        }
      }
    }, K, 1);

    // Plush seat cushion (darker textured weave contrasting brightly against cream cords!)
    part(() => {
      oval(seatX, seatY - 9, 26.5, 12.2, (x, y) => {
        const u = (x - seatX) / 26.5, v = (y - (seatY - 9)) / 12.2;
        if (u < -0.2 && v < -0.35) return ink(0.28, x, y);
        return hatch(x, y, 4, 1, -1, 1) === K || bay(x, y) < 0.56 + u * 0.22 + v * 0.28 ? K : W;
      });
      // Tufted cushion stitch line
      seg(seatX - 15, seatY - 12, seatX + 15, seatY - 12, W, 2);
      for (let i = -2; i <= 2; i++) px(seatX + i * 7, seatY - 10, K);
    }, K, 2);

    // Foreground rope-bound seat hoop
    part(() => {
      oval(seatX, seatY, 41.5, 10.2, (x, y) => {
        const u = (x - seatX) / 41.5, v = (y - seatY) / 10.2;
        // Diagonal twisted rope coil segments along hoop
        const twist = (((Math.round(x + y * 1.4)) % 9) + 9) % 9;
        if (twist === 0) return K;
        return ink(0.08 + Math.max(0, v) * 0.45 + Math.max(0, u) * 0.14, x, y);
      });
      for (let x = -34; x <= 34; x += 9) {
        seg(seatX + x, seatY - 4, seatX + x - 3, seatY + 2, W, 1);
      }
    }, K, 3);

    // Flowing dangling fringe tassels with wood beads and airy transparent gaps between strands
    const tasselCount = 7;
    part(() => {
      for (let i = 0; i < tasselCount; i++) {
        const u = (i / (tasselCount - 1)) * 2 - 1;
        const bx = seatX + u * 33;
        const by = seatY + 7 + (1 - u * u) * 3;
        const len = 21 + (1 - Math.abs(u)) * 11;
        const tx = bx + lag * (0.85 + Math.abs(u) * 0.15) + Math.sin(ph * 1.5 + i * 0.7) * 2.2;
        const ty = by + len;
        seg(bx, by, tx, ty, (x, y) => (i % 2 === 0 ? W : ink(0.28, x, y)), 2.2);
        // Wooden bead near hoop
        oval(bx, by + 3, 2.5, 2.5, K);
        px(bx - 1, by + 2, W);
        // Soft flared tassel brush tip
        oval(tx, ty, 2.6, 2.2, (x, y) => (y < ty ? W : ink(0.45, x, y)));
      }
    }, K, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hanging_macrame_hammock_mono;
},
function(){
const kendo_bogu_kote_mono = (() => {
  // 藍染めの堅牢な剣道の小手 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawStar(sx, sy, r) {
    if (r < 2) return;
    const x0 = Math.round(sx), y0 = Math.round(sy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x0 + i, y0 - 1, K); px(x0 + i, y0 + 1, K);
      px(x0 - 1, y0 + i, K); px(x0 + 1, y0 + i, K);
    }
    for (let i = -r; i <= r; i++) { px(x0 + i, y0, W); px(x0, y0 + i, W); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    const flex = Math.sin(ph) * 5.0;
    const glintPos = ((f % 36) / 36) * 136 + 10;
    main.fill(0);

    // Forearm cuff (deep indigo sashiko quilted cotton with unmistakable diamond weave)
    part(() => {
      poly([
        [15, 103], [55, 63], [88, 97], [50, 136], [22, 124]
      ], (x, y) => {
        // Sheen sweep band
        const sheen = Math.abs((x + y * 0.8) - glintPos) < 5.5;
        if (sheen && ((x + y) & 1)) return W;
        // Classic crisp diamond sashiko stitching weave on dark indigo field
        const s1 = (((x + y) % 8) + 8) % 8;
        const s2 = (((x - y) % 8) + 8) % 8;
        const u = (x - 15) / 73, v = (y - 63) / 73;
        if ((s1 === 0 && s2 === 0) || (s1 === 4 && s2 === 4)) return W;
        if (s1 === 0 || s2 === 0) return ink(0.55 + u * 0.25 + v * 0.25, x, y);
        return bay(x, y) < 0.78 + u * 0.14 + v * 0.14 ? K : W;
      });
      // Wide piped leather cuff edge
      seg(15, 103, 44, 133, (x, y) => (y < 118 ? ink(0.32, x, y) : ink(0.58, x, y)), 6);
      seg(15, 103, 30, 118, W, 2);
      // Braided cord peeking beneath cuff
      seg(34, 120, 50, 128, W, 3);
      seg(34, 120, 50, 128, K, 1);
    }, K, 3);

    // Two-tier padded wrist guard (kera) separated sharply by alternating values
    part(() => {
      for (let k = 0; k < 2; k++) {
        const ox = 57 + k * 12, oy = 68 - k * 4 + flex * 0.3;
        seg(ox, oy, ox + 28, oy + 31, (x, y) => {
          const d = (y - oy) / 31;
          if (k === 0) return hatch(x, y, 4, 1, -1, 2) === K ? K : ink(0.52 + d * 0.28, x, y);
          return ink(0.26 + d * 0.36, x, y);
        }, 9.2);
        seg(ox + 2, oy + 2, ox + 22, oy + 24, W, 2);
      }
    }, K, 2);

    // Heavy domed fist protector (kote-gashira: dark indigo shell + smooth curved deerskin leather cap)
    const fx = 102, fy = 54 - flex * 0.8;
    part(() => {
      oval(fx, fy, 33, 29, (x, y) => {
        const u = (x - fx) / 33, v = (y - fy) / 29;
        const sheen = Math.abs((x + y * 0.8) - glintPos) < 6;
        if (sheen && v < 0.2) return W;
        return hatch(x, y, 4, 1, 1, 2) === K || bay(x, y) < 0.78 + u * 0.16 + v * 0.16 ? K : W;
      });
      // Raised brown deerskin reinforcement dome (supple smooth midtone leather contrasting cleanly against dark indigo!)
      oval(fx + 5, fy - 2, 24.0, 20.3, K);
      oval(fx + 5, fy - 2, 22.4, 18.7, (x, y) => {
        const u = (x - (fx + 5)) / 22.4, v = (y - (fy - 2)) / 18.7;
        if (Math.abs((x + y * 0.8) - glintPos) < 4.5 && v < 0.25) return W;
        return ink(0.34 + u * 0.28 + v * 0.34, x, y);
      });
      // Crisp knuckle ridge stitch seam
      seg(fx - 13, fy - 11, fx + 18, fy - 4, K, 2);
      seg(fx - 13, fy - 9, fx + 18, fy - 2, W, 1);
      // Curved top leather sheen arc
      seg(fx - 9, fy - 15, fx + 9, fy - 11, W, 2.0);
    }, K, 3);

    // Mitten thumb pad wrapping cleanly along top edge
    part(() => {
      const tx = 95 + flex * 0.2, ty = 34 - flex * 0.8;
      oval(tx, ty, 12.2, 9.2, (x, y) => {
        const u = (x - tx) / 12.2, v = (y - ty) / 9.2;
        return ink(0.32 + u * 0.24 + v * 0.34, x, y);
      });
      seg(tx - 5, ty - 4, tx + 4, ty - 2, W, 1.8);
    }, K, 2);

    // Sharp metallic/leather gleam star on flex apex
    if (f >= 18 && f <= 26) {
      const r = [0, 2, 5, 7, 5, 3, 2, 0, 0][f - 18];
      if (r > 0) drawStar(100, fy - 9, r);
    }
    if (f >= 6 && f <= 12) {
      drawStar(48, 94, 4 - Math.abs(f - 9));
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kendo_bogu_kote_mono;
},
function(){
const raw_ochre_pigment_lump_mono = (() => {
  // 絵の具の原料となる黄土の顔料塊 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }
  function grit(x, y) {
    return (((x * 29 + y * 53) % 11) - 5) * 0.03;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static woodcut mineral lump & surrounding ground powder drifts
  main.fill(0);

  // Soft mounds of fine ochre pigment powder around base
  part(() => {
    oval(90, 118, 49, 17, (x, y) => {
      const u = (x - 90) / 49, v = (y - 118) / 17;
      return ink(0.28 + u * 0.16 + v * 0.34 + grit(x, y), x, y);
    });
    oval(53, 121, 35, 13, (x, y) => {
      const u = (x - 53) / 35, v = (y - 121) / 13;
      return ink(0.22 + u * 0.14 + v * 0.32 + grit(x, y), x, y);
    });
    // Right-hand sifted mound peak
    poly([
      [88, 123], [107, 102], [123, 109], [137, 123], [121, 132], [88, 130]
    ], (x, y) => {
      const d = x < 107 ? 0.12 : 0.48;
      return ink(d + (y - 102) * 0.015 + grit(x, y), x, y);
    });
    // Crisp granular dust stipples
    for (let i = 0; i < 38; i++) {
      const gx = 28 + (i * 23) % 104;
      const gy = 113 + (i * 11) % 17;
      px(gx, gy, i % 3 === 0 ? W : K);
      if (i % 5 === 0) px(gx + 1, gy, K);
    }
  }, K, 2);

  // Faceted rugged ochre earth mineral lump (dramatic woodcut chiaroscuro!)
  part(() => {
    poly([
      [23, 101], [27, 68], [48, 40], [76, 33], [102, 47],
      [113, 77], [107, 108], [81, 120], [41, 118]
    ], (x, y) => ink(0.56 + grit(x, y), x, y));

    // Sunlit top facet (bright paper white with light earthy stippling)
    poly([[34, 66], [48, 40], [76, 33], [92, 50], [71, 64], [48, 73]], (x, y) => {
      return ink(0.06 + (y - 33) * 0.004 + grit(x, y) * 0.5, x, y);
    });

    // Left sunlit shoulder facet
    poly([[23, 101], [27, 68], [48, 73], [55, 99], [41, 118]], (x, y) => {
      return ink(0.24 + (y - 68) * 0.005 + grit(x, y), x, y);
    });

    // Center chiseled midtone slope (diagonal woodcut hatching)
    poly([[48, 73], [71, 64], [88, 85], [81, 120], [55, 99]], (x, y) => {
      if (hatch(x, y, 5, 1, 1, 1) === K) return K;
      return ink(0.42 + (x - 48) * 0.006 + grit(x, y), x, y);
    });

    // Deep shaded right mineral face (dense cross hatching!)
    poly([[71, 64], [92, 50], [102, 47], [113, 77], [107, 108], [81, 120], [88, 85]], (x, y) => {
      const h1 = hatch(x, y, 4, 1, -1, 2) === K;
      const h2 = hatch(x, y, 5, 1, 1, 1) === K;
      return (h1 || (h2 && x > 92)) ? K : ink(0.68 + grit(x, y), x, y);
    });

    // Razor-crisp bright ridge highlights & deep ink fissure cracks
    seg(48, 40, 71, 64, W, 2.5);
    seg(27, 68, 48, 73, W, 2.5);
    seg(48, 73, 71, 64, W, 2.5);
    seg(71, 64, 88, 85, K, 2.5);
    seg(55, 99, 81, 120, K, 2.5);
    seg(37, 85, 51, 88, K, 2);
    seg(91, 71, 105, 78, K, 2);
    seg(62, 48, 72, 52, K, 1.5);
    // Chalky mineral flecks
    oval(58, 51, 3, 2, W);
    oval(39, 78, 2.5, 2, W);
  }, K, 3);

  // Small broken pigment chips nestled in dust
  part(() => {
    poly([[26, 115], [37, 106], [48, 115], [39, 124]], (x, y) => (y < 115 ? W : ink(0.62, x, y)));
    seg(29, 114, 37, 108, W, 1);
  }, K, 2);
  part(() => {
    poly([[90, 111], [99, 101], [111, 112], [99, 120]], (x, y) => (y < 111 ? ink(0.14, x, y) : ink(0.58, x, y)));
    seg(93, 109, 99, 103, W, 1);
  }, K, 2);

  base.set(main);

  const specks = [
    [110, 96, 0, 1.0],
    [120, 84, 8, 1.2],
    [106, 76, 16, 0.9],
    [124, 105, 24, 1.1],
    [35, 62, 12, 0.9],
    [58, 36, 30, 1.0],
    [128, 76, 38, 0.8],
    [97, 52, 42, 1.0]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    cur = main;

    // Drifting golden ochre powder particles
    for (let i = 0; i < specks.length; i++) {
      const sp = specks[i];
      const t = (f + sp[2]) % 48;
      if (t >= 34) continue;
      const p = t / 34;
      const x = Math.round(sp[0] + Math.sin(p * Math.PI * 2 + i) * 5.8 + p * 8);
      const y = Math.round(sp[1] - p * 25 * sp[3]);
      if (t < 24) {
        oval(x, y, 2, 2, K);
        px(x, y, W);
      } else {
        px(x, y, K);
      }
    }

    // Subtle mica sparkle glints on sunlit facets
    const tw = f % 24;
    if (tw < 6) {
      const x0 = 56, y0 = 52;
      const r = tw > 1 && tw < 4 ? 5 : 2;
      for (let i = -r - 1; i <= r + 1; i++) {
        px(x0 + i, y0 - 1, K); px(x0 + i, y0 + 1, K);
        px(x0 - 1, y0 + i, K); px(x0 + 1, y0 + i, K);
      }
      for (let i = -r; i <= r; i++) { px(x0 + i, y0, W); px(x0, y0 + i, W); }
    }
    const t2 = (f + 12) % 24;
    if (t2 < 6) {
      oval(94, 80, 2, 2, K);
      px(94, 80, W);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_ochre_pigment_lump_mono;
},
function(){
const sand_hourglass_scarab_mono = (() => {
  // 背に砂時計を乗せた黄金の甲虫 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawLeg(x0, y0, kx, ky, fx, fy, back) {
    part(() => {
      seg(x0, y0, kx, ky, back ? ink(0.68, kx, ky) : W, 4.6);
      seg(kx, ky, fx, fy, back ? K : ink(0.32, fx, fy), 4.0);
      if (!back) {
        oval(kx, ky, 2.2, 2.2, W);
        px(kx, ky, K);
      }
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 6;
    const bob = Math.sin(ph) * 2.0;
    const stepA = Math.sin(ph) * 6.5;
    const stepB = -stepA;
    const cx = 76, cy = Math.round(94 + bob);
    main.fill(0);

    // Back 3 legs
    drawLeg(48, cy + 9, 34, cy + 18, 27 + stepB, 130, true);
    drawLeg(74, cy + 11, 71, cy + 23, 66 + stepA, 133, true);
    drawLeg(99, cy + 9, 110, cy + 18, 120 + stepB, 130, true);

    // Ornate miniature hourglass mounted upright on scarab's shell
    const hx = 69, hy = Math.round(52 + bob * 0.6);
    part(() => {
      // Brass base cradle
      poly([[hx - 19, hy + 23], [hx + 19, hy + 23], [hx + 23, hy + 30], [hx - 23, hy + 30]], (x, y) => (y < hy + 26 ? ink(0.32, x, y) : K));
      // Top & bottom caps
      rect(hx - 16, hy - 25, 34, 7, (x, y) => (y < hy - 22 ? W : ink(0.35, x, y)));
      rect(hx - 16, hy + 18, 34, 7, (x, y) => (y < hy + 21 ? ink(0.28, x, y) : K));
      // Side pillars
      rect(hx - 15, hy - 18, 4, 36, (x, y) => (x < hx - 13 ? W : K));
      rect(hx + 12, hy - 18, 4, 36, (x, y) => (x < hx + 14 ? ink(0.38, x, y) : K));
      // Upper & lower crystal bulbs
      poly([[hx - 11, hy - 18], [hx + 11, hy - 18], [hx + 11, hy - 7], [hx + 2, hy], [hx - 2, hy], [hx - 11, hy - 7]], K);
      poly([[hx - 2, hy], [hx + 2, hy], [hx + 11, hy + 7], [hx + 11, hy + 18], [hx - 11, hy + 18], [hx - 11, hy + 7]], K);
      // Clear inner glass background
      poly([[hx - 9, hy - 16], [hx + 9, hy - 16], [hx + 9, hy - 8], [hx + 1, hy - 1], [hx - 1, hy - 1], [hx - 9, hy - 8]], W);
      poly([[hx - 1, hy + 1], [hx + 1, hy + 1], [hx + 9, hy + 8], [hx + 9, hy + 16], [hx - 9, hy + 16], [hx - 9, hy + 8]], W);
      // Stippled golden sand inside upper chamber
      poly([[hx - 8, hy - 14], [hx + 8, hy - 14], [hx + 8, hy - 8], [hx + 1, hy - 2], [hx - 1, hy - 2], [hx - 8, hy - 8]], (x, y) => ink(0.42 + (y - (hy - 14)) * 0.025, x, y));
      // Sand mound building inside lower chamber (crisp light-left / shaded-right peak)
      poly([[hx, hy + 4], [hx + 8, hy + 16], [hx - 8, hy + 16]], (x, y) => (x < hx ? ink(0.24, x, y) : ink(0.58, x, y)));
      seg(hx, hy + 4, hx - 7, hy + 15, W, 1);
      // Active falling sand stream
      for (let y = hy - 2; y <= hy + 12; y++) {
        const drop = (y + Math.floor(f / 2)) % 4 === 0;
        px(hx, y, drop ? W : K);
        if (!drop && y > hy + 1) px(hx + 1, y, K);
      }
      // Crisp vertical glass specular ticks
      seg(hx - 8, hy - 15, hx - 8, hy - 10, W, 1);
      seg(hx - 8, hy + 10, hx - 8, hy + 15, W, 1);
      // Top finial jewel
      oval(hx, hy - 28, 3.6, 3.6, W);
      px(hx, hy - 28, K);
    }, K, 2);

    // Glossy metallic blue carapace body
    part(() => {
      oval(cx, cy, 40, 24, (x, y) => {
        const u = (x - cx) / 40, v = (y - cy) / 24;
        const sh = ((f * 3.1) % 100) + 28;
        if (Math.abs(x - sh) < 5 && y < cy + 4) return W;
        return hatch(x, y, 4, 1, -1, 2) === K || bay(x, y) < 0.72 + u * 0.18 + v * 0.2 ? K : W;
      });
      // Ornate pale gold wing-case bands dividing carapace
      seg(43, cy + 9, 108, cy + 7, W, 3);
      seg(43, cy + 11, 108, cy + 9, K, 1.5);
      seg(55, cy - 19, 50, cy + 18, W, 2.5);
      seg(88, cy - 20, 94, cy + 12, W, 2.5);
      seg(39, cy + 2, 104, cy, W, 2);
      // Curved glossy highlight arc
      seg(56, cy - 12, 83, cy - 14, W, 3);
    }, K, 3);

    // Armored head, swept golden horn & glowing amber eye
    part(() => {
      oval(108, cy + 2, 16.5, 14.2, (x, y) => {
        const u = (x - 108) / 16.5, v = (y - (cy + 2)) / 14.2;
        return hatch(x, y, 4, 1, 1, 2) === K || bay(x, y) < 0.7 + u * 0.2 + v * 0.2 ? K : W;
      });
      // Bold curved upward horn
      poly([[117, cy - 5], [134, cy - 19], [136, cy - 12], [122, cy + 2]], (x, y) => (y < cy - 7 ? W : ink(0.45, x, y)));
      // Lower mandible
      poly([[117, cy + 5], [131, cy + 7], [124, cy + 14]], (x, y) => ink(0.48, x, y));
      // Glowing crisp eye
      oval(113, cy, 3.6, 3.6, K);
      oval(113, cy, 2.2, 2.2, W);
      px(114, cy + 1, K);
      // Forehead crest plate
      rect(105, cy - 8, 5, 3, W);
    }, K, 2);

    // Foreground 3 legs stepping briskly in alternating gait
    drawLeg(53, cy + 14, 39, cy + 25, 34 + stepA, 136, false);
    drawLeg(78, cy + 14, 80, cy + 27, 78 + stepB, 138, false);
    drawLeg(104, cy + 11, 117, cy + 23, 125 + stepA, 136, false);

    // Floating enchanted sand motes
    const s = f % 16;
    if (s < 10) {
      oval(hx - 22 - Math.floor(s * 0.5), hy - 4 + Math.floor(s * 0.9), 2, 2, K);
      px(hx - 22 - Math.floor(s * 0.5), hy - 4 + Math.floor(s * 0.9), W);
      oval(hx + 20 + Math.floor(s * 0.6), hy - 13 + Math.floor(s * 0.7), 2, 2, K);
      px(hx + 20 + Math.floor(s * 0.6), hy - 13 + Math.floor(s * 0.7), W);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_hourglass_scarab_mono;
},
function(){
const bimetallic_bell_circuit_mono = (() => {
  // 鳴り続ける電鈴の振動回路 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static wooden base, wiring, terminals, bell post & twin electromagnet coils
  main.fill(0);

  // Wooden experiment board (nudged cleanly inward so occ stays ~82%)
  part(() => {
    poly([[24, 109], [131, 109], [136, 126], [20, 126]], (x, y) => {
      if (y <= 113) return ink(0.14 + (x - 24) * 0.002, x, y);
      if (y >= 123) return K;
      // Woodcut horizontal grain hatching
      const grain = (y === 118 || y === 121) && ((x % 17) < 12);
      return grain ? K : ink(0.46 + (y - 113) * 0.025, x, y);
    });
    seg(26, 112, 128, 112, W, 1.5);
  }, K, 3);

  // Surface copper wiring strip
  part(() => {
    seg(35, 112, 121, 112, K, 3);
    seg(35, 112, 121, 112, W, 1);
  }, K, 1);

  // Brass terminal binding posts
  for (const tx of [31, 125]) {
    part(() => {
      rect(tx - 3, 99, 6, 12, (x) => (x < tx ? W : ink(0.55, x, 103)));
      oval(tx, 99, 5.4, 3.6, (x, y) => (y < 98 ? W : ink(0.48, x, y)));
    }, K, 2);
  }

  // Bell upright support column
  part(() => {
    rect(51, 68, 7, 43, (x) => (x < 54 ? W : ink(0.55, x, 80)));
  }, K, 2);

  // Twin vertical electromagnet coils with crisp horizontal winding stripes
  for (const cx of [98, 116]) {
    part(() => {
      rect(cx - 8, 55, 17, 5, (x, y) => (y < 57 ? W : ink(0.42, x, y)));
      rect(cx - 8, 103, 17, 5, (x, y) => (y < 105 ? ink(0.28, x, y) : K));
      rect(cx - 7, 60, 15, 43, (x, y) => {
        const u = (x - cx) / 7.5;
        const rib = (y % 4);
        if (rib === 0 || rib === 3) return K;
        if (u < -0.3) return W;
        return ink(0.32 + u * 0.45, x, y);
      });
    }, K, 2);
  }
  // Iron yoke bar linking bottom of twin coils
  part(() => {
    rect(94, 103, 29, 7, (x, y) => (y < 105 ? W : (hatch(x, y, 3, 1, 1, 2) === K ? K : ink(0.62, x, y))));
  }, K, 2);

  // Spring contact post
  part(() => {
    rect(84, 86, 5, 25, (x) => (x < 86 ? W : K));
  }, K, 2);

  base.set(main);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sub = f % 6;
    const hit = sub === 0 || sub === 1;
    const hamX = hit ? 76 : sub === 2 ? 83 : sub === 3 ? 87 : sub === 4 ? 84 : 80;
    const bellShake = hit ? -2 : 0;

    main.set(base);

    // Silver dome bell (vibrates slightly on impact!)
    const bx = 54 + bellShake, by = 56;
    part(() => {
      oval(bx, by, 26, 25, (x, y) => {
        const u = (x - bx) / 26, v = (y - by) / 25;
        if (Math.hypot(u + 0.36, v + 0.34) < 0.32) return W;
        if (u > 0.32 || v > 0.38) return hatch(x, y, 4, 1, -1, 1) === K ? K : ink(0.62 + u * 0.25, x, y);
        return ink(0.14 + Math.max(0, u * 0.38 + v * 0.32), x, y);
      });
      // Specular metallic crescent reflection
      seg(bx - 15, by - 11, bx - 8, by - 17, W, 3.2);
      seg(bx - 17, by - 4, bx - 15, by - 11, W, 2.2);
      // Brass center dome nut
      oval(bx, by, 6.0, 6.0, K);
      oval(bx, by, 4.2, 4.2, (x, y) => (y < by ? W : ink(0.45, x, y)));
      px(bx - 1, by - 1, W);
    }, K, 3);

    // Vibrating striker arm & brass hammer ball
    part(() => {
      seg(86, 95, hamX, 60, W, 3.5);
      seg(86, 95, hamX + 1, 60, K, 1);
      oval(hamX, 58, 6.4, 6.4, (x, y) => {
        const u = (x - hamX) / 6.4, v = (y - 58) / 6.4;
        if (u < -0.2 && v < -0.2) return W;
        return ink(0.45 + u * 0.3 + v * 0.28, x, y);
      });
    }, K, 2);

    // Spark at interrupter contact when hammer pulls back
    cur = main;
    if (sub === 2 || sub === 3) {
      for (const [dx, dy] of [[0, 0], [3, -2], [-2, 3], [2, 2]]) {
        oval(86 + dx, 86 + dy, 1.5, 1.5, K);
        px(86 + dx, 86 + dy, W);
      }
    }

    // Impact chime burst rays right on bell rim hit
    if (hit) {
      seg(75, 48, 72, 41, K, 2);
      seg(72, 54, 67, 50, K, 2);
      seg(74, 48, 71, 42, W, 1);
    }

    // Crisp smooth dual expanding soundwave arcs radiating left
    for (let w = 0; w < 2; w++) {
      const p = ((f + w * 12) % 24) / 24;
      const rad = 29 + p * 11;
      if (rad > 39) continue;
      let prevX = -1, prevY = -1;
      for (let k = -10; k <= 10; k++) {
        const ang = Math.PI * 1.12 + k * 0.068;
        const ax = Math.round(bx + Math.cos(ang) * rad);
        const ay = Math.round(by + Math.sin(ang) * rad);
        if (ax >= 12 && ay >= 12 && ax <= N - 13 && ay <= N - 13) {
          if (prevX >= 0) {
            seg(prevX, prevY, ax, ay, K, p < 0.65 ? 2.5 : 1.5);
            if (p < 0.55) seg(prevX + 1, prevY, ax + 1, ay, W, 1);
          }
          prevX = ax; prevY = ay;
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bimetallic_bell_circuit_mono;
},
function(){
const frog_vocal_sac_mono = (() => {
  // ぷくっと膨れるカエルの鳴嚢 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f % 24;
    let puff = 0;
    if (t < 7) puff = Math.sin(t / 7 * Math.PI * 0.5);
    else if (t < 14) puff = 1 + Math.sin((t - 7) * 2.2) * 0.06;
    else if (t < 20) puff = Math.cos((t - 14) / 6 * Math.PI * 0.5);
    else puff = 0.08 * Math.sin((t - 20) / 4 * Math.PI);

    const rise = puff * 5.2;
    const squatY = Math.round(121 - rise * 0.3);
    main.fill(0);

    // Folded sturdy hind thigh & toes (smooth rounded amphibian silhouette)
    part(() => {
      oval(45, squatY - 12, 24, 18.5, (x, y) => {
        const u = (x - 45) / 24, v = (y - (squatY - 12)) / 18.5;
        return hatch(x, y, 4, 1, 1, 1) === K ? K : ink(0.42 + u * 0.2 + v * 0.3, x, y);
      });
      oval(38, squatY + 5, 19, 4.5, (x, y) => (y < squatY + 4 ? ink(0.24, x, y) : ink(0.55, x, y)));
      seg(23, squatY + 4, 34, squatY + 4, W, 1.5);
    }, K, 3);

    // Plump tree frog torso (smooth curved back line flowing gently into hind thigh!)
    part(() => {
      poly([
        [24, 96], [28, 72 - rise], [45, 53 - rise], [66, 42 - rise], [90, 39 - rise],
        [111, 52 - rise], [116, 70 - rise], [96, 94], [64, 113], [34, 113]
      ], (x, y) => {
        const u = (x - 68) / 50, v = (y - (74 - rise)) / 42;
        const spot1 = (x - 51) * (x - 51) + (y - (66 - rise)) * (y - (66 - rise)) < 38;
        const spot2 = (x - 68) * (x - 68) + (y - (57 - rise)) * (y - (57 - rise)) < 25;
        if (spot1 || spot2) return K;
        if (v < -0.5 && u < 0.2) return ink(0.18, x, y);
        return hatch(x, y, 4, 1, -1, 1) === K ? K : ink(0.38 + u * 0.16 + v * 0.28, x, y);
      });
      // Soft pale underbelly contour
      oval(68, 97 - rise * 0.3, 27, 14, (x, y) => ink(0.12 + Math.max(0, (y - 95) * 0.03), x, y));
      // Nostril & cheerful wide mouth line
      oval(109, 55 - rise, 2, 2, K);
      seg(82, 68 - rise, 114, 66 - rise, K, 2.5);
      // Sunlit crown highlight arc
      seg(61, 46 - rise, 83, 41 - rise, W, 2.5);
    }, K, 3);

    // Grounded front leg
    part(() => {
      seg(73, 85 - rise * 0.4, 78, 118, (x, y) => (x < 76 ? W : ink(0.45, x, y)), 8.2);
      oval(87, 121, 12.2, 5.2, (x, y) => (y < 120 ? ink(0.24, x, y) : ink(0.55, x, y)));
      seg(84, 119, 95, 119, W, 1.5);
    }, K, 2);

    // Big bulging rounded frog eye with horizontal slit pupil
    part(() => {
      const ex = 89, ey = 39 - rise;
      oval(ex, ey, 12.5, 12.5, (x, y) => ink(0.35 + (y - ey) * 0.04, x, y));
      oval(ex + 1.5, ey, 8.6, 8.4 - puff * 0.6, (x, y) => (y < ey ? W : ink(0.24, x, y)));
      oval(ex + 1.5, ey, 5.2, 2.6, K);
      oval(ex - 1, ey - 4, 2.2, 2.2, W);
    }, K, 3);

    // Hero feature: translucent ballooning vocal sac! (clean luminous white contrasting against dark frog body!)
    const sacRX = 13 + puff * 19;
    const sacRY = 9 + puff * 17.5;
    const sacX = 98 + puff * 5.8;
    const sacY = 78 + puff * 8.6;
    part(() => {
      oval(sacX, sacY, sacRX, sacRY, (x, y) => {
        const u = (x - sacX) / sacRX, v = (y - sacY) / sacRY;
        // Delicate translucent membrane shading around bottom-right rim only
        const rim = Math.hypot(u, v);
        let d = Math.max(0, (u * 0.45 + v * 0.55) * 0.52) + Math.max(0, rim - 0.72) * 0.65;
        if (Math.hypot(u + 0.35, v + 0.35) < 0.46) return W;
        return ink(d, x, y);
      });
      if (puff > 0.35) {
        oval(sacX - sacRX * 0.32, sacY - sacRY * 0.3, Math.max(3, sacRX * 0.24), Math.max(2.5, sacRY * 0.19), W);
        // Subtle taut stretch fold underneath
        seg(sacX - sacRX * 0.28, sacY + sacRY * 0.42, sacX + sacRX * 0.42, sacY + sacRY * 0.54, K, 1.5);
      }
    }, K, 3);

    // Pulsing croak soundwave arcs bouncing outward on inflation
    cur = main;
    if (t >= 4 && t <= 18) {
      const p = (t - 4) / 14;
      const rad = 26 + p * 18;
      for (let k = -4; k <= 4; k++) {
        const ang = 0.05 + k * 0.16;
        const wx = Math.round(101 + Math.cos(ang) * rad);
        const wy = Math.round(81 + Math.sin(ang) * rad);
        if (wx <= N - 11 && wy >= 12 && wy <= N - 11) {
          oval(wx, wy, p < 0.6 ? 2.0 : 1.4, p < 0.6 ? 2.0 : 1.4, K);
          if (p < 0.55) px(wx, wy, W);
        }
      }
      if (p < 0.55) {
        for (let k = -2; k <= 2; k++) {
          const ang = 0.05 + k * 0.2;
          const wx = Math.round(101 + Math.cos(ang) * (rad - 9));
          const wy = Math.round(81 + Math.sin(ang) * (rad - 9));
          oval(wx, wy, 1.5, 1.5, K);
          px(wx, wy, W);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frog_vocal_sac_mono;
},
function(){
const feather_cape_pauldron_mono = (() => {
  // 白い羽根が重なる翼の肩鎧 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawFeather(bx, by, tx, ty, w, underTier) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const mx = bx + dx * 0.58, my = by + dy * 0.58;
    part(() => {
      poly([
        [bx, by],
        [mx + nx * w, my + ny * w],
        [tx, ty],
        [mx - nx * w * 0.72, my - ny * w * 0.72]
      ], (x, y) => {
        const side = ((x - bx) * nx + (y - by) * ny) / w;
        // Pure snow-white feather top vane with delicate light barb edge underside
        if (side < -0.22) {
          return ink(underTier ? 0.24 : 0.14, x, y);
        }
        if (underTier && side < 0.05) return ink(0.10, x, y);
        return W;
      });
      // Central engraved quill rachis
      seg(bx + dx * 0.12, by + dy * 0.12, tx - dx * 0.08, ty - dy * 0.08, K, 1.5);
      // Subtle angled feather barb notch lines
      seg(bx + dx * 0.4, by + dy * 0.4, mx + nx * w * 0.72, my + ny * w * 0.72, K, 1);
      seg(bx + dx * 0.65, by + dy * 0.65, mx + nx * w * 0.42, my + ny * w * 0.42, K, 1);
    }, K, 2);
  }

  function drawStar(sx, sy, r) {
    if (r < 2) return;
    const x0 = Math.round(sx), y0 = Math.round(sy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x0 + i, y0 - 1, K); px(x0 + i, y0 + 1, K);
      px(x0 - 1, y0 + i, K); px(x0 + 1, y0 + i, K);
    }
    for (let i = -r; i <= r; i++) { px(x0 + i, y0, W); px(x0, y0 + i, W); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    const glintX = ((f % 36) / 36) * 116 + 12;
    main.fill(0);

    // Dark leather fastening strap peeking under lower plate
    part(() => {
      poly([[33, 110], [60, 129], [55, 134], [29, 115]], (x, y) => (hatch(x, y, 3, 1, 1, 2) === K ? K : ink(0.65, x, y)));
      oval(49, 126, 4.0, 3.2, W);
      px(49, 126, K);
    }, K, 2);

    // Back tier: long primary white wing feathers rippling smoothly in wind
    const outerTips = [
      [78, 35, 132, 23, 10.2],
      [83, 49, 138, 43, 9.8],
      [83, 64, 136, 64, 9.4],
      [78, 79, 130, 82, 8.8],
      [71, 92, 116, 99, 8.4]
    ];
    for (let i = 0; i < outerTips.length; i++) {
      const f0 = outerTips[i];
      const wave = Math.sin(ph - i * 0.65) * 4.5;
      drawFeather(f0[0], f0[1], f0[2], f0[3] + wave, f0[4], true);
    }

    // Mid tier: overlapping crisp bright feathers
    const midTips = [
      [62, 53, 109, 36, 9.8],
      [67, 66, 111, 57, 9.4],
      [67, 79, 107, 75, 8.8],
      [62, 92, 95, 94, 8.4]
    ];
    for (let i = 0; i < midTips.length; i++) {
      const f0 = midTips[i];
      const wave = Math.sin(ph - i * 0.65 - 0.5) * 2.5;
      drawFeather(f0[0], f0[1], f0[2], f0[3] + wave, f0[4], false);
    }

    // Lower articulated steel lame plate
    part(() => {
      poly([
        [18, 108], [32, 85], [78, 94], [71, 120], [32, 127]
      ], (x, y) => {
        const u = (x - 18) / 60, v = (y - 85) / 42;
        if (Math.abs(x - glintX) < 5) return W;
        return hatch(x, y, 4, 1, -1, 1) === K ? K : ink(0.38 + u * 0.25 + v * 0.25, x, y);
      });
      seg(21, 113, 69, 119, W, 2.5);
      seg(21, 115, 69, 121, K, 1.5);
    }, K, 3);

    // Main curved polished silver shoulder dome (high contrast steel gradient + rivets + sapphire clasp)
    part(() => {
      poly([
        [20, 82], [32, 54], [62, 47], [83, 66], [78, 102], [44, 110], [23, 101]
      ], (x, y) => {
        const u = (x - 20) / 63, v = (y - 47) / 63;
        if (Math.abs((x + y * 0.4) - glintX) < 5.5) return W;
        if (u > 0.45 && v > 0.4) return hatch(x, y, 4, 1, 1, 2) === K ? K : ink(0.66, x, y);
        return ink(0.22 + u * 0.34 + v * 0.32, x, y);
      });
      // Ornate double-engraved gold border trim
      seg(30, 56, 62, 48, W, 3.5);
      seg(62, 48, 82, 66, W, 3);
      seg(23, 98, 76, 101, W, 3);
      seg(23, 101, 76, 104, K, 1.5);
      // Rivets
      for (const rx of [30, 46, 64]) {
        oval(rx, 95, 2.5, 2.5, K);
        px(rx - 1, 94, W);
      }
      // Curved steel highlight arc
      seg(32, 66, 51, 59, W, 3.5);
      seg(30, 75, 44, 71, W, 2.5);
      // Clasp gem bezel (dark-set sapphire sparkling brightly)
      oval(64, 68, 8.8, 8.8, K);
      oval(64, 68, 6.4, 6.4, W);
      oval(64, 68, 4.6, 4.6, K);
      oval(63, 67, 2.2, 2.2, W);
    }, K, 3);

    // Sparkle glints on clasp jewel & wingtip
    const t = f % 24;
    if (t < 8) {
      const r = [0, 2, 4, 5, 3, 2, 0, 0][t];
      if (r > 0) drawStar(62, 66, r);
    }
    if (f >= 24 && f <= 30) {
      drawStar(131, 23 + Math.round(Math.sin(ph) * 2), 3);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return feather_cape_pauldron_mono;
},
function(){
const clipboard_diff_check_ui_mono = (() => {
  // 内容一致を確認する二重書類UI 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const scanY = f < 36 ? 21 + Math.round((f / 35) * 107) : -99;
    const donePulse = f >= 32 && f <= 46 ? Math.sin((f - 32) / 14 * Math.PI) : 0;
    main.fill(0);

    // Back document sheet (lightly hatched grey so front bright sheet leaps forward!)
    part(() => {
      rect(23, 18, 76, 97, (x, y) => {
        if (x < 26 || y < 21) return W;
        if (x >= 94 || y >= 110) return ink(0.42, x, y);
        return hatch(x, y, 5, 1, -1, 1) === K ? K : ink(0.14, x, y);
      });
      // Header bar & text rows
      rect(32, 29, 41, 7, K);
      rect(34, 31, 37, 2, W);
      for (let i = 0; i < 6; i++) {
        const ly = 46 + i * 11;
        const near = scanY >= 18 && Math.abs(ly - scanY) < 8;
        rect(32, ly, i === 5 ? 28 : 46, 5, near ? K : ink(0.55, 32, ly));
        if (near) rect(33, ly + 1, (i === 5 ? 26 : 44), 3, W);
      }
    }, K, 3);

    // Foreground bright white document sheet with dog-ear corner fold
    const x0 = 48, y0 = 34, w = 78, h = 99;
    part(() => {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x - (x0 + w - 18) + (y0 + 16 - y) > 16) continue;
          let col = W;
          if (x >= x0 + w - 5 || y >= y0 + h - 5) col = ink(0.26, x, y);
          else if (y > y0 + h - 12) col = ink(0.08, x, y);
          // Crisp Bayer trailing wake behind active scan bar
          if (scanY >= 34 && y >= scanY - 11 && y < scanY) {
            const fade = (y - (scanY - 11)) / 11;
            col = bay(x, y) < 0.14 + fade * 0.28 ? K : W;
          }
          px(x, y, col);
        }
      }
      // Dog-ear folded upper-right triangle
      for (let j = 0; j < 17; j++) {
        for (let i = 0; i <= j; i++) {
          const dx = x0 + w - 18 + i, dy = y0 + 2 + j;
          if (i === j || i === 0 || j === 16) px(dx, dy, K);
          else px(dx, dy, ink(0.24, dx, dy));
        }
      }
      // Crisp document header block
      rect(x0 + 9, y0 + 14, 39, 7, K);
      rect(x0 + 11, y0 + 16, 20, 2, W);
      // Matching body lines turning solid verified black-framed bars as scan passes!
      const widths = [58, 50, 60, 44, 55, 34];
      for (let i = 0; i < widths.length; i++) {
        const ly = y0 + 30 + i * 11;
        const passed = scanY >= ly || f >= 36;
        const near = scanY >= 34 && Math.abs(ly - scanY) < 8;
        if (near) {
          rect(x0 + 9, ly, widths[i], 5, K);
          rect(x0 + 11, ly + 1, widths[i] - 4, 3, W);
        } else if (passed) {
          rect(x0 + 9, ly, widths[i], 5, K);
        } else {
          rect(x0 + 9, ly, widths[i], 5, (x, y) => ink(0.45, x, y));
        }
      }
    }, K, 3);

    // Bold horizontal engraved scan beam sweeping smoothly top -> bottom
    cur = main;
    if (scanY >= 19 && scanY <= 131) {
      const lx0 = scanY < 34 ? 19 : 19;
      const lx1 = scanY < 34 ? 102 : 129;
      rect(lx0, scanY - 3, lx1 - lx0 + 1, 7, K);
      rect(lx0 + 2, scanY - 1, lx1 - lx0 - 3, 3, W);
      // Crisp endpoint chevrons
      oval(lx0 - 1, scanY, 3.2, 3.2, K); px(lx0 - 1, scanY, W);
      oval(lx1 + 1, scanY, 3.2, 3.2, K); px(lx1 + 1, scanY, W);
    }

    // Bottom-right circular verification check badge pulsing brightly at completion
    const gx = 121, gy = 124;
    part(() => {
      const r = 13.0 + donePulse * 2.4;
      oval(gx, gy, r, r, (x, y) => {
        if (donePulse > 0.35 && Math.hypot(x - gx, y - gy) < r - 3) return K;
        return y < gy - 4 ? ink(0.75, x, y) : K;
      });
      // Outer rim ring highlight
      for (let a = 0; a < 48; a++) {
        const ang = a * Math.PI * 2 / 48;
        if (ang > 3.1 && ang < 5.1) px(gx + Math.cos(ang) * (r - 2.2), gy + Math.sin(ang) * (r - 2.2), W);
      }
      // Bold crisp white checkmark
      seg(gx - 5, gy, gx - 2, gy + 4, W, 3.2);
      seg(gx - 2, gy + 4, gx + 6, gy - 4, W, 3.2);
    }, K, 3);

    // Completion sparkle star
    if (donePulse > 0.45) {
      const sx = gx + 14, sy = gy - 14;
      const r = 5;
      for (let i = -r - 1; i <= r + 1; i++) {
        px(sx + i, sy - 1, K); px(sx + i, sy + 1, K);
        px(sx - 1, sy + i, K); px(sx + 1, sy + i, K);
      }
      for (let i = -r; i <= r; i++) { px(sx + i, sy, W); px(sx, sy + i, W); }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clipboard_diff_check_ui_mono;
},
function(){
const dialogue_skip_fast_ui_mono = (() => {
  // 会話を早送りする二重羽根矢印UI 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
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
  function roundRect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (i - r + 0.5) ** 2 + (j - r + 0.5) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (j - r + 0.5) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (i - r + 0.5) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) px(x0 + i, y0 + j, c);
      }
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawWingArrow(cx, cy, minX, maxX) {
    const pts = [
      [cx - 22, cy - 23],
      [cx - 4, cy - 23],
      [cx + 19, cy],
      [cx - 4, cy + 23],
      [cx - 22, cy + 23],
      [cx - 4, cy + 7],
      [cx + 2, cy],
      [cx - 4, cy - 7]
    ];
    part(() => {
      poly(pts, (x, y) => {
        if (x < minX || x > maxX) return 0;
        if (y <= cy - 8) return W;
        if (y >= cy + 12) return ink(0.18, x, y);
        return W;
      });
    }, K, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f % 24;
    let slide = 0, streak = false, nudge = 0;
    if (t < 6) { slide = t * 2.1; streak = t >= 2; nudge = t >= 2 && t <= 4 ? 2 : 0; }
    else if (t < 11) { slide = (11 - t) * 0.8; }
    else if (t < 17) { slide = (t - 11) * 2.5; streak = t >= 12; nudge = t >= 13 && t <= 15 ? 2 : 0; }
    else { slide = Math.max(0, (23 - t) * 0.7); }

    const bx = 15 + nudge, by = 32, bw = 124, bh = 90;
    main.fill(0);

    // Chunky beveled 3D button lower thickness skirt (rich dark woodcut hatch)
    part(() => {
      roundRect(bx, by + 11, bw, bh - 4, 22, (x, y) => {
        return hatch(x, y, 3, 1, 1, 2) === K ? K : ink(0.84, x, y);
      });
    }, K, 3);

    // Main rounded orange button face (rich engraved gradient + glossy top bevel)
    part(() => {
      roundRect(bx, by, bw, bh - 12, 22, (x, y) => {
        const v = (y - by) / (bh - 12);
        const u = (x - bx) / bw;
        if (y <= by + 6 && x >= bx + 20 && x <= bx + bw - 20) return W;
        const d = 0.22 + v * 0.46 + u * 0.08;
        if (v > 0.65) return hatch(x, y, 4, 1, -1, 1) === K ? K : ink(d, x, y);
        return ink(d, x, y);
      });
      // Glossy bevel rim highlight strip
      for (let x = bx + 24; x <= bx + bw - 24; x++) {
        px(x, by + 4, W);
        px(x, by + 5, W);
        if (x > bx + 32 && x < bx + bw - 48) px(x, by + 7, W);
      }
      // Subtle lower bevel dark rim
      for (let x = bx + 22; x <= bx + bw - 22; x++) {
        px(x, by + bh - 15, K);
      }
    }, K, 3);

    // Trailing speed streaks behind sliding chevrons
    cur = main;
    if (streak) {
      const sy = by + 39;
      for (let i = 0; i < 15; i++) {
        const sx = bx + 16 + i;
        if (sx < bx + bw - 14) {
          px(sx, sy - 14, W); px(sx, sy - 13, W); px(sx, sy - 12, K);
          px(sx - 4, sy + 13, W); px(sx - 4, sy + 14, W); px(sx - 4, sy + 15, K);
        }
      }
    }

    // Twin bold white winged chevron arrows sliding sharply right
    const cy = by + 39;
    drawWingArrow(bx + 46 + Math.round(slide * 0.72), cy, bx + 9, bx + bw - 10);
    drawWingArrow(bx + 78 + Math.round(slide), cy, bx + 9, bx + bw - 10);

    // Crisp corner sparkle star on the second beat
    cur = main;
    if (t >= 13 && t <= 16) {
      const gx = bx + bw - 18, gy = by + 16;
      for (let i = -5; i <= 5; i++) {
        px(gx + i, gy - 1, K); px(gx + i, gy + 1, K);
        px(gx - 1, gy + i, K); px(gx + 1, gy + i, K);
      }
      for (let i = -4; i <= 4; i++) { px(gx + i, gy, W); px(gx, gy + i, W); }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dialogue_skip_fast_ui_mono;
}
]);
