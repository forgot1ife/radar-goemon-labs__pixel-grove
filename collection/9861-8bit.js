window.pixelBatch("9861-8bit",[
function(){
const terr_stone_ruins_8bit = (() => {
  // 古代の石柱遺跡　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 折れた白い石柱二本と石畳
    art(3, 3, [
      "...W..............",
      ".W.WM.............",
      ".WMWMD............",
      ".WMWMD............",
      ".WMWMD......W.....",
      ".dddDd......WW..W.",
      ".WMWMD......WMWMD.",
      ".WMWMD......WMWMD.",
      ".WMWMD......WMWMD.",
      ".WMWMD......WMWMD.",
      ".WMWMD......WMWMD.",
      ".WMWMD......dddDd.",
      ".WMWMD......WMWMD.",
      ".WMWMD..WM..WMWMD.",
      "WWWWMMD.MD.WWWWMMD",
      "GGPPPPPGGPPPPPPGGG",
      "PGPsPPPPPsPPPPsPGP",
      "QGQQQQqQQQQQqQQQGQ",
      ".qqqqqqqqqqqqqqqq."
    ], { W: "#fffaf0", M: "#c9c4d6", D: "#8a84a6", d: "#a29db8", P: "#b0abbd", s: "#6b6682", Q: "#716b8a", q: "#4f4a66", G: "#68ac3a" });
    // 絡まる蔦
    for (const [x, y] of [[4, 16], [5, 15], [6, 14], [7, 13], [7, 12], [6, 11], [5, 10], [4, 9], [4, 8], [5, 7]]) px(x, y, "#2f6b2c");
    for (const [x, y] of [[15, 16], [15, 15], [16, 14], [17, 13], [18, 13], [19, 12]]) px(x, y, "#2f6b2c");
    // 風に揺れる葉
    for (const [x, y, ph] of [[8, 12, 0], [4, 10, 0.3], [6, 6, 0.6], [4, 15, 0.8], [18, 11, 0.2], [14, 13, 0.5]]) {
      const s = Math.round(wave(t, 24, ph));
      px(x + s, y, "#c6f05c"); px(x + s + 1, y, "#8fd046"); px(x, y + 1, "#55a032");
    }
    // 漂う光の粒
    for (const [x, y, ph] of [[11, 13, 0], [12, 10, 16], [11, 9, 32]]) {
      const a = (t + ph) % 48;
      if (a < 3 || a > 44) continue;
      const yy = y - Math.floor(a / 9), xx = x + Math.round(wave(a, 24));
      dot(xx, yy, "#f29b16");
      if (a > 14 && a < 32) {
        dot(xx - 1, yy, "#ffd548"); dot(xx + 1, yy, "#ffd548");
        dot(xx, yy - 1, "#ffd548"); dot(xx, yy + 1, "#ffd548");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return terr_stone_ruins_8bit;
},
function(){
const terr_bamboo_path_8bit = (() => {
  // 竹林の小道　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 奥へ続く土の道と飛び石
    art(3, 12, [
      ".......gppg.......",
      "......ggSSgg......",
      ".....GgppppgG.....",
      "....GgppSSppgG....",
      "...GGgppssppgGG...",
      "..GGgppppppppgGG..",
      ".GGGgppSSSSppgGGG.",
      "GGggppSSSSSSppggGG",
      ".eeeeepsssspeeeee."
    ], { G: "#58a83a", g: "#3c8232", p: "#dcb874", S: "#f4f0e4", s: "#9d98ac", e: "#7a4a2a" });
    // 左右の青竹（節つき）
    for (const [x, top, bottom, off] of [[3, 4, 17, 1], [6, 2, 15, 3], [16, 2, 15, 0], [19, 4, 17, 2]]) {
      for (let y = top; y <= bottom; y++) {
        const node = (y + off) % 5;
        px(x, y, node === 0 ? "#1f5c30" : node === 1 ? "#e4fa8c" : "#8cd844");
        px(x + 1, y, node === 0 ? "#163f28" : node === 1 ? "#8cd844" : "#3c9436");
      }
    }
    // さらさら揺れる笹の葉
    for (const [x, y, d, ph] of [[7, 3, 1, 0], [16, 4, -1, 0.3], [7, 8, 1, 0.55], [16, 10, -1, 0.8], [4, 6, 1, 0.15], [19, 7, -1, 0.65]]) {
      const s = Math.round(wave(t, 24, ph));
      px(x + d, y, "#4fae36"); px(x + d, y + 1, "#2a7030");
      px(x + 2 * d, y + (s > 0 ? 1 : 0), "#a6e84e");
      px(x + 3 * d, y + s, "#d6f870");
    }
    // 木漏れ日
    for (const [x, y, ph] of [[11, 5, 0], [12, 9, 0.38], [10, 12, 0.7]]) {
      const v = wave(t, 48, ph);
      if (v < 0) continue;
      dot(x, y, "#f7a818");
      if (v > 0.65) {
        dot(x - 1, y, "#ffd84a"); dot(x + 1, y, "#ffd84a");
        dot(x, y - 1, "#ffd84a"); dot(x, y + 1, "#ffd84a");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return terr_bamboo_path_8bit;
},
function(){
const terr_cherry_riverbank_8bit = (() => {
  // 桜の木の川岸　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 両岸の草地と土手
    for (let y = 12; y <= 20; y++) {
      const cut = y === 20 ? 1 : y === 12 ? 1 : 0;
      for (let x = 3 + cut; x <= 20 - cut; x++) {
        px(x, y, y >= 19 ? "#8a5230" : y === 12 ? "#a4e456" : (x * 5 + y * 3) % 11 === 0 ? "#3f8c32" : "#66bc3e");
      }
    }
    // 手前へ流れる川
    const flow = Math.floor(t / 4);
    for (let y = 11; y <= 20; y++) {
      const xl = Math.round(10.6 - (y - 11) * 0.4), xr = 23 - xl;
      px(xl - 1, y, "#b98a50"); px(xr + 1, y, "#b98a50");
      for (let x = xl; x <= xr; x++) {
        const r = (y - flow + 40 + (x > 11 ? 2 : 0)) % 4;
        px(x, y, r === 0 && x !== xl && x !== xr ? "#9ce4ff" : x === xl || x === xr ? "#1c66c0" : "#329ae8");
      }
    }
    // 幹
    for (const x of [6, 16]) { rect(x, 9, 1, 5, "#a05c34"); rect(x + 1, 9, 1, 5, "#6a3420"); }
    px(5, 9, "#a05c34"); px(8, 10, "#6a3420"); px(15, 10, "#a05c34"); px(18, 9, "#6a3420");
    // 満開の桜
    const sakura = { L: "#ffdcec", P: "#ff9ec6", D: "#dc5c98", W: "#ffffff" };
    art(3, 2, ["..LLL...", ".LLPPP..", "LLWPPPP.", "LPPPPWPP", "PPPPPPPD", "PWPPDPDD", ".PPDPDD.", "..DD.D.."], sakura);
    art(13, 2, ["...LLL..", ".LLLPPP.", ".LWPPPPP", "LPPPPPWP", "LPPWPPPD", "PPPPPDDD", ".DPPDPD.", "..D.DD.."], sakura);
    // 花の輝き
    for (const [x, y, ph] of [[5, 6, 0], [17, 4, 0.4], [9, 5, 0.7], [15, 7, 0.2]]) {
      if (wave(t, 24, ph) > 0.6) px(x, y, "#ffffff");
    }
    // 川面を流れる花びら
    for (const [ph, side] of [[0, -0.8], [2.2, 0.9], [4.1, 0.1], [6, -0.5], [8, 0.6]]) {
      const a = (t * 10 / 48 + ph) % 10;
      const y = 11 + Math.floor(a), x = Math.round(11.5 + side * (0.6 + a * 0.3));
      px(x, y, "#ffc4de");
      if (a > 3) px(x + (side > 0 ? -1 : 1), y, "#ffffff");
    }
    // 舞い落ちる花びら
    for (const [x, ph] of [[11, 0], [12, 24]]) {
      const a = (t + ph) % 48;
      dot(x + Math.round(wave(a, 24)), 2 + Math.floor(a / 6), a % 12 < 6 ? "#ff7fb4" : "#f0559a");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return terr_cherry_riverbank_8bit;
},
function(){
const terr_camp_clearing_8bit = (() => {
  // 焚き火の野営地　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 丸い草地と土
    for (let y = 12; y <= 20; y++) {
      const hw = y === 12 || y === 20 ? 6 : y === 13 || y === 19 ? 8 : 9;
      for (let x = 12 - hw; x <= 11 + hw; x++) {
        const dirt = (x - 11.5) * (x - 11.5) / 30 + (y - 16) * (y - 16) / 9 <= 1;
        px(x, y, y >= 19 ? "#37702c" : dirt ? "#b08450" : y === 12 ? "#96d852" : (x * 3 + y * 7) % 13 === 0 ? "#96d852" : "#62ae3a");
      }
    }
    // 奥の木
    const pine = { G: "#3c9a48", g: "#1f6438", b: "#7a4426" };
    const tree = ["..G..", "..G..", ".GGg.", ".GGg.", "GGGgg", ".GGg.", "GGGgg", "GGggg", "..b.."];
    art(3, 3, tree, pine);
    art(16, 3, tree, pine);
    // 丸太の椅子
    const log = { E: "#fbe0a8", e: "#c08448", B: "#c07a3c", b: "#7a4222" };
    rect(3, 12, 5, 1, K); rect(3, 16, 5, 1, K); rect(8, 13, 1, 3, K);
    rect(16, 12, 5, 1, K); rect(16, 16, 5, 1, K); rect(15, 13, 1, 3, K);
    art(3, 13, ["eeBBB", "eEeBb", "eebbb"], log);
    art(16, 13, ["BBBee", "bBeEe", "bbbee"], log);
    // 石の囲いと薪
    rect(8, 15, 8, 2, "#6e3a1e"); rect(9, 15, 2, 1, "#a8622c"); rect(13, 15, 2, 1, "#a8622c");
    rect(7, 17, 10, 3, K);
    for (const [x, y] of [[5, 16], [8, 17], [11, 17], [14, 17], [17, 16]]) {
      px(x, y, "#f0ecf8"); px(x + 1, y, "#b4aec4");
      px(x, y + 1, "#9690ac"); px(x + 1, y + 1, "#6a648a");
    }
    // 揺れる炎
    const flames = [
      ["...R...", "...R...", "..RR...", "..ROR..", ".ROOR.R", ".ROYORR", "RROYYOR", "ROYWYOR", "ROYWWOR", ".OYWYO."],
      ["....R..", "...RR..", "...OR..", "R.ROR..", "R.ROOR.", "RROYOR.", "ROOYYOR", "ROYWYOR", "ROYWWOR", ".OYWYO."],
      ["..R....", "..RR...", "...OR..", "..ROR.R", ".ROOORR", ".ROYOOR", "ROYYOOR", "ROYWYOR", "ROWWYOR", ".OYWYO."],
      ["...R...", "..RR.R.", "..ROR..", ".RROR..", ".ROYRR.", "RROYOR.", "ROYYYOR", "ROYWYOR", "ROYWWOR", ".OYWYO."]
    ];
    art(8, 6, flames[Math.floor(t / 3) % 4], { R: "#e23826", O: "#ff8a14", Y: "#ffd630", W: "#fff8c8" });
    // 昇る火の粉
    for (const [x, ph] of [[9, 0], [13, 7], [11, 13], [12, 19]]) {
      const a = (t + ph) % 24;
      if (a > 20) continue;
      dot(x + Math.round(wave(a, 12)), 7 - Math.floor(a / 4.5), a < 10 ? "#ffb418" : "#f0561c");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return terr_camp_clearing_8bit;
},
function(){
const bg_blue_ocean_day_8bit = (() => {
  // 晴れた青い海　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 角を丸めた額縁（背景シーン用）
  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return Math.min(x - 3, 20 - x) + Math.min(y - 3, 20 - y) > 1;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  function card(color) {
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) if (inside(x, y)) px(x, y, color(x, y));
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 夏空と水平線の海
    card((x, y) => y < 5 ? "#1c6cd6" : y < 8 ? "#3896ee" : y < 11 ? "#86d2ff" : y < 12 ? "#0a4a96" : y < 15 ? "#1068c0" : y < 18 ? "#188cd4" : "#2abad4");
    // 太陽
    art(15, 4, [".YY.", "YWWY", "YWWY", ".YY."], { Y: "#ffd428", W: "#fffbd0" }, put);
    if (wave(t, 24) > 0) { put(14, 5, "#ffe880"); put(19, 6, "#ffe880"); }
    else { put(14, 6, "#ffe880"); put(19, 5, "#ffe880"); }
    // ゆったり浮かぶ雲
    const dx = Math.round(wave(t, 48) * 1.6);
    art(5 + dx, 6, ["..WW....", ".WWWWW..", "WWWWWWW.", ".sssssss"], { W: "#ffffff", s: "#c4e2ff" }, put);
    // 流れる波
    const m = Math.floor(t / 4);
    for (const [y, c] of [[13, "#3ca0e8"], [16, "#5cc6f4"], [19, "#a4f2ee"]]) {
      for (let x = 3; x <= 20; x++) if ((x + m + y) % 6 < 2) put(x, y, c);
    }
    // ヨット
    const bob = wave(t, 24) > 0.4 ? 1 : 0;
    art(11, 11 + bob, ["..W..", ".WWc.", "WWWcc", "..m..", "RRRRR", ".rrr."], { W: "#ffffff", c: "#ffe4b0", m: "#5a2c20", R: "#ee4438", r: "#a81e30" }, put);
    // 白い光のきらめき
    for (const [x, y, ph] of [[6, 14, 0], [9, 17, 0.3], [18, 17, 0.6], [5, 18, 0.8], [18, 13, 0.45], [8, 12, 0.15]]) {
      const v = wave(t, 16, ph);
      if (v > 0.2) put(x, y, "#ffffff");
      if (v > 0.85) { put(x - 1, y, "#d8fbff"); put(x + 1, y, "#d8fbff"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return bg_blue_ocean_day_8bit;
},
function(){
const bg_sunset_hill_8bit = (() => {
  // 夕焼けの丘と木　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 角を丸めた額縁（背景シーン用）
  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return Math.min(x - 3, 20 - x) + Math.min(y - 3, 20 - y) > 1;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  function card(color) {
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) if (inside(x, y)) px(x, y, color(x, y));
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 黄金から深い橙の夕空
    card((x, y) => y < 4 ? "#86327a" : y < 6 ? "#c4446e" : y < 8 ? "#e04c50" : y < 10 ? "#ff6e2c" : y < 13 ? "#ff981e" : "#ffc436");
    // 沈む太陽
    for (let y = 10; y <= 18; y++) for (let x = 13; x <= 20; x++) {
      const d = (x - 17) * (x - 17) + (y - 15) * (y - 15);
      if (d <= 11) put(x, y, d <= 4 ? "#fffbd8" : "#ffea5c");
    }
    // ゆっくり流れる雲
    const dx = Math.round(wave(t, 48) * 2);
    for (let i = 0; i < 5; i++) put(15 + dx + i, 7, "#ffc07a");
    for (let i = 0; i < 4; i++) put(14 + dx + i, 8, "#e85a5c");
    for (let i = 0; i < 4; i++) put(3 - dx + i, 12, "#ffd060");
    // 鳥
    const up = wave(t, 16) > 0 ? 1 : 0;
    put(17, 5, "#2a0e28"); put(16, 5 - up, "#2a0e28"); put(18, 5 - up, "#2a0e28");
    // なだらかな丘
    for (let x = 3; x <= 20; x++) {
      const top = Math.round(15 + (x - 8) * (x - 8) / 34);
      for (let y = top; y <= 20; y++) put(x, y, y === top ? "#8c3048" : "#3a1634");
    }
    // 一本の大きな木
    rect(9, 10, 2, 6, "#2a0c26");
    put(8, 15, "#2a0c26"); put(11, 15, "#2a0c26"); put(8, 11, "#2a0c26"); put(11, 12, "#2a0c26");
    art(5, 4, [
      "...DDr...",
      ".DDDDDDr.",
      "DDDDDDDDr",
      "DDrDDDDDr",
      "DDDDDrDDr",
      ".DDDDDDr.",
      "..Dr..D.."
    ], { D: "#2a0c26", r: "#a8344a" }, put);
    // 夕風に揺れる枝葉
    for (const [x, y, ph] of [[5, 6, 0], [5, 9, 0.2], [13, 8, 0.5], [10, 4, 0.7], [7, 4, 0.35]]) {
      put(x + Math.round(wave(t, 24, ph)), y, "#2a0c26");
    }
    // 舞う葉
    for (const ph of [0, 24]) {
      const a = (t + ph) % 48;
      put(13 + Math.floor(a / 7), 10 + Math.floor(a / 9) + Math.round(wave(a, 16)), "#5a1a30");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return bg_sunset_hill_8bit;
},
function(){
const bg_bright_full_moon_8bit = (() => {
  // 輝く満月の夜　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 角を丸めた額縁（背景シーン用）
  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return Math.min(x - 3, 20 - x) + Math.min(y - 3, 20 - y) > 1;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  function card(color) {
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) if (inside(x, y)) px(x, y, color(x, y));
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 深い紺の夜空と満月
    card((x, y) => {
      const d = Math.hypot(x - 11.5, y - 10);
      if (d <= 5.3) {
        if ((x - 10) * (x - 10) + (y - 8) * (y - 8) <= 5) return "#fff49a";
        return d > 4 && x + y > 23 ? "#f2aa20" : "#ffd33c";
      }
      if (d <= 6.6) return "#3e4a9e";
      return y < 7 ? "#10154a" : y < 13 ? "#1a2264" : "#27327c";
    });
    for (const [x, y] of [[13, 8], [14, 8], [14, 9], [9, 11], [12, 12], [13, 12], [11, 9]]) put(x, y, "#eca422");
    // 瞬く星
    for (const [x, y, ph] of [[5, 5, 0], [18, 5, 0.3], [4, 12, 0.6], [19, 13, 0.15], [5, 16, 0.8], [17, 16, 0.45]]) {
      const v = wave(t, 24, ph);
      put(x, y, v > -0.3 ? "#ffffff" : "#7c88cc");
      if (v > 0.75) { put(x - 1, y, "#aab8ff"); put(x + 1, y, "#aab8ff"); put(x, y - 1, "#aab8ff"); put(x, y + 1, "#aab8ff"); }
    }
    // 月の前をゆっくり流れる薄雲
    const m = Math.floor(t / 2);
    const cloud = ["...cccc...", ".cccccccc.", "..ssssss.."];
    const tone = { c: "#a4a6d8", s: "#6c6eac" };
    art((38 - m) % 24 - 6, 11, cloud, tone, put);
    art((26 - m) % 24 - 6, 5, ["..cccc..", "ssssss.."], tone, put);
    // 遠くの森影
    [17, 16, 17, 18, 17, 16, 18, 19, 19, 18, 19, 18, 17, 18, 16, 15, 17, 18].forEach((top, i) => {
      for (let y = top; y <= 20; y++) put(3 + i, y, "#0a0d2a");
    });
    if (wave(t, 48) > -0.5) put(7, 19, "#ffc040");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return bg_bright_full_moon_8bit;
},
function(){
const bg_rainy_forest_8bit = (() => {
  // 雨の降る緑の森　12fps・24コマ
  const S = 24, L = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 角を丸めた額縁（背景シーン用）
  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return Math.min(x - 3, 20 - x) + Math.min(y - 3, 20 - y) > 1;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  function card(color) {
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) if (inside(x, y)) px(x, y, color(x, y));
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // しっとり濡れた森
    card((x, y) => y < 9 ? "#2c5c60" : y < 15 ? "#26504c" : "#1e4238");
    // 奥の木々
    for (const [cx, top] of [[10, 6], [14, 8]]) {
      for (let y = top; y <= 16; y++) {
        const hw = Math.min(3, Math.floor((y - top) / 2));
        for (let x = cx - hw; x <= cx + hw; x++) put(x, y, x <= cx ? "#3a7264" : "#316258");
      }
    }
    // 手前の幹
    for (const x of [5, 17]) {
      rect(x, 8, 1, 10, "#6a4630"); rect(x + 1, 8, 1, 10, "#42281e");
    }
    // 揺れる葉
    const s = Math.round(wave(t, 24)), s2 = Math.round(wave(t, 24, 0.3));
    const leaf = { L: "#8cdc54", M: "#44a446", D: "#1f6a34" };
    art(2 + s, 3, [".LLMM..", "LLMMMM.", "LMMMMMD", "MMMMMDD", ".MDMDD.", "..D.D.."], leaf, put);
    art(15 + s2, 4, ["..LLM..", ".LMMMM.", "LMMMMMD", "MMMMMDD", ".MDMDD.", "..D.D.."], leaf, put);
    // 下草と水たまり
    for (let x = 3; x <= 20; x++) {
      const top = [16, 17, 17, 18, 17, 18][x % 6];
      for (let y = top; y <= 20; y++) put(x, y, y === top ? "#58b044" : "#2e6e34");
    }
    for (let x = 8; x <= 15; x++) { put(x, 19, "#76b4cc"); if (x > 8 && x < 15) { put(x, 18, "#5896b4"); put(x, 20, "#5896b4"); } }
    // 波紋
    const r = Math.floor(t / 3) % 4;
    put(11 - r, 19, "#e6faff"); put(12 + r, 19, "#e6faff");
    // 斜めに降り注ぐ白い雨
    [[8, 0], [12, 9], [16, 4], [20, 13], [24, 7], [10, 14], [14, 16], [18, 11], [22, 2], [7, 10], [11, 5], [15, 12]].forEach(([x0, o]) => {
      const a = (o + Math.floor(t * 3 / 2)) % 18;
      const x = x0 - Math.floor(a / 2), y = 4 + a;
      put(x, y, "#ffffff"); put(x + 1, y - 1, "#e0f4ff"); put(x + 1, y - 2, "#acd6e8"); put(x + 2, y - 3, "#78acc2");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return bg_rainy_forest_8bit;
},
function(){
const bg_spring_flowers_8bit = (() => {
  // 春の花畑と青空　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 角を丸めた額縁（背景シーン用）
  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return Math.min(x - 3, 20 - x) + Math.min(y - 3, 20 - y) > 1;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  function card(color) {
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) if (inside(x, y)) px(x, y, color(x, y));
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 青い空と野原
    card((x, y) => y < 6 ? "#3e9cf0" : y < 9 ? "#6ac0fa" : y < 12 ? "#b6e8ff" : "#4cac3c");
    // 白い雲
    const dx = Math.round(wave(t, 48) * 1.5);
    art(4 + dx, 4, ["..WW...", ".WWWWW.", "WWWWWWW", ".sssss."], { W: "#ffffff", s: "#c6e6ff" }, put);
    // 遠くの丘
    for (let x = 3; x <= 20; x++) {
      const top = Math.round(Math.min(10 + (x - 6) * (x - 6) / 12, 9 + (x - 17) * (x - 17) / 14));
      for (let y = Math.max(9, top); y <= 11; y++) put(x, y, y === top ? "#a8e060" : "#7cc84c");
    }
    // 奥のチューリップ
    const tones = [["#e8243c", "#ff8078", "#a8102c"], ["#ffc414", "#fff488", "#d07c08"], ["#ff68a8", "#ffc4e0", "#c83478"]];
    [4, 8, 11, 15, 19].forEach((x, i) => {
      const s = Math.round(wave(t, 24, -i * 0.18) * 0.8);
      const [c, l] = tones[(i + 2) % 3];
      put(x + s, 11, l); put(x + s, 12, c);
    });
    // 手前の大きなチューリップ（春風で波打つ）
    [4, 10, 16].forEach((x, i) => {
      const s = Math.round(wave(t, 24, -i * 0.22));
      const y = i === 1 ? 12 : 13;
      const [c, l, d] = tones[i];
      const rows = ["l..c", "llcc", "lccd", ".cd."];
      rows.forEach((row, j) => {
        for (let k = 0; k < 4; k++) {
          if (row[k] === ".") continue;
          for (const [ax, ay] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x + s + k + ax, y + j + ay, "#1c5c28");
        }
      });
      art(x + s, y, rows, { c, l, d }, put);
      for (let k = y + 4; k <= 20; k++) {
        const q = k < y + 6 ? s : 0;
        put(x + 1 + q, k, "#1c6828"); put(x + 2 + q, k, "#2c8c34");
      }
      put(x, 19, "#a0e458"); put(x - 1, 18, "#a0e458"); put(x + 3, 18, "#a0e458"); put(x + 4, 17, "#a0e458");
    });
    // ひらひら舞う蝶
    const bx = 14 + Math.round(wave(t, 48) * 2), by = 6 + Math.round(wave(t, 24));
    const wing = t % 8 < 4 ? ["oo.oo", "oyoyo", ".o.o."] : [".o.o.", ".oyo.", "....."];
    wing.forEach((row, j) => {
      for (let i = 0; i < 5; i++) if (row[i] !== ".") put(bx - 2 + i, by - 1 + j, row[i] === "o" ? "#ff8a10" : "#ffe45c");
    });
    put(bx, by, "#3a2233"); put(bx, by + 1, "#3a2233");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return bg_spring_flowers_8bit;
},
function(){
const bg_japanese_shrine_8bit = (() => {
  // 夕暮れの神社参道　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 角を丸めた額縁（背景シーン用）
  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return Math.min(x - 3, 20 - x) + Math.min(y - 3, 20 - y) > 1;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  function card(color) {
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) if (inside(x, y)) px(x, y, color(x, y));
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 夕暮れの空
    card((x, y) => y < 6 ? "#3a2a70" : y < 9 ? "#6c3a86" : y < 11 ? "#bc5088" : y < 15 ? "#f48c60" : "#3c3456");
    // 奥へ延びる石畳
    for (let y = 14; y <= 20; y++) {
      const hw = Math.round(1 + (y - 14) * 0.5);
      for (let x = 12 - hw; x <= 11 + hw; x++) {
        put(x, y, y % 2 === 0 && (x + y / 2) % 3 === 0 ? "#766e8c" : y % 2 ? "#b6acc0" : "#9a90a8");
      }
    }
    // 両脇の木立
    const s = Math.round(wave(t, 24)), s2 = Math.round(wave(t, 24, 0.4));
    const wood = { D: "#1a3038", G: "#2e5c50", L: "#4a8a5c" };
    art(3 + s, 3, ["GGLG.", "GLGGG", "DGGDG", "DDGG.", "DGD..", "DDGD.", "DDD..", "DD...", "DDD..", "DD..."], wood, put);
    art(16 + s2, 3, [".GLGG", "GGGLG", "GDGGD", ".GGDD", "..DGD", ".DGDD", "..DDD", "...DD", "..DDD", "...DD"], wood, put);
    rect(3, 12, 1, 5, "#1a3038"); rect(20, 12, 1, 5, "#1a3038");
    // 奥の鳥居
    for (let x = 9; x <= 14; x++) put(x, 11, "#b42c3c");
    for (let y = 12; y <= 14; y++) { put(10, y, "#8c2038"); put(13, y, "#8c2038"); }
    // 大きな赤い鳥居
    for (let x = 5; x <= 18; x++) put(x, 5, "#251728");
    for (let x = 6; x <= 17; x++) { put(x, 6, "#ff4a30"); put(x, 9, "#e83428"); }
    for (let y = 7; y <= 17; y++) {
      put(7, y, "#ff4a30"); put(8, y, "#b01e2c");
      put(15, y, "#ff4a30"); put(16, y, "#b01e2c");
    }
    rect(11, 7, 2, 2, "#ffd040");
    rect(7, 17, 2, 1, "#251728"); rect(15, 17, 2, 1, "#251728");
    // 灯りの点る石灯籠
    const f = [0, 1, 2, 1, 0, 2][Math.floor(t / 4) % 6];
    const flame = ["#ffa824", "#ffd848", "#fff6b0"];
    for (const [x, k] of [[3, f], [17, (f + 1) % 3]]) {
      art(x, 13, [".SS.", "SSSS", "sYYs", "sWYs", "SSSS", ".Ss.", ".Ss.", "SSSs"], { S: "#d0cad8", s: "#79728e", Y: flame[k], W: flame[(k + 1) % 3] }, put);
      if (k > 0) { put(x - 1, 15, "#c86048"); put(x + 4, 15, "#c86048"); put(x - 1, 16, "#c86048"); put(x + 4, 16, "#c86048"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return bg_japanese_shrine_8bit;
}
]);
