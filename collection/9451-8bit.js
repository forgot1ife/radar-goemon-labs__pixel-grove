window.pixelBatch("9451-8bit",[
function(){
const char_swimmer_goggles_8bit = (() => {
  // 水泳選手　12fps・48コマ
  const S = 24, N = 48;
  const K = "#181d2e";
  const PAL = {
    B: "#2d7ce0", b: "#5cb2ff", d: "#1a4a9e",
    W: "#fcfdff", w: "#cde3f7",
    G: "#24304a", g: "#8cf0ff",
    P: "#ffd1b8", p: "#e09f84", R: "#f28a9c",
    E: "#181d2e",
    M: "#d95b6a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 準備運動の腕回し（4フェーズで軽やかに回る）
    const ph = Math.floor(f / 6) % 4;
    const bob = (ph === 1 || ph === 3) ? 0 : 1;

    // スイムキャップとゴーグル
    art(7, 2 + bob, [
      ".bBBWBBb.",
      "bBBBWBBBb",
      "GggGGGggG",
      "BPPPPPPPB",
      ".PEPPPEP.",
      ".pRPMMPp.",
      "..ppppp.."
    ]);
    // 競泳水着と胴体
    art(8, 9 + bob, [
      "PPBBBBPP",
      "BBWBBWBB",
      "BbbBBbbB",
      "BWWBBWWB",
      "BddBBddB",
      "BBBBBBBB",
      "ddB..Bdd"
    ]);
    // 腕回しポーズ
    if (ph === 0) {
      // 横に大きく広げる
      art(3, 10 + bob, ["PPPPP", "ppppp"]);
      art(16, 10 + bob, ["PPPPP", "ppppp"]);
    } else if (ph === 1) {
      // 斜め上に上げる
      px(7, 9 + bob, PAL.P); px(6, 8 + bob, PAL.P); px(5, 7 + bob, PAL.P); px(4, 6 + bob, PAL.p);
      px(6, 9 + bob, PAL.p); px(5, 8 + bob, PAL.p); px(4, 7 + bob, PAL.P);
      px(16, 9 + bob, PAL.P); px(17, 8 + bob, PAL.P); px(18, 7 + bob, PAL.P); px(19, 6 + bob, PAL.p);
      px(17, 9 + bob, PAL.p); px(18, 8 + bob, PAL.p); px(19, 7 + bob, PAL.P);
    } else if (ph === 2) {
      // 斜め下に伸ばす
      px(7, 10 + bob, PAL.P); px(6, 11 + bob, PAL.P); px(5, 12 + bob, PAL.P); px(4, 13 + bob, PAL.p);
      px(6, 12 + bob, PAL.p); px(5, 13 + bob, PAL.p);
      px(16, 10 + bob, PAL.P); px(17, 11 + bob, PAL.P); px(18, 12 + bob, PAL.P); px(19, 13 + bob, PAL.p);
      px(17, 12 + bob, PAL.p); px(18, 13 + bob, PAL.p);
    } else {
      // 前方肩位置でひと呼吸
      art(4, 9 + bob, ["PPP", "pPP"]);
      art(17, 9 + bob, ["PPP", "PPp"]);
    }

    // 脚と足元（接地固定）
    art(8, 16, [
      "PPP.PPP",
      "ppp.ppp",
      "PPP.PPP",
      "pPP.PPp"
    ]);

    // きらめく水滴
    const d1 = f % 24;
    const d2 = (f + 12) % 24;
    if (d1 < 16) {
      dot(3, 5 + Math.floor(d1 / 4), d1 % 2 ? "#ffffff" : "#6ee2ff");
      dot(4, 4 + Math.floor(d1 / 6), "#4ab8ff");
    }
    if (d2 < 16) {
      dot(20, 5 + Math.floor(d2 / 4), d2 % 2 ? "#ffffff" : "#6ee2ff");
      dot(19, 4 + Math.floor(d2 / 6), "#4ab8ff");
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
return char_swimmer_goggles_8bit;
},
function(){
const char_musician_guitar_8bit = (() => {
  // ギター弾き　12fps・48コマ
  const S = 24, N = 48;
  const K = "#21161f";
  const PAL = {
    T: "#3a5a6e", t: "#5b859c", d: "#253947",
    H: "#694132",
    P: "#ffd2b8", p: "#e09f84", B: "#f28e9e",
    E: "#21161f",
    J: "#b58e4c", j: "#d9b775",
    W: "#fcfdff",
    N: "#59483b", n: "#382d26",
    G: "#c97a32", g: "#f2b05e", s: "#7a3e16",
    A: "#fff0b5"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // リズムに合わせて軽く揺れ、右手で弦を弾く
    const beat = f % 12;
    const bob = (beat >= 2 && beat <= 6) ? 1 : 0;
    const strum = (beat < 3 || (beat >= 6 && beat < 9)) ? 0 : 1;

    // 中折れ帽子と顔
    art(6, 2 + bob, [
      "...tTTTt..",
      "..tTTTTTd.",
      "..tTTTTTd.",
      ".dTTTTTTd.",
      ".HHPPPHHH.",
      ".HPEPPPEH.",
      "..BPpPPB..",
      "...pppp..."
    ]);
    // ジャケットとシャツ
    art(6, 10 + bob, [
      ".jJWWWWJj.",
      ".JWWWWWWJ.",
      ".jJWWWWJj.",
      ".jJWWWWJj.",
      ".JNN..NNJ."
    ]);
    // ズボンと靴（接地固定）
    art(7, 15, [
      "NNN.NNN",
      "NNN.NNN",
      "NNN.NNN",
      "nnn.nnn"
    ]);

    // アコースティックギター（斜めに抱える）
    art(5, 11 + bob, [
      "..gGGs..",
      ".gGAsGs.",
      "gGGsGGGs",
      "gGGAGGGs",
      ".GGGGG..",
      "..sss..."
    ]);
    // ネックとヘッド（右上へ伸びる）
    px(11, 11 + bob, PAL.s);
    px(12, 11 + bob, PAL.G);
    px(13, 10 + bob, PAL.s);
    px(14, 10 + bob, PAL.G);
    px(15, 9 + bob, PAL.s);
    px(16, 9 + bob, PAL.g);
    px(17, 8 + bob, PAL.s);
    px(18, 8 + bob, PAL.g);
    // 左手でネックを押さえる
    px(14, 9 + bob, PAL.P);
    // 右手で弦をかき鳴らす
    px(7, 12 + bob + strum, PAL.P);
    px(8, 12 + bob + strum, PAL.p);
    if (strum === 1) dot(9, 13 + bob, "#fff6c8");

    // 浮かび上がる音符（左に緑、右に金）
    const n1 = f % 24;
    const ny1 = 10 - Math.floor(n1 / 4);
    if (n1 < 20) {
      const col1 = "#66e3a8";
      dot(3, ny1, col1);
      dot(3, ny1 - 1, col1);
      dot(3, ny1 - 2, col1);
      dot(4, ny1 - 2, col1);
      dot(2, ny1, col1);
    }
    const n2 = (f + 12) % 24;
    const ny2 = 8 - Math.floor(n2 / 5);
    if (n2 < 18) {
      const col2 = "#ffd447";
      dot(19, ny2, col2);
      dot(19, ny2 - 1, col2);
      dot(20, ny2 - 1, col2);
      dot(18, ny2, col2);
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
return char_musician_guitar_8bit;
},
function(){
const mon_pink_slime_8bit = (() => {
  // 桃色スライム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#36182c";
  const PAL = {
    P: "#ff8fb8", p: "#ffc7de", W: "#fff7fb", s: "#de5d8f", d: "#a83566",
    E: "#2d1425", B: "#ff5c8a",
    G: "#4eb857", g: "#2e8240",
    Y: "#ffcf38",
    F: "#fcfdff", f: "#d9e4f2"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // ぷよんと弾むサイクル（frame=0は可愛らしい基本のしずく型）
    const t = f % 24;
    let mode = "norm";
    let dy = 0;
    if (t >= 6 && t <= 9) mode = "squash";
    else if (t >= 10 && t <= 14) { mode = "stretch"; dy = -1; }
    else if (t >= 15 && t <= 18) { mode = "norm"; dy = -2; }
    else if (t >= 19 && t <= 21) { mode = "norm"; dy = -1; }

    if (mode === "squash") {
      // ぷよっと横に広がる着地
      art(3, 10, [
        "......ppppPP......",
        "...ppWPPPPPPPPp...",
        "..pWPPPPPPPPPPPs..",
        ".pPPPPPPPPPPPPPP..",
        ".pPPPEPPPPPEPPPs..",
        ".pPPPEPPPPPEPPPs..",
        "pPPBPPPPEPPPPBPs..",
        "sPPPPPPPPPPPPsss..",
        ".dssssssssssssd..."
      ]);
      art(9, 7, [
        "..F.F..",
        ".FFYFF.",
        "gGFfFGg"
      ]);
    } else if (mode === "stretch") {
      // びよんと縦に伸びる跳躍
      art(6, 7 + dy, [
        "...pppPP...",
        "..pWPPPPP..",
        ".pWPPPPPPp.",
        ".PPPPPPPPs.",
        "PPPPPPPPPs.",
        "PPPEPPPEPs.",
        "PPPEPPPEPs.",
        "PPBPPPPPBP.",
        "PPPPPEPPss.",
        "sPPPPPPsss.",
        ".ssssssssd.",
        "..ddddddd.."
      ]);
      art(9, 4 + dy, [
        "..F.F..",
        ".FFYFF.",
        "gGFfFGg"
      ]);
    } else {
      // 通常のかわいいしずく型
      art(5, 8 + dy, [
        "....ppppPP....",
        "..ppWPPPPPPp..",
        ".pWPPPPPPPPPs.",
        ".pPPPPPPPPPPs.",
        "PPPPPPPPPPPPs.",
        "PPPEPPPPPEPPp.",
        "PPPEPPPPPEPPp.",
        "PPBPPPEPPPBBs.",
        "sPPPPPPPPPsss.",
        ".sssssssssssd."
      ]);
      art(9, 5 + dy, [
        "..F.F..",
        ".FFYFF.",
        "gGFfFGg"
      ]);
      // きらりと光る瞳ハイライト
      px(8, 13 + dy, PAL.W);
      px(14, 13 + dy, PAL.W);
    }

    // ぽんと飛ばす小さなハート光
    const h = (f + 4) % 24;
    if (h >= 3 && h <= 19) {
      const hy = 9 - Math.floor((h - 3) / 3);
      const hx = 3;
      const hc = h < 12 ? "#ff4d88" : "#ff94b8";
      dot(hx - 1, hy, hc);
      dot(hx + 1, hy, hc);
      dot(hx, hy + 1, hc);
      dot(hx - 1, hy + 1, hc);
      dot(hx + 1, hy + 1, hc);
      dot(hx, hy + 2, hc);
      if (h < 10) dot(hx - 1, hy, "#ffd9e8");
    }
    // 右上に小さなキラリ光
    if (t >= 2 && t <= 16) {
      dot(20, 8 - Math.floor((t - 2) / 5), t % 2 ? "#ffffff" : "#ffcce0");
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
return mon_pink_slime_8bit;
},
function(){
const mon_orc_club_8bit = (() => {
  // オークの歩兵　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1d1b";
  const PAL = {
    G: "#5ea64b", g: "#89d15e", d: "#366b2d",
    H: "#2e242c", R: "#d93636",
    W: "#fff8eb", E: "#1f1d1b",
    B: "#7d4f2d", b: "#52311b", l: "#a86d3d",
    M: "#9eb0c4", m: "#e0edf7",
    C: "#8a5632", c: "#bd7c48", s: "#57331a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 息を弾ませながらこん棒を肩でトントン叩く（3段階角度）
    const t = f % 24;
    let clubPhase = 0;
    if (t >= 4 && t <= 7) clubPhase = 1;
    else if (t >= 14 && t <= 16) clubPhase = 2;
    else if (t >= 17 && t <= 19) clubPhase = 1;
    const bob = (t >= 5 && t <= 9) || (t >= 15 && t <= 19) ? 1 : 0;

    // ちょんまげ・尖った耳・牙のある緑の顔
    art(4, 2 + bob, [
      "....HH....",
      "...HRRH...",
      "..gGGGGd..",
      "gGGEGGEGGg",
      "dGGEEEEGGd",
      "..GGWWGG..",
      "..dGddGd.."
    ]);
    // 鋭い目元と白牙の強調
    px(7, 5 + bob, PAL.E);
    px(10, 5 + bob, PAL.E);
    px(7, 6 + bob, PAL.G);
    px(8, 6 + bob, PAL.d);
    px(9, 6 + bob, PAL.d);
    px(10, 6 + bob, PAL.G);
    px(7, 7 + bob, PAL.W);
    px(10, 7 + bob, PAL.W);
    px(8, 7 + bob, K);
    px(9, 7 + bob, K);

    // がっちりした肩・革ベスト・ベルト
    art(3, 9 + bob, [
      ".gGGllGGd.",
      "gGGBBBBBdG",
      "dG.lBBBb.G",
      "dG.bMMMb.d",
      "...BbbBB.."
    ]);
    // 脚と革ブーツ（接地固定）
    art(6, 14 + Math.floor(bob * 0.5), [
      "GGG.GGG",
      "GGG.GGG"
    ]);
    art(6, 16, [
      "BBB.BBB",
      "bbb.bbb",
      "bbb.bbb"
    ]);

    // 握りこぶしとこん棒
    if (clubPhase === 2) {
      art(13, 5 + bob, [
        "..cCM.",
        ".cCCs.",
        ".cCMs.",
        "CCCs..",
        "CCs...",
        "Cs....",
        "s....."
      ]);
      px(13, 11 + bob, PAL.g);
      px(14, 11 + bob, PAL.G);
      dot(12, 7 + bob, "#fff2bd");
      dot(11, 6 + bob, "#ffd066");
    } else if (clubPhase === 1) {
      art(14, 4 + bob, [
        "..cCM.",
        ".cCCs.",
        ".CCMs.",
        ".cCCs.",
        "CCCs..",
        "CCs...",
        "Cs....",
        "s....."
      ]);
      px(14, 11 + bob, PAL.g);
      px(15, 11 + bob, PAL.G);
    } else {
      art(15, 3 + bob, [
        "..cCM",
        ".cCCs",
        ".CCMs",
        ".cCCs",
        ".CCs.",
        "CCs..",
        "Cs...",
        "s...."
      ]);
      px(14, 11 + bob, PAL.g);
      px(15, 11 + bob, PAL.G);
      px(15, 12 + bob, PAL.d);
    }
    // 左腕の下側リストバンド
    px(3, 11 + bob, PAL.b);
    px(4, 11 + bob, PAL.b);
    // 金属リベットきらり・吐息
    if (t >= 1 && t <= 4) dot(19, 3 + bob, "#ffffff");
    if (t >= 10 && t <= 14) dot(3, 7 + bob, "#e2f2ff");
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
return mon_orc_club_8bit;
},
function(){
const mon_zombie_walker_8bit = (() => {
  // よぼよぼゾンビ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#181d26";
  const PAL = {
    Z: "#8ab3a5", z: "#b4d9cb", d: "#55756d",
    H: "#2e3d42",
    Y: "#e3f285", E: "#181d26",
    C: "#5c6a82", c: "#8292ad", s: "#3a4254",
    M: "#38453d"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // ぎこちなく一歩ずつ足踏みしながらふらふら揺れる
    const ph = Math.floor(f / 12) % 4;
    const sway = ph === 1 ? 1 : ph === 3 ? -1 : 0;
    const bob = (ph === 0 || ph === 2) ? 0 : 1;
    const arm1 = (ph === 1) ? -1 : (ph === 3 ? 1 : 0);
    const arm2 = -arm1;

    // 頭（大きめの青白い頭・左右非対称の目）
    art(6 + sway, 2 + bob, [
      ".H.HH.H.",
      ".zZZZZd.",
      "zZZZZZZd",
      "zZEEZYYd",
      "zZYZEYYd",
      "zZZMMZZd",
      ".ddZZdd."
    ]);
    // ボロボロの服（明るめの灰青シャツで輪郭と分離）
    art(6 + sway, 9 + bob, [
      "cCCCCCC",
      "CCcCCCs",
      "CsCCCCs",
      "cCCCCCs",
      ".sCs.s."
    ]);
    // 前に突き出した両腕（左右互い違いに揺れる）
    px(13 + sway, 9 + bob + arm2, PAL.c);
    px(14 + sway, 9 + bob + arm2, PAL.C);
    px(15 + sway, 9 + bob + arm2, PAL.Z);
    px(16 + sway, 9 + bob + arm2, PAL.d);
    px(17 + sway, 10 + bob + arm2, PAL.d);

    px(12 + sway, 11 + bob + arm1, PAL.c);
    px(13 + sway, 11 + bob + arm1, PAL.C);
    px(14 + sway, 11 + bob + arm1, PAL.z);
    px(15 + sway, 11 + bob + arm1, PAL.Z);
    px(16 + sway, 12 + bob + arm1, PAL.d);

    // ぎこちなく踏み出す脚
    if (ph === 0 || ph === 2) {
      art(6, 14, [
        "CCC.CCC",
        "sCs.sCs",
        "sC...Cs",
        "dd...dd"
      ]);
      px(6, 18, PAL.d); px(7, 18, PAL.d);
      px(11, 18, PAL.d); px(12, 18, PAL.d);
    } else if (ph === 1) {
      art(5, 14, [
        "CCC..CC",
        "sCs..Cs",
        "sC...Cs",
        "d....dd"
      ]);
      px(5, 17, PAL.d); px(6, 17, PAL.d);
      px(11, 18, PAL.d); px(12, 18, PAL.d);
    } else {
      art(7, 14, [
        "CC..CCC",
        "sC..sCs",
        "sC...Cs",
        "dd....d"
      ]);
      px(7, 18, PAL.d); px(8, 18, PAL.d);
      px(12, 17, PAL.d); px(13, 17, PAL.d);
    }

    // 不気味に漂う小さな魂火
    const sp = f % 24;
    if (sp < 18) {
      dot(3, 9 - Math.floor(sp / 4), sp % 2 ? "#c7e69c" : "#80b8a4");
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
return mon_zombie_walker_8bit;
},
function(){
const mon_mimic_chest_8bit = (() => {
  // 牙の宝箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#21121c";
  const PAL = {
    W: "#a35f2c", w: "#cc8340", d: "#6b3818",
    G: "#f0bd3c", g: "#fff09c", b: "#b57b1b",
    M: "#2e1222",
    Y: "#ffe84f",
    T: "#fcfdff", t: "#d4dce8",
    R: "#eb3b4a", r: "#ff7885", s: "#a81d32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 蓋をパクパク開閉させて赤い舌が揺れる
    const t = f % 24;
    let jaw = 2; // 0=閉じ, 1=半開, 2=全開
    if (t >= 10 && t <= 12) jaw = 1;
    else if (t >= 13 && t <= 16) jaw = 0;
    else if (t >= 17 && t <= 19) jaw = 1;

    const tw = Math.round(Math.sin(f * Math.PI * 2 / 12) * 0.9);

    // 宝箱の下半分（土台固定）
    art(4, 12, [
      "GGbwwwwwwwwwbGG",
      "GWwWWWWWWWWWwWG",
      "GGbGGGGGGGGGbbb",
      "GWwWWWWWgWWWwWG",
      "GdWWWWWWbWWWwWG",
      "GGbdddddddddbGG",
      ".GGbbbbbbbbbGG."
    ]);

    if (jaw === 2) {
      // 全開（蓋が高く開き、鋭い牙と光る目）
      art(4, 3, [
        ".GGbwwwwwwwbGG.",
        "GWwWWWWWWWWWwWG",
        "GGbGGGbGGbGGbGG",
        "T.tT..T..T..t.T",
        ".MMYYMMMMMYYMM.",
        ".MMMYMMMMMYMMM.",
        ".MMMMMMMMMMMMM.",
        ".t..T.RRR.T..t.",
        "T..t.RRrRR.t..T"
      ]);
      // ぺろりと垂れて揺れる長い赤い舌
      art(9 + tw, 12, [
        "rRRRs",
        "RrRRs",
        "rRRRs",
        "sRRRs",
        ".RRR.",
        ".sRs."
      ]);
      // 舌のきらめき
      dot(10 + tw, 13, "#ffc2cc");
    } else if (jaw === 1) {
      // 半開
      art(4, 6, [
        ".GGbwwwwwwwbGG.",
        "GWwWWWWWWWWWwWG",
        "GGbGGGbGGbGGbGG",
        "T.tT..T..T..t.T",
        ".MMMMMMMMMMMMM.",
        ".T..t.RRR.t..T."
      ]);
      art(9 + tw, 12, [
        "rRRs",
        "RRRs",
        ".Rs."
      ]);
    } else {
      // パクッと咬みつき閉じ
      art(4, 7, [
        ".GGbwwwwwwwbGG.",
        "GWwWWWWWWWWWwWG",
        "GGbGGGbGGbGGbGG",
        "GddddddddddddbG",
        "T.tT.tT.tT.tT.T"
      ]);
      // 咬みつき衝撃のきらり
      dot(3, 11, "#fff2bd");
      dot(20, 11, "#fff2bd");
    }

    // 鍵穴金具の小さなキラリ
    if (f % 48 >= 4 && f % 48 <= 9) {
      dot(12, 15, "#ffffff");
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
return mon_mimic_chest_8bit;
},
function(){
const mon_flame_golem_8bit = (() => {
  // 炎のゴーレム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1218";
  const PAL = {
    R: "#4a3e4d", r: "#736375", d: "#2d2530",
    F: "#ff5a1f", f: "#ff9e26", Y: "#fff066", c: "#d1261f"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 溶岩の脈動と重い拳の上下
    const bob = Math.sin(f * Math.PI * 2 / 48) > 0.35 ? 1 : 0;
    const lFist = Math.sin(f * Math.PI * 2 / 24) > 0.25 ? -1 : 0;
    const rFist = Math.sin(f * Math.PI * 2 / 24 + Math.PI) > 0.25 ? -1 : 0;
    const hot = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / 12);
    const core = hot > 0.55 ? PAL.Y : PAL.f;
    const glow = hot > 0.55 ? PAL.f : PAL.F;

    // 岩の頭部（肩の上にしっかり立ち上げる）
    art(8, 3 + bob, [
      ".rRRRRRr.",
      "rRFYfYFRr",
      "RRRdRdRRR"
    ]);
    // 熱い目
    px(10, 4 + bob, glow); px(11, 4 + bob, core);
    px(13, 4 + bob, core); px(14, 4 + bob, glow);

    // 広い肩岩と燃える胸部マグマコア
    art(5, 6 + bob, [
      ".rRRRrRRrRRRr.",
      "rRFFRRRRRRFFRr",
      "RRRFcRffRcFRRR",
      "RRRRRfYYfRRRRR",
      "RRRcRFFFFRcRRR",
      "RRdcFFFFFFcdRR",
      "..dRRRRRRRRd.."
    ]);
    // 脈動する胸のコア
    px(10, 9 + bob, glow); px(11, 9 + bob, core);
    px(12, 9 + bob, PAL.Y); px(13, 9 + bob, core);
    px(11, 8 + bob, glow); px(12, 8 + bob, core);
    px(11, 10 + bob, core); px(12, 10 + bob, glow);

    // 左右の重たい岩の拳
    art(2, 9 + bob + lFist, [
      ".rRR",
      "RRFR",
      "RfYR",
      "RFRR",
      "ddRR",
      "dFFd"
    ]);
    art(17, 9 + bob + rFist, [
      "RRr.",
      "RFRR",
      "RYfR",
      "RRFR",
      "RRdd",
      "dFFd"
    ]);

    // 太い脚（接地固定）
    art(7, 13 + Math.floor(bob * 0.5), [
      "RRRR.RRRR",
      "RRRd.dRRR"
    ]);
    art(7, 15, [
      "RFRd.dRFR",
      "RRdd.ddRR",
      "ddd...ddd"
    ]);
    px(8, 16, PAL.F); px(14, 16, PAL.F);

    // 肩の隙間から舞い上がる火の粉
    const e1 = f % 24;
    const e2 = (f + 12) % 24;
    const drawEmber = (t, x) => {
      if (t >= 18) return;
      const y = 7 - Math.floor(t / 3);
      const dx = Math.round(Math.sin(t * 0.6));
      const c = t < 6 ? "#fff066" : t < 12 ? "#ff9e26" : "#ff451f";
      dot(x + dx, y, c);
    };
    drawEmber(e1, 4);
    drawEmber(e2, 19);
    if (hot > 0.65) {
      dot(11, 2 + bob, "#ff9e26");
      dot(12, 2 + bob, "#fff066");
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
return mon_flame_golem_8bit;
},
function(){
const mon_forest_sprite_8bit = (() => {
  // 森の妖精　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f2b22";
  const PAL = {
    L: "#d8ffb8", l: "#99eb8a", w: "#f7fff0",
    G: "#58b849", g: "#8ae05a", d: "#327a34",
    H: "#f5c453", h: "#d4922a",
    P: "#ffd3ba", B: "#f78fa7",
    E: "#1f2b22",
    F: "#ff8ab8",
    Y: "#fff078", y: "#f5b82e",
    S: "#8a5c38"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 軽やかに羽ばたいて宙を上下に舞う（占有率83%以内に収める）
    const fy = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.0);
    const flap = Math.floor(f / 4) % 2;

    if (flap === 0) {
      art(3, 6 + fy, [
        ".wL..",
        "wLLl.",
        "LLLLl",
        ".lLLl",
        "..lLl",
        "..LLl",
        "..lL."
      ]);
      art(16, 6 + fy, [
        "..Lw.",
        ".lLLw",
        "lLLLL",
        "lLLl.",
        "lLl..",
        "lLL..",
        ".Ll.."
      ]);
    } else {
      art(4, 8 + fy, [
        ".wLL",
        "wLLL",
        ".lLL",
        "..lL"
      ]);
      art(16, 8 + fy, [
        "LLw.",
        "LLLw",
        "LLl.",
        "Ll.."
      ]);
    }

    // 妖精の本体（葉っぱの帽子・ピンクの小花・金髪・葉ドレス）
    art(8, 3 + fy, [
      "..gGGg..",
      ".gGFGGg.",
      "gGHHHHGg",
      ".HPPPPH.",
      ".PEPPPE.",
      ".hBPPBh.",
      "..gGGg..",
      ".gGGGGg.",
      "gGggGGgG",
      "gGdGGdGg",
      ".dg..gd.",
      "..P..P.."
    ]);
    // 小さな光の杖（右手）
    px(15, 11 + fy, PAL.P);
    px(16, 10 + fy, PAL.S);
    px(17, 9 + fy, PAL.S);
    px(18, 8 + fy, PAL.y);
    px(19, 7 + fy, PAL.Y);
    if (f % 12 < 6) dot(19, 7 + fy, "#ffffff");

    // 振りまかれる光の粉
    const p1 = f % 24;
    const p2 = (f + 8) % 24;
    const p3 = (f + 16) % 24;
    if (p1 < 18) dot(6 + (p1 % 2), 14 + Math.floor(p1 / 4), "#fff48c");
    if (p2 < 18) dot(16 - (p2 % 2), 13 + Math.floor(p2 / 4), "#c8ff9e");
    if (p3 < 16) dot(11 + Math.round(Math.sin(p3 * 0.6)), 15 + Math.floor(p3 / 4), "#ffffff");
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
return mon_forest_sprite_8bit;
},
function(){
const mon_baby_dragon_green_8bit = (() => {
  // 緑の子竜　12fps・48コマ
  const S = 24, N = 48;
  const K = "#19261b";
  const PAL = {
    G: "#3cb857", g: "#7ee368", d: "#22753b",
    Y: "#f7cf48", y: "#fff09c",
    H: "#f5e6bd", h: "#c4b07e",
    E: "#19261b", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 翼を元気に羽ばたかせ、風の小さな輪を吐く
    const flap = Math.floor(f / 6) % 2;
    const bob = flap === 0 ? 0 : 1;
    const tw = Math.sin(f * Math.PI * 2 / 24) > 0 ? 0 : 1;

    // 尻尾（腰からしっかり繋げてくるっと揺らす）
    art(3, 12 + tw, [
      "g...",
      "Gg..",
      "dGG.",
      ".dGG"
    ]);
    px(7, 15, PAL.G);
    px(7, 16, PAL.d);
    px(8, 15, PAL.G);

    // 小さな翼（背中にしっかり接続して羽ばたく）
    if (flap === 0) {
      art(3, 6 + bob, [
        "gGd...",
        "GgGd..",
        ".gGGd.",
        "..dGG."
      ]);
    } else {
      art(4, 9 + bob, [
        "gGd..",
        "gGGd.",
        ".dGG."
      ]);
    }

    // 頭（角・丸い鼻先・くりっとした瞳）と丸いお腹
    art(7, 3 + bob, [
      "..H...H..",
      "..hgggH..",
      ".gGGGGGG.",
      ".GGWEGGGg",
      ".GGEEGGGd",
      "..dGGdGG.",
      ".gGGYyy..",
      ".gGGYyY..",
      "gGGGYyY..",
      "dGGdYYd..",
      ".dd.dd..."
    ]);
    // 接地するかわいい足
    art(8, 16, [
      "GgG.GgG",
      "ddd.ddd"
    ]);
    // 鼻の穴と可愛いつま先
    px(14, 7 + bob, PAL.d);

    // 口元から吐き出す風の小さな輪（24コマサイクル）
    const wt = f % 24;
    if (wt >= 2 && wt <= 19) {
      const rx = 16 + Math.floor((wt - 2) / 4);
      const ry = 9 + bob;
      if (wt < 8) {
        dot(rx, ry, "#d9f7ff");
        dot(rx, ry - 1, "#85e0ff");
        dot(rx, ry + 1, "#85e0ff");
      } else {
        const col = wt < 14 ? "#85e0ff" : "#45b0e8";
        dot(rx, ry - 2, "#d9f7ff");
        dot(rx - 1, ry - 1, col);
        dot(rx + 1, ry - 1, "#d9f7ff");
        dot(rx - 1, ry + 1, col);
        dot(rx + 1, ry + 1, col);
        dot(rx, ry + 2, col);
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
return mon_baby_dragon_green_8bit;
},
function(){
const mon_eye_bat_8bit = (() => {
  // 一つ目コウモリ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f122b";
  const PAL = {
    P: "#6d45a6", p: "#9c6fe0", d: "#452873",
    W: "#fcfdff",
    Y: "#ffd43b", y: "#fff096", o: "#d9921c",
    E: "#1f122b"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // 翼をぱたぱた羽ばたかせ、瞳がきょろりと動く（占有率83%以内）
    const flap = Math.floor(f / 4) % 4;
    const fy = (flap === 1) ? -1 : (flap === 3) ? 1 : 0;

    if (flap === 0 || flap === 2) {
      art(3, 8 + fy, [
        "pPP..",
        "PPPPp",
        "pPPPP",
        "dPPdP",
        "d..d."
      ]);
      art(16, 8 + fy, [
        "..PPp",
        "pPPPP",
        "PPPPp",
        "PdPPd",
        ".d..d"
      ]);
    } else if (flap === 1) {
      art(3, 5 + fy, [
        "pP...",
        "pPP..",
        "PPPPp",
        "dPPPP",
        ".dPdP"
      ]);
      art(16, 5 + fy, [
        "...Pp",
        "..PPp",
        "pPPPP",
        "PPPPd",
        "PdPd."
      ]);
    } else {
      art(3, 10 + fy, [
        ".pPP.",
        "PPPPP",
        "PPdPd",
        "d..d.",
        "d...."
      ]);
      art(16, 10 + fy, [
        ".PPp.",
        "PPPPP",
        "dPdPP",
        ".d..d",
        "....d"
      ]);
    }

    // 丸い紫の体・小さな耳・白い牙
    art(8, 5 + fy, [
      "pP....Pp",
      "PPpPPpPP",
      ".pPPPPp.",
      "pPPPPPPp",
      "PPPPPPPP",
      "PPPPPPPP",
      "PPdPPdPP",
      "dPPPPPPd",
      ".dWddWd."
    ]);
    // 大きな黄色い一つ目
    art(9, 7 + fy, [
      ".yYYYo.",
      "yYYYYYo",
      "YYYYYYo",
      "YYYYYoo",
      ".ooooo."
    ]);
    // きょろりと動く瞳とまばたき
    const blink = (f >= 40 && f <= 42);
    if (blink) {
      for (let x = 9; x <= 15; x++) px(x, 9 + fy, PAL.P);
      px(10, 10 + fy, PAL.d); px(11, 10 + fy, PAL.d);
      px(12, 10 + fy, PAL.d); px(13, 10 + fy, PAL.d);
      px(14, 10 + fy, PAL.d);
    } else {
      const lx = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.1);
      px(11 + lx, 8 + fy, PAL.E);
      px(12 + lx, 8 + fy, PAL.E);
      px(11 + lx, 9 + fy, PAL.E);
      px(12 + lx, 9 + fy, PAL.E);
      px(11 + lx, 10 + fy, PAL.E);
      px(12 + lx, 10 + fy, PAL.E);
      px(11 + lx, 8 + fy, PAL.W);
    }
    // ふわりと浮かぶ小さな魔力粒
    const sp = f % 24;
    if (sp < 16) dot(19, 15 - Math.floor(sp / 4), sp % 2 ? "#e2c2ff" : "#fff096");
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
return mon_eye_bat_8bit;
}
]);
