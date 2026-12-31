window.pixelBatch("8701-8bit",[
function(){
const veh_micro_bubble_car_8bit = (() => {
  // 正面扉が開く丸い水色のレトロ三輪バブルカー　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const bob = f % 12 >= 6 ? 1 : 0;
  art(2, 3 + bob, [
    "......BBBBBBB.......",
    "....BBHHHBBBBBB.....",
    "...BHHGGGGGBBBBB....",
    "..BHGGWWGGGGBGGGB...",
    "..BGGWGGGGGGBGGGBB..",
    ".BBGGGGGGGGGBGGGBB..",
    ".BBGGGGGGGGDBBBBBBB.",
    ".BBBDDDDDDDBBBBBBBB.",
    ".BYYBBBBBBBBBSSBBBB.",
    ".YWWYBBBBBBBBBBBBBB.",
    ".BYYBBBBBBBBBBBBBBb.",
    "..bbbbbbbbbbbbbbbb.."
  ], { B: "#8fd8ee", H: "#e4fbff", b: "#4c9cc4", G: "#3f6fae", D: "#2c4a84", W: "#e8fbff", Y: "#ffd23c", S: "#f2f6ff" });
  for (const wx of [4, 15]) {
    art(wx, 16, [".TTT.", "TTsTT", "TsssT", ".TTT."], { T: "#43365c", s: "#cdd5ea" });
  }
  const sh = f % 24;
  if (sh < 6) { dot(6 + sh, 10 + bob - Math.floor(sh / 2), "#ffffff"); dot(7 + sh, 10 + bob - Math.floor(sh / 2), "#b9e6ff"); }
  if (f % 24 >= 12 && f % 24 < 18) { dot(2, 11 + bob, "#fff6b0"); dot(2, 13 + bob, "#fff6b0"); dot(4, 12 + bob, "#ffffff"); }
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
return veh_micro_bubble_car_8bit;
},
function(){
const med_nasal_cannula_8bit = (() => {
  // 鼻へ酸素を届ける透明チューブ管　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const o = ((x - 11.5) / 9.4) ** 2 + ((y - 11.5) / 7.4) ** 2;
    const i = ((x - 11.5) / 6.6) ** 2 + ((y - 11.5) / 4.6) ** 2;
    if (o <= 1 && i > 1) px(x, y, y < 11 ? "#e6fbff" : "#a9dcf0");
  }
  rect(8, 3, 2, 3, "#ffffff"); rect(14, 3, 2, 3, "#ffffff");
  px(9, 4, "#9fd0e8"); px(15, 4, "#9fd0e8");
  rect(8, 5, 8, 1, "#cdefff");
  art(9, 15, [".LGGl.", "LGddGg", "LGGGGg", "LGddGg", "LGGGGg", ".gggg."], { L: "#c4f49a", l: "#8fe06c", G: "#4cc25c", g: "#228a48", d: "#14603c" });
  // 気流の粒がチューブを上へ流れる
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 8) % 24) / 24;
    for (const side of [-1, 1]) {
      const a = Math.PI / 2 - side * (0.45 + u * 2.2);
      const x = 11.5 + Math.cos(a) * 8, y = 11.5 + Math.sin(a) * 6;
      dot(x, y, "#2f9fe0");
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
return med_nasal_cannula_8bit;
},
function(){
const body_fish_swim_bladder_8bit = (() => {
  // 浮力を操る魚の銀白色の浮き袋　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f / 48 * Math.PI * 2;
  const by = Math.round(Math.sin(t) * 1.2);
  const puff = (1 - Math.cos(t * 2)) / 2;
  const cy = 11 + by;
  // 尾びれと背びれ
  art(16, cy - 5, ["....F", "...FF", "..FFF", ".FFF.", "FFF..", "FFF..", ".FFF.", "..FFF", "...FF", "....F"], { F: "#4ea6e0" });
  art(8, cy - 8, ["..FFF.", ".FFFF.", "FFFFFF"], { F: "#4ea6e0" });
  ell(10, cy, 8, 6.4, "#86ccf2");
  ell(10, cy + 0.6, 7, 4.8, "#b9e6fb");
  // 二室の浮き袋
  const r = 2.4 + puff * 0.9;
  ell(8.4, cy + 1, r + 0.9, r + 0.7, "#6f86b8");
  ell(13.6, cy + 1, r + 0.2, r, "#6f86b8");
  ell(8.4, cy + 1, r, r - 0.1, "#eef0f8");
  ell(13.6, cy + 1, r - 0.6, r - 0.8, "#dfe2f0");
  rect(11, cy + 1, 2, 1, "#eef0f8");
  dot(7, cy, "#ffffff"); dot(8, cy - 1, "#ffffff"); dot(13, cy, "#ffffff");
  dot(9, cy + 2, "#c2c4de");
  dot(5, cy - 3, "#251728"); dot(4, cy - 3, "#ffffff");
  const u = f % 24;
  dot(3, 8 - Math.floor(u / 6), "#3f9ad8");
  if (u > 8) dot(5, 7 - Math.floor((u - 8) / 6), "#3f9ad8");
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
return body_fish_swim_bladder_8bit;
},
function(){
const play_hex_connection_board_8bit = (() => {
  // 赤と青の六角駒を繋ぐ菱形ヘックス盤　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const off = [0, 2, 3, 5];
  const pieces = { "0,2": "r", "1,2": "r", "2,0": "b", "2,1": "b", "2,3": "b", "3,1": "r" };
  const drop = f >= 8;
  const lit = f >= 16 && f < 40;
  for (let r = 0; r < 4; r++) {
    const x = 3 + off[r], y = 5 + r * 3;
    rect(x - 1, y, 14, 3, "#8d94b4");
    rect(x - 1, y, 1, 3, "#2f6fe0");
    rect(x + 12, y, 1, 3, "#2f6fe0");
    for (let c = 0; c < 4; c++) {
      const cx = x + c * 3;
      rect(cx, y, 2, 2, "#f4f6ff");
      px(cx + 1, y + 1, "#cbd2e8");
      let p = pieces[r + "," + c];
      if (r === 2 && c === 2 && drop && f < 44) p = "b";
      if (!p) continue;
      let yy = y;
      if (r === 2 && c === 2 && f < 14) yy = y - Math.round((14 - f) * 0.7);
      const col = p === "r" ? ["#ff9a9a", "#e8303c", "#a81830"] : ["#9fd0ff", "#2f7cf0", "#1c479c"];
      const glow = lit && p === "b" && Math.floor((f - 16) / 3) % 4 === c;
      rect(cx, yy, 2, 2, col[1]);
      px(cx, yy, glow ? "#ffffff" : col[0]);
      px(cx + 1, yy + 1, col[2]);
      if (glow) { px(cx + 1, yy, col[0]); px(cx, yy + 1, col[0]); }
    }
  }
  rect(2, 3, 14, 2, "#e8303c");
  rect(3, 3, 12, 1, "#ff7a80");
  rect(7, 17, 14, 2, "#e8303c");
  rect(8, 17, 12, 1, "#ff7a80");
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
return play_hex_connection_board_8bit;
},
function(){
const appl_electric_garment_closet_8bit = (() => {
  // 吊るした服を蒸気で整える縦長衣類ケア庫　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  rect(6, 2, 12, 18, "#aab2cc");
  rect(6, 2, 2, 18, "#dfe5f6");
  rect(16, 2, 2, 18, "#6d7494");
  rect(8, 3, 8, 2, "#39405e");
  dot(10, 3, f % 16 < 8 ? "#6ff0ff" : "#2e8ca8"); dot(12, 3, "#8ce86c"); dot(13, 3, "#ffb020");
  rect(8, 6, 8, 12, "#36557e");
  rect(8, 6, 8, 1, "#c9d2ea");
  rect(7, 20, 2, 1, "#4a4668"); rect(15, 20, 2, 1, "#4a4668");
  rect(16, 10, 1, 4, "#f4f6ff");
  const sw = Math.round(Math.sin(f / 48 * Math.PI * 4));
  px(12, 7, "#ffd860"); px(11 + sw, 8, "#ffd860");
  art(9 + sw, 9, [".PPPP.", "PPWWPP", "PpPPpP", "p.PP.p", "..PP..", "..pp.."].map(r => r.slice(0, 6)), { P: "#ff9ab8", W: "#ffffff", p: "#d45a86" });
  rect(10 + sw, 14, 4, 2, "#ff9ab8"); rect(10 + sw, 16, 4, 1, "#d45a86");
  for (let k = 0; k < 6; k++) {
    const u = (f + k * 8) % 48;
    const x = (k % 2 ? 14 : 8) + Math.round(Math.sin(u / 5 + k));
    const y = 17 - Math.floor(u / 5);
    if (y >= 6) { dot(x, y, "#ffffff"); if (u % 16 < 9) dot(x + 1, y, "#d6ecff"); }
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
return appl_electric_garment_closet_8bit;
},
function(){
const stat_eraser_sleeve_pen_8bit = (() => {
  // ノックで細芯が出るペン型ホルダー消しゴム　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const e = Math.max(0, Math.min(1, (f - 6) / 8, (36 - f) / 8));
  const press = (f >= 4 && f < 14) ? 1 : 0;
  const ext = Math.round(e * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = x + 23 - y, b = x + y - 23;
    const w = Math.abs(b);
    let c = "";
    if (a >= 11 - ext && a <= 13 && w <= 2) c = b < 1 ? "#ffffff" : "#dce3f2";
    if (a >= 14 && a <= 16 && w <= 3) c = b < 0 ? "#f2f5ff" : "#7c84a8";
    if (a >= 17 && a <= 24 && w <= 3) c = b < -1 ? "#6fb8f0" : b > 1 ? "#1c4a90" : "#2f72c4";
    if (a >= 17 && a <= 24 && w <= 3 && a % 3 === 0) c = "#205a9e";
    if (a >= 25 && a <= 34 && b >= -2 && b <= 3) c = b < 0 ? "#c8f2ff" : b > 1 ? "#3c9cc8" : "#70d0f4";
    if (a >= 35 && a <= 36 && w <= 2) c = b < 0 ? "#f2f5ff" : "#959cbc";
    if (a >= 37 && a <= 39 - press * 2 && w <= 1) c = b < 0 ? "#ffffff" : "#b4bcd8";
    if (c) px(x, y, c);
  }
  // 銀色クリップ
  for (let i = 0; i < 6; i++) { px(10 + i, 9 - i, "#f4f6ff"); px(11 + i, 9 - i, "#8a90b4"); }
  rect(15, 4, 3, 2, "#e4e9fa");
  if (e > 0.9) {
    const k = f % 8 < 4;
    dot(3, 16 - (k ? 1 : 0), "#4fb4f0"); dot(7, 21, "#4fb4f0"); if (k) dot(2, 17, "#4fb4f0");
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
return stat_eraser_sleeve_pen_8bit;
},
function(){
const furn_window_cat_perch_8bit = (() => {
  // 吸盤で窓辺に張る猫用のハンモック棚　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f / 48 * Math.PI * 2;
  const sag = 1 + Math.sin(t) * 1.1;
  const top = x => Math.round(11 + (1 + sag) * (1 - ((x - 11.5) / 8.5) ** 2));
  for (const [cx, dir] of [[5, -1], [18, 1]]) {
    for (let y = 6; y < 14; y++) px(cx + (y > 10 ? dir : 0), y, "#e0a860");
    ell(cx, 5, 2.6, 2.6, "#a6ddf6");
    px(cx - 1, 4, "#ffffff"); px(cx, 4, "#e4f8ff"); px(cx, 5, "#4c90c8"); px(cx + 1, 6, "#6fb4e0");
  }
  for (let x = 3; x <= 20; x++) {
    const y = top(x);
    px(x, y, "#a5a3bc");
    px(x, y + 1, "#6b6786");
    px(x, y + 2, "#6b6786");
    px(x, y + 3, x % 3 === 0 ? "#8a86a4" : "#4b4664");
  }
  const m = top(11);
  dot(11, m + 2, "#ff9ab8"); dot(12, m + 2, "#ff9ab8"); dot(10, m + 1, "#ff9ab8"); dot(13, m + 1, "#ff9ab8");
  px(12, m + 4, "#d8dce8"); px(12, m + 5, "#ff6a50"); px(11, m + 5, "#ff6a50");
  if (f % 24 < 6) { dot(4, 4, "#ffffff"); dot(17, 4, "#ffffff"); }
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
return furn_window_cat_perch_8bit;
},
function(){
const dev_credit_card_imprinter_8bit = (() => {
  // カードを挟んで手引きで写す古典決済機　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  rect(2 + 1, 14, 18, 4, "#2c4488");
  rect(3, 14, 18, 1, "#6c8cd8");
  rect(4, 18, 16, 1, "#c4cbe0");
  rect(4, 19, 2, 1, "#4a4668"); rect(18, 19, 2, 1, "#4a4668");
  rect(9, 16, 9, 1, "#d8deee");
  // 伝票と青いカード
  rect(11, 9, 9, 5, "#fffaf0");
  rect(14, 10, 5, 1, "#b8a890"); rect(15, 12, 4, 1, "#b8a890");
  rect(6, 11, 9, 3, "#2f8cec");
  rect(6, 11, 9, 1, "#8cd0ff");
  rect(10, 12, 2, 2, "#ffd23c");
  rect(12, 13, 2, 1, "#e4f4ff");
  const x = 3 + Math.round((1 - Math.cos(f / 48 * Math.PI * 2)) / 2 * 12);
  ell(x + 2.5, 4, 2.6, 2, "#453c60");
  rect(x + 1, 3, 2, 1, "#c4bce0");
  rect(x + 2, 6, 2, 3, "#8a82a8");
  rect(x, 9, 6, 4, "#352c4c");
  rect(x, 9, 6, 1, "#8a82a8");
  rect(x, 11, 6, 1, "#5a5474");
  dot(x + 1, 10, "#e4e0f4");
  if (f >= 22 && f < 30) { dot(20, 4, "#ffc830"); dot(19, 5, "#ffc830"); dot(21, 5, "#ffc830"); dot(20, 6, "#ffc830"); }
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
return dev_credit_card_imprinter_8bit;
},
function(){
const street_park_acoustic_dish_8bit = (() => {
  // 声を遠くへ届ける公園の巨大な石の集音盤　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  ell(11.5, 18.5, 8.9, 2, "#4cae48");
  for (let x = 4; x < 21; x += 3) px(x, 18, "#9ce060");
  rect(9, 16, 6, 3, "#8c90a8");
  rect(9, 16, 2, 3, "#c4c8da");
  ell(11.5, 10, 8.6, 8.4, "#c6cbdc");
  ell(11, 9.5, 7.6, 7.4, "#f8f9ff");
  ell(12, 10.4, 6.4, 6.2, "#d4d9ea");
  ell(12.4, 11, 4.8, 4.6, "#e6eaf6");
  ell(11.5, 10, 1.9, 1.9, "#2f7ce8");
  px(11, 9, "#a8dcff"); px(12, 11, "#1c469c");
  for (const d of [0, 24]) {
    const u = (f + d) % 48;
    const r = 3 + u / 48 * 5;
    for (let k = 0; k < 24; k++) {
      if (u > 34 && k % 2) continue;
      const a = k / 24 * Math.PI * 2;
      dot(11.5 + Math.cos(a) * r, 10 + Math.sin(a) * r, "#6cc4f4");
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
return street_park_acoustic_dish_8bit;
},
function(){
const sci_bioluminescence_flask_8bit = (() => {
  // 振ると蒼く光る発光バクテリアの三角培養瓶　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f / 48 * Math.PI * 2;
  const tilt = Math.sin(t * 2);
  const glow = (1 - Math.cos(t * 2)) / 2;
  const shift = y => Math.round(tilt * Math.max(0, 14 - y) / 9);
  for (let y = 5; y <= 20; y++) {
    const half = y < 10 ? 2 : Math.min(8, 2 + Math.round((y - 9) * 0.65));
    const s = shift(y);
    const surf = 12 + Math.round(tilt * 0.8 * (1));
    for (let x = 12 - half; x <= 11 + half; x++) {
      let c = "#d6f0ff";
      const d = Math.abs(x - 11.5) / 8 + Math.abs(y - 16) / 7;
      const line = surf + Math.round((x - 11.5) / 6 * tilt);
      if (y >= line) c = d < 0.22 + glow * 0.28 ? "#d8ffff" : d < 0.5 + glow * 0.35 ? "#3fe8ff" : "#1688dc";
      if (y === line) c = "#a0f6ff";
      if (y === 20) c = "#0f5ca8";
      px(x + s, y, c);
    }
    if (y > 9 && y < 19) px(13 - half + s, y, "#ffffff");
  }
  const s = shift(3);
  rect(9 + s, 4, 6, 1, "#f0faff");
  rect(10 + s, 2, 4, 2, "#d8924c");
  rect(10 + s, 2, 4, 1, "#f4c078");
  dot(9, 16 - Math.floor(f % 12 / 3), "#ffffff");
  dot(14, 18 - Math.floor((f + 6) % 12 / 3), "#e0ffff");
  if (glow > 0.35) {
    dot(3, 15, "#22c4f0"); dot(20, 15, "#22c4f0"); dot(4, 10, "#22c4f0"); dot(19, 10, "#22c4f0");
  }
  if (glow > 0.75) {
    dot(2, 12, "#60e8ff"); dot(21, 12, "#60e8ff"); dot(5, 7, "#60e8ff"); dot(18, 7, "#60e8ff");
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
return sci_bioluminescence_flask_8bit;
}
]);
