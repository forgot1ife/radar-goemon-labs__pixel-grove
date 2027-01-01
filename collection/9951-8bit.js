window.pixelBatch("9951-8bit",[
function(){
const mat_ice_cube_block_8bit = (() => {
  // 透き通る氷ブロック　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  function scene(f) {
    const band = 6 + f;
    // 上面・左面・右面
    for (let x = 3; x <= 20; x++) {
      const u = x - 3, m = u <= 8 ? u : 17 - u;
      const top = 7 - (m >> 1), mid = 7 + (m >> 1), bot = 16 + (m >> 1);
      for (let y = top; y <= bot; y++) {
        const left = u <= 8;
        let c = y < mid ? "#e2faff" : left ? "#98dcf8" : "#58b0e8";
        if (y === 16 - (m >> 1) && y > mid) c = left ? "#c4eefc" : "#86ccf4";
        if (y === mid) c = "#ffffff";
        else if (y > mid && (x === 11 || x === 12)) c = left ? "#e4faff" : "#a8e0fa";
        else if (y === bot) c = left ? "#64b8e8" : "#3a8cd0";
        if (y < mid && (x === 11 || x === 12)) c = "#c0eefc";
        const d = x + y - band;
        if (d === 0 || d === 1) c = "#ffffff";
        else if (d === -3) c = "#d4f6ff";
        px(x, y, c);
      }
    }
    // 中の気泡と硬い反射
    [[6, 12], [7, 13], [16, 15], [15, 16], [5, 10], [5, 11], [9, 6], [10, 5]].forEach(([x, y]) => px(x, y, "#ffffff"));
    // 立ちのぼる冷気の粒
    [[4, 7, 0], [19, 6, 10], [7, 4, 18], [4, 20, 6], [19, 20, 15]].forEach(([x, y, ph]) => {
      const a = (f + ph) % 24;
      if (a >= 18) return;
      const rise = Math.floor(a / 6);
      const yy = y - rise;
      dot(x, yy, "#38a8f0");
      if (a >= 6 && a < 12) {
        dot(x - 1, yy, "#8cd4fc");
        dot(x + 1, yy, "#8cd4fc");
        dot(x, yy - 1, "#8cd4fc");
        if (yy + 1 <= 21) dot(x, yy + 1, "#8cd4fc");
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_ice_cube_block_8bit;
},
function(){
const mat_star_dust_jar_8bit = (() => {
  // 星砂の小瓶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function spark(x, y, a, c) {
    if (a < 0 || a > 5) return;
    dot(x, y, c);
    if (a >= 1 && a <= 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  const JAR = [
    "......tttttt......",
    "......TTTTTu......",
    "......TTTTuu......",
    ".....GggggggG.....",
    "......gWggqG......",
    "......rrrrrr......",
    "....GGgWggggGG....",
    "...GgWWgggggggG...",
    "..GgWgggggggggqG..",
    ".GgWggggggggggggG.",
    ".GgWYggYYYgggYYqG.",
    "GgYYYYYYYYYYYYYYqG",
    "GWYYYYoYYYYYoYYYoG",
    "GWYYoYYYYoYYYYYooG",
    "GgYYYYYoYYYYYoYooG",
    ".GYoYYYYYYoYYYooG.",
    "..GYYYoYYYYYYooG..",
    "....GGooooooGG....",
    "......GGGGGG......"
  ];
  const STARS = [[8, 15, 0], [14, 16, 5], [11, 18, 10], [17, 14, 15], [7, 17, 20], [11, 14, 12], [15, 18, 22], [5, 15, 8]];

  function scene(f) {
    art(3, 2, JAR, {
      t: "#f8d8a0", T: "#d49e60", u: "#9c6a38", G: "#74ace0", g: "#d6f2ff", W: "#ffffff", q: "#a6d6f6",
      r: "#e8445c", Y: "#ffcc2a", o: "#e8900a"
    });
    px(14, 8, "#e8445c");
    px(15, 9, "#b82440");
    // 瞬く星砂
    for (const [x, y, ph] of STARS) {
      const a = (f + ph) % 24;
      if (a < 2 || (a >= 7 && a < 9)) px(x, y, "#fff6b0");
      else if (a < 7) {
        px(x, y, "#ffffff");
        px(x - 1, y, "#fff29a");
        px(x + 1, y, "#fff29a");
        px(x, y - 1, "#fff29a");
        px(x, y + 1, "#fff29a");
      }
    }
    // 砂の表面を走る光
    const s = 6 + Math.floor(f / 2) % 12;
    px(s, 13, "#fff6b0");
    px(s + 1, 13, "#ffffff");
    spark(4, 5, f - 8, "#f0a810");
    spark(19, 4, f - 24, "#f0a810");
    spark(5, 8, f - 40, "#f0a810");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_star_dust_jar_8bit;
},
function(){
const inst_grand_mini_piano_8bit = (() => {
  // 黒いミニピアノ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function run(l, r, y, c) {
    for (let x = l; x <= r; x++) px(x, y, c);
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const NOTE = [".XX", ".X.", "XX."];
  function note(x, y, c) {
    NOTE.forEach((row, j) => {
      for (let i = 0; i < 3; i++) if (row[i] === "X") dot(x + i, y + j, c);
    });
  }

  function scene(f) {
    // 斜めに開いた屋根
    for (let x = 3; x <= 20; x++) {
      const top = Math.round(9 - (x - 3) * 6 / 17);
      px(x, top, "#a8a0d8");
      px(x, top + 1, "#4c4474");
      px(x, top + 2, "#322c52");
    }
    // 突き上げ棒
    for (let y = 7; y <= 10; y++) px(17, y, "#ffc640");
    // 胴と金色の弦
    run(4, 19, 11, "#e8a830");
    for (let x = 5; x <= 18; x += 2) px(x, 11, "#ffe288");
    px(3, 11, "#6a6298");
    px(20, 11, "#6a6298");
    run(3, 20, 12, "#6a6298");
    run(3, 20, 13, "#3a345c");
    px(5, 12, "#c8c0f0");
    px(6, 12, "#c8c0f0");
    // 鍵盤
    const key = Math.floor(f / 3) % 8;
    for (let y = 14; y <= 16; y++) {
      px(3, y, "#3a345c");
      px(20, y, "#3a345c");
      for (let x = 4; x <= 19; x++) {
        const n = (x - 4) >> 1;
        let c = y === 16 ? (n % 2 ? "#d4d8ee" : "#ffffff") : "#ffffff";
        if (n === key) c = y === 14 ? "#a8e8ff" : "#42c0fa";
        px(x, y, c);
      }
    }
    [6, 8, 12, 14, 16].forEach(x => { px(x, 14, "#1a1430"); px(x, 15, "#1a1430"); });
    run(3, 20, 17, "#4a426e");
    // 三本の脚
    art(4, 18, ["kk", "kk", "GG"], { k: "#3a345c", G: "#ffc640" });
    art(11, 18, ["kk", "GG"], { k: "#3a345c", G: "#ffc640" });
    art(18, 18, ["kk", "kk", "GG"], { k: "#3a345c", G: "#ffc640" });
    // 屋根の艶
    const sx = 3 + Math.floor(f / 1.5) % 18;
    const sy = Math.round(9 - (sx - 3) * 6 / 17);
    px(sx, sy, "#ffffff");
    px(sx, sy + 1, "#a8a0d8");
    // 昇る音の光
    const a = f % 24, b = (f + 12) % 24;
    if (a < 20) note(3, 5 - Math.floor(a / 5), a < 10 ? "#ff4f8a" : "#ff8cb4");
    if (b < 20) note(9, 3 - Math.floor(b / 8), b < 10 ? "#f09800" : "#ffbc30");
    if (f % 16 < 8) dot(7, 3, "#30a8f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_grand_mini_piano_8bit;
},
function(){
const inst_electric_bass_red_8bit = (() => {
  // 赤いエレキベース　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 左上と右下に角のあるボディ（行, 左端, 右端）
  const BODY = [
    [9, 6, 7], [10, 5, 8], [11, 5, 9], [12, 5, 11], [13, 4, 12], [14, 3, 12], [14, 16, 17],
    [15, 3, 17], [16, 3, 16], [17, 3, 15], [18, 4, 14], [19, 5, 12], [20, 7, 10]
  ];
  // 四本の弦（右上がりの斜線 x+y）
  const STRINGS = [19, 22, 25, 28];

  function scene(f) {
    for (const [y, l, r] of BODY) {
      for (let x = l; x <= r; x++) {
        const c = y >= 19 || (x === r && y >= 15) ? "#a00e2c" : x === l || (x === l + 1 && y >= 14 && y <= 16) ? "#ff7070" : "#e82638";
        px(x, y, c);
      }
    }
    // 白いピックガードとブリッジ
    for (let y = 9; y <= 20; y++) {
      for (let x = 3; x <= 17; x++) {
        const s = x + y, t = x - y;
        if (!g[y * S + x] || s < 18 || s > 29) continue;
        if (t >= -9 && t <= -1) px(x, y, "#fff4ee");
        else if (t === -11 || t === -10) px(x, y, "#b4bcd8");
      }
    }
    px(12, 19, "#ffd040");
    px(14, 17, "#ffd040");
    // 細いネックと小さなヘッド
    for (let y = 2; y < S; y++) {
      for (let x = 2; x < S; x++) {
        const s = x + y, t = x - y;
        if (t >= 0 && t <= 10 && s >= 21 && s <= 26) px(x, y, t % 4 === 1 ? "#d8a468" : "#5e2c1e");
        else if (t >= 11 && t <= 15 && s >= 21 && s <= 26) px(x, y, s <= 22 ? "#ff6a6a" : s >= 26 ? "#a00e2c" : "#e82638");
      }
    }
    // 四つの糸巻き
    [[15, 5], [17, 3], [19, 9], [21, 7]].forEach(([x, y]) => px(x, y, "#dce2f6"));
    // 弦（順番に低く震える）
    const pick = Math.floor(f / 12), a = f % 12;
    const amp = [0, 1, 1, -1, -1, 1, -1, 1, 0, 0, 0, 0][a];
    STRINGS.forEach((line, i) => {
      const on = i === pick && a >= 1 && a <= 9;
      const neck = line === 22 || line === 25;
      for (let t = -10; t <= (neck ? 12 : 1); t++) {
        const off = i === pick && t >= -7 && t <= 5 ? amp : 0;
        const s = line + off;
        if ((s + t) % 2) continue;
        const x = (s + t) / 2, y = (s - t) / 2;
        px(x, y, on ? "#ffdc1c" : t <= -1 && t >= -9 ? "#55608c" : "#e8eeff");
      }
    });
    // 低音の波
    if (a >= 2 && a <= 5) [[19, 16], [20, 17], [20, 18], [19, 19]].forEach(([x, y]) => dot(x, y, "#ff7a2c"));
    if (a >= 5 && a <= 8) [[20, 14], [21, 15], [21, 16]].forEach(([x, y]) => dot(x, y, "#ffa850"));
    const u = f % 24;
    const ny = 5 - Math.floor(u / 6);
    if (u < 20) [[1, 0], [2, 0], [1, 1], [0, 2], [1, 2]].forEach(([i, j]) => dot(5 + i, ny + j, "#f09400"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_electric_bass_red_8bit;
},
function(){
const inst_acoustic_cello_8bit = (() => {
  // 小さなチェロ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function run(l, r, y, c) {
    for (let x = l; x <= r; x++) px(x, y, c);
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function note(x, y, c) {
    [[1, 0], [2, 0], [1, 1], [0, 2], [1, 2]].forEach(([i, j]) => dot(x + i, y + j, c));
  }

  // ひょうたん形の胴
  const BODY = [[7, 9, 14], [8, 8, 15], [9, 7, 16], [10, 8, 15], [11, 9, 14], [12, 9, 14], [13, 7, 16], [14, 6, 17], [15, 5, 18], [16, 5, 18], [17, 5, 18], [18, 6, 17], [19, 8, 15]];

  function scene(f) {
    const shine = 17 - (f % 24) / 2 | 0;
    for (const [y, l, r] of BODY) {
      for (let x = l; x <= r; x++) {
        let c = y === 19 || x === r || (x === r - 1 && y >= 13) ? "#9c441a" : x <= l + 1 ? "#f8a646" : "#dc7a2a";
        if (x === l + 1 && (y === shine || y === shine + 1)) c = "#ffe4a8";
        px(x, y, c);
      }
    }
    // 渦巻き・糸巻き・細いネックと指板
    run(10, 12, 2, "#b85c20");
    px(10, 3, "#b85c20");
    px(11, 3, "#f8a646");
    px(12, 3, "#8a3c18");
    [[9, 4], [14, 4], [13, 5], [10, 5]].forEach(([x, y]) => px(x, y, "#4c2a48"));
    for (let y = 4; y <= 11; y++) {
      px(11, y, y <= 6 ? "#c86c26" : "#3c2240");
      px(12, y, y <= 6 ? "#8a3c18" : "#3c2240");
    }
    // 弦・駒・緒止め板・f字孔
    const buzz = f % 4 < 2;
    for (let y = 12; y <= 14; y++) {
      px(11, y, buzz ? "#fff6dc" : "#f0d4a8");
      px(12, y, buzz ? "#f0d4a8" : "#fff6dc");
    }
    run(9, 14, 15, "#ffe0a0");
    for (let y = 17; y <= 19; y++) run(11, 12, y, "#3c2240");
    [[8, 13], [8, 14], [7, 15], [7, 16], [15, 13], [15, 14], [16, 15], [16, 16]].forEach(([x, y]) => px(x, y, "#541c10"));
    run(11, 12, 20, "#b4bed8");
    // 斜めに当てて往復する弓
    const dx = Math.round(2 * Math.sin(f * Math.PI / 12));
    const L = 5 + dx, R = 18 + dx;
    for (let x = L; x <= R; x++) {
      const y = 18 - Math.floor((x - dx - 3) / 3);
      px(x, y - 1, x >= R - 1 ? "#33203c" : "#6a1c1c");
      px(x, y, x === R ? "#ffd040" : "#ffffff");
    }
    // 低い響き
    const a = f % 24, b = (f + 12) % 24;
    if (a < 20) note(17, 6 - Math.floor(a / 5), "#2e9ce8");
    if (b < 20) note(4, 7 - Math.floor(b / 5), "#f09400");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_acoustic_cello_8bit;
},
function(){
const inst_clarinet_black_8bit = (() => {
  // 黒いクラリネット　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function note(x, y, c) {
    [[1, 0], [2, 0], [1, 1], [0, 2], [1, 2]].forEach(([i, j]) => dot(x + i, y + j, c));
  }

  // 管の位置 t（右上ほど大きい）ごとの太さと材質
  function part(t) {
    if (t > 16) return null;
    if (t >= 13) return { lo: t >= 15 ? -1 : -2, hi: 0 };
    if (t >= 11) return { lo: -2, hi: 2, metal: true };
    if (t >= 8) return { lo: -2, hi: 2 };
    if (t === 7) return { lo: -2, hi: 2, metal: true };
    if (t >= 0) return { lo: -2, hi: 1 };
    if (t === -1) return { lo: -2, hi: 2, metal: true };
    if (t >= -8) return { lo: -2, hi: 1 };
    return null;
  }
  // 朝顔の口（行, 左端, 右端）と銀の縁
  const BELL = [[15, 6, 7], [16, 3, 7], [17, 3, 7], [18, 4, 7], [19, 5, 7], [20, 6, 7]];
  const RIM = [[3, 16], [3, 17], [4, 18], [5, 19], [6, 20], [7, 20]];
  const KEYS = [[14, 9], [13, 8], [12, 10], [13, 11], [10, 13], [9, 12], [8, 14], [9, 15]];
  const WOOD = { "-2": "#8a80bc", "-1": "#5c5488", "0": "#413a66" };

  function scene(f) {
    const p = f - 14;
    const inBand = t => t >= p && t <= p + 2;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const t = x - y, d = x + y - 23;
        const q = part(t);
        if (!q || d < q.lo || d > q.hi) continue;
        let c;
        if (q.metal) c = d < 0 || inBand(t) ? "#f0f4ff" : "#9aa6cc";
        else {
          c = d < -2 ? "#8a80bc" : WOOD[d] || "#332c52";
          if (inBand(t) && d <= 0) c = d === -2 ? "#ffffff" : "#b4acde";
        }
        px(x, y, c);
      }
    }
    // 歌口の先と朝顔の口
    px(19, 4, "#b4acde");
    for (const [y, l, r] of BELL) {
      for (let x = l; x <= r; x++) {
        const d = x + y - 23;
        px(x, y, inBand(x - y) && d <= 0 ? "#b4acde" : d <= -3 ? "#8a80bc" : d <= 0 ? "#5c5488" : "#332c52");
      }
    }
    for (const [x, y] of RIM) px(x, y, inBand(x - y) || x < 5 ? "#f0f4ff" : "#9aa6cc");
    // 銀色のキー
    for (const [x, y] of KEYS) px(x, y, inBand(x - y) ? "#ffffff" : x + y < 23 ? "#e2e8fc" : "#a8b2d8");
    // 流れる音符ときらめき
    const a = f % 24, b = (f + 12) % 24;
    if (a < 20) note(3, 8 - Math.floor(a / 4), "#f0487c");
    if (b < 20) note(16, 18 - Math.floor(b / 4), "#2e9ce8");
    const s = f - 34;
    if (s >= 0 && s < 8) {
      dot(9, 4, "#f0a010");
      if (s >= 2 && s < 6) [[8, 4], [10, 4], [9, 3], [9, 5]].forEach(([x, y]) => dot(x, y, "#f0a010"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_clarinet_black_8bit;
},
function(){
const inst_brass_trombone_8bit = (() => {
  // 金のトロンボーン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function run(l, r, y, c) {
    for (let x = l; x <= r; x++) px(x, y, c);
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  function note(x, y, c) {
    [[1, 0], [2, 0], [1, 1], [0, 2], [1, 2]].forEach(([i, j]) => dot(x + i, y + j, c));
  }

  const L = "#fff094", G = "#f8c024", D = "#c47c0e";

  function scene(f) {
    // 大きく開いたベル
    [[4, 19], [5, 18], [6, 16], [7, 12], [8, 12], [9, 16], [10, 18], [11, 19]].forEach(([y, l]) => {
      if (y === 7 || y === 8) return;
      run(l, 20, y, y <= 5 ? L : y >= 9 ? D : G);
    });
    run(6, 20, 7, L);
    run(6, 20, 8, G);
    px(17, 6, "#ffffff");
    for (let y = 5; y <= 10; y++) px(20, y, "#8a4c0a");
    px(19, 5, "#ffffff");
    px(19, 6, L);
    // 後ろの曲がり管
    for (let y = 8; y <= 13; y++) {
      px(4, y, L);
      px(5, y, G);
    }
    px(5, 8, L);
    px(6, 8, G);
    // 支柱
    for (let y = 9; y <= 11; y++) px(10, y, D);
    // 伸び縮みするU字スライド
    const e = Math.round(3 - 3 * Math.cos(f * Math.PI / 24));
    run(4, 12 + e, 12, L);
    run(4, 12 + e, 13, D);
    run(6, 12 + e, 17, L);
    run(6, 12 + e, 18, D);
    run(8 + e, 12 + e, 12, "#fffbd8");
    run(8 + e, 12 + e, 17, "#fffbd8");
    for (let y = 12; y <= 18; y++) px(13 + e, y, y <= 13 || y >= 17 ? L : G);
    for (let y = 13; y <= 17; y++) px(14 + e, y, D);
    for (let y = 14; y <= 16; y++) px(8 + e, y, D);
    // 下管の根元と吹き口
    for (let y = 16; y <= 18; y++) px(6, y, y === 16 ? G : D);
    for (let y = 11; y <= 14; y++) px(3, y, y <= 12 ? "#f4f6ff" : "#9ca8cc");
    // ベルの艶
    const s = 7 + (f % 24) / 2 | 0;
    px(s, 7, "#ffffff");
    px(s + 1, 7, "#ffffff");
    px(s, 8, L);
    // 音の出る合図
    const a = f % 24, b = (f + 12) % 24;
    if (a < 20) note(7, 3 - Math.floor(a / 8), "#f0487c");
    if (b < 20) note(12, 3 - Math.floor(b / 8), "#2e9ce8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_brass_trombone_8bit;
},
function(){
const inst_wood_bongo_8bit = (() => {
  // 木製ボンゴ太鼓　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function run(l, r, y, c) {
    for (let x = l; x <= r; x++) px(x, y, c);
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 打面は叩くと沈み、はね返って浮く
  function drum(l, r, top, bottom, a, staves) {
    const move = a < 2 ? 1 : a < 4 ? -1 : 0;
    for (let y = top + 3; y <= bottom; y++) {
      const inset = y >= bottom - 2 ? 1 : 0;
      for (let x = l + inset; x <= r - inset; x++) {
        let c = x === l + inset || x === l + inset + 1 ? "#f8a04c" : x >= r - inset - 1 ? "#8c441a" : "#cc722c";
        if (staves.includes(x)) c = "#a4541e";
        if (y === bottom - 1) c = x <= l + 2 ? "#f4f6ff" : "#a4acce";
        px(x, y, c);
      }
    }
    const h = top + move;
    run(l + 1, r - 1, h, "#fff6da");
    run(l, r, h + 1, "#fbe6bc");
    if (move < 0) run(l, r, top + 1, "#dcb884");
    else run(l + 2, r - 3, h + 1, a < 2 ? "#e4bc80" : "#fff0cc");
    run(l, r, top + 2, "#d8dcf0");
    px(l, top + 2, "#ffffff");
    px(r, top + 2, "#8890b4");
    for (let x = l + 2; x < r; x += 3) px(x, top + 3, "#d8dcf0");
  }
  function waves(cx, t, a, c) {
    if (a < 3) [[-2, -2], [2, -2], [0, -3]].forEach(([i, j]) => dot(cx + i, t + j, c));
    else if (a < 6) [[-3, -3], [-2, -4], [2, -4], [3, -3], [0, -5]].forEach(([i, j]) => dot(cx + i, t + j, c));
  }

  function scene(f) {
    const a = f % 12, b = (f + 6) % 12;
    drum(3, 9, 10, 19, a, [6]);
    drum(11, 20, 8, 20, b, [14, 17]);
    // 二つをつなぐ胴
    for (let y = 14; y <= 16; y++) px(10, y, y === 15 ? "#d8dcf0" : "#8c441a");
    waves(6, 10, a, "#ff7a2c");
    waves(15, 8, b, "#2e9ce8");
    // 金具の照り
    const s = Math.floor(f / 3) % 16;
    px(4 + s, s < 6 ? 12 : 10, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_wood_bongo_8bit;
},
function(){
const inst_bell_glockenspiel_8bit = (() => {
  // 銀の鉄琴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 左ほど長い六枚の音板
  const BARS = [[4, 3, 16], [7, 4, 15], [10, 4, 15], [13, 5, 14], [16, 5, 14], [19, 6, 13]];

  function scene(f) {
    // 青いケース
    for (let x = 3; x <= 21; x++) {
      const q = Math.floor((x - 3) / 7);
      for (let y = 5 + q; y <= 14 - q; y++) {
        px(x, y, y === 5 + q ? "#62aaff" : y === 14 - q ? "#174a94" : "#2a70d8");
      }
    }
    const on = Math.floor(f / 8), a = f % 8;
    BARS.forEach(([x, top, bottom], i) => {
      const hit = i === on && a < 6;
      const lift = i === on && a < 3 ? -1 : 0;
      for (let y = top; y <= bottom; y++) {
        px(x, y + lift, hit ? "#fffbd0" : y === top ? "#ffffff" : "#e4eafa");
        px(x + 1, y + lift, hit ? "#ffd22c" : "#a2aed4");
      }
      px(x, top + 2 + lift, "#5a6490");
      px(x, bottom - 2 + lift, "#5a6490");
      // 待機中の銀色の照り返し
      const glint = top + ((f + 40 - i * 3) % 48);
      if (!hit && glint <= bottom) px(x, glint + lift, "#ffffff");
      if (i === on && a >= 1 && a <= 5) {
        const y = Math.max(1, top - 3);
        dot(x - 1, y + 1, "#f0a010");
        dot(x + 2, y + 1, "#f0a010");
        dot(x, y, "#f0a010");
      }
    });
    // 二本の丸玉バチ
    const left = on < 3 && a < 3 ? -1 : 0;
    const right = on >= 3 && a < 3 ? -1 : 0;
    const stick = "#e4aa68";
    [[7, 19], [8, 19], [9, 18], [10, 18], [11, 17]].forEach(([x, y], i) => px(x, y + (i < 2 ? left : 0), stick));
    [[16, 19], [15, 19], [14, 18], [13, 18], [12, 17]].forEach(([x, y], i) => px(x, y + (i < 2 ? right : 0), stick));
    const head = [".Rr", "RwR", "rRr"];
    const pal = { R: "#f0405a", r: "#b01c40", w: "#ffd0d4" };
    art(4, 18 + left, head, pal);
    art(17, 18 + right, ["rR.", "RwR", "rRr"], pal);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_bell_glockenspiel_8bit;
},
function(){
const inst_music_stand_sheet_8bit = (() => {
  // 譜面台と楽譜　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], fx = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function run(l, r, y, c) {
    for (let x = l; x <= r; x++) px(x, y, c);
  }
  function dot(x, y, c) { fx.push([x, y, c]); }
  function solid(i) { return g[i] && g[i] !== K; }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && solid(i - 1)) || (x < S - 1 && solid(i + 1)) || solid(i - S) || solid(i + S))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of fx) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  const NOTES = [[5, 7], [9, 6], [6, 11], [10, 12], [14, 7], [18, 6], [15, 11], [19, 10]];

  function scene(f) {
    const right = Math.sin(f * Math.PI / 12);
    const left = Math.sin(f * Math.PI / 12 - 2);
    // 見開きの楽譜（端がそよぐ）
    for (let x = 3; x <= 20; x++) {
      let top = 3;
      if (x >= 18 && right > 0.3) top = 2;
      if (x <= 4 && left > 0.5) top = 2;
      if (x === 11 || x === 12) top = 4;
      for (let y = top; y <= 13; y++) {
        let c = x === 11 ? "#a8b0d4" : x === 12 ? "#d4d8ee" : y === 13 ? "#d4d8ee" : "#ffffff";
        if ((y === 5 || y === 8 || y === 11) && x >= 4 && x <= 19 && x !== 11 && x !== 12) c = "#bcc2e0";
        px(x, y, c);
      }
    }
    if (right < -0.3) {
      px(20, 3, K);
      px(19, 3, "#c4cae8");
      px(20, 4, "#c4cae8");
      px(19, 4, "#e4e8fa");
    }
    // 音符が順に光る
    const on = Math.floor(f / 6) % 8, a = f % 6;
    NOTES.forEach(([x, y], i) => {
      const lit = i === on;
      const c = lit ? "#ff8a00" : "#3a2a5c";
      px(x, y, c);
      px(x - 1, y, c);
      px(x, y - 1, c);
      px(x, y - 2, c);
      if (lit && a >= 1 && a <= 4) {
        px(x + 1, y - 1, "#ffc83c");
        px(x - 2, y, "#ffc83c");
        px(x - 1, y - 2, "#ffc83c");
      }
    });
    // 譜面受けと支柱と三脚
    run(3, 20, 14, "#8a80bc");
    run(3, 20, 15, "#443c6c");
    for (let y = 16; y <= 18; y++) {
      px(11, y, "#8a80bc");
      px(12, y, "#443c6c");
    }
    px(13, 17, "#d8dcf0");
    run(9, 14, 19, "#5c5490");
    [[7, 20], [8, 20], [11, 20], [12, 20], [15, 20], [16, 20]].forEach(([x, y]) => px(x, y, "#443c6c"));
    // 脇からこぼれる音の光
    const t = f % 24, u = (f + 12) % 24;
    const note = (x, y, c) => [[1, 0], [2, 0], [1, 1], [0, 2], [1, 2]].forEach(([i, j]) => dot(x + i, y + j, c));
    if (t < 18) note(3, 19 - Math.floor(t / 6), "#f0487c");
    if (u < 18) note(18, 19 - Math.floor(u / 6), "#2e9ce8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_music_stand_sheet_8bit;
}
]);
