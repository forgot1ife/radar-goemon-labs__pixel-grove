window.pixelBatch("9761-8bit",[
function(){
const mon_baby_dragon_gold_8bit = (() => {
  // 黄金の子竜　12fps・48コマ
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
  // 部品は暗い縁を付けてから重ねる
  function part(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
        px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { G: "#ffc820", g: "#d47c10", H: "#fff48c", B: "#fff0b8", R: "#e6403c", r: "#9c1a34", h: "#fff6e0", W: "#fffefd", K, p: "#ff7d8c", o: "#8a4510" };
    const flap = [0, 0, 0, 1, 1, 1, 2, 2, 2, 1, 1, 1][f % 12];
    const bob = f % 24 < 12 ? 0 : 1;
    const wag = [0, 1, 1, 0][Math.floor(f / 6) % 4];
    const wings = [
      [2, 3, ["G......", "GGG....", "GRRGG..", "GRRRRG.", ".RrRRRG", ".R.RrRG", "....RRG", ".....GG"]],
      [2, 7, ["GGGG...", "RRRRGG.", "RRrRRGG", "R.RRrRG", "...R.RG"]],
      [2, 9, [".....GG", "..GGGRG", ".GRRRRG", "GRRrRRG", "RR.RR.."]]
    ];
    part(...wings[flap], P);
    part(2 + wag, 15, [".h...", "hG..."], P);
    part(2, 17, [".GG..", "..GGG", "...gg"], P);
    part(6, 11, [
      "...GGGG....",
      "..GGGBBB...",
      ".GGGGBBBB..",
      ".GGGBBBBB..",
      ".gGGBBBBB..",
      ".gGGGBBBGG.",
      "..ggGGGGG..",
      "..gGg.gGg..",
      ".hhgg.hhg.."
    ], P);
    art(12, 14, ["gGG", "..h"], P);
    part(7, 3 + bob, [
      "...h...h....",
      "...hh..hh...",
      "..GGGGGGG...",
      ".GHHGGGGGG..",
      ".GHGGGGWKG..",
      ".GGGGGGKKGGG",
      ".GGGGGppGGoG",
      "..gGGGGGGGGG",
      "...ggggBBBB."
    ], P);
    if (f === 40 || f === 41) art(14, 7 + bob, ["GG", "KK"], P);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (t >= 32) continue;
      const x = 19 + Math.floor(t / 14), y = 12 - Math.floor(t / 4);
      if (t > 6 && t < 22) {
        dot(20, y, "#fff6a0"); dot(19, y, "#f08c00"); dot(21, y, "#f08c00");
        dot(20, y - 1, "#f08c00"); dot(20, y + 1, "#f08c00");
      } else dot(x, y, "#f08c00");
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
return mon_baby_dragon_gold_8bit;
},
function(){
const mon_plant_chomp_8bit = (() => {
  // パックン草　12fps・48コマ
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
  // 部品は暗い縁を付けてから重ねる
  function part(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
        px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { R: "#e42c38", r: "#9e102c", h: "#ff8a6c", Y: "#ffc82c", W: "#fffefd", K, m: "#5a0c30", t: "#ff7c90", L: "#46bc38", l: "#1c7034", e: "#a8ec5c" };
    const pose = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0][f % 24];
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    const lift = f % 24 < 12 ? 0 : 1;
    part(7, 13, ["eLl..", "eLl..", ".eLl.", ".eLl.", "..eLl", "..eLl", "..eLl", "..eLl"], P);
    part(2, 16 - lift, ["LL.....", "LeLL...", ".lleLL.", "..llllL", "....lll"], P);
    part(13, 15 + lift, ["......LL", "....LLeL", "..LLell.", "LLllll..", "llll...."], P);
    part(5 + sway, 14, ["eLLLLLe", ".l.L.l."], P);
    const heads = [[
      ".....RRRRRR.....",
      "...RRhhKKRRR....",
      "..RhhRRWWKKRRR..",
      ".RYYRRRWKRRYYRR.",
      ".RYYRRRRRRRYRRRR",
      "RRRRRRRRRRRRRRRR",
      "RRRRRmWmmWmmWmmW",
      "RRRRmmm.........",
      "RRRRmmtt........",
      "RRRRRmttttt.....",
      "rRRRRWmWmmWmmW..",
      ".rRRYRRRRRRRRR..",
      "..rrRRRRRRRRr...",
      "....rrrrrrr....."
    ], [
      "................",
      ".....RRRRRR.....",
      "...RRhhKKRRR....",
      "..RhhRRWWKKRRR..",
      ".RYYRRRWKRRYYRR.",
      ".RYYRRRRRRRYRRRR",
      "RRRRRRRRRRRRRRRR",
      "RRRRRmWmmWmmWmmW",
      "RRRRmmmtttmm....",
      "RRRRRWmWmmWmmW..",
      "rRRRYRRRRRRRRR..",
      ".rRRRRRRRRRRr...",
      "...rrRRRRRrr...."
    ], [
      "................",
      "................",
      ".....RRRRRR.....",
      "...RRhhKKRRR....",
      "..RhhRRWWKKRRR..",
      ".RYYRRRWKRRYYRR.",
      ".RYYRRRRRRRYRRRR",
      "RRRRRRRRRRRRRRRR",
      "RRRRKKWKWKWKWKWK",
      "rRRRRRWRRWRRWRR.",
      ".rRRYRRRRRRRRr..",
      "..rrRRRRRRrr....",
      "....rrrrrr......"
    ]];
    part(3 + sway, 2, heads[pose], P);
    const beat = f % 24;
    if (beat >= 11 && beat <= 14) {
      for (const y of [5, 13]) { dot(20, y, "#f07800"); dot(21, y + (y < 9 ? -1 : 1), "#f07800"); }
      dot(21, 9, "#f07800");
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
return mon_plant_chomp_8bit;
},
function(){
const mon_snow_slime_8bit = (() => {
  // 雪だるまスライム　12fps・48コマ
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
  // 部品は暗い縁を付けてから重ねる
  function part(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
        px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { W: "#ffffff", w: "#d2e4ff", v: "#94b0e8", K, p: "#ff98b0", R: "#e83c44", r: "#a41830", T: "#58a8e4", t: "#2c589c", C: "#d8f6ff" };
    const t = f % 24;
    const hop = [0, 0, 0, 0, 1, 3, 4, 4, 4, 4, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const squash = t === 2 || t === 3 || (t >= 12 && t <= 14);
    const stretch = t >= 4 && t <= 6;
    const body = squash ? [
      ".....WWWWWWWW.....",
      "..WWWWWWWWWWWWWw..",
      ".WWWWKKWWWWKKWWww.",
      "WWWWWWWWWWWWWWWWww",
      "WWppWWWWKKWWWWppww",
      "RRRRRRRRRRRRRRRRRR",
      ".rrrrrrrrrrrrRRrr.",
      "wWWWWWWWWWWWWRrwvv",
      ".wwwwwwwwwwwwwvvv."
    ] : stretch ? [
      ".....WWWW.....",
      "...WWWWWWWW...",
      "..WWWWWWWWWw..",
      ".WWWWWWWWWWww.",
      ".WWKWWWWWKWww.",
      "WWWKWWWWWKWWww",
      "WppWWWKKWWWppw",
      "RRRRRRRRRRRRRR",
      "rrrrrrrrrRRrrr",
      "WWWWWWWWWRrWwv",
      "wWWWWWWWWWWwvv",
      ".wwwwwwwwwvvv."
    ] : [
      ".....WWWWWW.....",
      "...WWWWWWWWWW...",
      "..WWWWWWWWWWWw..",
      ".WWWWWWWWWWWWww.",
      ".WWWKWWWWWKWWww.",
      "WWWWKWWWWWKWWWww",
      "WWppWWWKKWWWppww",
      "RRRRRRRRRRRRRRRR",
      ".rrrrrrrrrrRRrr.",
      "wWWWWWWWWWWRrwvv",
      ".wwwwwwwwwwwwvv."
    ];
    const top = 21 - hop - body.length;
    part(11 - body[0].length / 2, top, body, P);
    const flutter = Math.floor(f / 4) % 2;
    part(17, top + (squash ? 5 : 7) - flutter, ["RR.", ".RR", ".rR"], P);
    part(6, top - 3, ["..CCCCC..", "..TCTTt..", ".TTCTTtt.", "ttttttttt"], P);
    for (const [x, o, big] of [[3, 0, 1], [19, 20, 1], [17, 34, 0], [2, 26, 0]]) {
      const y = 2 + Math.floor(((f + o) % 48) / 3);
      dot(x, y, "#5c8ce0");
      if (big) { dot(x - 1, y, "#8cb4f4"); dot(x + 1, y, "#8cb4f4"); dot(x, y - 1, "#8cb4f4"); dot(x, y + 1, "#8cb4f4"); }
    }
    if (t >= 12 && t <= 17) {
      const k = t - 12;
      dot(1, 17 - k, "#5c8ce0"); dot(21, 17 - k, "#5c8ce0");
      dot(2, 14 - k, "#8cb4f4"); dot(20, 13 - k, "#8cb4f4");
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
return mon_snow_slime_8bit;
},
function(){
const mon_mini_griffin_8bit = (() => {
  // 子グリフォン　12fps・48コマ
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
  // 部品は暗い縁を付けてから重ねる
  function part(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
        px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, age, c) {
    if (age < 0 || age > 9) return;
    const r = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0][age];
    dot(x, y, r ? "#fffefd" : c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { W: "#fffefd", w: "#aebce0", G: "#f0a628", g: "#ac5c18", H: "#ffd468", O: "#ffd024", o: "#e06c14", b: "#8a4416", K, p: "#ff7d8c" };
    const flap = [0, 0, 0, 1, 1, 1, 2, 2, 2, 1, 1, 1][f % 12];
    const bob = f % 24 < 12 ? 0 : 1;
    const wag = [0, 1, 1, 0][Math.floor(f / 4) % 4];
    const far = [
      [2, 3, ["w......", "ww.....", "wwww...", ".wwww..", "..wwww.", "...wwww", "....www"]],
      [2, 8, ["wwww...", ".wwwww.", "..wwwww", "....www"]],
      [2, 9, ["..wwww", ".wwwww", "ww.www"]]
    ];
    part(...far[flap], P);
    part(2 + wag, 13, ["bb..", "bbb."], P);
    part(2, 15, [".G...", "..G..", "..GG.", "...GG"], P);
    part(6, 11, [
      "..GGGGGG...",
      ".GHGGGGGG..",
      "GHGGGGGGGG.",
      "GGGGGGGGGG.",
      "GGgggGGGGG.",
      "GgHGGgGGG..",
      "gHGGGgGGg..",
      "GGGGGg.OO..",
      "GGGGg..OO..",
      ".ggggg.oOo."
    ], P);
    const near = [
      [3, 6, ["W........", "WW.......", "WWW......", "wWWW.....", ".wWWWW...", "..wWWWW..", "...wwWWW.", ".....wWW."]],
      [3, 12, ["WWWWWW...", "wwWWWWWW.", ".wwwWWWWW", "..w.w.wWW"]],
      [5, 13, ["...wWWW", "..wWWWW", ".wWWWW.", "wWWWW..", "wW.W..."]]
    ];
    part(...near[flap], P);
    part(9, 3 + bob, [
      "W....W.....",
      "WW..WW.....",
      ".WWWWWW....",
      "WWWWWWWW...",
      "WWWWWKWWOO.",
      "WWWWWKWOOOO",
      "wWWWWpWOooo",
      "wWWWWWWW..o",
      ".wWwWWwW..."
    ], P);
    if (f === 30 || f === 31) art(14, 7 + bob, ["W", "K"], P);
    spark(19, 17, (f - 6) % 48, "#f09000");
    spark(19, 14, (f - 30) % 48, "#f09000");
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
return mon_mini_griffin_8bit;
},
function(){
const equip_wooden_sword_8bit = (() => {
  // 木の訓練剣　12fps・48コマ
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
  // 条件に合う画素だけ明るい色へ差し替える
  function sheen(hit, map) {
    for (let i = 0; i < S * S; i++) {
      if (map[g[i]] && hit(i % S, Math.floor(i / S))) g[i] = map[g[i]];
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, age, c) {
    if (age < 0 || age > 9) return;
    const r = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0][age];
    dot(x, y, r ? "#fffefd" : c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { L: "#fcdc9c", W: "#dc9c4c", D: "#a2602a", G: "#70381c", g: "#ac6c30", R: "#98442c", r: "#541e18", P: "#d08c40" };
    const rows = [
      "...............LLLL",
      "..............LLWWD",
      ".............LLWDDD",
      "............LLWDWD.",
      "...........LLWDDD..",
      "..........LLWWDD...",
      ".........LLWDDD....",
      "........LLWDWD.....",
      ".......LLWDDD......",
      "...GG.LLWDDD.......",
      "...gGgLWDDD........",
      "....gGGDDD.........",
      ".....gGGD..........",
      "....rRgGGG.........",
      "...RRr..gGG........",
      "..rRR....gG........",
      ".RRr...............",
      "PPR................",
      "PP................."
    ];
    const lean = f % 24 >= 8 && f % 24 < 18 ? -1 : 0;
    art(2 + lean, 2, rows.slice(0, 9), P);
    art(2, 11, rows.slice(9), P);
    const pos = -9 + (f % 24) * 1.5;
    sheen((x, y) => x - y >= pos && x - y < pos + 3, { "#fcdc9c": "#fffbe4", "#dc9c4c": "#ffe4a4", "#a2602a": "#dc9c4c" });
    spark(18, 5, (f - 14) % 48, "#f09418");
    spark(5, 6, (f - 30) % 48, "#f09418");
    spark(17, 17, (f - 2 + 48) % 48, "#f09418");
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
return equip_wooden_sword_8bit;
},
function(){
const equip_iron_broad_8bit = (() => {
  // 鉄のブロード剣　12fps・48コマ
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
  // 条件に合う画素だけ明るい色へ差し替える
  function sheen(hit, map) {
    for (let i = 0; i < S * S; i++) {
      if (map[g[i]] && hit(i % S, Math.floor(i / S))) g[i] = map[g[i]];
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, age, c) {
    if (age < 0 || age > 9) return;
    const r = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0][age];
    dot(x, y, r ? "#fffefd" : c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { W: "#e4ebfa", L: "#bcc8e0", M: "#8e9cbc", D: "#616c8c", F: "#4c5678", G: "#98a2bc", g: "#545c7c", h: "#5a2a20", H: "#9a5234", P: "#aab4d0", r: "#e8343c" };
    art(2, 2, [
      "..............WWWWW",
      ".............WWLLMD",
      "............WWLLMMD",
      "...........WWLFLMDD",
      "..........WWLFLMDD.",
      ".........WWLFLMDD..",
      "..GG....WWLFLMDD...",
      "..GGG..WWLFLMDD....",
      "...GGGWWLFLMDD.....",
      "....GGGLFLMDD......",
      ".....GGGLMDD.......",
      "......gGrGD........",
      ".....hhgGGGG.......",
      "....hHh.ggGGG......",
      "...hHh....ggGG.....",
      "..hHh.......gg.....",
      ".PPh...............",
      "PPPg...............",
      ".Pg................"
    ], P);
    const pos = -10 + (f % 24) * 1.6;
    sheen((x, y) => x - y >= pos && x - y < pos + 3, { "#e4ebfa": "#ffffff", "#bcc8e0": "#ffffff", "#8e9cbc": "#e4ecff", "#616c8c": "#b4c0e0", "#4c5678": "#8c98bc" });
    if (f % 24 >= 12 && f % 24 < 18) px(10, 13, "#ffb4b0");
    spark(18, 4, (f % 24) - 13, "#5c78c8");
    spark(5, 5, (f - 28) % 48, "#5c78c8");
    spark(17, 17, (f - 40) % 48, "#5c78c8");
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
return equip_iron_broad_8bit;
},
function(){
const equip_crystal_sword_8bit = (() => {
  // 水晶の魔剣　12fps・48コマ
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
  // 条件に合う画素だけ明るい色へ差し替える
  function sheen(hit, map) {
    for (let i = 0; i < S * S; i++) {
      if (map[g[i]] && hit(i % S, Math.floor(i / S))) g[i] = map[g[i]];
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, age, c) {
    if (age < 0 || age > 9) return;
    const r = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0][age];
    dot(x, y, r ? "#fffefd" : c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { c: "#dcfcff", C: "#8ce6ff", W: "#ffffff", b: "#4cb4f4", B: "#2a70c8", S: "#e4ecfc", s: "#8490b8", X: "#2ce0d0", x: "#d0fff8", p: "#3c3c94", P: "#7474d8" };
    const bob = Math.round((1 - Math.cos(f * Math.PI / 24)) / 2);
    art(5, 2 + bob, [
      "......c......",
      ".....cWb.....",
      "....cCWbB....",
      "...cCCWbBB...",
      "...cCCWbBB...",
      "...cCCWbBB...",
      "...cCCWbBB...",
      "..ccCCWbbBB..",
      "...cCCWbBB...",
      "...cCCWbBB...",
      "...cCCWbBB...",
      "SS.cCCWbBB.ss",
      ".SSSSsXsssss.",
      "..ssSXxXsss..",
      ".....pPp.....",
      ".....PpP.....",
      "....SSSss....",
      ".....SSs....."
    ], P);
    const tint = ["#ff9cdc", "#ffe468", "#70ffc0", "#bc9cff"][Math.floor(f / 6) % 4];
    const pos = 28 - (f % 24) * 1.2;
    sheen((x, y) => x + y >= pos && x + y < pos + 2 && y < 13 + bob, { "#dcfcff": tint, "#8ce6ff": tint, "#ffffff": tint, "#4cb4f4": tint });
    spark(5, 5, f % 48, "#e44cb0");
    spark(17, 7, (f - 12 + 48) % 48, "#e8a000");
    spark(4, 11, (f - 24 + 48) % 48, "#10b488");
    spark(18, 17, (f - 36 + 48) % 48, "#8458e8");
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
return equip_crystal_sword_8bit;
},
function(){
const equip_wooden_buckler_8bit = (() => {
  // 小さな革盾　12fps・48コマ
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
  // 部品は暗い縁を付けてから重ねる
  function part(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
        px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
      }
    });
    art(x, y, rows, pal);
  }
  // 条件に合う画素だけ明るい色へ差し替える
  function sheen(hit, map) {
    for (let i = 0; i < S * S; i++) {
      if (map[g[i]] && hit(i % S, Math.floor(i / S))) g[i] = map[g[i]];
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, age, c) {
    if (age < 0 || age > 9) return;
    const r = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0][age];
    dot(x, y, r ? "#fffefd" : c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bob = f < 24 ? 0 : 1;
    const cx = 11, cy = 11 + bob;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r > 8.7) continue;
        let c;
        if (r > 6.2) {
          const lit = -(dx * 0.6 + dy * 0.8) / r;
          c = lit > 0.45 ? "#ecb464" : lit > -0.35 ? "#bc7630" : "#80461c";
          if (Math.abs(dx * 2) === Math.abs(dy) || Math.abs(dy * 2) === Math.abs(dx)) c = "#6c3814";
        } else if (r > 5.3) c = "#4c2414";
        else c = dx + dy < -2 ? "#cc7c48" : dx + dy < 4 ? "#a8562e" : "#7c3822";
        px(x, y, c);
      }
    }
    for (const [dx, dy] of [[0, -7], [5, -5], [7, 0], [5, 5], [0, 7], [-5, 5], [-7, 0], [-5, -5]]) {
      px(cx + dx, cy + dy, dx + dy < 0 ? "#fff29c" : "#f0b830");
    }
    for (const [dx, dy] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) px(cx + dx, cy + dy, "#f4d4a4");
    part(cx - 2, cy - 2, [
      ".BBB.",
      "BWYBb",
      "BYBBb",
      "BBBbb",
      ".bbb."
    ], { B: "#e4a826", Y: "#ffde64", W: "#fffce4", b: "#98600e" });
    const pos = -8 + (f % 24);
    sheen((x, y) => {
      const d = x - cx + y - cy;
      return Math.abs(x - cx) < 3 && Math.abs(y - cy) < 3 && d >= pos && d < pos + 2;
    }, { "#e4a826": "#fff6b8", "#ffde64": "#ffffff", "#98600e": "#ffd050" });
    spark(10, 10 + bob, (f % 24) - 12, "#f0a000");
    spark(18, 4, (f - 36) % 48, "#e89000");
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
return equip_wooden_buckler_8bit;
},
function(){
const equip_magic_shield_8bit = (() => {
  // 蒼光の魔法盾　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, age, c) {
    if (age < 0 || age > 9) return;
    const r = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0][age];
    dot(x, y, r ? "#fffefd" : c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const hw = [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 7, 6, 6, 5, 4, 3, 2, 0];
    const inside = (x, y) => {
      const j = y - 2, d = Math.abs(x - 11);
      if (j < 0 || j >= hw.length || d > hw[j]) return false;
      return !(j === 0 && d > 1 && d < 6);
    };
    const near = (x, y, n) => !inside(x - n, y) || !inside(x + n, y) || !inside(x, y - n) || !inside(x, y + n);
    for (let y = 2; y <= 20; y++) {
      for (let x = 3; x <= 19; x++) {
        if (!inside(x, y)) continue;
        const lit = (x - 11) + (y - 10) < 0;
        let c;
        if (near(x, y, 1)) c = lit ? "#f4f8ff" : "#98a6d0";
        else if (near(x, y, 2)) c = lit ? "#b4c2e8" : "#5c6a9c";
        else {
          const d = Math.hypot(x - 11, (y - 10) * 0.9);
          const ph = ((d - f * 0.25) % 4 + 4) % 4;
          c = ph < 1 ? "#a8f4ff" : ph < 2 ? "#44ccff" : ph < 3 ? "#1c90f0" : "#1874dc";
          if (near(x, y, 3)) c = "#1450ac";
        }
        px(x, y, c);
      }
    }
    const r = f % 24 < 12 ? 2 : 3;
    for (let k = -r; k <= r; k++) { px(11 + k, 10, "#e4fcff"); px(11, 10 + k, "#e4fcff"); }
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(11 + dx, 10 + dy, "#c0f4ff");
    px(11, 10, "#ffffff");
    for (const [x, y] of [[11, 3], [5, 5], [17, 5], [11, 18]]) {
      px(x, y, (f + x * 3) % 24 < 6 ? "#fff6a0" : "#ffc020");
    }
    spark(3, 18, (f - 4) % 48, "#1c90f0");
    spark(19, 18, (f - 24) % 48, "#1c90f0");
    spark(4, 4, (f - 36) % 48, "#1c90f0");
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
return equip_magic_shield_8bit;
},
function(){
const equip_steel_spear_8bit = (() => {
  // 鋼の騎士槍　12fps・48コマ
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
  // 部品は暗い縁を付けてから重ねる
  function part(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        px(x + i - 1, y + j, K); px(x + i + 1, y + j, K);
        px(x + i, y + j - 1, K); px(x + i, y + j + 1, K);
      }
    });
    art(x, y, rows, pal);
  }
  // 条件に合う画素だけ明るい色へ差し替える
  function sheen(hit, map) {
    for (let i = 0; i < S * S; i++) {
      if (map[g[i]] && hit(i % S, Math.floor(i / S))) g[i] = map[g[i]];
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, age, c) {
    if (age < 0 || age > 9) return;
    const r = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0][age];
    dot(x, y, r ? "#fffefd" : c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 外周を暗色で縁取ってから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const ink = i => g[i] && g[i] !== K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { W: "#ffffff", l: "#c4d0ec", M: "#8e9cc0", D: "#5a668c", G: "#aab4d4", B: "#3c92f4", b: "#1a48ac" };
    for (let i = 0; i <= 12; i++) {
      const x = 2 + i, y = 20 - i;
      const grip = i >= 3 && i <= 7;
      px(x, y, grip ? (i % 2 ? "#a85438" : "#6c2c20") : "#cc8a44");
      px(x + 1, y, grip ? "#541e18" : "#804818");
    }
    art(2, 19, ["G.", "GM"], P);
    const tassel = [
      ["BB...", "bBB..", ".bBB.", ".bBBB", "..b.B"],
      ["BBB...", "bBBB..", ".bbBBB", "...b.B"],
      ["BB...", "bBB..", ".bBB.", ".bBBB", "..b.B"],
      ["BB..", "bB..", "bBB.", "bBBB", ".b.B"]
    ][Math.floor(f / 4) % 4];
    part(14, 12, tassel, P);
    part(12, 2, [
      "........W",
      "......WWM",
      "....WWWlM",
      "...WWWlMM",
      "..WWWlMM.",
      "..WWlMMD.",
      "G..WMMD..",
      ".GGlMD...",
      "..GGG....",
      "..D.GG...",
      ".....G..."
    ], P);
    const pos = 4 + (f % 24) * 1.5;
    sheen((x, y) => x - y >= pos && x - y < pos + 3 && x > 12 && y < 10, { "#c4d0ec": "#ffffff", "#8e9cc0": "#e8f0ff", "#5a668c": "#a8b8e0" });
    spark(19, 3, (f % 24) - 12, "#4c6cd0");
    spark(5, 6, (f - 30) % 48, "#4c6cd0");
    spark(18, 19, (f - 2 + 48) % 48, "#4c6cd0");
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
return equip_steel_spear_8bit;
}
]);
