window.pixelBatch("9311-8bit",[
function(){
const stat_notebook_spiral_8bit = (() => {
  // リングノート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#151c33";
  const PAL = {
    L: "#6ba8ff",
    B: "#3373e0",
    d: "#1f49a6",
    s: "#16337a",
    W: "#ffffff",
    c: "#e6edf7",
    r: "#a6bad9",
    g: "#7b90b0",
    Y: "#f5cc58"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const book = [
    "...LLLLBBBBBBBBdd",
    "ccgLLBBBBBBBBBBdd",
    "...LLBBBBBBBBBBdW",
    "...LLBBYYYYYYBBdW",
    "ccgLLBBWWWWWWBBdW",
    "...LLBBccccccBBdW",
    "...LLBBBBBBBBBBdW",
    "ccgLLBBBBBBBBBBdW",
    "...LLBBBBBBBBBBdW",
    "...LLBBBBBBBBBBdW",
    "ccgLLBBBBBBBBBBdW",
    "...LLBBBBBBBBBBdW",
    "...LLBBBBBBBBBBdW",
    "ccgLLBBBBBBBBBBdW",
    "...LLBBBBBBBBBBdW",
    "...ssBBBBBBBBBdsW",
    "ccgsssssssssssWrW",
    "...WWWWWWWWWWWWW."
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const ox = 3;
    const oy = 3;

    // ベース描画
    for (let j = 0; j < book.length; j++) {
      const row = book[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, PAL[ch]);
      }
    }

    // 銀色スパイラルリングの穴
    for (const ry of [1, 4, 7, 10, 13, 16]) {
      px(ox + 3, oy + ry, PAL.s);
      px(ox + 1, oy + ry, PAL.W);
    }

    // 右上の表紙の角が軽くめくれて白い罫線ページが覗く
    const peel = Math.max(0, Math.sin(a - 0.6));
    const lvl = peel > 0.72 ? 3 : peel > 0.35 ? 2 : peel > 0.08 ? 1 : 0;
    if (lvl >= 1) {
      px(ox + 15, oy + 0, PAL.W);
      px(ox + 16, oy + 0, PAL.c);
      px(ox + 16, oy + 1, PAL.W);
      px(ox + 15, oy + 1, PAL.L);
    }
    if (lvl >= 2) {
      px(ox + 14, oy + 0, PAL.W);
      px(ox + 15, oy + 0, PAL.r);
      px(ox + 16, oy + 0, PAL.W);
      px(ox + 14, oy + 1, PAL.L);
      px(ox + 15, oy + 1, PAL.L);
      px(ox + 16, oy + 2, PAL.W);
      px(ox + 15, oy + 2, PAL.L);
    }
    if (lvl >= 3) {
      px(ox + 13, oy + 0, PAL.W);
      px(ox + 14, oy + 0, PAL.r);
      px(ox + 16, oy + 1, PAL.r);
      px(ox + 14, oy + 2, PAL.B);
      px(ox + 15, oy + 2, PAL.L);
      px(ox + 15, oy + 3, PAL.L);
      px(ox + 16, oy + 3, PAL.W);
    }

    // 青い表紙を斜めに滑る光沢バンド
    const sp = (f % 48);
    if (sp < 24) {
      const band = sp - 4;
      for (let j = 1; j < 15; j++) {
        const sx = ox + 4 + band - Math.floor(j * 0.5);
        if (sx >= ox + 4 && sx <= ox + 14) {
          const cur = g[(oy + j) * S + sx];
          if (cur === PAL.B || cur === PAL.L) px(sx, oy + j, "#92c4ff");
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_notebook_spiral_8bit;
},
function(){
const stat_crayon_box_8bit = (() => {
  // クレヨン箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261816";
  const PAL = {
    Y: "#f5c83d",
    l: "#ffe785",
    d: "#c98b1a",
    s: "#9c6412",
    R: "#e03d38"
  };
  const CRAYONS = [
    ["#ff7b7e", "#ee3840", "#b31b29"], // 赤
    ["#ffb366", "#f58025", "#bf4d13"], // 橙
    ["#fff39e", "#fae04b", "#c99f18"], // 黄
    ["#7ee692", "#2eb854", "#187a38"], // 緑
    ["#7fc4ff", "#2e7fed", "#184ba8"], // 青
    ["#cf94ff", "#9b4ce0", "#65269e"]  // 紫
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const boxRows = [
    "llYYYYYYYYYYYYYYdd",
    "lYYYYYYYYYYYYYYYdd",
    "lYRRYYRRYYRRYYRRdd",
    "lYYRRYYRRYYRRYYRdd",
    "lYYYYYYYYYYYYYYYdd",
    "lYYYYYYYYYYYYYYYdd",
    "ddYYYYYYYYYYYYddss",
    ".ssssssssssssssss."
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const ox = 3;

    // 6本の丸いクレヨンが左から右へ波打って上下
    for (let k = 0; k < 6; k++) {
      const [hi, mid, sh] = CRAYONS[k];
      const wave = Math.sin(a - k * 0.72);
      const lift = Math.round((wave + 1) * 0.95); // 0..2px
      const cx = ox + k * 3;
      const tipY = 5 - lift;

      // 先端（丸い三角）
      px(cx + 1, tipY, hi);
      px(cx + 0, tipY + 1, hi);
      px(cx + 1, tipY + 1, mid);
      px(cx + 2, tipY + 1, sh);

      // 胴体と濃い紙巻きの帯
      for (let y = tipY + 2; y <= 13; y++) {
        const stripe = y === tipY + 4 || y === tipY + 5;
        px(cx + 0, y, stripe ? mid : hi);
        px(cx + 1, y, stripe ? sh : mid);
        px(cx + 2, y, sh);
      }
    }

    // 黄色い紙箱（手前側がやや低いカーブカット）
    for (let j = 0; j < boxRows.length; j++) {
      const row = boxRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 左端・右端を少し高くして箱の立体感
        px(ox + i, 12 + j, PAL[ch]);
      }
    }
    // 左右の立ち上がりフラップ
    px(ox, 10, PAL.l);
    px(ox, 11, PAL.l);
    px(ox + 1, 11, PAL.Y);
    px(ox + 17, 10, PAL.d);
    px(ox + 17, 11, PAL.d);
    px(ox + 16, 11, PAL.d);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_crayon_box_8bit;
},
function(){
const stat_scissors_blue_8bit = (() => {
  // 青い工作ばさみ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#181d30";
  const PAL = {
    L: "#73baff",
    B: "#2b80f0",
    d: "#184ea8",
    W: "#ffffff",
    m: "#dce8f7",
    g: "#8095b5",
    Y: "#f5c84d",
    y: "#b8821b"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawLine(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= steps; k++) {
      const t = steps === 0 ? 0 : k / steps;
      px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), c);
    }
  }

  const loop = [
    ".LLBB.",
    "LBB.Bd",
    "LB...d",
    "BB...d",
    "dB..dd",
    ".dddd."
  ];

  function drawLoop(ox, oy) {
    for (let j = 0; j < loop.length; j++) {
      const row = loop[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, PAL[ch]);
      }
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const snip = Math.max(0, Math.sin(a) * 0.5 + 0.5);
    const open = snip > 0.68 ? 2 : snip > 0.3 ? 1 : 0;

    const hx1 = 3;
    const hy1 = 6 - (open === 2 ? 1 : 0);
    const hx2 = 7 + (open === 2 ? 1 : 0);
    const hy2 = 14;

    drawLoop(hx1, hy1);
    drawLoop(hx2, hy2);

    // 付け根の青いアーム
    drawLine(hx1 + 4, hy1 + 4, 10, 12, PAL.B);
    drawLine(hx1 + 4, hy1 + 5, 10, 13, PAL.d);
    drawLine(hx2 + 2, hy2, 11, 13, PAL.B);
    drawLine(hx2 + 3, hy2, 12, 13, PAL.d);

    // 上側の丸い銀の安全刃先
    const tip1X = open === 2 ? 17 : open === 1 ? 19 : 20;
    const tip1Y = open === 2 ? 3 : open === 1 ? 4 : 6;
    drawLine(11, 12, tip1X, tip1Y, PAL.m);
    drawLine(11, 11, tip1X - 1, tip1Y, PAL.W);
    drawLine(12, 12, tip1X, tip1Y + 1, PAL.g);

    // 下側の丸い銀の安全刃先
    const tip2X = 20;
    const tip2Y = open === 2 ? 12 : open === 1 ? 9 : 7;
    drawLine(11, 13, tip2X, tip2Y, PAL.g);
    drawLine(12, 12, tip2X - 1, tip2Y - 1, PAL.m);
    if (open === 0) {
      drawLine(12, 11, 19, 6, PAL.W);
    }

    // チョキッと閉じるときの光沢
    if (open === 0 && Math.cos(a) > 0.25) {
      const k = Math.floor((f % 18) / 3);
      px(13 + k, 11 - Math.floor(k * 0.7), PAL.W);
      if (k >= 2 && k <= 4) px(20, 5, PAL.W);
    }

    // 中央の金色の留め具
    px(11, 12, PAL.Y);
    px(11, 13, PAL.y);
    px(12, 12, PAL.y);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_scissors_blue_8bit;
},
function(){
const stat_stapler_red_8bit = (() => {
  // 赤いホッチキス　12fps・36コマ
  const S = 24, N = 36;
  const K = "#24141c";
  const PAL = {
    L: "#ff8580",
    R: "#e63b42",
    d: "#a61e2e",
    s: "#6e1425",
    W: "#fff5f5",
    m: "#d4e0f0",
    g: "#7b8eab",
    b: "#3e3c52"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function scene(f) {
    const t = f % N;
    // カチッと押し下がって戻る周期
    let press = 0;
    if (t >= 8 && t < 13) press = (t - 8) / 5;
    else if (t >= 13 && t < 18) press = 1;
    else if (t >= 18 && t < 24) press = 1 - (t - 18) / 6;

    const drop = Math.round(press * 2);
    const ox = 3;

    // ベース土台（底は濃いラバーと赤いフレーム）
    rect(ox + 0, 15, 18, 2, PAL.R);
    rect(ox + 0, 17, 18, 1, PAL.d);
    rect(ox + 1, 18, 16, 1, PAL.b);
    // 左端の銀色受け台（アンビル）
    rect(ox + 1, 14, 5, 1, PAL.m);
    px(ox + 1, 14, PAL.W);
    px(ox + 5, 14, PAL.g);
    // 右端のヒンジ支柱
    rect(ox + 15, 11, 3, 5, PAL.d);
    px(ox + 16, 12, PAL.g);
    px(ox + 16, 13, PAL.m);

    // 銀色の針ガイド（カバーの下に少し覗く）
    const railY = 12 + Math.floor(drop * 0.5);
    rect(ox + 2, railY, 13, 2, PAL.m);
    rect(ox + 2, railY + 1, 13, 1, PAL.g);
    px(ox + 3, railY, PAL.W);

    // 赤い上部カバー（右を支点に左が下がる）
    for (let i = 0; i < 18; i++) {
      const slope = Math.round(((17 - i) / 17) * (1 - press) * 2);
      const topY = (i < 2 ? 9 : i < 16 ? 8 : 9) + drop - (2 - slope);
      const h = i < 2 ? 2 : i < 15 ? 3 : 4;
      for (let j = 0; j < h; j++) {
        let col = PAL.R;
        if (j === 0 && i >= 1 && i <= 10) col = PAL.L;
        if (j === 0 && i >= 3 && i <= 6) col = PAL.W;
        if (j >= h - 1 || i >= 15) col = PAL.d;
        px(ox + i, topY + j, col);
      }
    }
    // 押し下げた瞬間の小さなカチッと光
    if (t >= 13 && t <= 17) {
      px(ox + 1, 13, PAL.W);
      if (t === 14 || t === 15) {
        px(ox + 0, 12, PAL.W);
        px(ox + 2, 11, PAL.L);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_stapler_red_8bit;
},
function(){
const stat_pen_case_zip_8bit = (() => {
  // ファスナー筆箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#17223a";
  const PAL = {
    L: "#a6e3ff",
    b: "#5cb6f0",
    d: "#2f80c4",
    s: "#1f538f",
    i: "#2c2842",
    W: "#ffffff",
    m: "#dbe6f5",
    g: "#7e92b0",
    Y: "#f5cb3d",
    y: "#c7901c",
    w: "#ebcaa2",
    P: "#ff85a2",
    R: "#eb3b46",
    r: "#ad1e2c"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pouch = [
    "..LLLLbbiiiiiiii..",
    ".LmWmWmWmiiiiiiiid",
    "Lsggggggssbbbbbbdd",
    "Lbbbbbbbbbbbbbbbdd",
    "Lbbbbbbbbbbbbbbbdd",
    "Lbbbbbbbbbbbbbbbdd",
    "dbbbbbbbbbbbbbbbdd",
    "dbbbbbbbbbbbbddddd",
    ".ddddddddssssssss."
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const bob1 = Math.sin(a) > 0.55 ? -1 : 0;
    const bob2 = Math.sin(a + Math.PI * 0.85) > 0.55 ? -1 : 0;
    const ox = 3;

    // 筆箱から顔を出す黄色い鉛筆（奥）
    const py = 4 + bob1;
    px(ox + 10, py, PAL.P);
    px(ox + 11, py, PAL.P);
    px(ox + 9, py + 1, PAL.m);
    px(ox + 10, py + 1, PAL.m);
    px(ox + 11, py + 1, PAL.g);
    px(ox + 9, py + 2, PAL.Y);
    px(ox + 10, py + 2, PAL.Y);
    px(ox + 11, py + 2, PAL.y);
    px(ox + 8, py + 3, PAL.Y);
    px(ox + 9, py + 3, PAL.Y);
    px(ox + 10, py + 3, PAL.y);
    px(ox + 8, py + 4, PAL.Y);
    px(ox + 9, py + 4, PAL.y);
    px(ox + 10, py + 4, PAL.y);
    px(ox + 7, py + 5, PAL.w);
    px(ox + 8, py + 5, PAL.Y);
    px(ox + 9, py + 5, PAL.y);
    px(ox + 7, py + 6, PAL.Y);
    px(ox + 8, py + 6, PAL.y);
    px(ox + 9, py + 6, PAL.y);

    // 隣から覗く赤いペン
    const ry = 5 + bob2;
    px(ox + 14, ry, PAL.W);
    px(ox + 15, ry, PAL.R);
    px(ox + 13, ry + 1, PAL.R);
    px(ox + 14, ry + 1, PAL.R);
    px(ox + 15, ry + 1, PAL.r);
    px(ox + 13, ry + 2, PAL.R);
    px(ox + 14, ry + 2, PAL.r);
    px(ox + 12, ry + 3, PAL.m);
    px(ox + 13, ry + 3, PAL.R);
    px(ox + 14, ry + 3, PAL.r);
    px(ox + 12, ry + 4, PAL.R);
    px(ox + 13, ry + 4, PAL.r);
    px(ox + 11, ry + 5, PAL.R);
    px(ox + 12, ry + 5, PAL.r);

    // 水色の布製ペンケース本体
    for (let j = 0; j < pouch.length; j++) {
      const row = pouch[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, 11 + j, PAL[ch]);
      }
    }

    // ファスナーの銀色の歯がきらりと光る
    const glintX = ox + 3 + Math.floor(((f % 24) / 24) * 5);
    px(glintX, 12, PAL.W);

    // ゆらりと揺れるファスナーの引き手
    const swing = Math.round(Math.sin(a * 1.0) * 1.2);
    px(ox + 8, 12, PAL.W);
    px(ox + 8, 13, PAL.m);
    px(ox + 8 + swing, 14, PAL.m);
    px(ox + 8 + swing, 15, PAL.W);
    px(ox + 8 + swing, 16, PAL.g);
    px(ox + 7 + swing, 15, PAL.g);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_pen_case_zip_8bit;
},
function(){
const stat_whiteboard_mini_8bit = (() => {
  // ミニホワイトボード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1a2236";
  const PAL = {
    W: "#ffffff",
    f: "#e6edf7",
    s: "#9fb0c9",
    d: "#5b6982",
    g: "#d4f2ff",
    h: "#aee6ff",
    B: "#2b7bf0",
    b: "#184ca8",
    E: "#db863b",
    e: "#343b52"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const board = [
    ".ffffffffffffffff.",
    "fWWWWWWWWWWWWWWWWs",
    "fWWWWWWWWWWWWWWWWs",
    "fWWWWWWWWWWWWWWWWs",
    "fWWWWWWWWWWWWWWWWs",
    "fWWWWWWWWWWWWWWWWs",
    "fWWWWWWWWWWWWWWWWs",
    "fWWWWWWWWWWWWWWWWs",
    "fWWWWWWWWWWWWWWWWs",
    "fWWWWWWWWWWWWWWWWs",
    "fEEeeeeeeeeeeBBBBs",
    "sEEEEEEEEbBBBBBBbs",
    "ssssssssssssssssss",
    "...dd........dd...",
    "...dd........dd...",
    ".ssssss....ssssss."
  ];

  function scene(f) {
    const ox = 3;
    const oy = 4;

    for (let j = 0; j < board.length; j++) {
      const row = board[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, PAL[ch]);
      }
    }

    // ペントレイのイレーザーと青いペンを整える
    px(ox + 1, oy + 10, PAL.e);
    px(ox + 2, oy + 10, PAL.e);
    px(ox + 3, oy + 10, PAL.e);
    px(ox + 4, oy + 10, PAL.e);
    px(ox + 1, oy + 11, PAL.E);
    px(ox + 2, oy + 11, PAL.E);
    px(ox + 3, oy + 11, PAL.E);
    px(ox + 4, oy + 11, PAL.E);
    px(ox + 5, oy + 10, PAL.W);
    px(ox + 6, oy + 10, PAL.W);
    px(ox + 7, oy + 10, PAL.W);
    px(ox + 5, oy + 11, PAL.s);
    px(ox + 6, oy + 11, PAL.s);
    px(ox + 7, oy + 11, PAL.s);
    px(ox + 8, oy + 10, PAL.W);
    px(ox + 9, oy + 10, PAL.B);
    px(ox + 10, oy + 10, PAL.B);
    px(ox + 11, oy + 10, PAL.B);
    px(ox + 12, oy + 10, PAL.B);
    px(ox + 13, oy + 10, PAL.b);
    px(ox + 14, oy + 10, PAL.b);
    px(ox + 8, oy + 11, PAL.s);
    px(ox + 9, oy + 11, PAL.s);
    px(ox + 10, oy + 11, PAL.s);
    px(ox + 11, oy + 11, PAL.s);
    px(ox + 12, oy + 11, PAL.s);
    px(ox + 13, oy + 11, PAL.s);
    px(ox + 14, oy + 11, PAL.s);

    // 白い板面を滑らかに横切る斜めの光の帯
    const t = f % N;
    if (t < 32) {
      const band = (t / 31) * 24 - 4;
      for (let j = 1; j <= 9; j++) {
        for (let i = 1; i <= 16; i++) {
          const dist = Math.abs(i + j * 0.65 - band);
          if (dist < 0.75) px(ox + i, oy + j, PAL.h);
          else if (dist < 1.85) px(ox + i, oy + j, PAL.g);
        }
      }
    }

    // 青いペンの小さな光沢
    if (t >= 18 && t <= 28) {
      px(ox + 10 + Math.floor((t - 18) / 4), oy + 10, PAL.g);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_whiteboard_mini_8bit;
},
function(){
const stat_memo_pad_ring_8bit = (() => {
  // 卓上メモ帳　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241724";
  const PAL = {
    R: "#d93644",
    r: "#991d2e",
    W: "#ffffff",
    c: "#dae5f2",
    l: "#a8bcd9",
    m: "#dce6f5",
    g: "#7d91b0",
    Y: "#f5cb3d",
    y: "#c7901c",
    w: "#ebcaa2",
    P: "#ff85a2",
    t: "#2f3342"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const ox = 3;
    const oy = 3;

    // 赤い表紙（縦開きメモ帳の台紙）
    for (let j = 1; j <= 17; j++) {
      for (let i = 0; i <= 13; i++) {
        px(ox + i, oy + j, (i >= 12 || j >= 16) ? PAL.r : PAL.R);
      }
    }

    // 上部の銀色スパイラルリング（5個）
    for (let k = 0; k < 5; k++) {
      const rx = ox + 1 + k * 3;
      px(rx, oy, PAL.m);
      px(rx, oy + 1, PAL.W);
      px(rx, oy + 2, PAL.g);
    }

    // 白い罫線ページ（下のシート）
    for (let j = 3; j <= 15; j++) {
      for (let i = 1; i <= 11; i++) {
        const isLine = (j === 6 || j === 9 || j === 12);
        px(ox + i, oy + j, isLine ? PAL.l : PAL.W);
      }
    }

    // 上の紙が下からひらりと軽くめくれる
    const lift = Math.max(0, Math.sin(a - 0.5));
    const curl = lift > 0.78 ? 4 : lift > 0.45 ? 3 : lift > 0.16 ? 2 : lift > 0.02 ? 1 : 0;
    if (curl >= 1) {
      for (let i = 1; i <= 11; i++) px(ox + i, oy + 15, PAL.c);
      for (let k = 0; k < curl; k++) {
        const rowY = oy + 15 - k;
        const left = ox + 1 + Math.max(0, 11 - curl * 2 - k);
        for (let x = left; x <= ox + 11; x++) {
          if (x === left) px(x, rowY, PAL.l);
          else if (k === curl - 1) px(x, rowY, PAL.W);
          else px(x, rowY, PAL.c);
        }
      }
      // めくれた下から少し見える罫線
      if (curl >= 2) {
        for (let i = 8; i <= 11; i++) px(ox + i, oy + 15, PAL.W);
        px(ox + 9, oy + 15, PAL.l);
        px(ox + 10, oy + 15, PAL.l);
      }
    }

    // 右下に添えられた短い黄色い鉛筆
    const pen = [
      "......PP",
      ".....PmP",
      "....YYmm",
      "...YYyy.",
      "..YYyy..",
      ".wYyy...",
      "wwy.....",
      "t......."
    ];
    const px0 = 12;
    const py0 = 11;
    for (let j = 0; j < pen.length; j++) {
      const row = pen[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(px0 + i, py0 + j, PAL[ch]);
      }
    }

    // リングに光沢が走る
    const gl = Math.floor((f % 24) / 4);
    if (gl < 5) px(ox + 1 + gl * 3, oy, PAL.W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_memo_pad_ring_8bit;
},
function(){
const stat_stamp_seal_8bit = (() => {
  // 木のスタンプ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#261714";
  const PAL = {
    L: "#edc487",
    w: "#c9884c",
    d: "#8a502c",
    s: "#5c331c",
    R: "#eb3d48",
    r: "#ad1f2e",
    P: "#ff7882",
    W: "#fff2f2",
    Y: "#ffe066"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function glint(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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

  const stamp = [
    "...LLww...",
    "..LLwwwd..",
    "..Lwwwdd..",
    "...wwdd...",
    "...Lwds...",
    "...Lwdd...",
    "..LLwwdd..",
    ".LLwwwwdd.",
    "LLwwwwwwdd",
    "Lwwwwwwwdd",
    "dsssssssdd",
    "RRRRRRRRrr",
    "rrrrrrrrrr"
  ];

  const starSmall = [
    "..R..",
    ".RRR.",
    "RRPRR",
    ".RRR.",
    "R...r"
  ];

  const starBig = [
    "...R...",
    "..RRR..",
    "RRWPWRR",
    ".RRPRR.",
    "..R.r..",
    ".R...r."
  ];

  function drawRows(ox, oy, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, PAL[ch]);
      }
    }
  }

  function scene(f) {
    const t = f % N;
    let hop = 0;
    if (t >= 4 && t < 12) hop = Math.round(Math.sin(((t - 4) / 8) * Math.PI) * 3);
    else if (t >= 24 && t < 30) hop = Math.round(Math.sin(((t - 24) / 6) * Math.PI) * 1);

    drawRows(4, 6 - hop, stamp);

    const sparkle = t >= 12 && t <= 22;
    drawRows(sparkle ? 14 : 15, sparkle ? 14 : 15, sparkle ? starBig : starSmall);

    if (t >= 13 && t <= 20) {
      const tw = (t % 2 === 0);
      glint(21, 13, tw ? PAL.Y : PAL.W);
      glint(14, 21, tw ? PAL.W : PAL.P);
      if (t >= 14 && t <= 18) {
        glint(17, 12, PAL.Y);
        glint(21, 17, PAL.W);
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
return stat_stamp_seal_8bit;
},
function(){
const stat_compass_draw_8bit = (() => {
  // 学習用コンパス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#161d33";
  const PAL = {
    L: "#73baff",
    B: "#2d7df0",
    d: "#184ca8",
    W: "#ffffff",
    m: "#dce8f7",
    g: "#7e92b3",
    Y: "#f5c83d",
    y: "#c7901c",
    w: "#ebcaa2",
    t: "#262b3b",
    A: "#66b8ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= steps; k++) {
      const t = steps === 0 ? 0 : k / steps;
      px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), c);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.sin(a);
    const spread = Math.round(sway * 1.4); // -1..1
    const pivotX = 11;
    const pivotY = 6;

    // 左の針の脚（銀色）
    const needleX = 6;
    const needleY = 18;
    line(pivotX - 1, pivotY + 1, needleX + 1, needleY - 3, PAL.m);
    line(pivotX, pivotY + 1, needleX + 2, needleY - 3, PAL.g);
    line(pivotX - 1, pivotY + 2, needleX + 2, needleY - 4, PAL.m);
    line(needleX + 1, needleY - 2, needleX, needleY, PAL.W);

    // 右の脚（青い固定具と短い黄色い鉛筆）
    const penX = 16 + spread;
    const penY = 18;
    line(pivotX + 1, pivotY + 1, penX - 1, penY - 5, PAL.m);
    line(pivotX + 2, pivotY + 1, penX, penY - 5, PAL.g);
    px(pivotX, pivotY + 2, PAL.m);
    px(pivotX + 1, pivotY + 2, PAL.g);

    // 鉛筆クランプと黄色い鉛筆
    px(penX - 2, penY - 6, PAL.B);
    px(penX - 1, penY - 6, PAL.L);
    px(penX, penY - 6, PAL.d);
    line(penX - 1, penY - 5, penX, penY - 2, PAL.Y);
    line(penX, penY - 5, penX + 1, penY - 2, PAL.y);
    px(penX, penY - 1, PAL.w);
    px(penX + 1, penY - 1, PAL.w);
    px(penX + 1, penY, PAL.t);

    // 上部の青い持ち手とヒンジ
    px(pivotX, 3, PAL.L);
    px(pivotX + 1, 3, PAL.B);
    px(pivotX, 4, PAL.B);
    px(pivotX + 1, 4, PAL.d);
    px(pivotX - 1, 5, PAL.L);
    px(pivotX, 5, PAL.B);
    px(pivotX + 1, 5, PAL.B);
    px(pivotX + 2, 5, PAL.d);
    px(pivotX - 1, 6, PAL.B);
    px(pivotX, 6, PAL.m);
    px(pivotX + 1, 6, PAL.g);
    px(pivotX + 2, 6, PAL.d);

    // 角度の小さな目盛りアーチ
    for (let x = pivotX - 2; x <= pivotX + 3; x++) {
      if (x === pivotX - 2 || x === pivotX + 3) px(x, 10, PAL.g);
      else px(x, 11, PAL.m);
    }

    // 描かれた青い弧がくるりと伸びる（画面内に収める）
    const arcCount = 3 + Math.floor(((Math.sin(a - 0.5) + 1) * 0.5) * 6);
    const arcPts = [
      [8, 19], [9, 20], [11, 20], [13, 20], [15, 20], [17, 19], [18, 18], [19, 17]
    ];
    for (let k = 0; k < Math.min(arcCount, arcPts.length); k++) {
      px(arcPts[k][0], arcPts[k][1], k % 2 === 0 ? PAL.A : PAL.L);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_compass_draw_8bit;
},
function(){
const stat_book_stand_8bit = (() => {
  // 青いブックエンド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#151b33";
  const PAL = {
    L: "#73baff",
    B: "#2c78ed",
    d: "#1a4aa6",
    W: "#e8f6ff",
    R: "#e03c48",
    r: "#9c1e2e",
    Y: "#f2be3d",
    y: "#bd841c",
    G: "#2da866",
    g: "#1b6e44",
    p: "#f7f0de",
    c: "#fff7de"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawBook(x, topY, w, h, mainC, shadeC, bandC, tilt) {
    // ページ天面（上部のクリーム色）
    for (let i = 1; i < w - 1; i++) px(x + i + tilt, topY, PAL.p);
    // 背表紙と側面
    for (let j = 1; j < h; j++) {
      const lean = j < h * 0.45 ? tilt : 0;
      for (let i = 0; i < w; i++) {
        let col = i === w - 1 ? shadeC : mainC;
        if (j === 3 || j === h - 3) col = bandC;
        px(x + i + lean, topY + j, col);
      }
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const tilt = Math.sin(a) > 0.5 ? -1 : 0;

    // 3冊のカラフルな本（赤・黄・緑）が心地よく揺れる
    drawBook(3, 5, 4, 13, PAL.R, PAL.r, PAL.Y, tilt);
    drawBook(7, 3, 5, 15, PAL.Y, PAL.y, PAL.c, tilt);
    drawBook(12, 6, 4, 12, PAL.G, PAL.g, PAL.c, tilt);

    // L字型の青い金属ブックエンド
    for (let y = 7; y <= 18; y++) {
      px(17, y, PAL.L);
      px(18, y, PAL.B);
      px(19, y, PAL.d);
    }
    for (let x = 3; x <= 20; x++) {
      px(x, 18, PAL.L);
      px(x, 19, x >= 18 ? PAL.d : PAL.B);
    }
    // 角の補強ディテール
    px(16, 17, PAL.B);
    px(16, 18, PAL.L);

    // 金属面を流れるきらめきハイライト
    const sp = (f % 36);
    if (sp < 20) {
      const sy = 7 + Math.floor((sp / 19) * 12);
      px(17, sy, PAL.W);
      if (sy <= 18) px(18, sy, PAL.L);
    }
    if (sp >= 16 && sp < 34) {
      const sx = 18 - Math.floor(((sp - 16) / 17) * 15);
      px(sx, 18, PAL.W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_book_stand_8bit;
}
]);
