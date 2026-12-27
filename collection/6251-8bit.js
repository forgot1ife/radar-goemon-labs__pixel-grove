window.pixelBatch("6251-8bit",[
function(){
const towel_sterilizer_8bit = (() => {
  // 温めタオル蒸し器　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }

  const P = { g: "#8893b6", w: "#fffefd", d: "#6a4a55", t: "#c4cce0", r: "#f43c49", k: "#453049", b: "#9fd4ff", a: "#a9b4d4" };
  const BODY = [".ggggggggggggg.", "gwwwwwwwwwwwwwg", "gwdddddddddwwwg", "gwdwwdwwdwwwrwg", "gwdwtdwtdwtwwwg",
    "gwtttttttttwwwg", "gwdddddddddwwwg", "gwdwwdwwdwwwkwg", "gwdwtdwtdwtwwwg", "gwtttttttttwwwg", "gwwwwwwwwwwwwwg", ".ggggggggggggg.", "..k.......k..."];
  function paint(t) {
    map(BODY, 5, 7);
    const q = t < 24 || t >= 44 ? 2 : t < 30 || t >= 40 ? 1 : 0;
    if (q === 2) map(["..g", "gbg", "gwg", "gbg", "gbk", "gbk", "gbg", "gbg", "gbg", "..g"], 2, 8);
    else if (q === 1) map(["gg", "gw", "gb", "gb", "kk", "kk", "gb", "gb", "gg"], 5, 9);
    else map(["ggggggggggg", "g.......w.g", "g......w..g", "g.....w...k", "g.........k", "g...w.....g", "g..w......g", "g.........g", "ggggggggggg"], 6, 8);
    for (let k = 0; k < 3; k++) {
      const p = (t / 24 + k / 3) % 1;
      const x = 8 + k * 4 + (Math.floor(p * 4) % 2), y = 5 - Math.floor(p * 4);
      dot(x, y, "a"); if (p < .6) { dot(x + 1, y, "a"); dot(x + 1, y - 1, "a"); }
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return towel_sterilizer_8bit;
},
function(){
const cup_stacking_8bit = (() => {
  // 早積みカップの塔　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }

  const P = { l: "#4dcfff", m: "#148cef", d: "#1552af", e: "#ffee8a", f: "#ffbf2f", g: "#d98212", w: "#fffefd" };
  const BLUE = [".lmd.", ".wmd.", "lwmmd", "lmmmd", "mmmmm"];
  const GOLD = [".efg.", ".wfg.", "ewffg", "efffg", "fffff"];
  const PYR = [[2, 14], [8, 14], [14, 14], [5, 9], [11, 9], [8, 4]];
  function paint(t) {
    PYR.forEach(([a, b], i) => {
      let q = 1;
      if (t >= 18 && t < 32) q = 1 - Math.min(1, Math.max(0, (t - 18) / 7));
      else if (t >= 32) q = Math.min(1, Math.max(0, (t - 32 - i * 2) / 4));
      const x = Math.round(8 + (a - 8) * q), y = Math.round(14 - i * 2 + (b - 14 + i * 2) * q);
      map(i % 2 ? GOLD : BLUE, x, y);
    });
    if (t >= 4 && t < 16 && (t >> 1) % 2 === 0) {
      for (const [x, y] of [[4, 5], [17, 7], [3, 11]]) map([".e.", "ewe", ".e."], x - 1, y - 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return cup_stacking_8bit;
},
function(){
const stencil_plate_8bit = (() => {
  // 図形ステンシル板　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }

  const P = { g: "#35b56a", d: "#1c6b45", l: "#74e097", y: "#ffc629", e: "#fff6a8", b: "#148cef", n: "#1552af", k: "#453049" };
  const PLATE = ["llllllllllllllllll", "gdgdgdgdgdgdgdgdgg", "ggg..ggggggggggggg", "ggg..gggg..ggg.ggg", "g......g....g..ggg",
    "gg....gg....g....g", "gg....gg....gg..gg", "gg.gg.ggg..gggg.gg", "dddddddddddddddddd"];
  const TRACE = [[5, 13], [6, 14], [8, 15], [7, 16], [7, 17], [7, 18], [5, 17], [4, 17], [3, 18], [3, 16], [2, 15], [4, 14]];
  function paint(t) {
    const u = (t + 36) % 48;
    map(PLATE, 2, 11);
    const n = u < 32 ? Math.floor(u / 32 * 12) + 1 : u < 42 ? 12 : 0;
    for (let i = 0; i < n; i++) dot(TRACE[i][0], TRACE[i][1], "y");
    if (u >= 32) {
      const y = u < 36 ? 6 - (u - 32) : 2;
      map(["..y..", "..y..", "yyeyy", ".yey.", ".y.y."], 3, Math.max(2, y));
    }
    const [x, y] = u < 32 ? TRACE[Math.floor(u / 32 * 12)] : [5, 12];
    map([".......nb", "......nbb", ".....nbb.", "....nbb..", "...kbb...", "..kkn....", ".kk......", "k........"], x, y - 7);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return stencil_plate_8bit;
},
function(){
const hall_tree_stand_8bit = (() => {
  // 鏡付き玄関コート掛け　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  const P = { w: "#b3774c", d: "#8d4f37", k: "#5a2f2a", h: "#e5ac77", m: "#7cbfe4", n: "#bfe8fa", f: "#fffefd", b: "#2f6fd0", c: "#1a3c8a", s: "#3fb0e8", y: "#ffcf6a" };
  function paint(t) {
    rect(8, 2, 6, 1, "w"); rect(6, 3, 10, 1, "w"); dot(10, 3, "y"); dot(11, 3, "y");
    rect(6, 4, 2, 12, "w"); rect(14, 4, 2, 12, "w");
    rect(8, 4, 6, 10, "d");
    rect(9, 5, 4, 8, "m"); dot(9, 5, "d"); dot(12, 5, "d");
    const g = Math.floor(t / 3) % 8;
    for (let j = 0; j < 8; j++) {
      const i = g + 3 - j;
      if (i >= 0 && i < 4 && j > 0) { dot(9 + i, 5 + j, "f"); if (i) dot(8 + i, 5 + j, "n"); }
    }
    rect(4, 14, 14, 1, "h"); rect(4, 15, 14, 1, "w");
    rect(5, 16, 2, 4, "d"); rect(15, 16, 2, 4, "d");
    rect(7, 18, 8, 1, "k");
    const s = Math.sin(t / 24 * Math.PI * 2);
    const hx = s > .4 ? 1 : 0, sx = s > .4 ? 1 : s < -.4 ? -1 : 0;
    map(["..bbb.", ".bsbbb", ".bbbbb", "ccccccc"], 2 + hx, 5);
    dot(15, 6, "y");
    map(["bbb", "bss", ".bb"], 16, 7);
    map(["sfs", "sss", "sss", "fff", "sss", "c.c"], 16 + sx, 10);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return hall_tree_stand_8bit;
},
function(){
const osmosis_egg_8bit = (() => {
  // 殻なし卵の浸透実験　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  const P = { g: "#5f8fbc", a: "#a8dcf8", A: "#6fb8ea", w: "#fffefd", e: "#fff0cc", d: "#e5ac77", y: "#ffbf2f", o: "#f48a25" };
  const EGGS = [
    [".eeee.", "eweeee", "eyyyee", "eyyoee", "edyydd", ".dddd."],
    ["..eeee..", ".ewweee.", "eweyyeee", "eeyyyyee", "eeyyyoed", "edeyyedd", "..dddd.."],
    ["...eeee...", ".eewweeee.", "eewweeeeee", "eeeyyyyeee", "eeyyyyyoed", "deeyyyoedd", ".ddeeeedd.", "...dddd..."]
  ];
  function paint(t) {
    rect(5, 8, 12, 11, "a");
    for (let x = 5; x < 17; x++) dot(x, 8 + ((x + (t >> 2)) % 4 < 2 ? 0 : 1), "A");
    rect(4, 4, 1, 15, "g"); rect(17, 4, 1, 15, "g"); rect(5, 19, 12, 1, "g");
    dot(3, 3, "g"); dot(4, 3, "g"); dot(18, 3, "g"); dot(17, 3, "g");
    for (const y of [10, 13, 16]) rect(15, y, 2, 1, "A");
    rect(5, 5, 1, 3, "w");
    const lv = t < 10 ? 0 : t < 18 ? 1 : t < 38 ? 2 : t < 44 ? 1 : 0;
    const egg = EGGS[lv], w = egg[0].length, wob = lv === 2 && t % 8 < 4 ? 1 : 0;
    map(egg, 11 - (w >> 1), 19 - egg.length - wob);
    for (let k = 0; k < 2; k++) {
      const p = (t / 24 + k / 2) % 1;
      dot(k ? 15 : 6, 17 - Math.floor(p * 8), "w");
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return osmosis_egg_8bit;
},
function(){
const portable_projector_8bit = (() => {
  // 手のひら投影プロジェクター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }

  const P = { s: "#b8c2dc", l: "#e8eefc", m: "#7d88ac", k: "#2e2a40", b: "#2a8fe0", c: "#8fd4ff", w: "#fffefd", y: "#ffc629", e: "#fff6a8" };
  function paint(t) {
    const sh = t >> 2;
    for (let y = 4; y <= 13; y++) {
      const q = (13 - y) / 9;
      const x0 = Math.round(10 + q * 1), x1 = Math.round(11 + q * 8);
      for (let x = x0; x <= x1; x++) if ((x + y + sh) % 2 === 0) dot(x, y, "c");
    }
    const tw = t % 16 < 8;
    map(tw ? ["...y...", "...y...", "yyyeyyy", ".yeeey.", "..yey..", ".yy.yy.", ".y...y."]
      : ["...y...", "..yyy..", ".yyeyy.", "yyeeeyy", "..yey..", "..y.y..", ".y...y."], 12, 2);
    map([".llllllll.", "llllllkkkk", "sssssskccbk".slice(0, 11), "sssssskcwbk", "sssssskbbbk", "mmmmmmskkks", "mkmkmmmmmm.", ".k.....k.."], 2, 11);
    dot(4, 14, tw ? "b" : "c");
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return portable_projector_8bit;
},
function(){
const harbor_bollard_lamp_8bit = (() => {
  // 港の照明付き係留柱　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  const P = { r: "#d93a2e", h: "#ff6a4a", q: "#92202a", t: "#f7d595", u: "#c49570", v: "#8d5a3a", k: "#453049", y: "#ffee8a", o: "#ffbf2f", p: "#f07a18", w: "#fffefd", f: "#b8c8e4" };
  function paint(t) {
    const v = Math.sin(t / 16 * Math.PI * 2);
    const c = v > .4 ? "y" : v > -.4 ? "o" : "p";
    rect(10, 2, 2, 1, "k"); rect(8, 3, 6, 1, "k");
    map([".CCCC.", "CwCCCC", "CCCCCC", ".CCCC."].map(r => r.replace(/C/g, c)), 8, 4);
    if (v > .4) for (const [x, y] of [[6, 3], [15, 3], [6, 8], [15, 8], [5, 5], [16, 5]]) dot(x, y, "o");
    rect(9, 8, 4, 1, "k");
    map([".hhhrrrrrrq.", "hhhrrrrrrrqq"], 5, 9);
    rect(7, 11, 8, 7, "r"); rect(7, 11, 2, 7, "h"); rect(13, 11, 2, 7, "q");
    map(["tuvtuvtuvt", "uvtuvtuvtu", "..........", "tuvtuvtuvt", "vtuvtuvtuv"], 6, 12);
    map(["u", "u", "t", "u"], 16, 16);
    map([".hhrrrrrrqq.", "hhrrrrrrrrqq"], 5, 18);
    const d = v > 0 ? 1 : 0;
    rect(3 + d, 16, 3, 1, "f"); rect(15 - d, 7, 4, 1, "f"); rect(13 + d, 20, 5, 1, "f");
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return harbor_bollard_lamp_8bit;
},
function(){
const desert_oasis_moon_8bit = (() => {
  // 三日月の砂漠オアシス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, w, h);
  }

  const P = { n: "#1c2458", m: "#2b3b80", l: "#4560ac", y: "#ffe27a", w: "#fffefd", s: "#e0ac68", d: "#b8804a", p: "#3f8ad8", c: "#d6ecff", g: "#3fae6a", G: "#1f6e54", t: "#8d4f37" };
  const SCENE = [
    "...nnnnnnnnnnnn...", ".nnnnnnnnnnnnnnnn.", ".nnnnnnnnnnnyynnn.", "nnnnnnnnnnnnnyynnn", "nnnnnnnnnnnnnyynnn", "mmmmmmmmmmmmyymmmm",
    "mmmmmmmmmmmyymmmmm", "mmmmmmmmmmmmmmmmmm", "llllllllllllllllll", "lllllllllddlllllll", "dddlllllddddlllldd", "dddddlldddddddddds",
    "ssddddddddddddssss", "ssssssppppppppssss", "sssspppppppppppsss", "ssssppppppppppssss", ".sssssppppppsssss.", "...ssssssssssss..."];
  function paint(t) {
    map(SCENE, 2, 2);
    [[5, 5], [10, 4], [13, 8], [7, 8]].forEach(([x, y], k) => { if ((t + k * 12) % 24 > 5) dot(x, y, "w"); });
    const s = Math.sin(t / 48 * Math.PI * 2) > 0 ? 1 : 0;
    map(["t", "t", "t", "t", ".t", ".t", ".t"], 6, 10);
    map([".gg.gg.", "gGggGGg", "g.gg..g"], 3 + s, 8);
    map(["t", "t", "t"], 17, 13);
    map([".gGg.", "g.g.g"], 15 + s, 12);
    const o = Math.floor(t / 6) % 4;
    rect(9 + o, 16, 3, 1, "c"); rect(12 - o, 18, 3, 1, "c");
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return desert_oasis_moon_8bit;
},
function(){
const biolum_fungus_ground_8bit = (() => {
  // 光る菌糸の地下床　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }

  const P = { s: "#5c3a7a", t: "#3f2458", u: "#2a173c", c: "#3fc8f0", l: "#a8f4ff", w: "#fffefd", b: "#1f7ac8", p: "#d8ffff" };
  const GROUND = ["..ssssssssssssss..", ".ssssssssssssssss.", "ssssssssssssssssss", "tttttttttttttttttt", "tttttttttttttttttt", "uttuttttuttttuttuu", "uuuuuuuuuuuuuuuuuu", ".uuuuuuuuuuuuuuuu."];
  const ROOT = [[10, 14], [9, 14], [8, 13], [7, 13], [6, 14], [5, 15], [4, 16], [3, 17]];
  const ROOT2 = [[11, 14], [12, 15], [13, 15], [14, 14], [15, 15], [16, 16], [17, 17], [18, 18]];
  const ROOT3 = [[10, 15], [10, 16], [9, 17], [8, 18], [8, 19]];
  function paint(t) {
    map(GROUND, 2, 12);
    for (const path of [ROOT, ROOT2, ROOT3]) path.forEach(([x, y], i) => dot(x, y, (i - (t >> 1) + 64) % 8 < 2 ? "p" : "b"));
    const a = t % 32 < 16;
    map([".lccc.", "lcwccc", "ccccwc", "bbbbbb", "..ll..", "..ll..", "..ll..", "..ll..", "..ll.."], 3, 5);
    map([".lcc.", "lwccc", "ccccc", "bbbbb", "..l..", "..l..", "..l..", "..l..", "..l..", "..l.."], 12, 3);
    map([".lc.", "cccc", ".ll."], 9, 13);
    map(["lc.", "ccc", ".l."], 16, 13);
    if (a) { dot(2, 6, "c"); dot(9, 7, "c"); dot(5, 3, "c"); } else { dot(11, 4, "c"); dot(18, 5, "c"); dot(14, 1, "c"); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return biolum_fungus_ground_8bit;
},
function(){
const striped_leg_gaiters_8bit = (() => {
  // 登山用の防水ゲイター　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  function dot(x, y, k) {
    if (!P[k]) return;
    ctx.fillStyle = P[k];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function map(rows, x, y) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]); });
  }

  const P = { n: "#2f4592", N: "#4a6ac8", k: "#1c2a60", o: "#f47a24", O: "#ffb44a", r: "#bd4825", v: "#45415e", s: "#9d9ab8", w: "#fffefd", m: "#8d5a3a" };
  const G = ["NNnnnk", "OOooor", "NNvsnk", "NNvvnk", ".Nvsnk", ".Nvvnk", ".Nvsnk", ".Nvvnk", ".Nvsnk", "Oovvor", "Ovvsvr", "Ooooorr", "Oooooorr", "vvvvvvvv", ".v....v."];
  function paint(t) {
    map(G, 3, 4);
    map(G, 12, 4);
    const y = 6 + (t >> 1) % 9;
    if (y < 13) for (const x of [6, 15]) { dot(x, y, "w"); dot(x - 1, y, "O"); }
    const k = t % 16;
    const h = k < 8 ? k >> 2 : (15 - k) >> 2;
    dot(2, 17 - h * 2, "m"); dot(1, 19, "m");
    dot(20, 16 - h, "m"); dot(20, 19 - (k >> 3), "m");
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return striped_leg_gaiters_8bit;
}
]);
