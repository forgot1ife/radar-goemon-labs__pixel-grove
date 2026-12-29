window.pixelBatch("7681-8bit",[
function(){
const burn_gel_dressing_8bit = (() => {
  // 救急ジェルシート　12fps・48コマ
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
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    for (let x = 2; x <= 20; x++) {
      const w = Math.round(Math.sin(x * 0.55 - f * Math.PI / 12) * 0.7);
      const end = x === 2 || x === 20;
      const top = 7 + w + (end ? 1 : 0), bot = 19 + w - (end ? 1 : 0);
      for (let y = top; y <= bot; y++) px(x, y, y >= bot - 1 ? "#b9c6dc" : (x + y) % 3 === 0 ? "#e2e9f4" : "#ffffff");
      if (x >= 5 && x <= 17) {
        const gt = 9 + w + (x === 5 || x === 17 ? 1 : 0), gb = 16 + w - (x === 5 || x === 17 ? 1 : 0);
        for (let y = gt; y <= gb; y++) {
          let c = y >= gb - 1 ? "#2fa6dc" : "#63d4f6";
          const sh = (x + y - Math.floor(f / 2) + 48) % 12;
          if (sh === 0) c = "#e8fdff";
          else if (sh === 1 || sh === 11) c = "#a6ecff";
          px(x, y, c);
        }
      }
    }
    const w = Math.round(Math.sin(19 * 0.55 - f * Math.PI / 12) * 0.7);
    art(16, 7 + w, ["ggg..", ".GGg.", "..GGg", "...GG"], { g: "#8c9abc", G: "#d3dcec" });
    px(3, 17 + w, "#23b56a"); px(4, 17 + w, "#23b56a"); px(5, 17 + w, "#23b56a"); px(4, 16 + w, "#23b56a"); px(4, 18 + w, "#23b56a");
    // 冷気の粒
    [[5, 0], [10, 17], [16, 33], [13, 8]].forEach(([x, s], i) => {
      const k = (t + s) % 24;
      const y = 5 - Math.floor(k / 6);
      dot(x, y, "#2fa6dc");
      if (k >= 6 && k < 16 && i < 3) { dot(x - 1, y, "#63d4f6"); dot(x + 1, y, "#63d4f6"); dot(x, y - 1, "#63d4f6"); dot(x, y + 1, "#63d4f6"); }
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
return burn_gel_dressing_8bit;
},
function(){
const toy_wooden_toolbox_8bit = (() => {
  // ごっこ道具箱　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 外周に濃い輪郭を足して描き出す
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
    const hop = s => { const k = (f + s) % 24; return k < 10 ? Math.round(Math.sin(k / 10 * Math.PI) * 1.4) : 0; };
    const a = hop(0), b = hop(16), c = hop(8);
    // ハンマー
    art(3, 4 - a, ["mMMMMM", "MMMMMm", "mmmmmm", "..Rr..", "..Rr..", "..Rr..", "..Rr..", "..Rr..", "..Rr..", "..Rr.."],
      { M: "#c98b4c", m: "#8a5428", R: "#e8404a", r: "#a81f38" });
    // のこぎり
    art(9, 3 - b, [".RRRR.", "RR..RR", "RRRRRr", ".SSSs.", "zSSSs.", ".SSSs.", "zSSSs.", ".SSSs.", "zSSSs.", ".SSSs.", "zSSSs."],
      { R: "#e8404a", r: "#a81f38", S: "#c4d4ec", s: "#7c8cb0", z: "#eef4ff" });
    const gl = Math.floor(f / 2) % 12;
    if (gl < 7) { px(10 + Math.floor(gl / 3), 6 - b + gl, "#ffffff"); px(10 + Math.floor(gl / 3), 7 - b + gl, "#ffffff"); }
    // スパナ
    art(15, 3 - c, ["YY..Y", "Y...Y", "YY.YY", "yYYYy", ".YYy.", ".Yy..", ".Yy..", ".Yy..", ".Yy..", ".Yy..", ".Yy.."],
      { Y: "#ffd21e", y: "#d89410" });
    // 側板と持ち手
    rect(2, 9, 2, 6, "#e9bd7e"); rect(19, 9, 2, 6, "#d29a58");
    rect(2, 10, 19, 1, "#f8d9a0"); rect(2, 11, 19, 1, "#b87c3e");
    // 箱の前板
    rect(2, 14, 19, 7, "#eec48a");
    rect(2, 14, 19, 1, "#ffe4b4"); rect(2, 17, 19, 1, "#b87c3e"); rect(2, 20, 19, 1, "#b87c3e");
    px(4, 15, "#5a5f78"); px(18, 15, "#5a5f78"); px(4, 19, "#5a5f78"); px(18, 19, "#5a5f78");
    px(8, 16, "#d29a58"); px(9, 16, "#d29a58"); px(13, 19, "#d29a58"); px(14, 19, "#d29a58"); px(15, 19, "#d29a58");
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
return toy_wooden_toolbox_8bit;
},
function(){
const bmx_quarter_ramp_8bit = (() => {
  // クォーターランプ　12fps・24コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const surf = x => Math.round(16 - 12 * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((x - 2) / 14.4, 2)))));
    // 曲面の板と側面
    for (let x = 2; x <= 16; x++) {
      const y = surf(x);
      const next = x < 16 ? surf(x + 1) : y;
      const low = Math.max(y + 2, y + (y - next));
      for (let k = y; k <= 20; k++) px(x, k, k <= low ? "#3c94ff" : "#17479c");
      px(x, y, "#ffffff");
      for (let k = next + 1; k < y; k++) px(x, k, "#ffffff");
      px(x, y + 1, "#8cc8ff");
    }
    // 裏の白い枠組み
    rect(17, 4, 4, 17, "#17479c");
    rect(17, 4, 1, 17, "#eef3ff"); rect(20, 4, 1, 17, "#b4bfd8");
    rect(17, 11, 4, 1, "#eef3ff");
    line(18, 6, 19, 10, "#b4bfd8"); line(19, 13, 18, 18, "#b4bfd8");
    rect(16, 3, 5, 2, "#eef3ff"); rect(15, 3, 2, 2, "#ffc62a");
    rect(2, 19, 19, 2, "#eef3ff"); rect(2, 20, 19, 1, "#b4bfd8");
    for (const x of [8, 13]) rect(x, surf(x) + 3, 1, Math.max(0, 19 - surf(x) - 3), "#eef3ff");
    // 駆け上がるスピード光
    for (const st of [0, 12]) {
      const p = ((f + st) % 24) / 24;
      const head = 2 + p * p * 4 + p * 10;
      for (let i = 0; i < 4; i++) {
        const x = Math.round(head - i * 0.9);
        if (x < 2 || x > 16) continue;
        px(x, surf(x) + 1, i < 2 ? "#ffffff" : "#d8f0ff");
        const oy = surf(x) - 4;
        if (x <= 13 && oy >= 2) dot(x - 1, oy, i < 2 ? "#1878e8" : "#60b4ff");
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
return bmx_quarter_ramp_8bit;
},
function(){
const linen_wrap_apron_dress_8bit = (() => {
  // リネンエプロン服　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    art(6, 2, [
      "Ll.....lL",
      "LL.....LL",
      ".LL...LL.",
      ".LLl.lLL.",
      ".LLLLLLLs",
      ".lLLLLLls",
      ".LLLLLLLs"
    ], { L: "#efdcb4", l: "#fff3d4", s: "#c6a676" });
    // ふんわりAラインの裾
    for (let y = 9; y <= 20; y++) {
      const half = 4 + Math.round((y - 9) * 0.45);
      for (let x = 11 - half; x <= 11 + half; x++) {
        const hem = 19 + Math.round(Math.sin(x * 0.85 - f * Math.PI / 12) * 0.9);
        if (y > hem) continue;
        const fold = Math.sin((x - 11) * 1.5 * (8 / half) - f * Math.PI / 24 * 2 + 1);
        let c = fold > 0.6 ? "#fff3d4" : fold < -0.6 ? "#c6a676" : "#efdcb4";
        if (y === hem) c = "#a98757";
        px(x, y, c);
      }
    }
    // 腰ひもと大きなリボン
    rect(7, 9, 9, 2, "#b9894e");
    const s = Math.round(Math.sin(t / 48 * Math.PI * 4));
    art(6, 8, [
      "kkk...kkk",
      "kBBk.kBBk",
      "kBbbKbbBk",
      "kBBkKkBBk",
      "kkk.K.kkk"
    ], { k: "#6e4524", B: "#d9a45e", b: "#a8713a", K: "#f0c47c" });
    line(10, 13, 8 - s, 17, "#c48c4a"); line(12, 13, 14 + s, 17, "#c48c4a");
    px(8 - s, 17, "#8a5a2c"); px(14 + s, 17, "#8a5a2c");
    if (t % 24 < 12) { dot(2, 12 + Math.floor((t % 12) / 4), "#b9a080"); dot(20, 9 + Math.floor((t % 12) / 4), "#b9a080"); }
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
return linen_wrap_apron_dress_8bit;
},
function(){
const cranberry_spiced_wassail_8bit = (() => {
  // ワッセイル　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const bob = Math.round(Math.sin(f / 48 * Math.PI * 4) * 0.6);
    // 赤い取っ手
    art(16, 11, ["RRR..", "rrRR.", "...Rr", "...Rr", "..RRr", "RRRr.", "rrr.."], { R: "#e53c46", r: "#9c1a32" });
    // マグ
    art(2, 9, [
      "..hhhhhhhhhhh..",
      "hhaaaaaaaaaaahh",
      "hcAAAAAAAAAAAch",
      "WcccccccccccccS",
      "WWccccccccccccS",
      "WWccGccRcGcccSS",
      "WWcGGGRRGGGccSS",
      "WWccccRccccccSS",
      ".WccccccccccSS.",
      ".sWcccccccccSs.",
      "..ssSSSSSSSss.."
    ], { h: "#fff6e0", a: "#8a0f2c", A: "#b4163a", c: "#f3dfbc", W: "#fff6e0", S: "#d2b488", s: "#a9875c", G: "#1f8a48", R: "#e53c46" });
    // 浮かぶ林檎・シナモン・八角
    art(4, 8 + bob, [".rrr.", "rYYYr", "rYsYr"], { r: "#d8283c", Y: "#ffe49a", s: "#8a5a2a" });
    line(10, 11, 16, 5, "#b06a30"); line(11, 11, 17, 5, "#7a3e18");
    px(16, 5, "#e8a860");
    art(9 , 10 - bob, [".n.", "nyn", ".n."], { n: "#6a3416", y: "#e8a040" });
    // 立ちのぼる湯気
    [[5, 0], [9, 2.4], [13, 4.4]].forEach(([x, ph]) => {
      for (let k = 0; k < 5; k++) {
        if ((k - Math.floor(f / 3) + Math.round(ph * 2) + 48) % 8 >= 6) continue;
        dot(x + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12 + ph) * 1.1), 6 - k, "#9d93b8");
      }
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
return cranberry_spiced_wassail_8bit;
},
function(){
const filigree_hair_comb_8bit = (() => {
  // 透かし真珠の櫛　12fps・40コマ
  const S = 24, N = 40;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 40;
    // 櫛歯
    for (let i = 0; i < 6; i++) {
      const x = [3, 6, 9, 13, 16, 19][i];
      const len = i === 0 || i === 5 ? 5 : 7;
      rect(x, 14, 1, len, "#c9d2e6"); px(x, 14, "#ffffff"); px(x, 13 + len, "#8a95b4");
    }
    // 銀の透かしアーチ
    art(2, 4, [
      ".......SSSSS.......",
      ".....SSd.d.dSS.....",
      "...SSdSSd.dSSdSS...",
      "..SddSddSdSddSddS..",
      ".SddSSdSdddSdSSddS.",
      "SddSddSdSdSdSddSddS",
      "SdSdSSddSdSddSSdSdS",
      "SddSSddSSdSSddSSddS",
      "SSSSSSSSSSSSSSSSSSS",
      "sssssssssssssssssss"
    ], { S: "#9aa8cc", s: "#66729a", d: "#353a62" });
    // 透かしを走る光
    const sweep = 2 + Math.floor(t * 30 / 40) - 4;
    for (let y = 4; y < 13; y++) {
      const x = sweep + (13 - y) * 0.5 | 0;
      if (x >= 2 && x <= 20 && g[y * S + x] === "#9aa8cc") px(x, y, "#eef4ff");
    }
    // 五粒の真珠
    [[3, 10], [6, 6], [10, 3], [15, 6], [18, 10]].forEach(([x, y], i) => {
      art(x - 1, y - 1, [".WW.", "WHWp", "WWpP", ".pP."], { W: "#fbf6ff", H: "#ffffff", p: "#d8cae8", P: "#a795c4" });
      for (const [ox, oy] of [[0, -1], [1, -1], [-1, 0], [2, 0], [-1, 1], [2, 1], [0, 2], [1, 2]]) {
        const c = g[(y - 1 + oy + 0) * S + x - 1 + ox + 0];
        if (i === 2 && oy < 0) continue;
        if (c === "#9aa8cc" || c === "#66729a") px(x - 1 + ox, y - 1 + oy, "#353a62");
      }
      const k = (t - i * 6 + 40) % 40;
      if (k < 6) {
        dot(x, y - 1, "#ffffff");
        const c = "#5ac8ff";
        if (k >= 2) { dot(x, y - 2, c); dot(x - 2, y - 1, c); dot(x + 3, y - 1, c); }
      }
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
return filigree_hair_comb_8bit;
},
function(){
const terrazzo_stone_slab_8bit = (() => {
  // テラゾー石板　12fps・40コマ
  const S = 24, N = 40;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 40;
    rect(2, 2, 19, 16, "#f6ebd2");
    rect(2, 2, 19, 1, "#fffaf0"); rect(2, 3, 1, 15, "#fffaf0");
    rect(2, 18, 19, 3, "#c3ab82"); rect(2, 20, 19, 1, "#9a825c");
    const chip = (x, y, rows, a, b) => art(x, y, rows, { a, b });
    const R = ["#c8543a", "#8e2e20"], B = ["#2c4488", "#18264e"], Y = ["#e0a428", "#a86c12"], G = ["#358a5c", "#1c5436"];
    chip(3, 4, ["aa.", "aab"], ...R);
    chip(8, 3, [".a", "ab", "b."], ...B);
    chip(12, 4, ["aaa", ".ab"], ...Y);
    chip(17, 3, ["a.", "aa", ".b"], ...G);
    chip(5, 8, [".aa", "aab", ".b."], ...G);
    chip(10, 8, ["aa..", "aaab", ".bb."], ...R);
    chip(16, 8, ["aa", "ab", "bb"], ...B);
    chip(2, 12, ["ab", ".b"], ...B);
    chip(6, 13, ["aaa", "ab."], ...Y);
    chip(12, 13, [".a.", "aab"], ...G);
    chip(16, 14, ["aab", ".b."], ...R);
    chip(19, 12, ["a", "b"], ...Y);
    [[7, 6], [15, 7], [4, 16], [10, 16], [14, 11], [19, 6], [9, 12]].forEach(([x, y], i) => px(x, y, ["#8e2e20", "#2c4488", "#358a5c", "#e0a428"][i % 4]));
    px(5, 19, "#c8543a"); px(10, 19, "#2c4488"); px(14, 19, "#e0a428"); px(18, 19, "#358a5c");
    // 磨き面を走る斜めの光沢
    const s = t * 2 - 8;
    for (let y = 2; y < 18; y++) for (const k of [0, 1, 4]) {
      const x = s + 24 - y - 14 + k;
      if (x >= 2 && x <= 20) {
        const c = g[y * S + x];
        px(x, y, c === "#f6ebd2" || c === "#fffaf0" ? "#ffffff" : c === "#c8543a" ? "#f29a80" : c === "#2c4488" ? "#7c98e0" : c === "#e0a428" ? "#ffdc7a" : c === "#358a5c" ? "#80d0a0" : c);
      }
    }
    if (t >= 30 && t < 38) { px(18, 5, "#ffffff"); px(17, 5, "#ffffff"); px(19, 5, "#ffffff"); px(18, 4, "#ffffff"); px(18, 6, "#ffffff"); }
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
return terrazzo_stone_slab_8bit;
},
function(){
const sanshin_okinawa_lute_8bit = (() => {
  // 三線　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    // 黒い棹と天
    line(10, 13, 17, 6, "#3a2c48"); line(11, 13, 18, 6, "#1c1428"); line(11, 14, 18, 7, "#1c1428");
    art(16, 2, ["..kkk", ".kKKk", ".kKk.", "kKk..", "kk..."], { k: "#1c1428", K: "#5a4670" });
    // 糸巻き
    px(15, 4, "#f4ead0"); px(16, 5, "#f4ead0"); px(19, 8, "#f4ead0"); px(20, 9, "#f4ead0"); px(14, 6, "#f4ead0"); px(15, 7, "#f4ead0");
    // 胴（赤い胴巻きと蛇皮）
    art(2, 10, [
      "...RRRRR...",
      ".RRyRyRyRR.",
      ".RhhhhhhhR.",
      "RyhShhShhyr",
      "RhhhShhShhr",
      "RyhShShShyr",
      "RhhhhShhhhr",
      "RyhShhShhyr",
      ".RhhhhhhhR.",
      ".rryryryrr.",
      "...rrrrr..."
    ], { R: "#d62f3c", r: "#95182e", y: "#ffc93c", h: "#f0e2b4", S: "#8c7444" });
    // 三本の弦と弾み
    const env = t % 16 < 10 ? 1 - (t % 16) / 12 : 0;
    const vib = env > 0.15 ? (f % 2 ? 1 : -1) : 0;
    for (let i = 0; i <= 12; i++) {
      const x = 6 + i, y = 16 - i;
      const w = Math.round(Math.sin(i / 12 * Math.PI) * env) * vib;
      px(x + w, y + w, "#ffffff");
      if (i < 8 && i % 2 === 0) px(x + 1 + w, y + 1 + w, "#c8c0d8");
    }
    rect(5, 17, 3, 1, "#1c1428");
    // 音符
    function note(x, y, c) { dot(x + 1, y, c); dot(x + 2, y, c); dot(x + 1, y + 1, c); dot(x + 1, y + 2, c); dot(x, y + 2, c); dot(x, y + 3, c); dot(x + 1, y + 3, c); }
    note(3, 5 - Math.floor((t % 24) / 8), t < 24 ? "#e8407a" : "#1f8ce0");
    note(17, 16 - Math.floor(((t + 12) % 24) / 8), t < 24 ? "#f0a018" : "#25a860");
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
return sanshin_okinawa_lute_8bit;
},
function(){
const bridge_love_lock_fence_8bit = (() => {
  // 愛の南京錠柵　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    rect(3, 5, 17, 14, "#1c4438");
    for (let x = 5; x <= 17; x += 4) rect(x, 5, 1, 14, "#3f9472");
    rect(3, 10, 17, 1, "#3f9472"); rect(3, 15, 17, 1, "#2f7a5c");
    rect(2, 4, 19, 2, "#3f9472"); rect(2, 4, 19, 1, "#7cd0a4");
    rect(2, 18, 19, 2, "#2f7a5c"); rect(2, 18, 19, 1, "#5cb48a");
    for (const x of [2, 19]) {
      rect(x, 4, 2, 17, "#3f9472"); rect(x, 4, 1, 17, "#7cd0a4");
      art(x, 2, ["hg", "gg"], { h: "#b8f0d0", g: "#3f9472" });
    }
    const cols = { R: ["#ff8088", "#e0283c", "#8c1028"], Y: ["#fff08a", "#ffbe1c", "#a86c08"], B: ["#8cc8ff", "#2878e8", "#123c94"], P: ["#ffc0da", "#ff5c9c", "#a82460"] };
    [[4, 7, "R", 0], [9, 6, "Y", 9], [14, 7, "B", 18], [5, 13, "B", 27], [10, 12, "P", 36], [15, 13, "Y", 4], [9, 16, "R", 22]].forEach(([x, y, k, s], i) => {
      const sway = i % 2 === 0 ? Math.round(Math.sin((t + s) * Math.PI / 12) * 0.7) : 0;
      const [h, m, d] = cols[k];
      px(x + 1, y - 1, "#e6ecf8"); px(x, y, "#e6ecf8"); px(x + 2, y, "#aab4cc");
      const small = y > 15;
      art(x - 1 + sway + 1, y + 1, small ? ["hmm", "mdd"] : ["hmm", "mkm", "ddd"], { h, m, d, k: "#2a1830" });
      const g2 = (t - s + 48) % 48;
      if (g2 < 6) {
        px(x + sway, y + 1, "#ffffff");
        if (g2 >= 2) { px(x + sway - 1, y + 1, "#ffffff"); px(x + sway + 1, y + 1, "#ffffff"); px(x + sway, y, "#ffffff"); px(x + sway, y + 2, "#ffffff"); }
      }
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
return bridge_love_lock_fence_8bit;
},
function(){
const cobble_gutter_stream_8bit = (() => {
  // 石畳のせせらぎ　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    rect(2, 2, 19, 19, "#4a4660");
    // 左の丸石畳
    const stone = (x, y, w, h) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 2 && h > 2) continue;
        px(x + i, y + j, j === 0 || i === 0 ? "#d9dbe6" : j === h - 1 || i === w - 1 ? "#848399" : "#adaec0");
      }
    };
    stone(2, 2, 4, 4); stone(6, 2, 2, 3);
    stone(2, 7, 3, 4); stone(5, 6, 3, 4);
    stone(2, 11, 4, 4); stone(6, 11, 2, 4);
    stone(2, 16, 3, 5); stone(5, 16, 3, 5);
    // 右の縁石
    for (const [y, h] of [[2, 6], [9, 6], [16, 5]]) { rect(17, y, 4, h, "#c4bcae"); rect(17, y, 4, 1, "#e8e2d4"); rect(20, y, 1, h, "#968e86"); }
    // 水路
    rect(8, 2, 9, 19, "#2f9ede");
    rect(8, 2, 1, 19, "#14486e"); rect(9, 2, 1, 19, "#1d70b0"); rect(16, 2, 1, 19, "#5cc0ee");
    [[10, 0], [12, 9], [14, 4], [11, 14], [13, 17], [15, 12]].forEach(([x, s]) => {
      const y = (s + Math.floor(f * 19 / 48 * 2)) % 19;
      for (let k = 0; k < 3; k++) px(x + (k === 2 ? 1 : 0), 2 + (y + k) % 19, k === 1 ? "#e4fbff" : "#8fdcfa");
    });
    // 流れる緑の葉
    const ly = (7 + Math.floor(t * 19 / 48)) % 19;
    const sx = 10 + Math.round(Math.sin(t / 48 * Math.PI * 4));
    [".gL..", "gLLd.", "gLdgd", ".gdgd", "..ddk"].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = { g: "#8ee04c", L: "#e0ff9a", d: "#2e8a34", k: "#1c5428" }[row[i]];
        if (c) px(sx + i, 2 + (ly + j) % 19, c);
      }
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
return cobble_gutter_stream_8bit;
}
]);
