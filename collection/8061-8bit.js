window.pixelBatch("8061-8bit",[
function(){
const ophthalmic_trial_lens_case_8bit = (() => {
  // 検眼レンズ箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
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
  // 開いた蓋
  part(() => {
    rect(3, 3, 17, 7, "#a84428");
    rect(3, 3, 17, 1, "#d87848");
    rect(4, 4, 15, 5, "#3c2458");
  });
  // 本体
  part(() => {
    rect(2, 11, 19, 9, "#a84428");
    rect(2, 11, 19, 1, "#d87848");
    rect(3, 12, 17, 7, "#4c3068");
    rect(2, 19, 19, 1, "#6c2418");
    rect(10, 19, 3, 1, "#f0c450");
  });
  const rims = ["#e8eef8", "#e83c48", "#2c8cf0", "#e8eef8"];
  const lens = (x, y, rim, lit) => {
    art(x, y, [".rr.", "rggr", "rggr", ".rr."], { r: rim, g: lit ? "#ffffff" : "#8cc4e4" });
    px(x + 1, y + 1, lit ? "#ffffff" : "#d8f4ff");
  };
  const step = Math.floor(f / 6) % 8;
  for (let i = 0; i < 3; i++) lens(5 + i * 5, 5, rims[i + 1], step === i * 2 || step === i * 2 + 1);
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 4; i++) lens(3 + i * 4 + Math.floor(i / 2), 12 + r * 3 + r, rims[(i + r * 2) % 4], step === i + r);
  }
  const gx = 3 + Math.floor(f / 6) * 2;
  if (gx < 19) { dot(gx, 13, "#ffffff"); dot(gx - 1, 14, "#ffffff"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return ophthalmic_trial_lens_case_8bit;
},
function(){
const food_mille_crepe_slice_8bit = (() => {
  // ミルクレープ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  const k = f % 24;
  const jig = k >= 12 && k < 16 ? 1 : k >= 16 && k < 18 ? -1 : 0;
  part(() => {
    for (let x = 2; x <= 20; x++) {
      const base = x <= 14 ? 10 + Math.round((x - 2) * 2 / 12) : 12 - Math.round((x - 14) * 3 / 6);
      const back = x <= 13 ? 10 - Math.round((x - 2) * 6 / 11) : 4 + Math.round((x - 13) * 5 / 7);
      const top = base + jig;
      for (let y = back + jig; y < top; y++) {
        let c = "#f4a838";
        if (y === back + jig) c = "#ffd070";
        if ((x * 3 + y * 5) % 11 === 0) c = "#c86c20";
        px(x, y, c);
      }
      const bottom = base + 8;
      for (let y = top; y <= bottom; y++) {
        const layer = (y - top) % 2;
        let c = layer ? "#fffdf4" : "#e09438";
        if (x > 14) c = layer ? "#e8d8c0" : "#b06c28";
        if (y === top) c = "#a85818";
        px(x, y, c);
      }
    }
  });
  const g = f % 48;
  if (g < 18) {
    const x = 5 + Math.floor(g / 2);
    dot(x, 9 - Math.floor(g / 4) + jig, "#fffdf0");
    dot(x + 1, 9 - Math.floor(g / 4) + jig, "#fffdf0");
  }
  if (k < 8) { dot(19, 3, "#ffb01c"); dot(19, 2, "#ffb01c"); dot(19, 4, "#ffb01c"); dot(18, 3, "#ffb01c"); dot(20, 3, "#ffb01c"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return food_mille_crepe_slice_8bit;
},
function(){
const web_kanban_card_drag_8bit = (() => {
  // 付箋カードのドラッグ操作　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // a→b の区間を 0→1 へなめらかに進める
  function ramp(t, a, b) {
    const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  }

  function scene(f) {
  const go = ramp(f, 6, 20) - ramp(f, 30, 44);
  const up = Math.sin(go * Math.PI);
  part(() => {
    rect(2, 4, 19, 16, "#f4f6fc");
    for (let i = 0; i < 3; i++) {
      rect(3 + i * 6, 5, 5, 14, "#c8cede");
      rect(4 + i * 6, 6, 3, 1, ["#f0607c", "#f4ac24", "#34b466"][i]);
    }
  });
  const card = (x, y, c) => { rect(x, y, 5, 3, "#ffffff"); rect(x, y, 1, 3, c); rect(x + 2, y + 1, 2, 1, "#8c94ac"); };
  card(3, 8, "#f0607c"); card(3, 12, "#f4ac24"); card(9, 16, "#34b466"); card(15, 16, "#8c64e0");
  // 移動先の点線枠
  const tx = go < 0.5 ? 15 : 9;
  if (f % 8 < 5) for (let x = tx; x < tx + 5; x += 2) { px(x, 9, "#1c84e0"); px(x, 13, "#1c84e0"); }
  const x = 8 + Math.round(go * 8), y = 9 - Math.round(up * 3);
  part(() => {
    for (let i = 0; i < 6; i++) {
      const tilt = i < 2 ? 1 : i < 4 ? 0 : -1;
      for (let j = 0; j < 5; j++) px(x + i - 1, y + j + tilt, j === 0 ? "#b4f4ff" : "#38c4f4");
      if (i > 0 && i < 5) px(x + i - 1, y + 2 + tilt, "#0c5c9c");
    }
  }, "#0c3464");
  // つかんでいる指先カーソル
  part(() => {
    art(x + 2, y + 3, ["W..", "WW.", "WWW", "WW.", "..W"], { W: "#ffffff" });
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return web_kanban_card_drag_8bit;
},
function(){
const animal_ringtail_cacomistle_8bit = (() => {
  // カコミスル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const sway = wave(f, 48);
  // 縞の長い尾
  part(() => {
    const pts = [[10, 18], [12, 18], [14, 18], [15.8, 16.8], [16.8, 15], [17, 13], [17, 11], [16.5, 9], [16, 7], [15.8, 5.2], [15.8, 4]];
    pts.forEach(([x, y], i) => {
      const s = Math.round(sway * Math.max(0, i - 3) * 0.2);
      const r = i > 8 ? 1.4 : 2;
      oval(x + s, y, r, r, i % 2 ? "#70505c" : "#fff0d8");
    });
  });
  // 体と足
  part(() => {
    oval(8, 16, 4, 3.6, "#b8845c");
    oval(8, 17, 2, 2.4, "#f8e4c4");
    rect(5, 19, 2, 2, "#8a5c40"); rect(10, 19, 2, 2, "#8a5c40");
  });
  // 首かしげの頭
  const tilt = f % 48 >= 16 && f % 48 < 34 ? 1 : 0;
  const rows = [
    ".ee.....ee.",
    "ePPe...ePPe",
    "ePPBBBBBPPe",
    ".BBBBBBBBB.",
    "BWWWBBBWWWB",
    "BWKGWBWKGWB",
    "BWKKWBWKKWB",
    ".WWWWNWWWW.",
    "..WWWWWWW.."
  ];
  part(() => {
    const pal = { e: "#8a5c40", P: "#ffb0a8", B: "#c89468", W: "#fff6e8", K: "#1c1020", G: "#ffffff", N: "#e8607c" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = tilt && i > 5 ? 1 : 0;
        px(2 + i, 4 + j + dy, pal[row[i]]);
        if (dy && j === 3 && pal[row[i]]) px(2 + i, 4 + j, pal[row[i]]);
      }
    });
    if (f >= 40 && f < 43) { px(4, 9, "#fff6e8"); px(5, 9, "#fff6e8"); px(9, 9, "#fff6e8"); px(10, 9, "#fff6e8"); }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return animal_ringtail_cacomistle_8bit;
},
function(){
const dutch_sjoelen_board_8bit = (() => {
  // スヨレン盤　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  part(() => {
    rect(3, 2, 17, 19, "#f8d490");
    rect(3, 2, 1, 19, "#9c5420"); rect(19, 2, 1, 19, "#9c5420");
    rect(4, 2, 15, 3, "#d89444");
    for (let y = 11; y < 20; y++) { px(8, y, "#e8b468"); px(14, y, "#e8b468"); }
    rect(3, 20, 17, 1, "#9c5420");
  });
  // 四つのアーチ門
  part(() => {
    rect(3, 5, 17, 5, "#b86828");
    rect(3, 5, 17, 1, "#ffd488");
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 4;
      px(x + 1, 6, "#1c0c14");
      rect(x, 7, 3, 3, "#1c0c14");
      px(x - 1, 9, "#ffd488");
    }
  });
  const disc = (x, y) => part(() => {
    rect(x, y, 3, 3, "#d0482c");
    rect(x, y, 3, 1, "#ff8c60"); px(x + 1, y + 1, "#ffd0a0");
  }, "#4c1008");
  disc(5, 16);
  disc(15, 17);
  // 二投で中央の二つの門へ
  const throwNo = f < 24 ? 0 : 1, t = f % 24;
  const gx = throwNo ? 12 : 8;
  if (throwNo) disc(8, 7);
  const k = Math.min(1, t / 17), e = 1 - (1 - k) * (1 - k);
  const x = Math.round(10 + (gx - 10) * e), y = Math.round(16 - 9 * e);
  disc(x, y);
  if (t > 1 && t < 12) { dot(x + 1, y + 4, "#fff0c4"); if (t < 8) dot(x + 1, y + 5, "#fff0c4"); }
  if (t >= 17 && t < 22) { dot(gx - 1, 11, "#fffbe0"); dot(gx + 3, 11, "#fffbe0"); dot(gx + 1, 12, "#fffbe0"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dutch_sjoelen_board_8bit;
},
function(){
const electric_sausage_roller_8bit = (() => {
  // ソーセージ焼き機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  part(() => {
    rect(2, 3, 19, 15, "#d8302c");
    rect(2, 3, 19, 1, "#ff7868");
    rect(3, 4, 17, 12, "#3c2430");
  });
  const spin = Math.floor(f / 3);
  for (let i = 0; i < 4; i++) {
    const x = 3 + i * 5;
    rect(x, 4, 2, 12, "#c4d0e4");
    for (let y = 4; y < 16; y++) {
      const band = (y + spin) % 4;
      px(x, y, band === 0 ? "#ffffff" : band === 2 ? "#8c9ab4" : "#d4dff0");
      px(x + 1, y, band === 0 ? "#d4dff0" : band === 2 ? "#586480" : "#8c9ab4");
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = 5 + i * 5;
    rect(x, 6, 3, 9, "#c8482c");
    px(x + 1, 5, "#c8482c"); px(x + 1, 15, "#8c2814");
    const roll = (spin + i) % 2;
    for (let y = 6; y < 15; y++) {
      px(x + roll, y, "#ff9c5c");
      px(x + 2, y, "#8c2814");
    }
    px(x + roll, 7, "#ffe0b8");
    for (let y = 9; y < 15; y += 3) px(x + 1 + roll, y, "#4c140c");
  }
  // 前面の操作部
  part(() => {
    rect(2, 17, 19, 3, "#c4242c");
    rect(2, 17, 19, 1, "#f86458");
    rect(3, 20, 3, 1, "#4c4458"); rect(17, 20, 3, 1, "#4c4458");
    rect(5, 18, 2, 2, "#f4f0f8"); rect(9, 18, 2, 2, "#f4f0f8");
    px(16, 18, f % 16 < 10 ? "#ffe040" : "#a86010");
  });
  for (let i = 0; i < 3; i++) {
    const k = (f + i * 8) % 24;
    if (k < 12) dot(6 + i * 5 + (k > 5 ? 1 : 0), 3 - Math.floor(k / 6), "#a89cc0");
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return electric_sausage_roller_8bit;
},
function(){
const brass_wing_page_anchor_8bit = (() => {
  // 翼型の真鍮ページ留め　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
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
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }

  function scene(f) {
  // 開いた本
  part(() => {
    rect(2, 12, 19, 8, "#2c5c9c");
  });
  part(() => {
    for (let x = 3; x <= 19; x++) {
      const e = Math.abs(x - 11);
      const top = e === 0 ? 13 : e < 3 ? 11 : e < 7 ? 10 : 11;
      for (let y = top; y <= 18; y++) px(x, y, y === 18 ? "#c4b498" : e < 2 ? "#d8c8ac" : "#fffaec");
      if (e > 2 && e < 8) { px(x, 14, "#a89cb0"); px(x, 16, "#a89cb0"); }
    }
    line(11, 13, 11, 18, "#8a7460");
  });
  // U字の脚
  part(() => {
    line(10, 8, 10, 17, "#e0a020");
    line(12, 8, 12, 17, "#a86c14");
    px(11, 17, "#e0a020");
  });
  // 左右の翼
  const lift = f % 48 >= 24 && f % 48 < 36 ? 1 : 0;
  const rows = [
    "GG.......",
    "GLLGG....",
    "GLLLLGG..",
    ".GGLLLLGG",
    "..DGGLLLG",
    "....DDGGG",
    "......DDD"
  ];
  const pal = { G: "#f4b428", L: "#ffdc60", D: "#b87414" };
  const shine = f % 24 - 2;
  for (const side of [0, 1]) {
    part(() => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (!pal[row[i]]) continue;
          const x = side ? 20 - i : 2 + i;
          const y = 2 + j + (i < 4 ? 0 : lift ? 0 : 1);
          const d = x + y - 4 - shine * 1.2;
          px(x, y, d >= 0 && d < 2 ? "#fffbe0" : pal[row[i]]);
        }
      });
    }, "#4a2808");
  }
  part(() => {
    oval(11, 8, 1.4, 1.8, "#f4b428");
    px(10, 7, "#fffbe0"); px(11, 8, "#e8486c");
  }, "#4a2808");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return brass_wing_page_anchor_8bit;
},
function(){
const wicker_tilt_laundry_cabinet_8bit = (() => {
  // 籐扉の洗濯収納棚　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // a→b の区間を 0→1 へなめらかに進める
  function ramp(t, a, b) {
    const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  }

  function scene(f) {
  const o = Math.round((ramp(f, 6, 18) - ramp(f, 30, 42)) * 5);
  part(() => {
    rect(4, 3, 15, 17, "#f4f0ec");
    rect(16, 5, 3, 15, "#d0c8d4");
    rect(3, 2, 17, 3, "#ffffff");
    rect(3, 4, 17, 1, "#c4b8c8");
    rect(4, 20, 2, 1, "#b0a4b8"); rect(17, 20, 2, 1, "#b0a4b8");
    rect(6, 6, 11, 13, "#4c3044");
  });
  // 中の布袋
  if (o > 0) {
    rect(7, 7, 9, 11, "#fffdf8");
    rect(9, 7, 1, 11, "#c8c4dc"); rect(13, 8, 1, 10, "#c8c4dc");
    rect(7, 7, 9, 1, "#6c9cd0");
  }
  part(() => {
    const top = 6 + o;
    for (let y = top; y <= 18; y++) {
      const grow = o >= 3 && y < top + 4 ? 1 : 0;
      for (let x = 6 - grow; x <= 16 + grow; x++) {
        const weave = (Math.floor(x / 2) + Math.floor((y - top) / 2)) % 2;
        let c = weave ? "#d8a058" : "#f0c480";
        if ((x + y) % 4 === 0) c = "#a86c34";
        if (y === top || y === 18 || x === 6 - grow || x === 16 + grow) c = "#b87c40";
        px(x, y, c);
      }
    }
    rect(10, top + 1, 3, 1, "#7a4c24");
  }, "#4a2814");
  if (f % 48 < 8) { dot(5, 7 + Math.floor(f / 2), "#58b8f0"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return wicker_tilt_laundry_cabinet_8bit;
},
function(){
const portable_satellite_phone_8bit = (() => {
  // 頑丈な衛星電話　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  // 太いアンテナ
  part(() => {
    rect(12, 4, 3, 8, "#3c384c");
    rect(12, 4, 1, 8, "#847c9c");
    rect(12, 3, 3, 1, "#585068");
    rect(11, 9, 5, 2, "#585068");
  });
  // 耐衝撃ボディ
  part(() => {
    rect(6, 11, 11, 10, "#585c70");
    rect(7, 10, 9, 1, "#585c70");
    rect(6, 11, 1, 10, "#f4bc20"); rect(16, 11, 1, 10, "#d89810");
    rect(6, 20, 11, 1, "#f4bc20");
    rect(6, 11, 2, 1, "#ffe068"); rect(15, 11, 2, 1, "#f4bc20");
    rect(8, 11, 7, 1, "#9498ac");
  });
  part(() => {
    rect(8, 13, 7, 3, "#3cd870");
    rect(8, 13, 7, 1, "#98f4b0");
    const n = Math.floor(f / 6) % 4;
    for (let i = 0; i <= n; i++) rect(9 + i, 15 - Math.min(i, 2), 1, 1 + Math.min(i, 2), "#0c5c30");
    px(13, 14, "#0c5c30");
  });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) px(9 + c * 2, 17 + r * 2, "#f4f0ff");
  px(14, 18, f % 16 < 8 ? "#ff4848" : "#8c2020");
  // 三連の電波弧
  for (let w = 0; w < 3; w++) {
    if (w > (Math.floor(f / 4) + 2) % 4) continue;
    const r = 3.5 + w * 2.6;
    const col = ["#1468d8", "#1c94f0", "#38bcf8"][w];
    const half = Math.min(0.75, 3.6 / r);
    for (let a = -half; a <= half + 0.01; a += 1 / r) {
      dot(13 + Math.cos(a) * r, 5 + Math.sin(a) * r, col);
      dot(13 - Math.cos(a) * r, 5 + Math.sin(a) * r, col);
    }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return portable_satellite_phone_8bit;
},
function(){
const stone_labyrinth_plaza_8bit = (() => {
  // 同心円の迷路床　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const back = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = back;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  const c = 11.5, cy = 11;
  part(() => {
    oval(c, cy + 1, 9, 8, "#6c6478");
    oval(c, cy, 9, 8, "#f4f0e8");
  });
  for (let y = 2; y <= 20; y++) for (let x = 2; x <= 21; x++) {
    const dx = x - c, dy = (y - cy) * 1.16;
    const d = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    if (d > 9) continue;
    const band = Math.floor((d + 0.3) / 1.45);
    if (band % 2 === 1) {
      const gap = [-Math.PI / 2, Math.PI / 2, -Math.PI / 2, Math.PI / 2][(band - 1) / 2];
      const diff = Math.abs(Math.atan2(Math.sin(th - gap), Math.cos(th - gap)));
      if (diff * d > 1.1) px(x, y, "#5c5870");
      else px(x, y, "#e0d8cc");
    } else if (band > 0 && Math.abs(dy) < 0.7 && ((band % 4 === 2 && dx < 0) || (band % 4 === 0 && dx > 0))) {
      px(x, y, "#5c5870");
    }
  }
  rect(11, 10, 2, 2, "#e86c3c");
  // 中央へ進む金の光点
  const path = [[8.1, 1.57], [8.1, 4.71], [5.2, 4.71], [5.2, 1.57], [2.3, 1.57], [2.3, 4.71], [0, 4.71]];
  for (let trail = 2; trail >= 0; trail--) {
    const s = ((f - trail * 2 + 48) % 48) / 48 * (path.length - 1);
    const i = Math.floor(s), u = s - i;
    const r = path[i][0] + (path[i + 1][0] - path[i][0]) * u;
    const t = path[i][1] + (path[i + 1][1] - path[i][1]) * u;
    const x = c + Math.cos(t) * r, y = cy + Math.sin(t) * r / 1.16;
    if (trail) dot(x, y, trail === 1 ? "#ff9c10" : "#f4b838");
    else part(() => { rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, "#ffc818"); px(x - 0.5, y - 0.5, "#fffbd0"); }, "#8a4408");
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return stone_labyrinth_plaza_8bit;
}
]);
