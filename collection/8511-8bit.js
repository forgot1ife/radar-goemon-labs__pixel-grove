window.pixelBatch("8511-8bit",[
function(){
const bg_tea_drying_bamboo_terrace_8bit = (() => {
  // 茶葉を干す段々の山里　12fps・48コマ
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
  rect(3, 3, 18, 18, "#8cd4f8");
  // 雲と山
  rect(5, 5, 4, 1, "#ffffff"); rect(6, 4, 2, 1, "#ffffff");
  for (let i = 0; i < 6; i++) rect(14 - i, 4 + i, 1 + i * 2, 1, i < 2 ? "#e8eeff" : "#7868a0");
  rect(3, 9, 18, 2, "#3c8c50");
  // 段々の屋根と竹ざる
  for (const [x, y, w] of [[10, 10, 11], [3, 13, 14], [6, 17, 15]]) {
    rect(x, y, w, 2, "#5a3c48"); rect(x, y + 2, w, 1, "#c88c50");
    rect(x, y + 3, w, 1, "#7a4828");
  }
  const tray = (x, y, c, d) => {
    rect(x, y, 4, 2, "#f0c060"); px(x, y + 1, "#a87428"); px(x + 3, y + 1, "#a87428");
    rect(x + 1, y, 2, 1, c); px(x + 1, y, d);
    rect(x + 1, y + 1, 2, 1, "#a87428");
  };
  tray(11, 10, "#d82c30", "#ff7060"); tray(16, 10, "#48a028", "#90e050");
  tray(3, 13, "#e8b010", "#fff060"); tray(8, 13, "#d82c30", "#ff7060"); tray(13, 13, "#48a028", "#90e050");
  tray(6, 17, "#48a028", "#90e050"); tray(11, 17, "#e8b010", "#fff060"); tray(16, 17, "#d82c30", "#ff7060");
  rect(3, 20, 3, 1, "#3c8c50");
  // 軒先の白い布
  const t = f / N * Math.PI * 4;
  rect(17, 13, 4, 1, "#3a2233");
  for (let i = 0; i < 3; i++) {
    const h = 3 + (Math.sin(t - i) > 0.3 ? 1 : 0);
    rect(18 + i, 14, 1, h, i === 1 ? "#dce6f8" : "#ffffff");
  }
  // 山風
  const wx = 3 + Math.floor(f / 2) % 14;
  rect(wx, 7, 3, 1, "#ffffff"); px(wx + 3, 6, "#ffffff");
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
return bg_tea_drying_bamboo_terrace_8bit;
},
function(){
const sport_cricket_wickets_8bit = (() => {
  // クリケットの三柱門　12fps・48コマ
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
  // 芝
  rect(4, 19, 17, 2, "#38a040"); rect(4, 19, 17, 1, "#80dc50");
  for (let x = 5; x < 21; x += 4) px(x, 20, "#207030");
  // 三本の白木柱
  const hit = f >= 14 && f < 40;
  const shake = f >= 14 && f < 22 ? (f % 4 < 2 ? 1 : 0) : 0;
  for (const [x, k] of [[9, 0], [13, 1], [17, 2]]) {
    for (let y = 8; y <= 18; y++) {
      const dx = shake && y < 13 - k ? shake : 0;
      px(x + dx, y, "#fff2cc"); px(x + 1 + dx, y, "#cc9c58");
    }
    px(x, 16, "#e04040"); px(x + 1, 16, "#981c30");
  }
  // 横木（当たると宙へ弾ける）
  let lift = 0, spread = 0;
  if (hit) {
    const u = (f - 14) / 26;
    lift = Math.round(Math.sin(u * Math.PI) * 4);
    spread = Math.round(Math.sin(u * Math.PI) * 2);
  }
  const tilt = lift > 2 && f % 8 < 4 ? 1 : 0;
  rect(9 - spread, 6 - lift + tilt, 2, 1, "#ffd880"); rect(11 - spread, 6 - lift, 2, 1, "#ffd880");
  rect(15 + spread, 6 - lift, 2, 1, "#ffd880"); rect(17 + spread, 6 - lift + tilt, 2, 1, "#ffd880");
  // 赤い硬球
  let bx = 3, by = 6;
  if (f < 14) { bx = 3 + Math.round(f / 14 * 4); by = 6 + Math.round(f / 14 * 5); }
  else if (f < 40) { const u = (f - 14) / 26; bx = 7 - Math.round(u * 4); by = 11 + Math.round(u * 6); }
  else { bx = 3; by = 6; }
  rect(bx, by, 3, 3, "#d82430"); px(bx, by, "#ff8878"); px(bx + 2, by + 2, "#80101c"); px(bx + 1, by + 1, "#ffd8c8");
  if (f >= 13 && f < 19) { dot(7, 8, "#e89810"); dot(8, 6, "#e89810"); dot(6, 15, "#e89810"); dot(7, 14, "#e89810"); }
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
return sport_cricket_wickets_8bit;
},
function(){
const cloth_japanese_eboshi_hat_8bit = (() => {
  // 烏帽子　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  // 黒漆の高い帽子
  art(7, 3, [
    "...hhhh...",
    "..hmmmmd..",
    ".hmmmmmmd.",
    ".hmmmmmmd.",
    ".hmmmmmmd.",
    "hmmmmmmmd.",
    "hmmmmmmmd.",
    "hmmmmmmmd.",
    "hmmmmmmmdd",
    "hmmmmmmmdd",
    "hmmmmmmmdd",
    "hmmmmmmmdd",
    "hmmmmmmmdd"
  ], { h: "#6a5890", m: "#3c2c5c", d: "#261a40" });
  // シボ模様
  for (let y = 6; y < 15; y += 2) for (let x = 9 + (y % 4 === 0 ? 1 : 0); x < 15; x += 3) px(x, y, "#55447c");
  rect(5, 16, 14, 2, "#2c1e48"); rect(5, 16, 14, 1, "#7c68a8"); rect(7, 18, 10, 1, "#1e1434");
  // 流れる光沢
  const s = f % 24 * 1;
  if (f < 24) for (let j = 0; j < 3; j++) { const y = 3 + s * 0.6 + j; if (y < 16) px(9 + (j === 0 ? 1 : 0), y, "#d0c0ff"); }
  // 紫の掛け緒と房
  const w = Math.round(Math.sin(f / N * Math.PI * 4));
  for (const [x, dir] of [[6, -1], [16, 1]]) {
    const ex = x + dir + w;
    line(x + (dir > 0 ? 0 : 1), 14, x + dir, 16, "#b458e8");
    line(x + dir, 16, ex, 18, "#b458e8");
    rect(ex - (dir < 0 ? 1 : 0), 18, 3 - 1, 1, "#e4a0ff");
    rect(ex - (dir < 0 ? 1 : 0), 19, 2, 2, "#8c30c0");
    px(x + (dir > 0 ? 0 : 1), 14, "#f0c848");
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
return cloth_japanese_eboshi_hat_8bit;
},
function(){
const drink_japanese_kudzu_yu_8bit = (() => {
  // 葛湯　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  // 受け皿
  oval(11.5, 19, 8.6, 2.2, "#9c5830"); rect(5, 18, 14, 1, "#c87c44");
  // 陶器の碗
  oval(11.5, 11.5, 8.2, 7.6, "#c8a074");
  g.fill("", 0, 11 * S);
  rect(7, 18, 10, 1, "#8a5c40");
  for (let y = 12; y <= 17; y++) for (let x = 3; x <= 20; x++) {
    if (g[y * S + x] && x >= 16) px(x, y, "#9c7050");
    else if (g[y * S + x] && x <= 6) px(x, y, "#e8c898");
  }
  rect(6, 14, 11, 1, "#8c5438"); px(8, 15, "#8c5438"); px(12, 15, "#8c5438");
  // とろみの水面
  oval(11.5, 11, 8.4, 3, "#8c5438");
  rect(5, 8, 14, 1, "#e8c898");
  oval(11.5, 11, 6.8, 2, "#f4e0b0");
  oval(11.5, 11, 5.4, 1.2, "#fff4cc");
  // 生姜と金箔
  rect(10, 10, 4, 2, "#f0b428"); rect(11, 9, 2, 1, "#ffe468"); px(13, 11, "#b87818");
  px(7, 11, "#ffc820"); px(16, 10, "#ffc820"); px(15, 12, "#ffc820");
  // とろみの艶
  const s = Math.floor(f / 3) % 16;
  if (s < 11) { px(6 + s, 12, "#ffffff"); px(7 + s, 12, "#ffffff"); }
  if (f % 16 < 8) px(7, 10, "#ffffff"); else px(8, 10, "#ffffff");
  // 湯気
  for (const [bx, o] of [[8, 0], [12, 2], [16, 4]]) {
    for (let k = 0; k < 5; k++) {
      if ((k - Math.floor(f / 2) + o + 48) % 6 >= 4) continue;
      dot(bx + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12 + o) * 0.8), 6 - k + (o === 2 ? 0 : 1), "#8c84ac");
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
return drink_japanese_kudzu_yu_8bit;
},
function(){
const toy_wooden_abacus_rainbow_8bit = (() => {
  // 虹色の玉そろばん　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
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
  // 白木のアーチ枠
  oval(11.5, 8, 8.6, 6, "#e8b060"); rect(3, 8, 18, 13, "#e8b060");
  oval(11.5, 8, 7, 4.4, "#fff4d8"); rect(5, 8, 14, 11, "#fff4d8");
  rect(3, 19, 18, 2, "#c4823c"); rect(3, 19, 18, 1, "#ffd488");
  rect(3, 8, 1, 11, "#ffd488"); rect(20, 8, 1, 11, "#b47434");
  const cols = [["#f03c40", "#ff9c90", "#a81830"], ["#ff8c1c", "#ffc468", "#b85010"], ["#ffd418", "#fff488", "#c08c00"], ["#3cc048", "#98f080", "#1c7c38"], ["#2c80f0", "#88c4ff", "#1848a8"]];
  cols.forEach((c, i) => {
    const y = 5 + i * 3;
    rect(5, y + 1, 14, 1, "#a89880");
    const u = Math.max(0, Math.min(1, Math.sin(f / N * Math.PI * 2 - i * 0.7) * 1.6 + 0.5));
    const bead = x => {
      rect(x - 1, y, 4, 2, K); rect(x, y, 2, 2, c[0]); px(x, y, c[1]); px(x + 1, y + 1, c[2]);
    };
    const two = i % 2 === 0;
    bead(5);
    if (two) bead(8);
    else bead(17);
    if (two) bead(Math.round(11 + 6 * u));
    else bead(Math.round(8 + 6 * u));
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
return toy_wooden_abacus_rainbow_8bit;
},
function(){
const deco_origami_kusudama_ball_8bit = (() => {
  // 折り紙の薬玉　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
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
  // 吊り紐
  rect(10, 2, 4, 1, "#e8303c"); px(10, 3, "#e8303c"); px(13, 3, "#e8303c");
  rect(11, 3, 2, 2, "#f0b428");
  oval(11.5, 10.5, 7.4, 6.6, "#5c1c48");
  // 球面を回る和紙花
  const cols = [["#ff78b0", "#ffc4dc"], ["#88d040", "#d0ff90"], ["#ffbc18", "#ffec80"]];
  const shift = Math.floor(f / 4) % 12;
  const inside = (x, y) => ((x - 11.5) / 7.4) ** 2 + ((y - 10.5) / 6.6) ** 2 <= 1;
  [6, 10, 14].forEach((cy, row) => {
    for (let n = -4; n < 8; n++) {
      const cx = n * 4 + shift + (row % 2 ? 2 : 0) + 3;
      const c = cols[((n + row) % 3 + 3) % 3];
      for (const [dx, dy, tone] of [[0, -1, 1], [-1, 0, 1], [1, 0, 0], [0, 1, 0], [0, -2, 0], [-1, -1, 0], [1, -1, 0]]) {
        if (dy === -2 && row) continue;
        if (inside(cx + dx, cy + dy)) px(cx + dx, cy + dy, c[tone]);
      }
      if (inside(cx, cy)) px(cx, cy, "#ffffff");
    }
  });
  // 赤い房
  const w = Math.round(Math.sin(f / N * Math.PI * 4));
  rect(11, 17, 2, 1, "#f0b428");
  rect(10 + (w > 0 ? 1 : 0), 18, 4 - Math.abs(w), 1, "#ff5860");
  rect(10 + w, 19, 4, 2, "#d81c34");
  px(10 + w, 19, "#ff7878"); px(12 + w, 20, "#8c1028");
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
return deco_origami_kusudama_ball_8bit;
},
function(){
const mat_raw_emerald_matrix_8bit = (() => {
  // 翠玉の原石　12fps・48コマ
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
  const prism = rows => art(rows[0], rows[1], rows[2], { W: "#d8fff0", L: "#62e8a8", M: "#18b878", D: "#0c7458" });
  prism([9, 2, [".WWL.", "WLLMD", "LWMDD", "LLKDD", "LLMDD", "LLMDD", "LLMDD", "LLMDD", "LLMDD", "LLMDD", "LLMDD", "LLMDD", "LLMDD"]]);
  prism([4, 8, ["WW..", "LLM.", "LLMD", ".LMD", ".LMDD", "..LMD", "..LMD", "..LMD"]]);
  prism([15, 7, ["..WW", ".LMM", ".LMD", "LLMD", "LMD.", "LMD.", "LMD.", "LMD.", "LMD."]]);
  px(11, 5, "#0c7458");
  // 白い石英の母岩
  art(3, 14, [
    "..hh..........hh..",
    ".hhmm..hh...hhhmm.",
    "hhmmmhhhmmhhhmmmmd",
    "hmmmdhmmmmmhmmdmmd",
    "hmmmmmmmdmmmmmmddd",
    "dmmddmmmmmmmdmmdd.",
    ".dddddddddddddddd."
  ], { h: "#f4f4fc", m: "#c0bcd0", d: "#847c9c" });
  // 三本が順番にきらめく
  const which = Math.floor(f / 16);
  const [x, y] = [[6, 9], [11, 4], [17, 9]][which];
  const t = f % 16;
  if (t < 12) {
    dot(x, y, "#ffffff");
    if (t >= 2 && t < 9) { dot(x - 1, y, "#ffffff"); dot(x + 1, y, "#ffffff"); dot(x, y - 1, "#ffffff"); dot(x, y + 1, "#ffffff"); }
    if (t >= 4 && t < 7) { dot(x - 2, y, "#d8fff0"); dot(x + 2, y, "#d8fff0"); dot(x, y - 2, "#d8fff0"); dot(x, y + 2, "#d8fff0"); }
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
return mat_raw_emerald_matrix_8bit;
},
function(){
const inst_japanese_kokiriko_sticks_8bit = (() => {
  // こきりこ　12fps・24コマ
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
  // 開いて、打ち合わせて、少し跳ね返る
  const t = f % 24;
  const gap = t < 8 ? 3 : t < 12 ? 3 - (t - 8) : t < 14 ? -1 : t < 16 ? 1 : t < 20 ? 2 : 3;
  const stick = (x0, x1, c) => {
    for (let y = 3; y <= 17; y++) {
      const u = (y - 3) / 14;
      const x = Math.round(x0 + (x1 - x0) * u);
      px(x, y, c[0]); px(x + 1, y, c[1]);
      if (y === 3 || y === 8 || y === 13) { px(x, y, "#f0f8a0"); px(x + 1, y, "#8ca028"); }
    }
  };
  stick(5 - gap + 1, 14 + gap - 1, ["#8cdc48", "#2c8c34"]);
  stick(17 + gap - 1, 8 - gap + 1, ["#a8ec58", "#38a038"]);
  // 赤白の房
  const sway = t >= 12 && t < 18 ? 1 : 0;
  for (const [x, dir] of [[14 + gap - 1, 1], [8 - gap + 1, -1]]) {
    const bx = Math.max(3, Math.min(19, x + (dir > 0 ? 0 : 0)));
    rect(bx, 17, 2, 2, "#f03c44");
    rect(bx + dir * sway, 19, 2, 1, "#ffffff");
    rect(bx + dir * sway, 20, 2, 1, "#f03c44");
  }
  // 音の粒
  if (t >= 12 && t < 21) {
    const r = Math.floor((t - 12) / 3);
    dot(11, 4 - r, "#e89810"); dot(12, 4 - r, "#e89810");
    dot(8 - r, 8, "#2c80f0"); dot(15 + r, 8, "#f03c70");
    dot(9 - r, 4 - r, "#e89810"); dot(14 + r, 4 - r, "#e89810");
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
return inst_japanese_kokiriko_sticks_8bit;
},
function(){
const daily_wood_rice_tub_ohitsu_8bit = (() => {
  // 白木のおひつ　12fps・24コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  // 胴
  rect(4, 12, 16, 7, "#f0c884"); oval(11.5, 18, 7.8, 2.6, "#f0c884");
  rect(4, 12, 2, 7, "#ffe4ac"); rect(16, 12, 4, 7, "#cc9854");
  for (const x of [7, 10, 13, 16]) rect(x, 12, 1, 8, "#c49050");
  // 銅の箍
  for (const y of [14, 18]) {
    rect(4, y, 16, 1, "#d8602c"); rect(5, y, 3, 1, "#ffa460"); rect(16, y, 4, 1, "#9c3820");
  }
  // 縁と白いご飯
  oval(11.5, 12, 8.4, 2.8, "#ffdc98");
  oval(11.5, 11.8, 6.8, 2, "#ffffff");
  oval(14, 10.5, 4.2, 2.4, "#ffffff");
  for (const [x, y] of [[13, 10], [16, 11], [11, 12], [14, 12], [8, 12], [17, 10]]) px(x, y, "#c8d0e8");
  // ずれた蓋
  oval(8, 8, 5.6, 2.6, "#b47c3c");
  oval(8, 7.2, 5.6, 2.2, "#f4cc88");
  rect(4, 6, 4, 1, "#ffe8b4");
  rect(6, 5, 5, 2, "#c8904c"); rect(6, 5, 5, 1, "#ffdc98");
  // 湯気
  for (const [bx, o] of [[15, 0], [19, 3]]) {
    for (let k = 0; k < 6; k++) {
      if ((k - Math.floor(f / 2) + o + 24) % 6 >= 4) continue;
      dot(bx + Math.round(Math.sin(k * 1.2 - f * Math.PI / 6 + o) * 0.8), 7 - k, "#8c84ac");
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
return daily_wood_rice_tub_ohitsu_8bit;
},
function(){
const fx_origami_shuriken_burst_8bit = (() => {
  // 紅白手裏剣の弾け　12fps・24コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  const dirs = [[0, -1], [0.72, -0.72], [1, 0], [0.72, 0.72], [0, 1], [-0.72, 0.72], [-1, 0], [-0.72, -0.72]];
  // 中央の閃光
  const p = f % 12;
  oval(11, 11, 1.5, 1.5, "#ffc820");
  px(11, 11, "#ffffff");
  const long = p < 6 ? 3 : 2;
  px(11, 11 - long, "#ffc820"); px(11, 11 + long, "#ffc820"); px(11 - long, 11, "#ffc820"); px(11 + long, 11, "#ffc820");
  dirs.forEach(([dx, dy], i) => {
    const u = ((f + (i % 2) * 6 + 6) % 24) / 24;
    const r = (i % 2 ? 6.4 : 5) + u * (i % 2 ? 2.6 : 3);
    const x = Math.round(11 + dx * r), y = Math.round(11 + dy * r);
    const red = i % 2 === 0;
    const a = red ? "#f0303c" : "#ffffff", b = red ? "#a01430" : "#b4bcd8";
    if (u > 0.87) { dot(x, y, red ? "#f0303c" : "#8c94b8"); return; }
    // 回転は4方向の羽根を交互に切り替えて表す
    if (Math.floor(f / 2 + i) % 2) {
      px(x, y - 1, a); px(x + 1, y, b); px(x, y + 1, b); px(x - 1, y, a);
    } else {
      px(x - 1, y - 1, a); px(x + 1, y - 1, a); px(x + 1, y + 1, b); px(x - 1, y + 1, b);
    }
    px(x, y, red ? "#ff8c80" : "#e0e6f8");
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
return fx_origami_shuriken_burst_8bit;
}
]);
