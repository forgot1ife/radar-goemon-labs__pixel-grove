window.pixelBatch("9251-8bit",[
function(){
const nat_blue_hydrangea_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1b1c36";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    W: "#ebfbff", C: "#9ee2ff", B: "#5ca6ff", V: "#7c7ef5",
    R: "#3d69c9", D: "#2a3e8c",
    L: "#8be05c", G: "#3fa844", M: "#1f6e33", d: "#154a24"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const BLOOM = [
    "...WCCBBVVCC...",
    ".CWCCWBBBBVVC..",
    "CCBBBBWVVBBVRR.",
    "CBBVVBBBVVRRVRR",
    "BVVCBWVBRRVBRRD",
    "BVVCVVBBBRRBRRD",
    "RRBBBBVVRBRRDDD",
    ".RRBRRBRRBRDDD.",
    "..DDRRRRRRDDD.."
  ];

  const LEAVES = [
    ".LLG..MM..GGLL.",
    "LGGGMMddMMGGGGL",
    "GGMMddGGddMMMMG",
    ".MMd..MM..dMMM."
  ];

  function scene(f) {
    const sway = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.65);

    // Big vibrant green hydrangea leaves
    art(4, 14, LEAVES);
    // Stem stub grounding cleanly at bottom
    px(10, 18, PAL.M); px(11, 18, PAL.G); px(12, 18, PAL.M);
    px(11, 19, PAL.d); px(12, 19, PAL.d);

    // Rounded cluster of blue and periwinkle florets
    art(4 + sway, 4, BLOOM);
    // Tiny dark petal separators for crisp floret bunches
    dot(9 + sway, 7, PAL.D);
    dot(13 + sway, 6, PAL.D);
    dot(11 + sway, 10, PAL.D);

    // Subtle raindrop glistening down the right leaf
    const r = f % 24;
    if (r < 12) {
      const dy = Math.floor(r / 4);
      dot(16, 15 + dy, r % 4 < 2 ? "#ffffff" : "#9ee2ff");
    }

    // Soft petal twinkles
    if ((f % 16) < 4) dot(8 + sway, 5, "#ffffff");
    if ((f + 8) % 16 < 4) dot(14 + sway, 7, "#ebfbff");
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
return nat_blue_hydrangea_8bit;
},
function(){
const nat_lavender_sprig_8bit = (() => {
  const S = 24, N = 48;
  const K = "#22162e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    W: "#f7e6ff", L: "#d996ff", P: "#a85ee8", V: "#7236b0", D: "#4a1f7a",
    G: "#5cb848", M: "#2d823b", d: "#1b5228",
    R: "#f0c48a", r: "#c48a4b", b: "#855224"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function drawSpike(bx, by, len, sway) {
    for (let i = 0; i < len; i++) {
      const sx = bx + (i < 3 ? sway : 0);
      const sy = by + i;
      if (i === 0) {
        px(sx, sy, PAL.W);
      } else if (i % 2 === 1) {
        px(sx - 1, sy, PAL.L);
        px(sx, sy, PAL.P);
        px(sx + 1, sy, PAL.V);
      } else {
        px(sx - 1, sy, PAL.P);
        px(sx, sy, PAL.V);
        px(sx + 1, sy, PAL.D);
      }
    }
  }

  function scene(f) {
    const s1 = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.8);
    const s2 = Math.round(Math.sin((f / N) * Math.PI * 2 + 0.7) * 0.8);

    // Three green stems converging at the ribbon tie
    for (let y = 11; y <= 20; y++) {
      px(11, y, y < 16 ? PAL.G : PAL.M);
      const lx = y < 15 ? 7 + Math.floor((y - 11) * 0.8) : 10 - Math.floor((y - 15) * 0.4);
      const rx = y < 15 ? 15 - Math.floor((y - 11) * 0.8) : 12 + Math.floor((y - 15) * 0.4);
      px(lx, y, y % 2 === 0 ? PAL.G : PAL.M);
      px(rx, y, y % 2 === 0 ? PAL.M : PAL.d);
    }

    // Small basal leaves
    px(8, 12, PAL.G); px(14, 12, PAL.G);
    px(9, 13, PAL.M); px(13, 13, PAL.M);

    // Three swaying purple lavender spikes
    drawSpike(6, 5, 6, s1);
    drawSpike(11, 3, 8, s2);
    drawSpike(16, 5, 6, s1);

    // Warm kraft ribbon bow
    art(8, 14, [
      ".RR.r.RR.",
      "RrrRrRrrR",
      ".b.rbr.b.",
      "..r...r.."
    ]);

    // Gentle floating aroma sparkles
    const t = f % 24;
    if (t < 10) dot(5 + s1, 4 - Math.floor(t / 5), t < 5 ? "#f7e6ff" : "#d996ff");
    if ((f + 12) % 24 < 10) dot(17 + s1, 4 - Math.floor(((f + 12) % 24) / 5), "#f7e6ff");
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
return nat_lavender_sprig_8bit;
},
function(){
const nat_lotus_flower_8bit = (() => {
  const S = 24, N = 48;
  const K = "#21152b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    W: "#fff2f7", P: "#ffbfd6", M: "#f573a3", R: "#cc3b76", D: "#8f1f50",
    Y: "#ffe054", y: "#d99a1e",
    L: "#8be665", G: "#44ba4a", E: "#227d38", d: "#164f27",
    C: "#9cf2ff", c: "#4ec6e8"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const PAD = [
    "..LLLLGGGGGGGGGG..",
    ".LGGGGGGGGGGEEEEG.",
    "LGGGEEGGGEEEE.....",
    "GGEEEEEEEEEE......",
    ".EEEEEEEEEEEEEEEd.",
    "...dddddddddddd..."
  ];

  const FLOWER = [
    "......WW......",
    "..WW.WPWW.WW..",
    ".WPPWPMMWWPPW.",
    ".PPMMPYYPMMPP.",
    "WPPPMMRRMMMPPW",
    "PMMRRRRRRRRMPP",
    ".MMDRRMMRRDMM.",
    "..DDRRRRRRDD.."
  ];

  function scene(f) {
    const breathe = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.65);

    // Big oval green lotus lily pad with front-right notch
    art(3, 13, PAD);

    // Layered blooming pink lotus flower
    art(5, 5 + (breathe < 0 ? 0 : 0), FLOWER);
    // Subtle outer petal sway on tips
    if (breathe !== 0) {
      px(5 + (breathe > 0 ? 0 : 1), 9, PAL.W);
      px(18 - (breathe > 0 ? 0 : 1), 9, PAL.W);
    }

    // Center golden stamen twinkle
    if ((f % 24) < 6) dot(11, 8, "#fff7b8");

    // Soft cyan water ripple dots twinkling around pad
    const rp = f % 24;
    if (rp < 12) {
      dot(3, 19, "#9cf2ff");
      dot(4, 19, "#4ec6e8");
      dot(19, 19, "#9cf2ff");
    } else {
      dot(6, 20, "#9cf2ff");
      dot(16, 20, "#9cf2ff");
      dot(17, 20, "#4ec6e8");
    }
    if ((f % 16) < 4) dot(2, 16, "#9cf2ff");
    if ((f + 8) % 16 < 4) dot(21, 15, "#9cf2ff");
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
return nat_lotus_flower_8bit;
},
function(){
const nat_potted_cactus_8bit = (() => {
  const S = 24, N = 48;
  const K = "#24161e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    R: "#f24464", r: "#bd1d3f", H: "#ff99ab", Y: "#ffd93d",
    L: "#8ef066", G: "#42bf46", M: "#248735", D: "#185928", W: "#f2ffe8",
    T: "#f0935d", P: "#d46735", p: "#a3421e", d: "#6b2611", E: "#4a2e1d"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const CACTUS = [
    "..LLGGMM..",
    ".LGMGLGMD.",
    "LGMGLGMGMD",
    "LGMGLGMGMD",
    "GGMGGGGMMD",
    ".MMGGGGDD.",
    "..EEEEEE.."
  ];

  const POT = [
    "TTPPPPPPPPpp",
    "TPPPPPPPPPpp",
    ".ppppppppdd.",
    "..TTPPPPpp..",
    "..TPPPPPpp..",
    "...PPPPpp...",
    "...ppppdd..."
  ];

  function scene(f) {
    const bob = (f % 24 >= 8 && f % 24 < 14) ? -1 : 0;

    // Terracotta flower pot
    art(6, 13, POT);

    // Plump ribbed green cactus ball
    art(7, 6, CACTUS);

    // Crisp little white cactus spines
    dot(8, 8, PAL.W); dot(11, 7, PAL.W); dot(15, 8, PAL.W);
    dot(7, 10, PAL.W); dot(12, 10, PAL.W); dot(16, 10, PAL.W);
    dot(9, 11, PAL.W); dot(14, 11, PAL.W);

    // Cute red blossom bobbing cheerily on top
    const fy = 4 + bob;
    px(10, fy, PAL.H); px(11, fy, PAL.Y); px(12, fy, PAL.R); px(13, fy, PAL.r);
    px(9, fy + 1, PAL.H); px(10, fy + 1, PAL.R); px(11, fy + 1, PAL.R); px(12, fy + 1, PAL.r); px(13, fy + 1, PAL.r);
    if (bob < 0) {
      px(11, fy - 1, PAL.H); px(12, fy - 1, PAL.R);
    }

    // Subtle sunlight sheen drifting softly across ribs
    const gl = Math.floor((f % 24) / 6);
    if (gl === 0) dot(9, 7, "#ccffaa");
    else if (gl === 1) dot(11, 8, "#ccffaa");
    else if (gl === 2) dot(13, 9, "#ccffaa");
    else dot(10, 10, "#ccffaa");

    // Little sparkle floating beside flower
    const sp = f % 16;
    if (sp < 4) dot(15, 3, "#fff6b0");
    else if (sp >= 8 && sp < 12) dot(8, 3, "#ffe8e8");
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
return nat_potted_cactus_8bit;
},
function(){
const nat_mossy_rock_8bit = (() => {
  const S = 24, N = 48;
  const K = "#191c26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    H: "#b4f562", L: "#6ad145", G: "#359636", d: "#1d5e2b",
    S: "#ced8e8", A: "#95a3ba", B: "#64728c", C: "#404a61",
    R: "#eb3b4d", r: "#a81d31", W: "#fff8f0", T: "#ebd8ba"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const ROCK = [
    ".....HHHHLLLLL......",
    "...HHLLLLLLLLGG.....",
    "..HLLLLLLGGGLGGG....",
    ".HLLLLGGGGGGGGGGd...",
    ".LLGGdLLGGdGGGGdd...",
    ".GGdAASSSSSAAdGBB...",
    "SAAAAASSSSSAAABBBB..",
    "AAABBBBBAAABBBBBCC..",
    "AABBBBBBBBBBBBBCCC..",
    ".BBBBBBCCCCBBBBCCC..",
    ".GGdCCCBBBBCCCCdGG..",
    "..LLGGGGddGGGGGGd..."
  ];

  function scene(f) {
    art(3, 6, ROCK);

    // Cute red toadstool perched on top-right moss
    dot(15, 5, PAL.R); dot(16, 5, PAL.W); dot(17, 5, PAL.r);
    dot(14, 6, PAL.R); dot(15, 6, PAL.R); dot(16, 6, PAL.R); dot(17, 6, PAL.r);
    dot(15, 7, K); dot(16, 7, PAL.T); dot(17, 7, K);

    // Distinct red mushroom nestled cleanly at lower-left grass edge
    dot(6, 13, PAL.R); dot(7, 13, PAL.W); dot(8, 13, PAL.r);
    dot(5, 14, K); dot(6, 14, PAL.R); dot(7, 14, PAL.R); dot(8, 14, PAL.r); dot(9, 14, K);
    dot(6, 15, K); dot(7, 15, PAL.T); dot(8, 15, K);

    // Dappled forest sunlight gliding softly across moss
    const wave = Math.sin((f / N) * Math.PI * 2);
    const sx = Math.round(9 + wave * 3);
    dot(sx, 7, "#e8ff9e");
    dot(sx + 1, 7, "#c6ff75");
    dot(sx, 8, "#c6ff75");

    // Soft rock glint / floating spore
    const t = f % 24;
    if (t < 8) {
      dot(11, 12, "#e8f2ff");
    }
    if (t >= 10 && t < 18) {
      dot(6 + (t >= 14 ? 1 : 0), 4 - (t >= 15 ? 1 : 0), "#f4ffb8");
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
return nat_mossy_rock_8bit;
},
function(){
const nat_starfish_coral_8bit = (() => {
  const S = 24, N = 48;
  const K = "#261622";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    s: "#e6b85c", S: "#f7dc8c", b: "#bd8934",
    O: "#ff742e", H: "#ffb359", D: "#d4461c", d: "#992814", Y: "#ffe59e",
    W: "#fff5f9", P: "#ffc4dc", M: "#f078ad", R: "#c2447d", r: "#852652",
    C: "#a8f7ff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const SAND = [
    "...SSSSSSSSSSSS...",
    ".SSSSSSSSSSSSSSSS.",
    "sSSSSSSSSSSSSSSSSs",
    "sSSSSSSSSssssSSsss",
    ".ssssssssssssssss.",
    "...bbbbbbbbbbbb..."
  ];

  const STAR = [
    "....HH....",
    "....HO....",
    "HH.HOOH.HH",
    "HOOYYOOHOD",
    ".OOYOOODD.",
    "..OOODDD..",
    ".OOD..DDD.",
    ".DD....dd."
  ];

  const SHELL = [
    "...WW...",
    "..WPPM..",
    ".WPMPMR.",
    ".PMMPMR.",
    "WPMWMRr.",
    "MMRrr...",
    ".rr....."
  ];

  function scene(f) {
    // Sunny sandy beach patch
    art(3, 13, SAND);

    // Bright orange five-arm starfish
    art(4, 6, STAR);
    // Cute cream bump dots on starfish
    dot(8, 7, PAL.Y); dot(5, 9, PAL.Y); dot(12, 9, PAL.Y);
    dot(6, 12, PAL.Y); dot(11, 12, PAL.Y);

    // Sweet spiral pink conch shell resting beside starfish
    art(13, 9, SHELL);

    // Drifting coastal sunlight glints
    const t = f % 24;
    if (t < 6) {
      dot(8, 9, "#ffffff");
      dot(8, 8, PAL.Y);
    } else if (t >= 8 && t < 14) {
      dot(16, 10, "#ffffff");
      dot(17, 10, PAL.C);
    } else if (t >= 16 && t < 22) {
      dot(10, 16, "#ffffff");
      dot(11, 16, PAL.C);
    }

    // Gentle tide shimmer speck at bottom edge
    if ((f % 16) < 8) dot(18, 17, PAL.C);
    else dot(5, 17, PAL.C);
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
return nat_starfish_coral_8bit;
},
function(){
const terr_forest_glade_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1c1724";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    L: "#8be65c", G: "#47b842", M: "#247d34", d: "#185227",
    C: "#f0c487", c: "#cc9455", B: "#965a31", b: "#66391c", a: "#422312",
    D: "#8a5734", e: "#54321c",
    R: "#eb384a", r: "#a61c2e", W: "#ffffff", Y: "#ffd93d"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const GROUND = [
    "...LLLLLLLLLLLL...",
    ".LLGGGGGGGGGGGGLL.",
    "LGGGGGGGGGGGGGGGGL",
    "GGGGGGGGGGMMMMGGGG",
    "GGMMMMMMMMMMMMMMGG",
    ".MMMMMMddddMMMMMM.",
    ".DDeeeDDDDDDeeeDD.",
    "..eeeeeeeeeeeeee.."
  ];

  const STUMP = [
    ".CCCCCC.",
    "CCcCCcCC",
    "BCCCCCCb",
    "BBbBBbba",
    "BBbBBbba",
    "bBbbbbaa"
  ];

  function scene(f) {
    // Grassy glade island base
    art(3, 12, GROUND);

    // Small round bush tucked behind stump on left
    art(3, 9, [
      ".LLG.",
      "LGGGM",
      ".MMM."
    ]);

    // Central tree stump with visible rings
    art(8, 7, STUMP);
    dot(10, 8, PAL.c); dot(11, 8, PAL.c); dot(12, 8, PAL.c);
    dot(11, 9, PAL.b);

    // Two distinct red mushrooms on right lawn
    dot(16, 11, PAL.R); dot(17, 11, PAL.W); dot(18, 11, PAL.r);
    dot(15, 12, PAL.R); dot(16, 12, PAL.R); dot(17, 12, PAL.R); dot(18, 12, PAL.r);
    dot(16, 13, K); dot(17, 13, PAL.C); dot(18, 13, K);

    dot(15, 14, PAL.R); dot(16, 14, PAL.r);
    dot(15, 15, PAL.C); dot(16, 15, K);

    // Swaying white wildflowers with crisp yellow centers
    const sw = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.6);
    dot(6 + sw, 14, PAL.W); dot(6, 15, PAL.Y);
    dot(11 - sw, 16, PAL.W); dot(12, 16, PAL.Y);

    // Golden dappled sunlight motes drifting gently
    const p = f % 24;
    if (p < 12) {
      dot(9 + Math.floor(p / 4), 6 - (p >= 8 ? 1 : 0), "#fff6b0");
    } else {
      dot(15 - Math.floor((p - 12) / 4), 7, "#e8ff9e");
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
return terr_forest_glade_8bit;
},
function(){
const terr_stone_path_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1c1a24";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    L: "#8be65c", G: "#47b842", M: "#247d34", d: "#185227",
    D: "#8a5c3a", e: "#57361f", m: "#786958",
    W: "#eef4fc", A: "#b5c3d9", B: "#7d8ca6", C: "#4d5970",
    Y: "#ffe054", w: "#fffdf0"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // Wider oval meadow diorama tile with diagonal cobblestone path
  const TILE = [
    "....LLLLLLmmAAmm..",
    "..LLGGGGGmmWAmAAm.",
    ".LGGGGGGmmABmmBBmm",
    "LGGGGGGmAAmmAAmGGG",
    "GGGGGGmWAmABmmGGGM",
    "GGGGmmABmAAmGGGMMM",
    "GGGmAAmmBBmGGGMMMM",
    ".MmWAmAAmmGGMMMMM.",
    ".MmBBmmAmMMMMdddd.",
    "..mmAAmMMMMddDDd..",
    "...DDeeeDDDDeee...",
    "....eeeeeeeeee...."
  ];

  function scene(f) {
    art(3, 7, TILE);

    // Extra rounded stone centers for crisp stepping look
    dot(14, 8, PAL.W); dot(12, 10, PAL.W);
    dot(10, 12, PAL.W); dot(7, 14, PAL.W);

    // Nodding yellow and white wildflowers on grassy banks
    const sw = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.65);
    dot(6 + sw, 10, PAL.Y); dot(5, 12, PAL.w);
    dot(17 - sw, 11, PAL.Y); dot(15, 13, PAL.w);

    // Traveling sunlight gleam stepping along cobblestones
    const step = Math.floor((f % 24) / 6);
    const pts = [[14, 8], [12, 10], [10, 12], [8, 14]];
    const [gx, gy] = pts[step];
    dot(gx, gy, "#ffffff");
    dot(gx + 1, gy, "#dce8fa");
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
return terr_stone_path_8bit;
},
function(){
const terr_desert_dune_8bit = (() => {
  const S = 24, N = 48;
  const K = "#261816";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    H: "#fff09e", Y: "#f7c752", O: "#de952c", D: "#ab6618", d: "#754112",
    L: "#82e356", G: "#3ca842", M: "#1f6b30"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // Sweeping asymmetric golden sand dune with diagonal lee shadow
  const DUNE = [
    ".....HHHH.........",
    "...HHHYYOD........",
    "..HYYYYYYODd......",
    ".HYYOOYYYYODd.....",
    "HYYYYYYOYYYODd....",
    "YYYYYYYYYYYOODdd..",
    "YOOYYYYYYOYYODddd.",
    ".OOOOOOOOOOOODddd.",
    "..ddddDDDDDDdddd.."
  ];

  // Classic saguaro cactus silhouette crowning the crest
  const CACTUS = [
    "...LG...",
    "...LM...",
    "L..LM...",
    "L..LM..G",
    "LGLGM..M",
    "...GMGGM",
    "...GM...",
    "...GM..."
  ];

  function scene(f) {
    art(8, 3, CACTUS);
    art(3, 11, DUNE);

    // Crisp interior shadow separator right under each cactus arm elbow
    dot(10, 6, K);
    dot(14, 7, K);

    // Tiny pale golden sand wisps streaming gently off ridge to right
    const s1 = f % 16;
    const s2 = (f + 8) % 16;
    const x1 = 12 + Math.floor(s1 / 2);
    const y1 = 11 - Math.floor(s1 / 8);
    if (x1 <= 21) dot(x1, y1, s1 < 10 ? "#fff09e" : "#f7c752");
    const x2 = 13 + Math.floor(s2 / 2);
    const y2 = 13 - Math.floor(s2 / 10);
    if (x2 <= 21) dot(x2, y2, s2 < 8 ? "#fff8c4" : "#e8b44c");

    // Soft sunlit ripple glint gliding up sunny slope
    const sh = Math.floor((f % 24) / 4);
    dot(5 + sh, 17 - Math.floor(sh / 1.5), "#fff8c4");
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
return terr_desert_dune_8bit;
},
function(){
const terr_magma_spring_8bit = (() => {
  const S = 24, N = 48;
  const K = "#191521";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    s: "#666c85", A: "#454961", B: "#2b2c40",
    G: "#7d3c30", g: "#a84425",
    R: "#cc2424", O: "#ff6a1a", Y: "#ffc424", W: "#fff6a8"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const SPRING = [
    "....ssAAAAsAAAA...",
    "..ssAAABBBBBAAss..",
    ".sAAGgggRRgggGGBs.",
    "sAAGRRROOOORRRGGBB",
    "sABROOYYYYYOORRABB",
    "ABBROOYYYYYOORRAB.",
    "ABBGROOYYYYOORGBB.",
    ".BAsGGRRRRRRGGsBB.",
    "..BBAAABBBBAAABB..",
    "...BBBBBBBBBBBB..."
  ];

  function scene(f) {
    art(3, 8, SPRING);

    // Subtle pulsing molten magma heat core
    const pulse = Math.sin((f / 12) * Math.PI * 2);
    if (pulse > 0) {
      dot(10, 12, PAL.W); dot(11, 12, PAL.W); dot(12, 12, PAL.W);
      dot(11, 13, PAL.W);
    } else {
      dot(11, 12, PAL.W); dot(12, 12, PAL.Y);
      dot(10, 13, PAL.Y);
    }

    // Two rising & popping lava bubbles
    const b1 = f % 24;
    if (b1 < 8) {
      dot(9, 12, PAL.Y);
    } else if (b1 < 14) {
      dot(9, 11, PAL.W);
      dot(10, 11, PAL.Y);
      dot(9, 12, PAL.O);
    } else if (b1 < 19) {
      const lift = b1 - 14;
      dot(8, 10 - Math.min(lift, 3), PAL.Y);
      dot(10, 9 - Math.min(lift, 3), PAL.W);
    }

    const b2 = (f + 12) % 24;
    if (b2 < 7) {
      dot(14, 13, PAL.Y);
    } else if (b2 < 13) {
      dot(14, 12, PAL.W);
      dot(13, 12, PAL.Y);
      dot(14, 13, PAL.O);
    } else if (b2 < 18) {
      const lift = b2 - 13;
      dot(15, 11 - Math.min(lift, 3), PAL.O);
      dot(14, 10 - Math.min(lift, 4), PAL.W);
    }

    // Gentle glowing spark floating above rim
    const em = f % 16;
    if (em < 10) {
      dot(12 + (em % 4 < 2 ? 0 : 1), 8 - Math.floor(em / 3), em < 6 ? PAL.Y : PAL.O);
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
return terr_magma_spring_8bit;
}
]);
