window.pixelBatch("6711-16bit",[
function(){
const wooden_apiary_hive_box_16bit = (() => {
  // 木製の養蜂巣箱　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#231914"), y0: rgb("#b8861e"), y1: rgb("#e6b638"), y2: rgb("#f8d868"), y3: rgb("#fff0a8"),
    r0: rgb("#5c261c"), r1: rgb("#9e422e"), r2: rgb("#d16242"), r3: rgb("#ee8e68"),
    w0: rgb("#422818"), w1: rgb("#7d4f28"), w2: rgb("#b87c44"),
    g0: rgb("#265928"), g1: rgb("#4c943c"), g2: rgb("#82cc58"),
    f1: rgb("#ff8ba8"), f2: rgb("#9ce0ff"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  // Bake static apiary hive + garden flowers
  const base = new Uint32Array(S * S);
  T = base;
  // Lush grass base mound
  ell(34, 54, 23, 5.5, P.g1);
  ell(34, 56, 20, 3.8, P.g0);
  // Wooden hive legs
  rect(20, 48, 5, 7, P.w0); rect(43, 48, 5, 7, P.w0);
  // Stacked pastel yellow hive boxes with bevel seams
  for (const [by, h] of [[37, 12], [26, 11]]) {
    rect(18, by, 32, h, P.y2);
    rect(18, by, 6, h, P.y3);
    rect(44, by, 6, h, P.y0);
    rect(18, by + h - 2, 32, 2, P.y1);
    rect(18, by + h - 1, 32, 1, P.w0);
    // Finger grip handle slot on center front
    rect(29, by + 3, 10, 2, P.y0);
    px(30, by + 3, P.w0);
  }
  // Dark hive entrance slot & wooden landing board porch
  rect(23, 45, 22, 3, P.K);
  rect(20, 47, 28, 3, P.w2);
  rect(20, 49, 28, 1, P.w0);
  // Cute pitched gable roof over hive boxes
  poly([[13, 27], [34, 12], [55, 27]], P.r2);
  poly([[34, 12], [55, 27], [38, 27]], P.r1);
  poly([[13, 27], [34, 12], [34, 16], [17, 27]], P.r3);
  rect(13, 26, 42, 2, P.r0);
  // Garden daisies & tulips nestled beside hive
  for (const [fx, fy, c] of [[15, 51, P.f1], [19, 53, P.W], [50, 52, P.f2], [54, 49, P.f1]]) {
    px(fx, fy + 2, P.g2); px(fx, fy + 3, P.g0);
    px(fx - 1, fy, c); px(fx + 1, fy, c); px(fx, fy - 1, c); px(fx, fy + 1, c); px(fx, fy, P.y3);
  }
  rim(base, P.K);

  function drawBee(x, y, flap) {
    const bx = Math.round(x), by = Math.round(y);
    px(bx - 1, by - (flap ? 2 : 1), P.W);
    px(bx + 1, by - (flap ? 2 : 1), P.W);
    px(bx - 1, by, P.y2); px(bx, by, P.K); px(bx + 1, by, P.y2); px(bx + 2, by, P.K);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    // Two cute honeybees buzzing in smooth figure-8 paths!
    const a1 = f * Math.PI * 2 / N;
    const x1 = 15 + Math.sin(a1) * 6;
    const y1 = 38 + Math.sin(a1 * 2) * 4;
    drawBee(x1, y1, f % 4 < 2);

    const a2 = a1 + Math.PI * 0.7;
    const x2 = 52 + Math.sin(a2) * 6;
    const y2 = 34 + Math.cos(a2 * 2) * 5;
    drawBee(x2, y2, f % 4 >= 2);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_apiary_hive_box_16bit;
},
function(){
const silver_rapier_guard_16bit = (() => {
  // 籠柄の銀の細身レイピア　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1a1826"), s0: rgb("#424f6b"), s1: rgb("#7487aa"), s2: rgb("#adc0de"),
    s3: rgb("#dce8fa"), W: rgb("#ffffff"), g0: rgb("#2d2240"), g1: rgb("#5c4470"),
    cy: rgb("#9ce8ff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 0.8) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  // Bake crisp diagonal silver rapier
  const base = new Uint32Array(S * S);
  T = base;
  // Leather-wrapped diagonal grip
  seg(12, 56, 22, 46, P.g0, 2.0);
  seg(12, 55, 21, 46, P.g1, 0.9);
  for (let i = 0; i < 4; i++) px(14 + i * 2, 53 - i * 2, P.s1);
  // Faceted silver pommel cap
  ell(11, 56, 3.0, 3.0, (u, v) => u + v < -0.2 ? P.W : u + v < 0.4 ? P.s2 : P.s0);

  // Elegant slender steel blade extending diagonally up-right
  for (let i = 0; i <= 54; i++) {
    const t = i / 54;
    const x = 23 + t * 35;
    const y = 45 - t * 35;
    const hw = 1.9 * (1 - t * 0.72);
    px(x - hw * 0.6, y - hw * 0.6, P.W);
    px(x, y, t > 0.85 ? P.W : P.s3);
    px(x + hw * 0.6, y + hw * 0.6, P.s1);
  }

  // Swept silver filigree basket guard arcs & quillons!
  seg(19, 36, 31, 48, P.s2, 1.4);
  seg(18, 37, 30, 49, P.s0, 0.6);
  // Decorative curled finials on crossguard tips
  ell(18, 35, 2.2, 2.2, P.s3); ell(32, 49, 2.2, 2.2, P.s1);
  // Swept basket bow bars wrapping neatly around grip
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const a = t * Math.PI;
    const bx1 = 19 + Math.sin(a) * -8.5 + t * 1.5;
    const by1 = 49 - Math.cos(a) * 9.5;
    px(bx1, by1, P.s3); px(bx1 + 1, by1 + 1, P.s1);
    const bx2 = 24 + Math.sin(a) * -5.0;
    const by2 = 43 - Math.cos(a) * 6.5;
    px(bx2, by2, P.s2);
  }
  // Ornate central cup guard shell
  ell(25, 43, 5.2, 4.4, (u, v) => u + v < -0.1 ? P.W : u + v < 0.4 ? P.s2 : P.s0);
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    // Traveling gleaming silver-cyan flash slicing rapidly up the blade to the tip!
    if (f < 28) {
      const t = f / 28;
      const gx = Math.round(25 + t * 32);
      const gy = Math.round(43 - t * 32);
      for (let k = -2; k <= 2; k++) {
        px(gx + k, gy - k, Math.abs(k) < 1 ? P.W : P.cy);
      }
      if (t > 0.8) {
        const r = Math.round((1 - Math.abs(t - 0.9) * 10) * 4);
        if (r > 0) {
          px(57, 11, P.W);
          for (let k = 1; k <= r; k++) {
            px(57 - k, 11, k === r ? P.cy : P.W);
            px(57 + k, 11, k === r ? P.cy : P.W);
            px(57, 11 - k, k === r ? P.cy : P.W);
            px(57, 11 + k, k === r ? P.cy : P.W);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return silver_rapier_guard_16bit;
},
function(){
const ripe_pomegranate_split_16bit = (() => {
  // 宝石粒の真っ赤なザクロ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#261018"), r0: rgb("#591020"), r1: rgb("#961c32"), r2: rgb("#cc3444"),
    r3: rgb("#f0666c"), p0: rgb("#d8b698"), p1: rgb("#f7e8d0"),
    j0: rgb("#6e0a24"), j1: rgb("#b8183a"), j2: rgb("#ff3b62"), j3: rgb("#ffa8b8"), W: rgb("#fff8fc")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  const seeds = [
    [32, 34], [38, 33], [43, 36], [30, 40], [36, 39], [42, 41],
    [33, 45], [39, 45], [45, 44], [36, 50], [42, 49]
  ];
  // Bake static ripe split pomegranate
  const base = new Uint32Array(S * S);
  T = base;
  // Fluted calyx crown at top
  poly([[28, 17], [30, 10], [33, 15], [34, 9], [36, 15], [39, 10], [40, 17]], P.r1);
  poly([[28, 17], [30, 12], [33, 16]], P.r2);
  // Plump deep crimson outer globe
  ell(34, 38, 22, 20.5, (u, v) => {
    const s = 0.56 - 0.36 * u - 0.38 * v;
    return s < 0.24 ? P.r0 : s < 0.5 ? P.r1 : s < 0.78 ? P.r2 : P.r3;
  });
  // Glossy left skin highlight
  ell(21, 30, 4.2, 6.2, P.r3);
  ell(20, 29, 2.2, 3.2, P.j3);

  // Split cream pith cavity revealing ruby jewel aril seeds!
  poly([[26, 32], [36, 26], [49, 31], [52, 44], [43, 55], [30, 52], [25, 42]], P.p1);
  poly([[27, 33], [36, 28], [47, 32], [50, 43], [42, 53], [31, 50], [27, 42]], P.p0);
  for (const [sx, sy] of seeds) {
    ell(sx, sy, 3.2, 3.0, (u, v) => {
      const d = 0.55 - 0.4 * u - 0.4 * v;
      return d < 0.25 ? P.j0 : d < 0.58 ? P.j1 : d < 0.86 ? P.j2 : P.j3;
    });
    px(sx - 1, sy - 1, P.W);
  }
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const dy = Math.round(Math.sin(f * Math.PI * 2 / N) * 1.1);
    for (let y = 1; y < S - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 0; x < S; x++) {
        const c = base[sy * S + x];
        if (c) out[y * S + x] = c;
      }
    }
    T = out;
    // Sequential jewel glints sparkling on ruby aril seeds
    const spots = [[0, 0], [4, 12], [8, 24], [6, 36]];
    for (const [idx, at] of spots) {
      const t = (f - at + 48) % 48;
      if (t < 8) {
        const [sx, sy] = seeds[idx];
        const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
        if (r > 0) {
          const gx = sx, gy = sy + dy;
          px(gx, gy, P.W);
          for (let k = 1; k <= r; k++) {
            px(gx - k, gy, P.j3); px(gx + k, gy, P.j3); px(gx, gy - k, P.j3); px(gx, gy + k, P.j3);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ripe_pomegranate_split_16bit;
},
function(){
const forged_garden_trowel_16bit = (() => {
  // 鍛造の園芸スコップ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#16151e"), m0: rgb("#232734"), m1: rgb("#3e465c"), m2: rgb("#6a7694"), m3: rgb("#b8c8e2"),
    W: rgb("#ffffff"), w0: rgb("#522c18"), w1: rgb("#8a4f28"), w2: rgb("#c27b42"), w3: rgb("#e6ad6e"),
    d0: rgb("#3b2618"), d1: rgb("#6e482c"), g0: rgb("#9e7a48")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  const base = new Uint32Array(S * S);
  T = base;
  // Diagonal wrist hanging loop at bottom-left handle end
  ell(12, 56, 3.2, 3.2, P.g0);
  ell(12, 56, 1.4, 1.4, 0);
  // Turned warm wooden handle grip angled diagonally
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const x = 14 + t * 14, y = 54 - t * 14;
    const r = 3.2 + Math.sin(t * Math.PI) * 1.3;
    ell(x, y, r, r, P.w1);
    px(x - 1.5, y - 1.5, P.w3); px(x - 0.5, y - 1, P.w2);
    px(x + 1.5, y + 1.5, P.w0);
  }
  // Brass ferrule collar joining wood grip to forged steel tang
  seg(28, 40, 32, 36, P.g0, 3.2);
  seg(27, 39, 31, 35, P.w3, 1.1);
  // Forged steel curved neck tang
  seg(32, 36, 37, 31, P.m1, 2.0);
  seg(31, 35, 36, 30, P.m2, 0.8);
  // Broad concave pointed forged steel trowel scoop blade!
  for (let v = 0; v <= 26; v += 0.4) {
    const t = v / 26;
    const hw = 11.2 * Math.pow(1 - t, 0.72) * (t < 0.14 ? 0.5 + t * 3.5 : 1);
    for (let u = -hw; u <= hw; u += 0.4) {
      const ca = 0.707, sa = -0.707;
      const x = 36 + v * ca - u * sa;
      const y = 32 + v * sa + u * ca;
      const n = u / Math.max(1, hw);
      let c = Math.abs(n) > 0.78 ? P.m3 : n < -0.15 ? P.m1 : n < 0.35 ? P.m0 : P.m2;
      if (Math.abs(n) < 0.12) c = P.m2; // forged spine ridge
      px(x, y, c);
    }
  }
  // Tiny organic soil crumb speck clinging to blade tip
  ell(52, 18, 2.2, 1.6, P.d1);
  px(53, 18, P.d0);
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    // Small soil crumbs gently tumbling off tip
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      if (u > 0.1 && u < 0.9) {
        const dx = 52 + k * 2 - Math.sin(u * Math.PI) * 1.5;
        const dy = 21 + u * 26;
        if (dy < 58) { px(dx, dy, P.d1); px(dx + 1, dy + 1, P.d0); }
      }
    }
    // Sharp gleaming highlight sweep sliding along beveled iron blade edge
    if (f < 22) {
      const t = f / 22;
      const gx = Math.round(35 + t * 18);
      const gy = Math.round(28 - t * 14);
      px(gx, gy, P.W);
      px(gx - 1, gy, P.m3); px(gx + 1, gy, P.m3);
      px(gx, gy - 1, P.m3); px(gx, gy + 1, P.m3);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return forged_garden_trowel_16bit;
},
function(){
const teacup_mimic_imp_16bit = (() => {
  // ティーカップのいたずら妖精　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#201528"), w0: rgb("#b8c2d4"), w1: rgb("#e6ecf6"), w2: rgb("#ffffff"),
    g0: rgb("#9c7222"), g1: rgb("#ecc44e"), p0: rgb("#381c5c"), p1: rgb("#663499"), p2: rgb("#9b5ed6"),
    f0: rgb("#d84c7c"), f1: rgb("#ff9cb8"), lf: rgb("#4ca452"), eye: rgb("#ffe04a"),
    h0: rgb("#d8ccb4"), h1: rgb("#fff8e8")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const peek = 0.45 + 0.55 * (0.5 - 0.5 * Math.cos(a));
    const lift = Math.round(peek * 10.5);
    const look = Math.round(Math.sin(a * 2) * 2.4);

    const buf = new Uint32Array(S * S);
    T = buf;

    // Matching porcelain saucer resting steadily beneath cup
    ell(32, 54, 23.5, 5.8, (u, v) => v > 0.25 ? P.w0 : P.w2);
    ell(32, 53, 22.5, 4.8, (u, v) => v > 0.4 ? P.w0 : Math.hypot(u, v) > 0.86 ? P.g1 : P.w1);

    // Ornate curved porcelain teacup handle on right
    ell(49, 41, 6.8, 7.2, (u, v) => {
      const d = u * u + v * v;
      if (d < 0.34) return 0;
      return u + v < -0.1 ? P.w2 : u + v < 0.4 ? P.g1 : P.w0;
    });

    // Dark interior rim peeking behind imp
    ell(32, 33, 17.5, 4.5, P.p0);

    // Mischievous little violet imp peeking eyes & tiny horns above cup rim!
    const iy = 34 - Math.round(peek * 7.5);
    ell(32, iy, 12.8, 8.2, (u, v) => v > 0.4 ? P.p0 : u < -0.2 ? P.p2 : P.p1);
    // Twin curved ivory horns
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        px(32 + side * (7.8 + k * 0.4), iy - 4 - k, P.h1);
        px(32 + side * (7.1 + k * 0.4), iy - 4 - k, P.h0);
      }
    }
    // Glowing mischievous yellow eyes darting left and right!
    for (const side of [-1, 1]) {
      const ex = 32 + side * 4.8 + look;
      ell(ex, iy - 1, 2.4, 2.7, P.eye);
      px(ex + (look > 0 ? 1 : -1), iy - 1, P.K);
    }

    // White floral porcelain teacup front bowl
    for (let y = 33; y <= 53; y++) {
      const t = (y - 33) / 20;
      const hw = 17.8 * (1 - t * t * 0.36);
      for (let x = Math.floor(32 - hw); x <= Math.ceil(32 + hw); x++) {
        const u = (x - 32) / hw;
        px(x, y, y < 35 ? P.g1 : u < -0.35 ? P.w2 : u < 0.35 ? P.w1 : P.w0);
      }
    }
    // Delicate painted pink rosebud floral pattern on porcelain cup
    for (const [fx, fy] of [[24, 42], [32, 44], [40, 41]]) {
      px(fx - 2, fy + 1, P.lf); px(fx + 2, fy + 1, P.lf);
      px(fx - 1, fy, P.f0); px(fx + 1, fy, P.f0); px(fx, fy - 1, P.f1); px(fx, fy + 1, P.f0); px(fx, fy, P.f1);
    }

    // Lifted porcelain teacup lid hovering tilted over imp!
    const ly = 26 - lift;
    const tilt = Math.round(peek * 2);
    ell(32, ly, 18.2, 4.8, (u, v) => {
      if (Math.hypot(u, v) > 0.85) return P.g1;
      return v < -0.1 ? P.w2 : P.w1;
    });
    ell(32 + tilt * 0.4, ly - 5, 4.0, 2.6, P.g1);
    px(31 + tilt * 0.4, ly - 6, P.w2);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return teacup_mimic_imp_16bit;
},
function(){
const potter_shaping_vase_16bit = (() => {
  // ろくろで壺を挽く陶芸家　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#221718"), sk0: rgb("#d49678"), sk1: rgb("#f6c4a4"), sk2: rgb("#ffe0c8"), cheek: rgb("#f58a92"),
    h0: rgb("#38231a"), h1: rgb("#633f2e"), h2: rgb("#8f6045"),
    sh0: rgb("#c2b8a8"), sh1: rgb("#ece4d4"), sh2: rgb("#fffbf0"),
    a0: rgb("#365432"), a1: rgb("#5c844c"), a2: rgb("#88b06c"),
    c0: rgb("#6e3622"), c1: rgb("#a85838"), c2: rgb("#d47e54"), c3: rgb("#f0ae80"),
    wh0: rgb("#3c4452"), wh1: rgb("#667085"), wh2: rgb("#9aa5b8")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 0.7);
    const hand = Math.sin(a * 2) * 0.9;
    const buf = new Uint32Array(S * S);
    T = buf;

    // Potter head & warm brown hair bun behind
    ell(34, 21 + bob, 10.5, 9.5, (u, v) => v < -0.3 || Math.abs(u) > 0.6 ? P.h1 : P.sk1);
    ell(34, 12 + bob, 9.8, 4.8, (u, v) => v < -0.2 ? P.h2 : u > 0.4 ? P.h0 : P.h1);
    ell(34, 22.5 + bob, 8.2, 6.8, (u, v) => v > 0.6 ? P.sk0 : u < -0.2 && v < 0 ? P.sk2 : P.sk1);
    // Cute serene eyes, blush & gentle smile
    const blink = f >= 32 && f <= 35;
    for (const side of [-1, 1]) {
      const ex = 34 + side * 3.8;
      if (blink) { px(ex - 1, 22 + bob, P.K); px(ex, 22 + bob, P.K); }
      else { rect(ex - 1, 21 + bob, 2, 2, P.K); px(ex - 1, 21 + bob, P.sh2); }
      px(ex + side * 1.5, 24 + bob, P.cheek);
    }
    px(33, 25 + bob, P.K); px(34, 26 + bob, P.K); px(35, 25 + bob, P.K);
    // Cream linen shirt torso & olive-green potter's apron
    rect(21, 30 + bob, 26, 17, P.sh1);
    rect(21, 30 + bob, 4, 14, P.sh2);
    rect(43, 30 + bob, 4, 14, P.sh0);
    rect(25, 31 + bob, 18, 16, P.a1);
    rect(25, 31 + bob, 4, 16, P.a2);
    rect(39, 31 + bob, 4, 16, P.a0);
    // Apron strap bands
    rect(25, 29 + bob, 3, 4, P.a2); rect(40, 29 + bob, 3, 4, P.a0);

    // Spinning slate potter's wheel plinth & disc
    rect(19, 55, 30, 3, P.wh0);
    ell(34, 53, 20.5, 5.2, (u, v) => v > 0.2 ? P.wh0 : P.wh1);
    ell(34, 51.5, 19.5, 4.4, (u, v) => {
      const ang = Math.atan2(v, u) + a * 3;
      return Math.sin(ang * 3) > 0.55 ? P.wh2 : P.wh1;
    });

    // Spinning wet terracotta clay vase centered on wheel!
    const vWob = Math.sin(a * 4) * 0.5;
    for (let y = 37; y <= 51; y++) {
      const t = (y - 37) / 14;
      const hw = 4.6 + Math.sin(t * Math.PI * 0.92) * 5.2 + vWob * (t < 0.6 ? 0.5 : 0.2);
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const u = (x - 34) / hw;
        // Spinning horizontal throw-rings gliding smoothly upward
        const ring = ((y - Math.floor(f / 3)) % 3 === 0);
        let c = u < -0.45 ? P.c3 : u < 0.0 ? P.c2 : u < 0.5 ? P.c1 : P.c0;
        if (ring && u > -0.6 && u < 0.6) c = u < 0 ? P.c1 : P.c0;
        px(x, y, c);
      }
    }
    ell(34, 37, 4.8, 1.5, P.c0);
    ell(34, 37, 3.2, 0.8, P.K);

    // Potter's clay-dusted arms & hands cupping both sides of spinning vase!
    for (const side of [-1, 1]) {
      const hx = 34 + side * (9.5 - hand * 0.4);
      const hy = 44 + hand * 0.4;
      ell(34 + side * 14, 40 + bob, 3.6, 5.2, side < 0 ? P.sh2 : P.sh0);
      ell(hx, hy, 3.2, 2.8, side < 0 ? P.sk1 : P.sk0);
      // Little clay smudges on fingertips
      px(hx - side * 1.5, hy, P.c2);
    }

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Tiny wet clay flecks / spin motion ticks flanking wheel edge
    const tick = f % 12 < 6;
    px(11, 51 + (tick ? 0 : 1), P.wh2);
    px(56, 52 + (tick ? 1 : 0), P.wh2);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return potter_shaping_vase_16bit;
},
function(){
const bookmark_ribbon_pop_16bit = (() => {
  // しおりが弾むブックマークUI　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1d1e2e"), w0: rgb("#c2cbd9"), w1: rgb("#edf1f8"), w2: rgb("#ffffff"),
    t0: rgb("#8998b0"), t1: rgb("#c0cce0"),
    r0: rgb("#7d1424"), r1: rgb("#cc2434"), r2: rgb("#f24c50"), r3: rgb("#ff968a"),
    y0: rgb("#e6a218"), y1: rgb("#ffe05c")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rrect(x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
      const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (dx * dx + dy * dy <= r * r + 0.3) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    px(cx, cy, P.w2);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? P.y0 : P.y1;
      px(cx - k, cy, c); px(cx + k, cy, c); px(cx, cy - k, c); px(cx, cy + k, c);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    T = out;

    // Rounded white UI content card with subtle shadow bottom rim
    rrect(12, 11, 44, 48, 6, P.K);
    rrect(14, 13, 40, 44, 4, (x, y) => y > 53 ? P.w0 : y > 49 ? P.w1 : P.w2);
    // Faint thumbnail & text lines suggesting an article card
    rrect(19, 24, 14, 10, 2, P.t1);
    rrect(21, 26, 10, 6, 1, P.w1);
    rrect(19, 39, 30, 3, 1, P.t0);
    rrect(19, 45, 24, 3, 1, P.t1);
    rrect(19, 51, 18, 2, 1, P.t1);

    // Vivid red swallowtail ribbon bookmark dropping down & popping playfully!
    let drop = 24;
    if (f < 10) {
      const t = f / 10;
      drop = 12 + t * 18; // quick slide down
    } else if (f < 22) {
      const t = (f - 10) / 12;
      drop = 30 - Math.sin(t * Math.PI) * 6.5; // happy elastic bounce
    } else if (f >= 38) {
      const t = (f - 38) / 10;
      drop = 24 - Math.sin(t * Math.PI) * 12; // retract gently before loop
    }
    const ryEnd = Math.round(9 + drop);
    const rx = 38, rw = 12;
    // Ribbon shadow cast onto white card
    for (let y = 13; y <= Math.min(54, ryEnd + 2); y++) {
      for (let x = rx + 2; x <= rx + rw + 1; x++) {
        if (y > ryEnd - 3 && Math.abs(x - (rx + 7)) < (y - (ryEnd - 3)) * 1.1) continue;
        if (x < 54) px(x, y, P.w0);
      }
    }
    // Ribbon body with dark outline & swallowtail notch
    for (let y = 8; y <= ryEnd + 1; y++) {
      for (let x = rx - 1; x <= rx + rw; x++) {
        const notch = y - (ryEnd - 5);
        const distC = Math.abs(x - (rx + 5.5));
        if (notch > 0 && distC < notch - 0.5) continue;
        const edge = (y === 8 || x === rx - 1 || x === rx + rw || (notch >= -1 && Math.abs(distC - (notch - 0.5)) < 1.2) || (y === ryEnd + 1 && distC >= notch - 0.5));
        if (edge) { px(x, y, P.K); continue; }
        let c = x < rx + 2 ? P.r3 : x < rx + 6 ? P.r2 : x < rx + 9 ? P.r1 : P.r0;
        if (y === 9 || y === 10) c = x < rx + 7 ? P.r3 : P.r2;
        px(x, y, c);
      }
    }
    // Tiny sparkle popping beside ribbon right at peak bounce!
    if (f >= 10 && f <= 21) {
      const r = [0, 1, 2, 3, 4, 3, 2, 2, 1, 1, 0, 0][f - 10];
      star(54, 24, r);
    }
    if (f >= 14 && f <= 24) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0, 0][f - 14];
      star(31, 31, r);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return bookmark_ribbon_pop_16bit;
},
function(){
const hedgehog_curled_peek_16bit = (() => {
  // 丸まって顔を出すハリネズミ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#221716"), q0: rgb("#3b2518"), q1: rgb("#633e28"), q2: rgb("#8f5f3c"), q3: rgb("#d8be98"),
    f0: rgb("#a67c56"), f1: rgb("#d4ae84"), f2: rgb("#f0d8b6"), f3: rgb("#fff2dc"),
    p0: rgb("#d47e88"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const breath = Math.sin(a * 2) * 0.9;
    const twitch = (f % 16 < 4) ? 1 : 0;
    const blink = f >= 28 && f <= 31;

    const buf = new Uint32Array(S * S);
    T = buf;

    // Cute tiny tucked paw feet beneath soft tummy
    for (const fx of [26, 39]) {
      ell(fx, 52, 3.6, 2.4, P.f0);
      px(fx + 1, 51, P.f1);
    }

    // Radiating spiked outer quill fan behind curled round body
    for (let i = 0; i < 15; i++) {
      const ang = Math.PI * 0.65 + (i / 14) * Math.PI * 1.15;
      const cx = 31, cy = 36 - breath * 0.4;
      const bx = cx + Math.cos(ang) * 16.5;
      const by = cy + Math.sin(ang) * 14.5;
      const tipR = 23.5 + (i % 2 ? 1.5 : 0);
      const tx = cx + Math.cos(ang) * tipR;
      const ty = cy + Math.sin(ang) * (tipR * 0.88);
      const sx = -Math.sin(ang) * 3.4, sy = Math.cos(ang) * 3.4;
      poly([[bx - sx, by - sy], [bx + sx, by + sy], [tx, ty]], i % 2 ? P.q1 : P.q0);
      // Cream quill tips!
      px(tx, ty, P.q3);
      px(bx + Math.cos(ang) * 5, by + Math.sin(ang) * 4, P.q3);
    }

    // Plump brown quill mantle dome
    ell(31, 37 - breath * 0.5, 19.2, 16.5 + breath * 0.4, (u, v) => {
      const speck = ((Math.round(u * 10) + Math.round(v * 10)) & 1) === 0;
      let s = 0.5 - 0.35 * u - 0.35 * v;
      if (speck && s > 0.4) return P.q3;
      return s < 0.25 ? P.q0 : s < 0.55 ? P.q1 : P.q2;
    });

    // Soft curled cream-tan belly & adorable face peeking out to right!
    ell(40, 41, 13.5, 11.2 + breath * 0.3, (u, v) => {
      const s = 0.55 - 0.25 * u - 0.38 * v;
      return s < 0.22 ? P.f0 : s < 0.58 ? P.f1 : s < 0.85 ? P.f2 : P.f3;
    });
    // Cute rounded ear peeking out above face
    ell(39, 30, 3.2, 3.0, P.f1);
    ell(39.5, 30, 1.8, 1.8, P.p0);

    // Pointy curious snout peeking right with twitching little button nose!
    poly([[46, 36], [56, 40 - twitch * 0.6], [48, 46]], P.f2);
    poly([[46, 36], [56, 40 - twitch * 0.6], [51, 41]], P.f3);
    // Dark shiny nose tip
    ell(55.5, 40 - twitch * 0.6, 2.0, 1.8, P.K);
    px(55, 39.2 - twitch * 0.6, P.W);
    // Rosy cheek dot
    ell(44, 42, 2.0, 1.2, P.p0);
    // Glossy adorable eye
    if (blink) {
      px(44, 38, P.K); px(45, 38, P.K); px(46, 38, P.K);
    } else {
      ell(45, 38, 2.0, 2.2, P.K);
      px(44.4, 37.2, P.W);
    }

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hedgehog_curled_peek_16bit;
},
function(){
const fluffy_souffle_pancake_16bit = (() => {
  // 厚焼きスフレパンケーキ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2d1a14"), p0: rgb("#aeb7cb"), p1: rgb("#dde4f0"), p2: rgb("#ffffff"),
    c0: rgb("#e6c478"), c1: rgb("#f8e09e"), c2: rgb("#fff5cc"),
    t0: rgb("#824214"), t1: rgb("#c47024"), t2: rgb("#e89a38"),
    b0: rgb("#d89c18"), b1: rgb("#ffdc48"), b2: rgb("#fff49c"),
    s0: rgb("#5c240c"), s1: rgb("#9e4618"), s2: rgb("#d97224")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  function pancakeLayer(cx, yBot, rx, h, shiftX) {
    for (let y = yBot - h; y <= yBot; y++) {
      const t = (y - (yBot - h)) / h;
      const sx = cx + shiftX * (1 - t);
      const bulge = rx * (0.94 + Math.sin(t * Math.PI) * 0.1);
      for (let x = Math.floor(sx - bulge); x <= Math.ceil(sx + bulge); x++) {
        const u = (x - sx) / bulge;
        let c = t < 0.25 ? (u < 0.2 ? P.c2 : P.c1) : t > 0.78 ? (u < 0 ? P.c1 : P.c0) : (u < -0.3 ? P.c2 : u < 0.4 ? P.c1 : P.c0);
        px(x, y, c);
      }
    }
    // Golden seared fluffy top cap
    ell(cx + shiftX, yBot - h, rx * 0.96, 5.2, (u, v) => {
      const s = 0.56 - 0.34 * u - 0.34 * v;
      return s < 0.26 ? P.t0 : s < 0.62 ? P.t1 : P.t2;
    });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const jiggle1 = Math.sin(a * 4) * 1.4;
    const jiggle2 = Math.sin(a * 4 - 0.8) * 2.5;
    const squash = Math.sin(a * 4) * 0.8;

    const buf = new Uint32Array(S * S);
    T = buf;

    // White ceramic dessert plate
    ell(34, 53, 25, 6.2, (u, v) => v > 0.25 ? P.p0 : P.p2);
    ell(34, 51.5, 24, 5.2, (u, v) => Math.hypot(u, v) > 0.82 ? P.p2 : P.p1);
    ell(34, 51, 18.5, 3.6, P.p0);

    // Bottom thick jiggly souffle pancake tier
    pancakeLayer(34, 50, 17.5, Math.round(13 - squash * 0.5), jiggle1);
    // Upper tall jiggly souffle pancake tier
    pancakeLayer(34 + jiggle1 * 0.6, 37, 16.0, Math.round(13 + squash * 0.5), jiggle2);

    // Glossy maple syrup glaze pool & tasty side drips!
    const topX = 34 + jiggle1 * 0.6 + jiggle2;
    const topY = Math.round(24 - squash * 0.5);
    ell(topX, topY, 10.5, 3.2, (u, v) => u + v < -0.2 ? P.s2 : P.s1);
    for (const [dx, len] of [[-7, 6], [0, 9], [8, 7]]) {
      for (let k = 0; k < len; k++) {
        px(topX + dx, topY + k, P.s1);
        px(topX + dx + 1, topY + k, P.s0);
      }
      ell(topX + dx + 0.5, topY + len, 1.4, 1.4, P.s2);
    }

    // Melting golden butter pat riding top of wobbling stack
    for (let y = topY - 6; y <= topY - 1; y++) {
      for (let x = Math.floor(topX - 5); x <= Math.ceil(topX + 5); x++) {
        px(x, y, y < topY - 4 ? P.b2 : x > topX + 2 ? P.b0 : P.b1);
      }
    }
    px(topX - 4, topY - 6, P.p2); // bright butter shine
    // Powdered sugar dusting specks near butter
    px(topX - 9, topY - 1, P.p2); px(topX + 7, topY - 2, P.p2);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return fluffy_souffle_pancake_16bit;
},
function(){
const pointing_finger_spark_16bit = (() => {
  // ひらめきを指す人差し指　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#28171c"), s0: rgb("#cf886e"), s1: rgb("#f2b698"), s2: rgb("#ffd9c0"), s3: rgb("#fff0e4"),
    n0: rgb("#ffe0d2"), c0: rgb("#264e8c"), c1: rgb("#427ad4"), c2: rgb("#82b6f8"),
    y0: rgb("#d99212"), y1: rgb("#ffd232"), y2: rgb("#fff4a0"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  function sparkStar(cx, cy, r) {
    if (r < 1) return;
    px(cx, cy, P.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? P.y0 : k > r * 0.5 ? P.y1 : P.W;
      px(cx - k, cy, c); px(cx + k, cy, c); px(cx, cy - k, c); px(cx, cy + k, c);
    }
    if (r >= 3) {
      px(cx - 1, cy - 1, P.y2); px(cx + 1, cy - 1, P.y2); px(cx - 1, cy + 1, P.y2); px(cx + 1, cy + 1, P.y2);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const bounce = Math.round(Math.sin(a * 2) * 2.2);
    const oy = 1 + bounce;

    const buf = new Uint32Array(S * S);
    T = buf;

    // Blue shirt sleeve cuff & wrist at bottom
    rect(22, 49 + oy, 22, 8, P.c1);
    rect(22, 49 + oy, 6, 8, P.c2);
    rect(39, 49 + oy, 5, 8, P.c0);
    rect(22, 48 + oy, 22, 2, P.W);

    // Palm cushion behind curled fingers
    ell(34, 41 + oy, 13.5, 10.5, (u, v) => {
      const s = 0.55 - 0.35 * u - 0.3 * v;
      return s < 0.28 ? P.s0 : s < 0.65 ? P.s1 : P.s2;
    });

    // Crisp upward pointing index finger!
    rect(25, 20 + oy, 8, 17, P.s1);
    rect(25, 20 + oy, 3, 17, P.s2);
    rect(31, 20 + oy, 2, 17, P.s0);
    ell(29, 20 + oy, 4.0, 4.0, (u, v) => u + v < -0.2 ? P.s3 : P.s1);
    // Cute neat fingernail
    rect(27, 17 + oy, 4, 3, P.n0);
    px(27, 17 + oy, P.W);

    // Three curled fingers (middle, ring, pinky) tucked neatly on right
    for (const [fx, fy, fr] of [[35, 34, 4.0], [41, 36, 3.8], [46, 39, 3.2]]) {
      ell(fx, fy + oy, fr, 5.2, (u, v) => v > 0.35 ? P.s0 : u < -0.2 ? P.s2 : P.s1);
      // Finger crease shadow
      px(fx - 2, fy + 3 + oy, P.s0); px(fx - 1, fy + 4 + oy, P.s0);
    }
    // Tucked thumb curving across palm center
    ell(28, 39 + oy, 7.2, 4.0, (u, v) => v > 0.35 ? P.s0 : v < -0.3 ? P.s2 : P.s1);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Golden "eureka" idea sparkle star & rays bursting above fingertip!
    const p1 = 0.5 + 0.5 * Math.sin(a * 4);
    sparkStar(29, 10 + oy, Math.round(2 + p1 * 3.2));
    sparkStar(15, 16 + oy, Math.round(1 + (1 - p1) * 2.5));
    sparkStar(43, 15 + oy, Math.round(1 + p1 * 2.2));
    // Crisp radial exclamation ticks pulsing out from fingertip
    if (p1 > 0.45) {
      px(19, 10 + oy, P.y1); px(18, 9 + oy, P.y0);
      px(39, 10 + oy, P.y1); px(40, 9 + oy, P.y0);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pointing_finger_spark_16bit;
}
]);
