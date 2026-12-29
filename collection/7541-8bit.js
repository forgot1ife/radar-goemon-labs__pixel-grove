window.pixelBatch("7541-8bit",[
function(){
const animal_viscacha_nap_8bit = (() => {
  // まどろむビスカッチャ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  const b = Math.sin(t) > 0.2 ? 1 : 0;
  const sw = Math.round(Math.sin(t * 2));
  const pal = { h: "#d2bca6", e: "#805a52", P: "#f09ca4", K: "#4a3038", k: "#241420", n: "#d85a68", c: "#fbefd8", b: "#a68a78", t: "#6e5450" };
  // 岩
  rect(3, 18, 17, 2, "#807a98");
  rect(5, 18, 9, 1, "#a8a2bc");
  rect(2, 20, 19, 1, "#5c5674");
  // 体と巻き尾
  art(2, 8, [
    ".ttt...............",
    "tt.tt..............",
    "t...t..............",
    "....t..............",
    "...tt..............",
    "...tbbbbbbbbbbbb...",
    "..tbbbbbbbbccbbb...",
    "..tbbbbbbbbbbbbbb..",
    "..ttbbbbbcccccbbb..",
    "...tbbbbcccccccbb..",
    "....bbccbbbbbccb..."
  ], pal);
  // 頭と長く垂れた耳
  art(2, 6 - b, [
    "..........hhhh.....",
    ".......eehhhhhhee..",
    "......eeKhhhhhhKee.",
    "......ePKhhhhhhKPe.",
    "......ePhkkhhkkhPe.",
    "......ePhPhnnhPhPe.",
    "......eeKccccccKee.",
    ".........KccccK...."
  ], pal);
  [8, 19].forEach(x => {
    px(x + sw, 14 - b, "#805a52");
    px(x + sw, 15 - b, "#805a52");
  });
  // 寝息
  const q = f % 24;
  if (q > 5) {
    const x = 4 + Math.floor(q / 12), y = 5 - Math.floor(q / 8);
    ["xxx", ".x.", "xxx"].forEach((row, r) => {
      for (let c = 0; c < 3; c++) if (row[c] === "x") dot(x + c, y + r + 1, "#6f86d8");
    });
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
return animal_viscacha_nap_8bit;
},
function(){
const food_cherry_clafoutis_8bit = (() => {
  // さくらんぼのクラフティ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  // 波縁の皿
  ell(11, 14, 9, 4, "#ffffff");
  rect(3, 15, 17, 3, "#e4e0f2");
  rect(4, 18, 15, 1, "#e4e0f2");
  rect(6, 19, 11, 1, "#b8b2d0");
  for (let x = 4; x <= 18; x += 3) { px(x, 16, "#b8b2d0"); px(x, 17, "#b8b2d0"); px(x + 1, 18, "#b8b2d0"); }
  for (let x = 2; x <= 20; x += 3) px(x, 14, "#e4e0f2");
  // 生地
  ell(11, 13, 8, 3, "#b86418");
  ell(11, 13, 7, 2.4, "#ffd450");
  rect(5, 12, 2, 1, "#ffee9c"); rect(15, 14, 2, 1, "#e89a28"); rect(10, 14, 2, 1, "#ffee9c");
  // さくらんぼ
  [[6, 13], [8, 10], [12, 10], [15, 12], [12, 14]].forEach(([x, y]) => {
    rect(x, y, 2, 2, "#c4142e");
    px(x + 1, y + 1, "#7c0c24");
    px(x, y, "#ff8a90");
  });
  px(10, 9, "#3f7c30"); px(11, 8, "#3f7c30"); px(14, 9, "#3f7c30");
  // 粉砂糖のきらめき
  [[5, 13, 0], [12, 12, 8], [17, 13, 16], [11, 15, 4]].forEach(([x, y, p]) => {
    const q = (f + p * 2) % 24;
    if (q < 8) dot(x, y, "#ffffff");
    if (q > 2 && q < 6) { dot(x - 1, y, "#fff8d0"); dot(x + 1, y, "#fff8d0"); }
  });
  // 湯気
  [[7, 0], [15, 3]].forEach(([x, p]) => {
    for (let k = 0; k < 6; k++) {
      if ((k - Math.floor(f / 3) + p + 48) % 8 >= 5) continue;
      dot(x + Math.round(Math.sin(k * 1.1 - t * 2 + p)), 7 - k, "#a8a2c4");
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
return food_cherry_clafoutis_8bit;
},
function(){
const wooden_train_bridge_arch_8bit = (() => {
  // 赤いアーチ橋と木の汽車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  const tx = 7 + Math.round(Math.sin(t) * 4);
  // 赤いアーチ
  for (let y = 2; y <= 17; y++) {
    for (let x = 2; x <= 20; x++) {
      const d = Math.hypot((x - 11) / 9.4, (y - 12) / 9.6);
      const inner = Math.hypot((x - 11) / 7.6, (y - 12) / 7.8);
      if (y <= 12 && d <= 1.02 && inner > 1) px(x, y, inner > 1.25 ? "#ff6a58" : "#d22a30");
    }
  }
  rect(2, 12, 2, 6, "#d22a30"); rect(19, 12, 2, 6, "#d22a30");
  rect(2, 12, 1, 6, "#ff6a58"); rect(19, 12, 1, 6, "#ff6a58");
  [[5, 6], [11, 3], [17, 6]].forEach(([x, y]) => px(x, y, "#ffd8a0"));
  // レール
  rect(2, 18, 19, 1, "#f2c888");
  rect(2, 19, 19, 2, "#c8904c");
  [4, 8, 12, 16].forEach(x => rect(x, 19, 1, 1, "#7c4c28"));
  // 青い汽車
  const puff = Math.floor(f / 6) % 3;
  art(tx, 9, [
    "bbbb.kk..",
    "byyb.kk..",
    "byybbbbb.",
    "bbbbllllr",
    "bbbbbbbbr",
    "ddddddddd"
  ], { b: "#2878e0", y: "#fff0a0", k: "#3b3450", l: "#7cc4ff", r: "#ffc62e", d: "#184a9c" });
  [tx + 1, tx + 6].forEach((x, i) => {
    rect(x, 15, 2, 3, "#3b3450");
    rect(x - 1, 16, 4, 1, "#3b3450");
    px(x + ((Math.floor(f / 3) + i) % 2), 16, "#ffd23e");
  });
  dot(tx + 5 + (puff > 1 ? 1 : 0), 8 - puff, "#a8a2c4");
  if (puff > 0) dot(tx + 6, 8 - puff, "#c8c4dc");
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
return wooden_train_bridge_arch_8bit;
},
function(){
const padel_perforated_racket_8bit = (() => {
  // 穴あきパデルラケット　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const u = f % 24;
  const swing = [-1, -1, -1, -1, 0, 1, 2, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, -1, -1, -1, -1, -1][u];
  const sx = y => Math.round(swing * (16 - y) / 9);
  const half = [3, 5, 6, 6, 6, 6, 6, 5, 4, 3, 2];
  half.forEach((h, j) => {
    const y = 3 + j;
    for (let x = -h; x <= h; x++) {
      let c = "#2070e8";
      if (x === -h || j === 0) c = "#68b8ff";
      if (x === h || j > 8) c = "#1440a0";
      if (Math.abs(x) <= h - 2 && j > 0 && j < 8 && (x + 20) % 2 === 0 && j % 2 === 1) c = "#0c1c48";
      px(9 + x + sx(y), y, c);
    }
  });
  // 握り
  for (let y = 14; y <= 20; y++) {
    const x = 8 + sx(y);
    rect(x, y, 3, 1, y < 16 ? "#1440a0" : (y % 2 ? "#3b3450" : "#6c6888"));
  }
  rect(8 + sx(20), 20, 3, 1, "#2070e8");
  // ボール
  const bx = [17, 17, 17, 17, 16, 16, 15, 16, 16, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17][u];
  const by = [9, 9, 8, 8, 7, 7, 6, 5, 4, 3, 3, 2, 2, 3, 3, 4, 5, 6, 7, 9, 11, 13, 11, 10][u];
  art(bx, by, [".yy.", "ywyy", "yyyo", ".oo."], { y: "#f4ec30", w: "#ffffff", o: "#c89c10" });
  if (u >= 6 && u < 10) {
    dot(15, 10, "#ff9a1e"); dot(16, 11, "#ff9a1e"); dot(14, 4, "#ff9a1e"); dot(13, 3, "#ff9a1e");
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
return padel_perforated_racket_8bit;
},
function(){
const mary_jane_strap_shoes_8bit = (() => {
  // 赤いストラップ靴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const u = f % 48;
  const lift = a => (u >= a && u < a + 12) ? [1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 0][u - a] : 0;
  const shoe = (x, up, mirror) => {
    const y = 4 - up;
    art(x, y, [
      "..rrrr..",
      ".rttttr.",
      "rttttttr",
      "rTttttTr",
      "kkkkkkkk",
      "hhrrrrrr",
      "kkkkkkkk",
      "rTttttTr",
      "rrTTTTrr",
      "rhhrrrrr",
      "rhrrrrrd",
      "rrrrrrrd",
      "drrrrrdd",
      ".dddddd.",
      "..kkkk.."
    ], { r: "#e01c34", t: "#f6c89a", T: "#c88a64", h: "#ff9aa0", d: "#9c0c28", k: "#4a0c1c" });
    const bx = mirror ? x + 1 : x + 5;
    rect(bx, y + 4, 2, 3, "#e8e8ff");
    px(bx + (mirror ? 0 : 1), y + 5, "#6c6a90");
  };
  shoe(3, lift(4) || lift(30), true);
  shoe(12, lift(17) || lift(30), false);
  const q = u % 16;
  if (q < 6) {
    const x = u < 24 ? 5 : 14, y = 13 - (u < 24 ? lift(4) : lift(30));
    dot(x, y, "#ffffff");
    if (q > 1 && q < 5) { dot(x - 1, y, "#ffd0d4"); dot(x + 1, y, "#ffd0d4"); dot(x, y - 1, "#ffd0d4"); dot(x, y + 1, "#ffd0d4"); }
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
return mary_jane_strap_shoes_8bit;
},
function(){
const salted_sakura_soda_8bit = (() => {
  // 桜の塩漬けソーダ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  const half = [8, 8, 8, 8, 7, 7, 7, 6, 5, 4, 2];
  half.forEach((h, j) => {
    const y = 3 + j;
    for (let x = -h; x <= h; x++) {
      let c = j < 2 ? "#eef8ff" : "#ffacc6";
      if (j === 2) c = "#ffe0ea";
      if (j > 6) c = "#f4809f";
      if (Math.abs(x) === h) c = "#b8e0ff";
      if (x === -h + 1 && j < 8) c = "#ffffff";
      px(11 + x, y, c);
    }
  });
  rect(4, 2, 15, 1, "#ffffff");
  rect(10, 14, 3, 4, "#b8e0ff");
  rect(10, 14, 1, 4, "#ffffff");
  rect(7, 18, 9, 1, "#eef8ff");
  rect(5, 19, 13, 2, "#8cbce8");
  // 泡
  [[6, 0], [8, 7], [15, 3], [16, 11], [13, 14], [9, 17]].forEach(([x, p]) => {
    const q = (f + p * 2) % 24;
    const y = 12 - Math.floor(q * 0.3);
    px(x + (q % 12 < 6 ? 0 : 1), y, "#ffffff");
  });
  // 八重桜
  const dx = Math.round(Math.sin(t)), dy = Math.round(Math.sin(t * 2) * 0.7);
  art(8 + dx, 6 + dy, [
    "..p.p..",
    ".pwpwp.",
    "ppwqwpp",
    ".qqyqq.",
    "ppwqwpp",
    ".pwpwp.",
    "..p.p.."
  ], { p: "#e8357c", w: "#ff86b4", q: "#c81e66", y: "#fff06a" });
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
return salted_sakura_soda_8bit;
},
function(){
const glass_bell_jar_rose_8bit = (() => {
  // ガラスドームの紅薔薇　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  const half = [3, 5, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7];
  half.forEach((h, j) => {
    const y = 4 + j;
    for (let x = -h; x <= h; x++) {
      const edge = Math.abs(x) === h || j === 0 || Math.abs(x) > (half[j - 1] || 0);
      px(11 + x, y, edge ? "#7cb4e8" : "#e4f4ff");
    }
  });
  rect(10, 2, 3, 2, "#a8d8ff");
  px(10, 2, "#ffffff");
  // 薔薇
  rect(11, 11, 1, 6, "#2c7a34");
  art(7, 12, ["gg..", "ggg.", ".ggg"], { g: "#3ca044" });
  art(12, 11, ["..gg", ".ggg", "ggg."], { g: "#3ca044" });
  art(8, 6, [
    ".rrrrr.",
    "rhhdrrr",
    "rhdrrdr",
    "rrrddrr",
    "drrrrrd",
    ".ddddd."
  ], { r: "#e01c3c", h: "#ff6a78", d: "#8c0c2c" });
  px(8, 16, "#e01c3c"); px(9, 16, "#8c0c2c");
  // ドームの艶
  const gy = 7 + Math.round((1 - Math.cos(t)) * 3);
  rect(5, 7, 1, 8, "#ffffff");
  rect(5, gy, 1, 3, "#8cd8ff");
  // 台座
  rect(3, 17, 17, 1, "#8a6474");
  rect(2, 18, 19, 2, "#3c2430");
  rect(3, 20, 17, 1, "#24121c");
  rect(5, 18, 13, 1, "#64424e");
  // 金の光粉
  [[7, 14, 0], [16, 12, 12], [15, 7, 24], [7, 8, 36], [14, 16, 6]].forEach(([x, y, p]) => {
    const q = (f + p) % 48;
    const ox = x + Math.round(Math.sin(t * 2 + p)), oy = y - Math.floor(q / 12);
    dot(ox, oy, q % 12 < 6 ? "#ffc21e" : "#e89a00");
    if (q % 24 < 4) { dot(ox - 1, oy, "#ffd84a"); dot(ox + 1, oy, "#ffd84a"); }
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
return glass_bell_jar_rose_8bit;
},
function(){
const selenite_satin_wand_8bit = (() => {
  // 透石膏の柱石　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const shine = Math.round(Math.sin(f * Math.PI / 24) * 3);
  const base = ["#ffffff", "#e8e6fa", "#c8c4e4", "#f4f2ff", "#bcb6dc", "#dcd8f2", "#a49cc8"];
  for (let y = 2; y <= 20; y++) {
    for (let x = 2; x <= 20; x++) {
      const s = x - y, p = x + y - 22;
      if (Math.abs(p) > 4 || s < -15 || s > 16) continue;
      if (s > 11 && Math.abs(p) > 16 - s) continue;
      if (s < -12 && p > s + 15) continue;
      let c = base[p < -3 ? 0 : p > 3 ? 6 : (p + 4) % 6];
      if ((s + p * 3 + 60) % 9 === 0) c = "#c8c4e4";
      const d = Math.abs(p - shine);
      if (d === 0) c = "#ffffff";
      else if (d === 1) c = "#b4f0ff";
      else if (d === 2 && c === "#ffffff") c = "#dcd8f2";
      if (s > 11 && p > 0 && d > 1) c = "#a49cc8";
      px(x, y, c);
    }
  }
  [[6, 6, 0], [18, 14, 12], [13, 18, 24]].forEach(([x, y, p]) => {
    const q = (f + p) % 36;
    if (q >= 10) return;
    dot(x, y, "#8c7ce0");
    if (q > 2 && q < 8) { dot(x - 1, y, "#b4a8f4"); dot(x + 1, y, "#b4a8f4"); dot(x, y - 1, "#b4a8f4"); dot(x, y + 1, "#b4a8f4"); }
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
return selenite_satin_wand_8bit;
},
function(){
const dan_bau_monochord_8bit = (() => {
  // 一弦琴ダンバウ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const u = f % 48;
  const bend = Math.round(Math.sin(u * Math.PI / 12) * 2 * (1 - u / 60));
  // 共鳴箱
  rect(2, 14, 19, 5, "#a82c1c");
  rect(2, 14, 19, 1, "#f08a40");
  rect(2, 18, 19, 1, "#6c1414");
  for (let x = 4; x <= 18; x += 2) px(x, 16, x % 4 === 0 ? "#ffd23e" : "#d89420");
  rect(3, 19, 2, 2, "#4a1c18"); rect(18, 19, 2, 2, "#4a1c18");
  rect(18, 8, 2, 6, "#8c3c10");
  rect(18, 8, 2, 2, "#ffc62e");
  px(18, 8, "#fff0a0");
  // しなる竹竿
  const rx = y => 5 + Math.round(bend * Math.pow((14 - y) / 12, 2));
  for (let y = 3; y <= 13; y++) rect(rx(y), y, 2, 1, y % 4 === 0 ? "#8a5a14" : "#e8b440");
  rect(rx(2) - 2, 2, 4, 1, "#e8b440");
  px(rx(3) - 2, 3, "#8a5a14");
  // ひょうたん
  const gx = rx(10);
  rect(gx - 1, 9, 4, 3, "#d8701c");
  rect(gx, 8, 2, 1, "#d8701c"); rect(gx, 12, 2, 1, "#8c3c10");
  px(gx - 1, 9, "#ffc478");
  // 震える弦
  const amp = 2 * Math.max(0, 1 - u / 44);
  const wave = (u % 4 < 2 ? -1 : 1) * (u % 2 ? 0.6 : 1);
  for (let x = gx + 3; x <= 17; x++) {
    const k = (x - gx - 3) / (17 - gx - 3);
    const y = 9 + Math.round(Math.sin(k * Math.PI) * amp * wave);
    dot(x, y, "#2c2444");
  }
  // 音符
  if (u > 4 && u < 40) {
    const nx = 13 + Math.floor(u / 10), ny = 6 - Math.floor(u / 12);
    dot(nx, ny, "#e83c80"); dot(nx + 1, ny, "#e83c80"); dot(nx, ny + 1, "#e83c80");
    dot(nx + 1, ny - 1, "#e83c80"); dot(nx + 1, ny - 2, "#e83c80"); dot(nx + 2, ny - 2, "#e83c80");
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
return dan_bau_monochord_8bit;
},
function(){
const shark_tooth_rows_8bit = (() => {
  // サメの歯列　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  const bite = [0, 1, 2][Math.round(1 - Math.cos(t * 2))];
  ell(11, 11, 9, 9, "#f4808c");
  ell(11, 10, 8, 7, "#ffaab0");
  ell(11, 11, 7.3, 6.6 - bite * 0.4, "#b83454");
  ell(11, 11, 6, 5.4 - bite * 0.5, "#38081c");
  ell(11, 13, 3, 1.4, "#8c1c3c");
  const top = 5 + bite, bot = 17 - bite;
  // 奥の列
  [9, 13].forEach(x => { px(x, top, "#a8a0c0"); px(x, top + 1, "#38081c"); px(x, bot, "#a8a0c0"); px(x, bot - 1, "#38081c"); });
  // 手前の列
  [7, 11, 15].forEach(x => {
    rect(x - 1, top, 3, 2, "#ffffff"); px(x + 1, top + 1, "#c8c0dc"); px(x, top + 2, "#ffffff");
    rect(x - 1, bot - 1, 3, 2, "#ffffff"); px(x + 1, bot - 1, "#c8c0dc"); px(x, bot - 2, "#ffffff");
  });
  [[4, 8], [18, 8]].forEach(([x, y]) => { px(x, y + bite, "#ffffff"); });
  [[4, 14], [18, 14]].forEach(([x, y]) => { px(x, y - bite, "#ffffff"); });
  // 歯先を流れるきらめき
  const g1 = Math.floor(f / 4) % 12;
  if (g1 < 3) {
    const x = 7 + g1 * 4;
    dot(x, top + 2, "#8cd8ff"); dot(x, top + 1, "#e4f8ff");
  } else if (g1 >= 6 && g1 < 9) {
    const x = 7 + (g1 - 6) * 4;
    dot(x, bot - 2, "#8cd8ff"); dot(x, bot - 1, "#e4f8ff");
  }
  if (bite === 2) {
    const q = f % 24;
    const x = q < 12 ? 8 : 14;
    dot(x, top, "#fff27a"); dot(x - 1, top, "#8cd8ff"); dot(x + 1, top, "#8cd8ff");
    dot(x, top - 1, "#8cd8ff"); dot(x, top + 1, "#8cd8ff");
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
return shark_tooth_rows_8bit;
}
]);
