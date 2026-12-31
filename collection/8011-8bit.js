window.pixelBatch("8011-8bit",[
function(){
const bg_moroccan_blue_alley_8bit = (() => {
  // 壁も階段も澄んだ青に染まる路地景　12fps・48コマ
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
    // 青い壁
    rect(3, 3, 18, 18, "#2e6ed8");
    rect(3, 3, 4, 18, "#1f4cac");
    rect(17, 3, 4, 18, "#4a92ec");
    rect(3, 2, 7, 1, "#1f4cac"); rect(14, 2, 7, 1, "#4a92ec");
    // 奥のアーチ門
    art(8, 4, [
      "..WWWW..",
      ".WYYYYW.",
      "WYYYYYYW",
      "WYYDDYYW",
      "WYDDDDYW",
      "WYDDDDYW",
      "WYDDDDYW",
      "WYDDDDYW"
    ], { W: "#8ccaff", Y: "#fff6d0", D: "#173a86" });
    px(13, 9, "#ffd23a");
    // 左の小窓
    rect(4, 6, 2, 4, "#0f2a66"); rect(4, 5, 2, 1, "#bfe4ff"); px(4, 8, "#8ccaff");
    // 石段
    for (let i = 0; i < 4; i++) {
      const y = 12 + i * 2, x = 8 - i;
      rect(x, y, 8 + i * 2, 1, "#f2fbff");
      rect(x, y + 1, 8 + i * 2, 1, i % 2 ? "#58a0ee" : "#7ab8f4");
    }
    // 陽光のきらめき
    const s = (f % 24) - 4;
    if (s >= 0 && s < 12) { px(6 + s, 18, "#fff08a"); px(7 + s, 16, "#fff08a"); }
    // 赤い植木鉢とそよぐ葉
    const sway = wave(f, 24);
    [[4, 12, 0], [17, 11, 2], [4, 18, 4], [17, 18, 1]].forEach(([x, y, ph]) => {
      const d = Math.round(wave(f, 24, ph));
      layer(() => {
        px(x + d, y - 2, "#7ee05a"); px(x + 2 + d, y - 2, "#46b846");
        rect(x, y - 1, 3, 1, "#46b846"); px(x + 1 + d, y - 2, "#2e8a3c");
        rect(x, y, 3, 1, "#ff7048");
        rect(x, y + 1, 3, 2, "#d83c30");
        px(x, y + 1, "#ff7048");
      });
    });
    if (sway > 0.7) dot(19, 4, "#ffffff");
    dot(18, 4, "#ffffff"); dot(19, 3, "#ffffff");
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
return bg_moroccan_blue_alley_8bit;
},
function(){
const discus_throwing_cage_8bit = (() => {
  // 緑の防護網が囲む陸上円盤投げ場　12fps・48コマ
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
    // 競技場の芝と投擲サークル
    oval(11.5, 16.5, 9.2, 4.4, "#4cb04a");
    rect(3, 19, 18, 1, "#2f7a3c");
    // 防護ネット
    rect(4, 6, 16, 9, "#1d5a56");
    const sway = Math.floor(f / 4) % 3;
    for (let y = 6; y < 15; y++) {
      for (let x = 4; x < 20; x++) {
        const b = Math.round(wave(f, 24, x * 0.5) * 0.8);
        if ((x + y + b + 30) % 3 === 0 || (x - y - b + 30) % 3 === 0 && x % 2 === 0) px(x, y, (x + sway) % 5 ? "#8fd8b4" : "#ffffff");
      }
    }
    rect(4, 5, 16, 1, "#d6ffe4");
    // 支柱
    [3, 8, 15, 20].forEach((x, i) => {
      const top = i === 0 || i === 3 ? 6 : 4;
      const bottom = i === 0 || i === 3 ? 18 : 14;
      rect(x, top, 1, bottom - top, "#42c474");
      px(x, top, "#c4ffd8");
    });
    // 旗
    [[8, "#ff4858", 0], [15, "#ffc62e", 2]].forEach(([x, c, ph]) => {
      const d = Math.round(wave(f, 16, ph));
      px(x, 3, "#e8f4ec"); px(x, 2, "#e8f4ec");
      rect(x + 1, 2, 2, 2, c);
      px(x + 3, d > 0 ? 3 : 2, c);
    });
    // サークルと円盤
    layer(() => { oval(11.5, 16.5, 5.4, 2.6, "#aeb4c6"); });
    oval(11.5, 16.2, 4, 1.6, "#e2e6f0");
    layer(() => { rect(12, 18, 4, 2, "#d28a2c"); rect(13, 18, 2, 1, "#ffe070"); });
    if (f % 24 < 4) dot(14, 18, "#ffffff");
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
return discus_throwing_cage_8bit;
},
function(){
const japanese_hanten_padded_8bit = (() => {
  // 藍染め格子が温かな冬の中綿半纏　12fps・48コマ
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
    const B = "#2c4496", L = "#4460b4", D = "#1d2c68";
    const sw = wave(f, 24);
    const cuff = sw > 0.5 ? 1 : 0;
    const check = (x, y) => (x % 3 === 0 || y % 3 === 0) ? (x % 3 === 0 && y % 3 === 0 ? "#90a8f0" : L) : B;
    // 身頃
    for (let y = 4; y < 21; y++) for (let x = 7; x < 17; x++) px(x, y, check(x, y));
    // 袖
    for (let y = 5; y < 14 + cuff; y++) {
      for (let x = 3; x < 7; x++) {
        if ((y === 5 && x < 5) || (y === 6 && x < 4)) continue;
        px(x, y, check(x, y));
        px(23 - x, y, check(x, y));
      }
    }
    rect(3, 13 + cuff, 4, 1, D); rect(17, 13 + cuff, 4, 1, D);
    rect(6, 8, 1, 6 + cuff, K); rect(17, 8, 1, 6 + cuff, K);
    line(3, 7, 6, 5, "#7c98e4"); line(17, 5, 20, 7, "#7c98e4");
    rect(7, 20, 10, 1, D);
    // 別珍の衿
    const C = "#181024", H = "#584870";
    px(9, 3, C); px(14, 3, C);
    rect(10, 4, 4, 2, "#ffe4bc");
    for (let i = 0; i < 6; i++) {
      rect(8 + Math.floor(i / 2), 4 + i, 2, 1, C); px(9 + Math.floor(i / 2), 4 + i, H);
      rect(14 - Math.floor(i / 2), 4 + i, 2, 1, C); px(14 - Math.floor(i / 2), 4 + i, H);
    }
    rect(10, 10, 2, 11, C); rect(12, 10, 2, 11, C);
    rect(11, 10, 1, 11, H); rect(12, 10, 1, 11, H);
    // 前結びの紐
    const d = Math.round(sw);
    layer(() => {
      rect(10, 11, 4, 2, "#e8384c");
      px(9, 11, "#e8384c"); px(14, 11, "#e8384c");
      line(11, 13, 10 + d, 17, "#e8384c");
      line(12, 13, 13 + d, 17, "#c4243c");
      px(10 + d, 18, "#ff7880"); px(13 + d, 18, "#ff7880");
    });
    px(11, 11, "#ff9090");
    // ぬくもり
    const p = f % 24;
    if (p < 16) {
      dot(3, 18 - Math.floor(p / 4), "#ff9838");
      dot(20, 19 - Math.floor(p / 4), "#ff9838");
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
return japanese_hanten_padded_8bit;
},
function(){
const mexican_champurrado_mug_8bit = (() => {
  // とうもろこしとチョコの濃厚温飲料　12fps・48コマ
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
    const C = "#c8603a", L = "#ea8a52", D = "#8c3a30";
    // 持ち手
    art(16, 12, ["LCC.", "..CC", "...C", "..CD", "CDD."], { L, C, D });
    // 素焼きマグ
    art(4, 11, [
      "CCCCCCCCCCCCC",
      "LLCCCCCCCCCDD",
      "LLCCCCCCCCCDD",
      "LCCCCCCCCCCDD",
      "LCCCCCCCCCCDD",
      "LLCCCCCCCCCDD",
      ".LCCCCCCCCDD.",
      "..LCCCCCCDD..",
      "...DDDDDDD..."
    ], { L, C, D });
    for (let x = 5; x < 16; x++) {
      px(x, 14, "#fff0cc");
      px(x, x % 2 ? 15 : 16, "#2fb0a0");
    }
    // 濃厚な飲料
    layer(() => { oval(10, 11, 6.4, 2.4, L); });
    oval(10, 11.2, 5.2, 1.4, "#6a3024");
    const t = f % 24;
    px(7, 11, t < 12 ? "#d89a68" : "#a8603c"); px(8, 11, "#c08050");
    px(10, 12, t < 8 ? "#a8603c" : "#d89a68"); px(9, 10, t > 15 ? "#e8b080" : "#8c4830");
    // シナモン棒
    layer(() => {
      line(12, 11, 18, 4, "#b86a2c");
      line(13, 11, 19, 4, "#7c3c1c");
      px(18, 3, "#e8a050"); px(19, 3, "#5a2a18");
    });
    // 立ち昇る湯気
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 5; k++) {
        const y = 8 - k;
        if ((k - Math.floor(f / 3) + i * 2 + 48) % 8 >= 5) continue;
        const x = 6 + i * 3 + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12 + i * 2));
        dot(x, y, k < 3 ? "#ffffff" : "#c8c0dc");
        if (k < 3) dot(x + 1, y, "#b4aac8");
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
return mexican_champurrado_mug_8bit;
},
function(){
const tin_sparkling_wheel_gyro_8bit = (() => {
  // 紐を引くと鉄輪で火花が散る円盤ゴマ　12fps・48コマ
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
    const cx = 11.5, cy = 11;
    const spin = f / 24 * Math.PI * 2;
    // 軸と台
    rect(11, 2, 2, 2, "#e4e8f8");
    rect(10, 19, 4, 1, "#c8ccdc");
    rect(9, 20, 6, 1, "#8c90a8");
    // 青い鉄枠と回る赤円盤
    for (let y = 3; y < 20; y++) {
      for (let x = 3; x < 21; x++) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r > 8.4) continue;
        if (r > 6.4) px(x, y, dx + dy < -4 ? "#8cc8ff" : dx + dy > 5 ? "#23468c" : "#3a78d4");
        else if (r > 5.2) px(x, y, "#1c1838");
        else {
          const a = ((Math.atan2(dy, dx) + spin) / (Math.PI * 2) + 2) % 1;
          const k = Math.floor(a * 6) % 2;
          px(x, y, r > 4.2 ? (k ? "#a82030" : "#d83438") : (k ? "#e8403c" : "#ff7a58"));
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      const a = -spin + i * Math.PI * 2 / 3;
      px(cx + Math.cos(a) * 3.4, cy + Math.sin(a) * 3.4, "#ffe25a");
    }
    layer(() => { oval(cx, cy, 1.6, 1.6, "#ffc62e"); });
    px(11, 10, "#fff6c0");
    // 金の火花
    for (let i = 0; i < 6; i++) {
      const p = (f + i * 4) % 12;
      if (p > 7) continue;
      const a = i * 1.05 + 0.35 + Math.floor((f + i * 4) / 12) * 0.5;
      const r = 8.6 + p * 0.28;
      const x = Math.max(2, Math.min(21, cx + Math.cos(a) * r)), y = Math.max(2, Math.min(21, cy + Math.sin(a) * r));
      dot(x, y, p < 3 ? "#fff27a" : "#f29a18");
      if (p < 4) dot(x - Math.round(Math.cos(a)), y - Math.round(Math.sin(a)), "#ffc21e");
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
return tin_sparkling_wheel_gyro_8bit;
},
function(){
const murano_glass_candy_ornament_8bit = (() => {
  // 縞がねじれるヴェネツィア硝子飴飾り　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    const cx = 11.5, cy = 11.5;
    const cols = ["#ea3450", "#ea3450", "#e4f8ff", "#ffc82a", "#e4f8ff", "#2e72e0", "#2e72e0", "#e4f8ff"];
    const phase = f / 48 * 8;
    const gloss = (f % 24) / 24 * 16 - 8;
    for (let y = 2; y < 22; y++) {
      for (let x = 2; x < 22; x++) {
        const u = ((x - cx) - (y - cy)) / 1.414, v = ((x - cx) + (y - cy)) / 1.414;
        const au = Math.abs(u);
        if ((u / 6) ** 2 + (v / 4.6) ** 2 <= 1) {
          const s = v * 1.25 + Math.sin(u * 0.55) * 2 + phase + 80;
          let c = cols[Math.floor(s) % 8];
          if (v > 2.6 && c === "#e4f8ff") c = "#8cc4e4";
          if (v < -1.4 && v > -3 && Math.abs(u - gloss) < 1.8) c = "#ffffff";
          px(x, y, c);
        } else if (au > 5 && au < 9 && Math.abs(v) <= (au - 5) * 0.9 + 1) {
          const fold = Math.floor(v + 8 + (u > 0 ? phase : -phase) + 60) % 3;
          px(x, y, fold === 0 ? "#4aa4d8" : fold === 1 ? "#a8def4" : "#e8faff");
        }
      }
    }
    // ねじりの結び目
    [1, -1].forEach(d => {
      const x = cx + d * 4, y = cy - d * 4;
      line(x - 1.5, y - 1.5, x + 1.5, y + 1.5, K);
    });
    px(9, 10, "#ffffff"); px(10, 9, "#ffffff");
    // 虹色の輝き
    const tw = Math.floor(f / 8) % 6;
    const spark = ["#ff5a6e", "#ff9a20", "#f2c400", "#2cc46a", "#30a0ff", "#a460f0"][tw];
    const p = f % 16;
    dot(5, 5, spark);
    if (p < 10) { dot(4, 5, spark); dot(6, 5, spark); dot(5, 4, spark); dot(5, 6, spark); }
    if (p >= 6) { dot(18, 18, spark); dot(17, 18, spark); dot(19, 18, spark); dot(18, 17, spark); dot(18, 19, spark); }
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
return murano_glass_candy_ornament_8bit;
},
function(){
const raw_indigo_vat_foam_8bit = (() => {
  // 紫青の泡の花が咲く藍甕の染液素材　12fps・48コマ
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
    const C = "#a85a44", L = "#d08060", D = "#6c3438";
    // 素焼きの藍甕
    oval(11.5, 14.5, 8.8, 6.4, C);
    for (let y = 12; y < 22; y++) {
      for (let x = 3; x < 21; x++) {
        if (g[y * S + x] && x + y > 31) px(x, y, D);
        else if (g[y * S + x] && x < 6) px(x, y, L);
      }
    }
    for (let x = 4; x < 20; x++) if (g[17 * S + x]) px(x, 17, x % 3 ? "#2c48a0" : "#8ca8f0");
    // 甕の口と染液
    layer(() => { oval(11.5, 11.5, 8.6, 3.6, L); });
    oval(11.5, 11.6, 7.2, 2.5, "#171c5c");
    px(6, 12, "#3442a8"); px(17, 12, "#3442a8"); px(8, 13, "#3442a8");
    // 泡の花
    const b = wave(f, 24);
    const bubbles = [[11.5, 6.5, 2.4, 0], [8.8, 9, 2.3, 2], [14.2, 9, 2.3, 4], [11.5, 10.6, 2.3, 1]];
    bubbles.forEach(([x, y, r, ph]) => {
      const lift = wave(f, 24, ph) * 0.6;
      layer(() => { oval(x, y - lift, r, r, "#5a48c4"); oval(x - 0.4, y - 0.5 - lift, r - 0.8, r - 0.8, "#8a74ee"); });
      px(x - 1, y - 1 - lift, "#e4dcff");
    });
    if (b > 0) px(12, 5, "#ffffff");
    // 縁のふつふつ
    [[5, 11, 0], [18, 11, 8], [7, 13, 16], [16, 13, 4], [14, 13, 20]].forEach(([x, y, o]) => {
      const p = (f + o) % 24;
      if (p < 8) px(x, y, "#6a8cf0");
      else if (p < 16) { px(x, y, "#c4d0ff"); px(x, y - 1, "#8a74ee"); }
      else if (p < 19) { dot(x, y - 2, "#a492ff"); }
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
return raw_indigo_vat_foam_8bit;
},
function(){
const indian_bansuri_flute_8bit = (() => {
  // 赤金糸を巻いたインドの竹横笛バンスリ　12fps・48コマ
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
    // 斜めの竹管
    for (let y = 3; y < 20; y++) {
      for (let x = 3; x < 21; x++) {
        const s = x + y, d = x - y;
        if (s < 21 || s > 24 || d < -14 || d > 14) continue;
        let c = s === 21 ? "#ffd27a" : s === 24 ? "#96501e" : "#e0913a";
        const band = (d >= -11 && d <= -9) || (d >= -2 && d <= -1) || (d >= 10 && d <= 12);
        if (band) c = d % 2 ? (s > 22 ? "#a81c32" : "#ec3448") : (s > 22 ? "#c88a14" : "#ffdc3c");
        px(x, y, c);
      }
    }
    // 吹き口と指穴
    px(17, 5, K); px(17, 6, "#96501e");
    [[14, 8], [13, 9], [9, 13], [8, 14]].forEach(([x, y]) => px(x, y, "#3c1c14"));
    px(11, 11, "#3c1c14"); px(15, 7, "#fff0c0");
    // 房飾り
    const d = Math.round(wave(f, 24));
    layer(() => {
      px(5, 18, "#ffdc3c");
      rect(3 + d, 19, 3, 1, "#ec3448");
      px(3 + d, 20, "#a81c32"); px(5 + d, 20, "#a81c32");
    });
    // 艶の移動
    const s = f % 24;
    if (s < 16) px(5 + s, 17 - s, "#ffffff");
    // 黄金の音粒
    [[3, 10, 0], [8, 6, 16], [4, 5, 32]].forEach(([x, y, o]) => {
      const p = (f + o) % 48;
      if (p > 34) return;
      const ny = y - Math.floor(p / 12), nx = x + Math.round(Math.sin(p / 6));
      layer(() => { px(nx + 2, ny, "#ffc414"); px(nx + 2, ny + 1, "#ffc414"); px(nx + 3, ny, "#ffe870"); rect(nx + 1, ny + 2, 2, 1, "#ffc414"); });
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
return indian_bansuri_flute_8bit;
},
function(){
const copper_egg_whisk_bowl_8bit = (() => {
  // 銅の丸ボウルと泡立つメレンゲ鉢　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
    // 銅ボウル
    for (let y = 12; y < 20; y++) {
      const w = [9, 9, 9, 8, 8, 7, 6, 4][y - 12];
      for (let x = 12 - w; x < 12 + w; x++) {
        const t = (x - (12 - w)) / (2 * w);
        px(x, y, t < 0.14 ? "#ffc088" : t < 0.3 ? "#f09454" : t < 0.72 ? "#cc6434" : "#8c3828");
      }
    }
    rect(8, 20, 8, 1, "#8c3828");
    px(8, 14, "#ffe4c0"); px(7, 15, "#ffe4c0"); px(7, 16, "#ffc088");
    // ぷるんと揺れるメレンゲ
    const w1 = Math.round(wave(f, 16)), w2 = Math.round(wave(f, 16, 2));
    layer(() => {
      oval(7.5, 11, 3.6, 2.4, "#ffffff");
      oval(13, 10.5, 4.4, 3, "#ffffff");
      oval(17, 11.4, 2.8, 2, "#eae6fa");
      px(7 + w1, 8, "#ffffff"); px(7, 9, "#ffffff"); px(8, 9, "#ffffff");
      px(12 + w2, 6, "#ffffff"); px(12, 7, "#ffffff"); px(13, 7, "#eae6fa");
      px(17 + w1, 8, "#eae6fa"); px(17, 9, "#eae6fa");
    });
    px(9, 11, "#cfc6ee"); px(10, 12, "#cfc6ee"); px(15, 12, "#cfc6ee"); px(14, 11, "#cfc6ee"); px(6, 12, "#cfc6ee");
    // ボウルのふち
    layer(() => { rect(3, 13, 18, 1, "#ffb070"); });
    px(5, 13, "#fff0d8"); px(6, 13, "#fff0d8");
    // 回る泡立て器
    const a = f / 24 * Math.PI * 2;
    const tx = 12 + Math.round(Math.cos(a) * 1.4), ty = 10 + Math.round(Math.sin(a) * 0.8);
    const open = Math.round(Math.abs(Math.cos(a)) * 1.6);
    layer(() => {
      line(16, 6, tx - open, ty, "#aab2cc");
      line(16, 6, tx + open, ty + 1, "#e8ecfa");
      line(16, 6, tx, ty + 1, "#787e9c");
      line(16, 6, 19, 3, "#c4cade");
      line(17, 6, 20, 3, "#787e9c");
      px(20, 2, "#e8ecfa"); px(19, 2, "#e8ecfa");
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
return copper_egg_whisk_bowl_8bit;
},
function(){
const fx_prism_shard_shatter_8bit = (() => {
  // 虹色の菱形結晶片が弾け散る破砕光　12fps・48コマ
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
    const cols = [["#ff4560", "#ffb0bc"], ["#ffb01e", "#ffe890"], ["#2cc860", "#a8f8bc"], ["#2e90ff", "#acd8ff"], ["#a452ee", "#dcbcff"]];
    // 飛び散る多面ガラス片
    for (let i = 0; i < 8; i++) {
      const p = ((f + [0, 13, 5, 18, 9, 22, 2, 15][i]) % 24) / 24;
      const a = i * Math.PI / 4 + 0.2;
      const r = 5 + p * 3.6;
      const x = Math.round(11.5 + Math.cos(a) * r), y = Math.round(11.5 + Math.sin(a) * r);
      const c = cols[(i * 2) % 5];
      const turn = (Math.floor(f / 3) + i) % 4;
      layer(() => {
        if (p < 0.82) {
          const shape = [
            [[0, -2], [0, -1], [-1, -1], [0, 0], [-1, 0], [1, 0], [0, 1]],
            [[-1, -1], [0, -1], [-1, 0], [0, 0], [1, 0], [0, 1], [1, 1]],
            [[-2, 0], [-1, 0], [-1, -1], [0, 0], [0, -1], [0, 1], [1, 0]],
            [[1, -1], [0, -1], [1, 0], [0, 0], [-1, 0], [0, 1], [-1, 1]]
          ][turn];
          shape.forEach(([dx, dy], k) => {
            const qx = Math.max(2, Math.min(21, x + dx)), qy = Math.max(2, Math.min(21, y + dy));
            px(qx, qy, k < 3 ? c[1] : c[0]);
          });
        } else {
          px(Math.max(2, Math.min(21, x)), Math.max(2, Math.min(21, y)), c[1]);
        }
      });
    }
    // 中央の白閃光
    const b = (f % 12) < 6 ? 1 : 0;
    layer(() => {
      rect(11, 9 - b, 2, 6 + b * 2, "#ffe25a");
      rect(9 - b, 11, 6 + b * 2, 2, "#ffe25a");
      rect(10, 10, 4, 4, "#fff6b0");
    });
    rect(11, 11, 2, 2, "#ffffff");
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
return fx_prism_shard_shatter_8bit;
}
]);
