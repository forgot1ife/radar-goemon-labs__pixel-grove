window.pixelBatch("8231-8bit",[
function(){
const english_brick_folly_tower_8bit = (() => {
  // 丘に建つ丸窓の小さな石造り装飾小塔　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    oval(11, 19, 9, 1, "#4ca848");
    rect(5, 18, 13, 1, "#7ad05a");
    part(() => {
      rect(7, 6, 9, 13, "#c25a3c");
      rect(13, 6, 3, 13, "#8e3830");
      rect(7, 6, 2, 13, "#e07c52");
      for (let y = 8; y < 18; y += 3) for (let x = 7; x < 16; x++) if ((x + y) % 4 !== 0) px(x, y, x > 12 ? "#6e2a2c" : "#a04434");
      // 胸壁
      rect(6, 4, 11, 3, "#d97048");
      rect(13, 4, 4, 3, "#a04434");
      for (const x of [6, 9, 12, 15]) rect(x, 2, 2, 2, x > 11 ? "#c25a3c" : "#e88c5e");
      rect(6, 6, 11, 1, "#e8d2b0");
    });
    // 丸ステンド窓
    const glow = wave(f, 24) > 0;
    art(9, 8, [".kkk.", "kacbk", "kccck", "kbcak", ".kkk."], { k: "#3a1e28", a: glow ? "#9ff4ff" : "#4cc4e8", b: glow ? "#ff9ac0" : "#e0608c", c: glow ? "#fff6a0" : "#ffcc3c" });
    art(10, 14, [".kk.", "kwwk", "kwwk", "kwyk", "kwwk"], { k: "#3a1e28", w: "#9a5a28", y: "#ffd860" });
    const sway = Math.round(wave(f, 24, 1));
    const leaf = (x, y, s) => art(x + s, y, [".l.", "lLd", ".d."], { l: "#8ee05a", L: "#4fb844", d: "#23783c" });
    line(7, 17, 5, 9, "#2c6a34");
    leaf(4, 9, sway); leaf(5, 12, 0); leaf(3, 15, sway); leaf(5, 17, 0);
    leaf(15, 16, -sway); leaf(16, 13, -sway); leaf(8, 17, 0);
    twinkle(f, 8, 10, 9, "#fff2a0");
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
return english_brick_folly_tower_8bit;
},
function(){
const volcanic_pumice_club_8bit = (() => {
  // 赤熱の亀裂が走る黒溶岩の魔導戦棍　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 柄
    for (let i = 0; i < 8; i++) {
      const x = 3 + i, y = 18 - i;
      rect(x, y, 2, 2, i % 3 === 1 ? "#6a3418" : "#c4773a");
      px(x, y, i % 3 === 1 ? "#8c4a22" : "#eaa862");
    }
    oval(3.5, 18.5, 1.5, 1.5, "#ffc93a");
    px(3, 18, "#fff0a8");
    part(() => {
      art(7, 2, [
        "....hhhhh....",
        "..hhHHhbbhh..",
        ".hHHhbbbbbbh.",
        "hHHbbbbbbbbbd",
        "hHbbbbdbbbbbd",
        "hbbbbbbbbbbdd",
        "hbbbbbbbbbbdd",
        "hbbdbbbbbbbdd",
        ".bbbbbbbbbdd.",
        ".dbbbbbbdddd.",
        "..ddbbbddd...",
        "....ddddd....",
        "....dd......."
      ], { H: "#8a7690", h: "#5e4c66", b: "#3c2c46", d: "#261a30" });
    });
    const p = wave(f, 24);
    const hot = p > 0.4 ? "#ffd438" : p > -0.4 ? "#ff7a1c" : "#e8361c";
    const mid = p > 0 ? "#ff6a1c" : "#e0301c";
    line(13, 7, 10, 4, mid); line(13, 7, 9, 9, mid); line(13, 7, 17, 4, mid);
    line(13, 7, 18, 9, mid); line(13, 7, 14, 12, mid); px(8, 10, mid); px(18, 4, mid);
    rect(12, 6, 2, 2, hot);
    px(11, 6, hot); px(14, 6, hot); px(11, 8, hot); px(14, 8, hot);
    if (p > 0.6) px(12, 6, "#fff6b0");
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 6) % 24;
      if (t > 14) continue;
      const x = [6, 20, 18, 17][i], y = [8, 13, 17, 15][i] - Math.floor(t / 4);
      dot(x, y, t < 7 ? "#ff9a1c" : "#e8361c");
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
return volcanic_pumice_club_8bit;
},
function(){
const porcelain_berry_twig_8bit = (() => {
  // ターコイズと紫の磁器玉が実る野葡萄　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.round(wave(f, 48));
    line(2, 3, 8, 4, "#9a5c2c"); line(8, 4, 14, 3, "#9a5c2c"); line(14, 3, 20, 5, "#7a421e");
    const leaf = (x, y) => part(() => {
      art(x, y, ["ll.ll.l", "lLLlLLl", ".lLvLl.", "lLLvLLd", "..dvd..", "...d..."], { l: "#8ee060", L: "#4cb446", v: "#c4f08a", d: "#24783a" });
    });
    leaf(2, 3);
    leaf(14, 3);
    leaf(8, 2);
    const tones = {
      t: ["#38d4d0", "#d8fffa", "#188a98"],
      p: ["#b884ec", "#f0dcff", "#7448b4"],
      m: ["#ff86bc", "#ffe0ee", "#c44a84"],
      b: ["#58b0ff", "#e0f2ff", "#2c6ac4"]
    };
    const berry = (x, y, k) => {
      const [a, w, d] = tones[k];
      part(() => art(x, y, [".aa.", "awaa", "aaad", ".dd."], { a, w, d }));
    };
    berry(3, 9, "p"); berry(15, 9, "t"); berry(7, 8, "t"); berry(11, 9, "m");
    berry(5 + s, 12, "b"); berry(13 + s, 12, "p");
    berry(9 + s, 12, "t"); berry(7 + s, 15, "m"); berry(11 + s, 15, "b");
    berry(9 + s * 2, 17, "p");
    twinkle(f, 2, 8, 9, "#d8fffa");
    twinkle(f, 18, 14 + s, 13, "#f0dcff");
    twinkle(f, 34, 8 + s, 16, "#ffe0ee");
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
return porcelain_berry_twig_8bit;
},
function(){
const mon_vinyl_record_phantom_8bit = (() => {
  // 虹色音盤を体に宿すくるくる音盤精霊　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const hop = f % 12 < 6 ? 0 : 1;
    const cx = 11, cy = 11 + hop;
    oval(cx, cy, 8, 8, "#2c2444");
    const hue = ["#ff5a6e", "#ffa43c", "#ffe24a", "#58d86a", "#46c8ff", "#a878ff"];
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
      const r = Math.hypot(x, y);
      if (r > 5.2 && r <= 7.2) {
        let a = Math.atan2(y, x) / TAU + 1 - f / 24;
        a -= Math.floor(a);
        const i = Math.floor(a * 12);
        if (i % 6 < 4) px(cx + x, cy + y, hue[i % 6]);
      }
    }
    oval(cx, cy, 4, 4, "#ee3442");
    rect(cx - 2, cy - 4, 5, 1, "#ff7a72");
    const blink = f % 24 > 21;
    for (const dx of [-2, 1]) {
      if (blink) rect(cx + dx, cy - 1, 2, 1, "#251728");
      else { rect(cx + dx, cy - 2, 2, 3, "#ffffff"); px(cx + dx + 1, cy - 1, "#251728"); px(cx + dx + 1, cy, "#251728"); }
    }
    px(cx - 1, cy + 2, "#251728"); px(cx, cy + 3, "#ffd0c8"); px(cx + 1, cy + 2, "#251728"); px(cx, cy + 2, "#251728");
    // 足
    rect(7, 20, 3, 1, "#ee3442");
    rect(13, 20, 3, 1, "#ee3442");
    const note = (x, y) => part(() => art(x, y, [".ww", ".w.", "ww.", "ww."], { w: "#ffffff" }));
    const t = f % 24;
    note(2, 4 - Math.floor(t / 10));
    note(17, 2 + Math.floor(((t + 12) % 24) / 10));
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
return mon_vinyl_record_phantom_8bit;
},
function(){
const pendulum_frisbee_ride_8bit = (() => {
  // 円盤が回り大揺れする振り子遊具　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    for (let i = 0; i < 2; i++) {
      line(10 + i, 3, 2 + i, 19, i ? "#c4cbe8" : "#ffffff");
      line(11 + i, 3, 19 + i, 19, i ? "#c4cbe8" : "#ffffff");
    }
    for (let x = 2; x <= 20; x++) px(x, 20, x % 4 < 2 ? "#ffcc2c" : "#4a3c58");
    const a = wave(f, 48, 0.9) * 0.48;
    const ex = 11 + Math.sin(a) * 10, ey = 4 + Math.cos(a) * 10;
    part(() => line(11, 4, ex, ey, "#ff5a48"));
    part(() => {
      const x = Math.round(ex), y = Math.round(ey);
      const seat = ["#ffe24a", "#42d8ff", "#ff7ab4", "#66e070"];
      for (let i = -4; i <= 4; i++) {
        const k = Math.floor((i + 4 + Math.floor(f / 2)) / 2) % 4;
        if (Math.abs(i) < 4) px(x + i, y, i % 2 ? "#ffd2b0" : seat[(k + 2) % 4]);
        px(x + i, y + 1, seat[k]);
        px(x + i, y + 2, seat[k]);
      }
      rect(x - 3, y + 3, 7, 1, "#8a5ae0");
      rect(x - 2, y + 4, 5, 1, "#4c2a94");
    });
    part(() => {
      oval(11, 3.5, 1.5, 1.5, "#ff4a48");
      px(10, 3, "#ffc0b0");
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
return pendulum_frisbee_ride_8bit;
},
function(){
const electric_waffle_cone_iron_8bit = (() => {
  // 格子柄を薄く焼くコーン焼き家電　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const lift = wave(f, 48) > 0 ? 1 : 0;
    // 本体
    rect(2, 15, 12, 4, "#8fd4ea");
    rect(2, 17, 12, 2, "#5aa4cc");
    rect(3, 19, 2, 1, "#54607e");
    rect(11, 19, 2, 1, "#54607e");
    px(7, 17, "#ffffff"); px(8, 17, f % 16 < 8 ? "#ff5a48" : "#7a2a38");
    part(() => {
      oval(7.5, 14, 5, 2, "#e8a63c");
      for (let y = 12; y <= 16; y++) for (let x = 3; x <= 12; x++) {
        if (((x + y) % 3 === 0 || (x - y + 30) % 3 === 0) && g[y * S + x]) px(x, y, "#a8621c");
      }
    });
    part(() => {
      const y = 5 - lift;
      art(2, y, [
        "...bbbbbb..",
        ".bbllbbbbb.",
        "bblbbbbbbbd",
        "blbbbbbbbbd",
        "bbbbbbbbbdd",
        ".ddddddddd."
      ], { b: "#a8e4f6", l: "#ffffff", d: "#66b4d8" });
      rect(6, y - 1, 3, 1, "#5a6488");
    });
    // 巻き成形コーン
    part(() => {
      for (let j = 0; j < 15; j++) {
        const half = Math.floor((j + 1) / 4);
        for (let i = -half; i <= half; i++) {
          const c = (j - i + 20) % 5 === 0 ? "#a89cc4" : i > 0 ? "#d4cfea" : "#ffffff";
          px(17 + i, 5 + j, c);
        }
      }
      rect(14, 19, 7, 1, "#8890b0");
    });
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 6) % 24;
      const y = 11 - Math.floor(t / 3);
      if (t < 20) dot(13 - (i % 2) + Math.round(Math.sin(t / 3 + i)), y, t < 10 ? "#8fa0c8" : "#b4c0dc");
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
return electric_waffle_cone_iron_8bit;
},
function(){
const calligraphy_felt_mat_roll_8bit = (() => {
  // 紺色の書道用フェルト下敷き巻き　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const u = Math.round((wave(f, 48, -Math.PI / 2) + 1));
    const sw = Math.round(wave(f, 24));
    // ほどける巻き端
    rect(3, 13, 12, 3, "#2a3c82");
    rect(2, 15 - u, 5, 2, "#3e58a8");
    rect(2, 15 - u, 5, 1, "#7090da");
    rect(4, 16, 11, 1, "#1c2658");
    part(() => {
      rect(4, 5, 12, 10, "#2c408c");
      rect(4, 5, 12, 1, "#4a66b8");
      rect(4, 6, 12, 2, "#7494e0");
      rect(4, 8, 12, 2, "#4a66b8");
      rect(4, 13, 12, 2, "#1e2a62");
      for (let x = 5; x < 15; x += 3) { px(x, 11, "#4a66b8"); px(x + 1, 9, "#2c408c"); }
    });
    // 渦巻きの小口
    part(() => {
      oval(16, 9.5, 4, 5, "#4a66b8");
      art(13, 6, [
        "..ddd..",
        ".d...d.",
        "d..d..d",
        "d.d.d.d",
        "d.d...d",
        "d..ddd.",
        ".d.....",
        "..ddd.."
      ], { d: "#1c2658" });
    });
    // 赤い組み紐
    rect(9, 5, 1, 10, "#ff4a4c");
    rect(10, 5, 1, 10, "#b41c34");
    part(() => {
      art(8, 9, ["r..r", ".rr.", "r..r"], { r: "#ff5a54" });
      line(9, 12, 7 + sw, 17, "#e8303c");
      line(10, 12, 12 + sw, 17, "#e8303c");
      for (const x of [6, 11]) {
        rect(x + sw, 17, 2, 1, "#ffcf3a");
        rect(x + sw, 18, 2, 2, "#e8303c");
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
return calligraphy_felt_mat_roll_8bit;
},
function(){
const canopy_reading_nook_pod_8bit = (() => {
  // 丸窓とクッションの木製読書こもり棚　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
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
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * TAU + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(2, 3, 19, 17, "#b4702e");
    rect(3, 2, 17, 1, "#e8ab5c");
    rect(2, 3, 19, 1, "#d8964a");
    rect(2, 3, 1, 17, "#d8964a");
    rect(20, 3, 1, 17, "#84481e");
    rect(2, 20, 3, 1, "#6a3418");
    rect(18, 20, 3, 1, "#6a3418");
    oval(11, 10.5, 7, 7, "#e8ab5c");
    oval(11, 10.5, 6, 6, "#6e3620");
    const lit = wave(f, 24) > -0.3;
    oval(11, 8, 3.5, 2.5, lit ? "#b4642a" : "#8e4a24");
    // 読書灯
    line(11, 4, 11, 5, "#3a2030");
    rect(10, 6, 3, 1, "#e0484c");
    rect(9, 7, 5, 1, "#e0484c");
    rect(10, 8, 3, 1, lit ? "#fff8c0" : "#ffd860");
    if (lit) { px(9, 9, "#ffd860"); px(13, 9, "#ffd860"); px(11, 9, "#ffd860"); }
    // クッション
    art(5, 10, [
      "ppp........",
      "pPpp.......",
      "pppp....ttt",
      "rppp...tTtt",
      "yyyyyyyyttt",
      "yYYyyyyyyyy",
      ".oyyyyyyyo.",
      "...ooooo..."
    ], { p: "#ff7a98", P: "#ffc0cc", r: "#c4486c", t: "#36b4a4", T: "#a0ece0", y: "#ffcc34", Y: "#fff098", o: "#d8881c" });
    art(10, 13, ["ww.ww", "wwkww"], { w: "#fff8e8", k: "#8a5a3a" });
    // 本棚
    rect(3, 18, 17, 1, "#5a2c18");
    const books = ["#e8404c", "#48a0f0", "#58c860", "#ffd048", "#b478e8"];
    for (let i = 0; i < 15; i++) if (i % 4 !== 3) { px(4 + i, 19, books[i % 5]); px(4 + i, 18, i % 2 ? books[i % 5] : "#5a2c18"); }
    for (let y = 5; y < 16; y++) px(3, y, y % 4 === 0 ? "#5a2c18" : books[(y >> 2) % 5]);
    twinkle(f, 30, 13, 7, "#fff2a0");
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
return canopy_reading_nook_pod_8bit;
},
function(){
const laser_tachometer_beam_8bit = (() => {
  // 赤い光で回転を測る非接触回転計　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const fire = f % 24 < 20;
    part(() => {
      art(4, 11, ["ggggg", "Ggggd", "Ggygd", ".Ggggd", ".Ggggd", ".Ggggd", "..Ggggd", "..ddddd"], { G: "#6a74a8", g: "#424a7a", d: "#2a2e52", y: "#ffcc34" });
    });
    part(() => {
      rect(2, 4, 12, 8, "#2458c4");
      rect(3, 3, 9, 1, "#2458c4");
      rect(2, 4, 12, 1, "#58a0ff");
      rect(2, 10, 12, 2, "#173a8c");
      rect(14, 5, 2, 5, "#aab4d8");
      rect(14, 5, 2, 1, "#e8eeff");
    });
    rect(5, 5, 7, 5, "#1a2038");
    for (let i = 0; i < 3; i++) {
      const h = 1 + ((Math.floor(f / 6) + i * 2) % 3);
      rect(6 + i * 2, 9 - h, 1, h, "#62f090");
    }
    px(3, 6, f % 12 < 6 ? "#7aff7a" : "#1f7a48");
    px(3, 8, "#ffcc34");
    // 反射シールの付いた回転軸
    rect(19, 13, 1, 7, "#8890b0");
    rect(17, 20, 4, 1, "#525c80");
    part(() => {
      oval(19, 7.5, 1, 5, "#c8d0ea");
      for (let y = 3; y <= 12; y++) if ((y + Math.floor(f / 2)) % 5 < 2) px(19, y, "#525c80");
    });
    if (fire) {
      for (let x = 16; x <= 18; x++) dot(x, 7, "#ff1c3c");
      for (let x = 16; x <= 17; x++) if ((x * 2 + f) % 4 < 2) { dot(x, 6, "#ff9aa4"); dot(x, 8, "#ff9aa4"); }
      dot(16 + (f % 3), 7, "#ffd0d4");
      dot(18, 6, "#ff1c3c"); dot(18, 8, "#ff1c3c");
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
return laser_tachometer_beam_8bit;
},
function(){
const harbor_fish_cleaning_table_8bit = (() => {
  // 蛇口と流し台が並ぶ港の魚さばき台　12fps・48コマ
  const S = 24, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は別の層に描き、輪郭を付けてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (top[i - 1] || top[i + 1] || top[i - S] || top[i + S]) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(f, at, x, y, c) {
    const k = (f - at + N) % N;
    if (k >= 8) return;
    dot(x, y, "#ffffff");
    if (k > 1 && k < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && [g[i - 1], g[i + 1], g[i - S], g[i + S]].some(c => c && c !== K)) img[i] = K;
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 脚と棚
    for (const x of [3, 18]) { rect(x, 15, 2, 6, "#8a94b4"); rect(x, 15, 1, 6, "#c8d2ea"); }
    rect(5, 18, 13, 1, "#8a94b4");
    // 天板と水抜き溝
    rect(2, 11, 19, 2, "#e8f0ff");
    rect(2, 13, 19, 2, "#a0acd0");
    rect(2, 15, 19, 1, "#6a7498");
    rect(13, 11, 6, 2, "#5a86b4");
    for (let x = 4; x < 18; x += 3) px(x, 14, "#5a6488");
    // 青い蛇口
    part(() => {
      rect(17, 3, 2, 8, "#2c78e0");
      rect(14, 2, 4, 2, "#2c78e0");
      rect(14, 4, 2, 2, "#2c78e0");
      px(14, 2, "#8ad0ff"); px(15, 2, "#8ad0ff"); rect(17, 4, 1, 6, "#8ad0ff");
      rect(19, 6, 2, 1, "#e8404c");
    });
    for (let y = 6; y <= 11; y++) {
      px(14, y, (y - Math.floor(f / 2) + 48) % 3 === 0 ? "#e4fbff" : "#48c4ff");
      px(15, y, (y - Math.floor(f / 2) + 49) % 3 === 0 ? "#a8ecff" : "#48c4ff");
    }
    const sp = Math.floor(f / 3) % 2;
    px(13 - sp, 11, "#c8f4ff"); px(16 + sp, 11, "#c8f4ff");
    // まな板の魚
    rect(3, 10, 9, 1, "#e0a458");
    part(() => {
      art(2, 6, [
        "...bbbb...",
        ".bbbbbbb.f",
        "bkbbsbsbff",
        "wwwwwwwwf.",
        ".wwwwww..f"
      ], { b: "#3c7cc0", s: "#86c4f0", k: "#251728", w: "#dcecfc", f: "#2c5c9c" });
    });
    twinkle(f, 6, 7, 12, "#ffffff");
    twinkle(f, 30, 19, 13, "#ffffff");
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
return harbor_fish_cleaning_table_8bit;
}
]);
