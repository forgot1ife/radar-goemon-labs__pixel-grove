window.pixelBatch("9651-8bit",[
function(){
const mat_wheat_sheaf_8bit = (() => {
  // 黄金の麦束　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const EAR = [".h.", "hyo", "yoy", "hyo", "yoy", ".o."];
  const FAN = [
    "..yohyoyo..",
    "..yohyoyo..",
    ".yoyhoyhyo.",
    ".yo.yoy.yo.",
    "yo..yo...yo"
  ];
  const GOLD = { h: "#fff29a", y: "#f8c41c", o: "#b87608" };

  function scene(f) {
    // 穂（奥から手前の順に重ねる）
    const ears = [[3, 8], [17, 8], [5, 4], [15, 4], [10, 3], [7, 7], [13, 7]];
    ears.forEach(([x, y], i) => {
      const dx = Math.round(Math.sin(f * Math.PI / 12 - x * 0.35));
      // 茎
      for (let sy = y + 6; sy <= 13; sy++) {
        const t = (sy - y - 5) / (14 - y - 5);
        px(Math.round((x + 1) + (11 - x - 1) * t * 0.75), sy, i % 2 ? "#d89c14" : "#a86c08");
      }
      EAR.forEach((row, j) => {
        const ox = j < 3 ? dx : 0;
        for (let k = 0; k < 3; k++) {
          if (row[k] === ".") continue;
          px(x + k + ox, y + j, GOLD[row[k]]);
          // 手前の穂の輪郭線
          if (i >= 4) {
            const left = x + ox - 1, right = x + ox + 3;
            if (k === 0 && g[(y + j) * S + left]) px(left, y + j, "#7a4406");
            if (k === 2 && g[(y + j) * S + right]) px(right, y + j, "#7a4406");
          }
        }
      });
      // 長いひげ
      if (y < 6) {
        dot(x + 1 + dx, y - 1, "#c48a10");
        dot(x + 1 + dx + (x < 10 ? -1 : x > 10 ? 1 : dx), y - 2, "#c48a10");
      }
    });
    art(6, 16, FAN, GOLD);
    // 赤い結び紐
    art(8, 14, ["RRRRRRR", "rrrRrrr"], { R: "#f03c3c", r: "#a81428" });
    art(7, 16, [".RR.", "Rr.."], { R: "#f03c3c", r: "#a81428" });
    art(11, 16, ["RR.", ".rR"], { R: "#f03c3c", r: "#a81428" });
    px(10, 14, "#ff8a80"); px(11, 14, "#ff8a80");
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
return mat_wheat_sheaf_8bit;
},
function(){
const mat_glass_pane_blue_8bit = (() => {
  // 透明ガラス板　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  function scene(f) {
    // 板の厚み（上面と右側面）
    for (let d = 1; d <= 3; d++) {
      for (let x = 2; x <= 17; x++) px(x + d, 5 - d, d === 3 ? "#eafcff" : "#9cdcf2");
      for (let y = 5; y <= 20; y++) px(17 + d, y - d, d === 3 ? "#58aed4" : "#2e7cae");
    }
    // 面取りした正面
    const p = 6 + Math.floor(f * 0.8);
    for (let y = 5; y <= 20; y++) {
      for (let x = 2; x <= 17; x++) {
        let c;
        if (y === 5 || x === 2) c = "#f2feff";
        else if (y === 20 || x === 17) c = "#3e98c4";
        else if (y === 6 || x === 3) c = "#c8f2ff";
        else if (y === 19 || x === 16) c = "#6cc4e6";
        else {
          c = x + y < 24 ? "#ace6fa" : "#90d8f2";
          const v = x + y - p;
          if (v === 0 || v === 1 || v === 2) c = "#ffffff";
          else if (v === -3) c = "#e4faff";
        }
        px(x, y, c);
      }
    }
    // 隅の固定した映り込み
    px(5, 8, "#ffffff"); px(6, 8, "#ffffff"); px(5, 9, "#ffffff");
    px(14, 17, "#e4faff"); px(13, 18, "#e4faff");
    if (f >= 32 && f < 44) {
      px(17, 5, "#ffffff");
      if (f >= 35 && f < 41) { dot(16, 5, "#ffffff"); dot(18, 5, "#ffffff"); dot(17, 4, "#ffffff"); dot(17, 6, "#ffffff"); }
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
return mat_glass_pane_blue_8bit;
},
function(){
const inst_acoustic_banjo_8bit = (() => {
  // 丸胴のバンジョー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const NOTE = [".nn", ".n.", "nn.", "nn."];
  function note(x, y, c) {
    NOTE.forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === "n") dot(x + i, y + j, c); });
  }

  function scene(f) {
    const t = f % 12, hit = t < 4;
    // 丸い胴：木の縁・金属の輪・白い皮
    for (let y = 8; y <= 20; y++) {
      for (let x = 2; x <= 14; x++) {
        const dx = x - 8, dy = y - 14, r = Math.sqrt(dx * dx + dy * dy);
        if (r > 6.4) continue;
        const lit = dx + dy < 0;
        px(x, y, r > 5.2 ? (lit ? "#e09c50" : "#8c4a20") : r > 4.2 ? (lit ? "#eef2ff" : "#8a92b4") : dx + dy < 3 ? "#fffaf0" : "#e6dcc8");
      }
    }
    // 棹
    for (let y = 3; y <= 11; y++) {
      for (let x = 11; x <= 19; x++) {
        const s = x + y, d = x - y;
        if (s < 21 || s > 23 || d < 1 || d > 15) continue;
        px(x, y, s === 21 ? "#eeae5c" : s === 22 ? (d % 4 === 1 ? "#a89060" : "#fff0c8") : "#9a5426");
      }
    }
    // 糸巻き部分
    art(17, 2, ["..hb", ".hhb", "hhb.", "bb.."], { h: "#c87c3c", b: "#6a3418" });
    px(17, 2, "#e4eaf8"); px(20, 5, "#e4eaf8");
    // 弦と駒
    for (let x = 6; x <= 11; x++) {
      const wob = hit && x > 7 && x < 11 ? (t % 2 ? 1 : -1) : 0;
      px(x, 22 - x + wob, "#6c7496");
    }
    px(5, 15, "#6a3418"); px(6, 16, "#6a3418"); px(7, 17, "#6a3418");
    if (hit) { px(10, 15, "#ffd23c"); px(11, 16, "#ffd23c"); }
    // 弾む音符
    const hop = p => Math.round(Math.abs(Math.sin(p * Math.PI / 12)) * 2);
    if (f < 36) note(3, 3 - hop(f), "#1c7ce0");
    if (f >= 12) note(9, 3 - hop(f + 6), "#e8487c");
    if (t >= 1 && t < 7) { dot(19, 13, "#f0a000"); dot(20, 12, "#f0a000"); dot(19, 17, "#f0a000"); dot(20, 18, "#f0a000"); }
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
return inst_acoustic_banjo_8bit;
},
function(){
const inst_wood_castanets_8bit = (() => {
  // 赤青カスタネット　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const SHELL = [
    ".....hhhhhhh.....",
    "..hhhRRRRRRRRR...",
    ".hWWRRRRRRRRRRRr.",
    "hRRRRRRRRRRRRRRrr",
    ".rrRRRRRRRRRRrrr.",
    "....ddddddddd...."
  ];
  const RED = { h: "#ff8a7c", R: "#e8323c", r: "#ac1830", d: "#84102a", W: "#ffe4e0" };
  const BLUE = { h: "#80b8ff", R: "#2c68e0", r: "#1a44a8", d: "#122c7c", W: "#e4f0ff" };

  function scene(f) {
    const t = (f + 8) % 24;
    const open = Math.round(5.4 * Math.pow(Math.sin(t * Math.PI / 24), 0.8));
    art(3, 14, SHELL, BLUE);
    // 開くと内側のくぼみが見える
    if (open >= 2) art(8, 15, ["ddddddd", ".ddddd."], BLUE);
    SHELL.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round(open * i / 16);
        px(3 + i, 8 + j - lift, RED[row[i]]);
      }
    });
    // 左の白いゴム紐
    const top = 10 - Math.round(open * 1 / 16);
    for (let y = top; y <= 16; y++) px(y === top || y === 16 ? 3 : 2, y, y % 2 ? "#ffffff" : "#ccd6f0");
    px(4, top, "#ffffff"); px(4, 16, "#ffffff");
    px(6, 10 - Math.round(open * 3 / 16), "#ffffff");
    px(7, 10 - Math.round(open * 4 / 16), "#ccd6f0");
    // カチッと鳴る瞬間
    if (t < 4) {
      const o = t < 2 ? 0 : 1;
      dot(21, 12 - o, "#f08c00"); dot(20, 13, "#ffc020");
      dot(21, 16 + o, "#f08c00"); dot(20, 15, "#ffc020");
      dot(21, 14, "#ffc020");
    }
    // 音の粒
    if (t >= 6 && t < 18) {
      const y = 6 - Math.floor((t - 6) / 3);
      const x = f < 24 ? 4 : 7;
      dot(x, y, "#8a40d8"); dot(x, y - 1, "#8a40d8"); dot(x, y - 2, "#8a40d8"); dot(x - 1, y, "#8a40d8"); dot(x + 1, y - 2, "#8a40d8");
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
return inst_wood_castanets_8bit;
},
function(){
const inst_silver_bell_hand_8bit = (() => {
  // 金のハンドベル　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const BELL = [
    "..DDD..",
    ".DhDDD.",
    "..DhD..",
    "..DhD..",
    "..DhD..",
    ".ggggg.",
    "....YWYYo....",
    "...YWYYYYo...",
    "..YWYYYYYYo..",
    "..YWYYYYYoo..",
    "..YWYYYYYoo..",
    "..YWYYYYYoo..",
    ".YWYYYYYYYoo.",
    ".YWYYYYYYYoo.",
    "YWYYYYYYYYYoo",
    "HHHHHHHHHHHHH",
    "ooooooooooooo"
  ];
  const PAL = { D: "#4a3c68", h: "#9a88c4", g: "#c8860c", Y: "#ffc820", W: "#fff8c0", o: "#c47c08", H: "#ffee78" };

  function scene(f) {
    const s = Math.sin(f * Math.PI / 12);
    const off = y => Math.round(s * 1.8 * (y - 3) / 16);
    // 舌（打ち子）は少し遅れて揺れる
    const c = Math.round(Math.sin(f * Math.PI / 12 - 0.9) * 2.2);
    px(10 + c, 19, "#a8660a"); px(11 + c, 19, "#e09c18"); px(12 + c, 19, "#a8660a"); px(11 + c, 20, "#a8660a");
    BELL.forEach((row, j) => {
      const x0 = 11 - (row.length >> 1), y = 2 + j;
      for (let i = 0; i < row.length; i++) px(x0 + i + off(y), y, PAL[row[i]]);
    });
    // 流れる照り
    const p = f % 24;
    if (p < 14) {
      for (let y = 10; y <= 16; y += 1) {
        const x = 7 + Math.floor(p / 2) + off(y);
        if (y % 3 !== 0) px(x, y, "#fff8c0");
      }
    }
    // 広がる音の輪
    const r = Math.floor((f % 12) / 4);
    const col = r === 2 ? "#ffc830" : "#e08c00";
    const lx = 4 - r, rx = 18 + r;
    dot(lx, 7, col); dot(lx - 1, 8, col); dot(lx - 1, 9, col); dot(lx - 1, 10, col); dot(lx, 11, col);
    dot(rx, 7, col); dot(rx + 1, 8, col); dot(rx + 1, 9, col); dot(rx + 1, 10, col); dot(rx, 11, col);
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
return inst_silver_bell_hand_8bit;
},
function(){
const inst_melodica_blue_8bit = (() => {
  // 青い鍵盤ハーモニカ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const NOTE = [".nn", ".n.", "nn.", "nn."];
  function note(x, y, c) {
    NOTE.forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === "n") dot(x + i, y + j, c); });
  }

  function scene(f) {
    // 吹き口ホース
    const hose = [[3, 10], [3, 9], [3, 8], [3, 7], [3, 6], [4, 5], [5, 5], [6, 4], [7, 4]];
    hose.forEach(([x, y], i) => {
      const c = (i + Math.floor(f / 4)) % 3 === 0 ? "#c4cee8" : "#ffffff";
      px(x, y, c);
      px(x + (i < 5 ? 1 : 0), y + (i < 5 ? 0 : 1), c === "#ffffff" ? "#dce4f6" : "#aab6da");
    });
    px(8, 4, "#3aa8f0"); px(9, 4, "#3aa8f0"); px(10, 4, "#1870c0");
    px(8, 5, "#1870c0"); px(9, 5, "#1870c0");
    // 本体
    for (let y = 11; y <= 19; y++) {
      for (let x = 2; x <= 20; x++) {
        if ((x === 2 || x === 20) && (y === 11 || y === 19)) continue;
        px(x, y, y === 11 ? "#b4ecff" : y === 19 ? "#1868ac" : x === 20 ? "#1c80c8" : "#38b4ee");
      }
    }
    // 鍵盤（左から右へ順に押される）
    const k = Math.floor(f / 4) % 6;
    for (let n = 0; n < 6; n++) {
      const x = 3 + n * 3, on = n === k;
      for (let y = 13; y <= 17; y++) {
        const c = on ? (y === 13 ? "#c88408" : y === 17 ? "#fff08a" : "#ffd830") : y === 17 ? "#ccd4ee" : "#ffffff";
        px(x, y, c); px(x + 1, y, c);
      }
      if (on) { px(x, 18, "#ffd830"); px(x + 1, 18, "#ffd830"); }
      if (n < 5) {
        for (let y = 13; y <= 17; y++) px(x + 2, y, n !== 2 && y <= 15 ? "#2a1c4c" : "#8c96be");
      }
    }
    px(18, 12, "#ffffff"); px(16, 12, "#ff5c78");
    // 昇る音符
    const a = f % 24, b = (f + 12) % 24;
    note(12, 5 - Math.floor(a / 5), "#e8487c");
    note(17, 5 - Math.floor(b / 5), "#2c9c3c");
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
return inst_melodica_blue_8bit;
},
function(){
const inst_cajon_wood_8bit = (() => {
  // 木箱カホン　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  function scene(f) {
    const t = f % 12;
    const d0 = t < 2 ? 1 : 0;
    const top = 7 + d0;
    // 上面と側面
    for (let d = 1; d <= 3; d++) {
      for (let x = 4; x <= 16; x++) px(x + d, top - d, d === 3 ? "#ffe4a8" : "#f8cc7c");
      for (let y = top; y <= 20; y++) px(16 + d, y - d, d === 1 ? "#8a4a1e" : "#aa662c");
    }
    // 打面
    for (let y = top; y <= 20; y++) {
      for (let x = 4; x <= 16; x++) {
        let c = "#e4a250";
        if (y === top || x === 4) c = "#ffd088";
        else if (y === 20 || x === 16) c = "#b86c2c";
        else if ((x === 7 && y < 13) || (x === 13 && y > 13) || (x === 10 && y < 10)) c = "#c8843a";
        px(x, y, c);
      }
    }
    // 丸いサウンドホール
    for (let y = 12; y <= 18; y++) {
      for (let x = 7; x <= 13; x++) {
        const dx = x - 10, dy = y - 15, r = dx * dx + dy * dy;
        if (r <= 11) px(x, y, r > 6 ? (dy > 0 ? "#f8c878" : "#8a4a1e") : dy < 0 ? "#2c1420" : "#4c2420");
      }
    }
    [[5, top + 1], [15, top + 1], [5, 19], [15, 19]].forEach(([x, y]) => px(x, y, "#fff4cc"));
    // たたいた瞬間の光
    if (t < 4) {
      const x = Math.floor(f / 12) % 2 ? 13 : 8, y = 10;
      px(x, y, "#ffffff"); px(x - 1, y, "#fff8c0"); px(x + 1, y, "#fff8c0"); px(x, y - 1, "#fff8c0"); px(x, y + 1, "#fff8c0");
      if (t >= 1 && t < 3) { px(x - 2, y, "#ffffff"); px(x + 2, y, "#ffffff"); }
    }
    // 音の波
    if (t < 9) {
      const far = t >= 4;
      const c = far ? "#f0a840" : "#d86c00";
      const l = far ? 1 : 2;
      dot(l + 1, 11, c); dot(l, 12, c); dot(l, 13, c); dot(l, 14, c); dot(l, 15, c); dot(l + 1, 16, c);
      const r = far ? 21 : 20;
      if (far) { dot(r, 11, c); dot(r, 12, c); dot(r, 13, c); }
      else { dot(21, 6, c); dot(20, 3, c); dot(21, 2, c); }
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
return inst_cajon_wood_8bit;
},
function(){
const inst_ocarina_blue_8bit = (() => {
  // 青いオカリナ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function art(x, y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); }); }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  const MOUTH = [
    "hh...",
    "hbb..",
    ".hbb.",
    "..bbs",
    "...bs"
  ];
  const BLUE = { h: "#c4f4ff", b: "#54c4ee", s: "#2488c4" };

  function scene(f) {
    const by = Math.sin(f * Math.PI / 24) > 0.5 ? -1 : 0;
    // 吹き口
    art(5, 7 + by, MOUTH, BLUE);
    px(5, 7 + by, "#14365e");
    // 丸い胴
    for (let y = 9; y <= 19; y++) {
      for (let x = 4; x <= 20; x++) {
        const nx = (x - 11.6) / 7.8, ny = (y - 14) / 5.4;
        const tail = x >= 18 && x <= 20 && y >= 13 && y <= 15 && !(x === 20 && y !== 14);
        if (nx * nx + ny * ny > 1 && !tail) continue;
        const l = -(nx * 0.5 + ny * 0.85);
        px(x, y + by, l > 0.62 ? "#c4f4ff" : l > 0.12 ? "#76d8f8" : l > -0.45 ? "#40b0e4" : "#1c74ac");
      }
    }
    // 指穴
    [[8, 12], [12, 11], [16, 12], [11, 15], [15, 15]].forEach(([x, y]) => {
      px(x, y + by, "#14365e"); px(x + 1, y + by, "#14365e");
      px(x, y + 1 + by, "#1c5484"); px(x + 1, y + 1 + by, "#14365e");
      px(x + 1, y + 2 + by, "#c4f4ff");
    });
    // 艶
    const gx = 7 + Math.floor((f % 24) / 2);
    if (gx <= 16) { px(gx, 10 + by, "#ffffff"); px(gx + 1, 10 + by, "#ffffff"); }
    // 首掛け紐と玉
    [[4, 15], [3, 16], [3, 17], [3, 18], [4, 19], [5, 20], [6, 20], [7, 20], [8, 19]].forEach(([x, y], i) => {
      px(x, y + (i < 3 ? by : 0), i % 3 === 1 ? "#ff7468" : "#d82c3c");
    });
    px(9, 19, "#ffd840"); px(10, 19, "#d89410"); px(9, 20, "#d89410"); px(10, 20, "#a86c08");
    // 昇る音の光粒
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % 48;
      const x = 6 + Math.floor(p / 4), y = 4 - Math.floor(p / 14) + (Math.floor(p / 6) % 2);
      if (p < 4) { dot(5, 4, "#1c90e0"); continue; }
      dot(x, y, "#1c90e0");
      if (p >= 8 && p < 40) { dot(x + 1, y, "#60ccf8"); dot(x, y - 1, "#60ccf8"); }
      if (p >= 18 && p < 32) { dot(x - 1, y, "#60ccf8"); dot(x, y + 1, "#60ccf8"); }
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
return inst_ocarina_blue_8bit;
},
function(){
const inst_conga_drum_8bit = (() => {
  // 赤いコンガ太鼓　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  // 胴の各段の左右の端
  const BODY = [[7, 16], [6, 17], [5, 18], [5, 18], [5, 18], [5, 18], [6, 17], [6, 17], [7, 16], [7, 16], [8, 15], [8, 15], [8, 15]];

  function scene(f) {
    const t = f % 12, hit = t < 3;
    BODY.forEach(([a, b], j) => {
      const y = 7 + j;
      for (let x = a; x <= b; x++) {
        const u = (x - a) / (b - a);
        px(x, y, u < 0.14 ? "#f4544c" : u < 0.3 ? "#ff9a84" : u < 0.64 ? "#dc2c34" : u < 0.85 ? "#b01a30" : "#800e2a");
      }
    });
    // 金具
    [7, 11, 16].forEach(x => {
      for (let y = 8; y <= 11; y++) px(x, y, y % 2 ? "#eef2ff" : "#b0b8d4");
      px(x, 12, "#6c7496");
    });
    for (let x = 7; x <= 16; x++) px(x, 16, x < 11 ? "#eef2ff" : "#98a0c0");
    for (let x = 8; x <= 15; x++) px(x, 20, x < 11 ? "#c8d0ea" : "#7880a4");
    // 革の打面と枠
    for (let x = 8; x <= 15; x++) { px(x, 2, "#fff6dc"); px(x, 4, "#fff6dc"); }
    for (let x = 7; x <= 16; x++) px(x, 3, "#fff6dc");
    px(7, 4, "#e8d4ac"); px(16, 4, "#e8d4ac");
    for (let x = 6; x <= 17; x++) { px(x, 5, x < 12 ? "#ffffff" : "#b8c0dc"); px(x, 6, x < 12 ? "#a8b0d0" : "#6c7496"); }
    // たたくと打面が沈む
    if (hit) {
      const cx = Math.floor(f / 12) % 2 ? 12 : 10;
      for (let x = cx - 1; x <= cx + 2; x++) px(x, 3, t < 2 ? "#d8bc8c" : "#ecdcb4");
      if (t < 2) { px(cx, 4, "#e8d4ac"); px(cx + 1, 4, "#e8d4ac"); }
      dot(4, 2, "#f08c00"); dot(5, 3, "#ffb818"); dot(3, 4, "#ffb818");
      dot(19, 2, "#f08c00"); dot(18, 3, "#ffb818"); dot(20, 4, "#ffb818");
    } else {
      px(9, 3, "#ffffff"); px(10, 3, "#ffffff");
    }
    // 広がる音波
    if (t >= 1 && t < 10) {
      const far = t >= 5;
      const c = far ? "#f8a040" : "#e86000";
      const l = far ? 1 : 2, r = far ? 21 : 20;
      dot(l + 1, 9, c); dot(l, 10, c); dot(l, 11, c); dot(l, 12, c); dot(l, 13, c); dot(l + 1, 14, c);
      dot(r - 1, 9, c); dot(r, 10, c); dot(r, 11, c); dot(r, 12, c); dot(r, 13, c); dot(r - 1, 14, c);
    }
    // 胴の艶
    const p = f % 24;
    if (p < 7) { px(8, 8 + p, "#ffe4dc"); px(8, 9 + p, "#ffe4dc"); }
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
return inst_conga_drum_8bit;
},
function(){
const inst_metronome_wood_8bit = (() => {
  // 木製メトロノーム　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function px(x, y, c) { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; }
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < S && y < S) post.push([x, y, c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
  }

  function scene(f) {
    // 三角錐の木製ケース
    for (let y = 3; y <= 18; y++) {
      const w = Math.floor((y - 3) * 6 / 15), a = 9 - w, b = 14 + w;
      for (let x = a; x <= b; x++) {
        px(x, y, x <= a + 1 ? "#dc8840" : x >= b - 1 ? "#7c3818" : "#ac5c28");
      }
      // 正面の目盛り板
      if (y >= 5 && y <= 14) {
        for (let x = a + 3; x <= b - 3; x++) px(x, y, x === b - 3 ? "#e4c488" : "#ffecbc");
        if (y % 2 === 1) { px(a + 3, y, "#b4844c"); px(b - 3, y, "#b4844c"); }
      }
    }
    px(10, 2, "#f0a458"); px(11, 2, "#f0a458"); px(12, 2, "#c87430"); px(13, 2, "#c87430");
    for (let x = 3; x <= 20; x++) { px(x, 19, x < 12 ? "#c87430" : "#94491e"); px(x, 20, x < 12 ? "#7c3818" : "#5c2812"); }
    // 左右に往復する振り子
    const sw = Math.sin(f * Math.PI / 12);
    const th = sw * 0.58, dx = Math.sin(th), dy = -Math.cos(th);
    for (let r = 0; r <= 12; r += 0.5) px(Math.round(11.5 + dx * r), Math.round(15 + dy * r), "#525c84");
    // おもり
    const wx = Math.round(11.5 + dx * 8), wy = Math.round(15 + dy * 8);
    px(wx - 1, wy, "#f4f8ff"); px(wx, wy, "#ffffff"); px(wx + 1, wy, "#a8b2d0");
    px(wx - 1, wy + 1, "#c4cce4"); px(wx, wy + 1, "#a8b2d0"); px(wx + 1, wy + 1, "#6c7496");
    // 軸とゼンマイの留め具
    px(11, 15, "#fff08a"); px(12, 15, "#ffc820");
    px(11, 16, "#ffc820"); px(12, 16, "#c8860c");
    px(10, 17, "#4c2010"); px(11, 17, "#4c2010"); px(12, 17, "#4c2010"); px(13, 17, "#4c2010");
    // カチ・コチの合図
    if (Math.abs(sw) > 0.85) {
      const s = sw > 0 ? 1 : -1, x = sw > 0 ? 19 : 4;
      dot(x, 3, "#e88c00"); dot(x + s, 2, "#e88c00"); dot(x, 6, "#ffb828"); dot(x + s, 6, "#ffb828");
    }
    // 小さな音符
    if (f >= 6 && f < 42) {
      const y = 9 - Math.round(Math.abs(Math.sin(f * Math.PI / 12)) * 2);
      dot(3, y, "#1c7ce0"); dot(3, y + 1, "#1c7ce0"); dot(3, y + 2, "#1c7ce0"); dot(2, y + 2, "#1c7ce0"); dot(2, y + 3, "#1c7ce0"); dot(4, y, "#1c7ce0");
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
return inst_metronome_wood_8bit;
}
]);
