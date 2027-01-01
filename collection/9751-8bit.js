window.pixelBatch("9751-8bit",[
function(){
const char_delivery_cyclist_8bit = (() => {
  // 宅配スタッフ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, u: "#2e7ee0", U: "#1a4c9c", L: "#72b8ff", h: "#62382a", s: "#ffd0a8", t: "#e2946e",
    p: "#ff8880", m: "#a8344a", W: "#ffffff", y: "#ffd23a", b: "#d29450", B: "#9c622c",
    T: "#f4c884", k: "#fff0b8", r: "#e23a3a", n: "#2c3668", o: "#e4e8f8", q: "#98a4c8"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, k) { post.push([x, y, PAL[k]]); }

  function scene(f) {
    const step = Math.floor(f / 4) % 4;
    const lf = step === 0, rf = step === 2;
    const up = step % 2 === 0 ? -1 : 0;
    const lag = Math.floor((f + 46) / 4) % 4 % 2 === 0 ? -1 : 0;

    // 軽快な足踏み
    art(7, 18, lf ? ["nnn", "ooo"] : ["nnn", "nnn", "ooo"]);
    art(14, 18, rf ? ["nnn", "ooo"] : ["nnn", "nnn", "ooo"]);

    art(6, 12 + up, [
      "..uLWuuWuu..",
      "uuuuuuuuuuuu"
    ]);
    // キャップと顔
    art(6, 3 + up, [
      "....uuuu....",
      "..uLLWWuuu..",
      ".uLuuyyuuuu.",
      ".UUUUUUUUUU.",
      "..hsssssshh.",
      "..hsKsssKsh.",
      "..tsKsssKst.",
      "..ppsmmsspp.",
      "...tsssst..."
    ]);
    if (f >= 36 && f < 39) { px(9, 8 + up, "s"); px(13, 8 + up, "s"); }

    // 大きな段ボール箱
    art(4, 12 + lag, [
      "TTTTTTTkkTTTTTTT",
      "BBBBBBBkkBBBBBBB",
      "bbbbbbbkkbbbbbbb",
      "bbrbbbbbbbWWWWbb",
      "brrrbbbbbbWqqWbb",
      "bbrbbbbbbbWWWWbb",
      "BBBBBBBBBBBBBBBB"
    ]);
    // 両手でしっかり抱える
    art(4, 14 + lag, ["ssK", "ssK", "KK."]);
    art(17, 14 + lag, ["Kss", "Kss", ".KK"]);

    if (lf) { fx(4, 21, "q"); fx(5, 20, "q"); }
    if (rf) { fx(20, 21, "q"); fx(19, 20, "q"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return char_delivery_cyclist_8bit;
},
function(){
const char_singer_idol_8bit = (() => {
  // ステージの歌手　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, h: "#ff54a6", H: "#ff9cd0", d: "#bc287a", y: "#ffd830", s: "#ffd8ba", t: "#e89e7c",
    p: "#ff8494", m: "#a82248", W: "#ffffff", v: "#8444da", V: "#54289e", L: "#b886f8",
    c: "#9cacd0", C: "#eef4ff", q: "#16b4ea", o: "#f2f2ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, k) { post.push([x, y, PAL[k]]); }

  function scene(f) {
    const beat = f % 16;
    const b = beat < 5 ? -1 : 0;
    const sw = Math.round(Math.sin(f / 16 * Math.PI * 2 - 0.9) * 0.8);
    const mic = (f % 24) >= 8 && (f % 24) < 20 ? -1 : 0;

    art(9, 19, ["ss..ss", "oo..oo"]);
    art(7, 13 + b, [
      "..sLvvLs..",
      "..vvyyvv..",
      "..VvvvvV..",
      "..yyyyyy..",
      ".LvvLvvLv.",
      "LvVvLvVvLv"
    ]);

    // はずむツインテール
    const tail = [".hHh", "hHhh", "hHh.", "hhd.", "hhd.", ".hd.", ".hhh", "..h."];
    tail.forEach((row, j) => {
      const left = j > 3 ? Math.max(0, sw) : 0;
      const right = j > 3 ? Math.min(0, sw) : 0;
      const flip = row.split("").reverse().join("");
      art(3 + left, 5 + b + j, [row]);
      art(17 + right, 5 + b + j, [flip]);
    });

    art(6, 3 + b, [
      "....hhhh....",
      "..hhHHhhhh..",
      ".hhHHhhhhhh.",
      ".hhhhhhhhhh.",
      ".hhshhsshhh.",
      ".hsssssssdh.",
      ".hsKsssKssh.",
      ".dsKsssKssd.",
      "..psssssps..",
      "...tssss...."
    ]);
    // 歌う口
    if (f % 8 < 5) art(10, 11 + b, ["mm", "pm"]);
    else art(10, 11 + b, ["mm"]);

    // 星の髪飾り
    art(5, 4 + b, [".y.", "yyy", ".y."]);
    art(16, 4 + b, [".y.", "yyy", ".y."]);

    // 銀のマイクと手
    art(12, 12 + b + mic, ["KKKK..", "KCWcK.", "KcccK.", ".KKcss", "...Kst"]);
    px(15, 16 + b, "s");
    art(8, 14 + b, ["s", "s"]);

    // ふわりと舞う音符
    const note = ["..qq", "..q.", "qqq.", "qq.."];
    const a = f % 24, c = (f + 12) % 24;
    if (a < 18) {
      const y = 17 - Math.floor(a / 6);
      note.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "q") fx(18 + i - (a > 8 ? 1 : 0), y + j, "q"); });
    }
    if (c < 18) {
      const y = 17 - Math.floor(c / 6);
      note.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "q") fx(2 + i + (c > 8 ? 1 : 0), y + j, "q"); });
    }
    if (beat >= 8 && beat < 12) { fx(7, 17 + b, "W"); fx(11, 15 + b, "W"); }
    else if (beat >= 12) { fx(15, 18 + b, "y"); fx(9, 18 + b, "W"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return char_singer_idol_8bit;
},
function(){
const mon_yellow_slime_8bit = (() => {
  // 雷スライム　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, y: "#ffe436", Y: "#f6b418", D: "#cc820c", L: "#fff8a4", W: "#ffffff", p: "#ff8c64",
    m: "#a82c38", z: "#ff8a0c", c: "#0ea4ee", C: "#8ce4ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, k) { post.push([x, y, PAL[k]]); }

  const BODY = {
    normal: [
      "......yyyy......",
      "....yyLLyyyy....",
      "..yyLWLyyyyyyy..",
      "..yLLyyyyyyyyy..",
      ".yLyyyyyyyyyyyy.",
      ".yyyyyyyyyyyyyY.",
      "yyyyyyyyyyyyyyyY",
      "yyyyyyyyyyyyyyYY",
      "yyyyyyyyyyyyyyYY",
      "YyyyyyyyyyyyyYYD",
      "YYYyyyyyyyyYYYDD",
      ".DDDDDDDDDDDDDD."
    ],
    squash: [
      "......yyyyyy......",
      "...yyLLLyyyyyyy...",
      "..yLWLyyyyyyyyyy..",
      ".yLLyyyyyyyyyyyyy.",
      "yyyyyyyyyyyyyyyyyY",
      "yyyyyyyyyyyyyyyyYY",
      "YyyyyyyyyyyyyyyYYD",
      "YYYyyyyyyyyyyYYYDD",
      ".DDDDDDDDDDDDDDDD."
    ],
    stretch: [
      ".....yyyy.....",
      "...yyLLyyyy...",
      "..yLWLyyyyyy..",
      ".yyLLyyyyyyyy.",
      ".yLyyyyyyyyyy.",
      "yyyyyyyyyyyyyY",
      "yyyyyyyyyyyyyY",
      "yyyyyyyyyyyyYY",
      "yyyyyyyyyyyyYY",
      "yyyyyyyyyyyyYY",
      "YyyyyyyyyyyYYD",
      "YYyyyyyyyyYYDD",
      ".YYYyyyyYYYDD.",
      "..DDDDDDDDDD.."
    ]
  };

  function scene(f) {
    const t = f % 24;
    let form = "normal", lift = 0;
    if (t >= 4 && t < 9) form = "squash";
    else if (t >= 9 && t < 12) form = "stretch";
    else if (t >= 12 && t < 16) { form = "stretch"; lift = 2; }
    else if (t >= 16 && t < 18) { form = "normal"; lift = 1; }
    else if (t >= 18 && t < 21) form = "squash";

    const rows = BODY[form];
    const w = rows[0].length, x = 12 - w / 2, y = 21 - rows.length - lift;
    art(x, y, rows);

    // 頭のちょこんとした稲妻
    art(11, y - 3, [".zz", "zz.", ".z."]);
    // 体の稲妻模様
    const my = y + Math.floor(rows.length / 2) - 1;
    art(x + 1, my, ["..z", ".z.", "zzz", ".z.", "z.."]);
    art(x + w - 4, my, ["..z", ".z.", "zzz", ".z.", "z.."]);

    // 顔
    const ey = y + Math.floor(rows.length * 0.45);
    art(9, ey, ["K", "K"]);
    art(14, ey, ["K", "K"]);
    if (f >= 40 && f < 43) { px(9, ey, "y"); px(14, ey, "y"); }
    art(10, ey + 2, form === "squash" ? [".mm."] : ["mmmm", ".pp."]);
    px(8, ey + 2, "p"); px(15, ey + 2, "p");

    // 青い火花
    const s = f % 16;
    if (s < 4) {
      const d = s < 2 ? 0 : 1;
      [[4, 8], [3, 9], [4, 9], [3, 10]].forEach(([a, b]) => fx(a - d, b, "c"));
      fx(5 - d, 7, "C");
    }
    if (s >= 8 && s < 12) {
      const d = s < 10 ? 0 : 1;
      [[20, 6], [19, 7], [20, 7], [19, 8]].forEach(([a, b]) => fx(a + d, b, "c"));
      fx(18 + d, 5, "C"); fx(5, 5 - d, "c"); fx(6, 4 - d, "C");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_yellow_slime_8bit;
},
function(){
const mon_goblin_warrior_8bit = (() => {
  // ゴブリン剣士　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, g: "#70c648", G: "#3c8a32", L: "#aee878", y: "#ffdc34", m: "#841e30", W: "#ffffff",
    h: "#4a3460", b: "#b0743a", B: "#74461e", i: "#b4bcd0", r: "#d8424a", v: "#94562e",
    V: "#623418", R: "#dcd4c0", o: "#c0662c", a: "#ffd23a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, k) { post.push([x, y, PAL[k]]); }

  function scene(f) {
    const step = Math.floor(f / 4) % 4;
    const lf = step === 0, rf = step === 2;
    const b = step % 2 === 1 ? 1 : 0;
    const t = f % 24;
    const pose = t >= 10 && t < 13 ? "raise" : t >= 13 && t < 18 ? "slash" : "ready";

    // 小刻みな足踏み
    art(8, 18, lf ? ["gg.", "GGG"] : [".gg", ".gg", "GGG"]);
    art(13, 18, rf ? [".gg", "GGG"] : ["gg.", "gg.", "GGG"]);

    art(7, 13 + b, [
      ".vvvvvvvv.",
      "gvvVvvVvvg",
      "g.vvvvvv.g",
      "..VVaaVV..",
      "..rrrrrr..",
      "...r..r..."
    ]);
    // 大きな尖り耳の顔
    art(3, 4 + b, [
      ".....ggggggg.....",
      "....gLLgggggg....",
      "g..gLLggggggGg..g",
      "gg.ggggggggggg.gg",
      "gGGgKKgggggKKgGGg",
      ".gGgyyKgggKyygGg.",
      "..ggggggGgggggg..",
      "....gmWmmmWmg....",
      ".....GggggGG....."
    ]);
    art(9, 2 + b, ["..h..", ".hhh.", ".hhh."].slice(0, 2));
    if (f >= 33 && f < 36) art(7, 9 + b, ["gKK...KKg"]);

    // 木の丸盾
    for (const [i, j] of [[1, -1], [2, -1], [3, -1], [4, -1], [5, 0], [6, 1], [6, 2], [6, 3], [6, 4], [5, 5]]) px(3 + i, 13 + b + j, "K");
    art(3, 13 + b, [
      ".BBBB.",
      "BbbbbB",
      "BbiWbB",
      "BbiibB",
      "BbbbbB",
      ".BBBB."
    ]);

    // 錆びた短剣
    if (pose === "ready") {
      art(17, 10 + b, ["..R.", ".RR.", ".Ro.", ".oR.", "BBBB", ".gg.", ".B.."]);
    } else if (pose === "raise") {
      art(17, 8 + b, ["...R", "..RR", ".Ro.", "oR..", "BBB.", "gg..", "g..."]);
    } else {
      art(15, 14 + b, ["gBRoR.", "gBRRoR", ".B...."]);
      const d = t - 13;
      if (d < 3) {
        fx(19, 9 + b + d, "W"); fx(20, 10 + b + d, "W"); fx(21, 11 + b + d, "W");
        fx(21, 12 + b + d, "a");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_goblin_warrior_8bit;
},
function(){
const mon_bat_purple_8bit = (() => {
  // 紫コウモリ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, v: "#a052ea", V: "#6e30b4", d: "#48207e", L: "#cc96ff", y: "#ffe43c", W: "#ffffff", p: "#ff6ca8"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }

  // 左の翼（右は反転して使う）
  const WINGS = {
    up: [-4, ["v.....", "vv....", "vVv...", "vVVv..", "vVvVv.", "vVvVVv", "d.dVvv", "...d.v"]],
    mid: [1, ["..vvv.", "vvVVvv", "vVvVVv", "vVdVdv", "vd.d.d", "d....."]],
    down: [2, ["....vv", "..vvVv", ".vVVvv", "vVVvvv", "vVvdvd", "vd.d..", "d....."]]
  };

  function scene(f) {
    const beat = Math.floor(f / 3) % 4;
    const pose = ["up", "mid", "down", "mid"][beat];
    const flap = [1, 0, -1, 0][beat];
    const hover = Math.round(Math.sin(f / 48 * Math.PI * 2) * 1.2);
    const y = 8 + flap + hover;

    const [off, wing] = WINGS[pose];
    art(3, y + off + 1, wing);
    art(15, y + off + 1, wing.map(r => r.split("").reverse().join("")));

    // 丸い体と耳
    art(8, y, [
      "v......v",
      "vv....vv",
      "vvvvvvvv",
      "vLLvvvvv",
      "vLvvvvvv",
      "vyKvvKyv",
      "vyKvvKyv",
      "vpvKKvpv",
      "vvWKKWvv",
      ".VVVVVV.",
      "..d..d.."
    ]);
    px(9, y + 1, "p"); px(14, y + 1, "p");
    if (f >= 30 && f < 33) { px(9, y + 5, "v"); px(10, y + 5, "v"); px(13, y + 5, "v"); px(14, y + 5, "v"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_bat_purple_8bit;
},
function(){
const mon_ghost_cute_8bit = (() => {
  // 白いおばけ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, W: "#ffffff", w: "#d4defc", b: "#9eaae2", p: "#ff96b4", m: "#962c56", c: "#2eb4f4"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, k) { post.push([x, y, PAL[k]]); }

  // ひらひらした裾（3コマ）
  const HEM = [
    ["WWwWWWwWWwwb", "Ww.WWw.Wwb.b", "w...w...w..."],
    ["WWWwWWWwwwbb", ".WWw.Wwb.wb.", "..w...w...b."],
    ["WwWWWwWWwwbb", "W.WWw.Wwb.wb", "..w...w...b."]
  ];

  function scene(f) {
    const float = Math.round(Math.sin(f / 48 * Math.PI * 2) * 1.6);
    const sx = Math.round(Math.sin(f / 48 * Math.PI * 4) * 0.8);
    const x = 6 + sx, y = 4 + float;

    art(x, y, [
      "....WWWW....",
      "..WWWWWWWw..",
      ".WWWWWWWWWw.",
      ".WWWWWWWWWw.",
      "WWWWWWWWWWWw",
      "WWKKWWWWKKWw",
      "WWKWWWWWKWWw",
      "WWKKWWWWKKWw",
      "WppWWmmWWppw",
      "WWWWWmmWWWww",
      "WWWWWWWWWWwb",
      "WWWWWWWWwwbb"
    ]);
    art(x, y + 12, HEM[Math.floor(f / 4) % 3]);
    if (f >= 28 && f < 31) {
      art(x + 2, y + 5, ["WW....WW", "KW....KW", "WW....WW"].map(r => r.replace("KW", "KK").replace("KW", "KK")));
    }

    // 小さな手を振る
    const wave = Math.round(Math.sin(f / 12 * Math.PI * 2) * 1.4);
    art(x - 2, y + 8, ["WW.", "WWW", ".bw"]);
    art(x + 11, y + 7 - wave, [".WW", "WWw", "wb."]);
    px(x + 11, y + 8, "w");

    // まわりの小さな光
    const s = f % 24;
    if (s < 8) {
      fx(4, 5, "c");
      if (s >= 2 && s < 6) { fx(3, 5, "c"); fx(5, 5, "c"); fx(4, 4, "c"); fx(4, 6, "c"); }
    } else if (s >= 12 && s < 20) {
      fx(19, 4, "c");
      if (s >= 14 && s < 18) { fx(18, 4, "c"); fx(20, 4, "c"); fx(19, 3, "c"); fx(19, 5, "c"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_ghost_cute_8bit;
},
function(){
const mon_stone_golem_moss_8bit = (() => {
  // 岩のゴーレム　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, g: "#98a0b4", G: "#6a7088", d: "#464a62", L: "#ccd4e2", m: "#60bc3c", M: "#347e2a",
    n: "#a8e462", y: "#ffe434", o: "#ff9a10", W: "#ffffff", e: "#b8a890"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, k) { post.push([x, y, PAL[k]]); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const t = f % 24;
    const raise = pulse(t, 2, 10, 14, 16);
    const lift = Math.round(raise * 2);
    const slam = t >= 16 && t < 20 ? 1 : 0;
    const b = slam;

    // どっしりした脚
    art(7, 17, [".gGG", "LggG", "ggGd", "ddd."]);
    art(13, 17, ["ggG.", "LggG", "gGGd", ".ddd"]);

    // 岩の胴
    art(7, 10 + b, [
      "LLLggggGGG",
      "LggggLggGG",
      "gggdgggdGG",
      "ggggdddgGG",
      ".Lggggggd.",
      ".dGGdGGGd.",
      "..dddddd.."
    ]);
    // 頭と光る目
    art(8, 3 + b, [
      ".LLggGG.",
      "LLLggggG",
      "LggggggG",
      "gddddddG",
      "gdyddydG",
      "GggggggG",
      ".GGddGG."
    ]);
    const eye = f % 16 < 5 ? "o" : f % 16 < 11 ? "y" : "W";
    px(10, 7 + b, eye); px(13, 7 + b, eye);
    px(10, 6 + b, "d"); px(13, 6 + b, "d");

    // 上下する重い腕
    const ay = 9 - lift + b;
    const arm = (x, rows) => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") {
          if (g[(ay + j) * S + x + i - 1]) px(x + i - 1, ay + j, "K");
          if (g[(ay + j) * S + x + i + 1]) px(x + i + 1, ay + j, "K");
        }
      });
      art(x, ay, rows);
    };
    arm(3, [
      ".LLg.",
      "LLggG",
      "LgggG",
      ".gGG.",
      ".Lg..",
      "LggG.",
      "LgggG",
      "gdgdG",
      ".ddd."
    ]);
    arm(16, [
      ".LgG.",
      "LgggG",
      "gggGG",
      ".gGG.",
      "..gG.",
      ".LggG",
      "LgggG",
      "gdgdG",
      ".ddd."
    ]);

    // 肩と頭の苔
    art(3, ay - 1, [".nm.", "mmmM", "M.M."]);
    art(17, ay - 1, [".mn.", "MmmM", ".M.M"]);
    const leaf = f % 24 < 12 ? 0 : 1;
    art(10, 2 + b, ["nm.", "mmM"].map((r, i) => i === 0 && leaf ? ".nm" : r));
    px(9, 4 + b, "M");

    if (slam) {
      const s = t - 16;
      fx(3 - Math.floor(s / 2), 21, "e"); fx(5 - s, 20, "e");
      fx(20 + Math.floor(s / 2), 21, "e"); fx(18 + s, 20, "e");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_stone_golem_moss_8bit;
},
function(){
const mon_red_imp_wing_8bit = (() => {
  // 赤い小悪魔　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, r: "#f03c34", R: "#aa1a2e", L: "#ff8460", h: "#fff0c4", H: "#d4b074", y: "#ffdc34",
    m: "#520818", W: "#ffffff", v: "#5a3470", V: "#361c4c", u: "#8652a2"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }

  // 左の黒い翼（右は反転して使う）
  const WINGS = [
    [-5, ["u....", "uu...", "uvu..", "uVvu.", "uVvVu", "V.VvV", "...Vv"]],
    [-2, [".uuu.", "uvvvu", "uVvVv", "VvVvV", "V.V.V"]],
    [-1, ["...uu", ".uuvv", "uvVvv", "uVvVv", "Vv.V.", "V...."]]
  ];
  // 矢印しっぽの揺れ
  const TAILS = [
    { line: [[13, 16], [14, 17], [15, 18], [16, 18], [17, 17], [18, 16], [18, 15]], tip: [17, 12] },
    { line: [[13, 16], [14, 17], [15, 18], [16, 19], [17, 19], [18, 18], [19, 17], [19, 16]], tip: [18, 13] },
    { line: [[13, 16], [14, 17], [15, 17], [16, 17], [17, 16], [17, 15]], tip: [16, 12] }
  ];

  function scene(f) {
    const beat = Math.floor(f / 3) % 4;
    const [off, wing] = WINGS[[0, 1, 2, 1][beat]];
    const b = Math.round(Math.sin(f / 24 * Math.PI * 2));
    const tail = TAILS[[0, 1, 0, 2][Math.floor(f / 6) % 4]];

    art(3, 11 + off + b, wing);
    art(16, 11 + off + b, wing.map(r => r.split("").reverse().join("")));

    tail.line.forEach(([x, y]) => px(x, y + b, "R"));
    art(tail.tip[0], tail.tip[1] + b, [".r.", "rrr", "rrr"].map((r, i) => i === 2 ? "r.r" : r));

    // 体
    art(8, 12 + b, [
      ".rrrrrr.",
      "rrLLrrrr",
      "r.rLLr.r",
      "r.rLrr.r",
      "..rrrr..",
      "..R..R..",
      "..r..r..",
      ".RR..RR."
    ]);
    // 二本角と顔
    art(7, 3 + b, [
      "h........h",
      "hh......hh",
      ".HrrrrrrH.",
      ".rLLrrrrr.",
      "rLrrrrrrrR",
      "ryKrrrrKyR",
      "rryKrrKyrR",
      ".rmWmmWmr.",
      "..RmmmmR.."
    ]);
    if (f >= 34 && f < 40) { px(14, 8 + b, "m"); px(15, 8 + b, "m"); px(14, 9 + b, "r"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_red_imp_wing_8bit;
},
function(){
const mon_skeleton_archer_8bit = (() => {
  // 骸骨の弓兵　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, W: "#f8f4e2", w: "#c4bc9e", d: "#847a66", r: "#ff4038", b: "#b0743a", B: "#70421e",
    l: "#7884ac", q: "#8a5030", f: "#e83c3c", a: "#8e9ab8", y: "#ffd83a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, k) { post.push([x, y, PAL[k]]); }

  const BOW = [[16, 6], [17, 7], [18, 8], [18, 9], [19, 10], [19, 11], [19, 12], [19, 13], [19, 14], [18, 15], [18, 16], [17, 17], [16, 18]];

  function scene(f) {
    const held = f >= 6 && f < 36;
    const draw = f < 6 ? 0 : f < 22 ? Math.floor((f - 6) / 4) + 1 : held ? 4 : 0;
    const rattle = f >= 22 && f < 36 && f % 4 < 2 ? 1 : 0;
    const nock = 14 - draw;

    // 矢筒
    art(3, 8, ["f.f", "ffW", "W.W", "qqq", "qqq", "qqq", ".qq"]);

    // 骨の脚と胴
    art(6, 17, [".wWWWw.", ".W...W.", ".w...w.", "WW...WW"]);
    art(6, 11 + rattle, [
      "...W...",
      "WWWWWWW",
      ".K.W.K.",
      ".wWWWw.",
      ".K.W.K.",
      "..wWw..",
      "...W..."
    ].slice(0, rattle ? 6 : 7));

    // 頭蓋骨
    art(5, 3 - rattle + (rattle ? 1 : 0), [
      "..WWWWW..",
      ".WWWWWWw.",
      "WWWWWWWWw",
      "WKKWWWKKw",
      "WKrWWWKrw",
      "wWWWKWWWw",
      ".wWWWWWw.",
      ".wKwKwKw."
    ]);
    if (rattle) { px(9, 11, "w"); px(11, 11, "w"); }

    // 弓と弦
    BOW.forEach(([x, y], i) => px(x, y, i < 2 || i > 10 ? "B" : "b"));
    const cord = (x0, y0, x1, y1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 1; i < n; i++) fx(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), "l");
    };
    const pull = f < 36 ? nock : 16;
    cord(16, 6, pull, 13);
    cord(pull, 13, 16, 18);

    // 腕と骨の矢
    const sh = 12 + rattle;
    art(13, sh, ["Ww.", ".WW"]);
    px(16, 13, "W"); px(17, 13, "W");
    if (f < 36 || f >= 42) {
      const tail = f >= 42 ? 14 : nock;
      for (let x = tail; x <= 19; x++) px(x, 13, x === tail ? "f" : "w");
      art(20, 12, ["a.", "aa", "a."].map(r => r[0]));
      px(tail, 12, "f"); px(tail, 14, "f");
      px(tail + 1, 13, "W"); px(tail + 1, 14, "W");
      px(tail + 1, 15, "w");
      if (draw > 1) { px(7, sh + 1, "w"); px(8, sh + 2, "w"); }
    } else {
      const s = f - 36;
      if (s < 4) for (let x = 14 + s; x <= 21; x += 2) fx(x, 13, s < 2 ? "y" : "a");
      art(13, 13, ["WW"]);
    }
    px(18, 13, "W"); px(18, 12, "W");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_skeleton_archer_8bit;
},
function(){
const mon_mummy_bandage_8bit = (() => {
  // 包帯ミイラ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, w: "#eee2bc", W: "#fffae2", d: "#c4b080", D: "#8c7850", q: "#3c2a44", y: "#ffe838", o: "#ff9c10"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (PAL[k] && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function fx(x, y, k) { post.push([x, y, PAL[k]]); }

  function scene(f) {
    const step = Math.floor(f / 6) % 4;
    const lf = step === 0, rf = step === 2;
    const b = step % 2 === 0 ? -1 : 0;
    const lean = [-1, 0, 1, 0][step];
    const sway = Math.round(Math.sin(f / 12 * Math.PI * 2));

    // 一歩ずつ歩く脚
    art(7, 18, lf ? ["wwd.", "DwwD"] : [".wwd", ".ddw", "Dwwd"]);
    art(13, 18, rf ? [".dww", "DwwD"] : ["dww.", "wdd.", "dwwD"]);

    art(7 + lean, 13 + b, [
      "WWwwwwddwW",
      "wwddwwwwwd",
      "wwwwwwdddw",
      "dddwwwwwww",
      ".wwwwwwdd.",
      "..DDddDD.."
    ].slice(0, b ? 6 : 5));

    // 前へ伸ばした腕
    const la = lf ? -1 : 0, ra = rf ? -1 : 0;
    art(4 + lean, 12 + b + la, ["WWww", "Kddw", "wwdK", "wd.."]);
    art(16 + lean, 12 + b + ra, ["wwWW", "wddK", "Kdww", "..dw"]);

    // 包帯の顔と光る目
    art(7 + lean, 3 + b, [
      "...WWww...",
      ".WWwwwwdd.",
      "WWwwwddddw",
      "wwwwwwwwwd",
      "wqqqqqqqqd",
      "wqyyqqyyqd",
      "dwwwqqwwwd",
      "WWwwwwwddd",
      "wwddddwwww",
      ".dwwwwwwd."
    ]);
    if (f % 24 >= 16) { px(10 + lean, 8 + b, "o"); px(13 + lean, 8 + b, "o"); }
    if (f >= 38 && f < 41) art(9 + lean, 8 + b, ["qq..qq"]);

    // 垂れて揺れる包帯の端
    art(4 + lean, 16 + b, ["w"]);
    art(4 + lean + Math.max(0, -sway), 17 + b, ["d"]);
    art(4 + lean + Math.max(0, sway), 18 + b, ["w"]);
    art(19 + lean, 16 + b, ["w"]);
    art(19 + lean - Math.max(0, sway), 17 + b, ["d"]);
    px(17 + lean, 6 + b, "w"); px(18 + lean, 7 + b, "w"); px(18 + lean, 8 + b, "d");
    px(18 + lean + (sway > 0 ? 1 : 0), 9 + b, "w");

    if (f % 24 >= 8 && f % 24 < 14) { fx(9 + lean, 8 + b, "W"); fx(13 + lean, 8 + b, "W"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, (i - x) / S, 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mon_mummy_bandage_8bit;
}
]);
