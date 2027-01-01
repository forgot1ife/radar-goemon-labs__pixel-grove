window.pixelBatch("9991-8bit",[
function(){
const body_smile_face_sun_8bit = (() => {
  // にこにこ笑顔マーク　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const u = f % 24;
    const [rx, ry, cy] = u < 4 ? [7.7, 6.6, 12] : u < 8 ? [6.7, 7.4, 11] : u < 14 ? [7, 7.1, 10]
      : u < 18 ? [6.7, 7.4, 11] : [7.2, 7.2, 11];
    // 光の筋（交互に明るくなる）
    const glow = Math.floor(f / 6) % 2;
    part(() => {
      for (const [x, y, dx, dy] of [[11, 2, 0, 1], [11, 20, 0, -1], [2, 11, 1, 0], [20, 11, -1, 0]]) {
        px(x, y, glow ? "#ffd42e" : "#ff8c14");
        px(x + dx, y + dy, glow ? "#ffd42e" : "#ff8c14");
      }
      for (const [x, y, dx, dy] of [[3, 3, 1, 1], [19, 3, -1, 1], [3, 19, 1, -1], [19, 19, -1, -1]]) {
        px(x, y, glow ? "#ff8c14" : "#ffd42e");
        px(x + dx, y + dy, glow ? "#ff8c14" : "#ffd42e");
        px(x + dx, y, glow ? "#ff8c14" : "#ffd42e");
      }
    }, "#8c3808");
    part(() => shape(3, 2, 19, 20, (x, y) => {
      const a = (x - 11) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1.04) return "";
      if (a + b < -0.85) return "#fff284";
      return a + b > 0.8 ? "#f4a410" : "#ffd428";
    }));
    // くるんとした目・ほっぺ・大きな笑顔
    for (const x of [8, 14]) {
      px(x, cy - 4, "#3a1828");
      px(x - 1, cy - 3, "#3a1828");
      px(x + 1, cy - 3, "#3a1828");
    }
    rect(5, cy - 1, 2, 2, "#ff8470");
    rect(16, cy - 1, 2, 2, "#ff8470");
    art(7, cy, [
      "kkkkkkkkk",
      "kWWWWWWWk",
      ".kMMMMMk.",
      "..kTTTk..",
      "...kkk..."
    ], { k: "#3a1828", W: "#fffefd", M: "#981c3c", T: "#ff7084" });
    px(6, cy - 5, "#fffefd");
    px(7, cy - 5, "#fffefd");
    twinkle(f, 10, 19, 7, "#ff8c14");
    twinkle(f, 34, 3, 15, "#ff8c14");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_smile_face_sun_8bit;
},
function(){
const body_raised_hand_8bit = (() => {
  // 挙手する手のひら　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const u = f % 24;
    const y = 3 - (u >= 2 && u < 10 ? 1 : u >= 13 && u < 16 ? 1 : 0);
    // 青い袖
    part(() => {
      rect(7, y + 14, 8, 7 - y, "#2c70e0");
      rect(7, y + 14, 2, 7 - y, "#5ca0ff");
      rect(13, y + 14, 2, 7 - y, "#1c48a4");
    });
    part(() => art(4, y, [
      "......HS.......",
      "...HS.HSdHS....",
      "...HSdHSdHS....",
      "HS.HSdHSdHS....",
      "HSdHSdHSdHS....",
      "HSdHSdHSdHS....",
      "HSdHSdHSdHS....",
      "HSSHSSHSSHS..HS",
      "HSSSSSSSSSS.HSd",
      "HSSSSSSSSSSHSSd",
      "HSSSSSSdSSSSd..",
      ".HSSSSSdSSSd...",
      "..HSSSSSSSd...."
    ], { H: "#ffdcc4", S: "#f8b088", d: "#c4644c" }));
    part(() => {
      rect(6, y + 13, 10, 2, "#fffefd");
      rect(12, y + 13, 4, 2, "#d4dcf4");
    });
    // 弾む勢いの線と星
    if (u >= 2 && u < 10) {
      const o = Math.floor((u - 2) / 3);
      rect(1, 6 + o, 1, 3, "#ffa818");
      rect(21, 6 + o, 1, 3, "#ffa818");
      px(3, 3, "#ffa818");
      px(2, 2, "#ffa818");
    }
    twinkle(f, 12, 19, 4);
    twinkle(f, 36, 2, 13);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_raised_hand_8bit;
},
function(){
const body_wave_hand_8bit = (() => {
  // バイバイ振る手　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const tilt = Math.round(3 * Math.cos(f / 16 * Math.PI * 2));
    const HAND = [
      "......HS.....",
      "...HSdHSdHS..",
      "...HSdHSdHS..",
      "HS.HSdHSdHS..",
      "HSdHSdHSdHS..",
      "HSdHSdHSdHS..",
      "HSdHSdHSdHS..",
      "HSSHSSHSSHS..",
      "HSSSSSSSSSS..",
      "HSSSSSSSSSSHS",
      "HSSSSSSSSHSSd",
      "HSSSSSSSdSSd.",
      ".HSSSSSSdSd..",
      "..HSSSSSSd..."
    ];
    // 手首を軸に左右へ傾ける
    part(() => {
      HAND.forEach((row, j) => art(5 + Math.round(tilt * (13 - j) / 13), 2 + j, [row],
        { H: "#ffdcc4", S: "#f8b088", d: "#c4644c" }));
    });
    part(() => {
      rect(7, 16, 8, 2, "#fffefd");
      rect(12, 16, 3, 2, "#d4dcf4");
      rect(7, 18, 8, 3, "#ff5c6c");
      rect(12, 18, 3, 3, "#c42c4c");
    });
    // 左右の動きの弧（振り抜いた反対側を濃く）
    for (const [x, y] of [[2, 4], [1, 5], [1, 6], [1, 7], [2, 8]]) {
      px(x, y, tilt > 0 ? "#1478e0" : "#6cc4fc");
      px(22 - x, y, tilt < 0 ? "#1478e0" : "#6cc4fc");
    }
    twinkle(f, 3, 19, 17);
    twinkle(f, 27, 3, 17);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_wave_hand_8bit;
},
function(){
const body_heart_beat_line_8bit = (() => {
  // 心拍と赤いハート　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const u = f % 24, beat = (u >= 10 && u < 13) || (u >= 15 && u < 17);
    const COL = { r: "#ec2c44", d: "#a80c30", P: "#ff8c98", W: "#ffe0e4" };
    part(() => art(beat ? 2 : 3, beat ? 3 : 4, beat ? [
      "...rrrr.....rrrr...",
      ".rrrrrrrr.rrrrrrrr.",
      ".rPPrrrrrrrrrrrrrr.",
      "rPWPrrrrrrrrrrrrrrr",
      "rPPrrrrrrrrrrrrrrrr",
      "rPrrrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrrrrd",
      ".rrrrrrrrrrrrrrrdd.",
      "..rrrrrrrrrrrrrdd..",
      "...rrrrrrrrrrrdd...",
      "....rrrrrrrrrdd....",
      ".....rrrrrrrdd.....",
      "......rrrrrdd......",
      ".......rrrdd.......",
      "........rdd........",
      ".........d........."
    ] : [
      "..rrrr.....rrrr..",
      ".rrrrrr...rrrrrr.",
      "rrPPrrrr.rrrrrrrr",
      "rPWPrrrrrrrrrrrrr",
      "rPPrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrrd",
      ".rrrrrrrrrrrrrdd.",
      "..rrrrrrrrrrrdd..",
      "...rrrrrrrrrdd...",
      "....rrrrrrrdd....",
      ".....rrrrrdd.....",
      "......rrrdd......",
      ".......rdd.......",
      "........d........"
    ], COL));
    // 左から右へ光る心電図（x=3から1列ずつの高さ）
    const ECG = [11, 11, 10, 11, 11, 11, 8, 6, 10, 15, 12, 11, 10, 11, 11, 11, 11];
    const head = Math.floor(u * 1.1);
    ECG.forEach((y, i) => {
      const prev = i ? ECG[i - 1] : y, step = Math.sign(y - prev);
      const color = i === head ? "#fff45c" : i < head ? "#fffefd" : "#ffa4b4";
      for (let v = prev + step; step && v !== y; v += step) px(3 + i, v, color);
      px(3 + i, y, color);
      if (i === head) {
        px(3 + i, y - 1, color);
        px(3 + i, y + 1, color);
      }
    });
    if (beat) {
      for (const [x, y] of [[2, 3], [1, 2], [20, 3], [21, 2], [3, 18], [2, 19], [19, 18], [20, 19]]) px(x, y, "#f43c64");
    }
    twinkle(f, 19, 19, 3);
    twinkle(f, 42, 3, 18);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_heart_beat_line_8bit;
},
function(){
const body_strong_tooth_8bit = (() => {
  // 歯ブラシと白い歯　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    part(() => art(2, 4, [
      "..WWW.WWW..",
      ".WWWWWWWWs.",
      "WWWWWWWWWWs",
      "WHWWWWWWWWs",
      "WHWWWWWWWWs",
      "WWWWWWWWWWs",
      "WWkWWWWkWWs",
      "WkWkWWkWkWs",
      "WPPWWWWPPWs",
      "WWWWkkWWWWs",
      ".WWWWWWWWs.",
      ".WWWWWWWWs.",
      ".WWWssWWWs.",
      ".WWWs.WWWs.",
      "..WWs.WWs..",
      "..Ws...Ws.."
    ], { W: "#fffefd", H: "#d8f4ff", s: "#b4c4e8", k: "#3c2c58", P: "#ff98ac" }));
    // シャカシャカ動く青い歯ブラシ
    const y = 4 + Math.round(2 * Math.sin(f / 12 * Math.PI * 2));
    part(() => art(12, y, [
      "wwwBBb..",
      "cccBBb..",
      "wwwBBb..",
      "cccBBb..",
      "wwwBBb..",
      "cccBBb..",
      "...BBb..",
      "....Bb..",
      "....BBb.",
      ".....BBb",
      ".....BBb",
      ".....WBb",
      ".....Bbb"
    ], { w: "#fffefd", c: "#84dcec", B: "#2c88f4", b: "#1850b8", W: "#a4d4ff" }), "#14285c");
    // 白い泡
    for (const [x, y0, ph] of [[11, 18, 0], [11, 5, 8], [3, 7, 16]]) {
      const k = (f + ph) % 24, by = y0 - Math.floor(k / 6);
      part(() => {
        if (k < 18) {
          rect(x, by, 2, 2, "#fffefd");
          px(x + 1, by + 1, "#b8e4ff");
        } else {
          px(x, by, "#fffefd");
        }
      }, "#3484d4");
    }
    twinkle(f, 4, 19, 4, "#18b0f0");
    twinkle(f, 28, 9, 2, "#18b0f0");
    twinkle(f, 40, 19, 6, "#18b0f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_strong_tooth_8bit;
},
function(){
const body_foot_steps_8bit = (() => {
  // 歩く左右の足　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    const u = f % 24, left = f < 24;
    const pop = [-1, -2, -2, -2, -2, -1, 0, 0][u] || 0;
    const SOLE = [
      "...bbbb.",
      "..bbbbbb",
      ".bbbbbbb",
      ".bllllbb",
      "bbbbbbbb",
      "bblllbbb",
      "bbbbbbb.",
      ".blllbb.",
      ".bbbbb..",
      "........",
      "........",
      ".bbbbb..",
      ".blllb..",
      ".bbbbb..",
      "..bbb..."
    ];
    const ON = { b: "#28a4ff", l: "#e4faff" }, OFF = { b: "#2c549c", l: "#7c9cd8" };
    const ly = 5 + (left ? pop : 0), ry = 4 + (left ? 0 : pop);
    part(() => art(2, ly, SOLE, left ? ON : OFF));
    part(() => art(13, ry, SOLE.map((row) => [...row].reverse().join("")), left ? OFF : ON));
    // 踏み出した足の勢いと着地の砂ぼこり
    const x = left ? 2 : 13, b = (left ? ly : ry) + 16;
    if (u < 6) {
      rect(x + 1, b, 1, 2, "#ffa818");
      rect(x + 4, b, 1, 2, "#ffa818");
      rect(x + 6, b, 1, 2, "#ffa818");
    } else if (u < 14) {
      const o = u < 10 ? 0 : 1;
      rect(x + 1 - o, b - 1, 2, 1, "#a89cc0");
      rect(x + 5 + o, b - 1, 2, 1, "#a89cc0");
      px(x - o, b - 2, "#c8c0dc");
      px(x + 7 + o, b - 2, "#c8c0dc");
    }
    twinkle(f, 8, 11, 3);
    twinkle(f, 32, 11, 19);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return body_foot_steps_8bit;
},
function(){
const sci_volcano_model_8bit = (() => {
  // 火山断面の模型　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }

  function scene(f) {
    const HALF = [2, 3, 3, 4, 5, 5, 6, 6, 7, 8, 8, 9, 9, 9];
    // 左は緑の山肌、右は地層の断面
    part(() => {
      HALF.forEach((h, j) => {
        const y = 7 + j;
        for (let x = 11 - h; x <= 11 + h; x++) {
          if (x < 11) px(x, y, x - (11 - h) < 2 ? "#8cdc54" : x > 8 ? "#248444" : "#3cb04c");
          else if (x === 11 + h && y < 19) px(x, y, "#3cb04c");
          else px(x, y, ["#e4a85c", "#a8643c", "#f4c880"][Math.floor((y - x * 0.25 + 12) / 2) % 3]);
        }
      });
      for (const [x, y] of [[6, 15], [4, 18], [8, 19], [8, 12]]) {
        px(x, y, "#1c6438");
        px(x, y - 1, "#1c6438");
      }
    });
    // 下から上へ脈打つマグマ
    const LAVA = ["#ff4c1c", "#ff8c18", "#ffd838", "#ff8c18"];
    const swell = f % 12 < 6 ? 0 : 0.8;
    part(() => {
      for (let y = 8; y <= 16; y++) {
        for (let x = 10; x <= 12; x++) px(x, y, LAVA[(y + Math.floor(f / 2) + (x === 11 ? 1 : 0)) % 4]);
      }
      shape(5, 15, 17, 20, (x, y) => {
        const d = Math.hypot((x - 11) / (4.6 + swell), (y - 17.6) / (2 + swell * 0.4));
        return d > 1.05 ? "" : d > 0.7 ? "#e42c18" : d > 0.38 ? "#ff7418" : "#ffc830";
      });
    }, "#6c0c14");
    rect(10, 7, 3, 1, f % 8 < 4 ? "#ffd838" : "#ff8c18");
    // 火口の火の粉
    if (f % 24 < 12) {
      const o = Math.floor((f % 24) / 4);
      px(9 - o, 6 - o + (o > 1 ? 1 : 0), "#ff6414");
      px(8 - o, 8 - o, "#ffb820");
    }
    // 立ちのぼる煙
    for (let k = 2; k >= 0; k--) {
      const u = (f + k * 16) % 48, x = 11 + Math.floor(u / 8), y = 5 - Math.floor(u / 16);
      part(() => {
        if (u < 8 || u >= 36) {
          rect(x, y, 2, 2, "#e4deee");
          px(x + 1, y + 1, "#bcb4d0");
        } else {
          art(x - 1, y - 1, [".w.", "wws", ".s."], { w: "#f6f2fc", s: "#bcb4d0" });
        }
      }, "#645a80");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_volcano_model_8bit;
},
function(){
const sci_weather_vane_8bit = (() => {
  // 屋根の風見鶏　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }

  function scene(f) {
    const TOP = [
      "..........r..",
      ".........rrr.",
      ".hh.....hkk..",
      "hkkh....hkeyy",
      "kk.kk...kkk..",
      ".kk.kkhhkkk..",
      "..kkkkkkkk...",
      "...kkkkkk....",
      ".....k.k....."
    ];
    const INK = { k: "#6c64a0", h: "#aca4dc", r: "#f0404c", e: "#fffefd", y: "#ffc420" };
    // 支柱と方角の十字
    part(() => {
      line(11, 12, 11, 18, "#8c84b8");
      line(5, 16, 17, 16, "#8c84b8");
      line(9, 18, 13, 14, "#6c6498");
    }, "#1c1028");
    for (const [x, y] of [[3, 16], [19, 16]]) {
      part(() => art(x - 1, y - 1, [".y.", "yyo", ".o."], { y: "#ffd848", o: "#c08414" }));
    }
    // 赤い屋根
    part(() => art(5, 18, [
      "....rrrrr....",
      "..rrRrrrRrr..",
      "RrrrrrRrrrrrR"
    ], { r: "#e4483c", R: "#a82434" }));
    // 風を受けて左右へ回る鶏と矢
    let s = Math.cos(Math.PI / 2 * (1 - Math.cos(f / 48 * Math.PI * 2)));
    if (Math.abs(s) < 0.45) s = s < 0 ? -0.45 : 0.45;
    const at = (x) => Math.round((x - 11) / s) + 11;
    part(() => {
      for (let x = 3; x <= 19; x++) {
        const col = at(x);
        TOP.forEach((row, y) => px(x, 2 + y, INK[row[col - 5]]));
        if (col >= 3 && col <= 19) px(x, 12, "#aca4dc");
        if (col >= 16 && col <= 19) {
          const half = [2, 2, 1, 0][col - 16];
          rect(x, 12 - half, 1, 2 * half + 1, "#ffd848");
        }
        if (col >= 3 && col <= 5) {
          px(x, 12 - (5 - col), "#8c84b8");
          px(x, 12 + (5 - col), "#8c84b8");
        }
      }
    }, "#140a20");
    // 風の筋
    const k = f % 16;
    rect(1 + Math.floor(k / 4), 19, 3, 1, "#2c9cec");
    rect(16 + Math.floor(((f + 8) % 16) / 4), 18, 3, 1, "#2c9cec");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_weather_vane_8bit;
},
function(){
const sci_rain_gauge_8bit = (() => {
  // 雨量計のガラス筒　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }

  function scene(f) {
    const level = 13 - Math.round(Math.sin(f / 48 * Math.PI * 2));
    // 台座
    part(() => {
      rect(5, 19, 13, 1, "#a8b0d4");
      rect(4, 20, 15, 1, "#68729c");
    });
    // ガラス筒と雨水
    part(() => shape(6, 7, 16, 18, (x, y) => {
      if (y > level) return x < 8 ? "#6cc8ff" : x > 14 ? "#1858bc" : "#2c90ec";
      if (y === level) return (x + Math.floor(f / 3)) % 5 < 2 ? "#fffefd" : "#a4e4ff";
      return x === 8 ? "#f4fcff" : x > 14 ? "#8cb4e0" : "#bcdcf8";
    }), "#243c74");
    part(() => {
      rect(5, 6, 13, 1, "#e8f6ff");
      rect(7, 6, 9, 1, "#7ca8dc");
    }, "#243c74");
    // 白い目盛り
    for (let y = 8; y <= 17; y += 2) rect(y % 4 ? 13 : 12, y, y % 4 ? 2 : 3, 1, "#fffefd");
    rect(8, 8, 1, 3, "#fffefd");
    rect(8, level + 2, 1, 3, "#c4ecff");
    // 落ちる雨粒と水はね
    for (const [x, ph] of [[10, 0], [12, 8]]) {
      const u = (f + ph) % 16;
      if (u < 10) {
        const y = 2 + Math.round((level - 4) * Math.pow(u / 10, 1.4));
        part(() => {
          px(x, y, "#a4e4ff");
          px(x, y + 1, "#2c90ec");
        }, "#14448c");
      } else if (u < 14) {
        const k = u < 12 ? 1 : 2;
        px(x - k - 1, level - k, "#2c90ec");
        px(x + k + 1, level - k, "#2c90ec");
        rect(x - k, level, 2 * k + 1, 1, "#fffefd");
      }
    }
    // 外に降る雨
    for (const [x, ph] of [[2, 0], [3, 9], [20, 5], [19, 13]]) {
      const y = 2 + (f + ph) % 16;
      rect(x, y, 1, 2, "#2c90ec");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_rain_gauge_8bit;
},
function(){
const sci_planet_saturn_8bit = (() => {
  // 環のある土星　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let main = [], cur = main;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, color) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, color(x, y));
  }
  // 部品を別レイヤーに描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const layer = new Array(S * S).fill("");
    cur = layer;
    draw();
    cur = main;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
    }
  }
  // start から9コマだけ瞬く十字の星
  function twinkle(f, start, x, y, c = "#ffb820") {
    const k = f - start;
    if (k < 0 || k >= 9) return;
    px(x, y, k >= 2 && k < 7 ? "#fffefd" : c);
    if (k >= 2 && k < 7) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, c);
  }

  function scene(f) {
    // 環の列ごとの[上端, 下端]。左下がりの向きで本体を取り巻く
    const FRONT = [
      [8, 10], [9, 11], [10, 11], [10, 11], [10, 11], [10, 11], [10, 11], [9, 10], [9, 10], [9, 10],
      [8, 9], [8, 9], [7, 8], [7, 8], [6, 7], [5, 6], [4, 6], [3, 5], [3, 4]
    ];
    const BACK = [
      [8, 8], [7, 8], [6, 7], [5, 6], [5, 5], 0, 0, 0, 0, 0, 0, 0, 0, [3, 3], [2, 3], [2, 3], [2, 3], [2, 3], [3, 3]
    ];
    const lean = Math.sin(f / 48 * Math.PI * 2);
    const ring = (cols, light, shade) => part(() => cols.forEach((col, i) => {
      if (!col) return;
      const d = Math.round(lean * (9 - i) / 9);
      for (let y = col[0]; y <= col[1]; y++) px(2 + i, 3 + y + d, y === col[0] ? light : shade);
    }), "#4c2c1c");
    ring(BACK, "#e8d4a4", "#c4a870");
    // 淡い黄金色の丸い本体と、傾きに沿う縞
    part(() => shape(5, 5, 17, 17, (x, y) => {
      const dx = x - 11, dy = y - 11;
      if (dx * dx + dy * dy > 31) return "";
      const row = Math.round(dy + dx * (0.35 - lean * 0.1));
      const band = row === -3 || row === 0 || row === 1 || row === 4;
      if (dx + dy > 3) return band ? "#a8601c" : "#d89430";
      return band ? "#eca434" : "#ffdc6c";
    }), "#6c3410");
    px(8, 8, "#fffef0");
    px(9, 7, "#fffef0");
    px(8, 9, "#fffef0");
    ring(FRONT, "#fffae0", "#d8bc84");
    // 環の上を左から右へ流れるきらめき
    const i = Math.floor((f % 24) * 1.2);
    if (i < 19) {
      const x = 2 + i, y = 3 + FRONT[i][0] + Math.round(lean * (9 - i) / 9);
      for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + dx, y + dy, "#fffefd");
    }
    twinkle(f, 2, 4, 4);
    twinkle(f, 14, 18, 18);
    twinkle(f, 26, 18, 3);
    twinkle(f, 37, 4, 19);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main = new Array(S * S).fill("");
    cur = main;
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!main[i]) continue;
      ctx.fillStyle = main[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sci_planet_saturn_8bit;
}
]);
