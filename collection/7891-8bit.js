window.pixelBatch("7891-8bit",[
function(){
const mastermind_color_pegs_8bit = (() => {
  // 色ピン推理ボード　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  rect(3, 2, 18, 19, "#6c3c28");
  rect(3, 2, 18, 1, "#b87448"); rect(3, 2, 1, 19, "#9c5c38");
  rect(4, 4, 16, 16, "#4a2620");
  const col = { r: ["#ff8080", "#e02838"], b: ["#80c0ff", "#2464e0"], y: ["#fff080", "#f0b010"], g: ["#90f090", "#20a848"] };
  const peg = (x, y, k) => {
    rect(x, y, 2, 2, col[k][1]); px(x, y, col[k][0]);
  };
  const rows = ["", "ybgr", "rgyb", "gbry"];
  const xs = [5, 8, 11, 14];
  rows.forEach((r, j) => {
    const y = 4 + j * 4;
    xs.forEach((x, i) => {
      if (r) peg(x, y + 1, r[i]);
      else rect(x, y + 1, 2, 2, "#251728");
    });
    rect(17, y + 1, 3, 3, "#2c1618");
  });
  [["W", "W", "K", "-"], ["W", "K", "-", "-"], ["K", "-", "-", "-"]].forEach((m, j) => {
    m.forEach((c, i) => px(17 + (i % 2) * 2, 9 + j * 4 + (i >> 1) * 2, c === "W" ? "#ffffff" : c === "K" ? "#c0b0c8" : "#6c5058"));
  });
  // 新しい列へピンを差し込む
  "brgy".split("").forEach((k, i) => {
    const t = f - 4 - i * 7;
    if (t < 0 || f >= 45) return;
    peg(xs[i], t < 2 ? 3 : t < 4 ? 4 : 5, k);
  });
  if (f >= 32 && f < 45) {
    const on = f % 6 < 4;
    px(17, 5, "#ffffff"); px(19, 5, "#ffffff"); px(17, 7, on ? "#ffffff" : "#c0b0c8"); px(19, 7, on ? "#ffe040" : "#c0b0c8");
    if (on) spark(19, 3, 1, "#ffe040");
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
return mastermind_color_pegs_8bit;
},
function(){
const smart_pet_treat_tosser_8bit = (() => {
  // 見守りおやつ飛ばし機　12fps・48コマ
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 竹のふた
  rect(5, 3, 8, 1, "#ffd888"); rect(4, 4, 10, 2, "#e8a850"); rect(4, 5, 10, 1, "#b87430");
  px(6, 4, "#ffd888"); px(10, 4, "#c88838");
  // 本体
  rect(4, 6, 10, 13, "#f4f4fc");
  rect(5, 6, 1, 13, "#ffffff"); rect(12, 6, 2, 13, "#c4c4dc");
  // カメラの目
  disc(8.5, 9.5, 2.8, 2.8, "#251728");
  disc(8.5, 9.5, 1.6, 1.6, "#2c4478");
  px(f % 48 < 24 ? 8 : 9, 9, "#c8f0ff");
  px(9, 13, f % 12 < 6 ? "#20d8b0" : "#107868");
  // 発射口と台座
  rect(6, 15, 6, 2, "#251728"); rect(6, 17, 6, 1, "#a8a8c4");
  rect(3, 19, 12, 2, "#5c5878"); rect(3, 19, 12, 1, "#8884a4");
  // 骨型おやつの放物線
  const bone = (x, y, v) => {
    const rows = v ? [".BB", ".B.", ".B.", "BB."] : ["B...B", "BBBBB", "b...b"];
    art(x, y, rows, { B: "#d89048", b: "#9c5828" });
  };
  if (f >= 6 && f < 26) {
    const t = (f - 6) / 20;
    const x = Math.round(9 + t * 7), y = Math.round(14 - Math.sin(t * Math.PI * 0.8) * 9 + t * t * 0.5);
    bone(x, y, (f >> 2) % 2);
    if (t > 0.2) { dot(x - 2, y + 3, "#e8a860"); dot(x - 3, y + 5, "#f0c890"); }
  } else if (f >= 26 && f < 44) {
    bone(16, 18 - (f < 29 ? 1 : 0), 0);
    if (f < 34) { dot(18, 15, "#ffb820"); dot(21, 16, "#ffb820"); }
  } else {
    rect(8, 15, 3, 1, "#d89048");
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
return smart_pet_treat_tosser_8bit;
},
function(){
const folding_book_stand_wood_8bit = (() => {
  // 木製の読書台　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 背面の支え脚
  line(5, 17, 3, 20, "#8c5028"); line(18, 17, 20, 20, "#8c5028");
  // 板面
  for (let y = 3; y <= 16; y++) {
    const a = y < 7 ? 5 : y < 12 ? 4 : 3, b = 23 - a;
    for (let x = a; x <= b; x++) {
      const grain = (x * 3 + Math.round(Math.sin(y * 0.6) * 2) + 40) % 7;
      px(x, y, y === 3 ? "#ffe0a0" : x === a ? "#ffd088" : x === b ? "#a86830" : grain < 2 ? "#c88440" : "#e8a858");
    }
  }
  art(9, 6, [".HH.HH.", "HHHHHHH", ".HHHHH.", "..HHH..", "...H..."], { H: "#5c2c1c" });
  // ページ受け
  rect(3, 17, 18, 1, "#ffd088"); rect(3, 18, 18, 1, "#a86028");
  px(6, 18, "#ffd040"); px(17, 18, "#ffd040");
  // 開くページ押さえ
  const t = f % 48;
  const o = t < 8 ? 0 : t < 20 ? (t - 8) / 12 : t < 34 ? 1 : t < 46 ? (46 - t) / 12 : 0;
  for (const s of [-1, 1]) {
    const bx = s < 0 ? 9 : 14;
    const tx = bx + s * Math.round(o * 4) - s * 0;
    const ty = 11 + Math.round(o * 2);
    line(bx - s + 1, 17, bx + 1, 14, "#7a4420"); line(bx + 1, 15, tx + 1, ty + 1, "#7a4420");
    line(bx - s, 17, bx, 14, "#eef2ff");
    line(bx, 14, tx, ty, "#dce4f8");
    rect(tx - (s < 0 ? 1 : 0), ty - 1, 2, 2, "#e83848");
    px(tx - (s < 0 ? 1 : 0), ty - 1, "#ffa0a0");
  }
  if (t >= 20 && t < 32) spark(19, 6, t % 6 < 3 ? 1 : 0, "#fff0a0");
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
return folding_book_stand_wood_8bit;
},
function(){
const vintage_icebox_oak_8bit = (() => {
  // 木製氷冷蔵庫　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const oak = "#d89038", hi = "#f8c060", lo = "#9c5820", brass = "#ffdc48";
  rect(3, 2, 16, 1, hi); rect(3, 3, 16, 1, lo);
  rect(4, 4, 14, 15, oak);
  rect(4, 4, 1, 15, hi); rect(17, 4, 1, 15, lo);
  rect(4, 19, 2, 2, lo); rect(16, 19, 2, 2, lo);
  // 下の二枚扉
  for (const x of [5, 11]) {
    rect(x, 12, 6, 7, "#6c381c");
    rect(x + 1, 13, 4, 5, oak);
    rect(x + 1, 13, 4, 1, hi);
    line(x + 2, 15, x + 2, 17, lo); line(x + 4, 14, x + 4, 16, lo);
  }
  rect(9, 14, 1, 2, brass); rect(12, 14, 1, 2, brass);
  px(5, 13, brass); px(5, 17, brass); px(16, 13, brass); px(16, 17, brass);
  // 上扉がわずかに開く
  const t = f % 48;
  const o = t < 6 ? 0 : t < 12 ? 1 : t < 40 ? 2 : t < 44 ? 1 : 0;
  rect(5, 5, 12, 6, "#6c381c");
  if (o) { rect(15 - o, 6, o + 1, 4, "#38406c"); rect(15 - o, 8, o + 1, 1, "#a8c8e8"); }
  rect(6, 6, 10 - o, 4, oak); rect(6, 6, 10 - o, 1, hi);
  line(7, 8, 11 - o, 8, lo);
  rect(14 - o, 7, 1, 2, brass);
  px(5, 6, brass); px(5, 9, brass);
  // ひんやり冷気
  if (o) {
    for (let j = 0; j < 3; j++) {
      const p = (f + j * 6) % 18;
      const x = 15 + (p >> 2), y = 8 + Math.round(Math.sin(p / 3 + j) * 1) + (p >> 3);
      const cx = Math.min(x, 19);
      rect(cx, y, 2, 2, p < 9 ? "#ffffff" : "#d8f4ff");
      dot(cx + 1, y + 2, "#80ccf0"); dot(cx + 2, y, "#80ccf0");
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
return vintage_icebox_oak_8bit;
},
function(){
const braille_embosser_printer_8bit = (() => {
  // 卓上点字プリンター　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // せり出す厚紙
  rect(6, 3, 12, 11, "#fff4d8");
  rect(17, 3, 1, 11, "#dcc898");
  const step = Math.floor(f / 6) % 4;
  const cells = ["X.X..XX.X.", "X..X..X.XX", "..........", ".........."];
  for (let y = 4; y < 13; y++) {
    const row = (y + step) % 4;
    const block = Math.floor((y + step) / 4) % 2;
    for (let i = 0; i < 10; i++) {
      if (cells[row][(i + block * 3) % 10] === "X") px(7 + i, y, "#9c7850");
    }
  }
  // 本体
  rect(4, 13, 16, 1, "#251728");
  rect(7, 13, 10, 1, "#77708c");
  rect(3, 14, 18, 6, "#eef2fc");
  rect(3, 14, 18, 1, "#ffffff");
  rect(3, 16, 18, 3, "#2868d0");
  rect(3, 16, 18, 1, "#68a8ff");
  rect(3, 19, 18, 1, "#a8b0cc");
  rect(5, 17, 5, 2, "#102858");
  const run = f % 12;
  px(5 + (run >> 1) % 5, 17, "#60f0ff"); px(5 + ((run >> 1) + 2) % 5, 18, "#30a8e0");
  px(13, 17, "#ffffff"); px(15, 17, "#ffffff");
  px(18, 17, f % 6 < 3 ? "#80ffff" : "#1c4890");
  rect(4, 20, 2, 1, "#5c5878"); rect(18, 20, 2, 1, "#5c5878");
  if (f % 6 < 3) { dot(3, 11, "#30a8f0"); dot(20, 11, "#30a8f0"); dot(2, 9, "#30a8f0"); dot(21, 9, "#30a8f0"); }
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
return braille_embosser_printer_8bit;
},
function(){
const mohs_hardness_kit_8bit = (() => {
  // モース硬度の鉱物箱　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 開いたふた
  rect(4, 3, 16, 7, "#9c5428");
  rect(5, 4, 14, 5, "#a81c40");
  rect(5, 4, 14, 1, "#701030");
  rect(9, 6, 6, 2, "#ffd048"); px(10, 6, "#8c5810"); px(12, 6, "#8c5810"); px(13, 7, "#8c5810");
  // 十マスの箱
  rect(3, 10, 18, 10, "#c47c38");
  rect(3, 10, 18, 1, "#f0b060");
  rect(3, 18, 18, 2, "#8c4c24");
  rect(11, 18, 2, 1, "#ffd048");
  const gems = [
    ["#e8f0d0", "#a8c090"], ["#f8f8ff", "#a0a0c0"], ["#ffc870", "#d08020"], ["#c890ff", "#7830c0"], ["#60e0c8", "#108878"],
    ["#f0a890", "#b05848"], ["#c8d8f8", "#6880b8"], ["#ffc030", "#c06808"], ["#ff6080", "#c01048"], ["#ffffff", "#70d0ff"]
  ];
  gems.forEach(([a, b], i) => {
    const x = 4 + (i % 5) * 3 + (i % 5 > 2 ? 1 : 0), y = 11 + Math.floor(i / 5) * 4;
    rect(x, y, 3, 3, "#4c2418");
    px(x, y + 1, b); px(x + 1, y, a); px(x + 1, y + 1, a); px(x + 1, y + 2, b); px(x + 2, y + 1, b);
    px(x, y + 2, b); px(x + 2, y + 2, b);
  });
  const k = Math.floor(f / 4);
  if (k < 10) {
    const x = 5 + (k % 5) * 3 + (k % 5 > 2 ? 1 : 0), y = 12 + Math.floor(k / 5) * 4;
    spark(x, y, f % 4 === 0 || f % 4 === 3 ? 0 : 1, "#ffffff");
    dot(x, y, "#ffffff");
  } else {
    spark(19, 4, f % 8 < 4 ? 1 : 0, "#ffe870");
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
return mohs_hardness_kit_8bit;
},
function(){
const magnetic_spice_tins_8bit = (() => {
  // 磁石スパイス缶　12fps・48コマ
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const sway = Math.round(Math.sin(f / 48 * Math.PI * 2));
  const turn = f / 48 * Math.PI * 2;
  const tins = [
    [16.8, 6.2, "#e83828", "#ff8860", "#981420"],
    [11.5, 11.5, "#f4b010", "#ffe458", "#b87008"],
    [6.2, 16.8, "#48a838", "#a0e058", "#1c6830"]
  ];
  tins.forEach(([cx, cy, m, a, b], i) => {
    disc(cx, cy, 4, 4, "#251728");
    disc(cx, cy, 3.2, 3.2, (x, y, u, v) => (u + v < -0.5 ? "#f4f8ff" : u + v > 0.6 ? "#7880a4" : "#bcc6dc"));
    disc(cx, cy, 2, 2, m);
    for (let k = 0; k < 3; k++) {
      const q = turn + k * Math.PI * 2 / 3 + i;
      px(cx + Math.cos(q) * 1.3, cy + Math.sin(q) * 1.3, a);
      px(cx - Math.cos(q) * 0.8, cy - Math.sin(q) * 0.8, b);
    }
    const g = turn * 2 - i * 0.9;
    px(cx + Math.cos(g) * 2.8, cy + Math.sin(g) * 2.8, "#ffffff");
    px(cx + Math.cos(g - 0.35) * 2.8, cy + Math.sin(g - 0.35) * 3.4, "#ffffff");
  });
  const p = f % 16;
  if (p < 10) spark(6 + sway, 6, p > 2 && p < 7 ? 1 : 0, "#40b0f0");
  else spark(18, 17 + sway, 1, "#ffb020");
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
return magnetic_spice_tins_8bit;
},
function(){
const fx_bubble_shield_pop_8bit = (() => {
  // 虹色の大泡シールド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2c2870";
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const w = Math.sin(f / 24 * Math.PI * 2);
  const rx = 7.4 + w * 0.7, ry = 7.4 - w * 0.7;
  const rim = ["#ff90d0", "#c8a0ff", "#70c8ff", "#70f0e0", "#fff070", "#ffb0a0"];
  disc(11.5, 11.5, rx, ry, (x, y, u, v) => {
    const d = u * u + v * v;
    const a = (Math.atan2(v, u) / (Math.PI * 2) + 1 + f / 48) % 1;
    if (d > 0.62) return rim[Math.floor(a * 6)];
    if (d > 0.4) return u + v > 0.3 ? "#b8e4ff" : "#dcf4ff";
    return (x + y) % 7 === 0 ? "#fff0fa" : "#eefaff";
  });
  const q = f / 48 * Math.PI * 2;
  for (let k = 0; k < 4; k++) {
    px(11.5 + Math.cos(q + k * 0.22) * rx * 0.64, 11.5 + Math.sin(q + k * 0.22) * ry * 0.64, "#ffffff");
    px(11.5 - Math.cos(q + k * 0.22) * rx * 0.64, 11.5 - Math.sin(q + k * 0.22) * ry * 0.64, k % 2 ? "#ffc0e8" : "#90d8ff");
  }
  art(7, 7 + (w > 0.5 ? 1 : 0), [".WW", "W..", "W.."], { W: "#ffffff" });
  px(15, 16, "#ffffff");
  const bub = (x, y, c, big) => {
    if (big) art(x, y, [".c.", "cWc", ".c."], { c: c, W: "#ffffff" });
    else { px(x, y, c); }
  };
  const b = Math.floor(f / 8) % 2;
  bub(3, 3 + b, "#58b8ff", true);
  bub(18, 4 - b, "#ff80c8", true);
  bub(18 - b, 18, "#50d8d0", true);
  bub(4, 19 - b, "#b080f8", f % 24 < 18);
  if (f % 24 >= 18) spark(4, 19, 1, "#b080f8");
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
return fx_bubble_shield_pop_8bit;
},
function(){
const ui_web_smart_crop_corners_8bit = (() => {
  // 自動トリミングの鉤枠　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 写真
  rect(6, 6, 12, 12, "#d4d8e4");
  rect(14, 8, 2, 2, "#ffffff");
  for (let x = 6; x < 18; x++) {
    const h = 13 - Math.max(0, 4 - Math.abs(x - 9)) - Math.max(0, 2 - Math.abs(x - 15));
    rect(x, h, 1, 18 - h, "#989cb4");
  }
  rect(6, 15, 12, 3, "#74788f");
  // 点線の格子
  for (let i = 6; i < 18; i++) {
    if ((i + Math.floor(f / 4)) % 2) continue;
    px(i, 10, "#ffffff"); px(i, 14, "#ffffff"); px(10, i, "#ffffff"); px(14, i, "#ffffff");
  }
  // 四隅の鉤枠
  const t = f % 48;
  const k = t < 10 ? 0 : t < 14 ? 1 : t < 34 ? 2 : t < 38 ? 1 : 0;
  const a = 3 + k, b = 20 - k;
  for (const [x, y, sx, sy] of [[a, a, 1, 1], [b, a, -1, 1], [a, b, 1, -1], [b, b, -1, -1]]) {
    for (let i = 0; i < 6; i++) {
      px(x + sx * i, y, "#2478f8"); px(x, y + sy * i, "#2478f8");
      if (i < 5) { px(x + sx * i, y + sy, "#1450c0"); px(x + sx, y + sy * i, "#1450c0"); }
    }
    px(x, y, "#90d0ff"); px(x + sx, y, "#60b0ff");
  }
  if (t >= 14 && t < 22) spark(12, 12, t < 16 || t > 19 ? 0 : 1, "#40a0ff");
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
return ui_web_smart_crop_corners_8bit;
},
function(){
const hand_wrist_bones_8bit = (() => {
  // 手首の手根骨　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const tilt = Math.sin(f / 48 * Math.PI * 2) * 1.2;
  const off = (y) => Math.round(tilt * (18 - y) / 14);
  const bone = "#f8e4b4", shade = "#c89c68", light = "#fffbe8";
  // 中手骨
  for (const [x0, y0, x1, y1] of [[4, 9, 6, 11], [7, 4, 8, 9], [11, 3, 11, 9], [15, 4, 14, 9], [18, 6, 17, 10]]) {
    line(x0 + off(y0), y0, x1 + off(y1), y1, bone);
    rect(x0 + off(y0), y0, 2, 2, bone);
    px(x0 + off(y0), y0, light); px(x0 + 1 + off(y0), y0 + 1, shade);
  }
  // 二列の手根骨
  const carp = [
    [5, 12, 3, 3, "#ffd8b8"], [9, 11, 2, 3, "#fff0c4"], [12, 11, 3, 3, "#fbe0a0"], [16, 12, 3, 3, "#f4dcc8"],
    [6, 16, 4, 2, "#fbe8b8"], [11, 15, 3, 3, "#ffd8c0"], [15, 16, 2, 2, "#f0e4bc"], [17, 15, 2, 2, "#ffe8c8"]
  ];
  const lit = Math.floor(f / 6);
  carp.forEach(([x, y, w, h, c], i) => {
    const dx = off(y);
    rect(x + dx, y, w, h, c);
    px(x + dx, y, light); px(x + dx + w - 1, y + h - 1, shade);
    if (i === lit) {
      rect(x + dx, y, w, 1, "#ffffff");
      spark(x + dx + w - 1, y, f % 6 > 1 && f % 6 < 4 ? 1 : 0, "#40b8f8");
    }
  });
  // 橈骨と尺骨
  rect(7, 19, 6, 2, bone); rect(7, 20, 6, 1, shade); px(7, 19, light);
  rect(15, 19, 3, 2, bone); rect(15, 20, 3, 1, shade); px(15, 19, light);
  const s = tilt > 0.5 ? 1 : tilt < -0.5 ? -1 : 0;
  if (s) { const x = s > 0 ? 20 : 3; dot(x, 14, "#38a8e8"); dot(x, 16, "#38a8e8"); }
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
return hand_wrist_bones_8bit;
}
]);
