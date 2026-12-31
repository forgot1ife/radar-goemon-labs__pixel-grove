window.pixelBatch("8191-8bit",[
function(){
const japanese_yomogi_herb_tea_8bit = (() => {
  // よもぎ茶　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  // 木の茶托
  ell(11.5, 19.2, 9, 1.8, "#b8702c");
  box(5, 19, 13, 1, "#e0a04a");
  // 生成りの湯呑み
  poly([[4, 10], [18.5, 10], [17, 17], [15, 19], [8, 19], [6, 17]], "#f4e2bc");
  box(6, 11, 1, 5, "#fff8e4");
  poly([[15, 11], [18.5, 10], [17, 17], [15, 18]], "#d2b07c");
  line(6, 15, 16, 15, "#5c9a3c");
  px(8, 14, "#8ac24a"); px(11, 16, "#8ac24a"); px(14, 14, "#8ac24a");
  // 蓬茶の水面
  ell(11.5, 10, 7.4, 2.6, "#fff2d0");
  ell(11.5, 10.2, 6, 1.7, "#7cc430");
  const s = Math.round(wave(f, 24) * 2);
  box(9 + s, 10, 3, 1, "#d4f46a");
  box(12 - s, 11, 2, 1, "#5a9e24");
  // 縁の葉
  art(15, 6, [
    "....gg.",
    ".gggGg.",
    "gGGGGgg",
    "ggGggg.",
    ".gg.g.."
  ], { g: "#2e8a38", G: "#7ed04a" });
  // 湯気
  [[7, 0], [11, 3]].forEach(k => {
    for (let i = 0; i < 6; i++) {
      if ((i - Math.floor(f / 3) + k[1] + 48) % 6 < 4) dot(k[0] + Math.round(Math.sin(i * 1.1 - f * Math.PI / 12 + k[1])), 6 - i, "#a49cc0");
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
return japanese_yomogi_herb_tea_8bit;
},
function(){
const balloon_wooden_car_8bit = (() => {
  // 風船の木製カー　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const t = f < 38 ? f / 38 : 1 - (f - 38) / 10;
  const r = 6 - t * 2;
  const bump = f < 38 && Math.floor(f / 3) % 2 ? 1 : 0;
  // 風船
  const cx = 12.5, cy = 14 - r - bump;
  ell(cx, cy, r + 0.6, r, "#e82c3c");
  ell(cx + 1, cy + 1.5, r - 1, r - 2.2, "#b81434");
  ell(cx - 0.5, cy, r - 1.4, r - 1.8, "#f4484c");
  box(Math.round(cx - r / 2) - 1, Math.round(cy - r / 2), 2, 2, "#ffb0a8");
  // 噴き口
  line(cx - r, cy + 2, cx - r - 1, cy + 3, "#b81434");
  px(cx - r - 1, cy + 3, "#ffd23f");
  // 木の車体
  box(10, 14 - bump, 4, 2, "#c88840");
  box(5, 15, 15, 2, "#f6d08c");
  box(5, 16, 15, 1, "#c88840");
  box(18, 13, 2, 2, "#f6d08c");
  // 回る車輪
  [8, 16.5].forEach(x => {
    ell(x, 18, 2.6, 2.6, "#a8602a");
    ell(x, 18, 1.5, 1.5, "#f0b860");
    const a = Math.floor(f / 3) % 4;
    const off = [[0, -1], [1, 0], [0, 1], [-1, 0]][a];
    const cx2 = Math.round(x);
    px(cx2 + off[0], 18 + off[1], "#6a3418");
    px(cx2 - off[0], 18 - off[1], "#6a3418");
    px(cx2, 18, "#fff0c0");
  });
  // 噴き出す空気
  if (f < 38) {
    [0, 5, 10].forEach((o, i) => {
      const k = (f + o) % 15;
      const x = cx - r - 2 - Math.floor(k / 3);
      const y = cy + 3 + Math.floor(k / 5) + (i - 1);
      if (x >= 1) { dot(x, y, "#7fb4e8"); if (x + 1 <= cx - r - 2) dot(x + 1, y, "#b8dcff"); }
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
return balloon_wooden_car_8bit;
},
function(){
const pressed_fern_brass_frame_8bit = (() => {
  // シダの真鍮ガラス飾り　12fps・48コマ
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
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const s = wave(f, 48);
  const sx = y => Math.round(s * (y - 2) / 14);
  // 吊り鎖
  px(11 + sx(2), 2, "#ffd23f"); px(12 + sx(2), 2, "#ffd23f");
  px(10 + sx(3), 3, "#c88a18"); px(13 + sx(3), 3, "#c88a18");
  px(11 + sx(4), 4, "#ffd23f"); px(12 + sx(4), 4, "#ffd23f");
  px(11 + sx(5), 5, "#c88a18"); px(12 + sx(5), 5, "#c88a18");
  // 六角の真鍮枠とガラス
  for (let y = 6; y <= 20; y++) {
    const half = 8 - Math.round(Math.abs(y - 13) * 3 / 7);
    const d = sx(y);
    for (let x = 12 - half; x <= 11 + half; x++) {
      const edge = x === 12 - half || x === 11 + half || y === 6 || y === 20;
      px(x + d, y, edge ? (x < 12 ? "#ffd23f" : "#c88a18") : "#d8f4f4");
    }
  }
  // 押し葉のシダ
  const fern = [
    "....g....",
    "...gGg...",
    "....G....",
    "..ggGgg..",
    ".g..G..g.",
    "..ggGgg..",
    "gg..G..gg",
    "..ggGgg..",
    "gg..G..gg",
    "....G....",
    "....G...."
  ];
  fern.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = { g: "#3fae44", G: "#1c7434" }[row[i]];
      if (c) px(7 + i + sx(8 + j), 8 + j, c);
    }
  });
  // ガラスの斜め反射
  const p = Math.floor(f / 2) % 24;
  for (let y = 8; y <= 18; y++) {
    const x = 4 + p + 12 - y;
    const i = y * S + x + sx(y);
    if (g[i] === "#d8f4f4") px(x + sx(y), y, "#ffffff");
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
return pressed_fern_brass_frame_8bit;
},
function(){
const raw_kapok_silk_pod_8bit = (() => {
  // カポックの実　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const s = Math.round(wave(f, 48));
  // 三つに割れた殻
  poly([[3, 8], [7, 12], [8, 18], [5, 16]], "#8a4a24");
  poly([[20.5, 8], [16.5, 12], [15.5, 18], [18.5, 16]], "#6a341c");
  // 絹綿の房
  [[7.8, 10, 3.5, 0.5], [15.2, 10, 3.5, 0.5], [11.5, 7, 4.4, 1], [11.5, 12, 4.4, 0]].forEach(c => {
    const x = c[0] + s * c[3];
    ell(x, c[1], c[2], c[2] * 0.85, "#aab6dc");
    ell(x - 0.5, c[1] - 0.6, c[2] - 0.8, c[2] * 0.85 - 0.8, "#ffffff");
  });
  px(11 + s, 3, "#ffffff"); px(5 + s, 6, "#ffffff"); px(18 + s, 6, "#e8ecfa");
  line(9 + s, 9, 11 + s, 10, "#b4bedc"); line(13, 9, 15, 8, "#b4bedc");
  [[8, 11], [14, 12], [11, 13]].forEach(p => { px(p[0], p[1], "#4a3040"); });
  // 手前の殻と軸
  poly([[4.5, 12], [9, 15], [12, 14], [15, 15], [19, 12], [17, 18], [13, 20], [10, 20], [6, 18]], "#8a4a24");
  line(6, 14, 10, 19, "#c07a3c");
  line(12, 15, 12, 19, "#54261a");
  line(17, 15, 14, 19, "#54261a");
  box(11, 20, 2, 1, "#6a341c");
  // ふわりと舞う綿毛
  const t = f % 48;
  dot(17 + Math.floor(t / 12), 5 - Math.floor(t / 16), "#a8b4d8");
  dot(4 - Math.floor(((f + 24) % 48) / 24), 5 - Math.floor(((f + 24) % 48) / 16), "#a8b4d8");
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
return raw_kapok_silk_pod_8bit;
},
function(){
const marching_bell_lyre_8bit = (() => {
  // ベルリラ　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const sw = Math.round(wave(f, 24));
  // U字フレーム
  [[5, 1], [17, -1]].forEach(a => {
    box(a[0], 4, 2, 11, "#c4d0e8");
    box(a[0], 4, 1, 11, "#eef4ff");
    line(a[0], 15, a[0] + a[1] * 3, 18, "#c4d0e8");
    line(a[0] + 1, 15, a[0] + 1 + a[1] * 3, 18, "#8a98bc");
  });
  box(8, 18, 8, 1, "#c4d0e8");
  box(11, 2, 2, 17, "#7884a8");
  box(11, 19, 2, 2, "#e8b020");
  box(10, 2, 4, 1, "#ffd23f");
  // 音板（下から順に光る）
  const lit = 4 - Math.floor(f / 6) % 8;
  for (let i = 0; i < 5; i++) {
    const y = 4 + i * 3, half = 2 + Math.floor((i + 1) / 2);
    box(12 - half, y, half * 2, 2, "#a4b4d8");
    box(12 - half, y, half * 2, 1, "#e4ecff");
    px(11, y, "#6c789c"); px(12, y, "#6c789c");
    if (i === lit) {
      box(12 - half, y, half * 2, 2, "#ffe860");
      box(12 - half + 1, y, 3, 1, "#ffffff");
    }
  }
  // 房飾り
  [[4, -1], [18, 1]].forEach(a => {
    const x = a[0];
    box(x, 3, 2, 2, "#e8323c");
    box(x, 5, 2, 3, "#ffffff");
    const tx = x + (a[1] < 0 ? Math.min(0, sw) : Math.max(0, sw));
    box(tx, 8, 2, 3, "#ffffff");
    px(tx + 1, 10, "#b8c4e0");
    px(tx + (a[1] < 0 ? 0 : 1), 9, "#d4dcf0");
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
return marching_bell_lyre_8bit;
},
function(){
const pelican_webbed_paddle_8bit = (() => {
  // ペリカンの水かき足　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const s = wave(f, 48);
  const spread = 0.5 + 0.5 * s;
  const hip = [14, 8];
  const tips = [
    [3 + (1 - spread) * 2, 8 + (1 - spread) * 4],
    [3 + (1 - spread) * 2, 16 + (1 - spread) * 1],
    [9 + (1 - spread) * 1, 20],
    [17 - (1 - spread) * 2, 19]
  ];
  // 脚
  line(17, 3, 14, 8, "#ff9a24"); line(18, 3, 15, 8, "#ff9a24"); line(19, 3, 16, 9, "#c85a10");
  ell(18, 3, 2.4, 1.6, "#f4f0fa");
  px(19, 4, "#b8b0cc");
  // 水かき膜
  for (let i = 0; i < 3; i++) {
    const a = tips[i], b = tips[i + 1];
    const mid = [(a[0] + b[0] + hip[0]) / 3 - 1.2, (a[1] + b[1] + hip[1]) / 3 + 1.2];
    const web = i % 2 ? "#e8661a" : "#ff8428";
    poly([hip, a, mid, b], web);
    line(a[0], a[1], mid[0], mid[1], web);
    line(mid[0], mid[1], b[0], b[1], web);
  }
  // 四本の指と爪
  tips.forEach(t => {
    line(hip[0], hip[1], t[0], t[1], "#ffc040");
    px(t[0], t[1], "#7a3a2c");
  });
  ell(hip[0], hip[1], 1.6, 1.6, "#ffb030");
  px(13, 7, "#ffe080");
  // 水しぶき
  [[3, 3, 0], [8, 4, 16], [20, 14, 32]].forEach(k => {
    const t = (f + k[2]) % 48;
    if (t < 24) {
      const x = k[0] + Math.floor(t / 8), y = k[1] + Math.floor(t / 6);
      dot(x, y, "#2a9ae8");
      if (t < 12) dot(x, y - 1, "#8ad4ff");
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
return pelican_webbed_paddle_8bit;
},
function(){
const ui_guild_bounty_board_8bit = (() => {
  // ギルド依頼掲示板　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  // 脚と板
  box(4, 17, 2, 4, "#6a3a1c");
  box(17, 17, 2, 4, "#6a3a1c");
  box(2, 4, 19, 14, "#c07830");
  box(3, 5, 17, 12, "#6e3c20");
  [9, 13].forEach(y => box(3, y, 17, 1, "#54281a"));
  box(2, 4, 19, 1, "#eaa850");
  box(8, 2, 7, 2, "#a8622a");
  box(10, 2, 3, 1, "#ffd23f");
  // 依頼書三枚
  const sway = Math.round(wave(f, 24));
  [[4, 6, "#3fae44"], [9, 7, "#2a86f0"], [15, 6, "#e8323c"]].forEach((p, i) => {
    const x = p[0], y = p[1];
    for (let j = 0; j < 9; j++) {
      const d = i === 2 && j > 4 ? (j > 6 ? sway : Math.max(0, sway)) : 0;
      box(x + d, y + j, 4, 1, j === 8 ? "#d8b87c" : "#fff0c8");
    }
    box(x + 1, y + 2, 2, 2, p[2]);
    box(x, y + 5, 3, 1, "#a8845c");
    box(x + (i === 2 ? Math.max(0, sway) : 0), y + 7, 4, 1, "#a8845c");
    px(x + 1, y, "#e8243c"); px(x + 2, y, "#ff7a7a");
  });
  // 掲示板の縁を流れる艶
  const gl = 2 + Math.floor(f / 2) % 24;
  if (gl <= 18) box(gl, 4, 3, 1, "#fff0b8");
  // 瞬く星
  const big = f % 16 < 8;
  dot(19, 3, "#ffffff");
  [[18, 3], [20, 3], [19, 2], [19, 4]].forEach(p => dot(p[0], p[1], "#ffd21a"));
  if (big) {
    [[17, 3], [21, 3], [19, 1], [19, 5]].forEach(p => dot(p[0], p[1], "#ffb414"));
  } else {
    [[18, 2], [20, 2], [18, 4], [20, 4]].forEach(p => dot(p[0], p[1], "#ffb414"));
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
return ui_guild_bounty_board_8bit;
},
function(){
const venetian_sandolo_boat_8bit = (() => {
  // ヴェネツィアの小舟　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const bob = wave(f, 48) > 0.3 ? 1 : 0;
  const stroke = wave(f, 48, 1.2);
  // 船体
  poly([[2.5, 10 + bob], [6, 13 + bob], [16, 13 + bob], [20.5, 8 + bob], [19.5, 14 + bob], [17, 18], [6, 18], [3.5, 15 + bob]], "#342c4c");
  line(5, 13 + bob, 17, 13 + bob, "#8a80a8");
  line(4, 15 + bob, 19, 15 + bob, "#e8303c");
  line(5, 16 + bob, 18, 16 + bob, "#a81830");
  px(20, 8 + bob, "#d8e0f4"); px(20, 9 + bob, "#d8e0f4"); px(19, 10 + bob, "#d8e0f4");
  // 座席
  box(11, 11 + bob, 5, 2, "#d8303c");
  box(11, 11 + bob, 5, 1, "#ff6a60");
  // 長い木のオール
  const hx = 11 + Math.round(stroke * 3);
  const bx = 6 - Math.round(stroke * 2);
  line(hx, 3, bx, 18, "#e8a44c");
  line(hx + 1, 3, bx + 1, 18, "#a8662a");
  box(hx - 1, 2, 3, 1, "#f8cc80");
  box(bx - 1, 17, 3, 3, "#c8843a");
  // 水面
  const m = Math.floor(f / 3);
  for (let x = 3; x <= 20; x++) {
    const crest = (x + m) % 8;
    box(x, 18, 1, 3, "#2a82d8");
    px(x, 20, "#1a58a8");
    if (crest < 3) px(x, 18, "#c4f0ff");
    if (crest === 1) px(x, 17, "#5ac0f4");
    if ((x - m + 64) % 8 < 2) px(x, 19, "#5ac0f4");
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
return venetian_sandolo_boat_8bit;
},
function(){
const persian_yakhchal_dome_8bit = (() => {
  // 砂漠の氷室ドーム　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  // 砂地
  box(2, 19, 19, 2, "#e8a84c");
  box(2, 19, 19, 1, "#ffd078");
  // 段々の円錐ドーム
  const widths = [1.5, 2, 2.8, 3.4, 4, 4.6, 5.2, 5.8, 6.3, 6.8, 7.3, 7.8, 8.2, 8.6, 8.8, 9];
  widths.forEach((w, i) => {
    const y = 3 + i;
    for (let x = Math.ceil(11.5 - w); x <= Math.floor(11.5 + w); x++) {
      const band = (i + (x > 11 ? 1 : 0)) % 3;
      const shade = x > 11.5 + w * 0.4;
      px(x, y, band === 0 ? (shade ? "#9a6430" : "#c8904c") : (shade ? "#d09c58" : "#f8dc9c"));
      if (x < 11.5 - w * 0.55 && band !== 0) px(x, y, "#fff0c4");
    }
  });
  box(10, 2, 3, 1, "#c8904c");
  // 入口
  box(9, 14, 5, 5, "#8a5428");
  box(10, 13, 3, 1, "#8a5428");
  box(10, 14, 3, 5, "#281c44");
  box(10, 17, 3, 2, "#3c4c88");
  // 冷気の粒
  [[10, 17, 0, -1], [12, 16, 12, 1], [11, 18, 24, -1], [11, 17, 36, 1]].forEach(k => {
    const t = (f + k[2]) % 48;
    if (t < 24) {
      const x = k[0] + k[3] * Math.floor(t / 4), y = k[1] - Math.floor(t / 7);
      dot(x, y, t < 12 ? "#d4f8ff" : "#7ac8f4");
      if (t < 8) dot(x + k[3], y, "#9ce0ff");
    }
  });
  // 砂風
  for (let i = 0; i < 3; i++) {
    const x = (Math.floor(f / 2) + i) % 24;
    if (x >= 1 && x <= 21) dot(x, 8, "#e8a84c");
    const x2 = (Math.floor(f / 2) + i + 12) % 24;
    if (x2 >= 1 && x2 <= 21) dot(x2, 5, "#e8a84c");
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
return persian_yakhchal_dome_8bit;
},
function(){
const lighthouse_prism_blade_8bit = (() => {
  // 灯台プリズムの大剣　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  // 刀身（左下から右上へ）
  poly([[6, 13], [15.5, 3.5], [20.5, 2.5], [19.5, 7.5], [10, 17]], "#a8d8f8");
  line(7, 13, 16, 4, "#eefaff");
  line(10, 15, 19, 6, "#5a8cd0");
  px(20, 3, "#eefaff");
  // 同心円プリズム
  [[10, 13], [13, 10], [16, 7]].forEach(p => {
    ell(p[0], p[1], 1.6, 1.6, "#3a78d8");
    px(p[0], p[1], "#d8f4ff");
    px(p[0] - 1, p[1], "#7ac0ff");
  });
  // 駆け昇る七色の光
  const rainbow = ["#ff4a5a", "#ff9a2a", "#ffe43a", "#4ae05a", "#38d8f0", "#4a7aff", "#c060ff"];
  const head = Math.floor(f / 2) % 24;
  for (let k = 0; k < 7; k++) {
    const u = head - k;
    if (u < 0 || u > 13) continue;
    const x = 7 + u, y = 14 - u;
    for (let o = 0; o < 4; o++) {
      const xx = x + Math.floor((o + 1) / 2), yy = y + Math.floor(o / 2);
      if (g[yy * S + xx]) px(xx, yy, rainbow[k]);
    }
  }
  // 柄と柄頭
  line(7, 16, 4, 19, "#8a3a54");
  line(6, 16, 3, 19, "#c85a6a");
  ell(3.5, 19.5, 1.6, 1.6, "#ffc52e");
  // 灯台型の鍔
  line(4, 11, 12, 19, "#d89a1c");
  line(5, 11, 12, 18, "#ffd23f");
  ell(8, 15, 1.7, 1.7, "#ffc52e");
  px(8, 15, "#e8303c");
  const on = Math.floor(f / 6) % 2;
  [[3, 9], [12, 18]].forEach(p => {
    box(p[0], p[1], 3, 3, on ? "#fff8a0" : "#ffd23f");
    box(p[0], p[1] - 1, 3, 1, "#c8303c");
    px(p[0] + 1, p[1] + 1, "#ffffff");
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
return lighthouse_prism_blade_8bit;
}
]);
