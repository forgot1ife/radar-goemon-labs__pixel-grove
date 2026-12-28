window.pixelBatch("6691-mono",[
function(){
const compact_rice_cooker_mono = (() => {
  // 丸い小型炊飯器（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, c); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(buf, w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && buf[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) buf[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const rattle = f % 16 < 2 ? -2 : 0;
    // Rubber feet
    rect(46, 128, 14, 7, 1); rect(96, 128, 14, 7, 1);
    // Plump rounded cooker shell with stippled ceramic shadow
    ell(78, 97, 49, 38, (x, y, u, v) => bay(x, y) < (0.86 - 0.42 * u - 0.25 * v) ? 2 : 1);
    // Crisp lid seam arc
    const ly = 76 + rattle;
    for (let x = 32; x <= 124; x++) {
      const u = (x - 78) / 46;
      const sy = ly + Math.sqrt(Math.max(0, 1 - u * u)) * 10;
      dot(x, sy, 1); dot(x, sy + 1, 1); dot(x, sy + 2, 1);
    }
    ell(78, ly - 2, 46, 23, (x, y, u, v) => bay(x, y) < (0.88 - 0.4 * u - 0.2 * v) ? 2 : 1);
    // Handle arch atop lid
    for (let x = 48; x <= 86; x++) {
      const t = (x - 67) / 19;
      rect(x, Math.round(ly - 27 + t * t * 14), 1, 6, 1);
      dot(x, Math.round(ly - 25 + t * t * 14), 2);
    }
    // Steam vent hole
    ell(92, ly - 10, 8, 5, 1);
    // Front control bezel & blinking cooking LED indicator
    rect(60, 96, 36, 22, 1); rect(62, 98, 32, 18, 2);
    rect(64, 100, 28, 9, 1);
    rect(68, 103, 12, 3, 2);
    ell(78, 112, 4.5, 3.2, f % 16 < 8 ? 1 : 2);
    outline(g, 3);
    // Fluffy white woodcut steam puffs rising continuously!
    const st = new Uint8Array(S * S); const prev = g; g = st;
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const sx = 92 + Math.sin(u * Math.PI * 3 + i) * 9;
      const sy = 58 - u * 40;
      const r = 5 + Math.sin(u * Math.PI) * 8;
      if (sy > 14) ell(sx, sy, r, r * 0.85, 2);
    }
    g = prev;
    outline(st, 2);
    for (let i = 0; i < S * S; i++) if (st[i]) g[i] = st[i];
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return compact_rice_cooker_mono;
},
function(){
const colored_marble_jar_mono = (() => {
  // ビー玉のガラス瓶（1-bit 版画）　12fps・48コマ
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
  const marbles = [
    [57, 117, 12, 0.72], [78, 119, 12.5, 0.35], [99, 117, 12, 0.55],
    [51, 99, 11.5, 0.42], [71, 100, 12.2, 0.8], [92, 100, 12, 0.28], [108, 99, 10.5, 0.65],
    [60, 82, 12, 0.3], [80, 82, 12, 0.78], [100, 82, 11.5, 0.48],
    [66, 66, 11, 0.6], [87, 66, 11.5, 0.32], [78, 55, 10.5, 0.75]
  ];
  const base = new Uint8Array(S * S);
  // Glass jar silhouette
  for (let y = 45; y <= 130; y++) {
    const hw = y < 56 ? 27 + (y - 45) * 1.2 : y > 118 ? 40 - (y - 118) * 1.2 : 40;
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) dot(x, y, 2);
  }
  // Swirling glossy glass marbles packed inside
  marbles.forEach(([mx, my, mr, t], idx) => {
    ell(mx, my, mr, mr, (x, y, u, v) => {
      if (u * u + v * v > 0.76) return 1;
      if (Math.abs(u * 0.75 + v * 0.55 - Math.sin(u * 2.5 + idx) * 0.22) < 0.24) return 2;
      return bay(x, y) < (t - (u + v) * 0.25) ? 2 : 1;
    });
    ell(mx - mr * 0.36, my - mr * 0.36, 3.2, 2.2, 2);
  });
  // Cork stopper
  for (let y = 20; y <= 37; y++) {
    const hw = 21 + (37 - y) * 0.4;
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
      dot(x, y, ((x * 7 + y * 13) % 13 === 0) ? 1 : (bay(x, y) < (0.76 - (x - 78) / 48) ? 2 : 1));
    }
  }
  for (let y = 37; y <= 46; y++) for (let x = 50; x <= 106; x++) dot(x, y, y === 40 ? 2 : (bay(x, y) < 0.6 ? 2 : 1));
  for (let y = 52; y <= 118; y++) { dot(45, y, 2); dot(46, y, 2); dot(47, y, 2); }
  outline(3);
  base.set(g);

  function star(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r - 2; k <= r + 2; k++) { dot(cx + k, cy, 1); dot(cx, cy + k, 1); }
    for (let k = -r; k <= r; k++) { dot(cx + k, cy, 2); dot(cx, cy + k, 2); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.set(base);
    const seq = [[0, 0], [5, 10], [10, 20], [2, 30], [8, 40]];
    for (const [mIdx, at] of seq) {
      const t = (f - at + 48) % 48;
      if (t < 10) star(Math.round(marbles[mIdx][0] - 3), Math.round(marbles[mIdx][1] - 3), [0, 2, 4, 6, 8, 6, 4, 2, 1, 0][t]);
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colored_marble_jar_mono;
},
function(){
const brass_fountain_inkwell_mono = (() => {
  // 万年筆インク壺（1-bit 版画）　12fps・48コマ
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
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const open = 0.25 + 0.72 * (0.5 - 0.5 * Math.cos(a));

    // Heavy octagonal glass bottle with crisp woodcut facets
    poly([[36, 72], [120, 72], [128, 86], [128, 120], [112, 134], [44, 134], [28, 120], [28, 86]], 1);
    poly([[28, 86], [50, 78], [50, 126], [28, 120]], (x, y) => bay(x, y) < 0.78 ? 2 : 1);
    poly([[50, 78], [106, 78], [106, 126], [50, 126]], (x, y) => y > 110 ? 1 : (bay(x, y) < 0.22 ? 2 : 1));
    poly([[106, 78], [128, 86], [128, 120], [106, 126]], (x, y) => bay(x, y) < 0.35 ? 2 : 1);
    poly([[50, 78], [106, 78], [112, 72], [44, 72]], 2);
    rect(34, 92, 5, 22, 2);
    // Clean engraved paper front label
    rect(58, 94, 40, 22, 1); rect(60, 96, 36, 18, 2);
    rect(66, 102, 24, 2, 1); rect(69, 108, 18, 2, 1);
    // Brass neck collar & shimmering dark ink mouth
    rect(55, 62, 46, 12, (x, y) => x < 72 ? 2 : (bay(x, y) < 0.4 ? 2 : 1));
    ell(78, 62, 20, 7, 1);
    ell(78 + Math.sin(a * 4) * 3, 62, 9, 2.5, 2);
    // Hinged brass lid anchored at back-left (57, 59)
    const ang = -open * 1.15, ca = Math.cos(ang), sa = Math.sin(ang);
    const pt = (u, v) => [57 + u * ca - v * sa, 59 + u * sa + v * ca];
    poly([pt(-2, 0), pt(44, 0), pt(44, -10), pt(34, -20), pt(10, -20), pt(-2, -10)], (x, y) => bay(x, y) < 0.65 ? 2 : 1);
    ell(...pt(21, -24), 7, 5.5, 2);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_fountain_inkwell_mono;
},
function(){
const wooden_blanket_chest_mono = (() => {
  // 金具付きの木製収納箱（1-bit 版画）　12fps・48コマ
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
    const lift = Math.round(Math.pow(0.5 - 0.5 * Math.cos(f * Math.PI * 2 / N), 0.7) * 18);
    // Warm folded blanket peeking out inside!
    rect(28, 72 - lift, 100, lift + 8, 1);
    if (lift >= 4) rect(32, Math.max(58, 76 - lift), 92, 18, (x, y) => (Math.floor(y / 6) & 1) ? 2 : (bay(x, y) < 0.45 ? 2 : 1));
    // Short timber feet & chestnut plank front
    rect(22, 118, 18, 10, 1); rect(116, 118, 18, 10, 1);
    rect(22, 72, 112, 50, (x, y) => {
      if (y === 88 || y === 104 || y === 121) return 1;
      return (x + y * 2) % 14 === 0 ? 1 : (bay(x, y) < (0.62 - (x - 22) / 280) ? 2 : 1);
    });
    // Forged dark iron straps & center lockplate
    for (const sx of [22, 48, 100, 126]) rect(sx, 72, 8, 50, (x, y) => ((x - sx) === 2 && y % 12 === 0) ? 2 : 1);
    rect(68, 75, 20, 22, 1); rect(70, 77, 16, 18, 1); rect(75, 81, 6, 8, 2);
    // Lid rising smoothly
    const ly = 48 - lift;
    poly([[18, ly + 24], [138, ly + 24], [128, ly], [28, ly]], (x, y) => y < ly + 10 ? 2 : (bay(x, y) < 0.58 ? 2 : 1));
    for (const sx of [48, 100]) poly([[sx, ly + 24], [sx + 8, ly + 24], [sx + 5, ly], [sx - 3, ly]], 1);
    rect(73, ly + 20, 10, 13, 1); rect(75, ly + 22, 4, 8, 2);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_blanket_chest_mono;
},
function(){
const glass_barometer_storm_mono = (() => {
  // 雫型ストームグラス（1-bit 版画）　12fps・48コマ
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
  const dropW = y => {
    if (y < 20 || y > 114) return 0;
    const t = (y - 20) / 94;
    return 36 * Math.sin(Math.pow(t, 0.78) * Math.PI) * (0.28 + 0.85 * Math.pow(t, 0.55));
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
  // Turned walnut wooden pedestal
  ell(78, 126, 44, 10, (x, y, u, v) => v > 0.25 ? 1 : (bay(x, y) < (0.6 - u * 0.4) ? 2 : 1));
  for (let y = 112; y <= 126; y++) {
    const hw = 38 + (y - 112) * 0.8;
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) dot(x, y, (y === 112 || y === 125) ? 1 : (bay(x, y) < (0.58 - (x - 78) / 80) ? 2 : 1));
  }
  // Teardrop clear glass flask
  for (let y = 20; y <= 114; y++) {
    const hw = dropW(y);
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
      const u = (x - 78) / Math.max(1, hw);
      if (Math.abs(u) > 0.9) dot(x, y, 1);
      else if (y >= 50) dot(x, y, y < 53 ? 2 : bay(x, y) < (0.36 - u * 0.2) ? 2 : 1);
      else dot(x, y, bay(x, y) < 0.9 ? 2 : 1);
    }
  }
  ell(78, 106, 26, 7, 2); // snow sediment bed
  outline(3);
  base.set(g);
  const flakes = [[64, 0, 1], [80, 9, 0], [95, 18, 1], [72, 27, 0], [88, 36, 1], [60, 14, 0], [78, 22, 1], [96, 30, 0], [67, 39, 1]];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.set(base);
    for (const [fx, ph, big] of flakes) {
      const u = ((f + ph) % 48) / 48;
      const y = 54 + u * 50;
      const hw = Math.max(4, dropW(y) - 8);
      const x = 78 + Math.max(-hw, Math.min(hw, (fx - 78) + Math.sin(u * Math.PI * 3 + ph) * 5));
      dot(x, y, 2);
      if (big) { dot(x - 1, y, 2); dot(x + 1, y, 2); dot(x, y - 1, 2); dot(x, y + 1, 2); dot(x - 2, y, 1); dot(x + 2, y, 1); }
    }
    for (let y = 34; y <= 100; y++) {
      const hw = dropW(y);
      if (hw > 9) { const sx = Math.round(78 - hw * 0.62); dot(sx, y, 2); dot(sx + 1, y, 2); }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_barometer_storm_mono;
},
function(){
const vintage_film_projector_mono = (() => {
  // 小型映写機（1-bit 版画）　12fps・48コマ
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
  function reel(cx, cy, r, ang) {
    ell(cx, cy, r, r, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.85) return u + v < 0 ? 2 : 1;
      if (d < 0.28) return 1;
      if (Math.cos((Math.atan2(v, u) - ang) * 4) > 0.25 && d > 0.4 && d < 0.78) return 0;
      return bay(x, y) < 0.65 - (u + v) * 0.2 ? 2 : 1;
    });
    ell(cx, cy, 4.5, 4.5, 2); dot(cx, cy, 1);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const flick = f % 8 < 4;
    // Projected conical light beam rendered with crisp halftone Bayer fade!
    for (let x = 100; x <= 142; x++) {
      const t = (x - 100) / 42;
      const hh = 7 + t * 22;
      for (let y = Math.floor(96 - hh); y <= Math.ceil(96 + hh); y++) {
        const v = Math.abs(y - 96) / hh;
        const density = (1 - t * 0.55) * (1 - v * 0.65) + (flick ? 0.1 : 0);
        if (bay(x, y) < density) dot(x, y, 2);
        else if (Math.abs(v - 0.96) < 0.08) dot(x, y, 1);
      }
    }
    // Reel support arms
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      rect(Math.round(42 - t * 8), Math.round(78 - t * 30), 4, 4, 1);
      rect(Math.round(68 + t * 10), Math.round(78 - t * 30), 4, 4, 1);
    }
    reel(34, 48, 21, a * 2);
    reel(78, 48, 21, a * 2 + 0.4);
    // Matte-black projector housing with engraved louver lines
    rect(28, 116, 66, 9, 1);
    rect(32, 76, 56, 42, (x, y) => {
      if (y < 80) return 2;
      if (x >= 38 && x <= 62 && y >= 86 && y <= 108 && (y % 5 === 0)) return 2;
      return bay(x, y) < (x > 74 ? 0.1 : 0.25) ? 2 : 1;
    });
    rect(72, 102, 7, 7, 2);
    ell(48, 112, 4, 4, 2);
    rect(88, 84, 14, 24, (x, y) => y < 89 ? 2 : (bay(x, y) < 0.3 ? 2 : 1));
    rect(100, 86, 4, 20, 2);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return vintage_film_projector_mono;
},
function(){
const blue_mail_pillar_box_mono = (() => {
  // 青いレトロ郵便ポスト（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(buf, w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && buf[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) buf[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const bounce = f >= 24 && f < 36 ? Math.round(-Math.sin((f - 24) / 12 * Math.PI) * 5) : 0;
    const by = bounce;
    rect(44, 126, 52, 9, 1);
    rect(48, 120 + by, 44, 8, 1);
    rect(46, 48 + by, 48, 72, (x, y) => {
      const u = (x - 70) / 24;
      return bay(x, y) < (0.72 - u * 0.62) ? 2 : 1;
    });
    ell(70, 44 + by, 26, 20, (x, y, u, v) => bay(x, y) < (0.74 - 0.52 * u - 0.3 * v) ? 2 : 1);
    rect(42, 46 + by, 56, 5, 1);
    ell(70, 24 + by, 6, 4, 2);
    rect(54, 58 + by, 32, 9, 1);
    rect(57, 73 + by, 26, 15, 2);
    for (let k = 0; k < 12; k++) { dot(58 + k, 74 + by + k * 0.6, 1); dot(82 - k, 74 + by + k * 0.6, 1); }
    rect(54, 96 + by, 32, 2, 1); rect(54, 114 + by, 32, 2, 1);
    rect(78, 104 + by, 4, 4, 2);
    outline(g, 3);
    if (f < 26) {
      const u = f / 24;
      const ex = Math.round(124 - u * 48), ey = Math.round(38 + u * 22 - Math.sin(u * Math.PI) * 6);
      const w = u > 0.72 ? Math.max(6, Math.round(28 * (1 - (u - 0.72) / 0.28))) : 28;
      const env = new Uint8Array(S * S); const prev = g; g = env;
      rect(ex - Math.floor(w / 2), ey, w, 16, 2);
      if (w >= 14) { for (let k = 0; k < 7; k++) { dot(ex - 6 + k, ey + 2 + k, 1); dot(ex + 6 - k, ey + 2 + k, 1); } ell(ex, ey + 8, 2.5, 2.5, 1); }
      g = prev; outline(env, 2);
      for (let i = 0; i < S * S; i++) if (env[i]) g[i] = env[i];
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blue_mail_pillar_box_mono;
},
function(){
const snowy_pine_valley_mono = (() => {
  // 雪の松林と渓谷（1-bit 版画・背景）　12fps・48コマ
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
  function pine(cx, by, h, hw) {
    for (let t = 0; t < 4; t++) {
      const y0 = by - h + t * (h / 4) * 0.72, y1 = y0 + (h / 4) * 1.15;
      const w = hw * (0.42 + t * 0.23);
      for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
        const u = (y - y0) / (y1 - y0), sp = w * u;
        for (let x = Math.floor(cx - sp); x <= Math.ceil(cx + sp); x++) {
          if (x > 0 && y > 0 && x < S && y < S && inside(x, y)) {
            base[y * S + x] = u < 0.34 ? 2 : (bay(x, y) < 0.14 ? 2 : 1);
          }
        }
      }
    }
  }
  for (let y = 12; y <= 143; y++) for (let x = 12; x <= 143; x++) {
    if (!inside(x, y)) continue;
    const u = (y - 12) / 80;
    base[y * S + x] = bay(x, y) < (0.08 + u * 0.56) ? 2 : 1;
  }
  // Crisp crescent moon & stars
  for (let y = 20; y <= 46; y++) for (let x = 96; x <= 122; x++) {
    if (Math.hypot(x - 109, y - 33) <= 10 && Math.hypot(x - 114, y - 31) >= 8.5) base[y * S + x] = 2;
  }
  for (const [sx, sy] of [[36, 28], [60, 24], [80, 36], [50, 44], [122, 48]]) { base[sy * S + sx] = 2; base[sy * S + sx + 1] = 2; }
  // Distant engraved mountain peaks
  for (let x = 12; x <= 143; x++) {
    const pk1 = 87 - Math.max(0, 34 - Math.abs(x - 48) * 0.85);
    const pk2 = 87 - Math.max(0, 40 - Math.abs(x - 98) * 0.82);
    const ridge = Math.min(pk1, pk2);
    for (let y = Math.floor(ridge); y <= 104; y++) {
      if (!inside(x, y)) continue;
      const lit = (x < 48 && pk1 <= pk2) || (x >= 64 && x < 98 && pk2 < pk1);
      base[y * S + x] = y - ridge < 12 ? 2 : (lit ? (bay(x, y) < 0.72 ? 2 : 1) : (((x + y) % 5 === 0) ? 2 : 1));
    }
  }
  // Sweeping snowy valley slopes
  for (let y = 90; y <= 143; y++) for (let x = 12; x <= 143; x++) {
    if (!inside(x, y)) continue;
    const hL = 92 + Math.pow((x - 12) / 68, 1.3) * 18, hR = 96 + Math.pow((144 - x) / 68, 1.3) * 18;
    if (y >= Math.min(hL, hR)) {
      const path = Math.abs(x - (78 + Math.sin(y * 0.06) * 12)) < (y - 88) * 0.28 + 4;
      base[y * S + x] = path ? (bay(x, y) < 0.55 ? 2 : 1) : (bay(x, y) < 0.94 ? 2 : 1);
    }
  }
  pine(32, 120, 50, 18); pine(56, 114, 36, 14); pine(122, 120, 54, 19); pine(100, 112, 34, 13);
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
  for (const i of border) base[i] = 1;
  const flakes = Array.from({ length: 24 }, (_, i) => [(i * 37 + 16) % 120 + 18, (i * 11) % 48, i % 3 === 0]);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const g = base.slice();
    for (const [bx, ph, big] of flakes) {
      const u = ((f + ph) % 48) / 48;
      const sx = Math.round(14 + ((bx - 14 + u * 40 + Math.sin(u * Math.PI * 2 + ph) * 5) % 126));
      const sy = Math.round(16 + u * 120);
      if (inside(sx, sy)) {
        g[sy * S + sx] = 2;
        if (big) { g[sy * S + sx + 1] = 2; g[(sy + 1) * S + sx] = 2; }
      }
    }
    for (const i of border) g[i] = 1;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return snowy_pine_valley_mono;
},
function(){
const wooden_dock_pier_end_mono = (() => {
  // 小さな木製桟橋（1-bit 版画）　12fps・48コマ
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
    // Water pool
    for (let y = 94; y <= 130; y++) {
      const u = (y - 112) / 18;
      const hw = 58 * Math.sqrt(Math.max(0.08, 1 - u * u * 0.72));
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const rip = Math.sin(x * 0.16 + a * 2 + y * 0.18) > 0.52;
        dot(x, y, rip ? 2 : (bay(x, y) < 0.28 ? 2 : 1));
      }
    }
    // Back pilings
    for (const px0 of [44, 102]) rect(px0, 50, 11, 50, (x, y) => bay(x, y) < (0.75 - (x - px0) / 15) ? 2 : 1);
    // Perspective plank deck
    poly([[32, 66], [124, 66], [136, 94], [20, 94]], (x, y) => (y % 6 === 0) ? 1 : (bay(x, y) < 0.8 ? 2 : 1));
    rect(20, 94, 116, 9, (x, y) => y === 94 || y === 102 ? 1 : (bay(x, y) < 0.45 ? 2 : 1));
    // Front sturdy pilings + rope wraps
    for (const [px0, pyTop] of [[27, 71], [116, 71], [72, 94]]) {
      const ph = pyTop === 94 ? 25 : 48;
      rect(px0, pyTop, 13, ph, (x, y) => (x === px0 || x === px0 + 12) ? 1 : (bay(x, y) < (0.8 - (x - px0) / 18) ? 2 : 1));
      if (pyTop === 71) { rect(px0 - 2, pyTop + 10, 17, 4, 2); rect(px0 - 2, pyTop + 15, 17, 4, 2); }
    }
    outline(3);
    // Animated white foam rings around piling bases!
    for (const cx of [34, 78, 123]) {
      const r = 10 + Math.sin(a * 2 + cx * 0.1) * 3;
      for (let th = 0; th < 24; th++) {
        const ang = th * Math.PI * 2 / 24;
        if (Math.sin(ang) > -0.1) { dot(cx + Math.cos(ang) * r, 117 + Math.sin(ang) * 4, 2); dot(cx + Math.cos(ang) * r, 118 + Math.sin(ang) * 4, 2); }
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_dock_pier_end_mono;
},
function(){
const embroidered_denim_cap_mono = (() => {
  // 刺繍入りの青い野球帽（1-bit 版画）　12fps・48コマ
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
    const bounce = Math.abs(Math.sin(f * Math.PI * 4 / N));
    const lift = Math.round(bounce * 10);
    const cy = 82 - lift;
    // Soft ground shadow
    ell(78, 123, 46 - bounce * 6, 8, (x, y) => bay(x, y) < 0.25 ? 1 : 0);
    // Denim crown dome with diagonal twill weave & stitched panel seams
    for (let y = cy - 42; y <= cy + 14; y++) {
      const v = (y - (cy + 4)) / 46;
      if (v < -1 || v > 0.25) continue;
      const hw = 44 * Math.sqrt(Math.max(0, 1 - v * v * 0.94));
      for (let x = Math.floor(73 - hw); x <= Math.ceil(73 + hw); x++) {
        const u = (x - 73) / hw;
        if (Math.abs(u) < 0.05 || Math.abs(Math.abs(u) - 0.58) < 0.04) { dot(x, y, y % 5 < 3 ? 2 : 1); continue; }
        const twill = ((x + y) % 6 === 0) ? -0.18 : 0.04;
        dot(x, y, bay(x, y) < (0.62 - 0.35 * u - 0.25 * v + twill) ? 2 : 1);
      }
    }
    ell(73, cy - 42, 6, 4, 2);
    // Bold embroidered star patch on front crown
    for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
      const lim = 12 * (0.48 + 0.52 * Math.max(0, Math.cos((Math.atan2(dy, dx) + Math.PI / 2) * 5)));
      const d = Math.hypot(dx, dy);
      if (d <= lim) dot(64 + dx, cy - 16 + dy, d > lim - 2 ? 1 : 2);
    }
    // Sweeping curved baseball brim with contrast stitching
    for (let x = 50; x <= 130; x++) {
      const t = (x - 50) / 80;
      const topY = cy + 4 + Math.sin(t * Math.PI * 0.95) * 10 + t * 5;
      const th = 10 + Math.sin(t * Math.PI) * 9;
      for (let y = Math.floor(topY); y <= Math.ceil(topY + th); y++) {
        const v = (y - topY) / th;
        if (v > 0.65 && v < 0.8 && x % 4 < 2) { dot(x, y, 2); continue; }
        dot(x, y, bay(x, y) < (v < 0.28 ? 0.85 : v < 0.72 ? 0.42 : 0.12) ? 2 : 1);
      }
    }
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return embroidered_denim_cap_mono;
}
]);
