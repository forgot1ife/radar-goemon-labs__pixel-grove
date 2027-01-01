window.pixelBatch("8841-8bit",[
function(){
const char_knight_hero_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1d1528";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    H: "#a2552c", h: "#6a3218",
    F: "#ffd3b2", f: "#e59a74", r: "#f2838c",
    B: "#3680ec", b: "#1d4da6", L: "#78beff",
    A: "#d3e0f2", a: "#8b9ebc",
    G: "#f8c63e", g: "#b87a1c",
    W: "#c47d3b", w: "#824b1f",
    U: "#7d4926", u: "#4d2a16"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    ".h.HH.H..",
    "hHHHHHHh.",
    "BBBBBBBB.",
    "hHFFFFFh.",
    ".FkFFkF..",
    ".FrFFrF..",
    "..FFFF..."
  ];
  const body = [
    ".BAAaAa..",
    ".AAGAAA..",
    ".aGGGGa..",
    ".bAAAAb..",
    "..UU.UU.."
  ];
  const shield = [
    ".LBB.",
    "BBGBB",
    "BGGGB",
    "bbGbb",
    ".bbb."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.65 ? -1 : 0;
    const wave = Math.round(Math.sin(f * Math.PI / 12));
    const swUp = f >= 14 && f <= 26 ? 1 : 0;
    const swTilt = f >= 16 && f <= 23 ? 1 : 0;
    const blink = f === 34 || f === 35;

    // 背面になびく青いマント
    const cape = [
      "...bb",
      "..bBb",
      ".bBBb",
      "bBBb.",
      "bBb..",
      ".b..."
    ];
    for (let j = 0; j < cape.length; j++) {
      const shift = j >= 2 ? (wave < 0 ? -1 : wave > 0 && j >= 4 ? 1 : 0) : 0;
      const row = cape[j];
      for (let i = 0; i < row.length; i++) p(3 + i + shift, 10 + j + bob, row[i]);
    }

    // 胴体と足
    spr(body, 7, 12 + bob);
    p(9, 17, "U"); p(10, 17, "u");
    p(12, 17, "U"); p(13, 17, "u");
    p(9, 18, "u"); p(10, 18, "u");
    p(12, 18, "u"); p(13, 18, "u");

    // 頭とまばたき
    spr(head, 7, 5 + bob);
    if (blink) {
      p(9, 9 + bob, "h");
      p(12, 9 + bob, "h");
    }

    // 木剣をきゅっと構え直す
    const sx = 17 + (swTilt ? 0 : 0);
    const sy = 5 + bob - swUp;
    p(sx + (swTilt ? 1 : 0), sy, "W");
    p(sx, sy + 1, "W");
    p(sx, sy + 2, "W");
    p(sx, sy + 3, "W");
    p(sx, sy + 4, "W");
    p(sx - 1, sy + 4, "w");
    p(sx - 1, sy + 5, "G");
    p(sx, sy + 5, "G");
    p(sx + 1, sy + 5, "g");
    p(sx, sy + 6, "w");
    p(sx - 1, sy + 6, "F");
    p(15, 13 + bob - (swUp ? 1 : 0), "A");
    p(16, 12 + bob - (swUp ? 1 : 0), "F");

    // 丸盾
    spr(shield, 4, 12 + bob);

    // 鎧のきらめき
    if (f >= 18 && f <= 21) dot(sx + (swTilt ? 1 : 0), sy - 1, "#fff6c8");
    if (f === 6 || f === 7) dot(6, 11 + bob, "#ffffff");
    if (f === 8) dot(6, 11 + bob, "#d4ebff");

    flush();
    return canvas;
  };
})();
return char_knight_hero_8bit;
},
function(){
const char_white_mage_8bit = (() => {
  const S = 24, N = 48;
  const K = "#24172b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    W: "#fffdfa", w: "#d4dceb", s: "#a6b6cf",
    R: "#e2474b", r: "#a82433",
    H: "#9d5a34", h: "#6a371e",
    F: "#ffd4b6", f: "#e89e7e", p: "#f48894",
    E: "#2d8a68",
    T: "#9c6236", t: "#643a1c",
    C: "#4ad8ff", c: "#1d9be0", L: "#c4f7ff",
    G: "#f6c945",
    U: "#7d452c"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const hood = [
    "..WWWWW..",
    ".WWRRRWW.",
    "WRHHHHHRW",
    "WRHFFFHRW",
    "WRFEFEFRW",
    "WRpFFFpRW",
    ".WRWWWRW."
  ];
  const robe = [
    "..WWRWW..",
    ".WWWwWWW.",
    "WWwWWWwWW",
    "wWWWWWWww",
    ".RWRWRWR.",
    ".rRWWWRr."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 24) > 0.7 ? -1 : 0;
    const blink = f === 28 || f === 29;
    const lift = f >= 10 && f <= 30 ? -1 : 0;

    // 杖（水晶付き）
    const sx = 17;
    for (let y = 9; y <= 18; y++) p(sx, y, y % 2 === 0 ? "T" : "t");
    p(sx - 1, 8 + lift, "G"); p(sx, 8 + lift, "t"); p(sx + 1, 8 + lift, "G");
    p(sx - 1, 6 + lift, "c"); p(sx, 6 + lift, f % 12 < 6 ? "L" : "C"); p(sx + 1, 6 + lift, "c");
    p(sx, 5 + lift, "L"); p(sx, 7 + lift, "c");
    p(sx - 1, 7 + lift, "C"); p(sx + 1, 7 + lift, "C");

    // ローブ・フード・足元
    spr(robe, 6, 12 + bob);
    p(8, 18, "U"); p(9, 18, "U");
    p(11, 18, "U"); p(12, 18, "U");
    spr(hood, 6, 5 + bob);
    if (blink) {
      p(9, 9 + bob, "h");
      p(11, 9 + bob, "h");
    }
    // 杖を添える右手
    p(15, 13 + bob, "W");
    p(16, 12 + bob + lift, "F");

    // ふわりと昇る回復の光粒
    for (let i = 0; i < 3; i++) {
      const ph = (f + i * 16) % N;
      if (ph > 30) continue;
      const py = 5 - Math.floor(ph / 10);
      const px = sx + (i === 0 ? 1 : i === 1 ? -1 : 0) + (ph > 14 ? (i % 2 === 0 ? 1 : -1) : 0);
      const col = ph < 10 ? "#ffffff" : ph < 22 ? "#42d8ff" : "#34c890";
      dot(px, py, col);
    }
    if (f % 16 < 4) dot(sx + 2, 6 + lift, "#4ad8ff");

    flush();
    return canvas;
  };
})();
return char_white_mage_8bit;
},
function(){
const char_thief_rogue_8bit = (() => {
  const S = 24, N = 48;
  const K = "#171422";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    G: "#2f7c54", g: "#1d5239", L: "#58ad72",
    D: "#2c2435", d: "#1a1422",
    T: "#6c4830", t: "#472c1d",
    Y: "#ffd846", y: "#c98b1e",
    F: "#f2ba96",
    A: "#d8e4f2", a: "#8fa2bc",
    B: "#8f542c"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const hood = [
    "...LGGg..",
    "..LGGGGg.",
    ".GGgGGgGg",
    ".GgDDDDgg",
    ".GgDYkDYg",
    "..gDDDDg."
  ];
  const torso = [
    "..gGGGg..",
    ".gDTTTDg.",
    ".gTTGYTg.",
    "..tTTTTt.",
    "..tT..Tt."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const hop = Math.abs(Math.sin(f * Math.PI / 12)) > 0.72 ? -1 : 0;
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    const twirl = f >= 18 && f <= 26;
    const blink = f === 40 || f === 41;

    // 背面になびく深緑マント
    const cape = [
      "...gg",
      "..gGg",
      ".LGGg",
      "GGgg.",
      "gg..."
    ];
    for (let j = 0; j < cape.length; j++) {
      const dx = j >= 2 ? (sway > 0 ? 1 : sway < 0 ? -1 : 0) : 0;
      const row = cape[j];
      for (let i = 0; i < row.length; i++) p(3 + i + dx, 11 + j + hop, row[i]);
    }

    // 胴体と敏捷な足構え
    spr(torso, 7, 12 + hop);
    p(7, 17, "t"); p(8, 17, "T"); p(7, 18, "t"); p(8, 18, "t");
    p(13, 17, "T"); p(14, 17, "t"); p(13, 18, "t"); p(14, 18, "t");
    // 腰の小さな金貨袋
    p(7, 14 + hop, "y"); p(7, 15 + hop, "Y"); p(6, 15 + hop, "y");

    // フードと鋭い目
    spr(hood, 7, 6 + hop);
    if (blink) {
      p(10, 10 + hop, "D"); p(13, 10 + hop, "D");
    } else {
      p(10, 10 + hop, "Y"); p(13, 10 + hop, "Y");
      p(11, 10 + hop, "d"); p(12, 10 + hop, "D");
    }

    // くるりと構える短剣
    const hx = 15, hy = 13 + hop;
    p(hx, hy, "B");
    if (twirl) {
      const ph = f - 18;
      if (ph < 3) {
        p(hx + 1, hy, "G"); p(hx + 2, hy, "A"); p(hx + 3, hy, "A");
      } else if (ph < 6) {
        p(hx + 1, hy + 1, "g"); p(hx + 2, hy + 2, "a"); p(hx + 3, hy + 2, "A");
      } else {
        p(hx + 1, hy - 1, "G"); p(hx + 2, hy - 2, "A"); p(hx + 3, hy - 3, "A");
        dot(hx + 3, hy - 4, "#ffffff");
      }
    } else {
      p(hx + 1, hy - 1, "y");
      p(hx + 2, hy - 2, "a"); p(hx + 2, hy - 1, "A");
      p(hx + 3, hy - 3, "A");
    }
    if (f === 28 || f === 29) dot(19, 8 + hop, "#fff6c8");

    flush();
    return canvas;
  };
})();
return char_thief_rogue_8bit;
},
function(){
const char_martial_monk_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1f1526";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    H: "#432e35", h: "#291c22",
    R: "#e23e42", r: "#a62230",
    F: "#ffd0ad", f: "#e59672",
    W: "#fffdfa", w: "#cfd8e8",
    B: "#363142", b: "#1d1a26",
    S: "#586078"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    ".h.Hh.hH.",
    "hHHHHHHHh",
    "RRRRRRRRR",
    ".hHFFFHh.",
    ".FkFFkF..",
    ".FFWWFF..",
    "..fFFf..."
  ];
  const gi = [
    ".WWwFwWW.",
    ".wWWWWWw.",
    ".BBBBBBB.",
    ".wWBBBWw.",
    ".WWw.wWW."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const beat = Math.sin(f * Math.PI / 6);
    const dy = beat > 0.55 ? -1 : 0;
    const punchL = f >= 10 && f <= 16 ? -1 : 0;
    const punchR = f >= 30 && f <= 36 ? 1 : 0;
    const blink = f === 24;

    // 風になびく赤い鉢巻き
    const w1 = Math.round(Math.sin(f * Math.PI / 8));
    const w2 = Math.round(Math.sin(f * Math.PI / 8 - 1.2));
    p(7, 7 + dy, "R");
    p(6, 7 + dy + (w1 > 0 ? 1 : 0), "R");
    p(5, 7 + dy + (w1 < 0 ? -1 : 0), "r");
    p(4, 8 + dy + w2, "R");
    p(3, 8 + dy + w2, "r");
    p(6, 8 + dy + (w2 > 0 ? 1 : 0), "r");
    p(5, 9 + dy + (w1 > 0 ? 1 : 0), "r");

    // 道着・黒帯・踏み込んだ足
    spr(gi, 8, 12 + dy);
    p(8, 17, "w"); p(9, 17, "W"); p(8, 18, "S"); p(9, 18, "S");
    p(15, 17, "W"); p(16, 17, "w"); p(15, 18, "S"); p(16, 18, "S");

    // 両拳を構える
    p(6 + punchL, 12 + dy, "F"); p(7 + punchL, 12 + dy, "F");
    p(6 + punchL, 13 + dy, "f"); p(7 + punchL, 13 + dy, "F");
    p(17 + punchR, 12 + dy, "F"); p(18 + punchR, 12 + dy, "F");
    p(17 + punchR, 13 + dy, "F"); p(18 + punchR, 13 + dy, "f");

    // 頭と凛々しい目
    spr(head, 8, 5 + dy);
    if (blink) {
      p(10, 9 + dy, "h"); p(13, 9 + dy, "h");
    }

    // 気合いのしぶき
    if (punchL < 0) {
      dot(4, 12 + dy, "#ffd868");
      dot(4, 14 + dy, "#e86848");
    }
    if (punchR > 0) {
      dot(20, 12 + dy, "#ffd868");
      dot(20, 14 + dy, "#e86848");
    }

    flush();
    return canvas;
  };
})();
return char_martial_monk_8bit;
},
function(){
const char_ranger_scout_8bit = (() => {
  const S = 24, N = 48;
  const K = "#191c1e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    G: "#3f8d42", g: "#235c2a", L: "#78c852",
    R: "#d84848",
    H: "#9a5b32", h: "#63361c",
    F: "#ffd2b0", f: "#e59a74",
    T: "#865430", t: "#54321c",
    Y: "#e8be4a",
    W: "#fff8ec",
    r: "#f0868c"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const hat = [
    "...GGG...",
    "..LGGGL..",
    ".GGGGGGGg",
    "gGGGGGGGg"
  ];
  const body = [
    ".gGGGGg..",
    ".GTTTTG..",
    ".tTYYTt..",
    ".tTTTTt..",
    "..t..t..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 24) > 0.72 ? -1 : 0;
    const look = f >= 10 && f <= 18 ? -1 : f >= 30 && f <= 38 ? 1 : 0;
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    const blink = f === 24 || f === 25;

    // 背中の矢筒と短弓
    p(6, 9 + bob, "W"); p(7, 10 + bob, "t"); p(7, 11 + bob, "T");
    p(15, 8 + bob, "T"); p(16, 9 + bob, "Y"); p(16, 10 + bob, "T");
    p(16, 11 + bob, "T"); p(16, 12 + bob, "Y"); p(15, 13 + bob, "t");

    // そよ風に揺れるマントの裾
    p(5 + (sway > 0 ? 0 : -1), 15 + bob, "g");
    p(6, 13 + bob, "G"); p(6, 14 + bob, "G"); p(6 + (sway > 0 ? 1 : 0), 15 + bob, "G");
    p(15, 13 + bob, "G"); p(15 + (sway < 0 ? 0 : 1), 14 + bob, "g");

    // 体とブーツ
    spr(body, 7, 12 + bob);
    p(8, 17, "T"); p(9, 17, "t"); p(8, 18, "t"); p(9, 18, "t");
    p(12, 17, "T"); p(13, 17, "t"); p(12, 18, "t"); p(13, 18, "t");

    // 顔と視線
    spr([
      ".hHFFFHh.",
      ".HFFFFFH.",
      ".rfFFFfr."
    ], 7, 9 + bob);
    if (blink) {
      p(10 + look, 10 + bob, "h");
      p(12 + look, 10 + bob, "h");
    } else {
      p(10 + look, 10 + bob, "k");
      p(12 + look, 10 + bob, "k");
    }

    // 羽根付き帽子
    spr(hat, 7, 5 + bob);
    p(14, 5 + bob + (sway > 0 ? 1 : 0), "R");
    p(15, 4 + bob + (sway > 0 ? 1 : 0), "R");
    p(15, 5 + bob + (sway > 0 ? 1 : 0), "Y");

    // 森を舞う小さな葉
    const ly = 5 + Math.floor((f % 24) / 2);
    const lx = 18 + Math.round(Math.sin(f * Math.PI / 6));
    if (ly <= 17) dot(lx, ly, "#5ec44d");

    flush();
    return canvas;
  };
})();
return char_ranger_scout_8bit;
},
function(){
const char_alchemist_girl_8bit = (() => {
  const S = 24, N = 48;
  const K = "#211626";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    H: "#f5b041", h: "#c47420", L: "#ffdd78",
    G: "#b06e2e", C: "#64e2ff", c: "#2094dc",
    F: "#ffd5b8", f: "#e89c78", p: "#f48894",
    E: "#2d6cc8",
    W: "#fff8ec", w: "#d8cbb8",
    A: "#8a4d2c", a: "#5a301a",
    R: "#e24848", V: "#50c862",
    B: "#e6f8ff", U: "#1f9dff", u: "#135eb8", l: "#a8f7ff",
    K: "#a86b3a"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    "..LHHHL...",
    ".hGCGGC...",
    "HHcCGcCH..",
    "HHHFFFHH..",
    "HFEFFEFH..",
    "hFpFFFph..",
    ".h.fFf.h.."
  ];
  const apron = [
    "..WWAAWW..",
    ".wWAAAAWw.",
    ".WARAAVAW.",
    ".AAAAAAAA.",
    ".aAAAAAAa."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.7 ? -1 : 0;
    const blink = f === 32 || f === 33;
    const b1 = f % 12;

    // ふんわり横髪とゴーグル・顔
    p(4, 10 + bob, "h"); p(4, 9 + bob, "H");
    spr(head, 5, 5 + bob);
    if (blink) {
      p(7, 9 + bob, "h"); p(10, 9 + bob, "h");
    }
    // ゴーグルの光
    if (f >= 4 && f <= 9) dot(7, 7 + bob, "#ffffff");

    // 革エプロンと小瓶・ブーツ
    spr(apron, 4, 12 + bob);
    p(6, 17, "A"); p(7, 17, "a"); p(6, 18, "a"); p(7, 18, "a");
    p(10, 17, "A"); p(11, 17, "a"); p(10, 18, "a"); p(11, 18, "a");
    // 掲げる腕
    p(13, 12 + bob, "W"); p(14, 11 + bob, "F");

    // コルク栓付きの青い薬液フラスコ
    const fy = 6 + bob;
    p(16, fy - 1, "K"); p(17, fy - 1, "K");
    p(16, fy, "B"); p(17, fy, "w");
    p(16, fy + 1, "B"); p(17, fy + 1, "B");
    p(15, fy + 2, "B"); p(16, fy + 2, "l"); p(17, fy + 2, "U"); p(18, fy + 2, "B");
    p(14, fy + 3, "B"); p(15, fy + 3, "U"); p(16, fy + 3, "C"); p(17, fy + 3, "U"); p(18, fy + 3, "u"); p(19, fy + 3, "B");
    p(14, fy + 4, "B"); p(15, fy + 4, "U"); p(16, fy + 4, "U"); p(17, fy + 4, "u"); p(18, fy + 4, "u"); p(19, fy + 4, "B");
    p(15, fy + 5, "B"); p(16, fy + 5, "u"); p(17, fy + 5, "u"); p(18, fy + 5, "B");
    // ぽこぽこ光る泡
    const slosh = f % 24 < 12 ? 0 : 1;
    p(15 + slosh, fy + 3, b1 < 6 ? "l" : "C");
    p(17 - slosh, fy + 4, b1 >= 6 ? "l" : "C");
    if (b1 < 8) dot(16 + (f % 24 < 12 ? 0 : 1), fy - 2 - Math.floor(b1 / 4), "#46d8ff");
    if (b1 >= 4 && b1 <= 10) dot(19, fy - 1 - Math.floor((b1 - 4) / 3), "#ffffff");

    flush();
    return canvas;
  };
})();
return char_alchemist_girl_8bit;
},
function(){
const char_chef_cook_8bit = (() => {
  const S = 24, N = 48;
  const K = "#201828";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    W: "#fffdfa", w: "#d6deeb", s: "#a8b6cc",
    F: "#ffd3b2", f: "#e59a74", r: "#f2838c",
    M: "#784226",
    R: "#e24242", c: "#a8242e",
    D: "#3c435a", d: "#232838",
    T: "#db934e", t: "#985826",
    Y: "#ffd954"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const hat = [
    "..WW.WW..",
    ".WWWWWWW.",
    "wWWWwWWWw",
    ".wWWWWWw.",
    "..wwwww.."
  ];
  const face = [
    ".MFFFFFM.",
    ".FkFFkF..",
    ".rFMMFr..",
    "..fFFf..."
  ];
  const coat = [
    ".WWcRcWW.",
    "WWkWWWkWW",
    "wWkWWWkWw",
    ".wWWWWWw.",
    ".DDD.DDD."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.68 ? -1 : 0;
    const wave = Math.round(Math.sin(f * Math.PI / 12));
    const smile = f >= 16 && f <= 28;

    // 胴体とズボン・靴
    spr(coat, 6, 12 + bob);
    p(7, 17, "D"); p(8, 17, "d"); p(7, 18, "d"); p(8, 18, "d");
    p(12, 17, "D"); p(13, 17, "d"); p(12, 18, "d"); p(13, 18, "d");

    // 顔と高いコック帽
    spr(face, 6, 8 + bob);
    if (smile) {
      p(8, 9 + bob, "M"); p(11, 9 + bob, "M");
    }
    p(9, 12 + bob, "R"); p(10, 12 + bob, "R"); p(11, 12 + bob, "R");
    p(10, 13 + bob, "c");
    spr(hat, 6, 3 + bob);

    // 軽快に振る木べら
    const hx = 15, hy = 12 + bob;
    p(hx, hy, "W"); p(hx + 1, hy - 1 + (wave > 0 ? 1 : 0), "F");
    const sx = 17 + (wave > 0 ? 1 : wave < 0 ? -1 : 0);
    const sy = 8 + bob + (wave > 0 ? 1 : 0);
    p(sx, sy, "T"); p(sx + 1, sy, "T");
    p(sx, sy + 1, "T"); p(sx + 1, sy + 1, "t");
    p(sx, sy + 2, "t");
    p(sx, sy + 3, "t");
    p(sx - (wave > 0 ? 1 : 0), sy + 4, "t");

    // 美味しそうな香りの光
    for (let i = 0; i < 2; i++) {
      const ph = (f + i * 24) % N;
      if (ph >= 28) continue;
      const py = 7 - Math.floor(ph / 9);
      const px = 17 + i + Math.round(Math.sin(ph * 0.4));
      dot(px, py, ph < 12 ? "#ffdf66" : "#f6aa3c");
    }

    flush();
    return canvas;
  };
})();
return char_chef_cook_8bit;
},
function(){
const char_mail_carrier_8bit = (() => {
  const S = 24, N = 32;
  const K = "#1e1628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    R: "#e24343", r: "#a8242e",
    W: "#fffdfa", w: "#d4dce8",
    B: "#2f75d6", b: "#1e4b94",
    H: "#8d522c",
    F: "#ffd3b2", f: "#e59a74", p: "#f48894",
    L: "#9a5d32", l: "#643a1c",
    G: "#f8c63e"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const cap = [
    ".RRWWRR.",
    "RRRRRRRR",
    ".rRRRRRr"
  ];
  const face = [
    "HFFFFFFH",
    ".FkFFkF.",
    ".pFffFp.",
    "..FFFF.."
  ];
  const uniform = [
    ".BBLWBB.",
    ".BBBLBB.",
    ".bBBBbB.",
    ".bBBBb..",
    "..b..b.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const step = Math.sin(f * Math.PI / 8);
    const bob = Math.abs(step) > 0.72 ? -1 : 0;
    const liftL = step > 0.45 ? -1 : 0;
    const liftR = step < -0.45 ? -1 : 0;
    const offer = Math.sin(f * Math.PI / 16) > 0.35 ? -1 : 0;
    const blink = f === 24 || f === 25;

    // 制服と足踏み
    spr(uniform, 7, 12 + bob);
    p(8, 17 + liftL, "L"); p(9, 17 + liftL, "l"); p(8, 18 + liftL, "l"); p(9, 18 + liftL, "l");
    p(12, 17 + liftR, "L"); p(13, 17 + liftR, "l"); p(12, 18 + liftR, "l"); p(13, 18 + liftR, "l");

    // 肩掛けの革鞄と手紙
    p(4, 13 + bob, "W"); p(5, 13 + bob, "W");
    p(4, 14 + bob, "L"); p(5, 14 + bob, "L"); p(6, 14 + bob, "L"); p(7, 14 + bob, "l");
    p(4, 15 + bob, "L"); p(5, 15 + bob, "G"); p(6, 15 + bob, "L"); p(7, 15 + bob, "l");
    p(4, 16 + bob, "l"); p(5, 16 + bob, "l"); p(6, 16 + bob, "l");

    // 顔と赤いキャップ
    spr(face, 7, 8 + bob);
    if (blink) {
      p(9, 9 + bob, "H"); p(12, 9 + bob, "H");
    }
    spr(cap, 7, 5 + bob);

    // 差し出す白い手紙
    p(15, 12 + bob, "B"); p(15, 13 + bob + offer, "F");
    const ex = 16, ey = 11 + bob + offer;
    p(ex, ey, "W"); p(ex + 1, ey, "W"); p(ex + 2, ey, "W"); p(ex + 3, ey, "W");
    p(ex, ey + 1, "W"); p(ex + 1, ey + 1, "R"); p(ex + 2, ey + 1, "w"); p(ex + 3, ey + 1, "W");
    p(ex, ey + 2, "w"); p(ex + 1, ey + 2, "w"); p(ex + 2, ey + 2, "w"); p(ex + 3, ey + 2, "w");

    if (f >= 6 && f <= 11) dot(ex + 2, ey - 2, "#ffd954");

    flush();
    return canvas;
  };
})();
return char_mail_carrier_8bit;
},
function(){
const char_bus_driver_8bit = (() => {
  const S = 24, N = 48;
  const K = "#191526";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    N: "#2d4c86", n: "#1d315c", L: "#4c74ba",
    G: "#f6c63c",
    F: "#ffd3b2", f: "#e59a74",
    H: "#3a2c38",
    W: "#fffdfa", w: "#cfd8e8",
    T: "#c83c40",
    S: "#6e7c9c", s: "#323a50"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const cap = [
    "..NNNNN..",
    ".LLNGNLL.",
    ".NNNNNNN.",
    "..nnnnn.."
  ];
  const shirt = [
    ".NWWWTWW.",
    "NNWWTWWNN",
    "NNNWWNnNN",
    ".NNNNNNN."
  ];
  const wheel = [
    "..SSSSS..",
    ".Ss...sS.",
    "Ss..s..sS",
    "Ss.sSs.sS",
    ".Ss.s.sS.",
    "..sssss.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const bob = f % 12 < 3 ? 0 : (f % 12 < 6 ? -1 : 0);
    const look = f >= 8 && f <= 18 ? -1 : f >= 28 && f <= 38 ? 1 : 0;
    const turn = f >= 8 && f <= 18 ? -1 : f >= 28 && f <= 38 ? 1 : 0;
    const blink = f === 22 || f === 23;

    // 紺色制服
    spr(shirt, 7, 11 + bob);
    p(7, 15, "n"); p(8, 15, "N"); p(14, 15, "N"); p(15, 15, "n");
    p(8, 16, "s"); p(9, 16, "s"); p(13, 16, "s"); p(14, 16, "s");

    // 顔と安全確認の視線
    spr([
      "HFFFFFFH",
      ".FFFFFF.",
      ".FFffFF.",
      "..FFFF.."
    ], 8, 7 + bob);
    if (blink) {
      p(10 + look, 8 + bob, "H"); p(13 + look, 8 + bob, "H");
    } else {
      p(10 + look, 8 + bob, "k"); p(13 + look, 8 + bob, "k");
    }
    p(11 + look, 10 + bob, "f"); p(12 + look, 10 + bob, "f");

    // 制帽
    spr(cap, 7, 3 + bob);

    // 大きなハンドルと回転するスポーク
    spr(wheel, 7, 13);
    // 回転に合わせたスポーク位置
    if (turn < 0) {
      p(8, 15, "s"); p(9, 16, "s"); p(14, 17, "s");
    } else if (turn > 0) {
      p(14, 15, "s"); p(13, 16, "s"); p(8, 17, "s");
    }
    // 白い手袋（ハンドルを握る位置が回転に合わせて上下）
    p(7, 15 + turn, "W"); p(8, 15 + turn, "W"); p(7, 16 + turn, "w");
    p(14, 15 - turn, "W"); p(15, 15 - turn, "W"); p(15, 16 - turn, "w");

    if (f === 12 || f === 32) dot(11, 4 + bob, "#fff2a0");

    flush();
    return canvas;
  };
})();
return char_bus_driver_8bit;
},
function(){
const char_waitress_cafe_8bit = (() => {
  const S = 24, N = 48;
  const K = "#241628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    H: "#9a5d34", h: "#64361d",
    W: "#fffdfa", w: "#d6deeb",
    F: "#ffd4b6", f: "#e59a74", p: "#f48894",
    D: "#7b4628", d: "#502b18",
    A: "#a8b8d0", a: "#687894",
    C: "#5c2b16", c: "#fff2d8"
  };
  let grid = [], fx = [];

  function p(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || c === "." || c === " " || x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    grid[y * S + x] = P[c] || c;
  }
  function spr(rows, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) p(ox + i, oy + j, row[i]);
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    fx.push([x, y, P[c] || c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    "..WWWWW..",
    ".hHHHHHh.",
    ".HFFFFFH.",
    ".FkFFkF..",
    ".pFffFp..",
    "..FFFF..."
  ];
  const dress = [
    ".DDWWDD..",
    ".DWWWWDD.",
    "DWWWWWWDD",
    "wWWWWWWww",
    ".W.WW.W.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const step = Math.sin(f * Math.PI / 12);
    const bob = Math.abs(step) > 0.7 ? -1 : 0;
    const liftL = step > 0.48 ? -1 : 0;
    const liftR = step < -0.48 ? -1 : 0;
    const tail = Math.round(Math.sin(f * Math.PI / 12 - 0.6));
    const blink = f === 30 || f === 31;

    // サイドのポニーテール
    p(4, 7 + bob + (tail > 0 ? 1 : 0), "H");
    p(3, 8 + bob + (tail > 0 ? 1 : 0), "h");
    p(4, 8 + bob + (tail > 0 ? 1 : 0), "H");
    p(5, 8 + bob, "H");
    p(4, 9 + bob + (tail > 0 ? 1 : 0), "h");
    p(5, 9 + bob, "h");

    // ドレスとフリルエプロン、足踏み
    spr(dress, 5, 12 + bob);
    p(7, 17 + liftL, "D"); p(8, 17 + liftL, "d"); p(7, 18 + liftL, "d"); p(8, 18 + liftL, "d");
    p(10, 17 + liftR, "D"); p(11, 17 + liftR, "d"); p(10, 18 + liftR, "d"); p(11, 18 + liftR, "d");

    // 顔と白いカチューシャ
    spr(head, 5, 6 + bob);
    if (blink) {
      p(7, 9 + bob, "h"); p(10, 9 + bob, "h");
    }

    // 丸トレイとコーヒーカップ（はっきり読める銀トレイと濃いコーヒー）
    const ty = 12 + bob;
    p(13, 13 + bob, "D"); p(14, 13 + bob, "F");
    p(14, ty, "A"); p(15, ty, "A"); p(16, ty, "A"); p(17, ty, "A"); p(18, ty, "A"); p(19, ty, "a");
    p(15, ty - 1, "W"); p(16, ty - 1, "w"); p(17, ty - 1, "W"); p(18, ty - 1, "w");
    p(15, ty - 2, "W"); p(16, ty - 2, "C"); p(17, ty - 2, "C"); p(18, ty - 2, "W");
    p(19, ty - 2, "w");

    // 揺れる湯気
    for (let i = 0; i < 4; i++) {
      const k = (i - Math.floor(f / 4) + 24) % 4;
      if (k >= 2) continue;
      const sx = 17 + Math.round(Math.sin(f * Math.PI / 12 + i * 1.4));
      dot(sx, ty - 3 - i, i < 2 ? "#7588a4" : "#9aaec8");
    }

    flush();
    return canvas;
  };
})();
return char_waitress_cafe_8bit;
}
]);
