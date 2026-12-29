window.pixelBatch("7831-8bit",[
function(){
const butterfly_proboscis_8bit = (() => {
  // 蝶の口吻　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    A(3, 9, [
      "BBb....",
      "BcBBb..",
      "BBBBbb.",
      ".bBcBb.",
      ".bbBbbb",
      "..bbbb.",
    ], { B: "#2e62d8", b: "#1f2f7a", c: "#7fd6ff" });
    L(9, 6, 6, 3, "#5a4d78"); L(12, 6, 14, 3, "#5a4d78");
    R(5, 2, 2, 1, "#ffc62e"); R(14, 2, 2, 1, "#ffc62e");
    part(() => { E(10, 10.5, 5, 4.8, "#4a3c64"); L(7, 8, 9, 6, "#7a689c"); px(6, 10, "#7a689c"); px(8, 14, "#302442"); px(10, 15, "#302442"); });
    part(() => { E(11.5, 9.5, 2.5, 2.8, "#a85e24"); px(10, 8, "#ffffff"); px(11, 8, "#ffd48a"); px(12, 10, "#e09a48"); px(11, 11, "#e09a48"); });
    // ぜんまい状の口吻を伸び縮みさせる
    const e = 0.5 - 0.5 * Math.cos(f * Math.PI / 24);
    part(() => {
      let x = 11.5, y = 14, a = 0.55;
      for (let i = 0; i < 15; i++) {
        const nx = x + Math.cos(a) * 0.75, ny = y + Math.sin(a) * 0.75;
        px(x, y, i % 5 < 3 ? "#e59a1c" : "#ffd45a");
        if (i < 9) px(x, y + 1, "#c87c14");
        x = nx; y = ny;
        a -= (1 - e) * (0.04 + i * 0.022);
      }
    });
    if (e > 0.85) { dot(20, 17, "#ff7fb0"); dot(19, 16, "#ffc2da"); }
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
return butterfly_proboscis_8bit;
},
function(){
const herb_decoction_pot_8bit = (() => {
  // 漢方の煎じ土瓶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 竹の持ち手
    L(5, 11, 5, 7, "#d9ae4e"); L(5, 7, 8, 4, "#d9ae4e"); L(8, 4, 13, 4, "#f2d27a"); L(13, 4, 16, 7, "#d9ae4e"); L(16, 7, 16, 11, "#b9862e");
    px(7, 5, "#8a5a1e"); px(10, 4, "#c0392b"); px(11, 4, "#c0392b"); px(14, 5, "#8a5a1e");
    part(() => { L(16, 15, 20, 11, "#a85c34"); L(16, 16, 20, 12, "#85421f"); L(16, 14, 19, 11, "#cf7e48"); });
    part(() => {
      E(10.5, 15.5, 7, 5.3, "#a85c34");
      E(9.5, 14.5, 5.5, 3.8, "#c2713f");
      L(6, 13, 5, 15, "#eea66a");
      L(6, 20, 15, 20, "#7a3a1c");
    });
    const lift = f % 12 < 3 ? 1 : 0;
    part(() => { E(10.5, 10.8 - lift, 4.6, 1.3, "#d28650"); R(9, 8 - lift, 3, 2, "#8a4422"); px(9, 8 - lift, "#e8a066"); });
    part(() => { R(8, 14, 5, 5, "#f4e6bc"); L(10, 15, 10, 18, "#3e8a34"); px(9, 15, "#5cae40"); px(11, 16, "#5cae40"); px(9, 17, "#5cae40"); px(11, 17, "#c0392b"); });
    for (const [x0, y0, n, s] of [[20, 9, 8, 0], [3, 9, 7, 3], [11, 2, 2, 5]]) {
      for (let k = 0; k < n; k++) {
        if ((k - Math.floor(f / 3) + s + 48) % 4 === 0) continue;
        const x = x0 + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + s));
        dot(x, y0 - k, k > n - 3 ? "#b4aec8" : "#8d86a8");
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
return herb_decoction_pot_8bit;
},
function(){
const ui_game_warp_waystone_8bit = (() => {
  // ワープ石標アイコン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const p = 0.5 - 0.5 * Math.cos(f * Math.PI / 12);
    A(5, 2, [
      "....hhhhh....",
      "..hhsssssss..",
      ".hsssssssssd.",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
      "hssssssssssdd",
    ], { h: "#b6bccb", s: "#7d8398", d: "#525673" });
    part(() => { R(4, 19, 15, 2, "#696e86"); R(4, 19, 15, 1, "#a2a8ba"); });
    E(11, 11, 4.6, 6, p > 0.6 ? "#2b5a92" : "#343a5c");
    part(() => {
      A(8, 6, [
        "...w...",
        "..wcb..",
        ".wccbb.",
        "wcccbbb",
        "wccwbbb",
        "wcccbbb",
        ".ccbbb.",
        ".ccbbb.",
        "..cbb..",
        "...b...",
      ], p > 0.5 ? { w: "#ffffff", c: "#7df0ff", b: "#22a8f0" } : { w: "#c8f6ff", c: "#2fc4f4", b: "#1668c8" });
    });
    A(5, 3, ["..mm", ".mMm", "mMm.", "mm..", "m..."], { m: "#4d9a34", M: "#8ed24a" });
    A(14, 18, ["..mm.", "mmMMm", ".mmmm"], { m: "#4d9a34", M: "#8ed24a" });
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      const x = [4, 19, 4, 19][k] + Math.round(Math.sin(t / 5 + k));
      const y = 17 - Math.floor(t / 3);
      dot(x, y, t % 8 < 4 ? "#2fc4f4" : "#1668c8");
      if (t > 16 && t < 28) dot(x, y - 1, "#8ef0ff");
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
return ui_game_warp_waystone_8bit;
},
function(){
const velomobile_streamline_trike_8bit = (() => {
  // 流線型の人力三輪車　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 後ろに隠れた三輪目
    part(() => E(10, 17.5, 2.2, 2.2, "#4a4660"));
    // 頭とヘルメット
    part(() => {
      A(9, 4, [
        ".hBBb.",
        "hBBBBb",
        "BBBggg",
        ".bpppw",
        "..pKp.",
        "..ppp.",
      ], { h: "#9fe0ff", B: "#2a8ae0", b: "#1a55a8", g: "#22314f", p: "#ffc69a", w: "#ffffff", K: "#c8825c" });
    });
    const bob = f % 12 < 6 ? 0 : 0;
    part(() => {
      A(3, 9 + bob, [
        ".....yyyyyyy.......",
        "...yyYYYYYYyyyy....",
        "..yYYYyyyyyyyyyyy..",
        ".yYyyyyyyyyyyyyyyy.",
        "yyyyyyyyyyyyyyyyywy",
        "oooooooooooooooooo.",
        ".roooooooooooooo...",
        "...rrrrrrrrrrr.....",
      ], { y: "#ffd01c", Y: "#fff59a", o: "#f29a06", r: "#b86404", w: "#ffffff" });
      R(8, 9, 7, 1, "#6a3a10");
    });
    for (const [cx, k] of [[6, 0], [16, 1]]) {
      part(() => {
        E(cx, 17.5, 3, 3, "#3b3550");
        E(cx, 17.5, 1.7, 1.7, "#c8d0e0");
        const a = f * Math.PI / 6 + k;
        const dx = Math.round(Math.cos(a) * 1.4), dy = Math.round(Math.sin(a) * 1.4);
        px(cx + dx, 18 + dy, "#3b3550"); px(cx - dx, 17 - dy, "#3b3550");
        px(cx, 17, "#ffffff");
      });
    }
    // きらめきと風の線
    const gx = 6 + Math.floor(f * 2 / 3) % 24;
    if (gx >= 7 && gx <= 17) { px(gx, 12, "#ffffff"); px(gx - 1, 13, "#fff59a"); }
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 6) % 12;
      for (let i = 0; i < 3; i++) {
        const x = 6 - Math.floor(t / 2) + i;
        if (x >= 2) dot(x, 5 + k * 3, i ? "#4aa8e8" : "#9fd8ff");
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
return velomobile_streamline_trike_8bit;
},
function(){
const sundial_plaza_pedestal_8bit = (() => {
  // 広場の日時計　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      R(8, 13, 7, 6, "#dcdbe4"); R(8, 13, 2, 6, "#ffffff"); R(13, 13, 2, 6, "#a6a4bc");
      px(11, 15, "#86849e"); px(10, 16, "#86849e"); px(12, 16, "#86849e"); px(11, 17, "#86849e");
    });
    part(() => { R(4, 19, 15, 2, "#b4b2c6"); R(4, 19, 15, 1, "#e8e7f0"); px(5, 20, "#6ca83c"); px(6, 20, "#6ca83c"); });
    part(() => {
      E(11.5, 12.5, 8.6, 3.4, "#a99c7c");
      E(11.5, 11.5, 8.6, 3, "#f4ead0");
    });
    for (const [x, y] of [[4, 11], [6, 13], [11, 14], [16, 13], [19, 11], [6, 10], [17, 10]]) px(x, y, "#8a7650");
    // 影が文字盤を回る
    const a = f * Math.PI / 24;
    const ex = 11.5 + Math.cos(a) * 7, ey = 11.5 + Math.sin(a) * 2.2;
    L(11, 11, ex, ey, "#4a3c58"); L(12, 11, ex, ey, "#4a3c58"); L(11, 12, ex, ey + 1, "#8e8290");
    part(() => {
      for (let y = 2; y <= 11; y++) {
        const x0 = 11 - Math.floor((y - 2) * 0.55);
        R(x0, y, 14 - x0, 1, "#2f8c7c");
        px(x0, y, "#8ee6c8"); px(13, y, "#1b5a58");
      }
      px(12, 8, "#175048"); px(11, 9, "#175048"); px(12, 9, "#175048"); px(11, 6, "#5cc4a4");
    });
    if (f % 24 < 8) { dot(14, 2, "#ffcc30"); if (f % 24 > 2 && f % 24 < 6) { dot(13, 2, "#ffe890"); dot(15, 2, "#ffe890"); dot(14, 1, "#ffe890"); dot(14, 3, "#ffe890"); } }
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
return sundial_plaza_pedestal_8bit;
},
function(){
const tide_gate_stone_sluice_8bit = (() => {
  // 石の堰　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 堰の上流の水
    R(8, 5, 8, 4, "#1c7ccc");
    L(8 + (f % 12 < 6 ? 0 : 1), 6, 10, 6, "#8edcff"); L(13 - (f % 18 < 9 ? 0 : 1), 7, 15, 7, "#8edcff");
    part(() => {
      R(8, 9, 8, 10, "#9a5e2e");
      for (let y = 11; y < 19; y += 3) R(8, y, 8, 1, "#5e3418");
      R(8, 9, 8, 1, "#d09050");
    });
    for (const x0 of [3, 16]) {
      part(() => {
        R(x0, 4, 4, 16, "#8a8798");
        for (let y = 4; y < 20; y += 4) {
          R(x0, y, 4, 1, "#c4c2d0");
          R(x0, y + 3, 4, 1, "#57536a");
          px(x0 + ((y >> 2) % 2 ? 1 : 2), y + 1, "#57536a"); px(x0 + ((y >> 2) % 2 ? 1 : 2), y + 2, "#57536a");
        }
        R(x0, 3, 4, 2, "#5ea83a"); px(x0 + 1, 3, "#a4dc58"); px(x0 + (x0 < 10 ? 0 : 3), 5, "#5ea83a");
      });
    }
    // 溢れ落ちる白い滝
    for (let x = 10; x <= 13; x++) {
      for (let y = 8; y <= 18; y++) {
        const t = (y * 2 - f * 2 / 3 * 1 + [0, 7, 3, 10][x - 10] + 144) % 12;
        px(x, y, y === 8 ? "#d8f6ff" : t < 4 ? "#ffffff" : t < 8 ? "#a8e4ff" : "#48b0ee");
      }
    }
    part(() => {
      R(3, 19, 17, 2, "#1f8ad8");
      for (let x = 3; x < 20; x++) if ((x + Math.floor(f / 3)) % 4 === 0) px(x, 20, "#7ed4ff");
      for (let x = 9; x <= 14; x++) if ((x + Math.floor(f / 2)) % 3) px(x, 19, "#ffffff");
    });
    const k = Math.floor(f / 3) % 4;
    dot(8 - (k > 1 ? 1 : 0), 17 - (k % 3), "#e8fbff"); dot(15 + (k < 2 ? 1 : 0), 16 + (k % 3), "#e8fbff");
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
return tide_gate_stone_sluice_8bit;
},
function(){
const bg_kelp_forest_sunbeams_8bit = (() => {
  // 昆布の森と光条　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if ((x === 3 || x === 20) && (y === 3 || y === 20)) continue;
        let c = y < 7 ? "#2aa6a6" : y < 12 ? "#167e8e" : y < 16 ? "#105c76" : "#0c425e";
        const beam = (x + Math.floor(y / 2) + 24 - Math.round(Math.sin(f * Math.PI / 24) * 1.5)) % 9;
        if (beam < 2 && y < 15) c = y < 7 ? "#7cdcc8" : y < 12 ? "#2a9a9c" : "#166a80";
        px(x, y, c);
      }
    }
    for (let x = 4; x < 20; x++) if ((x + Math.floor(f / 4)) % 4 < 2) px(x, 3, "#d4fff0");
    E(7, 20, 3.5, 1.6, "#4a5468"); E(16, 20, 3.5, 1.8, "#5c667a"); px(6, 19, "#8b96aa"); px(15, 19, "#8b96aa");
    for (const [bx, top, ph] of [[7, 5, 0], [16, 7, 3]]) {
      for (let y = 19; y >= top; y--) {
        const sway = Math.round(Math.sin(f * Math.PI / 24 + ph + y * 0.3) * (19 - y) / 10);
        const x = bx + sway;
        px(x, y, "#f0b830");
        const m = (19 - y) % 6;
        if (m === 1 || m === 2) { px(x + 1, y, "#c88c18"); px(x + 2, y - 1, "#ffdc58"); }
        if (m === 4 || m === 5) { px(x - 1, y, "#c88c18"); px(x - 2, y - 1, "#ffdc58"); }
      }
    }
    // 昆布の間を泳ぐ小魚
    part(() => {
      const x = 10 + Math.round(Math.sin(f * Math.PI / 24));
      A(x, 11, ["o.oo.", "oooKo", "o.oo."], { o: "#ff8a24", K: "#251728" });
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      const x = [11, 13, 4][k] + (Math.floor(t / 6) % 2), y = 18 - Math.floor(t / 3.3);
      if (y >= 4) { dot(x, y, "#d8ffff"); if (k === 1) dot(x, y + 1, "#6cd4e0"); }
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
return bg_kelp_forest_sunbeams_8bit;
},
function(){
const floating_boathouse_veranda_8bit = (() => {
  // 水上の船庫ハウス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => { R(15, 3, 2, 5, "#a85c44"); R(15, 3, 2, 1, "#e8a080"); });
    part(() => {
      R(4, 9, 15, 10, "#8cd0ea");
      for (let y = 11; y < 19; y += 2) R(4, y, 15, 1, "#58a4c8");
      R(4, 9, 1, 10, "#c8f0fc"); R(18, 9, 1, 10, "#3e7a9e");
    });
    part(() => {
      for (let y = 2; y <= 9; y++) {
        const h = Math.min(8, y - 1);
        R(11 - h, y, h * 2 + 1, 1, y === 9 ? "#8a1626" : "#d8302c");
        px(11 - h, y, "#ff7a68");
      }
    });
    part(() => { R(10, 5, 3, 3, "#ffe070"); px(11, 6, "#c87a1c"); });
    // アーチ水門
    part(() => { R(7, 13, 9, 6, "#1c2a48"); R(8, 12, 7, 1, "#1c2a48"); R(10, 11, 3, 1, "#1c2a48"); });
    // 舳先を覗かせて上下する小舟
    const bob = Math.round(Math.sin(f * Math.PI / 12));
    part(() => {
      A(8, 14 + bob, [
        "...w...",
        "..wBb..",
        "wwwBbww",
        "bBBBbbb",
        ".bBbbb.",
      ], { w: "#ffd898", b: "#8a4a1e", B: "#d8903c" });
    });
    part(() => {
      R(3, 19, 17, 2, "#1e84d0");
      for (let x = 3; x < 20; x++) {
        const t = (x + Math.floor(f / 4)) % 6;
        if (t < 2) px(x, 19, "#8cdcff");
        if (t === 4) px(x, 20, "#4cb4f0");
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
return floating_boathouse_veranda_8bit;
},
function(){
const bamboo_leaf_boomerang_8bit = (() => {
  // 竹の風切りブーメラン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sx = f % 6 < 3 ? 0 : 1;
    const wig = Math.round(Math.sin(f * Math.PI / 9));
    part(() => {
      for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - 18, y - 18.5);
        if (x <= 18 && y <= 19 && d >= 11.2 && d <= 15) {
          px(x + sx, y, d > 13.8 ? "#2e7a28" : d < 12.3 ? "#d8f470" : "#62bc30");
        }
      }
    });
    // 竹の節
    for (const a of [3.4, 3.93, 4.46]) {
      for (let r = 11.4; r <= 15; r += 0.8) px(18 + Math.cos(a) * r + sx, 18.5 + Math.sin(a) * r, "#1c5422");
    }
    // 結び紐と二枚の若葉
    L(9 + sx, 11, 12 + sx, 13 + wig, "#e03c34");
    part(() => {
      A(13 + sx, 11 + wig, [
        "gg...",
        "gGGg.",
        ".gGGg",
        "...gg",
      ], { g: "#2f8c48", G: "#8ce06c" });
    });
    part(() => {
      A(11 + sx, 14 - wig, [
        "gg.",
        "gGg",
        "gGg",
        ".gg",
        "..g",
      ], { g: "#2f8c48", G: "#8ce06c" });
    });
    part(() => { R(8 + sx, 9, 2, 3, "#e03c34"); px(8 + sx, 9, "#ff9a7a"); });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 12) % 36;
      if (t > 18) continue;
      const x = 14 + Math.floor(t / 4) + k, y = 3 + k * 6 + Math.floor(t / 6);
      for (let i = 0; i < 3; i++) dot(Math.min(20, x + i), y + i, i === 1 ? "#1fb46c" : "#58cc8c");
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
return bamboo_leaf_boomerang_8bit;
},
function(){
const volcanic_peles_hair_8bit = (() => {
  // 火山ガラス糸　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ends = [[14, 3, "#ffe870"], [19, 5, "#e8a414"], [20, 10, "#ffd030"], [20, 15, "#d88c0c"]];
    ends.forEach(([ex, ey, c], k) => {
      part(() => {
        for (let i = 0; i <= 18; i++) {
          const t = i / 18;
          const wave = Math.sin(f * Math.PI / 12 - t * 4 + k * 1.3) * t * 1.3;
          const bow = Math.sin(t * Math.PI) * (k - 3) * 0.9;
          const x = 8 + (ex - 8) * t + wave * 0.4;
          const y = 15 + (ey - 15) * t + bow + wave;
          px(x, y, c);
        }
      });
    });
    part(() => {
      A(3, 12, [
        "....hh.....",
        "...hhmm....",
        "..hmmmmm...",
        ".hhmmommm..",
        ".hmmodmmmm.",
        "hmmmddommmd",
        "hmmddddommd",
        "mmdddddddmd",
        ".dddddddd..",
      ], { h: "#8c7090", m: "#57425c", d: "#38283e", o: f % 24 < 12 ? "#ff7a18" : "#e04810" });
    });
    part(() => { E(17, 19.5, 2, 1.4, "#57425c"); px(16, 19, "#8c7090"); });
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      if (t >= 12) continue;
      const [ex, ey] = ends[(k * 3) % 4];
      const s = 0.45 + t / 24;
      const x = 8 + (ex - 8) * s, y = 15 + (ey - 15) * s - 1;
      dot(x, y, "#fffbe0");
      if (t > 3 && t < 9) { dot(x - 1, y, "#ffc81c"); dot(x + 1, y, "#ffc81c"); dot(x, y - 1, "#ffc81c"); dot(x, y + 1, "#ffc81c"); }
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
return volcanic_peles_hair_8bit;
}
]);
