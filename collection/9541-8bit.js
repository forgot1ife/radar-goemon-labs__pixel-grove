window.pixelBatch("9541-8bit",[
function(){
const veh_bullet_train_white_8bit = (() => {
  // 白い新幹線　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const dy = f % 8 >= 4 ? 1 : 0;
    // パンタグラフ
    art(16, 4 + dy, [
      "dddd.",
      ".d...",
      "ddd.."
    ], { d: "#6b748c" });
    // 長い鼻先の白い先頭車（左向き）
    art(3, 7 + dy, [
      "..........WWWWWWWWW",
      ".......WWWWWWWWWWWW",
      ".....WWggWWWWWWWsWW",
      "...WWWgggWbbWbbWsbb",
      "..WWWWWWWWbbWbbWsbb",
      ".WWWWWWWWWWWWWWWsWW",
      "yyBBBBBBBBBBBBBBBBB",
      "WWWWCCCCCCCCCCCCCCC",
      ".WWWWWWWWWWWWWWWsWW",
      "...ssssssssssssssss"
    ], { W: "#ffffff", s: "#b4c3dc", g: "#1d3470", b: "#2c62b4", B: "#1462df", C: "#6fd0ff", y: "#ffc928" });
    // 台車と車輪
    art(3, 17, [
      "....ddddd....ddddd.",
      ".....ddd......ddd.."
    ], { d: "#4a5169" });
    const spin = Math.floor(f / 2) % 2;
    px(8 + spin, 18, "#cdd6ea");
    px(18 + spin, 18, "#cdd6ea");
    // 車体を走る光の帯
    const band = (f % 24) - 3;
    for (let j = 0; j < 9; j++) {
      for (let k = 0; k < 2; k++) {
        const x = 3 + band + 6 - Math.floor(j / 2) + k;
        const y = 7 + dy + j;
        const c = g[y * S + x];
        if (x >= 0 && x < S) {
          if (c === "#ffffff") px(x, y, "#c4ecff");
          else if (c === "#1462df") px(x, y, "#8fd4ff");
        }
      }
    }
    // 流れるレールと風切り線
    for (let x = 2; x <= 21; x++) dot(x, 20, (x - f + 48) % 4 < 2 ? "#5a627c" : "#a7b1c8");
    for (let i = 0; i < 2; i++) {
      const t = (f + i * 6) % 12;
      const x = 2 + Math.floor(t / 2);
      const y = i ? 9 : 6;
      dot(x, y, "#58b8f0");
      dot(x + 1, y, "#58b8f0");
      if (t < 8) dot(x + 2, y, "#a5dcfa");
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
return veh_bullet_train_white_8bit;
},
function(){
const veh_cruise_ship_mini_8bit = (() => {
  // 白い大型客船　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 煙突2本と船室、白い船体
    art(3, 6, [
      ".......dd..dd......",
      ".......rr..rr......",
      ".......rr..rr......",
      ".....WWWWWWWWWW....",
      ".....WbWbWbWbWbW...",
      "...WWWWWWWWWWWWWW..",
      "...WbbWbbWbbWbbWW..",
      "WWWWWWWWWWWWWWWWWWW",
      ".WWbWWbWWbWWbWWbWWs",
      "..sssssssssssssssss",
      "...rrrrrrrrrrrrrr.."
    ], { d: "#3a3048", r: "#e83b3b", w: "#fff4f0", W: "#ffffff", b: "#2a6cc0", s: "#c3d0e8" });
    // 後ろへ流れる波
    const shift = Math.floor(f / 2);
    for (let x = 3; x <= 21; x++) {
      const p = ((x - shift) % 8 + 8) % 8;
      if (p < 2) px(x, 17, "#ffffff");
      if (p === 2 || p === 7) px(x, 17, "#bdeeff");
      if (p >= 3 && p <= 6) px(x, 17, "#45b8f2");
      if (x > 3 && x < 21) px(x, 18, p === 4 || p === 5 ? "#8fdcff" : "#2a8fe0");
      if (x > 4 && x < 20) px(x, 19, p < 2 ? "#3f9ce8" : "#1c64b8");
    }
    px(3, 16 + (shift % 4 < 2 ? 0 : 1), "#ffffff");
    // ぽふっと昇る丸煙
    for (const [fx, off] of [[10, 0], [14, 12]]) {
      const t = (f + off) % 24;
      if (t < 7) rect(fx, 4, 2, 1, "#ffffff");
      else if (t < 15) {
        rect(fx + 1, 2, 2, 2, "#ffffff");
        px(fx + 2, 3, "#d5def0");
      } else if (t < 21) {
        rect(fx + 2, 2, 3, 2, "#ffffff");
        px(fx + 4, 3, "#d5def0");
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
return veh_cruise_ship_mini_8bit;
},
function(){
const veh_yellow_submarine_8bit = (() => {
  // 黄色い小型潜水艦　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const dy = Math.round(wave(f, 48));
    // 潜望鏡と司令塔
    art(10, 4 + dy, [
      "..MMMc",
      "..mm.c",
      "..Mm..",
      "..Mm..",
      "rrrrrr.",
      "HHyyyo."
    ], { M: "#c9d2e6", m: "#8490ac", c: "#59d6ff", r: "#ee4a34", H: "#fff28a", y: "#ffd21f", o: "#ee9a14" });
    // 丸い船体
    art(6, 10 + dy, [
      "....HHHHHHHH....",
      "..HHHHHHHHyyyy..",
      ".HHyyyyyyyyyyyo.",
      "HHyyyyyyyyyyyyyo",
      "yyyyyyyyyyyyyyoo",
      "yyyyyyyyyyyyyooo",
      ".oooooooooooooo.",
      "..rrrrrrrrrrrr..",
      "....rrrrrrrr...."
    ], { H: "#fff28a", y: "#ffd21f", o: "#ee9a14", r: "#d93a2c" });
    // 大きめの丸窓2つ
    for (const x of [9, 15]) {
      art(x, 12 + dy, [
        ".kk.",
        "kwbk",
        "kbBk",
        ".kk."
      ], { k: "#6a3410", w: "#ffffff", b: "#5fd4ff", B: "#1f86d8" });
    }
    // くるくる回る後部プロペラ
    const phase = Math.floor(f / 2) % 4;
    const h = [3, 2, 1, 2][phase];
    const lean = phase === 1 ? 1 : phase === 3 ? -1 : 0;
    px(5, 14 + dy, "#8490ac");
    px(4, 14 + dy, "#e8a11c");
    for (let i = 1; i <= h; i++) {
      const tipU = i > 1 && lean > 0 ? 1 : 0;
      const tipD = i > 1 && lean < 0 ? 1 : 0;
      px(3 + tipU, 14 - i + dy, "#eef3ff");
      px(3 + tipD, 14 + i + dy, "#9aa6c2");
      if (i === 1) {
        px(4, 13 + dy, "#c9d2e6");
        px(4, 15 + dy, "#8490ac");
      }
    }
    // 後方へ昇る気泡
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 8) % 24;
      const y = 10 - Math.floor(t / 3) + (dy > 0 ? 1 : 0);
      const x = 4 + [0, 1, 0, -1][Math.floor(t / 4 + i) % 4] + (i === 1 ? 2 : 0);
      if (t < 9) {
        dot(x, y, "#2f8fd8");
      } else {
        dot(x - 1, y, "#2f8fd8");
        dot(x + 1, y, "#2f8fd8");
        dot(x, y - 1, "#2f8fd8");
        dot(x, y + 1, "#2f8fd8");
        dot(x, y, "#e4fbff");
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
return veh_yellow_submarine_8bit;
},
function(){
const veh_camping_van_8bit = (() => {
  // キャンピングバン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const b = [0, -1, -1, 0, 0, 0][Math.floor(f / 2) % 6];
    // 屋根の荷台と荷物
    art(3, 4 + b, [
      ".......kk..........",
      "......UUUU..ggg....",
      "......UyyU.gGGGgoo.",
      "....ddddddddddddd.."
    ], { k: "#7a4420", U: "#b8692c", y: "#ffd24a", g: "#7fd06a", G: "#3f9a46", o: "#ff8c32", d: "#5d6480" });
    // クリームと水色の車体
    art(3, 8 + b, [
      "...CCCCCCCCCCCCCCC.",
      "..CCaaaCaaaaCaaaaC.",
      "..CwaaaCwaaaCwaaaCC",
      ".CCaaaaCaaaaCaaaaCC",
      ".CCCCCCCCCCCCCCCCCC",
      "CCCCCCCCCCCCCCCCCCr",
      "yyBBBBBBBBBBBBBBBBr",
      "yyBBBBBBBBBBBBBBBBB",
      "BBDDDDDDDDDDDDDDDBB",
      "ssssssssssssssssssS"
    ], { C: "#fff0c8", a: "#2e86c8", w: "#c8f2ff", B: "#48c2ec", D: "#2a93c4", r: "#ee4a34", y: "#ffd21f", s: "#dfe6f4", S: "#9aa6c2" });
    px(3, 14 + b, "#fffbe0");
    // 回るタイヤ
    const turn = [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.floor(f / 2) % 4];
    for (const cx of [8, 17]) {
      art(cx - 2, 15, [
        ".ttt.",
        "ttktt",
        "tkHkt",
        "ttktt",
        ".ttt."
      ], { t: "#322a40", k: "#aab4cc", H: "#ffffff" });
      px(cx + turn[0], 17 + turn[1], "#e4eaf8");
    }
    // 後ろへ流れる路面
    for (let x = 3; x <= 21; x++) {
      if ((x - Math.floor(f / 2) + 48) % 6 < 3) dot(x, 21, "#8d96ae");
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
return veh_camping_van_8bit;
},
function(){
const veh_wooden_wagon_8bit = (() => {
  // 木の荷馬車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sway = Math.round(wave(f, 24) * 0.7);
    // 白い幌（上側がわずかに揺れる）
    const cover = [
      "....WWWWWWW....",
      "..WWwWWWwWWWW..",
      ".WWWwWWWwWWWwW.",
      "WWWWwWWWwWWWwWW",
      "WiiWwWWWwWWWwWs",
      "WiiiwWWWwWWWwWs",
      "WiiiwWWWwWWWwss",
      "sssssssssssssss"
    ];
    cover.forEach((row, j) => {
      art(6 + (j < 3 ? sway : 0), 4 + j, [row], { W: "#fffaea", w: "#d8c6a4", s: "#c4ac86", i: "#6a4a3c" });
    });
    // 木の荷台と引き棒
    art(5, 12, [
      "LLLLLLLLLLLLLLLLL",
      "BBBBBBBBBBBBBBBBB",
      "ddddddddddddddddd",
      ".BBBBBBBBBBBBBBB."
    ], { L: "#e8a45a", B: "#b4682e", d: "#77401f" });
    line(3, 17, 5, 14, "#c9853f");
    // ゆっくり回る大小の木の車輪
    const a = Math.floor(f / 3) % 4 * Math.PI / 8;
    art(5, 16, [
      ".RRR.",
      "RkkkR",
      "RkkkR",
      "RkkkR",
      ".rrr."
    ], { R: "#f2b25a", r: "#c27a30", k: "#2e1c1c" });
    art(13, 14, [
      "..RRR..",
      ".RkkkR.",
      "RkkkkkR",
      "RkkkkkR",
      "RkkkkkR",
      ".rkkkr.",
      "..rrr.."
    ], { R: "#f2b25a", r: "#c27a30", k: "#2e1c1c" });
    for (const [cx, cy, len] of [[7, 18, 1], [16, 17, 2]]) {
      for (let q = 0; q < 4; q++) {
        const t = a + q * Math.PI / 2;
        for (let r = 1; r <= len; r++) {
          px(cx + Math.round(Math.cos(t) * r), cy + Math.round(Math.sin(t) * r), "#d8964a");
        }
      }
      px(cx, cy, "#fff0b8");
    }
    // 足元の小石が流れる
    for (let i = 0; i < 3; i++) {
      const x = 4 + ((i * 6 + Math.floor(f / 3)) % 16);
      dot(x, 22, "#a08a74");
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
return veh_wooden_wagon_8bit;
},
function(){
const veh_magic_broom_8bit = (() => {
  // 空飛ぶ魔法ほうき　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const dy = Math.round(wave(f, 48));
    // 使い込んだ木の柄
    for (let i = 0; i < 9; i++) {
      px(4 + i, 4 + i + dy, "#e8aa60");
      px(5 + i, 4 + i + dy, "#a8662e");
    }
    px(4, 5 + dy, "#c9853f");
    px(7, 7 + dy, "#77401f");
    // 広がる黄金色の穂先
    for (let y = 9; y <= 20; y++) {
      for (let x = 9; x <= 20; x++) {
        const u = x + y - 25;
        const v = x - y;
        if (u < 0 || Math.abs(v) > 2.4 + u * 0.66) continue;
        if (u > ((v + 20) % 4 < 2 ? 11 : 9)) continue;
        const strand = Math.floor((v / (u + 4.5) + 1) * 4.6);
        let c = ["#d8860f", "#ffd23c", "#f0a21a", "#fff08c", "#ffc62c", "#e89414", "#ffd84a", "#c87810", "#ffd23c", "#d8860f"][Math.max(0, Math.min(9, strand))];
        if (u >= 9) c = "#c87810";
        px(x, y + dy, c);
      }
    }
    // 赤いリボン（結び目と揺れる端）
    for (let i = -2; i <= 2; i++) px(12 + i, 13 - i + dy, "#e8283c");
    px(11, 15 + dy, "#b01230");
    art(14, 8 + dy, [
      "rr",
      "rh",
      "r."
    ], { r: "#e8283c", h: "#ff8288" });
    const flap = Math.round(wave(f, 16));
    px(16, 9 + dy + flap, "#e8283c");
    px(17, 9 + dy + flap, "#ff5a68");
    px(10, 11 + dy, "#e8283c");
    px(9, 11 + dy - (flap > 0 ? 0 : 1), "#b01230");
    // 星屑のきらめき
    const stars = [[18, 5, 0], [4, 15, 6], [6, 20, 12], [13, 3, 18], [20, 10, 9]];
    stars.forEach(([x, y, off], i) => {
      const t = (f + off) % 24;
      if (t < 3) dot(x, y, "#e89400");
      else if (t < 12) {
        dot(x, y, t < 8 ? "#fff6a0" : "#ffc21a");
        dot(x - 1, y, "#f0a000");
        dot(x + 1, y, "#f0a000");
        dot(x, y - 1, "#f0a000");
        dot(x, y + 1, "#f0a000");
      } else if (t < 16) dot(x, y, i % 2 ? "#7a5cf0" : "#f0a000");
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
return veh_magic_broom_8bit;
},
function(){
const nat_blue_bellflower_8bit = (() => {
  // 青いキキョウ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sway = Math.round(wave(f, 48));
    const bud = Math.min(0, Math.round(wave(f, 48, -1.3)));
    const green = { g: "#5cc24e", G: "#2e8c3e", m: "#b6ea7a" };
    // 茎と葉
    line(10, 13, 11, 20, "#3c9c40");
    line(18, 9, 16, 13, "#3c9c40");
    line(16, 13, 12, 18, "#2e8c3e");
    art(4, 15, [
      "gg.....",
      "ggmg...",
      ".GGmmg.",
      "..GGGmg",
      "....GGG"
    ], green);
    art(12, 14, [
      ".....ggg",
      "...gggmg",
      "..ggmmGG",
      ".gmmGGG.",
      ".GGG...."
    ], green);
    // ふくらんだつぼみ
    art(16 + bud, 3, [
      "..L..",
      ".LPL.",
      "LPvPP",
      "PPvPv",
      ".vPv.",
      "..G.."
    ], { P: "#6c55e4", L: "#a996ff", v: "#452fae", G: "#3c9c40" });
    // 星形に開いた花
    art(3 + sway, 3, [
      "......L......",
      ".....LLP.....",
      "....PLvPP....",
      "LLLPPLvPPPPPP",
      ".LLLLPvPPPPv.",
      "..PLvPWPvPv..",
      "...PPWYWPP...",
      "...PPvWvPP...",
      "..PLvPPPvPv..",
      ".PLPPv.vPPPv.",
      ".PPv.....vPv."
    ], { P: "#6c55e4", L: "#a996ff", v: "#452fae", W: "#ece6ff", Y: "#ffe04a" });
    // 涼風の光
    const t = f % 24;
    if (t < 10) {
      px(6 + sway + Math.floor(t / 2), 6 + Math.floor(t / 3), "#ffffff");
    }
    for (const [x, y, off] of [[3, 12, 0], [15, 11, 12], [3, 3, 6]]) {
      const s = (f + off) % 24;
      if (s < 8) {
        dot(x, y, "#8f7cf0");
        if (s > 1 && s < 6) {
          dot(x - 1, y, "#b9acff");
          dot(x + 1, y, "#b9acff");
          dot(x, y - 1, "#b9acff");
          dot(x, y + 1, "#b9acff");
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
return nat_blue_bellflower_8bit;
},
function(){
const nat_orange_marigold_8bit = (() => {
  // 橙のマリーゴールド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sway = Math.round(wave(f, 48));
    const green = { g: "#5cc24e", G: "#2e8c3e", m: "#b6ea7a" };
    // 茎とぎざぎざの葉
    line(11, 13, 11, 20, "#48aa40");
    line(12, 13, 12, 20, "#2e8c3e");
    art(4, 14, [
      "g.g....",
      "gggg.g.",
      ".GmmggG",
      "..GGmmG",
      ".G.GGGG"
    ], green);
    art(13, 14, [
      "....g.g",
      ".g.gggg",
      "GggmmG.",
      "GmmGG..",
      "GGGG.G."
    ], green);
    // 幾重にも重なる丸い大輪
    art(4 + sway, 3, [
      "....yy.yy.yy...",
      "..yyOOyOOyOOyy.",
      ".yOOrrOrrOOrOOy",
      ".OOryyryyryyrOO",
      "yOryOOyyyOOyrOy",
      "OOrOrryyyrrOrOO",
      "yOyOOrrrrrOOyOy",
      "rOOryOOyOOyrOOr",
      ".rOOOrrOrrOOOr.",
      "..rrOOrOrOOrr..",
      "....rrrrrrr...."
    ], { y: "#ffd83a", O: "#ff930f", r: "#d8500a" });
    // 花びらを渡る陽の光
    const k = (f % 24) - 2;
    for (let j = 0; j < 6; j++) {
      const x = 4 + sway + k - j, y = 4 + j;
      if (x < 0 || x >= S) continue;
      const c = g[y * S + x];
      if (c === "#ff930f") px(x, y, "#ffc02a");
      else if (c === "#ffd83a") px(x, y, "#fff6a8");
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
return nat_orange_marigold_8bit;
},
function(){
const nat_white_lily_8bit = (() => {
  // 白いユリの花　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sway = Math.round(wave(f, 48));
    const green = { g: "#5cc24e", G: "#2e8c3e", m: "#b6ea7a" };
    // 茎と細長い葉
    line(11, 13, 11, 20, "#48aa40");
    line(12, 13, 12, 20, "#2e8c3e");
    art(5, 15, [
      "g.....",
      "gg....",
      ".gmg..",
      "..Gmgg",
      "...GGG"
    ], green);
    art(13, 15, [
      ".....g",
      "....gg",
      "..gmg.",
      "ggmG..",
      "GGG..."
    ], green);
    // 6枚の花びら
    const x0 = 3 + sway;
    art(x0, 3, [
      "........W........",
      ".......WWs.......",
      ".WWW...WWs...WWW.",
      ".WWWWW.WWs.WWWWs.",
      "..WWWWkWgskWWWs..",
      "...sWWWkgkWWss...",
      ".....kkgggkk.....",
      "...WWWWkgkWWWW...",
      "..WWWWkWgskWWWs..",
      ".WWWWs.WWs.sWWss.",
      ".WWss..WWs...sss.",
      ".......sWs.......",
      "........s........"
    ], { W: "#ffffff", s: "#c9d6f4", k: "#8796c4", g: "#b4da50" });
    // 黄金色の雄しべ
    const nod = Math.round(wave(f, 24) * 0.6);
    for (const [x, y] of [[5, 3], [11, 3], [5, 9], [11, 9], [8, 2]]) {
      px(x0 + Math.round((x + 8) / 2), Math.round((y + 6) / 2), "#d4c030");
      px(x0 + x + (y < 6 ? nod : 0), 3 + y, "#ee8a0a");
    }
    px(x0 + 8, 9, "#fff08a");
    // 花びらの光
    for (const [x, y, off] of [[4, 4, 0], [18, 13, 8], [19, 3, 16]]) {
      const t = (f + off) % 24;
      if (t < 8) {
        dot(x, y, "#f0b820");
        if (t > 1 && t < 6) {
          dot(x - 1, y, "#ffd850");
          dot(x + 1, y, "#ffd850");
          dot(x, y - 1, "#ffd850");
          dot(x, y + 1, "#ffd850");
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
return nat_white_lily_8bit;
},
function(){
const nat_red_camellia_8bit = (() => {
  // 赤い椿の花　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sway = Math.round(wave(f, 48) * 0.8);
    const bob = Math.round(wave(f, 24, 1.2) * 0.6);
    const leaf = { g: "#3cac5a", G: "#1f7c44", D: "#11532f", m: "#8fdc86" };
    // 艶のある深緑の葉
    art(3, 3, [
      "gg.......",
      "gggg.....",
      "ggmggg...",
      "GGGmggg..",
      "GGGGmgg..",
      ".GGGGmg..",
      "..DDGGm..",
      "....DD..."
    ], leaf);
    art(12, 13, [
      "...ggg...",
      "..gggggg.",
      "..gmgggg.",
      "..GGmggGG",
      "..DGGmGGG",
      "...DDGmGG",
      ".....DDmG",
      ".......DD"
    ], leaf);
    art(3, 13, [
      "....ggg..",
      "..gggggg.",
      ".ggggmgg.",
      "GGggmGGG.",
      "GGmmGGDD.",
      "GmGGDD...",
      "DD......."
    ], leaf);
    // つぼみ
    art(16, 3 + bob, [
      ".hR..",
      "hRRd.",
      "RRRdd",
      "GRddG",
      ".GGG."
    ], { R: "#e8262e", h: "#ff6a5c", d: "#a00c28", G: "#2f9a4c" });
    // 真っ赤な花と黄色い雄しべ
    art(5 + sway, 6, [
      "....hhhhh....",
      "..hhRRRdhhh..",
      ".hRRRRRdRRRh.",
      "hRRddddddRRRh",
      "ddRdyYyYydRdd",
      "hRddYyYyYddRR",
      "RRRdyyyyydRRR",
      "RRhhhhhhhhhRR",
      "dhRRRRdRRRRhd",
      ".dRRRRdRRRRd.",
      "..ddRRdRRdd..",
      "....ddddd...."
    ], { R: "#e8262e", h: "#ff7868", d: "#98082a", y: "#ffc81e", Y: "#fff08a" });
    // 朝露のきらめき
    for (const [x, y, off] of [[5, 5, 0], [18, 16, 8], [6, 17, 16]]) {
      const t = (f + off) % 24;
      if (t < 9) {
        px(x, y, "#ffffff");
        if (t > 2 && t < 7) {
          dot(x - 1, y, "#d2f6ff");
          dot(x + 1, y, "#d2f6ff");
          dot(x, y - 1, "#d2f6ff");
          dot(x, y + 1, "#d2f6ff");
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
return nat_red_camellia_8bit;
}
]);
