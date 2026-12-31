window.pixelBatch("8031-8bit",[
function(){
const food_korokke_cabbage_8bit = (() => {
  // 揚げたて俵型コロッケと千切りキャベツ　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const PAL = { W: "#ffffff", w: "#c4cce8", b: "#8894c0", G: "#a8e050", g: "#58a830", l: "#e4ffb0", Y: "#ffc850", O: "#e8902c", o: "#b05818", R: "#d82c30", K: K };
  const KOROKKE = [
    "..KKKKK..",
    ".KYYYYYK.",
    "KYYOYOOOK",
    "KYOOOOYoK",
    "KOOOOOooK",
    ".KoooooK.",
    "..KKKKK.."
  ];

  function scene(f) {
    // 白い楕円皿
    art(2, 15, [
      "..WWWWWWWWWWWWWWW",
      ".WWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWW",
      "wwWWWWWWWWWWWWWWWww",
      ".bbwwwwwwwwwwwwwbb",
      "....bbbbbbbbbbb"
    ], PAL);
    // 千切りキャベツ
    art(6, 8, [
      "....G.lG.G",
      "..lGlgGlGlG",
      ".GglGlgGlgGl",
      "lGlgGGlGgGlGg",
      "GgGlgGgGlgGgG",
      "gGgGgGgGgGgGg",
      "gggggggggggg"
    ], PAL);
    // 俵型コロッケ二個とソース
    art(11, 10, KOROKKE, PAL);
    art(3, 12, KOROKKE, PAL);
    art(5, 14, ["R...R", ".R.R.R", "..R..."], PAL);
    art(13, 12, ["R...R", ".R.R.R", "..R..."], PAL);
    // 衣のサクッとした光
    const k = Math.floor(f / 6) % 6;
    px([5, 7, 13, 15, 9, 17][k], [13, 17, 12, 16, 15, 14][k], "#fff4b0");
    // 立ちのぼる湯気
    [[5, 0], [10, 12], [15, 24]].forEach(([x, ph]) => {
      const t = (f + ph) % N;
      const top = 11 - Math.floor(t / 4);
      for (let j = 0; j < 4; j++) {
        const y = top + j;
        if (y < 2 || y > 7) continue;
        post.push([x + Math.round(Math.sin((y + t / 3) * 1.4) * 0.8), y, "#968db3"]);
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
return food_korokke_cabbage_8bit;
},
function(){
const olfactory_bulb_scent_8bit = (() => {
  // 香りを捉える黄金の嗅球　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const OFF = { H: "#ffe878", Y: "#f0b020", o: "#b06c10" };
  const ON = { H: "#ffffff", Y: "#ffee60", o: "#f0a820" };

  function scene(f) {
    // 嗅索と神経球
    art(5, 3, ["..YYYYYYYYY", "YYHHYYYYYYYYYYo"], OFF);
    px(20, 3, OFF.Y); px(20, 4, OFF.o);
    const lit = Math.floor(f / 8) % 6;
    [3, 9, 15].forEach((x, i) => {
      art(x, 5, [".HYY.", "HHHYo", "HHYYo", "YYYoo", ".ooo."], lit === i ? ON : OFF);
      if (lit === i) px(x + 1, 6, "#ffffff");
    });
    px(2, 7, OFF.o); px(2, 8, OFF.o); px(8, 9, OFF.o); px(14, 9, OFF.o); px(20, 7, OFF.o);
    // 篩骨の板
    art(2, 10, [
      "WWWWWWWWWWWWWWWWWWW",
      "cKccKccKccKccKccKcc"
    ], { W: "#fff4d8", c: "#d8c098", K: "#6a4030" });
    // 鼻腔粘膜
    art(2, 12, [
      "LLLLLLLLLLLLLLLLLLL",
      "PPdPPPPdPPPPPdPPPPP",
      "PPPPPdPPPPdPPPPPdPP",
      "ddddddddddddddddddd"
    ], { L: "#ffc4cc", P: "#f0809c", d: "#b84870" });
    // 揺れる繊毛
    for (let i = 0; i < 6; i++) {
      const x = 3 + i * 3 + (i > 2 ? 1 : 0);
      const sway = Math.round(Math.sin(f / 12 * Math.PI + i * 1.1));
      px(x, 16, "#f0809c");
      px(x + sway, 17, "#ffb0c0");
    }
    // 下から昇る香り粒子
    [[4, 0], [8, 9], [12, 21], [16, 33], [19, 42]].forEach(([x, ph]) => {
      const t = (f + ph) % 16;
      const y = 21 - Math.floor(t / 4);
      const xx = x + Math.round(Math.sin(t / 16 * Math.PI * 2));
      post.push([xx, y, "#10b8b0"]);
      if (y < 21) post.push([xx, y + 1, "#80ece0"]);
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
return olfactory_bulb_scent_8bit;
},
function(){
const orthodontic_palatal_expander_8bit = (() => {
  // 歯列を広げる金属の歯列拡大器　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { W: "#ffffff", S: "#b8c8e4", s: "#7080a8", Y: "#ffd850", y: "#b87c18", K: K };
  const RING = [
    ".WWS.",
    "WWSSS",
    "WS.Ss",
    "SS.ss",
    ".Sss."
  ];

  function scene(f) {
    const e = f >= 10 && f < 26 ? 1 : 0;
    // 四本の脚（左右対称）
    const leg = [[0, 0], [1, 1], [2, 2], [3, 3]];
    for (const [dx, dy] of leg) {
      for (const [x, y] of [[6 - e + dx, 6 + dy], [6 - e + dx, 16 - dy]]) {
        px(x, y, PAL.W); px(x, y + 1, PAL.s);
      }
      for (const [x, y] of [[16 + e - dx, 6 + dy], [16 + e - dx, 16 - dy]]) {
        px(x, y, PAL.S); px(x, y + 1, PAL.s);
      }
    }
    art(3 - e, 3, RING, PAL);
    art(15 + e, 3, RING, PAL);
    art(3 - e, 15, RING, PAL);
    art(15 + e, 15, RING, PAL);
    // 左右の本体と中央ネジ
    art(8 - e, 8, ["WWW", "WSS", "WSS", "WSS", "WSS", "SSS", "sss"], PAL);
    art(12 + e, 8, ["WSS", "SSs", "SSs", "SSs", "SSs", "Sss", "sss"], PAL);
    px(9 - e, 9, PAL.s); px(9 - e, 13, PAL.s); px(13 + e, 9, PAL.s); px(13 + e, 13, PAL.s);
    art(10, 9, ["YYY", "YYy", "YYy", "YYy", "yyy"], PAL);
    if (e) { px(9, 11, PAL.S); px(13, 11, PAL.S); }
    // 回る歯車の刻み
    const r = e || (f >= 6 && f < 30) ? Math.floor(f / 2) % 3 : 0;
    for (let j = 0; j < 5; j++) if ((j + r) % 3 === 0) { px(10, 9 + j, PAL.y); px(11, 9 + j, PAL.K); }
    // カチリの光
    if (f === 10 || f === 11 || f === 26 || f === 27) { px(11, 6, PAL.Y); px(11, 17, PAL.Y); }
    const k = f % 16;
    if (k < 4) px(4 - e + (k > 1 ? 1 : 0), 4, "#60d8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return orthodontic_palatal_expander_8bit;
},
function(){
const horseshoe_pit_stake_8bit = (() => {
  // 鉄杭へ弧を描く蹄鉄投げ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const PAL = { W: "#ffffff", S: "#b0c0e0", s: "#687898", R: "#e83440", r: "#981428", p: "#ff8880", A: "#f4d488", a: "#c89850", T: "#a86830", t: "#6c3c1c", K: K };
  // 蹄鉄の回転四姿勢（下開き・左開き・上開き・右開き）
  const SHOE = [
    [".WWSS.", "WSSSSs", "WS..Ss", "SS..ss", "ss..ss"],
    ["sSSW.", "sSSSW", "...SS", "...SS", "sSSSS", "sssS."],
    ["SS..Ss", "SS..Ss", "WS..Ss", "WSSSSs", ".sssS."],
    [".WSSs", "WSSSs", "SS...", "SS...", "SSSSs", ".sssS."]
  ];

  function scene(f) {
    // 砂箱
    art(2, 17, [
      "AAAAaAAAAAAaAAAAAAA",
      "aAAAAAAaAAAAAAAaAAA",
      "TTTTTTTTTTTTTTTTTTT",
      "ttttttttttttttttttt"
    ], PAL);
    // 赤い鉄杭
    art(13, 4, ["pp", "rr", "pR", "pR", "pR", "pR", "pR", "pR", "pR", "pR", "pR", "pR", "Rr", "rr"], PAL);
    let x, y, rot = 0;
    if (f < 22) {
      const t = f / 22;
      x = 2 + 9 * t; y = 8 + 6 * t * t - Math.sin(t * Math.PI) * 6;
      rot = Math.floor(f / 3) % 4;
    } else if (f < 38) {
      x = 11; y = 14 - (f === 24 || f === 25 ? 1 : 0);
    } else {
      const t = (f - 38) / 10;
      x = 11 - 9 * t; y = 14 - 6 * t - Math.sin(t * Math.PI) * 6;
      rot = (3 - Math.floor((f - 38) / 3) % 4) % 4;
    }
    x = Math.round(x); y = Math.round(y);
    art(x, y, SHOE[rot], PAL);
    if (f >= 22 && f < 38) { px(13, y + 2, PAL.p); px(14, y + 2, PAL.R); px(13, y + 3, PAL.p); px(14, y + 3, PAL.R); px(13, y + 4, PAL.p); px(14, y + 4, PAL.R); }
    // 着地の火花と砂煙
    if (f >= 22 && f < 30) {
      const k = f - 22, d = Math.min(2, Math.floor(k / 2));
      post.push([11 - d, 12 - d, "#ffc020"], [17 + d, 12 - d, "#ffc020"], [10 - d, 14, "#ff7818"], [18 + d, 14, "#ff7818"]);
      post.push([9 - d, 16, "#c89850"], [19 + d, 16, "#c89850"]);
    }
    // 杭先の照り
    if (f % 24 < 3) post.push([13, 4, "#ffffff"]);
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
return horseshoe_pit_stake_8bit;
},
function(){
const electric_rice_cake_grill_8bit = (() => {
  // 網の上で切り餅が膨らむ電気餅焼き　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const PAL = { W: "#ffffff", w: "#d8d4e8", B: "#e89830", b: "#a85818", R: "#e8343c", r: "#a01828", p: "#ff8c84", M: "#98a4c0", m: "#586080", Y: "#ffe040", o: "#ff7818", K: K };
  const PUFF = [
    [],
    [".WW."],
    [".WW.", "WWWw"],
    [".WW.", "WWWw", "BWWb"],
    [".BB.", "BWWb", "WWWw", "WWWw"]
  ];

  function scene(f) {
    // 本体
    art(2, 15, [
      "pppppppppppppppppRR",
      "RRRRRRRRRRRRRRRRRRr",
      "RRRRRRRRRRRRRRRRRRr",
      "rrrrrrrrrrrrrrrrrrr",
      ".mm.............mm."
    ], PAL);
    art(4, 16, ["MM", "Mm"], PAL);
    art(9, 17, ["KKKKK"], PAL);
    px(17, 17, f % 16 < 10 ? PAL.Y : PAL.o);
    // 熱線と網
    for (let x = 3; x <= 19; x++) {
      px(x, 14, (x + Math.floor(f / 3)) % 4 < 2 ? PAL.o : PAL.r);
      px(x, 13, x % 3 === 0 ? PAL.m : PAL.M);
    }
    // 切り餅二個と膨らみ
    [[4, 0], [12, 24]].forEach(([x, ph]) => {
      art(x, 10, ["WWWWWWw", "WWBBWWw", "wwwwwww"], PAL);
      const t = (f + ph) % N;
      const lv = t < 8 ? 0 : t < 14 ? 1 : t < 20 ? 2 : t < 26 ? 3 : t < 38 ? 4 : t < 42 ? 2 : 1;
      const rows = PUFF[lv];
      art(x + 1, 11 - rows.length, rows, PAL);
    });
    // 香ばしい湯気
    [[6, 0], [11, 16], [17, 32]].forEach(([x, ph]) => {
      const t = (f + ph) % 24;
      const top = 7 - Math.floor(t / 4);
      for (let j = 0; j < 3; j++) {
        const y = top + j, xx = x + Math.round(Math.sin((y * 1.5 + t / 3)) * 0.8);
        if (y >= 2 && y <= 6 && !g[y * S + xx]) post.push([xx, y, "#968db3"]);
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
return electric_rice_cake_grill_8bit;
},
function(){
const japanese_mizuhiki_bundle_8bit = (() => {
  // 紅白金銀が揃う祝儀の水引紐束　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { R: "#e82838", r: "#a00c2c", W: "#ffffff", w: "#c8c8dc", G: "#ffc830", g: "#b87810", S: "#b8cce8", s: "#7488b0", K: K };

  function scene(f) {
    // 左は紅、右は金銀の平行な紐
    art(2, 8, [
      "RRRRRRRR",
      "KKKKKKKK",
      "WWWWWWWW",
      "KKKKKKKK",
      "RRRRRRRR",
      "KKKKKKKK",
      "rrrrrrrr"
    ], PAL);
    art(13, 8, [
      "GGGGGGGG",
      "KKKKKKKK",
      "SSSSSSSS",
      "KKKKKKKK",
      "GGGGGGGG",
      "KKKKKKKK",
      "ssssssss"
    ], PAL);
    // 上の結び輪
    art(5, 2, [
      ".RRR.....GGG.",
      "R...R...G...G",
      "R....R.G....G",
      "R.....G.....G",
      ".R...G.R...G.",
      "..RRG...RGG.."
    ], PAL);
    // 下へ垂れる紐端
    art(5, 15, [
      "...RW.SG...",
      "..RW...SG..",
      ".RW.....SG.",
      ".RW.....SG.",
      "RW.......SG",
      "rw.......sg"
    ], PAL);
    // 中央の結び目
    art(9, 8, [
      ".RWG.",
      "RRWGG",
      "RWWWG",
      "rWRWg",
      "RWWWG",
      "rrwgg",
      ".rwg."
    ], PAL);
    // 紐表面を走る光
    const gx = 2 + Math.floor(f * 1);
    for (let y = 2; y <= 20; y++) {
      const x = gx - Math.floor((y - 2) / 3);
      for (let k = 0; k < 2; k++) {
        const xx = x + k;
        if (xx < 0 || xx >= S) continue;
        const c = g[y * S + xx];
        if (c === PAL.G || c === PAL.g) px(xx, y, "#fff8c0");
        else if (c === PAL.S || c === PAL.s) px(xx, y, "#ffffff");
        else if (c === PAL.R) px(xx, y, "#ff7880");
      }
    }
    if (f % 18 < 6) { px(17, 3, "#fff8c0"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return japanese_mizuhiki_bundle_8bit;
},
function(){
const stained_glass_room_divider_8bit = (() => {
  // 色ガラスが嵌まる三連の装飾衝立　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { L: "#c87838", M: "#964c24", D: "#5c2814", R: "#f03848", B: "#2878e8", Y: "#ffd030", G: "#20b878", K: K };
  const LIGHT = { "#f03848": "#ffb0b0", "#2878e8": "#a8d8ff", "#ffd030": "#fffcc0", "#20b878": "#b0ffd8" };
  const PANEL = [
    "LLLLLL",
    "LKKKKM",
    "LBKRBM",
    "LKRRKM",
    "LRKKRM",
    "LRYYRM",
    "LRKKRM",
    "LKRRKM",
    "LBKRBM",
    "LKKKKM",
    "LMMMMM",
    "LMDDDM",
    "LDMMLM",
    "LDMMLM",
    "LMLLLM",
    "MMMMMD"
  ];

  function scene(f) {
    art(2, 4, PANEL, PAL);
    art(9, 2, PANEL, Object.assign({}, PAL, { R: PAL.Y, Y: PAL.R, B: PAL.G }));
    art(15, 4, PANEL, Object.assign({}, PAL, { R: PAL.B, B: PAL.R }));
    // 脚
    for (const x of [2, 7]) px(x, 20, PAL.D);
    for (const x of [9, 14]) { px(x, 18, PAL.M); px(x, 19, PAL.D); }
    for (const x of [15, 20]) px(x, 20, PAL.D);
    // 蝶番
    px(8, 7, PAL.Y); px(8, 15, PAL.Y); px(15, 8, PAL.Y); px(15, 16, PAL.Y);
    // ガラスを斜めに横切る光筋
    const p = f * 1.25;
    for (let y = 3; y <= 13; y++) for (let x = 2; x <= 20; x++) {
      const d = x + y - 4 - Math.floor(p);
      const c = g[y * S + x];
      if ((d === 0 || d === 1) && LIGHT[c]) px(x, y, LIGHT[c]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return stained_glass_room_divider_8bit;
},
function(){
const timecode_smart_slate_8bit = (() => {
  // 赤い電子光が走る電子カチンコ　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const stripe = k => (((k % 6) + 6) % 6 < 3 ? "#ffffff" : "#3c3454");

  function scene(f) {
    // 拍子木の開き具合（5＝全開、0＝閉）
    const open = f < 14 ? 5 : f < 16 ? 3 : f === 16 ? 1 : f < 27 ? 0 : Math.min(5, Math.floor((f - 25) / 2));
    // 固定側の縞
    for (let x = 2; x <= 20; x++) {
      px(x, 10, stripe(x - 1)); px(x, 11, stripe(x));
    }
    // 開閉する上の拍子木
    for (let x = 2; x <= 20; x++) {
      const off = Math.round(open * (x - 2) / 18);
      px(x, 7 - off, stripe(x + 2)); px(x, 8 - off, stripe(x + 1)); px(x, 9 - off, K);
    }
    px(2, 9, "#b8c8e4"); px(3, 9, "#7080a8");
    // 本体パネル
    rect(2, 12, 19, 8, "#4c4468");
    rect(3, 13, 17, 6, "#1c1428");
    const flash = f >= 17 && f < 27 && (f - 17) % 4 < 2;
    for (let i = 0; i < 8; i++) {
      const x = 4 + i * 2;
      const run = Math.floor(f / 2) % 8 === i;
      const c = flash ? "#ff5050" : run ? "#ff3040" : "#7c1830";
      px(x, 14, c); px(x, 15, c);
      px(x, 17, flash || (i + Math.floor(f / 3)) % 3 === 0 ? "#ff3040" : "#581028");
    }
    if (flash) for (let x = 4; x <= 18; x += 2) px(x, 14, "#ffc8b0");
    px(19, 19, f % 12 < 6 ? "#48f080" : "#20884c");
    // 閉じた瞬間の火花
    if (f === 17 || f === 18) { px(19, 3, "#ffd030"); px(16, 4, "#ffd030"); px(20, 5, "#ffd030"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return timecode_smart_slate_8bit;
},
function(){
const trailhead_boot_brush_post_8bit = (() => {
  // 登山口の靴泥を落とす木柱ブラシ台　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const PAL = { L: "#e8a858", M: "#b47030", D: "#744018", E: "#ffd898", e: "#c08848", Y: "#ffd030", B: "#4c4660", b: "#8a84a8", n: "#2c2438", K: K };

  function scene(f) {
    // 丸太支柱
    art(8, 2, [
      ".EEEEE.",
      "EEeeeEE",
      "LEEEEEM",
      "LLLMMMD",
      "LLMLMMD",
      "YYYYYYY",
      "YYKKKYY",
      "LKYYYKD",
      "LLMLMMD",
      "LMMLMMD",
      "LLMMMDD",
      "LLMLMMD",
      "LMMLMMD",
      "LLMMMDD"
    ], PAL);
    // 左右のブラシ
    const rub = Math.floor(f / 4) % 2;
    art(2, 11, ["LL", "MDbBn", "MDBB", "MDbBn", "MDBB", "MDbBn", "MDBB", "MD"], PAL);
    art(16, 11, ["...LL", "nBbMD", ".BBMD", "nBbMD", ".BBMD", "nBbMD", ".BBMD", "...MD"], PAL);
    // 手前の上向き黒毛
    for (let x = 7; x <= 15; x++) {
      const tall = (x + rub) % 2;
      for (let y = 15 + tall; y <= 17; y++) px(x, y, y === 15 + tall ? PAL.b : (x % 2 ? PAL.B : PAL.n));
    }
    art(6, 18, ["LLLLLLLLLLL"], PAL);
    // 台座
    art(2, 19, ["EEEEEEEEEEEEEEEEEEE", "MMMMDMMMMMDMMMMDMMM"], PAL);
    // ぽんと跳ねる土埃
    const t = f % 16, side = f < 16 ? -1 : 1;
    if (t < 10) {
      const x = side < 0 ? 6 : 16, h = [0, 2, 3, 4, 5, 5, 4, 3, 2, 1][t];
      post.push([x + side * Math.floor(t / 2), 13 - h, "#a86830"]);
      post.push([x + side * Math.floor(t / 3) + side * 2, 15 - Math.floor(h / 2), "#c89850"]);
      if (t < 6) post.push([x - side + side * Math.floor(t / 3), 12 - h, "#d8b070"]);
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
return trailhead_boot_brush_post_8bit;
},
function(){
const helmholtz_resonator_brass_8bit = (() => {
  // 特定の音に共鳴する真鍮の共鳴球　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  const PAL = { W: "#ffffe0", H: "#ffe468", Y: "#f0b424", o: "#b87410", d: "#7c4408", T: "#b06c38", t: "#6c3818", K: K };

  function scene(f) {
    // 木の台
    art(8, 16, [
      "..TTTTT..",
      "...TTt...",
      "...TTt...",
      ".TTTTTTt.",
      "TTTTTTTtt"
    ], PAL);
    // 共鳴球
    art(6, 4, [
      "....HHHHH....",
      "..HHHHHHYYY..",
      ".HHWWHHYYYYo.",
      ".HWWHHYYYYYo.",
      "HHWHHYYYYYYoo",
      "HHHHYYYYYYYoo",
      "HHYYYYYYYYooo",
      "YYYYYYYYYYooo",
      "YYYYYYYYYoood",
      ".YYYYYYYoood.",
      ".oYYYYooooodd",
      "..ooooooodd..",
      "....ooddd...."
    ], PAL);
    // 広い口と細い口
    art(4, 7, ["HY", "HK", "YK", "YK", "YK", "oK", "od"], PAL);
    art(18, 9, [".H", "HY", "YK", "od", ".o"], PAL);
    // 共鳴で走る帯の光
    const k = f % 16;
    if (k < 9) { px(9 + k, 14 - Math.floor(k / 2), PAL.W); px(9 + k, 13 - Math.floor(k / 2), PAL.H); }
    // 吸い込まれる淡い波
    const inX = [2, 2, 2, 3][Math.floor(f / 2) % 4];
    const phase = Math.floor(f / 4) % 2;
    for (let j = -3; j <= 3; j++) {
      const bend = Math.abs(j) > 1 ? 1 : 0;
      if (phase === 0 || Math.abs(j) < 3) post.push([inX - (inX > 2 ? bend : 0), 10 + j + (j < 0 ? -phase : phase), "#28a8e8"]);
    }
    // 細口から脈打つ共鳴波
    const t = f % 16;
    const reach = t < 5 ? 1 : t < 11 ? 2 : 3;
    for (let j = -reach; j <= reach; j++) {
      post.push([21 - (Math.abs(j) === reach ? 1 : 0), 11 + j * (reach === 3 ? 2 : 1), t < 11 ? "#9048e0" : "#c090f8"]);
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
return helmholtz_resonator_brass_8bit;
}
]);
