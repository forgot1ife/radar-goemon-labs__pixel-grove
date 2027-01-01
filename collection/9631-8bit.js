window.pixelBatch("9631-8bit",[
function(){
const street_fire_alarm_box_8bit = (() => {
  // 火災報知器ボタン　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const g = layer();
    for (let y = 5; y <= 20; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - 11.5, dy = y - 12.5, d = Math.hypot(dx, dy), s = dx + dy;
        if (d > 7.9) continue;
        let c;
        if (d > 6.4) c = s < -4 ? "#ff7674" : s > 4 ? "#98102e" : "#d81e36";
        else if (d > 4.8) c = s < -3 ? "#ff5258" : s > 4 ? "#c0162f" : "#ee2c3e";
        else if (d > 3.4) c = s < 1 ? "#ffffff" : "#c0bad6";
        else if (d > 1.8) c = s < 0 ? "#d8f2ff" : "#8cc4ea";
        else c = s < 0 ? "#ff5a62" : "#cc1c34";
        put(g, x, y, c);
      }
    }
    put(g, 11, 11, "#ffd0cc");
    // 左右の固定ねじ
    put(g, 6, 12, "#ffc8c4");
    put(g, 6, 13, "#98102e");
    put(g, 17, 12, "#ffc8c4");
    put(g, 17, 13, "#98102e");
    // 透明カバーを横切る反射
    const pos = 15 + (f % 24);
    for (let y = 9; y <= 16; y++) {
      for (let x = 8; x <= 15; x++) {
        const d = Math.hypot(x - 11.5, y - 12.5);
        if (d <= 3.4 && (x + y === pos || x + y === pos + 1)) put(g, x, y, "#ffffff");
      }
    }
    stamp(g);
    // ゆっくり点滅する表示灯
    const glow = 0.5 - 0.5 * Math.cos(f * Math.PI / 24);
    const level = glow < 0.2 ? 0 : glow < 0.5 ? 1 : glow < 0.82 ? 2 : 3;
    const top = layer();
    const red = ["#701428", "#ac1a2e", "#ff3544", "#ff6a62"][level];
    const hi = ["#94304a", "#dc4450", "#ff9c94", "#fff0d8"][level];
    [[11, 2, hi], [12, 2, red], [10, 3, hi], [11, 3, hi], [12, 3, red], [13, 3, red]].forEach(([x, y, c]) => put(top, x, y, c));
    ["#f4f5ff", "#d0d3e8", "#aaaec8", "#868aa8"].forEach((c, i) => put(top, 10 + i, 4, c));
    stamp(top);
    if (level >= 2) {
      [[7, 3], [16, 3]].forEach(([x, y]) => put(screen, x, y, "#ff5a3c"));
    }
    if (level === 3) {
      [[6, 3], [17, 3], [7, 1], [16, 1]].forEach(([x, y]) => put(screen, x, y, "#ff9f1c"));
      put(screen, 8, 2, "#ffc040");
      put(screen, 15, 2, "#ffc040");
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_fire_alarm_box_8bit;
},
function(){
const street_mailbox_blue_8bit = (() => {
  // 速達青いポスト　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { H: "#62a8ff", B: "#1f62e0", d: "#123c9c", S: "#e6ecff", s: "#9aa6cc", k: "#161238", W: "#ffffff", w: "#c4cce8", e: "#2456c0", r: "#ee3442", A: "#a9aec6", a: "#6e728e" };
  const SHINE = { "#62a8ff": "#d0e8ff", "#1f62e0": "#6fb0ff", "#123c9c": "#2e66d0" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }
  function sparkle(x, y, p) {
    if (p < 0 || p >= 12) return;
    put(screen, x, y, "#ffffff");
    if (p >= 2 && p < 10) {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => put(screen, x + dx, y + dy, "#ffe45c"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const post = layer();
    art(post, 10, 18, ["AAaa", "AAaa"]);
    art(post, 7, 20, ["AAAAAaaaaa"]);
    stamp(post);
    const g = layer();
    art(g, 4, 5, [
      "HBBBBBBBBBBBBBdd",
      "HSSSSSSBBSSSSSSd",
      "HkkkkkkBBkkkkkkd",
      "HssssssBBssssssd",
      "HBBBBBBBBBBBBBdd",
      "WWWWWeeWWeeWWWww",
      "WrrrWWeeWWeeWWww",
      "WWWWWWWeeWWeeWww",
      "WrrrWWeeWWeeWWww",
      "WWWWWeeWWeeWWWww",
      "HBBddddddddddBdd",
      "dddddddddddddddd"
    ]);
    art(g, 3, 2, ["..HHHHHHHHHHHHHH..", ".HHHBBBBBBBBBBBBd.", "dddddddddddddddddd"]);
    // 青いボディの艶
    const pos = f * 2 - 2;
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const d = (i % S) + Math.floor(i / S) - pos;
      if (d >= 0 && d < 3) g[i] = SHINE[g[i]] || g[i];
    }
    stamp(g);
    // 投函口のきらり
    sparkle(6, 6, (f + 44) % N);
    sparkle(17, 6, f - 24);
    sparkle(20, 3, f - 34);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_mailbox_blue_8bit;
},
function(){
const street_parking_pay_8bit = (() => {
  // 駐車場の精算機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { H: "#fff08a", Y: "#ffc818", d: "#c98600", k: "#2a2342", B: "#2a6fe0", L: "#6fb4ff", W: "#ffffff", w: "#d2d8ee", G: "#2fc96a", R: "#ee3442", s: "#8d91ac", A: "#a9aec6", a: "#6e728e", t: "#2b7ee8" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  // 精算券が飛び出す長さ
  const eject = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4, 4, 3, 3];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const sign = layer();
    art(sign, 7, 2, ["LLLLLLLLLL", "BBBWWWWBBB", "BBWBBBBWBB", "BWWWWWWWWB", "BBkBBBBkBB", "BBBBBBBBBB"]);
    stamp(sign);
    const g = layer();
    art(g, 5, 9, [
      "HHHHHHHHHHHHHd",
      "HYkkkkkkkkkkYd",
      "HYkBBBBBBBBkYd",
      "HYkBBBBBBBBkYd",
      "HYkkkkkkkkkkYd",
      "HYGGYRRYYsksYd",
      "HYYYYYYYYYYYYd",
      "HYkkkkkkkkYYYd",
      "HYYYYYYYYYYYYd",
      "HYYYYYYYYYYYYd",
      "dddddddddddddd"
    ]);
    art(g, 4, 20, ["AAAAAAAAaaaaaaaa"]);
    // 光る操作画面
    const glow = 0.5 - 0.5 * Math.cos(f * Math.PI / 12);
    const screenColor = glow < 0.33 ? "#1e62d0" : glow < 0.7 ? "#2b86f4" : "#43a8ff";
    for (let y = 11; y <= 12; y++) {
      for (let x = 8; x <= 15; x++) put(g, x, y, screenColor);
    }
    const scan = 8 + Math.floor((f % 24) / 3);
    put(g, scan, 11, "#ffffff");
    put(g, scan, 12, "#aee4ff");
    put(g, 9, 11, "#c8ecff");
    put(g, 10, 11, "#c8ecff");
    put(g, 12, 12, "#c8ecff");
    put(g, 13, 12, "#c8ecff");
    if (f % 16 < 8) put(g, 7, 14, "#8cf0b4");
    else put(g, 10, 14, "#ffa0a8");
    stamp(g);
    let len = 0;
    if (f < eject.length) len = eject[f];
    else if (f < 36) len = 3;
    else if (f < 42) len = 3 - Math.floor((f - 36) / 2);
    if (len > 0) {
      const ticket = layer();
      for (let j = 0; j < len; j++) {
        for (let x = 9; x <= 12; x++) put(ticket, x, 17 + j, x === 12 ? PAL.w : PAL.W);
      }
      if (len >= 3) for (let x = 10; x <= 11; x++) put(ticket, x, 18, PAL.t);
      stamp(ticket);
    }
    if (f >= 14 && f < 22) {
      put(screen, 3, 16, "#f2a30f");
      put(screen, 3, 18, "#f2a30f");
      put(screen, 2, 17, "#f2a30f");
      if (f >= 16 && f < 20) put(screen, 3, 17, "#ffe45c");
    }
    if (f >= 30 && f < 40) {
      put(screen, 20, 9, "#ffffff");
      if (f >= 32 && f < 38) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => put(screen, 20 + dx, 9 + dy, "#3aa8ff"));
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_parking_pay_8bit;
},
function(){
const street_bulletin_board_8bit = (() => {
  // 町内会の掲示板　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { H: "#7ee08a", G: "#2fa35c", g: "#196a46", F: "#a85a24", f: "#743814", L: "#d9863a", C: "#dca666", c: "#a9713e" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function box(g, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c);
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  // [x, y, 高さ, 紙色, 折り返し色, 印, 画びょう]
  const papers = [
    [5, 9, 6, "#ffe452", "#fffbc8", "#e08a10", "#ee3442"],
    [10, 8, 8, "#ffffff", "#c9d2f0", "#3a86e8", "#2a6fe0"],
    [15, 10, 6, "#ff9cba", "#ffe0ea", "#d83a70", "#ffd021"]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const legs = layer();
    art(legs, 5, 18, ["Ff", "Ff", "Ff"]);
    art(legs, 17, 18, ["Ff", "Ff", "Ff"]);
    stamp(legs);
    const g = layer();
    box(g, 4, 6, 16, 12, PAL.F);
    box(g, 4, 17, 16, 1, PAL.f);
    box(g, 5, 7, 14, 10, PAL.C);
    box(g, 5, 7, 14, 1, PAL.c);
    papers.forEach(([x, y, h, c, fold, mark, pin], n) => {
      const curl = Math.max(0, Math.round(Math.sin((f + n * 16) * Math.PI / 12) * 2));
      box(g, x, y, 4, h, c);
      box(g, x + 1, y + 2, 2, 2, mark);
      if (n === 1) box(g, x + 1, y + 5, 2, 1, mark);
      put(g, x + 1, y, pin);
      put(g, x + 2, y, pin);
      // そよ風でめくれる右下の角
      const bx = x + 3, by = y + h - 1;
      if (curl >= 1) {
        put(g, bx, by, PAL.c);
        put(g, bx - 1, by - 1, fold);
      }
      if (curl >= 2) {
        put(g, bx - 1, by, PAL.c);
        put(g, bx, by - 1, PAL.c);
        put(g, bx - 2, by - 1, fold);
        put(g, bx - 1, by - 2, fold);
      }
    });
    stamp(g);
    const roof = layer();
    art(roof, 3, 2, [
      ".......HHHH.......",
      "....HHHGGGGggg....",
      "..HHGGGGGGGGGGgg..",
      "HHGGGGGGGGGGGGGGgg",
      "gggggggggggggggggg"
    ]);
    stamp(roof);
    // 風に舞う若葉
    const lx = 8 + Math.floor(f / 6);
    const ly = 20 - Math.round(Math.abs(Math.sin(f * Math.PI / 12)));
    put(screen, lx, ly, "#2fa35c");
    put(screen, lx + 1, ly - (f % 12 < 6 ? 0 : 1), "#5ccc6c");

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_bulletin_board_8bit;
},
function(){
const street_flower_planter_8bit = (() => {
  // 街路の花壇プランター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { W: "#ffffff", w: "#b9c1de", P: "#e8ecfa", p: "#a2aacb", L: "#62c23e", l: "#2f8a36", h: "#a2e452" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows, pal = PAL) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, pal[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  const pansy = [".aaa.", "aadaa", "adcda", "aadaa", ".a.a."];
  const marigold = [".aaa.", "adada", "aacaa", "adada", ".aaa."];
  // [x, y, 形, 色, 位相]
  const flowers = [
    [3, 7, pansy, { a: "#f4333f", d: "#a4102c", c: "#ffd83a" }, 0],
    [15, 7, marigold, { a: "#ffd624", d: "#ff9a14", c: "#d65a10" }, 2.2],
    [9, 4, pansy, { a: "#ffffff", d: "#9a62d8", c: "#ffc820" }, 4.1],
    [6, 9, marigold, { a: "#ffa524", d: "#f26a10", c: "#a83a10" }, 3.2],
    [12, 9, pansy, { a: "#ff5a6e", d: "#c01840", c: "#fff08a" }, 1.1]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const leaves = layer();
    art(leaves, 3, 11, [
      "..hh...hh...hh....",
      ".hLLL.hLLh.hLLL.h.",
      "hLLlLLLLlLLLLlLLLl",
      "LLlLLlLLLLlLLLLlLl",
      "lllllllllllllllll."
    ]);
    const bend = flowers.map(([, , , , ph]) => Math.round(Math.sin(f * Math.PI / 24 + ph) * 1.1));
    flowers.forEach(([x, y], n) => {
      for (let j = y + 4; j < 15; j++) put(leaves, x + 2 + (j < y + 6 ? bend[n] : 0), j, PAL.l);
    });
    stamp(leaves);
    flowers.forEach(([x, y, shape, pal], n) => {
      const head = layer();
      art(head, x + bend[n], y, shape, pal);
      stamp(head);
    });
    // 花の下にのぞく葉
    for (let x = 4; x <= 19; x++) {
      const c = [PAL.L, PAL.h, PAL.L, PAL.l][(x + 1) % 4];
      put(screen, x, 14, c);
      if (x < 6 || x > 17 || x === 11) put(screen, x, 13, x % 2 ? PAL.h : PAL.L);
    }
    const box = layer();
    art(box, 3, 15, [
      "WWWWWWWWWWWWWWWWWW",
      "wwwwwwwwwwwwwwwwww",
      ".WPPPPPPPPPPPPPPp.",
      ".WPPwwwwwwwwwwPpp.",
      ".PPPPPPPPPPPPPPpp.",
      "..pp..........pp.."
    ]);
    stamp(box);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_flower_planter_8bit;
},
function(){
const street_guard_cone_bar_8bit = (() => {
  // 工事のトラバー　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }
  function cone(c, lamp) {
    const g = layer();
    for (let y = 3; y <= 17; y++) {
      const half = y < 4 ? 0 : y < 13 ? 1 : 2;
      const white = y === 11 || y === 12 || y === 15;
      if (y > 8 && y < 11) { put(g, c - 1, y, "#ff7a52"); put(g, c, y, "#ee3830"); put(g, c + 1, y, "#ac1a2a"); continue; }
      for (let dx = -half; dx <= half; dx++) {
        const side = dx < 0 ? 0 : dx === 0 ? 1 : 2;
        put(g, c + dx, y, white ? ["#ffffff", "#f4f6ff", "#bcc4e2"][side] : ["#ff7a52", "#ee3830", "#ac1a2a"][side]);
      }
    }
    for (let dx = -3; dx <= 3; dx++) {
      put(g, c + dx, 18, dx < 1 ? "#e43432" : "#b01c2c");
      put(g, c + dx, 19, "#86122a");
    }
    put(g, c, 2, lamp);
    stamp(g);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const blink = f % 12 < 6;
    cone(5, blink ? "#ffe45c" : "#a8701c");
    cone(17, blink ? "#a8701c" : "#ffe45c");
    // 黄黒のバー
    const bar = layer();
    const pos = 7 + f;
    for (let y = 6; y <= 9; y++) {
      for (let x = 3; x <= 19; x++) {
        const yellow = (x + y) % 6 < 3;
        let c = yellow ? (y === 9 ? "#d99400" : y === 6 ? "#ffe86a" : "#ffcc1c") : y === 6 ? "#5c5278" : "#342b4a";
        const d = x + y - pos;
        if (d >= 0 && d < 2) c = "#ffffff";
        else if (d === 2) c = yellow ? "#fff6b0" : "#a9a0c8";
        put(bar, x, y, c);
      }
    }
    for (let y = 6; y <= 9; y++) {
      put(bar, 3, y, "#c4c9e0");
      put(bar, 19, y, "#8d91ac");
    }
    stamp(bar);
    // 点灯ランプの光
    const x = blink ? 5 : 17;
    put(screen, x - 2, 2, "#ffa51c");
    put(screen, x + 2, 2, "#ffa51c");

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_guard_cone_bar_8bit;
},
function(){
const deco_paper_lantern_red_8bit = (() => {
  // 赤い丸提灯　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  // 胴の各段の半幅
  const half = [5, 6, 7, 8, 8, 8, 8, 8, 7, 6, 5];
  const paper = ["#fff6b8", "#ffc040", "#ff702c", "#e8302f", "#ac1630"];
  const rib = ["#ffdc74", "#ea9426", "#da501e", "#bc1c2c", "#860e28"];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const sway = Math.sin(f * Math.PI / 24) * 1.25;
    const shift = y => Math.max(-1, Math.min(1, Math.round(sway * (y - 1) / 16)));
    const pulse = 0.5 + 0.5 * Math.sin(f * Math.PI / 12);
    const g = layer();
    const dot = (x, y, c) => put(g, x + shift(y), y, c);
    half.forEach((w, j) => {
      const y = 6 + j;
      for (let x = 12 - w; x <= 11 + w; x++) {
        const d = Math.hypot(x - 11.5, (y - 11) * 1.2);
        let n = d < 1.8 + pulse * 1.1 ? 0 : d < 3.8 + pulse * 1.2 ? 1 : d < 5.8 + pulse * 0.9 ? 2 : 3;
        if (Math.abs(x - 11.5) > w - 1) n = 4;
        dot(x, y, (j % 3 === 2 ? rib : paper)[n]);
      }
    });
    dot(7, 8, "#ffb0a0");
    dot(6, 9, "#ffb0a0");
    stamp(g);
    const cap = layer();
    const trim = (x, y, c) => put(cap, x + shift(y), y, c);
    for (let x = 7; x <= 16; x++) {
      trim(x, 4, x < 11 ? "#8a70a4" : "#66507e");
      trim(x, 5, "#43314f");
    }
    for (let x = 8; x <= 15; x++) {
      trim(x, 17, x < 11 ? "#8a70a4" : "#66507e");
      trim(x, 18, "#43314f");
    }
    [[11, 2], [12, 2], [11, 3], [12, 3]].forEach(([x, y]) => trim(x, y, x === 11 ? "#ffe068" : "#d89a18"));
    [[11, 19], [12, 19], [11, 20], [12, 20]].forEach(([x, y]) => trim(x, y, y === 19 ? "#ffd438" : x === 11 ? "#ff5048" : "#c01c34"));
    stamp(cap);
    // 灯りに合わせて瞬く暖かい光
    if (pulse > 0.45) {
      [[4, 5], [19, 5], [4, 18], [19, 18]].forEach(([x, y]) => {
        put(screen, x, y, "#ff9a1c");
        if (pulse > 0.85) {
          put(screen, x - 1, y, "#ffc848");
          put(screen, x + 1, y, "#ffc848");
          put(screen, x, y - 1, "#ffc848");
          put(screen, x, y + 1, "#ffc848");
        }
      });
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_paper_lantern_red_8bit;
},
function(){
const deco_paper_crane_8bit = (() => {
  // 赤い折り鶴　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }
  // 折り面（多角形）を画素の中心で塗る。色は関数で折り目ごとに分ける
  function face(g, pts, color) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const cx = x + 0.5, cy = y + 0.5;
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > cy) !== (by > cy) && cx < ax + (bx - ax) * (cy - ay) / (by - ay)) inside = !inside;
        }
        if (inside) put(g, x, y, color(cx, cy));
      }
    }
  }
  function fold(pts, color) {
    const g = layer();
    face(g, pts, color);
    stamp(g);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const flap = Math.sin(f * Math.PI / 24);
    const lift = flap * 2;
    // 奥の翼
    fold([[10.5, 15], [17.6, 4 + lift * 0.8], [16.8, 15]], (x, y) => x + y * 0.55 > 23.6 ? "#860c2a" : "#b01834");
    // 斜め45度に伸びる首と尾。翼との間をあけて鶴の形を出す
    const neck = layer();
    for (let k = 0; k < 7; k++) {
      put(neck, 4 + k, 10 + k, "#ff6a5c");
      put(neck, 5 + k, 10 + k, "#d41e38");
    }
    [[3, 9], [4, 9], [5, 9], [3, 10], [2, 10], [2, 11]].forEach(([x, y]) => put(neck, x, y, "#ff6a5c"));
    put(neck, 2, 11, "#a40e2e");
    stamp(neck);
    const tail = layer();
    for (let k = 0; k < 8; k++) {
      put(tail, 19 - k, 9 + k, "#f04040");
      put(tail, 20 - k, 9 + k, "#b01630");
    }
    put(tail, 20, 8, "#ff6a5c");
    put(tail, 20, 7, "#ff6a5c");
    stamp(tail);
    // 手前の翼と胴は一枚の紙として続けて塗る
    const tip = 2.8 + lift;
    const mid = 11.8 - flap * 0.4;
    const front = layer();
    face(front, [[7.8, 15], [mid, tip], [16.2, 15]], x => x < mid - 0.8 ? "#ff6256" : x < mid + 0.6 ? "#f83a40" : "#d41e38");
    face(front, [[6.6, 15], [17.4, 15], [12, 21]], (x, y) => {
      const crease = 18.6 - Math.abs(x - 12) * 0.7;
      if (Math.abs(y - crease) < 0.55) return "#ff9a80";
      if (y < crease) return x < 12 ? "#f2464a" : "#c81a34";
      return x < 12 ? "#d02436" : "#960c2c";
    });
    stamp(front);
    // 和紙の金箔
    const gold = [[11, 11], [13, 14], [11, 8], [10, 14], [12, 19]];
    gold.forEach(([x, y], n) => {
      const c = screen[y * S + x];
      if (c && c !== K) put(screen, x, y, (Math.floor(f / 6) + n) % 4 === 0 ? "#fff6c0" : "#ffc848");
    });
    // 舞い上がるきらめき
    const p = f % 24;
    const [sx, sy] = f < 24 ? [4, 18] : [19, 18];
    if (p >= 6 && p < 18) {
      put(screen, sx, sy, "#f2a30f");
      if (p >= 9 && p < 15) {
        put(screen, sx - 1, sy, "#ffc848");
        put(screen, sx + 1, sy, "#ffc848");
        put(screen, sx, sy - 1, "#ffc848");
        put(screen, sx, sy + 1, "#ffc848");
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_paper_crane_8bit;
},
function(){
const deco_mini_flag_garland_8bit = (() => {
  // 三角フラッグ飾り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  const shape = ["HHHHH", "aaaad", ".aad.", ".aad.", "..a..", "..d.."];
  // [左端, 段, 本体色, 明色, 影色]
  const flags = [
    [3, 0, "#f23440", "#ff8a86", "#ac1430"],
    [9, 0, "#ffcf1c", "#fff29a", "#d08c00"],
    [15, 0, "#2f86f0", "#8cc8ff", "#1a4cb0"],
    [6, 1, "#2ebc58", "#94eca0", "#147a40"],
    [12, 1, "#ff6cae", "#ffbcdc", "#c4287a"]
  ];
  // [左端, 右端, 端の高さ]
  const swags = [[2, 20, 3], [4, 18, 12]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const t = f * Math.PI / 12;
    const droop = 1.4 + Math.sin(t) * 0.45;
    const rope = (x, n) => {
      const [a, b, y] = swags[n];
      const mid = (a + b) / 2, half = (b - a) / 2;
      return Math.round(y + droop * (1 - ((x - mid) / half) ** 2));
    };
    swags.forEach(([a, b], n) => {
      const string = layer();
      for (let x = a; x <= b; x++) put(string, x, rope(x, n), "#ffffff");
      stamp(string);
    });
    flags.forEach(([left, row, body, light, shade], n) => {
      const g = layer();
      const top = rope(left + 2, row) + 1;
      const wind = Math.sin(t - n * 1.15) * 1.3;
      shape.forEach((line, j) => {
        const dx = Math.round(wind * j / 5);
        for (let i = 0; i < line.length; i++) {
          put(g, left + i + dx, top + j, { H: light, a: body, d: shade }[line[i]]);
        }
      });
      stamp(g);
    });
    // 旗の上を渡る白い紐と両端の結び玉
    swags.forEach(([a, b, y], n) => {
      for (let x = a; x <= b; x++) put(screen, x, rope(x, n), x % 4 === 0 ? "#b9c1de" : "#ffffff");
      put(screen, a, y, "#ffc41c");
      put(screen, b, y, "#ffc41c");
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_mini_flag_garland_8bit;
},
function(){
const deco_glass_terarium_8bit = (() => {
  // 丸ガラスの苔玉鉢　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { L: "#58c23a", l: "#2c8636", h: "#a6e650", W: "#ffffff", w: "#bfc6e0" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }
  function soften(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = "#1c5a3a";
    }
  }
  function sparkle(x, y, p) {
    if (p < 0 || p >= 12) return;
    put(screen, x, y, "#ffffff");
    if (p >= 3 && p < 9) {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => put(screen, x + dx, y + dy, "#72d0ff"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 1.1);
    const bowl = layer();
    for (let y = 5; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - 11.5, y - 12);
        if (d > 8.7) continue;
        put(bowl, x, y, d > 7.4 ? (x + y < 23 ? "#c4ecff" : "#8ccaf0") : "#ecf9ff");
      }
    }
    for (let x = 7; x <= 16; x++) {
      put(bowl, x, 3, x < 12 ? "#e4f7ff" : "#a8dcf8");
      put(bowl, x, 4, x === 7 || x === 16 ? "#8ccaf0" : "#5ea8d8");
    }
    stamp(bowl);
    // 苔の丘と白い小石
    art(screen, 5, 14, [
      "..hh..........",
      ".hLLLh...hh...",
      "hLLhLLLhhLLh.h",
      "LhLLLhLLLhLLLL",
      "lLlLLLlLlLLlLl"
    ]);
    art(screen, 6, 19, ["WwlWWwllWWwl"]);
    art(screen, 8, 18, ["Ww"]);
    art(screen, 14, 18, ["WW"]);
    // ミニ観葉植物
    for (let y = 9; y <= 15; y++) {
      put(screen, 11, y, "#46a83c");
      put(screen, 12, y, "#2c8636");
    }
    const leaf = (x, y, rows) => {
      const g = layer();
      art(g, x, y, rows);
      soften(g);
    };
    leaf(8 + sway, 7, ["hh.", "hLL", ".Ll"]);
    leaf(13 + sway, 6, [".hh", "hLL", "Ll."]);
    leaf(7, 11, ["hhL.", ".LLl"]);
    leaf(13, 11, [".hhL", "lLL."]);
    put(screen, 11 + sway, 9, "#a6e650");
    put(screen, 12 + sway, 9, "#58c23a");
    // ガラスの映り込み
    [[7, 7], [6, 8], [5, 10], [5, 11], [5, 12]].forEach(([x, y]) => put(screen, x, y, "#ffffff"));
    [[18, 13], [17, 15]].forEach(([x, y]) => put(screen, x, y, "#ffffff"));
    const g = (f % 24);
    if (g < 10) {
      put(screen, 18, 8 + Math.floor(g / 2), "#ffffff");
      put(screen, 18, 9 + Math.floor(g / 2), "#d0f0ff");
    }
    // 苔や葉に光る露
    sparkle(8, 8, f - 2);
    sparkle(15, 16, f - 16);
    sparkle(16, 7, f - 28);
    sparkle(8, 16, f - 36);
    // 鉢の外のきらめき
    sparkle(3, 4, (f + 40) % N);
    sparkle(20, 4, f - 20);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_glass_terarium_8bit;
}
]);
