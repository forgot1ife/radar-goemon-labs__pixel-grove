window.pixelBatch("7851-8bit",[
function(){
const diving_weight_belt_8bit = (() => {
  // 素潜り用ウェイトベルト　12fps・48コマ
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
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const off = x => Math.round(Math.sin(x * 0.36 - f * Math.PI / 24) * 1.4);
    for (let x = 5; x <= 20; x++) {
      const y = 11 + off(x);
      rect(x, y, 1, 4, "#5c5480");
      px(x, y, "#a098c4");
    }
    // 銀のバックル
    const b = off(3);
    art(2, 9 + b, [
      "WWWs",
      "Wkks",
      "Wkkk",
      "Wkkk",
      "Wkks",
      "Wsss",
      "ssss"
    ], { W: "#f4faff", s: "#8b9ab8", k: "#3b3550" });
    px(3, 12 + b, "#dce8f8"); px(4, 12 + b, "#dce8f8");
    // 青いおもり4個
    for (let n = 0; n < 4; n++) {
      const x = 6 + n * 4, y = 9 + off(x + 1);
      art(x, y, [
        "lld",
        "lbd",
        "bbd",
        "bbd",
        "bbd",
        "bbd",
        "ddn"
      ], { l: "#8ee6ff", b: "#1e95f0", d: "#1560c4", n: "#123a86" });
      if ((f + 48 - n * 6) % 48 < 8) { px(x, y + 2, "#ffffff"); px(x, y + 3, "#d8f6ff"); }
    }
    // 泡
    [[5, 0], [13, 17], [19, 33]].forEach(([x, s]) => {
      const t = (f + s) % 48;
      if (t < 30) dot(x + Math.round(Math.sin(t / 4)), 6 - Math.floor(t / 7), "#3d9fe0");
    });
    dot(9, 19 - ((f >> 3) % 2), "#3d9fe0");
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
return diving_weight_belt_8bit;
},
function(){
const thai_chut_thai_sash_8bit = (() => {
  // タイの金織サバイ　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const pal = { p: "#8a35c8", P: "#b45cf0", d: "#561a8c", g: "#ffc928", G: "#fff2a0", o: "#b9780f" };
    // 背中へ垂れる布
    for (let y = 5; y <= 18; y++) {
      const dx = Math.round(Math.sin(y * 0.45 - f * Math.PI / 24) * (y - 5) / 13);
      const row = y >= 17 ? "gGgo" : y === 15 ? "gggo" : y === 16 ? "pPpd" : y % 4 === 1 ? "pgpd" : "pppd";
      art(16 + dx, y, [row], pal);
    }
    [16, 18].forEach(x => {
      const dx = Math.round(Math.sin(19 * 0.45 - f * Math.PI / 24));
      px(x + dx, 19, pal.g); px(x + dx, 20, pal.o);
    });
    // 肩から斜めに流れる帯
    for (let y = 3; y <= 17; y++) {
      const wave = Math.round(Math.sin(y * 0.55 - f * Math.PI / 24) * 0.7 * Math.min(1, (y - 3) / 6));
      const x = 13 - Math.round((y - 3) * 0.7) + wave;
      const shine = (y * 2 + 96 - f) % 48 < 6;
      rect(x, y, 7, 1, shine ? pal.P : pal.p);
      px(x, y, pal.g);
      px(x + 6, y, pal.o);
      px(x + 5, y, pal.d);
      const k = y % 4;
      if (k === 1) px(x + 3, y, shine ? pal.G : pal.g);
      if (k === 0 || k === 2) { px(x + 2, y, pal.g); px(x + 4, y, pal.g); }
      if (shine) px(x + 1, y, pal.G);
      if (y === 17) {
        rect(x, 17, 7, 1, pal.g);
        for (let i = 0; i < 7; i += 2) { px(x + i, 18, pal.g); px(x + i, 19, pal.o); }
      }
    }
    // 肩の留め飾り
    art(14, 2, [
      ".gg.",
      "gGGg",
      "gGgo",
      ".oo."
    ], pal);
    spark(9, 9, (f + 44) % 48);
    spark(5, 14, (f + 20) % 48);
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
return thai_chut_thai_sash_8bit;
},
function(){
const pineapple_mint_cooler_8bit = (() => {
  // パイナップルミントクーラー　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // ストロー
    line(14, 8, 17, 2, "#f0486a");
    line(15, 8, 18, 2, "#c01e50");
    // グラス
    for (let y = 8; y <= 20; y++) {
      const inset = y >= 17 ? 1 : 0;
      const x = 6 + inset, w = 13 - inset * 2;
      rect(x, y, w, 1, y < 10 ? "#cdeeff" : y >= 19 ? "#8fc8ec" : "#ffe86a");
      px(x, y, "#e8fbff");
      px(x + w - 1, y, "#7ab4e0");
      if (y >= 10 && y < 19) px(x + w - 2, y, "#f2c22c");
    }
    rect(8, 10, 10, 1, "#fff6b0");
    // 氷
    [[8, 11, 0], [12, 13, 16], [9, 15, 32]].forEach(([x, y, s]) => {
      const b = Math.round(Math.sin((f + s) * Math.PI / 24));
      art(x, y + b, ["WWc", "Wyc", "ccc"], { W: "#ffffff", c: "#bfeaff", y: "#fff3a8" });
    });
    // 気泡
    [[15, 0], [11, 13], [16, 27], [13, 36]].forEach(([x, s]) => {
      const t = (f + s) % 24;
      px(x, 18 - Math.floor(t / 3), "#fffef0");
    });
    // ミント
    const m = Math.round(Math.sin(f * Math.PI / 24) * 0.6);
    art(12, 3 + m, [
      "..gG....",
      ".gGGg.gG",
      ".gGdggGG",
      "..ggdGdg",
      "...gdgg."
    ], { g: "#2fb84a", G: "#7ee868", d: "#127038" });
    // 輪切りパイン
    oval(7, 8, 5.2, 5.2, "#d88a10");
    oval(7, 8, 4.3, 4.3, "#ffd21e");
    oval(7, 8, 2.6, 2.6, "#ffe866");
    [[7, 5], [7, 11], [4, 8], [10, 8], [5, 6], [9, 10], [9, 6], [5, 10]].forEach(([x, y]) => px(x, y, "#f0a818"));
    rect(7, 7, 1, 3, "#c87808"); rect(6, 8, 3, 1, "#c87808");
    spark(4, 5, (f + 40) % 48);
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
return pineapple_mint_cooler_8bit;
},
function(){
const brass_sundial_ring_charm_8bit = (() => {
  // 真鍮の日時計リング　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    // 吊り輪
    oval(11 + sway, 4, 2.6, 2.6, "#e0a21c");
    px(10 + sway, 2, "#fff0a0"); px(9 + sway, 3, "#fff0a0");
    for (let y = 3; y <= 5; y++) for (let x = 10; x <= 12; x++) g[y * S + x + sway] = "";
    rect(10, 6, 3, 2, "#b87812");
    px(10, 6, "#ffd850");
    // リング本体
    for (let y = 6; y <= 20; y++) {
      for (let x = 3; x <= 19; x++) {
        const d = Math.hypot(x - 11, y - 13);
        if (d > 7.6 || d < 4.2) continue;
        const lit = (x - 11) + (y - 13);
        let c = lit < -5 ? "#ffe56a" : lit > 5 ? "#9c5e0c" : "#e8aa20";
        if (d < 5.2) c = lit < 0 ? "#8a520c" : "#ffd040";
        if (d > 6.7 && lit < -3) c = "#fff6b8";
        px(x, y, c);
      }
    }
    // 目盛り
    [[5, 10], [4, 13], [5, 16], [8, 19], [11, 19], [14, 19], [17, 16]].forEach(([x, y]) => px(x, y, "#5c3208"));
    // 小穴と太陽の一筋
    rect(15, 8, 2, 2, "#2a1408");
    const grow = Math.min(1, ((f + 8) % 48) / 14);
    const ex = 15 - 6 * grow, ey = 9 + 6 * grow;
    for (let i = 0; i <= Math.round(6 * grow); i++) px(15 - i, 9 + i, i % 3 === Math.floor(f / 4) % 3 ? "#ffffff" : "#fff27a");
    spark(ex, ey, (f + 48 - 6) % 48);
    for (let i = 0; i < 4; i++) dot(17 + i, 7 - i, (i + Math.floor(f / 4)) % 3 ? "#f0b000" : "#ffd83a");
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
return brass_sundial_ring_charm_8bit;
},
function(){
const glass_seed_beads_vial_8bit = (() => {
  // 虹色シードビーズの小瓶　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const tilt = Math.sin(f * Math.PI / 24) * 1.4;
    const sh = y => Math.round(tilt * (13 - y) / 9);
    const bands = [["#ff4058", "#ff98a0"], ["#ff8c1e", "#ffc870"], ["#ffd820", "#fff490"], ["#38c848", "#a0f088"],
      ["#20c0e0", "#98f0ff"], ["#3868e8", "#90b0ff"], ["#9848d8", "#d898ff"]];
    for (let y = 2; y <= 4; y++) {
      const s = sh(y);
      rect(9 + s, y, 5, 1, y === 2 ? "#e8b870" : "#c08848");
      px(13 + s, y, "#8c5a28");
    }
    for (let y = 5; y <= 20; y++) {
      const s = sh(y), x = y < 7 ? 8 : 6, w = y < 7 ? 7 : 11;
      const inset = y === 20 || y === 7 ? 1 : 0;
      rect(x + s + inset, y, w - inset * 2, 1, "#d8f2ff");
      px(x + s + inset, y, "#ffffff");
      px(x + w - 1 + s - inset, y, "#80b4dc");
      if (y >= 6 && y < 7) rect(x + s, y, w, 1, "#a8d8f4");
      if (y >= 8 && y <= 19) {
        const n = Math.min(6, Math.floor((y - 8) * 7 / 12));
        for (let i = 1; i < w - 1; i++) {
          const hi = (i + y) % 2 === 0;
          px(x + s + i, y, bands[n][hi ? 1 : 0]);
        }
      }
    }
    for (let y = 9; y <= 17; y++) px(7 + sh(y), y, "#ffffff");
    [[10, 9, 0], [13, 13, 12], [9, 17, 24], [14, 18, 36]].forEach(([x, y, s]) => spark(x + sh(y), y, (f + s) % 48));
    // こぼれた粒
    rect(3, 19, 2, 2, "#ff4058"); px(3, 19, "#ffb0b8");
    rect(19, 19, 2, 2, "#3868e8"); px(19, 19, "#b0c8ff");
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
return glass_seed_beads_vial_8bit;
},
function(){
const clavichord_table_keys_8bit = (() => {
  // 卓上クラヴィコード　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 開いた蓋
    rect(3, 3, 17, 7, "#8a4420");
    rect(4, 4, 15, 5, "#e8b860");
    rect(4, 4, 15, 3, "#8ad0e8");
    rect(4, 7, 15, 2, "#58a858");
    art(5, 6, ["..g....", ".ggg...", "ggggg.."], { g: "#3a8048" });
    rect(15, 4, 2, 2, "#fff0a0");
    const c = Math.floor(f / 6) % 14;
    px(8 + c % 10, 5, "#ffffff"); px(9 + c % 10, 5, "#ffffff");
    // 弦の見える胴
    rect(2, 10, 19, 5, "#6a2c18");
    rect(3, 10, 17, 4, "#4c1c10");
    for (let i = 0; i < 4; i++) line(3 + i * 4, 13, 7 + i * 4, 10, "#e0a030");
    const gl = f % 24;
    if (gl < 16) {
      const i = Math.floor(f / 24) % 2 ? 2 : 1;
      const p = gl / 16;
      px(3 + i * 4 + Math.round(4 * p), 13 - Math.round(3 * p), "#ffffff");
      px(2 + i * 4 + Math.round(4 * p), 13 - Math.round(3 * p), "#fff27a");
    }
    // 鍵盤
    rect(2, 14, 19, 5, "#a85828");
    rect(3, 14, 17, 4, "#fffaf0");
    for (let x = 4; x < 20; x += 2) px(x, 17, "#b8b0c8");
    for (let x = 4; x < 19; x += 2) if (x !== 8 && x !== 14) rect(x, 14, 1, 2, "#33223e");
    [[3, 4], [9, 16], [15, 28], [11, 40]].forEach(([x, s]) => {
      const t = (f + 48 - s) % 48;
      if (t < 9) {
        px(x, 14, "#6a2c18");
        rect(x, 16, 1, 2, "#8ec8ff");
        px(x, 18, "#fffaf0");
        dot(x + 1, 9 - Math.floor(t / 3), "#ffd21e");
      }
    });
    rect(2, 18, 19, 1, "#7a3818");
    rect(3, 19, 2, 2, "#6a2c18");
    rect(18, 19, 2, 2, "#6a2c18");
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
return clavichord_table_keys_8bit;
},
function(){
const food_brioche_a_tete_8bit = (() => {
  // ブリオッシュ・ア・テット　12fps・48コマ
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
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 波型の下部
    for (let y = 14; y <= 20; y++) {
      const t = y - 14, x0 = 3 + Math.floor(t / 2), x1 = 19 - Math.floor(t / 2);
      for (let x = x0; x <= x1; x++) {
        const k = (x + 1) % 3;
        px(x, y, k === 0 ? "#a85410" : k === 1 ? "#f0a030" : "#d07a18");
      }
    }
    // ふくらんだ胴
    oval(11, 13, 8.6, 3.6, "#b86010");
    oval(11, 12.4, 8, 3, "#e89020");
    oval(10, 11.6, 5.5, 2, "#ffb838");
    // 頭の小玉
    oval(11, 8, 4.2, 3.8, "#7a3808");
    oval(11, 7.6, 3.6, 3.2, "#d87c18");
    oval(10.2, 6.8, 2.3, 1.8, "#ffb838");
    const s = f % 48;
    px(9, 6, "#fff2b0"); px(10, 6, "#fff2b0");
    if (s < 24) { px(5 + Math.floor(s / 2), 11, "#fff2b0"); px(6 + Math.floor(s / 2), 11, "#ffe070"); }
    else { px(8, 12, "#fff2b0"); px(9, 11, "#ffe070"); }
    // 湯気
    [[4, 0], [18, 3]].forEach(([x, seed]) => {
      for (let k = 0; k < 7; k++) {
        if ((k - Math.floor(f / 3) + seed + 96) % 8 >= 5) continue;
        dot(x + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed)), 9 - k, "#9a8cb8");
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
return food_brioche_a_tete_8bit;
},
function(){
const firefly_glowing_abdomen_8bit = (() => {
  // ホタルの発光腹部　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const glow = (1 + Math.cos(f * Math.PI / 24)) / 2;
    const lv = Math.min(3, Math.floor(glow * 4));
    const base = ["#a8c838", "#c8ec30", "#e4ff48", "#f8ff70"][lv];
    const core = ["#d8f070", "#f0ff90", "#fcffc0", "#ffffff"][lv];
    const edge = ["#688818", "#80a818", "#98cc18", "#b4e820"][lv];
    // 脚
    const leg = Math.round(Math.sin(f * Math.PI / 12));
    line(7, 9, 3, 13 + leg, "#7c6c98");
    line(9, 11, 6 - leg, 17, "#7c6c98");
    px(5 - leg, 18, "#7c6c98"); px(2, 14 + leg, "#7c6c98");
    // 黒い体節
    oval(6, 5.5, 3.4, 3.2, "#40305c");
    px(5, 3, "#9888bc"); px(6, 3, "#9888bc"); px(4, 4, "#9888bc");
    oval(9.2, 8.6, 3.8, 3.6, "#342450");
    px(9, 6, "#8c78b0"); px(10, 6, "#8c78b0"); px(11, 7, "#8c78b0");
    // 翅の端
    line(10, 4, 17, 8, "#6c5894");
    line(10, 5, 17, 9, "#a898c8");
    // 発光する節
    const sw = glow > 0.6 ? 0.4 : 0;
    [[11.5, 11.5, 3.9], [14, 14.3, 3.9], [16.3, 16.8, 3.2]].forEach(([x, y, r]) => {
      oval(x, y, r + sw, r - 0.3 + sw, edge);
      oval(x - 0.3, y - 0.5, r - 0.9 + sw, r - 1.4 + sw, base);
      oval(x - 0.8, y - 1, 1.3, 0.8, core);
    });
    const ring = [[19, 11], [20, 15], [8, 17], [11, 19], [18, 9], [6, 15]];
    ring.forEach(([x, y], i) => {
      if (glow > 0.25 + i * 0.11) dot(x, y, "#b8d818");
    });
    spark(19, 5, (f + 44) % 48);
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
return firefly_glowing_abdomen_8bit;
},
function(){
const moxa_burner_box_8bit = (() => {
  // 白木の箱灸　12fps・48コマ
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
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 天板
    rect(5, 9, 13, 1, "#fff0c8");
    rect(4, 10, 15, 3, "#f4d498");
    rect(3, 12, 17, 1, "#fff0c8");
    [6, 10, 14].forEach((x, i) => {
      rect(x, 10, 3, 2, "#6a3c1c");
      px(x + 1, 11, (f + i * 8) % 24 < 12 ? "#ff7828" : "#ffc040");
    });
    // 側面
    rect(3, 13, 17, 5, "#dca860");
    rect(3, 13, 1, 5, "#f4d498");
    rect(18, 13, 2, 5, "#b47c3c");
    line(5, 15, 8, 15, "#c08c48"); line(14, 16, 17, 16, "#c08c48");
    rect(10, 14, 3, 3, "#fff8e8");
    rect(11, 14, 1, 3, "#d83838"); rect(10, 15, 3, 1, "#d83838");
    // 真鍮の金網
    for (let x = 3; x <= 19; x++) {
      for (let y = 18; y <= 20; y++) px(x, y, y === 18 ? "#f8cc48" : (x + y) % 2 ? "#e0a828" : "#6a4410");
    }
    // 温煙
    [[7, 0], [11, 3], [15, 6]].forEach(([x, seed]) => {
      for (let k = 0; k < 7; k++) {
        if ((k - Math.floor(f / 3) + seed + 96) % 8 >= 6) continue;
        const xx = x + Math.round(Math.sin(k * 0.95 - f * Math.PI / 12 + seed) * 1.1);
        dot(xx, 8 - k, k > 3 ? "#b8b0d0" : "#9084b0");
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
return moxa_burner_box_8bit;
},
function(){
const person_harbor_pilot_8bit = (() => {
  // 港の水先案内人　12fps・48コマ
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
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const wave = Math.sin(f * Math.PI / 12);
    // 長靴
    rect(4, 19, 3, 2, "#3a4670"); rect(9, 19, 3, 2, "#3a4670");
    // 黄色い雨合羽
    const hem = Math.round(Math.sin(f * Math.PI / 24) * 0.8);
    for (let y = 11; y <= 18; y++) {
      const x0 = y < 13 ? 4 : 3 + (y < 16 ? 0 : Math.min(0, hem));
      const x1 = y < 13 ? 11 : y < 16 ? 12 : 13 + Math.max(0, hem);
      rect(x0, y, x1 - x0 + 1, 1, "#ffd01e");
      px(x0, y, "#fff078");
      px(x1, y, "#d08c08");
      px(x1 - 1, y, "#eaaa10");
    }
    line(8, 16, 8, 18, "#b87808");
    // 左手と、旗を持つ右腕
    px(2, 16, "#ffc8a0"); px(2, 17, "#ffc8a0");
    line(11, 12, 14, 11, "#ffd01e"); line(11, 13, 14, 12, "#eaaa10");
    // 双眼鏡
    px(5, 11, "#3a2a30"); px(10, 11, "#3a2a30");
    art(5, 12, ["kk..kk", "bbkkbb", "bb..bb"], { k: "#2a2438", b: "#5c70a0" });
    px(5, 13, "#a8e0ff"); px(9, 13, "#a8e0ff");
    // 顔
    rect(4, 6, 8, 5, "#ffd0a8");
    rect(3, 6, 1, 3, "#8a4820"); rect(12, 6, 1, 3, "#8a4820");
    px(4, 6, "#8a4820"); px(11, 6, "#8a4820");
    const blink = f >= 30 && f < 33;
    [6, 9].forEach(x => {
      if (!blink) px(x, 7, "#2a1a28");
      px(x, 8, "#2a1a28");
    });
    px(4, 9, "#ff9090"); px(11, 9, "#ff9090");
    rect(7, 10, 2, 1, "#c04848");
    // 白い制帽
    art(3, 2, [
      "..WWWWWW..",
      ".WWWWWWWs.",
      "WWWWWWWWss",
      ".nnnggnnn.",
      ".kkkkkkkk."
    ], { W: "#ffffff", s: "#b8c4e0", n: "#243470", g: "#ffc828", k: "#101838" });
    // 大きく振る赤い手旗
    const lean = Math.round(wave);
    line(15, 12, 15 + lean, 4, "#c08848");
    for (let i = 0; i < 5; i++) {
      const x = 16 + i;
      const dy = Math.round(Math.sin(f * Math.PI / 6 - i * 1.3) * Math.min(1, i * 0.4));
      const h = i < 3 ? 5 : 4;
      rect(x + Math.min(0, lean), 4 + dy, 1, h, i === 1 ? "#ff6858" : "#ee2838");
      px(x + Math.min(0, lean), 3 + h + dy, "#b8142c");
    }
    rect(14, 11, 2, 2, "#ffc8a0");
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
return person_harbor_pilot_8bit;
}
]);
