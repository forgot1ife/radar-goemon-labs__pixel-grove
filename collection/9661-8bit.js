window.pixelBatch("9661-8bit",[
function(){
const sport_baseball_bat_8bit = (() => {
  // 木製バットと球　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const BAT = [
    ".............HHWw..",
    "...........HHWWWwd.",
    "..........HWWWWWwwd",
    ".........HWWWWWwwdd",
    "........HWWWWWwwdd.",
    ".......HWWWWWwwdd..",
    ".......HWWWwwdd....",
    "......HWWWwwdd.....",
    ".....HWWWwdd.......",
    ".....HWwdd.........",
    "....HWwdd..........",
    "....HWwd...........",
    "...TTt.............",
    "..TTt..............",
    "..tt...............",
    ".TTt...............",
    "HWwd...............",
    "Wwd................",
    ".d................."
  ];
  const BALL = [
    "...WWW...",
    ".WhhWWWs.",
    ".hrWWWrs.",
    "WrrWWWrrs",
    "WrWWWWWrs",
    "WrrWWWrrs",
    ".WrWWWrs.",
    ".sWWWWss.",
    "...sss..."
  ];
  const FLAT = [
    "...WWWW...",
    ".WrhWWWrs.",
    "WrrWWWWrrs",
    "WrWWWWWWrs",
    "WrrWWWWrrs",
    ".WrWWWWrs.",
    ".sWWWWWss.",
    "...ssss..."
  ];
  const HIDE = { W: "#f6f8ff", h: "#ffffff", s: "#bcc4e2", r: "#e0283c" };
  const HOP = [0, 2, 3, 4, 5, 5, 5, 4, 3, 2, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0];

  function bat(f) {
    const s = f * 2 - 18;
    const pal = { H: "#ffe6ac", W: "#f0b862", w: "#cc8a40", d: "#98581f", T: "#b04a3c", t: "#702a2c" };
    const lite = { H: "#ffffff", W: "#fff0c4", w: "#ffd584", d: "#cc8a40" };
    BAT.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = 2 + i, y = 2 + j, k = row[i], u = x - y;
        px(x, y, (u === s || u === s + 1) && lite[k] ? lite[k] : pal[k]);
      }
    });
    px(16, 5, "#cc8a40"); px(15, 6, "#cc8a40"); px(14, 7, "#cc8a40"); px(11, 10, "#cc8a40");
  }

  function scene(f) {
    part(() => bat(f));
    if (f === 10 || f === 16) part(() => art(11, 13, FLAT, HIDE));
    else part(() => art(12, 12 - HOP[f], BALL, HIDE));
    if (f === 10 || f === 11) {
      px(10, 21, "#9aa3c8"); px(9, 20, "#9aa3c8"); px(21, 11, "#9aa3c8");
    }
    spark(5, 5, f - 6);
    spark(8, 3, f - 14, "#e8920a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_baseball_bat_8bit;
},
function(){
const sport_ice_skates_8bit = (() => {
  // 白いスケート靴　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const SKATE = [
    ".PPPPP......",
    ".WWWWWg.....",
    ".WWWxxg.....",
    ".WWWWxx.....",
    ".WWWWWxxgg..",
    "gWWWWWWWWWg.",
    "gWWWWWWWWWWg",
    ".ooo..ooooo."
  ];

  function skate(f, x, y, pal, shift) {
    part(() => {
      art(x, y, SKATE, pal);
      px(x + 2, y + 8, "#7e8ab4"); px(x + 8, y + 8, "#7e8ab4"); px(x + 11, y + 8, "#c4d2f4");
      const g = (f + shift) % 12;
      for (let i = 0; i < 12; i++) {
        px(x + i, y + 9, i === g || i === g - 1 ? "#ffffff" : "#9db0e0");
      }
    });
  }

  function scene(f) {
    const back = f >= 14 && f < 20 ? 1 : 0;
    const front = f >= 2 && f < 8 ? 1 : 0;
    skate(f, 9, 3 - back, { P: "#d8648e", W: "#dfe4f6", g: "#a2aad0", x: "#59618f", o: "#9a6440" }, 6);
    skate(f, 3, 11 - front, { P: "#ff86aa", W: "#ffffff", g: "#c0c8e8", x: "#6a72a6", o: "#c48250" }, 0);
    spark(4, 5, f - 3, "#2f9be0");
    spark(19, 17, f - 15);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_ice_skates_8bit;
},
function(){
const sport_inline_skates_8bit = (() => {
  // インラインスケート　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const BOOT = [
    ".kkkkk.........",
    ".lBBBBb........",
    ".yyyyyb........",
    ".lBBBBBBbb.....",
    ".lBBByyBBBBBb..",
    "bBBBBBBBBBBBBb.",
    ".MMMMMMMMMMMMm."
  ];
  const SPOKE = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  function skate(f, x, y, pal) {
    part(() => {
      art(x, y, BOOT, pal);
      for (let w = 0; w < 4; w++) {
        const cx = x + 1 + w * 4, cy = y + 8;
        art(cx - 1, cy - 1, ["YYY", "YYo", "Yoo"], { Y: "#ffd21c", o: "#e0960c" });
        px(cx, cy, "#8a4a10");
        const s = SPOKE[(f + w) % 4];
        px(cx + s[0], cy + s[1], "#fff7b8");
      }
    });
  }

  function scene(f) {
    const back = f >= 14 && f < 20 ? 1 : 0;
    const front = f >= 2 && f < 8 ? 1 : 0;
    skate(f, 6, 3 - back, { k: "#3a3460", B: "#1f5cc0", b: "#143c86", l: "#4c90e8", y: "#d8a818", M: "#a2aaca", m: "#777ea4" });
    skate(f, 2, 11 - front, { k: "#4a4478", B: "#2d80ee", b: "#1a50b0", l: "#8accff", y: "#ffd02c", M: "#d5dbee", m: "#9aa3c0" });
    spark(3, 5, f - 4, "#2f9be0");
    spark(20, 16, f - 16);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_inline_skates_8bit;
},
function(){
const sport_surfboard_stripe_8bit = (() => {
  // ストライプサーフボード　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const SKY = ["#9ae8ff", "#38b8ec", "#1878ae"];
  const PEARL = ["#ffffff", "#f2f5ff", "#b4c0e2"];
  const ORANGE = ["#ffc470", "#ff8a22", "#cc5a10"];

  function stripe(u) {
    if (u > 6.5 || u < -7) return SKY;
    if (u > 4.6) return PEARL;
    if (u > 1.8) return ORANGE;
    if (u > 0.4) return PEARL;
    if (u > -1) return ORANGE;
    if (u > -5.6) return PEARL;
    return SKY;
  }

  function board(f) {
    const a = f / N * TAU;
    const bob = Math.sin(a) > 0.3 ? 1 : 0;
    const lean = Math.sin(a + 1.6);
    const shine = f * 1.3 - 14;
    for (let y = 1; y < 21; y++) {
      const dx = Math.round(lean * (10 - y) / 9);
      for (let x = 1; x < 22; x++) {
        const u = (x - 11 - (y - 10)) * 0.7071, v = (x - 11 + (y - 10)) * 0.7071;
        if (Math.abs(u) > 11.6) continue;
        const hw = 3.7 * Math.pow(1 - (u / 11.8) * (u / 11.8), 0.85);
        if (Math.abs(v) > hw + 0.15) continue;
        const ramp = stripe(u);
        let tone = v < -hw * 0.3 ? 0 : v > hw * 0.4 ? 2 : 1;
        if (Math.abs(u - shine) < 1) tone = 0;
        px(x + dx, y + bob, Math.abs(v) < 0.3 && u > -8 && u < 8 ? ramp[2] : ramp[tone]);
      }
    }
  }

  function wave(f) {
    for (let x = 2; x <= 20; x++) {
      const top = 18 + Math.round(Math.sin(x * 0.7 - f / N * TAU * 2) * 0.9);
      const bottom = x === 2 || x === 20 ? 19 : 20;
      for (let y = top; y <= bottom; y++) {
        const d = y - top;
        px(x, y, d === 0 ? "#f2fdff" : d === 1 ? "#5cc4fa" : d === 2 ? "#2486da" : "#1a58b0");
      }
    }
    const r = Math.round(Math.sin(f / N * TAU * 2));
    art(2, 15 + r, [".ww..", "wbbw.", "bb..."], { w: "#f2fdff", b: "#2a8ce0" });
  }

  function scene(f) {
    part(() => board(f));
    part(() => wave(f));
    [[16, 16, 4, 4], [13, 16, 3, 4], [7, 13, -3, 3]].forEach((d, k) => {
      const t = ((f + k * 4) % 12) / 12;
      if (t > 0.75) return;
      px(d[0] + d[2] * t, d[1] - d[3] * 4 * t * (1 - t), "#2a8ce0");
    });
    spark(4, 5, f - 5);
    spark(19, 11, f - 15, "#2f9be0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_surfboard_stripe_8bit;
},
function(){
const sport_yoga_mat_8bit = (() => {
  // 丸めたヨガマット　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const ROLL = [
    "..LLL..",
    ".LLLLL.",
    ".LdddL.",
    "LdLLLdL",
    "LdLdLdL",
    "LdLdLdL",
    "LdLddLL",
    "LdLLLLL",
    ".LddddL",
    ".LLLLL.",
    "..LLL.."
  ];
  const TONE = ["#b584ea", "#e0c4ff", "#c496f4", "#a266da", "#a266da", "#9a60d2", "#9058c8", "#8048ba", "#7440ac", "#62349a", "#562c8a"];
  const HOP = [0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const HANDLE = [[11, -1], [11, -2], [12, -3], [13, -4], [14, -4], [15, -4], [16, -3], [17, -2], [17, -1]];

  function scene(f) {
    const y = 9 - HOP[f];
    const sh = 7 + f;
    part(() => HANDLE.forEach(p => px(p[0], y + p[1], "#584e84")));
    part(() => {
      for (let j = 0; j < 11; j++) {
        const end = j === 0 || j === 10 ? 18 : j === 1 || j === 9 ? 19 : 20;
        for (let x = 6; x <= end; x++) {
          const lit = (x === sh || x === sh + 1) && j > 0 && j < 9;
          px(x, y + j, lit ? TONE[j < 3 ? 1 : 2] : TONE[j]);
        }
      }
    });
    part(() => art(2, y, ROLL, { L: "#d2acfa", d: "#6a34a2" }));
    for (const x of [11, 16]) {
      for (let j = 0; j < 11; j++) {
        px(x, y + j, j < 3 ? "#766ca4" : "#453c68");
        px(x + 1, y + j, j < 3 ? "#453c68" : "#2a2444");
      }
      px(x, y + 4, "#ffffff"); px(x + 1, y + 4, "#c4cce8");
      px(x, y + 5, "#c4cce8"); px(x + 1, y + 5, "#8890b4");
    }
    if (f === 8 || f === 9) {
      px(2, 21, "#9a7cc4"); px(3, 21, "#9a7cc4"); px(19, 21, "#9a7cc4"); px(20, 21, "#9a7cc4");
    }
    spark(4, 5, f - 11, "#a35ae0");
    spark(20, 5, f - 17);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_yoga_mat_8bit;
},
function(){
const sport_kettlebell_blue_8bit = (() => {
  // 青いケトルベル　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const BELL = [
    "....bBBBBBBb....",
    "...BllBBBBBBb...",
    "..Blb......bBb..",
    "..Bl........Bb..",
    "..BB........Bb..",
    "..BBb......bBb..",
    "...BBBBBBBBBb...",
    "..BllBBBBBBBBb..",
    ".BllBBBBBBBBBBb.",
    "BllBBBBBBBBBBBBb",
    "BlBBBBBBBBBBBBBb",
    "BBBBBBBBBBBBBBBb",
    "BBBBBBBBBBBBBBbb",
    "bBBBBBBBBBBBBbbb",
    ".bBBBBBBBBBBbbd.",
    "..dddddddddddd.."
  ];
  const BADGE = [
    ".YYYY.",
    "YYWYYo",
    "YWWWYo",
    "YYWYYo",
    ".oooo."
  ];
  const BLUE = { B: "#2468d4", b: "#19469c", l: "#7cc0ff", d: "#102c6c" };
  const LIFT = [0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  function scene(f) {
    const y = 5 - LIFT[f];
    part(() => {
      art(4, y, BELL, BLUE);
      if (f === 14 || f === 15) {
        for (let j = 9; j <= 12; j++) { px(3, y + j, "#2468d4"); px(20, y + j, "#19469c"); }
      }
      art(9, y + 8, BADGE, { Y: "#ffc81f", W: "#fffbd8", o: "#cc8408" });
    });
    if (f >= 6 && f <= 11) {
      for (const x of [7, 11, 16]) {
        px(x, 19, "#4a88d8");
        px(x, 20, f % 2 ? "#4a88d8" : "#9ac4f0");
      }
    }
    if (f >= 14 && f <= 16) {
      const s = f - 14;
      px(2, 20 - s, "#8c96c4"); px(21, 20 - s, "#8c96c4");
      if (s < 2) { px(3, 21 - s, "#8c96c4"); px(20, 21 - s, "#8c96c4"); }
    }
    spark(20, 6, f - 8);
    spark(3, 7, f - 18, "#2f9be0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_kettlebell_blue_8bit;
},
function(){
const sport_archery_target_8bit = (() => {
  // アーチェリーの的　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const RINGS = [
    [2.3, "#ffea50", "#f4b000"],
    [4.1, "#ff5c58", "#c41c34"],
    [5.9, "#46a0f8", "#1860c0"],
    [7.6, "#4e4668", "#221e30"],
    [9.4, "#ffffff", "#c2c8e2"]
  ];
  const SHAFT = [[12, 10], [13, 9], [14, 8], [15, 7]];
  const TAIL = [[16, 6], [17, 5], [18, 4]];
  const VANE_A = [[14, 5], [15, 5], [16, 5], [15, 4], [16, 4], [17, 4], [16, 3], [17, 3]];
  const VANE_B = [[16, 7], [17, 7], [17, 6], [18, 6], [18, 5], [19, 5], [19, 4]];

  function target() {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - 11, dy = y - 11, d = Math.hypot(dx, dy);
        const ring = RINGS.find(r => d <= r[0]);
        if (ring) px(x, y, dx + dy > ring[0] * 0.6 ? ring[2] : ring[1]);
      }
    }
  }

  function scene(f) {
    const q = f < 12 ? [0, 1, 0, -1][f % 4] : 0;
    part(target);
    part(() => {
      SHAFT.forEach(p => px(p[0], p[1], "#f0b868"));
      TAIL.forEach(p => px(p[0] + q, p[1] + q, "#f0b868"));
      VANE_A.forEach(p => px(p[0] + q, p[1] + q, "#8ad4ff"));
      VANE_B.forEach(p => px(p[0] + q, p[1] + q, "#2470e0"));
      px(19 + q, 3 + q, "#ff4c54");
    });
    px(11, 11, "#4a1420");
    if (f < 6) {
      const r = f < 3 ? 3 : 4;
      px(11 - r, 11, "#ffffff"); px(11, 11 + r, "#ffffff"); px(11 - r + 1, 11 + r - 1, "#ffffff");
    }
    spark(3, 3, f - 8);
    spark(19, 19, f - 16, "#2f9be0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_archery_target_8bit;
},
function(){
const sport_gold_trophy_cup_8bit = (() => {
  // 優勝トロフィー杯　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const CUP = [
    "....RRRRRRRRRRR....",
    "....RdddddddddR....",
    ".hh.HHYYYYYYYGg.gg.",
    "h..hHHYYYYYYYGgg..g",
    "h..hHHYYYYYYYGgg..g",
    ".h..HHYYYYYYYGg..g.",
    "..hhHHHYYYYYGGggg..",
    ".....HHYYYYGGg.....",
    "......HYYYGGg......",
    "........YGg........",
    "........YGg........",
    "......YHYYYGg......"
  ];
  const STAND = [
    ".....MMMMMMMMm.....",
    ".....kkkkkkkkk.....",
    "....MMMMMMMMMMm....",
    "....kkPPPPPPPkk....",
    "....kkoooooookk....",
    "....kkkkkkkkkkk...."
  ];
  const GOLD = {
    R: "#ffe67c", d: "#a05c0c", h: "#ffd23f", H: "#fff2a4", Y: "#ffc422", G: "#e0900e", g: "#ac660a"
  };
  const RED = { Q: "#f03844", q: "#b0142a", p: "#ff9a90" };

  function ribbon(f) {
    const s = Math.round(Math.sin(f / N * TAU * 2));
    art(7, 11, ["QQ.....qq", "QQQQpqqqq", "QQ.Q.q.qq", "..QQ.qq.."], RED);
    art(8 + s, 15, ["QQ"], RED);
    art(13 + s, 15, ["qq"], RED);
  }

  function scene(f) {
    const sweep = f * 1.6 - 6;
    part(() => {
      CUP.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const k = row[i];
          const lit = j > 1 && Math.abs(i + j - sweep - 4) < 1 && "YGg".includes(k);
          px(2 + i, 3 + j, lit ? "#fffbe0" : GOLD[k]);
        }
      });
    });
    part(() => art(2, 15, STAND, { M: "#74669e", m: "#4c4074", k: "#2e2648", P: "#ffdc5c", o: "#c8860e" }));
    part(() => ribbon(f));
    spark(3, 3, f % 24);
    spark(20, 3, f - 6);
    spark(3, 15, f - 12);
    spark(19, 16, f - 18);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_gold_trophy_cup_8bit;
},
function(){
const toy_wooden_horse_8bit = (() => {
  // 木馬のゆりかご　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const HORSE = [
    "...........e.......",
    "..........meW......",
    ".........mmWWWW....",
    "........mmWWWkWWW..",
    "........mWWWWWWWWW.",
    ".......mmWWWW.wwww.",
    ".tt....mmWWWW......",
    ".tt.RRRRRRWWW......",
    ".twWRRRRRRWWW......",
    ".t.WrrRRRRWWw......",
    "..WWyyyyyyWWw......",
    "..wWWWWWWWWww......",
    "..WW.......WW......",
    ".WW.........WW.....",
    ".WW.........WW.....",
    ".............WW...."
  ];
  const HPAL = {
    e: "#f4bc6c", W: "#eaa654", w: "#bc7434", m: "#6a3018", t: "#7c3a1c",
    k: "#251728", R: "#ee3844", r: "#b01c30", y: "#ffd23f"
  };

  function scene(f) {
    const s = Math.sin(f / N * TAU);
    const at = (x, y, c) => {
      const ny = y + Math.round(s * (x - 11) * 0.11);
      px(x + Math.round(s * (15 - ny) * 0.09), ny, c);
    };
    const flick = f % 8 < 4 ? 0 : 1;
    part(() => {
      HORSE.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const k = row[i];
          if (k !== ".") at(2 + i, 3 + j + (k === "t" && j === 9 ? flick : 0), HPAL[k]);
        }
      });
      at(12, 5, "#ffd694"); at(13, 5, "#ffd694"); at(18, 7, "#ffd694");
      at(7, 14, "#ffd694"); at(8, 14, "#ffd694");
    });
    part(() => {
      for (let i = 0; i < 19; i++) {
        const q = (i - 9) / 9;
        const y = 3 + Math.round(16 - q * q * 3.4);
        at(2 + i, y, "#f0ac54");
        at(2 + i, y + 1, "#a4602c");
      }
      at(5, 18, "#ffd23f"); at(17, 18, "#ffd23f");
    });
    spark(5, 5, f - 4);
    spark(19, 14, f - 16);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return toy_wooden_horse_8bit;
},
function(){
const toy_plush_cat_calico_8bit = (() => {
  // 三毛猫ぬいぐるみ　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let base = [], cur = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに濃い輪郭を付けて手前へ重ねる
  function part(fn) {
    const layer = new Array(S * S);
    cur = layer;
    fn();
    cur = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
  }
  // t = 0〜4 で開いて閉じるきらめき
  function spark(x, y, t, c = "#f5a300") {
    if (t < 0 || t > 4) return;
    px(x, y, t === 2 ? "#ffe45c" : c);
    if (t >= 1 && t <= 3) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c);
    }
  }

  const HEAD = [
    "..O.........B..",
    "..OO.......BB..",
    "..OPOWWWWWBPB..",
    ".OOOOWWWWWBBBB.",
    "OOOOWWWWWWWBBBW",
    "OOOWWWWWWWWWBBW",
    "OWWhkWWWWWhkWWW",
    "WWWkkWWnWWkkWWW",
    "WPPWWWmWmWWWPPW",
    ".WWWWWWWWWWWWW.",
    "...wwwwwwwww..."
  ];
  const BODY = [
    "..WWWWWWWWW..",
    ".OOWWWWWWWWw.",
    ".OOWWWWWWWBB.",
    ".OOWWWWWWBBB.",
    ".WWWwWWWwWBw.",
    "WWWWwWwWwWWWw",
    ".PPw.....wPP."
  ];
  const FUR = {
    W: "#fff8f0", w: "#d6c8de", O: "#ee8c2c", B: "#463a54", P: "#ff98ae",
    h: "#6c70b8", k: "#251728", n: "#e6507a", m: "#6a4050"
  };

  function tail(f) {
    const s = Math.round(Math.sin(f / N * TAU * 2));
    [[16, 19], [17, 19], [18, 19], [17, 18], [18, 18], [19, 18], [18, 17], [19, 17]].forEach(p => px(p[0], p[1], "#fff8f0"));
    [[18, 16], [19, 16], [18, 15], [19, 15]].forEach(p => px(p[0], p[1], "#ee8c2c"));
    [[18, 14], [19, 14], [18, 13], [19, 13], [18, 12]].forEach(p => px(p[0] + s, p[1], "#463a54"));
  }

  function scene(f) {
    const tilt = Math.sin(f / N * TAU);
    const blink = f === 17 || f === 18;
    part(() => tail(f));
    part(() => art(4, 14, BODY, FUR));
    part(() => {
      HEAD.forEach((row, j) => {
        const line = blink && j === 6 ? "OWWWWWWWWWWWWWW" : row;
        for (let i = 0; i < line.length; i++) {
          px(3 + i, 3 + j + Math.round(tilt * (i - 7) * 0.13), FUR[line[i]]);
        }
      });
    });
    part(() => art(7, 13, ["RR...RR", "RRRqRRR", "qq...qq"], { R: "#ee3844", q: "#a81830" }));
    px(10, 15, "#ffd23f");
    spark(20, 4, f - 4);
    spark(20, 8, f - 16, "#f0609a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base = new Array(S * S);
    cur = base;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) continue;
      ctx.fillStyle = base[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return toy_plush_cat_calico_8bit;
}
]);
