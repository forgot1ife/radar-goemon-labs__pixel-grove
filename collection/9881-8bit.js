window.pixelBatch("9881-8bit",[
function(){
const furn_curtain_blue_8bit = (() => {
  // 水色の窓カーテン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f2a55";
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
    const a = f / 24 * Math.PI * 2;
    const inner = [11, 11, 10, 10, 9, 8, 7, 6, 6, 6, 7, 7, 8, 8, 9, 9];
    const pal = { L: "#dcf4ff", M: "#96d2f8", D: "#5ca4e0", d: "#3a72bc" };
    for (let side = 0; side < 2; side++) {
      for (let j = 0; j < 16; j++) {
        const y = 5 + j, out = j < 11 ? 4 : 3;
        const sway = j >= 10 ? Math.round(Math.sin(a - (j - 10) * 0.55 + side * 1.6) * (j - 9) / 4) : 0;
        const end = inner[j] + sway;
        for (let x = out; x <= end; x++) {
          // 裾は波の谷だけ1段短くする
          if (j === 15 && Math.sin(x * 1.5 - a * 2 + side * 2) < -0.2) continue;
          const k = x - out + (j >= 13 ? sway + 8 : 0);
          const ink = x === end ? (j < 2 ? "d" : "D") : "MLMDLLMD"[k % 8];
          px(side ? 23 - x : x, y, pal[ink]);
        }
      }
      // 金色のタッセル
      const m = x => side ? 23 - x : x;
      px(m(4), 13, "#ffc832"); px(m(5), 13, "#fff09a"); px(m(6), 13, "#ffc832");
      px(m(6), 14, "#d8920f"); px(m(6), 15, "#ffc832");
    }
    // 白いレールと飾り玉
    rect(5, 3, 14, 1, "#ffffff");
    rect(5, 4, 14, 1, "#b4bfda");
    for (const x of [3, 19]) { rect(x, 2, 2, 3, "#ffffff"); px(x + 1, 4, "#b4bfda"); }
    for (const x of [6, 9, 14, 17]) px(x, 4, "#f2b632");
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
return furn_curtain_blue_8bit;
},
function(){
const furn_wall_mirror_round_8bit = (() => {
  // 丸い壁掛け鏡　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3a2030";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 9) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 8) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
    else dot(x, y, c);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const cx = 11.5, cy = 13, sweep = 12 + f * 1.15;
    for (let y = 3; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r > 7.9) continue;
        let c;
        if (r > 6.1) c = dx + dy < -6 ? "#fff3a4" : dx + dy > 6 ? "#c27c0e" : "#f8c42c";
        else if (r > 5.1) c = "#8c5208";
        else {
          c = dy < -1.5 ? "#c9ecff" : dy < 2.5 ? "#9fd6f7" : "#78b8e8";
          const k = x + y - sweep;
          if (k >= 0 && k < 2.5) c = "#ffffff";
          else if (k >= 3.5 && k < 4.6) c = "#eefbff";
        }
        px(x, y, c);
      }
    }
    px(8, 12, "#ffffff"); px(8, 11, "#ffffff"); px(9, 10, "#ffffff");
    // 吊り金具
    for (const [x, y] of [[10, 3], [9, 4], [8, 5], [13, 3], [14, 4], [15, 5]]) dot(x, y, "#9c6414");
    rect(11, 2, 2, 2, "#dce4f8"); px(11, 2, "#ffffff");
    spark(18, 7, (f % 48) - 26, "#ffb820");
    spark(4, 19, (f % 48) - 37, "#ffb820");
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
return furn_wall_mirror_round_8bit;
},
function(){
const app_fridge_white_8bit = (() => {
  // 白い大型冷蔵庫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#262848";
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
  function spark(x, y, t, c) {
    if (t < 0 || t > 9) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 8) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
    else dot(x, y, c);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sweep = f * 1.4 - 3;
    rect(6, 2, 13, 1, "#ffffff");
    rect(5, 3, 12, 17, "#dfe7fb");
    rect(17, 3, 2, 16, "#a6b4da");
    rect(18, 3, 1, 16, "#8c9ac4");
    // 扉を斜めに走る光沢
    for (let y = 3; y <= 19; y++) {
      for (let x = 5; x <= 16; x++) {
        const k = x + y * 0.6 - sweep;
        if (k >= 0 && k < 2.4) px(x, y, "#ffffff");
        else if (k >= 3.4 && k < 4.4) px(x, y, "#f4f8ff");
      }
    }
    for (const y of [11, 15]) { rect(5, y, 12, 1, "#6e7aa6"); rect(17, y, 2, 1, "#545e88"); }
    rect(14, 4, 1, 6, "#8290b4"); px(14, 4, "#c8d2ea"); rect(15, 5, 1, 5, "#bcc6e4");
    for (const y of [13, 17]) { rect(8, y, 7, 1, "#8290b4"); px(8, y, "#c8d2ea"); }
    // メモとマグネット
    rect(7, 4, 4, 4, "#ffe264");
    rect(8, 5, 2, 1, "#c88c18"); rect(8, 6, 2, 1, "#c88c18");
    px(10, 7, f % 24 < 6 ? "#fff8c8" : "#d8a020");
    px(8, 3, "#ff4060"); px(9, 3, "#ff4060");
    art(10, 8, ["h.h", "hhh", ".h."], { h: "#ff5c8c" });
    rect(6, 20, 2, 1, "#4c4a6e"); rect(15, 20, 2, 1, "#4c4a6e");
    spark(20, 4, (f % 48) - 24, "#48b8f0");
    spark(3, 16, (f % 48) - 36, "#48b8f0");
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
return app_fridge_white_8bit;
},
function(){
const app_washer_top_8bit = (() => {
  // 縦型洗濯機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c2552";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(6, 2, 12, 3, "#eef3ff"); rect(6, 2, 12, 1, "#ffffff");
    rect(8, 3, 3, 1, "#344474");
    px(13, 3, "#ff5468"); px(15, 3, f % 16 < 8 ? "#ffc420" : "#a07820");
    rect(4, 5, 16, 8, "#dbe4fa");
    rect(4, 5, 1, 8, "#ffffff"); rect(19, 5, 1, 8, "#aebae0");
    // 渦を巻く洗濯水
    const cx = 11.5, cy = 8.5;
    for (let y = 5; y <= 12; y++) {
      for (let x = 4; x <= 19; x++) {
        const nx = (x - cx) / 6.6, ny = (y - cy) / 3.3, r = Math.hypot(nx, ny);
        if (r <= 1) {
          const v = Math.sin(Math.atan2(ny, nx) * 2 + r * 4.6 - f * Math.PI / 6);
          px(x, y, v > 0.62 ? "#ffffff" : v > -0.1 ? "#52c6f8" : "#1c72cc");
        } else if (r <= 1.22) px(x, y, y < cy ? "#6c80b8" : "#8ea2d4");
      }
    }
    rect(4, 13, 16, 7, "#eef2ff");
    rect(4, 13, 16, 1, "#b2bee4");
    rect(4, 15, 16, 1, "#48a0f0");
    rect(18, 13, 2, 7, "#b0bce2"); rect(18, 15, 2, 1, "#2c70c0");
    rect(5, 14, 1, 6, "#ffffff");
    rect(9, 17, 6, 2, "#a8d4ff"); rect(10, 17, 3, 1, "#e0f2ff");
    rect(5, 20, 3, 1, "#46466a"); rect(16, 20, 3, 1, "#46466a");
    // 弾ける泡
    for (const [x, y, off] of [[3, 9, 0], [20, 9, 8], [20, 4, 16]]) {
      const p = (f + off) % 24, by = y - Math.floor(p / 10);
      if (p < 5) dot(x, by, "#48b0f0");
      else if (p < 18) { dot(x, by, "#ffffff"); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(x + i, by + j, "#3898e0"); }
      else if (p < 21) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, by + j, "#48b0f0");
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
return app_washer_top_8bit;
},
function(){
const app_microwave_black_8bit = (() => {
  // 黒い電子レンジ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#100c18";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(3, 6, 18, 13, "#474360");
    rect(3, 6, 18, 1, "#86809f");
    rect(3, 17, 18, 2, "#302c46");
    rect(4, 8, 12, 9, "#79749a");
    // 温かく光る庫内
    const bright = Math.sin(f * Math.PI / 8) > 0;
    for (let y = 9; y <= 15; y++) {
      for (let x = 5; x <= 14; x++) {
        const d = Math.hypot((x - 9.5) / 5, (y - 12) / 3.6);
        px(x, y, d < 0.6 ? (bright ? "#ffec8c" : "#ffd45c") : d < 1.05 ? "#ffaa2c" : "#ee7416");
      }
    }
    // 回る皿と料理
    const th = f * Math.PI / 12;
    rect(6, 14, 8, 1, "#ffffff"); rect(7, 15, 6, 1, "#c8d4f0");
    px(9.5 + Math.cos(th) * 3.4, Math.sin(th) > 0 ? 15 : 14, "#5888d8");
    const food = [[0, "#8c3c18", "#c46830"], [2.1, "#248a34", "#6cd04c"], [4.2, "#cc2430", "#ff7464"]];
    food.sort((a, b) => Math.sin(th + a[0]) - Math.sin(th + b[0]));
    for (const [o, base, hi] of food) {
      const x = Math.round(9 + Math.cos(th + o) * 2.6), y = Math.round(12.4 + Math.sin(th + o) * 0.7);
      rect(x, y, 2, 2, base); px(x, y, hi);
    }
    px(5, 10, "#fff8d0"); px(6, 9, "#fff8d0");
    // 操作パネル
    rect(16, 7, 1, 11, "#25213a");
    rect(17, 8, 3, 2, "#143830");
    px(17 + Math.floor(f / 8) % 3, 8, "#60ffac"); rect(17, 9, 3, 1, "#2cbc7c");
    rect(17, 11, 3, 3, "#c8cce0"); px(18, 12, "#6c6888");
    px(...[[18, 11], [19, 12], [18, 13], [17, 12]][Math.floor(f / 12) % 4], "#ff8420");
    rect(17, 15, 3, 1, "#9c98b8");
    rect(5, 19, 3, 1, "#211d30"); rect(16, 19, 3, 1, "#211d30");
    // 立ちのぼる熱
    [6, 10, 14].forEach((x, i) => {
      for (let k = 0; k < 3; k++) {
        if ((k - Math.floor(f / 4) + i + 16) % 4 === 3) continue;
        dot(x + Math.round(Math.sin((k + f / 4) * Math.PI / 2) * 0.7), 4 - k, k < 2 ? "#ff8a20" : "#ffb850");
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
return app_microwave_black_8bit;
},
function(){
const app_coffee_drip_8bit = (() => {
  // ドリップコーヒー機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#33102a";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(5, 3, 15, 6, "#de343c");
    rect(5, 3, 15, 1, "#ff8c74"); rect(5, 8, 15, 1, "#9a1830");
    rect(6, 4, 1, 4, "#ff6454");
    rect(15, 9, 5, 9, "#c22636"); rect(15, 9, 1, 9, "#841428"); rect(18, 10, 1, 7, "#e84c4c");
    rect(4, 18, 16, 3, "#de343c"); rect(4, 18, 16, 1, "#ff8c74"); rect(4, 20, 16, 1, "#9a1830");
    rect(8, 2, 6, 1, "#5c3458");
    // 丸い温度計
    rect(15, 4, 4, 3, "#fff6e4"); px(17, 5, "#4a2040");
    px(...[[16, 5], [16, 4], [17, 4], [16, 4]][Math.floor(f / 12) % 4], "#e83040");
    rect(8, 9, 4, 1, "#4a2844");
    // ガラスポット
    rect(6, 11, 3, 1, "#5c3458"); rect(11, 11, 3, 1, "#5c3458");
    rect(6, 12, 8, 1, "#d4efff");
    rect(5, 13, 10, 4, "#d4efff"); rect(6, 17, 8, 1, "#d4efff");
    rect(5, 15, 10, 2, "#6c2e10"); rect(6, 17, 8, 1, "#4c1c0c");
    for (let x = 5; x <= 14; x++) px(x, 14, Math.sin(x * 1.1 - f * Math.PI / 6) > 0.35 ? "#d4efff" : "#b4682c");
    rect(6, 13, 1, 3, "#ffffff");
    px(4, 12, "#5c3458"); rect(3, 13, 1, 3, "#5c3458"); px(4, 16, "#5c3458");
    // 一滴ずつ落ちる珈琲
    const d = f % 12;
    if (d < 10) {
      const y = 10 + Math.min(3, Math.floor(d / 3));
      dot(9, y, "#7c3408"); dot(10, y, "#a85418");
      if (d > 5) dot(9, y - 1, "#a85418");
    } else { dot(8, 14, "#f0c088"); dot(11, 14, "#f0c088"); }
    px(17, 19, f % 24 < 12 ? "#ffe438" : "#8c5c10"); px(16, 19, "#ffffff");
    // 湯気
    for (let k = 0; k < 8; k++) {
      if ((k - Math.floor(f / 2) + 48) % 6 >= 4) continue;
      dot(2 + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12) * 0.8), 10 - k, "#8c84ac");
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
return app_coffee_drip_8bit;
},
function(){
const app_rice_cooker_red_8bit = (() => {
  // 赤い炊飯器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#34102a";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const span = [[7, 16], [5, 18], [4, 19], [3, 20], [3, 20], [3, 20], [3, 20], [3, 20], [3, 20], [4, 19], [4, 19], [6, 17]];
    span.forEach(([a, b], j) => {
      const y = 8 + j;
      for (let x = a; x <= b; x++) {
        px(x, y, x <= a + 1 ? "#ff5848" : x >= b - 2 ? "#a80e2c" : "#e42434");
        if (y === 12) px(x, y, x >= b - 3 ? "#98a2c4" : "#eef2ff");
      }
    });
    px(6, 10, "#ffd8c8"); px(7, 9, "#ffd8c8"); px(8, 9, "#ffd8c8"); px(5, 11, "#ffd8c8");
    rect(10, 11, 4, 2, "#c4cce4"); rect(10, 11, 4, 1, "#ffffff");
    rect(7, 14, 10, 4, "#fff2d8"); rect(7, 17, 10, 1, "#dcc4a0");
    rect(8, 15, 4, 2, "#249468"); rect(9, 15, 2, 1, "#88f0b4");
    const on = f % 16 < 10;
    rect(14, 15, 2, 2, on ? "#ff1830" : "#8c2438");
    if (on) px(14, 15, "#ffd0a0");
    rect(10, 6, 4, 2, "#543050"); rect(10, 6, 4, 1, "#7c5478");
    rect(5, 20, 3, 1, "#46203c"); rect(16, 20, 3, 1, "#46203c");
    // ぽこぽこ昇る湯気
    for (let i = 2; i >= 0; i--) {
      const p = (f + i * 8) % 24;
      const x = 11 + Math.round(Math.sin(p * Math.PI / 10 + i * 2) * 1.5), y = 4 - Math.floor(p / 9);
      const body = p < 4 || p > 19 ? [[0, 0]] : [[0, 0], [1, 0], [0, -1], [1, -1]];
      if (p >= 8 && p < 16) body.push([-1, 0], [2, 0]);
      const has = (u, v) => body.some(([m, n]) => m === u && n === v);
      for (const [u, v] of body) {
        for (const [m, n] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          if (!has(u + m, v + n) && y + v + n >= 1 && y + v + n < 6) dot(x + u + m, y + v + n, "#8880a8");
        }
      }
      for (const [u, v] of body) dot(x + u, y + v, "#ffffff");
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
return app_rice_cooker_red_8bit;
},
function(){
const app_curling_iron_8bit = (() => {
  // カールアイロン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3a1438";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 軸は右上がりの斜め線（u=軸方向、v=太さ方向）
    const heat = -1 + (f % 24) * 0.75;
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        const u = x - y, v = x + y - 23;
        if (u >= -15 && u <= -2 && v >= -3 && v <= 2) {
          px(x, y, v <= -2 ? "#ffd4e8" : v <= 0 ? "#ff8cbc" : "#d04c88");
        } else if (u >= -1 && u <= 0 && v >= -2 && v <= 2) {
          px(x, y, "#8c3470");
        } else if (u >= 1 && u <= 13 && v >= -2 && v <= 1) {
          let c = ["#ffffff", "#e4eaf8", "#aeb8d4", "#7c86a8"][v + 2];
          if (u >= heat && u < heat + 4 && v > -2) c = ["#fff0b0", "#ffc468", "#ee8c40"][v + 1];
          px(x, y, c);
        } else if (u >= 14 && u <= 17 && v >= -2 && v <= 1) {
          px(x, y, v < 0 ? "#ff9cc8" : "#d04c88");
        }
      }
    }
    px(7, 15, "#ffffff"); px(8, 14, "#38d4d0"); px(6, 16, "#ffffff");
    // 開閉するクリップ
    const open = Math.max(0, Math.sin(f * Math.PI / 12)) * 2;
    for (let i = 0; i <= 6; i++) {
      const s = Math.round(open * i / 6);
      const c = i === 6 ? "#ff8cbc" : "#95a0c8";
      px(10 + i - s, 10 - i - s, c); px(11 + i - s, 10 - i - s, i === 6 ? c : "#c8d0ea");
    }
    px(10, 11, "#95a0c8"); px(9, 10, "#d04c88");
    // コード
    px(7, 20, "#74609c"); px(8, 20, "#74609c"); px(9, 19, "#74609c"); px(10, 19, "#74609c");
    // ゆらぐ熱の光
    const d = f % 12, o = Math.floor(d / 4);
    if (d < 10) {
      for (const [x, y, c] of [[7, 8, "#ff8a1c"], [8, 7, "#ffb428"], [7, 6, "#ff8a1c"]]) dot(x - o, y - o, c);
      for (const [x, y, c] of [[17, 13, "#ff8a1c"], [18, 12, "#ffb428"], [17, 11, "#ff8a1c"]]) dot(x + o, y + o, c);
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
return app_curling_iron_8bit;
},
function(){
const app_electric_blanket_8bit = (() => {
  // あったか電気毛布　12fps・48コマ
  const S = 24, N = 48;
  const K = "#36192a";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const left = [6, 5, 4, 4, 3, 3, 3, 3, 3, 3], right = [16, 17, 18, 18, 19, 19, 19, 19, 19, 19];
    const tone = [["#ffeac0", "#fffbe8"], ["#d8985a", "#f8c078"], ["#94542c", "#c07c40"]];
    for (let j = 0; j < 8; j++) {
      const y = 6 + j;
      for (let x = left[j]; x <= right[j]; x++) {
        const n = Math.floor((x - 3) / 3) % 2 + Math.floor((y - 6) / 3) % 2;
        const lit = (x + y - f + 96) % 24 < 4 ? 1 : 0;
        px(x, y, tone[n][lit]);
        // 折り返した角
        if (x - y >= 9) px(x, y, x - y === 9 ? "#a86c3c" : lit ? "#ffffff" : "#fff2d6");
      }
    }
    rect(3, 14, 17, 1, "#74401e");
    for (let x = 4; x <= 18; x += 2) px(x, 14, "#e8b470");
    // コード
    for (const [x, y] of [[6, 15], [6, 16], [6, 17], [6, 18], [7, 19], [8, 19], [9, 19], [10, 19], [11, 19], [12, 19], [13, 19]]) px(x, y, "#d89058");
    // 小さなコントローラー
    rect(14, 16, 6, 5, "#f8f0e0"); rect(14, 20, 6, 1, "#bcaa94"); rect(19, 16, 1, 4, "#d4c4ac");
    
    rect(15, 17, 3, 2, "#ff9824");
    px(...[[15, 17], [16, 17], [17, 17], [16, 18]][Math.floor(f / 6) % 4], "#fff0a0");
    px(18, 19, f % 16 < 8 ? "#ff2838" : "#8c3038");
    // ぽかぽか昇る暖気
    [6, 11, 16].forEach((x, i) => {
      const p = (f + i * 8) % 24, y = 4 - Math.floor(p / 8), w = Math.floor(p / 3) % 2;
      if (p < 21) { dot(x + w, y, "#ff7c1c"); dot(x + 1 - w, y - 1, "#ffb020"); }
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
return app_electric_blanket_8bit;
},
function(){
const app_robot_mop_8bit = (() => {
  // 白いお掃除ロボット　12fps・48コマ
  const S = 24, N = 48;
  const K = "#20244c";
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
  function spark(x, y, t, c) {
    if (t < 0 || t > 9) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 8) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
    else dot(x, y, c);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const dx = Math.round(Math.sin(f * Math.PI / 12));
    const cx = 13 + dx;
    // 下に敷いたモップ布と車輪
    rect(cx - 5, 17, 11, 2, "#6cd0f8");
    for (let x = cx - 4; x <= cx + 4; x += 2) px(x, 18, "#d8f6ff");
    rect(cx - 6, 17, 2, 1, "#403c60"); rect(cx + 5, 17, 2, 1, "#403c60");
    oval(cx, 13, 7.3, 4.4, "#a8b4dc");
    rect(cx - 7, 10, 15, 4, "#c4cef0");
    rect(cx + 5, 11, 3, 3, "#98a4d0");
    oval(cx, 10, 7.3, 4.6, "#7886b4");
    oval(cx, 9.6, 7.1, 4.1, "#f2f6ff");
    oval(cx - 1.5, 8.5, 4, 2.2, "#ffffff");
    // 脈打つ水色ランプ
    const p = Math.floor(f / 3) % 4;
    art(cx - 2, 9, [".ooo.", "oWccO", ".OOO."], {
      o: "#6878ac", O: "#58689c", W: "#ffffff", c: ["#1c94dc", "#28b0ec", "#5cdcff", "#28b0ec"][p]
    });
    if (p === 2) { px(cx - 4, 10, "#90f0ff"); px(cx + 4, 10, "#90f0ff"); }
    px(cx + 2, 6, "#ffc428"); px(cx - 1, 6, "#8c98c0");
    rect(cx - 3, 15, 2, 1, "#343260"); rect(cx + 2, 15, 2, 1, "#343260");
    // 後ろに残るきらめく床跡
    for (const [y, len] of [[19, 3], [21, 8]]) {
      for (let x = 2; x < 2 + len; x++) dot(x, y, (x + Math.floor(f / 2)) % 4 < 2 ? "#2c9ce8" : "#84d4fc");
    }
    spark(4, 16, (f % 24) - 12, "#2cb0f0");
    spark(3, 12, (f % 24) - 2, "#2cb0f0");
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
return app_robot_mop_8bit;
}
]);
