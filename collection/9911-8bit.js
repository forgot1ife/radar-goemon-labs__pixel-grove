window.pixelBatch("9911-8bit",[
function(){
const stat_black_pen_8bit = (() => {
  // 黒いゲルペン　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", A: "#514c72", a: "#353150", H: "#9691c0", S: "#e2e8fa", s: "#8c96bc", W: "#ffffff", G: "#716c98" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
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
  const o = f % 24 >= 6 && f % 24 < 18 && Math.floor(f / 3) % 2 === 0 ? 1 : 0;
  const shine = -8 + (f % 24) * 2;
  for (let y = 2; y <= 19; y++) {
    for (let x = 2; x <= 19; x++) {
      const u = x - y, v = x + y - 21;
      const w = u < -15 ? -1 : u <= -14 ? 0 : u <= -11 ? 1 : u <= -9 ? 2 : u <= 14 ? 3 : u <= 15 ? 2 : -1;
      if (Math.abs(v) > w) continue;
      let c = v <= -2 ? "H" : v >= 2 ? "a" : "A";
      if (u <= -12) c = v > 0 ? "s" : "S";
      else if (u <= -10) c = v > 0 ? "a" : "A";
      else if (u <= -3) c = (u & 1) ? "a" : v > 0 ? "A" : "G";
      else if (u <= -1 || u >= 12) c = v > 0 ? "s" : "S";
      else if (v === -1 && (u === shine || u === shine + 1)) c = "W";
      px(x - o, y + o, c);
    }
  }
  [[12, 5], [13, 4], [14, 3], [15, 2], [16, 2], [12, 4], [13, 3], [14, 2]].forEach(([x, y], i) => px(x - o, y + o, i < 5 ? "s" : "S"));
  twinkle(4, 15, f - 8);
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
return stat_black_pen_8bit;
},
function(){
const stat_pencil_yellow_8bit = (() => {
  // 黄色い六角鉛筆　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", Y: "#ffce1c", L: "#fff08c", O: "#e59600", P: "#ff8aa6", p: "#d6527a", S: "#e0e7f8", s: "#929cc0", T: "#f8cc94", t: "#cf945a", E: "#46405e", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, k) {
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = PAL[k];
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
  const o = f % 24 >= 12 ? 1 : 0;
  const shine = -7 + (f % 24);
  const lean = Math.sin(f * Math.PI / 24) > 0.5 ? 1 : 0;
  for (let y = 2; y <= 19; y++) {
    for (let x = 2; x <= 19; x++) {
      const u = x - y, v = x + y - 21;
      const w = u < -15 ? -1 : u <= -14 ? 0 : u <= -12 ? 1 : u <= -10 ? 2 : u <= -8 ? 3 : u <= 14 ? 4 : u <= 15 ? 3 : -1;
      if (Math.abs(v) > w) continue;
      let c = v <= -2 ? "L" : v >= 2 ? "O" : "Y";
      if (u <= -13) c = "E";
      else if (u <= -8 || (u <= -6 && (v === -3 || v === 0 || v === 3))) c = v > 1 ? "t" : "T";
      else if (u >= 11) c = v >= 2 ? "p" : "P";
      else if (u >= 8) c = u === 9 || v >= 2 ? "s" : "S";
      else if (v === -1 && (u === shine || u === shine + 1)) c = "W";
      px(x - o - (u > 6 ? lean : 0), y + o, c);
    }
  }
  twinkle(3, 15, f - 30);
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
return stat_pencil_yellow_8bit;
},
function(){
const stat_white_eraser_8bit = (() => {
  // 白い消しゴム　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", w: "#e4e9f8", s: "#b4bedc", B: "#2f76dd", b: "#1d4c9e", L: "#74b6ff", C: "#c6e4ff" };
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
  const s = Math.sin(f * Math.PI / 12);
  const rows = [
    ".....WWWWLLLLLLL",
    "....WWWWLLLLLLLb",
    "...WWWWLLLLLLLbb",
    "..WWWWLLLLLLLbbb",
    ".WWWWLLLLLLLbbbb",
    "ssssssbbbbbbbbbb",
    "WwwwwwBBBBBBBbbb",
    "WwwwwwWWWWWWWssb",
    "WwwwwwBBBBBBBbbb",
    "WwwwwwBBBBBBBbbb",
    "WwwwwwLLLLLLLbbb",
    "wwwwwwBBBBBBBbb.",
    "wwwwwwBBBBBBBb..",
    "ssssssbbbbbbb..."
  ];
  rows.forEach((row, j) => art(3, 5 + j, [row], Math.round(s * (j < 5 ? 1 : j < 10 ? 0.6 : 0))));
  gleam(f * 2 - 8, "B", "L");
  gleam(f * 2 - 8, "w", "W");
  const d = Math.round(s);
  twinkle(17 + d, 5, f - 8);
  twinkle(5, 10, f - 30);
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
return stat_white_eraser_8bit;
},
function(){
const stat_glue_bottle_8bit = (() => {
  // 液体のりボトル　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", O: "#ff8b1e", o: "#cf5a08", H: "#ffc26a", C: "#d8f2ff", c: "#93c2e6", Y: "#ffd23c", y: "#e59f12", h: "#fff2a4", W: "#ffffff" };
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
  art(4, 2, [
    "....HOOOOo....",
    "...HOHOOOOo...",
    "...HOOoOOOo...",
    "...oooooooo...",
    "....WWWWWc....",
    "....CCCCCc....",
    "..CCCCCCCCCc..",
    ".CWCCCCCCCCCc.",
    ".CWCCCCCCCCCc.",
    "CWCCCCCCCCCCCc",
    "CWCCCCCCCCCCCc",
    "CWCCCCCCCCCCCc",
    "CCCCCCCCCCCCCc",
    "CCCCCCCCCCCCCc",
    "CCCCCCCCCCCCCc",
    "CCCCCCCCCCCCcc",
    ".cccccccccccc.",
    "..cccccccccc.."
  ]);
  const wave = Math.sin(f * Math.PI / 24);
  for (let i = 1; i <= 12; i++) {
    const surf = 11 + Math.round(wave * (i - 6.5) / 4 + Math.sin(i * 0.7 - f * Math.PI / 8) * 0.45);
    const bottom = i === 1 || i === 12 ? 16 : 17;
    for (let y = surf; y <= bottom; y++) {
      px(4 + i, y, y === surf ? "h" : i >= 11 || y === bottom ? "y" : "Y");
    }
  }
  for (let y = 11; y <= 15; y++) px(6, y, "W");
  const b1 = f % 24, b2 = (f + 12) % 24;
  px(9, 17 - Math.floor(b1 / 5), "h");
  px(13, 17 - Math.floor(b2 / 5), "h");
  if (b1 > 14) px(14, 15, "W");
  twinkle(15, 8, f - 28);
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
return stat_glue_bottle_8bit;
},
function(){
const stat_notebook_pink_8bit = (() => {
  // ピンクの手帳　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", P: "#ff94b8", p: "#e0578a", L: "#ffc6da", D: "#a52e60", W: "#fff8ec", w: "#d6c8bc", Y: "#ffc928", y: "#c98a06", H: "#fff0a8" };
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
  art(4, 2, [
    "DLLLLLLLLLLL..",
    "DpPPPPPPDPPpW.",
    "DpPPPPPPDPPpWw",
    "DpPPPPPPDPPpWw",
    "DpPPPPPPDPPpWw",
    "DpPPPPPPDPPpWw",
    "DpPPPPPPDPPpWw",
    "DpPPPPPPDPPpWw",
    "DpPPPPPPDPPpWw",
    "DpPPPPPPDPPpWw",
    "DpPPPPPPDPPpWw",
    "DppppppppppppW",
    "DWWWWWWWWWWWWw",
    ".DDDDDDDDDDDD."
  ]);
  art(6, 5, [
    "HY.YY",
    "YYYYY",
    "yYYYy",
    ".yYy.",
    "..y.."
  ]);
  const s = Math.sin(f * Math.PI / 24);
  px(9, 15, "Y");
  px(9, 16, "Y"); px(10, 16, "y");
  const a = 9 + Math.round(s * 1.1), b = 9 + Math.round(s * 2);
  px(a, 17, "Y"); px(a + 1, 17, "y");
  px(b, 18, "Y"); px(b + 1, 18, "y");
  px(b - 1, 19, "Y"); px(b + 2, 19, "y");
  gleam(f * 2 - 8, "P", "L");
  twinkle(16, 3, f - 30);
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
return stat_notebook_pink_8bit;
},
function(){
const stat_binder_blue_8bit = (() => {
  // 青いリングファイル　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", B: "#2f72e6", b: "#1d489e", L: "#70aaff", D: "#132f6c", W: "#ffffff", w: "#dbe1f3", s: "#a5afd0", M: "#e4e9f6", R: "#ff5d66", Y: "#ffcd2e", G: "#36bd72" };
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
  art(2, 3, [
    "..bbbbbbbbbbbb....",
    "LLLBBBBBBBBWWWw...",
    "LbDLBBBBBBBwsssYY.",
    "LbDLBWWWWBBWWWWYY.",
    "LbDLBWRRWBBWsssw..",
    "LbDLBWWWWBBWWWWRR.",
    "LbDLBBBBBBBwsssRR.",
    "LbDLBBBBBBBWWWWw..",
    "LbDLBBBBBBBWsssGG.",
    "LMDLBBBBBBBWWWWGG.",
    "MDMLBBBBBBBwsssw..",
    "LMDLBBBBBBBWWWWw..",
    "LbDLBBBBBBBWsssw..",
    "LbDLBBBBBBBWWWWw..",
    "bbDbbbbbbbbsssss..",
    ".DDDDDDDDDDDDDDD.."
  ]);
  const k = Math.round((1 - Math.cos(f * Math.PI / 12)) * 1.5);
  for (let j = 0; j < k; j++) {
    for (let i = 0; i < k - j; i++) px(16 - i, 16 - j, "D");
    px(16 - (k - j), 16 - j, "W");
    if (k - j > 1) px(16 - (k - j) + 1, 16 - j, "w");
  }
  gleam(f * 2 - 8, "B", "L");
  twinkle(14, 4, f - 30);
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
return stat_binder_blue_8bit;
},
function(){
const stat_calculator_mini_8bit = (() => {
  // 小さな電卓　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", A: "#bcc4da", a: "#828bab", L: "#eaeef9", d: "#3f3b5c", V: "#bfe9a4", v: "#3d6b3c", W: "#ffffff", w: "#b9bfd4", R: "#ef4b5c", B: "#3986ea", O: "#ff9b22", G: "#31b466", H: "#ffe45c" };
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
  art(4, 2, [
    ".LLLLLLLLLLLL.",
    "LAAAAAAAAAAAAa",
    "LAddddddddddAa",
    "LAdVVVVVVVVdAa",
    "LAdVVVVVVVVdAa",
    "LAdVVVVVVVVdAa",
    "LAddddddddddAa",
    "LAAAAAAAAAAAAa",
    "LARRABBABBAOOa",
    "LAddAddAddAdda",
    "LAWWAWWAWWAOOa",
    "LAddAddAddAddi",
    "LAWWAWWAWWABBa",
    "LAddAddAddAddi",
    "LAWWAWWAWWAGGa",
    "LAddAddAddAdda",
    "LAAAAAAAAAAAAa",
    ".aaaaaaaaaaaa."
  ]);
  for (let y = 13; y <= 15; y += 2) px(17, y, "a");
  const step = Math.floor(f / 4);
  const seq = [4, 9, 2, 11, 5, 14, 7, 0, 10, 13, 6, 15];
  const n = seq[step % 12], col = n % 4, row = Math.floor(n / 4);
  const bx = 6 + col * 3, by = 10 + row * 2;
  if (f % 4 < 3) {
    px(bx, by, "H"); px(bx + 1, by, "H");
    if (f % 4 === 1) { px(bx, by - 1, "W"); px(bx + 1, by - 1, "W"); }
  }
  const count = step % 12 % 4 + 1;
  for (let i = 0; i < count; i++) {
    const x = 13 - i * 2;
    px(x, 5, "v"); px(x, 6, "v");
    if ((step + i) % 3 === 0) px(x, 7, "v");
  }
  if (f % 12 < 6) { px(7, 7, "v"); }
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
return stat_calculator_mini_8bit;
},
function(){
const stat_envelope_white_8bit = (() => {
  // 白い長封筒　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", w: "#dfe6f8", s: "#9eabd2", B: "#2f7fe2", b: "#1c55a8", C: "#a8dcff", H: "#cfe4ff" };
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
  const dy = Math.round(Math.sin(f * Math.PI / 24));
  const sway = Math.round(Math.sin(f * Math.PI / 24 + 1.6) * 0.8);
  const rows = [
    "wwwwwwwwwwww",
    "swwwwwwwwwws",
    "WsswwwwwwssW",
    "WWWsswwssWWs",
    "WWWWWssWWWWs",
    "WWWWWWWWWWWs",
    "WBBBBBWWWWWs",
    "WBCCCBWWWWWs",
    "WBCbCBWWWWWs",
    "WBbbbBWWWWWs",
    "WBBBBBWWWWWs",
    "WWWWWWWWWWWs",
    "WWWWWWWWWWWs",
    "WWWWWWWWWWWs",
    "sssssssssssw",
    "wwwwwwwwwwww"
  ];
  rows.forEach((row, j) => art(5, 3 + j + dy, [row], j < 5 ? sway : 0));
  gleam(f * 2 - 6, "W", "H", 3);
  twinkle(18, 5, f - 30);
  twinkle(3, 16, f - 6);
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
return stat_envelope_white_8bit;
},
function(){
const stat_ink_stamp_pad_8bit = (() => {
  // 赤いスタンプ台　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", A: "#55516f", a: "#37334f", H: "#928eb4", c: "#454160", R: "#ea2f3d", r: "#a8122b", L: "#ff817a", W: "#ffffff", M: "#c3cbe4" };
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
  const close = Math.round((1 - Math.cos(f * Math.PI / 24)) * 1.5);
  const top = 2 + close;
  for (let y = top; y <= 9; y++) {
    const narrow = y === top ? 1 : 0;
    for (let x = 4 + narrow; x <= 17 - narrow; x++) {
      let c = y === top || x === 4 ? "H" : x === 17 || y === 9 ? "a" : "c";
      if (y > top + 1 && y < 8 && x > 5 && x < 16) c = "a";
      px(x, y, c);
    }
  }
  art(2, 10, [
    "..MM..........MM..",
    ".HHHHHHHHHHHHHHHH.",
    ".HrrrrrrrrrrrrrrA.",
    "HHrRRRRRRRRRRRRrAa",
    "HrRRRRRRRRRRRRRRra",
    "HrrrrrrrrrrrrrrrrA",
    "HHHHHHHHHHHHHHHHHH",
    "AAAAAAAAWMAAAAAAAa",
    "aAAAAAAAMMAAAAAAaa",
    ".aaaaaaaaaaaaaaaa."
  ]);
  const p = (f % 24) * 1.5;
  for (let y = 12; y <= 15; y++) {
    const x = Math.round(3 + p - (y - 12));
    for (let i = 0; i < 2; i++) {
      if (x + i >= 4 && x + i <= 17 && (y > 12 && (y < 15 || (x + i > 4 && x + i < 17)))) px(x + i, y, i ? "W" : "L");
    }
  }
  px(5, 13, "L"); px(6, 13, "L"); px(4, 14, "L");
  twinkle(16, 12, f - 30);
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
return stat_ink_stamp_pad_8bit;
},
function(){
const stat_desk_organizer_8bit = (() => {
  // ペン立てカップ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", T: "#dca45a", t: "#ab722e", L: "#f6cf90", D: "#6a3e14", Y: "#ffd11f", O: "#e09200", R: "#ee3343", r: "#a9152c", B: "#3d8aec", C: "#a4d6ff", G: "#2fb46c", g: "#1c7a4a", S: "#e2e8f8", s: "#929cc0", P: "#ff8ca8", E: "#46405e", W: "#ffffff" };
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
  const item = (x, y, rows, ph) => rows.forEach((row, j) => {
    stampRow(x + Math.round(Math.sin(f * Math.PI / 12 + ph) * Math.max(0, 8 - j) / 8), y + j, row);
  });
  item(4, 5, [
    "SS",
    "SS",
    "RR",
    "Rr",
    "Rr",
    "Rr",
    "Rr",
    "Rr"
  ], 1.2);
  item(7, 2, [
    ".E.",
    ".T.",
    "TTt",
    "YYO",
    "YYO",
    "YYO",
    "YYO",
    "YYO",
    "YYO",
    "YYO",
    "YYO"
  ], 0);
  item(11, 3, [
    "CB",
    "CW",
    "CB",
    "CW",
    "CB",
    "CW",
    "CB",
    "CB",
    "CB",
    "CB"
  ], 2.1);
  item(12, 4, [
    "GGG....",
    "G.G....",
    "GGG.GGG",
    ".g..G.G",
    "..g.GGG",
    "...sg..",
    "..S.s..",
    ".S..s.."
  ], 4.2);
  stamp(4, 12, [
    "DDDDDDDDDDDDDD",
    "LLLLTTTTTTTTtt",
    "LTTTTTTTTTTTtt",
    "ttttttttttttDD",
    "LTTtTTTTtTTTtt",
    "LTTTTTtTTTTTtt",
    ".LTTTTTTTTTtt.",
    "..tttttttttt.."
  ]);
  gleam(f * 2 - 10, "T", "L");
  twinkle(3, 3, f - 30);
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
return stat_desk_organizer_8bit;
}
]);
