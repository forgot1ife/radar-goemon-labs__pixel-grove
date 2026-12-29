window.pixelBatch("7561-8bit",[
function(){
const pedestrian_underpass_arch_8bit = (() => {
  // タイル壁と丸灯が並ぶ地下歩道の入口階段　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 0.5; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 0.5; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(4, 8, 16, 11, "#f6e2b4");
    for (let y = 10; y < 19; y += 3) rect(4, y, 16, 1, "#cfae78");
    for (let y = 8; y < 19; y++) {
      const s = Math.floor((y - 8) / 3) % 2;
      px(5 + s, y, "#cfae78"); px(18 - s, y, "#cfae78");
    }
    rect(3, 6, 18, 2, "#2f6fd6");
    rect(3, 6, 18, 1, "#7db8ff");
    rect(9, 9, 6, 1, "#2a1c38");
    rect(8, 10, 8, 1, "#2a1c38");
    rect(7, 11, 10, 8, "#2a1c38");
    const lit = Math.floor(f / 6) % 8;
    for (let i = 0; i < 4; i++) {
      const y = 18 - i * 2;
      rect(7 + i, y, 10 - i * 2, 1, lit === i ? "#ffe28a" : "#b4a8c4");
      rect(7 + i, y - 1, 10 - i * 2, 1, "#5a4c70");
    }
    line(7, 16, 10, 11, "#55b4ff");
    line(16, 16, 13, 11, "#55b4ff");
    rect(3, 19, 18, 2, "#8f9bbc");
    rect(3, 19, 18, 1, "#d6deee");
    const glow = (wave(f, 48) + 1) / 2;
    rect(11, 5, 2, 1, "#646f94");
    oval(11.5, 3.6, 1.6, 1.2, "#ffc83c");
    rect(11, 3, 2, 1, glow > 0.4 ? "#fffbe0" : "#ffe070");
    if (glow > 0.55) { dot(8, 3, "#ffb820"); dot(15, 3, "#ffb820"); }
    if (glow > 0.8) { dot(7, 3, "#ffb820"); dot(16, 3, "#ffb820"); }
    for (const x of [5, 18]) {
      rect(x, 12, 1, 2, glow > 0.5 ? "#fff0a0" : "#ffc83c");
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
return pedestrian_underpass_arch_8bit;
},
function(){
const karst_limestone_pavement_8bit = (() => {
  // 深い割れ目が格子状に刻まれた石灰岩盤　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    for (let y = 8; y <= 16; y++) {
      const inset = Math.round((16 - y) * 0.35);
      rect(3 + inset, y, 18 - inset * 2, 1, y < 11 ? "#f4f3fa" : "#e2e0ee");
    }
    rect(3, 17, 18, 3, "#a29cb8");
    rect(4, 20, 16, 1, "#77708f");
    rect(3, 17, 18, 1, "#cac6da");
    const crack = "#5c5476";
    line(9, 8, 8, 11, crack); line(8, 11, 9, 14, crack); line(9, 14, 8, 16, crack);
    line(15, 8, 16, 11, crack); line(16, 11, 14, 14, crack); line(14, 14, 15, 16, crack);
    line(5, 11, 8, 11, crack); line(8, 11, 12, 12, crack); line(12, 12, 16, 11, crack); line(16, 11, 19, 12, crack);
    line(3, 15, 6, 14, crack); line(6, 14, 9, 14, crack); line(9, 14, 14, 14, crack); line(14, 14, 20, 15, crack);
    rect(8, 17, 1, 3, crack); rect(15, 17, 1, 2, crack); px(14, 19, crack);
    px(5, 9, "#ffffff"); px(11, 9, "#ffffff"); px(18, 14, "#ffffff"); px(11, 13, "#ffffff");
    const frond = (x, y, len, ph) => {
      const sw = wave(f, 48, ph);
      for (let i = 0; i < len; i++) {
        const fx = x + Math.round(sw * i / len * 1.3), fy = y - i;
        px(fx, fy, "#2c7a3a");
        if (i % 2 === 1) { px(fx - 1, fy, "#62c448"); px(fx + 1, fy - 1, "#a8e86c"); }
      }
      px(x + Math.round(sw * 1.3), y - len, "#a8e86c");
    };
    frond(8, 11, 6, 0);
    frond(15, 14, 7, 1.8);
    frond(5, 15, 3, 3.2);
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
return karst_limestone_pavement_8bit;
},
function(){
const bg_music_box_workshop_8bit = (() => {
  // 真鍮の歯車と小箱が並ぶオルゴール工房　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 0.5; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 0.5; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(3, 3, 18, 18, "#6e3a20");
    for (let x = 6; x < 21; x += 5) rect(x, 3, 1, 11, "#5a2c1c");
    // 窓明かり
    rect(5, 5, 6, 7, "#ffd86a");
    px(5, 5, "#6e3a20"); px(10, 5, "#6e3a20");
    rect(5, 8, 6, 1, "#a8651c");
    rect(7, 5, 1, 7, "#a8651c");
    px(6, 6, "#fff8d0"); px(8, 9, "#fff8d0");
    // 回る大歯車
    const rot = f / 48 * Math.PI / 3;
    oval(15.5, 8.5, 4.2, 4.2, K);
    for (let k = 0; k < 6; k++) {
      const a = rot + k * Math.PI / 3;
      const tx = Math.round(15 + 4.3 * Math.cos(a)), ty = Math.round(8 + 4.3 * Math.sin(a));
      rect(tx, ty, 2, 2, "#f7c948");
    }
    oval(15.5, 8.5, 3.2, 3.2, "#f7c948");
    oval(15.5, 8.5, 2, 2, "#d99a2b");
    rect(15, 8, 2, 2, "#2a1428");
    px(14, 6, "#fff6bc");
    rect(3, 17, 18, 1, "#e0a662");
    rect(3, 18, 18, 3, "#4a2416");
    const box = (x, y, w, c, hi) => {
      rect(x - 1, y - 1, w + 2, 17 - y + 1, K);
      rect(x, y, w, 17 - y, c);
      rect(x, y, w, 1, hi);
      px(x + (w >> 1), y + 1, "#ffec8f");
    };
    box(4, 14, 4, "#d8342f", "#ff9c7a");
    box(10, 13, 4, "#2f7fd8", "#9fd8ff");
    box(16, 15, 4, "#2f9a58", "#8ee08a");
    rect(5, 19, 5, 1, "#d99a2b");
    rect(13, 19, 5, 1, "#8a5214");
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 24) % 48;
      const x = k ? 15 : 9, y = 12 - Math.floor(t / 7);
      if (t < 38) {
        const c = k ? "#8ff0ff" : "#ffffff";
        dot(x, y, c); dot(x + 1, y - 2, c); dot(x + 1, y - 1, c); dot(x + 2, y - 2, c);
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
return bg_music_box_workshop_8bit;
},
function(){
const ui_game_pet_whistle_8bit = (() => {
  // 音符が飛び出し相棒を呼ぶペット口笛ボタンUI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 0.5; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 0.5; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) px(x, y, c);
      }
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
  function ramp(f, a, b, c, d) {
    return Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    oval(11.5, 11.5, 8.8, 8.8, "#a83c14");
    oval(11.2, 11.2, 7.8, 7.8, "#ffb838");
    oval(11.8, 11.8, 6.8, 6.8, "#f07c1c");
    const blow = f % 24 < 12;
    const d = blow && Math.floor(f / 2) % 2 ? 1 : 0;
    // 銀の笛
    art(5 + d, 11, [
      "..KKKKKKKKKKK",
      ".KaaaaaaaaaaK",
      "KaabbaabbbbbK",
      "KabKKbaKKKKKK",
      "KabKKbbK.....",
      "KbbbbbcK.....",
      ".KccccK......",
      "..KKKK......."
    ], { K, a: "#ffffff", b: "#c4cde4", c: "#7a84a3" });
    const pop = ramp(f % 24, 1, 7, 17, 23);
    const rise = Math.round(pop * 2);
    // 音符と肉球
    art(14, 5 - Math.min(1, rise), [
      ".KKK",
      ".K.K",
      ".K..",
      "KK..",
      "KK.."
    ], { K: "#fff6a0" });
    art(5, 6 - Math.min(1, rise), [
      ".W.W.",
      "W...W",
      ".WWW.",
      ".WWW."
    ], { W: "#ffffff" });
    if (blow) { dot(21, 12 + d, "#ffc21c"); dot(20, 8 + d, "#ffc21c"); }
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
return ui_game_pet_whistle_8bit;
},
function(){
const snow_groomer_tracks_8bit = (() => {
  // 雪面を綺麗に整える赤いゲレンデ圧雪車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(9, 6, 9, 8, "#d8342f");
    rect(9, 6, 9, 1, "#ff7a5c");
    rect(10, 7, 3, 4, "#8fd4ff");
    rect(14, 7, 3, 4, "#4f9ce8");
    px(10, 7, "#ffffff"); px(11, 7, "#ffffff"); px(10, 8, "#ffffff");
    rect(7, 11, 11, 3, "#d8342f");
    rect(7, 11, 3, 1, "#ff7a5c");
    rect(7, 13, 11, 1, "#8a1428");
    px(8, 12, "#ffe070");
    const flash = Math.floor(f / 4) % 3;
    rect(12, 5, 3, 1, "#646f94");
    rect(12, 3, 3, 2, flash === 0 ? "#fff6a0" : "#f0a818");
    if (flash === 0) { dot(10, 3, "#ffb820"); dot(17, 3, "#ffb820"); dot(10, 5, "#ffb820"); dot(16, 4, "#ffb820"); }
    // 幅広いキャタピラ
    rect(7, 14, 11, 6, "#2e2740");
    rect(6, 15, 13, 4, "#2e2740");
    const m = Math.floor(f / 2) % 3;
    for (let x = 7; x <= 17; x++) {
      if ((x + m) % 3 === 0) { px(x, 14, "#8f88a6"); px(x, 19, "#8f88a6"); }
    }
    for (const cx of [8, 12, 16]) {
      rect(cx - 1, 16, 3, 2, "#a9b4cc");
      px(cx + (Math.floor(f / 3) % 3) - 1, 16, "#453d57");
    }
    // 排雪ブレードと整地機
    line(6, 14, 5, 14, "#646f94");
    rect(3, 12, 2, 8, "#d99a2b");
    rect(3, 12, 1, 8, "#ffe070");
    px(5, 19, "#d99a2b");
    rect(19, 15, 2, 4, "#646f94");
    px(19 + (Math.floor(f / 3) % 2), 19, "#2e2740");
    rect(3, 20, 18, 1, "#dff0ff");
    for (let x = 19; x <= 20; x++) px(x, 20, (x + Math.floor(f / 4)) % 2 ? "#a8c8f0" : "#ffffff");
    const puff = f % 24;
    if (puff < 12) dot(2 + (puff > 6 ? 0 : 1), 11 - Math.floor(puff / 4), "#c8e4ff");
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
return snow_groomer_tracks_8bit;
},
function(){
const japanese_indigo_dye_house_8bit = (() => {
  // 藍染めの暖簾と干し布が揺れる紺屋の工房　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(5, 4, 6, 1, "#8f88a6");
    rect(4, 5, 8, 2, "#57506c");
    rect(3, 7, 10, 2, "#453d57");
    for (let x = 4; x <= 12; x += 2) { px(x, 6, "#8f88a6"); px(x, 8, "#8f88a6"); }
    rect(3, 9, 9, 11, "#4a2c28");
    rect(3, 9, 1, 11, "#8a5a38");
    rect(5, 11, 6, 9, "#1c1224");
    rect(7, 17, 3, 3, "#8a5a38");
    rect(7, 17, 3, 1, "#2a3c98");
    for (let i = 0; i < 6; i++) {
      const s = Math.round((wave(f, 24, i * 0.9) + 1) / 2 * 1.2);
      const col = i < 3 ? "#2f62c8" : "#254aa0";
      rect(5 + i, 10, 1, 5 + s, col);
    }
    rect(7, 11, 1, 4, "#1c1224");
    px(5, 12, "#ffffff"); px(9, 12, "#ffffff"); px(9, 13, "#ffffff"); px(10, 12, "#ffffff");
    rect(3, 20, 18, 1, "#a8835a");
    // 物干し竿と藍の反物
    rect(12, 4, 9, 1, "#e0b060");
    rect(20, 4, 1, 16, "#96652c");
    for (const [x0, len, ph, a, b] of [[13, 14, 0, "#2f62c8", "#5c98ec"], [17, 12, 1.6, "#1f3c90", "#3a68c4"]]) {
      for (let j = 0; j < len; j++) {
        const dx = Math.round(wave(f, 24, ph - j * 0.45) * Math.min(1, j / 6));
        rect(x0 + dx, 5 + j, 3, 1, a);
        px(x0 + dx, 5 + j, b);
        if (j % 4 === 2) px(x0 + 1 + dx + (j % 8 === 2 ? 1 : 0), 5 + j, "#e8f4ff");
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
return japanese_indigo_dye_house_8bit;
},
function(){
const origami_crane_talisman_fan_8bit = (() => {
  // 金箔の折り鶴模様が輝く陰陽師の儀式鉄扇　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const k = 0.94 + 0.06 * Math.max(-1, Math.min(1, wave(f, 48) * 1.5));
    const sheen = (f % 48) - 6;
    const pal = { G: "#ffcf40", b: "#2c40a8", d: "#1c2668", a: "#ffdf60", H: "#fffbe0", I: "#6a5f84", s: "#b4aac8", g: "#d99a2b" };
    const rows = [
      "......GGGGGG......",
      "...GGGbbbbbbGGG...",
      ".GGbbdbbbbbbdbbGG.",
      "GbbbbdbbbbbbdbbbbG",
      "GbHbbdbbbbbbdbbHbG",
      "GbaaHbbbaabbbHaabG",
      "IbbaaaHaaaaHaaabbI",
      ".IIbbbaaHHaabbbII.",
      "...IIsdaaaadsII...",
      ".....IIsddsII.....",
      ".......IssI.......",
      "........gg........"
    ];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = pal[row[i]];
        if (!c) continue;
        if ((row[i] === "b" || row[i] === "d") && Math.abs(i + j - sheen) < 1) c = "#6c8cec";
        px(11.5 + (i - 8.5) * k, 4 + j, c);
      }
    });
    const sw = Math.round(wave(f, 24));
    px(11, 16, "#ffffff"); px(12, 16, "#ffcf40");
    rect(11 + sw, 17, 2, 1, "#d99a2b");
    rect(10 + sw, 18, 4, 3, "#e5323c");
    px(11 + sw, 18, "#ff9c7a"); px(11 + sw, 20, "#a8142c");
    const t = f % 24;
    if (t < 10) {
      dot(19, 3, "#ffc21c");
      if (t > 2 && t < 7) { dot(18, 3, "#ffc21c"); dot(20, 3, "#ffc21c"); dot(19, 2, "#ffc21c"); dot(19, 4, "#ffc21c"); }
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
return origami_crane_talisman_fan_8bit;
},
function(){
const snow_berry_white_twig_8bit = (() => {
  // 真珠のような白い丸実が連なる雪晃木の小枝　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sway = wave(f, 48);
    const dx = (y) => Math.round(sway * Math.max(0, 17 - y) / 11);
    const branch = [[4, 20], [9, 16], [11, 12], [15, 8], [17, 4]];
    for (let i = 1; i < branch.length; i++) {
      const [ax, ay] = branch[i - 1], [bx, by] = branch[i];
      line(ax + dx(ay), ay, bx + dx(by), by, "#b04a34");
      line(ax + 1 + dx(ay), ay, bx + 1 + dx(by), by, "#6a2024");
    }
    const leaf = (x, y) => {
      art(x + dx(y), y, [
        "..ggg.",
        ".gGGhg",
        "gGhhGg",
        "ghGGg.",
        ".ggg.."
      ], { g: "#14452f", G: "#2f8a44", h: "#8ee060" });
    };
    leaf(3, 6);
    leaf(9, 3);
    leaf(13, 16);
    const glint = Math.floor(f / 8) % 6;
    [[4, 12], [8, 8], [12, 12], [16, 9], [15, 3], [7, 16]].forEach(([x, y], i) => {
      const s = x + dx(y);
      // 重なる所だけに区切り線を入れる
      for (let j = -1; j <= 4; j++) {
        for (let n = -1; n <= 4; n++) {
          const edge = (j < 0 || j > 3) && (n < 0 || n > 3);
          if (!edge && g[(y + j) * S + s + n]) px(s + n, y + j, K);
        }
      }
      art(s, y, [
        ".WW.",
        "WWWW",
        "WWWb",
        ".bb."
      ], { W: "#fffefd", b: "#a8b4dc" });
      if (glint === i) {
        px(s + 1, y + 1, "#55c8ff");
        dot(s + 1, y - 2, "#8ccfff");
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
return snow_berry_white_twig_8bit;
},
function(){
const stained_glass_grozer_8bit = (() => {
  // 色ガラスの端をかじり整える青い平ペンチ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 0.5; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 0.5; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) px(x, y, c);
      }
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
  function ramp(f, a, b, c, d) {
    return Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const o = Math.round(2 * ramp(f % 24, 2, 8, 12, 17));
    const half = Math.round(o / 2);
    // 握り手
    for (const s of [-1, 1]) {
      const x = (v) => 11.5 + s * v;
      line(x(0.5), 12, x(3 + half), 15, "#a9b4cc");
      for (let t = 0; t < 2; t++) {
        line(x(2.5 + half + t), 15, x(4.5 + half + t), 18, t ? "#1f4cae" : "#3a86e8");
        line(x(4.5 + half + t), 18, x(3.5 + half + t), 20, t ? "#1f4cae" : "#3a86e8");
      }
      px(x(2.5 + half), 16, "#9fd8ff");
    }
    // 平らな顎と丸く曲がった顎
    const l = -half, r = half;
    rect(9 + l, 4, 2, 7, "#c4cde4");
    rect(9 + l, 4, 1, 7, "#f4f8ff");
    rect(13 + r, 5, 2, 6, "#8f9bbc");
    px(13 + r, 4, "#c4cde4");
    px(15 + r, 6, "#8f9bbc"); px(15 + r, 7, "#c4cde4"); px(15 + r, 8, "#8f9bbc");
    if (!o) rect(11, 5, 1, 5, K);
    line(9 + l, 10, 12, 12, "#c4cde4");
    line(14 + r, 10, 11, 12, "#8f9bbc");
    oval(11.5, 11.5, 1.6, 1.6, "#646f94");
    rect(11, 11, 2, 2, "#e8eefa");
    px(12, 12, "#646f94");
    // 色ガラス片
    art(3, 3, [
      "cccc.",
      "cWccb",
      "ccWcb",
      ".ccbb",
      "..bbb"
    ], { c: "#3fc4f4", W: "#e8fcff", b: "#1a78c8" });
    const t = f % 24;
    if (t >= 9 && t < 19) {
      const d = Math.floor((t - 9) / 3);
      dot(17 + d, 5 + d, "#3fc4f4");
      dot(17 + d, 3, "#8ff0ff");
    }
    if (t < 6) { dot(4, 9, "#3fc4f4"); dot(9, 2, "#3fc4f4"); }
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
return stained_glass_grozer_8bit;
},
function(){
const mon_cuckoo_bird_spirit_8bit = (() => {
  // 鳩時計の小窓から飛び出す歯車羽根の木霊鳥　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 0.5; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 0.5; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function ramp(f, a, b, c, d) {
    return Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(6, 9, 12, 9, "#bd7a40");
    rect(6, 9, 2, 9, "#e0a662");
    rect(16, 9, 2, 9, "#8a4a26");
    for (let j = 0; j < 6; j++) rect(11 - j * 2 + (j > 3 ? j - 3 : 0), 3 + j, j > 3 ? 14 + (j - 4) * 2 : 2 + j * 4, 1, "#a63a24");
    line(11, 3, 4, 8, "#e0603c");
    line(12, 3, 19, 8, "#7a2418");
    oval(11.5, 10.5, 3.4, 3.4, "#2a1428");
    const out = ramp((f + 16) % 48, 3, 11, 37, 45);
    const by = 11 - Math.round(out * 1);
    // 時計の文字盤と振り子
    oval(11.5, 16, 1.8, 1.6, "#fff0cc");
    px(11, 15, "#4a2416"); px(11, 16, "#4a2416"); px(12, 16, "#4a2416");
    const sw = Math.round(wave(f, 24) * 1.4);
    line(11, 18, 11 + sw, 19, "#8a5214");
    rect(11 + sw, 19, 2, 2, "#f7c948");
    if (out > 0.15) {
      const flap = out > 0.8 ? Math.round(wave(f, 8) * 2) : 0;
      for (const s of [-1, 1]) {
        const gx = s < 0 ? 5 : 18, gy = 11 - flap;
        if (out > 0.6) {
          oval(gx, gy, 2.2, 2.2, K);
          oval(gx, gy, 1.3, 1.3, "#f7c948");
          const q = Math.floor(f / 3) % 2;
          for (const [ax, ay] of q ? [[2, 0], [-2, 0], [0, 2], [0, -2]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]]) px(gx + ax, gy + ay, "#d99a2b");
          px(gx, gy, "#6e3a14");
          line(gx - s * 2, gy, 11.5 + s * 3, by, "#c07e1e");
        }
      }
      oval(11.5, by + 0.5, 3.6, 3.4, K);
      oval(11.5, by + 0.5, 2.8, 2.6, "#4cbc50");
      rect(10, by + 2, 4, 1, "#e8fcb0");
      rect(11, by + 1, 2, 2, "#e8fcb0");
      px(10, by - 1, "#ffffff"); px(13, by - 1, "#ffffff");
      px(10, by, K); px(13, by, K);
      rect(11, by, 2, 1, "#ffc21c");
      px(12, by + 1, "#e07818");
      px(11, by - 2, "#8ee060"); px(12, by - 3, "#8ee060");
    } else {
      rect(9, 8, 3, 5, "#96552c");
      rect(12, 8, 3, 5, "#8a4a26");
      px(11, 11, "#ffec8f");
      px(12, 11, "#ffec8f");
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
return mon_cuckoo_bird_spirit_8bit;
}
]);
