window.pixelBatch("9131-8bit",[
function(){
const ani_scottish_fold_8bit = (() => {
  // スコティッシュフォールド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1e1c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    c: "#f5dbb5", C: "#fff2d9", t: "#c99058", d: "#966038",
    w: "#fffcf5", s: "#d9d0cb",
    g: "#f0a626", p: "#29181a", n: "#f296a8", e: "#ffffff"
  };

  function scene(f) {
    const wave = Math.sin(f * Math.PI * 2 / 48);
    const sw = Math.round(wave * 1.1);
    const sw2 = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.7);
    const purr = f % 24 >= 12 ? 1 : 0;
    const blink = f >= 20 && f <= 22;
    // 縞模様のふんわり尻尾（滑らかに揺れる）
    px(4 + sw, 9 + sw2, pal.d);
    px(3 + sw, 10 + sw2, pal.t); px(4 + sw, 10 + sw2, pal.c);
    px(3 + sw, 11, pal.c); px(4 + sw, 11, pal.d);
    px(4 + Math.round(sw * 0.5), 12, pal.t); px(5 + Math.round(sw * 0.5), 12, pal.c);
    px(4, 13, pal.c); px(5, 13, pal.d);
    px(5, 14, pal.t); px(6, 14, pal.c);
    px(5, 15, pal.c); px(6, 15, pal.t);
    px(6, 16, pal.d); px(7, 16, pal.c);
    // 座る丸い体と白い前足
    art(7, 12, [
      ".cCwwwwCc..",
      "tcCwwwwCct.",
      "dcCwwwwCcd.",
      "tcCwwwwCct.",
      "dcCwwwwCcd.",
      ".twwwwwwt..",
      ".dwwsswwd..",
      "..ww..ww..."
    ], pal);
    if (purr) {
      px(10, 12, pal.w); px(13, 12, pal.w);
    }
    // 前にちょこんと折れた耳とまんまる顔
    art(7, 4, [
      "dt..tt..td.",
      "dtccCCcctd.",
      "tCcCCtCCct.",
      "cCCCCCCCCC.",
      "tCCCCCCCCCt",
      "cCCCCCCCCCc",
      ".tcwwwwct..",
      "..ccsscc..."
    ], pal);
    // 大きく澄んだ琥珀色の瞳
    if (blink) {
      px(9, 8, pal.p); px(10, 8, pal.p);
      px(13, 8, pal.p); px(14, 8, pal.p);
    } else {
      px(9, 7, pal.p); px(10, 7, pal.e);
      px(9, 8, pal.g); px(10, 8, pal.p);
      px(13, 7, pal.p); px(14, 7, pal.e);
      px(13, 8, pal.g); px(14, 8, pal.p);
    }
    // 小さなピンクの鼻と口
    px(11, 9, pal.n); px(12, 9, pal.n);
    px(10, 10, pal.d); px(13, 10, pal.d);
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
return ani_scottish_fold_8bit;
},
function(){
const ani_russian_blue_8bit = (() => {
  // ロシアンブルー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c2130";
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
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    b: "#8c9eb8", B: "#b8c7e0", d: "#61718f", D: "#45516b",
    p: "#dba6b6", g: "#34d67a", G: "#9cffc4", e: "#182420",
    n: "#363d4f", w: "#ffffff"
  };

  function scene(f) {
    const sw = Math.sin(f * Math.PI * 2 / 48);
    const blink = f >= 24 && f <= 26;
    const breath = f % 24 >= 12 ? 1 : 0;
    // しなやかな長い尻尾（左へ優雅に波打つ）
    for (let k = 0; k < 10; k++) {
      const ty = 17 - k;
      const tx = 6 - Math.round((k < 4 ? k * 0.4 : 1.6 - (k - 4) * 0.25) - sw * (k / 9) * 1.1);
      px(tx, ty, k % 2 === 0 ? pal.b : pal.d);
      if (k === 9) px(tx + 1, ty, pal.B);
    }
    // 優雅に座る銀灰色の体
    art(8, 11, [
      "..bBBBbd..",
      "..bBBBbd..",
      ".bbBBBbbd.",
      ".bbBBBbbd.",
      "bbBBBBbbdd",
      "bbBbbbBbdd",
      "dbBbbbBddd",
      ".bB...Bb..",
      ".dB...Bd..",
      ".DD...DD.."
    ], pal);
    if (breath) {
      px(11, 11, pal.B); px(12, 11, pal.B);
    }
    // すっきり左右対称の頭部と高い三角耳
    art(8, 3, [
      ".B......B.",
      "bpB....Bpb",
      "bpBbbbbBpb",
      "bBBBBBBBBb",
      "bBBBBBBBBd",
      ".bBBBBBBd.",
      ".dbBBBBbd.",
      "..dbbppd.."
    ], pal);
    // エメラルドグリーンの瞳（ゆっくり瞬き）
    if (blink) {
      px(10, 7, pal.e); px(11, 7, pal.e);
      px(14, 7, pal.e); px(15, 7, pal.e);
    } else {
      px(10, 7, pal.g); px(11, 7, pal.G);
      px(10, 8, pal.e); px(11, 8, pal.g);
      px(14, 7, pal.g); px(15, 7, pal.G);
      px(14, 8, pal.e); px(15, 8, pal.g);
    }
    px(12, 9, pal.n); px(13, 9, pal.n);
    // 澄んだミントのきらめき
    const sp = f % 24;
    if (sp >= 4 && sp <= 9) {
      dot(19, 4, "#7ef0c6");
      if (sp >= 6 && sp <= 7) {
        dot(18, 4, "#d8fff0");
        dot(20, 4, "#d8fff0");
        dot(19, 3, "#ffffff");
        dot(19, 5, "#d8fff0");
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
return ani_russian_blue_8bit;
},
function(){
const ani_lop_eared_rabbit_8bit = (() => {
  // ロップイヤーうさぎ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#291c18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    t: "#c99062", T: "#e6b88c", d: "#96613b",
    w: "#fffbf5", s: "#d9d0cb",
    p: "#f59eb2", n: "#241718", e: "#ffffff"
  };

  function scene(f) {
    const earSwing = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.9);
    const noseUp = (f % 12) < 4 ? 1 : 0;
    const hop = (f >= 28 && f <= 31) ? 1 : 0;
    const blink = f >= 14 && f <= 16;
    // 左後ろの丸い白しっぽ
    px(4, 15 - hop, pal.w);
    px(4, 16 - hop, pal.s);
    px(5, 15 - hop, pal.w);
    px(5, 16 - hop, pal.w);
    // もふもふ茶白の体と足（首まわりと自然につなぐ）
    art(7, 11, [
      ".tTTwwwwTT.",
      ".tTTwwwwTTt",
      "tTTTwwwwTTt",
      "tTTTwwwwTTd",
      "ttTTwwwwtdd",
      "dtTssssssdd",
      ".dw..ww..d.",
      ".ww..ss..w.",
      "..ss....ss."
    ], pal);
    // 丸い顔
    art(8, 3 - hop, [
      "..TTTT..",
      ".TTwwTT.",
      "TTwwwwTT",
      "TTwwwwTT",
      "TwwwwwwT",
      "TpwppwpT",
      ".wwwwww.",
      "..wwww.."
    ], pal);
    // 長く垂れ下がった愛らしいロップ耳（左右に揺れる）
    art(5 - earSwing, 5 - hop, [
      ".TT",
      "TTT",
      "TtT",
      "ttd",
      "ttd",
      "tdd",
      "dd."
    ], pal);
    art(16 + earSwing, 5 - hop, [
      "TT.",
      "TTT",
      "TtT",
      "dtt",
      "dtt",
      "ddt",
      ".dd"
    ], pal);
    // くりっとした瞳（まばたき）
    if (blink) {
      px(9, 7 - hop, pal.n); px(10, 7 - hop, pal.n);
      px(13, 7 - hop, pal.n); px(14, 7 - hop, pal.n);
    } else {
      px(9, 6 - hop, pal.n); px(10, 6 - hop, pal.e);
      px(9, 7 - hop, pal.n); px(10, 7 - hop, pal.n);
      px(13, 6 - hop, pal.n); px(14, 6 - hop, pal.e);
      px(13, 7 - hop, pal.n); px(14, 7 - hop, pal.n);
    }
    // 頬のほわほわピンク
    px(9, 8 - hop, pal.p); px(14, 8 - hop, pal.p);
    // ひくひく動く鼻先と小さな口
    px(11, 8 - hop - noseUp, pal.p);
    px(12, 8 - hop - noseUp, pal.p);
    px(11, 9 - hop, pal.d); px(12, 9 - hop, pal.d);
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
return ani_lop_eared_rabbit_8bit;
},
function(){
const ani_djungarian_hamster_8bit = (() => {
  // ジャンガリアンハムスター　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221e2b";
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
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    g: "#a6adc4", G: "#cfd6ea", d: "#5c627a",
    w: "#fcfcff", s: "#d4d9eb",
    p: "#ffa6bd", P: "#f2799b",
    n: "#1e1a26", e: "#ffffff",
    k: "#2d2f40", z: "#f5f0e1"
  };

  function scene(f) {
    const chew = Math.floor(f / 3) % 2;
    const puff = Math.sin(f * Math.PI * 2 / 12) > 0.2 ? 1 : 0;
    const blink = f >= 30 && f <= 32;
    // まんまる洋梨型のハムスター（頭頂に濃い縞模様）
    art(5, 3, [
      "..pp......pp..",
      "..ggddGGddgg..",
      ".gGGgddddgGGg.",
      ".ggGwwwwwwGgg.",
      ".gGwwwwwwwwGg.",
      "gGwwwwwwwwwwGg",
      "gGwwwwwwwwwwGg",
      "ggwwwwwwwwwwgg",
      "ggwwwwwwwwwwgg",
      "dgwwwwwwwwwwgd",
      "dgwwwwwwwwwwgd",
      "dgwwwwwwwwwwgd",
      ".dgwwwwwwwwgd.",
      ".ddgwwsswwgdd.",
      "..ddss..ssdd..",
      "...pp....pp..."
    ], pal);
    // 頬ぷっくり（もぐもぐ）
    if (puff) {
      px(4, 9, pal.w); px(4, 10, pal.s);
      px(19, 9, pal.w); px(19, 10, pal.s);
    }
    px(7, 9, pal.p); px(8, 9, pal.p);
    px(15, 9, pal.p); px(16, 9, pal.p);
    // くりっとした丸い瞳（顔の内側で読みやすく）
    if (blink) {
      px(8, 7, pal.n); px(9, 7, pal.n);
      px(14, 7, pal.n); px(15, 7, pal.n);
    } else {
      px(8, 7, pal.n); px(9, 7, pal.e);
      px(8, 8, pal.n); px(9, 8, pal.n);
      px(14, 7, pal.n); px(15, 7, pal.e);
      px(14, 8, pal.n); px(15, 8, pal.n);
    }
    // 中央のピンク鼻
    px(11, 8, pal.P); px(12, 8, pal.P);
    // ひまわりの種を両手で持ってかりかり（左右対称の縞模様）
    const sy = 11 - chew;
    art(10, sy, [
      ".kk.",
      "kzzk",
      "zkzk",
      "kzzk",
      ".kk."
    ], pal);
    px(9, sy + 1, pal.p); px(9, sy + 2, pal.p);
    px(14, sy + 1, pal.p); px(14, sy + 2, pal.p);
    // 小さな種のかけら
    if (f % 12 === 2 || f % 12 === 3) {
      dot(15, 9 - (f % 12 === 3 ? 1 : 0), "#ffe99e");
    }
    if (f % 12 === 8 || f % 12 === 9) {
      dot(8, 9 - (f % 12 === 9 ? 1 : 0), "#ffe99e");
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
return ani_djungarian_hamster_8bit;
},
function(){
const ani_lovebird_green_8bit = (() => {
  // コザクラインコ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c241c";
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
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    g: "#52c43a", G: "#91f255", d: "#288726",
    r: "#f03c34", R: "#ff785c", D: "#b8222a",
    k: "#ffcc88", K: "#e08e48",
    b: "#2d70e0", B: "#5aa8ff",
    w: "#6b4426", W: "#402615", l: "#3ca832",
    n: "#1a1718", e: "#ffffff"
  };

  function scene(f) {
    const tilt = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.8);
    const flap = (f >= 8 && f <= 11) || (f >= 32 && f <= 35) ? 1 : 0;
    const tailBob = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.7);
    const blink = f >= 20 && f <= 22;
    // 止まり木（横の茶色い枝＋小葉）
    art(4, 17, [
      "............ll.",
      "wwwwwwwwwwwwww.",
      "WWWWWWWWWWWWWW."
    ], pal);
    // 青い尾羽
    art(4, 14 + tailBob, [
      ".Bb",
      "Bbb",
      "bb."
    ], pal);
    // 黄緑色の丸い体と小さな羽
    art(7, 9, [
      "...ggGGg..",
      "..ggGGGgg.",
      ".ggGGGGgg.",
      ".gGGGGGgg.",
      "ggGGGGggd.",
      ".gGGGggdd.",
      "..ggdgdd..",
      "...k..k..."
    ], pal);
    // 羽のぱたぱた
    if (flap) {
      art(6, 10, [
        "Ggg",
        "gGd",
        "dd."
      ], pal);
    } else {
      art(7, 11, [
        "GGg",
        "gGd",
        ".dd"
      ], pal);
    }
    // 真っ赤な顔と丸い頭（首をきゅっと傾げる）
    art(9 + tilt, 4, [
      ".gGGg..",
      "grRRrg.",
      "rRRRRr.",
      "rRRRRkk",
      "rRRrrKk",
      ".DRRr.."
    ], pal);
    // 瞳（赤い顔の中でくっきり見せる）
    if (blink) {
      px(12 + tilt, 6, pal.n);
    } else {
      px(12 + tilt, 6, pal.n);
      px(13 + tilt, 6, pal.e);
      px(12 + tilt, 7, pal.n);
    }
    // さえずりの小さな赤い音符
    const ny = 4 - Math.floor((f % 24) / 8);
    if (f % 24 < 20) {
      dot(19, ny, "#ff4d4d");
      dot(19, ny + 1, "#ff4d4d");
      dot(19, ny + 2, "#ff4d4d");
      dot(18, ny + 2, "#ff4d4d");
      dot(20, ny, "#ff8c7a");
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
return ani_lovebird_green_8bit;
},
function(){
const ani_moon_jellyfish_8bit = (() => {
  // ミズクラゲ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c2b4d";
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
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    w: "#edfbff", l: "#9ee3ff", m: "#54b8f5", d: "#2e7bc4",
    p: "#f285d1", P: "#ffc4ee", r: "#b84699",
    t: "#78d2ff", T: "#408ad4"
  };

  function scene(f) {
    const phase = Math.sin(f * Math.PI * 2 / 48);
    const open = phase > 0;
    const bob = Math.round(-phase * 0.9);
    // 傘（開閉してぷかぷか漂う）
    if (open) {
      art(5, 5 + bob, [
        "...wwwwwwll...",
        ".wwlllllllmll.",
        "wllpPllpPllmml",
        "wlprplprplmmmd",
        "llmmllmmllmmmd",
        "dddddddddddddd"
      ], pal);
      px(6, 11 + bob, pal.l); px(17, 11 + bob, pal.d);
    } else {
      art(6, 4 + bob, [
        "..wwwwwwll..",
        ".wllllllllm.",
        "wllpPllpPlmd",
        "wlprplprplmd",
        "wlllmmmmlmmd",
        ".llmmmmmmmd.",
        ".dddddddddd."
      ], pal);
    }
    // 細長く揺らめく触手（4本）
    const baseY = 11 + bob;
    const cols = [8, 11, 13, 16];
    for (let ci = 0; ci < cols.length; ci++) {
      const len = ci === 1 || ci === 2 ? 9 : 7;
      for (let k = 0; k < len; k++) {
        const y = baseY + k;
        if (y > 20) continue;
        const dx = Math.round(Math.sin(f * Math.PI * 2 / 24 + k * 0.65 + ci * 1.4) * 0.9);
        px(cols[ci] + dx, y, k % 2 === 0 ? pal.t : pal.T);
      }
    }
    // ぷかぷか浮かぶ海の泡（背景になじみすぎない水色縁）
    const b1y = 18 - (Math.floor(f / 3) % 16);
    const b2y = 16 - (Math.floor((f + 24) / 3) % 14);
    dot(3, Math.max(2, b1y), "#66b8eb");
    dot(4, Math.max(2, b1y), "#e8fbff");
    dot(3, Math.max(2, b1y + 1), "#a3e0ff");
    dot(20, Math.max(2, b2y), "#57ace3");
    dot(20, Math.max(2, b2y + 1), "#bcecff");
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
return ani_moon_jellyfish_8bit;
},
function(){
const ani_spiny_lobster_8bit = (() => {
  // イセエビ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1014";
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
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    r: "#e0311f", R: "#ff6633", d: "#96141a",
    h: "#ffc26b", b: "#f5ad73", l: "#b8241d",
    e: "#1a0e12", w: "#fff2c2"
  };

  function scene(f) {
    const sw = Math.sin(f * Math.PI * 2 / 48);
    const ant = Math.round(sw * 1.1);
    const fan = Math.sin(f * Math.PI * 2 / 24) > 0 ? 1 : 0;
    // 小さな脚（お腹側）
    px(11, 16, pal.l); px(11, 17, pal.d);
    px(13, 16, pal.l); px(13, 17, pal.d);
    px(15, 15, pal.l); px(16, 16, pal.d);
    px(17, 14, pal.l); px(18, 15, pal.d);
    // 豪華な朱色の甲羅と節
    art(6, 9, [
      "........RhhR.",
      ".......RRrRR.",
      ".....rRRrRer.",
      "....hRrRRrRRr",
      "...rRRrRdRRR.",
      "..rRRdRRdR...",
      ".rRRdRrd.....",
      ".ddrd........"
    ], pal);
    // 広がる尾扇（開閉）
    if (fan) {
      art(3, 16, [
        ".rR..",
        "rRhr.",
        "drRd.",
        ".dd.."
      ], pal);
    } else {
      art(3, 16, [
        "..rR.",
        ".rRr.",
        "dRrd.",
        ".dd.."
      ], pal);
    }
    // 艶やかなハイライトの移動
    const hx = 9 + (Math.floor(f / 6) % 7);
    const hy = 14 - Math.floor((hx - 9) * 0.5);
    px(hx, hy, pal.w);
    // 長く滑らかな二本の触角（太くなりすぎないシャープな曲線）
    for (let x = 16; x >= 4; x--) {
      const t = (16 - x) / 12;
      const y1 = Math.round(8 - t * 5 + Math.sin(t * Math.PI) * -0.8 + ant * t * 0.9);
      dot(x, y1, x % 3 === 0 ? "#ffb859" : "#d92b1e");
      dot(x, y1 + 1, "#5c1116");
    }
    for (let x = 17; x >= 6; x--) {
      const t = (17 - x) / 11;
      const y2 = Math.round(9 - t * 3.5 - ant * t * 0.55);
      dot(x, y2, "#b52018");
    }
    // 先端の小さなひげ
    dot(19, 12, "#d92b1e");
    dot(20, 12 + (f % 16 < 8 ? 0 : 1), "#ff944d");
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
return ani_spiny_lobster_8bit;
},
function(){
const ani_rainbow_trout_8bit = (() => {
  // ニジマス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#18242e";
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
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    t: "#3d7a82", T: "#64a6a6", d: "#1d2b36",
    s: "#cce0eb", w: "#f2faff", b: "#8ca7b8",
    p: "#f26ba0", P: "#ffadd0",
    f: "#7194a3", e: "#182026"
  };

  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.8);
    const sw = Math.round(Math.sin(f * Math.PI * 2 / 16) * 0.9);
    // 尾びれ（軽やかにくねらせる）
    art(3, 10 + bob + sw, [
      "fd.",
      "ff.",
      ".ff",
      "ff.",
      "fd."
    ], pal);
    // 銀色の流線形ボディと虹色の帯
    art(6, 8 + bob, [
      ".....fff......",
      "...tTtTdTt....",
      "..tTdTtTdTtT..",
      ".tsTtsTtsTsws.",
      "spPPppPPppPwes",
      "swwwwwwswwwwss",
      ".bwwswwwwwbsb.",
      "...fbb...fb..."
    ], pal);
    // 瞳の光沢
    px(18, 12 + bob, pal.w);
    // 虹色の帯を走るきらめき
    const rx = 7 + (Math.floor(f / 4) % 9);
    px(rx, 12 + bob, pal.w);
    // 澄んだ水泡がぷくぷく昇る（はっきり見える水色）
    const b1y = 10 - (Math.floor(f / 3) % 8);
    const b2y = 8 - (Math.floor((f + 18) / 4) % 6);
    const b3y = 11 - (Math.floor((f + 8) / 3) % 9);
    dot(19, Math.max(2, b1y), "#66b8eb");
    dot(20, Math.max(2, b1y), "#e8fbff");
    dot(10, Math.max(2, b2y), "#73c4f0");
    dot(14, Math.max(2, b3y), "#57ace3");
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
return ani_rainbow_trout_8bit;
},
function(){
const ani_cabbage_butterfly_8bit = (() => {
  // モンシロチョウ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f2433";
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
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    w: "#ffffff", t: "#e1ebfa", s: "#a6b8d6",
    b: "#2a3045", m: "#5c6782"
  };

  function scene(f) {
    const fl = Math.sin(f * Math.PI * 2 / 24);
    const bob = fl > 0.3 ? -1 : fl < -0.5 ? 1 : 0;
    const state = fl > 0.25 ? 0 : fl > -0.35 ? 1 : 2;
    // 細くて繊細な触角（太くならないようpostで描写）
    dot(10, 5 + bob, "#3b4259"); dot(9, 4 + bob, "#3b4259"); dot(8, 3 + bob, "#23283b");
    dot(13, 5 + bob, "#3b4259"); dot(14, 4 + bob, "#3b4259"); dot(15, 3 + bob, "#23283b");
    // 丸く柔らかな白い翅と小さな黒い斑点（ひらひら羽ばたき）
    if (state === 0) {
      art(3, 6 + bob, [
        ".bbwww...mm...wwwbb.",
        "bwwwwww..bb..wwwwwwb",
        "wwwwwwwt.mm.twwwwwww",
        "wwwbwwwt.bb.twwwbwww",
        "twwwwwws.mm.swwwwwwt",
        ".sswwwt..bb..twwwss.",
        "..wwwwwt.mm.twwwww..",
        "..wwbwwt.bb.twwbww..",
        "..twwwws.bb.swwwwt..",
        "...twws..bb..swwt...",
        "....ss........ss...."
      ], pal);
    } else if (state === 1) {
      art(5, 6 + bob, [
        ".bbww..mm..wwbb.",
        "bwwwwt.bb.twwwwb",
        "wwwwwt.mm.twwwww",
        "wwbwwt.bb.twwbww",
        "twwwws.mm.swwwwt",
        ".sswt..bb..twss.",
        "..wwwt.mm.twww..",
        "..wbwt.bb.twbw..",
        "..twws.bb.swwt..",
        "...ts..bb..st...",
        "....s......s...."
      ], pal);
    } else {
      art(7, 6 + bob, [
        ".bbw.mm.wbb.",
        "bwwt.bb.twwb",
        "wwwt.mm.twww",
        "wbwt.bb.twbw",
        "twws.mm.swwt",
        ".sst.bb.tss.",
        "..wt.mm.tw..",
        "..wt.bb.tw..",
        "..ts.bb.st..",
        "...s.bb.s..."
      ], pal);
    }
    // 羽ばたきに伴う小さな花粉のきらめき
    if (f % 16 < 8) {
      dot(3 + (f % 2), 18, "#f2b824");
      dot(20, 6 + (f % 3), "#ffd84d");
    } else {
      dot(19, 17, "#f2b824");
      dot(4, 5, "#ffd84d");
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
return ani_cabbage_butterfly_8bit;
},
function(){
const ani_sawtooth_stag_8bit = (() => {
  // ノコギリクワガタ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#210e0e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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

  const pal = {
    r: "#ad3918", R: "#db622a", d: "#6e1d10",
    h: "#ffa85c", w: "#ffe3a8", l: "#5e1c14", e: "#1a0c0e"
  };

  function scene(f) {
    const jaw = Math.sin(f * Math.PI * 2 / 24);
    const pinch = jaw > 0.2 ? 1 : 0;
    const twitch = f % 16 < 8 ? 0 : 1;
    // 立派な湾曲したノコギリ大アゴ（ぐっと開閉）
    if (pinch) {
      art(7, 3, [
        "..Rr..rR..",
        ".rRd..dRr.",
        "rRh.rr.hRr",
        "rRd....dRr",
        ".Rr....rR."
      ], pal);
    } else {
      art(6, 3, [
        "..Rr....rR..",
        ".rRd....dRr.",
        "rRh..rr..hRr",
        "rRd......dRr",
        ".Rr......rR."
      ], pal);
    }
    // 6本の脚（力強く踏ん張る）
    px(6, 9 - twitch, pal.l); px(5, 8 - twitch, pal.d); px(4, 9 - twitch, pal.l);
    px(17, 9 - twitch, pal.l); px(18, 8 - twitch, pal.d); px(19, 9 - twitch, pal.l);
    px(6, 13, pal.l); px(5, 13, pal.d); px(4, 14, pal.l);
    px(17, 13, pal.l); px(18, 13, pal.d); px(19, 14, pal.l);
    px(7, 17, pal.l); px(5, 18, pal.d); px(4, 19, pal.l);
    px(16, 17, pal.l); px(18, 18, pal.d); px(19, 19, pal.l);
    // 頭部・前胸背板・艶やかな上翅
    art(8, 8, [
      "errRRrre",
      "rRRhRRrd",
      ".rRRRRd.",
      "rRRhRRrd",
      "rRRRRrrd",
      "rRRdRRrd",
      "rRhdrhRd",
      "rRRdRRrd",
      "rRRdRRrd",
      "rRrdrrrd",
      ".rddrrd.",
      "..dddd.."
    ], pal);
    // 上翅の上を走る艶のハイライト
    const sy = 13 + (Math.floor(f / 6) % 5);
    px(10, sy, pal.w);
    px(13, Math.min(17, sy + 1), pal.h);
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
return ani_sawtooth_stag_8bit;
}
]);
