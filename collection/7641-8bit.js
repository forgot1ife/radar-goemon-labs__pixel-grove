window.pixelBatch("7641-8bit",[
function(){
const bg_cranberry_harvest_bog_8bit = (() => {
  // クランベリー収穫湿地　12fps・48コマ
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
      rect(2, 3, 19, 5, "#90d4fc");
      rect(2, 6, 19, 2, "#cceeff");
      rect(2, 10, 19, 10, "#2c6cac");
      rect(2, 10, 19, 1, "#78b8e0");
    });
    // 紅葉の林
    [[3, 8, "#e8581c"], [6, 7, "#f4b420"], [9, 8, "#c42c28"], [12, 7, "#f07c1c"], [15, 8, "#3c8c40"], [18, 7, "#d83c24"]].forEach(([x, y, c]) => {
      disc(x, y, 2, 2, c);
      px(x - 1, y - 1, "#ffdc60");
    });
    rect(2, 9, 19, 1, "#6c3820");
    px(5, 4, "#ffffff"); px(6, 4, "#ffffff"); px(7, 4, "#ffffff"); px(6, 3, "#ffffff");
    // 浮かぶ実
    [[4, 12], [9, 11], [13, 12], [17, 11], [6, 14], [11, 14], [15, 15], [19, 14], [3, 17], [8, 17], [12, 18], [18, 18]].forEach(([x, y], i) => {
      const bob = Math.round(wave(f, 24, -x * 0.45 - y * 0.3) * 0.7);
      const bx = Math.min(19, x + (i % 3 === 0 ? Math.round(wave(f, 48, i)) : 0));
      px(bx, y + bob, "#ff7c70"); px(bx + 1, y + bob, "#e8202c");
      px(bx, y + bob + 1, "#e8202c"); px(bx + 1, y + bob + 1, "#981028");
      if (y + bob + 2 <= 19) px(bx, y + bob + 2, "#1c4c88");
    });
    for (const [x, y, o] of [[14, 17, 0], [2, 13, 8], [14, 11, 16]]) {
      if ((f + o) % 24 < 10) { px(x, y, "#c8f0ff"); px(x + 1, y, "#c8f0ff"); }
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
return bg_cranberry_harvest_bog_8bit;
},
function(){
const person_snow_globe_artisan_8bit = (() => {
  // スノードーム細工師　12fps・48コマ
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
    const shake = f < 24 ? Math.round(wave(f, 8)) : 0;
    const bob = f % 24 >= 12 ? 1 : 0;
    part(() => {
      for (let y = 10; y <= 20; y++) {
        const inset = y === 10 ? 2 : y === 11 ? 1 : 0;
        for (let x = 3 + inset; x <= 19 - inset; x++) px(x, y, x > 15 ? "#d8c8b0" : "#fff0d8");
      }
      rect(6, 11, 11, 10, "#2c78d0");
      rect(6, 11, 2, 10, "#58a8f0");
      rect(15, 11, 2, 10, "#1c509c");
    });
    part(() => {
      rect(7, 3 + bob, 9, 6, "#ffd0ac");
      rect(8, 2, 7, 1 + bob, "#8c4c28");
      rect(6, 3 + bob, 11, 1, "#8c4c28");
      rect(6, 4 + bob, 1, 3, "#8c4c28"); rect(16, 4 + bob, 1, 3, "#8c4c28");
      rect(8, 3 + bob, 4, 1, "#c47c40"); px(7, 4 + bob, "#8c4c28"); px(15, 4 + bob, "#8c4c28");
    });
    // にっこり目と口
    for (const x of [8, 13]) { px(x, 6 + bob, "#3c2030"); px(x + 1, 5 + bob, "#3c2030"); px(x + 2, 6 + bob, "#3c2030"); }
    px(7, 7 + bob, "#ff8c94"); px(15, 7 + bob, "#ff8c94");
    px(10, 7 + bob, "#b8344c"); px(11, 8 + bob, "#b8344c"); px(12, 7 + bob, "#b8344c"); px(11, 7 + bob, "#ffffff");
    const gx = 11 + shake;
    part(() => {
      disc(gx, 15, 4, 4, "#a8e0fc");
      disc(gx, 15, 3, 3, "#5cacec");
      rect(gx - 3, 18, 7, 1, "#ffffff");
    });
    rect(gx - 1, 16, 3, 2, "#fff0c8"); px(gx, 17, "#8c4c28");
    px(gx - 1, 15, "#e8343c"); px(gx, 15, "#e8343c"); px(gx + 1, 15, "#e8343c"); px(gx, 14, "#e8343c");
    px(gx - 2, 12, "#ffffff"); px(gx - 3, 13, "#ffffff");
    [[-2, 0], [1, 3], [2, 7], [-1, 9], [0, 5]].forEach(([dx, o]) => {
      const t = (f + o) % 12;
      px(gx + dx + (t > 6 ? 1 : 0), 12 + Math.floor(t / 2), "#ffffff");
    });
    part(() => { rect(gx - 4, 19, 9, 2, "#a86030"); rect(gx - 4, 19, 9, 1, "#e09c54"); });
    for (const s of [-1, 1]) {
      part(() => { rect(gx + s * 5 - 1, 15, 3, 3, "#ffd0ac"); px(gx + s * 4, 16, "#ffd0ac"); px(gx + s * 5 + s, 17, "#e8a888"); });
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
return person_snow_globe_artisan_8bit;
},
function(){
const wooden_spaghetti_measure_8bit = (() => {
  // パスタ計り板　12fps・48コマ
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
      rect(3, 8, 17, 9, "#e8b470");
      rect(2, 9, 19, 7, "#e8b470");
      rect(3, 8, 17, 1, "#ffdca4");
      rect(2, 15, 19, 1, "#b87c40");
      rect(3, 16, 17, 1, "#b87c40");
      rect(9, 17, 5, 4, "#d89c58");
      rect(13, 17, 1, 4, "#a86834");
    });
    px(11, 19, "#4a2418"); px(10, 19, "#4a2418");
    // 一人前から四人前の穴
    [[3, 11, 2, 2], [6, 11, 3, 3], [10, 10, 4, 5], [15, 10, 5, 5]].forEach(([x, y, w, h]) => {
      rect(x, y, w, h, "#4a2418");
      if (w > 2) for (const [cx, cy] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) px(cx, cy, "#c88c4c");
    });
    // 乾麺の束
    const sway = wave(f, 24);
    part(() => {
      for (let y = 2; y <= 12; y++) {
        const dx = Math.round(sway * (12 - y) / 9);
        ["#fff09c", "#f4b828", "#ffe060", "#d89410"].forEach((c, i) => {
          if (y === 2 && i % 2 === 0) return;
          px(10 + i + dx, y, c);
        });
      }
    });
    const t = f % 24;
    if (t < 8) { dot(17, 4, "#ffb820"); if (t < 4) { dot(16, 4, "#ffb820"); dot(18, 4, "#ffb820"); dot(17, 3, "#ffb820"); dot(17, 5, "#ffb820"); } }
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
return wooden_spaghetti_measure_8bit;
},
function(){
const fx_honey_splash_drop_8bit = (() => {
  // 蜂蜜の王冠飛沫　12fps・48コマ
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
    const t = f % 24;
    part(() => {
      disc(11, 17, 9, 3, "#c86c08");
      disc(11, 16, 9, 3, "#f4a410");
      disc(10, 16, 6, 2, "#ffc42c");
    });
    if (t >= 8) {
      const r = 2 + Math.floor((t - 8) / 2.4);
      for (let a = 0; a < 48; a++) {
        const x = 11 + Math.round(Math.cos(a / 48 * Math.PI * 2) * Math.min(8, r + 1));
        const y = 16 + Math.round(Math.sin(a / 48 * Math.PI * 2) * Math.min(2, r / 3));
        px(x, y, "#fff09c");
      }
    }
    rect(5, 15, 3, 1, "#fff6c8");
    const drop = (x, y) => part(() => {
      art(x - 2, y - 2, ["..a..", ".aab.", "aWabb", "aaabb", ".bbb."], { a: "#ffc020", b: "#d87c08", W: "#fffbe0" });
    });
    if (t < 8) {
      const y = 4 + Math.floor(t * t / 6.5);
      drop(11, y);
      if (t > 2) { dot(11, y - 4, "#f4a410"); }
    } else if (t < 19) {
      const k = t - 8;
      const h = [3, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1][k];
      part(() => {
        const w = 3 + Math.min(3, k >> 1);
        for (let x = 11 - w; x <= 11 + w; x++) {
          const spike = (x - (11 - w)) % 3 === 0 ? h : Math.max(1, h - 3);
          for (let y = 16 - spike; y <= 16; y++) px(x, y, y === 16 - spike ? "#fff09c" : x > 12 ? "#d87c08" : "#ffb81c");
        }
        rect(11 - w + 1, 15, w * 2 - 1, 1, "#ffd444");
      });
      const rise = [0, 2, 4, 5, 6, 6, 5, 4, 2, 1, 0][k];
      for (const [x, b] of [[11 - 4 - (k >> 1), 10], [11 + 4 + (k >> 1), 10], [11 - 1, 8], [11 + 3, 7]]) {
        const px0 = Math.max(3, Math.min(18, x)), y = b - rise + 2;
        part(() => { rect(px0, y, 2, 2, "#ffb81c"); px(px0, y, "#fffbe0"); });
      }
    } else {
      const s = t - 19;
      part(() => { rect(10, 2, 3, 1 + (s >> 1), "#ffc020"); px(10, 2, "#fffbe0"); });
      rect(9, 14, 5, 1, "#ffd444");
    }
    if (f % 16 < 6) { dot(18, 4, "#ffc828"); dot(17, 4, "#ffc828"); dot(19, 4, "#ffc828"); dot(18, 3, "#ffc828"); dot(18, 5, "#ffc828"); }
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
return fx_honey_splash_drop_8bit;
},
function(){
const ui_game_bounty_stars_8bit = (() => {
  // 五連の警戒星UI　12fps・48コマ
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
    // 両端が切れ込んだリボン台座
    part(() => {
      for (let y = 5; y <= 17; y++) {
        const notch = 2 - Math.min(2, Math.floor(Math.abs(y - 11) / 2));
        for (let x = 2 + notch; x <= 20 - notch; x++) {
          px(x, y, y <= 5 || y >= 17 ? "#d8303c" : y === 6 || y === 16 ? "#841428" : "#3c1024");
        }
      }
    });
    [[2, 6], [5, 11], [9, 6], [13, 11], [16, 6]].forEach(([x, y], i) => {
      // 左から順に赤熱して黄金色で残る
      const k = (f + 48 - 6 - i * 6) % 48;
      const hot = k < 6;
      const dim = k >= 43;
      const pal = hot ? { a: "#ffd040", b: "#ff3820" } : dim ? { a: "#b88858", b: "#885830" } : { a: "#fff27c", b: "#f4a810" };
      const pop = hot && k < 3 ? 1 : 0;
      part(() => art(x, y - pop, ["..a..", "aaaaa", ".aaa.", ".bbb.", ".b.b."], pal));
      if (hot || (!dim && (k >> 2) === 4)) px(x + 2, y + 2 - pop, "#ffffff");
      if (hot) { dot(x + 2, y < 9 ? 3 - (k >> 2) : 19 + (k >> 2), "#ffa820"); }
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
return ui_game_bounty_stars_8bit;
},
function(){
const concrete_pump_boom_truck_8bit = (() => {
  // コンクリート圧送車　12fps・48コマ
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
    const d = Math.round(wave(f, 48));
    // アウトリガー脚
    part(() => {
      for (const x of [8, 18]) { rect(x, 17, 2, 3, "#a8b0c8"); rect(x - 1, 20, 4, 1, "#f4a820"); }
    });
    part(() => {
      rect(2, 12, 6, 6, "#f4f8ff");
      rect(3, 11, 4, 1, "#f4f8ff");
      rect(3, 13, 3, 2, "#3c8cdc"); px(3, 13, "#c0ecff");
      rect(8, 15, 13, 3, "#e4e8f8");
      rect(2, 17, 19, 1, "#8c94b4");
      px(2, 16, "#ffd830");
      rect(9, 16, 11, 1, "#e4343c");
    });
    for (const x of [4, 13, 16]) {
      part(() => { rect(x, 17, 2, 3, "#3c3854"); rect(x - 1, 18, 4, 1, "#3c3854"); px(x, 18, "#c4c8dc"); px(x + 1, 18, "#8c90a8"); });
    }
    const arm = (x0, y0, x1, y1) => part(() => line(x0, y0, x1, y1, "#ffdc20"));
    part(() => rect(15, 13, 5, 2, "#c4ccdc"));
    arm(18, 13, 5, 10);
    arm(5, 10, 19, 6 + d);
    arm(19, 6 + d, 4, 2 + d);
    for (const [x, y] of [[18, 12], [5, 10], [19, 6 + d]]) px(x, y, "#e87808");
    // 先端ホースと生コン
    const hy = 3 + d;
    part(() => { rect(3, hy, 2, 4, "#6c6888"); px(3, hy, "#b0acc8"); });
    const t = f % 8;
    dot(3, hy + 4 + (t >> 2), "#9498b0");
    dot(4, hy + 4 + (((t + 4) % 8) >> 2), "#70748c");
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
return concrete_pump_boom_truck_8bit;
},
function(){
const lighthouse_foghorn_station_8bit = (() => {
  // 岬の霧笛舎　12fps・48コマ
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
    const blow = f % 24;
    const kick = blow >= 4 && blow < 9 ? 1 : 0;
    part(() => {
      rect(2, 18, 13, 3, "#8c849c");
      rect(3, 18, 5, 1, "#bcb4cc");
      rect(10, 19, 4, 2, "#64607c");
    });
    part(() => {
      rect(3, 9, 9, 9, "#f4f0ec");
      rect(10, 9, 2, 9, "#c4bccc");
      rect(5, 13, 3, 5, "#8c4c2c"); px(7, 15, "#ffd840");
      rect(4, 10, 3, 2, "#3c8cdc"); px(4, 10, "#c0ecff");
    });
    part(() => {
      for (let i = 0; i < 6; i++) rect(7 - i, 3 + i, 1 + i * 2, 1, i < 2 ? "#ff6a54" : "#d82c34");
      rect(2, 8, 11, 1, "#a01828");
      px(4, 7, "#ff9078"); px(5, 6, "#ff9078");
    });
    for (const y of [9, 15]) {
      part(() => {
        rect(11, y, 4, 2, "#e8a420");
        rect(11, y, 4, 1, "#ffdc58");
        rect(14, y - 1, 1, 4, "#f4b828");
        rect(15 + kick, y - 2, 2, 6, "#ffcc30");
        rect(15 + kick, y - 2, 2, 1, "#fff09c");
        rect(16 + kick, y - 1, 1, 4, "#7c3c10");
      });
    }
    // 音波の輪
    for (const o of [0, 8]) {
      const k = (blow + 24 - 4 - o) % 24;
      if (k >= 12) continue;
      const x = 18 + (k >> 2), h = 2 + (k >> 2);
      for (const cy of [10, 16]) {
        const hh = Math.min(h, 3);
        for (let y = -hh; y <= hh; y++) {
          const bend = Math.abs(y) === hh ? -1 : 0;
          dot(Math.min(20, x + bend), cy + y, o ? "#b8e4ff" : "#4c9ce4");
        }
      }
    }
    dot(17, 3, "#d0d8f0"); dot(18, 2 + (f % 24 < 12 ? 0 : 1), "#d0d8f0"); dot(19, 3, "#d0d8f0");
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
return lighthouse_foghorn_station_8bit;
},
function(){
const stained_glass_prism_sword_8bit = (() => {
  // ステンドグラスの彩光剣　12fps・48コマ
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
      px(11, 2, "#ffffff");
      rect(10, 3, 3, 1, "#e8ecfc");
      rect(9, 4, 5, 10, "#e8ecfc");
      rect(13, 4, 1, 10, "#98a0c4");
      rect(9, 4, 1, 10, "#ffffff");
    });
    const glass = ["#e8303c", "#e8303c", "#ffd020", "#ffd020", "#2c78f0", "#2c78f0"];
    const light = ["#ffa0a0", "#ffa0a0", "#fff8a0", "#fff8a0", "#98d0ff", "#98d0ff"];
    const sweep = 14 - (f % 24);
    for (let y = 4; y <= 13; y++) {
      const seg = Math.floor((y - 4) / 3) * 2 % 6;
      const idx = y >= 13 ? 0 : seg;
      const edge = (y - 4) % 3 === 2 && y < 13;
      for (let x = 10; x <= 12; x++) {
        const near = Math.abs(y + (x - 11) - sweep);
        px(x, y, near < 1 ? "#ffffff" : edge ? "#4c2c58" : near < 2.5 ? light[idx] : glass[idx]);
      }
    }
    px(11, 3, sweep < 4 ? "#ffffff" : "#b060e0");
    part(() => {
      rect(6, 14, 11, 2, "#c8d0ec");
      rect(6, 14, 11, 1, "#ffffff");
      rect(4, 12, 2, 3, "#e8ecfc"); rect(17, 12, 2, 3, "#c8d0ec");
      px(5, 15, "#98a0c4"); px(17, 15, "#98a0c4");
      rect(10, 14, 3, 2, "#34c890"); px(10, 14, "#c0ffe0");
    });
    part(() => { rect(10, 17, 3, 2, "#5c3c8c"); px(10, 17, "#9870c8"); px(12, 18, "#5c3c8c"); });
    part(() => { rect(9, 20, 5, 1, "#c8d0ec"); rect(10, 19, 3, 2, "#ffd020"); px(10, 19, "#fff8a0"); });
    // 切っ先へ抜ける虹色の光
    const t = f % 24;
    const rainbow = ["#ff5060", "#ffa020", "#ffe030", "#40d060", "#40a0ff", "#a060f0"];
    for (let i = 0; i < 6; i++) {
      const y = 16 - t + i;
      if (y >= 2 && y <= 12) { dot(7, y, rainbow[i]); dot(15, y + 1, rainbow[i]); }
    }
    if (t >= 14 && t < 20) { dot(15, 3, "#ffc828"); dot(14, 3, "#ffc828"); dot(16, 3, "#ffc828"); dot(15, 2, "#ffc828"); dot(15, 4, "#ffc828"); }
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
return stained_glass_prism_sword_8bit;
},
function(){
const hair_ice_frost_twig_8bit = (() => {
  // 枯れ枝の氷の花髪　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    const sway = Math.round(wave(f, 48));
    const tip = Math.round(wave(f, 24, 1.4));
    // カールする氷の繊維
    part(() => {
      const strands = [
        [[6, 17], [3, 15], [2, 12], [3 + sway, 10], [5 + sway, 11]],
        [[8, 16], [5, 13], [4, 9], [5 + sway, 6], [7 + sway, 6], [7 + sway, 8]],
        [[10, 14], [7, 10], [7, 6], [8 + tip, 3], [11 + tip, 3], [11 + tip, 5]],
        [[12, 13], [10, 9], [11, 6], [13 + sway, 4], [15 + sway, 5]],
        [[14, 11], [13, 8], [15, 5], [17 + tip, 3], [18 + tip, 5], [17 + tip, 6]],
        [[16, 10], [15, 8], [17, 7]]
      ];
      strands.forEach((p, i) => {
        for (let j = 1; j < p.length; j++) {
          line(p[j - 1][0] + 1, p[j - 1][1], p[j][0] + 1, p[j][1], i % 2 ? "#b4dcfc" : "#d8f0ff");
        }
        for (let j = 1; j < p.length; j++) line(p[j - 1][0], p[j - 1][1], p[j][0], p[j][1], "#ffffff");
      });
      line(8, 15, 6, 11, "#8cc0f0"); line(11, 12, 9, 8, "#8cc0f0"); line(14, 10, 13, 6, "#8cc0f0");
    });
    part(() => {
      line(3, 20, 19, 9, "#8c5434");
      line(4, 20, 20, 9, "#5c3028");
      line(5, 18, 18, 9, "#b47c50");
      line(12, 15, 16, 18, "#6c3c2c"); line(16, 18, 19, 18, "#6c3c2c");
      line(17, 10, 19, 6, "#8c5434");
    });
    px(7, 17, "#e0a870"); px(13, 13, "#e0a870");
    [[3, 4, 0], [19, 13, 16], [9, 19, 32]].forEach(([x, y, o]) => {
      const t = (f + o) % 48;
      if (t < 12) {
        dot(x, y, "#48a8f0");
        if (t >= 3 && t < 9) { dot(x - 1, y, "#48a8f0"); dot(x + 1, y, "#48a8f0"); dot(x, y - 1, "#48a8f0"); dot(x, y + 1, "#48a8f0"); }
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
return hair_ice_frost_twig_8bit;
},
function(){
const claw_capsule_arm_8bit = (() => {
  // 三本爪とカプセル　12fps・48コマ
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
    const ease = (a, b) => { const u = Math.max(0, Math.min(1, (f - a) / (b - a))); return u * u * (3 - 2 * u); };
    const open = Math.round(2 * (1 - ease(2, 12) + ease(40, 47)) / 2 * 1);
    const lift = Math.round(2 * (ease(14, 22) - ease(32, 40)));
    const sway = f >= 20 && f < 34 ? Math.round(wave(f - 20, 14)) : 0;
    const x = 11 + sway, y = 6 - lift;
    const cy = 16 - lift;
    // 奥の爪
    part(() => { rect(x - 1, y + 1, 2, 5, "#981428"); });
    part(() => {
      disc(x, cy, 3, 3, "#c4ecff");
      for (let j = 0; j <= 3; j++) {
        const w = [3, 3, 2, 1][j];
        rect(x - w, cy + j, w * 2 + 1, 1, j > 1 ? "#e08008" : "#ffc020");
      }
      rect(x - 3, cy, 7, 1, "#fff0a0");
      px(x - 2, cy - 1, "#ffffff"); px(x - 1, cy - 2, "#ffffff");
      px(x + 1, cy - 2, "#ff5c94"); px(x + 1, cy - 1, "#ff5c94"); px(x + 2, cy - 1, "#d02c6c");
    });
    for (const s of [-1, 1]) {
      const ex = x + s * (6 + open);
      const tx = x + s * (3 + open);
      part(() => {
        line(x + s * 2, y + 1, ex, y + 6, "#f0303c");
        line(ex, y + 6, ex, y + 10, "#f0303c");
        line(ex, y + 10, tx, y + 12, "#c01830");
        px(ex, y + 6, "#ff9c90");
      });
    }
    if (lift < 2 || f < 24) rect(x - 1, 2, 2, Math.max(1, y - 2), "#b8c0dc");
    part(() => {
      for (let j = 2; j < y - 1; j++) { px(x - 1, j, "#e8ecfc"); px(x, j, "#8c94b4"); }
      rect(x - 3, y - 1, 7, 3, "#c8d0e8");
      rect(x - 3, y - 1, 7, 1, "#ffffff");
      rect(x - 3, y + 1, 7, 1, "#8c94b4");
      px(x, y, "#f0303c");
    });
    if (f >= 22 && f < 30) { dot(3, 3, "#ffc828"); dot(2, 3, "#ffc828"); dot(4, 3, "#ffc828"); dot(3, 2, "#ffc828"); dot(3, 4, "#ffc828"); }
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
return claw_capsule_arm_8bit;
}
]);
