window.pixelBatch("6611-8bit",[
function(){
const quilted_down_mitten_8bit = (() => {
  // もこもこキルトの赤い手袋　12fps・48コマ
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
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    H: "#ff929a", R: "#e84454", M: "#bf2638", d: "#801824",
    W: "#ffffff", c: "#dce6f4", s: "#a4b6d0",
    S: "#3a2a3e"
  };

  function scene(f) {
    const dy = Math.sin((f / N) * Math.PI * 2) > 0.45 ? -1 : 0;

    // 親指を内側に添えて左右がはっきり分かれた赤いキルトミトン一対
    art(3, 5 + dy, [
      "..HHHH.....HHHH...",
      ".HRRRRM...MRRRRH..",
      ".HRRRRM...MRRRRH..",
      ".dMMMMd...dMMMMd..",
      ".HRRRRHH.HHRRRRH..",
      ".HRRRRRMdMRRRRRH..",
      ".dMMMMMd.dMMMMMd..",
      ".HRRRRM...MRRRRH..",
      "..dMMMd...dMMMd...",
      ".WWWWW.....WWWWW..",
      "WccccWW...WWccccW.",
      "cWWWWsc...csWWWWc.",
      ".sssss.....sssss..",
      "..S..SSSSSSS..S..."
    ], pal);

    // 紐の下の丸み
    px(6, 19 + dy, pal.S);
    px(7, 19 + dy, pal.S);
    px(16, 19 + dy, pal.S);
    px(17, 19 + dy, pal.S);

    // 舞い降りる雪の結晶（背景に映える鮮やかなアイスブルー）
    const fall = (seed, sx, startY, span, col) => {
      const yy = startY + ((Math.floor(f / 3) + seed) % span);
      const xx = sx + Math.round(Math.sin((f / N) * Math.PI * 2 + seed) * 0.7);
      dot(xx, yy, col);
      return [xx, yy];
    };
    const [s1x, s1y] = fall(0, 2, 3, 12, "#4ab0f0");
    if (s1y < 14 && (f % 16 < 8)) dot(s1x + 1, s1y, "#98dfff");
    const [s2x, s2y] = fall(5, 21, 4, 13, "#3ea4ea");
    if (s2y < 15 && (f % 16 >= 8)) dot(s2x - 1, s2y, "#98dfff");
    fall(9, 11, 2, 6, "#58bcf8");
    fall(3, 19, 12, 6, "#68c8ff");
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
return quilted_down_mitten_8bit;
},
function(){
const matcha_bamboo_whisk_cup_8bit = (() => {
  // 泡立つ抹茶の黒い茶碗　12fps・48コマ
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
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 2) * 0.7), y - k, k < 2 ? "#a8c2a6" : "#cadec8");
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    B: "#4e5266", C: "#2c2e3e", d: "#1c1e2a", r: "#7a523e",
    g: "#3c8622", G: "#6cc838", L: "#a4ec5c", F: "#e8ffca",
    Y: "#f4ca62", y: "#c28a34", w: "#fff0a8"
  };

  function scene(f) {
    // 右上に飛び出す竹の茶筅の持ち手
    const wobble = Math.sin((f / N) * Math.PI * 2) > 0.5 ? -1 : 0;
    art(15, 5 + wobble, [
      "...wY",
      "..yYw",
      ".yYy.",
      ".yY..",
      "yY..."
    ], pal);

    // どっしりした黒楽茶碗（ひとまわり広く頼もしいシルエット）
    art(3, 9, [
      "..BBBBBBBBBBBB..",
      ".BggggggggggggB.",
      "BgGLLLLLLLLLLGgB",
      "BgGLFFGFFGFFLGgB",
      "BBggLLLLLLLLggBB",
      "CBBCCCCCCCCCCBBC",
      "CCBBCCCCCCCCrrCC",
      ".CCCCCCCCCCrrCC.",
      ".CCdCCCCCCCCdCC.",
      "..CCddddddddCC..",
      "...dddddddddd..."
    ], pal);

    // きめ細かな抹茶の泡がふわりと揺れる
    const sw = Math.floor(f / 6) % 4;
    const foam = [
      [[6, 11], [10, 12], [14, 11]],
      [[7, 11], [11, 12], [13, 12]],
      [[8, 12], [12, 11], [14, 11]],
      [[7, 12], [10, 11], [13, 12]]
    ];
    for (const [fx, fy] of foam[sw]) {
      px(fx, fy, "#ffffff");
    }

    // 細く立ち昇る湯気
    steam(7, 8, 5, f, 0);
    steam(11, 7, 5, f, 2);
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
return matcha_bamboo_whisk_cup_8bit;
},
function(){
const clockwork_tin_duck_8bit = (() => {
  // ねじ巻きブリキの黄色いアヒル　12fps・48コマ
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
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#fff078", Y: "#ffd438", G: "#ea9e20", d: "#c07014",
    O: "#f47824", o: "#c04416",
    E: "#251728", W: "#ffffff",
    B: "#54b4e8",
    S: "#e6f0f8", s: "#90a4bc"
  };

  function scene(f) {
    // よちよちと前進＆弾むサイクル
    const step = Math.floor(f / 6) % 4;
    const dx = step === 1 || step === 2 ? 1 : 0;
    const dy = step % 2 === 1 ? -1 : 0;

    // くるくる回る銀のねじ巻き鍵（ループ状の持ち手がわかりやすい形）
    const spin = Math.floor(f / 3) % 4;
    if (spin === 0) {
      px(3 + dx, 10 + dy, pal.S);
      px(4 + dx, 10 + dy, pal.S);
      px(3 + dx, 11 + dy, pal.s);
      px(5 + dx, 11 + dy, pal.s);
      px(3 + dx, 12 + dy, pal.S);
      px(4 + dx, 12 + dy, pal.S);
    } else if (spin === 1) {
      px(3 + dx, 11 + dy, pal.S);
      px(4 + dx, 11 + dy, pal.s);
      px(5 + dx, 11 + dy, pal.S);
    } else if (spin === 2) {
      px(4 + dx, 9 + dy, pal.S);
      px(3 + dx, 10 + dy, pal.s);
      px(4 + dx, 10 + dy, pal.S);
      px(5 + dx, 11 + dy, pal.s);
      px(4 + dx, 12 + dy, pal.S);
      px(3 + dx, 12 + dy, pal.s);
      px(4 + dx, 13 + dy, pal.S);
    } else {
      px(3 + dx, 10 + dy, pal.s);
      px(4 + dx, 10 + dy, pal.S);
      px(4 + dx, 11 + dy, pal.S);
      px(5 + dx, 11 + dy, pal.s);
      px(4 + dx, 12 + dy, pal.s);
      px(3 + dx, 12 + dy, pal.S);
    }

    // 黄色いブリキのアヒル本体（右向き・ぽってり丸い体）
    art(6 + dx, 5 + dy, [
      "......LLLLL..",
      ".....LYYYEW..",
      ".....LYYYYYO.",
      ".....LYYYYYOO",
      "LL...GGYYYYY.",
      "LYL.LYYYYYYY.",
      "LYYYLYBBBYGG.",
      ".YYYYBBLLBGG.",
      ".GGYYBBBBGG..",
      "..GGGGGGGG...",
      "...dddddd...."
    ], pal);

    // 目の輝き
    px(15 + dx, 6 + dy, pal.E);
    px(16 + dx, 6 + dy, pal.W);

    // 交互に踏み出すオレンジの水かき足
    if (step === 0 || step === 1) {
      px(9 + dx, 16, pal.o);
      px(9 + dx, 17, pal.O);
      px(10 + dx, 17, pal.O);
      px(11 + dx, 17, pal.O);
      px(13 + dx, 16, pal.O);
      px(13 + dx, 17, pal.o);
      px(14 + dx, 17, pal.o);
    } else {
      px(9 + dx, 16, pal.O);
      px(9 + dx, 17, pal.o);
      px(10 + dx, 17, pal.o);
      px(13 + dx, 16, pal.o);
      px(13 + dx, 17, pal.O);
      px(14 + dx, 17, pal.O);
      px(15 + dx, 17, pal.O);
    }

    // 元気なキラキラ演出（毎フレーム近く変化させる）
    const sp = Math.floor(f / 4) % 3;
    if (sp === 0) dot(3 + dx, 8 + dy, "#ffd848");
    else if (sp === 1) dot(20, 12, "#f4bc30");
    else dot(18 + dx, 4 + dy, "#ffea78");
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
return clockwork_tin_duck_8bit;
},
function(){
const stained_glass_suncatcher_8bit = (() => {
  // ステンドグラスの青い小鳥飾り　12fps・48コマ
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
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    S: "#e0eaf4", s: "#8aa0b4",
    L: "#20283c",
    W: "#d8f8ff", C: "#68dcff", T: "#48e0c4", B: "#2890e8", D: "#1c50a8",
    E: "#ffd858", K: "#3c3244",
    P: "#e4a4ff", p: "#9858dc"
  };

  function scene(f) {
    const t = f / N;
    const sway = Math.round(Math.sin(t * Math.PI * 2));

    // 上の吊り輪と紐（細い post 線で軽やかに）
    dot(11, 3, pal.s);
    dot(12, 3, pal.S);
    dot(11, 4, pal.s);
    dot(11 + Math.round(sway * 0.5), 5, pal.L);

    // 青い小鳥のステンドグラス（くっきり羽・丸い頭・尾羽・雫ペンダント）
    art(4 + sway, 6, [
      "...CCLB.........",
      "..WCCLBB...TTT..",
      ".WWCLBBBL.CBBCL.",
      "..LLBBBLBBBLEK..",
      "..LTCBLDDBBBBK..",
      ".TLCCLBDDDBBL...",
      "TCCLDDBDDLL.....",
      ".LLDDLLLL.......",
      "......L.........",
      "......Pp........",
      ".....PWp........",
      "......pp........"
    ], pal);

    // ガラス片の透過キラめき
    const gl = Math.floor(f / 4) % 5;
    const glints = [
      [7, 8], [10, 9], [12, 9], [6, 11], [10, 16]
    ];
    const [gx, gy] = glints[gl];
    px(gx + sway, gy, "#ffffff");

    // 揺れるたびに七色の光粒が周囲へ散らばる（鮮やかな虹色）
    const colors = ["#ff68a8", "#ffc830", "#38d4ff", "#56e078", "#a870ff"];
    for (let i = 0; i < 4; i++) {
      const ang = t * Math.PI * 2 + i * 1.57;
      const rad = 6 + ((f + i * 9) % 4);
      const sx = 12 + Math.round(Math.cos(ang) * rad * 0.85);
      const sy = 11 + Math.round(Math.sin(ang) * rad * 0.78);
      if ((f + i * 6) % 12 < 8) {
        dot(sx, sy, colors[(i + Math.floor(f / 6)) % colors.length]);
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
return stained_glass_suncatcher_8bit;
},
function(){
const wooden_bocce_ball_set_8bit = (() => {
  // 芝生に転がる木製ボッチャ球　12fps・48コマ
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
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#8ae858", G: "#4cb03c", d: "#2c742a", s: "#244820",
    R: "#e64444", r: "#a82428", h: "#ff8c78",
    B: "#3a7ee0", b: "#1e4a98", c: "#78c0ff",
    Y: "#f4c848", y: "#c08824",
    W: "#ffffff", w: "#c8d6e4"
  };

  function scene(f) {
    // 緑の芝生ベース（手前の影・奥の明るいハイライトで奥行き表現）
    art(3, 12, [
      "...LLLLLLLLLLLL...",
      ".LLGGGGGGGGGGGGLL.",
      "LGGGGGGGGGGGGGGGGL",
      "GGGLGGGGGGGGGLGGGG",
      "dGGGGGGGGGGGGGGGGd",
      ".ddGGGGGGGGGGGGdd.",
      "..ddssssssssssdd..",
      "....ssssssssss...."
    ], pal);

    // 芝生の小さな草の芽
    px(4, 11, pal.L);
    px(19, 11, pal.L);

    // 右奥の青い縞木球（固定）
    art(14, 9, [
      ".cBY.",
      "cBBYB",
      "BBByB",
      "bBbyb",
      ".bbb."
    ], pal);

    // 中央手前の小さな白い的球（ジャック）
    px(11, 13, pal.W);
    px(12, 13, pal.W);
    px(11, 14, pal.W);
    px(12, 14, pal.w);

    // 左側の赤い縞木球（転がって的球の隣でぴたりと止まる！）
    let rx = 4;
    let roll = 0;
    if (f < 16) {
      const u = f / 16;
      const eased = 1 - Math.pow(1 - u, 2);
      rx = Math.round(4 + eased * 2);
      roll = Math.floor(f / 3) % 3;
    } else if (f < 32) {
      rx = 6;
      roll = 0;
    } else {
      const u = (f - 32) / 16;
      rx = Math.round(6 - u * 2);
      roll = (3 - (Math.floor((f - 32) / 3) % 3)) % 3;
    }

    const redFrames = [
      [".hRY.", "hRRYR", "RRRyR", "rRryr", ".rrr."],
      [".YRh.", "YRrRh", "yRRRr", "yrrRr", ".rrr."],
      [".hYR.", "hRyRR", "RRyRr", "rRyrR", ".rrr."]
    ];
    art(rx, 10, redFrames[roll], pal);

    // ぴたりと止まった瞬間の金のきらめき
    if (f >= 16 && f < 26) {
      dot(10, 9, "#f4bc28");
      dot(11, 8, "#ffe868");
    } else if (f < 12) {
      dot(Math.max(2, rx - 1), 14, "#d8f8b0");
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
return wooden_bocce_ball_set_8bit;
},
function(){
const wooden_kalimba_thumb_8bit = (() => {
  // 親指で弾く木製カリンバ　12fps・48コマ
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

  const bodyPal = {
    D: "#582515", M: "#8c4120", L: "#b86332", H: "#d98649",
    G: "#e6b447", g: "#99651f", o: "#2a1618", r: "#5e2b17"
  };

  const tineX = [7, 9, 11, 13, 15, 17];
  const tineLen = [5, 7, 9, 8, 6, 5];
  const hitOrder = [2, 4, 1, 3, 0, 5];

  function scene(f) {
    art(5, 5, [
      ".HLLLLLLLLLLH.",
      "HMMMMMMMMMMMMH",
      "LGGGGGGGGGGGGM",
      "LMggggggggggMM",
      "LMMMMMMMMMMMMM",
      "LMMMMMMMMMMMMM",
      "LMMMrrorrrMMMM",
      "LMMorooooMroMM",
      "LMMoooooooMMDM",
      "LMMoooooooMMDM",
      "LMMMoooroMMMDD",
      "LMMMMMMMMMMMDD",
      "LMMMMMMMMMMMDD",
      ".DMMMMMMMMMDD.",
      "..DDDDDDDDDD.."
    ], bodyPal);

    // 共鳴穴の明るい内縁（鍵盤下端と重ならない位置）
    px(10, 15, "#c98838"); px(11, 15, "#c98838"); px(12, 15, "#c98838"); px(13, 15, "#c98838");
    px(6, 17, "#d98649"); px(7, 17, "#d98649");
    // 金属ブリッジの固定バーを際立たせる
    for (let x = 6; x <= 17; x++) px(x, 6, "#f0c85b");

    // 鍵盤の交互振動
    const slot = Math.floor(f / 8) % 6;
    const sub = f % 8;
    const activeIdx = hitOrder[slot];

    for (let i = 0; i < tineX.length; i++) {
      const tx = tineX[i];
      const len = tineLen[i];
      const isActive = (i === activeIdx);
      const vib = isActive ? (sub < 2 ? 1 : sub === 2 ? -1 : sub === 3 ? 1 : 0) : 0;
      const tipShift = isActive && sub < 4 ? (sub % 2 === 0 ? 1 : 0) : 0;

      // 鍵盤の影（隣の銀とクッキリ分離）
      for (let j = 0; j < len; j++) px(tx + 1, 7 + j, "#381810");
      // 鍵盤本体
      for (let j = 0; j < len + tipShift; j++) {
        let c = (j % 2 === 0) ? "#e2ebf5" : "#9db0c7";
        if (j === 0) c = "#ffffff";
        if (isActive && sub < 5) c = (j >= len - 2) ? "#fff6b0" : "#ffffff";
        px(tx, 6 + j + (j >= len - 1 ? vib : 0), c);
      }
      // 先端のハイライト丸み
      px(tx, 6 + len + tipShift - 1 + vib, isActive && sub < 4 ? "#ffe566" : "#f5f9ff");
    }

    // 弾かれる金色の音粒
    const rise = sub;
    const nx = tineX[activeIdx];
    const ny = 4 - Math.floor(rise * 0.45);
    if (sub < 6) {
      const nc = sub < 2 ? "#fff8b8" : sub < 4 ? "#ffd94a" : "#ffaa33";
      dot(nx, Math.max(2, ny), nc);
      if (sub >= 1 && sub <= 4) {
        dot(Math.max(2, nx - 1 + (sub % 2)), Math.max(2, ny + 1), "#ffe680");
      }
    }
    // もう一つの余韻キラめき
    const prevIdx = hitOrder[(slot + 5) % 6];
    const pnx = tineX[prevIdx];
    const pny = 2 + (sub % 2);
    if (sub < 4) {
      dot(pnx, pny, sub < 2 ? "#ffbe44" : "#f5d78c");
    }
    // 胴体中央で弾ける輝き
    if (sub < 3) {
      dot(tineX[activeIdx], 7 + tineLen[activeIdx], "#fff8c2");
    }
    // 下枠の優しい反射光
    const gl = (f >> 2) % 10;
    px(7 + gl, 18, "#e39c5d");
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
return wooden_kalimba_thumb_8bit;
},
function(){
const iridescent_abalone_shell_8bit = (() => {
  // 虹色に輝くアワビの貝殻素材　12fps・48コマ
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

  const shape = [
    "...RRRRRRRR.......",
    "..RNNNNNNNNNR.....",
    ".RNNIIIIIIIIINR...",
    "RNNIIIIIIIIIIINR..",
    "RNIIIIIIIIIIIIINR.",
    "RNIIIIIIIIIIIIINR.",
    "RNIIIIIIIIIIIIINR.",
    ".RIIIIIIIIIIIIIIR.",
    ".RNIIIIIIIIIIIIIR.",
    "..RIIIIIIIIIIIIRR.",
    "...RRIIIIIIIIIDDR.",
    "....RRIIIIIIDDDDR.",
    "......RRRRDDDDDR..",
    ".........RRRRRR..."
  ];

  // 真珠層の滑らかな虹色パレット（青緑〜桃紫の艶）
  const bands = [
    "#1c69db", "#1eb8eb", "#2ce8c8", "#7af5c2",
    "#e3fff2", "#ff8ae6", "#a84cf0", "#4d46c7"
  ];

  function scene(f) {
    const phase = f / N;
    const wave = phase * bands.length;

    for (let j = 0; j < shape.length; j++) {
      const row = shape[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = 3 + i;
        const y = 5 + j;
        if (ch === "R") {
          px(x, y, (j < 5 || i < 4) ? "#857b99" : "#4a435c");
        } else if (ch === "N") {
          px(x, y, (i % 3 === 0) ? "#c2cce3" : "#645f7a");
        } else if (ch === "D") {
          px(x, y, (i + j) % 2 === 0 ? "#63537a" : "#3a324d");
        } else if (ch === "I") {
          // 曲線に沿って滑らかに流れる真珠光沢
          const cx = i - 9;
          const cy = j - 6;
          const curve = (i * 0.65 + j * 0.45) + Math.sin(cy * 0.65 + phase * Math.PI * 2) * 1.1;
          const idx = ((Math.floor(curve + wave) % bands.length) + bands.length) % bands.length;
          let c = bands[idx];
          // 内側の光沢スポット
          const dist = Math.abs(curve - 7.5 + Math.sin(phase * Math.PI * 2) * 1.2);
          if (dist < 0.85 && cx > -6 && cx < 5) c = "#f5feff";
          px(x, y, c);
        }
      }
    }

    // アワビの呼吸孔
    px(5, 8, "#2a2033"); px(7, 7, "#2a2033"); px(10, 7, "#2a2033");
    // 縁を走る艶ハイライト
    const gl = Math.floor(phase * 14);
    if (gl < 8) {
      px(7 + gl, 6, "#ffffff");
      px(6 + gl, 7, "#d9f7ff");
    }
    // 貝殻うずまき部の艶
    px(16, 15, "#a38abf");
    px(15, 16, "#78628f");
    // きらめき星
    const tw = f % 24;
    if (tw < 6) {
      const sx = tw < 3 ? 10 : 14;
      const sy = tw < 3 ? 10 : 12;
      px(sx, sy, "#ffffff");
      if (tw % 3 === 1) {
        px(sx - 1, sy, "#bafaff");
        px(sx + 1, sy, "#bafaff");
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
return iridescent_abalone_shell_8bit;
},
function(){
const cedar_bath_stool_8bit = (() => {
  // ひのき香る木製風呂椅子　12fps・48コマ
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
    H: "#fae6b4", T: "#ebd094", t: "#d4ad6e",
    M: "#c28e4e", m: "#a36f38", S: "#805128",
    o: "#3d2219", W: "#eefaff", w: "#99dfff"
  };

  function steamWisp(bx, by, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cyc = (k - Math.floor(f / 3) + seed * 5 + 48) % 8;
      if (cyc >= 5) continue;
      const dx = Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2.1) * 0.9);
      dot(bx + dx, Math.max(2, by - k), cyc < 2 ? "#f7fbff" : "#bad6ee");
    }
  }

  function scene(f) {
    art(4, 9, [
      ".TTTTTTTTTTTTTT.",
      ".THHHHTooooTTTTS",
      "THHHHHTooooTTSTS",
      "tMMMMMMMMMMMMdSS",
      "tMMMMmmmmMMMMdSS",
      "tMMMmmmmmmMMMdS.",
      "tMMmSSSSSSmMMdS.",
      "tMMm......mMMdS.",
      "tMMm......mMMdS.",
      "tMMm......mMMdS.",
      "tmmS......mMMdS.",
      ".SS........SS.S."
    ], { ...pal, d: "#59351c" });

    // 木目のやさしいライン
    px(6, 13, "#d6ab6e"); px(7, 13, "#d6ab6e"); px(13, 13, "#a36f38");
    px(5, 16, "#8c5b2e"); px(15, 16, "#663c1c");
    // 縁のきらめく水滴
    const d1 = f % 24;
    const d2 = (f + 12) % 24;
    px(5, 11, d1 < 8 ? "#ffffff" : "#8ae0ff");
    px(14, 11, d2 < 8 ? "#ffffff" : "#8ae0ff");
    // 垂れ落ちる水滴
    if (d1 < 12) {
      const dy = 12 + Math.floor(d1 / 3);
      if (dy <= 19) px(5, dy, d1 % 2 === 0 ? "#c8f2ff" : "#6ed4ff");
    }
    if (d2 >= 4 && d2 < 16) {
      const dy = 12 + Math.floor((d2 - 4) / 3);
      if (dy <= 18) px(14, dy, "#b0ecff");
    }
    // 立ち昇る柔らかな湯気
    steamWisp(7, 8, 6, f, 0);
    steamWisp(11, 7, 5, f, 1);
    steamWisp(16, 8, 6, f, 2);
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
return cedar_bath_stool_8bit;
},
function(){
const golden_petal_spiral_8bit = (() => {
  // 舞い散る黄金花びらの渦　12fps・48コマ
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

  function drawPetal(cx, cy, kind, flip) {
    const x = Math.max(4, Math.min(19, Math.round(cx)));
    const y = Math.max(4, Math.min(19, Math.round(cy)));
    const cMain = kind === 0 ? "#ffd94a" : "#ff8fbb";
    const cHi = kind === 0 ? "#fff6bd" : "#ffe0ee";
    const cSh = kind === 0 ? "#d98c21" : "#cc4f83";
    // ふっくら2x2〜3x2の独立した花びら（くっついて棒状にならないように）
    px(x, y, cHi);
    px(x + (flip ? -1 : 1), y, cMain);
    px(x, y + 1, cSh);
  }

  function scene(f) {
    const t = f / N;
    // 渦をなぞる淡い黄金と桃色の風のリボン（アウトラインなし・渦が一目で分かる濃さ）
    for (let i = 0; i < 40; i++) {
      const p = i / 39;
      const ang = p * Math.PI * 2.5 - t * Math.PI * 2;
      const rad = 2.5 + Math.sin(p * Math.PI) * 5.6;
      const sx = Math.round(11.5 + Math.cos(ang) * rad);
      const sy = Math.round(19.5 - p * 15.5);
      const back = Math.sin(ang) < 0;
      dot(sx, sy, back ? "#e8bd61" : (i % 3 === 0 ? "#ffb8d4" : "#fff099"));
    }

    // 5枚の独立した花びらを螺旋上にバランスよく離して配置
    const petals = [];
    for (let k = 0; k < 5; k++) {
      const p = k / 4;
      const ang = p * Math.PI * 2.6 + t * Math.PI * 2 + 0.4;
      const rad = 3.8 + Math.sin(p * Math.PI) * 4.2;
      const cx = 11.5 + Math.cos(ang) * rad;
      const cy = 19 - p * 14.5;
      petals.push({ cx, cy, kind: k % 2, flip: Math.cos(ang) > 0, depth: Math.sin(ang) });
    }
    petals.sort((a, b) => a.depth - b.depth);
    for (const pt of petals) {
      drawPetal(pt.cx, pt.cy, pt.kind, pt.flip);
    }

    // 上昇する光の粒子
    for (let i = 0; i < 6; i++) {
      const ph = ((f + i * 8) % 48) / 48;
      const ang = ph * Math.PI * 4 + i * 1.1;
      const rad = 3.2 + Math.sin(ph * Math.PI) * 4.8;
      const sx = Math.round(11.5 + Math.cos(ang) * rad);
      const sy = Math.round(20 - ph * 17);
      if (sx >= 2 && sx <= 21 && sy >= 2 && sy <= 21) {
        dot(sx, sy, i % 2 === 0 ? "#ffffff" : "#ffdf6b");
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
return golden_petal_spiral_8bit;
},
function(){
const health_bar_gem_frame_8bit = (() => {
  // 宝石付き体力ゲージ枠　12fps・48コマ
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

  const barPal = {
    Y: "#ffe875", G: "#e6a82e", g: "#995c1a",
    d: "#2d2638", s: "#463d54"
  };
  const heartPal = {
    Y: "#ffe875", G: "#e6a82e", g: "#995c1a",
    H: "#ff99a8", R: "#e62841", r: "#99122b"
  };

  function scene(f) {
    // 金細工の横長ゲージ枠
    art(8, 8, [
      "YYYYYYYYYYYYg",
      "GddddddddddGY",
      "GddddsdddddgG",
      "GddddddddddgG",
      "GddddddddddgG",
      "gGGGGGGGGGGg.",
      ".gggggggggg.."
    ], barPal);

    // 滑らかに満ちる緑の体力バー
    const phase = f / N;
    const fillRatio = 0.25 + 0.75 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
    const fillW = Math.max(2, Math.min(10, Math.round(fillRatio * 10)));
    const sweep = f % 24;

    for (let x = 0; x < 10; x++) {
      if (x < fillW) {
        const isGlint = (x + (sweep >> 1)) % 7 === 0;
        px(9 + x, 9, isGlint ? "#d4ffcf" : "#80f58f");
        px(9 + x, 10, isGlint ? "#b5ffba" : "#35db61");
        px(9 + x, 11, "#22b34c");
        px(9 + x, 12, "#19803b");
      } else {
        px(9 + x, 9, "#362e42");
        px(9 + x, 10, "#292233");
        px(9 + x, 11, "#292233");
        px(9 + x, 12, "#1f1926");
      }
    }
    // 右端の金装飾キャップ
    px(19, 10, "#ffe875");
    px(19, 11, "#e6a82e");
    px(20, 10, "#ffe875");
    px(20, 11, "#995c1a");

    // 左端の赤いハート宝石（丸くふっくら）
    art(3, 6, [
      ".YY.YY.",
      "YHHYRRG",
      "YHRRRRG",
      "YRRRRRG",
      "GRRRRRg",
      ".GRRRg.",
      "..GRg..",
      "...g..."
    ], heartPal);

    // ハート宝石のきらめき
    const sparkle = (f + 4) % 24;
    if (sparkle < 7) {
      px(5, 8, "#ffffff");
      if (sparkle >= 2 && sparkle <= 4) {
        px(4, 8, "#ffdbe2");
        px(6, 8, "#ffdbe2");
        px(5, 9, "#ffffff");
      }
    }
    // 枠の流れるハイライト
    const bx = 9 + (f % 12);
    if (bx <= 18) px(bx, 8, "#fff8cf");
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
return health_bar_gem_frame_8bit;
}
]);
