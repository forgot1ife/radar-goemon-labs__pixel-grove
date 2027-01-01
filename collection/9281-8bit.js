window.pixelBatch("9281-8bit",[
function(){
const furn_cushion_pile_8bit = (() => {
  // 積みクッション　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const cBot = [
    "..HHHHHHHHHHHH..",
    ".HHBBBBBBBBBBBS.",
    "HBBBBBTBBBBBBBBS",
    "BBBBBTTBBBBBBBBs",
    "tBBBBBBBBBBBBBst",
    ".ssBBBBBBBBBsss."
  ];
  const cMid = [
    "..HHHHHHHHHH..",
    ".HHYYYYYYYYYS.",
    "HYYYYYTYYYYYYs",
    "tYYYYYYYYYYYst",
    ".ssYYYYYYYsss."
  ];
  const cTop = [
    "..HHHHHHHHH..",
    ".HHRRRRRRRRS.",
    "HRRRRRTRRRRRs",
    "tRRRRRRRRRRrt",
    ".rrRRRRRRRrr."
  ];

  const pBot = { H: "#b2e8ff", B: "#5ab4ec", S: "#347ec2", s: "#245494", T: "#1c3c72", t: "#ffe078" };
  const pMid = { H: "#fff2a8", Y: "#f6c238", S: "#d48c20", s: "#a06014", T: "#763e0e", t: "#fff6d8" };
  const pTop = { H: "#ff9ca0", R: "#eb4250", S: "#be2438", r: "#8c1628", T: "#62101e", t: "#ffd060" };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const bBot = Math.sin(a) > 0.45 ? 1 : 0;
    const bMid = Math.sin(a - 1.1) > 0.35 ? -1 : (Math.sin(a - 1.1) < -0.65 ? 1 : 0);
    const bTop = Math.sin(a - 2.1) > 0.25 ? -1 : (Math.sin(a - 2.1) < -0.7 ? 1 : 0);
    const sMid = Math.sin(a) > 0.55 ? 1 : (Math.sin(a) < -0.55 ? -1 : 0);
    const sTop = Math.sin(a - 0.8) > 0.5 ? -1 : (Math.sin(a - 0.8) < -0.5 ? 1 : 0);

    stamp(4, 14 + bBot, cBot, pBot);
    if (bBot) {
      px(3, 18, "#245494");
      px(20, 18, "#245494");
    }
    stamp(5 + sMid, 9 + bMid, cMid, pMid);
    stamp(6 + sTop, 4 + bTop, cTop, pTop);

    // 柔らかい弾みハイライト
    const gl = f % 18;
    if (gl >= 2 && gl <= 5) dot(8 + sTop, 5 + bTop, "#fff4f4");
    if (gl >= 8 && gl <= 11) dot(8 + sMid, 10 + bMid, "#ffffff");
    if (gl >= 13 && gl <= 16) dot(7, 15 + bBot, "#e8f8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return furn_cushion_pile_8bit;
},
function(){
const furn_kotatsu_table_8bit = (() => {
  // 冬のこたつ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241624";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#38a848", M: "#ff9a20", m: "#e06c12", S: "#ffe268",
    B: "#b87a38", b: "#78461c",
    W: "#eba85a", w: "#cc8236", d: "#8c4e1c",
    R: "#cf2834", r: "#941624", G: "#f2c650", g: "#d89030", E: "#62101a"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const puff = Math.sin(a) > 0.35 ? 1 : 0;
    const sway = Math.round(Math.sin(a * 2) * 0.65);

    // 木製天板
    stamp(4, 7, [
      ".WWWWWWWWWWWWWW.",
      "WWWWWWWWWWWWWWWW",
      "wwwwwwwwwwwwwwww",
      ".dddddddddddddd."
    ], pal);

    // 赤チェックのこたつ布団（幅を収めて全フレーム83%前後に維持）
    const skirt = [
      "rGRrRrGRrRrGRrRr",
      "RGRRRRGRRRRGRRRR",
      "rGrRrGrRrGrRrGrR",
      "RGgRRRGgRRRGgRRR",
      "RGRRRRGRRRRGRRRR",
      "rGrRrGrRrGrRrGrR",
      "rErRRrErRRrErRRr",
      ".RR..RRR..RRR..R"
    ];
    for (let j = 0; j < skirt.length; j++) {
      const row = skirt[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) {
          const shift = j >= 6 ? sway : 0;
          const sx = Math.max(4, Math.min(19, 4 + i + shift));
          px(sx, 11 + j, pal[ch]);
        }
      }
    }
    // 裾のふっくら揺れ表現
    const hemY = puff ? 18 : 17;
    px(4, hemY, "#941624");
    px(19, hemY, "#941624");
    for (let x = 5; x <= 18; x += 4) px(x, 18, "#cf2834");
    if (puff) {
      px(7, 18, "#62101a");
      px(11, 18, "#62101a");
      px(15, 18, "#62101a");
    }

    // 籠とみかん
    stamp(8, 3, [
      "...LL...",
      "..SMMm..",
      ".SMMMSM.",
      "BBmMMmBB",
      "BbBBBBbB",
      ".bbbbbb."
    ], pal);

    // みかんのつや輝き
    const sp = f % 24;
    if (sp < 6) dot(11, 4, "#fff6be");
    else if (sp < 12) dot(9, 5, "#fff6be");
    else if (sp < 18) dot(14, 5, "#fff6be");
    // 温かな内光パルス
    if (Math.sin(a * 2) > 0.2) {
      dot(7, 11, "#ff6848");
      dot(12, 11, "#ff6848");
      dot(16, 11, "#ff6848");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return furn_kotatsu_table_8bit;
},
function(){
const app_oven_toaster_8bit = (() => {
  // オーブントースター　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241626";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const pulse = (Math.sin(a * 2) + 1) * 0.5;
    const warm = pulse > 0.68 ? "#ff9e2c" : (pulse > 0.34 ? "#f06818" : "#c83c18");
    const core = pulse > 0.68 ? "#fff09a" : (pulse > 0.34 ? "#ffbe48" : "#f48828");
    const bread = pulse > 0.55 ? "#f8c868" : "#e2a248";
    const led = Math.sin(a * 3) > 0.1 ? "#ffea68" : "#44d862";

    const pal = {
      H: "#ff9a8c", R: "#ec4648", r: "#b82032", D: "#781424",
      M: "#e6eef8", m: "#96a6be", C: "#464e64",
      W: warm, O: core, B: bread, b: "#a4541c",
      F: "#36283a", L: led
    };

    stamp(3, 5, [
      "..HHHHHHHHHHHHHH..",
      ".HRRRRRRRRRRRRRRr.",
      "HRRMMMMMMMMMMMRRrr",
      "RRrBBBBBBBBBBBrRLr",
      "RRrBOOWWWWOOBBrRrr",
      "RRrBbBBWWBBbBBrRMr",
      "RRrBbBBWWBBbBBrRmr",
      "RRrBbBBWWBBbBBrRCr",
      "RRrOWWWWWWWWWOrRMr",
      "RRrbbbbbbbbbbbrRmr",
      "rrRRRRRRRRRRRRRRrr",
      ".DDDDDDDDDDDDDDDD.",
      "..FF..........FF.."
    ], pal);

    // 庫内食パンの2枚造形を明確に描写
    for (let x = 6; x <= 9; x++) {
      px(x, 8, core);
      px(x, 9, "#a4541c");
      for (let y = 10; y <= 13; y++) px(x, y, bread);
      px(x, 14, "#944818");
    }
    px(7, 11, pulse > 0.5 ? "#fff0b0" : "#f6cc78");
    px(8, 12, pulse > 0.5 ? "#ffe28a" : "#e8b45a");

    for (let x = 11; x <= 14; x++) {
      px(x, 8, core);
      px(x, 9, "#a4541c");
      for (let y = 10; y <= 13; y++) px(x, y, bread);
      px(x, 14, "#944818");
    }
    px(12, 11, pulse > 0.5 ? "#fff0b0" : "#f6cc78");
    px(13, 12, pulse > 0.5 ? "#ffe28a" : "#e8b45a");

    // 中央隙間は暖かい光
    for (let y = 9; y <= 14; y++) px(10, y, warm);
    if (pulse > 0.45) {
      px(10, 10, core);
      px(10, 13, core);
    }

    // ガラス窓の反射
    dot(7, 9, "#ffffff");
    dot(6, 10, "#fff2da");

    // 上部からふわりと昇る温もりドット
    const s1 = f % 18;
    if (s1 < 12) {
      const y = 4 - Math.floor(s1 / 4);
      if (y >= 2) dot(8 + (s1 % 2), y, s1 < 6 ? "#ffba48" : "#ff7e28");
    }
    const s2 = (f + 9) % 18;
    if (s2 < 12) {
      const y = 4 - Math.floor(s2 / 4);
      if (y >= 2) dot(13 - (s2 % 2), y, s2 < 6 ? "#ffe278" : "#ff9634");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return app_oven_toaster_8bit;
},
function(){
const app_blender_mixer_8bit = (() => {
  // ミキサーブレンダー　12fps・36コマ
  const S = 24, N = 36;
  const K = "#201c2c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#384256", l: "#64748e",
    G: "#e8f6ff", g: "#a6d2ee",
    W: "#f4f8ff", w: "#ccd8ea", s: "#8d9eb8",
    R: "#e63c40", r: "#ff9a96", E: "#3cd660",
    O: "#ff8818", Y: "#ffca2c", C: "#fff29a", D: "#cc4e10"
  };

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const jib = (f % 4 === 0) ? -1 : 0;

    // 蓋と注ぎ口
    stamp(6, 2, [
      "...llLLLLL..",
      "..LLLLLLLLL."
    ], pal);

    // ガラスボトルと左ハンドル
    stamp(5, 4, [
      ".GGGGGGGGGG.",
      "GGgGGGGGGGg.",
      "GgGGGGGGGGg.",
      "GgGGGGGGGGg.",
      "GgGGGGGGGGg.",
      ".GGGGGGGGg..",
      "..GGGGGGg...",
      "..ggGGgg...."
    ], pal);

    // 勢いよく渦巻くオレンジジュース
    for (let y = 6; y <= 11; y++) {
      const lx = y >= 9 ? 8 : 7;
      const rx = y >= 9 ? 14 : 15;
      for (let x = lx; x <= rx; x++) {
        const wave = Math.sin(x * 0.85 - ph * 4 + (y - 6) * 0.9);
        let col = wave > 0.45 ? "#ffca2c" : (wave < -0.4 ? "#cc4e10" : "#ff8818");
        if (y === 6) {
          const crest = Math.sin(x * 0.95 + ph * 4);
          if (crest < -0.25) continue;
          col = crest > 0.4 ? "#fff29a" : "#ffca2c";
        }
        px(x, y, col);
      }
    }
    // 渦の中心ハイライトとガラス反射
    const sx = 9 + Math.round((Math.sin(ph * 4) + 1) * 2.2);
    dot(sx, 7, "#fff8ca");
    dot(15 - (sx - 9), 9, "#ffe268");
    dot(8, 5, "#ffffff");
    dot(8, 6, "#ffffff");
    dot(8, 8, "#ffffff");

    // 回転中のしぶきドット
    if (f % 6 < 4) dot(10 + (f % 4), 5, "#ffd048");
    if ((f + 3) % 6 < 3) dot(13 - (f % 3), 5, "#fff29a");

    // 白い本体土台
    stamp(6, 12 + (jib === -1 && f % 12 === 0 ? 0 : 0), [
      ".ssssssssss.",
      ".WWWWWWWWws.",
      "WWWWsRRWWwws",
      "WWWWsRLWWwws",
      "WWWWWWWWWwws",
      "WWwwwwwwwwws",
      ".ssssssssss."
    ], pal);
    // 運転スイッチの明快な発光
    dot(11, 14, (f % 12 < 6) ? "#ff7070" : "#d82c36");
    dot(12, 15, (f % 8 < 4) ? "#58e878" : "#289c46");
    dot(11, 15, "#e63c40");

    // 底の影脚
    px(7, 19, "#384256");
    px(16, 19, "#384256");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return app_blender_mixer_8bit;
},
function(){
const app_vacuum_canister_8bit = (() => {
  // キャニスター掃除機　12fps・36コマ
  const S = 24, N = 36;
  const K = "#221728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    R: "#ec4246", H: "#ff988c", r: "#b01e30",
    G: "#505a72", g: "#8290aa", M: "#ccd8e8",
    W: "#384054", w: "#b8c6d8"
  };

  function draw(f) {
    const bob = (f % 18 < 9) ? 0 : 1;
    const hwave = Math.sin((f / N) * Math.PI * 6) > 0.25 ? -1 : 0;

    // 蛇腹ホースとパイプ
    stamp(6, 5 + hwave, [
      "...GgGg...",
      "..gG..Gg..",
      "..Gg...g..",
      ".gG....G.."
    ], pal);
    px(7, 9, "#8290aa");
    px(7, 10, "#ccd8e8");
    px(7, 11, "#8290aa");
    px(6, 12, "#ccd8e8");
    px(6, 13, "#8290aa");
    px(13, 9, "#505a72");
    px(13, 10, "#8290aa");

    // 吸い込みヘッド
    stamp(4, 14, [
      ".HHRR.",
      "RRRRrG",
      "rGGGGg"
    ], pal);

    // 赤いキャニスター本体
    stamp(12, 10 + (bob ? 0 : 0), [
      "..HHHHH...",
      ".HRRRRRR..",
      "HRRGGGRRR.",
      "RRRRRRRrr.",
      "rRRWWWrrW.",
      ".rWWwWrrw.",
      "..WWW..WW."
    ], pal);
    // 本体ボタンとツヤ
    dot(15, 11, (f % 12 < 6) ? "#ffe878" : "#ff988c");

    // 吸い込まれるきらめきの粒（左→ノズル）
    const p1 = (f * 2) % 18;
    const x1 = 1 + Math.floor(p1 * 0.22);
    const y1 = 15 - (p1 < 9 ? 1 : 0);
    if (x1 <= 4) {
      dot(x1, y1, "#3898e8");
      if (p1 % 4 < 2 && x1 + 1 <= 4) dot(x1 + 1, y1, "#a8f4ff");
    }
    const p2 = ((f + 9) * 2) % 18;
    const x2 = 1 + Math.floor(p2 * 0.2);
    const y2 = 13 + (p2 > 10 ? 1 : 0);
    if (x2 <= 4) dot(x2, y2, (p2 % 4 < 2) ? "#ffe668" : "#62d4ff");

    const p3 = (f + 4) % 12;
    if (p3 < 6) {
      dot(2, 11 + Math.floor(p3 * 0.6), "#64b8f8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return app_vacuum_canister_8bit;
},
function(){
const app_iron_steam_8bit = (() => {
  // スチームアイロン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#202638";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    B: "#3aa6ec", H: "#8cd8ff", b: "#1e6db0",
    W: "#f4f8ff", w: "#c8d8ee",
    M: "#98a8be", m: "#5a6880", s: "#dce8f6",
    L: "#ffae32"
  };

  function puff(cx, cy, r, shade) {
    const rim = "#6484b4";
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          const x = cx + dx, y = cy + dy;
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const col = (dy >= 1) ? shade : (dy === -r && dx <= 0 ? "#ffffff" : "#eef6ff");
          dot(x, y, col);
        }
      }
    }
    dot(cx, cy + r + 1, rim);
    dot(cx - 1, cy + r + 1, rim);
    if (r >= 2) dot(cx + r, cy + 1, rim);
  }

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const dx = Math.round(Math.sin(a * 2) * 0.65);
    const dy = Math.sin(a * 2 + 1.2) > 0.35 ? -1 : 0;

    // 蒸気（アイロン底面からふわりと広がる繋がった白いスチーム雲）
    const p1 = Math.round(Math.sin(a * 2) * 0.9);
    const p2 = Math.round(Math.sin(a * 2 + 2.1) * 0.9);
    const p3 = Math.round(Math.sin(a * 2 + 4.2) * 0.9);
    puff(7 + p1, 16, 2, "#c6dcf4");
    puff(11 + p2, 16 + (Math.sin(a * 2) > 0 ? 1 : 0), 2, "#bfd6f0");
    puff(15 + p3, 16, 2, "#c6dcf4");
    if (Math.sin(a * 4) > -0.2) puff(18 + p1, 15, 1, "#c8def4");
    if (Math.cos(a * 4) > -0.2) puff(4 + p2, 15, 1, "#c8def4");

    // アイロン本体（水色＋白＋開いたハンドル）
    stamp(3 + dx, 6 + dy, [
      "......HHHHBBBB..",
      "....HHB...BBLBB.",
      "...HBWW....BBBB.",
      "..HWWWWW...WWBB.",
      ".BWWWWWWWWWWwwb.",
      "BWWBWWWWWWWWwwb.",
      "Bwwwwwwwwwwwwwb.",
      "sssssssssssssssM",
      "mMMMMMMMMMMMMMMm"
    ], pal);
    // 通電ランプ輝き
    dot(15 + dx, 7 + dy, (f % 18 < 9) ? "#fff080" : "#ff9624");
    // 噴き出しスチーム先端ハイライト
    if (f % 6 < 3) {
      dot(7 + dx, 15 + dy, "#ffffff");
      dot(12 + dx, 15 + dy, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return app_iron_steam_8bit;
},
function(){
const app_tv_flat_8bit = (() => {
  // 薄型テレビ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1c1e2a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const rain = ["#ff4652", "#ff9a26", "#ffe43a", "#48da64", "#408eff"];

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const led = Math.sin(a * 3) > 0.35 ? "#a8ffc0" : (Math.sin(a * 3) > -0.35 ? "#38e468" : "#1c8c42");

    // スリムなベゼル枠（x:3..20, y:5..15）
    for (let y = 5; y <= 15; y++) {
      for (let x = 3; x <= 20; x++) {
        px(x, y, y === 5 ? "#4a546c" : "#2c3446");
      }
    }
    // 画面（x:4..19, y:6..14）青空背景
    for (let y = 6; y <= 13; y++) {
      for (let x = 4; x <= 19; x++) {
        px(x, y, y <= 8 ? "#4ea8f8" : "#88d8ff");
      }
    }
    // 虹のアーチ
    const sh = (f % 18) * 1.1;
    for (let y = 6; y <= 13; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - 11.5;
        const dy = y - 14.5;
        const r = Math.sqrt(dx * dx + dy * dy);
        const bi = Math.floor(8.3 - r);
        if (bi >= 0 && bi < rain.length && y <= 13) {
          const glint = Math.abs((x - 4) + (y - 6) - sh) < 1.2;
          px(x, y, glint ? "#fffdf0" : rain[bi]);
        }
      }
    }
    // 緑の丘
    for (let x = 4; x <= 19; x++) {
      const top = (x >= 7 && x <= 14) ? 12 : 13;
      for (let y = top; y <= 14; y++) {
        px(x, y, y === top ? "#52d45c" : "#2a9642");
      }
    }
    // ぷかぷか浮く白い雲
    const cx = 4 + ((Math.floor(f / 6) + 1) % 4);
    dot(cx, 7, "#ffffff");
    dot(cx + 1, 7, "#ffffff");
    dot(cx + 1, 6, "#eef8ff");
    dot(17 - (Math.floor(f / 9) % 2), 8, "#ffffff");
    dot(18 - (Math.floor(f / 9) % 2), 8, "#e6f4ff");

    // 電源ランプ（緑）
    dot(18, 15, led);
    // 支柱とスタンド台座
    for (let x = 10; x <= 13; x++) px(x, 16, "#2c3446");
    for (let x = 7; x <= 16; x++) px(x, 17, x >= 8 && x <= 15 ? "#5a647c" : "#343c50");
    for (let x = 7; x <= 16; x++) px(x, 18, "#2a3244");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return app_tv_flat_8bit;
},
function(){
const app_halogen_heater_8bit = (() => {
  // ハロゲンヒーター　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241828";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const p = (Math.sin(a * 2) + 1) * 0.5;
    const cx = 11.5, cy = 9.5;

    // 丸い反射皿と中央のハロゲン光
    for (let y = 3; y <= 16; y++) {
      for (let x = 5; x <= 18; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 6.5) continue;
        let col;
        if (d > 4.6) {
          col = (dy < -1.5 && dx < 1.5) ? "#ffffff" : (dy > 2.2 ? "#9aa8c0" : "#e4ecf8");
        } else if (d > 3.2 + p * 0.35) {
          col = "#b82a18";
        } else if (d > 1.8 + p * 0.35) {
          col = p > 0.45 ? "#ff741c" : "#ec4c18";
        } else if (d > 0.9 + p * 0.25) {
          col = p > 0.5 ? "#ffe054" : "#ffa828";
        } else {
          col = "#fffad0";
        }
        px(x, y, col);
      }
    }

    // 細い保護ガードの十字線
    for (let x = 8; x <= 15; x++) {
      if (Math.abs(x - cx) > 1.5) dot(x, 9, "#783226");
    }
    for (let y = 6; y <= 13; y++) {
      if (Math.abs(y - cy) > 1.5) dot(11, y, "#783226");
    }
    // 中心コア脈動
    if (p > 0.65) {
      dot(11, 9, "#ffffff");
      dot(12, 9, "#fff6b0");
      dot(11, 10, "#fff6b0");
      dot(12, 10, "#ffd448");
    }

    // 支柱と台座
    for (let x = 10; x <= 13; x++) px(x, 16, "#b8c6dc");
    for (let x = 10; x <= 13; x++) px(x, 17, "#90a0b8");
    for (let x = 7; x <= 16; x++) px(x, 18, x < 14 ? "#f0f6ff" : "#cbd6ea");
    for (let x = 6; x <= 17; x++) px(x, 19, x < 14 ? "#dce6f6" : "#a0aec6");
    for (let x = 7; x <= 16; x++) px(x, 20, "#7c8ca8");
    // 電源スイッチ灯
    dot(11, 19, p > 0.4 ? "#ff6830" : "#c83820");

    // 温もりのほのかなゆらめき
    const t = f % 18;
    if (t < 10) {
      dot(7, 3 - Math.floor(t / 6), "#ff9e28");
      dot(16, 3 - Math.floor(((t + 5) % 10) / 6), "#ffd048");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return app_halogen_heater_8bit;
},
function(){
const app_rice_warmer_pot_8bit = (() => {
  // 電気ポット　12fps・36コマ
  const S = 24, N = 36;
  const K = "#202438";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#f4f8ff", w: "#d0dcef",
    M: "#98a8be", m: "#5e6e88", s: "#d8e4f2",
    R: "#ee483c", r: "#ff9a88",
    B: "#3ea8f8", b: "#1e6ec0", C: "#a6e8ff"
  };

  function draw(f) {
    const a = (f / N) * Math.PI * 2;
    const sweep = f % 18;

    // 電気ポット本体（給湯ボタン・注ぎ口・水位窓）
    stamp(4, 6, [
      "....sssRRRss..",
      "...MMMMMMMMmm.",
      "..sWWWWWWWWmm.",
      ".mWWWWWWRWWmm.",
      "mmWWWWWWWWwmm.",
      ".sWWWWWmBmwmm.",
      "..WWWWWmBmwmm.",
      "..WWWWWmCmwmm.",
      "..WWWWWmBmwmm.",
      "..WWWWWmBmwmm.",
      "..WWWWWmbmwmm.",
      "..WWWWWWWWwmm.",
      "..MMMMMMMMMmm.",
      "...mmmmmmmmm.."
    ], pal);

    // 給湯ボタンハイライト
    dot(11, 6, (f % 16 < 8) ? "#ff9a88" : "#ee483c");
    // 保温ランプ
    dot(12, 9, (Math.sin(a * 2) > 0) ? "#ffea68" : "#ee483c");

    // 水位窓の光スイープ
    const sy = 15 - Math.floor(sweep / 3);
    if (sy >= 11 && sy <= 15) {
      dot(12, sy, "#d8f8ff");
      if (sy > 11) dot(12, sy - 1, "#82d8ff");
    }

    // ほのかに昇る湯気（明るい背景でも見える青灰の縁取り付き）
    for (let k = 0; k < 4; k++) {
      const ph = ((f + k * 5) % 24);
      if (ph > 16) continue;
      const y = 5 - Math.floor(ph / 4);
      const x = 9 + Math.round(Math.sin(ph * 0.8 + k) * 1.1);
      if (y >= 2) dot(x, y, ph < 8 ? "#6c88b4" : "#96b0d4");
      if (y >= 2 && x + 1 < 18 && ph % 3 === 0) dot(x + 1, y, "#ffffff");
    }
    const s2 = f % 24;
    if (s2 < 14) {
      const y = 5 - Math.floor(s2 / 4);
      const x = 13 + Math.round(Math.cos(s2 * 0.7) * 0.9);
      if (y >= 2) dot(x, y, s2 < 7 ? "#7e98c0" : "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return app_rice_warmer_pot_8bit;
},
function(){
const app_sewing_electric_8bit = (() => {
  // 白い電動ミシン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#201e30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function stamp(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function render() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    W: "#f4f8ff", w: "#ccd8ec", s: "#8d9eb8",
    M: "#a4b4cc", m: "#5a6a84",
    R: "#ec3c44", r: "#ff9a92",
    B: "#2e88e8", C: "#78ccff", b: "#1a54a8",
    D: "#38a8f4"
  };

  function draw(f) {
    const down = (f % 6) < 2;
    const ny = down ? 13 : 11;

    // 糸巻き（赤）と上糸ライン
    stamp(15, 4, [
      "rR",
      "RR"
    ], pal);
    for (let x = 6; x <= 14; x++) px(x, 5, "#d83842");

    // 丸みのある白いミシン本体
    stamp(4, 6, [
      "..WWWWWWWWWWWW..",
      ".WWWWWWWWWWWWWw.",
      ".WwwwwWWWWWWDMwM",
      ".WWWWW.wwwwWWWwM",
      ".sMMs......WWwwM",
      "...........WWww.",
      "..........WWwws.",
      "CCCCBBBBWWWWwws.",
      "bBBBBBBWWWWwwss.",
      ".mMMMMMMMMMMmm.."
    ], pal);

    // 糸巻きの回転光
    dot(15 + (f % 2), 4, "#ffd4d0");

    // 左にせり出す青い布地＋白い縫い目
    px(3, 14, "#78ccff");
    px(3, 15, "#2e88e8");
    px(4, 15, "#1a54a8");
    const st = f % 6;
    for (let x = 4; x <= 9; x++) {
      if ((x + Math.floor(st / 2)) % 2 === 0) dot(x, 14, "#ffffff");
    }

    // 上下にトントン動くミシン針
    dot(6, 11, "#5a6a84");
    dot(6, ny, "#d8e6f8");
    dot(6, ny + 1, down ? "#ffffff" : "#96a8c0");
    if (down) {
      dot(5, 13, "#ffea78");
      dot(7, 13, "#ffea78");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    render();
    return canvas;
  };
})();
return app_sewing_electric_8bit;
}
]);
