window.pixelBatch("8201-8bit",[
function(){
const flame_lily_gloriosa_8bit = (() => {
  // 炎の百合グロリオサ　12fps・48コマ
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      rect(x, y, w, w, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const sway = Math.round(Math.sin(f * Math.PI / 24));
  // 茎と葉
  rect(11, 14, 2, 7, "#2f9e44");
  art(5, 17, ["gg....", ".ggg..", "...ggg"], { g: "#57c84d" });
  // 反り返る波打ち花弁（先は深紅、根元は黄）
  const flower = [
    "....rr...r...rr....",
    "...rr...rr....rr...",
    "...rr...ro....rr...",
    "rr.oo...oo....oo.rr",
    "r..ooo..oo...ooo..r",
    "oo..oo..oo...oo..oo",
    "ooo..oo.oo..oo..ooo",
    ".ooo.yo.oy.oy..ooo.",
    "..ooyyyoyyyyyyyoo..",
    "...oyyyyyyyyyyyo...",
    ".....oyyyyyyyo....."
  ];
  flower.forEach((row, j) => {
    art(2 + (j < 3 ? sway : 0), 2 + j, [row], { r: "#d3142f", o: "#ff6a18", y: "#ffd83a" });
  });
  // 震える雄しべ
  const t = Math.round(Math.sin(f * Math.PI / 6) * 0.7);
  part(() => {
    line(9, 13, 5 + t, 15, "#a8e063");
    line(13, 13, 17 - t, 15, "#a8e063");
    line(13, 14, 15 + t, 18, "#a8e063");
    rect(4 + t, 15, 2, 2, "#ffb300");
    rect(17 - t, 15, 2, 2, "#ffb300");
    rect(15 + t, 18, 2, 2, "#ffb300");
  });
  part(() => { rect(10, 12, 3, 3, "#7ccf3f"); px(10, 12, "#e4ff9a"); });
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
return flame_lily_gloriosa_8bit;
},
function(){
const mon_chess_rook_golem_8bit = (() => {
  // ルークの守り手ゴーレム　12fps・24コマ
  const S = 24, N = 24;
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
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const W = "#f4f1ea", M = "#c9c6d6", D = "#918ca8";
  const step = f % 12 < 6;
  const bob = f % 6 < 3 ? 0 : 1;
  const lf = step ? 1 : 0, rf = step ? 0 : 1;
  // 足
  rect(6, 18 - lf, 4, 2, M); rect(14, 18 - rf, 4, 2, M);
  px(6, 18 - lf, W); px(14, 18 - rf, W);
  // 胴
  part(() => {
    rect(7, 8 + bob, 10, 9, W);
    rect(14, 8 + bob, 3, 9, M);
    rect(6, 16, 12, 2, M); rect(15, 16, 3, 2, D);
  });
  // 胸壁の頭
  part(() => {
    const y = 2 + bob;
    rect(6, y, 3, 3, W); rect(10, y, 4, 3, W); rect(15, y, 3, 3, M);
    rect(6, y + 3, 12, 2, W); rect(14, y + 3, 4, 2, M);
    rect(7, y + 5, 10, 1, D);
  });
  px(9, 14, D); px(10, 15, D);
  // 蒼い一眼
  part(() => { rect(10, 10 + bob, 4, 4, "#1667d9"); });
  rect(10, 11 + bob, 3, 2, "#35c8ff");
  if (f >= 20 && f < 22) { rect(10, 10 + bob, 4, 4, W); rect(10, 12 + bob, 4, 1, K); }
  else px(11, 11 + bob, "#ffffff");
  // 腕
  const ay = step ? 11 : 13, by = step ? 13 : 11;
  part(() => { rect(3, ay, 3, 3, W); px(3, ay + 2, M); px(4, ay + 2, M); });
  part(() => { rect(18, by, 3, 3, M); px(20, by + 2, D); px(19, by + 2, D); });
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
return mon_chess_rook_golem_8bit;
},
function(){
const hospital_call_domelight_8bit = (() => {
  // 病室の呼出灯　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = (1 - Math.cos(f * Math.PI / 24)) / 2;
  const mix = (a, b) => "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
  const main = mix([255, 228, 150], [240, 44, 52]);
  const hi = mix([255, 253, 232], [255, 150, 140]);
  const sh = mix([232, 176, 84], [166, 18, 48]);
  rect(4, 3, 16, 18, "#eef0f6");
  rect(18, 3, 2, 18, "#b9bfd2");
  rect(4, 19, 16, 2, "#b9bfd2");
  for (const [x, y] of [[5, 4], [17, 4], [5, 18], [17, 18]]) { px(x, y, "#7c839c"); }
  part(() => oval(11.5, 11.5, 6.8, 6.8, "#8f96ad"));
  part(() => {
    oval(11.5, 11.5, 5.4, 5.4, sh);
    oval(11, 11, 4.6, 4.6, main);
    oval(10, 9.8, 2.4, 2.2, hi);
    rect(9, 9, 2, 1, "#ffffff");
    px(9, 10, "#ffffff");
  });
  if (t > 0.6) {
    const c = "#ff4a55";
    dot(2, 8, c); dot(2, 11, c); dot(2, 12, c); dot(2, 15, c);
    dot(21, 8, c); dot(21, 11, c); dot(21, 12, c); dot(21, 15, c);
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
return hospital_call_domelight_8bit;
},
function(){
const funhouse_spinning_barrel_8bit = (() => {
  // 回る樽トンネル　12fps・24コマ
  const S = 24, N = 24;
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 樽の胴（横じまが縦に回転）
  const cols = ["#e8323c", "#fff6e4", "#ffc61f"];
  const edge = ["#a81830", "#cbbfae", "#d88a0c"];
  for (let y = 3; y <= 17; y++) {
    const u = (y - 10) / 7.6;
    const bulge = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2);
    const a = Math.asin(u) / Math.PI;
    const k = ((Math.floor((a - f / 24) * 9) % 3) + 3) % 3;
    for (let x = 7; x <= 18 + bulge; x++) px(x, y, y > 13 || x > 17 + bulge ? edge[k] : cols[k]);
  }
  // 鉄のたが
  for (let y = 3; y <= 17; y++) {
    const u = (y - 10) / 7.6;
    const bulge = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2);
    px(13 + bulge, y, "#6d3a24");
  }
  // 入口の木枠と中を歩く人
  part(() => oval(7, 10, 5, 7.6, "#c9822f"));
  part(() => oval(7, 10, 3.2, 5.8, "#3d1f33"));
  const w = f % 8 < 4;
  art(5, 8, [
    ".hh.",
    ".ss.",
    "bbbb",
    ".bb."
  ], { h: "#7a3d1c", s: "#ffcfa6", b: "#3da5ff" });
  if (w) { px(5, 12, "#ffffff"); px(5, 13, "#ffffff"); px(8, 12, "#ffffff"); }
  else { px(6, 12, "#ffffff"); px(7, 12, "#ffffff"); px(7, 13, "#ffffff"); }
  // 台座とローラー
  part(() => rect(3, 19, 18, 2, "#b5722c"));
  for (const x of [8, 16]) {
    part(() => oval(x, 18, 2.2, 2.2, "#9aa0b8"));
    const q = Math.floor(f / 2) % 4;
    const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][q];
    px(x, 18, "#4b4f66");
    px(x + d[0], 18 + d[1], "#ffffff");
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
return funhouse_spinning_barrel_8bit;
},
function(){
const electric_herb_chopper_mini_8bit = (() => {
  // 小型みじん切り機　12fps・24コマ
  const S = 24, N = 24;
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
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const press = f < 18 ? 1 : 0;
  // 透明カップ
  rect(5, 9, 14, 11, "#d6f1fa");
  rect(5, 9, 1, 11, "#ffffff");
  rect(17, 10, 2, 10, "#97c8e0");
  rect(5, 19, 14, 1, "#97c8e0");
  rect(6, 11, 1, 6, "#ffffff");
  // 舞うパセリ
  for (let i = 0; i < 6; i++) {
    const a = f * Math.PI / 12 + i * Math.PI / 3;
    const x = Math.round(11 + Math.cos(a) * (i % 2 ? 5 : 4));
    const y = Math.round(14 + Math.sin(a) * (i % 2 ? 2.5 : 3.5));
    px(x, y, "#3db64a"); px(x + 1, y, "#1f7d38"); if (i % 2) px(x, y - 1, "#8fe05a");
  }
  // 軸と三枚刃
  rect(11, 9, 2, 9, "#8c93ab");
  const w = [5, 4, 2, 4][f % 4];
  const dir = f % 8 < 4 ? 1 : -1;
  rect(11 - w, 17, w * 2 + 2, 1, "#59607a");
  rect(dir > 0 ? 12 : 12 - w, 16, w, 1, "#eef2ff");
  rect(dir > 0 ? 12 - w : 12, 18, w, 1, "#aeb6cc");
  rect(11 - Math.floor(w / 2), 13, w + 1, 1, "#59607a");
  // 電源ヘッド
  part(() => {
    rect(6, 4 + press, 12, 4, "#fbfbff");
    rect(15, 4 + press, 3, 4, "#c6cade");
    rect(5, 8 + press, 14, 1, "#27c2a0");
    rect(16, 8 + press, 3, 1, "#14866f");
  });
  part(() => { rect(9, 2 + press, 6, 2, "#27c2a0"); rect(10, 2 + press, 3, 1, "#a6f4de"); });
  px(11, 6 + press, "#5b6480"); px(12, 6 + press, "#5b6480");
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
return electric_herb_chopper_mini_8bit;
},
function(){
const porcelain_ink_mixing_tray_8bit = (() => {
  // 調色の磁器パレット　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const wells = [[11, 5, "#2f7bff", "#b8dcff"], [17, 9, "#ffd21f", "#fff6b0"], [15, 16, "#e8324f", "#ffb4c0"], [7, 16, "#8f46d8", "#dcbcff"], [5, 9, "#10b8c8", "#b4f6f6"]];
  for (const [x, y] of wells) oval(x, y, 3.6, 3.6, "#f7f8ff");
  oval(11, 11, 5.5, 5.5, "#f7f8ff");
  oval(15, 16, 3.6, 3.6, "#dfe2f4");
  oval(7, 16, 3.6, 3.6, "#dfe2f4");
  wells.forEach(([x, y, c, h], i) => {
    oval(x, y, 2.3, 2.3, "#a9aecb");
    oval(x, y, 1.6, 1.6, c);
    px(x - 1, y - 1, h);
    if (Math.floor(f / 4) === i * 2 + 1) px(x, y - 1, "#ffffff");
  });
  oval(11, 11, 3.6, 3.6, "#a9aecb");
  oval(11, 11, 2.8, 2.8, "#e6e9f7");
  if (f < 12) {
    const d = Math.round(f / 12 * 2);
    rect(8 + d, 10, 2, 2, "#2f7bff");
    rect(13 - d, 11, 2, 2, "#ffd21f");
  } else if (f < 40) {
    const r = f < 18 ? 1.8 : 2.8;
    oval(11, 11, r, r, "#2fbf55");
    const a = f * Math.PI / 8;
    px(11 + Math.cos(a) * 1.6, 11 + Math.sin(a) * 1.6, "#2f7bff");
    px(11 - Math.cos(a) * 1.6, 11 - Math.sin(a) * 1.6, "#ffd21f");
    px(11, 11, f % 8 < 4 ? "#d9ff9a" : "#8cf08a");
  } else {
    oval(11, 11, f < 44 ? 1.8 : 1, f < 44 ? 1.8 : 1, "#2fbf55");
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
return porcelain_ink_mixing_tray_8bit;
},
function(){
const wooden_wall_plate_rack_8bit = (() => {
  // 絵皿の壁掛け飾り棚　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const W = "#f6dfb0", M = "#d9aa66", D = "#a86f38";
  rect(3, 4, 18, 15, "#8a5530");
  rect(7, 2, 10, 2, W); rect(9, 2, 6, 1, "#fff2d0");
  rect(3, 3, 18, 2, W);
  const shine = Math.floor(f / 6);
  let i = 0;
  for (const y of [7, 14]) {
    for (const x of [6, 11, 16]) {
      part(() => {
        art(x - 2, y - 2, [
          ".www.",
          "wwbww",
          "wbybw",
          "wwbww",
          ".lll."
        ], { w: "#f4f8ff", l: "#b3c2ea", b: "#1f55c8", y: "#ffc933" });
      });
      if (shine === i) { px(x - 1, y - 1, "#7fe4ff"); px(x, y - 2, "#7fe4ff"); px(x - 2, y, "#7fe4ff"); px(x - 1, y - 2, "#ffffff"); dot(x + 1, y - 2, "#ffe45c"); }
      i++;
    }
  }
  part(() => { rect(3, 10, 18, 1, W); });
  part(() => { rect(3, 17, 18, 1, W); rect(3, 18, 18, 1, M); });
  rect(3, 5, 1, 13, M); rect(20, 5, 1, 13, D);
  rect(4, 19, 2, 2, M); rect(18, 19, 2, 2, D);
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
return wooden_wall_plate_rack_8bit;
},
function(){
const digital_luggage_scale_8bit = (() => {
  // 携帯ラゲッジスケール　12fps・36コマ
  const S = 24, N = 36;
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const pull = f < 8 ? 0 : f < 11 ? 1 : f < 28 ? 2 : f < 31 ? 1 : 0;
  const on = pull === 2;
  // 握り本体
  rect(3, 3, 18, 5, "#d5d9e8");
  rect(3, 3, 18, 1, "#ffffff");
  rect(3, 7, 18, 1, "#8d93ac");
  rect(3, 3, 3, 5, "#4a4760"); rect(18, 3, 3, 5, "#322f45");
  px(3, 3, "#77748f"); px(4, 3, "#77748f");
  part(() => {
    rect(7, 4, 10, 3, on ? "#35d4ff" : "#1d4a80");
  });
  const t = on ? "#06264a" : "#4d8fc4";
  rect(9, 5, 2, 1, t); rect(13, 5, 2, 1, t); px(12, 5, t);
  if (on) { px(7, 4, "#ffffff"); px(8, 4, "#ffffff"); }
  // 首とベルト
  part(() => { rect(9, 8, 6, 2, "#8d93ac"); rect(9, 8, 6, 1, "#d5d9e8"); });
  part(() => { rect(10, 10, 4, 2 + pull, "#3b384f"); rect(10, 10, 1, 2 + pull, "#6b6785"); });
  // 金具と銀フック
  const y = 12 + pull;
  part(() => {
    rect(9, y, 6, 2, "#c3c8da");
    art(8, y + 2, [
      "...ss...",
      ".....ss.",
      "ss....ss",
      "ss....ss",
      ".ssssss."
    ], { s: "#d5d9e8" });
  });
  px(9, y, "#ffffff"); px(11, y + 2, "#ffffff");
  const gl = 3 + f % 36;
  if (gl <= 19) { px(gl, 3, "#aee8ff"); px(gl + 1, 3, "#ffffff"); px(gl - 1, 7, "#d5d9e8"); }
  if (f >= 11 && f < 28) rect(8, 6, Math.min(8, Math.floor((f - 11) / 2) + 1), 1, "#ffffff");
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
return digital_luggage_scale_8bit;
},
function(){
const city_noise_display_pole_8bit = (() => {
  // 街角の騒音表示柱　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 台座と白い柱
  rect(5, 19, 14, 2, "#8a90a8"); rect(5, 19, 11, 1, "#c6cbdc");
  rect(7, 4, 10, 15, "#f6f7fc");
  rect(15, 4, 2, 15, "#b9bfd4");
  part(() => { rect(10, 2, 4, 2, "#565b74"); rect(10, 2, 2, 1, "#aab0c8"); });
  // 黒い表示窓と三列の音量バー
  rect(8, 5, 7, 12, "#171a2c");
  const w = f * Math.PI / 12;
  [0, 1, 2].forEach(i => {
    const h = Math.round(6 + Math.sin(w + i * 2.1) * 3 + Math.sin(w * 2 + i) * 1.4);
    for (let k = 0; k < Math.min(10, Math.max(2, h)); k++) {
      px(9 + i * 2, 15 - k, k >= 7 ? "#ff4050" : k >= 4 ? "#ffd21f" : "#32e060");
    }
  });
  rect(9, 18, 6, 1, "#8a90a8");
  // 広がる音の波
  const p = Math.floor(f / 4) % 3;
  const x = 4 - p;
  const c = ["#1f8fe0", "#3aa8f0", "#6cc2f8"][p];
  for (let y = 9 - p; y <= 12 + p; y++) { dot(x, y, c); dot(23 - x, y, c); }
  dot(x + 1, 8 - p, c); dot(x + 1, 13 + p, c);
  dot(22 - x, 8 - p, c); dot(22 - x, 13 + p, c);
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
return city_noise_display_pole_8bit;
},
function(){
const galileo_inclined_bells_8bit = (() => {
  // ガリレオの鐘つき斜面　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const ry = x => 10 + (x - 3) * 8 / 16;
  // 脚
  rect(3, 11, 2, 9, "#8a4f28");
  rect(18, 18, 2, 2, "#8a4f28");
  rect(2, 20, 5, 1, "#b9773c");
  rect(16, 20, 5, 1, "#b9773c");
  // 斜めのレール
  for (let x = 2; x <= 20; x++) {
    const y = Math.round(ry(x));
    px(x, y, "#e5a85a"); px(x, y + 1, "#a9642e");
  }
  const t = Math.min(1, f / 36);
  const bx = 3 + 16 * t * t;
  [4, 7, 12, 18].forEach((x, i) => {
    const y = Math.round(ry(x)) - 7;
    const hit = [9, 18, 27, 36][i];
    const ring = f >= hit && f < hit + 9;
    const sw = ring ? (Math.floor((f - hit) / 2) % 2 ? -1 : 1) : 0;
    part(() => {
      px(x, y, "#7a5520");
      px(x + sw, y + 1, "#ffe566");
      rect(x - 1 + sw, y + 2, 3, 1, "#ffc21f");
      rect(x - 1 + sw, y + 3, 3, 1, "#d8890f");
      px(x - 1 + sw, y + 2, "#fff4a8");
    });
    if (ring) { dot(x + 2, y + 1, "#f59f00"); if (f < hit + 5) dot(x + 2, y - 1, "#f59f00"); }
  });
  // 加速する銀球
  const by = Math.round(ry(bx)) - 2;
  part(() => {
    rect(Math.round(bx) - 1, by, 2, 2, "#b7c3dc");
    px(Math.round(bx) - 1, by, "#ffffff");
    px(Math.round(bx), by + 1, "#6b7796");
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
return galileo_inclined_bells_8bit;
}
]);
