window.pixelBatch("8321-8bit",[
function(){
const bg_herb_drying_loft_8bit = (() => {
  // 薬草の屋根裏　12fps・48コマ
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
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  // 三角屋根の板壁
  for (let y = 3; y <= 20; y++) {
    const half = y < 7 ? 3 + (y - 3) * 2 : 9;
    for (let x = 12 - half; x <= 11 + half; x++) {
      let c = x % 4 === 2 ? "#a87448" : "#c89460";
      const d = x - (y - 4) * 0.6;
      if (d > 11 && d < 16) c = x % 4 === 2 ? "#dcb078" : "#f4d498";
      if (y < 7) c = x <= 13 - half || x >= 10 + half ? "#4c2418" : "#7c4c2c";
      px(x, y, c);
    }
  }
  // 天窓
  rect(13, 4, 3, 3, "#bce8ff"); rect(13, 4, 3, 1, "#ffffff"); px(14, 5, "#4c2418"); px(14, 6, "#4c2418");
  // 太い梁
  rect(3, 7, 18, 3, "#8c4c24"); rect(3, 7, 18, 1, "#d89850"); rect(3, 9, 18, 1, "#3c1c10");
  // 床
  rect(3, 19, 18, 2, "#6c3c20"); rect(3, 19, 18, 1, "#a86c3c");
  // 吊るした薬草束（下向き）
  const bundle = (x, flower, light, dark, ph) => {
    const s = Math.round(wave(f, 2, ph) * 0.7);
    px(x + 1, 10, "#3c1c10"); px(x + 2, 10, "#3c1c10");
    art(x, 11, [".GG.", ".yy."], { G: "#2c7c30", y: "#fff0b4" });
    art(x + s, 13, [
      "gGGg",
      "LFFD",
      "FLFF",
      "FFLD",
      "DFFD",
      ".FD."
    ], { g: "#74cc50", G: "#2c7c30", F: flower, L: light, D: dark });
  };
  bundle(4, "#8c50e8", "#d4b0ff", "#54249c", 0);
  bundle(10, "#f8b000", "#fff078", "#b46c00", 2.1);
  bundle(16, "#ec3878", "#ffb0c8", "#98104c", 4.2);
  // 光の中の塵
  [[8, 15, 0], [14, 16, 16], [9, 18, 32]].forEach(([x, y, o]) => {
    const u = (f + o) % 48;
    if (u < 20) dot(x + Math.floor(u / 10), y - Math.floor(u / 8), "#fffbe0");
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
return bg_herb_drying_loft_8bit;
},
function(){
const carnival_ring_bottle_pole_8bit = (() => {
  // 瓶釣り遊び　12fps・48コマ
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
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const t = f % 48;
  const hooked = t >= 24 && t < 44;
  const lift = !hooked ? 0 : t < 28 ? 1 : t < 40 ? 2 : 1;
  // 敷き布
  for (let x = 2; x <= 20; x++) {
    const c = Math.floor((x - 2) / 3) % 2 ? "#ffffff" : "#e8404c";
    px(x, 19, c); px(x, 20, Math.floor((x - 2) / 3) % 2 ? "#c4cce0" : "#a81c38");
  }
  // 寝た緑の瓶（首が左、持ち上がると傾く）
  for (let x = 4; x <= 20; x++) {
    const off = -Math.round(lift * (20 - x) / 14);
    const neck = x < 10, shoulder = x === 10;
    const y0 = neck ? 15 : shoulder ? 14 : 13, y1 = neck ? 16 : shoulder ? 17 : 18;
    for (let y = y0; y <= y1; y++) {
      let c = y === y0 ? "#7ce470" : y === y1 ? "#146c3c" : "#2cac4c";
      if (x >= 13 && x <= 17 && y > 13 && y < 18) c = y === 17 ? "#d8c078" : "#fff0b8";
      px(x, y + off, c);
    }
    if (x === 4) { px(3, 14 + off, "#ffd83c"); px(3, 15 + off, "#ffd83c"); px(3, 16 + off, "#c89414"); px(3, 17 + off, "#c89414"); px(4, 14 + off, "#7ce470"); px(4, 17 + off, "#146c3c"); }
  }
  const lo = -Math.round(lift * 6 / 14);
  px(14, 15 + lo, "#e8404c"); px(15, 15 + lo, "#e8404c"); px(14, 16 + lo, "#e8404c"); px(15, 16 + lo, "#a81c38");
  px(11, 14, "#ffffff"); px(12, 14, "#ffffff");
  // 釣り竿
  line(20, 2, 8, 4, "#bc7c3c"); line(20, 3, 15, 4, "#7c4420");
  rect(18, 2, 3, 2, "#e8404c");
  // 糸と赤い輪
  let rx, ry;
  if (t < 18) { rx = 8 + Math.round(Math.sin(t / 18 * Math.PI * 2) * 3); ry = 9; }
  else if (t < 24) { rx = 8 - Math.round((t - 18) / 3); ry = 9 + Math.round((t - 18) * 0.7); }
  else if (hooked) { rx = 6; ry = 14 - lift; }
  else { rx = 6 + Math.round((t - 44) / 2); ry = 13 - (t - 44); }
  line(8, 5, rx, ry - 2, "#5c5478");
  art(rx - 2, ry - 2, [
    ".RRR.",
    "R...R",
    "R...R",
    ".rrr."
  ], { R: "#ff3d48", r: "#b51a38" });
  if (hooked && t < 36) { glint(3, 9, t - 26, "#f0a000"); glint(12, 9, t - 29, "#f0a000"); }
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
return carnival_ring_bottle_pole_8bit;
},
function(){
const electric_spice_grinder_cup_8bit = (() => {
  // 電動スパイスミル　12fps・48コマ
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
  // 透明ドーム
  for (let y = 2; y <= 12; y++) {
    const half = y < 7 ? Math.round(7 * Math.sqrt(1 - ((7 - y) / 5.6) ** 2)) : 7;
    for (let x = 12 - half; x <= 11 + half; x++) {
      const edge = y === 2 || x === 12 - half || x === 11 + half || (y < 7 && (x === 13 - half || x === 10 + half) && y < 5);
      px(x, y, edge ? "#8cc4ec" : "#e4f6ff");
    }
  }
  line(7, 5, 6, 9, "#ffffff"); px(8, 4, "#ffffff");
  // 舞う粒と粒胡椒
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + f * Math.PI / 12;
    const x = 11.5 + Math.cos(a) * (i % 2 ? 4.4 : 3), y = 7 + Math.sin(a) * (i % 2 ? 2.8 : 1.8);
    if (i % 2) { rect(Math.round(x), Math.round(y), 2, 2, "#d02c38"); px(Math.round(x), Math.round(y), "#ff8c78"); }
    else px(x, y, "#a85c24");
  }
  // 八角
  const s = Math.floor(f / 4) % 2;
  if (s) art(9, 5, ["o.o.o", ".ooo.", "ooyoo", ".ooo.", "o.o.o"], { o: "#8c4418", y: "#f0b050" });
  else art(9, 5, ["..o..", "o.o.o", ".oyo.", "o.o.o", "..o.."], { o: "#8c4418", y: "#f0b050" });
  // 回転刃
  const w = [5, 3, 1, 3][Math.floor(f / 2) % 4];
  rect(12 - w, 11, w * 2, 1, "#8c94b0"); px(12 - w, 10, "#c4cce0"); px(11 + w, 12, "#545c7c");
  rect(11, 10, 2, 3, "#545c7c");
  // 本体
  rect(4, 13, 16, 2, "#f4f8ff");
  rect(4, 15, 16, 6, "#b4bcd4");
  rect(6, 15, 2, 6, "#e4ecfa"); rect(16, 15, 3, 6, "#848ca8");
  rect(4, 20, 16, 1, "#545c7c");
  oval(11.5, 17.5, 2.3, 2, "#e8404c"); px(11, 17, "#ffb0a8");
  px(15, 17, f % 8 < 4 ? "#40f080" : "#1c9850");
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
return electric_spice_grinder_cup_8bit;
},
function(){
const aluminum_safety_cut_ruler_8bit = (() => {
  // 安全アルミ定規　12fps・48コマ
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
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const s = (f % 24) - 2;
  for (let x = 2; x <= 20; x++) {
    const base = Math.round(16 - (x - 2) * 0.55);
    // 目盛り面
    for (let y = base + 1; y <= base + 4; y++) {
      let c = y === base + 1 ? "#8c1430" : y === base + 2 ? "#e82c3c" : y === base + 3 ? "#eef2fa" : "#b8c0d8";
      if (y === base + 4 && x % 2 === 0) c = "#3c3050";
      if (y === base + 3 && x % 4 === 0) c = "#3c3050";
      px(x, y, c);
    }
    // 波形のガード壁
    if (x >= 4 && x <= 18) {
      const h = [3, 4, 4, 3, 2][(x - 4) % 5];
      for (let k = 0; k < h; k++) {
        let c = k === h - 1 ? "#ffa0a0" : k === 0 ? "#c41c34" : "#f04450";
        if (k === h - 1 && Math.abs(x - 2 - s) <= 1) c = "#ffffff";
        else if (k === h - 2 && x - 2 === s) c = "#ffffff";
        px(x, base - k, c);
      }
    } else {
      px(x, base, "#f04450");
    }
  }
  px(3, 18, "#ffd0d0"); px(19, 8, "#400818");
  glint(18, 5, f % 24 - 16);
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
return aluminum_safety_cut_ruler_8bit;
},
function(){
const folding_canvas_camp_cot_8bit = (() => {
  // 帆布の野営ベッド　12fps・48コマ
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
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const sag = Math.round((1 - Math.cos(f / N * Math.PI * 4)) * 0.9);
  // 奥の脚
  line(6, 13, 10, 19, "#6c3c1c"); line(10, 13, 6, 19, "#6c3c1c");
  line(14, 13, 18, 19, "#6c3c1c"); line(18, 13, 14, 19, "#6c3c1c");
  // 帆布（中央がしなる）
  for (let x = 3; x <= 19; x++) {
    const d = Math.round(sag * Math.sin((x - 3) / 16 * Math.PI));
    for (let y = 8 + d; y <= 12 + d; y++) {
      let c = y === 8 + d ? "#fffbe4" : y < 11 + d ? "#f4e4b8" : "#d0b47c";
      if (y === 11 + d && x % 3 === 0) c = "#a88c58";
      px(x, y, c);
    }
  }
  // 枕
  art(3, 5, [".GGGG.", "GggGGG", "GGGGGd", "dddddd"], { G: "#4c9c5c", g: "#8cd47c", d: "#2c6c44" });
  // 木枠
  rect(2, 12, 2, 2, "#e8a84c"); rect(19, 12, 2, 2, "#e8a84c");
  for (let x = 4; x <= 18; x++) {
    const d = Math.round(sag * 0.6 * Math.sin((x - 3) / 16 * Math.PI));
    px(x, 13 + d, "#bc7430");
  }
  // 手前のX脚
  [3, 12].forEach((x) => {
    line(x, 14, x + 6, 20, "#e8a84c"); line(x + 1, 14, x + 7, 20, "#a86428");
    line(x + 7, 14, x + 1, 20, "#e8a84c"); line(x + 6, 14, x, 20, "#a86428");
    rect(x + 3, 16, 2, 2, "#ffd83c"); px(x + 3, 16, "#fff8b0");
  });
  glint(7, 16, f % 24);
  glint(16, 16, (f + 12) % 24);
  glint(20, 12, (f + 6) % 24);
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
return folding_canvas_camp_cot_8bit;
},
function(){
const portable_spectrum_meter_8bit = (() => {
  // 緑の棒グラフが踊る携帯電波解析機　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // アンテナとつまみ
  R(6, 3, 2, 4, "#5a5a74"); R(6, 2, 2, 2, "#8c8ca8");
  R(15, 4, 3, 2, "#6a6a86");
  // 本体と側面グリップ
  R(5, 6, 14, 15, "#31469c");
  R(5, 6, 14, 1, "#6d86e0"); R(5, 7, 1, 13, "#5069c4"); R(18, 7, 1, 14, "#1f2b66");
  R(3, 10, 2, 6, "#414a68"); R(19, 10, 2, 6, "#2c3350");
  // 画面と踊る棒グラフ
  R(6, 8, 12, 8, "#0c2430");
  for (let i = 0; i < 6; i++) {
    const h = 3 + Math.round(2.6 * Math.sin(f / 48 * TAU * 3 - i * 1.15));
    const x = 6 + i * 2 + (i > 2 ? 1 : 0);
    R(x, 15 - h, 1, h + 1, "#25c45a");
    px(x, 15 - h, "#b8ff8c");
  }
  // 操作部
  R(7, 17, 3, 3, "#e8eef8"); px(8, 18, "#8c8ca8");
  px(12, 18, "#ffc53a"); px(14, 18, "#e8eef8"); px(16, 18, f % 16 < 8 ? "#ff5a50" : "#8a2a30");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return portable_spectrum_meter_8bit;
},
function(){
const surgical_skin_marker_8bit = (() => {
  // 術前の印を描く紫の医療ペン　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const drawing = f < 36;
  const dx = drawing ? Math.floor(f / 6) : Math.round(5 * (48 - f) / 12);
  const tx = 4 + dx, ty = drawing ? 14 - (f % 6 > 2 ? 1 : 0) : 13;
  // 定規
  R(3, 18, 18, 3, "#ffe27a"); R(3, 20, 18, 1, "#d9a82c");
  for (let x = 4; x < 20; x += 2) px(x, 18, "#6a4a1c");
  // ペン本体（左下の芯から右上のキャップへ）
  px(tx, ty, "#4a1478"); px(tx + 1, ty - 1, "#8a32d8");
  for (let i = 2; i <= 9; i++) {
    const cap = i >= 7, grip = i <= 3;
    const c = cap ? ["#d494ff", "#a448ec", "#8a32d8", "#6a22b0", "#4a1478"]
      : grip ? ["#c884ff", "#a45ce8", "#7a2cc0", "#55189a", "#4a1478"]
      : ["#ffffff", "#ffffff", "#eef0fa", "#c0c8e0", "#8c96b8"];
    const n = i === 2 ? 3 : 5;
    [[0, -2], [0, -1], [0, 0], [1, 0], [2, 0]].slice(n === 3 ? 1 : 0, n === 3 ? 4 : 5)
      .forEach(([a, b], k) => px(tx + i + a, ty - i + b, c[k + (n === 3 ? 1 : 0)]));
  }
  L(tx + 6, ty - 8, tx + 8, ty - 6, "#4a1478");
  // 空中の破線
  for (let x = 4; x <= 4 + (drawing ? Math.floor(f / 6) : 5); x++) {
    if ((x - 4) % 3 < 2 && (drawing || f < 44)) dot(x, 16, "#7a2cc0");
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return surgical_skin_marker_8bit;
},
function(){
const marquetry_fret_saw_8bit = (() => {
  // 細かな象嵌を切る深い弓型の糸のこ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const dy = Math.round(Math.sin(f / 48 * TAU * 4));
  // 深い青の鋼弓
  R(5, 3 + dy, 12, 2, "#2f7fe0"); R(4, 4 + dy, 2, 13, "#2f7fe0"); R(5, 15 + dy, 12, 2, "#2f7fe0");
  R(5, 3 + dy, 11, 1, "#8ccaff"); R(4, 5 + dy, 1, 11, "#8ccaff"); R(6, 16 + dy, 9, 1, "#1b4a98");
  R(15, 3 + dy, 3, 2, "#e8b84a");
  // 糸のこ刃
  for (let y = 5; y <= 14; y++) px(15, y + dy, (y + Math.floor(f / 3)) % 2 ? "#eef4ff" : "#8c96b4");
  R(14, 14 + dy, 3, 3, "#e8b84a");
  // 木柄
  R(14, 17 + dy, 3, 3, "#b86a2c"); px(14, 17 + dy, "#e89c50"); px(14, 18 + dy, "#e89c50"); R(16, 18 + dy, 1, 2, "#7a3c18");
  // 象嵌の板
  R(9, 9, 11, 3, "#d89448"); R(9, 9, 11, 1, "#f6c47c"); R(9, 11, 11, 1, "#9a5a24");
  px(11, 10, "#7a3c18"); px(12, 10, "#fff0c0"); px(18, 10, "#7a3c18"); px(15, 10, "#eef4ff");
  // 木屑の粒
  for (let k = 0; k < 4; k++) {
    const t = (f + k * 3) % 12;
    dot(14 - k % 2 * 3 - Math.floor(t / 5) + (k > 1 ? 7 : 0), 13 + Math.floor(t / 3), t < 6 ? "#e8a850" : "#b87430");
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return marquetry_fret_saw_8bit;
},
function(){
const char_letterpress_setter_8bit = (() => {
  // 金属活字をピンセットで組む活版職人　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const bob = f % 24 >= 14 && f % 24 < 20 ? 1 : 0;
  // 体とエプロン
  P([[7, 11], [16, 11], [18, 16], [5, 16]], "#e8dcc0");
  R(9, 12, 6, 5, "#a8682c"); R(9, 12, 1, 5, "#c88a44"); px(9, 11, "#6a3c1c"); px(14, 11, "#6a3c1c");
  // 頭
  R(7, 3 + bob, 10, 6, "#ffcfa0"); R(8, 9 + bob, 8, 2, "#ffcfa0");
  R(8, 2 + bob, 8, 2, "#8a4a24"); R(7, 3 + bob, 10, 2, "#8a4a24"); R(7, 5 + bob, 1, 2, "#8a4a24"); R(16, 5 + bob, 1, 2, "#6a3418");
  R(9, 2 + bob, 4, 1, "#b86c38");
  // 眼鏡
  R(8, 6 + bob, 3, 1, K); R(13, 6 + bob, 3, 1, K); R(11, 6 + bob, 2, 1, "#6a3418");
  px(8, 7 + bob, "#9ce0ff"); px(9, 7 + bob, K); px(10, 7 + bob, "#9ce0ff");
  px(13, 7 + bob, "#9ce0ff"); px(14, 7 + bob, K); px(15, 7 + bob, "#9ce0ff");
  R(11, 9 + bob, 2, 1, "#c8605c");
  // 版組トレイ
  R(3, 17, 18, 4, "#8a5228"); R(3, 17, 18, 1, "#c88a48"); R(3, 20, 18, 1, "#5a3018");
  for (let x = 5; x <= 18; x += 2) { px(x, 18, "#e4eaf6"); px(x, 19, "#8890a8"); }
  // 左の黒い袖カバーと手
  R(4, 12, 3, 4, "#3c3450"); px(4, 12, "#6a5c88"); R(5, 16, 3, 1, "#ffcfa0");
  // 右手とピンセット
  const t = f % 24;
  const m = t < 12 ? t / 12 : t < 18 ? 1 : (24 - t) / 6;
  const hx = 18 - Math.round(3 * m), hy = 11 + Math.round(3 * m);
  L(18, 14, hx + 1, hy + 1, "#3c3450"); L(19, 14, hx + 2, hy + 1, "#3c3450");
  R(hx, hy, 2, 2, "#ffcfa0");
  px(hx - 1, hy + 1, "#c8d0e0"); px(hx - 2, hy + 2, "#f4f8ff");
  dot(hx - 2, hy + 3, "#dfe6f6");
  if (t >= 8 && t < 16) { dot(hx - 3, hy + 1, "#ffd23c"); dot(hx - 2, hy, "#ffd23c"); if (t >= 10 && t < 14) dot(hx - 4, hy + 2, "#ffd23c"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return char_letterpress_setter_8bit;
},
function(){
const bat_echolocation_ear_8bit = (() => {
  // 音波を拾うコウモリの大きな耳介　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function P(pts, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
    pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      L(ax, ay, bx, by, c);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const img = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) img[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) img[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!img[i]) continue;
      ctx.fillStyle = img[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const tw = f % 24 >= 16 && f % 24 < 21 ? 1 : 0;
  // 耳介の膜
  P([[11, 20], [8, 16], [8, 11], [10, 7], [13, 4], [18 - tw, 2 + tw], [20, 7], [20, 12], [19, 17], [16, 20]], "#8a5440");
  // 内側
  P([[12, 17], [10, 13], [11, 9], [14, 5], [17 - tw, 4 + tw], [18, 9], [18, 14], [16, 18]], "#c4785c");
  // 横皺
  [[7, 14, 17], [10, 12, 18], [13, 14, 18], [16, 15, 17]].forEach(([y, a, b]) => {
    L(a, y, b, y - 1 + (y > 8 ? 0 : 1), "#7a3c34");
  });
  L(19, 7, 19, 15, "#5c3428"); L(9, 11, 9, 15, "#aa6c50");
  // 耳珠
  P([[13, 19], [11, 15], [11, 11], [14, 16], [15, 19]], "#eaa47c");
  L(14, 17, 15, 19, "#5c3428"); px(11, 12, "#ffd0a8");
  R(11, 19, 6, 2, "#5c3428");
  // 吸い込まれる音波
  for (let k = 0; k < 2; k++) {
    const x = 1 + Math.floor(((f + k * 8) % 16) / 4);
    const h = 3 - k;
    for (let y = -h; y <= h; y++) {
      dot(x + (Math.abs(y) < h ? 1 : 0), 11 + y, k ? "#7cc8f4" : "#2c8ee0");
    }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bat_echolocation_ear_8bit;
}
]);
