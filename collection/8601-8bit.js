window.pixelBatch("8601-8bit",[
function(){
const sport_weightlifting_belt_8bit = (() => {
  // 重量挙げベルト　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    const dy = Math.round(Math.sin(f * Math.PI / 24));
    art(3, 4 + dy, [
      "....LLLLLLLLLL....",
      "..LLHHHHHHHHHHLL..",
      ".LHHHHHHHHHHHHHHL.",
      "LHHttttttttttttHHL",
      "LHttTTTTTTTTTTttHL",
      "LLtT..........TtLL",
      "LLL............LLL",
      "LLLL..........LLLL",
      "LHHHLL......LLHHHL",
      "LHHHHHHHHHHHHHHHHL",
      "LLLLLLLLLLLLLLLLLL",
      "LLLLLLLLLLLLLLLLLL",
      ".DDDDDDDDDDDDDDDD.",
      "...DDDDDDDDDDDD..."
    ], { L: "#98341f", H: "#cc5c34", D: "#541a18", t: "#c8905c", T: "#e8bc84" });
    for (let x = 4; x <= 19; x++) if ((x + Math.floor(f / 3)) % 3 === 0) {
      px(x, x < 6 || x > 17 ? 7 + dy : 6 + dy, "#ffd8a0");
      px(x, 15 + dy, "#ffd8a0");
    }
    art(6, 11 + dy, [
      "KKKKKKKKK",
      "KWWWWWWWK",
      "KWLLLLLSK",
      "KASSSSLSK",
      "KWLLLLLSK",
      "KASSSSLSK",
      "KWLLLLLSK",
      "KSSSSSSSK",
      "KKKKKKKKK"
    ], { K: "#251728", W: "#ffffff", S: "#a4b0cc", A: "#dce4f4", L: "#98341f" });
    px(17, 14 + dy, "#251728"); px(19, 14 + dy, "#251728");
    spark(7, 12 + dy, f % 24 - 4, "#fff2a8");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sport_weightlifting_belt_8bit;
},
function(){
const cloth_japanese_snow_straw_boots_8bit = (() => {
  // わらぐつ　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    const boot = [
      ".YYYYYY..",
      "YDDDDDDY.",
      "yYYYYYYy.",
      "RRRRRRRR.",
      ".yYyYyY..",
      ".YyYyYy..",
      ".yYyYyY..",
      ".YyYyYy..",
      ".yYyYyYY.",
      ".YyYyYyYY",
      "YyYyYyYyY",
      "yYyYyYyYy",
      ".dddddddd"
    ];
    const pal = { Y: "#ffd766", y: "#d9962e", D: "#6a3a1c", d: "#a2641f", R: "#e0303c" };
    const hop = t => (t >= 0 && t < 16 ? Math.round(Math.sin(t / 16 * Math.PI) * 2) : 0);
    const a = hop((f + 8) % 48), b = hop((f + 32) % 48);
    for (const [x, y] of [[3, 6 - a], [12, 7 - b]]) {
      art(x, y, boot, pal);
      art(x + 2, y + 3, ["r.r", ".R.", "r.r"], { r: "#a8142c", R: "#ff6a5c" });
    }
    if (a === 0 && (f + 8) % 48 < 22) { dot(2, 20, "#9fc4e8"); dot(11, 20, "#9fc4e8"); }
    if (b === 0 && (f + 32) % 48 < 22) { dot(11, 21, "#9fc4e8"); dot(22, 20, "#9fc4e8"); }
    spark(20, 5, f % 48 - 2, "#9fd8ff");
    spark(3, 3, f % 48 - 26, "#9fd8ff");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cloth_japanese_snow_straw_boots_8bit;
},
function(){
const drink_taiwan_winter_melon_tea_8bit = (() => {
  // 冬瓜茶　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    const pal = { G: "#8fc4e0", w: "#e8f8ff", A: "#f0a030", a: "#c46a14", d: "#8a3c0c", T: "#fff4dc", t: "#d8bc98" };
    art(5, 5, [
      "GGGGGGGGGGGGGG",
      "GwwwwwwwwwwwwG",
      ".GwwwwwwwwwwG.",
      ".GAAAAAAAAAAG.",
      ".GAAAAAAAAAAG.",
      ".GwAAAAAAAAaG.",
      ".GwaaaaaaaaaG.",
      "..Gaaaaaaaad..",
      "..Gaaaaaaadd..",
      "..GaadddddddG.",
      "..GdTtdTtdTtG.",
      "..GTtdTtdTtdG.",
      "..GdTtTtdTtdG.",
      "..GGGGGGGGGGG.",
      "...GGGGGGGGG.."
    ], pal);
    const bob = Math.round(Math.sin(f * Math.PI / 12) * 0.6);
    const ice = ["IIII", "IWII", "IIiI", "iiii"];
    const ip = { I: "#ffe4a8", i: "#f8bc58", W: "#ffffff" };
    art(7, 8 + bob, ice, ip);
    art(12, 10 - bob, ice, ip);
    line(14, 9, 16, 3, "#3aa86a");
    px(17, 3, "#3aa86a");
    const dy = Math.floor(f / 2) % 24;
    if (dy < 12) { dot(6, 7 + dy, "#ffffff"); dot(6, 6 + dy, "#bfe8ff"); }
    spark(8, 9, f % 24 - 3, "#fff2a8");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_taiwan_winter_melon_tea_8bit;
},
function(){
const toy_wooden_balance_boat_8bit = (() => {
  // 動物バランス舟　12fps・48コマ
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

  function scene(f) {
    const tilt = Math.sin(f * Math.PI / 24) * 0.2;
    function part(x, y, rows, pal) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const gx = x + i, gy = y + j;
          px(gx + Math.round((15 - gy) * tilt * 0.6), gy + Math.round((gx - 11.5) * tilt), pal[row[i]]);
        }
      });
    }
    part(3, 8, [
      "....EEEE",
      "E..EEeee",
      "E.EKEeee",
      "EEEEEeee",
      "..WWEeeE",
      "..EEEEEE",
      "..EE..EE"
    ], { E: "#b4c0dc", e: "#7480a4", K: "#251728", W: "#ffffff" });
    part(6, 3, [
      ".MMMM.",
      "MFFFFM",
      "MKFFKM",
      "MFNNFM",
      ".MFFM."
    ], { M: "#c4561a", F: "#ffc24a", K: "#251728", N: "#7a3018" });
    part(13, 3, [
      ".n.n...",
      ".YYY...",
      "YKYY...",
      "WWYY...",
      "..Yo...",
      "..YY...",
      "..oY...",
      "..YYYYY",
      "..YoYoY",
      "..Y...Y",
      "..Y...Y"
    ], { n: "#8a4a18", Y: "#ffd84a", o: "#c86c14", K: "#251728", W: "#fff0c0" });
    part(3, 14, [
      "BB..............BB",
      "BCCCCCCCCCCCCCCCCB",
      ".BBBBBBBBBBBBBBBB.",
      "..bbbbbbbbbbbbbb..",
      "....bbbbbbbbbb...."
    ], { B: "#2a6fd8", C: "#7cc4ff", b: "#1a3f8c" });
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return toy_wooden_balance_boat_8bit;
},
function(){
const deco_swedish_wooden_rooster_8bit = (() => {
  // 北欧の木彫り鶏　12fps・48コマ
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
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    const nod = (f % 48 >= 12 && f % 48 < 30) ? 1 : 0;
    const pal = { W: "#fff4dc", w: "#e0c49a", R: "#e0303c", B: "#2a62c8", Y: "#ffc422", K: "#251728", g: "#2f9a54" };
    art(13, 5, [
      "...RRR.",
      ".RRRRRR",
      ".RBBBBR",
      "RBBYYBB",
      "BBYY.BB",
      "BYYRR..",
      "BRRR...",
      "RR....."
    ], pal);
    oval(11, 14, 6, 3.6, "#fff4dc");
    rect(8, 17, 7, 1, "#e0c49a");
    rect(6, 10, 4, 4, "#fff4dc");
    art(5 - nod, 3 + nod, [
      "..R.R.",
      ".RRRRR",
      ".WWWW.",
      ".WKWWW",
      "YYWWWW",
      ".YRWWW",
      "..RWWW"
    ], pal);
    art(7, 12, [".R.", "RYR", ".R."], pal);
    art(11, 13, [".B.", "BYB", ".B."], pal);
    px(10, 16, "#2f9a54"); px(15, 15, "#e0303c"); px(14, 11, "#2a62c8");
    px(10, 17, "#c8901c"); px(13, 17, "#c8901c");
    art(5, 18, [
      ".BBBBBBBBBBB.",
      "BYBYBYBYBYBYB",
      "BBBBBBBBBBBBB"
    ], pal);
    spark(8, 13, f % 48 - 32, "#ffe070");
    spark(20, 4, f % 48 - 4, "#ffe070");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return deco_swedish_wooden_rooster_8bit;
},
function(){
const mat_raw_pyromorphite_green_8bit = (() => {
  // 緑鉛鉱　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    function crystal(x, y, h) {
      rect(x - 1, y, 5, h, "#1e4a14");
      rect(x, y - 1, 3, 1, "#1e4a14");
      px(x, y, "#e8ff9a"); px(x + 1, y, "#f6ffd0"); px(x + 2, y, "#b4ec2a");
      rect(x, y + 1, 1, h - 1, "#b4ec2a");
      rect(x + 1, y + 1, 1, h - 1, "#84cc1c");
      rect(x + 2, y + 1, 1, h - 1, "#4c9414");
    }
    art(3, 14, [
      "..nnnnnnnnnnnn....",
      ".nmmmmmmmmmmmmnn..",
      "nmmnmmmmnmmmmmmmn.",
      "mmmmmmmmmmmmnmmmmm",
      ".dmmnmmmmmmmmmmmd.",
      "..ddddmmmmmmdddd..",
      ".....dddddddd....."
    ], { n: "#c08a54", m: "#8a5430", d: "#543020" });
    crystal(9, 3, 11);
    crystal(5, 7, 9);
    crystal(14, 6, 10);
    crystal(3, 12, 5);
    crystal(12, 10, 7);
    crystal(7, 12, 5);
    crystal(17, 11, 5);
    const tips = [[10, 3], [15, 6], [6, 7], [13, 10], [18, 11], [8, 12]];
    tips.forEach(([x, y], i) => spark(x, y, (f - i * 8 + 48) % 48, "#f4ff70"));
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_raw_pyromorphite_green_8bit;
},
function(){
const inst_indian_veena_twin_8bit = (() => {
  // ヴィーナ　12fps・48コマ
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
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    for (let o = -1; o <= 1; o++) line(7 + o, 15, 18 + o, 5, o === 1 ? "#5a1c18" : "#9a3420");
    oval(16, 10, 2.9, 2.9, "#8a2c1c");
    oval(15.6, 9.6, 1.4, 1.4, "#d0602c");
    oval(8, 15, 4.6, 4.6, "#8a2c1c");
    oval(7.4, 14.4, 2.8, 2.8, "#c05028");
    oval(7.4, 14.4, 1.3, 1.3, "#ffc83c");
    px(7, 14, "#8a2c1c");
    line(8, 14, 18, 4, "#ffe9b0");
    for (let i = 0; i < 4; i++) { px(12 + i * 2, 11 - i * 2, "#ffc83c"); }
    art(16, 2, [
      ".YYY.",
      "YYKYY",
      "YYYRR",
      ".Yy..",
      ".y..."
    ], { Y: "#ffc83c", y: "#c8801c", K: "#251728", R: "#e0303c" });
    const wob = f % 12 < 6 ? 0 : 1;
    px(11 + wob, 12, "#fff6d8");
    const r = 5.6 + (f % 16) / 16 * 1.6;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      const x = Math.round(8 + Math.cos(a) * r), y = Math.round(15 + Math.sin(a) * r);
      if (x >= 2 && y >= 2 && x <= 21 && y <= 21 && !g[y * S + x] && (i + Math.floor(f / 16)) % 2 === 0) dot(x, y, "#f0a818");
    }
    spark(20, 9, f % 48 - 10, "#ffd850");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_indian_veena_twin_8bit;
},
function(){
const tool_wood_drawknife_curved_8bit = (() => {
  // 両手引き削り刃　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const t = f % 48;
    const pull = t < 8 ? 0 : t < 26 ? Math.round((t - 8) / 18 * 3) : Math.round((48 - t) / 22 * 3);
    const y = 4 + pull;
    art(3, y, [
      "......SSSSSS......",
      "..SSSSAAAAAASSSS..",
      "SSAAAAssssssAAAASS",
      "SAssssWWWWWWssssAS",
      "SWWWWW......WWWWWS",
      ".SS............SS."
    ], { S: "#5c6888", W: "#ffffff", A: "#c4d2e8", s: "#8e9ec0" });
    for (const [x, dir] of [[4, -1], [19, 1]]) {
      rect(x - (dir > 0 ? 1 : 0), y + 6, 2, 2, "#8e9ec0");
      art(x - 2 + (dir > 0 ? 0 : 0), y + 8, [
        "yYYy",
        "WOOo",
        "WOOo",
        "WOOo",
        "yOOy",
        ".oo."
      ], { y: "#8a5a20", Y: "#ffc83c", W: "#ffd090", O: "#d88a38", o: "#9a5220" });
    }
    const gx = 4 + (f % 24);
    if (gx >= 6 && gx <= 18) { const gy = gx < 9 || gx > 14 ? y + 4 : y + 3; dot(gx, gy, "#fff6b0"); dot(gx, gy - 1, "#ffffff"); dot(gx + 1, gy, "#ffffff"); }
    if (pull >= 1) art(9, 8 + pull + Math.min(3, Math.floor(t / 12)), [".TT.", "T..t", ".tt."], { T: "#f4c880", t: "#b88038" });
    if (pull >= 2) art(11, 14 + pull, ["TT.", ".tT"], { T: "#f4c880", t: "#b88038" });
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return tool_wood_drawknife_curved_8bit;
},
function(){
const daily_wood_spaghetti_spoon_8bit = (() => {
  // パスタサーバー　12fps・48コマ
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
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    for (let o = -1; o <= 1; o++) line(10 + o, 10, 19 + o, 19, o < 0 ? "#e8a850" : o > 0 ? "#8a4c1c" : "#c47c30");
    px(19, 20, "#8a4c1c");
    const cx = 8 + sway, cy = 8 - sway;
    line(cx + 2, cy + 2, 11, 11, "#c47c30");
    oval(cx, cy, 4.3, 4.3, "#c47c30");
    oval(cx - 0.6, cy - 0.6, 3.2, 3.2, "#e8a850");
    for (const [x, y] of [[0, -5], [-4, -4], [-5, 0], [-4, 4], [4, -4]]) {
      rect(cx + x, cy + y, 1, 1, "#e8a850");
      px(cx + x - Math.sign(x), cy + y - Math.sign(y), "#c47c30");
    }
    oval(cx, cy, 1.6, 1.6, "#4a2410");
    px(cx, cy, ""); px(cx, cy, "#2c160c");
    g[cy * S + cx] = ""; g[cy * S + cx + 1] = ""; g[(cy + 1) * S + cx] = "";
    px(14, 13, "#8a4c1c"); px(16, 16, "#8a4c1c");
    const k = Math.floor(f / 2) % 24;
    if (k < 9) { dot(10 + k, 9 + k, "#fff4c8"); dot(11 + k, 10 + k, "#ffd880"); }
    spark(cx - 2, cy - 2, f % 48 - 30, "#ffe890");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return daily_wood_spaghetti_spoon_8bit;
},
function(){
const fx_goldfish_water_ripple_8bit = (() => {
  // 金魚の水紋　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    oval(11.5, 11.5, 8.8, 8.8, "#8cdcf8");
    oval(11.5, 11.5, 8, 8, "#2c94d4");
    const r = 1 + (f % 24) / 24 * 6.5;
    for (let i = 0; i < 48; i++) {
      const a = i * Math.PI / 24;
      px(11.5 + Math.cos(a) * r, 11.5 + Math.sin(a) * r, "#78d0f4");
    }
    function fish(a, body, patch, fin) {
      const cells = new Map();
      function blob(da, rad, size, c) {
        const cx = 11.5 + Math.cos(a + da) * rad, cy = 11.5 + Math.sin(a + da) * rad;
        for (let y = Math.floor(cy - 2); y <= cy + 2; y++) {
          for (let x = Math.floor(cx - 2); x <= cx + 2; x++) {
            if ((x - cx) ** 2 + (y - cy) ** 2 <= size * size) cells.set(y * S + x, [x, y, c]);
          }
        }
      }
      const wag = Math.sin(f * Math.PI / 6) * 0.14;
      blob(-0.95 + wag, 6.5, 0.9, fin);
      blob(-0.9 + wag, 4.2, 0.9, fin);
      blob(-0.58, 5.2, 0.8, body);
      blob(-0.28, 5.3, 1.35, body);
      blob(0.06, 5.3, 1.6, body);
      blob(0.02, 5.3, 0.8, patch);
      for (const [x, y] of cells.values()) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + i, y + j, "#0c2c60");
      for (const [x, y, c] of cells.values()) px(x, y, c);
      px(11.5 + Math.cos(a + 0.24) * 5, 11.5 + Math.sin(a + 0.24) * 5, "#251728");
    }
    const a = f * Math.PI / 24;
    fish(a - 0.3, "#ffffff", "#ee2838", "#ffb0b8");
    fish(a + Math.PI - 0.3, "#f43828", "#ffc040", "#ff8c50");
    [[11, 11], [13, 12], [10, 13]].forEach(([x, y], i) => {
      const t = (f + i * 16) % 48;
      if (t < 6) dot(x, y, "#ffffff");
      else if (t < 10) { dot(x - 1, y, "#d8f6ff"); dot(x + 1, y, "#d8f6ff"); dot(x, y - 1, "#d8f6ff"); }
    });
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_goldfish_water_ripple_8bit;
}
]);
