window.pixelBatch("6341-8bit",[
function(){
const lantern_river_canal_8bit = (() => {
  // 提灯ともる石橋の運河　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI / 12;
    // 夕空と運河
    for (let y = 4; y <= 20; y++) {
      const cut = y === 4 || y === 20 ? 2 : y === 5 || y === 19 ? 1 : 0;
      const c = y < 7 ? "#2c3478" : y < 9 ? "#4a4698" : y < 11 ? "#8a5ca8" : y < 13 ? "#e8808c" : y < 17 ? "#2868b0" : "#1c4a8c";
      rect(3 + cut, y, 18 - cut * 2, 1, c);
    }
    art(16, 5, [".yy", "y..", ".yy"], { y: "#fff2a0" });
    px(6, 6, f % 16 < 8 ? "#ffffff" : "#8d96d0");
    px(11, 5, f % 16 < 8 ? "#8d96d0" : "#ffffff");
    // 石のアーチ橋
    art(3, 11, [
      ".....SSSSSSSS.....",
      "SSSSSsssssssssSSSS",
      "sdsssdddddddddsdss",
      "sssdd.......ddssss",
      "ssdd.........ddsds",
      "ssd...........dsss"
    ], { S: "#e4d8cc", s: "#a89aa4", d: "#746678" });
    // 欄干の提灯
    [6, 12, 18].forEach((x, i) => {
      const y = i === 1 ? 7 : 8;
      const glow = (f + i * 8) % 24 < 12;
      px(x, y - 1, K);
      rect(x - 1, y, 3, 3, "#e82c34");
      px(x, y + 1, glow ? "#fff27a" : "#ffb030");
      px(x - 1, y, "#ff6a50");
      px(x, y + 3, "#ffc83c");
    });
    // 水面に揺れる灯り
    for (let y = 16; y <= 19; y++) {
      [6, 12, 18].forEach((x, i) => {
        const w = Math.round(Math.sin(ph + y * 1.7 + i * 2) * 0.9);
        if ((y + Math.floor(f / 3) + i) % 3) px(x + w, y, (y + i) % 2 ? "#ffb030" : "#ff5c48");
      });
      const rx = 4 + ((y * 5 + Math.floor(f / 3)) % 15);
      px(rx, y, "#7cc4f0"); px(rx + 1, y, "#7cc4f0");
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
return lantern_river_canal_8bit;
},
function(){
const mossy_rune_pillar_8bit = (() => {
  // 苔むす光るルーン石柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(7, 3, [
      "....LL....",
      "..LLmmmm..",
      "LLmmmmmmGG",
      "mmhhhhmGmm",
      "mhSSSSSGmd",
      "GhSSSSSsdd",
      "SSSSSSSsdd",
      "SSSSSSSsdd",
      "SSSSSSSsdd",
      "SSSSSSSsdd",
      "mSSSSSSsdd",
      "mmSSSSSsdd",
      "mGSSSSSsdm",
      "GSSSSSSmmm",
      "SSSSSSsGmG"
    ], { h: "#d4d8e8", L: "#a8e44c", m: "#4ca434", G: "#24702c", S: "#a4a8bc", s: "#80849c", d: "#5c6078" });
    rect(5, 18, 14, 2, "#8c90a6");
    rect(5, 18, 14, 1, "#bcc0d2");
    rect(5, 19, 14, 1, "#646880");
    art(5, 17, ["mm..........m.", ".Lm.........mL", "..............", ], { L: "#a8e44c", m: "#4ca434" });
    // 下から順に灯る文字
    const runes = [
      [14, ["x.x", ".x.", "x.x"]],
      [10, ["xxx", ".x.", ".xx"]],
      [6, [".x.", "xxx", "x.x"]]
    ];
    runes.forEach(([y, rows], i) => {
      const u = (f - i * 12 + 48) % 48;
      const on = u < 20;
      const c = !on ? "#34507c" : u < 3 || u > 16 ? "#2ca8f0" : "#8cf8ff";
      art(10, y, rows, { x: c });
      if (on && u >= 4 && u < 12) { dot(9, y + 1, "#48c4ff"); dot(13, y + 1, "#48c4ff"); }
    });
    const k = f % 24;
    dot(k < 12 ? 5 : 4, 15 - Math.floor(k / 2), "#2ca8f0");
    dot(k < 12 ? 19 : 18, 9 - Math.floor(((k + 12) % 24) / 4), "#2ca8f0");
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
return mossy_rune_pillar_8bit;
},
function(){
const embroidered_denim_vest_8bit = (() => {
  // 花刺繍のデニムベスト　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.round(Math.sin(f * Math.PI / 24));
    art(4, 3, [
      "..ccc......ccc..",
      ".cBBcc....ccBBc.",
      ".BBbccc..cccbBB.",
      ".BBbbcc..ccbbBd.",
      ".BBBbbc..cbbBBd.",
      "..BBBbbccbbBBd..",
      ".BBBBBbccbBBBBd.",
      ".BBBBBBddBBBBBd.",
      "BBBBBBBddBBBBBBd",
      "BBBBBBBddBBBBBBd",
      "BBoBoBBddBBoBoBd",
      "BBBBBBBddBBBBBBd",
      "BBBBBBBddBBBBBBd"
    ], { c: "#8ab8ff", B: "#3062c8", b: "#2450a8", d: "#193478", o: "#f0a040" });
    // ゆれる裾
    art(4 + s, 16, [
      "BBBBBBBddBBBBBBd",
      "BoBoBoBddBoBoBod",
      "ddddddd..ddddddd"
    ], { B: "#3062c8", d: "#193478", o: "#f0a040" });
    const flower = (x, y) => art(x, y, [".y.", "yoy", ".y.", "g.."], { y: "#ffe23c", o: "#f06c18", g: "#48c460" });
    flower(5, 11);
    flower(15, 9);
    flower(14, 14);
    for (const y of [11, 14, 17]) { px(12, y, "#ffffff"); px(11, y, "#c4d0e8"); }
    const k = f % 24;
    if (k < 8) spark(12, 11 + Math.floor(f / 24) * 3, k < 2 || k > 5 ? 1 : 2, "#e8f4ff", "#ffffff");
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
return embroidered_denim_vest_8bit;
},
function(){
const hot_apple_cider_mug_8bit = (() => {
  // シナモン香る林檎サイダー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bob = Math.sin(f * Math.PI / 24) > 0 ? 1 : 0;
    // 取っ手
    art(16, 12, ["MMm.", "..Mm", "..Mm", "..mm", "mmm."], { M: "#e8785c", m: "#a83c38" });
    art(4, 10, [
      ".RRRRRRRRRRR.",
      "RaaaaaaaaaaaR",
      "RaaAAaaaaaaaR",
      "MRRRRRRRRRRRm",
      "MHMMMMMMMMmmm",
      "MHMMMMMMMMmmm",
      "MHMMMMMMMMmmm",
      "cccccccccccCC",
      "MMMMMMMMMMmmm",
      ".MMMMMMMMmmm.",
      "..mmmmmmmmm.."
    ], { R: "#ffc4a0", a: "#e88a14", A: "#ffc43c", M: "#d85a48", H: "#ff9478", m: "#a83c38", c: "#ffe8c4", C: "#d8b894" });
    // シナモン棒
    line(12, 11, 17, 5, "#c4702c");
    line(13, 11, 18, 5, "#7a381a");
    px(17, 5, "#f0a860"); px(18, 5, "#c4702c");
    // 浮かぶ輪切り林檎
    art(5, 8 + bob, [
      ".rrrrr.",
      "rffSffr",
      "rfSfSfr",
      ".rrrrr."
    ], { r: "#e82c38", f: "#fff2c0", S: "#8a4a18" });
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 24) % 48;
      const sx = 8 + k * 5, sy = 7 - Math.floor(u / 10);
      for (let j = 0; j < 3; j++) {
        const w = Math.round(Math.sin((j * 1.6) - f * Math.PI / 8 + k * 2) * 0.8);
        if (u < 40 && sy - j >= 2) dot(sx + w, sy - j, "#9c90bc");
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
return hot_apple_cider_mug_8bit;
},
function(){
const wooden_acrobat_toy_8bit = (() => {
  // 糸押し木製サーカス人形　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const push = (f >= 6 && f < 10) || (f >= 30 && f < 34) ? 1 : 0;
    // 丸い台座と押しボタン
    rect(8, 20, 8, 1 , push ? "#8a1c2c" : "#e8384c");
    rect(5, 17, 14, 1, "#ffd690");
    rect(4, 18, 16, 1, "#dc9848");
    rect(5, 19, 14, 1, "#a4602c");
    px(8, 18, "#ffd690"); px(15, 18, "#a4602c");
    const pal = { y: "#ffd23c", Y: "#e89418", s: "#ffd4a0", r: "#ec3448", R: "#a81830", b: "#2c74d8", w: "#ffffff", K: K, m: "#c43850" };
    const stand = [
      "....yy....",
      "...yyyY...",
      "..ssssss..",
      "s.sKssKs.s",
      "r.ssmmss.r",
      "rr.ssss.rr",
      ".rrrwwrrr.",
      "...rryRR..",
      "...rryRR..",
      "...bbbbb..",
      "...bb.bb..",
      "..KK...KK."
    ];
    const jump = [
      "s...yy...s",
      "r..yyyY..r",
      "rrssssssrr",
      ".rsKssKsr.",
      "..ssmmss..",
      "...ssss...",
      "...rwwr...",
      "...ryRR...",
      ".bbbbbbbb.",
      "bb......bb",
      "K........K"
    ];
    const hand = [
      "KK......KK",
      ".bb....bb.",
      "..bb..bb..",
      "...bbbb...",
      "...rryR...",
      "..rrryRR..",
      ".rssssssR.",
      ".rsKssKsR.",
      ".rssmmssR.",
      ".r.yyyY.R.",
      ".r..yy..R.",
      "ss......ss"
    ];
    let pose = stand, y = 5, x = 7;
    if (f >= 6 && f < 9) y = 6;
    else if (f >= 9 && f < 13) { pose = jump; y = f < 11 ? 4 : 3; }
    else if (f >= 13 && f < 28) { pose = hand; y = f < 15 ? 4 : 5; }
    else if (f >= 28 && f < 31) { pose = jump; y = 3; }
    else if (f >= 31 && f < 34) y = 6;
    art(x, y, pose, pal);
    if (f >= 16 && f < 24) {
      spark(5, 7, f < 18 || f > 21 ? 1 : 2, "#f2a814", "#ffe45c");
      spark(19, 11, f < 18 || f > 21 ? 1 : 0, "#f2a814");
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
return wooden_acrobat_toy_8bit;
},
function(){
const kayak_double_paddle_8bit = (() => {
  // 二枚羽のカヤックパドル　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 左右の傾きを長めに保ち、すばやく切り替える
    const ang = Math.max(-1, Math.min(1, Math.cos(f * Math.PI / 18) * 1.7)) * 0.74;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const cx = 11.5, cy = 11.5;
    const d = Math.min(7.4, 8.3 / ca - 3.4);
    line(cx - ca * d, cy - sa * d, cx + ca * d, cy + sa * d, "#7482ac");
    line(cx - ca * d, cy - sa * d - 1, cx + ca * d, cy + sa * d - 1, "#eef4ff");
    px(cx, cy, "#3c3c58"); px(cx + 1, cy + sa, "#3c3c58");
    px(cx, cy - 1, "#6a6a8c"); px(cx + 1, cy + sa - 1, "#6a6a8c");
    // 両端のブレード
    const blade = (dir, main, hi, lo) => {
      const bx = cx + dir * ca * d, by = cy + dir * sa * d - 0.3;
      for (let y = 1; y < 23; y++) {
        for (let x = 1; x < 23; x++) {
          const dx = x - bx, dy = y - by;
          const u = (dx * ca + dy * sa) / 3.8, v = (-dx * sa + dy * ca) / 2.7;
          if (u * u + v * v <= 1) px(x, y, v < -0.25 ? hi : v > 0.35 ? lo : main);
        }
      }
    };
    blade(-1, "#ff7a1c", "#ffb04c", "#c4440c");
    blade(1, "#ffd01c", "#fff27c", "#d88c08");
    // 水をかいた側のしぶき
    if (Math.abs(ang) > 0.4) {
      const dir = ang > 0 ? 1 : -1;
      const k = Math.floor(((f + 6) % 18) / 3) % 4;
      const bx = dir > 0 ? 14 : 9;
      const c = "#1c8ce0", l = "#6cccff";
      dot(bx - dir * (2 + k), 19 - k, c); dot(bx - dir * (2 + k), 18 - k, l);
      dot(bx - dir * (4 + k), 20 - Math.floor(k / 2), c);
      dot(bx - dir * (1 + k), 21, l); dot(bx - dir * (2 + k), 21, c); dot(bx - dir * (3 + k), 21, l);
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
return kayak_double_paddle_8bit;
},
function(){
const ceramic_owl_planter_8bit = (() => {
  // フクロウ形の陶器鉢飾り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.round(Math.sin(f * Math.PI / 24));
    // 頭からのぞく多肉植物
    art(7 + s, 3, [
      "....LL....",
      ".L..Lg..L.",
      ".LL.Lg.Lg.",
      "..LgLgLg.."
    ], { L: "#8ce45c", g: "#2c9448" });
    art(4, 7, [
      "bb..gLggLg....bb",
      "bbbRRRRRRRRRRbbb",
      ".bWWWWWWWWWWWGb.",
      ".WWWWWWWWWWWWGG.",
      "WWWWWWWWWWWWWWGG",
      "WWWWWWWWWWWWWWGG",
      "WWWWWWWWWWWWWWGG",
      "bBWWWWWWWWWWWWBb",
      "bBBWWWWWWWWWWBBb",
      "bBWWBWWBBWWBWWBb",
      ".WWBWBBWWBBWBGG.",
      "..WWWWWWWWWWGG..",
      "...GGGGGGGGGG..."
    ], { b: "#2458b8", B: "#5ca0f4", W: "#fdfaff", G: "#bcc0e0", R: "#64547c", L: "#8ce45c", g: "#2c9448" });
    // 大きな目
    for (const x of [5, 13]) {
      art(x, 9, [".bbbb.", "bwwwwb", "bwwwwb", "bwwwwb", ".bbbb."], { b: "#2c74e0", w: "#ffffff" });
      if (f >= 34 && f <= 37) rect(x + 1, 11, 4, 1, K);
      else { rect(x + 2, 10, 2, 3, K); px(x + 2, 10, "#ffffff"); }
    }
    art(11, 13, ["yo", "yo"], { y: "#ffc024", o: "#d06c10" });
    const k = f % 24;
    if (k < 7) spark(f < 24 ? 6 : 17, 16, k < 2 || k > 4 ? 1 : 2, "#ffd83c", "#ffffff");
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
return ceramic_owl_planter_8bit;
},
function(){
const wooden_clapper_blocks_8bit = (() => {
  // 音程の違う二連ウッドブロック　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const left = f < 18;
    const u = f % 18;
    const hit = u >= 3 && u < 6;
    const ly = left && hit ? 1 : 0, ry = !left && hit ? 1 : 0;
    // 台座
    rect(4, 19, 16, 2, "#7c8cb4");
    rect(4, 19, 16, 1, "#c4d0ec");
    rect(7, 18, 2, 1, "#56628a"); rect(15, 18, 2, 1, "#56628a");
    // 大きい低音ブロックと小さい高音ブロック
    art(3, 12 + ly, [
      ".HHHHHHH.",
      "HwwwwwwwL",
      "wKKKKKKwL",
      "wwwwwwwdL",
      "wwwwwwddd",
      ".ddddddd."
    ], { H: "#ffcc80", w: "#d8843c", d: "#94481c", L: "#ffe4ac", K: "#3c1814" });
    art(14, 13 + ry, [
      ".HHHHH.",
      "HwwwwwL",
      "wKKKKwL",
      "wwwwdww",
      ".ddddd."
    ], { H: "#f4a468", w: "#b8542c", d: "#742c18", L: "#ffc894", K: "#2c1010" });
    // ばち
    const lift = [3, 2, 1, 0, 0, 0, 1, 2, 3, 4, 5, 5, 5, 5, 5, 5, 4, 3][u];
    const tx = left ? 8 : 16;
    const tipY = (left ? 10 : 11) - lift + (hit ? 1 : 0);
    const swing = u >= 9 ? Math.round((u - 8) * (left ? 0.45 : -0.45)) : 0;
    const mx = tx + swing;
    line(12, 3, mx, tipY, "#f8d498");
    line(13, 3, mx + 1, tipY, "#c4884c");
    rect(mx - 1, tipY - 1, 3, 2, "#e8384c");
    px(mx - 1, tipY - 1, "#ff8c8c");
    // 青い音の輪
    if (u >= 3 && u < 13) {
      const r = u < 6 ? 3 : u < 9 ? 4 : 5;
      const c = u < 9 ? "#146ce8" : "#5cb8f8";
      const ox = left ? 8 : 16, oy = left ? 11 : 12;
      for (const [a, b] of [[-1, 0], [-0.92, -0.45], [-0.6, -0.85], [1, 0], [0.92, -0.45], [0.6, -0.85]]) {
        dot(ox + a * r, oy + b * r, c);
        dot(ox + a * (r + 1), oy + b * (r + 1), c);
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
return wooden_clapper_blocks_8bit;
},
function(){
const polished_tiger_eye_8bit = (() => {
  // 縞模様の虎目石原石　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const band = 11.5 + Math.sin(f * Math.PI / 24) * 7;
    const spans = [[9, 14], [7, 16], [6, 17], [5, 18], [4, 19], [3, 19], [3, 20], [3, 20], [3, 20], [4, 20], [4, 19], [5, 19], [5, 18], [6, 17], [8, 15]];
    const tones = [
      ["#4a2010", "#80400c", "#c8780c"],
      ["#8c480c", "#d88c14", "#ffd028"],
      ["#b86c0c", "#f8b41c", "#fff060"]
    ];
    spans.forEach(([a, b], j) => {
      const y = 5 + j;
      for (let x = a; x <= b; x++) {
        // うねる層の縞
        const w = Math.floor(y + Math.sin(x * 0.55) * 1.4 + x * 0.22);
        const t = [0, 1, 1, 2, 0, 1][((w % 6) + 6) % 6];
        const d = Math.abs(x - band + (y - 12) * 0.35);
        let c = tones[t][d < 1.1 ? 2 : d < 2.8 ? 1 : 0];
        if (d < 0.6 && t > 0) c = "#fffaa8";
        if (x >= b - 1 && y > 11 && d >= 2.8) c = "#381808";
        px(x, y, c);
      }
    });
    // 磨き面の稜線
    line(8, 7, 11, 5, "#ffe8a0");
    line(5, 10, 7, 8, "#ffd070");
    px(6, 11, "#ffffff"); px(9, 7, "#ffffff");
    const k = f % 24;
    if (k < 10) spark(f < 24 ? 16 : 7, f < 24 ? 8 : 15, k < 3 || k > 6 ? 1 : 2, "#fff6b0", "#ffffff");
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
return polished_tiger_eye_8bit;
},
function(){
const bamboo_soap_dish_8bit = (() => {
  // すのこ型の竹製石けん置き　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 竹のすのこ台
    rect(3, 15, 18, 1, "#f8e49c");
    for (let x = 3; x <= 20; x++) {
      const i = (x - 3) % 4;
      const c = i === 3 ? "#6a4418" : i === 0 ? "#f4d478" : i === 1 ? "#dcb04c" : "#b88830";
      rect(x, 16, 1, 3, c);
    }
    rect(3, 18, 18, 1, "#a87828");
    rect(4, 19, 3, 2, "#8c5c1c"); rect(17, 19, 3, 2, "#8c5c1c");
    // 桃色の丸石けん
    art(5, 9, [
      "...pppppppp...",
      ".ppPPPPppppp..",
      "pPPWWPpppppppp",
      "pPWpppppppppqq",
      "pppppppppppqqq",
      "qpppppppppqqqr",
      ".rqqqqqqqqqrr."
    ], { P: "#ffd4e4", W: "#ffffff", p: "#ff9cc0", q: "#ec6c9c", r: "#b8406c" });
    // ぽわんと浮かぶ泡
    const bubble = (x, y, r) => {
      const e = "#4c9ce0", i = "#e8fbff";
      if (r === 2) {
        for (const [a, b] of [[0, -1], [1, -1], [-1, 0], [-1, 1], [2, 0], [2, 1], [0, 2], [1, 2]]) dot(x + a, y + b, e);
        dot(x, y, "#ffffff"); dot(x + 1, y, i); dot(x, y + 1, i); dot(x + 1, y + 1, "#b4e4ff");
      } else {
        dot(x, y - 1, e); dot(x - 1, y, e); dot(x + 1, y, e); dot(x, y + 1, e); dot(x, y, "#ffffff");
      }
    };
    [[6, 8, 0], [15, 8, 16], [10, 7, 32]].forEach(([x, y, ph], i) => {
      const u = (f + ph) % 48;
      if (u >= 42) return;
      const bx = x + Math.round(Math.sin(u * Math.PI / 12 + i) * 0.8);
      const by = y - Math.floor(u / 9);
      bubble(bx, Math.max(3, by), u > 9 && u < 34 ? 2 : 1);
    });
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
return bamboo_soap_dish_8bit;
}
]);
