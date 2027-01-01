window.pixelBatch("9511-8bit",[
function(){
const gui_trophy_rank_8bit = (() => {
  // 大会トロフィー　12fps・36コマ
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
    Y: "#ffc524", y: "#ffe98a", o: "#c97c0c", D: "#8e4a08", R: "#e0243e",
    W: "#fffbe0", B: "#8a3a2c", b: "#5e2230", G: "#ffd45a"
  };

  function scene(f) {
    art(3, 4, [
      "...yyyyyyyyyooo...",
      "...DDDDDDDDDDDD...",
      "yyyyWyYYRRYYYooooo",
      "yy.yWyRRRRRRYoo.oo",
      "yy.yWyYRRRRYYoo.oo",
      "YY.yWYYRRRRYYoo.oo",
      "YY.yyYYRYYRYYoo.oo",
      ".YYYyYYYYYYYYooYo.",
      ".....yYYYYYYoo....",
      "......yYYYYoo.....",
      "........YYo.......",
      "........YYo.......",
      "......yyYYYoo.....",
      ".....BBBBBBBBb....",
      ".....BGGGGGGBb....",
      ".....bbbbbbbbb...."
    ], pal);
    // カップを横切る輝き
    if (f >= 10 && f < 24) {
      const s = 13 + (f - 10) * 2;
      for (let y = 6; y < 14; y++) {
        for (let k = 0; k < 2; k++) {
          const x = s - y + k;
          if (x > 5 && x < 18 && (g[y * S + x] === pal.Y || g[y * S + x] === pal.o || g[y * S + x] === pal.y)) px(x, y, "#fffbe0");
        }
      }
    }
    // 三つの星光
    [[3, 3, 0], [20, 3, 12], [19, 18, 24]].forEach(([x, y, off]) => {
      const q = (f + off + 6) % 36;
      if (q >= 20) return;
      const big = q >= 5 && q < 15;
      dot(x, y, "#ffc400");
      dot(x - 1, y, "#f08a00"); dot(x + 1, y, "#f08a00");
      dot(x, y - 1, "#f08a00"); dot(x, y + 1, "#f08a00");
      if (big) {
        dot(x, y - 2, "#ffb000"); dot(x, y + 2, "#ffb000");
        if (x === 19) { dot(x - 2, y, "#ffb000"); dot(x + 2, y, "#ffb000"); }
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
return gui_trophy_rank_8bit;
},
function(){
const gui_book_encyclopedia_8bit = (() => {
  // 図鑑アイコン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#161433";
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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

  const star = { Y: "#ffc524", y: "#fff09a", o: "#d98c0c" };

  function scene(f) {
    // 表紙の開き具合
    const o = f >= 28 && f < 44 ? (f < 31 || f >= 41 ? 1 : 2) : 0;
    const right = 18 - o;
    // 裏表紙とページ
    box(5, 18, 14, 1, "#fffaf0");
    box(5, 19, 14, 1, "#d8c8a8");
    box(5, 20, 14, 1, "#1a3690");
    if (o) {
      box(right + 1, 3, o, 15, "#fffaf0");
      for (let y = 5; y < 18; y += 3) px(18, y, "#d8c8a8");
    }
    // 表紙
    box(5, 3, right - 4, 15, "#2a62d0");
    box(5, 3, right - 4, 1, "#5c98f4");
    box(5, 17, right - 4, 1, "#1a429c");
    box(5, 3, 2, 15, "#1d479f");
    box(5, 3, 1, 15, "#4a86e8");
    box(7, 3, 1, 15, "#122c70");
    px(5, 6, "#ffc524"); px(6, 6, "#ffc524"); px(5, 14, "#ffc524"); px(6, 14, "#ffc524");
    px(right, 3, "#ffd23a"); px(right - 1, 3, "#ffd23a"); px(right, 4, "#ffd23a");
    px(right, 17, "#d98c0c"); px(right - 1, 17, "#d98c0c"); px(right, 16, "#d98c0c");
    // 金の星紋章
    const sx = 9 - (o > 1 ? 1 : 0);
    art(sx, 6, [
      "...y...",
      "...Y...",
      "yyYYYYY",
      ".yYYYo.",
      "..YYY..",
      ".YYoYo.",
      ".Y...o."
    ], star);
    const t = f % 24;
    if (t < 7) {
      for (let j = 0; j < 7; j++) {
        const x = sx + t + 3 - j;
        if (x >= sx && x < sx + 7 && Object.values(star).includes(g[(6 + j) * S + x])) px(x, 6 + j, "#ffffff");
      }
    }
    // 白い栞紐
    const sway = [0, 0, 1, 1, 0, 0, -1, -1][Math.floor(f / 3) % 8];
    px(13, 19, "#ffffff"); px(14, 19, "#c8cee8");
    px(13, 20, "#ffffff"); px(14, 20, "#c8cee8");
    px(13 + sway, 21, "#ffffff"); px(14 + sway, 21, "#c8cee8");
    if (t >= 4 && t < 16) {
      const x = sx + 7, y = 6;
      dot(x, y, "#ffffff");
      if (t >= 7 && t < 13) {
        dot(x - 1, y, "#fff09a"); dot(x + 1, y, "#fff09a");
        dot(x, y - 1, "#fff09a"); dot(x, y + 1, "#fff09a");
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
return gui_book_encyclopedia_8bit;
},
function(){
const gui_chat_guild_8bit = (() => {
  // ギルド会話印　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1c1836";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 手前の吹き出しは境目を暗く縁取ってから重ねる
  function layer(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a = x + i + ox, b = y + j + oy;
          if (g[b * S + a]) g[b * S + a] = K;
        }
      }
    });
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const blue = { h: "#84d0ff", B: "#2f88f0", d: "#1b56bc" };
  const gold = { h: "#fff09a", B: "#ffc324", d: "#cc820c" };
  const left = [
    ".hhhhhhhhhhh.",
    "hhBBBBBBBBBBd",
    "hBBBBBBBBBBBd",
    "hBBBBBBBBBBBd",
    "hBBBBBBBBBBBd",
    "hBBBBBBBBBBBd",
    "hBBBBBBBBBBdd",
    ".dBBdddddddd.",
    "..BBd........",
    ".Bd.........."
  ];
  const right = [
    ".hhhhhhhhhhh.",
    "hhBBBBBBBBBBd",
    "hBBBBBBBBBBBd",
    "hBBBBBBBBBBBd",
    "hBBBBBBBBBBBd",
    "hBBBBBBBBBBBd",
    "hBBBBBBBBBBdd",
    ".ddddddddBBd.",
    "........dBB..",
    "..........Bd."
  ];

  function hop(t) {
    return t < 10 ? [0, -1, -1, -1, -1, -1, 0, 1, 0, 0][t] : 0;
  }

  function scene(f) {
    const a = hop((f + 34) % N), b = hop((f + 16) % N);
    layer(3, 3 + a, left, blue);
    // 三つの点が順に跳ねる
    const k = Math.floor(f / 4) % 4;
    [5, 8, 11].forEach((x, i) => {
      const y = 6 + a - (k === i ? 1 : 0);
      px(x, y, "#ffffff"); px(x + 1, y, "#ffffff");
      px(x, y + 1, "#ffffff"); px(x + 1, y + 1, "#cfe4ff");
    });
    layer(8, 10 + b, right, gold);
    [10, 13, 16].forEach((x, i) => {
      const y = 13 + b - (k === (i + 1) % 4 ? 1 : 0);
      px(x, y, "#8a3c10"); px(x + 1, y, "#8a3c10");
      px(x, y + 1, "#8a3c10"); px(x + 1, y + 1, "#5e2408");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_chat_guild_8bit;
},
function(){
const gui_settings_gear_ui_8bit = (() => {
  // オプション歯車　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1c1834";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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

  // 幅のそろった四角い歯を持つ歯車（各ドットを16点で判定して形を安定させる）
  function gear(cx, cy, outer, inner, teeth, half, rot, hole, cols) {
    const [light, mid, dark] = cols;
    const dirs = [];
    for (let i = 0; i < teeth; i++) {
      const a = rot + i * Math.PI * 2 / teeth;
      dirs.push([Math.cos(a), Math.sin(a)]);
    }
    const solid = (dx, dy) => Math.hypot(dx, dy) <= inner || dirs.some(([c, s]) => {
      const along = dx * c + dy * s;
      return along > 0 && along <= outer && Math.abs(dy * c - dx * s) <= half;
    });
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > outer + 1) continue;
        let hit = 0;
        for (let i = 0; i < 16; i++) {
          if (solid(dx - 0.375 + (i % 4) * 0.25, dy - 0.375 + Math.floor(i / 4) * 0.25)) hit++;
        }
        if (hit < 8) continue;
        const tone = dx + dy;
        let c = tone < -inner * 0.6 ? light : tone > inner * 0.6 ? dark : mid;
        if (r <= hole + 1.1) c = tone < 0 ? dark : light;
        if (r <= hole) c = K;
        px(x, y, c);
      }
    }
  }

  function scene(f) {
    // 24コマで大小とも歯二つ分、たがいに逆向きにすすむ
    const big = f / 24 * (Math.PI / 2);
    gear(8, 14, 6.6, 4.2, 8, 0.95, big, 1.6, ["#d6def6", "#96a2cc", "#59648e"]);
    const silver = g;
    g = new Array(S * S).fill("");
    const small = -f / 24 * (Math.PI * 2 / 3) + Math.PI / 2;
    gear(15, 7, 5.6, 3.5, 6, 1.0, small, 1.2, ["#fff09a", "#ffc324", "#c87c0c"]);
    // 金の歯車を手前に重ね、境目だけを暗く締める
    const gold = g;
    g = gold.map((c, i) => {
      if (c) return c;
      const edge = gold[i - 1] || gold[i + 1] || gold[i - S] || gold[i + S];
      return silver[i] && edge ? K : silver[i];
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_settings_gear_ui_8bit;
},
function(){
const gui_pause_button_8bit = (() => {
  // 一時停止ボタン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#141838";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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

  function oval(cx, cy, rx, ry, paint) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.hypot(u, v);
        if (d <= 1) px(x, y, paint(x, y, u, v, d));
      }
    }
  }

  function scene(f) {
    // 押し込み → ぷっくり弾む
    let cy = 11, rx = 8.8, ry = 8.7, depth = 2;
    if (f < 4) { cy = 12; rx = 9.4; ry = 8.1; depth = 1; }
    else if (f < 9) { cy = 10.5; rx = 8.6; ry = 8.5; }
    else if (f < 12) { cy = 11.3; rx = 9.2; ry = 8.4; }
    for (let k = depth; k >= 1; k--) {
      oval(11.5, cy + k, rx, ry, (x, y, u) => u < -0.2 ? "#1d4cae" : "#16358a");
    }
    oval(11.5, cy, rx, ry, (x, y, u, v, d) => {
      if (d > 0.82) return u + v < -0.2 ? "#8edcff" : u + v > 0.5 ? "#1c52bc" : "#46a0f8";
      return u + v > 0.55 ? "#1e58c4" : "#2a74e4";
    });
    px(7, Math.round(cy - 6), "#e4f8ff"); px(6, Math.round(cy - 5), "#e4f8ff");
    // 白い二本の縦棒
    const top = Math.round(cy - (f < 4 ? 3.5 : 4)), h = f < 4 ? 8 : 9;
    const sweep = f >= 14 && f < 28 ? 12 + (f - 14) * 2 : -99;
    for (const x0 of [7, 13]) {
      // 白棒の縁取り
      for (let y = top; y < top + h; y++) { px(x0 - 1, y, "#0e3484"); px(x0 + 4, y, "#0e3484"); }
      for (let x = x0; x < x0 + 4; x++) { px(x, top - 1, "#0e3484"); px(x, top + h, "#0e3484"); }
      for (let y = top; y < top + h; y++) {
        for (let x = x0; x < x0 + 4; x++) {
          let c = x === x0 + 3 ? "#cfe2ff" : "#ffffff";
          const s = x + y - sweep;
          if (s >= 0 && s < 3) c = "#7ee4ff";
          px(x, y, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene((f + 12) % N);
    flush();
    return canvas;
  };
})();
return gui_pause_button_8bit;
},
function(){
const gui_play_triangle_8bit = (() => {
  // ゲーム開始ボタン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#102420";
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
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function disc(cx, cy, r, paint) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d = Math.hypot(u, v);
        if (d <= 1) px(x, y, paint(u, v, d));
      }
    }
  }

  function scene(f) {
    // 一周で二回どくんと脈打つ
    const t = f % 18;
    const r = t < 3 ? 8.8 : t < 6 ? 8.5 : t < 9 ? 8.0 : 8.3;
    const cy = 10.8;
    disc(11.5, cy + 2, r, u => u < -0.2 ? "#137030" : "#0c5228");
    disc(11.5, cy, r, (u, v, d) => {
      if (d > 0.82) return u + v < -0.2 ? "#8cf06c" : u + v > 0.5 ? "#147c30" : "#3cc848";
      return u + v > 0.55 ? "#168a32" : "#22a83a";
    });
    px(7, 6, "#d8ffc8"); px(6, 7, "#d8ffc8");
    // 右向きの三角（暗い緑で縁取る）
    const widths = [2, 3, 5, 6, 8, 6, 5, 3, 2];
    const shine = f >= 20 && f < 32 ? 14 + (f - 20) * 2 : -99;
    widths.forEach((w, j) => {
      const y = 7 + j;
      px(8, y, "#0b5424"); px(9 + w, y, "#0b5424");
      for (let x = 9; x < 9 + w; x++) {
        if (j === 0) px(x, y - 1, "#0b5424");
        if (j === 8) px(x, y + 1, "#0b5424");
      }
    });
    widths.forEach((w, j) => {
      const y = 7 + j;
      for (let x = 9; x < 9 + w; x++) {
        const s = x + y - shine;
        px(x, y, s >= 0 && s < 3 ? "#fff06a" : "#ffffff");
      }
    });
    // 脈に合わせて飛び出す光の線
    if (t < 9) {
      const out = t < 4 ? 0 : 1;
      const col = t < 6 ? "#20b83c" : "#5ad84a";
      for (const [x, y, sx, sy] of [[3, 3, -1, -1], [20, 3, 1, -1], [3, 19, -1, 1], [20, 19, 1, 1]]) {
        dot(x + sx * out, y + sy * out, col);
        dot(x + sx * (out - 1), y + sy * (out - 1), col);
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
return gui_play_triangle_8bit;
},
function(){
const fx_explosion_cartoon_8bit = (() => {
  // 丸い爆発煙　12fps・24コマ
  const S = 24, N = 24;
  const K = "#2c1028";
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
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // ギザギザの爆風
  function burst(R, turn) {
    if (R <= 0) return;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - 11.5, dy = y - 11.5;
        const d = Math.hypot(dx, dy);
        const spike = Math.abs((((Math.atan2(dy, dx) + turn) / (Math.PI * 2) * 9) % 1 + 1) % 1 - 0.5) * 2;
        const edge = R * (0.7 + 0.3 * spike);
        if (d > edge) continue;
        // 消えぎわは赤を減らして熱の芯を残す
        const q = d / R * (R < 6 ? 0.68 : 1);
        px(x, y, q > 0.64 ? "#e62c22" : q > 0.45 ? "#ff7a14" : q > 0.25 ? "#ffc81c" : "#fff7b8");
      }
    }
  }

  // 縁を締めた煙の玉
  function puff(cx, cy, r) {
    if (r < 0.8) return;
    for (let pass = 0; pass < 2; pass++) {
      const lim = pass ? r : r + 1;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const dx = x - cx, dy = y - cy;
          if (Math.hypot(dx, dy) > lim) continue;
          if (!pass) { if (g[y * S + x]) g[y * S + x] = "#7a2c38"; }
          else px(x, y, dx + dy > r * 0.55 ? "#c4bcd8" : "#fdfaff");
        }
      }
    }
  }

  function scene(t) {
    const R = t < 2 ? 4 + t * 1.5 : t < 12 ? [7.6, 8.8, 9.5, 9.5, 9.2, 9.5, 9, 8.6, 8, 7.4][t - 2] : t < 18 ? 6.6 - (t - 12) * 1.1 : 0;
    burst(R, t < 8 ? 0.2 : 0.55);
    if (t >= 6 && t < 23) {
      const age = t - 6;
      const far = Math.min(6.8, 5 + age * 0.3);
      const size = age < 7 ? Math.min(2.3, 1 + age * 0.4) : Math.max(0, 2.6 - (age - 7) * 0.2);
      [-2.5, 0.55, 2.3].forEach((a, i) => {
        puff(Math.round(11.5 + Math.cos(a) * far), Math.round(11.5 + Math.sin(a) * far - age * 0.08), size - (i % 2) * 0.3);
      });
      // 爆風が引いたあとは中央に煙が立つ
      if (age >= 9) puff(11.5, 12 - age * 0.25, Math.min(3.8, 1.6 + (age - 9) * 0.9, size + 1.6));
    }
    if (t >= 18) {
      const r = 3 - (t - 18) * 0.35;
      if (t >= 22) burst(2 + (t - 22) * 1.2, 0);
      else puff(11.5, 8, Math.max(1.2, r));
    }
    // 飛び散る火花
    if (t >= 3 && t < 20) {
      const d = Math.min(9.6, 5 + (t - 3) * 0.6);
      [-1.55, -0.1, 1.45, 3.05, -2.75, 0.4].forEach((a, i) => {
        if (t > 13 && (t + i) % 3 === 0) return;
        const x = Math.round(11.5 + Math.cos(a) * d);
        const y = Math.round(11.5 + Math.sin(a) * d);
        dot(x, y, i % 2 ? "#ff9a10" : "#f0461c");
        if (t < 12) dot(x + (x < 11 ? 1 : -1), y, "#ffc81c");
      });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene((f + 8) % N);
    flush();
    return canvas;
  };
})();
return fx_explosion_cartoon_8bit;
},
function(){
const fx_slash_blue_8bit = (() => {
  // 蒼い一閃斬撃　12fps・24コマ
  const S = 24, N = 24;
  const K = "#101a4a";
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
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const A0 = -1.83, A1 = 0.26, R = 13.6, CX = 6.8, CY = 17;

  // 弧の tail から head までを三日月の形で描く
  function arc(tail, head, fat) {
    if (head - tail < 0.04) return;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = Math.hypot(x - CX, y - CY);
        const u = (Math.atan2(y - CY, x - CX) - A0) / (A1 - A0);
        if (u < tail || u > head) continue;
        const v = (u - tail) / (head - tail);
        const w = fat * Math.pow(Math.sin(Math.PI * (0.04 + v * 0.92)), 0.8);
        if (d > R + 0.3 || d < R - w) continue;
        const q = (R - d) / Math.max(1, w);
        px(x, y, q < 0.3 ? "#ffffff" : q < 0.55 ? "#8ef4ff" : q < 0.8 ? "#22b8f8" : "#1a62d0");
      }
    }
  }

  function spark(x, y, len) {
    for (let k = 1; k <= len; k++) {
      px(x - k, y, "#c8fbff"); px(x + k, y, "#c8fbff");
      px(x, y - k, "#c8fbff"); px(x, y + k, "#c8fbff");
    }
    px(x, y, "#ffffff");
  }

  function scene(t) {
    if (t < 6) {
      arc(0, [0.22, 0.42, 0.64, 0.84, 1, 1][t], 6.6);
    } else if (t < 12) {
      arc(0, 1, t < 9 ? 7.2 : 6.4);
    } else if (t < 19) {
      arc((t - 11) * 0.12, 1, 6 - (t - 11) * 0.55);
    }
    if (t >= 5 && t < 13) spark(16, 8, [1, 2, 3, 4, 3, 3, 2, 1][t - 5]);
    // 残光の粒
    if (t >= 13 || t < 3) {
      const age = (t + N - 13) % N;
      [[5, 5], [10, 4], [16, 6], [19, 11], [20, 17], [13, 10], [8, 9]].forEach(([x, y], i) => {
        if ((age + i * 2) % 7 >= 4 || age > 12) return;
        const fall = Math.floor(age / 4);
        dot(x, y + fall, i % 2 ? "#1aa0f0" : "#3ad8ff");
        dot(x + 1, y + fall - 1, "#8ef4ff");
      });
    }
    if (t >= 20) spark(5, 5, t - 20 < 2 ? 1 : 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene((f + 8) % N);
    flush();
    return canvas;
  };
})();
return fx_slash_blue_8bit;
},
function(){
const fx_slash_red_8bit = (() => {
  // 深紅の交差斬り　12fps・24コマ
  const S = 24, N = 24;
  const K = "#300818";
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
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 中央が太く両端が鋭い斬撃線（mirror で右上から左下へ）
  function slash(tail, head, fat, mirror) {
    if (head - tail < 0.05 || fat <= 0) return;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const mx = mirror ? 23 - x : x;
        const u = (mx + y - 6) / 34;
        if (u < tail || u > head) continue;
        const d = Math.abs(mx - y) / Math.SQRT2;
        const w = fat * Math.pow(Math.max(0, Math.sin(Math.PI * (u - tail) / (head - tail))), 0.7) + 0.2;
        if (d > w) continue;
        const q = d / w;
        px(x, y, d < 0.3 ? "#ffffff" : q < 0.66 ? "#ff3848" : "#b80824");
      }
    }
  }

  function scene(t) {
    const fat = t < 14 ? 2.6 : 2.6 - (t - 13) * 0.3;
    const tail = t < 15 ? 0 : (t - 14) * 0.09;
    if (t < 22) {
      slash(tail, Math.min(1, (t + 1) * 0.25), fat, false);
      if (t >= 4) slash(tail, Math.min(1, (t - 3) * 0.25), fat, true);
    }
    // 交差した瞬間の閃光
    if (t >= 7 && t < 14) {
      const len = [2, 4, 5, 4, 3, 2, 1][t - 7];
      for (let k = 1; k <= len; k++) {
        const c = k < 3 ? "#fff6c0" : "#ffb01c";
        px(11 - k, 11, c); px(12 + k, 12, c);
        px(12, 11 - k, c); px(11, 12 + k, c);
      }
      for (let y = 10; y <= 13; y++) for (let x = 10; x <= 13; x++) {
        if (Math.abs(x - 11.5) + Math.abs(y - 11.5) <= 2) px(x, y, "#ffffff");
      }
    }
    // 火花
    if (t >= 9 && t < 23) {
      const d = Math.min(8.5, 3 + (t - 9) * 0.7);
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy], i) => {
        if (t > 16 && (t + i) % 3 === 0) return;
        const side = i % 2 ? 2 : -2;
        const x = Math.round(11.5 + dx * d + (dy ? side : 0));
        const y = Math.round(11.5 + dy * d + (dx ? side : 0));
        dot(x, y, "#ff8a14");
        dot(x - dx, y - dy, "#ffc81c");
      });
    }
    if (t >= 22) {
      slash(0, 0.14, 1.2, false);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene((f + 11) % N);
    flush();
    return canvas;
  };
})();
return fx_slash_red_8bit;
},
function(){
const fx_magic_circle_blue_8bit = (() => {
  // 蒼い魔法陣　12fps・48コマ
  const S = 24, N = 48;
  const K = "#0c1440";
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

  const CX = 11.5, CY = 13, RX = 9.2, RY = 8.4;

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }

  function scene(f) {
    const turn = f / 48 * Math.PI * 2 / 3;
    // 濃紺の下地と外周の光輪
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = (x - CX) / RX, v = (y - CY) / RY;
        const d = Math.hypot(u, v);
        if (d > 1.02) continue;
        let c = "#122874";
        if (d > 0.84) {
          const a = Math.atan2(v, u) - turn * 3;
          c = ((a / (Math.PI * 2) * 6) % 1 + 1) % 1 < 0.3 ? "#ffffff" : "#48d4ff";
        }
        px(x, y, c);
      }
    }
    // 回転する五芒星（五分の一回転でもとに重なる）
    const spin = f / 48 * Math.PI * 2 / 5;
    const tip = i => {
      const a = spin + i * Math.PI * 2 / 5 - Math.PI / 2;
      return [CX + Math.cos(a) * RX * 0.74, CY + Math.sin(a) * RY * 0.74];
    };
    // 内側の円
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2;
      px(Math.round(CX + Math.cos(a) * RX * 0.72), Math.round(CY + Math.sin(a) * RY * 0.72), "#2470d0");
    }
    for (let i = 0; i < 5; i++) {
      const [x0, y0] = tip(i), [x1, y1] = tip(i + 2);
      line(x0, y0, x1, y1, "#8cf0ff");
    }
    for (let i = 0; i < 5; i++) {
      const [x, y] = tip(i);
      px(Math.round(x), Math.round(y), "#ffffff");
    }
    if (f % 12 < 6) { px(11, 13, "#ffffff"); px(12, 13, "#ffffff"); }
    // 立ちのぼる光の粒
    [[4, 0], [8, 17], [12, 31], [16, 9], [19, 25], [10, 40]].forEach(([x, off], i) => {
      const q = (f + off) % 24;
      const y = 12 - Math.floor(q * 0.45);
      if (q >= 21) return;
      dot(x, y, q < 8 ? "#1c8ef0" : "#2ab4ff");
      if (q >= 4 && q < 16) dot(x, y - 1, "#7ee4ff");
      if (i % 2 === 0 && q >= 7 && q < 13) {
        dot(x - 1, y, "#1c8ef0"); dot(x + 1, y, "#1c8ef0");
        dot(x, y + 1, "#1c8ef0");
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
return fx_magic_circle_blue_8bit;
}
]);
