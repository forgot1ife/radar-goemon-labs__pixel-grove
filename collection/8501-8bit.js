window.pixelBatch("8501-8bit",[
function(){
const med_iv_drip_chamber_8bit = (() => {
  // 点滴筒　12fps・24コマ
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
  // 上の管と白いふた
  rect(11, 2, 2, 3, "#8fd4f2"); px(11, 2, "#e8faff");
  rect(8, 5, 8, 2, "#eef3fa"); rect(13, 5, 3, 2, "#b4c2d8");
  // 透明な筒と薬液
  rect(8, 7, 8, 9, "#d6f1fc"); rect(14, 7, 2, 9, "#a9d3ec");
  rect(8, 12, 8, 4, "#35aee8"); rect(14, 12, 2, 4, "#1a7cc4"); rect(8, 12, 8, 1, "#8fe0ff");
  rect(9, 8, 1, 3, "#ffffff"); px(9, 14, "#b8ecff");
  rect(11, 7, 2, 1, "#8497b8");
  // 流量ローラー
  rect(10, 16, 4, 1, "#8fd4f2");
  rect(9, 17, 6, 3, "#eef3fa"); rect(13, 17, 2, 3, "#b4c2d8");
  const roll = Math.floor(f / 4) % 2;
  rect(10, 17, 3, 3, "#2462d8"); rect(10, 17 + roll, 3, 1, "#6fb4ff");
  rect(11, 20, 2, 1, "#8fd4f2");
  // 雫がふくらみ、落ちて、波紋になる
  if (f < 4) px(11, 8, "#1a8ad4");
  else if (f < 9) rect(11, 8, 2, 2, "#1a8ad4");
  else if (f < 13) { const y = [9, 10, 11, 11][f - 9]; rect(11, y - 1, 1, 2, "#1a8ad4"); px(12, y, "#1a8ad4"); }
  else if (f < 16) { px(11, 11, "#c8f4ff"); px(12, 11, "#c8f4ff"); px(10, 12, "#ffffff"); px(13, 12, "#ffffff"); }
  else if (f < 20) { px(9, 12, "#ffffff"); px(14, 12, "#ffffff"); px(11, 13, "#8fe0ff"); px(12, 13, "#8fe0ff"); }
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
return med_iv_drip_chamber_8bit;
},
function(){
const body_penguin_flipper_8bit = (() => {
  // ペンギンの翼びれ　12fps・24コマ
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
  const flap = Math.sin(f / N * Math.PI * 2);
  // 付け根から翼端まで、しなる中心線に沿って塗る
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const s = i / 40;
    const x = 18 - 14 * s;
    const y = 6.5 + 8 * s + flap * 3.2 * s * s - Math.sin(s * Math.PI) * 1.6;
    pts.push([x, y, s < 0.45 ? 3 + s * 2.4 : 4.1 - (s - 0.45) * 5]);
  }
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let best = 99, b = null;
      for (const p of pts) {
        const d = Math.hypot(x - p[0], y - p[1]) - p[2];
        if (d < best) { best = d; b = p; }
      }
      if (best > 0.1) continue;
      const side = (y - b[1]) - (x - b[0]) * -0.55;
      px(x, y, side < -2 ? "#5a7ab8" : side < 0.4 ? "#24335e" : side < 2.2 ? "#ffffff" : "#b9cbe8");
    }
  }
  // 水泡
  const bubbles = [[4, 6, 0], [8, 3, 9], [17, 17, 4], [12, 19, 15]];
  for (const [x, y, o] of bubbles) {
    const t = (f + o) % N;
    const by = y - Math.floor(t / 8);
    if (t < 16) { dot(x, by - 1, "#2f86d0"); dot(x - 1, by, "#2f86d0"); dot(x + 1, by, "#2f86d0"); dot(x, by + 1, "#2f86d0"); dot(x, by, "#d8f6ff"); }
    else dot(x, by, "#2f86d0");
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
return body_penguin_flipper_8bit;
},
function(){
const play_bagatelle_board_8bit = (() => {
  // バガテル盤　12fps・48コマ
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
  oval(11.5, 10, 8.4, 8, "#c67a32"); rect(4, 10, 16, 11, "#c67a32");
  oval(11.5, 10, 7, 6.6, "#1f7a58"); rect(5, 10, 14, 9, "#1f7a58");
  rect(4, 19, 16, 2, "#8a4a22"); rect(4, 19, 16, 1, "#e39c48");
  rect(16, 9, 1, 10, "#c67a32");
  // 真鍮の釘と受け穴
  for (const [x, y] of [[8, 7], [11, 6], [14, 7], [6, 10], [10, 10], [13, 10], [8, 13], [12, 13], [15, 12]]) px(x, y, "#ffd858");
  for (const x of [6, 9, 12]) { rect(x, 17, 2, 2, "#10271f"); px(x, 16, "#ffd858"); px(x + 1, 16, "#c89020"); }
  // バネ棒
  const pull = f < 8 ? Math.min(2, Math.floor(f / 3)) : 0;
  rect(17, 14 + pull, 1, 5 - pull, "#d8e0ec");
  for (let y = 15 + pull; y < 19; y += 2) px(18, y, "#8894ac");
  rect(17, 20, 2, 1, "#f0454a");
  // 銀球の軌道
  const path = [[0, 17, 12], [7, 17, 14], [11, 17, 7], [15, 14, 4], [19, 8, 5], [23, 6, 8], [27, 8, 11], [31, 11, 8], [35, 11, 12], [39, 10, 15], [43, 9, 17], [47, 9, 17]];
  let a = path[0], b = path[1];
  for (let i = 1; i < path.length; i++) { a = path[i - 1]; b = path[i]; if (f <= b[0]) break; }
  const u = Math.min(1, (f - a[0]) / (b[0] - a[0]));
  const hop = f > 19 && f < 39 ? Math.round(Math.sin(u * Math.PI)) : 0;
  const x = Math.round(a[1] + (b[1] - a[1]) * u), y = Math.round(a[2] + (b[2] - a[2]) * u) - hop + (f < 8 ? pull : 0);
  rect(x, y, 2, 2, "#c4d0e4"); px(x, y, "#ffffff"); px(x + 1, y + 1, "#66728e");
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
return play_bagatelle_board_8bit;
},
function(){
const appl_electric_rice_warmer_8bit = (() => {
  // 電気おひつ　12fps・24コマ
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
  // 木目の丸胴
  oval(11.5, 14, 7.6, 6.2, "#d8883a");
  rect(5, 11, 14, 8, "#d8883a");
  rect(5, 11, 2, 8, "#f4b060"); rect(16, 11, 3, 8, "#a05a28");
  for (const [x, y, w] of [[7, 12, 3], [6, 18, 4], [15, 13, 3], [13, 18, 3], [16, 16, 2]]) rect(x, y, w, 1, "#a86028");
  rect(3, 12, 2, 3, "#4a3a58"); rect(19, 12, 2, 3, "#4a3a58");
  rect(6, 20, 12, 1, "#4a3a58");
  // 艶のある黒ぶた
  oval(11.5, 9.5, 6.8, 2.2, "#362a4c");
  rect(4, 10, 16, 1, "#1f1630"); rect(5, 11, 14, 1, "#ffcc80");
  rect(10, 6, 4, 2, "#4c3d68"); px(10, 6, "#c9b8ee");
  rect(7, 9, 3, 1, "#a996d0"); px(10, 8, "#c9b8ee");
  // 保温ランプ
  rect(9, 13, 6, 4, "#fff0c8"); rect(9, 16, 6, 1, "#d8b878");
  const glow = Math.sin(f / N * Math.PI * 2);
  rect(11, 14, 2, 2, glow > -0.2 ? "#ff8c14" : "#b85418");
  if (glow > 0.5) { px(11, 14, "#fff080"); px(10, 14, "#ffc060"); px(13, 15, "#ffc060"); }
  // 湯気
  for (const [bx, o] of [[7, 0], [16, 3]]) {
    for (let k = 0; k < 5; k++) {
      if ((k - Math.floor(f / 2) + o + 24) % 6 >= 4) continue;
      dot(bx + Math.round(Math.sin(k * 1.3 - f * Math.PI / 6 + o) * 0.8), 6 - k, "#8c84ac");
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
return appl_electric_rice_warmer_8bit;
},
function(){
const stat_stapleless_stapler_8bit = (() => {
  // 針なしステープラー　12fps・36コマ
  const S = 24, N = 36;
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
  const d = f < 8 ? 0 : f < 12 ? f - 8 : f < 18 ? 4 : f < 22 ? 21 - f : 0;
  const down = Math.max(0, d);
  // 台座
  rect(4, 17, 17, 3, "#1c62c8"); rect(4, 17, 17, 1, "#4aa4f4"); rect(5, 20, 15, 1, "#12357a");
  rect(16, 11, 4, 6, "#1c62c8"); rect(16, 11, 1, 6, "#4aa4f4");
  // 紙
  rect(2, 15, 12, 2, "#ffffff"); rect(2, 16, 12, 1, "#cfd6ea");
  // 上のレバー
  for (let x = 4; x <= 20; x++) {
    const t = Math.min(1, (x - 4) / 14);
    const top = Math.round((5 + down) * (1 - t) + 8 * t) + (x === 4 || x === 20 ? 1 : 0);
    const h = x === 4 || x === 20 ? 3 : 5;
    rect(x, top, 1, h, "#2b86e8");
    px(x, top, "#8fd0ff");
    px(x, top + h - 1, "#1555b0");
  }
  // 刃の頭
  rect(6, 10 + down, 4, Math.max(1, 4 - down), "#dce4f2"); rect(8, 10 + down, 2, Math.max(1, 4 - down), "#96a4c4");
  oval(17.5, 11, 1.6, 1.6, "#e8eefc"); px(18, 11, "#66728e");
  // 綴じた紙端がぴょこんと出る
  if (f >= 20 && f < 34) {
    const up = f < 23 || f > 30 ? 1 : 2;
    rect(3, 15 - up, 2, up, "#ffffff"); px(4, 15 - up, "#cfd6ea");
    px(3, 16, "#8894ac"); px(4, 16, "#8894ac");
  }
  if (f >= 12 && f < 19) { dot(2, 11, "#e89018"); dot(3, 12, "#e89018"); dot(2, 18, "#e89018"); }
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
return stat_stapleless_stapler_8bit;
},
function(){
const furn_shoe_shine_box_stool_8bit = (() => {
  // 靴磨き収納スツール　12fps・48コマ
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
  const open = Math.round(Math.max(0, Math.min(2, (f - 8) / 4, (36 - f) / 4)));
  // 湾曲した足置き
  art(5, 4, [
    "..........LL..",
    "LL.......LMMM.",
    "LMLLLLLLLMMMD.",
    ".DMMMMMMMMDD..",
    "...DDMMMDD...."
  ], { L: "#f0b060", M: "#c0762e", D: "#85481f" });
  rect(9, 9, 5, 2, "#8f5024"); rect(9, 9, 1, 2, "#c0762e");
  // 腰掛け箱
  rect(4, 11, 16, 2, "#e09a48"); rect(4, 11, 16, 1, "#ffc878");
  rect(5, 13, 14, 7, "#a8602a"); rect(16, 13, 3, 7, "#7a4020"); rect(5, 13, 1, 7, "#c87c38");
  rect(5, 20, 2, 1, "#6a341c"); rect(17, 20, 2, 1, "#6a341c");
  // 引き出し（手前へすっと出る）
  rect(7, 14, 10, 1, "#3a1c18");
  rect(7, 15 + open, 10, 4, "#c47a34"); rect(7, 15 + open, 10, 1, "#eaa855"); rect(7, 18 + open, 10, 1, "#86461f");
  if (open) rect(7, 14, 10, open + 1, "#3a1c18");
  rect(10, 16 + open, 3, 1, "#ffe070"); px(12, 17 + open, "#b08020");
  // 磨き布
  rect(13, 14, 3, 1 + open, "#e8404a"); rect(14, 15 + open, 2, 3, "#e8404a"); rect(15, 15 + open, 1, 3, "#a82038"); px(14, 15 + open, "#ff8c84");
  // 木肌のつや
  const s = (f + 40) % N;
  if (s < 14) { px(5 + s, 11, "#fff2c8"); px(6 + s, 11, "#fff2c8"); }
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
return furn_shoe_shine_box_stool_8bit;
},
function(){
const dev_film_light_loupe_box_8bit = (() => {
  // フィルム透過ライト箱　12fps・48コマ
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
  const lit = 0.5 + Math.cos(f / N * Math.PI * 2) * 0.5;
  const glass = lit < 0.3 ? "#bcd6e6" : lit < 0.7 ? "#dcf0fa" : "#ffffff";
  // 傾いたガラス天板
  for (let y = 5; y <= 15; y++) {
    const inset = Math.round((15 - y) / 5);
    rect(3 + inset, y, 18 - inset * 2, 1, "#66728e");
    if (y > 5 && y < 15) rect(4 + inset, y, 16 - inset * 2, 1, glass);
  }
  // ネガフィルム二本
  const cell = lit < 0.3 ? "#c85c18" : lit < 0.7 ? "#ee8a28" : "#ffb448";
  for (const y of [7, 12]) {
    rect(5, y, 12, 3, "#6c3420");
    for (let x = 6; x < 16; x += 3) rect(x, y + 1, 2, 1, cell);
  }
  // ガラス面を渡る光の帯
  const band = 5 + Math.floor(f / 2) % 18;
  for (const y of [6, 10, 11, 14]) {
    const x = band - Math.floor((y - 6) / 3);
    if (x >= 5 && x <= 17) rect(x, y, 2, 1, lit > 0.7 ? "#fff0a0" : "#ffffff");
  }
  // 筐体
  rect(3, 16, 18, 4, "#4a5474"); rect(3, 16, 18, 1, "#8c98bc"); rect(17, 17, 4, 3, "#333a58");
  rect(5, 18, 2, 2, "#e8eefc"); rect(9, 18, 5, 1, "#1e2238");
  px(17, 18, lit > 0.5 ? "#7cff8c" : "#2c8c4c"); px(19, 18, "#ffa424");
  // ルーペ
  art(13, 8, [
    "..kkkk..",
    ".kggggk.",
    "kgWWbbgk",
    "kgWbbbgk",
    ".kggggk.",
    ".khkkkk.",
    ".khkkkk."
  ], { k: "#1c1a30", g: "#6c6c98", W: "#ffffff", b: "#48a8e8", h: "#8c8cb8" });
  // 光の立ち上がり
  if (lit > 0.55) for (const x of [7, 11, 15]) { dot(x, 3, "#e8a018"); if (lit > 0.85) dot(x, 2, "#e8a018"); }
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
return dev_film_light_loupe_box_8bit;
},
function(){
const street_tram_overhead_bell_8bit = (() => {
  // 路面電車の吊り合図鐘　12fps・24コマ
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
  const swing = Math.sin(f / N * Math.PI * 4);
  const sx = Math.round(swing);
  // 架線と碍子
  rect(3, 3, 18, 1, "#5c6480");
  for (const x of [4, 18]) { rect(x, 2, 2, 3, "#eef3fa"); px(x + 1, 4, "#a8b4cc"); }
  rect(11, 3, 2, 3, "#8894ac");
  // 緑の笠
  art(5, 5, [
    ".....LLMM.....",
    "..LLLLMMMMMD..",
    "LLLMMMMMMMMDDD",
    "DDDDDDDDDDDDDD"
  ], { L: "#6ee0a0", M: "#1e9c68", D: "#106048" });
  // 真鍮の鐘
  rect(9, 9, 1, 2, "#8894ac");
  art(6 + (sx > 0 ? 1 : 0), 11, [
    "..LYY..",
    ".LWYYO.",
    ".LYYYO."
  ], { W: "#fff8c8", L: "#ffe468", Y: "#f0b428", O: "#b87818" });
  art(5 + sx, 14, [
    "..LYYYO..",
    ".LYYYYOO.",
    "LLYYYYYOO",
    "OOOOOOOOO"
  ], { L: "#ffe468", Y: "#f0b428", O: "#b87818" });
  rect(9 - sx, 18, 2, 2, "#8c5418");
  // 赤い合図灯
  rect(16, 9, 1, 3, "#8894ac");
  const on = f % 12 < 6;
  rect(15, 12, 5, 4, on ? "#ff3c48" : "#8c1c34");
  px(16, 13, on ? "#ffd0c0" : "#c04050");
  rect(15, 16, 5, 1, "#4a5474");
  if (on) { dot(21, 10, "#f0303c"); dot(21, 17, "#f0303c"); dot(17, 18, "#f0303c"); }
  // 音の波紋
  if (swing < -0.3) { dot(2, 14, "#d89018"); dot(2, 15, "#d89018"); dot(3, 13, "#d89018"); dot(3, 16, "#d89018"); }
  if (swing > 0.3) { dot(3, 14, "#d89018"); dot(3, 15, "#d89018"); }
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
return street_tram_overhead_bell_8bit;
},
function(){
const sci_crookes_maltese_cross_8bit = (() => {
  // 十字の影の陰極線管　12fps・24コマ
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
  const glow = 0.5 - Math.cos(f / N * Math.PI * 2) * 0.5;
  // 木の台
  rect(5, 19, 13, 2, "#a8602a"); rect(5, 19, 13, 1, "#e09a48");
  rect(10, 14, 2, 5, "#85481f");
  // 西洋梨型のガラス管
  rect(4, 8, 7, 5, "#cfeaf6");
  oval(14, 10.5, 6.5, 7.5, "#cfeaf6");
  rect(5, 9, 5, 1, "#ffffff"); px(10, 6, "#ffffff"); px(11, 5, "#ffffff"); px(12, 4, "#ffffff");
  // 蛍光面と十字の影
  oval(17, 10.5, 3.4, 6.2, glow < 0.35 ? "#3cac4c" : glow < 0.7 ? "#64d860" : "#a8fc70");
  rect(17, 7, 2, 8, "#16502c"); rect(15, 10, 6, 2, "#16502c");
  // 銀の十字板
  rect(10, 7, 4, 9, K); rect(8, 9, 8, 5, K);
  rect(11, 8, 2, 7, "#e8eefc"); rect(9, 10, 6, 3, "#e8eefc"); rect(12, 8, 1, 7, "#8894ac"); rect(9, 12, 6, 1, "#8894ac");
  // 陰極
  rect(2, 8, 2, 5, "#f0b428"); px(2, 8, "#ffe468"); rect(4, 9, 1, 3, "#8894ac");
  // 電子線
  for (let x = 5; x <= 9; x++) {
    if ((x - Math.floor(f / 2) + 24) % 4 < 2) { px(x, 10, "#58c020"); px(x + 1, 11, "#a0e838"); }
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
return sci_crookes_maltese_cross_8bit;
},
function(){
const terr_peat_bog_boardwalk_8bit = (() => {
  // 湿原の木道　12fps・48コマ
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
  rect(3, 3, 18, 14, "#2f8040");
  rect(3, 17, 18, 4, "#5c3424"); rect(3, 17, 18, 1, "#1c5030");
  for (const [x, y] of [[5, 19], [11, 18], [16, 19], [19, 18], [8, 20]]) rect(x, y, 2, 1, "#8a5434");
  for (const [x, y] of [[4, 5], [6, 9], [3, 14], [19, 4], [17, 9], [20, 13], [5, 16], [16, 15]]) rect(x, y, 2, 1, "#55ac48");
  // 水たまり
  oval(5.5, 12, 2.4, 1.5, "#3c94d0"); oval(18, 7, 2.4, 1.5, "#3c94d0");
  const s = Math.floor(f / 8) % 3;
  px(4 + s, 12, "#e0f8ff"); px(19 - s, 7, "#e0f8ff");
  // 濡れた木板二列
  for (const [x, off] of [[8, 0], [13, 2]]) {
    rect(x - (x === 8 ? 0 : 0), 3, 3, 15, "#8c7468");
    rect(x, 3, 1, 15, "#b8a494"); rect(x + 2, 3, 1, 15, "#66524e");
    for (let y = 3 + off + 2; y < 17; y += 5) rect(x, y, 3, 1, "#33222c");
  }
  rect(11, 3, 2, 14, "#1c4830");
  px(9, 5, "#e4f0ff"); px(14, 11, "#e4f0ff");
  // 白い小花
  for (const [x, y] of [[5, 4], [6, 7], [18, 11], [4, 15], [19, 15]]) { px(x, y, "#ffffff"); px(x + 1, y, "#ffe870"); }
  // そよぐ草穂
  const w = Math.round(Math.sin(f / N * Math.PI * 4));
  for (const [x, y] of [[4, 10], [17, 14], [20, 6]]) {
    px(x, y, "#a8d850"); px(x, y - 1, "#a8d850"); px(x + w, y - 2, "#c8e860"); px(x + w, y - 3, "#e8b848");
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
return terr_peat_bog_boardwalk_8bit;
}
]);
