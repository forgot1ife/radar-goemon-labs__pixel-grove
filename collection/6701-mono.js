window.pixelBatch("6701-mono",[
function(){
const sparkling_lemon_soda_mono = (() => {
  // レモンソーダグラス（1-bit 版画）　12fps・48コマ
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
  const bubbles = [[60, 0, 1], [72, 10, 0], [84, 18, 1], [92, 27, 0], [66, 35, 1], [78, 42, 0]];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    // Striped drinking straw
    for (let i = 0; i <= 58; i++) {
      const t = i / 58;
      ell(80 + t * 20, 74 - t * 52, 4, 4, (Math.floor(i / 6) & 1) ? 2 : 1);
    }
    // Lemon wheel garnish on rim
    ell(48, 48, 18, 18, 1); ell(48, 48, 15, 15, 2);
    ell(48, 48, 12, 12, (x, y, u, v) => Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.22 ? 2 : (bay(x, y) < 0.6 ? 2 : 1));
    // Tall clear glass tumbler
    const hwAt = y => 26 + (130 - y) * 0.14;
    for (let y = 48; y <= 130; y++) {
      const hw = hwAt(y);
      for (let x = Math.floor(76 - hw); x <= Math.ceil(76 + hw); x++) {
        const u = (x - 76) / hw;
        if (y < 62) dot(x, y, bay(x, y) < 0.9 ? 2 : 1);
        else if (y > 120) dot(x, y, y > 125 ? 1 : 2);
        else dot(x, y, bay(x, y) < (0.85 - Math.abs(u) * 0.35 - (y - 62) * 0.004) ? 2 : 1);
      }
    }
    // Bobbing ice cubes
    const b1 = Math.sin(a * 2) * 2.5, b2 = Math.cos(a * 2) * 2.5;
    poly([[55, 68 + b1], [73, 66 + b1], [75, 82 + b1], [57, 84 + b1]], 1);
    poly([[57, 70 + b1], [71, 68 + b1], [73, 80 + b1], [59, 82 + b1]], 2);
    poly([[80, 70 + b2], [98, 68 + b2], [96, 84 + b2], [78, 86 + b2]], 1);
    poly([[82, 72 + b2], [96, 70 + b2], [94, 82 + b2], [80, 84 + b2]], 2);
    // Crisp fizzing soda bubbles rising!
    for (const [bx, ph, big] of bubbles) {
      const u = ((f + ph) % 48) / 48;
      const by = 118 - u * 52;
      if (by > 64) { ell(bx + Math.sin(u * Math.PI * 3 + ph) * 3, by, big ? 3.5 : 2, big ? 3.5 : 2, 1); dot(bx, by, 2); }
    }
    // Vertical specular glass streak
    for (let y = 58; y <= 116; y++) { const hw = hwAt(y); dot(76 - hw + 6, y, 2); dot(76 - hw + 7, y, 2); dot(76 - hw + 8, y, 2); }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return sparkling_lemon_soda_mono;
},
function(){
const wooden_spinning_acrobat_mono = (() => {
  // 木製逆立ち人形（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, c); };
  const ell = (cx, cy, rx, ry, c) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(x, y, c);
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
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : 0;
    const spin = f < 30 ? (f / 30) * Math.PI * 2 : 0;
    const sx = Math.round(sq * 7), barY = 52 + Math.round(sq * 4);
    rect(48, 118, 60, 11, 1); rect(50, 120, 56, 5, 2);
    for (const side of [-1, 1]) {
      const xb = 78 + side * (28 - sx * 0.4), xt = 78 + side * (28 + sx * 0.4);
      seg(xb, 128, xt, 38, 5, 1); seg(xb - 1, 128, xt - 1, 38, 2.2, 2);
      ell(xt, 36, 6.5, 5, 2);
    }
    seg(50, barY, 106, barY, 2, 2);
    const ca = Math.cos(spin), sa = Math.sin(spin);
    const pt = (u, v) => [78 + u * ca - v * sa, barY + u * sa + v * ca];
    seg(...pt(-16, 0), ...pt(-10, 14), 4, 1); seg(...pt(16, 0), ...pt(10, 14), 4, 1);
    seg(...pt(0, 18), ...pt(0, 34), 9.5, 1); seg(...pt(-2, 18), ...pt(-2, 32), 3, 2);
    ell(...pt(0, 15), 8, 3.5, 2);
    seg(...pt(-5, 38), ...pt(-7, 56), 4, 1); seg(...pt(5, 38), ...pt(7, 56), 4, 1);
    ell(...pt(0, 8), 9.5, 9, 2); ell(...pt(0, 1), 8.5, 5, 1);
    dot(...pt(-3.5, 8.5), 1); dot(...pt(3.5, 8.5), 1);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_spinning_acrobat_mono;
},
function(){
const hanging_macrame_plant_mono = (() => {
  // マクラメ吊り鉢グリーン（1-bit 版画）　12fps・48コマ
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
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const sw = Math.sin(a) * 0.06, ca = Math.cos(sw), sa = Math.sin(sw);
    const toW = (u, v) => [78 + u * ca - v * sa, 21 + u * sa + v * ca];

    ell(...toW(0, 2), 7.5, 7.5, (x, y, u, v) => u * u + v * v < 0.25 ? 0 : 2);
    for (const u of [-30, -12, 12, 30]) {
      seg(...toW(0, 9), ...toW(u * 0.7, 48), 1.8, 2);
      seg(...toW(u * 0.7, 48), ...toW(u, 78), 1.8, 2);
      seg(...toW(u, 78), ...toW(0, 110), 1.6, 2);
    }
    seg(...toW(0, 110), ...toW(Math.sin(a - 0.5) * 5, 121), 3.2, 2);
    // Lush trailing green leaves
    for (const [lu, lv, rx, ry] of [[-21, 56, 12, 9], [0, 52, 16, 11], [21, 56, 12, 9], [-12, 48, 11, 9], [12, 49, 10, 8]]) {
      ell(...toW(lu, lv), rx, ry, (x, y, u, v) => bay(x, y) < 0.58 - 0.3 * v ? 2 : 1);
    }
    // Engraved terracotta pot
    for (let v = 62; v <= 96; v += 0.9) {
      const hw = v < 71 ? 31.5 : 26 - (v - 71) * 0.78;
      for (let u = -hw; u <= hw; u += 0.9) {
        const p = toW(u, v), n = u / hw;
        dot(p[0], p[1], v >= 70 && v < 73 ? 1 : (bay(Math.round(p[0]), Math.round(p[1])) < 0.65 - 0.52 * n ? 2 : 1));
      }
    }
    // Foreground diamond macrame net knots
    const knots = [[-18, 73], [0, 78], [18, 73], [-12, 87], [12, 87], [0, 99]];
    for (const [ku, kv] of knots) ell(...toW(ku, kv), 3.2, 3.2, 2);
    seg(...toW(-18, 73), ...toW(0, 78), 1.6, 2); seg(...toW(18, 73), ...toW(0, 78), 1.6, 2);
    seg(...toW(-18, 73), ...toW(-12, 87), 1.6, 2); seg(...toW(0, 78), ...toW(-12, 87), 1.6, 2);
    seg(...toW(0, 78), ...toW(12, 87), 1.6, 2); seg(...toW(18, 73), ...toW(12, 87), 1.6, 2);
    // Trailing vines
    const vLag = Math.sin(a - 0.4) * 4;
    for (const [bu, side] of [[-26, -1], [26, 1]]) {
      for (let i = 0; i < 4; i++) ell(...toW(bu + side * i * 2 + vLag * i * 0.25, 62 + i * 11), 6.2, 4.5, (x, y, u, v) => v > 0.4 ? 1 : 2);
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hanging_macrame_plant_mono;
},
function(){
const leather_boxing_glove_mono = (() => {
  // 赤いボクシンググローブ（1-bit 版画）　12fps・48コマ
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
    let jx = 0, jy = 0;
    if (f < 8) { jx = Math.round(f / 8 * 12); jy = Math.round(-f / 8 * 4); }
    else if (f < 16) { jx = Math.round((1 - (f - 8) / 8) * 12); jy = Math.round(-(1 - (f - 8) / 8) * 4); }
    else if (f >= 24 && f < 32) { jx = Math.round((f - 24) / 8 * 9); }
    else if (f >= 32 && f < 40) { jx = Math.round((1 - (f - 32) / 8) * 9); }
    const ox = jx - 2, oy = jy + 2;
    rect(22 + ox, 71 + oy, 32, 39, (x, y) => (y === 81 + oy || y === 93 + oy || y > 102 + oy) ? 1 : 2);
    ell(85 + ox, 71 + oy, 40, 38, (x, y, u, v) => {
      const l = 0.65 - 0.36 * u - 0.42 * v;
      if (v > 0.52) return ((x - y) % 5 === 0) ? 2 : 1;
      return bay(x, y) < l ? 2 : 1;
    });
    ell(78 + ox, 49 + oy, 16, 7, 2);
    ell(76 + ox, 97 + oy, 20, 14, (x, y, u, v) => bay(x, y) < 0.62 - 0.42 * v ? 2 : 1);
    outline(3);
    if ((f >= 5 && f <= 9) || (f >= 29 && f <= 33)) {
      for (const [lx, ly] of [[131, 50], [136, 71], [129, 92]]) rect(lx, ly, 10, 3, 1);
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return leather_boxing_glove_mono;
},
function(){
const wooden_cajon_drum_mono = (() => {
  // 木箱カホン打楽器（1-bit 版画）　12fps・48コマ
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
    const beat = f % 12;
    const vib = beat < 3 ? (beat & 1 ? 2 : -2) : 0;
    rect(44, 130, 9, 5, 1); rect(94, 130, 9, 5, 1);
    poly([[42, 40], [92, 23], [124, 34], [96, 42]], 2);
    poly([[96, 42], [124, 32], [124, 118], [96, 130]], (x, y) => ((x + y) % 5 === 0) ? 2 : 1);
    const tx = 41 + vib;
    rect(tx, 39, 55, 92, (x, y) => {
      const grain = Math.sin((x - tx) * 0.3 + Math.sin(y * 0.06) * 1.4);
      if (beat < 4 && Math.abs(Math.hypot(x - (tx + 28), y - 78) - (10 + beat * 7)) < 2.5) return 2;
      return grain < -0.5 ? 1 : (bay(x, y) < 0.78 ? 2 : 1);
    });
    for (const [sx, sy] of [[46, 46], [68, 46], [90, 46], [46, 86], [90, 86], [46, 124], [68, 124], [90, 124]]) {
      rect(sx + vib - 1, sy - 1, 3, 3, 1);
    }
    outline(3);
    // Crisp music notes popping off left edge
    for (let n = 0; n < 3; n++) {
      const u = ((f + n * 16) % 48) / 48;
      if (u < 0.85) {
        const nx = Math.round(32 - u * 14 + Math.sin(u * Math.PI * 3 + n) * 5);
        const ny = Math.round(78 - u * 52);
        rect(nx, ny + 4, 6, 5, 1); rect(nx + 4, ny - 8, 3, 14, 1); rect(nx + 6, ny - 8, 5, 4, 1);
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_cajon_drum_mono;
},
function(){
const cut_beeswax_block_mono = (() => {
  // 天然蜜蝋ブロック（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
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
  poly([[78, 32], [133, 60], [78, 88], [23, 60]], (x, y) => {
    const u = (x - 78) / 14, v = (y - 60) / 8;
    const hY = Math.floor(v);
    const fu = Math.abs(((u + (hY & 1) * 0.5) % 1 + 1) % 1 - 0.5);
    const fv = Math.abs((v % 1 + 1) % 1 - 0.5);
    const d = Math.hypot(x - 78, (y - 60) * 2);
    if (d < 33 && (fu > 0.36 || fv > 0.36)) return 1;
    return bay(x, y) < 0.9 ? 2 : 1;
  });
  poly([[23, 60], [78, 88], [78, 124], [23, 96]], (x, y) => bay(x, y) < (0.72 - (y - 60 - (x - 23) * 0.5) / 80) ? 2 : 1);
  poly([[78, 88], [133, 60], [133, 96], [78, 124]], (x, y) => (((x + y) % 5 === 0) ? 2 : 1));
  outline(3);
  base.set(g);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.set(base);
    const sh = f * 4 - 55;
    for (let y = 36; y <= 118; y++) for (let x = 26; x <= 130; x++) {
      const i = y * S + x;
      if (!g[i] || g[i] === 1) continue;
      if (Math.abs((x - 78) + (y - 60) * 0.85 - sh) < 6) g[i] = 2;
    }
    const sp = (f + 10) % 48;
    if (sp < 10) {
      const r = [0, 2, 4, 6, 7, 6, 4, 2, 1, 0][sp];
      for (let k = -r - 1; k <= r + 1; k++) { dot(54 + k, 52, 1); dot(54, 52 + k, 1); }
      for (let k = -r; k <= r; k++) { dot(54 + k, 52, 2); dot(54, 52 + k, 2); }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return cut_beeswax_block_mono;
},
function(){
const wooden_clothes_brush_mono = (() => {
  // 木製洋服ブラシ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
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
    const ox = Math.round(Math.sin(a * 2) * 10);
    const tip = Math.round(Math.sin(a * 2) * -5);
    // Dense bristle tuft lines
    for (let x = 32; x <= 124; x++) {
      const t = (x - 32) / 92, len = 34 + Math.sin(t * Math.PI) * 7;
      for (let k = 0; k < len; k++) {
        const bx = x + ox + Math.round((k / len) * tip);
        const stripe = ((x % 6) === 0 || (x % 6) === 1);
        dot(bx, 76 + k, k < 7 ? 1 : stripe ? 1 : 2);
      }
    }
    // Sculpted wooden handle back with woodgrain hatching
    for (let x = 28; x <= 128; x++) {
      const t = (x - 28) / 100;
      const topY = 46 - Math.sin(t * Math.PI) * 10 + Math.sin(t * Math.PI * 2) * 3;
      const botY = 78 + Math.sin(t * Math.PI) * 3;
      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        const v = (y - topY) / (botY - topY);
        const grain = (Math.floor(y * 0.4 + Math.sin(x * 0.08) * 2) % 3 === 0);
        dot(x + ox, y, v < 0.2 ? 2 : grain ? 1 : (bay(x, y) < (0.72 - v * 0.5) ? 2 : 1));
      }
    }
    outline(3);
    for (const [dx, ph] of [[30, 0], [122, 16], [52, 32]]) {
      const u = ((f + ph) % 48) / 48, dir = dx < 78 ? -1 : 1;
      const px0 = dx + dir * u * 18, py0 = 114 - u * 10;
      dot(px0, py0, 1); dot(px0 + 1, py0, 2);
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_clothes_brush_mono;
},
function(){
const healing_clover_aura_mono = (() => {
  // 四つ葉の回復オーラ（1-bit 版画）　12fps・48コマ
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
    const hover = Math.sin(a * 2) * 5;
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      const rx = 32 + u * 25, ry = 10 + u * 6, cy = 119 - u * 64;
      for (let th = 0; th < 120; th++) {
        const ang = th * Math.PI * 2 / 120;
        dot(78 + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, 1);
        dot(78 + Math.cos(ang) * (rx - 2), cy + Math.sin(ang) * (ry - 1), 2);
      }
    }
    const cx = 78, cy = 74 + hover;
    for (let k = 0; k <= 28; k++) { const t = k / 28; for (let w = -2; w <= 2; w++) dot(cx + w + t * t * 7, cy + 12 + k, w < 0 ? 2 : 1); }
    for (let k = 0; k < 4; k++) {
      const ang = -Math.PI / 4 + k * Math.PI / 2;
      const lx = cx + Math.cos(ang) * 18, ly = cy + Math.sin(ang) * 18;
      for (const s of [-1, 1]) {
        ell(lx + Math.cos(ang + Math.PI / 2) * s * 6, ly + Math.sin(ang + Math.PI / 2) * s * 6, 10.5, 10.5, (x, y, u, v) => bay(x, y) < (0.76 - 0.3 * u - 0.35 * v) ? 2 : 1);
      }
      ell(lx, ly, 10, 10, 2);
      dot(lx - Math.cos(ang) * 3, ly - Math.sin(ang) * 3, 1);
    }
    ell(cx, cy, 7, 7, 2);
    outline(3);
    for (const [mx, ph] of [[34, 0], [122, 16], [46, 32], [110, 8]]) {
      const u = ((f + ph) % 48) / 48, x = Math.round(mx + Math.sin(u * Math.PI * 2) * 5), y = Math.round(126 - u * 98);
      if (y > 16) {
        for (let k = -4; k <= 4; k++) { dot(x + k, y, 1); dot(x, y + k, 1); }
        for (let k = -2; k <= 2; k++) { dot(x + k, y, 2); dot(x, y + k, 2); }
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return healing_clover_aura_mono;
},
function(){
const golden_star_rating_bar_mono = (() => {
  // 三つ星の評価ランク枠（1-bit 版画）　12fps・48コマ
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
  function star(cx, cy, r, lit) {
    const R = Math.ceil(r + 3);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d = Math.hypot(dx, dy);
      const pr = r * (0.46 + 0.54 * Math.pow(0.5 + 0.5 * Math.cos((Math.atan2(dy, dx) + Math.PI / 2) * 5), 1.45));
      if (d <= pr + 2.5) dot(cx + dx, cy + dy, d > pr - 0.5 ? 1 : (lit || bay(cx + dx, cy + dy) < (0.8 - (dx + dy) / (r * 3)) ? 2 : 1));
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    rrect(18, 46, 120, 64, 15, 1);
    rrect(22, 50, 112, 56, 12, (x, y) => y < 57 ? 2 : y > 98 ? 1 : (bay(x, y) < 0.55 ? 2 : 1));
    rrect(27, 55, 102, 46, 8, 1);
    rrect(30, 58, 96, 40, 6, (x, y) => ((x + y) % 6 === 0 && bay(x, y) > 0.65) ? 2 : 1);
    for (const [sx, sy, st] of [[46, 78, 0], [78, 74, 12], [110, 78, 24]]) {
      const t = (f - st + 48) % 48;
      const pop = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
      star(sx, sy - Math.round(pop * 3.5), (sx === 78 ? 20 : 17) + pop * 3.5, pop > 0.45);
    }
    rrect(55, 107, 46, 9, 4, 1); rrect(58, 109, 40, 5, 2, 2);
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) if (Math.abs(dx) + Math.abs(dy) <= 9) dot(78 + dx, 44 + dy, Math.abs(dx) + Math.abs(dy) > 6 ? 1 : 2);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return golden_star_rating_bar_mono;
},
function(){
const striped_hot_air_blimp_mono = (() => {
  // 縞模様の小型飛行船（1-bit 版画）　12fps・48コマ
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
    const a = f * Math.PI * 2 / N;
    const by = Math.round(Math.sin(a) * 5.5);
    for (const cx of [62, 94]) rect(cx, 94 + by, 2, 12, 1);
    rect(59, 105 + by, 38, 16, (x, y) => (y >= 110 + by && y <= 114 + by && ((x - 66) % 10 < 5)) ? 2 : (bay(x, y) < 0.4 ? 2 : 1));
    poly([[28, 48 + by], [48, 32 + by], [58, 50 + by]], 1);
    poly([[28, 80 + by], [48, 96 + by], [58, 78 + by]], 1);
    for (let y = 32; y <= 96; y++) for (let x = 25; x <= 131; x++) {
      const u = (x - 80) / 53, v = (y - 64) / 32;
      const rs = u < 0 ? 1 - Math.abs(u) * 0.25 : 1;
      if (u * u + (v / rs) * (v / rs) > 1) continue;
      const stripe = Math.floor((x - 25) / 13) & 1;
      dot(x, y + by, stripe ? 2 : (bay(x, y) < (0.45 - 0.35 * v) ? 2 : 1));
    }
    const ph = Math.round(Math.abs(Math.sin(a * 6)) * 13) + 2;
    rect(19, 64 + by - ph, 4, ph * 2 + 1, 2);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return striped_hot_air_blimp_mono;
}
]);
