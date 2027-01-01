window.pixelBatch("9711-8bit",[
function(){
const food_melonpan_crispy_8bit = (() => {
  // クッキーメロンパン　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","y":"#fff29c","Y":"#ffd448","O":"#f0a824","k":"#b86c0c","q":"#8c4c08","e":"#f8c878","E":"#d08840"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f % 24;
    const squash = t < 4 || t >= 22 ? 1 : 0;
    const hop = t >= 8 && t < 18 ? (t >= 11 && t < 15 ? 2 : 1) : 0;
    const rx = 9 + squash * 0.5, ry = 8 - squash, cy = 12 + squash - hop, base = 19 - hop;
    for (let y = Math.ceil(cy - ry); y <= base; y++) {
      for (let x = 2; x <= 20; x++) {
        const u = (x - 11) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + (y > cy ? v * v * 0.55 : v * v) > 1) continue;
        if (y >= base - 1) { px(x, y, y === base || u > 0.45 ? 'E' : 'e'); continue; }
        const gx = x - 11, gy = y - 12 - squash + hop;
        const line = (gx + gy + 63) % 6 === 0 || (gx - gy + 63) % 6 === 0;
        const lit = -u * 0.6 - v * 0.8;
        let c = lit > 0.45 ? 'y' : lit > -0.3 ? 'Y' : 'O';
        if (line) c = lit > 0.45 ? 'O' : lit > -0.3 ? 'k' : 'q';
        px(x, y, c);
      }
    }
    [[8, 8, 0], [14, 9, 9], [11, 14, 18], [17, 13, 27], [5, 13, 36], [11, 6, 42]].forEach(([x, y, at]) => {
      dot(x, y + squash - hop, '*');
      twinkle(x, y + squash - hop, f, at);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return food_melonpan_crispy_8bit;
},
function(){
const food_cream_puff_big_8bit = (() => {
  // カスタードシュー　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","c":"#ffd884","O":"#eca440","o":"#b86818","Y":"#ffd42c","y":"#fff494","D":"#eca00c","b":"#482010","W":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f % 24;
    const bob = t < 12 ? 0 : 1;
    art(2, 11, [
      ".YyYYyYYbYyYYYYbYY.",
      "YyyYYYbYYYYbYYyYYYY",
      "YYYDYYYYDDYYYYDYYDY",
      ".DDKYYDDDDKYYDDDKD.",
      ".OcOOOOOOOOOOOOOoo.",
      ".cOOOOoOOOOOOoOOoo.",
      "..OOOoOOOOOoOOooo..",
      "...ooooooooooooo..."
    ]);
    art(2, 3 + bob, [
      "......cOOOOc.......",
      "....cOWccOOOOO.....",
      "...OWccOOOOcOOOO...",
      "..OccOOOoOOOOOoOO..",
      ".OcOOOOOOOOoOOOOoO.",
      ".OOOoOOOOOOOOOOOoo.",
      ".oOOOOoOOOOOoOOOoo.",
      "..ooKoooKooooKooo.."
    ]);
    const drip = t >= 6 && t < 18 ? 1 : 0;
    px(6, 15, 'Y'); px(7, 15, 'Y'); px(14, 15, 'Y');
    if (drip) { px(6, 16, 'Y'); px(14, 16, 'D'); px(14, 17, 'D'); } else { px(6, 16, 'D'); }
    const s = 3 + (f >> 1) % 16;
    if (s < 19) { dot(s, 12, '*'); dot(s + 1, 11 + bob, 'y'); }
    twinkle(19, 6, f, 10);
    twinkle(3, 8, f, 34);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return food_cream_puff_big_8bit;
},
function(){
const food_strawberry_short_8bit = (() => {
  // 苺のホールケーキ　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","W":"#ffffff","w":"#e2deF0","v":"#a8a4cc","V":"#8480ac","R":"#ea1c34","r":"#a80820","s":"#ffd8a0","G":"#2c8c34","g":"#80d44c"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(2, 6, [
      "........gG.........",
      ".......RRRR........",
      "...gG..RsRr..gG....",
      "..RRRR..Rr..RRRR...",
      "..RsRr.WWWW.RsRr...",
      ".WWRrWWwwwwWWRrWWW.",
      "WWWWWWWgGWWWWWWWWWW",
      "WWWWWWRRRRWWWWWWWWW",
      "wWWwWWRsRrWWwWWwWWw",
      "WwwWwwwRrwwwWwwWwwW",
      "WWWWWWWWWWWWWWWWWWW",
      "WrRWWrRWWrRWWrRWWrW",
      "wWWWWWWWWWWWWWWWWWw",
      ".wwwwwwwwwwwwwwwww.",
      "vVvvvvvvvvvvvvvvvVv"
    ]);
    twinkle(5, 9, f, 0);
    twinkle(11, 7, f, 16);
    twinkle(15, 9, f, 32);
    [[4, 4, 8], [18, 5, 22], [16, 3, 40], [6, 3, 28]].forEach(([x, y, at]) => {
      const t = (f - at + 48) % 48;
      if (t < 8) dot(x, y, '+');
      if (t >= 2 && t < 6) { dot(x - 1, y, '+'); dot(x + 1, y, '+'); dot(x, y - 1, '+'); dot(x, y + 1, '+'); }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return food_strawberry_short_8bit;
},
function(){
const food_pancake_butter_8bit = (() => {
  // 二段バターパンケーキ　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","O":"#dc8420","o":"#a85810","c":"#f4ac40","e":"#ffdc84","u":"#fff8b4","U":"#ffdc38","S":"#a8440a","y":"#ff9c2c","W":"#ffffff","v":"#9c96c0"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - (f >> 1) + seed * 2 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "~");
    }
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(2, 7, [
      "......uuuuuu.......",
      "......uUUUUO.......",
      "....cSSUUUUOScc....",
      "..ccSSSSSSSSSSScc..",
      ".ccSSSySSSSSSSScOO.",
      "OOOOSSOOOOSSSOOSOOO",
      "eeeeSSeeeeSyeeeSeee",
      ".eeeSyeeeeeSeeeeee.",
      ".KKKKKKKKKKKKKKKKK.",
      "cccccccccccccccccOO",
      "OOOOOOOOOOOOOOOOOOO",
      "eeeeeeeeeeeeeeeeeee",
      ".oeeeeeeeeeeeeeeeo.",
      "WWWWWWWWWWWWWWWWWWW",
      ".vvvvvvvvvvvvvvvvv."
    ]);
    const d = (f >> 2) % 6;
    for (let i = 0; i <= Math.min(d, 3); i++) px(12, 15 + i, i === Math.min(d, 3) ? 'y' : 'S');
    if (d > 1) px(6, 15, 'S');
    const s = 5 + (f % 24);
    if (s < 17) { dot(s, 11, 'y'); dot(s + 1, 10, '*'); }
    twinkle(10, 8, f, 12);
    twinkle(17, 16, f, 36);
    steam(4, 7, 5, f, 0);
    steam(17, 7, 5, f, 2);
    steam(11, 5, 4, f, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return food_pancake_butter_8bit;
},
function(){
const food_dango_sanshoku_8bit = (() => {
  // 三色花見だんご　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","P":"#ff90b4","p":"#ffd4e4","Q":"#d85084","I":"#f6f0ec","i":"#ffffff","J":"#beb4d0","M":"#88c04c","m":"#c8f090","H":"#50842c","N":"#e4ac5c","n":"#a0642c"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const rows = ["..aaa..", ".aAAaa.", "aAAaaab", "aAaaaab", "aaaaabb", ".aaabb.", "..bbb.."];
    const ball = (x, y, a, A, b) => {
      rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          const c = row[k];
          if (c === '.') continue;
          px(x + k, y + j, c === 'a' ? a : c === 'A' ? A : b);
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const n = rows[j + dy] && rows[j + dy][k + dx];
            if ((!n || n === '.') && grid[(y + j + dy) * S + x + k + dx]) px(x + k + dx, y + j + dy, 'K');
          }
        }
      });
    };
    [[2, 20], [3, 19], [4, 18], [5, 17], [6, 16]].forEach(([x, y]) => { px(x, y, 'N'); px(x + 1, y, 'n'); });
    const lift = i => ((f + 48 - i * 6) % 24) < 6 ? 1 : 0;
    ball(5, 11 - lift(0), 'M', 'm', 'H');
    ball(9, 7 - lift(1), 'I', 'i', 'J');
    ball(13, 3 - lift(2), 'P', 'p', 'Q');
    twinkle(15, 5 - lift(2), f, 4);
    twinkle(11, 9 - lift(1), f, 20);
    twinkle(5, 5, f, 34);
    twinkle(17, 16, f, 42);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return food_dango_sanshoku_8bit;
},
function(){
const drink_hot_coffee_cup_8bit = (() => {
  // ホットコーヒー　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","W":"#ffffff","w":"#cfc8e4","D":"#3c1a0e","d":"#6c3418","c":"#cc8c54","E":"#ec6c30","e":"#b04418"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - (f >> 1) + seed * 2 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "~");
    }
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(2, 8, [
      "...WWWWWWWWWW......",
      ".WWDDDDDDDDDDWW....",
      ".WDDDddDDDDDDDW....",
      ".WWWDDDDDDDDWWW....",
      ".WWWWWWWWWWWWwWWW..",
      ".WEEEEEEEEEEEe..WW.",
      ".WEEEWWEWWEEEe...WW",
      ".WEEEWWWWWEEEe...WW",
      ".WEEEEWWWEEEEe..WW.",
      ".WEEEEEWEEEEEeWWW..",
      "..WWWWWWWWWWww.....",
      "...wwwwwwwwww......"
    ]);
    const t = f % 24;
    const s = 6 + (t >> 1);
    dot(s, 10, 'c'); if (s < 15) dot(s + 1, 10, 'd'); dot(17 - (t >> 1), 9, 'd');
    twinkle(5, 14, f, 20);
    steam(6, 7, 6, f, 0);
    steam(10, 6, 6, f, 1);
    steam(14, 7, 6, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_hot_coffee_cup_8bit;
},
function(){
const drink_cafe_au_lait_8bit = (() => {
  // カフェオレボウル　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","C":"#ffe6bc","c":"#d4a46c","a":"#a8642c","f":"#f4d4a4","F":"#ffffff","Q":"#e86448"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - (f >> 1) + seed * 2 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "~");
    }
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(2, 7, [
      "....FFFFFFFFFFF....",
      "..FFaaaaaaaaaaaFF..",
      ".FaaaafffffffaaaaF.",
      "FaaafffffffffffaaaF",
      "FaaaafffffffffaaaaF",
      "cFFaaaaaaaaaaaaaFFc",
      "cCCFFFFFFFFFFFFFCCc",
      "cCCCCCCCCCCCCCCCccc",
      ".CQQCCQQCCQQCCQQcc.",
      ".cCQCCCQCCCQCCCQcc.",
      "..cCCCCCCCCCCCccc..",
      "...ccCCCCCCCcccc...",
      "......ccccccc......",
      ".....CCCCCCCCc....."
    ]);
    const turn = f * Math.PI / 24;
    for (let i = 0; i < 3; i++) {
      const a = turn + i * Math.PI * 2 / 3;
      dot(11 + Math.round(Math.cos(a) * 3), 10 + Math.round(Math.sin(a) * 1.2), 'F');
    }
    dot(11 + Math.round(Math.cos(turn + 1) * 1.4), 10, 'c');
    twinkle(5, 14, f, 14);
    steam(6, 6, 5, f, 0);
    steam(11, 5, 4, f, 1);
    steam(16, 6, 5, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_cafe_au_lait_8bit;
},
function(){
const drink_green_tea_hot_8bit = (() => {
  // 熱い緑茶の湯呑み　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","W":"#ffffff","w":"#ccc6e2","G":"#8cc820","g":"#d4f468","H":"#5c9410","N":"#2c50ac","n":"#1c2c70","A":"#b87434","a":"#804818"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - (f >> 1) + seed * 2 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "~");
    }
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(5, 8, [
      "..WWWWWWWWW..",
      "WWGGGGGGGGGWW",
      "WGGGGGGGGGGGW",
      "WWWGGGGGGGWWW",
      "WWWWWWWWWWWWw",
      "WWWWWWWWWWWWw",
      "WWNNWWWWNNWWw",
      "WNNNNWWNNNNWw",
      "NNWWNNNNWWNNn",
      "WWWWWWWWWWWww",
      ".WWWWWWWWWww.",
      "...wwwwwww..."
    ]);
    art(4, 20, ["AAAAAAAAAAAAAAA", ".aaaaaaaaaaaaa."]);
    const bob = f % 24 < 12 ? 0 : 1;
    dot(12, 9 + bob, 'H'); dot(12, 10 + bob, 'H'); dot(12, 8 + bob, 'g');
    const t = f % 24;
    if (t < 12) { dot(7 + (t >> 1), 10, 'g'); dot(8 + (t >> 1), 10, 'g'); }
    else { dot(17 - ((t - 12) >> 1), 10, 'g'); }
    twinkle(8, 13, f, 26);
    steam(7, 6, 5, f, 0);
    steam(11, 6, 5, f, 1);
    steam(16, 6, 5, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_green_tea_hot_8bit;
},
function(){
const drink_black_tea_lemon_8bit = (() => {
  // ホットレモンティー　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","W":"#ffffff","w":"#cfc8e4","v":"#9c96c0","A":"#e47418","a":"#ac440a","Y":"#ffd618","l":"#fffcd4","q":"#eca824","P":"#4c7cd8"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - (f >> 1) + seed * 2 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "~");
    }
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(2, 8, [
      "...WWWWWWWWWW......",
      ".WWAAAAAAAAAAWW....",
      "WAAAAAAAAAAAAAW....",
      "WaAAAAAAAAAAAaW....",
      "WWWaaaaaaaaaWWW....",
      "qqqqqqqqqqqqqqWWW..",
      ".WWWWWWWWWWWWw..WW.",
      ".WWPWWWPWWWPWw..WW.",
      "..WWWWWWWWWWwwWWW..",
      "...WWWWWWWWWw......",
      "..................."
    ]);
    art(2, 18, [".WWWwwwwwwwwwWWWw..", "...vvvvvvvvvvvv...."]);
    const dx = Math.round(Math.sin(f * Math.PI / 24));
    const dy = f % 24 >= 12 ? 1 : 0;
    art(6 + dx, 9 + dy, [".YYYYY.", "YlYlYlY", ".YYYYY."]);
    const t = f % 24;
    if (t < 8) dot(4, 10 + (t >> 2), 'l');
    twinkle(6, 14, f, 30);
    steam(5, 7, 6, f, 0);
    steam(10, 6, 6, f, 1);
    steam(15, 7, 6, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_black_tea_lemon_8bit;
},
function(){
const drink_strawberry_smoothie_8bit = (() => {
  // いちごスムージー　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","P":"#ff548c","p":"#ffa4c4","q":"#d42860","H":"#b4e0fc","h":"#5c98d8","R":"#e81830","r":"#a80820","G":"#2c8c34","g":"#80d44c","s":"#ffdc9c","W":"#ffffff","w":"#d8d0ec","X":"#e81830","x":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
  function px(x, y, c) {
    if (c !== "." && inside(x, y)) grid[y * S + x] = PAL[c];
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    if (inside(x, y)) over.push([x, y, PAL[c]]);
  }
  function twinkle(x, y, f, at) {
    const t = (f - at + N) % N;
    if (t >= 8) return;
    dot(x, y, "*");
    if (t >= 2 && t < 6) {
      dot(x - 1, y, "+"); dot(x + 1, y, "+"); dot(x, y - 1, "+"); dot(x, y + 1, "+");
    }
  }
  // 外周を暗色で縁取り、湯気と光はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    for (let i = 0; i < S * S; i++) {
      if (grid[i]) out[i] = grid[i];
      else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = PAL.K;
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    art(5, 3, [
      ".........XX..",
      "........xx...",
      "...gG..XX....",
      "..RRRR.xx....",
      "..RsRrXX.....",
      "...RrWxW.....",
      "..WWWWWWWWw..",
      ".WWwWWWWwWWw.",
      "HHHHHHHHHHHHh",
      "HpPPPPPPPPPqh",
      "HpPPPPsPPPPqh",
      "HpPPPPPPPPPqh",
      ".HpPPPPPPPqh.",
      ".HpPsPPPPPqh.",
      ".HpPPPPPsPqh.",
      "..HpPPPPPqh..",
      "..HpPPPPPqh..",
      "..HHHHHHHhh..",
      "...hhhhhhh..."
    ]);
    [[6, 13, 0], [15, 12, 8], [8, 15, 16]].forEach(([x, y, p]) => {
      const t = (f + p) % 24;
      if (t < 16) { const yy = y + (t >> 2); dot(x, yy, '*'); if (t % 8 > 3) dot(x, yy - 1, 'H'); }
    });
    twinkle(9, 9, f, 6);
    twinkle(13, 10, f, 30);
    twinkle(4, 5, f, 18);
    twinkle(19, 8, f, 42);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_strawberry_smoothie_8bit;
}
]);
