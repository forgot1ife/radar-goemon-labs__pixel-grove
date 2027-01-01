window.pixelBatch("9771-8bit",[
function(){
const equip_short_bow_8bit = (() => {
  // 小さな短弓　12fps・32コマ
  const S = 24, N = 32;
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
    const pull = f < 8 ? 0 : f < 18 ? Math.round((f - 8) / 2) : f < 24 ? 5 : 0;
    const shake = f >= 24 ? [2, -1, 2, -1, 1, 0, 1, 0][f - 24] : 0;
    const flex = pull >= 3 ? 1 : 0;
    const tip = 7 - flex, mid = 7 - pull + shake;
    for (let y = 3; y <= 19; y++) {
      const k = 1 - Math.abs(y - 11) / 8;
      px(Math.round(tip + (mid - tip) * k), y, "#f4f8ff");
    }
    const curve = [14, 14, 14, 13, 13, 12, 11, 10, 8, 7];
    for (let y = 2; y <= 20; y++) {
      const d = Math.abs(y - 11);
      const x = curve[d] - (d >= 6 ? flex : 0);
      if (d === 9) { px(x, y, "#fff0cc"); px(x + 1, y, "#d0b488"); continue; }
      px(x, y, "#e09c48"); px(x + 1, y, "#8c4a1a");
      if (d === 7 || d === 8) px(x + 2, y, "#8c4a1a");
      if (d <= 2) {
        px(x - 1, y, y % 2 ? "#b4543c" : "#7c3024");
        px(x, y, y % 2 ? "#c46448" : "#8c3828");
        px(x + 1, y, "#5c201c");
      }
      if (d === 3) { px(x, y, "#f4c848"); px(x + 1, y, "#b47c18"); }
    }
    if (f >= 24 && f < 28) {
      const x = 1 + (f - 24);
      for (const y of [6, 16]) { dot(x, y, "#6c98e0"); dot(x + 1, y, "#6c98e0"); }
    }
    spark(18, 5, f - 2, "#e89000");
    spark(18, 17, f - 18, "#e89000");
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
return equip_short_bow_8bit;
},
function(){
const equip_iron_mace_8bit = (() => {
  // 鉄のメイス　12fps・42コマ
  const S = 24, N = 42;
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
    for (let i = 0; i <= 8; i++) {
      const x = 11 - i, y = 12 + i;
      const grip = i >= 4 && i <= 7;
      px(x, y, grip ? (i % 2 ? "#a85438" : "#6c2c20") : "#cc8a44");
      px(x + 1, y, grip ? "#541e18" : "#804818");
    }
    art(2, 19, ["PP.", "PPg"], { P: "#aab4d0", g: "#5c6684" });
    part(6, 2, [
      ".......W.......",
      ".W.....W.....W.",
      "..WS..WSs..WS..",
      "..SS.DDDDD.Ss..",
      "....DLLLMMD....",
      "...DLWWLMMMD...",
      "..WDLWLMMMMDs..",
      "WWSDLLMMMMmDsss",
      "..sDMMMMMmmDs..",
      "...DMMMMmmmD...",
      "....DmmmmmD....",
      "..Ss.DDDDD.ss..",
      "..s...Ssd...s..",
      ".......s.......",
      ".......s......."
    ], { W: "#ffffff", S: "#e4ebfa", s: "#9aa6c4", d: "#68738f", D: "#545e7c", L: "#c0cae0", M: "#929eba", m: "#727c9a" });
    const tips = [[13, 2], [19, 3], [20, 9], [18, 14], [13, 16], [6, 9], [7, 3]];
    const [x, y] = tips[Math.floor(f / 6)];
    spark(x, y, [1, 2, 4, 5, 6, 8][f % 6], "#f0a000");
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
return equip_iron_mace_8bit;
},
function(){
const equip_leather_helmet_8bit = (() => {
  // 革の冒険帽　12fps・48コマ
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
    const P = { L: "#b86c34", l: "#8c4822", H: "#ecac68", D: "#6c3418", d: "#5c2c16", s: "#f4d094", B: "#ffc838", b: "#a86c10", n: "#44200f" };
    const sx = Math.round(Math.sin(f * Math.PI / 24));
    const fx = Math.round(Math.sin(f * Math.PI / 24 - 0.9));
    art(8 + sx, 13, ["nnnnnnn", ".nnnnn."], P);
    part(3 + fx, 13, [
      "LLLll.......LLlll",
      "LHLll.......LHlll",
      "LHLll.......LLlll",
      "LLBbl.......lLBbl",
      ".LLl.........lll.",
      "..d...........d..",
      ".BdB.........BdB."
    ], P);
    part(3 + sx, 3, [
      "......LLLLL......",
      "....LLLLDLLLL....",
      "...LHHLLDLLLLl...",
      "..LHHLLLDLLLLll..",
      ".LHHLLLLDLLLLLll.",
      ".LHLLLLLDLLLLLll.",
      "LLLLLLLLDLLLLllll",
      "LLLLLLBBBBBLlllll",
      "dsdsdsBdddbdsdsds",
      "ddddddBbbbbdddddd"
    ], P);
    const pos = 4 + f * 0.7;
    sheen((x, y) => x + y >= pos && x + y < pos + 3 && y < 10, { "#b86c34": "#e09850", "#8c4822": "#b86c34", "#ecac68": "#ffd8a0" });
    spark(10 + sx, 10, (f - 8) % 48, "#f0a000");
    spark(18, 4, (f - 34) % 48, "#f0a000");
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
return equip_leather_helmet_8bit;
},
function(){
const equip_gold_armor_8bit = (() => {
  // 黄金の騎士鎧　12fps・48コマ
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
    const P = { G: "#ffc622", g: "#c0720e", H: "#fff27c", o: "#9c5008", R: "#e82c40", r: "#8c1430", C: "#d42c34", c: "#8c1630", n: "#5c2c10", Y: "#fff6b0" };
    const wave = [0, 1, 1, 0][Math.floor(f / 6) % 4];
    part(2, 8, ["..CC", ".CCc", ".CCc", "CCCc", "CCCc", "CCCc"], P);
    part(17, 8, ["CC..", "cCC.", "cCC.", "cCCC", "cCCC", "cCCC"], P);
    part(2 + wave, 14, ["CCCc", "CCcc", "CCcc", "CCcc", "CCc.", "cc.."], P);
    part(17 - wave, 14, ["cCCC", "ccCC", "ccCC", "ccCC", ".cCC", "..cc"], P);
    part(2, 4, [
      "...GGG.......GGG...",
      ".GGHHGGn...nGGHGGg.",
      "GHHGGGGGnnnGGGGGGGg",
      "GHGGGRGGGGGGGRGGGgg",
      "gGGGgGHHGoGGGgGGggg",
      ".gGg.HHHGoGGGG.ggg.",
      "..g..HHGGRGGGG..g..",
      ".....HGGRRRGgg.....",
      ".....GGGGrGGgg.....",
      ".....GGGGoGGgg.....",
      "......GGGoGgg......",
      "......rrrYrrr......",
      ".....GHGGoGGGg.....",
      ".....HGGooGGGg.....",
      ".....GGg...Ggg....."
    ], P);
    const pos = (f % 24) * 1.8;
    sheen((x, y) => x + y >= pos && x + y < pos + 3, { "#ffc622": "#fff27c", "#fff27c": "#fffce0", "#c0720e": "#ffc622", "#9c5008": "#c0720e" });
    spark(9, 9, (f - 6) % 48, "#f08c00");
    spark(16, 16, (f - 20) % 48, "#f08c00");
    spark(4, 4, (f - 32) % 48, "#f08c00");
    spark(18, 3, (f - 42 + 48) % 48, "#f08c00");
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
return equip_gold_armor_8bit;
},
function(){
const equip_magic_ring_red_8bit = (() => {
  // 炎のルビー指輪　12fps・48コマ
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
    const bob = f % 24 < 12 ? 0 : 1;
    const cy = 13 + bob, spin = f * Math.PI / 24;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - 11, dy = y - cy;
        if (Math.hypot(dx / 8.4, dy / 6.2) > 1 || Math.hypot(dx / 5.3, (dy + 0.6) / 3.1) <= 1) continue;
        const lit = -(dx / 8.4 * 0.6 + dy / 6.2 * 0.8);
        let c = lit > 0.35 ? "#fff07c" : lit > -0.35 ? "#ffc41c" : "#c4700c";
        const q = Math.atan2(dy / 6.2, dx / 8.4);
        if (Math.abs(Math.atan2(Math.sin(q - spin), Math.cos(q - spin))) < 0.4) c = "#fffde0";
        px(x, y, c);
      }
    }
    part(7, 2 + bob, [
      "..RRRRR..",
      ".RWWrrRR.",
      "RWWrrrRRd",
      "RWrrrRRdd",
      "GRrrRRddG",
      ".GRRRddG.",
      "..GGGGg.."
    ], { R: "#f43844", r: "#cc1430", d: "#84082c", W: "#ffe4e0", G: "#ffc41c", g: "#c4700c" });
    const flames = [
      [".o.", "oo.", "oyo", ".r."],
      ["o..", ".o.", "oyo", ".r."],
      [".o.", ".oo", "oyo", ".r."],
      ["..o", ".o.", "oyo", ".r."]
    ];
    const ink = { o: "#ff781c", y: "#ffd42c", r: "#d81c2c" };
    for (const [x, off] of [[3, 0], [17, 2]]) {
      flames[(Math.floor(f / 3) + off) % 4].forEach((row, j) => {
        for (let i = 0; i < 3; i++) if (ink[row[i]]) dot(x + i, 4 + bob + j, ink[row[i]]);
      });
      const t = (f + off * 3) % 12;
      dot(x + 1 + (t > 5 ? 1 : -1), 3 + bob - Math.floor(t / 4), "#ff781c");
    }
    spark(9, 4 + bob, (f - 18) % 48, "#ff8ca0");
    spark(18, 19, (f - 36) % 48, "#f09000");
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
return equip_magic_ring_red_8bit;
},
function(){
const equip_silver_bracelet_8bit = (() => {
  // 白銀の腕輪　12fps・48コマ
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
    const bob = f % 24 < 12 ? 0 : 1;
    const top = 8 + bob, a = f * Math.PI / 24;
    const hx = 11 + Math.cos(a) * 8, front = Math.sin(a) >= 0;
    const inHole = (x, y) => Math.hypot((x - 11) / 7, (y - top) / 4.4) <= 1;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - 11, over = y < top ? y - top : y > top + 4 ? y - top - 4 : 0;
        if (Math.hypot(dx / 9.3, over / 6.4) > 1) continue;
        const rim = Math.hypot(dx / 9.3, (y - top) / 6.4) <= 1;
        const hole = inHole(x, y);
        if (hole && inHole(x, y - 4)) continue;
        let c;
        if (hole) c = dx < 0 ? "#5c6890" : "#8894b8";
        else if (rim) c = dx + (y - top) * 1.5 < 0 ? "#ffffff" : "#ccd6ec";
        else {
          const edge = top + Math.round(6.4 * Math.sqrt(Math.max(0, 1 - (dx / 9.3) ** 2)));
          const v = y - edge;
          c = dx < -6 ? "#b4c0dc" : dx < -2 ? "#e4ecfc" : dx < 4 ? "#aab6d4" : "#7884a8";
          if (v === [2, 1, 1, 2, 3, 3][(x + 6) % 6]) c = dx > 3 ? "#465074" : "#5c6890";
          if (v >= 4) c = dx > 3 ? "#646e94" : "#8c98ba";
        }
        const lean = x + (y - top) * 0.3;
        if (front ? (!rim && Math.abs(lean - hx - 2) < 1.2) : (rim && !hole && y <= top && Math.abs(x - hx) < 1.6)) c = "#ffffff";
        px(x, y, c);
      }
    }
    spark(hx, top + Math.sin(a) * 5.4, [2, 3, 4, 5, 6, 7, 6, 3][f % 8], "#4c7cd8");
    spark(4, 18, (f - 12) % 48, "#4c7cd8");
    spark(18, 4, (f - 34) % 48, "#4c7cd8");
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
return equip_silver_bracelet_8bit;
},
function(){
const tool_herb_bundle_8bit = (() => {
  // 緑の薬草束　12fps・48コマ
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
    const P = { L: "#4cc43a", H: "#b8f468", d: "#1c7434", s: "#287c2c", S: "#74d044", T: "#ecc47c", t: "#a06c30" };
    const sway = p => Math.round(Math.sin(f * Math.PI / 12 + p));
    const leaf = (x, y, rows, cut, dx) => {
      part(x + dx, y, rows.slice(0, cut), P);
      art(x, y + cut, rows.slice(cut), P);
    };
    leaf(3, 4, ["LL.....", "LHLL...", "LHHLL..", ".dLHLL.", ".ddLHLd", "..ddLHd", "...ddHd", ".....dd"], 3, sway(2));
    leaf(12, 4, [".....LL", "...LLHL", "..LLHHL", ".LLHLd.", "dLHLdd.", "dHLdd..", "dHdd...", "dd....."], 3, sway(4));
    part(2, 11 + (sway(1) > 0 ? 1 : 0), ["LLL....", "dHHHL..", ".dddHLd", "...dddd"], P);
    part(14, 11 + (sway(3) > 0 ? 1 : 0), ["....LLL", "..LHHHd", "dLHddd.", "dddd..."], P);
    leaf(9, 2, ["..L..", ".LHd.", ".LHd.", "LLHdd", "LLHdd", "LHLdd", ".LHd.", ".LHd.", "..d..", "..d..", "..d.."], 6, sway(0));
    part(6, 16, ["..sSsSsSs..", "..sS.sS.sS.", ".sS..sS..s.", ".sS..sS..sS", ".s...s....s"], P);
    part(7, 13, ["TTTTTTTTT", "tTtTtTtTt", "TTTTTTTTT"], P);
    const tail = sway(5) > 0 ? 1 : 0;
    part(15, 14, ["TT..", ".tT.", "..T.", tail ? "...T" : "..T."], P);
    spark(3, 18, (f - 4) % 48, "#08b498");
    spark(18, 4, (f - 16) % 48, "#08b498");
    spark(19, 18, (f - 28) % 48, "#08b498");
    spark(4, 3, (f - 38) % 48, "#08b498");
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
return tool_herb_bundle_8bit;
},
function(){
const tool_antidote_leaf_8bit = (() => {
  // 解毒の青い実　12fps・48コマ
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
    const P = { L: "#48bc38", H: "#a8ec58", d: "#1a6c34", b: "#2c8cf4", C: "#7cccff", W: "#ffffff", D: "#1c46ac", c: "#8cf4ff", S: "#8cc034", s: "#4c741c" };
    const flap = f % 24 >= 6 && f % 24 < 18 ? 1 : 0;
    const leaf = (x0, y0, rows, far) => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x0 + i, y0 + j + (far(i) ? flap : 0), P[row[i]]);
    });
    leaf(2, 2, ["LLL......", "LHHLL....", "LLHHLLL..", ".dLLHHLL.", ".ddLLLHLL", "..ddddLLH", ".....ddLd", "........d"], i => i < 4);
    leaf(12, 2, ["......LLL", "....LLHHL", "..LLLHHLL", ".LLHHLLd.", "LLHLLLdd.", "HLLdddd..", "dLdd.....", "d........"], i => i > 4);
    for (let y = 3; y <= 12; y++) { px(11, y, "#8cc034"); px(12, y, "#4c741c"); }
    px(10, 2, "#8cc034");
    const berry = ["..bbbb..", ".bCCbbb.", "bCWWbbbD", "bCWbbbbD", "bbbbbbDD", "bbbbccDD", ".bbccDD.", "..DDDD.."];
    const lift = f % 24 < 12 ? 0 : 1;
    part(2, 9 - lift, berry, P);
    part(13, 8 + lift, berry, P);
    part(7, 13, berry, P);
    spark(5, 11 - lift, (f - 2) % 48, "#1c8ce8");
    spark(16, 10 + lift, (f - 18) % 48, "#1c8ce8");
    spark(10, 15, (f - 34) % 48, "#1c8ce8");
    spark(19, 19, (f - 10) % 48, "#1c8ce8");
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
return tool_antidote_leaf_8bit;
},
function(){
const tool_golden_chest_8bit = (() => {
  // 黄金の宝箱　12fps・48コマ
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
    const P = { G: "#ffd030", H: "#fff480", g: "#bc6c0c", A: "#e8961c", a: "#a85a0a", R: "#f0243c", r: "#8c0830", W: "#ffffff" };
    const gap = 1 + Math.round((1 - Math.cos(f * Math.PI / 12)) / 2);
    for (let y = 13 - gap; y < 13; y++) {
      for (let x = 3; x <= 19; x++) px(x, y, (x + Math.floor(f / 2)) % 4 < 2 ? "#fffce0" : "#ffec50");
    }
    art(2, 13, [
      "GGGGGGGGGGGGGGGGGgg",
      "GHAAGAAgGGGgAAGAAag",
      "GHAAGAAGWRrGAAGAAag",
      "GHAAGAAGRRrGAAGAAag",
      "GHAAGAAAGrGAAAGAAag",
      "GHAAGAAAAgAAAAGAAag",
      "GaaaGaaaaaaaaaGaaag",
      "gGGGGGGGGGGGGGGGGgg"
    ], P);
    art(2, 6 - gap, [
      "...GGGGGGGGGGGGG...",
      ".GGHHHHHHHHHHHGGGg.",
      ".GHAAGAAAAAAAGAAag.",
      "GHAAAGAAAAAAAGAAAag",
      "GHAAAGAAAAAAAGAAAag",
      "GaaaaGaaaaaaaGaaaag",
      "gGGGGGGGGGGGGGGGGgg"
    ], P);
    const pos = (f % 24) * 2;
    sheen((x, y) => x + y >= pos && x + y < pos + 3 && (y >= 13 || y < 13 - gap), { "#e8961c": "#ffc040", "#a85a0a": "#e8961c", "#ffd030": "#fff480" });
    spark(7, 3, (f - 4) % 24, "#f09800");
    spark(16, 3, (f - 16) % 24, "#f09800");
    if (gap === 2) { dot(1, 11, "#f0a000"); dot(21, 11, "#f0a000"); dot(1, 9, "#f0a000"); dot(21, 9, "#f0a000"); }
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
return tool_golden_chest_8bit;
},
function(){
const tool_copper_key_8bit = (() => {
  // 銅の古い鍵　12fps・48コマ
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
    const P = { C: "#d87444", H: "#ffc89c", c: "#8c3824", p: "#54b494" };
    const rows = [
      "...CCCCC..........",
      "..CHHCCCC.........",
      ".CHCCCCCCc........",
      "CHCC...CCCc.......",
      "CHC.....CCc.......",
      "CpC.....CCc.......",
      "CCCC...CCpc.......",
      ".cCCCCCCCCc.......",
      "..cCCCCCCHCc......",
      "...cccccCCHCc.....",
      "........cCCHCc....",
      ".........cpCHCc...",
      "..........cCCHCc..",
      ".........CCcCCHCc.",
      ".......CCCc..cCCCc",
      ".......cpc..CCcCc.",
      "...........CCc.c..",
      "...........cc....."
    ];
    const swing = Math.sin(f * Math.PI / 12);
    const bob = Math.round((1 - Math.cos(f * Math.PI / 24)) / 2);
    rows.forEach((row, j) => art(2 + Math.round(swing * Math.max(0, j - 6) / 11), 2 + bob + j, [row], P));
    const pos = (f % 24) * 2.2;
    sheen((x, y) => x + y >= pos && x + y < pos + 3, { "#d87444": "#ffb47c", "#ffc89c": "#fff0dc", "#8c3824": "#d87444" });
    spark(17, 6, (f - 6) % 48, "#e86820");
    spark(4, 17, (f - 20) % 48, "#e86820");
    spark(17, 11, (f - 34) % 48, "#e86820");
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
return tool_copper_key_8bit;
}
]);
