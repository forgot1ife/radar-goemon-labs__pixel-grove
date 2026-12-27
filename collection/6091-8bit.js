window.pixelBatch("6091-8bit",[
function(){
const voice_wave_pill_8bit = (() => {
  // 音声波形の録音カプセル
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
  art("...BBBBBBBBBBBB|.BBNNNNNNNNNNNNBB|.BNNNNNNNNNNNNNNB|BNNNNNNNNNNNNNNNNB|BNNNNNNNNNNNNNNNNB|BNNNNNNNNNNNNNNNNB|BNNNNNNNNNNNNNNNNB|.BNNNNNNNNNNNNNNB|.BBNNNNNNNNNNNNBB|...BBBBBBBBBBBB", 2, 6);
  for (let k = 0; k < 5; k++) {
    const h = 1 + Math.round(3 * Math.abs(Math.sin(t * (k % 2 ? 2 : 1) + k * 1.25))) * 2 - (k % 4 ? 0 : 1);
    const n = Math.max(2, Math.min(7, h));
    const x = 6 + k * 2 + (k > 0 ? 0 : 0);
    ln(x, 11 - (n >> 1), x, 11 - (n >> 1) + n - 1, "c");
    dot(x, 11 - (n >> 1), "I");
  }
  if (f % 12 < 6) { dot(17, 9, "C"); dot(17, 12, "C"); }
  for (let k = 0; k < 5; k++) dot(7 + k * 2, 18, (f >> 2) % 5 === k ? "c" : "B");
  spark(3, 3, pulse(f, 2, 6, 9, 13), "c");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return voice_wave_pill_8bit;
},
function(){
const shoebill_stork_8bit = (() => {
  // じっと見つめるハシビロコウ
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
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const scene = function (f, t) {
  const up = f >= 32 && f < 42 && f % 4 < 2 ? 1 : 0;
  art("a.a|.aaa", 3, 2 - up + 1);
  art("..aAAAA|.aAAAAAAA|aAAAAAAAAT|aAAAAAAAATTTT|aAAAAAAAAtTTTTT|.aAAAAAAtTTwTTTT|..aAAAAttttTTwTTT|...aAAA..ttttTTTT|...aAA.....tttTTT|...aAA.........th|...aAAa|..aAAAAa|.aaAAAAaa|aaaaaaaaaaa", 3, 5);
  const shut = (f >= 30 && f < 32) || (f >= 34 && f < 35);
  if (shut) art("aaa|KKK", 8, 7);
  else art("YYY|YKY", 8, 7);
  ln(7, 6, 11, 7, "a");
  ln(12, 11, 17, 13, "h");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return shoebill_stork_8bit;
},
function(){
const soup_dumpling_basket_8bit = (() => {
  // 蒸籠の小籠包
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
  const scene = function (f, t) {
  const j = f % 12 < 6 ? 0 : 1;
  art("...hhhhhhhhhhhh|.hhTTTTTTTTTTTThh|hTThhhhhhhhhhhhTTh|hThhhhhhhhhhhhhhTh", 2, 10);
  const bun = "..tt|.tWWt|tWwWwt|tWwwwwt|.tttt";
  art(bun, 3, 8 + j);
  art(bun, 12, 9 - j);
  art("hTTTTTTTTTTTTTTTTh|htttttttttttttttth|hhhhhhhhhhhhhhhhhh|hTTTtTTTtTTTtTTTTh|.hhhhhhhhhhhhhhhh", 2, 15);
  art("...tt|..tWWt|.tWwWwt|tWWwwwwt|tWwwwwwt|.tttttt", 7, 11 + j);
  for (let k = 0; k < 3; k++) {
    const q = (f + k * 12) % 36;
    const y = 7 - (q / 6 | 0), x = 5 + k * 5 + (q % 12 < 6 ? 0 : 1);
    if (y > 1) { dot(x, y, "G"); dot(x + 1, y - 1, "A"); }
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
return soup_dumpling_basket_8bit;
},
function(){
const knuckle_crack_8bit = (() => {
  // 指の関節ポキポキ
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
  const push = pulse(f, 6, 11, 22, 30), dy = -Math.round(push * 2);
  art("..hh....hh|.hsshhhhssh|hssshhhhsssh|hsshsssshssh|hsshhhhhhssh|hsshsssshssh|.hshhhhhhsh|..hhsssshh|....hhhh", 5, 6 + dy);
  art("WWh|BWWc|.BCcc|..BCC|...BB", 2, 13 + dy);
  art("..hWW|.cWWB|ccCB|CCB|BB", 15, 13 + dy);
  const b = pulse(f, 11, 13, 17, 23);
  if (b > 0) {
    const d = b > 0.6 ? 0 : 1;
    ln(10, 1 + d, 10, 2 + d, "O"); ln(5 - d, 2, 6 - d, 3, "O"); ln(16 + d, 2, 15 + d, 3, "O");
    dot(2, 7 + dy, "O"); dot(19, 7 + dy, "O"); dot(2, 11, "Y"); dot(19, 11, "Y");
  } else {
    spark(10, 2, pulse(f, 25, 28, 31, 35), "Y", "O");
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
return knuckle_crack_8bit;
},
function(){
const medical_trolley_8bit = (() => {
  // 回診の処置ワゴン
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
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const scene = function (f, t) {
  const x = Math.round(Math.sin(t)), s = f % 16 < 8 ? 0 : 1;
  art("DD|hh|yy|hh|hh", 5 + x, 4);
  art("DD|cc|II|cc", 9 + x, 5);
  art(".rr.|GWWG|GRRG|GWWG|GGGG", 12 + x + s, 3);
  ln(5 + x, 9, 5 + x, 16, "D"); ln(16 + x, 9, 16 + x, 16, "D");
  art("GGGGGGGGGGGGGG|DDDDDDDDDDDDDD", 4 + x, 9);
  art(".GWWWG..qqq|GGGGGGG.qIq|........qqq", 5 + x, 11);
  art("GGGGGGGGGGGGGG|DDDDDDDDDDDDDD", 4 + x, 14);
  ln(18 + x, 6, 18 + x, 9, "D"); dot(17 + x, 9, "D"); dot(17 + x, 6, "D");
  for (const wx of [4, 15]) {
    art(".KK|KKK|KK", wx + x, 16);
    const k = ((f >> 2) % 4);
    dot(wx + x + [0, 1, 2, 1][k], 17 + [0, -1, 0, 1][k], "G");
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
return medical_trolley_8bit;
},
function(){
const electric_fondue_pot_8bit = (() => {
  // 電気フォンデュ鍋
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
  const scene = function (f, t) {
  art("R|.G|..G|...G|....G", 3, 4);
  art("....C|...G|..G|.G|G", 14, 4);
  art(".YYYYYYYYYYYY|hyYyYYYYyYYyYh|hYhYhhhhhYhhYh|KhthhhhhhhhhhhK|KhtthhhhhhhhhhK|.hhtthhhhhhhh|..hhhhhhhhhh", 3, 9);
  art("DDDDDDDDDDDDDD|DGDDDDDDDDDRDD|KDDDDDDDDDDDDK", 4, 16);
  dot(15, 17, f % 12 < 6 ? "O" : "r");
  dot(18, 17, "D"); dot(19, 18, "D");
  const b = (f % 9) / 3 | 0, bx = [7, 11, 13, 9][(f / 9 | 0) % 4];
  if (b === 0) dot(bx, 9, "y"); else if (b === 1) art(".y|yWy", bx - 1, 8); else { dot(bx - 1, 8, "y"); dot(bx + 1, 8, "y"); }
  for (let k = 0; k < 2; k++) {
    const q = (f + k * 18) % 36, y = 7 - (q / 7 | 0);
    if (y > 1) { dot(8 + k * 4 + (q % 8 < 4 ? 0 : 1), y, "G"); dot(9 + k * 4, y - 1, "G"); }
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
return electric_fondue_pot_8bit;
},
function(){
const sand_castle_flag_8bit = (() => {
  // 砂浜の砂の城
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
  ln(11, 2, 11, 8, "h");
  art(f % 8 < 4 ? "RRR|RRRRR|RR" : "RR|RRRRr|RRR.r", 12, 2);
  art("T.TT.T|TTTTTT|TTTTTt|TTTTTt|TTttTt|TtKKtt|TtKKtt", 8, 8);
  art("T.T.T|TTTTt|TTTTt|TtTTt|TtTTt|TTTTt", 3, 11);
  art("T.T.T|TTTTt|TTTTt|TTtTt|TTtTt|TTTTt", 14, 11);
  dot(10, 11, "h"); dot(11, 11, "h");
  art("..TTTTTTTTTTTT|tTTTTtTTTTtTTTTt|.tttttttttttttt", 3, 16);
  const w = f % 12 < 6 ? 0 : 1;
  art("..I|.cWc|cCCCc", 1, 15 + w);
  art(".I|cWc|CCCc", 17, 16 - w);
  spark(3, 8, pulse(f, 2, 6, 8, 12), "c"); spark(18, 6, pulse(f, 14, 18, 20, 23), "c");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return sand_castle_flag_8bit;
},
function(){
const ink_swatch_cards_8bit = (() => {
  // インク見本カード束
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
  const scene = function (f, t) {
  const s = Math.round(Math.sin(t));
  const on = k => pulse((f - k * 16 + 48) % 48, 0, 4, 10, 16) > 0.5;
  art("DDDDD|DWWWWD|DWWWWWD|.DWWWWD|.DWWWWWD|..DWWWWD|..DWWWWWD|...DWWWWD|...DWWWW", 2 + s, 4);
  art("...DDDDD|..DWWWWD|.DWWWWWD|.DWWWWD|DWWWWWD|DWWWWD|.DWWWD|.DWWD", 11 + s, 4);
  art("DDDDDD|DWWWWD|DWWWWD|DWWWWD|DWWWWD|DWWWWD|DWWWWD|DGWWWD|DGWWWD|DGWWWD|DGWWWD|DGWWWD|DDDDDD", 8 + s, 3);
  art(on(0) ? ".cc|cIcc|cccC|.CC" : ".CC|CcCC|CCCB|.BB", 4 + s, 6);
  art(on(1) ? ".ll|llyl|llll|.LL" : ".LL|LlLL|LLLg|.gg", 9 + s, 5);
  art(on(2) ? ".pp|pWpp|pppP|.PP" : ".PP|PpPP|PPPr|.rr", 14 + s, 6);
  art(".DDDD|DGGGGD|DG..GD|DG..GD|.DDDD", 8, 15);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return ink_swatch_cards_8bit;
},
function(){
const corner_shelf_8bit = (() => {
  // 角置きの三角飾り棚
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
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const scene = function (f, t) {
  const s = Math.round(Math.sin(t * 2));
  ln(11, 2, 11, 19, "h");
  for (const y of [7, 13, 18]) {
    art("......TTTTTT|...TTTTTTTTTTTT|tttttttttttttttttt|.hhhhhhhhhhhhhhhh", 2, y - 2);
  }
  ln(2, 4, 2, 19, "h"); ln(19, 4, 19, 19, "h");
  art(".l|lLl|.L", 4 + s, 6);
  art("tOt|.O", 4, 9);
  art(".CCC|CWWWC|CWWWC|CWWWC|.CCC", 12, 6);
  const k = (f / 6 | 0) % 8;
  const d = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][k];
  dot(14, 8, "K"); dot(14 + d[0], 8 + d[1], "K");
  art("R.C.g|RYCYg|RRCBg", 5, 13);
  art(".q|qqq|qqq", 13, 14);
  art("pp|pp", 8 + s, 3);
  dot(10 + s, 2, "p");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return corner_shelf_8bit;
},
function(){
const dna_gel_comb_8bit = (() => {
  // DNA抽出の試験管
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
  art("GGGGGGGGGG|DWWWWWWWWD", 6, 2);
  for (let y = 4; y <= 17; y++) {
    dot(7, y, "D"); dot(14, y, "D");
    for (let x = 8; x <= 13; x++) dot(x, y, y < 6 ? "W" : y < 11 ? "I" : x > 11 ? "C" : "c");
    dot(8, y, "W");
  }
  art("D......D|.DCCCCD|..DDDD", 7, 18);
  const l = Math.round(Math.sin(t)), w = f % 16 < 8 ? 0 : 1;
  art(w ? ".W.WW|WWWWWW|.WW.W" : "WW.W.|.WWWWW|W.WW", 8, 9 + l);
  dot(10 + w, 8 + l, "W");
  [[9, 0], [12, 16], [10, 32]].forEach(([x, lag]) => {
    const q = (f + lag) % 48;
    dot(x + (q % 8 < 4 ? 0 : 1), 18 - (q >> 2), "W");
  });
  spark(17, 6, pulse(f, 4, 9, 13, 18), "c"); spark(4, 14, pulse(f, 26, 31, 35, 40), "c");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dna_gel_comb_8bit;
}
]);
