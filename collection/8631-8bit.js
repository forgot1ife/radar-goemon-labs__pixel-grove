window.pixelBatch("8631-8bit",[
function(){
const bld_english_signal_box_8bit = (() => {
  // 英国の鉄道信号所　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  R(7, 14, 13, 7, "#c0503a");
  for (let y = 15; y < 21; y += 2) for (let x = 7 + (y % 4 === 1 ? 1 : 3); x < 20; x += 4) px(x, y, "#e89478");
  R(7, 14, 13, 1, "#8a2c28");
  R(9, 16, 3, 5, "#2f7a48"); px(11, 19, "#ffd84a");
  R(14, 17, 4, 3, "#fff4dc"); R(15, 18, 2, 1, "#4a90c8");
  // 二階の信号室
  R(5, 8, 16, 6, "#fff6e4");
  R(6, 9, 14, 4, "#6ec0ee");
  for (let x = 8; x < 20; x += 3) R(x, 9, 1, 4, "#fff6e4");
  px(6, 9, "#d8f4ff"); px(9, 9, "#d8f4ff"); px(15, 9, "#d8f4ff"); px(18, 9, "#d8f4ff");
  R(5, 13, 16, 1, "#c8b8a0");
  // 緑の屋根
  R(17, 2, 2, 4, "#a84430");
  Q([[4, 9], [8, 3], [18, 3], [22, 9]], "#2f8a4c");
  R(9, 3, 9, 1, "#7ad078"); R(6, 6, 14, 1, "#48ac60"); R(5, 7, 16, 1, "#1e6440");
  // 外階段
  part(() => {
    L(3, 20, 6, 14, "#c88a48"); L(4, 20, 7, 14, "#8a5a30");
    px(3, 18, "#f0c078"); px(5, 15, "#f0c078");
  });
  // 赤い合図灯
  const on = f % 24 < 14;
  R(12, 10, 2, 2, on ? "#ff3c30" : "#8a2a38");
  if (on) {
    px(12, 10, "#ffd0b0");
    if (f % 24 > 3 && f % 24 < 11) { px(11, 10, "#ffb060"); px(14, 11, "#ffb060"); px(12, 12, "#ffb060"); px(13, 9, "#ffb060"); }
  }
  const t = f % 48;
  dot(17 + Math.floor(t / 16), 1, "#c8c0d8");
  if (t % 16 > 5) dot(18 + Math.floor(t / 16), 1, "#a8a0c0");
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
return bld_english_signal_box_8bit;
},
function(){
const eq_bell_chime_halberd_8bit = (() => {
  // 三つ鈴の長槍　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  L(3, 20, 15, 9, "#d8303c"); L(4, 20, 16, 9, "#9a1c34");
  px(3, 20, "#ffd050"); px(4, 20, "#c88a28"); px(3, 19, "#ffd050");
  px(8, 16, "#ffd050"); px(9, 16, "#ffd050");
  part(() => {
    Q([[13, 8], [12, 4], [16, 2], [21, 2], [19, 5], [19, 10], [16, 9], [16, 6]], "#cdd8ee");
    L(13, 4, 19, 2, "#ffffff"); L(18, 5, 18, 9, "#8c9cc4"); L(14, 7, 18, 3, "#eef4ff");
  });
  part(() => { R(14, 8, 3, 3, "#ffd050"); px(14, 8, "#fff4b0"); px(16, 10, "#c88a28"); });
  [[11, 16, 0], [18, 17, 1], [18, 11, 2]].forEach(([x, y, k]) => {
    const s = Math.round(Math.sin(f * Math.PI / 8 - k * 2.1));
    L(15, 10, x + s, y - 1, "#ff5a5a");
    part(() => {
      M(x - 1 + s, y, [".YY.", "YWYO", "YYYO", ".KK."], { Y: "#ffcc3c", W: "#fff8c0", O: "#c87c1c", K: "#6a3818" });
    });
  });
  const r = Math.floor((f % 16) / 4);
  const p = [[[8, 17], [21, 17]], [[7, 18], [22, 18]], [[8, 20], [21, 20]], [[9, 21], [20, 21]]][r];
  p.forEach(([x, y]) => dot(x, y, r < 2 ? "#ffd84a" : "#e8a840"));
  if (f % 16 < 5) { dot(9, 6, "#ffd84a"); dot(8, 6, "#fff0a0"); dot(10, 6, "#fff0a0"); dot(9, 5, "#fff0a0"); dot(9, 7, "#fff0a0"); }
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
return eq_bell_chime_halberd_8bit;
},
function(){
const nat_blue_elf_cup_fungus_8bit = (() => {
  // 青緑の盃きのこ　12fps・48コマ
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
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  Q([[3, 15], [6, 13], [20, 14], [21.5, 18], [18, 20], [5, 20]], "#77606a");
  L(6, 15, 20, 16, "#a89098"); L(8, 18, 14, 18, "#4a3a4c"); L(12, 19, 19, 18, "#4a3a4c");
  L(9, 17, 12, 17, "#2aa0a0"); L(15, 18, 20, 18, "#2aa0a0"); L(7, 19, 10, 19, "#238890");
  E(5, 17, 2.5, 2.8, "#c8b090"); E(5, 17, 1.2, 1.6, "#8a6a58"); px(4, 15, "#e8d4b0");
  const cup = (cx, cy, rx, k) => part(() => {
    const glow = (f + k * 12) % 48 < 10;
    R(cx - 1, cy + 1, 2, 4, "#12868e");
    Q([[cx - rx - 0.5, cy], [cx + rx + 0.5, cy], [cx + 1.2, cy + 3], [cx - 1.2, cy + 3]], "#18aeb4");
    E(cx - 0.5, cy, rx + 0.5, 1.7, glow ? "#c8fff6" : "#6cf0e0");
    E(cx - 0.5, cy, rx - 1, 0.8, "#0c6c80");
    px(cx - rx, cy + 1, "#48d8d0");
  });
  cup(9, 5, 3, 0);
  cup(17, 7, 3.2, 1);
  cup(6, 11, 2.4, 2);
  cup(13, 11, 3.4, 3);
  cup(19, 14, 2, 1);
  for (let k = 0; k < 4; k++) {
    const t = (f + k * 12) % 48;
    const x = [8, 17, 12, 4][k] + Math.round(Math.sin(t / 5 + k) * 1);
    const y = [3, 5, 8, 8][k] - Math.floor(t / 8);
    if (y >= 2 && t < 32) dot(x, y, t < 16 ? "#f0ffff" : "#8ad8d8");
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
return nat_blue_elf_cup_fungus_8bit;
},
function(){
const mon_bookmark_ribbon_snake_8bit = (() => {
  // 栞リボンの小竜　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  // 深緑の古書
  R(3, 15, 17, 6, "#1f6c48");
  Q([[3, 15], [6, 13], [22, 13], [19, 15]], "#38986a");
  R(5, 17, 15, 2, "#fff0c8"); R(5, 18, 15, 1, "#d8c090");
  Q([[20, 15], [22, 13], [22, 18], [20, 21]], "#124834");
  R(3, 15, 2, 6, "#2c8458"); R(3, 16, 2, 1, "#ffc844"); R(3, 19, 2, 1, "#ffc844");
  px(19, 16, "#ffc844"); px(19, 20, "#ffc844");
  // 二股の尾
  part(() => { R(9, 15, 3, 4, "#d8283c"); px(9, 19, "#d8283c"); px(9, 20, "#a81834"); px(11, 19, "#d8283c"); px(11, 20, "#a81834"); px(9, 15, "#ff6a68"); });
  const sw = Math.sin(f * Math.PI / 24);
  const hx = Math.round(12 + sw * 2);
  part(() => {
    for (let j = 0; j <= 6; j++) {
      const x = Math.round(12 + Math.sin(j * 1.05) * 2.7 + (hx - 12) * j / 6);
      R(x - 1, 14 - j, 3, 1, "#e42e40");
      px(x - 1, 14 - j, "#ff7470"); px(x + 1, 14 - j, "#a81834");
      if (j % 2) px(x, 14 - j, "#ffb060");
    }
  });
  part(() => {
    M(hx - 3, 2, [
      "Y.....Y",
      "YO...OY",
      ".RRRRR.",
      "RhhRRRR",
      "RRRRRRR",
      "RRRRRRR",
      ".DPPPD."
    ], { Y: "#ffe060", O: "#d89020", R: "#e42e40", h: "#ff8078", D: "#a81834", P: "#ffac9c" });
    const blink = f % 48 >= 42 && f % 48 < 45;
    [hx - 2, hx + 2].forEach(x => {
      px(x, 6, blink ? K : "#ffe040");
      px(x, 7, blink ? "#e42e40" : K);
    });
    px(hx, 8, "#a8383c");
  });
  if (f % 24 < 8) { dot(4, 9, "#ffe060"); dot(3, 9, "#fff4a8"); dot(5, 9, "#fff4a8"); dot(4, 8, "#fff4a8"); dot(4, 10, "#fff4a8"); }
  else if (f % 24 > 11 && f % 24 < 18) dot(20, 7, "#ffe060");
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
return mon_bookmark_ribbon_snake_8bit;
},
function(){
const char_stained_quill_illuminator_8bit = (() => {
  // 写本の彩飾書記　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  const tap = [0, 0, 1, 1, 0, 0][Math.floor(f / 2) % 6];
  // 腰掛け
  R(3, 18, 8, 1, "#d89c54"); R(3, 19, 2, 2, "#8a5a30"); R(9, 19, 2, 2, "#8a5a30");
  // 傾いた書見台と装飾写本
  R(17, 14, 2, 7, "#8a5a30"); R(15, 20, 6, 1, "#c88a48");
  part(() => {
    Q([[12.5, 14], [18, 8], [21, 11], [16, 17]], "#fff4d0");
    L(13, 15, 16, 18, "#b07440"); L(16, 17, 21, 12, "#b07440");
    R(17, 10, 2, 2, "#e03848"); px(19, 11, "#3c80e0"); px(17, 11, "#f0b020");
    L(16, 14, 19, 12, "#8a7868");
  });
  // 修道服
  part(() => {
    Q([[5, 10], [10, 10], [12, 15], [14, 16], [14, 20], [10, 20], [10, 18], [4, 18]], "#7c4630");
    L(5, 11, 4, 17, "#b07450"); L(8, 16, 13, 17, "#b07450"); L(9, 11, 10, 15, "#54281c");
    R(5, 15, 6, 1, "#f0cc78");
  });
  // 頭（剃髪と丸眼鏡）
  part(() => {
    M(4, 2, [
      "..SSSS..",
      ".SSSSSS.",
      "BSSSSBBB",
      "BBBSSSSS",
      "BBSSGGGG",
      "BBSSGwGS",
      ".BSSGGGSS",
      "..SSSSMS",
      "...SSS.."
    ], { S: "#ffcca0", B: "#6e3820", G: "#34243c", w: "#e0fcff", M: "#c86050" });
    px(6, 3, "#ffe4c8"); px(7, 3, "#ffe4c8");
  });
  // 腕と極細筆
  part(() => {
    L(8, 12, 11, 14 + tap, "#9c6040"); L(8, 13, 11, 15 + tap, "#9c6040");
    R(12, 13 + tap, 2, 2, "#ffcca0");
  });
  L(14, 13 + tap, 15, 12 + tap, "#34243c");
  px(13, 12 + tap, "#ffffff"); px(13, 11 + tap, "#ffffff"); px(14, 10 + tap, "#e8e0f8");
  const s = f % 12;
  const x = f % 24 < 12 ? 18 : 16;
  if (s < 8) {
    const y = 6 - Math.floor(s / 3);
    dot(x, y, "#ffc818");
    if (s > 1 && s < 6) { dot(x - 1, y, "#f8a820"); dot(x + 1, y, "#f8a820"); dot(x, y - 1, "#f8a820"); dot(x, y + 1, "#f8a820"); }
  } else dot(20, 6, "#ffc818");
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
return char_stained_quill_illuminator_8bit;
},
function(){
const ui_boolean_union_shapes_8bit = (() => {
  // 図形の合体UI　12fps・48コマ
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
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  // 0-15:接近  16-23:重なり  24-41:合体  42-47:分離
  let d = 0;
  if (f < 16) d = Math.round(2 * (1 - f / 15));
  else if (f >= 42) d = Math.round(2 * (f - 41) / 6);
  const merged = f >= 24 && f < 42;
  const circle = c => E(9 - d, 9 - d, 5.6, 5.6, c);
  const square = c => R(10 + d, 10 + d, 9, 9, c);
  if (!merged) {
    circle("#2f74f0");
    E(7.5 - d, 7.5 - d, 3, 3, "#58a0ff");
    R(6 - d, 6 - d, 2, 1, "#d8f0ff"); px(6 - d, 7 - d, "#d8f0ff");
    part(() => {
      square("#38d0f0");
      R(11 + d, 11 + d, 7, 1, "#c8fbff"); R(11 + d, 12 + d, 1, 5, "#90ecff");
      R(11 + d, 18 + d, 8, 1, "#1c98c8"); R(18 + d, 11 + d, 1, 7, "#1c98c8");
    });
  } else {
    circle("#3aa8f6"); square("#3aa8f6");
    E(7.5, 7.5, 3, 3, "#68c8ff");
    R(6, 6, 2, 1, "#e8faff"); px(6, 7, "#e8faff");
    const edge = [];
    for (let y = 1; y < 23; y++) for (let x = 1; x < 23; x++) {
      const i = y * S + x;
      if (g[i] && (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S])) edge.push([x, y]);
    }
    const t = f - 24;
    edge.forEach(([x, y]) => {
      if (t < 6 || Math.abs(x + y - (t - 6) * 4) < 3) px(x, y, "#ffffff");
      else px(x, y, "#a8ecff");
    });
    if (t < 10) {
      const k = Math.floor(t / 4);
      dot(18 + k, 5 - k, "#ffd838"); dot(17, 5, "#ffd838"); dot(19, 5, "#ffd838"); dot(18, 4, "#ffd838"); dot(18, 6, "#ffd838");
      dot(4, 18, "#ffd838"); dot(3 - (k > 1 ? 1 : 0), 19, "#ffe880");
    }
  }
  if (!merged) {
    const c = "#8a7cc0";
    dot(19, 3, c); dot(20, 3, c); dot(20, 4, c); dot(3, 19, c); dot(3, 20, c); dot(4, 20, c);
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
return ui_boolean_union_shapes_8bit;
},
function(){
const ani_harlequin_shrimp_8bit = (() => {
  // フリソデエビ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  const flap = Math.round(Math.sin(f * Math.PI / 12) * 1.6);
  // 脚
  [[10, 16, 7, 20], [11, 17, 10, 20], [12, 17, 13, 20], [13, 16, 16, 20]].forEach(([a, b, c, d]) => {
    L(a, b, c, d, "#f4eefc"); px(c, d, "#8450e0");
  });
  // 花びら状の触角
  [6, 14].forEach((x, k) => part(() => {
    M(x, 2, [".WW.", "WPPW", "WPBW", ".WW."], { W: "#ffffff", P: "#8450e0", B: "#3c60e0" });
    px(k ? 14 : 9, 6, "#d8ccf0"); px(k ? 13 : 10, 7, "#d8ccf0");
  }));
  // 胴体
  part(() => {
    E(11.5, 13, 2.8, 4.4, "#ffffff");
    R(11, 11, 2, 2, "#8450e0"); px(11, 11, "#c098ff");
    R(11, 15, 2, 1, "#3c60e0"); px(9, 14, "#ff9048"); px(14, 14, "#ff9048");
  });
  // 目
  [9, 13].forEach(x => part(() => { R(x, 8, 2, 2, "#2c1c48"); px(x, 8, "#ffffff"); }));
  // 振袖ハサミ
  [-1, 1].forEach(side => part(() => {
    const X = x => side < 0 ? x : 23 - x;
    M(side < 0 ? 3 : 15, 9 - flap, side < 0 ? [
      ".WWW..",
      "WWPPW.",
      "WPBBPW",
      "WPBBPW",
      "WWPPWW",
      "OWWWW.",
      ".WPW..",
      "..W..."
    ] : [
      "..WWW.",
      ".WPPWW",
      "WPBBPW",
      "WPBBPW",
      "WWPPWW",
      ".WWWWO",
      "..WPW.",
      "...W.."
    ], { W: "#ffffff", P: "#8450e0", B: "#4c3cc0", O: "#ff9048" });
    L(X(9), 14, X(8), 13 - flap, "#e8e0f8");
  }));
  if (f % 12 < 6) dot(20, 4, "#48b8ff"); else dot(3, 4, "#48b8ff");
  if (f % 12 >= 3 && f % 12 < 9) { dot(19, 3, "#90dcff"); dot(21, 5, "#90dcff"); }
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
return ani_harlequin_shrimp_8bit;
},
function(){
const food_french_religieuse_8bit = (() => {
  // すみれのルリジューズ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  // レース皿
  E(11.5, 19, 8.8, 1.7, "#f4f0ff");
  for (let x = 4; x <= 19; x += 3) px(x, 20, "#a898d0");
  // 大シュー
  part(() => {
    E(11.5, 15.5, 7.2, 3.8, "#e8a444");
    R(7, 18, 10, 1, "#b06a28"); px(5, 17, "#ffcc70"); px(6, 16, "#ffcc70");
    E(11.5, 14, 6.4, 2.4, "#8a48c8");
    px(7, 16, "#8a48c8"); px(7, 17, "#8a48c8"); px(12, 17, "#8a48c8"); px(16, 16, "#8a48c8");
    L(7, 13, 9, 12, "#d0a0ff"); px(17, 15, "#60289c"); px(16, 15, "#60289c");
  });
  // クリームの襟
  part(() => {
    M(6, 10, [
      ".W...W...W..",
      "WWs.WWs.WWs.",
      "WWsWWWsWWWsW",
      ".WWWWWWWWs.."
    ], { W: "#fffaf0", s: "#dcc8c0" });
  });
  // 小シューと飾り
  part(() => {
    E(11.5, 8, 3.8, 3, "#e8a444");
    E(11.5, 7.4, 3.6, 2.4, "#8a48c8");
    px(9, 6, "#d0a0ff"); px(10, 6, "#d0a0ff"); px(9, 7, "#d0a0ff"); px(13, 9, "#60289c"); px(14, 8, "#60289c");
  });
  part(() => { M(10, 2, [".WW.", "WWWs", ".Ws."], { W: "#fffaf0", s: "#dcc8c0" }); });
  const p = [[9, 6], [8, 14], [13, 4]][Math.floor(f / 12)];
  const t = f % 12;
  if (t < 7) {
    dot(p[0], p[1], "#ffffff");
    if (t > 1 && t < 5) { dot(p[0] - 1, p[1], "#f4e0ff"); dot(p[0] + 1, p[1], "#f4e0ff"); dot(p[0], p[1] - 1, "#f4e0ff"); dot(p[0], p[1] + 1, "#f4e0ff"); }
  }
  if (f % 18 < 9) dot(19, 6, "#ffd850"); else dot(3, 9, "#ffd850");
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
return food_french_religieuse_8bit;
},
function(){
const daily_japanese_suribachi_comb_8bit = (() => {
  // 竹のささら　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  const s = Math.round(Math.sin(f * Math.PI / 6) * 2);
  const tipx = 8 + s;
  // 割り竹の穂先
  part(() => {
    Q([[11, 10], [15, 14], [tipx + 6, 20], [tipx - 3, 15]], "#f4d488");
    for (let k = 0; k < 4; k++) {
      L(12 + k, 11 + k, tipx - 2 + k * 2.6, 15.4 + k * 1.5, "#b8843c");
    }
    L(11, 11, tipx - 2, 15, "#fff0b8");
  });
  // 青竹の柄
  part(() => {
    Q([[11, 9], [17, 2], [21, 6], [15, 13]], "#6cbc3c");
    L(12, 9, 17, 3, "#c0f070"); L(15, 12, 20, 7, "#3c8428");
    L(14, 5, 18, 9, "#3c8428"); L(17, 3, 20, 6, "#fff0b8");
  });
  part(() => { Q([[9.5, 10], [12.5, 7], [17, 12], [14, 15]], "#6a3c34"); L(10, 10, 14, 14, "#c89860"); });
  // はじける胡麻
  const t = f % 12;
  const dir = f % 24 < 12 ? -1 : 1;
  if (t < 9) {
    const x = dir < 0 ? 5 - Math.floor(t / 4) : 16 + Math.floor(t / 3);
    dot(x, 20 - Math.floor(t / 3), "#f8e8c0");
    dot(x + dir * 2, 18 - Math.floor(t / 4), "#5a3c48");
    dot(x - dir, 21 - Math.floor(t / 5), "#c89860");
  }
  if (f % 12 >= 4 && f % 12 < 9) { dot(5, 7, "#60d0f0"); dot(4, 7, "#b8f0ff"); dot(6, 7, "#b8f0ff"); dot(5, 6, "#b8f0ff"); dot(5, 8, "#b8f0ff"); }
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
return daily_japanese_suribachi_comb_8bit;
},
function(){
const fx_celestial_astrolabe_ring_8bit = (() => {
  // 天球の金環　12fps・48コマ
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
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
  const cx = 11.5, cy = 11.5;
  const turn = f * Math.PI / 48;
  const rings = [
    { rot: turn, b: 4, c: "#ffd830", d: "#d89420" },
    { rot: turn + Math.PI / 3, b: 4, c: "#f47c20", d: "#a84818" },
    { rot: turn + Math.PI * 2 / 3, b: 4, c: "#fff6b8", d: "#d8b048" }
  ];
  const at = (r, a) => {
    const u = Math.cos(a) * 9, v = Math.sin(a) * r.b;
    return [cx + u * Math.cos(r.rot) - v * Math.sin(r.rot), cy + u * Math.sin(r.rot) + v * Math.cos(r.rot)];
  };
  const p = f % 24 < 12 ? 0 : 0.5;
  part(() => {
    E(cx, cy, 2.6 + p, 2.6 + p, "#8ca0ff");
    E(cx - 0.3, cy - 0.3, 1.7 + p, 1.7 + p, "#ffffff");
  });
  // 奥の弧は星玉の後ろ、手前の弧は星玉の前
  const ring = new Map();
  [false, true].forEach(front => rings.forEach(r => {
    for (let i = 0; i < 100; i++) {
      const a = i * Math.PI / 50;
      if ((Math.sin(a) >= 0) !== front) continue;
      const [x, y] = at(r, a).map(Math.round);
      if (front || !g[y * S + x]) ring.set(y * S + x, front ? r.c : r.d);
    }
  }));
  // 中の抜けを保つため、縁取りは外側だけに付ける
  ring.forEach((c, i) => {
    const x = i % S, y = Math.floor(i / S);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const j = (y + dy) * S + x + dx;
      const outward = (x + dx - cx) ** 2 + (y + dy - cy) ** 2 > (x - cx) ** 2 + (y - cy) ** 2;
      if (outward && !ring.has(j) && !g[j]) dot(x + dx, y + dy, K);
    });
  });
  ring.forEach((c, i) => dot(i % S, Math.floor(i / S), c));
  // 環を走る光点
  rings.forEach((r, k) => dot(...at(r, f * Math.PI / 24 * (k === 1 ? -1 : 1) + k * 2), "#ffffff"));
  [[4, 4], [19, 4], [4, 19], [19, 19]].forEach(([x, y], k) => {
    const t = (f + k * 12) % 48;
    if (t < 12) { dot(x, y, "#ffc020"); if (t > 2 && t < 9) { dot(x - 1, y, "#ffd850"); dot(x + 1, y, "#ffd850"); dot(x, y - 1, "#ffd850"); dot(x, y + 1, "#ffd850"); } }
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
return fx_celestial_astrolabe_ring_8bit;
}
]);
