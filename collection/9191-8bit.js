window.pixelBatch("9191-8bit",[
function(){
const ui_trash_restore_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    m: "#424e66", M: "#7b8ca8", s: "#b8c7de", S: "#f0f6ff",
    d: "#272f40",
    g: "#19703c", G: "#28a852", l: "#63e072", h: "#c2ffad", W: "#ffffff"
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
      post.push([x - 1, y, "#63e072"]);
      post.push([x + 1, y, "#63e072"]);
      post.push([x, y - 1, "#63e072"]);
      post.push([x, y + 1, "#63e072"]);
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

  const binRows = [
    "sSSSSSSSSSSSSSSm",
    "dMMMMMMMMMMMMMMd",
    ".sMmdMMmdMMmdMm.",
    ".sMmdMMmdMMmdMm.",
    ".sMmdMMmdMMmdMm.",
    "..SMdMMmdMMmdm..",
    "..sMdMMmdMMmdm..",
    "..sMMmmMMmmMMm..",
    "...mmmmmmmmmm..."
  ];

  // くっきり逆C字カーブ＋鋭い左向き三角矢じりの復元矢印
  const arrowMain = [
    ".....llllll...",
    "....llGGGGll..",
    "..l.lGG..GGlG.",
    ".llGGg....GGG.",
    "lllGG......GG.",
    ".llg.......GG.",
    "..g........GG."
  ];
  const arrowGlow1 = [
    ".....hhWWll...",
    "....hlGGGGll..",
    "..l.lGG..GGlG.",
    ".llGGg....GGG.",
    "lllGG......GG.",
    ".llg.......GG.",
    "..g........GG."
  ];
  const arrowGlow2 = [
    ".....llllll...",
    "....llGGGGWW..",
    "..l.lGG..GGlh.",
    ".llGGg....GGG.",
    "lllGG......GG.",
    ".llg.......GG.",
    "..g........GG."
  ];
  const arrowGlow3 = [
    ".....llllll...",
    "....hWGGGGll..",
    "..W.hGG..GGlG.",
    ".hWGGg....GGG.",
    "WWlGG......GG.",
    ".lhg.......GG.",
    "..g........GG."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const lift = Math.sin(ph) > 0.35 ? -1 : 0;

    // ゴミ箱の暗い口（奥側）
    for (let x = 5; x <= 18; x++) {
      px(x, 10, PAL.d);
      px(x, 11, PAL.m);
    }

    // 緑の反時計回り復元矢印（尾から矢じりへ光が滑らかに流れる）
    const sw = f % 24;
    const arr = sw < 6 ? arrowGlow2 : sw < 12 ? arrowGlow1 : sw < 18 ? arrowGlow3 : arrowMain;
    art(5, 4 + lift, arr);

    // 灰色のゴミ箱本体（手前リムが矢印の尾に重なる）
    art(4, 11, binRows);

    // きらめき
    if (f >= 13 && f <= 18) star(4, 5, "#ffffff", f === 15 || f === 16);
    if (f >= 30 && f <= 35) star(18, 4, "#c2ffad", f === 32 || f === 33);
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
return ui_trash_restore_8bit;
},
function(){
const ui_download_done_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    b: "#18428a", B: "#2f7ad6", c: "#68bfff", C: "#c7ecff", d: "#102d63",
    g: "#19703c", G: "#28a852", l: "#63e072", h: "#c4ffad", W: "#ffffff"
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
      post.push([x - 1, y, "#c4ffad"]);
      post.push([x + 1, y, "#c4ffad"]);
      post.push([x, y - 1, "#c4ffad"]);
      post.push([x, y + 1, "#c4ffad"]);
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

  const trayRows = [
    "ccCddddddddddCcc",
    "cBBddddddddddBBb",
    "cBBCCCCCCCCCCBBb",
    "cBBBBBBBBBBBBBBb",
    ".BBBBBBBBBBBBBb.",
    ".bbbbbbbbbbbbb.."
  ];
  const badgeNormal = [
    "..lllGGG..",
    ".llGGGGGG.",
    "llGGGGGWGG",
    "lGGGGGWGGg",
    "GGWGGWWGGg",
    "GGWWWWWGGg",
    "gGGWWWGGgg",
    ".gGGWGGgg.",
    "..gggggg.."
  ];
  const badgePop = [
    "...lllGGG...",
    ".llGGGGGGg..",
    "llGGGGGGWGG.",
    "lGGGGGGWWGGg",
    "lGWGGGWWGGgg",
    "GGWWGWWGGggg",
    "GGWWWWGGGggg",
    "gGGWWWGGggg.",
    ".gGGGGGGgg..",
    "..ggggggg..."
  ];

  function scene(f) {
    const t = f % 24;
    const pop = t >= 2 && t <= 7;

    // 青いU字型ダウンロードトレイ
    art(4, 14, trayRows);
    if (pop) {
      for (let x = 8; x <= 15; x++) px(x, 16, PAL.C);
    }

    // 緑のチェック丸バッジ（くっきり暗色フチ付き）
    const bx = pop ? 6 : 7;
    const by = pop ? 3 : 5;
    const bd = pop ? badgePop : badgeNormal;
    for (let j = 0; j < bd.length; j++) {
      for (let i = 0; i < bd[j].length; i++) {
        if (bd[j][i] !== ".") {
          px(bx + i, by + j, K);
          if (j > 0 && bd[j - 1][i] === ".") px(bx + i, by + j - 1, K);
          if (j < bd.length - 1 && bd[j + 1][i] === ".") px(bx + i, by + j + 1, K);
          if (i > 0 && bd[j][i - 1] === ".") px(bx + i - 1, by + j, K);
          if (i < bd[j].length - 1 && bd[j][i + 1] === ".") px(bx + i + 1, by + j, K);
        }
      }
    }
    art(bx, by, bd);

    // 周囲のきらめき
    if (t >= 3 && t <= 9) star(4, 5, "#ffffff", t === 5 || t === 6);
    if (t >= 5 && t <= 11) star(19, 4, "#fff29e", t === 7 || t === 8);
    if (f >= 28 && f <= 34) star(19, 10, "#c7ecff", f === 30 || f === 31);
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
return ui_download_done_8bit;
},
function(){
const ui_upload_progress_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    b: "#1a4e9e", B: "#2e82de", c: "#68c2ff", C: "#c7ecff",
    w: "#dceeff", W: "#ffffff"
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

  const cloudRows = [
    ".....CCCccc.......",
    "....CCccccccc.....",
    "...CCcccccccccc...",
    "...cccccccccccBB..",
    ".CCccBBBBBBBBBccc.",
    "CCcccBBBBBBBBBBcBB",
    "cBBBbbbbbbbbbbbbBB",
    "bBBBBBBBBBBBBBBBBB",
    ".bBBBBBBBBBBBBBBb.",
    "..bbbbbbbbbbbbbb.."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) > 0.5 ? -1 : 0;
    const cy = 5 + bob;
    art(3, cy, cloudRows);

    // 雲の中に上向きの光の帯が流れる
    const band = 14 - Math.floor(((f % 24) / 24) * 9);
    for (let x = 5; x <= 18; x++) {
      const idx = (band + bob) * S + x;
      if (g[idx] === PAL.B) g[idx] = PAL.c;
    }

    // 滑らかに昇っていく白い上向き矢印（濃い青で縁取りしてくっきり）
    const p = (f % 16) / 16;
    const ay = Math.round(13 - p * 5) + bob;
    const arrow = [
      "..W..",
      ".WWW.",
      "WWWWW",
      ".WWw.",
      ".WWw.",
      ".WWw.",
      ".www."
    ];
    for (let j = 0; j < arrow.length; j++) {
      for (let i = 0; i < arrow[j].length; i++) {
        if (arrow[j][i] !== ".") {
          const tx = 9 + i, ty = ay + j;
          if (ty >= 5 && ty <= 19) {
            px(tx - 1, ty, PAL.b);
            px(tx + 1, ty, PAL.b);
            px(tx, ty - 1, PAL.b);
            px(tx, ty + 1, PAL.b);
          }
        }
      }
    }
    for (let j = 0; j < arrow.length; j++) {
      for (let i = 0; i < arrow[j].length; i++) {
        const ch = arrow[j][i];
        if (ch !== ".") {
          const ty = ay + j;
          if (ty >= 6 && ty <= 19) px(9 + i, ty, PAL[ch]);
        }
      }
    }

    // 下から追いかける送信ドット
    const py = 19 - Math.floor(((f % 16) / 16) * 3);
    if (py >= 16 && py <= 19) {
      px(11, py, PAL.c);
      px(12, py, PAL.C);
    }
    if (f % 16 < 10) post.push([7, 17, "#68c2ff"]);
    if ((f + 8) % 16 < 10) post.push([16, 17, "#68c2ff"]);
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
return ui_upload_progress_8bit;
},
function(){
const ui_link_copy_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    p: "#7f93b0", P: "#c8d6eb", W: "#ffffff",
    b: "#1a4e9e", B: "#2f82de", c: "#6ec4ff", C: "#d4f2ff",
    m: "#566b8f", M: "#9bb3d9", s: "#eaf3ff", Y: "#fff2a3"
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

  const backSheet = [
    "PPPPPPPPPP",
    "PPpppppPPP",
    "PPPPPPPPPP",
    "PPppppPPPP",
    "PPPPPPPPPP",
    "PPPPPPPPPP",
    "PPPPPPPPPP",
    "PPPPPPPPPP",
    "PPPPPPPPPP",
    "PPPPPPPPPP",
    "pppppppppp"
  ];
  const frontSheet = [
    "WWWWWWWWWW",
    "WccccccWWW",
    "WBBBBBBWWW",
    "WWWWWWWWWW",
    "WWpppppWWW",
    "WWWWWWWWWW",
    "WWppppWWWW",
    "WWWWWWWWWW",
    "WWpppppWWW",
    "WWWWWWWWWW",
    "pppppppppp"
  ];
  // 2輪の鎖リンクを明るくくっきり（斜めに重なった銀水色＋白穴抜きの輪）
  const linkA = [
    "..cCC.",
    ".cC..B",
    "cC...B",
    "cB...B",
    "BB..b.",
    ".bbb.."
  ];
  const linkB = [
    "..sSS.",
    ".sS..M",
    "sS...M",
    "sM...M",
    "MM..m.",
    ".mmm.."
  ];

  function scene(f) {
    const t = f % 24;
    const pop = t >= 2 && t <= 7;
    const fx = pop ? 7 : 6;
    const fy = pop ? 5 : 6;

    // 奥の書類シート
    art(3, 3, backSheet);

    // 手前の白い書類シート（上辺・左辺の暗色フチで奥と分離）
    for (let i = -1; i <= 10; i++) px(fx + i, fy - 1, K);
    for (let j = -1; j <= 11; j++) px(fx - 1, fy + j, K);
    art(fx, fy, frontSheet);

    // 鎖の土台をすっきり抜く（暗色の細フチのみ、穴は白/暗で潰れないよう透明 or 白抜き）
    const putLink = (cx, cy, rows) => {
      for (let j = 0; j < rows.length; j++) {
        for (let i = 0; i < rows[j].length; i++) {
          if (rows[j][i] !== ".") {
            if (i === 0 || rows[j][i - 1] === ".") px(cx + i - 1, cy + j, K);
            if (i === rows[j].length - 1 || rows[j][i + 1] === ".") px(cx + i + 1, cy + j, K);
            if (j === 0 || rows[j - 1][i] === ".") px(cx + i, cy + j - 1, K);
            if (j === rows.length - 1 || rows[j + 1][i] === ".") px(cx + i, cy + j + 1, K);
          }
        }
      }
      art(cx, cy, rows);
    };
    // 右下の2輪（穴が潰れないよう少し間を空けて配置し、真ん中の重なり棒を光らせる）
    putLink(15, 10, linkA);
    putLink(11, 14, linkB);
    // 2輪をつなぐ中央ブリッジ棒
    px(14, 15, PAL.W);
    px(15, 14, PAL.s);
    px(16, 13, PAL.C);

    // 鎖を斜めに走る光沢
    const sh = f % 28;
    if (sh >= 4 && sh <= 12) {
      const k = sh - 4;
      const gx = 12 + Math.floor(k * 0.85);
      const gy = 18 - Math.floor(k * 0.85);
      const idx = gy * S + gx;
      if (g[idx] && g[idx] !== K) g[idx] = PAL.W;
    }

    // きらめき
    if (f >= 9 && f <= 14) star(20, 9, "#ffffff", f === 11 || f === 12);
    if (f >= 28 && f <= 33) star(10, 20, "#fff2a3", f === 30 || f === 31);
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
return ui_link_copy_8bit;
},
function(){
const ui_filter_clear_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    d: "#123269", b: "#1c54a8", B: "#3082de", c: "#68c2ff", C: "#d4f2ff",
    r: "#8f1c2b", R: "#d92f3e", l: "#ff7272", h: "#ffc2c2", W: "#ffffff"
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
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const funnelRows = [
    ".dddddddddddd.",
    "CccccccccccccB",
    "cBBBBBBBBBBBBb",
    ".ccBBBBBBBBBb.",
    "..cCBBBBBBBb..",
    "...cCBBBBBb...",
    "....cCBBBb....",
    ".....cBBb.....",
    ".....cBBb.....",
    ".....cBBb.....",
    ".....cBBb.....",
    ".....cBBb.....",
    ".....cbb......"
  ];
  // 完璧な対称の白い「×」が入った7×7赤丸バッジ
  const xBadgeNormal = [
    ".llRRR.",
    "lWRRRWr",
    "lRWRWRr",
    "RRRWRRr",
    "RRWRWRr",
    "rWRRRWr",
    ".rrrrr."
  ];
  const xBadgePulse = [
    ".hhlll.",
    "hWRRRWh",
    "lRWRWRl",
    "lRRWRRl",
    "lRWRWRl",
    "RWWRWWR",
    ".RRRRr."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const tilt = Math.round(Math.sin(ph) * 0.9);
    const t = f % 24;
    const pulse = t >= 2 && t <= 8;

    // 軽く傾く青い漏斗（最大幅 x=3..17 → 外周 x=2..18）
    for (let j = 0; j < funnelRows.length; j++) {
      const shift = j < 4 ? (tilt > 0 ? 1 : 0) : j > 8 ? (tilt < 0 ? 1 : 0) : 0;
      const r = funnelRows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") px(4 + i - shift, 5 + j, PAL[ch]);
      }
    }

    // 脈打つ赤いバツ丸バッジ（x=14..20, y=12..18 → 外周 x=13..21, 最大幅20px以内）
    const bx = 14, by = pulse ? 11 : 12;
    const use = pulse ? xBadgePulse : xBadgeNormal;
    for (let j = 0; j < use.length; j++) {
      for (let i = 0; i < use[j].length; i++) {
        if (use[j][i] !== ".") {
          px(bx + i - 1, by + j, K);
          px(bx + i + 1, by + j, K);
          px(bx + i, by + j - 1, K);
          px(bx + i, by + j + 1, K);
        }
      }
    }
    art(bx, by, use);
    // パルス時も × の4隅を確実に白で維持
    if (pulse) {
      px(bx + 1, by + 1, PAL.W); px(bx + 5, by + 1, PAL.W);
      px(bx + 2, by + 2, PAL.W); px(bx + 4, by + 2, PAL.W);
      px(bx + 3, by + 3, PAL.W);
      px(bx + 2, by + 4, PAL.W); px(bx + 4, by + 4, PAL.W);
      px(bx + 1, by + 5, PAL.W); px(bx + 5, by + 5, PAL.W);
      post.push([20, 10, "#ff7272"]);
      if (t === 4 || t === 5) post.push([20, 9, "#ffffff"]);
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
return ui_filter_clear_8bit;
},
function(){
const ui_calendar_add_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    r: "#8f1c2b", R: "#d9323e", l: "#ff8c7a",
    p: "#a6b7cf", P: "#dfe8f5", W: "#ffffff",
    b: "#4a94de", B: "#a6d8ff",
    m: "#647594", M: "#e8f2ff",
    g: "#19703d", G: "#28a852", e: "#6be87b"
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

  const calRows = [
    ".llllllllllllll.",
    "RRRRRRRRRRRRRRRR",
    "RRrRRRRRRRRRRrRR",
    "rrrrrrrrrrrrrrrr",
    "WWWWWWWWWWWWWWWW",
    "WWppWppWWppWppWW",
    "WWWWWWWWWWWWWWWW",
    "WWppWppWWppWppWW",
    "WWWWWWWWWWWWWWWW",
    "WWppWppWWppWppWW",
    "WWWWWWWWWWWWWWWW",
    "PPPPPPPPPPPPPPPP",
    ".pppppppppppppp."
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
    const t = f % 24;
    const pop = t >= 2 && t <= 7;

    // 白いカレンダーと赤いヘッダー
    art(3, 5, calRows);

    // 上部の銀スパイラルリング2本
    for (const rx of [6, 14]) {
      px(rx, 3, PAL.M); px(rx + 1, 3, PAL.m);
      px(rx, 4, PAL.M); px(rx + 1, 4, PAL.m);
      px(rx, 5, PAL.M); px(rx + 1, 5, PAL.m);
      px(rx, 6, PAL.m); px(rx + 1, 6, PAL.m);
    }

    // 予定マスの強調（文字なし）
    px(5, 10, PAL.R); px(6, 10, PAL.r);
    const active = Math.floor(f / 12) % 4;
    const ax = [5, 8, 12, 15][active];
    px(ax, 12, PAL.B);
    px(ax + 1, 12, PAL.b);

    // 右下の緑プラス丸バッジ
    const bx = pop ? 13 : 14;
    const by = pop ? 11 : 12;
    const bd = pop ? plusBadgeBig : plusBadge;
    for (let j = 0; j < bd.length; j++) {
      for (let i = 0; i < bd[j].length; i++) {
        if (bd[j][i] !== ".") {
          px(bx + i - 1, by + j, K);
          px(bx + i + 1, by + j, K);
          px(bx + i, by + j - 1, K);
          px(bx + i, by + j + 1, K);
        }
      }
    }
    art(bx, by, bd);

    // きらめき
    if (t >= 3 && t <= 8) star(19, 9, "#ffffff", t === 5 || t === 6);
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
return ui_calendar_add_8bit;
},
function(){
const ui_user_add_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    b: "#1a4e9e", B: "#3082de", c: "#68c2ff", C: "#c7ecff",
    g: "#19703c", G: "#28a852", l: "#6be87b", h: "#d9ffbd", W: "#ffffff"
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

  const personHead = [
    ".cCBB.",
    "cCBBBB",
    "cBBBBb",
    "BBBBbb",
    ".bbbb."
  ];
  const personBody = [
    "...cbbbbb...",
    "..cCBBBBBbb.",
    ".cCBBBBBBBBb",
    "cBBBBBBBBBBb",
    "BBBBBBBBBBbb",
    "BBBBBBBBBBbb",
    ".bbbbbbbbbb."
  ];
  const plusNormal = [
    "..lG..",
    "..GG..",
    "llGGgg",
    "GGWWgg",
    "..Gg..",
    "..gg.."
  ];
  const plusPop = [
    "..hG..",
    "..lG..",
    "hlGGgg",
    "lGWWgg",
    "..lG..",
    "..gg.."
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph) > 0.45 ? -1 : 0;
    const t = f % 24;
    const pop = t >= 2 && t <= 7;

    // 左の青い人物シルエット
    art(3, 12 + bob, personBody);
    // 頭と肩の境目をくっきり
    for (let x = 6; x <= 11; x++) px(x, 11 + bob, K);
    art(6, 6 + bob, personHead);

    // 右の緑のプラス記号
    const py = pop ? 8 : 9;
    art(15, py, pop ? plusPop : plusNormal);
    if (pop) {
      px(17, py, PAL.W);
      px(15, py + 2, PAL.W);
    }

    // 光沢スイープ
    const sh = f % 24;
    if (sh >= 10 && sh <= 14) {
      px(17, py + (sh - 10), PAL.h);
    }

    // きらめき
    if (t >= 3 && t <= 8) star(20, 6, "#ffffff", t === 5 || t === 6);
    if (f >= 28 && f <= 33) star(14, 5, "#c7ecff", f === 30 || f === 31);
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
return ui_user_add_8bit;
},
function(){
const ui_user_group_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    b: "#1a4e9e", B: "#3082de", c: "#68c2ff", C: "#c7ecff",
    t: "#1f789e", T: "#36a8cc", s: "#7ae2f5", S: "#d4fbff", W: "#ffffff"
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
      post.push([x - 1, y, "#c7ecff"]);
      post.push([x + 1, y, "#c7ecff"]);
      post.push([x, y - 1, "#c7ecff"]);
      post.push([x, y + 1, "#c7ecff"]);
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

  const sideHead = [
    ".sT.",
    "sSTt",
    "sTTt",
    ".tt."
  ];
  const sideBody = [
    ".sTTt.",
    "sSTTTt",
    "sTTTTt",
    "TTTTtt",
    ".tttt."
  ];
  const mainHead = [
    ".cCBB.",
    "cCBBBB",
    "cBBBBb",
    "BBBBbb",
    ".bbbb."
  ];
  const mainBody = [
    "..cBBBbb..",
    ".cCBBBBbb.",
    "cCBBBBBBBb",
    "BBBBBBBBbb",
    "BBBBBBBBbb",
    ".bbbbbbbb."
  ];

  function drawSide(x, y, lit) {
    art(x, y + 5, sideBody);
    art(x + 1, y, sideHead);
    if (lit) {
      px(x + 2, y + 1, PAL.W);
      px(x + 1, y + 6, PAL.S);
      px(x + 2, y + 6, PAL.W);
    }
  }

  function scene(f) {
    const litL = f >= 4 && f <= 11;
    const litC = f >= 18 && f <= 26;
    const litR = f >= 32 && f <= 39;

    // 左右の水色メンバー（奥）
    drawSide(3, 8 - (litL ? 1 : 0), litL);
    drawSide(15, 8 - (litR ? 1 : 0), litR);

    // 中央の青いメンバー（手前・暗色フチで左右からくっきり分離）
    const cy = 6 - (litC ? 1 : 0);
    for (let j = 0; j < mainBody.length; j++) {
      for (let i = 0; i < mainBody[j].length; i++) {
        if (mainBody[j][i] !== ".") {
          px(7 + i - 1, cy + 6 + j, K);
          px(7 + i + 1, cy + 6 + j, K);
          px(7 + i, cy + 5 + j, K);
        }
      }
    }
    for (let j = 0; j < mainHead.length; j++) {
      for (let i = 0; i < mainHead[j].length; i++) {
        if (mainHead[j][i] !== ".") {
          px(9 + i - 1, cy + j, K);
          px(9 + i + 1, cy + j, K);
          px(9 + i, cy + j + 1, K);
        }
      }
    }
    art(7, cy + 6, mainBody);
    art(9, cy, mainHead);
    if (litC) {
      px(10, cy + 1, PAL.W);
      px(8, cy + 7, PAL.W);
      px(9, cy + 7, PAL.C);
    }

    // 左→中央→右と順にきらめく星
    if (litL) star(5, 5, "#ffffff", f === 7 || f === 8);
    if (litC) star(11, 3, "#ffffff", f === 21 || f === 22);
    if (litR) star(18, 5, "#ffffff", f === 35 || f === 36);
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
return ui_user_group_8bit;
},
function(){
const ui_volume_high_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    n: "#1a2547", N: "#314578", l: "#5e7bb5", h: "#b8d0ff",
    b: "#1a4e9e", B: "#2e82de", c: "#68c2ff", C: "#d4f5ff", W: "#ffffff"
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

  const speaker = [
    ".......lh",
    "......lhN",
    ".....lhNN",
    "lllllhNNN",
    "NNNNNNNNN",
    "NNNNNNNNN",
    "NNNNNNNNN",
    "NNNNNNNNn",
    "nnnnnNNnn",
    ".....nNnn",
    "......nnn",
    ".......nn"
  ];

  function scene(f) {
    const t = f % 24;
    const kick = t >= 2 && t <= 5 ? 1 : 0;
    art(3 - kick * 0.6, 6, speaker);
    if (kick) {
      for (let y = 7; y <= 16; y++) px(11, y, PAL.l);
    }

    // 3本の青い音波弧（内側→中央→外側へ順に点灯）
    const w1 = t >= 1 && t <= 7;
    const w2 = t >= 6 && t <= 13;
    const w3 = t >= 11 && t <= 19;

    const c1 = w1 ? PAL.C : PAL.B;
    const c2 = w2 ? PAL.C : PAL.B;
    const c3 = w3 ? PAL.C : PAL.B;

    // 1本目（内側）
    const x1 = 13 + (w1 ? 1 : 0);
    px(x1, 9, c1);
    px(x1 + 1, 10, w1 ? PAL.W : PAL.c);
    px(x1 + 1, 11, w1 ? PAL.W : PAL.c);
    px(x1 + 1, 12, w1 ? PAL.W : PAL.c);
    px(x1 + 1, 13, w1 ? PAL.W : PAL.c);
    px(x1, 14, PAL.b);

    // 2本目（中央）
    const x2 = 16 + (w2 ? 1 : 0);
    px(x2 - 1, 7, c2);
    px(x2, 8, c2);
    px(x2, 9, w2 ? PAL.W : PAL.c);
    px(x2 + 1, 10, w2 ? PAL.W : PAL.c);
    px(x2 + 1, 11, w2 ? PAL.W : PAL.c);
    px(x2 + 1, 12, w2 ? PAL.W : PAL.c);
    px(x2 + 1, 13, w2 ? PAL.W : PAL.c);
    px(x2, 14, c2);
    px(x2, 15, PAL.b);
    px(x2 - 1, 16, PAL.b);

    // 3本目（外側）
    const x3 = 19;
    px(x3 - 1, 5, c3);
    px(x3, 6, c3);
    px(x3 + 1, 7, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 8, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 9, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 10, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 11, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 12, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 13, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 14, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 15, w3 ? PAL.W : PAL.c);
    px(x3 + 1, 16, c3);
    px(x3, 17, PAL.b);
    px(x3 - 1, 18, PAL.b);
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
return ui_volume_high_8bit;
},
function(){
const ui_volume_low_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    n: "#1a2547", N: "#314578", l: "#5e7bb5", h: "#b8d0ff",
    b: "#1a4e9e", B: "#2e82de", c: "#68c2ff", C: "#d4f5ff", W: "#ffffff"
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

  const speaker = [
    ".........lh",
    "........lhN",
    ".......lhNN",
    "......lhNNN",
    "llllllhNNNN",
    "NNNNNNNNNNN",
    "NNNNNNNNNNN",
    "NNNNNNNNNNN",
    "NNNNNNNNNNN",
    "NNNNNNNNNNn",
    "nnnnnnNNnnn",
    ".......nNnn",
    "........nnn",
    ".........nn"
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const shift = pulse > 0.6 ? 1 : 0;

    // 少し大きめでバランス良い紺色のスピーカー本体
    art(4, 5, speaker);
    if (pulse > 0.7) {
      px(13, 6, PAL.h);
      px(14, 7, PAL.h);
    }

    // 1本だけの小さな青い音波弧（穏やかに脈打つ）
    const wx = 17 + shift;
    const hi = pulse > 0.65 ? PAL.W : pulse > 0.35 ? PAL.C : PAL.c;
    const mid = pulse > 0.5 ? PAL.c : PAL.B;
    px(wx, 9, mid);
    px(wx + 1, 10, hi);
    px(wx + 1, 11, hi);
    px(wx + 1, 12, hi);
    px(wx + 1, 13, hi);
    px(wx, 14, PAL.B);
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
return ui_volume_low_8bit;
}
]);
