window.pixelBatch("9401-8bit",[
function(){
const food_nikuman_mini_8bit = (() => {
  // ミニあんまん　12fps・48コマ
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
    W: "#ffffff", D: "#ece6f5", S: "#c4b9d1", C: "#ded3dc",
    A: "#1c1829", a: "#322b45", h: "#5e5578", G: "#8a81a6",
    P: "#f5e8d8", p: "#d4be9f", q: "#ad9374", L: "#3a2638"
  };

  function scene(f) {
    const bob = Math.sin(f * Math.PI / 24) > 0.65 ? -1 : 0;
    // 敷き紙
    art(3, 18, [
      "..PPPPPPPPPPPPPP..",
      ".pPPPPPPPPPPPPPPp.",
      "qpqqqqqqqqqqqqqqpq"
    ], PAL);
    // 左半分（割れた白い生地と黒ごまあん）
    art(3, 9 + bob, [
      "...WWWW..",
      ".WWWWDWW.",
      "WWWWWDDC.",
      "WWWWDLLAL",
      "WWWDCaAaL",
      "WWDDCAAaL",
      "WSDDCaAaL",
      "SSDDCCLL.",
      ".SSSSSS.."
    ], PAL);
    // 右半分（1px隙間を空けて半分に割れた造形を強調）
    art(12, 9 + bob, [
      "..WWWW...",
      ".WWWDWWW.",
      ".CDDDWWW.",
      "LALDDWWWW",
      "LaaCDWWWW",
      "LAAaCDWWW",
      "LaACDDWSW",
      ".LLDDSSSS",
      "..SSSSSS."
    ], PAL);
    // 中央の割れ目の影をくっきり入れて「二つの断面」に見せる
    for (let y = 10 + bob; y <= 16 + bob; y++) px(11, y, y >= 12 + bob && y <= 15 + bob ? "#14101f" : "#615370");
    // 割れ目の下に白い生地のかけら
    px(11, 17 + bob, "#ded3dc");
    px(12, 17 + bob, "#c4b9d1");
    // 黒ごまあんに艶が滑る
    const sh = Math.floor(f / 4) % 12;
    if (sh >= 1 && sh <= 4) {
      px(8, 12 + bob + sh - 1, sh === 2 ? "#c8c2de" : "#786f99");
      if (sh === 2) px(7, 13 + bob, "#8a81a6");
    }
    if (sh >= 6 && sh <= 9) {
      px(14, 12 + bob + sh - 6, sh === 7 ? "#c8c2de" : "#786f99");
      if (sh === 7) px(15, 13 + bob, "#8a81a6");
    }
    // 湯気
    steam(7, 7, 5, f, 0);
    steam(12, 6, 5, f, 2);
    steam(16, 7, 4, f, 4);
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
return food_nikuman_mini_8bit;
},
function(){
const food_corn_cream_croquette_8bit = (() => {
  // コーンコロッケ　12fps・48コマ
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
    E: "#59280e", e: "#8f4518", b: "#c46b22", o: "#e69a34", h: "#ffd970",
    W: "#fffdfa", c: "#ebe4ea", s: "#c4bac9",
    Y: "#ffcf2b", y: "#fff18f", k: "#c47412",
    G: "#3c8f38", g: "#82d466",
    D: "#eef3f8", d: "#c0ccd9", B: "#4265a8"
  };

  function scene(f) {
    // 白いお皿
    art(3, 18, [
      ".DDDDDDDDDDDDDDDD.",
      "DddddddddddddddddD",
      "..BddddddddddddB.."
    ], PAL);
    // 左半分（サクサク衣とクリーム・コーン）
    art(3, 10, [
      "..bhhobb..",
      ".bohooboo.",
      "eobooEWcW.",
      "ebobEWYWcW",
      "eboEWWcYWW",
      "eboEWkWYWc",
      "eeoEWWcWWc",
      ".eboEWcWW.",
      "..eeeEEE.."
    ], PAL);
    // 右半分（割れてコーンが覗く）
    art(12, 10, [
      "..bhobob..",
      ".bhohoobo.",
      ".WcWEbobe.",
      "WcYWEoobe.",
      "WWcYWEobe.",
      "cWcWYEobe.",
      "cWWkWEobe.",
      ".WWcWEee..",
      "..EEEeee.."
    ], PAL);
    // 隙間からとろりクリームとパセリ
    px(11, 13, "#d5ccd9"); px(11, 14, "#c4bac9");
    px(11, 15, "#fffdfa"); px(12, 15, "#fffdfa");
    px(11, 16, "#fffdfa"); px(12, 16, "#ebe4ea");
    px(11, 17, "#fffdfa"); px(12, 17, "#ffcf2b");
    px(11, 18, "#ebe4ea");
    px(11, 9, PAL.G); px(12, 9, PAL.g); px(12, 8, PAL.G);
    // クリームの艶めき＆コーンのきらり
    const sh = Math.floor(f / 4) % 12;
    if (sh < 5) {
      px(9, 12 + Math.min(sh, 3), "#ffffff");
      px(14, 13 + Math.min(sh, 2), "#ffffff");
    }
    if (sh === 6 || sh === 7) px(8, 13, "#ffffff");
    if (sh === 8 || sh === 9) px(15, 14, "#fff7ad");
    // 湯気
    steam(8, 8, 5, f, 0);
    steam(12, 7, 5, f, 2);
    steam(16, 8, 4, f, 4);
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
return food_corn_cream_croquette_8bit;
},
function(){
const food_tonpeiyaki_8bit = (() => {
  // とん平焼き　12fps・48コマ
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
    I: "#332f3d", i: "#4c485c", h: "#75728a",
    E: "#ffd94a", e: "#f0ad1c", o: "#c47412",
    P: "#b85c3d", p: "#823824", C: "#9ad162",
    S: "#451c10", s: "#6e3018", M: "#fffdf2", N: "#286e2b", n: "#52ad47"
  };

  function scene(f) {
    // 黒い鉄板
    art(3, 15, [
      ".hIIIIIIIIIIIIIIh.",
      "IIIIIIIIIIIIIIIIII",
      "iIIIIIIIIIIIIIIIIi",
      ".iiiiiiiiiiiiiiii.",
      "..IIIIIIIIIIIIII.."
    ], PAL);
    // 豚肉とキャベツを包んだふわふわ黄色い薄焼き卵＋ソース・マヨ格子・青のり
    art(4, 10, [
      "...EEEEESESEE...",
      "..EEESMSnSMSMEE.",
      ".EESMSMSMSMSMnEE",
      ".eeSSMSMSMSMSSee",
      "eoeEMMSnMSMSMeoo",
      "oPCeeSSSSSSSSoo.",
      ".pCCeooooooooe..",
      "..oooooooooooo.."
    ], PAL);
    // ソースに斜めの艶が走る
    const sh = Math.floor(f / 3) % 16;
    if (sh < 10) {
      const sx = 6 + sh;
      if (sx >= 6 && sx <= 15) {
        px(sx, 11, "#a65432");
        if (sx + 1 <= 15) px(sx + 1, 12, "#fffdf2");
        if (sx + 1 <= 15) px(sx + 1, 13, "#a65432");
      }
    }
    // 鉄板の上で小さく油がはねる
    const sp = f % 16;
    if (sp < 4) px(4, 16, "#ffe680");
    if (sp >= 8 && sp < 12) px(19, 16, "#ffe680");
    // 青のりの小さなアクセント
    px(11, 11, PAL.n);
    px(14, 13, PAL.N);
    // 湯気
    steam(7, 8, 5, f, 0);
    steam(12, 7, 5, f, 2);
    steam(17, 8, 5, f, 4);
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
return food_tonpeiyaki_8bit;
},
function(){
const food_chawanmushi_shrimp_8bit = (() => {
  // 海老の茶碗蒸し　12fps・48コマ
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
    W: "#fffaf0", C: "#e8ddd0", c: "#c2b4a3", B: "#3a5280",
    F: "#e86475", f: "#ffadb8", Y: "#f2c633",
    E: "#fff0b8", e: "#edd382", d: "#c9a853",
    R: "#eb4c3b", r: "#ff9075", S: "#59382f", s: "#875948",
    G: "#3c9445", g: "#82db6b"
  };

  function scene(f) {
    // 卵地のぷるぷる揺れ
    const jig = Math.round(Math.sin(f * Math.PI / 6) * 0.65);
    // 花柄の和風陶器碗（非対称の小花と藍色ラインで上品に）
    art(4, 10, [
      "..BBBBBBBBBBBB..",
      ".BWWEEEEEEEEWWB.",
      "WWEEEEEEEEEEEEWW",
      "WWeeeeeeeeeeeeWW",
      "WBBBBBBBBBBBBBBW",
      "WWWWWCWWWWWWWWWW",
      "WWFWWCWWWWWfFWWW",
      "WCYfWCWWWWWFYWWW",
      ".WCFWCWWWWCWWfW.",
      ".cccCWWCCCCWccc.",
      "..cccccccccccc..",
      "....cBBBBBBc...."
    ], PAL);
    // 表面の淡黄色の卵地に海老・三つ葉・椎茸・銀杏
    art(7, 10 + jig, [
      ".gG.SS.RR.",
      "gG.sS.RRrR",
      "E..E.RY.RE"
    ], { G: PAL.G, g: PAL.g, S: PAL.S, s: PAL.s, R: PAL.R, r: PAL.r, Y: PAL.Y, E: PAL.E });
    // ぷるんと揺れる表面の光沢
    const lx = 7 + (Math.floor(f / 4) % 9);
    if (lx >= 7 && lx <= 14) px(lx, 12 + jig, "#ffffff");
    px(15, 11, "#ffffff");
    // 湯気
    steam(8, 8, 5, f, 0);
    steam(12, 7, 5, f, 2);
    steam(16, 8, 4, f, 4);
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
return food_chawanmushi_shrimp_8bit;
},
function(){
const food_tamagoyaki_sweet_8bit = (() => {
  // 厚焼き玉子　12fps・48コマ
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
    D: "#eef3f8", d: "#c6d2e0", B: "#3a5ba1",
    Y: "#ffd942", y: "#fff09c", o: "#e69a18", b: "#9e5312",
    W: "#ffffff", r: "#dfdceb", S: "#4f2114", G: "#479c47", g: "#8ce070"
  };

  function scene(f) {
    // 藍縁の白い角皿
    art(3, 15, [
      ".BDDDDDDDDDDDDDDB.",
      "DDDDDDDDDDDDDDDDDD",
      "dBBBBBBBBBBBBBBBBd",
      ".dddddddddddddddd.",
      "..BddddddddddddB.."
    ], PAL);
    // 奥から手前へ並ぶ厚焼き玉子三切れ（くっきり段分け＋断面に巻き層）
    art(4, 9, [
      ".bYYb.bYYb..bYYb.",
      "YYYYobYYYYobYYYYo",
      "YooobbYooobbYoooY",
      "YoYoobYoYoobYoYoY",
      "YooobbYooobbYoooY",
      "bYYYbbYYYYbbYYYYb",
      ".ooo..oooo..oooo."
    ], PAL);
    // 焼き目のアクセント
    px(6, 9, PAL.b); px(11, 9, PAL.b); px(17, 9, PAL.b);
    // 添えた大根おろしと大葉（おろしの陰影を控えめに整える）
    art(15, 14, [
      "Gg.WW.",
      ".gWWWW",
      ".WWWrW",
      "..rrr."
    ], PAL);
    px(17, 15, "#e6e0f0");
    px(19, 15, PAL.S);
    // 玉子に柔らかい光沢が順に走る
    const idx = Math.floor(f / 4) % 12;
    if (idx >= 0 && idx <= 2) { px(5 + idx, 10, "#fff8cc"); px(5 + idx, 11, "#ffffff"); }
    else if (idx >= 4 && idx <= 6) { px(10 + idx - 4, 10, "#fff8cc"); px(10 + idx - 4, 11, "#ffffff"); }
    else if (idx >= 8 && idx <= 10) { px(16 + idx - 8, 10, "#fff8cc"); px(16 + idx - 8, 11, "#ffffff"); }
    // 湯気
    steam(7, 7, 4, f, 0);
    steam(12, 7, 5, f, 2);
    steam(17, 7, 4, f, 4);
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
return food_tamagoyaki_sweet_8bit;
},
function(){
const food_shio_ramen_8bit = (() => {
  // 塩ラーメン　12fps・48コマ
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
    W: "#f2f8fa", w: "#c8dee3", T: "#2b7891", t: "#1d5266",
    B: "#e8bd41", b: "#c49222", N: "#ffe885",
    C: "#d47c66", c: "#8f4536", h: "#f7c9b7",
    E: "#fffdf5", O: "#f5851f", o: "#ffc959",
    M: "#996024", G: "#3fa137", g: "#a3ed7b", P: "#f77ea3"
  };

  function scene(f) {
    // 青磁風の丼と黄金の塩スープ・具材
    art(3, 10, [
      "..WWWWWWWWWWWWWW..",
      ".WWbbbbbbbMbWWWWw.",
      "WWbBCCCBBgGEoEWwWW",
      "WWbChhCBNGgEOEWwWW",
      "WWbBccBNBBgEEWWwWW",
      "WWTTBBPBBBBNBBTTwW",
      ".WWTTTTTTTTTTTTwW.",
      ".WWWWWWWWWWWWWWww.",
      "..wWwwwwwwwwwwww..",
      "...wwwwwwwwwwww...",
      ".....tTTTTTTt....."
    ], PAL);
    // 透き通る塩スープのきらめき波
    const s = Math.floor(f / 4) % 12;
    const rx = 6 + (s % 6);
    px(rx, 14, "#fff8c7");
    if (s % 3 === 0) px(13, 12, "#fff8c7");
    // 湯気
    steam(7, 8, 5, f, 0);
    steam(12, 7, 5, f, 2);
    steam(16, 8, 4, f, 4);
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
return food_shio_ramen_8bit;
},
function(){
const food_miso_ramen_8bit = (() => {
  // 味噌ラーメン　12fps・48コマ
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
    D: "#784c3d", d: "#4f312b", R: "#d97828", r: "#a34d18",
    M: "#a64c1a", m: "#733010", N: "#ffd24a",
    B: "#fff4a8", b: "#f2cb49",
    Y: "#ffca2b", y: "#fff18f",
    W: "#f7f3e6", C: "#c76c52", c: "#8a4030", h: "#f0bca6",
    G: "#3c9438", g: "#82db66"
  };

  function scene(f) {
    // 焦茶の丼と赤茶味噌スープ・バター・コーン・もやし・チャーシュー
    art(3, 10, [
      "..DDDDDDDDDDDDDD..",
      ".DDmCCCMWWMWWMMDd.",
      "DDmChhCMBbBGgYyMDd",
      "DDmCccCMbBgGYyYMDd",
      "DDmmNMMNMMMMyYMMDd",
      "DDRRRmmmmNmmmmmRRd",
      ".DDDRRRRRRRRRRRdd.",
      ".DDDDDDDDDDDDDDdd.",
      "..dDDDDdddddddd...",
      "...dddddddddddd...",
      ".....dRRRRRRd....."
    ], PAL);
    // バターの輪郭を濃い黄金で締めてはっきり見せる
    px(11, 12, "#fff8b8"); px(12, 12, "#ffe066");
    px(11, 13, "#f7c839"); px(12, 13, "#c98518");
    // バターが溶けて艶めく
    const p = Math.floor(f / 6) % 8;
    if (p < 4) px(11, 12, "#ffffff");
    if (p === 2 || p === 3) px(12, 13, "#fff4a8");
    if (p === 5 || p === 6) px(16, 13, "#ffffff");
    // 湯気
    steam(7, 8, 5, f, 0);
    steam(12, 7, 5, f, 2);
    steam(16, 8, 4, f, 4);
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
return food_miso_ramen_8bit;
},
function(){
const food_tonkotsu_ramen_8bit = (() => {
  // 豚骨ラーメン　12fps・48コマ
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
    R: "#cf2e34", r: "#941c28", d: "#5e111b", Y: "#f5cf5b",
    S: "#faf4e6", s: "#e0d2ba", N: "#e6c782",
    C: "#cc745d", c: "#8f4334", h: "#f5c2b0",
    P: "#eb2a4a", p: "#ff8ca1",
    M: "#2e283b", m: "#544b69",
    G: "#389134", g: "#8fe070", O: "#f0d378"
  };

  function scene(f) {
    // 博多風の赤い丼とクリーミーな豚骨スープ・紅生姜・きくらげ・ねぎ
    art(3, 10, [
      "..RRRRRRRRRRRRRR..",
      ".RRSCCCsMMSgGGSRr.",
      "RRChhCsMmMgGSppSRr",
      "RRScCsNssSSSPPpSRr",
      "RRssNOSSNSssSPSsRr",
      "RYYYssssssssssYYYr",
      ".RRRRRRRRRRRRRRrr.",
      ".RRRRRRRRRRRRRRrr.",
      "..rRRRRrrrrrrrr...",
      "...dddrrrrrrddd...",
      ".....dYYYYYYd....."
    ], PAL);
    // 豚骨スープの香味油と揺らめき
    const t = Math.floor(f / 4) % 12;
    const ox = 8 + (t % 5);
    px(ox, 14, "#ffffff");
    if (t % 4 < 2) px(7, 13, PAL.O);
    else px(13, 14, PAL.O);
    // 湯気
    steam(7, 8, 5, f, 0);
    steam(12, 7, 5, f, 2);
    steam(16, 8, 4, f, 4);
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
return food_tonkotsu_ramen_8bit;
},
function(){
const food_kitsune_udon_8bit = (() => {
  // きつねうどん　12fps・48コマ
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
    B: "#425c8f", b: "#2c3d61", d: "#1c2640", V: "#d44232",
    D: "#e6b43c", s: "#b8821d",
    U: "#fffdf7", u: "#dfd8cc",
    A: "#eb9e38", a: "#bd6a19", f: "#82400e", h: "#ffd878",
    P: "#eb547e", p: "#ffadc4",
    G: "#389134", g: "#8fe070"
  };

  function scene(f) {
    // 紺色の丼・朱の縁線・大きな三角油揚げ・うどん・かまぼこ・青ねぎ
    art(3, 10, [
      "..BBBBBBBBBBBBBB..",
      ".BBsDDDAafDPPGBBb.",
      "BBsDDAhhAfDpPPgBBb",
      "BBsDAaAaAfAUUUGBBb",
      "BBsAafAAAAuUusBBBb",
      "BVVVssssUUUUssVVVb",
      ".BBBBBBBBBBBBBBbb.",
      ".BBBBBBBBBBBBBBbb.",
      "..bBBBBbbbbbbbb...",
      "...dddbbbbbbddd...",
      ".....dVVVVVVd....."
    ], PAL);
    // 油揚げの照り＆出汁のきらめき
    const t = Math.floor(f / 4) % 12;
    if (t >= 0 && t <= 3) px(7 + t, 12 + (t > 1 ? 1 : 0), "#fff2b0");
    if (t >= 6 && t <= 9) px(13 + (t - 6), 14, "#fff7cf");
    // 湯気
    steam(7, 8, 5, f, 0);
    steam(12, 7, 5, f, 2);
    steam(16, 8, 4, f, 4);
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
return food_kitsune_udon_8bit;
},
function(){
const food_tempura_soba_8bit = (() => {
  // 天ぷらそば　12fps・48コマ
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
    L: "#42323a", l: "#2b1f26", R: "#c93136", Y: "#f5cf5b",
    T: "#854b20", t: "#572f14",
    S: "#bda996", s: "#8c7a69",
    B: "#f0be4a", b: "#bd7924", h: "#fff09c",
    E: "#e0402f", e: "#ff8c66",
    G: "#3c9438", g: "#8fe070", Z: "#ffe036"
  };

  function scene(f) {
    // 漆塗りの丼と濃いそばつゆ・二八そば・刻みねぎ・柚子皮
    art(3, 10, [
      "..LLLLLLLLLLLLLL..",
      ".LLtTTtGgtTTTTLLl.",
      "LLtTssTggTTTZTTLLl",
      "LLtSSsSSTsTsTTTLLl",
      "LLttSsSTtSSsTTTLLl",
      "LRRRttTTTTTTTttRRl",
      ".LLLYYYYYYYYYYYll.",
      ".LLLLLLLLLLLLLLll.",
      "..lLLLLllllllll...",
      "...llllllllllll...",
      ".....lRRRRRRl....."
    ], PAL);
    // 丼の上に大きくはみ出す海老天ぷら（赤い尻尾付き）
    art(5, 6, [
      "..........eE.",
      ".........EEE.",
      "........hBBe.",
      "......hbBhb..",
      ".....hbBBb...",
      "...hbBBbhb...",
      "..hbBBbBb....",
      ".hbBbb......."
    ], PAL);
    // 海老天の衣がきらめき、つゆが小さく光る
    const t = Math.floor(f / 4) % 12;
    if (t === 1 || t === 2) {
      px(10, 10, "#ffffff");
      px(9, 10, "#fff4b8"); px(11, 10, "#fff4b8");
      px(10, 9, "#fff4b8"); px(10, 11, "#fff4b8");
    } else if (t === 5 || t === 6) {
      px(14, 7, "#ffffff");
    }
    if (t >= 8 && t <= 10) px(12 + (t - 8), 14, "#b87a3d");
    // 湯気
    steam(7, 8, 5, f, 0);
    steam(11, 6, 4, f, 2);
    steam(17, 8, 5, f, 4);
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
return food_tempura_soba_8bit;
}
]);
