window.pixelBatch("6271-8bit",[
function(){
const lantern_paper_workshop_8bit = (() => {
  // 提灯職人の古い町家　12fps・48コマ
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

  const P = { n: "#39385a", m: "#7d88ac", t: "#8d5a3a", k: "#5a3430", p: "#d2b688", r: "#e83a40", h: "#ff8980", w: "#fffefd", g: "#ffcf6a", o: "#ff9c32", e: "#fff2a0", s: "#a9a4b8" };
  function paint(t) {
    map(["..mmmmmmmmmmmm..", ".nmnmnmnmnmnmnm.", "nmnmnmnmnmnmnmnm", "nnnnnnnnnnnnnnnnnn"], 2, 2);
    rect0(3, 6, 16, 1, "t");
    rect0(4, 7, 14, 12, "p");
    rect0(4, 7, 1, 12, "t"); rect0(17, 7, 1, 12, "t");
    rect0(7, 12, 8, 7, "k");
    const f = t % 12 < 3 ? "o" : "g";
    for (const x of [8, 10, 12]) { rect0(x, 13, 2, 6, f); dot(x + 1, 15, "k"); dot(x + 1, 17, "k"); }
    rect0(3, 19, 16, 1, "s");
    [3, 7, 10, 13, 17].forEach((x0, k) => {
      const x = x0 + Math.round(Math.sin(t / 24 * Math.PI * 2 + k * .9) * .7);
      const red = k % 2 === 0;
      dot(x0 + 1, 7, "k"); dot(x, 8, "n"); dot(x + 1, 8, "n");
      rect0(x, 9, 2, 3, red ? "r" : "w"); dot(x, 10, red ? "h" : "e"); dot(x, 9, red ? "h" : "w");
      dot(x + 1, 11, red ? "r" : "g");
      dot(x, 12, "n"); dot(x + 1, 12, "n");
    });
  }
  function rect0(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return lantern_paper_workshop_8bit;
},
function(){
const herbalist_bandolier_8bit = (() => {
  // 薬草師の斜め掛け革帯　12fps・32コマ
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

  const P = { l: "#c88a54", m: "#9a5a34", d: "#643420", y: "#ffd86a", a: "#b8c070", b: "#8a9448", c: "#5a6434", e: "#d8ffe8", g: "#74e0a0", f: "#2faa6a", h: "#176a50", t: "#e8b878", s: "#b88a4a", w: "#fffefd" };
  function paint(t) {
    for (let i = 0; i < 16; i++) {
      const x = 2 + i, y = 2 + Math.round(i * .9);
      dot(x, y, "l"); dot(x + 1, y, "m"); dot(x + 2, y, "m"); dot(x, y + 1, "m"); dot(x + 1, y + 1, "m"); dot(x + 2, y + 1, "d");
    }
    map(["yyy", "y.y", "yyy"], 4, 4);
    const s = k => Math.round(Math.sin(t / 8 * Math.PI + k * 1.4) * .7);
    map([".t.", "aab", "abc", "abc", "a.c"], 3 + s(0), 9);
    dot(4, 8, "d");
    map([".t.", ".t.", "egf", "gwf", "gff", ".h."], 7 + s(1), 11);
    map([".t.", "sts", "sts", "stc", "s.c"], 11 + s(2), 14);
    map([".t.", "egf", "gwf", "gff", ".h."], 16 + s(3), 15);
    if (t % 16 < 6) { dot(11 + s(1), 12, "g"); dot(6 + s(1), 12, "g"); }
    if (t % 16 >= 8 && t % 16 < 14) { dot(19, 14, "g"); dot(20, 17, "g"); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return herbalist_bandolier_8bit;
},
function(){
const floating_lotus_bud_8bit = (() => {
  // 開く前の桃色蓮のつぼみ　12fps・48コマ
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

  const P = { a: "#8ae07a", g: "#45b866", d: "#24884e", e: "#135a40", w: "#fffefd", l: "#ffc4da", m: "#ff86b4", q: "#d94a86", y: "#ffd23a", b: "#6fbcec", c: "#bfe8ff" };
  const BUD = [".....l.....", "....mlm....", "...mllmm...", "..qmllmmq..", "qqmmllmmqqq", "qmqmllmqmmq", ".qmqmmqmmq.", "..qqmmmqq..", "....qqq...."];
  const OPEN = [".....l.....", "..m.mlm.m..", "..qmllmmq..", "q.qmllmmq.q", "qqmqllmqmqq", ".qmqmmqmmq.", "..qmmmmmq..", "...qqmqq...", "....qqq...."];
  function paint(t) {
    map(t >= 14 && t < 38 ? OPEN : BUD, 6, 3);
    rect0(11, 12, 1, 4, "d");
    map(["...aaaaaa.....", "..aaggaggg....", ".aggggaggggg..", "ggggaaaaadddgg", ".ddggggdgggdd.", "..dddddddddd.."].map(r => r), 2, 13);
    map([".aaaaa.", "aggagdd", "ddddde.", ".eee..."], 13, 16);
    dot(4 + (t >> 3) % 3, 19, "b"); dot(12 - (t >> 3) % 3, 19, "b"); dot(20 - (t >> 4) % 2, 15, "b"); dot(2, 18, "c");
    if (t % 24 < 14) map([".y.", "ywy", ".y."], 16, 3);
    if (t % 24 >= 10) { dot(4, 4, "y"); dot(3, 5, "y"); dot(5, 8, "y"); }
    if (t >= 20 && t < 34) { dot(9, 2, "y"); dot(13, 2, "y"); }
  }
  function rect0(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return floating_lotus_bud_8bit;
},
function(){
const weavers_wooden_shuttle_8bit = (() => {
  // 機織りの舟形シャトル　12fps・32コマ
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

  const P = { l: "#f7d595", w: "#e0a056", d: "#a8682e", k: "#6a3a20", r: "#e83248", h: "#ff8980", q: "#98183a", m: "#8893b6", n: "#dfe8f8" };
  const SHUTTLE = ["..........ll..", "........llwwnm", "......llwwwwm.", "....llwkkkwd..", "..llwkrhrkwd..", ".llwkrhqkwdd..", "llwkrqrkwdd...", "lwwkkkwwdd....", "nwwwwddd......", "nnwddd........", "mm............"];
  function paint(t) {
    const o = Math.round(Math.sin(t / 16 * Math.PI) * 1.5);
    for (let k = 0; k <= 9; k++) {
      const q = k / 9;
      dot(Math.round(9 + o - 7 * q + (o - o * q)), Math.round(12 - o / 2 + 7 * q + Math.sin(q * 7 - t / 4) * q), "r");
    }
    dot(2, 19, "q"); dot(3, 19, "r"); dot(2, 18, "r");
    map(SHUTTLE, 5 + o, 5 - (o > 0 ? 1 : o < 0 ? -1 : 0));
    dot(10 + o + (t >> 1) % 3, 11 - (t >> 1) % 3 - (o > 0 ? 1 : o < 0 ? -1 : 0), "h");
    const front = Math.cos(t / 16 * Math.PI) > 0;
    if (front) { dot(3, 13, "m"); dot(4, 12, "m"); dot(5, 16, "m"); dot(6, 15, "m"); }
    else { dot(16, 14, "m"); dot(17, 13, "m"); dot(13, 17, "m"); dot(14, 16, "m"); }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return weavers_wooden_shuttle_8bit;
},
function(){
const mushroom_lantern_imp_8bit = (() => {
  // 光る傘の小鬼マッシュ　12fps・32コマ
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

  const P = { a: "#d8ffff", b: "#7ad8ff", c: "#3098f0", d: "#1c60c0", e: "#163c80", g: "#c4ee8a", h: "#8ccc58", i: "#588c40", t: "#b87c4a", u: "#7d4c34", y: "#ffe05a", k: "#251728", p: "#ff8aa0" };
  const CAP = [".....cccccc.....", "...cbbcccccccc..", "..cbbccccaacccd.", ".ccccaacccacccd.", "cccccaacccccbbdd", "cbbccccccccccbdd", "ddeddeddeddedded"];
  function paint(t) {
    const q = t % 16, dy = q < 2 || q > 13 ? 1 : q > 4 && q < 12 ? -1 : 0;
    const capRows = t % 16 < 8 ? CAP : CAP.map(r => r.replace(/a/g, "b"));
    map(["hh......hh..", ".hyyhhhhyyh.", ".hykhhhhkyh.", ".phhhkkhhhpi", "..ihhhhhhi.."], 5, 10 + dy);
    map(["h.tttyttt.h", "..ttttttt..", "..uuuuuuu..", "..uu...uu.."], 5, 15 + dy);
    map(capRows, 3, 3 + dy);
    const k = (t >> 2) % 4;
    dot(2, 16 - k * 2, "c"); dot(19, 10 + k * 2, "c"); dot(3, 12 + (k & 1), "b"); dot(18, 17 - (k & 1), "b");
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    ctx.clearRect(0, 0, S, S);
    paint(t);
    return canvas;
  };
})();
return mushroom_lantern_imp_8bit;
},
function(){
const tea_master_whisking_8bit = (() => {
  // 抹茶を点てる茶人　12fps・48コマ // w3-s4
  const size = 22, pad = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(rows, x, y, map, flip) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = map[r[flip ? r.length - 1 - i : i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  const scene = (function () {
    const [h, s, g, G, w, b, t1, f, o, k, p] = pal("3a3346 ffcf9e 5c8a5c 3c6248 fff8e8 2b2531 5fae2e d6f57a c8964a 251728 f08a80");
    const body = [
      "........hh........",
      "......hhhhhh......",
      ".....hhhhhhhh.....",
      ".....hsssssshh....",
      ".....skkssskks....",
      ".....spsssssps....",
      "......ssssss......",
      "....GggwsswggG....",
      "..GGgggwwwwgggGG..",
      ".GGggggggggggggGG.",
      ".GGggggggggggggGG."];
    return function (t) {
      const d = [-1, 0, 1, 0][Math.floor(t / 2) % 4];
      art(body, 2, 1, { h, s, k, p, g, G, w });
      rect(5, 13, 13, 4, b); rect(6, 17, 11, 1, b); rect(8, 18, 7, 1, b);
      rect(6, 13, 11, 1, t1);
      for (let i = 0; i < 2 + Math.floor(t / 8); i++) px(6 + (i * 4) % 11, 13, f);
      px(6, 15, h);
      rect(13 + d, 8, 1, 3, o); rect(11 + d, 11, 3, 1, o); px(11 + d, 12, o); px(13 + d, 12, o);
      rect(13 + d, 7, 2, 2, s);
      rect(2, 14, 3, 2, g); rect(4, 14, 2, 2, s);
      const y = 8 - Math.floor((t % 24) / 6);
      px(3 + (t % 12 < 6 ? 0 : 1), y, w);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tea_master_whisking_8bit;
},
function(){
const qr_scan_frame_8bit = (() => {
  // 読み取り枠のスキャン線　12fps・36コマ // w3-s4
  const size = 22, pad = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(rows, x, y, map, flip) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = map[r[flip ? r.length - 1 - i : i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }
  const scene = (function () {
    const [b, bl, n, c, w] = pal("1f6fe0 6fbcff 2f3566 27e6f5 ffffff");
    const q0 = ["nnn.n.nnn", "n.n...n.n", "nnn.nnnnn", ".....n...", "nn.nn.n.n", "...n.nn..", "nnn...n.n", "n.n.n.nn.", "nnn.nn..n"];
    return function (t) {
      const q = t < 18 ? t / 18 : (36 - t) / 18;
      const y = 3 + Math.round(q * 15);
      art(q0, 6, 6, { n });
      for (let i = 0; i < 9; i++) for (let j = -1; j <= 1; j++) {
        const yy = y + j;
        if (yy >= 6 && yy < 15 && q0[yy - 6][i] === "n") px(6 + i, yy, b);
      }
      for (const [x, yy, sx, sy] of [[1, 1, 1, 1], [20, 1, -1, 1], [1, 20, 1, -1], [20, 20, -1, -1]]) {
        for (let i = 0; i < 5; i++) { px(x + i * sx, yy, b); px(x + i * sx, yy + sy, b); px(x, yy + i * sy, b); px(x + sx, yy + i * sy, b); }
        px(x + sx, yy + sy, bl);
      }
      rect(3, y, 16, 1, c); rect(2, y, 1, 1, bl); rect(19, y, 1, 1, bl);
      rect(6, y, 10, 1, w); rect(9, y, 4, 1, c);
      if (t < 3) { px(2, 2, w); px(19, 2, w); }
      if (t >= 18 && t < 21) { px(2, 19, w); px(19, 19, w); }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return qr_scan_frame_8bit;
},
function(){
const pangolin_curl_ball_8bit = (() => {
  // 丸くなる鱗のセンザンコウ　12fps・60コマ // w3-s4
  const size = 22, pad = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const scene = (function () {
    const [br, d, l, f, k, p] = pal("a5693a 74452b e0ae66 f0c9a0 251728 e88888");
    return function (t) {
      const q = pulse(t, 14, 24, 40, 50);
      const cx = Math.round(lerp(12, 11, q)), cy = Math.round(lerp(11, 11, q)) - (q === 1 && t % 8 < 4 ? 1 : 0);
      const rx = lerp(6.5, 7.5, q), ry = lerp(5.5, 7.5, q);
      const head = () => {
        const x = Math.round(lerp(2, 7, q)), y = Math.round(lerp(10, 12, q));
        rect(x + 1, y, 5, 5, f); rect(x, y + 3, 2, 2, f); rect(x + 2, y - 1, 4, 2, br); px(x + 5, y - 2, l);
        if (t > 55 && t < 58) rect(x + 2, y + 2, 2, 1, k); else rect(x + 3, y + 1, 1, 2, k);
        px(x, y + 3, k); px(x + 4, y + 3, p);
      };
      if (q < 0.5) { rect(7, 16, 3, 3, d); rect(13, 16, 3, 3, d); }
      else head();
      oval(cx, cy, rx, ry, br);
      for (let y = 2; y < 20; y++) for (let x = 2; x < 21; x++) {
        if (main[y * size + x] !== br) continue;
        const m = (x + (Math.floor(y / 2) % 2) * 2) % 4;
        if (y % 2 === 1 && m !== 0) px(x, y, d);
        else if (y % 2 === 0 && m === 2 && x - cx + y - cy < 2) px(x, y, l);
      }
      if (q < 0.5) head();
      const tail = [[17, 12], [18, 14], [18, 16], [17, 18], [15, 19], [13, 19]];
      const curl = [[17, 13], [17, 15], [15, 17], [13, 18], [11, 17], [9, 16]];
      tail.forEach((a, i) => {
        const x = Math.round(lerp(a[0], curl[i][0], q)), y = Math.round(lerp(a[1], curl[i][1], q));
        rect(x - 1, y - 1, i > 3 ? 2 : 3, i > 3 ? 2 : 3, br);
        px(x - 1, y - 1, l); px(x, y, d);
      });
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 60) + 60) % 60);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pangolin_curl_ball_8bit;
},
function(){
const peach_tart_slice_8bit = (() => {
  // 瑞々しい白桃タルト　12fps・40コマ // w3-s4
  const size = 22, pad = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  const scene = (function () {
    const [c, cd, y, pe, pl, pd, w, g] = pal("d6913c 9d5a24 ffe9a8 ffa07a ffd4bc ee6a5c ffffff 4fae45");
    return function (t) {
      poly([[2, 11], [13, 5], [19, 10], [19, 15], [12, 18], [2, 14]], c);
      poly([[2, 11], [13, 5], [19, 10], [12, 13]], y);
      path([[13, 4], [17, 6], [20, 10]], c, 1); path([[13, 5], [16, 7], [19, 10]], cd);
      path([[2, 12], [12, 14], [19, 11]], y);
      path([[2, 14], [12, 17], [19, 14]], cd);
      for (const x of [5, 9, 15]) px(x, x > 12 ? 14 : 15, cd);
      const sl = (x, yy) => { rect(x + 1, yy - 1, 2, 1, pe); rect(x, yy, 4, 1, pe); px(x + 1, yy, pl); px(x + 2, yy, pl); px(x, yy + 1, pd); px(x + 3, yy + 1, pd); };
      sl(5, 10); sl(10, 8); sl(9, 11); sl(14, 10);
      px(14, 7, g); px(15, 7, g); px(15, 6, g); px(13, 8, pd);
      const i = Math.floor(t / 4);
      const sp = [[6, 10], [8, 10], [10, 11], [11, 8], [13, 10], [15, 10]];
      if (i < sp.length) { px(sp[i][0], sp[i][1], w); if (t % 4 > 1) { px(sp[i][0], sp[i][1] - 1, w); px(sp[i][0] + 1, sp[i][1], w); } }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 40) + 40) % 40);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peach_tart_slice_8bit;
},
function(){
const spinal_disc_8bit = (() => {
  // 背骨のクッション軟骨　12fps・36コマ // w3-s4
  const size = 22, pad = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  const scene = (function () {
    const [b, bl, bd, d, dl, dd, n] = pal("efe2c4 fffaea c2a57c 4cc0f0 c4f0ff 2487c4 ffc832");
    return function (t) {
      const s = [0, 0, 1, 1, 2, 2, 2, 1, 0, -1, -1, -1, 0, 0, 0, 0, 0, 0][Math.floor(t / 2)];
      rect(17, 2, 1, 7, n); rect(18, 8, 1, 6, n); rect(17, 13, 1, 7, n);
      const vert = y => {
        rect(3, y, 11, 1, bl); rect(4, y + 1, 9, 3, b); rect(3, y + 4, 11, 1, bd);
        rect(13, y + 2, 6, 2, b); px(19, y + 3, b); px(13, y + 2, bd);
        px(6, y + 2, bd); px(9, y + 1, bd); px(11, y + 3, bd);
      };
      vert(3 + s); vert(14);
      const top = 8 + s, h = 14 - top, wd = s > 1 ? 1 : s < 0 ? -1 : 0;
      rect(3 - wd, top + 1, 11 + wd * 2, h - 2, d);
      rect(4, top, 9, h, d);
      rect(4, top + h - 1, 9, 1, dd);
      rect(6, top + Math.floor(h / 2) - 1, 4, 2, dl);
      px(4, top + 1, dl);
      if (s > 1) { px(1, 10, dd); px(1, 13, dd); px(2, 12, dd); }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinal_disc_8bit;
}
]);
