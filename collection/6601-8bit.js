window.pixelBatch("6601-8bit",[
function(){
const winking_freckle_face_8bit = (() => {
  // そばかすのウインク顔　12fps・48コマ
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
    h: "#5c301c", H: "#8c5230", L: "#be7a4c",
    s: "#dc9b74", S: "#f9c9a2", l: "#ffe4c8",
    E: "#251728", W: "#ffffff", e: "#704234",
    F: "#8a4b28",
    c: "#f47e8e", C: "#ff9ca8",
    M: "#7c2032", T: "#f6788e"
  };

  function scene(f) {
    const t = f / N;
    const wave = Math.sin(t * Math.PI * 2);
    const dy = wave > 0.35 ? -1 : 0;
    const blush = wave > 0 ? "C" : "c";
    const bigSpark = (f % 24) < 12;

    art(3, 5 + dy, [
      ".....hhhhHHHHhh...",
      "...hhHHHHHHHHHHhh.",
      "..hHHLLLLHHLLHHHh.",
      "..hHHHhHsHHsHHsHh.",
      ".hhHHsllSSSSllSHh.",
      "sSHSSlWEESSSSESSHs",
      "sSHSSEWEESSSSEESHS",
      "sSHSSSeEeSSSSSSSHS",
      ".SHSSccFSSSSFccSS.",
      ".sHSScSSSMMMMSscS.",
      "..sSSSSSMTTTMMSSs.",
      "..ssSSSSsMMMMSss..",
      "...ssSSSSSSSSss...",
      ".....ssssssss....."
    ], { ...pal, c: pal[blush] });

    // ウィンク目の表情リズム（はっきりした山形の笑顔ウィンク）
    const winkUp = Math.sin(t * Math.PI * 4) > 0.35;
    if (winkUp) {
      px(13, 10 + dy, pal.S);
      px(14, 10 + dy, pal.E);
      px(15, 10 + dy, pal.E);
      px(16, 10 + dy, pal.S);
      px(13, 11 + dy, pal.E);
      px(14, 11 + dy, pal.S);
      px(15, 11 + dy, pal.S);
      px(16, 11 + dy, pal.E);
    } else {
      px(13, 10 + dy, pal.E);
      px(14, 11 + dy, pal.E);
      px(15, 11 + dy, pal.E);
      px(16, 10 + dy, pal.E);
      px(14, 10 + dy, pal.S);
      px(15, 10 + dy, pal.S);
    }
    // 眉をやわらかく整える
    px(16, 9 + dy, pal.S);
    px(17, 10 + dy, pal.S);

    // ほっぺの赤みとそばかすをくっきり
    if (wave > 0.1) {
      px(5, 13 + dy, pal.C);
      px(18, 13 + dy, pal.C);
    }
    px(7, 13 + dy, pal.F);
    px(6, 14 + dy, pal.F);
    px(8, 14 + dy, pal.F);
    px(15, 14 + dy, pal.F);
    px(17, 14 + dy, pal.F);
    px(16, 12 + dy, pal.S);

    // 左目を丸くぱっちり輝かせる
    px(8, 10 + dy, pal.W);
    px(9, 10 + dy, pal.E);
    px(8, 11 + dy, pal.E);
    px(9, 11 + dy, f % 16 < 8 ? pal.E : "#885046");
    px(8, 12 + dy, pal.e);
    px(9, 12 + dy, pal.e);
    px(10, 12 + dy, pal.S);

    // 左上のゴールド星キラめき
    const sx = 4 + (wave > 0.2 ? 1 : 0);
    const sy = 4;
    if (bigSpark) {
      dot(sx, sy, "#fff490");
      dot(sx - 1, sy, "#e6a428");
      dot(sx + 1, sy, "#e6a428");
      dot(sx, sy - 1, "#e6a428");
      dot(sx, sy + 1, "#e6a428");
    } else {
      dot(sx, sy, "#f4bc38");
      dot(sx + 1, sy - 1, "#ffd868");
    }
    if ((f + 12) % 24 < 10) {
      dot(20, 17 + dy, "#f2b830");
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
return winking_freckle_face_8bit;
},
function(){
const ear_thermometer_gun_8bit = (() => {
  // ピッと測る赤外線耳体温計　12fps・48コマ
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
    W: "#f4f8fc", s: "#c4d6e8", d: "#88a0bc",
    G: "#84f0ae", g: "#42be78", D: "#1c5a3e",
    B: "#3088d8", b: "#72ccfa", n: "#1c5090",
    R: "#e84854", r: "#b02634",
    P: "#4888e0"
  };

  function scene(f) {
    const phase = (f % 24) / 24;
    const dy = Math.sin((f / N) * Math.PI * 2) > 0.5 ? -1 : 0;

    // 細長い持ち手と右に伸びる耳式プローブ先端（銃型シルエット）
    art(3, 6 + dy, [
      "..WWWWWWWW......",
      ".WWggggggWW.....",
      "WWgGGGGGGgWWW...",
      "WgGDGDGGDgWWBBb.",
      "WgGGDGGDGgWWBnb.",
      "WWggggggggWWnn..",
      ".WWsRRRRsWWs....",
      ".WsWrRRrsWs.....",
      "..WsPPPPss......",
      "..WsPPPPss......",
      "..WssPPss.......",
      "...Wsdds........",
      "...dddd........."
    ], pal);

    // 液晶の光る測定ドット演出
    const bar = Math.floor(f / 4) % 4;
    for (let i = 0; i < 4; i++) {
      const col = i <= bar ? "#1c5a3e" : "#62dc94";
      px(6 + i, 10 + dy, col);
      px(10, 10 + dy, i === bar ? "#e8fff0" : "#42be78");
    }
    if (f % 12 < 6) px(10, 8 + dy, "#e8fff0");

    // 計測完了の赤いランプ点滅
    if (phase > 0.3 && phase < 0.7) {
      px(7, 12 + dy, "#ff8890");
      px(8, 12 + dy, "#ff8890");
    }

    // 先端から広がる青い電波輪（背景に映える鮮やかなブルー＆シアン）
    const w1 = Math.floor(phase * 3);
    const waveCols = ["#2482dc", "#4cc0f8", "#1c62b8"];
    for (const step of [w1, (w1 + 1) % 3]) {
      const wx = 19 + step;
      if (wx > 21) continue;
      const c = waveCols[step];
      dot(wx, 10 + dy, c);
      dot(wx, 9 + dy, c);
      dot(wx, 11 + dy, c);
      if (step >= 1) {
        dot(wx - 1, 8 + dy, c);
        dot(wx - 1, 12 + dy, c);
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
return ear_thermometer_gun_8bit;
},
function(){
const retro_pop_toaster_8bit = (() => {
  // 焼きたて食パンのポップトースター　12fps・48コマ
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
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 5 >= 3) continue;
      dot(x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 2) * 0.7), y - k, k === 0 ? "#b8c8d8" : "#dce6f0");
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
    L: "#d8faf0", M: "#98e0c8", m: "#5ca894", d: "#366c62",
    k: "#283842",
    S: "#dce6f0", s: "#8aa0b4",
    R: "#e84a54", r: "#b02634",
    C: "#b46026", T: "#f2c45e", t: "#ffe896", w: "#fff8d4"
  };

  function scene(f) {
    // 初期フレームでも二枚の食パンがポンッと高く飛び出した姿にする
    let pop = 2;
    if (f < 10) pop = 2;
    else if (f < 18) pop = 2 - Math.round(((f - 10) / 8) * 2);
    else if (f < 26) pop = 0;
    else if (f < 32) pop = Math.round(((f - 26) / 6) * 3);
    else pop = 3 - (f >= 38 ? 1 : 0);

    // 後ろの食パンと前の食パン（少しずらして2枚くっきり）
    const by = 7 - pop;
    art(11, by, [
      ".CCCCC.",
      "CTtttTC",
      "CTTTTTC",
      "CTTTTTC",
      "CTTTTTC"
    ], pal);
    const fy = 8 - pop;
    art(5, fy, [
      ".CCCCC.",
      "CwwwwwC",
      "CTtttTC",
      "CTTTTTC",
      "CTTTTTC"
    ], pal);

    // トースター本体（丸みのあるミント色）
    art(3, 11, [
      "..LLLLLLLLLLLLLL..",
      ".LMMMMMMMMMMMMMML.",
      "LMMkkkkkkkkkkkkMML",
      "LMSSMMMMMMMMMMMMmL",
      "LSsSMMMRrmmMMMMMmL",
      "LMssMMMRRMMMMMMMmL",
      "LmmmmmmmmmmmmmmmmL",
      ".sdddddddddddddds.",
      ".dd............dd."
    ], pal);

    // ダイヤルと赤いボタンをくっきり
    px(10, 15, pal.R);
    px(11, 15, pal.R);
    px(10, 16, pal.r);
    px(11, 16, pal.r);

    // 右側レバー（パンと一緒に上下）
    const ly = 15 - Math.min(2, pop);
    px(19, ly, pal.s);
    px(20, ly, pal.S);
    px(19, ly + 1, pal.d);

    // 焼き上がりランプの点滅
    if (pop >= 2 && f % 8 < 4) {
      px(10, 15, "#ff9aa2");
    }

    // ほわっと昇る湯気
    if (pop >= 1) {
      steam(8, fy - 1, 3, f, 0);
      steam(14, by - 1, 3, f, 2);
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
return retro_pop_toaster_8bit;
},
function(){
const bamboo_water_pistol_8bit = (() => {
  // 竹筒の水鉄砲遊び　12fps・48コマ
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

  function scene(f) {
    const push = Math.sin((f / N) * Math.PI * 4) > 0.3 ? 1 : 0;

    // 押し棒の柄（左下）
    const hx = 3 + push;
    const hy = 18 - push;
    px(hx, hy, "#e8cc84");
    px(hx + 1, hy, "#c29c4c");
    px(hx, hy + 1, "#c29c4c");
    px(hx + 1, hy + 1, "#946c2e");
    px(hx + 2, hy - 1, "#d4b060");
    px(hx + 2, hy, "#a07834");

    // 青竹の筒（左下→右上への斜めシルエット・節をくっきり）
    const body = [
      [5, 16], [6, 15], [7, 14], [8, 13],
      [9, 12], [10, 11], [11, 10], [12, 9]
    ];
    for (let i = 0; i < body.length; i++) {
      const [x, y] = body[i];
      const isNode = i === 1 || i === 4 || i === 7;
      px(x, y - 1, isNode ? "#c8f078" : "#a4dc5c");
      px(x, y, isNode ? "#4c8828" : "#6ab838");
      px(x + 1, y, isNode ? "#386820" : "#529a2a");
      px(x + 1, y + 1, isNode ? "#284c18" : "#3a7420");
      if (i < 7) px(x + 2, y + 1, "#3a7420");
    }
    // 筒先の切り口
    px(13, 8, "#ecd086");
    px(13, 9, "#c49e52");
    px(14, 9, "#9a7230");

    // 常に勢いよくアーチを描く水柱（光沢が先端へ流れる）
    const stream = [
      [14, 7], [15, 6], [16, 5], [17, 5],
      [18, 6], [19, 7], [19, 8], [20, 10], [20, 12]
    ];
    const phase = Math.floor(f / 2);
    for (let i = 0; i < stream.length; i++) {
      const [sx, sy] = stream[i];
      const wave = (i - phase + 48) % 3;
      const c = wave === 0 ? "#8ce8ff" : (wave === 1 ? "#2c9ef2" : "#1c74d0");
      if (i < 7) {
        px(sx, sy, c);
        if (i >= 1 && i <= 5) {
          dot(sx, sy + 1, "#1c74d0");
        }
      } else if (wave !== 2) {
        dot(sx, sy, c);
      }
    }

    // はじける水しぶき粒
    const sp = Math.floor(f / 3) % 4;
    dot(18 + (sp % 2), 13 + (sp % 3), "#2c9ef2");
    dot(21 - (sp % 2), 10 + sp, "#4ec8ff");
    if (f % 6 < 3) dot(16, 8, "#7ce2ff");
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
return bamboo_water_pistol_8bit;
},
function(){
const rattan_peacock_chair_8bit = (() => {
  // 孔雀背もたれのラタン編み椅子　12fps・48コマ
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
    L: "#f4c472", M: "#cc863c", d: "#8c5024", D: "#422010",
    W: "#fffcf4", c: "#d8e0ec", s: "#a4b6cc"
  };

  function scene(f) {
    const t = f / N;
    const bounce = Math.sin(t * Math.PI * 4) > 0.55 ? -1 : 0;

    // 扇状のラタン背もたれ（孔雀の羽の透かし編み＆くるり肘かけ）
    art(3, 3, [
      "......LLLLLL......",
      "....LLMDMDMMLL....",
      "...LMDLMdMLDMML...",
      "..LMDMdMLMLdMDML..",
      "..LDMdMDDDDMdMDL..",
      ".LMdLMDM..MDMLdML.",
      ".LDMdMDDDDDDMdMDL.",
      "LMLdMdMMMMMMdMdLML",
      "LdMdMMMMMMMMMMdMdL",
      "LMdM..........MdML",
      ".dMM..........MMd.",
      "..dMMMMMMMMMMMMd..",
      "...dMddddddddMd...",
      "...dMdMdMLdMdMd...",
      "...dMdMLMMdMdMd...",
      "...dMdMdMLdMdMd...",
      "..dMMMMMMMMMMMMd..",
      "..dddddddddddddd.."
    ], pal);

    // 座面の白いクッション（ふわりと弾む）
    art(7, 11 + bounce, [
      ".WWWWWWWW.",
      "WWWWWWWWWW",
      "ccWWWWWWcc",
      ".ssssssss."
    ], pal);

    // 編み目が温かく光るハイライトの走査
    const sweep = Math.floor((f % 24) / 24 * 14) + 5;
    for (let y = 4; y <= 10; y++) {
      const idx = y * S + sweep;
      if (g[idx] === pal.M || g[idx] === pal.L) {
        g[idx] = "#ffe6a0";
      }
    }

    if (f % 16 < 8) {
      dot(5, 4, "#f4bc38");
    } else {
      dot(18, 5, "#f4bc38");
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
return rattan_peacock_chair_8bit;
},
function(){
const newton_cradle_desk_8bit = (() => {
  // カチカチ揺れるニュートン振り子　12fps・48コマ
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
  function wire(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    if (steps === 0) { dot(x0, y0, c); return; }
    for (let i = 0; i <= steps; i++) {
      dot(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, c);
    }
  }
  function ball(cx, cy) {
    px(cx, cy, "#ffffff");
    px(cx + 1, cy, "#c4d4e6");
    px(cx, cy + 1, "#8ea4bc");
    px(cx + 1, cy + 1, "#4c6078");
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
    L: "#e8f0f8", M: "#9cb0c8", d: "#5a6e86",
    W: "#b8743c", w: "#8a4c24", D: "#582c16", G: "#f2c858"
  };

  function scene(f) {
    // 初期フレームで左端の球が勢いよく跳ね上がった姿からスタート
    const t = f / N;
    const s = Math.sin((t - 0.14) * Math.PI * 2);
    const leftAng = s < 0 ? s * 0.62 : 0;
    const rightAng = s > 0 ? s * 0.62 : 0;

    // 銀色の枠（中を透過に保つため支柱は細め）
    art(5, 5, [
      ".LLLLLLLLLLLL.",
      "LM..........ML",
      "Ld..........dL",
      "Ld..........dL",
      "Ld..........dL",
      "Ld..........dL",
      "Ld..........dL",
      "Ld..........dL",
      "Ld..........dL",
      "Ld..........dL"
    ], pal);

    // 上枠を流れる淡い金属光沢
    const sheenX = 6 + (Math.floor(f / 3) % 12);
    px(sheenX, 5, "#ffffff");

    // 木の台座
    art(4, 15, [
      "WWWWWWWWWWWWWWWW",
      "wwwwwwGGwwwwwwww",
      "DDDDDDDDDDDDDDDD",
      ".DD..........DD."
    ], pal);

    // 紐は細い post ドットで描き、背景の抜けを確保
    const pivots = [7, 9, 11, 13, 15];
    const len = 6;
    for (let i = 0; i < 5; i++) {
      const ang = i === 0 ? leftAng : (i === 4 ? rightAng : 0);
      const px0 = pivots[i];
      const py0 = 6;
      const bx = Math.round(px0 + Math.sin(ang) * len);
      const by = Math.round(py0 + Math.cos(ang) * len);
      wire(px0, py0, bx, by, "#5c6e82");
    }

    // 銀色の5つの金属球（外側に揺れても見切れずくっきり）
    for (let i = 0; i < 5; i++) {
      const ang = i === 0 ? leftAng : (i === 4 ? rightAng : 0);
      const px0 = pivots[i];
      const py0 = 6;
      const bx = Math.round(px0 + Math.sin(ang) * len);
      const by = Math.round(py0 + Math.cos(ang) * len);
      ball(bx, by);
    }

    // カチッと衝突した瞬間のきらめき
    if (Math.abs(s) < 0.16) {
      dot(11, 10, "#ffd848");
      dot(12, 9, "#f4a428");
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
return newton_cradle_desk_8bit;
},
function(){
const portable_cassette_deck_8bit = (() => {
  // 窓からテープ回る携帯カセット機　12fps・48コマ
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
    L: "#e4ecf6", S: "#b2c2d6", s: "#7488a2",
    N: "#3c5076", n: "#263452", D: "#161d30",
    O: "#e0803c", o: "#a45020",
    W: "#ffffff", R: "#e84852", B: "#4aa8f0"
  };

  function scene(f) {
    const press = (f % 16) < 8 ? 1 : 0;
    // 上部の再生ボタン（カチッと少し上下）
    px(11, 6 - press, pal.L);
    px(12, 6 - press, pal.S);
    px(14, 6 - (1 - press), pal.L);
    px(15, 6 - (1 - press), pal.S);
    px(17, 6, pal.S);

    // 本体（銀と紺の角丸）
    art(3, 7, [
      ".LLLLLLLLLLLLLLLL.",
      "LSSSRsNNNNNNNNNNNL",
      "LSSssNnooooooooONN",
      "LSsssNnDDDDDDDDnNN",
      "LSsBsNnDDDDDDDDnNN",
      "LSsssNnDDDDDDDDnNN",
      "LSsSsNnDDDDDDDDnNN",
      "LSSssNnDDDDDDDDnNN",
      "LSSssNnooooooooonN",
      "LSSssNNNNNNNNNNNNN",
      ".ssssnnnnnnnnnnnn."
    ], pal);

    // 窓の中でくるくる回る2つの白い丸リール
    const rot = Math.floor(f / 3) % 4;
    const drawReel = (cx, cy) => {
      px(cx - 1, cy - 1, pal.W);
      px(cx, cy - 1, pal.W);
      px(cx + 1, cy - 1, pal.W);
      px(cx - 1, cy, pal.W);
      px(cx, cy, pal.D);
      px(cx + 1, cy, pal.W);
      px(cx - 1, cy + 1, pal.W);
      px(cx, cy + 1, pal.W);
      px(cx + 1, cy + 1, pal.W);
      const teeth = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      const [dx, dy] = teeth[rot];
      const [dx2, dy2] = teeth[(rot + 2) % 4];
      px(cx + dx, cy + dy, "#5a6c88");
      px(cx + dx2, cy + dy2, "#5a6c88");
    };
    drawReel(11, 12);
    drawReel(16, 12);

    // 再生ランプの点滅
    if (f % 8 < 4) px(6, 11, "#7ae0ff");

    // 音符（♪の形がはっきり分かる2音符が弾む）
    const n1y = 3 - Math.round(Math.sin((f / 24) * Math.PI * 2) * 0.8);
    const n2y = 3 - Math.round(Math.cos((f / 24) * Math.PI * 2) * 0.8);
    dot(8, n1y, "#e8a420");
    dot(9, n1y, "#e8a420");
    dot(8, n1y + 1, "#f4c830");
    dot(7, n1y + 1, "#e8a420");

    dot(17, n2y, "#e84c90");
    dot(18, n2y, "#e84c90");
    dot(17, n2y + 1, "#ff78b0");
    dot(16, n2y + 1, "#e84c90");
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
return portable_cassette_deck_8bit;
},
function(){
const wrought_iron_hydrant_8bit = (() => {
  // 公園の赤いレトロ水飲み栓　12fps・48コマ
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
    L: "#66bc86", G: "#3a845c", d: "#1e523a",
    S: "#e8f0f8", s: "#9cb0c4", k: "#5c7086",
    W: "#ffffff", C: "#72e0ff", B: "#208ee0"
  };

  function scene(f) {
    // 鋳鉄製の深緑水飲み台と銀蛇口（堂々としたサイズ）
    art(3, 4, [
      "....sSs...........",
      "....SkS...........",
      "...sSkS...........",
      "..GGsSsGCCCCCCGG..",
      ".GLBBBBBBBBBBBBdG.",
      "..ddGGGGGGGGGGddSs",
      "...ddGGGGGGGGdds..",
      ".....dGLGGGdG.....",
      "......dGLGGd......",
      "......dGLGGd......",
      "......dGLGGd......",
      "......dGLGGd......",
      ".....ddGLGGdd.....",
      "....dGGGGGGGGd....",
      "...dGGGGGGGGGGd...",
      "...dddddddddddd..."
    ], pal);

    // 弧を描く透明な水柱（流れがきらんときらめく）
    const arc = [[10, 4], [11, 3], [12, 3], [13, 3], [14, 4], [15, 5], [15, 6], [15, 7]];
    const phase = Math.floor(f / 2);
    for (let i = 0; i < arc.length; i++) {
      const [ax, ay] = arc[i];
      const mod = (i - phase + 48) % 3;
      const c = mod === 0 ? pal.W : (mod === 1 ? pal.C : pal.B);
      px(ax, ay, c);
      if (i >= 1 && i <= 4) dot(ax, ay + 1, pal.C);
    }

    // 受け皿に広がる小さな波紋
    const rip = f % 16;
    if (rip < 6) {
      px(13, 8, pal.W);
      px(14, 8, pal.C);
      px(15, 8, pal.W);
    } else if (rip < 12) {
      px(11, 8, pal.C);
      px(12, 8, pal.W);
      px(16, 8, pal.W);
      px(17, 8, pal.C);
    } else {
      px(9, 8, pal.C);
      px(14, 8, pal.W);
      px(17, 8, pal.C);
    }

    // はじける水粒
    if (f % 12 < 6) dot(16, 6 - (f % 2), pal.B);
    if ((f + 6) % 12 < 6) dot(13, 6, pal.C);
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
return wrought_iron_hydrant_8bit;
},
function(){
const misty_cedar_shrine_8bit = (() => {
  // 朝霧の杉並木と赤い鳥居　12fps・48コマ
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
    L: "#4ea05e", G: "#2b6e3e", D: "#1a4228",
    T: "#5e3e28",
    H: "#ff8458", R: "#e84430", r: "#a8241c",
    P: "#282230",
    s: "#d0dae4", c: "#8e9eb0",
    M: "#3c7c48", m: "#244e2e"
  };

  function scene(f) {
    // 深い杉並木と中央の赤い鳥居、石畳
    art(3, 5, [
      "..G............G..",
      ".GLG..........GLG.",
      ".GDG..........GDG.",
      "GGLGHHHHHHHHHHGLGG",
      "GDGGRRRRRRRRRRGGDG",
      ".GGG.rRrrPrrR.GGG.",
      "GGLGRRRRRRRRRRGLGG",
      "GDGG.rR....Rr.GGDG",
      ".GTG.rR.ss.Rr.GTG.",
      "..T..rR.cc.Rr..T..",
      "..T..rR.ss.Rr..T..",
      ".MTTMRR.cc.RRmTTM.",
      "MMMMMss.ss.ssMMMMM",
      ".mmmMMccccccMMmmm.",
      "...mmmssssssmmm..."
    ], pal);

    // 淡い朝霧が左右の杉の根元をゆっくり流れる
    const m1 = Math.floor((f / N) * 10);
    for (let dx = 0; dx < 4; dx++) {
      const mx = 4 + ((m1 + dx) % 6);
      px(mx, 15, "#e6f2f6");
      const mx2 = 14 + ((m1 + dx) % 6);
      px(mx2, 16, "#dceaf0");
    }
    const m2 = Math.floor(((f + 24) / N) * 12);
    for (let dx = 0; dx < 3; dx++) {
      const mx = 8 + ((m2 + dx) % 8);
      px(mx, 17, "#f0f7fa");
    }

    // 木漏れ日の金の光粒がきらめく
    const tw = Math.floor(f / 6) % 4;
    if (tw === 0 || tw === 2) {
      dot(11, 4, "#f4bc28");
      dot(10, 5, "#ffe870");
    }
    if (tw === 1 || tw === 3) {
      dot(13, 4, "#f4bc28");
      dot(12, 6, "#ffe46a");
    }
    if (f % 16 < 8) dot(10, 12, "#ffdf5a");
    else dot(13, 11, "#ffdf5a");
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
return misty_cedar_shrine_8bit;
},
function(){
const basalt_column_steps_8bit = (() => {
  // 六角玄武岩の階段地形　12fps・48コマ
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
    L: "#adc6dc", T: "#7e99b2", t: "#566e88",
    S: "#425468", D: "#2a384a", d: "#1d2736",
    g: "#a8f058", G: "#5ec834", m: "#348022"
  };

  function scene(f) {
    // ぎっしり段々に重なり合う六角玄武岩の柱状節理
    art(3, 4, [
      "....LLLL..........",
      "...LTTTTL..LLLL...",
      "...TggGTt.LTTTTL..",
      "..LTTGLtt.TttTtT..",
      "..tSSmDSD.SSSSdS..",
      ".LTTTtDSDLTTTtdTL.",
      ".TggGTDSDTggGTtTL.",
      "LTTGGSDSSDTGLtSdD.",
      "TtTtSDSDDLTTTtdSD.",
      "SSSSDSDDLTgGGTSSD.",
      "SSSSDSDSTTGGtDSDD.",
      "SSSdDSDDSSmDDSDDD.",
      "SSSDDSDDSSSDDSDDD.",
      ".SDDDSDDSDDSDSDD..",
      "..SDDDSDDSSDSDD...",
      "...DDD.DD..DDD...."
    ], pal);

    // 柱の角のハイライトで六角断面をくっきり見せる
    px(7, 5, pal.L);
    px(14, 6, pal.L);
    px(12, 10, pal.L);
    px(4, 11, pal.L);

    // 苔の隙間から水滴が順番にしたたりきらめく（24コマ超の滑らかな変化）
    const p1 = f % 24;
    const dropY1 = [6, 7, 8, 9, 10, 11][Math.floor(p1 / 4)];
    px(7, dropY1, p1 % 4 < 2 ? "#ffffff" : "#62e2ff");
    if (p1 % 4 >= 1 && dropY1 > 6) px(7, dropY1 - 1, "#2ca8ec");

    const p2 = (f + 8) % 24;
    const dropY2 = [10, 11, 12, 13, 14, 15][Math.floor(p2 / 4)];
    px(14, dropY2, p2 % 4 < 2 ? "#ffffff" : "#78ecff");

    const p3 = (f + 16) % 24;
    if (p3 < 12) {
      px(5 + (p3 % 2), 10 + Math.floor(p3 / 6), "#b4f8ff");
    } else {
      dot(15, 5, "#68d8ff");
    }
    if (f % 8 < 4) px(13, 10, "#ffffff");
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
return basalt_column_steps_8bit;
}
]);
