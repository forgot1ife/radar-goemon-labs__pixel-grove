window.pixelBatch("8761-8bit",[
function(){
const bg_aurora_icebreaker_sea_8bit = (() => {
  // 極光と砕氷船の海　12fps・48コマ
  const S = 24, N = 48;
  const K = "#05071c";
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
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 角丸の夜空と海
  rect(4, 3, 16, 19, "#0c1038");
  rect(3, 4, 18, 17, "#0c1038");
  rect(3, 14, 18, 7, "#12386c");
  rect(4, 21, 16, 1, "#12386c");
  // 揺らめくオーロラ
  for (let x = 3; x <= 20; x++) {
    const y = 6 + Math.round(1.5 * Math.sin(x * 0.55 + f * Math.PI / 24));
    px(x, y - 2, (x + Math.floor(f / 4)) % 5 === 0 ? "#b87cf0" : "#1a6c68");
    px(x, y - 1, "#28d890");
    px(x, y, "#90ffc0");
    px(x, y + 1, "#1c8c74");
  }
  px(5, 9, "#ffffff"); px(19, 10, f % 16 < 8 ? "#ffffff" : "#6a7ac0"); px(17, 3, "#ffffff");
  // 砕氷船
  rect(9, 8, 3, 3, "#ffb020");
  rect(9, 8, 3, 1, "#2a1830");
  rect(8, 11, 6, 3, "#f4f6ff");
  px(9, 12, "#ff9c10"); px(11, 12, "#ff9c10"); px(13, 12, "#ff9c10");
  rect(5, 14, 15, 1, "#ff6a5a");
  rect(5, 15, 14, 1, "#e8323c");
  rect(6, 16, 12, 1, "#a81c34");
  rect(14, 13, 5, 1, "#e8323c");
  px(5, 14, "#ffd0c0");
  // サーチライト
  px(15, 11, "#fff8b0");
  const s = Math.round(Math.sin(f * Math.PI / 24));
  for (let i = 1; i <= 4; i++) {
    px(15 + i, 11 + Math.round(s * i / 4), "#fff078");
    if (i > 2) px(15 + i, 12 + Math.round(s * i / 4), "#b8a84c");
  }
  // 流氷と船首の波紋
  rect(3, 17, 5, 2, "#e8f6ff"); rect(3, 19, 4, 1, "#8ac0e8");
  rect(14, 18, 6, 2, "#e8f6ff"); rect(15, 20, 4, 1, "#8ac0e8");
  rect(9, 20, 3, 1, "#e8f6ff");
  const w = Math.floor(f / 4) % 3;
  px(4 - (w > 1 ? 1 : 0), 16, "#c8f4ff");
  rect(5 - w, 16, 2 + w, 1, "#c8f4ff");
  rect(8 + w, 17, 3, 1, "#6cc8f0");
  px(19, 15 + (w > 0 ? 1 : 0), "#c8f4ff");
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
return bg_aurora_icebreaker_sea_8bit;
},
function(){
const sport_kyudo_yugake_glove_8bit = (() => {
  // 弓道の弽　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const pal = { H: "#ffd090", M: "#d88c44", D: "#9a5424", K: "#251728" };
  art(3, 3, [
    ".......HM..HM...",
    "......HMMKHMMD..",
    "......HMMKHMMD..",
    "......HMMKHMMD..",
    "HHM...HMMKHMMD..",
    "HMMM..DDDKDDDD..",
    ".DMMMKHMMMMMMD..",
    "..DMMMKHMMMMMMD.",
    "...DMMMKMMMMMMD.",
    "....DDMMMMMMMD..",
    ".....HMMMMMMDD.."
  ], pal);
  // 紫の組み紐と手首
  rect(8, 14, 10, 4, "#8a34c8");
  for (let i = 0; i < 10; i++) {
    px(8 + i, 14 + (i % 2), "#d488ff");
    px(8 + i, 16 + (i % 2), "#54148c");
  }
  rect(9, 18, 9, 2, "#b86c30");
  rect(9, 18, 1, 2, "#e8a458");
  rect(9, 19, 9, 1, "#7a3c14");
  // 揺れる結び紐
  const s = Math.sin(f * Math.PI / 12);
  rect(6, 14, 3, 3, "#a848e0");
  px(6, 14, "#e8b0ff");
  line(6, 16, 4 + Math.round(s), 19, "#8a34c8");
  line(7, 17, 7 + Math.round(s * 0.7), 20, "#a848e0");
  px(4 + Math.round(s), 20, "#d488ff");
  // 鹿革の艶
  const g2 = f % 48;
  if (g2 < 16) {
    const y = 4 + Math.floor(g2 / 2);
    px(10, y, "#fff0cc");
    px(10, y + 1, "#fff0cc");
  }
  spark(19, 6, f - 24, "#f0a000");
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
return sport_kyudo_yugake_glove_8bit;
},
function(){
const cloth_medieval_turnshoe_poulaine_8bit = (() => {
  // 中世のとがり靴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const pal = { L: "#58cc78", G: "#1c8450", D: "#0c5438", K: "#251728", Y: "#ffd030", y: "#b87810", s: "#b87438", h: "#062418" };
  art(5, 6, [
    "LL..............",
    "LGG.............",
    ".GG.......LLLLL.",
    "..GG.....LhhhhhL",
    "..LGG....GhhhhhG",
    "..GGGL...LLhhhGG",
    "...GGGLLLGGGGGGG",
    "...GGGGGGGGYYGGD",
    "....GGGGGGyKKyGD",
    ".....GGGGGGYYGDD",
    "......DGGGGGGDDD",
    "......DDDDDDDDD.",
    "......sss..ssss."
  ], pal);
  // つま先の金鈴がりんりん揺れる
  const s = Math.round(Math.sin(f * Math.PI / 6) * (f % 48 < 32 ? 1 : 0.3));
  px(4, 6, "#b87810");
  art(2 + s, 8, [
    ".Y.",
    "wYY",
    "YKy"
  ], { Y: "#ffd030", y: "#b87810", w: "#fff8c0", K: "#251728" });
  px(3, 7, "#b87810");
  if (f % 12 < 5) { dot(2, 13, "#f0a000"); dot(6, 15, "#f0a000"); }
  spark(10, 5, f - 34, "#f0a000");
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
return cloth_medieval_turnshoe_poulaine_8bit;
},
function(){
const drink_french_diabolo_menthe_8bit = (() => {
  // ミントの仏炭酸　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 背の高いグラス
  rect(6, 7, 12, 13, "#e4f8ff");
  rect(7, 20, 10, 2, "#a8d4ec");
  // 翠のグラデーション
  const tone = ["#c8fbe0", "#a4f4cc", "#74e8b0", "#48d894", "#24c47c", "#10a868", "#088850", "#046c40", "#035834"];
  tone.forEach((c, i) => rect(7, 11 + i, 10, 1, c));
  rect(7, 10, 10, 1, "#ffffff");
  rect(6, 6, 12, 1, "#ffffff");
  rect(6, 7, 1, 13, "#8cc4e4");
  rect(17, 7, 1, 13, "#6aa4d0");
  rect(8, 8, 1, 10, "#ffffff");
  // ストロー
  line(16, 3, 13, 10, "#f03848");
  px(16, 3, "#ffffff"); px(15, 5, "#ffffff"); px(14, 8, "#ffffff");
  // 氷
  rect(9, 11, 3, 3, "#e0fff2"); px(11, 13, "#8ce8c0");
  rect(13, 13, 3, 3, "#c4fbe4"); px(15, 15, "#54d098");
  // 炭酸の泡
  [[10, 0], [13, 5], [15, 11], [9, 9], [12, 14]].forEach(([x, p]) => {
    const t = (f + p) % 16;
    const y = 18 - Math.floor(t * 0.62);
    px(x + (t % 8 < 4 ? 0 : 1), y, "#ffffff");
  });
  // ミントの葉
  art(3, 3, [
    ".LL....",
    "LLGL...",
    ".LGGL.L",
    "..GGGGL",
    "....GG."
  ], { L: "#7ce850", G: "#229a38" });
  spark(20, 12, f - 10, "#10a868");
  spark(3, 14, f - 34, "#10a868");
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
return drink_french_diabolo_menthe_8bit;
},
function(){
const toy_felt_finger_theater_box_8bit = (() => {
  // 指人形の小劇場　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 木箱の劇場
  rect(3, 3, 18, 18, "#c87830");
  rect(3, 3, 18, 2, "#f0a850");
  rect(5, 5, 14, 12, "#2c1c48");
  // くまとうさぎがぴょこぴょこ
  const a = Math.max(0, Math.sin(f * Math.PI / 12));
  const b = Math.max(0, -Math.sin(f * Math.PI / 12));
  const by = 10 - Math.round(a * 2), ry = 10 - Math.round(b * 2);
  art(5, by, [
    "BB...BB",
    "BbBBBbB",
    "BBBBBBB",
    "BKBBBKB",
    "BBcccBB",
    ".BcKcB.",
    "..BBB..",
    ".BBBBB.",
    ".BBBBB."
  ], { B: "#c8742c", b: "#ffb0a0", c: "#ffe4b8", K: "#251728" });
  art(12, ry - 2, [
    ".WW.WW.",
    ".WP.PW.",
    ".WP.PW.",
    ".WWWWW.",
    "WWWWWWW",
    "WKWWWKW",
    "WPWKWPW",
    ".WWWWW.",
    "..sss..",
    ".WWWWW.",
    ".WWWWW."
  ], { W: "#ffffff", P: "#ff8cb0", s: "#c8cce4", K: "#251728" });
  // 赤いカーテン
  for (let x = 4; x <= 19; x++) {
    const c = x % 3 === 0 ? "#a81430" : "#f0364a";
    px(x, 5, c);
    px(x, 6, c);
    if (x % 3 !== 0) px(x, 7, c);
  }
  rect(4, 7, 1, 10, "#f0364a");
  rect(19, 7, 1, 10, "#a81430");
  px(5, 8, "#a81430"); px(18, 8, "#a81430");
  // 手前の台と星
  rect(3, 17, 18, 1, "#ffd088");
  rect(3, 18, 18, 3, "#e09440");
  rect(3, 21, 18, 1, "#8a4818");
  art(9, 18, ["..Y..", "YYYYY", ".Y.Y."], { Y: f % 24 < 12 ? "#fff29a" : "#ffd030" });
  px(5, 19, "#8a4818"); px(18, 19, "#8a4818");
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
return toy_felt_finger_theater_box_8bit;
},
function(){
const deco_portuguese_rooster_statue_8bit = (() => {
  // 幸運の雄鶏像　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const pal = { B: "#2c2648", L: "#5a4e8c", R: "#f02840", r: "#a81030", Y: "#ffc420", W: "#ffffff", U: "#2a8cf8", K: "#ffffff" };
  art(2, 2, [
    "....R.R............",
    "...RRRRR.....LL....",
    "...RRRRr....LBBL...",
    "....LBB....LBBRRL..",
    "...LBWBB...LBRBBBL.",
    ".YYYBBBB..LBRBBUBB.",
    "..yRBBBB..LBBBUBBB.",
    "...RrBBBLLLBBUBBB..",
    "...rLBBBBBBBBBBBB..",
    "...LBBBBBBBBBBBB...",
    "...LBBBBBBBBBBBB...",
    "....LBBBBBBBBBB....",
    ".....BBBBBBBBB.....",
    ".......YY.YY......."
  ], Object.assign({ y: "#d88810" }, pal));
  // ハート花の絵付け
  art(6, 10, [
    "R.R...Y..",
    "RRR..YWY.",
    ".R....Y.."
  ], pal);
  art(9, 12, ["U.U", ".U."], pal);
  px(12, 10, "#ffffff"); px(7, 13, "#ffc420"); px(14, 13, "#f02840"); px(15, 10, "#ffffff");
  // 緑の台座
  rect(6, 16, 12, 2, "#58d878");
  rect(5, 18, 14, 3, "#1c9c50");
  rect(5, 18, 14, 1, "#90f0a0");
  px(8, 19, "#ffffff"); px(11, 19, "#f02840"); px(14, 19, "#ffc420");
  // 絵付けと鶏冠の艶
  const t = f % 48;
  if (t % 16 < 8) px(6, 3, "#ff9aa0");
  if (t < 12) { px(5 + t, 9 + Math.floor(t / 3), "#c8c0ff"); px(6 + t, 9 + Math.floor(t / 3), "#ffffff"); }
  spark(10, 5, t - 16, "#f0a000");
  spark(20, 15, t - 32, "#2a8cf8");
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
return deco_portuguese_rooster_statue_8bit;
},
function(){
const mat_raw_copper_foil_tape_8bit = (() => {
  // 銅箔テープ巻　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = f * Math.PI / 24;
  // めくれた先端
  art(11, 15, [
    "CCCC.......",
    "HHHHCC....H",
    "CCCCHHCCCHC",
    "..DDCCHHHCD",
    ".....DDDDD."
  ], { H: "#ffd0a0", C: "#e87838", D: "#a84418" });
  // 銅箔の巻きと紙芯
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = x - 10.5, v = y - 10.5, r = Math.hypot(u, v);
      if (r > 8.4) continue;
      const th = Math.atan2(v, u);
      let c;
      if (r > 5) {
        c = u + v < -5 ? "#f89048" : u + v > 5 ? "#b84c1c" : "#e06c2c";
        if (Math.abs(r - 6.6) < 0.45) c = "#98380c";
        const d = Math.cos(th - a);
        if (d > 0.9 && r > 5.6) c = r > 7 ? "#ffc088" : "#ffe4c0";
      } else if (r > 2.6) {
        c = u + v > 2 ? "#d8c8b0" : "#fff8e8";
        if (Math.cos(th - a * 1) > 0.93) c = "#b89c7c";
      } else {
        c = r > 1.8 ? "#8a6848" : "#3a2418";
      }
      px(x, y, c);
    }
  }
  spark(19, 5, f - 6, "#f07820");
  spark(4, 19, f - 30, "#f07820");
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
return mat_raw_copper_foil_tape_8bit;
},
function(){
const inst_orchestra_wind_machine_8bit = (() => {
  // 舞台の風音発生器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = f * Math.PI / 12;
  // 木枠の脚
  line(8, 14, 4, 20, "#b86c2c"); line(9, 14, 5, 20, "#8a4818");
  line(12, 14, 16, 20, "#b86c2c"); line(13, 14, 17, 20, "#8a4818");
  rect(4, 20, 14, 1, "#e8a050");
  // 回る羽根車輪
  const rot = f * Math.PI / 48;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = x - 10.5, v = y - 11.5, r = Math.hypot(u, v);
      if (r > 7) continue;
      let c = "#5a2c14";
      if (Math.cos((Math.atan2(v, u) - rot) * 8) > 0.35) c = "#d88c40";
      if (r > 5.6) c = u + v > 3 ? "#a85c20" : "#f0b060";
      px(x, y, c);
    }
  }
  // 上に掛かる生成り帆布
  const q = f % 4 < 2 ? 0 : 1;
  for (let y = 3; y <= 9; y++) {
    for (let x = 2; x <= 19; x++) {
      const r = Math.hypot(x - 10.5, (y - 11.5) * 1.05);
      if (r <= 8.6 && r > 4.2) px(x, y, r > 7.6 ? "#fffbea" : "#f4e4bc");
    }
  }
  rect(3, 9, 3, 8, "#f4e4bc");
  rect(3, 9, 1, 8, "#fffbea");
  rect(5, 10, 1, 7, "#c8ac78");
  px(3 + q, 17, "#f4e4bc"); px(4 + q, 17, "#c8ac78");
  px(9 + q, 5, "#c8ac78"); px(14 - q, 6, "#c8ac78"); px(6, 7 + q, "#c8ac78");
  // 中心軸と回るハンドル
  rect(9, 11, 3, 3, "#c4cce0");
  px(10, 12, "#4a5070");
  const hy = 12 + Math.round(Math.sin(a) * 3);
  line(12, 12, 18, 12, "#9aa2c0");
  line(18, 12, 18, hy, "#70789c");
  rect(18, hy - 1, 3, 3, "#f0384a");
  px(18, hy - 1, "#ffb0b0");
  // 白い風の線
  const p = Math.floor(f / 2) % 5;
  for (let i = 0; i < 4; i++) {
    dot(14 + p + (i > 2 ? 0 : i), i === 3 ? 4 : 3, "#7a8cc8");
    dot(2 + ((p + 2) % 5) + i, 2, "#9ab0e0");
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
return inst_orchestra_wind_machine_8bit;
},
function(){
const daily_enamel_compost_caddy_8bit = (() => {
  // ホーローの生ごみ缶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 48;
  const lift = t >= 8 && t < 32 ? (t < 11 || t >= 29 ? 1 : 2) : 0;
  // 持ち手ハンドル
  for (let i = 0; i <= 24; i++) {
    const an = Math.PI * i / 24;
    px(11.5 - Math.cos(an) * 8, 9 - Math.sin(an) * 5.6, "#8c94b4");
  }
  rect(9, 3, 6, 2, "#d88c40");
  rect(9, 3, 6, 1, "#ffc878");
  // 円筒の缶
  rect(5, 11, 14, 10, "#8ce8c8");
  rect(6, 21, 12, 1, "#2c9480");
  rect(5, 11, 2, 10, "#c4fae6");
  rect(15, 11, 3, 10, "#54c4a4");
  rect(18, 11, 1, 10, "#2c9480");
  rect(7, 12, 1, 7, "#ffffff");
  rect(5, 19, 14, 1, "#2c9480");
  // 葉のラベル
  art(9, 13, [
    "....G",
    ".GGGG",
    "GGWGG",
    "GWGG.",
    "W...."
  ], { G: "#229a44", W: "#d8ffc8" });
  // 通気穴のある丸蓋
  if (lift) rect(5, 10, 14, 1, "#1c3c3c");
  const y = 8 - lift;
  rect(7, y, 10, 1, "#c4fae6");
  rect(5, y + 1, 14, 1, "#8ce8c8");
  rect(4, y + 2, 16, 1, "#54c4a4");
  px(9, y + 1, "#14504c"); px(11, y + 1, "#14504c"); px(13, y + 1, "#14504c");
  rect(10, y - 1, 4, 1, "#54c4a4");
  px(8, y, "#ffffff");
  px(4, 9, "#e8ecf8"); px(19, 9, "#e8ecf8");
  if (t % 24 < 10) px(7, 12 + (t % 24), "#c4fae6");
  spark(20, 16, t - 36, "#229a80");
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
return daily_enamel_compost_caddy_8bit;
},
function(){
const fx_golden_wheat_wind_8bit = (() => {
  // 黄金の穂の風　12fps・48コマ
  const S = 24, N = 48;
  const K = "#4a2008";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = f * Math.PI / 12;
  // うねるS字の風帯
  let prev = null;
  for (let x = 3; x <= 20; x++) {
    const u = (x - 3) / 17;
    const y = Math.round(13 - u * 3 + Math.sin(u * Math.PI * 2 - a) * 3);
    const shine = (x - Math.floor(f / 2) + 48) % 8;
    if (prev !== null) line(x, prev + 1, x, y + 1, "#ffb81c");
    px(x, y, shine < 3 ? "#ffffd0" : "#ffe458");
    px(x, y + 1, shine < 2 ? "#fff29a" : "#ffb81c");
    if (x > 4 && x < 19) px(x, y + 2, "#e07c10");
    prev = y;
  }
  // 舞う穂粒
  function grain(x, y) {
    art(x, y, [
      "...H",
      ".HYo",
      ".Yo.",
      "o..."
    ], { H: "#fff29a", Y: "#ffc420", o: "#d87810" });
  }
  const b = Math.round(Math.sin(a));
  grain(4, 4 + b);
  grain(11, 4 - b);
  grain(8, 16 - b);
  grain(15, 15 + b);
  // 細い追い風
  for (let i = 0; i < 4; i++) {
    const x = 3 + ((Math.floor(f / 2) + i * 5) % 17);
    dot(x, i % 2 ? 3 : 20, "#e89810");
    dot(x + 1, i % 2 ? 3 : 20, "#f0b830");
  }
  spark(19, 5, (f % 24) - 2, "#e88c00");
  spark(3, 17, ((f + 12) % 24) - 2, "#e88c00");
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
return fx_golden_wheat_wind_8bit;
}
]);
