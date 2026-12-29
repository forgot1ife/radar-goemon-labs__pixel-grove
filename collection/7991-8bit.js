window.pixelBatch("7991-8bit",[
function(){
const wind_sculpted_sastrugi_8bit = (() => {
  // 風紋の雪丘　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#1c3058";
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
  const crest = [11, 10, 8, 9, 11, 10, 9, 7, 8, 10, 10, 9, 7, 6, 8, 10, 9, 10];
  crest.forEach((top, i) => {
    const x = 3 + i;
    for (let y = top; y <= 15; y++) px(x, y, y === top ? "#ffffff" : "#e4f0ff");
    for (let y = 16; y <= 19; y++) px(x, y, y === 16 ? "#a0c4f0" : y === 19 ? "#40689c" : "#5c88cc");
  });
  // 鋭い風紋（白い尾根と青い影）
  [[3, 14, 9, 10], [8, 15, 17, 9], [14, 15, 20, 12]].forEach(([x0, y0, x1, y1]) => {
    line(x0, y0, x1, y1, "#ffffff");
    line(x0 + 1, y0, x1, y1 + 1, "#5c90dc");
  });
  px(3, 19, ""); px(20, 19, "");
  // 地吹雪の粒
  [[0, 4], [5, 7], [9, 3], [13, 5], [3, 11], [15, 13]].forEach(([o, y], i) => {
    const x = 3 + (Math.floor(f * 3 / 8) + o) % 18;
    const c = y > 8 ? "#ffffff" : "#6c9cd8";
    dot(x, y + (i % 2 ? Math.floor(f / 6) % 2 : 0), c);
    if (x > 3) dot(x - 1, y + (i % 2 ? Math.floor(f / 6) % 2 : 0), y > 8 ? "#d8ecff" : "#98c0ec");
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
return wind_sculpted_sastrugi_8bit;
},
function(){
const bg_subterranean_crystal_bridge_8bit = (() => {
  // 水晶の地底石橋　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#100c24";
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
  // 洞窟
  rect(3, 3, 18, 18, "#1c2458");
  px(3, 3, ""); px(20, 3, ""); px(3, 20, ""); px(20, 20, "");
  rect(3, 3, 18, 2, "#3c2c5c");
  rect(3, 5, 2, 16, "#3c2c5c");
  rect(19, 5, 2, 16, "#3c2c5c");
  rect(5, 17, 14, 4, "#0c1434");
  rect(9, 8, 6, 4, "#28387c");
  const p = Math.floor(f / 6) % 8;
  const glow = p < 3 ? "#58d8ff" : p < 4 || p > 6 ? "#a8f0ff" : "#e8ffff";
  const alt = p < 3 || p > 6 ? "#c0f4ff" : "#48b8f0";
  // 天井の水晶
  [[5, 4], [9, 2], [12, 3], [16, 5]].forEach(([x, h], i) => {
    const c = i % 2 ? alt : glow;
    rect(x, 4, 3, h - 1, c);
    rect(x + 2, 4, 1, h - 1, "#2878d0");
    px(x + 1, 3 + h, c);
    px(x, 4, "#ffffff");
  });
  // 崖の水晶
  line(3, 12, 6, 8, glow); line(4, 12, 7, 9, "#2890e0");
  line(20, 11, 17, 7, alt); line(19, 11, 16, 8, "#2890e0");
  // 細い石橋とアーチ
  rect(3, 13, 18, 2, "#a498c4");
  rect(3, 13, 18, 1, "#e0d4f4");
  for (const x of [4, 8, 12, 16]) { px(x, 12, "#c8bce0"); px(x, 14, "#6c5c94"); }
  for (let x = 3; x <= 20; x++) {
    const depth = Math.abs(x - 11.5);
    const h = depth > 7 ? 4 : depth > 5 ? 2 : depth > 3 ? 1 : 0;
    for (let k = 0; k < h; k++) px(x, 15 + k, k === h - 1 ? "#54447c" : "#7c6ca4");
  }
  rect(7, 19, 3, 1, "#38a8f0"); rect(14, 19, 3, 1, "#2878d0");
  px(8, 18, alt); px(15, 18, glow);
  // 舞い落ちる光の粉
  [[7, 0], [11, 10], [14, 4], [17, 15], [9, 18]].forEach(([x, o], i) => {
    const y = 7 + (Math.floor(f / 2) + o) % 12;
    if (y !== 14 && y !== 15) dot(x + (i % 2 ? Math.floor(f / 8) % 2 : 0), y, "#d8fcff");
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
return bg_subterranean_crystal_bridge_8bit;
},
function(){
const card_shuffler_hand_8bit = (() => {
  // リフルシャッフル　12fps・48コマ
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
  // 左右の手と札束
  function side(flip) {
    const X = (x) => flip ? 23 - x : x;
    const put = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X(x + i), y + j, c); };
    put(3, 16, 4, 5, "#2c4088");
    put(3, 16, 4, 1, "#ffffff");
    put(3, 12, 3, 4, "#ffc8a0");
    put(3, 15, 3, 1, "#d8906c");
    for (let k = 0; k < 4; k++) {
      put(5 + Math.floor(k / 2), 6 + k * 2, 4, 1, "#e82c3c");
      put(5 + Math.floor(k / 2), 7 + k * 2, 4, 1, "#ffffff");
    }
    put(6, 8, 2, 1, "#ffd0d0");
    put(4, 8, 2, 2, "#ffc8a0");
    put(5, 8, 1, 1, "#ffe4cc");
  }
  side(false);
  side(true);
  // 中央に重なる山
  for (let k = 0; k < 5; k++) rect(9, 16 + k, 6, 1, k % 2 ? "#ffffff" : "#c01c30");
  // 交互にアーチを描いて落ちる札
  for (let i = 0; i < 3; i++) {
    const p = ((f + i * 8) % 24) / 24;
    const flip = Math.floor((f + i * 8) / 24) % 2 === 1;
    const fromX = flip ? 14 : 6;
    const x = Math.round(fromX + (10 - fromX) * p);
    const y = Math.round(5 + p * p * 10 - Math.sin(p * Math.PI) * 2);
    rect(x, y, 4, 3, "#ffffff");
    rect(x + 1, y + 1, 2, 1, "#e82c3c");
    px(x, y + 2, "#b8c0d8"); px(x + 3, y + 2, "#b8c0d8");
  }
  if (f % 8 < 4) { dot(12, 2, "#68b8f0"); dot(9, 3, "#68b8f0"); }
  else { dot(11, 2, "#68b8f0"); dot(14, 3, "#68b8f0"); }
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
return card_shuffler_hand_8bit;
},
function(){
const folding_mini_washer_8bit = (() => {
  // 折りたたみ小型洗濯機　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#1c2448";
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
  // 蛇腹の胴
  const bands = [[3, 20, "#60d0e8"], [4, 19, "#e8f8ff"], [3, 20, "#60d0e8"], [4, 19, "#e8f8ff"], [3, 20, "#60d0e8"], [4, 19, "#c8e4f4"], [5, 18, "#3898c8"]];
  bands.forEach(([a, b, c], j) => {
    for (let x = a; x <= b; x++) px(x, 12 + j, x >= b - 2 ? (c === "#60d0e8" ? "#2c9cc0" : c === "#3898c8" ? "#247098" : "#a8c4dc") : c);
  });
  rect(5, 19, 3, 2, "#8894b0");
  rect(16, 19, 3, 2, "#8894b0");
  rect(10, 16, 4, 2, "#ffffff");
  px(11, 16, f % 16 < 8 ? "#38e878" : "#187848");
  // 縁と水面
  oval(11.5, 9.5, 8.8, 3.9, "#f4fcff");
  oval(11.5, 9.5, 7.4, 2.8, "#1868d8");
  // 渦巻く水流と泡
  const a = f * Math.PI / 12;
  for (let k = 0; k < 16; k++) {
    const t = k * 0.55 + a;
    const r = 1.2 + k * 0.36;
    px(11.5 + Math.cos(t) * r, 9.5 + Math.sin(t) * r * 0.36, k % 5 < 2 ? "#ffffff" : "#68c0ff");
  }
  for (let k = 0; k < 3; k++) {
    const t = a + k * Math.PI * 2 / 3;
    px(11.5 + Math.cos(t) * 5.5, 9.5 + Math.sin(t) * 2, "#e8fcff");
  }
  // 浮かぶシャボン
  [[6, 0], [15, 8], [18, 16]].forEach(([x, o]) => {
    const t = (f + o) % 24;
    const y = 5 - Math.floor(t / 8);
    dot(x, y, "#3898e8"); dot(x + 1, y, "#90d0ff");
    if (t < 16) { dot(x, y + 1, "#90d0ff"); dot(x + 1, y + 1, "#3898e8"); }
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
return folding_mini_washer_8bit;
},
function(){
const envelope_moistener_roller_8bit = (() => {
  // 封筒の糊ぬらしローラー　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#1c2040";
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
  // 透明な小瓶
  rect(7, 9, 5, 2, "#b0bccc");
  rect(5, 11, 9, 10, "#dcf4ff");
  px(5, 11, ""); px(13, 11, ""); px(5, 20, ""); px(13, 20, "");
  rect(5, 14, 9, 6, "#68c4f4");
  rect(6, 14, 7, 1, "#c0ecff");
  rect(12, 15, 2, 5, "#3894d8");
  rect(6, 12, 1, 7, "#ffffff");
  px(9, 18 - Math.floor(f / 6) % 4, "#e8fcff");
  // 回る青いスポンジローラー
  rect(5, 4, 9, 5, "#2c78e0");
  for (let y = 4; y < 9; y++) {
    const k = (y - Math.floor(f / 3) + 48) % 3;
    rect(5, y, 9, 1, k === 0 ? "#70b8ff" : k === 1 ? "#2c78e0" : "#1c54b0");
  }
  for (const [x, y] of [[7, 5], [11, 6], [9, 7]]) px(x, 4 + (y - 4 + Math.floor(f / 3)) % 5, "#b8e0ff");
  rect(3, 5, 2, 3, "#ffc830");
  rect(14, 5, 2, 3, "#ffc830");
  px(3, 5, "#fff0a0"); px(14, 5, "#fff0a0");
  // 封筒
  rect(13, 15, 8, 6, "#f8dc98");
  line(13, 15, 16, 18, "#c89850");
  line(20, 15, 17, 18, "#c89850");
  rect(16, 18, 2, 1, "#e85048");
  // きらりと落ちる雫
  const t = f % 24;
  if (t < 18) {
    const y = 8 + Math.floor(t * t / 72);
    dot(17, y, "#3898f0");
    dot(17, y + 1, "#68c4ff"); dot(18, y + 1, "#2878d0");
    if (t < 8) { dot(18, 5, "#68c4ff"); dot(19, 4, "#68c4ff"); dot(19, 6, "#68c4ff"); dot(20, 5, "#68c4ff"); }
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
return envelope_moistener_roller_8bit;
},
function(){
const wall_mounted_drop_desk_8bit = (() => {
  // 壁掛けの折りたたみ机　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#28141c";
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
  const t = f % 48;
  const o = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 34 ? 1 : t < 44 ? (44 - t) / 10 : 0;
  // 壁掛けボックスと中の棚
  rect(4, 3, 16, 13, "#c88040");
  rect(4, 3, 16, 1, "#f0b468");
  rect(19, 4, 1, 12, "#8c5028");
  rect(6, 5, 12, 10, "#5c3020");
  rect(6, 9, 12, 1, "#e0a058");
  rect(12, 5, 1, 4, "#e0a058");
  rect(7, 6, 1, 3, "#e84040"); rect(8, 5, 1, 4, "#3888e0"); rect(9, 6, 1, 3, "#48b860");
  rect(14, 7, 3, 2, "#f4f0e0"); px(15, 6, "#58c060");
  rect(8, 12, 3, 3, "#f4c848"); px(11, 13, "#f4c848");
  rect(14, 13, 4, 2, "#f8f4e8"); line(16, 12, 18, 10, "#78a8e8");
  // 前面板が手前に開く
  const top = Math.round(4 + o * 10);
  if (top < 14) {
    rect(5, top, 14, 16 - top, "#e8a458");
    rect(5, top, 14, 1, "#ffd090");
    rect(5, 15, 14, 1, "#a86430");
    if (top < 9) {
      rect(7, top + 2, 10, 1, "#a86430");
      rect(7, 13, 10, 1, "#ffc880");
      rect(7, top + 2, 1, 12 - top, "#a86430");
      rect(16, top + 3, 1, 11 - top, "#ffc880");
      rect(11, top + 3, 2, 2, "#ffe040");
      px(11, top + 3, "#ffffff");
      rect(9, 11, 6, 1, "#c88040");
      px(6, 15, "#687088"); px(17, 15, "#687088");
    }
  } else {
    rect(4, 15, 16, 1, "#f8c478");
    rect(3, 16, 18, 1, "#ffd898");
    rect(3, 17, 18, 1, "#a86430");
    rect(11, 17, 2, 1, "#ffd840");
  }
  // 支えの金具
  line(5, 17, 7, 20, "#8c5028");
  line(18, 17, 16, 20, "#8c5028");
  if (o === 1 && t < 26) { dot(21, 13, "#ffb820"); dot(2, 13, "#ffb820"); }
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
return wall_mounted_drop_desk_8bit;
},
function(){
const broadcast_field_monitor_8bit = (() => {
  // 撮影現場の日除け付きモニター　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#0c0c18";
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
  // 三方を囲む黒い日除け
  art(3, 5, [
    "HHHHHHHHHHHHHHHHHH",
    "HhhhhhhhhhhhhhhhhH",
    "Hh..............hH"
  ], { H: "#585c78", h: "#2c2e44" });
  rect(3, 8, 3, 9, "#383a54");
  rect(18, 8, 3, 9, "#24253a");
  rect(4, 8, 1, 8, "#585c78");
  rect(6, 8, 12, 10, "#14141f");
  // 色帯バー
  const bars = ["#f4f4f4", "#f8e030", "#30d8e8", "#38d048", "#e848c8", "#f03838"];
  bars.forEach((c, i) => {
    rect(6 + i * 2, 8, 2, 7, c);
    rect(6 + i * 2, 15, 2, 1, bars[5 - i]);
  });
  const sy = 8 + Math.floor(f / 3) % 8;
  for (let x = 6; x < 18; x++) if (x % 2 === 0) px(x, sy, "#ffffff");
  rect(6, 16, 12, 1, "#404460");
  px(7 + Math.floor(f / 4) % 10, 16, "#48f078");
  rect(3, 17, 18, 1, "#484c68");
  // 台座
  rect(10, 18, 4, 2, "#70748c");
  rect(7, 20, 10, 1, "#9498b0");
  // 収録ランプ
  const on = f % 24 < 14;
  rect(11, 3, 2, 2, on ? "#ff2828" : "#781820");
  if (on) { px(11, 3, "#ffb0a0"); dot(9, 3, "#ff4848"); dot(14, 3, "#ff4848"); }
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
return broadcast_field_monitor_8bit;
},
function(){
const kepler_ellipse_orbit_8bit = (() => {
  // ケプラーの楕円軌道模型　12fps・48コマ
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
  const cx = 11.5, cy = 10, A = 7.8, B = 5.8;
  // 台座
  rect(11, 16, 2, 3, "#c88c20");
  rect(8, 19, 8, 1, "#ffc838");
  rect(6, 20, 12, 1, "#a86c18");
  // 楕円リング
  for (let i = 0; i < 72; i++) {
    const t = i * Math.PI / 36;
    px(cx + Math.cos(t) * A, cy + Math.sin(t) * B, Math.sin(t) < 0 ? "#ffd458" : "#d89820");
  }
  // 焦点の太陽
  const sx = 7, sy = 10;
  rect(sx - 1, sy - 1, 3, 3, "#ffc020");
  px(sx - 1, sy - 1, "#fff0a0"); px(sx, sy, "#ffe858"); px(sx + 1, sy + 1, "#f08010");
  const ray = f % 12 < 6 ? [[-2, 0], [2, 0], [0, -2], [0, 2]] : [[-2, -2], [2, -2], [-2, 2], [2, 2]];
  ray.forEach(([i, j]) => dot(sx + i, sy + j, "#ff9c10"));
  dot(16, 10, "#7880a8");
  // ケプラーの法則どおりの速さで周回（太陽側で速い）
  const pos = (ff) => {
    const M = ((ff % 48) + 48) % 48 / 48 * Math.PI * 2;
    let E = M;
    for (let k = 0; k < 12; k++) E -= (E - 0.6 * Math.sin(E) - M) / (1 - 0.6 * Math.cos(E));
    return [Math.round(cx - Math.cos(E) * A), Math.round(cy - Math.sin(E) * B)];
  };
  for (let k = 3; k >= 1; k--) {
    const [x, y] = pos(f + 34 - k * 2);
    dot(x, y, k === 1 ? "#68d8ff" : "#4890d8");
  }
  const [x, y] = pos(f + 34);
  rect(x - 1, y - 1, 3, 3, "#2878e0");
  px(x - 1, y - 1, "#b0e8ff"); px(x, y, "#48b0f8"); px(x + 1, y + 1, "#184898"); px(x, y - 1, "#48d878");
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
return kepler_ellipse_orbit_8bit;
},
function(){
const scapula_wing_bone_8bit = (() => {
  // 翼のように動く肩甲骨　12fps・48コマ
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = "#2c1c30";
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
  const t = f % 48;
  const w = t < 6 ? 0 : t < 40 ? (1 - Math.cos((t - 6) / 34 * Math.PI * 2)) / 2 : 0;
  const a = w * 0.36;
  // 肋骨の影
  line(9, 18, 5, 20, "#8c6c98");
  line(14, 18, 18, 20, "#8c6c98");
  // 背骨
  for (let y = 3; y <= 19; y += 3) {
    rect(10, y, 4, 2, "#e8d0a8");
    rect(10, y, 3, 1, "#fff4dc");
    rect(11, y + 2, 2, 1, "#a88060");
  }
  // 左右の逆三角形の骨
  const base = [[8, 6], [3.6, 5.6], [3.2, 8.6], [6.8, 17], [8, 13]];
  const pts = base.map(([x, y]) => {
    const dx = x - 9.5, dy = y - 7;
    return [9.5 + dx * Math.cos(a) - dy * Math.sin(a) * 0.8, 7 + dx * Math.sin(a) * 0.5 + dy * Math.cos(a)];
  });
  const inside = (x, y) => {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  for (let y = 3; y <= 19; y++) for (let x = 3; x <= 9; x++) {
    if (!inside(x, y + 0.2)) continue;
    px(x, y, "#fffaf0");
    px(23 - x, y, "#f0e0c4");
  }
  // 輪郭の締めと肩甲棘
  pts.forEach(([x0, y0], i) => {
    const [x1, y1] = pts[(i + 1) % pts.length];
    line(x0, y0, x1, y1, "#c8a47c");
    line(23 - x0, y0, 23 - x1, y1, "#c8a47c");
  });
  line(pts[2][0] + 0.6, pts[2][1], 8.4, 9, "#a88060");
  line(23 - pts[2][0] - 0.6, pts[2][1], 14.6, 9, "#a88060");
  px(pts[1][0] + 1, pts[1][1] + 1, "#ffffff");
  px(23 - pts[1][0] - 1, pts[1][1] + 1, "#ffffff");
  if (w > 0.6) { dot(3, 18, "#58a8f0"); dot(2, 17, "#58a8f0"); dot(20, 18, "#58a8f0"); dot(21, 17, "#58a8f0"); }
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
return scapula_wing_bone_8bit;
},
function(){
const vaccine_vial_carrier_8bit = (() => {
  // 保冷ワクチン運搬箱　12fps・48コマ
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
  // 開いた蓋
  rect(3, 3, 18, 10, "#58a8f0");
  rect(3, 3, 18, 1, "#b0dcff");
  rect(4, 5, 16, 8, "#143470");
  // 六本の薬瓶
  const labels = ["#38c878", "#f8b828", "#e85890", "#a070e8", "#f86038", "#38c878"];
  labels.forEach((label, i) => {
    const vx = 4 + i * 3 - (i === 5 ? 1 : 0), vy = 7;
    rect(vx, vy, 2, 1, "#ffffff");
    rect(vx, vy + 1, 2, 1, "#98a4bc");
    rect(vx, vy + 2, 2, 4, "#c8f0ff");
    rect(vx, vy + 3, 2, 2, label);
    if (Math.floor(f / 4) % 12 === i * 2) {
      dot(vx, vy, "#ffffff"); dot(vx, vy - 1, "#ffffff"); dot(vx, vy - 2, "#c8f0ff");
      dot(vx - 1, vy - 1, "#c8f0ff"); dot(vx + 1, vy - 1, "#c8f0ff");
    }
  });
  // 青い断熱ボックス
  rect(3, 13, 18, 7, "#2878d8");
  rect(3, 13, 18, 1, "#90d0ff");
  rect(17, 14, 4, 6, "#1c58a8");
  rect(3, 20, 18, 1, "#143c78");
  [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-2, -2], [2, -2], [-2, 2], [2, 2], [-1, -1], [1, 1], [1, -1], [-1, 1]].forEach(([i, j]) => px(11 + i, 17 + j, "#ffffff"));
  // 縁からあふれる冷気
  [[3, 0], [8, 9], [14, 4], [19, 14]].forEach(([x, o]) => {
    const t = (f + o) % 24;
    const y = 13 + Math.floor(t / 8);
    const d = x < 11 ? -Math.floor(t / 12) : Math.floor(t / 12);
    dot(x + d, y, "#ffffff"); dot(x + d + 1, y, "#d8f0ff");
    if (t < 14) dot(x + d, y - 1, "#e8f8ff");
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
return vaccine_vial_carrier_8bit;
}
]);
