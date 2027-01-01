window.pixelBatch("9611-8bit",[
function(){
const stat_pencil_bundle_8bit = (() => {
  // 三本の黒鉛筆　12fps・48コマ
  const S = 24, N = 48, K = "#1c1226";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭付きで重ね描き
  function part(x, y, rows, pal) {
    for (const edge of [true, false]) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = pal[row[i]];
          if (!c) continue;
          if (edge) {
            px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
            px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
          } else px(x + i, y + j, c);
        }
      });
    }
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 10) return;
    const r = [0, 1, 1, 2, 2, 2, 1, 1, 0, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#f0a010");
    }
    dot(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = {
    k: "#55506c", h: "#a8a4c4", w: "#ffe4b0", W: "#eebc7c", t: "#c08448",
    L: "#58d488", G: "#1c8c50", d: "#0c5834", Y: "#ffd434", y: "#c48a08",
    R: "#ee4440", Q: "#ff9080", r: "#a41830"
  };
  const PENCIL = [
    "..h..",
    "..k..",
    ".wWt.",
    ".wWt.",
    "wwWtt",
    "wGWGt",
    "LGGGd",
    "LLGdd",
    "LLGdd",
    "LLGdd",
    "LLGdd",
    "LLGdd",
    "LLGdd",
    "LLGdd",
    "LLGdd",
    "YYYyy",
    "LLGdd",
    ".ddd."
  ];

  function hop(f, at) {
    const t = (f - at + N) % N;
    return t < 10 ? 1 : 0;
  }
  // 穂先側だけ外へ少し開く
  function pencil(x, y, fan) {
    const rows = PENCIL.map((row, j) => {
      const s = j < 8 ? fan : 0;
      return ".".repeat(1 + s) + row + ".".repeat(1 - s);
    });
    part(x - 1, y, rows, P);
  }

  function scene(f) {
    const a = hop(f, 0), b = hop(f, 16), c = hop(f, 32);
    pencil(3, 3 - a, -1);
    pencil(15, 3 - c, 1);
    pencil(9, 3 - b, 0);
    // 束ねる細い輪ゴム
    part(3, 14, ["QQQQRRRRRRRRRRRrr"], P);
    const sh = Math.floor(f / 2) % 24;
    if (sh < 16) px(3 + sh, 14, "#ffe0d8");
    spark(f, 0, 4, 3 - a);
    spark(f, 16, 11, 3 - b);
    spark(f, 32, 18, 3 - c);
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
return stat_pencil_bundle_8bit;
},
function(){
const stat_paint_brush_set_8bit = (() => {
  // 絵筆と水彩パレット　12fps・48コマ
  const S = 24, N = 48, K = "#221430";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭付きで重ね描き
  function part(x, y, rows, pal) {
    for (const edge of [true, false]) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = pal[row[i]];
          if (!c) continue;
          if (edge) {
            px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
            px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
          } else px(x + i, y + j, c);
        }
      });
    }
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = {
    P: "#fffdf4", s: "#dcd8ee", t: "#aaa2c8", H: "#ffffff",
    R: "#ec3844", r: "#a8142c", Y: "#ffd21c", y: "#cc8c00", G: "#34bc4c", g: "#157030",
    U: "#2c80f0", u: "#1848a8", O: "#f4942c", o: "#a85008", M: "#d8e0ec", m: "#8088a8"
  };
  const PALETTE = [
    "......PPPPPP......",
    "...PPPPPPPPPPPP...",
    "..PPPPPPPPPPPPPP..",
    ".PPPPPPPPPPPPPPPs.",
    "PPPPPPPPPPPPPPPPPs",
    "PPPPPPPPPPPPPPPPss",
    "PPPPPPPPPPPP..Psss",
    "PPPPPPPPPPPP..ssst",
    ".sPPPPPPPPPPsssst.",
    "..tsssssssssssst..",
    "....ttssssssttt...",
    "......tttttt......"
  ];
  const HANDLE = [
    "..........OO",
    ".........OOo",
    "........OOo.",
    ".......OOo..",
    "......OOo...",
    "....MMOo....",
    "....MMm.....",
    "...Mmm......"
  ];
  const BRISTLE = [
    "...Uu",
    "..UUu",
    ".UUu.",
    "Uu..."
  ];

  function scene(f) {
    const T = f * Math.PI / 24;
    const s = Math.round(Math.sin(T * 2));
    art(2, 9, PALETTE, P);
    art(4, 12, ["YYY", "YYy", ".y."], P);
    art(7, 10, ["GGG", "GGg", ".g."], P);
    art(4, 16, ["RRR.", "RRRr", ".rr."], P);
    art(10, 17, ["UUU", "Uuu"], P);
    // 混ぜた色がにじむ
    px(8, 15, "#e878c8"); px(9, 15, "#c060d0"); px(8, 16, "#f4a8dc");
    // 絵の具のつやが順に光る
    const spots = [[4, 12], [7, 10], [4, 16], [10, 17]];
    const k = Math.floor(f / 6) % 4;
    const [hx, hy] = spots[k];
    px(hx, hy, "#ffffff");
    if (f % 6 >= 2 && f % 6 < 4) px(hx + 1, hy, "#ffffff");
    part(9, 3, HANDLE, P);
    part(9 + s, 11, BRISTLE, P);
    px(11, 10, "#d8e0ec"); px(12, 10, "#8088a8");
    // 柄を走る光
    const sh = Math.floor(f / 2) % 24;
    if (sh < 6) px(19 - sh, 4 + sh, "#ffe4b0");
    if (s < 0) { dot(6 + (f % 4 > 1 ? 1 : 0), 7, "#2c80f0"); }
    if (s > 0) { dot(17, 14, "#2c80f0"); dot(18, 13, "#8cc4ff"); }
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
return stat_paint_brush_set_8bit;
},
function(){
const stat_notebook_green_8bit = (() => {
  // 緑のノート　12fps・48コマ
  const S = 24, N = 48, K = "#142420";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 10) return;
    const r = [0, 1, 1, 2, 2, 2, 1, 1, 0, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#f0a010");
    }
    dot(x, y, "#fff6c0");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 表紙が開く量（0〜3）
  function opening(f) {
    if (f < 6 || f >= 34) return 0;
    if (f < 9 || f >= 31) return 1;
    if (f < 12 || f >= 28) return 2;
    return 3;
  }

  function scene(f) {
    const open = opening(f);
    // 中の白いページと裏表紙
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 13; x++) {
        px(6 + x, 4 + y, x === 12 || y === 15 ? "#aab4d8" : y % 3 === 1 && x > 7 ? "#c4ccec" : "#ffffff");
      }
    }
    for (let x = 0; x < 12; x++) px(5 + x, 19, "#2c6a2a");
    // 表紙
    const w = 14 - open;
    for (let x = 0; x < w; x++) {
      const lift = open > 1 && x > w - 4 ? 1 : 0;
      for (let y = 0; y < 16; y++) {
        let c = "#66c044";
        if (x === 0) c = "#1e5226";
        else if (x === 1) c = y % 4 === 2 ? "#b8f08c" : "#2e7a30";
        else if (x === 2) c = "#1e5226";
        else if (y === 0 || x === 3) c = "#a8e868";
        else if (y === 15 || x === w - 1) c = "#3c9232";
        px(4 + x, 3 + y - lift, c);
      }
    }
    // 白い見出し枠
    const lw = 8 - Math.min(open, 2);
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < lw; x++) {
        const edge = x === 0 || y === 0 || x === lw - 1 || y === 4;
        px(8 + x, 6 + y, edge ? "#2e7a30" : "#ffffff");
      }
    }
    for (let x = 2; x < lw - 2; x++) px(8 + x, 8, "#c4ccec");
    // しおりひも
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    px(12, 18, "#e83848"); px(12, 19, "#e83848"); px(12 + sway, 20, "#a81830");
    // 表紙を走るつや
    const sh = f - 34;
    if (sh >= 0 && sh < 14) {
      for (let k = 0; k < 5; k++) {
        const x = 7 + sh - k, y = 12 + k;
        if (x >= 7 && x <= 16) { px(x, y, "#d8ff9c"); if (x > 7) px(x - 1, y, "#98dc68"); }
      }
    }
    spark(f, 14, 18, 6);
    spark(f, 22, 17, 15);
    spark(f, 44, 6, 4);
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
return stat_notebook_green_8bit;
},
function(){
const stat_ruler_triangle_8bit = (() => {
  // 三角定規セット　12fps・48コマ
  const S = 24, N = 48, K = "#101c48";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#2c8ce8");
    }
    dot(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 大きい直角二等辺三角形（左下が直角）。穴の空いた形
  function big(x, y) {
    const inBody = x >= 2 && y <= 19 && x - 2 <= y - 3;
    const inHole = x >= 5 && y <= 16 && x - 5 <= y - 11;
    return inBody && !inHole;
  }
  // 小さい定規（右下が直角）を手前に重ねる
  function small(x, y) {
    const inBody = x <= 20 && y <= 21 && x + y >= 29;
    const inHole = x <= 17 && y <= 18 && x + y >= 31;
    return inBody && !inHole;
  }
  function edge(shape, x, y) {
    return !shape(x - 1, y) || !shape(x + 1, y) || !shape(x, y - 1) || !shape(x, y + 1);
  }

  function scene(f) {
    const dy = Math.sin(f * Math.PI / 12) > 0.5 ? -1 : 0;
    for (let y = 1; y < 22; y++) {
      for (let x = 1; x < 22; x++) {
        if (big(x, y)) px(x, y, edge(big, x, y) ? "#48a8ec" : "#c4ecff");
      }
    }
    const front = [];
    for (let y = 1; y < 23; y++) {
      for (let x = 1; x < 22; x++) if (small(x, y - dy)) front.push([x, y]);
    }
    for (const [x, y] of front) { px(x - 1, y, K); px(x + 1, y, K); px(x, y - 1, K); px(x, y + 1, K); }
    for (const [x, y] of front) {
      px(x, y, edge(small, x, y - dy) ? "#1c78d4" : big(x, y) ? "#54a8ec" : "#86d2fc");
    }
    // 黒い目盛り
    for (let x = 4; x <= 8; x += 2) {
      px(x, 18, K);
      if (x === 6) px(x, 17, K);
    }
    for (let y = 12; y <= 20; y += 2) {
      px(19, y + dy, K);
    }
    // 斜めに滑る白い光沢
    const band = f * 2 - 2;
    for (let y = 1; y < 23; y++) {
      for (let x = 1; x < 22; x++) {
        const c = g[y * S + x];
        if (!c || c === K) continue;
        const d = x + y - band;
        if (d === 0 || d === 1) px(x, y, "#ffffff");
        else if (d === 3) px(x, y, "#e4f8ff");
      }
    }
    spark(f, 30, 9, 5);
    spark(f, 42, 18, 8);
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
return stat_ruler_triangle_8bit;
},
function(){
const stat_protractor_clear_8bit = (() => {
  // 半円の分度器　12fps・48コマ
  const S = 24, N = 48, K = "#12204c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#2c8ce8");
    }
    dot(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const ARC = [
    ".......EEEEE.......",
    ".....EERRKRREE.....",
    "...EERRRRKRRRREE...",
    "..ERKRRRCCCRRRKRE..",
    ".ERRKRCCCCCCCRKRRE.",
    ".ERRRCCCCCCCCCRRRE.",
    "ERRRCCCCHHHCCCCRRRE",
    "EKKRCCCH...HCCCRKKE",
    "ERRRCCH.....HCCRRRE",
    "ERRRCCH.....HCCRRRE",
    "EEEEEEEEEEEEEEEEEEE",
    "RKRCRKRCRMRCRKRCRKR",
    "EEEEEEEEEEEEEEEEEEE"
  ];
  const P = { E: "#3890dc", R: "#a4dcfc", C: "#dcf6ff", H: "#60b0ec", K: "#14285c", M: "#e83444" };

  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI / 24));
    ARC.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(2 + i, 6 + j + bob, P[row[i]]);
    });
    // 中心の赤い印
    px(11, 15 + bob, "#e83444"); px(11, 14 + bob, "#e83444");
    px(10, 15 + bob, "#ff8c94"); px(12, 15 + bob, "#ff8c94");
    // 縁をぐるりと滑る光沢
    const sweep = f < 36 ? Math.PI * (1 - f / 35) : -9;
    for (let y = 6; y < 17; y++) {
      for (let x = 2; x < 21; x++) {
        const dx = x - 11, dy = 15.5 - y;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r < 6 || r > 9.8) continue;
        const d = Math.abs(Math.atan2(dy, dx) - sweep);
        const c = g[(y + bob) * S + x];
        if (!c || c === "#14285c") continue;
        if (d < 0.17) px(x, y + bob, "#ffffff");
        else if (d < 0.34) px(x, y + bob, "#e8faff");
      }
    }
    // 下の定規部分にも光が走る
    const s = f - 30;
    if (s >= 0 && s < 18) {
      px(2 + s, 16 + bob, "#ffffff");
      px(2 + s, 17 + bob, "#e8faff");
    }
    spark(f, 36, 4, 5);
    spark(f, 12, 19, 5);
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
return stat_protractor_clear_8bit;
},
function(){
const stat_kraft_tape_8bit = (() => {
  // 茶色い梱包テープ　12fps・48コマ
  const S = 24, N = 48, K = "#2c160c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#f0a010");
    }
    dot(x, y, "#fff6c0");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const P = {
    H: "#ffe2a8", L: "#f2c47a", B: "#d49648", b: "#b0722c", d: "#885018",
    c: "#f4e8cc", e: "#c4ac80", n: "#4c2c14"
  };
  const ROLL = [
    ".....HHHHHH.....",
    "...HHLLLLLLLL...",
    "..HLLLcccccLLL..",
    ".HLLccnnnnnccLL.",
    ".HLLcnnnnnnncLL.",
    "HLLLceeeeeeecLLL",
    "HLLLLcccccccLLLB",
    "bLLLLLLLLLLLLLBB",
    "BbbLLLLLLLLLbbBd",
    "BBBbbbbbbbbbBBBd",
    "BHBBBBBBBBBBBBbd",
    "BHBBBBBBBBBBBbbd",
    "bBBBBBBBBBBBbbdd",
    ".bbBBBBBBBbbbdd.",
    "...dddddddddd..."
  ];

  function scene(f) {
    const T = f * Math.PI / 24;
    art(2, 4, ROLL, P);
    // 剥がれたテープ端（先に行くほど大きくひらり、先端はギザギザ）
    const tail = [];
    for (let i = 0; i < 8; i++) {
      const lift = Math.round(Math.sin(T * 2 - i * 0.45) * 1.6 * (i / 7));
      const top = 13 + lift + (i > 3 ? 1 : 0);
      for (let j = 0; j < 5; j++) {
        if (i === 7 && j % 2 === 0) continue;
        tail.push([13 + i, top + j, j === 0 ? "#fff0c4" : j === 4 ? "#c48834" : i === 0 ? "#b0722c" : "#ffd48c"]);
      }
    }
    for (const [x, y] of tail) { if (x > 13) px(x - 1, y, K); px(x + 1, y, K); px(x, y - 1, K); px(x, y + 1, K); }
    for (const [x, y, c] of tail) px(x, y, c);
    // 巻き面を回る光
    const spots = [[6, 7], [9, 5], [13, 6], [15, 9], [13, 11], [8, 12], [4, 11], [4, 9]];
    const k = Math.floor(f / 3) % spots.length;
    const [sx, sy] = spots[k];
    px(sx, sy, "#fff8e0"); px(sx + 1, sy, "#fff0c8");
    spark(f, 10, 19, 5);
    spark(f, 34, 3, 3);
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
return stat_kraft_tape_8bit;
},
function(){
const stat_push_pins_color_8bit = (() => {
  // カラフル画びょう　12fps・48コマ
  const S = 24, N = 48, K = "#1e1028";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭付きで重ね描き
  function part(x, y, rows, pal) {
    for (const edge of [true, false]) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = pal[row[i]];
          if (!c) continue;
          if (edge) {
            px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
            px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
          } else px(x + i, y + j, c);
        }
      });
    }
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PIN = [
    ".LLLMm.",
    "LWLMMmm",
    ".MMmmm.",
    "..LMm..",
    "..LMm..",
    ".LLMMm.",
    "LMMMmmm",
    "...s...",
    "...s...",
    "...t..."
  ];
  const metal = { s: "#d4dcec", t: "#8890ac", W: "#ffffff" };
  const PINS = [
    { x: 2, y: 4, pal: { L: "#ff8478", M: "#e82c38", m: "#a40e28", ...metal } },
    { x: 6, y: 11, pal: { L: "#fff088", M: "#ffc418", m: "#c87c00", ...metal } },
    { x: 10, y: 4, pal: { L: "#84bcff", M: "#2870ec", m: "#143c9c", ...metal } },
    { x: 14, y: 11, pal: { L: "#90ee8c", M: "#2cb44c", m: "#106c2c", ...metal } }
  ];

  function scene(f) {
    const ups = PINS.map((pin, k) => {
      const t = (f - k * 8 + N) % N;
      return t < 9 ? [0, 1, 2, 2, 2, 1, 0, 0, 0][t] : 0;
    });
    // 上段を先に、下段を手前に重ねる
    for (const k of [0, 2, 1, 3]) {
      const pin = PINS[k];
      part(pin.x, pin.y - ups[k], PIN, pin.pal);
    }
    PINS.forEach((pin, k) => {
      const t = (f - k * 8 + N) % N;
      if (t >= 2 && t < 7) {
        const y = pin.y - ups[k];
        dot(pin.x + 1, y + 1, "#ffffff");
        dot(pin.x + 2, y + 1, "#ffffff");
        const r = t < 4 ? 0 : 1;
        dot(pin.x - r, y - 1 - r, "#f0a010");
        dot(pin.x + 6 + r, y - 1 - r, "#f0a010");
        dot(pin.x + 3, y - 2 - r, "#f0a010");
      }
    });
    // 休みの間は光が左から右へ
    const s = f - 34;
    if (s >= 0 && s < 12) {
      const k = Math.floor(s / 3);
      px(PINS[k].x + 1 + (s % 3), PINS[k].y + 1, "#ffffff");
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
return stat_push_pins_color_8bit;
},
function(){
const stat_cutting_mat_8bit = (() => {
  // 緑のカッターマット　12fps・48コマ
  const S = 24, N = 48, K = "#06201c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function spark(f, at, x, y) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    const r = [0, 1, 1, 2, 2, 1, 1, 0][t];
    for (let i = 1; i <= r; i++) {
      for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) dot(x + a, y + b, "#f0a010");
    }
    dot(x, y, "#fff6c0");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const band = f * 2 - 6;
    // 奥がすこし狭い台形のマット
    for (let j = 0; j < 16; j++) {
      const inset = j < 4 ? 2 : j < 9 ? 1 : 0;
      const left = 2 + inset, right = 20 - inset;
      const w = right - left;
      for (let x = left; x <= right; x++) {
        const y = 4 + j;
        const u = x - left;
        const border = u === 0 || u === w || j === 0 || j === 15;
        const grid = [1, 2, 3].some(k => u === Math.round(w * k / 4)) || j === 4 || j === 8 || j === 12;
        let c = j < 5 ? "#248a60" : "#1c7850";
        let lit = j < 5 ? "#58c894" : "#44b480";
        if (border) { c = "#0e4c34"; lit = "#2c9468"; }
        else if (grid) { c = "#80d0a8"; lit = "#ffffff"; }
        // 外周の目盛り
        if ((j === 14 && u % 2 === 1 && u < w) || (u === 1 && j % 2 === 1 && j < 14)) {
          c = "#f4f8c8"; lit = "#ffffff";
        }
        const d = x + y - band;
        px(x, y, d >= 0 && d < 4 ? lit : c);
        if ((d === 1 || d === 2) && !border && !grid) px(x, y, "#7cdcac");
      }
    }
    // 厚み
    for (let x = 2; x <= 20; x++) px(x, 20, x < 11 ? "#14603f" : "#0a3c2a");
    spark(f, 30, 19, 4);
    spark(f, 42, 3, 17);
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
return stat_cutting_mat_8bit;
},
function(){
const stat_rubber_band_ball_8bit = (() => {
  // 輪ゴムの束　12fps・48コマ
  const S = 24, N = 48, K = "#321404";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 向きと反りの違う輪ゴムを一本ずつ重ねて玉にする
  // [傾き(度), 中心からのずれ, 反り, 明るい色, 影の色]
  const BANDS = [
    [95, -5, 3, "#ffc854", "#7c3808"], [10, -4, -3, "#e8942c", "#6c3008"],
    [100, 4, -3, "#f4a838", "#7c3808"], [150, -3, 3, "#ffd870", "#8c4408"],
    [30, 3, 4, "#e8942c", "#5c2804"], [65, -1, -4, "#ffc854", "#7c3808"],
    [130, 2, 3, "#ffe08c", "#8c4408"]
  ];
  const BALL = [];
  for (let y = 0; y < 17; y++) {
    const row = [];
    for (let x = 0; x < 17; x++) {
      const dx = x - 8, dy = y - 8;
      if (dx * dx + dy * dy > 72) { row.push(""); continue; }
      let c = dx + dy < -5 ? "#e8942c" : dx + dy > 5 ? "#8c4408" : "#b86014";
      for (const [deg, off, bend, light, dark] of BANDS) {
        const a = deg * Math.PI / 180;
        const u = dx * Math.cos(a) + dy * Math.sin(a);
        const v = dy * Math.cos(a) - dx * Math.sin(a);
        const d = Math.round(u - off - bend * (v * v / 64 - 0.5));
        if (d === 0) c = dx + dy > 7 ? "#c8741c" : light;
        else if (d === 1) c = dark;
      }
      row.push(c);
    }
    BALL.push(row);
  }

  function scene(f) {
    // ぷよんと弾む：跳ねて、着地で横に広がる
    const t = f % 24;
    const lift = [0, 0, 1, 1, 2, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const squash = [0, 0, -1, -1, 0, 0, 0, 0, 0, -1, 1, 2, 2, 1, 0, -1, -1, 0, 1, 0, 0, 0, 0, 0][t];
    const w = 17 + squash, h = 17 - squash;
    const x0 = 3 + Math.floor((17 - w) / 2), y0 = 21 - h - lift;
    for (let j = 0; j < h; j++) {
      const sj = Math.floor((j + 0.5) * 17 / h);
      for (let i = 0; i < w; i++) {
        const si = Math.floor((i + 0.5) * 17 / w);
        px(x0 + i, y0 + j, BALL[sj][si]);
      }
    }
    // はみ出した一本の輪ゴム
    const wig = Math.round(Math.sin(f * Math.PI / 6));
    px(x0 + w - 3, y0 + 1, "#ffc854"); px(x0 + w - 2, y0 + (wig > 0 ? 1 : 0), "#ffc854");
    px(x0 + w - 1, y0 + (wig > 0 ? 1 : 0), "#e8942c"); px(x0 + w - 1, y0 + 1, "#e8942c");
    // つや
    px(x0 + 4, y0 + 3, "#fff0b8"); px(x0 + 3, y0 + 4, "#fff0b8");
    const sh = Math.floor(f / 2) % 24;
    if (sh < 7) { px(x0 + 5 + sh, y0 + 2 + sh, "#fff0b8"); px(x0 + 6 + sh, y0 + 2 + sh, "#ffc854"); }
    // 着地の衝撃
    if (t >= 10 && t <= 13) {
      const d = t > 11 ? 1 : 0;
      dot(3 - d, 20 - d, "#d88a30"); dot(20 + d, 20 - d, "#d88a30");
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
return stat_rubber_band_ball_8bit;
},
function(){
const stat_index_tabs_8bit = (() => {
  // カラフル見出し付箋　12fps・48コマ
  const S = 24, N = 48, K = "#221638";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // [見出し色, 明るい色, 透けたフィルム, 影]
  const TABS = [
    ["#ec303c", "#ff8c84", "#ffd0d0", "#a80c28"],
    ["#ff8814", "#ffbc64", "#ffe0b8", "#bc5000"],
    ["#ffd018", "#fff074", "#fff6b8", "#c08c00"],
    ["#2cb448", "#84e884", "#ccf4cc", "#10702c"],
    ["#2874ec", "#7cb4ff", "#ccdeff", "#123ca0"]
  ];

  function scene(f) {
    // 台紙と吊り下げ穴
    for (let y = 2; y <= 20; y++) {
      for (let x = 3; x <= 14; x++) {
        if (y === 2 && (x === 3 || x === 14)) continue;
        px(x, y, x >= 13 || y === 20 ? "#c4c8e0" : "#ffffff");
      }
    }
    for (let x = 7; x <= 10; x++) px(x, 3, "#6c648c");
    TABS.forEach(([main, light, film, dark], k) => {
      const t = (f - k * 7 + N) % N;
      const flip = t < 10 ? [0, 1, 1, 2, 2, 2, 1, 1, 0, 0][t] : 0;
      const y = 5 + k * 3;
      // 台紙の上の透明フィルム部
      for (let x = 5; x <= 11; x++) {
        px(x, y, x < 7 ? "#ffffff" : film);
        px(x, y + 1, film);
      }
      px(4, y, dark); px(4, y + 1, dark);
      // 色の見出し端（めくれると先が持ち上がる）
      for (let x = 12; x <= 19; x++) {
        const up = flip && x >= 16 ? (flip > 1 && x >= 18 ? 2 : 1) : 0;
        px(x, y - up, x === 12 ? film : light);
        px(x, y + 1 - up, x === 19 ? dark : main);
      }
      if (flip) { px(18, y + 2 - flip, dark); px(19, y + 2 - flip, dark); }
      // つや
      const s = t - 10;
      if (s >= 0 && s < 8) { px(6 + s * 2, y, "#ffffff"); px(7 + s * 2, y, "#ffffff"); }
      if (flip > 1) { dot(22, y - 2, "#f0a010"); dot(21, y - 3, "#f0a010"); }
    });
    // 段の間の区切り線
    for (let k = 0; k < 4; k++) {
      for (let x = 4; x <= 11; x++) px(x, 7 + k * 3, "#e4e6f4");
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
return stat_index_tabs_8bit;
}
]);
