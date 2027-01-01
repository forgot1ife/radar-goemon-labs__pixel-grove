window.pixelBatch("9871-8bit",[
function(){
const bg_cyber_city_neon_8bit = (() => {
  // ネオンの未来都市　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 角を丸めた額縁（背景シーン用）
  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return Math.min(x - 3, 20 - x) + Math.min(y - 3, 20 - y) > 1;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  function card(color) {
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) if (inside(x, y)) px(x, y, color(x, y));
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 深い紫の夜空
    card((x, y) => y < 6 ? "#180a38" : y < 9 ? "#3a1470" : y < 12 ? "#7c2498" : "#cc3c98");
    // 縞模様のネオン月
    for (let y = 4; y <= 9; y++) for (let x = 13; x <= 19; x++) {
      if ((x - 15.5) * (x - 15.5) + (y - 6.5) * (y - 6.5) <= 8 && y !== 8) put(x, y, y < 6 ? "#ffb46a" : "#ff5a9c");
    }
    // 瞬く星
    for (const [x, y, ph] of [[5, 4, 0], [11, 4, 0.35], [4, 7, 0.65], [19, 8, 0.2]]) {
      put(x, y, wave(t, 24, ph) > 0 ? "#ffffff" : "#8a6cc8");
    }
    // 高層ビル群
    for (const [x, top, w, body, edge] of [[3, 10, 4, "#1a0c3a", "#38f0f0"], [7, 7, 4, "#0e0824", "#ff5cc0"], [11, 12, 3, "#281254", "#8c58d8"], [14, 9, 3, "#0e0824", "#38f0f0"], [17, 11, 4, "#1a0c3a", "#ff5cc0"]]) {
      rect(x, top, w, 21 - top, body);
      for (let i = 0; i < w; i++) put(x + i, top, edge);
    }
    // 脈打つネオンサイン
    const pink = ["#8c2474", "#d8308e", "#ff5cb6", "#ffc4e8"], cyan = ["#14708c", "#1cb4cc", "#30f0ee", "#ccfffa"];
    const neon = (ramp, ph) => ramp[Math.round(1.5 + 1.5 * wave(t, 24, ph))];
    for (let y = 8; y <= 14; y++) put(9, y, y % 3 === 1 ? "#5a1c68" : neon(cyan, 0));
    for (let x = 17; x <= 20; x++) put(x, 13, neon(pink, 0.25));
    put(18, 14, neon(pink, 0.25)); put(19, 14, neon(pink, 0.25));
    rect(4, 12, 2, 2, neon(pink, 0.5));
    rect(14, 11, 2, 1, neon(cyan, 0.7));
    for (const [x, y, ramp, ph] of [[4, 15, cyan, 0.1], [6, 15, cyan, 0.4], [7, 9, pink, 0.6], [7, 12, pink, 0.9], [12, 14, pink, 0.15], [11, 15, cyan, 0.8], [15, 14, pink, 0.45], [15, 16, cyan, 0.3], [18, 16, cyan, 0.65]]) {
      put(x, y, neon(ramp, ph));
    }
    // 屋上のアンテナ
    put(8, 6, "#8878c0"); put(8, 5, "#8878c0"); put(8, 4, t % 24 < 14 ? "#ff3048" : "#7a1830");
    // 濡れた路面の反射
    for (let x = 3; x <= 20; x++) { put(x, 17, "#5a38a8"); for (let y = 18; y <= 20; y++) put(x, y, "#0e0826"); }
    for (const [x, y, ramp, ph] of [[5, 18, pink, 0.5], [9, 18, cyan, 0], [9, 20, cyan, 0], [18, 19, pink, 0.25], [14, 19, cyan, 0.7], [12, 20, pink, 0.15]]) {
      const d = Math.round(wave(t, 16, ph));
      put(x + d, y, neon(ramp, ph)); put(x + d + 1, y, ramp[0]);
    }
    // 空を横切る飛行車
    const cx = Math.floor(t * 24 / 48) - 2;
    put(cx, 5, "#fff6a0"); put(cx - 1, 5, "#30f0ee"); put(cx - 2, 5, "#1c7ca0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return bg_cyber_city_neon_8bit;
},
function(){
const bg_cozy_bedroom_8bit = (() => {
  // 温かな夜の寝室　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 角を丸めた額縁（背景シーン用）
  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return Math.min(x - 3, 20 - x) + Math.min(y - 3, 20 - y) > 1;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  function card(color) {
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) if (inside(x, y)) px(x, y, color(x, y));
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 壁と床
    card((x, y) => y < 17 ? (x % 4 === 0 ? "#643e78" : "#563470") : y === 17 ? "#a86038" : (x + y * 5) % 9 === 0 ? "#5c2e1c" : "#86482a");
    // 三日月の見える窓辺
    rect(10, 4, 7, 7, "#f0bc80");
    rect(11, 5, 5, 5, "#14205a");
    for (const [x, y] of [[13, 5], [14, 5], [12, 6], [13, 6], [12, 7], [13, 7], [13, 8], [14, 8]]) put(x, y, "#ffe45c");
    put(15, 7, wave(t, 24) > 0 ? "#ffffff" : "#6c7cc4");
    put(11, 9, wave(t, 16, 0.5) > 0 ? "#ffffff" : "#6c7cc4");
    rect(10, 11, 7, 1, "#a8683c");
    const s = wave(t, 48) > 0.5 ? 1 : 0;
    for (let y = 3; y <= 10; y++) { put(9, y, "#e0506c"); put(17, y, "#b02c54"); }
    put(9 + s, 11, "#e0506c"); put(17 - s, 11, "#b02c54");
    // ランプのやわらかな光
    const r = 3.6 + wave(t, 24) * 0.7;
    for (let y = 5; y <= 15; y++) for (let x = 3; x <= 8; x++) {
      const d = Math.hypot(x - 5, (y - 10) * 0.9);
      if (d <= r) put(x, y, d <= r - 1.4 ? "#c07470" : "#8a5078");
    }
    art(3, 8, [".YWY.", "YWWYo", "YYYoo", "..m..", "..m.."], { Y: "#ffd254", W: "#fff6bc", o: "#f09a30", m: "#3a2233" }, put);
    // 小さなサイドテーブル
    rect(3, 13, 5, 1, "#eaa45c"); rect(3, 14, 4, 5, "#a05c30");
    put(4, 15, "#ffd880"); put(5, 15, "#ffd880"); rect(3, 17, 4, 1, "#6e3a1e");
    // ベッド
    rect(8, 12, 11, 8, K);
    rect(18, 11, 2, 9, "#c07c40"); rect(18, 11, 2, 1, "#f4b46c"); rect(7, 11, 1, 2, K); rect(20, 11, 1, 9, "#8a4a24");
    rect(8, 13, 1, 7, "#c07c40");
    rect(9, 16, 9, 2, "#f4f6ff"); rect(9, 18, 9, 1, "#7a4020");
    rect(14, 13, 4, 3, "#ffffff"); rect(14, 15, 4, 1, "#b8c0ec"); rect(13, 13, 1, 3, K);
    const br = wave(t, 48) > 0 ? 1 : 0;
    rect(9, 14, 8, 4, "#28a4a8"); rect(9, 14, 5, 1, "#78e4d8"); rect(14, 16, 3, 1, "#78e4d8");
    if (br) { rect(10, 13, 3, 1, "#78e4d8"); rect(10, 14, 3, 1, "#28a4a8"); }
    for (let x = 10; x <= 16; x += 2) put(x, 16, "#ffdc6c");
    rect(9, 17, 8, 1, "#166478");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return bg_cozy_bedroom_8bit;
},
function(){
const furn_study_desk_set_8bit = (() => {
  // 机と椅子のセット　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const wood = { L: "#f8c478", M: "#d8904c", D: "#a05a2c", d: "#6e3a1e" };
    // 小さな木の椅子
    rect(3, 7, 1, 14, "#d8904c"); rect(4, 7, 1, 14, "#a05a2c");
    rect(5, 8, 1, 2, "#f8c478"); rect(5, 11, 1, 1, "#d8904c");
    rect(5, 14, 4, 1, "#f05444"); rect(5, 15, 4, 1, "#a82434");
    rect(5, 16, 4, 1, "#d8904c"); rect(7, 17, 1, 4, "#d8904c"); rect(8, 17, 1, 4, "#a05a2c");
    // 勉強机
    art(9, 11, [
      "LLLLLLLLLLLL",
      "MMMMMMMMMMMM",
      ".Dd...DDDDDD",
      ".Dd...DMMMMD",
      ".Dd...DMLLMD",
      ".Dd...dddddd",
      ".Dd...DMMMMD",
      ".Dd...DMLLMD",
      ".Dd...DDDDDD",
      ".Dd...d....d"
    ], wood);
    // 開いたノート（ページが軽くめくれる）
    const lift = (1 + wave(t, 24)) * 1.1;
    art(9, 9, ["WWWs", "WbbsW", "rrrrrrr"], { W: "#fffdf4", b: "#6c9ce0", s: "#b8aec4", r: "#d83c48" });
    for (let i = 0; i < 3; i++) {
      const h = Math.round(lift * i / 2);
      const x = 13 + i;
      px(x, 10 - 1, "#dcd6e8");
      for (let y = 9 - h; y <= 9; y++) px(x, y, y === 9 - h ? "#fffdf4" : i === 1 ? "#9cc0f4" : "#e8e2f0");
      px(x, 10, "#d83c48");
    }
    if (wave(t, 24, 0.25) > 0.6) px(9, 8, "#fffdf4");
    // 鉛筆立て
    rect(18, 8, 3, 3, "#2cb0a8"); rect(18, 8, 3, 1, "#7ce4d4"); rect(20, 9, 1, 2, "#187c84");
    rect(18, 5, 1, 3, "#ffd028"); px(18, 4, "#3a2233");
    rect(19, 4, 1, 4, "#f04448"); px(19, 3, "#ffc4a0");
    rect(20, 6, 1, 2, "#4c7cf0"); px(20, 5, "#a8c4ff");
    // ひらめきのきらめき
    const a = t % 48;
    if (a < 16) {
      dot(11, 4, "#f7a818");
      if (a > 4 && a < 12) { dot(10, 4, "#ffd84a"); dot(12, 4, "#ffd84a"); dot(11, 3, "#ffd84a"); dot(11, 5, "#ffd84a"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return furn_study_desk_set_8bit;
},
function(){
const furn_sofa_blue_8bit = (() => {
  // 青い二人掛けソファ　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 背もたれ
    rect(6, 6, 12, 1, "#8cbcf8");
    rect(5, 7, 14, 6, "#3c68bc");
    rect(11, 7, 2, 6, "#26468c");
    for (let x = 6; x <= 17; x += 2) px(x, 8, "#a8ccff");
    // 明るい座面と前面
    rect(6, 13, 12, 1, "#b8dcff"); rect(6, 14, 12, 2, "#84b4f8");
    rect(6, 16, 12, 2, "#4474cc"); rect(6, 16, 12, 1, "#2c50a0");
    rect(11, 13, 2, 5, "#5c8cdc");
    for (let x = 7; x <= 17; x += 2) px(x, 17, "#a8ccff");
    // どっしりしたひじ掛け
    for (const x of [3, 18]) {
      rect(x, 10, 3, 1, "#b8dcff"); rect(x, 11, 3, 1, "#6a9ce8");
      rect(x, 12, 3, 7, "#4474cc"); rect(x + 2, 12, 1, 7, "#2c50a0");
    }
    rect(5, 11, 1, 7, "#1c2a5c"); rect(18, 11, 1, 7, "#1c2a5c");
    rect(5, 18, 14, 1, "#243c80");
    // 木の脚
    for (const x of [4, 18]) { rect(x, 19, 2, 1, "#d8904c"); rect(x, 20, 2, 1, "#8a4a24"); }
    // ぽよんと弾む丸クッション
    const pal = { W: "#ffffff", s: "#ccd8f6", d: "#98a8d8" };
    const round = [".WWW.", "WWWWs", "WWWWs", "WWssd", ".ddd."];
    const flat = [".WWWW.", "WWWWWs", "WWssdd", ".dddd."];
    const tall = [".WW.", "WWWs", "WWWs", "WWWs", "WWsd", ".dd."];
    function cushion(cx, q) {
      let rows = round, x = cx, y = 10, lift = 0;
      if (q < 4 || (q >= 14 && q < 17)) { rows = flat; y = 11; if (cx > 11) x = cx - 1; }
      else if (q < 7 || (q >= 11 && q < 14)) { rows = tall; x = cx + (cx < 11 ? 0 : 1); y = 9; lift = 1; }
      else if (q < 11) lift = 2;
      rect(cx + 1, 15, 3, 1, "#4a78c8");
      art(x, y - lift, rows, pal);
    }
    cushion(6, t % 24);
    cushion(13, (t + 12) % 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return furn_sofa_blue_8bit;
},
function(){
const furn_dining_set_8bit = (() => {
  // 小さな食卓セット　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 向かい合う二脚の椅子
    for (const [back, inner, seat, leg] of [[3, 4, 3, 6], [20, 19, 16, 17]]) {
      rect(back, 8, 1, 13, "#d8904c"); rect(inner, 8, 1, 13, "#a05a2c");
      px(back, 8, "#f8c478"); px(inner, 8, "#f8c478");
      rect(inner, 10, 1, 3, "#f05444");
      rect(seat, 15, 5, 1, "#f05444"); rect(seat, 16, 5, 1, "#a82434");
      rect(leg, 17, 1, 4, "#b87038");
    }
    // 丸い木のテーブル
    rect(8, 12, 8, 1, "#ffd08c"); rect(7, 13, 10, 1, "#e09c54"); rect(8, 14, 8, 1, "#96522a");
    rect(11, 15, 1, 4, "#d8904c"); rect(12, 15, 1, 4, "#8a4a24");
    rect(9, 19, 6, 1, "#d8904c"); rect(9, 20, 2, 1, "#8a4a24"); rect(13, 20, 2, 1, "#8a4a24");
    // カップと一輪挿し
    rect(8, 10, 2, 2, "#ffffff"); px(9, 11, "#b8c4ec"); px(8, 10, "#8a4a24");
    rect(14, 10, 2, 2, "#44c4bc"); px(15, 11, "#1c8488"); px(14, 10, "#8a4a24");
    rect(11, 10, 2, 2, "#5c8cf0"); px(12, 11, "#3454b4");
    const s = Math.round(wave(t, 48));
    px(11, 9, "#3c9a3c"); px(12, 8, "#3c9a3c"); px(10, 9, "#7cd04c");
    art(11 + s, 5, [".P.", "PYP", ".P."], { P: "#ff6ca4", Y: "#ffe04c" });
    // 艶が温かく光る
    const a = t % 48;
    if (a < 20) {
      const x = 7 + Math.floor(a / 2);
      px(x, 13, "#fffbe4"); px(x + 1, 12, "#fffbe4");
    }
    if (a >= 20 && a < 30) {
      dot(15, 7, "#f7a818");
      if (a > 22 && a < 28) { dot(14, 7, "#ffd84a"); dot(16, 7, "#ffd84a"); dot(15, 6, "#ffd84a"); dot(15, 8, "#ffd84a"); }
    }
    // 湯気
    for (const [x, ph] of [[8, 0], [15, 12]]) {
      const p = (t + ph) % 24;
      for (let k = 0; k < 2; k++) {
        const y = 8 - Math.floor(p / 8) - k * 2;
        dot(x + Math.round(wave(p + k * 6, 24)), y, "#a49cc0");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return furn_dining_set_8bit;
},
function(){
const furn_bed_pink_8bit = (() => {
  // ピンクのシングルベッド　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 白いフレーム
    rect(3, 7, 1, 14, "#ffffff"); rect(4, 7, 1, 14, "#c4cce8");
    px(3, 6, "#ffffff"); px(4, 6, "#ffffff");
    rect(19, 11, 1, 10, "#ffffff"); rect(20, 11, 1, 10, "#c4cce8"); px(19, 10, "#ffffff"); px(20, 10, "#ffffff");
    // マットレスと側板
    rect(5, 14, 14, 2, "#f0f2ff"); rect(5, 15, 14, 1, "#c8d0ee");
    rect(5, 16, 14, 1, "#ffffff"); rect(5, 17, 14, 1, "#b0b8dc");
    // ふわふわの白枕
    const p = wave(t, 48);
    rect(6, 9, 3, 1, "#6c74a8"); rect(5, 10, 1, 4, "#6c74a8"); rect(9, 10, 1, 1, "#6c74a8");
    art(5, 10, [".WWW.", "WWWWW", "WWWWs", "sssss"], { W: "#ffffff", s: "#c0c8ec" });
    // ふっくら揺れる掛け布団
    for (let x = 9; x <= 18; x++) {
      let top = 11;
      if (p > 0 && x >= 11 && x <= 17) top = 10;
      if (p > 0.75 && x >= 13 && x <= 15) top = 9;
      if (p < -0.6 && x >= 12 && x <= 16) top = 12;
      for (let y = top; y <= 15; y++) px(x, y, y === top ? "#ffe0ee" : y >= 15 ? "#e46c9c" : "#ffa8c8");
    }
    rect(9, 12, 1, 4, "#ffffff"); px(9, 11, "#ffffff"); px(9, 15, "#d4d8f0");
    for (const [x, y] of [[11, 13], [14, 12], [17, 13]]) { px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y + 1, "#ff6c9c"); }
    // 浮かぶハート
    const a = t % 48;
    if (a >= 4 && a < 44) {
      const x = 11 + Math.round(wave(a, 24)), y = 5 - Math.floor(a / 16);
      [".h.h.", "hwhhh", ".hhh.", "..h.."].forEach((row, j) => {
        for (let i = 0; i < 5; i++) if (row[i] !== ".") dot(x + i, y + j, row[i] === "w" ? "#ff9cc4" : "#f4387c");
      });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return furn_bed_pink_8bit;
},
function(){
const furn_tall_lamp_8bit = (() => {
  // 白いスタンドライト　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // クリーム色に脈打つ布シェード
    const v = wave(t, 48);
    const k = v > 0.6 ? 3 : v > 0 ? 2 : v > -0.6 ? 1 : 0;
    const main = ["#f6d89c", "#ffe6ac", "#fff0bc", "#fff8d4"][k];
    const light = ["#ffecc0", "#fff6d4", "#fffbe8", "#ffffff"][k];
    const shade = ["#d09c64", "#e4ac68", "#f4bc6c", "#ffcc74"][k];
    [[9, 14], [8, 15], [8, 15], [7, 16], [7, 16], [6, 17], [6, 17]].forEach(([l, r], j) => {
      for (let x = l; x <= r; x++) px(x, 3 + j, x <= l + 2 && j > 0 ? light : x >= r - 2 ? shade : main);
    });
    for (let x = 9; x <= 14; x++) px(x, 3, "#ffffff");
    for (const x of [10, 13]) for (let y = 4; y <= 9; y++) px(x, y, k > 1 ? main : shade);
    rect(6, 10, 12, 1, "#c8884c");
    if (k > 1) rect(9, 7, 6, 2, light);
    // すらりとした白いポールと台
    rect(11, 11, 1, 8, "#ffffff"); rect(12, 11, 1, 8, "#aab2d4");
    rect(10, 11, 4, 1, "#d4daf0");
    rect(9, 19, 6, 1, "#ffffff"); rect(8, 20, 8, 1, "#b8c0e0"); px(8, 20, "#d8def4");
    // 下げ紐
    const s = Math.round(wave(t, 24));
    px(15, 11, "#8a6a3c"); px(15, 12, "#8a6a3c"); px(15 + s, 13, "#f0b428"); px(15 + s, 14, "#c08418");
    // あたたかな光の広がり
    if (k > 0) {
      for (const [x, y] of [[4, 9], [19, 9], [5, 12], [18, 12]]) dot(x, y, "#ffc830");
    }
    if (k > 1) {
      for (const [x, y] of [[3, 8], [20, 8], [4, 13], [19, 13], [7, 12], [16, 13]]) dot(x, y, "#ffda58");
    }
    for (const [x, y, ph] of [[4, 4, 0], [19, 3, 0.5]]) {
      const q = wave(t, 24, ph);
      if (q < 0) continue;
      dot(x, y, "#f7a818");
      if (q > 0.7) { dot(x - 1, y, "#ffd84a"); dot(x + 1, y, "#ffd84a"); dot(x, y - 1, "#ffd84a"); dot(x, y + 1, "#ffd84a"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return furn_tall_lamp_8bit;
},
function(){
const furn_bookshelf_tall_8bit = (() => {
  // 背の高い本棚　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 濃いウォールナットの五段本棚
    rect(4, 3, 16, 18, "#86462a");
    rect(3, 2, 18, 1, "#c07844");
    rect(5, 3, 14, 16, "#3c1c14");
    rect(19, 3, 1, 18, "#5a2c1a"); rect(4, 3, 1, 18, "#a45c32");
    for (const y of [7, 10, 13, 16, 19]) rect(5, y, 14, 1, "#b06838");
    rect(5, 20, 14, 1, "#6a3420");
    // 色とりどりのハードカバー
    const tone = { r: "#e8403c", b: "#3c7cec", g: "#44b458", y: "#ffc828", p: "#9c5cd8", o: "#ff8424", w: "#f8ecd0", c: "#30c4cc" };
    function shelf(x, y, h, books) {
      for (let i = 0; i < books.length; i++) {
        const ch = books[i], c = tone[ch.toLowerCase()];
        if (!c) continue;
        const short = ch === ch.toLowerCase() ? 1 : 0;
        rect(x + i, y + short, 1, h - short, c);
        if (i % 3 !== 1) px(x + i, y + h - 1, "#fff0b8");
      }
    }
    shelf(5, 3, 4, "RbGyP");
    shelf(18, 3, 4, "o");
    shelf(5, 8, 2, "GyR.PbBOw.CrYg");
    shelf(5, 11, 2, "BwO.rRgYPc.BRy");
    shelf(5, 14, 2, "yRpGbW.OcR.gBp");
    shelf(5, 17, 2, "OgBwRcy.PGrb.o");
    // くるりと回る地球儀
    const turn = Math.floor(t / 6);
    [[13, 3, 3], [12, 4, 5], [13, 5, 3]].forEach(([x, y, w], j) => {
      for (let i = 0; i < w; i++) {
        const u = (x - 12 + i + turn + j * 3) % 8;
        px(x + i, y, u < 3 || (j === 1 && u === 5) ? "#6cdc40" : "#3ca8ff");
      }
    });
    px(13, 3, "#e8fcff");
    rect(13, 6, 3, 1, "#ffd048"); px(15, 6, "#c8901c");
    const a = t % 24;
    if (a < 8) {
      dot(16, 3, "#ffffff");
      if (a > 1 && a < 6) { dot(15, 3, "#fff6b0"); dot(17, 3, "#fff6b0"); dot(16, 4, "#fff6b0"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return furn_bookshelf_tall_8bit;
},
function(){
const furn_drawer_white_8bit = (() => {
  // 白い整理タンス　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal, plot = px) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) plot(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光の粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin((t / p + ph) * Math.PI * 2); }
  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 白い四段チェスト
    rect(3, 8, 18, 1, "#ffffff");
    rect(4, 9, 16, 11, "#eef1fc");
    rect(18, 9, 2, 11, "#c4cbe6");
    rect(4, 9, 1, 11, "#ffffff");
    for (const y of [11, 14, 17]) rect(5, y, 14, 1, "#959cc4");
    rect(4, 20, 3, 1, "#aab0d4"); rect(17, 20, 3, 1, "#aab0d4");
    // 丸い木の取っ手
    for (const y of [9, 12, 15, 18]) {
      for (const x of [7, 15]) {
        px(x, y, "#e8a050"); px(x + 1, y, "#8a4a22");
        px(x + 1, y + 1, "#b8bede");
      }
    }
    // 小さな写真立て
    rect(5, 2, 8, 6, "#d8903c"); rect(5, 7, 8, 1, "#9a5a24"); rect(12, 2, 1, 6, "#9a5a24");
    art(6, 3, ["bbbbyy", "bbmbyy", "bmmmbm", "gggggg"], { b: "#7cccff", y: "#ffe45c", m: "#58a878", g: "#3c8c44" });
    // ガラス面がきらり
    const a = t % 24;
    if (a < 10) {
      for (let j = 0; j < 4; j++) {
        const x = 6 + a - j;
        if (x >= 6 && x <= 11) px(x, 3 + j, "#ffffff");
      }
    }
    // 小さな鉢植え
    rect(15, 6, 4, 1, "#f49454"); rect(16, 7, 2, 1, "#b85428"); px(15, 7, "#d87038"); px(18, 7, "#b85428");
    const s = wave(t, 48) > 0.5 ? 1 : 0;
    art(15 + s, 3, [".L..", "LGLg", "gGGg"], { L: "#9ce456", G: "#4cb444", g: "#2a7c38" });
    if (a >= 10 && a < 18) {
      dot(13, 2, "#f7a818");
      if (a > 11 && a < 16) { dot(13, 1, "#ffd84a"); dot(13, 3, "#ffd84a"); dot(14, 2, "#ffd84a"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return furn_drawer_white_8bit;
},
function(){
const furn_carpet_green_8bit = (() => {
  // 緑の四角ラグ　12fps・48コマ
  const S = 24, L = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }

  // 透明部分に接する所へ濃い輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // ふかふかの四角いシャギーラグ
    const ramp = ["#2e7c28", "#44a430", "#62c83c", "#94e450", "#d0fa74"];
    const m = Math.floor(t / 2);
    const glow = (x, y) => {
      const u = (x + y - m + 48) % 24;
      return u < 2 || (u >= 4 && u < 6) ? 1 : u < 4 ? 2 : 0;
    };
    for (let y = 4; y <= 19; y++) {
      const l = y < 9 ? 5 : y < 14 ? 4 : 3, r = 23 - l;
      for (let x = l; x <= r; x++) {
        const edge = Math.min(x - l, r - x, y - 4, 19 - y);
        const n = (x * 5 + y * 3) % 7;
        let v = edge === 0 ? 1 : edge === 2 ? 3 : n === 0 ? 1 : n === 3 ? 3 : 2;
        v = Math.min(4, v + glow(x, y));
        px(x, y, ramp[v]);
      }
      if (l > 3 && y % 2 === 0) { px(l - 1, y, ramp[2]); px(r + 1, y, ramp[1]); }
    }
    // 柔らかな毛足
    for (let x = 5; x <= 18; x += 2) px(x, 3, ramp[Math.min(4, 2 + glow(x, 3))]);
    for (let x = 4; x <= 19; x++) px(x, 20, x % 2 ? "#1c5a24" : "#2e7c28");
    // 光の波のきらめき
    for (const [x, y] of [[7, 8], [15, 7], [11, 12], [16, 15], [8, 16]]) {
      if (glow(x, y) === 2) { px(x, y, "#f4ffc0"); px(x + 1, y, "#d0fa74"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % L) + L) % L;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return furn_carpet_green_8bit;
}
]);
