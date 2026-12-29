window.pixelBatch("7671-8bit",[
function(){
const food_karelian_rye_pie_8bit = (() => {
  // カレリアパイ　12fps・48コマ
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
  const lens = (cy, rx, ry, c) => {
    for (let x = 2; x <= 20; x++) {
      const u = (x - 11) / rx;
      if (Math.abs(u) > 1) continue;
      const h = ry * Math.pow(1 - Math.abs(u) ** 1.7, 1);
      for (let y = Math.round(cy - h); y <= Math.round(cy + h); y++) px(x, y, c);
    }
  };
  lens(15, 9.4, 5.2, "#7c3c18");
  lens(13, 9.4, 5.6, "#c07428");
  lens(12.6, 8.8, 4.8, "#e8a444");
  // ひだ折り
  for (let x = 4; x <= 18; x += 2) {
    const h = 5.6 * (1 - Math.abs((x - 11) / 9.4) ** 1.7);
    px(x, Math.round(13 - h) + 1, "#8c4818"); px(x + 1, Math.round(13 - h) + 1, "#ffd078");
    px(x, Math.round(13 + h) - 1, "#8c4818"); px(x + 1, Math.round(13 + h) - 1, "#ffc868");
  }
  lens(12.8, 6.6, 2.8, "#fff4dc");
  art(7, 11, [
    "..yyyyy..",
    "yhhyyyyoo",
    ".yyyyyoo.",
    "...ooo..."
  ], { y: "#ffcc24", h: "#fff47c", o: "#f09414" });
  const g1 = Math.floor(f / 4) % 6;
  px(8 + g1, 12, "#ffffff");
  if (f % 24 >= 16) px(16, 14, "#ffcc24");
  [[6, 0], [11, 1], [16, 2]].forEach(([x, seed]) => {
    for (let k = 0; k < 5; k++) {
      if ((k - Math.floor(f / 3) + seed * 2 + 48) % 8 >= 5) continue;
      dot(x + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12 + seed * 2)), 5 - k + (seed === 1 ? 0 : 1), "#9c90bc");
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
return food_karelian_rye_pie_8bit;
},
function(){
const carnival_strength_bell_8bit = (() => {
  // 力比べの打鐘台　12fps・48コマ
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
  // 縁取りを付けない光・湯気などの粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
  const rise = pulse(f, 9, 18, 21, 36);
  const ringing = f >= 18 && f < 32;
  const shake = ringing ? [1, 0, -1, 0][f % 4] : 0;
  // 台座
  rect(3, 18, 18, 2, "#b86c30"); rect(3, 18, 18, 1, "#e8a050"); rect(3, 20, 18, 1, "#6c3418");
  for (let x = 5; x <= 19; x += 4) px(x, 19, "#ffd848");
  // 赤白の柱
  for (let y = 7; y <= 17; y++) for (let x = 8; x <= 11; x++) {
    let c = (x + y) % 6 < 3 ? "#e8303c" : "#fff8f0";
    if (x === 11) c = c === "#e8303c" ? "#a81830" : "#c8b8cc";
    px(x, y, c);
  }
  // 鐘
  art(6 + shake, 2, [
    "...YY...",
    "..yYYo..",
    ".yYyyyo.",
    ".yYyyyo.",
    "yyYyyyoo",
    "ooooooOO"
  ], { Y: "#fff6a0", y: "#ffc828", o: "#e09414", O: "#a86010" });
  px(9 - shake, 8, "#a86010"); px(10 - shake, 8, "#ffc828");
  // 駆け上がるお守り
  const py = 16 - Math.round(rise * 7);
  art(7, py, [
    "rRRrrd",
    "rryyrd"
  ], { r: "#f03c44", R: "#ffa090", d: "#8c1028", y: "#ffd848" });
  // 打撃レバーとハンマー
  const hit = f >= 7 && f < 14;
  rect(14, hit ? 17 : 16, 5, hit ? 1 : 2, "#e8303c"); rect(14, hit ? 17 : 16, 5, 1, "#ff7c70");
  if (hit) {
    line(20, 12, 17, 15, "#c88c4c");
    art(14, 14, ["ss..", "sSSd", ".Sdd"], { s: "#e8f0ff", S: "#9ca8cc", d: "#58607c" });
    dot(13, 14, "#ffc020"); dot(13, 16, "#ffc020"); dot(19, 14, "#ffc020");
  } else {
    const back = f >= 3 && f < 7 ? 1 : 0;
    line(17, 16, 18, 11 - back, "#c88c4c");
    art(16, 8 - back, ["sssSd", "SSSSd", "ddddd"], { s: "#e8f0ff", S: "#9ca8cc", d: "#58607c" });
  }
  if (ringing) {
    const c = f % 4 < 2 ? "#ffa018" : "#f07010";
    dot(4, 3, c); dot(3, 5, c); dot(4, 7, c); dot(15, 3, c); dot(16, 5, c); dot(15, 7, c);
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
return carnival_strength_bell_8bit;
},
function(){
const electric_towel_rail_8bit = (() => {
  // 電気タオル掛け　12fps・36コマ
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
  const gleam = 3 + (Math.floor(f / 2) % 18);
  [3, 18].forEach(x => {
    for (let y = 3; y <= 20; y++) {
      const g1 = Math.abs(y - gleam) <= 1;
      px(x, y, g1 ? "#ffffff" : "#d8e4f8"); px(x + 1, y, g1 ? "#d8e4f8" : "#7c90b8");
    }
    rect(x, 2, 2, 1, "#ffffff");
  });
  [4, 9, 16].forEach(y => {
    rect(5, y, 13, 1, "#eef4ff"); rect(5, y + 1, 13, 1, "#8ca0c4");
  });
  // 掛けたタオル
  art(6, 8, [
    ".hhhhhhhhhs",
    "hhhhhhhhhss",
    "hWWWWWWWWss",
    "hWWWWsWWWWs",
    "hWWWWsWWWWs",
    "hWWWWWWWWWs",
    "hbbbbbbbbbs",
    "hWWWWsWWWWs",
    "hbbbbbbbbbs",
    "sWWWWsWWWWs",
    "s.s.s.s.s.s"
  ], { h: "#ffffff", W: "#fff2d8", s: "#d8bc98", b: "#e8a060" });
  rect(16, 18, 2, 2, "#ff4c30"); px(16, 18, f % 18 < 12 ? "#ffd0a0" : "#ff8c60");
  [[8, 0], [11, 2], [14, 4]].forEach(([x, s]) => {
    for (let k = 0; k < 3; k++) {
      if ((k - Math.floor(f / 3) + s + 36) % 6 >= 4) continue;
      dot(x + ((k + Math.floor(f / 6) + s) % 2), 7 - k, "#ff8c48");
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
return electric_towel_rail_8bit;
},
function(){
const pocket_abacus_ruler_8bit = (() => {
  // そろばん定規　12fps・36コマ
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
  const slide = pulse(f, 5, 12, 17, 27);
  const off = x => Math.round((11 - x) * 0.14);
  const glint = (f % N) - 6;
  for (let x = 2; x <= 20; x++) {
    const o = off(x);
    px(x, 8 + o, "#d4d8ec");
    px(x, 12 + o, "#ffe4a8");
    for (let y = 13; y <= 17; y++) px(x, y + o, Math.abs(x + y - 14 - glint) <= 1 ? "#ffd088" : "#e8a048");
    px(x, 18 + o, "#9c5c24");
    if (x > 2 && x < 20 && x % 2 === 1) {
      px(x, 13 + o, "#5c2c14");
      if (x % 4 === 3) px(x, 14 + o, "#5c2c14");
    }
  }
  [2, 20].forEach(x => { for (let y = 6; y <= 12; y++) px(x, y + off(x), y === 6 ? "#ffd090" : "#a86428"); });
  const bead = x => {
    art(x, 6 + off(x + 1), [
      ".r.",
      "hrr",
      "hrr",
      "rrd",
      ".d."
    ], { h: "#ffc0b0", r: "#f0343c", d: "#a01430" });
  };
  const move = Math.round(slide * 2);
  bead(3);
  bead(7 + move);
  bead(13 - move);
  bead(17);
  if (f >= 12 && f < 18) spark(11, 3, "#ffb020", f < 15);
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
return pocket_abacus_ruler_8bit;
},
function(){
const accordion_wall_peg_rack_8bit = (() => {
  // 伸縮フックラック　12fps・48コマ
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
  const s = Math.sin(f / N * Math.PI * 2);
  const w = 5 + s * 0.35, h = Math.round(6 - s * 1.2);
  const X = i => Math.round(11 + (i - 1.5) * w);
  const top = 11 - h, bot = 11 + h;
  // 交差する太い木桟
  for (let i = 0; i < 3; i++) {
    const a = i % 2 ? bot : top, b = i % 2 ? top : bot;
    line(X(i), a, X(i + 1), b, "#e8a050"); line(X(i), a + 1, X(i + 1), b + 1, "#a45c28");
    line(X(i), b, X(i + 1), a, "#e8a050"); line(X(i), b + 1, X(i + 1), a + 1, "#a45c28");
  }
  const gx = 2 + Math.floor(f / 2);
  for (let y = 4; y <= 18; y++) {
    const x = gx + Math.floor((17 - y) / 4);
    if (x < S && g[y * S + x]) px(x, y, "#ffe0a8");
  }
  const peg = (x, y) => art(x - 1, y - 1, [
    ".l.",
    "lhm",
    ".m."
  ], { l: "#ffd494", h: "#fff8e0", m: "#8c441c" });
  for (let i = 0; i < 4; i++) { peg(X(i), top); peg(X(i), bot); }
  for (let i = 0; i < 3; i++) peg(Math.round((X(i) + X(i + 1)) / 2), 11);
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
return accordion_wall_peg_rack_8bit;
},
function(){
const bench_power_supply_8bit = (() => {
  // 安定化電源　12fps・48コマ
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 外周に濃い輪郭を足して描き出す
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
    art(2, 3, [
      ".HHHHHHHHHHHHHHHHH.",
      "HWWWWWWWWWWWWWWWWWs",
      "WWddddddWWWddddddWs",
      "WdccccccdWdccccccds",
      "WdccccccdWdccccccds",
      "WdccccccdWdccccccds",
      "WdccccccdWdccccccds",
      "WWddddddWWWddddddWs",
      "WWWWWWWWWWWWWWWWWWs",
      "WssssssssssssssssWs",
      "WWnnnWWnnnWWWWWWWWs",
      "WnNNNnnNNNnWrrWkkWs",
      "WnNNNnnNNNnWrRWkGWs",
      "WWnnnWWnnnWWWWWWWWs",
      "sssssssssssssssssss",
      ".ff.............ff."
    ], { H: "#ffffff", W: "#e3e9f3", s: "#a9b4ca", d: "#4a5270", c: "#fff4d2", n: "#2f3352", N: "#6c7596", r: "#e8323c", R: "#8f1524", k: "#3a3f56", G: "#12141f", f: "#4a5270" });
    const t = f % 48;
    let v = t < 8 ? 0 : t < 16 ? (t - 8) / 7 : t < 38 ? 1 : (47 - t) / 10;
    if (t === 17 || t === 18) v = 1.16;
    if (t === 19 || t === 20) v = 0.9;
    for (const cx of [6, 15]) {
      for (let i = 0; i < 4; i++) px(cx + i, 6, "#e86a50");
      const a = -0.95 + 1.75 * v;
      line(cx + 1, 9, cx + 1 + Math.round(Math.sin(a) * 3.4), 9 - Math.round(Math.cos(a) * 3.4), "#14101c");
      px(cx + 1, 9, "#e8323c");
    }
    const ok = t >= 21 && t < 38;
    px(11, 11, ok ? "#3df06a" : "#2f6a48");
    if (ok && t % 8 < 4) px(11, 10, "#b8ffc8");
    px(4 + (t >= 16 && t < 38 ? 1 : 0), 14, "#ffffff");
    px(10 + (t >= 16 && t < 38 ? 1 : 0), 14, "#ffffff");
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
return bench_power_supply_8bit;
},
function(){
const electromagnetic_rail_roll_8bit = (() => {
  // 電磁レール　12fps・48コマ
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
  // 外周に濃い輪郭を足して描き出す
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
    // U字磁石
    rect(2, 2, 12, 4, "#e53945"); rect(2, 2, 12, 1, "#ff8a86"); rect(2, 6, 4, 5, "#e53945"); rect(5, 5, 1, 6, "#a41d38");
    rect(2, 11, 4, 5, "#2f68d8"); rect(2, 16, 12, 4, "#2f68d8"); rect(5, 11, 1, 6, "#1c3f96"); rect(2, 19, 12, 1, "#1c3f96");
    rect(2, 3, 1, 8, "#ff8a86"); rect(2, 11, 1, 8, "#72a8ff");
    rect(14, 2, 2, 4, "#d8dfea"); rect(14, 16, 2, 4, "#d8dfea"); rect(14, 5, 2, 1, "#8b95ad"); rect(14, 19, 2, 1, "#8b95ad");
    // 銅レール
    for (const y of [8, 14]) {
      rect(6, y, 15, 1, "#ffb25c"); rect(6, y + 1, 15, 1, "#b0582a");
    }
    // 往復して転がる銀の棒
    const go = t < 24 ? t / 23 : (47 - t) / 23;
    const e = go * go * (3 - 2 * go);
    const x = 8 + Math.round(e * 9);
    rect(x, 7, 3, 10, "#c5cedd"); rect(x, 7, 1, 10, "#ffffff"); rect(x + 2, 7, 1, 10, "#6f7a96");
    const roll = Math.floor(e * 18);
    for (let y = 7; y < 17; y++) if ((y + (t < 24 ? roll : -roll) + 40) % 4 === 0) rect(x, y, 3, 1, "#7f8aa6");
    // 青い電流の光
    const dir = t < 24 ? 1 : -1;
    for (const [y, off] of [[8, 0], [14, 5]]) {
      const p = 6 + ((((f * dir + off) % 12) + 12) % 12);
      for (let i = 0; i < 3; i++) if (p + i < x) px(p + i, y, i === 1 ? "#ffffff" : "#35d6ff");
    }
    if (f % 6 < 3) { dot(x + 1, 5, "#22b8f0"); dot(x, 4, "#22b8f0"); dot(x + 1, 18, "#22b8f0"); }
    else { dot(x + 1, 5, "#22b8f0"); dot(x + 2, 18, "#22b8f0"); dot(x + 1, 19, "#22b8f0"); }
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
return electromagnetic_rail_roll_8bit;
},
function(){
const sink_strainer_flower_8bit = (() => {
  // 花形ゴミ受け　12fps・48コマ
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
  // 外周に濃い輪郭を足して描き出す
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
    const t = f % 48, cx = 11, cy = 11.6;
    const petals = [0, 1, 2, 3, 4].map(i => {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      return [Math.round(cx + Math.cos(a) * 5.2), Math.round(cy + Math.sin(a) * 5.2)];
    });
    // 花びら（縁を濃くして一枚ずつ分ける）
    petals.forEach(([x, y]) => {
      art(x - 4, y - 4, [
        "..kkkkk..",
        ".khhhaak.",
        "khhaaaaak",
        "khaaaaaak",
        "kaaaaaabk",
        "kaaaaabbk",
        "kaaaabbbk",
        ".kabbbbk.",
        "..kkkkk.."
      ].slice(0, 9), { k: "#0a5c94", h: "#a6f4ff", a: "#2cc4ee", b: "#1490d0" });
    });
    // 規則正しい水切り穴
    petals.forEach(([x, y]) => {
      for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2]]) {
        if (Math.hypot(x + dx - cx, y + dy - cy) < 4) continue;
        px(x + dx, y + dy, "#073d6e");
      }
      px(x, y, "#073d6e");
    });
    // ゆれる中心の花びら
    const tw = Math.sin(t / 48 * Math.PI * 4) * 0.6;
    for (let y = 7; y <= 16; y++) for (let x = 6; x <= 16; x++) {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      const lim = 3.1 + Math.cos((Math.atan2(dy, dx) - tw) * 5) * 0.9;
      if (r > lim + 0.9) continue;
      px(x, y, r > lim ? "#0a5c94" : r < 1.2 ? "#ffd8f0" : dx + dy > 1.5 ? "#8cdcf8" : "#e4fdff");
    }
    for (let i = 0; i < 4; i++) {
      const a = tw * 1.6 + i * Math.PI / 2 - 0.8;
      px(Math.round(cx + Math.cos(a) * 1.7), Math.round(cy + Math.sin(a) * 1.7), "#1490d0");
    }
    // 水滴のきらめき
    [[7, 9, 0], [17, 10, 16], [8, 17, 32]].forEach(([x, y, st]) => {
      const k = (t - st + 48) % 48;
      if (k < 14) px(x, y, "#ffffff");
      if (k >= 4 && k < 10) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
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
return sink_strainer_flower_8bit;
},
function(){
const fx_confetti_star_popper_8bit = (() => {
  // 星の祝砲　12fps・48コマ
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足して描き出す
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
    const t = (f + 24) % 48;
    const grow = t < 10 ? 0.35 + 0.65 * (1 - Math.pow(1 - t / 10, 2)) : 1;
    const kick = t < 4 ? 1 : 0;
    // 紙テープ
    [["#e8323c", -1.52, 13], ["#1f7ae0", -0.84, 14], ["#25b85a", -0.08, 12]].forEach(([col, a, len], i) => {
      const L = len * grow;
      for (let s = 0; s <= L; s += 0.45) {
        const w = Math.sin(s * 0.95 - f * Math.PI / 6 + i * 1.7) * Math.min(1.3, s / 4);
        const x = 8 + Math.cos(a) * s - Math.sin(a) * w;
        const y = 15 + Math.sin(a) * s + Math.cos(a) * w;
        if (x >= 2 && x <= 20 && y >= 2 && y <= 20) px(x, y, col);
      }
    });
    // クラッカー本体
    for (let i = 0; i < 8; i++) {
      const x = 2 + i - kick, y = 20 - i + kick;
      const hw = Math.round(i * 0.42);
      for (let k = -hw; k <= hw; k++) {
        const col = (i + 1) % 4 < 2 ? (k > 0 ? "#b31c3c" : "#f0475a") : (k > 0 ? "#bcc4da" : "#ffffff");
        px(Math.max(2, x + k), Math.min(20, y + k), col);
        if (k < hw) px(Math.max(2, x + k + 1), Math.min(20, y + k), col);
      }
    }
    line(8 - kick, 11 + kick, 12 - kick, 15 + kick, "#ffd23a");
    // 金の星
    function star(x, y, big) {
      px(x, y, "#fff6b0"); px(x - 1, y, "#ffc21c"); px(x + 1, y, "#ffc21c"); px(x, y - 1, "#ffc21c"); px(x, y + 1, "#e08a10");
      if (big) { px(x - 1, y + 1, "#e08a10"); px(x + 1, y + 1, "#e08a10"); }
    }
    const r = grow;
    star(Math.round(8 + 5 * r), Math.round(15 - 12 * r), f % 12 < 6);
    star(Math.round(8 + 11 * r), Math.round(15 - 5 * r), f % 12 >= 6);
    // 舞い落ちる紙吹雪
    [["#e8323c", 4, 0], ["#25b85a", 7, 30], ["#8a4ae0", 19, 12], ["#1f7ae0", 17, 36], ["#ff77b0", 14, 22]].forEach(([col, x, s]) => {
      const k = (f + s) % 48;
      const y = 2 + Math.floor(k * 18 / 48);
      const dx = Math.round(Math.sin(k * Math.PI / 6));
      dot(x + dx, y, col);
      dot(x + dx + (k % 8 < 4 ? 1 : 0), y + (k % 8 < 4 ? 0 : 1), col);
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
return fx_confetti_star_popper_8bit;
},
function(){
const anteater_long_tongue_8bit = (() => {
  // アリクイの舌　12fps・48コマ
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
  // 外周に濃い輪郭を足して描き出す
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
    const t = (f + 18) % 48;
    art(2, 3, [
      "..ee.........",
      ".eEEe........",
      ".eEBBBB......",
      ".BBBBBBBB....",
      "BLLBwkBBBB...",
      "BLBBkkBBBBB..",
      "BBBppBBBBBBB.",
      "BBBBBDDBBBBBn",
      "BBBBD..DDBBnn",
      "WWBBD....DDD.",
      "kWWBBD.......",
      "kkWWBD.......",
      "kkkWWBD......",
      "BkkkWWD......",
      "BBkkkWBD.....",
      "LBBkkkBD.....",
      "LLBBkkBD....."
    ], { e: "#6b3e26", E: "#f0a488", B: "#b06e3e", L: "#d89a60", D: "#70401f", k: "#2a1c24", W: "#fff2dc", w: "#ffffff", p: "#ee8a7a", n: "#4a2c28" });
    // 伸びて巻き戻る舌
    const k = t < 6 ? 0.1 : t < 16 ? 0.1 + 0.9 * (t - 6) / 10 : t < 34 ? 1 : t < 44 ? 1 - 0.9 * (t - 34) / 10 : 0.1;
    const len = 1 + Math.round(k * 10);
    const pts = [[14, 12], [15, 13], [15, 14], [16, 15], [17, 16], [18, 16], [19, 15], [20, 14], [20, 13], [19, 12], [18, 13]];
    const lick = t >= 18 && t < 34 ? Math.round(Math.sin((t - 18) * Math.PI / 4)) : 0;
    for (let i = 0; i < len; i++) {
      let [x, y] = pts[i];
      if (i >= 4 && i < 7) y += lick;
      px(x, y, i === len - 1 ? "#ffb0c4" : "#ff5c8c");
      if (i < 7) px(x, y + 1, "#c82c60");
    }
    if (t >= 20 && t < 32 && t % 6 < 3) { dot(16, 19, "#ff8cac"); dot(20, 18, "#ff8cac"); }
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
return anteater_long_tongue_8bit;
}
]);
