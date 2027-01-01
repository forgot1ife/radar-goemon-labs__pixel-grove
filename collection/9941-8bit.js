window.pixelBatch("9941-8bit",[
function(){
const deco_bunting_pastel_8bit = (() => {
  // パステル三角旗　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 四色の旗：明・基本・影
  const FLAGS = [
    ["#ffd0df", "#ff93b5", "#e3628f"],
    ["#d2f0ff", "#82ccf7", "#4e9fd8"],
    ["#fff8cc", "#ffe474", "#e8b83a"],
    ["#d8fbe6", "#92e6b8", "#55bb8a"]
  ];
  // 二段に張った紐（高さ）と、四枚の旗の中心
  const HALF = [3, 2, 2, 1, 1, 0];
  const LINES = [3, 12];
  const POS = [[7, 0], [17, 0], [7, 1], [17, 1]];

  function scene(f) {
    const dip = Math.sin(f * Math.PI / 24) > 0.5 ? 1 : 0;
    const cord = (x, row) => {
      const u = (x - 12) / 9;
      return LINES[row] + Math.round((1.2 + dip * 0.5) * (1 - u * u));
    };
    POS.forEach(([cx, row], i) => {
      const wave = Math.sin(f * Math.PI / 12 - i * 1.4);
      const mid = Math.round(wave * 0.6), tip = Math.round(wave * 1.3);
      // 布の波：影と光の筋が横へ流れる
      const fold = (Math.floor(f / 3) + 16 - i * 2) % 8 - 3;
      HALF.forEach((hw, r) => {
        const dx = r >= 4 ? tip : r >= 2 ? mid : 0;
        for (let c = -hw; c <= hw; c++) {
          const tone = r === 0 || (c === -hw && hw > 0) || c === fold ? 0 : c === hw || c === fold + 1 ? 2 : 1;
          px(cx + c + dx, cord(cx + c, row) + 1 + r, FLAGS[i][tone]);
        }
      });
    });
    for (let row = 0; row < 2; row++) {
      for (let x = 3; x <= 21; x++) {
        px(x, cord(x, row), x % 3 === 0 ? "#8a5a32" : "#d29c68");
        if (x > 3 && cord(x - 1, row) !== cord(x, row)) px(x, Math.max(cord(x - 1, row), cord(x, row)), "#d29c68");
      }
      px(3, cord(3, row), "#ffc94a");
      px(21, cord(21, row), "#ffc94a");
    }
    // そよ風のきらめき
    const marks = [[12, 8, "#ff7fa8"], [12, 17, "#4fb4ee"], [3, 9, "#3fbd84"], [21, 18, "#f0b020"]];
    const [sx, sy, col] = marks[Math.floor(f / 12)];
    const a = f % 12;
    if (a >= 2 && a <= 9) {
      dot(sx, sy, col);
      if (a >= 4 && a <= 7) { dot(sx - 1, sy, col); dot(sx + 1, sy, col); dot(sx, sy - 1, col); dot(sx, sy + 1, col); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return deco_bunting_pastel_8bit;
},
function(){
const deco_glass_bottle_sand_8bit = (() => {
  // 彩り砂のガラス瓶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function spark(x, y, a, c) {
    if (a < 0 || a > 5) return;
    dot(x, y, c);
    if (a >= 1 && a <= 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function lit(hex) {
    const n = parseInt(hex.slice(1), 16);
    const mix = v => Math.round(v + (255 - v) * 0.65).toString(16).padStart(2, "0");
    return "#" + mix(n >> 16) + mix((n >> 8) & 255) + mix(n & 255);
  }

  const BODY = [[8, 14], [9, 13], [9, 13], [7, 15], [6, 16], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [6, 16], [7, 15]];
  const wav = (x, p) => Math.round(Math.sin(x * 0.8 + p) * 0.8);

  function scene(f) {
    art(9, 2, ["ccccc", "CCCCd", "CCddd"], { c: "#f7d59a", C: "#d29a5a", d: "#9c6834" });
    BODY.forEach(([l, r], j) => {
      const y = 5 + j;
      for (let x = l; x <= r; x++) {
        const edge = x === l || x === r || y === 20;
        let c = edge ? "#79bce6" : y === 5 ? "#a9def8" : "#d8f4ff";
        if (!edge && y >= 11 + wav(x, 0)) {
          c = y >= 17 + wav(x, 1) ? "#3fb2ee" : y >= 15 + wav(x, 3.4) ? "#fffaf0" : y >= 13 + wav(x, 2) ? "#ffd238" : "#ff86a8";
          if ((x * 5 + y * 7) % 13 === 0) c = y >= 17 ? "#1f86c8" : y >= 15 ? "#e8d8c0" : y >= 13 ? "#e8a010" : "#e4567e";
        }
        // ガラスを斜めに走る光
        const d = x + y - (10 + f);
        if (d === 0 || d === 1) c = lit(c);
        px(x, y, c);
      }
    });
    // 左側の映り込み
    [[7, 9], [6, 10], [6, 11], [6, 13], [6, 14], [6, 15], [10, 6]].forEach(([x, y]) => px(x, y, "#ffffff"));
    // 首の麻ひも
    for (let x = 9; x <= 13; x++) px(x, 7, x < 12 ? "#d9a25c" : "#a8702e");
    px(14, 7, "#d9a25c");
    px(15, 8, "#a8702e");
    // 貝殻飾り
    art(14, 15, [
      "..KKK..",
      ".KPwPK.",
      "KPwPwPK",
      "KwPwPwK",
      ".KqPqK.",
      "..KKK.."
    ], { K: K, P: "#ffb4a8", w: "#fff2e8", q: "#e4776f" });
    const s = Math.floor(f / 3) % 8;
    if (s < 3) px(16 + s, 17 - (s === 1 ? 1 : 0), "#ffffff");
    spark(19, 13, f - 26, "#ff8f80");
    spark(4, 6, f - 38, "#3fa8e8");
    spark(18, 5, f - 10, "#f0b020");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return deco_glass_bottle_sand_8bit;
},
function(){
const deco_table_candle_red_8bit = (() => {
  // 赤いピラーキャンドル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function run(l, r, y, c) {
    for (let x = l; x <= r; x++) px(x, y, c);
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  const FLAMES = [
    ["...o....", "...oo...", "..oYYo..", ".oYWWYo.", ".oYWWYo.", "..orro.."],
    ["..o.....", "..oo....", "..oYo...", ".oYWYo..", ".oYWWYo.", "..orro.."],
    [".....o..", "....oo..", "...oYo..", "..oYWYo.", ".oYWWYo.", "..orro.."],
    ["....o...", "...oo...", "..oYYo..", "..oYWo..", ".oYWWYo.", "..orro.."]
  ];
  const SEQ = [0, 0, 1, 1, 0, 3, 2, 2, 0, 3, 1, 0, 2, 2, 3, 0];
  const HALO = [
    [[7, 5], [16, 5], [8, 2], [15, 2]],
    [[6, 5], [17, 5], [7, 2], [16, 2], [7, 8], [16, 8]],
    [[5, 5], [18, 5], [6, 1], [17, 1], [6, 9], [17, 9]],
    [[3, 5], [20, 5], [5, 1], [18, 1]]
  ];

  function scene(f) {
    // 白い小皿
    run(6, 7, 15, "#eef1fb");
    run(16, 17, 15, "#eef1fb");
    run(4, 19, 16, "#ffffff");
    run(3, 20, 17, "#f4f6ff");
    run(3, 20, 18, "#ccd3ee");
    run(5, 18, 19, "#9aa4cc");
    // ロウソク本体
    for (let y = 10; y <= 17; y++) {
      ["#f0383f", "#ff7a70", "#e82c36", "#e0232f", "#d81e2e", "#c2182c", "#a31028", "#8a0c26"]
        .forEach((c, i) => { if (y < 17 || (i > 0 && i < 7)) px(8 + i, y, c); });
    }
    run(9, 14, 9, "#ff8a7c");
    run(9, 14, 10, "#b9162a");
    px(8, 10, "#ff8a7c");
    px(15, 10, "#e84850");
    run(8, 15, 11, "#f4565a");
    px(10, 12, "#ff7a70");
    px(10, 13, "#ff7a70");
    px(10, 14, "#ffb0a0");
    px(13, 12, "#f4565a");
    px(7, 17, "#b4bcdc");
    px(16, 17, "#b4bcdc");
    // 芯と炎
    px(11, 8, "#5a3020");
    px(12, 8, "#5a3020");
    const beat = Math.floor(f / 3);
    art(8, 2, FLAMES[SEQ[beat % 16]], { o: "#ff8a1e", Y: "#ffd43a", W: "#fff9d0", r: "#ff5a14" });
    // 溶けたロウ溜まりの照り返し
    px(10 + (beat % 4), 10, "#ff9a40");
    // 広がる光輪
    const stage = Math.floor(f / 3) % 4;
    HALO[stage].forEach(([x, y]) => dot(x, y, stage < 2 ? "#ff9a1e" : "#ffc23c"));
    // 皿の縁を流れる艶
    const sx = 4 + Math.floor(f / 2) % 16;
    px(sx, 18, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return deco_table_candle_red_8bit;
},
function(){
const deco_ceramic_bird_8bit = (() => {
  // 白い小鳥の置物　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function run(l, r, y, c) {
    for (let x = l; x <= r; x++) px(x, y, c);
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function spark(x, y, a, c) {
    if (a < 0 || a > 5) return;
    dot(x, y, c);
    if (a >= 1 && a <= 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  // 丸い頭と胴、ぴんと上がった尾
  const SHAPE = {
    4: [[7, 11]], 5: [[6, 12]], 6: [[5, 13], [19, 21]], 7: [[5, 13], [18, 21]], 8: [[5, 13], [17, 20]],
    9: [[5, 14], [16, 20]], 10: [[5, 19]], 11: [[5, 18]], 12: [[5, 18]], 13: [[6, 18]], 14: [[6, 17]],
    15: [[7, 16]], 16: [[9, 14]]
  };

  function scene(f) {
    const band = 6 + f;
    for (const key in SHAPE) {
      const y = Number(key);
      for (const [l, r] of SHAPE[y]) {
        for (let x = l; x <= r; x++) {
          const shade = y >= 15 || (y >= 9 && x >= r - 1) || (y >= 13 && x >= r - 3) || (y <= 9 && x === r && x > 14);
          let c = shade ? "#b2bbdf" : "#e0e5f6";
          const d = x + y - band;
          if (d === 0 || d === 1) c = "#ffffff";
          else if (d === -2 || d === 3) c = shade ? "#d0d8f2" : "#f2f5ff";
          px(x, y, c);
        }
      }
    }
    run(7, 8, 5, "#ffffff");
    px(6, 6, "#ffffff");
    px(20, 7, "#ffffff");
    // くちばし・目・ほっぺ
    px(3, 8, "#ffc23c");
    px(4, 8, "#ffc23c");
    px(4, 9, "#e8860e");
    px(8, 7, K);
    px(8, 8, K);
    run(9, 10, 10, "#ffa8bc");
    // 羽
    run(12, 15, 11, "#cfe2ff");
    run(11, 16, 12, "#a4c4f4");
    run(11, 16, 13, "#a4c4f4");
    run(12, 15, 14, "#6a8cd0");
    px(10, 12, "#6a8cd0");
    px(11, 13, "#6a8cd0");
    px(16, 13, "#6a8cd0");
    px(13, 13, "#6a8cd0");
    // 木の飾り台
    run(8, 15, 17, "#f0b870");
    run(6, 18, 18, "#d18c4a");
    run(6, 18, 19, "#9c5c2a");
    run(9, 11, 18, "#e8aa64");
    spark(17, 4, f - 26, "#f0b020");
    spark(3, 14, f - 36, "#6a9cf0");
    spark(15, 7, f - 8, "#f0b020");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return deco_ceramic_bird_8bit;
},
function(){
const mat_copper_ore_8bit = (() => {
  // 銅鉱石の原石　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function spark(x, y, a) {
    if (a < 0 || a > 4) return;
    dot(x, y, "#ffffff");
    if (a >= 1 && a <= 3) { dot(x - 1, y, "#ffe9a8"); dot(x + 1, y, "#ffe9a8"); dot(x, y - 1, "#ffe9a8"); dot(x, y + 1, "#ffe9a8"); }
  }

  // 二つの峰を持つ角ばった岩塊
  const ROCK = [
    ".......hh.........",
    "......hhhm........",
    ".....hCChmm.......",
    "....hCCCcmmm..mm..",
    "...hhCccmmmd.mCCm.",
    "..hhhhhmmmmddmCCcd",
    "..hhhhmmmCCmdmmcdd",
    ".hhCChmmCCCcdmmmdd",
    "hhCCCmmmmCcmmdmddd",
    "hmCccmmmmmmmddCCdd",
    "hmmmmmdmmmmdddCCcd",
    "mmmmmdCCmmdddddcdd",
    ".mmmddCCcmddddddd.",
    "..dddddddddddddd..",
    "....ddd..ddddd...."
  ];
  // 順番に光る鉱脈
  const VEINS = [
    [[6, 2], [7, 2], [5, 3], [6, 3], [7, 3], [8, 3], [5, 4], [6, 4], [7, 4]],
    [[14, 4], [15, 4], [14, 5], [15, 5], [16, 5], [15, 6]],
    [[14, 9], [15, 9], [14, 10], [15, 10], [16, 10], [15, 11]],
    [[6, 11], [7, 11], [6, 12], [7, 12], [8, 12]],
    [[3, 7], [4, 7], [2, 8], [3, 8], [4, 8], [2, 9], [3, 9], [4, 9]],
    [[9, 6], [10, 6], [8, 7], [9, 7], [10, 7], [11, 7], [9, 8], [10, 8]]
  ];

  function scene(f) {
    art(3, 5, ROCK, { h: "#c3c5d6", m: "#8e91a8", d: "#61637e", C: "#f8913a", c: "#c0561e" });
    // 岩の割れ目
    [[9, 3], [10, 4], [11, 5], [11, 6], [12, 7], [12, 8], [12, 9], [13, 10], [13, 11], [5, 6], [6, 7], [5, 9], [5, 10], [4, 11]]
      .forEach(([x, y]) => px(3 + x, 5 + y, "#4a4a66"));
    [[7, 0], [7, 1], [3, 5], [4, 4], [2, 6], [1, 7], [14, 3]].forEach(([x, y]) => px(3 + x, 5 + y, "#e6e8f4"));
    VEINS.forEach(v => { const [x, y] = v[0]; px(3 + x, 5 + y, "#ffd29a"); });
    const i = Math.floor(f / 8), a = f % 8;
    const cells = VEINS[i];
    const lo = Math.min(...cells.map(([x, y]) => x + y));
    for (const [x, y] of cells) {
      const d = x + y - lo - a;
      if (d === 0 || d === -1) px(3 + x, 5 + y, "#fff6d8");
      else if (d === -2 || d === 1) px(3 + x, 5 + y, "#ffc060");
    }
    const [cx, cy] = cells[1];
    spark(3 + cx, 5 + cy, a - 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_copper_ore_8bit;
},
function(){
const mat_crystal_shard_pink_8bit = (() => {
  // 桃色の水晶片　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function run(l, r, y, c) {
    for (let x = l; x <= r; x++) px(x, y, c);
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function spark(x, y, a, c) {
    if (a < 0 || a > 7) return;
    dot(x, y, c);
    if (a >= 2 && a <= 5) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  const LEFT = [[10, 4, 4], [11, 3, 5], [12, 3, 6], [13, 4, 6], [14, 4, 7], [15, 5, 7], [16, 5, 7], [17, 6, 7]];
  const RIGHT = [[8, 19, 19], [9, 18, 20], [10, 17, 20], [11, 17, 20], [12, 17, 19], [13, 16, 19], [14, 16, 19], [15, 16, 18], [16, 16, 18], [17, 16, 17]];
  // 脈打つ三段階の色
  const TONES = [
    { L: "#ffbdd6", M: "#ff86b4", D: "#d04c86" },
    { L: "#ffd0e2", M: "#ff9cc2", D: "#e26298" },
    { L: "#ffe4ee", M: "#ffb6d2", D: "#f07cae" }
  ];

  function scene(f) {
    const p = TONES[Math.round(1 + Math.sin(f * Math.PI / 12))];
    for (const [y, l, r] of LEFT) {
      for (let x = l; x <= r; x++) px(x, y, x === l ? p.L : x === r ? p.D : p.M);
    }
    for (const [y, l, r] of RIGHT) {
      for (let x = l; x <= r; x++) px(x, y, x === l ? p.L : x >= r - (r - l > 2 ? 1 : 0) ? p.D : p.M);
    }
    // 中央の六角柱
    const main = [[11, 12], [10, 13], [9, 14], [8, 15]];
    const scan = 18 - (f % 24);
    for (let y = 2; y <= 17; y++) {
      const [l, r] = main[Math.min(3, y - 2)];
      for (let x = l; x <= r; x++) {
        let c = y <= 5 ? (x <= 11 ? p.L : p.M) : x <= 9 ? p.M : x <= 13 ? p.L : p.D;
        if (y === 6 && x >= 10 && x <= 13) c = "#fff4f8";
        if (y - scan === Math.floor((x - 8) / 2)) c = "#ffffff";
        px(x, y, c);
      }
      if (y >= 5) {
        if (g[y * S + 7]) px(7, y, K);
        if (g[y * S + 16]) px(16, y, K);
      }
    }
    px(11, 3, "#ffffff");
    px(10, 4, "#ffffff");
    run(10, 10, 8, "#ffffff");
    run(10, 10, 9, "#ffffff");
    // 岩の台座
    run(7, 9, 17, "#a888b8");
    run(12, 15, 17, "#a888b8");
    run(4, 19, 18, "#8c6a9c");
    run(4, 19, 19, "#745486");
    run(6, 17, 20, "#523a66");
    run(5, 7, 18, "#bc9ecc");
    run(13, 15, 18, "#a888b8");
    px(10, 19, "#523a66");
    px(11, 19, "#523a66");
    px(17, 19, "#523a66");
    spark(4, 6, f - 2, "#ff5f9e");
    spark(19, 4, f - 18, "#ff5f9e");
    spark(6, 3, f - 34, "#f0a020");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_crystal_shard_pink_8bit;
},
function(){
const mat_wood_bark_piece_8bit = (() => {
  // 丸い木の切り株板　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function spark(x, y, a, c) {
    if (a < 0 || a > 5) return;
    dot(x, y, c);
    if (a >= 1 && a <= 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  const SLICE = [
    "......BBBBBB......",
    "...BBBwwwwwwBBB...",
    "..BwwwrrrrrrwwwB..",
    ".BwwrrwwwwwwrrwwB.",
    "BwwrwwrrrrrrwwrwwB",
    "BwwrwrwwRRwwrwrwwB",
    "BwwrwwrrrrrrwwrwwB",
    ".BwwrrwwwwwwrrwwB.",
    "..BwwwrrrrrrwwwB..",
    "bBBBwwwwwwwwwwBBBb",
    "bDbbBBBBBBBBBBbDbb",
    "bDbbDbbbDbbbDbbDbb",
    "bDbbDbbbDbbbDbbDbb",
    ".bbbDbbbDbbbDbbbb.",
    "...bbbDbbbDbbb....",
    "......bbbbbb......"
  ];
  const PAL = { B: "#a4622e", b: "#7e4424", D: "#52281a", w: "#f6c982", r: "#c98844", R: "#94521e" };
  // 光が当たった時の色
  const GLOW = { w: "#fff0c4", r: "#f0b870", R: "#c98844", B: "#c8844a" };

  function scene(f) {
    const p = f - 10;
    SLICE.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 3 + i, y = 4 + j;
        const d = x - y - p;
        px(x, y, y <= 13 && (d === 0 || d === 1 || d === -3) && GLOW[ch] ? GLOW[ch] : PAL[ch]);
      }
    });
    // 芯からの割れ目と樹皮の照り
    px(13, 9, "#94521e");
    px(14, 8, "#94521e");
    px(15, 8, "#94521e");
    px(4, 15, "#b87844");
    px(4, 16, "#b87844");
    px(8, 16, "#b87844");
    px(8, 17, "#b87844");
    px(12, 17, "#b87844");
    spark(19, 4, f - 28, "#f0a81c");
    spark(4, 5, f - 40, "#f0a81c");
    spark(20, 19, f - 6, "#f0a81c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_wood_bark_piece_8bit;
},
function(){
const mat_feather_white_8bit = (() => {
  // 白い鳥の羽根　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 斜めの羽軸と、切れ込みのある羽弁
  const FEATHER = [
    "..............WWW.",
    "...........WWWWWqW",
    ".........WWWWWWqWW",
    "........WWWaWWqWWs",
    ".......WWWWaWqWaWs",
    "......WaWWWWqWaWss",
    ".....WWWaWWqWaWWs.",
    "......aWWWqWWWWss.",
    "....WWWaWqWaaWss..",
    "....WWWWqWaWssss..",
    "....WWaqWWWWsss...",
    "....WWqWWWsss.....",
    ".....qWWsss.......",
    "....qsss..........",
    "...qq.............",
    "..qq..............",
    ".qq...............",
    "qq................"
  ];
  const PAL = { W: "#ffffff", a: "#d6def6", s: "#adbbe6", q: "#d4a456" };

  function scene(f) {
    const sway = Math.sin(f * Math.PI / 24);
    const lift = Math.sin(f * Math.PI / 12) > 0.4 ? -1 : 0;
    const glint = (f % 48) - 6;
    FEATHER.forEach((row, j) => {
      const dx = Math.round(sway * (17 - j) / 17 * 1.35);
      const dy = j < 14 ? lift : 0;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        if (ch === "q" && (j === glint || j === glint + 1)) c = "#fff0a0";
        else if (ch === "a" && Math.abs(j - glint) <= 1) c = "#ffffff";
        px(3 + i + dx, 3 + j + dy, c);
      }
    });
    if (lift) { px(5, 16, "#d4a456"); px(6, 16, "#d4a456"); }
    // そよ風の筋と舞う綿毛
    const a = f % 24;
    if (a < 15) for (let i = 0; i < 3; i++) dot(2 + Math.floor(a / 3) + i, 6, "#8c9ed4");
    const b = (f + 12) % 24;
    if (b < 15) for (let i = 0; i < 3; i++) dot(13 + Math.floor(b / 3) + i, 19, "#8c9ed4");
    const t = f % 48;
    const fxp = 18 + Math.round(Math.sin(t * Math.PI / 8)), fyp = 12 + Math.floor(t / 8);
    dot(fxp, fyp, "#8c9ed4");
    dot(fxp + 1, fyp - 1, "#b4c2ec");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_feather_white_8bit;
},
function(){
const mat_rope_twine_ball_8bit = (() => {
  // 麻ひも玉　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 丸い玉：弧と斜めに重なる糸の束
  const BALL = [
    ".....LLLLL.....",
    "...LLLBBBBBB...",
    "..LLBdddddBBB..",
    ".LLddLLLLLddBB.",
    ".LdLLBBBBBLLdB.",
    "LLLBBBBBBBBBLdB",
    "LBBBdddBBBBBBdB",
    "LBddLLLddBBBBBd",
    "BdLLBBBLLddBBBD",
    "dLBBBddBBLLddBD",
    ".BBddLLddBBLLd.",
    ".BdLLBBLLddBBD.",
    "..LBBBBBBLLdD..",
    "...BBBBBBBDD...",
    ".....DDDDD....."
  ];
  const PAL = { L: "#fae2b0", B: "#dcb26c", d: "#9c6a2e", D: "#825626" };
  const TAIL = [[13, 18], [14, 19], [15, 19], [16, 19], [17, 19], [18, 18], [19, 18]];

  function scene(f) {
    const roll = Math.sin(f * Math.PI / 12);
    const hop = Math.abs(roll) > 0.9 ? -1 : 0;
    const wig = Math.sin(f * Math.PI / 8);
    // ほどけた紐先
    TAIL.forEach(([x, y], i) => {
      const dy = x >= 16 ? Math.round(wig * (x - 15) / 4) : 0;
      px(x, y + dy, i % 2 ? "#a87838" : "#e8c484");
    });
    const end = 18 + Math.round(wig);
    px(20, end, "#dcb26c");
    px(20, end - 1, "#f7dca6");
    px(20, end + 1, "#a87838");
    const glint = f + 4;
    BALL.forEach((row, j) => {
      const dx = Math.round(roll * (1.35 - j * 0.07));
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const d = i + j - glint + 3;
        px(3 + i + dx, 4 + j + hop, d === 0 && ch !== "d" ? "#fff8e0" : PAL[ch]);
      }
    });
    // 転がる時の揺れ線
    if (roll > 0.7) { dot(1, 10, "#b88a50"); dot(1, 11, "#b88a50"); dot(1, 13, "#b88a50"); }
    if (roll < -0.7) { dot(20, 8, "#b88a50"); dot(20, 9, "#b88a50"); dot(20, 11, "#b88a50"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_rope_twine_ball_8bit;
},
function(){
const mat_button_assort_8bit = (() => {
  // カラフルなボタン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function spark(x, y, a, c) {
    if (a < 0 || a > 5) return;
    dot(x, y, c);
    if (a >= 1 && a <= 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  // 四つ穴の丸ボタン
  const BUTTON = [
    "...KKK...",
    ".KKllCKK.",
    ".KlCCCCK.",
    "KlCKCKCdK",
    "KlCCCCCdK",
    "KlCKCKCdK",
    ".KCCCCdK.",
    ".KKCddKK.",
    "...KKK..."
  ];
  const SET = [
    { x: 3, y: 2, l: "#ff9a8e", C: "#ec3a44", d: "#b01c34", s: [2, 2] },
    { x: 11, y: 4, l: "#9ad8ff", C: "#3490ee", d: "#1c56b0", s: [20, 4] },
    { x: 2, y: 10, l: "#fff4a8", C: "#ffca22", d: "#d88c0c", s: [2, 20] },
    { x: 10, y: 12, l: "#b0f494", C: "#38bc50", d: "#1c803c", s: [20, 14] }
  ];

  function scene(f) {
    SET.forEach((b, n) => {
      const a = f - n * 12;
      const active = a >= 0 && a < 12;
      const hop = active && a >= 1 && a <= 5 ? -1 : 0;
      BUTTON.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const ch = row[i];
          if (ch === ".") continue;
          let c = ch === "K" ? K : b[ch];
          const d = i + j - a - 2;
          if (active && ch !== "K" && (d === 0 || d === 1)) c = "#ffffff";
          px(b.x + i, b.y + j + hop, c);
        }
      });
      px(b.x + 2, b.y + 2 + hop, "#ffffff");
      px(b.x + 3, b.y + 1 + hop, "#ffffff");
      if (active) spark(b.s[0], b.s[1], a - 3, n === 2 ? "#f0a010" : b.C);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_button_assort_8bit;
}
]);
