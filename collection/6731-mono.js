window.pixelBatch("6731-mono",[
function(){
const painted_nesting_doll_mono = (() => {
  // マトリョーシカ（1-bit 版画）　12fps・48コマ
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
    const open = Math.pow(0.5 - 0.5 * Math.cos(f * Math.PI * 2 / N), 0.72);
    const lift = Math.round(open * 29);
    const sy = 92 - Math.round(open * 20);
    ell(78, sy + 14, 19, 18, (x, y, u) => bay(x, y) < 0.6 - u * 0.3 ? 2 : 1);
    ell(78, sy - 4, 14, 13, 1); ell(78, sy - 2, 10, 9, 2);
    dot(74, sy - 2, 1); dot(75, sy - 2, 1); dot(82, sy - 2, 1); dot(83, sy - 2, 1);
    for (let y = 90; y <= 132; y++) {
      const t = (y - 90) / 42, hw = 38 * Math.sin(Math.pow(0.45 + t * 0.55, 0.85) * Math.PI * 0.88);
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / Math.max(1, hw);
        dot(x, y, Math.abs(u) < 0.6 && y > 94 ? 2 : (bay(x, y) < (0.45 - u * 0.35) ? 2 : 1));
      }
    }
    for (const [fx, fy] of [[78, 110], [64, 119], [92, 119]]) { ell(fx, fy, 4.5, 4.5, 1); dot(fx, fy, 2); }
    const uy = 90 - lift;
    for (let y = uy - 48; y <= uy; y++) {
      const t = (y - (uy - 48)) / 48, hw = t < 0.52 ? 26 * Math.sin(t / 0.52 * Math.PI * 0.5 + 0.05) : 26 + (t - 0.52) * 25;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / Math.max(1, hw);
        dot(x, y, y === uy ? 2 : (bay(x, y) < (0.48 - u * 0.35) ? 2 : 1));
      }
    }
    ell(78, uy - 22, 17, 15, 2);
    ell(78, uy - 22, 4, 4, 2);
    ell(72, uy - 22, 2.2, 2.2, 1); ell(84, uy - 22, 2.2, 2.2, 1);
    ell(78, uy - 15, 4, 2, 1);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return painted_nesting_doll_mono;
},
function(){
const brass_wall_sconce_lamp_mono = (() => {
  // 壁掛け真鍮燭台ランプ（1-bit 版画）　12fps・48コマ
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
    const breath = 0.5 + 0.5 * Math.sin(f * Math.PI * 4 / N);
    // Warm dithered candle halo
    const gr = 38 + breath * 11;
    for (let y = 24; y <= 102; y++) for (let x = 54; x <= 134; x++) {
      const d = Math.hypot(x - 94, y - 64);
      if (d < gr && bay(x, y) < (1 - d / gr) * 0.55) dot(x, y, 2);
    }
    ell(41, 82, 14, 40, (x, y, u, v) => Math.hypot(u, v) > 0.8 ? 1 : (bay(x, y) < 0.7 - u * 0.45 ? 2 : 1));
    ell(41, 82, 7, 24, 1);
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, x = 44 + t * 50, y = 89 + Math.sin(t * Math.PI * 1.4) * 25 - t * 14;
      ell(x, y, 5, 5, (xx, yy, u, v) => v < 0 ? 2 : 1);
    }
    ell(94, 71, 14, 7, 1);
    for (let y = 30; y <= 71; y++) {
      const t = (y - 30) / 41, hw = 31 * Math.sin(Math.pow(1 - t * 0.65, 0.7) * Math.PI * 0.55);
      for (let x = Math.floor(94 - hw); x <= Math.ceil(94 + hw); x++) {
        const u = (x - 94) / Math.max(1, hw);
        dot(x, y, Math.abs(Math.sin(u * Math.PI * 2.5)) < 0.14 ? 1 : (bay(x, y) < (0.85 - Math.abs(u) * 0.35 + breath * 0.2) ? 2 : 1));
      }
    }
    ell(94, 31, 30, 7, 2);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_wall_sconce_lamp_mono;
},
function(){
const striped_bowling_pin_mono = (() => {
  // ボウリングピン（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const pinW = v => {
    const t = v / 106;
    if (t < 0.14) return 11 * Math.sqrt(Math.max(0.1, 1 - ((0.14 - t) / 0.14) ** 2));
    if (t < 0.36) return 11 - Math.sin((t - 0.14) / 0.22 * Math.PI) * 2.5;
    if (t < 0.72) return 10.5 + Math.pow((t - 0.36) / 0.36, 0.85) * 14.5;
    return 25 - Math.pow((t - 0.72) / 0.28, 1.35) * 9.5;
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
    const wob = Math.sin(a * 2) * (0.14 + 0.12 * (0.5 - 0.5 * Math.cos(a)));
    const ca = Math.cos(wob), sa = Math.sin(wob);
    for (let v = 0; v <= 106; v += 0.7) {
      const hw = pinW(v);
      const stripe = (v >= 28 && v <= 35) || (v >= 40 && v <= 47);
      for (let u = -hw; u <= hw; u += 0.7) {
        const n = u / Math.max(1, hw);
        const x = 78 + u * ca + (106 - v) * sa, y = 128 - (-u * sa + (106 - v) * ca);
        if (stripe) dot(x, y, bay(Math.round(x), Math.round(y)) < (0.3 - n * 0.25) ? 2 : 1);
        else dot(x, y, bay(Math.round(x), Math.round(y)) < (0.98 - Math.max(0, n - 0.15) * 0.75) ? 2 : 1);
      }
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return striped_bowling_pin_mono;
},
function(){
const wooden_ocarina_blue_mono = (() => {
  // 青い陶器のオカリナ（1-bit 版画）　12fps・48コマ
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
  const base = new Uint8Array(S * S);
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    ell(80 - t * 14, 90 + t * 32, 10 - t * 3, 8 - t * 2, (x, y, u) => bay(x, y) < 0.7 - u * 0.45 ? 2 : 1);
  }
  for (let x = 25; x <= 130; x++) {
    const t = (x - 25) / 105, cy = 80 - Math.sin(t * Math.PI * 0.85) * 14;
    const hy = 31 * Math.sin(Math.pow(t, 0.72) * Math.PI) * (0.4 + 0.7 * (1 - t * 0.35));
    for (let y = Math.floor(cy - hy); y <= Math.ceil(cy + hy); y++) {
      const v = (y - cy) / Math.max(1, hy);
      if (Math.abs(t - 0.25) < 0.03) { dot(x, y, v < 0 ? 2 : 1); continue; }
      dot(x, y, bay(x, y) < (0.68 - 0.5 * v) ? 2 : 1);
    }
  }
  ell(62, 59, 17, 6, 2);
  for (const [hx, hy, r] of [[55, 78, 4.8], [71, 74, 5.2], [87, 71, 4.8], [103, 74, 4], [78, 87, 3.8]]) ell(hx, hy, r, r * 0.9, 1);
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
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      if (u < 0.85) {
        const nx = Math.round(80 + Math.sin(u * Math.PI * 3 + i) * 14 + u * 18), ny = Math.round(57 - u * 37);
        ell(nx, ny, 3.5, 3, 1); for (let k = -9; k <= 0; k++) dot(nx + 3, ny + k, 1);
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_ocarina_blue_mono;
},
function(){
const folded_indigo_fabric_mono = (() => {
  // 藍染め絞りの反物ロール（1-bit 版画）　12fps・48コマ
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
  function shibori(x, y, lit) {
    const gx = ((x % 18) + 18) % 18 - 9, gy = ((y % 18) + 18) % 18 - 9;
    const d = Math.abs(gx) + Math.abs(gy);
    if (d >= 4 && d <= 6) return 2;
    return bay(x, y) < (lit ? 0.3 : 0.12) ? 2 : 1;
  }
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
    for (let y = 78; y <= 126; y++) {
      const t = (y - 78) / 48, sw = Math.sin(t * 4.5 - a * 2) * 6 * t;
      for (let x = Math.floor(32 + sw); x <= Math.ceil(115 + sw); x++) dot(x, y, shibori(x - Math.round(sw), y, Math.sin(t * 4.5 - a * 2) > 0.2));
    }
    for (let x = 32; x <= 119; x++) for (let y = 30; y <= 85; y++) {
      const v = (y - 57) / 27;
      dot(x, y, shibori(x, y, v < -0.2));
    }
    ell(32, 57, 14, 28, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      return d < 0.25 ? 2 : (Math.floor(d * 6.5) & 1 ? 1 : 2);
    });
    ell(121, 57, 7, 27, (x, y, u, v) => Math.hypot(u, v) < 0.35 ? 2 : 1);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return folded_indigo_fabric_mono;
},
function(){
const wooden_honey_dipper_jar_mono = (() => {
  // 蜂蜜瓶とハニーディッパー（1-bit 版画）　12fps・48コマ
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
    const lift = Math.round(Math.sin(f * Math.PI * 2 / N) * 5.5);
    for (let y = 78; y <= 130; y++) {
      const t = (y - 78) / 52, hw = t < 0.16 ? 26 + t * 65 : t > 0.85 ? 36.5 - (t - 0.85) * 35 : 36.5;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        dot(x, y, y < 82 ? 2 : (bay(x, y) < (0.78 - 0.45 * u - (y - 82) * 0.006) ? 2 : 1));
      }
    }
    for (let y = 86; y <= 121; y++) { dot(48, y, 2); dot(49, y, 2); dot(50, y, 2); }
    ell(78, 78, 28, 6.5, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? 2 : 1);
    const dy = 41 - lift, top = dy + 11;
    for (let y = top; y <= 80; y++) {
      const u = (y - top) / Math.max(1, 80 - top), w = 3.5 + Math.pow(Math.abs(u - 0.5) * 2, 1.8) * 3;
      for (let x = Math.floor(78 - w); x <= Math.ceil(78 + w); x++) dot(x, y, x < 79 ? 2 : 1);
    }
    for (let i = 0; i <= 42; i++) { const t = i / 42; ell(82 + t * 42, dy - t * 23, 4, 4, (x, y, u, v) => v < 0 ? 2 : 1); }
    for (let k = -3; k <= 3; k++) {
      ell(78 + k, dy + k * 3.8, 14 - Math.abs(k) * 2.1, 4.2, (x, y, u) => (k & 1) ? 2 : (bay(x, y) < 0.5 - u * 0.3 ? 2 : 1));
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_honey_dipper_jar_mono;
},
function(){
const electric_spark_ring_mono = (() => {
  // 黄色い雷撃リング（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (j * j + k * k <= r * r) dot(x + k, y + j, c);
    }
  }
  const hash = n => { let h = Math.imul(n | 0, 374761393); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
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
    const step = Math.floor(f / 2), a = f * Math.PI * 2 / N;
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const th = a + i * Math.PI * 2 / 24;
      const r = 47 + (i & 1 ? 1 : -1) * (6 + (hash(step * 31 + i * 17) - 0.5) * 6);
      pts.push([78 + Math.cos(th) * r, 78 + Math.sin(th) * r]);
    }
    for (let i = 0; i < 24; i++) seg(pts[i][0], pts[i][1], pts[(i + 1) % 24][0], pts[(i + 1) % 24][1], 5, 1);
    for (let i = 0; i < 24; i++) seg(pts[i][0], pts[i][1], pts[(i + 1) % 24][0], pts[(i + 1) % 24][1], 2.5, 2);
    for (let k = 0; k < 4; k++) {
      const idx = (step * 2 + k * 6) % 24, th = a + idx * Math.PI * 2 / 24;
      seg(pts[idx][0], pts[idx][1], 78 + Math.cos(th) * 60, 78 + Math.sin(th) * 60, 1.8, 2);
    }
    outline(2);
    for (let k = 0; k < 8; k++) {
      const u = ((f + k * 6) % 24) / 24, th = k * Math.PI / 4 + 0.2, r = 50 + u * 16;
      const sx = 78 + Math.cos(th) * r, sy = 78 + Math.sin(th) * r;
      seg(sx, sy, sx + 1, sy, 2, 1); dot(sx, sy, 2);
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return electric_spark_ring_mono;
},
function(){
const shield_buff_badge_icon_mono = (() => {
  // 防御アップ紋章UI（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const shieldHW = (y, pad) => {
    const top = 25 - pad, bot = 131 + pad;
    if (y < top || y > bot) return -1;
    const t = (y - top) / (bot - top);
    if (t < 0.42) return 46 + pad;
    return (46 + pad) * Math.pow(Math.max(0, 1 - Math.pow((t - 0.42) / 0.58, 1.55)), 0.72);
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
    const sweep = f * 4.8 - 46, ay = Math.round(Math.sin(f * Math.PI * 8 / N) * 4);
    for (let y = 23; y <= 133; y++) {
      const hw = shieldHW(y, 3);
      if (hw < 0) continue;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) dot(x, y, x < 78 ? 2 : (bay(x, y) < 0.5 ? 2 : 1));
    }
    for (let y = 32; y <= 122; y++) {
      const hw = shieldHW(y, -6);
      if (hw < 0) continue;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        if (Math.abs((x + y) - (sweep + 78)) < 8) { dot(x, y, 2); continue; }
        dot(x, y, bay(x, y) < (x < 78 ? 0.32 : 0.14) ? 2 : 1);
      }
    }
    for (let k = -18; k <= 18; k++) {
      const y1 = 59 + ay + Math.abs(k), y2 = 82 + ay + Math.abs(k);
      for (let d = 0; d < 6; d++) { dot(78 + k, y1 + d, 2); if (Math.abs(k) <= 15) dot(78 + k, y2 + d, 2); }
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return shield_buff_badge_icon_mono;
},
function(){
const wooden_canal_barge_mono = (() => {
  // 運河の平底船（1-bit 版画）　12fps・48コマ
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
    const a = f * Math.PI * 2 / N, by = Math.round(Math.sin(a * 2) * 3);
    for (const fx of [55, 80]) { rect(fx, 66 + by, 12, 8, 1); rect(fx + 2, 59 + by, 8, 7, 2); }
    rect(41, 56 + by, 7, 16, 1); rect(39, 54 + by, 11, 4, 2);
    rect(34, 73 + by, 74, 21, (x, y) => y < 79 + by ? 2 : (bay(x, y) < 0.4 ? 2 : 1));
    for (const wx of [44, 65, 86]) { rect(wx, 78 + by, 11, 9, 1); rect(wx + 2, 80 + by, 5, 4, 2); }
    poly([[18, 92 + by], [138, 92 + by], [128, 112 + by], [25, 112 + by]], (x, y) => y < 98 + by ? 2 : (((x + y) % 5 === 0) ? 2 : 1));
    for (let x = 14; x <= 141; x++) {
      const topY = Math.round(108 + Math.sin(x * 0.12 + a * 2) * 3.2);
      for (let y = topY; y <= 125; y++) dot(x, y, y < topY + 3 ? 2 : (bay(x, y) < 0.25 ? 2 : 1));
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_canal_barge_mono;
},
function(){
const stone_well_bucket_roof_mono = (() => {
  // 釣瓶の石積み井戸（1-bit 版画）　12fps・48コマ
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
    const a = f * Math.PI * 2 / N, lift = 0.5 - 0.5 * Math.cos(a), by = Math.round(85 - lift * 21);
    rect(41, 50, 9, 48, 2); rect(106, 50, 9, 48, 1);
    rect(48, 64, 62, 7, 2);
    const cy = 67 + Math.round(Math.sin(a * 4) * 8);
    rect(112, Math.min(67, cy), 6, Math.abs(cy - 67) + 4, 1);
    rect(116, cy, 9, 4, 2);
    for (let y = 69; y <= by; y++) { dot(78, y, 1); dot(79, y, 2); }
    rect(69, by, 21, 18, (x, y) => (y === by + 4 || y === by + 13) ? 1 : (bay(x, y) < 0.72 - (x - 69) / 35 ? 2 : 1));
    for (let y = 94; y <= 130; y++) for (let x = 37; x <= 119; x++) {
      const u = (x - 78) / 41, row = Math.floor((y - 94) / 9);
      const mortar = (y - 94) % 9 === 0 || ((x + (row & 1) * 9) % 18 === 0);
      dot(x, y, mortar ? 1 : (bay(x, y) < (0.76 - 0.54 * u) ? 2 : 1));
    }
    rect(32, 90, 92, 7, 2);
    poly([[23, 57], [78, 20], [133, 57]], (x, y) => (y % 7 === 0) ? 1 : (x < 78 ? (bay(x, y) < 0.65 ? 2 : 1) : (((x + y) % 5 === 0) ? 2 : 1)));
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_well_bucket_roof_mono;
}
]);
