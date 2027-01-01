window.pixelBatch("8851-8bit",[
function(){
const char_astronaut_suit_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1f2036";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    W: "#fffdfa", w: "#d2dced", s: "#94a6c4",
    G: "#f7b52c", g: "#b86b14", Y: "#fff099",
    R: "#e24848", B: "#3286e0",
    D: "#56627d", d: "#323a50"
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

  const helmet = [
    "..WWWWW..",
    ".WYYYYYW.",
    "WYGGGGGGW",
    "WGGGGgggW",
    ".WgggggW.",
    "..wwwww.."
  ];
  const suit = [
    ".WWRBWw..",
    ".WWWWWw..",
    ".sDssDs..",
    ".wWW.WWw.",
    ".DD...DD."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const fy = Math.round(Math.sin(f * Math.PI / 24));
    const wave = Math.round(Math.sin(f * Math.PI / 12));

    // 背中の酸素パックとアンテナ
    p(6, 5 + fy, "s"); p(6, 6 + fy, "s"); p(6, 7 + fy, "s");
    p(6, 4 + fy, f % 24 < 6 ? "R" : "D");
    p(5, 11 + fy, "w"); p(6, 11 + fy, "w");
    p(5, 12 + fy, "s"); p(6, 12 + fy, "s");
    p(5, 13 + fy, "s"); p(6, 13 + fy, "s");

    // 宇宙服・左腕・ブーツ
    spr(suit, 7, 11 + fy);
    p(7, 12 + fy, "W"); p(6, 13 + fy, "w");
    p(8, 16 + fy, "d"); p(9, 16 + fy, "d");
    p(12, 16 + fy, "d"); p(13, 16 + fy, "d");
    // 胸のコントロールランプ
    p(9, 11 + fy, f % 16 < 8 ? "R" : "B");
    p(11, 11 + fy, f % 16 < 8 ? "B" : "R");

    // 小さく振る右手
    p(14, 11 + fy, "W");
    p(15, 10 + fy, "W");
    p(16 + (wave > 0 ? 1 : 0), 9 + fy + (wave < 0 ? 1 : 0), "w");
    p(16 + (wave > 0 ? 1 : 0), 8 + fy + (wave < 0 ? 1 : 0), "D");

    // ヘルメットと反射バイザー
    spr(helmet, 7, 5 + fy);
    // バイザーを流れる光
    const gl = (f % 36);
    if (gl < 8) {
      const gx = 9 + Math.floor(gl / 2);
      p(gx, 6 + fy, "W");
      p(gx, 7 + fy, "Y");
    }

    // 無重力キラキラ星
    if (f % 24 < 10) dot(18, 5 + fy, "#ffd846");
    if (f >= 24 && f <= 34) dot(4, 15 - fy, "#68c8ff");

    flush();
    return canvas;
  };
})();
return char_astronaut_suit_8bit;
},
function(){
const char_soccer_player_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1b1628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    H: "#5a3222", h: "#361c14",
    B: "#2d7ee8", b: "#1d4da2",
    W: "#fffdfa", w: "#cfd8e8",
    F: "#ffd3b2", f: "#e59a74", p: "#f48894",
    O: "#f48024", o: "#b84c12",
    D: "#2c3448"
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
    ".h.H.H.h.",
    "hHHHHHHHh",
    "BBBBBBBBB",
    "hHFFFFFHh",
    ".FkFFkF..",
    ".pFWWFp..",
    "..fFFf..."
  ];
  const jersey = [
    ".BWBWBWB.",
    ".BWBWBWB.",
    ".BWBWBWB.",
    ".bBBBBBb.",
    ".bBB.BBb."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const ph = (f % 24) / 24;
    const bounceArc = Math.sin(ph * Math.PI);
    const bodyBob = bounceArc < 0.25 ? 0 : -1;
    const kick = ph < 0.16 || ph > 0.88 ? -1 : 0;
    const blink = f === 38 || f === 39;

    // 広げた両腕
    p(4, 11 + bodyBob, "F"); p(5, 11 + bodyBob, "F"); p(6, 12 + bodyBob, "B");
    p(15, 12 + bodyBob, "B"); p(16, 11 + bodyBob, "F"); p(17, 11 + bodyBob, "F");

    // ユニフォームと足
    spr(jersey, 6, 11 + bodyBob);
    p(7, 16 + bodyBob, "W"); p(7, 17 + bodyBob, "B"); p(7, 18, "O"); p(8, 18, "o");
    p(12, 16 + bodyBob + kick, "W"); p(12, 17 + bodyBob + kick, "B");
    p(13, 18 + kick, "O"); p(14, 18 + kick, "o");

    // 頭と笑顔
    spr(head, 6, 4 + bodyBob);
    if (blink) {
      p(8, 8 + bodyBob, "h"); p(11, 8 + bodyBob, "h");
    }

    // ポンポンとリフティングする丸いサッカーボール
    const by = 14 - Math.round(bounceArc * 5);
    const bx = 17;
    const rot = Math.floor(f / 6) % 2;
    p(bx + 1, by, "W"); p(bx + 2, by, "W");
    p(bx, by + 1, rot ? "D" : "W"); p(bx + 1, by + 1, "W"); p(bx + 2, by + 1, rot ? "W" : "D"); p(bx + 3, by + 1, "w");
    p(bx, by + 2, "W"); p(bx + 1, by + 2, "D"); p(bx + 2, by + 2, "W"); p(bx + 3, by + 2, "w");
    p(bx + 1, by + 3, "w"); p(bx + 2, by + 3, "w");
    if (kick < 0) {
      dot(15, 19, "#f5be32");
      dot(18, 19, "#f5be32");
    }

    flush();
    return canvas;
  };
})();
return char_soccer_player_8bit;
},
function(){
const mon_green_slime_king_8bit = (() => {
  const S = 24, N = 36;
  const K = "#12241d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    G: "#38c76b", g: "#1f914e", d: "#14663a",
    L: "#8af28a", W: "#f2fff0",
    E: "#162620", p: "#f4889c",
    S: "#58b836", s: "#327a22", Y: "#a8f04e"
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

  const idle = [
    ".....GG.....",
    "...GGLGGG...",
    "..GLWGGGGG..",
    ".GLGGGGGGg..",
    ".GGGGGGGGgg.",
    "GGGEEGGEEgg.",
    "GGpGGGGGGpgg",
    "GGGGGEEGGgg.",
    ".gGGGGGGgg..",
    "..ddggggdd.."
  ];
  const squash = [
    ".....GGG......",
    "...GGLGGGGG...",
    "..GLWGGGGGGg..",
    ".GGGGGGGGGGgg.",
    "GGGEEGGGEEggg.",
    "GGpGGGGGGGGpgg",
    "gGGGGGGGGGGgg.",
    ".ddggggggggdd."
  ];
  const stretch = [
    "....GG....",
    "...GLGG...",
    "..GLWGGg..",
    "..GGGGGg..",
    ".GGGGGGgg.",
    ".GGEGGEgg.",
    ".GGEGGEgg.",
    ".GpGGGGpg.",
    ".GGGGGGgg.",
    "..gGGGGg..",
    "..ddggdd.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    // びよんと伸びてぴょんぴょん弾む
    let pose = idle, ox = 6, oy = 9, leafShift = 0;
    if (f >= 4 && f <= 9) {
      pose = squash; ox = 5; oy = 11; leafShift = 1;
    } else if (f >= 10 && f <= 15) {
      pose = stretch; ox = 7; oy = 6; leafShift = -1;
    } else if (f >= 16 && f <= 21) {
      pose = idle; ox = 6; oy = 6; leafShift = 0;
    } else if (f >= 22 && f <= 26) {
      pose = stretch; ox = 7; oy = 7; leafShift = -1;
    } else if (f >= 27 && f <= 31) {
      pose = squash; ox = 5; oy = 11; leafShift = 1;
    }

    spr(pose, ox, oy);
    // 頭の小さな若葉
    const lx = 11, ly = oy - 2;
    p(lx, ly + 1, "s"); p(lx, ly, "s");
    p(lx - 2, ly - 1 + leafShift, "Y"); p(lx - 1, ly - 1, "S");
    p(lx + 1, ly - 1, "S"); p(lx + 2, ly - 1 - leafShift, "Y");
    p(lx - 1, ly, "s"); p(lx + 1, ly, "s");

    // 跳ねるときのしずく・きらめき
    if (f >= 14 && f <= 21) {
      dot(4, 15, "#38c76b");
      dot(19, 14, "#8af28a");
    }
    if (f >= 27 && f <= 30) {
      dot(4, 18, "#6ee68e");
      dot(19, 18, "#6ee68e");
    }

    flush();
    return canvas;
  };
})();
return mon_green_slime_king_8bit;
},
function(){
const mon_fire_imp_8bit = (() => {
  const S = 24, N = 36;
  const K = "#24111c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    R: "#eb4e3d", r: "#b82a2c", d: "#7a1828",
    L: "#ff865c",
    W: "#4e2240", w: "#2f1428",
    H: "#f6d896", h: "#c4964c",
    Y: "#ffe44d", O: "#ff7e24", F: "#fffbe0"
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
    ".h...h...",
    ".H...H...",
    ".RLRRLR..",
    "RRRRRRRR.",
    "RkYRRkYR.",
    "RRkFFkRR.",
    ".rRRRRr.."
  ];
  const body = [
    ".RRLRR..",
    "RRrLRrR.",
    ".rRRRRr.",
    ".rR..Rr.",
    ".d....d."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const hover = Math.round(Math.sin(f * Math.PI / 18));
    const flap = Math.floor((f % 12) / 4);
    const wy = flap === 0 ? -1 : flap === 2 ? 1 : 0;

    // 蝙蝠羽
    p(5, 9 + hover + wy, "w"); p(4, 10 + hover + wy, "W"); p(5, 10 + hover + wy, "W");
    p(3, 11 + hover + wy, "W"); p(4, 11 + hover + wy, "W"); p(5, 11 + hover, "w");
    p(4, 12 + hover, "w"); p(5, 12 + hover, "w");

    p(15, 9 + hover + wy, "w"); p(15, 10 + hover + wy, "W"); p(16, 10 + hover + wy, "W");
    p(15, 11 + hover, "w"); p(16, 11 + hover + wy, "W"); p(17, 11 + hover + wy, "W");
    p(15, 12 + hover, "w"); p(16, 12 + hover, "w");

    // 胴体と小さな腕足
    spr(body, 7, 11 + hover);
    spr(head, 7, 5 + hover);

    // 尻尾と揺れる炎
    const sway = Math.round(Math.sin(f * Math.PI / 9));
    p(14, 14 + hover, "r"); p(15, 14 + hover, "R");
    p(16, 14 + hover, "R"); p(17, 13 + hover, "r");
    const fx0 = 18 + (sway > 0 ? 1 : 0), fy0 = 11 + hover;
    p(fx0, fy0 + 2, "O"); p(fx0 - 1, fy0 + 2, "O");
    p(fx0, fy0 + 1, "Y"); p(fx0 - 1, fy0 + 1, f % 6 < 3 ? "F" : "O");
    p(fx0 - (sway < 0 ? 1 : 0), fy0, f % 6 < 3 ? "Y" : "O");

    // 炎から舞う小さな火の粉
    if (f % 12 < 8) dot(fx0 + (f % 2), fy0 - 1 - Math.floor((f % 12) / 3), f % 4 < 2 ? "#ffd846" : "#ff6b24");

    flush();
    return canvas;
  };
})();
return mon_fire_imp_8bit;
},
function(){
const mon_ice_golem_8bit = (() => {
  const S = 24, N = 48;
  const K = "#142038";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    I: "#7dd6ff", i: "#48a4eb", d: "#2768b8",
    W: "#ebfbff", C: "#bff0ff",
    M: "#1c58e8", G: "#56e6ff"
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
    ".WCCC.",
    "CIIIi.",
    "kdkdk.",
    "iIIIi."
  ];
  const torso = [
    "CWIIIii.",
    "IIIMMIi.",
    "IIMGMIi.",
    "iIIMMiI.",
    ".diiid.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const heave = Math.sin(f * Math.PI / 24) > 0.35 ? -1 : 0;
    const pulse = Math.sin(f * Math.PI / 12) > 0.25;

    // 脚（どっしり固定）
    p(8, 15, "i"); p(9, 15, "I"); p(10, 15, "d");
    p(13, 15, "d"); p(14, 15, "I"); p(15, 15, "i");
    p(8, 16, "I"); p(9, 16, "i"); p(10, 16, "d");
    p(13, 16, "d"); p(14, 16, "i"); p(15, 16, "I");
    p(7, 17, "i"); p(8, 17, "i"); p(9, 17, "d"); p(10, 17, "d");
    p(13, 17, "d"); p(14, 17, "d"); p(15, 17, "i"); p(16, 17, "i");

    // 氷塊の胴体と胸の青い魔石
    spr(torso, 8, 10 + heave);
    if (pulse) {
      p(11, 11 + heave, "G"); p(11, 12 + heave, "W"); p(12, 12 + heave, "G");
    }

    // 尖った氷の肩と太い腕
    p(5, 8 + heave, "W"); p(5, 9 + heave, "C"); p(6, 9 + heave, "I"); p(7, 9 + heave, "I");
    p(4, 10 + heave, "C"); p(5, 10 + heave, "I"); p(6, 10 + heave, "I"); p(7, 10 + heave, "i");
    p(4, 11 + heave, "I"); p(5, 11 + heave, "i"); p(6, 11 + heave, "i");
    p(4, 12 + heave, "i"); p(5, 12 + heave, "I"); p(6, 12 + heave, "d");
    p(4, 13 + heave, "I"); p(5, 13 + heave, "i"); p(6, 13 + heave, "d");
    p(4, 14 + heave, "d"); p(5, 14 + heave, "i"); p(6, 14 + heave, "d");

    p(18, 8 + heave, "W"); p(16, 9 + heave, "I"); p(17, 9 + heave, "I"); p(18, 9 + heave, "C");
    p(16, 10 + heave, "i"); p(17, 10 + heave, "I"); p(18, 10 + heave, "I"); p(19, 10 + heave, "C");
    p(17, 11 + heave, "i"); p(18, 11 + heave, "I"); p(19, 11 + heave, "i");
    p(17, 12 + heave, "d"); p(18, 12 + heave, "I"); p(19, 12 + heave, "i");
    p(17, 13 + heave, "d"); p(18, 13 + heave, "i"); p(19, 13 + heave, "I");
    p(17, 14 + heave, "d"); p(18, 14 + heave, "i"); p(19, 14 + heave, "d");

    // 頭部
    spr(head, 9, 6 + heave);
    if (pulse) { p(10, 8 + heave, "G"); p(12, 8 + heave, "G"); }

    // 周囲に舞う冷気の結晶
    const c1 = f % 24;
    if (c1 < 12) dot(3, 6 + Math.floor(c1 / 4), "#46c2ff");
    if (c1 >= 6 && c1 < 18) dot(20, 6 + Math.floor((c1 - 6) / 4), "#46c2ff");
    if (f >= 24 && f < 36) dot(6, 19, "#6fd4ff");
    if (f >= 30 && f < 42) dot(17, 19, "#6fd4ff");

    flush();
    return canvas;
  };
})();
return mon_ice_golem_8bit;
},
function(){
const mon_shadow_bat_8bit = (() => {
  const S = 24, N = 24;
  const K = "#140e1f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    P: "#48336e", p: "#2f204c",
    V: "#6e4ea6", v: "#533982",
    R: "#f0364c", Y: "#ff9ea8",
    W: "#fff8f8"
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

  const body = [
    "P...P",
    "PPPPP",
    "PRPRP",
    "PWkWP",
    "pPPPp",
    ".p.p."
  ];
  const wingUp = [
    "P....",
    "PV...",
    "PVv..",
    ".PVv.",
    "..pPp"
  ];
  const wingMid = [
    "PPv...",
    "VVvVP.",
    "vP.Vp.",
    ".p..p."
  ];
  const wingDn = [
    "..pPp",
    ".PVv.",
    "PVv..",
    "Vv...",
    "v...."
  ];

  function wingR(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) p(ox + (r.length - 1 - i), oy + j, r[i]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const ph = Math.floor(f / 4);
    let dy = 0, w = wingMid, wy = 9, wxL = 3, wxR = 15;
    if (ph === 0) { dy = 1; w = wingUp; wy = 7; wxL = 4; wxR = 15; }
    else if (ph === 1 || ph === 5) { dy = 0; w = wingMid; wy = 9; wxL = 3; wxR = 15; }
    else if (ph === 2) { dy = -1; w = wingDn; wy = 10; wxL = 4; wxR = 15; }
    else if (ph === 3) { dy = -2; w = wingDn; wy = 10; wxL = 4; wxR = 15; }
    else { dy = -1; w = wingMid; wy = 9; wxL = 3; wxR = 15; }

    // ギザギザの翼
    spr(w, wxL, wy + dy);
    wingR(w, wxR, wy + dy);

    // 胴体・耳・赤い瞳
    spr(body, 9, 9 + dy);
    if (f >= 10 && f <= 13) {
      p(10, 11 + dy, "Y"); p(12, 11 + dy, "Y");
      dot(10, 10 + dy, "#ff556c");
      dot(12, 10 + dy, "#ff556c");
    }
    if (f === 21) { p(10, 11 + dy, "p"); p(12, 11 + dy, "p"); }

    flush();
    return canvas;
  };
})();
return mon_shadow_bat_8bit;
},
function(){
const mon_mushroom_walker_8bit = (() => {
  const S = 24, N = 32;
  const K = "#241422";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    R: "#e63c3e", r: "#b0202e",
    W: "#fffdfa",
    C: "#fff1d4", c: "#d9b990", g: "#a67e5e",
    p: "#f48894"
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
    "....RRRRWW....",
    "..RRRWWWRRRR..",
    ".RRRRRRRWWRRR.",
    "RRWWRRRRRRWWRr",
    "RRWWRRRRRRRRRr",
    "rRRRRRWWrrrrRr",
    "rRRRWWWWrrrrrr",
    ".gcgcgcgcgcgc."
  ];
  const stem = [
    "..CCCCCCCC..",
    ".CCkCCCCkCC.",
    ".CpCCCCCCpC.",
    "..CCCCCCCC..",
    "..cCCCCCCc..",
    "..cc....cc.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const stride = Math.sin(f * Math.PI / 8);
    const bob = Math.abs(stride) > 0.65 ? -1 : 0;
    const tilt = stride > 0.45 ? 1 : stride < -0.45 ? -1 : 0;
    const footL = stride > 0.35 ? -1 : 0;
    const footR = stride < -0.35 ? -1 : 0;
    const blink = f === 24 || f === 25;

    // ぷっくり茎の体と手足
    spr(stem, 6, 12 + bob);
    if (blink) {
      p(9, 13 + bob, "g"); p(14, 13 + bob, "g");
    }
    // 腕振り
    p(5, 14 + bob + (footR < 0 ? -1 : 0), "C");
    p(6, 14 + bob, "C");
    p(17, 14 + bob, "C");
    p(18, 14 + bob + (footL < 0 ? -1 : 0), "C");
    // トコトコ歩く足
    p(8, 17 + footL, "C"); p(9, 17 + footL, "c"); p(8, 18 + footL, "g"); p(9, 18 + footL, "g");
    p(14, 17 + footR, "c"); p(15, 17 + footR, "C"); p(14, 18 + footR, "g"); p(15, 18 + footR, "g");

    // 揺れる赤い水玉傘
    spr(cap, 5 + tilt, 4 + bob);

    // 歩みのぽこぽこ感
    if (Math.abs(stride) > 0.85) {
      dot(stride > 0 ? 18 : 5, 19, "#d4b48c");
    }

    flush();
    return canvas;
  };
})();
return mon_mushroom_walker_8bit;
},
function(){
const mon_stone_gargoyle_mini_8bit = (() => {
  const S = 24, N = 48;
  const K = "#191824";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    A: "#aeb6c4", a: "#7c8496", d: "#505668",
    M: "#589e4a", m: "#366c32",
    R: "#f23648", Y: "#ffaa66", W: "#fff0f0"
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
    "A.....A",
    "aA.A.Aa",
    ".AAAAA.",
    ".dRARd.",
    ".dAAad."
  ];
  const body = [
    ".aAAAa.",
    "AadAdaA",
    "addddaa",
    ".aAAaa.",
    ".aa.aa."
  ];
  const base = [
    ".AMAAAAa.",
    "aAaAAaMAd",
    "ddmdddadd"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const spread = f >= 18 && f <= 30 ? 1 : 0;
    const flare = f >= 16 && f <= 32;
    const breath = f >= 20 && f <= 28 ? -1 : 0;

    // 苔むした台座
    spr(base, 7, 16);

    // 石の翼（わずかに広がる）
    p(6 - spread, 7 + breath, "A"); p(5 - spread, 8 + breath, "A"); p(6 - spread, 8 + breath, "a");
    p(5 - spread, 9 + breath, "a"); p(6 - spread, 9 + breath, "d"); p(7, 10 + breath, "a");
    p(6 - spread, 10 + breath, "a"); p(6, 11 + breath, "d"); p(7, 11 + breath, "d");

    p(17 + spread, 7 + breath, "A"); p(17 + spread, 8 + breath, "a"); p(18 + spread, 8 + breath, "A");
    p(17 + spread, 9 + breath, "d"); p(18 + spread, 9 + breath, "a"); p(16, 10 + breath, "a");
    p(17 + spread, 10 + breath, "a"); p(16, 11 + breath, "d"); p(17, 11 + breath, "d");

    // 腕を組んだ石の体
    spr(body, 8, 11);

    // 角のある頭と光る赤い瞳
    spr(head, 8, 6 + breath);
    if (flare) {
      p(10, 9 + breath, f >= 20 && f <= 26 ? "W" : "R");
      p(12, 9 + breath, f >= 20 && f <= 26 ? "W" : "R");
      dot(10, 8 + breath, "#f23648");
      dot(12, 8 + breath, "#f23648");
    }
    if (f === 22 || f === 23) {
      dot(9, 9 + breath, "#ff5c6c");
      dot(13, 9 + breath, "#ff5c6c");
    }

    flush();
    return canvas;
  };
})();
return mon_stone_gargoyle_mini_8bit;
},
function(){
const mon_baby_dragon_red_8bit = (() => {
  const S = 24, N = 48;
  const K = "#24121d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    R: "#eb423c", r: "#b8242e", d: "#7a1626",
    L: "#ff7e66",
    G: "#f7c448", g: "#d48c24",
    H: "#f5dcb0", h: "#c49c6e",
    E: "#1d1424", W: "#fff8f0",
    Y: "#ffe44d", O: "#ff7e24"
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
    ".h..h..",
    ".H..H..",
    "RLRRRR.",
    "RRREWRR",
    "RRREERR",
    ".rRRRRr"
  ];
  const body = [
    ".RRRG..",
    "RRRRGG.",
    "rRRRGG.",
    ".rRrg..",
    ".d..d.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 24) > 0.65 ? -1 : 0;
    const flap = Math.floor((f % 16) / 4);
    const wy = flap === 0 ? -1 : flap === 2 ? 1 : 0;
    const wag = Math.round(Math.sin(f * Math.PI / 12));
    const blink = f === 38 || f === 39;

    // 揺れる尻尾
    p(7, 15 + bob, "r");
    p(6, 15 + bob, "R");
    p(5, 14 + bob + (wag > 0 ? 1 : 0), "R");
    p(4, 13 + bob + (wag > 0 ? 1 : 0), "r");
    p(4, 12 + bob + wag, "L");

    // ぱたぱた動く小さな翼
    p(6, 7 + bob + wy, "r"); p(7, 7 + bob + wy, "G");
    p(5, 8 + bob + wy, "r"); p(6, 8 + bob + wy, "G"); p(7, 8 + bob + wy, "g");
    p(6, 9 + bob + (wy > 0 ? 1 : 0), "R"); p(7, 9 + bob, "g");
    p(7, 10 + bob, "r"); p(8, 10 + bob, "R");

    // 胴体とお腹のウロコ、小さな足
    spr(body, 9, 12 + bob);
    p(10, 17, "R"); p(11, 17, "r"); p(13, 17, "R"); p(14, 17, "r");
    p(15, 13 + bob, "R"); // 小さな前手

    // 顔と角
    spr(head, 10, 5 + bob);
    p(13, 8 + bob, "E"); p(14, 8 + bob, "W");
    p(13, 9 + bob, "E"); p(14, 9 + bob, "E");
    if (blink) {
      p(13, 8 + bob, "r"); p(14, 8 + bob, "r");
      p(13, 9 + bob, "r"); p(14, 9 + bob, "r");
    }

    // 口元からぽっと吐く小さな火の粉
    if (f >= 12 && f <= 25) {
      const t = f - 12;
      const sx = 17 + Math.floor(t / 4);
      const sy = 9 + bob - (t > 6 ? 1 : 0);
      dot(sx, sy, t < 5 ? "#ffe44d" : "#ff6b24");
      if (t >= 2 && t <= 10) dot(sx + 1, sy + (t % 2), "#ff9e2c");
    }

    flush();
    return canvas;
  };
})();
return mon_baby_dragon_red_8bit;
},
function(){
const mon_bone_warrior_8bit = (() => {
  const S = 24, N = 48;
  const K = "#191522";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: K,
    W: "#fff8eb", w: "#d6cab8", s: "#9e9282",
    R: "#c8383c", r: "#8a222c",
    B: "#8f5a38", b: "#5c3622",
    A: "#d8e2f0", a: "#8e9eb8",
    G: "#e8b84a"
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

  const skull = [
    ".WWWWW.",
    "WWWWWWw",
    "WkWWkWw",
    "WkWWkWw",
    "WWkWWww"
  ];
  const shield = [
    ".aBB.",
    "aBGBa",
    "BGbGB",
    "aBGBa",
    ".aba."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    fx = [];
    // カタカタと顎を鳴らす
    const chatter = (f >= 6 && f <= 13 && f % 2 === 0) ? 1 : 0;
    const ready = f >= 20 && f <= 34 ? -1 : 0;
    const rattle = f >= 6 && f <= 13 ? (f % 4 < 2 ? -1 : 0) : 0;

    // 肋骨・腰布・骨の脚
    p(10, 11, "W"); p(11, 11, "w"); p(12, 11, "W");
    p(9, 12, "w"); p(10, 12, "k"); p(11, 12, "W"); p(12, 12, "k"); p(13, 12, "w");
    p(10, 13, "W"); p(11, 13, "w"); p(12, 13, "W");
    // 赤い腰布
    p(9, 14, "r"); p(10, 14, "R"); p(11, 14, "R"); p(12, 14, "R"); p(13, 14, "r");
    p(10, 15, "r"); p(12, 15, "r");
    // 骨の脚
    p(9, 16, "W"); p(9, 17, "w"); p(9, 18, "W"); p(10, 18, "w");
    p(13, 16, "W"); p(13, 17, "w"); p(13, 18, "W"); p(14, 18, "w");

    // 頭蓋骨と顎
    spr(skull, 8, 4 + rattle);
    p(9, 9 + chatter, "w"); p(10, 9 + chatter, "W"); p(11, 9 + chatter, "k");
    p(12, 9 + chatter, "W"); p(13, 9 + chatter, "w");
    // 目のわずかな光
    if (chatter > 0) { p(9, 7 + rattle, "G"); p(12, 7 + rattle, "G"); }

    // 錆びた丸盾
    spr(shield, 4, 11 + (chatter ? 1 : 0));

    // 短剣を小さく構え直す
    const sx = 18, sy = 7 + ready;
    p(14, 12, "w"); p(15, 12, "W");
    p(16, 12 + ready, "w"); p(17, 12 + ready, "W");
    p(sx, sy, "A");
    p(sx, sy + 1, "A");
    p(sx, sy + 2, "a");
    p(sx, sy + 3, "A");
    p(sx - 1, sy + 4, "G"); p(sx, sy + 4, "G"); p(sx + 1, sy + 4, "G");
    p(sx, sy + 5, "b");

    if (f >= 24 && f <= 27) dot(sx + 1, sy, "#fff8d8");

    flush();
    return canvas;
  };
})();
return mon_bone_warrior_8bit;
}
]);
