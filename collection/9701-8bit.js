window.pixelBatch("9701-8bit",[
function(){
const food_hamburg_plate_8bit = (() => {
  // デミグラスハンバーグ　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","W":"#ffffff","w":"#d8d2ea","Y":"#ffb612","y":"#ffef7a","o":"#c8702c","M":"#94441a","m":"#642a10","D":"#5a140c","d":"#c4481c","G":"#2f9434","g":"#8cd84c","F":"#1c6028","f":"#b4d870","C":"#f47414","c":"#ffc25a","b":"#4a4258","h":"#8a84a2","B":"#2e283a","N":"#a8642c","!":"#ff9a52"};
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
      "......KKKKK........",
      ".....KWWWWWK..KKK..",
      "...KKWWYYWWWKKgGgK.",
      "..KoWWYyYYWWKgGGGgK",
      "..KMwwYYYYwwKGgGgFK",
      ".KoDDDwwwwDDDKFFFK.",
      "hKMDdDDDDDdDMKKfKK.",
      "hKMMDMMDDMDMMKCcCK.",
      "bKmMMMMMMMMmKCCCCCK",
      "bbKmmmmmmmmKbKKKKKb",
      "bbbKKKKKKKKbbbbbbbb",
      "hbbbbbbbbbbbbbbbbbh",
      ".BBBBBBBBBBBBBBBBB.",
      "..NNNNNNNNNNNNNNN.."
    ]);
    const t = f % 24;
    if (t < 10) { dot(5 + t, 13, '!'); dot(4 + t, 14, 'd'); }
    if (f % 12 < 6) dot(9, 10, '*');
    [[3, 17, 0], [19, 17, 5], [16, 18, 9]].forEach(([x, y, p]) => {
      const s = (f + p) % 12;
      if (s < 4) dot(x, y - (s >> 1), s < 2 ? 'y' : 'c');
    });
    steam(4, 7, 6, f, 0);
    steam(11, 5, 5, f, 1);
    steam(18, 6, 6, f, 2);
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
return food_hamburg_plate_8bit;
},
function(){
const food_yakitori_set_8bit = (() => {
  // たれ焼き鳥三本　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","W":"#ffffff","w":"#d8d2ea","v":"#9c96c0","o":"#f09a34","M":"#b0561a","m":"#70300c","L":"#ecfcc0","l":"#6cb430","u":"#c86830","T":"#8c3814","t":"#56220a","y":"#ffd860","O":"#e48c1c","q":"#a85408","N":"#e0a04c","n":"#9c6428","!":"#fff0c0"};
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
    art(2, 10, [
      ".WWWWWWWWWWWWWWWWW.",
      "WWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWW",
      "wWWWWWWWWWWWWWWWWWw",
      "wwwwwwwwwwwwwwwwwww",
      ".vvvvvvvvvvvvvvvvv."
    ]);
    const skewer = (x, rows) => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === '.') continue;
          px(x + i, 7 + j, row[i]);
          for (const dx of [-1, 1]) if (!row[i + dx] || row[i + dx] === '.') px(x + i + dx, 7 + j, 'K');
        }
      });
      px(x + 1, 6, 'K'); px(x + 2, 6, 'K'); px(x + 3, 6, 'K');
    };
    skewer(3, [".ooM.", "oMMMm", ".mmm.", ".LLl.", ".ooM.", "oMMMm", ".mmm.", ".LLl.", ".oMM.", ".Mmm.", "..N..", "..N..", "..N..", "..n.."]);
    skewer(9, [".uuT.", "uuTTt", "uTTtt", ".ttt.", ".uuT.", "uuTTt", ".ttt.", ".uuT.", "uTTtt", ".ttt.", "..N..", "..N..", "..N..", "..n.."]);
    skewer(15, [".yyO.", "yOOOq", "OOOqq", "..q..", "yyOO.", "yOOOq", ".qqq.", ".yyOq", "yOOqq", ".qq..", "..N..", "..N..", "..N..", "..n.."]);
    const glint = [[4, 8], [10, 8], [16, 8], [4, 12], [10, 11], [16, 14]];
    const i = (f >> 3) % 6, k = f % 8;
    if (k < 6) { const [x, y] = glint[i]; dot(x, y, '!'); if (k > 1 && k < 5) dot(x + 1, y, '*'); }
    steam(5, 4, 3, f, 0);
    steam(11, 4, 3, f, 1);
    steam(17, 4, 3, f, 2);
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
return food_yakitori_set_8bit;
},
function(){
const food_fried_shrimp_plate_8bit = (() => {
  // エビフライ三本　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","R":"#ee3420","r":"#a8160e","y":"#ffd65a","G":"#f0a024","g":"#bc600c","L":"#ffe02c","l":"#fff8b0","P":"#4ca838","W":"#ffffff","w":"#dcd6ee","v":"#9c96c0"};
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
    art(2, 6, [
      "R..R...R...R...R..R",
      "RR.R...RR.RR...R.RR",
      ".RrR....RrR....RrR.",
      "..rr.....r.....rr..",
      "..yyG...yyG...yGG..",
      ".yGyGg..yGyg.yyGGg.",
      ".yGGGgK.GGGgKyGyGg.",
      "..yGyGgKyGGgKGGGg..",
      "..GGGGgKGyGgKyGgg..",
      "...yGyGKyGGgKGGg...",
      "LL.GGGgKGGygKGgKWW.",
      "LlLKgggKgggggKgWWPW",
      "LllLKKKKKKKKKKWPWWw",
      "wwwwwwwwwwwwwwwwwww",
      ".vvvvvvvvvvvvvvvvv."
    ]);
    twinkle(6, 12, f, 2);
    twinkle(11, 14, f, 18);
    twinkle(16, 12, f, 34);
    steam(7, 6, 5, f, 0);
    steam(14, 6, 5, f, 2);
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
return food_fried_shrimp_plate_8bit;
},
function(){
const food_chilled_soba_8bit = (() => {
  // 冷たいおろしそば　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","S":"#d4bc98","s":"#7c6650","W":"#ffffff","w":"#d8d4ec","P":"#e88860","p":"#ffcca4","Q":"#b0503a","g":"#c0ec68","G":"#3c9c34","b":"#433a54","B":"#261f34","h":"#8882a4","^":"#3cb8e8"};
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
    const sway = f % 24 >= 12 ? 1 : 0;
    art(2, 7, [
      "...................",
      "...................",
      "...................",
      "....KWWWWWWK..gG...",
      "...sKWWWWWWwKSgGSs.",
      "..SsSKWWWWwKSsSSsSS",
      ".SSsSSKKKKKSsSgGsSs",
      "BSsSSsSSsSSsSgGsSSB",
      "bBSsSSsSSsSSsSSsSBb",
      "bbBBSsSSsSSsSSsBBbb",
      "hbbbBBBBBBBBBBBbbbh",
      ".hhbbbbbbbbbbbbbhh.",
      "...BBBBBBBBBBBBB..."
    ]);
    art(6 + sway, 6, [".....pP....", "..pPpQPp...", ".PQpPPQPpP."]);
    art(6, 9, ["pQPPpQPPQ"]);
    const t = f % 24;
    if (t < 12) dot(4 + t, 14 + (t % 3 === 0 ? 1 : 0), '*');
    if (f % 16 < 8) dot(8, 11, 'w');
    [[4, 6, 0], [19, 8, 16], [17, 4, 32]].forEach(([x, y, at]) => {
      const s = (f - at + 48) % 48;
      if (s >= 10) return;
      dot(x, y, '^');
      if (s >= 3 && s < 8) { dot(x - 1, y, '^'); dot(x + 1, y, '^'); dot(x, y - 1, '^'); dot(x, y + 1, '^'); dot(x, y, '*'); }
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
return food_chilled_soba_8bit;
},
function(){
const food_katsudon_bowl_8bit = (() => {
  // 熱々カツ丼　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","g":"#48b43c","G":"#1c6c28","O":"#c86c14","c":"#ffbc48","e":"#fde8c4","Y":"#ffcc14","E":"#fff090","W":"#ffffff","b":"#2c5cc0","B":"#1a347c","w":"#d0caea"};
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
    art(2, 6, [
      "........gGg........",
      "....cc.cgGgcc.cc...",
      "...cOOKcOGOKcOOKc..",
      "..cOOOKOOOOKOOOKOc.",
      ".YeeeeKeeeeKeeeKeY.",
      "YYOOYEKYOOYEKOOYYYY",
      "WYEEYWWYYYYWWYYEEYW",
      "WWWWWWWWWWWWWWWWWWW",
      "BbbbbbbbbbbbbbbbbbB",
      "BbWbbbbbbbbbbbbbbbB",
      ".BWWbWWbWWbWWbWWbB.",
      "..BbbbbbbbbbbbbbB..",
      "...BBbbbbbbbbbBB...",
      ".....BBBBBBBBB.....",
      ".....wwwwwwwww....."
    ]);
    const t = f % 24;
    if (t < 14) { dot(4 + t, 11, 'E'); dot(3 + t, 12, '*'); }
    twinkle(6, 10, f, 6);
    twinkle(15, 10, f, 30);
    steam(5, 5, 4, f, 0);
    steam(11, 4, 4, f, 1);
    steam(17, 5, 4, f, 2);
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
return food_katsudon_bowl_8bit;
},
function(){
const food_gyoza_plate_8bit = (() => {
  // こんがり焼き餃子　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","O":"#e89418","o":"#a85008","c":"#ffcc50","e":"#fff2d0","E":"#d4a064","y":"#ffd864","W":"#ffffff","w":"#d8d2ea","v":"#9c96c0","D":"#581a0a","d":"#d06824"};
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
    const shape = ["...eEe...", ".eEeEeEe.", "eeEeEeEee", "cOOcOOcOO", ".oOOOOOo."];
    const gyoza = (x, y) => {
      shape.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === '.') continue;
          px(x + i, y + j, row[i]);
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const n = shape[j + dy] && shape[j + dy][i + dx];
            if ((!n || n === '.') && grid[(y + j + dy) * S + x + i + dx]) px(x + i + dx, y + j + dy, 'K');
          }
        }
      });
    };
    art(2, 17, [
      "yyyyyyyyyyyyyyyyyyy",
      "WWWWWWWWWWWWWWWWWWW",
      "wwwwwwwwwwwwwwwwwww",
      ".vvvvvvvvvvvvvvvvv."
    ]);
    gyoza(2, 8);
    gyoza(12, 9);
    gyoza(2, 13);
    gyoza(12, 14);
    gyoza(7, 11);
    art(14, 18, ["KKKKKKK", "KDDdDDK", ".KWWWK."]);
    const spots = [[6, 9], [16, 10], [11, 12], [6, 14], [16, 15]];
    const i = (f >> 2) % 6;
    if (i < 5) { const [x, y] = spots[i]; dot(x, y, '*'); if (f % 4 > 1) { dot(x - 2, y + 2, 'y'); dot(x - 1, y + 2, 'y'); } }
    if (f % 24 < 12) dot(16 + ((f % 24) >> 2), 19, 'd');
    steam(5, 6, 5, f, 0);
    steam(11, 8, 6, f, 1);
    steam(17, 7, 5, f, 2);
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
return food_gyoza_plate_8bit;
},
function(){
const food_fried_rice_bowl_8bit = (() => {
  // 黄金パラパラ炒飯　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","Y":"#ffc21c","y":"#ffec80","P":"#dc5630","m":"#8c2410","G":"#2f9434","g":"#8cd84c","I":"#e8185c","i":"#ff80a0","R":"#d42a2a","r":"#8c1420","q":"#ffcc38","W":"#ffffff"};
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
      "........Gg.........",
      "......YYygYY.......",
      "....YYyYPPYYyY.....",
      "...YyYPmYYGYYyYY...",
      "..YYGYYYyYYYPPyYY..",
      ".YyYYPPYYYgYmPYIGY.",
      ".YYYyPmYGYYYyYIIiY.",
      "rWWWWWWWWWWWWWWWWWr",
      "RRRRRRRRRRRRRRRRRRR",
      ".RqqqRqRqqqRqRqqqR.",
      "..RRRRRRRRRRRRRRR..",
      "...rRRRRRRRRRRRr...",
      ".....rrrrrrrrr.....",
      ".....RRRRRRRRR....."
    ]);
    [[9, 9], [6, 11], [14, 10], [11, 12], [4, 12], [16, 12]].forEach(([x, y], i) => {
      if (((f >> 2) + i * 2) % 6 < 2) dot(x, y, '*');
    });
    twinkle(8, 11, f, 4);
    twinkle(14, 11, f, 28);
    steam(5, 7, 6, f, 0);
    steam(11, 5, 5, f, 1);
    steam(17, 7, 6, f, 2);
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
return food_fried_rice_bowl_8bit;
},
function(){
const food_mapo_bowl_8bit = (() => {
  // 石鍋の麻婆豆腐　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","R":"#e0260c","r":"#a00c08","W":"#ffffff","w":"#ffccb0","g":"#b0e454","G":"#2c8c30","h":"#8a84a2","b":"#5c5670","B":"#302a3e","!":"#ff8c34","?":"#ffd070"};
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
      "....KKKKKKKKKKK....",
      "..KKhhhhhhhhhhhKK..",
      ".KhRRWWRRRrRWWRRhK.",
      "KhRrWWwRgGRRWWwrRhK",
      "KhRRwwwRRRWWRwwRRhK",
      "KhrRRgGRRWWwRRgGrhK",
      "bKhhRRRRRwwwRRRhhKb",
      "bbBKKhhhhhhhhhKKBbb",
      "BbbBBBBBBBBBBBBBBBB",
      ".BbBBBBBBBBBBBBBBB.",
      "..bbBBBBBBBBBBBBB..",
      "...BBBBBBBBBBBBB..."
    ]);
    [[5, 12, 0], [10, 11, 7], [16, 13, 13], [8, 13, 19], [13, 14, 4]].forEach(([x, y, p]) => {
      const t = (f + p) % 24;
      if (t < 4) dot(x, y, '!');
      else if (t < 8) { dot(x, y, '?'); dot(x - 1, y, '!'); dot(x + 1, y, '!'); dot(x, y - 1, '!'); }
      else if (t < 10) { dot(x - 1, y - 1, '!'); dot(x + 1, y - 1, '!'); }
    });
    steam(5, 7, 6, f, 0);
    steam(11, 6, 6, f, 1);
    steam(17, 7, 6, f, 2);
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
return food_mapo_bowl_8bit;
},
function(){
const food_egg_sandwich_8bit = (() => {
  // ふわふわ卵サンド　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","W":"#fffdf6","e":"#ffe4b8","w":"#d8c4b0","Y":"#ffc808","y":"#fff068","O":"#e89008","v":"#9c96c0","V":"#ccc6e4"};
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
    const egg = ["..yy.", ".yYYy", "yYWYY", "YYYYO", "YYYWY", "yWYYY", "YYYYY", "YYOWY", "yYYYY", "YWYYO", "OYYOO"];
    const half = (ox, oy, puff) => {
      for (let i = 0; i < 9; i++) {
        const top = Math.round(i * 0.75);
        for (let r = top; r < 13; r++) {
          let c;
          if (i < 2 || i > 6) c = r === top ? 'e' : i === 1 || i === 8 ? 'w' : 'W';
          else c = r === top ? 'e' : r <= top + 1 ? 'y' : egg[(r - top + i) % 11][i - 2] === '.' ? 'Y' : egg[(r - top + i) % 11][i - 2];
          if (r === 12) c = i < 2 || i > 6 ? 'w' : 'O';
          px(ox + i, oy + r, c);
        }
      }
      for (let r = 4; r < 11; r++) {
        if (puff || (r > 5 && r < 9)) px(ox + 1, oy + r, r % 3 === 0 ? 'y' : 'Y');
        if (puff && r > 6) px(ox + 7, oy + r, 'Y');
      }
    };
    const t = f % 24;
    const a = f < 24 && t < 10 ? 1 : 0;
    const b = f >= 24 && t < 10 ? 1 : 0;
    art(2, 19, ["VVVVVVVVVVVVVVVVVVV", ".vvvvvvvvvvvvvvvvv."]);
    half(2, 6 - a, a);
    half(12, 6 - b, b);
    if (a) art(2, 18, ["wwWYYYOww"]);
    if (b) art(12, 18, ["wwWYYYOww"]);
    twinkle(6, 13 - a, f, 3);
    twinkle(16, 13 - b, f, 27);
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
return food_egg_sandwich_8bit;
},
function(){
const food_club_sandwich_8bit = (() => {
  // クラブハウスサンド　12fps・48コマ
  const S = 24, N = 48;
  const PAL = {"K":"#251728","~":"#9d94bd","*":"#ffffff","+":"#ffc21c","T":"#c47424","t":"#f6c870","u":"#ffe8b0","g":"#3c9c30","G":"#9ce050","R":"#e42c20","i":"#ff9c80","C":"#ffd020","B":"#98281a","b":"#d8503c","e":"#ffc4a0","N":"#c89c60","F":"#e81c3c","H":"#ff8494","W":"#ffffff","v":"#9c96c0"};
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
    art(2, 8, [
      "..TTTTTTTTTTTTTTT..",
      ".TuttttttttttttttT.",
      "TttuttttuttttuttttT",
      "gGGgGGgGGgGGgGGgGGg",
      ".RRiRRKRRiRRKRRiRR.",
      ".tttttttttttttttt..",
      "CCCCCCCCCCCCCCCCCCC",
      ".BCbeBBbbeeBbCCebB.",
      "GGgGGgGGgGGgGGgGGgG",
      ".tttttttttttttttt..",
      ".TTTTTTTTTTTTTTTT..",
      "WWWWWWWWWWWWWWWWWWW",
      ".vvvvvvvvvvvvvvvvv."
    ]);
    for (let y = 3; y <= 10; y++) px(10, y, 'N');
    for (let i = 0; i < 6; i++) {
      const dy = Math.round(Math.sin(i * 1.1 - f * Math.PI / 6) * Math.min(1, i / 2));
      const h = i < 4 ? 3 : 2;
      for (let j = 0; j < h; j++) px(11 + i, 3 + j + dy, j === 0 ? 'H' : 'F');
    }
    twinkle(6, 12, f, 8);
    twinkle(16, 14, f, 32);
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
return food_club_sandwich_8bit;
}
]);
