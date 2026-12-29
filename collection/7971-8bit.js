window.pixelBatch("7971-8bit",[
function(){
const animal_orchid_bee_emerald_8bit = (() => {
  // 宝石のような金属緑に輝く南米のシタバチ　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    const b = Math.round(Math.sin(a * 2));
    const w = [0, 1, 2, 1][f % 4];
    const wing = (rows, x, y) => part(() => art(x, y, rows, { W: "#d8f6ff", w: "#9cd8f4", v: "#5aa0d0" }));
    const wings = [
      [[".....WW..", "...WWWWW.", "..WWWvWW.", ".WWvvWWw.", ".WvWWww..", "WWWww....", "ww......."], 11, 2],
      [[".........", "......WW.", "...WWWWWW", ".WWWvvvWw", "WWvWWWww.", "WWWwww...", "ww......."], 12, 3],
      [[".........", ".........", ".........", "..WWWWWW.", "WWvvvvvWW", "WWWWWwww.", "wwww....."], 12, 5]
    ];
    wing(wings[w][0], wings[w][1] - 1, wings[w][2] + b + 1);
    // 脚
    part(() => {
      line(9, 16 + b, 8, 19 + b, "#1a6a5a");
      line(13, 17 + b, 15, 20 + b, "#1a6a5a");
    });
    // 腹
    part(() => {
      ell(15, 14 + b, 4.8, 3.8, "#067a5a");
      ell(14.5, 13.4 + b, 4, 3, "#10c080");
      ell(14, 12.4 + b, 2.6, 1.4, "#5cf0a8");
      for (let y = 11; y <= 17; y++) { px(15, y + b, "#067a5a"); px(18, y + b, "#0a5a68"); }
    });
    // 胸
    part(() => {
      ell(10, 12 + b, 3, 3.2, "#0a9a78");
      ell(9.5, 11 + b, 2, 1.8, "#3ce0b0");
      px(9, 10 + b, "#d8fff0");
    });
    // 頭と複眼
    part(() => {
      ell(5.5, 12.5 + b, 2.8, 3, "#12b890");
      ell(5, 13 + b, 1.4, 1.9, "#3a1c48");
      px(4, 12 + b, "#ffffff");
    });
    // 触角と長い舌
    part(() => {
      line(5, 9 + b, 3, 6 + b, "#6a4a98");
    });
    part(() => {
      line(4, 16 + b, 3, 19 + b, "#e88a20");
      line(3, 19 + b, 6, 20 + b, "#e88a20");
    });
    const g = Math.floor(f / 3) % 16;
    if (g < 7) { px(12 + g, 12 + b, "#ffffff"); px(13 + g, 12 + b, "#d8fff0"); }
    spark(19, 4, f >= 12 && f < 22 ? (f < 15 || f > 18 ? 1 : 2) : 0, "#10c080");
    spark(3, 3, f >= 34 && f < 42 ? 1 : 0, "#10c080");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return animal_orchid_bee_emerald_8bit;
},
function(){
const food_florentine_almond_8bit = (() => {
  // 飴色のアーモンドがきらめく四角いフロランタン　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    part(() => {
      // クッキー土台の側面
      rect(3, 16, 18, 4, "#f0b852");
      rect(4, 20, 16, 1, "#c8842c");
      rect(3, 18, 18, 2, "#e0a040");
      for (let x = 5; x <= 18; x += 3) px(x, 18, "#b87424");
      // 飴色の天面
      rect(4, 4, 16, 1, "#d8721c");
      rect(3, 5, 18, 11, "#d8721c");
      rect(3, 15, 18, 1, "#a84c10");
      rect(4, 5, 16, 9, "#ee8c20");
    });
    const almond = (x, y, rows) => art(x, y, rows, { A: "#fff0c8", a: "#f0cc88", s: "#8a3c14" });
    const flat = [".AAA.", "AAAAs", "sssa."];
    const tall = ["AAs", "AAs", "Aas", ".s."];
    const diag = ["AA..", "AAA.", ".AAs", "..ss"];
    almond(5, 5, flat);
    almond(11, 4, diag);
    almond(16, 6, tall);
    almond(4, 10, tall);
    almond(8, 9, diag);
    almond(13, 9, flat);
    almond(9, 13, [".AAAa", "sssss"]);
    almond(16, 12, flat.slice(0, 3));
    // 斜めに走る艶
    const s = (f % 48) * 1.1;
    for (let y = 4; y <= 15; y++) {
      const x = Math.round(s + 12 - y);
      if (x >= 3 && x <= 20) { px(x, y, "#ffffff"); if (x > 3) px(x - 1, y, "#ffe27a"); }
    }
    spark(19, 3, f >= 28 && f < 38 ? (f < 31 || f > 34 ? 1 : 2) : 0, "#ffd21f");
    spark(3, 3, f >= 4 && f < 12 ? 1 : 0, "#ffd21f");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return food_florentine_almond_8bit;
},
function(){
const person_clock_chime_tuner_8bit = (() => {
  // 音叉でオルゴール櫛歯を調律する音箱職人　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    const vib = f % 24 < 14 ? (f % 2 ? 1 : 0) : 0;
    const nod = f % 48 >= 24 && f % 48 < 40 ? 1 : 0;
    // 胴とベスト
    part(() => art(2, 13, [
      "..WWWWWWW..",
      ".WVVWRWVVW.",
      "WWVVVRVVVWW",
      "WWVVvYvVVWW",
      "WwVVvVvVVww",
      "..VVvYvVV..",
      "..BBBBBBB..",
      "..BBB.BBB.."
    ], { W: "#f4f0e4", w: "#c8c0d0", V: "#2e8a62", v: "#1c6046", R: "#d0342c", Y: "#ffc938", B: "#5a4668" }));
    // 白髪の顔と丸眼鏡
    part(() => art(2, 2 + nod, [
      "...HHHHH...",
      "..HHHHHHHh.",
      ".HHSSSSSHHh",
      ".HSSSSSSSHh",
      "HSGGGSGGGSh",
      "HSGkGGGkGSh",
      "hSGGGSGGGSh",
      ".SSSSnSSSS.",
      "..MMMMMMM..",
      "...MMsMM...",
      "....SSS...."
    ], { H: "#ffffff", h: "#c4c4dc", S: "#ffd0a8", n: "#e89a78", G: "#8a5a14", k: "#251728", M: "#e8e8f4", s: "#c07a68" }));
    // 真鍮のオルゴール
    part(() => {
      rect(12, 18, 10, 4, "#a8581c");
      rect(12, 18, 10, 1, "#d8883c");
      rect(13, 20, 8, 1, "#ffc938");
      rect(13, 16, 8, 2, "#ffc938");
      for (let x = 13; x <= 20; x += 2) { px(x, 16, "#fff0a0"); px(x + 1, 16, "#8a5a08"); px(x + 1, 17, "#c07a14"); }
    });
    // 腕と音叉
    part(() => {
      line(11, 15, 14, 14, "#f4f0e4");
      line(11, 16, 14, 15, "#c8c0d0");
      rect(14, 13, 2, 2, "#ffd0a8");
    });
    part(() => {
      const x = 14 + vib;
      rect(x, 6, 2, 6, "#e4f4ff");
      rect(x + 5 - vib * 2, 6, 2, 6, "#a8c8e8");
      rect(14, 11, 7, 2, "#c8e0f4");
      line(17, 13, 16, 14, "#a8c8e8");
    });
    if (f % 24 < 14) {
      dot(13, 8 + (f % 4 < 2 ? 0 : 1), "#1fb8e8");
      dot(22, 8 + (f % 4 < 2 ? 1 : 0), "#1fb8e8");
    }
    // 金の音符
    for (let i = 0; i < 2; i++) {
      const k = (f + i * 24) % 48;
      if (k > 34) continue;
      const x = (i ? 19 : 15) + Math.round(Math.sin(k / 6)), y = 7 - Math.floor(k / 7);
      if (y < 2) continue;
      dot(x, y + 2, "#c8780c"); dot(x - 1, y + 2, "#c8780c");
      dot(x, y + 1, "#e89a10"); dot(x, y, "#e89a10"); dot(x + 1, y, "#e89a10");
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return person_clock_chime_tuner_8bit;
},
function(){
const ui_game_replay_rewind_icon_8bit = (() => {
  // 黄金の矢印が巻き戻るリプレイ再生ボタンUI　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    part(() => {
      ell(11.5, 11.5, 9.6, 9.6, "#3a4a9a");
      ell(11.5, 11.5, 8.7, 8.7, "#1a2260");
    });
    // 反時計回りに回る黄金の円弧矢印
    const t = f % 24;
    const spin = -Math.PI * 2 * (t < 18 ? (1 - Math.cos(t / 18 * Math.PI)) / 2 : 1);
    const head = spin - 1.1;
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy);
        if (r < 5.9 || r > 8.2) continue;
        const rel = ((Math.atan2(dy, dx) - head) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (rel > Math.PI * 1.45) continue;
        px(x, y, r > 7.2 ? "#e89a10" : dy < 0 ? "#fff08a" : "#ffc938");
      }
    }
    // 矢じり（進行方向は反時計回り）
    const c = Math.cos(head), s = Math.sin(head);
    part(() => {
      for (let y = 2; y <= 21; y++) {
        for (let x = 2; x <= 21; x++) {
          const dx = x - 11.5 - c * 6.8, dy = y - 11.5 - s * 6.8;
          const along = dx * s - dy * c, side = dx * c + dy * s;
          if (along >= -0.8 && along <= 4.4 && Math.abs(side) <= (4.6 - along) * 0.8) px(x, y, "#fff08a");
        }
      }
    });
    // 左向き二重三角
    const lit = t >= 16 && t < 22;
    const tri = x => art(x, 9, ["..W", ".WW", "WWW", "WWW", ".ww", "..w"], { W: lit ? "#ffffff" : "#cdd8ff", w: lit ? "#cdf0ff" : "#8c9ce0" });
    tri(8);
    tri(12);
    if (lit) spark(15, 8, t < 18 || t > 20 ? 1 : 2, "#8ce8ff");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return ui_game_replay_rewind_icon_8bit;
},
function(){
const mountain_cog_railway_8bit = (() => {
  // 急斜面を歯車レールで登る赤い登山鉄道車両　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }

  const scene = function (f, a) {
    const slope = x => -Math.floor((x - 2) / 5);
    // 斜面と歯車レール
    part(() => {
      for (let x = 2; x <= 21; x++) {
        const y = 20 + slope(x);
        px(x, y, "#b8c0d8");
        for (let j = y + 1; j <= 21; j++) px(x, j, j === y + 1 ? "#4aa848" : "#2e7a3c");
        if ((x + Math.floor(f / 2)) % 3 === 0) px(x, y - 1, "#8890ac");
      }
    });
    const b = f % 8 < 4 ? 0 : 1;
    // 車体
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const o = slope(x) + 1 - b;
        const end = x === 3 || x === 20;
        for (let y = end ? 6 : 5; y <= 15; y++) {
          const c = y <= 6 ? "#a81a20" : y <= 11 ? "#fff0c8" : y === 12 ? "#ffc938" : y === 15 ? "#a81a20" : "#e8382c";
          px(x, y + o, c);
        }
      }
    });
    // 展望窓
    for (let x = 4; x <= 19; x++) {
      if ((x - 4) % 4 === 3) continue;
      const o = slope(x) + 1 - b;
      for (let y = 8; y <= 10; y++) px(x, y + o, y === 8 ? "#a8e4ff" : "#3a90d8");
      if ((x + Math.floor(f / 3)) % 16 < 2) { px(x, 9 + o, "#ffffff"); px(x, 8 + o, "#ffffff"); }
    }
    px(19, 13 + slope(19) + 1 - b, "#fff08a"); px(20, 13 + slope(20) + 1 - b, "#fff08a");
    // 噛み合う歯車
    const rot = f / 6;
    for (const x of [7, 16]) {
      const cy = 17 + slope(x);
      part(() => {
        ell(x, cy, 1.6, 1.6, "#8890ac");
        for (let k = 0; k < 4; k++) {
          const t = rot * Math.PI / 4 + k * Math.PI / 2;
          px(x + Math.cos(t) * 2.3, cy + Math.sin(t) * 2.3, "#c8d0e4");
        }
      });
      const t = rot * Math.PI / 4;
      px(x, cy, "#ffffff");
      px(x + Math.cos(t), cy + Math.sin(t), "#3a3450");
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return mountain_cog_railway_8bit;
},
function(){
const arctic_aurora_glass_igloo_8bit = (() => {
  // ガラス穹窿の極地観測宿　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], under = [], post = [];
  const inArea = (x, y) => x >= 1 && y >= 1 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inArea(x, y)) g[y * S + x] = c;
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
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#141c3c";
      }
    }
    for (const [x, y, c] of under) if (inArea(x, y) && !out[y * S + x]) out[y * S + x] = c;
    for (const [x, y, c] of post) if (inArea(x, y)) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const dome = [[9, 14], [7, 16], [6, 17], [5, 18], [4, 19], [4, 19], [4, 19], [4, 19], [4, 19], [4, 19]];
  dome.forEach(([a, b], j) => {
    const y = 6 + j;
    for (let x = a; x <= b; x++) px(x, y, y < 10 ? "#1f3470" : "#2f5590");
    px(a, y, "#8fd6f0");
    px(b, y, "#4f8fc0");
  });
  // オーロラの帯
  for (let x = 6; x <= 17; x++) {
    const y = 8 + Math.round(Math.sin(x * 0.55 - f * Math.PI / 12) * 1.2);
    px(x, y, "#4ee6a0");
    if ((x + Math.floor(f / 4)) % 4 < 2) px(x, y + 1, "#1fa58a");
    else px(x, y - 1, "#b8ffd8");
  }
  // 温かい室内と扉
  rect(6, 12, 12, 4, "#c8622c");
  rect(7, 12, 10, 1, "#f59a35");
  const glow = f % 24 < 12 ? "#ffe680" : "#fff6b8";
  rect(10, 12, 4, 4, "#6a3020");
  rect(11, 13, 2, 3, glow);
  rect(7, 13, 2, 2, glow);
  rect(15, 13, 2, 2, glow);
  // 雪の縁と丸い木枠台座
  rect(3, 16, 18, 1, "#ffffff");
  rect(4, 17, 16, 2, "#a5622f");
  for (let x = 6; x < 20; x += 4) rect(x, 17, 1, 2, "#6c3a22");
  rect(3, 19, 6, 1, "#ffffff");
  rect(9, 19, 6, 1, "#b9d4f0");
  rect(15, 19, 6, 1, "#ffffff");
  px(5, 17, "#ffffff"); px(13, 17, "#ffffff"); px(18, 17, "#ffffff");
  rect(11, 4, 2, 2, "#ffc83c");
  px(11, 4, "#fff2a0");
  if (f % 16 < 8) dot(8, 7, "#ffffff");
  if ((f + 8) % 16 < 8) dot(15, 7, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    under = [];
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return arctic_aurora_glass_igloo_8bit;
},
function(){
const alchemist_bellows_pistol_8bit = (() => {
  // 真鍮ふいごの錬金噴霧銃　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], under = [], post = [];
  const inArea = (x, y) => x >= 1 && y >= 1 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inArea(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c, put = px) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of under) if (inArea(x, y) && !out[y * S + x]) out[y * S + x] = c;
    for (const [x, y, c] of post) if (inArea(x, y)) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 24;
  const press = t < 6 ? t / 6 : t < 10 ? 1 : t < 18 ? (18 - t) / 8 : 0;
  const bx = 3 + Math.round(press * 2);
  // ふいご
  for (let x = bx; x <= 8; x++) {
    const fold = (8 - x) % 2;
    rect(x, 9 + fold, 1, 5 - fold * 2, fold ? "#6e2c22" : "#c05a38");
  }
  rect(bx, 9, 1, 5, "#e8a830");
  // 真鍮の銃身と銃口
  rect(9, 10, 7, 3, "#e8a830");
  rect(9, 10, 7, 1, "#ffe070");
  rect(9, 12, 7, 1, "#a86820");
  rect(15, 9, 2, 5, "#e8a830");
  rect(15, 9, 2, 1, "#ffe070");
  rect(15, 13, 2, 1, "#a86820");
  rect(12, 10, 1, 3, "#8a5018");
  // 木のグリップと引き金
  art(6, 13, [
    "..wwWW",
    "..wWWd",
    ".wWWd.",
    ".wWd..",
    "wWWd..",
    "wWd...",
    "ddd..."
  ], { w: "#c8834a", W: "#98572c", d: "#5c2e1c" });
  px(9, 15, "#ffd050");
  line(12, 13, 12, 15, "#c89028");
  px(11, 15, "#c89028");
  // 緑の薬液小瓶
  rect(10, 5, 4, 4, "#c8f4f0");
  rect(10, 6 + Math.round(press), 4, 3 - Math.round(press), "#3cc850");
  px(10, 5, "#ffffff");
  px(11 + (f % 12 < 6 ? 0 : 1), 8, "#b8ff90");
  rect(11, 9, 2, 1, "#a86820");
  rect(11, 4, 2, 1, "#a8602c");
  // 噴き出す緑の霧泡
  if (t >= 6 && t < 22) {
    const d = Math.floor((t - 6) / 4);
    const x = 18 + Math.min(d, 1);
    dot(x, 11, "#8cf060"); dot(x + 1, 11, "#2ea848"); dot(x, 12, "#2ea848");
    dot(x + 1, 10 - d, "#c8ffa0"); dot(x, 9 - d, "#48c850");
    dot(x + 1, 13 + d, "#48c850"); dot(x - 1 + d, 14 + d, "#8cf060");
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    under = [];
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return alchemist_bellows_pistol_8bit;
},
function(){
const brinicle_ice_finger_8bit = (() => {
  // 海中へ伸びる氷柱ブライニクル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], under = [], post = [];
  const inArea = (x, y) => x >= 1 && y >= 1 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inArea(x, y)) g[y * S + x] = c;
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

  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#122050";
      }
    }
    for (const [x, y, c] of under) if (inArea(x, y) && !out[y * S + x]) out[y * S + x] = c;
    for (const [x, y, c] of post) if (inArea(x, y)) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 海氷の天井
  rect(3, 3, 18, 2, "#ffffff");
  rect(3, 5, 18, 1, "#a8dcf8");
  for (const x of [5, 9, 15, 18]) px(x, 4, "#c8ecff");
  // 脇の短いつらら
  art(3, 6, ["BC.", "BC.", "C.."], { B: "#d8f4ff", C: "#5aa8e0" });
  art(17, 6, [".BC", ".BC", ".BC", "..C"], { B: "#d8f4ff", C: "#5aa8e0" });
  // ねじれた氷の管
  const tube = [[7, 16], [8, 15], [9, 15], [9, 14], [9, 13], [10, 14], [10, 13], [9, 13], [10, 13], [11, 13], [11, 12], [11, 12]];
  tube.forEach(([a, b], j) => {
    const y = 6 + j;
    for (let x = a; x <= b; x++) {
      const band = (y * 2 + x - Math.floor(f / 3) + 96) % 8;
      let c = band < 2 ? "#eafaff" : band < 5 ? "#8ccdf4" : "#4a92d8";
      if (x === b && b > a + 1) c = "#3468b8";
      px(x, y, c);
    }
    px(a, y, "#d8f6ff");
  });
  // 降り注ぐ冷たい塩水煙
  for (let i = 0; i < 6; i++) {
    const p = (f + i * 8) % 24;
    const y = 18 + Math.floor(p / 6);
    const side = i % 2 ? 1 : -1;
    const x = 11.5 + side * (0.5 + p / 5) + Math.sin(f * Math.PI / 12 + i) * 0.6;
    dot(x, y, p < 12 ? "#7fc8f0" : "#4a92d8");
  }
  const by = 17 - Math.floor(f / 4) % 8;
  dot(5, by, "#3a80c8");
  dot(19, 20 - Math.floor((f + 16) / 4) % 8, "#3a80c8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    under = [];
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return brinicle_ice_finger_8bit;
},
function(){
const forestry_cant_hook_8bit = (() => {
  // 丸太回しの鳶口棒　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], under = [], post = [];
  const inArea = (x, y) => x >= 1 && y >= 1 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inArea(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, put = px) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of under) if (inArea(x, y) && !out[y * S + x]) out[y * S + x] = c;
    for (const [x, y, c] of post) if (inArea(x, y)) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 24;
  const open = t < 4 ? 0 : t < 12 ? (t - 4) / 8 : t < 18 ? 1 : (24 - t) / 6;
  // 白木の丸棒
  line(4, 19, 14, 6, "#e8b468");
  line(5, 19, 15, 6, "#b87838");
  line(4, 18, 13, 6, "#ffd898");
  // 握りと先端金具
  line(4, 19, 7, 15, "#3c7858");
  line(5, 19, 8, 15, "#26503c");
  px(4, 18, "#68a878");
  rect(4, 20, 2, 1, "#a8b4c8");
  rect(14, 4, 3, 3, "#a8b4c8");
  px(15, 3, "#d8e4f0");
  px(14, 4, "#e8f0ff");
  px(16, 6, "#687088");
  // 赤い可動フック
  const mx = 19 + open, my = 7 - open * 2;
  const ex = 19 + open, ey = 12 - open;
  const tx = 16 + open * 3, ty = 15 - open;
  line(14, 8, mx, my + 1, "#e83830");
  line(mx, my + 1, ex, ey, "#e83830");
  line(ex, ey, tx, ty, "#b82028");
  line(14, 9, mx - 1, my + 2, "#a81828");
  line(mx - 1, my + 2, ex - 1, ey, "#e83830");
  px(mx - 1, my + 1, "#ff8870");
  px(tx, ty, "#d8e4f0");
  rect(13, 7, 2, 2, "#ffc840");
  px(13, 7, "#fff0a0");
  if (t >= 0 && t < 4) {
    dot(13, 15, "#ff9820"); dot(12, 16, "#ffd040");
    dot(15, 18, "#ff9820"); dot(15, 19, "#ffd040");
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    under = [];
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return forestry_cant_hook_8bit;
},
function(){
const mon_music_box_cat_doll_8bit = (() => {
  // 白磁のからくり猫　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], under = [], post = [];
  const inArea = (x, y) => x >= 1 && y >= 1 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inArea(x, y)) g[y * S + x] = c;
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

  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#2c1c38";
      }
    }
    for (const [x, y, c] of under) if (inArea(x, y) && !out[y * S + x]) out[y * S + x] = c;
    for (const [x, y, c] of post) if (inArea(x, y)) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const beat = Math.floor(f / 6) % 4;
  const hop = beat % 2;
  // 背中の金ねじ（回転）
  const turn = Math.floor(f / 3) % 4;
  rect(14, 13, 4, 2, "#c88a20");
  const wing = [3, 2, 1, 2][turn];
  rect(17, 13 - wing, 3, wing * 2 + 2, "#ffcc38");
  if (wing > 1) rect(18, 13 - wing + 1, 1, wing * 2, "#a86818");
  px(17, 13 - wing, "#fff2a0");
  // 胴体としっぽ
  rect(6, 13, 9, 6, "#ffffff");
  rect(13, 13, 2, 6, "#ccd4ec");
  rect(4, 16, 2, 3, "#e4e8fa");
  px(4, 15 + hop, "#ffffff");
  // 頭と耳
  art(4, 3, [
    ".W.......W.",
    ".WP.....PW.",
    ".WPWWWWWPWs",
    "WWWWWWWWWWs",
    "WWEWWWWWEWs",
    "WWEWWPWWEWs",
    "WRWWWWWWWRs",
    ".WWWWWWWWs."
  ], { W: "#ffffff", s: "#ccd4ec", P: "#ff88a8", E: "#2850a8", R: "#ffb0c0" });
  // 赤いリボンと鈴
  art(6, 11, ["RRr.Y.rRR", "RRRRYRRRR", "r.......r"], { R: "#e82c40", r: "#a81830", Y: "#ffd840" });
  // 交互に上がる前足
  const l = beat === 1 ? 2 : 0, r = beat === 3 ? 2 : 0;
  rect(7, 18 - l, 2, 2, "#ffffff");
  rect(12, 18 - r, 2, 2, "#ffffff");
  px(7, 19 - l, "#ffc0d0");
  px(13, 19 - r, "#ffc0d0");
  px(9, 16, "#ccd4ec"); px(11, 16, "#ccd4ec"); rect(9, 18, 3, 1, "#ccd4ec");
  rect(5, 20, 11, 1, "#d83848");
  const ny = 5 - Math.floor(f / 12) % 3;
  dot(19, ny, "#e8489c"); dot(19, ny + 1, "#e8489c"); dot(19, ny + 2, "#e8489c");
  dot(18, ny + 2, "#e8489c"); dot(20, ny, "#ff90c8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    under = [];
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mon_music_box_cat_doll_8bit;
}
]);
