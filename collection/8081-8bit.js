window.pixelBatch("8081-8bit",[
function(){
const mantis_raptorial_claw_8bit = (() => {
  // カマキリの鎌脚　12fps・36コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const e = f < 12 ? 0 : f < 16 ? (f - 11) / 4 : f < 23 ? 1 : f < 33 ? 1 - (f - 22) / 11 : 0;
  const L = "#baf45a", G = "#5cc634", D = "#23803a";
  function limb(x0, y0, x1, y1, r, edge) {
    const n = 20;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        const w = r * (0.7 + 0.4 * Math.sin(i / n * Math.PI));
        if (pass === 0 && edge && i > 4) oval(x, y, w + 1, w + 1, K);
        if (pass === 1) oval(x, y, w, w, D);
        if (pass === 2) oval(x - 0.4, y - 0.4, w - 0.6, w - 0.6, G);
      }
    }
    line(x0 - 0.5, y0 - 0.6, x1 - 0.5, y1 - 0.6, L);
  }
  limb(4, 20, 8, 18, 1, false);
  limb(8, 18, 15, 14, 1.6, false);
  const a = (-150 + 72 * e) * Math.PI / 180;
  const c = Math.cos(a), s = Math.sin(a);
  const tx = 15 + c * 8, ty = 13 + s * 8;
  limb(15, 13, tx, ty, 1.4, true);
  [2.5, 4.5, 6.5].forEach(d => { const x = 15 + c * d + s * 2.2, y = 13 + s * d - c * 2.2; px(x, y, "#ffffff"); });
  [[9, 15], [11, 14], [13, 13]].forEach(([x, y]) => px(x, y, "#ffffff"));
  line(tx, ty, tx - s * 2 + c * 0.4, ty + c * 2 + s * 0.4, "#8a3c1c");
  oval(15, 13.5, 2.3, 2.3, K); oval(15, 13.5, 1.4, 1.4, "#e8d040"); px(15, 13, "#fff29a");
  if (f >= 15 && f < 21) { dot(21, 10, "#38a8f0"); dot(20, 12, "#38a8f0"); dot(21, 12, "#38a8f0"); dot(19, 17, "#38a8f0"); }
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
return mantis_raptorial_claw_8bit;
},
function(){
const fx_origami_star_confetti_8bit = (() => {
  // 折り紙星の紙吹雪　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const base = ["..H..", "..C..", "HCCCc", ".CCc.", ".c.c."];
  function star(cx, cy, turn, pal) {
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const [u, v] = [[i, j], [j, 4 - i], [4 - i, 4 - j], [4 - j, i]][turn];
        px(cx - 2 + i, cy - 2 + j, pal[base[v][u]]);
      }
    }
  }
  const cols = [
    { H: "#ffa0a0", C: "#f0364a", c: "#ac1838" },
    { H: "#a8ecff", C: "#2c9cf0", c: "#1a5cb0" },
    { H: "#ffd4ea", C: "#ff72b6", c: "#c03a86" },
    { H: "#c8ffb0", C: "#48c83c", c: "#1c8444" },
    { H: "#dcc4ff", C: "#9a62e8", c: "#6436ae" }
  ];
  cols.forEach((pal, i) => {
    const a = i * Math.PI * 2 / 5 - Math.PI / 2 + Math.sin(f * Math.PI / 24) * 0.25;
    const r = 6.3 + Math.sin(f * Math.PI / 12 + i * 1.3) * 0.9;
    star(Math.round(12 + Math.cos(a) * r), Math.round(12 + Math.sin(a) * r), (Math.floor(f / 6) + i) % 4, pal);
  });
  const big = [
    "...H...",
    "...Y...",
    "..HYY..",
    "HHYWYYy",
    ".YYYYy.",
    "..YYy..",
    ".YY.yy.",
    ".y...y."
  ];
  art(9, 9 - (f % 24 < 12 ? 0 : 1), big, { H: "#fff59a", Y: "#ffcc1c", y: "#d88a06", W: "#ffffff" });
  for (let i = 0; i < 6; i++) {
    const t = (f + i * 8) % 24, a = i * Math.PI / 3 + 0.3;
    const r = 4 + t * 0.3;
    if (t > 8 && t < 22) dot(12 + Math.cos(a) * r, 12 + Math.sin(a) * r, ["#f0364a", "#ffb000", "#2c9cf0"][i % 3]);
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
return fx_origami_star_confetti_8bit;
},
function(){
const glass_ointment_slab_8bit = (() => {
  // 軟膏の練板とヘラ　12fps・36コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  for (let j = 0; j < 8; j++) {
    const i = j < 3 ? 2 : j < 6 ? 1 : 0;
    rect(3 + i, 11 + j, 18 - i * 2, 1, "#bdeef0");
  }
  rect(5, 11, 14, 1, "#eaffff");
  rect(3, 19, 18, 1, "#4fb4bf"); rect(3, 20, 18, 1, "#2c8292");
  px(4, 19, "#c8f8f8"); px(5, 19, "#c8f8f8");
  art(5, 13, [
    "....WW.......",
    "..WWWWWW..WW.",
    ".WWwwWWWWWWWW",
    "WWWWWWwwWWww.",
    ".sssWWWWsss.."
  ], { W: "#ffffff", w: "#e6ecf8", s: "#a8b4d4" });
  const m = (1 - Math.cos(f * Math.PI / 18)) / 2;
  const x = Math.round(6 + m * 6);
  for (let i = x - 4; i < x; i++) if (i > 5) px(i, 15, "#c4d0ee");
  line(x - 1, 15, x + 3, 11, K); line(x + 2, 16, x + 6, 12, K);
  line(x, 16, x + 4, 12, "#c2cade"); line(x + 1, 16, x + 5, 12, "#747c9c"); line(x, 15, x + 3, 12, "#ffffff");
  line(x + 4, 11, x + 7, 8, "#8a4a2c"); line(x + 5, 11, x + 8, 8, "#53282a"); line(x + 4, 10, x + 7, 7, "#b8704a");
  px(x + 4, 11, "#e6ecf8"); px(x + 5, 11, "#a8b4d4");
  const t = f % 18;
  if (t < 8) { dot(6 + t, 13, "#ffffff"); dot(5 + t, 14, "#ffffff"); }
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
return glass_ointment_slab_8bit;
},
function(){
const ceramic_katakuchi_bowl_8bit = (() => {
  // 片口の抹茶鉢　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const K1 = "#2e2a3e", K2 = "#4a4460", K3 = "#8a80a4";
  [[11, 9], [12, 9], [13, 8], [14, 7], [15, 6], [16, 4]].forEach(([y, w]) => {
    rect(14 - w + 4, y + 1, w + 3, 1, K1);
  });
  rect(9, 12, 11, 4, K1); rect(10, 16, 9, 2, K1); rect(11, 18, 7, 1, K1); rect(12, 19, 5, 2, "#8a5a44");
  rect(10, 13, 1, 3, K3); rect(11, 14, 1, 4, K2);
  px(12, 17, "#8a3a2c"); px(17, 15, "#8a3a2c"); px(18, 13, K2);
  oval(14, 11, 6.4, 2.9, K3);
  oval(14, 11, 5.3, 2, "#7cc832");
  rect(11, 12, 7, 1, "#54981e");
  art(19, 9, ["KKK", "3K.", "K.."], { K: K2, 3: K3 });
  for (let i = 0; i < 5; i++) {
    const t = (f + i * 10) % 24, x = [11, 13, 15, 17, 14][i], y = [11, 10, 11, 11, 12][i];
    if (t < 16) px(x, y, "#c4ee6a");
    if (t > 5 && t < 11) px(x, y, "#f4ffd0");
  }
  rect(4, 17, 3, 4, "#e2b362"); rect(6, 17, 1, 4, "#a87430"); rect(4, 16, 3, 1, "#3a2a2a");
  art(3, 10, [".y.y.", "y.y.y", "y.y.y", "yyyyy", ".yYy.", ".yYy."], { y: "#f4d488", Y: "#c89a48" });
  for (let k = 0; k < 6; k++) {
    if ((k + 48 - Math.floor(f / 3)) % 4 < 2) {
      dot(12 + Math.round(Math.sin(k + f * Math.PI / 12)), 7 - k, "#a8a2bc");
      if (k < 4) dot(16 + Math.round(Math.sin(k + f * Math.PI / 12 + 2)), 6 - k, "#a8a2bc");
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
return ceramic_katakuchi_bowl_8bit;
},
function(){
const japanese_tatara_iron_hut_8bit = (() => {
  // たたら製鉄小屋　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  rect(5, 15, 14, 6, "#6a4232");
  rect(5, 15, 14, 1, "#3c241e"); rect(5, 16, 2, 5, "#9a6a44"); rect(17, 16, 2, 5, "#9a6a44");
  const fl = Math.floor(f / 3) % 4;
  rect(9, 16, 6, 5, "#c8281e");
  rect(10, 17, 4, 4, "#ff6a1c");
  rect(11, 18 + (fl === 1 ? 1 : 0), 2, 3 - (fl === 1 ? 1 : 0), "#ffd23a");
  px(10 + fl, 16 + (fl & 1), "#ff8a24"); px(9, 16, "#6a4232"); px(14, 16, "#6a4232");
  for (let j = 0; j < 6; j++) {
    const x = 8 - j, w = 8 + j * 2;
    rect(x, 9 + j, w, 1, j === 5 ? "#8a5a1e" : "#d8a444");
    for (let i = x + (j % 3); i < x + w; i += 3) px(i, 9 + j, j === 5 ? "#c08a34" : "#a8701e");
    if (j < 5) px(x, 9 + j, "#ffd878");
  }
  rect(8, 9, 8, 1, "#f4cc70");
  rect(9, 7, 6, 2, "#7a4a2a"); px(10, 7, "#2a1820"); px(11, 7, "#2a1820"); px(13, 7, "#2a1820");
  rect(8, 6, 8, 1, "#c89038"); rect(9, 5, 6, 1, "#e8bc58"); rect(11, 4, 2, 1, "#8a5a1e");
  for (let i = 0; i < 3; i++) {
    const t = (f + i * 16) % 48;
    if (t < 36) {
      const x = 14 + Math.floor(t / 7), y = 5 - Math.floor(t / 12);
      dot(x, y, "#c8c4da");
      if (t > 8 && t < 28) { dot(x + 1, y, "#c8c4da"); dot(x, y - 1, "#e4e2f0"); }
    }
  }
  [[7, 0], [5, 9], [18, 15], [20, 4], [8, 19]].forEach(([x, p]) => {
    const t = (f + p) % 24;
    if (t < 14) dot(x + (t % 6 < 3 ? 0 : 1), 8 - Math.floor(t / 2.4), t < 7 ? "#ff5a1c" : "#d8261e");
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
return japanese_tatara_iron_hut_8bit;
},
function(){
const coral_pearl_buckler_8bit = (() => {
  // 紅珊瑚と真珠の丸盾　12fps・48コマ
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
  function glint(x, y, big, c) {
    dot(x, y, "#ffffff");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  oval(12, 12, 9.3, 9.3, "#8a90b8");
  oval(12, 12, 6.8, 6.8, "#1660b0");
  oval(11.5, 11.5, 5.4, 5.4, "#2486d0");
  const C = "#ff4a56", c = "#c01c40", H = "#ffa890";
  art(7, 7, [
    "....C......",
    ".C..C..C...",
    ".CC.Cc.C...",
    "..Cc.C.Cc.C",
    "C..C.CCc.Cc",
    "Cc.CcCc.Cc.",
    ".Cc.CCccc..",
    "..CcCCc....",
    "....CCc....",
    "....CCc....",
    "...cCCcc..."
  ], { C, c });
  [[11, 7], [8, 8], [14, 8], [17, 10], [7, 11]].forEach(([x, y]) => px(x, y, H));
  const step = Math.floor(f / 3) % 16;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 - Math.PI / 2;
    const x = Math.round(11.5 + Math.cos(a) * 8), y = Math.round(11.5 + Math.sin(a) * 8);
    rect(x, y, 2, 2, "#e8ecff"); px(x, y, "#ffffff"); px(x + 1, y + 1, "#b4badc");
    if (i === step) glint(x, y, f % 3 === 1, "#a8e8ff");
  }
  [[9, 0], [15, 16], [13, 32]].forEach(([x, p]) => {
    const t = (f + p) % 48;
    if (t < 36) dot(x + Math.round(Math.sin(t / 4)), 18 - Math.floor(t / 3), "#a8e8ff");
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
return coral_pearl_buckler_8bit;
},
function(){
const glass_gem_rainbow_corn_8bit = (() => {
  // 虹色ガラスのとうもろこし　12fps・48コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, big, c) {
    dot(x, y, "#ffffff");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const gems = [["#ff4458", "#ffb0b0"], ["#2a78f0", "#9cd0ff"], ["#9c48e0", "#dcaaff"], ["#ffc61a", "#fff29a"], ["#2cc05a", "#a8f4a0"]];
  const band = (f * 34 / 48) - 4;
  for (let y = 2; y < 21; y++) {
    for (let x = 4; x < 22; x++) {
      const u = ((x - 7) * 11 - (y - 18) * 14) / 17.8, v = ((x - 7) * 14 + (y - 18) * 11) / 17.8;
      const w = u > 11 ? 4.3 - (u - 11) * 0.45 : 4.3;
      if (u < 0 || u > 17 || Math.abs(v) > w) continue;
      const i = (x >> 1) * 2 + (y >> 1) * 3;
      const g2 = gems[i % 5];
      let c = !(x & 1) && !(y & 1) ? g2[1] : g2[0];
      const d = x - y + 16 - band;
      if (d >= 0 && d < 2) c = d < 1 ? "#ffffff" : g2[1];
      px(x, y, c);
    }
  }
  const C = "#f8e4ac", c = "#cfa660", D = "#8c6830";
  function husk(pts) {
    pts.forEach(([x0, x1, y], i) => {
      rect(x0, y, x1 - x0 + 1, 1, C);
      px(x1, y, c);
      if (x1 - x0 > 1) px(x0 + 1, y, i % 2 ? c : C);
    });
  }
  husk([[3, 3, 9], [3, 4, 10], [3, 5, 11], [3, 5, 12], [4, 6, 13], [4, 7, 14], [4, 8, 15], [5, 9, 16], [5, 10, 17]]);
  husk([[18, 20, 15], [15, 20, 16], [11, 19, 17], [7, 17, 18], [5, 14, 19], [4, 9, 20]]);
  line(5, 12, 7, 17, D); line(16, 17, 8, 19, D);
  px(3, 21, D); px(4, 21, c);
  if (f % 16 < 5) glint([16, 11, 14][Math.floor(f / 16)], [5, 11, 13][Math.floor(f / 16)], f % 16 > 0 && f % 16 < 4, "#fff6c0");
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
return glass_gem_rainbow_corn_8bit;
},
function(){
const mon_snowglobe_penguin_8bit = (() => {
  // スノードームのペンギン精　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  oval(12, 10.5, 8.6, 8.4, "#a8dcf8");
  oval(11.6, 10.2, 7.4, 7.2, "#d4f0ff");
  rect(6, 16, 12, 2, "#ffffff"); px(5, 15, "#ffffff"); px(6, 15, "#ffffff"); px(18, 15, "#ffffff");
  const hop = [0, 0, 1, 2, 2, 1, 0, 0][Math.floor(f / 3) % 8];
  const y = 6 - hop, wave = Math.floor(f / 6) % 2;
  art(8, y, [
    "..NNNN..",
    ".NNNNNN.",
    ".NWNNWN.",
    ".WKWWKW.",
    ".NWOOWN.",
    ".RRRRRr.",
    "NNWWWrNN",
    ".NWWWrN.",
    ".NNWWNN.",
    "..OO.OO."
  ], { N: "#2c3a78", W: "#ffffff", K: "#140c24", O: "#ffa81c", R: "#f0324a", r: "#a81438" });
  if (wave) { px(16, y + 4, "#2c3a78"); px(16, y + 5, "#2c3a78"); px(15, y + 5, "#2c3a78"); px(15, y + 6, "#d4f0ff"); }
  else { px(16, y + 6, "#2c3a78"); px(16, y + 7, "#2c3a78"); }
  px(6, 6, "#ffffff"); px(6, 7, "#ffffff"); px(7, 5, "#ffffff"); px(8, 4, "#ffffff");
  rect(5, 18, 14, 1, "#e8a050"); rect(5, 19, 14, 1, "#b86a30"); rect(4, 20, 16, 1, "#7a3e26");
  rect(10, 19, 4, 1, "#ffd24a");
  for (let i = 0; i < 9; i++) {
    const t = (f + i * 11) % 48;
    const x = 12 + Math.sin(t * Math.PI / 24 + i * 2.1) * (3 + i % 4);
    const sy = 4 + ((t + i * 5) % 48) / 4;
    if (((x - 12) / 7.5) ** 2 + ((sy - 10.5) / 7.3) ** 2 < 1) dot(x, sy, i % 3 ? "#ffffff" : "#6cc0f0");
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
return mon_snowglobe_penguin_8bit;
},
function(){
const ui_party_formation_grid_8bit = (() => {
  // 前衛後衛の隊列UI　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  rect(3, 3, 19, 19, "#e8b42c");
  rect(3, 3, 19, 1, "#ffe478"); rect(3, 21, 19, 1, "#a87410");
  rect(4, 4, 17, 17, "#10163c");
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    rect(4 + i * 6, 4 + j * 6, 5, 5, j === 0 ? "#4a2048" : j === 1 ? "#222c62" : "#1c3872");
  }
  const active = Math.floor(f / 12) % 4;
  const cells = [[4, 4], [16, 4], [4, 16], [16, 16]];
  cells.forEach(([x, y], i) => {
    const red = i < 2;
    art(x, y, [".LLL.", "LBBBB", "LBBBD", "BBBBD", ".DDD."], red
      ? { L: "#ff9a8a", B: "#e82c40", D: "#98102c" }
      : { L: "#a0e4ff", B: "#2484ec", D: "#1244a0" });
    if (red) { rect(x + 1, y + 1, 3, 2, "#ffffff"); px(x + 2, y + 3, "#ffffff"); px(x + 2, y + 2, "#e82c40"); }
    else { line(x + 1, y + 3, x + 3, y + 1, "#fff0b0"); px(x + 3, y + 1, "#ffffff"); px(x + 2, y + 1, "#ffd23a"); }
    if (i === active && f % 12 < 9) {
      const c = f % 12 < 3 ? "#ffffff" : "#ffe83a";
      for (let k = 0; k < 5; k += 4) {
        px(x + k, y, c); px(x + k, y + 4, c);
      }
      px(x + 2, y - 1, c); px(x + 2, y + 5, c); px(x - 1, y + 2, c); px(x + 5, y + 2, c);
    }
  });
  const s = Math.floor(f / 6) % 2;
  [4, 10, 16].forEach(x => {
    px(x + 2, 11 - s, "#8cf0ff"); px(x + 1, 12 - s, "#8cf0ff"); px(x + 3, 12 - s, "#8cf0ff");
    px(x + 2, 13 - s, "#4c80d0"); px(x + 1, 14 - s, "#4c80d0"); px(x + 3, 14 - s, "#4c80d0");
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
return ui_party_formation_grid_8bit;
},
function(){
const rail_sail_draisine_8bit = (() => {
  // 帆かけ線路トロッコ　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、粒子は縁取りなしで重ねる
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
  const puff = 0.5 + 0.5 * Math.sin(f * Math.PI / 12);
  rect(10, 3, 1, 12, "#8a5226"); rect(9, 3, 1, 12, "#d08a40");
  for (let y = 5; y <= 13; y++) {
    const t = (y - 5) / 8;
    const w = Math.round(1 + t * 6 + Math.sin(t * Math.PI) * (0.6 + puff * 2));
    rect(11, y, w, 1, "#ffffff");
    px(10 + w, y, "#b8bede");
    if (w > 3) px(9 + w, y, "#dce0f4");
  }
  rect(11, 9, 6, 1, "#dce0f4");
  const w1 = (f % 12 < 6 ? 0 : 1);
  rect(11, 3, 3, 2, "#f0324a"); rect(14, 3 + w1, 2, 1, "#f0324a"); px(16, 3 + w1, "#a81438"); px(12, 4, "#a81438");
  rect(3, 15, 18, 1, "#f4b860"); rect(3, 16, 18, 1, "#c07c30"); rect(4, 17, 16, 1, "#8a5226");
  rect(4, 12, 4, 3, "#c07c30"); rect(4, 12, 4, 1, "#f4b860"); px(5, 13, "#8a5226"); px(6, 14, "#8a5226");
  const r = Math.floor(f / 2) % 4;
  [6, 16].forEach(x => {
    art(x - 1, 17, [".MM.", "MmmM", "MmmM", ".MM."], { M: "#6c7490", m: "#c4ccdf" });
    const p = [[0, 0], [1, 0], [1, 1], [0, 1]][r];
    px(x + p[0], 18 + p[1], "#251728"); px(x + 1 - p[0], 19 - p[1], "#ffffff");
  });
  rect(3, 21, 18, 1, "#8890ac");
  for (let x = 3; x < 18; x += 4) px(x + 3 - (f % 4), 21, "#e4e8f4");
  const t = f % 24;
  if (t < 14) { dot(2 + t / 3, 7, "#7fc8f4"); dot(3 + t / 3, 7, "#7fc8f4"); }
  if (t > 8) { dot(2 + (t - 8) / 3, 10, "#7fc8f4"); dot(3 + (t - 8) / 3, 10, "#7fc8f4"); }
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
return rail_sail_draisine_8bit;
}
]);
