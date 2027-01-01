window.pixelBatch("9581-8bit",[
function(){
const furn_stool_step_8bit = (() => {
  // 木製踏み台　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const stool = [
    "......LLLLLLLLLLLL",
    "......LgggLLLLgggL",
    "......MMMMMMMMMMMM",
    ".......MD......MD.",
    ".......MD......MD.",
    ".......MD......MD.",
    "LLLLLLLLLLL....MD.",
    "LLgggLLLLgL....MD.",
    "MMMMMMMMMMM....MD.",
    ".MD.....MDDDDDDMD.",
    ".MD.....MD.....MD.",
    ".MD.....MD.....MD.",
    ".MDDDDDDMD.....MD.",
    ".MD.....MD.....MD.",
    ".MD.....MD.....MD.",
    ".MD.....MD.....MD."
  ];
  const PAL = { L: "#f6bc68", g: "#d8904a", M: "#b86c30", D: "#7c3e20" };

  function scene(f) {
    // 天板を斜めの光が左から右へ走る
    const sx = f - 3;
    stool.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        const u = i + (1 - (j % 6)) - sx;
        const lit = (ch === "L" || ch === "g") && f < 26 && u >= -1 && u <= 1;
        px(3 + i, 4 + j, lit ? (u === 0 ? "#fffbe0" : "#ffe0a0") : PAL[ch]);
      }
    });
    // 光が抜けたあとのきらめき
    if (f >= 28 && f < 40) {
      const r = f < 31 || f >= 37 ? 1 : 2;
      dot(6, 6, "#ff9c18");
      for (let k = 1; k <= r; k++) {
        const c = k === 1 ? "#ffb828" : "#ffd45c";
        dot(6 - k, 6, c); dot(6 + k, 6, c); dot(6, 6 - k, c);
        if (k === 1) dot(6, 7, c);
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
return furn_stool_step_8bit;
},
function(){
const furn_bedside_lamp_8bit = (() => {
  // 丸いナイトライト　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }
  function mix(a, b, t) {
    return "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  }

  function scene(f) {
    const glow = (1 - Math.cos(f * Math.PI / 24)) / 2;
    art(4, 4, [
      ".....CCCCCC.....",
      "...CCYYYYYYCC...",
      "..CYWWYYYYYYCC..",
      ".CYWWYYYYYYYYCc.",
      ".CYWYYYYYYmmYCc.",
      ".CYYYYYYYYmmYCc.",
      ".CYYYYYYYYYYYCc.",
      ".CCYYmYYYYYYCcc.",
      "..CCYYYYYYCCcc..",
      "..cCCCCCCCCccc..",
      "...ccCCCCcccc...",
      ".....cccccc.....",
      "....tttttttb....",
      "...ttTTTTTTbb...",
      "..ttTTTTsTTTbb..",
      "..bbbbbbbbbbbb.."
    ], {
      C: mix("#e4e4f4", "#ffd878", glow),
      c: mix("#aeaacc", "#ee9844", glow),
      Y: mix("#f8f8ff", "#fff2b8", glow),
      m: mix("#d4d2e8", "#ffd484", glow),
      W: "#ffffff",
      t: "#e8a860", T: "#c07c40", b: "#844a28",
      s: mix("#c8c0b0", "#fff27c", glow)
    });
    // 明るさに合わせて光の筋が伸びる
    if (glow > 0.35) {
      const a = "#f59a14", b = "#ffc238";
      dot(2, 10, a); dot(21, 10, a); dot(4, 5, a); dot(19, 5, a); dot(11, 1, a); dot(12, 1, a);
      if (glow > 0.75) {
        dot(2, 9, b); dot(2, 11, b); dot(21, 9, b); dot(21, 11, b); dot(3, 4, b); dot(20, 4, b);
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
return furn_bedside_lamp_8bit;
},
function(){
const app_dishwasher_mini_8bit = (() => {
  // 卓上食洗機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, Math.floor(i / S), 1, 1);
    }
  }
  // 庫内だけに描く
  function inside(x, y, c) {
    if (x >= 6 && x <= 16 && y >= 8 && y <= 14) px(x, y, c);
  }

  function scene(f) {
    rect(4, 5, 16, 1, "#ffffff");
    rect(3, 6, 18, 10, "#eef3ff");
    rect(19, 6, 2, 10, "#aebbdc");
    rect(7, 6, 9, 1, "#66769c");
    rect(5, 7, 13, 9, "#24345c");
    rect(6, 8, 11, 7, "#2f64a8");
    rect(6, 8, 11, 1, "#4a88cc");
    // 丸い白皿とかご
    [
      "..WWW..",
      ".WWWWW.",
      "WWbbbWW",
      "WWbWbWW",
      "WWbbbWs",
      ".WWWWs.",
      "..sss.."
    ].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(8 + i, 8 + j, { W: "#ffffff", s: "#b4c6e8", b: "#8cacdc" }[row[i]]);
    });
    px(8, 14, "#9cb0d8"); px(14, 14, "#9cb0d8");
    // 左右の下から噴き上がる水しぶき
    for (let k = 0; k < 6; k++) {
      const p = (f + k * 2) % 12;
      const side = k % 2 ? 1 : -1;
      const x = 11 + side * (5 - Math.round(p * (1 + (k % 3)) / 9));
      const y = 14 - Math.round(Math.sin(p * Math.PI / 14) * (4 + (k % 3)));
      inside(x, y, p < 6 ? "#b8f8ff" : "#4cd0ff");
      inside(x, y + 1, "#3cb4f0");
    }
    // 泡が膨らんで弾ける
    for (const [x, y, off] of [[7, 9, 0], [15, 9, 8]]) {
      const p = (f + off) % 16;
      if (p < 4) inside(x, y, "#ffffff");
      else if (p < 9) {
        inside(x, y - 1, "#d8faff"); inside(x - 1, y, "#d8faff"); inside(x + 1, y, "#d8faff"); inside(x, y + 1, "#d8faff");
      } else if (p < 11) {
        inside(x - 1, y - 1, "#ffffff"); inside(x + 1, y - 1, "#ffffff"); inside(x - 1, y + 1, "#ffffff"); inside(x + 1, y + 1, "#ffffff");
      }
    }
    rect(3, 16, 18, 3, "#cbd5f0");
    rect(19, 16, 2, 3, "#96a4c8");
    rect(3, 16, 16, 1, "#dfe7fc");
    px(6, 17, "#1ca8e8"); px(8, 17, "#66769c"); px(10, 17, "#66769c");
    const on = Math.floor(f / 6) % 2 === 0;
    px(15, 17, on ? "#38f088" : "#209860"); px(16, 17, on ? "#38f088" : "#209860");
    rect(5, 19, 2, 1, "#46507a");
    rect(17, 19, 2, 1, "#46507a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return app_dishwasher_mini_8bit;
},
function(){
const app_electric_griddle_8bit = (() => {
  // たこ焼きホットプレート　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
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
    post.push([x, y, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 2 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "#8e86ac");
    }
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const BALLS = [[4, 7], [10, 7], [16, 7], [4, 12], [10, 12], [16, 12]];

  function scene(f) {
    rect(3, 9, 19, 9, "#4a3c58");
    rect(3, 9, 19, 1, "#746484");
    for (const [x, y] of BALLS) {
      art(x, y, [
        ".SSS.",
        "SSmSS",
        "OmSmS",
        "HOOaO",
        ".ooo."
      ], { S: "#843010", m: "#fff0c4", a: "#48a840", H: "#ffe488", O: "#fab244", o: "#c46c1c" });
    }
    // 順番に艶が走る
    const [bx, by] = BALLS[Math.floor(f / 8)];
    const t = f % 8;
    if (t >= 1 && t <= 6) {
      px(bx + 1 + (t > 3 ? 1 : 0), by + 1, "#ffffff");
      px(bx + 1, by + 2, "#fff0b0");
      if (t >= 2 && t <= 5) px(bx + 2, by, "#fff6d0");
    }
    rect(3, 18, 19, 1, "#ff7468");
    rect(3, 19, 19, 1, "#e02c38");
    rect(4, 20, 17, 1, "#a01830");
    rect(10, 19, 5, 1, "#6c1028");
    px(11, 19, "#f4f6ff"); px(12, 19, "#c4cce4"); px(13, 19, "#f4f6ff");
    px(6, 19, Math.floor(f / 6) % 2 ? "#ffd848" : "#ff9c30");
    steam(6, 5, 5, f, 0);
    steam(12, 5, 5, f, 1);
    steam(18, 5, 5, f, 2);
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
return app_electric_griddle_8bit;
},
function(){
const app_hand_blender_8bit = (() => {
  // ハンドブレンダー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }
  function bubble(x, y, p) {
    const blue = "#1c94dc", pale = "#74d4ff";
    if (p < 4) {
      dot(x, y, blue);
    } else if (p < 11) {
      dot(x, y - 1, blue); dot(x - 1, y, blue); dot(x + 1, y, pale); dot(x, y + 1, pale);
    } else if (p < 13) {
      dot(x - 1, y - 1, pale); dot(x + 1, y - 1, pale); dot(x - 1, y + 1, pale); dot(x + 1, y + 1, pale);
    }
  }

  function scene(f) {
    art(8, 2, [
      "...WWW...",
      "..WHWWg..",
      "..WHbWg..",
      "..WHBWg..",
      "..WHbWg..",
      "..WHWWg..",
      "..WHWgg..",
      "...ddd...",
      "...MLm...",
      "...MLm...",
      "...MLm...",
      "...MLm...",
      "..MLLMm..",
      ".MLkLkMm.",
      "MLLkLkMMm",
      "mmmmmmmmm"
    ], { W: "#f4f7ff", H: "#ffffff", g: "#b6c2e0", b: "#24a0ec", B: "#80dcff", d: "#5c688c", M: "#a4b2d4", L: "#eef6ff", m: "#6c7aa4", k: "#33264a" });
    // 電源コード
    for (const [x, y] of [[13, 1], [14, 1], [15, 2], [16, 3], [17, 3], [18, 2], [19, 2]]) dot(x, y, K);
    // ボタンの点灯
    if (f % 12 < 6) { px(12, 5, "#d8fbff"); }
    // ガードの下で銀刃が回転する
    px(12, 18, "#c4d0ec");
    const len = [4, 3, 1, 3][f % 4];
    for (let i = -len; i <= len; i++) px(12 + i, 19, i === 0 ? "#ffffff" : (i < 0) === (f % 8 < 4) ? "#e8f2ff" : "#8c9cc4");
    // 刃の周りで跳ねる小さな水
    const s = f % 6;
    if (s < 4) {
      dot(7 - Math.floor(s / 2), 19 - (s < 2 ? s : 3 - s), "#38b8f8");
      dot(17 + Math.floor(s / 2), 19 - (s < 2 ? s : 3 - s), "#38b8f8");
    }
    // 泡粒が浮かんで弾ける
    for (const [x, y, off] of [[4, 17, 0], [19, 17, 7], [5, 11, 11], [19, 9, 3]]) {
      const p = (f + off) % 16;
      bubble(x, y - Math.floor(p / 5), p);
    }
    bubble(3, 17 - Math.floor(((f + 8) % 24) / 4), ((f + 8) % 24) >> 1);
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
return app_hand_blender_8bit;
},
function(){
const app_desk_heater_8bit = (() => {
  // 小型足元ヒーター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const HOT = ["#f4501c", "#ff7a18", "#ffa428", "#ffd048"];

  function scene(f) {
    art(3, 4, [
      "..WWWWWWWW..",
      ".WHHWWWWWWg.",
      "WWHWbbWWrWgg",
      "WHWWWWWWWWgg",
      "WHkkkkkkkWgg",
      "WHkkkkkkkWgg",
      "WHkkkkkkkWgg",
      "WHkkkkkkkWgg",
      "WHkkkkkkkWgg",
      "WHkkkkkkkWgg",
      "WHkkkkkkkWgg",
      "WHWWWWWWWWgg",
      "WWWWWWWWWggg",
      ".gggggggggg.",
      "..dd....dd.."
    ], { W: "#f2f4fc", H: "#ffffff", g: "#b2bcda", k: "#54283c", b: "#64708c", r: f % 24 < 12 ? "#ff4838" : "#ffb0a0", d: "#4c5474" });
    // 吹き出し口の熱が揺らぐ
    for (let j = 0; j < 3; j++) {
      const y = 9 + j * 2;
      const heat = Math.round(1.5 + Math.sin(f * Math.PI / 12 + j * 2) * 1.4);
      for (let x = 6; x <= 10; x++) px(x, y, HOT[x === 8 ? Math.min(3, heat + 1) : x === 6 || x === 10 ? Math.max(0, heat - 1) : heat]);
    }
    // 前へ流れる暖気の波
    for (let s = 0; s < 3; s++) {
      for (let x = 16; x <= 21; x++) {
        if ((x - Math.floor(f / 2) + s * 2 + 48) % 6 >= 4) continue;
        const y = 8 + s * 4 + Math.round(Math.sin((x - f / 2) * Math.PI / 3 + s * 2) * 0.9);
        dot(x, y, "#f46410");
        dot(x, y + 1, "#ffb430");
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
return app_desk_heater_8bit;
},
function(){
const app_electric_fan_stand_8bit = (() => {
  // リビング扇風機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const cx = 10, cy = 8, step = Math.PI * 2 / 5;
    // 8コマで羽根1枚分まわる
    const rot = (f % 8) * step / 8;
    for (let y = 2; y <= 14; y++) {
      for (let x = 4; x <= 16; x++) {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d > 6.35) continue;
        let c = "#d6ecff";
        if (d > 5.25) c = dx + dy < 0 ? "#f6faff" : "#a6b4da";
        else {
          const a = (((Math.atan2(dy, dx) - rot - d * 0.24) % step) + step) % step / step;
          if (a < 0.56) c = a < 0.18 ? "#6ccaff" : a < 0.42 ? "#2490f4" : "#135cbc";
        }
        if (d < 1.6) c = dx < 0 || dy < 0 ? "#ffffff" : "#b4c0e0";
        px(x, y, c);
      }
    }
    px(cx, cy, "#66749c");
    rect(9, 15, 1, 4, "#f4f8ff");
    rect(10, 15, 1, 4, "#c4d0ec");
    rect(11, 15, 1, 4, "#8894b8");
    rect(6, 19, 9, 1, "#f4f8ff");
    rect(5, 20, 11, 1, "#a6b4da");
    px(8, 19, "#24a0f8"); px(10, 19, "#ff6890"); px(12, 19, "#34c870");
    // 涼しい風の筋
    for (let s = 0; s < 3; s++) {
      for (let x = 18; x <= 21; x++) {
        if ((x - f + s * 3 + 48) % 6 >= 4) continue;
        dot(x, 4 + s * 4 + Math.round(Math.sin((x - f) * Math.PI / 3 + s) * 0.8), s === 1 ? "#1c8ce4" : "#48b8f8");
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
return app_electric_fan_stand_8bit;
},
function(){
const app_futon_dryer_8bit = (() => {
  // 白い布団乾燥機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(3, 2, [
      "....HhHhHhHh.....",
      "...HHhHhHhHhH....",
      "...HHhHhHhHhHh...",
      "...hhh.....HHH...",
      "...HHH.....hhh...",
      "...hhh.....HHH...",
      "...HHH....ggggg..",
      "...hhh...WWWWWWg.",
      "...HHH..WWWWWWWWg",
      "...hhh..dkkkkkkkd",
      ".WWWWWWWW........",
      "WWVWWWWWWg.......",
      "WVWOOWvvvgg......",
      "WVOyOOWWWgg......",
      "WWWOOWvvvgg......",
      "WWWWWWWWWgg......",
      ".gggggggg........",
      ".dd....dd........"
    ], { H: "#f6f8ff", h: "#9ca8c8", W: "#eef1fc", V: "#ffffff", g: "#b0bada", v: "#7884a8", d: "#4c5474", k: f % 12 < 6 ? "#ff8a20" : "#ffb83c", O: "#ff8c1c", y: f % 16 < 8 ? "#fff0a0" : "#ffc848" });
    // ホース先から流れる温かな風
    for (const [base, seed] of [[16, 0], [20, 3]]) {
      for (let y = 13; y <= 20; y++) {
        if ((y - Math.floor(f / 2) + seed + 48) % 6 >= 4) continue;
        const x = base + Math.round(Math.sin((y - f / 2) * Math.PI / 3 + seed) * 0.9);
        dot(x, y, y < 17 ? "#f46410" : "#ffa428");
      }
    }
    // 風の間の小さな熱の粒
    const p = f % 12;
    if (p < 8) dot(18, 13 + p, "#ffb830");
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
return app_futon_dryer_8bit;
},
function(){
const app_mini_radio_clock_8bit = (() => {
  // 卓上時計ラジオ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // アンテナ
    px(16, 7, "#9aa6c4"); px(17, 6, "#c8d2ec"); px(18, 5, "#c8d2ec"); px(19, 4, "#c8d2ec");
    px(20, 3, "#ff4454");
    rect(4, 8, 16, 1, "#fff8e0");
    rect(3, 9, 18, 9, "#f8e2b0");
    rect(3, 9, 1, 9, "#fff8e0");
    rect(19, 9, 2, 9, "#d4aa74");
    rect(4, 18, 16, 1, "#b4845c");
    const beat = f % 12 < 4;
    for (let y = 10; y <= 17; y++) {
      for (let x = 4; x <= 12; x++) {
        const d = Math.hypot(x - 8.5, y - 13.5);
        if (d > 4.2) continue;
        if (d > 3.1) px(x, y, "#8c5434");
        else px(x, y, (x + y) % 2 ? "#4c2c38" : beat && d < 1.8 ? "#f0bc84" : "#a87454");
      }
    }
    // 青く光る表示窓
    rect(13, 10, 7, 5, "#5c3830");
    rect(14, 11, 5, 3, "#1458b4");
    // 音に合わせて動くレベル表示
    for (let k = 0; k < 3; k++) {
      const h = 2 + Math.round(Math.sin(f * Math.PI / 6 + k * 2.1));
      for (let j = 0; j < h; j++) px(14 + k * 2, 13 - j, j === 2 ? "#ffffff" : "#8cf4ff");
    }
    for (const x of [14, 17]) {
      rect(x, 16, 2, 2, "#94562c");
      px(x, 16, "#e4a464");
    }
    rect(5, 19, 2, 1, "#70442c");
    rect(17, 19, 2, 1, "#70442c");
    // スピーカーから揺れる音の光
    const COL = ["#1ca4ec", "#f45c9c", "#f89c10"];
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 8) % 24;
      const x = 5 + k * 4 + Math.round(Math.sin(p * Math.PI / 6)), y = 6 - Math.floor(p / 5);
      dot(x, y, COL[k]);
      if (p >= 5 && p < 17) {
        dot(x - 1, y, COL[k]); dot(x + 1, y, COL[k]); dot(x, y - 1, COL[k]); dot(x, y + 1, COL[k]);
        dot(x, y, "#ffffff");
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
return app_mini_radio_clock_8bit;
},
function(){
const app_water_flosser_8bit = (() => {
  // 卓上ジェットウォッシャー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([x, y, c]);
  }
  function flush() {
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // ふたと透明タンク
    rect(4, 3, 6, 1, "#ffffff");
    rect(3, 4, 8, 1, "#b8c4e4");
    rect(3, 5, 8, 8, "#dcf4ff");
    for (let x = 3; x <= 10; x++) {
      const top = 7 + Math.round((Math.sin(x * 0.8 + f * Math.PI / 12) + 1) / 2);
      for (let y = top; y <= 12; y++) px(x, y, y === top ? "#b4ecff" : x >= 9 ? "#1c80d4" : "#3cacf4");
    }
    rect(4, 6, 1, 6, "#ffffff");
    for (const [x, off] of [[6, 0], [8, 8]]) px(x, 12 - Math.floor(((f + off) % 16) / 4), "#e8fcff");
    // 本体
    rect(3, 13, 15, 1, "#ffffff");
    rect(3, 14, 15, 4, "#eef2fc");
    rect(16, 14, 2, 4, "#aebadc");
    rect(3, 18, 15, 1, "#aebadc");
    rect(6, 15, 2, 2, "#1c8ce4"); px(6, 15, "#90d8ff");
    px(10, 16, f % 16 < 8 ? "#30e078" : "#18985c"); px(12, 16, "#76829c"); px(13, 16, "#76829c");
    rect(4, 19, 2, 1, "#46507a");
    rect(15, 19, 2, 1, "#46507a");
    // ハンドルと細いノズル
    rect(14, 8, 3, 5, "#f4f8ff");
    rect(16, 8, 1, 5, "#aebadc");
    rect(14, 10, 3, 1, "#1c8ce4");
    px(15, 7, "#c4d0ec"); px(15, 6, "#c4d0ec"); px(16, 5, "#c4d0ec"); px(17, 5, "#e8f0ff");
    // まっすぐな水流と水滴
    for (let x = 18; x <= 21; x++) dot(x, 5, (x - f + 48) % 3 === 0 ? "#98e4ff" : "#1c98ec");
    for (const [x, off] of [[20, 0], [21, 6]]) {
      const p = (f + off) % 12;
      const y = 6 + Math.floor(p * 0.7);
      dot(x, y, "#30aaf4");
      if (p > 2) dot(x, y - 1, "#90dcff");
    }
    const s = f % 24;
    if (s >= 4 && s < 12) {
      dot(20, 2, "#28a8f8");
      if (s >= 6 && s < 10) { dot(19, 2, "#70d0ff"); dot(21, 2, "#70d0ff"); dot(20, 1, "#70d0ff"); dot(20, 3, "#70d0ff"); }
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
return app_water_flosser_8bit;
}
]);
