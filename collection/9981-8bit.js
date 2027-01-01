window.pixelBatch("9981-8bit",[
function(){
const play_spinner_arrow_8bit = (() => {
  // ルーレット矢印盤　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    // 助走 → 3回転して減速 → ぴたっと停止
    const HOME = -Math.PI / 4;
    const a = f < 4 ? HOME - 0.3 * Math.sin(f / 4 * Math.PI / 2)
      : f < 36 ? HOME - 0.3 + (Math.PI * 6 + 0.3) * (1 - Math.pow(1 - (f - 4) / 32, 3))
      : HOME + ([0.8, 0.8, -0.8, -0.8][f - 36] || 0);
    const lit = f >= 39 && (f - 39) % 4 < 2;
    part(() => shape(2, 2, 20, 20, (x, y) => {
      const dx = x - 11, dy = y - 11, d = Math.hypot(dx, dy);
      if (d > 9.4) return "";
      if (d > 8.2) return dx + dy < 3 ? "#fffefd" : "#b4b8d8";
      if (!dx || !dy) return "#fffefd";
      const top = d > 6.6 && dy < 0;
      if (dx < 0) return dy < 0 ? (top ? "#ff6a62" : "#e8323c") : "#2ea84a";
      if (dy > 0) return "#ffc81c";
      return lit ? "#8fd0ff" : top ? "#5aa0ff" : "#2f6ce0";
    }));
    // 8方向の矢印（上向きと斜めの2枚を90度ずつ回して使う）
    const UP = [
      "......k......",
      ".....kkk.....",
      "....kkkkk....",
      "...kkkkkkk...",
      ".....kkk.....",
      ".....kkk.....",
      ".....kkk.....",
      ".....kkk.....",
      ".....kkk.....",
      ".....kkk.....",
      "....kkkkk....",
      "....k...k....",
      "............."
    ];
    const DIAG = [
      ".............",
      "......kkkkkk.",
      ".......kkkkk.",
      "........kkkk.",
      ".......kkkkk.",
      "......kkk..k.",
      ".....kkk.....",
      "....kkk......",
      "...kkk.......",
      ".kkkk........",
      "..kk.........",
      "..k..........",
      "............."
    ];
    const step = ((Math.round((a + Math.PI / 2) / (Math.PI / 4)) % 8) + 8) % 8;
    part(() => {
      (step % 2 ? DIAG : UP).forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "k") continue;
          let x = i, y = j;
          for (let t = Math.floor(step / 2); t > 0; t--) [x, y] = [12 - y, x];
          px(5 + x, 5 + y, "#251728");
        }
      });
    }, "");
    px(11, 11, "#fffefd");
    // 高速回転中の残像
    if (f >= 5 && f < 20) {
      for (const k of [1, 1.3]) px(11 + Math.cos(a - k) * 7, 11 + Math.sin(a - k) * 7, "#fffefd");
    }
    twinkle(f, 37, 19, 3);
    twinkle(f, 39, 3, 19);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return play_spinner_arrow_8bit;
},
function(){
const play_fukuwarai_fan_8bit = (() => {
  // お正月の羽子板　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // 条件に合う画素だけを色表で置き換える（光の帯）
  function tint(table, test) {
    for (let i = 0; i < S * S; i++) {
      if (table[main[i]] && test(i % S, Math.floor(i / S))) main[i] = table[main[i]];
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    part(() => art(2, 2, [
      ".WWWWWWWWW.",
      "WRRRRRRRRRw",
      "WRRRRGRRRRw",
      "WRRGGOGGRRw",
      "WRRGOPOGRRw",
      "WRRRGOGRRRw",
      "WRRGGRGGRRw",
      "WRRRRRRRRrw",
      ".WRRRRRGRw.",
      ".WRGRRGOGw.",
      ".WRRRRRGrw.",
      "..WRRRRrw..",
      "..WWWWWww..",
      "...WWWww...",
      "....WWw....",
      "....dGd....",
      "....Gdd....",
      "....dGd....",
      "...WWWww..."
    ], { W: "#f2c078", w: "#bc783c", R: "#d8262f", r: "#a8152a", G: "#ffd23a", O: "#fffefd", P: "#ff7a98", d: "#7a1830" }));
    // 板を走る光
    const p = f % 24 * 3 - 2;
    tint({ "#d8262f": "#ff706a", "#f2c078": "#fff0cc", "#a8152a": "#d8262f", "#bc783c": "#f2c078" },
      (x, y) => x + y >= p && x + y < p + 3);
    // 羽根（ぽんと2回はねる）
    const u = f % 24, y = 11 - Math.round(Math.sin(u / 24 * Math.PI) * 8);
    part(() => {
      art(14, y, u < 12 ? [
        "P..Y..B",
        "PP.Y.BB",
        "PPYYYBB",
        ".PPYBB.",
        "..PYB.."
      ] : [
        ".P.Y.B.",
        ".PPYBB.",
        "PPPYBBB",
        ".PPYBB.",
        "..PYB.."
      ], { P: "#ff4c90", Y: "#ffc820", B: "#1fa8e0" });
      art(14, y + 5, [
        "..GGG..",
        ".kkkkk.",
        ".khkkk.",
        "..kkk.."
      ], { G: "#ffd23a", k: "#3c3458", h: "#fffefd" });
    });
    if (u < 3) {
      px(15, 21, "#ffb820");
      px(19, 21, "#ffb820");
      px(21, 18, "#ffb820");
    }
    twinkle(f, 14, 18, 4);
    twinkle(f, 38, 19, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return play_fukuwarai_fan_8bit;
},
function(){
const play_game_token_star_8bit = (() => {
  // ゲームセンターメダル　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // 条件に合う画素だけを色表で置き換える（光の帯）
  function tint(table, test) {
    for (let i = 0; i < S * S; i++) {
      if (table[main[i]] && test(i % S, Math.floor(i / S))) main[i] = table[main[i]];
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const p = f / 16;
    const phi = f < 16 ? Math.PI * 2 * p * p * (3 - 2 * p) : 0.45 * Math.sin((f - 16) / 32 * Math.PI * 2);
    const w = Math.max(0.22, Math.abs(Math.cos(phi))), side = Math.round(-Math.sin(phi) * 2);
    // 厚み
    if (side) part(() => shape(2, 2, 20, 20, (x, y) =>
      Math.hypot((x - 11 - side) / w, y - 11) <= 9.3 ? (y % 2 ? "#9a5406" : "#d8900c") : ""));
    part(() => shape(2, 2, 20, 20, (x, y) => {
      const dx = (x - 11) / w, dy = y - 11, d = Math.hypot(dx, dy);
      if (d > 9.4) return "";
      if (d > 7.8) return dx + dy < -3 ? "#fff08a" : dx + dy > 4 ? "#c87a08" : "#ffc420";
      return dx + dy > 5 ? "#d88c0a" : "#f4ac12";
    }));
    for (let k = 0; k < 12; k++) {
      const q = k * Math.PI / 6;
      px(11 + Math.cos(q) * 6.7 * w, 11 + Math.sin(q) * 6.7, "#ffe878");
    }
    const STAR = [
      "....s....",
      "...sss...",
      "...sss...",
      "sssssssss",
      ".sssssss.",
      "..sssss..",
      "..sssss..",
      ".sss.sss.",
      ".s.....s."
    ];
    for (const [off, color] of [[1, "#8a4604"], [0, "#fff9c0"]]) {
      STAR.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "s") px(11 + (i - 4 + off) * w, 7 + j + off, color);
        }
      });
    }
    // 黄金の閃光
    if (f >= 20 && f < 36) {
      const q = (f - 20) * 2 + 6;
      tint({ "#f4ac12": "#ffe468", "#d88c0a": "#ffc420", "#ffc420": "#fffbd0", "#c87a08": "#ffd42e", "#fff08a": "#fffefd" },
        (x, y) => x + y >= q && x + y < q + 4);
    }
    twinkle(f, 24, 19, 4);
    twinkle(f, 31, 3, 18);
    twinkle(f, 39, 3, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return play_game_token_star_8bit;
},
function(){
const play_joystick_red_8bit = (() => {
  // 赤いジョイスティック　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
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
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const TILT = [
      0, 0, 0, 0, 0, 0, -1, -2, -3, -3, -3, -3, -3, -3, -3, -2, -1, 0,
      0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 3, 3, 3, 2, 1, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    ];
    const t = TILT[f], bx = 8 + t, by = Math.abs(t) > 1 ? 7 : 6;
    // 黒い台座
    part(() => art(2, 15, [
      "..ttttttttttttttt..",
      ".ttttttttttttttttt.",
      "ttttttttttttttttttt",
      "sssssssssssssssssss",
      "sRRRRRRRRRsssYsYsss",
      "ddddddddddddddddddd"
    ], { t: "#6a6294", s: "#453e66", d: "#322c4c", R: "#e0343c", Y: "#ffd42e" }));
    // レバーの軸と根元
    part(() => {
      line(8, 15, bx, by + 3, "#e4e8fa");
      line(9, 15, bx + 1, by + 3, "#969ec4");
    });
    part(() => rect(6, 15, 6, 2, "#2c2642"));
    part(() => art(bx - 3, by - 3, [
      "..rrr..",
      ".rWWrr.",
      "rWrrrrr",
      "rrrrrrd",
      "rrrrrdd",
      ".rrddd.",
      "..ddd.."
    ], { r: "#f0303a", W: "#ffd4d4", d: "#a80e2c" }));
    // 青いボタン（押すと沈んで光る）
    const press = [(f >= 10 && f < 16) || (f >= 38 && f < 42), (f >= 28 && f < 34) || (f >= 42 && f < 46)];
    [13, 17].forEach((x, i) => {
      const on = press[i];
      part(() => {
        rect(x, on ? 15 : 14, 3, on ? 1 : 2, on ? "#a0f4ff" : "#2c74f0");
        px(x, on ? 15 : 14, on ? "#fffefd" : "#8cc4ff");
      });
      if (on) {
        px(x + 1, 12, "#30c8f0");
        px(x - 1, 13, "#30c8f0");
        px(x + 3, 13, "#30c8f0");
      }
    });
    // 倒したときのカチッ
    if (Math.abs(t) === 3 && f % 12 < 11) {
      const x = t < 0 ? 4 : 14, d = t < 0 ? -1 : 1;
      px(x, 2, "#ffb820");
      px(x - d * 4, 1, "#ffb820");
      px(x - d * 4, 2, "#ffb820");
      px(x + d * 2, 4, "#ffb820");
    }
    twinkle(f, 14, 18, 7);
    twinkle(f, 39, 18, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return play_joystick_red_8bit;
},
function(){
const med_red_cross_badge_8bit = (() => {
  // 医療の赤十字バッジ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // 条件に合う画素だけを色表で置き換える（光の帯）
  function tint(table, test) {
    for (let i = 0; i < S * S; i++) {
      if (table[main[i]] && test(i % S, Math.floor(i / S))) main[i] = table[main[i]];
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const round = (x, y, x0, y0, x1, y1, r) => {
      const cx = Math.max(x0 + r, Math.min(x1 - r, x)), cy = Math.max(y0 + r, Math.min(y1 - r, y));
      return (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1;
    };
    // 厚みのある白い丸角プレート
    part(() => shape(2, 2, 20, 20, (x, y) => {
      if (!round(x, y, 2, 2, 20, 20, 4)) return "";
      if (!round(x, y, 2, 2, 20, 18, 4)) return "#9aa6cc";
      return round(x, y, 3, 3, 19, 17, 3) ? "#fffefd" : "#d4dcf2";
    }));
    // 脈打つ赤十字
    const g = (f >= 28 && f < 31) || (f >= 34 && f < 37) ? 1 : 0;
    const cross = (x, y) => {
      const ax = Math.abs(x - 11), ay = Math.abs(y - 10);
      return (ax <= 2 + g && ay <= 6 + g) || (ay <= 2 + g && ax <= 6 + g);
    };
    part(() => shape(3, 2, 19, 18, (x, y) => {
      if (!cross(x, y)) return "";
      if (!cross(x - 1, y) || !cross(x, y - 1)) return "#ff6c6c";
      return !cross(x + 1, y) || !cross(x, y + 1) ? "#ac1030" : "#e62636";
    }), "#760a24");
    // 斜めに滑る光帯
    const p = (f - 4) * 2 + 4;
    if (f >= 4 && f < 24) {
      tint({ "#fffefd": "#b8e0ff", "#d4dcf2": "#8cc8fc", "#e62636": "#ff8088", "#ff6c6c": "#ffc4c4", "#ac1030": "#f04c60" },
        (x, y) => x + y >= p && x + y < p + 4);
    }
    twinkle(f, 22, 18, 4, "#38b8f8");
    twinkle(f, 38, 5, 16, "#38b8f8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return med_red_cross_badge_8bit;
},
function(){
const med_ambulance_bag_8bit = (() => {
  // 往診のドクターバッグ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const y = 4 + [0, 0, -1, -1, -1, -1, -1, -1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][f % 24];
    part(() => art(7, y - 1, [
      ".hhhhhhh.",
      "hh.....hh",
      "h.......h",
      "h.......h"
    ], { h: "#a85c34" }));
    part(() => art(2, y + 3, [
      "...lllllyyyLLLLL...",
      "..llllllygyLLLLLL..",
      "GGGGGGGGGGGGGGGGGGg",
      "llLLLLLWWWWWLLLLLdd",
      "llLLLWWWRRRWWWLLLdd",
      "llLLLWWWRRRWWWLLLdd",
      "llLLLWRRRRRRRWLLLdd",
      "llLLLWRRRRRRRWLLLdd",
      "llLLLWRRRRRRRWLLLdd",
      "llLLLWWWRRRWWWLLLdd",
      "llLLLWWWRRRWWwLLLdd",
      "GGLLLLLWWwwwLLLLLgg",
      ".ddddddddddddddddd."
    ], {
      l: "#b86c3c", L: "#944c2a", d: "#6c301e", G: "#f0bc3c", g: "#b07c18", y: "#ffe884",
      W: "#fffefd", w: "#d4d8ee", R: "#e0243a"
    }));
    // 留め金と角金具のきらめき
    twinkle(f, 16, 12, y + 3, "#ffd42e");
    twinkle(f, 30, 18, 4);
    twinkle(f, 40, 4, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return med_ambulance_bag_8bit;
},
function(){
const med_throat_lozenge_8bit = (() => {
  // のど飴と包み紙　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const up = f % 24 < 12 ? 0 : 1;
    // ねじった水色の包み紙
    part(() => art(8, 3 - up, f % 16 < 8 ? [
      "aa.........aa",
      "aaa.bbbbb.aaa",
      ".cabbWbbbbac.",
      "..cbWbbbbbc..",
      ".aabbbbbWbaa.",
      "aac.bbbWb.caa",
      "cc.........cc"
    ] : [
      ".a.........a.",
      "aaa.bbbbb.aaa",
      "ccabbWbbbbacc",
      "..cbWbbbbbc..",
      "aaabbbbbWbaaa",
      ".ac.bbbWb.ca.",
      ".c.........c."
    ], { a: "#b0e4ff", b: "#4cb4fc", c: "#2478d0", W: "#fffefd" }), "#16305c");
    // ミントブルーののど飴
    const o = 10 + up;
    part(() => art(2, o, [
      "....mmmmm....",
      "..mmmmmmmmm..",
      ".mWWmmmmmmmm.",
      "mWWmmmmmmmmmm",
      "mWmmmmmmmmnmm",
      "mmmmmmmmmnnmm",
      "dmmmmmmnnnmmd",
      "ddmmmmmmmmmdd",
      ".ddddddddddd.",
      "...ddddddd..."
    ], { m: "#5cd8c8", n: "#c0fcec", d: "#208c9c", W: "#fffefd" }));
    [[7, 3], [10, 2], [5, 6], [9, 5]].forEach(([x, y], i) => {
      px(2 + x, o + y, "#208c9c");
      if ((f + i * 12) % 48 < 5) {
        for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) px(2 + x + dx, o + y + dy, "#fffefd");
      }
    });
    twinkle(f, 1, 4, 5, "#18b8d8");
    twinkle(f, 13, 18, 14, "#18b8d8");
    twinkle(f, 25, 6, 3, "#18b8d8");
    twinkle(f, 37, 18, 18, "#18b8d8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return med_throat_lozenge_8bit;
},
function(){
const med_ear_thermometer_8bit = (() => {
  // 耳式体温計　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const done = f >= 24 && f < 44;
    part(() => art(3, 2, [
      "bb................",
      "bBBb..............",
      ".bBBs.............",
      "..bsswwwwww.......",
      "...sswwwwwwww.....",
      "..wwwwwwwwwwwww...",
      "..wwkkkkkkkkwwww..",
      "..wwkcccccckwwww..",
      "..wwkcccccckwwwws.",
      "...wkcccccckwwwws.",
      "...wkkkkkkkkwwwws.",
      "...swwwwwwwwwwwws.",
      ".....sswwwwwwwwws.",
      ".........swwwwwws.",
      "..........wwwwwws.",
      "..........wwBBwws.",
      "..........wwBbwws.",
      "...........wwwwss.",
      "............ssss.."
    ], {
      b: "#1c54b8", B: "#38a0ff", s: "#a8b0d4", w: "#f4f6ff", k: "#322846",
      c: done ? "#d4ffe4" : "#84c8ac"
    }));
    // 液晶：測定中の目盛り → 完了チェック
    if (done) {
      for (const [x, y] of [[8, 10], [9, 11], [10, 10], [11, 9]]) px(x + 1, y, "#0c7444");
    } else {
      const n = f < 24 ? Math.floor(f / 6) + 1 : 0;
      for (let i = 0; i < n; i++) rect(8 + i * 2, 11 - (i > 1 ? 1 : 0), 1, i > 1 ? 2 : 1, "#1c5c48");
    }
    // 緑の完了ランプ
    const on = done && (f >= 28 || f % 2 === 0);
    part(() => rect(14, 6, 2, 2, on ? "#48f478" : "#248450"), "#12442c");
    px(14, 6, on ? "#fffefd" : "#5cb884");
    if (on && f % 8 < 5) {
      for (const [x, y] of [[14, 3], [15, 3], [18, 4], [19, 7], [20, 7]]) px(x, y, "#18c060");
    }
    twinkle(f, 32, 4, 17, "#30a8f0");
    twinkle(f, 8, 19, 4, "#30a8f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return med_ear_thermometer_8bit;
},
function(){
const med_bandaid_roll_8bit = (() => {
  // サージカルテープ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const ph = f / 24 * Math.PI * 2;
    // ロールの厚み
    part(() => shape(2, 2, 20, 18, (x, y) => {
      for (let k = 1; k <= 4; k++) {
        if (Math.hypot(x - 9 - k, y - 10 + k * 0.4) <= 6.7) return (x * 2 + y) % 4 ? "#c4cce8" : "#a0aad0";
      }
      return "";
    }));
    // 手前の面と紙の芯
    part(() => shape(2, 3, 16, 17, (x, y) => {
      const d = Math.hypot(x - 9, y - 10);
      if (d > 6.7) return "";
      if (d > 5.2) return x + y < 22 ? "#fffefd" : "#e4e8f8";
      if (d > 4.1) return (x + y) % 2 ? "#dce0f4" : "#fffefd";
      if (d > 2.3) return x + y < 18 ? "#ecb878" : "#b87c44";
      return "#483050";
    }));
    // はがれたテープ端（そよ風でゆれる）
    part(() => {
      for (let x = 9; x <= 20; x++) {
        const s = (x - 9) / 11;
        const top = 14 + Math.round(s * 3 - s * 1.4 * Math.sin(ph - s * 2.5));
        px(x, top, "#fffefd");
        if (x < 20) px(x, top + 1, x % 3 ? "#e4f0ff" : "#8cbcf4");
        px(x, top + 2, "#b4c4ec");
      }
    });
    // そよ風
    const k = f % 24, j = (f + 12) % 24;
    if (k < 18) rect(1 + Math.floor(k / 6), 3, 3, 1, "#40a4f0");
    if (k > 5) rect(1 + Math.floor((k - 6) / 6), 5, 2, 1, "#8cccfc");
    if (j < 18) rect(14 + Math.floor(j / 6), 21, 4, 1, "#40a4f0");
    twinkle(f, 8, 19, 3, "#30b0f0");
    twinkle(f, 32, 3, 20, "#30b0f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return med_bandaid_roll_8bit;
},
function(){
const med_stethoscope_pink_8bit = (() => {
  // ピンクの聴診器　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const u = f % 24, beat = u < 3 || (u >= 6 && u < 9);
    // 銀の耳管と耳あて
    part(() => {
      for (const [x, y] of [[3, 4], [3, 5], [3, 6], [3, 7], [4, 8], [5, 9]]) px(x, y, "#e0e4f8");
      for (const [x, y] of [[11, 4], [11, 5], [11, 6], [11, 7], [10, 8], [9, 9]]) px(x, y, "#aab2d4");
    });
    part(() => {
      rect(3, 2, 3, 2, "#5c5080");
      rect(9, 2, 3, 2, "#5c5080");
      px(3, 2, "#a89cd0");
      px(9, 2, "#a89cd0");
    });
    // ピンクのチューブ
    part(() => {
      for (const [x0, y0, x1, y1] of [[6, 11, 6, 16], [6, 16, 8, 18], [8, 18, 13, 18], [13, 18, 16, 16]]) {
        line(x0 + 1, y0 + 1, x1 + 1, y1 + 1, "#e0488c");
        line(x0 + 1, y0, x1 + 1, y1, "#ff82b8");
        line(x0, y0, x1, y1, "#ff82b8");
      }
      rect(6, 10, 3, 2, "#ff9cc8");
    }, "#6c1448");
    // どくんと脈打つチェストピース
    const r = beat ? 5.2 : 4.3;
    part(() => shape(10, 6, 21, 18, (x, y) => {
      const dx = x - 16, dy = y - 12, d = Math.hypot(dx, dy);
      if (d > r) return "";
      if (d > r - 1.5) return dx + dy < -2 ? "#fffefd" : dx + dy > 3 ? "#7e88b4" : "#c8d0ec";
      if (d > r - 2.5) return "#929cc4";
      return dx + dy < 0 ? "#ffb8d8" : "#f45c9c";
    }));
    px(15, 11, "#fffefd");
    if (beat) {
      for (const [x, y] of [[19, 5], [20, 4], [19, 19], [20, 20]]) px(x, y, "#f43c8c");
    }
    // 浮かぶハート
    if (u >= 10 && u < 22) {
      part(() => art(14, u < 16 ? 3 : 2, [
        ".H.R.",
        "RRRRR",
        ".RRR.",
        "..R.."
      ], { R: "#f43c64", H: "#ffb0c0" }), "#740c30");
    }
    twinkle(f, 22, 4, 16);
    twinkle(f, 38, 19, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return med_stethoscope_pink_8bit;
}
]);
