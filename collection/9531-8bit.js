window.pixelBatch("9531-8bit",[
function(){
const bld_wooden_inn_8bit = (() => {
  // 冒険者の宿屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241424";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const lit = f % 16 < 10;
    const pal = {
      H: "#7ca4f0", B: "#4868c0", b: "#2c428c", T: "#7a4220", C: "#f8e6bc", c: "#dcc08c",
      Y: lit ? "#ffd838" : "#ffb828", y: lit ? "#fff6a8" : "#ffe068", D: "#a45c28", S: "#9c96b4", s: "#746e92"
    };
    rect(15, 4, 2, 4, "#c0543c");
    rect(14, 4, 4, 1, "#7c2c28");
    art(3, 6, [
      "....HHHHHHHH......",
      "..HHBBBBBBBBBBHH..",
      ".HBBBBBBBBBBBBBBb.",
      "bbbbbbbbbbbbbbbbbb",
      ".TCTTTTCTTCTTTTCT.",
      ".TCyyyYCTTCyyyYCT.",
      ".TCyYYYCTTCyYYYCT.",
      ".TCTTTTCTTCTTTTCT.",
      "TTTTTTTTTTTTTTTTTT",
      ".TCCCCCCCCCCCCCcT.",
      ".TCTTTTCCCCCCCCcT.",
      ".TCTyYTCCCCCCCCcT.",
      ".TCTDDTCCCCCCCCcT.",
      ".TCTDYTCCCCCCCCcT.",
      "SSsSSSSsSSSSsSSSSs"
    ], pal);
    // 風に揺れるベッドの看板
    const sw = Math.round(Math.sin(f * Math.PI / 12));
    dot(12 + sw, 15, "#3a2418");
    dot(16 + sw, 15, "#3a2418");
    stamp(11 + sw, 16, [
      "nSSSSSS",
      "nwwRRRr",
      "nwwRRRr",
      "nnnnnnn"
    ], { n: "#7a3c1c", S: "#f4d898", w: "#ffffff", R: "#e8404c", r: "#a82038" });
    // ぽこぽこ昇る煙
    for (const o of [0, 12]) {
      const p = (f + o) % 24;
      const x = 15 + Math.floor(p / 8);
      if (p < 8) stamp(x, 2, ["WW"], { W: "#ffffff" });
      else if (p < 17) stamp(x, 2, [".W.", "WWw"], { W: "#ffffff", w: "#c4c8e0" });
      else dot(x + 1, 2, "#b4b8d4");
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
return bld_wooden_inn_8bit;
},
function(){
const bld_item_shop_8bit = (() => {
  // 街の道具屋　12fps・24コマ
  const S = 24, N = 24;
  const K = "#221628";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 緑の三角屋根
    for (let i = 0; i < 8; i++) {
      const y = 2 + i;
      for (let x = 9 - i; x <= 11 + i; x++) {
        const edge = x <= 10 - i || x >= 10 + i;
        let c = i % 3 === 2 ? "#228048" : x < 10 ? "#54cc6c" : "#34a858";
        if (i % 3 !== 2 && (x + i) % 4 === 0) c = "#8ce894";
        if (edge) c = "#c87c30";
        px(x, y, c);
      }
    }
    rect(2, 10, 17, 1, "#8a4c20");
    stamp(9, 6, ["cc", "bb"], { c: "#c4f0ff", b: "#48a8e8" }, "#8a4c20");
    // 壁と扉
    rect(3, 11, 14, 9, "#f8e6bc");
    rect(16, 11, 1, 9, "#d4b47c");
    rect(3, 20, 14, 1, "#9892b0");
    art(11, 13, [".TTT", "TDDD", "TDDD", "TDDD", "TDyD", "TDDD", "TDDD"], { T: "#7a3c18", D: "#c07834", y: "#ffe060" });
    // 明るく光る大きな陳列窓
    const glow = f % 12 < 6 ? "#ffee90" : "#fffad0";
    stamp(4, 12, [
      "TTTTTT",
      "TrgbgT",
      "TrgbgT",
      "TTTTTT",
      "TpgygT",
      "TpgygT",
      "TTTTTT"
    ], { T: "#8a4c20", g: glow, r: "#e83c54", b: "#3484f0", p: "#a84cd8", y: "#2cb458" }, "#5a2c14");
    const s = f % 24;
    for (let y = 13; y <= 17; y++) {
      const x = 3 + s - (y - 13);
      if (x >= 5 && x <= 8 && g[y * 24 + x] === glow) px(x, y, "#ffffff");
    }
    // 吊り下がる赤い薬瓶の看板
    rect(16, 11, 4, 1, "#5a2c14");
    const sw = Math.round(Math.sin(f * Math.PI / 12));
    dot(17, 12, "#3a2418");
    stamp(15 + sw, 13, [
      ".ccc.",
      ".ggg.",
      ".rrr.",
      "rwrrR",
      "rrrrR",
      ".RRR."
    ], { c: "#c88840", g: "#c8f0ff", r: "#f03c4c", R: "#a81834", w: "#ffffff" });
    if (f % 24 < 6) dot(16 + sw, 16, "#ffd0d4");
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
return bld_item_shop_8bit;
},
function(){
const bld_weapon_smithy_8bit = (() => {
  // 街の鍛冶屋　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1e1624";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 大きな石煙突
    rect(14, 5, 4, 5, "#a49ab0");
    rect(17, 5, 1, 5, "#746a88");
    rect(13, 4, 6, 1, "#5c5478");
    px(15, 7, "#746a88");
    // 石葺きの屋根
    art(3, 8, [
      "....LLLLLLLLLL....",
      "..LLRRdRRRdRRRLL..",
      ".LRdRRRRdRRRdRRRd.",
      "dddddddddddddddddd"
    ], { L: "#949cc8", R: "#64689a", d: "#3c3e64" });
    rect(4, 12, 16, 9, "#aca4bc");
    for (let y = 12; y <= 20; y++) {
      for (let x = 4; x <= 19; x++) {
        if (y % 3 === 2 || (x + Math.floor(y / 3) * 2) % 5 === 0) px(x, y, "#817894");
      }
    }
    // 赤く揺らめく炉
    stamp(5, 13, [
      "..ooo..",
      ".okkko.",
      "okkkkko",
      "okkkkko",
      "okkkkko",
      "okkkkko",
      "okkkkko",
      "ooooooo"
    ], { o: "#dcd4e4", k: "#2c0e18" }, "#3a2c44");
    const hs = [[2, 4, 5, 3, 2], [3, 3, 4, 5, 2], [2, 5, 4, 3, 3], [3, 4, 5, 4, 2]][Math.floor(f / 2) % 4];
    hs.forEach((h, i) => {
      for (let k = 0; k < h; k++) {
        const c = k >= h - 1 ? "#e8301c" : k >= h - 3 ? "#ff8a14" : "#ffe458";
        px(6 + i, 19 - k, c);
      }
    });
    // 剣の看板
    stamp(14, 12, [
      "bbWbb",
      "bbWbb",
      "bbWbb",
      "byyyb",
      "bbnbb"
    ], { b: "#c4843c", W: "#f4f8ff", y: "#ffd028", n: "#542414" }, "#3c1c14");
    const gl = f % 24;
    if (gl < 6) dot(16, 12 + Math.floor(gl / 2), "#8cdcff");
    // 金床
    stamp(12, 18, [
      "hAAAAAAA",
      "..aaaaa.",
      ".aaaaaaa"
    ], { h: "#8c94bc", A: "#dce4fc", a: "#4c5478" });
    if (f % 12 < 4) {
      const k = f % 12;
      dot(14 - k, 17 - k, "#ff9a10");
      dot(17 + Math.floor(k / 2), 17 - k, "#ffd830");
    }
    // 勢いよく昇る煙
    for (const o of [0, 8, 16]) {
      const p = (f + o) % 24;
      const x = 14 + Math.floor(p / 5);
      if (p < 6) stamp(x, 2, ["ww", "ww"], { w: "#d4d4e4" });
      else if (p < 15) stamp(x, 2, ["WWW", ".ww"], { W: "#f4f4ff", w: "#c0c0d8" });
      else if (p < 20) dot(x + 2, 2, "#a8a4c0");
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
return bld_weapon_smithy_8bit;
},
function(){
const bld_ramen_stall_8bit = (() => {
  // 屋台のラーメン屋　12fps・24コマ
  const S = 24, N = 24;
  const K = "#26101a";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 屋根
    art(3, 3, [
      "...hhhhhhhhhhhh...",
      ".hhRRRRRRRRRRRRRR.",
      "LLLLLLLLLLLLLLLLLL",
      "DDDDDDDDDDDDDDDDDD"
    ], { h: "#f8645c", R: "#c42c38", L: "#f0ac54", D: "#7c3c18" });
    rect(5, 7, 1, 7, "#a05c24");
    rect(18, 7, 1, 7, "#a05c24");
    rect(7, 7, 10, 7, "#4c2030");
    // 揺れる赤い暖簾
    rect(7, 7, 10, 2, "#e4303c");
    rect(7, 9, 10, 1, "#c41c30");
    const s = Math.round(Math.sin(f * Math.PI / 12));
    px(10 + s, 9, "#4c2030");
    px(13 + s, 9, "#4c2030");
    art(11, 7, ["ww", "ww"], { w: "#fff0dc" });
    // 寸胴鍋とラーメン鉢
    stamp(8, 11, ["MMMMM", "sSSSm", "sSSSm"], { M: "#9498b8", s: "#f4f8ff", S: "#c4c8dc", m: "#8c90b0" });
    stamp(14, 12, ["yny", "rrr"], { y: "#ffd848", n: "#f8a080", r: "#fff4e4" }, "#4c2030");
    // カウンターと台車
    rect(3, 14, 18, 1, "#fcc468");
    art(4, 15, [
      "WWWWWWWWWWWWWWWW",
      "WdWWdWyyyyWdWWdW",
      "WdWWdWyyyyWdWWdW",
      "DDDDDDDDDDDDDDDD"
    ], { W: "#c0702c", d: "#8c481c", y: "#e4303c", D: "#6c3014" });
    for (const x of [5, 14]) {
      stamp(x, 16, [".kkk.", "kwowk", "koHok", "kwowk", ".kkk."], { k: "#5c2c14", w: "#f0ac54", o: "#98541c", H: "#ffe080" });
      const spin = [[1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [1, 2]][Math.floor(f / 3) % 8];
      px(x + spin[0], 16 + spin[1], "#fff4d0");
    }
    // 赤い提灯
    const glow = f % 12 < 8 ? "#ffd458" : "#ff9c38";
    const sw = Math.round(Math.sin(f * Math.PI / 12));
    for (const x of [3, 17]) {
      stamp(x, 7, [
        ".kk.",
        "rrrr",
        "RYYR",
        "rYYr",
        "RRRR",
        ".kk."
      ], { k: "#3c2030", r: "#f4442c", R: "#c8241c", Y: glow });
      px(x + 1 + (sw > 0 ? 1 : 0), 13, "#ffc828");
    }
    // 鍋の湯気
    for (const [x, o] of [[9, 0], [11, 3]]) {
      for (let k = 0; k < 3; k++) {
        if ((k - Math.floor(f / 2) + o + 48) % 6 >= 3) continue;
        dot(x + Math.round(Math.sin(k * 1.4 - f * Math.PI / 12 + o) * 0.8), 9 - k, "#ffffff");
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
return bld_ramen_stall_8bit;
},
function(){
const bld_beach_hut_8bit = (() => {
  // 海の家小屋　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1c2448";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 水色の屋根
    for (let i = 0; i < 6; i++) {
      const x0 = Math.round(10 - i * 1.2), x1 = 23 - x0;
      for (let x = x0; x <= x1; x++) {
        px(x, 3 + i, i === 5 ? "#e8f6ff" : (x - x0) % 3 === 2 ? "#1884c8" : "#3cc0f0");
      }
    }
    // 白い板壁と売り場
    rect(5, 9, 14, 10, "#f8fbff");
    for (let x = 7; x <= 18; x += 3) rect(x, 9, 1, 10, "#b8d8f4");
    stamp(8, 12, [
      "kkkkkk",
      "krkyko",
      "krkyko",
      "kkkkkk"
    ], { k: "#2c3c6c", r: "#ff6c78", y: "#ffd438", o: "#4ce0c0" }, "#3c6cac");
    rect(7, 16, 8, 1, "#d48c40");
    // 海風に揺れる日よけ
    const sw = Math.round(Math.sin(f * Math.PI / 12));
    for (let x = 5; x <= 18; x++) {
      const red = Math.floor((x - 5) / 2) % 2 === 0;
      px(x, 9, red ? "#f0404c" : "#ffffff");
      px(x, 10, red ? "#f0404c" : "#ffffff");
      if (Math.floor((x - 5 - sw + 4) / 2) % 2 === 0) px(x, 11, red ? "#c02038" : "#c4d4f0");
    }
    // 砂浜と波
    rect(2, 19, 19, 1, "#f8d884");
    for (let x = 2; x <= 20; x++) {
      const p = (x + 24 - Math.floor(f / 2)) % 6;
      px(x, 20, p < 2 ? "#d4f8ff" : p < 4 ? "#48c0f4" : "#2484dc");
    }
    // 立てかけたサーフボード
    stamp(2, 7, [
      "...y",
      "..yY",
      "..yY",
      ".yrr",
      ".yrr",
      ".yYo",
      ".yYo",
      "yYo.",
      "yrr.",
      "yYo.",
      "yYo.",
      "yo.."
    ], { y: "#fff080", Y: "#ffc820", o: "#e88c10", r: "#f0404c" });
    // 赤い浮き輪
    stamp(15, 13, [
      ".rww.",
      "rrrrR",
      "wr.rw",
      "wr.rw",
      "rrrrR",
      ".wwR."
    ], { r: "#f0404c", R: "#b41c34", w: "#ffffff" });
    rect(17, 15, 1, 2, "#8cb0dc");
    // 波のきらめき
    [[4, 0], [11, 8], [18, 16]].forEach(([x, o]) => {
      const p = (f + o) % 24;
      if (p < 8) {
        dot(x, 20, "#ffffff");
        if (p > 1 && p < 6) { dot(x, 19, "#ffffff"); dot(x - 1, 20, "#ffffff"); dot(x + 1, 20, "#ffffff"); }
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
return bld_beach_hut_8bit;
},
function(){
const bld_igloo_snow_8bit = (() => {
  // 雪のかまくら小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22305e";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 雪ブロックのドーム
    for (let y = 9; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (((x - 11.5) / 9) ** 2 + ((y - 19.4) / 10.2) ** 2 > 1) continue;
        const s = (x - 11.5) + (y - 15) * 0.6;
        let c = s > 4.5 ? "#b4caf4" : s < -4 ? "#ffffff" : "#e8f0ff";
        const row = y < 13 ? 0 : y < 16 ? 1 : 2;
        const joint = y === 12 || y === 15 ||
          (row === 0 && (x === 9 || x === 14)) || (row === 1 && (x === 6 || x === 17)) || (row === 2 && (x === 4 || x === 19));
        if (joint) c = "#8ca6dc";
        px(x, y, c);
      }
    }
    rect(3, 20, 18, 1, "#c4d8fc");
    // 張り出したアーチ入口
    stamp(7, 13, [
      "...WWWW...",
      ".WWjWWjWw.",
      ".Wj....jw.",
      "WW......ww",
      "jj......jj",
      "WW......ww",
      "WW......ww",
      "WW......ww"
    ], { W: "#ffffff", w: "#c4d4f8", j: "#8ca6dc" }, "#4c64a4");
    art(9, 15, [
      ".dddd.",
      "dooood",
      "dooood",
      "dooood",
      "dooood",
      "dooood"
    ], { d: "#8c3418", o: "#ff8a1c" });
    // ゆらめく灯り
    const k = [0, 1, 2, 1, 0, 2][Math.floor(f / 3) % 6];
    art(10, 18 - (k > 0 ? 1 : 0), k === 2 ? [".YY.", "YyyY", "YyyY"] : [".Y..", "YyY.", "YyyY"], { Y: "#ffc838", y: "#fff4a0" });
    rect(10, 20, 4, 1, "#ffd488");
    // 舞う雪片
    [[3, 0, 1], [7, 26, 0], [11, 10, 1], [15, 36, 0], [19, 18, 1], [21, 40, 0], [5, 12, 0], [17, 2, 0]].forEach(([x, o, big], n) => {
      const y = 2 + Math.floor(((f + o) % 48) / 3);
      const sx = Math.min(21, Math.max(2, x + Math.round(Math.sin(f * Math.PI / 12 + n) * 0.8)));
      dot(sx, y, "#3c74dc");
      if (big && y > 2 && y < 9) {
        dot(sx - 1, y, "#7ca8f4"); dot(sx + 1, y, "#7ca8f4"); dot(sx, y - 1, "#7ca8f4"); dot(sx, y + 1, "#7ca8f4");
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
return bld_igloo_snow_8bit;
},
function(){
const veh_ambulance_mini_8bit = (() => {
  // 小さな救急車　12fps・24コマ
  const S = 24, N = 24;
  const K = "#241a34";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function wheel(cx, cy, f, rim) {
    stamp(cx - 2, cy - 2, [".TTT.", "TsssT", "TsHsT", "TsssT", ".TTT."], { T: "#2c2640", s: "#a7abc8", H: "#4c4768" }, rim);
    const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const a = ring[f % 8], b = ring[(f + 4) % 8];
    px(cx + a[0], cy + a[1], "#ffffff");
    px(cx + b[0], cy + b[1], "#5e597c");
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const dy = f % 8 < 4 ? 0 : 1;
    const side = Math.floor(f / 4) % 2;
    // 交互に光る赤色灯
    [5, 11].forEach((x, i) => {
      const on = i === side;
      art(x, 5 + dy, on ? [".ww.", "rwrr"] : [".dd.", "dmdd"], { w: "#ffe4d8", r: "#ff2c3c", d: "#98203c", m: "#c04458" });
      if (on) {
        dot(x + 1, 3 + dy, "#ff9000"); dot(x + 2, 3 + dy, "#ff9000");
        dot(x - 1, 4 + dy, "#ff9000"); dot(x + 4, 4 + dy, "#ff9000");
      }
    });
    art(2, 7 + dy, [
      ".WWWWWWWWWWWW......",
      "WWWWWWWWWWWWWw.....",
      "WWWWWrrWWWWWwccc...",
      "WWWrrrrrrWWWwcccc..",
      "WWWrrrrrrWWWwccccW.",
      "WWWWWrrWWWWWwWWWWWW",
      "RRRRRRRRRRRRRRRRRRR",
      "WWWWWWWWWWWWwWWWWYY",
      "wwwwwwwwwwwwwwwwwww",
      "ggggggggggggggggggg"
    ], { W: "#fbf9ff", w: "#c6c0dc", r: "#ee2c3c", R: "#e8343c", c: "#58c4f4", Y: "#ffd438", g: "#827ca0" });
    px(15, 9 + dy, "#d4f4ff");
    px(16, 10 + dy, "#d4f4ff");
    px(14, 13 + dy, "#5c5678");
    wheel(6, 17, f);
    wheel(16, 17, f);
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
return veh_ambulance_mini_8bit;
},
function(){
const veh_fire_truck_mini_8bit = (() => {
  // 小さな消防車　12fps・24コマ
  const S = 24, N = 24;
  const K = "#2a0c1a";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function wheel(cx, cy, f, rim) {
    stamp(cx - 2, cy - 2, [".TTT.", "TsssT", "TsHsT", "TsssT", ".TTT."], { T: "#2c2640", s: "#a7abc8", H: "#4c4768" }, rim);
    const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const a = ring[f % 8], b = ring[(f + 4) % 8];
    px(cx + a[0], cy + a[1], "#ffffff");
    px(cx + b[0], cy + b[1], "#5e597c");
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const dy = f % 8 < 4 ? 0 : 1;
    const ext = Math.round(1 - Math.cos(f * Math.PI / 12));
    const on = f % 8 < 4;
    // 伸び縮みする銀のはしご
    for (const x of [4, 11]) rect(x, 9 + dy, 2, 1, "#8884a4");
    const end = 13 + ext;
    rect(2, 6 + dy, end - 1, 1, "#f4f8ff");
    rect(2, 7 + dy, end - 1, 1, "#54506c");
    rect(2, 8 + dy, end - 1, 1, "#c4d0ec");
    for (let x = 2; x <= end; x++) if ((x - end + 30) % 3 === 0) px(x, 7 + dy, "#e4ecff");
    art(2, 9 + dy, [
      "..............RRRR.",
      "RhhhhhhhhhhhRRcccR.",
      "RsssRsssRRRRRRccccR",
      "RsSsRsSsRyyRRRccccR",
      "RsssRsssRyyRRRRRRRR",
      "WWWWWWWWWWWWWWWWWWW",
      "RRRRRRRRRRRRRdRRRYY",
      "ggggggggggggggggggg"
    ], { R: "#e42430", h: "#ff6c60", s: "#c4cce4", S: "#8890b0", y: "#ffc428", c: "#64c8f8", d: "#981428", W: "#fff4ec", Y: "#ffd838", g: "#8a86a8" });
    px(17, 11 + dy, "#e0f8ff");
    // 点滅する赤色灯
    art(16, 7 + dy, on ? [".ww", "rwr"] : [".dd", "dmd"], { w: "#ffe4d8", r: "#ff3040", d: "#8c1c38", m: "#c04458" });
    if (on) {
      dot(17, 5 + dy, "#ff9000"); dot(17, 4 + dy, "#ffb820");
      dot(20, 6 + dy, "#ff9000"); dot(15, 5 + dy, "#ffb820");
    }
    wheel(6, 17, f);
    wheel(16, 17, f);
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
return veh_fire_truck_mini_8bit;
},
function(){
const veh_police_car_mini_8bit = (() => {
  // 小さなパトカー　12fps・24コマ
  const S = 24, N = 24;
  const K = "#161020";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function wheel(cx, cy, f, rim) {
    stamp(cx - 2, cy - 2, [".TTT.", "TsssT", "TsHsT", "TsssT", ".TTT."], { T: "#2c2640", s: "#a7abc8", H: "#4c4768" }, rim);
    const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const a = ring[f % 8], b = ring[(f + 4) % 8];
    px(cx + a[0], cy + a[1], "#ffffff");
    px(cx + b[0], cy + b[1], "#5e597c");
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const dy = f % 8 < 4 ? 0 : 1;
    // くるくる回る赤色灯
    art(9, 6 + dy, [".rrrr.", "rrrrrr"], { r: "#f0283c" });
    const spin = Math.floor(f / 2) % 6;
    px(9 + spin, 7 + dy, "#fff0e0");
    px(9 + ((spin + 1) % 6), 7 + dy, "#ff9c8c");
    if (spin > 0 && spin < 5) px(9 + spin, 6 + dy, "#ffc0b0");
    const left = Math.floor(f / 6) % 2 === 0;
    const rx = left ? 7 : 16, d = left ? -1 : 1;
    dot(rx, 6 + dy, "#ff8c00"); dot(rx + d, 6 + dy, "#ff8c00");
    dot(rx, 4 + dy, "#ffac10"); dot(rx + d, 3 + dy, "#ffac10");
    // 白黒の車体
    art(2, 8 + dy, [
      "......WWWWWWW......",
      ".....WccwWccWW.....",
      "....WcccwWcccWW....",
      "...WccccwWccccWW...",
      ".WWWWWWWWWWWWWWWWw.",
      "RkkkkkkkWWWkkkkkkYY",
      "kkkkkkkkWWWkkkkkkkk",
      "kkkkkkkkkWkkkkkkkkk",
      ".gggggggggggggggggg"
    ], { W: "#fbf9ff", w: "#bcb6d4", c: "#54bcf0", R: "#ff4048", Y: "#ffd838", k: "#3a3454", g: "#8a86a8" });
    px(8, 9 + dy, "#d8f6ff"); px(7, 10 + dy, "#d8f6ff");
    px(13, 9 + dy, "#d8f6ff"); px(12, 10 + dy, "#d8f6ff");
    art(10, 13 + dy, ["yyy", ".Y."], { y: "#ffd838", Y: "#e8a010" });
    wheel(6, 17, f, "#d8d4ec");
    wheel(16, 17, f, "#d8d4ec");
    // 走行の風
    const s = f % 8;
    if (s < 5) dot(2, 7 + dy + (s % 2), "#6c98e0");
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
return veh_police_car_mini_8bit;
},
function(){
const veh_yellow_school_bus_8bit = (() => {
  // 黄色いスクールバス　12fps・24コマ
  const S = 24, N = 24;
  const K = "#2a1820";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function wheel(cx, cy, f, rim) {
    stamp(cx - 2, cy - 2, [".TTT.", "TsssT", "TsHsT", "TsssT", ".TTT."], { T: "#2c2640", s: "#a7abc8", H: "#4c4768" }, rim);
    const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const a = ring[f % 8], b = ring[(f + 4) % 8];
    px(cx + a[0], cy + a[1], "#ffffff");
    px(cx + b[0], cy + b[1], "#5e597c");
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const dy = f % 8 < 4 ? 0 : 1;
    const blink = Math.floor(f / 6) % 2;
    px(4, 5 + dy, blink ? "#ff3440" : "#ffa420");
    px(5, 5 + dy, blink ? "#ff3440" : "#ffa420");
    px(14, 5 + dy, blink ? "#ffa420" : "#ff3440");
    px(15, 5 + dy, blink ? "#ffa420" : "#ff3440");
    art(2, 6 + dy, [
      ".hhhhhhhhhhhhhhh...",
      "hYYYYYYYYYYYYYYYY..",
      "YccYccYccYccYcYcY..",
      "YccYccYccYccYcYcY..",
      "YccYccYccYccYcYcYY.",
      "YYYYYYYYYYYYYcYcYYY",
      "kkkkkkkkkkkkkcYckkk",
      "YYYYYYYYYYYYYcYcYYY",
      "kkkkkkkkkkkkkYYYkHH",
      "RYYYYYYYYYYYYYYYYHH",
      "ooooooooooooooooooo"
    ], { h: "#fff080", Y: "#ffc414", o: "#e08808", c: "#8cdcff", k: "#342838", H: "#fff6c0", R: "#ff3c44" });
    // 窓の子どもたちと流れる光
    for (const x of [6, 14]) {
      art(x, 9 + dy, ["nn", "ss"], { n: x === 6 ? "#7c3c1c" : "#3c2440", s: "#ffc8a0" });
    }
    const s = f % 24;
    for (let y = 8; y <= 12; y++) {
      for (let x = 3; x <= 18; x++) {
        if (g[(y + dy) * 24 + x] === "#8cdcff" && (x + y + 48 - s) % 24 < 2) px(x, y + dy, "#ffffff");
      }
    }
    wheel(6, 18, f);
    wheel(16, 18, f);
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
return veh_yellow_school_bus_8bit;
}
]);
