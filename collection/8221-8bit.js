window.pixelBatch("8221-8bit",[
function(){
const plush_narwhal_pillow_8bit = (() => {
  // イッカクのぬいぐるみ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      rect(x, y, w, w, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const bob = f % 24 < 12 ? 0 : 1;
  const flap = Math.round(Math.sin(f * Math.PI / 6));
  // 尾びれ
  line(14, 15 + bob, 18, 12 + bob, "#84cdf2", 3);
  art(16, 8 + bob + flap, [
    "bb..b",
    "bbbbb",
    ".bbb.",
    "..b.."
  ], { b: "#5fb4e8" });
  // 体
  part(() => {
    oval(10, 14 + bob, 7.8, 5.8, "#9edcff");
    oval(9, 17 + bob, 6, 2.6, "#f4fbff");
    rect(6, 10 + bob, 4, 1, "#d6f2ff");
    px(5, 11 + bob, "#d6f2ff");
  });
  // にっこり目・ほっぺ・口
  for (const x of [5, 11]) { px(x, 13 + bob, K); px(x + 1, 12 + bob, K); px(x + 2, 13 + bob, K); }
  rect(3, 15 + bob, 2, 1, "#ff8fb4"); rect(14, 15 + bob, 2, 1, "#ff8fb4");
  px(8, 15 + bob, K); px(9, 16 + bob, K); px(10, 15 + bob, K);
  // 金の螺旋角
  part(() => {
    art(3, 2 + bob, [
      "y.....",
      "yo....",
      ".wy...",
      ".yoo..",
      "..wyy.",
      "..yoo.",
      "...wyy",
      "...yoo"
    ], { y: "#ffd12e", o: "#d98c0a", w: "#fff7b0" });
  });
  if (f % 12 < 6) { const c = "#f5a800"; dot(7, 3, c); dot(7, 5, c); dot(6, 4, c); dot(8, 4, c); }
  // 前びれ
  part(() => { rect(12, 17 + bob - (flap > 0 ? 1 : 0), 3, 2, "#5fb4e8"); });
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
return plush_narwhal_pillow_8bit;
},
function(){
const ceramic_koi_relief_tile_8bit = (() => {
  // 紅白の鯉の陶器タイル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  rect(2, 2, 20 - 1, 19, "#173a80");
  rect(2, 2, 19, 1, "#4a74c8"); rect(2, 2, 1, 19, "#4a74c8");
  rect(2, 20, 19, 1, "#0b1c48"); rect(20, 2, 1, 19, "#0b1c48");
  // 広がる波紋
  const p = (f % 24) / 24;
  for (let y = 4; y <= 18; y++) {
    for (let x = 4; x <= 18; x++) {
      const r = Math.hypot(x - 11, y - 11);
      if (Math.abs(r - (7.4 + p * 1.4)) < 0.45 && (x + y) % 3) px(x, y, "#8fc4ff");
    }
  }
  // 巴に泳ぐ二匹の鯉
  part(() => {
    art(4, 4, [
      "....wwwww...",
      "..wwrrrwww..",
      ".wrrrrwwKww.",
      ".wrr..wwwww.",
      "rww.....ww..",
      "r.r........."
    ], { w: "#fff7ee", r: "#f0402c", K: "#251728" });
  });
  part(() => {
    art(7, 13, [
      ".........r.r",
      "..ww.....wwr",
      ".rrrww..rrw.",
      ".wKwwrrrrrw.",
      "..wwwrrrww..",
      "...wwwww...."
    ], { w: "#fff7ee", r: "#f0402c", K: "#251728" });
  });
  // 釉薬の光が横切る
  const s = Math.floor(f * 1.2) - 6;
  for (let y = 3; y <= 19; y++) {
    for (let k = 0; k < 2; k++) {
      const x = s + 18 - y + k;
      if (x < 3 || x > 19) continue;
      const c = g[y * S + x];
      if (c === "#173a80") px(x, y, "#2f5cb0");
      else if (c === "#f0402c") px(x, y, "#ff8a6a");
      else if (c === "#fff7ee") px(x, y, "#ffffff");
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
return ceramic_koi_relief_tile_8bit;
},
function(){
const raw_cochineal_crimson_cake_8bit = (() => {
  // 臙脂の染料餅　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 平たい丸餅
  oval(10, 13, 8, 4.6, "#7c0a2c");
  rect(2, 10, 17, 4, "#7c0a2c");
  oval(10, 10, 8, 4.6, "#c3143c");
  part(() => { oval(10, 9.6, 6, 3, "#d92448"); });
  for (const [x, y] of [[6, 9], [9, 11], [12, 8], [14, 11], [8, 7], [5, 14], [11, 16], [15, 14]]) px(x, y, "#8f0c30");
  // 移ろう赤い光沢
  const s = Math.round(Math.sin(f * Math.PI / 24) * 4);
  rect(9 + s, 8, 3, 1, "#ff7a8c");
  rect(8 + s, 9, 2, 1, "#ff7a8c");
  px(10 + s, 8, "#ffd6dc");
  // 砕けた小片
  part(() => {
    art(14, 14, [
      "..ll..",
      ".lccd.",
      "lcccdd",
      "cccddd",
      ".cddd."
    ], { l: "#ff5a74", c: "#c3143c", d: "#7c0a2c" });
  });
  part(() => { art(3, 18, ["lc.", "ccd"], { l: "#ff5a74", c: "#c3143c", d: "#7c0a2c" }); });
  part(() => { art(9, 19, ["lc", "cd"], { l: "#ff5a74", c: "#c3143c", d: "#7c0a2c" }); });
  // 舞う粉
  [[4, 0], [17, 16], [11, 32], [20, 8]].forEach(([x, off]) => {
    const t = (f + off) % 48;
    if (t < 36) dot(x + Math.round(Math.sin(t / 6)), 7 - Math.floor(t / 8), t % 12 < 6 ? "#d92448" : "#ff6a80");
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
return raw_cochineal_crimson_cake_8bit;
},
function(){
const ancient_greek_lyre_8bit = (() => {
  // 古代ギリシャの竪琴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 象牙色の腕
  const left = [
    "lll..",
    "lili.",
    "..li.",
    ".lli.",
    "lli..",
    "lli..",
    "lli..",
    "lli..",
    ".lli.",
    ".llii",
    "..lli"
  ];
  art(2, 3, left, { l: "#fff1c8", i: "#c99c5a" });
  art(16, 3, left.map(r => r.split("").reverse().join("")), { l: "#fff1c8", i: "#c99c5a" });
  // 横木
  part(() => {
    rect(4, 5, 15, 2, "#a8622a"); rect(4, 5, 15, 1, "#dd9a50");
    rect(2, 5, 2, 2, "#ffd12e"); rect(19, 5, 2, 2, "#ffd12e");
  });
  // 亀甲の胴
  part(() => {
    oval(11, 16.5, 6.4, 4.6, "#a85a18");
    for (const [x, y] of [[7, 15], [11, 14], [15, 15], [9, 18], [13, 18]]) {
      rect(x - 1, y, 3, 2, "#e8a020"); px(x, y, "#ffd55a");
    }
    px(5, 17, "#5c2a0c"); px(17, 17, "#5c2a0c"); px(11, 17, "#5c2a0c");
  });
  rect(8, 16, 7, 1, "#fff0c0");
  // 順に震える七本の弦（間引いて4本+光）
  [8, 10, 12, 14].forEach((x, i) => {
    const t = (f - i * 6 + 48) % 24;
    const on = t < 8;
    for (let y = 7; y <= 15; y++) {
      const dx = on && y > 8 && y < 14 ? (t % 4 < 2 ? 1 : 0) : 0;
      px(x + dx, y, on ? (y % 3 === 0 ? "#ffffff" : "#ffe14a") : "#e0a010");
    }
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
return ancient_greek_lyre_8bit;
},
function(){
const medical_urine_refractometer_8bit = (() => {
  // 手持ちの臨床屈折計　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  function seg(a, b, half, cols) {
    for (let k = a; k <= b; k++) {
      for (let w = -half; w <= half; w++) {
        const x = 4 + Math.ceil((k + w) / 2), y = 19 - Math.floor((k - w) / 2);
        px(x, y, w < 0 ? cols[0] : w > 1 ? cols[2] : cols[1]);
      }
    }
  }
  // 握り → 胴 → 銀の筒先
  part(() => seg(0, 6, 2, ["#6b6785", "#45415c", "#2d2a42"]));
  part(() => seg(7, 16, 3, ["#7fd0ff", "#2477e0", "#144a9c"]));
  part(() => seg(10, 11, 3, ["#f4f6ff", "#c3c9dc", "#848ba6"]));
  part(() => seg(18, 23, 2, ["#f4f6ff", "#c3c9dc", "#848ba6"]));
  // 斜めのプリズム窓
  part(() => {
    art(13, 3, [
      "..ccc..",
      ".cwccc.",
      "cwccccc",
      ".ccccc.",
      "..ccc.."
    ], { c: "#bdf2ff", w: "#ffffff" });
  });
  // 青い液滴と屈折の輝き
  const d = f < 8 ? Math.floor(f / 4) : 2;
  rect(15, 3 + d, 2, 2, "#1c8cff");
  px(15, 3 + d, "#c8eaff");
  if (f >= 8) {
    const r = 1 + Math.floor((f - 8) / 3) % 3;
    const c = ["#ffb000", "#ff5ca8", "#2fc4ff"][r - 1];
    dot(19 + r % 2, 7 + r, c); dot(20, 6 + r, c);
    dot(12 - r, 3 + r % 2, c); dot(11 - r % 2, 2 + r, c);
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
return medical_urine_refractometer_8bit;
},
function(){
const web_keyboard_macro_key_8bit = (() => {
  // 光る歯車キーが連鎖を押すマクロ設定UI　12fps・48コマ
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
    const k = f % 16;
    const d = k < 2 ? 0 : k < 4 ? 1 : k < 7 ? 2 : k < 9 ? 1 : 0;
    // 台座
    rect(2, 16, 11, 4, "#525c8c");
    rect(3, 16, 9, 1, "#8d98c8");
    rect(4, 18, 5, 1, k < 8 ? "#6ff4ff" : "#2d7896");
    part(() => {
      rect(3, 3 + d, 9, 1, "#ffffff");
      rect(2, 4 + d, 11, 10, "#ffffff");
      rect(12, 4 + d, 1, 10, "#c3c7e4");
      rect(2, 13 + d, 11, 3, "#a9aed2");
      rect(3, 13 + d, 9, 1, "#d9dcf2");
    });
    const turn = Math.floor(f / 4) % 2;
    const gear = turn
      ? ["b.....b", ".bllbb.", ".lb.bb.", ".b...b.", ".bb.bd.", ".bbbdd.", "b.....d"]
      : ["...l...", ".bllbb.", ".lb.bb.", "lb...bd", ".bb.bd.", ".bbbdd.", "...d..."];
    art(4, 5 + d, gear, { b: "#2477e8", l: "#62c2ff", d: "#173c9c" });
    for (let i = 0; i < 3; i++) {
      const on = k >= 4 + i * 3 && k < 9 + i * 3;
      const x = 15 + i * 2, y = 4 + i * 4;
      art(x - 1, y, ["a..", "aa.", "aaa", "aa.", "a.."], { a: on ? "#5ff0ff" : "#46619e" });
      if (on) dot(x - 1, y + 2, "#ffffff");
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
return web_keyboard_macro_key_8bit;
},
function(){
const animal_spectacled_bear_8bit = (() => {
  // 目の周りにクリーム色の眼鏡模様の熊　12fps・48コマ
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
    const lean = Math.round(wave(f, 48) * 1.1);
    const step = wave(f, 24);
    // 胴体
    oval(11, 17, 6, 3, "#3d3049");
    art(8, 14, ["CCCCCCC", ".CCCCC.", "..CCC.."], { C: "#f2d49a" });
    const rows = [
      ".FFF.........FFF.",
      "FFnFF.FFFFF.FFnFF",
      "FnnFFHHHFFFFFFnnF",
      ".FFHHFFFFFFFFFFF.",
      ".FCCCCFFFFFCCCCF.",
      "FCCFFCCFFFCCFFCCF",
      "FCFWkFCFFFCFWkFCF",
      "FCFkkFCCFCCFkkFCF",
      "FCCFFCCtttCCFFCCF",
      ".FCCCCttkttCCCCF.",
      "..FFFttrrrttFFF..",
      ".....FFFFFFF....."
    ];
    const pal = { F: "#46374f", H: "#77648a", n: "#b97d78", C: "#ffe9b4", t: "#c99a6c", k: "#251728", W: "#ffffff", r: "#c4546a" };
    part(() => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const tilt = i < 6 ? -lean : i > 10 ? lean : 0;
          px(3 + i, 3 + j + (tilt > 0 ? 1 : 0), pal[row[i]]);
        }
      });
    });
    for (const [x, up] of [[4, step > 0.3], [14, step < -0.3]]) {
      const y = up ? 15 : 17;
      part(() => {
        art(x, y, [".FFF.", "FpFpF", "FFpFF", ".FFF."], { F: "#5a476a", p: "#d99c94" });
      });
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
return animal_spectacled_bear_8bit;
},
function(){
const food_sticky_toffee_pudding_8bit = (() => {
  // 黒糖ソースがとろりと掛かる英国プディング　12fps・48コマ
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
    oval(11, 18, 9, 2, "#eef4ff");
    rect(5, 19, 13, 1, "#93a8d4");
    part(() => {
      rect(5, 10, 13, 7, "#8c4320");
      rect(6, 17, 11, 1, "#8c4320");
      rect(14, 10, 4, 7, "#632a18");
      rect(6, 12, 2, 5, "#b0602a");
      px(9, 15, "#b0602a"); px(12, 14, "#632a18"); px(11, 16, "#632a18"); px(16, 15, "#8c4320");
      // とろりと垂れるソース
      oval(11, 10, 6, 2, "#e9901c");
      const len = [3, 5, 2, 4];
      [5, 8, 13, 16].forEach((x, i) => {
        const n = len[i] + Math.round(wave(f, 48, i * 1.9));
        rect(x, 10, 2, n, "#e9901c");
        px(x, 10 + n - 1, "#ffc446");
        px(x + 1, 10 + n - 1, "#b9600f");
      });
      rect(7, 9, 4, 1, "#ffc446");
    });
    part(() => {
      art(7, 4, ["....w....", "...wws...", "..wwwws..", ".wwssww..", "wwwwwwwss", ".ssssss.."], { w: "#fffdf4", s: "#cbc3e0" });
      art(14, 7, ["mm", ".m"], { m: "#3fae52" });
    });
    dot(6 + (Math.floor(f / 3) % 11), 11, "#fff1b0");
    for (const [x, ph] of [[4, 0], [18, 24]]) {
      const t = (f + ph) % N;
      for (let i = 0; i < 3; i++) {
        const y = 8 - Math.floor((t % 24) / 6) - i;
        if (y > 1) dot(x + Math.round(Math.sin((y + t / 4) * 1.5) * 0.7), y, "#a99fc4");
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
return food_sticky_toffee_pudding_8bit;
},
function(){
const ui_mount_saddle_stamina_8bit = (() => {
  // 蹄鉄と青い拍車帯の騎乗走力UI　12fps・48コマ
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
    const t = (f + 36) % N;
    // 青い拍車帯
    rect(2, 6, 19, 4, "#2c5fc8");
    rect(2, 6, 19, 1, "#6fa8ff");
    for (const x of [3, 19]) { px(x, 8, "#ffe36a"); px(x - 1, 8, "#e8a21c"); px(x + 1, 8, "#e8a21c"); px(x, 7, "#e8a21c"); px(x, 9, "#e8a21c"); }
    part(() => {
      art(6, 2, [
        "...YYYYY...",
        ".YYyyyyyYY.",
        ".Yyo...oyY.",
        "Yyo.....oyY",
        "Yko.....oky",
        "Yy.......yo",
        "Yyo.....oyo",
        "Yko.....oko",
        "Yyo.....oyo",
        "ooo.....ooo"
      ], { Y: "#ffe36a", y: "#ffbf22", o: "#c97a0e", k: "#5a3208" });
    });
    for (let i = 0; i < 3; i++) {
      const x = 2 + i * 7;
      const fill = t < 4 ? 0 : Math.max(0, Math.min(4, t - 8 - i * 9));
      part(() => {
        for (let j = 0; j < 5; j++) {
          const off = j < 2 ? 1 : 0;
          for (let c = 0; c < 4; c++) {
            const on = c < fill;
            px(x + off + c, 15 + j, on ? (j === 0 ? "#d6fdff" : j < 3 ? "#42dcff" : "#1a93d8") : (j === 0 ? "#545c8a" : "#2c3054"));
          }
        }
      });
    }
    twinkle(f, 4, 8, 4, "#fff2a0");
    twinkle(f, 28, 15, 7, "#fff2a0");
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
return ui_mount_saddle_stamina_8bit;
},
function(){
const arctic_aerosani_sled_8bit = (() => {
  // 後部プロペラで雪原を駆ける雪上そり　12fps・48コマ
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
    const bob = f % 8 < 4 ? 0 : 1;
    // 支柱とスキー
    for (const x of [8, 12, 17]) line(x, 15 + bob, x, 18, "#8890b0");
    rect(10, 17, 6, 1, "#b9c6e6");
    rect(5, 19, 7, 1, "#ffffff");
    rect(14, 19, 6, 1, "#ffffff");
    px(20, 18, "#ffffff"); px(12, 19, "#cfe0ff");
    part(() => {
      art(6, 7 + bob, [
        "....rrrrr......",
        "...rcccwRr.....",
        "...rcbbwRr.....",
        ".rrrbbbbRrrr...",
        "rRRRRRRRRRRRrr.",
        "rrrrrrrrrrrrrrr",
        "ryyyyyyyyyyyyr.",
        ".ddddddddddddd.",
        "..dddddddddd..."
      ], { r: "#e83a36", R: "#ff7a62", d: "#9c1a34", c: "#e8fbff", b: "#58b8ee", w: "#ffffff", y: "#ffd248" });
    });
    // 木製プロペラ
    const p = f % 4;
    const h = [7, 5, 2, 5][p];
    part(() => {
      const cy = 10 + bob;
      for (let j = -h; j <= h; j++) {
        const wide = Math.abs(j) > 1 && Math.abs(j) > h - 5 && Math.abs(j) < h;
        px(4, cy + j, "#f6c374");
        px(5, cy + j, "#d99442");
        if (wide) { px(3, cy + j, "#f6c374"); px(6, cy + j, "#a8662a"); }
      }
      rect(3, cy - 1, 4, 3, "#5b6288");
      px(4, cy, "#dce4ff");
    });
    if (p === 2) { line(3, 5 + bob, 3, 7 + bob, "#f6c374"); line(6, 13 + bob, 6, 15 + bob, "#f6c374"); }
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 5) % 12;
      const x = 5 - Math.floor(t / 3), y = 17 - ((i * 2 + Math.floor(t / 4)) % 4);
      dot(x, y, i % 2 ? "#8fc4ee" : "#c4e4ff");
      if (t < 6) dot(x + 1, y, "#8fc4ee");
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
return arctic_aerosani_sled_8bit;
}
]);
