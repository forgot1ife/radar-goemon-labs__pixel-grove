window.pixelBatch("7651-8bit",[
function(){
const smart_sleep_sunrise_lamp_8bit = (() => {
  // 朝日の目覚まし光灯　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 縁取りを付けない光・湯気などの粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = (1 - Math.cos(f / N * Math.PI * 2)) / 2;
  // 茜色から朝日色まで色を少しずつ混ぜる
  const mix = (from, to) => "#" + [1, 3, 5].map(i => {
    const x = parseInt(from.slice(i, i + 2), 16), y = parseInt(to.slice(i, i + 2), 16);
    return Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  }).join("");
  const glow = [mix("#8e1f45", "#ffae38"), mix("#bd2c3e", "#ffd858"), mix("#e2503a", "#fff6b8")];
  art(4, 4, [
    ".....wwwwww.....",
    "...wwAAAAAAww...",
    "..wAAAAAAAAAAw..",
    ".wAHAAAAAAAAAAw.",
    ".wHHAAABBBBAAAs.",
    "wAHAABBBBBBBAAAs",
    "wAHABBBCCCCBBAAs",
    "wAAABBCCCCCCBAAs",
    "wAABBCCCCCCCCBAs",
    "wAABBCCCCCCCCBAs",
    "sABBCCCCCCCCCBBs"
  ], { w: "#f4f0fb", s: "#b9aecf", H: "#ffffff", A: glow[0], B: glow[1], C: glow[2] });
  art(3, 15, [
    ".wwwwwwwwwwwwwwss.",
    "LLLLLLLLLLLLLLLLLM",
    "MMmMMMMmmMMMMYYmMD",
    "DMMMMDDMMMMDMMMMDD",
    ".DDDDDDDDDDDDDDDD."
  ], { w: "#f4f0fb", s: "#b9aecf", L: "#f0b468", M: "#c87a38", m: "#a55c28", D: "#7c3f1f", Y: "#fff0a0" });
  if (t > 0.55) {
    const c = t > 0.8 ? "#ffb820" : "#f0802c";
    dot(3, 7, c); dot(20, 7, c); dot(5, 3, c); dot(18, 3, c);
    if (t > 0.8) { dot(2, 7, c); dot(21, 7, c); dot(4, 2, c); dot(19, 2, c); dot(11, 2, c); dot(12, 2, c); }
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
return smart_sleep_sunrise_lamp_8bit;
},
function(){
const stamp_perforation_gauge_8bit = (() => {
  // 切手の目打ちゲージ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  rect(2, 3, 18, 16, "#bfe9f6");
  rect(2, 3, 18, 1, "#eefcff");
  rect(2, 3, 1, 16, "#eefcff");
  rect(19, 4, 1, 15, "#86c4dc");
  rect(3, 18, 17, 1, "#86c4dc");
  const sweep = f * 2 - 14;
  const lit = (x, y) => { const d = x + y - sweep; return d >= 0 && d < 4; };
  for (let y = 4; y < 18; y++) for (let x = 3; x < 19; x++) if (lit(x, y)) px(x, y, "#ffffff");
  [[5, 2], [8, 3], [11, 4], [14, 2]].forEach(([y, step]) => {
    for (let x = 6; x <= 17; x += step) {
      const on = lit(x, y);
      px(x, y, on ? "#1d52d8" : "#251c3c");
      if (step > 2) px(x, y + 1, on ? "#1d52d8" : "#251c3c");
    }
  });
  for (let y = 5; y <= 16; y += 2) px(3, y, "#3c6a8c");
  // 赤い切手（周囲は目打ち）
  rect(11, 11, 11, 11, "");
  rect(11, 11, 10, 10, "#251728");
  rect(12, 12, 9, 9, "#fffdf4");
  for (let k = 1; k < 9; k += 2) {
    px(12 + k, 12, "#251728"); px(12 + k, 20, "#251728");
    px(12, 12 + k, "#251728"); px(20, 12 + k, "#251728");
  }
  rect(14, 14, 5, 5, "#e0303c");
  rect(14, 18, 5, 1, "#a81a30");
  px(16, 15, "#fff6d8"); px(15, 16, "#fff6d8"); px(17, 16, "#fff6d8"); px(16, 17, "#fff6d8");
  px(16, 16, "#ffc830");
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
return stamp_perforation_gauge_8bit;
},
function(){
const globe_bar_cabinet_8bit = (() => {
  // 地球儀の隠し酒棚　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 縁取りを付けない光・湯気などの粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, big) {
    dot(x, y, c);
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const lift = Math.round(pulse(f, 6, 18, 32, 44) * 3);
  const map = { g: "#f8dc98", G: "#dcac58", m: "#7c6c2c", d: "#9c6830", Y: "#ffd23c", y: "#b8801c" };
  if (lift > 0) {
    rect(6, 11 - lift, 12, lift, "#5a1c38");
    const put = (x, y, c) => { if (y >= 11 - lift && y <= 10) px(x, y, c); };
    put(9, 8, "#ffe070");
    for (let y = 9; y <= 10; y++) { put(8, y, "#ff6c74"); put(9, y, "#e02c44"); put(10, y, "#a81634"); }
    for (let x = 13; x <= 15; x++) put(x, 9, "#e8fbff");
    put(14, 10, "#a8dcf0");
    px(6, 10, "#b8801c"); px(17, 10, "#b8801c");
  }
  art(5, 5 - lift, [
    "....gggGGG....",
    "..gggmGGGGGG..",
    ".ggmmmmGGmmGG.",
    ".gmmmmGGmmmmG.",
    "gggmmGGGGmmmGd",
    "gGGGmGGGGGmGGd"
  ], map);
  rect(4, 11 - lift, 16, 1, "#ffd23c"); px(4, 11 - lift, "#fff0a0"); px(19, 11 - lift, "#b8801c");
  art(5, 12, [
    "gGGmmGGGGmGGGd",
    "gGmmmGGGmmmGdd",
    ".GGGmGGGGmmdd.",
    "...YYYYYYyy..."
  ], map);
  // 三本の彫刻脚（反った形）
  art(3, 15, [
    "..hh..........dd..",
    ".hd............hd.",
    "hd......hd......hd",
    "hd......hd......hd",
    ".hd.....hd.....hd.",
    "YYy....YYYy....YYy"
  ], { h: "#c8783c", d: "#7c3c1c", Y: "#ffd23c", y: "#b8801c" });
  if (lift >= 2) spark(19, 4, "#ffe870", f % 8 < 4);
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
return globe_bar_cabinet_8bit;
},
function(){
const soldering_rework_station_8bit = (() => {
  // はんだ制御器　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 縁取りを付けない光・湯気などの粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  art(2, 12, [
    "LLLLLLLLLLL",
    "BBBBBBBBBBd",
    "BwrrwBkkkkd",
    "BrrrrBkkkkd",
    "BrrrrBkkkkd",
    "BwrrwBBBBBd",
    "BBBBBByBgBd",
    "ddddddddddd"
  ], { L: "#8cccff", B: "#2a74e0", d: "#17429c", w: "#c8d8f0", r: "#e8303c", k: "#141c38" });
  const turn = Math.floor(f / 6) % 4;
  const knob = [[4, 14], [5, 15], [4, 16], [3, 15]][turn];
  px(knob[0], knob[1], "#fff4c0");
  for (let i = 0; i < 1 + turn % 3; i++) { px(8 + i, 16, "#ffa020"); px(8 + i, 15, "#ffa020"); }
  // 金属コイルの小手台
  rect(13, 19, 8, 1, "#8c90ac"); rect(13, 18, 8, 1, "#d4d8ec");
  rect(16, 16, 3, 2, "#6c7090");
  art(14, 9, [
    "ss.....",
    "ws.....",
    ".wss...",
    "..wss..",
    "s..wss.",
    "ws..wss",
    ".wss.ws",
    "..wwss."
  ], { w: "#f4f6ff", s: "#9ca4c4" });
  // はんだ小手（橙の握り）
  line(20, 9, 16, 7, "#ff9428"); line(20, 10, 15, 7, "#d8601c");
  line(14, 6, 11, 4, "#e8ecfc"); line(14, 7, 11, 5, "#8c94b4");
  const hot = (Math.sin(f / N * Math.PI * 4) + 1) / 2;
  const c = hot > 0.66 ? "#fff0a0" : hot > 0.33 ? "#ffb428" : "#ff6424";
  rect(9, 3, 2, 2, c); px(9, 3, "#fffbd8");
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 9) % 18;
    if (t < 12) {
      const rise = Math.floor(t / 4);
      dot(6 + k * 7 + (rise % 2), 4 - k - rise, "#f08050");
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
return soldering_rework_station_8bit;
},
function(){
const cartesian_barometer_u_8bit = (() => {
  // U字管マノメータ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  rect(3, 2, 17, 17, "#a8642c");
  rect(3, 2, 17, 1, "#d89450");
  rect(3, 3, 1, 16, "#c07c3c");
  rect(19, 3, 1, 16, "#7c441c");
  rect(2, 19, 19, 1, "#e0a058");
  rect(2, 20, 19, 1, "#8a4c24");
  const e = "#3c2438", wall = "#e4faff", air = "#9cd4ec";
  art(4, 3, [
    "eeeee.....eeeee",
    "ewaae.....ewaae",
    "ewaae.....ewaae",
    "ewaae.....ewaae",
    "ewaae.....ewaae",
    "ewaae.....ewaae",
    "ewaae.....ewaae",
    "ewaae.....ewaae",
    "ewaae.....ewaae",
    "ewaae.....ewaae",
    "ewaaeeeeeeewaae",
    "ewaaaaaaaaaaaae",
    ".ewaaaaaaaaaae.",
    "..ewwwwwwwwwe..",
    "...eeeeeeeee..."
  ], { e: e, w: wall, a: air });
  const d = Math.round(Math.cos(f / N * Math.PI * 2) * 3);
  const fill = (x, top) => {
    for (let y = top; y <= 13; y++) { px(x, y, "#ff5a5c"); px(x + 1, y, "#d81c34"); }
    px(x, top, "#ffc0b4"); px(x + 1, top, "#ff8078");
  };
  fill(6, 8 + d); fill(16, 8 - d);
  rect(6, 14, 12, 1, "#ff5a5c"); rect(7, 15, 10, 1, "#d81c34");
  const run = Math.floor(f / 3) % 9;
  px(7 + run, 14, "#ffc0b4"); px(8 + run, 14, "#ffc0b4");
  for (let y = 4; y <= 11; y++) px(11, y, "#ffe8b8");
  for (let y = 4; y <= 10; y += 2) rect(10, y, y % 4 === 0 ? 4 : 3, 1, "#ffe8b8");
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
return cartesian_barometer_u_8bit;
},
function(){
const pottery_banding_wheel_8bit = (() => {
  // 卓上ろくろ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const rot = f / N * Math.PI * 2;
  // 鋳鉄の台座
  oval(11.5, 17.5, 7.5, 3, "#27304e");
  oval(11.5, 16.5, 7.5, 2.6, "#56648a");
  rect(8, 11, 8, 6, "#3c486c");
  rect(8, 11, 2, 6, "#6c7aa4");
  rect(14, 11, 2, 6, "#27304e");
  // 回転天板
  oval(11.5, 10, 9.2, 4.6, "#626c90");
  oval(11.5, 9.4, 9.2, 4.6, "#8890b4");
  const cx = 11.5, cy = 8, rx = 9.2, ry = 4.8;
  for (let y = 3; y <= 13; y++) for (let x = 2; x <= 21; x++) {
    const u = (x - cx) / rx, v = (y - cy) / ry, r = Math.hypot(u, v);
    if (r > 1) continue;
    let c = u + v < -0.35 ? "#f4f8ff" : u + v > 0.55 ? "#aab4d4" : "#d2daee";
    if (r > 0.52 && r < 0.72) c = "#8c96bc";
    px(x, y, c);
  }
  const mark = (a, r, c, w) => {
    const x = Math.round(cx + Math.cos(a) * rx * r - 0.5), y = Math.round(cy + Math.sin(a) * ry * r);
    px(x, y, c); if (w) px(x + 1, y, c);
  };
  for (let i = 0; i < 6; i++) mark(rot + i * Math.PI / 3, 0.88, "#3c486c", false);
  mark(rot, 0.6, "#e8344c", true);
  mark(rot + Math.PI, 0.6, "#2a78e0", true);
  rect(11, 8, 2, 1, "#27304e"); rect(11, 7, 2, 1, "#ffd048");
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
return pottery_banding_wheel_8bit;
},
function(){
const toy_wooden_coffee_maker_8bit = (() => {
  // ままごと珈琲玩具　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  rect(3, 3, 13, 3, "#f0c480"); rect(3, 3, 13, 1, "#ffe0a8"); rect(3, 5, 13, 1, "#c88c48");
  rect(4, 6, 11, 12, "#7ad8b8"); rect(4, 6, 2, 12, "#b4f0d8"); rect(13, 6, 2, 12, "#48a890");
  rect(6, 12, 8, 6, "#2e6c68");
  rect(3, 18, 13, 2, "#e8b46c"); rect(3, 20, 13, 1, "#a86830");
  // カチリと回るつまみ
  art(7, 6, [
    ".www.",
    "wwwww",
    "wwwww",
    "wwwww",
    ".ccc."
  ], { w: "#fff4dc", c: "#c89c68" });
  const step = Math.floor(f / 12) % 4;
  const tip = [[9, 6], [11, 8], [9, 10], [7, 8]][step];
  line(9, 8, tip[0], tip[1], "#e8303c");
  px(9, 8, "#8c1830");
  rect(8, 12, 3, 1, "#fff4dc");
  // 赤い木のカップ
  art(7, 14, [
    "RRRRR..",
    "rhrrrdd",
    "rhrrr.d",
    "rrrrrd.",
    ".ddd..."
  ], { R: "#ff8070", r: "#e8303c", h: "#ffa898", d: "#a81830" });
  // 揺れる水滴マーク
  const sw = Math.round(Math.sin(f / N * Math.PI * 4));
  rect(15, 8, 4, 1, "#e8b46c");
  px(18, 9, "#7c4a24"); px(18 + Math.min(0, sw), 10, "#7c4a24");
  art(17 + sw, 11, [
    ".b.",
    ".b.",
    "hbb",
    "bbB",
    ".B."
  ], { h: "#e0fbff", b: "#48b8f8", B: "#1c70c8" });
  // 丸い豆
  art(16, 17, [
    ".BB..",
    "BhkB.",
    "BkBBB",
    ".BBhk"
  ], { B: "#8c4c24", h: "#c8804c", k: "#4c2410" });
  px(19, 20, "#8c4c24");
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
return toy_wooden_coffee_maker_8bit;
},
function(){
const nordic_walking_poles_8bit = (() => {
  // ノルディックポール　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 縁取りを付けない光・湯気などの粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const pole = (gx, bx, ph) => {
    const a = f / N * Math.PI * 2 + ph;
    const sw = Math.round(Math.sin(a) * 2);
    const up = Math.max(0, Math.round(Math.cos(a) * 2));
    const tx = bx + sw, ty = 19 - up, hx = gx + Math.round(sw / 2), hy = 2;
    // ストラップの輪
    line(hx + 2, hy + 1, hx + 4, hy + 3, "#ff9c28");
    line(hx + 4, hy + 3, hx + 4, hy + 5, "#ff9c28");
    line(hx + 4, hy + 5, hx + 2, hy + 4, "#d86c14");
    for (let y = hy; y <= ty; y++) {
      const x = Math.round(hx + (tx - hx) * (y - hy) / (ty - hy));
      let a1 = "#68c4ff", a2 = "#1c64d8";
      if (y < 7) { a1 = "#6c6488"; a2 = "#352c4c"; }
      else if ((y >= 11 && y < 14)) { a1 = "#f4f8ff"; a2 = "#98a8cc"; }
      else if (y >= ty - 1) { a1 = "#4c4460"; a2 = "#241c34"; }
      px(x, y, a1); px(x + 1, y, a2);
    }
    rect(hx, hy, 2, 1, "#b8b0d0");
    rect(tx - 1, ty, 4, 1, "#241c34");
    rect(tx, ty + 1, 2, 1, "#4c4460");
    if (up === 0 && Math.cos(a) < -0.6) { dot(tx - 2, ty + 1, "#a89870"); dot(tx + 3, ty + 1, "#a89870"); }
  };
  pole(6, 5, 0);
  pole(13, 12, Math.PI);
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
return nordic_walking_poles_8bit;
},
function(){
const corduroy_baker_pants_8bit = (() => {
  // コーデュロイパンツ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const sheen = 11 + Math.round(Math.sin(f / N * Math.PI * 2) * 8);
  const spans = y => y < 5 ? [[6, 17]] : y < 8 ? [[5, 18]] : y < 11 ? [[4, 19]]
    : y < 13 ? [[4, 10], [13, 19]] : y < 16 ? [[4, 9], [14, 19]] : [[3, 8], [15, 20]];
  for (let y = 2; y <= 20; y++) spans(y).forEach(([a, b]) => {
    for (let x = a; x <= b; x++) {
      const rib = x % 2 === 0;
      let c = rib ? "#b86c30" : "#8a461c";
      if (Math.abs(y - sheen) <= 1) c = rib ? (y === sheen ? "#ffc474" : "#e0944c") : "#a85c28";
      px(x, y, c);
    }
  });
  rect(6, 2, 12, 1, "#e09850");
  rect(6, 3, 12, 1, "#a85c28");
  rect(6, 4, 12, 1, "#4a200c");
  rect(11, 3, 2, 1, "#ffd048");
  line(11, 5, 11, 10, "#4a200c");
  [5, 14].forEach(x => {
    rect(x, 7, 5, 6, "#4a200c");
    rect(x, 7, 5, 2, "#f0ac64");
    rect(x + 1, 9, 3, 3, "#d08844");
    px(x + 2, 8, "#ffe0a8");
    px(x + 2, 9, "#a85c28"); px(x + 2, 10, "#a85c28"); px(x + 2, 11, "#a85c28");
    if (Math.abs(sheen - 10) <= 3) px(x + 1, Math.max(9, Math.min(11, sheen)), "#ffd898");
  });
  rect(3, 19, 6, 1, "#f0ac64"); rect(15, 19, 6, 1, "#f0ac64");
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
return corduroy_baker_pants_8bit;
},
function(){
const pomegranate_ruby_juice_8bit = (() => {
  // ザクロジュース　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 外周に濃い縁取りを付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const rows = [[5, 5, 12], [6, 5, 12], [7, 4, 13], [8, 3, 14], [9, 2, 15], [10, 2, 15], [11, 2, 15], [12, 2, 15],
    [13, 2, 15], [14, 2, 15], [15, 2, 15], [16, 3, 14], [17, 4, 13], [18, 5, 12]];
  const surf = x => 9 + Math.round(Math.sin(f / N * Math.PI * 2 + x * 0.45) * 1.1);
  rows.forEach(([y, a, b]) => {
    for (let x = a; x <= b; x++) {
      const s = surf(x);
      let c = "#e4f6ff";
      if (y === s) c = "#ff7c8c";
      else if (y > s) c = x > b - 3 || y > 16 ? "#98083c" : "#d01844";
      if (x === a || x === b) c = y >= s ? "#ff8c9c" : "#88c4e4";
      px(x, y, c);
    }
  });
  rect(5, 4, 8, 1, "#a8dcf4");
  rect(7, 19, 4, 1, "#a8d8f0");
  rect(5, 20, 8, 1, "#d4f2ff");
  [[4, 14], [7, 16], [10, 14], [6, 13], [10, 16]].forEach(([x, y], i) => {
    px(x + 1, y, "#ff3c58"); px(x, y + 1, "#ff3c58"); px(x + 1, y + 1, "#ff3c58");
    px(x, y, (Math.floor(f / 3) + i * 2) % 12 < 2 ? "#ffffff" : "#ff98a0");
  });
  rect(4, 11, 1, 3, "#ffd0d8"); px(5, 8, "#ffffff"); px(5, 7, "#ffffff");
  // ストロー
  line(10, 11, 15, 2, "#fffaf0"); line(11, 11, 16, 2, "#fffaf0");
  [[11, 9], [13, 6], [14, 4], [15, 2]].forEach(([x, y]) => { px(x, y, "#f0384c"); px(x + 1, y, "#f0384c"); });
  // 割ったザクロ
  rect(12, 12, 9, 9, "");
  rect(14, 12, 6, 1, "#251728"); rect(13, 13, 8, 8, "#251728");
  art(13, 13, [
    "..y.y...",
    "..rrrr..",
    ".rRRrrr.",
    "rRwwwwrr",
    "rwsSwsSr",
    "rwSwsSwd",
    "drwSwSdd",
    ".dddddd."
  ], { y: "#ffc040", r: "#e0303c", R: "#ff7c68", d: "#981830", w: "#ffe8c0", s: "#ff5070", S: "#c00c3c" });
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
return pomegranate_ruby_juice_8bit;
}
]);
