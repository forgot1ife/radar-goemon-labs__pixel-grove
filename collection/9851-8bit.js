window.pixelBatch("9851-8bit",[
function(){
const nat_bamboo_shoot_8bit = (() => {
  // たけのこ　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    H: "#e2a052", B: "#b86a28", b: "#884418", d: "#562408", L: "#d4f866", G: "#7ccc30", g: "#3c8c24",
    m: "#7a4c30", n: "#563320", s: "#b8946c"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 穂先と、左右から交互に巻き付く皮
  const SHOOT = [
    ".......L.......",
    "......LGg......",
    "......LGg......",
    ".....LLGGg.....",
    "....HdLGgdb....",
    "....HHdGdBb....",
    "...HHBBdBBbb...",
    "...HHBBBddbb...",
    "G.HHBBBddBBbb.G",
    "gdddBBddBBBbbdg",
    "..HdddBBBBddb..",
    ".HHHBdddBddBbb.",
    ".HHBBBBdddBBbb.",
    "HdddBBBddBBBddb",
    "HHHddddBBdddbbb",
    ".bbbbbbbbbbbbb."
  ];

  function scene(f) {
    // ぴょこんと縮んで伸びる
    const stretch = f >= 6 && f < 10 ? -1 : f >= 10 && f < 18 ? 1 : f >= 22 && f < 25 ? -1 : 0;
    const rows = SHOOT.slice();
    if (stretch > 0) rows.splice(11, 0, rows[11]);
    if (stretch < 0) rows.splice(12, 1);
    art(4, 19 - rows.length, rows);

    // 皮の艶が上から下へ流れる
    const gy = 7 + Math.floor(f / 2);
    if (gy < 18) {
      for (let x = 7; x <= 9; x++) {
        const i = (gy + 9 - x) * S + x;
        if (g[i] === P.H || g[i] === P.B) g[i] = "#ffe0a0";
      }
    }

    // 土
    art(3, 19, [
      "mmsmmmmmmsmmmmmsm",
      ".nnnnmnnnnnmnnnn."
    ]);
    art(3, 17, ["G..", "gG.", ".g."]);
    art(18, 17, ["..G", ".Gg", ".g."]);

    if (stretch > 0 && f < 14) {
      post.push([4, 6, "#52b030"], [3, 5, "#52b030"], [18, 6, "#52b030"], [19, 5, "#52b030"]);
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
return nat_bamboo_shoot_8bit;
},
function(){
const nat_green_bush_8bit = (() => {
  // 丸い緑の茂み　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const L = "#a4e848", G = "#52b838", g = "#2a8434", d = "#14542c";
  let grid = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || grid[i - S] || grid[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 葉のかたまり。左上を明るく、下の塊との境目は濃い緑
  function clump(cx, cy, r) {
    const cells = [];
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + r * 0.8) continue;
        const lit = -x - y * 1.4;
        const c = lit > r * 0.85 ? L : lit > -r * 0.55 ? G : g;
        cells.push([cx + x, cy + y, c]);
      }
    }
    for (const [x, y] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) {
        if (grid[(y + dy) * S + x + dx]) px(x + dx, y + dy, d);
      }
    }
    for (const [x, y, c] of cells) px(x, y, c);
  }
  function berry(x, y) {
    for (const [dx, dy] of [[0, -1], [1, -1], [-1, 0], [2, 0], [-1, 1], [2, 1], [0, 2], [1, 2]]) px(x + dx, y + dy, "#5c0c28");
    px(x, y, "#ffb0b8"); px(x + 1, y, "#f4283c"); px(x, y + 1, "#f4283c"); px(x + 1, y + 1, "#c00c30");
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const s = (ph) => Math.round(Math.sin(a * 2 + ph) * 0.75);

    const top = s(0), left = s(1.8), right = s(3.6);
    clump(11 + top, 7, 4);
    clump(7 + left, 11, 3);
    clump(16 + right, 11, 3);
    clump(8 + s(2.6), 15, 4);
    clump(15 + s(4.4), 15, 4);
    clump(11 + s(0.9), 12, 3);

    // 葉先のハイライト
    for (const [x, y, ph] of [[9, 5, 0], [12, 6, 0], [6, 10, 1.8], [16, 10, 3.6], [7, 14, 2.6], [15, 13, 4.4], [10, 11, 0.9]]) {
      px(x + s(ph), y, L);
      px(x + s(ph) + 1, y + 1, d);
    }

    berry(7 + s(1.8), 12);
    berry(14 + s(0.9), 9);
    berry(14 + s(4.4), 16);

    // 舞う一枚の葉
    const t = f % 48;
    const lx = 19 - Math.floor(t / 16), ly = 2 + Math.floor(t / 8);
    if (t < 32) {
      const flip = Math.floor(t / 4) % 2;
      post.push([lx - 1, ly + flip, "#2a8434"], [lx, ly, "#52b838"], [lx + 1, ly + 1 - flip, "#52b838"]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return nat_green_bush_8bit;
},
function(){
const nat_tree_stump_sprout_8bit = (() => {
  // 芽の出た切り株　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    t: "#f8cc84", R: "#c07c34", B: "#a05e2a", b: "#7a421c", D: "#4c220e", H: "#c88444",
    L: "#d0f858", G: "#62cc34", g: "#2c8c2c", K: K
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  function scene(f) {
    const a = f * Math.PI / 8;
    const left = Math.round(Math.sin(a));
    const right = Math.round(Math.sin(a - 1.9));
    const sway = Math.sin(f * Math.PI / 16) > 0.5 ? 1 : 0;

    // 年輪のある切り株と根
    art(2, 10, [
      "...tttttttt...",
      ".ttRRRRRRRRtt.",
      "tRRttttttttRRt",
      "tRtttRRRRtttRt",
      "HRRtttttttRRRb",
      "HHRRRRRRRRRRbb",
      "HHBDBBBBBDBbbb",
      "HBBDBBHBBDBbDb",
      "HBBBBBHBDBBbDb",
      "HBBDBBBBDBbbbb",
      "BBBbBBbBBbBbbbb"
    ]);
    art(2, 19, ["..BBb", "Bbb.."]);

    // 脇から伸びる若い茎
    for (let y = 9; y <= 20; y++) {
      const x = y > 18 ? 15 : y > 16 ? 16 : 17;
      px(x, y, P.G); px(x - 1, y, y > 12 ? P.g : P.G);
    }
    // 左右に開いた二枚の若葉がぴょこぴょこ揺れる
    art(11 + sway, 5 + left, [
      "LLL...",
      "LGGG..",
      "LGGGG.",
      ".gGGGG",
      "..gggG"
    ]);
    art(18, 3 + right, [
      ".L.",
      "LLG",
      "LGG",
      "GGg",
      "GGg",
      "Gg."
    ]);
    px(17, 8, P.g); px(17, 9, P.G);
    // 下の小さな葉
    art(18, 14 + (right > 0 ? 1 : 0), ["LG", "Gg"]);

    // 年輪を照らす木漏れ日
    const gx = 4 + Math.floor(f / 2) % 16;
    if (gx <= 13) {
      for (const y of [11, 12]) if (g[y * S + gx] === P.t) g[y * S + gx] = "#fff0c4";
    }

    if (f % 16 >= 10 && f % 16 < 15) post.push([10, 4, "#ffb81c"], [9, 3, "#ffb81c"], [20, 11, "#ffb81c"]);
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
return nat_tree_stump_sprout_8bit;
},
function(){
const nat_red_maple_leaf_8bit = (() => {
  // 赤いもみじ葉　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#f4342a", P: "#ff7446", r: "#c40e2a", v: "#ffb050", d: "#80082a", s: "#a8142c"
  };
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  // 七つに裂けた葉（中央から葉脈が広がる）
  const LEAF = [
    "........P........",
    "........P........",
    ".......PvR.......",
    "...P..PPvRR..r...",
    "...PP.PPvRR.rr...",
    "....PvPPvRRvr....",
    "P...PPvPvRvRR...r",
    "PPP..PPvvvRR..rrr",
    ".PvvvvPPvRRvvvvr.",
    "..PPPPvvvvvrrrr..",
    "....RRvRvRvrr....",
    "..RRvvRRvrrvvrr..",
    ".RRR..RRvrr..rrr.",
    "......R.s.r......",
    "........s........",
    "........s........",
    ".......ss........"
  ];

  function scene(f) {
    const a = f * Math.PI / 24;
    const sway = Math.sin(a);
    const bob = Math.cos(a * 2) > 0.5 ? 1 : 0;
    LEAF.forEach((row, j) => {
      const dx = Math.round(sway * (16 - j) / 10);
      for (let i = 0; i < row.length; i++) px(3 + dx + i, 2 + j + bob, P[row[i]]);
    });
    // 葉脈を走る照り
    const k = Math.floor(f / 2) % 24;
    if (k < 10) {
      const y = 12 - k;
      const dx = Math.round(sway * (18 - y) / 10);
      px(11 + dx, y + bob, "#fff0a8");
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
return nat_red_maple_leaf_8bit;
},
function(){
const nat_ginkgo_leaf_gold_8bit = (() => {
  // 黄色い銀杏葉　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    I: "#fff486", Y: "#ffd21e", y: "#f0a40a", o: "#c47404", s: "#a8700c"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 手前の葉は、奥の葉との境目に濃い輪郭を入れる
  function leaf(x, y, rows, dxOf) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (P[row[i]]) cells.push([x + i + dxOf(j), y + j, P[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) px(cx + dx, cy + dy, K);
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  const LEFT = [
    "...IIII.....",
    ".IIIYYY..II.",
    "IIYYYYY.IYYY",
    "IYYyYYY.YYyY",
    "IYYYyYYyYyYY",
    ".YyYYyYyyYY.",
    "..YYyYyyYy..",
    "....Yyyyo...",
    ".....yyo....",
    "......o....."
  ];
  const RIGHT = [
    "....YYY...",
    ".Y..YYyyy.",
    "YYY.YYyyyy",
    "YyYyYyyyyy",
    ".YyYyyyyyo",
    "..yyyyyyo.",
    "...yyyoo..",
    "..yoo.....",
    ".oo......."
  ];

  function scene(f) {
    const a = f * Math.PI / 24;
    const l = Math.sin(a), r = Math.sin(a - 1.2);

    // 左の葉の軸
    for (const [x, y] of [[9, 12], [9, 13], [10, 14], [10, 15], [10, 16], [10, 17], [11, 18], [11, 19], [11, 20]]) {
      px(x, y, y > 15 ? P.s : P.o);
    }
    leaf(3, 2, LEFT, (j) => Math.round(l * (9 - j) / 8));
    // 右の葉と軸
    for (const [x, y] of [[11, 17], [11, 18]]) px(x, y, P.o);
    leaf(10, 8, RIGHT, (j) => Math.round(r * (8 - j) / 8));

    // 舞う光
    const spots = [[17, 3], [4, 15], [18, 19], [15, 5]];
    const t = f % 12;
    const [x, y] = spots[Math.floor(f / 12)];
    if (t < 8) {
      post.push([x, y, "#ffb000"]);
      if (t >= 2 && t < 6) post.push([x - 1, y, "#ffb000"], [x + 1, y, "#ffb000"], [x, y - 1, "#ffb000"], [x, y + 1, "#ffb000"]);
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
return nat_ginkgo_leaf_gold_8bit;
},
function(){
const nat_white_cloud_sun_8bit = (() => {
  // 太陽と白い雲　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    I: "#fff478", Y: "#ffce1c", O: "#ff9410", o: "#e06a08", W: "#ffffff", w: "#d4e2ff", v: "#a4bcf0",
    k: "#5a2410", p: "#ff6a5a"
  };
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function cloud(ox) {
    const inside = (x, y) =>
      (x - 5.5) * (x - 5.5) + (y - 17.5) * (y - 17.5) <= 10 ||
      (x - 9.5) * (x - 9.5) + (y - 16) * (y - 16) <= 17 ||
      (x - 14) * (x - 14) + (y - 18) * (y - 18) <= 8 ||
      (y >= 18 && y <= 19 && x >= 4 && x <= 15) ||
      (y === 20 && x >= 5 && x <= 14);
    const cells = [];
    for (let y = 9; y <= 20; y++) {
      for (let x = 2; x <= 19; x++) {
        if (inside(x, y)) cells.push([x + ox, y, y >= 20 ? P.v : y >= 18 ? P.w : P.W]);
      }
    }
    for (const [x, y] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) {
        if (g[(y + dy) * S + x + dx]) px(x + dx, y + dy, K);
      }
    }
    for (const [x, y, c] of cells) px(x, y, c);
    // 雲のもこもこの陰
    for (const [x, y] of [[7, 17], [8, 18], [13, 17], [14, 16], [12, 18]]) px(x + ox, y, P.w);
  }

  function scene(f) {
    // 回転する光の筋（45度ぶん進むと次の筋と重なりループする）
    const turn = f / 12 * Math.PI / 4;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + turn;
      for (const r of [5.8, 6.7]) {
        px(Math.round(13.5 + Math.cos(a) * r), Math.round(9 + Math.sin(a) * r), r < 6 ? P.O : P.Y);
      }
    }
    // 太陽の顔
    art(9, 5, [
      "...IIII...",
      ".IIIYYYY..",
      ".IYYYYYYO.",
      "IYYYkYYkOO",
      "YYYYkYYkOO",
      "YYYpYkkYpO",
      ".YYYYkkYO.",
      ".OYYYYOOo.",
      "...OOoo..."
    ]);
    cloud(Math.round(Math.sin(f * Math.PI / 24)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return nat_white_cloud_sun_8bit;
},
function(){
const terr_mountain_green_8bit = (() => {
  // 緑の連なる山　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const L = "#a8e454", G = "#5cbc3a", g = "#2e8a36", d = "#17602e";
  let grid = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || grid[i - S] || grid[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  // 下の絵との境目に輪郭を入れて重ねる
  function part(cells) {
    for (const [x, y] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) {
        if (grid[(y + dy) * S + x + dx]) px(x + dx, y + dy, K);
      }
    }
    for (const [x, y, c] of cells) px(x, y, c);
  }
  // 段ごとの左右端で丸い山を描く。左面は明るく、右面は暗く
  function mountain(peakX, top, spans) {
    const cells = [];
    spans.forEach(([l, r], j) => {
      const ridge = peakX + Math.floor(j / 3) + (j % 4 === 2 ? 1 : 0);
      for (let x = l; x <= r; x++) {
        let c = x < ridge ? G : g;
        if (x === l || (x === l + 1 && j > 2) || (x === ridge - 1 && j < 5)) c = x < ridge ? L : g;
        if (x === r && x > ridge) c = d;
        cells.push([x, top + j, c]);
      }
    });
    part(cells);
  }
  function cloud(x, y) {
    const cells = [];
    ["..ww..", ".wwwww", "wwwwww", ".ssss."].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") cells.push([x + i, y + j, row[i] === "w" ? "#ffffff" : "#b8ccf4"]);
      }
    });
    part(cells);
  }
  function tree(x, y) {
    const cells = [];
    [".l.", ".tt", "lte", "tte", ".b."].forEach((row, j) => {
      const pal = { l: "#6cd080", t: "#1f8c58", e: "#0f5c44", b: "#7a4420" };
      for (let i = 0; i < 3; i++) if (pal[row[i]]) cells.push([x + i, y + j, pal[row[i]]]);
    });
    part(cells);
  }

  function scene(f) {
    const a = f * Math.PI / 24;

    // 山の向こうを漂う白い雲
    cloud(4 + Math.round(Math.sin(a) * 2), 3);
    cloud(13 - Math.round(Math.sin(a) * 2), 2);

    // 奥の高い山と手前の山
    mountain(14, 5, [
      [13, 14], [12, 16], [12, 16], [11, 17], [10, 17], [10, 18], [9, 18], [9, 19],
      [8, 19], [8, 20], [7, 20], [7, 20], [6, 20], [6, 20], [6, 20]
    ]);
    mountain(7, 10, [
      [6, 8], [5, 9], [5, 10], [4, 11], [4, 12], [3, 12], [3, 13], [2, 14], [2, 15], [2, 16]
    ]);

    // 麓の針葉樹
    tree(3, 16);
    tree(12, 16);
    tree(17, 16);
    tree(7, 16);

    // 日差しが山肌を移る
    const k = Math.floor(f / 2) % 24;
    for (let j = 0; j < 8; j++) {
      const x = k + 2 - Math.floor(j / 2), y = 8 + j;
      const i = y * S + x;
      if (x >= 2 && x <= 20 && (grid[i] === G || grid[i] === g)) grid[i] = grid[i] === G ? L : G;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_mountain_green_8bit;
},
function(){
const terr_snowy_forest_8bit = (() => {
  // 雪の針葉樹林　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#c4d6fa", t: "#1e8466", e: "#0e5448", b: "#7a4624", v: "#94b0e8"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 手前の木は、奥の木との境目に輪郭を入れる
  function part(x, y, rows) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (P[row[i]]) cells.push([x + i, y + j, P[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) px(cx + dx, cy + dy, K);
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  const SMALL = [
    "...W...",
    "..WWw..",
    "..tWe..",
    ".WWWWw.",
    ".tWtwe.",
    "..tte..",
    ".WWWWw.",
    "WWtWWww",
    "ttettee"
  ];
  const BIG = [
    "....W....",
    "...WWw...",
    "...WWw...",
    "..tWtwe..",
    "...tte...",
    "..WWWWw..",
    ".WWWtWww.",
    ".ttwttee.",
    "..tttee..",
    ".WWWWWww.",
    "WWWtWWWww",
    "ttettwtee",
    ".eeeeeee.",
    "....b...."
  ];

  function scene(f) {
    part(3, 8, SMALL);
    part(14, 8, SMALL);
    part(8, 3, BIG);

    // こんもり積もった雪原（木の真下は青い影）
    [[4, 18], [3, 19], [2, 20], [3, 19]].forEach(([l, r], j) => {
      for (let x = l; x <= r; x++) {
        const shade = j === 0 && g[16 * S + x];
        const c = shade ? P.v : j === 3 || (j === 2 && (x + 2) % 7 < 2) ? P.w : P.W;
        if (!(j === 0 && g[17 * S + x] === P.b)) px(x, 17 + j, c);
      }
    });

    // 枝先の雪がきらめく
    const spots = [[11, 4], [5, 11], [18, 15], [10, 13], [16, 9], [6, 15]];
    const t = f % 8;
    const [sx, sy] = spots[Math.floor(f / 8)];
    if (t < 5) {
      px(sx, sy, "#fff27a");
      if (t >= 1 && t < 4) { px(sx - 1, sy, "#fffbd0"); px(sx + 1, sy, "#fffbd0"); px(sx, sy - 1, "#fffbd0"); px(sx, sy + 1, "#fffbd0"); }
    }

    // 粉雪
    const flakes = [[3, 0, 0], [6, 20, 2], [17, 8, 4], [20, 30, 1], [2, 34, 3], [15, 40, 5], [21, 14, 2]];
    for (const [fx, off, ph] of flakes) {
      const y = 2 + Math.floor(((f + off) % 48) / 3);
      const x = fx + Math.round(Math.sin(f * Math.PI / 12 + ph) * 0.7);
      const cx = Math.max(1, Math.min(21, x));
      if (!g[y * S + cx] && !g[(y - 1) * S + cx] && !g[(y + 1) * S + cx] && !g[y * S + cx - 1] && !g[y * S + cx + 1]) {
        post.push([cx, y, "#5c9cf0"]);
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
return terr_snowy_forest_8bit;
},
function(){
const terr_swamp_marsh_8bit = (() => {
  // 紫の毒沼地　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#7a22a8", u: "#521478", v: "#b052dc", L: "#e8ff6a", G: "#90e020", g: "#4a9c14",
    y: "#d0a850", o: "#8c6a2c", S: "#8c84a0", s: "#5a526e", w: "#6c4c44", d: "#443038"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  function bubble(x, y, t) {
    // 0..15 で、芽生え → 膨らむ → 弾ける
    if (t < 4) { px(x, y + 1, P.G); px(x + 1, y + 1, P.g); return; }
    if (t < 8) { art(x, y, ["LG", "Gg"]); return; }
    if (t < 13) {
      for (const [dx, dy] of [[0, -2], [1, -2], [-1, -1], [2, -1], [-1, 0], [2, 0], [0, 1], [1, 1]]) px(x + dx, y + dy, K);
      art(x - 1, y - 2, [".GG.", "GLGG", "GGGg", ".gg."]);
      for (const [dx, dy] of [[0, -3], [1, -3], [-2, -1], [-2, 0], [3, -1], [3, 0]]) px(x + dx, y + dy, K);
      return;
    }
    for (const [dx, dy] of [[-2, -2], [3, -2], [-1, -3], [2, -3], [-2, 1], [3, 1]]) px(x + dx, y + dy - (t > 14 ? 1 : 0), P.L);
  }

  function scene(f) {
    // 枯れ木と枯れ草
    art(3, 2, [
      "..w....",
      "w.wd...",
      "wwwd...",
      "..wd..w",
      "..wd.wd",
      "..wwwd.",
      "..wwd..",
      "..wwd..",
      "..wwd..",
      ".wwwdd."
    ]);
    const sway = f % 24 < 12 ? 0 : 1;
    art(14, 5, [
      (sway ? ".y...y." : "y...y.."),
      (sway ? ".y..y.y" : "y..y..y"),
      "oy.y.yo",
      ".oyyyo.",
      ".oyoyo.",
      ".oooo..",
      "..oo..."
    ]);
    art(9, 8, ["y.y", "yoy", "ooo"]);

    // 毒の沼
    for (let y = 10; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = (x - 11.5) / 9.6, dy = (y - 15.5) / 4.8;
        const q = dx * dx + dy * dy;
        if (q > 1) continue;
        let c = q > 0.62 ? P.u : P.p;
        if ((y === 14 && (x + Math.floor(f / 6)) % 8 < 2) || (y === 18 && (x - Math.floor(f / 6) + 48) % 8 < 2)) c = P.v;
        if (q > 0.62) px(x, y, y < 13 ? P.s : c);
        else px(x, y, c);
      }
    }
    // 縁の石
    art(2, 16, ["SS", "ss"]);
    art(4, 18, [".SSS", "Ssss"]);
    art(16, 18, ["SSS.", "sssS"]);
    art(19, 14, ["SS", "Ss"]);

    bubble(7, 16, f % 16);
    bubble(14, 15, (f + 6) % 16);
    bubble(10, 13, (f + 11) % 16);

    // 立ちのぼる紫の霧
    const mist = [[10, 0], [13, 8], [20, 16], [2, 20]];
    for (const [mx, off] of mist) {
      const t = (f + off) % 24;
      const y = 10 - Math.floor(t / 4);
      const x = mx + Math.round(Math.sin(t * Math.PI / 12));
      for (const k of [0, 1]) {
        const xx = x + k;
        if (xx >= 1 && xx <= 21 && !g[y * S + xx] && !g[(y - 1) * S + xx] && !g[(y + 1) * S + xx] && !g[y * S + xx - 1] && !g[y * S + xx + 1]) {
          post.push([xx, y, t < 14 ? "#a454d4" : "#c898e8"]);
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
return terr_swamp_marsh_8bit;
},
function(){
const terr_beach_umbrella_8bit = (() => {
  // パラソルのある浜　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#f22c3c", r: "#a80c30", W: "#ffffff", w: "#c8d4f4", Y: "#ffd028", M: "#e4e8f8", m: "#8890b0",
    C: "#38c4ff", c: "#1878d8", F: "#e8fcff", A: "#ffe0a0", a: "#e8b260", o: "#ff8420", q: "#ffb058"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const tide = Math.round(Math.sin(a) * 1.6);

    // 丸い浜辺と寄せて返す波
    for (let y = 13; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = (x - 11) / 9.4, dy = (y - 16.6) / 4;
        if (dx * dx + dy * dy > 1) continue;
        const edge = 8 + tide + (y - 17) + ((y + Math.floor(f / 8)) % 3 === 0 ? 1 : 0);
        let c = (x * 5 + y * 3) % 11 === 0 ? P.a : P.A;
        if (y === 20) c = P.a;
        if (x < edge) c = y >= 19 ? P.c : P.C;
        if (x === edge || x === edge - 1) c = P.F;
        if (x === edge + 1) c = P.a;
        if (x < edge - 3 && (x + y * 2 - Math.floor(f / 4) + 48) % 6 === 0) c = P.F;
        px(x, y, c);
      }
    }

    // 白い柄
    const sway = Math.round(Math.sin(a) * 1);
    for (let y = 9; y <= 17; y++) {
      const x = 11 + Math.round(sway * (17 - y) / 9);
      px(x, y, P.M); px(x + 1, y, P.m);
    }
    px(10, 18, P.a); px(13, 18, P.a); px(11, 18, P.a); px(12, 18, P.a);

    // 赤白ストライプの傘
    const ux = 3 + sway;
    art(ux, 2, [
      "........Y........",
      "......RWWWr......",
      "....RRRWWWrrr....",
      "..WWRRRWWWrrrww..",
      ".WWRRRRWWWrrrrww.",
      "WWWRRRRWWWrrrrwww",
      "W.W.RR..W..rr.w.w"
    ]);

    // ヒトデ
    art(16, 17, [".q.", "qoq", "o.o"]);

    // 飛ぶ海鳥
    const flap = Math.floor(f / 6) % 2;
    const by = 10 + (Math.cos(a) > 0 ? 1 : 0);
    for (const [dx, dy] of flap ? [[0, 0], [1, 1], [2, 0]] : [[0, 1], [1, 0], [2, 1]]) post.push([17 + dx, by + dy, "#3a6cc0"]);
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
return terr_beach_umbrella_8bit;
}
]);
