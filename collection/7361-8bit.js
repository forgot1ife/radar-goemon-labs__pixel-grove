window.pixelBatch("7361-8bit",[
function(){
const rowing_coxswain_mega_8bit = (() => {
  // ボートの掛け声用小型拡声器　12fps・24コマ
  const S = 24, N = 24;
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

  const PAL = {
    R: "#e63c35",
    r: "#a81d25",
    H: "#ff907e",
    W: "#fffaf2",
    w: "#ccd6e6",
    M: "#691422",
    m: "#360a14"
  };

  function scene(f) {
    // 掛け声に合わせてわずかに弾むメガホン
    const kick = (f % 8 === 1 || f % 8 === 2) ? 1 : 0;
    const ox = 3;
    const oy = 5 - kick;

    art(ox, oy, [
      "........HHH..",
      "......HHWWWM.",
      "....HHWRRWMm.",
      "..HWWWRRMmmm.",
      "WWWRRWRRMmmm.",
      "wrrRRrRWMmmm.",
      ".wwRRRrrWMm..",
      "..wwrrrrrRM..",
      "...W..rrrr...",
      "..WW..w......",
      ".W..W........",
      ".W..W........",
      "..WW........."
    ], PAL);

    // 先端からテンポよく飛び出す三本の力強い青いリズム波
    const step = Math.floor(f / 2) % 3;
    const waves = [
      { pts: [[16, 7], [17, 8], [17, 9], [16, 10]] },
      { pts: [[18, 6], [19, 7], [19, 8], [19, 9], [18, 10]] },
      { pts: [[20, 5], [21, 6], [21, 7], [21, 8], [21, 9], [20, 10]] }
    ];
    waves.forEach((wv, idx) => {
      const active = (step === idx);
      const col = active ? "#1b7cf5" : (idx === 2 ? "#70c4ff" : "#3fa0ff");
      wv.pts.forEach(([x, y]) => {
        if (x <= 21 && y >= 2 && y <= 20) dot(x, y, col);
      });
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
return rowing_coxswain_mega_8bit;
},
function(){
const golden_gorse_thorny_twig_8bit = (() => {
  // 黄金の小花が密集するハリエニシダ　12fps・48コマ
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

  function blossom(cx, cy, f, idx) {
    const bounce = Math.round(Math.sin((f / N) * Math.PI * 2 + idx * 1.1) * 0.45);
    const y = cy + bounce;
    px(cx, y, "#ffe84a");
    px(cx + 1, y, "#f5b822");
    px(cx, y + 1, "#d98216");
    px(cx - 1, y, "#fff280");
    px(cx, y - 1, "#fff6a8");
    if ((f + idx * 5) % 24 < 3) dot(cx, y - 1, "#ffffff");
  }

  function scene(f) {
    // 濃い緑の棘枝（棘がはっきり見える分岐）
    const sway = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.55);
    const stem = [
      [4, 20], [5, 19], [6, 18], [7, 17], [8, 16], [9, 15], [10, 14],
      [11, 13], [12, 12], [13, 11], [14, 10], [15, 9], [16, 8], [17, 7]
    ];
    stem.forEach(([x, y], i) => {
      const dx = i > 7 ? sway : 0;
      px(x + dx, y, i < 4 ? "#425932" : "#25662d");
      px(x + dx, y + 1, "#1e4d25");
    });
    // 左上枝・上枝・右枝＋鋭い棘
    [[9, 14], [8, 13], [7, 12], [6, 11], [5, 10]].forEach(([x, y], i) => px(x + (i > 2 ? sway : 0), y, "#2d6e35"));
    [[11, 12], [11, 10], [11, 8], [12, 6]].forEach(([x, y], i) => px(x + (i > 1 ? sway : 0), y, "#3d873b"));
    [[11, 14], [13, 14], [15, 13], [17, 13]].forEach(([x, y]) => px(x, y, "#25662d"));
    // 特徴的な緑の棘
    px(4, 16, "#4fa345");
    px(8, 18, "#4fa345");
    px(13, 16, "#4fa345");

    // 有機的に重なり合う黄色の蝶形小花群
    const flowers = [
      [15 + sway, 4],
      [18 + sway, 6],
      [12 + sway, 5],
      [15 + sway, 8],
      [9 + sway, 8],
      [6 + sway, 9],
      [7, 13],
      [12, 11],
      [16, 11],
      [18, 13],
      [14, 15],
      [10, 15]
    ];
    flowers.forEach(([x, y], idx) => blossom(x, y, f, idx));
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
return golden_gorse_thorny_twig_8bit;
},
function(){
const fluorite_banded_slice_8bit = (() => {
  // 紫と緑の縞が美しい蛍石板　12fps・48コマ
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

  const PAL = {
    P: "#8d52d4",
    p: "#5c2e9c",
    W: "#f4f6ff",
    T: "#34c9b8",
    t: "#1a8f8c",
    M: "#78f5dc",
    d: "#223f54",
    D: "#3c1f5e"
  };

  const HEX = [
    "........PPW...",
    "......PPPWWTT.",
    "....ppppWWTTMM",
    "..ppppPWWTTMMW",
    ".pppPPWWTTMMWW",
    ".ppPPWWTTMMWWP",
    ".pPPWWTTMMWWPP",
    ".PPWWTTMMWWPPp",
    ".PWWTTMMWWPPpp",
    ".WWTTMMWWPPppp",
    ".WTTMMWWPPppd.",
    ".TTMMWWPPppdD.",
    "..MMWWPPppdD..",
    "...WWPPppdD...",
    "....PPppdD....",
    ".....ppdD.....",
    "......dD......"
  ];

  function scene(f) {
    // 鮮やかな紫・青緑・白の直線帯の六角スライス鉱石
    art(5, 4, HEX, PAL);

    // 色の帯に沿って澄んだ結晶光沢がゆっくり横切る
    const sweep = (f / N) * 28 + 6;
    HEX.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = 5 + i;
        const y = 4 + j;
        const dist = Math.abs((x + y) - sweep);
        if (dist < 0.7) px(x, y, "#ffffff");
        else if (dist < 1.35) px(x, y, "#dcfcff");
      }
    });

    // 結晶面のきらめき
    const gl = f % 24;
    if (gl < 3) dot(10, 8, "#ffffff");
    if (gl >= 12 && gl < 15) dot(15, 12, "#e8fff9");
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
return fluorite_banded_slice_8bit;
},
function(){
const desktop_telegraph_printer_8bit = (() => {
  // 細い紙帯を打ち出すテレタイプ機　12fps・24コマ
  const S = 24, N = 24;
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

  const PAL = {
    G: "#589c78",
    g: "#336950",
    d: "#1d4034",
    H: "#88c99e",
    P: "#f7edd4",
    p: "#d4c3a0",
    S: "#c8d2de",
    s: "#8692a6",
    k: "#2a2836",
    Y: "#ffe066"
  };

  function scene(f) {
    // 印字時のわずかなリズム
    const tick = (f % 4 === 1) ? 1 : 0;

    // 上部の紙ロールと濃い緑の金属筐体
    art(3, 4, [
      "...PPpP.....",
      "..PPpPPP....",
      ".HHHHHHHH...",
      "HGGGGGGGGg..",
      "Ggggggggggd.",
      "GgSSSSSSggd.",
      "Ggskskskggd.",
      "GGGGGGGGGGd.",
      "Gdkdkdkdkdd.",
      "Gdkdkdkdkdd.",
      "Ggggggggggd.",
      "gddGGGGGddg.",
      ".dd.....dd.."
    ], PAL);

    // 印字ランプの点滅
    const lamp = f % 6 < 3;
    dot(10, 9, lamp ? "#ff7b5c" : "#782b24");
    dot(12, 9, (tick === 1) ? PAL.Y : "#6e5c24");

    // 横から真っ直ぐカタカタと伸びるクリーム色の紙テープ
    const ext = Math.floor((f % 24) / 4); // 0..5
    const len = 4 + (ext < 4 ? ext : 3);
    for (let i = 0; i < len; i++) {
      const tx = 14 + i;
      px(tx, 10, PAL.P);
      px(tx, 11, PAL.P);
      px(tx, 12, PAL.p);
      // 印字に合わせて送られる穴ドット
      if ((i + Math.floor(f / 2)) % 2 === 0) px(tx, 11, "#332e38");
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
return desktop_telegraph_printer_8bit;
},
function(){
const spiral_coil_binding_comb_8bit = (() => {
  // 製本用の青い螺旋リング綴じ具　12fps・48コマ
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

  function scene(f) {
    // 透け感のある5つの青い螺旋リングを斜めに配置
    const sweeps = 420;
    const turns = 4.6;
    const sheenPos = (f / N) * turns;

    // 先に奥側（濃い青の細い輪）を描く
    for (let i = 0; i <= sweeps; i++) {
      const t = (i / sweeps) * turns;
      const ang = t * Math.PI * 2;
      const z = Math.sin(ang);
      if (z >= 0) continue;
      const u = (t - turns / 2) * 3.15;
      const v = Math.cos(ang) * 4.4;
      const x = 11.5 + u * 0.85 + v * 0.52;
      const y = 11.5 - u * 0.52 + v * 0.85;
      px(x, y, "#174b9e");
    }

    // 手前側（鮮やかな水色の細い輪＋白い光沢移動）
    for (let i = 0; i <= sweeps; i++) {
      const t = (i / sweeps) * turns;
      const ang = t * Math.PI * 2;
      const z = Math.sin(ang);
      if (z < 0) continue;
      const u = (t - turns / 2) * 3.15;
      const v = Math.cos(ang) * 4.4;
      const x = 11.5 + u * 0.85 + v * 0.52;
      const y = 11.5 - u * 0.52 + v * 0.85;
      const dist = Math.abs(t - sheenPos);
      let col = "#2ca4ff";
      if (z > 0.65) col = "#63dcff";
      if (dist < 0.35) col = "#ffffff";
      else if (dist < 0.72) col = "#c4f6ff";
      px(x, y, col);
    }

    // 光沢の小さなハイライト
    if (f % 16 === 0 || f % 16 === 1) dot(11, 11, "#ffffff");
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
return spiral_coil_binding_comb_8bit;
},
function(){
const hand_shadow_bird_8bit = (() => {
  // 両手で作る影絵の羽ばたく鳥　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    L: "#ffd4b2",
    M: "#eda278",
    D: "#bd6d4a",
    S: "#854029",
    k: "#4a221c"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  // 右側の4本指（各指先に小さな切り込みを入れて翼の指を明確に分離）
  const wingMidR = [
    "...LL.L.",
    "..LMMLL.",
    ".LMDkMMD",
    "LMD.LMM.",
    "MMDkMDS.",
    ".DDkDD..",
    "..DSSS.."
  ];
  const wingUpR = [
    ".....LL.",
    "...LLMM.",
    "..LMMkD.",
    ".LMD.LMD",
    "LMMkMMD.",
    ".DDkMDS.",
    "..DSSS.."
  ];
  const wingDownR = [
    "........",
    "..LL.L..",
    ".LMMLLD.",
    "LMDkMMD.",
    "MMDkMDS.",
    ".DDkDD..",
    "..DkSS.."
  ];

  // 親指を絡ませた中央の両手
  const center = [
    ".LL.LL.",
    "LMMkMML",
    "LMkDkML",
    "MMkMkMM",
    "DMMkMMD",
    "DDkDkDD",
    ".DSkSD.",
    ".SSkSS.",
    "..SSS.."
  ];

  function drawWing(w, dy, tipDy) {
    for (let j = 0; j < w.length; j++) {
      for (let i = 0; i < w[j].length; i++) {
        const ch = w[j][i];
        if (ch === ".") continue;
        const c = pal[ch];
        const yOff = i >= 4 ? tipDy : 0;
        px(13 + i, dy + j + yOff, c);
        px(10 - i, dy + j + yOff, c);
      }
    }
  }

  function scene(f) {
    const phase = (f / N) * Math.PI * 2;
    const flap = Math.sin(phase);
    const bodyBob = flap > 0.5 ? 1 : flap < -0.5 ? -1 : 0;
    const wy = 7 + bodyBob;
    const w = flap > 0.32 ? wingUpR : flap < -0.32 ? wingDownR : wingMidR;
    const tipDy = flap > 0.35 ? -1 : flap < -0.35 ? 1 : 0;

    drawWing(w, wy, tipDy);
    art(8, 9 + bodyBob, center, pal);

    // 親指の明るい丸み
    px(10, 10 + bodyBob, "#ffd4b2");
    px(13, 10 + bodyBob, "#ffd4b2");
    px(11, 11 + bodyBob, "#eda278");
    px(12, 11 + bodyBob, "#eda278");

    // 羽ばたきの軽快な動き線
    if (flap > 0.55) {
      dot(3, 4, "#b88268");
      dot(20, 4, "#b88268");
    } else if (flap < -0.55) {
      dot(3, 17, "#b88268");
      dot(20, 17, "#b88268");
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
return hand_shadow_bird_8bit;
},
function(){
const vintage_mobile_coffee_van_8bit = (() => {
  // 側面窓が開く水色の珈琲ワゴン車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    L: "#8be4f5",
    C: "#45b8d8",
    D: "#2380a8",
    N: "#1c4a6e",
    W: "#fff8ec",
    G: "#cceef8",
    g: "#6ba2ba",
    S: "#494d66",
    s: "#2c2e40",
    R: "#e85d52",
    Y: "#ffd966",
    B: "#8f563b",
    b: "#5c3322",
    T: "#c9d4e0",
    t: "#8e9eb0"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const van = [
    ".........WWWW.....",
    ".........WbbWW....",
    "..........WW.W....",
    ".....LLLLLLLLLLL..",
    "....LLCCCCCCCCCLL.",
    "...LgGGNWRWWRWWRN.",
    "...LGGgNssssssssN.",
    "...LGGgNsWTWBsTsN.",
    "...LCCCNsWBBsTTsN.",
    "..LLCCCBBBBBBBBBC.",
    ".YLCCCCCCDCCCDCCC.",
    ".TLCCCCsTssCCsTss.",
    ".tDNNNNsSTsNNsSTs.",
    "........ss....ss.."
  ];

  function scene(f) {
    const hop = (f === 12 || f === 13 || f === 36 || f === 37) ? -1 : 0;
    const vy = 7 + hop;

    art(3, vy, van, pal);

    // 地面の影
    for (let x = 4; x <= 19; x++) {
      dot(x, 21, x >= 5 && x <= 18 ? "#3a3248" : "#6c647a");
    }

    // 跳ね上げ窓の紅白オーニングがわずかに揺れる
    if (f % 24 >= 10 && f % 24 <= 15) {
      px(11, vy + 5, "#fff8ec");
      px(12, vy + 5, "#e85d52");
      px(14, vy + 5, "#fff8ec");
      px(15, vy + 5, "#e85d52");
      px(17, vy + 5, "#fff8ec");
    }

    // ヘッドライトのきらり
    if (f % 48 >= 20 && f % 48 <= 25) {
      px(4, vy + 10, "#fff8ec");
      px(4, vy + 11, "#ffd966");
    }

    // 屋根飾りコーヒーカップから昇る香ばしい湯気
    for (let k = 0; k < 4; k++) {
      const step = (k + Math.floor(f / 3)) % 5;
      if (step >= 3) continue;
      const sx = 13 + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12) * 0.8);
      const sy = vy - 1 - k;
      dot(sx, sy, k < 2 ? "#c2d0de" : "#8ea4ba");
    }
    for (let k = 0; k < 3; k++) {
      const step = (k + Math.floor((f + 12) / 4)) % 5;
      if (step >= 3) continue;
      const sx = 15 + Math.round(Math.cos(k * 1.2 + f * Math.PI / 12) * 0.6);
      const sy = vy - 1 - k;
      dot(sx, sy, "#a7b7c8");
    }

    // タイヤのハブ微動
    if (f % 8 < 4) {
      px(11, vy + 12, "#ffffff");
      px(17, vy + 12, "#ffffff");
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
return vintage_mobile_coffee_van_8bit;
},
function(){
const plaza_misting_arch_gate_8bit = (() => {
  // 涼しい霧が舞う公園のミスト門　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    L: "#a8ecff",
    C: "#4ec2e8",
    D: "#1f78a8",
    B: "#18466e",
    G: "#d9f6ff",
    W: "#ffffff",
    S: "#5d687d",
    s: "#3b4254",
    d: "#272b3b",
    N: "#2a445e"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const arch = [
    ".......CCCC.......",
    ".....CLGGGGDC.....",
    "...LLLCGWWGDCLL...",
    "..LLC..BBBB..CDL..",
    ".LLC..........CDL.",
    ".NN............NN.",
    ".CD............CD.",
    ".CD............CD.",
    "LCD............CDL",
    "LCD............CDL",
    ".CD............CD.",
    ".CD............CD.",
    ".CD............CD.",
    ".NN............NN.",
    ".CD............CD.",
    "LSSL..........LSSL",
    "sSss..........sSss",
    "dddd..........dddd"
  ];

  // ミスト粒のシード（アーチ内側からふわりと降り注ぐ）
  const drops = [
    [6, 0, 1], [8, 4, 0], [10, 2, 1], [12, 6, 0], [14, 1, 1], [16, 5, 0], [17, 3, 1],
    [7, 7, 0], [9, 10, 1], [11, 8, 0], [13, 11, 1], [15, 9, 0],
    [6, 13, 1], [10, 14, 0], [12, 12, 1], [14, 15, 0], [17, 13, 1]
  ];

  function scene(f) {
    art(3, 3, arch, pal);

    // 上部のミスト表示灯が涼しく脈打つ
    const pulse = (f % 24) < 12;
    px(10, 5, pulse ? "#ffffff" : "#a8ecff");
    px(13, 5, pulse ? "#a8ecff" : "#ffffff");
    px(11, 4, pulse ? "#a8ecff" : "#ffffff");
    px(12, 4, pulse ? "#ffffff" : "#a8ecff");

    // ノズル位置から出る細かな霧粒（白背景でも見える水色＆白のコントラスト）
    for (let i = 0; i < drops.length; i++) {
      const [bx, start, bright] = drops[i];
      const yOff = ((start + Math.floor(f / 2)) % 13);
      const y = 7 + yOff;
      if (y > 20) continue;
      // アーチの上隅に被らないように調整
      if (y <= 9 && (bx < 7 || bx > 16)) continue;
      const sway = Math.round(Math.sin((f + i * 7) * Math.PI / 12) * 0.65);
      const x = Math.max(6, Math.min(17, bx + sway));
      dot(x, y, yOff < 4 ? (bright ? "#82d8f5" : "#4ec2e8") : (bright ? "#b4e8fc" : "#78c8ea"));
    }

    // 下部の涼しい霧だまり
    const drift = Math.floor(f / 8) % 2;
    dot(8 + drift, 20, "#a8dcf0");
    dot(11 - drift, 19, "#78c8ea");
    dot(14 + drift, 20, "#a8dcf0");
    dot(15 - drift, 18, "#c2ecfc");
    dot(9, 17, "#9cdcf5");
    dot(13, 17, "#c2ecfc");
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
return plaza_misting_arch_gate_8bit;
},
function(){
const electric_soup_blender_8bit = (() => {
  // 加熱調理するスリムスープ家電　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    W: "#fbfcff",
    L: "#dce5f2",
    M: "#b2c0d4",
    D: "#7b8ba3",
    S: "#475166",
    s: "#2d3445",
    B: "#42b8ff",
    b: "#1d6fb8",
    C: "#a8e8ff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  // 右側のループハンドルに明確な隙間を開け、左上に小さな注ぎ口を付けたスリム家電
  const body = [
    "....MMLLLLMM..",
    "...DWWWWWWLMD.",
    ".LLWWWWWWWWMD.",
    "..WWbbbbbbWMDD",
    "..WWbCCBBbWM.M",
    "..WWDDDDDDWM.M",
    "..WWWWWWLLWM.M",
    "..WWWWWWLLWM.M",
    "..WWWWWWLLWM.M",
    "..MLLLLLLMDM.M",
    "..MLLLLLLMDM.M",
    "..MDDLLDDMDM.M",
    "..MSSSSSSSMMMM",
    "..MsssssssMM..",
    "..MsssssssM..."
  ];

  function scene(f) {
    const stir = (f >= 6 && f <= 20) || (f >= 30 && f <= 42);
    const jx = stir ? (f % 2 === 0 ? 1 : 0) : 0;

    art(4 + jx, 6, body, pal);

    // 地面影
    for (let x = 6; x <= 15; x++) dot(x, 21, "#464257");

    // 調理中にきらめく青い表示灯
    const led = stir && (f % 4 < 2);
    px(9 + jx, 10, led ? "#ffffff" : "#a8e8ff");
    px(10 + jx, 10, led ? "#a8e8ff" : "#42b8ff");
    px(11 + jx, 10, led ? "#42b8ff" : "#1d6fb8");

    // ステンレスの縦ハイライト＆目盛りドット
    px(6 + jx, 12, "#ffffff");
    px(6 + jx, 13, "#ffffff");
    px(11 + jx, 13, "#7b8ba3");
    px(11 + jx, 15, "#7b8ba3");

    // 上部から昇る甘い湯気
    for (let k = 0; k < 4; k++) {
      const st = (k + Math.floor(f / 3)) % 5;
      if (st >= 3) continue;
      const sx = 10 + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12) * 0.8);
      dot(sx, 5 - k, k < 2 ? "#b6c2d6" : "#8b9ab5");
    }
    for (let k = 0; k < 4; k++) {
      const st = (k + Math.floor((f + 10) / 4)) % 5;
      if (st >= 3) continue;
      const sx = 13 + Math.round(Math.cos(k * 1.1 + f * Math.PI / 12) * 0.8);
      dot(sx, 5 - k, k < 2 ? "#ccd6e6" : "#9aa8c2");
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
return electric_soup_blender_8bit;
},
function(){
const mikan_daifuku_half_8bit = (() => {
  // みかん丸ごとの断面フルーツ大福　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    W: "#fffdf8",
    C: "#efe6d8",
    c: "#cfc1ad",
    B: "#e6d5b8",
    O: "#ff8510",
    o: "#e0550b",
    Y: "#ffbd38",
    y: "#fff0a0",
    P: "#fff8eb"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  // みずみずしい大きな橙色のみかん断面と細い1px放射房線
  const normal = [
    "......WWWWWW......",
    "....WWWWWWWWWW....",
    "...WWCCCCCCCCWW...",
    "..WWCBBPPPPBBCWW..",
    ".WWCBPOOPPPOPBCWW.",
    ".WCBYOYYPOPOOBCWW.",
    "WWCBPOOPOPOOOPBCWW",
    "WCBYOOOPOPOOOYPBCW",
    "WCBPPPPPWPPPPPPBCW",
    "WCBoOOOPOPOOOooBCW",
    "WWCBPOOPOPOOOPBCWW",
    ".WCBoOOoPoOOooBCW.",
    ".WWCBPoooPooPBCWW.",
    "..WWCBBPPPPBBCWW..",
    "...WWCccccccCWW...",
    "....WWCCCCCCWW....",
    "......cccccc......"
  ];

  const squish = [
    ".....WWWWWWWW.....",
    "...WWWWWWWWWWWW...",
    "..WWCCCCCCCCCCWW..",
    ".WWCBBPPPPPPBBCWW.",
    "WWCBYOYYPOPOOOPBCW",
    "WCBYOOOPOPOOOYPBCW",
    "WCBPOOOPOPOOOOPBCW",
    "WCBPPPPPWPPPPPPBCW",
    "WCBoOOOPOPOOOooBCW",
    "WWCBPOOPOPOOOPBCWW",
    ".WCBoOOoPoOOooBCW.",
    ".WWCBPoooPooPBCWW.",
    "..WWCBBPPPPBBCWW..",
    "...WWCccccccCWW...",
    "....WWCCCCCCWW....",
    ".....cccccccc....."
  ];

  function scene(f) {
    const ph = f % 24;
    const isSquish = ph >= 10 && ph <= 13;
    const lift = ph === 16 || ph === 17 ? -1 : 0;

    if (isSquish) {
      art(3, 5, squish, pal);
    } else {
      art(3, 4 + lift, normal, pal);
    }

    // 地面の影
    for (let x = 7; x <= 16; x++) {
      dot(x, 21, x >= 8 && x <= 15 ? "#5a4a5e" : "#807082");
    }

    // 果肉のきらり光沢
    const gl = f % 16;
    const oy = isSquish ? 1 : lift;
    if (gl < 5) {
      px(9, 10 + oy, "#ffffff");
      px(14, 10 + oy, "#fff0a0");
    } else if (gl >= 8 && gl < 13) {
      px(14, 11 + oy, "#ffffff");
      px(9, 13 + oy, "#fff0a0");
    } else {
      px(13, 13 + oy, "#fff0a0");
    }
    px(6, 6 + oy, "#ffffff");
    px(7, 6 + oy, "#ffffff");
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
return mikan_daifuku_half_8bit;
}
]);
