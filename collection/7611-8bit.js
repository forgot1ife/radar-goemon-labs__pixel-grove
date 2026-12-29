window.pixelBatch("7611-8bit",[
function(){
const swiss_granary_stilt_barn_8bit = (() => {
  // ネズミ返しの高床穀物倉　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  // 支柱と平たい丸石
  for (const x of [3, 9, 15]) {
    rect(x + 1, 14, 2, 7, "#8a4a20"); line(x + 2, 17, x + 2, 20, "#5a2c14");
    rect(x, 15, 4, 2, "#c4c8dc"); line(x, 15, x + 3, 15, "#f4f6ff"); line(x + 1, 16, x + 3, 16, "#8084a0");
  }
  // 丸太の倉
  part(() => {
    rect(3, 8, 15, 6, "#9a5424");
    for (const y of [9, 11, 13]) line(3, y, 17, y, "#6a3414");
    for (const y of [8, 10, 12]) { px(3, y, "#e8a860"); px(17, y, "#e8a860"); }
    rect(9, 9, 4, 5, "#4a2010"); rect(10, 10, 2, 4, "#c87c38"); px(11, 12, "#ffd23f");
    rect(6, 10, 2, 2, "#ffd870");
  });
  // 木の屋根
  part(() => {
    for (let y = 2; y <= 7; y++) {
      const h = (y - 2) * 1.7 + 0.5;
      for (let x = Math.round(10 - h); x <= Math.round(10 + h); x++) {
        px(x, y, y === 7 ? "#5a2c14" : (x + y * 2) % 4 === 0 ? "#8a3c20" : x < 10 ? "#d07438" : "#b05a2c");
      }
    }
    px(10, 2, "#f0a860");
  });
  // 軒先の花鉢
  const s = Math.round(wave(t, 24));
  line(19, 8, 19 + s * 0.6, 9, "#8a93b8");
  part(() => {
    const x = 18 + s;
    px(x, 10, "#ff6a9a"); px(x + 1, 9 + 1, "#ffd23f"); px(x + 2, 10, "#ff6a9a");
    px(x + 1, 9 + 2, "#38a452"); px(x, 11, "#38a452"); px(x + 2, 11, "#38a452");
    rect(x, 12, 3, 1, "#e8703c"); rect(x, 13, 2, 1, "#b84c28");
  });
  const k = (t % 24) / 24;
  dot(2 + k * 4, 11 + wave(t, 12) * 1.2, "#ff8ab4");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return swiss_granary_stilt_barn_8bit;
},
function(){
const nautilus_shell_buckler_8bit = (() => {
  // オウムガイの丸盾　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
      for (let x = Math.ceil(cx - rx - 0.3); x <= cx + rx + 0.3; x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
  }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  // 真鍮の縁
  oval(11, 11, 8.9, 8.9, (x, y) => (x - 11) + (y - 11) < -5 ? "#fff07a" : (x - 11) + (y - 11) > 5 ? "#a86c14" : "#e8ac2c");
  // 象牙色の殻と茶色の縞
  oval(11, 11, 6.9, 6.9, (x, y) => {
    const a = Math.atan2(y - 12, x - 10), r = Math.hypot(x - 11, y - 11);
    const band = Math.floor((a + r * 0.16 + 6.3) / 0.52) % 2 === 0;
    if (band && r > 3.5 && y < 13) return "#b8642c";
    return (x - 11) + (y - 11) > 4 ? "#e0c498" : "#fff0d0";
  });
  // 対数螺旋の溝
  const pts = [];
  for (let a = 0; a <= 11.2; a += 0.16) {
    const r = 0.8 * Math.exp(0.19 * a);
    pts.push([Math.round(10 + Math.cos(a + 1.2) * r), Math.round(12 + Math.sin(a + 1.2) * r)]);
  }
  for (const [x, y] of pts) if (Math.hypot(x - 11, y - 11) < 7.2) px(x, y, "#6a3018");
  // 内から外へ巡る真珠色の光
  const head = (t / 40) * pts.length;
  pts.forEach(([x, y], i) => {
    const d = head - i;
    if (d >= 0 && d < 9 && Math.hypot(x - 11, y - 11) < 7.2) px(x, y, d < 3 ? "#ffffff" : d < 6 ? "#a8f4ff" : "#ffb8e8");
  });
  // 鋲
  for (const [x, y] of [[11, 3], [11, 19], [3, 11], [19, 11]]) px(x, y, "#7a4a0c");
  for (const [x, y] of [[5, 5], [17, 5], [5, 17], [17, 17]]) px(x, y, "#fffbe0");
  if (t >= 38 && t < 46) spark(5, 5, t >= 40 && t < 44 ? 2 : 1, "#ffffff");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return nautilus_shell_buckler_8bit;
},
function(){
const blue_quandong_fruit_8bit = (() => {
  // ブルークァンドンの実　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  const leaf = (bx, by, tx, ty, lo, hi) => part(() => {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy);
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const s = ((x - bx) * dx + (y - by) * dy) / (len * len), n = (-(x - bx) * dy + (y - by) * dx) / len;
      if (s < 0 || s > 1.02 || Math.abs(n) > 1.9 * Math.sin(Math.PI * Math.min(0.95, s * 0.85 + 0.08))) continue;
      px(x, y, Math.abs(n) < 0.45 ? "#8cd860" : n > 0 ? lo : hi);
    }
  });
  const sw = Math.round(wave(t, 48));
  leaf(8, 5, 2, 12 + sw, "#14603c", "#238048");
  leaf(10, 5, 8, 2, "#238048", "#38a050");
  leaf(13, 5, 20, 2, "#14603c", "#2c9048");
  leaf(15, 6, 20, 16 - sw, "#14603c", "#238048");
  // 枝
  part(() => { line(3, 3, 10, 5, "#9a5c30"); line(10, 5, 18, 7, "#9a5c30"); line(10, 6, 17, 8, "#6a3418"); });
  const fruit = (x, y, ph) => {
    const dx = Math.round(wave(t, 24, ph));
    line(x, y - 6, x + dx, y - 3, "#c08850");
    part(() => {
      const cx = x + dx;
      rect(cx - 1, y - 3, 4, 6, "#1c48e0");
      rect(cx - 2, y - 2, 6, 4, "#1c48e0");
      line(cx - 1, y + 2, cx + 2, y + 2, "#14288c"); line(cx + 3, y - 1, cx + 3, y + 1, "#14288c");
      px(cx - 1, y + 1, "#2c6cf8"); px(cx + 2, y - 2, "#2c6cf8");
      const k = (t + ph * 6 | 0) % 24;
      px(cx - 1, y - 1, "#ffffff"); px(cx, y - 2, "#ffffff");
      if (k < 8) px(cx - 1 + (k >> 2), y - 1 + (k >> 2), "#9ad0ff");
    });
  };
  fruit(5, 14, 0);
  fruit(15, 13, 2);
  fruit(10, 17, 4);
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return blue_quandong_fruit_8bit;
},
function(){
const luthier_peg_shaver_8bit = (() => {
  // 糸巻き用ペグ削り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
      for (let x = Math.ceil(cx - rx - 0.3); x <= cx + rx + 0.3; x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
  }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  // 真鍮の天面
  for (let j = 0; j < 4; j++) rect(5 - j, 8 + j, 13, 1, j === 0 ? "#fff07a" : "#e8ac2c");
  // 黒檀の胴と真鍮の端板
  rect(2, 12, 13, 8, "#3c2c3c");
  line(3, 14, 13, 14, "#5c4050"); line(4, 18, 12, 18, "#241824");
  rect(2, 12, 2, 8, "#d8981c"); rect(13, 12, 2, 8, "#d8981c"); line(2, 12, 2, 19, "#fff07a");
  for (let j = 0; j < 7; j++) rect(15 + Math.floor(j / 3), 11 - Math.floor(j / 2) + 1, 1, 8 - Math.floor(j / 4), j < 3 ? "#a86c14" : "#8a5410");
  // 銀の調整刃とねじ
  part(() => {
    rect(6, 8, 8, 1, "#ffffff");
    rect(5, 9, 8, 1, "#c4cce0");
    rect(4, 10, 8, 1, "#8a93b8");
    px(7, 9, "#4a4668"); px(11, 9, "#4a4668");
  });
  // 円錐穴
  part(() => {
    oval(8.5, 16, 3, 3, "#f4c440");
    rect(7, 15, 4, 3, "#8a5410"); rect(8, 14, 2, 5, "#8a5410");
    rect(8, 15, 2, 3, "#140c14"); px(9, 16, "#4a2c18");
  });
  const k = (t + 12) % 48 / 48;
  // ひらりと舞う木くずカール
  const cx = Math.round(14 + k * 3 + wave(t, 16)), cy = Math.round(11 - k * 7);
  part(() => {
    const curl = [".LLL.", "LD..L", "L.LDL", "LD.L.", ".DD.."];
    const flip = (t / 8 | 0) % 2 === 1;
    art(cx - 1, cy - 2, flip ? curl.map((s) => s.split("").reverse().join("")) : curl, { L: "#ffd48a", D: "#c87c38" });
  });
  px(16, 18, "#ffd48a"); px(17, 19, "#c87c38"); px(19, 18, "#ffd48a");
  const g = (t + 30) % 48;
  if (g < 10) spark(4, 13, g > 2 && g < 7 ? 1 : 0, "#ffffff");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return luthier_peg_shaver_8bit;
},
function(){
const public_shoe_shine_stand_8bit = (() => {
  // 駅前の靴磨き台　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function spark(x, y, r, c) {
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
  }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  // 木の高座椅子
  rect(2, 3, 2, 18, "#9a5424");
  rect(4, 3, 4, 6, "#c87c38");
  rect(2, 2, 6, 1, "#f0bc68");
  line(5, 4, 5, 8, "#8a4a20");
  rect(2, 10, 7, 2, "#e83c48"); line(3, 10, 7, 10, "#ff8a80");
  rect(2, 12, 7, 2, "#b06428"); line(2, 12, 8, 12, "#e0a250");
  rect(7, 14, 2, 7, "#9a5424");
  line(4, 17, 6, 17, "#8a4a20");
  // 前方の道具台
  part(() => {
    rect(10, 16, 11, 5, "#a85c28");
    line(10, 16, 20, 16, "#e8ac60");
    rect(13, 18, 5, 2, "#7a3c18"); px(15, 18, "#ffd23f");
  });
  // 二足の真鍮製足置き
  const rest = (x) => part(() => {
    rect(x + 1, 12, 2, 4, "#b87c18"); px(x + 1, 12, "#e8ac2c"); px(x + 1, 13, "#ffd858");
    rect(x, 10, 5, 2, "#f4bc30");
    line(x, 11, x + 4, 11, "#c88a18");
    rect(x, 8, 2, 2, "#f4bc30"); px(x, 8, "#fff4a0");
    line(x, 15, x + 3, 15, "#e8ac2c");
  });
  rest(10);
  rest(16);
  // 光沢が走る
  const k = t % 24;
  for (const x of [10, 16]) {
    const j = k - (x === 10 ? 0 : 8);
    if (j >= 0 && j < 5) { dot(x + j, 10, "#ffffff"); dot(x + j - 1, 11, "#fffbe0"); }
  }
  if (k >= 14 && k < 22) spark(18, 5, k >= 16 && k < 20 ? 2 : 1, "#ffb820");
  else spark(13, 6, k >= 3 && k < 8 ? 1 : 0, "#ffb820");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return public_shoe_shine_stand_8bit;
},
function(){
const stalactite_curtain_drape_8bit = (() => {
  // 鍾乳石のカーテン　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  const bottom = [9, 11, 13, 13, 10, 12, 15, 16, 14, 11, 10, 12, 15, 14, 12, 13, 11, 9, 8];
  bottom.forEach((b, i) => {
    const x = i + 2;
    const fold = Math.round(Math.sin(i * 1.45) * 1.4);
    for (let y = 4; y <= b; y++) {
      const ph = (i + Math.round(Math.sin(y * 0.6))) % 4;
      let c = ph === 0 ? "#c8a880" : ph === 2 ? "#fff8e4" : "#f0dcb0";
      const d = b - y;
      if (d === 2 || d === 3) c = ph === 0 ? "#a85c18" : "#e89c30";
      else if (y === 7 + fold) c = ph === 0 ? "#a87444" : "#dcac6c";
      px(x, y, c);
    }
    if ((i * 4 - t + 96) % 48 < 5) px(x, b - 1, "#ffffff");
  });
  // 岩の天井
  part(() => {
    rect(2, 2, 19, 2, "#8a6c5c");
    for (const x of [3, 4, 8, 13, 14, 18]) px(x, 2, "#b09884");
    for (const x of [2, 6, 7, 11, 16, 20]) px(x, 4, "#8a6c5c");
    for (const x of [6, 11, 16]) px(x, 3, "#5c4444");
  });
  // 地下水のしずく
  const k = t % 24;
  if (k < 10) {
    dot(9, 17, "#4ac0ff");
    if (k > 4) { dot(9, 18, "#4ac0ff"); dot(9, 17, "#c4f0ff"); }
  } else if (k < 16) {
    const y = 17 + Math.min(2, Math.floor((k - 10) / 2));
    dot(9, y, "#1c8ce8"); dot(9, y - 1, "#8ad8ff");
  } else if (k < 21) {
    const d = 1 + ((k - 16) >> 1);
    dot(9 - d, 19, "#4ac0ff"); dot(9 + d, 19, "#4ac0ff"); dot(9 - d, 18, "#8ad8ff"); dot(9 + d, 18, "#8ad8ff");
  }
  // 足元の水たまり
  rect(6, 20, 7, 1, "#2c8ae8"); px(7 + (t / 4 | 0) % 5, 20, "#c4f0ff");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stalactite_curtain_drape_8bit;
},
function(){
const bg_wind_turbine_meadow_8bit = (() => {
  // 風車の立つ緑の丘　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  // 青空と丘
  for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
    if ((x === 2 || x === 20) && (y === 2 || y === 20)) continue;
    px(x, y, y < 8 ? "#1c64c8" : y < 12 ? "#2c80dc" : "#48a0ec");
  }
  const cloud = (x, y) => {
    const put = (i, j, c) => px(2 + ((x + i) % 19 + 19) % 19, y + j, c);
    for (let i = 1; i < 4; i++) put(i, 0, "#ffffff");
    for (let i = 0; i < 5; i++) put(i, 1, "#e4f2ff");
  };
  const drift = Math.floor(t * 19 / 48);
  cloud(drift, 12);
  for (let x = 2; x <= 20; x++) {
    const far = Math.round(15 + Math.sin(x * 0.42 + 1.2) * 1.3);
    const near = Math.round(18 + Math.sin(x * 0.5 - 1.8) * 1.2);
    for (let y = far; y <= (x === 2 || x === 20 ? 19 : 20); y++) px(x, y, y >= near ? (y === near ? "#8ae050" : "#34a840") : y === far ? "#b4f070" : "#62c848");
  }
  const mill = (hx, hy, len, ph) => {
    line(hx, hy + 1, hx, 16, "#e8ecf8");
    line(hx + 1, hy + 4, hx + 1, 16, "#8a93b8");
    const a0 = t / 16 * Math.PI * 2 / 3 + ph;
    for (let k = 0; k < 3; k++) {
      const a = a0 + k * Math.PI * 2 / 3;
      line(hx, hy, hx + Math.cos(a) * len, hy + Math.sin(a) * len, "#ffffff");
    }
    rect(hx, hy, 2, 1, "#ff5a40");
  };
  mill(11, 13, 2.2, 0.5);
  mill(7, 8, 4.6, -1.05);
  mill(16, 7, 4.2, -1.05);
  // そよぐ草と花
  for (const x of [4, 8, 13, 18]) {
    px(x + Math.round(wave(t, 24, x)), 18, "#c8f878");
    px(x, 19, "#8ae050");
  }
  px(6, 19, "#ffe040"); px(15, 19, "#ffffff"); px(11, 20, "#ff8ab4");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bg_wind_turbine_meadow_8bit;
},
function(){
const mon_stained_glass_fish_8bit = (() => {
  // ステンドグラスの空中魚　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
      for (let x = Math.ceil(cx - rx - 0.3); x <= cx + rx + 0.3; x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  const bob = Math.round(wave(t, 48));
  const sw = wave(t, 24);
  const tip = Math.round(sw * 2);
  // 大きな尾びれ
  part(() => {
    for (let x = 14; x <= 20; x++) {
      const k = (x - 14) / 6, mid = 11 + bob + Math.round(tip * k), h = 1 + Math.round(k * 5);
      for (let y = mid - h; y <= mid + h; y++) {
        if (x === 20 && y === mid) continue;
        px(x, y, y < mid - 1 ? "#ffcc20" : y > mid + 1 ? "#24b854" : "#e8343c");
      }
    }
    line(14, 11 + bob, 20, 8 + bob + tip, "#251728");
    line(14, 11 + bob, 20, 14 + bob + tip, "#251728");
  });
  // 背びれと腹びれ
  part(() => {
    for (let j = 0; j < 4; j++) rect(8 + j, 2 + j + bob + 1 - 1, 3, 1, "#24b854");
    rect(8, 3 + bob, 4, 3, "#24b854"); px(9, 3 + bob, "#a0f8a0");
    for (let j = 0; j < 3; j++) rect(8 + j, 17 + j + bob - 1, 4 - j, 1, "#ffcc20");
  });
  // 色ガラスの胴
  part(() => {
    oval(9, 11 + bob, 7, 5.6, (x, y) => {
      const u = x - 9, v = y - 11 - bob;
      if (u < -2) return v < 1 ? "#2c78f0" : "#ffcc20";
      if (u < 3) return v < -1 ? "#e8343c" : v < 2 ? "#24b854" : "#2c78f0";
      return v < 0 ? "#ffcc20" : "#e8343c";
    });
    // 鉛線
    line(7, 6 + bob, 6, 16 + bob, "#3a2c48");
    line(12, 6 + bob, 13, 16 + bob, "#3a2c48");
    line(2, 12 + bob, 6, 12 + bob, "#3a2c48");
    line(7, 9 + bob, 12, 10 + bob, "#3a2c48");
    line(7, 13 + bob, 12, 13 + bob, "#3a2c48");
    line(13, 11 + bob, 16, 11 + bob, "#3a2c48");
  });
  rect(3, 9 + bob, 3, 3, "#ffffff"); rect(3, 10 + bob, 2, 2, "#251728"); px(3, 10 + bob, "#ffffff");
  px(2, 13 + bob, "#ff8ab4");
  // ガラスを走る光
  const k = t % 24;
  if (k < 14) { px(5 + k, 8 + bob, "#ffffff"); px(4 + k, 9 + bob, "#e4f4ff"); }
  if (t % 16 < 9) dot(2, 5 - (t % 16 >> 2) + bob, "#4ac0ff");
  dot(4 + (t / 8 | 0) % 2, 19, t % 24 < 12 ? "#ffb820" : "#ffe070");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mon_stained_glass_fish_8bit;
},
function(){
const rooster_red_comb_8bit = (() => {
  // ニワトリの鶏冠　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  const sw = wave(t, 24);
  const lean = (y) => Math.round(sw * Math.max(0, 14 - y) / 7);
  // 五つの肉厚な山
  [[2, 9], [6, 5], [10, 2], [14, 5], [18, 9]].forEach(([x, top], i) => {
    for (let y = top; y <= 13; y++) {
      const dx = lean(y);
      if (y === top) px(x + 1 + dx, y, "#ff5a58");
      else for (let j = 0; j < 3; j++) px(x + j + dx, y, j === 2 && i > 1 ? "#c01c34" : "#ee2c38");
    }
    const d = Math.round(wave(t, 24, -0.8 - i * 0.5));
    px(x + lean(top + 2), top + 2 + Math.max(0, d), "#ff9a88");
    px(x + 1 + lean(top + 1), top + 1 + Math.max(0, d), "#ffffff");
  });
  // 厚みのある根元
  for (let y = 13; y <= 18; y++) {
    const inset = y === 18 ? 2 : y >= 16 ? 1 : 0;
    for (let x = 2 + inset; x <= 20 - inset; x++) px(x, y, y >= 17 ? "#8c1430" : y >= 15 || x >= 19 ? "#c01c34" : "#ee2c38");
  }
  px(4, 14, "#ff6a68"); px(5, 14, "#ff6a68"); px(8, 15, "#ee2c38"); px(11, 14, "#ff6a68"); px(15, 15, "#ee2c38");
  // 付け根の白い羽毛
  part(() => {
    for (let x = 4; x <= 18; x++) {
      px(x, 19, x % 4 === 1 ? "#d8c8b0" : "#fff4e0");
      if (x % 4 !== 1 && x > 4 && x < 18) px(x, 20, "#e8d8c0");
    }
  });
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rooster_red_comb_8bit;
},
function(){
const physical_therapy_putty_8bit = (() => {
  // リハビリ粘土缶　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
      for (let x = Math.ceil(cx - rx - 0.3); x <= cx + rx + 0.3; x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は暗色の境界線で分ける
  function part(draw) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function flush() {
    const out = g.slice();
    for (let i = S; i < S * (S - 1); i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
  const f = (t + 10) % 48;
  const p = pulse(f, 6, 14, 18, 40);
  // 後ろに開いた蓋
  oval(14.5, 7, 5, 4.6, "#f4f6ff");
  oval(14.5, 7, 3.4, 3, "#b8c0e4");
  line(13, 5, 16, 5, "#d4daf4");
  // 白い丸缶
  part(() => {
    oval(10, 18, 8, 2.2, "#c8cce4");
    rect(2, 13, 17, 5, "#fbfbff");
    line(17, 14, 17, 18, "#c0c4e0"); line(18, 14, 18, 18, "#a8acd0"); line(3, 14, 3, 18, "#ffffff");
    rect(2, 15, 17, 2, "#ffcc20"); line(16, 15, 18, 15, "#c88a10"); line(16, 16, 18, 16, "#c88a10");
    oval(10, 13, 8, 3, "#ffffff");
    oval(10, 13, 6.6, 2, "#7a80a8");
  });
  // ぷにゅっと凹む黄色い粘土
  part(() => {
    for (let x = 6; x <= 14; x++) {
      const u = (x - 10) / 4.8;
      const dome = Math.sqrt(Math.max(0, 1 - u * u)) * 7;
      const dent = Math.max(0, 1 - Math.abs(x - 10) / 4) * p * 5;
      const top = Math.round(13 - dome + dent - (Math.abs(x - 10) > 2 ? p * 0.8 : 0));
      for (let y = top; y <= 13 + (Math.abs(x - 10) < 5 ? 1 : 0); y++) px(x, y, y === top ? "#fff47a" : y >= 13 || x >= 14 ? "#e0a410" : "#ffd818");
    }
  });
  px(7, 9 + Math.round(p), "#ffffff"); px(7, 10 + Math.round(p), "#ffffff");
  const d = Math.round(p * 4);
  if (p > 0.4) { px(9, 7 + d, "#e0a410"); px(10, 8 + d, "#c88a10"); px(11, 7 + d, "#e0a410"); }
  // 押した勢いの線
  if (p > 0.3 && f < 22) { dot(3, 5, "#3a78e0"); dot(4, 6, "#3a78e0"); dot(10, 3, "#3a78e0"); dot(10, 4, "#3a78e0"); dot(2, 9, "#3a78e0"); dot(3, 9, "#3a78e0"); }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return physical_therapy_putty_8bit;
}
]);
