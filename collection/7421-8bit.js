window.pixelBatch("7421-8bit",[
function(){
const thread_spool_spider_8bit = (() => {
  // 虹色糸を紡ぐ木製糸巻きグモ　12fps・48コマ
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    w: "#e6be8a",
    W: "#bd8854",
    m: "#8a562d",
    M: "#54311b",
    h: "#ff7a7a",
    r: "#e03a3a",
    R: "#ab1f2d",
    d: "#701124",
    e: "#251728",
    p: "#ffb3c6"
  };

  const spool = [
    ".wwwwwwwww.",
    "wWWWMMMWWWm",
    "WWmmmmmmmWM",
    ".hrrrrrrrR.",
    ".rreRRreRR.",
    ".rpRrerRpR.",
    ".hrrrrrrrR.",
    ".RRRRRRRRd.",
    ".wwwwwwwww.",
    "wWWWWWWWWWm",
    ".mmmmMMMMM."
  ];

  function leg(x, y, c) {
    px(x, y, c);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    const bob = (f >= 12 && f < 24) || (f >= 36) ? 1 : 0;
    const alt = Math.floor(f / 6) % 2;

    // 8本の脚（左右4本ずつ）をぴょこぴょこ動かす
    const l1 = alt ? 0 : 1;
    const l2 = alt ? 1 : 0;
    // 左側4本
    leg(5, 6 + l1, "#9c6638"); leg(4, 7 + l1, "#9c6638"); leg(3, 8 + l1, "#6e4120");
    leg(5, 8 + l2, "#9c6638"); leg(4, 9 + l2, "#6e4120"); leg(3, 10 + l2, "#452613");
    leg(5, 10 + l1, "#9c6638"); leg(4, 11 + l1, "#6e4120"); leg(4, 12 + l1, "#452613");
    leg(6, 12 + l2, "#6e4120"); leg(5, 13 + l2, "#452613");
    // 右側4本
    leg(17, 6 + l2, "#9c6638"); leg(18, 7 + l2, "#9c6638"); leg(19, 8 + l2, "#6e4120");
    leg(17, 8 + l1, "#9c6638"); leg(18, 9 + l1, "#6e4120"); leg(19, 10 + l1, "#452613");
    leg(17, 10 + l2, "#9c6638"); leg(18, 11 + l2, "#6e4120"); leg(18, 12 + l2, "#452613");
    leg(16, 12 + l1, "#6e4120"); leg(17, 13 + l1, "#452613");

    // 糸巻き胴体
    art(6, 3 + bob, spool, pal);

    // まばたき
    if (f >= 28 && f < 31) {
      px(9, 7 + bob, "#e03a3a");
      px(13, 7 + bob, "#e03a3a");
      px(9, 8 + bob, "#251728");
      px(13, 8 + bob, "#251728");
    }

    // 糸先と虹色にきらめく星
    const threadX = 11;
    const ty0 = 14 + bob;
    for (let y = ty0; y <= 17; y++) dot(threadX, y, y % 2 === 0 ? "#ffffff" : "#b8cbe6");
    const rainbow = ["#fff8a6", "#ff99cc", "#9cf2ff", "#ffd24a"];
    const starC = rainbow[Math.floor(f / 6) % 4];
    const starCore = f % 12 < 6 ? "#ffffff" : "#fff8a6";
    px(11, 18, starC);
    px(10, 19, starC);
    px(11, 19, starCore);
    px(12, 19, starC);
    px(11, 20, "#ffd24a");

    // 糸のきらめき粒
    if (f % 16 < 6) dot(14, 19, "#9cf2ff");
    else if (f % 16 >= 8 && f % 16 < 14) dot(8, 18, "#ff99cc");

    flush();
    return canvas;
  };
})();
return thread_spool_spider_8bit;
},
function(){
const leather_falconer_glove_8bit = (() => {
  // 鷹が止まる厚革の肘丈手袋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261614";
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    h: "#cf844c",
    m: "#9e5930",
    M: "#733b20",
    d: "#4a2316"
  };

  // 左下の広い袖口→右上の親指と指先をくっきり造形
  const glove = [
    "...........hm.hm..",
    "..........hMmhmM..",
    "..........mmdhmmd.",
    ".........hmdhmmMd.",
    "........hmmmdMMd..",
    ".......hmmmMMmMd..",
    "......hmmmMMmMd...",
    ".....hmmMMdMMMd...",
    "....hmmMMdMMMd....",
    "...hmmMMdMMMd.....",
    "..hmmMMdMMMd......",
    ".hmmMMdMMMd.......",
    "hmmMMdMMMd........",
    "hmMMMMMMd.........",
    "hMdMMMMd..........",
    ".hdddd............"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 厚革の肘丈手袋（左下袖口→右上指先）
    art(3, 3, glove, pal);

    // 真鍮の鳩目を茶色の縫い線上に等間隔配置
    const eyeIdx = Math.floor(f / 12) % 4;
    const eyes = [[8, 13], [9, 12], [10, 11], [11, 10]];
    for (let i = 0; i < eyes.length; i++) {
      const [ex, ey] = eyes[i];
      px(ex, ey, i === eyeIdx ? "#fff6b8" : "#d9a232");
    }

    // 手首の赤い房がゆらりと揺れる
    const sway = f < 12 ? 0 : f < 24 ? 1 : f < 36 ? 0 : -1;
    px(12, 11, "#ffe88a");
    px(12, 12, "#d9a232");
    px(12 + sway, 13, "#ff6b6b");
    px(11 + sway, 14, "#ff6b6b");
    px(12 + sway, 14, "#d92736");
    px(13 + sway, 14, "#8f1325");
    px(11 + sway, 15, "#d92736");
    px(12 + sway, 15, "#ff6b6b");
    px(13 + sway, 15, "#8f1325");
    px(11 + sway, 16, "#8f1325");
    px(12 + sway, 16, "#d92736");
    px(13 + sway, 16, "#8f1325");
    px(12 + sway, 17, "#8f1325");

    // 頑丈な革の艶が光る
    const shine = f % 24;
    if (shine < 12) {
      const sx = 5 + Math.floor(shine / 2);
      const sy = 15 - Math.floor(shine / 2);
      px(sx, sy, "#f0b27a");
    } else if (shine >= 14 && shine < 19) {
      dot(16, 2, "#fff6b8");
    }

    flush();
    return canvas;
  };
})();
return leather_falconer_glove_8bit;
},
function(){
const cocoa_nama_chocolate_8bit = (() => {
  // ココアを纏う四角い生チョコレート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241417";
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    h: "#b07654",
    c: "#875238",
    C: "#5c3322",
    d: "#3b1d17",
    D: "#291412"
  };

  // くっきり溝が入った3x3（九粒）の四角い生チョコ
  const choco = [
    "........hh........",
    "......hhcchh......",
    ".....hchDDhCh.....",
    "...hhDhcDhcDhhh...",
    "..hchDhhDhhhDhCh..",
    ".hchDDhcDhchDDhCh.",
    "hchDhcDDhhDDhchDh.",
    "CDdhchDDhhDDhcCCD.",
    "CCCDhchDhhDhchDCD.",
    ".CDdCCDDhhDDCCCDd.",
    "..DDCDdCDdCDdCDd..",
    "...CDdCCDDCCDDd...",
    "....dDDCDdCDDd....",
    ".....dDDdDDDd....."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 九粒の生チョコレート
    art(3, 7, choco, pal);

    // 銀のミニフォーク（くっきり二本歯・そっと揺れる）
    const tilt = f < 16 ? 0 : f < 32 ? 1 : 0;
    const tx = 13 + tilt;
    px(11, 10, "#9db0c7");
    px(12, 9, "#ffffff");
    px(13, 10, "#6c8099");
    px(13, 9, "#d6e3f0");
    px(12, 8, "#ffffff");
    px(13, 8, "#d6e3f0");
    px(13 + tilt, 7, "#9db0c7");
    px(tx, 6, "#ffffff");
    px(tx + 1, 5, "#d6e3f0");
    px(tx + 1, 4, "#ffffff");
    px(tx + 2, 3, "#d6e3f0");
    px(tx + 2, 2, "#8c9eb5");

    // ココア表面の静かな艶
    const sheen = f % 24;
    if (sheen < 6) {
      px(11, 8, "#e0ae89");
      px(12, 8, "#ffffff");
    } else if (sheen >= 8 && sheen < 14) {
      px(6, 12, "#d9a47e");
      px(9, 13, "#c28c69");
    } else if (sheen >= 16 && sheen < 22) {
      px(15, 13, "#d9a47e");
    }

    // 銀ピックのきらめき
    if (f >= 6 && f < 14) dot(16 + tilt, 3, "#ffffff");
    else if (f >= 30 && f < 38) dot(10, 4, "#ffffff");

    flush();
    return canvas;
  };
})();
return cocoa_nama_chocolate_8bit;
},
function(){
const wooden_clothes_pegs_bag_8bit = (() => {
  // 洗濯ばさみが覗く布製ピンチ袋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b2033";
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    h: "#ffffff",
    b: "#3b5d94",
    B: "#263f6b",
    n: "#18294a",
    w: "#fffdf7",
    c: "#dce6f2",
    s: "#adc0d6",
    p: "#f2cc94",
    P: "#cf995b",
    r: "#966435",
    d: "#69401f"
  };

  const bagTop = [
    "...bbbbbb...",
    "..bBbhbhBb..",
    "..bBpPrpBb..",
    "..npPrpPrn.."
  ];

  const bagBody = [
    ".bpPrdPrpPrb",
    "wbPprPprPprw",
    "wBwwbBwwbBwc",
    "wBwwbBwwbBwc",
    "wBwwbBwwbBwc",
    "wBwwbBwwbBwc",
    "wBwwbBwwbBwc",
    "cnccBBccBBcs",
    ".nnssnnssnn."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 風で袋全体がゆったり左右へ揺れ動く（フックは固定）
    const sway = f < 12 ? 0 : f < 24 ? 1 : f < 36 ? 0 : -1;

    // 銀色のハンガーフック
    px(11, 2, "#ffffff");
    px(12, 2, "#c4d3e6");
    px(10, 3, "#c4d3e6");
    px(13, 3, "#7a90ab");
    px(12, 4, "#c4d3e6");
    px(11, 5, "#7a90ab");
    px(11 + (sway > 0 ? 1 : 0), 6, "#c4d3e6");

    // 紺色ストライプ布袋と木製ピンチ
    art(6 + sway, 6, bagTop, pal);
    art(6 + sway, 10, bagBody, pal);

    // 袋口のピンチの頭がちょこっと動く
    if (sway !== 0) {
      px(8 + sway, 8, "#f2cc94");
      px(14 + sway, 8, "#cf995b");
    }

    // そよ風の小さな軌跡
    if (f >= 14 && f < 22) {
      dot(3, 12, "#dce6f2");
      dot(4, 13, "#adc0d6");
    } else if (f >= 38 && f < 46) {
      dot(20, 12, "#dce6f2");
      dot(19, 13, "#adc0d6");
    }

    flush();
    return canvas;
  };
})();
return wooden_clothes_pegs_bag_8bit;
},
function(){
const guild_bounty_pin_board_8bit = (() => {
  // 赤い画びょうの手配書アイコンUI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#26181c";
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    h: "#fff6de",
    p: "#ebd6ad",
    P: "#c9a977",
    t: "#967549",
    f: "#6e4e33",
    d: "#3d261a",
    s: "#8a6640",
    R: "#ff5959",
    r: "#cc2432",
    k: "#821222"
  };

  // 文字なし羊皮紙＋角シルエット＋丸い封蝋
  const poster = [
    "hhppppppppppP",
    "hpfffffffffpP",
    "hpfphshshpfpP",
    "hpfppdddppfpP",
    "hpfppdddppfpP",
    "hpfpdddddpfpP",
    "hpfddddddpfpP",
    "hpfffffffffpP",
    "hpppddddddppP",
    "hpRrppdddppPt",
    "hRRrkpsssppPt",
    "hpRrkppppPptt",
    "ppPPppppPPpt.",
    "PPPPPPPPPPt.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 羊皮紙本体
    art(5, 6, poster, pal);

    // 紙の右下隅が風にわずかに揺れる
    const curl = (f >= 24 && f < 40) ? 1 : 0;
    if (curl) {
      px(17, 17, "#ebd6ad");
      px(16, 18, "#fff6de");
      px(17, 18, "#967549");
    } else {
      px(16, 18, "#c9a977");
      px(15, 19, "#967549");
    }

    // 赤い画びょうがぽんと弾む
    const pinLift = (f === 6 || f === 7 || f === 8) ? -1 : 0;
    const py = 3 + pinLift;
    px(10, py, "#ff7a7a");
    px(11, py, "#ff7a7a");
    px(12, py, "#e02b36");
    px(10, py + 1, "#ff5959");
    px(11, py + 1, "#e02b36");
    px(12, py + 1, "#911424");
    px(11, py + 2, "#911424");
    px(11, py + 3, "#c9d6e8");
    if (pinLift < 0) px(11, 6, "#967549");

    // 封蝋と画びょうの艶
    if (f >= 14 && f < 22) px(7, 16, "#ffb3b3");
    if (f >= 4 && f < 10) dot(14, 2, "#fff6de");

    flush();
    return canvas;
  };
})();
return guild_bounty_pin_board_8bit;
},
function(){
const wooden_rope_fid_spike_8bit = (() => {
  // 木製フィド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#23151e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#fffdf2",
    w0: "#421f12", w1: "#693218", w2: "#944b22", w3: "#bf6a30", w4: "#e39146", w5: "#f7c16c", w6: "#ffe6a8",
    b0: "#5c3a12", b1: "#9c6b1c", b2: "#d9a436", b3: "#f7d66a", b4: "#fff6be",
    r0: "#473422", r1: "#695036", r2: "#8f704c", r3: "#b59469", r4: "#d6b98b", r5: "#edd8b0",
    G: "#fff1a8"
  };
  const WOOD = [C.w0, C.w1, C.w2, C.w3, C.w4, C.w5, C.w6];
  const BRASS = [C.b0, C.b1, C.b2, C.b3, C.b4];
  const ROPE = [C.r0, C.r1, C.r2, C.r3, C.r4, C.r5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }
  function tone(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }
  function rope(pts, rad, ph, dim) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const steps = Math.max(2, Math.ceil(len * 2));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = x0 + dx * t, cy = y0 + dy * t;
        for (let k = -rad; k <= rad; k += 0.5) {
          const u = k / rad;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const strand = Math.sin((s + t) * 4.5 + u * 2.2 + ph);
          const lum = (0.35 + 0.4 * z - 0.28 * u) * (dim ? 0.65 : 1) + (strand > 0.35 ? 0.22 : strand < -0.5 ? -0.22 : 0);
          px(cx + nx * k, cy + ny * k, tone(ROPE, lum));
        }
      }
    }
  }
  function drawFid(shift, ph) {
    const sx = 4 + shift * 0.45, sy = 19 - shift * 0.45;
    const ex = 19 + shift * 0.45, ey = 4 - shift * 0.45;
    const dx = ex - sx, dy = ey - sy;
    const L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L;
    part(() => {
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        let r;
        if (t < 0.14) r = 2.0 + t * 2.2;
        else if (t < 0.26) r = 2.4;
        else if (t < 0.36) r = 2.7;
        else r = 2.4 * Math.pow(1 - (t - 0.36) / 0.64, 0.85) + 0.35;
        const cx = sx + dx * t, cy = sy + dy * t;
        for (let k = -r; k <= r; k += 0.45) {
          const u = k / Math.max(0.5, r);
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const base = 0.22 + 0.56 * z - 0.32 * u;
          if (t >= 0.26 && t < 0.36) {
            const sh = Math.exp(-Math.pow((u + 0.3 - 0.25 * Math.sin(ph)) * 2.6, 2)) * 0.42;
            px(cx + nx * k, cy + ny * k, tone(BRASS, base * 0.85 + sh));
          } else {
            const ang = Math.asin(Math.max(-1, Math.min(1, u))) + ph;
            const gr = Math.sin(t * 20 + ang * 1.8) > 0.5 ? -0.18 : 0;
            const sh = Math.exp(-Math.pow((u + 0.35 + 0.22 * Math.sin(ph)) * 2.5, 2)) * 0.36;
            px(cx + nx * k, cy + ny * k, tone(WOOD, base + gr + sh));
          }
        }
      }
      px(ex, ey, C.w6);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const shift = Math.sin(ph) * 0.7;
    const open = Math.sin(ph) * 0.45;
    main = new Array(S * S).fill("");

    // 背面の太い麻縄
    part(() => {
      rope([[4, 7], [9, 6 - open], [14, 10], [18, 17]], 1.4, 0.4, true);
      rope([[8, 17], [13, 19 + open], [18, 17]], 1.2, 1.8, true);
    });

    // 主役の木製フィド
    drawFid(shift, ph);

    // 手前でフィドを跨ぐ太い麻縄
    part(() => {
      rope([[6, 8], [10, 12 + open], [14, 16], [17, 18]], 1.45, 2.2, false);
    });

    // 尖端と口金のきらり
    const t1 = (f + 4) % 48;
    if (t1 < 8) {
      const tx = Math.round(18 + shift * 0.4), ty = Math.round(5 - shift * 0.4);
      main[ty * S + tx] = C.W;
      if (t1 >= 2 && t1 <= 4) {
        if (main[(ty - 1) * S + tx]) main[(ty - 1) * S + tx] = C.G;
        if (main[ty * S + tx - 1]) main[ty * S + tx - 1] = C.G;
      }
    }
    const t2 = (f + 26) % 48;
    if (t2 >= 2 && t2 <= 5) {
      const bx = Math.round(8 + shift * 0.4), by = Math.round(14 - shift * 0.4);
      main[by * S + bx] = C.b4;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return wooden_rope_fid_spike_8bit;
},
function(){
const iced_osmanthus_oolong_8bit = (() => {
  // 金木犀が浮かぶ黄金の烏龍茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#231824";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#ffffff",
    g0: "#6a8ca8", g1: "#9abdd6", g2: "#cce7f5", g3: "#eaf7ff",
    t0: "#7d3808", t1: "#a8540b", t2: "#cf7612", t3: "#ea9d1e", t4: "#f8c13b", t5: "#ffe16f", t6: "#fff2b0",
    i0: "#c48f2e", i1: "#f0cf70", i2: "#fff0b5", i3: "#fffbe6",
    o0: "#8f2405", o1: "#cc4308", o2: "#f56e12", o3: "#ffb538",
    l0: "#294d26", l1: "#427535", l2: "#6ea34e"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }
  function halfW(y) {
    return 6.2 - ((y - 4) / 16) * 1.4;
  }
  function flower(x, y, big) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, big ? C.o3 : C.o2);
    px(x + 1, y, C.o1);
    if (big) { px(x - 1, y, C.o2); px(x, y - 1, C.o3); px(x, y + 1, C.o0); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const cx = 11.2;
    main = new Array(S * S).fill("");

    // 右下の小さな金木犀の葉
    part(() => {
      px(17, 18, C.l0); px(18, 18, C.l1); px(19, 17, C.l2); px(18, 17, C.l1);
      px(18, 19, C.l0); px(19, 18, C.l1);
    });

    // グラス本体
    part(() => {
      // 上の口と上部ガラス
      for (let y = 4; y <= 7; y++) {
        const hw = halfW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = Math.abs((x - cx) / hw);
          px(x, y, u > 0.78 ? C.g1 : y === 4 ? C.g2 : C.g3);
        }
      }
      // 黄金色の冷たい烏龍茶
      const surf = 7 + (Math.sin(ph) > 0.5 ? 1 : 0);
      for (let y = surf; y <= 17; y++) {
        const hw = halfW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const d = (y - surf) / (17 - surf);
          let col = C.t3;
          if (y === surf) col = C.t6;
          else if (d < 0.35) col = Math.abs(u) > 0.72 ? C.t3 : C.t5;
          else if (d < 0.68) col = Math.abs(u) > 0.74 ? C.t2 : u < -0.15 ? C.t4 : C.t3;
          else col = Math.abs(u) > 0.68 ? C.t0 : C.t2;
          px(x, y, col);
        }
      }
      // 厚いクリアガラスの底
      for (let y = 18; y <= 19; y++) {
        const hw = halfW(y);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = Math.abs((x - cx) / hw);
          px(x, y, y === 18 ? (u < 0.55 ? C.g2 : C.g1) : (u < 0.45 ? C.g3 : C.g0));
        }
      }
      // 揺れる氷キューブ
      const b1 = Math.round(Math.sin(ph) * 0.7);
      const b2 = Math.round(Math.sin(ph + 2.4) * 0.7);
      // 左上の氷
      px(8, 9 + b1, C.i3); px(9, 9 + b1, C.i2); px(8, 10 + b1, C.i2); px(9, 10 + b1, C.i1); px(10, 10 + b1, C.i0);
      px(8, 11 + b1, C.i1); px(9, 11 + b1, C.i0);
      // 右上の氷
      px(13, 10 + b2, C.i3); px(14, 10 + b2, C.i2); px(13, 11 + b2, C.i1); px(14, 11 + b2, C.i0);
      // 下の氷
      px(10, 14 - b1, C.i2); px(11, 14 - b1, C.i3); px(11, 15 - b1, C.i1); px(12, 15 - b1, C.i0);

      // 浮かんでくるりと揺れる金木犀の花粒
      flower(9 + Math.cos(ph) * 1.1, 7 + Math.sin(ph) * 0.4, false);
      flower(13 + Math.cos(ph + 2.1) * 1.2, 8 + Math.sin(ph + 2.1) * 0.5, false);
      flower(11 + Math.sin(ph + 1.0) * 1.2, 12 + Math.cos(ph + 1.0) * 0.5, false);
      flower(8 + Math.sin(ph + 3.2) * 0.7, 15 + Math.cos(ph + 3.2) * 0.5, false);

      // 左側のガラス縦光沢＆縁リム
      for (let y = 5; y <= 18; y++) {
        const hw = halfW(y);
        px(cx - hw, y, C.g1);
        px(cx + hw, y, C.g0);
        if (y >= 6 && y <= 17 && y !== 13) px(cx - hw + 1.4, y, y < 12 ? C.W : C.g3);
      }
      // 口の白い艶
      for (let x = 6; x <= 16; x++) {
        px(x, 4, x > 8 && x < 14 ? C.W : C.g2);
      }
      // 滑る結露のしずく
      const dy = 9 + Math.floor(((f / N) * 8));
      px(16, dy, C.g3);
    });

    // 右下にそっと落ちた金木犀一輪
    part(() => flower(17, 16, true));

    // きらめき
    const sp = (f + 10) % 24;
    if (sp >= 2 && sp <= 5) {
      const i = 6 * S + 7;
      main[i] = C.W;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return iced_osmanthus_oolong_8bit;
},
function(){
const vintage_hall_cane_stand_8bit = (() => {
  // 銅板飾りの木製ステッキ立て　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f131a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    W: "#fffdf2",
    m0: "#2a1612", m1: "#3e2119", m2: "#572f22", m3: "#73412e", m4: "#91573c", m5: "#b0714f",
    c0: "#4f1f14", c1: "#78321b", c2: "#a64a26", c3: "#cf6b38", c4: "#ea9452", c5: "#f9c07c", c6: "#ffebc2",
    b1: "#a67122", b2: "#e0ac3c", b3: "#ffea8a",
    d0: "#160d10", d1: "#291819"
  };
  const COP = [C.c0, C.c1, C.c2, C.c3, C.c4, C.c5, C.c6];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sweep = -6 + (f / N) * 26;
    main = new Array(S * S).fill("");

    part(() => {
      // 上口の台形木枠＆四分割の仕切り
      rect(6, 4, 12, 1, C.m5);
      rect(5, 5, 14, 3, C.m3);
      rect(6, 5, 12, 2, C.d0);
      // 十字の四分割仕切り（明るくはっきり）
      rect(11, 5, 2, 2, C.m5);
      rect(6, 6, 12, 1, C.m4);
      px(11, 6, C.c5); px(12, 6, C.m3);
      // 左・右の上枠斜面
      px(5, 5, C.m4); px(18, 5, C.m2);
      px(5, 6, C.m4); px(18, 6, C.m1);

      // 四隅の真鍮擬宝珠
      px(5, 4, f >= 8 && f < 16 ? C.W : C.b3);
      px(18, 4, f >= 26 && f < 34 ? C.W : C.b2);

      // 本体木枠
      rect(5, 8, 14, 11, C.m2);
      rect(5, 8, 2, 11, C.m3);
      rect(5, 8, 1, 11, C.m4);
      rect(17, 8, 2, 11, C.m1);
      rect(18, 8, 1, 11, C.m0);
      // 上下モールディング桟
      rect(5, 8, 14, 1, C.m5);
      rect(5, 9, 14, 1, C.m0);
      rect(5, 17, 14, 1, C.m4);
      rect(5, 18, 14, 1, C.m0);

      // 打ち出し銅板レリーフパネル (x: 7..16, y: 10..16)
      for (let y = 10; y <= 16; y++) {
        for (let x = 7; x <= 16; x++) {
          const dx = Math.abs(x - 11.5), dy = Math.abs(y - 13);
          let h = 0.25;
          if (x === 7 || x === 16 || y === 10 || y === 16) h = 0.56;
          else if (dx + dy <= 1.6) h = 0.86;
          else if (Math.abs(dx + dy - 2.9) < 0.7) h = 0.72;
          else if ((x === 8 || x === 15) && (y === 11 || y === 15)) h = 0.65;
          const diag = (x - 7) + (y - 10) * 0.8;
          const sh = Math.exp(-Math.pow((diag - sweep) / 2.2, 2)) * 0.6;
          const lum = h + sh * (0.5 + h * 0.6) - (x - 7) * 0.025;
          const idx = Math.max(0, Math.min(COP.length - 1, Math.floor(lum * COP.length)));
          px(x, y, COP[idx]);
        }
      }
      // 四隅の銅鋲
      px(7, 10, C.c6); px(16, 10, C.c5); px(7, 16, C.c5); px(16, 16, C.c4);

      // 下の受け皿縁と左右の木脚
      rect(7, 19, 10, 1, C.c2);
      px(11, 19, C.c3); px(12, 19, C.c3);
      rect(5, 19, 2, 2, C.m1); px(5, 19, C.m3);
      rect(17, 19, 2, 2, C.m0); px(17, 19, C.m2);
    });

    // 光沢が中央を通過する瞬間にきらり
    const g = (f - 19 + N) % N;
    if (g >= 0 && g < 6) {
      main[13 * S + 11] = C.W;
      if (g >= 1 && g <= 3) main[12 * S + 11] = C.c6;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return vintage_hall_cane_stand_8bit;
},
function(){
const bioluminescent_tide_bay_8bit = (() => {
  // 青白い波が打ち寄せる夜の砂浜　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const C = {
    K: "#0a0e1d",
    fHi: "#2b3e66", fLo: "#10172b",
    s0: "#050814", s1: "#091026", s2: "#0f1c3d", s3: "#162954",
    st1: "#a8c8ff", st2: "#f2f8ff",
    mn0: "#a8d0f8", mn1: "#dff0ff", mn2: "#ffffff",
    r0: "#070b18", r1: "#121a30",
    o0: "#071329", o1: "#0c2142", o2: "#12335e",
    d0: "#0d1324", d1: "#162038", d2: "#1e2b45", d3: "#1a3c59",
    b0: "#0d4f8a", b1: "#1687c9", b2: "#38c4f5", b3: "#8aefff", b4: "#e3ffff"
  };

  // 外枠 20x20（x: 2..21, y: 2..21）、占有率 83.3%、端接触ゼロ
  const X0 = 3, X1 = 20, Y0 = 3, Y1 = 20;
  function inCard(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const cx = (x === X0 || x === X1);
    const cy = (y === Y0 || y === Y1);
    return !(cx && cy);
  }
  const STARS = [
    [5, 5, 0], [8, 4, 12], [11, 6, 24], [6, 7, 36], [13, 4, 18]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const out = new Array(S * S).fill("");

    // 1px 濃紺アウトライン枠
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      for (let x = X0 - 1; x <= X1 + 1; x++) {
        if (inCard(x, y)) continue;
        if (inCard(x - 1, y) || inCard(x + 1, y) || inCard(x, y - 1) || inCard(x, y + 1)) {
          out[y * S + x] = C.K;
        }
      }
    }

    const w1 = Math.sin(ph) * 1.15;
    const w2 = Math.sin(ph - 1.9) * 0.95;
    const glow1 = 0.55 + 0.45 * Math.cos(ph - 0.5);
    const glow2 = 0.45 + 0.45 * Math.cos(ph - 2.4);

    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inCard(x, y)) continue;
        const nx = (x - X0) / (X1 - X0);
        let col = C.s0;

        if (y < 10) {
          col = y < 5 ? C.s0 : y < 7 ? C.s1 : y < 9 ? C.s2 : C.s3;
          // 左右の岬シルエット
          const lRidge = 10 - Math.max(0, 2.5 - (x - X0) * 0.7);
          const rRidge = 10 - Math.max(0, 2.2 - (X1 - x) * 0.7);
          if (y >= lRidge || y >= rRidge) col = y === Math.floor(Math.min(lRidge, rRidge)) ? C.r1 : C.r0;
        } else {
          // 湾の弧を描く浜辺
          const base = 16.0 + (1 - nx) * 2.2 - Math.sin(nx * Math.PI) * 1.6;
          const crest1 = base - 0.8 + w1 + Math.sin(x * 0.5 + ph) * 0.35;
          const crest2 = base - 3.6 + w2 + Math.sin(x * 0.6 - ph) * 0.3;

          if (y > crest1 + 0.65) {
            const sd = y - crest1;
            if (sd < 1.8 && glow1 > 0.45) col = C.d3;
            else col = y > 18 ? C.d0 : y > 16 ? C.d1 : C.d2;
            if ((x * 5 + y * 3) % 13 === 0 && sd < 3.0) {
              col = (x + y + Math.floor(f / 6)) % 2 === 0 ? C.b3 : C.b1;
            }
          } else if (Math.abs(y - crest1) <= 0.65) {
            col = glow1 > 0.62 ? C.b4 : glow1 > 0.4 ? C.b3 : C.b2;
          } else if (y > crest2 + 0.65) {
            col = (crest1 - y) < 1.2 ? C.b1 : C.o2;
          } else if (Math.abs(y - crest2) <= 0.62) {
            col = glow2 > 0.55 ? C.b3 : C.b2;
          } else {
            const rip = Math.sin(y * 1.2 - ph * 2 + x * 0.4);
            col = y < 12 ? (rip > 0.65 ? C.o2 : C.o0) : (rip > 0.5 ? C.b0 : C.o1);
            // 月光の道
            if (Math.abs(x - 16) <= (y < 12 ? 1 : 2) && (x + y + Math.floor(f / 4)) % 3 === 0) {
              col = C.mn0;
            }
          }
        }

        // フレーム内縁ベベル
        if (!inCard(x, y - 1) || !inCard(x - 1, y)) col = C.fHi;
        else if (!inCard(x, y + 1) || !inCard(x + 1, y)) col = C.fLo;

        out[y * S + x] = col;
      }
    }

    // 三日月
    out[5 * S + 16] = C.mn2; out[5 * S + 17] = C.mn0;
    out[6 * S + 15] = C.mn2; out[6 * S + 16] = C.mn1;
    out[7 * S + 16] = C.mn2; out[7 * S + 17] = C.mn0;

    // 瞬く星
    for (const [sx, sy, off] of STARS) {
      const t = (f + off) % N;
      out[sy * S + sx] = t < 12 ? C.st2 : C.st1;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bioluminescent_tide_bay_8bit;
},
function(){
const spine_sacrum_tailbone_8bit = (() => {
  // 美しい曲線の尾てい骨　12fps・48コマ
  const S = 24, N = 48;
  const K = "#231c2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], tmp = [];

  const C = {
    b0: "#5f5d7a", b1: "#82809e", b2: "#a8a6c0", b3: "#cccae0", b4: "#e6e4f0", b5: "#f7f4f8", b6: "#fffdf9",
    h0: "#2d2740", h1: "#494261",
    P: "#fff2d6"
  };
  const BONE = [C.b0, C.b1, C.b2, C.b3, C.b4, C.b5, C.b6];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) tmp[y * S + x] = c;
  }
  function part(fn, edge = K) {
    tmp = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
  }
  function tone(v) {
    return BONE[Math.max(0, Math.min(BONE.length - 1, Math.floor(v * BONE.length)))];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.55;
    const sheenY = 4 + (f / N) * 18;
    main = new Array(S * S).fill("");

    // 下に連なる小さな尾骨3節
    const segs = [
      { y: 15, hw: 2.2 },
      { y: 17, hw: 1.5 },
      { y: 19, hw: 0.9 }
    ];
    for (let i = segs.length - 1; i >= 0; i--) {
      const s = segs[i];
      const dx = Math.sin(ph - i * 0.55) * (0.4 + i * 0.35);
      part(() => {
        for (let x = Math.round(11.5 + dx - s.hw); x <= Math.round(11.5 + dx + s.hw); x++) {
          const u = (x - (11.5 + dx)) / Math.max(0.8, s.hw);
          const sh = Math.exp(-Math.pow((s.y - sheenY) / 1.8, 2)) * 0.28;
          px(x, s.y, tone(0.68 - u * 0.28 - i * 0.08 + sh));
        }
      });
    }

    // 逆三角形の仙骨本体
    part(() => {
      // 上の2つの関節突起（角）＋優雅にくびれた上面
      px(8 + sway, 3, C.b5); px(9 + sway, 3, C.b3);
      px(14 + sway, 3, C.b4); px(15 + sway, 3, C.b2);
      for (let x = 7; x <= 16; x++) {
        if (x === 7 || x === 16) px(x + sway, 4, x === 7 ? C.b5 : C.b2);
        else px(x + sway, 4, x < 12 ? C.b6 : x < 14 ? C.b4 : C.b3);
      }

      // 逆三角形シルエット (y: 5..14)
      for (let y = 5; y <= 14; y++) {
        const t = (y - 5) / 9;
        const cx = 11.5 + sway * (1 - t * 0.5);
        let hw = t < 0.2 ? 6.0 + t * 4 : 6.7 * Math.pow(1 - (t - 0.15) / 0.85, 0.72) + 0.8;
        if (y === 5) hw = 5.8;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const z = Math.sqrt(Math.max(0, 1 - u * u * 0.9));
          const ridge = Math.exp(-Math.pow(u * 4, 2)) * 0.22;
          const groove = Math.exp(-Math.pow((Math.abs(u) - 0.45) * 4.5, 2)) * -0.22;
          const seam = (y === 8 || y === 11) ? -0.14 : 0;
          const sh = Math.exp(-Math.pow((y - sheenY) / 2.0, 2)) * 0.26;
          px(x, y, tone(0.24 + 0.54 * z - 0.22 * u - t * 0.1 + ridge + groove + seam + sh));
        }
      }

      // 3対の仙骨孔（陰影のくぼみ）
      const holes = [[7, 3.0], [10, 2.3], [12.5, 1.5]];
      for (const [hy, dx] of holes) {
        const cx = 11.5 + sway * (1 - ((hy - 5) / 9) * 0.5);
        px(cx - dx, hy, C.h0);
        px(cx + dx, hy, C.h1);
      }

      // 中央隆線の明るい骨ハイライト
      px(11 + sway * 0.8, 6, C.b6);
      px(11 + sway * 0.6, 9, C.b6);
      px(11 + sway * 0.5, 12, C.b5);
    });

    // さりげないパールのきらり
    const g = (f + 8) % 24;
    if (g >= 2 && g <= 5) {
      const gx = Math.round(6 + sway), gy = 5;
      if (main[gy * S + gx]) main[gy * S + gx] = C.P;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return spine_sacrum_tailbone_8bit;
}
]);
