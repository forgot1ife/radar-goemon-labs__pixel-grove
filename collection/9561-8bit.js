window.pixelBatch("9561-8bit",[
function(){
const terr_frozen_lake_8bit = (() => {
  // 凍った氷の湖　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    for (const [x, y, c] of post) if (!g[y * S + x]) g[y * S + x] = "+" + c;
    ctx.clearRect(0, 0, S, S);
    const solid = i => g[i] && g[i][0] !== "+";
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i] ? g[i].replace("+", "") : "";
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const base = [
    "....WWWWWWWWWW....",
    "..WWWWWWWWWWWWWW..",
    ".WWWWbbbbbbWWWWWW.",
    "WWbbbiiiiiibbbbWWW",
    "WbiiiiiiiiiiiiibWW",
    "WbiiiiiiiiiiiiiibW",
    "WWbbiiiiiiiiiiibWW",
    "sWWWbbbbiiiibbbWWs",
    "DsWWWWWWbbbbWWWWsD",
    "DDssssssssssssssDD",
    ".dDDDsDDDDDDsDDDd.",
    "...dddddddddddd..."
  ];
  const pine = [
    "..W..",
    ".WGg.",
    "..g..",
    ".GGg.",
    "WGGgg",
    ".GGg.",
    "GGGgg",
    "..t.."
  ];
  const PAL = { W: "#ffffff", s: "#c9dcf5", D: "#86a5d2", d: "#566fa4", b: "#2f86c4", i: "#9fe4f7", G: "#2f9a72", g: "#1c655a", t: "#7a4a30" };

  function scene(f) {
    art(3, 9, base, PAL);
    // 氷の深い色と亀裂
    for (const [x, y] of [[14, 14], [15, 14], [16, 14], [13, 15], [14, 15], [15, 15]]) px(x, y, "#78cdee");
    for (const [x, y] of [[9, 12], [10, 13], [11, 13], [12, 14], [12, 15], [13, 13], [14, 12], [8, 14], [9, 14]]) px(x, y, "#3f9fd6");
    for (const [x, y] of [[7, 13], [8, 12], [10, 12]]) px(x, y, "#ffffff");
    // 白い反射が氷面を横切る
    const pos = 17 + f;
    for (let y = 12; y <= 15; y++) {
      for (let x = 5; x <= 18; x++) {
        const c = g[y * S + x];
        if (!c || c === "#ffffff" || c === "#2f86c4" || c === "#c9dcf5") continue;
        const d = x + y - pos;
        if (d === 0 || d === 1) px(x, y, "#ffffff");
        else if (d === -2) px(x, y, "#d9f8ff");
      }
    }
    art(4, 5, pine, PAL);
    art(15, 4, pine, PAL);
    art(13, 7, [".G.", "GGg", ".t."], PAL);
    // 舞う粉雪とまたたき
    for (const [x0, off] of [[11, 0], [13, 5], [21, 3], [3, 6]]) {
      const p = (Math.floor(f / 3) + off) % 8;
      post.push([x0 - (p % 4 < 2 ? 0 : 1), 2 + p, "#7fbcf0"]);
    }
    if (f % 24 < 8) px(5, 16, "#8fd8ff");
    if ((f + 12) % 24 < 8) px(18, 16, "#8fd8ff");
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
return terr_frozen_lake_8bit;
},
function(){
const terr_flower_meadow_8bit = (() => {
  // お花畑の草原　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const ground = [
    "....LLLLLLLLLL....",
    "..LLLGGGGGGGGLLL..",
    ".LGGGGGGGGGGGGGGL.",
    "LGGGGGGGGGGGGGGGGL",
    "GGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGG",
    "gGGGGGGGGGGGGGGGGg",
    "ggggggGGGGGGgggggg",
    "BBggggggggggggggBB",
    "BBBBbBBBBbBBBBbBBB",
    ".bBBBBBBbBBBBBBBb.",
    "...bbbbbbbbbbbb..."
  ];
  const PAL = { G: "#5cbf3f", L: "#9fe257", g: "#35883a", B: "#a9683c", b: "#6e3f2a" };
  // x, y, 花びら, 花芯
  const flowers = [
    [9, 6, "#ff4a55", "#ffe04a"],
    [15, 7, "#ffd52e", "#f4801c"],
    [5, 11, "#ffffff", "#ffc928"],
    [12, 10, "#ff86c0", "#fff6d0"],
    [18, 12, "#ff4a55", "#ffe04a"],
    [8, 14, "#ffd52e", "#f4801c"],
    [15, 14, "#ffffff", "#ffc928"],
    [11, 17, "#ff86c0", "#fff6d0"]
  ];

  function scene(f) {
    art(3, 8, ground, PAL);
    for (const [x, y] of [[8, 11], [16, 10], [10, 13], [4, 14], [19, 15], [13, 16], [6, 17], [17, 17]]) {
      px(x, y, "#2f8a36");
      px(x + 1, y - 1, "#8ad84c");
    }
    // 風の波が左から右へ伝わる
    const wave = x => Math.round(Math.sin(f * Math.PI / 12 - x * 0.45));
    for (const x of [4, 12, 19]) {
      px(x, 9, "#4aa83a");
      px(x + wave(x), 8, "#9fe257");
    }
    for (const [x, y, petal, core] of flowers) {
      const dx = wave(x);
      px(x, y + 2, "#24702f");
      if (y < 9) { px(x, y + 2, "#3f9c3a"); px(x, y + 3, "#2f8a36"); }
      px(x + dx, y - 1, petal);
      px(x + dx - 1, y, petal);
      px(x + dx + 1, y, petal);
      px(x + dx, y + 1, petal);
      px(x + dx, y, core);
    }
    // 舞う花びら
    const t = f % 48;
    if (t < 32) px(3 + Math.floor(t / 2), 6 - Math.round(Math.sin(t * Math.PI / 16) * 2), "#ffb3d6");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_flower_meadow_8bit;
},
function(){
const terr_wooden_fence_farm_8bit = (() => {
  // 牧場の柵と草地　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const ground = [
    "....LLLLLLLLLL....",
    "..LLGGGGGGGGGGLL..",
    ".LGGGGGGGGGGGGGGL.",
    "LGGGGGGGGGGGGGGGGL",
    "GGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGG",
    "gGGGGGGGGGGGGGGGGg",
    "ggggGGGGGGGGGGgggg",
    "BBggggggggggggggBB",
    "BBBBbBBBBbBBBBbBBB",
    "...bbbbbbbbbbbb..."
  ];
  const bale = [
    ".YYYYYy.",
    "YhhhhhYy",
    "YhYYYhYy",
    "YhYhYhYy",
    "YhYhhhYy",
    "YhYYYYyy",
    ".yyyyyy."
  ];
  const PAL = { G: "#72cc44", L: "#a9e65c", g: "#3f9238", B: "#a9683c", b: "#6e3f2a", Y: "#ffd257", y: "#d5962c", h: "#a9661e" };

  function scene(f) {
    art(3, 5, ground, PAL);
    // 奥の白い柵（影を付けて草地から浮かせる）
    for (const y of [6, 9]) {
      rect(3, y, 18, 1, "#ffffff");
      rect(3, y + 1, 18, 1, "#2c6e34");
    }
    for (const x of [4, 9, 14, 18]) {
      px(x, 3, "#ffffff");
      rect(x, 4, 2, 7, "#ffffff");
      rect(x + 1, 4, 1, 7, "#c4cce8");
      rect(x + 2, 5, 1, 6, g[5 * S + x + 2] ? "#2c6e34" : "");
      rect(x, 11, 2, 1, "#2c6e34");
    }
    // 干し草ロール
    rect(12, 11, 8, 9, K);
    rect(11, 12, 10, 7, K);
    art(12, 12, bale, PAL);
    // 干し草の光
    const p = f % 24;
    if (p < 6) px(13 + p, 12, "#fff8c8");
    if (p >= 3 && p < 9) px(10 + p, 13, "#fff0a0");
    rect(12, 20, 8, 1, "#3f9238");
    // 風にそよぐ草の穂
    [[5, 17, 0], [7, 16, 1.2], [9, 18, 2.4]].forEach(([x, y, ph]) => {
      const dx = Math.round(Math.sin(f * Math.PI / 12 - ph));
      px(x, y, "#2a7a32");
      px(x, y - 1, "#2a7a32");
      px(x + dx, y - 2, "#3f9238");
      px(x + dx, y - 3, "#fff09a");
      px(x + dx, y - 4, "#e8c948");
    });
    for (const [x, y] of [[4, 13], [9, 12]]) {
      px(x, y, "#ffffff");
      px(x + 1, y, "#ffd52e");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_wooden_fence_farm_8bit;
},
function(){
const terr_island_palm_8bit = (() => {
  // ヤシの木の小島　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const sea = [
    "....aaaaaaaaaa....",
    "..aawwwwwwwwwwaa..",
    ".awwwwwwwwwwwwwwa.",
    "wwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwww",
    ".dwwwwwwwwwwwwwwd.",
    "...dddddddddddd..."
  ];
  const sand = [
    "...FFFFFFFF...",
    ".FFSSSSSSSSFF.",
    "FSSSSSSSSSSSSF",
    "FssSSSSSSSSssF",
    ".FFssssssssFF."
  ];
  const chest = [
    ".bbb.",
    "bBBBb",
    "YYYYY",
    "BBYBB"
  ];
  const PAL = { a: "#6fd6f5", w: "#2397dc", d: "#165e9e", F: "#e8fbff", S: "#ffdf8a", s: "#e0a95a", B: "#a84a2a", b: "#e07a36", Y: "#ffd83a" };
  // 葉の筋（根元から先端へ）
  const fronds = [
    [[10, 6], [9, 5], [8, 4], [7, 4], [6, 5], [5, 6], [4, 7]],
    [[10, 7], [9, 7], [8, 7], [7, 8], [6, 9]],
    [[11, 6], [11, 5], [11, 4], [12, 3], [13, 3]],
    [[12, 6], [13, 5], [14, 4], [15, 4], [16, 5], [17, 6], [18, 7]],
    [[12, 7], [13, 7], [14, 7], [15, 8], [16, 9]]
  ];

  function scene(f) {
    art(3, 13, sea, PAL);
    // 外へ広がる波の輪
    const rad = 0.66 + (f % 16) / 16 * 0.36;
    for (let y = 14; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (g[y * S + x] !== "#2397dc") continue;
        const r = Math.hypot((x - 11.5) / 9, (y - 16.5) / 4);
        if (Math.abs(r - rad) < 0.07) px(x, y, "#bdf2ff");
      }
    }
    art(5, 14, sand, PAL);
    // 幹
    [[8, 16], [8, 15], [8, 14], [8, 13], [9, 12], [9, 11], [9, 10], [10, 9], [10, 8], [10, 7]].forEach(([x, y], i) => {
      px(x, y, i % 2 ? "#d89a58" : "#b06c34");
      px(x + 1, y, "#7a4426");
    });
    // 宝箱（砂や海に重なる所だけ縁取り）
    for (let y = 12; y <= 17; y++) {
      for (let x = 13; x <= 19; x++) if (g[y * S + x]) px(x, y, K);
    }
    art(14, 13, chest, PAL);
    if (f % 24 >= 18) {
      const n = f % 24 - 18;
      px(18, 12, "#ffffff");
      if (n > 1 && n < 5) { px(17, 12, "#fff3a0"); px(19, 12, "#fff3a0"); px(18, 11, "#fff3a0"); }
    }
    // 揺れる葉
    fronds.forEach((leaf, k) => {
      const sway = Math.round(Math.sin(f * Math.PI / 12 + k * 1.1));
      const pts = leaf.map(([x, y], i) => [x, y + (i >= 3 ? sway : 0)]);
      for (const [x, y] of pts) px(x, y + 1, "#1d7a3c");
      for (const [x, y] of pts) px(x, y, "#4cc44a");
      px(pts[1][0], pts[1][1], "#9be858");
      px(pts[2][0], pts[2][1], "#9be858");
    });
    for (const [x, y] of [[10, 8], [12, 8], [11, 7]]) px(x, y, "#8a4a22");
    px(10, 7, "#c77b3c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_island_palm_8bit;
},
function(){
const bg_morning_sunrise_8bit = (() => {
  // 朝焼けの空と丘　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function bp(x, y, c) {
    if (!c || x < 0 || y < 0 || x > 17 || y > 17 || ((x === 0 || x === 17) && (y === 0 || y === 17))) return;
    g[(y + 3) * S + x + 3] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) bp(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const sky = ["#8f7fd6", "#8f7fd6", "#8f7fd6|#e98cc6", "#e98cc6", "#f797b6", "#f797b6|#ffaa98", "#ffaa98", "#ffb98c", "#ffb98c|#ffd075", "#ffd075", "#ffdc82", "#ffe99e", "#ffe99e", "#fff3b8", "#fff3b8", "#fff3b8", "#fff3b8", "#fff3b8"];
  const cloud = [
    "...ww..",
    ".wwwww.",
    "wwwwwww",
    ".ppppp."
  ];

  function scene(f) {
    sky.forEach((s, y) => {
      const c = s.split("|");
      for (let x = 0; x < 18; x++) bp(x, y, c[(x + y) % c.length]);
    });
    // 昇る朝日と光条
    const cy = 11 - Math.round(1 - Math.cos(f * Math.PI / 24));
    const r = 5.6 + (f % 12) / 4;
    for (let k = 0; k <= 6; k++) {
      const a = Math.PI + k * Math.PI / 6;
      for (let d = 0; d < 2; d++) {
        bp(Math.round(8.5 + Math.cos(a) * (r + d)), Math.round(cy + Math.sin(a) * (r + d)), "#fffbe0");
      }
    }
    for (let y = -4; y <= 4; y++) {
      for (let x = 0; x < 18; x++) {
        const d = Math.hypot(x - 8.5, y);
        if (d <= 4.4) bp(x, cy + y, d > 3.3 ? "#ff9d3c" : d > 2 ? "#ffd83c" : "#fffbe6");
      }
    }
    // 流れる雲
    const move = Math.floor(f / 2);
    art((3 + move) % 24 - 6, 1, cloud, { w: "#ffffff", p: "#ffc0d8" });
    art((16 + move) % 24 - 6, 5, cloud, { w: "#fff0f0", p: "#ff9cb8" });
    // 丘
    for (let x = 0; x < 18; x++) {
      const far = 12 + Math.round(1.6 * Math.sin(x * 0.5 + 0.6));
      const near = 14 + Math.round(1.5 * Math.sin(x * 0.36 + 3.4));
      for (let y = far; y < 18; y++) bp(x, y, y === far ? "#c995c4" : "#8d74ae");
      for (let y = near; y < 18; y++) bp(x, y, y === near ? "#a6de68" : y > near + 2 ? "#2c6f4c" : "#4a9e56");
    }
    // 朝の小鳥
    const up = (f % 12) < 6 ? 0 : 1;
    const bx = 3 + Math.round(Math.sin(f * Math.PI / 24) * 2);
    bp(bx - 1, 6 + up, "#4a2f68");
    bp(bx, 7, "#4a2f68");
    bp(bx + 1, 6 + up, "#4a2f68");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_morning_sunrise_8bit;
},
function(){
const bg_twilight_town_8bit = (() => {
  // 夕暮れの街並み　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function bp(x, y, c) {
    if (!c || x < 0 || y < 0 || x > 17 || y > 17 || ((x === 0 || x === 17) && (y === 0 || y === 17))) return;
    g[(y + 3) * S + x + 3] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) bp(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const sky = ["#5e4596", "#5e4596", "#6c4a98", "#6c4a98|#c6527e", "#d0567c", "#e3636e", "#e3636e|#ff8848", "#ff8848", "#ff9a48", "#ffac4c", "#ffbc52", "#ffc95e", "#ffd46c", "#ffd46c", "#ffd46c", "#ffd46c", "#ffd46c", "#ffd46c"];
  // x, y, 点灯のずれ
  const lamps = [[2, 12, 0], [4, 12, 29], [2, 14, 17], [8, 14, 8], [10, 14, 38], [13, 13, 22], [15, 13, 44], [13, 15, 33], [15, 15, 3]];

  function gable(cx, top, half) {
    for (let k = 0; k <= half; k++) {
      rect(cx - k, top + k, k * 2 + 1, 1, "#2b1c40");
      bp(cx - k, top + k, "#8a4a78");
    }
  }

  function scene(f) {
    sky.forEach((s, y) => {
      const c = s.split("|");
      for (let x = 0; x < 18; x++) bp(x, y, c[(x + y) % c.length]);
    });
    // 夕日
    for (let y = 6; y <= 11; y++) {
      for (let x = 7; x <= 13; x++) if (Math.hypot(x - 9, y - 10) <= 2.6) bp(x, y, y < 10 ? "#fff6b0" : "#ffe070");
    }
    // 流れる夕雲
    const move = Math.floor(f / 2);
    for (const [base, y, len, c] of [[2, 2, 6, "#ef7f9a"], [15, 5, 5, "#ffb08c"], [9, 1, 3, "#a56aa8"]]) {
      const x = (base + move) % 24 - 5;
      rect(x, y, len, 1, c);
      rect(x + 1, y - 1, len - 3, 1, c);
    }
    // 家のシルエット
    gable(3, 7, 3);
    rect(1, 10, 5, 8, "#4a2e60");
    rect(6, 12, 6, 1, "#a05a84");
    rect(7, 13, 5, 5, "#2e1e44");
    rect(10, 10, 1, 2, "#2b1c40");
    gable(14, 8, 3);
    rect(12, 11, 5, 7, "#4a2e60");
    rect(0, 16, 18, 2, "#2b1c40");
    for (const [x, y, off] of lamps) {
      const t = (f + off) % 48;
      const c = t < 12 ? "#6e4468" : t < 15 ? "#e88a40" : "#ffe25c";
      bp(x, y, c);
    }
    // 帰る鳥
    const up = f % 16 < 8 ? 0 : 1;
    for (const [x, y] of [[4, 3], [7, 4]]) {
      bp(x - 1, y - up, "#2b1c40");
      bp(x, y, "#2b1c40");
      bp(x + 1, y - up, "#2b1c40");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_twilight_town_8bit;
},
function(){
const bg_mystic_forest_8bit = (() => {
  // 光さす深い森　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function bp(x, y, c) {
    if (!c || x < 0 || y < 0 || x > 17 || y > 17 || ((x === 0 || x === 17) && (y === 0 || y === 17))) return;
    g[(y + 3) * S + x + 3] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) bp(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const shroom = [
    ".RR.",
    "RWRR",
    ".cc."
  ];
  // 中心x, y, 半径
  const leaves = [[2, 1, 3.6], [7, -1, 3], [16, 1, 3.8], [11, -1, 2.4]];

  function scene(f) {
    for (let y = 0; y < 18; y++) {
      for (let x = 0; x < 18; x++) {
        const d = Math.hypot(x - 9, (y - 7) * 0.8);
        bp(x, y, d < 4 ? "#2f8676" : d < 4.8 ? ((x + y) % 2 ? "#2f8676" : "#20625f") : d < 7.5 ? "#20625f" : "#164552");
      }
    }
    // 奥の細い幹
    for (let y = 2; y < 15; y++) {
      bp(6, y, "#1b5258");
      bp(12, y, "#1b5258");
    }
    // ゆらめく斜めの光
    for (let y = 0; y < 15; y++) {
      for (const [base, w, ph] of [[8, 2, 0], [13, 2, 2.4]]) {
        const sway = Math.round(Math.sin(f * Math.PI / 24 + ph));
        const x = base + sway - Math.floor(y / 2.2);
        const glow = Math.sin(f * Math.PI / 12 + ph - y * 0.3);
        for (let i = 0; i < w; i++) bp(x + i, y, glow > 0.2 ? "#b8f4c2" : "#72cfa4");
        if ((x + y) % 2 === 0) bp(x - 1, y, "#4aa88a");
        if ((x + y) % 2 === 0) bp(x + w, y, "#4aa88a");
      }
    }
    // 大きな幹
    for (let y = 0; y < 16; y++) {
      const root = y > 12 ? y - 12 : 0;
      for (let x = 0; x <= 2 + Math.min(root, 2); x++) bp(x, y, x === 2 + Math.min(root, 2) ? "#b4763e" : x === 1 ? "#5a3430" : "#7a4a34");
      for (let x = 15 - Math.min(root, 2); x < 18; x++) bp(x, y, x === 15 - Math.min(root, 2) ? "#b4763e" : x === 16 ? "#5a3430" : "#7a4a34");
    }
    for (const [cx, cy, r] of leaves) {
      for (let y = 0; y < 6; y++) {
        for (let x = 0; x < 18; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= r) bp(x, y, d > r - 1 && y > cy ? "#174234" : x + y < cx + cy ? "#55a84a" : "#2a7442");
        }
      }
    }
    // 地面ときのこ
    for (let x = 0; x < 18; x++) {
      const top = 14 + (x < 3 || x > 14 ? 0 : x > 6 && x < 12 ? 1 : 0);
      for (let y = top; y < 18; y++) bp(x, y, y === top ? "#77b84a" : y > 15 ? "#1f4c34" : "#317240");
    }
    art(3, 13, shroom, { R: "#f0484e", W: "#ffffff", c: "#ffeccc" });
    art(11, 14, shroom, { R: f % 24 < 12 ? "#3fb4f0" : "#62d4ff", W: "#ffffff", c: "#d8f4ff" });
    // 昇る胞子光
    for (const [x0, off] of [[5, 0], [9, 11], [12, 4], [7, 7], [14, 14], [10, 2]]) {
      const p = (Math.floor(f / 3) + off) % 16;
      const x = x0 + Math.round(Math.sin(f * Math.PI / 12 + off));
      bp(x, 15 - p, p > 12 ? "#58c8e8" : "#c4fdff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_mystic_forest_8bit;
},
function(){
const bg_snowy_mountains_8bit = (() => {
  // 雪山の銀世界　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function bp(x, y, c) {
    if (!c || x < 0 || y < 0 || x > 17 || y > 17 || ((x === 0 || x === 17) && (y === 0 || y === 17))) return;
    g[(y + 3) * S + x + 3] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) bp(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const sky = ["#2a5cc0", "#2a5cc0", "#3470d4", "#3470d4|#4a8ce4", "#4a8ce4", "#4a8ce4", "#5c9cec", "#5c9cec|#80b8f6", "#80b8f6", "#9acaff", "#b4d8ff", "#b4d8ff"];
  const pine = [
    "..W..",
    "..g..",
    ".WGg.",
    ".GGg.",
    "WWGgg",
    "GGGgg",
    "..t.."
  ];
  const PINE = { W: "#ffffff", G: "#2b8270", g: "#185250", t: "#5a3a34" };

  function peak(cx, top, slope) {
    for (let y = top; y < 14; y++) {
      const half = Math.round((y - top) * slope);
      for (let x = cx - half; x <= cx + half; x++) {
        const snow = y < top + 4 + (((x + 18) % 3 === 0) ? 2 : (x + 18) % 3 === 1 ? 1 : 0);
        const lit = x <= cx + Math.floor((y - top) / 4) - (y > top ? 0 : -1);
        bp(x, y, snow ? (lit ? "#ffffff" : "#a9c4ee") : (lit ? "#6e92cc" : "#4a6aa8"));
      }
      bp(cx - half, y, "#31457e");
      bp(cx + half, y, "#31457e");
    }
  }

  function scene(f) {
    for (let y = 0; y < 18; y++) {
      const c = (sky[y] || "#b4d8ff").split("|");
      for (let x = 0; x < 18; x++) bp(x, y, c[(x + y) % c.length]);
    }
    peak(12, 2, 1);
    peak(5, 5, 1);
    for (let x = 0; x < 18; x++) {
      const top = 13 + Math.round(Math.sin(x * 0.55 + 1.2) * 0.8);
      for (let y = top; y < 18; y++) bp(x, y, y === top ? "#ffffff" : y > 15 ? "#c4daf6" : "#eaf4ff");
    }
    art(0, 9, pine, PINE);
    art(4, 11, pine, PINE);
    art(13, 10, pine, PINE);
    // 雪峰のきらめき
    for (const [x, y, off] of [[12, 3, 0], [5, 6, 24]]) {
      const t = (f + off) % 48;
      if (t < 12) {
        bp(x, y, "#fff6a0");
        if (t > 2 && t < 9) { bp(x - 1, y, "#fffce0"); bp(x + 1, y, "#fffce0"); bp(x, y - 1, "#fffce0"); bp(x, y + 1, "#fffce0"); }
      }
    }
    // 斜めに舞う粉雪
    for (const [x0, off] of [[2, 0], [6, 7], [10, 3], [14, 11], [17, 5], [4, 13], [9, 10], [16, 14], [12, 8]]) {
      // 粒ごとに落ちるコマをずらして滑らかに見せる
      const p = Math.floor((f + off * 3 + off % 3) / 3) % 16;
      bp((x0 - Math.floor(p / 3) + 18) % 18, p + 1, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_snowy_mountains_8bit;
},
function(){
const bg_classroom_sunny_8bit = (() => {
  // 晴れた教室の窓辺　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function bp(x, y, c) {
    if (!c || x < 0 || y < 0 || x > 17 || y > 17 || ((x === 0 || x === 17) && (y === 0 || y === 17))) return;
    g[(y + 3) * S + x + 3] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) bp(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
    rect(0, 0, 18, 14, "#f6dfae");
    rect(0, 13, 18, 1, "#c99a66");
    rect(0, 14, 18, 4, "#b97a4a");
    for (const [x, y] of [[0, 15], [7, 15], [14, 15], [3, 17], [11, 17]]) rect(x, y, 4, 1, "#9c6038");
    // 黒板の端
    rect(0, 2, 5, 9, "#8a5130");
    rect(0, 3, 4, 7, "#2d6e58");
    rect(0, 4, 3, 1, "#e4fbee");
    rect(1, 6, 2, 1, "#ffe9a0");
    rect(0, 8, 2, 1, "#e4fbee");
    rect(0, 11, 4, 1, "#d69c5c");
    // 大きなサッシと青空
    rect(6, 1, 12, 11, "#7a4830");
    rect(7, 2, 10, 9, "#58b4fa");
    rect(7, 5, 10, 3, "#88d0ff");
    rect(7, 8, 10, 3, "#bce8ff");
    const move = Math.floor(f / 3);
    const cx = 7 + (move + 2) % 16 - 4;
    for (const [x, y, w] of [[1, 3, 3], [0, 4, 5]]) {
      for (let i = 0; i < w; i++) if (cx + x + i >= 7 && cx + x + i <= 16) bp(cx + x + i, y, "#ffffff");
    }
    for (const [x, y, w] of [[7, 9, 3], [7, 10, 5], [12, 10, 5], [13, 9, 2]]) rect(x, y, w, 1, "#5cb448");
    rect(8, 8, 1, 1, "#8ed858");
    rect(11, 2, 1, 9, "#fff4da");
    rect(7, 6, 10, 1, "#fff4da");
    rect(6, 12, 12, 1, "#d69c5c");
    // 揺れるカーテン
    rect(6, 0, 12, 1, "#a86a3a");
    for (let y = 1; y < 12; y++) {
      const w = 2 + Math.round(y / 5 + Math.sin(f * Math.PI / 12 - y * 0.45) * (y / 8));
      const left = 17 - w;
      rect(left, y, w + 1, 1, "#ffffff");
      bp(left, y, "#8fb0e4");
      bp(left + 2, y, "#c6daf8");
      bp(17, y, "#c6daf8");
    }
    // 差し込む日差し
    for (let y = 11; y < 18; y++) {
      const x = 15 - y + 4 + Math.round(Math.sin(f * Math.PI / 24));
      for (let i = 0; i < 3; i++) {
        if (y >= 14) bp(x + i, y, "#e8b072");
        else if (y === 11) continue;
        else bp(x + i, y, "#fff1c4");
      }
    }
    // 机・本・りんご
    rect(2, 12, 11, 1, "#ffc57a");
    rect(2, 13, 11, 1, "#d58c48");
    rect(2, 14, 11, 1, "#8a5130");
    rect(3, 15, 1, 3, "#5a3a3c");
    rect(11, 15, 1, 3, "#5a3a3c");
    rect(4, 11, 4, 1, "#4a78d8");
    rect(4, 10, 4, 1, "#ffffff");
    rect(9, 10, 2, 2, "#ea4248");
    bp(9, 10, "#ff9a90");
    bp(10, 9, "#4f9a3c");
    // 光のちり
    for (const [x0, y0, ph] of [[6, 14, 0], [13, 15, 2], [8, 8, 4]]) {
      const t = Math.floor((f + ph * 8) / 8) % 6;
      if (t < 4) bp(x0 + (t > 1 ? 1 : 0), y0 - t, "#fffbe4");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_classroom_sunny_8bit;
},
function(){
const bg_cafe_interior_8bit = (() => {
  // 温かなカフェ店内　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function bp(x, y, c) {
    if (!c || x < 0 || y < 0 || x > 17 || y > 17 || ((x === 0 || x === 17) && (y === 0 || y === 17))) return;
    g[(y + 3) * S + x + 3] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) bp(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) bp(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const cup = [
    "kkkkk.",
    "wcccww",
    "wwrwsw",
    ".wwss."
  ];
  const cake = [
    "..R..",
    "WWWWW",
    "YYYYs",
    "PPPPs",
    "YYYYs"
  ];
  const mill = [
    ".MMM.",
    "RRRRR",
    "RsssR",
    "RkkkR",
    "RkwkR",
    "rrrrr"
  ];
  const PAL = { k: K, w: "#ffffff", c: "#8a4a24", r: "#e84a58", s: "#bcc4dc", R: "#d84040", W: "#fff6ea", Y: "#ffcf66", P: "#ff8fb0", M: "#e4e8f4" };

  function scene(f) {
    // レンガ壁
    for (let y = 0; y < 12; y++) {
      const row = Math.floor(y / 3);
      for (let x = 0; x < 18; x++) {
        const mortar = y % 3 === 2 || (y % 3 === 0 && (x + (row % 2 ? 4 : 0)) % 8 === 0);
        bp(x, y, mortar ? "#5a2832" : "#7c3838");
      }
    }
    // ペンダントライト
    [[4, "#3cb08a", "#247a64", 0], [11, "#ffc43a", "#d08a22", 2.4]].forEach(([x, shade, dark, ph], k) => {
      const sx = x + Math.round(Math.sin(f * Math.PI / 24 + ph));
      const big = (f + k * 6) % 12 < 7;
      rect(x, 0, 1, 2, "#1c1020");
      bp(sx, 1, "#1c1020");
      rect(sx - 2, 2, 5, 1, "#2a1424");
      rect(sx - 3, 3, 7, 2, "#2a1424");
      rect(sx - 1, 2, 3, 1, shade);
      rect(sx - 2, 3, 5, 1, shade);
      rect(sx - 2, 4, 5, 1, dark);
      rect(sx - 1, 5, 3, 1, big ? "#fffad0" : "#ffe068");
      for (const ox of big ? [-2, 2] : []) bp(sx + ox, 5, "#e89a50");
      for (const ox of big ? [-1, 0, 1] : [0]) bp(sx + ox, 6, "#d8844a");
    });
    // カウンター
    rect(0, 12, 18, 1, "#ffc57a");
    rect(0, 13, 18, 1, "#c97e42");
    rect(0, 14, 18, 4, "#86482c");
    for (let x = 1; x < 18; x += 4) rect(x, 14, 1, 4, "#5e3022");
    rect(0, 14, 18, 1, "#5e3022");
    art(1, 8, cup, PAL);
    art(7, 7, cake, PAL);
    art(12, 6, mill, PAL);
    bp(14, 7, f % 16 < 8 ? "#fff6b4" : "#f08a40");
    // コーヒーの湯気
    for (let k = 0; k < 3; k++) {
      if ((k - Math.floor(f / 3) + 16) % 4 === 3) continue;
      bp(3 + Math.round(Math.sin(k * 1.5 - f * Math.PI / 12)), 7 - k, "#f6dcd0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_cafe_interior_8bit;
}
]);
