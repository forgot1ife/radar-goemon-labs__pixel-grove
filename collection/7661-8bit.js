window.pixelBatch("7661-8bit",[
function(){
const velvet_ring_cushion_8bit = (() => {
  // 指輪の枕飾り　12fps・48コマ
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
  art(4, 12, [
    "..HHHHHHHHHHHH..",
    ".HRRRRrrrrRRRRr.",
    "HRRRRRRRRRRRRRRr",
    "RHRRRRRRRRRRRRrr",
    "RRRRRRRRRRRRRrrr",
    ".rrrrrrrrrrrrrr.",
    "..dddddddddddd.."
  ], { H: "#ff6c74", R: "#cc1c3c", r: "#940c34", d: "#640828" });
  // 中央のリボン
  art(7, 14, [
    "Ww......wW",
    "WWwwWWwwWW",
    ".wwWWWWww.",
    "..W.ww.W..",
    ".W......W."
  ], { W: "#fff6e8", w: "#d8c0d8" });
  // 金の指輪（内側は背景色を抜いて輪にする）
  art(7, 5, [
    "..YYYYYy..",
    ".YYyyyyoo.",
    "YYy....yoo",
    "Yy......yo",
    "Yy......yo",
    "Yy......yo",
    "YYy....yoo",
    ".YYyyyyoo.",
    "..yooooo.."
  ], { Y: "#fff08c", y: "#ffc428", o: "#c07c10" });
  art(9, 2, [
    ".wggb.",
    "wgGGbB",
    ".GbbB.",
    "..BB.."
  ], { g: "#d8fbff", w: "#ffffff", G: "#8ce4ff", b: "#38a8f0", B: "#1c64c0" });
  // 四隅の房
  const sw = Math.round(Math.sin(f / N * Math.PI * 4));
  [[4, 12], [19, 12]].forEach(([x, y]) => { px(x, y, "#ffd840"); px(x, y - 1, "#fff0a0"); });
  [[5, 16, 1], [18, 16, -1]].forEach(([x, y, d]) => {
    px(x, y, "#fff0a0"); px(x, y + 1, "#e89c18");
    const o = sw * d;
    rect(x - 1 + o, y + 2, 3, 2, "#ffc830");
    px(x + o, y + 3, "#b87410"); px(x - 1 + o, y + 4, "#ffd840"); px(x + 1 + o, y + 4, "#ffd840");
  });
  const orbit = [[9, 7], [8, 8], [7, 9], [7, 10], [8, 11], [9, 12], [14, 12], [15, 11], [16, 10], [16, 9], [15, 8], [14, 7]];
  const q = orbit[Math.floor(f / 2) % orbit.length];
  px(q[0], q[1], "#fffef0");
  if (f % 24 < 10) spark(15, 3, "#ffffff", f % 24 > 2 && f % 24 < 7);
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
return velvet_ring_cushion_8bit;
},
function(){
const stained_veneer_sheets_8bit = (() => {
  // 突板の三色シート　12fps・48コマ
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
  const flex = Math.sin(f / N * Math.PI * 2);
  const sheet = (deg, len, cols, seed) => {
    const a = deg * Math.PI / 180, cells = [];
    for (let y = 1; y < S - 1; y++) for (let x = 2; x < S - 2; x++) {
      const dx = x - 11.5, dy = 20.2 - y;
      const u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
      const bend = flex * 0.6 * Math.pow(Math.max(0, v) / len, 2);
      if (Math.abs(u - bend) <= 2.6 && v >= 0 && v <= len) cells.push([x, y, u - bend, v]);
    }
    const inside = new Set(cells.map(([x, y]) => y * S + x));
    cells.forEach(([x, y]) => {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => {
        if (!inside.has((y + j) * S + x + i) && g[(y + j) * S + x + i]) px(x + i, y + j, "#251728");
      });
    });
    const sweep = (f / N) * 34 - 6;
    cells.forEach(([x, y, u, v]) => {
      let c = cols[0];
      if (Math.abs(u - Math.sin(v * 0.6 + seed) * 0.9) < 0.55) c = cols[1];
      const d = x + (20 - y) * 0.6 - sweep;
      if (d >= 0 && d < 2.2) c = cols[2];
      px(x, y, c);
    });
  };
  sheet(-27, 14, ["#fce8bc", "#d4a060", "#ffffff"], 1);
  sheet(0, 17.6, ["#eea030", "#a85810", "#ffd870"], 3);
  sheet(27, 14, ["#90481c", "#4c200c", "#d08850"], 5);
  rect(11, 18, 2, 2, "#ffd848"); px(11, 18, "#fff6b0"); px(12, 19, "#a86c10");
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
return stained_veneer_sheets_8bit;
},
function(){
const taisho_koto_keys_8bit = (() => {
  // 大正琴　12fps・40コマ
  const S = 24, N = 40;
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
  const active = Math.floor(f / 4) % 10;
  // 胴
  rect(2, 10, 19, 2, "#e07038");
  rect(2, 12, 19, 4, "#5a1c14");
  rect(2, 16, 19, 3, "#a8361c");
  rect(2, 16, 19, 1, "#ffc840");
  rect(2, 18, 19, 1, "#6c1c10");
  rect(3, 19, 3, 1, "#4c140c"); rect(17, 19, 3, 1, "#4c140c");
  rect(2, 12, 2, 4, "#ffc840"); rect(19, 12, 2, 4, "#c88c20");
  px(2, 13, "#5a1c14"); px(2, 15, "#5a1c14");
  // 金属弦
  const shine = 4 + (f * 2) % 16;
  [13, 15].forEach((y, k) => {
    for (let x = 4; x <= 18; x++) {
      const near = Math.abs(x - (shine + k * 3) % 19) <= 1;
      px(x, y, near ? "#ffffff" : "#9ca8c8");
    }
  });
  // 鍵盤の台
  rect(4, 9, 15, 2, "#7c2c18");
  for (let i = 0; i < 9; i++) {
    const back = i % 2 === 0;
    const x = back ? 4 + (i / 2) * 3.25 : 5.5 + ((i - 1) / 2) * 3.4;
    const down = active === i ? 1 : 0;
    const kx = Math.round(x), ky = (back ? 4 : 7) + down;
    rect(kx, ky + 2, 1, (back ? 4 : 2) - down, "#c8d0e8");
    rect(kx, ky, 2, 2, down ? "#ffe060" : "#ffffff");
    px(kx + 1, ky + 1, down ? "#e89c20" : "#b4bcd8");
    if (down) { px(kx, 12, "#fff6c0"); px(kx + 1, 14, "#fff6c0"); }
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
return taisho_koto_keys_8bit;
},
function(){
const flamingo_curved_beak_8bit = (() => {
  // フラミンゴの嘴　12fps・24コマ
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
  const open = [0, 1, 2, 1][Math.floor(f / 3) % 4];
  const pal = { H: "#ffc4d4", P: "#ff86a8", p: "#d8507c", w: "#ffe0e0", q: "#f0b0b8", k: "#2a2038", j: "#5c4c70", y: "#ffd030", e: "#181020" };
  // 下嘴
  art(10, 9 + open, [
    "qqqq.....",
    ".qqqqk...",
    "...qkkk..",
    "....kkk..",
    ".....kk.."
  ], pal);
  // 頭・首・上嘴
  art(2, 2, [
    "....HHHPP.........",
    "..HHPPPPPPP.......",
    ".HHPPPPPPPPP......",
    ".HPPPyyPPPPwww....",
    "HPPPPyePPPwwwwww..",
    "PPPPPPPPPpwwwwwwj.",
    "PPPPPPPPppqqqwwkkk",
    "pPPPPPPp....qqkkkk",
    "pPPPPp........jkkk",
    "HPPPp.........kkkk",
    "HPPp..........kkk.",
    "HPPp...........k..",
    "HPPp..............",
    "HPPPp.............",
    ".HPPPp............",
    "..pPPPp..........."
  ], pal);
  if (open > 0) line(12, 9, 16, 9, "#6c2444");
  // 水面
  rect(9, 19, 12, 1, "#58c0f8");
  rect(10, 20, 10, 1, "#1c78d0");
  for (let x = 9; x <= 20; x++) if ((x + 40 - Math.floor(f / 2)) % 6 < 2) px(x, 19, "#d8f6ff");
  const t = f % 12;
  if (t < 8) { dot(16, 15 + Math.floor(t / 2), "#48a8f0"); }
  if (t >= 4) { dot(21, 17 - Math.floor((t - 4) / 3), "#48a8f0"); dot(13, 17 - Math.floor((t - 4) / 3), "#48a8f0"); }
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
return flamingo_curved_beak_8bit;
},
function(){
const hospital_bed_table_8bit = (() => {
  // 介護用ベッドテーブル　12fps・48コマ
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
  const dy = -Math.round(pulse(f, 6, 18, 28, 42) * 2);
  // 鉄脚
  line(6, 16, 20, 16, "#aab4d0");
  line(3, 18, 17, 18, "#f4f8ff");
  line(17, 18, 20, 16, "#d4dcf0");
  rect(16, 14, 3, 4, "#d4dcf0"); rect(18, 14, 1, 4, "#8c96b8");
  rect(17, 9 + dy, 1, 6 - dy, "#f4f8ff");
  rect(18, 9 + dy, 1, 5 - dy, "#aab4d0");
  [[3, 19], [6, 17], [16, 19], [19, 17]].forEach(([x, y]) => {
    rect(x, y, 2, 2, "#342c48"); px(x, y, "#7c7498");
  });
  // 木目天板
  const y = 8 + dy;
  rect(3, y, 18, 1, "#ffdc98");
  rect(2, y + 1, 18, 1, "#f0b464");
  rect(2, y + 2, 18, 1, "#a8662c");
  [[5, 2], [11, 3], [17, 2]].forEach(([x, w]) => rect(x, y + 1, w, 1, "#d8903c"));
  rect(5, y + 3, 14, 1, "#d4dcf0");
  // コップと本
  art(5, y - 4, [
    "wwww..",
    "bbbbww",
    "bbbb.w",
    "BBBBw."
  ], { w: "#e8f8ff", b: "#48b0f8", B: "#1c68c0" });
  rect(12, y - 2, 6, 1, "#48d8b0"); rect(12, y - 1, 6, 1, "#fffaf0");
  px(12, y - 1, "#1c8c74"); px(12, y - 2, "#1c8c74");
  const t = f % 16;
  if (t < 12) dot(6 + (Math.floor(t / 4) % 2), Math.max(1, y - 6 - Math.floor(t / 6)), "#9890b8");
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
return hospital_bed_table_8bit;
},
function(){
const mon_candle_wax_knight_8bit = (() => {
  // 蝋燭の小騎士　12fps・36コマ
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
  const bob = f % 18 < 9 ? 0 : 1;
  const flick = Math.round(Math.sin(f / N * Math.PI * 4) * 1);
  const pal = { W: "#fffaea", s: "#d8c4d0", S: "#a890ac", k: "#2c1c38", y: "#ffd840", r: "#e8344c", R: "#ff7c78" };
  // 体と足
  art(6, 14, [
    ".sWWWWWWWs.",
    "WsWWWsWWWsS",
    "WrrrryrrrrS",
    ".WWWWWsWWs.",
    "WWsWWWWWsWS"
  ], pal);
  rect(7, 19, 3, 2, "#c8b0c0"); rect(13, 19, 3, 2, "#a890ac");
  // 兜
  art(5, 6 + bob, [
    "...WWWWWWs...",
    ".WWWWWWWWWss.",
    "WWWWWWWWWWWss",
    "WWkkkkkkkkkss",
    "WWkyykkkyykss",
    "sWkyykkkyyksS",
    ".WWkkkkkkkWs.",
    ".WsWWsWWWsWs.",
    ".W..s..W..s.."
  ], pal);
  px(4, 10 + bob, "#fffaea"); px(4, 11 + bob, "#d8c4d0"); px(17, 12 + bob, "#d8c4d0");
  // 頭の炎
  const top = 3 + bob;
  px(11 + flick, top - (f % 6 < 3 ? 1 : 0), "#ff6418");
  rect(10 + Math.max(0, flick), top, 2, 1, "#ff7c1c");
  rect(10, top + 1, 4, 2, "#ff9c20");
  rect(11, top + 1, 2, 2, "#ffe048");
  px(11, top + 2, "#fffbd0");
  rect(11, top + 3, 1, 1, "#4c2c34");
  // 盾
  art(2, 13, [
    ".yyy.",
    "yrRry",
    "yRWry",
    "yrrry",
    ".yry.",
    "..y.."
  ], { y: "#ffc430", r: "#d8243c", R: "#ff7c78", W: "#fffaea" });
  // マッチ槍（構え直し）
  const up = Math.round(pulse(f, 8, 13, 22, 28) * 3);
  rect(19, 9 - up, 1, 11, "#c88c4c");
  rect(18, 6 - up, 3, 3, "#e8283c");
  px(19, 5 - up, "#ff6c5c"); px(18, 6 - up, "#ff9c88");
  rect(17, 15 - up, 2, 2, "#fffaea"); px(19, 15 - up, "#d8c4d0");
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
return mon_candle_wax_knight_8bit;
},
function(){
const park_hammock_posts_8bit = (() => {
  // 公園のハンモック柱　12fps・48コマ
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
  [3, 17].forEach(x => {
    rect(x, 3, 4, 17, "#b06c30");
    rect(x, 3, 1, 17, "#e8a860");
    rect(x + 3, 3, 1, 17, "#70381c");
    rect(x + 1, 2, 2, 1, "#ffd090");
    rect(x, 3, 4, 1, "#f4bc78");
    px(x + 2, 9, "#70381c"); px(x + 2, 10, "#70381c"); px(x + 1, 13, "#70381c"); px(x + 2, 16, "#70381c");
    rect(x, 5, 4, 2, "#8c96bc"); rect(x, 5, 4, 1, "#f4f8ff");
  });
  const a = Math.round(Math.sin(f / N * Math.PI * 4)), b = Math.round(Math.sin(f / N * Math.PI * 4 - 1.2));
  // 腕木の先から鎖で下がる吊り金具の輪
  const ring = (ax, sw) => {
    px(ax, 6, "#f4f8ff"); px(ax, 7, "#8c96bc");
    px(ax + Math.round(sw / 2), 8, "#f4f8ff"); px(ax + sw, 9, "#8c96bc");
    art(ax - 2 + sw, 10, [
      "..w..",
      ".w.s.",
      "w...s",
      ".sss."
    ], { w: "#ffffff", s: "#a4aed0" });
  };
  line(7, 5, 8, 5, "#e8f0ff"); line(15, 5, 16, 5, "#e8f0ff");
  ring(8, a);
  ring(15, b);
  [2, 15].forEach(x => {
    art(x, 18, [
      "..g...",
      ".gGg.g",
      "gGGdGG"
    ], { g: "#8ce050", G: "#48b038", d: "#287030" });
  });
  const lx = 11 + Math.round(Math.sin(f / N * Math.PI * 2) * 2);
  const ly = 19 - Math.round(Math.abs(Math.sin(f / N * Math.PI * 6)) * 2);
  dot(lx, ly, "#68c040"); dot(lx + 1, ly, "#a8e860");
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
return park_hammock_posts_8bit;
},
function(){
const brick_aqueduct_channel_8bit = (() => {
  // レンガの高架水路　12fps・24コマ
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
  rect(3, 4, 17, 1, "#c8c4d8");
  rect(2, 5, 19, 4, "#2c90e8");
  rect(2, 5, 19, 1, "#1c60b8");
  for (let x = 2; x <= 20; x++) {
    const p = (x + 48 - Math.floor(f / 2)) % 12;
    if (p < 3) px(x, 6, "#b8ecff");
    if ((p + 6) % 12 < 3) px(x, 8, "#78ccff");
    if (p === 7) px(x, 7, "#ffffff");
  }
  rect(2, 4, 1, 6, "#e8e4f0"); rect(20, 4, 1, 6, "#8c86a4");
  rect(2, 9, 19, 1, "#f4f0fa");
  rect(2, 10, 19, 2, "#aaa4bc");
  for (let x = 5; x < 20; x += 5) px(x, 11, "#76708c");
  // 二連アーチ
  for (let y = 12; y <= 19; y++) for (let x = 3; x <= 19; x++) {
    const hole = [7, 15].some(c => Math.abs(x - c) <= 2 && (y >= 16 || Math.hypot(x - c, (y - 16) * 1.0) <= 2.6));
    if (hole) continue;
    const row = Math.floor((y - 12) / 2);
    let c = (y - 12) % 2 === 0 ? "#e8583c" : "#c03428";
    if ((x + row * 2) % 4 === 0) c = "#f0b498";
    px(x, y, c);
  }
  [7, 15].forEach(c => { px(c, 12, "#ffd8b8"); px(c - 2, 13, "#ffc0a0"); px(c + 2, 13, "#ffc0a0"); });
  rect(2, 20, 3, 1, "#8c86a4"); rect(10, 20, 3, 1, "#8c86a4"); rect(18, 20, 3, 1, "#8c86a4");
  const t = f % 12;
  if (t < 6) dot(5 + t * 2, 3, "#58c8ff");
  dot(3 + (t + 8) % 12, 3 - (t % 2), "#a8e4ff");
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
return brick_aqueduct_channel_8bit;
},
function(){
const bg_saffron_purple_field_8bit = (() => {
  // サフランの段畑　12fps・48コマ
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
  [[2, "#8c7cd0"], [4, "#b4a0e4"], [6, "#ffd4cc"]].forEach(([y, c]) => rect(2, y, 19, 2, c));
  oval(15.5, 5.5, 2.5, 2.5, "#fff0a8"); px(15, 4, "#ffffff");
  for (let x = 2; x <= 20; x++) {
    const h = Math.round(Math.sin(x * 0.5 + 1) * 1.2);
    for (let y = 8 + h; y <= 9; y++) px(x, y, "#7c6cb0");
  }
  rect(2, 10, 19, 2, "#6ca060"); rect(2, 12, 19, 1, "#8c5844");
  rect(2, 13, 19, 8, "#3c7440");
  rect(2, 13, 19, 1, "#5c9450");
  for (let x = 3; x <= 19; x += 2) px(x, 10 + (x % 4 === 1 ? 1 : 0), x % 3 ? "#a868e0" : "#e0b0ff");
  // 手前の大きな花
  const flower = (x, y, ph) => {
    const s = Math.round(Math.sin(f / N * Math.PI * 4 + ph) * 0.8);
    px(x, y + 2, "#98d860"); px(x, y + 3, "#98d860"); px(x - 1, y + 3, "#78b848"); px(x + 1, y + 2, "#78b848");
    art(x - 2 + s, y - 2, [
      ".l.l.",
      "llrll",
      "lvrvl",
      ".vvv."
    ], { l: "#d8a0ff", v: "#9440e0", r: "#ff2c3c" });
    px(x + s, y - 3, "#ffc020");
  };
  flower(5, 17, 0); flower(11, 16, 2); flower(17, 17, 4);
  const drift = Math.floor(f / 2);
  for (let x = 2; x <= 20; x++) {
    if ((x + 48 - drift) % 24 < 9) px(x, 9, "#f4e8ff");
    if ((x + 52 - drift) % 24 < 5) px(x, 8, "#f4e8ff");
    if ((x + 36 - drift) % 24 < 6) px(x, 12, "#d8ccf0");
  }
  [[2, 2], [20, 2], [2, 20], [20, 20]].forEach(([x, y]) => px(x, y, ""));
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
return bg_saffron_purple_field_8bit;
},
function(){
const animal_bearded_reedling_8bit = (() => {
  // ヒゲガラ　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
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
  const puff = pulse(f, 4, 10, 18, 24);
  const tilt = f >= 26 && f < 34 ? -1 : f >= 36 && f < 45 ? 1 : 0;
  line(15, 15, 19, 19, "#c87430"); line(16, 15, 20, 19, "#8c441c"); line(14, 16, 18, 20, "#e89c48");
  rect(3, 20, 15, 1, "#d8b448");
  // 胴
  oval(10.5, 14, 6.6 + puff * 1.2, 4.8, "#d88434");
  oval(10, 15, 4.6 + puff, 3.4, "#ffd8a8");
  art(14, 12, [
    "aaa.",
    "awwa",
    "kkwa",
    ".akk"
  ], { a: "#a4501c", w: "#fff4e4", k: "#2c1c28" });
  const pal = { h: "#8cb0d8", H: "#cce4fc", Y: "#ffc820", K: "#181020", O: "#ff9c18", o: "#ffd040", w: "#eef4ff" };
  const hx = 5 + tilt;
  art(hx, 3, [
    "...HHhhh...",
    ".HHHhhhhhh.",
    "HHhhhhhhhhh",
    "hhhhhhhhhhh"
  ], pal);
  // 目から垂れる黒いひげ（傾げる側が下がる）
  const lid = f >= 42 && f < 44;
  art(hx, 7 + (tilt < 0 ? 1 : 0), [
    lid ? "hKKhh" : "hYKhh",
    "hhKKh",
    "hwKKw",
    "wKKKw",
    "wKKww",
    ".KK.."
  ], pal);
  art(hx + 6, 7 + (tilt > 0 ? 1 : 0), [
    lid ? "hhKKh" : "hhKYh",
    "hKKhh",
    "wKKwh",
    "wKKKw",
    "wwKKw",
    "..KK."
  ], pal);
  rect(hx + 5, 7, 1, 1, "#8cb0d8");
  art(hx + 5, 8, ["o", "O", "w", "w"], pal);
  rect(8, 19, 1, 1, "#4c2c20"); rect(12, 19, 1, 1, "#4c2c20");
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
return animal_bearded_reedling_8bit;
}
]);
