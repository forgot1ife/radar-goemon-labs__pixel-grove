window.pixelBatch("9901-8bit",[
function(){
const cloth_yellow_hoodie_8bit = (() => {
  // 黄色いパーカー　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", Y: "#ffd21f", L: "#fff08a", O: "#eb9a00", D: "#a95f00", d: "#7c3f06", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  function art(x, y, rows, dx = 0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i + dx, y + j, row[i]);
    });
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  art(2, 3, [
    "......YYYYYY......",
    "....YYLLLYYYYO....",
    "....YLDDDDDDYO....",
    "...YLDDddddDDYO...",
    "...YLDddddddDYO...",
    "...YYDddddddDOO...",
    "..YLYYDddddDYYYO..",
    ".YLYYYYODDOYYYYYO.",
    "YLLYYYYYYYYYYYYYYO",
    "YLYO.LYYYYYYY.OYYO",
    "YLY..LYYYYYYY..YYO",
    "YLY..LOOOOOOY..YYO",
    "YYY..OYYYYYYO..YOO",
    "OOO..OYYYYYYO..OOO",
    "DOD..YYYYYYYY..DOD",
    ".....OOOOOOOO.....",
    ".....DODODODO....."
  ]);
  gleam(f * 2 - 6, "Y", "L");
  const a = Math.sin(f * Math.PI / 12), b = Math.sin(f * Math.PI / 12 - 1.4);
  [[9, a], [12, b]].forEach(([x, s]) => {
    px(x, 10, "W"); px(x, 11, "W");
    px(x + Math.round(s * 0.5), 12, "W");
    px(x + Math.round(s), 13, "W");
    px(x + Math.round(s), 14, "W");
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
return cloth_yellow_hoodie_8bit;
},
function(){
const cloth_green_jacket_8bit = (() => {
  // 緑のマウンテンパーカー　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", G: "#279c58", g: "#17704a", L: "#62d48a", D: "#0c4634", W: "#ffffff", w: "#b9cfdc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  function art(x, y, rows, dx = 0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i + dx, y + j, row[i]);
    });
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const s = Math.sin(f * Math.PI / 24);
  const top = Math.round(Math.sin(f * Math.PI / 24 + 1.6) * 0.8);
  const hem = Math.round(s);
  art(2, 3, [
    "......LLLGGg......",
    ".....LGGGGGGg.....",
    ".....LGDDDDGg....."
  ], top);
  art(2, 6, [
    "....gLDDDDDDGg....",
    "...LGGgDDDDgGGg...",
    "..LGGGLgWWggGGGg..",
    ".LGGgGGGWDGGGgGGg.",
    ".LGGgGGGWDGGGgGGg.",
    "LGGgGGWGWDGWGGgGGg",
    "LGGgGWGGWDGGWGgGGg",
    "LGGgGGGGWDGGGGgGGg",
    "GGGgLLLgWDgLLLgGGg",
    "DDDgGGGGWDGGGGgDDD"
  ]);
  art(2, 16, ["gg..............gg"]);
  art(5, 16, [
    "gGGGGWDGGGGg",
    "gGGGGWDGGGGg",
    "gggggDDggggg"
  ], hem);
  gleam(f * 2 - 4, "G", "L");
  const y = 9 + Math.round((1 - Math.cos(f * Math.PI / 24)) * 1.5);
  px(10, y, "W"); px(11, y, "w"); px(10, y + 1, "w");
  twinkle(12, 8, f - 30);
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
return cloth_green_jacket_8bit;
},
function(){
const cloth_denim_overalls_8bit = (() => {
  // 青いオーバーオール　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", B: "#3f82dc", b: "#2559a8", L: "#86bcf7", D: "#193a78", Y: "#ffd23c", y: "#c98a12", C: "#b4dbff", c: "#7fb0e6" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  function art(x, y, rows, dx = 0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i + dx, y + j, row[i]);
    });
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const s = Math.round(Math.sin(f * Math.PI / 24));
  art(4, 2, [
    ".LB........Bb.",
    ".LBb......LBb.",
    "..LB......Bb..",
    "..YYLLLLLLYY..",
    "..YyBBBBBByY..",
    "..LBBDDDDBBb..",
    "..LBBDLLDBBb..",
    "..LBBDBBDBBb..",
    ".LLBBBDDBBBbb.",
    ".DDDDDDDDDDDD.",
    ".LBYBBbBBBYBb.",
    ".LBBYBbBBYBBb.",
    ".LBBBBbbBBBBb."
  ]);
  art(4, 15, [
    ".LBBBb..LBBBb.",
    ".LBBBb..LBBBb."
  ]);
  art(4, 17, [
    ".LBBBb..LBBBb.",
    ".CCCCc..CCCCc.",
    ".cccCc..cccCc."
  ], s);
  gleam(f * 2 - 6, "B", "L");
  twinkle(6, 5, f - 4);
  twinkle(15, 5, f - 26);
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
return cloth_denim_overalls_8bit;
},
function(){
const cloth_white_blouse_8bit = (() => {
  // 白いフリルブラウス　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", w: "#e2e8f8", s: "#aab6da", P: "#ff6f9c", p: "#c6366a", H: "#ffc0d4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  function art(x, y, rows, dx = 0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i + dx, y + j, row[i]);
    });
  }

  // 手前の部品：先に自分の輪郭を置いて奥の部品と区切る
  function stamp(x, y, rows) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([x + i, y + j, row[i]]);
    });
    for (const [cx, cy] of cells) {
      px(cx - 1, cy, "K"); px(cx + 1, cy, "K"); px(cx, cy - 1, "K"); px(cx, cy + 1, "K");
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const puff = Math.max(0, Math.round(Math.sin(f * Math.PI / 12)));
  art(2, 3, [
    ".....WWs..sWW.....",
    "....WsWWssWWsW....",
    "...WWsWWWWWWsWW...",
    "..WWWWsWWWWsWWWw..",
    ".WWWWWWsWWsWWWWWw.",
    "WWWWsWWWssWWWsWWWw",
    "WWWs.WWWWWWWW.sWWw",
    "WWs..WWWsWWWw..sWw",
    "WWs..WWWwWWWw..sWw",
    "WWs..WWWsWWWw..sWw",
    "WWs..WWWwWWWw..sWw",
    "sss..WWWsWWWw..sss"
  ]);
  art(2, 15, ["WsWs", "W.W."], puff);
  art(16, 15, ["sWsW", ".W.W"], -puff);
  art(7, 15, [
    "WWWsWWWw",
    "wwwwwwww",
    "ssssssss"
  ]);
  const s = Math.sin(f * Math.PI / 24), t = Math.round(s);
  stamp(7, 7, [
    "PP....PP",
    "PHPppPPP",
    "PPPpPpPP",
    "pp....pp"
  ]);
  px(9, 11, "P"); px(12, 11, "P");
  px(9 + Math.round(s * 0.5), 12, "P"); px(12 + Math.round(s * 0.5), 12, "P");
  px(9 + t, 13, "p"); px(12 + t, 13, "p");
  gleam(f * 2 - 6, "P", "H");
  twinkle(17, 4, f - 28);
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
return cloth_white_blouse_8bit;
},
function(){
const cloth_black_pants_8bit = (() => {
  // 黒いスラックス　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", A: "#514f70", a: "#37354f", H: "#8a87ad", T: "#b96d2e", t: "#83461c", Y: "#ffd54a", y: "#c88f18", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  function art(x, y, rows, dx = 0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i + dx, y + j, row[i]);
    });
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const s = Math.sin(f * Math.PI / 24);
  art(4, 2, [
    ".TTTTTTTTTTTT.",
    ".tttttttttttt.",
    ".aaaaaaaaaaaa.",
    ".HAAAAaaAAAAa.",
    ".HAAaAaaAaAAa.",
    ".HAaAAaaAAaAa."
  ]);
  for (let y = 8; y <= 19; y++) {
    const dx = Math.round(s * Math.max(0, y - 12) / 7);
    art(4, y, [y === 19 ? ".aaaaa..aaaaa." : y === 18 ? ".HAHAa..AAHAa." : ".AAHAa..AAHAa."], dx);
  }
  art(9, 2, [
    "YYYY",
    "Ytty",
    "yyyy"
  ]);
  px(10, 3, "W");
  const q = f % 48;
  if (q < 16) { const x = 8 + Math.floor(q / 2); for (let y = 2; y <= 4; y++) if (x >= 9 && x <= 12) px(x, y, "W"); }
  twinkle(13, 2, f - 14);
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
return cloth_black_pants_8bit;
},
function(){
const cloth_red_dress_8bit = (() => {
  // 赤いワンピース　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", R: "#ee2f3f", r: "#b4142f", L: "#ff8272", D: "#86102a", W: "#ffffff", w: "#c9cde4", Y: "#ffcc30" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  function art(x, y, rows, dx = 0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i + dx, y + j, row[i]);
    });
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const s = Math.sin(f * Math.PI / 24);
  art(2, 2, [
    ".....LR....Rr.....",
    ".....LRr..LRr.....",
    ".....LRRrrRRr.....",
    ".....LRRRRRRr.....",
    ".....LRRRRRRr.....",
    "......LRRRRr......",
    "......WWYYWw......",
    "......wwyyww......"
  ]);
  const skirt = [
    "......LRRRRr......",
    ".....LRRrRRRr.....",
    "....LRRrRRrRRr....",
    "...LRRRrRRrRRRr...",
    "...LRRrRRRRrRRr...",
    "..LRRRrRRRRrRRRr..",
    "..LRRrRRRrRRrRRr..",
    ".LRRRrRRRrRRrRRRr.",
    ".LRRrRRRRrRRRrRRr.",
    ".rrrDrrrrDrrrDrrr."
  ];
  skirt.forEach((row, j) => art(2, 10 + j, [row], Math.round(s * Math.max(0, j - 2) / 7)));
  gleam(f * 2 - 8, "R", "L");
  twinkle(11, 8, f - 32);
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
return cloth_red_dress_8bit;
},
function(){
const cloth_blue_cap_8bit = (() => {
  // 青いキャップ帽　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", B: "#2d6cf0", b: "#1b47ae", L: "#74adff", D: "#132d7a", W: "#ffffff", w: "#c4d8ff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const tilt = Math.sin(f * Math.PI / 24);
  const rows = [
    ".......DD.........",
    "......bbbb........",
    ".....LLbBBBb......",
    "...LLLBbBBBBbb....",
    "..LLBBbBBBBBBBb...",
    "..LBBbBBBWWBBBBb..",
    ".LBBBbBBWWWWBBBb..",
    ".LBBbBBBWbbWBBBBb.",
    ".LBBbBBBWWWWBBBBb.",
    ".bbbbbbbbbbbbbbbb.",
    ".DDDDDDDbBBBBBBBBB",
    "........DbWWWWWWWW",
    "..........DbbbbbbD"
  ];
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== ".") px(2 + i, 5 + j + Math.round(tilt * (i - 8.5) / 8), row[i]);
    }
  });
  gleam(f * 2 - 4, "B", "L");
  gleam(f * 2 - 4, "W", "w");
  twinkle(17, 6, f - 28);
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
return cloth_blue_cap_8bit;
},
function(){
const cloth_white_sneakers_8bit = (() => {
  // 白いスニーカー　12fps・24コマ
  const S = 22, N = 24;
  const PAL = { K: "#251728", W: "#ffffff", w: "#e0e7f8", s: "#8b97bd", C: "#86d4ff", c: "#3d98dc", D: "#57618a", G: "#c3ccE6" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  // 手前の部品：先に自分の輪郭を置いて奥の部品と区切る
  function stamp(x, y, rows) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([x + i, y + j, row[i]]);
    });
    for (const [cx, cy] of cells) {
      px(cx - 1, cy, "K"); px(cx + 1, cy, "K"); px(cx, cy - 1, "K"); px(cx, cy + 1, "K");
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const shoe = [
    ".........cccc..",
    "........cDDDDc.",
    "......WsWcDDcWw",
    "....WsWsWWccWWw",
    "..WWWsWWWWWWCCw",
    ".WWWWWWCCCCCWWw",
    "GGGGGGGGGGGGGGG",
    "ssGssGssGssGsss"
  ];
  const hopA = Math.max(0, Math.round(Math.sin(f * Math.PI / 12) * 1.2));
  const hopB = Math.max(0, Math.round(-Math.sin(f * Math.PI / 12) * 1.2));
  stamp(2, 3 - hopA, shoe);
  stamp(5, 12 - hopB, shoe);
  gleam(f * 3 - 12, "W", "C");
  twinkle(4, 5, f - 12);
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
return cloth_white_sneakers_8bit;
},
function(){
const cloth_brown_boots_8bit = (() => {
  // 茶色のショートブーツ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", B: "#c57a2e", b: "#915020", L: "#eaa955", D: "#5c2d14", Y: "#ffe08a", W: "#fff6e0", T: "#f3d0a0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  // 手前の部品：先に自分の輪郭を置いて奥の部品と区切る
  function stampRow(x, y, row) {
    const own = (i) => i >= 0 && i < row.length && row[i] !== ".";
    for (let i = 0; i < row.length; i++) {
      if (!own(i)) continue;
      if (!own(i - 1)) px(x + i - 1, y, "K");
      if (!own(i + 1)) px(x + i + 1, y, "K");
      px(x + i, y, row[i]);
    }
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const boot = [
    "TTTTTT.....",
    "DDDDDD.....",
    "LBBBbY.....",
    "LBBBYWb....",
    "LBBBbY.....",
    "LBBBYWb....",
    "LBBBBbY....",
    "LbBBBBBBb..",
    "LbBBBBBLBBb",
    "LBbBBBBBBBb",
    "bbbbbbbbbbb",
    "DDDDDDDDDDD",
    "DDD..DDDDD."
  ];
  const tilt = Math.round(Math.sin(f * Math.PI / 24));
  boot.forEach((row, j) => stampRow(3 + (j < 6 ? -Math.max(0, tilt) : 0), 3 + j, row));
  boot.forEach((row, j) => stampRow(8 + (j < 6 ? Math.min(0, tilt) : 0), 7 + j, row));
  gleam(f * 2 - 6, "B", "W", 2);
  gleam(f * 2 - 6, "b", "L", 2);
  twinkle(16, 14, f - 32);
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
return cloth_brown_boots_8bit;
},
function(){
const cloth_yellow_socks_8bit = (() => {
  // 黄色い靴下　12fps・24コマ
  const S = 22, N = 24;
  const PAL = { K: "#251728", Y: "#f9bd1c", L: "#ffe066", y: "#d08d06", D: "#c06f04", W: "#ffffff", w: "#e6e0cc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
  }

  // 斜めに走る光沢：指定色の画素だけを明るい色へ
  function gleam(pos, from, to, width = 2) {
    for (let i = 0; i < S * S; i++) {
      const d = i % S + Math.floor(i / S) - pos;
      if (d >= 0 && d < width && g[i] === PAL[from]) g[i] = PAL[to];
    }
  }

  // 輪郭を付けない飾り
  function dot(x, y, c) {
    post.push([x, y, c]);
  }

  function twinkle(x, y, t) {
    if (t < 0 || t >= 12) return;
    const big = t >= 3 && t < 9;
    dot(x, y, big ? "#ffffff" : "#ffb820");
    if (big) { dot(x - 1, y, "#ffb820"); dot(x + 1, y, "#ffb820"); dot(x, y - 1, "#ffb820"); dot(x, y + 1, "#ffb820"); }
  }

  function solid(x, y) {
    const c = x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    return Boolean(c) && c !== PAL.K;
  }

  // 塗りの外周を濃色で囲んでから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = PAL.K;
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
  const sock = [
    "LyLyYy....",
    "WWWWWw....",
    "LYyYyy....",
    "WWWWWw....",
    "LYyYyy....",
    "LYyYyy....",
    "LYyYyy....",
    "LYyYyy....",
    "LYyYyy....",
    "DYYYYyy...",
    "DDYYYYYYy.",
    "DDYYYYYYDD",
    ".DYYYYYDDD",
    "..yyyyyDD."
  ];
  const a = Math.sin(f * Math.PI / 12);
  const draw1 = (x, y, s) => {
    const hop = s > 0.6 ? 1 : 0, toe = s > 0.2 ? 1 : 0;
    const cells = [];
    sock.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") cells.push([x + i, y + j - hop - (i > 6 ? toe : 0), row[i]]);
      }
    });
    cells.forEach(([cx, cy]) => { px(cx - 1, cy, "K"); px(cx + 1, cy, "K"); px(cx, cy - 1, "K"); px(cx, cy + 1, "K"); });
    cells.forEach(([cx, cy, c]) => px(cx, cy, c));
  };
  draw1(2, 3, a);
  draw1(9, 6, -a);
  gleam(f * 3 - 10, "Y", "L");
  twinkle(15, 4, f - 6);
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
return cloth_yellow_socks_8bit;
}
]);
