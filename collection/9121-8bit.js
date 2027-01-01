window.pixelBatch("9121-8bit",[
function(){
const drink_mixed_juice_8bit = (() => {
  // ミックスジュース　12fps・48コマ
  const S = 24, N = 48;
  const K = "#271b33";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    s: "#4f2b22",
    r: "#e0243c", R: "#9e1228", p: "#ffd4df",
    o: "#ffa834", O: "#e66712", q: "#fff0b5",
    g: "#a6c6e8", G: "#ebf6ff", d: "#7a9cc4",
    y: "#ffe078", Y: "#fff5bd", f: "#f0b248", e: "#d9922c",
    w: "#ffffff", m: "#ffb066"
  };

  function scene(f) {
    const wave = Math.sin(f * Math.PI * 2 / N);
    const sway = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.6);
    // さくらんぼの軸
    art(6 + sway, 3, [
      "..ss..",
      ".s..s."
    ], pal);
    // みかん輪切り（右上）
    art(14, 5, [
      ".OO..",
      "OqoO.",
      "OoqoO",
      ".oooO",
      "..OO."
    ], pal);
    // レトロ足付きグラス本体
    art(5, 8, [
      "..ggggggggg...",
      "..GYYYYYYYYg..",
      ".GYYyyyyyyyYg.",
      ".Gyyyyyyyyyfg.",
      ".GyyYyyyyyyfg.",
      ".Gyyyyyyyyfeg.",
      "..gyyyyyyfeg..",
      "...gfffffeg...",
      "....gggggg....",
      "......gg......",
      "......dg......",
      "....gGGGgd....",
      "...gddddddd..."
    ], pal);
    // さくらんぼ（左上）
    art(5, 6, [
      ".rr.",
      "rprr",
      "rrRr",
      ".RR."
    ], pal);
    // グラス縁の上の果肉ハイライトと果汁ゆらめき
    const wx = 8 + Math.round(wave * 1.6);
    px(wx, 9, pal.w);
    px(wx + 1, 9, pal.Y);
    px(9 + Math.round(-wave * 1.2), 11, pal.Y);
    px(10 + Math.round(-wave * 1.2), 11, pal.m);
    px(12 + Math.round(wave * 1.0), 13, pal.Y);
    // 液体表面のやわらかな揺れ
    const sl = Math.round(Math.sin(f * Math.PI * 2 / 24));
    if (sl > 0) {
      px(7, 9, pal.g);
      px(14, 9, pal.w);
    } else if (sl < 0) {
      px(7, 9, pal.w);
      px(14, 9, pal.g);
    }
    // さくらんぼのきらめき
    const sp = f % 24;
    if (sp >= 3 && sp <= 7) {
      dot(6, 7, "#ffffff");
      if (sp === 4 || sp === 5 || sp === 6) {
        dot(5, 7, "#ffe6ec");
        dot(7, 7, "#ffe6ec");
        dot(6, 6, "#ffe6ec");
      }
    }
    // みかん側の小さなツヤ
    if (f % 48 >= 26 && f % 48 <= 30) {
      dot(16, 6, "#fff8d6");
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
return drink_mixed_juice_8bit;
},
function(){
const drink_melon_juice_8bit = (() => {
  // メロンジュース　12fps・48コマ
  const S = 24, N = 48;
  const K = "#162922";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    t: "#1b7a3c", T: "#4fd672",
    g: "#a8d8e6", G: "#ebfaff", d: "#78adc2",
    l: "#85f598", m: "#2acc68", M: "#169448", D: "#0e6b36",
    i: "#d9fbff", I: "#ffffff",
    w: "#2a7d32", W: "#9ef078", v: "#56d658", q: "#f2ffdc"
  };

  function scene(f) {
    const sw = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.6);
    // 緑の曲がりストロー
    art(6 + sw, 3, [
      "TTtt..",
      "...Tt.",
      "....Tt",
      "....Tt"
    ], pal);
    // ガラスコップ本体
    art(6, 7, [
      "GGGGggggg",
      "Gllllllmg",
      "Glmmmmmmg",
      "GmmmmmmMg",
      "GmmmmmmMg",
      "GmmmmmMMg",
      "GmmmmmMMg",
      "GmmmmMMMg",
      "GmmmMMMDg",
      "GmmMMMDDg",
      "GmmMMDDDg",
      "gdddddddg",
      ".ggggggg."
    ], pal);
    // 氷（上下にゆるく揺れる）
    const b1 = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.7);
    const b2 = Math.round(Math.sin(f * Math.PI * 2 / 24 + 2.2) * 0.7);
    art(8, 9 + b1, [
      "Ii",
      "ii"
    ], pal);
    art(11, 12 + b2, [
      "IIi",
      "iIi",
      ".i."
    ], pal);
    art(8, 14 - b1, [
      "iI",
      "ii"
    ], pal);
    // くし切りメロン（右上）
    art(14, 5, [
      "...vw",
      "..qvw",
      ".qWvw",
      "qWWww",
      "WWWww",
      ".www."
    ], pal);
    // グラス側面の縦ハイライトと気泡
    px(7, 8, pal.I);
    px(7, 9, pal.I);
    px(7, 10, pal.G);
    px(7, 12, pal.I);
    px(7, 13, pal.G);
    const by1 = 16 - (Math.floor(f / 4) % 7);
    const by2 = 17 - (Math.floor((f + 16) / 5) % 8);
    if (by1 >= 9 && by1 <= 17) px(12, by1, pal.l);
    if (by2 >= 9 && by2 <= 17) px(10, by2, pal.q);
    // 冷たい水滴のきらめき
    const sp = f % 24;
    if (sp >= 2 && sp <= 6) {
      dot(15, 13, "#e8fcff");
      if (sp === 4) {
        dot(14, 13, "#b8f0ff");
        dot(16, 13, "#b8f0ff");
        dot(15, 12, "#ffffff");
      }
    }
    if (f % 48 >= 30 && f % 48 <= 34) {
      dot(5, 11, "#ffffff");
    }
    // 縁の小さな雫
    dot(5, 13 + (f % 24 >= 18 ? 1 : 0), "#bfefff");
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
return drink_melon_juice_8bit;
},
function(){
const drink_kiwi_smoothie_8bit = (() => {
  // キウイスムージー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#19261b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    t: "#216e38", T: "#f5fff8",
    g: "#a8d4e3", G: "#ecfbff", d: "#7ca5ba",
    l: "#a8eb54", m: "#6ec42b", M: "#47941f", D: "#2f6b18",
    b: "#7d5228", c: "#f2fce0", s: "#1e241b", w: "#ffffff"
  };

  function scene(f) {
    const sw = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.8);
    // 縞々ストロー（わずかに揺れる）
    px(15 + sw, 3, pal.t); px(16 + sw, 3, pal.T);
    px(14 + sw, 4, pal.T); px(15 + sw, 4, pal.t);
    px(14, 5, pal.t); px(15, 5, pal.T);
    px(13, 6, pal.T); px(14, 6, pal.t);
    // 丸みを帯びたカフェグラス
    art(7, 7, [
      ".GGGgggggg.",
      "Gllllllllmg",
      "Glmmmmmmmmg",
      "GmmmmmsmmMg",
      "GmsmmmmmmMg",
      "GmmmmmmMsMg",
      "GmmmsmmmmMg",
      "GmmmmmmmmMg",
      "GmsmmmmMMMg",
      "GmmmmmsMMMg",
      "gmmMMMMMDDg",
      "gdddddddddg",
      ".ggggggggg."
    ], pal);
    // キウイの輪切り（左上に添える）
    art(4, 5, [
      ".bbbb.",
      "bmmmsb",
      "bmccmb",
      "bsccsb",
      "bmmsmb",
      ".bbbb."
    ], pal);
    // スムージーの照りと種のキラリ
    const pulse = Math.sin(f * Math.PI * 2 / 24);
    px(9, 9 + (pulse > 0.4 ? 1 : 0), pal.w);
    px(15, 11, pal.l);
    px(14, 14, pal.l);
    // 表面の泡光沢
    const hx = 10 + Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.4);
    px(hx, 8, pal.w);
    // 水滴のきらめき
    const sp = f % 24;
    if (sp >= 5 && sp <= 10) {
      dot(18, 12, "#e8fbff");
      if (sp >= 7 && sp <= 8) {
        dot(17, 12, "#bff2ff");
        dot(19, 12, "#bff2ff");
        dot(18, 11, "#ffffff");
        dot(18, 13, "#bff2ff");
      }
    }
    if (f % 48 >= 30 && f % 48 <= 35) {
      dot(6, 15, "#e8fbff");
    }
    // 側面をそっと伝う小さな雫
    dot(6, 13 + Math.floor((f % 24) / 8), "#bfeaff");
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
return drink_kiwi_smoothie_8bit;
},
function(){
const drink_hot_lemon_8bit = (() => {
  // ホットレモン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2e2233";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    g: "#b8d6eb", G: "#f2faff", d: "#7fa2c2",
    h: "#ffe26a", m: "#f2aa24", M: "#c77a14",
    r: "#fff566", e: "#d49b12", p: "#fffef0", w: "#ffffff"
  };

  function steam(x, yBase, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cyc = (k + Math.floor(f / 3) + seed * 3) % 6;
      if (cyc >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 1.15 - f * Math.PI * 2 / 24 + seed * 1.8) * 0.8);
      dot(sx, yBase - k, k >= h - 2 ? "#94acc9" : "#b8cce3");
      if (k < h - 2) dot(sx - 1, yBase - k, "#ffffff");
    }
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 24) * 0.6);
    // ガラスマグ本体と持ち手
    art(5, 9, [
      "GGGgggggggg...",
      "Ghhhhhhhhhgg..",
      "GhmmmmmmmmgGgg",
      "Ghmmmmmmmmgd.g",
      "GmmmmmmmmmM..g",
      "GmmmmmmmmmM..g",
      "GmmmmmmmmMM..g",
      "GmmmMMMMMMMdg.",
      "GmmMMMMMMMMgg.",
      "gddddddddddg..",
      ".gggggggggg..."
    ], pal);
    // 浮かぶ輪切りレモン（白いワタと鮮やかな果肉でくっきり）
    art(8, 10 + bob, [
      ".rrr.",
      "rpppr",
      "rpprr",
      ".eee."
    ], pal);
    art(9, 14 - bob, [
      ".rrr.",
      "rpppr",
      ".eee."
    ], pal);
    // ガラスのハイライトと温かな反射
    px(6, 11, pal.w);
    px(6, 12, pal.w);
    px(6, 13, pal.G);
    px(6, 15, pal.w);
    const sh = 7 + (Math.floor(f / 4) % 7);
    if (sh >= 7 && sh <= 13) px(sh, 10, pal.w);
    // ゆらゆら立ち昇る湯気
    steam(8, 7, 6, f, 0);
    steam(12, 7, 6, f, 1);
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
return drink_hot_lemon_8bit;
},
function(){
const drink_double_espresso_8bit = (() => {
  // ダブルエスプレッソ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261b29";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    w: "#fffef8", s: "#cbd4e8", d: "#8c9ab8", g: "#ebb844",
    e: "#3a1d11", c: "#b56826", C: "#eba64d", h: "#ffda8f"
  };

  function steam(x, yBase, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cyc = (k + Math.floor(f / 3) + seed * 2) % 6;
      if (cyc >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 1.2 - f * Math.PI * 2 / 24 + seed * 2.1) * 0.8);
      dot(sx, yBase - k, k >= h - 2 ? "#94acc9" : "#b8cce3");
      if (k < h - 2) dot(sx - 1, yBase - k, "#ffffff");
    }
  }

  function scene(f) {
    // ソーサー（すっきりした白磁＋金縁）
    art(3, 16, [
      "..wwwwwwwwwwwww..",
      "wwgggggggggggggww",
      ".sddddddddddddds.",
      "...ddddddddddd..."
    ], pal);
    // デミタスカップ本体と黄金クレマ・エスプレッソ
    art(6, 9, [
      "..wwwwwwwww...",
      ".wCCceeccCCw..",
      ".wchccCccCcw..",
      ".wCccCeeCCcw..",
      ".wwwwwwwwwwww.",
      ".wwwwwwwwss.sw",
      "..wwwwwwss..sw",
      "..wsssssswwss.",
      "...dggggggd..."
    ], pal);
    // カップの右ハンドルをすっきり見せる
    px(17, 13, pal.w); px(18, 13, pal.w);
    g[14 * S + 17] = "";
    // クレマのゆらめく光沢
    const hx = 8 + Math.round(Math.sin(f * Math.PI * 2 / 24) * 1.5);
    px(hx, 10, pal.h);
    const hx2 = 13 - Math.round(Math.sin(f * Math.PI * 2 / 24) * 1.1);
    px(hx2, 11, pal.h);
    px(10, 12, pal.e); px(11, 12, pal.e);
    // 繊細に立ち昇る湯気
    steam(9, 7, 6, f, 0);
    steam(13, 7, 6, f, 1);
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
return drink_double_espresso_8bit;
},
function(){
const ani_french_bulldog_8bit = (() => {
  // フレンチブルドッグ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1826";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    b: "#3e425c", B: "#292b40", h: "#5a6082",
    w: "#fcfcff", s: "#ccd3e6",
    p: "#f299ae", c: "#ffb5c6",
    n: "#1b1824", t: "#ff5c82", T: "#d63862", e: "#ffffff"
  };

  function scene(f) {
    const hop = (f >= 6 && f <= 9) || (f >= 30 && f <= 33) ? 1 : 0;
    const twitch = (f >= 16 && f <= 19) || (f >= 40 && f <= 42) ? 1 : 0;
    const blink = f >= 21 && f <= 23;
    const tongueOut = (f % 16) < 10 ? 1 : 0;
    // 左しっぽ（ちょこん）
    px(5, 17 - (f % 24 < 12 ? 0 : 1), pal.B);
    // むっちり体と前足（接地）
    art(6, 13, [
      ".bwwwwwwwwb.",
      "bbwwwwwwwwbb",
      "bbwwwwwwwwbb",
      "bBwwwsswwwBb",
      ".b.ww..ww.b.",
      ".s.ww..ww.s.",
      "...ss..ss..."
    ], pal);
    // 大きなコウモリ耳と左右対称のパイド柄の顔
    art(6, 4 - hop, [
      ".bb......bb.",
      "bppb.ww.bppb",
      "bppbwwwwbppb",
      ".bhhwwwwhhb.",
      ".bbbwwwwbbb.",
      ".bbbwwwwbbb.",
      "bcbcwwwwcbcb",
      ".bwwwwwwwwb.",
      "..swwsswws.."
    ], pal);
    // 耳のぴくり動き
    if (twitch) {
      px(6, 4 - hop, "");
      px(7, 3 - hop, pal.b);
      px(17, 4 - hop, "");
      px(16, 3 - hop, pal.b);
    }
    // くりっとした瞳（黒斑の中で白ハイライトが映える）
    if (blink) {
      px(8, 9 - hop, pal.n); px(9, 9 - hop, pal.n);
      px(14, 9 - hop, pal.n); px(15, 9 - hop, pal.n);
    } else {
      px(8, 8 - hop, pal.n); px(9, 8 - hop, pal.e);
      px(8, 9 - hop, pal.n); px(9, 9 - hop, pal.n);
      px(14, 8 - hop, pal.n); px(15, 8 - hop, pal.e);
      px(14, 9 - hop, pal.n); px(15, 9 - hop, pal.n);
    }
    // 中央のぺちゃ鼻
    px(11, 10 - hop, pal.n); px(12, 10 - hop, pal.n);
    // 可愛いピンクの舌
    px(11, 11 - hop, pal.t); px(12, 11 - hop, pal.t);
    if (tongueOut) {
      px(11, 12 - hop, pal.T); px(12, 12 - hop, pal.t);
    }
    // 足先の白い丸み
    px(8, 19, pal.w); px(9, 19, pal.w);
    px(14, 19, pal.w); px(15, 19, pal.w);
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
return ani_french_bulldog_8bit;
},
function(){
const ani_pomeranian_fluff_8bit = (() => {
  // ポメラニアン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#33201b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    w: "#fff8e8", c: "#f7dcad", s: "#deb075", d: "#bf8850",
    p: "#ffa3b8", n: "#2b191b", t: "#ff6688", e: "#ffffff"
  };

  function scene(f) {
    const wag = Math.round(Math.sin(f * Math.PI * 2 / 24) * 1.1);
    const bounce = Math.sin(f * Math.PI * 2 / 24) > 0.65 ? 1 : 0;
    const blink = f >= 20 && f <= 22;
    // 背中にくるんと乗るふわふわの巻き尻尾（左後ろ）
    art(4 + Math.round(wag * 0.4), 7 + Math.round(wag * 0.5), [
      ".www..",
      "wwwwc.",
      "wwccss",
      "wccss.",
      ".css.."
    ], pal);
    // まんまるもふもふの綿毛ボディと小さな足
    art(7, 11, [
      "..wwwwwwwww..",
      ".wwwwwwwwwcw.",
      "wwwwwwwwwwccs",
      "wwwwwwwwwwcss",
      "cwwwwwwwwccss",
      "ccwwwwwwccss.",
      ".scccddccss..",
      "..sc....cs...",
      "..ss....ss..."
    ], pal);
    // まんまる顔と小さな三角耳（もふもふ）
    art(8, 4 - bounce, [
      ".wp....pw..",
      "wwwwwwwwcw.",
      "wwwwwwwwww.",
      "wwwwwwwwww.",
      "wcpwwwwpcw.",
      "wwwwwwwwwc.",
      ".wwwwwwwws."
    ], pal);
    // 笑顔の黒い瞳・鼻・口
    if (blink) {
      px(10, 7 - bounce, pal.n); px(11, 7 - bounce, pal.n);
      px(15, 7 - bounce, pal.n); px(16, 7 - bounce, pal.n);
    } else {
      px(10, 7 - bounce, pal.n); px(11, 7 - bounce, pal.e);
      px(15, 7 - bounce, pal.n); px(16, 7 - bounce, pal.e);
      px(10, 8 - bounce, pal.n); px(15, 8 - bounce, pal.n);
    }
    px(13, 8 - bounce, pal.n);
    px(12, 9 - bounce, pal.n);
    px(13, 9 - bounce, pal.t);
    px(14, 9 - bounce, pal.n);
    // 楽しげな小さなきらめき
    if (f % 48 >= 10 && f % 48 <= 16) {
      dot(20, 4, "#ffcf52");
      if (f % 48 >= 12 && f % 48 <= 14) {
        dot(19, 4, "#fff2ad");
        dot(21, 4, "#fff2ad");
        dot(20, 3, "#fff2ad");
        dot(20, 5, "#fff2ad");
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
return ani_pomeranian_fluff_8bit;
},
function(){
const ani_akita_dog_8bit = (() => {
  // 秋田犬　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1c17";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    o: "#e08134", O: "#f7a854", d: "#b3561c",
    w: "#fffcf5", s: "#d8d1cc",
    p: "#e8a890", n: "#241816", e: "#ffffff"
  };

  function scene(f) {
    const sw = Math.sin(f * Math.PI * 2 / 48);
    const tx = Math.round(sw * 1.1);
    const ty = Math.round(Math.cos(f * Math.PI * 2 / 24) * 0.7);
    const breath = Math.sin(f * Math.PI * 2 / 24) > 0.25 ? 1 : 0;
    const twitch = f >= 34 && f <= 37 ? 1 : 0;
    const blink = f >= 18 && f <= 20;
    // 立派な巻き尾（ゆったり滑らかに揺れる）
    art(3 + tx, 8 + ty, [
      ".OOo..",
      "OwwwO.",
      "Owwoo.",
      "ooood.",
      ".oodd."
    ], pal);
    // がっしり座る胴体と白い胸毛・前足
    art(8, 12, [
      ".oowwwwwwo.",
      "oowwwwwwwod",
      "oowwwwwwwod",
      "oowwwwwwoDd".replace("D", "d"),
      "dowwwwwoodd",
      "ddowwswoddd",
      "..ww...ww..",
      "..ss...ss.."
    ], pal);
    // 堂々とした頭部とぴんとした三角耳（左右対称）
    art(8, 3, [
      ".O.......O.",
      "OpO.....OpO",
      "oOOoooooOOo",
      "oOOoooooOOo",
      "oowwoowwooo",
      "oowwwwwwwwo",
      ".wwwwwwwww.",
      ".swwwwwwws.",
      "..sswwwss.."
    ], pal);
    // 胸のふくらみ呼吸
    if (breath) {
      px(10, 12, pal.w); px(16, 12, pal.w);
    }
    // 右耳のぴくり
    if (twitch) {
      px(17, 2, pal.O);
    }
    // 額の白い眉斑
    px(11, 6, pal.w); px(15, 6, pal.w);
    // 優しい左右対称の瞳
    if (blink) {
      px(11, 7, pal.n); px(15, 7, pal.n);
    } else {
      px(10, 7, pal.n); px(11, 7, pal.e);
      px(15, 7, pal.n); px(16, 7, pal.e);
    }
    // 中央の鼻と口元
    px(13, 8, pal.n);
    px(12, 9, pal.s); px(13, 9, pal.n); px(14, 9, pal.s);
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
return ani_akita_dog_8bit;
},
function(){
const ani_dalmatian_dog_8bit = (() => {
  // ダルメシアン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1d2b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    w: "#ffffff", s: "#ccd4e6",
    b: "#232638",
    r: "#e02b3c", R: "#a31627", y: "#ffd447",
    n: "#1b1c26"
  };

  function scene(f) {
    const step = Math.floor(f / 6) % 4;
    const wag = Math.round(Math.sin(f * Math.PI * 2 / 12) * 1.1);
    const bob = step % 2 === 1 ? 1 : 0;
    const blink = f >= 38 && f <= 40;
    // 長い尻尾を元気に左右へ振る
    px(5, 11, pal.w);
    px(4, 10 - (wag > 0 ? 1 : 0), pal.b);
    px(3, 8 - wag, pal.w);
    px(3, 7 - wag, pal.b);
    px(4, 6 - wag, pal.w);
    // 胴体（白＋黒の水玉模様）
    art(6, 11 - bob, [
      "wbwwwbwwrR",
      "wwwwwwbwrR",
      "wwbwwwwwwy",
      "wswbwwwwss",
      ".ss....ss."
    ], pal);
    // 軽やかな足踏み（4本の脚）
    const l1 = step === 0 ? 1 : 0;
    const l2 = step === 2 ? 1 : 0;
    const l3 = step === 1 ? 1 : 0;
    const l4 = step === 3 ? 1 : 0;
    px(7, 16 - l1, pal.w); px(7, 17 - l1, pal.b); px(7, 18 - l1, pal.w); px(8, 18 - l1, pal.s);
    px(9, 16 - l3, pal.s); px(9, 17 - l3, pal.w); px(9, 18 - l3, pal.s);
    px(13, 16 - l2, pal.w); px(13, 17 - l2, pal.b); px(13, 18 - l2, pal.w); px(14, 18 - l2, pal.s);
    px(15, 16 - l4, pal.s); px(15, 17 - l4, pal.w); px(15, 18 - l4, pal.s);
    // 頭部（右向き・垂れ耳は黒・すっきり横顔）
    art(12, 4 - bob, [
      ".wwbw...",
      "wbbwwww.",
      "wbbwwbwn",
      "wbbwwwww",
      ".wssss..",
      ".wrRrr..",
      "..wwy..."
    ], pal);
    px(17, 6 - bob, pal.w);
    if (blink) {
      px(16, 6 - bob, pal.s);
    } else {
      px(16, 6 - bob, pal.b);
    }
    // 金タグの小さなきらめき
    if (f % 24 >= 8 && f % 24 <= 11) {
      dot(16, 12 - bob, "#fff2ad");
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
return ani_dalmatian_dog_8bit;
},
function(){
const ani_pug_dog_8bit = (() => {
  // パグ犬　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24191c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    f: "#e8c494", F: "#f7e0c2", s: "#bd905e", d: "#966d42",
    m: "#423638", M: "#292023",
    t: "#f56888", T: "#cc4265", e: "#ffffff"
  };

  function scene(f) {
    const tilt = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.9);
    const breath = f % 24 < 12 ? 0 : 1;
    const blink = f >= 22 && f <= 24;
    const wag = f % 16 < 8 ? 0 : 1;
    // くるんと巻いた尻尾（左）
    px(5, 14 - wag, pal.f);
    px(4, 15 - wag, pal.s);
    px(5, 16, pal.s);
    px(6, 15, pal.f);
    // ぽってり座る体と前足（接地）
    art(6, 13, [
      ".fFFfFFfFFf.",
      "ffFFfFFfFFfs",
      "fffFFssFFsss",
      "fs.ff..ff.ds",
      "ds.ff..ff.ds",
      "...ss..ss...",
      "...ds..ds..."
    ], pal);
    if (breath) {
      px(10, 13, pal.F); px(13, 13, pal.F);
    }
    // しわのある黒い顔と垂れ耳（首をちょこんと傾げる）
    art(6 + tilt, 5, [
      ".mmfFFfFFmm.",
      "mmFFsmmsFFmm",
      "mmFmmffmmFmm",
      "mFmmMMMMmmFm",
      ".fMMMMMMMMf.",
      ".fMMmmmmMMf.",
      "..fsMttMsf..",
      "...ssssss..."
    ], pal);
    // くりっとした大きな瞳
    if (blink) {
      px(8 + tilt, 8, pal.M); px(9 + tilt, 8, pal.M);
      px(14 + tilt, 8, pal.M); px(15 + tilt, 8, pal.M);
    } else {
      px(8 + tilt, 8, pal.M); px(9 + tilt, 8, pal.e);
      px(8 + tilt, 9, pal.M); px(9 + tilt, 9, pal.M);
      px(14 + tilt, 8, pal.M); px(15 + tilt, 8, pal.e);
      px(14 + tilt, 9, pal.M); px(15 + tilt, 9, pal.M);
    }
    // 舌のちょこっと弾み
    if (breath) {
      px(11 + tilt, 12, pal.t);
      px(12 + tilt, 12, pal.T);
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
return ani_pug_dog_8bit;
}
]);
