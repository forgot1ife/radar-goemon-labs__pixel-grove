window.pixelBatch("6261-8bit",[
function(){
const kinako_soy_latte_8bit = (() => {
  // きな粉黒蜜豆乳ラテ　12fps・32コマ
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

  const P = { c: "#f2d29c", e: "#fff0cc", d: "#d9a86a", s: "#4a2016", p: "#e8b45a", q: "#c8883a", g: "#8fb8d8", w: "#fffefd", t: "#8d4f37", u: "#b3774c", a: "#a9a4c8" };
  const CUP = ["..pqppqpp..", ".ppspppsqp.", "geeeeeeeeeg", "gwccsccccdg", "gwcsccccsdg", "gwsccccsddg", "gcccccsccdg", "gccccsccddg", "gccsseeeeeg", ".geeeeeeeg.", "..ggggggg.."];
  function paint(t) {
    map(CUP, 4, 7);
    map(["gg.", "..g", "..g", "..g", "..g", "gg."], 15, 10);
    map([".uuuuuuuuuuuu.", "tttttttttttttt"], 3, 18);
    const o = (t >> 2) % 3;
    dot(7 + o, 12 + o, "s");
    for (let k = 0; k < 3; k++) {
      const x = 6 + k * 3, p = (t + k * 11) % 32;
      for (let j = 0; j < 3; j++) {
        const y = 5 - ((p >> 3) % 2) - j;
        dot(x + ((j + (p >> 2)) % 2), y, "a");
      }
    }
    if (t % 16 < 6) map([".w.", "w.w", ".w."], 11, 11);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return kinako_soy_latte_8bit;
},
function(){
const plush_octopus_flip_8bit = (() => {
  // 裏返るタコのぬいぐるみ　12fps・48コマ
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

  const P = { l: "#ffc4d8", m: "#ff8fb0", d: "#d9567f", a: "#c4e8ff", b: "#6fb8ff", c: "#3a6fc8", k: "#251728", w: "#fffefd", r: "#ff5f88" };
  const HEAD = ["....mmmmmmmm....", "..mllmmmmmmmmm..", ".mllmmmmmmmmmmm.", "mmlmmmmmmmmmmmmd", "mmmmmmmmmmmmmmmd", "mmmmmmmmmmmmmmmd", "mmmmmmmmmmmmmmdd", "mmmmmmmmmmmmmmdd", ".mmmmmmmmmmmmdd."];
  const LEGS = [".mm..mm..mm..mm.", "mm..mm....mm..dd", "mm..mm....mm..dd", "lm..lm....ml..ml"];
  function paint(t) {
    const blue = t >= 22 && t < 44;
    const turn = (t >= 20 && t < 24) || (t >= 42 && t < 46);
    const tint = r => blue ? r.replace(/l/g, "a").replace(/m/g, "b").replace(/d/g, "c") : r;
    const s = t % 16 < 8 ? 0 : 1, y = turn ? 2 : 4;
    if (turn) {
      map(HEAD.map(r => tint(r.slice(5, 11))), 8, y);
      map(LEGS.map(r => tint(r.slice(5, 11))), 8, y + 9);
      return;
    }
    map(HEAD.map(tint), 3 + s, y);
    map(LEGS.map(tint), 3, y + 9);
    for (const x of [7, 13]) {
      rect0(x + s, y + 4, blue);
    }
    if (blue) {
      map(["kk....kk"], 7 + s, y + 3);
      map([".kk.", "k..k"], 9 + s, y + 7);
      dot(17 + s, y + 2, "a"); dot(17 + s, y + 3, "a");
    } else {
      map(["r..r", ".rr."], 9 + s, y + 6);
      dot(6 + s, y + 6, "d"); dot(15 + s, y + 6, "d");
    }
  }
  function rect0(x, y, blue) {
    dot(x, y, blue ? "k" : "w"); dot(x + 1, y, "k"); dot(x, y + 1, "k"); dot(x + 1, y + 1, "k");
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return plush_octopus_flip_8bit;
},
function(){
const oriental_kendama_trick_8bit = (() => {
  // 競技けん玉の大皿技　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 40;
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

  const P = { w: "#e8ac60", l: "#f7d595", d: "#a8683a", r: "#f43c49", h: "#ff8980", q: "#a81830", k: "#453049", s: "#59587b", y: "#ffc629", e: "#fffefd" };
  const BALL = [".hhrr.", "hehrrr", "hhrrrr", "rrrrrq", "rrrrqq", ".rqqq."];
  const KEN = [".llllllll.", "..wwwwww..", "...wwww..."];
  function paint(t) {
    map(KEN, 6, 10);
    map(["l..........ww", "lllwwrrwwwwwd", "l..........wd"], 3, 13);
    map(["...wwww...", "..wwwwww..", ".dddddddd."], 6, 16);
    let x = 8, y = 4;
    if (t >= 14 && t < 20) { const q = (t - 14) / 6; x = Math.round(8 + 6 * q); y = Math.round(4 + 10 * q * q - 3 * Math.sin(q * Math.PI)); }
    else if (t >= 20 && t < 28) { x = 13 + (t % 4 < 2 ? 0 : 1); y = 14; }
    else if (t >= 28) { const q = (t - 28) / 12; x = Math.round(14 - 6 * q); y = Math.round(14 - 10 * q - 5 * Math.sin(q * Math.PI)); }
    const hang = t >= 14;
    const hx = hang ? x + 2 : x + 6, hy = hang ? y - 1 : y + 3;
    for (let k = 1; k < 8; k++) {
      const q = k / 8;
      dot(Math.round(13 + (hx - 13) * q + (hang ? 0 : 3 * Math.sin(q * Math.PI))), Math.round(13 + (hy - 13) * q), "s");
    }
    map(BALL, x, y);
    dot(x + 3, y + (hang ? 1 : 3), "k");
    if (t < 12 && t % 4 < 3) {
      map([".y.", "yey", ".y."], 3, 3);
      map([".y.", "yey", ".y."], 16, 2);
      dot(17, 8, "y"); dot(4, 8, "y");
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return oriental_kendama_trick_8bit;
},
function(){
const felt_garland_balls_8bit = (() => {
  // 羊毛フェルト玉の飾り　12fps・32コマ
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

  const P = { u: "#c49570", v: "#8d5a3a", a: "#ffa8c0", A: "#d9678c", b: "#7ed8b4", B: "#48a080", c: "#ffd23a", C: "#d89a20", d: "#b898f0", D: "#8a6cc8", e: "#7cc0ff", E: "#4a84c8", f: "#ffaa78", F: "#d97040", w: "#fffefd" };
  function paint(t) {
    rect0(2, 3, 18, "u"); rect0(2, 4, 18, "v");
    dot(10, 2, "v"); dot(11, 2, "v");
    [[3, ["a", "c", "e"], 0], [9, ["d", "f", "b"], 2], [15, ["e", "a", "d"], 0]].forEach(([x, cs, o], k) => {
      cs.forEach((c, j) => {
        const dx = Math.round(Math.sin(t / 16 * Math.PI + k * .9 - j * .9) * (j + 1) / 3);
        const y = 6 + j * 5 + (o >> 1);
        dot(x + 1 + dx, y - 1, "v");
        map([".cc.", "cwcc", "cccC", ".CC."].map(r => r.replace(/c/g, c).replace(/C/g, c.toUpperCase())), x + dx, y);
      });
    });
  }
  function rect0(x, y, w, k) { for (let i = 0; i < w; i++) dot(x + i, y, k); }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return felt_garland_balls_8bit;
},
function(){
const steel_tongue_drum_8bit = (() => {
  // 切り込み舌のタンドラム　12fps・32コマ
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

  const P = { a: "#0a3844", b: "#14606a", c: "#1f8a90", d: "#3fbcb4", e: "#a8f0e0", r: "#f43c49", h: "#ff8980", w: "#e8ac60", v: "#8d5a3a", x: "#2aa8e8", y: "#8fe0ff" };
  const DRUM = ["....dddddddd....", "..ddccaccacccd..", ".ccaccaccaccacc.", "cccaccceeeccaccc", "cccccaceeecacccc", ".cccaccacccaccc.", "bbccccccccccccaa", "bbbbccccccccbbaa", "bbbbbbbbbbbbbbaa", ".bbbbbbbbbbbbaa.", "..aaaaaaaaaaaa..", "..vv........vv.."];
  function paint(t) {
    map(DRUM, 2, 8);
    if (t < 16) {
      const r = 2 + (t >> 2), ry = Math.ceil(r / 2);
      for (let k = 0; k < 16; k++) {
        const q = k * Math.PI / 8;
        dot(Math.round(13 + Math.cos(q) * r), Math.round(10 + Math.sin(q) * ry), t < 8 ? "x" : "y");
      }
    }
    const lift = t < 4 ? t : t < 26 ? 4 : Math.max(0, (32 - t) - 2);
    map(["...w", "..w.", ".w.."], 15, 7 - lift);
    map([".hr", "hrr", ".r."], 13, 9 - lift);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return steel_tongue_drum_8bit;
},
function(){
const beeswax_honeycomb_block_8bit = (() => {
  // 六角模様の蜜蝋板　12fps・32コマ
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

  const P = { a: "#ffe466", b: "#ffbf2f", c: "#e8961a", d: "#be631b", e: "#80371c", w: "#fffefd" };
  const SHEET = [
    "........aaaaaaa..", "aaaaaaaaaaaaaaaad", "abbaaabbaaabbaaad", "bccbabccbabccbacd", "bccbabccbabccbacd", "abbaaabbaaabbaaad",
    "aaabbaaabbaaabbad", "abccbabccbabccbad", "abccbabccbabccbad", "aaabbaaabbaaabbad", "abbaaabbaaabbaaad", "bccbabccbabccbacd",
    "abbaaabbaaabbaaad", "dddddddddddddddde", "eeeeeeeeeeeeeeee."];
  function paint(t) {
    map(SHEET, 2, 5);
    for (let k = 0; k < 4; k++) {
      const p = (t / 32 + k / 4) % 1;
      const x = 3 + k * 5 + (p > .5 ? 1 : 0), y = 8 - Math.floor(p * 6);
      dot(x, y, "c"); if (p < .5) { dot(x, y - 1, "b"); dot(x - 1, y, "b"); dot(x + 1, y, "b"); dot(x, y + 1, "b"); dot(x, y, "w"); }
    }
    const g = (t >> 1) % 16;
    for (let j = 0; j < 12; j++) { const x = 4 + g - (j >> 1); if (x > 2 && x < 17) dot(x, 7 + j, "w"); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return beeswax_honeycomb_block_8bit;
},
function(){
const glass_oil_cruet_8bit = (() => {
  // 注ぎ口付きオイル瓶　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 40;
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

  const P = { g: "#7fa8c4", a: "#d8f0ff", w: "#fffefd", o: "#e8a010", y: "#ffd23a", e: "#fff2a0", q: "#a86a0a", m: "#7d88ac", n: "#b8c2dc", c: "#c49570" };
  function paint(t) {
    const u = (t + 20) % 40;
    const tilt = u >= 14 && u < 34 ? 1 : 0;
    const BODY = ["..gaag..", ".gaaaag.", "gawaaaag", "gwaaaaag", "geeeeeeg", "gyyyyyog", "gywyyoog", "gyyyyoqg", "gyyyoqqg", ".gggggg."];
    map(BODY, 5, 10);
    map(["gaag", "gaag", "gwag", "gaag"], 7 + tilt, 6);
    map([".cc.......", "nnnn.....n", "mmmmnnnnnm", "......mm.."], 7 + tilt, 3 + 0);
    if (u >= 17 && u < 32) {
      const d = u - 17, y = 7 + Math.floor(d * d / 16 + d / 3);
      if (y < 19) map([".o.", "yyo", ".o."], 15 + tilt, y);
      else { dot(16, 19, "y"); dot(14, 19, "o"); dot(18, 19, "o"); dot(16, 18, "e"); }
    }
    if (t % 20 < 8) map([".y.", "y.y", ".y."], 15, 12);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return glass_oil_cruet_8bit;
},
function(){
const shadow_smoke_dash_8bit = (() => {
  // 黒煙の瞬間移動残像　12fps・36コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 36;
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

  const P = { a: "#170b22", b: "#341c50", c: "#573084", d: "#8a58c4", r: "#ff2a4a", h: "#ffa0b0" };
  const BIG = ["....bbbb....", "..bbccbbbb..", ".bcccbbbbbb.", "bccbbbbbbbbb", "bcbbbbbbbbba", "bbbbbbbbbbaa", "bbbbbbbbbaaa", ".bbbaabbaaa.", "..aaaaaaaa..", "...aa..aa..."];
  const SMALL = [".bbbb.", "bccbbb", "bcbbba", "bbbbaa", ".aaaa."];
  function paint(t) {
    const x = t >= 10 && t < 17 ? 7 + Math.min(2, t - 10) : t >= 17 && t < 24 ? 9 : 7;
    const small = (t >= 18 && t < 30);
    const w = t % 8 < 4 ? 0 : 1;
    map([".cc", "ccb", ".b."], x - 3, 9 + w);
    map(["cc", "cb"], x - 4, 14 - w);
    dot(x - 5, 8 - w, "c"); dot(2 + (t % 4 < 2 ? 0 : 1), 12, "d");
    if (small) {
      map(SMALL, x + 3, 9);
      const p = t < 24 ? (t - 18) / 6 : (30 - t) / 6;
      for (let k = 0; k < 6; k++) dot(Math.round(x + 5 + Math.cos(k * 1.05) * (3 + p * 4)), Math.round(11 + Math.sin(k * 1.05) * (3 + p * 4)), "c");
      dot(x + 5, 11, "r"); dot(x + 8, 11, "r");
    } else {
      map(BIG, x, 6);
      dot(x + 1 + (t >> 2) % 3, 8, "d"); dot(x + 9 - (t >> 2) % 3, 13, "d"); dot(x + 3, 7 + w, "d");
      map(["r....r", "hr..rh", ".r..r."], x + 4, 9);
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return shadow_smoke_dash_8bit;
},
function(){
const mountain_rescue_sled_8bit = (() => {
  // 雪山の救助用スノーソリ　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 22, T = 24;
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

  const P = { r: "#e02a38", h: "#ff6a5a", q: "#8a1a30", s: "#a9b4d4", m: "#59587b", w: "#fffefd", o: "#ffc04a", O: "#e07a18", i: "#8fbce8", n: "#dff0ff", t: "#8d5a3a" };
  const SLED = ["mm..............", ".m..............", ".m....ooooo.....", ".m..ooooooooo...", ".qqqqqqqqqqqqqq.", ".hhhhhhwwhhhhhhh", "..rrrrwwwwrrrrr.", "..rrrrwwwwrrrr..", "...rrrrwwrrrr...", "...qqqqqqqqq....", "....m.....m....m", "..mmmmmmmmmmmmm.", "...sssssssssss.."];
  function paint(t) {
    const dy = t % 12 < 6 ? 0 : 1;
    map(SLED, 3, 5 + dy);
    map([".nnnnnnnnnnnnnnnn.", "iiiiiiiiiiiiiiiiii"], 2, 19);
    for (let x = 5; x < 20; x += 5) dot(x - ((t >> 1) % 3), 19, "i");
    for (let k = 0; k < 3; k++) {
      const p = (t / 12 + k / 3) % 1;
      const x = 5 - Math.floor(p * 3), y = 18 - Math.floor(p * 4);
      dot(x, y, "i"); if (p < .5) { dot(x + 1, y, "i"); dot(x, y - 1, "i"); }
    }
    for (let k = 0; k < 4; k++) {
      const p = (t / 24 + k / 4) % 1;
      dot(18 - k * 4 - Math.floor(p * 3), 3 + Math.floor(p * 5), "i");
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return mountain_rescue_sled_8bit;
},
function(){
const loot_rarity_beam_8bit = (() => {
  // 希少戦利品の光柱印　12fps・32コマ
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

  const P = { a: "#5a2aa0", b: "#9a4ae8", c: "#d0a0ff", e: "#fff6a8", y: "#ffd23a", o: "#e89a14", q: "#9a5a10", w: "#fffefd" };
  function paint(t) {
    const w = t % 16 < 8 ? 0 : 1;
    for (let y = 2; y < 13; y++) {
      if ((y + (t >> 1)) % 2 === 0 || y > 6) { dot(7 - w, y, "c"); dot(14 + w, y, "c"); }
      dot(8, y, "b"); dot(13, y, "b"); dot(9, y, "c"); dot(12, y, "c"); dot(10, y, y > 3 ? "e" : "c"); dot(11, y, y > 3 ? "w" : "e");
    }
    map(["yy......yy", ".yyyyyyyy.", "..oooooo..", "...bbbb...", "..yeyyyo..", ".yeyyyyyo.", "yeyybbyyoo", "yyybccbyoo", "yyyybbyooq", ".oooooooq."].slice(0, 9), 6, 11);
    map([".oooooooo.", "..qqqqqq.."], 6, 19);
    for (let k = 0; k < 4; k++) {
      const p = (t / 32 + k / 4) % 1;
      const x = 11 + Math.round(Math.sin(p * 9 + k * 2) * 7), y = 15 - Math.floor(p * 12);
      dot(x, y, "o"); if (p > .2 && p < .8) { dot(x - 1, y, "y"); dot(x + 1, y, "y"); dot(x, y - 1, "y"); dot(x, y + 1, "y"); }
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return loot_rarity_beam_8bit;
}
]);
