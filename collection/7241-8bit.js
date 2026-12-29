window.pixelBatch("7241-8bit",[
function(){
const paper_star_moravian_8bit = (() => {
  // 星が尖る白い立体星ランタン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2e2938";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL_BASE = [
    { a: "#8494ad", b: "#c2cee0", c: "#e6edf7", w: "#ffffff", g: "#ffe394", r: "#8c7250", s: "#ffd970" },
    { a: "#9aa1ad", b: "#d1d5da", c: "#f2f2ee", w: "#fffdf5", g: "#ffdb78", r: "#8c7250", s: "#ffe58c" },
    { a: "#bd9c68", b: "#e3c98a", c: "#fcf0bd", w: "#fff9db", g: "#ffd059", r: "#8c7250", s: "#fff2ad" },
    { a: "#cf9944", b: "#f0c467", c: "#ffe694", w: "#fffbe0", g: "#ffbe3b", r: "#8c7250", s: "#ffffff" }
  ];

  let pal = PAL_BASE[0];

  function px(x, y, ch) {
    x = Math.round(x); y = Math.round(y);
    const col = pal[ch] || ch;
    if (col && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = col;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, row[i]);
      }
    }
  }
  function dot(x, y, ch) {
    post.push([Math.round(x), Math.round(y), pal[ch] || ch]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, col] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = col;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const gVal = 0.5 + 0.5 * Math.sin(ph);
    const lvl = gVal > 0.8 ? 3 : gVal > 0.55 ? 2 : gVal > 0.28 ? 1 : 0;
    pal = PAL_BASE[lvl];

    // Razor-sharp odd-symmetric 17x17 8-pointed white folded Moravian paper star lantern
    // Center at (11, 12); crisp 1px sharp cardinal tips N(11,4) E(19,12) S(11,20) W(3,12)
    dot(11, 2, "r");
    dot(11, 3, "r");
    art(3, 4, [
      "........w........",
      ".......wcb.......",
      ".......wcb.......",
      "..w...wcgb...b...",
      "...cw.wcgb.ba....",
      "....cwwggwba.....",
      ".....cggggba.....",
      ".ccwwgwgwgwbbba..",
      "wcccwggwggwbbbaaa",
      ".bbbcgwgwgcaaaa..",
      ".....bgwwgca.....",
      "....ba.cgb.wc....",
      "...ba..cgb..cc...",
      "..a....bca...w...",
      ".......bca.......",
      ".......ba........",
      "........b........"
    ]);
    // Crisp glowing center pinhole heart pulsing amber-gold
    px(11, 12, "w");
    px(11, 11, lvl >= 2 ? "w" : "g");
    px(11, 13, lvl >= 2 ? "g" : "c");
    px(10, 12, lvl >= 2 ? "w" : "g");
    px(12, 12, "g");
    // Warm golden valley light pinpoints glowing softly at peak breath
    if (lvl >= 2) {
      const sp = lvl === 3 ? "s" : "g";
      dot(6, 7, sp); dot(16, 7, sp);
      dot(6, 17, sp); dot(16, 17, sp);
      if (lvl === 3) {
        dot(8, 5, "g"); dot(14, 5, "g");
        dot(8, 19, "g"); dot(14, 19, "g");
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
return paper_star_moravian_8bit;
},
function(){
const white_birch_bark_curl_8bit = (() => {
  // くるりと捲れる白樺の樹皮片　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#8f9ba8", b: "#c8d1db", c: "#eff3f7", w: "#ffffff",
    d: "#382c2f",
    p: "#943c20", q: "#d66d3c", r: "#ffa66b", s: "#ffd9b0",
    u: "#7d5638", v: "#c49870", t: "#f0cfa4",
    m: "#4c803b", n: "#87bd59"
  };

  function px(x, y, ch) {
    x = Math.round(x); y = Math.round(y);
    const col = PAL[ch] || ch;
    if (col && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = col;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, row[i]);
      }
    }
  }
  function dot(x, y, ch) {
    post.push([Math.round(x), Math.round(y), PAL[ch] || ch]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, col] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = col;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const flap = Math.round(Math.sin(ph) * 0.85);

    // Tilted white birch log spanning lower-left to upper-right with wood ring end grain
    art(3, 4, [
      ".........vvtvv...",
      "........vtttttv..",
      ".......vttuvttuv.",
      "......cwttvvttuv.",
      ".....cwwcvttvvv..",
      "....cwddwcvvuv...",
      "...cwwcwwcsrrp...",
      "..cwddwccsrrqp...",
      ".cwwcwwcsrqqp....",
      ".cbddbccqqpp.....",
      "mnbccbcbbba......",
      "mmabbcbbba.......",
      ".aaabbbba........",
      "..aaaaaa........."
    ]);
    // Iconic small dark horizontal birch lenticels & crisp highlight
    px(8, 12, "d"); px(9, 12, "d");
    px(10, 8, "d"); px(11, 8, "d");
    // Tiny mossy accent tucked on lower-left bark rim
    px(3, 14, "n"); px(3, 15, "m"); px(4, 15, "m");

    // Curled peeling papery white/orange birch bark strip fluttering gently in the breeze
    const tipY = 13 + flap;
    art(10, 12, [
      "wcc...",
      "bcww..",
      ".bbssr"
    ]);
    // Fluttering scroll tip curling upward neatly showing both white outer & apricot inner face
    px(15, tipY, "s"); px(16, tipY, "r"); px(17, tipY, "q");
    px(16, tipY + 1, "w"); px(17, tipY + 1, "s"); px(18, tipY + 1, "r");
    px(15, tipY + 2, "w"); px(16, tipY + 2, "r"); px(17, tipY + 2, "q");
    px(17, tipY - 1, "w"); px(18, tipY - 1, "s");

    // Gentle tiny breeze line gliding near fluttering curl tip
    const bt = (f % N) / N;
    if (bt > 0.15 && bt < 0.72) {
      const bx = Math.round(16 + (bt - 0.15) * 5);
      const by = 10 + (bt > 0.42 ? 1 : 0);
      if (bx <= 20) dot(bx, by, "w");
      if (bx + 1 <= 20) dot(bx + 1, by, "c");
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
return white_birch_bark_curl_8bit;
},
function(){
const silk_sleep_bonnet_8bit = (() => {
  // 艶やかな桃色のシルクおやすみ帽　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2e1828";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#8c4355", b: "#cf7885", c: "#f2adb1", d: "#ffd7d4", w: "#fff5f2",
    r: "#7d2e47", s: "#c95b73", t: "#ff8ea6", u: "#ffd6e0",
    h: "#2e1828"
  };

  function px(x, y, ch) {
    x = Math.round(x); y = Math.round(y);
    const col = PAL[ch] || ch;
    if (col && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = col;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, row[i]);
      }
    }
  }
  function dot(x, y, ch) {
    post.push([Math.round(x), Math.round(y), PAL[ch] || ch]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, col] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = col;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const breath = Math.sin(ph);
    const lift = breath > 0.45 ? -1 : 0;
    const sway = Math.round(breath * 0.65);

    // Smooth glossy gathered peach-pink satin bonnet crown (clean bold shine bands, zero noise!)
    art(3, 4 + lift, [
      ".....ddddcccc.....",
      "...ddwwwdddcccc...",
      "..dwdddddccccbcc..",
      ".dddcccdccccbccc..",
      "cdcccbccccbcccbcaa",
      "cdcccbccccbcccbcaa",
      "cccccbccccbcccbbaa",
      "cccccccccccccccbaa",
      ".bbbcbbbbcbbbbbaa."
    ]);
    // Moving sleek liquid-satin specular crescent gliding softly across top dome
    const sh = Math.round(Math.sin(ph - 0.5) * 3.0);
    px(9 + sh, 5 + lift, "w");
    px(10 + sh, 5 + lift, "w");
    px(11 + sh, 5 + lift, "w");
    px(8 + sh, 6 + lift, "w");
    px(9 + sh, 6 + lift, "d");
    px(14 + sh, 7 + lift, "d");

    // Soft elastic satin headband cuff + shadowed inner rim
    art(4, 13, [
      ".wwddddddddddccb.",
      "cccccccccccccccba",
      "bbbbbbbbbbbbbbbaa",
      ".aahhhhhhhhhhhaa."
    ]);

    // Bold crisp rose-pink silk ribbon bow tie nestled cleanly front-left with neat flared tails
    art(4, 14, [
      "ut.tu",
      "tsrts",
      "ss.ss"
    ]);
    px(6, 15, "u");
    // Short tidy ribbon tails flared left & right swaying gently
    px(4 + sway, 17, "t"); px(5 + sway, 17, "s");
    px(8 + sway, 17, "s"); px(9 + sway, 17, "t");

    // Pearly satin sparkle accents twinkling softly near crown
    if (f >= 5 && f <= 13) {
      dot(4, 4, "w");
      if (f >= 8 && f <= 10) { dot(3, 4, "u"); dot(5, 4, "u"); dot(4, 3, "u"); dot(4, 5, "u"); }
    }
    if (f >= 20 && f <= 28) {
      dot(19, 5, "w");
      if (f >= 23 && f <= 25) { dot(18, 5, "u"); dot(20, 5, "u"); dot(19, 4, "u"); dot(19, 6, "u"); }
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
return silk_sleep_bonnet_8bit;
},
function(){
const electric_panini_press_8bit = (() => {
  // 波型鉄板のパニーニプレス機　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#4d576b", b: "#8996b0", c: "#c8d3e6", w: "#f2f7ff",
    i: "#1d202e", j: "#3b4157", k: "#6b7594",
    d: "#6e3410", e: "#c4772d", f: "#f2ba61",
    y: "#ffc845", r: "#de3a35", g: "#57b844",
    p: "#ff574a", q: "#56eb88",
    s: "#d4e2f2", t: "#ffffff", u: "#7c8fa8"
  };

  function px(x, y, ch) {
    x = Math.round(x); y = Math.round(y);
    const col = PAL[ch] || ch;
    if (col && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = col;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, row[i]);
      }
    }
  }
  function dot(x, y, ch) {
    post.push([Math.round(x), Math.round(y), PAL[ch] || ch]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, col] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = col;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const ph = t * Math.PI * 2;
    const press = Math.sin(ph) > 0.35 ? 1 : 0;

    // Lower brushed stainless base housing + corrugated iron grill + rubber feet
    art(4, 14, [
      "jijijijijijijiji",
      "wwwwwwwwwwwwwwww",
      "ccbiipiqiibwbbba",
      "bbbbiiiiiiiiabaa",
      ".iii........iii."
    ]);
    // Power red & pulsing green ready indicator lights
    px(8, 16, "p");
    px(11, 16, (f % 18) < 12 ? "q" : "j");
    px(14, 16, "c");

    // Thick toasted panini sandwich peeking out between ribbed plates!
    art(5, 10, [
      "fdefdefdefdefd",
      "yyyyrrrrrryyyy",
      "ggggyggggrgggg",
      "edeeeeddeeeede"
    ]);
    // Melting golden cheddar drips
    px(8, 12, "y"); px(14, 12, "y");

    // Hinged heavy brushed steel upper clamshell lid pressing gently
    const ly = 4 + press;
    art(4, ly, [
      "..wwwwwwwwwwww..",
      ".wccbccbccbccba.",
      "ccbbbbbbbbbbbbba",
      "akjkkjkkjkkjkkja",
      "ciiiiiiiiiiiiiic"
    ]);
    // Side steel hinge pillars connecting upper & lower housings
    px(4, 9, "b"); px(4, 10, "a"); px(4, 11, "a"); px(4, 12, "a"); px(4, 13, "a");
    px(19, 9, "a"); px(19, 10, "a"); px(19, 11, "a"); px(19, 12, "a"); px(19, 13, "a");
    // Rounded black insulated handle bar across front edge of upper lid
    for (let x = 6; x <= 17; x++) px(x, ly + 4, x === 6 || x === 17 ? "j" : "k");
    for (let x = 7; x <= 16; x++) px(x, ly + 4, x === 7 || x === 16 ? "k" : "i");

    // Diagonal bright sheen sweeping across brushed steel lid
    const sx = 6 + Math.floor(t * 14);
    for (let j = 0; j < 3; j++) {
      const lx = sx - j;
      if (lx >= 5 && lx <= 18) px(lx, ly + j, "w");
    }

    // Puffy savory white steam jets shooting sideways left & right from grill gaps!
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const life = (t * 2.0 + k * 0.5 + (side > 0 ? 0.25 : 0)) % 1;
        const px0 = side < 0 ? 3 - Math.round(life * 1.4) : 20 + Math.round(life * 1.4);
        const py0 = 11 - (life > 0.55 ? 1 : 0);
        const rx = Math.max(2, Math.min(21, px0));
        dot(rx, py0, life < 0.55 ? "t" : "s");
        dot(rx, py0 + 1, "s");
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
return electric_panini_press_8bit;
},
function(){
const wooden_clapper_bones_8bit = (() => {
  // 指に挟んで鳴らす木製ボーンズ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#21121c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#3d1726", b: "#732e42", c: "#b34e5a", d: "#e68c82", w: "#ffd0c2",
    y: "#f2b838", z: "#fff0a6", r: "#ff6e66"
  };

  function px(x, y, ch) {
    x = Math.round(x); y = Math.round(y);
    const col = PAL[ch] || ch;
    if (col && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = col;
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, row[i]);
      }
    }
  }
  function dot(x, y, ch) {
    post.push([Math.round(x), Math.round(y), PAL[ch] || ch]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, col] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = col;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // Two distinct slender curved lacquered rosewood rhythm bone slats!
  const leftBone = [
    "dw...",
    "dza..",
    "dcba.",
    ".dcba",
    "..dba",
    "..dba",
    "...dcba",
    "...dcba",
    "....dcba",
    "....dcba",
    ".....dba",
    ".....dba",
    "......cba",
    "......bba",
    ".......ba"
  ];

  const rightOpen = [
    "dcw..",
    "dzba.",
    ".dcba",
    "..cba",
    "..cba",
    "..dcba",
    "...cba",
    "...cba",
    "...dcba",
    "....cba",
    "....cba",
    "....bba",
    ".....ba",
    ".....aa"
  ];

  const rightWide = [
    ".dcw.",
    ".dzba",
    "..cba",
    "..dcba",
    "...cba",
    "...cba",
    "...dcba",
    "....cba",
    "....cba",
    "....cba",
    ".....ba",
    ".....ba",
    ".....aa"
  ];

  const rightClack = [
    "dcw..",
    "dzba.",
    "dcba.",
    ".dcba",
    ".dcba",
    "..cba",
    "..cba",
    "...cba",
    "...cba",
    "....cba",
    "....cba",
    "....bba",
    ".....ba",
    ".....aa"
  ];

  function scene(f) {
    // Rhythmic double-clack over 36 frames: clack at f=8..9 and f=16..17
    let state = "open";
    let impact = 0;
    if (f < 8) {
      state = f < 4 ? "open" : "wide";
    } else if (f === 8 || f === 9) {
      state = "clack";
      impact = f === 9 ? 1 : 0.75;
    } else if (f < 16) {
      state = f < 12 ? "open" : "wide";
      if (f < 11) impact = 0.4;
    } else if (f === 16 || f === 17) {
      state = "clack";
      impact = f === 17 ? 1 : 0.75;
    } else if (f < 26) {
      state = "wide";
      if (f < 20) impact = 0.5;
    } else {
      state = "open";
    }

    // Left stationary rosewood bone (slender tilted upper-left to lower-center)
    art(4, 4, leftBone);
    // Right hinged swinging rosewood bone (clearly separate paddle stick!)
    const rShift = state === "wide" ? 2 : state === "open" ? 1 : 0;
    const rMap = state === "wide" ? rightWide : state === "open" ? rightOpen : rightClack;
    art(9 + rShift, 4, rMap);

    // Subtle gleaming lacquer sweep rolling along left & right shafts
    const sheenRow = 5 + Math.floor(((Math.sin((f / N) * Math.PI * 2) * 0.5 + 0.5)) * 8);
    const sxL = 4 + Math.floor((sheenRow - 4) * 0.45);
    if (g[sheenRow * S + sxL]) px(sxL, sheenRow, "w");
    const sxR = 10 + rShift + Math.floor((sheenRow - 4) * 0.35);
    if (g[sheenRow * S + sxR]) px(sxR, sheenRow, "w");

    // Crisp gold-coral rhythm burst spark ticks exploding from meeting upper tips!
    if (impact > 0.25) {
      dot(8, 3, "z");
      dot(11, 2, impact > 0.7 ? "r" : "y");
      dot(6, 3, "y");
      dot(14, 3, "z");
      if (impact > 0.7) {
        dot(3, 6, "z");
        dot(17, 5, "r");
        dot(9, 5, "z");
      }
    }

    // Gentle floating musical resonance ticks on right
    const vt = (f % 18) / 18;
    if (vt > 0.1 && vt < 0.72) {
      dot(19, 9 - Math.round((vt - 0.1) * 4), "y");
      dot(20, 10 - Math.round((vt - 0.1) * 4), "z");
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
return wooden_clapper_bones_8bit;
},
function(){
const terraced_stone_wall_pad_8bit = (() => {
  // 野面積みの古い石垣テラス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#cce67e", g: "#9bcb57", G: "#6da143", d: "#467838",
    W: "#dce0ea", C: "#b5b8c7", c: "#8c8e9e",
    a: "#9a9daf", A: "#73768a", s: "#535469",
    b: "#aba1a6", B: "#857b82", r: "#635961",
    k: "#2c2536"
  };

  function flower(bx, by, sway, bright) {
    const sx = bx + sway;
    px(bx, by, "#467838");
    px(sx - 1, by - 1, "#ffbd2b");
    px(sx + 1, by - 1, bright ? "#ffea75" : "#d98414");
    px(sx, by - 2, "#fff9c9");
    px(sx, by - 1, "#d95f24");
  }

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const sw1 = Math.sin(a) > 0.35 ? 1 : Math.sin(a) < -0.35 ? -1 : 0;
    const sw2 = Math.sin(a + 1.8) > 0.35 ? 1 : Math.sin(a + 1.8) < -0.35 ? -1 : 0;
    const sw3 = Math.sin(a + 3.1) > 0.4 ? 1 : Math.sin(a + 3.1) < -0.4 ? -1 : 0;

    // 苔むした草地テラスと段違いの大きな自然石ブロック
    art(3, 6, [
      ".LLggggLLggLLgggL.",
      "gGggGGGgGGggGGGgGd",
      "dGGdGGGdGGddGGGdGd",
      "WWWWCccWWWWWcCCWCc",
      "CCCCCkCCCCCCkCCCCc",
      "aaaaAkbbbbbkAAAAAk",
      "aAAAAkBBBBBskAAAAk",
      "AsssAkBrrrrskssssk",
      "kAAkkkkkkkAAAskbbk",
      "aAAAAkAAAAAskBBBrk",
      "AAAAAskAAAAAkBrrrk",
      "sssAAkbbbbbkAAAAAk",
      "aAAAAkBBBBBsAAAAAk",
      "ssssskrrrrrksssssk"
    ], PAL);

    // 上部の草の芽
    px(5 + sw1, 5, "#9bcb57");
    px(14 + sw2, 5, "#cce67e");
    px(18 + sw3, 5, "#6da143");

    // 隙間から顔を出して風に揺れる黄色い野花
    flower(9, 6, sw2, true);
    flower(7, 13, sw1, false);
    px(6, 13, "#6da143");
    flower(16, 15, sw3, true);
    px(17, 15, "#467838");

    // 上段石のさりげないキラリ
    if (f >= 14 && f <= 20) {
      dot(13, 9, "#ffffff");
      if (f >= 16 && f <= 18) {
        dot(12, 9, "#dce0ea");
        dot(14, 9, "#dce0ea");
      }
    }

    // 漂う花粉の粒
    const p1x = 6 + Math.round((f / N) * 11);
    const p1y = 14 - Math.round(((f + 6) % N) * 0.22);
    if (p1y >= 3 && p1y <= 17 && p1x <= 20) dot(p1x, p1y, "#fff39e");
    const p2x = 18 - Math.round(((f + 22) % N) / N * 10);
    const p2y = 17 - Math.round(((f + 22) % N) * 0.22);
    if (p2y >= 3 && p2y <= 17 && p2x >= 3) dot(p2x, p2y, "#fff9c9");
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
return terraced_stone_wall_pad_8bit;
},
function(){
const floating_lighthouse_ship_8bit = (() => {
  // 赤い船体に灯台塔を載せた灯船　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    R: "#e63e3c", r: "#b8222e", H: "#ff7866",
    W: "#ffffff", w: "#eef5fa", s: "#9fb2c7", c: "#cfdbe6",
    G: "#ffcf3d", Y: "#fff28c", O: "#e8891c",
    B: "#7de2f5", b: "#296387",
    M: "#3d4654", n: "#21344d"
  };

  function beam(x, y, dir, reach) {
    for (let d = 1; d <= reach; d++) {
      const bx = x + dir * d;
      if (bx < 3 || bx > 20) continue;
      const col = d <= 2 ? "#fffce0" : d <= 4 ? "#fff28c" : "#ffcf3d";
      dot(bx, y, col);
      if (d >= 2 && d <= reach - 1) {
        dot(bx, y - 1, d <= 3 ? "#fff28c" : "#e8891c");
        dot(bx, y + 1, d <= 3 ? "#fff28c" : "#e8891c");
      }
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const bob = Math.sin(a * 2) > 0.4 ? -1 : 0;
    const sy = 3 + bob;
    const sweep = Math.cos(a);
    const lensShift = Math.round(Math.sin(a));

    // 奥へ回る黄金の光条
    if (Math.sin(a) < 0) {
      if (sweep < -0.15) beam(9, sy + 4, -1, Math.round(2 + Math.abs(sweep) * 4));
      if (sweep > 0.15) beam(14, sy + 4, 1, Math.round(2 + Math.abs(sweep) * 4));
    }

    // 灯台塔・操舵室・赤い船体
    art(4, sy, [
      ".......G........",
      "......HRr.......",
      ".....RHRrr......",
      ".....MMMMMM.....",
      ".....OGYYGO.....",
      ".....OGYYGO.....",
      "....MMMMMMMM....",
      ".....Wwccss.....",
      ".....Wwbcss.....",
      ".rrr.RrrRrr..R..",
      ".wBs.Wwccss..M..",
      ".wcs.Wwcwss..M..",
      "HHHHHHHHHHHHHHHR",
      "RRRRwwRRRwwRRRRr",
      ".rrGrrGrrGrrGrr.",
      "..nnnnnnnnnnnn.."
    ], PAL);

    // 回転レンズのハイライト移動
    px(11 + lensShift, sy + 4, "#fffce0");
    px(11 + lensShift, sy + 5, "#ffffff");

    // 船首の小旗がはためく
    const flap = Math.sin(a * 2) > 0 ? 0 : 1;
    px(18, sy + 9 + flap, "#ff7866");

    // 手前へ回る黄金の光条
    if (Math.sin(a) >= 0) {
      if (sweep < -0.15) beam(9, sy + 4, -1, Math.round(2 + Math.abs(sweep) * 4));
      if (sweep > 0.15) beam(14, sy + 4, 1, Math.round(2 + Math.abs(sweep) * 4));
    }

    // ランタンの芯キラリ
    if (Math.abs(sweep) > 0.7) {
      dot(11 + lensShift, sy + 4, "#ffffff");
    }

    // 波に揺れる青い海帯と白波
    const waveShift = Math.floor(f / 4);
    for (let x = 3; x <= 20; x++) {
      const w = Math.sin((x + waveShift) * 0.85) > 0.25 ? 0 : 1;
      const top = 18 + w;
      px(x, top, w === 0 ? "#f0faff" : "#7ccdf0");
      for (let y = top + 1; y <= 20; y++) {
        px(x, y, y === 20 ? "#164073" : ((x + waveShift) % 5 === 0 ? "#3f97cf" : "#2366a3"));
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
return floating_lighthouse_ship_8bit;
},
function(){
const wooden_camera_kaleido_8bit = (() => {
  // 覗くと虹色の木製レンズカメラ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const GEM_BLUE = ["#1a2f78", "#274eb0", "#3a7bd9", "#5cb3f7", "#91e0ff", "#2f68c4", "#204194", "#4594eb"];
  const RAINBOW = ["#ff4568", "#ff9b2b", "#ffe94a", "#45e07d", "#35d6f2", "#4b78ff", "#9e52ff", "#ff5cc8"];

  const PAL = {
    H: "#f6dbab", L: "#e3b67c", M: "#c28954", D: "#8c5733",
    g: "#6e4332", G: "#4a2c22", l: "#915e45",
    s: "#aab7c7", S: "#6c7a8e", W: "#ffffff",
    b: "#cf9830", B: "#ffe67d", e: "#875c1d",
    r: "#d42436"
  };

  function scene(f) {
    let press = 0;
    if (f >= 8 && f < 13) press = f >= 10 ? 2 : 1;
    else if (f >= 13 && f < 17) press = 2;
    else if (f >= 17 && f < 22) press = f <= 19 ? 1 : 0;
    const rainbowOn = f >= 11 && f <= 36;
    const shift = Math.floor(f / 2);

    // 赤いシャッターボタン（ぽちっと押される）
    const by = 4 + press;
    if (press < 2) {
      rect(6, by, 3, 1, "#ff5964");
      px(6, by, "#ffb5b5");
    }
    rect(6, by + 1, 3, 1, "#d42436");
    px(8, by + 1, "#871625");
    rect(5, 6, 5, 1, "#aab7c7");
    px(5, 6, "#ffffff");

    // 右上のファインダー
    rect(14, 5, 4, 2, "#e3b67c");
    rect(14, 5, 4, 1, "#f6dbab");
    rect(15, 5, 2, 2, "#6c7a8e");
    px(15, 5, "#ffffff");

    // ストラップ金具
    rect(3, 11, 1, 3, "#e89a78");
    rect(20, 11, 1, 3, "#e89a78");

    // 白木と濃茶グリップのカメラ本体
    art(4, 7, [
      ".HHHHHHHHHHHHHH.",
      "HLLrLLMMMMLSWWMD",
      "HLMMMMMMMMLsSWMD",
      "lllllllllllllllg",
      "gggggggggggggggG",
      "gggggggggggggggG",
      "gggggggggggggggG",
      "gggggggggggggggG",
      "MMMMMMMMMMMMMMMD",
      "bMMMMMMMMMMMMMMb",
      "MMMMMMMMMMMMMMMD",
      ".DDDDDDDDDDDDDD."
    ], PAL);

    // 録画ランプの点灯
    px(7, 8, press > 0 ? "#ffb5b5" : "#d42436");

    // 真鍮リング
    const cx = 11, cy = 13;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 18 && d2 >= 11) {
          px(cx + dx, cy + dy, dx + dy < -1 ? "#ffe67d" : (dx + dy > 2 ? "#875c1d" : "#cf9830"));
        }
      }
    }

    // 多面体の青い宝石レンズ（押すと七色にきらめく）
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 10) continue;
        const sec = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 8) & 7;
        let col;
        if (rainbowOn) {
          col = RAINBOW[(sec + shift + (d2 <= 1 ? 4 : 0)) & 7];
          if (d2 === 0 && (f % 4) < 2) col = "#ffffff";
        } else {
          col = d2 <= 1 ? "#5cb3f7" : GEM_BLUE[(sec + (Math.floor(f / 8) % 2)) & 7];
        }
        px(cx + dx, cy + dy, col);
      }
    }
    px(cx - 1, cy - 1, "#ffffff");
    px(cx - 2, cy - 1, rainbowOn ? "#fff9c9" : "#91e0ff");

    // シャッター発光と七色きらめき
    if (f >= 12 && f <= 18) {
      dot(17, 7, "#ffffff");
      dot(16, 7, "#ffe94a");
      dot(18, 7, "#ffe94a");
      dot(17, 6, "#35d6f2");
      dot(17, 8, "#35d6f2");
    }
    if (rainbowOn) {
      const k = (f - 11) % 12;
      if (k < 6) dot(6, 17, RAINBOW[(shift + 2) & 7]);
      if (k >= 4 && k < 10) dot(16, 17, RAINBOW[(shift + 5) & 7]);
      if (f >= 13 && f <= 26 && (f % 3 === 0)) dot(7, 4, "#ffe94a");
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
return wooden_camera_kaleido_8bit;
},
function(){
const glass_curio_vitrine_8bit = (() => {
  // 縦長ガラス扉の陳列ショーケース　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    H: "#ffffff", L: "#e6ecf5", M: "#c3cedc", D: "#8f9cb0",
    b: "#46596e", B: "#5e748c", l: "#758ca3",
    g: "#6cbdd1", G: "#c9f2fc",
    y: "#e0aa36", Y: "#ffef96",
    u: "#4e8ef0", p: "#ff8cb0",
    a: "#e69325", r: "#e83a61", R: "#ff9cb2",
    t: "#2b8f8c"
  };

  function scene(f) {
    // 冠モールディング付きの白い縦長キャビネットと三段ガラス棚
    art(5, 3, [
      "HHHHHHHHHHLLMD",
      ".LLLLLLLLLMMD.",
      ".HbbbbbbbbbbMD",
      ".HBlYlBlplBMbD",
      ".HBlYlBluuBMbD",
      ".HGGGGGGGGgMbD",
      ".HBlaaBlRlBMbD",
      ".HBlaaBlrrBMbD",
      ".HGGGGGGGGgMbD",
      ".HBluuBlHHBMbD",
      ".HBtttlHHyBMbD",
      ".HGGGGGGGGgMbD",
      ".HLLLLLLLLLMMD",
      ".HMMMMMMMMMMMD",
      ".HLMMMyyMMMLMD",
      ".HDDDDDDDDDDDD",
      ".HLMD.....MLMD",
      ".HMMD.....MMDD"
    ], PAL);

    // ガラス扉の右ツマミ
    px(14, 11, "#e0aa36");
    px(14, 10, "#ffef96");

    // ガラス面を斜めに抜ける白い光沢
    const sweep = f < 38 ? 2 + (f / 37) * 20 : 99;
    for (let y = 5; y <= 14; y++) {
      for (let x = 7; x <= 14; x++) {
        const diag = (x - 7) + (y - 5);
        const d = diag - sweep;
        if (d >= 0 && d < 1.8) px(x, y, "#ffffff");
        else if (d >= -1.2 && d < 0) px(x, y, "#def8ff");
      }
    }

    // 光沢通過時のキラリ
    if (f >= 12 && f <= 18) dot(9, 7, "#ffffff");
    if (f >= 20 && f <= 26) dot(12, 10, "#ff9cb2");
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
return glass_curio_vitrine_8bit;
},
function(){
const camel_double_hump_8bit = (() => {
  // ふっくら並んだラクダのこぶ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, fn(u, v, d));
      }
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const b1 = Math.sin(a * 2) > 0.4 ? -1 : Math.sin(a * 2) < -0.6 ? 1 : 0;
    const b2 = Math.sin(a * 2 - 1.2) > 0.4 ? -1 : Math.sin(a * 2 - 1.2) < -0.6 ? 1 : 0;
    const sway1 = Math.sin(a * 2 - 0.4) > 0.35 ? 1 : Math.sin(a * 2 - 0.4) < -0.35 ? -1 : 0;
    const sway2 = Math.sin(a * 2 - 1.6) > 0.35 ? 1 : Math.sin(a * 2 - 1.6) < -0.35 ? -1 : 0;

    // 大小二つのふっくら独立した丸いこぶ（谷間をはっきり開けてラクダらしく！）
    oval(7, 10 + b1, 3.4, 4.4, (u, v) => {
      const l = -0.45 * u - 0.55 * v;
      return l > 0.3 ? "#f7d494" : l > 0 ? "#e3ad68" : l > -0.35 ? "#c28246" : "#945a2e";
    });
    oval(16, 11 + b2, 3.0, 3.6, (u, v) => {
      const l = -0.45 * u - 0.55 * v;
      return l > 0.3 ? "#f7d494" : l > 0 ? "#e3ad68" : l > -0.35 ? "#c28246" : "#945a2e";
    });

    // 丸くカーブした背中とお腹の土台
    for (let x = 3; x <= 20; x++) {
      const nx = (x - 11.5) / 8.8;
      if (Math.abs(nx) > 1) continue;
      const arch = Math.sqrt(Math.max(0, 1 - nx * nx));
      const top = Math.round(14 - arch * 1.4);
      const bot = Math.round(16 + arch * 2.5);
      for (let y = top; y <= bot; y++) {
        let col = "#c28246";
        if (y === bot && x >= 6 && x <= 17) col = "#d1b07d";
        else if (y === bot - 1 && x >= 6 && x <= 17) col = "#f0d7ac";
        else if (x <= 10 && y <= 14) col = "#e3ad68";
        else if (x >= 17 || y === bot) col = "#945a2e";
        px(x, y, col);
      }
    }

    // 谷間のくっきり陰影ライン
    px(11, 13, "#693c1e");
    px(12, 13, "#693c1e");
    px(11, 14, "#945a2e");
    px(12, 14, "#945a2e");

    // ハイライト弧
    px(5, 8 + b1, "#fcebc0");
    px(6, 8 + b1, "#fcebc0");
    px(15, 9 + b2, "#fcebc0");
    px(16, 9 + b2, "#f7d494");

    // こぶ頭頂の揺れる毛束
    px(6 + sway1, 5 + b1, "#dba260");
    px(7 + sway1, 5 + b1, "#bf7f43");
    px(15 + sway2, 7 + b2, "#dba260");
    px(16 + sway2, 7 + b2, "#bf7f43");

    // 歩くときなびく側面の毛束
    px(4 + sway1, 13, "#945a2e");
    px(19 + sway2, 14, "#945a2e");

    // ふわっと横に漂う砂粒
    const dp = f % 24;
    if (dp < 12) {
      dot(19 + (dp > 6 ? 1 : 0), 19, "#f7d494");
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
return camel_double_hump_8bit;
}
]);
