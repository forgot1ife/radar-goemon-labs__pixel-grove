window.pixelBatch("7871-8bit",[
function(){
const trilobite_strata_core_8bit = (() => {
  // 三葉虫の地層コア　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const layers = [
      [6, "#f0d498", "#c8a460"], [9, "#8c4c24", "#5c2c14"], [11, "#e8b038", "#b47c18"],
      [14, "#a0a0ac", "#6c6c80"], [17, "#c8502c", "#8c2c1c"], [20, "#a86c34", "#70401c"]
    ];
    for (let y = 4; y <= 20; y++) {
      for (let x = 5; x <= 17; x++) {
        if (y === 20 && (x < 7 || x > 15)) continue;
        const u = (x - 11) / 6.5;
        const bend = Math.round((1 - u * u) * 1.2);
        const yy = y - bend;
        const l = layers.find(v => yy <= v[0]) || layers[layers.length - 1];
        const roll = (x + Math.floor(f / 4) + y * 5) % 12;
        px(x, y, x >= 15 ? l[2] : roll === 0 ? l[2] : l[1]);
      }
    }
    // 断面の上面
    oval(11, 4, 6.4, 2.3, "#d8b470");
    oval(11, 3.8, 5, 1.5, "#fce8b0");
    px(9, 4, "#c8a058"); px(13, 3, "#c8a058"); px(14, 4, "#c8a058");
    // 三葉虫の化石
    art(8, 10, [
      ".kkkk.",
      "kWWWWk",
      "kkWWkk",
      "kWkkWk",
      "kkWWkk",
      ".kWWk.",
      "..kk.."
    ], { k: "#4c2818", W: "#fff0c0" });
    px(9, 11, "#4c2818"); px(12, 11, "#4c2818");
    // 横切る光沢
    const gx = 5 + Math.floor((f % 48) * 13 / 48);
    for (let y = 5; y <= 19; y++) {
      if (gx <= 17) px(gx, y, y % 4 === 0 ? "#fff8d8" : "#ffffff");
      if (gx > 6 && (y % 2)) px(gx - 1, y, "#ffe8a8");
    }
    spark(18, 6, (f + 12) % 48);
    spark(3, 15, (f + 36) % 48);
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
return trilobite_strata_core_8bit;
},
function(){
const toy_stamp_roller_animals_8bit = (() => {
  // 肉球スタンプローラー　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 太い青の持ち手
    line(14, 5, 18, 2, "#88c8ff");
    line(14, 6, 19, 2, "#2878f0");
    line(15, 6, 19, 3, "#2878f0");
    line(16, 6, 20, 3, "#1850b8");
    // 金具とフォーク
    line(2, 11, 2, 6, "#c87c18");
    line(2, 6, 14, 6, "#ffc840");
    rect(13, 6, 3, 2, "#ffe890");
    // 赤いゴムローラー
    rect(3, 8, 16, 8, "#e02844");
    rect(4, 8, 14, 1, "#ff8890");
    rect(3, 14, 16, 2, "#b01430");
    rect(18, 9, 1, 6, "#8c0c28");
    // 回転して流れる肉球
    const roll = Math.floor(f / 3) % 8;
    [[4, 0], [11, 1]].forEach(([x, s]) => {
      const p = (roll + s) % 8;
      ["..#.#..", "#.....#", "..###..", ".#####.", ".##.##."].forEach((row, dy) => {
        const y = 8 + (p + dy) % 8;
        for (let dx = 0; dx < 6; dx++) if (row[dx] === "#") px(x + dx, y, "#ffe0e4");
        if (row[6] === "#") px(x + 6, y, "#ffe0e4");
      });
    });
    px(2, 11, "#ffe890"); px(2, 12, "#c87c18");
    // 紙と足跡
    rect(2, 18, 19, 3, "#fff8e4");
    rect(2, 20, 19, 1, "#d8c8b0");
    const n = Math.floor(f / 12);
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 4;
      if (i > n) continue;
      const c = i === n ? "#f0285c" : "#f890a8";
      px(x, 18, c); px(x + 2, 18, c); rect(x, 19, 3, 1, c);
    }
    spark(5 + n * 4, 17, f % 12);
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
return toy_stamp_roller_animals_8bit;
},
function(){
const velodrome_track_bike_8bit = (() => {
  // トラック競技の自転車　12fps・48コマ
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
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 走路
    rect(2, 20, 19, 1, "#d89848");
    for (let x = 2; x <= 20; x++) if ((x + Math.floor(f / 2)) % 6 < 2) px(x, 20, "#3878d0");
    const ang = f * Math.PI / 8;
    // 後ろの円盤輪
    oval(5.5, 15.5, 3.6, 3.6, "#4a4468");
    oval(5.5, 15.5, 2.6, 2.6, "#827ca8");
    for (let d = -0.5; d <= 0.5; d += 0.25) {
      px(5.5 + Math.cos(ang + d) * 2.2, 15.5 + Math.sin(ang + d) * 2.2, "#ffffff");
    }
    // 前のスポーク輪
    oval(16.5, 15.5, 3.6, 3.6, "#4a4468");
    oval(16.5, 15.5, 2.6, 2.6, "#e8f0ff");
    for (let i = 0; i < 3; i++) {
      const q = ang + i * Math.PI * 2 / 3;
      line(16.5, 15.5, 16.5 + Math.cos(q) * 2.1, 15.5 + Math.sin(q) * 2.1, "#7880b0");
    }
    // 赤い流線型フレーム
    const red = "#f8283c", dk = "#b81028", hi = "#ff8880";
    line(5, 15, 8, 8, red);
    line(8, 8, 15, 8, hi);
    line(8, 9, 15, 9, red);
    line(11, 16, 15, 9, red);
    line(12, 16, 16, 9, dk);
    line(8, 9, 11, 16, red);
    line(5, 15, 11, 16, dk);
    line(15, 9, 16, 15, red);
    line(15, 8, 14, 6, dk);
    // サドルとドロップハンドル
    rect(5, 5, 5, 1, "#98a0cc"); px(5, 5, "#d8dcf0"); px(8, 6, "#d8dcf0"); px(8, 7, "#d8dcf0");
    rect(13, 5, 5, 1, "#98a0cc"); px(18, 6, "#98a0cc"); px(18, 7, "#98a0cc"); px(17, 7, "#d8dcf0");
    px(5, 15, "#ffd840"); px(16, 15, "#ffd840");
    // クランク
    px(11, 16, "#ffd840");
    px(11 + Math.cos(ang) * 2, 16 + Math.sin(ang) * 2, "#d8dcf0");
    px(11 - Math.cos(ang) * 2, 16 - Math.sin(ang) * 2, "#d8dcf0");
    // 風切り線
    const t = f % 12;
    if (t < 9) { dot(4 - Math.floor(t / 4), 2, "#3898e0"); dot(5 - Math.floor(t / 4), 2, "#3898e0"); }
    dot(2 + (t % 3 ? 0 : 1), 9, "#3898e0"); dot(3 + (t % 3 ? 0 : 1), 9, "#3898e0");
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
return velodrome_track_bike_8bit;
},
function(){
const irish_flat_cap_tweed_8bit = (() => {
  // 杉綾ツイードのハンチング　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const tilt = Math.sin(f * Math.PI / 24);
    const dy = x => Math.round(tilt * (x - 11) / 8);
    const rows = [
      [10, 14], [7, 17], [6, 18], [5, 19], [4, 20], [4, 20], [3, 20], [3, 20], [4, 20]
    ];
    rows.forEach(([x0, x1], j) => {
      for (let x = x0; x <= x1; x++) {
        const y = 7 + j;
        // 杉綾模様
        const col = Math.floor(x / 3);
        const k = (col % 2 ? x + y : y - x + 96) % 3;
        let c = k === 0 ? "#e0ac5c" : k === 1 ? "#a86c30" : "#7c4820";
        if (x % 3 === 0) c = "#6c3c1c";
        if (j < 2 && k !== 2) c = "#e8bc70";
        if (j >= 7) c = k === 0 ? "#8c5428" : "#64381c";
        px(x, y + dy(x), c);
      }
    });
    // 天と短いつばの境目
    for (let x = 3; x <= 15; x++) px(x, 13 + Math.round((x > 9 ? (x - 9) * 0.45 : 0)) + dy(x), "#3c1c14");
    for (let x = 2; x <= 9; x++) {
      px(x, 15 + dy(x), "#c89048");
      px(x, 16 + dy(x), "#8c5428");
      if (x > 2) px(x, 17 + dy(x), "#54301c");
    }
    // てっぺんの包みボタン
    const b = dy(12);
    rect(11, 5 + b, 3, 2, "#8c5024");
    px(11, 5 + b, "#f4cc80"); px(12, 5 + b, "#d09850");
    // 縫い目
    for (let i = 0; i < 7; i++) px(12 + i, 8 + Math.floor(i * 0.8) + dy(12 + i), "#4c2814");
    spark(8, 9 + dy(8), (f + 38) % 48);
    spark(17, 11 + dy(17), (f + 14) % 48);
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
return irish_flat_cap_tweed_8bit;
},
function(){
const peach_bellini_flute_8bit = (() => {
  // 桃のベリーニ　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 細身の杯
    for (let y = 2; y <= 14; y++) {
      const x0 = y < 10 ? 6 : y < 12 ? 7 : y < 13 ? 8 : 9;
      const x1 = 20 - x0 - 2;
      rect(x0, y, x1 - x0 + 1, 1, y < 5 ? "#dcf4ff" : "#ff9c8c");
      px(x0, y, "#ffffff");
      px(x1, y, y < 5 ? "#80bce4" : "#e86878");
      if (y >= 5) { px(x1 - 1, y, "#f88080"); px(x0 + 1, y, "#ffc4a8"); }
    }
    rect(7, 5, 5, 1, "#ffe4d0");
    for (let i = 0; i < 3; i++) if ((f + i * 7) % 16 < 9) px(8 + i * 2 - 1, 4, "#fff6ec");
    // 泡の筋
    for (let k = 0; k < 8; k++) {
      const y = 13 - k;
      if ((k + 96 - Math.floor(f / 2)) % 4 < 2) {
        px(9 + ((k + Math.floor(f / 8)) % 4 === 0 ? 1 : 0), y, "#ffffff");
      }
    }
    px(11, 11 - Math.floor((f % 24) / 4), "#fff0e8");
    // 脚と台
    rect(9, 15, 2, 4, "#b8e4fc");
    rect(9, 15, 1, 4, "#ffffff");
    rect(7, 19, 6, 1, "#dcf4ff");
    rect(5, 20, 10, 1, "#80bce4");
    // 縁の白桃一切れ
    art(10, 2, [
      "..rrrr.",
      ".rwwwwr",
      "rwwyywr",
      "rwyrrr.",
      ".rr...."
    ], { r: "#f04870", w: "#fff4e0", y: "#ffd8a0" });
    // 添えた桃
    oval(17, 17, 3.3, 3.2, "#f86078");
    oval(16.3, 16.3, 2.2, 2, "#ff9c98");
    px(15, 15, "#ffd8cc"); line(18, 15, 17, 19, "#d83860");
    rect(18, 13, 3, 1, "#38b050"); px(19, 12, "#80e068"); px(17, 13, "#80e068");
    spark(4, 8, (f + 20) % 48);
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
return peach_bellini_flute_8bit;
},
function(){
const mosaic_gazing_ball_8bit = (() => {
  // モザイク庭園ボール　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 台座と下草
  art(5, 16, [
    "....SSSSSS....",
    "....sSSSSd....",
    ".....SSSd.....",
    "G..SSSSSSSd..G",
    "gGSsssssssddGg"
  ], { S: "#d9d3c4", s: "#b4ada0", d: "#857e7a", G: "#6fc04a", g: "#2f7a3a" });
  // 色ガラス片の球面
  const lit = ["#4fb8ff", "#4fe08a", "#ffd23e", "#2f7fe8", "#27b0a0"];
  const dim = ["#1d5cae", "#1c8456", "#c08a1c", "#1c3f94", "#146a70"];
  disc(11.5, 9, 7, 7, (x, y, u, v) => {
    const row = Math.floor((y - 2) / 2);
    const col = Math.floor((x + (row % 2) + 20) / 2);
    const t = (col * 2 + row * 3) % 5;
    return u + v > 0.55 ? dim[t] : lit[t];
  });
  px(8, 5, "#dff6ff"); px(9, 4, "#dff6ff"); px(7, 6, "#dff6ff");
  const spots = [[8, 6], [14, 8], [10, 12], [15, 5], [7, 10], [13, 13]];
  const [sx, sy] = spots[Math.floor(f / 8)];
  spark(sx, sy, f % 8 < 2 || f % 8 > 5 ? 0 : 1, "#ffffff");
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
return mosaic_gazing_ball_8bit;
},
function(){
const carded_wool_roving_8bit = (() => {
  // 虹色の羊毛スライバー　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const path = [[17, 5.6], [12, 4.6], [7, 5.6], [6, 8.5], [9, 11], [14, 12], [17, 14.5], [16, 17.5], [11, 18.4], [6, 17.4]];
  const pts = [];
  for (let i = 0; i < path.length - 1; i++) {
    for (let k = 0; k < 8; k++) {
      const a = path[i], b = path[i + 1], t = k / 8;
      pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  const tone = [
    ["#ff9a9a", "#ef4050", "#a81c48"], ["#ffc27a", "#ff8a24", "#c2521a"],
    ["#fff29a", "#ffce2a", "#c98a14"], ["#b6f27a", "#4fc44a", "#1f7c44"],
    ["#9fe4ff", "#35a4ee", "#2160b0"], ["#d3b2ff", "#9462e8", "#5a34a8"]
  ];
  const puff = Math.sin(f / 48 * Math.PI * 4);
  for (let y = 2; y <= 21; y++) {
    for (let x = 2; x <= 21; x++) {
      let best = 99, at = 0;
      pts.forEach((p, i) => {
        const d = Math.hypot(x - p[0], y - p[1]);
        if (d < best) { best = d; at = i; }
      });
      const end = Math.min(at, pts.length - 1 - at);
      const r = Math.min(2.05, 1.4 + end * 0.12) + 0.25 * Math.sin(at * 0.45 - f / 48 * Math.PI * 4) + 0.08 * puff;
      if (best > r) continue;
      const c = tone[5 - Math.floor(at / pts.length * 6)];
      const up = (x - pts[at][0]) + (y - pts[at][1]);
      let k = up < -1.3 ? 0 : up > 1.2 ? 2 : 1;
      if ((at + x - y + 48) % 7 === 0) k = Math.min(2, k + 1);
      px(x, y, c[k]);
    }
  }
  const w = Math.round(Math.sin(f / 48 * Math.PI * 2));
  dot(3, 13 + w, "#35a4ee"); dot(19, 9 + w, "#ffb020"); dot(20, 3 - w + 1, "#9462e8"); dot(3, 20 - w, "#ef4050");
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
return carded_wool_roving_8bit;
},
function(){
const gemshorn_animal_flute_8bit = (() => {
  // 角笛ゲムスホルン　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const path = [[5.5, 15.5], [8.5, 17], [12, 17], [15, 15.5], [17, 13], [18, 10.5], [18.3, 8.5]];
  const rad = [2.9, 2.8, 2.6, 2.2, 1.8, 1.3, 0.8];
  const tone = [
    ["#8a5230", "#63351f"], ["#8a5230", "#63351f"], ["#a5683a", "#784426"],
    ["#c4894c", "#96592e"], ["#e0b274", "#b98048"], ["#f6dcaa", "#d4ac72"], ["#fff1cc", "#e8cd98"]
  ];
  for (let i = 0; i < path.length - 1; i++) {
    for (let k = 0; k <= 6; k++) {
      const t = k / 6, a = path[i], b = path[i + 1];
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      const r = rad[i] + (rad[i + 1] - rad[i]) * t;
      const c = tone[t < 0.5 ? i : i + 1];
      disc(x, y, r, r, (X, Y, u, v) => (u + v > 0.5 ? c[1] : c[0]));
    }
  }
  // 吹き口の縁と飾り帯、指孔
  line(3, 13, 3, 18, "#e8b84a"); px(3, 14, "#fff0a8"); px(4, 13, "#e8b84a");
  line(7, 14, 7, 19, "#c9343c");
  px(10, 16, "#251728"); px(12, 16, "#251728"); px(14, 15, "#251728");
  px(9, 15, "#d99a60"); px(11, 15, "#d99a60");
  // 音の輪
  for (let j = 0; j < 2; j++) {
    const p = (f + j * 12) % 24;
    const y = 6 - Math.floor(p / 7);
    const w = 1 + Math.floor(p / 8);
    for (let i = -w; i <= w; i++) {
      dot(17 + i, y + (Math.abs(i) === w ? 0 : -1), "#eeb020");
      if (Math.abs(i) < w) dot(17 + i, y + 1, "#ffd858");
    }
  }
  const nb = Math.round(Math.sin(f / 24 * Math.PI * 2));
  art(4, 4 + nb, ["..YY", "..Y.", "..Y.", "YYY.", "YY.."], { Y: "#f0a818" });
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
return gemshorn_animal_flute_8bit;
},
function(){
const human_elbow_hinge_8bit = (() => {
  // 肘の蝶番関節　12fps・48コマ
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.05) px(x, y, typeof c === "string" ? c : c(x, y, u, v));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const bone = "#f8e6bc", shade = "#d0ac78", light = "#fffae6";
  const bend = (1 - Math.cos(f / 48 * Math.PI * 2)) / 2;
  const a = -(0.04 + bend * 0.7);
  const cx = 8, cy = 15.5;
  const ux = Math.cos(a), uy = Math.sin(a);
  // 前腕の二本の骨
  for (const off of [-1.8, 1.9]) {
    const sx = cx + ux * 2 - uy * off, sy = cy + uy * 2 + ux * off;
    const ex = cx + ux * 11.5 - uy * off, ey = cy + uy * 11.5 + ux * off;
    line(sx, sy, ex, ey, off < 0 ? bone : shade);
    line(sx, sy + 0.6, ex, ey + 0.6, off < 0 ? bone : shade);
    disc(ex, ey, 1.4, 1.4, (X, Y, u, v) => (u + v > 0.4 ? shade : bone));
  }
  // 上腕骨
  rect(6, 5, 3, 9, bone);
  rect(8, 5, 1, 9, shade);
  rect(6, 6, 1, 7, light);
  disc(6.8, 4.6, 2.6, 2.4, (X, Y, u, v) => (u + v < -0.6 ? light : u + v > 0.7 ? shade : bone));
  // 蝶番の関節
  disc(cx, cy, 3.6, 3.6, "#251728");
  disc(cx, cy, 2.8, 2.8, (X, Y, u, v) => (u + v < -0.5 ? light : u + v > 0.6 ? shade : bone));
  rect(7, 15, 2, 2, "#58c4e8"); px(7, 15, "#d8f6ff");
  if (bend > 0.1 && bend < 0.95) {
    const m = f < 24 ? 1 : -1;
    dot(20, 6 + m, "#3ca8e0"); dot(21, 8, "#3ca8e0"); dot(19, 4 + m, "#8cd4f4");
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
return human_elbow_hinge_8bit;
},
function(){
const hospital_foot_stool_8bit = (() => {
  // 二段の医療踏み台　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
        const c = g[i] || (edge ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const silver = "#c4d0e4", hi = "#f0f6ff", lo = "#8492b0", rub = "#3e3c56", grip = "#77748f";
  // 上段
  rect(9, 6, 2, 8, lo); rect(18, 9, 2, 10, silver); rect(19, 9, 1, 10, lo); rect(18, 19, 2, 2, rub);
  rect(8, 6, 12, 1, rub);
  for (let x = 9; x < 20; x += 2) px(x, 6, grip);
  rect(8, 7, 12, 1, hi); rect(8, 8, 12, 1, lo);
  // 下段
  rect(3, 12, 13, 1, rub); rect(3, 13, 13, 1, rub);
  for (let x = 4; x < 16; x += 2) px(x, 12, grip);
  for (let x = 5; x < 16; x += 2) px(x, 13, grip);
  rect(3, 14, 13, 1, hi); rect(3, 15, 13, 1, silver);
  rect(4, 16, 2, 4, silver); rect(5, 16, 1, 4, lo);
  rect(13, 16, 2, 4, silver); rect(14, 16, 1, 4, lo);
  rect(6, 17, 7, 1, lo);
  rect(3, 19, 3, 2, rub); rect(13, 19, 3, 2, rub);
  // 清潔マーク
  art(2, 2, ["..gg..", "..GG..", "gGGGGg", "gGGGGg", "..GG..", "..gg.."], { g: "#38b866", G: "#8cf0a8" });
  // 金属縁を走る光
  const s = (f % 24) + 2;
  for (const y of [7, 8, 14, 15]) {
    const x = s + (15 - y);
    const x0 = y < 10 ? 8 : 3, x1 = y < 10 ? 19 : 15;
    if (x >= x0 && x <= x1) px(x, y, "#ffffff");
    if (x - 1 >= x0 && x - 1 <= x1) px(x - 1, y, "#9fe8ff");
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
return hospital_foot_stool_8bit;
}
]);
