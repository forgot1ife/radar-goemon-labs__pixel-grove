window.pixelBatch("9731-8bit",[
function(){
const ani_hedgehog_cute_8bit = (() => {
  // 丸いハリネズミ　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", D: "#6c3c28", b: "#a86c3a", t: "#efc894", C: "#ffe9cc", c: "#eabc94", P: "#ff949a", H: "#8fd0ff", p: "#f49a92" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    const q = f % 8;
    const bob = q >= 2 && q < 6 ? 1 : 0;
    const step = q < 4 ? 1 : 0;
    // トコトコ歩く足
    art(7, 18 - step, ["pp", "pp"]);
    art(11, 17 + step, ["pp", "pp"]);
    art(15, 18 - step, ["pp", "pp"]);
    art(3, 5 - bob, [
      ".......D..D..D....",
      ".....D.DbDDbD.D...",
      "....DbDbbbbbbbDD..",
      "...DbbtbbtbbtbbbD.",
      "..DbbbbbbbbbbbbbbD",
      "...CbtbbtbbtbbtbD.",
      "...CCCbbbbbbbbbbbD",
      "..CCCCCbtbbtbbtbD.",
      "..CCCCCCbbbbbbbbbD",
      ".CCCCCCCbtbbtbbtD.",
      "CCCCCCCCCbbbbbbbD.",
      "..CCCCCCCCbbtbbD..",
      "....cccCCCCbbbD..."
    ], true);
    // 針をなでる光
    for (let y = 6; y <= 13; y++) {
      const x = 7 + (f % 24) - (y - 6);
      if (get(x, y - bob) === "b") px(x, y - bob, "t");
    }
    // 小さな丸耳とつぶらな瞳
    art(10, 10 - bob, ["cc", "cP"], true);
    art(6, 12 - bob, f === 18 || f === 19 ? ["CC", "KK"] : ["HK", "KK"]);
    px(7, 15 - bob, "P");
    px(8, 15 - bob, "P");
    // ひくひく動く鼻先
    const tw = f % 6 < 3 ? 0 : 1;
    px(2, 15 - bob - tw, "K");
    px(3, 15 - bob - tw, "K");
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_hedgehog_cute_8bit;
},
function(){
const ani_ferret_playful_8bit = (() => {
  // 白いフェレット　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", W: "#ffffff", s: "#c6bae6", P: "#ff7c98", p: "#ffa8ba" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    const t = f % 12;
    const hop = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0][t];
    // 弓なり・中間・伸びの3ポーズで体をくねらせる
    const arched = [
      ".................W.",
      ".................WW",
      ".................WW",
      "..........WWWW...WW",
      ".........WWWWWW..WW",
      "........WWWWWWWWWW.",
      "......WWWWWWWWWWW..",
      "...WWWWWWssssWWW...",
      "....WWs......sWW...",
      "....Ws........Ws...",
      "...WW........WW...."
    ];
    const middle = [
      "...................",
      ".................W.",
      ".................WW",
      ".................WW",
      "..........WWWW..WW.",
      "........WWWWWWWWWW.",
      "......WWWWWWWWWWW..",
      "...WWWWWWssssWWW...",
      "....WWs......sWW...",
      "....Ws.Ws...Ws.Ws..",
      "...WW.WW...WW.WW..."
    ];
    const stretch = [
      "...................",
      "...................",
      "...................",
      ".................W.",
      "................WW.",
      "...............WWW.",
      "......WWWWWWWWWWW..",
      "...WWWWWWWWWWWWW...",
      "....WWssssssWWWs...",
      "....Ws.Ws...Ws.Ws..",
      "...WW.WW...WW.WW..."
    ];
    const body = t < 6 ? arched : t === 6 || t === 11 ? middle : stretch;
    art(2, 8 - hop, body);
    // 小さな丸耳と薄い目まわりの顔
    const nod = t >= 8 && t < 11 ? 1 : 0;
    art(2, 8 - hop + nod, [
      "WW....WW",
      "WpWWWWpW",
      "WWWWWWWW",
      "sKsWWsKs",
      "ssWPPWss",
      "WWWWWWWW",
      ".sWWWWs."
    ], true);
    if (f === 20 || f === 21) {
      px(3, 11 - hop + nod, "s");
      px(8, 11 - hop + nod, "s");
      px(3, 12 - hop + nod, "K");
      px(8, 12 - hop + nod, "K");
    }
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_ferret_playful_8bit;
},
function(){
const ani_guinea_pig_tri_8bit = (() => {
  // 三色モルモット　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", W: "#ffffff", s: "#d8cee8", O: "#e58c2e", B: "#4a3a56", P: "#ff8ca0", p: "#f6a4aa", e: "#8c4c3c", G: "#48bc38", g: "#22702c", L: "#baf064" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    art(7, 18, ["pp"]);
    art(15, 18, ["pp"]);
    // 白・茶・黒の丸い体
    art(3, 6, [
      "......OOOO........",
      "....OOOOOWWWWBBB..",
      "...OOOOOWWWWWBBBB.",
      "..OOOOOOWWWWWWBBBB",
      ".OOOOOOOWWWWWWBBBB",
      ".OOOOOOWWWWWWOBBBB",
      "WWOOOOWWWWWWOOOOBB",
      "WWWOOWWWWWWOOOOOOB",
      "WWWWWWWWWWWOOOOOOB",
      ".WWWWWWWWWWWOOOOO.",
      "..sWWWWWWWWWWOOs..",
      "....sssssssssss..."
    ], true);
    // 小さな垂れ耳とつぶらな瞳
    art(9, f === 18 || f === 19 ? 9 : 8, [".ee.", "eppe", ".epe"], true);
    art(6, 10, f === 10 || f === 11 ? ["OO", "KK"] : ["WK", "KK"]);
    // ひくひく鼻ともぐもぐ口
    const tw = f % 6 < 3 ? 0 : 1;
    px(3, 13 - tw, "P");
    px(3, 14 - tw, "P");
    const chew = f % 4 < 2 ? 0 : 1;
    px(4 + chew, 15, "K");
    // 少しずつかじる葉っぱ
    const bite = [
      ["...GG.", ".GGLGG", "GGLGGg", "GLggg.", "g....."],
      ["......", ".GG.G.", "GGLGGg", "GLggg.", "g....."],
      ["......", ".G....", "GGLG..", "GLggg.", "g....."]
    ][Math.floor(f / 8)];
    art(2, 14 + chew, bite, true);
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_guinea_pig_tri_8bit;
},
function(){
const ani_parakeet_yellow_8bit = (() => {
  // 黄色いインコ　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", Y: "#ffe536", y: "#f2b414", z: "#b87c10", T: "#fff29c", W: "#ffffff", c: "#4c9cff", O: "#ff9c28", o: "#d4640f", p: "#ff8c9e", b: "#7c68e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    art(10, 18, ["yTTy", "yTTy", ".yy."]);
    art(6, 12, [
      ".YYYYYYYYYY.",
      "YYYYYYYYYYYY",
      "YYYYYYYYYYYY",
      "yYYYYYYYYYYy",
      ".yYYYYYYYYy.",
      "..yyYYYYyy.."
    ], true);
    art(7, 18, ["ppp"], true);
    art(14, 18, ["ppp"], true);
    // 首を傾げる頭（左右の列をずらして傾ける）
    const tilt = f >= 12 && f < 22 ? 1 : 0;
    const head = [
      "....YYYY....",
      "..YYYYYYYY..",
      ".YYYYYYYYYY.",
      ".YYYYYYYYYY.",
      "YYWKYYYYWKYY",
      "YYKKYccYKKYY",
      "YWWYYOOYYWWY",
      "YWWWYOOYWWWY",
      "YbWWYYoYWWbY",
      ".YYYYYYYYYY."
    ];
    art(6, 3 - tilt, head.map(r => r.slice(0, 4)));
    art(10, 3, head.map(r => r.slice(4, 8)));
    art(14, 3 + tilt, head.map(r => r.slice(8)));
    // ぱたぱた羽ばたく翼
    const [x, y, wing] = [
      [4, 12, [".yy", "yYy", "yzy", "yyz", "yzy", ".yy"]],
      [3, 11, ["yy..", "zyyy", "yzyy", ".zyy", "..yy"]],
      [3, 9, ["y...", "zy..", "yzy.", "yyzy", ".yyy"]]
    ][f < 12 ? [0, 1, 2, 1][f % 4] : 0];
    art(x, y, wing, true);
    art(24 - x - wing[0].length, y, wing.map(r => [...r].reverse().join("")), true);
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_parakeet_yellow_8bit;
},
function(){
const ani_java_sparrow_white_8bit = (() => {
  // 白文鳥　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", W: "#ffffff", s: "#d2cfec", d: "#a49ecc", R: "#f02c40", r: "#b00c2c", h: "#ff9c94", p: "#ff8ca2" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, c);
      }
    }
  }

  function scene(f) {
    // ぷっくり膨らんで小刻みに揺れる
    const puff = f >= 8 && f < 18 ? 0.8 : f === 7 || f === 18 ? 0.4 : 0;
    const jit = f >= 10 && f < 16 ? f % 2 : 0;
    for (const x of [10, 14]) {
      px(x, 18, "p");
      px(x, 19, "p");
      art(x - 1, 20, ["ppp"]);
    }
    art(17 + jit, 13, ["ss..", "WWs.", "sWWs", ".sdd"]);
    disc(12.5 + jit, 12.5, 6 + puff, 5.3 + puff, "W");
    disc(10.5 + jit, 9, 4.8, 4.8 + puff / 2, "W");
    for (let x = 4; x <= 20; x++) {
      for (let y = 12; y <= 19; y++) {
        if (get(x, y) === "W" && (!get(x, y + 1) || (x > 13 && !get(x, y + 2)))) px(x, y, "s");
      }
    }
    art(12 + jit, 12, ["sss.....", "WWWsss..", ".WWWWWss", "..sWWWsd", "....sssd"]);
    // 円すい形の赤いくちばしと赤いアイリング
    art(3, 9, ["..hR", ".hRR", "hRRRR", ".rrRR", "...r"], true);
    art(9 + jit, 7, [".RR.", f === 21 || f === 22 ? "RWWR" : "RWKR", "RKKR", ".RR."]);
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_java_sparrow_white_8bit;
},
function(){
const ani_goldfish_ryukin_8bit = (() => {
  // 赤い金魚　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", R: "#f23424", r: "#ac0c1e", O: "#ff7a30", h: "#ffb486", W: "#ffffff", s: "#cdbcec", p: "#ff9298", u: "#3cb0f4", U: "#c4eeff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, c);
      }
    }
  }

  function scene(f) {
    const dy = Math.round(Math.sin(f * Math.PI / 24) * 0.6);
    // ひらひら波打つ長い尾びれ（列ごとに遅れて揺れる）
    const tail = [
      "....WWWW",
      "...WWsWW",
      "..WWsWW.",
      "..WsWW..",
      ".pWWWW..",
      "ppWssW..",
      "pppWWW..",
      "ppssWW..",
      "pppWW...",
      "ppWssW..",
      ".pWWWW..",
      "..WsWWW.",
      "..WWsWWW",
      "...WWsWW",
      "....WWW."
    ];
    for (let i = 0; i < 8; i++) {
      const off = Math.round(Math.sin(f * Math.PI / 8 - i * 0.7) * i / 6);
      tail.forEach((row, j) => {
        if (row[i] !== ".") px(13 + i, 5 + j + dy + off, row[i]);
      });
    }
    // 背びれ
    art(8, 4 + dy, [f % 16 < 8 ? "..OOO.." : "...OOO.", ".OhOhO.", "OOhOhOr", "OOhOhOr"], true);
    // ふっくら丸い体
    disc(9, 12.5 + dy, 5.5, 5, "R");
    disc(10, 10.5 + dy, 3.8, 3.8, "R");
    for (let x = 4; x <= 14; x++) {
      for (let y = 15; y <= 19; y++) if (get(x, y + dy) === "R") px(x, y + dy, "O");
    }
    art(7, 8 + dy, ["hh"]);
    // えらと鱗の筋
    for (const [x, y] of [[8, 10], [9, 11], [9, 12], [9, 13], [8, 14], [12, 10], [13, 11], [11, 12], [12, 13]]) px(x, y + dy, "r");
    art(4, 9 + dy, [".WW.", "WWKW", "WKKW", ".WW."]);
    px(4, 14 + dy, f % 12 < 6 ? "p" : "r");
    px(3, 13 + dy, "p");
    // ぱたつく胸びれ
    art(9, 15 + dy, f % 12 < 6 ? ["OOh.", ".OOh", "..Oh"] : ["OOOh", ".hhh"], true);
    // 泡
    for (const off of [8, 24, 40]) {
      const p = (f + off) % 48;
      if (p >= 32) continue;
      const x = 3 + (Math.floor(p / 4) % 2), y = 9 - Math.floor(p / 5);
      if (p < 10) px(x, y, "u");
      else art(x - 1, y, ["uU", "uu"]);
    }
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_goldfish_ryukin_8bit;
},
function(){
const ani_killer_whale_jump_8bit = (() => {
  // 跳ねるシャチ　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", D: "#342f5c", d: "#645ea0", g: "#a29ec6", W: "#ffffff", w: "#d0def8", u: "#218ae4", U: "#7cd4ff", n: "#1254a6" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const tip = Math.round(Math.sin(a));
    const lift = Math.sin(a - 0.8) > 0.3 ? 1 : 0;
    const orca = [
      "..........DD......",
      ".........dDD......",
      "........dDDD......",
      "....ddddddDDDD....",
      "..ddDDDDDDDDDDD...",
      ".dDDWWWDDDDggDDD..",
      "dDDWWWDDDDDDggDDD.",
      "DDWKDDDDDDDDDDDDD.",
      "WDKKDDDDDDDDDDDDD.",
      "WWWWDDDDDDWWDDDD..",
      ".WWWWWWWDWWWWDDD..",
      "...wwWWWWWWWwDDD..",
      ".....wwDDDww.DDD..",
      "........DDD..DDDD.",
      ".........D..DDDDDD",
      "............DD..DD"
    ];
    // 頭と尾を逆に振って弧を描く
    art(3, 3 - lift - tip, orca.map(r => r.slice(0, 6)));
    art(9, 3 - lift, orca.map(r => r.slice(6, 12)));
    art(15, 3 - lift + tip, orca.map(r => r.slice(12)));
    // 波打つ水面
    for (let x = 3; x <= 20; x++) {
      const h = 18 + ((x + Math.floor(f / 3)) % 6 < 3 ? 0 : 1);
      for (let y = h; y <= 20; y++) px(x, y, y === h ? "U" : y === 20 ? "n" : "u");
    }
    for (const x of [13, 14, 18, 19]) if ((x + Math.floor(f / 4)) % 3) px(x, 17, "W");
    // 跳ね上がる水しぶき
    for (const [sx, vx, vy, off] of [[18, 0.25, -1.1, 4], [17, 0.2, -1.5, 14], [6, -0.3, -1.0, 18], [7, -0.15, -1.35, 8], [15, -0.1, -1.0, 22]]) {
      const t = (f + off) % 24;
      if (t > 12) continue;
      const x = Math.round(sx + vx * t), y = Math.round(18 + vy * t + 0.1 * t * t);
      if (y < 18) px(x, y, t < 6 ? "W" : "U");
    }
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_killer_whale_jump_8bit;
},
function(){
const ani_emperor_penguin_8bit = (() => {
  // 皇帝ペンギン　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", D: "#383358", d: "#665e98", W: "#ffffff", s: "#c4c8e8", Y: "#ffc814", y: "#fff0a0", O: "#ff921c", o: "#e05818" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    const s = Math.sin(f * Math.PI / 12);
    const lean = s > 0.5 ? 1 : s < -0.5 ? -1 : 0;
    // ぱたぱた揺れる両翼
    const [x, y, wing] = [
      [4, 11, ["..D", ".DD", "DDd", "DD.", "Dd.", "D.."]],
      [3, 11, ["...D", "..DD", ".DDd", "DDd.", "Dd.."]],
      [3, 11, ["D...", "DDDD", ".ddD"]]
    ][[0, 1, 2, 1][Math.floor(f / 2) % 4]];
    art(x, y, wing);
    art(24 - x - wing[0].length, y, wing.map(r => [...r].reverse().join("")));
    // 白いお腹
    art(6, 12, [
      "DWyyWWWWyyWD",
      "DWWWWWWWWWWD",
      "DWWWWWWWWWWD",
      "DWWWWWWWWWWD",
      "DWWWWWWWWWsD",
      "DsWWWWWWWssD",
      ".DssWWWWssD."
    ], true);
    // よちよち踏みかえる足
    art(6, lean > 0 ? 18 : 19, [".OO.", "OOOo"]);
    art(14, lean < 0 ? 18 : 19, [".OO.", "oOOO"]);
    // よちよち傾く頭と黄色い胸元
    art(6 + lean, 3, [
      "....DDDD....",
      "..dDDDDDDD..",
      ".dDDDDDDDDD.",
      ".DDWKDDWKDD.",
      ".DDKKOOKKDD.",
      ".DYDDooDDYD.",
      ".OOYDDDDYOO.",
      "DOOYyyyyYOOD",
      "DYYyyyyyyYYD"
    ]);
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_emperor_penguin_8bit;
},
function(){
const ani_stag_beetle_mini_8bit = (() => {
  // コクワガタ　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", M: "#96422a", H: "#5a2a20", T: "#703428", A: "#7e3a2c", a: "#4c2220", h: "#d07850", g: "#ffd4ac", L: "#8a4a3c", O: "#f49440" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    // 三脚歩行の6本脚
    const step = [0, 1, 0, -1][Math.floor(f / 3) % 4];
    [
      [[7, 11], [6, 11], [5, 10], [4, 10], [3, 9]],
      [[7, 13], [6, 13], [5, 13], [4, 14], [3, 14]],
      [[7, 16], [6, 17], [5, 17], [4, 18], [4, 19]]
    ].forEach((leg, i) => {
      for (const side of [1, -1]) {
        const move = (i % 2 === 0) === (side > 0) ? step : -step;
        leg.forEach(([x, y], k) => px(side > 0 ? x : 22 - x, y + (k > 2 ? move : 0), "L"));
      }
    });
    // 短い触角
    const feel = f % 12 < 6 ? 0 : 1;
    px(7, 7, "L");
    px(15, 7, "L");
    px(6 - feel, 7 - feel, "O");
    px(16 + feel, 7 - feel, "O");
    // スリムな背中
    art(8, 12, [
      "AAAKAAA",
      "hAAKAAA",
      "hAAKAAa",
      "hAAKAAa",
      "AAAKAaa",
      "AAAKAaa",
      ".AAKaa.",
      "..AKa.."
    ], true);
    px(9, 13 + (Math.floor(f / 4) % 5), "g");
    art(7, 9, [".ThhTTTT.", "ThTTTTTTT", ".TTTTTTT."], true);
    art(8, 7, [".HhHHH.", "gHHHHHg"], true);
    // カチカチ動く小さなアゴ
    const jaw = [0, 0, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0][f];
    art(6, 3, [
      ["..MM...MM..", ".M.......M.", ".MM.....MM.", "..M.....M.."],
      ["...MM.MM...", "..M.....M..", "..MM...MM..", "..M.....M.."],
      ["....M.M....", "...M...M...", "...MM.MM...", "..M.....M.."]
    ][jaw], true);
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_stag_beetle_mini_8bit;
},
function(){
const ani_seven_spot_ladybug_8bit = (() => {
  // ナナホシテントウ　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", H: "#3c2c52", R: "#f42a22", r: "#ae0a1e", h: "#ff8c6c", W: "#ffffff", M: "#a892bc", L: "#4c3660" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function get(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function px(x, y, c) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字絵を置く。edge は下の絵との境目に暗い線を入れる
  function art(x, y, rows, edge) {
    if (edge) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (get(x + i + a, y + j + b)) px(x + i + a, y + j + b, "K");
          }
        }
      });
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f) {
    const open = f >= 8 && f < 18;
    const bob = f % 6 < 3 ? 0 : 1;
    const step = [0, 1, 0, -1][Math.floor(f / 2) % 4];
    // ちょこちょこ歩く脚
    [
      [[5, 9], [4, 9], [3, 8], [2, 7]],
      [[5, 13], [4, 13], [3, 13], [2, 14]],
      [[6, 17], [5, 18], [4, 18], [3, 19]]
    ].forEach((leg, i) => {
      for (const side of [1, -1]) {
        const move = (i % 2 === 0) === (side > 0) ? step : -step;
        leg.forEach(([x, y], k) => px(side > 0 ? x : 22 - x, y + (k > 1 ? move : 0), "L"));
      }
    });
    // 触角と頭
    px(8, 3, "L");
    px(14, 3, "L");
    px(7 - (f % 12 < 6 ? 0 : 1), 2, "L");
    px(15 + (f % 12 < 6 ? 0 : 1), 2, "L");
    art(7, 4 - bob, ["..HHHHH..", ".HHHHHHH.", "HWWHHHWWH", "HWHHHHHWH"]);
    // 七つ星の背中（下側がわずかに開く）
    [
      "....RRRKRRR....",
      "..RRhhKKKRRRR..",
      ".RhhKKRKRRKKRR.",
      ".RhRKKRKRRKKRr.",
      "RhRRRRRKRRRRRRr",
      "RRRRRRRKRRRRRRr",
      "RKKRRRRKRRRRKKr",
      "RKKRRRRKRRRRKKr",
      "RRRRKKRKRKKRRrr",
      ".RRRKKRKRKKRrr.",
      "..RRRRRKRRRrr..",
      "....rrrKrrr...."
    ].forEach((row, j) => {
      const y = 8 - bob + j;
      if (!open || j < 7) {
        art(4, y, [row], j === 0);
        return;
      }
      art(3, y, [row.slice(0, 7)]);
      art(13, y, [row.slice(8)]);
      art(10, y, ["KMK"]);
    });
  }

  // 外周に濃い輪郭を付けて出力
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = get(x, y) || (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1) ? "K" : "");
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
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
return ani_seven_spot_ladybug_8bit;
}
]);
