window.pixelBatch("8111-8bit",[
function(){
const animal_blue_glaucus_slug_8bit = (() => {
  // 青銀の羽根突起で漂うアオミノウミウシ　12fps・48コマ
  const S = 24, N = 48;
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  // 三対の羽根突起（指状の先が波打つ）
  const fans = [
    [3, ["l.l....", "b.b.l..", ".bbbb..", "lnnnbb.", "....nnn"], 0],
    [11, ["l......", ".bbbbbb", "lnnnnnn"], 1.3],
    [17, ["..l....", "...bbbb", "..l.nnn"], 2.6]
  ];
  fans.forEach(([y, rows, ph]) => {
    const s = Math.round(wave(f, 24, -ph));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = { l: "#c0f0ff", b: "#48a0ff", n: "#1c54d0" }[row[i]];
        if (!c) continue;
        const dy = i < 2 ? s : 0;
        px(3 + i, y + j + dy, c);
        px(20 - i, y + j + dy, c);
      }
    });
  });
  // 胴体：群青と銀白の縦じま
  art(9, 2, [
    ".b..b.",
    ".bwwb.",
    "bwWWwb",
    "bKWWKb",
    "bwWWwb",
    "nbWWbn",
    "nbWwbn",
    "nbWwbn",
    "nbWwbn",
    "nbWwbn",
    "nbWwbn",
    "nbWwbn",
    "nbWwbn",
    ".nWwn.",
    ".nWwn.",
    ".nbbn.",
    "..bb..",
    "..nn..",
    "..n..."
  ], { b: "#2a70e0", n: "#14307c", W: "#ffffff", w: "#b4c8ee", K: "#140c1c" });
  const t = f % 24;
  if (t < 6) { dot(3, 20 - (t >> 1), "#6cc8ff"); dot(20, 2 + (t >> 1), "#6cc8ff"); }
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
return animal_blue_glaucus_slug_8bit;
},
function(){
const food_tamago_kake_gohan_8bit = (() => {
  // 白米に艶やかな生卵黄が輝く卵かけご飯　12fps・48コマ
  const S = 24, N = 48;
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
    each((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 ? c : "");
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function steam(x, y, h, f, seed, c) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  // ふっくら白ご飯
  oval(11.5, 11.5, 8.4, 6, "#fffdf6");
  [[5, 10], [7, 8], [16, 9], [18, 11], [14, 8], [4, 12], [8, 11], [15, 12]].forEach(([x, y]) => px(x, y, "#d8cce0"));
  // 白身と卵黄（ぷるん）
  const t = f % 24;
  const j = t < 12 ? Math.round(Math.sin(t / 12 * Math.PI * 3)) * (1 - t / 16) : 0;
  const q = Math.round(j);
  oval(11.5, 11.5, 5.4, 3, "#dce4fc");
  oval(11.5, 10.4 + q * 0.5, 3.7 + q * 0.4, 3.2 - q * 0.6, "#f47c08");
  oval(11.2, 10 + q * 0.5, 2.8 + q * 0.3, 2.3 - q * 0.5, "#ffa414");
  px(10, 8 + q, "#ffffff"); px(11, 8 + q, "#fff0a0"); px(10, 9 + q, "#ffdc50");
  // 青い和柄の茶碗
  rect(3, 13, 18, 1, "#ffffff");
  art(3, 14, [
    "BBBBBBBBBBBBBBBBBB",
    "BwBBBwBBwBBwBBBwBd",
    ".wBwBwBwwBwBwBwBd.",
    "..BBwBBBwwBBBwBdd.",
    "...BBBBBBBBBBBdd..",
    ".....dddddddd.....",
    ".....wwwwwwww....."
  ], { B: "#2c6ad8", d: "#163c94", w: "#d4e8ff" });
  steam(4, 7, 6, f, 0, "#9c8cb4");
  steam(18, 7, 6, f, 2, "#9c8cb4");
  const k = pulse(f, 26, 30, 34, 40);
  glint(13, 8, k > 0.6 ? 2 : k > 0 ? 1 : 0, "#fff0a0");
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
return food_tamago_kake_gohan_8bit;
},
function(){
const phlebotomy_arm_cushion_8bit = (() => {
  // 採血時に腕を置く水色の採血枕　12fps・48コマ
  const S = 24, N = 48;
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
    each((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 ? c : "");
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  const sink = (1 - Math.cos(f / 48 * Math.PI * 2)) / 2;
  const top = (x) => {
    const d = Math.abs(x - 11.5);
    const base = d > 7 ? 6 : 7;
    return base + Math.round(Math.max(0, 1 - (d / 7) ** 2) * (1 + sink * 2.4));
  };
  each((x, y) => {
    if (x < 2 || x > 21 - 1) return "";
    const t = top(x) + (x === 2 || x === 20 ? 1 : 0);
    const b = 17 - (x === 2 || x === 20 ? 1 : 0);
    if (y < t || y > b) return "";
    if (y === t) return "#e4fcff";
    if (y <= t + 2) return "#9ce8f8";
    if (y >= b - 1) return "#2c8cc0";
    return "#56c4e8";
  });
  // 左の丸い端面と縫い目
  oval(4.5, 11.5, 2.6, 5, "#3ca4d4");
  oval(4.5, 11.5, 1.5, 3, "#8ce0f4");
  px(4, 11, "#3ca4d4"); px(5, 11, "#3ca4d4");
  line(7, top(7) + 1, 7, 16, "#2c8cc0");
  line(17, top(17) + 1, 17, 16, "#2c8cc0");
  // 白いタグ
  rect(13, 13, 3, 4, "#ffffff");
  px(14, 14, "#2c6ad8"); px(14, 15, "#a8b8d8");
  // 接地影
  for (let x = 4; x <= 19; x++) dot(x, 20, "#a89cc0");
  // 沈んで戻る矢印
  if (sink > 0.15 && sink < 0.98 && f < 24) {
    const ay = 3 + Math.round(sink * 2);
    [[11, 0], [12, 0], [11, 1], [12, 1], [10, 1], [13, 1], [11, 2], [12, 2]].forEach(([x, y]) => dot(x, ay + y - 1, "#2c8cc0"));
  } else if (f >= 30 && f < 40) {
    glint(8, 10, f > 32 && f < 38 ? 2 : 1, "#ffffff");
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
return phlebotomy_arm_cushion_8bit;
},
function(){
const magnetic_wood_knife_bar_8bit = (() => {
  // 壁に包丁を並べる木製の磁石ナイフバー　12fps・48コマ
  const S = 24, N = 48;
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
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  // 胡桃材バー
  rect(2, 9, 19, 5, "#8c5028");
  rect(2, 9, 19, 1, "#d89858");
  rect(2, 13, 19, 1, "#54280e");
  [[2, 11], [8, 11], [9, 11], [14, 12], [20, 10]].forEach(([x, y]) => px(x, y, "#b87038"));
  const knives = [
    { x: 4, w: 3, top: 2 },
    { x: 11, w: 2, top: 4 },
    { x: 17, w: 2, top: 6 }
  ];
  knives.forEach((k, n) => {
    const t = (f - n * 8 + 48) % 48;
    for (let y = k.top; y <= 14; y++) {
      const cut = y === k.top ? k.w - 1 : y === k.top + 1 ? k.w - 2 : 0;
      if (y >= 9 && y <= 13) { px(k.x - 1, y, "#251728"); px(k.x + k.w, y, "#251728"); }
      for (let i = cut; i < k.w; i++) {
        let c = i === 0 || i === cut ? "#eef4ff" : i === k.w - 1 ? "#7884a4" : "#b4c0da";
        const d = (14 - y) + i - (t - 2);
        if (t < 18 && (d === 0 || d === 1)) c = "#ffffff";
        px(k.x + i, y, c);
      }
    }
    rect(k.x, 15, k.w, 1, "#e8ecf8");
    rect(k.x, 16, k.w, 5, "#44304c");
    rect(k.x, 16, 1, 5, "#745c84");
    px(k.x + k.w - 1, 17, "#e0e6f4");
    px(k.x + k.w - 1, 19, "#e0e6f4");
    if (t >= 12 && t < 18) glint(k.x, k.top + 3, t > 13 && t < 16 ? 2 : 1, "#d8f0ff");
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
return magnetic_wood_knife_bar_8bit;
},
function(){
const fx_ink_brush_enso_8bit = (() => {
  // 太い墨筆が一息で円を描く水墨輪効果　12fps・48コマ
  const S = 24, N = 48;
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
    each((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 ? c : "");
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 0-11:完成した輪と飛沫、12-21:書き始めから消える、22-47:一息で描く
  let from = 0, to = 1;
  if (f >= 12 && f < 22) from = (f - 11) / 11;
  if (f >= 22) to = Math.min(1, 0.04 + Math.pow((f - 22) / 22, 0.8));
  each((x, y) => {
    const u = x - 11.5, v = y - 11.5;
    const r = Math.hypot(u, v);
    let a = (Math.atan2(v, u) - 1.15) / (Math.PI * 2);
    a = ((a % 1) + 1) % 1;
    const p = a / 0.92;
    if (p > 1 || p < from || p > to) return "";
    const thick = p < 0.08 ? 3.6 : 3.4 - p * 2;
    const outer = 9.2 - p * 0.3;
    if (r > outer || r < outer - thick) return "";
    // かすれ
    const grain = (x * 7 + y * 13) % 5;
    if (p > 0.72 && grain === 0) return "";
    if (p > 0.62 && grain === 2) return "#7a6890";
    if (r > outer - 0.8 && grain === 1) return "#5c4a70";
    if (r < outer - thick + 0.9 && grain === 3) return "#4a3a5c";
    return "#1c1024";
  });
  const head = (p) => {
    const a = 1.15 + p * 0.92 * Math.PI * 2;
    return [11.5 + Math.cos(a) * 7.6, 11.5 + Math.sin(a) * 7.6];
  };
  if (f >= 12 && f < 22) {
    const [x, y] = head(0);
    if (f >= 19) oval(x, y, 1.6, 1.6, "#1c1024");
  }
  if (f >= 22 && to < 1) {
    const [x, y] = head(to);
    oval(x, y, 1.8 - to * 0.8, 1.8 - to * 0.8, "#1c1024");
    dot(x - 0.6, y - 0.6, "#a898c0");
  }
  // 弾ける墨滴
  if (f >= 44 || f < 10) {
    const t = f >= 44 ? f - 44 : f + 4;
    const s = Math.min(3, t >> 1);
    [[3, 5, -1, -1], [19, 3, 0, 0], [21, 8, 0, -1], [2, 16, 0, 0], [13, 21, 0, 0]].forEach(([x, y, dx, dy], i) => {
      if (t > 9 + i) return;
      const px0 = x + (s > 1 ? 0 : -dx), py0 = y + (s > 1 ? 0 : -dy);
      dot(px0, py0, "#1c1024");
      if (i % 2 === 0 && t < 9) dot(px0 + 1, py0, "#5c4a70");
    });
  }
  // 朱の落款
  if (f < 12 || f >= 44) {
    art(17, 17, ["RRRR", "RwwR", "RRwR", "RRRR"], { R: "#d02838", w: "#ffd8d0" });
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
return fx_ink_brush_enso_8bit;
},
function(){
const venetian_glass_furnace_8bit = (() => {
  // 炉の赤光が窓から漏れる硝子吹き工房　12fps・48コマ
  const S = 24, N = 48;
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
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  // 煙突
  rect(15, 5, 3, 8, "#b84c34");
  rect(17, 5, 1, 8, "#7c2c28");
  rect(14, 4, 5, 1, "#e8c0a0");
  // レンガ壁
  each((x, y) => {
    if (x < 3 || x > 18 || y < 11 || y > 20) return "";
    if (y % 3 === 1) return "#8c3428";
    if ((x + Math.floor(y / 3) * 3) % 6 === 0) return "#8c3428";
    return x > 16 ? "#a84030" : "#d0603c";
  });
  // 瓦屋根
  for (let j = 0; j < 6; j++) {
    const half = 2 + j * 1.45;
    for (let x = Math.ceil(10.5 - half); x <= Math.floor(10.5 + half); x++) {
      px(x, 6 + j, j === 5 ? "#6c2430" : (x + j) % 3 === 0 ? "#c0442c" : "#f07c44");
    }
  }
  px(10, 6, "#ffb070"); px(11, 6, "#ffb070");
  // アーチ窓と溶解炉の炎
  art(6, 12, [
    "..ssss..",
    ".sddddS.",
    "sddddddS",
    "sddddddS",
    "sddddddS",
    "sddddddS",
    "sddddddS",
    "ssssssSS",
    "ssssssSS"
  ], { s: "#f4dcc0", S: "#b89088", d: "#4a0c18" });
  const glow = wave(f, 16) + wave(f, 6, 1) * 0.4;
  for (let i = 0; i < 6; i++) {
    const h = Math.max(1, Math.round(2.6 + Math.sin(f * Math.PI / 6 + i * 2.1) * 1.2 + (i === 2 || i === 3 ? 1.2 : 0)));
    for (let k = 0; k < h; k++) {
      px(7 + i, 18 - k, k === 0 ? "#ffe860" : k < h - 1 ? "#ff8c18" : "#e02820");
    }
  }
  if (glow > 0.3) { px(7, 13, "#a81c20"); px(12, 13, "#a81c20"); px(9, 18, "#ffffff"); px(10, 18, "#ffffff"); }
  // 吹きガラス
  art(16, 16, [".g..", ".g..", "gGg.", "gGg.", "ggg."], { g: "#38b8e8", G: "#c8f4ff" });
  art(19, 17, [".p", "pP", "pp", "pp"], { p: "#9c48c0", P: "#f0c0ff" });
  // 白煙
  [0, 16, 32].forEach((ph) => {
    const t = (f + ph) % 48;
    if (t >= 36) return;
    const x = 16 - Math.round(t / 8), y = 3 - Math.floor(t / 24);
    dot(x, y, "#b8b0c8"); dot(x - 1, y, "#d0c8dc");
    if (t > 10) { dot(x, y - 1, "#b8b0c8"); dot(x - 1, y - 1, "#e0d8ea"); }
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
return venetian_glass_furnace_8bit;
},
function(){
const amber_butterfly_fans_8bit = (() => {
  // 琥珀の透かし羽根が広がる双子戦扇　12fps・48コマ
  const S = 24, N = 48;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  const open = (1 + Math.cos(f / 24 * Math.PI * 2)) / 2;
  const end = 38 + open * 24;
  const warm = open > 0.75;
  each((x, y) => {
    const u = x - 11.5, v = 17 - y;
    const r = Math.hypot(u, v);
    const a = Math.atan2(Math.abs(u), v) * 180 / Math.PI;
    if (a < 7 || a > end) return "";
    const p = (a - 7) / (end - 7);
    const rib = (p * 3) % 1;
    const max = 14.9 - a * 0.07 - (rib < 0.14 || rib > 0.86 ? 0.9 : 0);
    if (r > max || r < 3) return "";
    if (r > max - 1.4) return warm ? "#fff6a8" : "#ffd438";
    if (p < 0.12 || p > 0.9) return "#ffd438";
    // 蝶の翅を思わせる透かし
    if (Math.hypot(r - max + 4, (p - 0.5) * 9) < 1.6) return "#6a2c04";
    if (rib < 0.16) return "#a85408";
    if (r < 7) return "#d86c08";
    return warm ? "#ffbc28" : "#f49c10";
  });
  // 交差する朱塗りの柄と房
  [[11, 14, 16, 20, "#c02c38"], [12, 14, 7, 20, "#e84448"]].forEach(([ax, ay, bx, by, c]) => line(ax, ay, bx, by, c));
  px(7, 20, "#ffd438"); px(16, 20, "#ffd438");
  art(10, 15, [".gg.", "gwGG", ".GG."], { g: "#58e8c8", w: "#ffffff", G: "#10988c" });
  [[5, 8, 0], [18, 8, 4], [12, 3, 24]].forEach(([x, y, a]) => {
    const t = (f - a + 48) % 48;
    if (t < 8) glint(x, y, t > 1 && t < 6 ? 2 : 1, "#fff6b0");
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
return amber_butterfly_fans_8bit;
},
function(){
const silver_dollar_lunaria_8bit = (() => {
  // 銀貨のように透き通る大判草の種さや　12fps・48コマ
  const S = 24, N = 48;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  // 枯れ枝
  line(12, 20, 11, 13, "#8a5a34");
  line(11, 13, 11, 5, "#8a5a34");
  line(11, 16, 7, 17, "#8a5a34");
  line(11, 14, 5, 12, "#a87444");
  line(11, 10, 6, 7, "#a87444");
  line(12, 15, 17, 13, "#a87444");
  line(11, 10, 17, 7, "#a87444");
  const pods = [[9, 2], [3, 4], [15, 4], [3, 10], [15, 11], [5, 15], [9, 8]];
  pods.forEach(([x, y], i) => {
    const s = Math.round(wave(f, 24, -i * 0.9) * 0.9);
    art(x + s, y, [
      ".rrr.",
      "rWWpr",
      "rWpbr",
      "rpbsr",
      ".rrr."
    ], { r: "#8c80ac", W: "#ffffff", p: "#e6e4fa", b: "#b09cc0", s: "#c4ccec" });
    const t = (f - i * 7 + 48) % 48;
    if (t < 8) {
      px(x + s + 1, y + 1, "#ffffff"); px(x + s + 2, y + 1, "#c8fff4"); px(x + s + 3, y + 2, "#ffd8f4");
      if (t > 1 && t < 6) glint(x + s + 1, y + 1, 1, "#ffffff");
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
return silver_dollar_lunaria_8bit;
},
function(){
const mon_postage_stamp_bat_8bit = (() => {
  // ギザギザ縁の古切手が羽ばたく切手蝙蝠　12fps・48コマ
  const S = 24, N = 48;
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
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  const s = wave(f, 24);
  const lift = Math.round(s * 3);
  const bob = Math.round(-s);
  // 目打ち縁の切手翼
  for (let i = 0; i < 6; i++) {
    const off = Math.round(-lift * (i + 1) / 6);
    [8 - i, 15 + i].forEach((x, side) => {
      for (let j = 0; j < 12; j++) {
        if (i === 5 && j % 2 === 0) continue;
        if ((j === 0 || j === 11) && i % 2 === 1) continue;
        let c = "#fff0d0";
        if (j <= 1 || j >= 10 || i >= 4) c = j >= 10 ? "#0c7c80" : "#20c8b4";
        else if (side === 0) c = j >= 7 ? (i > 2 ? "#2c68b8" : "#58a0e0") : (i >= 1 && i <= 2 && j >= 3 && j <= 4 ? "#f06840" : "#fff0d0");
        else {
          const d = Math.hypot(i - 2.2, j - 5.5);
          if (d > 1.2 && d < 2.5) c = "#8c5890";
        }
        px(x, 6 + bob + j + off, c);
      }
    });
  }
  // 中央の蝙蝠（濃い縁取りで翼と分ける）
  const rows = [
    "t......t",
    "tt....tt",
    "tpt..tpt",
    "tttttttt",
    "tYYttYYt",
    "tYKttKYt",
    "tttttttt",
    ".tKKKKt.",
    ".tWttWt.",
    "..tTTt..",
    "..TTTT..",
    "..y..y.."
  ];
  const y = 5 + bob;
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => art(8 + dx, y + dy, rows.map((r) => r.replace(/[^.]/g, "K")), { K: "#251728" }));
  art(8, y, rows, { t: "#189c94", T: "#0a686c", p: "#f08098", Y: "#ffe440", K: "#251728", W: "#ffffff", y: "#e8a830" });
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
return mon_postage_stamp_bat_8bit;
},
function(){
const woodpecker_skull_tongue_8bit = (() => {
  // 頭骨を巻くキツツキの長い舌　12fps・48コマ
  const S = 24, N = 48;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    each((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 ? c : "");
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  // 白い頭骨と嘴
  oval(13.5, 11, 4.8, 4.6, "#fff4dc");
  each((x, y) => (x - 13.5) ** 2 / 23 + (y - 11) ** 2 / 21 <= 1 && x + y > 28 ? "#d4b898" : "");
  art(5, 9, [
    "......ww",
    "...wwwww",
    "wwwwwwww",
    "..ddddww",
    "....wwww",
    "......ww"
  ], { w: "#9c8ca8", d: "#4c3c58" });
  line(8, 10, 11, 9, "#d8d0e4"); px(6, 11, "#d8d0e4"); px(7, 11, "#d8d0e4");
  oval(13, 10.5, 2.6, 2.6, "#3c2430");
  px(12, 9, "#ffffff"); px(13, 9, "#8c6c78");
  px(9, 11, "#6c4c44");
  // 後頭部をぐるりと回る舌
  const path = [[10, 7], [11, 5], [13, 4], [16, 4], [18, 5], [20, 8], [20, 13], [18, 16], [15, 18], [11, 18], [8, 16], [6, 13]];
  const wob = Math.round(wave(f, 12) * pulse(f, 10, 16, 28, 36));
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, ay] = path[i], [bx, by] = path[i + 1];
    line(ax, ay, bx, by, "#f0607c");
  }
  [[14, 4], [15, 4], [19, 7], [20, 9], [20, 10]].forEach(([x, y]) => px(x, y, "#ffa8b4"));
  [[14, 18], [13, 18], [12, 18], [9, 17], [18, 16]].forEach(([x, y]) => px(x, y, "#b83458"));
  // 舌を伝う脈
  const k = Math.floor(f / 2) % 12;
  if (k < path.length) px(path[k][0], path[k][1], "#ffd8dc");
  // 嘴先から伸縮する舌先
  const ext = pulse(f, 8, 16, 28, 38);
  const end = 6 - Math.round(ext * 4);
  line(5, 12, end, 12 + (ext > 0.6 ? wob : 0), "#f0607c");
  px(end, 12 + (ext > 0.6 ? wob : 0), "#c8284c");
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
return woodpecker_skull_tongue_8bit;
}
]);
