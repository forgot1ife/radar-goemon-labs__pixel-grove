window.pixelBatch("9551-8bit",[
function(){
const nat_morning_glory_8bit = (() => {
  // 青い朝顔　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sway = Math.round(wave(f, 48));
    const leafX = Math.round(wave(f, 48, 2.2) * 0.7);
    const inL = Math.max(0, leafX), inR = Math.min(0, leafX);
    const leaf = { g: "#66cc4e", G: "#35983c", D: "#1f6a30", m: "#9ae466" };
    // つると巻きひげ
    line(11, 13, 12, 20, "#35983c");
    line(17, 6, 19, 4, "#48aa40");
    art(17 + inR, 2, [
      ".gg.",
      "g..g",
      "g.gg",
      "g..."
    ], { g: "#48aa40" });
    line(17, 7, 19, 12, "#35983c");
    // ハート形の葉
    art(3 + inL, 13, [
      ".ggg.gg..",
      "gggggmggg",
      "ggggmggGG",
      "GggmgGGG.",
      ".GmGGGG..",
      "..mGGG...",
      "...G....."
    ], leaf);
    art(12 - inL, 13, [
      "..gg.ggg.",
      "gggmggggg",
      "GGggmgggg",
      ".GGGgmggG",
      "..GGGGmG.",
      "...GGGm..",
      ".....G..."
    ], leaf);
    // ラッパ形の花
    art(4 + sway, 3, [
      "....LLLLL....",
      "..LLBBwBBLL..",
      ".LBBBBwBBBBL.",
      "LBwBBBwBBBwBL",
      "LBBwwBWBwwBBL",
      "LBBBwWWWwBBBL",
      "LBBBBWYWBBBBL",
      "LBBBwWWWwBBBL",
      "DBBwwBwBwwBBD",
      ".DwBBBwBBBwD.",
      "..DDBBBBBDD..",
      "....DDDDD...."
    ], { L: "#8ccaff", B: "#2c74f0", D: "#1c4cbe", w: "#b4dcff", W: "#ffffff", Y: "#ffe04a" });
    // 朝露が縁を回る
    const rim = [[8, 3], [13, 4], [15, 7], [15, 9], [12, 12], [7, 12], [4, 9], [4, 6]];
    const [rx, ry] = rim[Math.floor(f / 3) % 8];
    px(rx + sway, ry, "#ffffff");
    const t = (f + 6) % 24;
    if (t < 8) {
      dot(3, 4, "#3a86f0");
      if (t > 1 && t < 6) {
        dot(2, 4, "#8cc4ff");
        dot(4, 4, "#8cc4ff");
        dot(3, 3, "#8cc4ff");
        dot(3, 5, "#8cc4ff");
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
return nat_morning_glory_8bit;
},
function(){
const nat_green_fern_8bit = (() => {
  // 緑のシダ葉　12fps・48コマ
  const S = 24, N = 48;
  const K = "#12301f";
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 上ほど大きくしなる
    const bend = (y, phase) => Math.round(wave(f, 48, phase - y * 0.28) * Math.max(0, (17 - y) / 12));
    // 左右に弧を描く羽根葉
    for (const side of [-1, 1]) {
      const spine = [[1, 18], [2, 16], [3, 14], [4, 13], [5, 12], [6, 11], [7, 11], [7, 12], [8, 13]];
      spine.forEach(([dx, y], i) => {
        const x = (side < 0 ? 11 : 12) + side * dx + bend(y, side);
        px(x, y, "#3c9c40");
        if (i >= 3 && i <= 7 && i % 2 === 1) {
          px(x, y - 1, "#62c446");
          px(x + side, y - 2, "#a8e862");
          px(x, y + 1, "#2f8c3a");
        }
      });
    }
    // 中央の大きな羽根葉
    for (let y = 3; y <= 18; y++) {
      const x = 11 + bend(y, 0);
      px(x, y, "#c6f27a");
      px(x + 1, y, "#4ab040");
    }
    [1, 2, 3, 4, 3, 3, 2].forEach((len, i) => {
      const y = 5 + i * 2;
      const x = 11 + bend(y, 0);
      for (let j = 1; j <= len; j++) {
        const rise = j === len && len > 1 ? 1 : 0;
        px(x - j, y - rise, j === len ? "#b4ee68" : "#62c446");
        px(x + 1 + j, y - rise, j === len ? "#7ccc48" : "#35983c");
      }
    });
    px(11 + bend(2, 0), 2, "#b4ee68");
    // 根元の土と小石
    art(6, 19, [
      ".bBBBBBBBb..",
      "bbbBsbbbbsb."
    ], { B: "#a8713c", b: "#724522", s: "#c9b69a" });
    // 風のきらめき
    for (const [x, y, off] of [[4, 5, 0], [19, 4, 12]]) {
      const t = (f + off) % 24;
      if (t < 8) {
        dot(x, y, "#3fae44");
        if (t > 1 && t < 6) {
          dot(x - 1, y, "#8fd860");
          dot(x + 1, y, "#8fd860");
          dot(x, y - 1, "#8fd860");
          dot(x, y + 1, "#8fd860");
        }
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
return nat_green_fern_8bit;
},
function(){
const nat_acorn_leaf_8bit = (() => {
  // どんぐりと樫葉　12fps・48コマ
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const roll = Math.round(wave(f, 24));
    const lean = Math.round(wave(f, 48) * 0.7);
    const leaf = { g: "#78c840", G: "#46992f", D: "#2b6c26", m: "#d0ec7c" };
    // 樫の葉2枚
    art(3, 3, [
      ".g..gg...",
      "ggggggg..",
      ".ggmggg..",
      "ggggmgggg",
      ".GGgGmGG.",
      "GGGGGGmG.",
      ".G..GGGmG",
      "........D"
    ], leaf);
    art(12, 3, [
      "....gg..g",
      "..ggggggg",
      "..gggmgg.",
      "ggggmgggg",
      ".GGmGGGG.",
      ".GmGGGGGG",
      "GmGGG..G.",
      "D........"
    ], leaf);
    // 帽子付きのどんぐり2つ
    const acorn = [
      "....tt..",
      "..cCcCc.",
      ".cCcCcCc",
      "cCcCcCcC",
      ".dddddd.",
      ".hhnnnN.",
      ".hwnnnN.",
      ".hnnnNN.",
      "..nnnN..",
      "...NN..."
    ];
    const pal = { t: "#8a5a26", c: "#d8a85e", C: "#8c5c28", d: "#6e3e14", h: "#f5a83c", n: "#d0701a", N: "#984a10", w: "#fff0c0" };
    // ころんと傾く
    const tilt = (x, y, lx) => {
      acorn.forEach((row, j) => {
        const dx = j < 3 ? lx : j > 7 ? -lx : 0;
        art(x + dx, y + j, [row], pal);
      });
    };
    tilt(4, 10, roll > 0 ? 1 : roll < 0 ? -1 : 0);
    tilt(12, 9, lean);
    // 葉を渡る光
    const k = f % 24;
    if (k < 12) {
      for (let j = 0; j < 2; j++) {
        px(4 + k + j, 5 + Math.floor(k / 3), "#f2ffb0");
      }
    }
    const t = (f + 10) % 24;
    if (t < 8) {
      dot(4, 19, "#f0a820");
      if (t > 1 && t < 6) {
        dot(3, 19, "#ffd060");
        dot(5, 19, "#ffd060");
        dot(4, 18, "#ffd060");
        dot(4, 20, "#ffd060");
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
return nat_acorn_leaf_8bit;
},
function(){
const nat_pine_cone_brown_8bit = (() => {
  // 茶色の松ぼっくり　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sway = Math.round(wave(f, 24) * 0.8);
    // 松葉の束（先端だけ揺らす）
    art(3 + sway, 2, [
      ".g...g......g...g.",
      "..g...g....g...g.."
    ], { g: "#7ed656" });
    art(3, 4, [
      "gg.g..gg..gg..g.gg",
      "..ggggGG..GGgggg..",
      "GGGG..........GGGG",
      "..DD..........DD.."
    ], { g: "#5cc24e", G: "#2e8c3e", D: "#1f6a30" });
    rect(11, 3, 2, 3, "#8a5426");
    // うろこ状のカサ
    const widths = [6, 10, 12, 14, 14, 14, 14, 12, 12, 10, 10, 8, 6, 4, 2];
    const tile = ["kmmk", "hHHm", "khhk"];
    const pal = { k: "#5a2e14", m: "#94521f", h: "#cc8434", H: "#f0ac52" };
    widths.forEach((w, j) => {
      const y = 5 + j;
      const row = Math.floor(j / 3);
      for (let i = 0; i < w; i++) {
        const x = 12 - w / 2 + i;
        const u = (x + (row % 2) * 2) % 4;
        let c = pal[tile[j % 3][u]];
        if (i >= w - 2 && c === "#f0ac52") c = "#cc8434";
        if (i >= w - 2 && c === "#cc8434") c = "#94521f";
        px(x, y, c);
      }
    });
    // 角が温かく光る
    const k = f % 24;
    for (let y = 6; y <= 18; y++) {
      for (let x = 5; x <= 18; x++) {
        const d = x + y - 11 - k;
        if (d >= 0 && d < 2) {
          const c = g[y * S + x];
          if (c === "#f0ac52") px(x, y, "#fff0b4");
          else if (c === "#cc8434") px(x, y, "#ffc86a");
        }
      }
    }
    for (const [x, y, off] of [[4, 14, 0], [19, 16, 12]]) {
      const t = (f + off) % 24;
      if (t < 8) {
        dot(x, y, "#e89c18");
        if (t > 1 && t < 6) {
          dot(x - 1, y, "#ffcc50");
          dot(x + 1, y, "#ffcc50");
          dot(x, y - 1, "#ffcc50");
          dot(x, y + 1, "#ffcc50");
        }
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
return nat_pine_cone_brown_8bit;
},
function(){
const nat_seashell_pink_8bit = (() => {
  // 桃色のホタテ貝　12fps・48コマ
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
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const hx = 11.5, hy = 18;
    // 放射状の溝をもつ扇形の貝
    for (let y = 3; y <= 17; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - hx, dy = hy - y;
        const ang = Math.atan2(dy, dx) * 180 / Math.PI;
        if (ang < 25 || ang > 155) continue;
        const u = ((ang - 25) / (130 / 7)) % 1;
        const d = Math.hypot(dx / 9.8, dy / 14.2);
        const edge = 0.9 + 0.115 * Math.sin(u * Math.PI);
        if (d > edge) continue;
        const left = ang > 90;
        let c = u < 0.2 || u > 0.93 ? "#e0568e" : u < 0.62 ? (left ? "#ffc8dc" : "#ffacca") : "#ff8cb4";
        if (d > edge - 0.11) c = u < 0.2 || u > 0.93 ? "#ff8cb4" : "#ffe6ef";
        px(x, y, c);
      }
    }
    // ちょうつがいの耳
    art(7, 16, [
      "..aaaaaa..",
      "PPPaaaaPPP",
      "PLLPPPPLLP",
      ".PP.dd.PP."
    ], { a: "#e0568e", P: "#ff8cb4", L: "#ffc8dc", d: "#c23c78" });
    // 斜めに走る潮のきらめき
    const k = (f % 24) * 1.5;
    for (let y = 3; y <= 19; y++) {
      for (let x = 2; x <= 21; x++) {
        const d = x + y - 9 - k;
        if (d >= 0 && d < 2 && g[y * S + x]) px(x, y, d < 1 ? "#ffffff" : "#ffeef5");
      }
    }
    // 小さな水の泡
    for (const [x, y, off] of [[19, 5, 0], [4, 19, 12], [4, 5, 6]]) {
      const t = (f + off) % 24;
      const by = y - Math.floor(t / 10);
      if (t < 6) dot(x, by, "#2f9ce0");
      else if (t < 20) {
        dot(x - 1, by, "#2f9ce0");
        dot(x + 1, by, "#2f9ce0");
        dot(x, by - 1, "#2f9ce0");
        dot(x, by + 1, "#2f9ce0");
        dot(x, by, "#dcf6ff");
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
return nat_seashell_pink_8bit;
},
function(){
const nat_snow_crystal_blue_8bit = (() => {
  // 青い雪の結晶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c3470";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const cx = 11, cy = 11;
    // 48コマで60度回転（6回対称なので継ぎ目なくループ）
    const turn = Math.floor(f / 4) * Math.PI / 36;
    const at = (r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    const seg = (p, q, c) => line(Math.round(p[0]), Math.round(p[1]), Math.round(q[0]), Math.round(q[1]), c);
    for (let k = 0; k < 6; k++) {
      const a = turn - Math.PI / 2 + k * Math.PI / 3;
      seg(at(0, a), at(9, a), "#8ad8ff");
      const node = at(5.5, a);
      for (const side of [-1, 1]) {
        const b = a + side * 0.85;
        seg(node, [node[0] + Math.cos(b) * 2.6, node[1] + Math.sin(b) * 2.6], "#cdf2ff");
      }
    }
    // 中心の六角
    for (let k = 0; k < 6; k++) {
      const a = turn - Math.PI / 2 + k * Math.PI / 3;
      seg(at(3, a), at(3, a + Math.PI / 3), "#4fb4f4");
      seg(at(0, a), at(2, a), "#ffffff");
    }
    // 六つの先端が順に瞬く
    const lit = Math.floor(f / 4) % 6;
    for (let k = 0; k < 6; k++) {
      const a = turn - Math.PI / 2 + k * Math.PI / 3;
      const [x, y] = at(9, a).map(Math.round);
      px(x, y, k === lit || k === (lit + 3) % 6 ? "#ffffff" : "#b4e8ff");
      if (k === lit || k === (lit + 3) % 6) {
        const [ix, iy] = at(8, a).map(Math.round);
        px(ix, iy, "#ffffff");
      }
    }
    for (const [x, y, off] of [[3, 3, 0], [19, 19, 12], [19, 3, 6], [3, 19, 18]]) {
      const t = (f + off) % 24;
      if (t < 8) {
        dot(x, y, "#2c8ce0");
        if (t > 1 && t < 6) {
          dot(x - 1, y, "#7cccff");
          dot(x + 1, y, "#7cccff");
          dot(x, y - 1, "#7cccff");
          dot(x, y + 1, "#7cccff");
        }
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
return nat_snow_crystal_blue_8bit;
},
function(){
const terr_green_hill_path_8bit = (() => {
  // 緑の丘の小道　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const sway = Math.round(wave(f, 48));
    // なだらかな丘
    const spans = [[9, 14], [7, 16], [6, 18], [5, 19], [4, 20], [3, 21], [3, 21], [3, 21], [3, 21], [3, 21], [3, 21], [4, 20], [5, 19]];
    spans.forEach(([a, b], j) => {
      const y = 8 + j;
      for (let x = a; x <= b; x++) {
        const tone = (x - 12) + (y - 13) * 1.4;
        let c = tone < -4 ? "#94e04c" : tone < 7 ? "#66c23c" : "#3f9a3a";
        if (j >= 11) c = j === 11 ? "#b07a3c" : "#80522a";
        px(x, y, c);
      }
    });
    // 奥の木2本
    art(15 + sway, 3, [
      "..gg..",
      ".gggG.",
      "ggggGG",
      "gggGGD",
      ".GGDD."
    ], { g: "#62c85a", G: "#2f9a48", D: "#1c6c38" });
    rect(17, 8, 2, 3, "#8a5128");
    art(3, 6, [
      ".gg.",
      "gggG",
      "ggGD",
      ".GD."
    ], { g: "#62c85a", G: "#2f9a48", D: "#1c6c38" });
    rect(4, 10, 1, 2, "#8a5128");
    // くねくね伸びる土の小道
    const path = [[11, 1], [12, 1], [13, 1], [13, 1], [11, 2], [10, 2], [9, 2], [9, 3], [10, 3], [11, 4], [11, 4], [10, 5]];
    path.forEach(([x, w], j) => {
      const y = 8 + j;
      for (let i = 0; i < w; i++) px(x + i, y, i === w - 1 && w > 1 ? "#d0a050" : "#f8d886");
    });
    // そよぐ白い花
    [[6, 14, 0], [18, 15, 1], [6, 17, 2]].forEach(([x, y, i]) => {
      const dx = Math.round(wave(f, 24, i * 2.1) * 0.7);
      px(x + dx, y - 1, "#ffffff");
      px(x + dx - 1, y, "#ffffff");
      px(x + dx + 1, y, "#ffffff");
      px(x + dx, y + 1, "#e2ecff");
      px(x + dx, y, "#ffc820");
    });
    for (const [x, y] of [[15, 12], [16, 18], [8, 11], [4, 13]]) px(x, y, "#ffffff");
    // 丘を渡る明るい光
    const k = f - 4;
    for (let y = 8; y <= 17; y++) {
      for (let x = 3; x <= 21; x++) {
        const d = x + y - 11 - k;
        if (d < 0 || d >= 3) continue;
        const c = g[y * S + x];
        if (c === "#94e04c") px(x, y, "#d4f878");
        else if (c === "#66c23c") px(x, y, "#9ee454");
        else if (c === "#3f9a3a") px(x, y, "#5cb83c");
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
return terr_green_hill_path_8bit;
},
function(){
const terr_river_bend_8bit = (() => {
  // 曲がりくねる小川　12fps・48コマ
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 草地のマップ片（下辺は土の断面）
    for (let y = 3; y <= 20; y++) {
      const cut = y === 3 || y === 20 ? 2 : y === 4 || y === 19 ? 1 : 0;
      for (let x = 3 + cut; x <= 20 - cut; x++) {
        let c = (x * 5 + y * 3) % 11 === 0 ? "#a8e45c" : (x * 3 + y * 7) % 13 === 0 ? "#54ac38" : "#78cc44";
        if (y >= 19) c = y === 19 ? "#a87038" : "#784a26";
        px(x, y, c);
      }
    }
    // S字に流れる小川と岸
    const left = [13, 13, 12, 11, 9, 8, 7, 7, 8, 9, 11, 12, 13, 13, 12, 11, 10, 9];
    const flow = Math.floor(f / 2);
    left.forEach((x, j) => {
      const y = 3 + j;
      const w = j < 3 ? 3 : 4;
      px(x - 1, y, "#e8d28c");
      px(x + w, y, "#2e7c34");
      for (let i = 0; i < w; i++) {
        let c = i === 0 ? "#7cdcff" : i === w - 1 ? "#1c74cc" : "#38b0f0";
        // 下流へ進む白い光の筋
        const p = ((j - flow + i * 3) % 8 + 8) % 8;
        if (p < 2 && i > 0 && i < w - 1) c = p === 0 ? "#ffffff" : "#bdeeff";
        if (p === 4 && i === 0) c = "#d8f6ff";
        if (j >= 16) c = (i + flow) % 2 ? "#ffffff" : "#8cdcff";
        px(x + i, y, c);
      }
    });
    // 岸辺の丸い小石
    for (const [x, y] of [[9, 4], [13, 10], [4, 11], [17, 14], [8, 16]]) {
      art(x, y, [
        "wS",
        "Sd"
      ], { w: "#f4f4f8", S: "#a8acbc", d: "#6c7084" });
    }
    // 茂み
    const sway = Math.round(wave(f, 24) * 0.6);
    for (const [x, y, s] of [[4, 5, 1], [17, 7, -1], [16, 16, 1], [4, 16, -1]]) {
      art(x + (s > 0 ? Math.max(0, sway) : Math.min(0, sway)), y, [
        ".gg.",
        "gggG",
        "GGDD"
      ], { g: "#4cb048", G: "#2a8440", D: "#175c30" });
    }
    // 水面のきらめき
    for (const [x, y, off] of [[16, 4, 0], [10, 9, 8], [13, 16, 16]]) {
      const t = (f + off) % 24;
      if (t < 7) {
        dot(x, y, "#ffffff");
        if (t > 1 && t < 5) {
          dot(x - 1, y, "#e4faff");
          dot(x + 1, y, "#e4faff");
          dot(x, y - 1, "#e4faff");
          dot(x, y + 1, "#e4faff");
        }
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
return terr_river_bend_8bit;
},
function(){
const terr_rocky_mountain_8bit = (() => {
  // ゴツゴツ岩山　12fps・48コマ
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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    // 3つの峰の稜線（x=3..20 の上端）
    const main = [99, 99, 99, 99, 99, 12, 10, 9, 6, 4, 3, 5, 5, 8, 10, 12, 99, 99];
    const west = [15, 13, 12, 9, 8, 10, 11, 14, 16, 99, 99, 99, 99, 99, 99, 99, 99, 99];
    const east = [99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 14, 12, 10, 8, 7, 9, 12, 14];
    // 灰色と茶色の岩層（明るい面・中間・影）
    const rock = {
      gray: ["#d0c8c0", "#96909a", "#66606e"],
      brown: ["#dca86c", "#a87048", "#744a38"]
    };
    for (let i = 0; i < 18; i++) {
      const x = 3 + i;
      const top = Math.min(main[i], west[i], east[i]);
      for (let y = top; y <= 18; y++) {
        let ridge = 12 + (y - 3) * 0.2;
        let front = "main";
        if (y >= west[i]) { front = "west"; ridge = 7 + (y - 8) * 0.35; }
        if (y >= east[i]) { front = "east"; ridge = 17 + (y - 7) * 0.1; }
        const lit = x < ridge;
        // 峰ごとに斜めへ傾く地層
        const band = y + (lit ? Math.floor(x / 3) : -Math.floor(x / 3)) + (front === "main" ? 0 : 2);
        const pal = Math.floor((band + 18) / 4) % 2 ? rock.gray : rock.brown;
        let c = lit ? pal[0] : pal[2];
        if (x >= ridge - 1 && lit) c = pal[1];
        if ((band + 18) % 4 === 3) c = lit ? pal[1] : "#4c3440";
        // 手前の峰の輪郭線
        if ((front === "west" && y === west[i] && y > main[i]) || (front === "east" && y === east[i] && y > main[i])) c = "#3c2838";
        px(x, y, c);
      }
    }
    // 麓に転がる大小の岩（暗い縁で地層から浮かせる）
    const boulder = { a: "#eee4d8", b: "#b0a498", c: "#74665e", k: "#251728" };
    art(4, 15, [
      "..kkk...",
      ".kaaak..",
      "kaabbck.",
      "kbbbbcck"
    ], boulder);
    art(15, 17, [
      ".kk..",
      "kabk.",
      "kbcck"
    ], boulder);
    // 乾いた草
    const sway = Math.round(wave(f, 24) * 0.7);
    for (const x of [12, 18]) {
      px(x, 19, "#b8862c");
      px(x - 1 + sway, 17, "#f4d060");
      px(x - 1, 18, "#d8a83c");
      px(x + sway, 18, "#f4d060");
      px(x + 1 + sway, 17, "#d8a83c");
      px(x + 1, 19, "#d8a83c");
    }
    // 稜線をかすめる光
    const k = (f % 24);
    for (let j = 0; j < 4; j++) {
      const i = k - j;
      if (i < 0 || i > 17) continue;
      const top = Math.min(main[i], west[i], east[i]);
      px(3 + i, top, j < 2 ? "#ffffff" : "#ffeab0");
      if (j < 2) px(3 + i, top + 1, "#ffeab0");
    }
    // 舞う砂ぼこり
    for (const [x, y, dir, off] of [[19, 14, 1, 0], [4, 9, -1, 12]]) {
      const t = (f + off) % 24;
      if (t < 18) {
        const dx = x + dir * Math.floor(t / 9);
        const dy = y - Math.floor(t / 5);
        dot(dx, dy, "#c89c64");
        if (t > 5 && t < 14) {
          dot(dx + 1, dy, "#dcb884");
          dot(dx, dy - 1, "#dcb884");
        }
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
return terr_rocky_mountain_8bit;
},
function(){
const terr_autumn_hill_8bit = (() => {
  // 紅葉の丘　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 塗りの外周1pxを暗色で締めてから、光の粒などを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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
    const s1 = Math.round(wave(f, 48));
    const s2 = Math.round(wave(f, 48, 2.4));
    // 小さな丘
    const spans = [[8, 15], [5, 18], [4, 20], [3, 21], [3, 21], [4, 20]];
    spans.forEach(([a, b], j) => {
      const y = 15 + j;
      for (let x = a; x <= b; x++) {
        let c = j < 2 ? "#e8a43c" : j < 4 ? "#c4782c" : "#8c4c24";
        if ((x * 3 + y * 5) % 7 === 0) c = "#f4c848";
        if ((x * 5 + y * 2) % 9 === 0) c = "#d84424";
        px(x, y, c);
      }
    });
    // 幹
    line(8, 11, 8, 17, "#8a4e28");
    line(9, 11, 9, 17, "#5c3020");
    line(16, 12, 16, 16, "#8a4e28");
    line(17, 12, 17, 16, "#5c3020");
    // 赤い紅葉の木
    art(4 + s1, 2, [
      "...ooo....",
      ".oorrrr...",
      ".orrorrr..",
      "orrrrrrrR.",
      "rorrrorrRR",
      "rrrrrrrRRR",
      "RrrorrRRRd",
      ".RRrRRRdd.",
      "..dRRddd.."
    ], { o: "#ff7a3c", r: "#e8342c", R: "#b81c2c", d: "#801428" });
    // 黄色い紅葉の木
    art(12 + Math.min(0, s2), 4, [
      "...yyy...",
      ".yyYYYy..",
      "yYYyYYYY.",
      "yYYYYYOOy",
      "YYyYYOOOO",
      "OYYYOOOOo",
      ".OOOOOoo.",
      "...ooo..."
    ], { y: "#fff070", Y: "#ffcc24", O: "#f29414", o: "#c2600c" });
    // ひらひら舞う落ち葉
    for (const [x0, y0, len, off, c, d] of [[5, 11, 9, 0, "#e8342c", "#a01428"], [12, 9, 11, 16, "#ff6a24", "#c23414"], [18, 13, 7, 32, "#e8342c", "#a01428"]]) {
      const t = (f + off) % 48;
      if (t >= 36) continue;
      const x = x0 + Math.round(Math.sin(t * Math.PI / 9));
      const y = y0 + Math.floor(t * len / 36);
      const flip = Math.floor(t / 4) % 2;
      px(x, y, c);
      px(x + (flip ? 1 : -1), y - 1, c);
      px(x + (flip ? 1 : 0), y + (flip ? 0 : 1), d);
    }
    // 地面の落ち葉
    for (const [x, y, c] of [[5, 17, "#e8342c"], [12, 16, "#ffcc24"], [13, 18, "#e8342c"], [19, 18, "#ff7a3c"], [6, 19, "#ffcc24"]]) {
      px(x, y, c);
      px(x + 1, y, c);
    }
    // 秋の日のきらめき
    for (const [x, y, off] of [[19, 4, 0], [3, 13, 12]]) {
      const t = (f + off) % 24;
      if (t < 8) {
        dot(x, y, "#e89410");
        if (t > 1 && t < 6) {
          dot(x - 1, y, "#ffc840");
          dot(x + 1, y, "#ffc840");
          dot(x, y - 1, "#ffc840");
          dot(x, y + 1, "#ffc840");
        }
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
return terr_autumn_hill_8bit;
}
]);
