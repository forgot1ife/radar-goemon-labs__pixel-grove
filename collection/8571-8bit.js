window.pixelBatch("8571-8bit",[
function(){
const sport_golf_bag_clubs_8bit = (() => {
  // 鮮やかな赤白のキャディバッグと並ぶゴルフ杖　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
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
    const s = f % 24 < 12 ? Math.round(wave(f % 24, 12)) : 0;
    part(() => { line(9, 10, 7 + s, 5, "#aab2cc"); });
    part(() => { box(4 + s, 2, 5, 4, "#e0343a"); px(5 + s, 3, "#ff9c90"); box(4 + s, 5, 5, 1, "#ffffff"); });
    part(() => { line(11, 10, 11 + s, 4, "#dfe6fa"); });
    part(() => { art(10 + s, 2, ["ddd", "dhd", "dd."], { d: "#4a4660", h: "#bcc6e4" }); });
    part(() => { line(13, 10, 15 + s, 5, "#aab2cc"); });
    part(() => { art(14 + s, 3, [".sss", "ssss", "ss.."], { s: "#dfe6fa" }); px(15 + s, 4, "#7c86ac"); });
    part(() => { line(14, 10, 17 + s, 8, "#aab2cc"); });
    part(() => { art(16 + s, 7, ["ss.", "sss", ".ss"], { s: "#c8d2ee" }); });
    part(() => {
      box(7, 10, 9, 10, "#e0343a");
      box(7, 12, 9, 3, "#ffffff");
      box(14, 10, 2, 10, "#a8182c");
      box(14, 12, 2, 3, "#bcc6e4");
      box(8, 10, 1, 10, "#ff7a6a");
      box(8, 12, 1, 3, "#ffffff");
      box(9, 16, 5, 3, "#a8182c");
      box(9, 16, 5, 1, "#ffd434");
      box(7, 20, 9, 1, "#4a4660");
    });
    part(() => { box(6, 9, 11, 2, "#4a4660"); box(7, 9, 5, 1, "#8b93ad"); });
    part(() => { line(16, 12, 18, 14, "#4a4660"); line(18, 14, 18, 17, "#4a4660"); line(18, 17, 16, 18, "#4a4660"); });
    part(() => { art(3, 17, [".ww.", "wwwd", "wwdd", ".dd."], { w: "#ffffff", d: "#bcc6e4" }); });
    const g = Math.floor(f / 8) % 4;
    if (f % 8 < 5) {
      const [x, y] = [[6, 3], [11, 3], [16, 3], [18, 8]][g];
      dot(x + s, y, "#ffffff"); dot(x + s - 1, y, "#ffe860"); dot(x + s + 1, y, "#ffe860"); dot(x + s, y - 1, "#ffe860"); dot(x + s, y + 1, "#ffe860");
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
return sport_golf_bag_clubs_8bit;
},
function(){
const cloth_turkish_kaftan_coat_8bit = (() => {
  // 金糸の唐草模様が華やかな深青のカフタン　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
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
    const w = Math.round(wave(f, 24));
    part(() => {
      art(2, 3, [
        ".......GG.GG.......",
        ".....bBBGsGBBd.....",
        "..bBBbBBBGBBBdBBd..",
        ".bBBBbBBBGBBBdBBBd.",
        ".bBB..bBBGBBd..BBd.",
        "bBB...bBBGBBd...BBd",
        "bBB...bBBGBBd...BBd",
        "GGG...RRRgRRR...GGG",
        "gGG...bBBGBBd...GGg"
      ], { G: "#ffc425", g: "#fff0a0", s: "#f4d8b0", B: "#2848c0", b: "#5080e8", d: "#182c84", R: "#e0343a" });
    });
    part(() => {
      for (let y = 12; y <= 20; y++) {
        const spread = Math.floor((y - 11) / 3), move = y >= 17 ? w : 0;
        const l = 8 - spread + move, r = 14 + spread + move;
        for (let x = l; x <= r; x++) px(x, y, y >= 19 ? (y === 19 ? "#ffc425" : "#d89818") : x < 10 ? "#5080e8" : x > 12 ? "#182c84" : "#2848c0");
        px(11 + move, y, y % 3 ? "#ffc425" : "#fff0a0");
      }
    });
    for (const [x, y] of [[9, 7], [13, 7], [9, 14], [13, 14], [8, 17], [14, 17]]) {
      const m = y >= 16 ? w : 0;
      px(x + m, y, "#ff5a5a"); px(x + m, y - 1, "#ff9c8c"); px(x + m, y + 1, "#3cc46c");
    }
    const g = f % 24;
    if (g < 14) { dot(11, 5 + g, "#ffffff"); dot(11, 4 + g, "#fff6c8"); }
    if (f % 16 < 7) { dot(19, 4, "#e79a00"); dot(18, 4, "#ffc425"); dot(20, 4, "#ffc425"); dot(19, 3, "#ffc425"); dot(19, 5, "#ffc425"); }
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
return cloth_turkish_kaftan_coat_8bit;
},
function(){
const drink_chinese_eight_treasure_tea_8bit = (() => {
  // 棗やクコの実が彩る蓋碗の八宝茶　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.08) px(x, y, c);
      }
    }
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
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
    const b = f % 24 < 12 ? 0 : 1;
    part(() => {
      oval(16.5, 7, 3.8, 3, "#dfe6fa");
      box(15, 7, 3, 1, "#2f62c8");
      box(17, 3, 2, 2, "#2f62c8");
    });
    part(() => {
      oval(11, 19, 9, 1.6, "#dfe6fa");
      box(5, 20, 13, 1, "#8c9cd0");
    });
    part(() => {
      art(3, 10, [
        "wwwwwwwwwwwwwwww",
        "bbbbbbbbbbbbbbbb",
        "wwwwwwwwwwwwwwdd",
        ".wwwwwwwwwwwwdd.",
        ".wwwwwwwwwwwwdd.",
        "..wwwwwwwwwwdd..",
        "...wwwwwwwwdd...",
        ".....dddddd....."
      ], { w: "#ffffff", b: "#2f62c8", d: "#bcc6e4" });
      art(5, 13, [".b.....b.", "bbb.b.bbb", ".b.bbb.b.", "....b...."], { b: "#2f62c8" });
    });
    part(() => {
      oval(11, 9.5, 7.4, 2, "#e89c30");
      box(5, 9, 3, 2, "#d8243c"); px(5, 9, "#ff8a80");
      box(9, 8 + b, 4, 2, "#a82c24"); px(10, 8 + b, "#f07050");
      art(12, 7 + (1 - b), [".y.y.", "yyoyy", ".y.y."], { y: "#ffe860", o: "#ff9c10" });
      box(7, 8, 2, 1, "#3cac54"); px(8, 7, "#3cac54");
      px(16, 10 - b, "#ff3c3c"); px(17, 10 - b, "#d8243c");
      box(14, 10, 2, 1, "#ffffff");
      px(9, 11, "#ff3c3c"); px(10, 11, "#d8243c");
    });
    for (let k = 0; k < 2; k++) {
      const x0 = k ? 10 : 5;
      for (let j = 0; j < 4; j++) {
        if ((j - Math.floor(f / 3) + k * 3 + 48) % 6 < 4) dot(x0 + Math.round(Math.sin(j * 1.3 - f * Math.PI / 12 + k) * 0.8), 6 - j, "#9a90b8");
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
return drink_chinese_eight_treasure_tea_8bit;
},
function(){
const toy_cloth_quiet_book_8bit = (() => {
  // ボタンやファスナーが付いた布製のしかけ絵本　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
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
    const open = pulse(f, 6, 18, 32, 44), o = Math.round(open * 4);
    part(() => {
      box(2, 5, 19, 14, "#8c5cc8");
      box(2, 18, 19, 1, "#60389c");
    });
    part(() => {
      box(3, 4, 8, 13, "#ffc8dc");
      box(3, 16, 8, 1, "#f098b8");
    });
    part(() => {
      box(12, 4, 8, 13, "#b4e4ff");
      box(12, 16, 8, 1, "#80c0ec");
    });
    part(() => {
      art(4, 6, [
        "..pp..",
        ".pppp.",
        "pprrpp",
        "pprrpp",
        ".pppp.",
        "..pp.."
      ], { p: "#ff5c94", r: "#e0243c" });
      px(6, 8, "#ffffff"); px(7, 9, "#ffffff");
      box(6, 12, 2, 3, "#2ca454"); px(5, 13, "#5cd070"); px(4, 12, "#5cd070"); px(8, 14, "#5cd070"); px(9, 13, "#5cd070");
    });
    if (o > 0) {
      art(14, 12 - o, ["..yy..", ".yYYy.", ".yYYy.", "..yy.."], { y: "#ffa810", Y: "#ffe434" });
    }
    part(() => {
      art(13, 9, [
        "..ww..",
        ".wwww.",
        "wwwwww",
        "wwwwww",
        ".dddd."
      ], { w: "#ffffff", d: "#c4d0ec" });
      for (let k = 0; k < o; k++) { px(16 - Math.ceil((o - k) / 2), 9 + k, "#ffa810"); for (let x = 16 - Math.ceil((o - k) / 2) + 1; x < 16 + Math.ceil((o - k) / 2); x++) px(x, 9 + k, "#ffe434"); px(16 + Math.ceil((o - k) / 2), 9 + k, "#ffa810"); }
      px(16, 9 + Math.min(o, 4), "#e0343a"); px(16, 10 + Math.min(o, 4), "#e0343a");
    });
    for (const y of [6, 9, 12, 15]) { px(11, y, "#fff0a0"); px(11, y + 1, "#ffc425"); }
    for (let x = 4; x < 11; x += 2) px(x, 5, "#f06c98");
    for (let x = 13; x < 20; x += 2) px(x, 5, "#4c9cd8");
    box(17, 2, 2, 4, "#f0643c"); px(17, 2, "#ff9c70");
    if (o >= 3 && f % 8 < 5) { dot(20, 7, "#e79a00"); dot(13, 7, "#e79a00"); }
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
return toy_cloth_quiet_book_8bit;
},
function(){
const deco_japanese_suzu_bell_cord_8bit = (() => {
  // 紅白の組紐に五つの金鈴が揺れる和の吊り飾り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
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

  function bell(x, y, gl) {
    part(() => {
      art(x, y, [
        ".yy.",
        "yYyy",
        "yyyo",
        "oKKo",
        ".oo."
      ], { y: "#ffc820", Y: "#fff6a0", o: "#d08408", K: "#6a3000" });
      if (gl) px(x + 2, y + 1, "#ffffff");
    });
  }
  function cord(x0, y0, x1, y1) {
    part(() => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, i % 4 < 2 ? "#f0283c" : "#ffffff");
    });
  }
  function scene(f) {
    const a = Math.round(wave(f, 24) * 0.6), b = Math.round(wave(f, 24, -1.1)), c = Math.round(wave(f, 24, -2.2));
    cord(10, 7, 4 + a, 10);
    cord(13, 7, 18 + a, 10);
    cord(10, 7, 7 + b, 15);
    cord(13, 7, 15 + b, 15);
    cord(11, 7, 11 + c, 10);
    part(() => {
      box(10, 2, 4, 2, "#ffc820");
      px(10, 2, "#fff6a0");
    });
    part(() => {
      art(8, 4, [
        ".rrwwrr.",
        "rrwwrrww",
        "wwrrwwrr",
        ".wrrwwr."
      ], { r: "#f0283c", w: "#ffffff" });
    });
    bell(3 + a, 9, f % 24 < 8);
    bell(16 + a, 9, f % 24 >= 12 && f % 24 < 20);
    bell(10 + c, 10, f % 24 >= 2 && f % 24 < 10);
    bell(6 + b, 15, f % 24 >= 6 && f % 24 < 14);
    bell(13 + b, 15, f % 24 >= 16);
    for (let k = 0; k < 4; k++) {
      if ((f + k * 6) % 24 < 8) {
        const [x, y] = [[4, 5], [19, 5], [3, 18], [20, 18]][k];
        dot(x, y, "#e79a00"); dot(x - 1, y, "#ffc425"); dot(x + 1, y, "#ffc425"); dot(x, y - 1, "#ffc425"); dot(x, y + 1, "#ffc425");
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
return deco_japanese_suzu_bell_cord_8bit;
},
function(){
const mat_raw_galena_cubes_8bit = (() => {
  // 方鉛鉱の立方体塊　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function cube(x, y, w, h) {
    part(() => {
      rect(x + 2, y, w, 1, "#e6edf7");
      rect(x + 1, y + 1, w, 1, "#c9d3e4");
      rect(x, y + 2, w, h, "#939fb8");
      rect(x, y + 2, w, 1, "#f4f8ff");
      rect(x, y + 3, 1, h - 1, "#b4bfd4");
      rect(x + 1, y + h + 1, w - 1, 1, "#77829e");
      for (let j = 0; j < h; j++) {
        px(x + w, y + 1 + j, "#5a6380");
        px(x + w + 1, y + j, "#434a66");
      }
    });
  }

  function scene(f) {
    cube(7, 2, 6, 6);
    cube(12, 7, 6, 5);
    cube(3, 9, 7, 7);
    cube(11, 13, 6, 4);
    // 平たい鏡面を斜めの反射が走る
    const s = f * 1.2 - 2;
    const lit = { "#939fb8": "#f4f8ff", "#77829e": "#c9d3e4", "#c9d3e4": "#ffffff", "#e6edf7": "#ffffff" };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = x + y - s, c = g[y * S + x];
        if (d >= 0 && d < 3 && lit[c]) px(x, y, lit[c]);
      }
    }
    spark(9, 4, pulse(f, 2, 5, 8, 12), "#8fd8ff");
    spark(5, 12, pulse(f, 14, 18, 21, 26), "#8fd8ff");
    spark(17, 10, pulse(f, 30, 34, 37, 42), "#8fd8ff");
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
return mat_raw_galena_cubes_8bit;
},
function(){
const inst_indian_tanpura_gourd_8bit = (() => {
  // インドのタンプーラ　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const vib = Math.sin(f * Math.PI / 3);
    part(() => {
      for (let i = 0; i < 3; i++) line(10 + i, 11 + i, 17 + i, 4 + i, ["#c97a2c", "#a85a1c", "#6e3410"][i]);
    });
    part(() => {
      disc(8, 14, 5.4, 5.4, "#b4621a");
      disc(7.5, 13.5, 4.6, 4.6, "#e8962c");
      disc(6.5, 12.5, 2.6, 2.6, "#ffbc48");
      px(5, 11, "#fff0b0"); px(6, 11, "#fff0b0"); px(5, 12, "#fff0b0");
      // 象牙色の飾り縁
      for (const [x, y] of [[9, 9], [11, 10], [12, 12], [13, 14]]) px(x, y, "#fff0cc");
    });
    part(() => {
      rect(17, 3, 3, 3, "#8a4616");
      px(18, 4, "#e8962c");
      px(16, 2, "#fff0cc"); px(20, 4, "#fff0cc"); px(19, 2, "#fff0cc");
    });
    // 四本の弦（二本ずつ明暗で表現）
    line(6, 15, 17, 4, "#fffbe8");
    line(8, 17, 18, 7, "#ffe9a8");
    rect(5, 15, 3, 1, "#4a2410");
    px(7, 17, "#4a2410"); px(8, 17, "#4a2410");
    const k = (f % 24) / 24;
    const p = 7 + Math.floor(k * 9);
    px(p, 21 - p, vib > 0 ? "#ffffff" : "#ffd45a");
    // 共鳴の波
    const a = f % 24;
    if (a < 18) {
      const r = a < 9 ? 0 : 1;
      const c = a < 9 ? "#d8741c" : "#f0a848";
      for (const [x, y] of [[4, 6], [3, 7], [3, 8], [4, 9]]) dot(x - r, y - r, c);
      for (const [x, y] of [[16, 15], [17, 16], [17, 17], [16, 18]]) dot(x + r + 1, y, c);
    }
    spark(20, 9, pulse(f, 26, 30, 34, 40), "#ffc840");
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
return inst_indian_tanpura_gourd_8bit;
},
function(){
const ui_snap_magnet_grid_8bit = (() => {
  // 磁石と吸着する四角枠　12fps・48コマ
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
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(2, 5, 16, 15, "#eef4ff");
      rect(2, 19, 16, 1, "#c4d2ee");
      for (const x of [6, 10, 14]) rect(x, 5, 1, 14, "#a9c4f0");
      for (const y of [9, 14]) rect(2, y, 16, 1, "#a9c4f0");
    });
    let k = 0;
    if (f >= 8 && f < 22) k = ((f - 8) / 14) ** 2;
    else if (f >= 22 && f < 38) k = 1;
    else if (f >= 38) k = 1 - (f - 38) / 10;
    const x = Math.round(3 + 7 * k), y = Math.round(13 - 3 * k);
    part(() => {
      rect(x, y, 6, 6, "#1d63d8");
      rect(x + 1, y + 1, 4, 4, "#5fb4ff");
      rect(x + 1, y + 1, 2, 1, "#d8f2ff");
      px(x + 1, y + 2, "#d8f2ff");
    });
    const sh = f >= 22 && f < 28 ? (f % 2) : 0;
    part(() => {
      art(13, 2 + sh, [
        "..rrrr..",
        ".rpprrr.",
        "rpr..rrr",
        "rr....rr",
        "rr....rd",
        "ww....ww",
        "ss....ss"
      ], { r: "#e8323c", p: "#ff9a98", d: "#a81a30", w: "#f4f6fc", s: "#98a4bc" });
    });
    // 引き寄せる磁力線
    if (f >= 6 && f < 22) {
      const m = Math.floor(f / 2) % 3;
      dot(12 - m, 9 + m, "#e0a010");
      dot(20 - m * 2, 11 + m, "#e0a010");
    }
    if (f >= 22 && f < 32) {
      const r = f < 26 ? 0 : 1;
      for (const [cx, cy, dx, dy] of [[9, 9, -1, -1], [16, 16, 1, 1], [9, 16, -1, 1]]) {
        dot(cx + dx * r, cy + dy * r, "#ffb400");
        dot(cx + dx * (r + 1), cy + dy * (r + 1), "#ffd84a");
      }
      spark(10, 10, pulse(f, 22, 23, 27, 31), "#ffd020");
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
return ui_snap_magnet_grid_8bit;
},
function(){
const ani_royal_flycatcher_8bit = (() => {
  // 扇の冠羽のオウギタイランチョウ　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = (f + 20) % 48;
    const open = pulse(t, 4, 14, 34, 44);
    const e = open * open * (3 - 2 * open);
    // 冠羽：閉じると後ろへ寝かせ、開くと扇形に立つ
    part(() => {
      const cx = 9, cy = 9;
      for (let i = 0; i < 7; i++) {
        const wide = -168 + i * 25;
        const flat = -22 + i * 2.5;
        const a = (flat + (wide - flat) * e) * Math.PI / 180;
        const r = 5.5 + 1.5 * e;
        line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, i % 2 ? "#b8141c" : "#ff4a30");
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#2438a8");
      }
    });
    const bob = f >= 16 && f < 34 && Math.floor((f - 16) / 6) % 2 ? 1 : 0;
    part(() => {
      rect(3, 18, 17, 2, "#8a5628");
      rect(3, 18, 17, 1, "#b47a3c");
      px(17, 17, "#4aa83c"); px(18, 17, "#78d050");
    });
    part(() => {
      art(4, 8 + bob, [
        "...bbbb.........",
        "..bbbbbb........",
        ".bbbbbbbbb......",
        ".bbbbbbbbbb.....",
        "..cccbddbbbb....",
        "..ccccdddddbbb..",
        "..cccccbddddbbb.",
        "...ccccccbbb..dd",
        "....ccccc......d"
      ], { b: "#b8782c", c: "#f6d48c", d: "#6e4018" });
    });
    px(7, 10 + bob, K);
    px(7, 9 + bob, "#fff0cc");
    px(3, 11 + bob, "#5a3418"); px(4, 11 + bob, "#e89830"); px(5, 11 + bob, "#e89830");
    if (!bob) { px(9, 17, "#e89830"); px(12, 17, "#e89830"); }
    spark(19, 4, pulse(t, 14, 18, 22, 28), "#ffc020");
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
return ani_royal_flycatcher_8bit;
},
function(){
const food_japanese_nikumaki_onigiri_8bit = (() => {
  // 肉巻きおにぎり　12fps・48コマ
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
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function roll(x, y) {
    part(() => {
      rect(x + 1, y, 7, 1, "#e8842c");
      rect(x, y + 1, 9, 3, "#c65e18");
      rect(x + 1, y + 4, 7, 1, "#8c3610");
      rect(x + 3, y + 1, 5, 1, "#f5a23c");
      rect(x + 6, y + 2, 1, 3, "#8c3610");
      art(x, y, [".ww", "wwws", "wsww", "wwws", ".ss"], { w: "#fffaf0", s: "#d8cbb8" });
    });
  }

  function scene(f) {
    part(() => {
      rect(2, 17, 19, 2, "#f4f6ff");
      rect(4, 19, 15, 1, "#a8b4d4");
      rect(3, 18, 17, 1, "#cdd6ee");
    });
    roll(2, 13);
    roll(11, 13);
    roll(7, 8);
    // 白ごまと刻みねぎ
    for (const [x, y] of [[11, 8], [14, 10], [8, 15], [17, 14]]) px(x, y, "#fff6d8");
    for (const [x, y] of [[12, 9], [13, 8], [6, 14], [15, 13], [18, 15]]) px(x, y, "#48b830");
    for (const [x, y] of [[13, 9], [7, 14], [16, 13]]) px(x, y, "#b4ec58");
    // 甘辛ダレの照り
    const s = (f % 24) * 1.4 + 10;
    for (let y = 9; y < 17; y++) {
      for (let x = 4; x < 20; x++) {
        const c = g[y * S + x];
        if (Math.abs(x + y * 0.5 - s) < 0.8 && (c === "#c65e18" || c === "#f5a23c" || c === "#e8842c")) px(x, y, "#ffe08a");
      }
    }
    for (const [bx, seed] of [[9, 0], [13, 3], [16, 1]]) {
      const top = bx === 16 ? 9 : 6;
      for (let k = 0; k < 4; k++) {
        if ((k + seed + 8 - Math.floor(f / 3) % 8) % 8 >= 5) continue;
        dot(bx + Math.round(Math.sin(k * 1.5 - f * Math.PI / 12 + seed)), top - k, "#8e86ac");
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
return food_japanese_nikumaki_onigiri_8bit;
}
]);
