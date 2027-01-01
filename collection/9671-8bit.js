window.pixelBatch("9671-8bit",[
function(){
const toy_plush_dog_brown_8bit = (() => {
  // 子犬ぬいぐるみ　12fps・24コマ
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

  const FACE = [
    "...FFFFFFF...",
    ".FFFFFcFFFFF.",
    ".FFFFFcFFFFF.",
    "FFFFFFcFFFFFF",
    "FFFhkFcFhkFFF",
    "FFFkkcccKKFFF",
    "FFFccnnnccFFF",
    "FPccccnccccPF",
    ".FccctttcccF.",
    ".FFcccccccFF.",
    "...fffffff..."
  ];
  const BODY = [
    "..FFcccccFF..",
    ".FFFcccccFFF.",
    ".FFFFcccFFFF.",
    "FFFFFFcFFFFFF",
    "FFfFFfffFFfFF",
    "cccfFFfFFfccc",
    ".c.fccfccf.c."
  ];
  const EAR = [
    ".EE.",
    "EEEE",
    "EEEe",
    "EEEe",
    "EEEe",
    "EEee",
    "EEee",
    ".ee."
  ];
  const FUR = {
    F: "#d28a42", f: "#9c5a28", c: "#ffe2b6", h: "#76608a", k: "#251728", K: "#251728",
    n: "#3c1c24", P: "#f48876", t: "#ff6a86"
  };

  function ear(x, y, swing, flip) {
    EAR.forEach((row, j) => {
      for (let i = 0; i < 4; i++) {
        const k = row[flip ? 3 - i : i];
        px(x + i + (j >= 4 ? swing : 0), y + j, k === "E" ? "#8e4a22" : k === "e" ? "#6a321a" : null);
      }
    });
  }

  function scene(f) {
    const wag = Math.round(Math.sin(f / N * TAU * 3));
    const up = Math.sin(f / N * TAU) > 0.5 ? 1 : 0;
    const swing = f % 12 >= 3 && f % 12 < 8 ? 1 : 0;
    part(() => {
      [[16, 19], [17, 19], [17, 18], [18, 18], [18, 17], [19, 17], [18, 16]].forEach(p => px(p[0], p[1], "#d28a42"));
      px(18 + wag, 15, "#d28a42"); px(19 + wag, 15, "#d28a42");
      px(18 + wag, 14, "#ffe2b6"); px(19 + wag, 14, "#ffe2b6"); px(19 + wag, 13, "#ffe2b6");
    });
    part(() => art(5, 14, BODY, FUR));
    part(() => art(5, 3 - up, FACE, FUR));
    part(() => ear(2, 5 - up, swing, false));
    part(() => ear(17, 5 - up, -swing, true));
    part(() => art(7, 14, ["BBBBBBBbb"], { B: "#3490f4", b: "#1c5cbc" }));
    art(10, 15, ["YY", "Yo"], { Y: "#ffd23f", o: "#cc8c10" });
    spark(2, 17, f - 6);
    spark(20, 3, f - 15, "#f0609a");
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
return toy_plush_dog_brown_8bit;
},
function(){
const toy_toy_car_yellow_8bit = (() => {
  // 黄色いミニカー　12fps・24コマ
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

  const CAR = [
    "....Rr..Rr.........",
    "....Rr..Rr...M.....",
    "....Rr..Rr...gM....",
    "....Rr..Rr.k.ggM...",
    "..HHHHHHHHHHHHHH...",
    ".HYYYYYYYYYYYYYYY..",
    "HYYYYYYYoYYYoYYYYY.",
    "rYYYYYYYorrYoYYYYLL",
    "rYYYYYYYorrYoYYYYLL",
    "YYYYYYYYooooYYYYYYY",
    "MMoooooooooooooooMM"
  ];
  const PAINT = {
    R: "#f4444c", r: "#b81a30", M: "#d6dcf0", g: "#8edcff", k: "#3c3452",
    H: "#fff27a", Y: "#ffc910", o: "#d68a00", L: "#fffbe0"
  };
  const TIRE = [
    "..TTT..",
    ".TTTTT.",
    "TTSSSTT",
    "TTSSSTT",
    "TTSSSTT",
    ".TTTTT.",
    "..TTT.."
  ];
  const TURN = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  const HOP = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0];

  function wheel(cx, cy, step) {
    part(() => {
      art(cx - 3, cy - 3, TIRE, { T: "#453c62", S: "#d2d8ee" });
      for (const s of [step, step + 4]) {
        const d = TURN[s % 8];
        px(cx + d[0], cy + d[1], "#585e86");
      }
      px(cx, cy, "#ffc910");
      const d = TURN[step % 8];
      px(cx + d[0] * 2, cy + d[1] * 2, "#8a82ac");
    });
  }

  function scene(f) {
    part(() => art(2, 5 - HOP[f % 12], CAR, PAINT));
    wheel(6, 17, f);
    wheel(16, 17, f + 1);
    spark(20, 6, f - 3);
    spark(3, 4, f - 15);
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
return toy_toy_car_yellow_8bit;
},
function(){
const toy_marbles_bag_8bit = (() => {
  // ビー玉の集まり　12fps・24コマ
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

  const GLASS = [
    "..LLMM..",
    ".LLMMMM.",
    "LLMMMMMD",
    "LMMMMMMD",
    "MMMMMMDD",
    "MMMMMDDD",
    ".MMMDLD.",
    "..DDDD.."
  ];

  function marble(x, y, c, ang) {
    part(() => {
      art(x, y, GLASS, { D: c[0], M: c[1], L: c[2] });
      const cs = Math.cos(ang), sn = Math.sin(ang);
      for (let p = -2; p <= 2; p += 0.5) {
        const q = Math.sin(p * 1.6) * 0.9;
        px(x + 3.5 + p * cs - q * sn, y + 3.5 + p * sn + q * cs, c[3]);
      }
      px(x + 2, y + 1, "#ffffff");
      px(x + 1, y + 2, "#ffffff");
    });
  }

  function scene(f) {
    const a = f / N * TAU;
    const hop = f >= 6 && f < 12 ? 1 : 0;
    const roll = Math.sin(a) > 0.4 ? 1 : 0;
    marble(8, 3 - hop, ["#0a6438", "#20a854", "#66e482", "#fff36b"], a + 0.6);
    marble(2, 7, ["#163a9c", "#2c74e6", "#78bcff", "#ffffff"], -a + 2);
    marble(13, 7, ["#8c0c2c", "#de2846", "#ff7a6c", "#ffe08a"], a + 2.4);
    marble(5, 13, ["#a86600", "#f4ac0c", "#ffe250", "#e8342c"], -a - 0.8);
    marble(12 + roll, 13, ["#0a5c80", "#16a4c8", "#6ae4f2", "#ffffff"], a * 2);
    spark(10, 4 - hop, f - 0, "#fff36b");
    spark(4, 8, f - 5, "#ffffff");
    spark(15, 8, f - 10, "#ffffff");
    spark(7, 14, f - 15, "#fffbd0");
    spark(19, 4, f - 8);
    spark(3, 19, f - 18);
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
return toy_marbles_bag_8bit;
},
function(){
const toy_windmill_stick_8bit = (() => {
  // 赤い風車おもちゃ　12fps・24コマ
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

  const R = 8.5;
  const BX = 0.8 * R * Math.cos(1.12), BY = 0.8 * R * Math.sin(1.12);

  function stick() {
    for (let y = 10; y <= 20; y++) {
      const x = y > 15 ? 12 : 11;
      px(x, y, "#f0b460");
      px(x + 1, y, "#a0602c");
    }
    px(12, 18, "#ee3844"); px(13, 18, "#b01830");
  }

  function blades(ang) {
    for (let y = 2; y <= 18; y++) {
      for (let x = 3; x <= 19; x++) {
        const dx = x - 11, dy = y - 10, d = Math.hypot(dx, dy);
        if (d > R) continue;
        const phi = ((Math.atan2(dy, dx) - ang) % TAU + TAU) % TAU;
        const k = Math.floor(phi / (TAU / 4)), t = phi - k * TAU / 4;
        if (t > 1.14) continue;
        const limit = R * BY / (Math.cos(t) * BY - Math.sin(t) * (BX - R));
        if (d > limit + 0.2) continue;
        const fold = t > 0.62 && d > 3;
        if (k % 2) px(x, y, fold ? "#b4bce0" : "#ffffff");
        else px(x, y, fold ? "#a81030" : d > 5.5 ? "#ff6a58" : "#ee3040");
      }
    }
  }

  function scene(f) {
    part(stick);
    part(() => blades(f / N * TAU));
    part(() => art(10, 9, ["WYY", "YYo", "Yoo"], { W: "#fffbd0", Y: "#ffcc14", o: "#d68a04" }));
    [[2, 18, 0], [4, 20, 4], [16, 19, 2]].forEach(w => {
      const x = w[0] + Math.floor(((f + w[2]) % 8) / 2);
      px(x, w[1], "#8cc4f0"); px(x + 1, w[1], "#3f8cd4"); px(x + 2, w[1] - (w[0] > 10 ? 1 : 0), "#3f8cd4");
    });
    spark(19, 3, f - 5);
    spark(3, 3, f - 17, "#2f9be0");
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
return toy_windmill_stick_8bit;
},
function(){
const toy_stacking_rings_8bit = (() => {
  // 輪投げ積みリング　12fps・24コマ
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
    [17, 3, 19, ["#9c1028", "#ee3442", "#ff8a7c"]],
    [14, 4, 18, ["#b84a06", "#ff8a18", "#ffc060"]],
    [11, 5, 17, ["#c08800", "#ffca12", "#fff070"]],
    [8, 6, 16, ["#0c6c38", "#24b85e", "#82ee98"]],
    [5, 7, 15, ["#1844ac", "#2e7cee", "#8cc4ff"]]
  ];
  const HOP = [0, 0, 1, 3, 3, 3, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  function ring(spec, dx, dy) {
    const y = spec[0] + dy, x0 = spec[1] + dx, x1 = spec[2] + dx, c = spec[3];
    for (let x = x0; x <= x1; x++) {
      if (x > x0 && x < x1) { px(x, y, c[2]); px(x, y + 2, c[0]); }
      px(x, y + 1, x >= x1 - 1 ? c[0] : c[1]);
    }
    px(x0 + 2, y + 1, c[2]); px(x0 + 3, y + 1, c[2]); px(x0 + 3, y, "#ffffff");
  }

  function peg(y0, y1) {
    for (let y = y0; y <= y1; y++) {
      px(10, y, "#ffdc9c"); px(11, y, "#dc9c50"); px(12, y, "#8c5024");
    }
  }

  function scene(f) {
    const hop = HOP[f];
    const jolt = f === 8 ? 1 : f === 9 ? -1 : 0;
    part(() => {
      art(2, 20, ["wwwwwwwwwwwwwwddddd"], { w: "#c6823e", d: "#8c5024" });
      for (let k = 0; k < 4; k++) ring(RINGS[k], k === 3 ? jolt : 0, 0);
    });
    part(() => ring(RINGS[4], 0, -hop));
    if (hop > 0) {
      peg(8 - hop, 7);
      for (let y = 8 - hop; y <= 7; y++) { px(9, y, K); px(13, y, K); }
    }
    part(() => art(10, 3, ["LWW", "WWd"], { L: "#fff0c4", W: "#e8aa58", d: "#98582a" }));
    if (f >= 3 && f <= 6) {
      px(5, 5, "#2e7cee"); px(4, 4, "#2e7cee"); px(17, 5, "#2e7cee"); px(18, 4, "#2e7cee");
    }
    spark(3, 9, f - 10);
    spark(19, 8, f - 17, "#f0609a");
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
return toy_stacking_rings_8bit;
},
function(){
const toy_spring_clown_8bit = (() => {
  // バネ飛び出しピエロ　12fps・24コマ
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

  const CLOWN = [
    "......Y......",
    "....BBBBb....",
    ".OOYYYYYYYOO.",
    "OOSkSSrSSkSOO",
    ".oPSSrRrSSPo.",
    "..SSMWWWMSS..",
    "..WBWBWBWBW.."
  ];
  const PAL = {
    Y: "#ffd21c", B: "#3284ee", b: "#1c50b0", O: "#ff9420", o: "#d8640c", S: "#ffd4b8",
    k: "#251728", r: "#ff5a54", R: "#e0203c", P: "#ff8498", M: "#a8183c", W: "#ffffff"
  };
  const LID = [
    "GG...",
    "RRG..",
    "RYRG.",
    "YYYG.",
    ".YRRG",
    ".RRRG",
    "..RRR"
  ];
  const BOX = [
    "GGGGGGGGGGGG",
    "RRYRRRRRRYRR",
    "RYYYRRRRYYYR",
    "RRYRRRRRRYRR",
    "gggggggggggg"
  ];
  const BOXPAL = { R: "#e82c40", G: "#ffe05c", g: "#e09a0c", Y: "#ffd21c" };

  // 輪郭を付けない2色のジグザグでバネの巻きを見せる
  function spring(top, lean) {
    for (let y = top; y <= 15; y++) {
      const x = [7, 10, 13, 10][(15 - y) % 4] + Math.round(lean * (15 - y) / 6);
      px(x, y, "#465086"); px(x + 1, y, "#9cacdc"); px(x + 2, y, "#465086");
    }
  }

  function scene(f) {
    const drop = Math.round(1 - Math.sin(f / N * TAU * 2));
    const lean = Math.round(Math.sin(f / N * TAU));
    const top = 2 + drop;
    part(() => art(2, 9, LID, BOXPAL));
    spring(top + 8, lean);
    part(() => {
      art(5, 16, BOX, BOXPAL);
      for (let y = 15; y <= 19; y++) px(17, y, y === 15 ? "#e09a0c" : "#b81c36");
      for (let y = 15; y <= 18; y++) px(18, y, y === 15 ? "#e09a0c" : "#a81430");
      for (let y = 14; y <= 17; y++) px(19, y, y === 14 ? "#e09a0c" : "#8c0c28");
    });
    part(() => {
      art(5 + lean, top, CLOWN, PAL);
    });
    spark(3, 4, f - 2);
    spark(20, 5, f - 9, "#2f9be0");
    spark(20, 10, f - 16, "#f0609a");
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
return toy_spring_clown_8bit;
},
function(){
const play_board_pawn_set_8bit = (() => {
  // ゲームコマ四色　12fps・24コマ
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

  const PAWN = [
    ".HM.",
    "HWMD",
    "HMMD",
    ".MD.",
    "HMMD",
    ".HD.",
    ".HD.",
    "HMMD",
    "HMMD",
    "HMMD",
    "DDDD"
  ];
  const COLORS = [
    { H: "#ff7468", M: "#e42c3c", D: "#94102a" },
    { H: "#74bcff", M: "#2c68e4", D: "#14348c" },
    { H: "#ffe45c", M: "#f8b80c", D: "#aa6c00" },
    { H: "#6ce882", M: "#1eac4e", D: "#086430" }
  ];
  const HOP = [0, 3, 5, 6, 6, 5, 3, 0];

  function pawn(f, k) {
    const t = (f - k * 6 + 24) % 24;
    const h = HOP[t] || 0;
    const x = 2 + k * 5, y = 9 - h;
    const pal = Object.assign({ W: "#ffffff" }, COLORS[k]);
    part(() => {
      if (t === 7 || t === 8) {
        art(x, y + 5, PAWN.slice(5), pal);
        art(x, y + 1, PAWN.slice(0, 5), pal);
      } else {
        art(x, y, PAWN, pal);
      }
    });
    if (h >= 3) {
      px(x + 1, 20, "#8c86ac"); px(x + 2, 20, "#8c86ac");
    }
  }

  function scene(f) {
    for (let k = 0; k < 4; k++) pawn(f, k);
    for (let k = 0; k < 4; k++) {
      const t = (f - k * 6 + 24) % 24;
      spark(3 + k * 5, 5, t - 8, COLORS[k].M);
    }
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
return play_board_pawn_set_8bit;
},
function(){
const play_card_spade_ace_8bit = (() => {
  // スペードのカード　12fps・24コマ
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

  const SPADE = [
    "....k....",
    "...kkk...",
    "..lkkkk..",
    ".lwkkkkk.",
    "kwkkkkkkk",
    "klkkkkkkk",
    ".kk.k.kk.",
    "....k....",
    "..kkkkk.."
  ];
  const PIP = [".k.", "kkk", "kkk", ".k."];

  function scene(f) {
    const s = Math.sin(f / N * TAU);
    const bob = f % 12 >= 3 && f % 12 < 9 ? -1 : 0;
    const sweep = f - 3;
    const at = (i, j, c) => {
      const y = 3 + j + bob;
      px(5 + i + Math.round(s * (11 - y) / 9), y, c);
    };
    part(() => {
      for (let j = 0; j < 18; j++) {
        for (let i = 0; i < 13; i++) {
          if ((i === 0 || i === 12) && (j === 0 || j === 17)) continue;
          at(i, j, i === 12 || j === 17 ? "#aeb8de" : i === 11 || j === 16 ? "#e2e7f8" : "#ffffff");
        }
      }
    });
    SPADE.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k === ".") continue;
        let c = k === "w" ? "#d8d0ff" : k === "l" ? "#8474bc" : "#2a2244";
        if (k === "k" && (i + j === sweep || i + j === sweep + 1)) c = "#8c7cd0";
        at(2 + i, 5 + j, c);
      }
    });
    PIP.forEach((row, j) => {
      for (let i = 0; i < 3; i++) {
        if (row[i] === ".") continue;
        at(1 + i, 1 + j, "#2a2244");
        at(9 + i, 13 + j, "#2a2244");
      }
    });
    spark(2, 6, f - 6, "#7a68d8");
    spark(20, 15, f - 15);
    spark(20, 4, f - 19, "#2f9be0");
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
return play_card_spade_ace_8bit;
},
function(){
const play_card_heart_ace_8bit = (() => {
  // ハートのカード　12fps・24コマ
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

  const HEART = [
    ".hh...rr.",
    "hwhr.rrrr",
    "hhrrrrrrr",
    "rrrrrrrrd",
    ".rrrrrrd.",
    "..rrrrd..",
    "...rrd...",
    "....d...."
  ];
  const BEAT = [
    ".hhr...rrr.",
    "hwwrr.rrrrr",
    "hwrrrrrrrrr",
    "rrrrrrrrrrd",
    ".rrrrrrrrd.",
    "..rrrrrrd..",
    "...rrrrd...",
    "....rrd....",
    ".....d....."
  ];
  const RED = { r: "#ee2440", h: "#ff7468", w: "#ffffff", d: "#ac0c2c" };
  const HOP = [0, 1, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0];

  function scene(f) {
    const hop = HOP[f % 12];
    const at = (i, j, c) => {
      const y = 4 + j - hop;
      if (c) px(5 + i + Math.round((11 - y) * 0.1), y, c);
    };
    const stamp = (x, y, rows) => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) at(x + i, y + j, RED[row[i]]);
    });
    part(() => {
      for (let j = 0; j < 17; j++) {
        for (let i = 0; i < 13; i++) {
          if ((i === 0 || i === 12) && (j === 0 || j === 16)) continue;
          at(i, j, i === 12 || j === 16 ? "#d8a8ac" : i === 11 || j === 15 ? "#fbe6e2" : "#fffdfa");
        }
      }
    });
    stamp(1, 1, ["r.r", "rrr", ".r."]);
    stamp(9, 13, ["r.r", "rrr", ".r."]);
    if (f % 12 >= 7 && f % 12 <= 8) stamp(1, 4, BEAT);
    else stamp(2, 5, HEART);
    if (f % 12 === 6 || f % 12 === 7) {
      px(2, 21, "#c88c94"); px(3, 21, "#c88c94"); px(19, 21, "#c88c94"); px(20, 21, "#c88c94");
    }
    spark(20, 4, f - 4);
    spark(2, 14, f - 12, "#f0406a");
    spark(20, 16, f - 18);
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
return play_card_heart_ace_8bit;
},
function(){
const play_darts_three_8bit = (() => {
  // 三本のダーツ矢　12fps・24コマ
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

  const DARTS = [
    [2, 13, ["#ff7468", "#e82c3c", "#9c0e28"]],
    [6, 16, ["#74c0ff", "#2c74ea", "#123c9c"]],
    [9, 20, ["#fff070", "#fcbc0c", "#b47000"]]
  ];
  const VANE_A = [[6, -7], [6, -8], [6, -9], [6, -10], [7, -8], [7, -9], [7, -10], [8, -9]];
  const VANE_B = [[7, -6], [8, -6], [9, -6], [10, -6], [8, -7], [9, -7], [10, -7], [9, -8]];
  const SPINE = [[6, -6], [7, -7], [8, -8]];

  function dart(x, y, c, t) {
    const dot = (p, col) => px(x + p[0], y + p[1], col);
    part(() => {
      dot([0, 0], "#f4f7ff");
      dot([1, -1], "#98a2c4");
      for (let k = 2; k <= 5; k++) {
        dot([k, -k], k === 4 ? "#8890b4" : "#e2e8fa");
        if (k > 2) dot([k, 1 - k], k === 4 ? "#565c80" : "#8890b4");
      }
      VANE_A.forEach(p => dot(p, c[0]));
      VANE_B.forEach(p => dot(p, c[1]));
      SPINE.forEach(p => dot(p, c[2]));
      if (t < 6) {
        dot([t, -t], "#ffffff");
        dot([t + 1, -t - 1], "#ffffff");
      }
    });
  }

  function scene(f) {
    DARTS.forEach((d, k) => {
      const b = Math.sin(f / N * TAU + k * 2.1) > 0.3 ? 1 : 0;
      const t = (f - k * 8 + 24) % 24;
      dart(d[0] + b, d[1] - b, d[2], t);
      spark(d[0] + b, d[1] - b, t - 3);
    });
    spark(3, 4, f - 10, "#2f9be0");
    spark(20, 18, f - 20);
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
return play_darts_three_8bit;
}
]);
