window.pixelBatch("6351-8bit",[
function(){
const frost_petal_swirl_8bit = (() => {
  // 氷の花びらの旋回光　12fps・48コマ
  const S = 24, N = 48;
  const K = "#173a72";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const rot = f / 48 * Math.PI * 2 / 3;
    for (let k = 0; k < 3; k++) {
      const base = k * Math.PI * 2 / 3 + rot;
      part(() => {
        for (let r = 3.6; r <= 8; r += 0.4) {
          const a = base + r * 0.27, x = 11 + Math.cos(a) * r, y = 11.5 + Math.sin(a) * r;
          px(x, y, "#5cc8f4");
          if (r > 4.4 && r < 7.4) {
            px(x + 1, y, "#b8f0ff");
            px(x, y + 1, "#2b86d8");
          }
        }
        const t = base + 8 * 0.27, tx = Math.round(11 + Math.cos(t) * 7.6), ty = Math.round(11.5 + Math.sin(t) * 7.6);
        box(tx - 1, ty, 3, 1, "#b8f0ff");
        box(tx, ty - 1, 1, 3, "#b8f0ff");
        px(tx, ty, "#ffffff");
      });
    }
    part(() => {
      art(9, 10, [
        "..c..",
        ".cwc.",
        "cwwwc",
        ".cwc.",
        "..c.."
      ], { c: "#7fdcff", w: "#ffffff" });
    });
    const flash = f % 24;
    if (flash < 8) spark(11, 12, flash > 1 && flash < 6 ? 3 : 2, "#8fe4ff");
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
return frost_petal_swirl_8bit;
},
function(){
const vintage_sidecar_van_8bit = (() => {
  // 小さな三輪配達バン　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const up = f % 12 < 6 ? 0 : 1;
    // 荷台（上がクリーム、下が緑）
    part(() => {
      box(6, 5 - up, 8, 1, "#fffaf0");
      box(5, 6 - up, 10, 4, "#fff0c8");
      box(5, 10 - up, 10, 6, "#3f9e62");
      box(5, 10 - up, 10, 1, "#7ed08a");
      box(5, 15 - up, 10, 1, "#25704a");
      box(8, 7 - up, 4, 2, "#c98a48");
      box(9, 7 - up, 1, 2, "#8a5430");
    });
    // 運転台
    part(() => {
      box(15, 8, 4, 1, "#fff0c8");
      box(15, 9, 5, 4, "#fff0c8");
      box(16, 9, 3, 3, "#58bdf0");
      px(16, 9, "#e8fbff"); px(17, 9, "#e8fbff"); px(16, 10, "#e8fbff");
      box(15, 13, 6, 3, "#3f9e62");
      px(20, 13, "#ffd33c");
      box(15, 15, 6, 1, "#25704a");
    });
    const spoke = Math.floor(f / 3) % 4;
    for (const wx of [8, 17]) {
      part(() => {
        ell(wx, 17.5, 2.4, 2.4, "#3b3150");
        box(wx - 1, 17, 3, 2, "#3b3150");
        px(wx, 17, "#e8ecf6"); px(wx, 18, "#8f98b4");
        const o = [[-1, 0], [0, -1], [1, 0], [0, 1]][spoke];
        px(wx + o[0], 17.5 + o[1], "#c4cbe0");
      });
    }
    // 排気の輪
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 12) % 24;
      const x = Math.round(3.6 - t / 14), y = Math.round(16 - t / 3);
      const c = t < 14 ? "#7d86a8" : "#a9b2cc";
      if (t < 20) {
        dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
        if (t > 8) { dot(x, y, "#ffffff"); }
      }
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
return vintage_sidecar_van_8bit;
},
function(){
const quest_compass_ribbon_8bit = (() => {
  // 頭上のクエスト方位帯　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const x = 11 + Math.round(Math.sin(f / 48 * Math.PI * 2) * 6);
    const center = Math.abs(x - 11) <= 1;
    part(() => {
      box(3, 8, 17, 1, "#ffd054");
      box(2, 9, 19, 6, "#27366c");
      box(3, 9, 17, 1, "#4a62a8");
      box(3, 15, 17, 1, "#c88a22");
      for (let i = 4; i <= 18; i += 2) px(i, i % 4 === 3 ? 12 : 13, "#9fc4ff");
      box(4, 11, 1, 2, "#e8f2ff"); box(18, 11, 1, 2, "#e8f2ff");
    });
    part(() => {
      art(x - 3, 8, [
        "...y...",
        "..yYy..",
        ".yYwYo.",
        "yYwwYYo",
        ".yYYYo.",
        "..yYo..",
        "...o..."
      ], { y: "#ffe27a", Y: "#ffb820", w: "#fffbe0", o: "#d07a14" });
    });
    if (center) {
      spark(11, 4, 2, "#ffb820");
      dot(9, 2, "#e89018"); dot(13, 2, "#e89018"); dot(9, 6, "#e89018"); dot(13, 6, "#e89018");
      spark(11, 19, 1, "#ffb820");
    } else {
      dot(11, 5, "#d07a14"); dot(11, 6, "#ffb820"); dot(11, 18, "#d07a14");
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
return quest_compass_ribbon_8bit;
},
function(){
const stone_mill_bakery_8bit = (() => {
  // 石臼粉ひき小屋のパン店　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      box(12, 4, 3, 6, "#a9a4b8");
      box(14, 4, 1, 6, "#736c88");
      box(12, 4, 3, 1, "#d8d4e4");
    });
    part(() => {
      box(4, 12, 11, 9, "#c4bfd2");
      for (let y = 13; y < 21; y += 2) {
        for (let x = 4 + (y % 4 === 1 ? 1 : 3); x < 15; x += 4) px(x, y, "#8d86a4");
      }
      box(13, 12, 2, 9, "#98919f");
      box(5, 16, 3, 5, "#8a4a28");
      box(6, 15, 1, 1, "#8a4a28");
      px(7, 18, "#ffd054");
      box(10, 14, 3, 3, f % 24 < 16 ? "#ffe06a" : "#ffc23c");
      box(11, 14, 1, 3, "#8a4a28");
    });
    part(() => {
      for (let j = 0; j < 7; j++) {
        const x0 = 9 - Math.round(j * 1.1), x1 = 9 + Math.round(j * 1.1);
        box(x0, 5 + j, x1 - x0 + 1, 1, j % 2 ? "#b8342c" : "#e4563c");
        px(x0, 5 + j, "#ff8a5c");
      }
    });
    const rot = f / 24 * Math.PI / 2;
    part(() => {
      ell(16.5, 16.5, 3.6, 3.6, "#c4813c");
      ell(16.5, 16.5, 2.2, 2.2, "#5a3020");
      for (let k = 0; k < 4; k++) {
        const a = rot + k * Math.PI / 2;
        line(16.5, 16.5, 16.5 + Math.cos(a) * 3.8, 16.5 + Math.sin(a) * 3.8, "#f0bc6c");
      }
      box(16, 16, 2, 2, "#8a4a28");
    });
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 12) % 24;
      const x = 13 + Math.round(t / 7), y = 3 - Math.floor(t / 14);
      if (t < 20) {
        dot(x, y, "#ffffff"); dot(x + 1, y, "#cfd4e6");
        dot(x - 1, y, "#a2a8c2"); dot(x, y - 1, "#a2a8c2"); dot(x + 1, y + 1, "#a2a8c2");
      }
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
return stone_mill_bakery_8bit;
},
function(){
const crystal_buckler_shield_8bit = (() => {
  // 蒼水晶の小円盾バックラー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1c40";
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
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      for (let y = 3; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          const dx = x - 11.5, dy = y - 11.5, d = dx * dx + dy * dy;
          if (d > 77) continue;
          if (d > 46) px(x, y, dx + dy < -5 ? "#f4f8ff" : dx + dy > 5 ? "#6f7a9e" : "#b4bfda");
          else px(x, y, "#34406e");
        }
      }
      for (const [x, y] of [[11, 4], [4, 11], [19, 12], [12, 19]]) px(x, y, "#3c4668");
    });
    part(() => {
      art(7, 6, [
        "...LLLL...",
        "..LLLLLB..",
        ".cLLwwBBd.",
        "ccLwwBBddd",
        "ccwwBBBddd",
        "ccwBBBBddd",
        "ccBBBBdddd",
        ".cBBBdddd.",
        "..BBdddd..",
        "...dddd..."
      ], { L: "#a8f4ff", c: "#38b8f4", B: "#1f7ce0", d: "#14489c", w: "#ffffff" });
    });
    // 青い魔法の膜が斜めに横切る
    const s = 6 + (f % 24) * 1.7;
    for (let y = 4; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        const d = x + y - Math.round(s);
        if ((x - 11.5) ** 2 + (y - 11.5) ** 2 > 62) continue;
        if (d === 0) px(x, y, "#e4fdff");
        else if (d === 1 || d === -1) px(x, y, "#6fe0ff");
      }
    }
    if (f % 24 >= 14 && f % 24 < 20) spark(18, 5, f % 24 >= 16 && f % 24 < 18 ? 2 : 1, "#38b8f4");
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
return crystal_buckler_shield_8bit;
},
function(){
const blooming_magnolia_twig_8bit = (() => {
  // ふっくら白木蓮の枝　12fps・48コマ
  const S = 24, N = 48;
  const K = "#47273c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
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
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.round(Math.sin(f / 48 * Math.PI * 2) * 0.9);
    part(() => {
      line(3, 20, 8, 16, "#8a5234"); line(4, 20, 9, 16, "#5c3222");
      line(8, 16, 13, 12, "#8a5234"); line(9, 16, 14, 12, "#5c3222");
      line(7, 16, 5, 14, "#8a5234");
      px(10, 17, "#8a5234"); px(11, 17, "#8a5234");
    });
    // つぼみ
    part(() => {
      art(3 + s, 9, [
        ".w..",
        "wws.",
        "wwss",
        "wpps",
        ".gg."
      ], { w: "#fffefa", s: "#dcd0e8", p: "#f49ac0", g: "#6a9a3c" });
    });
    // 後ろ側の花びら
    part(() => { ell(14 + s, 5.5, 2.4, 3.4, "#f2eaf6"); px(13 + s, 4, "#ffffff"); });
    part(() => { ell(11.2 + s, 7.6, 2.8, 2.2, "#fffefa"); box(10 + s, 9, 3, 1, "#dcd0e8"); });
    part(() => { ell(17.2 + s, 8, 2.6, 2.2, "#fffefa"); box(16 + s, 9, 3, 1, "#dcd0e8"); });
    // 手前の大きな花びら
    part(() => {
      ell(12.6 + s, 10.5, 2.4, 3, "#fffefa");
      px(12 + s, 12, "#f49ac0"); px(13 + s, 13, "#f49ac0"); px(13 + s, 12, "#ffc4da");
    });
    part(() => {
      ell(16.4 + s, 10.8, 2.3, 2.8, "#f6eef8");
      px(16 + s, 12, "#f49ac0"); px(16 + s, 13, "#f49ac0"); px(18 + s, 10, "#dcd0e8");
    });
    px(14 + s, 8, "#ffc61e"); px(15 + s, 8, "#ffe27a"); px(14 + s, 9, "#e8900c"); px(15 + s, 9, "#ffc61e");
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t > 30) continue;
      const x = [5, 19, 8][k] + Math.round(Math.sin(t / 5)), y = [6, 16, 4][k] - Math.floor(t / 9);
      dot(x, y, "#e8a018");
      if (t > 8 && t < 20) { dot(x - 1, y, "#ffd45c"); dot(x + 1, y, "#ffd45c"); }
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
return blooming_magnolia_twig_8bit;
},
function(){
const wooden_mallet_chisel_8bit = (() => {
  // 木彫りの丸槌とのみ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1620";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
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
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f % 24;
    // 0=打撃、1=振り上げきった状態
    const u = t < 3 ? 0 : t < 12 ? (t - 3) / 9 : t < 19 ? 1 : (24 - t) / 5;
    const dx = Math.round(u * 3), dy = -Math.round(u * 3);
    const press = t < 3 ? 1 : 0;
    part(() => {
      box(6, 11 + press, 4, 4, "#d48a42");
      box(6, 11 + press, 1, 4, "#f4bc70"); box(9, 11 + press, 1, 4, "#8e4e24");
      box(6, 15 + press, 4, 1, "#e0a82c");
      box(7, 16 + press, 2, 3, "#b8c4dc"); box(7, 16 + press, 1, 3, "#f4f8ff");
      box(6, 19, 4, 2, "#8d9abc"); box(6, 19, 3, 1, "#e8eefc");
    });
    part(() => {
      line(11 + dx, 8 + dy, 18 + dx, 14 + dy, "#c47a34");
      line(12 + dx, 8 + dy, 18 + dx, 13 + dy, "#e8a458");
      line(11 + dx, 9 + dy, 17 + dx, 14 + dy, "#8e4e24");
    });
    part(() => {
      art(3 + dx, 5 + dy, [
        ".ooLLLLLL.",
        "ooooLLLLLL",
        "oroomMMMMM",
        "oroomMMMMM",
        "ooooddMddd",
        ".oodddddd."
      ], { o: "#f6cc84", r: "#a86430", m: "#a0582a", L: "#e09c52", M: "#c47a34", d: "#8e4e24" });
    });
    // 跳ねる木くず
    if (t < 14) {
      const k = t / 13, h = Math.sin(k * Math.PI) * 5;
      for (const [x, y, c] of [
        [5 - k * 2.5, 19 - h, "#c47a34"],
        [11 + k * 4, 20 - h * 0.8, "#a0582a"],
        [12 + k * 2, 18 - h, "#e09c52"]
      ]) { dot(x, y, c); dot(x + 1, y, "#6a3418"); }
    }
    if (t < 3) { dot(3, 9, "#ffb820"); dot(2, 8, "#ffb820"); dot(3, 12, "#ffb820"); dot(2, 12, "#ffb820"); }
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
return wooden_mallet_chisel_8bit;
},
function(){
const acorn_cap_goblin_8bit = (() => {
  // どんぐり帽子の小妖精　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1620";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f % 24;
    const hop = t < 14 ? Math.round(Math.sin(t / 14 * Math.PI) * 3) : 0;
    const sq = t >= 14 && t < 18 ? 1 : 0;
    const y = -hop;
    // 影
    const w = 5 - Math.floor(hop / 2);
    for (let x = 11 - w; x <= 11 + w; x++) dot(x, 21, "#6d6488");
    // 体
    part(() => {
      ell(11, 17 + y, 4.2, 2.4, "#5cae4c");
      box(9, 18 + y, 5, 2, "#38804a");
      box(7, 19 + y, 3, 2, "#7cc85c"); box(13, 19 + y, 3, 2, "#7cc85c");
    });
    // 顔（帽子の影の中で目が光る）
    part(() => {
      ell(11, 14 + y + sq, 5.4, 2.6, "#3a2438");
      if (f % 48 < 44) {
        box(8, 14 + y + sq, 2, 2, "#ffe43c"); box(13, 14 + y + sq, 2, 2, "#ffe43c");
        px(8, 14 + y + sq, "#fffbd0"); px(13, 14 + y + sq, "#fffbd0");
      } else {
        box(8, 15 + y + sq, 2, 1, "#ffc82c"); box(13, 15 + y + sq, 2, 1, "#ffc82c");
      }
    });
    part(() => {
      const c = y + sq;
      line(12, 6 + c, 14, 4 + c, "#8a5230"); line(11, 6 + c, 13, 4 + c, "#b8783c");
      const rows = [[9, 13], [6, 16], [5, 17], [4, 18], [4, 18], [3, 19], [3, 19]];
      rows.forEach(([a, b], j) => {
        for (let x = a; x <= b; x++) {
          let col = (x + j * 2) % 4 < 2 ? "#c4803c" : "#a0602c";
          if ((x + j) % 4 === 0) col = "#7a4422";
          if (j < 3 && x < 10 && (x + j) % 4 !== 0) col = "#e4a458";
          if (j === 6) col = x % 2 ? "#8a5028" : "#b06c30";
          px(x, 6 + j + c, col);
        }
      });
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
return acorn_cap_goblin_8bit;
},
function(){
const botanical_illustrator_8bit = (() => {
  // 虫眼鏡とスケッチの植物画家　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1a28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bob = f % 24 < 12 ? 0 : 1;
    // 体とエプロン
    part(() => {
      box(7, 14, 9, 7, "#3c9a8c");
      box(9, 15, 5, 6, "#fff0cc");
      px(9, 14, "#c89a58"); px(13, 14, "#c89a58");
      box(9, 18, 5, 1, "#d8b478");
    });
    // 顔
    part(() => {
      box(7, 8 + bob, 9, 6, "#ffd2aa");
      box(8, 14 + bob, 7, 1, "#ffd2aa");
      box(6, 8 + bob, 2, 4, "#8a4a2c"); box(15, 8 + bob, 2, 4, "#8a4a2c");
      box(7, 8 + bob, 9, 1, "#8a4a2c");
      const blink = f % 48 >= 40 && f % 48 < 43;
      box(9, 10 + bob, 1, blink ? 1 : 2, "#2b1a28"); box(13, 10 + bob, 1, blink ? 1 : 2, "#2b1a28");
      px(8, 12 + bob, "#ff8a8a"); px(14, 12 + bob, "#ff8a8a");
      box(11, 13 + bob, 2, 1, "#c4505c");
    });
    // 麦わら帽子
    part(() => {
      box(8, 3 + bob, 7, 2, "#ffd860"); box(9, 3 + bob, 3, 1, "#fff0a8");
      box(8, 5 + bob, 7, 1, "#e0443c");
      box(4, 6 + bob, 15, 2, "#f0b83c"); box(5, 6 + bob, 13, 1, "#ffd860");
    });
    // 赤い野花
    part(() => {
      line(4, 13, 4, 18, "#48a040");
      box(2, 10, 5, 3, "#ee3c4c"); box(3, 9, 3, 5, "#ee3c4c");
      px(3, 10, "#ff8a8a"); px(4, 11, "#ffd23c");
    });
    part(() => { box(4, 16, 3, 3, "#ffd2aa"); });
    // 画帳に描き進める
    part(() => {
      box(12, 15, 9, 6, "#fffdf4");
      box(20, 15, 1, 6, "#c8c0d8");
      const p = Math.floor(f / 3);
      const strokes = [[14, 19], [15, 18], [15, 19], [16, 17], [16, 18], [17, 16], [17, 17], [18, 17]];
      strokes.slice(0, Math.min(strokes.length, p % 16 + 1)).forEach(([x, y], i) => {
        px(x, y, i < 5 ? "#3c9a48" : "#e8445c");
      });
    });
    const hx = 16 + Math.round(Math.sin(f / 6 * Math.PI) * 1.4), hy = 13 + (f % 12 < 6 ? 0 : 1);
    part(() => {
      line(hx + 1, hy + 1, hx + 3, hy - 2, "#a86430");
      px(hx, hy + 2, "#2b1a28");
      box(hx + 1, hy, 2, 2, "#ffd2aa");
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
return botanical_illustrator_8bit;
},
function(){
const voice_memo_wave_pill_8bit = (() => {
  // 音声メモの波形カプセル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#12122e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      const rows = [[5, 17], [3, 19], [3, 19], [2, 20], [2, 20], [2, 20], [2, 20], [2, 20], [2, 20], [3, 19], [3, 19], [5, 17]];
      rows.forEach(([a, b], j) => {
        box(a, 6 + j, b - a + 1, 1, j === 1 ? "#4c5cac" : j > 8 ? "#202660" : "#2e3884");
      });
      px(5, 7, "#8c9ce8"); px(6, 7, "#8c9ce8"); px(4, 8, "#8c9ce8");
    });
    // 録音灯
    const on = f % 24 < 14;
    box(4, 11, 3, 2, on ? "#ff4458" : "#8c2440");
    box(5, 10, 1, 4, on ? "#ff4458" : "#8c2440");
    if (on) px(4, 11, "#ffc0c8");
    const a = f / 48 * Math.PI * 2;
    for (let i = 0; i < 5; i++) {
      const v = Math.abs(Math.sin(a * [2, 3, 4, 3, 2][i] + i * 1.3));
      const h = 1 + Math.round(v * [2, 3, 4, 3, 2][i] * 0.75 + (i === 2 ? 0.5 : 0));
      const x = 9 + i * 2;
      box(x, 12 - h, 1, h * 2, "#48d8ff");
      px(x, 12 - h, "#d4faff");
      px(x, 11 + h, "#2a94e0");
    }
    if (on) { dot(5, 3, "#ff4458"); dot(3, 4, "#ff4458"); dot(7, 4, "#ff4458"); }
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
return voice_memo_wave_pill_8bit;
}
]);
