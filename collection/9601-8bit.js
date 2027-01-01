window.pixelBatch("9601-8bit",[
function(){
const cloth_red_sweater_8bit = (() => {
  // 赤いセーター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#f0a010");
    }
    dot(x, y, "#fff6c0");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = { L: "#ff7a62", R: "#dc2e3a", r: "#ac162c", d: "#740c24", n: "#3a0816", K };
  // 身頃の中央にケーブル編み、列3と13の暗線で袖を分ける
  const TOP = [
    ".....dLrLrLd.....",
    "...RRdnnnnndRR...",
    ".LLRRRdddddRRRRr.",
    "LLRRRRRRRRRRRRRrr",
    "LRRKRRrRLRrRrKRrr",
    "LRRKRRrLrLrRrKRrr",
    "LRRKRRrRLRrRrKRrr",
    "LRRKRRrLrLrRrKRrr",
    "LRrKRRrRLRrRrKrrr",
    "LRrKRRrLrLrRrKrrr",
    "LRrKRRrRLRrRrKrrr",
    "LRrKRRrLrLrRrKrrr"
  ];

  function scene(f) {
    const T = f * Math.PI / 24;
    const s = Math.round(Math.sin(T)), h = Math.round(Math.sin(T - 1.3));
    art(3, 3, TOP, P);
    art(6, 15, ["KRRrRLRrRrK"], P);
    art(3 + s, 15, ["dddd", "LdRd", "LdRd", "rdrd"], P);
    art(16 + s, 15, ["dddd", "RdRd", "RdRd", "rdrd"], P);
    art(7 + h, 16, ["ddddddddd", "LdRdRdRdr", "LdRdRdRdr", "rdrdrdrdr"], P);
    // 毛糸のつやがケーブルを流れ落ちる
    const glow = 7 + Math.floor(f / 3);
    if (glow <= 14) {
      if (glow % 2) px(11, glow, "#ffc4a8");
      else { px(10, glow, "#ffc4a8"); px(12, glow, "#ff9a80"); }
      px(6, glow, "#ff9a80");
    }
    spark(f, 30, 4, 5);
    spark(f, 6, 19, 5);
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
return cloth_red_sweater_8bit;
},
function(){
const cloth_white_shirt_8bit = (() => {
  // 白いワイシャツ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#3f9cf0");
    }
    dot(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = {
    W: "#ffffff", w: "#e6edfc", g: "#b4c0e2", G: "#7e8ab8", d: "#8c98c4", K,
    C: "#72acff", B: "#2a5ed4", b: "#172f80", Y: "#ffd040", y: "#c88a10"
  };
  // 立った襟の下端と袖の境目を暗線で締める
  const BODY = [
    "....gWWdddWWg....",
    "..wwKWWWCWWWKgg..",
    ".wwwwKWWBWWKgggg.",
    "wwwKwwKKbKKwwKggg",
    "WwwKWWwwwwwwwKggg",
    "WwwKWWwwwwwwwKggg",
    "WwwKWWwwwwGGGKggg",
    "WwwKWWwwwwgwgKggg",
    "WwwKWWwwwwgggKggg",
    "WwwKWWwwwwwwwKggg",
    "WwwKWWwwwwwwwKggg",
    "GGGKWWwwwwwwgKGGG",
    "WWWKWWwwwwwggKwww",
    "WbWKWWwwwwwggKwbw",
    "....KWwwgwwgK....",
    ".....ggg.ggg....."
  ];
  // ネクタイ（下ほど風で大きく揺れる）
  const TIE = [
    "",
    "",
    "",
    "",
    "..B..",
    ".CBb.",
    ".CBb.",
    ".YYy.",
    ".CBb.",
    ".BCb.",
    "CCBbb",
    "BCCbb",
    ".BCb.",
    "..b.."
  ];

  function scene(f) {
    const T = f * Math.PI / 24;
    art(3, 3, BODY, P);
    TIE.forEach((row, j) => {
      const sway = Math.round(Math.sin(T * 2 - j * 0.35) * Math.max(0, Math.min(1.4, (j - 6) / 3)));
      art(9 + sway, 3 + j, [row], P);
    });
    // 袖口のわずかな揺れと清潔なつや
    if (Math.sin(T * 2) > 0.5) { px(4, 16, "#ffffff"); px(18, 16, "#ffffff"); }
    const sh = Math.floor(f / 2) - 4;
    if (sh >= 0 && sh < 9) { px(4, 8 + sh, "#bfe4ff"); px(5, 7 + sh, "#bfe4ff"); }
    spark(f, 14, 4, 4);
    spark(f, 36, 19, 4);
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
return cloth_white_shirt_8bit;
},
function(){
const cloth_yellow_raincoat_8bit = (() => {
  // 黄色いレインコート　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = { L: "#fff27a", Y: "#ffd21a", y: "#ee9e00", o: "#b86400", n: "#6a3406", B: "#2262d0", K };
  const TOP = [
    "......LLYyy......",
    "....LLYYYYYyy....",
    "....LYonnnoYy....",
    "....LYnnnnnYy....",
    "....LYonnnoYy....",
    "...LLYYoooYYyy...",
    "..LYKLYYBYYyKyy..",
    ".LYYKLYYYYYyKyyy.",
    ".LYYKLYYBYYyKyyy.",
    ".LYyKoooYoooKyyo.",
    ".LYyKYLyYYLyKyyo.",
    ".oooKLYYBYYyKooo."
  ];

  // 雨粒：落ちてきて肩や脇で小さく弾ける
  function drop(f, at, x, top, hit) {
    const t = (f - at + 24) % 24;
    const y = top + t;
    if (y < hit) {
      dot(x, y, "#1f7ad8");
      dot(x, y - 1, "#7cc8ff");
    } else if (y < hit + 4) {
      const r = y < hit + 2 ? 1 : 2;
      dot(x - 1, hit - r + 1, "#2e90e8");
      dot(x + 1, hit - r + 1, "#2e90e8");
      if (r === 1) dot(x, hit, "#8fd4ff");
    }
  }

  function scene(f) {
    const h = Math.round(Math.sin(f * Math.PI / 24));
    art(3, 3, TOP, P);
    art(7 + h, 15, ["LYYYoYYyy"], P);
    art(6 + h, 16, ["LYYYYoYYYyy", "LYYYYYYYyyy", "ooooooooooo"], P);
    const sh = Math.floor(f / 3) % 16;
    if (sh < 7) { px(8, 9 + sh, "#fffbd0"); px(9, 9 + sh, "#fff27a"); }
    drop(f, 0, 4, 2, 8);
    drop(f, 9, 19, 2, 9);
    drop(f, 15, 3, 6, 19);
    drop(f, 4, 20, 3, 17);
    drop(f, 18, 17, 1, 5);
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
return cloth_yellow_raincoat_8bit;
},
function(){
const cloth_winter_coat_navy_8bit = (() => {
  // 紺のダッフルコート　12fps・48コマ
  const S = 24, N = 48, K = "#1c1020";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = {
    L: "#5478c4", N: "#2c448a", n: "#1e2e62", d: "#121a40", R: "#b82c40",
    c: "#f0dcac", t: "#ffc470", T: "#b46a22", K
  };
  const HOOD = [
    "......LNNNn......",
    "....LLNNNNNNn....",
    "....LNdddddNn....",
    "....LNdRRRdNn....",
    "....LNNdddNNn...."
  ];
  const BODY = [
    "..LLNNLLdLLNNnn..",
    ".LLNKNNNdNNNKNnn.",
    ".LNNKcctTTccKNnn.",
    ".LNNKNNNdNNNKNnn.",
    ".LNNKcctTTccKNnn.",
    ".LNnKNNNdNNNKnnn.",
    ".LNnKcctTTccKnnn.",
    ".dddKLNNdNNnKddd.",
    ".dtdKLNNdNNnKdtd."
  ];

  // 冬風に舞う雪
  function snow(f, at, x) {
    const t = (f + at) % 48;
    const y = 2 + Math.floor(t * 0.4);
    const sx = x + Math.round(Math.sin(t * Math.PI / 8));
    if (!g[y * S + sx] && !g[y * S + sx - 1] && !g[y * S + sx + 1]) dot(sx, y, t % 8 < 4 ? "#4f8fe0" : "#8cbcf4");
  }

  function scene(f) {
    const T = f * Math.PI / 24;
    const hood = Math.round(Math.sin(T - 0.8));
    const h = Math.round(Math.sin(T - 2));
    art(3, 7, BODY, P);
    art(3 + hood, 2, HOOD, P);
    art(7 + h, 16, ["LNNNdNNNn"], P);
    art(6 + h, 17, ["LNNNNdNNNnn", "LNNNNdNNNnn", "ddddddddddd"], P);
    // トグルを順に照らす
    const k = Math.floor(f / 8);
    if (k < 3) { px(11, 9 + k * 2, "#fff0c0"); px(10, 9 + k * 2, "#ffc470"); }
    snow(f, 0, 3);
    snow(f, 17, 20);
    snow(f, 33, 3);
    snow(f, 41, 19);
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
return cloth_winter_coat_navy_8bit;
},
function(){
const cloth_summer_dress_8bit = (() => {
  // 水色のワンピース　12fps・48コマ
  const S = 24, N = 48, K = "#1e2250";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#f0a010");
    }
    dot(x, y, "#fff6c0");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = { L: "#cdf2ff", B: "#88d2f8", b: "#54a6e4", d: "#3478c0", W: "#ffffff", g: "#b8c8ea", K };
  const TOP = [
    "....LBb...LBb....",
    "...LBBBdddBBBb...",
    ".LLBBBBBBBBBBBbb.",
    ".LBBKLBBBBBbKBbb.",
    ".WWg.LBBBBBb.WWg.",
    ".....LBBBBbb.....",
    ".....WWWWWWg.....",
    ".....LWWgWWb....."
  ];
  const SKIRT = [
    "....LBWBBBWBb....",
    "...LBBWBBBWBBb...",
    "...LBBdBBBdBBb...",
    "..LBBdBBBBBdBBb..",
    "..LBBdBBdBBdBBb..",
    ".LBBdBBBdBBBdBBb.",
    ".LBBdBBBdBBBdBBb.",
    ".WWWbWWWbWWWbWWg."
  ];

  function scene(f) {
    const T = f * Math.PI / 24;
    art(3, 3, TOP, P);
    SKIRT.forEach((row, j) => {
      const sway = Math.round(Math.sin(T - j * 0.3) * Math.min(1.2, (j + 1) / 4));
      art(3 + sway, 11 + j, [row], P);
    });
    // リボンの結び目がひらり
    if (Math.sin(T * 2) > 0.3) { px(8, 9, "#ffffff"); px(14, 9, "#ffffff"); }
    // そよ風
    const w = f % 24;
    if (w < 10) {
      dot(1 + Math.floor(w / 3), 9, "#5cb4ec");
      dot(2 + Math.floor(w / 3), 9, "#9cd8f8");
    }
    spark(f, 4, 19, 4);
    spark(f, 28, 3, 5);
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
return cloth_summer_dress_8bit;
},
function(){
const cloth_shorts_beige_8bit = (() => {
  // ベージュの短パン　12fps・48コマ
  const S = 24, N = 48, K = "#2e1a18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#f0a010");
    }
    dot(x, y, "#fff6c0");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = {
    L: "#fce8b8", B: "#e6c384", b: "#c29656", d: "#94683a",
    N: "#24346e", n: "#5068b8", Y: "#ffd838", y: "#c88c10", K
  };
  const WAIST = [
    "..nNnNNNNNNNnNn..",
    "..NNNNNyYYNNNNN..",
    "..NNNNNyKYNNNNN..",
    "..LBBdBBdBBdBBb..",
    ".LBBdBBBdBBBdBBb.",
    ".LBdBBBBdBBBBdBb.",
    ".LBBBBBBdBBBBBBb."
  ];
  // 股下を大きく抜いて二本の裾を見せる
  const LEFT = [
    "LBBBBBB",
    "LdddBBB",
    "LdLbdBB",
    "LdBbdBB",
    "LdddBBB",
    "LBBBBBB",
    "LLLLLLL",
    "bbbbbbd"
  ];
  const RIGHT = [
    "BBBBBBb",
    "BBBdddb",
    "BBdLbdb",
    "BBdBbdb",
    "BBBdddb",
    "BBBBBBb",
    "LLLLLLb",
    "dbbbbbb"
  ];

  function scene(f) {
    const T = f * Math.PI / 24;
    const l = Math.round(Math.sin(T * 2)), r = Math.round(Math.sin(T * 2 - 2));
    art(3, 4, WAIST, P);
    // 左右の裾が別々の拍子で軽く揺れる
    LEFT.forEach((row, j) => art(3 + (j > 3 ? l : 0), 11 + j, [row], P));
    RIGHT.forEach((row, j) => art(13 + (j > 3 ? r : 0), 11 + j, [row], P));
    // 股上の縫い目
    px(10, 11, "#e6c384"); px(11, 11, "#94683a"); px(12, 11, "#e6c384");
    px(10, 12, "#c29656"); px(12, 12, "#c29656");
    const sh = Math.floor(f / 2);
    if (sh < 13) { px(5 + sh, 4, "#a8bcff"); px(6 + sh, 4, "#d8e2ff"); }
    spark(f, 30, 11, 5);
    spark(f, 6, 4, 4);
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
return cloth_shorts_beige_8bit;
},
function(){
const cloth_red_scarf_knit_8bit = (() => {
  // 赤いチェックマフラー　12fps・48コマ
  const S = 24, N = 48, K = "#200c18";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // タータン柄：太い黒帯と細い白線の交差
  function tartan(u, v) {
    const a = u % 5 === 1, b = v % 4 === 1;
    const c = u % 5 === 3, d = v % 4 === 3;
    if (a && b) return "#2a0c1c";
    if (a || b) return c || d ? "#94405c" : "#6c1028";
    if (c && d) return "#ffe4d8";
    if (c || d) return "#f07468";
    return "#dc2c38";
  }
  const LOOP = [
    "....xxxxxxxxx....",
    "..xxxxxxxxxxxxx..",
    ".xxx.........xxx.",
    ".xx...........xx.",
    ".xxx.........xxx.",
    "..xxxxxxxxxxxxx..",
    "...kkxxxxxxxkk..."
  ];

  function tail(x, len, phase, T, shift) {
    for (let j = 0; j < len + 2; j++) {
      const sway = Math.round(Math.sin(T - j * 0.35 + phase) * Math.min(1, j / 4));
      for (let i = 0; i < 5; i++) {
        if (j < len) px(x + i + sway, 10 + j, tartan(i + shift, j + 2));
        else if (i % 2 === 0) px(x + i + sway, 10 + j, j === len ? tartan(i + shift, 0) : "#ffb4a4");
      }
    }
  }

  function scene(f) {
    const T = f * Math.PI / 24;
    LOOP.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const m = row[i];
        if (m === "x") px(3 + i, 3 + j, tartan(i, j));
        else if (m === "k") px(3 + i, 3 + j, "#8c142c");
      }
    });
    tail(12, 7, 1.6, T, 2);
    tail(6, 9, 0, T, 0);
    // 毛糸のふくらみに光
    const sh = Math.floor(f / 3);
    if (sh < 11) { px(5 + sh, 4, "#ffd8d0"); px(6 + sh, 3, "#ffd8d0"); }
    // 風の筋
    const w = (f + 8) % 24;
    if (w < 8) {
      dot(2 + Math.floor(w / 3), 15, "#6aa8e8");
      dot(3 + Math.floor(w / 3), 15, "#a4ccf4");
    }
    if (w > 11 && w < 20) {
      dot(17 + Math.floor((w - 12) / 2), 13, "#6aa8e8");
      dot(18 + Math.floor((w - 12) / 2), 13, "#a4ccf4");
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
return cloth_red_scarf_knit_8bit;
},
function(){
const cloth_blue_sneakers_8bit = (() => {
  // 青いスニーカー　12fps・48コマ
  const S = 24, N = 48, K = "#140c28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭付きで重ね描き（手前の靴が奥の靴と分かれる）
  function part(x, y, rows, pal) {
    for (const edge of [true, false]) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = pal[row[i]];
          if (!c) continue;
          if (edge) {
            px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
            px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
          } else px(x + i, y + j, c);
        }
      });
    }
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = { L: "#78acff", B: "#2a60e4", b: "#1a3ca0", d: "#0e1a4c", W: "#ffffff", w: "#bcc8ec", s: "#6c78a0" };
  const SHOE = [
    "........LBBb..",
    "......LBBddBB.",
    ".....LWdBBBBBb",
    "...LBWBWBBBBBb",
    ".LLBBBBBBWWBbb",
    "LBBBBWWWWBBBbb",
    "LBBBBBBBBBbbbb",
    "WWWWWWWWWWWWWw",
    ".wwwswwwswwws."
  ];

  function hop(f, at) {
    const t = (f - at + N) % N;
    return t < 12 ? [0, 1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0][t] : 0;
  }
  function dust(f, at, x, y) {
    const t = (f - at + N) % N - 10;
    if (t < 0 || t > 5) return;
    const d = Math.floor(t / 2);
    dot(x - d, y - (t > 2 ? 1 : 0), "#8c96b8");
    if (t < 4) dot(x - d - 1, y, "#b4bcd8");
  }

  function scene(f) {
    const a = hop(f, 0), b = hop(f, 24);
    part(3, 4 - a, SHOE, P);
    part(7, 12 - b, SHOE, P);
    // 靴ひもとメッシュのきらめき
    const sh = f % 24;
    if (sh < 6) {
      px(7 + sh, 10 - a - (sh > 3 ? 1 : 0), "#e8f4ff");
      px(12 + sh, 18 - b - (sh > 3 ? 1 : 0), "#e8f4ff");
    }
    dust(f, 0, 3, 12);
    dust(f, 24, 6, 20);
    // 跳ねた時のスピード線
    if (a === 2) { dot(19, 7, "#5890f0"); dot(20, 7, "#98bcf8"); dot(20, 9, "#98bcf8"); }
    if (b === 2) { dot(2, 15, "#98bcf8"); dot(3, 15, "#5890f0"); dot(2, 17, "#98bcf8"); }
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
return cloth_blue_sneakers_8bit;
},
function(){
const cloth_wool_gloves_8bit = (() => {
  // 灰色の毛糸手袋　12fps・48コマ
  const S = 24, N = 48, K = "#221a34";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  // 輪郭付きで重ね描き
  function part(x, y, rows) {
    for (const edge of [true, false]) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = P[row[i]];
          if (!c) continue;
          if (edge) {
            px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
            px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
          } else px(x + i, y + j, c);
        }
      });
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = { L: "#f6f7fc", G: "#ccd0e0", d: "#9aa1c0", R: "#dc3440", r: "#9c1830", W: "#ffffff", w: "#c8cce0" };
  // 指の間は中間色の筋で区切った五本指
  const GLOVE = [
    "....Ld....",
    "..LdLdLd..",
    "LdLdLdLd..",
    "LdLdLdLd..",
    "LdLdLdLd..",
    "LdLdLdLd..",
    "LGGGGGGGLG",
    "LGGGGGGdGd",
    "LGdGdGGGd.",
    "LGGGGGGd..",
    ".ddddddd..",
    ".RRRRRRr..",
    ".WWWWWWw..",
    ".RRRRRRr.."
  ];
  const MIRROR = GLOVE.map(row => row.split("").reverse().join(""));

  // 指先だけを左右にずらして手を振る
  function glove(x, y, rows, bend) {
    const moved = rows.map((row, j) => {
      const s = j < 3 ? bend : 0;
      return ".".repeat(1 + s) + row + ".".repeat(1 - s);
    });
    part(x - 1, y, moved);
  }

  function scene(f) {
    const b = Math.round(Math.sin(f * Math.PI / 8) * (f < 32 ? 1 : 0));
    const lift = f >= 34 && f < 46 ? 1 : 0;
    glove(2, 3, MIRROR, b);
    glove(11, 7 - lift, GLOVE, -b);
    // 毛糸の目がふわっと光る
    const sh = Math.floor(f / 2) % 12;
    if (sh < 5) {
      px(6 + sh, 12 - sh, "#ffffff");
      px(13 + sh, 16 - sh - lift, "#ffffff");
    }
    // バイバイの動き線
    if (b !== 0) {
      dot(b < 0 ? 13 : 14, 3, "#4c88e0");
      dot(b < 0 ? 14 : 15, 4, "#4c88e0");
      dot(b < 0 ? 7 : 8, 20, "#4c88e0");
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
return cloth_wool_gloves_8bit;
},
function(){
const cloth_beret_red_8bit = (() => {
  // 赤いベレー帽　12fps・48コマ
  const S = 24, N = 48, K = "#2a0a1a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#f0a010");
    }
    dot(x, y, "#fff6c0");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = { W: "#ffd0c0", L: "#ff7460", R: "#e02c38", r: "#b0122c", d: "#740a24" };
  const BERET = [
    "........LRr........",
    "........Rr.........",
    "......LLddRRr......",
    "...LLLRRRRRRRRRr...",
    "..LWWLRRRRRRRRRRr..",
    ".LWLLRRRRRRRRRRRrr.",
    "LLRRRRRRRRRRRRRRrrr",
    "LRRRRRRRRRRRRRRrrrd",
    "rRRRRRRRRRRRRrrrddd",
    ".ddrrrrrrrrrrrrddd.",
    "....dddddddddd.....",
    "....rLrRrRrRrd.....",
    "....rrrrrrrrdd....."
  ];

  function scene(f) {
    const T = f * Math.PI / 24;
    // 斜めにかしげながら左右の高さがゆっくり入れ替わる
    const slope = 0.08 + 0.13 * Math.sin(T);
    const bob = Math.round(0.8 * Math.sin(T * 2));
    BERET.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        px(2 + i, 6 + j + bob + Math.round((i - 9) * slope), P[row[i]]);
      }
    });
    // フェルトの光
    const sh = Math.floor(f / 2) - 2;
    if (sh >= 0 && sh < 11) {
      const x = 7 + sh;
      const y = 10 + bob + Math.round((x - 11) * slope);
      px(x, y, "#ff9c88"); px(x + 1, y - 1, "#ff9c88");
    }
    spark(f, 24, 4, 5);
    spark(f, 40, 19, 4);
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
return cloth_beret_red_8bit;
}
]);
