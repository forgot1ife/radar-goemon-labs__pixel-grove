window.pixelBatch("7021-8bit",[
function(){
const braille_refresh_display_8bit = (() => {
  // 点が上下する点字ディスプレイ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#191526";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    h: "#7b88a6",
    t: "#55617d",
    b: "#3b4359",
    d: "#272d3d",
    w: "#191c29",
    c: "#4f5973",
    f: "#1e2230",
    g: "#4ce688",
    p: "#d4e6ff",
    W: "#ffffff"
  };

  function scene(f) {
    const cableBob = (f % 24 >= 8 && f % 24 < 18) ? 1 : 0;
    // 上部のくるっと曲がった接続ケーブル
    px(9, 6 + cableBob, pal.c);
    px(10, 5 + cableBob, pal.h);
    px(11, 5 + cableBob, pal.h);
    px(12, 6, pal.b);
    px(13, 6, pal.b);
    px(14, 5 + (1 - cableBob), pal.h);
    px(15, 6, pal.b);
    px(9, 7, pal.d);
    px(15, 7, pal.d);

    // 細長い濃い灰色の電子端末本体
    art(3, 8, [
      ".hhhhhhhhhhhhhhhh.",
      "htttttttttttttttth",
      "tbbbbbbbbbbbbbbbbt",
      "tbbwwwwwwwwwwwwbbt",
      "tbbwwwwwwwwwwwwbbt",
      "tbbwwwwwwwwwwwwbbt",
      "tbbddddddddddddbbt",
      "tcccccccccccccccct",
      ".dddddddddddddddd.",
      ".ff............ff."
    ], pal);

    // 前面中央の緑LED（静かな鼓動）
    const ledOn = (f % 24) < 16;
    dot(11, 15, ledOn ? "#4ce688" : "#226e45");
    dot(12, 15, ledOn ? "#aaffc9" : "#2b8a57");

    // 上部エッジを走る光のツヤ
    const shine = (f % 48) - 4;
    if (shine >= 4 && shine <= 19) {
      dot(shine, 9, "#b8c8e8");
      if (shine + 1 <= 19) dot(shine + 1, 9, "#e6eeff");
    }

    // 6列の点字ピンが左から右へ波打ってぽこぽこ上下する
    const cols = [6, 8, 10, 12, 14, 16];
    const wavePos = (f / N) * 12;
    for (let i = 0; i < cols.length; i++) {
      const x = cols[i];
      const phase = wavePos - i * 1.1;
      const liftA = Math.sin(phase * Math.PI / 3);
      const liftB = Math.sin((phase + 1.5) * Math.PI / 3);
      const upTop = liftA > 0.25 ? 1 : 0;
      const upMid = liftB > 0.15 ? 1 : 0;
      const brightTop = liftA > 0.6;
      const brightMid = liftB > 0.55;

      // ピン穴の背景
      dot(x, 11, pal.w);
      dot(x, 12, pal.w);
      dot(x, 13, pal.w);

      // 上段ピン（上がると1px上へ飛び出す）
      dot(x, 11 - upTop, brightTop ? pal.W : pal.p);
      // 下段ピン
      dot(x, 13 - upMid, brightMid ? pal.W : "#a7bde0");
      if (liftA > 0.55 && liftB > 0.45) {
        dot(x + 1, 12 - upTop, pal.p);
      } else if (liftB > 0.65) {
        dot(x + 1, 13, "#8fa8d4");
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
return braille_refresh_display_8bit;
},
function(){
const monk_strap_dress_shoe_8bit = (() => {
  // 銀のバックル付き革モンク靴　12fps・42コマ
  const S = 24, N = 42;
  const K = "#241312";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    d: "#402017",
    m: "#663421",
    b: "#8c4a2b",
    h: "#b5693d",
    t: "#d9925d",
    s: "#211518",
    g: "#523f42",
    k: "#2e1713",
    S: "#8fa4bf",
    B: "#dce8f7",
    W: "#ffffff"
  };

  function scene(f) {
    // 焦げ茶の艶やかな革モンク靴（右向き・甲ベルトと銀バックルくっきり）
    art(3, 7, [
      ".hhh..............",
      "hbbbhh............",
      "mmbbbhh...........",
      "mddmbkbbhh........",
      "mddmkkBBBhh.......",
      "mddmkkBSBbbhh.....",
      "mdddmkBBBbbbhhh...",
      "mdddmmbbbmbbbhhh..",
      "dmdddmmmbbbmmbbhd.",
      "sdddddddmmmmmmddds",
      "ssssg...ssssssssss"
    ], pal);

    // 銀バックルの内枠と通し革の明快なコントラスト
    dot(9, 11, pal.B);
    dot(10, 11, pal.W);
    dot(11, 11, pal.B);
    dot(9, 12, pal.B);
    dot(10, 12, "#4f2618");
    dot(11, 12, pal.S);
    dot(9, 13, pal.S);
    dot(10, 13, pal.B);
    dot(11, 13, pal.S);
    // バックルを貫く小さなベルトの革端
    dot(8, 12, pal.k);
    dot(12, 12, pal.d);

    // 鏡面磨きの基本ツヤ
    dot(15, 13, pal.t);
    dot(16, 14, pal.t);
    dot(17, 14, pal.h);

    // つま先の鏡面をすっと滑る白い光沢（42コマ周期）
    const p = f % N;
    if (p >= 4 && p <= 28) {
      const k = (p - 4) / 24;
      const sx = Math.round(12 + k * 8);
      const sy = Math.round(12 + k * 2.5);
      if (sx >= 13 && sx <= 19) {
        dot(sx, sy, pal.W);
        if (sx + 1 <= 19) dot(sx + 1, sy, "#fff0d6");
        if (sy + 1 <= 15 && sx - 1 >= 13) dot(sx - 1, sy + 1, "#ffdba8");
      }
      if (p >= 22 && p <= 27) {
        dot(19, 13, pal.W);
        if (p >= 23 && p <= 26) {
          dot(18, 13, "#fff5db");
          dot(20, 13, "#fff5db");
          dot(19, 12, "#fff5db");
          dot(19, 14, "#fff5db");
        }
      }
    }

    // 銀バックルの鋭いきらめき
    if (p >= 0 && p <= 10) {
      dot(10, 11, pal.W);
      if (p >= 3 && p <= 7) {
        dot(9, 11, "#e8f3ff");
        dot(11, 11, "#e8f3ff");
        dot(10, 10, "#e8f3ff");
      }
    }
    if (p >= 30 && p <= 38) {
      dot(11, 11, pal.W);
      dot(10, 11, "#e8f3ff");
    }

    // かかとハイライト
    dot(4, 9, pal.h);
    dot(5, 10, pal.h);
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
return monk_strap_dress_shoe_8bit;
},
function(){
const shamisen_bachi_plectrum_8bit = (() => {
  // 銀杏型の白い三味線ばち　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b161b";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff",
    i: "#fff9eb",
    c: "#f0e1c2",
    s: "#d1ba92",
    e: "#b5966c",
    r: "#d92d38",
    R: "#ff6670",
    d: "#991722",
    g: "#f5c447",
    t: "#592228"
  };

  // 3段階の手首返しポーズ（左傾き・中・右傾き）
  const poseMid = [
    "..............W.",
    "...........WWiW.",
    "........WWiiiii.",
    ".....WWiiiiiiic.",
    "...WWiiiiiiiiic.",
    ".WWiiiiiiiiiic..",
    "Wiiiiiiiiiiics..",
    ".iiiiiiiiiics...",
    "..iiiiiiiics....",
    "...iiiiiics.....",
    "....iiiiics.....",
    ".....iiiics.....",
    "......iicse.....",
    ".......rRrd.....",
    ".......dgrr.....",
    "........rRd.....",
    ".........ttt...."
  ];

  const poseLeft = [
    "............WW..",
    ".........WWiiW..",
    "......WWiiiii...",
    "...WWiiiiiiiic..",
    ".WWiiiiiiiiiic..",
    "Wiiiiiiiiiiics..",
    ".iiiiiiiiiics...",
    "..iiiiiiiics....",
    "...iiiiiics.....",
    "....iiiiics.....",
    ".....iiiics.....",
    "......iics......",
    ".......icse.....",
    "........rRrd....",
    "........dgrr....",
    ".........rRd....",
    "..........ttt..."
  ];

  const poseRight = [
    "...............W",
    "............WWiW",
    ".........WWiiii.",
    "......WWiiiiiic.",
    "....WWiiiiiiicc.",
    "..WWiiiiiiiiics.",
    ".Wiiiiiiiiiics..",
    "..iiiiiiiicss...",
    "...iiiiiiics....",
    "....iiiiics.....",
    ".....iiics......",
    ".....iics.......",
    "......icse......",
    "......rRrd......",
    "......dgrr......",
    ".......rRd......",
    "........ttt....."
  ];

  function scene(f) {
    const ph = Math.sin((f / N) * Math.PI * 2);
    const pose = ph < -0.35 ? poseLeft : ph > 0.35 ? poseRight : poseMid;
    const ox = ph < -0.35 ? 3 : ph > 0.35 ? 4 : 4;
    const oy = ph < -0.35 ? 3 : ph > 0.35 ? 4 : 3;

    art(ox, oy, pose, pal);

    // 撥の先端を走る鋭い光沢
    const glint = f % 24;
    if (glint >= 2 && glint <= 12) {
      const k = (glint - 2) / 10;
      const sx = ox + Math.round(1 + k * 13);
      const sy = oy + Math.round(6 - k * 5.2);
      dot(sx, sy, pal.W);
      if (sx + 1 < 22 && sy >= 2) dot(sx + 1, sy, "#fff7d1");
    }

    // 鋭い星型キラッ（手首返しの頂点）
    if (f >= 10 && f <= 16) {
      const sx = ox + 14, sy = oy + 1;
      dot(sx, sy, pal.W);
      if (f >= 11 && f <= 15) {
        dot(sx - 1, sy, "#fff7d1");
        dot(sx + 1, sy, "#fff7d1");
        dot(sx, sy - 1, "#fff7d1");
        dot(sx, sy + 1, "#fff7d1");
      }
    }
    if (f >= 34 && f <= 40) {
      const sx = ox + 1, sy = oy + 6;
      dot(sx, sy, pal.W);
      if (f >= 35 && f <= 39) {
        dot(sx - 1, sy, "#fff7d1");
        dot(sx + 1, sy, "#fff7d1");
        dot(sx, sy - 1, "#fff7d1");
        dot(sx, sy + 1, "#fff7d1");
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
return shamisen_bachi_plectrum_8bit;
},
function(){
const volcanic_pumice_raft_8bit = (() => {
  // 海面に漂う軽石の浮き床　12fps・48コマ
  const S = 24, N = 48;
  const K = "#181d33";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff",
    l: "#edf2f8",
    m: "#bec8d6",
    s: "#8693a8",
    o: "#414b63",
    p: "#323b52",
    c: "#7ce0ff",
    b: "#2a88e8",
    d: "#1854b8"
  };

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const b1 = Math.round(Math.sin(t) * 0.8);
    const b2 = Math.round(Math.sin(t + 1.8) * 0.8);
    const b3 = Math.round(Math.sin(t + 3.5) * 0.8);

    // 青い小波の浮き面
    art(3, 14, [
      ".bbbbbbbbbbbbbbbb.",
      "bddddbbbbbbbbddddb",
      ".bdddddddddddddddb",
      "...dddddddddddd..."
    ], pal);

    // 奥左の軽石（右側に境界影o）
    art(4, 9 + b1, [
      ".lllmo",
      "lmlpmo",
      "mpmmso",
      ".ssss."
    ], pal);

    // 中央の大きな軽石（輪郭影で左右と分離）
    art(8, 7 + b2, [
      "..lllll...",
      ".llmlpmm..",
      "olpmmllpmo",
      "ommpompmso",
      "opmmpmpmso",
      ".ooomssso."
    ], pal);

    // 右の軽石
    art(15, 9 + b3, [
      ".lll.",
      "opmml",
      "ompsm",
      ".sss."
    ], pal);

    // 手前左の小石
    art(5, 12 + b3, [
      ".llmo",
      "lpmso",
      ".sso."
    ], pal);

    // 手前右の小石
    art(13, 13 + b1, [
      ".llo",
      "lpms"
    ], pal);

    // 水面の波ハイライト
    const waveShift = Math.floor(f / 6) % 8;
    for (let x = 4; x <= 19; x++) {
      const m = (x + waveShift) % 8;
      if (m === 0 || m === 1) dot(x, 14, pal.c);
      if (m === 4) dot(x, 16, pal.b);
    }
    dot(4 + (Math.floor(f / 8) % 6), 14, pal.W);
    dot(12 + (Math.floor((f + 20) / 8) % 6), 15, pal.c);

    // 左右に弾む白しぶき
    const spl = f % 24;
    if (spl < 6) {
      dot(3, 13, pal.W);
    } else if (spl >= 12 && spl < 18) {
      dot(20, 13, pal.W);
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
return volcanic_pumice_raft_8bit;
},
function(){
const historic_horse_trough_8bit = (() => {
  // 石造りのレトロな馬の水飲み槽　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1e2c";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#d2dae6",
    t: "#a6b1c2",
    m: "#7f8a9e",
    s: "#5c6678",
    d: "#424959",
    G: "#ffe278",
    g: "#d99d2e",
    o: "#8c5718",
    w: "#2a84e0",
    c: "#69cfff",
    W: "#ebfbff"
  };

  function scene(f) {
    // 奥左の石柱と、右へ突き出た真鍮の吐水口
    art(4, 4, [
      ".LL..",
      "tmms.",
      "tmmGG",
      "tmso.",
      "tms.."
    ], pal);
    px(7, 6, pal.G);
    px(8, 6, pal.G);
    px(9, 6, pal.g);
    px(9, 7, pal.o);
    px(10, 6, pal.g);
    px(10, 7, pal.o);

    // 長方形の石水槽
    art(3, 9, [
      "LLLLLLLLLLLLLLLLLL",
      "twwwwwwwwwwwwwwwwt",
      "twccccccccccccccwt",
      "twwwwwwwwwwwwwwwwt",
      "tmmmmmmmmmmmmmmmmt",
      "msssddsddsdssddssm",
      "msssddsdLLsdssdssm",
      "msssddsddddssddssm",
      "dmmmmmmmmmmmmmmmmb",
      "dddddddddddddddddd"
    ], { ...pal, b: "#424959" });

    // 正面レリーフの陰影
    dot(11, 15, pal.L);
    dot(12, 15, pal.t);
    dot(11, 14, pal.d);
    dot(12, 14, pal.d);

    // 吐水口先端（x=10）から落ちる水滴ループ
    const p = f % 24;
    if (p < 14) {
      const dy = p < 4 ? 8 : Math.min(11, 8 + Math.floor((p - 2) / 3));
      dot(10, dy, p % 2 === 0 ? pal.W : pal.c);
    }

    // さらさら波打つ水面と波紋
    const shift = Math.floor(f / 6) % 10;
    for (let x = 5; x <= 18; x++) {
      if ((x + shift) % 5 === 0) dot(x, 10, pal.c);
      if ((x + 16 - shift) % 6 === 0) dot(x, 11, pal.w);
    }
    if (p >= 12 && p <= 21) {
      const r = Math.floor((p - 12) / 3);
      if (10 - r >= 4) dot(10 - r, 11, pal.W);
      if (10 + r <= 19) dot(10 + r, 11, pal.W);
      if (r === 1) dot(10, 10, pal.W);
    }
    const glint = f % 48;
    if (glint >= 18 && glint <= 30) {
      dot(5 + (glint - 18), 9, "#eef5ff");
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
return historic_horse_trough_8bit;
},
function(){
const violet_mirror_shatter_fx_8bit = (() => {
  // 紫水晶の鏡面が砕ける空間光　12fps・48コマ
  const S = 24, N = 48;
  const K = "#210c36";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff",
    l: "#f2c9ff",
    b: "#c975ff",
    m: "#8b36db",
    d: "#551c96"
  };

  // 6つの独立した鋭い紫水晶破片（隙間を空けて放射状に配置）
  const shardTop = [
    ".W.",
    "Wbl",
    "bmm",
    ".md"
  ];
  const shardTopR = [
    "..W",
    ".bl",
    "Wmm",
    "md."
  ];
  const shardBotR = [
    "md.",
    "Wmm",
    ".bl",
    "..W"
  ];
  const shardBot = [
    ".md",
    "bmm",
    "Wbl",
    ".W."
  ];
  const shardBotL = [
    ".dm",
    "mmW",
    "lb.",
    "W.."
  ];
  const shardTopL = [
    "W..",
    "lb.",
    "mmW",
    ".dm"
  ];

  function scene(f) {
    // 0コマ目から迫力ある放射状破片を保ち、ぱりん→閃光→収束の呼吸ループ
    const phase = (f / N) * Math.PI * 2;
    const d = Math.round(Math.sin(phase) * 0.85); // -1..1

    // 放射状に弾け飛ぶ6枚の独立破片（はっきりした暗い輪郭で個別に分離）
    art(10, 3 - d, shardTop, pal);
    art(16 + d, 5 - d, shardTopR, pal);
    art(16 + d, 14 + d, shardBotR, pal);
    art(10, 16 + d, shardBot, pal);
    art(4 - d, 14 + d, shardBotL, pal);
    art(4 - d, 5 - d, shardTopL, pal);

    // 割れ目中央の眩い純白〜薄紫スターバースト（黒い点を一切入れない）
    const flash = Math.abs(Math.sin(phase * 2));
    const core = flash > 0.55 ? 2 : 1;
    px(11, 11, pal.W);
    px(12, 11, pal.W);
    px(11, 12, pal.W);
    px(12, 12, pal.W);
    dot(11, 11, pal.W);
    dot(12, 11, pal.W);
    dot(11, 12, pal.W);
    dot(12, 12, pal.W);
    dot(10, 11, pal.l);
    dot(13, 11, pal.l);
    dot(11, 10, pal.l);
    dot(11, 13, pal.l);
    dot(12, 10, pal.l);
    dot(12, 13, pal.l);
    dot(10, 12, pal.l);
    dot(13, 12, pal.l);

    // 放射する十字星光（長い閃光ライン）
    for (let k = 1; k <= 2 + core; k++) {
      const col = k <= 2 ? pal.W : pal.l;
      if (11 - k >= 2) dot(11, 11 - k, col);
      if (12 + k <= 21) dot(12, 12 + k, col);
      if (11 - k >= 2) dot(11 - k, 11, col);
      if (12 + k <= 21) dot(12 + k, 11, col);
    }

    // 閃光ピーク時の斜めキラキラ粒子
    if (flash > 0.4) {
      dot(9, 9, pal.W);
      dot(14, 9, pal.W);
      dot(9, 14, pal.W);
      dot(14, 14, pal.W);
    } else {
      dot(8, 11, pal.b);
      dot(15, 11, pal.b);
    }

    // 外周に弾ける小さな水晶粉
    const sp = Math.floor((f % 24) / 6);
    const specks = [[14, 3], [20, 11], [15, 20], [3, 11]];
    const s1 = specks[sp % 4];
    const s2 = specks[(sp + 2) % 4];
    dot(s1[0], s1[1], pal.l);
    dot(s2[0], s2[1], pal.W);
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
return violet_mirror_shatter_fx_8bit;
},
function(){
const wooden_ball_drop_tree_8bit = (() => {
  // 葉っぱを玉が転がる木製ツリー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#29181d";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    t: "#bd7c3e",
    s: "#8a5226",
    d: "#d99d59",
    r: "#e8543a",
    R: "#ff8c59",
    o: "#f29429",
    O: "#ffbf59",
    y: "#f0c930",
    Y: "#fff080",
    g: "#3eb556",
    G: "#82e37d",
    b: "#2c8de8",
    B: "#78c8ff",
    p: "#8b54db",
    P: "#c394ff"
  };

  // 螺旋の転がり経路（上→右→左→右→左→皿）
  const path = [
    [11, 3], [10, 4], [9, 5], [10, 6],
    [13, 6], [14, 7], [15, 8], [14, 8],
    [10, 9], [9, 10], [8, 10], [9, 11],
    [13, 11], [14, 12], [16, 13], [14, 13],
    [10, 14], [8, 15], [7, 16], [8, 16],
    [13, 16], [15, 17], [16, 18], [14, 18]
  ];

  function drawBall(x, y, hi, mid) {
    dot(x, y, mid);
    dot(x - 1, y, mid);
    dot(x, y - 1, hi);
    dot(x - 1, y - 1, "#fff6de");
  }

  function scene(f) {
    // 中央の木製幹
    for (let y = 3; y <= 18; y++) {
      px(11, y, pal.t);
      px(12, y, pal.s);
    }

    // 虹色の葉っぱ板（左右交互に並ぶ螺旋）
    art(8, 5, [
      ".RRrr..",
      "rrr...."
    ], pal);
    art(12, 7, [
      "..OOoo",
      ".ooo.."
    ], pal);
    art(6, 10, [
      ".YYYyyy",
      "yyyy..."
    ], pal);
    art(12, 12, [
      "..GGGgg",
      ".ggggg."
    ], pal);
    art(5, 15, [
      "..BBBbb",
      "bbbbb.."
    ], pal);
    art(12, 16, [
      "..PPPpp",
      ".ppppp."
    ], pal);

    // 下部の丸い木製受け皿
    art(5, 18, [
      "dddddddddddddd",
      "tttttttttttttt",
      ".ssssssssssss."
    ], pal);

    // 受け皿に転がり込む小さな玉（常に彩りを添える）
    dot(8, 18, "#4ec464");
    dot(15, 18, "#f2b830");

    // 2個の木玉が時間差でコロコロ転がり落ちる
    const i1 = Math.floor((f / N) * path.length) % path.length;
    const i2 = (i1 + 12) % path.length;
    const p1 = path[i1];
    const p2 = path[i2];
    drawBall(p1[0], p1[1], "#ffd06e", "#d4732c");
    drawBall(p2[0], p2[1], "#ff9a73", "#c9382e");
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
return wooden_ball_drop_tree_8bit;
},
function(){
const compass_needle_imp_8bit = (() => {
  // 方位盤を抱えた真鍮の小鬼　12fps・48コマ
  const S = 24, N = 48;
  const K = "#21152e";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    h: "#85bbff",
    b: "#4c89ed",
    d: "#2d57b8",
    s: "#1f3a80",
    o: "#edd085",
    t: "#b8893c",
    y: "#ffe042",
    e: "#21152e",
    G: "#ffe26e",
    g: "#d99d29",
    r: "#8c5618",
    f: "#fff7db",
    c: "#e6d3a5"
  };

  // 針の先端方向（8方向）
  const dirs = [
    [0, -2], [1, -2], [2, -1], [2, 1],
    [0, 2], [-2, 1], [-2, -1], [-1, -2]
  ];

  function scene(f) {
    // 元気にぴょこっと跳ねるリズム
    const hop = (f >= 6 && f <= 14) || (f >= 30 && f <= 38) ? -1 : 0;
    const flap = Math.floor(f / 8) % 2;

    // 尖った小悪魔の角・耳・丸顔・尻尾（すべてpx()でくっきり輪郭つき）
    art(5, 3 + hop, [
      ".oo.......oo..",
      ".ot..bbb..to..",
      ".hbbbbbbbbbh..",
      "hhbbybbbybbh..",
      "dbbbebbbebbd..",
      ".sbbbbbbbbs...",
      "ss.GGGGGG.ss..",
      "s.GGffffGG.s..",
      "..GffffffG.b..",
      "..GfccccfG..b.",
      "..GffffffG.db.",
      "..gGffffGg.s..",
      "...ggGGgg.....",
      "...bb..bb.....",
      "..dd....dd...."
    ], pal);

    // 翼のぱたぱた
    if (flap === 0) {
      px(4, 6 + hop, pal.d);
      px(4, 7 + hop, pal.s);
      px(17, 6 + hop, pal.d);
      px(17, 7 + hop, pal.s);
    } else {
      px(4, 5 + hop, pal.b);
      px(4, 6 + hop, pal.d);
      px(17, 5 + hop, pal.b);
      px(17, 6 + hop, pal.d);
    }

    // 尻尾のぴこぴこ（px()で描くので濃い輪郭が自動生成される！）
    const tailY = (f % 16 < 8) ? 12 : 11;
    px(18, tailY + hop, pal.b);
    px(19, tailY - 1 + hop, pal.h);

    // 目の表情（元気な黄金目＆瞬きは24-25コマの2コマだけ）
    const blink = f === 24 || f === 25;
    if (blink) {
      dot(9, 7 + hop, pal.e);
      dot(13, 7 + hop, pal.e);
    } else {
      dot(9, 6 + hop, pal.y);
      dot(13, 6 + hop, pal.y);
      dot(9, 7 + hop, pal.e);
      dot(13, 7 + hop, pal.e);
    }

    // 羅針盤を抱える小さな手
    dot(6, 12 + hop, pal.h);
    dot(15, 12 + hop, pal.h);

    // くるくる勢いよく回る赤白の針
    const spinIdx = f < 34 ? Math.floor(f * 0.55) % 8 : 0;
    const [dx, dy] = dirs[spinIdx];
    const cx = 11, cy = 12 + hop;
    dot(cx, cy, "#593b14");
    dot(cx + Math.sign(dx), cy + Math.sign(dy), "#e63038");
    dot(cx + dx, cy + dy, "#ff5960");
    dot(cx - Math.sign(dx), cy - Math.sign(dy), "#d6e0f0");
    if (Math.abs(dx) === 2 || Math.abs(dy) === 2) {
      dot(cx - Math.trunc(dx * 0.8), cy - Math.trunc(dy * 0.8), "#9db0cc");
    }

    // 真鍮縁のハイライト
    dot(9, 9 + hop, "#fff9cc");
    dot(13, 15 + hop, pal.r);

    // 着地時は足元をしっかり地面へ
    px(7, 17, pal.s);
    px(14, 17, pal.s);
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
return compass_needle_imp_8bit;
},
function(){
const biohazard_specimen_bag_8bit = (() => {
  // 検体を運ぶ密封ジッパー袋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#192230";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#ffffff",
    b: "#e8f3fa",
    s: "#c6dceb",
    d: "#9ab7cf",
    r: "#de2e36",
    R: "#ff7077",
    c: "#2578db",
    C: "#70baff",
    n: "#1a4d99",
    t: "#2db88b",
    T: "#6df2c5",
    m: "#1d8563",
    l: "#d9e8f0",
    y: "#ffd24a",
    Y: "#e09f24",
    k: "#2a2018"
  };

  function scene(f) {
    const sway = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.7);
    const bob = (f % 24 >= 12) ? 1 : 0;
    const ox = 5 + sway;
    const oy = 3 + bob;

    // 透明（不透明パレット表現）の密封ジッパー袋
    art(ox, oy, [
      ".WWWWWWWWWWWW.",
      "Wbbbbbbbbbbbbd",
      "bRRRRRRRRRRRRr",
      "bbbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bWbbbbbbbbbbbs",
      "bssssssssssssd",
      ".dddddddddddd."
    ], pal);

    // 袋の中の青い蓋つき試験管（わずかに傾く）
    const tx = ox + 3;
    const ty = oy + 4;
    // 青いキャップ
    art(tx + 1, ty, [
      "CCcccn",
      "cccccn"
    ], pal);
    // 試験管ボディ（白ラベル＋緑の検体液）
    art(tx + 1, ty + 2, [
      ".Wllbs",
      ".Wrlls",
      ".WTTtm",
      "WTTttm",
      "WTttmm",
      "Wttmm.",
      ".tmm.."
    ], pal);

    // 右下の黄色い警告ラベル（3つの小点マーク）
    art(ox + 8, oy + 11, [
      "yyyy",
      "ykyy",
      "yykY",
      "YYYY"
    ], pal);
    dot(ox + 10, oy + 12, pal.k);

    // 赤いジッパーラインをきらりと滑る光
    const z = f % 24;
    if (z >= 2 && z <= 13) {
      const zx = ox + 1 + (z - 2);
      if (zx >= ox + 1 && zx <= ox + 12) {
        dot(zx, oy + 2, pal.W);
        if (zx + 1 <= ox + 12) dot(zx + 1, oy + 2, "#ffd1d4");
      }
    }

    // 袋表面の斜めツヤ
    const shine = Math.floor((f % 48) / 4);
    if (shine < 10) {
      const sx = ox + 2 + shine;
      const sy = oy + 4 + Math.min(8, shine);
      if (sx <= ox + 12 && sy <= oy + 14) {
        dot(sx, sy, pal.W);
      }
    }

    // 検体液の中でぷくっと上がる気泡
    const bub = Math.floor((f % 24) / 6);
    dot(tx + 3, ty + 6 - bub, pal.W);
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
return biohazard_specimen_bag_8bit;
},
function(){
const boxing_speed_bag_8bit = (() => {
  // 軽快に弾む革のスピードバッグ　12fps・17コマ
  const S = 24, N = 17;
  const K = "#291418";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#e8bf8e",
    w: "#bf8856",
    s: "#8a5a32",
    d: "#5e3a1f",
    S: "#dce6f2",
    m: "#8597ad",
    W: "#ffffff",
    p: "#ff8c85",
    r: "#e63b3b",
    b: "#b81d26",
    k: "#7a111a"
  };

  // バッグの反復ポーズ（左・中・右）
  const bagCenter = [
    "...mm...",
    "...rr...",
    "..prrb..",
    ".Wprrbb.",
    ".prrrbb.",
    "Wprrbbbk",
    "prrrrbbk",
    "prrrbbbk",
    ".rbbbbk.",
    "..bbbb..",
    "...kk..."
  ];

  const bagRight = [
    "..mm....",
    "...rr...",
    "...prrb.",
    "..Wprrbb",
    "..prrrbb",
    "..prrbbk",
    "...rrrbb",
    "...rrbbk",
    "...bbbb.",
    "....bk.."
  ];

  const bagLeft = [
    "....mm..",
    "...rr...",
    ".brrp...",
    "bbrrpW..",
    "bbrrrp..",
    "kbbprr..",
    "bbrrr...",
    "kbbrr...",
    ".bbbb...",
    "..kb...."
  ];

  function scene(f) {
    // 丸い木製の天井ボード
    art(4, 3, [
      "...LLLLLLLLLL...",
      ".LLwwwwwwwwwwLL.",
      "LwwwwwwsswwwwwwL",
      ".ssssssSSssssss.",
      "...ddddmmdddd..."
    ], pal);

    // 吊り金具
    px(11, 7, pal.S);
    px(12, 7, pal.m);

    // ぱん・ぱんと高速反復するリズム（17コマ周期）
    const p = f % N;
    let bag = bagCenter;
    let bx = 8;
    let by = 8;
    let hitSide = 0;

    if (p <= 2) {
      bag = bagCenter; bx = 8; by = 8;
    } else if (p <= 5) {
      bag = bagRight; bx = 10; by = 7; hitSide = p === 4 ? 1 : 0;
    } else if (p <= 7) {
      bag = bagRight; bx = 9; by = 8;
    } else if (p <= 9) {
      bag = bagCenter; bx = 8; by = 8;
    } else if (p <= 12) {
      bag = bagLeft; bx = 6; by = 7; hitSide = p === 11 ? -1 : 0;
    } else if (p <= 14) {
      bag = bagLeft; bx = 7; by = 8;
    } else {
      bag = bagCenter; bx = 8; by = 8;
    }

    art(bx, by, bag, pal);

    // パンッと弾けた瞬間のスピード線
    if (hitSide === 1) {
      dot(19, 10, "#fff4c7");
      dot(20, 11, "#ffffff");
      dot(19, 13, "#fff4c7");
    } else if (hitSide === -1) {
      dot(4, 10, "#fff4c7");
      dot(3, 11, "#ffffff");
      dot(4, 13, "#fff4c7");
    }
    // 打ち付けの天井震え
    if (hitSide !== 0) {
      dot(10, 4, "#fff2db");
      dot(13, 4, "#fff2db");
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
return boxing_speed_bag_8bit;
}
]);
