window.pixelBatch("9721-8bit",[
function(){
const drink_blue_hawaii_soda_8bit = (() => {
  // 青いクリームソーダ　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", G: "#d4f2ff", g: "#7fb2dc", b: "#1488f4", c: "#4ccaff", d: "#0c52c0", u: "#c4f0ff", W: "#ffffff", w: "#fff6e6", i: "#d8bfd2", r: "#ec2440", R: "#a40c30", h: "#ffb4b4", e: "#3c9a38", s: "#ff4652", Y: "#ffbe18" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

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
  // きらめき（輪郭なし・12コマ）
  function spark(x, y, t, c) {
    if (t < 0 || t >= 12) return;
    const r = [0, 1, 1, 2, 2, 2, 2, 1, 1, 1, 0, 0][t];
    top.push([x, y, c]);
    for (let i = 1; i <= r; i++) top.push([x + i, y, c], [x - i, y, c], [x, y + i, c], [x, y - i, c]);
  }

  function scene(f) {
    const bob = Math.sin(f * Math.PI / 24) > 0.35 ? 1 : 0;
    // しま模様のストロー
    for (let y = 3; y <= 11; y++) {
      const x = 18 - Math.floor((y - 2) / 2), c = y % 2 ? "s" : "W";
      px(x, y, c);
      px(x + 1, y, c);
    }
    // 脚付きグラスと青いソーダ
    art(5, 11, [
      "GGGGGGGGGGGGGG",
      "GccbbbbbbbbbdG",
      "GcbbbbbbbbbbdG",
      "GccbbbbbbbbbdG",
      ".GcbbbbbbbbdG.",
      ".GccbbbbbbddG.",
      "..GcbbbbbddG..",
      "...GGGGGGGg...",
      ".....gGGg.....",
      "...GGGGGGGg..."
    ], true);
    // 昇る炭酸の泡
    for (const [x, off] of [[8, 0], [11, 14], [14, 6], [10, 19], [15, 10]]) {
      const p = (f + off) % 24, y = 16 - Math.floor(p / 4), bx = x + ((p >> 2) & 1);
      const c = get(bx, y);
      if (c === "b" || c === "c" || c === "d") px(bx, y, "u");
    }
    px(7, 13, "W");
    px(7, 14, "u");
    // バニラアイスと垂れるしずく
    art(6, 7 + bob, [
      "...wwwww....",
      "..wWWwwwww..",
      ".wWWwwwwwwi.",
      ".wwwwwwwwii.",
      "wwwwwwwwwiii",
      "wi.wwi.wwi.i"
    ], true);
    const drip = [0, 1, 2, 2, 1, 0][Math.floor(f / 8)];
    for (let j = 0; j < drip; j++) px(9, 13 + bob + j, "w");
    // さくらんぼ
    art(8, 4 + bob, [".rr.", "rhrR", "rrRR", ".RR."], true);
    px(10, 3 + bob, "e");
    px(11, 2 + bob, "e");
    px(12, 2 + bob, "e");
    spark(4, 7, f - 6, "Y");
    spark(19, 16, f - 30, "Y");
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
    for (const [x, y, c] of top) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_blue_hawaii_soda_8bit;
},
function(){
const drink_milk_bottle_white_8bit = (() => {
  // 瓶入り牛乳　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", r: "#ec2c3a", R: "#a81030", h: "#ff9488", a: "#a9dcf6", A: "#68a4d0", W: "#ffffff", w: "#eff1fa", m: "#c8d0e8", B: "#1f62d2", b: "#58a6f8", n: "#14448e", u: "#4cb8f0", Y: "#ffbe18" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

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
  // きらめき（輪郭なし・12コマ）
  function spark(x, y, t, c) {
    if (t < 0 || t >= 12) return;
    const r = [0, 1, 1, 2, 2, 2, 2, 1, 1, 1, 0, 0][t];
    top.push([x, y, c]);
    for (let i = 1; i <= r; i++) top.push([x + i, y, c], [x - i, y, c], [x, y + i, c], [x, y - i, c]);
  }

  function scene(f) {
    const hop = f >= 40 && f < 45 ? 1 : 0;
    // 赤い紙キャップ
    art(8, 3 - hop, ["hhrrrrrR", "rrrrrrRR"]);
    art(9, 5 - hop, ["aWaaaA", "awwwwA"], true);
    // 牛乳の詰まった瓶と青い帯（白いしずく柄）
    art(7, 7 - hop, [
      ".aWwwwwmA.",
      "aWwwwwwwmA",
      "aWwwwwwwmA",
      "aWwwwwwwmA",
      "bbbbbbbbbB",
      "BBBBWBBBBn",
      "BBBWWWBBBn",
      "BBWWWWWBBn",
      "BBBWWWBBBn",
      "nnnnnnnnnn",
      "aWwwwwwwmA",
      "aWwwwwwwmA",
      "aWmmmmmmmA",
      ".AAAAAAAA."
    ]);
    // 斜めに流れる艶
    const sx = 5 + (f % 24);
    for (let y = 7; y <= 19; y++) {
      const x = sx + ((19 - y) >> 2);
      if (x < 9 || x > 14) continue;
      const c = get(x, y - hop);
      if (c === "w" || c === "m") px(x, y - hop, "W");
      else if (c === "B") px(x, y - hop, "b");
    }
    // 瓶面をつたう水滴
    for (const [x, off] of [[9, 4], [14, 20], [11, 36]]) {
      const p = (f + off) % 48;
      if (p >= 36) continue;
      const y = 8 + Math.floor(p / 3.5) - hop;
      px(x, y - 1, "W");
      px(x, y, "u");
    }
    spark(4, 9, f - 4, "Y");
    spark(19, 6, f - 28, "u");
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
    for (const [x, y, c] of top) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_milk_bottle_white_8bit;
},
function(){
const drink_coffee_milk_bottle_8bit = (() => {
  // 瓶入りコーヒー牛乳　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", y: "#ffd12e", Y: "#de9410", h: "#fff29c", a: "#c6e8fa", A: "#7ca8cc", C: "#c4824a", c: "#eab47a", d: "#985a2e", L: "#fff3d6", l: "#e2c48c", n: "#6a3418", u: "#a4e0ff", W: "#ffffff", s: "#ffbe18" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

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
  // きらめき（輪郭なし・12コマ）
  function spark(x, y, t, c) {
    if (t < 0 || t >= 12) return;
    const r = [0, 1, 1, 2, 2, 2, 2, 1, 1, 1, 0, 0][t];
    top.push([x, y, c]);
    for (let i = 1; i <= r; i++) top.push([x + i, y, c], [x - i, y, c], [x, y + i, c], [x, y - i, c]);
  }

  function scene(f) {
    const s = Math.sin(f * Math.PI / 12);
    const dx = s > 0.5 ? 1 : s < -0.5 ? -1 : 0;
    // 揺れる黄色い紙キャップと、傾く液面
    art(8 + dx, 3, ["hhyyyyyY", "yyyyyyYY"]);
    art(9, 5, [dx > 0 ? "aWaacA" : dx < 0 ? "acaaaA" : "aWaaaA", "acCCCA"], true);
    art(7, 7, [".acCCCCdA.", "acCCCCCCdA"]);
    // 胴とコーヒー豆のラベル
    art(7, 9, [
      "acCCCCCCdA",
      "LLLLLLLLLl",
      "LLLnnnLLLl",
      "LLncnnnLLl",
      "LLnncnnLLl",
      "LLnnncnLLl",
      "LLLnnnLLLl",
      "llllllllll",
      "acCCCCCCdA",
      "acCCCCCCdA",
      "acddddddcA",
      ".AAAAAAAA."
    ]);
    // 冷たい水滴
    for (const [x, off] of [[9, 8], [14, 24], [8, 40]]) {
      const p = (f + off) % 48;
      if (p >= 32) continue;
      const y = 9 + Math.floor(p / 3);
      px(x, y - 1, "W");
      px(x, y, "u");
    }
    spark(4, 6, f - 14, "s");
    spark(19, 13, f - 36, "s");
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
    for (const [x, y, c] of top) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_coffee_milk_bottle_8bit;
},
function(){
const drink_calpis_glass_8bit = (() => {
  // 白い乳酸菌ドリンク　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", a: "#a8e0fc", A: "#589fd8", W: "#ffffff", w: "#f3f6fd", m: "#c6d4ee", D: "#1f6fe0", d: "#72bcff", I: "#d8f4ff", i: "#7cc8f2", j: "#48a0d8", u: "#3cb0f0", Y: "#ffbe18" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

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
  // きらめき（輪郭なし・12コマ）
  function spark(x, y, t, c) {
    if (t < 0 || t >= 12) return;
    const r = [0, 1, 1, 2, 2, 2, 2, 1, 1, 1, 0, 0][t];
    top.push([x, y, c]);
    for (let i = 1; i <= r; i++) top.push([x + i, y, c], [x - i, y, c], [x, y + i, c], [x, y - i, c]);
  }

  function scene(f) {
    const s = Math.sin(f * Math.PI / 12);
    art(5, 8, [
      "aaaaaaaaaaaaaa",
      "awwwwwwwwwwwma",
      "aWwwwwwwwwwwma",
      "aWwwwwwwwwwwma",
      "aWwwwwwwwwwwma",
      "aWwwwwwwwwwwma",
      "aWwwwwwwwwwwma",
      ".aWwwwwwwwwma.",
      ".aWwwwwwwwwma.",
      ".aWwwwwwwwwma.",
      ".aWwwwwwwwmma.",
      ".aaaaaaaaaaaa.",
      "..AAAAAAAAAA.."
    ]);
    // 青い水玉
    for (const [x, y] of [[7, 12], [15, 12], [11, 14], [7, 16], [15, 16]]) art(x, y, ["dD", "DD"]);
    // ゆらりと揺れる氷
    const dx = Math.round(Math.sin(f * Math.PI / 24) * 0.8);
    art(6 + dx, 4 + (s > 0.2 ? 1 : 0), [".iiii.", "iWWIIi", "iWIIIi", "iIIIIj", "iIIIIj", ".jjjj."]);
    art(12 - dx, 5 + (s < -0.2 ? 1 : 0), ["jiiii", "jWWIi", "jWIIj", "jIIIj", ".jjj."]);
    art(5, 8, ["AaaaaaaaaaaaaA"]);
    // グラスの水滴
    for (const [x, off] of [[6, 2], [17, 26], [10, 14]]) {
      const p = (f + off) % 48;
      if (p >= 30) continue;
      const y = 11 + Math.floor(p / 4);
      px(x, y - 1, "W");
      px(x, y, "u");
    }
    spark(19, 4, f - 6, "Y");
    spark(4, 6, f - 28, "u");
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
    for (const [x, y, c] of top) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_calpis_glass_8bit;
},
function(){
const drink_canned_soda_red_8bit = (() => {
  // 赤い炭酸缶　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", S: "#edf1f8", s: "#b6c0d6", z: "#747e9e", r: "#e82c38", h: "#ff827a", d: "#ac1030", W: "#ffffff", f: "#a8d8ff", k: "#40283c", Y: "#ffbe18" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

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
  // きらめき（輪郭なし・12コマ）
  function spark(x, y, t, c) {
    if (t < 0 || t >= 12) return;
    const r = [0, 1, 1, 2, 2, 2, 2, 1, 1, 1, 0, 0][t];
    top.push([x, y, c]);
    for (let i = 1; i <= r; i++) top.push([x + i, y, c], [x - i, y, c], [x, y + i, c], [x, y - i, c]);
  }

  function scene(f) {
    art(6, 11, [
      ".zSSSSSSSSz.",
      "zSSkkkkSSSSz",
      "szzzzzzzzzzs",
      "rhrrrrrrrrrd",
      "rhrrrrrrWWWd",
      "rhrrrrWWWWrd",
      "rhWWWWWWrrrd",
      "rhrWWWrrrrdd",
      "szzzzzzzzzzs",
      ".zsSSSSSSsz."
    ]);
    // ぷしゅっと膨らむ泡
    const size = f < 6 ? 2 : f < 11 ? 1 : f < 17 ? 0 : f < 21 ? 1 : 2;
    const [fx, fy, rows] = [
      [9, 11, [".WW.", "fWWf"]],
      [8, 9, ["..WW..", ".WWWW.", "WWWWWf", ".fWWf."]],
      [7, 7, ["..WW.WW.", ".WWWWWWW", "WWWWWWWf", "fWWWWWf.", "..fWWf.."]]
    ][size];
    art(fx, fy, rows, true);
    // 開いたプルタブ
    art(14, 9, [".SS.", "S..s", ".ss."], true);
    // 弾け飛ぶしぶき
    for (const [vx, vy, off] of [[-0.7, -1.05, 4], [0.65, -1.15, 12], [-0.25, -1.35, 20]]) {
      const t = (f + off) % 24;
      if (t < 3 || t > 10) continue;
      art(Math.round(10 + vx * t), Math.round(9 + vy * t + 0.09 * t * t), ["WW", "Wf"]);
    }
    spark(4, 16, f - 8, "Y");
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
    for (const [x, y, c] of top) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_canned_soda_red_8bit;
},
function(){
const ani_shiba_puppy_8bit = (() => {
  // 豆柴の子犬　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", F: "#ee9030", f: "#c2601a", c: "#fff1d2", n: "#e2c49a", P: "#ff9a86", W: "#ffffff", T: "#ff6486" };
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
    const q = f % 12;
    const bob = q % 6 < 3 ? 0 : 1;
    const wag = [0, 1, 1, 0, 0, -1, -1, 0][f % 8];
    // くるんと巻いた尻尾
    art(14 + wag, 12, ["..FFF.", ".FFcFF", "FFcKcF", "FFcFcF", "FFFccF", ".fFFf."]);
    art(4, 14, [
      ".FFcccccFF.",
      "FFFcccccFFF",
      "FFFcccccFFF",
      "FFFcccccFFF",
      "fFFFcccFFFf"
    ], true);
    // 元気な足踏み
    art(5, q > 0 && q < 6 ? 18 : 19, ["ccc", "ncn"], true);
    art(11, q > 6 ? 18 : 19, ["ccc", "ncn"], true);
    art(2, 3 - bob, [
      "..F.........F..",
      ".FFF.......FFF.",
      ".FPPF.....FPPF.",
      ".FPPFFFFFFFPPF.",
      "FFFFFFFFFFFFFFF",
      "FFFccFFFFFccFFF",
      "FFFFFFFFFFFFFFF",
      "FFWKFFFFFFFWKFF",
      "fFKKFcccccFKKFf",
      "ccccccKKKcccccc",
      "cPPccccKccccPPc",
      ".cccccKTKccccc.",
      "..ccccccccccc.."
    ], true);
    if (f >= 30 && f < 33) for (const x of [4, 5, 13, 14]) px(x, 10 - bob, "F");
    if (f % 24 >= 14) px(9, 14 - bob, "c");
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
return ani_shiba_puppy_8bit;
},
function(){
const ani_calico_kitten_8bit = (() => {
  // 子三毛猫　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", s: "#d6cee8", O: "#f3922a", o: "#c66618", B: "#4a3a58", P: "#ff8ca2", H: "#8fd0ff" };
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
    // ぴょこぴょこ揺れる尻尾
    const d = Math.round(Math.sin(f * Math.PI / 8) * 1.2);
    for (let y = 17; y >= 11; y--) {
      const x = 18 + (y < 15 ? Math.round(d * (15 - y) / 4) : 0), c = y < 14 ? "B" : "O";
      px(x, y, c);
      if (y > 11) px(x + 1, y, c === "O" ? "o" : "B");
    }
    art(14, 18, ["OOOOO", "oooo."]);
    art(5, 14, [
      ".WWWWWWWOO.",
      "WWWWWWWOOOO",
      "BWWWWWWOOOO",
      "BBWWWWWWOOW",
      "BBWWsWsWWWW",
      "sWWWWsWWWWs",
      ".WWs...sWW."
    ], true);
    art(3, 3, [
      ".O...........B.",
      ".OO.........BB.",
      ".OPO.......BPB.",
      ".OPOOWWWWWBBPB.",
      "OOOOOWWWWWBBBBB",
      "OOOOWWWWWWWBBBB",
      "OOOWWWWWWWWWBBB",
      "OWHKKWWWWWHKKWB",
      "OWKKKWWWWWKKKWB",
      "WWKKKWWPWWKKKWW",
      "WPPWWWKWKWWWPPW",
      ".WWWWWWWWWWWWW.",
      "..sWWWWWWWWWs.."
    ], true);
    if (f >= 36 && f < 39) {
      for (const x of [5, 6, 7, 13, 14, 15]) {
        px(x, 10, "W");
        px(x, 11, "W");
      }
    }
    // ちょこんと上げた前足
    const up = [0, 0, 1, 1, 1, 0][Math.floor(f / 2) % 6];
    art(2, 14 - up, [".WW.", "WPPW", "WWWW", ".sW."], true);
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
return ani_calico_kitten_8bit;
},
function(){
const ani_persian_cat_8bit = (() => {
  // ペルシャ猫　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", w: "#eeeaf9", s: "#cdc3e6", d: "#a596c8", E: "#2378e4", e: "#8cd6ff", P: "#ff8caa" };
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
    // ふさふさの長い尻尾
    const sway = Math.sin(f * Math.PI / 24);
    for (let i = 0; i < 7; i++) {
      const x = 16 + Math.min(i, 3) * 0.4 + sway * i / 5;
      disc(x, 18 - i * 1.6, i > 2 ? 2.2 : 1.8, 1.8, i % 3 === 2 ? "s" : "w");
    }
    art(3, 14, [
      ".sWWWWWWWWWs.",
      "sWWWWWWWWWWWs",
      "WWWWwWWWwWWWW",
      "wWWWWWWWWWWWw",
      "swwWWsWsWWwws",
      ".ss.WW.WW.ss."
    ], true);
    art(2, 4, [
      ".s...........s.",
      ".Ws.........sW.",
      ".WPWW.....WWPW.",
      ".WPWWWWWWWWWPW.",
      "WWWWWWWWWWWWWWW",
      "WWKKKWWWWWKKKWW",
      "WWeKEWWWWWeKEWW",
      "wWEKEWsPsWEKEWw",
      "swWWWWWKWWWWWws",
      ".swWWWKWKWWWws.",
      "swwWWWWWWWWWwws",
      ".s.ww.www.ww.s."
    ], true);
    // 気品のあるゆっくりまばたき
    const b = f >= 30 && f < 38 ? (f < 32 || f >= 36 ? 1 : 2) : 0;
    if (b) {
      for (const x of [4, 5, 6, 12, 13, 14]) {
        px(x, 9, "W");
        px(x, 10, b === 1 ? "K" : "W");
        if (b === 2) px(x, 11, "K");
      }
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
return ani_persian_cat_8bit;
},
function(){
const ani_border_collie_8bit = (() => {
  // ボーダーコリー　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", B: "#43396a", b: "#6c609c", W: "#ffffff", s: "#d4ceea", A: "#f0a434", P: "#ff8fa4", T: "#ff6486" };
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
    const hop = [0, 0, 1, 1, 1, 0][f % 12] || 0;
    const wag = [0, 1, 1, 0, 0, -1, -1, 0][f % 8];
    // 軽快に振る尻尾
    [[15, 18, 0], [16, 17, 0], [17, 16, 0.5], [18, 14, 1], [18, 12, 1.5]].forEach(([x, y, k], i) => {
      disc(x + Math.round(wag * k * 0.7), y - hop, 1.6, 1.6, i > 2 ? "W" : "B");
    });
    art(4, 14 - hop, [
      "BBWWWWWWWBB",
      "BBbWWWWWbBB",
      "BBBWWWWWBBB",
      "BBBWWsWWBBB",
      ".BBWWsWWBB."
    ], true);
    art(5, 19 - hop, ["WWW", "sWs"], true);
    art(11, 19 - hop, ["WWW", "sWs"], true);
    art(2, 3 - hop, [
      ".B...........B.",
      ".BB.........BB.",
      ".BPBb.....bBPB.",
      ".BPBBBBWBBBBPB.",
      "BBBBBBWWWBBBBBB",
      "BbBBBBWWWBBBBbB",
      "BBAWKBWWWBWKABB",
      "BBAKKBWWWBKKABB",
      "BBBBWWWWWWWBBBB",
      ".BWWWWKKKWWWWB.",
      ".WWWWWWKWWWWWW.",
      "..WWWWKTKWWWW..",
      "...sWWWWWWWs..."
    ], true);
    if (f === 16 || f === 17) for (const x of [4, 5, 6, 12, 13, 14]) px(x, 9 - hop, "B");
    if (f >= 18) px(9, 14 - hop, "W");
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
return ani_border_collie_8bit;
},
function(){
const ani_french_poodle_8bit = (() => {
  // 白いプードル　12fps・24コマ
  const S = 24, N = 24;
  const PAL = { K: "#251728", W: "#ffffff", s: "#d9d1f0", d: "#aa9ad2", q: "#f8c8d4", r: "#f02a46", R: "#a80c30", P: "#ff94ae" };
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
    const q = f % 12;
    const bob = q % 6 >= 2 && q % 6 < 5 ? 1 : 0;
    const la = q >= 1 && q < 6 ? 1 : 0, lb = q >= 7 ? 1 : 0;
    const wag = [0, 1, 1, 0, 0, -1, -1, 0][f % 8];
    // ぷりぷり揺れるポンポン尻尾
    px(15, 12 - bob, "q");
    px(16, 11 - bob, "q");
    disc(17 + wag, 8 - bob, 2.3, 2.3, "W");
    px(17 + wag, 9 - bob, "s");
    px(18 + wag, 8 - bob, "s");
    // 前後2組の細い脚と足先のポンポン
    for (const [x, up, far] of [[8, la, lb], [15, lb, la]]) {
      for (let y = 16; y <= 18; y++) {
        px(x, y - up, "q");
        px(x + 1, y - far, "d");
      }
      art(x + 1, 19 - far, ["dd", "dd"]);
      art(x - 1, 19 - up, ["WWW", "sWs"]);
    }
    art(7, 11 - bob, [
      ".WWWWW.....",
      "WWWWWWWWW..",
      "WsWWWWsWWW.",
      "WWWsWWWWWs.",
      "sWWWWWWWWs.",
      ".ss....ss.."
    ], true);
    // 長い鼻先の横顔と赤いリボン
    art(2, 3 - bob, [
      ".....WWW...",
      "....WWWWW..",
      "....sWWWs..",
      "....rrRrr..",
      "...WWWWW...",
      "...WKWWW...",
      "KWWWKWWW...",
      "KWWWWWWW...",
      ".ssPWWWW...",
      "....WWW...."
    ], true);
    // 垂れたポンポン耳
    art(8, 7 - bob + (q % 6 >= 4 ? 1 : 0), [".ss.", "ssss", "ssds", "sdss", ".dd."], true);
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
return ani_french_poodle_8bit;
}
]);
