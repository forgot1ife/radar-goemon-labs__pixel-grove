window.pixelBatch("7531-8bit",[
function(){
const person_lacquer_kintsugi_8bit = (() => {
  // 金継ぎ職人　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  // 職人
  art(3, 2, [
    "..hh.....",
    ".hhhhhh..",
    "hhhhhhhh.",
    "hhHhsssh.",
    "hhsssssss",
    "hsssesses",
    ".sssssss.",
    "..sPsss.."
  ], { h: "#4a2c2a", H: "#8a5a3c", s: "#ffd2ab", e: "#2a1630", P: "#ff9a8a" });
  art(3, 10, [
    "..nwwn...",
    ".nnnwnnn.",
    "nnnnwnnnn",
    "nnbnnnnnn",
    "nbbnnnnnn",
    "nbnnnnnnn",
    "nbnnnnnnn",
    "nnnnnnnnn",
    "ddddddddd"
  ], { n: "#2c3f86", b: "#5272c4", d: "#1b265c", w: "#eeeaff" });
  // 茶碗
  art(11, 13, [
    "wwwwwwwwww",
    "bbbbbbbbbb",
    "lbbbbbbbbd",
    ".lbbbbbbd.",
    "..lbbbdd..",
    "...dddd..."
  ], { w: "#bfe8ff", b: "#2f86d8", l: "#72c4ff", d: "#1c55a0" });
  const crack = [[13, 14], [14, 15], [15, 15], [16, 16], [17, 15], [18, 14]];
  const u = f % 48;
  const i = u < 30 ? Math.floor(u / 5) : 5;
  const glow = u >= 30 && u < 42;
  crack.forEach(([x, y], k) => px(x, y, k <= i ? (glow ? "#fff27a" : "#ffb81e") : "#123a70"));
  // 腕と筆
  const [tx, ty] = u < 42 ? crack[i] : crack[Math.max(0, 5 - (u - 42))];
  line(tx + 3, ty - 7, tx, ty - 1, "#c8873c");
  dot(tx, ty - 1, "#ffd21e");
  line(9, 12, tx + 1, ty - 4, "#2c3f86");
  rect(tx + 1, ty - 5, 2, 2, "#ffd2ab");
  rect(2, 19, 19, 2, "#b0703a");
  rect(2, 19, 19, 1, "#dc9c58");
  if (glow) {
    const big = u % 6 < 3;
    dot(19, 9, "#ffffff");
    dot(18, 9, "#ffc21e"); dot(20, 9, "#ffc21e"); dot(19, 8, "#ffc21e"); dot(19, 10, "#ffc21e");
    if (big) { dot(19, 7, "#ffc21e"); dot(19, 11, "#ffc21e"); }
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
return person_lacquer_kintsugi_8bit;
},
function(){
const nonogram_pixel_grid_8bit = (() => {
  // お絵かきロジック盤　12fps・48コマ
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
  rect(2, 3, 19, 17, "#35b8b4");
  rect(3, 2, 17, 19, "#35b8b4");
  rect(3, 2, 17, 1, "#8cf0e4");
  rect(3, 20, 17, 1, "#1f7884");
  rect(3, 3, 17, 17, "#fffdf8");
  for (let i = 0; i <= 5; i++) {
    rect(3 + i * 3, 3, 1, 16, "#bdb6d4");
    rect(3, 3 + i * 3, 16, 1, "#bdb6d4");
  }
  rect(19, 3, 1, 17, "#35b8b4"); rect(3, 19, 17, 1, "#35b8b4");
  const heart = [".X.X.", "XXXXX", "XXXXX", ".XXX.", "..X.."];
  const u = (f + 34) % 48;
  const done = u >= 32 && u < 44;
  let n = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (heart[r][c] !== "X") continue;
      n++;
      if (u >= 44 || u < n * 2 - 2) continue;
      const x = 4 + c * 3, y = 4 + r * 3;
      const w = heart[r][c + 1] === "X" ? 3 : 2, h = r < 4 && heart[r + 1][c] === "X" ? 3 : 2;
      rect(x, y, w, h, done ? "#ff3d7a" : "#33244a");
    }
  }
  if (done) {
    rect(7, 7, 2, 2, "#ffc0d6");
    if (u % 8 < 4) px(9, 7, "#ffc0d6");
  }
  if (done) {
    const k = u % 6 < 3 ? 1 : 0;
    [[3, 4], [19, 16]].forEach(([x, y]) => {
      dot(x, y, "#ffffff");
      dot(x - 1, y, "#ffd23e"); dot(x + 1, y, "#ffd23e");
      dot(x, y - 1 - k, "#ffd23e"); dot(x, y + 1 + k, "#ffd23e");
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
return nonogram_pixel_grid_8bit;
},
function(){
const electric_pizza_oven_dome_8bit = (() => {
  // 卓上ピザ窯　12fps・48コマ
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
  const t = f * Math.PI / 24;
  rect(9, 3, 5, 2, "#3b3450");
  rect(10, 3, 2, 1, "#8d86a8");
  [4, 6, 7, 8, 9, 9, 9, 9, 9, 9, 9].forEach((h, j) => {
    for (let x = -h; x <= h; x++) {
      let c = "#e2303a";
      if (x > h - 3) c = "#a41830";
      if (x === -h + 2 && j > 1 && j < 9) c = "#ff7a70";
      px(11 + x, 5 + j, c);
    }
  });
  // 窓とピザ
  const hot = Math.sin(t * 3) > 0;
  [3, 5, 6, 6, 6, 6].forEach((h, j) => {
    for (let x = -h; x <= h; x++) px(11 + x, 9 + j, j < 2 ? (hot ? "#ffb230" : "#ff9420") : (hot ? "#ff8418" : "#e86a14"));
  });
  rect(6, 13, 11, 2, "#d9862c");
  rect(7, 12, 9, 2, "#ffd84a");
  [[8, 12], [11, 13], [14, 12]].forEach(([x, y]) => px(x, y, "#d82a24"));
  px(10, 12, "#fff6b0"); px(13, 13, "#4f9a30");
  if (f % 24 < 6) px(9, 13, "#fff6b0");
  // 台座とつまみ
  rect(3, 16, 17, 4, "#c9c6da");
  rect(3, 16, 17, 1, "#f4f2ff");
  rect(3, 19, 17, 1, "#8d89a6");
  [5, 15].forEach(x => {
    rect(x, 17, 2, 2, "#251728");
    px(x + (Math.floor(f / 12) % 2), 17, "#f4f2ff");
  });
  rect(9, 18, 4, 1, hot ? "#ffd23e" : "#4a4466");
  rect(4, 20, 2, 1, "#3b3450"); rect(17, 20, 2, 1, "#3b3450");
  // 熱気
  [[3, 0], [19, 2]].forEach(([x, p]) => {
    for (let k = 0; k < 5; k++) {
      if ((k + Math.floor(f / 3) + p) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.3 - t * 3 + p)), 7 - k, "#ff9a4a");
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
return electric_pizza_oven_dome_8bit;
},
function(){
const drafting_lead_holder_8bit = (() => {
  // 芯ホルダー　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const push = u >= 8 && u < 30 ? 1 : 0;
  const ext = u < 8 ? 0 : u < 14 ? Math.floor((u - 8) / 2) : u < 34 ? 3 : Math.max(0, 3 - Math.floor((u - 34) / 3));
  for (let y = 2; y <= 20; y++) {
    for (let x = 2; x <= 20; x++) {
      const s = x - y, p = x + y - 22;
      let c = "";
      if (s >= -7 && s <= 10 && Math.abs(p) <= 3) {
        c = p < -1 ? "#6fb0ff" : p < 2 ? "#2458c0" : "#16307a";
        if (s >= -7 && s <= -3 && (s + 40) % 2 === 0) c = p < 0 ? "#8a9ad0" : "#1b2458";
        if (s >= 9) c = p < 0 ? "#ffffff" : "#9a98b8";
      }
      if (s >= -11 && s < -7) {
        const open = push && s < -9;
        const wide = s < -9 ? 1 : 2;
        if (open ? (Math.abs(p) >= 1 && Math.abs(p) <= 3) : Math.abs(p) <= wide) c = p < 0 ? "#f4f2ff" : "#8c8aac";
      }
      if (s >= 11 && s <= 14 - push * 2 && Math.abs(p) <= 2) c = p < 0 ? "#dcdaf0" : "#7c7a9c";
      if (s < -11 && s >= -13 - ext * 2 && Math.abs(p) <= 1) c = p < 0 ? "#6a6480" : "#2c2438";
      px(x, y, c);
    }
  }
  // クリップ
  line(13, 5, 17, 2, "#f4f2ff");
  line(12, 6, 13, 5, "#8c8aac");
  if (push) {
    dot(20, 8, "#ffc21e"); dot(21, 9, "#ffc21e");
    if (u < 20) { dot(14, 2, "#ffc21e"); dot(13, 1, "#ffc21e"); }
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
return drafting_lead_holder_8bit;
},
function(){
const mudroom_cubby_locker_8bit = (() => {
  // 玄関の収納棚　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const sw = Math.round(Math.sin(f * Math.PI / 24) * 1.2);
  rect(3, 2, 17, 19, "#f7f2e8");
  rect(5, 4, 13, 15, "#c9b9a6");
  rect(5, 4, 13, 4, "#8c7868");
  [[5, "#e2464a"], [10, "#f2b234"], [15, "#2fa89c"]].forEach(([x, c]) => {
    rect(x, 5, 3, 3, c);
    px(x + 1, 6, "#ffffff");
  });
  rect(9, 4, 1, 4, "#f7f2e8"); rect(14, 4, 1, 4, "#f7f2e8");
  rect(5, 8, 13, 1, "#f7f2e8");
  rect(5, 9, 13, 1, "#a89480");
  [6, 11, 16].forEach(x => { px(x, 9, "#ffd23e"); px(x, 10, "#b07a14"); });
  // 掛けたバッグと帽子
  line(11, 11, 10 + sw, 12, "#1b265c");
  line(11, 11, 12 + sw, 12, "#1b265c");
  rect(9 + sw, 12, 5, 4, "#2c3f86");
  rect(9 + sw, 12, 5, 1, "#5272c4");
  px(11 + sw, 13, "#ffd23e");
  const sw2 = Math.round(Math.sin(f * Math.PI / 24 - 1.6));
  px(16, 11, "#8c5a3c");
  rect(15 + sw2, 12, 3, 3, "#ff8fae"); rect(15 + sw2, 14, 3, 1, "#d8527e"); px(15 + sw2, 12, "#ffc4d4");
  [6, 11, 16].forEach((x, i) => {
    if ((f + 48 - i * 8) % 48 < 6) { dot(x, 9, "#ffffff"); dot(x + 1, 8, "#fff2a0"); }
  });
  // ベンチと靴
  rect(3, 16, 17, 1, "#e0a860");
  rect(3, 17, 17, 1, "#a86c34");
  rect(5, 18, 13, 3, "#5c4a52");
  rect(6, 19, 2, 1, "#ff5a54"); rect(6, 20, 3, 1, "#ff5a54");
  rect(10, 19, 2, 1, "#ff5a54"); rect(10, 20, 3, 1, "#ff5a54");
  rect(14, 19, 2, 1, "#4aa8ff"); rect(14, 20, 3, 1, "#4aa8ff");
  rect(3, 18, 2, 3, "#f7f2e8"); rect(18, 18, 2, 3, "#f7f2e8");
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
return mudroom_cubby_locker_8bit;
},
function(){
const overhead_projector_ohp_8bit = (() => {
  // OHP投影機　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  // 投影光
  for (let d = 1; d <= 9; d++) {
    const x = 10 - d, spread = Math.floor(d / 3);
    for (let k = -spread; k <= spread; k++) {
      const band = (d * 2 - Math.floor(f / 2) + 24) % 8;
      px(x, 7 - Math.floor(d / 2) + k, band < 2 ? "#ffffff" : Math.abs(k) === spread && spread ? "#ffd84a" : "#fff2a0");
    }
  }
  // 支柱
  rect(18, 6, 2, 10, "#8d8aa8");
  rect(18, 6, 1, 10, "#d6d4e8");
  rect(14, 7, 4, 2, "#6c6888");
  // 鏡ヘッドとレンズ
  line(10, 7, 15, 3, "#e8f6ff");
  line(11, 7, 16, 3, "#6fb8f0");
  line(12, 7, 16, 4, "#38507c");
  rect(10, 8, 6, 2, "#3b3450");
  rect(11, 10, 4, 1, "#8cd8ff");
  rect(17, 11, 3, 2, "#3b3450");
  // ガラス台
  const lit = Math.sin(t * 2) > -0.2;
  rect(4, 13, 13, 2, lit ? "#ffffff" : "#fff4c0");
  rect(5 + Math.round((1 - Math.cos(t)) * 4), 13, 2, 2, "#ffd84a");
  rect(3, 15, 17, 5, "#a5a1bc");
  rect(3, 15, 17, 1, "#e4e2f2");
  rect(3, 19, 17, 1, "#6c6888");
  [5, 7, 9].forEach(x => rect(x, 17, 1, 2, "#3b3450"));
  rect(13, 17, 2, 2, "#e2303a");
  rect(16, 17, 2, 2, "#3b3450");
  px(13, 17, lit ? "#ff9a90" : "#e2303a");
  rect(4, 20, 3, 1, "#3b3450"); rect(16, 20, 3, 1, "#3b3450");
  if (lit) { dot(9, 11, "#ffc21e"); dot(7, 11, "#ffc21e"); }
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
return overhead_projector_ohp_8bit;
},
function(){
const lorenz_butterfly_attractor_8bit = (() => {
  // ローレンツ軌道　12fps・48コマ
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
  const loop = (side, a) => {
    const cx = 11 + side * 4.5, cy = 8.5;
    const ux = -side * 0.64, uy = 0.77;
    return [cx + ux * 6.6 * Math.cos(a) - uy * 4 * Math.sin(a) * side,
      cy + uy * 6.6 * Math.cos(a) + ux * 4 * Math.sin(a) * side];
  };
  const at = k => {
    const q = ((k % 48) + 48) % 48;
    return loop(q < 24 ? -1 : 1, (q % 24) * Math.PI / 12);
  };
  [[-1, "#2858d8", "#1a2f86", "#6f9cff"], [1, "#22c4e8", "#0f6c9c", "#a4f4ff"]].forEach(([side, c, d, h]) => {
    for (let i = 0; i < 80; i++) {
      const a = i * Math.PI / 40;
      const [x, y] = loop(side, a);
      px(x, y, y < 7 ? h : c);
      px(x + (x < 11 + side * 4.5 ? 1 : -1), y, d);
    }
  });
  // 支柱と台
  rect(11, 14, 1, 5, "#ffc62e");
  rect(10, 16, 3, 1, "#b07a14");
  rect(8, 19, 7, 1, "#6c6888");
  rect(6, 20, 11, 1, "#3b3450");
  // 飛び移る光点と尾
  for (let k = 5; k >= 1; k--) {
    const [x, y] = at(f + 8 - k);
    dot(x, y, k < 3 ? "#ffe04a" : "#ff9a1e");
  }
  const [x, y] = at(f + 8);
  dot(x, y, "#ffffff");
  dot(x - 1, y, "#ffe04a"); dot(x + 1, y, "#ffe04a");
  dot(x, y - 1, "#ffe04a"); dot(x, y + 1, "#ffe04a");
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
return lorenz_butterfly_attractor_8bit;
},
function(){
const railroad_water_crane_8bit = (() => {
  // 蒸気機関車の給水柱　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  // 線路
  rect(2, 19, 19, 1, "#b8b6cc");
  [3, 7, 11, 15, 18].forEach(x => rect(x, 20, 2, 1, "#8a5430"));
  // 支柱
  rect(5, 5, 4, 13, "#1f7a54");
  rect(6, 5, 1, 13, "#5cc890");
  rect(8, 5, 1, 13, "#124a3a");
  rect(4, 17, 6, 2, "#175c42");
  rect(5, 3, 4, 2, "#2c9466");
  rect(6, 2, 2, 1, "#ffd23e");
  // 注水アーム
  rect(9, 5, 10, 3, "#1f7a54");
  rect(9, 5, 10, 1, "#5cc890");
  rect(9, 7, 10, 1, "#124a3a");
  rect(16, 8, 3, 2, "#1f7a54");
  rect(15, 9, 5, 1, "#ffc62e");
  line(9, 11, 14, 7, "#124a3a");
  // 布ホース
  const sw = Math.round(Math.sin(f * Math.PI / 24) * 0.8);
  rect(16, 10, 3, 2, "#2e2a42");
  rect(16 + sw, 12, 3, 2, "#2e2a42");
  px(16, 10, "#6c6888"); px(16 + sw, 12, "#6c6888");
  // バルブ
  art(2, 10, [".rrr.", "r.r.r", "rryrr", "r.r.r", ".rrr."], { r: "#e2383c", y: "#ffd23e" });
  // 水滴
  [0, 8].forEach(p => {
    const q = (f + p) % 16;
    if (q < 11) {
      const y = 14 + Math.floor(q * q / 26);
      dot(17 + sw, y, "#8cdcff");
      if (q > 3) dot(17 + sw, y - 1, "#2f9ae8");
    } else {
      const d = q < 13 ? 1 : 2;
      dot(17 - d, 18, "#2f9ae8"); dot(17 + d, 18, "#2f9ae8");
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
return railroad_water_crane_8bit;
},
function(){
const cinder_cone_rim_8bit = (() => {
  // 火山礫のスコリア丘　12fps・48コマ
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
  const half = [4, 4, 5, 5, 6, 7, 7, 8, 8, 9, 9, 9];
  half.forEach((h, j) => {
    const y = 9 + j;
    for (let x = -h; x <= h; x++) {
      const n = ((x + 13) * 7 + y * 13 + (x + 13) * y * 3) % 11;
      let c = x < -1 ? "#5a5266" : x > 2 ? "#342c42" : "#463e54";
      if (n === 0) c = "#8c849c";
      if (n === 5) c = "#2a2236";
      if (n === 8 && y > 13) c = "#8a4438";
      if (x === -h + 1) c = "#8c849c";
      px(11 + x, y, c);
    }
  });
  // 火口
  rect(8, 9, 7, 1, "#b0a8bc");
  rect(9, 10, 5, 1, "#1c1224");
  rect(10, 11, 3, 1, f % 24 < 12 ? "#c2452c" : "#8a3228");
  px(7, 9, "#d8d0e0"); px(15, 9, "#8c849c");
  // 陽炎
  [[9, 0], [12, 3], [14, 6]].forEach(([x, p]) => {
    for (let k = 0; k < 7; k++) {
      if ((k - Math.floor(f / 3) + p + 48) % 8 >= 5) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + p)), 7 - k, k < 3 ? "#8f8aac" : "#c4c0d8");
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
return cinder_cone_rim_8bit;
},
function(){
const bg_lighthouse_spiral_stairs_8bit = (() => {
  // 灯台の螺旋階段　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  [5, 7, 8, 9].forEach((h, j) => rect(11 - h, 2 + j, h * 2 + 1, 1, "#f4f1fa"));
  rect(2, 6, 19, 15, "#f4f1fa");
  rect(17, 5, 4, 16, "#c6c0da");
  [[3, 16], [6, 13], [3, 19], [9, 8]].forEach(([x, y]) => rect(x, y, 3, 1, "#d4cfe4"));
  // 床
  rect(2, 19, 19, 2, "#a8744c");
  rect(2, 19, 19, 1, "#d09a68");
  // 丸窓と海
  ell(7, 8, 4, 4, "#c88a2c");
  ell(7, 8, 3, 3, "#8cd8ff");
  rect(4, 9, 7, 1, "#1f6cd0");
  rect(5, 10, 5, 1, "#1f6cd0"); rect(6, 11, 3, 1, "#14489c");
  px(5 + (Math.floor(f / 8) % 5), 9, "#c8f0ff");
  px(6, 6, "#ffffff"); px(5, 7, "#ffffff");
  // 陽光
  for (let k = 0; k < 7; k++) {
    rect(8 + k, 12 + k, 4 + Math.floor(k / 3), 1, "#ffefa0");
  }
  // 螺旋階段
  const step = [[13, 17], [15, 15], [16, 13], [14, 11], [12, 9], [13, 7], [15, 5], [14, 3]];
  rect(16, 3, 1, 16, "#7c1428");
  step.forEach(([x, y], i) => {
    const front = i % 4 < 2 || i === 4;
    rect(x, y, 5, 1, front ? "#ff5a4a" : "#d8343c");
    rect(x + 1, y + 1, 3, 1, "#8a1830");
    if (i < 7) line(x, y - 2, step[i + 1][0], step[i + 1][1] - 2, "#5c0c20");
  });
  // 舞う塵
  [[9, 13, 0], [12, 17, 2], [8, 16, 4], [11, 9, 1], [6, 15, 3]].forEach(([x, y, p]) => {
    const q = (f + p * 10) % 48;
    dot(x + Math.round(Math.sin(t + p * 2) * 1.5), y - Math.floor(q / 16), q % 12 < 8 ? "#ffb81e" : "#ffffff");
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
return bg_lighthouse_spiral_stairs_8bit;
}
]);
