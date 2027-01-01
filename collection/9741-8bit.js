window.pixelBatch("9741-8bit",[
function(){
const char_hero_swordsman_8bit = (() => {
  // 青い勇者　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, h: "#1f6fe0", H: "#66ccff", d: "#16429a", s: "#ffd0a8", t: "#e39570", p: "#ff8a86",
    m: "#a8344a", a: "#58b6f4", A: "#2466b6", W: "#ffffff", c: "#9fbbe6", y: "#ffca2c",
    Y: "#d4861a", r: "#e8333c", R: "#9e1a36", n: "#2e3c72", b: "#8a4a28"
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

  // 風になびくマント（3形状）
  const CAPES = [
    ["...rr", "..rrr", ".rrrr", ".rrrR", "rrrRR", "rrRR.", "rR..."],
    ["..rrr", ".rrrr", "rrrrr", "rrrRR", "rrRRR", "R.RR.", "....."],
    ["...rr", "..rrr", "..rrr", ".rrrR", ".rrRR", ".rRR.", "rrR.."]
  ];

  function scene(f) {
    const k = pulse(f, 4, 12, 15, 19);
    const lift = Math.round(k * 2);
    const b = k > 0.6 ? 1 : 0;

    art(3, 13 + b, CAPES[[0, 1, 0, 2][Math.floor(f / 4) % 4]]);
    art(7, 18, [".nn.nn.", ".bb.bb.", "bbb.bbb"]);
    art(6, 13 + b, [
      ".AaWyWaA.",
      "AaaaaaaaA",
      "aKaayaaKa",
      "sYyyRyyY.",
      "..AaAaA.."
    ]);
    // ツンツン髪と顔
    art(5, 3 + b, [
      "....H..H...",
      ".d.hHhhH.h.",
      ".dhHHhhhhhd",
      "ddhHhhhhhhh",
      "dhhhshhshhd",
      "dhssssssshd",
      ".dsKsssKsd.",
      ".dsKsssKsd.",
      "..pssmmsp..",
      "...tssst..."
    ]);
    if (f >= 40 && f < 43) { px(8, 9 + b, "s"); px(12, 9 + b, "s"); }

    // 掲げる剣と腕
    const y = lift;
    art(14, 14 + y, ["Aaa", ".AA"]);
    art(18, 3 + y, ["W", "Wc", "Wc", "Wc", "Wc", "Wc", "Wc", "Wc", "Wc"]);
    art(16, 12 + y, ["yyyyY"]);
    art(17, 13 + y, [".ss", ".st", ".Y."]);

    // 刃を駆け上がる光
    if (f >= 19 && f < 28) {
      const gy = 11 - (f - 19) + y;
      fx(18, gy, "W"); fx(19, gy, "W"); fx(19, gy + 1, "H");
    }
    if (f >= 27 && f < 36) {
      fx(18, 3, "W"); fx(17, 3, "y"); fx(19, 3, "y"); fx(18, 2, "y");
      if (f >= 29 && f < 34) { fx(16, 3, "Y"); fx(21, 3, "Y"); fx(18, 1, "Y"); fx(20, 1, "y"); fx(16, 1, "y"); }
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
return char_hero_swordsman_8bit;
},
function(){
const char_princess_pink_8bit = (() => {
  // お城のお姫様　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, y: "#ffd232", Y: "#d8901a", R: "#e8305e", B: "#38a8f0", h: "#f2b83a", H: "#ffe27a",
    d: "#b87420", s: "#ffd8ba", t: "#eaa482", p: "#ff8c9c", m: "#b8385a", P: "#ff96c2",
    Q: "#e2548e", L: "#ffcce2", W: "#ffffff"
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
  function sway(f, lag) { return Math.round(Math.sin((f - lag) / 24 * Math.PI * 2)); }

  function scene(f) {
    const b = (f % 24) >= 12 && (f % 24) < 18 ? 1 : 0;
    const hs = sway(f, 3);

    // ふんわりスカート（下の段ほど遅れて揺れる）
    const skirt = [
      "...PPPLLPPP...",
      "..PPPPLLPPPP..",
      ".QPPPPLLPPPPQ.",
      "QPPQPPLLPPQPPQ"
    ];
    skirt.forEach((row, j) => art(5 + sway(f, j * 2), 16 + j, [row]));
    const hem = sway(f, 8);
    for (let i = 0; i < 14; i++) px(5 + hem + i, 20, (i + Math.floor(f / 8)) % 3 === 0 ? "Q" : "W");

    // 後ろ髪
    art(6, 12 + b, ["hh........hh", "dh........hd"]);
    art(5 + (hs > 0 ? 1 : 0), 14 + b, ["dh"]);
    art(17 + (hs < 0 ? -1 : 0), 14 + b, ["hd"]);

    art(7, 13 + b, [
      "QLPPWWPPLQ",
      "sQPPssPPQs",
      ".QPyyyyPQ."
    ]);
    art(6, 5 + b, [
      "..hhHHhhhh..",
      ".hHHhhhhhhh.",
      ".hhhsshhsdh.",
      "hhsssssssshh",
      "hhsKssssKshh",
      "dhsKssssKshd",
      "dhpssmmssphd",
      "dhhtssssthhd"
    ]);
    if (f >= 42 && f < 45) { px(9, 9 + b, "s"); px(14, 9 + b, "s"); }

    // 黄金ティアラ
    art(9, 2 + b, ["..yy..", "y.RR.y", "yyYYyy"]);

    // ティアラのきらめき
    const spot = f >= 6 && f < 15 ? [15, 3, f - 6] : f >= 28 && f < 37 ? [7, 4, f - 28] : null;
    if (spot) {
      const [x, y, a] = spot;
      fx(x, y, "y");
      if (a >= 2 && a < 7) { fx(x - 1, y, "Y"); fx(x + 1, y, "Y"); fx(x, y - 1, "Y"); fx(x, y + 1, "Y"); }
      if (a >= 3 && a < 6) fx(x, y, "W");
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
return char_princess_pink_8bit;
},
function(){
const char_king_beard_8bit = (() => {
  // 王冠の王様　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, y: "#ffd030", Y: "#d48a18", R: "#e0303c", D: "#981a36", B: "#34b0f4", b: "#3e48a0",
    s: "#ffd0a8", t: "#e2946e", p: "#ff8880", m: "#8c2a3c", W: "#ffffff", w: "#bfc8e8", o: "#6e4426"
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
    const raise = Math.max(pulse(f, 3, 8, 11, 15), pulse(f, 17, 22, 25, 29));
    const lift = Math.round(raise * 2);
    const tap = (f >= 15 && f < 18) || (f >= 29 && f < 32);
    const b = tap ? 1 : 0;

    art(6, 20, [".ooo.ooo."]);
    art(4, 11, [
      "..RRRRRRRRR..",
      ".RRRbbbbbRRR.",
      ".RRbbbbbbbRR.",
      "RRRbbbbbbbRRR",
      "RRDbyyyyybDRR",
      "RDDbbbybbbDDR",
      "RDDbbbybbbDDR",
      "DDDbbbybbbDDD",
      "WWKWWWKWWWKWW"
    ]);
    // 顔と立派な白ひげ
    art(5, 6 + b, [
      ".wsssssssw.",
      ".WsKsssKsW.",
      ".WpsttsspW.",
      ".WWWWtWWWW.",
      "WWWWmmmWWWw",
      "wWWWWWWWWWw",
      ".wWWWwWWWw.",
      "..wWWWWWw..",
      "...wWWWw...",
      ".....w....."
    ]);
    if (f >= 43 && f < 46) { px(8, 7 + b, "s"); px(12, 7 + b, "s"); }
    // 王冠
    art(6, 2 + b, ["y...y...y", "yy.yRy.yy", "yyyyyyyyy", "YBYYRYYBY"]);

    // 王笏（2回掲げてトントン）
    art(15, 13 - lift, ["Rs", "Ds"]);
    art(18, 7 - lift, [".y.", "yRy", ".y."]);
    for (let y = 10; y <= 19; y++) px(19, y - lift, y % 4 === 0 ? "y" : "Y");
    art(17, 13 - lift, ["sss", ".ts"]);
    if (tap) { fx(17, 20, "y"); fx(21, 20, "y"); fx(21, 18, "Y"); }

    // 王冠の光
    if (f >= 32 && f < 41) {
      const x = 6 + (f - 32);
      fx(x, 4 + b, "W"); fx(x, 5 + b, "W");
    }
    if (f >= 37 && f < 45) {
      fx(14, 2, "W"); fx(15, 2, "y"); fx(14, 1, "y");
      if (f >= 39 && f < 43) { fx(16, 2, "Y"); fx(16, 1, "y"); fx(16, 3, "y"); }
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
return char_king_beard_8bit;
},
function(){
const char_shopkeeper_apron_8bit = (() => {
  // 道具屋の店主　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, h: "#8c4a28", H: "#c07a3a", s: "#ffcc9e", t: "#e09068", p: "#ff8474", m: "#8c2a3a",
    g: "#44ac54", G: "#267240", W: "#ffffff", w: "#c6d0e8", n: "#46406a", o: "#70402a",
    c: "#b4e4ff", r: "#f4323e", R: "#aa1234", k: "#c8884a", y: "#ffd83a"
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
    const offer = pulse(f, 6, 16, 30, 40);
    const lift = Math.round(offer * 2);
    const b = (f % 16) >= 8 && (f % 16) < 12 ? 1 : 0;

    art(4, 19, ["..nn..nn..", ".ooo..ooo."]);
    art(4, 12, [
      "..GgssgG..",
      ".GgWWWWgG.",
      "GgKWWWWKgG",
      "sGKWWWWKGs",
      ".GWwwwwWG.",
      "..WWwwWW..",
      "..wWWWWw.."
    ]);
    // 笑顔の顔
    art(4, 3 + b, [
      "...hhhh...",
      ".hhHHhhhh.",
      "hhHhhhhhhh",
      "hhssshsshh",
      "hsKssssKsh",
      "tKsKssKsKt",
      "sppsttspps",
      ".shhhhhhs.",
      "..smWWms..",
      "...tmmt..."
    ]);

    // 差し出す回復薬
    art(13, 14 - Math.min(lift, 1), ["gg.", "Gggs"]);
    const y = 7 - lift + 1;
    art(15, y, ["..kk..", "..cc..", ".cWcc.", "cWrrrc", "cWrrrc", "crrrRc", ".cRRc."]);
    const bubble = f % 12;
    if (bubble < 9) px(18, y + 5 - Math.floor(bubble / 3), "W");
    art(16, y + 7, ["ssst", ".tt."]);

    if (f >= 18 && f < 30) {
      fx(15, y, "y");
      if (f >= 21 && f < 27) { fx(14, y, "y"); fx(16, y, "y"); fx(15, y - 1, "y"); fx(15, y + 1, "y"); }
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
return char_shopkeeper_apron_8bit;
},
function(){
const char_wizard_elder_8bit = (() => {
  // 白ひげの大魔導士　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, n: "#34429a", N: "#5468cc", d: "#222a6c", y: "#ffd438", s: "#ffcea4", t: "#de946c",
    W: "#ffffff", w: "#bcc6e6", b: "#8a5830", B: "#c08a4c", c: "#2ebcff", C: "#c4f4ff", m: "#8a3048"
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
    const glow = (1 - Math.cos(f / 24 * Math.PI * 2)) / 2;
    const sw = Math.round(Math.sin(f / 24 * Math.PI * 2 - 0.6));

    art(4, 12, [
      "nnnnnnnnnnnn",
      "nNnnnnnnnnnd",
      "NNnnnnnnnndd",
      "sNnnnnnnnnds",
      "nNynnnnnnnnd",
      "nNnnnnnnynnd",
      "nNnynnnnnnnd",
      "nnnnnnynnnnd",
      "yyyyyyyyyyyy"
    ]);
    // 顔
    art(6, 8, [
      "wWWssWWw",
      "WsKssKsW",
      "WsssttsW"
    ]);
    if (f >= 36 && f < 39) { px(8, 9, "s"); px(11, 9, "s"); }
    // ゆったり揺れる白ひげ
    const beard = [
      ".WWWWWWWWWW.",
      ".wWWWmmWWWw.",
      "..wWWWWWWw..",
      "..wWWWWWWw..",
      "...wWWWWw...",
      "....wWWw....",
      ".....ww....."
    ];
    beard.forEach((row, j) => art(4 + (j >= 3 ? sw : 0), 11 + j, [row]));
    // 大きなとんがり帽子
    const tip = sw > 0 ? 1 : 0;
    art(9 + tip, 2, ["nn"]);
    art(4, 3, [
      ".....nNnn...",
      "....nNnnn...",
      "...nNnynnn..",
      "...yyyyyyyy.",
      "nNNNnnnnnndd"
    ]);

    // 杖と青い結晶
    art(15, 13, ["Nn", ".N"]);
    for (let y = 8; y <= 20; y++) px(18, y, y % 3 === 0 ? "B" : "b");
    art(17, 3, [".c.", "cCc", "cCc", ".c.", "BbB"]);
    if (glow > 0.55) { px(18, 4, "W"); px(18, 5, "C"); px(17, 4, "C"); }
    art(16, 14, ["sss", ".ts"]);

    if (glow > 0.45) { fx(16, 2, "c"); fx(20, 2, "c"); fx(20, 7, "c"); }
    if (glow > 0.75) { fx(18, 1, "c"); fx(20, 4, "c"); fx(20, 5, "c"); }
    // 帽子の星のまたたき
    if (f % 16 < 5) { fx(10, 6, "W"); }
    else if (f % 16 < 10) { fx(9, 6, "y"); fx(11, 6, "y"); fx(10, 5, "y"); }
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
return char_wizard_elder_8bit;
},
function(){
const char_student_boy_8bit = (() => {
  // 男子学生　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, h: "#37305a", H: "#66599a", s: "#ffd0a8", t: "#e2946e", p: "#ff8880", m: "#a8344a",
    n: "#2e3e86", N: "#4c62b8", y: "#ffcc30", r: "#ea3c3c", R: "#a41e38", o: "#80482a", W: "#ffffff"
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
    const up = step % 2 === 0 ? -1 : 0;
    const wave = Math.round(Math.sin(f / 12 * Math.PI * 2) * 1.3);

    // 足踏み
    const lf = step === 0 ? 1 : 0, rf = step === 2 ? 1 : 0;
    art(6, 18, [".nn", ".nn", "ooo"].slice(lf));
    art(11, 18, ["nn.", "nn.", "ooo"].slice(rf));

    // 赤いリュック
    art(3, 12 + up, [".rr.", "rrrr", "rRrr", "rRrr", "rrr.", ".RR."]);

    art(6, 13 + up, [
      "nrWnnWrn",
      "NrnyynrN",
      "NrnnynrN",
      "snnyynnn",
      ".nnnnnn."
    ]);
    art(5, 3 + up, [
      "...hhh....",
      ".hhHHhhh..",
      "hhHHhhhhh.",
      "hhHhhhhhhh",
      "hhshhshshh",
      "hsssssssht",
      ".sKssssKs.",
      ".sKssssKs.",
      ".pssmmssp.",
      "..tsssst.."
    ]);
    if (f >= 30 && f < 33) { px(7, 9 + up, "s"); px(12, 9 + up, "s"); }

    // 左右に振る手
    art(14, 13 + up, ["Nn.", "..."]);
    px(15, 12 + up, "n"); px(16, 12 + up, "N");
    px(16 + (wave > 0 ? 1 : 0), 11 + up, "n");
    art(15 + wave, 7 + up, ["..ss.", ".ssss", "sssss", ".sst.", "..t.."]);

    if (wave < 0) { fx(20, 7 + up, "y"); fx(20, 9 + up, "y"); }
    if (wave > 0) { fx(13, 4, "y"); fx(14, 5, "y"); }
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
return char_student_boy_8bit;
},
function(){
const char_student_girl_8bit = (() => {
  // 女子学生　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, h: "#94502c", H: "#cc8044", r: "#f03446", R: "#a41a3a", s: "#ffd6b4", t: "#e69c78",
    p: "#ff8c98", m: "#b03858", n: "#2e408e", N: "#4e66bc", W: "#ffffff", w: "#c6d2ee",
    b: "#2e9cea", B: "#1a5cac", y: "#ffd43a", o: "#7a4428"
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

  // そよ風になびくリボン
  const RIBBON = [
    ["rr..rr", "rrrRrr", ".rRRr.", "..r.r."],
    [".rr.rr", ".rrRrr", "..RR.r", "...r.r"],
    ["rr.rr.", "rrRrr.", "r.RR..", "r.r..."]
  ];

  function scene(f) {
    const b = (f % 16) < 5 ? -1 : 0;
    const wind = [0, 1, 1, 0, 0, 2, 2, 0][Math.floor(f / 3) % 8];
    const sw = Math.round(Math.sin(f / 24 * Math.PI * 2));

    art(7, 19, [".ss..ss.", "ooo..ooo"]);
    art(6, 17, [".nNnnNnnN.", "nnNnnNnnNn"]);

    // 後ろ髪
    art(5, 11 + b, ["hh.......hh", "hh.......hh"]);
    art(5 + sw, 13 + b, ["hh"]);
    art(14 + sw, 13 + b, ["hh"]);
    art(5 + sw, 14 + b, [".h"]);
    art(14 + sw, 14 + b, ["h."]);

    art(7, 13 + b, [
      "nWWrrWWn",
      "nnWrrWnn",
      "WWWWWWWW",
      "WWWWWWWW"
    ]);
    // 青い本を抱える
    art(7, 15 + b, [
      "sbbbbbbs",
      "sbbyybbs",
      ".BBBBBB."
    ]);
    art(5, 3 + b, [
      "...hhhh....",
      "..hHHhhhh..",
      ".hHHhhhhhh.",
      "hhHhhhhhhhh",
      "hhhsshhshhh",
      "hhsssssssh.",
      "hhsKsssKshh",
      "hhsKsssKshh",
      "hhpssmsspsh",
      "hh.tssst.hh"
    ]);
    if (f >= 38 && f < 41) { px(8, 9 + b, "s"); px(12, 9 + b, "s"); }
    art(12, 3 + b, RIBBON[wind]);

    if (f >= 14 && f < 26) {
      const y = 15 + b;
      fx(9 + Math.floor((f - 14) / 2), y, "W");
    }
    if (f >= 24 && f < 34) {
      fx(19, 12, "y");
      if (f >= 26 && f < 32) { fx(18, 12, "y"); fx(20, 12, "y"); fx(19, 11, "y"); fx(19, 13, "y"); }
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
return char_student_girl_8bit;
},
function(){
const char_office_worker_8bit = (() => {
  // スーツの会社員　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, h: "#5a362a", H: "#8c583a", s: "#ffcea2", t: "#de9068", p: "#ff887c", m: "#963040",
    n: "#34488a", N: "#506ab4", d: "#232e62", W: "#ffffff", r: "#ee3040", b: "#b06a30",
    B: "#74401e", y: "#ffd23a", o: "#7c4630"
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

  // 4ポーズの歩行
  const LEGS = [
    ["..dd..nn..", ".dd....nn.", "oo.....ooo"],
    ["...ddnn...", "...ddnn...", "...ooooo.."],
    ["..nn..dd..", ".nn....dd.", "oo.....ooo"],
    ["...nnn....", "..ddnn....", "..oo.ooo.."]
  ];

  function scene(f) {
    const step = Math.floor(f / 4) % 4;
    const b = step % 2 === 1 ? -1 : 0;
    const swing = [-1, 0, 1, 0][step];

    art(5, 18, LEGS[step]);
    // 後ろの腕
    art(6 - Math.max(0, swing), 13 + b, [".n", "nd", "nd", "ss"]);

    art(7, 12 + b, [
      ".nNWrWn.",
      "nnNWrWnn",
      "nnnNrNnn",
      "nnnnrnnn",
      "dnnnnnnd",
      "dddddddd"
    ]);
    art(6, 3 + b, [
      "...hhhhh...",
      "..hHHhhhhh.",
      ".hHHhhhhhhh",
      ".hhhhhhhshh",
      ".hhhsssssss",
      ".hhtsKsssKs",
      ".htssKsspKs",
      "..tspsssss.",
      "...tsssmms."
    ]);
    if (f >= 33 && f < 36) { px(11, 8 + b, "s"); px(15, 8 + b, "s"); }
    px(10, 9 + b, "t");

    // 前の腕と革の鞄
    const hx = 15 + swing;
    art(13, 13 + b, ["Nn", ".Nn"]);
    px(hx, 15 + b, "s"); px(hx + 1, 15 + b, "s");
    art(hx - 1, 16 + b, [
      "bbbbb",
      "bbybb",
      "bbbbb",
      "BBBBB"
    ]);
    px(hx, 15 + b, "s"); px(hx + 1, 15 + b, "t");

    // 前向きな足取りの風
    const t = f % 16;
    if (t < 8) {
      const x = 4 - Math.floor(t / 3);
      fx(x, 10, "N"); fx(x + 1, 10, "N");
      fx(x + 1, 13, "N");
    }
    if (f >= 8 && f < 18) {
      fx(19, 5, "y");
      if (f >= 10 && f < 16) { fx(18, 5, "y"); fx(20, 5, "y"); fx(19, 4, "y"); fx(19, 6, "y"); }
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
return char_office_worker_8bit;
},
function(){
const char_farmer_straw_8bit = (() => {
  // 麦わら帽の農家　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, y: "#ffd23a", Y: "#cc8c1e", L: "#fff29a", r: "#ee3a30", R: "#a81a2c", q: "#ff8a6a",
    g: "#48ac44", s: "#f4b886", t: "#cc845a", p: "#ff7668", m: "#8c2a3a", c: "#e8e0cc",
    b: "#3080de", B: "#1e509c", o: "#74422a", k: "#c4803a", j: "#82501f", W: "#ffffff"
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
    const sw = Math.round(Math.sin(f / 24 * Math.PI * 2) * 1.2);
    const sw2 = Math.round(Math.sin((f - 3) / 24 * Math.PI * 2) * 1.2);
    const b = (f % 12) < 4 ? 1 : 0;

    art(7, 19, ["..bb..bb..", "ooo....ooo"]);
    art(6, 13 + b, [
      "..ssssssss..",
      "..ccbccbcc..",
      "cccbbbbbbccc",
      "ccBbbbbbbBcc",
      "..Bbbbbbbb..",
      "...BBBBBB..."
    ]);
    // にこにこ顔
    art(7, 7 + b, [
      "tssssssssst",
      "ssKsssssKss",
      "sKsKsssKsKs",
      "ppsmmmmmspp",
      ".tssmrmsst.",
      "...tssst..."
    ]);
    // 麦わら帽子
    art(5, 2 + b, [
      "....yLLyyy....",
      "...yLLyyyyy...",
      "...rrrrrrrr...",
      ".yyLyyyyyyyyY.",
      "yYYYYYYYYYYYYy"
    ]);

    // トマト籠
    // トマトの周りは暗色で縁取って顔や服と分ける
    const tomato = (x, y) => {
      for (const [i, j] of [[1, -1], [0, 0], [2, 0], [-1, 1], [3, 1], [-1, 2], [3, 2]]) px(x + i, y + j, "K");
      art(x, y, [".g.", "qrr", "rrR"]);
    };
    tomato(7 + sw, 14 - (sw2 > 0 ? 1 : 0));
    tomato(13 + sw, 14 - (sw2 < 0 ? 1 : 0));
    tomato(10 + sw, 13 + b);
    art(6 + sw, 16, [
      "LkLkLkLkLkL",
      "kjkkjkkjkkj",
      "jkkjkkjkkjk",
      ".jjjjjjjjj."
    ]);
    art(5 + sw, 16, ["ss", "tt"]);
    art(16 + sw, 16, ["ss", "tt"]);

    // 帽子の光
    if (f >= 10 && f < 20) {
      const x = 8 + (f - 10);
      fx(x, 5 + b, "W"); fx(x - 1, 6 + b, "L");
    }
    if (f >= 30 && f < 40) {
      fx(17, 3, "y");
      if (f >= 32 && f < 38) { fx(16, 3, "y"); fx(18, 3, "y"); fx(17, 2, "y"); fx(17, 4, "y"); }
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
return char_farmer_straw_8bit;
},
function(){
const char_fisherman_rod_8bit = (() => {
  // 釣り好きのおじさん　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const PAL = {
    K, q: "#c8b86a", Q: "#8c8240", L: "#eee0a0", r: "#ee3240", s: "#f2b484", t: "#c67e56",
    p: "#ff7e70", m: "#8c2a3a", g: "#8c8ca4", v: "#d6b074", V: "#9c763e", c: "#4c92d8",
    n: "#5c6440", o: "#34964a", b: "#8a5428", B: "#cc9048", W: "#ffffff", l: "#56689a",
    a: "#2e8ee6", f: "#ffa028"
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

  // しなり具合ごとの竿（手元から先端へ）
  const RODS = [
    [[14, 15], [14, 14], [15, 13], [15, 12], [15, 11], [16, 10], [16, 9], [17, 8], [17, 7], [17, 6], [18, 5], [18, 4], [19, 3]],
    [[14, 15], [14, 14], [15, 13], [15, 12], [15, 11], [16, 10], [16, 9], [16, 8], [17, 7], [17, 6], [18, 5], [19, 5], [20, 5]],
    [[14, 15], [14, 14], [15, 13], [15, 12], [15, 11], [15, 10], [16, 9], [16, 8], [17, 7], [18, 7], [19, 7], [20, 8], [20, 9]]
  ];

  function scene(f) {
    const pull = Math.max(pulse(f, 6, 12, 20, 25), pulse(f, 28, 33, 39, 46));
    const bend = pull > 0.7 ? 2 : pull > 0.25 ? 1 : 0;
    const lean = bend === 2 ? -1 : 0;

    art(4, 17, [".nnnnnnnn.", ".nnn..nnn.", ".ooo..ooo.", "oooo..oooo"]);
    art(4 + lean, 13, [
      ".vvccccvv.",
      "vvVccccVvv",
      "vvVccccVvv",
      "vVVccccVVv"
    ]);
    art(4 + lean, 4, [
      "...qLLq...",
      "..qLqqqq..",
      "..rrrrrr..",
      "QQqqqqqqQQ",
      ".ssssssss.",
      ".sKssssKs.",
      ".pssttssp.",
      ".sssggsss.",
      "..ggmmgg.."
    ]);
    if (bend === 2) { px(5 + lean, 9, "K"); px(12 + lean, 9, "K"); px(6 + lean, 9, "s"); px(11 + lean, 9, "s"); }

    const rod = RODS[bend];
    rod.forEach(([x, y], i) => px(x, y, i < 3 ? "b" : "B"));
    art(12 + lean, 14, ["sss", ".ts"]);
    art(10 + lean, 15, ["vvs"]);

    const [tx, ty] = rod[rod.length - 1];
    const dip = bend === 2 ? 1 : bend === 1 ? 0 : (f % 12 < 6 ? -1 : 0);
    const fy = 16 + dip;
    for (let y = ty + 1; y < fy; y++) fx(tx, y, "l");
    if (bend === 2) art(tx - 1, fy, [".f", "ff"]);
    else art(tx, fy, ["r", "W"]);

    // 水面の波紋と水しぶき
    const w = Math.floor(f / 4) % 2;
    for (let x = 17; x <= 21; x++) if ((x + w) % 2 === 0) fx(x, 20, "a");
    if (bend === 2) {
      const d = f % 4 < 2 ? 0 : 1;
      fx(17 - d, 15 - d, "a"); fx(21, 14 - d, "a"); fx(18 - d, 18, "a");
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
return char_fisherman_rod_8bit;
}
]);
