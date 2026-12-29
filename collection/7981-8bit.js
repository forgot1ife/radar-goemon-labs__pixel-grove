window.pixelBatch("7981-8bit",[
function(){
const ceramic_match_striker_8bit = (() => {
  // 陶器のマッチ壺　12fps・48コマ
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

  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#1c1430";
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
  const sway = f % 48 >= 12 && f % 48 < 24 ? 1 : 0;
  // 立ったマッチ
  const sticks = [[9, 11, 6, 6], [11, 11, 11, 4], [13, 11, 16, 6], [10, 11, 8, 8]];
  sticks.forEach(([x0, y0, x1, y1], i) => {
    const dx = i === 1 ? sway : 0;
    line(x0, y0, x1 + dx, y1, "#e8b870");
    rect(x1 - (i === 2 ? 0 : 1) + dx, y1 - 2, 2, 3, "#e02c30");
    px(x1 - (i === 2 ? 0 : 1) + dx, y1 - 2, "#ff8068");
  });
  // 丸い小壺
  oval(11.5, 15, 7.6, 5.2, "#2458c8");
  rect(7, 10, 10, 2, "#3878e0");
  rect(8, 10, 8, 1, "#70a8f8");
  rect(8, 20, 8, 1, "#183078");
  for (let y = 12; y < 20; y++) for (let x = 15; x < 20; x++) {
    if (((x - 11.5) / 7.6) ** 2 + ((y - 15) / 5.2) ** 2 <= 1) px(x, y, "#1c3c98");
  }
  // 素焼きの擦り帯
  for (let x = 5; x <= 18; x++) for (let y = 15; y <= 17; y++) {
    px(x, y, x > 15 ? "#98582c" : (x * 3 + y * 5) % 7 < 2 ? "#a86834" : "#d8985c");
  }
  // 釉薬の照り
  px(7, 12, "#ffffff"); px(6, 13, "#a8d0ff"); px(6, 14, "#a8d0ff");
  const gl = 6 + Math.floor(f / 3) % 12;
  px(gl, 19, "#70a8f8"); px(gl + 1, 19, "#c0e0ff");
  px(gl, 11, "#c0e0ff");
  // マッチ先のきらり
  const t = f % 24;
  if (t < 10) {
    const gx = 11 + sway, gy = 3;
    dot(gx, gy, "#ffffff");
    if (t > 2 && t < 8) {
      dot(gx - 2, gy, "#ffb820"); dot(gx + 2, gy, "#ffb820");
      dot(gx, gy - 1, "#ffb820");
    }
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
return ceramic_match_striker_8bit;
},
function(){
const fx_dandelion_wish_drift_8bit = (() => {
  // 綿毛が舞う癒やしの風　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function back(x, y, c) {
    under.push([Math.round(x), Math.round(y), c]);
  }

  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#3c7870";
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
  // 風の流線
  [[3, 11, 0], [8, 17, 2], [13, 20, 4]].forEach(([x0, y0, ph]) => {
    for (let i = 0; i < 11; i++) {
      if ((i - Math.floor(f / 3) + 48 + ph) % 8 >= 5) continue;
      const x = x0 + i * 0.8, y = y0 - i * 0.65 + Math.sin(i * 0.7 + ph) * 0.8;
      back(x, y, i % 3 ? "#7ccc98" : "#b0e8b8");
    }
  });
  // 六つの綿毛（ふわりと斜め上へ揺れ、くるりと向きを変える）
  [[6, 7], [12, 5], [18, 9], [11, 12], [6, 16], [15, 17]].forEach(([sx, sy], i) => {
    const a = f * Math.PI / 24 + i * 1.05;
    const x = sx + Math.round(Math.sin(a)), y = sy - Math.round(Math.sin(a) + Math.cos(a) * 0.4);
    const turn = Math.floor((f + i * 5) / 6) % 2;
    px(x, y, "#e0f4e8");
    if (turn) {
      px(x - 1, y - 1, "#ffffff"); px(x + 1, y - 1, "#ffffff");
      px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff");
    } else {
      px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y - 2, "#ffffff");
    }
    px(x, y + 1, "#c08840");
  });
  // 温かな光粒
  [[5, 5], [17, 17], [13, 3], [19, 6], [4, 19], [12, 12]].forEach(([x, y], i) => {
    const t = (f + i * 8) % 24;
    if (t < 14) dot(x, y - Math.floor(t / 7), t < 7 ? "#ffc428" : "#ffe478");
    if (t > 3 && t < 9 && i < 2) { dot(x - 1, y, "#ffe478"); dot(x + 1, y, "#ffe478"); }
  });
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
return fx_dandelion_wish_drift_8bit;
},
function(){
const toy_popcorn_popper_walker_8bit = (() => {
  // 玉が跳ねる手押し玩具　12fps・48コマ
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
  // 白い押し棒と赤い持ち手
  line(5, 5, 11, 13, "#ffffff");
  line(6, 5, 12, 13, "#b8c4dc");
  rect(3, 3, 4, 2, "#e83840");
  px(3, 3, "#ff8878");
  // 透明ドーム
  const dome = [[11, 16], [9, 18], [8, 19], [8, 19], [8, 19], [8, 19]];
  dome.forEach(([a, b], j) => {
    for (let x = a; x <= b; x++) px(x, 9 + j, "#d4f4ff");
    px(b, 9 + j, "#8cc8e8");
  });
  px(10, 10, "#ffffff"); px(9, 11, "#ffffff"); px(9, 12, "#ffffff");
  rect(12, 8, 4, 1, "#e83840");
  // 跳ねる玉
  [[9, "#e83840", "#ff9088", 0, 12], [12, "#2868e0", "#80b0ff", 5, 16], [15, "#ffc820", "#fff090", 10, 12], [17, "#38b848", "#98f098", 3, 16]].forEach(([x, c, h, ph, per]) => {
    const p = ((f + ph) % per) / per;
    const y = 13 - Math.round(4 * p * (1 - p) * (x > 10 && x < 16 ? 3 : 2));
    rect(x, y, 2, 2, c);
    px(x, y, h);
  });
  // 台と車輪
  rect(7, 15, 14, 2, "#e83840");
  rect(7, 15, 14, 1, "#ff7868");
  const a = Math.floor(f / 3) % 4;
  [9, 17].forEach((cx) => {
    rect(cx - 1, 17, 4, 4, "#2868d8");
    px(cx - 1, 17, ""); px(cx + 2, 17, ""); px(cx - 1, 20, ""); px(cx + 2, 20, "");
    const q = [[0, 0], [1, 0], [1, 1], [0, 1]];
    q.forEach(([i, j]) => px(cx + i, 18 + j, "#88c0ff"));
    px(cx + q[a][0], 18 + q[a][1], "#ffe040");
  });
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
return toy_popcorn_popper_walker_8bit;
},
function(){
const orient_control_flag_8bit = (() => {
  // オリエンテーリングの旗　12fps・48コマ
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
  // 白い支柱
  rect(11, 3, 2, 17, "#f4f4fc");
  rect(12, 3, 1, 17, "#b4bcd4");
  rect(11, 3, 2, 2, "#ffc830");
  // 三角柱の紅白布（二面）
  for (let x = 4; x <= 19; x++) {
    const side = x < 12 ? 0 : 1;
    const amp = Math.abs(x - 11.5) / 8;
    const dy = Math.round(Math.sin(f * Math.PI / 12 - x * 0.45) * amp * 1.2);
    const u = side ? x - 12 : x - 4;
    const top = 6 + (side ? Math.floor(u / 4) : 1 - Math.floor(u / 4));
    for (let y = top; y < top + 9; y++) {
      const white = (y - top) < 8 - u;
      px(x, y + dy, white ? (side ? "#d4dcf0" : "#ffffff") : (side ? "#c01c30" : "#f43c38"));
    }
    px(x, top + dy, side ? "#902030" : "#ff8070");
  }
  rect(11, 5, 2, 11, "#8088a8");
  rect(11, 5, 1, 11, "#c8d0e4");
  // 下げたパンチ具
  const sw = f % 24 < 12 ? 0 : 1;
  line(12, 15, 15 + sw, 17, "#505870");
  rect(14 + sw, 17, 3, 2, "#f89020");
  px(14 + sw, 17, "#ffc860");
  // 草地
  rect(7, 20, 11, 1, "#38983c");
  px(8, 19, "#68c848"); px(10, 19, "#68c848"); px(13, 19, "#68c848");
  // 風と舞う葉
  const lx = 15 + Math.floor(f / 8) % 5;
  dot(lx, 4 + Math.floor(f / 6) % 2, "#38a848");
  dot(lx - 1, 4, "#70c858");
  if (f % 24 < 14) { dot(3, 18, "#88b8e0"); dot(4, 18, "#88b8e0"); dot(5, 17, "#88b8e0"); }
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
return orient_control_flag_8bit;
},
function(){
const knitted_fingerless_mitts_8bit = (() => {
  // 北欧柄の指なし手袋　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#2c1420";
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
  const a = Math.round((1 - Math.cos(f * Math.PI / 12)) / 2);
  const b = Math.round((1 - Math.cos((f - 5) * Math.PI / 12)) / 2);
  function mitt(x, y, flip) {
    const rows = [
      ".S.S.S..",
      ".S.S.S..",
      "RRRRRRR.",
      "RRRWRRR.",
      "RWRWRWR.",
      "RRWWWRRT",
      "RWWRWWRt",
      "RRWWWRRr",
      "RWRWRWR.",
      "RRRWRRR.",
      ".WRWRWR.",
      ".RRRRRr.",
      ".WRWRWr.",
      ".rrrrrr."
    ];
    const pal = { R: "#dc2838", r: "#981830", W: "#fff4f0", S: "#ffcca4", T: "#ffcca4", t: "#dc2838" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + (flip ? 7 - i : i), y + j, pal[row[i]]);
    });
    for (let i = 1; i < 6; i += 2) px(x + (flip ? 7 - i : i), y, "#ffe4c8");
  }
  mitt(3, 5 + a, false);
  mitt(13, 6 - b, true);
  // 編み目を渡る温かな光
  const gy = 8 + Math.floor(f / 2) % 12;
  for (let x = 3; x <= 20; x++) {
    const i = gy * S + x;
    if (g[i] === "#dc2838") g[i] = "#ff6468";
  }
  // 温もりのハート
  const s = f % 16 < 8;
  const hy = 3 + (s ? 0 : 1);
  dot(10, hy, "#ff5890"); dot(12, hy, "#ff5890");
  dot(10, hy + 1, "#ff5890"); dot(11, hy + 1, "#ff88b0"); dot(12, hy + 1, "#ff5890");
  dot(11, hy + 2, "#d83870");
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
return knitted_fingerless_mitts_8bit;
},
function(){
const chrysanthemum_flower_tea_8bit = (() => {
  // 菊花茶　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#2c2440";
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
  // 木の茶托
  rect(4, 19, 16, 1, "#c07838");
  rect(6, 20, 12, 1, "#804420");
  // ガラス湯呑み
  const cup = [[4, 19], [4, 19], [4, 19], [4, 19], [4, 19], [4, 19], [5, 18], [6, 17], [7, 16]];
  cup.forEach(([a, b], j) => {
    for (let x = a; x <= b; x++) px(x, 10 + j, j < 2 ? "#dcf6ff" : "#f8dc60");
    px(a, 10 + j, "#c8f0ff");
    px(b, 10 + j, "#78b8dc");
  });
  rect(5, 10, 14, 1, "#ffffff");
  rect(5, 12, 14, 1, "#fff4a8");
  rect(8, 17, 8, 1, "#e0b038");
  // 三輪の菊
  [[7, 15, 0], [12, 14, 2], [16, 15, 4]].forEach(([x, y, ph]) => {
    const dy = Math.round(Math.sin(f * Math.PI / 12 + ph) * 0.8);
    const open = Math.floor((f + ph * 4) / 8) % 2;
    const c = "#ff9c10";
    px(x - 1, y + dy, c); px(x + 1, y + dy, c); px(x, y - 1 + dy, c); px(x, y + 1 + dy, c);
    if (open) { px(x - 1, y - 1 + dy, c); px(x + 1, y + 1 + dy, c); }
    else { px(x + 1, y - 1 + dy, c); px(x - 1, y + 1 + dy, c); }
    px(x, y + dy, "#c85808");
  });
  px(5, 13, "#ffffff"); px(5, 14, "#ffffff"); px(6, 16, "#ffffff");
  // 淡い湯気
  [8, 12, 15].forEach((x, i) => {
    for (let k = 0; k < 6; k++) {
      if ((k - Math.floor(f / 3) + i * 3 + 48) % 8 >= 5) continue;
      dot(x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + i) * 0.9), 8 - k, k < 3 ? "#8898c0" : "#a8b8d8");
    }
  });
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
return chrysanthemum_flower_tea_8bit;
},
function(){
const brass_crescent_hairpin_8bit = (() => {
  // 三日月の真鍮かんざし　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#2c1820";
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
  // かんざしの軸
  line(3, 20, 9, 13, "#e8a828");
  line(4, 20, 10, 13, "#a86c18");
  px(3, 20, "#fff0a0");
  // 上向きの三日月
  for (let y = 3; y <= 15; y++) for (let x = 6; x <= 20; x++) {
    const d = (x - 13) ** 2 + (y - 8.6) ** 2;
    const cut = (x - 13.6) ** 2 + (y - 5) ** 2;
    if (d <= 40 && cut > 31) px(x, y, d > 29 ? "#d08c18" : cut < 44 ? "#fff098" : "#ffc830");
  }
  rect(9, 12, 2, 2, "#f06098");
  px(9, 12, "#ffc0d8");
  // 揺れる星鎖
  const s = Math.sin(f * Math.PI / 12);
  function chain(x, y, len, sw, shine) {
    for (let i = 0; i < len; i++) dot(x + Math.round(sw * i / len), y + i, i % 2 ? "#a86c18" : "#f0b830");
    const sx = x + Math.round(sw), sy = y + len + 1;
    px(sx, sy, shine ? "#ffffff" : "#fff098");
    px(sx - 1, sy, "#ffc830"); px(sx + 1, sy, "#ffc830");
    px(sx, sy - 1, "#ffc830"); px(sx, sy + 1, "#e09820");
  }
  chain(13, 16, 2, s * 1.4, f % 24 < 8);
  chain(18, 14, 2, Math.sin(f * Math.PI / 12 - 1) * 1.2, f % 24 >= 12 && f % 24 < 20);
  if (f % 24 < 10) {
    dot(19, 4, "#ffb820");
    if (f % 24 > 2 && f % 24 < 8) { dot(18, 4, "#ffb820"); dot(20, 4, "#ffb820"); dot(19, 3, "#ffb820"); dot(19, 5, "#ffb820"); }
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
return brass_crescent_hairpin_8bit;
},
function(){
const dragonfly_wing_foil_8bit = (() => {
  // 虹色の羽根膜素材　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#241c50";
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
  const colors = ["#a890ff", "#70c0ff", "#60e8e0", "#90f4b0", "#d8fa98", "#90f4b0", "#60e8e0", "#70c0ff"];
  const tremble = f % 48 < 16 ? (f % 4 < 2 ? 0 : 0.05) : 0;
  function wing(cx, cy, ang, long, wide, shift) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      const u = (x - cx) * ca + (y - cy) * sa;
      const v = -(x - cx) * sa + (y - cy) * ca;
      if ((u / long) ** 2 + (v / wide) ** 2 > 1) continue;
      let c = colors[(Math.floor((u + v * 1.5) / 2) + Math.floor(f / 6) + shift + 64) % 8];
      if (Math.abs(v) < 0.55) c = "#e0a020";
      else if (Math.abs((u - Math.abs(v) * 1.4 + 40) % 4) < 0.6) c = "#ffe070";
      px(x, y, c);
    }
  }
  wing(7.9, 11.6, -1.2 - tremble, 8.0, 2.7, 0);
  wing(12.4, 16.4, -0.34 + tremble, 7.6, 2.7, 3);
  line(4, 20, 7, 17, "#c88818");
  rect(5, 17, 3, 3, "#ffc830");
  px(5, 17, "#fff0a0");
  const t = f % 24;
  if (t < 8) { dot(17, 5, "#8870e8"); if (t > 2 && t < 6) { dot(16, 5, "#8870e8"); dot(18, 5, "#8870e8"); dot(17, 4, "#8870e8"); dot(17, 6, "#8870e8"); } }
  else if (t < 16) { dot(19, 9, "#38b8c8"); dot(3, 12, "#38b8c8"); }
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
return dragonfly_wing_foil_8bit;
},
function(){
const waterphone_metal_bowl_8bit = (() => {
  // 水鳴楽器ウォーターフォン　12fps・48コマ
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

  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#1c1c38";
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
  // 放射状の金属棒
  [[4, 8, -1, 0], [7, 5, -1, 2], [16, 7, 1, 4], [19, 10, 1, 1]].forEach(([x, y, dir, ph]) => {
    const sw = Math.round(Math.sin(f * Math.PI / 6 + ph) * 0.7);
    line(x - dir, 16, x + sw, y, "#98a8c8");
    px(x + sw, y, "#ffd848");
  });
  // 円盤型の金属ボウル
  oval(11.5, 16.5, 8.6, 3.8, "#7888a8");
  oval(11.5, 15.5, 8.6, 2.8, "#c8d8f0");
  oval(11.5, 15.3, 6.2, 1.8, "#98a8c8");
  line(6, 14, 9, 13, "#ffffff");
  rect(8, 19, 8, 1, "#505878");
  px(5, 17, "#e8f0ff"); px(6, 18, "#e8f0ff");
  // 中央の円筒首
  rect(10, 5, 4, 11, "#c0cce4");
  rect(10, 5, 1, 11, "#ffffff");
  rect(13, 5, 1, 11, "#68789c");
  rect(10, 4, 4, 2, "#e8f0ff");
  rect(11, 4, 2, 1, "#343c60");
  rect(10, 13, 4, 1, "#e0a830");
  // 手前の短い棒
  [[5, 13], [17, 12]].forEach(([x, y]) => { line(x, 17, x, y, "#e0e8f8"); px(x, y, "#ffd848"); });
  // 蒼い音波紋
  const r = Math.floor(f / 4) % 3;
  [[-1, 8], [1, 15]].forEach(([d, x]) => {
    const ax = x + d * r;
    dot(ax, 2 + r, "#3898f0");
    dot(ax + d, 3 + r, "#3898f0");
    dot(ax + d, 4 + r, "#70c8ff");
  });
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
return waterphone_metal_bowl_8bit;
},
function(){
const train_departure_flap_board_8bit = (() => {
  // 駅の反転フラップ表示板　12fps・48コマ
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

  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#14101c";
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
  // 吊り金具
  rect(6, 3, 2, 4, "#8890a8");
  rect(16, 3, 2, 4, "#8890a8");
  rect(5, 3, 4, 1, "#c0c8dc");
  rect(15, 3, 4, 1, "#c0c8dc");
  // 黒い金属枠
  rect(3, 6, 18, 14, "#404458");
  rect(3, 6, 18, 1, "#7880a0");
  rect(4, 7, 16, 12, "#181824");
  const cols = ["#f04038", "#ffc028", "#2890e8", "#f4f4f8", "#38b858"];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const x = 4 + c * 4, y = 8 + r * 6;
    const t = f + c * 3 + r * 5;
    const i = Math.floor(t / 12) + c * 2 + r;
    const now = cols[i % 4], next = cols[(i + 1) % 4];
    const ph = t % 12;
    const top = ph >= 8 ? next : now;
    rect(x, y, 3, 2, top);
    rect(x, y + 3, 3, 2, ph >= 11 ? next : now);
    rect(x, y + 2, 3, 1, "#181824");
    // 回転中の羽根板
    if (ph === 8) rect(x, y + 1, 3, 1, "#c8ccdc");
    else if (ph === 9) rect(x, y + 2, 3, 1, "#ffffff");
    else if (ph === 10) rect(x, y + 3, 3, 1, "#c8ccdc");
  }
  px(3, 19, "#c0c8dc"); px(20, 19, "#c0c8dc");
  px(12, 19, f % 16 < 8 ? "#ffd840" : "#806820");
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
return train_departure_flap_board_8bit;
}
]);
