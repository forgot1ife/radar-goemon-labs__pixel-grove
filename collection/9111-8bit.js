window.pixelBatch("9111-8bit",[
function(){
const food_old_fashioned_donut_8bit = (() => {
  // オールドファッション　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261518";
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
    h: "#ffd878", D: "#e69c35", d: "#b5641a", x: "#73390d",
    C: "#47241d", c: "#6e3b2e", s: "#2b1412", g: "#f2cbb8"
  };

  function scene(f) {
    // 軽く浮いて弾むリングドーナツ（左:サクサク割れ目生地 / 右:濃厚チョコ）
    const bob = Math.sin(f * Math.PI / 24) > 0.35 ? -1 : 0;
    const by = 5 + bob;

    art(3, by, [
      ".....hhhhCCcc.....",
      "...hhDDhDCCcccC...",
      "..hDxDDhCCccggCC..",
      ".hDDhDDxCCcCCCCcC.",
      "hDhDhx......CCCcCC",
      "hDDDx........CCcsC",
      "DDxDD........CCcsC",
      "DDDDxD......CCcssC",
      "dDDDxDDDCCCCCssssC",
      ".dDDDxDDdCCCssssC.",
      "..dDDDDddDDssssC..",
      "...ddDDdDDsssCC...",
      ".....ddddssss....."
    ], pal);

    // チョコ面の艶バンドが斜めに流れる
    const sh = Math.floor((f % 24) / 2);
    for (let k = 0; k < 4; k++) {
      const sx = 12 + sh - k;
      const sy = by + 2 + k;
      if (sx >= 11 && sx <= 19 && sy >= by && sy <= by + 11) {
        const cur = g[sy * S + sx];
        if (cur === pal.C || cur === pal.c || cur === pal.s) px(sx, sy, "#d9a792");
      }
    }

    // トップの小さなきらめき星
    const t = f % 24;
    if (t >= 6 && t <= 11) {
      dot(16, 4 + bob, "#fff2cc");
      if (t === 8 || t === 9) {
        dot(15, 4 + bob, "#ffd878"); dot(17, 4 + bob, "#ffd878");
        dot(16, 3 + bob, "#ffd878"); dot(16, 5 + bob, "#ffd878");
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
return food_old_fashioned_donut_8bit;
},
function(){
const food_apple_danish_8bit = (() => {
  // アップルデニッシュ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a181c";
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
    h: "#ffe396", P: "#eba644", b: "#bd6b1d", d: "#7d3f12",
    C: "#fff4b8", c: "#ebd06b",
    R: "#c92434", r: "#f04e42", A: "#ffd48a", w: "#fff8db"
  };

  function scene(f) {
    // サクサク幾重の四角デニッシュ生地＋カスタード＋艶やかな煮りんごスライス
    art(3, 5, [
      "........hh........",
      "......hhPPhh......",
      "....hhPRrrRPhh....",
      "..hhPCrARrAARPhh..",
      "hhPPCRAwArAwARPPbb",
      "PPPPCrARRAARRcPPbb",
      "hPPCCcrRAARrcCPPbb",
      "bPPPPPccccccPPPPdb",
      "dbbPPPPPPPPPPPPdbd",
      ".dbbbPPbbPPbbPPdd.",
      "..ddbbddbbddbbdd..",
      "...ddbbPPbbPPdd...",
      ".....ddbPPbdd.....",
      ".......dddd......."
    ], pal);

    // サイドのサクサク層ライン強調
    px(5, 13, "#ffe396"); px(7, 14, "#ffe396"); px(9, 15, "#ffe396");
    px(18, 13, "#bd6b1d"); px(16, 14, "#bd6b1d"); px(14, 15, "#bd6b1d");

    // 煮りんごの艶が流れる
    const sh = Math.floor((f % 24) / 2);
    for (let k = 0; k < 3; k++) {
      const sx = 8 + sh - k;
      const sy = 8 + k;
      if (sx >= 8 && sx <= 15 && sy >= 7 && sy <= 11) {
        const cur = g[sy * S + sx];
        if (cur === pal.R || cur === pal.r || cur === pal.A) px(sx, sy, "#fff7d6");
      }
    }

    // 右上きらめき星と左下ハイライトがなめらかに巡る
    const t = f % 48;
    if (t >= 2 && t <= 12) {
      dot(14, 5, "#fff8db");
      if (t >= 5 && t <= 9) {
        dot(13, 5, "#ffd791"); dot(15, 5, "#ffd791");
        dot(14, 4, "#ffd791"); dot(14, 6, "#ffd791");
      }
    }
    if (t >= 18 && t <= 28) {
      dot(9, 10, "#ffffff");
      if (t >= 21 && t <= 25) dot(10, 10, "#ffe396");
    }
    const gpos = [[10, 8], [11, 8], [12, 8], [13, 8], [12, 9], [11, 9]];
    const gp = gpos[Math.floor((f % 24) / 4)];
    px(gp[0], gp[1], "#fffaf0");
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
return food_apple_danish_8bit;
},
function(){
const food_teriyaki_burger_8bit = (() => {
  // てりやきバーガー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#26161c";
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
    h: "#ffe396", B: "#f0ab48", b: "#c97422", d: "#944716", s: "#fff7d9",
    W: "#fffdf2", w: "#e8dec0",
    G: "#2c8032", g: "#58cc4d", l: "#a8f27c",
    T: "#6b2819", t: "#9e4426", D: "#3d1610", z: "#f7ad5e"
  };

  function scene(f) {
    // バンズがふっくら弾む動き
    const bounce = Math.sin(f * Math.PI / 12) > 0.45 ? -1 : 0;

    // 上バンズ＋ごま
    art(4, 4 + bounce, [
      "....hhhhhhhh....",
      "..hhBBsBBBsBhh..",
      ".hBsBBBBBBBBsBh.",
      "hBBBBBBsBBBBBbbh",
      "BBBBsBBBBBBsBBbd",
      "bbbbBBBBBBBBbbdd"
    ], pal);

    // マヨネーズとシャキシャキレタス
    art(3, 10 + Math.round(bounce * 0.5), [
      ".WwwWWWWwwWWWWwwW.",
      "lGgglGgglGgglGgglG",
      "GggGggGggGggGggGgG"
    ], pal);

    // 艶やかな照り焼きパティ＋垂れるタレ
    art(4, 13, [
      "ttTTzTTtTTtTTzTT",
      "TTTTTTDTTtTTDTTT",
      "DDTttDDDDTTDDtDD"
    ], pal);
    const drip = Math.sin(f * Math.PI / 24) > 0.3 ? 1 : 0;
    px(8, 16, "#6b2819"); px(14, 16, "#6b2819");
    if (drip) px(8, 17, "#9e4426");

    // 下バンズ
    art(4, 16, [
      "hBBBBBBBBBBBBBBb",
      "BBBBBBBBBBBBBBbd",
      ".bBBBBBBBBBBBBd.",
      "..dddddddddddd.."
    ], pal);

    // 照り焼きソースの艶めきスライドと上部ハイライト
    const sh = Math.floor((f % 36) / 2);
    for (let k = 0; k < 2; k++) {
      const sx = 5 + sh + k;
      if (sx >= 5 && sx <= 18) px(sx, 13, "#ffcf87");
    }
    const gt = f % 48;
    if (gt >= 6 && gt <= 16) {
      dot(16, 4 + bounce, "#fff7cc");
      if (gt >= 9 && gt <= 13) dot(17, 5 + bounce, "#ffe396");
    }
    if (gt >= 28 && gt <= 36) px(13, 14, "#f7ad5e");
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
return food_teriyaki_burger_8bit;
},
function(){
const food_oyakodon_egg_8bit = (() => {
  // とろとろ親子煮　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221828";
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
    M: "#312b40", m: "#524a69", h: "#877fa3", d: "#1f1a2b",
    Y: "#ffe066", y: "#f5b32e", o: "#d47d1e", W: "#fff8d6",
    C: "#c9783e", c: "#8f4a21", s: "#f0b478",
    G: "#2c7d39", g: "#5dc454", l: "#a5eb7a"
  };

  function scene(f) {
    // 親子鍋（幅20px以内に収めつつ柄が右上へ反り上がる）
    art(3, 4, [
      "................hh",
      "...............hm.",
      "..............hm..",
      ".............hm...",
      "...hMMMMMMMh.m....",
      "..hMYyWWWyYYMm....",
      ".MYyYCcYglGYYyM...",
      "MYyYCsCYgGggYyYM..",
      "MYyWYYYWYCCCYWyyM.",
      "MMoYYYYYYCsCYYoMM.",
      "MMhmmmmmmmmmmmmdd.",
      ".MMhMMMMMMMMMMdd..",
      ".dMMMMMMMMMMMMdd..",
      "..dMMMMMMMMMMdd...",
      "...ddddddddddd...."
    ], pal);

    // 半熟卵のとろとろ揺れ
    const jiggle = Math.sin(f * Math.PI / 12) > 0.45 ? 1 : 0;
    if (jiggle) {
      px(11, 10, "#a5eb7a");
      px(7, 12, "#fff8d6");
      px(15, 13, "#ffe066");
    }
    // ぐつぐつ泡
    const t = f % 24;
    if (t >= 3 && t <= 7) px(6, 11, "#ffffff");
    if (t >= 12 && t <= 16) px(13, 10, "#ffffff");
    if (t >= 18 && t <= 22) px(9, 13, "#fff8d6");

    steam(7, 6, 4, f, 0);
    steam(11, 6, 4, f, 1);
    steam(14, 5, 3, f, 2);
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
return food_oyakodon_egg_8bit;
},
function(){
const food_wakame_soup_8bit = (() => {
  // わかめスープ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d1424";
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
    B: "#2b2138", b: "#493b5c", h: "#75638c",
    R: "#bf2e3b", r: "#871b28", d: "#5e111b",
    S: "#c99848", s: "#9e6b2b", L: "#e8c474",
    G: "#1c5436", g: "#348554", l: "#7ee05e", w: "#fff5d9"
  };

  function scene(f) {
    // 黒い漆器のお椀＋赤縁・高台
    art(3, 9, [
      "....RRRRRRRRRR....",
      "..RRsSSSSSSSSsRR..",
      ".RrSSSLSSSSSSSsRR.",
      "BRsSSSSSSsSSSSSsRB",
      "BRrsSSSSSSSSSSsrRB",
      "BbhRRRRRRRRRRRRbBB",
      ".BbhBBBBBBBBBBbBB.",
      "..BbhBBBBBBBBbBB..",
      "...BBBBBBBBBBBB...",
      "....rrRRRRRRrr....",
      ".....dddddddd....."
    ], pal);

    // ゆらゆら漂う深緑のわかめ・ねぎ・白ごま
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    px(7 + sway, 11, "#1c5436"); px(8 + sway, 11, "#348554"); px(9 + sway, 12, "#1c5436");
    px(11 - sway, 11, "#348554"); px(12 - sway, 12, "#1c5436"); px(13 - sway, 12, "#348554");
    px(14 + sway, 11, "#1c5436"); px(15 + sway, 11, "#348554");
    // 刻みねぎと白ごま
    px(10, 10, "#7ee05e"); px(13, 11, "#7ee05e");
    px(6, 12, "#fff5d9"); px(11, 13, "#fff5d9"); px(16, 12, "#fff5d9");

    // 澄んだスープのきらめき
    const t = f % 24;
    if (t >= 4 && t <= 9) px(8, 13, "#fff2bf");
    if (t >= 14 && t <= 19) px(15, 10, "#fff2bf");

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
return food_wakame_soup_8bit;
},
function(){
const drink_barley_tea_8bit = (() => {
  // 冷たい麦茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1a2236";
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
    G: "#e8f5ff", g: "#a8d2f0", b: "#6c9bc2", W: "#ffffff",
    T: "#d47320", t: "#a64a16", d: "#6e2a0e", L: "#f5aa42"
  };

  function scene(f) {
    // 細長い透明グラス＋琥珀色の冷たい麦茶
    art(6, 3, [
      ".WWWWGGGGGG.",
      "gGGGGGGGGGGg",
      "GWTTTTTTTTWg",
      "GWTLTTTTLTWg",
      "GWTTTTLLTTtg",
      "GWTLTTTTTTtg",
      "GWTtTTTLTTtg",
      "GWTtTTTTTTtg",
      "gWTtTTTTtTtb",
      "gWTLTTTttTtb",
      "gWTtTTTLtTtb",
      "gWTtTTTTtTtb",
      "gWTttTTttTtb",
      "gWttTTTTtttb",
      "gWdttddttddb",
      ".gWWGGGGWWb.",
      ".ggGGGGGGbb.",
      "..bbbbbbbb.."
    ], pal);

    // ゆらゆら浮かぶ氷キューブ3つ
    const b1 = Math.sin(f * Math.PI / 12) > 0.3 ? -1 : 0;
    const b2 = Math.sin(f * Math.PI / 12 + 2.1) > 0.3 ? -1 : 0;
    art(8, 6 + b1, ["WWg", "Wgg", "gbb"], pal);
    art(12, 7 + b2, ["WWg", "gWg", "gbb"], pal);
    art(10, 11 + b1, ["WgW", "Wgg", "gbb"], pal);

    // グラス表面の冷たい反射光
    px(7, 5, "#ffffff"); px(7, 6, "#ffffff"); px(7, 7, "#e8f5ff");
    px(7, 8, "#e8f5ff"); px(7, 13, "#ffffff"); px(7, 14, "#ffffff");

    // キラリと光る細かな水滴
    const drops = [[16, 8], [16, 13], [8, 15], [15, 11], [11, 16]];
    const idx = Math.floor((f % 20) / 4);
    for (const [dx, dy] of drops) px(dx, dy, "#c9ecff");
    const [sx, sy] = drops[idx];
    px(sx, sy, "#ffffff");
    // グラス外の涼しげな光粒
    if (f % 24 >= 5 && f % 24 <= 10) dot(19, 6, "#9bd9ff");
    if (f % 24 >= 14 && f % 24 <= 19) dot(4, 10, "#b8e6ff");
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
return drink_barley_tea_8bit;
},
function(){
const drink_roasted_tea_cup_8bit = (() => {
  // 熱いほうじ茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24171f";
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
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 2.0) * 0.75);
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
    h: "#ebd2b2", C: "#c79e75", c: "#99704f", d: "#694832", k: "#472e21",
    T: "#8c431e", t: "#bd6d30", s: "#542512", L: "#f5c484"
  };

  function scene(f) {
    // 温かみのある土色の陶器湯呑みと香ばしいほうじ茶
    art(5, 9, [
      "..hhhhhhhhhh..",
      ".hCTttTTtTTCh.",
      "hCTsTTLLTTsTCh",
      "hCCsTTTTTTsCCh",
      ".hChCCCCCCCCd.",
      ".hChCCcCCcCCd.",
      ".hCCcCCcCCcdd.",
      ".hCCCCcCCccdd.",
      ".cCCcCCccCcdd.",
      "..ccCCcCCcdd..",
      "...ddccccdd...",
      "....kkkkkk...."
    ], pal);

    // ほうじ茶の表面のほっと光るゆらめき
    const t = f % 24;
    if (t >= 2 && t <= 8) px(10, 11, "#ffe3b3");
    if (t >= 11 && t <= 17) px(13, 11, "#ffe3b3");
    if (t >= 18 && t <= 22) px(9, 10, "#f5c484");

    // 陶器の素朴な焼き斑点
    px(8, 15, "#694832"); px(14, 14, "#694832"); px(11, 17, "#694832");

    steam(9, 7, 5, f, 0);
    steam(12, 6, 4, f, 1);
    steam(15, 7, 5, f, 2);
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
return drink_roasted_tea_cup_8bit;
},
function(){
const drink_genmaicha_cup_8bit = (() => {
  // 玄米茶の湯呑み　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d2438";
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
    W: "#ffffff", D: "#dce8f5", S: "#a3bad9", B: "#3b69b8", b: "#6c97db",
    G: "#9bc944", g: "#689428", L: "#ccf06c"
  };

  function scene(f) {
    // 白い磁器の湯呑み＋藍色の模様帯＋黄緑色の玄米茶
    art(5, 9, [
      "..WWWWWWWWWW..",
      ".WWgGGLGGGGWW.",
      "WWgGGGGGGGGgWW",
      "WWDgGGGGGGgDWW",
      ".WWDDDDDDDDSS.",
      ".WWDWDDDDDDSS.",
      ".WBBbBBbBBbBS.",
      ".WWDWDDDDDDSS.",
      ".WBBbBBBBBbBS.",
      "..DDWWDDDDSS..",
      "...SSDDDDSS...",
      "....SSSSSS...."
    ], pal);

    // 浮かぶ香ばしい玄米の粒がふわり漂う
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    px(9 + sway, 10, "#995a1c"); px(10 + sway, 10, "#fff2bd");
    px(13 - sway, 11, "#995a1c"); px(14 - sway, 11, "#fff2bd");
    px(11 + sway, 12, "#ad6824"); px(12 + sway, 12, "#ffe396");

    // 茶面のきらめき
    const t = f % 24;
    if (t >= 3 && t <= 7) px(8, 11, "#f2ffb3");
    if (t >= 13 && t <= 17) px(15, 10, "#f2ffb3");

    steam(9, 7, 5, f, 0);
    steam(12, 6, 4, f, 1);
    steam(15, 7, 5, f, 2);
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
return drink_genmaicha_cup_8bit;
},
function(){
const drink_jasmine_tea_pot_8bit = (() => {
  // ジャスミン茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e2236";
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
      const dx = Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 2.1) * 0.7);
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
    W: "#ffffff", G: "#d9efff", g: "#89b7d9",
    Y: "#e8a81e", y: "#b8740e", L: "#ffd447"
  };

  function scene(f) {
    // 透き通るガラスカップ＋右の持ち手＋黄金色のジャスミン茶
    art(3, 10, [
      "..ggGGGGGGgg......",
      ".GGyYYYYYYyGG.....",
      "GWyYYYYYYYYyWGggg.",
      "GWyYYYYYYYYyWG..g.",
      "GWLYYYYYYYYygG..g.",
      "gWLYYYYYYYYyWg..g.",
      "gWYyYYYYYYyyWggg..",
      ".gWyyYYYYyyWg.....",
      ".ggWWYYYYWWg......",
      "..ggGGGGGGg.......",
      "...ggggggg........"
    ], pal);

    // ガラス側面の縦ハイライト
    px(4, 12, "#ffffff"); px(4, 13, "#ffffff"); px(4, 14, "#e8f6ff"); px(4, 15, "#e8f6ff");

    // 黄金の水面に浮かんでくるりと揺れる白いジャスミン小花2輪
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    const bob = Math.sin(f * Math.PI / 12) > 0.5 ? -1 : 0;
    const f1x = 7 + sway, f1y = 12 + bob;
    px(f1x, f1y, "#ff9914");
    px(f1x - 1, f1y, "#ffffff"); px(f1x + 1, f1y, "#ffffff");
    px(f1x, f1y - 1, "#ffffff"); px(f1x, f1y + 1, "#e1ecfa");

    const f2x = 12 - sway, f2y = 12;
    px(f2x, f2y, "#ff9914");
    px(f2x - 1, f2y, "#ffffff"); px(f2x + 1, f2y, "#e1ecfa");
    px(f2x, f2y - 1, "#ffffff");

    // 黄金茶面のきらめき
    const t = f % 24;
    if (t >= 4 && t <= 9) px(8, 15, "#fff7b3");
    if (t >= 14 && t <= 19) px(11, 14, "#fff7b3");

    steam(6, 7, 5, f, 0);
    steam(10, 6, 4, f, 1);
    steam(13, 7, 5, f, 2);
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
return drink_jasmine_tea_pot_8bit;
},
function(){
const drink_rooibos_tea_8bit = (() => {
  // ルイボスティー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#281524";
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
    W: "#ffffff", G: "#d9ecf7", g: "#8eb2cf",
    R: "#c71f41", r: "#eb4261", h: "#ff8ca0", d: "#82112c"
  };

  function scene(f) {
    // 透明ガラスマグ＋右の持ち手＋鮮やかなルビーレッドのルイボスティー
    art(4, 9, [
      ".WWWWWWWWWWW.....",
      "GWhrRRRRRRrhW....",
      "GWRRRRRRRRRrWGgg.",
      "GWRRRRRRRRRrWG..g",
      "GWrRRRRRRRRdWG..g",
      "GWrRRRRRRRRdWG..g",
      "GWrRRRRRRRRdWG..g",
      "gWrRRRRRRRRdWGgg.",
      "gWdRRRRRRRddW....",
      "gWWdddddddWWg....",
      ".ggGGGGGGGgg.....",
      "..ggggggggg......"
    ], pal);

    // ガラス側面の光沢反射バー
    px(5, 11, "#ffffff"); px(5, 12, "#ffffff"); px(5, 13, "#e8f6ff");
    px(5, 14, "#e8f6ff"); px(5, 15, "#ffffff");

    // ルビー色の紅茶に流れる光沢シマー
    const sh = Math.floor((f % 24) / 2);
    for (let k = 0; k < 3; k++) {
      const sx = 7 + sh - k;
      const sy = 11 + k;
      if (sx >= 7 && sx <= 14 && sy >= 11 && sy <= 16) {
        const cur = g[sy * S + sx];
        if (cur === pal.R || cur === pal.r) px(sx, sy, "#ff99ab");
      }
    }
    // 赤い茶面の穏やかなきらめきと水面ハイライト
    px(8, 10, "#ffd6de"); px(9, 10, "#ff99ab"); px(10, 10, "#ff99ab");
    if (f % 24 >= 5 && f % 24 <= 10) px(11, 10, "#ffe6eb");

    steam(7, 7, 5, f, 0);
    steam(10, 6, 4, f, 1);
    steam(13, 7, 5, f, 2);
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
return drink_rooibos_tea_8bit;
}
]);
