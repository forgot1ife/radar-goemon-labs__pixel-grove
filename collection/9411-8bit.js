window.pixelBatch("9411-8bit",[
function(){
const food_katsu_curry_8bit = (() => {
  // カツカレー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, baseY, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) * 0.8);
      const sy = baseY - k;
      dot(sx + 1, sy, "#9ea8c4");
      dot(sx, sy, "#ffffff");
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    D: "#f2f6fb", d: "#c6d0e0", B: "#3d66b8",
    W: "#ffffff", w: "#e6e0d5",
    C: "#853814", c: "#57220d", h: "#c46828",
    O: "#f2811d",
    K: "#eba336", k: "#994c16", y: "#ffdc75",
    P: "#f7d4c6", p: "#d49c8e",
    F: "#e02d3c", f: "#ff8c8c"
  };

  function scene(f) {
    // 白い大皿＋白ご飯・濃い茶カレールー・ロースとんかつ・赤い福神漬け
    art(3, 10, [
      "...WWWWw..........",
      "..WWWWWWwCCCCCCC..",
      ".DWWWWWWCccOCCCCh.",
      "DDWWWWkyKkyKkyKChD",
      "DDwWWkKKkKKkKKKcCD",
      "DDwWFFkPkPkPkPPcCD",
      ".DDfFFkpkpkpkpkcd.",
      ".DDDwwCccccccccdd.",
      "..DBdddddddddddB..",
      "...dddddddddddd..."
    ], PAL);
    // カレールーに艶が斜めに流れる＆とんかつがきらめく
    const t = Math.floor(f / 4) % 12;
    if (t >= 0 && t <= 4) {
      const cx = 14 + t;
      if (cx <= 18) px(cx, 12 + (t > 2 ? 1 : 0), "#e09148");
      if (cx <= 17) px(cx + 1, 13, "#f7c479");
    }
    if (t === 6 || t === 7) px(10, 13, "#fff8c7");
    if (t === 9 || t === 10) px(13, 14, "#ffffff");
    // 湯気
    steam(7, 8, 5, f, 0);
    steam(12, 8, 5, f, 2);
    steam(16, 9, 4, f, 4);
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
return food_katsu_curry_8bit;
},
function(){
const food_doria_shrimp_8bit = (() => {
  // シーフードドリア　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, baseY, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) * 0.8);
      const sy = baseY - k;
      dot(sx + 1, sy, "#9ea8c4");
      dot(sx, sy, "#ffffff");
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    D: "#fffaf0", d: "#d6cabd", R: "#cc4331",
    W: "#fffdf7", w: "#ebe4d6",
    C: "#e8922c", c: "#a64f14", h: "#ffd15c",
    Y: "#ffd447",
    E: "#e84a32", e: "#ff9d80",
    Q: "#f2e4cf", q: "#c4a88b",
    G: "#3c9438", g: "#82db6b"
  };

  function scene(f) {
    // 取っ手付きグラタン皿とこんがりチーズ・ホワイトソース・海老・ホタテ・サフランライス
    art(3, 11, [
      "...DDcCCWWWWwDD...",
      "..DWCchChWGEeQqD..",
      "DDWcCWWcWgEEeQQWDD",
      "DDWChYWcWWeeWWChDD",
      ".DWwcWhYWWcWhCcWD.",
      ".DRRRRRRRRRRRRRRD.",
      "..DDDDDDDDDDDDDD..",
      "..dddddddddddddd..",
      "...dddddddddddd..."
    ], PAL);
    // チーズがぐつぐつ弾けて光る（2箇所を時間差で）
    const p1 = Math.floor(f / 4) % 12;
    const p2 = (p1 + 6) % 12;
    if (p1 === 0 || p1 === 1) { px(8, 12, "#fff7b8"); px(7, 13, "#fff7b8"); }
    else if (p1 === 2 || p1 === 3) { px(8, 12, "#ffffff"); }
    if (p2 === 0 || p2 === 1) { px(15, 14, "#fff7b8"); px(16, 14, "#ffe48a"); }
    else if (p2 === 2 || p2 === 3) { px(15, 13, "#ffffff"); }
    // 海老の艶
    if (p1 >= 5 && p1 <= 7) px(13, 12, "#ffffff");
    // 湯気
    steam(7, 9, 5, f, 0);
    steam(12, 8, 5, f, 2);
    steam(16, 9, 4, f, 4);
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
return food_doria_shrimp_8bit;
},
function(){
const food_strawberry_waffle_8bit = (() => {
  // いちごワッフル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    D: "#fff7fa", d: "#ded0d7", G: "#e0a534",
    W: "#f5b83d", w: "#d4841c", h: "#ffe680", b: "#7d3d14",
    C: "#ffffff", c: "#dfd7eb",
    R: "#eb364b", r: "#bd1c36", p: "#ff8c9b", Y: "#ffe885",
    M: "#47b54a", m: "#286e2e", l: "#9bf08d"
  };

  function scene(f) {
    const sw = Math.round(Math.sin(f * Math.PI / 12) * 0.55);
    // 金縁のデザート皿
    art(3, 17, [
      ".DDDDDDDDDDDDDDDD.",
      "DGddddddddddddddGD",
      "..dddddddddddddd.."
    ], PAL);
    // 格子模様のこんがりベルギーワッフル
    art(4, 11, [
      "..hhhhhWWWhhhhh.",
      ".hWbbWbbWbbWbbWh",
      ".hWWWWWWWWWWWWWh",
      "wWWbbWbbWbbWbbWW",
      "wWWWWWWWWWWWWWWw",
      "bwwbbwbbwbbwbbwb",
      ".bwwwwwwwwwwwwb."
    ], PAL);
    // いちごソースのしずく
    px(6, 14, PAL.R); px(7, 15, PAL.R); px(16, 14, PAL.r);
    // 生クリームの山
    art(8, 8, [
      "...C...",
      "..CCC..",
      ".cCCCc.",
      "cCCCCCc",
      ".cCCCc."
    ], PAL);
    px(11 + sw, 7, "#ffffff");
    // 真っ赤ないちごとミント葉
    art(9, 4, [
      "...Mlm..",
      "..mMMM..",
      "..pRYR..",
      ".pRRYRr.",
      ".RYRRYr.",
      "..rRr..."
    ], PAL);
    // サイドの小さなミント葉
    px(15, 9, PAL.l); px(16, 9, PAL.M); px(16, 10, PAL.m);
    // いちごのハイライトときらめき
    const t = Math.floor(f / 4) % 12;
    if (t >= 0 && t <= 4) {
      px(10, 7 + (t > 2 ? 1 : 0), "#ffffff");
    }
    if (t === 1 || t === 2) {
      dot(17, 5, "#fff4ad"); dot(16, 5, "#ffffff"); dot(18, 5, "#ffffff"); dot(17, 4, "#ffffff"); dot(17, 6, "#ffffff");
    } else if (t === 7 || t === 8) {
      dot(6, 7, "#fff4ad"); dot(5, 7, "#ffffff"); dot(7, 7, "#ffffff"); dot(6, 6, "#ffffff"); dot(6, 8, "#ffffff");
    } else if (t === 3 || t === 9) {
      dot(17, 5, "#ffe48a");
    }
    // 右下にそっと小さなベリー飾り
    px(17, 15, PAL.R); px(18, 15, PAL.p);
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
return food_strawberry_waffle_8bit;
},
function(){
const food_choco_muffin_8bit = (() => {
  // チョコマフィン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, baseY, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) * 0.7);
      const sy = baseY - k;
      dot(sx + 1, sy, "#9ea8c4");
      dot(sx, sy, "#ffffff");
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    C: "#8f4e3c", c: "#69362b", d: "#47231e", h: "#b57259",
    A: "#241010", a: "#47221f", g: "#d9b4a3",
    W: "#fffafa",
    P: "#edd4b2", p: "#c9a57d", S: "#8f4532"
  };

  function scene(f) {
    // 焼きたてのふっくら弾み
    const hop = Math.sin(f * Math.PI / 12) > 0.72 ? -1 : 0;
    // 縞模様のマフィンカップ
    art(5, 14, [
      "PSPSPSPSPSPSPS",
      "pSPSPSPSPSPSpS",
      ".pSPSPSPSPSpS.",
      ".pSPSPSPSPSpS.",
      "..pSPSPSPSpS..",
      "..pSpSpSpSpS..",
      "...pppppppp..."
    ], PAL);
    // こんもり膨らんだココア生地＋角切りチョコ＋粉砂糖
    art(4, 7 + hop, [
      "....hCCWhChC....",
      "..hCChaACCcCCC..",
      ".hCWChCAAcWcCCc.",
      "hCCCcCCcCCCaACcd",
      "CcaACWCcChCcAAcd",
      "cCAAcCCcaACcCCcd",
      ".dcccccddcccccc.",
      "..dddddddddddd.."
    ], PAL);
    // チョコ粒につややかな光が順に移動
    const t = Math.floor(f / 4) % 12;
    if (t >= 0 && t <= 2) px(10, 8 + hop, "#ffffff");
    else if (t >= 3 && t <= 5) px(12, 9 + hop, "#fff0e8");
    else if (t >= 6 && t <= 8) px(7, 12 + hop, "#fff0e8");
    else px(16, 11 + hop, "#fff0e8");
    // 焼き立てのほのかな湯気
    steam(8, 5, 4, f, 0);
    steam(15, 5, 4, f, 3);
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
return food_choco_muffin_8bit;
},
function(){
const food_pudding_a_la_mode_8bit = (() => {
  // プリンアラモード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    S: "#d4e0f0", s: "#94a6c2", d: "#5e6e8a", W: "#ffffff",
    P: "#ffd94a", p: "#e8a51f", h: "#fff4a8",
    C: "#69200e", c: "#9c3818",
    M: "#7dcf55", m: "#3c8f32", r: "#b8ed8c",
    O: "#ff992b", o: "#db5c12", y: "#ffd470",
    F: "#ffffff", f: "#dcd4e8",
    R: "#e8223d", k: "#ff94a3", G: "#3a8f3a"
  };

  function scene(f) {
    // プリンのぷるんと揺れる横シフト
    const sw = Math.round(Math.sin(f * Math.PI / 6) * 0.72);
    // 銀の足付き器
    art(3, 15, [
      "WWSSSSSSSSSSSSSSSW",
      ".sSSSSSSSSSSSSSSs.",
      "..dssssssssssssd..",
      "......sSSSSs......",
      "......dssssd......",
      "....WSSSSSSSSW....",
      "....dddddddddd...."
    ], PAL);
    // 左のメロンと右のみかん
    art(3, 11, [
      ".rrM",
      "rMMm",
      "MMmm",
      ".mmm"
    ], PAL);
    art(17, 11, [
      ".yO.",
      "yOOo",
      "OOoo",
      ".oo."
    ], PAL);
    // プリン本体（土台固定＋上部がぷるん）
    art(7, 12, [
      "hPPPPPPPp.",
      "hPPPPPPpp.",
      "PPPPPPppp."
    ], PAL);
    art(8 + sw, 8, [
      ".cCCCCCC.",
      "CCCCCCCCc",
      "cChPCCcCp",
      "hPPPPPPpp"
    ], PAL);
    // 右の生クリーム＋さくらんぼ
    art(14, 11, [
      "..F..",
      ".FFF.",
      "fFFFf",
      ".fFf."
    ], PAL);
    art(14 + (sw > 0 ? 1 : 0), 5, [
      "...G",
      "..G.",
      ".kRR",
      "WRRr",
      ".RR."
    ], { G: PAL.G, k: PAL.k, R: PAL.R, r: "#a8102a", W: PAL.W });
    // 銀皿・さくらんぼ・カラメルの艶めき
    const t = Math.floor(f / 4) % 12;
    const sx = 5 + t;
    if (sx <= 18) px(sx, 15, "#ffffff");
    if (t === 2 || t === 3) {
      dot(9, 6, "#fff4ad"); dot(8, 6, "#ffffff"); dot(10, 6, "#ffffff"); dot(9, 5, "#ffffff"); dot(9, 7, "#ffffff");
    } else if (t === 8 || t === 9) {
      dot(19, 6, "#fff4ad"); dot(18, 6, "#ffffff"); dot(20, 6, "#ffffff"); dot(19, 5, "#ffffff"); dot(19, 7, "#ffffff");
    }
    // プリンの艶ハイライト（f24など通常フレームでもすっきり映る）
    px(10, 11, "#fff8c7");
    px(10, 12, "#fff4a8");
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
return food_pudding_a_la_mode_8bit;
},
function(){
const drink_oolong_tea_8bit = (() => {
  // 冷たいウーロン茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    G: "#dff0f8", g: "#8fa8c2", W: "#ffffff",
    T: "#b85a1c", t: "#7d3510", d: "#471c0b", h: "#f0a43c",
    I: "#ffe9c4", i: "#d9b489", C: "#c7e7f5"
  };

  function scene(f) {
    const b1 = Math.round(Math.sin(f * Math.PI / 12) * 0.6);
    const b2 = Math.round(Math.sin(f * Math.PI / 12 + 2.2) * 0.6);
    // 透明グラスと琥珀色のウーロン茶
    art(5, 3, [
      ".GWWWWWWWWWWG.",
      "GWCgCCCCCCgCWG",
      "GWggggggggggWG",
      "GWTTTTTTTTTTgG",
      "GWhTTTTTTTTtgG",
      "GWhTTTTTTTTtgG",
      "GWhTTTTTTTTtgG",
      "GWhTTTTTTTttgG",
      ".GhTTTTTTTttg.",
      ".GhTTTTTTTttg.",
      ".GhTTTTTTTttg.",
      ".GhTTTTTTtttg.",
      ".GhtTTTTTtttg.",
      ".GhtttTTTtttg.",
      ".Gdttddddddtg.",
      ".GGgGGGGGGgGG.",
      "..gggggggggg..",
      "..GGWWWWWWGG.."
    ], PAL);
    // 液面の丸みハイライト
    px(10, 6, "#f0a43c"); px(11, 6, "#ffe68a");
    // 揺れる四角い氷
    art(7, 6 + b1, [
      "WCi",
      "IIi",
      "iii"
    ], PAL);
    art(12, 7 + b2, [
      "WCC",
      "IIi",
      "iii"
    ], PAL);
    art(9, 11 - b1, [
      "IIi",
      "Iii",
      "iii"
    ], PAL);
    // 液面のきらめきと水滴の輝き
    const t = Math.floor(f / 4) % 12;
    px(8 + (t % 7), 6, "#fff5cc");
    if (t === 1 || t === 2) {
      px(6, 10, "#ffffff");
      dot(19, 8, "#ffffff"); dot(19, 7, "#c7e7f5"); dot(19, 9, "#c7e7f5");
    } else if (t === 6 || t === 7) {
      px(17, 13, "#ffffff");
      dot(4, 12, "#ffffff");
    }
    // 結露の水滴（両側面）
    dot(18, 9, "#c7e7f5");
    dot(5, 13, "#dff0f8");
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
return drink_oolong_tea_8bit;
},
function(){
const drink_green_tea_iced_8bit = (() => {
  // 冷たい緑茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    G: "#e3f7f5", g: "#8fb3ba", W: "#ffffff",
    T: "#2eb85c", t: "#167a3f", d: "#0e4a28", h: "#8ff29b",
    I: "#c4f5d2", i: "#64bd89", C: "#d4faf5", L: "#144222"
  };

  function scene(f) {
    const b1 = Math.round(Math.sin(f * Math.PI / 12 + 0.5) * 0.6);
    const b2 = Math.round(Math.sin(f * Math.PI / 12 + 2.8) * 0.6);
    const leafX = Math.round(Math.sin(f * Math.PI / 24) * 0.8);
    // 澄んだエメラルドグリーンの冷茶グラス
    art(5, 3, [
      ".GWWWWWWWWWWG.",
      "GWCgCCCCCCgCWG",
      "GWggggggggggWG",
      "GWTTTTTTTTTTgG",
      "GWhTTTTTTTTtgG",
      "GWhTTTTTTTTtgG",
      "GWhTTTTTTTTtgG",
      "GWhTTTTTTTttgG",
      ".GhTTTTTTTttg.",
      ".GhTTTTTTTttg.",
      ".GhTTTTTTTttg.",
      ".GhTTTTTTtttg.",
      ".GhtTTTTTtttg.",
      ".GhtttTTTtttg.",
      ".Gdttddddddtg.",
      ".GGgGGGGGGgGG.",
      "..gggggggggg..",
      "..GGWWWWWWGG.."
    ], PAL);
    // 液面の丸みハイライト
    px(10, 6, "#8ff29b"); px(11, 6, "#d9ffbd");
    // 浮く氷
    art(7, 6 + b1, [
      "WCi",
      "IIi",
      "iii"
    ], PAL);
    art(12, 6 + b2, [
      "WCC",
      "IIi",
      "iii"
    ], PAL);
    art(10, 11 - b1, [
      "IIi",
      "Iii",
      "iii"
    ], PAL);
    // 揺れる茶葉
    px(8 + leafX, 15, PAL.L);
    px(9 + leafX, 16, PAL.L);
    px(14 - leafX, 16, PAL.L);
    // 緑の茶面とガラスのきらめき
    const t = Math.floor(f / 4) % 12;
    px(7 + (t % 8), 6, "#e8ffda");
    if (t === 2 || t === 3) {
      px(6, 9, "#ffffff");
      dot(19, 7, "#ffffff"); dot(19, 6, "#d4faf5"); dot(19, 8, "#d4faf5");
    } else if (t === 7 || t === 8) {
      px(17, 12, "#ffffff");
      dot(4, 11, "#d4faf5");
    }
    dot(18, 12, "#d4faf5");
    dot(5, 14, "#e3f7f5");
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
return drink_green_tea_iced_8bit;
},
function(){
const drink_milk_tea_cup_8bit = (() => {
  // ホットミルクティー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, baseY, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const p = (k - Math.floor(f / 2) + seed * 3 + N) % 6;
      if (p >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2) * 0.8);
      const sy = baseY - k;
      dot(sx + 1, sy, "#9ea8c4");
      dot(sx, sy, "#ffffff");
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    W: "#ffffff", P: "#f2ebf0", p: "#c9bcc7",
    G: "#e6b843", g: "#a67521",
    R: "#eb5c7f", r: "#b83254", L: "#479c4c",
    T: "#c99260", t: "#9e683b", h: "#f2dcc0"
  };

  function scene(f) {
    // ソーサーと花模様の白いティーカップ＋持ち手
    art(3, 10, [
      "...WWWWWWWWWW.....",
      "..WWTtTTTTtTWWGG..",
      ".WWWhTTTTTThWW..G.",
      ".WGGGGGGGGGGGGW.G.",
      ".WWPPLRrrPWWPpWGG.",
      ".WWPPPrRrLPWPpGG..",
      "..WPPPLPPWWPpW....",
      "..WWPPPPPWWPpW....",
      "...pPPPPPPppW.....",
      "WWWWGGGGGGGGWWWW..",
      "GPPPPPPPPPPPPPPPG.",
      ".pGGGGGGGGGGGGpp..",
      "..pppppppppppppp.."
    ], PAL);
    // 茶面の柔らかな揺れ光と陶器の艶
    const s = Math.floor(f / 4) % 12;
    px(7 + (s % 6), 11, "#fff6e6");
    if (s === 2 || s === 3) px(15, 14, "#ffffff");
    // 湯気
    steam(7, 8, 5, f, 0);
    steam(10, 7, 5, f, 2);
    steam(13, 8, 4, f, 4);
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
return drink_milk_tea_cup_8bit;
},
function(){
const drink_iced_milk_tea_8bit = (() => {
  // アイスミルクティー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    G: "#e3f2fa", g: "#8ea6bd", W: "#ffffff",
    R: "#e0404d", r: "#a61f2d",
    T: "#ad5424", t: "#733112", h: "#e09148",
    M: "#fffaf2", m: "#e6d5bf",
    I: "#ebd4bc", i: "#c29d7a", C: "#d1ecfa"
  };

  function scene(f) {
    const b1 = Math.round(Math.sin(f * Math.PI / 12) * 0.55);
    const sw = Math.round(Math.sin(f * Math.PI / 24) * 1.1);
    // ストロー（赤白ストライプ）
    art(12, 2, [
      "...Rr",
      "..RW.",
      "..rR.",
      ".WR..",
      ".rR.."
    ], PAL);
    // 背の高い透明グラスと紅茶×ミルクのマーブル層
    art(6, 5, [
      ".GWWWWWWWWG.",
      "GWCgCCCCgCWG",
      "GWTTTTTTTTgG",
      "GWhTTTTTTtgG",
      "GWhTTTTTTtgG",
      "GWhTTmTTTtgG",
      "GWmMmTTTmtgG",
      ".GMMMMmMTmg.",
      ".GMMmMMMmMg.",
      ".GmMMMMmMMg.",
      ".GmmMMmMMmg.",
      ".GmmMMmmmMg.",
      ".Gggmmmmggg.",
      ".GGgGGGGgGG.",
      "..gggggggg..",
      "..GGWWWWGG.."
    ], PAL);
    // ゆるく混ざり合うミルクの渦
    px(9 + sw, 11, PAL.M);
    px(10 + sw, 12, PAL.M);
    px(13 - sw, 13, PAL.t);
    px(12 - sw, 14, PAL.T);
    // 氷
    art(8, 7 + b1, [
      "WCi",
      "IIi",
      "iii"
    ], PAL);
    art(12, 9 - b1, [
      "IIi",
      "Iii"
    ], PAL);
    // ストローの透け＆水滴きらめき
    const t = Math.floor(f / 4) % 12;
    if (t === 1 || t === 2) {
      px(7, 10, "#ffffff");
      dot(18, 9, "#ffffff"); dot(18, 8, "#d1ecfa"); dot(18, 10, "#d1ecfa");
    } else if (t === 6 || t === 7) {
      px(16, 14, "#ffffff");
      dot(5, 13, "#d1ecfa");
    } else if (t === 10) {
      px(15, 3, "#ffffff");
    }
    dot(18, 14, "#d1ecfa");
    dot(5, 15, "#e3f2fa");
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
return drink_iced_milk_tea_8bit;
},
function(){
const drink_cocoa_iced_8bit = (() => {
  // アイスココア　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (let k = 0; k < post.length; k++) {
      const p = post[k];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const PAL = {
    G: "#e3eff8", g: "#8ea6bd", W: "#ffffff",
    C: "#753526", c: "#4f2119", d: "#2d130f", h: "#a85a40",
    I: "#d4b4ab", i: "#966d66",
    F: "#ffffff", f: "#dfd6e8", s: "#c4b6d4",
    P: "#6e3222", D: "#381410", Q: "#d1e9fa"
  };

  function scene(f) {
    const b1 = Math.round(Math.sin(f * Math.PI / 12) * 0.55);
    const b2 = Math.round(Math.sin(f * Math.PI / 12 + 2.4) * 0.55);
    // 結露した透明グラスと濃いココア
    art(5, 7, [
      "GWWWWWWWWWWWWG",
      "GWCCCCCCCCCCgG",
      "GWhCCCCCCCCcgG",
      "GWhCCCCCCCCcgG",
      "GWhCCCCCCCCcgG",
      ".GhCCCCCCCccg.",
      ".GhCCCCCCCccg.",
      ".GhCCCCCCCccg.",
      ".Ghcccccccccg.",
      ".Ghcdddddddcg.",
      ".GGgGGGGGGgGG.",
      "..gggggggggg..",
      "..GGWWWWWWGG.."
    ], PAL);
    // 氷
    art(8, 10 + b1, [
      "IIi",
      "Iii",
      "iii"
    ], PAL);
    art(12, 11 + b2, [
      "IIi",
      "iii"
    ], PAL);
    // 上にたっぷり乗るふんわりホイップクリーム・チョコソース・ココアパウダー
    art(6, 2, [
      "....PFF.....",
      "...FFfPF....",
      "..fFFDPFf...",
      ".fFFPFDFfF..",
      ".FFDFPFDFfs.",
      "fFFPFFDPFFFs"
    ], PAL);
    // ホイップの艶めき・水滴のきらり
    const t = Math.floor(f / 4) % 12;
    px(10 + (t % 3), 4, "#ffffff");
    if (t === 1 || t === 2) {
      px(6, 11, "#ffffff");
      dot(19, 10, "#ffffff"); dot(19, 9, "#d1e9fa"); dot(19, 11, "#d1e9fa");
    } else if (t === 6 || t === 7) {
      px(17, 14, "#ffffff");
      dot(4, 13, "#d1e9fa");
    } else if (t === 9) {
      dot(15, 2, "#fff5cc");
    }
    dot(18, 14, "#d1e9fa");
    dot(5, 16, "#e3eff8");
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
return drink_cocoa_iced_8bit;
}
]);
