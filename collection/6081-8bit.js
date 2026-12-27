window.pixelBatch("6081-8bit",[
function(){
const mesh_tea_strainer_8bit = (() => {
  // 柄付き茶こし網
  const S = 23, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  const scene = function (f, t) {
  art(".DDDDDDDDDD.|DGLlLgLlLgGD|DWGGGGGGGGGD", 2, 6);
  art("DWGDGDGDGDGD|DGDGDGDGDGDD|.DWGDGDGDGD.|.DGDGDGDGDD.|..DDGDGDDD..|....DDDD....", 2, 9);
  dot(1, 7, "D"); dot(1, 8, "D");
  art(".....hh|...htth|.htth.|DDhh", 14, 3);
  dot(5 + (f >> 2) % 3 * 2, 7, "g");
  const q = f % 12, y = 15 + Math.floor(q * q / 30);
  if (q < 3) art("LL", 7, 15);
  else art(".L|LlL|.g", 6, Math.min(17, y));
  for (let k = 0; k < 2; k++) {
    const p = (f + k * 12) % 24;
    dot(6 + Math.round(Math.sin(p / 4)) + k * 2, 4 - (p >> 3), "l");
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return mesh_tea_strainer_8bit;
},
function(){
const electric_arc_ring_8bit = (() => {
  // 巡るプラズマ電撃輪
  const S = 23, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function spark(x, y, p, c, core = "W") {
    if (p <= 0.25) return;
    dot(x, y, core);
    if (p > 0.6) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, c);
  }
  const scene = function (f, t) {
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * Math.PI * 2;
    const j = ((i * 7 + f * 5 + (i >> 2) * 3) % 9) / 4 - 1;
    const r = 6.4 + j * 0.8;
    const c = Math.cos(a), s = Math.sin(a);
    dot(10.5 + c * (r - 1), 10.5 + s * (r - 1), "c");
    dot(10.5 + c * (r + 1), 10.5 + s * (r + 1), "B");
    dot(10.5 + c * r, 10.5 + s * r, (i + f * 3) % 11 < 4 ? "I" : "C");
  }
  for (let k = 0; k < 6; k++) {
    const q = (f + k * 3) % 8, a = k * 1.05 + (f >> 3) * 0.5;
    if (q < 6) dot(10.5 + Math.cos(a) * (8.4 + q * 0.2), 10.5 + Math.sin(a) * (8.4 + q * 0.2), q < 3 ? "C" : "B");
  }
  spark(10.5, 10.5, f % 6 < 3 ? 1 : 0.5, "C", "c");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return electric_arc_ring_8bit;
},
function(){
const mail_delivery_van_8bit = (() => {
  // 赤い郵便配達バン
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  const scene = function (f, t) {
  const by = f % 6 < 3 ? 0 : 1;
  const lamp = f % 12 < 6;
  art(lamp ? "yy|YY" : "tt|tt", 8, 5 + by);
  art("RRRRRRRRRRRR|RRRRRRRRRRRcI|RWWWWWWRRRRccI|RWGWWGWRRRRcccR|RWWGGWWRRRRRRRRR|RWWWWWWRRRRRRRRY|rrrrrrrrrrrrrrrr|rrrrrrrrrrrrrrrG", 3, 7 + by);
  for (const x of [5, 14]) {
    art(".KK.|KKKK|KKKK|.KK.", x, 14);
    const k = (f >> 1) % 4;
    dot(x + 1 + (k === 1 || k === 2 ? 1 : 0), 15 + (k > 1 ? 1 : 0), "W");
  }
  for (let x = 2; x <= 19; x++) if ((x + f) % 6 < 3) dot(x, 18, "D");
  dot(2 - (f % 4 > 1 ? 0 : 1), 9 + by, "G"); dot(2, 13 + by, "G");
  if (lamp) { dot(7, 4 + by, "y"); dot(10, 4 + by, "y"); }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return mail_delivery_van_8bit;
},
function(){
const combo_flame_badge_8bit = (() => {
  // 燃え上がる連撃紋章
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const scene = function (f, t) {
  for (let i = 0; i < 16; i++) {
    const x = 3 + i;
    const h = Math.round(5 - Math.abs(i - 7.5) * 0.45 + Math.sin(f * Math.PI / 3 + i * 1.9) * 1.4);
    ln(x, 9, x, 8 - h, i % 3 ? "O" : "R");
    ln(x, 9, x, 10 - h, "Y");
  }
  art("YYYY..........YYYY|YRRRYYYYYYYYYYRRRY|YRRRRRRRRRRRRRRRRY|YRRRRRRRRRRRRRRRRY|.YRRRRRRRRRRRRRRY|.YRRRRRRRRRRRRRRY|..YRRRRRRRRRRRRY|...YYRRRRRRRRYY|.....YYRRRRYY|.......YYYY", 2, 8);
  const s = pulse(f, 4, 7, 8, 11) + pulse(f, 12, 15, 16, 19);
  art("...yy|...yy|yyyyyyyy|.yyWWyy|..yyyy|.yy..yy", 7, 10);
  if (s > 0.4) {
    dot(10, 9, "W"); dot(11, 9, "W"); dot(6, 12, "y"); dot(15, 12, "y"); dot(7, 16, "y"); dot(14, 16, "y");
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return combo_flame_badge_8bit;
},
function(){
const glass_botanical_tower_8bit = (() => {
  // 螺旋のガラス植物塔
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function spark(x, y, p, c, core = "W") {
    if (p <= 0.25) return;
    dot(x, y, core);
    if (p > 0.6) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, c);
  }
  const scene = function (f, t) {
  art("..YY..|..GG..", 8, 1);
  art("..WWWWWW|.WIIIIIIW|WIIIIIIIIW", 6, 3);
  box(6, 6, 10, 11, "I");
  for (let y = 6; y <= 16; y++) {
    const a = y * 0.75 - t * 2;
    const x = 10.5 + Math.sin(a) * 3.5, front = Math.cos(a) > 0;
    dot(x, y, front ? "g" : "G");
    if (front) dot(x + (Math.sin(a) > 0 ? -1 : 1), y, y % 2 ? "L" : "l");
  }
  for (const x of [6, 15]) ln(x, 6, x, 16, x === 6 ? "W" : "G");
  for (const y of [8, 12]) ln(6, y, 15, y, "W");
  art("GGGGGGGGGGGG|WWWWWWWWGGGD|.DDDDDDDDDD", 5, 17);
  dot(13, 4, "W"); dot(14, 5, "W");
  spark(18, 4, pulse(f, 6, 12, 18, 24), "Y");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return glass_botanical_tower_8bit;
},
function(){
const feathered_buckler_8bit = (() => {
  // 白羽根の円形小盾
  const S = 23, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const scene = function (f, t) {
  const d = Math.round(Math.sin(t * 2));
  art(".DD|DWWD|DWGD|DWWGD|DGGGD", 8, 1 + Math.max(0, d));
  art("DD...|DWWD.|DGWWD|.DGWWD|..DDD", 1, 12 + d);
  art("...DD|.DWWD|DWWGD|DWWGD.|DDD..", 16, 12 + d);
  art("...hhhh|.hhYYYYhh|.hYBBBBBBYh|hYBBBBBBBBYh|hYBBBBBBBBYh|hYBBBBBBBBYh|hYBBBBBBBBYh|.hYBBBBBBYh|.hhYYYYYYh|...hhhh", 5, 6);
  const beat = pulse(f % 18, 0, 3, 6, 12) > 0.5;
  art(beat ? ".cccc.|cWWccc|cWcccc|cccccc|ccccCc|.cccc." : "......|..cc..|.cWcc.|.cccC.|..CC..|......", 8, 8);
  const q = f % 18;
  if (q < 14) {
    const r = 6 + q * 0.24;
    for (let k = 0; k < 8; k++) {
      const a = k * 0.785 + 0.39;
      dot(10.5 + Math.cos(a) * r, 11 + Math.sin(a) * r, q < 8 ? "c" : "C");
    }
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return feathered_buckler_8bit;
},
function(){
const dewdrop_spider_leaf_8bit = (() => {
  // 朝露ころがる里芋の葉
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function spark(x, y, p, c, core = "W") {
    if (p <= 0.25) return;
    dot(x, y, core);
    if (p > 0.6) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, c);
  }
  const scene = function (f, t) {
  art("....ggg...ggg|..ggLLLgggLLLgg|.gLLLLLLlLLLLLLg|gLLLlLLLlLLLlLLLg|gLLLLlLLlLLlLLLLg|gLLLLLlLlLlLLLLLg|gLLLLLLlllLLLLLLg|.gLLLLLLlLLLLLLg|.gLLlllllLlllLg|..gLLLLLlLLLLg|...gLLLLlLLLg|....gLLLlLLg|.....gLLlLg|......gLlg|.......gg", 2, 3);
  art("g|.g|.g", 12, 17);
  const x = Math.round(9 + Math.sin(t) * 4), y = Math.round(8 + Math.cos(t * 2) * 2 + Math.sin(t));
  art(".ccc.|cWIIc|cIIIc|cIIWc|.ggg.", x - 1, y);
  dot(5, 7, "I"); dot(16, 6, "I");
  spark(x - 1, y - 1, pulse(f % 24, 4, 8, 11, 16), "I");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dewdrop_spider_leaf_8bit;
},
function(){
const wax_seal_kit_8bit = (() => {
  // 封蝋スタンプと炉台
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function spark(x, y, p, c, core = "W") {
    if (p <= 0.25) return;
    dot(x, y, core);
    if (p > 0.6) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, c);
  }
  const scene = function (f, t) {
  art(".RRRRR.|GRpRRRD|GGGGGDD|.GGGDD", 3, 7);
  art("hh|.hh", 1, 6);
  art(f % 4 < 2 ? "..O|.OYO|OYyYO" : ".O.|OYO.|OYyYO", 4, 11);
  art("GGGGGGGGG|.D.....D|.D.....D|.D.....D|DD.....DD", 2, 14);
  art(".tt.|tTtt|tTth|.th.|.YY.|.th.|.th.|.th.|YYYY|YyYt|YYtt", 14, 3);
  art("..RRR|.RppRr|.RpRRr|rRRRrr|.rrr", 11, 14);
  const g = pulse(f, 3, 8, 11, 16);
  spark(13, 16, g, "p");
  for (let k = 0; k < 2; k++) {
    const q = (f + k * 4) % 8;
    dot(5 + k * 3 + (q > 3 ? 1 : 0), 5 - (q >> 1), "G");
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return wax_seal_kit_8bit;
},
function(){
const lantern_moth_8bit = (() => {
  // 灯り羽のランタン蛾
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  const scene = function (f, t) {
  const open = Math.cos(t) > -0.2, glow = Math.cos(t) > 0;
  const by = Math.round(Math.sin(t));
  art("h....h|.h..h|.h..h|..hh", 8, 3 + by);
  if (open) {
    art("OOOO|OOOOOO|OOOOOOO|OOOOOOOO|.OOOOOOO|..OOOOOO|.OOOOO|.OOOO|..OO", 2, 6 + by);
    art("...OOOO|.OOOOOO|OOOOOOO|OOOOOOOO|OOOOOOO|OOOOOO|.OOOOO|..OOOO|...OO", 12, 6 + by);
    for (const x of [3, 16]) {
      art(glow ? ".YY.|YWWY|YWyY|.YY." : ".rr.|rYYr|rYOr|.rr.", x, 7 + by);
      art(glow ? "yY|YY" : "Yr|rr", x === 3 ? 5 : 15, 12 + by);
    }
  } else {
    art("OOO|OOOOO|OOOOO|.OOOO|..OOO|.OOOO|.OOO|..O", 5, 7 + by);
    art("..OOO|OOOOO|OOOOO|OOOO|OOO|OOOO|.OOO|..O", 12, 7 + by);
    for (const x of [6, 14]) { art("YW|YY", x, 8 + by); art("Y", x + 1, 12 + by); }
  }
  art(".ww.|wKwK|wwww|.ww.|wwww|wTTw|.ww.|.TT.|.ww.|.TT.", 9, 7 + by);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return lantern_moth_8bit;
},
function(){
const flower_florist_8bit = (() => {
  // 花束を抱える花屋さん
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", D: "#4a4a68", G: "#a9adc4", W: "#ffffff", R: "#d02432", r: "#8a1526", O: "#f06a1e",
    Y: "#ffcb3d", y: "#fff09a", B: "#2b4d9c", C: "#3d7fd6", c: "#6fbdf0", I: "#bdeeff", N: "#1d2a5c",
    g: "#2a7a3c", L: "#4aab45", l: "#8bd458", t: "#cc8447", T: "#eab676", h: "#73381f", s: "#f5bd8e",
    P: "#8a4cb8", p: "#f57aa0", w: "#ecd2b8", q: "#43c2b0", a: "#4c6080", A: "#7590ac"
  };
  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function begin() { ctx.clearRect(0, 0, S, S); }
  function end() {}
  function art(rows, x = 0, y = 0) {
    rows.split("|").forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function spark(x, y, p, c, core = "W") {
    if (p <= 0.25) return;
    dot(x, y, core);
    if (p > 0.6) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, c);
  }
  const scene = function (f, t) {
  const bob = f % 18 < 9 ? 0 : 1, sw = Math.round(Math.sin(t * 2));
  art("hh|hh", 3, 2 + bob);
  art(".hhhh|hhhhhh|hhsssh|hsKssK|hssssss|.spssp|..sRs", 4, 3 + bob);
  art(".WWWW.|WgggggW|.ggggg|.ggggg|.ggggg|ggggggg", 4, 10 + bob);
  art(".a..a|.a..a|hh..hh", 4, 16 + (bob && 0) + 0);
  art("..p.Y..|.pypYYP|.ppRYPPP|.LRRRLPy|..LWLpPP|...WLpyp|...wwwwp|...wwww|....ww", 9, 5);
  art("sww|.ss", 10, 13 + bob);
  art("R.R|.R.|R.R", 13 + 0, 13);
  ln(13, 16, 12 + sw, 19, "R"); ln(15, 16, 16 + sw, 19, "R");
  spark(17, 4, pulse(f, 2, 8, 12, 18), "Y", "y");
  spark(19, 12, pulse(f, 14, 20, 24, 30), "Y", "y");
  spark(11, 2, pulse(f, 24, 28, 32, 35), "Y", "y");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return flower_florist_8bit;
}
]);
