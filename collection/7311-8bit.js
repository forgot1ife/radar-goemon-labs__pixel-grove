window.pixelBatch("7311-8bit",[
function(){
const portable_leather_amp_8bit = (() => {
  // 革張りのレトロな小型箱型アンプ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1422";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#b87143", B: "#8c4b2b", b: "#5c2e1c",
    G: "#f0be55", g: "#c2872b",
    m: "#d6a44e", k: "#472b19", R: "#ff4f64"
  };

  function note(x, y, c1, c2) {
    dot(x, y + 2, c1);
    dot(x + 1, y + 2, c2);
    dot(x + 1, y + 1, c1);
    dot(x + 1, y, c1);
    dot(x + 2, y, c2);
  }

  function scene(f) {
    const beat = f % 12;
    const thump = beat <= 2 ? 1 : 0;

    // 持ち手ハンドル
    art(8, 4, [
      ".LLLLLL.",
      "L......b",
      "b......b"
    ], PAL);

    // 本体革ケース
    art(4, 7, [
      "LLLLLLLLLLLLLLLb",
      "LBGGGGGGGGGGGGBb",
      "LBgkGgkGgkGGRGBb",
      "LBBBBBBBBBBBBBBb",
      "LBmkmkmkmkmkmkBb",
      "LBkmkmkmkmkmkmBb",
      "LBmkmkmkmkmkmkBb",
      "LBkmkmkmkmkmkmBb",
      "LBmkmkmkmkmkmkBb",
      "LBkmkmkmkmkmkmBb",
      "LBmkmkmkmkmkmkBb",
      "BBBBBBBBBBBBBBBB",
      "bbbbbbbbbbbbbbbb"
    ], PAL);

    // 両脚
    px(5, 20, "#38242e"); px(6, 20, "#38242e");
    px(17, 20, "#38242e"); px(18, 20, "#38242e");

    // 電源ランプ瞬き
    px(16, 9, thump ? "#ff9eab" : "#ff3d57");

    // 中央スピーカーコーン（ぷるんと震える）
    const cx = 11, cy = 14;
    const r = thump ? 2.4 : 1.7;
    for (let y = 12; y <= 16; y++) {
      for (let x = 9; x <= 14; x++) {
        const dist = Math.hypot(x - (cx + 0.5), y - cy);
        if (dist <= r) {
          px(x, y, dist < 0.95 ? (thump ? "#e8bd5e" : "#b88232") : "#402818");
        }
      }
    }

    // 跳ねる小さな音符（左右交互）
    const side = Math.floor(f / 12) % 2;
    const lift = Math.floor((beat / 12) * 3);
    if (side === 0) {
      note(3, 4 - lift, "#d98c18", "#f7c948");
      if (thump) dot(20, 4, "#f0b429");
    } else {
      note(18, 4 - lift, "#d98c18", "#f7c948");
      if (thump) dot(3, 4, "#f0b429");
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
return portable_leather_amp_8bit;
},
function(){
const ink_swatch_brush_card_8bit = (() => {
  // インクの色見本を描く塗り札　12fps・48コマ
  const S = 24, N = 48;
  const K = "#201829";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    W: "#fafcff", w: "#dce5f2", s: "#9daec7",
    G: "#e09f2a", g: "#f5cc4a", d: "#9e6814",
    T: "#149fa8", t: "#3ad6d8", q: "#0c6e78",
    h: "#8f9eb5", k: "#52465c"
  };

  // 真ん中の金ハトメ穴と、大胆な青緑＋金のインク筆致
  const card = [
    "...WWWWWWWWWWWW...",
    "..WWWWGGkGWWWWWW..",
    "..WWWWGkkGWWWWWW..",
    "..WWWWWTTTWWWWWw..",
    ".WWWWTTtttTTWWWw..",
    ".WWWTTtttttTTWWw..",
    ".WWWTtTTTTTggWWw..",
    ".WWWWTTggggggWWw..",
    ".WWWWggggGGggWww..",
    ".WWWggGGGGGGdWws..",
    ".WWWWgGGGGGdWWws..",
    ".WWWWWddddWWWWws..",
    ".WWWWWWWWWWWWWws..",
    "WWhhhhhhWWttWWws..",
    "WWwwwwwwwwWWWWss..",
    "Wwwwwwwwwwwwwss...",
    ".sssssssssssss...."
  ];

  function scene(f) {
    art(3, 4, card, PAL);

    // 青緑と金のインク上を斜めにきらりと走る光沢
    const ph = f % 24;
    if (ph < 15) {
      const s = ph + 5;
      for (let y = 7; y <= 14; y++) {
        const x = s - (y - 7);
        if (x >= 5 && x <= 16) {
          const cur = g[y * S + x];
          if (cur === PAL.T || cur === PAL.t || cur === PAL.q) {
            px(x, y, "#c4fff9");
          } else if (cur === PAL.G || cur === PAL.g || cur === PAL.d) {
            px(x, y, "#fff5b5");
          }
        }
      }
    }
    if (ph >= 16 && ph <= 20) {
      px(10, 8, "#ffffff");
      if (ph === 18) px(12, 12, "#fff9cc");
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
return ink_swatch_brush_card_8bit;
},
function(){
const beach_flag_warning_pole_8bit = (() => {
  // 海辺の遊泳注意を知らせる旗柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#201729";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const wavePhase = f / 48 * Math.PI * 2 * 3;

    // 砂浜の山と貝殻つぶ
    art(3, 18, [
      "..llLLLll..",
      ".LssSSssSL.",
      "ssSspSSssSs"
    ], {
      L: "#f7dea6", l: "#e0b878", S: "#d9a962", s: "#b37e3e", p: "#ffd9df"
    });

    // 白いポールと金の先端球
    px(6, 3, "#fff0a6"); px(7, 3, "#f0b42c");
    px(6, 4, "#f0b42c"); px(7, 4, "#b8761c");
    for (let y = 5; y <= 17; y++) {
      px(6, y, "#f5f8fc");
      px(7, y, "#aebfd4");
    }
    // 旗留め金具
    px(7, 6, "#c92238");
    px(7, 12, "#c92238");

    // 風にぱたぱたはためく赤黄二色の三角旗
    for (let i = 0; i <= 12; i++) {
      const x = 8 + i;
      const t = i / 12;
      const disp = Math.sin(wavePhase - i * 0.55) * (0.6 + t * 1.15);
      const half = (1 - t * 0.88) * 3.4;
      const mid = 9.0 + disp;
      const yTop = Math.max(4, Math.round(mid - half));
      const yBot = Math.min(14, Math.round(mid + half));
      const split = Math.round(mid);
      for (let y = yTop; y <= yBot; y++) {
        const shade = Math.sin(wavePhase - i * 0.55 + 0.6) > 0.25;
        if (y <= split) {
          px(x, y, shade ? "#f23848" : "#bd1a32");
        } else {
          px(x, y, shade ? "#ffe052" : "#e3a61e");
        }
      }
    }

    // 金玉の光沢きらり
    if (f % 24 < 4) px(6, 3, "#ffffff");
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
return beach_flag_warning_pole_8bit;
},
function(){
const calzone_folded_pizza_8bit = (() => {
  // こんがり半月型のカルツォーネ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#26161f";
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 3) + seed * 3 + 48) % 5 >= 3) continue;
      dot(x + Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 2) * 0.75), y - k, k === 0 ? "#8d83a8" : "#a79ec2");
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#ffe28a", G: "#f0b443", g: "#cc7d24", b: "#8a4618",
    r: "#d92d38", c: "#fff3b0", k: "#5c251c"
  };

  // 縄状の編み込み縁を際立たせ、切れ目を非対称に3か所配置（顔に見せない）
  const body = [
    ".....LbGLbGLbGL...",
    "...bGLbbLLbbLGb...",
    "..LbGGLLLLLLGGbL..",
    ".bGLGLLLrkLLGGLbG.",
    ".LbGLLGLLcGLLGbGL.",
    "bGLGLrkGLGGGLrkbGb",
    "GLGGGcGGGLGLGGcGGb",
    "bGGGGGGGGGGGGggbbb",
    ".bbbbbbbbbbbbbbbb."
  ];

  function scene(f) {
    art(3, 11, body, PAL);

    // 切れ目のチーズがふつっと艶めく
    const puff = Math.sin(f / 48 * Math.PI * 2 * 2) > 0.2 ? 1 : 0;
    if (puff) {
      px(11, 14, "#ff5c5c");
      px(12, 15, "#ffffff");
    }

    // 空気穴から立ち昇る温かな湯気
    steam(8, 9, 5, f, 0);
    steam(12, 8, 5, f, 1);
    steam(16, 9, 4, f, 2);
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
return calzone_folded_pizza_8bit;
},
function(){
const rooftop_pigeon_loft_wood_8bit = (() => {
  // 格子窓が並ぶ木造の屋上鳩舎　12fps・48コマ
  const S = 24, N = 48;
  const K = "#20192b";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    R: "#8fd0ff", r: "#59a4e0", d: "#326ea8",
    W: "#f5f8fc", w: "#c8d7ea", s: "#4683bd", e: "#2d5a8a",
    k: "#213047", g: "#8fb2d9", P: "#b37c52", p: "#7a4e32",
    b: "#5c708f", n: "#36455c"
  };

  const loft = [
    "......RRrr.......",
    ".....RWWWRr......",
    "....RWkkWWRrr....",
    "...RWWWWWWWRrr...",
    "..RrrrrrrrrRddd..",
    ".rRrrrrrrrrRddds.",
    "..WkkkWkkkWssss..",
    "..WgkgWgkgWses...",
    "..WkkkWkkkWses...",
    "..PPPPPPPPpses...",
    "..WkkkWkkkWses...",
    "..WgkgWgkgWses...",
    "..WkkkWkkkWses...",
    "..wwwwwwwwwses...",
    "..bbnnnnnnnbbb...",
    "..bb.......bbb...",
    ".nnnnnnnnnnnnnn.."
  ];

  function scene(f) {
    art(3, 4, loft, PAL);

    // 格子の上と止まり板の前をふわりと舞い落ちる白い羽根（青灰の縁で見やすく）
    const ph = f % 48;
    const t = ph / 47;
    const fx = Math.round(10 + Math.sin(t * Math.PI * 3) * 2.4);
    const fy = Math.round(8 + t * 10);
    if (fy <= 18) {
      dot(fx, fy, "#ffffff");
      dot(fx + 1, fy, "#ffffff");
      dot(fx + 2, fy, "#7ba0c7");
      dot(fx + (ph % 6 < 3 ? 0 : -1), fy + 1, "#5c7ea6");
    }

    if (ph >= 10 && ph <= 16) px(9, 4, "#ffffff");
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
return rooftop_pigeon_loft_wood_8bit;
},
function(){
const museum_fossil_preparator_8bit = (() => {
  // 小さな筆で化石を払う古生物学者　12fps・48コマ
  const S = 24, N = 48;
  const K = "#231624";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    H: "#a6643c", h: "#693822",
    S: "#ffd4b8", s: "#e39d82",
    g: "#f2ba2e", e: "#261829",
    V: "#d4b47c", v: "#a1804f",
    W: "#f5f7fc", P: "#4d5740", p: "#5e3622",
    R: "#6f7b94", r: "#465066", d: "#2e3547",
    A: "#ffe484", a: "#e09c24", o: "#945b16"
  };

  function scene(f) {
    const bob = Math.sin(f / 48 * Math.PI * 2 * 4) > 0.3 ? 1 : 0;
    const sweep = Math.round(Math.sin(f / 48 * Math.PI * 2 * 4));

    // 右の岩塊と黄金のアンモナイト化石
    art(12, 12, [
      "..RRRRRR.",
      ".RraAAAar",
      "RrAAoAAar",
      "RrAAaAoar",
      "RrAoAAAar",
      "rrraaaard",
      ".ddddddd."
    ], PAL);

    // 左で膝立ちする探検ベスト姿の研究者
    art(3, 5 + bob, [
      "..HHHHH..",
      ".HHHHhhh.",
      ".hHSSSSs.",
      ".hSSeSge.",
      ".hSSsSSs.",
      "..VVWVV..",
      ".VVWWWWW.",
      ".VvVVVV..",
      ".vvPPP...",
      "ppPPPP..."
    ], PAL);

    // 細筆（さらさらと動く）
    px(10, 12 + bob, "#a66c3c");
    px(11, 12 + bob, "#c48a4c");
    px(12, 13, "#d49a58");
    px(13 + (sweep > 0 ? 1 : 0), 13 + (sweep < 0 ? 1 : 0), "#fff2c2");
    px(14 + (sweep > 0 ? 1 : 0), 14, "#e6c78e");

    // 舞い上がる小さな砂埃
    const d1 = f % 16;
    const d2 = (f + 8) % 16;
    dot(15 + Math.floor(d1 / 6), 11 - Math.floor(d1 / 3), d1 < 8 ? "#e8cb8e" : "#c7aa70");
    dot(14 - Math.floor(d2 / 8), 10 - Math.floor(d2 / 3), d2 < 8 ? "#f7e6bd" : "#d4ba84");
    if (d1 >= 4 && d1 <= 10) dot(17, 10 - Math.floor((d1 - 4) / 2), "#d6b87c");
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
return museum_fossil_preparator_8bit;
},
function(){
const deer_cloven_hoof_8bit = (() => {
  // 力強く踏み締めるシカの蹄　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b1220";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#ebbd8f", T: "#cc9262", t: "#945f3c", w: "#f5dec4",
    H: "#78574d", h: "#422c29", s: "#bfa399", d: "#221518",
    G: "#5cb846", g: "#347d34", o: "#6e4632"
  };

  // 二つに分かれた艶やかな蹄の割れ目をくっきり強調
  const leg = [
    ".........LLTt",
    "........LLTTt",
    ".......LLTTt.",
    "......LLTTt..",
    ".....LLTTt...",
    "....LLTTt....",
    "...LLTTtw....",
    "..LLTTtwhh...",
    ".LLTTt.h.....",
    ".sHHhSHh.....",
    "sHHHdHsh.....",
    "HHhhdhHh.....",
    "hhh..hhd....."
  ];

  function scene(f) {
    // 地面の苔と草むら
    const bounce = (f === 12 || f === 28) ? 1 : 0;
    art(3, 18, [
      ".G...........G.",
      "gGGoooooooGGGg.",
      ".ggoooooooogg.."
    ], { ...PAL, G: bounce ? "#7ce063" : "#5cb846" });

    // 軽く二度コツンと踏み鳴らす動き
    const lift =
      (f >= 4 && f <= 9) ? -2 :
      (f >= 10 && f <= 11) ? -1 :
      (f >= 20 && f <= 25) ? -2 :
      (f >= 26 && f <= 27) ? -1 : 0;

    art(5, 5 + lift, leg, { ...PAL, S: "#b89b91" });

    // 踏み締めた瞬間に跳ねる光粒
    const tap1 = f >= 12 && f <= 19 ? f - 12 : -1;
    const tap2 = f >= 28 && f <= 35 ? f - 28 : -1;
    const tap = tap1 >= 0 ? tap1 : tap2;
    if (tap >= 0) {
      const sp = Math.min(3, Math.floor(tap / 2));
      dot(4 - (sp > 1 ? 1 : 0), 17 - Math.min(2, sp), tap < 4 ? "#fff2a6" : "#f0b42c");
      dot(12 + sp, 17 - Math.min(2, sp), tap < 4 ? "#fff2a6" : "#f0b42c");
      if (tap < 3) {
        dot(5, 16, "#e8b43c");
        dot(11, 16, "#ffffff");
      }
    }
    // 静かな時間帯も蹄の艶がきらり
    if (f >= 40 && f <= 44) dot(6, 15, "#ffffff");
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
return deer_cloven_hoof_8bit;
},
function(){
const smart_plant_grow_lamp_8bit = (() => {
  // 輪っか灯の卓上植物育成ライト　12fps・48コマ
  const S = 24, N = 48;
  const K = "#211728";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    W: "#ffffff", s: "#bccce0", p: "#ffd4ed", q: "#ff8cc8",
    M: "#dce6f5", m: "#95a7c2",
    G: "#73eb65", g: "#34b54a", d: "#1f7836",
    T: "#e37e54", t: "#bf5838", b: "#873828", o: "#472e2c"
  };

  function scene(f) {
    const pulse = (Math.sin(f / 48 * Math.PI * 2 * 2) + 1) * 0.5;
    const sway = Math.round(Math.sin(f / 48 * Math.PI * 2) * 0.9);

    // 伸縮ポール
    for (let y = 6; y <= 14; y++) {
      px(16, y, y % 3 === 0 ? "#e6eef8" : "#9db0cc");
    }

    // 上部の白い円形LEDリング
    art(5, 3, [
      "..WWWWWWWWW..",
      ".MWpppppppWM.",
      "WWpp.....ppWW",
      ".sMMqqqqqMMs."
    ], {
      ...PAL,
      p: pulse > 0.5 ? "#ffe8f6" : "#ffbadf",
      q: pulse > 0.5 ? "#ff9ed2" : "#f26fb4"
    });
    px(15, 5, "#dce6f5");
    px(16, 5, "#95a7c2");

    // 柔らかな桃白い育成光粒（降り注ぐ）
    const fall1 = Math.floor((f % 24) / 4);
    const fall2 = Math.floor(((f + 12) % 24) / 4);
    if (fall1 < 5) dot(9, 7 + fall1, pulse > 0.4 ? "#ff8cc8" : "#f0a6d0");
    if (fall2 < 5) dot(13, 7 + fall2, "#ffb3dc");
    if (pulse > 0.3) dot(11, 7 + (f % 3), "#ffd4ed");

    // 小さなテラコッタ鉢と土
    art(6, 14, [
      "TTTTTTTTTT",
      "tTooootTtb",
      ".TTTTTTTT.",
      ".ttTTTTbb.",
      "..tTTTbb..",
      "..tTTtbb..",
      "...bbbb..."
    ], PAL);

    // 揺れる双葉
    art(7 + sway, 10, [
      "GGg...gGG",
      "gGGg.gGGg",
      ".ddG.Gdd.",
      "...ggg..."
    ], PAL);
    px(11, 14, "#247d38");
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
return smart_plant_grow_lamp_8bit;
},
function(){
const hot_chestnut_latte_cup_8bit = (() => {
  // 栗クリーム絞りのマロンラテ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241620";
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 3) + seed * 3 + 48) % 5 >= 3) continue;
      dot(x + Math.round(Math.sin(k * 1.15 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, k === 0 ? "#8d83a8" : "#a79ec2");
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#faead2", C: "#e0be8f", c: "#9e6d42",
    G: "#ffd475", g: "#d98f29",
    M: "#b8764f", m: "#8c5132", b: "#5c2f20",
    s: "#d9a97c", S: "#c49266"
  };

  // 渦巻き段がくっきり見える栗クリーム絞り
  const cup = [
    ".....LC.......",
    "....LLCc......",
    "...LcccgG.....",
    "..CCgGLLCCc...",
    ".LLCccccCCgGc.",
    ".CCcLLCCccCCc.",
    "LLCCCCCCCCcCc.",
    "MMmmmmmmmmmmb.",
    "MMmmmmmmmmmbbM",
    "MMmmmmmmmmmb.M",
    "MMmmmmmmmmmb.M",
    "ssSSSSSSSSSb.M",
    "MMmmmmmmmmmbbM",
    ".mmmmmmmmmmb..",
    "..bbbbbbbbb..."
  ];

  function scene(f) {
    art(5, 6, cup, PAL);

    const sh = f % 24;
    if (sh >= 4 && sh <= 8) px(13, 8, "#ffffff");
    if (sh >= 14 && sh <= 18) px(10, 9, "#fff6c2");

    steam(11, 5, 4, f, 0);
    if (f % 48 < 30) steam(8, 6, 3, f, 2);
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
return hot_chestnut_latte_cup_8bit;
},
function(){
const purple_allium_sphere_8bit = (() => {
  // 紫のまんまる花火花アリウム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#20152b";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    W: "#f5e3ff", L: "#c985f5", P: "#9044d6", p: "#65299e", d: "#441a70",
    G: "#6ed65c", g: "#349e45", s: "#226b32"
  };

  // 花火のように放射感があるアリウム球花
  const head = [
    "...L.W.PL..",
    "..LWPPpPL..",
    ".PLWPLPppP.",
    "LWPpPLpPpdP",
    "PPPLPPpPppP",
    "PLppLPpPpdP",
    ".pPpPPpPpd.",
    "..ppPpppd..",
    "...p.p.d..."
  ];

  function scene(f) {
    const sw = Math.sin(f / 48 * Math.PI * 2);
    const dx = Math.round(sw * 1.15);
    const dy = Math.abs(sw) > 0.7 ? 1 : 0;

    art(6, 17, [
      ".GG...g...GG",
      "gGGg.ggs.gGg",
      "sg..sgs...gs",
      ".....s......"
    ], PAL);

    for (let y = 11; y <= 18; y++) {
      const t = (18 - y) / 7;
      const sx = Math.round(11 + dx * t);
      px(sx, y, "#5ec950");
      px(sx + 1, y, "#2e8a3b");
    }

    art(6 + dx, 3 + dy, head, PAL);

    // 極小花が順にきらめく
    const tw = Math.floor(f / 4) % 12;
    if (tw === 0 || tw === 6) px(8 + dx, 4 + dy, "#ffffff");
    if (tw === 2 || tw === 8) px(13 + dx, 5 + dy, "#f5e3ff");
    if (tw === 4 || tw === 10) px(10 + dx, 7 + dy, "#ffffff");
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
return purple_allium_sphere_8bit;
}
]);
