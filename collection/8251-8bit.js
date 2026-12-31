window.pixelBatch("8251-8bit",[
function(){
const moroccan_pierced_lantern_8bit = (() => {
  // 透かし星穴の真鍮灯籠　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sw = Math.round(Math.sin(f * TAU / 48));
    const P = { G: "#ffc52e", H: "#fff1a0", g: "#d8860f", d: "#8a4610", k: "#4a2208" };
    // 吊り輪と鎖
    M(9, 2, [".gHg.", ".g.g.", "..g.."], P);
    M(5 + sw, 5, [
      "....HHGgg....",
      "..HHGGGGGgg..",
      ".dddddddddddd",
      ".HGdkkkkkdgd.",
      ".HGdkkkkkdgd.",
      ".HGdkkkkkdgd.",
      ".HGdkkkkkdgd.",
      ".HGdkkkkkdgd.",
      ".HGdkkkkkdgd.",
      ".HGdkkkkkdgd.",
      ".dddddddddddd",
      "..HGGGGGggd..",
      "....HGGgd....",
      "......g......"
    ], P);
    // 透かし星穴の瞬き
    const glow = ["#ffffff", "#fff1a0", "#ffc52e", "#ff8a1e"];
    const star = (x, y, ph, big) => {
      const s = (Math.floor(f / 4) + ph) % 4;
      px(x + sw, y, glow[s]);
      if (big) {
        const c = glow[(s + 1) % 4];
        px(x - 1 + sw, y, c); px(x + 1 + sw, y, c); px(x + sw, y - 1, c); px(x + sw, y + 1, c);
      }
    };
    star(11, 11, 0, true);
    star(10, 9, 1); star(13, 13, 2); star(13, 9, 3); star(9, 13, 1);
    star(7, 10, 2); star(7, 13, 0); star(15, 11, 1); star(15, 14, 3);
    // 放射する光
    const r = Math.floor(f / 3) % 3;
    for (const [x, y, dx, dy] of [[4, 9, -1, -1], [4, 12, -1, 0], [4, 15, -1, 1], [18, 9, 1, -1], [18, 12, 1, 0], [18, 15, 1, 1]]) {
      dot(x + dx * (r > 1 ? 2 : r) + sw, y + dy * (r > 1 ? 1 : 0), r === 2 ? "#ff9e1f" : "#ffd23c");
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
return moroccan_pierced_lantern_8bit;
},
function(){
const raw_pearl_button_blanks_8bit = (() => {
  // 真珠貝のボタン原板　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const PEARL = ["#ffffff", "#ffd6ec", "#e6d4ff", "#c8ecff", "#cfffe4", "#fff4c6"];
    const tone = (x, y) => PEARL[((Math.floor((x + y) / 2) - Math.floor(f / 4)) % 6 + 6) % 6];
    const disc = (cx, cy, r, rim) => {
      E(cx, cy, r + 1, r + 1, K);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) px(x, y, d > r - 1.1 && x + y > cx + cy + 1 ? rim : tone(x, y));
      }
    };
    // 原板の貝
    disc(9.5, 9, 6.6, "#a8876c");
    for (const [x, y] of [[6, 4], [10, 9], [4, 9]]) {
      R(x + 1, y, 2, 4, "#6a4c44"); R(x, y + 1, 4, 2, "#6a4c44");
      R(x + 1, y + 1, 2, 2, K);
    }
    disc(17, 15.5, 2.6, "#9a9ac8");
    disc(9, 17.6, 1.7, "#9a9ac8");
    disc(18, 7, 1.5, "#9a9ac8");
    for (const [x, y] of [[17, 15], [9, 18], [18, 7]]) px(x, y, "#8a86b4");
    for (const [x, y] of [[16, 14], [8, 17], [17, 6]]) px(x, y, "#ffffff");
    const t = f % 24;
    if (t < 6) spark(16, 4, t, "#ffffff", "#ffb8e0");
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
return raw_pearl_button_blanks_8bit;
},
function(){
const tibetan_singing_bowl_8bit = (() => {
  // チベット鉢　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / 48;
    const hx = Math.round(10 + 6 * Math.cos(a)), hy = Math.round(11 + 2 * Math.sin(a));
    const stick = () => {
      for (let i = 0; i < 6; i++) {
        const x = hx + Math.round(i * 0.45), y = hy - i;
        px(x - 1, y, K); px(x + 2, y, K);
        px(x, y, i < 3 ? "#e8323c" : "#c98a4a");
        px(x + 1, y, i < 3 ? "#9c1426" : "#8a5228");
      }
      px(hx, hy - 6, K); px(hx + 3, hy - 6, K);
    };
    // 赤い座布団
    M(3, 18, [".rrrrrrrrrrrrr.", "yqqqqqqqqqqqqqy"], { r: "#e8323c", q: "#9c1426", y: "#ffd23c" });
    M(3, 9, [
      "..HHHHHHHHHHH..",
      "HHddddddddddGGG",
      "HddkkkkkkkkkddG",
      "GHHddddddddGGgg",
      "GHHGGGGGGGGGGgg",
      "GHGHGGgGGgGGgGg",
      ".HGGGgGGgGGggg.",
      ".gGGgGGgGGgggd.",
      "..ggGGGGGgggd..",
      "....ddddddd...."
    ], { H: "#fff0a0", G: "#f6b620", g: "#cc800e", d: "#94500c", k: "#5e2e08" });
    stick();
    // 立ちのぼる倍音の輪
    for (let k = 0; k < 2; k++) {
      const p = (f + k * 12) % 24;
      const y = 7 - Math.floor(p / 5), rx = 3 + Math.floor(p / 6);
      for (let i = -rx; i <= rx; i += 2) {
        const yy = y + (Math.abs(i) > rx - 2 ? 0 : (k ? 1 : -1));
        if (yy >= 2 && !g[yy * S + 9 + i] && !g[yy * S + 8 + i] && !g[yy * S + 10 + i]) dot(9 + i, yy, p > 15 ? "#e8a018" : "#ffcb28");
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
return tibetan_singing_bowl_8bit;
},
function(){
const double_oil_vinegar_cruet_8bit = (() => {
  // 二重の酢油瓶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / 24;
    const c1 = Math.sin(f * TAU / 48) > 0.5 ? 1 : 0, c2 = Math.sin(f * TAU / 48) < -0.5 ? 1 : 0;
    // コルク栓と二本の首
    for (const [x, up] of [[6, c1], [14, c2]]) {
      R(x, 5, 3, 4, "#cdeeff");
      R(x + 2, 5, 1, 4, "#86bce4");
      R(x - 1, 5, 5, 1, "#f2fcff");
      R(x, 3 - up, 3, 2 + up, "#d8954c");
      R(x, 3 - up, 2, 1, "#f6c47c");
      px(x + 2, 4 - up, "#98582a");
    }
    for (let y = 7; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const d = Math.hypot((x - 11) / 8.4, (y - 13.8) / 6.6);
      if (d > 1) continue;
      let c = "#d8f3ff";
      const surf = 12 + Math.round(Math.sin(x * 0.7 + a) * 0.6);
      if (y >= surf) c = y === surf ? "#fff3a0" : y > 17 ? "#e09410" : "#ffc822";
      if (d > 0.84) c = x + y > 26 ? "#7fb4e0" : "#f2fcff";
      px(x, y, c);
    }
    // 内側の螺旋小瓶と黒酢
    R(10, 7, 3, 4, "#f2fcff");
    R(11, 8, 1, 3, "#5a1830");
    E(11.5, 14.5, 3.8, 3.6, "#f2fcff");
    E(11.5, 14.5, 2.9, 2.7, "#c4e4f8");
    const s2 = 13 + Math.round(Math.sin(a + 2) * 0.6);
    for (let y = 12; y <= 17; y++) for (let x = 9; x <= 14; x++) {
      if (Math.hypot(x - 11.5, y - 14.5) <= 2.6 && y >= s2) px(x, y, y === s2 ? "#a83a50" : "#3c0c1c");
    }
    px(10, 15, "#c86070");
    // ガラスの艶
    R(5, 11, 1, 3, "#ffffff"); px(6, 10, "#ffffff"); px(5, 15, "#ffffff");
    const t = f % 24;
    if (t < 6) spark(17, 10, t, "#ffffff", "#fff3a0");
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
return double_oil_vinegar_cruet_8bit;
},
function(){
const fx_autumn_leaf_spiral_8bit = (() => {
  // 紅葉と銀杏の螺旋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / 48;
    const maple = ["..r..", "r.r.r", "rrOrr", ".rOr.", "..d.."];
    const ginkgo = [".Y.Y.", "YYyYY", "YYyYY", ".YyY.", "..d.."];
    const thinR = [".r.", ".rr", "rOr", ".r.", ".d."];
    const thinY = [".Y.", "YY.", "YyY", ".y.", ".d."];
    const P = { r: "#e62e28", O: "#ffa030", Y: "#ffd21e", y: "#e8900c", d: "#8a3a10" };
    // 風の筋
    for (let i = 0; i < 26; i++) {
      const u = i / 26;
      if ((i + 48 - Math.floor(f / 2)) % 6 > 2) continue;
      dot(11 + Math.sin(u * TAU * 2 + a) * (3 + 5 * (1 - u)), 19 - u * 17, u > 0.5 ? "#8fc4ee" : "#6a9cd8");
    }
    const leaves = [0, 1, 2, 3].map(i => {
      const q = a + i * 1.9;
      return { i, q, x: 11 + Math.cos(q) * [3.5, 5.5, 5, 6][i], y: [4, 8, 12, 16][i] + Math.sin(q) * 1.4 };
    }).sort((p, q) => Math.sin(p.q) - Math.sin(q.q));
    for (const l of leaves) {
      const red = l.i % 2 === 1;
      const flip = Math.abs(Math.sin(a * 2 + l.i * 2.3)) < 0.45;
      const rows = flip ? (red ? thinR : thinY) : (red ? maple : ginkgo);
      const x = Math.round(l.x) - (flip ? 1 : 2), y = Math.round(l.y) - 2;
      // 葉ごとの縁取り
      rows.forEach((row, j) => [...row].forEach((ch, i) => {
        if (ch === ".") return;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + i + dx, y + j + dy, K);
      }));
      M(x, y, rows, P);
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
return fx_autumn_leaf_spiral_8bit;
},
function(){
const pottery_trimming_loop_8bit = (() => {
  // ろくろ削りの輪刃カンナ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / 24;
    const d = Math.round(Math.sin(a) * 0.8);
    // 回る器の高台
    R(3, 19, 16, 2, "#8a4420");
    R(3, 19, 16, 1, "#b86838");
    for (let x = 3; x < 19; x++) if ((x + Math.floor(f / 2)) % 4 === 0) px(x, 20, "#5a2810");
    // 削りリボンのカール
    const p = (f % 24) / 24;
    const n = 10 + Math.round(p * 12);
    for (let i = 0; i < n; i++) {
      const q = Math.PI - i * 0.36, r = 4.4 - i * 0.14;
      const x = 12.5 + Math.cos(q) * r, y = 14.5 + Math.sin(q) * r * 0.85;
      px(x, y, "#e07040"); px(x, y - 1, "#ffb484");
    }
    // 木の柄
    for (let i = 0; i <= 8; i++) {
      const x = 7 + i + d, y = 13 - i - d;
      R(x, y, 2, 2, "#d89048");
      px(x + 1, y + 1, "#94522a");
      px(x, y, "#f8c478");
    }
    // 金具
    for (const [x, y] of [[7, 13], [14, 6]]) {
      R(x + d, y - d, 3, 2, "#c4d4e4");
      px(x + d, y - d, "#ffffff"); px(x + 2 + d, y + 1 - d, "#7288a4");
    }
    // 丸い輪刃
    M(15 + d, 2 - d, [".WSS.", "W...S", "S...s", ".Sss.", ".S..."], { W: "#ffffff", S: "#b4c8dc", s: "#7288a4" });
    // 三角の輪刃
    L(7 + d, 14 - d, 2 + d, 13 - d, "#e8f2fc");
    L(2 + d, 13 - d, 5 + d, 18 - d, "#b4c8dc");
    L(5 + d, 18 - d, 8 + d, 14 - d, "#8ea4c0");
    const t = f % 24;
    if (t < 6) spark(4, 9, t, "#ffffff", "#9ad8ff");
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
return pottery_trimming_loop_8bit;
},
function(){
const manta_cephalic_fins_8bit = (() => {
  // マンタの頭びれ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const c = (1 + Math.cos(f * TAU / 48)) / 2;
    const fin = (side) => {
      const pts = [];
      let x = 11 + side * 6, y = 14;
      for (let i = 0; i < 12; i++) {
        pts.push([x, y, i]);
        const turn = i < 3 ? side * 0.08 : -side * c * Math.max(0, i - 3) * 0.084;
        const q = -Math.PI / 2 + side * 0.22 + turn * (i < 3 ? 1 : (i - 2) * 0.6);
        x += Math.cos(q) * 1.05; y += Math.sin(q) * 1.05;
      }
      for (const [px0, py0, i] of pts) {
        const r = i < 4 ? 1.6 : i < 9 ? 1.1 : 0.7;
        E(px0, py0, r, r, i % 5 === 4 ? "#4668c0" : "#2c4490");
      }
      for (const [px0, py0, i] of pts) if (i > 1 && i < 10) px(px0 - side * 0.6, py0, "#f4f8ff");
    };
    fin(-1); fin(1);
    M(3, 12, [
      "....bbbbbbbbb....",
      "..bbBBBBBBBBBbb..",
      ".bBBBBbbbbbBBBBb.",
      "bbBBbbbbbbbbbBBbb",
      "bbbbbbbbbbbbbbbbb",
      ".nbbWKKKKKKKWbbn.",
      "..nWWWPPPPPWWWn..",
      "....WWWWWWWWW....",
      "......wwwww......"
    ], { B: "#5a7cd4", b: "#2c4490", n: "#1c2a5c", W: "#f4f8ff", w: "#b8c8e8", K, P: "#c86088" });
    // 目
    for (const x of [4, 17]) {
      R(x, 15, 2, 2, K);
      px(x, 15, f % 48 > 43 ? "#2c4490" : "#ffffff");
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
return manta_cephalic_fins_8bit;
},
function(){
const volcanic_obsidian_cliff_8bit = (() => {
  // 黒曜石の断崖　12fps・48コマ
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
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { k: "#17122c", n: "#2c2858", b: "#4a48a0", l: "#8292e8", d: "#3a2c48" };
    M(2, 2, [
      "..........bb.......",
      ".........lbnk......",
      ".....b..lbnnkk.....",
      "....lbn.lbnnnkk....",
      "....lbnklbbnnkk....",
      "...lbnnklnnbnnkk...",
      "...lbnnklnnnbnkk...",
      "...lbbnklbnnbnkkk..",
      "..lbnnbklnbnnbnkk..",
      "..lbnnbklnnbnnbkk..",
      "..lnbnnblnnbnnbkkk.",
      ".lbnnbnklnnnbnnbkk.",
      ".lbnnnbklbnnnbnnkk.",
      ".lnbnnnklnbnnnbnkkk",
      "lbnnbbnklnnbbnnbkkk",
      "lbnnnnbklnnnnbnnkkk",
      "lnbbnnnklbnnnnnkkkk",
      "dddddkkkddddkkkkkkk",
      ".ddddddddddkkkkkk.."
    ], P);
    // 稜線を走る白い光
    const ridges = [
      [[12, 2], [11, 3], [10, 4], [10, 5], [10, 6], [10, 7], [10, 8], [10, 9], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14], [10, 15], [10, 16], [10, 17], [10, 18]],
      [[7, 4], [6, 5], [6, 6], [5, 7], [5, 8], [5, 9], [4, 10], [4, 11], [4, 12], [3, 13], [3, 14], [3, 15], [2, 16], [2, 17], [2, 18]]
    ];
    ridges.forEach((line, k) => {
      const h = (f + k * 24) % 48;
      line.forEach(([x, y], i) => {
        const d = h - i;
        if (d >= 0 && d < 5) px(x, y, d < 2 ? "#ffffff" : "#b8d4ff");
      });
    });
    const t = f % 24;
    if (t < 6) spark(17, 5, t, "#ffffff", "#8292e8");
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
return volcanic_obsidian_cliff_8bit;
},
function(){
const bg_nordic_frozen_fjord_8bit = (() => {
  // 凍る入り江と赤い小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    R(3, 2, 17, 19, "#4c94e0");
    R(2, 3, 19, 17, "#4c94e0");
    R(2, 7, 19, 3, "#84c0f4");
    R(2, 10, 19, 2, "#c0e4fc");
    // 遠くの山
    M(2, 5, [
      "....W..............",
      "...WWW.............",
      "..WWmWm............",
      ".WmmmmmW...........",
      "mmmmmmmmm..........",
      "mmmmmmmmmm........."
    ], { W: "#ffffff", m: "#33508c" });
    // 鏡面の氷
    R(2, 15, 19, 5, "#8cccf4");
    R(3, 20, 17, 1, "#5ca4dc");
    R(2, 13, 19, 2, "#ffffff");
    R(2, 15, 19, 1, "#4878b0");
    // 赤い小屋
    M(9, 4, [
      "........s..",
      ".....W..s..",
      "....WWW.s..",
      "...WWWWWW..",
      "..WWWWWWWW.",
      ".WWKKKKKKWW",
      "..RRRRRRRR.",
      "..RyyRKKRR.",
      "..RyyRKKRR.",
      "..rrrrKKrr."
    ], { W: "#ffffff", K, R: "#e42c28", r: "#a01420", y: "#ffdc40", s: "#6a3830" });
    // もみの木
    M(3, 8, ["..g..", ".gwg.", "..g..", ".ggw.", "gwggg", "..t.."], { g: "#1e6450", w: "#e8fff4", t: "#5a3020" });
    // 氷への映り込み
    const sh = Math.round(Math.sin(f * TAU / 24));
    R(11 + sh, 16, 8, 2, "#d0485c");
    R(12 - sh, 19, 6, 1, "#c86880");
    R(4 - sh, 16, 3, 2, "#2c7884");
    for (const [x, y, ph] of [[4, 18, 0], [9, 16, 8], [15, 19, 16], [18, 14, 4]]) {
      const t = (f + ph) % 24;
      if (t < 8) { R(x, y, 2, 1, "#ffffff"); if (t > 1 && t < 6) { px(x - 1, y, "#ffffff"); px(x + 2, y, "#ffffff"); } }
    }
    // 煙突の煙
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 8) % 24;
      const x = 17 + Math.floor(p / 8), y = 4 - Math.floor(p / 10);
      R(x, y, p > 6 ? 2 : 1, p > 12 ? 2 : 1, "#ffffff");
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
return bg_nordic_frozen_fjord_8bit;
},
function(){
const tilt_a_whirl_gondola_8bit = (() => {
  // 貝殻車の回転遊具　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / 48;
    // 波打つ円形の台
    for (let x = 2; x <= 20; x++) {
      const e = Math.sqrt(Math.max(0, 1 - ((x - 11) / 9.4) ** 2));
      const wv = Math.round(Math.sin(x * 0.8 - f * TAU / 24) * 0.8);
      const top = Math.round(15 - 2 * e) + wv, bot = Math.round(16 + 3 * e) + wv;
      for (let y = top; y <= bot; y++) px(x, y, y >= bot - 1 ? ((x % 4 < 2) ? "#8a4a22" : "#6a3418") : "#e0a058");
      px(x, top, "#ffd090");
    }
    // 支柱と旗
    R(11, 3, 1, 12, "#f4f4ff");
    px(11, 2, "#ffd020");
    const fl = Math.floor(f / 6) % 2;
    R(12, 3, 4, 2, "#ffd020"); R(12, 5, 2, 1, "#e89010");
    px(16, 3 + fl, "#ffd020"); px(17, 3 + fl, "#ffd020");
    const cars = [0, Math.PI].map((ph, i) => ({ i, q: a + ph })).sort((p, q) => Math.sin(p.q) - Math.sin(q.q));
    for (const c of cars) {
      const x = Math.round(11 + Math.cos(c.q) * 4.8) - 3;
      const y = Math.round(10.5 + Math.sin(c.q) * 2.2 + Math.sin(a * 4 + c.i * Math.PI) * 0.8) - 2;
      const rows = ["..RRR..", ".RwRwR.", "RwRwRwR", "RRRRRRR", "RRRRRRR", "rRRRRRr", ".yyyyy."];
      rows.forEach((row, j) => [...row].forEach((ch, i) => {
        if (ch !== ".") for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + i + dx, y + j + dy, K);
      }));
      M(x, y, rows, { R: "#ec2c34", w: "#ffc0b0", r: "#a01020", y: "#ffd020" });
      // 自転で向きが変わる座席口
      const spin = a * 2 + c.i * 2;
      if (Math.cos(spin) > -0.4) {
        const ox = Math.round(Math.sin(spin) * 2);
        for (let j = 3; j <= 5; j++) for (let i = 2; i <= 4; i++) {
          const cx = i + ox;
          if (cx >= 0 && cx <= 6) px(x + cx, y + j, j === 5 ? "#ffe0a0" : "#4a1020");
        }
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
return tilt_a_whirl_gondola_8bit;
}
]);
