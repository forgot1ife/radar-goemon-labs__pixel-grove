window.pixelBatch("9891-8bit",[
function(){
const daily_toothpaste_brush_8bit = (() => {
  // 歯磨きセット　12fps・48コマ
  const S = 24, N = 48;
  const K = "#172c4c";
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
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    // ミント色のチューブ
    rect(3, 3, 8, 2, "#2cac8c");
    for (const x of [4, 6, 8]) px(x, 3, "#9cf0d4");
    for (let y = 5; y <= 16; y++) {
      const a = y < 11 ? 3 : 4, b = y < 11 ? 10 : 9;
      for (let x = a; x <= b; x++) px(x, y, x === a ? "#ccffec" : x >= b - 1 ? "#28a484" : "#58dcb4");
    }
    art(4, 6, ["WW.WW", "WWWWW", "WWWWW", ".WWW.", ".W.W."], { W: "#ffffff" });
    rect(4, 13, 6, 1, "#ffffff"); px(9, 13, "#c4e8e0");
    rect(5, 17, 4, 1, "#14745c");
    rect(4, 18, 6, 3, "#eef3ff"); rect(5, 18, 1, 3, "#aab8dc"); rect(7, 18, 1, 3, "#aab8dc"); rect(9, 18, 1, 3, "#aab8dc");
    // 青い歯ブラシ
    rect(16, 10, 2, 10, "#2c84e8"); rect(16, 10, 1, 10, "#84d0ff"); rect(16, 20, 2, 1, "#1854ac");
    rect(16 + sway, 4, 3, 7, "#2c84e8");
    rect(16 + sway, 4, 1, 7, "#84d0ff"); rect(18 + sway, 5, 1, 6, "#1854ac");
    px(17, 15, "#ffffff"); px(17, 17, "#ffffff");
    for (let y = 4; y <= 9; y++) rect(13 + sway, y, 3, 1, y % 2 ? "#8cb0f4" : "#ffffff");
    // 泡
    art(12 + sway, 2, [".ww..", "wwww.", "vwwww", "..vv."], { w: "#ffffff", v: "#c8dcff" });
    spark(20, 13, (f % 24) - 3, "#38b8f4");
    spark(13, 14, (f % 24) - 14, "#30c8a0");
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
return daily_toothpaste_brush_8bit;
},
function(){
const daily_shampoo_pump_8bit = (() => {
  // 青いシャンプー瓶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#122c54";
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
    const p = f % 24, press = p >= 8 && p < 14 ? 1 : 0;
    // ポンプ
    rect(11, 5 + press, 2, 4 - press, "#b8c4e4");
    rect(7, 3 + press, 8, 2, "#ffffff"); rect(9, 4 + press, 6, 1, "#b4c0e4");
    px(7, 5 + press, "#e4ecff");
    rect(9, 8, 6, 2, "#f2f6ff"); rect(9, 9, 6, 1, "#98aad8");
    // ボトル
    const span = [[8, 15], [7, 16], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [7, 16]];
    span.forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, 10 + j, x >= b - 1 ? "#1286c4" : x <= a + 1 ? "#7ce8fc" : "#2cc4ec");
    });
    rect(7, 12, 1, 6, "#e4ffff");
    oval(11.5, 15.5, 3.6, 3.4, "#ffffff");
    art(10, 13, [".bb.", ".bb.", "bbbb", "bBbb", ".bb."], { b: "#1678d8", B: "#90e0ff" });
    if (press && p >= 10) { dot(7, 7 + (p - 10), "#58c8f8"); dot(7, 6 + (p - 10), "#ffffff"); }
    // 昇る泡玉
    for (const [x, dir, off] of [[3, 1, 0], [20, -1, 16], [3, 1, 28], [20, -1, 40]]) {
      const q = (f + off) % 48, y = 19 - Math.floor(q / 3), bx = x + (Math.floor(q / 8) % 2) * dir;
      if (q < 4) dot(bx, y, "#3c9ce8");
      else if (q < 43) {
        dot(bx, y, "#ffffff");
        for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(bx + i, y + j, "#3c94e0");
      } else for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(bx + i, y + j, "#58b4f4");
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
return daily_shampoo_pump_8bit;
},
function(){
const daily_paper_rolls_pair_8bit = (() => {
  // 予備の紙ロール二巻　12fps・48コマ
  const S = 24, N = 48;
  const K = "#262a50";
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
    const roll = (a, b, top, bottom, upper) => {
      const cx = (a + b) / 2, half = (b - a + 1) / 2;
      if (upper) oval(cx, bottom + 1, half, 1.9, "#525a90");
      oval(cx, bottom, half - 0.4, 1.7, "#a8b2dc");
      for (let x = a; x <= b; x++) {
        const c = x >= b - 1 ? "#98a2d0" : x >= b - 4 ? "#c4cdf0" : x <= a + 1 ? "#ffffff" : "#e6ebfd";
        rect(x, top, 1, bottom - top + 1, c);
      }
      oval(cx, top, half - 0.4, 2.3, "#8c96c4");
      oval(cx, top - 0.3, half - 1.2, 1.7, "#ffffff");
      if (upper) { oval(cx, top, 3, 1.3, "#c89058"); rect(Math.floor(cx), top, 2, 1, "#5c3820"); }
    };
    roll(8, 20, 14, 19, false);
    roll(4, 16, 5, 10, true);
    // そよ風に揺れる垂れた紙
    for (let y = 6; y <= 17; y++) {
      const s = y >= 11 ? Math.round(Math.sin(f * Math.PI / 12 - (y - 11) * 0.6) * (y - 10) / 4) : 0;
      const x = 5 + s;
      rect(x, y, 5, 1, "#ffffff");
      px(x + 4, y, "#6c76aa"); px(x - 1, y, y > 7 ? "#6c76aa" : "#dce3fa");
      if (y === 13) { px(x, y, "#a8b4e0"); px(x + 2, y, "#a8b4e0"); }
      if (y === 17) { px(x + 1, y, "#b4bee6"); px(x + 3, y, "#b4bee6"); }
    }
    spark(20, 6, (f % 24) - 8, "#58b0f0");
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
return daily_paper_rolls_pair_8bit;
},
function(){
const daily_tissue_box_blue_8bit = (() => {
  // 青いティッシュ箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#17305c";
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
    for (let x = 18; x <= 20; x++) rect(x, 31 - x, 1, 7, "#3c8cd0");
    rect(6, 11, 15, 1, "#d8f4ff"); rect(5, 12, 15, 1, "#c0eaff"); rect(4, 13, 15, 1, "#aae0ff");
    rect(3, 14, 15, 7, "#68c0f4");
    rect(3, 14, 15, 1, "#e8faff"); rect(3, 20, 15, 1, "#3c94d8");
    rect(8, 12, 8, 1, "#1c4878");
    // 花柄
    for (const [x, y, c] of [[4, 16, "#ffffff"], [9, 17, "#ff8cb8"], [14, 16, "#ffffff"]]) {
      art(x, y, [".p.", "pyp", ".p."], { p: c, y: "#ffc824" });
    }
    px(19, 15, "#c8ecff"); px(19, 17, "#ff8cb8");
    // そよ風に揺れるティッシュ
    const rows = [[[13, 13]], [[8, 8], [12, 14]], [[8, 9], [12, 14]], [[8, 14]], [[8, 15]], [[9, 15]], [[9, 14]], [[10, 13]], [[9, 14]], [[10, 13]]];
    rows.forEach((segs, j) => {
      const y = 3 + j;
      const amp = j < 4 ? 1.4 : j < 7 ? 0.8 : 0;
      const dx = Math.round(Math.sin(f * Math.PI / 12 - j * 0.25) * amp);
      for (const [a, b] of segs) {
        for (let x = a; x <= b; x++) px(x + dx, y, x === b ? "#b8c6ee" : x >= b - 1 ? "#dee6fc" : "#ffffff");
      }
      if (j >= 3 && j <= 8) px(13 - Math.floor((j - 3) / 2) + dx, y, "#a4b4e4");
    });
    spark(3, 6, (f % 24) - 2, "#ffb81c");
    spark(20, 5, (f % 24) - 13, "#ffb81c");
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
return daily_tissue_box_blue_8bit;
},
function(){
const daily_pillow_white_8bit = (() => {
  // ふわふわ白枕　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2c2c60";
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
    // もちっと弾む（q=1でつぶれ、q=-1で伸びる）
    const q = Math.round(Math.sin(f * Math.PI / 12));
    const a = 4 - q, b = 19 + q, top = 9 + q, bot = 19;
    for (let y = top; y <= bot; y++) {
      const edge = y === top || y === bot, tip = y === top + 1 || y === bot - 1;
      const x0 = edge ? a + 3 : tip ? a : a + 1, x1 = edge ? b - 3 : tip ? b : b - 1;
      for (let x = x0; x <= x1; x++) {
        let c = "#f2f4ff";
        if (y <= top + 3 && x <= 12) c = "#ffffff";
        if (y >= bot - 2 || x >= b - 3) c = "#d2d8f6";
        if (y >= bot - 1 && x >= 8 || x >= b - 1) c = "#aeb6e6";
        px(x, y, c);
      }
    }
    px(a + 2, top + 2, "#c4ccf0"); px(a + 2, bot - 2, "#b4bce8"); px(b - 2, top + 2, "#b4bce8"); px(b - 2, bot - 2, "#929cd4");
    rect(10, top + 4, 4, 1, "#d8ddf8"); rect(11, top + 5, 2, 1, "#e4e8fc");
    // 三日月と瞬く安らぎの光
    art(16, 2, [".yY", "yy.", "yy.", ".oy"], { y: "#ffd43c", Y: "#fff09c", o: "#eea018" });
    spark(5, 4, (f % 24) - 2, "#ffb81c");
    spark(11, 5, (f % 24) - 10, "#9478e8");
    spark(20, 8, (f % 24) - 15, "#ffb81c");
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
return daily_pillow_white_8bit;
},
function(){
const daily_blanket_folded_8bit = (() => {
  // たたんだ毛布　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3c1822";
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
    const up = Math.sin(f * Math.PI / 12) > 0.3 ? 1 : 0;
    // 下の段（左が丸い折り山）
    [[5, 19], [4, 20], [3, 20], [3, 20], [4, 20], [5, 19]].forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) px(x, 15 + j, j < 2 ? "#fc9430" : j < 4 ? "#e87620" : "#c05814");
    });
    // 上の段（ふっくら盛り上がる）
    [[7, 18], [5, 19], [4, 20], [3, 20], [3, 20], [3, 20], [4, 20], [5, 19]].forEach(([a, b], j) => {
      const y = 7 + j - (j < 5 ? up : 0);
      for (let x = a; x <= b; x++) px(x, y, j < 3 ? "#ffb24c" : j < 6 ? "#fc9430" : "#d86a1c");
      if (j === 4 && up) for (let x = a; x <= b; x++) px(x, 11, "#fc9430");
    });
    rect(8, 7 - up, 9, 1, "#ffd488");
    // 折り目の影
    rect(5, 14, 15, 1, "#782808");
    for (const [x, y] of [[6, 12], [5, 11], [6, 10], [7, 10]]) px(x, y, "#a84810");
    rect(7, 12, 13, 1, "#b85414");
    for (const [x, y] of [[6, 19], [5, 18], [5, 17], [6, 17]]) px(x, y, "#8c3408");
    rect(7, 18, 13, 1, "#a84810");
    // クリーム色の縞
    for (const x of [15, 17]) {
      rect(x, 7 - up, 1, 5, "#fff0cc"); px(x, 12, "#e0b080"); px(x, 13, "#e0b888");
      rect(x, 15, 1, 3, "#fff0cc"); rect(x, 19, 1, 2, "#e0b888");
    }
    // ふわふわの毛並み
    const s = Math.floor(f / 6) % 2;
    for (const [x, y] of [[8, 9], [11, 10], [13, 8], [6, 8], [19, 10]]) px(x + s, y - up, "#ffdc98");
    for (const [x, y] of [[8, 16], [12, 15], [19, 16], [4, 12]]) px(x + s, y, "#ffb864");
    // 小さなタグ
    rect(9, 14, 4, 4, "#fff8ee"); rect(9, 17, 4, 1, "#dcc4ac");
    px(10, 15, "#ff4878"); px(11, 15, "#ff4878"); px(10, 16, "#ff90b0");
    // ぽかぽかのぬくもり
    [7, 12, 17].forEach((x, i) => {
      const p = (f + i * 8) % 24, y = 4 - Math.floor(p / 8);
      if (p < 21) {
        const w = Math.round(Math.sin(p * Math.PI / 4));
        dot(x, y, "#ff7818"); dot(x + w, y - 1, "#ffa824");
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
return daily_blanket_folded_8bit;
},
function(){
const daily_mirror_hand_8bit = (() => {
  // ピンクの手鏡　12fps・48コマ
  const S = 24, N = 48;
  const K = "#42143c";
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
    const cx = 11.5, cy = 7.5, sweep = 6 + (f % 24) * 1.1;
    for (let y = 1; y <= 14; y++) {
      for (let x = 5; x <= 18; x++) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r > 6.4) continue;
        let c;
        if (r > 4.6) c = dx + dy < -4 ? "#ffd0e6" : dx + dy > 4 ? "#dc4c90" : "#ff8cc0";
        else if (r > 3.9) c = "#a82c6c";
        else {
          c = dy < -1 ? "#d2f1ff" : dy < 1.5 ? "#a4dcfa" : "#78bcee";
          const k = x + y - sweep;
          if (k >= 0 && k < 2.2) c = "#ffffff";
          else if (k >= 3.2 && k < 4.2) c = "#eefaff";
        }
        px(x, y, c);
      }
    }
    px(10, 6, "#ffffff"); px(10, 5, "#ffffff"); px(11, 5, "#ffffff");
    for (const [x, y] of [[11, 2], [7, 4], [16, 4], [6, 8], [17, 8]]) px(x, y, "#ffffff");
    // リボン
    art(7, 13, ["RR......RR", "RPRRkkRRPR", "RR.rkkr.RR"], { R: "#f43878", P: "#ff9cbc", r: "#b81854", k: "#ffd430" });
    rect(7, 12, 3, 1, K); rect(14, 12, 3, 1, K);
    // 細い持ち手と丸い柄尻
    rect(10, 16, 4, 3, "#ff8cc0"); rect(10, 16, 1, 3, "#ffd0e6"); rect(13, 16, 1, 3, "#dc4c90");
    rect(9, 19, 6, 2, "#ff8cc0"); rect(10, 19, 2, 1, "#ffd0e6"); rect(10, 20, 5, 1, "#dc4c90");
    px(9, 20, "");
    px(14, 20, "");
    spark(3, 4, (f % 24) - 3, "#ff58a8");
    spark(20, 13, (f % 24) - 14, "#ffb420");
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
return daily_mirror_hand_8bit;
},
function(){
const daily_comb_hair_8bit = (() => {
  // 青いヘアくし　12fps・48コマ
  const S = 24, N = 48;
  const K = "#102a60";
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
    const bob = Math.round(Math.sin(f * Math.PI / 12));
    const gloss = (f % 24) + 1;
    for (let x = 3; x <= 20; x++) {
      // 右上がりに段をつける
      const o = bob + (x < 9 ? 1 : x < 15 ? 0 : -1);
      const lit = x === gloss || x === gloss - 1;
      const end = x === 3 || x === 20;
      if (!end) px(x, 8 + o, lit ? "#ffffff" : "#c0f0ff");
      px(x, 9 + o, lit ? "#ffffff" : "#54c4fc");
      px(x, 10 + o, lit ? "#e8fbff" : "#38a4ec");
      px(x, 11 + o, end ? "" : "#1c70c8");
      if (x < 9 && x > 3) { px(x, 12 + o, "#1c70c8"); px(x, 11 + o, lit ? "#e8fbff" : "#38a4ec"); }
      if (x >= 10 && x % 2 === 0) {
        for (let y = 12; y <= 18; y++) {
          const near = Math.abs(gloss - x - Math.floor((y - 12) / 3)) < 1;
          px(x, y + o, near ? "#ffffff" : y === 18 ? "#1c70c8" : y < 15 ? "#6cd0ff" : "#38a4ec");
        }
      }
    }
    px(5, 11 + bob, "#102a60"); px(6, 11 + bob, "#102a60");
    px(4, 10 + bob, "#c0f0ff");
    spark(19, 3, (f % 24) - 15, "#ffb81c");
    spark(4, 5, (f % 24) - 3, "#30b0f4");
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
return daily_comb_hair_8bit;
},
function(){
const daily_bucket_blue_8bit = (() => {
  // 青い掃除バケツ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#101e54";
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
    // 持ち手
    const arc = [[4, 10], [4, 9], [4, 8], [5, 7], [5, 6], [6, 5], [7, 4], [8, 4], [9, 3], [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [15, 4], [16, 4], [17, 5], [18, 6], [18, 7], [19, 8], [19, 9], [19, 10]];
    for (const [x, y] of arc) px(x, y, "#b4c0e0");
    rect(9, 3, 6, 1, "#ffffff");
    // 胴
    for (let y = 11; y <= 20; y++) {
      const x0 = y < 14 ? 4 : y < 18 ? 5 : 6, x1 = 23 - x0;
      for (let x = x0; x <= x1; x++) px(x, y, x <= x0 + 2 ? "#52b4ff" : x >= x1 - 2 ? "#1058b4" : "#1c82ec");
      if (y === 15) rect(x0, y, x1 - x0 + 1, 1, "#90d4ff");
      if (y === 16) rect(x0, y, x1 - x0 + 1, 1, "#104c9c");
    }
    oval(11.5, 11, 8, 2.6, "#a4dcff");
    oval(11.5, 10.6, 6.8, 1.7, "#5cbcf4");
    // ゆらめく泡水
    for (let x = 6; x <= 17; x++) px(x, 10 + Math.round(Math.sin(x * 0.9 - a) * 0.6), "#e4f8ff");
    [[9, 9.6, 1.9], [12.4, 8.4, 2.3], [15.8, 9.6, 1.8]].forEach(([x, y, r], i) => {
      oval(x, y + Math.round(Math.sin(a + i * 2.1) * 0.6), r, r, "#ffffff");
    });
    const s = Math.floor(f / 6) % 2;
    for (const [x, y] of [[10, 10], [11, 9], [14, 10], [13, 10], [16, 10]]) px(x + s, y, "#a4d8fc");
    px(12 - s, 8, "#d4f0ff"); px(15, 9 - s, "#d4f0ff");
    // 縁に掛けた黄色い雑巾
    for (let y = 10; y <= 17; y++) {
      const s = y >= 14 ? Math.round(Math.sin(a - (y - 14) * 0.7) * 0.9) : 0;
      const x0 = 4 + s, x1 = (y === 10 ? 8 : 9) + s;
      for (let x = x0; x <= x1; x++) {
        if (y === 17 && (x - x0) % 3 === 2) continue;
        px(x, y, x === x1 ? "#c8840c" : x === x0 + 2 && y > 11 ? "#f0ac18" : y === 10 ? "#fff48c" : "#ffd830");
      }
      px(x0 - 1, y, "#8c5408"); px(x1 + 1, y, "#8c5408");
    }
    const p = f % 24;
    if (p < 20) {
      const x = 20, y = 7 - Math.floor(p / 5);
      dot(x, y, "#ffffff");
      for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(x + i, y + j, "#3c94e0");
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
return daily_bucket_blue_8bit;
},
function(){
const daily_spray_bottle_8bit = (() => {
  // 霧吹きスプレー瓶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#0e2c4c";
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
    const p = (f + 8) % 16, pull = p >= 3 && p < 9 ? 1 : 0;
    // 噴霧ヘッドと引き金
    rect(10, 4, 8, 3, "#1cc0ac"); rect(10, 4, 8, 1, "#90f8e8"); rect(15, 6, 3, 2, "#0e8c88");
    rect(8, 4, 2, 3, "#0e8c88"); px(8, 4, "#48d8c8");
    rect(13, 7, 3, 2, "#14a498");
    for (const [x, y] of [[11, 7], [10, 8], [10, 9], [10, 10], [11, 11]]) px(x + pull, y, "#18b4a4");
    rect(12, 9, 6, 2, "#f2f7ff"); rect(12, 10, 6, 1, "#a4b8dc");
    // 透明な水色ボトル
    const span = [[13, 17], [12, 18], [11, 19], [11, 19], [11, 19], [11, 19], [11, 19], [11, 19], [11, 19], [12, 18]];
    span.forEach(([a, b], j) => {
      const y = 11 + j;
      for (let x = a; x <= b; x++) {
        const level = 14 + (Math.sin(x * 0.9 - f * Math.PI / 8) > 0.3 ? 1 : 0);
        let c = y < level ? "#dcf6ff" : y === level ? "#b4ecff" : "#60c8f8";
        if (x >= b - 1) c = y < level ? "#a8dcf4" : "#2c98dc";
        px(x, y, c);
      }
    });
    rect(15, 11, 1, 5, "#48acd4");
    rect(12, 13, 1, 6, "#ffffff");
    rect(14, 16, 4, 3, "#ffffff"); rect(15, 15, 2, 5, "#ffffff");
    px(15, 17, "#1cac58"); px(16, 17, "#48d878"); px(16, 16, "#48d878"); px(15, 18, "#1cac58");
    // 広がる細かな霧
    const bits = [[1, 0], [2, 0], [2, -1], [2, 1], [3, 0], [3, -1], [3, 2], [4, -2], [4, 0], [4, 2], [5, -1], [5, 1], [5, 3], [5, -3], [6, -2], [6, 0], [6, 2], [6, 4]];
    const front = (p - 3) * 1.1 + 2;
    bits.forEach(([d, dy], i) => {
      const x = 8 - d, y = 5 + dy;
      if (p >= 3 && d <= front && d > front - 5) {
        dot(x, y, d < 3 ? "#1474d0" : i % 2 ? "#2c94ec" : "#58b8fc");
        if (i % 5 === 0 && x > 2) dot(x - 1, y, "#90d4ff");
      } else if ((p < 3 || p > 10) && d > 3 && i % 2 === (f >> 1) % 2) dot(x, y + (p < 3 ? 2 : 1), "#58b8fc");
    });
    spark(3, 16, (f % 24) - 6, "#ffb81c");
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
return daily_spray_bottle_8bit;
}
]);
