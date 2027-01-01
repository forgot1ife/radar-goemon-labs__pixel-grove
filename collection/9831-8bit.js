window.pixelBatch("9831-8bit",[
function(){
const bld_watchtower_wood_8bit = (() => {
  // 木のやぐら塔　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    // 丸太の脚
    part(() => {
      for (let y = 15; y <= 20; y++) {
        const x = Math.round(5.5 - (y - 15) * 0.5);
        px(x, y, "#d8944c"); px(x + 1, y, "#94582c");
        px(21 - x, y, "#c07c3c"); px(22 - x, y, "#7c4622");
      }
      rect(6, 17, 11, 1, "#a86630");
    });
    // はしご
    part(() => {
      rect(10, 15, 1, 6, "#f0bc70");
      rect(12, 15, 1, 6, "#c88c48");
      for (const y of [16, 18, 20]) px(11, y, "#e0a458");
    });
    part(() => {
      rect(5, 9, 13, 4, "#46243a");
      for (const x of [5, 16]) { rect(x, 9, 1, 4, "#e0a458"); rect(x + 1, 9, 1, 4, "#94582c"); }
    });
    // ランタンの灯り
    const glow = ["#ffb020", "#ffcc30", "#ffe868", "#ffcc30"][Math.floor(f / 3) % 4];
    part(() => {
      rect(10, 10, 3, 3, glow);
      px(11, 11, "#fffbe0");
      px(11, 9, "#c8c4dc");
    }, "#6a2c10");
    // 見張り台の手すり
    part(() => {
      rect(3, 13, 17, 2, "#b87438");
      rect(3, 13, 17, 1, "#eab468");
      for (let x = 5; x <= 17; x += 3) px(x, 14, "#7c4622");
    });
    part(() => {
      spans(5, [[9, 13], [7, 15], [5, 17], [3, 19]], (x, y, a, b) =>
        y === 8 ? "#a05c1c" : x % 3 === 0 ? "#c47c28" : x < 11 ? "#ffd060" : "#e8a03c");
    });
    // てっぺんの赤い旗
    part(() => {
      rect(11, 2, 1, 3, "#f0bc70");
      for (let i = 0; i < 5; i++) {
        const d = Math.round(Math.sin(f / 12 * Math.PI * 2 - i * 1.2) * 0.5 + 0.5);
        px(12 + i, 2 + d, "#ff4c50");
        if (i < 4) px(12 + i, 3 + d, "#c81c38");
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_watchtower_wood_8bit;
},
function(){
const bld_farm_silo_red_8bit = (() => {
  // 赤い牧場サイロ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    const red = x => x < 7 ? "#ff7260" : x < 12 ? "#e43c3c" : x < 14 ? "#c02838" : "#8c1a30";
    part(() => {
      for (let y = 9; y <= 20; y++) for (let x = 5; x <= 15; x++) px(x, y, red(x));
      for (const y of [11, 15]) for (let x = 5; x <= 15; x++) px(x, y, x < 12 ? "#fff6f0" : "#c4bcd4");
    });
    // 小さな白い扉
    part(() => art(8, 17, ["WWWWW", "WrWrW", "WWrWW", "WrWrW"], { W: "#fff4ec", r: "#b0243a" }), "#4a1420");
    // 銀色の丸ドームを光沢が滑る
    part(() => {
      rect(10, 2, 1, 2, "#c8cce4");
      spans(3, [[8, 12], [6, 14], [5, 15], [5, 15], [5, 15], [4, 16]], (x, y) => {
        const s = x + Math.floor((y - 3) / 2) - (Math.floor(f / 2) % 18 + 2);
        if (y === 8) return "#8488ac";
        if (s === 0 || s === 1) return "#ffffff";
        return x < 8 ? "#dce2f8" : x < 12 ? "#b8bedc" : "#8c92b8";
      });
    });
    // はしご
    part(() => {
      for (let y = 9; y <= 20; y++) { px(17, y, "#f0ecfa"); px(19, y, "#b8b4d0"); if (y % 3 === 0) px(18, y, "#dcd8ec"); }
      px(16, 9, "#dcd8ec"); px(16, 19, "#dcd8ec");
    });
    // 干し草と揺れる麦
    part(() => {
      rect(2, 17, 4, 4, "#ffcc3c");
      rect(2, 17, 4, 1, "#ffec84");
      rect(3, 17, 1, 4, "#c8801c");
      px(5, 19, "#e8a424"); px(2, 20, "#e8a424"); px(4, 20, "#e8a424");
    }, "#5a3008");
    const sw = f % 12 < 6 ? 0 : 1;
    part(() => { px(2 + sw, 14, "#ffec84"); px(2, 15, "#e8a424"); px(2, 16, "#58a83c"); }, "#5a3008");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_farm_silo_red_8bit;
},
function(){
const bld_ice_cream_stand_8bit = (() => {
  // アイス屋さんの屋台　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    part(() => {
      rect(3, 13, 1, 2, "#c88448");
      rect(19, 13, 1, 2, "#a0602c");
    });
    // しま模様の屋根
    const stripe = x => Math.floor((x - 2) / 3) % 2 === 0;
    part(() => {
      spans(10, [[4, 18], [2, 20], [2, 20]], (x, y) =>
        stripe(x) ? (y === 12 ? "#d83c78" : "#ff649c") : (y === 12 ? "#d8cce4" : "#fff8fc"));
      // 風になびくフリル
      const ph = Math.floor(f / 4) % 3;
      for (let x = 2; x <= 20; x++) if ((x + ph) % 3 !== 0) px(x, 13, stripe(x) ? "#ff649c" : "#fff8fc");
    }, "#5a1840");
    // ゆれるソフトクリーム看板
    const s = Math.round(Math.sin(f / 24 * Math.PI * 2));
    part(() => {
      art(8 + s, 2, ["...W...", "..WWw..", "..PPp..", ".WWWWw."], { W: "#fffdf8", w: "#e0d4ec", P: "#ff9cc0", p: "#e8608c" });
      art(8, 6, [".CcCcC.", "..cCc..", "..CcC..", "...c..."], { C: "#ffbc50", c: "#c87c28" });
    }, "#4a1c3c");
    // 車輪つきのカウンター
    part(() => {
      rect(3, 17, 17, 3, "#ff8cb4");
      rect(3, 17, 17, 1, "#ffe8b4");
      rect(9, 18, 5, 2, "#fff8fc");
      px(10, 18, "#ff4c80"); px(12, 18, "#ff4c80"); px(11, 19, "#ff4c80");
    }, "#5a1840");
    for (const x of [4, 16]) part(() => { rect(x, 19, 3, 2, "#4c4468"); px(x + 1, 19, "#e0dcf0"); });
    // 並んだアイス
    for (const [x, c, h] of [[5, "#5ce0b4", "#d8fff0"], [10, "#b87044", "#e8b080"], [15, "#ffd830", "#fff8b8"]]) {
      part(() => { rect(x, 16, 3, 2, c); px(x + 1, 15, c); px(x, 16, h); px(x + 1, 15, h); }, "#3c1c30");
    }
    if (f % 24 < 10) {
      const r = f % 24 > 2 && f % 24 < 7;
      part(() => { px(18, 5, "#fff4a0"); if (r) { px(17, 5, "#ffc428"); px(19, 5, "#ffc428"); px(18, 4, "#ffc428"); px(18, 6, "#ffc428"); } }, "#6a3c08");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_ice_cream_stand_8bit;
},
function(){
const bld_japanese_house_8bit = (() => {
  // 瓦屋根の和風民家　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    part(() => {
      rect(3, 11, 17, 7, "#fbf6e8");
      rect(3, 11, 17, 1, "#c4b8b0");
      for (const x of [3, 19]) rect(x, 11, 1, 7, "#8a5230");
      rect(5, 14, 2, 2, "#8a5230");
      px(5, 14, "#ffe27c");
    });
    // 灯りのこぼれる格子戸
    const warm = f % 24 < 12 ? "#ffd458" : "#ffe27c";
    for (const x of [9]) {
      part(() => {
        rect(x, 13, 7, 5, warm);
        rect(x, 13, 7, 1, "#fff0b0");
        rect(x + 1, 13, 1, 5, "#a86430");
        rect(x + 3, 13, 1, 5, "#6e3a1e");
        rect(x + 5, 13, 1, 5, "#a86430");
        rect(x, 15, 7, 1, "#a86430");
      }, "#5a2c18");
    }
    // 瓦屋根
    part(() => {
      spans(6, [[5, 17], [4, 18], [3, 19], [2, 20], [2, 20]], (x, y) =>
        y === 10 ? (x % 2 ? "#b4b8d4" : "#54587a") : x % 2 ? "#7c82a8" : "#4c5074");
      px(2, 8, "#b4b8d4"); px(20, 8, "#8c90b4");
    });
    // 瓦をすべる月あかり
    const gx = 3 + Math.floor(f / 2) % 24;
    for (let i = 0; i < 4; i++) if (gx - i >= 3 && gx - i <= 19) px(gx - i, 6 + i, "#e4e8ff");
    part(() => {
      rect(6, 4, 11, 2, "#5c6088");
      rect(6, 4, 11, 1, "#9ca2c8");
      for (const x of [4, 17]) { rect(x, 3, 2, 3, "#6c7098"); px(x, 3, "#b4b8d4"); }
    });
    // 縁側
    part(() => {
      rect(2, 18, 19, 2, "#b87438");
      rect(2, 18, 19, 1, "#eab468");
      for (const x of [3, 11, 19]) px(x, 20, "#6e3a1e");
    });
    // 揺れる風鈴
    const s = Math.round(Math.sin(f / 24 * Math.PI * 2));
    part(() => {
      px(18, 11, "#e8e4f0");
      art(17 + Math.round(s / 2), 12, [".B.", "BHB", "bbb"], { B: "#64c8f4", H: "#ffffff", b: "#2c88cc" });
      px(18 + s, 15, "#e8e4f0");
      px(18 + s, 16, "#ff4c5c"); px(18 + s, 17, "#d82440");
    }, "#1c2c50");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_japanese_house_8bit;
},
function(){
const bld_apartment_small_8bit = (() => {
  // 小さなアパート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    part(() => {
      rect(12, 2, 3, 2, "#c8c4dc");
      px(12, 2, "#f4f2fc");
    });
    part(() => {
      rect(2, 6, 15, 15, "#fbe6b8");
      rect(15, 6, 2, 15, "#e0bc84");
    });
    part(() => {
      rect(2, 4, 15, 2, "#a06c58");
      rect(2, 4, 15, 1, "#d09c80");
    });
    // 青いドア4枚
    for (const [x, y, h] of [[3, 7, 5], [12, 7, 5], [3, 15, 6], [12, 15, 6]]) {
      rect(x, y, 3, h, "#3880e0");
      rect(x, y, 3, 1, "#1c4490");
      rect(x, y + 1, 1, h - 1, "#7cc0ff");
      rect(x + 2, y + 1, 1, h - 1, "#2458b4");
      px(x + 1, y + 3, "#ffe04a");
    }
    // 温かくまたたく窓
    for (const [y, a, b] of [[8, 0, 24], [16, 10, 16]]) {
      const lit = (f + a) % b < b / 2;
      rect(7, y - 1, 4, 4, "#8a5428");
      rect(8, y, 2, 2, lit ? "#ffd030" : "#fff4a8");
      px(8, y, "#ffffff");
    }
    // 明るい手すりを光がすべる
    part(() => {
      rect(2, 12, 15, 1, "#ffffff");
      for (let x = 2; x <= 16; x += 2) px(x, 13, "#e8e4f4");
      const s = 2 + Math.floor(f / 2) % 24;
      for (let i = 0; i < 2; i++) if (s + i <= 16) px(s + i, 12, "#ffe860");
    });
    // 外階段と手すり
    part(() => {
      for (let i = 0; i < 8; i++) {
        const x = 16 + (i >> 1), y = 13 + i;
        for (let j = y; j <= 20; j++) px(x, j, j % 2 ? "#f4f2fc" : "#8884a4");
        px(x + 1, y, "#c4c0d8");
      }
    });
    part(() => { for (let i = 0; i < 7; i++) px(17 + (i >> 1), 10 + i, "#b4b0c8"); });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_apartment_small_8bit;
},
function(){
const bld_dog_house_red_8bit = (() => {
  // 赤い犬小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function scene(f) {
    part(() => {
      rect(4, 11, 15, 10, "#dc984c");
      for (const y of [14, 17]) rect(4, y, 15, 1, "#a8682c");
      rect(4, 12, 15, 1, "#a8682c");
      rect(17, 11, 2, 10, "#b87434");
    });
    // 影になった入り口
    part(() => {
      spans(13, [[10, 12], [9, 13], [8, 14], [8, 14], [8, 14], [8, 14], [8, 14], [8, 14]], (x, y, a, b) =>
        x === a || y < 15 ? "#5a2c30" : "#2c1424");
    }, "#4a2414");
    // 三角屋根と木の妻面
    const roof = [[11, 11], [10, 12], [9, 13], [8, 14], [7, 15], [6, 16], [5, 17], [4, 18], [3, 19], [2, 20]];
    part(() => {
      spans(2, roof, (x, y, a, b) => {
        if (y > 5 && x > a + 3 && x < b - 3) return "#eab468";
        const glint = x + y - (f * 2 % 96);
        if (x <= 11 && (glint === 12 || glint === 13)) return "#ffd0b8";
        return x === a ? "#ff9470" : x < 11 ? "#f04440" : "#c82438";
      });
    });
    // 白い骨のプレート
    part(() => art(8, 8, ["WW...WW", "WWWWWWW", "ss...ss"], { W: "#ffffff", s: "#d4d0e8" }), "#5a2c18");
    const t = f % 24;
    if (t < 10) {
      px(15, 8, "#ffffff");
      if (t > 2 && t < 7) { px(14, 8, "#ffe860"); px(16, 8, "#ffe860"); px(15, 7, "#ffe860"); px(15, 9, "#ffe860"); }
    }
    // ごはん皿と草
    part(() => {
      rect(16, 19, 5, 2, "#4c9cf0");
      rect(16, 19, 5, 1, "#a0d4ff");
      rect(17, 18, 3, 1, "#c8803c");
    }, "#142c60");
    const s = f % 16 < 8 ? 0 : 1;
    part(() => {
      art(2, 18, [".g.", "GgG", "GGG"], { g: "#9ce060", G: "#48a844" });
      px(2 + s * 2, 17, "#9ce060");
    }, "#14381e");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bld_dog_house_red_8bit;
},
function(){
const veh_green_sedan_8bit = (() => {
  // 緑のファミリーカー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function wheel(cx, cy, f) {
    const hub = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const tread = [[0, -2], [2, -1], [2, 0], [1, 2], [0, 2], [-2, 1], [-2, 0], [-1, -2]];
    const k = f % 8;
    part(() => {
      art(cx - 2, cy - 2, [".TTT.", "TsssT", "TsHsT", "TsssT", ".TTT."], { T: "#3c3654", s: "#d4d0e8", H: "#ffffff" });
      for (const j of [k, (k + 4) % 8]) px(cx + hub[j][0], cy + hub[j][1], "#6c6890");
      px(cx + tread[k][0], cy + tread[k][1], "#b0aad0");
    });
  }

  function scene(f) {
    const d = f % 12 < 6 ? 0 : -1;
    part(() => {
      spans(7 + d, [[8, 13], [6, 14], [5, 15], [5, 16], [4, 17], [3, 18], [2, 20], [2, 20], [2, 20], [2, 20], [3, 19]], (x, y) => {
        const j = y - 7 - d;
        return j === 0 || (j === 5 && x < 7) || (j === 6 && x > 14) ? "#a8f8ac" : j > 8 ? "#1a8450" : "#38c468";
      });
      rect(11, 12 + d, 1, 5, "#1a8450");
      rect(8, 13 + d, 2, 1, "#e8fff0");
      rect(2, 13 + d, 1, 2, "#ff4c50");
      rect(19, 13 + d, 2, 2, "#ffe860");
      px(19, 13 + d, "#fffbe0");
    });
    // 窓
    part(() => {
      spans(8 + d, [[8, 10], [7, 10], [7, 10], [7, 10]], "#8cd8ff");
      spans(8 + d, [[12, 13], [12, 14], [12, 14], [12, 15]], "#8cd8ff");
      px(8, 9 + d, "#ffffff"); px(7, 10 + d, "#ffffff"); px(12, 9 + d, "#ffffff");
    }, "#14503c");
    wheel(6, 18, f);
    wheel(16, 18, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return veh_green_sedan_8bit;
},
function(){
const veh_white_minivan_8bit = (() => {
  // 白いミニバン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function wheel(cx, cy, f) {
    const hub = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const tread = [[0, -2], [2, -1], [2, 0], [1, 2], [0, 2], [-2, 1], [-2, 0], [-1, -2]];
    const k = f % 8;
    part(() => {
      art(cx - 2, cy - 2, [".TTT.", "TsssT", "TsHsT", "TsssT", ".TTT."], { T: "#3c3654", s: "#d4d0e8", H: "#ffffff" });
      for (const j of [k, (k + 4) % 8]) px(cx + hub[j][0], cy + hub[j][1], "#6c6890");
      px(cx + tread[k][0], cy + tread[k][1], "#b0aad0");
    });
  }

  function scene(f) {
    const d = f % 16 < 8 ? 0 : -1;
    // 屋根の旅行かばん
    part(() => { rect(5, 4 + d, 4, 3, "#f0504c"); rect(5, 4 + d, 4, 1, "#ff9484"); rect(6, 4 + d, 1, 3, "#ffe04a"); }, "#4a1420");
    part(() => { rect(10, 5 + d, 4, 2, "#3c84e4"); rect(10, 5 + d, 4, 1, "#84c0ff"); }, "#142454");
    part(() => {
      spans(7 + d, [[3, 15], [2, 16], [2, 17], [2, 17], [2, 18], [2, 19], [2, 20], [2, 20], [2, 20], [2, 20], [3, 19]], (x, y) => {
        const j = y - 7 - d;
        return j > 8 ? "#b4b0d0" : j === 8 ? "#d8d4ec" : "#ffffff";
      });
      rect(2, 14 + d, 19, 1, "#4c90ec");
      rect(7, 12 + d, 1, 5, "#a8a4c8");
      rect(12, 12 + d, 1, 5, "#a8a4c8");
      rect(9, 13 + d, 2, 1, "#6c688c");
      rect(2, 12 + d, 1, 2, "#ff4c50");
    });
    // 広い窓
    part(() => {
      spans(8 + d, [[3, 5], [3, 5], [3, 5]], "#6cc4f8");
      spans(8 + d, [[7, 10], [7, 10], [7, 10]], "#6cc4f8");
      spans(8 + d, [[12, 14], [12, 15], [12, 16]], "#6cc4f8");
      for (const [x, y] of [[4, 8], [3, 9], [8, 8], [7, 9], [13, 8], [12, 9]]) px(x, y + d, "#ffffff");
    }, "#1c3464");
    // 光るヘッドライト
    const on = f % 24 < 12;
    part(() => { rect(19, 13 + d, 2, 2, on ? "#fff480" : "#ffc828"); if (on) px(19, 13 + d, "#ffffff"); }, "#6a4410");
    if (on) { px(21, 12 + d, "#f0a010"); px(21, 15 + d, "#f0a010"); }
    wheel(6, 18, f);
    wheel(16, 18, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return veh_white_minivan_8bit;
},
function(){
const veh_red_sports_car_8bit = (() => {
  // 赤いスポーツカー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function wheel(cx, cy, f) {
    const hub = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const tread = [[0, -2], [2, -1], [2, 0], [1, 2], [0, 2], [-2, 1], [-2, 0], [-1, -2]];
    const k = f % 8;
    part(() => {
      art(cx - 2, cy - 2, [".TTT.", "TsssT", "TsHsT", "TsssT", ".TTT."], { T: "#3c3654", s: "#d4d0e8", H: "#ffffff" });
      for (const j of [k, (k + 4) % 8]) px(cx + hub[j][0], cy + hub[j][1], "#6c6890");
      px(cx + tread[k][0], cy + tread[k][1], "#b0aad0");
    });
  }

  function scene(f) {
    // 後ろへ流れる風
    for (const [y, ph, x0] of [[4, 0, 5], [6, 11, 3], [8, 5, 14]]) {
      const x = x0 + 11 - (f + ph) % 12;
      for (let i = 0; i < 5; i++) px(x + i, y, i < 2 ? "#2c7cdc" : "#78bcff");
    }
    // リアウイング
    part(() => {
      rect(3, 12, 2, 2, "#a8142c");
      rect(2, 10, 5, 2, "#ee2e3c");
      rect(2, 10, 5, 1, "#ff8070");
    });
    part(() => {
      spans(10, [[10, 13], [9, 14], [8, 15], [2, 17], [2, 19], [2, 20], [2, 20], [3, 19]], (x, y) => {
        if (y === 17) return "#8c0c24";
        const s = x + y - (f * 2 % 48);
        if (y > 12 && (s === 15 || s === 16)) return "#ffd4c8";
        return y === 10 || (y === 13 && x < 8) || (y === 14 && x > 14) ? "#ff7868" : y === 16 ? "#c01830" : "#ee2e3c";
      });
      rect(2, 14, 1, 2, "#ffb020");
      rect(19, 15, 2, 1, "#fff480");
      rect(9, 15, 4, 1, "#fff0ec");
    });
    // 低いキャビンの窓
    part(() => {
      spans(11, [[10, 13], [9, 14]], "#78ccff");
      px(11, 11, "#ffffff"); px(10, 12, "#ffffff");
    }, "#401028");
    wheel(6, 18, f);
    wheel(16, 18, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return veh_red_sports_car_8bit;
},
function(){
const veh_dump_truck_yellow_8bit = (() => {
  // 黄色いダンプカー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function spans(y, list, c) {
    list.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, y + j, typeof c === "function" ? c(x, y + j, a, b) : c);
    });
  }
  // まとまりごとに描き、暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (layer[i]) g[i] = layer[i];
      else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) g[i] = edge;
    }
  }

  function wheel(cx, cy, f) {
    const hub = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const tread = [[0, -2], [2, -1], [2, 0], [1, 2], [0, 2], [-2, 1], [-2, 0], [-1, -2]];
    const k = f % 8;
    part(() => {
      art(cx - 2, cy - 2, [".TTT.", "TsssT", "TsHsT", "TsssT", ".TTT."], { T: "#3c3654", s: "#d4d0e8", H: "#ffffff" });
      for (const j of [k, (k + 4) % 8]) px(cx + hub[j][0], cy + hub[j][1], "#6c6890");
      px(cx + tread[k][0], cy + tread[k][1], "#b0aad0");
    });
  }

  function scene(f) {
    const d = f % 16 < 8 ? 0 : -1;
    // 排気の煙
    const t = f % 24;
    if (t < 18) {
      const y = 4 - Math.floor(t / 8);
      part(() => rect(12, y, t < 6 ? 1 : 2, t < 6 ? 1 : 2, "#e4e2f0"), "#5c587c");
    }
    part(() => { rect(13, 6, 1, 10, "#b8b4d0"); px(13, 6, "#6c688c"); });
    // 荷台の砂利
    part(() => {
      spans(5 + d, [[5, 7], [4, 9], [3, 11]], (x, y) => (x * 3 + y * 5) % 7 < 2 ? "#d8d4e4" : (x + y * 2) % 5 === 0 ? "#6c6484" : "#a49cb4");
    });
    // 荷台
    part(() => {
      spans(8 + d, [[2, 11], [2, 11], [2, 11], [2, 11], [2, 11], [2, 11], [3, 10], [4, 9]], (x, y) =>
        y === 8 + d ? "#fff08c" : y > 12 + d ? "#d88c10" : "#ffc824");
      for (const x of [4, 7, 10]) rect(x, 10 + d, 1, 4, "#c87c0c");
    });
    // 運転席
    part(() => {
      spans(8, [[15, 18], [15, 19], [15, 19], [15, 19], [15, 19], [15, 20], [15, 20], [15, 20], [15, 20]], (x, y) =>
        y === 8 ? "#fff08c" : y > 14 ? "#d88c10" : "#ffc824");
      rect(19, 14, 2, 1, "#ffffff");
      rect(16, 14, 2, 1, "#8c4c08");
    });
    part(() => {
      rect(16, 9, 3, 4, "#78ccff");
      px(16, 10, "#ffffff"); px(17, 9, "#ffffff");
    }, "#5c3408");
    part(() => { rect(2, 16, 19, 2, "#5c5478"); rect(2, 16, 19, 1, "#847ca0"); });
    wheel(4, 18, f);
    wheel(10, 18, f);
    wheel(17, 18, f);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return veh_dump_truck_yellow_8bit;
}
]);
