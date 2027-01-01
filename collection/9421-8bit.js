window.pixelBatch("9421-8bit",[
function(){
const drink_berry_lassi_8bit = (() => {
  const S = 24, N = 48;
  const K = "#241126";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    W: "#fff8fc", w: "#f2e0eb", c: "#d9c2d8", g: "#8ea0bd", d: "#5c6d8c",
    R: "#e62c50", r: "#bd1a3d", b: "#ff6685", p: "#ffa8bc", q: "#ffd6e2",
    M: "#38b85a", m: "#1e7a3a", l: "#7ce07a",
    s: "#ff4f78", t: "#ff9ab3", e: "#fff2a8",
    B: "#dff7ff", Y: "#fff7c2"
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

  const glass = [
    "cWWWWWWWWWWg",
    "wWWWWWWWWwwg",
    "wWWWWWwwwqwg",
    "wWWWqqqqppwg",
    ".wqqpppbbbw.",
    ".wpbbbRRRRg.",
    ".wRbbRRRRrg.",
    ".wRRRRRRRrg.",
    ".wRRRbbRRrg.",
    ".wRRRRRrrrg.",
    "..wgrrrrrd..",
    "..wggddddg.."
  ];

  const straw = [
    "..st",
    ".ts.",
    ".st.",
    "ts..",
    "st.."
  ];

  const mint = [
    ".lM...",
    "lMM.Ml",
    ".mmMMm",
    "..mm.."
  ];

  const berry = [
    ".lM.",
    "bReR",
    "RRRR",
    ".rR."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    paint(straw, 12, 2);
    paint(glass, 6, 9);
    paint(mint, 4, 6);
    paint(berry, 14, 6);

    const waveShift = Math.round(Math.sin(ph));
    for (let x = 7; x <= 16; x++) {
      const wy = 12 + Math.round(Math.sin(ph * 2 + x * 0.7) * 0.65);
      if (wy >= 11 && wy <= 13) px(x, wy, x % 2 === 0 ? P.q : P.p);
    }

    const shimmerX = 7 + (Math.floor(f / 4) % 9);
    if (shimmerX >= 7 && shimmerX <= 15) {
      px(shimmerX, 15, P.b);
      if (shimmerX + 1 <= 15) px(shimmerX + 1, 14, P.p);
    }

    const dropY1 = 12 + (Math.floor(f / 8) % 6);
    px(7, dropY1, P.B);
    const dropY2 = 11 + ((Math.floor(f / 12) + 3) % 6);
    px(15, dropY2, P.B);

    if (f >= 6 && f <= 16) {
      px(10 + waveShift, 10, P.W);
    }

    const sp = Math.sin(ph * 2);
    if (sp > 0.45) {
      px(4, 4, P.Y, true);
      if (sp > 0.8) {
        px(3, 4, P.W, true);
        px(5, 4, P.W, true);
        px(4, 3, P.W, true);
        px(4, 5, P.W, true);
      }
    }
    const sp2 = Math.sin(ph * 2 + 2.4);
    if (sp2 > 0.55) {
      px(19, 10, P.B, true);
      if (sp2 > 0.85) px(19, 9, P.W, true);
    }

    flush();
    return canvas;
  };
})();
return drink_berry_lassi_8bit;
},
function(){
const drink_spinach_smoothie_8bit = (() => {
  const S = 24, N = 48;
  const K = "#12241a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    L: "#a7f086", l: "#6ed152", G: "#2f9c3d", g: "#1d6e2e", d: "#144a22",
    W: "#f4fff7", c: "#bde6d4", s: "#679c86", b: "#3f6356",
    I: "#e6fbff", i: "#96e0f0", j: "#59b4cf",
    B: "#8a522a", k: "#c2f25e", K: "#54b82e", C: "#fffad1",
    t: "#298a42", w: "#d9ffcf", Y: "#fff7b8"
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

  const glass = [
    "cWWWWWWWWWWs",
    "cLLllLLllLGs",
    "cLGggggGGGLs",
    "cLGGGGGGGgGs",
    "cLGGGgGGGgGs",
    "cLGGgGGgGGgs",
    "cLGGGGgGGGgs",
    "cLGGGgGGGgds",
    "cLGGgGGGGgds",
    "cLGgGGggGgds",
    ".sggdddddgb.",
    ".sccbbbbccs."
  ];

  const straw = [
    "..wt",
    ".tw.",
    ".wt.",
    "tw..",
    "wt..",
    "tw.."
  ];

  const kiwi = [
    ".BBB..",
    "BKKKB.",
    "BKCKB.",
    "BkkKB.",
    ".BBB.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    paint(straw, 13, 2);
    paint(glass, 6, 9);
    paint(kiwi, 3, 6);
    // Tiny dark kiwi seeds
    px(4, 8, K); px(6, 8, K); px(5, 7, K); px(5, 9, K);

    // Bobbing ice cubes
    const bob1 = Math.round(Math.sin(ph));
    const bob2 = Math.round(Math.sin(ph + Math.PI * 0.8));
    paint(["Ii", "ij"], 9, 11 + (bob1 > 0 ? 1 : 0));
    paint(["IIi", "ijj"], 12, 11 + (bob2 > 0 ? 0 : 1));

    // Swirling green herb flecks
    const sx = 8 + (Math.floor(f / 6) % 7);
    const sy = 15 + Math.round(Math.sin(ph * 2) * 1);
    px(sx, sy, P.l);
    const sx2 = 15 - (Math.floor(f / 8) % 6);
    px(sx2, 17, P.d);

    // Condensation droplets glinting
    const d1 = 12 + (Math.floor(f / 10) % 6);
    px(7, d1, P.I);
    px(16, 13 + ((Math.floor(f / 12) + 2) % 5), P.i);

    const sp = Math.sin(ph * 2);
    if (sp > 0.5) {
      px(19, 8, P.Y, true);
      if (sp > 0.82) {
        px(19, 7, P.W, true);
        px(19, 9, P.W, true);
        px(18, 8, P.W, true);
        px(20, 8, P.W, true);
      }
    }

    flush();
    return canvas;
  };
})();
return drink_spinach_smoothie_8bit;
},
function(){
const drink_veggie_juice_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2b160e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    W: "#fffaf0", c: "#d9e6f0", s: "#8aa0b8", b: "#556880",
    Y: "#ffd966", O: "#ff9924", o: "#f26b16", r: "#cc430e", d: "#9c2e09",
    G: "#38b347", g: "#1f782d", l: "#7ee36f",
    R: "#ff5c33", w: "#ffead1", B: "#e8fbff"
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

  const glass = [
    "cWWWWWWWWWWs",
    "wYYOYYOYYOWs",
    "wOOOOOOOOOos",
    "wOOYOoOOOoos",
    "wOOOOOOOoogs",
    "wOOOOoOOoogs",
    "wOOoOOOoOros",
    "wOOOOOOOOros",
    "wOOOoOOoOros",
    "wOOoOooooors",
    ".srrrrrdddb.",
    ".sccbbbbccs."
  ];

  const straw = [
    "RwRw",
    "wRw.",
    "..wR",
    "..Rw",
    "..wR",
    "..Rw"
  ];

  const carrot = [
    "lgG...",
    ".GG...",
    "..OO..",
    "..oO..",
    "...Oo.",
    "...oo."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    paint(straw, 13, 3);
    paint(glass, 6, 9);
    // Correct green artifact column in glass definition
    px(16, 13, P.o); px(16, 14, P.r);
    paint(carrot, 3, 5);

    // Rippling surface sheen
    const rShift = Math.floor(f / 6) % 8;
    for (let x = 7; x <= 16; x++) {
      const wy = 10 + ((x + rShift) % 3 === 0 ? 0 : 1);
      if (wy === 10) px(x, wy, P.Y);
      else px(x, wy, x < 12 ? P.O : P.o);
    }

    // Floating juice pulp highlight
    const py = 17 - (Math.floor(f / 8) % 5);
    px(9 + Math.round(Math.sin(ph)), py, P.Y);
    px(13, 14 + (Math.floor(f / 10) % 4), P.Y);

    // Condensation drop + sparkle
    px(7, 13 + (Math.floor(f / 12) % 5), P.B);
    const sp = Math.sin(ph * 2 + 0.5);
    if (sp > 0.5) {
      px(18, 12, P.B, true);
      if (sp > 0.85) {
        px(19, 12, P.W, true);
        px(18, 11, P.W, true);
      }
    }

    flush();
    return canvas;
  };
})();
return drink_veggie_juice_8bit;
},
function(){
const drink_sparkling_water_8bit = (() => {
  const S = 24, N = 48;
  const K = "#10203a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    C: "#1b5ea8", c: "#3c88d9", t: "#74bdf2",
    W: "#ffffff", I: "#d6f5ff", B: "#9be2ff", b: "#54b2eb", m: "#2c7ec4", d: "#1a528a"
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

  const bottle = [
    "..tCC..",
    "..cCC..",
    "..Ibm..",
    ".IWBbm.",
    "IWBBBbm",
    "IWBbBbm",
    "IWBBbbm",
    "IbbBmmm",
    "IWBBBbm",
    "IWBbbbm",
    "IbbBmmm",
    "IBBBBbm",
    "IBbbbmm",
    "Immmmdm",
    ".mbddm.",
    ".mddd.."
  ];

  const bubbles = [
    [9, 0, 1], [11, 4, 2], [13, 2, 1], [10, 7, 1], [12, 9, 2], [14, 6, 1]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    paint(bottle, 8, 3);
    // Keep bottom symmetrical
    px(13, 18, P.d);

    // Rising sparkling bubbles inside bottle body (y = 8..17)
    const step = f / 2;
    for (let i = 0; i < bubbles.length; i++) {
      const [bx, offset, speed] = bubbles[i];
      const travel = 9;
      const by = 17 - (Math.floor(step * speed + offset) % travel);
      if (by >= 8 && by <= 17) {
        px(bx, by, (i + Math.floor(f / 4)) % 2 === 0 ? P.W : P.I);
      }
    }

    // Crisp horizontal water-sheen shimmer sweeping up ribs
    const sy = 15 - (Math.floor(f / 6) % 7);
    if (sy >= 8 && sy <= 15) {
      px(9, sy, P.W);
      px(10, sy, P.I);
    }

    // Mist/sparkle pops outside the bottle
    const sp1 = Math.sin(ph * 2);
    if (sp1 > 0.4) {
      px(6, 10, P.I, true);
      if (sp1 > 0.78) px(5, 10, P.W, true);
    }
    const sp2 = Math.sin(ph * 2 + 2.2);
    if (sp2 > 0.45) {
      px(17, 7, P.W, true);
      if (sp2 > 0.8) px(18, 6, P.I, true);
    }
    const sp3 = Math.sin(ph * 3 + 1.1);
    if (sp3 > 0.55) {
      px(17, 14, P.B, true);
    }

    flush();
    return canvas;
  };
})();
return drink_sparkling_water_8bit;
},
function(){
const drink_apple_cider_8bit = (() => {
  const S = 24, N = 48;
  const K = "#29140e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    W: "#fffaf0", c: "#d9e4ed", s: "#8c9fb5", b: "#596a80",
    F: "#fff4cc", G: "#ffc845", A: "#ed971f", a: "#c76810", d: "#8c3d0a",
    I: "#ffffff", i: "#d9f5ff", j: "#a1d8ed",
    R: "#e02b40", r: "#a8182a", p: "#fff0d9", e: "#632810",
    Y: "#fff7bf"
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

  const glass = [
    "cWWWWWWWWWWs",
    "wFFFFFFFFFFs",
    "wGGGGGGGGGAs",
    "wGAAAAAAAAAs",
    "wAAAAAAAAAas",
    "wAAAaAAAAaas",
    "wAAAaAAaAAas",
    "wAAaAAaAAads",
    "wAAAAAAAAdds",
    "wAaAAaaAddds",
    ".sdddddaddb.",
    ".sccbbbbccs."
  ];

  const appleL = [
    ".RRR.",
    "RpppR",
    "Rpepp",
    ".ppp."
  ];

  const appleR = [
    ".RRR.",
    "RpppR",
    "ppepR",
    ".ppp."
  ];

  const bubs = [
    [8, 0, 1], [10, 3, 2], [12, 1, 1], [14, 5, 2], [15, 2, 1], [9, 6, 1]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    paint(appleL, 4, 4);
    paint(appleR, 14, 4);
    paint(glass, 6, 8);

    // Crisp bobbing ice cubes inside amber cider
    const b1 = Math.sin(ph) > 0 ? 1 : 0;
    const b2 = Math.sin(ph + 2.4) > 0 ? 0 : 1;
    paint(["Ii", "ij"], 8, 11 + b1);
    paint(["II", "ij"], 13, 12 + b2);

    // Rising sparkling bubbles
    for (let i = 0; i < bubs.length; i++) {
      const [bx, off, spd] = bubs[i];
      const by = 17 - (Math.floor(f * 0.5 * spd + off) % 8);
      if (by >= 9 && by <= 17) {
        px(bx, by, by <= 10 ? P.I : P.F);
      }
    }

    // Popping fizz dots above foam
    const p1 = f % 12;
    if (p1 < 5) px(10, 7 - (p1 >> 1), P.F, true);
    const p2 = (f + 6) % 12;
    if (p2 < 5) px(13, 7 - (p2 >> 1), P.I, true);
    if (Math.sin(ph * 2) > 0.65) {
      px(19, 10, P.Y, true);
    }

    flush();
    return canvas;
  };
})();
return drink_apple_cider_8bit;
},
function(){
const ani_beagle_dog_8bit = (() => {
  const S = 24, N = 36;
  const K = "#20131a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    W: "#fff8f0", w: "#dfd0c5",
    B: "#e89238", b: "#ba5e1e", d: "#7a3610",
    C: "#2e2433", c: "#4d3f54",
    R: "#e0343e", Y: "#ffd447", P: "#f5989d", N: "#1a121a"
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
    "...BBBBB.",
    "..BBWBbBb",
    "NWWBWBbbb",
    "WWWWWWddb",
    ".WWPWWddb",
    "..RRRRddb"
  ];

  const body = [
    "...WCCCc..",
    "..WWCCCCB.",
    "..WWCCCBB.",
    "..WWCCWWB.",
    "..wWWwwWB.",
    "..W.W..WW."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    // Wagging white-tipped tail swinging merrily
    const wag = Math.round(Math.sin(ph * 4));
    const wag2 = Math.round(Math.sin(ph * 4 - 0.5));
    px(17, 14, P.C);
    px(18, 13, P.C);
    px(18 + (wag2 > 0 ? 1 : 0), 12, P.W);
    px(18 + wag, 11, P.W);
    px(18 + wag, 10, P.W);
    px(18 + wag, 9, P.W);

    // Seated body + saddle patch
    paint(body, 7, 12);
    px(8, 18, P.W); px(9, 18, P.W);
    px(11, 18, P.W); px(12, 18, P.W);
    px(14, 18, P.W); px(15, 18, P.W);

    // Slight sniffing head bob + floppy ear bounce
    const hy = 6 + (f >= 8 && f <= 16 && f % 4 < 2 ? 1 : 0);
    const hx = 5;
    paint(head, hx, hy);
    px(hx + 2, hy + 6, P.Y);

    if (f === 26 || f === 27) {
      px(hx + 4, hy + 2, K);
    } else {
      px(hx + 4, hy + 2, P.N);
      px(hx + 5, hy + 2, P.W);
    }
    if (hy === 7) px(hx + 8, hy + 5, P.d);

    // Tiny sniff puff near nose
    if (f >= 8 && f <= 17 && f % 3 < 2) {
      px(hx - 2, hy + 2, P.W, true);
      if (f % 3 === 0) px(hx - 2, hy + 1, P.W, true);
    }

    flush();
    return canvas;
  };
})();
return ani_beagle_dog_8bit;
},
function(){
const ani_american_shorthair_8bit = (() => {
  const S = 24, N = 48;
  const K = "#191c28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    L: "#edf1f7", l: "#c6cfde", g: "#8e99ad", d: "#5b6478", c: "#2e3342",
    P: "#ff9eb2", E: "#52e05b", e: "#229c3a", W: "#ffffff"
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
    ".c.....c.",
    "cPc...cPc",
    "llclclcll",
    "lllllllll",
    "lEWlLlWEl",
    "lelLPLlel",
    ".LLlLlLL."
  ];

  // Classic curved silver tabby swirl on flank
  const body = [
    ".LLLLgc.",
    "LLLLggcd",
    "LLLLcgcl",
    "LLLlgcgd",
    "lLLggccd",
    ".LL.LL.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    // Long striped curled tail swaying smoothly on right
    const sway = Math.sin(ph * 2);
    const tail = [
      [15, 16, P.g], [16, 15, P.c], [17, 14, P.l], [18, 13, P.c],
      [18, 12, P.g], [18, 11, P.c], [18, 10, P.l]
    ];
    for (let i = 0; i < tail.length; i++) {
      const [tx, ty, tc] = tail[i];
      const dx = Math.round(sway * (i * 0.28));
      px(tx + dx, ty, tc);
      if (i >= 1 && i <= 4) px(tx + dx, ty + 1, i % 2 ? P.d : P.g);
    }

    paint(body, 7, 12);
    px(8, 18, P.L); px(9, 18, P.L); px(11, 18, P.L); px(12, 18, P.L);

    const earTwitch = f >= 10 && f <= 13 ? 1 : 0;
    paint(head, 6, 5);
    if (earTwitch) {
      px(7, 5, P.d); px(6, 6, P.c);
    }

    // Big bright green eyes blinking naturally
    if (f >= 36 && f <= 38) {
      px(7, 9, P.c); px(8, 9, P.c);
      px(12, 9, P.c); px(13, 9, P.c);
    } else {
      px(7, 9, P.E); px(8, 9, P.W); px(7, 10, P.e);
      px(12, 9, P.W); px(13, 9, P.E); px(13, 10, P.e);
    }
    px(10, 10, P.P);
    if (Math.sin(ph) > 0.3) px(9, 14, P.W);

    flush();
    return canvas;
  };
})();
return ani_american_shorthair_8bit;
},
function(){
const ani_munchkin_cat_8bit = (() => {
  const S = 24, N = 36;
  const K = "#291814";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    W: "#fffaf2", C: "#f5daba", c: "#d6ad82", t: "#a6754e",
    P: "#ff99a8", E: "#1c1218", A: "#db8637", Y: "#fff0b3"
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
    ".c.......c.",
    "cPc.....cPc",
    "CPCCtCtCCPC",
    "CCWCtCtCWCC",
    "CWWCCCCCWWC",
    "CEWCCCCCEWC",
    "CPAWWPWPAEC",
    ".CWWWWWWWC.",
    "..cWWWWWc.."
  ];

  const body = [
    "..CWWWWWc..",
    ".CCWWWWWCc.",
    ".CWWWWWWCc.",
    ".CWWWWWWct.",
    ".cWWWWWWct.",
    "..cWWcWWc.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    // Fluffy curved tail swaying on right
    const sway = Math.round(Math.sin(ph * 2));
    px(16, 17, P.c); px(17, 16, P.C); px(17, 15, P.W);
    px(18 + (sway > 0 ? 1 : 0), 14, P.W);
    px(18 + sway, 13, P.C);
    px(18 + sway, 12, P.W);

    // Subtle upright bounce
    const bounce = (f % 18 >= 4 && f % 18 <= 8) ? -1 : 0;
    paint(body, 6, 13 + bounce);
    // Stubby hind paws planted cleanly
    px(8, 19, P.W); px(9, 19, P.W); px(10, 19, P.c);
    px(12, 19, P.c); px(13, 19, P.W); px(14, 19, P.W);

    // Larger adorable fluffy head
    paint(head, 6, 4 + bounce);
    // Big sparkling dark-amber eyes + blink
    if (f === 28 || f === 29) {
      px(7, 9 + bounce, P.E); px(8, 9 + bounce, P.E);
      px(14, 9 + bounce, P.E); px(15, 9 + bounce, P.E);
    } else {
      px(7, 9 + bounce, P.E); px(8, 9 + bounce, P.W);
      px(7, 10 + bounce, P.A); px(8, 10 + bounce, P.E);
      px(14, 9 + bounce, P.W); px(15, 9 + bounce, P.E);
      px(14, 10 + bounce, P.E); px(15, 10 + bounce, P.A);
    }
    px(11, 10 + bounce, P.P);
    px(6, 10 + bounce, P.P); px(16, 10 + bounce, P.P);

    // Short front paws alternating pyoko-pyoko bob
    const lUp = Math.sin(ph * 4) > 0 ? 0 : 1;
    const rUp = Math.sin(ph * 4) > 0 ? 1 : 0;
    px(7, 14 + bounce + lUp, P.W); px(8, 14 + bounce + lUp, P.W); px(8, 15 + bounce + lUp, P.c);
    px(14, 14 + bounce + rUp, P.W); px(15, 14 + bounce + rUp, P.W); px(14, 15 + bounce + rUp, P.c);

    // Tiny joy sparkle
    if (Math.sin(ph * 2) > 0.72) px(4, 5, P.Y, true);

    flush();
    return canvas;
  };
})();
return ani_munchkin_cat_8bit;
},
function(){
const ani_golden_hamster_8bit = (() => {
  const S = 24, N = 32;
  const K = "#261614";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    G: "#f7b23b", g: "#d98223", d: "#ab5814",
    W: "#fffaf0", w: "#ebd9c5",
    P: "#ff99ab", p: "#e06d86", E: "#1b1218",
    S: "#3c4254", s: "#eef2f7", C: "#ffe596"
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
    "..gP.....Pg..",
    ".gPGGGGGGGPg.",
    ".GGgGGGGGGgG.",
    "GGGGGGGGGGGGg",
    "GGGGGGGGGGGGg",
    "GGWWGGGGGWWgg",
    "GPWWWWWWWWWdg",
    "GWWWWWWWWWWdg",
    "gWWWWWWWWWWdg",
    "gWWWWWWWWWWdg",
    "gWWWWWWWWWWdd",
    ".gWWwwwwwwdd.",
    "..ggwwwwwdd..",
    "...pP...Pp..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f / N * Math.PI * 2;
    g = new Array(S * S).fill("");
    over = [];

    paint(body, 5, 5);

    // Symmetric rosy pink cheeks on both sides
    px(6, 11, P.P); px(16, 11, P.P);

    // Chubby cheeks puff while munching
    if (Math.sin(ph * 4) > 0.25) {
      px(4, 11, P.G); px(18, 11, P.g);
      px(4, 12, P.W); px(18, 12, P.d);
      px(4, 13, P.g); px(18, 13, P.d);
    }

    // Symmetric big round shiny dark eyes (centered around x=11) + blink
    if (f === 22 || f === 23) {
      px(8, 10, P.E); px(9, 10, P.E);
      px(13, 10, P.E); px(14, 10, P.E);
    } else {
      px(8, 9, P.W); px(9, 9, P.E); px(8, 10, P.E); px(9, 10, P.E);
      px(13, 9, P.W); px(14, 9, P.E); px(13, 10, P.E); px(14, 10, P.E);
    }

    // Cute twitching pink nose
    const nUp = f % 8 < 4 ? 0 : 1;
    px(11, 11, nUp ? P.p : P.P);

    // Clear vertical striped sunflower seed held by both paws
    const nibble = f % 4 < 2 ? 0 : 1;
    paint([
      ".S.",
      "SsS",
      "SsS",
      "sSs",
      ".S."
    ], 10, 12 + nibble);
    px(9, 13 + nibble, P.P); px(9, 14 + nibble, P.p);
    px(13, 13 + nibble, P.P); px(13, 14 + nibble, P.p);

    // Little seed crumb pops out
    if (f % 8 === 2 || f % 8 === 3) px(10, 17, P.C, true);
    if (f % 8 === 6) px(13, 17, P.C, true);

    flush();
    return canvas;
  };
})();
return ani_golden_hamster_8bit;
},
function(){
const ani_netherland_dwarf_8bit = (() => {
  const S = 24, N = 28;
  const K = "#24253d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, over;

  const P = {
    W: "#ffffff", l: "#e1e7f7", s: "#b2bdd9", d: "#7f8bad",
    P: "#ff9eb3", R: "#cc1f3e", r: "#ff6680", H: "#5c6482"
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

  const bunny = [
    "..WP..PW...",
    "..WP..Pl...",
    "..WP..Pl...",
    ".WWWWWWWl..",
    "WWWWWWWWl..",
    "WWREWWWWl..",
    "PWWWWWWls..",
    ".WWWWWll...",
    ".WWWWWWWll.",
    ".WWWWWWlsWW",
    ".WWllWWssWl",
    "..WllWssll.",
    "..sslls.ss."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    over = [];

    // Cute hop arc: pause -> crouch -> hop up -> land
    let dy = 0;
    if (f >= 4 && f <= 6) dy = 1;
    else if (f >= 7 && f <= 10) dy = -2;
    else if (f >= 11 && f <= 13) dy = -1;

    paint(bunny, 6, 6 + dy);

    // Clear 2x2 ruby-red sparkling eye (blink at f=22..23)
    if (f === 22 || f === 23) {
      px(8, 11 + dy, P.R); px(9, 11 + dy, P.R);
      px(8, 12 + dy, P.l); px(9, 12 + dy, P.l);
    } else {
      px(8, 11 + dy, P.R); px(9, 11 + dy, P.W);
      px(8, 12 + dy, P.R); px(9, 12 + dy, P.r);
    }
    // Cute tiny pink nose
    px(6, 12 + dy, P.P);

    // Connected cute twitching whiskers pointing left
    const wt = f % 14 >= 6 && f % 14 <= 9 ? -1 : 0;
    px(5, 12 + dy, P.H, true); px(4, 12 + dy + wt, P.H, true);
    px(5, 14 + dy, P.H, true); px(4, 14 + dy, P.H, true);

    flush();
    return canvas;
  };
})();
return ani_netherland_dwarf_8bit;
}
]);
