window.pixelBatch("9621-8bit",[
function(){
const dev_usb_cable_8bit = (() => {
  // USB充電ケーブル　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { W: "#ffffff", w: "#c3cbe4", g: "#8c95ba", T: "#f2f6ff", M: "#a3aec9", m: "#555d80", B: "#2477f2", b: "#1647a8", C: "#74d8ff", H: "#dde3f6", q: "#3b3356" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  const coil = [
    ".....WWWWWWWW.....",
    "..WWWggggggggWWW..",
    ".WWggWWWWWWWWggWW.",
    "WWgWWW......WWWgWw",
    "WWgW..........WgWw",
    "WWgW..........WgWw",
    "wWgWWW......WWWgww",
    ".wWggWWWWWWWWggww.",
    "..wWWggggggggwww..",
    ".....wwwwwwww....."
  ];
  const cableTop = [[4, 8], [4, 7], [4, 6], [4, 5], [5, 4], [6, 4], [7, 4], [8, 4]];
  const cableEnd = [[20, 14], [20, 15], [20, 16], [20, 17], [20, 18], [19, 19], [18, 19], [17, 19], [16, 19], [15, 19]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const g = layer();
    art(g, 3, 7, coil);
    cableTop.concat(cableEnd).forEach(([x, y]) => put(g, x, y, PAL.W));
    art(g, 9, 3, ["WWWW", "HHHH", "wwww"]);
    art(g, 13, 3, ["mTTT.", "mqqqM", "mMMM."]);
    art(g, 11, 18, ["WWWW", "HHHH", "wwww"]);
    art(g, 6, 18, [".TTTm", "Mqqqm", ".MMMm"]);
    art(g, 11, 7, ["CB", "BB", "Bb"]);
    // 巻きの溝を走る通電の光
    const a = f * Math.PI / 24;
    for (let k = 0; k < 3; k++) {
      const x = Math.round(11.5 + 8 * Math.cos(a - k * 0.22));
      const y = Math.round(11.5 + 3.6 * Math.sin(a - k * 0.22));
      if (g[y * S + x] === PAL.g) put(g, x, y, k ? PAL.B : PAL.C);
    }
    // ケーブルを端子へ向かう光
    const p = Math.floor(f / 2) % 12;
    const t = cableTop[p], u = cableEnd[p];
    if (t) put(g, t[0], t[1], PAL.C);
    if (u) put(g, u[0], u[1], PAL.C);
    stamp(g);
    // 端子先からすっと流れる光粒
    [[0, 3], [6, 5]].forEach(([off, y]) => {
      const x = 19 + Math.floor(((f + off) % 12) / 4);
      put(screen, x, y, PAL.B);
      if (x > 19) put(screen, x - 1, y, PAL.C);
    });
    [[3, 18], [9, 20]].forEach(([off, y]) => {
      const x = 4 - Math.floor(((f + off) % 12) / 4);
      put(screen, x, y, PAL.B);
      if (x < 4) put(screen, x + 1, y, PAL.C);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_usb_cable_8bit;
},
function(){
const dev_micro_sd_card_8bit = (() => {
  // microSDカード　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { D: "#453c60", h: "#75699a", s: "#322a48", G: "#ffc52e", g: "#ffeb9c", q: "#241d38", R: "#ee3442", r: "#a3182f" };
  const SHINE = { "#453c60": "#8b80b4", "#75699a": "#c9c0ee", "#322a48": "#6c6292", "#ee3442": "#ff8f8c", "#a3182f": "#e0525c", "#241d38": "#5a5078", "#ffc52e": "#fff6c8", "#ffeb9c": "#ffffff" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }
  function sparkle(x, y, p) {
    if (p < 0 || p >= 12) return;
    put(screen, x, y, "#fff6c8");
    if (p >= 2 && p < 10) {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => put(screen, x + dx, y + dy, "#f0a10c"));
    }
    if (p >= 4 && p < 8) put(screen, x, y, "#ffffff");
  }

  const card = [
    ".hhhhhhhhh....",
    "hDDDDDDDDDD...",
    "hDgqgqgqgqDD..",
    "hDGqGqGqGqDDs.",
    "hDGqGqGqGqDDs.",
    "hDGqGqGqGqDs..",
    "hDDDDDDDDDDs..",
    "hDDDDDDDDDDDs.",
    "hDDDDDDDDDDDDs",
    "hDDDDDDDDDRRRs",
    "hDDDDDDDRRRRRs",
    "hDDDDDRRRRRrrs",
    "hDDDRRRRRrrDDs",
    "hDRRRRRrrDDrrs",
    "hDRRRrrDDrrDDs",
    "hDrrDDDrrDDDDs",
    "hDDDDDDDDDDDDs",
    ".sssssssssssss"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const g = layer();
    art(g, 5, 3, card);
    // 表面を斜めに走る光の帯
    const pos = f * 2 + 2;
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      const d = (i % S) + Math.floor(i / S) - pos;
      if (d >= 0 && d < 3) g[i] = SHINE[g[i]] || g[i];
    }
    stamp(g);
    sparkle(20, 5, f - 16);
    sparkle(3, 18, f - 30);
    sparkle(20, 19, (f + 8) % N);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_micro_sd_card_8bit;
},
function(){
const dev_wireless_keyboard_8bit = (() => {
  // 白い薄型キーボード　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function box(g, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c);
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  // [x, y, 幅]
  const keys = [
    [3, 8, 2], [6, 8, 2], [9, 8, 2], [12, 8, 2], [15, 8, 2], [18, 8, 2],
    [3, 11, 2], [6, 11, 2], [9, 11, 2], [12, 11, 2], [15, 11, 5],
    [3, 14, 2], [6, 14, 2], [9, 14, 8], [18, 14, 2]
  ];
  const taps = [2, 7, 4, 13, 9, 0];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const g = layer();
    box(g, 3, 7, 17, 1, "#e3e8fa");
    box(g, 2, 8, 19, 9, "#929cc4");
    box(g, 2, 17, 19, 1, "#c9d0ea");
    box(g, 2, 18, 19, 1, "#68709a");
    const hit = taps[Math.floor(f / 8)], p = f % 8;
    keys.forEach(([x, y, w], n) => {
      if (n === hit && p < 5) {
        box(g, x, y + 1, w, 1, p < 3 ? "#1fb4ff" : "#8fdcff");
        if (p < 3) box(g, x, y, w, 1, "#5f6893");
      } else {
        box(g, x, y, w, 1, "#ffffff");
        box(g, x, y + 1, w, 1, "#dbe1f6");
      }
    });
    put(g, 19, 7, f % 24 < 12 ? "#22c96a" : "#8cf0b4");
    stamp(g);
    // 打鍵に合わせて上へ跳ねる光
    const [kx, , kw] = keys[hit];
    const cx = kx + Math.floor(kw / 2);
    if (p < 6) {
      const y = 5 - Math.floor(p / 2);
      put(screen, cx, y, "#1686e8");
      put(screen, cx - 2, y + 1, "#4cc8ff");
      put(screen, cx + 2, y + 1, "#4cc8ff");
      if (p < 3) put(screen, cx, y + 1, "#4cc8ff");
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_wireless_keyboard_8bit;
},
function(){
const dev_drawing_tablet_8bit = (() => {
  // ペンタブレット板　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { H: "#8d89b8", F: "#4c4870", A: "#2c2848", a: "#3b3760", b: "#a5a1cc", d: "#35314f", e: "#706c99" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  const board = [
    ".HHHHHHHHHHHHHHHH.",
    "HFFFFFFFFFFFFFFFFd",
    "HFFFaaaaaaaaaaaaFd",
    "HbFFaAAAAAAAAAAAFd",
    "HFFFaAAAAAAAAAAAFd",
    "HbFFaAAAAAAAAAAAFd",
    "HFFFaAAAAAAAAAAAFd",
    "HbFFaAAAAAAAAAAAFd",
    "HFFFaAAAAAAAAAAAFd",
    "HFFFaAAAAAAAAAAAFd",
    "HFFFFFFFFFFFFFFFFd",
    "eeeeeeeeeeeeeeeeee",
    ".dddddddddddddddd."
  ];
  const stroke = [[6, 15], [7, 14], [8, 13], [9, 13], [10, 14], [11, 15], [12, 14]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const g = layer();
    art(g, 2, 8, board);
    let tx, ty, first = 0, last;
    if (f < 24) {
      last = Math.min(6, Math.floor(f * 7 / 22));
      [tx, ty] = stroke[last];
    } else {
      const q = (f - 24) / 24;
      first = Math.floor(q * 9);
      last = 6;
      tx = Math.round(12 - 6 * q);
      ty = Math.round(14 + q - Math.sin(q * Math.PI) * 2.4);
    }
    for (let n = first; n <= last; n++) put(g, stroke[n][0], stroke[n][1], n === last ? "#d2f6ff" : "#36bcff");
    // 脈打つ青い動作ランプ
    const glow = Math.floor((f % 24) / 4);
    const led = ["#1b6fd0", "#2d9cf2", "#62d4ff", "#c9f4ff", "#62d4ff", "#2d9cf2"][glow];
    put(g, 3, 18, led);
    put(g, 4, 18, led);
    if (glow >= 2 && glow <= 4) {
      put(g, 3, 17, "#2c5f9e");
      put(g, 4, 17, "#2c5f9e");
    }
    stamp(g);
    // デジタルペン
    const pen = layer();
    const body = [["#ffffff", ""], ["#c9c6ec", "#7b77a4"], ["#a19cca", "#453e64"], ["#a19cca", "#453e64"], ["#50d0ff", "#1f86d8"], ["#a19cca", "#453e64"], ["#a19cca", "#453e64"], ["#eceef9", "#8d93b4"]];
    body.forEach(([a, b], i) => {
      put(pen, tx + i, ty - i, a);
      put(pen, tx + i + 1, ty - i, b);
    });
    stamp(pen);
    if (f < 22 && f % 4 < 2) put(screen, tx - 2, ty - 1, "#9ce6ff");

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_drawing_tablet_8bit;
},
function(){
const dev_smart_ring_8bit = (() => {
  // スマートリング　12fps・48コマ
  const S = 24, N = 48, K = "#1d1124";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const g = layer();
    const t = f * Math.PI / 24;
    const tilt = Math.sin(t) * 0.14;
    const cx = 11.5, cy = 12.5, rx = 9.2, irx = 6.6, half = 2;
    const ry = 5.9 + Math.cos(t) * 0.45, iry = ry - 1.7;
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const inside = (u, v, a, b) => (u * u) / (a * a) + (v * v) / (b * b) <= 1;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * cos + dy * sin, v = -dx * sin + dy * cos;
        if (Math.abs(u) > rx) continue;
        if (Math.abs(v) > half + ry * Math.sqrt(1 - (u * u) / (rx * rx))) continue;
        if (inside(u, v + half, irx, iry)) {
          // 穴の奥に見える内側の壁
          if (!inside(u, v - half, irx, iry)) put(g, x, y, v < -2.4 ? "#2b2342" : "#3d3459");
          continue;
        }
        if (inside(u, v + half, rx, ry)) {
          const lit = -u / rx - (v + half) / ry;
          put(g, x, y, lit > 0.95 ? "#e4dffa" : lit > 0.35 ? "#a59dc8" : lit > -0.7 ? "#77709c" : "#5d567f");
        } else {
          put(g, x, y, u < -rx * 0.6 ? "#6d6692" : u < rx * 0.1 ? "#4b4469" : u < rx * 0.62 ? "#383152" : "#62597f");
        }
      }
    }
    const spot = (u, v) => [Math.round(cx + u * cos - v * sin), Math.round(cy + u * sin + v * cos)];
    // 内側の緑センサーが脈打つ
    const beat = 0.5 - 0.5 * Math.cos((f % 24) * Math.PI / 12);
    const green = beat < 0.3 ? "#1fa764" : beat < 0.7 ? "#35ee8e" : "#c4ffdc";
    [-3.2, 0, 3.2].forEach((u, n) => {
      const top = -half - iry * Math.sqrt(1 - (u * u) / (irx * irx));
      const [x, y] = spot(u, top + 1.4);
      if (beat > 0.6) {
        [[-1, 0], [1, 0], [0, 1]].forEach(([i, j]) => {
          const c = g[(y + j) * S + x + i];
          if (c === "#2b2342" || c === "#3d3459") put(g, x + i, y + j, "#1d6b50");
        });
      }
      put(g, x, y, green);
      if (n === 1) put(g, x, y + 1, beat < 0.5 ? "#1d6b50" : "#35ee8e");
    });
    // 縁を回る艶
    const a = t + Math.PI;
    for (let k = 0; k < 3; k++) {
      const [x, y] = spot((rx - 1) * Math.cos(a - k * 0.2), -half + (ry - 0.8) * Math.sin(a - k * 0.2));
      if (g[y * S + x]) put(g, x, y, k ? "#cfc8ee" : "#ffffff");
    }
    stamp(g);
    if (beat > 0.75) {
      put(screen, 11, 3, "#2fd67f");
      put(screen, 7, 4, "#2fd67f");
      put(screen, 16, 4, "#2fd67f");
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_smart_ring_8bit;
},
function(){
const dev_car_camera_8bit = (() => {
  // 車載カメラ　12fps・48コマ
  const S = 24, N = 48, K = "#1d1124";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { H: "#948cb8", B: "#4a4366", d: "#332c4b", G: "#8a86a8", g: "#55506f" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  const body = [
    ".HHHHHHHHHHHHHHHH.",
    "HBBBBBBBBBBBBBBBBd",
    "HBBBBBBBBBBBBBBBBd",
    "HBBBBBBBBBBBBBBBBd",
    "HBBBBBBBBBBBBBBBBd",
    "HBBBBBBBBBBBBBBBBd",
    "HddddBBBBBBBBBBBBd",
    "HBBBBBBBBBBBBBBBBd",
    "HddddBBBBBBBBBBBBd",
    "HBBBBBBBBBBBBBBBBd",
    "HddddBBBBBBBBBBBBd",
    "HBBBBBBBBBBBBBBBBd",
    ".dddddddddddddddd."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const mount = layer();
    art(mount, 8, 2, [".HHHHHH.", "GGGGGggg", "..GGgg..", "..ggdd..", "..GGgg.."]);
    stamp(mount);
    const g = layer();
    art(g, 3, 7, body);
    // 広角レンズ
    for (let y = 7; y <= 19; y++) {
      for (let x = 7; x <= 20; x++) {
        const dx = x - 13.5, dy = y - 13, d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        let c;
        if (d > 4.3) c = dx + dy < 0 ? "#dfe2f4" : "#8288ac";
        else if (d > 3.3) c = "#171230";
        else if (d > 1.4) c = dx + dy < -0.5 ? "#4b7df0" : "#263f9e";
        else c = "#10143a";
        put(g, x, y, c);
      }
    }
    // 揺れるレンズの映り込み
    const a = -2.35 + Math.sin(f * Math.PI / 24) * 0.75;
    const gx = Math.round(13.5 + Math.cos(a) * 2.2), gy = Math.round(13 + Math.sin(a) * 2.2);
    put(g, gx, gy, "#ffffff");
    put(g, gx + 1, gy, "#b9dcff");
    put(g, 15, 15, "#7fb4ff");
    if (f >= 10 && f < 20) {
      const r = f >= 13 && f < 17 ? 2 : 1;
      for (let k = 1; k <= r; k++) {
        [[k, 0], [-k, 0], [0, k], [0, -k]].forEach(([i, j]) => put(g, gx + i, gy + j, k === 1 ? "#d9efff" : "#8fc2ff"));
      }
      put(g, gx, gy, "#ffffff");
    }
    // 点滅する録画ランプ
    const p = f % 24;
    const on = p < 12;
    const red = !on ? "#64182a" : p === 0 || p === 11 ? "#c02234" : "#ff3540";
    put(g, 5, 9, on ? "#ffc4c0" : "#8c2c40");
    put(g, 6, 9, red);
    put(g, 5, 10, red);
    put(g, 6, 10, red);
    if (on && p > 0 && p < 11) {
      [[4, 9], [4, 10], [7, 9], [7, 10], [5, 8], [6, 8], [5, 11], [6, 11]].forEach(([x, y]) => put(g, x, y, "#8a2540"));
    }
    stamp(g);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_car_camera_8bit;
},
function(){
const dev_vr_headset_white_8bit = (() => {
  // 白いVRゴーグル　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { W: "#ffffff", w: "#c6cce6", s: "#939abd", g: "#8087ad", V: "#201a3a" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  const set = [
    "......ggggggg......",
    "....gggwwwwwggg....",
    "...gg.........gg...",
    "...gWWWWWWWWWWWg...",
    "..WWWWWWWWWWWWWWW..",
    ".WWVVVVVVVVVVVVVWW.",
    "gWVVVVVVVVVVVVVVVWg",
    "gWVVVVVVVVVVVVVVVWg",
    "gWVVVVVVVVVVVVVVVWg",
    "gWVVVVVVVVVVVVVVVwg",
    "gwWVVVVVVVVVVVVVwwg",
    ".wWWVVVVWWWVVVVWww.",
    "..wwwwwww.wwwwwww..",
    "...sssss...sssss..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const g = layer();
    const t = f * Math.PI / 24;
    const bob = Math.round(Math.sin(t * 2 + 0.4) * 0.7);
    const top = 4 + bob;
    art(g, 2, top, set);
    // バイザーの反射
    [[5, 6], [6, 6], [7, 6], [4, 7], [5, 7], [4, 8]].forEach(([x, y]) => put(g, x, top + y - 1, "#564e8a"));
    // 左右へ走る青い発光ライン
    const head = 11 + Math.round(Math.sin(t) * 6);
    const y = top + 8;
    for (let x = 4; x <= 18; x++) {
      const d = Math.abs(x - head);
      put(g, x, y, d === 0 ? "#ffffff" : d === 1 ? "#8ff0ff" : d <= 3 ? "#30a8ff" : "#24509c");
      if (d <= 1) {
        put(g, x, y - 1, d === 0 ? "#57c8ff" : "#2b62b8");
        put(g, x, y + 1, d === 0 ? "#57c8ff" : "#2b62b8");
      }
    }
    put(g, 16, top + 4, f % 24 < 12 ? "#2f9bff" : "#9fe0ff");
    stamp(g);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_vr_headset_white_8bit;
},
function(){
const dev_cord_reel_8bit = (() => {
  // 黄色い延長コード巻　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { c: "#fffaf0", k: "#4a3b5c", M: "#a9a3c8", m: "#696287", P: "#453d5e", p: "#7b7398" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const t = f * Math.PI / 24;
    const sway = Math.sin(t);
    const reel = layer();
    const shift = y => Math.round(sway * (20 - y) / 17);
    const dot = (x, y, c) => put(reel, x + shift(y), y, c);
    for (let y = 2; y <= 19; y++) {
      for (let x = 3; x <= 19; x++) {
        const dx = x - 11, dy = y - 10.5, d = Math.hypot(dx, dy);
        if (d > 8.2) continue;
        let c;
        if (d > 6.5) c = dx + dy < -5 ? "#fff29a" : dx + dy > 5 ? "#d48d00" : "#ffc81c";
        else if (d > 4.6) {
          // 巻かれた黒コード（斜めの巻き目）
          const turn = Math.floor((Math.atan2(dy, dx) + Math.PI) * 3.2 + d) % 3;
          c = turn === 0 ? "#6f6692" : "#2c2340";
        }
        else c = dx + dy < -3 ? "#fff083" : dx + dy > 4 ? "#eba900" : "#ffd631";
        dot(x, y, c);
      }
    }
    // 三つのコンセント口
    [[10, 6], [7, 11], [13, 11]].forEach(([x, y]) => {
      ["ccc", "kck", "ccc"].forEach((row, j) => {
        for (let i = 0; i < 3; i++) dot(x + i, y + j, PAL[row[i]]);
      });
    });
    // 通電ランプ
    const glow = 0.5 - 0.5 * Math.cos(t * 2);
    const lamp = glow < 0.3 ? "#1f9e50" : glow < 0.7 ? "#3ce874" : "#d2ffe0";
    dot(11, 10, lamp);
    dot(11, 9, glow > 0.5 ? "#8fe05a" : "#d9a400");
    dot(10, 10, glow > 0.5 ? "#8fe05a" : "#d9a400");
    dot(12, 10, glow > 0.5 ? "#8fe05a" : "#d9a400");
    // 縁を回る艶
    const a = t + Math.PI;
    dot(Math.round(11 + Math.cos(a) * 7.3), Math.round(10.5 + Math.sin(a) * 7.3), "#ffffff");
    dot(Math.round(11 + Math.cos(a - 0.22) * 7.3), Math.round(10.5 + Math.sin(a - 0.22) * 7.3), "#fffbd0");
    stamp(reel);
    const stand = layer();
    art(stand, 4, 19, ["..MMMMMMMMMMM..", "mmmmmmmmmmmmmmm"]);
    put(stand, 18, 15, PAL.P);
    put(stand, 19, 16, PAL.P);
    put(stand, 20, 17, PAL.P);
    art(stand, 19, 18, ["pp", "PP", "MM"]);
    stamp(stand);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_cord_reel_8bit;
},
function(){
const street_telephone_pole_8bit = (() => {
  // 電柱と電線　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { W: "#ffffff", w: "#b7bfdc", A: "#9a9eb8", a: "#62667f", H: "#938eb4", B: "#48425f", D: "#6a648a", d: "#322c46", b: "#8a5238", c: "#f6dfb6", e: "#251728", o: "#ffae1f" };
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(g, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(g, x + i, y + j, PAL[row[i]]);
    });
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }

  const sag = [0, 0, 1, 1, 2, 2, 1, 0];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const t = f * Math.PI / 24;
    const sway = Math.round(Math.sin(t) * 0.7);
    // 左右へたるむ二本の電線
    sag.forEach((s, i) => {
      const dip = i > 1 && i < 7 ? sway : 0;
      put(screen, 2 + i, 8 + Math.min(s, 1), K);
      put(screen, 21 - i, 8 + Math.min(s, 1), K);
      put(screen, 2 + i, 13 + s + dip, K);
      put(screen, 21 - i, 13 + s - dip, K);
    });
    const g = layer();
    // 腕金と碍子
    art(g, 3, 4, ["AAAAAAAAAAAAAAAAA", "aaaaaaaaaaaaaaaaa"]);
    [3, 18].forEach(x => art(g, x, 2, ["WW", "Ww"]));
    // 電柱
    for (let y = 2; y <= 20; y++) {
      ["#e0e3ee", "#babdce", "#8f93a8"].forEach((c, i) => put(g, 10 + i, y, c));
    }
    for (let y = 17; y <= 19; y++) {
      for (let x = 10; x <= 12; x++) put(g, x, y, (x + y) % 4 < 2 ? "#ffc71e" : "#38304a");
    }
    art(g, 8, 20, ["AAAaaaa"]);
    stamp(g);
    // 黒い変圧器
    const box = layer();
    art(box, 13, 11, [
      "a..WW..",
      "aHHHHHH",
      "aHBBBBd",
      ".HDBDBd",
      ".HDBDBd",
      ".BBBBBd",
      "..dddd."
    ]);
    stamp(box);
    // 電線に止まる小鳥
    const hop = f % 24 >= 9 && f % 24 < 13 ? -1 : 0;
    const bird = layer();
    art(bird, 3, 10 + hop, ["..bbb.", "..bWbo", ".bbccc", "bbbcc."]);
    put(bird, 3, f % 16 < 8 ? 11 + hop : 12 + hop, PAL.b);
    put(bird, 2, f % 16 < 8 ? 10 + hop : 12 + hop, PAL.b);
    if (f % 48 >= 36 && f % 48 < 39) put(bird, 6, 11 + hop, PAL.b);
    put(bird, 8, 11 + hop, PAL.o);
    stamp(bird);
    put(screen, 5, 14 + hop, "#ffae1f");
    put(screen, 7, 14 + hop, "#ffae1f");
    // 碍子と小鳥のきらめき
    const p = f % 24;
    const [sx, sy] = f < 24 ? [6, 2] : [16, 2];
    if (p >= 4 && p < 16) {
      put(screen, sx, sy, "#ffe45c");
      if (p >= 7 && p < 13) {
        put(screen, sx - 1, sy, "#f2a30f");
        put(screen, sx + 1, sy, "#f2a30f");
        put(screen, sx, sy - 1, "#f2a30f");
        put(screen, sx, sy + 1, "#ffffff");
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_telephone_pole_8bit;
},
function(){
const street_rail_crossing_8bit = (() => {
  // 踏切の警報機　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const Y = "#ffd021", y = "#e09a00", D = "#3a3150";
  let screen = [];

  const layer = () => new Array(S * S).fill("");
  function put(g, px, py, c) {
    if (c && px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
  }
  function stamp(g) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) screen[i] = g[i];
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) screen[i] = K;
    }
  }
  function lamp(x0, level) {
    const g = layer();
    const body = ["#5a1828", "#b81c30", "#ff2f3c"][level];
    const shine = ["#8a3446", "#ee6470", "#ffd8d0"][level];
    [".ddd.", "dLHLd", "dHLLd", "dLLLd", ".ddd."].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = { d: "#453c60", L: body, H: shine }[row[i]];
        put(g, x0 + i, 11 + j, c);
      }
    });
    stamp(g);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    screen = layer();
    const left = f < 12;
    const p = f % 12;
    const lit = p === 0 || p === 11 ? 1 : 2;
    const pole = layer();
    for (let py = 7; py <= 19; py++) {
      put(pole, 10, py, "#b4b7ca");
      put(pole, 11, py, "#9396ac");
      put(pole, 12, py, "#777a92");
      put(pole, 13, py, "#5b5e76");
    }
    for (let x = 7; x <= 16; x++) {
      put(pole, x, 13, "#777a92");
      put(pole, x, 20, x < 12 ? "#9a9eb3" : "#6e7188");
    }
    stamp(pole);
    // 黄黒のX字標識
    const sign = layer();
    for (let row = 0; row < 8; row++) {
      const x = 5 + Math.round(row * 12 / 7);
      [x, 22 - x].forEach(px => {
        put(sign, px, 2 + row, Y);
        put(sign, px + 1, 2 + row, y);
      });
    }
    [[11, 5], [12, 5], [11, 6], [12, 6]].forEach(([x, py]) => put(sign, x, py, D));
    stamp(sign);
    lamp(5, left ? lit : 0);
    lamp(14, left ? 0 : lit);
    // 遮断棒
    const arm = layer();
    for (let x = 3; x <= 20; x++) {
      put(arm, x, 17, (x + 17) % 4 < 2 ? Y : D);
      put(arm, x, 18, (x + 18) % 4 < 2 ? y : "#2a2240");
    }
    for (let py = 16; py <= 19; py++) {
      put(arm, 19, py, "#c9cce0");
      put(arm, 20, py, "#80849e");
    }
    put(arm, 3, 17, "#ff3b46");
    stamp(arm);
    // 点灯側へ広がるカンカンの合図
    const x = left ? 2 : 21;
    if (p < 8) {
      put(screen, x, 13, "#ff3b30");
      if (p >= 2) {
        put(screen, x, 11, "#ff9f1c");
        put(screen, x, 15, "#ff9f1c");
      }
      if (p >= 4) {
        put(screen, left ? 3 : 20, 10, "#ffd021");
        put(screen, left ? 3 : 20, 16, "#ffd021");
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!screen[i]) continue;
      ctx.fillStyle = screen[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_rail_crossing_8bit;
}
]);
