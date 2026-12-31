window.pixelBatch("8651-8bit",[
function(){
const street_harbor_life_ladder_8bit = (() => {
  // 港の救助はしご　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  rect(2, 4, 19, 16, "#8b93a8");
  rect(2, 3, 19, 2, "#cdd3e0");
  rect(2, 5, 19, 1, "#5d6480");
  for (const [x, y, w] of [[2, 9, 4], [2, 13, 4], [17, 8, 4], [17, 12, 4]]) rect(x, y, w, 1, "#5d6480");
  for (const [x, y] of [[4, 6], [3, 10], [4, 14], [18, 9], [19, 13], [18, 6]]) px(x, y, "#b4bbcd");
  rect(6, 5, 11, 15, "#3a3b58");
  for (const x of [7, 14]) {
    rect(x, 3, 1, 16, "#fff08a");
    rect(x + 1, 3, 1, 16, "#e89a12");
    px(x + 1, 2, "#ffd21f"); px(x, 2, "#ffd21f");
  }
  for (const y of [6, 9, 12, 15]) rect(9, y, 5, 1, "#ffd21f");
  for (const y of [7, 10, 13]) rect(9, y, 5, 1, "#1f2038");
  const gy = 3 + Math.floor(f / 2) % 24;
  if (gy < 16) { px(7, gy, "#ffffff"); px(14, gy, "#ffffff"); }
  for (let x = 2; x <= 20; x++) {
    const top = 17 + Math.round(Math.sin(x * 0.75 - f * TAU / 24) * 0.8);
    for (let y = top; y <= 20; y++) px(x, y, y === top ? "#d8f6ff" : y < 19 ? "#2f9be0" : "#1b5fae");
    if ((x + Math.floor(f / 4)) % 6 === 0) px(x, 19, "#77ccf5");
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
return street_harbor_life_ladder_8bit;
},
function(){
const sci_copper_eddy_current_8bit = (() => {
  // 銅パイプと磁石の実験　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  rect(6, 4, 11, 16, "#d4703a");
  rect(7, 4, 2, 16, "#ffb27a");
  rect(14, 4, 3, 16, "#964024");
  rect(5, 3, 13, 2, "#f29a5c");
  rect(5, 19, 13, 2, "#b4552c");
  rect(8, 3, 7, 1, "#4a1c20");
  rect(8, 7, 7, 11, "#2a2344");
  const top = 2 + Math.floor(((f + 24) % 48) * 16 / 48);
  const mag = ["#8d97b8", "#ffffff", "#e3e9f8", "#b9c3de", "#6d769a"];
  for (let j = 0; j < 5; j++) {
    const y = top + j;
    if (y < 7 || y > 17) continue;
    rect(9, y, 5, 1, mag[j]);
    px(9, y, "#ffffff"); px(13, y, "#6d769a");
  }
  const ry = Math.min(16, Math.max(8, top + 2));
  const wide = Math.floor(f / 4) % 2;
  for (const [x, d] of [[3 - wide, -1], [19 + wide, 1]]) {
    dot(x, ry - 1, "#1668d8"); dot(x, ry, "#35c8ff"); dot(x, ry + 1, "#1668d8");
    dot(x - d, ry - 2, "#35c8ff"); dot(x - d, ry + 2, "#35c8ff");
  }
  for (const x of [8, 14]) {
    if (ry - 2 >= 7) px(x, ry - 2, "#35c8ff");
    px(x, Math.min(17, ry + 2), "#35c8ff");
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
return sci_copper_eddy_current_8bit;
},
function(){
const terr_granite_tor_stack_8bit = (() => {
  // 花崗岩の岩塔　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  rect(5, 17, 13, 1, "#56a83c");
  rect(3, 18, 17, 1, "#56a83c");
  rect(2, 19, 19, 2, "#3c8a30");
  const P = { h: "#f4f2ec", m: "#c6c4c8", s: "#8a879a", d: "#4d4960" };
  art(6, 15, ["..hhhhhhm..", ".hhmmmmmms.", "mmmmmmmmsss", ".ssssssssd."], P);
  art(4, 11, [".hhhhhhhhhm..", "hhmmmmmmmmmss", "mmmmmsmmmmsss", ".dddssssssdd."], P);
  art(7, 8, [".hhhhhm..", "hmmmmmmss", ".dssssdd."], P);
  art(5, 2, ["...hhhhhh....", ".hhhhhmmmmm..", "hhmmmmmmmmmms", "mmmmmmmmmmsss", "mmmmmsmmmssss", ".ddddddddddd."], P);
  px(8, 5, "#b7b45a"); px(15, 13, "#b7b45a");
  const s = Math.round(Math.sin(f * TAU / 24));
  const s2 = Math.round(Math.sin(f * TAU / 24 + 2));
  for (const [x, y, c, d] of [[4, 17, "#ffffff", s], [18, 16, "#ff7fb0", s2], [6, 18, "#ffd62e", s2]]) {
    px(x, y + 1, "#2f7a2c"); px(x, y + 2, "#2f7a2c");
    px(x + d, y, c);
  }
  for (const x of [3, 9, 13, 16, 19]) px(x + (x % 2 ? s : s2), 18, "#9be05a");
  if (f < 8) { dot(12 + (f >> 1), 3, "#ffffff"); }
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
return terr_granite_tor_stack_8bit;
},
function(){
const bg_desert_stargazing_dome_8bit = (() => {
  // 砂漠の星空ドーム　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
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
  rect(3, 2, 17, 19, "#1c1f52");
  rect(2, 3, 19, 17, "#1c1f52");
  rect(2, 9, 19, 4, "#2d2c6b");
  rect(2, 12, 19, 3, "#4a3574");
  art(2, 12, ["...................", "...............rr..", "..............rrrr.", "rr...........rrrrrr"], { r: "#7a3049" });
  rect(2, 16, 19, 4, "#a8462f");
  rect(3, 20, 17, 1, "#a8462f");
  rect(2, 16, 19, 1, "#d96a3c");
  for (const [x, y] of [[4, 18], [12, 19], [18, 18], [7, 20]]) rect(x, y, 2, 1, "#73293a");
  const stars = [[4, 4], [8, 3], [13, 6], [18, 3], [16, 8], [3, 9], [11, 8], [19, 10]];
  stars.forEach(([x, y], i) => {
    const p = (f + i * 7) % 24;
    px(x, y, p < 6 ? "#ffffff" : p < 14 ? "#aab4f0" : "#6a6fb0");
    if (p === 2 || p === 3) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, "#8f98e0");
  });
  rect(2, 17, 19, 1, "#73293a");
  [[7, 4], [5, 8], [4, 10], [3, 12], [3, 12], [3, 12], [3, 12]].forEach(([x, w], j) => {
    rect(x, 10 + j, w, 1, "#f59a28");
    px(x, 10 + j, "#e8f4ff"); px(x + w - 1, 10 + j, "#9fc0f0");
  });
  rect(7, 10, 4, 1, "#e8f4ff");
  disc(8.5, 14.5, 3.6, 2.6, "#ffd25c");
  line(9, 11, 7, 16, "#c8641c");
  line(9, 11, 11, 16, "#c8641c");
  rect(6, 14, 6, 2, "#fff3b0");
  rect(6, 15, 4, 1, "#e0524a"); px(6, 14, "#ffffff");
  rect(3, 17, 12, 1, "#dce4f8");
  px(5, 12, "#ffffff"); px(5, 13, "#ffffff");
  const fl = Math.floor(f / 3) % 4;
  rect(16, 18, 4, 1, "#3a2030");
  rect(17, 16, 2, 2, "#ff7a1e");
  px(17 + (fl & 1), 15, "#ff7a1e");
  if (fl > 1) px(18 - (fl & 1), 14, "#ffc23a");
  px(17 + ((fl >> 1) & 1), 17, "#ffe66a");
  if (f >= 12 && f < 24) {
    const t = f - 12, x = 5 + t, y = 3 + Math.floor(t / 3);
    px(x, y, "#ffffff"); px(x - 1, y, "#cfd8ff"); px(x - 2, y - 1, "#8f98e0"); px(x - 3, y - 1, "#6a6fb0");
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
return bg_desert_stargazing_dome_8bit;
},
function(){
const sport_baseball_chalk_bag_8bit = (() => {
  // ロジンバッグ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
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
  rect(6, 18, 11, 1, "#b9743f");
  rect(4, 19, 15, 1, "#b9743f");
  rect(3, 20, 17, 1, "#8a4f2c");
  const t = (f + 14) % 24;
  const hop = t < 8 ? Math.round(Math.sin(t * Math.PI / 8) * 3) : 0;
  const squash = t >= 8 && t < 11 ? 1 : 0;
  const y = -hop + squash;
  art(7, 5 + y, ["ww...wg", ".www.g.", "..wwg..", "..rrr.."], { w: "#ffffff", g: "#b9c0d6", r: "#c8485a" });
  disc(11, 14 + y, 6 + squash, 5 - squash * 0.5, "#c3c9dc");
  disc(10, 13 + y, 5 + squash, 4 - squash * 0.5, "#eef1fa");
  disc(9, 12 + y, 2.5, 2, "#ffffff");
  for (const [a, b] of [[12, 11], [11, 13], [13, 14]]) px(a, b + y, "#a8afc8");
  px(9, 9 + y, "#c3c9dc"); px(13, 9 + y, "#c3c9dc");
  if (t >= 8) {
    const r = t - 8, d = Math.min(4, Math.floor(r / 3));
    for (const [bx, by, vx, vy] of [[5, 15, -1, -0.5], [17, 15, 1, -0.5], [6, 10, -0.5, -1], [16, 10, 0.5, -1], [4, 18, -0.6, 0], [18, 18, 0.6, 0]]) {
      const x = Math.min(19, Math.max(3, Math.round(bx + vx * d))), yy = Math.round(by + vy * d);
      dot(x, yy, "#ffffff");
      if (r < 10) { dot(x + 1, yy, "#dfe4f4"); dot(x, yy - 1, "#dfe4f4"); }
      if (r < 13) { dot(x - 1, yy, "#9aa3c2"); dot(x, yy + 1, "#9aa3c2"); }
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
return sport_baseball_chalk_bag_8bit;
},
function(){
const cloth_korean_jokduri_crown_8bit = (() => {
  // 韓国の花冠帽　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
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
  art(5, 9, [
    "..hhhhhhhhh..",
    ".hbbbbbbbbbb.",
    "hbbbbbbbbbbbn",
    "bbbbbbbbbbbbn",
    "bbbbbbbbbbbbn",
    "yyyyyyyyyyyyy",
    ".nbbbbbbbbbn.",
    "..nnnnnnnnn.."
  ], { h: "#6a648c", b: "#322c4c", n: "#1c1830", y: "#f5bd2c" });
  for (const x of [7, 11, 15]) px(x, 14, "#e02a48");
  for (const x of [9, 13]) px(x, 14, "#35c99a");
  disc(11, 5, 1.6, 1.9, "#e8264c");
  px(10, 4, "#ff9ab0");
  rect(10, 7, 3, 2, "#f5bd2c");
  for (const x of [7, 15]) {
    rect(x - 1, 8, 3, 2, "#2fc08e");
    px(x, 7, "#8ff0c8"); px(x, 9, "#f5bd2c");
  }
  for (const [x, y] of [[9, 9], [13, 9], [5, 10], [17, 10], [11, 10]]) px(x, y, "#ffffff");
  const sw = Math.round(Math.sin(f * TAU / 24));
  for (const [x, d] of [[4, sw], [18, sw]]) {
    px(x + (x < 11 ? 1 : -1), 12, "#f5bd2c");
    px(x, 13, "#f5bd2c"); px(x, 14, "#f5bd2c");
    rect(x - 1 + (d < 0 ? d : 0), 15, 2, 2, "#e02a48");
    rect(x - 1 + d, 17, 3, 3, "#e02a48");
    rect(x + d, 17, 1, 3, "#ff6a78");
    px(x - 1 + d, 20, "#a81430"); px(x + 1 + d, 20, "#a81430");
  }
  const gl = [[11, 4], [7, 8], [15, 8], [11, 10]][Math.floor(f / 12)];
  if (f % 12 < 5) {
    dot(gl[0], gl[1], "#ffffff");
    if (f % 12 > 1) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(gl[0] + a, gl[1] + b, "#fff3a0");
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
return cloth_korean_jokduri_crown_8bit;
},
function(){
const drink_indian_kesar_badam_milk_8bit = (() => {
  // サフランのアーモンドミルク　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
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
  disc(11, 19.5, 8.5, 1.6, "#aeb8d0");
  rect(5, 19, 13, 1, "#e8edf8");
  art(4, 10, [
    "ssssssssssssssss",
    ".swssssssssssdd.",
    ".swssssssssssdd.",
    ".swsdsdsdsdsddd.",
    "..wdsdsdsdsdsd..",
    "..swssssssssdd..",
    "...swsssssssd...",
    "....swssssdd....",
    ".....ddddddd...."
  ], { s: "#c2cce2", w: "#ffffff", d: "#7b86a8" });
  disc(11.5, 9.5, 8, 2.4, "#e6ebf8");
  disc(11.5, 9.5, 6.6, 1.5, "#ffc62e");
  rect(8, 9, 5, 1, "#ffe27a");
  const a = Math.round(Math.sin(f * TAU / 48)), b = Math.round(Math.cos(f * TAU / 48));
  for (const [x, y] of [[8, 10], [13, 9], [15, 10]]) px(x + a, y, "#6fae2e");
  px(11 + b, 10, "#6fae2e"); px(10 - b, 9, "#fff2c8");
  px(10 + a, 10, "#e0301c"); px(11 + a, 9, "#e0301c"); px(14 - b, 9, "#e0301c");
  for (const [x, seed] of [[8, 0], [12, 3], [15, 6]]) {
    for (let k = 0; k < 5; k++) {
      if ((k + 48 - Math.floor(f / 3) + seed) % 8 >= 6) continue;
      const sx = x + Math.round(Math.sin(k * 1.3 - f * TAU / 24 + seed) * 0.8);
      dot(sx, 6 - k, "#9890b4");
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
return drink_indian_kesar_badam_milk_8bit;
},
function(){
const toy_plush_red_panda_8bit = (() => {
  // レッサーパンダ人形　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  const tail = [[14, 17, 2.4], [16, 16, 2.4], [17, 14, 2.4], [17, 12, 2.2], [17, 10, 1.8]];
  tail.forEach(([x, y, r], i) => {
    disc(x + Math.round(Math.sin(f * TAU / 24 - i * 0.6) * i * 0.3), y, r, r, ["#d8531f", "#ffe2b0", "#d8531f", "#ffe2b0", "#7a2a20"][i]);
  });
  disc(10, 17, 5.2, 3.6, "#c4461c");
  disc(10, 18, 3, 2.4, "#4a2028");
  for (const x of [6, 14]) { disc(x, 19, 2, 1.4, "#3a1822"); px(x, 19, "#d88a80"); }
  const e = (f + 6) % 24 < 12 ? 0 : 1;
  const nod = f % 24 >= 9 && f % 24 < 17 ? 1 : 0;
  art(2, 3 + e, [".rr.", "rwwr", "rwwwr", "rrwr"], { r: "#d8531f", w: "#fff6e4" });
  art(13, 3 + e, ["..rr.", ".rwwr", "rwwwr", "rwrr"], { r: "#d8531f", w: "#fff6e4" });
  disc(10, 10 + nod * 0.5, 7.4, 5.4 - nod * 0.4, "#e8652a");
  rect(7, 5, 7, 1, "#ff8c42");
  art(4, 8, [".ww.......ww."], { w: "#fff6e4" });
  art(3, 10, [
    "ww...........ww",
    "www..wwwww..www",
    "wwwwwwwwwwwwwww",
    ".wwwwwwwwwwwww.",
    "...wwwwwwwww..."
  ], { w: "#fff6e4" });
  for (const x of [6, 13]) {
    px(x, 11, "#a83418"); px(x + 1, 12, "#a83418");
    if (f % 48 >= 40 && f % 48 < 43) rect(x, 10, 2, 1, K);
    else { rect(x, 9, 2, 2, K); px(x, 9, "#ffffff"); }
  }
  rect(9, 11, 3, 1, K); px(10, 12, K);
  px(9, 13, "#a83418"); px(11, 13, "#a83418");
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
return toy_plush_red_panda_8bit;
},
function(){
const deco_porcelain_delft_windmill_8bit = (() => {
  // デルフト陶器の風車　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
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
  disc(11, 19, 8, 1.4, "#f4f7ff");
  rect(5, 20, 13, 1, "#2450b8");
  for (let y = 10; y <= 18; y++) {
    const half = y < 13 ? 3 : y < 16 ? 4 : 5;
    rect(11 - half, y, half * 2 + 1, 1, "#f4f7ff");
    px(11 + half, y, "#b4c2e4");
  }
  rect(7, 14, 9, 1, "#2450b8");
  rect(10, 16, 3, 3, "#14307c"); px(11, 15, "#14307c");
  px(8, 16, "#2450b8"); px(14, 16, "#2450b8"); px(7, 17, "#5c8ee8"); px(15, 17, "#5c8ee8");
  const blade = new Map();
  const put = (x, y, c) => blade.set(Math.round(y) * S + Math.round(x), c);
  for (let k = 0; k < 4; k++) {
    const a = k * TAU / 4 + f * TAU / 192 + TAU / 8;
    const c = Math.cos(a), s = Math.sin(a);
    for (let r = 3; r <= 5.8; r += 0.4) put(11 + c * r - s * 1.1, 8 + s * r + c * 1.1, "#4c86e8");
    for (let r = 1; r <= 6.2; r += 0.4) put(11 + c * r, 8 + s * r, "#14307c");
  }
  for (const n of blade.keys()) {
    for (const d of [1, -1, S, -S]) if (g[n + d] && !blade.has(n + d)) g[n + d] = K;
  }
  for (const [n, c] of blade) g[n] = c;
  rect(10, 7, 3, 3, "#ffd23a");
  px(10, 7, "#fff6b0"); px(12, 9, "#c88c10");
  const t = f % 24;
  if (t < 10) { dot(9, 15 + (t >> 1), "#ffffff"); }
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
return deco_porcelain_delft_windmill_8bit;
},
function(){
const mat_raw_kintsugi_gold_powder_8bit = (() => {
  // 金継ぎの純金粉包み　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  for (let y = 7; y <= 20; y++) {
    const half = y <= 13 ? 3 + (y - 7) : 9 - (y - 13);
    rect(11 - half, y, half * 2 + 1, 1, "#f2ecdc");
  }
  line(11, 7, 2, 13, "#ffffff");
  line(2, 14, 8, 19, "#c4b89c");
  line(20, 14, 14, 19, "#c4b89c");
  line(12, 7, 19, 12, "#d8cdb2");
  line(5, 13, 11, 19, "#cfc3a6");
  line(17, 13, 11, 19, "#cfc3a6");
  art(5, 8, [
    "......yy.....",
    ".....yhyy....",
    "....yhhyyy...",
    "...yhhyyyoy..",
    "..yhyyyyooyy.",
    ".yhyyyyyoooyy",
    "yyyyyyyooooyo",
    ".bbbbbbbbbbb."
  ], { y: "#f8b818", h: "#ffe768", o: "#d88408", b: "#9a5608" });
  const specks = [[10, 11], [13, 13], [8, 14], [15, 14], [11, 9], [9, 12], [12, 15]];
  specks.forEach(([x, y], i) => {
    if ((f + i * 7) % 16 < 4) px(x, y, "#ffffff");
  });
  const star = [[5, 6], [17, 7], [8, 3], [15, 3]];
  star.forEach(([x, y], i) => {
    const p = (f + i * 12) % 48;
    if (p >= 20) return;
    dot(x, y, "#ffd42a");
    if (p > 5 && p < 15) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, "#e8a010");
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
return mat_raw_kintsugi_gold_powder_8bit;
}
]);
