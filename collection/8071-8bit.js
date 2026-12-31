window.pixelBatch("8071-8bit",[
function(){
const brachistochrone_ramp_race_8bit = (() => {
  // 最速降下線の実験　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // a→b の区間を 0→1 へなめらかに進める
  function ramp(t, a, b) {
    const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  }

  function scene(f) {
  const Q = 4.46, norm = Q - Math.sin(Q);
  const curve = (s) => {
    const q = Q * s;
    return [3 + 16 * (q - Math.sin(q)) / norm, 12 + 3.5 * (1 - Math.cos(q))];
  };
  // 直坂
  part(() => {
    line(2, 5, 20, 11, "#f0b460");
    line(2, 6, 20, 12, "#a86428");
    rect(2, 7, 2, 3, "#8a4c1c");
  });
  // 曲坂
  part(() => {
    let prev = curve(0);
    for (let i = 1; i <= 32; i++) {
      const p = curve(i / 32);
      line(prev[0], prev[1], p[0], p[1], "#f0b460");
      line(prev[0], prev[1] + 1, p[0], p[1] + 1, "#a86428");
      prev = p;
    }
    rect(18, 18, 2, 3, "#8a4c1c");
    rect(8, 20, 2, 1, "#8a4c1c");
  });
  const ret = ramp(f, 39, 47);
  const red = Math.min(1, f / 22) * (1 - ret);
  const blue = Math.pow(Math.min(1, f / 33), 2) * (1 - ret);
  const ball = (x, y, c, hi, edge) => part(() => {
    const X = Math.round(x), Y = Math.round(y);
    rect(X - 1, Y - 1, 3, 3, c);
    px(X - 1, Y - 1, hi);
  }, edge);
  ball(3 + 16 * blue, 3 + 6 * blue, "#2474f0", "#b4dcff", "#0c2460");
  const p = curve(red);
  ball(p[0], p[1] - 2, "#f02c34", "#ffc0b4", "#60081c");
  if (f >= 22 && f < 36) {
    const fy = f % 6 < 3 ? 0 : 1;
    dot(20, 13 - fy, "#ffac10"); dot(19, 14 - fy, "#ffac10"); dot(17, 12 - fy, "#ffac10");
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
return brachistochrone_ramp_race_8bit;
},
function(){
const pillow_lava_seafloor_8bit = (() => {
  // 枕状溶岩の海底　12fps・48コマ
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const hot = wave(f, 24);
  // 海底の地層ブロック
  part(() => {
    rect(2, 16, 19, 5, "#1c4c94");
    rect(2, 16, 19, 1, "#3c84cc");
    rect(2, 19, 19, 2, "#12326c");
    for (let x = 4; x < 20; x += 5) px(x, 18, "#3c84cc");
  }, "#08142c");
  const pillow = (x, y, rx, ry) => part(() => {
    oval(x, y, rx, ry, "#4a4460");
    oval(x - 0.6, y - 0.6, rx - 1.1, ry - 1.1, "#7c7494");
    px(x - rx + 1.6, y - ry + 1.2, "#dcd8ec");
    px(x - rx + 2.6, y - ry + 1.2, "#b4aec8");
  }, "#140c1c");
  pillow(7, 9.5, 4, 3);
  pillow(15, 9, 4.4, 3.2);
  pillow(5.5, 15, 3.5, 3);
  pillow(17.5, 15, 3, 3);
  pillow(11.5, 14, 4.6, 3.6);
  // 隙間の熱光
  const a = hot > 0 ? "#ffc458" : "#ff8c30", b = hot > 0 ? "#f06820" : "#b83c20";
  [[10, 10], [11, 10], [7, 12], [8, 13]].forEach(([x, y], i) => px(x, y, i % 2 ? b : a));
  [[15, 12], [16, 12], [8, 17], [15, 17], [14, 18], [9, 18]].forEach(([x, y], i) => px(x, y, i % 3 ? b : a));
  // 立ちのぼる気泡
  for (let i = 0; i < 3; i++) {
    const k = ((f + i * 16) % 48) / 48;
    const x = [11, 4, 19][i] + Math.round(Math.sin(k * 9 + i)), y = Math.round([9, 10, 10][i] - k * 7);
    dot(x, y, "#3ca4ec"); dot(x + 1, y, "#1c64b8"); dot(x, y + 1, "#1c64b8");
    if (k > 0.4) dot(x + 1, y + 1, "#8cdcff");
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
return pillow_lava_seafloor_8bit;
},
function(){
const bg_kyoto_bamboo_snow_night_8bit = (() => {
  // 雪の竹林小径の夜　12fps・48コマ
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  part(() => {
    rect(3, 3, 18, 18, "#1c2450");
    rect(3, 3, 18, 4, "#141838");
    rect(3, 14, 18, 7, "#dce6f8");
    for (let y = 12; y <= 20; y++) {
      const w = Math.floor((y - 12) * 0.8);
      rect(11 - w, y, w * 2 + 2, 1, y % 3 === 0 ? "#6c7494" : "#949cbc");
      if (y % 3 === 1) px(11 - w + (y % 5), y, "#c4ccE4");
    }
  });
  // 竹
  const stalk = (x, bottom, c, hi, w) => {
    rect(x, 3, w, bottom - 2, c);
    rect(x, 3, 1, bottom - 2, hi);
    for (let y = 5 + x % 3; y < bottom; y += 4) rect(x, y, w, 1, "#0c2820");
  };
  stalk(8, 11, "#1c5444", "#2c7458", 1);
  stalk(14, 11, "#1c5444", "#2c7458", 1);
  stalk(4, 17, "#2c8c4c", "#6cc468", 2);
  stalk(17, 16, "#2c8c4c", "#6cc468", 2);
  // 積もった雪
  [[3, 6, 4], [5, 11, 3], [15, 5, 5], [18, 10, 3], [7, 4, 3], [12, 7, 3]].forEach(([x, y, w]) => {
    rect(x, y, w, 1, "#ffffff");
    rect(x, y + 1, w - 1, 1, "#9cb0dc");
  });
  // 足元の行灯
  const lamp = (x, y, h, i) => {
    const on = wave(f, 16, i * 2) > -0.3;
    rect(x - 1, y - 1, 3, 1, "#ffffff");
    rect(x - 1, y, 3, h, "#3c1c14");
    rect(x, y, 1, h, on ? "#ffe880" : "#ffa830");
    if (h > 1) { px(x - 1, y, "#ff9020"); px(x + 1, y, "#ff9020"); px(x - 1, y + h, on ? "#ffc878" : "#dce6f8"); px(x + 1, y + h, on ? "#ffc878" : "#dce6f8"); }
  };
  lamp(10, 12, 1, 0);
  lamp(14, 14, 2, 1);
  lamp(7, 16, 3, 2);
  // 粉雪
  const flakes = [[5, 0], [9, 7], [12, 3], [16, 11], [19, 5], [7, 13], [13, 9], [18, 14]];
  flakes.forEach(([x, y0], i) => {
    const y = 3 + (y0 + Math.floor(f / 3) * (i % 2 ? 1 : 1)) % 16;
    dot(x + Math.round(wave(f, 24, i) * 0.7), y + 1, "#ffffff");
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
return bg_kyoto_bamboo_snow_night_8bit;
},
function(){
const archery_bowstring_sight_8bit = (() => {
  // 洋弓の照準器　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
  // 黒アルミの腕と取付部
  part(() => {
    line(15, 13, 19, 17, "#585068");
    line(16, 13, 20, 17, "#383048");
    line(15, 14, 18, 17, "#8c84a4");
    rect(17, 16, 4, 5, "#484058");
    rect(17, 16, 4, 1, "#9c94b4");
    px(18, 18, "#e8eef8"); px(19, 19, "#e8eef8");
  });
  // 照準リング
  part(() => {
    for (let y = 2; y <= 18; y++) for (let x = 2; x <= 18; x++) {
      const d = Math.hypot(x - 10, y - 10);
      if (d <= 8.3 && d > 6.4) px(x, y, d > 7.4 ? "#383048" : (x + y < 17 ? "#b4acd0" : "#685c84"));
    }
  });
  // 三色の発光ピン
  const pins = [[6, "#ff3438", "#ffb4b0"], [10, "#ffd000", "#fff8a0"], [14, "#20d048", "#b4ffc0"]];
  const active = Math.floor(f / 8) % 3;
  pins.forEach(([y, c, hi], i) => {
    part(() => {
      line(11, y, 16, y, "#c4bcdc");
      rect(9, y, 2, 1, c);
      px(9, y, hi);
      if (i === active) { px(8, y, c); px(9, y, "#ffffff"); }
    }, "#1c1028");
  });
  rect(16, 7, 2, 7, "#585068");
  const k = f % 8;
  if (k < 5) {
    const y = pins[active][0];
    dot(6, y, pins[active][1]);
    if (k < 3) dot(5, y, pins[active][2]);
  }
  if (f % 24 < 8) { dot(4, 5, "#ffffff"); dot(5, 4, "#ffffff"); }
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
return archery_bowstring_sight_8bit;
},
function(){
const mexican_rebozo_shawl_8bit = (() => {
  // 房飾りのレボソ　12fps・48コマ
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function scene(f) {
  const stripes = ["#e02838", "#ffc420", "#e02838", "#2444b0", "#f4f0e0", "#2444b0"];
  const dim = ["#a41830", "#d08c10", "#a41830", "#182c78", "#bcb4c4", "#182c78"];
  // 両端の白い房
  const fringe = (x, side) => part(() => {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 5 - (i === 1 ? 0 : 1); j++) {
        const s = j > 2 ? Math.round(wave(f, 24, side - j * 0.6)) : 0;
        px(x + i * 2 + s, 16 + j, j === 0 ? "#d8d0e4" : "#ffffff");
      }
    }
  }, "#74648c");
  fringe(4, 0);
  fringe(14, 1.6);
  // 垂れる二枚の布
  for (const side of [0, 1]) {
    part(() => {
      for (let y = 5; y <= 15; y++) {
        const s = y > 11 ? Math.round(wave(f, 24, side * 1.6 - (y - 11) * 0.3) * (y - 11) / 5) : 0;
        const lean = y < 9 ? 9 - y : 0;
        const x0 = side ? 13 - Math.ceil(lean / 2) : 4 + Math.ceil(lean / 2);
        for (let i = 0; i < 6; i++) px(x0 + i + s, y, i === (side ? 5 : 0) || y === 15 ? dim[i] : stripes[i]);
      }
    });
  }
  // 首にかける折り返し
  part(() => {
    for (let x = 6; x <= 17; x++) {
      const e = Math.abs(x - 11.5);
      const top = e > 4 ? 5 : e > 2.5 ? 4 : 3;
      const h = 4;
      for (let j = 0; j < h; j++) {
        if (e < 2 && j > 2) continue;
        px(x, top + j, ["#e02838", "#ffc420", "#2444b0", "#e02838"][j]);
      }
    }
  });
  if (f % 16 < 8) { px(9, 4, "#ff8890"); px(10, 4, "#ff8890"); }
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
return mexican_rebozo_shawl_8bit;
},
function(){
const taiwanese_aiyu_lemon_cup_8bit = (() => {
  // 愛玉子レモンカップ　12fps・48コマ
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
  function glint(x, y, big, c) {
    dot(x, y, "#ffffff");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const a = f * Math.PI / 12;
  for (let y = 10; y <= 20; y++) {
    const i = y < 15 ? 0 : y < 18 ? 1 : y < 20 ? 2 : 3;
    rect(4 + i, y, 16 - i * 2, 1, "#fff3b0");
    px(4 + i, y, "#bfe8ff"); px(19 - i, y, "#7fbfe6");
  }
  rect(4, 10, 16, 1, "#e9f9ff");
  rect(7, 20, 10, 1, "#9ccfee");
  [[6, 12, 0], [11, 13, 1.7], [7, 16, 3.4], [13, 16, 5]].forEach(([x, y, p]) => {
    const dx = Math.round(Math.sin(a + p) * 0.6), dy = Math.round(Math.cos(a + p) * 0.6);
    rect(x + dx, y + dy, 4, 3, "#ffb000");
    rect(x + dx, y + dy, 3, 1, "#ffe45a");
    rect(x + dx, y + dy + 2, 4, 1, "#c86c00");
    px(x + dx + 3, y + dy + 1, "#c86c00"); px(x + dx + 1, y + dy, "#ffffff");
  });
  const bob = Math.round(Math.sin(a) * 0.6);
  rect(13, 11 - bob, 3, 2, "#d4f2ff"); px(13, 11 - bob, "#ffffff");
  art(4, 6, ["..GG.", ".GgGG", "GGgG.", ".GG.."], { G: "#35a84a", g: "#9be06a" });
  oval(15.5, 7, 4.6, 4.6, "#f2b100");
  oval(15.5, 7, 3.4, 3.4, "#fffbd0");
  [[0, -2], [2, -1], [2, 2], [0, 2], [-2, 1], [-2, -2]].forEach(([x, y]) => line(15.5, 7, 15.5 + x, 7 + y, "#ffd92e"));
  px(16, 7, "#ffffff");
  px(6, 14, "#ffffff"); px(6, 15, "#ffffff");
  if (f % 24 < 8) glint(9, 12, f % 24 > 2 && f % 24 < 6, "#fff2a0");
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
return taiwanese_aiyu_lemon_cup_8bit;
},
function(){
const clockwork_hopping_bunny_8bit = (() => {
  // ぜんまい跳ねうさぎ　12fps・24コマ
  const S = 24, N = 24;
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const hop = [0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0][Math.floor(f / 2) % 12];
  const y = 6 - hop, lean = hop > 1 ? -1 : 0;
  const pal = { W: "#ffffff", s: "#c9cde6", P: "#ff9fbc", K: "#251728", R: "#e8364f", B: "#8fd8f4", b: "#4ba6d6" };
  art(11 + lean, y, ["WW.WW", "WP.WP", "WP.WP", "WPsWP"], pal);
  art(7, y + 4, [
    "....WWWWWW..",
    "...WWWWWWWW.",
    "...WWWWWKWWW",
    "...sWWWWWPPW",
    "....ssWWWW..",
    "..WWWRRRs...",
    ".WWWWWRWWW..",
    "WsBBBBBBsWW.",
    ".BBBBBBBB...",
    ".bbbbbbbb...",
    "..WWs..WWW.."
  ], pal);
  if (hop > 1) { px(9, y + 15, "#ffffff"); px(17, y + 14, "#ffffff"); }
  const turn = Math.floor(f / 3) % 2;
  const ky = y + 11;
  rect(6, ky, 3, 1, "#8b96b8");
  if (turn) art(3, ky - 2, ["MM.", "M.M", ".MM", "M.M", "MM."], { M: "#dfe6f7" });
  else art(3, ky - 1, ["MMM", "MMM", "MMM"], { M: "#dfe6f7" });
  px(8, ky, "#ffffff");
  for (let x = 9 + hop; x <= 17 - hop; x++) dot(x, 22, "#a9a3bd");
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
return clockwork_hopping_bunny_8bit;
},
function(){
const nordic_straw_yule_goat_8bit = (() => {
  // 北欧の麦わらヤギ　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, big, c) {
    dot(x, y, "#ffffff");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const sway = Math.round(Math.sin(f * Math.PI / 12));
  const Y = "#f2bd3a", y = "#c98a18", H = "#ffe58a", R = "#e02d3c", r = "#9c1531";
  [[5, y], [8, Y], [13, y], [16, Y]].forEach(([x, c]) => {
    rect(x, 15, 2, 6, c); px(x, 16, H); rect(x, 19, 2, 1, R);
  });
  rect(4, 11, 14, 5, Y);
  rect(5, 11, 12, 1, H); rect(4, 15, 14, 1, y);
  for (let x = 5; x < 17; x += 3) { px(x, 13, H); px(x + 1, 14, y); }
  line(4, 11, 3, 8, y); line(5, 11, 4, 9, H);
  line(14, 11, 16, 8, Y); line(15, 12, 17, 9, Y); line(16, 12, 18, 9, y);
  rect(16, 6, 4, 4, Y); rect(16, 6, 4, 1, H); rect(19, 8, 2, 2, y);
  px(18, 7, "#251728");
  px(20, 10, y); px(19, 11, H);
  line(16, 5, 14, 3, y); line(14, 3, 11, 3, Y); line(11, 3, 9, 5, Y); line(9, 5, 10, 7, y);
  line(14, 4, 12, 4, H);
  px(13, 3, R); px(10, 4, R);
  rect(8, 11, 1, 5, R); rect(9, 11, 1, 5, r);
  art(13, 10, ["RR.RR", "RRrRR", ".R.R."], { R, r });
  line(14, 13, 13 + sway, 16, R); line(16, 13, 17 + sway, 16, r);
  px(8 + sway, 16, R); px(8 + sway, 17, r);
  if (f % 24 < 6) glint(7, 12, f % 24 > 1 && f % 24 < 4, H);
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
return nordic_straw_yule_goat_8bit;
},
function(){
const raw_vanadinite_hex_cluster_8bit = (() => {
  // バナジン鉛鉱の群晶　12fps・48コマ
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
  function glint(x, y, big, c) {
    dot(x, y, "#ffffff");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  oval(12, 17.5, 9.4, 3.4, "#c9925a");
  rect(5, 19, 14, 2, "#9a6436");
  [[5, 17], [9, 19], [16, 18], [19, 17], [13, 20]].forEach(([x, y]) => px(x, y, "#eac08a"));
  const xs = [[9, 4, 6, 7], [4, 8, 6, 7], [15, 6, 6, 8], [7, 11, 6, 6], [13, 13, 5, 5]];
  xs.forEach(([x, y, w, h]) => {
    rect(x, y - 1, w, h + 2, "#3d0f1e"); rect(x - 1, y, w + 2, h, "#3d0f1e");
    rect(x, y + 2, w >> 1, h - 2, "#e8302c");
    rect(x + (w >> 1), y + 2, w - (w >> 1), h - 2, "#a81226");
    rect(x + 1, y, w - 2, 1, "#ff9a68");
    rect(x, y + 1, w, 1, "#ff6a42");
    px(x + 1, y + 3, "#ff8062");
  });
  const i = Math.floor(f / 8) % 6, t = f % 8;
  if (i < 5 && t < 6) {
    const [x, y] = xs[i];
    glint(x + 2, y + 1, t > 1 && t < 5, "#ffe0c0");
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
return raw_vanadinite_hex_cluster_8bit;
},
function(){
const chinese_suona_horn_8bit = (() => {
  // チャルメラ嗩吶　12fps・24コマ
  const S = 24, N = 24;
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, big, c) {
    dot(x, y, "#ffffff");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const buzz = f % 12 < 6 && f % 2 ? 1 : 0;
  for (let i = 0; i < 9; i++) {
    const x = 6 + i, y = 17 - i;
    px(x, y, "#ff6a50"); px(x + 1, y, "#d22c30"); px(x + 1, y + 1, "#8e1530");
  }
  [1, 6].forEach(i => { px(6 + i, 17 - i, "#ffe36a"); px(7 + i, 17 - i, "#ffc21f"); px(7 + i, 18 - i, "#c07a10"); });
  line(4, 16, 8, 20, "#ffc21f"); line(4, 17, 7, 20, "#c07a10"); px(4, 16, "#fff0a0");
  line(5, 19, 3, 21, "#ffe36a");
  for (let y = 1; y < 18; y++) {
    for (let x = 9; x < 23; x++) {
      const u = ((x - 13) - (y - 11)) * 0.707, v = ((x - 13) + (y - 11)) * 0.707;
      const w = 1.1 + u * u * 0.11 + buzz * u * 0.06;
      if (u < 0 || u > 6.2 || Math.abs(v) > w) continue;
      let c = v < -w * 0.45 ? "#ffe36a" : v > w * 0.45 ? "#c07a10" : "#ffc21f";
      if (u > 4.6) c = Math.abs(v) < w - 1.3 ? "#6b3410" : "#fff0a0";
      px(x, y, c);
    }
  }
  const t = f % 12;
  if (t > 1 && t < 7) [[18, 2], [19, 2], [21, 4], [21, 5]].forEach(([x, y]) => dot(x, y, "#f2a800"));
  if (t > 5 && t < 11) [[15, 2], [21, 8], [22, 9], [14, 2]].forEach(([x, y]) => dot(x, y, "#ffc83a"));
  if (f < 12) glint(15, 6, f > 2 && f < 8, "#fff0a0");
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
return chinese_suona_horn_8bit;
}
]);
