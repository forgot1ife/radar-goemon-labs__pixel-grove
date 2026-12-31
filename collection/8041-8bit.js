window.pixelBatch("8041-8bit",[
function(){
const tufa_limestone_towers_8bit = (() => {
  // 湖から白く突き出す石灰華の奇岩塔　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const PAL = { W: "#fffef0", C: "#e4dcc8", s: "#b4a89c", d: "#7c7080", A: "#58b0f0", B: "#2064c8", N: "#103484", K: K };

  function scene(f) {
    // 深い蒼の浅瀬
    art(2, 15, [
      ".AAAAAAAAAAAAAAAAA.",
      "AAAAAAAAAAAAAAAAAAA",
      "BBBBBBBBBBBBBBBBBBB",
      "BBBBBBBBBBBBBBBBBBB",
      "NNBBBBBBBBBBBBBBBNN",
      "..NNNNNNNNNNNNNNN.."
    ], PAL);
    // 中央の高い塔
    art(8, 2, [
      "...W...",
      "..WCs..",
      "..WCd..",
      ".WWCss.",
      "..CsCd.",
      ".WCCsd.",
      "WWCsCsd",
      ".CsCCd.",
      "WWCCssd",
      "WCsCCsd",
      ".CCsCd.",
      "WWCCssd",
      "WCsCCdd",
      "WCCsCsd",
      "CCsCssd"
    ], PAL);
    // 左右の塔
    art(3, 9, [
      "..W..",
      ".WCs.",
      ".CCd.",
      "WWCsd",
      ".CsCd",
      "WCCsd",
      "WCsCdd",
      "CCCssd",
      "sCsssd"
    ], PAL);
    art(15, 7, [
      "..W..",
      ".WCd.",
      ".WCs.",
      "WCsCd",
      ".CCsd",
      "WWCsd",
      "WCsCd",
      ".CCsd",
      "WCsCsd",
      "WCCsdd",
      "sCssdd"
    ], PAL);
    // 根元のさざ波
    for (let x = 2; x <= 20; x++) {
      if ((x + Math.floor(f / 2)) % 4 < 2) px(x, 18 - (x > 5 && x < 17 ? 0 : 1), "#e8f8ff");
      if ((x - Math.floor(f / 4) + 24) % 8 < 2 && x > 2 && x < 20) px(x, 19, PAL.A);
    }
    // 結晶先のきらめき
    const tips = [[11, 2], [5, 9], [17, 7]];
    const i = Math.floor(f / 11) % 3, k = f % 11;
    const [x, y] = tips[i];
    if (k < 7) {
      post.push([x, y, "#ffffff"]);
      if (k > 1 && k < 6) post.push([x - 2, y, "#38b8f0"], [x + 2, y, "#38b8f0"]);
      if (k > 2 && k < 5) post.push([x - 3, y, "#90e0ff"], [x + 3, y, "#90e0ff"]);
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
return tufa_limestone_towers_8bit;
},
function(){
const bg_iceland_black_sand_basalt_8bit = (() => {
  // 黒砂の浜と柱状岩に白波が砕ける景　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    // 灰色の空と雲間の光
    rect(2, 2, 19, 9, "#a8b0c8");
    rect(2, 2, 19, 2, "#6c7090");
    art(7, 4, ["..cccc.....ccc", ".cccccc..ccccc", "..ccc......cc"], { c: "#8288a8" });
    const beam = Math.floor(f / 12) % 2;
    for (let y = 4; y <= 10; y++) {
      px(17 - Math.floor((y - 4) / 2), y, "#fff4cc");
      if (beam) px(19 - Math.floor((y - 4) / 2), y, "#e0e0dc");
      else px(14 - Math.floor((y - 4) / 2), y, "#d0d4dc");
    }
    // 海と沖の岩
    rect(2, 11, 19, 6, "#385878");
    for (let x = 3; x <= 20; x++) if ((x + Math.floor(f / 6)) % 5 < 2) px(x, 12, "#6c94ac");
    art(15, 7, [".n.", ".nn", "nnn", "nnnn", "nnnn", "nnnn"], { n: "#2c2840" });
    // 玄武岩の六角柱
    const tops = [2, 3, 5, 4, 7, 9, 11];
    tops.forEach((top, i) => {
      const x = 2 + i;
      for (let y = top; y <= 17; y++) {
        px(x, y, y === top ? "#a89cb8" : i % 2 ? "#4c445c" : "#6c6280");
        if (y > top && (y + i * 2) % 5 === 0) px(x, y, "#2c2438");
      }
    });
    // 黒砂の浜
    rect(2, 17, 19, 4, "#1c1824");
    for (const [x, y] of [[4, 19], [9, 20], [13, 18], [17, 20], [19, 19], [7, 18]]) px(x, y, "#4c4458");
    // 寄せては返す白波
    const reach = (1 - Math.cos(f / N * Math.PI * 2)) / 2;
    for (let x = 6; x <= 20; x++) {
      const edge = 14 + Math.round(reach * 4 + Math.sin(x * 0.9 + f / N * Math.PI * 4) * 0.7);
      for (let y = 14; y <= edge && y <= 19; y++) px(x, y, y === edge || y === 14 ? "#ffffff" : (x + y) % 3 ? "#8cc0d4" : "#c8e8f0");
    }
    // 岩に砕ける飛沫
    if (reach > 0.45) {
      const h = Math.round((reach - 0.45) * 7);
      for (let j = 0; j <= h; j++) { px(8 + (j % 2), 14 - j, "#ffffff"); px(10, 14 - Math.floor(j / 2), "#e0f4ff"); }
      if (h > 1) { px(11, 12 - Math.floor(h / 2), "#ffffff"); px(7, 13 - h, "#ffffff"); }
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
return bg_iceland_black_sand_basalt_8bit;
},
function(){
const curling_hack_rubber_8bit = (() => {
  // 氷に埋め込むカーリングの蹴り台　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const HACK = [
    "KKKKKKK",
    "KHHHHHK",
    "KMMMMMK",
    "KDDDDDK",
    "KHHHHHK",
    "KMMMMMK",
    "KDDDDDK",
    "KMMMMMK",
    "KKKKKKK"
  ];

  function scene(f) {
    // 白い氷板
    rect(3, 3, 17, 15, "#e8f8ff");
    rect(2, 4, 19, 14, "#e8f8ff");
    rect(2, 18, 19, 2, "#78b8e8");
    rect(3, 20, 17, 1, "#4884c0");
    for (const [x, y] of [[4, 5], [5, 5], [15, 4], [16, 4], [3, 12], [19, 9], [11, 15], [11, 16]]) px(x, y, "#b0dcf8");
    // 赤いスタート線
    rect(2, 7, 19, 1, "#e82840");
    // 赤と黒の蹴り台
    const tight = f % 18 < 6 ? 1 : 0;
    art(3, 9, HACK, { K: K, H: tight ? "#ffb0a8" : "#ff6c68", M: "#d82434", D: "#8c0c24" });
    art(13, 9, HACK, { K: K, H: tight ? "#b8b0d8" : "#807898", M: "#443c58", D: "#201828" });
    // 氷を走る白光
    const p = f - 4;
    for (let y = 3; y <= 19; y++) for (let x = 2; x <= 20; x++) {
      const d = x + Math.floor(y / 2) - p;
      const c = g[y * S + x];
      if (d === 0 || d === 1) {
        if (c === "#e8f8ff" || c === "#b0dcf8") px(x, y, "#ffffff");
        else if (c === "#78b8e8") px(x, y, "#d0f0ff");
      }
      if ((d === 3) && c === "#e8f8ff") px(x, y, "#b0dcf8");
    }
    // 冷たいきらめき
    const k = Math.floor(f / 6) % 3;
    const [sx, sy] = [[18, 4], [5, 4], [11, 12]][k];
    px(sx, sy, "#ffffff");
    if (f % 6 > 1 && f % 6 < 5) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(sx + dx, sy + dy, "#48c0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return curling_hack_rubber_8bit;
},
function(){
const scottish_sporran_pouch_8bit = (() => {
  // 三本の房が揺れる革と毛皮の腰袋　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { L: "#d08840", M: "#9c5424", D: "#602c14", F: "#dcd0c4", f: "#a89890", W: "#ffffff", w: "#d0d8f0", S: "#c0d0ec", s: "#7484ac", G: "#30b878", K: K };

  function scene(f) {
    // 銀の鎖
    for (let i = 0; i < 5; i++) {
      const c = (i + Math.floor(f / 4)) % 3 === 0 ? PAL.W : i % 2 ? PAL.s : PAL.S;
      px(2 + i, 2 + i, c); px(3 + i, 2 + i, PAL.s);
      px(20 - i, 2 + i, c); px(19 - i, 2 + i, PAL.s);
    }
    // 白い毛皮の本体
    art(3, 11, [
      "FFFFFFFFFFFFFFFFF",
      "FFFFFFFFFFFFFFFFF",
      "FFfFFFFFFFFFFfFFF",
      ".FFFFFFfFFFfFFFF.",
      ".FfFFFFFFFFFFFfF.",
      "..FFFfFFFFFfFFF..",
      "...fFFfFfFfFFf...",
      ".....f.f.f.f....."
    ], PAL);
    // 型押し革の蓋
    art(5, 6, [
      ".LLLLLLLLLLL.",
      "LLMLMLMLMLMLM",
      "LMDMMSSSMMDMD",
      "LMMDMSGsMDMMD",
      ".DMMMMsMMMMD.",
      "..DDDDDDDDD.."
    ], PAL);
    // 揺れる三本の房
    [[6, 0], [11, 1], [16, 2]].forEach(([x, i]) => {
      const a = Math.sin(f / N * Math.PI * 4 - i * 0.8);
      const sw = Math.round(a * 1.1);
      const mid = Math.round(a * 0.5);
      px(x, 12, PAL.s); px(x + mid, 13, PAL.S); px(x + mid, 14, PAL.s);
      art(x + sw - 2, 14, [
        ".KKK.",
        "KSSsK",
        "KWWwK",
        "KWWwK",
        "KWWwK",
        "KWwwK",
        ".w.w."
      ], PAL);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return scottish_sporran_pouch_8bit;
},
function(){
const german_spezi_glass_8bit = (() => {
  // コーラと橙の二層が美しい泡炭酸杯　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { W: "#ffffff", w: "#c8e4ff", b: "#80acd8", C: "#8c3018", c: "#5c180c", A: "#b85420", O: "#ffa018", o: "#e06808", Y: "#ffcc38", R: "#e86808", F: "#f8d8a0", K: K };

  function scene(f) {
    // 背の高いグラスと二層
    art(4, 4, [
      "WwwwwwwwwwwwW",
      "Ww.........wb",
      "wFFFFFFFFFFFb",
      "wWACCCCCCCccb",
      "wWACCCCCCCccb",
      "wWACCCCCCCccb",
      "wWACCCCCCCccb",
      "wWAACACACAAcb",
      "wWYOYOYOYOOob",
      "wWYOOOOOOOoob",
      "wWYOOOOOOOoob",
      "wWYOOOOOOOoob",
      ".wYOOOOOOOob.",
      ".wwOOOOOOoob.",
      ".wwwwwwwwbbb.",
      ".bwWWWWwwbbb.",
      "..bbbbbbbbb.."
    ], PAL);
    px(6, 5, "#e8f6ff"); for (let x = 7; x <= 14; x++) px(x, 5, "#e8f6ff");
    // 縁の輪切りオレンジ
    art(14, 2, [
      "..RRR..",
      ".RYWYR.",
      "RYYWYYR",
      "RWWOWWR",
      "RYYWYYR",
      ".RYWYR.",
      "..RRR.."
    ], PAL);
    // 二層を突き抜けて昇る炭酸泡
    [[7, 0, 18], [9, 7, 12], [11, 3, 18], [13, 10, 12], [8, 15, 18], [12, 14, 18], [10, 9, 12]].forEach(([x, ph, p]) => {
      const t = (f + ph) % p;
      const y = 18 - Math.floor(t * 11 / p);
      const xx = x + (t % 6 > 2 ? 1 : 0);
      px(xx, y, y > 11 ? "#fff4c8" : "#ffd8a0");
      if (ph % 2 === 0 && y < 18) px(xx, y + 1, y + 1 > 11 ? "#ffd060" : "#d07830");
    });
    // 泡のはじけ
    const k = Math.floor(f / 3) % 4;
    px([7, 11, 9, 13][k], 6, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return german_spezi_glass_8bit;
},
function(){
const wooden_ball_cup_catapult_8bit = (() => {
  // てこで木玉をカップへ飛ばす投玉玩具　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { E: "#ffe0a0", L: "#e8b060", M: "#b87830", D: "#784418", R: "#ee3038", r: "#a01028", p: "#ffa8a0", B: "#48b0f0", b: "#1868b8", K: K };
  const BALL = [".RR.", "RpRR", "RRRr", ".rr."];

  function scene(f) {
    // てこの傾き（0＝左が下、1＝左が上）
    const tilt = f < 8 ? 0 : f < 10 ? 0.55 : f < 27 ? 1 : Math.max(0, 1 - (f - 26) / 5);
    // 台板と支点
    art(2, 19, ["EEEEEEEEEEEEEEEEEEE", "MMMMMMMMMMMMMMMMMMM"], PAL);
    art(6, 15, ["..BB..", "..Bb..", ".BBbb.", "BBBbbb"], PAL);
    // シーソー板
    const yl = 17 - 6 * tilt, yr = 13 + 4 * tilt;
    for (let x = 2; x <= 11; x++) {
      const y = Math.round(yl + (yr - yl) * (x - 2) / 9);
      px(x, y, PAL.E); px(x, y + 1, PAL.M);
    }
    px(8, Math.round(yl + (yr - yl) * 0.67), PAL.D);
    // 丸い木のカップ
    const CUP = [
      "E......M",
      "EE....MM",
      "LEDDDDMM",
      "LRRRRRrM",
      ".LLLLMM.",
      "..LLMM..",
      "...LM...",
      "...LM...",
      ".ELLLMM."
    ];
    const inCup = f >= 21 && f < 29;
    art(13, 11, CUP, PAL);
    // 赤い木玉の弾道
    let bx, by;
    if (f < 8) { bx = 2; by = 13; }
    else if (f < 21) {
      const t = (f - 8) / 13;
      bx = 2 + 13 * t; by = 13 - 4 * t - Math.sin(t * Math.PI) * 8;
    } else if (inCup) { bx = 15; by = f < 23 ? 9 : f === 24 ? 10 : 11; }
    else {
      const t = (f - 29) / 7;
      bx = 15 - 13 * t; by = 11 + 2 * t - Math.sin(t * Math.PI) * 8;
    }
    art(Math.round(bx), Math.round(by), BALL, PAL);
    if (inCup) art(13, 13, CUP.slice(2), PAL);
    // 収まった瞬間の星
    if (f >= 21 && f < 27) {
      const d = f < 24 ? 0 : 1;
      px(13 - d, 8 - d, "#ffc820"); px(20 + d - 1, 8 - d, "#ffc820"); px(17, 6 - d, "#ffc820");
    }
    // 弾む瞬間の線
    if (f >= 8 && f < 12) { px(2, 16, "#60b8f0"); px(3, 17, "#60b8f0"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_ball_cup_catapult_8bit;
},
function(){
const ceramic_swallow_wall_vase_8bit = (() => {
  // 小花を挿す燕型の青い陶器壁掛け花器　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { H: "#78c0ff", B: "#2068e8", D: "#10389c", W: "#ffffff", w: "#c8d4f0", R: "#e84028", Y: "#ffc828", G: "#48b848", g: "#207838", K: K };

  function scene(f) {
    const sway = Math.round(Math.sin(f / N * Math.PI * 2) * 1.2);
    const half = Math.round(Math.sin(f / N * Math.PI * 2) * 0.6);
    // 奥の翼（右上へ伸びる）
    art(10, 2, [
      "........HHH",
      "......HHBBD",
      ".....HBBBD",
      "....HBBBD",
      "...HBBBBD",
      "..HBBBHBD",
      ".HBBBHBD",
      ".HBBBBBD",
      "HBBBBBD"
    ], PAL);
    // 燕の胴と頭
    art(2, 9, [
      "...HHHH",
      "..HHBBBB",
      ".HBWKBBBBHHHHH",
      "DDBKKBBBBBBBBBB",
      "..RRBBBBBBBBBBBB",
      "..RRWWBBBHBBBBBBD",
      "...WWWWWWBBBBBBDDD",
      "....wWWWWWWBBDD.BDD",
      ".....wwwwwwDD...BDD",
      "..................D"
    ], PAL);
    // 手前の翼
    art(9, 15, ["HBBD", ".HBBD", "..HBD", "...DD"], PAL);
    // 背のくぼみと小花
    px(9, 11, PAL.D); px(10, 11, PAL.D); px(11, 11, PAL.D);
    px(10, 10, PAL.g); px(10, 9, PAL.G); px(10 + half, 8, PAL.G);
    px(11, 9, PAL.G); px(12, 8, PAL.G);
    art(7 + sway, 2, [
      ".KK.KK.",
      "KWWKWWK",
      "KWWYWWK",
      ".KYRYK.",
      "KWWYWWK",
      "KWwKwwK",
      ".KK.KK."
    ], PAL);
    // 釉薬の艶
    const k = f % 18;
    if (k < 9) {
      const spots = [[19, 3], [18, 4], [17, 5], [16, 6], [15, 7], [14, 8], [13, 9], [12, 11], [11, 12]];
      const [x, y] = spots[k];
      px(x, y, "#e0f4ff");
      if (k > 0) px(spots[k - 1][0], spots[k - 1][1], "#a8dcff");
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
return ceramic_swallow_wall_vase_8bit;
},
function(){
const raw_cobalt_glass_cullet_8bit = (() => {
  // 深い群青に透けるコバルト硝子原塊　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const BASE = { W: "#e8f8ff", A: "#68b8ff", B: "#2470f0", C: "#1440c8", D: "#0c2480" };

  function scene(f) {
    // 面ごとに明るさが入れ替わる大きな原塊
    const phase = Math.floor(f / 8) % 4;
    const pal = Object.assign({}, BASE, [
      {},
      { A: "#98d4ff" },
      { B: "#3c90ff" },
      { C: "#2458e0" }
    ][phase]);
    art(4, 2, [
      ".......WW.....",
      ".....WAAAW....",
      "....WAAABBW...",
      "...WAAABBBBAA.",
      "..WWAABBBBBAAC",
      ".WAAWWBBBBACCC",
      "WAAAABWWBACCCC",
      "AAAABBBBWCCCCD",
      "AAABBBBBWCCCDD",
      "AABBBBBBWCCCDD",
      "ABBBBBBBWCCDDD",
      "ABBBBBBCWCCDDD",
      ".CBBBCCCWCDDD.",
      "..CCCCCCWDDD..",
      "...CCCCDDDD..."
    ], pal);
    // 手前の小さな欠片
    art(2, 14, [
      "..KK.",
      ".KWAK",
      "KWABK",
      "KABBCK",
      "KABCDK",
      "KBCCDK",
      ".KKKK"
    ], Object.assign({ K: K }, pal));
    art(14, 15, [
      "..KKK.",
      ".KWAAK",
      "KAAWCK",
      "KBBCCDK",
      "KBCCDDK",
      ".KKKKK"
    ], Object.assign({ K: K }, pal));
    // 断面を走る光
    const p = f - 6;
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const c = g[y * S + x];
      const d = x + y - p;
      if (c && c !== K && (d === 6 || d === 7)) px(x, y, c === pal.D ? pal.B : c === pal.C ? pal.A : "#c0e8ff");
    }
    // 宝石のようなきらめき
    const i = Math.floor(f / 8) % 4, k = f % 8;
    const [sx, sy] = [[8, 7], [16, 6], [11, 4], [5, 16]][i];
    if (k > 0 && k < 7) {
      post.push([sx, sy, "#ffffff"]);
      if (k > 1 && k < 6) post.push([sx - 1, sy, "#ffffff"], [sx + 1, sy, "#ffffff"], [sx, sy - 1, "#ffffff"], [sx, sy + 1, "#ffffff"]);
      if (k === 3 || k === 4) post.push([sx - 2, sy, "#a0e0ff"], [sx + 2, sy, "#a0e0ff"], [sx, sy - 2, "#a0e0ff"], [sx, sy + 2, "#a0e0ff"]);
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
return raw_cobalt_glass_cullet_8bit;
},
function(){
const korean_gayageum_zither_8bit = (() => {
  // 雁足と絹弦が並ぶ韓国の伽耶琴　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const PAL = { L: "#e8ac58", M: "#b87430", D: "#70380c", d: "#4c2008", W: "#ffffff", E: "#fff0c8", R: "#e82c3c", r: "#981030", Y: "#ffd040", K: K };

  function scene(f) {
    // 右上がりの桐の胴
    const top = x => 9 - Math.floor((x - 2) / 3);
    for (let x = 2; x <= 20; x++) {
      const t = top(x);
      for (let j = 0; j < 9; j++) px(x, t + j, j === 0 ? PAL.L : PAL.M);
      px(x, t + 9, PAL.D);
      px(x, t + 10, PAL.d);
      if (x <= 3 || x >= 19) for (let j = 1; j < 9; j++) px(x, t + j, j % 2 ? PAL.d : PAL.D);
    }
    // 順に震える四組の絹弦
    const active = Math.floor(f / 8) % 4;
    for (let s = 0; s < 4; s++) {
      for (let x = 4; x <= 18; x++) {
        let off = 0;
        if (s === active && x > 6 && x < 17) {
          const amp = f % 4 < 2 ? 1 : -1;
          off = x > 8 && x < 15 ? amp : 0;
        }
        px(x, top(x) + 1 + s * 2 + off, s === active ? PAL.W : PAL.E);
      }
    }
    // 斜めに並ぶ木駒（雁足）
    for (let s = 0; s < 4; s++) {
      const x = 7 + s * 3, y = top(x) + 1 + s * 2;
      px(x, y - 1, PAL.d); px(x - 1, y, PAL.d); px(x, y, PAL.W); px(x + 1, y, PAL.d);
    }
    // 端の紅い房
    const sw = Math.round(Math.sin(f / N * Math.PI * 4));
    px(3, 18, PAL.Y); px(6, 18, PAL.Y);
    art(2 + (sw > 0 ? 1 : 0), 19, ["RR", "rR"], PAL);
    art(5 + (sw < 0 ? -1 : 0), 19, ["RR", "Rr"], PAL);
    // 爪弾く音の粒
    const k = f % 8;
    if (k < 6) post.push([7 + active * 3, 4 - Math.floor(k / 2), "#e0a010"], [8 + active * 3, 4 - Math.floor(k / 2), "#ffd040"]);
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
return korean_gayageum_zither_8bit;
},
function(){
const linen_banneton_basket_8bit = (() => {
  // 渦巻き粉模様が残る籐のパン発酵かご　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  function scene(f) {
    const cx = 11, cy = 11, rx = 9.3, ry = 6.8;
    // 側面の籐の段
    for (let y = cy; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const u = (x - cx) / rx, v = (y - cy - 3) / ry;
      if (u * u + v * v <= 1) px(x, y, (y + Math.floor(x / 3)) % 2 ? "#c48c48" : "#8c5824");
    }
    // 上面の渦巻き
    const TOP = [
      "......RRRRRRR......",
      "...RRRRFFFFFRRRR...",
      "..RFFdddddddddFFR..",
      ".RFddFFFFFFFFFddFR.",
      "RFFdFFdddddddFFFdFR",
      "RFddFddWWWWWddFFdFR",
      "RFdFFdWWdddWWdFFdFR",
      "RFdFFdWWWWdWWdFFdFR",
      "RFddFFddddddWddFdFR",
      ".RFddFFFFFFFddFddR.",
      "..RFFddddddddddFR..",
      "...RRRFFFFFFFRRR...",
      "......RRRRRRR......"
    ];
    const PAL = { R: "#ffe4a8", F: "#f4d498", d: "#a8682c", W: "#fffaf0" };
    TOP.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(2 + i, 5 + j, PAL[row[i]]); });
    // かごに残る打ち粉のまたたき
    const spots = [[7, 8], [15, 8], [8, 14], [16, 13], [11, 6], [4, 11]];
    spots.forEach(([x, y], i) => {
      if ((f + i * 8) % 24 < 12) px(x, y, "#ffffff");
    });
    // 舞い上がる白い小麦粉
    [[4, 0, -1], [9, 14, -1], [13, 30, 1], [18, 8, 1], [7, 36, -1], [16, 22, 1]].forEach(([x, ph, dir]) => {
      const t = (f + ph) % N;
      if (t >= 28) return;
      const y = 9 - Math.floor(t / 4);
      const xx = x + dir * Math.floor(t / 14) + Math.round(Math.sin(t / 5) * 0.6);
      if (xx < 2 || xx > 20 || y < 2 || g[y * S + xx]) return;
      post.push([xx, y, t < 16 ? "#a8a0c8" : "#c8c4e0"]);
      if (t < 12 && xx < 20 && !g[y * S + xx + 1]) post.push([xx + 1, y, "#ffffff"]);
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
return linen_banneton_basket_8bit;
}
]);
