window.pixelBatch("8211-8bit",[
function(){
const karst_underground_siphon_8bit = (() => {
  // カルストの吸い込み穴　12fps・24コマ
  const S = 24, N = 24;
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      rect(x, y, w, w, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 石灰岩の外周
  oval(11.5, 12, 9.4, 7.8, "#9ca1b4");
  art(3, 2, [
    "....ll....l.....",
    "...llld..lld....",
    "..lllddllllld...",
    ".lllllddllllld.."
  ], { l: "#d3d6e2", d: "#7b7f96" });
  rect(3, 17, 17, 2, "#70748c");
  rect(3, 8, 2, 4, "#d3d6e2");
  px(5, 5, "#57b84a"); px(6, 5, "#57b84a"); px(18, 6, "#57b84a"); px(20, 13, "#57b84a"); px(19, 17, "#57b84a");
  // 水面と手前の小川
  part(() => {
    oval(11.5, 12, 7.2, 5.4, "#2493e6");
    line(5, 15, 2, 18, "#2493e6", 3);
  });
  // 渦
  for (let arm = 0; arm < 3; arm++) {
    for (let k = 0; k < 7; k++) {
      const r = 1 - k / 9;
      const a = arm * Math.PI * 2 / 3 + k * 0.42 + f * Math.PI / 36;
      px(11.5 + Math.cos(a) * 6.4 * r, 12 + Math.sin(a) * 4.6 * r, k < 3 ? "#6fd0ff" : "#e9fbff");
    }
  }
  part(() => { oval(11.5, 12, 3, 2.2, "#0d3566"); oval(11.5, 12.4, 1.8, 1.1, "#061230"); });
  const q = f % 8;
  px(3 + q % 4, 18 - q % 4, "#c8f0ff");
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
return karst_underground_siphon_8bit;
},
function(){
const bg_namib_dead_trees_dune_8bit = (() => {
  // ナミブの砂丘と枯れ木　12fps・48コマ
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      rect(x, y, w, w, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  rect(2, 3, 19, 18, "#2f8fe8");
  rect(3, 2, 17, 1, "#2f8fe8");
  rect(2, 9, 19, 4, "#7cc4ff");
  rect(4, 4, 3, 3, "#fff6b0"); px(4, 4, "#7cc4ff"); px(6, 4, "#ffffff");
  // 大砂丘（稜線の左が光、右が影）
  for (let x = 2; x <= 20; x++) {
    const top = x <= 14 ? Math.round(14 - (x - 2) * 0.75) : Math.round(5 + (x - 14) * 1.2);
    for (let y = top; y <= 15; y++) {
      const shade = x > 14 - (y - 5) * 0.45;
      px(x, y, shade ? "#b9431c" : "#ff8c24");
    }
    if (x <= 14) px(x, top, "#ffc256");
  }
  // 白い粘土の盆地
  rect(2, 16, 19, 5, "#fbf3df");
  rect(2, 16, 19, 1, "#d9c3a0");
  for (const [x, y] of [[4, 18], [5, 19], [6, 19], [10, 20], [11, 19], [12, 19], [16, 18], [17, 19], [19, 18]]) px(x, y, "#c2a988");
  // 黒い枯れ木
  const b = "#2a1420";
  line(8, 18, 8, 11, b);
  line(8, 13, 5, 10, b); line(5, 10, 5, 8, b);
  line(8, 12, 11, 9, b); px(12, 9, b); px(11, 8, b);
  px(4, 9, b); px(7, 9, b); px(8, 10, b);
  px(7, 18, b); px(9, 18, b);
  line(17, 17, 17, 14, b); px(16, 13, b); px(18, 13, b); px(19, 12, b);
  // 稜線から舞う砂煙
  for (let i = 0; i < 4; i++) {
    const t = (f + i * 12) % 48;
    const x = 14 + t / 7, y = 5 - t / 20 + Math.sin(t / 5 + i) * 0.6;
    if (x <= 20) { px(x, y, "#ffd694"); if (t < 24) px(x + 1, y, "#ffb052"); }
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
return bg_namib_dead_trees_dune_8bit;
},
function(){
const char_neon_tube_bender_8bit = (() => {
  // ネオン管を曲げる職人　12fps・24コマ
  const S = 24, N = 24;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const lit = f % 24 < 18 && !(f >= 2 && f < 4);
  const bob = f % 12 < 6 ? 0 : 1;
  // 体と前掛け
  rect(6, 12, 12, 8, "#3f7f8c");
  rect(8, 13, 8, 7, "#8a8298"); rect(14, 13, 2, 7, "#625a74");
  // 頭
  part(() => {
    art(7, 2 + bob, [
      "..hhhhhh..",
      ".hhhhhhhh.",
      "hhhjhhhhhh",
      "hhsssssshh",
      "hssssssssh",
      "hssssssssh",
      ".ssssssss.",
      ".ssssssss.",
      "..ssmmss..",
      "...ssss..."
    ], { h: "#6b3a22", j: "#a8663a", s: "#ffc79c", m: "#c2485a" });
  });
  part(() => {
    rect(8, 6 + bob, 3, 3, "#1f7bff");
    rect(13, 6 + bob, 3, 3, "#1f7bff");
  });
  rect(11, 7 + bob, 2, 1, "#2b3350");
  px(8, 6 + bob, "#bfe9ff"); px(13, 6 + bob, "#bfe9ff");
  // ネオン管（ハート形に曲げる）
  part(() => {
    art(6, 13, [
      ".nnn..nnn.",
      "n..wnn...n",
      "n........n",
      ".n......n.",
      "..n....n..",
      "...n..n...",
      "....nn...."
    ], { n: lit ? "#ff3fb0" : "#a8447c", w: lit ? "#ffffff" : "#d88ab8" });
  });
  if (lit) {
    const tube = [[7, 13], [6, 14], [6, 15], [7, 16], [8, 17], [9, 18], [10, 19], [11, 19], [12, 18], [13, 17], [14, 16], [15, 15], [15, 14], [14, 13], [13, 13], [12, 14]];
    const [hx, hy] = tube[f % 16];
    px(hx, hy, "#ffffff");
    const [tx, ty] = tube[(f + 15) % 16];
    px(tx, ty, "#ffc2e8");
    const c = "#ff6cc4";
    dot(3, 12, c); dot(20, 12, c); dot(4, 13, c); dot(19, 13, c);
  }
  // 耐熱手袋
  for (const x of [3, 17]) {
    part(() => { rect(x, 15, 4, 4, "#e8a63c"); rect(x, 18, 4, 1, "#a86a1c"); px(x + 1, 15, "#ffd27a"); });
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
return char_neon_tube_bender_8bit;
},
function(){
const luthier_soundpost_setter_8bit = (() => {
  // 魂柱立てのS字棒　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const s = Math.round(Math.sin(f * Math.PI / 24));
  // S字の真鍮棒（上に尖り先、下にC字鉤）
  const rod = [
    ".....bbbbb...",
    "...bblllbbbb.",
    "..bll.....bbb",
    "..bl.......ss",
    "..bl........s",
    "..blb........",
    "...blbb......",
    ".....blbb....",
    ".......blb...",
    "........blb..",
    ".........bb..",
    ".bb......bb..",
    ".bd.....bbd..",
    ".bbbbbbbbd...",
    "...ddddd....."
  ];
  rod.forEach((row, j) => {
    const dx = j < 5 ? s : j > 10 ? -s : 0;
    art(2 + dx, 3 + j, [row], { b: "#f2b52a", l: "#ffe787", d: "#b87410", s: "#dfe4f4" });
  });
  // 握り巻き
  px(8, 9, "#7a4a16"); px(9, 9, "#7a4a16"); px(10, 11, "#7a4a16"); px(11, 11, "#7a4a16");
  // 木の魂柱（そっと立ち上がる）
  const lean = f < 24 ? 0 : Math.round(Math.sin((f - 24) * Math.PI / 24));
  part(() => {
    rect(17, 11, 4, 5, "#e8bc7c");
    rect(17 - lean, 16, 4, 5, "#e8bc7c");
    rect(20, 11, 1, 5, "#b9844a");
    rect(20 - lean, 16, 1, 5, "#b9844a");
    rect(17, 11, 4, 1, "#fbe2b4");
    px(18, 14, "#b9844a"); px(18, 15, "#b9844a"); px(18 - lean, 18, "#b9844a");
  });
  if (f % 24 < 8) { const c = "#ff9f1a"; dot(19, 3, c); dot(19, 4, c); dot(19, 5, c); dot(18, 4, c); dot(20, 4, c); }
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
return luthier_soundpost_setter_8bit;
},
function(){
const octopus_chromatophore_skin_8bit = (() => {
  // タコの変色する皮膚　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 断面の厚み
  rect(3, 6, 18, 13, "#c4667e");
  rect(5, 4, 14, 2, "#c4667e");
  rect(3, 16, 18, 3, "#8c3a5c");
  // 表面
  oval(11.5, 9.5, 9.5, 6.8, "#f7b9a8");
  rect(7, 3, 8, 1, "#ffd9c8");
  // 色素胞が波打って色を変える
  const cells = [[6, 5], [10, 4], [14, 5], [4, 8], [8, 8], [12, 7], [16, 8], [6, 11], [10, 11], [14, 11], [18, 11], [4, 13], [8, 14], [12, 14], [16, 14]];
  for (const [x, y] of cells) {
    const d = Math.hypot(x - 4, y - 5);
    const v = Math.sin(d * 0.38 - f * Math.PI / 24);
    const c = v > 0.35 ? ["#f4511e", "#ffb37a"] : v > -0.35 ? ["#b23a8a", "#f08ad0"] : ["#00a5a0", "#7af0d8"];
    const r = Math.abs(v) > 0.7;
    rect(x, y, 2, 2, c[0]);
    if (r) { px(x - 1, y, c[0]); px(x + 2, y + 1, c[0]); }
    px(x, y, c[1]);
  }
  // 吸盤
  for (const x of [4, 10, 16]) {
    part(() => { rect(x, 18, 4, 3, "#ffd0c4"); });
    rect(x + 1, 19, 2, 1, "#c4667e");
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
return octopus_chromatophore_skin_8bit;
},
function(){
const cast_iron_chrysanthemum_trivet_8bit = (() => {
  // 菊透かしの鉄鍋敷き　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 三本脚
  rect(3, 16, 3, 4, "#3c3949");
  rect(18, 16, 3, 4, "#3c3949");
  rect(10, 19, 4, 2, "#3c3949");
  part(() => {
    art(2, 2, [
      "......mmmmmmm.......",
      "....mmmmmmmmmmm.....",
      "...mmm..mmm..mmm....",
      "..mm....mmm....mm...",
      ".mmm....mmm....mmm..",
      ".mm.mm..mmm..mm.mm..",
      "mm...mm.mmm.mm...mm.",
      "mm....mmmmmmm....mm.",
      "mmmmmmmmmmmmmmmmmmm.",
      "mmmmmmmmmmmmmmmmmmm.",
      "mm....mmmmmmm....mm.",
      "mm...mm.mmm.mm...mm.",
      ".mm.mm..mmm..mm.mm..",
      ".mmm....mmm....mmm..",
      "..mm....mmm....mm...",
      "...mmm..mmm..mmm....",
      "....mmmmmmmmmmm.....",
      "......mmmmmmm......."
    ], { m: "#5c596e" });
  });
  // 鋳肌と巡る光沢
  const a = f * Math.PI / 24;
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      if (g[y * S + x] !== "#5c596e") continue;
      let d = Math.atan2(y - 10.5, x - 11) - a;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      const rim = Math.hypot(x - 11, y - 10.5) > 6.6;
      if (rim && Math.abs(d) < 0.3) px(x, y, "#eef1fa");
      else if (rim && Math.abs(d) < 0.7) px(x, y, "#aeb4c8");
      else if (Math.abs(d) < 0.45) px(x, y, "#9794aa");
      else if ((x * 3 + y * 5) % 7 === 0) px(x, y, "#7f7c92");
    }
  }
  part(() => { oval(11, 10.5, 2.4, 2.4, "#7f7c92"); px(10, 9, "#eef1fa"); px(11, 9, "#c5cbe0"); px(12, 12, "#3c3949"); });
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
return cast_iron_chrysanthemum_trivet_8bit;
},
function(){
const fx_jade_bamboo_mist_8bit = (() => {
  // 翡翠の朝霧と露玉　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 回る三本の霧の帯
  const spin = f * Math.PI / 72;
  for (let y = 2; y <= 20; y++) {
    for (let x = 2; x <= 20; x++) {
      const dx = x - 11, dy = y - 11.5, r = Math.hypot(dx, dy);
      if (r > 9.2) continue;
      const v = Math.cos(3 * (Math.atan2(dy, dx) - spin) - r * 0.75);
      if (r < 2.6) px(x, y, r < 1.6 ? "#eafff2" : "#9af0c6");
      else if (v > 0.55) px(x, y, "#c8fadc");
      else if (v > -0.15) px(x, y, "#43cf94");
      else if (r < 7.6 || v > -0.6) px(x, y, "#12835f");
    }
  }
  // 弾み昇る露玉
  [[5, 0], [15, 16], [11, 32]].forEach(([x, off]) => {
    const t = (f + off) % 48;
    const y = Math.round(17 - t * 0.3);
    const xx = x + Math.round(Math.sin(t / 7));
    if (t < 40) {
      part(() => {
        px(xx + 1, y - 1, "#8fe4ff");
        rect(xx, y, 3, 2, "#38b6f5");
        px(xx + 1, y + 2, "#1c80c8");
        px(xx, y, "#ffffff");
      });
    } else {
      dot(xx + 1, y - 1, "#38b6f5"); dot(xx - 1, y + 1, "#38b6f5"); dot(xx + 3, y + 1, "#38b6f5");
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
return fx_jade_bamboo_mist_8bit;
},
function(){
const velodrome_last_lap_bell_8bit = (() => {
  // 最終周回の鐘　12fps・24コマ
  const S = 24, N = 24;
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      rect(x, y, w, w, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const hit = f < 8;
  const sw = f < 4 ? -1 : f < 8 ? 1 : 0;
  // 台座と支柱
  rect(4, 18, 14, 3, "#c3c9dc"); rect(4, 18, 14, 1, "#f4f6ff"); rect(4, 20, 14, 1, "#848ba6");
  rect(10, 3, 2, 3, "#848ba6");
  part(() => {
    art(4 + sw, 4, [
      ".....gggg.....",
      "....ywgggo....",
      "...ywggggoo...",
      "...ywggggoo...",
      "...ywggggoo...",
      "..yywgggggoo..",
      "..ywwgggggoo..",
      ".yywgggggggoo.",
      "yyyyyyyyyyyooo",
      "oooooooooooooo"
    ], { y: "#ffe04a", w: "#fffbd0", g: "#f7b718", o: "#c4780c" });
  });
  rect(10 + sw, 14, 2, 2, "#8c5a12");
  rect(9, 16, 4, 2, "#848ba6");
  // 赤い握りの打撃レバー
  const hx = f < 4 ? 17 : f < 8 ? 18 : f < 16 ? 19 : f < 20 ? 18 : 17;
  const lx = hx;
  part(() => {
    line(lx, 11, 19, 16, "#848ba6");
    rect(lx - 1, 9, 3, 3, "#e8ecf8");
    px(lx, 11, "#848ba6");
    rect(18, 16, 3, 4, "#e8323c");
    px(18, 16, "#ff8a8a");
  });
  if (f < 16) {
    const p = Math.floor(f / 5);
    const c = ["#f59f00", "#ffb81f", "#ffd45c"][Math.min(2, p)];
    for (let y = 8 - p; y <= 11 + p; y++) dot(3 - Math.min(2, p) + (hit ? 0 : 0), y, c);
    dot(4 - p, 7 - p, c); dot(4 - p, 12 + p, c);
    dot(19, 4 + p, c); dot(20 - p % 2, 5 + p, c); dot(16, 3 - Math.min(1, p), c);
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
return velodrome_last_lap_bell_8bit;
},
function(){
const korean_gat_horsehair_hat_8bit = (() => {
  // 透ける馬毛の帽子ガッ　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const sway = Math.sin(f * Math.PI / 24);
  const shift = Math.floor(f / 4) % 4;
  // 円筒の冠（透かし編み）
  for (let y = 2; y <= 11; y++) {
    for (let x = 7; x <= 15; x++) {
      if (y === 2 && (x === 7 || x === 15)) continue;
      const mesh = (x + y) % 2 === 0;
      px(x, y, y === 2 ? "#8d88a8" : (x + y * 1 + shift) % 8 === 0 ? "#b9b4d4" : mesh ? "#3a3550" : "#5d5878");
    }
  }
  rect(7, 10, 9, 1, "#1c1830");
  // 広い平つば
  part(() => {
    oval(11, 13, 9.4, 2.8, "#4a4564");
    for (let y = 11; y <= 15; y++) {
      for (let x = 2; x <= 20; x++) {
        if (((x - 11) / 9.4) ** 2 + ((y - 13) / 2.8) ** 2 <= 0.8 && (x + y) % 2 === 0) px(x, y, (x + shift * 2) % 8 === 0 ? "#c6c2de" : "#8a85a6");
      }
    }
    rect(7, 11, 9, 1, "#2b2640");
  });
  // 赤い玉の顎紐
  [[6, 16], [6, 18], [8, 19], [11, 20], [14, 19], [16, 18], [16, 16]].forEach(([x, y], i) => {
    const dx = Math.round(sway * (y - 15) / 4);
    part(() => {
      rect(x + dx, y - 1, 2, 2, "#e8303c");
      px(x + dx, y - 1, "#ff9a8a");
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
return korean_gat_horsehair_hat_8bit;
},
function(){
const spanish_tinto_verano_8bit = (() => {
  // ティント・デ・ベラーノ　12fps・24コマ
  const S = 24, N = 24;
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      rect(x, y, w, w, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を重ね、下の絵との境目に濃い縁を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const all = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) all[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) all[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!all[i]) continue;
      ctx.fillStyle = all[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 丸いグラスと脚
  oval(11, 10.5, 7.6, 7.4, "#cfeaf8");
  for (let y = 2; y <= 4; y++) rect(4, y, 15, 1, "");
  rect(5, 4, 13, 2, "#e8f7ff");
  rect(10, 17, 3, 3, "#a8d4ee");
  rect(6, 20, 11, 1, "#cfeaf8");
  // 赤い飲み物
  for (let y = 8; y <= 16; y++) {
    for (let x = 4; x <= 18; x++) {
      if (((x - 11) / 6.6) ** 2 + ((y - 10.5) / 6.4) ** 2 <= 1) px(x, y, y > 14 || x > 15 ? "#a80f34" : "#e8264a");
    }
  }
  rect(5, 8, 13, 1, "#ff6478");
  // 氷
  const b = Math.round(Math.sin(f * Math.PI / 12) * 0.7);
  part(() => { rect(6, 9 + b, 4, 3, "#ff9aac"); px(6, 9 + b, "#ffffff"); px(7, 9 + b, "#ffe0e6"); });
  // 炭酸の泡
  [[8, 0], [11, 8], [13, 3], [10, 16], [15, 12]].forEach(([x, off]) => {
    const t = (f + off) % 24;
    px(x + (t % 8 < 4 ? 0 : 1), 16 - Math.floor(t / 3), "#ffdbe2");
  });
  px(5, 10, "#ffffff"); px(5, 11, "#ffffff");
  // ミント
  part(() => {
    art(5, 4, ["g..g.", "gg.gg", ".gggl", "..gl."], { g: "#38c45a", l: "#127a3c" });
  });
  // 輪切りレモン
  part(() => {
    const y = 6 - b;
    oval(15, y, 3.6, 3.6, "#ffc400");
    oval(15, y, 2.5, 2.5, "#fff27a");
    line(13, y, 17, y, "#fffdf0");
    line(15, y - 2, 15, y + 2, "#fffdf0");
    px(15, y, "#ffc400");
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
return spanish_tinto_verano_8bit;
}
]);
