window.pixelBatch("8371-8bit",[
function(){
const table_skittles_pendulum_8bit = (() => {
  // 吊り球でピンを倒す卓上ゲーム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e1410";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 盤
    rect(3, 16, 18, 3, "#2c9a50");
    rect(3, 16, 18, 1, "#52c870");
    rect(3, 19, 18, 2, "#b8702c");
    rect(3, 19, 18, 1, "#e8a450");
    // 真鍮柱と腕
    rect(3, 3, 2, 14, "#f0b830");
    rect(3, 3, 1, 14, "#ffe480");
    rect(5, 3, 8, 1, "#d89820");
    rect(3, 2, 2, 2, "#ffe480");
    // 弧を描く吊り球
    const a = f / N * Math.PI * 2;
    const bx = Math.round(12 + Math.cos(a) * 5), by = Math.round(9.5 + Math.sin(a) * 1.5);
    // 小ピン
    const pin = (x, y, hit) => {
      if (hit) {
        rect(x - 1, y + 3, 4, 2, "#fff4d8");
        rect(x + 1, y + 3, 1, 2, "#e03838");
        return;
      }
      px(x, y, "#fff4d8");
      rect(x, y + 1, 2, 1, "#e03838");
      rect(x, y + 2, 2, 3, "#fff4d8");
      px(x + 1, y, "#e8cca0");
      rect(x + 1, y + 2, 1, 3, "#e8cca0");
    };
    const knocked = f >= 4 && f < 22;
    pin(8, 12, false);
    pin(13, 12, false);
    pin(18, 12, knocked);
    line(12, 4, bx, by - 2, "#8a7a80");
    oval(bx, by, 2, 2, "#c87830");
    px(bx - 1, by - 1, "#ffe0a0"); px(bx + 1, by + 1, "#8a4a18");
    pin(10, 14, false);
    pin(15, 14, false);
    if (knocked && f < 10) { dot(20, 13, "#ffd23a"); dot(19, 10, "#ffd23a"); dot(17, 11, "#ffd23a"); }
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
return table_skittles_pendulum_8bit;
},
function(){
const electric_window_vac_squeegee_8bit = (() => {
  // 水滴を吸う電動窓水切り器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 黒いゴムブレード
    rect(3, 7, 18, 2, "#3a3450");
    rect(3, 7, 18, 1, "#6c6488");
    // 吸い込み口
    rect(4, 9, 16, 1, "#ffe458");
    rect(6, 10, 12, 1, "#ffc81e");
    rect(8, 11, 8, 1, "#e89c10");
    // 本体タンク
    rect(8, 12, 8, 4, "#ffd21e");
    rect(8, 12, 2, 4, "#fff07a");
    rect(14, 12, 2, 4, "#e89c10");
    rect(11, 13, 3, 2, "#9ce4ff");
    px(11, 13, "#ffffff");
    // 握り
    rect(10, 16, 4, 5, "#2e2a3e");
    rect(10, 16, 1, 5, "#625a80");
    rect(12, 17, 2, 2, "#ffd21e");
    px(12, 12, f % 16 < 8 ? "#50ff80" : "#1a8a4a");
    // 吸い込まれる水滴
    [[5, 0], [9, 9], [14, 4], [18, 14]].forEach(([x, o]) => {
      const p = (f + o) % 24;
      if (p >= 18) return;
      const y = 3 + Math.floor(p * p / 80);
      if (y > 6) return;
      dot(x, y, "#58c8ff");
      if (y > 3) dot(x, y - 1, "#2a88e8");
      if (p < 11) { dot(x - 1, y, "#2a88e8"); dot(x + 1, y, "#2a88e8"); dot(x, y + 1, "#2a88e8"); dot(x, y - 1, "#2a88e8"); dot(x, y, "#d8f6ff"); }
    });
    if (f % 6 < 3) { dot(3, 5, "#9ce4ff"); dot(20, 5, "#9ce4ff"); }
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
return electric_window_vac_squeegee_8bit;
},
function(){
const magnetic_board_eraser_8bit = (() => {
  // 磁石でくっつく青いボード消し　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14204a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = wave(f, 2);
    const x = 5 + Math.round(s * 2), y = 7 + Math.round(s * s * 2) - 1;
    // 青い丸ケース
    rect(x + 2, y, 10, 1, "#8cd0ff");
    rect(x + 1, y + 1, 12, 2, "#4aa8ff");
    rect(x, y + 3, 14, 5, "#1e78f0");
    rect(x, y + 7, 14, 1, "#1450b8");
    rect(x + 2, y + 1, 6, 1, "#c4ecff");
    rect(x + 1, y + 3, 2, 3, "#62baff");
    // 磁石マーク
    art(x + 4, y + 2, [".rrrr.", "rr..rr", "rr..rr", "ww..ww"], { r: "#ff4a58", w: "#ffffff" });
    // 濃灰のフェルト
    rect(x, y + 8, 14, 3, "#585868");
    rect(x, y + 8, 14, 1, "#8a8a9c");
    for (let i = 1; i < 14; i += 3) px(x + i, y + 10, "#3c3c4c");
    // チョーク粉
    for (let i = 0; i < 6; i++) {
      const p = (f + i * 4) % 24;
      const side = i % 2 ? 1 : -1;
      dot(11.5 + side * (5.5 + p / 8), 20 - (p % 12) / 4 - (i % 3 === 0 ? 1 : 0), p < 12 ? "#ffffff" : "#a8b4d0");
    }
    const q = f % 12;
    for (let i = 0; i < 3; i++) dot(6 + i * 5 + (q < 6 ? 0 : 1), 20, "#a8b4d0");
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
return magnetic_board_eraser_8bit;
},
function(){
const vintage_listening_booth_8bit = (() => {
  // 円筒フードの試聴ブース椅子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1c30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 丸い音響フード
    const half = [4, 7, 8, 9, 9];
    half.forEach((w, j) => {
      rect(12 - w, 2 + j, w * 2, 1, "#f8e8c0");
      rect(12 - w, 2 + j, 2, 1, "#fff8e0");
      rect(10 + w, 2 + j, 2, 1, "#c8ac80");
    });
    rect(5, 7, 14, 2, "#7a5848");
    rect(7, 7, 10, 1, "#4e342e");
    // 支柱
    rect(20, 6, 1, 11, "#b8c4d8");
    // 青い一人掛け椅子
    rect(7, 11, 10, 6, "#2a78e0");
    rect(8, 10, 8, 1, "#62b0ff");
    for (let x = 9; x < 16; x += 3) rect(x, 11, 1, 5, "#1c58b8");
    rect(4, 14, 3, 4, "#62b0ff");
    rect(17, 14, 3, 4, "#2a78e0");
    rect(7, 16, 10, 2, "#8cc8ff");
    rect(5, 18, 14, 1, "#1c4a9c");
    rect(11, 19, 2, 1, "#b8c4d8");
    rect(7, 20, 10, 1, "#dce4f4");
    // 弾んで消える音符
    for (let i = 0; i < 2; i++) {
      const p = (f + i * 24) % 48;
      if (p > 40) continue;
      const x = i ? 14 : 8;
      const y = 13 - Math.floor(p / 10) - Math.round(Math.abs(Math.sin(p * Math.PI / 10)));
      const c = i ? "#ff78b0" : "#ffe23a";
      dot(x, y, c); dot(x - 1, y, c); dot(x, y - 1, c); dot(x, y - 2, c); dot(x + 1, y - 2, c);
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
return vintage_listening_booth_8bit;
},
function(){
const digital_wall_stud_finder_8bit = (() => {
  // 壁裏の柱を探す下地探知機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1a20";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = wave(f, 1);
    const dx = Math.round(s * 2);
    const hit = Math.abs(s) < 0.45;
    const x = 5 + dx;
    // 黄色い流線型ボディ
    const rows = [[3, 8], [2, 10], [1, 12], [0, 14], [0, 14], [0, 14], [0, 14], [0, 14], [1, 12], [1, 12], [2, 10], [2, 10], [1, 12], [1, 12], [1, 12], [1, 12], [2, 10], [3, 8]];
    rows.forEach(([o, w], j) => {
      rect(x + o, 3 + j, w, 1, "#ffc81e");
      rect(x + o, 3 + j, 2, 1, "#fff07a");
      rect(x + o + w - 2, 3 + j, 2, 1, "#d88a10");
    });
    // アーチ型検知ランプ
    rect(x + 2, 5, 10, 6, "#32283e");
    rect(x + 3, 4, 8, 1, "#32283e");
    art(x + 3, 5, ["..rrrr..", ".r....r.", "r......r"], { r: hit ? "#ff5060" : f % 8 < 4 ? "#ff5060" : "#8a2838" });
    art(x + 5, 7, [".gg.", "g..g"], { g: hit ? "#50ff70" : "#1a6a3a" });
    rect(x + 6, 9, 2, 1, hit ? "#c8ffc8" : "#2a7a46");
    // 表示窓とボタン
    rect(x + 3, 12, 8, 3, "#b8f0c0");
    for (let i = 0; i < 4; i++) {
      const h = hit ? [1, 2, 3, 2][i] : 1;
      rect(x + 4 + i * 2, 15 - h, 1, h, "#1a7a48");
    }
    rect(x + 5, 16, 4, 3, "#4a4060");
    rect(x + 5, 16, 2, 1, "#8a80a8");
    if (hit) { dot(x + 1, 2, "#50e070"); dot(x + 12, 2, "#50e070"); dot(x + 6, 1, "#50e070"); dot(x + 7, 1, "#50e070"); }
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
return digital_wall_stud_finder_8bit;
},
function(){
const sidewalk_cellar_hatch_8bit = (() => {
  // 地下倉庫の鉄扉　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 石畳の土台
  rect(2, 15, 19, 5, "#b3a79a");
  rect(2, 18, 19, 2, "#837669");
  [5, 10, 15].forEach(x => rect(x, 16, 1, 2, "#6a5e56"));
  [3, 8, 13, 18].forEach(x => rect(x, 18, 1, 2, "#564c48"));
  rect(2, 15, 19, 1, "#d8cdbc");
  const lift = 2 + Math.round(pulse(f, 6, 18, 30, 42) * 2);
  // 斜めにせり出した両開き扉（右扉の中央側が持ち上がる）
  for (let x = 3; x <= 19; x++) {
    const top = x < 5 || x > 17 ? 7 + (x === 3 || x === 19 ? 2 : 0) : 5;
    const up = x > 11 ? Math.round(lift * (19 - x) / 7) : 0;
    for (let y = top; y <= 15; y++) {
      let c = y === top ? "#d3daea" : y < 9 ? "#97a0ba" : y < 13 ? "#787f9c" : "#5a5f7c";
      if (y === 10 || y === 14) c = y === 10 ? "#5a5f7c" : "#444765";
      px(x, y - up, c);
    }
    for (let k = 0; k < up; k++) px(x, 15 - k, k === 0 ? "#ffd34d" : k === 1 ? "#ff9d2e" : "#a3461f");
  }
  line(11, 5, 11, 15, K);
  [[5, 7], [17, 7], [5, 12], [17, 12]].forEach(([x, y]) => px(x, y - (x > 11 ? Math.round(lift * (19 - x) / 7) : 0), "#eef1fa"));
  // 真鍮の引き輪
  const s = Math.round(wave(f, 24) * 0.6);
  px(8, 8, "#fff0a0");
  art(6 + s, 9, [".GGG.", "G...g", "G...g", ".ggg."], { G: "#ffc933", g: "#b97a14" });
  if (lift > 1) {
    const r = f % 8;
    dot(14, 12 - lift - r / 2, "#ffb52e");
    dot(17, 6 - (r + 4) % 8 / 2, "#ffcf4a");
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
return sidewalk_cellar_hatch_8bit;
},
function(){
const cymatics_water_dish_8bit = (() => {
  // 水面の振動紋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const buzz = f % 4 < 2 ? 0 : 1;
  // 振動スピーカー
  rect(4, 12, 15, 8, "#3b3552");
  rect(4, 12, 15, 1, "#6c6590");
  rect(5, 19, 13, 1, "#2e2942");
  ell(11, 16, 3.4, 2.4, "#161022");
  ell(11, 16, 1.3, 1, buzz ? "#8d86b4" : "#625b86");
  [5, 6, 16, 17].forEach(x => [15, 17].forEach(y => px(x, y, "#8d86b4")));
  // 浅水盤
  ell(11, 8, 9.2, 5.6, "#8e9abb");
  ell(11, 8.8, 9, 4.8, "#656d91");
  ell(11, 7.6, 9, 5, "#e3eaf8");
  ell(11, 7.8, 7.6, 3.9, "#1668c8");
  const beat = (wave(f, 16) + 1) / 2;
  for (let y = 4; y <= 12; y++) {
    for (let x = 3; x <= 19; x++) {
      const dx = (x - 11) / 7.6, dy = (y - 7.8) / 3.9;
      const r = Math.hypot(dx, dy);
      if (r > 1) continue;
      const a = Math.atan2(dy, dx);
      const petal = 0.3 + (0.35 + 0.3 * beat) * Math.pow(Math.abs(Math.cos(a * 3)), 3);
      if (r < 0.2) px(x, y, "#ffffff");
      else if (r < petal) px(x, y, "#8ef0ff");
      else if (Math.abs(r - (0.55 + (f % 16) / 36)) < 0.1) px(x, y, "#3fb4f0");
    }
  }
  if (buzz) { dot(2, 15, "#7a74a0"); dot(2, 17, "#7a74a0"); dot(20, 16, "#7a74a0"); dot(20, 18, "#7a74a0"); }
  if (f % 16 < 6) { dot(5, 2, "#35b8ff"); dot(17, 2, "#35b8ff"); }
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
return cymatics_water_dish_8bit;
},
function(){
const river_pothole_whirlpool_8bit = (() => {
  // 渓流の甌穴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  ell(11, 13, 9.2, 7, "#565064");
  ell(11, 11, 9.2, 7, "#8d8899");
  ell(9, 8.5, 6.5, 4, "#b9b5c4");
  ell(11, 11, 7.2, 5.2, "#3b3448");
  ell(11, 11.6, 6.4, 4.4, "#1767a8");
  // 渦
  const spin = f / 24 * Math.PI * 2;
  for (let y = 7; y <= 16; y++) {
    for (let x = 4; x <= 18; x++) {
      const dx = (x - 11) / 6.4, dy = (y - 11.6) / 4.4;
      const r = Math.hypot(dx, dy);
      if (r > 1) continue;
      const v = Math.cos(2 * (Math.atan2(dy, dx) - spin) + r * 7);
      if (v > 0.6) px(x, y, "#c8f4ff");
      else if (v > -0.1) px(x, y, "#3eb0dc");
    }
  }
  px(11, 12, "#0d3f70");
  [0, 2.6].forEach((ph, i) => {
    const a = f / 48 * Math.PI * 4 + ph;
    const x = Math.round(11 + Math.cos(a) * 3.6), y = Math.round(11.5 + Math.sin(a) * 2.2);
    rect(x, y, 2, 2, i ? "#a5643c" : "#e0a85a");
    px(x, y, "#ffe0a8");
  });
  // 苔と泡
  rect(17, 7, 3, 1, "#6cbf4a"); px(18, 6, "#9ce066"); px(3, 14, "#6cbf4a"); px(4, 15, "#4c9a38");
  for (let i = 0; i < 3; i++) {
    const a = spin + i * 2.1;
    dot(11 + Math.cos(a) * 5, 11.6 + Math.sin(a) * 3.3, "#ffffff");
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
return river_pothole_whirlpool_8bit;
},
function(){
const bg_tea_house_moon_window_8bit = (() => {
  // 茶室の丸窓と月　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  rect(2, 2, 19, 19, "#c99a66");
  rect(2, 2, 19, 1, "#7c5236");
  rect(2, 3, 2, 15, "#fff0d2");
  [6, 10, 14].forEach(y => rect(2, y, 2, 1, "#a98a68"));
  rect(4, 2, 1, 16, "#6a432c");
  ell(12, 10, 7.6, 7.6, "#4a2c24");
  ell(12, 10, 6.6, 6.6, "#2c2868");
  ell(12, 13, 5, 3.4, "#453c8c");
  // 満月
  ell(11, 9, 3.2, 3.2, "#ffc83a");
  ell(10.5, 8.5, 2, 2, "#ffe680");
  px(12, 10, "#f0a028");
  const glint = wave(f, 48) > 0;
  px(7, 12, glint ? "#ffffff" : "#8f86d0"); px(17, 12, glint ? "#8f86d0" : "#ffffff");
  // 紅葉の枝
  line(18, 5, 13, 4, "#5a2e22"); line(15, 4, 16, 8, "#5a2e22");
  const sw = Math.round(wave(f, 24) * 0.6);
  [[13, 4], [16, 8], [17, 5]].forEach(([x, y], i) => {
    const d = i === 1 ? sw : 0;
    rect(x - 1 + d, y, 3, 1, "#e5302a"); rect(x + d, y - 1, 1, 3, "#e5302a"); px(x + d, y, "#ff8a3a");
  });
  // 舞い落ちる葉
  [[15, 0], [8, 16], [17, 32]].forEach(([x, off]) => {
    const t = (f + off) % 48;
    const lx = x - Math.round(t / 12) + Math.round(wave(t, 16)), ly = 5 + Math.floor(t / 4.4);
    if (ly < 16) { px(lx, ly, "#ff5a30"); px(lx + 1, ly, "#c8202a"); }
  });
  // 畳と花入れ
  rect(2, 18, 19, 3, "#9fae52");
  rect(2, 18, 19, 1, "#4a2c24");
  rect(11, 19, 1, 2, "#6e7c34");
  rect(17, 15, 2, 3, "#2f8f8a"); px(17, 15, "#7fd8c8"); px(18, 14, "#e5302a");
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
return bg_tea_house_moon_window_8bit;
},
function(){
const ui_enchant_rune_anvil_8bit = (() => {
  // 属性付与の金床　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は 2〜20 に描き、外周の暗色アウトライン込みで端から1px以上空ける
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 湯気や光の粒はアウトラインを付けずに重ねる
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c, core) {
    dot(x, y, core || c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 金床
  rect(5, 13, 15, 3, "#aeb9d4");
  rect(5, 13, 15, 1, "#f2f6ff");
  rect(3, 13, 2, 2, "#aeb9d4"); px(2, 13, "#dfe6f8"); px(3, 13, "#dfe6f8");
  rect(8, 16, 7, 2, "#6c7598");
  rect(6, 18, 11, 2, "#8b95b6");
  rect(6, 18, 11, 1, "#c6cee4");
  const glow = f % 16 < 8 ? "#7ff4ff" : "#26b4f0";
  [8, 11, 14].forEach((x, i) => { px(x, 14, glow); px(x, 15, i === 1 ? glow : "#6c7598"); px(x + 1, 15 - (i % 2), glow); });
  // 浮遊結晶
  const b = Math.round(wave(f, 48));
  art(8, 3 + b, [
    "...L...",
    "..LLM..",
    ".LWLMM.",
    "LWLLMMD",
    ".LLMMD.",
    "..LMD..",
    "...D..."
  ], { L: "#62d8ff", W: "#ffffff", M: "#1f8ff0", D: "#1650b8" });
  // 巡る星粒
  for (let i = 0; i < 3; i++) {
    const a = f / 48 * Math.PI * 2 + i * Math.PI * 2 / 3;
    spark(11 + Math.cos(a) * 7.5, 7 + Math.sin(a) * 3.5, 1, "#f5a800", "#fff6b0");
  }
  for (let i = 0; i < 3; i++) {
    const t = (f + i * 8) % 24;
    if (t < 12) dot([6, 16, 9][i] + (t > 6 ? (i === 1 ? 1 : -1) : 0), 12 - t / 3, t < 6 ? "#1f8ff0" : "#62d8ff");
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
return ui_enchant_rune_anvil_8bit;
}
]);
