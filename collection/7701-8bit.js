window.pixelBatch("7701-8bit",[
function(){
const under_desk_panel_heater_8bit = (() => {
  // 足元パネルヒーター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c, set = P) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  art(2, 9, [
    "....ttttttttttt....",
    "....tbbbbbbbbbt....",
    "tt..tbbbbbbbbbt..tt",
    "tlttKbbbbbbbbbKttlt",
    "tllsKbbbbbbbbbKslst",
    "tllsKbbbbbbbbbKslst",
    "tllsKbbbbbbbbbKslst",
    "tllsKbbbbbbbbbKslst",
    "tllsKttttttttttslst",
    "tllsK.........Kslst",
    "ttt.............ttt"
  ], { t: "#8a5a3c", b: "#edd2a4", l: "#d9ae78", s: "#b98556", K: "#251728" });
  const p = Math.sin(f * Math.PI / 12);
  oval(11.5, 14, 3.6 + p * 0.5, 2.6 + p * 0.4, "#f8b56a");
  oval(11.5, 14, 2.4 + p * 0.4, 1.7 + p * 0.3, "#ff8a3c");
  oval(11.5, 14, 1.1 + p * 0.3, 0.7, "#ffe58c");
  for (const [x, y] of [[4, 15], [19, 15]]) { P(x, y, "#ff9b4a"); P(x, y + 1, p > 0 ? "#ffc070" : "#ff9b4a"); }
  // 立ち昇る熱の波
  [8, 12, 16].forEach((x, i) => {
    const rise = (f + i * 4) % 12;
    for (let k = 0; k < 4; k++) {
      const y = 8 - k - Math.floor(rise / 3);
      if (y >= 2) T(x + Math.round(Math.sin((k + rise / 3) * 1.6)) - (i === 1 ? 0 : 1), y, k < 2 ? "#f4722c" : "#ffab55");
    }
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return under_desk_panel_heater_8bit;
},
function(){
const rotary_wheel_cutter_8bit = (() => {
  // ロータリーカッター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function bar(x0, y0, x1, y1, r, pick) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
        if (Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r) P(x, y, pick(((x - x0) * dy - (y - y0) * dx) / len, t));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, set = P) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c);
      }
    }
  }
  function star(x, y, r, c) {
    T(x, y, c);
    for (let i = 1; i <= r; i++) { T(x - i, y, c); T(x + i, y, c); T(x, y - i, c); T(x, y + i, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  // 切っている紙と切れ目
  rect(10, 17, 11, 4, "#f4f1ea");
  for (let x = 11; x <= 20; x++) if ((x + Math.floor(f / 3)) % 3) P(x, 19, "#9b94ad");
  const cx = 14, cy = 10;
  oval(cx, cy, 6.2, 6.2, "#8e9bb4");
  oval(cx, cy, 5.2, 5.2, "#d7e0ec");
  const a = f * Math.PI / 12;
  for (let r = 2; r <= 5; r++) {
    P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#ffffff");
    P(cx - Math.cos(a) * r, cy - Math.sin(a) * r, "#aab7cc");
  }
  // 少し開いた安全カバー
  const open = Math.sin(f * Math.PI / 24) > 0.3 ? 1 : 0;
  for (let i = 0; i <= 24; i++) {
    const t = Math.PI * (0.92 + i / 24 * 0.8);
    for (const r of [5.3, 6.2]) P(cx - open + Math.cos(t) * r, cy - open + Math.sin(t) * r, r > 6 ? "#f5a800" : "#ffd61f");
  }
  // 黄色い握り
  bar(4.5, 18.5, 11.5, 11.5, 2.2, (side, t) => (t > 0.2 && t < 0.6 && Math.floor(t * 20) % 3 === 0) ? "#8a5a10" : side > 0.6 ? "#fff07a" : side < -0.8 ? "#d98f00" : "#ffd015");
  oval(cx, cy, 1.6, 1.6, "#59607a"); P(cx, cy, "#ffffff");
  if (f % 24 < 8) star(19, 4, f % 24 > 1 && f % 24 < 6 ? 2 : 1, "#ffc928");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return rotary_wheel_cutter_8bit;
},
function(){
const japanese_kagamidai_mirror_8bit = (() => {
  // 和風鏡台　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, set = P) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const tilt = Math.sin(f * Math.PI / 24);
  const ry = 5.6 - Math.abs(tilt) * 1.2, cy = 8 + Math.round(tilt);
  // 支柱と金の飾り
  for (const x of [3, 19]) { rect(x, 8, 2, 7, "#b7232c"); rect(x, 6, 2, 2, "#ffcb3d"); }
  P(5, cy, "#ffcb3d"); P(18, cy, "#ffcb3d");
  oval(11.5, cy, 5.6, ry + 0.3, "#d8323a");
  oval(11.5, cy, 4.3, ry - 1.2, "#a9d4ea");
  const sh = (Math.floor(f / 2) + 8) % 24 - 8;
  for (let y = 2; y < 15; y++) {
    for (let x = 7; x <= 16; x++) {
      if (((x - 11.5) / 4.3) ** 2 + ((y - cy) / (ry - 1.2)) ** 2 > 1) continue;
      const d = x + y - 14 - sh;
      if (d === 0 || d === 1) P(x, y, "#ffffff");
      else if (y > cy + 1) P(x, y, "#7fb2d6");
    }
  }
  // 朱塗りの二段引き出し
  rect(3, 14, 18, 1, "#ff7564");
  rect(3, 15, 18, 5, "#c92a30");
  rect(4, 17, 16, 1, "#6e1224");
  for (const x of [7, 15]) { rect(x, 16, 2, 1, "#ffd147"); rect(x, 18, 2, 1, "#ffd147"); }
  rect(11, 15, 1, 5, "#8d1a28");
  rect(4, 20, 3, 1, "#7a1626"); rect(17, 20, 3, 1, "#7a1626");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return japanese_kagamidai_mirror_8bit;
},
function(){
const guitar_clip_tuner_8bit = (() => {
  // クリップチューナー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c, set = P) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function star(x, y, r, c) {
    T(x, y, c);
    for (let i = 1; i <= r; i++) { T(x - i, y, c); T(x + i, y, c); T(x, y - i, c); T(x, y + i, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  art(3, 3, [
    ".....hhhhhhhh.....",
    "...hhbbbbbbbbbb...",
    "..hbssssssssssbb..",
    ".hbssssssssssssbb.",
    ".hbssssssssssssbb.",
    "hbssssssssssssssbd",
    "hbssssssssssssssbd",
    "hbssssssssssssssbd",
    "hbbbbbbbbbbbbbbbbd",
    ".dddddddddddddddd."
  ], { h: "#8a7fb0", b: "#4d4670", d: "#342e52", s: "#10282f" });
  // 左右に揺れた針が中央で止まる
  const a = f < 24 ? Math.sin(f * Math.PI / 6) * (1 - f / 24) * 1.1 : 0;
  const ok = f >= 22 && f < 42;
  for (const [x, y, c] of [[6, 8, "#ff5d5d"], [8, 6, "#ffc93c"], [15, 6, "#ffc93c"], [17, 8, "#ff5d5d"]]) P(x, y, c);
  P(11, 5, "#3dff7a"); P(12, 5, "#3dff7a");
  if (ok) rect(9, 6, 6, 1, "#1f8a4c");
  line(11.5 + Math.sin(a) * 1, 10, 11.5 + Math.sin(a) * 6, 10 - Math.cos(a) * 4, ok ? "#4dff8a" : "#ffffff");
  rect(11, 10, 2, 1, "#c9c4e0");
  P(6, 11, ok ? "#4dff8a" : "#1f6a40"); P(17, 11, ok ? "#1f6a40" : "#ff5d5d");
  art(6, 13, [
    "...bbbbbb...",
    "..hbbmmbbd..",
    "..hbmwwmbd..",
    ".hbb.mm.bbd.",
    ".hbd....hbd.",
    "hbbd....hbbd",
    "hbd......hbd",
    "rrr......rrr"
  ], { h: "#8a7fb0", b: "#4d4670", d: "#342e52", m: "#8e93a8", w: "#eef1fa", r: "#6c6890" });
  if (ok && f % 8 < 5) { star(3, 4, 1, "#22b85c"); star(20, 4, 1, "#22b85c"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return guitar_clip_tuner_8bit;
},
function(){
const homopolar_copper_motor_8bit = (() => {
  // 単極モーター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, set = P) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const a = f * Math.PI / 12;
  const c = Math.cos(a), s = Math.sin(a);
  const heart = [[0, 5], [2, 3], [5, 3], [7.5, 6], [7.5, 9], [6, 13], [3, 17], [2.5, 19]];
  const wire = front => {
    for (const side of [1, -1]) {
      if ((side * s >= 0) !== front) continue;
      const col = side > 0 ? "#ffa04a" : "#d9641c";
      for (let i = 1; i < heart.length; i++) {
        line(11.5 + side * heart[i - 1][0] * c, heart[i - 1][1], 11.5 + side * heart[i][0] * c, heart[i][1], col);
      }
    }
  };
  wire(false);
  // 電池
  rect(10, 6, 4, 1, "#e8edf5");
  rect(9, 7, 6, 3, "#ffd23f");
  rect(9, 10, 6, 8, "#1fa98a");
  rect(10, 7, 1, 11, "#c8fff0"); rect(14, 10, 1, 8, "#11705f"); rect(14, 7, 1, 3, "#c98f12");
  P(12, 8, "#251728"); rect(11, 13, 3, 1, "#eafff8"); rect(12, 12, 1, 3, "#eafff8");
  // 強力磁石
  rect(8, 18, 8, 3, "#aeb8cb");
  rect(9, 18, 4, 1, "#ffffff"); rect(8, 20, 8, 1, "#6d7590");
  wire(true);
  if (f % 6 < 3) { T(3, 13, "#e8a400"); T(2, 14, "#e8a400"); T(20, 11, "#e8a400"); T(21, 10, "#e8a400"); }
  else { T(3, 11, "#e8a400"); T(2, 10, "#e8a400"); T(20, 13, "#e8a400"); T(21, 14, "#e8a400"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return homopolar_copper_motor_8bit;
},
function(){
const pangolin_scale_plate_8bit = (() => {
  // センザンコウの鱗　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const wave = Math.floor(f / 4) % 12;
  const sh = (f % 48) - 8;
  // 下段から重ねて屋根瓦の並びにする
  for (let r = 4; r >= 0; r--) {
    const lift = wave === r ? 1 : 0;
    const off = r % 2 ? 3 : 0;
    const half = [7, 8.6, 8.6, 7, 4][r];
    for (let k = -1; k < 5; k++) {
      const sx = off + k * 6;
      ["DllbbbD", "DlbbbmD", ".DbbmD.", "..DmD..", "...D..."].forEach((row, j) => {
        for (let i = 0; i < 7; i++) {
          const x = sx + i, y = 4 + r * 3 + j - lift;
          if (row[i] === "." || Math.abs(x - 11.5) > half) continue;
          let col = { D: "#6b3512", l: "#ffd98a", b: "#e09a35", m: "#b06a1f" }[row[i]];
          const d = x + y - sh;
          if ((d === 0 || d === 1) && row[i] !== "D") col = "#fff4c4";
          P(x, y, col);
        }
      });
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return pangolin_scale_plate_8bit;
},
function(){
const surgical_skin_stapler_8bit = (() => {
  // 皮膚ステープラー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c, set = P) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bar(x0, y0, x1, y1, r, pick) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
        if (Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r) P(x, y, pick(((x - x0) * dy - (y - y0) * dx) / len, t));
      }
    }
  }
  function star(x, y, r, c) {
    T(x, y, c);
    for (let i = 1; i <= r; i++) { T(x - i, y, c); T(x + i, y, c); T(x, y - i, c); T(x, y + i, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const t = f % 48;
  const q = t < 8 ? 0 : t < 12 ? 1 : t < 28 ? 2 : t < 32 ? 1 : 0;
  // 握り込むレバーと戻しばね
  bar(9, 13, 18, 18.5 - q * 1.5, 1.4, side => side > 0.3 ? "#dfe6f2" : "#8996b4");
  for (let y = 11; y <= 15 - q; y++) P(13 + (y % 2), y, "#7d86a0");
  // 上側の胴と持ち手
  bar(7.5, 11, 17.5, 6, 2.3, side => side > 0.8 ? "#ffffff" : side < -1 ? "#aab4cc" : "#eef1fa");
  line(12, 9, 16, 7, "#35c7b0"); line(13, 9, 17, 7, "#178a82");
  // 銀色のカートリッジ
  art(3, 9, [
    "..www..",
    ".wwwwww",
    "cccwwww",
    "cCCcww.",
    "cCkCc..",
    "cCCCc..",
    "ccccc.."
  ], { w: "#f7f9fd", C: "#e4ecf8", c: "#8c9ab5", k: "#59607a" });
  // 先端から出る細針
  if (q) {
    for (const x of [3, 7]) rect(x, 16, 1, q, "#b4c0da");
    rect(3, 15 + q, 5, 1, "#e8eef8");
  }
  if (t >= 12 && t < 26) star(5, 20, t > 14 && t < 22 ? 2 : 1, "#3f9fe0");
  if (t >= 36 && t < 44) star(4, 5, t > 37 && t < 42 ? 2 : 1, "#3f9fe0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return surgical_skin_stapler_8bit;
},
function(){
const mon_moss_bell_golem_8bit = (() => {
  // 苔鐘ゴーレム　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const step = Math.sin(f * Math.PI / 12);
  const bob = Math.abs(step) > 0.6 ? 1 : 0;
  const tilt = step > 0.5 ? 1 : step < -0.5 ? -1 : 0;
  const stone = { l: "#c6c2d4", s: "#8f8aa4", d: "#625c7a" };
  const upL = step > 0.3 ? 1 : 0, upR = step < -0.3 ? 1 : 0;
  art(6, 18 - upL, ["llss", "sddd"], stone);
  art(14, 18 - upR, ["llss", "sddd"], stone);
  art(3, 13 + upR, [".ll", "lsd", "lsd", "sdd"], stone);
  art(18, 13 + upL, ["ll.", "lsd", "lsd", "sdd"], stone);
  rect(7, 13, 10, 5, "#3a2c4a");
  art(5, 2 + bob, [
    ".....yyyy.....",
    ".....y..y.....",
    "....MMhVVv....",
    "...MMMMVVVv...",
    "...hMmmVVVv...",
    "...hhVVVVVv...",
    "...yyyyyyyy...",
    "...hVVVVVVv...",
    "..hhVVVVMMvv..",
    "..hVVVVMMmvv..",
    "gggggggggggggg"
  ], { g: "#c9a23c", y: "#d6b450", h: "#7fd3b4", V: "#3c9c86", v: "#256a64", M: "#a8dc44", m: "#5f9a2a" });
  const blink = f % 24 > 20;
  for (const x of [8, 14]) {
    rect(x + tilt, 15, 2, 1, "#ffd020");
    if (!blink) rect(x + tilt, 14, 2, 1, "#fff8b8");
  }
  // 鐘の縁から広がる音輪
  const r = (f % 12) / 8;
  if (f % 12 < 10) {
    for (const [dx, dy] of [[0, -1], [-1, 0], [0, 1]]) {
      T(4 - r + dx, 9 + dy, "#d79a1e");
      T(19 + r - dx, 9 + dy, "#d79a1e");
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return mon_moss_bell_golem_8bit;
},
function(){
const carpet_beater_rattan_8bit = (() => {
  // 籐の布団叩き　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 外周だけを縁取り、透かしの内側は抜いておく
    const outside = new Array(S * S).fill(false);
    const stack = [0];
    while (stack.length) {
      const i = stack.pop();
      if (outside[i] || g[i]) continue;
      outside[i] = true;
      const x = i % S;
      if (x > 0) stack.push(i - 1);
      if (x < S - 1) stack.push(i + 1);
      if (i >= S) stack.push(i - S);
      if (i < S * (S - 1)) stack.push(i + S);
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (outside[i] && near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const t = f % 24;
  const lean = t < 8 ? 0 : t < 11 ? -1 : t < 13 ? 1 : t < 16 ? 3 : t < 19 ? 2 : t < 21 ? 1 : 0;
  const rows = [
    "..hhhh...hhhh..",
    ".hHHHHh.hHHHHh.",
    "hH....HhH....Hh",
    "hH.hhh.H.hhh.Hh",
    "hH.h.H.H.H.h.Hh",
    "hH.h...H...h.Hh",
    ".hH.hhhHhhh.Hh.",
    "..hH...H...Hh..",
    "...hHH.H.HHh...",
    ".....hHHHh.....",
    "......hHh......"
  ];
  rows.forEach((row, j) => {
    const dx = Math.round(lean * (13 - j) / 13);
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== ".") P(4 + i + dx, 2 + j, row[i] === "h" ? "#f7bd4c" : "#c57a1d");
    }
  });
  for (let y = 13; y <= 20; y++) {
    const dx = lean > 1 && y < 16 ? 1 : 0;
    P(10 + dx, y, y > 16 ? "#d6453c" : "#f7bd4c");
    P(11 + dx, y, y > 16 ? "#b32d34" : "#e59a2e");
    P(12 + dx, y, y > 16 ? "#83202e" : "#a96418");
  }
  rect(10, 17, 3, 1, "#ffd978");
  if (t >= 14 && t < 19) { T(21, 4, "#a89bb5"); T(21, 8, "#a89bb5"); T(20, 11, "#a89bb5"); T(22, 6, "#a89bb5"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return carpet_beater_rattan_8bit;
},
function(){
const fx_music_clef_wave_8bit = (() => {
  // 五線の旋律波　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function B(x, y, c) { put(back, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function star(x, y, r, c) {
    T(x, y, c);
    for (let i = 1; i <= r; i++) { T(x - i, y, c); T(x + i, y, c); T(x, y - i, c); T(x, y + i, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const wy = x => Math.round(Math.sin(x * 0.34 - f * Math.PI / 12) * 1.3);
  for (let x = 3; x <= 20; x++) {
    for (let k = 0; k < 5; k++) B(x, 7 + k * 2 + wy(x), (x + f) % 16 < 3 ? "#f2b81c" : "#c47a0c");
  }
  const cols = [["#ff5fa2", "#ffc0da"], ["#22b8f0", "#bdeeff"], ["#ffcc12", "#fff3a0"]];
  cols.forEach(([c, hi], i) => {
    const x = 3 + Math.floor((f + i * 16) % 48 * 14 / 48);
    const hop = Math.round(Math.abs(Math.sin((f / 12 + i / 3) * Math.PI)) * 2);
    const y = [5, 13, 9][i] + wy(x) - hop;
    art(x, y, i === 1 ? [
      ".cccc",
      ".c..c",
      ".c..c",
      "hc.hc",
      "cc.cc"
    ] : [
      "..cc",
      "..c.c",
      "..c..",
      "hcc..",
      "ccc.."
    ], { c, h: hi });
  });
  if (f % 16 < 7) star(19, 3, f % 16 > 1 && f % 16 < 5 ? 1 : 0, "#e09a10");
  if ((f + 8) % 16 < 7) star(4, 19, 1, "#e09a10");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_music_clef_wave_8bit;
}
]);
