window.pixelBatch("6711-mono",[
function(){
const wooden_apiary_hive_box_mono = (() => {
  // 木製の養蜂巣箱（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const poly = (pts, fn) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  const base = new Uint8Array(S * S);
  ell(78, 124, 52, 12, (x, y, u, v) => v > 0.35 ? 1 : (bay(x, y) < 0.72 ? 2 : 1));
  rect(46, 110, 11, 16, 1); rect(99, 110, 11, 16, 1);
  for (const [by, h] of [[85, 27], [60, 25]]) {
    rect(41, by, 74, h, (x, y) => (y === by + h - 1 || x > 106) ? 1 : (bay(x, y) < 0.86 ? 2 : 1));
    rect(66, by + 7, 24, 4, 1);
  }
  rect(52, 103, 52, 6, 1); rect(46, 108, 64, 6, 2);
  poly([[30, 62], [78, 28], [126, 62]], (x, y) => (((x + y) % 6 === 0) ? 2 : (x < 78 ? (bay(x, y) < 0.6 ? 2 : 1) : 1)));
  for (const [fx, fy] of [[34, 117], [116, 119], [124, 112]]) {
    ell(fx, fy, 4, 4, 2); dot(fx, fy, 1);
  }
  outline(3);
  base.set(g);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.set(base);
    const a = f * Math.PI * 2 / N;
    for (const [bx, by, ph] of [[34, 86, 0], [120, 78, Math.PI * 0.7]]) {
      const x = Math.round(bx + Math.sin(a + ph) * 12), y = Math.round(by + Math.sin((a + ph) * 2) * 9);
      const wy = f % 4 < 2 ? -5 : -2;
      ell(x - 2, y + wy, 3, 2, 2); ell(x + 2, y + wy, 3, 2, 2);
      ell(x, y, 5, 3.5, (xx, yy) => (xx % 3 === 0) ? 1 : 2);
    }
    outline(2);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_apiary_hive_box_mono;
},
function(){
const silver_rapier_guard_mono = (() => {
  // 籠柄の銀の細身レイピア（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const seg = (x0, y0, x1, y1, r, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  const base = new Uint8Array(S * S);
  seg(28, 128, 50, 106, 4.5, 1);
  for (let i = 0; i < 5; i++) dot(32 + i * 4, 124 - i * 4, 2);
  ell(25, 129, 7, 7, (x, y, u, v) => u + v < 0 ? 2 : 1);
  for (let i = 0; i <= 120; i++) {
    const t = i / 120, x = 52 + t * 80, y = 104 - t * 80, hw = 4.2 * (1 - t * 0.72);
    dot(x - hw * 0.6, y - hw * 0.6, 2); dot(x, y, 2); dot(x + hw * 0.6, y + hw * 0.6, 1);
  }
  seg(44, 82, 72, 110, 3.2, 2);
  ell(42, 80, 5, 5, 2); ell(74, 112, 5, 5, 2);
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI;
    ell(44 + Math.sin(a) * -19, 112 - Math.cos(a) * 21, 1.8, 1.8, 2);
    ell(55 + Math.sin(a) * -11, 99 - Math.cos(a) * 14, 1.4, 1.4, 2);
  }
  ell(57, 99, 12, 10, (x, y, u, v) => bay(x, y) < 0.7 - (u + v) * 0.35 ? 2 : 1);
  outline(3);
  base.set(g);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.set(base);
    if (f < 28) {
      const t = f / 28, gx = Math.round(57 + t * 72), gy = Math.round(99 - t * 72);
      for (let k = -5; k <= 5; k++) { dot(gx + k, gy - k, 2); dot(gx + k, gy - k + 1, 2); }
      if (t > 0.78) {
        const r = Math.round((1 - Math.abs(t - 0.89) * 9) * 8);
        if (r > 0) for (let k = -r; k <= r; k++) { dot(130 + k, 26, 2); dot(130, 26 + k, 2); }
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return silver_rapier_guard_mono;
},
function(){
const ripe_pomegranate_split_mono = (() => {
  // 宝石粒の真っ赤なザクロ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const poly = (pts, fn) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  const seeds = [[73, 78], [87, 76], [99, 82], [69, 92], [82, 90], [96, 94], [75, 103], [89, 103], [103, 101], [82, 114], [96, 112]];
  const base = new Uint8Array(S * S);
  poly([[64, 39], [68, 22], [75, 34], [78, 20], [82, 34], [89, 22], [92, 39]], (x, y) => bay(x, y) < 0.45 ? 2 : 1);
  ell(78, 87, 50, 47, (x, y, u, v) => bay(x, y) < (0.58 - 0.42 * u - 0.42 * v) ? 2 : 1);
  ell(48, 69, 9, 14, 2);
  poly([[59, 73], [82, 60], [112, 71], [119, 101], [98, 126], [69, 119], [57, 96]], 2);
  for (const [sx, sy] of seeds) {
    ell(sx, sy, 7.2, 6.8, (x, y, u, v) => Math.hypot(u, v) > 0.78 ? 1 : (u + v < -0.2 ? 2 : 1));
    ell(sx - 2, sy - 2, 1.8, 1.8, 2);
  }
  outline(3);
  base.set(g);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const dy = Math.round(Math.sin(f * Math.PI * 2 / N) * 2.5);
    g.fill(0);
    for (let y = 3; y < S - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 0; x < S; x++) g[y * S + x] = base[sy * S + x];
    }
    for (const [idx, at] of [[0, 0], [4, 12], [8, 24], [6, 36]]) {
      const t = (f - at + 48) % 48;
      if (t < 9) {
        const [sx, sy] = seeds[idx], r = [0, 2, 4, 6, 5, 4, 2, 1, 0][t];
        for (let k = -r; k <= r; k++) { dot(sx + k, sy + dy, 2); dot(sx, sy + dy + k, 2); }
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ripe_pomegranate_split_mono;
},
function(){
const forged_garden_trowel_mono = (() => {
  // 鍛造の園芸スコップ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const seg = (x0, y0, x1, y1, r, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  const base = new Uint8Array(S * S);
  ell(28, 128, 7, 7, (x, y, u, v) => u * u + v * v < 0.25 ? 0 : 2);
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, x = 32 + t * 32, y = 124 - t * 32, r = 7 + Math.sin(t * Math.PI) * 3;
    ell(x, y, r, r, (xx, yy, u, v) => bay(xx, yy) < 0.65 - (u + v) * 0.4 ? 2 : 1);
  }
  seg(64, 92, 73, 83, 7, 2);
  seg(73, 83, 85, 71, 4.5, 1);
  for (let v = 0; v <= 60; v += 0.8) {
    const t = v / 60, hw = 25 * Math.pow(1 - t, 0.72) * (t < 0.14 ? 0.5 + t * 3.5 : 1);
    for (let u = -hw; u <= hw; u += 0.8) {
      const x = 82 + v * 0.707 + u * 0.707, y = 74 - v * 0.707 + u * 0.707, n = u / Math.max(1, hw);
      dot(x, y, Math.abs(n) > 0.78 || Math.abs(n) < 0.08 ? 2 : (bay(Math.round(x), Math.round(y)) < (n < 0 ? 0.42 : 0.16) ? 2 : 1));
    }
  }
  outline(3);
  base.set(g);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.set(base);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      if (u > 0.1 && u < 0.9) ell(118 + k * 5, 48 + u * 60, 2.5, 2.5, 1);
    }
    if (f < 22) {
      const t = f / 22, gx = Math.round(80 + t * 42), gy = Math.round(64 - t * 34);
      for (let k = -4; k <= 4; k++) { dot(gx + k, gy, 2); dot(gx, gy + k, 2); }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return forged_garden_trowel_mono;
},
function(){
const teacup_mimic_imp_mono = (() => {
  // ティーカップのいたずら妖精（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const peek = 0.45 + 0.55 * (0.5 - 0.5 * Math.cos(a));
    const lift = Math.round(peek * 23);
    const look = Math.round(Math.sin(a * 2) * 5);
    ell(74, 123, 53, 13, (x, y, u, v) => v > 0.28 ? 1 : (Math.hypot(u, v) > 0.86 ? 1 : 2));
    ell(112, 94, 15, 16, (x, y, u, v) => u * u + v * v < 0.34 ? 0 : 2);
    // Imp peeking eyes & twin horns inside dark porcelain bowl!
    const iy = 78 - Math.round(peek * 17);
    ell(74, iy, 29, 19, 1);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 12; k++) ell(74 + side * (18 + k * 0.8), iy - 9 - k, 2.5, 2.5, 2);
      const ex = 74 + side * 11 + look;
      ell(ex, iy - 2, 5.5, 6.2, 2);
      dot(ex + (look > 0 ? 2 : -2), iy - 2, 1); dot(ex + (look > 0 ? 3 : -1), iy - 2, 1);
    }
    // White floral teacup bowl
    for (let y = 76; y <= 121; y++) {
      const t = (y - 76) / 45, hw = 40 * (1 - t * t * 0.36);
      for (let x = Math.floor(74 - hw); x <= Math.ceil(74 + hw); x++) {
        const u = (x - 74) / hw;
        dot(x, y, y < 80 ? 1 : bay(x, y) < (0.94 - Math.max(0, u) * 0.4) ? 2 : 1);
      }
    }
    for (const [fx, fy] of [[55, 96], [74, 101], [93, 94]]) { ell(fx, fy, 4, 4, 1); dot(fx, fy, 2); }
    // Lifted porcelain teacup lid hovering above!
    const ly = 59 - lift;
    ell(74, ly, 42, 11, (x, y, u, v) => v > 0.35 ? 1 : 2);
    ell(74, ly - 11, 9, 6, 2);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return teacup_mimic_imp_mono;
},
function(){
const potter_shaping_vase_mono = (() => {
  // ろくろで壺を挽く陶芸家（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 1.5);
    const hand = Math.sin(a * 2) * 2;
    ell(78, 48 + bob, 24, 22, 1);
    ell(78, 52 + bob, 19, 16, 2);
    ell(78, 29 + bob, 22, 10, 1);
    for (const side of [-1, 1]) { rect(78 + side * 8 - 2, 48 + bob, 4, 5, 1); }
    for (let dx = -4; dx <= 4; dx++) dot(78 + dx, 58 + bob, 1);
    rect(48, 69 + bob, 60, 40, (x, y) => x >= 57 && x <= 99 ? (bay(x, y) < 0.45 ? 2 : 1) : 2);
    rect(43, 126, 70, 7, 1);
    ell(78, 122, 48, 12, (x, y, u, v) => Math.sin(Math.atan2(v, u) * 3 + a * 3) > 0.5 ? 2 : 1);
    for (let y = 85; y <= 118; y++) {
      const t = (y - 85) / 33, hw = 11 + Math.sin(t * Math.PI * 0.92) * 12;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        const ring = ((y - Math.floor(f / 2)) % 6 === 0);
        dot(x, y, ring ? 1 : bay(x, y) < (0.75 - u * 0.55) ? 2 : 1);
      }
    }
    ell(78, 85, 11, 3.5, 1);
    for (const side of [-1, 1]) {
      ell(78 + side * 32, 92 + bob, 8, 12, 2);
      ell(78 + side * (22 - hand), 101 + hand * 0.5, 7, 6.5, 2);
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return potter_shaping_vase_mono;
},
function(){
const bookmark_ribbon_pop_mono = (() => {
  // しおりが弾むブックマークUI（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  function rrect(x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (dx * dx + dy * dy <= r * r + 0.5) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    rrect(26, 24, 104, 110, 14, 1);
    rrect(31, 29, 94, 100, 10, (x, y) => y > 120 ? (bay(x, y) < 0.4 ? 2 : 1) : 2);
    rrect(43, 55, 32, 23, 4, (x, y) => ((x + y) % 5 === 0) ? 2 : 1);
    rrect(43, 89, 70, 6, 2, 1);
    rrect(43, 103, 55, 6, 2, (x, y) => bay(x, y) < 0.35 ? 2 : 1);
    rrect(43, 116, 40, 5, 2, (x, y) => bay(x, y) < 0.45 ? 2 : 1);
    let drop = 55;
    if (f < 10) drop = 28 + (f / 10) * 40;
    else if (f < 22) drop = 68 - Math.sin((f - 10) / 12 * Math.PI) * 14;
    else if (f >= 38) drop = 55 - Math.sin((f - 38) / 10 * Math.PI) * 26;
    const ryEnd = Math.round(20 + drop), rx = 88, rw = 26;
    for (let y = 18; y <= ryEnd + 2; y++) for (let x = rx - 2; x <= rx + rw + 1; x++) {
      const notch = y - (ryEnd - 11), distC = Math.abs(x - (rx + 12.5));
      if (notch > 0 && distC < notch) continue;
      const edge = (y <= 21 || x <= rx || x >= rx + rw - 1 || (notch >= -2 && Math.abs(distC - notch) < 2.8) || (y >= ryEnd - 1 && distC >= notch));
      dot(x, y, edge ? 1 : (x < rx + 8 ? 2 : (bay(x, y) < 0.25 ? 2 : 1)));
    }
    if (f >= 10 && f <= 21) {
      const r = [0, 2, 4, 7, 9, 7, 5, 4, 2, 2, 0, 0][f - 10];
      for (let k = -r - 1; k <= r + 1; k++) { dot(124 + k, 54, 1); dot(124, 54 + k, 1); }
      for (let k = -r; k <= r; k++) { dot(124 + k, 54, 2); dot(124, 54 + k, 2); }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return bookmark_ribbon_pop_mono;
},
function(){
const hedgehog_curled_peek_mono = (() => {
  // ハリネズミ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const poly = (pts, fn) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const breath = Math.sin(f * Math.PI * 4 / N) * 2;
    const tw = f % 16 < 4 ? -2 : 0;
    for (const fx of [59, 89]) ell(fx, 120, 8, 5, 2);
    for (let i = 0; i < 15; i++) {
      const ang = Math.PI * 0.65 + (i / 14) * Math.PI * 1.15;
      const cx = 71, cy = 83;
      const bx = cx + Math.cos(ang) * 38, by = cy + Math.sin(ang) * 33;
      const tr = 54 + (i % 2 ? 4 : 0);
      const tx = cx + Math.cos(ang) * tr, ty = cy + Math.sin(ang) * tr * 0.88;
      const sx = -Math.sin(ang) * 8, sy = Math.cos(ang) * 8;
      poly([[bx - sx, by - sy], [bx + sx, by + sy], [tx, ty]], (x, y) => Math.hypot(x - tx, y - ty) < 10 ? 2 : 1);
    }
    ell(71, 84, 44, 38 + breath, (x, y, u, v) => ((Math.round(u * 10) + Math.round(v * 10)) & 1) === 0 && (u < 0.2 && v < 0.2) ? 2 : 1);
    ell(92, 94, 31, 26, (x, y, u, v) => bay(x, y) < (0.94 - Math.max(0, v) * 0.35) ? 2 : 1);
    ell(90, 69, 7, 7, 2); ell(91, 69, 4, 4, 1);
    poly([[105, 83], [129, 92 + tw], [110, 105]], 2);
    ell(128, 92 + tw, 4.5, 4, 1); dot(127, 91 + tw, 2);
    if (f >= 28 && f <= 31) for (let dx = -3; dx <= 3; dx++) dot(103 + dx, 87, 1);
    else { ell(103, 87, 4.5, 5, 1); dot(102, 85, 2); }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hedgehog_curled_peek_mono;
},
function(){
const fluffy_souffle_pancake_mono = (() => {
  // 厚焼きスフレパンケーキ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  function tier(cx, yb, rx, h, sh) {
    for (let y = yb - h; y <= yb; y++) {
      const t = (y - (yb - h)) / h, sx = cx + sh * (1 - t), hw = rx * (0.94 + Math.sin(t * Math.PI) * 0.1);
      for (let x = Math.floor(sx - hw); x <= Math.ceil(sx + hw); x++) {
        const u = (x - sx) / hw;
        dot(x, y, bay(x, y) < (0.94 - Math.max(0, u) * 0.35 - Math.max(0, t - 0.7) * 0.6) ? 2 : 1);
      }
    }
    ell(cx + sh, yb - h, rx * 0.96, 12, (x, y, u, v) => bay(x, y) < (0.55 - 0.3 * u - 0.3 * v) ? 2 : 1);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, j1 = Math.sin(a * 4) * 3.2, j2 = Math.sin(a * 4 - 0.8) * 5.6;
    ell(78, 122, 57, 14, (x, y, u, v) => v > 0.25 ? 1 : 2);
    ell(78, 118, 54, 11, (x, y, u, v) => Math.hypot(u, v) > 0.82 ? 2 : (bay(x, y) < 0.7 ? 2 : 1));
    tier(78, 115, 40, 30, j1);
    tier(78 + j1 * 0.6, 85, 36.5, 30, j2);
    const tx = 78 + j1 * 0.6 + j2, ty = 55;
    ell(tx, ty, 24, 7.5, 1);
    for (const [dx, len] of [[-16, 14], [0, 20], [18, 16]]) {
      for (let k = 0; k < len; k++) { dot(tx + dx, ty + k, 1); dot(tx + dx + 1, ty + k, 1); dot(tx + dx - 1, ty + k, 1); }
      ell(tx + dx, ty + len, 3.2, 3.2, 1);
    }
    for (let y = ty - 14; y <= ty - 2; y++) for (let x = Math.floor(tx - 11); x <= Math.ceil(tx + 11); x++) dot(x, y, (y < ty - 10 || x < tx) ? 2 : (bay(x, y) < 0.6 ? 2 : 1));
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return fluffy_souffle_pancake_mono;
},
function(){
const pointing_finger_spark_mono = (() => {
  // ひらめきを指す人差し指（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r - 2; k <= r + 2; k++) { dot(cx + k, cy, 1); dot(cx, cy + k, 1); }
    for (let k = -r; k <= r; k++) { dot(cx + k, cy, 2); dot(cx, cy + k, 2); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, oy = Math.round(Math.sin(a * 2) * 5);
    rect(50, 112 + oy, 50, 19, (x, y) => x < 64 ? 2 : (bay(x, y) < 0.42 ? 2 : 1));
    rect(50, 108 + oy, 50, 5, 2);
    ell(78, 94 + oy, 31, 24, (x, y, u, v) => bay(x, y) < (0.94 - Math.max(0, u) * 0.4) ? 2 : 1);
    rect(57, 46 + oy, 18, 39, (x, y) => bay(x, y) < (x < 68 ? 0.96 : 0.45) ? 2 : 1);
    ell(66, 46 + oy, 9, 9, 2);
    rect(61, 39 + oy, 9, 7, 1); rect(62, 40 + oy, 7, 5, 2);
    for (const [fx, fy, fr] of [[80, 78, 9], [94, 83, 8.5], [105, 90, 7.5]]) {
      ell(fx, fy + oy, fr, 12, (x, y, u, v) => Math.hypot(u, v) > 0.78 ? 1 : (bay(x, y) < 0.9 - v * 0.25 ? 2 : 1));
    }
    ell(64, 89 + oy, 16, 9, (x, y, u, v) => v > 0.65 ? 1 : 2);
    outline(3);
    const p1 = 0.5 + 0.5 * Math.sin(a * 4);
    spark(66, 23 + oy, Math.round(5 + p1 * 7));
    spark(34, 37 + oy, Math.round(3 + (1 - p1) * 5));
    spark(99, 34 + oy, Math.round(3 + p1 * 5));
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pointing_finger_spark_mono;
}
]);
