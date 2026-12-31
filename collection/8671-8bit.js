window.pixelBatch("8671-8bit",[
function(){
const ui_mask_clipping_frame_8bit = (() => {
  // 星形の切り抜きマスク　12fps・48コマ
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
  const R = 8.6 + (1 - Math.cos(f * TAU / 24)) * 0.55;
  const cx = 11, cy = 12;
  const pts = r => Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.55 : r;
    return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  });
  const inside = (x, y, p) => {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
    }
    return hit;
  };
  const outer = pts(R);
  for (let y = 2; y <= 20; y++) {
    for (let x = 2; x <= 20; x++) if (inside(x, y, outer)) px(x, y, "#ffc21c");
  }
  const gold = g.slice();
  const isStar = (x, y) => gold[y * S + x] === "#ffc21c";
  for (let y = 2; y <= 20; y++) {
    for (let x = 2; x <= 20; x++) {
      if (!isStar(x, y)) continue;
      if (isStar(x - 1, y) && isStar(x + 1, y) && isStar(x, y - 1) && isStar(x, y + 1)) {
        let c = y < 10 ? "#3898f0" : "#7cc8ff";
        const peak = Math.min(Math.abs(x - 9) + 11, Math.abs(x - 14) + 12);
        if (y >= peak) c = y === peak ? "#ffffff" : "#4a6ab0";
        if (y >= 15) c = "#48b848";
        px(x, y, c);
      } else if (!isStar(x, y - 1)) px(x, y, "#fff09a");
    }
  }
  const cl = 8 + Math.floor(f / 8) % 7;
  for (const [a, b] of [[0, 0], [1, 0], [1, -1]]) if (isStar(cl + a, 11 + b)) px(cl + a, 11 + b, "#ffffff");
  const free = (x, y) => {
    for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (g[(y + b) * S + x + a]) return false;
    return true;
  };
  for (let i = 2; i <= 20; i++) {
    if ((i + Math.floor(f / 4)) % 4 >= 2) continue;
    for (const [x, y] of [[i, 2], [20, i], [22 - i, 20], [2, 22 - i]]) if (free(x, y)) dot(x, y, "#6a78b0");
  }
  for (const [x, y] of [[1, 1], [19, 1], [1, 19], [19, 19]]) {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) dot(x + i, y + j, i === 1 && j === 1 ? "#ffffff" : "#1868e0");
  }
  if (f % 24 >= 8 && f % 24 < 18) {
    dot(16, 5, "#ffffff");
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(16 + a, 5 + b, "#f0a808");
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
return ui_mask_clipping_frame_8bit;
},
function(){
const ani_red_lipped_batfish_8bit = (() => {
  // 赤い唇のアカグツ　12fps・48コマ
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
  const step = Math.round(Math.sin(f * TAU / 24));
  for (const [x, d, l] of [[5, -1, step], [17, 1, -step]]) {
    line(x, 14, x + d * 2, 17 - Math.max(0, l), "#a87434");
    line(x - d, 15, x + d, 18 - Math.max(0, l), "#c89048");
    rect(x + d * 2 - 1, 18 - Math.max(0, l), 3, 2, "#e8b868");
    px(x + d * 2, 19 - Math.max(0, l), "#8a5828");
  }
  disc(11, 12.5, 7.4, 5.6, "#d8a458");
  disc(10, 10.5, 5.4, 3.4, "#ecc070");
  rect(9, 5, 5, 3, "#d8a458");
  rect(10, 3, 3, 2, "#ecc070");
  px(11, 2, "#f8dc98"); px(10, 3, "#f8dc98");
  for (const [x, y] of [[6, 10], [16, 11], [13, 7], [17, 14], [5, 13]]) px(x, y, "#a87434");
  for (const x of [7, 13]) {
    rect(x, 9, 3, 3, "#fff6d8");
    if (f % 48 >= 36 && f % 48 < 39) { rect(x, 9, 3, 2, "#d8a458"); rect(x, 11, 3, 1, K); }
    else { rect(x + 1, 10, 2, 2, K); px(x + 1, 10, "#ffffff"); }
  }
  px(11, 12, "#8a5828");
  const open = f % 16 >= 8 ? 1 : 0;
  art(7, 13 - open, ["..rr.rr..", ".rwrrrrr.", "rrrrrrrrr"], { r: "#ec1c34", w: "#ff98a0" });
  if (open) rect(8, 15, 7, 1, "#5a0c1c");
  art(7, 16, ["rrrrrrrrr", ".rrwrrrr.", "..ddddd.."], { r: "#d80c2c", w: "#ff7888", d: "#9a0820" });
  const bu = f % 24;
  dot(4, 9 - (bu >> 2), "#3890e0"); dot(3, 8 - (bu >> 2), "#8ccdf8");
  if (bu > 8) dot(19, 10 - (bu >> 3), "#3890e0");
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
return ani_red_lipped_batfish_8bit;
},
function(){
const food_italian_pesto_trofie_8bit = (() => {
  // ジェノベーゼのトロフィエ　12fps・48コマ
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
  disc(11, 16, 9.4, 4.6, "#f4f6fc");
  disc(11, 17.4, 8, 3, "#c4cce0");
  disc(11, 15.6, 7.6, 3, "#e8ecf8");
  disc(11, 14, 6.4, 3.4, "#4c8c20");
  const twist = ["..hh", ".hgd", "hgd.", "gd.."];
  const flip = ["hh..", "dgh.", ".dgh", "..dg"];
  const pal = { h: "#e8f878", g: "#9cd038", d: "#4c8c20" };
  art(5, 12, twist, pal);
  art(9, 13, flip, pal);
  art(13, 12, twist, pal);
  art(7, 10, flip, pal);
  art(11, 9, twist, pal);
  for (const [x, y] of [[8, 14], [14, 15], [12, 12], [6, 15]]) { px(x, y, "#fff2c0"); px(x + 1, y, "#d8ac58"); }
  art(8, 7, [".lg...", "llgg..", ".lgdgg", "...ggg"], { l: "#48c040", g: "#229838", d: "#10601c" });
  const sh = Math.floor(f / 4) % 12;
  const glint = [[7, 13], [9, 11], [12, 10], [14, 13], [16, 14], [13, 15], [11, 16], [9, 15]];
  if (sh < glint.length) px(glint[sh][0], glint[sh][1], "#ffffff");
  for (const [x, seed] of [[6, 0], [15, 5]]) {
    for (let k = 0; k < 6; k++) {
      if ((k + 48 - Math.floor(f / 3) + seed) % 8 >= 6) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * TAU / 24 + seed)), 8 - k, "#9890b4");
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
return food_italian_pesto_trofie_8bit;
},
function(){
const med_urine_test_strip_8bit = (() => {
  // 健診の尿試験紙　12fps・48コマ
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
  rect(3, 7, 9, 14, "#eef1fa");
  rect(10, 7, 2, 14, "#bcc4dc");
  rect(4, 3, 7, 4, "#3878d0");
  rect(4, 3, 7, 1, "#8ac0ff");
  for (const x of [5, 7, 9]) rect(x, 4, 1, 3, "#1c4c98");
  rect(3, 10, 9, 8, "#ffffff");
  const rows = [["#ffe030", "#f0b818"], ["#68d040", "#289830"], ["#40b8f0", "#1870c0"], ["#ff9830", "#e06010"]];
  rows.forEach(([a, b], j) => {
    rect(4, 11 + j * 2, 2, 1, a); rect(7, 11 + j * 2, 2, 1, b); rect(10, 11 + j * 2, 1, 1, a);
  });
  rect(15, 2, 5, 19, "#f8f4e4");
  rect(19, 2, 1, 19, "#c8c0a8");
  const lit = Math.floor((f + 32) % 48 / 8);
  const pads = [["#ffd820", "#fff6a0"], ["#48c438", "#b8f890"], ["#2898e8", "#a0e0ff"], ["#ff8420", "#ffc880"]];
  pads.forEach(([c, h], i) => {
    const y = 14 - i * 4;
    const on = lit > i;
    rect(15, y, 4, 3, on ? c : ["#eee6b0", "#c4e0bc", "#bcd6ec", "#eed4b8"][i]);
    rect(15, y, 4, 1, on ? h : "#fffcec");
    if (lit === i + 1 && f % 8 < 5) {
      rect(15, y, 4, 1, "#ffffff");
      dot(13, y + 1, "#f0a808"); dot(13, y, "#ffe66a"); dot(13, y + 2, "#ffe66a");
    }
  });
  if (lit >= 5) { dot(13, 4 + (f % 2), "#f0a808"); dot(21, 3, "#ffe66a"); }
  const gl = 8 + Math.floor(f / 3) % 14;
  if (gl < 20) px(4, gl, "#ffffff");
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
return med_urine_test_strip_8bit;
},
function(){
const body_frog_sticky_pad_8bit = (() => {
  // アマガエルの吸盤指　12fps・48コマ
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
  rect(2, 12, 19, 4, "#9a6434");
  rect(2, 12, 19, 1, "#c8924c");
  rect(2, 15, 19, 1, "#643c24");
  for (const x of [4, 9, 16]) px(x, 14, "#643c24");
  art(17, 17, ["gg.", "ggg", ".gg"], { g: "#3c8c34" });
  px(17, 16, "#643c24");
  const grip = (1 - Math.cos(f * TAU / 24)) / 2;
  const open = [[4, 10], [7, 4], [14, 4], [18, 10]];
  const shut = [[6, 11], [8, 8], [14, 8], [17, 11]];
  const tips = open.map(([x, y], i) => [
    Math.round(x + (shut[i][0] - x) * grip), Math.round(y + (shut[i][1] - y) * grip)
  ]);
  for (const [x, y] of tips) {
    line(11, 17, x, y, "#8cdc28");
    line(12, 17, x + 1, y, "#4ca41c");
    line(11, 16, x, y - 1, "#c4f850");
  }
  disc(11.5, 16, 3.4, 2.6, "#8cdc28");
  disc(10.5, 15, 1.8, 1.2, "#c4f850");
  rect(10, 18, 4, 3, "#8cdc28");
  rect(13, 17, 1, 4, "#4ca41c");
  for (const [x, y] of tips) {
    disc(x, y, 2, 2, "#ff8c18");
    rect(x - 1, y - 1, 2, 2, "#ffb838");
    px(x - 1, y - 1, "#fff0b0");
    px(x + 1, y + 1, "#d4580c");
  }
  if (grip > 0.85) {
    for (const [x, y] of [[3, 7], [2, 9], [19, 7], [20, 9], [11, 4]]) dot(x, y, "#38a8e8");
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
return body_frog_sticky_pad_8bit;
},
function(){
const play_amusement_caterpillar_8bit = (() => {
  // 緑の幌が閉じる遊園地の青虫列車遊具　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { g: "#4cc43c", l: "#a4ee5a", d: "#1f7a3a", y: "#ffd23a", p: "#ff7f92", r: "#e0563a", b: "#9a5a30", w: "#ffffff", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 重なりが分かるよう暗色の縁を付けた丸
  function blob(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++)
        if (g[y * S + x] && ((x - cx) / (rx + 0.9)) ** 2 + ((y - cy) / (ry + 0.9)) ** 2 <= 1) px(x, y, K);
    oval(cx, cy, rx, ry, c);
  }

  function scene(f) {
  const a = f * Math.PI / 12;
  const sway = Math.round(Math.sin(a));
  // 緑の幌と支柱
  line(5, 6, 5, 11, 'b');
  for (let x = 4; x <= 11; x++) {
    const c = ((x - 4) % 4 < 2) ? 'g' : 'l';
    const top = (x === 4 || x === 11) ? 5 : (x === 5 || x === 10) ? 4 : 3;
    for (let y = top; y <= 6; y++) px(x + sway, y, c);
    if (x % 2 === 0) px(x + sway, 7, 'g');
  }
  // 波打つレール
  for (let x = 3; x <= 20; x++) {
    const y = 19 + Math.round(Math.sin(x * 0.8 - a) * 0.7);
    px(x, y, 'r');
  }
  const bob = i => Math.round(Math.sin(a - i * 1.6) * 0.7);
  [[5, 15, 0], [9, 15, 1]].forEach(([cx, cy, i]) => {
    const y = cy + bob(i);
    blob(cx, y, 2.2, 2.2, i ? 'g' : '#35a834');
    px(cx - 1, y - 1, 'l'); px(cx, y - 1, 'l');
    px(cx, y + 1, 'p');
    px(cx - 1, y + 3, 'b'); px(cx + 1, y + 3, 'b');
  });
  const hy = 12 + bob(2);
  line(14, hy - 6, 15, hy - 4, 'd');
  line(19, hy - 6, 18, hy - 4, 'd');
  rect(13, hy - 7, 2, 2, 'y'); rect(19, hy - 7, 2, 2, 'y');
  blob(16, hy + 0.5, 4.6, 4.5, 'g');
  rect(14, hy - 3, 3, 1, 'l'); px(13, hy - 2, 'l');
  rect(14, hy - 1, 1, 3, 'k'); rect(18, hy - 1, 1, 3, 'k');
  px(13, hy + 2, 'p'); px(19, hy + 2, 'p'); px(20, hy + 2, 'p'); px(12, hy + 2, 'p');
  px(15, hy + 2, 'k'); px(16, hy + 3, 'k'); px(17, hy + 2, 'k');
  px(14, hy + 6, 'b'); px(18, hy + 6, 'b');
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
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
return play_amusement_caterpillar_8bit;
},
function(){
const appl_electric_carpet_cleaner_8bit = (() => {
  // 布ソファの汚れを吸い上げる水洗い掃除機　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { w: "#f6fbff", s: "#b9cfe4", b: "#3fb2ee", B: "#1c6fb8", c: "#c4f4ff", m: "#c79a5a", M: "#8d6434", g: "#66708c", k: "#251728", o: "#ff8a4c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // ホース
  line(7, 6, 7, 4, 'g'); line(7, 3, 9, 3, 'g'); line(9, 2, 15, 2, 'g'); line(15, 3, 17, 3, 'g'); line(17, 4, 17, 6, 'g');
  for (let i = 0; i < 3; i++) {
    const p = (f + i * 8) % 24;
    px(16 - Math.floor(p / 3), 2, 's');
  }
  // 本体と汚水タンク
  rect(4, 7, 7, 1, 'w'); rect(3, 8, 9, 11, 'w');
  rect(11, 9, 1, 10, 's');
  rect(4, 9, 7, 5, 'B');
  rect(5, 9, 5, 4, 'c');
  const level = 11 - (f >= 8 && f < 18 ? 1 : 0);
  rect(5, level, 5, 13 - level, 'm');
  px(5 + (f >> 2) % 5, level, 'w');
  rect(3, 15, 9, 3, 'b'); rect(3, 17, 9, 1, 'B');
  px(5, 16, 'o'); rect(8, 16, 3, 1, 'w');
  rect(4, 19, 2, 2, 'g'); rect(9, 19, 2, 2, 'g');
  // 透明T字ノズル
  rect(16, 7, 4, 2, 'B');
  rect(16, 9, 3, 8, 'c'); rect(18, 9, 1, 8, 's');
  rect(14, 17, 7, 1, 'c'); rect(13, 18, 8, 2, 'c'); rect(13, 19, 8, 1, 'b');
  // 吸い上がる泡
  for (let i = 0; i < 3; i++) {
    const p = (f + i * 8) % 24;
    const y = 18 - Math.floor(p * 0.4);
    px(16 + (i + (p >> 2)) % 2, y, i === 1 ? 'm' : 'w');
  }
  const t = f % 12;
  dot(13 - (t >> 3), 16 - (t >> 2), t < 8 ? 'b' : 's');
  dot(21, 16 - ((f + 6) % 12 >> 2), 'b');
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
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
return appl_electric_carpet_cleaner_8bit;
},
function(){
const stat_magnetic_pushpin_pawn_8bit = (() => {
  // チェス駒形の可愛い色とりどり磁石ピン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const P = { r: "#ff4f55", R: "#b81f45", y: "#ffd12e", Y: "#d98a12", g: "#3ecf6a", G: "#17855a", b: "#3fa4ff", B: "#2457c4", w: "#ffffff", s: "#c3c9dc", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  const hop = f >= 8 && f < 22 ? Math.round(Math.sin((f - 8) / 14 * Math.PI) * 6) : 0;
  const squash = ((f >= 4 && f < 8) || (f >= 22 && f < 26)) ? 1 : 0;
  const shape = ['.ccc.', 'cwccd', 'ccccd', '.cdd.', 'ccccd', '.ccd.', '.wcd.', 'cccdd', 'sssss'];
  const pawn = (x, y, c, d, sq, glint) => {
    const rows = sq ? shape.filter((_, i) => i !== 5) : shape;
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < 5; i++) if (row[i] !== '.') cells.push([x + i, y + sq + j, row[i] === 'c' ? c : row[i] === 'd' ? d : row[i]]);
    });
    cells.forEach(([cx, cy]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => { if (g[(cy + v) * S + cx + u]) px(cx + u, cy + v, 'k'); }));
    cells.forEach(([cx, cy, ink]) => px(cx, cy, ink));
    if (glint >= 0 && glint < 3) px(x + 1 + glint, y + 4 + sq, 'w');
  };
  // 奥の二本
  pawn(6, 6, 'y', 'Y', 0, (f + 27) % 36);
  pawn(13, 6, 'b', 'B', 0, (f + 9) % 36);
  // 手前の三本（右端の赤が跳ねる）
  pawn(3, 12, 'r', 'R', 0, f);
  pawn(9, 12, 'g', 'G', 0, (f + 18) % 36);
  pawn(16, 11 - hop + 1, 'r', 'R', squash, -1);
  if (f >= 22 && f < 27) {
    const e = f < 24 ? 0 : 1;
    dot(21, 17 - e, 'y'); dot(22, 18 - e, 'y'); dot(22, 21, 'y');
  }
  if (hop > 3) { dot(17, 21, 's'); dot(18, 21, 's'); dot(19, 21, 's'); }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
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
return stat_magnetic_pushpin_pawn_8bit;
},
function(){
const furn_french_bistro_table_8bit = (() => {
  // 大理石天板と黒鉄脚のパリ風カフェ丸卓　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const P = { w: "#fdfcf8", m: "#cfd3e0", v: "#a9acc2", o: "#f4c24c", O: "#b97d22", i: "#4a4358", I: "#8a84a0", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // 大理石天板と真鍮の縁
  oval(11.5, 8, 9.2, 4.2, 'O');
  oval(11.5, 7, 9.2, 4, 'o');
  oval(11.5, 6.6, 8, 3, 'w');
  line(5, 6, 8, 7, 'm'); line(8, 7, 9, 8, 'm'); line(13, 5, 15, 6, 'm'); line(15, 6, 18, 6, 'm'); px(14, 8, 'm'); px(12, 9, 'm');
  // 斜めの艶
  const s = f * 2 - 12;
  for (let y = 4; y <= 10; y++) for (let x = 3; x <= 20; x++) {
    const d = x + y - s;
    const inTop = ((x - 11.5) / 8) ** 2 + ((y - 6.6) / 3) ** 2 <= 1;
    if (inTop && (d === 10 || d === 11)) px(x, y, '#ffe9a8');
    if (!inTop && d === 10 && ((x - 11.5) / 9.2) ** 2 + ((y - 7) / 4) ** 2 <= 1) px(x, y, 'w');
  }
  // 鋳鉄の三本脚
  rect(10, 13, 4, 1, 'i'); rect(11, 14, 2, 5, 'i'); rect(11, 14, 1, 5, 'I');
  rect(10, 15, 4, 1, 'i');
  line(10, 17, 7, 18, 'i'); line(7, 18, 5, 20, 'i'); px(5, 18, 'i'); px(4, 19, 'i'); px(4, 20, 'o');
  line(13, 17, 16, 18, 'i'); line(16, 18, 18, 20, 'i'); px(18, 18, 'i'); px(19, 19, 'i'); px(19, 20, 'o');
  rect(11, 19, 2, 2, 'i'); px(11, 20, 'o'); px(12, 20, 'O');
  if (f % 32 < 6) dot(19, 3, 'o');
  if (f % 32 >= 2 && f % 32 < 4) { dot(18, 3, 'o'); dot(20, 3, 'o'); dot(19, 2, 'o'); dot(19, 4, 'o'); }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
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
return furn_french_bistro_table_8bit;
},
function(){
const dev_barcode_price_gun_8bit = (() => {
  // 値札シールを次々貼る赤い手動ラベラー機　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { r: "#f0413f", R: "#a81f3a", p: "#ff8f7c", w: "#fffdf4", s: "#c6cbdc", g: "#70788f", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  const sq = f >= 6 && f < 16 ? (f < 8 || f >= 14 ? 1 : 2) : 0;
  // ラベル紙ロール
  oval(9.5, 7, 4.4, 4.4, 'w');
  oval(9.5, 7, 2.9, 2.9, 's');
  oval(9.5, 7, 1.9, 1.9, 'w');
  const a = f >= 8 ? (f - 8) * Math.PI / 8 : 0;
  rect(9, 6, 2, 2, 'g');
  px(9.5 + Math.cos(a) * 2.2, 7 + Math.sin(a) * 2.2, 'g');
  // 本体
  rect(4, 11, 14, 4, 'r'); rect(3, 12, 1, 2, 'r');
  rect(5, 11, 10, 1, 'p'); rect(4, 14, 14, 1, 'R');
  rect(14, 9, 3, 2, 'r'); px(14, 9, 'p');
  rect(18, 12, 2, 3, 'R'); px(18, 12, 'r');
  rect(17, 15, 3, 2, 'g'); px(17, 15, 's');
  rect(7, 13, 3, 1, 'w'); px(12, 13, 's');
  // 固定グリップと引き金
  rect(4, 15, 4, 2, 'r'); rect(3, 17, 4, 4, 'r'); rect(3, 17, 1, 4, 'p'); rect(6, 17, 1, 4, 'R');
  for (let y = 15; y <= 20; y++) {
    const x = 11 - sq + (y >= 18 ? 1 : 0);
    rect(x, y, 2, 1, 'r'); px(x + 1, y, 'R');
  }
  // 先端からのぞく値札
  if (f < 10) { rect(17, 17, 4, 3, 'w'); rect(17, 17, 4, 1, 's'); px(18, 18, 'k'); px(20, 18, 'k'); }
  // 飛び出す値札
  if (f >= 10) {
    const t = f - 10;
    const up = t < 6 ? Math.round(Math.sin(t / 6 * Math.PI) * 3) : 0;
    const x = 15, y = 18 - up + (t > 10 ? 1 : 0);
    rect(x, y, 6, 3, 'w'); rect(x, y, 6, 1, 's');
    px(x + 1, y + 1, 'k'); px(x + 3, y + 1, 'k'); px(x + 4, y + 1, 'k');
    if (t < 4) { dot(21, y - 2, 'r'); dot(15, y - 1, 'r'); }
  }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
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
return dev_barcode_price_gun_8bit;
}
]);
