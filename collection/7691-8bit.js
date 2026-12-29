window.pixelBatch("7691-8bit",[
function(){
const bg_dry_dock_shipyard_8bit = (() => {
  // 造船ドック　12fps・48コマ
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    rect(2, 2, 19, 13, "#7fd0f8"); rect(2, 2, 19, 4, "#56b4ee"); rect(2, 11, 19, 4, "#b8e8ff");
    rect(2, 13, 19, 2, "#3a8ccc");
    // 石積みドック
    rect(2, 15, 19, 6, "#98929e");
    for (let y = 15; y <= 20; y += 2) for (let x = 2; x <= 20; x++) {
      px(x, y, "#c4bfc8");
      if ((x + y * 2) % 6 === 0) px(x, y + 1 > 20 ? y : y + 1, "#625c70");
    }
    rect(5, 18, 13, 3, "#565064");
    // クレーンと旗
    rect(18, 3, 1, 12, "#e8a41c"); rect(14, 3, 5, 1, "#ffc83c"); line(15, 4, 17, 6, "#e8a41c"); px(14, 4, "#3a2c34"); px(14, 5, "#3a2c34");
    const w = Math.floor(f / 4) % 2;
    px(19, 2, "#e8323c"); px(19, 3, "#e8323c"); px(20, 2 + w, "#e8323c"); px(20, 3 + w, "#e8323c");
    // 帆柱と足場
    rect(10, 5, 1, 10, "#7a4a24"); rect(8, 7, 5, 1, "#7a4a24"); px(11, 5, "#e8323c"); px(12, 5 + w, "#e8323c");
    rect(3, 9, 1, 11, "#d8a058"); rect(17, 9, 1, 11, "#d8a058"); rect(2, 10, 4, 1, "#f0c478"); rect(16, 13, 4, 1, "#f0c478"); rect(2, 15, 3, 1, "#f0c478");
    // 肋骨が見える船体
    art(4, 9, [
      "O...........O",
      "OO.........OO",
      "OoO.O.O.O.OoO",
      "OoOoOoOoOoOoO",
      "OOOOOOOOOOOOO",
      ".ooooooooooo.",
      "..OoOoOoOoO..",
      "...OOOOOOO...",
      ".....ooo....."
    ], { O: "#b5702e", o: "#73401c" });
    rect(4, 13, 13, 1, "#e0a050");
    rect(6, 18, 2, 2, "#d8a058"); rect(13, 18, 2, 2, "#d8a058");
    // 横切るカモメ
    const gx = 2 + Math.floor(t * 22 / 48) - 3;
    const flap = Math.floor(f / 4) % 2;
    const pts = flap ? [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0]] : [[0, 2], [1, 1], [2, 2], [3, 1], [4, 2]];
    for (const [x, y] of pts) if (gx + x >= 2 && gx + x <= 17) { px(gx + x, 3 + y, "#ffffff"); }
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
return bg_dry_dock_shipyard_8bit;
},
function(){
const ui_web_batch_select_cards_8bit = (() => {
  // 一括選択カード　12fps・48コマ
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
  // 外周に濃い輪郭を足して描き出す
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
    const t = (f + 34) % 48;
    const cards = [[3, 8, "#5aa8f0", "#2e70c0"], [8, 6, "#ffa45c", "#d86a30"], [13, 4, "#b48cf0", "#7c58c4"]];
    for (let i = 2; i >= 0; i--) {
      const [x, y0, c1, c2] = cards[i];
      const on = t >= 6 + i * 10 && t < 44;
      const pop = on && t < 9 + i * 10 ? 1 : 0;
      const y = y0 - pop;
      rect(x - 1, y, 9, 12, "#251728");
      rect(x, y, 7, 12, on ? "#f0fff4" : "#ffffff");
      rect(x, y + 11, 7, 1, on ? "#2fc466" : "#b4bed6");
      rect(x + 1, y + 4, 5, 4, c1); rect(x + 1, y + 7, 5, 1, c2); px(x + 4, y + 5, "#fff6c0"); px(x + 2, y + 6, c2);
      rect(x + 1, y + 9, 5, 1, "#8f9abc");
      // 丸いチェック枠
      const bx = x + 2, by = y - 1;
      art(bx, by, [".kkk.", "kfffk", "kfffk", "kfffk", ".kkk."], { k: on ? "#0e6a34" : "#6c7596", f: on ? "#22c85c" : "#eef1f8" });
      if (on) { px(bx + 1, by + 2, "#ffffff"); px(bx + 2, by + 3, "#ffffff"); px(bx + 3, by + 1, "#ffffff"); px(bx + 3, by + 2, "#c8ffd8"); }
      if (on && t < 11 + i * 10) { dot(bx + 2, by - 1, "#22c85c"); dot(bx - 1, by, "#22c85c"); }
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
return ui_web_batch_select_cards_8bit;
},
function(){
const person_tea_blender_sommelier_8bit = (() => {
  // お茶ブレンダー　12fps・48コマ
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    art(2, 2, [
      "....HHHHH....",
      "..HHhhHHHHH..",
      ".HhhHHHHHHHH.",
      ".HHHHSSHHHHHH",
      "HHHSSSSSSHSHH",
      "HHSSSSSSSSSHH",
      "HHSkSSSSSkSH.",
      "HHkSkSSSkSkH.",
      ".HPPSSSSSSPP.",
      "..SSSSmmSSS..",
      "...sSSSSSs..."
    ], { H: "#5a3222", h: "#8c5632", S: "#ffd6b8", s: "#e8a488", k: "#3a1c24", P: "#ff94a0", m: "#c04058" });
    art(2, 13, [
      "...WWcgcWW...",
      "..WWWcgcWWW..",
      ".WWWWWcWWWWw.",
      ".WWwWWcWWwWw.",
      ".WWwWWcWWwWw.",
      ".WWwWkcWWwWw.",
      ".SSwWWcWWwWw.",
      "..wwwwwwwww.."
    ], { W: "#ffffff", w: "#c2cce2", c: "#dfe6f4", g: "#2e9460", S: "#ffd6b8", k: "#8a95b4" });
    // 銀匙と茶葉を顔へ寄せる
    const k = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 34 ? 1 : t < 42 ? (42 - t) / 8 : 0;
    const dx = -Math.round(k * 2), dy = -Math.round(k);
    line(17 + dx, 14 + dy, 17 + dx, 17 + dy, "#c9d2e6");
    art(15 + dx, 11 + dy, [".gGd.", "gGgGd", "AAAAa", ".aaa."], { g: "#58b440", G: "#a8e66c", d: "#2c7a30", A: "#eef3ff", a: "#93a0c0" });
    rect(16 + dx, 17 + dy, 3, 2, "#ffd6b8"); px(18 + dx, 18 + dy, "#e8a488");
    line(18 + dx, 19 + dy, 15, 19, "#ffffff"); line(18 + dx, 20 + dy, 15, 20, "#c2cce2");
    // 淡緑の香り
    [[16, 0], [19, 3]].forEach(([x, ph]) => {
      for (let j = 0; j < 6; j++) {
        if ((j - Math.floor(f / 3) + ph + 48) % 7 >= 5) continue;
        dot(x + dx + Math.round(Math.sin(j * 1.1 - f * Math.PI / 12 + ph) * 0.9), 9 + dy - j, "#5cbc6c");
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
return person_tea_blender_sommelier_8bit;
},
function(){
const ui_game_world_map_scroll_8bit = (() => {
  // 全体地図ボタン　12fps・48コマ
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

  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    const k = Math.round((1 - Math.cos(t / 48 * Math.PI * 2)) / 2 * 2);
    // 3つ折りの紙。外側ほど傾き、幅が開閉する
    const x0 = 2 + (k === 0 ? 0 : k === 1 ? 0 : 1), x1 = 20 - (k === 0 ? 0 : k === 1 ? 0 : 1);
    for (let x = x0; x <= x1; x++) {
      let off, panel;
      if (x < 8) { off = Math.round((8 - x) / 6 * (k - 0.2)); panel = 0; }
      else if (x <= 14) { off = Math.round((x - 8) / 6 * (k)); panel = 1; }
      else { off = Math.round(k - (x - 15) / 5 * k); panel = 2; }
      const top = 4 + off, bot = 18 + off;
      for (let y = top; y <= bot; y++) {
        const edge = y === top || y === bot || x === x0 || x === x1;
        let c = edge ? (panel === 1 ? "#c99c58" : "#dcb470") : panel === 1 ? "#e8ca8c" : "#f8e2a8";
        if (!edge && y > top + 1 && y < bot - 1 && x > x0 + 1 && x < x1 - 1) c = panel === 1 ? "#2f86d0" : "#48a8ec";
        if (x === 8 || x === 14) c = !edge && y > top + 1 && y < bot - 1 ? "#1c5c9c" : "#a87838";
        px(x, y, c);
      }
    }
    const off = x => x < 8 ? Math.round((8 - x) / 6 * (k - 0.2)) : x <= 14 ? Math.round((x - 8) / 6 * k) : Math.round(k - (x - 15) / 5 * k);
    const isle = (x, y, rows) => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = { g: "#4cbc48", G: "#96e064", d: "#2a8438", s: "#ffe9a0" }[row[i]];
        if (c) px(x + i, y + j + off(x + i), c);
      }
    });
    isle(4, 6, [".GGs.", "GGggs", "sgdg.", ".sds."]);
    isle(9, 12, ["..Gs.", "sGggs", "sggds", ".sds."]);
    isle(16, 13, ["Gs", "gd"]);
    px(8, 10 + off(8), "#ffffff"); px(10, 10 + off(10), "#ffffff");
    // 脈打つ赤いバツ印
    const beat = t % 16 < 6;
    const cx = 16, cy = 9 + off(16);
    const r = beat ? 2 : 1;
    for (let i = -r; i <= r; i++) { px(cx + i, cy + i, "#ee2438"); px(cx - i, cy + i, "#ee2438"); }
    px(cx, cy, "#ff8a80");
    if (beat && t % 16 >= 2) { px(cx, cy - 3, "#ffffff"); px(cx - 3, cy, "#ffffff"); px(cx + 3, cy, "#ffffff"); px(cx, cy + 3, "#ffffff"); }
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
return ui_game_world_map_scroll_8bit;
},
function(){
const airport_catering_lift_truck_8bit = (() => {
  // 機内食リフト車　12fps・48コマ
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const up = (1 + Math.cos(f / 48 * Math.PI * 2)) / 2;
    const top = 2 + Math.round((1 - up) * 5);
    // シザーズ脚
    const a = top + 7, b = 15;
    for (const o of [0, 1]) { line(3 + o, a, 11 + o, b, "#58acff"); line(11 + o, a, 3 + o, b, "#2474e8"); }
    const m = Math.round((a + b) / 2);
    rect(7, m, 2, 1, "#ffffff");
    // 荷箱
    rect(2, top, 13, 7, "#ffffff"); rect(2, top + 5, 13, 1, "#2a78e0"); rect(2, top + 6, 13, 1, "#b4bfd8");
    rect(12, top + 1, 1, 4, "#b4bfd8"); rect(4, top + 1, 1, 4, "#d5ddef");
    art(6, top + 1, ["..b..", "bbbbb", "..b..", ".bbb."], { b: "#2a78e0" });
    // 車体と運転席
    rect(2, 16, 14, 2, "#8a95b4"); rect(2, 15, 14, 1, "#c9d2e6");
    art(15, 10, [
      "OO....",
      "WWWW..",
      "WccCW.",
      "WcCCW.",
      "WCCCWW",
      "WWWWWW",
      "bbbbbb",
      "WWWWWY",
      "ssssss"
    ], { O: "#ffb020", W: "#ffffff", c: "#d4f4ff", C: "#4cb4ec", b: "#2a78e0", Y: "#ffd83c", s: "#8a95b4" });
    // タイヤ
    for (const x of [3, 8, 16]) {
      art(x, 17, [".kk.", "khhk", "khhk", ".kk."], { k: "#2c2c44", h: "#c9d2e6" });
      const s = Math.floor(f / 6) % 4;
      px(x + 1 + (s === 1 || s === 2 ? 1 : 0), 18 + (s >= 2 ? 1 : 0), "#5a6280");
    }
    if (f % 16 < 8) dot(16, 8, "#ffb020");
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
return airport_catering_lift_truck_8bit;
},
function(){
const bamboo_silk_weaving_hut_8bit = (() => {
  // 機織り小屋　12fps・48コマ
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
  // 外周に濃い輪郭を足して描き出す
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
    // 茅葺き屋根
    art(2, 2, [
      ".......ggg.......",
      "....yyyYYYyyy....",
      "..yyYyyyYyyyYyy..",
      ".yYyyYyyYyyYyyYy.",
      "yYyyYyyyYyyyYyyYy",
      "ooyooyooyooyooyoo"
    ].map(r => "." + r + "."), { g: "#3c9c48", y: "#e8b446", Y: "#ffdc7c", o: "#a86c20" });
    // 室内と機織り機
    rect(4, 8, 15, 4, "#6a3c28"); rect(8, 9, 7, 1, "#d8a058"); rect(8, 9, 1, 3, "#d8a058"); rect(14, 9, 1, 3, "#d8a058");
    const sh = 9 + Math.round((1 - Math.cos(f / 24 * Math.PI * 2)) * 2);
    rect(9, 10, 5, 1, "#f4ecd8"); px(sh, 10, "#e8323c");
    // 青竹の柱と手すり
    for (const x of [3, 18]) { rect(x, 8, 2, 13, "#4cbc54"); rect(x, 8, 1, 13, "#a0e87c"); px(x, 10, "#1f6c34"); px(x + 1, 10, "#1f6c34"); px(x, 16, "#1f6c34"); px(x + 1, 16, "#1f6c34"); }
    rect(2, 12, 19, 1, "#a0e87c"); rect(2, 13, 19, 1, "#2e8a40");
    // 風に波打つ反物
    [[6, "#f0404c", "#a81c34", 9, 0], [10, "#ffd028", "#d08c0c", 8, 2], [14, "#a45ce0", "#6a2ca8", 9, 4]].forEach(([x, c, d, len, ph]) => {
      for (let j = 0; j < len; j++) {
        const w = Math.round(Math.sin(j * 0.8 - f * Math.PI / 12 + ph) * Math.min(1, j / 3));
        for (let i = 0; i < 3; i++) px(x + i + w, 12 + j, i === 2 ? d : c);
        if (j === 2 || j === len - 2) for (let i = 0; i < 2; i++) px(x + i + w, 12 + j, "#fff0d0");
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
return bamboo_silk_weaving_hut_8bit;
},
function(){
const bee_honeycomb_gauntlet_8bit = (() => {
  // 蜂の巣の籠手　12fps・48コマ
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
  // 外周に濃い輪郭を足して描き出す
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
    const p = (1 - Math.cos(f / 24 * Math.PI * 2)) / 2;
    const glow = p > 0.66 ? "#fff29a" : p > 0.33 ? "#ffb81c" : "#e87408";
    art(2, 2, [
      "..nNn.nNn.nNn......",
      ".nYYynYYynYYynNn...",
      ".nYyynYyynYyynYYn..",
      ".nnnnnnnnnnnnnYyn..",
      ".NNNNNNNNNNNNnnnn..",
      ".NaYYaaYYaaYYnNNNn.",
      ".NYYYyYYYyYYYyNYYn.",
      ".NaYyaaYyaaYynNYyn.",
      ".NaaaYYaaYYaaaNnnn.",
      ".nNaYYYyYYYyaNnn...",
      "..nNaYyaaYyaNn.....",
      "...nnnnnnnnnn......",
      "..YYYYYYYYYYYY.....",
      "..nNNNNNNNNNNn.....",
      "..NaYYaaYYaaYN.....",
      "..NYYYyYYYyYYN.....",
      "..NaYyaaYyaaYN.....",
      "..nnnnnnnnnnnn.....",
      "..yyyyyyyyyyyy....."
    ], { n: "#342c48", N: "#6c6488", Y: "#ffd238", y: "#c8860c", a: glow });
    px(4, 4, "#fff6c0"); px(8, 4, "#fff6c0"); px(12, 4, "#fff6c0"); px(5, 8, "#fff6c0"); px(5, 17, "#fff6c0");
    // 装甲を走る照り
    const s = f % 24;
    for (let y = 2; y < 21; y++) {
      const x = s - 3 + Math.floor((20 - y) / 3);
      if (x >= 2 && x <= 20 && g[y * S + x] === "#ffd238") px(x, y, "#ffffff");
    }
    // 漏れる琥珀光
    if (p > 0.5) { dot(20, 14, "#ffb81c"); dot(19, 17, "#e87408"); dot(2, 11, "#ffb81c"); }
    if (p > 0.8) { dot(21, 16, "#ffb81c"); dot(18, 15, "#ffd238"); dot(2, 16, "#e87408"); }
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
return bee_honeycomb_gauntlet_8bit;
},
function(){
const corkscrew_hazel_branch_8bit = (() => {
  // 雲竜ハシバミ　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    function twig(pts) {
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        line(ax, ay + 1, bx, by + 1, "#7a2e22");
        line(ax, ay, bx, by, "#cc6c3c");
      }
    }
    // 左下から右上へ、くるりと輪を描く枝
    twig([[3, 19], [5, 17], [4, 14], [5, 11], [8, 10], [11, 11], [11, 14], [9, 15], [8, 13], [8, 8], [10, 5], [13, 6], [15, 4], [18, 4], [20, 2]]);
    twig([[10, 5], [7, 2], [4, 3], [3, 6]]);
    [[2, 7], [19, 4], [5, 19], [13, 2]].forEach(([x, y]) => { px(x, y, "#a4e04c"); px(x + 1, y, "#5ca030"); });
    [[5, 11], [13, 6], [4, 3]].forEach(([x, y]) => px(x, y, "#f4ac70"));
    // 揺れる淡黄色の花穂
    [[14, 7, 12, 0], [18, 6, 9, 2.1], [3, 9, 6, 4]].forEach(([x, y, len, ph]) => {
      px(x, y - 1, "#7a2e22");
      for (let j = 0; j < len; j++) {
        const w = Math.round(Math.sin(f / 24 * Math.PI * 2 + ph - j * 0.25) * 1.4 * (j / len));
        px(x + w, y + j, j % 2 ? "#e8c440" : "#fff6a8");
        if (j > 0 && j < len - 1) px(x + w + 1, y + j, j % 2 ? "#fff29c" : "#c89820");
      }
    });
    const k = f % 48;
    dot(12, 17 + Math.floor(k / 16), "#e8a810");
    dot(20, 16 + Math.floor((k % 24) / 8), "#e8a810");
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
return corkscrew_hazel_branch_8bit;
},
function(){
const bookbinder_awl_cradle_8bit = (() => {
  // 製本V字台　12fps・48コマ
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48;
    // V字の木台
    for (let x = 2; x <= 20; x++) {
      const y = 16 - Math.round(Math.abs(x - 11) * 0.72);
      for (let k = 0; k <= 3; k++) px(x, y + k, k === 0 ? "#ffe2a8" : k === 3 ? "#a86c34" : x < 11 ? "#e8b872" : "#cf9650");
    }
    rect(8, 18, 7, 1, "#cf9650"); rect(4, 19, 15, 2, "#e8b872"); rect(4, 20, 15, 1, "#a86c34");
    rect(2, 11, 1, 6, "#cf9650"); rect(20, 11, 1, 6, "#a86c34");
    // 折り紙の束
    for (let x = 3; x <= 19; x++) {
      const y = 15 - Math.round(Math.abs(x - 11) * 0.72);
      for (let k = 0; k <= 4; k++) px(x, y - k, k === 4 ? "#ffffff" : k === 2 ? "#bcc6e0" : k === 0 ? "#8c96b8" : "#f0f3fc");
    }
    line(11, 11, 11, 15, "#8c96b8");
    // 降りて上がる目打ち
    const d = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 28 ? 1 : t < 40 ? (40 - t) / 12 : 0;
    const y = 2 + Math.round(d * 4);
    art(9, y, [".ooo.", "oOooq", "oooqq", ".qqq.", "..M..", "..S..", "..s..", "..s.."], { o: "#c8682c", O: "#ffc080", q: "#8a3c18", M: "#ffc83c", S: "#4a5478", s: "#2c3254" });
    if (t >= 16 && t < 24) {
      px(8, 15, "#ffc83c"); px(14, 15, "#ffc83c"); px(9, 14, "#ffc83c"); px(13, 14, "#ffc83c");
      dot(6, 5, "#f0a018"); dot(16, 5, "#f0a018");
    }
    // 栞ひも
    line(16, 10, 17, 15, "#e0303c"); px(17, 16 + (Math.floor(f / 8) % 2), "#e0303c");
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
return bookbinder_awl_cradle_8bit;
},
function(){
const bumper_boat_pool_8bit = (() => {
  // バンパーボート　12fps・48コマ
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const bob = Math.round(Math.sin(f / 24 * Math.PI * 2));
    const turn = Math.round(Math.sin(f / 48 * Math.PI * 2) * 1.4);
    // プールの水面
    for (let x = 2; x <= 20; x++) {
      const e = Math.min(x - 2, 20 - x);
      for (let y = 17 - Math.min(2, e); y <= 19 + Math.min(1, e); y++) px(x, y, (x + y * 3 - Math.floor(f / 3) + 48) % 7 < 2 ? "#b4ecff" : "#3cb0ec");
    }
    // 黄色いゴム浮き輪
    const cy = 14 + bob;
    for (let y = cy - 3; y <= cy + 4; y++) for (let x = 2; x <= 20; x++) {
      const d = Math.pow((x - 11) / 9.3, 2) + Math.pow((y - cy - 0.3) / 3.9, 2);
      if (d > 1) continue;
      let c = y <= cy - 1 ? "#fff27c" : y >= cy + 2 ? "#e09408" : "#ffcc18";
      if ((x + turn + 24) % 6 === 0 && y > cy) c = "#c87400";
      px(x, y, c);
    }
    // 青いボート（座席・ハンドル・船尾モーター）
    const bx = 6 + turn;
    art(bx, cy - 6, [
      "rr.........",
      "rrr........",
      "hhhhhhhhhhh",
      "BwwBBBBBBBB",
      "bBBBBBBBBBb",
      ".ddddddddd."
    ], { r: "#e8404a", h: "#b4e0ff", B: "#2c7cf0", b: "#1c58c0", d: "#123c8c", w: "#ffffff" });
    art(bx + 6, cy - 8, [".ggg.", "g...g", "g.g.g", ".ggg."], { g: "#c9d2e6" });
    px(bx + 8, cy - 4, "#8a95b4");
    rect(bx - 1, cy - 4, 1, 2, "#8a95b4");
    // 船尾の旗
    line(bx, cy - 11, bx, cy - 6, "#c9d2e6");
    const w = Math.floor(f / 4) % 2;
    rect(bx + 1, cy - 11 + w, 3, 2, "#ee3444"); px(bx + 3, cy - 11 + w, "#ff8890");
    // 水しぶき
    const s = f % 12;
    const h = Math.round(Math.sin(s / 12 * Math.PI) * 3);
    dot(2, 14 - h, "#2ca0e8"); dot(3, 12 - h, "#6cc8f8");
    dot(20, 14 - h, "#2ca0e8"); dot(19, 12 - h, "#6cc8f8");
    if (s < 8) { dot(3, 9 - Math.floor(s / 4), "#2ca0e8"); }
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
return bumper_boat_pool_8bit;
}
]);
