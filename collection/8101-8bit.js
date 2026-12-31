window.pixelBatch("8101-8bit",[
function(){
const bg_poppy_meadow_stone_wall_8bit = (() => {
  // 赤いヒナゲシが一面に揺れる丘の景　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 空と丘
  rect(2, 2, 19, 5, "#4aa0ee");
  rect(2, 7, 19, 3, "#9ad4ff");
  const cx = 3 + Math.round(2 + wave(f, 48) * 2);
  art(cx, 3, [".ww..", "wwwww"], { w: "#ffffff" });
  art(14, 5, [".ww.", "wwww"], { w: "#e8f6ff" });
  each((x, y) => {
    if (x < 2 || x > 20 || y > 16) return "";
    const top = Math.round(9 + Math.sin(x / 4 + 1.3) * 1.4);
    if (y < top) return "";
    if (y === top) return "#8fd24a";
    return y < 12 ? "#4ea53a" : "#2f7d32";
  });
  // 風の波に合わせて花が大きくうねる
  [3, 7, 10, 14, 18].forEach((x) => {
    const s = Math.round(wave(f, 24, -x * 0.45));
    px(x + s, 11, "#f0463c");
  });
  [[4, 13], [9, 12], [13, 13], [18, 12], [3, 15], [7, 15], [11, 15], [16, 15]].forEach(([x, y]) => {
    const w = wave(f, 24, -x * 0.45 - y * 0.2);
    const dx = Math.round(w);
    const up = w * wave(f, 24, -x * 0.45 + 1.5) > 0.3 ? 1 : 0;
    px(x, y + 1, "#1f5c2c");
    px(x + dx, y - up, "#ff6a5a");
    px(x + dx + 1, y - up, "#e0202c");
    px(x + dx, y - up + 1, "#e0202c");
    px(x + dx + 1, y - up + 1, "#8c1024");
  });
  // 素朴な石積みの塀
  rect(2, 17, 19, 4, "#6a5a6e");
  [[2, 17, 4], [7, 17, 5], [13, 17, 3], [17, 17, 4], [2, 19, 2], [5, 19, 5], [11, 19, 4], [16, 19, 5]].forEach(([x, y, w]) => {
    rect(x, y, w, 2, "#b9b0b4");
    rect(x, y, w, 1, "#e6ddd6");
  });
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
return bg_poppy_meadow_stone_wall_8bit;
},
function(){
const owl_facial_feathers_8bit = (() => {
  // 音を集めるフクロウの顔盤羽　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const puff = pulse(f, 6, 12, 18, 28) + pulse(f, 30, 34, 36, 44) * 0.7;
  const rx = 8.4 + puff * 1.1, ry = 8.2 + puff * 1.1;
  each((x, y) => {
    const u = x - 11.5, v = y - 11.5;
    const d = Math.hypot(u / rx, v / ry);
    if (d > 1) return "";
    const a = Math.floor((Math.atan2(v, u) + Math.PI) * 3.5);
    if (d > 0.82) return a % 2 ? "#5a3420" : "#8a5630";
    if (d > 0.64) return a % 2 ? "#fff0cc" : "#c89058";
    return "#f6dcae";
  });
  // ハート形の顔盤を分ける濃い羽
  line(11, 6, 11, 10, "#6a3c22");
  line(12, 6, 12, 10, "#6a3c22");
  line(11, 7, 7, 5, "#6a3c22");
  line(12, 7, 16, 5, "#6a3c22");
  const blink = f >= 40 && f < 43;
  [5, 13].forEach((x) => {
    if (blink) {
      rect(x, 9, 6, 4, "#c89058");
      line(x + 1, 11, x + 4, 11, "#251728");
    } else {
      art(x, 8, [".oooo.", "oYYYYo", "oYKKYo", "oYKKYo", "oYYYyo", ".oooo."], { o: "#6a3c22", Y: "#ffd21a", y: "#e89a10", K: "#140c1c" });
      px(x + 2, 10, "#ffffff");
    }
  });
  art(10, 13, ["bBBd", "bBBd", ".Bd.", ".dd."], { b: "#ffe0a0", B: "#d89a48", d: "#7a4a24" });
  if (puff > 0.6) {
    [[2, 3], [21, 3], [2, 20], [21, 20]].forEach(([x, y]) => dot(x, y, "#c89058"));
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
return owl_facial_feathers_8bit;
},
function(){
const swimming_lane_buoy_line_8bit = (() => {
  // プールを仕切る赤白青の波消し浮き線　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const cols = [
    ["#ff8a80", "#e3263a", "#94102c"],
    ["#ffffff", "#e4eefc", "#9aa8cc"],
    ["#6c8cff", "#2a38c8", "#161c70"]
  ];
  each((x, y) => {
    if (x < 2 || x > 20 || y < 2 || y > 20) return "";
    const v = x + y - 22, u = x - y + 18;
    if (Math.abs(v) > 9) return "";
    if (Math.abs(v) === 5 && u % 6 < 5) return "#251728";
    if (Math.abs(v) <= 4) {
      const k = Math.floor(u / 6), m = u % 6;
      if (m >= 5) return Math.abs(v) <= 1 ? "#f4f8ff" : "";
      const c = cols[((k % 3) + 3) % 3];
      const turn = (Math.floor(f / 3) + k * 2) % 8 - 4;
      if (v === turn || v === turn + 1 && m < 3) return c[0];
      return v > 1 || m === 4 ? c[2] : c[1];
    }
    const r = (u - Math.floor(f / 2) + (v > 0 ? 3 : 0) + 96) % 8;
    if (Math.abs(v) === 7 && r < 4) return "#e8fcff";
    return Math.abs(v) >= 8 ? "#2ca0d8" : "#70d4f4";
  });
  [[5, 10, 0], [10, 17, 12], [15, 3, 24], [19, 9, 36], [3, 14, 30]].forEach(([x, y, ph]) => {
    const t = (f + ph) % 24;
    if (t < 8) glint(x, y, t > 1 && t < 6 ? 2 : 1, "#d8f6ff");
  });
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
return swimming_lane_buoy_line_8bit;
},
function(){
const moroccan_babouche_slippers_8bit = (() => {
  // 尖ったつま先の鮮やかな黄革バブーシュ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const rows = [
    ".......hhhhhh..",
    ".....hhydddddy.",
    "...hhyyyKdddddy",
    ".hhyygyygyyyyyo",
    "hyyygmgmgyyyyoo",
    ".ooyygyygyyooo.",
    "...oooooooooo..",
    "....bbbbbbbb..."
  ];
  const pal = { h: "#ffe870", y: "#ffc41a", o: "#d88408", d: "#8a3c12", K: "#251728", g: "#fff6c0", m: "#d8501c", b: "#7a3a18" };
  const hopA = Math.round(Math.max(0, wave(f, 24)));
  const hopB = Math.round(Math.max(0, -wave(f, 24)));
  art(6, 3 - hopA, rows, pal);
  art(2, 12 - hopB, rows, pal);
  // 金糸刺繍が順にきらり
  const k = (a) => (f >= a && f < a + 9 ? (f >= a + 2 && f < a + 7 ? 2 : 1) : 0);
  glint(11, 7 - hopA, k(3), "#fff6a0");
  glint(7, 16 - hopB, k(20), "#fff6a0");
  glint(16, 6 - hopA, k(36), "#fff6a0");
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
return moroccan_babouche_slippers_8bit;
},
function(){
const ethiopian_jebena_coffee_8bit = (() => {
  // 長い首の黒い土壺から注ぐ珈琲杯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    each((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 ? c : "");
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function steam(x, y, h, f, seed, c) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 黒焼きの丸底ポット
  oval(15.5, 7, 4.8, 4.8, "#382c44");
  each((x, y) => {
    const d = Math.hypot(x - 15.5, y - 7);
    if (d > 4.8) return "";
    if (d > 3.4 && x + y > 25) return "#1c1228";
    if (d < 3.6 && x + y < 19) return "#76628c";
    return "";
  });
  px(13, 4, "#d8c8f0"); px(14, 4, "#a892c4"); px(13, 5, "#a892c4");
  // 細長い首と注ぎ口
  line(12, 6, 8, 8, "#5a4a6c");
  line(12, 7, 8, 9, "#382c44");
  line(12, 8, 9, 10, "#1c1228");
  rect(7, 7, 2, 3, "#5a4a6c");
  px(7, 9, "#382c44");
  // 持ち手と帯飾り
  line(13, 2, 18, 2, "#4a3a5c");
  px(19, 3, "#4a3a5c");
  line(12, 10, 18, 4, "#c8382c");
  px(14, 8, "#ffc838"); px(16, 6, "#ffc838");
  // 白いカップと受け皿
  rect(3, 14, 8, 4, "#fff8ee");
  rect(10, 14, 1, 4, "#b8aac0");
  rect(4, 18, 6, 1, "#d8ccd8");
  rect(4, 14, 6, 1, "#6a3014");
  px(5, 14, "#b0642c"); px(8, 14, "#b0642c");
  line(3, 16, 9, 16, "#2a6cc8");
  px(4, 16, "#e0303a"); px(7, 16, "#e0303a"); px(10, 16, "#14407c");
  rect(2, 19, 11, 1, "#e8dce8");
  rect(3, 20, 9, 1, "#a898b0");
  // 注がれる珈琲
  for (let y = 10; y <= 13; y++) {
    dot(7, y, (y - Math.floor(f / 2) + 48) % 4 === 0 ? "#d08840" : "#6a3014");
  }
  dot((f >> 2) % 2 ? 6 : 8, 13, "#b0642c");
  steam(3, 12, 8, f, 0, "#9c8cb4");
  steam(11, 13, 4, f, 1, "#9c8cb4");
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
return ethiopian_jebena_coffee_8bit;
},
function(){
const tin_clown_unicycle_wire_8bit = (() => {
  // 糸の上を一輪車で進むブリキ道化師　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const x = 11 + Math.round(wave(f, 48) * 2);
  const tilt = Math.round(wave(f, 16) * 1.2);
  // 張られた糸と支柱
  line(2, 20, 20, 20, "#eef4ff");
  [2, 20].forEach((p) => { rect(p, 18, 1, 3, "#b8701c"); px(p, 18, "#ffd048"); });
  // 一輪車
  art(x - 2, 15, [".sss.", "sd.ds", "s.h.s", "sd.ds", ".sss."], { s: "#aab8d8", d: "#4a5474", h: "#ffffff" });
  const sp = Math.floor(f / 2) % 4;
  const spoke = [[0, 1], [1, 1], [1, 0], [1, -1]][sp];
  px(x + spoke[0], 17 + spoke[1], "#e8eeff");
  px(x - spoke[0], 17 - spoke[1], "#e8eeff");
  line(x, 13, x, 16, "#dfe6fa");
  rect(x - 1, 13, 3, 1, "#3a2440");
  // 脚と胴
  px(x - 2, 14, "#e32c34"); px(x - 2, 15, "#ffd21a"); px(x + 2, 14, "#ffd21a"); px(x + 2, 15, "#e32c34");
  rect(x - 2, 9, 2, 4, "#e32c34");
  rect(x, 9, 3, 4, "#ffd21a");
  px(x, 10, "#2a6cd8"); px(x, 12, "#2a6cd8");
  // 顔と帽子
  rect(x - 2, 5, 5, 4, "#fff0e0");
  px(x - 3, 6, "#f4841c"); px(x - 3, 7, "#f4841c"); px(x + 3, 6, "#f4841c"); px(x + 3, 7, "#f4841c");
  px(x - 1, 6, "#251728"); px(x + 1, 6, "#251728");
  px(x, 7, "#e32c34"); px(x - 1, 8, "#c02848"); px(x, 8, "#c02848"); px(x + 1, 8, "#c02848");
  rect(x - 2, 4, 5, 1, "#e32c34");
  rect(x - 1, 3, 3, 1, "#ff5a48");
  px(x, 2, "#ffd21a");
  // バランス棒
  line(x - 6, 11 + tilt, x + 6, 11 - tilt, "#c88430");
  [[-6, tilt], [6, -tilt]].forEach(([dx, dy]) => { px(x + dx, 11 + dy, "#ff4a40"); px(x + dx, 10 + dy, "#ff9080"); });
  px(x - 3, 11 + Math.round(tilt / 2), "#fff0e0");
  px(x + 3, 11 - Math.round(tilt / 2), "#fff0e0");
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
return tin_clown_unicycle_wire_8bit;
},
function(){
const stained_lighthouse_panel_8bit = (() => {
  // 窓辺で光るステンドグラスの小灯台　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const lit = wave(f, 24) > 0;
  const pal = {
    F: "#565070", L: "#251728", b: "#2858c0", c: "#4a90e8",
    y: lit ? "#ffe860" : "#e8a818", Y: lit ? "#ffffff" : "#ffd838",
    r: "#e83040", w: "#fff4e0", u: "#14a0b8", U: "#1868a8", g: "#6aa844"
  };
  art(4, 4, [
    ".....FFFFFF.....",
    "...FFbbLLbbFF...",
    "..FbbbLrrLbbbF..",
    ".FyybLrrrrLbyyF.",
    ".FyyyyLYYLyyyyF.",
    "FbbyyyLYYLyyybbF",
    "FbbbbLLLLLLbbbbF",
    "FLLbbbLwwLbbbLLF",
    "FccLLLLrrLLLLccF",
    "FcccccLrrLcccccF",
    "FccccLwwwwLccccF",
    "FLLLLLwLLwLLLLLF",
    "FuuuLLrLLrLLuuuF",
    "FUUULggggggLUUUF",
    "FuuUULLLLLLUUuuF",
    "FUUuuuUUUUuuuUUF",
    "FFFFFFFFFFFFFFFF"
  ], pal);
  // 吊り金具
  art(10, 2, [".MM.", "M..M"], { M: "#d8a830" });
  if (lit) {
    dot(9, 8, "#ffffff"); dot(14, 8, "#ffffff");
  }
  // 斜めの光沢
  const s = f * 1.5;
  if (f >= 4 && f < 30) {
    for (let y = 5; y < 20; y++) {
      const x = Math.round(s + 8 - y);
      if (x > 4 && x < 19) {
        const c = g[y * S + x];
        if (c && c !== "#251728" && c !== "#565070") px(x, y, "#e8fbff");
      }
    }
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
return stained_lighthouse_panel_8bit;
},
function(){
const raw_dioptase_emerald_ore_8bit = (() => {
  // 深い翠の小結晶が輝く翠銅鉱の原石　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  art(2, 3, [
    ".........h.........",
    "........hld........",
    ".......hllmd.......",
    "...h...hllmd....h..",
    "..hld..hllmd...hld.",
    ".hllmdKhllmdK.hllmd",
    ".hllmdKhllmdKhllmmd",
    ".hllmdKhllmdKhllmmd",
    "..hlmdKhllmdKhlmmd.",
    "...lmmdKlmmdKllmd..",
    "..wwllmdKmmdKlmdww.",
    ".wWWwlmddWwwdmdWws.",
    "wWWWWwddWWWWWWWwwss",
    ".wWWWWWWwwWWWWwsss.",
    "..ssswwwwssswwsss..",
    ".....ssssssssss...."
  ], { h: "#d8fff0", l: "#2ee0a8", m: "#0e9878", d: "#06544c", K: "#0a2830", W: "#fff8f0", w: "#dccfdc", s: "#a494ac" });
  [[11, 4, 0], [17, 7, 12], [5, 8, 24], [8, 12, 36], [15, 12, 42]].forEach(([x, y, a]) => {
    const t = (f - a + 48) % 48;
    if (t < 10) glint(x, y, t > 2 && t < 8 ? 2 : 1, "#d8fff0");
  });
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
return raw_dioptase_emerald_ore_8bit;
},
function(){
const swiss_schwyzerorgeli_8bit = (() => {
  // 花彫刻が可愛いスイスの小型蛇腹楽器　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const w = 6 + Math.round(wave(f, 24) * 2);
  const x = Math.round(11.5 - (10 + w) / 2);
  const wood = (ox) => {
    rect(ox, 8, 5, 13, "#a85a20");
    rect(ox, 8, 5, 1, "#f0a850");
    rect(ox, 9, 1, 11, "#d88434");
    rect(ox + 4, 9, 1, 11, "#6a3014");
    rect(ox, 20, 5, 1, "#6a3014");
  };
  // じゃばら
  for (let i = 0; i < w; i++) {
    const c = i % 2 ? "#fff4e8" : "#e02c3c";
    rect(x + 5 + i, 10, 1, 9, c);
    px(x + 5 + i, i % 2 ? 9 : 19, i % 2 ? "#fff4e8" : "#8c1428");
    px(x + 5 + i, 18, i % 2 ? "#c8b4c0" : "#9c1830");
  }
  wood(x);
  wood(x + 5 + w);
  // エーデルワイス彫刻と丸ボタン
  art(x + 1, 12, [".W.", "WYW", ".W."], { W: "#ffffff", Y: "#ffd21a" });
  px(x + 2, 16, "#f0a850"); px(x + 1, 17, "#f0a850"); px(x + 3, 17, "#f0a850");
  const bx = x + 6 + w;
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 2; i++) {
      px(bx + i * 2, 10 + j * 3, (Math.floor(f / 4) + j + i * 2) % 6 === 0 ? "#ffe060" : "#fff4e8");
      px(bx + i * 2, 11 + j * 3, "#4a2414");
    }
  }
  // 弾み出る音符
  [[5, 0, "#d83858"], [15, 24, "#2478d0"]].forEach(([nx, a, c]) => {
    const t = (f + a) % 48;
    if (t > 34) return;
    const ny = 5 - Math.round(Math.abs(Math.sin(t / 34 * Math.PI)));
    const ox = nx + Math.round(Math.sin(t / 6));
    [[2, -2], [3, -1], [4, 0], [2, -1], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [1, 3], [0, 3], [1, 1]].forEach(([i, j]) => dot(ox + i, ny + j, c));
  });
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
return swiss_schwyzerorgeli_8bit;
},
function(){
const web_color_pipette_pick_8bit = (() => {
  // 色を吸い上げて丸輪に示すスポイトUI　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    each((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 ? c : "");
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const cols = ["#2478f0", "#20c060", "#ffcc10"];
  const step = Math.floor(f / 16), t = f % 16;
  // 16コマごとに次の色へ移り、触れた瞬間にプレビューが切り替わる
  const move = Math.min(1, t / 6);
  const prevPos = (step + 2) % 3;
  const tx = Math.round(2 + 5 * (prevPos + (step - prevPos) * move));
  const lift = t < 6 ? Math.round(Math.sin(t / 6 * Math.PI) * 2) : (t >= 7 && t < 11 ? -1 : 0);
  const shown = t >= 8 ? step : prevPos;
  // プレビュー輪
  oval(6.5, 6.5, 4.8, 4.8, "#dce4f4");
  oval(6.5, 6.5, 3.2, 3.2, cols[shown]);
  px(5, 5, "#ffffff"); px(6, 4, "#ffffff"); px(4, 6, "#ffffff");
  px(9, 9, "#8c98bc"); px(10, 8, "#8c98bc"); px(8, 10, "#8c98bc");
  // 虹色ドット
  ["#2478f0", "#20c060", "#ffcc10", "#f0384c"].forEach((c, i) => {
    const x = 2 + i * 5;
    art(x, 18, ["ccc", "ccc", "ccc"], { c });
    px(x, 18, "#ffffff");
  });
  // スポイト
  const y = 16 - lift;
  const liquid = t >= 7 ? cols[step] : cols[prevPos];
  px(tx + 1, y + 1, "#c8d4ee");
  for (let i = 1; i <= 4; i++) {
    px(tx + 1 + i, y + 1 - i, i <= 3 ? liquid : "#eef4ff");
    px(tx + 2 + i, y + 1 - i, "#c8d4ee");
  }
  line(tx + 4, y - 5, tx + 7, y - 2, "#56648c");
  oval(tx + 6.5, y - 5.5, 2.1, 2.1, "#f4f7ff");
  px(tx + 6, y - 7, "#ffffff"); px(tx + 7, y - 4, "#aab6d8"); px(tx + 8, y - 5, "#aab6d8");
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
return web_color_pipette_pick_8bit;
}
]);
