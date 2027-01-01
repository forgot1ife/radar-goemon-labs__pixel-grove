window.pixelBatch("9241-8bit",[
function(){
const veh_propeller_biplane_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1c182e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    B: "#2580e8", b: "#1852a8", L: "#6ccaff", W: "#f4fbff",
    R: "#e63946", r: "#a61c2e", Y: "#ffd43b", y: "#d99214",
    M: "#b86b35", m: "#7a3e1a", C: "#9be7ff", G: "#7c8ca8",
    T: "#2c3147", t: "#a6b6d0"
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

  const PLANE = [
    "....R....LLLLWWW..",
    "...RW....BBBBBBB..",
    "...R...M.bCCbbbM..",
    "..RWW..M.bCCbBBM..",
    "..RWWBBBBBBBBYYRR.",
    ".RBBBBWWWWWWBYRRR.",
    "..bbbbLLWWBBbYYr..",
    ".....bBBBBBBBBb...",
    "......bbM..Mbb....",
    ".......rR..Rr.....",
    ".......TT..TT.....",
    ".......Tt..Tt....."
  ];

  function scene(f) {
    const dy = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.7);
    const oy = 6 + dy;
    art(2, oy, PLANE);

    // Subtle interior separator for cockpit and tail
    px(10, oy + 4, K);
    px(11, oy + 4, K);

    // Spinning propeller blade
    const ph = f % 4;
    if (ph === 0) {
      px(20, oy + 2, "#dff5ff");
      px(20, oy + 3, "#ffffff");
      px(20, oy + 4, "#9be7ff");
      px(20, oy + 5, "#ffffff");
      px(20, oy + 6, "#9be7ff");
      px(20, oy + 7, "#ffffff");
      px(20, oy + 8, "#dff5ff");
    } else if (ph === 1) {
      px(20, oy + 3, "#ffffff");
      px(20, oy + 4, "#b8efff");
      px(20, oy + 5, "#ffd43b");
      px(20, oy + 6, "#b8efff");
      px(20, oy + 7, "#ffffff");
    } else if (ph === 2) {
      px(20, oy + 4, "#ffffff");
      px(20, oy + 5, "#9be7ff");
      px(20, oy + 6, "#ffffff");
      dot(21, oy + 2, "#dff5ff");
      dot(21, oy + 8, "#dff5ff");
    } else {
      px(20, oy + 3, "#b8efff");
      px(20, oy + 4, "#ffffff");
      px(20, oy + 5, "#ffd43b");
      px(20, oy + 6, "#ffffff");
      px(20, oy + 7, "#b8efff");
    }

    // Gentle wind puff behind tail
    const w = f % 12;
    if (w < 6) {
      dot(2 - (w >= 3 ? 1 : 0), oy + 5, w < 3 ? "#f4fbff" : "#a8d8ff");
    }
    if ((f + 6) % 12 < 5) {
      dot(3 - ((f + 6) % 12 >= 2 ? 1 : 0), oy + 8, "#cceeff");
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
return veh_propeller_biplane_8bit;
},
function(){
const veh_rescue_helicopter_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1f182c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    R: "#e63939", H: "#ff806e", r: "#a61c2a",
    W: "#f7fbff", s: "#cbd8eb",
    C: "#4cc4f5", c: "#c2f4ff", d: "#1c6eb0",
    G: "#6c7c96", g: "#3f4a61", L: "#b8c8e0",
    Y: "#ffd94a"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const HELI = [
    "W.........G......",
    "WW......HHHHH....",
    "WRR...HHRRRRRRR..",
    "RRRRRRWWWWWWccC..",
    ".sssssWWRWWWCCC..",
    "..r...WWRRWWCCd..",
    "......WWWWWWdd...",
    ".......rrrrrrr...",
    "........g...g....",
    "......GGLLLLLGG.."
  ];

  function scene(f) {
    const dy = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.75);
    const oy = 7 + dy;
    art(3, oy, HELI);

    // Clean framed rescue cross on side white panel
    for (let py = oy + 3; py <= oy + 7; py++) {
      for (let px0 = 9; px0 <= 13; px0++) {
        px(px0, py, PAL.W);
      }
    }
    px(11, oy + 4, PAL.R);
    px(10, oy + 5, PAL.R); px(11, oy + 5, PAL.R); px(12, oy + 5, PAL.R);
    px(11, oy + 6, PAL.R);
    // Keep cockpit edge sharp beside panel
    px(14, oy + 3, PAL.c); px(15, oy + 3, PAL.c); px(16, oy + 3, PAL.C);
    px(14, oy + 4, PAL.C); px(15, oy + 4, PAL.C); px(16, oy + 4, PAL.C);
    px(14, oy + 5, PAL.C); px(15, oy + 5, PAL.C); px(16, oy + 5, PAL.d);
    px(14, oy + 6, PAL.d); px(15, oy + 6, PAL.d);
    // Trim bottom of white panel to rounded belly
    px(9, oy + 7, PAL.r); px(10, oy + 7, PAL.r); px(11, oy + 7, PAL.r); px(12, oy + 7, PAL.r); px(13, oy + 7, PAL.r);

    // Beacon light blinking atop tail fin
    const blink = (f % 16) < 6;
    px(3, oy - 1, blink ? PAL.Y : PAL.r);
    if (blink && (f % 16) < 3) dot(3, oy - 2, "#fff7b8");

    // Spinning overhead main rotor kept inside x=6..20 for crisp margin
    const ph = f % 4;
    px(13, oy - 1, PAL.g);
    if (ph === 0) {
      for (let x = 6; x <= 20; x++) px(x, oy - 2, x % 3 === 0 ? "#dfe8f5" : PAL.G);
    } else if (ph === 1) {
      for (let x = 8; x <= 18; x++) px(x, oy - 2, "#8ca0bd");
      dot(6, oy - 2, "#dfe8f5"); dot(20, oy - 2, "#dfe8f5");
    } else if (ph === 2) {
      for (let x = 11; x <= 15; x++) px(x, oy - 2, "#4b5870");
      dot(8, oy - 2, "#c8d8ed"); dot(18, oy - 2, "#c8d8ed");
    } else {
      for (let x = 7; x <= 19; x++) px(x, oy - 2, x % 2 === 0 ? PAL.L : "#5d6e8a");
    }

    // Spinning tail rotor neatly inside x=2..4
    if (f % 2 === 0) {
      dot(3, oy + 1, "#e8f2ff");
      dot(3, oy + 3, "#e8f2ff");
      dot(3, oy + 2, PAL.G);
    } else {
      dot(2, oy + 2, "#e8f2ff");
      dot(4, oy + 2, "#e8f2ff");
      dot(3, oy + 2, PAL.G);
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
return veh_rescue_helicopter_8bit;
},
function(){
const veh_steam_train_red_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1c1728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    R: "#e03138", H: "#ff7266", r: "#991b28",
    B: "#363e54", b: "#1f2536", s: "#647291",
    Y: "#ffd23f", y: "#c98512",
    C: "#7bdfff", W: "#f4fbff", G: "#aebbd1", g: "#5a6780"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const TRAIN = [
    ".HHHHH.......YYYY.",
    "BRRRRRB......yBBy.",
    "BRYCCYR...YY..BB..",
    "BRYCCYR.ssBsssss..",
    "BRYYYYR.BBBBBBBBY.",
    "BRRRRRR.BBBBBBBby.",
    "BHHHHHH.bbbbbbbb..",
    "BRRRRRRRRRRRRRRR..",
    "bRRRRRRRRRRRRRRrG.",
    "..HRr...HRr..HR..G",
    "..RGR...RGR..rG..g",
    "..rrr...rrr..gg..."
  ];

  function drawPuff(cx, cy, size, tone) {
    const col = tone ? "#ffffff" : "#dce8f5";
    const sh = tone ? "#d6e4f2" : "#b5c8df";
    if (size === 1) {
      px(cx, cy, col);
      px(cx + 1, cy, col);
      px(cx, cy + 1, sh);
    } else {
      px(cx, cy, col); px(cx + 1, cy, col);
      px(cx - 1, cy + 1, col); px(cx, cy + 1, col); px(cx + 1, cy + 1, sh); px(cx + 2, cy + 1, sh);
      px(cx, cy + 2, sh); px(cx + 1, cy + 2, sh);
    }
  }

  function scene(f) {
    // Rising rhythmic white steam puffs clamped safely inside y=3..7
    const puffs = [0, 16, 32];
    for (const offset of puffs) {
      const t = (f + offset) % 48;
      if (t >= 34) continue;
      const p = t / 34;
      const cx = Math.round(16 - p * 8 + Math.sin(p * 5) * 0.5);
      const cy = Math.round(6 - p * 3);
      const size = t < 10 ? 1 : 2;
      drawPuff(cx, Math.max(3, cy), size, t < 20);
    }

    art(2, 9, TRAIN);
    if (f % 12 < 3) {
      dot(19, 13, "#fff6b0");
    }

    // Animated coupling rod connecting driving wheels cleanly
    const ang = (f / 12) * Math.PI * 2;
    const rx = Math.round(Math.cos(ang) * 0.7);
    const ry = Math.round(Math.sin(ang) * 0.7);
    for (let x = 5; x <= 13; x++) {
      dot(x + rx, 19 + ry, x % 3 === 0 ? "#ffffff" : "#cfd9ea");
    }
    dot(5 + rx, 19 + ry, "#ffd23f");
    dot(11 + rx, 19 + ry, "#ffd23f");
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
return veh_steam_train_red_8bit;
},
function(){
const veh_rubber_raft_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1c1930";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    Y: "#ffcf2e", H: "#fff085", o: "#df9414", d: "#9e5c0a",
    T: "#6e4221", t: "#472913",
    B: "#268ef2", b: "#1558ad", L: "#80d4ff",
    W: "#f4fbff", w: "#9ee8ff", s: "#1e75c7", S: "#3ca6f5"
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

  const RAFT = [
    "...HHHYYYYYHHH..",
    ".HHYYTTTTTTYYHH.",
    "HYYTTtoTTotTTYYH",
    "YYoTTTTTTTTTToYY",
    "YYYooYYYYYYooYYY",
    ".ooooYYYYYYoooo.",
    "..ddooooooooo..."
  ];

  function scene(f) {
    const bob = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.7);
    const row = Math.sin((f / 24) * Math.PI * 2);
    const lx = Math.round(row * 0.9);
    const rx = -lx;

    // Back-left blue oar
    px(4 + lx, 5 + bob, PAL.L); px(5 + lx, 5 + bob, PAL.B);
    px(4 + lx, 6 + bob, PAL.B); px(5 + lx, 6 + bob, PAL.b);
    px(6, 7 + bob, PAL.B);
    px(7, 8 + bob, PAL.b);

    // Yellow inflatable raft body
    art(4, 8 + bob, RAFT);

    // Rolling blue waves across bottom
    for (let x = 3; x <= 20; x++) {
      const crest = Math.round(Math.sin((x + f * 0.45) * 0.65) * 0.65);
      const wy = 15 + crest;
      px(x, wy, (x + Math.floor(f / 3)) % 5 === 0 ? PAL.W : PAL.w);
      px(x, wy + 1, PAL.S);
      px(x, wy + 2, PAL.s);
      if (wy + 3 <= 18) px(x, wy + 3, PAL.b);
    }

    // Crisp front-right blue oar clearly resting over yellow rim and water
    dot(13, 12 + bob, K); dot(14, 12 + bob, PAL.L);
    dot(14, 13 + bob, PAL.B); dot(15, 13 + bob, K);
    dot(15 + rx, 14 + bob, PAL.L); dot(16 + rx, 14 + bob, PAL.B);
    dot(15 + rx, 15 + bob, K); dot(16 + rx, 15 + bob, PAL.W); dot(17 + rx, 15 + bob, PAL.L);
    dot(16 + rx, 16 + bob, PAL.B); dot(17 + rx, 16 + bob, PAL.b);
    dot(17 + rx, 17 + bob, K);

    // Splash glint near right oar blade
    if (row > 0.3) {
      dot(19, 14 + bob, PAL.W);
      dot(20, 15 + bob, PAL.w);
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
return veh_rubber_raft_8bit;
},
function(){
const veh_wooden_rowboat_8bit = (() => {
  const S = 24, N = 48;
  const K = "#211622";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    L: "#f5c87d", W: "#d4914a", M: "#a66229", D: "#6b3b18",
    I: "#3d200d", S: "#7a441e",
    A: "#16688a", B: "#31a0c2", C: "#9ef0fa", F: "#f4fdff"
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

  const BOAT = [
    ".LL............LL",
    "LWWSSSSIIIIISSSWL",
    "WWMIIIISSSSSIIIMW",
    "WMMIIIIIIIIIIIMMW",
    ".MMMMWWWWWWWMMMM.",
    "..DDDDMMMMMDDDD..",
    "...DDDDDDDDDDD..."
  ];

  function scene(f) {
    const bob = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.7);
    const swing = Math.sin((f / 24) * Math.PI * 2);
    const off = Math.round(swing * 0.9);

    // Back-left wooden oar
    px(4 + off, 5 + bob, PAL.L);
    px(5 + off, 5 + bob, PAL.W);
    px(5 + off, 6 + bob, PAL.L);
    px(6, 7 + bob, PAL.M);
    px(7, 8 + bob, PAL.D);

    // Boat hull
    art(3, 8 + bob, BOAT);

    // Gentle teal water surface waves
    for (let x = 3; x <= 20; x++) {
      const h = Math.round(Math.sin((x + f * 0.35) * 0.7) * 0.65);
      const wy = 15 + h;
      px(x, wy, (x + Math.floor(f / 4)) % 6 === 0 ? PAL.F : PAL.C);
      px(x, wy + 1, PAL.B);
      px(x, wy + 2, PAL.A);
    }

    // Crisp plank seam accents
    dot(8, 12 + bob, PAL.D);
    dot(11, 12 + bob, PAL.D);

    // Foreground wooden oar sharply separated from hull and water
    dot(13, 11 + bob, K); dot(14, 11 + bob, PAL.L);
    dot(14, 12 + bob, PAL.L); dot(15, 12 + bob, K);
    dot(15 - off, 13 + bob, PAL.L); dot(16 - off, 13 + bob, PAL.W);
    dot(15 - off, 14 + bob, K); dot(16 - off, 14 + bob, PAL.L); dot(17 - off, 14 + bob, PAL.W);
    dot(16 - off, 15 + bob, PAL.M); dot(17 - off, 15 + bob, PAL.L); dot(18 - off, 15 + bob, PAL.M);
    dot(17 - off, 16 + bob, PAL.D); dot(18 - off, 16 + bob, PAL.D);

    if (swing < -0.35) {
      dot(19, 13 + bob, PAL.F);
      dot(20, 14 + bob, PAL.C);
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
return veh_wooden_rowboat_8bit;
},
function(){
const veh_ufo_saucer_8bit = (() => {
  const S = 24, N = 48;
  const K = "#19182e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    D: "#7ccbf0", E: "#b8f2ff", W: "#f0fdff", d: "#3f8cb8",
    A: "#58d97c", a: "#2b8a4a",
    S: "#dce8f5", M: "#a0b3cf", G: "#637594", g: "#3d4963"
  };
  const LIGHTS = ["#ff4d6d", "#ffd93d", "#4af07f", "#4ce4ff", "#d46bff", "#ff82c4"];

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

  const SAUCER = [
    "........S.........",
    "........M.........",
    "......WEEED.......",
    ".....WEAAEDd......",
    ".....EAAaEDd......",
    "....DEaaAEdSd.....",
    "..SSSSSSSSSSSSSS..",
    ".SSMMMMMMMMMMMMSS.",
    "SMMMGGGGGGGGGGMMMS",
    ".GGGMMMMMMMMMMGGG.",
    "..ggGGGGGGGGGGgg..",
    "....gggMMMMggg...."
  ];

  function scene(f) {
    const bob = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.9);
    const oy = 5 + bob;
    art(3, oy, SAUCER);

    // Cute dark eyes inside alien pilot
    dot(10, oy + 4, "#152620");
    dot(12, oy + 4, "#152620");
    // Antenna tip blink
    if ((f % 12) < 5) dot(11, oy, "#fff29c");

    // Colorful chasing rim lamps
    const xs = [4, 7, 10, 13, 16, 19];
    const shift = Math.floor(f / 4);
    for (let i = 0; i < xs.length; i++) {
      const col = LIGHTS[(i + shift) % LIGHTS.length];
      dot(xs[i], oy + 8, col);
      if ((i + shift) % 3 === 0) dot(xs[i] + 1, oy + 8, "#ffffff");
    }

    // Floating cyan tractor ring pulses beneath saucer
    const p1 = (f % 16) / 16;
    const ry = oy + 12 + Math.round(p1 * 2);
    const rw = p1 < 0.5 ? 4 : 6;
    for (let dx = -rw + 2; dx <= rw - 2; dx++) {
      if (Math.abs(dx) % 2 === (f % 2)) {
        dot(11 + dx, ry, p1 < 0.65 ? "#9ef5ff" : "#56c6f5");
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
return veh_ufo_saucer_8bit;
},
function(){
const nat_palm_tree_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1f1826";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    L: "#8be655", G: "#42bd42", D: "#217a36", d: "#184f29",
    T: "#c78542", t: "#965627", b: "#663616",
    C: "#854524", c: "#542712", h: "#bd7040",
    S: "#f7d97e", s: "#d49f3f", m: "#a67022"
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

  function scene(f) {
    const swayL = Math.sin((f / N) * Math.PI * 2);
    const swayR = Math.sin((f / N) * Math.PI * 2 + 0.6);
    const sd = Math.round(swayL * 0.75);
    const tipL = Math.round(swayL * 1.15);
    const tipR = Math.round(swayR * 1.15);

    // Sand island with tiny grass tuft
    art(6, 17, [
      "..GLSSSS..",
      ".SSSSSSSS.",
      "ssSSSSSSss",
      ".mmmmmmmm."
    ]);

    // Curved segmented trunk
    const trunk = [
      [11, 17], [11, 16], [12, 15], [12, 14], [12, 13], [11, 12], [11, 11], [10, 10], [10, 9]
    ];
    for (let i = 0; i < trunk.length; i++) {
      const [tx, ty] = trunk[i];
      const dx = i >= 6 ? Math.round(sd * 0.4) : 0;
      px(tx + dx, ty, i % 2 === 0 ? PAL.T : PAL.t);
      px(tx + 1 + dx, ty, i % 2 === 0 ? PAL.t : PAL.b);
      px(tx + 2 + dx, ty, PAL.b);
    }

    const cx = 11 + Math.round(sd * 0.4);
    // 5 lush swaying palm fronds
    const fronds = [
      { pts: [[0, -1, "G"], [-1, -1, "L"], [-2, -1, "L"], [-3, 0, "G"], [-4, 0, "G"], [-5, 1, "D"], [-6, 2, "D"], [-4, 1, "D"]], side: -1 },
      { pts: [[-1, -2, "L"], [-2, -2, "L"], [-3, -3, "L"], [-4, -3, "G"], [-5, -2, "D"]], side: -1 },
      { pts: [[0, -2, "L"], [-1, -3, "L"], [1, -3, "G"], [0, -4, "L"], [2, -2, "G"]], side: 0 },
      { pts: [[1, -2, "L"], [2, -2, "L"], [3, -3, "L"], [4, -3, "G"], [5, -2, "D"]], side: 1 },
      { pts: [[1, -1, "G"], [2, -1, "L"], [3, -1, "G"], [4, 0, "G"], [5, 0, "G"], [6, 1, "D"], [7, 2, "D"], [5, 1, "D"]], side: 1 }
    ];
    for (const fr of fronds) {
      const tip = fr.side < 0 ? tipL : (fr.side > 0 ? tipR : sd);
      for (const [dx, dy, c] of fr.pts) {
        const move = Math.abs(dx) >= 3 || dy <= -3 ? tip : sd;
        px(cx + dx + move, 8 + dy, PAL[c]);
      }
    }

    // Three clearly visible coconuts tucked neatly under crown
    dot(cx - 1, 9, PAL.h); dot(cx, 9, PAL.C);
    dot(cx - 1, 10, PAL.C); dot(cx, 10, PAL.c);
    dot(cx + 1, 9, PAL.h); dot(cx + 2, 9, PAL.c);
    dot(cx + 1, 10, PAL.C); dot(cx + 2, 10, PAL.c);

    // Subtle sunlit sparkle on top frond & sand
    if ((f % 24) < 6) dot(cx + sd, 4, "#f4ffb0");
    if ((f + 12) % 24 < 5) dot(13, 18, "#fff8cc");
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
return nat_palm_tree_8bit;
},
function(){
const nat_bamboo_stalks_8bit = (() => {
  const S = 24, N = 48;
  const K = "#16241f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    L: "#b3f274", G: "#56bd46", M: "#2d913e", D: "#1a612e",
    R: "#d6ff9e", E: "#1c4a26"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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

  function drawStalk(x, topY, botY, nodes) {
    for (let y = topY; y <= botY; y++) {
      const isNode = nodes.includes(y);
      px(x, y, isNode ? PAL.R : PAL.G);
      px(x + 1, y, isNode ? PAL.L : PAL.M);
      if (isNode) dot(x, y - 1, PAL.D);
    }
  }

  function drawLeaf(x, y, dir, len, droop) {
    for (let i = 0; i < len; i++) {
      const lx = x + dir * i;
      const ly = y + (i >= 2 ? droop : 0) - (i === 1 ? 1 : 0);
      px(lx, ly, i < 2 ? PAL.L : (i === len - 1 ? PAL.D : PAL.G));
    }
  }

  function scene(f) {
    const w1 = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.9);
    const w2 = Math.round(Math.sin((f / N) * Math.PI * 2 + 1.1) * 0.9);

    // Three staggered bamboo stalks
    drawStalk(6, 7, 19, [10, 14, 17]);
    drawStalk(11, 5, 19, [8, 12, 16]);
    drawStalk(15, 8, 19, [11, 15, 18]);

    // Grass base clump
    for (let x = 4; x <= 19; x++) {
      px(x, 19, x % 3 === 0 ? PAL.G : PAL.M);
      px(x, 20, PAL.D);
    }
    px(5, 18, PAL.G);
    px(9, 18, PAL.L);
    px(14, 18, PAL.G);
    px(18, 18, PAL.D);

    // Breezy bamboo leaf clusters
    drawLeaf(5, 9, -1, 3 + (w1 > 0 ? 1 : 0), 1);
    drawLeaf(5, 7, -1, 2, -w1);
    drawLeaf(8, 11, 1, 3, w2 > 0 ? 1 : 0);

    drawLeaf(10, 6, -1, 4, w2 > 0 ? 1 : 0);
    drawLeaf(13, 6, 1, 4, w1 > 0 ? 1 : 0);
    drawLeaf(13, 4, 1, 3, -w2);

    drawLeaf(14, 10, -1, 3, w1 > 0 ? 1 : 0);
    drawLeaf(17, 9, 1, 3 + (w2 > 0 ? 1 : 0), 1);
    drawLeaf(17, 12, 1, 3, w2 > 0 ? 1 : 0);

    // Gentle sunlit leaf sparkle
    const s = f % 24;
    if (s < 4) dot(12 + w1, 3, "#f2ffb8");
    if (s >= 12 && s < 16) dot(6, 6, "#e8ffaa");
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
return nat_bamboo_stalks_8bit;
},
function(){
const nat_weeping_willow_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1b211e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    H: "#d6f792", L: "#9ce35b", G: "#60b844", D: "#348036", d: "#215428",
    T: "#9c683d", t: "#704526", b: "#472916"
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

  const CROWN = [
    "...HHLL.HHLL..",
    ".HHLLLLLLLLGG.",
    "HLLLLGGGGGGGGD",
    "LLLLGGGGGGGGDD",
    ".GGDDDDDDDDDD."
  ];

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;

    // Trunk & flaring roots
    for (let y = 9; y <= 18; y++) {
      px(10, y, y < 14 ? PAL.t : PAL.T);
      px(11, y, PAL.T);
      px(12, y, PAL.t);
      px(13, y, PAL.b);
    }
    art(7, 18, [
      "..TTTttt..",
      ".TTTTTTTT.",
      "GGDDGGDDGG"
    ]);

    // Soft rounded upper canopy
    art(5, 3, CROWN);

    // Long drooping hanging willow vines gently rippling in the wind
    const strands = [
      { x: 4, top: 6, bot: 16, col: PAL.G, alt: PAL.D },
      { x: 6, top: 6, bot: 18, col: PAL.L, alt: PAL.G },
      { x: 8, top: 7, bot: 17, col: PAL.G, alt: PAL.D },
      { x: 10, top: 8, bot: 14, col: PAL.L, alt: PAL.G },
      { x: 13, top: 8, bot: 15, col: PAL.G, alt: PAL.D },
      { x: 15, top: 7, bot: 18, col: PAL.L, alt: PAL.G },
      { x: 17, top: 6, bot: 17, col: PAL.G, alt: PAL.D },
      { x: 19, top: 6, bot: 15, col: PAL.D, alt: PAL.d }
    ];
    for (let i = 0; i < strands.length; i++) {
      const s = strands[i];
      for (let y = s.top; y <= s.bot; y++) {
        const depth = (y - s.top) / (s.bot - s.top);
        const dx = Math.round(Math.sin(ph - y * 0.42 + i * 0.5) * depth * 0.95);
        px(s.x + dx, y, y === s.bot ? PAL.d : (y % 2 === 0 ? s.col : s.alt));
      }
    }

    // Dappled leaf glints
    if ((f % 24) < 6) dot(8, 5, "#f2ffb8");
    if ((f + 12) % 24 < 6) dot(15, 6, "#e8ffaa");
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
return nat_weeping_willow_8bit;
},
function(){
const nat_pink_rose_8bit = (() => {
  const S = 24, N = 48;
  const K = "#261426";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    W: "#ffe3ef", P: "#ff99be", M: "#f2578f", R: "#cc2b66", D: "#8f1947",
    L: "#82e05c", G: "#3ca646", d: "#1d6931",
    C: "#b8f7ff", w: "#ffffff"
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

  const ROSE = [
    "..WWPPWW..",
    ".WPRRRPPW.",
    "PPRWMDMRP.",
    "PMMRDDMRMP",
    "PMMMRRMMMP",
    ".RMMMMMMR.",
    ".DRRRRRRD.",
    "..dGGGGd.."
  ];

  function scene(f) {
    const sway = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.7);

    // Stem + thorn
    for (let y = 11; y <= 20; y++) {
      const sx = y < 14 ? 11 + sway : 11;
      px(sx, y, PAL.G);
      px(sx + 1, y, PAL.d);
    }
    // Cute thorn
    px(10, 17, PAL.d);

    // Left & right green leaves
    art(5, 13, [
      ".LLG..",
      "LGGGd.",
      ".GddG.",
      "..dd.."
    ]);
    art(13, 12, [
      "..GLL.",
      ".GGGLG",
      "GddGG.",
      ".dd..."
    ]);

    // Layered pink rose blossom on top
    art(7 + sway, 3, ROSE);

    // Shimmering dewdrop on right leaf
    const twinkle = f % 24;
    px(15, 14, PAL.C);
    if (twinkle < 6) {
      dot(15, 14, PAL.w);
      if (twinkle < 3) {
        dot(14, 14, PAL.C);
        dot(16, 14, PAL.C);
        dot(15, 13, PAL.C);
      }
    }
    if ((f + 12) % 24 < 4) {
      dot(9 + sway, 4, PAL.w);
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
return nat_pink_rose_8bit;
}
]);
