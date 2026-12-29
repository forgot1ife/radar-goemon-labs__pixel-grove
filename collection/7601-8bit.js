window.pixelBatch("7601-8bit",[
function(){
const tartan_wool_bolt_8bit = (() => {
  // タータンウールの反物　12fps・48コマ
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
  const plaid = (u, v, shade) => {
    const a = (u + 60) % 6, b = (v + 60) % 6;
    if (a === 4 || b === 4) return shade ? "#c98a1c" : "#ffd23f";
    const n = (a === 1 || a === 2 ? 1 : 0) + (b === 1 || b === 2 ? 1 : 0);
    if (n === 2) return shade ? "#0e3428" : "#14523a";
    if (n === 1) return shade ? "#1c5c3c" : "#2c8a50";
    return shade ? "#a3182c" : "#e23a38";
  };
  const sway = (y) => Math.round(wave(t, 24, -y * 0.55) * Math.max(0, y - 10) / 7);
  // 巻きほどけた布と房
  for (let y = 9; y <= 17; y++) {
    const dx = sway(y);
    for (let x = 7; x <= 18; x++) px(x + dx, y, plaid(x, y, (x + t / 4 | 0) % 6 === 0 || y === 9));
  }
  for (let x = 7; x <= 18; x += 2) {
    const dx = sway(18);
    px(x + dx, 18, "#e23a38");
    px(x + dx + Math.round(wave(t, 16, x)), 19, x % 4 === 3 ? "#ffd23f" : "#e23a38");
  }
  // 横向きの反物ロール
  part(() => {
    for (let y = 2; y <= 9; y++) {
      const inset = y === 2 || y === 9 ? 1 : 0;
      for (let x = 5; x <= 20 - inset; x++) px(x, y, y === 3 ? (x % 6 === 4 ? "#ffe890" : "#ff7462") : plaid(x, y + 2, y >= 8));
    }
  });
  part(() => {
    oval(5, 5.5, 2.6, 3.4, "#e23a38");
    oval(5, 5.5, 1.4, 2.2, "#2c8a50");
    rect(4, 5, 2, 2, "#e8b878");
  });
  px(4, 6, "#7a4420");
  const k = (t + 40) % 48;
  if (k < 12) spark(8 + k, 3, k > 2 && k < 9 ? 1 : 0, "#fffefd");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tartan_wool_bolt_8bit;
},
function(){
const daegeum_bamboo_flute_8bit = (() => {
  // 韓国の横笛テグム　12fps・48コマ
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
  const ax = 3, ay = 17, len = Math.hypot(16, 14), ux = 16 / len, uy = -14 / len;
  for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
    const s = (x - ax) * ux + (y - ay) * uy, n = -(x - ax) * uy + (y - ay) * ux;
    if (s < -0.5 || s > len + 0.5 || Math.abs(n) > 1.7) continue;
    let c = n < -0.5 ? "#ffe27a" : n > 0.7 ? "#a8621a" : "#e8a828";
    if (Math.abs(s - 2) < 0.6 || Math.abs(s - 11) < 0.6 || Math.abs(s - len + 1.5) < 0.6) c = n > 0.5 ? "#4a200c" : "#7a3c12";
    px(x, y, c);
  }
  // 指孔と吹き口
  for (const s of [4.6, 6.8, 9]) px(ax + ux * s, ay + uy * s, "#4a200c");
  px(17, 4, "#3a1808"); px(16, 5, "#3a1808");
  // 白い振動膜
  const v = wave(t, 6) > 0 ? "#fffefd" : "#cfe4ff";
  rect(12, 8, 2, 2, v); px(14, 7, v); px(11, 10, "#cfe4ff");
  // 赤い房
  const sw = Math.round(wave(t, 24));
  px(4, 18, "#ffd23f");
  px(4 + sw, 19, "#e23a38"); px(3 + sw, 20, "#e23a38"); px(5 + sw, 20, "#a3182c");
  // 澄んだ青い音の輪
  const ring = (cx, cy, a0, ph) => {
    const k = ((t + ph) % 24) / 24, r = 3 + k * 5;
    for (let a = a0 - 0.65; a <= a0 + 0.66; a += 0.16) dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, k < 0.6 ? "#2a72e0" : "#6ab4ff");
  };
  ring(11.5, 8, -2.35, 6);
  ring(11.5, 8, -2.35, 18);
  ring(15, 8, 0.75, 12);
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return daegeum_bamboo_flute_8bit;
},
function(){
const dice_tower_castle_8bit = (() => {
  // お城のダイスタワー　12fps・48コマ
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
  const f = (t + 44) % 48;
  const shake = f >= 9 && f < 18 ? (f % 4 < 2 ? 1 : 0) : 0;
  const X = 3 + shake;
  // 石積み風の木の塔
  rect(X, 7, 10, 11, "#c88438");
  for (let y = 7; y < 18; y++) { px(X, y, "#f0bc68"); px(X + 1, y, "#e0a250"); px(X + 9, y, "#8a5020"); }
  for (const y of [10, 14]) line(X + 1, y, X + 8, y, "#8a5020");
  for (const [x, y] of [[3, 8], [6, 11], [2, 12], [8, 15]]) px(X + x, y, "#8a5020");
  rect(X - 1, 5, 12, 2, "#e0a250");
  for (const x of [-1, 3, 4, 8, 9, 10]) if (x !== 3 || true) rect(X + x, 3, 1, 2, "#e0a250");
  px(X, 3, "#f0bc68"); px(X, 4, "#f0bc68");
  rect(X + 2, 5, 6, 1, "#3a1c14");
  rect(X + 4, 8, 2, 3, "#3a1c14");
  // 下の門
  rect(X + 3, 13, 4, 1, "#3a1c14");
  rect(X + 2, 14, 6, 4, "#3a1c14");
  // 受け皿トレイ
  part(() => {
    rect(3, 18, 17, 1, "#2f9a60");
    rect(2, 19, 19, 2, "#a86428");
    line(2, 19, 20, 19, "#e0a250");
    px(2, 18, "#e0a250"); px(20, 18, "#e0a250"); px(20, 17, "#e0a250"); px(2, 17, "#e0a250");
  });
  const die = (x, y, face) => part(() => {
    rect(x, y, 4, 4, "#e22c3c");
    line(x, y, x + 3, y, "#ff7a68");
    line(x + 3, y + 1, x + 3, y + 3, "#9c1830");
    if (face) { px(x, y + 1, "#fffefd"); px(x + 2, y + 3, "#fffefd"); }
    else { px(x + 1, y + 1, "#fffefd"); px(x + 2, y + 2, "#fffefd"); }
  });
  if (f < 9) {
    die(X + 3, 2 + Math.floor(f * f / 24), f % 4 < 2);
  } else if (f >= 18 && f < 46) {
    const k = f - 18;
    const x = Math.min(15, 6 + k * 0.8);
    let y = 14;
    if (k >= 3 && k < 9) y = 14 - Math.round(Math.sin((k - 3) / 6 * Math.PI) * 6);
    else if (k >= 9 && k < 14) y = 14 - Math.round(Math.sin((k - 9) / 5 * Math.PI) * 3);
    die(Math.round(x), y, k < 14 ? k % 4 < 2 : true);
    if (k === 9 || k === 14) { dot(x - 2, 17, "#ffd23f"); dot(x + 5, 16, "#ffd23f"); }
  }
  if (f >= 9 && f < 18) { dot(1, 8 + f % 3, "#e0a250"); dot(16 + f % 2, 9, "#e0a250"); dot(17, 12, "#e0a250"); }
  // 小旗
  line(16, 3, 16, 9, "#8a93b8");
  const w = Math.round(wave(t, 16));
  rect(17, 3, 2, 3, "#3a78e0"); px(19, 3 + Math.max(0, w), "#3a78e0"); px(19, 4 + w, "#6aa8ff");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dice_tower_castle_8bit;
},
function(){
const electric_sake_warmer_8bit = (() => {
  // 卓上電気酒燗器　12fps・48コマ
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
  // 黒い本体と銀の縁
  oval(11, 17, 8.6, 2.6, "#2c2840");
  rect(3, 13, 17, 5, "#3c3856");
  line(4, 14, 4, 18, "#77739a"); line(5, 15, 5, 18, "#5a5678"); line(18, 14, 18, 18, "#1c1a2c");
  oval(11, 12.5, 8.6, 2.8, "#c4cce0");
  oval(11, 12.5, 6.8, 1.6, "#4aa8e0");
  line(3, 13, 5, 15, "#f0f4ff");
  line(7, 16, 15, 16, "#9aa4c0");
  // つまみとランプ
  rect(10, 17, 3, 2, "#e8ecf8"); px(11, 18, "#77739a");
  px(15, 18, t % 24 < 14 ? "#ff5a40" : "#8a2a30");
  // 白い徳利
  part(() => {
    rect(8, 5, 6, 1, "#fffefd");
    rect(9, 6, 4, 2, "#f4f2fa");
    rect(8, 8, 6, 1, "#fffefd");
    rect(7, 9, 8, 4, "#fffefd");
    rect(8, 13, 6, 1, "#d8d8ee");
    line(14, 9, 14, 12, "#c0c4e0"); px(13, 7, "#c0c4e0"); px(13, 8, "#d8d8ee");
    line(7, 11, 14, 11, "#2c58c0");
    px(8, 12, "#2c58c0"); px(10, 12, "#2c58c0"); px(12, 12, "#2c58c0");
    line(9, 5, 12, 5, "#6a5a70");
  });
  px(7 + (t / 6 | 0) % 2, 13, "#c4f0ff"); px(15 - (t / 8 | 0) % 2, 13, "#c4f0ff");
  // 湯気
  const steam = (x, y, h, ph) => {
    for (let k = 0; k < h; k++) {
      if ((k - (t / 2 | 0) + ph + 48) % 6 >= 4) continue;
      const sx = x + Math.round(wave(t, 24, k * 1.1 + ph));
      dot(sx, y - k, k % 2 ? "#8c9cc8" : "#aebce0");
    }
  };
  steam(11, 3, 3, 0);
  steam(4, 9, 7, 2);
  steam(18, 9, 7, 4);
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return electric_sake_warmer_8bit;
},
function(){
const paint_tube_wringer_8bit = (() => {
  // 絵の具チューブ絞り　12fps・48コマ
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
  const a = t / 48 * Math.PI * 2;
  // 絞られて波型に巻き上がるチューブ
  for (let y = 2; y <= 8; y++) {
    const dx = Math.round(Math.sin((y + t / 4) * Math.PI / 3));
    rect(8 + dx, y, 3, 1, (y + (t / 4 | 0)) % 3 === 0 ? "#ff7a68" : "#e22c3c");
  }
  // 中身の詰まった下側とキャップ
  part(() => {
    rect(7, 13, 5, 5, "#e22c3c");
    line(7, 13, 7, 17, "#ff7a68"); line(11, 13, 11, 17, "#9c1830");
    rect(7, 15, 5, 2, "#fff0d8"); px(9, 15, "#e22c3c"); px(9, 16, "#e22c3c");
    rect(8, 18, 3, 1, "#c4cce0");
    rect(8, 19, 3, 2, "#4a4668"); px(8, 19, "#8a86a8");
  });
  // 歯車ローラー二つ
  const gear = (cx, cy, dir) => part(() => {
    oval(cx, cy, 2.3, 2.3, (x, y) => (x - cx) + (y - cy) < -1 ? "#eef2ff" : (x - cx) + (y - cy) > 1 ? "#7a84a8" : "#b4bcd8");
    for (let i = 0; i < 6; i++) {
      const q = a * 2 * dir + i * Math.PI / 3;
      px(cx + Math.cos(q) * 3.3, cy + Math.sin(q) * 3.3, "#b4bcd8");
    }
    rect(cx, cy, 1, 1, "#4a4668");
  });
  gear(5, 11, 1);
  gear(13, 11, -1);
  // 蝶形の回しハンドル
  const hx = Math.sin(a), hy = -Math.cos(a);
  line(14, 11, 18, 11, "#8a93b8");
  part(() => {
    line(18 - hx * 3, 11 - hy * 3, 18 + hx * 3, 11 + hy * 3, "#d8941c");
    for (const s of [-1, 1]) {
      const x = Math.round(18 + s * hx * 3.6), y = Math.round(11 + s * hy * 3.6);
      rect(x - 1, y - 1, 3, 3, "#ffc830");
      px(x - 1, y - 1, "#fff0a0"); px(x + 1, y + 1, "#c07c14"); 
    }
    rect(17, 10, 3, 3, "#d8941c"); px(18, 11, "#7a4a10");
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
return paint_tube_wringer_8bit;
},
function(){
const sewing_cabinet_foldout_8bit = (() => {
  // 階段状に開く裁縫箱　12fps・48コマ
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
  const s = Math.round((1 - Math.cos(t / 48 * Math.PI * 2)));
  const m = s > 0 ? 1 : 0;
  const tray = (x, y, w) => part(() => {
    rect(x, y, w, 3, "#b86c2c");
    line(x, y, x + w - 1, y, "#f4c470");
    line(x, y + 2, x + w - 1, y + 2, "#7a421a");
    px(x + (w >> 1), y + 1, "#ffe040");
  });
  const spool = (x, y, c, hi) => part(() => {
    rect(x, y, 3, 1, "#ffe4b0");
    rect(x, y + 1, 3, 2, c); px(x, y + 1, hi); px(x, y + 2, hi);
  });
  // 四本の細脚
  for (const [x0, x1] of [[7, 5], [9, 8], [13, 14], [15, 17]]) line(x0, 17, x1, 20, x0 === 9 || x0 === 13 ? "#7a421a" : "#b86c2c");
  // 開閉の金具
  line(6 - s, 9, 8, 15, "#aab4d0"); line(16 + s, 9, 14, 15, "#aab4d0");
  // 下段の箱と中の糸巻き
  tray(6, 14, 11);
  // 中段
  spool(6 - m, 8, "#ffb820", "#fff0a0");
  spool(14 + m, 8, "#ff6a9a", "#ffc0d8");
  tray(5 - m, 11, 5);
  tray(13 + m, 11, 5);
  spool(10, 11, "#24b854", "#a8ffb0");
  // 上段
  spool(4 - s, 4, "#e22c3c", "#ff9a88");
  spool(16 + s, 4, "#2c78f0", "#9ac8ff");
  tray(4 - s, 7, 4);
  tray(15 + s, 7, 4);
  if (t >= 18 && t < 30) spark(11, 5, t >= 21 && t < 27 ? 2 : 1, "#ffb820");
  else dot(11, 6, "#ffd23f");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sewing_cabinet_foldout_8bit;
},
function(){
const digital_multimeter_yellow_8bit = (() => {
  // 黄色いデジタルテスター　12fps・48コマ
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
  // 黄色い保護カバー
  rect(3, 2, 11, 19, "#ffcc20");
  line(3, 3, 3, 19, "#fff07a"); line(13, 3, 13, 19, "#c88a10"); line(4, 20, 12, 20, "#c88a10");
  rect(4, 3, 9, 7, "#3c3856");
  rect(5, 4, 7, 5, "#b8e8b0");
  for (let i = 0; i < 4; i++) {
    const h = 2 + Math.round(wave(t, 12, i * 1.9) + wave(t, 16, i) * 0.6);
    const hh = Math.max(1, Math.min(4, h));
    rect(5 + i * 2, 9 - hh, 1, hh, "#1e5a3a");
  }
  // 切替ダイヤル
  oval(8, 13.5, 2.8, 2.8, "#2c2840");
  line(8, 14, 9, 12, "#fffefd"); px(8, 13, "#fffefd");
  px(5, 11, "#3c3856"); px(11, 11, "#3c3856"); px(4, 14, "#e22c3c"); px(12, 14, "#3c3856");
  px(6, 18, "#e22c3c"); px(10, 18, "#2c2840");
  // 赤黒の測定棒
  line(6, 19, 9, 20, "#e22c3c"); line(9, 20, 14, 19, "#e22c3c"); line(14, 19, 16, 15, "#e22c3c");
  line(10, 17, 14, 17, "#4a4668"); line(14, 17, 18, 18, "#4a4668"); line(18, 18, 19, 15, "#4a4668");
  part(() => {
    rect(15, 8, 2, 7, "#e22c3c"); line(15, 8, 15, 14, "#ff8a78");
    rect(15, 7, 2, 1, "#9c1830");
    line(16, 3, 16, 6, "#d4dcf0"); px(16, 2, "#ffd23f");
  });
  part(() => {
    rect(19, 8, 2, 7, "#4a4668"); line(19, 8, 19, 14, "#8a86a8");
    rect(19, 7, 2, 1, "#2c2840");
    line(19, 3, 19, 6, "#d4dcf0"); px(19, 2, "#ffd23f");
  });
  const k = (t + 14) % 24;
  if (k < 10) spark(7, 12, k > 2 && k < 7 ? 1 : 0, "#8ef0ff");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return digital_multimeter_yellow_8bit;
},
function(){
const pascal_hydraulic_press_8bit = (() => {
  // パスカルの水圧器　12fps・48コマ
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
  const p = pulse(t, 6, 18, 30, 42);
  const l = 10 + Math.round(p * 5), r = 14 - Math.round(p * 3);
  // ガラス管の壁
  rect(2, 7, 6, 14, "#aab8d8");
  rect(10, 9, 11, 12, "#aab8d8");
  rect(7, 17, 4, 4, "#aab8d8");
  rect(3, 7, 4, 13, "#e4f2ff");
  rect(11, 9, 9, 11, "#e4f2ff");
  // 青い液体
  rect(3, l, 4, 20 - l, "#2c8ae8");
  rect(11, r, 9, 20 - r, "#2c8ae8");
  rect(7, 18, 4, 2, "#2c8ae8");
  line(3, l, 3, 19, "#7ac8ff"); line(11, r, 11, 19, "#7ac8ff");
  px(7 + (t / 3 | 0) % 4, 18, "#c4f0ff");
  px(14, 18 - (t / 4 | 0) % 3, "#c4f0ff"); px(17, 17 - (t / 6 | 0) % 2, "#c4f0ff");
  // 細いピストンと取っ手
  part(() => {
    rect(3, l - 1, 4, 1, "#6a7498");
    line(4, l - 5, 4, l - 2, "#c4cce0"); line(5, l - 5, 5, l - 2, "#8a93b8");
    rect(2, l - 7, 6, 2, "#e22c3c"); line(2, l - 7, 6, l - 7, "#ff8a78");
  });
  // 太いピストンと鉄塊
  part(() => {
    rect(11, r - 1, 9, 1, "#6a7498");
    rect(14, r - 3, 3, 2, "#c4cce0"); px(16, r - 3, "#8a93b8"); px(16, r - 2, "#8a93b8");
  });
  part(() => {
    rect(13, r - 8, 5, 1, "#8a86a8");
    rect(12, r - 7, 7, 4, "#56516f");
    line(12, r - 7, 12, r - 4, "#8a86a8"); line(18, r - 7, 18, r - 4, "#3a3652");
    px(15, r - 6, "#ffd23f"); px(14, r - 5, "#ffd23f"); px(15, r - 5, "#ffd23f"); px(16, r - 5, "#ffd23f");
  });
  if (t >= 6 && t < 18) { dot(9, 6 + (t % 6), "#e22c3c"); dot(9, 5 + (t % 6), "#e22c3c"); dot(8, 4 + (t % 6), "#e22c3c"); }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pascal_hydraulic_press_8bit;
},
function(){
const ui_game_stealth_bush_8bit = (() => {
  // 草むら隠れマーク　12fps・48コマ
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
  const sw = wave(t, 24);
  oval(11, 10, 8, 7, "#123428");
  oval(6, 7, 3, 3, "#1c5438"); oval(16, 7, 3, 3, "#1c5438"); oval(11, 5, 3.5, 2.6, "#1c5438");
  for (const [x, y] of [[5, 5], [6, 4], [11, 3], [12, 4], [16, 5], [17, 6], [10, 5], [4, 8], [18, 9]]) px(x, y, "#38a452");
  // 奥から覗く白い瞳
  const blink = (t >= 26 && t < 29) || (t >= 32 && t < 34);
  const look = t >= 36 && t < 46 ? 1 : 0;
  for (const x of [6, 13]) {
    if (blink) rect(x, 8, 3, 1, "#fffefd");
    else {
      rect(x, 6, 3, 4, "#fffefd");
      rect(x + 1 + look - (x === 13 ? 1 : 0), 7, 1, 2, "#251728");
    }
  }
  const leaf = (bx, by, tx, ty, w, c, hi, lo) => part(() => {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy);
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const s = ((x - bx) * dx + (y - by) * dy) / (len * len), n = (-(x - bx) * dy + (y - by) * dx) / len;
      if (s < 0 || s > 1.02 || Math.abs(n) > w * Math.sin(Math.PI * Math.min(0.94, s * 0.82 + 0.1)) + 0.1) continue;
      px(x, y, Math.abs(n) < 0.5 && s < 0.8 ? hi : n > 0 ? c : lo);
    }
  });
  leaf(11, 19, 2 + Math.max(0, sw * 1.3), 11 - sw, 3.4, "#2c8a48", "#8ae070", "#1c6a40");
  leaf(11, 19, 20 + Math.min(0, sw * 1.3), 11 + sw, 3.4, "#1c6a40", "#8ae070", "#2c8a48");
  leaf(11, 21, 11 + sw * 1.4, 12, 3.8, "#38a452", "#b8f488", "#23784a");
  if (t % 24 < 8) { dot(2, 5, "#38a452"); dot(1, 6, "#38a452"); dot(20, 5, "#38a452"); dot(21, 6, "#38a452"); }
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ui_game_stealth_bush_8bit;
},
function(){
const timber_log_truck_8bit = (() => {
  // 大型木材運搬車　12fps・48コマ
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
  const b = t % 8 < 4 ? 0 : -1;
  // 鉄の支柱
  for (const x of [6, 12]) rect(x, 4 + b, 1, 4, "#aab4d0");
  // 丸太の束
  const log = (x, y, w) => part(() => {
    rect(x + 2, y, w - 2, 3, "#a05a24");
    line(x + 3, y, x + w - 1, y, "#d08838");
    line(x + 3, y + 2, x + w - 1, y + 2, "#6a3414");
    rect(x, y, 3, 3, "#ffd890"); px(x + 1, y + 1, "#a05a24");
  });
  log(3, 6 + b, 11);
  log(2, 9 + b, 12);
  log(2, 12 + b, 12);
  // 荷台と後ろの柵
  part(() => { rect(2, 15 + b, 12, 2, "#5a5678"); line(2, 15 + b, 13, 15 + b, "#aab4d0"); });
  // 緑の運転台
  part(() => {
    rect(14, 6 + b, 5, 11, "#24a848");
    rect(19, 11 + b, 2, 6, "#24a848");
    line(14, 6 + b, 18, 6 + b, "#8af08a"); line(14, 7 + b, 14, 16 + b, "#4ccc5c"); line(18, 14 + b, 18, 16 + b, "#14743c");
    rect(16, 8 + b, 3, 4, "#8ad4ff"); px(16, 8 + b, "#fffefd"); px(17, 9 + b, "#fffefd");
    px(20, 13 + b, "#fff07a"); rect(19, 16 + b, 2, 1, "#c4cce0");
    px(16, 13 + b, "#e8ecf8");
  });
  // 回る車輪
  for (const x of [3, 8, 16]) part(() => {
    rect(x + 1, 16, 2, 1, "#2c2840"); rect(x, 17, 4, 2, "#2c2840"); rect(x + 1, 19, 2, 1, "#2c2840");
    const q = [[1, 17], [2, 17], [2, 18], [1, 18]][(t / 2 | 0) % 4];
    rect(x + 1, 17, 2, 2, "#8a93b8");
    px(x + q[0], q[1], "#fffefd");
  });
  const k = (t % 16) / 16;
  dot(19 - k * 3, 3 - k + b, "#8c94b4");
  if (k < 0.6) dot(20 - k * 3, 3 - k + b, "#aab4d0");
}

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return timber_log_truck_8bit;
}
]);
