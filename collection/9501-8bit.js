window.pixelBatch("9501-8bit",[
function(){
const ui_mic_voice_8bit = (() => {
  // 音声マイク　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1c1838";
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
  function dot(x, y, c) { post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = { h: "#8fdcff", b: "#3492f2", d: "#1d55c4", W: "#ffffff" };

  function scene(f) {
    const p = f % 12;
    // U字の支えと支柱
    for (let y = 10; y <= 13; y++) { px(6, y, "#d3ddf6"); px(17, y, "#7b88b4"); }
    px(7, 14, "#d3ddf6"); px(16, 14, "#7b88b4");
    for (let x = 8; x <= 15; x++) px(x, 15, x < 12 ? "#d3ddf6" : "#7b88b4");
    for (let y = 16; y <= 18; y++) { px(11, y, "#d3ddf6"); px(12, y, "#7b88b4"); }
    art(7, 19, [".hhhbbbbd.", "hbbbbbbddd"], pal);
    // マイク頭部
    art(8, 3, [
      "..hhbb..",
      ".hhbbbb.",
      "hhbbbbbd",
      "hhbbbbbd",
      "hddddddd",
      "hhbbbbbd",
      "hddddddd",
      "hbbbbbdd",
      ".bbbbdd.",
      "..dddd.."
    ], pal);
    // 脈打ち：上部がふくらむ
    if (p < 4) {
      for (let y = 5; y <= 9; y++) { px(7, y, "#8fdcff"); px(16, y, "#1d55c4"); }
      for (let x = 10; x <= 13; x++) px(x, 2, "#c4efff");
    }
    const gy = 4 + Math.floor(f / 3) % 6;
    px(9, gy, "#ffffff"); px(10, gy, "#e2f7ff");
    px(9, gy + 1, "#ffffff");
    // 音波が外へ広がる
    const k = Math.floor(p / 4);
    const waves = [[0, 2], [1], [2, 0]][k];
    const col = ["#1d55c4", "#2f86ee", "#48bcff"];
    for (const w of waves) {
      const x = 4 - w, half = w + 1;
      for (let y = 7 - half; y <= 7 + half; y++) {
        const bend = Math.abs(y - 7) === half ? 1 : 0;
        if (w === 0 && bend) continue;
        dot(x + bend, y, col[w]);
        dot(23 - x - bend, y, col[w]);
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
return ui_mic_voice_8bit;
},
function(){
const ui_eye_preview_8bit = (() => {
  // プレビュー目玉　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1838";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const blink = { 20: 0.6, 21: 0.25, 22: 0, 23: 0, 24: 0.25, 25: 0.6 };
  const halves = [2, 3, 4, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4, 3, 2];

  function scene(f) {
    const open = f in blink ? blink[f] : 1;
    const look = (f >= 34 && f < 44) ? 1 : 0;
    const cx = 11.5 + look, cy = 12.5;
    halves.forEach((h, i) => {
      const x = 3 + i;
      const top = 13 - h, bot = 12 + h;
      if (open === 0) {
        // 閉じたまぶた
        const y = 11 + Math.round(h * 0.45);
        px(x, y, "#4f9bff"); px(x, y + 1, "#1d55c4");
        if (x === 6 || x === 11 || x === 12 || x === 17) px(x, y + 2, "#1d55c4");
        return;
      }
      const t = top + Math.round((bot - top - 3) * (1 - open));
      for (let y = t; y <= bot; y++) {
        let c = y >= bot - 2 ? "#c3dafa" : "#ffffff";
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 4.7) c = "#14307e";
        if (d <= 3.7) c = y < cy - 1 ? "#1d55c4" : y > cy + 1 ? "#55ccff" : "#2f86ee";
        if (d <= 2.2) c = "#0e1236";
        if (y === t) c = "#63adff";
        else if (y === t + 1) c = "#2a68d8";
        else if (y === bot) c = "#2a68d8";
        px(x, y, c);
      }
    });
    if (open === 1) {
      px(9 + look, 10, "#ffffff"); px(10 + look, 10, "#ffffff");
      px(9 + look, 11, "#ffffff"); px(10 + look, 11, "#ffffff");
      px(13 + look, 14, "#e8fbff");
      if (f % 12 < 6) { px(11 + look, 16, "#d5faff"); px(12 + look, 16, "#d5faff"); }
    }
    // まばたきの後のきらめき
    if (f >= 27 && f < 41) {
      const s = f < 30 || f >= 38 ? 1 : 2;
      for (let k = 1; k <= s; k++) {
        dot(19 - k, 4, "#f29a0c"); dot(19 + k, 4, "#f29a0c");
        dot(19, 4 - k, "#f29a0c"); dot(19, 4 + k, "#f29a0c");
      }
      dot(19, 4, "#ffd83a");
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
return ui_eye_preview_8bit;
},
function(){
const gui_sword_battle_8bit = (() => {
  // 戦闘開始アイコン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1c1630";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 右上を向く剣を描き、mirror で左右反転する
  function sword(d, mirror, shine) {
    const put = (x, y, c) => px(mirror ? 23 - x + d : x - d, y + d, c);
    const cells = [];
    for (let t = 0; t <= 10; t++) {
      const x = 8 + t, y = 14 - t;
      cells.push([x, y, t === shine ? "#ffe27a" : "#c9d4f0"]);
      if (t < 10) {
        cells.push([x - 1, y, t === shine ? "#fff6c0" : "#ffffff"]);
        cells.push([x, y + 1, "#7f8cb8"]);
      }
    }
    for (let k = -2; k <= 2; k++) {
      cells.push([8 + k, 14 + k, "#ffd23f"]);
      if (k < 2) cells.push([8 + k, 15 + k, "#c77f0c"]);
    }
    cells.push([7, 15, "#e0525a"], [7, 16, "#a82838"], [6, 16, "#c83a46"]);
    cells.push([5, 17, "#ffe27a"], [6, 17, "#ffc22a"], [5, 18, "#ffc22a"], [6, 18, "#c77f0c"]);
    // 重なる剣との境目を暗く締める
    if (mirror) {
      for (const [x, y] of cells) {
        const rx = 23 - x + d, ry = y + d;
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (g[(ry + oy) * S + rx + ox]) g[(ry + oy) * S + rx + ox] = K;
        }
      }
    }
    for (const [x, y, c] of cells) put(x, y, c);
  }

  function scene(f) {
    const t = (f + 18) % N;
    const d = t < 6 ? 2 : t < 8 ? 1 : t < 26 ? 0 : t < 30 ? 1 : 2;
    const shine = t < 8 ? t + 2 : t >= 24 ? t - 24 : -9;
    sword(d, false, shine);
    sword(d, true, shine);
    const e = t - 8;
    if (e >= 0 && e < 16) {
      if (e < 9) {
        const len = e < 2 ? 3 : e < 5 ? 2 : 1;
        for (let k = 1; k <= len; k++) {
          px(11, 10 - k, "#ffb61c"); px(12, 11 + k, "#ffb61c");
          px(11 - k, 11, "#ffb61c"); px(12 + k, 10, "#ffb61c");
        }
        px(11, 10, "#ffffff"); px(12, 10, "#ffffff");
        px(11, 11, "#ffffff"); px(12, 11, "#ffffff");
      }
      const r = Math.min(8, 3 + Math.floor(e * 0.6));
      const c = e % 4 < 2 ? "#ffab10" : "#ff7a1c";
      dot(11, 10 - r, c); dot(12, 11 + r, c);
      dot(11 - r, 11, c); dot(12 + r, 10, c);
      if (e < 10) {
        dot(12, 9 - Math.min(7, r), "#ffd83a");
        dot(10 - Math.min(7, r), 10, "#ffd83a");
        dot(13 + Math.min(7, r), 11, "#ffd83a");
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
return gui_sword_battle_8bit;
},
function(){
const gui_shield_defense_8bit = (() => {
  // 防御ガード印　12fps・36コマ
  const S = 24, N = 36;
  const K = "#161433";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const small = [6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 4, 3, 2, 1];
  const big = [7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 7, 6, 5, 4, 2, 1];

  function scene(f) {
    const guard = f >= 9 && f < 28;
    const rows = guard ? big : small;
    const top = f >= 6 && f < 9 ? 2 : 3;
    const inside = (x, j) => j >= 0 && j < rows.length && x >= 12 - rows[j] && x <= 11 + rows[j];
    const sweep = f >= 11 && f < 25 ? 8 + (f - 11) * 2 : -99;
    rows.forEach((hw, j) => {
      for (let x = 12 - hw; x <= 11 + hw; x++) {
        const y = top + j;
        const inner = inside(x - 1, j) && inside(x + 1, j) && inside(x, j - 1) && inside(x, j + 1);
        const left = x < 12;
        let c;
        if (!inner) {
          c = left ? "#f2f6ff" : "#96a4cc";
          // 縁を走る守護光
          const a = Math.atan2(y - 11.5, x - 11.5) / (Math.PI * 2) + 0.5;
          if (((a - f / 18) % 1 + 1) % 1 < 0.13) c = "#4fd4ff";
        } else {
          c = left ? (j < 6 ? "#4b93f4" : "#2f6fda") : (j < 6 ? "#2457bc" : "#183e96");
          const wide = guard ? 1 : 0;
          const cross = (x === 11 || x === 12) && j >= 2 && j <= 13 + wide;
          const bar = (j === 5 || j === 6) && x >= 8 - wide && x <= 15 + wide;
          if (cross || bar) c = left ? "#f4f7ff" : "#bac7e8";
          if ((x === 11 || x === 12) && (j === 5 || j === 6)) c = j === 5 ? "#8ff0ff" : "#22a9e8";
          const s = x + y - sweep;
          if (s >= 0 && s < 3) c = s === 1 ? "#ffffff" : "#8fe4ff";
        }
        px(x, y, c);
      }
    });
    if (guard) {
      const len = f % 6 < 3 ? 3 : 4;
      for (let y = 11 - len; y <= 11 + len; y++) {
        dot(2, y, "#1f9df0");
        dot(21, y, "#1f9df0");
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
return gui_shield_defense_8bit;
},
function(){
const gui_boot_escape_8bit = (() => {
  // 逃走ダッシュ印　12fps・24コマ
  const S = 24, N = 24;
  const K = "#171638", WIND = "#fefeff", TAIL = "#bfe4ff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
        if (g[i]) continue;
        const near = [x > 0 ? g[i - 1] : "", x < S - 1 ? g[i + 1] : "", g[i - S], g[i + S]].filter(Boolean);
        // 風の線だけは軽い青で縁取る
        if (near.length) out[i] = near.every(c => c === WIND || c === TAIL) ? "#3474c8" : K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const wings = [
    [
      "w......",
      "wWw....",
      ".wWWw..",
      "wwWWWW.",
      ".wwWWWW",
      "...wwWW"
    ],
    [
      ".......",
      "www....",
      "wWWWw..",
      ".wWWWWw",
      "wwWWWWW",
      "..wwwWW"
    ],
    [
      ".......",
      ".......",
      "..wwww.",
      "wWWWWWW",
      ".wWWWWW",
      "wwwWWWW",
      "....www"
    ]
  ];
  const shaft = [
    ".LLLLLLl",
    ".llllllD",
    "..BhBBd.",
    "..BhBBd.",
    "..BhBBd.",
    "..GGGGg.",
    "..BBBBd.",
    "..BhBBd."
  ];
  const foot = [
    "..BhBBBd...",
    "..BBBBBBBd.",
    ".BBBBBBhhBd",
    ".BBBBBBBBBd",
    ".ddddddddd.",
    ".SSSSSSSSSs",
    ".ss......ss"
  ];
  const pal = {
    L: "#8ed2ff", l: "#54a8f8", D: "#1d55c4", B: "#2f80ee", h: "#8fd6ff", d: "#1a4cb4",
    G: "#ffd43a", g: "#c9860c", S: "#9a8ac0", s: "#5c4c82", W: "#ffffff", w: "#aacbff"
  };

  function scene(f) {
    const p = f % 12;
    const lift = p >= 3 && p < 9 ? 1 : 0;
    // 疾走ライン三本
    [13, 16, 19].forEach((y, i) => {
      const q = (f + i * 3) % 8;
      const head = 8 - Math.floor(q / 3);
      const len = [5, 6, 6, 5, 5, 4, 4, 4][q];
      for (let x = Math.max(2, head - len + 1); x <= head; x++) px(x, y, x < head - 3 ? TAIL : WIND);
    });
    art(4, 4 - lift, wings[[0, 0, 1, 2, 2, 1][Math.floor(f / 2) % 6]], pal);
    art(9 + lift, 4 - lift, shaft, pal);
    art(9, 12 - lift, foot, pal);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_boot_escape_8bit;
},
function(){
const gui_crown_victory_8bit = (() => {
  // 勝利の王冠　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1426";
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
  function dot(x, y, c) { post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    Y: "#ffc524", y: "#ffec8a", o: "#c97c0c", R: "#e0243e", r: "#ff8c9c",
    B: "#3290ff", W: "#ffffff", d: "#8e4a08"
  };

  function scene(f) {
    const dy = Math.round(Math.sin(f * Math.PI / 12));
    art(5, 7 + dy, [
      "......yy......",
      "......YY......",
      "yy....YY....yy",
      "Yo...yYYo...Yo",
      ".Y...yYYo...Y.",
      ".yY.yYYYYo.Yo.",
      ".yYYYYYYYYYYo.",
      ".yYYYrRRYYYYo.",
      ".yByYRRRYYByo.",
      ".dddddddddddd.",
      ".yyyYYYYYYooo."
    ], pal);
    // 宝石のきらめき
    const t = f % 24;
    if (t < 4) px(10, 13 + dy, "#ffffff");
    // 王冠を横切る光
    if (f >= 18 && f < 32) {
      const s = 14 + (f - 18) * 2 + dy;
      for (let y = 9 + dy; y <= 15 + dy; y++) {
        const x = s - y;
        if (x >= 0 && x < S && (g[y * S + x] === pal.Y || g[y * S + x] === pal.o)) px(x, y, "#fff8c8");
      }
    }
    // 光輪（切れ目がゆっくり回る）
    for (let i = 0; i < 72; i++) {
      const q = (i + Math.floor(f * 0.75)) % 18;
      if (q >= 13) continue;
      const a = i / 72 * Math.PI * 2;
      dot(Math.round(11.5 + Math.cos(a) * 9.5), Math.round(11.5 + Math.sin(a) * 9.5), q < 4 ? "#ffd84a" : "#f7ae12");
    }
    // 黄金の星粒
    [[3, 3, 0], [20, 4, 16], [19, 20, 32], [4, 19, 8]].forEach(([x, y, off]) => {
      const q = (f + off) % 24;
      if (q >= 12) return;
      dot(x, y, "#ffb010");
      if (q >= 3 && q < 9) {
        dot(x - 1, y, "#e88a00"); dot(x + 1, y, "#e88a00");
        dot(x, y - 1, "#e88a00"); dot(x, y + 1, "#e88a00");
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
return gui_crown_victory_8bit;
},
function(){
const gui_chest_reward_8bit = (() => {
  // 報酬の宝箱印　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2a1426";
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
  function dot(x, y, c) { post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    Y: "#ffbe22", y: "#ffe884", o: "#c4730e", D: "#8a480a",
    R: "#e42a44", r: "#a4122c", h: "#ff8490"
  };

  function scene(f) {
    // ぽんと弾む
    const hop = f >= 4 && f < 14 ? [1, 0, -1, -1, -1, -1, -1, 0, 1, 0][f - 4] : 0;
    const gap = f >= 6 && f < 26 ? 3 : 2;
    const base = hop > 0 ? 1 : 0;
    const top = 8 + hop - (gap - 2);
    // 中からあふれる光
    for (let y = top + 3; y < 13 + base; y++) {
      for (let x = 5; x <= 18; x++) {
        px(x, y, Math.abs(x - 11.5) < 4 + Math.floor(f / 3) % 2 ? "#ffffff" : "#fff09a");
      }
    }
    art(5, 13 + base, [
      "yyyyyyhRyyyyyy",
      "yYYYYYhRYYYYYo",
      "yYYYYYhRYYYYYo",
      "yYDYYYhRYYYDYo",
      "yYYYYYhRYYYYYo",
      "yYYYYYhRYYYYYo",
      "DDDDDDrrDDDDDD"
    ].slice(0, 7 - base), pal);
    // 開きかけのふた
    art(5, top, [
      ".yyyyyhRyyyyo.",
      "yYYYYYhRYYYYYo",
      "DooooorrooooDD"
    ], pal);
    // 蝶結びリボン
    art(7, top - 4, [
      ".RR....RR.",
      "RhhR..RhhR",
      "R.rRRRRr.R",
      ".RRRhrRRR."
    ], pal);
    // 光の筋
    const rays = [
      [[4, 11], [3, 11], [2, 11]],
      [[4, 9], [3, 8], [2, 7]],
      [[4, 6], [3, 5], [2, 4]]
    ];
    rays.forEach((ray, i) => {
      const len = 1 + ((Math.floor(f / 3) + i) % 3);
      for (let k = 0; k < len; k++) {
        const [x, y] = ray[k];
        const c = k === 0 ? "#ffb000" : "#f29200";
        dot(x, y + hop, c);
        dot(23 - x, y + hop, c);
      }
    });
    [[5, 2, 0], [19, 3, 6], [12, 2, 12]].forEach(([x, y, off]) => {
      const q = (f + off) % 18;
      if (q >= 8) return;
      dot(x, y, "#ffc400");
      if (q >= 2 && q < 6) {
        dot(x - 1, y, "#f29200"); dot(x + 1, y, "#f29200");
        dot(x, y - 1, "#f29200"); dot(x, y + 1, "#f29200");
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
return gui_chest_reward_8bit;
},
function(){
const gui_key_unlock_8bit = (() => {
  // ステージ解放錠　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1426";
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
  function dot(x, y, c) { post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = { Y: "#ffbc1e", y: "#ffe77a", o: "#c4740c", D: "#86440a", W: "#fffbe0", k: "#3a1c20" };

  function scene(f) {
    const t = (f + 14) % N;
    const lift = t >= 12 && t < 40 ? (t === 12 ? 1 : 2) : t === 40 ? 1 : 0;
    const dip = t >= 9 && t < 12 ? 1 : 0;
    // U字金具（開くと右の脚が抜ける）
    const top = 4 - lift + dip;
    art(7, top, [
      "..yyyyyo..",
      ".yyYYYYoo.",
      "yYo....yYo",
      "yYo....yYo"
    ], pal);
    for (let y = top + 4; y < 10 + dip; y++) {
      px(7, y, pal.y); px(8, y, pal.Y);
    }
    for (let y = top + 4; y < (lift ? top + 5 : 10 + dip); y++) {
      px(14, y, pal.y); px(15, y, pal.Y); px(16, y, pal.o);
    }
    for (let y = top + 4; y < 10 + dip; y++) px(9, y, pal.o);
    // 錠前の本体
    art(5, 10 + dip, [
      ".yyyyyyyyyyyo.",
      "yyWyYYYYYYYYoo",
      "yWYYYYYYYYYYYo",
      "yYYYYYkkYYYYYo",
      "yYYYYkkkkYYYYo",
      "yYYYYkkkkYYYYo",
      "yYYYYYkkYYYYYo",
      "yYYYYYkkYYYYYo",
      "yooooooooooooD",
      ".DDDDDDDDDDDD."
    ], pal);
    // 表面を走る光
    const s = 16 + ((t * 2) % 40);
    for (let y = 11 + dip; y < 18 + dip; y++) {
      const x = s - y;
      if (x > 0 && x < S && g[y * S + x] === pal.Y) px(x, y, "#fff3b0");
    }
    // 解放の光粒
    const e = t - 13;
    if (e >= 0 && e < 20) {
      const r = 2 + Math.floor(e * 0.45);
      const dirs = [[-1, 0], [1, 0], [-0.75, -0.75], [0.75, -0.75], [-1, 0.45], [1, 0.45]];
      dirs.forEach(([dx, dy], i) => {
        const x = Math.round(11.5 + dx * Math.min(9.4, r + 6));
        const y = Math.round(9 + dy * Math.min(8, r + 5));
        if ((e + i) % 5 === 4 && e > 10) return;
        dot(x, y, i % 2 ? "#ffab00" : "#ff8a14");
        if (e < 9) { dot(x, y - 1, "#ffd21c"); dot(x, y + 1, "#ffd21c"); }
      });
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
return gui_key_unlock_8bit;
},
function(){
const gui_hourglass_timer_8bit = (() => {
  // 制限時間砂時計　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251230";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], turn = false;

  function px(x, y, c) {
    const a = turn ? y : x, b = turn ? x : y;
    if (c && a >= 0 && b >= 0 && a < S && b < S) g[b * S + a] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // y=5 から y=18 までのガラス内側の半幅
  const glass = [5, 5, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 5, 5];

  function scene(f) {
    // 落ちきったら横向きを経由してひっくり返る
    turn = f >= 43 && f < 46;
    const flipped = f >= 46;
    const p = f < 40 ? f / 40 : 1;
    const amount = flipped ? 0 : p;
    const upperTop = 6 + Math.floor(amount * 5.99);
    const pile = Math.floor(amount * 5.99);
    glass.forEach((w, i) => {
      const y = 5 + i;
      for (let x = 12 - w; x <= 11 + w; x++) {
        const edge = x === 12 - w || x === 11 + w;
        let c = edge ? "#3f7ecc" : "#66aeee";
        if (x === 13 - w && y < 9) c = "#d8f0ff";
        if (y >= upperTop && y <= 11) c = x < 12 ? "#ffffff" : "#ffe2a0";
        // 下にたまる砂の山
        const depth = 18 - y;
        if (y >= 13 && depth <= pile - Math.floor(Math.abs(x - 11.5) / 2)) c = x < 12 ? "#ffffff" : "#ffe2a0";
        px(x, y, c);
      }
    });
    if (f < 40) {
      for (let y = 12; y <= 17 - pile; y++) {
        if ((y - f + 48) % 3 !== 0) px(11, y, "#ffffff");
        if ((y - f + 48) % 3 === 1) px(12, y, "#ffe2a0");
      }
    }
    // 赤い枠（リズムで脈打つ）
    const beat = f % 12 < 3 && f < 40 ? 1 : 0;
    for (let x = 5 - beat; x <= 18 + beat; x++) {
      px(x, 3, "#ff7c80"); px(x, 4, x < 12 ? "#e42c40" : "#b81830");
      px(x, 19, x < 12 ? "#ff6068" : "#e42c40"); px(x, 20, "#9c1028");
    }
    for (let y = 5; y <= 18; y++) {
      px(5, y, "#ff6870"); px(18, y, "#b81830");
    }
    px(6, 3, "#ffe0e0"); px(7, 3, "#ffe0e0");
    px(11, 3, "#ffd23a"); px(12, 3, "#ffd23a");
    px(11, 20, "#ffc22a"); px(12, 20, "#c4740c");
  }

  return function(frame = 0) {
    const f = (((Math.floor(frame) + 16) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    turn = false;
    return canvas;
  };
})();
return gui_hourglass_timer_8bit;
},
function(){
const gui_dice_random_8bit = (() => {
  // ランダム決定印　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e1838";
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
  function dot(x, y, c) { post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = { W: "#ffffff", w: "#e9ecfa", L: "#bfc7e8", R: "#868ebc", E: "#fbfcff" };
  const iso = [
    "......WW......",
    "....WWWWWW....",
    "..WWWWWWWWWW..",
    "WWWWWWWWWWWWWW",
    "LLWWWWWWWWWWRR",
    "LLLLWWWWWWRRRR",
    "LLLLLLWWRRRRRR",
    "LLLLLLLERRRRRR",
    "LLLLLLLERRRRRR",
    "LLLLLLLERRRRRR",
    "LLLLLLLERRRRRR",
    "..LLLLLERRRR..",
    "....LLLERR....",
    "......LE......"
  ];
  const flat = [
    ".WWWWWWWWWW.",
    "WWWWWWWWWWwR",
    "WWwwwwwwwwLR",
    "WWwwwwwwwwLR",
    "WWwwwwwwwwLR",
    "WWwwwwwwwwLR",
    "WWwwwwwwwwLR",
    "WWwwwwwwwwLR",
    "WWwwwwwwwwLR",
    "WwwwwwwwwwLR",
    "wLLLLLLLLLRR",
    ".RRRRRRRRRR."
  ];

  function pip(x, y, c, hi) {
    px(x, y, hi); px(x + 1, y, c);
    px(x, y + 1, c); px(x + 1, y + 1, c);
  }

  function scene(f) {
    const dy = Math.round(Math.sin(f * Math.PI / 12));
    const glow = f >= 36 && f < 46;
    const red = glow && f % 4 < 2 ? "#ff9c14" : "#e0243e";
    const dark = glow && f % 4 < 2 ? "#ff9c14" : "#2a2450";
    const hi = glow ? "#ffe45a" : "#ff8494";
    const hk = glow ? "#ffe45a" : "#6c648c";
    const spin = f >= 24 && f < 34;
    if (spin && f >= 26 && f < 32) {
      // 回転の途中は正面向き
      art(6, 6 + dy, flat, pal);
      if (f < 29) {
        pip(8, 8 + dy, dark, hk); pip(14, 14 + dy, dark, hk); pip(11, 11 + dy, dark, hk);
      } else {
        pip(9, 9 + dy, dark, hk); pip(13, 9 + dy, dark, hk);
        pip(9, 13 + dy, dark, hk); pip(13, 13 + dy, dark, hk);
      }
    } else {
      art(5, 5 + dy, iso, pal);
      const turned = f >= 29;
      // 上の面
      if (turned) {
        pip(8, 8 + dy, red, hi); pip(14, 8 + dy, red, hi);
      } else {
        pip(11, 7 + dy, red, hi);
      }
      // 左の面
      pip(6, 11 + dy, dark, hk);
      pip(9, 14 + dy, dark, hk);
      // 右の面
      if (turned) {
        pip(13, 14 + dy, dark, hk);
        pip(16, 11 + dy, dark, hk);
      } else {
        pip(14, 12 + dy, dark, hk);
      }
    }
    // 周りを巡る星
    for (let i = 0; i < 3; i++) {
      const a = f / 48 * Math.PI * 2 + i * Math.PI * 2 / 3 - 0.5;
      const x = Math.round(11.5 + Math.cos(a) * 8.6);
      const y = Math.round(11.5 + Math.sin(a) * 8.6);
      dot(x, y, "#ffe45a");
      dot(x - 1, y, "#f59a00"); dot(x + 1, y, "#f59a00");
      dot(x, y - 1, "#f59a00"); dot(x, y + 1, "#f59a00");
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
return gui_dice_random_8bit;
}
]);
