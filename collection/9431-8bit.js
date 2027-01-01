window.pixelBatch("9431-8bit",[
function(){
const ani_budgie_blue_8bit = (() => {
  const S = 24, N = 36;
  const K = "#141c33";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    W: "#ffffff", c: "#d9eeff",
    B: "#36b6f5", b: "#1d7ed4", d: "#154ea3", n: "#1f2e4d",
    Y: "#ffc83d", o: "#e69422", E: "#121521",
    R: "#8c562b", r: "#5e361a", G: "#4fd15a", g: "#238a34"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) px(ox + i, oy + j, P[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const head = [
    "..WWWW..",
    ".WnWnWW.",
    "WWnWnWnW",
    "WBEWWWWn",
    "YBBWnnWn",
    ".bBBWcW."
  ];

  const body = [
    ".BBBBWnn.",
    "cBBBBnWnW",
    "cBBBWWnWn",
    "cBBbnWnWb",
    "cBBbbnWbb",
    ".BBbbnbb.",
    "..b..bbb."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    // Brown perch branch + leaf
    paint(["RRRRRRRRRRRR"], 4, 16);
    paint(["rrrrrrrrrrrr"], 4, 17);
    px(4, 15, P.G); px(5, 15, P.G); px(4, 14, P.g);

    // Long cobalt tail dipping below perch with gentle tick
    const tw = Math.round(Math.sin(ph * 2));
    px(13, 16, P.b); px(14, 16, P.d);
    px(14, 17, P.b); px(15, 17, P.d);
    px(15, 18, P.d); px(16, 18, P.b);
    px(16 + (tw > 0 ? 1 : 0), 19, P.d); px(17 + (tw > 0 ? 1 : 0), 19, P.d);

    // Plump sky-blue body & barred wing
    paint(body, 7, 9);
    px(9, 16, P.o); px(12, 16, P.o);

    // Lively wing flutter
    const flap = f % 12 < 6 ? (f % 2 === 0 ? 1 : 0) : 0;
    if (flap) {
      px(14, 9, P.W); px(15, 9, P.n);
      px(16, 10, P.W); px(16, 11, P.n);
    }

    // Head cute tilt + vertical chirp bob
    const tilt = Math.sin(ph * 2) > 0.35 ? -1 : (Math.sin(ph * 2) < -0.65 ? 1 : 0);
    const hb = f % 18 >= 4 && f % 18 <= 7 ? 0 : 0;
    paint(head, 6 + tilt, 3 + hb);
    px(5 + tilt, 7 + hb, P.o);

    // Eye blink
    if (f === 26 || f === 27) {
      px(8 + tilt, 6 + hb, P.E);
    } else {
      px(8 + tilt, 6 + hb, P.E);
      px(9 + tilt, 6 + hb, P.W);
    }
    px(9 + tilt, 7 + hb, P.d);

    // Tiny musical chirp dot
    if (f >= 10 && f <= 16) {
      px(3, 5 - Math.floor((f - 10) / 3), P.Y, true);
    }
    if (f >= 28 && f <= 32) {
      px(3, 6 - (f % 2), P.B, true);
    }

    flush();
    return canvas;
  };
})();
return ani_budgie_blue_8bit;
},
function(){
const ani_red_fox_cub_8bit = (() => {
  const S = 24, N = 36;
  const K = "#24141c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    O: "#ff7e29", o: "#e0561b", d: "#ab3212",
    W: "#fff8eb", w: "#e8d6c5",
    C: "#2e2430", P: "#ff9ea8", E: "#1a111a"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) px(ox + i, oy + j, P[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const head = [
    "..C...C.",
    "..OP.PO.",
    "..OOOOo.",
    ".OOEOOOo",
    "COOWWWoo",
    ".WWWWWw."
  ];

  const body = [
    "..WWOO..",
    ".WWOOOo.",
    ".WWOOOO.",
    "..OOddO.",
    "..CC.CC."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    // Smoothly waving huge fluffy orange & white-tipped tail
    const sw = Math.round(Math.sin(ph * 2));
    const swTip = Math.round(Math.sin(ph * 2 - 0.6));
    const tailRows = [
      "..WW.",
      ".WWw.",
      ".OOW.",
      "OOOo.",
      "OOoo.",
      "oood."
    ];
    for (let j = 0; j < tailRows.length; j++) {
      const dx = j < 2 ? swTip : (j < 4 ? sw : 0);
      const row = tailRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(14 + i + dx, 10 + j, P[ch]);
      }
    }

    paint(body, 7, 12);
    px(8, 17, P.C); px(9, 17, P.C);
    px(12, 17, P.C); px(13, 17, P.C);
    px(10, 17, P.d);

    // Subtle breathing bob + ear twitch
    const hb = (f % 18 >= 6 && f % 18 <= 9) ? 1 : 0;
    paint(head, 4, 6 + hb);
    if (f >= 12 && f <= 16) {
      px(6, 5 + hb, P.C); px(6, 6 + hb, P.O);
    }
    if (f >= 20 && f <= 23) {
      px(10, 5 + hb, P.C);
    }

    if (f === 27 || f === 28) {
      px(7, 9 + hb, P.E);
    } else {
      px(7, 9 + hb, P.E); px(8, 9 + hb, P.W);
    }
    px(4, 10 + hb, P.C);

    flush();
    return canvas;
  };
})();
return ani_red_fox_cub_8bit;
},
function(){
const ani_asian_black_bear_8bit = (() => {
  const S = 24, N = 48;
  const K = "#0f0f17";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    L: "#5c6480", B: "#3a4054", b: "#262a3a",
    W: "#fffaf2", w: "#d6deed",
    T: "#d9a97c", t: "#a6754e", P: "#ff9ea8", E: "#12121a"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) px(ox + i, oy + j, P[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const head = [
    ".LB.....BL.",
    "BtBBLBLBBtB",
    ".BBLLBBBBb.",
    ".BBEBBBEBb.",
    ".BBBTTTbbb.",
    ".bBBTETbbb.",
    "..BBTTTbb.."
  ];

  // Bold white crescent moon chest mark
  const body = [
    ".BWWBBBWWB.",
    "BBWBBBBBWbb",
    "BBLWWWWWbbb",
    "BBBBWWWbbbB",
    "BBBBBBBbbbB",
    "bBBBBBBbbb.",
    ".BBB..BBBb."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    // Cute waving left paw raised up
    const wave = Math.sin(ph * 4);
    const wx = wave > 0.35 ? -1 : wave < -0.35 ? 1 : 0;
    px(7, 13, P.B);
    px(6, 12, P.B);
    px(5 + wx, 11, P.L); px(6 + wx, 11, P.B);
    px(5 + wx, 10, P.L); px(6 + wx, 10, P.T);

    // Chunky seated bear body with crisp moon crescent
    paint(body, 7, 12);
    // Right resting arm & cute sitting feet
    px(17, 13, P.B); px(17, 14, P.B); px(17, 15, P.b); px(17, 16, P.b);
    px(8, 19, P.b); px(9, 19, P.T); px(10, 19, P.b);
    px(13, 19, P.b); px(14, 19, P.T); px(15, 19, P.b);

    // Head subtle gentle sway
    const hx = Math.sin(ph * 2) > 0.6 ? 1 : 0;
    paint(head, 7 + hx, 4);
    // Shiny eyes + blink
    if (f >= 36 && f <= 38) {
      px(10 + hx, 7, P.E); px(14 + hx, 7, P.E);
    } else {
      px(10 + hx, 7, P.E); px(11 + hx, 7, P.W);
      px(13 + hx, 7, P.W); px(14 + hx, 7, P.E);
    }
    px(12 + hx, 9, P.E);

    flush();
    return canvas;
  };
})();
return ani_asian_black_bear_8bit;
},
function(){
const ani_red_king_crab_8bit = (() => {
  const S = 24, N = 40;
  const K = "#260b10";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    R: "#f03c32", r: "#c9202b", d: "#8c1322",
    O: "#ff864f", W: "#fff2e6", E: "#17111a", I: "#ccf4ff"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) px(ox + i, oy + j, P[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const shell = [
    "..W.W.W..",
    ".ORORORO.",
    "RRWROWRRr",
    "RRRRRRRrr",
    "RRrrrrrRr",
    ".rdddddr."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    const bob = Math.sin(ph * 2) > 0.5 ? 1 : 0;
    const snipL = Math.sin(ph * 4) > 0 ? 1 : 0;
    const snipR = Math.sin(ph * 4 + 1.4) > 0 ? 1 : 0;
    const lRaise = Math.sin(ph * 2) > 0 ? -1 : 0;

    // Left arm + snipping claw
    px(7, 11 + bob, P.r); px(6, 10 + bob, P.R); px(5, 9 + lRaise, P.R);
    px(5, 8 + lRaise, P.O); px(4, 7 + lRaise, P.R); px(6, 7 + lRaise, P.O);
    if (snipL) { px(4, 6 + lRaise, P.W); px(7, 6 + lRaise, P.W); }
    else { px(5, 6 + lRaise, P.W); px(6, 6 + lRaise, P.W); }

    // Right arm + snipping claw (offset rhythm)
    px(16, 11 + bob, P.r); px(17, 10 + bob, P.R); px(18, 9 - lRaise, P.R);
    px(18, 8 - lRaise, P.O); px(17, 7 - lRaise, P.O); px(19, 7 - lRaise, P.R);
    if (snipR) { px(16, 6 - lRaise, P.W); px(19, 6 - lRaise, P.W); }
    else { px(17, 6 - lRaise, P.W); px(18, 6 - lRaise, P.W); }

    // Walking legs alternating up/down
    const w1 = Math.sin(ph * 4) > 0 ? 0 : 1;
    const w2 = Math.sin(ph * 4 + 1.8) > 0 ? 0 : 1;
    px(6, 13 + bob, P.R); px(5, 13 + bob, P.r); px(4, 14 + w1, P.d); px(3, 15 + w1, P.d);
    px(6, 15 + bob, P.R); px(5, 16 - w2, P.r); px(4, 17 - w2, P.d);
    px(7, 16 + bob, P.r); px(6, 17 + w1, P.d); px(6, 18 + w1, P.W);

    px(17, 13 + bob, P.R); px(18, 13 + bob, P.r); px(19, 14 + w2, P.d); px(20, 15 + w2, P.d);
    px(17, 15 + bob, P.R); px(18, 16 - w1, P.r); px(19, 17 - w1, P.d);
    px(16, 16 + bob, P.r); px(17, 17 + w2, P.d); px(17, 18 + w2, P.W);

    paint(shell, 7, 10 + bob);
    px(9, 13 + bob, P.E); px(13, 13 + bob, P.E);
    px(9, 12 + bob, P.W); px(13, 12 + bob, P.W);

    // Rising crab bubbles
    const by = 9 - Math.floor((f % 20) * 0.35);
    if (by >= 3) px(11 + (f % 20 > 10 ? 1 : 0), by, P.I, true);

    flush();
    return canvas;
  };
})();
return ani_red_king_crab_8bit;
},
function(){
const ani_turban_shell_8bit = (() => {
  const S = 24, N = 32;
  const K = "#192116";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    L: "#d7ebba", G: "#83a871", g: "#4e704c", d: "#29402e",
    B: "#8f6e4a", b: "#5c4228",
    W: "#fffaf0", C: "#ebd8bf", A: "#b88a58",
    I: "#d6f7ff", c: "#88d9f2"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) px(ox + i, oy + j, P[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  // Spiky horned turban shell with crisp spiral operculum lid
  const shell = [
    ".....LG.......",
    "....gGGg..L...",
    "...LGGBggGGg..",
    ".LgGBGGbGGBg..",
    "..gGGLGGBBBg..",
    "LGGGBgWWWWCCb.",
    "gggBGWWAAWWCb.",
    ".dgBGWAWWAWCb.",
    "..ggbWWAAWWCg.",
    "...gbBWWWWCCd.",
    "....dbBCCCdd..",
    ".....dddddd..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    const rx = Math.round(Math.sin(ph) * 0.6);
    paint(shell, 5 + rx, 6);

    // Extra rugged shell horn spikes
    px(9 + rx, 5, P.L);
    px(4 + rx, 10, P.L);
    px(16 + rx, 7, P.L);

    const sh = Math.floor(f / 4) % 5;
    px(8 + rx + sh, 8, P.L);

    const b1y = 14 - Math.floor((f % 16) * 0.6);
    if (b1y >= 5) {
      px(3, b1y, P.I, true);
      if (f % 16 < 8) px(4, b1y + 1, P.c, true);
    }
    const b2y = 13 - Math.floor(((f + 8) % 16) * 0.55);
    if (b2y >= 4) {
      px(20, b2y, P.I, true);
    }

    if (Math.sin(ph * 2) > 0.6) {
      px(13 + rx, 12, P.W);
      px(18 + rx, 6, P.I, true);
    }

    flush();
    return canvas;
  };
})();
return ani_turban_shell_8bit;
},
function(){
const ani_yellowtail_fish_8bit = (() => {
  const S = 24, N = 24;
  const K = "#0f1e36";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    B: "#1c7ad9", b: "#144ea3", d: "#12346e",
    S: "#8fb7d9", L: "#d6ebff", W: "#ffffff",
    Y: "#ffd43b", o: "#e6a119", E: "#121521",
    I: "#ccf4ff"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) px(ox + i, oy + j, P[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const body = [
    ".....BBBBbb.",
    "...BBBBBBBBb",
    ".bBBLBBBBBBb",
    "BEWYYYYYYYYY",
    "bLLWWWWWWWWL",
    ".LLWWWWWWWSL",
    "...SSLLSSSo.",
    ".....SS..o.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    const bob = Math.round(Math.sin(ph));
    const sy = 8 + bob;
    // Dorsal fin top
    px(10, sy - 1, P.b); px(11, sy - 1, P.b); px(12, sy - 1, P.B);
    // Yellowtail body
    paint(body, 4, sy);
    // Eye glint
    px(5, sy + 3, P.E); px(6, sy + 3, P.W);
    // Tiny shimmering fin flutter
    const ff = Math.sin(ph * 2) > 0 ? 0 : 1;
    px(8, sy + 4 + ff, P.Y); px(9, sy + 4 + ff, P.o);

    // Forked tail swishing vigorously
    const tw = Math.round(Math.sin(ph * 2));
    px(16, sy + 2 + (tw > 0 ? 0 : 1), P.b);
    px(16, sy + 3, P.Y);
    px(16, sy + 4 + (tw < 0 ? 0 : -1), P.d);
    px(17, sy + 1 + tw, P.b); px(18, sy + 1 + tw, P.d);
    px(17, sy + 2 + tw, P.B);
    px(17, sy + 4 + tw, P.b);
    px(17, sy + 5 + tw, P.d); px(18, sy + 5 + tw, P.d);

    // Blue water trail bubbles drifting right
    const bx1 = 19 + Math.floor((f % 12) / 5);
    if (bx1 <= 21) px(bx1, 10 - Math.floor((f % 12) / 6), P.I, true);
    const bx2 = 18 + Math.floor(((f + 6) % 12) / 4);
    if (bx2 <= 21) px(bx2, 14, P.L, true);

    flush();
    return canvas;
  };
})();
return ani_yellowtail_fish_8bit;
},
function(){
const ani_pufferfish_cute_8bit = (() => {
  const S = 24, N = 40;
  const K = "#291b14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    T: "#c7945c", t: "#9e693a", d: "#5e371a",
    W: "#fff8eb", c: "#fae5c3", s: "#d9b98f",
    P: "#ff8c9e", E: "#17111a",
    F: "#ffd97d", f: "#e3ab44", I: "#d4f5ff"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) px(ox + i, oy + j, P[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const fishBase = [
    "...dTdTd...",
    "..tTdTdTt..",
    ".tTTtTTtTt.",
    ".TWETdTTtt.",
    "PWWWWcTTtt.",
    "cWWWWWWcdt.",
    ".WWWWWccss.",
    "..cccWsss..",
    "...sss.s..."
  ];

  const fishPuff = [
    "....TdTdT....",
    "..tTTdTdTTt..",
    ".tTTtTTtTTtt.",
    ".TWETdTdTTtt.",
    "PWWWWWcTTttt.",
    "cWWWWWWWcdtt.",
    ".WWWWWWccdss.",
    ".ccWWWWWccss.",
    "..ccWWccsss..",
    "...sssssss..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    const puff = Math.sin(ph) > 0.15;
    const bob = Math.round(Math.sin(ph * 2) * 0.5);
    const flap = Math.sin(ph * 6) > 0 ? 0 : 1;

    if (puff) {
      paint(fishPuff, 4, 7 + bob);
      // Big cute dark eye with bright glint
      px(6, 10 + bob, P.W); px(7, 10 + bob, P.E);
      px(6, 11 + bob, P.E); px(7, 11 + bob, P.E);
      px(17, 10 + bob + flap, P.F); px(18, 9 + bob + flap, P.f);
      px(17, 11 + bob, P.F); px(18, 12 + bob - flap, P.f);
      px(11, 12 + bob + flap, P.F); px(12, 12 + bob + flap, P.f);
      px(9, 6 + bob, P.F); px(10, 6 + bob, P.f);
    } else {
      paint(fishBase, 5, 7 + bob);
      px(7, 10 + bob, P.W); px(8, 10 + bob, P.E);
      px(7, 11 + bob, P.E); px(8, 11 + bob, P.E);
      px(16, 10 + bob + flap, P.F); px(17, 9 + bob + flap, P.f);
      px(16, 11 + bob, P.F); px(17, 12 + bob - flap, P.f);
      px(11, 12 + bob + flap, P.F); px(12, 12 + bob + flap, P.f);
      px(10, 6 + bob, P.F); px(11, 6 + bob, P.f);
    }

    const by = 11 - Math.floor((f % 20) * 0.45);
    if (by >= 4 && by <= 10) px(2 + (f % 20 > 10 ? 1 : 0), by, P.I, true);

    flush();
    return canvas;
  };
})();
return ani_pufferfish_cute_8bit;
},
function(){
const ani_king_dragonfly_8bit = (() => {
  const S = 24, N = 24;
  const K = "#12151f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    G: "#43d962", g: "#1f993e", Y: "#ffe03d", y: "#d9a91c",
    B: "#252938", b: "#474f6b",
    W: "#f0fbff", I: "#a8e3fa", c: "#6ebee3"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    const hover = Math.round(Math.sin(ph) * 0.7);
    const wShift = f % 2 === 0 ? 0 : 1;

    // Translucent 4-wing buzz (upper-right & lower-left pairs)
    const wingA = [
      [10, 8], [11, 7], [12, 6], [13, 5], [14, 4], [15, 4],
      [11, 8], [12, 7], [13, 6], [14, 5], [15, 5],
      [13, 8], [14, 7], [15, 6], [16, 6], [17, 5], [18, 5],
      [13, 9], [14, 8], [15, 7], [16, 7], [17, 6]
    ];
    for (let i = 0; i < wingA.length; i++) {
      const [wx, wy] = wingA[i];
      px(wx + (wShift && i > 10 ? 0 : 0), wy + hover + (i < 11 ? -wShift : wShift), i % 3 === 0 ? P.W : P.I);
    }
    // Lower-left pair
    const wingB = [
      [8, 10], [7, 11], [6, 12], [5, 13], [4, 14], [4, 15],
      [9, 10], [8, 11], [7, 12], [6, 13], [5, 14],
      [9, 12], [8, 13], [7, 14], [6, 15], [5, 16],
      [10, 12], [9, 13], [8, 14], [7, 15], [6, 16]
    ];
    for (let i = 0; i < wingB.length; i++) {
      const [wx, wy] = wingB[i];
      px(wx + (i < 11 ? -wShift : wShift), wy + hover, i % 3 === 0 ? P.W : P.c);
    }

    // Slender jet-black & vivid-yellow striped abdomen extending down-right
    const segs = [
      [10, 9, P.Y], [11, 10, P.B], [12, 11, P.Y], [13, 12, P.B],
      [14, 13, P.Y], [15, 14, P.B], [16, 15, P.Y], [17, 16, P.B],
      [18, 17, P.Y], [19, 18, P.B]
    ];
    for (let i = 0; i < segs.length; i++) {
      const [sx, sy, sc] = segs[i];
      px(sx, sy + hover, sc);
      if (i < 7) px(sx, sy + 1 + hover, sc === P.Y ? P.y : P.b);
    }

    // Big emerald-green compound eyes head at upper-left
    px(8, 7 + hover, P.G); px(9, 7 + hover, P.g);
    px(7, 8 + hover, P.G); px(8, 8 + hover, P.G); px(9, 8 + hover, P.B);
    px(8, 9 + hover, P.Y); px(9, 9 + hover, P.B);
    // Eye sparkle
    px(7, 7 + hover, P.W);

    // Subtle motion ticks beside hovering wings
    if (f % 4 < 2) {
      px(17, 3 + hover, P.W, true);
      px(3, 13 + hover, P.W, true);
    }

    flush();
    return canvas;
  };
})();
return ani_king_dragonfly_8bit;
},
function(){
const ani_red_dragonfly_8bit = (() => {
  const S = 24, N = 32;
  const K = "#290e14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    R: "#f03232", r: "#c21b24", d: "#8a121d", h: "#ff7a6b",
    W: "#ffffff", I: "#d4f0ff", c: "#8cc9f0"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    const bob = Math.round(Math.sin(ph));
    const fl = f % 2 === 0 ? 0 : 1;

    // Wide delicate 4 swept wings (distinct forewing + hindwing, not an X!)
    // Upper pair swept left-upward
    const foreUL = [
      [12, 8], [11, 7], [10, 6], [9, 5], [8, 5], [7, 5], [6, 5], [5, 6],
      [11, 8], [10, 7], [9, 6], [8, 6], [7, 6], [6, 6]
    ];
    for (let i = 0; i < foreUL.length; i++) {
      const [wx, wy] = foreUL[i];
      px(wx, wy + bob - fl, i % 3 === 0 ? P.W : P.I);
    }
    const hindUL = [
      [10, 9], [9, 8], [8, 8], [7, 8], [6, 9], [5, 9],
      [9, 9], [8, 9], [7, 9]
    ];
    for (let i = 0; i < hindUL.length; i++) {
      const [wx, wy] = hindUL[i];
      px(wx, wy + bob + (fl ? 0 : 0), i % 2 === 0 ? P.W : P.c);
    }

    // Lower pair swept right-downward (asymmetric foreshortening)
    const foreLR = [
      [14, 10], [15, 10], [16, 10], [17, 11], [18, 11], [19, 12],
      [14, 11], [15, 11], [16, 11], [17, 12], [18, 12]
    ];
    for (let i = 0; i < foreLR.length; i++) {
      const [wx, wy] = foreLR[i];
      px(wx, wy + bob + fl, i % 3 === 0 ? P.W : P.I);
    }
    const hindLR = [
      [13, 12], [14, 12], [15, 13], [16, 13], [17, 14], [18, 14],
      [13, 13], [14, 13], [15, 14], [16, 14]
    ];
    for (let i = 0; i < hindLR.length; i++) {
      const [wx, wy] = hindLR[i];
      px(wx, wy + bob - (fl ? 0 : 0), i % 2 === 0 ? P.W : P.c);
    }

    // Slender scarlet-red abdomen extending down-left
    const segs = [
      [12, 10, P.R], [11, 11, P.r], [10, 12, P.R], [9, 13, P.d],
      [8, 14, P.R], [7, 15, P.r], [6, 16, P.R], [5, 17, P.d], [4, 18, P.r]
    ];
    for (let i = 0; i < segs.length; i++) {
      const [sx, sy, sc] = segs[i];
      px(sx, sy + bob, sc);
      if (i < 4) px(sx + 1, sy + bob, P.h);
    }

    // Broad rounded scarlet compound eyes head at upper-right
    px(13, 7 + bob, P.R); px(14, 7 + bob, P.h); px(15, 7 + bob, P.r);
    px(12, 8 + bob, P.r); px(13, 8 + bob, P.R); px(14, 8 + bob, P.R); px(15, 8 + bob, P.R);
    px(13, 9 + bob, P.d); px(14, 9 + bob, P.r);
    px(14, 6 + bob, P.W);

    if (f % 6 < 2) px(4, 4 + bob, P.W, true);

    flush();
    return canvas;
  };
})();
return ani_red_dragonfly_8bit;
},
function(){
const ani_giant_stag_8bit = (() => {
  const S = 24, N = 40;
  const K = "#0e0e16";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    H: "#94a8cf", L: "#53607d", B: "#2c3242", b: "#1d202e", W: "#ebf2ff"
  };

  function px(x, y, col, isOver) {
    x = Math.round(x); y = Math.round(y);
    if (!col || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    if (isOver) over.push([x, y, col]);
    else g[y * S + x] = col;
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) px(ox + i, oy + j, P[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const [x, y, c] = over[i];
      out[y * S + x] = c;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const thoraxAndBody = [
    "..LBBBBBL..",
    ".LLBBBBBbb.",
    ".LBBBBBBbb.",
    "..BBBBbbb..",
    ".LLBHBLLbb.",
    ".LBHBbBBbb.",
    ".LBBBbBBbb.",
    ".BBBBbBBbb.",
    "..BBBbbBb..",
    "...bbbbb..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    // 6 sturdy stag beetle legs
    const legShift = Math.sin(ph * 2) > 0.7 ? 1 : 0;
    px(6, 10 - legShift, P.B); px(5, 9 - legShift, P.L); px(4, 8 - legShift, P.b);
    px(17, 10 - legShift, P.B); px(18, 9 - legShift, P.L); px(19, 8 - legShift, P.b);
    px(6, 13, P.B); px(5, 13, P.b); px(4, 14, P.b);
    px(17, 13, P.B); px(18, 13, P.b); px(19, 14, P.b);
    px(7, 16, P.B); px(6, 17, P.b); px(5, 18, P.b);
    px(16, 16, P.B); px(17, 17, P.b); px(18, 18, P.b);

    paint(thoraxAndBody, 6, 9);

    // Boldly opening & snapping giant curved mandibles
    const open = Math.sin(ph * 2) > 0.3 ? 2 : (Math.sin(ph * 2) > -0.3 ? 1 : 0);
    px(8 - (open > 0 ? 1 : 0), 8, P.L);
    px(7 - open, 7, P.H); px(7 - open, 6, P.L);
    px(7 - open, 5, P.L); px(8 - open, 4, P.H); px(9 - open, 4, P.H);
    px(8 - open, 6, P.B);

    px(15 + (open > 0 ? 1 : 0), 8, P.L);
    px(16 + open, 7, P.H); px(16 + open, 6, P.L);
    px(16 + open, 5, P.L); px(15 + open, 4, P.H); px(14 + open, 4, P.H);
    px(15 + open, 6, P.B);

    // Crisp sweeping metallic specular sheen
    const sy = 10 + (Math.floor(f / 5) % 6);
    if (sy >= 10 && sy <= 15) {
      px(9, sy, P.W);
      px(10, sy + 1, P.H);
    }

    flush();
    return canvas;
  };
})();
return ani_giant_stag_8bit;
}
]);
