window.pixelBatch("6721-mono",[
function(){
const digital_pulse_oximeter_mono = (() => {
  // パルスオキシメータ（1-bit 版画）　12fps・48コマ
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
    const oy = Math.round(Math.sin(f * Math.PI * 2 / N) * 1.5);
    rrect(27, 85 + oy, 102, 34, 13, 1);
    rrect(32, 90 + oy, 92, 24, 9, (x, y) => bay(x, y) < 0.35 ? 2 : 1);
    rrect(30, 76 + oy, 96, 18, 4, 1);
    rrect(23, 37 + oy, 110, 50, 18, 1);
    rrect(28, 42 + oy, 100, 40, 14, (x, y) => y > 67 + oy ? (bay(x, y) < 0.45 ? 2 : 1) : 2);
    rrect(41, 46 + oy, 60, 27, 5, 1);
    // Pulsing white heart icon on dark OLED screen
    const beat = f % 16 < 5 ? 6 : 4;
    for (let dy = -beat; dy <= beat; dy++) for (let dx = -beat; dx <= beat; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= beat && !(dy < 0 && dx === 0)) dot(53 + dx, 59 + oy + dy, 2);
    }
    for (let i = 0; i < 34; i++) {
      const ph = (i + f) % 34;
      let wy = 60;
      if (ph === 11) wy = 56; else if (ph === 13) wy = 48; else if (ph === 15) wy = 68; else if (ph === 17) wy = 53; else if (ph === 19) wy = 60;
      dot(64 + i, wy + oy, 2); dot(64 + i, wy + 1 + oy, 2);
    }
    rrect(108, 51 + oy, 14, 14, 7, 1); rrect(111, 54 + oy, 8, 8, 4, 2);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return digital_pulse_oximeter_mono;
},
function(){
const retro_blender_berry_mono = (() => {
  // 苺のレトロミキサー（1-bit 版画）　12fps・48コマ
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
    ell(112, 64, 12, 24, (x, y, u, v) => u * u + v * v < 0.34 ? 0 : 2);
    for (let y = 34; y <= 94; y++) {
      const hw = 24 + (94 - y) * 0.14;
      for (let x = Math.floor(76 - hw); x <= Math.ceil(76 + hw); x++) {
        const u = (x - 76) / hw, sw = Math.sin(u * 3.5 + a * 6) * 5;
        if (y < 52 + sw) dot(x, y, 2);
        else dot(x, y, Math.sin(y * 0.2 + u * 2.2 - a * 8) > 0.3 ? 2 : (bay(x, y) < 0.62 ? 2 : 1));
      }
    }
    for (let i = 0; i < 3; i++) {
      const ph = a * 4 + i * Math.PI * 2 / 3;
      ell(76 + Math.sin(ph) * 16, 71 + Math.cos(ph * 2) * 9, 6.5, 7, 1);
      dot(74 + Math.sin(ph) * 16, 69 + Math.cos(ph * 2) * 9, 2);
    }
    rect(51, 92, 50, 7, 1);
    ell(76, 32, 33, 7, 2); rect(48, 25, 56, 7, 2); ell(76, 22, 9.5, 5, 2);
    for (let y = 98; y <= 130; y++) {
      const t = (y - 98) / 32, hw = 26 + t * 12;
      for (let x = Math.floor(76 - hw); x <= Math.ceil(76 + hw); x++) dot(x, y, bay(x, y) < (0.76 - (x - 76) / 60) ? 2 : 1);
    }
    rect(58, 108, 36, 15, 1); rect(60, 110, 32, 11, 2);
    rect(63, 113, 6, 5, 1); rect(73, 113, 5, 5, 1); rect(82, 113, 5, 5, 1);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return retro_blender_berry_mono;
},
function(){
const pastel_sticky_note_pad_mono = (() => {
  // めくれる付箋ブロック（1-bit 版画）　12fps・48コマ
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
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const peel = 9 + Math.pow(0.5 - 0.5 * Math.cos(f * Math.PI * 2 / N), 0.8) * 25;
    poly([[25, 105], [128, 105], [128, 128], [25, 128]], (x, y) => y % 5 === 0 ? 1 : (bay(x, y) < 0.3 ? 2 : 1));
    poly([[25, 85], [128, 85], [128, 105], [25, 105]], (x, y) => y % 5 === 0 ? 1 : (bay(x, y) < 0.6 ? 2 : 1));
    poly([[25, 30], [128, 30], [128, 85], [25, 85]], (x, y) => bay(x, y) < 0.8 ? 2 : 1);
    const pxF = 128 - peel, pyR = 85 - peel * 0.92;
    poly([[pxF - 4, 85], [128, pyR], [128, 85]], 1);
    poly([[25, 30], [128, 30], [128, pyR], [pxF, 85], [25, 85]], 2);
    for (const ly of [50, 62, 74]) for (let x = 37; x <= Math.min(110, pxF - 2 + (85 - ly)); x++) dot(x, ly, 1);
    poly([[pxF, 85], [128, pyR], [pxF + peel * 0.16, pyR - peel * 0.18]], (x, y) => bay(x, y) < 0.9 ? 2 : 1);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pastel_sticky_note_pad_mono;
},
function(){
const round_pouf_ottoman_mono = (() => {
  // 編み込みニットの丸オットマン（1-bit 版画）　12fps・48コマ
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
    const sq = Math.pow(0.5 - 0.5 * Math.cos(f * Math.PI * 4 / N), 1.4);
    const rx = 55 + sq * 5.5, ry = 40 - sq * 5, cy = 84 + sq * 4.5;
    ell(78, 123, rx - 2, 8.5, (x, y) => bay(x, y) < 0.25 ? 1 : 0);
    ell(78, cy, rx, ry, (x, y, u, v) => {
      const ang = Math.atan2(v + 0.35, u), rad = Math.hypot(u, v + 0.35);
      const rib = Math.sin(ang * 10 + (v > 0 ? v * 2 : 0));
      const braid = Math.sin(rad * 26 + (rib > 0 ? 1.5 : 0));
      if (rib < -0.58 || braid < -0.68) return 1;
      const light = 0.65 - 0.3 * u - 0.4 * v + (rib > 0.3 ? 0.14 : 0);
      return bay(x, y) < light ? 2 : 1;
    });
    ell(78, cy - ry * 0.42, 8, 4.5, 1); ell(78, cy - ry * 0.45, 4, 2, 2);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return round_pouf_ottoman_mono;
},
function(){
const glass_alcohol_burner_mono = (() => {
  // アルコールランプ（1-bit 版画）　12fps・48コマ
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
  for (let y = 71; y <= 126; y++) {
    const t = (y - 71) / 55, hw = 23 + Math.sin(Math.pow(t, 0.72) * Math.PI * 0.65) * 26;
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
      const u = (x - 78) / hw;
      if (y >= 94) dot(x, y, y < 97 ? 2 : (bay(x, y) < (0.48 - Math.abs(u) * 0.25) ? 2 : 1));
      else dot(x, y, bay(x, y) < 0.9 ? 2 : 1);
    }
  }
  for (let y = 74; y <= 116; y++) dot(78 + Math.sin(y * 0.12) * 3, y, 2);
  for (let y = 79; y <= 114; y++) {
    const t = (y - 71) / 55, hw = 23 + Math.sin(Math.pow(t, 0.72) * Math.PI * 0.65) * 26;
    rect(Math.round(78 - hw + 6), y, 4, 1, 2);
  }
  rect(57, 62, 42, 11, (x, y) => x < 72 ? 2 : (bay(x, y) < 0.45 ? 2 : 1));
  rect(69, 52, 18, 11, (x, y) => x < 76 ? 2 : 1);
  rect(75, 45, 6, 8, 2);
  outline(3);
  base.set(g);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.set(base);
    const a = f * Math.PI * 2 / N, sw = Math.sin(a * 4) * 3.5, h = 26 + Math.sin(a * 4) * 4;
    for (let k = 0; k <= h; k += 0.8) {
      const t = k / h, hw = 10.5 * Math.sin(Math.pow(t, 0.55) * Math.PI) * (1 - t * 0.25);
      const fx = 78 + sw * t * t, fy = 50 - k;
      for (let u = -hw; u <= hw; u += 0.8) {
        const n = Math.abs(u) / Math.max(0.5, hw);
        dot(fx + u, fy, n > 0.72 ? 1 : (t < 0.35 && n > 0.35 ? 1 : 2));
      }
    }
    outline(2);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_alcohol_burner_mono;
},
function(){
const handheld_walkie_talkie_mono = (() => {
  // 携帯トランシーバー（1-bit 版画）　12fps・48コマ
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
    rrect(48, 20, 14, 34, 4, 1); rect(53, 24, 4, 28, 2);
    rrect(36, 64, 12, 23, 4, 1); rect(39, 67, 6, 17, 2);
    rrect(82, 39, 18, 16, 4, 1); rect(86, 43, 10, 8, 2);
    rrect(43, 50, 60, 83, 11, 1);
    rrect(48, 55, 50, 73, 8, (x, y) => (x < 56 || x > 89) ? 2 : (bay(x, y) < 0.25 ? 2 : 1));
    rrect(71, 57, 9, 9, 2, 1); rect(73, 59, 5, 5, f % 16 < 8 ? 2 : 1);
    rrect(57, 71, 32, 16, 2, 1); rect(59, 73, 28, 12, 2);
    rect(63, 80, 3, 3, 1); rect(68, 77, 3, 6, 1); rect(73, 75, 3, 8, 1);
    for (let k = 0; k < 5; k++) { rect(59, 94 + k * 7, 28, 2, 2); rect(59, 96 + k * 7, 28, 2, 1); }
    // Expanding signal wave arcs pulsing from antenna tip
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      if (u > 0.85) continue;
      const r = 9 + u * 36;
      for (let a = -0.7; a <= 0.7; a += 0.08) {
        const sx = Math.round(55 + Math.cos(a) * r), sy = Math.round(30 + Math.sin(a) * r * 0.85);
        if (sx >= 64 && sx <= 134 && sy >= 12 && sy <= 55) { rect(sx - 1, sy - 1, 3, 3, 1); dot(sx, sy, 2); }
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return handheld_walkie_talkie_mono;
},
function(){
const lavender_hills_sunset_mono = (() => {
  // 夕焼けのラベンダー畑（1-bit 版画・背景）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const inside = (x, y) => {
    const dx = Math.max(26 - x, x - 129, 0), dy = Math.max(26 - y, y - 129, 0);
    return dx * dx + dy * dy <= 220;
  };
  const base = new Uint8Array(S * S);
  for (let y = 12; y <= 143; y++) for (let x = 12; x <= 143; x++) {
    if (!inside(x, y)) continue;
    base[y * S + x] = bay(x, y) < (0.14 + (y - 12) / 74 * 0.78) ? 2 : 1;
  }
  for (let y = 46; y <= 88; y++) for (let x = 56; x <= 100; x++) if (inside(x, y) && Math.hypot(x - 78, y - 71) < 19) base[y * S + x] = 2;
  for (let x = 12; x <= 143; x++) {
    const h1 = Math.round(76 + Math.sin(x * 0.04 + 0.4) * 8);
    const h2 = Math.round(85 + Math.sin(x * 0.05 + 2.8) * 7);
    for (let y = h1; y <= 98; y++) if (inside(x, y)) base[y * S + x] = bay(x, y) < 0.35 ? 2 : 1;
    for (let y = h2; y <= 108; y++) if (inside(x, y)) base[y * S + x] = 1;
  }
  const border = [];
  for (let y = 9; y < S - 9; y++) for (let x = 9; x < S - 9; x++) {
    const i = y * S + x;
    if (base[i]) continue;
    let hit = false;
    for (let dy = -3; dy <= 3 && !hit; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9 && base[(y + dy) * S + (x + dx)]) { hit = true; break; }
    }
    if (hit) border.push(i);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const g = base.slice();
    const a = f * Math.PI * 2 / N;
    for (let y = 90; y <= 143; y++) for (let x = 12; x <= 143; x++) {
      if (!inside(x, y)) continue;
      const d = (y - 88) / 56, fan = (x - 78) / (14 + d * 50);
      const rp = (((fan * 2.4 + Math.sin(d * 9 - a * 2 + fan * 1.4) * 0.14) % 1) + 1) % 1;
      g[y * S + x] = rp < 0.25 ? 1 : rp < 0.55 ? (bay(x, y) < 0.45 ? 2 : 1) : 2;
    }
    for (let i = 0; i < 16; i++) {
      const bx = 18 + i * 8, sw = Math.round(Math.sin(a * 2 + i * 0.55) * 4);
      for (let k = 0; k < 18; k++) {
        const y = 141 - k, x = bx + Math.round(sw * k / 18);
        if (inside(x, y)) { g[y * S + x] = k > 8 ? 2 : 1; g[y * S + x + 1] = 1; }
      }
    }
    for (const i of border) g[i] = 1;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return lavender_hills_sunset_mono;
},
function(){
const ice_floe_drift_tile_mono = (() => {
  // 流氷ブロック（1-bit 版画）　12fps・48コマ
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
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N, oy = Math.round(Math.sin(a * 2) * 4);
    for (let y = 83; y <= 126; y++) {
      const u = (y - 104) / 22, hw = 58 * Math.sqrt(Math.max(0.08, 1 - u * u * 0.72));
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const rip = Math.sin(x * 0.16 + a * 2 + y * 0.16) > 0.5;
        dot(x, y, rip ? 2 : (bay(x, y) < 0.25 ? 2 : 1));
      }
    }
    poly([[28, 71 + oy], [73, 98 + oy], [128, 76 + oy], [124, 94 + oy], [73, 114 + oy], [30, 89 + oy]], (x, y) => x < 73 ? (bay(x, y) < 0.6 ? 2 : 1) : (((x + y) % 5 === 0) ? 2 : 1));
    poly([[30, 62 + oy], [60, 39 + oy], [108, 44 + oy], [128, 67 + oy], [105, 87 + oy], [55, 89 + oy]], 2);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_floe_drift_tile_mono;
},
function(){
const plaid_wool_scarf_knot_mono = (() => {
  // タータンチェックのマフラー（1-bit 版画）　12fps・48コマ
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
  function tartan(x, y, shade) {
    const gx = ((x % 22) + 22) % 22, gy = ((y % 22) + 22) % 22;
    if (gx === 11 || gy === 11 || gx === 12 || gy === 12) return 2;
    const vx = gx < 7, vy = gy < 7;
    if (vx && vy) return 1;
    if (vx || vy) return ((x + y) & 1) ? 2 : 1;
    return bay(x, y) < (shade > 0 ? 0.8 : 0.45) ? 2 : 1;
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
    const sw = Math.sin(f * Math.PI * 2 / N) * 6;
    for (let y = 66; y <= 116; y++) {
      const t = (y - 66) / 50, sx = 55 - t * 7 + sw * t;
      for (let x = Math.floor(sx - 12); x <= Math.ceil(sx + 12); x++) dot(x, y, tartan(x - Math.round(sw * t), y, 0));
    }
    for (let i = -9; i <= 9; i += 4) for (let k = 0; k < 11; k++) dot(48 + sw + i, 117 + k, i === 0 ? 2 : 1);
    for (let y = 64; y <= 120; y++) {
      const t = (y - 64) / 56, sx = 90 + t * 11 + sw * t;
      for (let x = Math.floor(sx - 13); x <= Math.ceil(sx + 13); x++) dot(x, y, tartan(x - Math.round(sw * t), y, 1));
    }
    for (let i = -11; i <= 11; i += 4) for (let k = 0; k < 12; k++) dot(101 + sw + i, 121 + k, i % 8 === 0 ? 2 : 1);
    ell(78, 48, 48, 24, (x, y, u, v) => u * u + (v + 0.1) ** 2 < 0.28 ? 0 : tartan(x, y, v < 0 ? 1 : 0));
    ell(73, 69, 19, 14, (x, y, u, v) => tartan(x, y, v < 0 ? 1 : 0));
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return plaid_wool_scarf_knot_mono;
},
function(){
const mint_mojito_tall_glass_mono = (() => {
  // ミント葉モヒート（1-bit 版画）　12fps・48コマ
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
  const poly = (pts, c) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, c);
    }
  };
  function leaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -len; u <= len; u += 0.9) {
      const t = (u + len) / (2 * len), w = wid * Math.sin(t * Math.PI);
      for (let v = -w; v <= w; v += 0.9) dot(cx + u * ca - v * sa, cy + u * sa + v * ca, Math.abs(v) < 1.2 ? 2 : (v < 0 ? 2 : 1));
    }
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
    const sw = Math.sin(f * Math.PI * 4 / N) * 0.05;
    for (let i = 0; i <= 54; i++) { const t = i / 54; ell(87 + t * 18, 72 - t * 50, 3.2, 3.2, i % 4 < 2 ? 1 : 2); }
    leaf(60, 39, -2.1 + sw, 14, 7); leaf(73, 34, -1.2 + sw, 15, 7.2); leaf(85, 44, -0.5 + sw, 12, 6);
    for (let y = 46; y <= 132; y++) for (let x = 50; x <= 106; x++) {
      dot(x, y, y < 55 ? 2 : y > 123 ? 1 : (bay(x, y) < 0.78 ? 2 : 1));
    }
    poly([[57, 87], [76, 82], [80, 100], [60, 105]], 1);
    poly([[59, 89], [74, 84], [78, 98], [62, 103]], 2);
    poly([[78, 96], [98, 92], [96, 110], [80, 112]], 1);
    leaf(66, 101, -0.8, 11, 5.5); leaf(85, 82, 0.5, 10, 5);
    ell(48, 50, 15, 15, 1); ell(48, 50, 12, 12, 2);
    ell(48, 50, 9.5, 9.5, (x, y, u, v) => Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.22 ? 2 : 1);
    for (const [bx, ph] of [[62, 0], [74, 12], [86, 24], [68, 36]]) {
      const u = ((f + ph) % 48) / 48;
      ell(bx + Math.sin(u * Math.PI * 3) * 3, 120 - u * 62, 2.2, 2.2, 1); dot(bx, 120 - u * 62, 2);
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mint_mojito_tall_glass_mono;
}
]);
