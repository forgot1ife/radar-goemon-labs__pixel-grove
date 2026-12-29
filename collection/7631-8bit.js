window.pixelBatch("7631-8bit",[
function(){
const plinko_peg_board_8bit = (() => {
  // 釘の抽選板　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(3, 2, 17, 19, "#a85c28");
      rect(3, 2, 17, 1, "#e49a4c");
      rect(3, 3, 1, 17, "#d0843c");
      rect(5, 3, 13, 16, "#2c3c78");
    });
    for (const [x, y] of [[11, 7], [9, 10], [13, 10], [7, 13], [11, 13], [15, 13], [5, 16], [9, 16], [13, 16], [17, 16]]) {
      px(x, y, "#f4f8ff"); px(x, y + 1, "#7c8cb8");
    }
    const slot = Math.floor(f / 4) % 2;
    ["#f23c48", "#ffd820", "#34c452", "#2e86f4"].forEach((c, i) => {
      const x = 5 + i * 3 + (i > 1 ? 1 : 0);
      rect(x, 18, 3, 2, i === 2 && f >= 34 && f < 46 && slot ? "#d8ffd0" : c);
    });
    rect(14, 18, 1, 2, "#e49a4c");
    // チップのジグザグ落下
    const keys = [[0, 10, 3], [7, 10, 5], [10, 8, 5], [14, 8, 8], [17, 11, 8], [21, 11, 11], [24, 12, 9], [28, 12, 14], [34, 12, 17], [44, 12, 17], [48, 10, 3]];
    let i = 0;
    while (i < keys.length - 2 && f >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], u = (f - a[0]) / (b[0] - a[0]);
    const cx = f >= 44 ? 10 : Math.round(a[1] + (b[1] - a[1]) * u);
    const cy = f >= 44 ? 3 : Math.round(a[2] + (b[2] - a[2]) * u);
    part(() => { rect(cx, cy, 3, 2, "#f23c48"); px(cx, cy, "#ffb0a8"); px(cx + 2, cy + 1, "#a81430"); });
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
return plinko_peg_board_8bit;
},
function(){
const electric_foot_spa_tub_8bit = (() => {
  // 電気フットバス桶　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.floor((rx + 0.4) * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2)));
      for (let x = -w; x <= w; x++) px(cx + x, cy + y, c);
    }
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      for (let y = 12; y <= 20; y++) {
        const inset = y >= 20 ? 3 : y >= 18 ? 1 : 0;
        for (let x = 2 + inset; x <= 20 - inset; x++) {
          px(x, y, y >= 16 && y <= 17 ? (x > 16 ? "#1c6cc0" : "#38a8e8") : x > 16 ? "#b8c8e8" : x < 5 ? "#ffffff" : "#e8f0fc");
        }
      }
      disc(11, 11, 9, 4, "#ffffff");
      disc(11, 11, 7, 2, "#58c8f0");
      rect(6, 9, 11, 1, "#2e90cc");
    });
    for (const x of [7, 11, 15]) { px(x, 12, "#1a58b0"); px(x, 11, "#2e7cd4"); }
    [[5, 11, 0], [9, 12, 3], [13, 11, 6], [16, 12, 9], [10, 10, 5], [14, 13, 2]].forEach(([x, y, o]) => {
      const t = (f + o) % 12;
      if (t < 4) px(x, y, "#ffffff");
      else if (t < 8) { px(x, y - 1, "#ffffff"); px(x + 1, y - 1, "#d0f4ff"); }
    });
    px(9, 18, f % 24 < 12 ? "#38e060" : "#187838");
    px(11, 18, "#ff5060"); px(13, 18, "#8890b0");
    [6, 11, 16].forEach((x, i) => {
      for (let k = 0; k < 5; k++) {
        if ((k - (f >> 1) + i * 2 + 48) % 6 >= 3) continue;
        const sx = x + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12 + i * 2));
        dot(sx, 6 - k, "#8fb4dc");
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
return electric_foot_spa_tub_8bit;
},
function(){
const carpenter_flat_pencil_8bit = (() => {
  // 平たい大工鉛筆　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const d = Math.round((wave(f, 24) + 1) * 0.5 * 2);
    part(() => {
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const a = (x - d) - (y + d), b = (x - d) + (y + d);
          const wide = a < -13 ? 2 : a < -8 ? 3 : 4;
          if (a < -15 || a > 11 || Math.abs(b - 21) > wide) continue;
          let c = b < 20 ? "#ff6a58" : b > 22 ? "#a81428" : "#e8262c";
          if (a < -6) c = b < 20 ? "#ffe0a8" : b > 22 ? "#c08048" : "#f0bc74";
          if (a < -10) c = b < 20 ? "#b0b4cc" : b < 22 ? "#565870" : "#34344a";
          if (a > 8) c = b < 21 ? "#d0283c" : "#7c0c24";
          if (a === 7 || a === 8) c = b < 21 ? "#fff0c8" : "#e0b860";
          px(x, y, c);
        }
      }
    });
    // 引いた線
    const len = 5 + d * 4;
    for (let i = 0; i < len; i++) {
      dot(6 + i, 20, "#55556e");
      if (i > 2 && i < len - 2) dot(6 + i, 21, "#8c8ca8");
    }
    if (d === 2) { dot(3, 13, "#ffc828"); dot(2, 12, "#ffc828"); dot(5, 12, "#ffc828"); }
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
return carpenter_flat_pencil_8bit;
},
function(){
const plant_terrarium_table_8bit = (() => {
  // 苔テラリウムのロー卓　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      for (const x of [3, 18]) { rect(x, 16, 2, 5, "#a86030"); rect(x, 16, 1, 5, "#d89050"); }
    });
    part(() => {
      rect(3, 9, 17, 8, "#b06c34");
      rect(3, 16, 17, 1, "#7a3c1c");
      rect(5, 9, 13, 6, "#244a5c");
      rect(5, 14, 13, 1, "#6a4430");
    });
    for (const x of [6, 7, 10, 11, 12, 15, 16]) px(x, 13, "#58c848");
    for (const x of [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]) px(x, 14, x % 3 ? "#38a03c" : "#247034");
    [[8, 0], [14, 2.2]].forEach(([x, ph]) => {
      const s = Math.round(wave(f, 24, ph));
      px(x, 13, "#2c8c40"); px(x, 12, "#2c8c40"); px(x + s, 11, "#48b850"); px(x + s, 10, "#98ec70");
      px(x - 1 + s, 11, "#98ec70"); px(x + 1 + s, 11, "#98ec70"); px(x - 1, 12, "#48b850"); px(x + 1, 12, "#48b850");
    });
    px(17, 12, "#e8f0ff"); px(5, 12, "#ff8090");
    part(() => {
      rect(3, 5, 17, 2, "#b8ecf8");
      rect(2, 7, 19, 2, "#70c0dc");
      rect(2, 7, 19, 1, "#e4fbff");
    });
    const g = 3 + (f % 48) / 2;
    for (let i = 0; i < 3; i++) {
      const x = Math.floor(g) - i;
      if (x >= 3 && x <= 19) px(x, 5 + i, "#ffffff");
      if (x - 3 >= 3 && x - 3 <= 19) px(x - 3, 5 + i, "#ffffff");
    }
    if (f % 24 < 6) { dot(17, 3, "#48b8f0"); dot(17, 2, "#48b8f0"); dot(16, 3, "#48b8f0"); dot(18, 3, "#48b8f0"); }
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
return plant_terrarium_table_8bit;
},
function(){
const logic_analyzer_probes_8bit = (() => {
  // 信号解析ユニット　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const wires = [["#f23c48", 3, 7, 6], ["#ff8a1c", 6, 9, 4], ["#ffd820", 11, 11, 2], ["#34c452", 16, 13, 4], ["#2e86f4", 19, 15, 6]];
    wires.forEach(([c, ex, sx, ey], i) => {
      const dx = Math.round(wave(f, 48, i * 1.3) * 0.9);
      const x = Math.max(3, Math.min(19, ex + dx));
      part(() => {
        line(sx, 13, sx, 11, c);
        line(sx, 11, x, ey + 2, c);
        rect(x - 1, ey, 3, 3, c);
        px(x - 1, ey, "#ffffff");
      });
      if ((f + i * 5) % 24 < 8) dot(x, ey - 2, c);
    });
    part(() => {
      rect(5, 14, 13, 7, "#383450");
      rect(5, 14, 13, 1, "#7c78a0");
      rect(5, 15, 1, 6, "#58547a");
      for (let i = 0; i < 5; i++) px(7 + i * 2, 14, wires[i][0]);
      rect(7, 17, 4, 2, "#1c1a2c");
    });
    const step = Math.floor(f / 3);
    px(14, 17, step % 2 ? "#60e0ff" : "#1c5cb0");
    px(15, 17, step % 2 ? "#c8f8ff" : "#2474cc");
    if (step % 2) { px(14, 18, "#2e86f4"); px(15, 18, "#2e86f4"); }
    px(7 + step % 4, 17 + (step >> 1) % 2, "#58f078");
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
return logic_analyzer_probes_8bit;
},
function(){
const marangoni_soap_boat_8bit = (() => {
  // 表面張力の紙小舟　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.floor((rx + 0.4) * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2)));
      for (let x = -w; x <= w; x++) px(cx + x, cy + y, c);
    }
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      disc(11, 12, 9, 8, "#c4cce4");
      disc(11, 11, 9, 7, "#f4f8ff");
      disc(11, 11, 8, 6, "#3c98dc");
      disc(11, 12, 7, 5, "#68c4f4");
    });
    const right = f < 24;
    const u = (f % 24) / 23, e = u * u * (3 - 2 * u);
    const x = Math.round(right ? 6 + e * 3 : 9 - e * 3);
    const dir = right ? 1 : -1;
    const tail = right ? x : x + 8;
    ["#ff7ab0", "#ffd83c", "#70e870", "#b080ff"].forEach((c, i) => {
      const tx = tail - dir * (i + (f % 4 < 2 ? 0 : 1));
      const h = Math.min(3, 1 + (i >> 0));
      for (const y of [12 - h, 12 + h]) if (tx >= 4 && tx <= 18) px(tx, y, c);
      if (tx >= 4 && tx <= 18 && i < 2) px(tx, 12, "#ffffff");
    });
    const rows = ["....W....", "...WWr...", "..WWWrr..", "r..WWr..r", "rrrrrrrrr", ".RRRRRRR.", "..RRRRR.."];
    part(() => art(x, 7 + (f % 12 < 6 ? 0 : 1), rows, { r: "#e8262c", R: "#a8142c", W: "#ff8a7c" }));
    if (f % 24 < 8) { dot(15, 7, "#ffffff"); dot(16, 8, "#ffffff"); }
    if (f % 24 >= 12 && f % 24 < 20) { dot(6, 15, "#ffffff"); dot(7, 16, "#ffffff"); }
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
return marangoni_soap_boat_8bit;
},
function(){
const walrus_ivory_tusks_8bit = (() => {
  // セイウチの二本牙　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.floor((rx + 0.4) * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2)));
      for (let x = -w; x <= w; x++) px(cx + x, cy + y, c);
    }
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const tw = f % 16 < 8 && f % 2 ? 1 : 0;
    for (const s of [-1, 1]) {
      part(() => {
        for (let y = 9; y <= 20; y++) {
          const t = (y - 9) / 11;
          const cx = Math.round(11 + s * (3.2 + t * 2.2 - t * t * 0.6));
          const w = y < 15 ? 3 : y < 19 ? 2 : 1;
          for (let i = 0; i < w; i++) {
            const x = cx + (s < 0 ? i - 1 : 1 - i);
            px(x, y, i === 0 ? (s < 0 ? "#ffffff" : "#d8b878") : i === 1 ? "#fff0c4" : "#d8b878");
          }
          const sh = 9 + (f % 24) / 2;
          if (Math.abs(y - sh) < 1) px(cx, y, "#ffffff");
        }
      });
    }
    part(() => {
      disc(7, 8, 4, 4, "#b87858");
      disc(15, 8, 4, 4, "#a86848");
      rect(8, 3, 7, 5, "#c08060");
      disc(6, 7, 2, 2, "#d49874");
    });
    part(() => { rect(9, 3, 5, 2, "#5c3044"); rect(10, 5, 3, 1, "#5c3044"); px(10, 3, "#a86880"); });
    for (let y = 6; y <= 12; y++) px(11, y, "#6a3830");
    for (const [x, y] of [[5, 8], [7, 9], [9, 8], [6, 11], [8, 11], [13, 8], [15, 9], [17, 8], [14, 11], [16, 11]]) {
      px(x, y, "#5c2c24");
      px(x, y + 1, "#fbe4c0");
    }
    [[3, 8, -1], [3, 11, -1], [19, 8, 1], [19, 11, 1]].forEach(([x, y, s], i) => {
      const k = i % 2 ? tw : 1 - tw;
      dot(x, y + k, "#f0d0a0"); dot(x + s, y + k + (k ? 0 : 1), "#c89870");
    });
    if (f >= 24 && f < 32) { dot(19, 17, "#ffc828"); dot(19, 16, "#ffc828"); dot(19, 18, "#ffc828"); dot(20, 17, "#ffc828"); dot(18, 17, "#ffc828"); }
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
return walrus_ivory_tusks_8bit;
},
function(){
const medicine_dropper_amber_8bit = (() => {
  // 遮光薬瓶とスポイト　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(5, 8, 5, 3, "#c46c18");
      rect(4, 8, 7, 1, "#f0a848");
      rect(3, 11, 9, 10, "#b05c10");
      rect(3, 11, 2, 10, "#e8942c");
      rect(10, 11, 2, 10, "#6c300c");
      rect(4, 14, 7, 5, "#fff4dc");
      rect(10, 14, 1, 5, "#d8c4a0");
      rect(5, 15, 3, 1, "#38a0c8"); rect(5, 17, 5, 1, "#8c7c90");
    });
    px(5, 12, "#ffd890"); px(5, 13, "#ffd890");
    const t = f % 24;
    const squeeze = t >= 4 && t < 12 ? 1 : 0;
    part(() => {
      rect(15, 2 + squeeze, 2, 1, "#3c3450");
      rect(14 - squeeze, 3 + squeeze, 4 + squeeze * 2, 3 - squeeze, "#3c3450");
      rect(15, 6, 2, 1, "#3c3450");
      px(14, 3 + squeeze, "#b0a8d0"); px(14, 4, "#8a80a8");
      rect(13, 7, 6, 2, "#585070");
    });
    part(() => {
      rect(14, 9, 4, 5, "#d8f0fc");
      rect(15, 14, 2, 2, "#a8d4ec");
      rect(15, 11, 2, 3, "#e89c30");
      px(14, 9, "#ffffff"); px(14, 10, "#ffffff");
    });
    for (const y of [10, 12]) { px(16, y, "#46608c"); px(17, y, "#46608c"); }
    if (t >= 4 && t < 10) { px(15, 16, "#d8f8ff"); px(16, 16, "#70c8f0"); }
    else if (t >= 10 && t < 14) part(() => { rect(15, 16, 2, 2, "#8cd8f8"); px(15, 16, "#ffffff"); });
    else if (t >= 14 && t < 18) {
      const y = 17 + (t - 14);
      part(() => { rect(15, Math.min(19, y), 2, 2, "#8cd8f8"); px(15, Math.min(19, y), "#ffffff"); });
    } else if (t >= 18 && t < 22) {
      const s = t < 20 ? 1 : 2;
      dot(15 - s, 20, "#58b8e8"); dot(16 + s, 20, "#58b8e8"); dot(15 - s, 19, "#a8e4ff"); dot(16 + s, 19, "#a8e4ff");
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
return medicine_dropper_amber_8bit;
},
function(){
const tram_ticket_punch_box_8bit = (() => {
  // 切符刻印スタンド　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(10, 13, 3, 7, "#4c4864");
      rect(10, 13, 1, 7, "#8884a4");
      rect(7, 19, 9, 2, "#38344c");
      rect(7, 19, 9, 1, "#706c8c");
    });
    part(() => {
      for (let y = 2; y <= 14; y++) {
        const inset = y === 2 || y === 14 ? 2 : y === 3 || y === 13 ? 1 : 0;
        for (let x = 5 + inset; x <= 17 - inset; x++) px(x, y, x >= 15 || y >= 13 ? "#d89008" : x <= 6 || y <= 3 ? "#fff070" : "#ffcc14");
      }
    });
    rect(8, 4, 7, 2, "#fff8c0");
    px(10, 4, "#e42c3c"); px(11, 4, "#e42c3c"); px(12, 4, "#e42c3c"); px(11, 5, "#e42c3c");
    const t = f % 24;
    const hit = t >= 10 && t < 16;
    rect(7, 7, 9, 3, "#251728");
    rect(8, 8, 7, 1, hit ? "#b0ff90" : "#20a848");
    if (hit) { px(7, 8, "#48e060"); px(15, 8, "#48e060"); }
    const y = t < 10 ? 10 - Math.floor(t / 5) : t < 16 ? 8 : 8 + Math.floor((t - 14) / 3);
    part(() => {
      const top = Math.max(9, y);
      rect(9, top, 5, Math.min(16, y + 6) - top, "#ffffff");
      px(13, top, "#c8d0e8"); px(13, top + 1, "#c8d0e8");
      rect(10, top + 2, 3, 1, "#e4505c");
    });
    if (t >= 10 && t < 14) { dot(3, 7, "#38c850"); dot(2, 6, "#38c850"); dot(19, 7, "#38c850"); dot(20, 6, "#38c850"); }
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
return tram_ticket_punch_box_8bit;
},
function(){
const waterfall_plunge_ledge_8bit = (() => {
  // 滝裏の岩棚通路　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.floor((rx + 0.4) * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2)));
      for (let x = -w; x <= w; x++) px(cx + x, cy + y, c);
    }
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    top.forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      for (let y = 3; y <= 20; y++) {
        const inset = y < 4 ? 3 : y < 6 ? 1 : 0;
        for (let x = 2 + inset; x <= 20 - inset; x++) {
          px(x, y, (x * 3 + y * 5) % 11 < 3 ? "#5c6078" : x > 16 ? "#3c3c54" : "#4a4c66");
        }
      }
      disc(11, 13, 7, 6, "#1c1c38");
      rect(4, 13, 15, 6, "#1c1c38");
      // 奥の岩棚
      rect(3, 15, 17, 2, "#a89478");
      rect(3, 15, 17, 1, "#e0cca0");
      rect(3, 17, 17, 1, "#6c5c58");
    });
    part(() => {
      rect(3, 2, 17, 2, "#48b040");
      rect(5, 2, 5, 1, "#90e060");
      for (const [x, h] of [[2, 3], [3, 1], [5, 2], [17, 2], [19, 1], [20, 4]]) rect(x, 3, 1, h, "#2c8438");
    });
    for (let x = 7; x <= 15; x++) {
      const phase = [0, 5, 2, 7, 3, 1, 6, 4, 2][x - 7];
      for (let y = 4; y <= 18; y++) {
        const k = (y - Math.floor(f * 2 / 3) + phase + 64) % 8;
        const thin = x === 9 || x === 13;
        if (thin && k >= 3) continue;
        if (!thin && k === 7 && y > 7) continue;
        px(x, y, y === 4 ? "#e8fbff" : k < 3 ? "#ffffff" : k < 5 ? "#b0e8fc" : "#60bcec");
      }
    }
    for (let x = 4; x <= 18; x++) {
      const h = Math.round((wave(f, 12, x * 1.7) + 1) * 0.5);
      px(x, 19, "#ffffff"); px(x, 20, x % 3 ? "#90d8f8" : "#48a8e0");
      if (h && x > 5 && x < 17) px(x, 18, "#ffffff");
    }
    for (const [x, o] of [[5, 0], [17, 6]]) {
      const t = (f + o) % 12;
      if (t < 8) dot(x + (x < 11 ? -(t >> 2) : t >> 2), 17 - (t >> 1), "#d8f6ff");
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
return waterfall_plunge_ledge_8bit;
}
]);
