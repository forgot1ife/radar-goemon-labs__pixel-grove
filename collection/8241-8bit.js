window.pixelBatch("8241-8bit",[
function(){
const savonius_wind_rotor_lab_8bit = (() => {
  // S字羽根が回るサボニウス風車実験　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(2, 18, 19, 2, "#d08c46");
    rect(2, 18, 19, 1, "#f4bc74");
    rect(3, 20, 3, 1, "#7a4420");
    rect(17, 20, 3, 1, "#7a4420");
    rect(7, 16, 5, 2, "#8a94b4");
    line(9, 2, 9, 17, "#a4aecc");
    const a = f / 24 * TAU + 0.8;
    const blades = [
      { c: Math.cos(a), z: Math.sin(a) },
      { c: -Math.cos(a), z: -Math.sin(a) }
    ].sort((p, q) => p.z - q.z);
    for (const b of blades) {
      const w = Math.round(b.c * 6);
      const n = Math.max(2, Math.abs(w));
      const dir = w < 0 || (w === 0 && b.z < 0) ? -1 : 1;
      const front = b.z >= 0;
      part(() => {
        for (let i = 0; i <= n; i++) {
          const tone = i === n ? (front ? "#d0f4ff" : "#4a8cd8")
            : i > n / 2 ? (front ? "#52c0ff" : "#2c62b8") : (front ? "#2c86e0" : "#1c4490");
          rect(9 + dir * i, 5, 1, 10, tone);
        }
      });
    }
    part(() => {
      rect(4, 4, 11, 1, "#e4ecff");
      rect(4, 15, 11, 1, "#b0bcdc");
      px(9, 3, "#ffd048");
    });
    // 豆電球
    const lit = f % 16 >= 4;
    line(12, 17, 18, 17, "#e8404c");
    part(() => {
      rect(17, 15, 3, 3, "#8890b0");
      oval(18, 12, 2, 2, lit ? "#ffe44c" : "#cfdcee");
      px(17, 11, "#ffffff");
      px(18, 13, lit ? "#ff8a1c" : "#8890b0");
    });
    if (lit) { dot(18, 8, "#ffb81c"); dot(15, 9, "#ffb81c"); dot(21, 9, "#ffb81c"); }
    for (let i = 0; i < 2; i++) {
      const t = (f + i * 8) % 16;
      const x = 1 + Math.floor(t / 4), y = 7 + i * 6;
      dot(x, y, "#3cb0f0"); dot(x + 1, y, "#8cd8ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return savonius_wind_rotor_lab_8bit;
},
function(){
const redwood_hollow_root_arch_8bit = (() => {
  // 巨木の根が門を作る森の根トンネル　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 門の向こうの小道
    rect(7, 11, 9, 9, "#bdeea0");
    rect(8, 11, 7, 3, "#eaffc4");
    art(7, 15, ["....t....", "...ttt...", "...tTt...", "..ttTtt..", ".tttTttt."], { t: "#e8c480", T: "#fff0c0" });
    part(() => {
      art(2, 7, [
        "....rRrrrdrdd......",
        "...rRrrrrrrrdd.....",
        "..rRrrrrrrrrrdd....",
        "..rRrrdddddrrrd....",
        ".rRrrd.....drrdd...",
        ".rRrd.......drrd...",
        ".rRrd.......drdd...",
        "rRrrd.......drrdd..",
        "rRrd.........rrrd..",
        "rRrrd.......drRrrd.",
        "rrdrrd.....drrdrrdd",
        "rd.rd.......rd..rdd",
        "rd..d.......d....dd"
      ], { r: "#b0502e", R: "#e08050", d: "#70281e" });
      line(8, 6, 8, 10, "#70281e");
      line(12, 6, 13, 9, "#70281e");
    });
    part(() => {
      oval(6, 5, 4, 3, "#2e8c3c");
      oval(16, 5, 4, 3, "#2e8c3c");
      oval(11, 4, 5, 2.5, "#3ca844");
      art(4, 3, ["..ll....lll", ".llL...llLL", "llL....lL.."], { l: "#9ae85c", L: "#5cc44c" });
      px(15, 3, "#9ae85c"); px(16, 3, "#9ae85c"); px(14, 4, "#5cc44c");
      px(5, 7, "#1c6434"); px(11, 6, "#1c6434"); px(17, 7, "#1c6434"); px(9, 6, "#5cc44c");
    });
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % N;
      const x = [9, 13, 11, 4][i] + Math.round(Math.sin(t / 8 * Math.PI / 1.5));
      const y = 9 + Math.floor(t / 5);
      dot(x, y, i % 2 ? "#fff27a" : "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return redwood_hollow_root_arch_8bit;
},
function(){
const bg_amazon_giant_waterlily_8bit = (() => {
  // 巨大な丸い大鬼蓮が並ぶ朝霧の大河景　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(3, 2, 17, 19, "#48a8c0");
    rect(2, 3, 19, 17, "#48a8c0");
    // 朝空と対岸の森
    rect(3, 2, 17, 2, "#ffd0c0");
    rect(2, 3, 19, 1, "#ffd0c0");
    rect(2, 4, 19, 2, "#ffe8c4");
    oval(6, 5, 1.5, 1.5, "#fffbe0");
    art(2, 4, ["..............dd...", ".........dd..dddd..", "d...d...dddddddddd.", "dddddddddddddddddddd".slice(0, 19)], { d: "#3e8c74" });
    rect(2, 8, 19, 1, "#2c6c64");
    rect(2, 9, 19, 2, "#8cd4d8");
    rect(2, 16, 19, 4, "#2c7c9c");
    rect(3, 20, 17, 1, "#2c7c9c");
    const pad = (cx, cy, rx, ry) => part(() => {
      oval(cx, cy, rx, ry, "#b8e860");
      oval(cx, cy, rx - 1, ry - 1, "#3c9c3c");
      line(cx - rx + 2, cy, cx + rx - 2, cy, "#64c448");
      px(cx, cy - 1, "#64c448");
    });
    pad(6, 11, 3, 1.5);
    pad(16.5, 12, 3.5, 2);
    pad(6.5, 17, 4.5, 2.5);
    pad(17, 18, 3, 2);
    part(() => {
      art(10, 12, [
        "...w...",
        "w.wWw.w",
        "wwwWwww",
        "pwWyWwp",
        ".pwwwp."
      ], { w: "#ffffff", W: "#ffe4f0", y: "#ffd030", p: "#ff98c4" });
    });
    // 流れる朝霧
    const shift = Math.floor(f / 2) % 24;
    for (let i = 0; i < 24; i++) {
      const x = (i + shift) % 24;
      if (x < 2 || x > 20) continue;
      if (i % 12 < 6) dot(x, 9, "#e8f8f4");
      if (i % 12 > 1 && i % 12 < 5) dot(x, 8, "#e8f8f4");
    }
    twinkle(f, 4, 4, 16, "#e8ffd0");
    twinkle(f, 28, 18, 11, "#e8ffd0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_amazon_giant_waterlily_8bit;
},
function(){
const hammerhead_cephalofoil_8bit = (() => {
  // 左右に広がるシュモクザメの頭部　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = wave(f, 48);
    const lean = Math.round(s);
    // 胴と胸びれ
    art(2, 10, [
      "......bbbbbbb......",
      "......bwwwwwb......",
      ".....bbwgwgwbb.....",
      "...bbbbwwwwwbbbb...",
      ".bbbbd.wgwgw.dbbbb.",
      "bbdd...bwwwb...ddbb",
      ".......bbwbb.......",
      "........bbb........",
      "......dbbdbbd......",
      ".....dd.....dd....."
    ], { b: "#5f86ac", d: "#3c5c84", w: "#e4f0fa", g: "#8cacc8" });
    part(() => {
      const rows = [
        "......lllllll......",
        "..lllllbbbbblllll..",
        "llbbbbbbbbbbbbbbbll",
        "bbbbbbbbbbbbbbbbbbb",
        "bbbbbbbbbbbbbbbbbbb",
        "bbbbbbbbbbbbbbbbbbb",
        "dddd.ddbbbbbdd.dddd",
        ".......dddddd......"
      ];
      const pal = { l: "#a8cce4", b: "#749cc0", d: "#48688e" };
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) px(2 + i, 3 + j + (i < 5 ? lean : i > 13 ? -lean : 0), pal[row[i]]);
      });
    });
    const blink = f >= 34 && f < 37;
    for (const [x, dy] of [[2, lean], [17, -lean]]) {
      const y = 5 + dy;
      if (blink) { rect(x, y + 1, 4, 1, "#a8cce4"); rect(x, y + 2, 4, 1, "#251728"); }
      else {
        art(x, y, [".ee.", "ewke", "ekke", ".ee."], { e: "#e4f4ff", k: "#251728", w: "#ffffff" });
      }
    }
    px(9, 8, "#48688e"); px(13, 8, "#48688e");
    rect(10, 10, 3, 1, "#251728"); px(9, 9, "#251728"); px(13, 9, "#251728");
    twinkle(f, 10, 3, 6 + lean, "#c8f4ff");
    twinkle(f, 22, 18, 6 - lean, "#c8f4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return hammerhead_cephalofoil_8bit;
},
function(){
const char_cuckoo_clock_carver_8bit = (() => {
  // 木彫りの小鳥を時計へ仕込む木彫り師　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f % N;
    const out = t < 8 ? 0 : t < 12 ? 1 : t < 30 ? 2 : t < 34 ? 1 : 0;
    // 鳩時計
    part(() => {
      art(11, 2, [
        "....gg....",
        "...rrrr...",
        "..rrrrrr..",
        ".rrrrrrrr.",
        "rrrrrrrrrr",
        ".bbbbbbbd.",
        ".bbbbbbbd.",
        ".bbbbbbbd.",
        ".bbwwwwbd.",
        ".bwwkwwwd.",
        ".bwwkkwwd.",
        ".bbwwwwbd.",
        ".dddddddd."
      ], { g: "#58b848", r: "#8c3c24", b: "#c47c38", d: "#8a4c22", w: "#fff4d0", k: "#251728" });
      rect(14, 7, 4, 3, "#3a2030");
    });
    const sw = Math.round(wave(f, 16));
    line(15, 15, 15 + sw, 18, "#c8a050");
    rect(14 + sw, 18, 3, 2, "#ffd048");
    line(19, 15, 19, 17, "#c8a050");
    rect(18, 18, 2, 3, "#7a4420");
    // 木彫り師
    part(() => {
      art(2, 4, [
        "....f....",
        "..hhfhh..",
        ".hhhhhhh.",
        "yyyyyyyyy",
        ".ssssssy.",
        ".sksssks.",
        ".spssssp.",
        "..ssmmss.",
        ".wwwwwww.",
        "wwgwwwgww",
        "wwggggggw",
        "swgyggygw",
        "..gggggg.",
        "..ggGGgg.",
        "..bb..bb.",
        ".bbb..bbb"
      ], { f: "#ff5a48", h: "#3c9c48", y: "#a86830", s: "#ffd0a8", k: "#251728", p: "#ff9a98", m: "#c4486c", w: "#f4f0ff", g: "#2e8c44", G: "#1e6434", b: "#6a3820" });
    });
    // 腕と青い小鳥
    const lift = out === 0 ? Math.round(wave(f, 8)) : 0;
    part(() => {
      rect(9, 13 + lift, 3, 2, "#f4f0ff");
      rect(12, 12 + lift, 2, 2, "#ffd0a8");
    });
    const bx = [14, 12, 11][out], by = 6;
    if (out > 0) {
      part(() => {
        art(bx, by, [".bbb.", "okbbb", ".bwbB", "..BB."], { b: "#48b0ff", B: "#2468c4", w: "#d8f2ff", k: "#251728", o: "#ffa828" });
      });
    } else {
      art(14, 7, [".bb.", "obbB", ".bB."], { b: "#48b0ff", B: "#2468c4", o: "#ffa828" });
    }
    twinkle(f, 16, 10, 4, "#fff2a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return char_cuckoo_clock_carver_8bit;
},
function(){
const pediatric_spacer_chamber_8bit = (() => {
  // 吸入薬をためる透明な小児スペーサ　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 吸入器
    part(() => {
      rect(17, 2, 3, 3, "#e8404c");
      rect(17, 5, 3, 9, "#ffa828");
      rect(17, 5, 1, 9, "#ffd470");
      rect(19, 5, 1, 9, "#d0701c");
      rect(17, 14, 3, 3, "#ffa828");
    });
    // 透明チャンバー
    part(() => {
      rect(7, 7, 9, 11, "#d4f2ff");
      rect(7, 8, 9, 1, "#ffffff");
      rect(7, 16, 9, 2, "#a4d4f0");
      for (const x of [9, 11, 13]) px(x, 15, "#5898c8");
      rect(15, 6, 2, 13, "#48b4e0");
      rect(7, 6, 1, 13, "#48b4e0");
    });
    const puff = [[14, 11], [13, 13], [12, 10], [13, 12], [11, 12], [14, 10]];
    puff.forEach(([x0, y0], i) => {
      const t = (f + i * 8) % N;
      if (t > 38) return;
      const x = x0 - Math.floor(t / 6);
      const y = y0 + Math.round(Math.sin(t / 6 + i) * 1.4);
      if (x < 8) return;
      px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff");
      px(x + 1, y + 1, "#8cc4e8"); px(x, y + 1, "#a4d4f0");
    });
    // 水色の小児マスク
    const breath = wave(f, 24) > 0.3 ? 1 : 0;
    part(() => {
      art(2, 6, [
        "..bbb",
        ".blbb",
        "blbbb",
        "blbbb",
        "bbbbb",
        "bbbbb",
        "bbbbb",
        "bbbbb",
        "bbbbb",
        "bbbbd",
        "dbbbd",
        ".dbbd",
        "..ddd"
      ], { b: "#62d0f4", l: "#d8faff", d: "#2c8cc4" });
    });
    rect(3, 11 - breath, 1, 2, "#251728");
    rect(5, 11 - breath, 1, 2, "#251728");
    px(4, 14, "#251728"); px(3, 13, "#ff98b0"); px(5, 13, "#ff98b0");
    twinkle(f, 20, 10, 8, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return pediatric_spacer_chamber_8bit;
},
function(){
const weightlifting_bumper_plate_8bit = (() => {
  // 色鮮やかな競技用の重量バンパー円盤　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const k = f % 24;
    const up = k < 3 ? 1 : k < 8 ? 2 : k < 11 ? 1 : 0;
    const y = 11 - up;
    rect(5, 20, 13, 1, "#6a6488");
    part(() => {
      oval(8, y, 6, 8, "#2c6ce0");
      oval(7, y, 4, 6, "#54a4ff");
      oval(8, y, 3, 5, "#2458c0");
    });
    part(() => {
      oval(14, y, 6, 8, "#a8182c");
      oval(13, y, 6, 8, "#ee3440");
      oval(13, y, 4, 6, "#c42034");
      oval(13, y, 3, 5, "#ee3440");
      px(10, y - 5, "#ff9a90"); px(11, y - 6, "#ff9a90"); px(9, y - 4, "#ff9a90"); px(9, y - 3, "#ff9a90");
    });
    part(() => {
      oval(13, y, 2, 3, "#c8d0e8");
      px(12, y - 3, "#ffffff"); px(11, y - 2, "#ffffff"); px(11, y - 1, "#ffffff");
      px(15, y + 2, "#8890b0"); px(14, y + 3, "#8890b0"); px(15, y + 1, "#8890b0");
      rect(12, y - 1, 3, 3, "#3a3456");
      px(12, y - 1, "#5c5880");
    });
    twinkle(f, 12, 11, y - 3, "#fff2a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return weightlifting_bumper_plate_8bit;
},
function(){
const greek_tsarouchia_shoes_8bit = (() => {
  // 大きな黒ポンポンが付く赤い革靴　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = wave(f, 24);
    const jig = Math.round(wave(f, 8));
    const shoe = (x, y, pom) => {
      part(() => {
        art(x, y, [
          "............rr..",
          ".r.......rrRRrr.",
          "rr......rRkkkkr.",
          "rRr...rrrRRrrrr.",
          ".rRrrrRRrrrrrrr.",
          "..rrrrryryryrrd.",
          "...dddddddddddd.",
          "....ttttttt.ttt."
        ], { r: "#e02c38", R: "#ff7462", d: "#98142c", k: "#4a1020", y: "#ffd048", t: "#8a5428" });
      });
      part(() => {
        art(x + 1 + pom, y - 2, [".ppp.", "pqqpp", "pqppp", "ppppp", ".ppp."], { p: "#2a1c36", q: "#706088" });
      });
    };
    shoe(5, s > 0.3 ? 3 : 4, s > 0.3 ? jig : 0);
    shoe(2, s < -0.3 ? 12 : 13, s < -0.3 ? jig : 0);
    twinkle(f, 6, 15, 8, "#ffd0c0");
    twinkle(f, 30, 12, 17, "#ffd0c0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return greek_tsarouchia_shoes_8bit;
},
function(){
const indian_nimbu_pani_mint_8bit = (() => {
  // ライムと香辛料が香る涼やかレモン水　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // ストロー
    line(14, 2, 11, 9, "#ff5a6c");
    px(15, 2, "#ff5a6c");
    part(() => {
      for (let j = 0; j < 14; j++) {
        const inset = j < 5 ? 0 : j < 10 ? 1 : 2;
        for (let x = 4 + inset; x <= 16 - inset; x++) {
          let c = j < 2 ? "#e4f8ff" : j === 2 ? "#f4ffc0" : j < 8 ? "#d4f060" : "#b4dc3c";
          if (x === 4 + inset) c = "#ffffff";
          if (x === 16 - inset) c = j < 3 ? "#a8d4ec" : "#8cb82c";
          px(x, 6 + j, c);
        }
      }
      rect(6, 20, 9, 1, "#a8d4ec");
      // 切子模様
      for (let x = 6; x <= 14; x++) {
        px(x, 16 + ((x % 4) < 2 ? x % 4 : 4 - (x % 4)), "#f4ffd0");
      }
    });
    const ice = (x, y) => art(x, y, ["wwwi", "w..i", "w.wi", "iiii"], { w: "#ffffff", i: "#8cd8e8", ".": "#d4f8f4" });
    const b = wave(f, 24);
    ice(6, 9 + Math.round(b * 0.7));
    ice(11, 11 - Math.round(b * 0.7));
    art(7, 13, [".gg", "glg", "gg."], { g: "#3c9c34", l: "#8ee05c" });
    part(() => {
      art(3, 2, [".mm....", "mMMm.mm", ".mMMmMm", "..mmMm.", "....d.."], { m: "#2e9c48", M: "#72d860", d: "#1c6434" });
    });
    part(() => {
      oval(17, 6, 3, 3, "#4ca830");
      oval(17, 6, 2, 2, "#e8fc90");
      line(17, 4, 17, 8, "#fbffe0"); line(15, 6, 19, 6, "#fbffe0");
      px(17, 6, "#a8d440");
    });
    for (const [x, y0, at] of [[5, 10, 0], [15, 12, 16], [7, 14, 32]]) {
      const t = (f - at + N) % N;
      if (t < 16) { const y = y0 + Math.floor(t / 4); dot(x, y, "#ffffff"); dot(x, y + 1, "#58c0e8"); }
    }
    twinkle(f, 10, 18, 13, "#8cd8ff");
    twinkle(f, 36, 3, 14, "#8cd8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return indian_nimbu_pani_mint_8bit;
},
function(){
const paper_shadow_dragon_toy_8bit = (() => {
  // 棒を動かすと口が開く影絵の竜おもちゃ　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = wave(f, 24);
    const open = s > 0.5 ? 2 : s > -0.2 ? 1 : 0;
    const flap = Math.round(wave(f, 16) * 1.4);
    // 翼
    part(() => {
      for (let i = 0; i < 7; i++) {
        const h = [7, 6, 5, 6, 4, 4, 2][i];
        const tip = Math.round(i * flap / 4);
        for (let j = 0; j < h; j++) {
          const c = j === 0 ? "#fff098" : (i % 2 === 0 ? "#ffc428" : "#e8901c");
          px(12 + i, 9 - i + j + (i > 0 ? 0 : 1) - tip, c);
        }
      }
    });
    // 胴と尾
    part(() => {
      oval(13, 12, 4, 3, "#dc2c34");
      line(16, 13, 19, 14, "#dc2c34"); line(16, 14, 19, 15, "#dc2c34");
      line(19, 14, 20, 11, "#dc2c34"); px(19, 12, "#dc2c34");
      art(19, 9, ["y.", "yy"], { y: "#ffc428" });
      art(10, 11, ["y.y.y.y", ".y.y.y.", "..y.y.."], { y: "#ffc428" });
      line(9, 8, 11, 11, "#dc2c34"); line(10, 8, 12, 11, "#dc2c34"); line(8, 9, 11, 12, "#dc2c34");
    });
    // 頭と開閉するあご
    part(() => {
      art(2, 2, [
        ".....y..y",
        "......yy.",
        "..rrrryr.",
        ".rrwkrrry",
        "rrrkkrrrr",
        "krrrrrryy",
        "rrrrrrrr.",
        "wrwrwrr.."
      ], { r: "#ee3438", y: "#ffd040", w: "#ffffff", k: "#251728" });
    });
    part(() => {
      art(3, 10 + open, ["w.w.rr", "rrrrrr", ".yyyr."], { r: "#c4202c", y: "#ffb428", w: "#ffffff" });
    });
    // 竹棒
    const a = Math.round(s), b = Math.round(wave(f, 24, Math.PI / 2));
    line(9, 15, 7 + a, 20, "#d8a850");
    line(16, 15, 17 + b, 20, "#d8a850");
    px(9, 15, "#fff0a8"); px(16, 15, "#fff0a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return paper_shadow_dragon_toy_8bit;
}
]);
