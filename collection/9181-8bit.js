window.pixelBatch("9181-8bit",[
function(){
const tool_tent_pack_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    g: "#1f4d2e", G: "#377a3c", l: "#5ca84d", h: "#9ad669",
    f: "#d1ba8a", F: "#f2e4c2",
    m: "#647291", M: "#dcebff",
    t: "#592b16", T: "#8c4a24", s: "#bf7236",
    b: "#c9851a", B: "#ffd14a", W: "#fff8c7"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function star(x, y, c, big) {
    post.push([x, y, c]);
    if (big) {
      post.push([x - 1, y, "#ffd14a"]);
      post.push([x + 1, y, "#ffd14a"]);
      post.push([x, y - 1, "#ffd14a"]);
      post.push([x, y + 1, "#ffd14a"]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const handle = [
    "..TTsTT..",
    ".T.....T.",
    "T.......T",
    "t.......t"
  ];
  const bodyBase = [
    "...hhlTllhhTllh...",
    "..lFFgTllllTllGl..",
    ".lFgglTGGGGTGGlGl.",
    ".FGmFgTBBGGTBBlGl.",
    ".FgFMgTBbGGTBbGGl.",
    ".lFgglTBbGGTBbGgl.",
    ".lGFglTGGggTGGggl.",
    "..lgggtggggtgggg..",
    "...gggtggggtggg..."
  ];
  const bodySquash = [
    "...hhlTllhhTllh...",
    "..lFFgTBBGGTBBlGl.",
    ".lFgglTBbGGTBbGGl.",
    ".FGmFgTBbGGTBbGGl.",
    ".FgFMgTGGGGTGGlGl.",
    ".lFgglTGGggTGGggl.",
    "..lgggtggggtgggg..",
    "...gggtggggtggg..."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) > 0.45 ? -1 : 0;
    const sq = (f >= 20 && f <= 23) || (f >= 44 && f <= 47);
    const by = 8 + bob + (sq ? 1 : 0);

    art(7, by - 4, handle);
    art(3, by, sq ? bodySquash : bodyBase);

    // ベルト金具の斜め光沢
    const s1 = f % 24;
    if (s1 >= 3 && s1 <= 6) px(10, by + 3 + (sq ? -2 : 0), PAL.W);
    if (s1 >= 5 && s1 <= 8) px(10, by + 4 + (sq ? -2 : 0), PAL.B);
    if (s1 >= 9 && s1 <= 12) px(15, by + 3 + (sq ? -2 : 0), PAL.W);
    if (s1 >= 11 && s1 <= 14) px(15, by + 4 + (sq ? -2 : 0), PAL.B);

    // 揺れる革ベルトの尻尾
    const tail = Math.round(Math.sin(ph) * 0.8);
    px(15, by + (sq ? 8 : 9), PAL.T);
    px(15 + tail, by + (sq ? 9 : 10), PAL.t);
    px(16 + tail, by + (sq ? 9 : 10), PAL.T);

    // きらめき
    if (f >= 5 && f <= 10) star(8, 5 + bob, "#fff8c7", f === 7 || f === 8);
    if (f >= 28 && f <= 33) star(17, 6 + bob, "#fff8c7", f === 30 || f === 31);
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
return tool_tent_pack_8bit;
},
function(){
const tool_iron_shovel_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    r: "#871b28", R: "#d9323a", h: "#ff8c69",
    b: "#c9851a", B: "#ffd863",
    w: "#63351b", W: "#a66232", u: "#d99754",
    i: "#3e4b66", I: "#7e93b5", s: "#c9daf0", S: "#f5fbff",
    Y: "#fff8bd"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function star(x, y, c, big) {
    post.push([x, y, c]);
    if (big) {
      post.push([x - 1, y, "#c9daf0"]);
      post.push([x + 1, y, "#c9daf0"]);
      post.push([x, y - 1, "#c9daf0"]);
      post.push([x, y + 1, "#c9daf0"]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const shovel = [
    ".............hRRh.",
    "............hR..R.",
    "............R..RR.",
    "...........bR.RR..",
    "..........uW.RR...",
    ".........uWwRR....",
    "........uWw.......",
    ".......uWw........",
    "......sWw.........",
    ".....sSI..........",
    "...sSSIi..........",
    "..sSIIi...........",
    ".sSSIi............",
    ".sSIii............",
    ".SSIii............",
    "SSIIi.............",
    "SIIi..............",
    "si................"
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) > 0.5 ? -1 : 0;
    const oy = 3 + bob;
    art(3, oy, shovel);

    // 鉄刃を右上から左下へすっと走る白い光沢
    const sh = f % 30;
    if (sh >= 2 && sh <= 14) {
      const k = Math.floor((sh - 2) / 1.8);
      const sx = 9 - k;
      const sy = oy + 10 + k;
      for (let d = -1; d <= 1; d++) {
        const tx = sx + d;
        const ty = sy + d;
        if (tx >= 3 && ty >= oy + 10 && tx <= 10 && ty <= oy + 17) {
          const idx = ty * S + tx;
          if (g[idx] && g[idx] !== PAL.w && g[idx] !== PAL.W) g[idx] = d === 0 ? PAL.S : PAL.s;
        }
      }
    }

    // 刃先の小さなきらめき
    if (f >= 13 && f <= 19) star(3, 19 + bob, "#ffffff", f === 15 || f === 16);
    if (f >= 36 && f <= 41) star(9, 13 + bob, "#fff8bd", f === 38 || f === 39);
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
return tool_iron_shovel_8bit;
},
function(){
const tool_wood_bucket_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    w: "#4f2814", W: "#8c4e24", l: "#be7639", h: "#e8ab62",
    i: "#3c4861", I: "#7c8fa8", s: "#c7d7ed", S: "#f2f8ff",
    a: "#1f68b5", A: "#48a6f0", c: "#88d8ff", C: "#eefaff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const handle = [
    "...ssllhllII....",
    "..s...www...I...",
    ".s...........i..",
    "I.............i.",
    "I.............i.",
    "I.............i."
  ];
  const bucketBody = [
    "..hllWWWWWllWW..",
    ".hAaaaaaaaaaaAl.",
    "hlAAccccccAAAAWl",
    "hllAAAAAAAAAAllW",
    ".hllWllllWllWW..",
    ".sIIIIIIIIIIISi.",
    ".hWlwWllwWllwW..",
    ".hWlwWllwWllwW..",
    "..hWlwWlwWlwW...",
    "..sIIIIIIIIIS...",
    "..hWlwWlwWlwW...",
    "...wwwwwwwww...."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    art(4, 3, handle);
    art(4, 8, bucketBody);

    // 鉄タガのリベット点
    px(7, 13, PAL.S); px(12, 13, PAL.S); px(16, 13, PAL.S);
    px(8, 17, PAL.S); px(12, 17, PAL.S); px(15, 17, PAL.S);

    // ちゃぷちゃぷ波打つ水面
    const wShift = Math.round(Math.sin(ph * 2) * 1.4);
    for (let x = 6; x <= 17; x++) {
      const wave = Math.sin((x - 6) * 0.65 - ph * 2);
      px(x, 10, wave > 0.35 ? PAL.C : wave > -0.2 ? PAL.c : PAL.A);
      if (x >= 7 && x <= 16) {
        px(x, 9, wave > 0.55 ? PAL.c : PAL.a);
      }
    }
    px(9 + wShift, 10, PAL.C);
    px(10 + wShift, 10, PAL.C);
    px(13 - wShift, 9, PAL.c);

    // 跳ねる小さな水しぶき粒
    const d1 = (f % 24) / 24;
    if (d1 > 0.15 && d1 < 0.85) {
      const dy = Math.round(Math.sin((d1 - 0.15) / 0.7 * Math.PI) * 3);
      const dx = f < 24 ? 8 : 15;
      post.push([dx, 8 - dy, dy >= 2 ? "#eefaff" : "#88d8ff"]);
    }
    // 水面きらめき
    if (f % 16 < 5) post.push([14, 9, "#ffffff"]);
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
return tool_wood_bucket_8bit;
},
function(){
const tool_oil_can_red_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    r: "#7d1424", R: "#d92c34", l: "#ff6654", h: "#ffc6ab",
    b: "#8f5116", B: "#e8aa26", y: "#fff099",
    o: "#c77400", O: "#ffe14a", W: "#fffce0"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function star(x, y, c, big) {
    post.push([x, y, c]);
    if (big) {
      post.push([x - 1, y, "#ffe14a"]);
      post.push([x + 1, y, "#ffe14a"]);
      post.push([x, y - 1, "#ffe14a"]);
      post.push([x, y + 1, "#ffe14a"]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const canBase = [
    "..............yB..",
    ".............yBb..",
    "............yBb...",
    "...........yBb....",
    "..........yBb.....",
    "........yyBBb.....",
    ".......yBbBbb.....",
    "......yBBBBbb.....",
    "....llRRRRRRr.....",
    "...lhRRRRRRRRr....",
    ".yBBRRRRRRRRRRr...",
    "B..lRRRRRRRRRRRr..",
    "B..hRRRRRRRRRRRr..",
    "B..RRRRRRRRRRRRr..",
    ".bBRRRRRRRRRRRrr..",
    "..rrrrrrrrrrrrr...",
    "..bBBBBBBBBBBBb..."
  ];
  const canSquash = [
    "..............yB..",
    ".............yBb..",
    "............yBb...",
    "...........yBb....",
    "..........yBb.....",
    "........yyBBb.....",
    ".......yBbBbb.....",
    "......yBBBBbb.....",
    "...llRRRRRRRRr....",
    ".yBhRRRRRRRRRRr...",
    "B..lRRRRRRRRRRRr..",
    "B..hRRRRRRRRRRRr..",
    "B..RRRRRRRRRRRRr..",
    ".bBRRRRRRRRRRRrr..",
    "..rrrrrrrrrrrrr...",
    "..bBBBBBBBBBBBb..."
  ];

  function scene(f) {
    const sq = f >= 12 && f <= 16;
    const by = sq ? 4 : 3;
    art(3, by, sq ? canSquash : canBase);

    // 真鍮ノズルを走る光沢
    const sh = f % 24;
    if (sh < 10) {
      const k = Math.min(5, Math.floor(sh * 0.7));
      const nx = 12 + k;
      const ny = by + 5 - k;
      if (g[ny * S + nx]) g[ny * S + nx] = PAL.W;
    }

    // ノズル先端からきらりと垂れる黄金の油滴（2×2のぷっくり粒）
    const dropT = f % 24;
    const dropY = by + 1 + (dropT >= 15 ? Math.floor((dropT - 15) / 2.5) : 0);
    if (dropT < 22) {
      const cx = 19, cy = Math.min(18, dropY);
      px(cx, cy, PAL.W);
      px(cx + 1, cy, PAL.O);
      if (dropT >= 5 && dropT <= 20) {
        px(cx, cy + 1, PAL.O);
        px(cx + 1, cy + 1, PAL.o);
      }
    }

    // きらめき
    if (f >= 7 && f <= 13) star(20, by + 1, "#fffce0", f === 9 || f === 10);
    if (f >= 28 && f <= 33) star(8, by + 11, "#ffc6ab", f === 30 || f === 31);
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
return tool_oil_can_red_8bit;
},
function(){
const tool_magnifying_classic_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    b: "#8f5116", B: "#d99a26", y: "#ffe070",
    w: "#612f19", W: "#a66232", u: "#d99754",
    c: "#4c7ba8", C: "#7fb2de", l: "#b8e2fc", h: "#f0faff", S: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function star(x, y, c, big) {
    post.push([x, y, c]);
    if (big) {
      post.push([x - 1, y, "#b8e2fc"]);
      post.push([x + 1, y, "#b8e2fc"]);
      post.push([x, y - 1, "#b8e2fc"]);
      post.push([x, y + 1, "#b8e2fc"]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const glassRows = [
    "...yBBBBb...",
    ".yBBllllBBb.",
    ".BBlhSllClB.",
    "yBlhSlllllCB",
    "BBllCllllCCB",
    "BBllllllllCB",
    "BBlCClllChCB",
    "bBlCCllChlCb",
    ".BBllChhlBb.",
    ".bBBCCCCBBb.",
    "...bBBBBb..."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) > 0.5 ? -1 : 0;
    const oy = 3 + bob;

    // 木柄と真鍮口金・キャップ
    art(12, oy + 10, [
      "yBb.....",
      "bBWB....",
      ".bWWu...",
      "..wWWu..",
      "...wWWu.",
      "....wWBb",
      ".....bBy",
      "......Bb"
    ]);
    // 丸い真鍮フレーム＋透明レンズ
    art(3, oy, glassRows);

    // レンズを斜めに横切る白い光線
    const sh = f % 32;
    if (sh < 18) {
      const band = -4 + sh * 0.9;
      for (let j = 2; j <= 8; j++) {
        for (let i = 2; i <= 9; i++) {
          const d = (i - 5.5) ** 2 + (j - 5) ** 2;
          if (d > 14) continue;
          const diag = i + j * 0.8 - 5;
          if (Math.abs(diag - band) < 1.1) {
            px(3 + i, oy + j, PAL.S);
          } else if (Math.abs(diag - band + 2.2) < 0.7) {
            px(3 + i, oy + j, PAL.h);
          }
        }
      }
    }

    // きらめき
    if (f >= 7 && f <= 13) star(6, oy + 3, "#ffffff", f === 9 || f === 10);
    if (f >= 24 && f <= 29) star(12, oy + 9, "#ffe070", f === 26 || f === 27);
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
return tool_magnifying_classic_8bit;
},
function(){
const tool_hourglass_gold_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    b: "#8f5215", B: "#d99a26", y: "#ffe070", Y: "#fff7b8",
    g: "#5c8eb8", G: "#a6d8f5", h: "#eaf8ff",
    s: "#c9851a", S: "#f5c238", l: "#ffe866", W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function star(x, y, c, big) {
    post.push([x, y, c]);
    if (big) {
      post.push([x - 1, y, "#ffe866"]);
      post.push([x + 1, y, "#ffe866"]);
      post.push([x, y - 1, "#ffe866"]);
      post.push([x, y + 1, "#ffe866"]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const frameRows = [
    ".yBBBBBBBBBBb.",
    "yBBBBBBBBBBBBb",
    ".B.hGGGGGGg.b.",
    ".B.hGGGGGgg.b.",
    ".B.hlSSSSsg.b.",
    ".B..hSSSSg..b.",
    ".B...lSSg...b.",
    "yB...BBBb...Bb",
    ".B...hGGg...b.",
    ".B..hGGGGg..b.",
    ".B.hGGSSGGg.b.",
    ".B.hGSlSSGg.b.",
    ".B.hlSSSSSg.b.",
    ".B.lSSsSSss.b.",
    "yBBBBBBBBBBBBb",
    ".yBBBBBBBBBBb."
  ];

  function scene(f) {
    art(5, 4, frameRows);

    // 流れる黄金の砂粒（上から下へ途切れない）
    const p = f % 6;
    for (let y = 11; y <= 15; y++) {
      const bright = (y - p + 12) % 3 === 0;
      px(11, y, bright ? PAL.Y : PAL.S);
    }
    px(12, 11 + (p % 4), PAL.l);

    // 上部砂面の微細な輝き
    const uSpark = f % 16;
    if (uSpark < 8) {
      px(10 + (uSpark % 4), 8, PAL.Y);
    }
    // 下部砂山を走る光沢
    const lSpark = f % 24;
    if (lSpark < 12) {
      const sx = 9 + Math.floor(lSpark / 2);
      if (sx >= 9 && sx <= 14) px(sx, 16, PAL.Y);
    }

    // 上下真鍮キャップの光沢スイープ
    const bsh = f % 36;
    if (bsh < 10) {
      const bx = 7 + bsh;
      if (bx <= 16) {
        px(bx, 5, PAL.Y);
        px(16 - (bx - 7), 18, PAL.Y);
      }
    }

    // 砂のきらめき
    if (f >= 6 && f <= 11) star(12, 14, "#ffffff", f === 8 || f === 9);
    if (f >= 28 && f <= 33) star(10, 9, "#fff7b8", f === 30 || f === 31);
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
return tool_hourglass_gold_8bit;
},
function(){
const tool_old_book_red_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    r: "#6e1626", R: "#b82935", h: "#eb6152",
    b: "#8f5115", B: "#e8aa26", y: "#fff099",
    p: "#cfc0a3", P: "#fff5dd",
    m: "#c95b14", M: "#ffa63b"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function star(x, y, c, big) {
    post.push([x, y, c]);
    if (big) {
      post.push([x - 1, y, "#ffe070"]);
      post.push([x + 1, y, "#ffe070"]);
      post.push([x, y - 1, "#ffe070"]);
      post.push([x, y + 1, "#ffe070"]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const bookRows = [
    "yrhRRRRRRRRRByy",
    "BBBrrrrrrrrrRBy",
    "rRhrRRRRRRRRRRB",
    "rRhrRRBBBRRRRRR",
    "rRhrRBhRhBRRRRR",
    "BBBrRByRhBRRRRR",
    "rRhrRBRyRBRRRRR",
    "rRhrRRBBBRRRRRR",
    "rRhrRRRRRRRRRrr",
    "BBBrRRRRRRRRrRB",
    "rRhrRRRRRRRRRBy",
    "rRrrrrrrrrrrrBb",
    "rRPPPPPPPPPPPpr",
    "rrppppppppppprr"
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) > 0.55 ? -1 : 0;
    const oy = 4 + bob;
    art(4, oy, bookRows);

    // そよ風に揺れる栞紐
    const s1 = Math.round(Math.sin(ph) * 0.9);
    const s2 = Math.round(Math.sin(ph + 0.9) * 1.1);
    px(12, oy + 12, PAL.M); px(13, oy + 12, PAL.m);
    px(12, oy + 13, PAL.M); px(13, oy + 13, PAL.m);
    px(12 + s1, oy + 14, PAL.M); px(13 + s1, oy + 14, PAL.m);
    px(12 + s2, oy + 15, PAL.m); px(14 + s2, oy + 15, PAL.m);

    // 金の角金具・紋章を走る光沢
    const sh = f % 30;
    if (sh >= 3 && sh <= 8) px(17, oy, PAL.y);
    if (sh >= 8 && sh <= 14) px(10, oy + 4, PAL.y);
    if (sh >= 15 && sh <= 20) px(17, oy + 10, PAL.y);

    // きらめき
    if (f >= 10 && f <= 15) star(11, oy + 5, "#fff7b8", f === 12 || f === 13);
    if (f >= 28 && f <= 33) star(18, oy + 1, "#fff7b8", f === 30 || f === 31);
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
return tool_old_book_red_8bit;
},
function(){
const tool_iron_bell_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    b: "#8f4f14", B: "#d9941e", y: "#ffdc54", Y: "#fff7c2",
    d: "#1d2030", D: "#3c435c", s: "#7b88a8",
    m: "#8b9bbf", M: "#e8f2ff",
    r: "#b82230"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function waveDot(x, y, c) {
    // 外周 2..21 に完全収める（最大幅 20px = 83.3%）
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const domeNormal = [
    "....yBBBBb....",
    "..yYYyBBBBbb..",
    ".yYyyBBBBBBbb.",
    ".yYyBBBBBBBBb.",
    "yYyBBBBBBBBBBb",
    "yByBBBBBBBBBBb",
    "bbbbbbbbbbbbbb"
  ];
  const domeHit = [
    "....YYyyyy....",
    "..yYYyyBBBby..",
    ".yYYyBBBBBbyy.",
    ".yYyBBBBBBBby.",
    "yYyBBBBBBBBByb",
    "yByBBBBBBBBByb",
    "bbbbbbbbbbbbbb"
  ];

  function scene(f) {
    const t = (f + 8) % 24;
    const pressed = t >= 2 && t <= 5;
    const ring = t >= 4 && t <= 10;
    const shake = ring ? [1, -1, 1, -1, 0, 1, 0][t - 4] : 0;

    // 押しボタンとステム
    const py = pressed ? 7 : 6;
    px(10 + shake, py, PAL.M);
    px(11 + shake, py, PAL.M);
    px(12 + shake, py, PAL.m);
    px(13 + shake, py, PAL.m);
    px(11 + shake, py + 1, PAL.M);
    px(12 + shake, py + 1, PAL.m);
    if (!pressed) {
      px(11 + shake, 8, PAL.m);
      px(12 + shake, 8, PAL.D);
    }

    // 真鍮のドーム
    art(5 + shake, 9, ring ? domeHit : domeNormal);

    // 赤ラインと黒い台座
    art(4, 16, [
      ".rrrrrrrrrrrrrr.",
      "DDDDDDDDDDDDDDDD",
      "sDDDDDDDDDDDDDDd",
      ".dddddddddddddd."
    ]);

    // 斜め上に広がる黄金の音波弧（くっきり高コントラストの縁付き）
    if (t >= 3 && t <= 17) {
      const cA = t < 10 ? "#d9941e" : "#8f4f14";
      const cB = t < 10 ? "#ffdc54" : "#d9941e";
      waveDot(5, 7, cA); waveDot(4, 8, cB); waveDot(4, 9, cA);
      waveDot(18, 7, cA); waveDot(19, 8, cB); waveDot(19, 9, cA);
    }
    if (t >= 7 && t <= 20) {
      const cC = t < 13 ? "#c97b12" : "#8f4f14";
      const cD = t < 13 ? "#ffdc54" : "#c97b12";
      waveDot(4, 5, cC); waveDot(3, 6, cD); waveDot(3, 7, cC);
      waveDot(19, 5, cC); waveDot(20, 6, cD); waveDot(20, 7, cC);
    }
    // 鳴った瞬間のきらめき（ボタン真上）
    if (t >= 4 && t <= 9) {
      waveDot(11, 3, "#d9941e");
      waveDot(12, 3, "#ffdc54");
      if (t === 5 || t === 6 || t === 7) {
        waveDot(11, 2, "#fff7c2");
        waveDot(10, 4, "#ffdc54");
        waveDot(13, 4, "#ffdc54");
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
return tool_iron_bell_8bit;
},
function(){
const ui_folder_new_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    y: "#b06612", Y: "#f2a91a", l: "#ffd447", h: "#fff29e",
    p: "#b8c7de", P: "#ffffff",
    g: "#19703d", G: "#28a852", e: "#6be87b", W: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function star(x, y, c, big) {
    post.push([x, y, c]);
    if (big) {
      post.push([x - 1, y, "#6be87b"]);
      post.push([x + 1, y, "#6be87b"]);
      post.push([x, y - 1, "#6be87b"]);
      post.push([x, y + 1, "#6be87b"]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const backTab = [
    ".hlllY..........",
    "hYYYYYlYYYYYYYYy",
    "YYYYYYYYYYYYYYY."
  ];
  const flap = [
    "hhhhhhhhhhhhhhh",
    "llllllllllllllY",
    "lllllllllYYYYYY",
    "YYYYYYYYYYYYYYY",
    "YYYYYYYYYYYYYYy",
    "yyyyyyyyyyyyyyy"
  ];
  const plusBadge = [
    "..eeG..",
    ".eGWGg.",
    "eGWWWGg",
    "GGWWWGg",
    "gGGWGGg",
    ".gGGGg.",
    "..ggg.."
  ];
  const plusBadgeBig = [
    "..eeeG..",
    ".eeGWGg.",
    "eGGWWWGg",
    "eGWWWWGg",
    "GGWWWWGg",
    "gGGWWGGg",
    ".gGGGGg.",
    "..gggg.."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const open = Math.sin(ph) > 0.35 ? 1 : 0;
    const t = f % 24;
    const pop = t >= 2 && t <= 7;

    // 後ろの黄色フォルダー本体とタブ
    art(3, 5, backTab);
    for (let y = 7; y <= 17; y++) {
      for (let x = 3; x <= 17; x++) px(x, y, PAL.y);
    }
    // 覗く白い書類
    const py = 7 - open;
    for (let y = py; y <= 12; y++) {
      for (let x = 5; x <= 15; x++) px(x, y, y === py ? PAL.P : PAL.p);
    }
    for (let x = 6; x <= 12; x++) px(x, py + 1, PAL.P);

    // 手前の黄色フラップ
    art(3, 9 + open, [
      "hhhhhhhhhhhhhhh",
      "llllllllllllllY",
      "llllllllllllYYY",
      "lllllllllYYYYYY",
      "YYYYYYYYYYYYYYY",
      "YYYYYYYYYYYYYYY",
      "YYYYYYYYYYYYYYy",
      "yyyyyyyyyyyyyyy"
    ].slice(0, 8 - open));

    // フラップを走る光沢
    const sh = f % 24;
    if (sh >= 10 && sh <= 18) {
      const sx = 4 + (sh - 10) * 1.4;
      for (let j = 0; j < 4; j++) px(sx + j * 0.5, 10 + open + j, PAL.h);
    }

    // 緑のプラス丸バッジ（くっきり暗色フチ付き）
    const bx = pop ? 13 : 14;
    const by = pop ? 11 : 12;
    const badge = pop ? plusBadgeBig : plusBadge;
    // バッジ境界をくっきり抜く
    for (let j = 0; j < badge.length; j++) {
      for (let i = 0; i < badge[j].length; i++) {
        if (badge[j][i] !== ".") {
          px(bx + i, by + j, K);
          if (i > 0 && badge[j][i - 1] === ".") px(bx + i - 1, by + j, K);
          if (j > 0 && badge[j - 1][i] === ".") px(bx + i, by + j - 1, K);
        }
      }
    }
    art(bx, by, badge);

    // きらめき
    if (t >= 3 && t <= 8) star(19, 9, "#ffffff", t === 5 || t === 6);
    if (f >= 28 && f <= 33) star(4, 3, "#fff29e", f === 30 || f === 31);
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
return ui_folder_new_8bit;
},
function(){
const ui_file_pdf_doc_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    p: "#7f93b0", P: "#b8c7de", w: "#ebf2fc", W: "#ffffff",
    b: "#1a4e9e", B: "#2e82de", c: "#6ec4ff", C: "#d4f0ff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function star(x, y, c, big) {
    post.push([x, y, c]);
    if (big) {
      post.push([x - 1, y, "#6ec4ff"]);
      post.push([x + 1, y, "#6ec4ff"]);
      post.push([x, y - 1, "#6ec4ff"]);
      post.push([x, y + 1, "#6ec4ff"]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const sheet = [
    "WWWWWWWWWWWw....",
    "WWWWWWWWWWWwp...",
    "WWWWWWWWWWWwPp..",
    "WWcccccccWWwPPp.",
    "WWBBBBBBBWWwPPPp",
    "WWWWWWWWWWWpPPPp",
    "WWWWWWWWWWWWWWwp",
    "WWppppppppppWWwp",
    "WWWWWWWWWWWWWWwp",
    "WWppppppppWWWWwp",
    "WWWWWWWWWWWWWWwp",
    "WWppppppppppWWwp",
    "WWWWWWWWWWWWWWwp",
    "WWppppppWWBBWWwp",
    "WWWWWWWWWWbbWWwp",
    "wwwwwwwwwwwwwwpp",
    "pppppppppppppppp"
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) > 0.5 ? -1 : 0;
    const oy = 4 + bob;
    art(4, oy, sheet);

    // 折れ目エッジの光沢
    px(15, oy, PAL.W);
    px(16, oy + 1, PAL.W);
    px(17, oy + 2, PAL.W);
    px(18, oy + 3, PAL.W);
    if (f >= 18 && f <= 26) {
      px(16, oy + 2, PAL.C);
      px(17, oy + 3, PAL.W);
    }

    // 見出し帯を流れる白い光沢
    const hs = f % 24;
    if (hs >= 2 && hs <= 10) {
      const hx = 6 + (hs - 2);
      if (hx <= 12) {
        px(hx, oy + 3, PAL.C);
        px(hx, oy + 4, PAL.c);
      }
    }

    // 内容ラインが上から順に青くきらめく
    const rows = [
      { y: 7, len: 10 },
      { y: 9, len: 8 },
      { y: 11, len: 10 },
      { y: 13, len: 6 }
    ];
    for (let r = 0; r < rows.length; r++) {
      const rp = (f - r * 7 + N) % N;
      if (rp < 10) {
        const rx = 6 + Math.floor(rp / 10 * rows[r].len);
        for (let i = 0; i < rows[r].len; i++) {
          px(6 + i, oy + rows[r].y, 6 + i === rx ? PAL.c : PAL.B);
        }
      }
    }

    // 折れ角のきらめき
    if (f >= 20 && f <= 26) star(18, oy + 2, "#ffffff", f === 22 || f === 23);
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
return ui_file_pdf_doc_8bit;
}
]);
