window.pixelBatch("7231-8bit",[
function(){
const microfilm_reader_box_8bit = (() => {
  // 画面に映すレトロなマイクロ読取機　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#6e5d4d", b: "#bfaa8e", c: "#efe4cc", w: "#fbf4e3",
    d: "#122630", s: "#265261", t: "#4c8f91", l: "#9ee3d4", e: "#e8fff5",
    r: "#1c1a2a", m: "#3f3b54", h: "#7c7796",
    u: "#705336", f: "#b5854b", y: "#e8b84a",
    o: "#e86f38", p: "#468bd1", g: "#5bf08a", n: "#1e5e38",
    i: "#9ba6bd"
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
    const col = PAL[ch] || ch;
    post.push([Math.round(x), Math.round(y), col]);
  }
  function drawReel(cx, cy, phase) {
    // 5x5 round black film reel with rotating spool cutouts
    art(cx - 2, cy - 2, [
      ".hhh.",
      "hrmrh",
      "rmyrm",
      "rrmrr",
      ".rrr."
    ]);
    // Rotating spoke bright marks and amber film hole
    const pts = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    const a = pts[phase % 8];
    const b = pts[(phase + 4) % 8];
    const hole = pts[(phase + 2) % 8];
    px(cx + a[0], cy + a[1], "h");
    px(cx + b[0], cy + b[1], "m");
    px(cx + hole[0], cy + hole[1], "f");
    px(cx, cy, "y");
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
    // Main cream retro hood housing + right shaded depth wall + lower deck
    art(3, 3, [
      "..wwwwwwwwwwb.....",
      ".wccccccccccba....",
      ".wcdssssssssba....",
      ".wcdssssssssba....",
      ".wcdssssssssba....",
      ".wcdssssssssba....",
      ".wcdssssssssba....",
      ".wcdssssssssba....",
      ".wcdssssssssba....",
      ".wccbbbbbbbbba....",
      ".wccccccccccccb...",
      "wccciuuuuuuuiccb..",
      "cbccbbbbbbbbccba..",
      "b.aao..p..na.baa..",
      "r..aaaaaaaaa..ra.."
    ]);
    // Adjust main box width slightly tighter & add recessed side vents
    // Right body vents
    px(14, 7, "a"); px(15, 7, "a");
    px(14, 9, "a"); px(15, 9, "a");
    // Recessed screen body clean rectangle (x=5..12, y=5..11)
    for (let y = 5; y <= 11; y++) {
      for (let x = 5; x <= 12; x++) {
        px(x, y, y === 5 || x === 5 ? "d" : "s");
      }
    }
    // Scrolling highlight scanline band across the microfilm screen
    const scanY = 5 + (Math.floor((f / N) * 7) % 7);
    const prevY = scanY > 5 ? scanY - 1 : 11;
    for (let x = 6; x <= 12; x++) {
      px(x, prevY, "t");
      px(x, scanY, "l");
    }
    // Subtle glowing text columns on screen
    const textRows = [6, 8, 10];
    for (const ry of textRows) {
      const hot = ry === scanY || ry === prevY;
      const col = hot ? "e" : "t";
      px(6, ry, col); px(7, ry, col); px(8, ry, col);
      px(10, ry, col); px(11, ry, col);
    }
    // Diagonal glass corner glint
    px(6, 5, "l"); px(5, 6, "t");
    // Tiny top brass nameplate & upper trim highlight
    px(8, 3, "y"); px(9, 3, "y"); px(10, 3, "y");
    // Moving amber film strip on deck stage (y=14, x=7..13)
    const fs = Math.floor(f / 3) % 3;
    for (let x = 7; x <= 13; x++) {
      px(x, 14, (x + fs) % 3 === 0 ? "f" : "u");
    }
    // Console buttons & blinking green power LED
    px(7, 16, "o");
    px(9, 16, "y");
    px(11, 16, "p");
    px(13, 16, (f % 18) < 10 ? "g" : "n");
    // Clean bottom cream fascia & feet
    for (let x = 5; x <= 15; x++) px(x, 17, "b");
    px(6, 18, "r"); px(7, 18, "r");
    px(14, 18, "r"); px(15, 18, "r");
    // Slight compact right depth cleanup for balanced silhouette
    for (let y = 13; y <= 17; y++) {
      if (g[y * S + 18]) g[y * S + 18] = "";
    }
    // Two balanced foreground spinning black film reels
    const rp = Math.floor((f / N) * 24) % 8;
    drawReel(6, 17, rp);
    drawReel(15, 17, (rp + 3) % 8);
    // Tiny bright center reel pins on top for readability
    dot(6, 17, "y");
    dot(15, 17, "y");
    // Crisp side vent shadow ticks
    px(14, 11, "a"); px(15, 11, "a");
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
return microfilm_reader_box_8bit;
},
function(){
const azure_tide_crescent_fx_8bit = (() => {
  // 白波を巻き上げる青い潮流の弧　12fps・32コマ
  const S = 24, N = 32;
  const K = "#132042";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#0f2c66", b: "#1d5da8", c: "#288ad1", d: "#49bce8", e: "#91e4f7", w: "#eefbff", f: "#ffffff"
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

  const waveA = [
    "........fwwwf...",
    ".....fweeeeddf..",
    "....weedddcccfd.",
    "...weddccbbccfd.",
    "..wedccbbaaccbd.",
    ".wdccbba...bbcd.",
    ".wdcba......bcd.",
    "wdcba........bd.",
    "wcba.........b..",
    "ecba............",
    "ebca............",
    "edba............",
    ".ecba...........",
    "..edba..........",
    "...edcba........",
    "....feecbb......",
    "......fedcc....."
  ];

  const waveB = [
    ".......fwwwf....",
    ".....fweeeeddf..",
    "....weedddcccf..",
    "...weddccbbccfd.",
    "..wedccbbaaccbd.",
    ".wdccbba...bbcd.",
    ".wdcba......bcd.",
    "wdcba........bd.",
    "wcba.........b..",
    "ecba............",
    "ebba............",
    "edba............",
    ".ecba...........",
    "..edba..........",
    "...eecba........",
    "....fedcbb......",
    "......fedcc....."
  ];

  function scene(f) {
    const phase = Math.floor(f / 8) % 4;
    const wMap = phase % 2 === 0 ? waveA : waveB;
    art(4, 4, wMap);
    // Flowing white-cyan highlight ribbons racing along the outer crest
    const flow = Math.floor((f / N) * 8);
    const arcPts = [
      [5, 13], [5, 11], [6, 9], [8, 7], [10, 5], [13, 5], [15, 6], [17, 7]
    ];
    const h0 = arcPts[flow % arcPts.length];
    const h1 = arcPts[(flow + 1) % arcPts.length];
    const h2 = arcPts[(flow + 4) % arcPts.length];
    px(h0[0], h0[1], "f");
    px(h1[0], h1[1], "w");
    px(h2[0], h2[1], "f");
    // Bold crisp splash spray lobes connected cleanly with dark outline
    if (phase === 0) {
      px(14, 3, "w"); px(15, 3, "f");
      px(20, 8, "w"); px(20, 9, "e");
    } else if (phase === 1) {
      px(12, 3, "w"); px(13, 3, "f");
      px(20, 7, "f"); px(20, 8, "e");
    } else if (phase === 2) {
      px(13, 3, "f"); px(14, 3, "e");
      px(20, 9, "f"); px(20, 10, "e");
    } else {
      px(15, 3, "f"); px(16, 3, "e");
      px(20, 10, "w"); px(20, 11, "d");
    }
    // High-contrast crisp ocean spray droplets (deep blue shadow dot + bright cyan-white core)
    const s1 = (f / N) % 1;
    const s2 = ((f / N) + 0.5) % 1;
    const dx1 = Math.max(4, Math.min(19, Math.round(7 + s1 * 4)));
    const dy1 = Math.max(3, Math.min(5, Math.round(4 - (s1 < 0.5 ? 1 : 0))));
    const dx2 = Math.max(18, Math.min(20, Math.round(18 + s2 * 2)));
    const dy2 = Math.max(12, Math.min(16, Math.round(12 + s2 * 4)));
    dot(dx1, dy1, "b");
    dot(dx1, dy1 - 1, "e");
    dot(dx2, dy2, "c");
    dot(dx2, dy2 - 1, "f");
    // Tiny sparkle core inside surge belly
    const sp = arcPts[(flow + 2) % arcPts.length];
    dot(sp[0] + 1, sp[1] + 1, "f");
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
return azure_tide_crescent_fx_8bit;
},
function(){
const wooden_kubb_king_play_8bit = (() => {
  // 木の王様を倒す北欧クッブ遊び　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#1f4f28", b: "#489e40", c: "#8cd959",
    d: "#5e3c29", e: "#85583a",
    p: "#9c7d56", q: "#d4b487", w: "#faf0d4",
    r: "#9e2329", s: "#ed4a45",
    y: "#cc8821", z: "#ffe26a",
    u: "#734926", v: "#c48d52", t: "#f2d6a0"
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
  function drawBaton(cx, cy, rot) {
    const shapes = [
      ["tuvv"],
      ["tv.", ".vu", "..u"],
      ["t", "v", "u"],
      ["..t", ".v.", "u.."]
    ];
    const s = shapes[rot % 4];
    const ox = cx - Math.floor(s[0].length / 2);
    const oy = cy - Math.floor(s.length / 2);
    art(ox, oy, s);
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
    // Contact around f=14..16 shakes the King and nudges side blocks playfully
    let wk = 0, wl = 0, wr = 0;
    if (f >= 14 && f <= 26) {
      const dt = (f - 14) / 12;
      const damp = 1 - dt;
      wk = Math.round(Math.sin(dt * Math.PI * 5) * damp * 1.1);
      wl = dt > 0.12 && dt < 0.7 ? (Math.sin(dt * Math.PI * 4) > 0.45 ? -1 : 0) : 0;
      wr = dt > 0.18 && dt < 0.8 ? (Math.sin(dt * Math.PI * 4) < -0.45 ? 1 : 0) : 0;
    }

    // Floating green grass turf patch with soil edge
    art(3, 15, [
      "..bbbbbbbbbbbbbb..",
      ".bbbcbbbabbbcbabb.",
      "bbabbbabbbabbbabbb",
      ".bddddedddedddedb.",
      "...ddedddeddded..."
    ]);

    // Left wooden kubb block
    art(4 + wl, 12, [
      "wwp",
      "wqp",
      "wqp",
      "qqp",
      "qpp"
    ]);
    // Right wooden kubb block
    art(17 + wr, 12, [
      "wwp",
      "wqp",
      "wqp",
      "qqp",
      "qpp"
    ]);

    // Central tall symmetric 5px-wide King piece with bold 3-prong golden crown & crimson collar
    const kx = 10 + wk;
    art(kx, 4, [
      "z.z.z",
      "zyzyz",
      "ssrrr",
      "wwqqp",
      "wqqqp",
      "wqqqp",
      "wqqqp",
      "qqqqp",
      "qqqpp",
      "qqqpp",
      "qqppp",
      "qpppp"
    ]);
    // Crisp bright crown center jewel & grounding grass blades
    px(kx + 2, 5, "w");
    px(5, 17, "c"); px(11, 16, "b"); px(13, 16, "b"); px(18, 17, "c");

    // Spinning wooden baton soaring clearly along upper-left arc (keeps King silhouette clear!)
    const p = ((f + 2) % N) / N;
    let bx, by;
    if (p < 0.36) {
      const t = p / 0.36;
      bx = 5 + t * 4;
      by = 10 - Math.sin(t * Math.PI) * 3;
    } else if (p < 0.68) {
      const t = (p - 0.36) / 0.32;
      bx = 9 + t * 10;
      by = 8 - Math.sin(t * Math.PI) * 2 + t * 2;
    } else {
      const t = (p - 0.68) / 0.32;
      bx = 19 - t * 14;
      by = 10 - Math.sin(t * Math.PI) * 2;
    }
    const rot = Math.floor(f / 3) % 4;
    // Slight arc motion trail tick behind flying baton
    const bxp = Math.max(5, Math.min(18, Math.round(bx)));
    const byp = Math.max(5, Math.min(11, Math.round(by)));
    if (p < 0.68 && bxp > 6) dot(bxp - 2, byp + 1, "w");
    drawBaton(bxp, byp, rot);

    // Impact golden spark burst when baton passes King around f=14..18
    if (f >= 14 && f <= 18) {
      dot(kx - 1, 5, "z");
      dot(kx + 5, 4, "z");
      if (f <= 16) dot(kx + 2, 3, "w");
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
return wooden_kubb_king_play_8bit;
},
function(){
const hospital_wristband_8bit = (() => {
  // バーコード柄の入院リストバンド　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#8295ab", b: "#b7c7d9", c: "#dce6f2", w: "#f4f8fc", f: "#ffffff",
    d: "#1b528c", e: "#318ad4", h: "#7cc4f5",
    m: "#5ec4d4", k: "#1e202e", s: "#46a8e8"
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
    const bob = Math.round(Math.sin(ph) * 0.75);
    const ox = 3;
    const oy = 6 + bob;

    // Clean tilted oval white hospital wristband with hollow soft-gray inner back strap
    art(ox, oy, [
      "......cccccccc....",
      "...cccbbbbbbbaccc.",
      "..ccbaaaaaaaaaaacc",
      ".eheaabbbbbbbbaaaw",
      ".ehdaabeeeeeebbaaw",
      "ehedcwwwwwwwwwwcwb",
      "edddcwmwmmmmmmwcwb",
      ".eeecwfwkfkfkfwcwa",
      "..eecwfwkfkfkfwca.",
      "...ebwfwkfkfkfwba.",
      "....bwwwwwwwwwwb..",
      ".....bbbccccbbb..."
    ]);
    // Pure curved white band + crisp barcode vertical stripes (strictly no letters!)
    for (let x = ox + 6; x <= ox + 14; x++) {
      px(x, oy + 6, "m");
      px(x, oy + 7, "w");
      px(x, oy + 8, "w");
      px(x, oy + 9, "w");
      px(x, oy + 10, "c");
    }
    for (const bx of [7, 9, 10, 12, 14]) {
      px(ox + bx, oy + 7, "k");
      px(ox + bx, oy + 8, "k");
      px(ox + bx, oy + 9, "k");
    }
    // Crisp blue snap-clip clasp joining left-front end with two bright silver/cyan rivets
    art(ox, oy + 3, [
      ".hde",
      ".hee",
      "ehed",
      "edde",
      ".hee",
      "..ee"
    ]);
    px(ox + 1, oy + 4, "f");
    px(ox + 1, oy + 6, "f");
    // Traveling clean white gloss band sliding smoothly across curved strap
    const sh = Math.floor((f / N) * 14) + 4;
    for (let j = 0; j < 5; j++) {
      const sx = ox + sh - j;
      const sy = oy + 6 + j;
      if (sx >= ox + 6 && sx <= ox + 14 && sy <= oy + 10 && g[sy * S + sx] !== PAL.k) {
        px(sx, sy, "f");
      }
    }
    // Clean medical blue-white twinkle sparkles pulsing gently
    if (f >= 4 && f <= 12) {
      dot(19, 5, "s");
      if (f >= 7 && f <= 9) { dot(18, 5, "h"); dot(20, 5, "h"); dot(19, 4, "h"); dot(19, 6, "h"); }
    }
    if (f >= 18 && f <= 26) {
      dot(4, 18, "s");
      if (f >= 21 && f <= 23) { dot(3, 18, "h"); dot(5, 18, "h"); dot(4, 17, "h"); dot(4, 19, "h"); }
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
return hospital_wristband_8bit;
},
function(){
const street_shoe_scraper_iron_8bit = (() => {
  // 玄関脇の古い鉄製泥落とし器　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#4e5263", b: "#828699", c: "#b8bdd0", d: "#e2e6f0",
    r: "#1d1f2e", s: "#393d54", t: "#69708c", h: "#a8b2cc",
    y: "#e6b94c", m: "#4c823d", n: "#82bf5c",
    u: "#9c703b", v: "#d4ab6a", w: "#f5deb0"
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

  const sandSeeds = [
    { x: 7, d: 0.0, sp: 1.0 },
    { x: 10, d: 0.22, sp: 1.2 },
    { x: 13, d: 0.48, sp: 1.1 },
    { x: 16, d: 0.72, sp: 1.25 },
    { x: 9, d: 0.62, sp: 1.0 },
    { x: 14, d: 0.14, sp: 1.15 }
  ];

  function scene(f) {
    // Graceful slender wrought-iron scrolled uprights + sharp flat scraper blade on wide stone plinth
    art(3, 4, [
      "..tt..........tt..",
      ".th.t........t.ht.",
      ".ts............st.",
      "tts............stt",
      ".ts............st.",
      ".thhhhhhhhhhhhhht.",
      ".tsryssssssssyrst.",
      "tts............stt",
      ".ts............st.",
      ".ts............st.",
      ".yss..........ssy.",
      ".ddddccccccccdddd.",
      "dcccbbaaaaaabbcccd",
      "dbnbbbbuvvubbbbnbd",
      "bmaabbbbaaabbbbaam",
      ".aaaaaaaaaaaaaaaa."
    ]);
    // Tiny green moss tufts clinging neatly to weathered stone corners
    px(4, 17, "n"); px(4, 18, "m");
    px(19, 17, "n"); px(19, 18, "m");
    // Swept golden sand mound sitting on recessed stone tray
    px(9, 16, "u"); px(10, 16, "v"); px(11, 16, "w"); px(12, 16, "v"); px(13, 16, "u");
    // Bright moving glint sweeping back & forth along sharpened top scraper blade edge (y=9, x=5..18)
    const gx = 6 + Math.round((Math.sin((f / N) * Math.PI * 2) * 0.5 + 0.5) * 10);
    px(gx, 9, "d");
    if (gx + 1 <= 18) px(gx + 1, 9, "h");
    if (gx - 1 >= 5) px(gx - 1, 9, "h");
    // Crisp falling sand grit grains swept briskly off blade edge down onto stone
    const t = f / N;
    for (const s of sandSeeds) {
      const life = (t * s.sp + s.d) % 1;
      const sx = s.x + (life > 0.55 ? (s.x > 11 ? 1 : -1) : 0);
      const sy = 11 + Math.round(life * life * 4.5);
      if (sy >= 12 && sy <= 14) {
        dot(sx, sy, life < 0.4 ? "w" : life < 0.72 ? "v" : "u");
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
return street_shoe_scraper_iron_8bit;
},
function(){
const iced_coffee_jelly_cream_8bit = (() => {
  // 珈琲ゼリーと生クリームの杯　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#567591", b: "#9ac1de", c: "#daf0fc", w: "#ffffff",
    j: "#1f0d0f", k: "#4a201b", l: "#87452c", h: "#d98d52",
    m: "#b5a8ad", n: "#e6dedc",
    s: "#ffea94"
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
    const jiggle = Math.round(Math.sin(ph) * 0.65);
    const bob = Math.sin(ph * 2) > 0.65 ? 1 : 0;

    // Tall footed goblet glass base & stem
    art(5, 16, [
      "...cbba...",
      "....cb....",
      "...cbb....",
      ".cccbbba..",
      "..aaaaaa.."
    ]);
    // Main glass bowl filled with dark glossy coffee jelly cubes
    art(5, 7, [
      "cbwjkkjjkba",
      "cwlkjklhjba",
      "cwjkjljklba",
      "cwlkjkkjjba",
      "cjjkjlkkjba",
      ".cjkjljjba.",
      "..cbjjjba..",
      "...cbbba..."
    ]);
    // Subtle jiggling translucent jelly cube amber glints
    const jShift = (f % 16) < 8 ? 0 : 1;
    px(8 + jShift, 11 + bob, "h");
    px(11 - jShift, 12, "l");
    px(13, 10 + jShift, "h");
    if (bob) px(9, 13, "w");
    // Lush thick white heavy cream mound & scalloped drips sliding over top
    art(6 + jiggle, 3 + bob, [
      "....ww....",
      "..wwwwnn..",
      ".wwwnnnkn.",
      ".wwwwwnnm.",
      "wwwnwnnnwm",
      "nw.nw.n..n"
    ]);
    // Cute roasted coffee bean garnish perched on cream with warm sheen
    px(13 + jiggle, 5 + bob, "l");
    px(14 + jiggle, 5 + bob, "k");
    px(13 + jiggle, 6 + bob, "k");
    // Crisp transparent front glass rim & left shine streak (stays aligned)
    px(5, 8, "w"); px(5, 9, "w"); px(5, 10, "w"); px(5, 11, "c");
    px(6, 12, "w"); px(7, 13, "c");
    px(15, 8, "c"); px(15, 9, "b"); px(15, 10, "a");
    // Sparkling cafe glints twinkling beside glossy jelly
    if (f >= 4 && f <= 12) {
      dot(3, 7, "s");
      if (f >= 7 && f <= 9) { dot(2, 7, "w"); dot(4, 7, "w"); dot(3, 6, "w"); dot(3, 8, "w"); }
    }
    if (f >= 18 && f <= 26) {
      dot(19, 11, "s");
      if (f >= 21 && f <= 23) { dot(18, 11, "w"); dot(20, 11, "w"); dot(19, 10, "w"); dot(19, 12, "w"); }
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
return iced_coffee_jelly_cream_8bit;
},
function(){
const floating_duck_coop_hut_8bit = (() => {
  // 池に浮かぶ三角屋根のアヒル小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#1a5180", b: "#3587c2", c: "#7cc9eb", w: "#dcf5ff",
    l: "#63391e", m: "#a36738", n: "#d99e64", p: "#d9bf7a",
    d: "#275782", e: "#5ba4db", f: "#9ed6fa",
    r: "#7d1e24", s: "#bd3230", t: "#ed6152",
    u: "#f7f0e0", g: "#f5c445", k: "#1f1622"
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
    const bob = Math.round(Math.sin(ph) * 0.75);
    const ox = 3;

    // Pond water oval base with animated ripples
    art(3, 15, [
      "..bbbbbbbbbbbbbb..",
      ".bbccbbbbbbbbccbb.",
      "bbabbbbbbbbbbbbaab",
      ".bbbbabbbbbbabbbb.",
      "...aaaaaaaaaaaa..."
    ]);
    // Expanding staggered ripple ticks across pond
    const r1 = (f / N) % 1;
    const r2 = ((f / N) + 0.5) % 1;
    const drawRing = (t) => {
      const dx = Math.round(4 + t * 4);
      const col = t < 0.45 ? "w" : "c";
      const y = t > 0.65 ? 18 : 17;
      if (12 - dx >= 4) px(12 - dx, y, col);
      if (12 + dx <= 19) px(12 + dx, y, col);
      if (t > 0.25 && t < 0.8) px(12 + Math.round((t - 0.5) * 4), 19, col);
    };
    drawRing(r1);
    drawRing(r2);

    // Floating lashed timber raft + cozy blue duck coop + red steep gable roof
    const hy = 4 + bob;
    art(ox + 1, hy, [
      "......g.........",
      ".....tttss......",
      "....ttsssrs.....",
      "...ttssrssrs....",
      "..tuussrssrrs...",
      ".tufesuussrrss..",
      ".tfeeefedsdrrs..",
      "..ufeeeuedgd....",
      "..ufeukkeded....",
      "..ufeukkeded....",
      "..uuuuuuuuuu....",
      ".pnmmmmmmmmnp...",
      "nmlnmlnmlnmlnm..",
      "....nmm........."
    ]);
    // Trim right wall depth clean & add crisp white splash near boarding ramp
    px(ox + 10, hy + 7, "u");
    px(ox + 11, hy + 7, "g");
    px(ox + 11, hy + 8, "d");
    px(ox + 5, hy + 13, "n"); px(ox + 6, hy + 13, "m");
    // Tiny sparkling pond glints beside raft edge
    if ((f % 24) < 12) {
      dot(ox + 1, hy + 13, "w");
    } else {
      dot(ox + 16, hy + 13, "w");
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
return floating_duck_coop_hut_8bit;
},
function(){
const chalk_pastel_grater_8bit = (() => {
  // パステルを粉にする小さな削り網　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#751d26", b: "#ba353b", c: "#eb635e",
    m: "#485166", n: "#8d98b0", s: "#d4deed",
    p: "#b84a73", q: "#eb82a8", r: "#ffbdd6", w: "#fff0f5",
    u: "#cfc6ba", v: "#f5efe6"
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

  const flakes = [
    { ox: 7, d: 0.0, sp: 1.0 },
    { ox: 10, d: 0.28, sp: 1.2 },
    { ox: 12, d: 0.56, sp: 1.1 },
    { ox: 15, d: 0.16, sp: 1.3 },
    { ox: 9, d: 0.72, sp: 1.15 },
    { ox: 14, d: 0.42, sp: 1.0 }
  ];

  function scene(f) {
    const t = f / N;
    const ph = t * Math.PI * 2;
    const slide = Math.round(Math.sin(ph) * 2.0);

    // Tilted red wooden grater tray frame elevated cleanly above falling dust!
    art(3, 7, [
      "..cccccccccccccc..",
      ".cbmsnsmsnsmsnsbc.",
      ".bmsnsnsmsnsnsnsb.",
      "cbnsnsmsnsnsnsmsbc",
      "cccccccccccccccccc",
      "abbbbbbbbbbbbbbbba",
      ".aaaaaaaaaaaaaaaa."
    ]);
    // Pink chalk smear across silver wire grating mesh where pastel rubs
    const sm0 = Math.max(6, 9 + slide);
    const sm1 = Math.min(17, 14 + slide);
    for (let x = sm0; x <= sm1; x++) {
      if (x % 2 === 0) px(x, 9, "r");
      px(x, 10, x % 2 === 0 ? "w" : "r");
    }

    // Chunky diagonal pink chalk pastel stick with cream wrapper rubbing back & forth
    art(10 + slide, 3, [
      ".....rrq",
      "....vvrr",
      "...vvuq.",
      "..rruq..",
      ".rrqp...",
      "wrqp...."
    ]);

    // Falling pale pink powder flakes drifting in airy space below tray (y=15..17)
    for (const fl of flakes) {
      const life = (t * fl.sp + fl.d) % 1;
      const fx = fl.ox + Math.round(Math.sin(life * 6 + fl.d * 7) * 0.7);
      const fy = 15 + Math.round(life * 2.4);
      if (fy <= 17) {
        dot(fx, fy, life < 0.4 ? "q" : life < 0.75 ? "r" : "p");
      }
    }

    // Soft flat low pink chalk powder pile below (NOT connected to tray!) with subtle tinted rim
    const wide = Math.sin(ph * 2) > 0 ? 1 : 0;
    const px0 = 6 - wide;
    const pw = wide ? 12 : 10;
    for (let x = px0 + 2; x < px0 + pw - 2; x++) dot(x, 18, "w");
    for (let x = px0 + 1; x < px0 + pw - 1; x++) dot(x, 19, (x + wide) % 3 === 0 ? "w" : "r");
    for (let x = px0; x < px0 + pw; x++) dot(x, 20, x === px0 || x === px0 + pw - 1 ? "p" : "q");

    // Crisp rubbing motion ticks near pastel top
    const dir = Math.cos(ph);
    if (Math.abs(dir) > 0.45) {
      const mx = dir > 0 ? 6 : 18;
      dot(mx, 5, "q");
      dot(mx, 4, "r");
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
return chalk_pastel_grater_8bit;
},
function(){
const seaweed_harvester_fisher_8bit = (() => {
  // 熊手で海藻を集める海辺の漁師　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#bd7415", b: "#e8a91e", c: "#ffdb54", d: "#fff2a6",
    s: "#d98f73", t: "#ffcbb0", p: "#f58278", h: "#522e21",
    u: "#1b467a", v: "#3176bf", w: "#7cc2f5",
    m: "#7a4722", n: "#c4884c",
    i: "#3f465e", j: "#78829e",
    e: "#1b5e38", f: "#2f9c54", l: "#75d97c",
    q: "#3587c2", z: "#b0e8ff"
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
    const pull = Math.sin(ph);
    const lean = pull < -0.35 ? -1 : 0;
    const rx = Math.round(pull * -1.0);
    const blink = f >= 27 && f <= 29;

    // Shallow tide puddle under boots & seaweed
    art(3, 18, [
      ".qqqqqqqqqqqqqqqq.",
      "qzqqqqqqqqqqqqqzqq",
      "..qqqqqqqqqqqqqq.."
    ]);

    // Sturdy blue rubber sea boots planted firmly
    art(5, 16, [
      "wv.wv",
      "vu.vu",
      "uu.uu"
    ]);

    // Yellow waterproof slicker raincoat torso
    const fx = 5 + lean;
    art(fx, 11, [
      ".dccb.",
      "dccbab",
      "ccbuab",
      "ccbaab",
      "aaaaab"
    ]);

    // Friendly round fisher head + iconic sou'wester yellow rain hat
    const hx = 4 + lean;
    art(hx, 3, [
      "...ddd..",
      "..dccc..",
      ".dccbba.",
      "dccccccb",
      "htttttth",
      "hstttths",
      ".ptpppt.",
      "..s..s.."
    ]);
    // Cheerful bright eyes (with blink) & happy rosy grin (warm brow, never grumpy!)
    px(hx + 2, 7, "t"); px(hx + 5, 7, "t");
    if (blink) {
      px(hx + 2, 8, K); px(hx + 5, 8, K);
    } else {
      px(hx + 2, 8, K); px(hx + 5, 8, K);
    }
    px(hx + 3, 9, "p"); px(hx + 4, 9, "p");

    // Long diagonal wooden-handled seaweed rake & curved iron tines
    const rShift = rx;
    const pts = [
      [8 + lean, 12], [9 + rShift, 13], [11 + rShift, 13],
      [12 + rShift, 14], [14 + rShift, 14], [15 + rShift, 15]
    ];
    for (const [x, y] of pts) {
      px(x, y, "n");
      if (y + 1 < 19) px(x, y + 1, "m");
    }
    // Iron rake head bar & tines
    const tx = 16 + rShift;
    px(tx, 14, "j"); px(tx + 1, 14, "j");
    px(tx, 15, "i"); px(tx + 1, 15, "i"); px(tx + 2, 15, "i");
    // Gripping hands over rake shaft
    px(8 + rShift, 12, "t");
    px(6 + lean, 13, "c"); px(7 + lean, 13, "t");

    // Fresh waving emerald-green kelp ribbons draped off rake tines
    const wv = pull > 0.3 ? 1 : pull < -0.3 ? -1 : 0;
    art(tx - 1, 15, [
      ".lfe.",
      "lfffe",
      "fefe."
    ]);
    px(tx - 1 + wv, 18, "f");
    px(tx + 1, 18, "l");
    px(tx + 2 + wv, 17, "e");
    px(tx + 3, 18, "f");

    // Sea spray droplet flicking upward when pulling seaweed
    if ((f % 18) < 9) {
      const df = (f % 18) / 9;
      dot(18, 13 - Math.round(Math.sin(df * Math.PI) * 2), df < 0.5 ? "z" : "q");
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
return seaweed_harvester_fisher_8bit;
},
function(){
const old_bookbindery_loft_8bit = (() => {
  // 高い書棚が連なる古い製本工房　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    a: "#3b231d", b: "#593628", c: "#7d4f38",
    d: "#4a2b21", e: "#6b3f2d", f: "#8c573c", m: "#b0764d", n: "#d9a46c",
    p: "#784a31", q: "#996441", u: "#bd8657",
    v: "#664c3d", w: "#8a6850", x: "#b8916b",
    s: "#ffd980", t: "#ffeda8", y: "#fff9db",
    r: "#b5353a", g: "#35784b", l: "#365f99", o: "#cfa03a", z: "#733c66",
    h: "#fcf5e3", i: "#e8dcc2", j: "#ffe699"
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const motes = [
    { x: 15, y: 7, ph: 0.0 },
    { x: 13, y: 10, ph: 0.25 },
    { x: 11, y: 12, ph: 0.5 },
    { x: 9, y: 15, ph: 0.72 },
    { x: 12, y: 16, ph: 0.14 }
  ];

  function scene(f) {
    // Chamfered 18x18 dark walnut vignette frame (with 1px K outline -> 20x20 centered)
    art(3, 3, [
      ".cccccccccccccccc.",
      "cdddedddedddedddda",
      "cefefffefwwwsyyysa",
      "crglrgoefwsyeysyea",
      "ceeeeeeefwsyeysyea",
      "cozrlgoefweeeeeeea",
      "ceeeeeeefwssesssea",
      "clorgzlefwsstsssea",
      "ceeeeeeefwnnnnnnna",
      "crgzolrefwwwmmwwxa",
      "ceeeeeeefwwhhxoooa",
      "cgrolgzefwmnhnmmea",
      "ceeeeeeefwunnnnnua",
      "cddddddddepedeedpa",
      "cpqpqppqppupqppqpa",
      "cqpqqpqqppqpqqpqpa",
      "cpqppqpqpqppqppqpa",
      ".aaaaaaaaaaaaaaaa."
    ]);
    // Tiny ladder rails gleaming against wooden bookcase
    px(7, 5, "n"); px(7, 7, "n"); px(7, 9, "n"); px(7, 11, "n"); px(7, 13, "n"); px(7, 15, "n");
    // Open folio paper page glow + brass book press glint on right workbench
    px(13, 13, "h"); px(14, 13, "i");
    px(16, 12, "o"); px(17, 12, "o");
    px(16, 13, "o");

    // Softly pulsing diagonal sunlight beam across the loft floor
    const ph = (f / N) * Math.PI * 2;
    const warm = Math.sin(ph) > -0.2;
    if (warm) {
      px(14, 10, "t");
      px(11, 14, "s");
      px(9, 17, "n");
      px(10, 17, "s");
      px(11, 18, "n");
      px(8, 18, "n");
    } else {
      px(10, 17, "n");
      px(11, 17, "u");
    }

    // Floating golden dust motes drifting smoothly through sunbeam
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const u = (f / N + m.ph) % 1;
      const dx = Math.round(Math.sin(u * Math.PI * 2) * 0.8);
      const dy = Math.round(Math.cos(u * Math.PI * 2) * 0.6);
      const mx = Math.max(5, Math.min(18, m.x + dx));
      const my = Math.max(5, Math.min(18, m.y + dy));
      px(mx, my, Math.sin(u * Math.PI * 2) > 0.25 ? "y" : "j");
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
return old_bookbindery_loft_8bit;
}
]);
