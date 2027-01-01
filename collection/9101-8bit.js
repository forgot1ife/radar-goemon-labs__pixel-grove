window.pixelBatch("9101-8bit",[
function(){
const food_tarako_pasta_8bit = (() => {
  // 明太クリームパスタ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (k - Math.floor(f / 3) + seed * 2 + 48) % 6;
      if (ph >= 3) continue;
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 2.1) * 0.75);
      dot(x + dx, y - k, ph === 0 ? "#858eb0" : "#b8c0dc");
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
    L: "#2f7d40", l: "#4cb553", h: "#91e376",
    n: "#1f2630", N: "#3a4552",
    H: "#ffdfe8", P: "#ffaac2", p: "#eb7098", d: "#bf4370", r: "#e62e53",
    W: "#fffdf9", w: "#d6e0f0", B: "#5a84c9", b: "#375a99", s: "#9fb0cc"
  };

  function scene(f) {
    // 青縁の白い洋皿とピンクのクリームパスタ山
    art(3, 10, [
      "......PPHHHP......",
      "....PPPHpHHPPP....",
      "...pPPHpPrppPPp...",
      ".WWpPHppPPPpPpPWW.",
      "WBBpPpHPpPPpPPpBBW",
      "WbwPPpPpHHpPpPpwbW",
      "WbwppPpHPpPPpPpwbW",
      ".WbdpppPPpPpppdbW.",
      "..wbbwwwwwwwwbbw..",
      "...ssssBBBBssss...",
      ".....ssssssss....."
    ], pal);

    // 大葉の小さな揺れ
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    art(9 + sway, 6, [
      "..Lh..",
      ".Llhl.",
      "LLllhL",
      "LLlLlL",
      ".LllL."
    ], pal);

    // 刻み海苔をすっきりと散らす
    px(7, 13, "#1f2630"); px(8, 13, "#3a4552");
    px(13, 12, "#1f2630"); px(14, 12, "#3a4552");
    px(10, 15, "#1f2630"); px(11, 15, "#3a4552");
    // 明太子のつぶつぶ
    px(7, 15, "#e62e53"); px(11, 12, "#e62e53"); px(15, 14, "#e62e53"); px(13, 16, "#d4284b");

    // クリームソースの艶が斜めに流れる
    const sh = Math.floor((f % 24) / 2);
    for (let k = 0; k < 3; k++) {
      const sx = 6 + sh + k;
      const sy = 15 - k;
      if (sx >= 6 && sx <= 16 && sy >= 12 && sy <= 16) {
        const cur = g[sy * S + sx];
        if (cur === pal.P || cur === pal.p || cur === pal.H) px(sx, sy, "#fff5f8");
      }
    }

    steam(6, 7, 5, f, 0);
    steam(16, 7, 5, f, 1);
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
return food_tarako_pasta_8bit;
},
function(){
const food_genovese_pasta_8bit = (() => {
  // ジェノベーゼパスタ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221926";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (k - Math.floor(f / 3) + seed * 3 + 48) % 6;
      if (ph >= 3) continue;
      const dx = Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 1.8) * 0.75);
      dot(x + dx, y - k, ph === 0 ? "#858eb0" : "#b8c0dc");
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
    L: "#1f592c", G: "#358f3d", g: "#5dc44f", h: "#a3e872",
    R: "#d92638", r: "#ff5c62", T: "#fff2f2",
    M: "#fffdf7", m: "#cfd8e8",
    W: "#fff6e0", w: "#e3cea6", b: "#b59d74"
  };

  function scene(f) {
    // クリーム色のリム皿と鮮やかな緑のバジルパスタ
    art(3, 10, [
      "......gGGhgG......",
      "....GGhGLGgGgG....",
      "...GhgGLLMMGLgG...",
      ".WWGGGLgGMmGRrGWW.",
      "WwWgLLgGGgGRTRgWwW",
      "WwwGGRrGgGGgRRgwwW",
      "WwbbGRTgGMMgGLGbbW",
      ".WWbLGGLgMmGLGbWW.",
      "..wbbwwwwwwwwbbw..",
      "...bbbbbbbbbbbb...",
      ".....bbbbbbbb....."
    ], pal);

    // ゆらゆら揺れるバジルの双葉
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    art(8 + sway, 6, [
      "hG....Gh",
      "GgL..LgG",
      ".GLL.LG.",
      "..LLLL.."
    ], pal);
    // 茎の中心を固定
    px(11, 9, "#1f592c"); px(12, 9, "#1f592c");

    // トマトとモッツァレラのきらめき
    const pulse = f % 24;
    if (pulse >= 3 && pulse <= 7) dot(15, 13, "#ffffff");
    if (pulse >= 13 && pulse <= 17) dot(8, 15, "#ffffff");
    if (pulse >= 8 && pulse <= 12) dot(12, 12, "#ffffff");
    // パスタの艶ライン
    const sh = Math.floor((f % 24) / 3);
    if (sh < 6) {
      const sx = 6 + sh;
      if (g[15 * S + sx] === pal.G || g[15 * S + sx] === pal.g) px(sx, 15, "#d8ffb3");
    }

    steam(6, 7, 5, f, 0);
    steam(17, 7, 5, f, 1);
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
return food_genovese_pasta_8bit;
},
function(){
const food_cream_stew_8bit = (() => {
  // クリームシチュー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e2438";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (k - Math.floor(f / 3) + seed * 2 + 48) % 6;
      if (ph >= 3) continue;
      const dx = Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 2.3) * 0.7);
      dot(x + dx, y - k, ph === 0 ? "#858eb0" : "#b8c0dc");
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
    W: "#ffffff", D: "#d4e2f5", S: "#8ea8cf", B: "#3763b5", b: "#6c96db",
    C: "#f7ecd0", c: "#e6d2a8", s: "#cbb385",
    O: "#f26f24", o: "#ffa65c",
    G: "#247034", g: "#4fc252",
    T: "#cc8347", t: "#995729",
    P: "#f5d78c", p: "#d4ab5f"
  };

  function scene(f) {
    // 青い模様入りの白いシチュー皿
    art(3, 8, [
      "....WWWWWWWWWW....",
      "..WWsccccccccsWW..",
      ".WsCCCCCCCCCCCCsW.",
      "WcCCCCCCCCCCCCCCcW",
      "WcCCCCCCCCCCCCCCcW",
      "WDsCCCCCCCCCCCCsDW",
      "WDDsccccccccccsDDW",
      ".WBBBDDWWDDWWBBBW.",
      ".WDbbDDWWDDWWbbDW.",
      "..WDSSDDDDDDSSDW..",
      "...WSSDDDDDDSSW...",
      "....DDSSSSSSDD....",
      ".....SSSSSSSS....."
    ], pal);

    // 具材がことこと軽く揺れる
    const b1 = Math.sin(f * Math.PI / 12) > 0.55 ? -1 : 0;
    const b2 = Math.sin(f * Math.PI / 12 + 2.1) > 0.55 ? -1 : 0;
    const b3 = Math.sin(f * Math.PI / 12 + 4.2) > 0.55 ? -1 : 0;
    // にんじん（くっきりオレンジ）
    px(6, 11 + b1, "#ff8c42"); px(7, 11 + b1, "#e85c17");
    px(6, 12 + b1, "#d94f12"); px(7, 12 + b1, "#f26f24");
    // 鶏肉
    px(9, 10 + b2, "#e8ad76"); px(10, 10 + b2, "#cc8347"); px(11, 10 + b2, "#995729");
    px(9, 11 + b2, "#cc8347"); px(10, 11 + b2, "#995729");
    // ブロッコリー
    px(13, 11 + b3, "#4fc252"); px(14, 11 + b3, "#247034"); px(15, 11 + b3, "#4fc252");
    px(13, 12 + b3, "#247034"); px(14, 12 + b3, "#1b5928");
    // じゃがいも
    px(9, 13 + b1, "#f5d78c"); px(10, 13 + b1, "#d4ab5f"); px(11, 13 + b1, "#b88f46");
    px(16, 11 + b2, "#f5d78c"); px(16, 12 + b2, "#d4ab5f");

    // 表面のことこと泡
    const bub = f % 24;
    if (bub >= 2 && bub <= 6) {
      px(12, 10, "#ffffff");
      if (bub >= 4 && bub <= 5) px(13, 10, "#e8d5ae");
    }
    if (bub >= 14 && bub <= 18) {
      px(7, 10, "#ffffff");
    }

    steam(7, 6, 4, f, 0);
    steam(12, 6, 5, f, 1);
    steam(16, 6, 4, f, 2);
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
return food_cream_stew_8bit;
},
function(){
const food_pot_au_feu_8bit = (() => {
  // ポトフ鍋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#191524";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (k - Math.floor(f / 3) + seed * 3 + 48) % 6;
      if (ph >= 3) continue;
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 1.9) * 0.7);
      dot(x + dx, y - k, ph === 0 ? "#858eb0" : "#b8c0dc");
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
    M: "#363147", m: "#524a69", h: "#7e7699", d: "#252033",
    Y: "#f5c242", y: "#d99326", L: "#ffe68c",
    R: "#cc5233", r: "#e87650", x: "#7d291a",
    G: "#4ea847", g: "#8ce069",
    O: "#f27429", P: "#f2cf7c", p: "#c9a04e"
  };

  function scene(f) {
    // 黒い両手鍋の本体と黄金スープ（幅を20px以内に収める）
    art(3, 8, [
      "...hMMMMMMMMMMh...",
      "..mMYyYYYYYYyYMm..",
      ".mMYyGGyRRRRyYYMm.",
      ".MMYyGgyrRxryOOMM.",
      "hMMmYYYYRRrYPpOMMh",
      "dMMmmyYYYYYYPPmMMd",
      ".MMhmmmmmmmmmmmMM.",
      ".MMhMmmmmmmmmMMdd.",
      ".MMhMMMMMMMMMMMdd.",
      ".MMhMMMMMMMMMMMdd.",
      ".dMMMMMMMMMMMMMdd.",
      "..ddMMMMMMMMMMdd..",
      "....dddddddddd...."
    ], pal);

    // ソーセージとスープのゆらぎ
    const bob = Math.sin(f * Math.PI / 12) > 0.6 ? -1 : 0;
    if (bob === -1) {
      px(11, 9, "#e87650"); px(12, 9, "#cc5233"); px(13, 9, "#cc5233");
      px(14, 10, "#e87650");
    }
    // 黄金スープのきらめき波
    const sh = f % 24;
    if (sh < 8) {
      px(7 + (sh % 3), 12, "#fff3b8");
    } else if (sh < 16) {
      px(15 - (sh % 2), 12, "#fff3b8");
    } else {
      px(12, 13, "#fff3b8");
    }
    // 鍋のふち光沢
    px(5, 14, "#a69ec2"); px(5, 15, "#7e7699"); px(5, 16, "#7e7699");

    steam(7, 6, 4, f, 0);
    steam(12, 6, 5, f, 1);
    steam(16, 6, 4, f, 2);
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
return food_pot_au_feu_8bit;
},
function(){
const food_menchi_katsu_8bit = (() => {
  // メンチカツ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#28191e";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (k - Math.floor(f / 3) + seed * 2 + 48) % 6;
      if (ph >= 3) continue;
      const dx = Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2.1) * 0.7);
      dot(x + dx, y - k, ph === 0 ? "#858eb0" : "#b8c0dc");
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
    C: "#ffca5c", c: "#e0902d", b: "#b05f18",
    M: "#6e2c22", m: "#9c4330", f: "#c96747", j: "#ffe6a6",
    G: "#388c38", g: "#6cd457", h: "#b8f294",
    W: "#e6f0ee", w: "#afc4c1", s: "#7c9492"
  };

  function scene(f) {
    // 皿と千切りキャベツ、丸いメンチカツ（奥＋手前の断面）
    art(3, 8, [
      "..........CccC....",
      ".........CcCCcb...",
      "..gGh...CcCbbCcb..",
      ".GhGhg.CCcbMMMCbb.",
      ".gGgGhCCcMmjfmCcb.",
      "WWgGGgCcMmfMmjmCW.",
      "WwwgGgCbMmjMfmCbwW",
      "WsswwsCbCMmmmMbswW",
      ".WsssssbbCCccCssW.",
      "..wssssssbbbbbww..",
      "...ssssssssssss...",
      ".....ssssssss....."
    ], pal);

    // 断面の肉汁のきらめき
    const t = f % 24;
    if (t >= 2 && t <= 7) {
      px(11, 13, "#fff8db");
      if (t >= 4 && t <= 5) dot(10, 12, "#fff8db");
    }
    if (t >= 11 && t <= 16) {
      px(12, 14, "#fff2bd");
      if (t >= 13 && t <= 14) px(13, 13, "#fff8db");
    }
    // 揚げ衣のサクサク輝き
    if (t >= 17 && t <= 21) dot(15, 9, "#fff6c2");

    steam(9, 6, 4, f, 0);
    steam(14, 6, 5, f, 1);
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
return food_menchi_katsu_8bit;
},
function(){
const food_ham_katsu_8bit = (() => {
  // 厚切りハムカツ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#28191f";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (k - Math.floor(f / 3) + seed * 3 + 48) % 6;
      if (ph >= 3) continue;
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 2.0) * 0.7);
      dot(x + dx, y - k, ph === 0 ? "#858eb0" : "#b8c0dc");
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
    C: "#ffca5c", c: "#e0902d", b: "#a35518",
    P: "#ff8aa8", p: "#eb5e84", h: "#ffd1dd", d: "#c93f68",
    G: "#328538", g: "#66cc52", l: "#b2ed8e",
    W: "#eaf1f7", w: "#b0c1d4", s: "#7b8fa8"
  };

  function scene(f) {
    // 皿と千切りキャベツ、分厚いピンクハムのハムカツ
    art(3, 8, [
      ".........CcCCccC..",
      "........cCccCCcCb.",
      "..gGl..CCCCCCCCcb.",
      ".GlGlg.ChhhhPPcCcb",
      ".gGgGl.ChPPPPpcCbb",
      "WWgGGg.CPPPPPpCcbW",
      "WwwgGg.CpPPpPpCbwW",
      "Wsswws.CdppddpCswW",
      ".WsssssbbbbbbbssW.",
      "..wssssssbbbbbww..",
      "...ssssssssssss...",
      ".....ssssssss....."
    ], pal);

    // ハム断面のつやが斜めに走る
    const sh = Math.floor((f % 24) / 2);
    for (let k = 0; k < 4; k++) {
      const sx = 10 + sh - k;
      const sy = 11 + k;
      if (sx >= 11 && sx <= 16 && sy >= 11 && sy <= 14) {
        const cur = g[sy * S + sx];
        if (cur === pal.P || cur === pal.p || cur === pal.h) px(sx, sy, "#fff0f5");
      }
    }
    // 揚げたて衣のきらめき
    if (f % 24 >= 16 && f % 24 <= 20) dot(14, 7, "#fff4c2");

    steam(8, 6, 4, f, 0);
    steam(15, 6, 5, f, 1);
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
return food_ham_katsu_8bit;
},
function(){
const food_jam_bread_8bit = (() => {
  // いちごジャムパン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2e171f";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    B: "#e8983c", h: "#ffd17a", w: "#fff2bf", b: "#bd6720", d: "#8c4212",
    C: "#fff4cf", c: "#ecd194",
    J: "#d91f41", j: "#ff4769", H: "#ff9eb0", D: "#96112d", s: "#ffd68a"
  };

  function scene(f) {
    // ふっくら呼吸するパンの揺れ（左右に丸く割れた菓子パン）
    const puff = Math.sin(f * Math.PI / 12) > 0.35 ? -1 : 0;
    const baseY = 8 + puff;

    art(3, baseY, [
      "..hhhhh....hhhhh..",
      ".hBBBBBh..hBBBBBh.",
      "hBwBBBCCHHCCBBBwbh",
      "BBBBCCJHHHHJCCBBBb",
      "BBBCCJHHjJjjJCCBBb",
      "BBcCJjJjJsJJjJCcBb",
      "BBcCJjjJJJJjjJCcBb",
      "bBcCJJJJjJJDJJCcbd",
      "dbccDJJJsJDJJDccbd",
      ".dbbbbDDJJDDbbbbd.",
      "..dddddddddddddd.."
    ], pal);

    // とろりと艶めくジャムしずく
    const drip = Math.sin(f * Math.PI / 24) > 0.2 ? 1 : 0;
    if (drip) {
      px(11, 17 + puff, "#ff4769");
      px(12, 17 + puff, "#d91f41");
    }

    // いちごジャムの上品なきらめき
    const t = f % 24;
    if (t >= 3 && t <= 8) {
      px(10, 12 + puff, "#ffffff");
      if (t >= 5 && t <= 6) dot(11, 11 + puff, "#ffffff");
    }
    if (t >= 14 && t <= 19) {
      px(13, 14 + puff, "#ffe0e6");
    }
    // ふんわり光る小粒
    if (t >= 8 && t <= 11) {
      dot(16, 4, "#ffd45e");
      if (t === 9 || t === 10) {
        dot(15, 4, "#fff4c2"); dot(17, 4, "#fff4c2");
        dot(16, 3, "#fff4c2"); dot(16, 5, "#fff4c2");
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
return food_jam_bread_8bit;
},
function(){
const food_raisin_bread_8bit = (() => {
  // レーズンロール　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1822";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (k - Math.floor(f / 3) + seed * 3 + 48) % 6;
      if (ph >= 3) continue;
      const dx = Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 2.1) * 0.7);
      dot(x + dx, y - k, ph === 0 ? "#858eb0" : "#b8c0dc");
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
    h: "#ffd580", B: "#eda040", b: "#c46c22", d: "#8a4216", c: "#d9a75f",
    R: "#3b1c4f", r: "#6e3b8a", g: "#c7a3e0", D: "#231033"
  };

  function scene(f) {
    // こんがり丸いロールパン＋ぷっくり黒紫のレーズン粒
    art(3, 9, [
      "....hhhhhhhhhh....",
      "..hhBBBgRBBgRBBh..",
      ".hBBRRBrRBBBRrBBb.",
      "hBBRRBBBBRrBBBBBbb",
      "BBBBBgRBBBRRBBgRbb",
      "BBRrBBRRBBBBBBRRbd",
      "BBRRBBBBgRBBBBRRbd",
      "bbBBBBBBBRRBBBBbdd",
      ".dbbbBBbBBbBBbbdd.",
      "..ccdddddddddccc..",
      "...dddddddddddd..."
    ], pal);

    // 焼きたてツヤがふわっと移動
    const t = f % 24;
    if (t >= 0 && t <= 6) {
      px(7, 10, "#fff4c9");
      if (t >= 2 && t <= 4) px(8, 10, "#fff4c9");
    }
    // レーズン粒が順番にきらり
    const shinePts = [[10, 10], [14, 10], [8, 13], [17, 13], [11, 15]];
    const idx = Math.floor((f % 20) / 4);
    const [sx, sy] = shinePts[idx];
    px(sx, sy, "#f0dcff");

    steam(7, 7, 5, f, 0);
    steam(12, 6, 4, f, 1);
    steam(16, 7, 5, f, 2);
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
return food_raisin_bread_8bit;
},
function(){
const food_cheese_bread_8bit = (() => {
  // こんがりチーズパン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1c1f";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (k - Math.floor(f / 3) + seed * 2 + 48) % 6;
      if (ph >= 3) continue;
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 2.2) * 0.7);
      dot(x + dx, y - k, ph === 0 ? "#858eb0" : "#b8c0dc");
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
    Y: "#ffe35e", C: "#f5a922", t: "#cf6c19", b: "#944010",
    W: "#fffaf0", w: "#e8dac0", s: "#c7b293", d: "#a67142"
  };

  function scene(f) {
    // ふわふわ白パン＋こんがり焼き目のとろ〜りチェダーチーズ
    art(3, 9, [
      "...YYYYCtCYYYYY...",
      ".YYYYCCtbCYYYCYY..",
      "YYCYYYCttCYYtCCYY.",
      "CYtCCYYYYCCbtCCCYC",
      "CYbCCYWWCYCttCYCYC",
      "WWCYYCWwCYYCCYCWWw",
      "WWwCCwWWwCYCCwwWws",
      "WWwwwwWWwwCCwwWwss",
      "Wwwwwwwwwwwwwwwsss",
      ".dddddddddddddddd.",
      "..ssssssssssssss.."
    ], pal);

    // とろけたチーズしずくの小さな伸び
    const stretch = Math.sin(f * Math.PI / 24) > 0.25 ? 1 : 0;
    px(11, 16 + stretch, "#f5a922");
    if (stretch) px(11, 15, "#ffe35e");

    // チーズ表面の艶めき
    const sh = Math.floor((f % 24) / 2);
    for (let k = 0; k < 3; k++) {
      const sx = 5 + sh + k;
      const sy = 10 + (k % 2);
      if (sx >= 5 && sx <= 17) {
        const cur = g[sy * S + sx];
        if (cur === pal.Y || cur === pal.C) px(sx, sy, "#fff8cf");
      }
    }

    steam(6, 7, 5, f, 0);
    steam(12, 6, 4, f, 1);
    steam(17, 7, 5, f, 2);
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
return food_cheese_bread_8bit;
},
function(){
const food_choco_chip_cookie_8bit = (() => {
  // チョコチップクッキー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1817";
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
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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
    h: "#ffe08c", B: "#e8a846", b: "#bf7424", d: "#8c4a16",
    C: "#4a2219", c: "#783c28", g: "#d9a78c", D: "#2b1310"
  };

  function scene(f) {
    // 軽く弾む丸いクッキー
    const bob = Math.sin(f * Math.PI / 24) > 0.35 ? -1 : 0;
    const by = 4 + bob;

    art(4, by, [
      ".....hhhhhh.....",
      "...hhBBcCBBhh...",
      "..hBBCCBBBBBBh..",
      ".hBBBCBBBBcCBBb.",
      ".hBggBBBBBCBBBBb",
      "hBBCcBBBBBBBBCBb",
      "BBBCBBBBcCBBBBbb",
      "BBBBBBBBCCBBBBbd",
      "BBBCCBBBBBBcCBbd",
      "BbbCCBBBBBBCCbbd",
      ".bBBBBBCCBBBBBbd",
      ".dbBBBBCcBBBBbd.",
      "..dbBBBBBBBBbd..",
      "...ddbBBBBbdd...",
      ".....dddddd....."
    ], pal);

    // チョコチップのつぶがきらりと光る
    const chips = [[10, 6 + bob], [7, 10 + bob], [13, 11 + bob], [15, 7 + bob], [8, 14 + bob], [15, 14 + bob]];
    const idx = Math.floor((f % 24) / 4);
    const [cx, cy] = chips[idx];
    px(cx, cy, "#fff0db");

    // ころころ弾むクッキーのかけら
    const hop = Math.abs(Math.sin(f * Math.PI / 12)) > 0.7 ? -1 : 0;
    dot(6, 21 + hop, "#b06c20");
    dot(7, 21, "#e8a846");
    dot(17, 21 + hop, "#8c4a16");
    dot(19, 20, "#d99b3c");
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
return food_choco_chip_cookie_8bit;
}
]);
