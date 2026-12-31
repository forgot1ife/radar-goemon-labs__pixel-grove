window.pixelBatch("8351-8bit",[
function(){
const desert_nebka_shrub_mound_8bit = (() => {
  // 砂漠の低木根元に砂が積もる小砂丘　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sway = Math.round(wave(f, 2) * 0.6);
    // 低木
    line(9, 14, 7, 9, "#7a4a2a");
    line(9, 14, 12, 8, "#7a4a2a");
    oval(6.5 + sway, 9, 2.5, 2.4, "#2f8f46");
    oval(12 + sway, 7, 3, 2.8, "#2f8f46");
    oval(9 + sway, 11, 3.6, 2.6, "#237038");
    for (const [x, y] of [[5, 8], [6, 8], [11, 5], [12, 5], [11, 6], [8, 10], [14, 7]]) px(x + sway, y, "#8fdc5a");
    for (const [x, y] of [[7, 10], [13, 9], [10, 12], [11, 11]]) px(x + sway, y, "#4fb850");
    // 風下へ尾を引く砂丘
    const top = { 3: 17, 4: 16, 5: 15, 6: 15, 7: 14, 8: 13, 9: 13, 10: 12, 11: 12, 12: 12, 13: 13, 14: 13, 15: 14, 16: 15, 17: 15, 18: 16, 19: 17, 20: 19 };
    for (const key in top) {
      const x = Number(key), y0 = top[key];
      for (let y = y0; y <= 20; y++) px(x, y, y === y0 ? "#ffe9a0" : y - y0 > 3 || y === 20 ? "#c8842c" : "#f2bc48");
    }
    line(11, 14, 17, 19, "#d9992f");
    line(5, 19, 9, 18, "#ffd970");
    // 稜線を越えて流れる砂粒
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 6) % 24;
      const x = 12 + Math.floor(p * 0.36);
      const y = top[Math.min(x, 20)] - 1 - (p % 12 < 5 ? 1 : 0);
      dot(x, y, i % 2 ? "#e8a838" : "#ffd257");
    }
    const q = (f % 24) / 24;
    dot(15 + q * 4, 9 + Math.round(wave(f, 2)), "#d9a24a");
    dot(16 + q * 4, 9 + Math.round(wave(f, 2)), "#d9a24a");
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
return desert_nebka_shrub_mound_8bit;
},
function(){
const bg_carp_streamer_valley_8bit = (() => {
  // 渓谷の上空に泳ぐ鯉のぼり　12fps・48コマ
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
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(3, 3, 18, 18, "#b8ecff");
    rect(3, 3, 18, 5, "#8ad4fa");
    // 左右の新緑の山
    for (let x = 3; x <= 20; x++) {
      const l = 15 + Math.floor(Math.abs(x - 5) * 0.7);
      const r = 14 + Math.floor(Math.abs(x - 19) * 0.7);
      const top = Math.min(l, r);
      for (let y = top; y <= 20; y++) px(x, y, y === top ? "#8ee05a" : r < l ? "#2f9a4a" : "#48b84e");
    }
    // 清流
    for (let y = 18; y <= 20; y++) {
      const w = (y - 17) * 2;
      rect(12 - w, y, w * 2, 1, "#1f7ad8");
      px(12 - w + ((f / 3 + y * 3) % (w * 2) | 0), y, "#e4faff");
    }
    // 鯉のぼりの列（暗色の縁取りで空から浮かせる）
    const fish = (x, y, body, belly, ph) => {
      const map = [".bbbbb..b", "bwwbsbbbb", "bwkbsbsb.", ".yyyyy..b"];
      const cells = [];
      for (let i = 0; i < 9; i++) {
        const dy = Math.round(wave(f, 3, ph - i * 0.75) * Math.min(1, i / 4));
        for (let j = 0; j < 4; j++) {
          const c = { b: body, y: belly, w: "#ffffff", k: "#251728", s: belly }[map[j][i]];
          if (c) cells.push([x + i, y + j + dy, c]);
        }
      }
      for (const [cx, cy] of cells) { px(cx - 1, cy, K); px(cx + 1, cy, K); px(cx, cy - 1, K); px(cx, cy + 1, K); }
      for (const [cx, cy, c] of cells) px(cx, cy, c);
    };
    line(3, 3, 3, 20, "#7a4a30");
    px(3, 3, "#ffd23a");
    fish(5, 4, "#5a4a8c", "#c4b4ec", 0);
    fish(11, 9, "#f0343c", "#ffc8b0", 2);
    fish(5, 14, "#1c64e8", "#b4d8ff", 4);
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
return bg_carp_streamer_valley_8bit;
},
function(){
const fanorona_diagonal_board_8bit = (() => {
  // 斜め線が交差するファノロナ盤　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(3, 3, 17, 17, "#f4c474");
    rect(3, 20, 17, 1, "#a5642c");
    const L = "#b06c30";
    for (const v of [5, 11, 17]) {
      line(5, v, 17, v, L);
      line(v, 5, v, 17, L);
    }
    line(5, 5, 17, 17, L);
    line(17, 5, 5, 17, L);
    const stone = (x, y, white) => {
      const rim = white ? "#7a5440" : "#140e22";
      rect(x - 1, y - 2, 3, 5, rim);
      rect(x - 2, y - 1, 5, 3, rim);
      rect(x - 1, y - 1, 3, 3, white ? "#fffaf0" : "#40346a");
      px(x - 1, y - 1, white ? "#ffffff" : "#b4a4e8");
      px(x + 1, y + 1, white ? "#d0bca8" : "#241a40");
    };
    stone(5, 5, false);
    stone(11, 5, false);
    stone(5, 11, false);
    stone(17, 11, true);
    stone(11, 17, true);
    stone(17, 17, true);
    // 白石が斜めに滑り、先の黒石を払う
    const t = f < 8 ? 0 : f < 20 ? (f - 8) / 12 : f < 36 ? 1 : 1 - (f - 36) / 12;
    const k = f < 18 ? 0 : f < 28 ? (f - 18) / 10 : f < 38 ? 1 : f < 46 ? 1 - (f - 38) / 8 : 0;
    if (k < 1) stone(17 + Math.round(k), 5 - Math.round(k), false);
    else { dot(17, 5, "#ffffff"); dot(16, 4, "#ffffff"); dot(18, 4, "#ffffff"); dot(16, 6, "#ffffff"); dot(18, 6, "#ffffff"); }
    stone(5 + Math.round(t * 6), 17 - Math.round(t * 6), true);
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
return fanorona_diagonal_board_8bit;
},
function(){
const beeswax_fabric_food_wrap_8bit = (() => {
  // 蜜蝋を染み込ませた花柄の布ラップ　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = Math.round(wave(f, 2));
    const b = Math.round(wave(f, 2, 2.1));
    rect(4, 5, 16, 15, "#ffd32e");
    rect(7, 4, 10, 1, "#ffe45a");
    rect(7, 20, 10, 1, "#e8a414");
    rect(3, 8, 1, 9, "#ffe45a");
    rect(20, 8, 1, 9, "#e8a414");
    // ふわりと波打つ四隅
    rect(4, 4 + a, 3, 2, "#ffe45a"); rect(3, 5 + a, 2, 2, "#ffe45a");
    rect(17, 4 - b, 3, 2, "#ffd32e"); rect(19, 5 - b, 2, 2, "#ffd32e");
    rect(3, 17 + b, 2, 2, "#f5bc1e"); rect(4, 18 + b, 3, 2, "#f5bc1e");
    // 右下の折り返し
    for (let i = 0; i < 6; i++) rect(20 - i, 15 + i, i, 1, "#fff6cc");
    line(14, 20, 20, 14, "#b87808");
    const bee = (x, y) => art(x, y, [
      "..ww...",
      ".kwwkk.",
      "kokokwk",
      "kokokkk",
      ".kkkkk."
    ], { w: "#ffffff", k: "#3a2030", o: "#ff9a10" });
    bee(5, 6);
    bee(10, 13);
    for (const [x, y] of [[16, 8], [7, 17], [17, 13]]) {
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      px(x - 1, y - 1, "#ffd32e"); px(x + 1, y - 1, "#ffd32e");
      px(x - 1, y + 1, "#ffd32e"); px(x + 1, y + 1, "#ffd32e");
      px(x, y, "#f06a18");
    }
    // 蜜蝋の艶
    for (let j = 4; j <= 20; j++) {
      const x = (f % 48) - j + 3;
      for (let i = 0; i < 2; i++) if (x + i >= 4 && x + i <= 19 && g[j * S + x + i] === "#ffd32e") px(x + i, j, "#fff6a8");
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
return beeswax_fabric_food_wrap_8bit;
},
function(){
const fx_snowflake_lace_bloom_8bit = (() => {
  // 繊細な雪のレース紋が広がる氷華　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c3a8c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = (f + 28) % 48;
    const r = t < 24 ? 4.5 + t / 4 : t < 40 ? 11 : 11 - (t - 39) * 0.75;
    const quad = [
      "........W",
      "......W.W",
      ".W.....WW",
      ".W......W",
      "WWWW..W.W",
      "..WWW..WW",
      ".W..WWW.W",
      ".....WWWW",
      "......WWW"
    ];
    quad.forEach((row, j) => {
      for (let i = 0; i < 9; i++) {
        if (row[i] !== "W") continue;
        const d = Math.hypot(8.5 - i, 8.5 - j);
        if (d > r) continue;
        const c = d < 2 ? "#ffffff" : d < 4.5 ? "#8ad4ff" : d < 7.5 ? "#c4ecff" : "#ffffff";
        px(3 + i, 3 + j, c); px(20 - i, 3 + j, c); px(3 + i, 20 - j, c); px(20 - i, 20 - j, c);
      }
    });
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48;
      const sx = i % 2 ? 1 : -1, sy = i < 2 ? 1 : -1;
      dot(11.5 + sx * (6 + p * 2.5), 11.5 + sy * (6.5 + p * 2), p < 0.5 ? "#8fd8ff" : "#5aa8f0");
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
return fx_snowflake_lace_bloom_8bit;
},
function(){
const cat_tapetum_night_eye_8bit = (() => {
  // 暗闇で翠に光る猫の夜光瞳　12fps・48コマ
  const S = 24, N = 48;
  const K = "#0e0a18";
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
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const F = "#3b2d55";
    const ear = f >= 30 && f < 36 ? 1 : 0;
    art(3, 3, [
      ".F...............",
      ".FF..............",
      "FpFF............."
    ].map((r) => (ear ? "." + r : r)), { F, p: "#b85a8a" });
    art(3, 3, [
      "................F.",
      "...............FF.",
      "..............FFpF"
    ], { F, p: "#b85a8a" });
    for (let i = 0; i < 4; i++) {
      rect(3, 4 + i, 2 + i, 1, F);
      rect(19 - i, 4 + i, 2 + i, 1, F);
    }
    px(4, 5, "#d0709a"); px(4, 6, "#d0709a"); px(5, 6, "#d0709a");
    px(19, 5, "#d0709a"); px(19, 6, "#d0709a"); px(18, 6, "#d0709a");
    rect(3, 8, 18, 9, F);
    rect(4, 17, 16, 2, F);
    rect(6, 19, 12, 1, F);
    rect(8, 7, 8, 1, F);
    rect(6, 8, 12, 1, "#544274");
    const open = (wave(f, 1, 1.2) + 1) / 2;
    const w = open > 0.72 ? 3 : open > 0.35 ? 2 : 1;
    const iris = open > 0.6 ? "#f0ff7a" : open > 0.25 ? "#d4f852" : "#b4ec40";
    const gl = f % 24 < 12 ? 0 : 1;
    for (const ex of [4, 13]) {
      art(ex, 10, [
        "..gggg.",
        ".gYYYGg",
        "gYYYYGG",
        ".gGGGg.",
        "..ggg.."
      ], { g: "#1fae72", G: "#4be07a", Y: iris });
      rect(ex + 3 - (w > 2 ? 1 : 0), 11, w, 3, "#10081c");
      px(ex + 3, 10, "#10081c");
      px(ex + 3, 14, "#10081c");
      px(ex + 1 + gl, 11, "#ffffff");
    }
    rect(11, 16, 2, 1, "#ff8fb0");
    px(10, 18, "#8a74b0"); px(11, 17, "#8a74b0"); px(12, 17, "#8a74b0"); px(13, 18, "#8a74b0");
    const wh = Math.round(wave(f, 2));
    for (const [x, y] of [[2, 15], [3, 16], [4, 16], [3, 18], [4, 18]]) {
      const dy = x < 3 ? wh : 0;
      dot(x, y + dy, "#c8bce8"); dot(23 - x, y + dy, "#c8bce8");
    }
    if (open > 0.85) { dot(2, 10, "#b8ff8a"); dot(21, 10, "#b8ff8a"); }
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
return cat_tapetum_night_eye_8bit;
},
function(){
const web_rate_limit_hourglass_8bit = (() => {
  // 通信流量を調整する砂時計UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#101c4a";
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    oval(11.5, 9.5, 8.2, 8.2, "#2f7cf0");
    oval(11.5, 9.5, 6.4, 6.4, "#eef8ff");
    line(5, 6, 8, 3, "#9cd4ff");
    rect(7, 4, 10, 1, "#f0b030");
    rect(7, 15, 10, 1, "#f0b030");
    const G = "#8ab8e8";
    for (let i = 0; i < 5; i++) {
      const w = [8, 8, 6, 4, 2][i];
      rect(12 - w / 2, 5 + i, w, 1, "#c4e2fa");
      rect(12 - w / 2, 14 - i, w, 1, "#c4e2fa");
      px(12 - w / 2, 5 + i, G); px(11 + w / 2, 5 + i, G);
      px(12 - w / 2, 14 - i, G); px(11 + w / 2, 14 - i, G);
    }
    const lv = Math.floor(f / 16);
    rect(9, 7 + (lv > 1 ? 1 : 0), 6, lv > 1 ? 1 : 2, "#1e90ff");
    rect(10, 9, 4, 1, "#1e90ff");
    rect(8, 14, 8, 1, "#1e90ff");
    rect(10 - (lv > 0 ? 1 : 0), 13, 4 + (lv > 0 ? 2 : 0), 1, "#38a8ff");
    if (lv > 1) rect(11, 12, 2, 1, "#38a8ff");
    const d = f % 12;
    if (d < 8) px(11 + (f % 24 < 12 ? 0 : 1), 10 + Math.floor(d / 2), "#00c8ff");
    // 下の横ゲージ
    rect(3, 19, 18, 2, "#2a3872");
    const n = 1 + Math.floor((f % 48) / 12) + 2;
    for (let i = 0; i < n; i++) {
      rect(4 + i * 3, 19, 2, 2, "#22d8f0");
      px(4 + i * 3, 19, "#c8ffff");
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
return web_rate_limit_hourglass_8bit;
},
function(){
const animal_emerald_tree_boa_8bit = (() => {
  // 翠に白い稲妻模様の樹上蛇　12fps・48コマ
  const S = 24, N = 48;
  const K = "#0c2618";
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
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const up = f % 48 >= 6 && f % 48 < 30 ? 1 : 0;
    const pal = { G: "#16ac52", H: "#64ee8a", D: "#0a8a40", W: "#ffffff", k: "#0c2618" };
    // 枝
    rect(3, 14, 18, 2, "#c07c40");
    rect(3, 16, 18, 1, "#7a4622");
    px(20, 13, "#5ccc48"); px(20, 12, "#8ee860"); px(19, 13, "#8ee860");
    // S字に重なって枝へ巻く胴
    art(3, 8, [
      "....HHHH..........",
      "..HHGWGG..........",
      ".HGGDDDD..........",
      ".GWGkkkkkk........",
      ".GGGHHHHHHHHHH....",
      "..DGGWGGWGGWGGH...",
      "....kkkkkkkkGGGH..",
      "....HHHHHHHHHGWG..",
      "..HHGWGGWGGWGGGD..",
      ".HGGGDDDDDDDDDD...",
      ".GWGkkk...........",
      ".DGGH.............",
      "..DGWG............"
    ], pal);
    // 持ち上げた頭
    art(9, 3 - up, [
      ".HHHH.....",
      "HGGYKHH...",
      "GWGGGGGGH.",
      "GGDyyyyyy."
    ], { ...pal, y: "#eef27a", Y: "#ffe23a", K: "#10081c" });
    rect(8, 7 - up, 3, 1 + up, "#16ac52");
    px(9, 7, "#ffffff");
    if (f % 24 >= 8 && f % 24 < 18) {
      dot(19, 6 - up, "#ff3050");
      dot(20, 6 - up, "#ff3050");
      if (f % 4 < 2) { dot(21, 5 - up, "#ff3050"); dot(21, 7 - up, "#ff3050"); }
      else dot(21, 6 - up, "#ff3050");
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
return animal_emerald_tree_boa_8bit;
},
function(){
const food_swedish_kanelbulle_8bit = (() => {
  // パールシュガーの北欧カルダモンパン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3a1a14";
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 紙カップ
    rect(5, 18, 14, 3, "#e8d8b8");
    for (let x = 6; x < 19; x += 2) rect(x, 18, 1, 3, "#bca888");
    // 両側からねじり寄せた生地
    const half = [3, 6, 7, 8, 9, 9, 9, 9, 7];
    half.forEach((w, j) => {
      const y = 9 + j;
      for (let x = 12 - w; x < 12 + w; x++) {
        const u = (x < 12 ? x : 23 - x) + y;
        px(x, y, u % 5 === 0 ? "#8a3a10" : u % 5 === 1 ? "#ffc458" : j > 6 ? "#c06c1c" : "#e89230");
      }
    });
    // 頂点の結び目
    oval(11.5, 10.5, 4.6, 3.4, "#8a3a10");
    oval(11.5, 10, 3.8, 2.7, "#f0a038");
    line(10, 9, 13, 9, "#ffd070");
    line(9, 11, 11, 12, "#8a3a10");
    line(11, 12, 14, 10, "#8a3a10");
    line(11, 10, 12, 10, "#8a3a10");
    const sugar = [[9, 9], [13, 11], [5, 13], [17, 12], [8, 15], [15, 15], [12, 8], [11, 14]];
    sugar.forEach(([x, y], i) => {
      px(x, y, "#ffffff");
      if (i < 6) px(x + 1, y, "#fff2d0");
      if ((f + i * 6) % 48 < 4) { dot(x, y - 1, "#ffffff"); dot(x - 1, y, "#ffffff"); }
    });
    for (let s = 0; s < 3; s++) {
      for (let k = 0; k < 4; k++) {
        if ((k - Math.floor(f / 3) + s * 2 + 48) % 6 >= 4) continue;
        dot(7 + s * 5 + Math.round(wave(f, 2, k * 1.2 + s * 2)), 6 - k, "#b49aa8");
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
return food_swedish_kanelbulle_8bit;
},
function(){
const stained_lead_knife_8bit = (() => {
  // 鉛線を切る半月刃のステンド小刀　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 半月刃（右上へ向く弧）
    const inBlade = (x, y) => (x - 12) ** 2 + (y - 11) ** 2 <= 82 && (x - 12) - (y - 11) >= 4;
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 20; x++) {
        if (!inBlade(x, y)) continue;
        const d = (x - 12) ** 2 + (y - 11) ** 2;
        px(x, y, d > 58 ? "#f4fbff" : d > 30 ? "#b4c8de" : "#8496b6");
      }
    }
    // 首金具と丸い木柄
    line(12, 10, 14, 8, "#e8b830");
    line(13, 11, 15, 9, "#b88018");
    for (let i = 0; i < 7; i++) {
      px(12 - i, 11 + i, "#e08a3c");
      px(11 - i, 11 + i, "#f7b060");
      px(12 - i, 12 + i, "#9a4c20");
    }
    px(9, 14, "#9a4c20"); px(8, 15, "#9a4c20");
    // 柄尻の金属玉
    oval(5, 18, 2.6, 2.6, "#8a98b4");
    px(4, 17, "#ffffff"); px(5, 17, "#e4ecf8"); px(4, 18, "#d0d8e8");
    // 刃の弧を走る光
    const t = (f % 48) / 24;
    if (t < 1) {
      const ang = -Math.PI * 0.68 + t * Math.PI * 0.86;
      const x = 12 + Math.cos(ang) * 8.3, y = 11 + Math.sin(ang) * 8.3;
      dot(x, y, "#ffffff");
      dot(x + 1, y, "#ffe86a"); dot(x - 1, y, "#ffe86a");
      dot(x, y + 1, "#ffe86a"); dot(x, y - 1, "#ffe86a");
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
return stained_lead_knife_8bit;
}
]);
