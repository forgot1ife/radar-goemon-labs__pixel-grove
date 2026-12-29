window.pixelBatch("7391-8bit",[
function(){
const boss_phase_skull_crown_8bit = (() => {
  // 燃える王冠ドクロUI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e0d1a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    Y: "#fff288", G: "#f8c038", g: "#b86e1c", r: "#e82c3c", c: "#58dcff",
    W: "#ffffff", L: "#e6ecf8", M: "#b8c2dc", k: "#1a0e1c",
    F: "#ffea68", O: "#ff7824", R: "#d8242c", d: "#8c1428"
  };

  function scene(f) {
    // 眼窩の閃光サイクルと威厳ある小さな震え
    const flash = (f >= 18 && f <= 26);
    const peak = (f >= 20 && f <= 23);
    const shakeX = (peak && f % 2 === 0) ? 1 : (peak && f % 2 === 1) ? -1 : 0;

    // 背後の揺らめく炎オーラ（左右・上部）
    const flick = f % 6;
    const fRows = flick < 2 ? [
      "..dR........Rd..",
      ".dRO........ORd.",
      ".dROF......FORd.",
      "dROOF......FOORd",
      "dROOF......FOORd",
      "dROO........OORd",
      "dROO........OORd",
      ".dOO........OOd.",
      "..dR........Rd.."
    ] : flick < 4 ? [
      "...dR......Rd...",
      "..dRO......ORd..",
      ".dRO........ORd.",
      "dROOF......FOORd",
      "dROF........FORd",
      "dROOF......FOORd",
      "dROO........OORd",
      ".dOO........OOd.",
      "..dR........Rd.."
    ] : [
      ".dR..........Rd.",
      ".dRO........ORd.",
      "dROOF......FOORd",
      "dROO........OORd",
      "dROOF......FOORd",
      "dROO........OORd",
      ".dOO........OOd.",
      ".dRO........ORd.",
      "..dR........Rd.."
    ];
    art(4, 7, fRows, pal);
    // 炎の上端の尖り（枠内に収める）
    if (flick < 3) { dot(5, 6, "#d8242c"); dot(18, 5, "#ff7824"); }
    else { dot(6, 5, "#ff7824"); dot(17, 6, "#d8242c"); }

    // 黄金の王冠
    art(7 + shakeX, 3, [
      ".Y...Y...Y",
      ".GY.YGY.YG",
      ".GGGGrGGGG",
      ".gcGGgGGcg",
      ".ggggggggg"
    ], pal);

    // 小さな白いドクロ本体
    art(7 + shakeX, 8, [
      ".WWWWWWWW.",
      "WLLLLLLLLW",
      "WLkkLLkkLL",
      "WLkkLLkkLM",
      "WLLLkkLLLM",
      ".LLMMMMML.",
      "..WkWkWk.."
    ], pal);
    // 顎下の奥の丸み影
    art(8 + shakeX, 15, [
      ".kMkMkM.",
      "..MMMM.."
    ], pal);

    // 眼窩の赤い閃光
    const eyeC = peak ? "#ffea90" : flash ? "#ff4048" : "#d82032";
    dot(9 + shakeX, 10, eyeC);
    dot(10 + shakeX, 10, "#8c1024");
    dot(13 + shakeX, 10, eyeC);
    dot(14 + shakeX, 10, "#8c1024");
    if (flash) {
      dot(9 + shakeX, 11, "#ff2434");
      dot(13 + shakeX, 11, "#ff2434");
    }
    if (peak) {
      dot(8 + shakeX, 10, "#ff9070");
      dot(15 + shakeX, 10, "#ff9070");
    }
    // 飛び散る火の粉
    if (f % 8 < 4) dot(4, 10 - (f % 4), "#ffea68");
    if ((f + 4) % 8 < 4) dot(19, 10 - ((f + 4) % 4), "#ff9038");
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
return boss_phase_skull_crown_8bit;
},
function(){
const dual_battery_charger_bay_8bit = (() => {
  // 充電池の急速充電器　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#f8fbff", L: "#dce6f4", M: "#b2c0d6", D: "#7c8ca8",
    k: "#283044", s: "#3c4660",
    G: "#7cf08c", g: "#2eb858", e: "#1b7a3c",
    Y: "#fff07c", y: "#f0b428", o: "#b87818",
    C: "#e8f2ff", c: "#96a4bc", z: "#ffe458"
  };

  function scene(f) {
    // 白い急速充電器の本体と上部LEDパネル
    art(5, 3, [
      ".WWWWWWWWWWWW.",
      "WWssssssssssWW",
      "WLskkkkkkkksLW",
      "WLskkkkkkkksLW",
      "WLskkkzkkkksLW",
      "WLskkkkkkkksLW",
      "WLskkkkkkkksLW",
      "WLkCCCCCCCCkLW",
      "WLkGggkYyyykLW",
      "WLkGggkYyyykLW",
      "WLkGggkYyyykLW",
      "WLkGggkYyyykLW",
      "WLkGggkYyyykLW",
      "WLkgegkoyyykLW",
      "WLkgegkoyookLW",
      "WLkCCckCCcckLW",
      ".MLMMMMMMMMMM.",
      "..DDDDDDDDDD.."
    ], pal);

    // 電池の＋マークと金属端子をくっきり描画
    // 左（緑）
    dot(8, 10, "#e6f0ff"); dot(9, 10, "#ffffff"); dot(10, 10, "#96a4bc");
    dot(9, 13, "#ffffff"); dot(8, 13, "#e8fff0"); dot(10, 13, "#7cf08c"); dot(9, 12, "#ffffff"); dot(9, 14, "#e8fff0");
    // 右（黄）
    dot(12, 10, "#e6f0ff"); dot(13, 10, "#ffffff"); dot(14, 10, "#96a4bc");
    dot(13, 13, "#ffffff"); dot(12, 13, "#fffce0"); dot(14, 13, "#ffe868"); dot(13, 12, "#ffffff"); dot(13, 14, "#fffce0");

    // 電池の細い縦ハイライト（静かに移動）
    const sh = Math.floor(f / 8) % 5;
    dot(8, 12 + (sh % 4), "#c8ffcf");
    dot(12, 15 - (sh % 4), "#fff8c0");

    // 上部パネルのLEDバーが下から上へ順に点灯して満充電を示す（常時最低1段点灯）
    const step = Math.floor(f / 8) % 6; // 0..3 点灯(1..4段)、4..5 満充電維持＋点滅
    const fullBlink = step >= 4 && (f % 4 < 2);
    const level = Math.min(4, step + 1);
    const offC = "#384258";
    const leftOn = fullBlink ? "#d0ffda" : "#58f078";
    const rightOn = fullBlink ? "#fff8c0" : "#ffd848";

    for (let k = 0; k < 4; k++) {
      const y = 8 - k;
      const lit = k < level;
      // 左バー
      dot(8, y, lit ? leftOn : offC);
      dot(9, y, lit ? leftOn : offC);
      // 右バー
      dot(13, y, lit ? rightOn : offC);
      dot(14, y, lit ? rightOn : offC);
    }
    // 中央の稲妻アイコンを点滅強調
    dot(11, 6, step >= 4 ? "#ffffff" : "#ffe458");
    dot(11, 7, "#ffbe38");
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
return dual_battery_charger_bay_8bit;
},
function(){
const porcelain_spoon_rest_8bit = (() => {
  // 花柄の陶器お玉置き　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff", L: "#e6f0ff", M: "#c0d4f0", S: "#8098c4",
    B: "#2d68d4", b: "#589cf0", d: "#1a4294"
  };

  // 斜めに置かれたスプーン型陶器レスト（左下が受け皿、右上が柄）
  const mask = [
    "..............WWW.",
    ".............WLbWL",
    "............WLBBML",
    "...........WLMbMML",
    "..........WLWLMMMS",
    ".........WLMLMMMS.",
    "........WLMLMMMS..",
    "...WWW.WLMLMMMS...",
    "..WLLWWWMLMMMS....",
    ".WLMLMLLWMMMS.....",
    "WLMbMLMLMMMS......",
    "WLBbBMLMMMS.......",
    "WLMBbMMbMS........",
    "WLMMMbBBMS........",
    ".WMMMMbMS.........",
    "..SMMMMS..........",
    "...SSSS..........."
  ];

  function scene(f) {
    // 磁器の曲線に沿って滑る白い光沢の帯
    const sweep = -3 + (f / (N - 1)) * 24;
    for (let j = 0; j < mask.length; j++) {
      const row = mask[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const diag = i + (mask.length - 1 - j) * 0.85;
        const dist = Math.abs(diag - sweep);
        let c = pal[ch];
        // 花柄の青はそのまま残しつつ、白磁部分に艶ハイライトを乗せる
        if (ch === "L" || ch === "M") {
          if (dist < 1.2) c = "#ffffff";
          else if (dist < 2.4 && ch === "M") c = "#e6f4ff";
        }
        px(3 + i, 3 + j, c);
      }
    }
    // 縁を沿う小さな青花模様をくっきり維持
    dot(6, 15, "#2d68d4"); dot(5, 14, "#589cf0"); dot(7, 14, "#589cf0"); dot(6, 13, "#589cf0");
    dot(9, 17, "#2d68d4"); dot(8, 16, "#589cf0");
    dot(14, 9, "#2d68d4"); dot(13, 10, "#589cf0");
    dot(17, 6, "#2d68d4"); dot(16, 7, "#589cf0");
    // 受け皿のくぼみを淡い青で柔らかく見せる
    dot(7, 13, "#d4e4fb"); dot(8, 14, "#d4e4fb");
    // 艶が頂点に来た時のさりげない閃き
    if (f >= 18 && f <= 26) {
      const sp = f - 18;
      if (sp < 4) dot(5, 11, "#ffffff");
      else dot(15, 5, "#ffffff");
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
return porcelain_spoon_rest_8bit;
},
function(){
const suburban_mail_news_post_8bit = (() => {
  // 赤い郵便受けと新聞筒　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    H: "#ff8c8c", R: "#e23a42", r: "#a81e2c", d: "#6c1220",
    k: "#381822", W: "#f8fcff", L: "#d0e0f2", M: "#8294b0",
    p: "#788a80", P: "#495850",
    G: "#ffe878"
  };

  function scene(f) {
    // 赤い旗がゆっくり上がり、少し止まって下がる
    const flagUp = f >= 14 && f <= 36;
    const flagMid = (f >= 10 && f < 14) || (f > 36 && f <= 40);
    const sway = (Math.floor(f / 6) % 2 === 0) ? 0 : 1;

    // 上部の赤い郵便箱（左に暗いアーチ扉面＋白い表札）
    art(6, 4, [
      ".HHHHHHHHHHH.",
      "HkRRRRRRRRRRr",
      "HkRRRRWWWRRRr",
      "HkRRRRLLLRRRr",
      "Hkrrrrrrrrrrd",
      ".ddddddddddd."
    ], pal);
    // 左前扉の丸みと小さな金取っ手
    dot(7, 6, "#ffd868");
    dot(6, 6, "#a81e2c");

    // 旗（横倒しでも見える金バーと赤い旗頭）
    if (flagUp) {
      art(18, 3, [
        "HR",
        "RR",
        "GG",
        ".G"
      ], pal);
      dot(19, 2, "#fff6a8");
    } else if (flagMid) {
      art(18, 5, [
        "GHR",
        ".rr"
      ], pal);
    } else {
      art(18, 6, [
        "GG",
        "HR",
        "rr"
      ], pal);
    }

    // 白い細支柱とオリーブ灰の台座
    art(11, 10, [
      "WL",
      "WL",
      "WL",
      "WL",
      "WL",
      "WL",
      "WL",
      "pP"
    ], pal);
    art(9, 18, [
      ".WLWL.",
      "pppppp",
      "PPPPPP"
    ], pal);

    // 下の赤い丸い新聞筒（左端の暗口）
    art(7, 11, [
      ".HHHHHHHHH.",
      "HkRRRRRRRRr",
      "hkRRRRRRRrd",
      ".dddddddd.."
    ], pal);

    // 丸筒の左から覗く丸まった新聞（風で小さく揺れる）
    art(4, 12 + sway, [
      "WWL",
      "LWM"
    ], pal);
    dot(4, 12 + sway, "#ffffff");
    dot(5, 13 + sway, "#8cb0d8");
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
return suburban_mail_news_post_8bit;
},
function(){
const electric_churro_iron_8bit = (() => {
  // 電気チュロス焼き機　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 3) + seed * 3 + 48) % 5 >= 3) continue;
      dot(x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 2) * 0.6), y - k, k === h - 1 ? "#d8e4f4" : "#ffffff");
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#fff088", Y: "#f4c236", D: "#c8861e", d: "#8c5414",
    k: "#282234", m: "#5a526e", h: "#8e86a4",
    s: "#d8e4f4", r: "#e8403c"
  };

  function scene(f) {
    // 緑の完了灯はサイクルの大半で温かく点灯し、後半さらに明るく瞬く
    const brightReady = f >= 16 && f <= 40;
    // 上蓋（立てて開いた状態）＋真っすぐ並んだ4本の縦溝
    art(4, 3, [
      "...LLssssLL.....",
      ".LLYYYYYYYYLL...",
      "LYkmhmkhmkhmYL..",
      "LYkmkmkmkmkmYD..",
      "LYkmhmkhmkhmYD..",
      "LYkmkmkmkmkmYD..",
      "LYkmhmkhmkhmYD..",
      "LYkmkmkmkmkmYD..",
      "LYDDDDDDDDDDYD.."
    ], pal);
    // 下側の鉄板と黄色い細長ボディ＋揃った4本のギザギザ溝
    art(3, 12, [
      ".YYssYYYYYYssYY.",
      "LYkmhmkhmkhmkhYL",
      "LYkmkmkmkmkmkmYD",
      "LYkmhmkhmkhmkhYD",
      "LYDDDDDDDDDDDDYD",
      "YYrYYYYYYYYYYDYY",
      "DDdDDDDDDDDDDdDD"
    ], pal);

    // 縦溝の黒い細線4本を上蓋で真っすぐ揃える（網目にならぬよう均一な稜線）
    for (let y = 5; y <= 10; y++) {
      dot(6, y, "#241d30"); dot(7, y, "#78708e"); dot(8, y, "#423a56");
      dot(9, y, "#241d30"); dot(10, y, "#78708e"); dot(11, y, "#423a56");
      dot(12, y, "#241d30"); dot(13, y, "#78708e"); dot(14, y, "#423a56");
      dot(15, y, "#241d30"); dot(16, y, "#68607e");
    }
    // 下側の鉄板の4本溝も真っすぐ揃える
    for (let y = 13; y <= 15; y++) {
      dot(6, y, "#241d30"); dot(7, y, "#746c8a"); dot(8, y, "#403854");
      dot(9, y, "#241d30"); dot(10, y, "#746c8a"); dot(11, y, "#403854");
      dot(12, y, "#241d30"); dot(13, y, "#746c8a"); dot(14, y, "#403854");
      dot(15, y, "#241d30"); dot(16, y, "#68607e");
    }

    // 通電灯（左赤）・完了灯（右緑）
    dot(5, 17, "#ff685c");
    dot(16, 17, brightReady ? "#58f078" : "#34b054");
    dot(16, 16, brightReady ? "#c8ffd4" : "#58f078");
    if (brightReady && f % 6 < 3) dot(17, 16, "#ffffff");

    // 溝から昇る甘い香りの白い湯気（黒い鉄板の上に映える）
    steam(7, 11, 5, f, 0);
    steam(10, 11, 6, f, 1);
    steam(13, 11, 5, f, 2);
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
return electric_churro_iron_8bit;
},
function(){
const bamboo_tea_drying_hut_8bit = (() => {
  // 青竹で組んだ山の製茶小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    g: "#64be54", G: "#3a8c3c", d: "#22582c",
    T: "#c8964e", t: "#e4b86e", r: "#8c5c30", R: "#5e3a1e",
    k: "#382622", K: "#4d3830",
    L: "#8be05a", l: "#56b03e", h: "#c4f48c",
    s: "#8e8878", S: "#5e5a50",
    o: "#ff8c28", Y: "#ffe258",
    m: "#589c42", e: "#6e4e34"
  };

  const rows = [
    ".....GGGGGGGG.....",
    "...gTTTTTTTTTTg...",
    "..gTTTTtTTTTtTTg..",
    ".TTtTTtTTtTTTtTTT.",
    "TTtTTtTTtTTtTTtTTT",
    "rRrrGGGGGGGGGGrrRr",
    ".gGdKKKKKKKKKKdGg.",
    ".gdK...hLLh...Kdg.",
    ".gdK..LLLlLL..Kdg.",
    ".gdK..sSSSSs..Kdg.",
    ".ggK..SssssS..Kgg.",
    ".gdK..sSooSs..Kdg.",
    ".gdK..sSoYSs..Kdg.",
    ".gGR..sSYYss..RGg.",
    ".gGe..sSSSSs..eGg.",
    "mmGGGGGGGGGGGGGGmm",
    "eReeeeeeeeeeeeeeRe"
  ];

  function scene(f) {
    art(3, 3, rows, pal);
    // 焙炉の炎のゆらぎ
    const flick = f % 12;
    if (flick < 4) {
      px(11, 14, "#ffe258"); px(12, 14, "#ff8c28");
      px(11, 15, "#fff4a8"); px(12, 15, "#ffe258");
    } else if (flick < 8) {
      px(11, 14, "#ff8c28"); px(12, 14, "#ffe258");
      px(11, 15, "#ffe258"); px(12, 15, "#fff4a8");
      px(11, 16, "#ff8c28");
    } else {
      px(11, 14, "#ffd248"); px(12, 14, "#ffd248");
      px(11, 15, "#fff4a8"); px(12, 15, "#ff9e2c");
    }
    // 軒下から立ち昇るお茶の湯気（小屋の輪郭内に収めて淡い緑と白で表現）
    const streams = [
      { bx: 10, phase: 0 },
      { bx: 13, phase: 22 }
    ];
    for (const st of streams) {
      for (let k = 0; k < 5; k++) {
        const cycle = (k * 5 + Math.floor(f / 2) + st.phase) % 20;
        if (cycle >= 10) continue;
        const y = 9 - Math.floor(cycle / 2);
        const x = st.bx + (cycle % 4 < 2 ? 0 : (st.phase === 0 ? -1 : 1));
        if (y >= 4 && y <= 9) {
          dot(x, y, cycle < 4 ? "#dcf8c8" : "#f4fff0");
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
return bamboo_tea_drying_hut_8bit;
},
function(){
const dental_mouth_guard_8bit = (() => {
  // 歯を守る透明なマウスピース　12fps・48コマ
  const S = 24, N = 48;
  const K = "#162b4d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff", I: "#dff8ff", L: "#a6e6ff",
    M: "#5cbcf2", D: "#2a84c8", S: "#185492",
    C: "#387cb8"
  };

  // U字のくぼんだ歯溝を濃い水色にして、外縁と内縁の白いカーブを際立たせる
  const guardRows = [
    ".............WW...",
    "............WLLW..",
    "...........WLCCLW.",
    "..WW......WLCCCCW.",
    ".WLLW.....WLCCDLW.",
    ".WLCLW...WLCCDDMW.",
    ".WLCCLW..WLCCDMMS.",
    ".WLCCCLWWLLCDMMMS.",
    ".WMCCLLLLLLCCMMDS.",
    ".WMMMMIIIIIMMMMD..",
    "..WMMMMMMMMMMMDS..",
    "..WMMMMLLMMMMDS...",
    "...WDDDDDDDDDS....",
    "....SDDDDDDDS.....",
    "......SSSSS......."
  ];

  // 外壁の滑らかなU字カーブをゆっくり移動する白い光沢
  const sheenTrack = [
    [4, 10], [4, 12], [5, 14], [6, 15], [8, 16], [10, 17],
    [12, 17], [14, 16], [16, 15], [17, 13], [18, 11], [18, 9],
    [18, 7], [17, 6], [16, 7], [15, 9], [14, 11], [12, 12],
    [10, 12], [8, 12], [6, 11], [5, 10]
  ];

  function scene(f) {
    art(3, 5, guardRows, pal);

    const idx = Math.floor(f / 2) % sheenTrack.length;
    const [hx, hy] = sheenTrack[idx];
    const [px1, py1] = sheenTrack[(idx + sheenTrack.length - 1) % sheenTrack.length];
    const [nx1, ny1] = sheenTrack[(idx + 1) % sheenTrack.length];

    dot(px1, py1, "#c4f0ff");
    dot(hx, hy, "#ffffff");
    dot(nx1, ny1, "#e6faff");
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
return dental_mouth_guard_8bit;
},
function(){
const botanical_bonsai_master_8bit = (() => {
  // 小さな鋏で松を整える盆栽師　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#8be05a", G: "#46aa44", D: "#24662c",
    b: "#8c5c30", B: "#58361c",
    p: "#6b84a4", P: "#3e526c",
    w: "#f0f2f8", h: "#c2c9d6",
    s: "#f6c8a8", e: "#251728",
    c: "#348450", C: "#1e5638",
    t: "#4e5662", T: "#2e343e",
    x: "#d8e4ec", X: "#8c9ea8"
  };

  function scene(f) {
    // 鋏の開閉タイミング（36コマ中2回チョキンと切る）
    const snip1 = f >= 6 && f < 10;
    const snip2 = f >= 24 && f < 28;
    const snipping = snip1 || snip2;
    const bounce = (f >= 8 && f < 12) || (f >= 26 && f < 30) ? -1 : 0;

    // 左：卓上台と鉢（固定）
    art(2, 13, [
      ".ppppppp..",
      ".PPPPPPP..",
      "BBBBBBBBB.",
      ".bb...bb..",
      ".B.....B..",
      ".B.....B.."
    ], pal);

    // 左：松の幹と枝
    art(3, 8, [
      "..BB....",
      "...BB...",
      "...bB...",
      "..bbB...",
      "..bb...."
    ], pal);

    // 盆栽の葉の段（切る瞬間に少し弾む）
    art(2, 4 + bounce, [
      "..LLGG..",
      ".LGGGGL.",
      "..GGGG.."
    ], pal);
    art(2, 7 + (snipping ? 0 : 0), [
      "LLG.....",
      "GGGD...."
    ], pal);
    art(6, 7 + bounce, [
      "LLGG",
      "GGGD"
    ], pal);

    // 右：盆栽師（白髪・髭・深い緑の作務衣）
    art(13, 4, [
      "..wwwww.",
      ".whsshw.",
      ".wssesh.",
      ".wssssh.",
      ".wssssw.",
      "..hwwh..",
      ".Cccccc.",
      "ccCcccCc",
      ".Cccccc.",
      ".cCcccC.",
      "..CCCCC.",
      "..tt.tt.",
      "..tt.tt.",
      "..TT.TT.",
      ".TTT.TTT"
    ], pal);

    // 伸ばした腕と小さな鋏
    px(12, 10, "#348450");
    px(11, 10, "#f6c8a8");
    if (snipping) {
      px(10, 9, "#f8ffff");
      px(9, 8, "#d8e4ec");
      px(10, 8, "#b0c4d0");
      dot(10, 6, "#fff8a8");
      dot(8, 7, "#ffffff");
    } else {
      px(10, 9, "#f0f6fa");
      px(9, 8, "#d8e4ec");
      px(9, 10, "#9ab0be");
    }

    // 切られて落ちる小さな松の葉
    const fall = snip1 ? f - 7 : snip2 ? f - 25 : -1;
    if (f >= 7 && f < 16) {
      const k = f - 7;
      dot(9 - Math.floor(k / 4), 9 + k, k < 4 ? "#8be05a" : "#46aa44");
    } else if (f >= 25 && f < 34) {
      const k = f - 25;
      dot(9 - Math.floor(k / 4), 9 + k, k < 4 ? "#8be05a" : "#46aa44");
    } else if (fall >= 0) {
      dot(9, 9 + fall, "#8be05a");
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
return botanical_bonsai_master_8bit;
},
function(){
const silver_olive_branch_duo_8bit = (() => {
  // 緑と黒の実が付くオリーブの小枝　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251c22";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    s: "#e4f2e0", S: "#98be9a", d: "#587c5e",
    b: "#8c6a44", B: "#5e4228",
    g: "#c8ea4a", G: "#94c228", e: "#587e18",
    p: "#a470bc", P: "#643a7c", q: "#3a1e4c"
  };

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 0.55);
    const fruitBob = Math.round(Math.sin((f - 6) * Math.PI / 24) * 0.55);
    const shineStep = Math.floor(f / 12) % 4;

    // 銀色の細長い葉（右上・左上・中左）
    art(3 + sway, 3, [
      "........sSs...ss..",
      ".......SsdS..Ssd..",
      ".......dsS..dsS...",
      "..........b...ss..",
      ".sss.....b...Ssd..",
      "sSSsd...b...dSS...",
      ".dds...b...b......",
      "......b...b.......",
      ".....b...b........",
      "....b...B.........",
      "...b..............",
      "..b...............",
      ".B................"
    ], pal);

    // 左下の小枝に付く銀葉
    art(3 + sway, 10, [
      ".ss..",
      "sSSd.",
      ".dd.."
    ], pal);
    // 右上寄りの銀葉
    art(15 + sway, 6, [
      ".ss..",
      "sSSd.",
      ".dd.."
    ], pal);

    // 右上の小さな黄緑オリーブ
    art(15 + fruitBob, 10, [
      ".gG.",
      "gGGe",
      "GGee",
      ".ee."
    ], pal);

    // 左下の大きな黄緑オリーブ
    art(6 + fruitBob, 13, [
      "..gG..",
      ".gGGG.",
      "gGGGeG",
      "GGGGee",
      "Geeee.",
      ".eee.."
    ], pal);

    // 右下の艶やかな黒紫オリーブ
    art(11 + fruitBob, 14, [
      "..pP..",
      ".pPPP.",
      "pPPPqP",
      "PPPPqq",
      "PPqqq.",
      ".qqq.."
    ], pal);

    // 艶やかな実の白い光沢（穏やかに揺れる）
    const sy = shineStep === 1 || shineStep === 2 ? 0 : 1;
    dot(8 + fruitBob, 14 + sy, "#ffffff");
    dot(13 + fruitBob, 15 + sy, "#ffffff");
    dot(16 + fruitBob, 11, "#f2ffd4");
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
return silver_olive_branch_duo_8bit;
},
function(){
const hot_peppermint_cocoa_8bit = (() => {
  // 赤白杖飴を添えたミントココア　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff", c: "#cce2ee",
    R: "#e23644", r: "#b02032",
    G: "#2a8458", g: "#48ac78", D: "#185438",
    m: "#9ed6b4", b: "#582a1a", B: "#3a1a10",
    l: "#76d868", d: "#369440", s: "#f6fff8"
  };

  function scene(f) {
    const bob = Math.sin(f * Math.PI / 12) > 0.55 ? -1 : 0;

    // 赤白縞の飴杖（マグの右上へ突き出す）
    art(12, 3, [
      "...RRR..",
      "..WWWWW.",
      "..RR.RR.",
      "..WW.WW.",
      ".RR..rr.",
      ".WW.....",
      ".RR.....",
      ".WW....."
    ], pal);

    // 深い緑のマグカップと持ち手
    art(4, 10, [
      "bBBBBBBBBBb...",
      "gGGGGGGGGGG...",
      "gGGGGGGGGGDGGG",
      "gGGGmGmGGGDG.G",
      "gGGGGsGGGGDG.G",
      "gGGGmGmGGGDGGG",
      "gGGGGGGGGGD...",
      "gGGGGGGGGGD...",
      "mmmmmmmmmmm...",
      "gGGGGGGGGGD...",
      ".DDDDDDDDD...."
    ], pal);

    // 白いホイップクリームとミントの葉（ほわんと揺れる）
    art(5, 6 + bob, [
      "...WW....",
      "..WWWW...",
      ".WWRWWc..",
      "ldWWWWWc.",
      "WWWWWWcc."
    ], pal);
    // カップ縁に馴染む下のクリーム段（途切れ防止）
    art(5, 10, [
      "cWWWWWWWWcc"
    ], pal);
    // ちょこんと乗った赤い粒
    dot(9, 7 + bob, "#e23644");

    // 立ち昇る甘い白い湯気
    const st = [
      { bx: 5, phase: 0 },
      { bx: 8, phase: 24 }
    ];
    for (const s of st) {
      for (let k = 0; k < 4; k++) {
        const cyc = (k * 4 + Math.floor(f / 2) + s.phase) % 16;
        if (cyc >= 8) continue;
        const y = 7 - Math.floor(cyc / 2);
        const x = s.bx + (cyc % 4 < 2 ? 0 : -1);
        if (y >= 2 && y <= 7 && x >= 2) {
          dot(x, y, cyc < 3 ? "#d8f2ff" : "#ffffff");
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
return hot_peppermint_cocoa_8bit;
}
]);
