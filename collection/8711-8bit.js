window.pixelBatch("8711-8bit",[
function(){
const terr_badlands_hoodoo_stripes_8bit = (() => {
  // 橙と白の縞層が削り出された悪地の岩丘　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const rows = [
    "........XXX.........",
    "....XX.XXXXX........",
    "...XXXX.XXX....XXX..",
    "....XX..XXX...XXXXX.",
    "....XX..XXXX...XXX..",
    "...XXXX.XXXX...XX...",
    "...XXXX.XXXXX..XXX..",
    "...XXXXXXXXXXXXXXX..",
    "..XXXXXXXXXXXXXXXXX.",
    "..XXXXXXXXXXXXXXXXX.",
    ".XXXXXXXXXXXXXXXXXXX",
    ".XXXXXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXXXXXX"
  ];
  const band = ["#f49a48", "#fff0dc", "#e8682c", "#c4401c", "#f4a448", "#fff0dc", "#e8682c", "#b83418", "#f8d8a0", "#e07830", "#c4481c", "#fff0dc", "#d85a24", "#8c2c18"];
  rows.forEach((row, j) => {
    for (let i = 0; i < 19; i++) {
      if (row[i] !== "X") continue;
      let c = band[j];
      const groove = j > 6 && (i + (j > 10 ? 1 : 0)) % 4 === 3;
      const shade = groove || i === 18 || row[i + 1] !== "X";
      if (shade) c = j === 1 || j === 5 || j === 11 ? "#d4b0a0" : "#94301c";
      px(2 + i, 4 + j, c);
    }
  });
  rect(2, 18, 19, 2, "#a8481c");
  for (let x = 3; x < 21; x += 5) px(x, 18, "#f4a448");
  for (let k = 0; k < 5; k++) {
    const u = (f + k * 10) % 48;
    const x = 2 + Math.floor((u / 2.5 + k * 5) % 20);
    const y = 8 - Math.floor(u / 8) + (k % 3) * 2;
    if (!g[y * S + x]) dot(x, Math.max(2, y), k % 2 ? "#e8902c" : "#c8601c");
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
return terr_badlands_hoodoo_stripes_8bit;
},
function(){
const bg_lighthouse_storm_waves_8bit = (() => {
  // 荒波と稲光に立ち向かう岬の白灯台の夜景　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const flash = (f >= 10 && f < 13) || (f >= 15 && f < 17);
  rect(3, 4, 18, 16, flash ? "#4a4c8c" : "#1c1a48");
  rect(4, 3, 16, 1, flash ? "#4a4c8c" : "#1c1a48");
  rect(4, 20, 16, 1, "#12306c");
  rect(3, 4, 6, 2, "#302c60"); rect(15, 5, 6, 2, "#302c60");
  // 回転する光条
  const a = f / 48 * Math.PI * 2;
  const reach = Math.cos(a), dy = Math.sin(a) * 0.3;
  const len = Math.round(Math.abs(reach) * 9);
  const dir = reach >= 0 ? 1 : -1;
  for (let i = 2; i <= len; i++) {
    const x = 11 + dir * i;
    if (x < 3 || x > 20) continue;
    const spread = Math.floor(i / 3);
    for (let k = -spread; k <= spread; k++) {
      px(x, 8 + k + Math.round(i * dy * dir * 0.5), k === 0 ? "#fff8c0" : "#e8b030");
    }
  }
  rect(10, 5, 3, 1, "#e83c40"); px(11, 4, "#e83c40");
  rect(10, 6, 3, 1, "#ff6a60");
  rect(10, 7, 3, 2, "#ffe860"); px(11, 7, "#ffffff");
  rect(9, 9, 5, 1, "#8c90b8");
  rect(10, 10, 3, 5, "#f4f6ff"); rect(12, 10, 1, 5, "#b4bce0");
  px(11, 11, "#40386c"); rect(10, 13, 3, 1, "#e83c40");
  art(5, 14, ["....rRRRRr..", "..rRRrrrrrk.", ".rRrrrrrrkkk", "rrrrrrrkkkkk"], { R: "#6a5878", r: "#46384f", k: "#2a2038" });
  const w = Math.floor(f / 3) % 6;
  for (let x = 3; x <= 20; x++) {
    const h = [0, 0, 1, 2, 1, 0][(x + w) % 6];
    for (let y = 18 - h; y <= 19; y++) px(x, y, y === 18 - h ? "#d8f4ff" : "#2468b8");
    if ((x + w) % 6 === 0) px(x, 20, "#5ab0e8");
  }
  const s = Math.sin(f / 48 * Math.PI * 4);
  if (s > 0.3) { dot(5, 15, "#ffffff"); dot(4, 16, "#d8f4ff"); dot(17, 14, "#ffffff"); }
  if (s > 0.75) { dot(4, 14, "#ffffff"); dot(18, 13, "#d8f4ff"); dot(16, 13, "#ffffff"); }
  if (flash) { [[18, 3], [17, 4], [17, 5], [16, 6], [17, 7], [18, 7], [17, 8], [17, 9], [16, 10]].forEach(([x, y]) => dot(x, y, "#ffffff")); }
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
return bg_lighthouse_storm_waves_8bit;
},
function(){
const sport_swimming_hand_paddles_8bit = (() => {
  // 水を掴む穴あき青い水泳トレーニングパドル　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const s = Math.round(Math.sin(f / 48 * Math.PI * 4) * 1.4);
  const rows = [
    "...L.L...",
    ".L.BdB.L.",
    ".BdBdBdB.",
    "LBdBdBdBd",
    "YYYYYYYYy",
    "LBBBBBBBd",
    "LBooBooBd",
    "LBooBooBd",
    "LBBBBBBBd",
    "yYYYYYYYy",
    ".BBBBBBd.",
    "..ddddd.."
  ];
  const pal = { L: "#8ce4ff", B: "#1ca4f0", d: "#1464b8", o: "#0c2c5c", Y: "#ffd830", y: "#c88c14" };
  art(3, 5 + s, rows, pal);
  art(13, 5 - s, rows.map(r => r.split("").reverse().join("")), pal);
  for (let k = 0; k < 2; k++) {
    const u = (f + k * 12) % 24;
    dot(11 + k, (k ? 14 : 3) + Math.floor(u / 4), "#2fa8ee");
    dot(k ? 19 : 4, 2 + Math.floor(u / 8), "#5cc8ff");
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
return sport_swimming_hand_paddles_8bit;
},
function(){
const cloth_indian_mojari_shoes_8bit = (() => {
  // 金糸と鏡粒の刺繍が輝く紅色の反りつま先靴　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const rows = [
    ".GG............",
    "G..G...........",
    "G.gG...........",
    ".RRR......GGG..",
    "..RRR....GkkkG.",
    "..RRRRRRRRkkRRr",
    "...RYRRYRRYRRRr",
    "...RRRgRRRgRRrr",
    "....GGGGGGGGGG."
  ];
  const pal = { R: "#e82c40", r: "#a01430", G: "#ffc830", g: "#e89c1c", Y: "#ffe888", k: "#5c1028" };
  art(6, 3, rows, pal);
  art(3, 12, rows, pal);
  const spark = (x, y) => {
    dot(x, y, "#ffffff"); dot(x - 1, y, "#fff098"); dot(x + 1, y, "#fff098"); dot(x, y - 1, "#fff098"); dot(x, y + 1, "#fff098");
  };
  const u = f % 24;
  if (u < 12) {
    if (f < 24) spark(8, 4); else spark(5, 13);
    dot(f < 24 ? 9 + Math.floor(u / 2) : 6 + Math.floor(u / 2), f < 24 ? 9 : 18, "#ffffff");
  }
  if (u >= 12) dot((f < 24 ? 6 : 9) + Math.floor((u - 12) / 2), f < 24 ? 18 : 9, "#ffffff");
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
return cloth_indian_mojari_shoes_8bit;
},
function(){
const drink_italian_chinotto_soda_8bit = (() => {
  // 苦み柑橘と氷が香る深い琥珀のキノット杯　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  for (let y = 6; y <= 20; y++) {
    const inset = y > 15 ? 1 : 0;
    const x0 = 5 + inset, x1 = 16 - inset;
    for (let x = x0; x <= x1; x++) {
      let c = y < 8 ? "#d8f0ff" : x > 13 ? "#5c1808" : x < 8 ? "#b84a14" : "#8c2c0c";
      if (y === 8) c = "#e89030";
      if (y >= 19) c = y === 20 ? "#8cb8d8" : "#c8e8fc";
      if (x === x0 || x === x1) c = y < 19 ? "#b4dcf4" : "#8cb8d8";
      px(x, y, c);
    }
  }
  const bob = f % 24 < 12 ? 0 : 1;
  rect(7, 9 + bob, 4, 3, "#f0a850"); rect(7, 9 + bob, 3, 1, "#ffe0a8");
  rect(11, 11 - bob, 3, 3, "#d8843c"); px(11, 11 - bob, "#ffe0a8");
  rect(7, 8, 1, 10, "#f4c890");
  // 柑橘の輪切りとミント
  ell(16, 6, 3.6, 3.6, "#2c9c34");
  ell(16, 6, 2.5, 2.5, "#d8fc80");
  px(16, 6, "#ffffff"); px(16, 4, "#80c828"); px(16, 8, "#80c828"); px(14, 6, "#80c828"); px(18, 6, "#80c828");
  art(5, 2, ["LL...", "LlL.L", ".LlLl", "..ll."], { L: "#64d850", l: "#1c8c3c" });
  for (let k = 0; k < 5; k++) {
    const u = (f * 1 + k * 10) % 24;
    const x = [8, 12, 10, 13, 9][k];
    const y = 18 - Math.floor(u * 10 / 24);
    dot(x, y, k % 2 ? "#ffd850" : "#fff0a0");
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
return drink_italian_chinotto_soda_8bit;
},
function(){
const toy_wooden_castle_blocks_8bit = (() => {
  // 赤青の三角屋根が映える木製の城積み木セット　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 中央の天守
  rect(8, 11, 8, 8, "#e8b870");
  rect(8, 11, 8, 1, "#fce4b0");
  art(8, 6, ["...LC...", "..LCCd..", "..LCCd..", ".LCCCCd.", "LCCCCCCd"], { C: "#e83c3c", L: "#ff9484", d: "#9c1c28" });
  art(10, 14, [".dd.", "dDDd", "dDDd", "dDDd", "dDDd"], { d: "#9c6030", D: "#5c3020" });
  // 左右の円柱塔
  for (const x of [3, 16]) {
    art(x, 5, ["..Y..", "..C..", ".LCd.", ".LCd.", "LCCCd", "LCCCd", "ddddd"], { Y: "#ffd030", C: "#2f7ce8", L: "#8cc4ff", d: "#1c489c" });
    rect(x, 12, 5, 7, "#f4d498");
    rect(x, 12, 1, 7, "#fff0c8");
    rect(x + 4, 12, 1, 7, "#bc8448");
    rect(x + 2, 14, 1, 2, "#6c3c24");
  }
  rect(7, 12, 1, 7, K); rect(16, 12, 1, 7, K);
  rect(11, 3, 1, 3, "#a86c34");
  for (let i = 0; i < 5; i++) {
    const y = 3 + Math.round(Math.sin(f / 48 * Math.PI * 8 - i * 1.2) * (i / 5));
    px(12 + i, y, "#ff3c40");
    px(12 + i, y + 1, i < 3 ? "#c41c30" : "");
  }
  rect(3, 19, 4, 2, "#e83c3c"); rect(7, 19, 10, 2, "#d8a058"); rect(17, 19, 4, 2, "#2fae58");
  rect(7, 19, 10, 1, "#f0c884");
  if (f % 24 < 8) { dot(4, 9, "#ffffff"); dot(17, 9, "#ffffff"); }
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
return toy_wooden_castle_blocks_8bit;
},
function(){
const deco_mexican_tin_heart_milagro_8bit = (() => {
  // 炎と翼が彫られた鮮やかな赤のブリキハート飾り　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const wing = ["W....", "WWw..", ".WWWw", "WWWWw", ".wWWw", "..wWw", "...ww"];
  const pal = { W: "#f0f4ff", w: "#929cc4" };
  art(3, 7, wing, pal);
  art(16, 7, wing.map(r => r.split("").reverse().join("")), pal);
  art(5, 7, [
    "..RRR....RRR..",
    ".RPPRR..RRRRr.",
    "RPPRRRRRRRRRRr",
    "RPRRRRRRRRRRRr",
    "RRRRRRRRRRRRrr",
    ".RRRRRRRRRRrr.",
    "..RRRRRRRRrr..",
    "...RRRRRRrr...",
    "....RRRRrr....",
    ".....RRrr.....",
    "......rr......"
  ], { R: "#e8202c", P: "#ff8c80", r: "#a00c28" });
  art(9, 10, [".gGGg.", "gGccGg", "gGccGg", ".gGGg."], { g: "#c88414", G: "#ffd030", c: "#40d0d8" });
  const k = Math.floor(f / 4) % 3;
  const flame = [
    ["..Y...", "..YY..", ".YOOY.", "YOOOOY", ".OooO."],
    ["...Y..", "..YY..", ".YOOY.", "YOOOOY", ".OooO."],
    ["..Y...", ".YY...", ".YOOY.", "YOOOOY", ".OooO."]
  ][k];
  art(9, 3, flame, { Y: "#ffe440", O: "#ffa414", o: "#e8601c" });
  rect(11, 18, 2, 2, "#ffc830");
  if (f % 24 < 12) { dot(3, 8, "#ffffff"); dot(4, 9, "#ffffff"); dot(20, 8, "#ffffff"); dot(19, 9, "#ffffff"); dot(8, 9, "#ffd0c8"); }
  else { dot(11, 6, "#ffffff"); dot(12, 5, "#ffffff"); dot(12, 19, "#ffffff"); dot(3, 6, "#ffc830"); dot(20, 6, "#ffc830"); }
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
return deco_mexican_tin_heart_milagro_8bit;
},
function(){
const mat_raw_indigo_sashiko_skein_8bit = (() => {
  // 刺し子用の生成りと藍の太綿糸の綛二束　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const bar = (dir, light, mid, dark, lo, hi) => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const qx = dir > 0 ? x : 23 - x;
      const a = qx + 23 - y, b = qx + y - 23;
      const end = a < 11 || a > 35;
      const w = end ? 3 : 4;
      if (a < lo || a > hi || Math.abs(b) > w) continue;
      let c = b === -2 ? light : b === 1 || b === 4 ? dark : mid;
      if (a === 11 || a === 35) c = dark;
      px(x, y, c);
    }
  };
  bar(-1, "#ffffff", "#f4e8cc", "#c4ac84", 8, 38);
  bar(1, "#6c98f4", "#2848a8", "#142464", 8, 38);
  // 束ね紙
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = x + 23 - y, b = x + y - 23;
    if (a >= 14 && a <= 18 && Math.abs(b) <= 4) px(x, y, a === 14 || a === 18 ? "#b87c40" : "#f0c880");
  }
  dot(8, 16, "#2848a8"); dot(7, 15, "#2848a8"); dot(9, 15, "#2848a8"); dot(8, 14, "#2848a8");
  const u = (f % 24) * 1.5;
  if (u < 30) {
    const a = 10 + u;
    for (let b = -3; b <= -1; b++) {
      const x = Math.round((a + b) / 2), y = Math.round((b - a) / 2 + 23);
      if ((x + y - 23) === b) dot(x, y, "#c4e0ff");
    }
    const x2 = 23 - Math.round((a - 2) / 2), y2 = Math.round((-2 - a) / 2 + 23);
    if (f >= 24 && (a < 17 || a > 29)) dot(x2, y2, "#ffffff");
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
return mat_raw_indigo_sashiko_skein_8bit;
},
function(){
const inst_baroque_glass_armonica_8bit = (() => {
  // 大小の硝子椀が横軸で回るグラスアルモニカ　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 木箱の胴と脚
  rect(3, 15, 18, 3, "#b86428");
  rect(3, 15, 18, 1, "#f0a454");
  rect(3, 17, 18, 1, "#74341c");
  rect(10, 16, 4, 1, "#ffd040");
  rect(4, 18, 2, 3, "#74341c"); rect(18, 18, 2, 3, "#74341c");
  rect(3, 10, 18, 1, "#c4a060");
  const bowls = [[6, 5.2], [9, 4.6], [12, 4], [15, 3.4], [18, 2.8]];
  bowls.forEach(([x, r], i) => {
    ell(x, 10, 2.6, r, "#24507c");
    ell(x - 0.3, 10, 1.6, r - 1, "#a8dcfa");
    ell(x - 0.8, 10, 0.9, r - 2.2, "#4c90cc");
    const k = (Math.floor(f / 3) + i * 2) % 8;
    const gy = Math.round(10 - (r - 1.4) + k * (r - 1.4) * 2 / 7);
    px(x, gy, "#ffffff"); px(x + 1, gy, "#e4f8ff");
  });
  rect(3, 9, 1, 3, "#ffd040"); rect(20, 9, 1, 3, "#ffd040");
  for (let j = 0; j < 2; j++) {
    const u = (f + j * 24) % 48;
    const cx = j ? 16 : 11, cy = 4 - Math.floor(u / 16);
    if (u < 40) { dot(cx - 2, cy, "#2f9ce8"); dot(cx + 2, cy, "#2f9ce8"); dot(cx - 1, cy - 1, "#2f9ce8"); dot(cx, cy - 1, "#6cc8ff"); dot(cx + 1, cy - 1, "#2f9ce8"); }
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
return inst_baroque_glass_armonica_8bit;
},
function(){
const ui_waveform_trim_handles_8bit = (() => {
  // 音の波形を左右の黄色い枠で切り抜く編集UI　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const inn = Math.round((1 - Math.cos(f / 48 * Math.PI * 2)));
  rect(3, 5, 18, 14, "#242858");
  rect(3, 5, 18, 1, "#3c4484");
  [6, 11, 7, 10, 5, 8].forEach((h, i) => {
    const x = 6 + i * 2;
    const n = Math.max(2, h + Math.round(Math.sin(f / 48 * Math.PI * 8 + i * 1.7)));
    const y = 12 - Math.floor(n / 2);
    rect(x, y, 1, n, inn >= 2 ? "#8cf0ff" : "#3c8cf4");
    px(x, y, inn >= 2 ? "#ffffff" : "#8cc8ff");
  });
  for (const x of [3 + inn, 18 - inn]) {
    rect(x, 3, 3, 18, "#ffcc20");
    rect(x, 3, 1, 18, "#fff088");
    rect(x + 2, 3, 1, 18, "#d08c10");
    rect(x + 1, 10, 1, 4, "#74440c");
  }
  rect(6 + inn, 4, 12 - inn * 2, 1, "#ffcc20");
  rect(6 + inn, 19, 12 - inn * 2, 1, "#ffcc20");
  dot(6 + inn + (f % 24 < 12 ? 0 : 1), 6, "#ffffff");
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
return ui_waveform_trim_handles_8bit;
}
]);
