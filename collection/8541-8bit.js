window.pixelBatch("8541-8bit",[
function(){
const terr_salt_evaporation_pans_8bit = (() => {
  // 海辺の塩田　12fps・48コマ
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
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
  // 土の畦と側面
  rect(3, 3, 18, 15, "#c8925c");
  rect(3, 3, 18, 1, "#e8bc84");
  rect(3, 18, 18, 3, "#7c4c30");
  rect(3, 18, 18, 1, "#a06840");
  px(6, 19, "#c8925c"); px(14, 20, "#c8925c"); px(18, 19, "#c8925c");
  // 四枚の池
  const pools = [[4, 4, "#2c78d0", "#8cd0ff"], [13, 4, "#70c4e8", "#d8f6ff"], [4, 11, "#f48cac", "#ffd4e0"], [13, 11, "#f8c4d0", "#ffffff"]];
  pools.forEach(([x, y, base, lite], n) => {
    rect(x, y, 7, 6, "#f4f0ec");
    rect(x + 1, y + 1, 6, 5, base);
    const t = (Math.floor(f / 4) + n * 3) % 6;
    px(x + 1 + t, y + 2, lite); if (t < 5) px(x + 2 + t, y + 2, lite);
    px(x + 6 - t, y + 4, lite);
  });
  rect(11, 3, 2, 15, "#c8925c");
  rect(3, 10, 18, 1, "#c8925c");
  // 塩の山
  const mound = ["..WW..", ".WWWs.", "WWWWss"];
  stamp(14, 13, mound, { W: "#ffffff", s: "#b8c4e0" });
  stamp(5, 14, [".WW.", "WWWs"], { W: "#ffffff", s: "#e0a8c0" });
  const t = f % 24;
  if (t < 12) spark(17, 12, t > 2 && t < 9 ? 2 : 1, "#ffffff");
  else spark(8, 6, t > 14 && t < 21 ? 2 : 1, "#ffffff");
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
return terr_salt_evaporation_pans_8bit;
},
function(){
const bg_submarine_kelp_ruin_8bit = (() => {
  // 海底の神殿遺跡　12fps・48コマ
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
  const sea = ["#58d8d0", "#30bcc0", "#189cac", "#107c98", "#0c6080"];
  for (let y = 2; y <= 20; y++) rect(2, y, 19, 1, sea[Math.min(4, Math.floor((y - 2) / 3.6))]);
  // 斜めの光条
  const s = Math.round(Math.sin(f * Math.PI / 24) * 1.5);
  for (let y = 2; y <= 16; y++) {
    for (const [x0, w] of [[5, 2], [12, 1], [17, 2]]) {
      for (let i = 0; i < w; i++) {
        const x = x0 + s + i - Math.floor((y - 2) / 3);
        if (x >= 2 && x <= 20) px(x, y, y < 7 ? "#a8f8e8" : "#40c0c4");
      }
    }
  }
  // 大理石の柱
  for (const [x, top] of [[5, 6], [14, 4]]) {
    rect(x - 1, top - 1, 5, 1, "#083850");
    rect(x - 1, top + 2, 1, 17 - top - 2, "#083850");
    rect(x + 3, top + 2, 1, 17 - top - 2, "#083850");
    rect(x - 1, top, 5, 1, "#f4f8e8");
    rect(x - 1, top + 1, 5, 1, "#a8bcb0");
    rect(x, top + 2, 3, 17 - top - 2, "#d8e4d4");
    rect(x, top + 2, 1, 17 - top - 2, "#f4f8e8");
    rect(x + 2, top + 2, 1, 17 - top - 2, "#8ca49c");
    rect(x - 1, 17, 5, 1, "#c0d0c0");
    px(x, top + 1, "#3c9048"); px(x + 1, top + 5, "#3c9048"); px(x, top + 6, "#3c9048");
  }
  rect(2, 18, 19, 3, "#d0b87c");
  for (const x of [4, 9, 12, 18]) px(x, 19, "#a08850");
  // 揺れる海藻
  for (const [x, h, p] of [[3, 9, 0], [11, 6, 2], [19, 11, 4]]) {
    for (let j = 0; j < h; j++) {
      const dx = Math.round(Math.sin(f * Math.PI / 12 + p + j * 0.7) * Math.min(1, j / 3));
      px(x + dx, 19 - j, "#186c30");
      if (j % 3 === 1) px(x + dx + (x > 12 ? -1 : 1), 19 - j, "#5cc83c");
    }
  }
  // 魚群
  for (const [ox, y] of [[0, 8], [6, 11], [10, 6]]) {
    const x = 2 + (ox + Math.floor(f * 19 / 48)) % 19;
    for (const [dx, dy, c] of [[0, -1, "#102c70"], [0, 1, "#102c70"], [1, 0, "#2458e0"], [2, 0, "#78c8ff"]]) {
      if (x + dx <= 20) px(x + dx, y + dy, c);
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
return bg_submarine_kelp_ruin_8bit;
},
function(){
const sport_boxing_headgear_8bit = (() => {
  // ボクシングのヘッドギア　12fps・48コマ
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
  // 指定色の面だけを斜めの光が横切る
  function shine(pos, targets, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = x + y - pos;
        if ((d === 0 || d === 1) && targets.includes(g[y * S + x])) g[y * S + x] = c;
      }
    }
  }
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
  const b = f % 24 >= 8 && f % 24 < 16 ? -1 : 0;
  const P = { B: "#2468e8", h: "#64a8ff", d: "#1840a8", D: "#182458", W: "#ffffff", w: "#c4d4f0", R: "#f03040" };
  art(3, 4 + b, [
    "......hhhhhh......",
    "....hhBBBBBBBB....",
    "..hhBBBBBBBBBBBd..",
    ".hBBBWWWWWWWWBBBd.",
    ".hBBBwwwRRwwwBBBd.",
    "hBBBBBBBBBBBBBBBBd",
    "hBBDdddddddddDBBBd",
    "hBBDDDDDDDDDDDBBBd",
    "hhhBDDDDDDDDDBhhhd",
    "BBBBBDDDDDDDBBBBdd",
    "BBdBBDDDDDDDBBdBdd",
    ".BBBBBDDDDDBBBBdd.",
    ".dBBBhhhhhhhhBBdd.",
    "..dBBBBBBBBBBBdd..",
    "....dddhhhhddd....",
    "......dWWWWd......"
  ], P);
  // 耳当ての縫い目と丸穴
  for (const x of [4, 18]) { rect(x, 13 + b, 2, 2, P.D); px(x, 13 + b, P.h); }
  px(9, 17 + b, P.d); px(14, 17 + b, P.d);
  shine((f % 48) + 4, ["#2468e8", "#1840a8", "#64a8ff"], "#d8f0ff");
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
return sport_boxing_headgear_8bit;
},
function(){
const cloth_conical_non_la_8bit = (() => {
  // ベトナムの円錐笠　12fps・48コマ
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 指定色の面だけを斜めの光が横切る
  function shine(pos, targets, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = x + y - pos;
        if ((d === 0 || d === 1) && targets.includes(g[y * S + x])) g[y * S + x] = c;
      }
    }
  }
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
  const tilt = Math.round(Math.sin(f * Math.PI / 24));
  const sway = Math.round(Math.sin(f * Math.PI / 12) * 1.2);
  // 顎紐リボン
  for (const x of [8, 15]) {
    rect(x, 13, 1, 3, "#d81c34");
    for (let j = 0; j < 4; j++) px(x + (x < 12 ? 1 : -1) * Math.floor(j / 2) + Math.round(sway * j / 3), 16 + j, "#d81c34");
  }
  stamp(10 + sway, 18, ["RRRR", "rRRr", "r..r"], { R: "#f4384c", r: "#a80c24" });
  // 笠
  for (let x = 2; x <= 20; x++) {
    const lift = Math.round(tilt * (x - 11) / 9);
    const u = Math.abs(x - 11);
    const top = 3 + Math.round(u * 0.95) + Math.round(lift * 0.3);
    const bot = (u > 7 ? 13 : u > 3 ? 14 : 15) + lift;
    for (let y = Math.min(top, bot - 1); y <= bot; y++) {
      const c = y === bot ? "#b47c20" : y === bot - 1 ? "#d8a434" : x < 9 ? "#ffe890" : x < 14 ? "#f8d468" : "#e8b848";
      px(x, y, c);
    }
  }
  // 放射状の葉脈と編み輪
  for (const x of [4, 8, 14, 18]) line(11, 4, x, 12, x < 11 ? "#e0b048" : "#c08828");
  for (let x = 6; x <= 16; x++) if (x % 2) px(x, 9, "#c89030");
  for (let x = 4; x <= 18; x++) if (x % 2 === 0) px(x, 12, "#c89030");
  stamp(10, 2, ["YY", "YY"], { Y: "#f0b838" });
  px(10, 2, "#fff4bc");
  shine((f % 48) + 4, ["#ffe890", "#f8d468"], "#fffbe0");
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
return cloth_conical_non_la_8bit;
},
function(){
const drink_japanese_yuzu_shochu_pot_8bit = (() => {
  // 黒ぢょかと柚子焼酎　12fps・48コマ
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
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
  // 竹の持ち手
  for (const [x, y] of [[5, 10], [4, 9], [4, 8], [4, 7], [5, 6], [6, 5], [7, 4], [8, 4], [9, 4], [10, 4], [11, 4], [12, 5], [13, 6], [14, 7], [14, 8], [14, 9], [13, 10]]) rect(x, y, 1, 2, y < 6 ? "#f4c468" : "#c88c38");
  // 注ぎ口
  for (const [x, y] of [[15, 12], [16, 11], [17, 10], [18, 9]]) rect(x, y, 2, 2, "#4c4260");
  px(18, 8, "#8c80a8"); px(19, 8, "#8c80a8");
  // 黒ぢょか
  stamp(2, 8, [
    "......kmmk......",
    "....mmmmmmmm....",
    "..hhhhhmmmmmmm..",
    ".hWhmmmmmmmmmmk.",
    "hWhmmmmmmmmmmmmk",
    "hhmmmmmmmmmmmmkk",
    "GGGGGGGGGGGGGGGG",
    "mmmmmmmmmmmmmkkk",
    ".mmmmmmmmmmmkkk.",
    "...kkkkkkkkkk..."
  ], { m: "#564a72", h: "#9488bc", W: "#ffffff", k: "#3a304e", G: "#b0a4d0" });
  // お猪口
  stamp(14, 15, ["WWWWWWW", "WaaaaaW", "WWWWWWs", ".BBBBs.", "..WWs.."], { W: "#ffffff", s: "#bcc8e0", a: "#b8e8f8", B: "#3464c8" });
  // 柚子
  stamp(3, 16, ["..G.", ".YY.", "YwYY", "YYYo", ".oo."], { G: "#48a830", Y: "#ffd428", w: "#fff4a0", o: "#d89408" });
  const phase = f * Math.PI / 12;
  for (const [x, y0, h, p] of [[9, 4, 3, 0], [19, 6, 4, 2]]) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 3) + 48 + p) % 4 === 3) continue;
      dot(x + Math.round(Math.sin(k * 1.3 - phase + p)), y0 - k, "#8c94b8");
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
return drink_japanese_yuzu_shochu_pot_8bit;
},
function(){
const toy_wooden_hammer_ball_bench_8bit = (() => {
  // 玉落とし台　12fps・48コマ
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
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
  // 台
  rect(3, 11, 16, 2, "#e8ac60");
  rect(3, 11, 16, 1, "#ffd498");
  rect(3, 13, 2, 8, "#c88440");
  rect(17, 13, 2, 8, "#a86830");
  rect(5, 13, 12, 6, "#5c301c");
  line(16, 15, 5, 17, "#c88440");
  rect(5, 19, 12, 1, "#e8ac60");
  const balls = { B: ["#2878e8", "#1848a0", "#b8dcff"], Y: ["#ffd020", "#c08800", "#fff4b0"], R: ["#f02c38", "#a01024", "#ffc4c4"] };
  const ball = (x, y, k, h) => {
    const [a, b, w] = balls[k];
    stamp(x, y, [".AA.", "AWAA", "AAAb", ".bb."].slice(0, h), { A: a, b: b, W: w });
  };
  ball(4, 7, "B", 4);
  ball(9, 7, "Y", 4);
  // 赤玉は叩かれて沈み、下の出口から転がり出て戻る
  if (f < 12) ball(14, 7, "R", 4);
  else if (f < 16) ball(14, 7 + (f - 11), "R", Math.max(1, 4 - (f - 11)));
  else if (f < 36) {
    const t = Math.min(1, (f - 16) / 14);
    ball(13 - Math.round(t * 8), 14 + Math.round(t * 2), "R", 4);
  } else if (f < 40) ball(5, 16, "R", 4);
  else ball(14, 10 - Math.round((f - 39) * 3 / 8), "R", Math.min(4, 1 + Math.floor((f - 40) / 2)));
  // 木ハンマー
  const lift = f < 8 ? 2 : f < 11 ? 2 - (f - 7) : f < 18 ? -1 : Math.min(2, Math.floor((f - 18) / 3) - 1);
  const drop = 2 - lift;
  for (let i = 0; i < 6; i++) rect(18 + Math.floor(i / 2), 4 + drop + i, 2, 1, i > 3 ? "#a86830" : "#e8ac60");
  stamp(13, 2 + drop, [".dOOd.", "OLLLOd", "OOOOOd", ".dOOd."], { O: "#e8ac60", L: "#ffd498", d: "#a86830" });
  if (f >= 11 && f < 17) { dot(12, 6, "#f4a000"); dot(11, 4, "#f4a000"); dot(21, 3, "#f4a000"); }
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
return toy_wooden_hammer_ball_bench_8bit;
},
function(){
const deco_brass_dragonfly_hook_8bit = (() => {
  // 真鍮のトンボ飾り　12fps・48コマ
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // 指定色の面だけを斜めの光が横切る
  function shine(pos, targets, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = x + y - pos;
        if ((d === 0 || d === 1) && targets.includes(g[y * S + x])) g[y * S + x] = c;
      }
    }
  }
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
  const flap = f % 24 >= 6 && f % 24 < 12 ? 1 : 0;
  const P = { Y: "#eeb430", W: "#fff6c0", c: "#dcf8ee", s: "#98d4cc", d: "#a86c14", G: "#18a880", g: "#d8fff4" };
  const upper = [
    "YYY......",
    "YccYYY...",
    "YsccYccY.",
    ".YYsccYcY",
    "...YYYYYY"
  ];
  const lower = [
    "...YYYYYY",
    ".YYccYccY",
    "YccYccsY.",
    "YsssYYY..",
    ".YYY....."
  ];
  const flip = (rows) => rows.map((r) => r.split("").reverse().join(""));
  stamp(2, 4 + flap, upper, P);
  stamp(12, 4 + flap, flip(upper), P);
  stamp(2, 11 - flap, lower, P);
  stamp(12, 11 - flap, flip(lower), P);
  // 節のある尻尾と丸まったフック
  stamp(10, 7, ["YWd", "YWd", "YWd", "YWd", "WYd", "ddd", "WYd", "ddd", "WYd", "ddd", "WYd", "WYd"], P);
  stamp(13, 16, ["..Y", "..Y", "W.Y", "YYd", ".d."].map((r) => r), P);
  stamp(11, 19, ["YYY", ".dd"], P);
  // 胸と目玉
  stamp(9, 6, [".YYY.", "YWGYd", "YGGGd", ".ddd."], P);
  stamp(8, 2, [".GG.GG.", "GgGdGgG", "GGGYGGG", ".GYYYG."], P);
  shine((f % 48) + 4, ["#eeb430", "#dcf8ee"], "#ffffff");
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
return deco_brass_dragonfly_hook_8bit;
},
function(){
const mat_stibnite_silver_blades_8bit = (() => {
  // 輝安鉱の剣結晶　12fps・48コマ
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // 指定色の面だけを斜めの光が横切る
  function shine(pos, targets, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = x + y - pos;
        if ((d === 0 || d === 1) && targets.includes(g[y * S + x])) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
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
  const P = { L: "#ccd8f0", M: "#98a6c4", D: "#566080", W: "#ffffff" };
  const blade = (bx, by, tx, ty, w) => {
    const n = Math.max(Math.abs(tx - bx), Math.abs(ty - by));
    const cells = [];
    for (let i = 0; i <= n; i++) {
      const x = Math.round(bx + (tx - bx) * i / n);
      const y = Math.round(by + (ty - by) * i / n);
      const width = i > n - 2 ? 1 : i > n - 4 ? Math.min(2, w) : w;
      for (let k = 0; k < width; k++) cells.push([x + k, y, k === 0 ? "L" : k === width - 1 ? "D" : "M"]);
    }
    const rows = [];
    for (let y = 0; y < S; y++) rows.push(new Array(S).fill("."));
    for (const [x, y, c] of cells) rows[y][x] = c;
    stamp(0, 0, rows.map((r) => r.join("")), P);
  };
  blade(7, 16, 2, 7, 4);
  blade(12, 16, 17, 7, 4);
  blade(10, 16, 10, 2, 4);
  // 母岩
  stamp(2, 15, [
    "......rr..rrr......",
    "...rrrRRrrRRRrrr...",
    ".rrRRRRRRkRRRRRRrr.",
    "rRRRkRRRRRRRRkRRRkk",
    "RRkRRRRkRRRRRRRkkkk",
    ".kkkkkkkkkkkkkkkkk."
  ], { r: "#a08890", R: "#6c5460", k: "#43303c" });
  const t = (f % 24) * 2 + 6;
  shine(t, ["#ccd8f0", "#98a6c4", "#566080"], "#ffffff");
  if (f % 24 >= 12 && f % 24 < 20) spark(20, 4, f % 24 >= 14 && f % 24 < 18 ? 2 : 1, "#6890e0");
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
return mat_stibnite_silver_blades_8bit;
},
function(){
const inst_chinese_guqin_seven_8bit = (() => {
  // 七弦の古琴　12fps・48コマ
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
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
  const off = (x) => -Math.floor((x - 2) / 3);
  // 漆黒の胴（くびれと丸い頭）
  for (let x = 2; x <= 20; x++) {
    const waist = x === 7 || x === 14 || x === 15;
    let a = waist ? 11 : 10, b = waist ? 18 : 19;
    if (x === 2 || x === 20) { a = 11; b = 18; }
    for (let y = a; y <= b; y++) px(x, y + off(x), y === a ? "#8c6c9c" : y === b ? "#241630" : "#3c2844");
  }
  // 岳山と龍齦
  for (let y = 12; y <= 17; y++) { px(18, y + off(18), "#e89848"); px(4, y + off(4), "#b87034"); }
  // 絹弦（震える弦は波打つ）
  const active = Math.floor(f / 6) % 4;
  for (let i = 0; i < 4; i++) {
    for (let x = 5; x <= 17; x++) {
      const wave = i === active && x > 8 && x < 15 ? (Math.floor(f / 2) % 2 ? -1 : 0) : 0;
      px(x, 12 + i * 2 - (i > 2 ? 1 : 0) + off(x) + wave, i === active ? "#ffffff" : "#a8907c");
    }
  }
  // 螺鈿の目印星
  const lit = Math.floor(f / 4) % 6;
  for (let i = 0; i < 6; i++) {
    const x = 5 + i * 2 + (i > 2 ? 1 : 0);
    px(x, 10 + off(x) + (x === 14 ? 1 : 0), i === lit ? "#ffffff" : "#98e0f0");
  }
  // 房飾り
  stamp(3, 18, [".R.", "RRr", "R.r"], { R: "#f4384c", r: "#a80c24" });
  const t = f % 24;
  if (t < 18) {
    const x = 6 + Math.floor(f / 24) * 4, y = 6 - Math.floor(t / 6);
    dot(x, y, "#6c48b0"); dot(x + 1, y, "#6c48b0"); dot(x + 1, y - 1, "#6c48b0"); dot(x + 1, y - 2, "#6c48b0"); dot(x + 2, y - 2, "#9878d8");
  }
  if (t >= 6 && t < 14) spark(19, 16, t >= 8 && t < 12 ? 2 : 1, "#40a8d0");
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
return inst_chinese_guqin_seven_8bit;
},
function(){
const daily_copper_tamagoyaki_pan_8bit = (() => {
  // 銅の玉子焼き鍋　12fps・48コマ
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
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // 指定色の面だけを斜めの光が横切る
  function shine(pos, targets, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = x + y - pos;
        if ((d === 0 || d === 1) && targets.includes(g[y * S + x])) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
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
  // 銅の鍋
  stamp(2, 7, [
    "..CCCCCCCCCCCC..",
    ".CccccccccccccC.",
    ".CsSSSSSSSSSSsC.",
    "CcsSWWSSSSSSSsCc",
    "CcsSWSSSSSSSSsCc",
    "CcsSSSSSSSSSSsCc",
    "CcsSSSSSSSSSSsCc",
    "CcsssssssssssscC",
    "CCCCCCCCCCCCCCCC",
    "OOOOOOOOOOOOOOOO",
    "OhhOOOOOOOOOOOdd",
    "OhOOOOOOOOOOOddd",
    ".dddddddddddddd."
  ], { C: "#ffb474", c: "#d87838", s: "#8c98b8", S: "#d0dcf0", W: "#ffffff", O: "#cc6428", h: "#ffa860", d: "#8c3818" });
  // 斜めの白木ハンドル
  stamp(14, 7, ["..cc", ".cc.", "cc..", "c..."], { c: "#e88c48" });
  stamp(16, 2, [
    "..LL.",
    ".LWWo",
    "LWWoo",
    "WWoo.",
    "moo..",
    ".m..."
  ], { L: "#ffe0a8", W: "#f8cc84", o: "#c88c48", m: "#8c98b8" });
  shine((f % 48) + 6, ["#d0dcf0", "#cc6428", "#d87838"], "#fff8ec");
  const t = f % 24;
  if (t < 10) spark(4, 4, t > 2 && t < 8 ? 2 : 1, "#f08830");
  else if (t >= 12 && t < 22) spark(11, 4, t > 14 && t < 20 ? 2 : 1, "#f08830");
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
return daily_copper_tamagoyaki_pan_8bit;
}
]);
