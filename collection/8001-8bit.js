window.pixelBatch("8001-8bit",[
function(){
const hip_ball_socket_joint_8bit = (() => {
  // 滑らかに回る股関節の球関節　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const W = "#ffffff", L = "#ece2cc", M = "#bca68c", P = "#dcc59c", Q = "#f4e4c0";
    const sw = wave(f, 48) * 2.4;
    // 骨盤の腸骨翼
    art(3, 2, [
      "..QQQQ.......",
      ".QQQQQQQ.....",
      "QQPPPPPQQQ...",
      "QPMMPPPPPPQ..",
      "QPMMMPPPPPPQ.",
      "QPPMPPPPPPPP.",
      ".PPPPPPPPPP..",
      "..PPPPPPP....",
      "...PPPPP.....",
      "...MPPPP.....",
      "....MPPPPPP..",
      ".....MMPPP..."
    ], { Q, P, M });
    // 深い受け皿
    oval(11.5, 10, 4.4, 4.4, "#5a3a52");
    // 大腿骨
    layer(() => {
      for (let j = 0; j <= 6; j++) {
        const x = 16 + sw * j / 7;
        px(x - 1, 13 + j, W); px(x, 13 + j, L); px(x + 1, 13 + j, M);
      }
      oval(16.3, 12.3, 1.8, 1.8, L); px(16, 11, W);
      line(13, 11, 15, 12, W); line(13, 12, 15, 13, L);
      oval(15.8 + sw, 19, 2.6, 1.4, L);
      px(14 + sw, 19, W); px(16 + sw, 20, K);
    });
    // 丸い骨頭
    layer(() => { oval(11.5, 10.5, 2.8, 2.8, L); oval(11, 10, 2, 2, W); });
    px(13, 12, M); px(12, 13, M);
    // 上を覆う臼蓋のふち
    layer(() => { line(7, 8, 9, 6, Q); line(10, 5, 13, 5, Q); line(14, 6, 15, 7, P); });
    if (f % 24 < 6) dot(10, 9, "#8fe4ff");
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
return hip_ball_socket_joint_8bit;
},
function(){
const hospital_iv_warmer_8bit = (() => {
  // 点滴液を温める青い輸液加温器　12fps・48コマ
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
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const W = "#f7fbff", L = "#cdd8ee", M = "#94a3c8", B = "#2f62c4";
    // 本体と左の取っ手
    rect(3, 8, 2, 8, M);
    rect(5, 5, 14, 15, W);
    rect(5, 18, 14, 2, L);
    px(5, 5, ""); px(18, 5, ""); px(5, 19, ""); px(18, 19, "");
    // 青い加温溝
    layer(() => { rect(12, 6, 6, 13, B); });
    // 液晶窓
    layer(() => { rect(6, 7, 4, 4, "#63d6f2"); });
    px(6, 7, "#d8fbff"); px(7, 7, "#d8fbff");
    const temp = 1 + (Math.floor(f / 8) % 3);
    rect(7, 9, temp, 1, "#14618c");
    // 表示灯の脈動
    const p = wave(f, 24);
    rect(6, 14, 2, 2, p > 0.4 ? "#ffd05a" : p > -0.4 ? "#f28a2c" : "#a9481f");
    if (p > 0.4) px(6, 14, "#fff6c8");
    rect(9, 14, 2, 2, "#4fd08a");
    rect(6, 17, 2, 1, M); rect(9, 17, 2, 1, M);
    // 点滴チューブと流れる液
    const tube = [[14,2],[14,3],[14,4],[14,5],[14,6],[15,7],[16,8],[16,9],[15,10],[14,11],[13,12],[13,13],[14,14],[15,15],[16,16],[15,17],[14,18],[14,19],[14,20]];
    tube.forEach(([x, y], i) => {
      const flow = (i - Math.floor(f / 2) + 48) % 6 < 2;
      const c = i < 7 ? (flow ? "#e8fbff" : "#8fd8ff") : i < 12 ? (flow ? "#fff6c0" : "#c6ecb0") : (flow ? "#ffe0a0" : "#ff9a62");
      px(x, y, c);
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
return hospital_iv_warmer_8bit;
},
function(){
const tosenkyo_fan_target_8bit = (() => {
  // 扇を投げて的を落とす投扇興　12fps・48コマ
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
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f % 48;
    // 桐箱の枕
    rect(14, 13, 7, 8, "#e8c78c");
    rect(14, 13, 7, 1, "#fff0c4");
    rect(19, 14, 2, 7, "#bd8d55");
    rect(14, 17, 7, 1, "#8a3fb0");
    rect(16, 16, 2, 3, "#b566d8");
    px(16, 19, "#8a3fb0"); px(18, 19, "#8a3fb0");
    // 蝶の的　扇が近づくと震える
    const near = t >= 20 && t < 34;
    const j = near ? (Math.floor(t / 2) % 2 ? 1 : -1) : 0;
    layer(() => {
      art(14 + Math.min(0, j), 7, [
        "RR...RR",
        "RYR.RYR",
        "RRYKYRR",
        ".RRKRR.",
        "..YKY..",
        ".Y...Y."
      ], { R: "#e23a4e", Y: "#ffd23f", K: "#5a2436" });
    });
    // 舞う扇
    const u = t < 28 ? t / 28 : 1 - (t - 28) / 20;
    const fx = 2 + u * 1.4, fy = 12 - u * 6 - Math.sin(u * Math.PI) * 3;
    const tilt = u > 0.25 && u < 0.75;
    layer(() => {
      art(Math.round(fx), Math.round(fy), tilt ? [
        "....RRRR.",
        ".RRRGRRRR",
        "RRGRRGRRG",
        "RRRGRGRG.",
        ".RRRGGG..",
        "...RGG...",
        "...G....."
      ] : [
        "..RRRRR..",
        "RRGRRRGRR",
        "RRRGRGRRR",
        "GRRRGRRRG",
        ".GRRGRRG.",
        "...GGG...",
        "....G...."
      ], { R: "#e22c40", G: "#ffc62e" });
    });
    if (t > 6 && t < 26) { dot(fx - 1, fy + 7, "#e8a12a"); dot(fx, fy + 9, "#e8a12a"); }
    if (near && t % 4 < 2) { dot(13, 6, "#ffb000"); dot(21, 6, "#ffb000"); }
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
return tosenkyo_fan_target_8bit;
},
function(){
const electric_empanada_press_8bit = (() => {
  // 半月パイを三つ焼く電気餃子パイ器　12fps・48コマ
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
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const C = "#fff0c8", L = "#e4c68c", D = "#a98258";
    // 開いた上ぶた
    rect(5, 2, 14, 8, C);
    px(5, 2, ""); px(18, 2, "");
    rect(6, 3, 12, 6, "#4a4058");
    for (let i = 0; i < 3; i++) { rect(7 + i * 4, 5, 2, 1, "#8a809c"); rect(7 + i * 4, 6, 2, 1, "#332b42"); }
    rect(10, 9, 4, 1, D);
    // 本体
    rect(3, 11, 18, 4, "#6a5a68");
    rect(3, 15, 18, 5, C);
    rect(3, 18, 18, 2, L);
    px(3, 19, ""); px(20, 19, "");
    px(5, 20, D); px(6, 20, D); px(17, 20, D); px(18, 20, D);
    // 三つの半月パイ
    for (let i = 0; i < 3; i++) {
      const x = 4 + i * 5;
      layer(() => {
        art(x, 11, [
          ".YY..",
          "YHYY.",
          "YYYYO",
          "OoOoO"
        ], { Y: "#ffb52e", H: "#ffe58a", O: "#d97b1c", o: "#ffc85a" });
      });
    }
    // 加熱灯
    const on = f % 16 < 10;
    rect(10, 16, 4, 2, on ? "#ff3b30" : "#a82a32");
    if (on) px(10, 16, "#ffc0a8");
    rect(17, 16, 2, 2, D);
    // 湯気
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 2; k++) {
        const p = (f + i * 8 + k * 12) % 24;
        const y = 10 - Math.floor(p / 3);
        const x = 6 + i * 5 + Math.round(Math.sin(p / 3 + i));
        dot(x, y, "#ffffff");
        if (p < 14) dot(x, y + 1, "#c9c0da");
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
return electric_empanada_press_8bit;
},
function(){
const photo_corner_album_sheet_8bit = (() => {
  // 四隅ポケットで写真を留める台紙　12fps・48コマ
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
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 生成りの台紙
    rect(4, 3, 16, 18, "#fbeac2");
    rect(4, 3, 2, 18, "#e2c68e");
    for (let y = 5; y < 20; y += 4) px(4, y, "#8a6a4a");
    // ページ端のゆれ
    const lift = Math.round(1.5 + wave(f, 48) * 1.4);
    for (let i = 0; i <= lift; i++) for (let k = 0; k <= lift - i; k++) px(19 - k, 20 - i, "");
    for (let i = 0; i <= lift; i++) px(19 - lift + i, 20 - i, "#c49a62");
    // 風景写真
    layer(() => {
      rect(7, 6, 11, 11, "#ffffff");
      rect(8, 7, 9, 9, "#72c8f8");
      rect(14, 8, 2, 2, "#ffd83a");
      art(8, 9, [
        "..W......",
        ".WWW..G..",
        ".MMMMGGG.",
        "MMMMGGGGG",
        "EEEEEEEEE",
        "BBBBBBBBB",
        "BbBBBbBBB"
      ], { W: "#ffffff", M: "#6a72b8", G: "#46a552", E: "#2f7a46", B: "#2a86d8", b: "#a8e4ff" });
    });
    // 四隅の三角コーナー
    const hot = Math.floor(f / 12);
    const corners = [[6, 5, 1, 1], [18, 5, -1, 1], [18, 17, -1, -1], [6, 17, 1, -1]];
    corners.forEach(([x, y, dx, dy], n) => {
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4 - i; k++) px(x + i * dx, y + k * dy, "#3a2d55");
      px(x + dx, y + dy, hot === n ? "#ffffff" : "#6e5c94");
      if (hot === n && f % 12 > 2 && f % 12 < 9) {
        dot(x, y + dy, "#fff27a"); dot(x + dx * 2, y + dy, "#fff27a");
        dot(x + dx, y, "#fff27a"); dot(x + dx, y + dy * 2, "#fff27a");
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
return photo_corner_album_sheet_8bit;
},
function(){
const butcher_block_island_8bit = (() => {
  // 厚い木口寄木天板のキッチン作業台　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const A = "#f2bd68", B = "#b8702c", E = "#8a4a22", F = "#c98238";
    // 脚と下段の格子棚
    rect(4, 11, 2, 10, F); rect(17, 11, 2, 10, F);
    rect(4, 11, 1, 10, A); rect(18, 11, 1, 10, E);
    rect(6, 16, 11, 3, E);
    for (let x = 6; x < 17; x++) px(x, 17, x % 2 ? A : "#4d2a1e");
    rect(6, 16, 11, 1, F);
    // 引き出し
    rect(6, 11, 11, 3, F);
    rect(8, 12, 7, 1, E);
    px(11, 12, "#ffe36a"); px(12, 12, "#ffe36a");
    // 市松の木口天板
    layer(() => {
      for (let y = 4; y < 8; y++) {
        for (let x = 3; x < 20; x++) px(x, y, (Math.floor((x - 3) / 2) + Math.floor((y - 4) / 2)) % 2 ? B : A);
      }
      for (let x = 3; x < 20; x++) {
        px(x, 8, Math.floor((x - 3) / 2) % 2 ? E : F);
        px(x, 9, Math.floor((x - 3) / 2) % 2 ? E : F);
      }
    });
    // 艶
    const s = f % 48;
    for (let y = 4; y < 8; y++) {
      const x = s - y + 4;
      if (x >= 3 && x < 20) px(x, y, "#fff2bc");
    }
    // 真鍮フックの揺れ
    const h = Math.round(wave(f, 24));
    px(20, 10, "#c8881c");
    line(20, 11, 20 + Math.max(0, h), 13, "#ffd545");
    px(20 + Math.max(0, h), 14, "#ffd545");
    px(19 + Math.max(0, h), 15, "#c8881c");
    if (h > 0) dot(21, 12, "#fff8c0");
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
return butcher_block_island_8bit;
},
function(){
const drum_machine_step_grid_8bit = (() => {
  // 十六個の光る鍵が拍を刻むリズム盤　12fps・48コマ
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
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 濃灰の筐体
    rect(3, 2, 17, 19, "#565268");
    rect(3, 2, 17, 1, "#8c88a4");
    rect(3, 20, 17, 1, "#3c384c");
    px(3, 2, ""); px(19, 2, ""); px(3, 20, ""); px(19, 20, "");
    const step = Math.floor(f / 3);
    for (let i = 0; i < 4; i++) px(5 + i * 2, 3, Math.floor(step / 4) === i ? "#66ff9a" : "#2a3b3a");
    px(15, 3, "#ffb13a"); px(17, 3, "#57d8ff");
    const off = ["#8e2c48", "#8c5a1c", "#1f7052", "#2c4a96"];
    const on = ["#ff5f7a", "#ffc93a", "#4cf09a", "#54b4ff"];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const n = r * 4 + c, x = 4 + c * 4, y = 5 + r * 4;
        rect(x - (c === 0 ? 0 : 1), y - 1, 4, 1, K);
        rect(x, y, 3, 3, n === step ? on[r] : off[r]);
        rect(x + 3 > 18 ? x : x + 3, y, x + 3 > 18 ? 0 : 1, 3, K);
        if (n === step) { rect(x, y, 2, 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
        else {
          px(x, y, on[r]);
          if ((n + 1) % 16 === step) rect(x, y + 2, 3, 1, on[r]);
        }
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
return drum_machine_step_grid_8bit;
},
function(){
const cast_iron_horse_hitch_8bit = (() => {
  // 馬頭飾りのクラシックな鋳鉄馬繋ぎ柱　12fps・48コマ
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
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const I = "#625c80", D = "#423b5e", L = "#9a96bc", H = "#e4e2fa";
    // 支柱と台座
    rect(7, 13, 3, 6, I);
    rect(7, 13, 1, 6, L); rect(9, 13, 1, 6, D);
    rect(6, 13, 5, 1, L);
    rect(6, 17, 5, 1, D);
    rect(5, 19, 7, 1, L);
    rect(4, 20, 9, 1, I);
    const g1 = 13 + (Math.floor(f / 3) % 16);
    if (g1 < 19) { px(8, g1, H); px(8, g1 - 1, L); }
    // 馬の横顔　立った耳・たてがみ・長い鼻先
    layer(() => {
      art(4, 2, [
        "......L.L....",
        ".....LILI....",
        "...DDIIIIL...",
        "..DDIIIIIIL..",
        ".DDIIIHKIIL..",
        ".DIIIIIIIIIL.",
        "DDIIIIIIIIIIL",
        ".DIIIII.DIIII",
        "DDIIII...DKID",
        ".DIIII....DD.",
        "..IIIII......"
      ], { L, I, D, H, K });
    });
    // 口元の鉄輪
    const sw = Math.round(wave(f, 24) * 1.3);
    layer(() => {
      art(14 + sw, 12, [
        ".LLLL.",
        "LH..II",
        "L....I",
        "L....D",
        "II..DD",
        ".IDDD."
      ], { L, H, I, D });
    });
    px(16, 11, L);
    if (f % 24 >= 8 && f % 24 < 13) { dot(19, 11, "#ffcc33"); dot(20, 10, "#ffcc33"); }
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
return cast_iron_horse_hitch_8bit;
},
function(){
const calcite_double_refraction_8bit = (() => {
  // 線を二重に映す透明方解石の複屈折　12fps・48コマ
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
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ink = "#140c28";
    // 紙と一本の太い線
    rect(3, 9, 18, 12, "#fff3d0");
    rect(3, 19, 18, 2, "#e4cc9c");
    rect(3, 14, 18, 1, ink);
    const gl = 2.2 + wave(f, 48) * 1.1, gr = 2.2 + wave(f, 48, -1.2) * 1.1;
    // 菱面体の方解石
    layer(() => {
      for (let y = 4; y < 8; y++) rect(9 - (y - 4), y, 9, 1, "#e8fbff");
      rect(6, 8, 9, 11, "#bfeefa");
      for (let x = 15; x < 18; x++) rect(x, 8 - (x - 14), 1, 11, "#64a8da");
    });
    rect(6, 8, 9, 1, "#ffffff");
    rect(6, 8, 1, 11, "#ffffff");
    rect(14, 9, 1, 10, "#8cd0ea");
    rect(7, 18, 8, 1, "#8cd0ea");
    // 結晶の中では線が二重になる
    for (let x = 7; x < 15; x++) {
      const gap = gl + (gr - gl) * (x - 7) / 7;
      px(x, 14 - Math.round(gap), ink);
      px(x, 14 + Math.round(gap), "#34407a");
    }
    for (let x = 15; x < 18; x++) { px(x, 14 - (x - 14) - Math.round(gr), "#1c3464"); px(x, 14 - (x - 14) + Math.round(gr), "#1c3464"); }
    // 劈開面の光
    const s = f % 24;
    if (s < 9) { px(7 + s, 6, "#ffffff"); px(6 + s, 7, "#ffffff"); }
    px(7, 9, "#ffffff"); px(8, 9, "#ffffff"); px(7, 10, "#ffffff");
    if (f % 24 > 14) { dot(19, 3, "#28a8f0"); dot(18, 3, "#28a8f0"); dot(20, 3, "#28a8f0"); dot(19, 2, "#28a8f0"); dot(19, 4, "#28a8f0"); }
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
return calcite_double_refraction_8bit;
},
function(){
const glacial_kettle_pond_8bit = (() => {
  // 氷河が残した丸い窪地の氷河湖床　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 土台
    oval(11.5, 15, 9.2, 5.6, "#7a4a32");
    rect(3, 12, 18, 4, "#7a4a32");
    px(6, 18, "#a86c44"); px(11, 19, "#a86c44"); px(16, 17, "#a86c44"); px(17, 18, "#512f2a");
    // 苔の地面
    layer(() => { oval(11.5, 12.5, 9.2, 6, "#58a83c"); });
    oval(11.5, 11.5, 8, 4.6, "#86cc48");
    // 澄んだ湧き水
    layer(() => { oval(11.5, 13, 6.4, 3.8, "#1f8fa0"); });
    oval(11.5, 13.4, 5.4, 3, "#35c4c8");
    const t = f % 24;
    for (let k = 0; k < 2; k++) {
      const r = 0.15 + ((t + k * 12) % 24) / 24 * 0.85;
      for (let a = 0; a < 40; a++) {
        const ang = a / 40 * Math.PI * 2;
        px(11.5 + Math.cos(ang) * 5.6 * r, 13.2 + Math.sin(ang) * 3 * r, r < 0.6 ? "#e4ffff" : "#8ee8e8");
      }
    }
    // 縁の小石
    [[4, 13], [6, 16], [17, 16], [18, 11], [12, 8]].forEach(([x, y]) => {
      layer(() => { rect(x, y, 2, 2, "#a7abc0"); px(x, y, "#e4e8f4"); });
    });
    // 針葉樹
    [[6, 3], [16, 2]].forEach(([x, y]) => {
      layer(() => {
        art(x - 2, y, ["..G..", ".GGg.", "..Gg.", ".GGgg", "GGGgg", "..T.."], { G: "#2f8a4e", g: "#1d5c42", T: "#8a5030" });
      });
    });
    if (f % 16 < 6) { dot(9, 12, "#ffffff"); dot(10, 12, "#ffffff"); }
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
return glacial_kettle_pond_8bit;
}
]);
