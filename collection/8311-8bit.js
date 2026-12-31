window.pixelBatch("8311-8bit",[
function(){
const raw_gold_thread_spool_8bit = (() => {
  // 金糸の糸巻き　12fps・48コマ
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
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  // 金糸の巻面
  rect(6, 7, 12, 10, "#f2b21c");
  for (let y = 7; y <= 16; y++) {
    for (let x = 5; x <= 18; x++) {
      let c = y % 2 ? "#f8c82c" : "#d8900c";
      if (x < 8) c = y % 2 ? "#e0a014" : "#b06c0c";
      if (x > 14) c = y % 2 ? "#d8900c" : "#9c5a08";
      if (x >= 8 && x <= 10) c = y % 2 ? "#ffec80" : "#f8c82c";
      const s = (x + y - Math.floor(f / 2) + 48) % 24;
      if (s < 2) c = s === 0 ? "#ffffff" : "#fff6b0";
      px(x, y, c);
    }
  }
  // 木の鍔
  const wood = (y) => {
    rect(4, y, 16, 4, "#b87434"); rect(3, y + 1, 18, 2, "#b87434");
    rect(5, y, 14, 1, "#eab46c"); rect(3, y + 2, 18, 1, "#8c5024"); rect(4, y + 3, 16, 1, "#6c381c");
  };
  wood(3); wood(17);
  oval(11.5, 4.5, 2.6, 1, "#3c1c14");
  // 垂れる糸端
  const s = Math.round(wave(f, 2));
  dot(19, 13, "#e09c10"); dot(20, 13, "#f8c82c"); dot(21, 14, "#f8c82c");
  dot(21 + Math.min(0, s), 15, "#e09c10"); dot(20 + s, 16, "#c07808");
  glint(7, 8, f % 24);
  glint(16, 13, (f + 12) % 24);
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
return raw_gold_thread_spool_8bit;
},
function(){
const mexican_guitarron_bass_8bit = (() => {
  // ギターロン　12fps・48コマ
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
  const b = f % 12 < 3 ? -1 : 0;
  // 丸く膨らむ背と表板
  oval(12.5, 15 + b, 8, 6, "#7a3414");
  oval(10.8, 14.6 + b, 7, 5.6, "#e8871c");
  oval(9.6, 13.4 + b, 4.6, 3.6, "#ffab34");
  // ネックと頭
  rect(10, 7 + b, 3, 4, "#8c4a20"); rect(10, 7 + b, 1, 4, "#b86c30");
  art(8, 3 + b, [
    ".NNNNN.",
    "wNNNNNw",
    ".NNNNN.",
    "wNNNNNw",
    "..NNN.."
  ], { N: "#a85a24", w: "#f4f0f8" });
  // サウンドホールと飾り縁
  oval(11, 13.5 + b, 3.2, 3.2, "#fff0c8");
  oval(11, 13.5 + b, 2.2, 2.2, "#2a100c");
  px(8, 11 + b, "#e8324f"); px(14, 11 + b, "#e8324f"); px(8, 16 + b, "#2c9c58"); px(14, 16 + b, "#2c9c58");
  // 駒
  rect(8, 18 + b, 7, 1, "#3c180c");
  // 太い弦の震え
  for (let y = 5; y <= 17; y++) {
    const amp = y > 9 && y < 17 && f % 24 < 18 ? (Math.floor(f / 2) % 2 ? 1 : -1) * (y === 13 || y === 14 ? 1 : 0) : 0;
    px(10 - amp, y + b, "#fffbe0"); px(12 + amp, y + b, "#d8d0c0");
  }
  // 音符
  const t = f % 24;
  if (t < 18) {
    const y = 9 - Math.floor(t / 4);
    dot(19, y, "#1d6fd0"); dot(19, y - 1, "#1d6fd0"); dot(19, y - 2, "#1d6fd0"); dot(20, y - 2, "#48a8f0"); dot(18, y, "#1d6fd0");
  }
  const u = (f + 12) % 24;
  if (u < 18) {
    const y = 9 - Math.floor(u / 4);
    dot(3, y, "#d83870"); dot(4, y, "#d83870"); dot(4, y - 1, "#d83870"); dot(4, y - 2, "#d83870"); dot(5, y - 1, "#ff78a4");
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
return mexican_guitarron_bass_8bit;
},
function(){
const web_accordion_fold_rows_8bit = (() => {
  // 折畳みメニュー　12fps・48コマ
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
  // 開き具合 0〜6
  const t = (f + 18) % 48;
  const h = t < 6 ? 0 : t < 18 ? Math.round((t - 6) / 2) : t < 34 ? 6 : t < 46 ? Math.round((46 - t) / 2) : 0;
  const top = 3 + Math.floor((6 - h) / 2);
  const bar = (y, head) => {
    rect(2, y, 19, 3, "#ffffff");
    rect(2, y + 2, 19, 1, "#c4cce0");
    rect(7, y + 1, head ? 9 : 7, 1, head ? "#3c68b8" : "#98a4c0");
  };
  const chevron = (y) => { px(4, y, "#8894b4"); px(5, y + 1, "#8894b4"); px(4, y + 2, "#8894b4"); };
  bar(top, false); chevron(top);
  const y2 = top + 4;
  bar(y2, true);
  if (h > 0) {
    rect(2, y2 + 3, 19, h, "#d4e8ff");
    rect(2, y2 + 3, 1, h, "#2484f4");
    for (let j = 1; j < h; j += 2) rect(5, y2 + 3 + j, j % 4 === 1 ? 12 : 9, 1, "#6c9cdc");
  }
  const y3 = y2 + 4 + h;
  bar(y3, false); chevron(y3);
  // 回転する三角矢印
  const tri = h === 0 ? ["b..", "bb.", "bbb", "bb.", "b.."] : h < 4 ? ["....", "..b.", ".bb.", "bbb.", "...."] : ["bbbbb", ".bbb.", "..b.."];
  art(3, h === 0 ? y2 - 1 : h < 4 ? y2 - 1 : y2, tri, { b: "#1470e8" });
  // 押下の合図
  if (t >= 2 && t < 8 || t >= 32 && t < 36) {
    art(16, y2 + 1, ["K...", "KK..", "KWK.", "KWWK", "KKK.", "..K."], { K: "#251728", W: "#ffffff" });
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
return web_accordion_fold_rows_8bit;
},
function(){
const animal_indian_giant_squirrel_8bit = (() => {
  // インドオオリス　12fps・48コマ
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
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  const s = wave(f, 1);
  // 長いふさふさの尾（背中側で大きくくるん）
  const tail = [
    "..TTTT..",
    ".TttTTT.",
    "TttTTTcc",
    "TtTT.ccc",
    "TtTT....",
    "TtTT....",
    "TtTT....",
    "TtTT....",
    "TtTT....",
    "TtTT....",
    ".TtTT...",
    ".TtTTT..",
    "..TtTTT.",
    "...TtTTT",
    "....TTTT"
  ];
  const ink = { T: "#741c5c", t: "#c0508c", c: "#ffe8b8" };
  tail.forEach((row, j) => {
    const dx = j < 4 ? Math.round(s) : j < 7 && s > 0.6 ? 1 : 0;
    for (let i = 0; i < row.length; i++) px(3 + i + dx, 3 + j, ink[row[i]]);
  });
  // 耳・頭・胴
  art(11, 4, [
    ".R....R..",
    ".RR..RR..",
    ".RRRRRR..",
    "RRRRRRRR.",
    "RROOOKWOC",
    "RROOOKKCC",
    ".ROOOCCCC",
    "..OOOCCC.",
    ".OOOOCCC.",
    "OOOOOCC..",
    "OOOOOCCC.",
    "RROOOCCC.",
    "RRROOOCC.",
    "RRRROOCC.",
    ".CCC.CCC."
  ], { R: "#8c2458", O: "#e06c1c", C: "#ffe8b8", K: "#1c0c18", W: f % 48 > 44 ? "#e06c1c" : "#ffffff" });
  px(20, 9, "#e8506c");
  // 両手で持つ木の実
  const n = f % 12 < 6 ? 0 : -1;
  art(16, 12 + n, [
    ".bbbb",
    "bbbbb",
    ".NnN.",
    ".NNN.",
    "..N.."
  ], { b: "#6c3814", N: "#d89030", n: "#ffd078" });
  rect(15, 14 + n, 3, 1, "#ffc484"); rect(15, 15 + n, 3, 1, "#8c3418");
  // 枝
  rect(3, 18, 17, 2, "#8c5c30"); rect(3, 18, 17, 1, "#c89050");
  px(2, 18, "#e8c080"); px(4, 20, "#62cc58"); px(5, 20, "#3c9438");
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
return animal_indian_giant_squirrel_8bit;
},
function(){
const food_apfelstrudel_slice_8bit = (() => {
  // アップルシュトゥルーデル　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  // 皿
  oval(11.5, 17.5, 9, 3.2, "#ffffff");
  oval(11.5, 18.4, 8, 1.8, "#aac4ec");
  rect(6, 17, 12, 1, "#dce8fc");
  // パイ生地の胴
  oval(13, 12.5, 7.6, 5, "#e8962c");
  oval(13, 10.8, 6.6, 2.8, "#ffc04c");
  line(11, 9, 13, 14, "#b86418"); line(15, 8, 17, 14, "#b86418"); line(18, 10, 19, 14, "#b86418");
  px(12, 9, "#ffe488"); px(16, 9, "#ffe488"); px(19, 11, "#ffe488");
  // 断面の層
  oval(8, 12.5, 5, 5, "#8c4814");
  oval(8, 12.5, 4.2, 4.2, "#ffd878");
  oval(8, 12.5, 3.2, 3.2, "#d8801c");
  oval(8, 12.5, 2.2, 2.2, "#ffc04c");
  px(7, 11, "#b85c10"); px(8, 13, "#b85c10"); px(10, 12, "#ffe488"); px(6, 14, "#ffe488");
  px(7, 13, "#5c1c38"); px(9, 11, "#5c1c38"); px(9, 14, "#5c1c38"); px(6, 11, "#5c1c38");
  // 粉砂糖
  [[10,8],[13,8],[14,10],[17,9],[7,8],[18,12],[12,11],[15,12]].forEach(([x, y], i) => {
    px(x, y, (i * 3 + Math.floor(f / 3)) % 8 < 2 ? "#ffffff" : "#fff0cc");
  });
  glint(16, 11, f % 24 - 2);
  glint(4, 17, (f + 12) % 24);
  // 湯気
  [[9, 0], [14, 1.8], [18, 3.6]].forEach(([x, ph]) => {
    for (let k = 0; k < 4; k++) {
      if ((k - Math.floor(f / 3) + 48 + Math.round(ph)) % 4 > 2) continue;
      dot(x + Math.round(Math.sin(k * 1.4 - f * Math.PI / 12 + ph) * 0.9), 6 - k, "#948cb0");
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
return food_apfelstrudel_slice_8bit;
},
function(){
const copper_coffee_canister_8bit = (() => {
  // 赤銅の珈琲缶　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  const hi = 4 + Math.floor(f / 2) % 24;
  for (let y = 7; y <= 20; y++) {
    for (let x = 3; x <= 14; x++) {
      let c = x < 5 ? "#e8844c" : x < 7 ? "#ffac6c" : x < 11 ? "#d0602c" : x < 13 ? "#a8401c" : "#7c2c18";
      if ((x * 3 + y * 5) % 11 === 0) c = x < 11 ? "#f89858" : "#c45424";
      if (x === hi) c = "#ffd4a8";
      if (x === hi + 1) c = "#ffac6c";
      px(x, y, c);
    }
  }
  rect(3, 18, 12, 1, "#8c3018");
  // 蓋とつまみ
  rect(2, 5, 14, 3, "#e8743c"); rect(3, 5, 12, 1, "#ffc090"); rect(2, 7, 14, 1, "#8c3018");
  rect(7, 3, 4, 2, "#e8b838"); rect(8, 2, 2, 1, "#ffe478"); px(10, 4, "#a87818");
  // 豆の飾り
  oval(8.5, 13, 2.6, 3, "#ffe4a0");
  oval(8.5, 13, 1.6, 2.2, "#6c3418");
  px(9, 11, "#ffe4a0"); px(8, 12, "#e8b878"); px(8, 13, "#e8b878"); px(9, 14, "#e8b878");
  // 掛けた匙
  const s = Math.round(wave(f, 2));
  px(15, 8, "#c89424"); px(16, 8, "#f8d048"); px(17, 8, "#c89424");
  line(17, 9, 17 + s, 15, "#f8d048"); line(18, 9, 18 + s, 15, "#b07c14");
  oval(17.5 + s, 17.3, 2.4, 2.4, "#e8b838");
  oval(17.5 + s, 17, 1.4, 1.2, "#8c5c10");
  px(16 + s, 16, "#fff0a0");
  glint(5, 9, f % 24 - 10);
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
return copper_coffee_canister_8bit;
},
function(){
const fx_violet_rune_chains_8bit = (() => {
  // 紫の魔光鎖　12fps・48コマ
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
  const t = f % 24;
  const pull = t >= 12 && t < 18 ? 1 : 0;
  const glow = Math.floor(f / 3) % 4;
  // 輪と平リンクを交互に連ねる
  const ring = (x, y, lit) => {
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if (!i && !j) continue;
      px(x + i, y + j, lit ? (i + j < 0 ? "#ffffff" : "#e49cff") : (i + j < 0 ? "#d078ff" : i + j > 0 ? "#7418c8" : "#a83cf4"));
    }
    px(x, y, "#2c0c50");
  };
  [[4, 4, 1, 1], [19, 4, -1, 1], [4, 19, 1, -1], [19, 19, -1, -1]].forEach(([x, y, dx, dy], arm) => {
    const ox = x + dx * pull, oy = y + dy * pull;
    px(ox + dx * 2, oy + dy * 2, glow === 1 ? "#ffffff" : "#c060ff");
    ring(ox + dx * 3, oy + dy * 3, glow === 2);
    ring(ox, oy, glow === 3);
  });
  // 中央の封印菱形
  const r = pull || (t >= 18 && t < 21) ? 4 : 3;
  for (let y = 7; y <= 16; y++) {
    for (let x = 7; x <= 16; x++) {
      const d = Math.abs(x - 11.5) + Math.abs(y - 11.5);
      if (d > r + 1) continue;
      px(x, y, d > r ? "#3c0878" : d > r - 1 ? "#f0c8ff" : d > 1.5 ? "#c050ff" : "#ffffff");
    }
  }
  // 光の火花
  [[11, 4], [19, 11], [12, 19], [4, 12]].forEach(([x, y], i) => {
    const u = (f + i * 6) % 24;
    if (u < 8) { dot(x, y, "#8c20e0"); if (u > 2 && u < 6) { dot(x + (i % 2 ? 0 : 1), y + (i % 2 ? 1 : 0), "#c46cff"); } }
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
return fx_violet_rune_chains_8bit;
},
function(){
const street_solar_wifi_tree_8bit = (() => {
  // 太陽光の充電樹　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  // 幹と枝
  line(11, 14, 6, 13, "#c8d0e0"); line(12, 14, 17, 13, "#c8d0e0");
  line(11, 10, 6, 8, "#c8d0e0"); line(12, 10, 17, 8, "#c8d0e0");
  line(11, 8, 8, 4, "#c8d0e0"); line(12, 8, 15, 4, "#c8d0e0");
  rect(11, 7, 2, 12, "#f4f8ff"); rect(12, 7, 1, 12, "#b4bcd0");
  // 葉の形の太陽光パネル6枚
  const leaf = (x, y, flip, i) => {
    const rows = ["..bbbb", ".bLbbb", "bbbLbn", "nnnnn."];
    rows.forEach((row, j) => {
      for (let k = 0; k < 6; k++) {
        const ch = row[flip ? 5 - k : k];
        if (ch === ".") continue;
        let c = ch === "b" ? "#2454c4" : ch === "L" ? "#64a4f4" : "#14286c";
        if ((k + j - Math.floor(f / 2) + i * 4 + 96) % 24 < 2) c = "#bce8ff";
        px(x + k, y + j, c);
      }
    });
  };
  leaf(4, 2, false, 0); leaf(14, 2, true, 1);
  leaf(3, 7, false, 2); leaf(15, 7, true, 3);
  leaf(3, 12, false, 4); leaf(15, 12, true, 5);
  // 頂の発信灯
  const p = Math.floor(f / 6) % 4;
  rect(11, 5, 2, 2, p < 2 ? "#4cf0ff" : "#1c98d8");
  if (p === 1 || p === 2) { dot(11, 3, "#1c98d8"); dot(12, 3, "#1c98d8"); }
  if (p === 2) { dot(10, 1, "#1c98d8"); dot(11, 1, "#4cc8f0"); dot(12, 1, "#4cc8f0"); dot(13, 1, "#1c98d8"); }
  // 台座と充電灯
  rect(7, 18, 10, 3, "#8c94ac"); rect(7, 18, 10, 1, "#d8e0f0");
  const on = wave(f, 3) > 0;
  rect(10, 16, 4, 4, on ? "#40e0ff" : "#1c78c8");
  px(12, 17, "#ffffff"); px(11, 18, "#ffffff");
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
return street_solar_wifi_tree_8bit;
},
function(){
const seebeck_thermocouple_fan_8bit = (() => {
  // ゼーベック熱電ファン　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const cup = (x, main, light, dark, liquid) => {
    rect(x, 14, 7, 7, main);
    rect(x, 14, 7, 1, light); rect(x + 1, 14, 5, 1, liquid);
    rect(x + 1, 16, 1, 4, light); rect(x + 5, 15, 2, 6, dark);
  };
  cup(3, "#e8404c", "#ff9c8c", "#a81c38", "#ff7048");
  cup(14, "#3494e8", "#a4dcff", "#1c5cb0", "#d4f4ff");
  px(17, 17, "#ffffff"); px(16, 17, "#d4f4ff"); px(18, 17, "#d4f4ff"); px(17, 16, "#d4f4ff"); px(17, 18, "#d4f4ff");
  // 金属の脚
  rect(6, 11, 2, 5, "#c4cce0"); rect(16, 11, 2, 5, "#c4cce0");
  rect(6, 11, 5, 2, "#e4ecfa"); rect(13, 11, 5, 2, "#98a4c0");
  rect(10, 10, 4, 4, "#545c7c"); rect(10, 10, 4, 1, "#98a4c0");
  px(11, 12, f % 8 < 4 ? "#5cff8c" : "#2cb460");
  // 回る銀の4枚羽根
  rect(11, 8, 2, 2, "#7c84a0");
  const k = Math.floor(f / 2) % 4;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + k * Math.PI / 8;
    const c = Math.cos(a), d = Math.sin(a);
    line(11.5 + c, 5.5 + d, 11.5 + c * 3.8, 5.5 + d * 3.8, i % 2 ? "#c4d0ec" : "#f4f8ff");
  }
  rect(11, 5, 2, 2, "#e8404c"); px(11, 5, "#ffb0a8");
  // 湯気と冷気
  for (let j = 0; j < 4; j++) {
    if ((j - Math.floor(f / 3) + 48) % 4 === 3) continue;
    dot(4 + Math.round(Math.sin(j * 1.5 - f * Math.PI / 12) * 0.8), 11 - j, "#f0705c");
  }
  [[19, 10, 0], [20, 7, 8], [18, 4, 16]].forEach(([x, y, o]) => {
    const u = (f + o) % 24;
    if (u < 12) { dot(x, y - Math.floor(u / 6), "#38b0f0"); if (u > 3 && u < 9) { dot(x, y - Math.floor(u / 6) - 1, "#90dcff"); } }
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
return seebeck_thermocouple_fan_8bit;
},
function(){
const alpine_krummholz_ridge_8bit = (() => {
  // 這松の尾根　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  // 岩尾根
  for (let x = 2; x <= 20; x++) {
    const top = [16, 15, 14, 13, 12, 12, 11, 12, 12, 11, 12, 13, 13, 14, 13, 14, 15, 16, 17][x - 2];
    for (let y = top; y <= 20; y++) {
      let c = y - top < 2 ? "#c4c4d4" : "#8c8ca4";
      if (y > 17) c = "#6c6a86";
      px(x, y, c);
    }
  }
  line(7, 14, 9, 17, "#4c4866"); line(9, 17, 8, 20, "#4c4866");
  line(15, 16, 13, 20, "#4c4866"); px(11, 15, "#e4e4ee"); px(12, 15, "#e4e4ee"); px(4, 17, "#e4e4ee"); px(17, 18, "#c4c4d4");
  // ねじれた幹
  line(5, 14, 7, 10, "#8c5430"); line(6, 14, 8, 11, "#5c3420"); line(7, 10, 12, 9, "#8c5430");
  // 風になびく枝葉
  const s = wave(f, 4) > 0 ? 1 : 0;
  const clump = (x, y, w) => {
    rect(x + 1, y, w - 2, 1, "#58ac50");
    rect(x, y + 1, w, 1, "#2e8444");
    rect(x + 1, y + 2, w - 1, 1, "#1c5c3c");
    px(x + 2, y, "#94d468"); px(x + 3, y + 1, "#58ac50");
    px(x + w + s, y + 1, "#2e8444"); px(x + w - 1 + s, y, "#58ac50");
  };
  clump(5, 5, 8);
  clump(10, 7, 9);
  clump(3, 8, 7);
  clump(12, 11, 6);
  // 白い霧筋
  [[0, 3, 5], [13, 6, 3], [8, 18, 4]].forEach(([o, y, len], i) => {
    const x = 1 + ((f + o * 2) % 48) * 0.4;
    for (let k = 0; k < len; k++) {
      const xx = Math.round(x) + k;
      if (xx <= 21) dot(xx, i === 2 ? 2 : y + (k > len - 2 ? -1 : 0), "#a4b4d4");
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
return alpine_krummholz_ridge_8bit;
}
]);
