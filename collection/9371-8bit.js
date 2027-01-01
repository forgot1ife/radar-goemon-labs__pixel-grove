window.pixelBatch("9371-8bit",[
function(){
const toy_yoyo_red_8bit = (() => {
  // 赤いヨーヨー 12fps・36コマ
  const S = 24, N = 36;
  const K = "#29131c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#ff9b8f",
    B: "#ff4d54",
    R: "#dc202c",
    r: "#961424",
    d: "#640d1a",
    W: "#ffffff",
    L: "#c8d8ee"
  };

  // くっきり五芒星に見える7x7ドットパターン
  const starA = [
    "...W...",
    "...W...",
    "WWWWWWW",
    ".WWWWW.",
    ".WW.WW.",
    "W.....W"
  ];

  const starB = [
    "..W.W..",
    "...W...",
    ".WWWWW.",
    "WWWWWWW",
    ".WW.WW.",
    "..W.W.."
  ];

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function flush(g, fx) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");

    // 指の輪と白紐
    put(g, 11, 3, PAL.W);
    put(g, 12, 3, PAL.L);
    put(g, 10, 4, PAL.W);
    put(g, 13, 4, PAL.L);
    put(g, 11, 5, PAL.W);
    put(g, 12, 5, PAL.L);

    const ph = t / N * Math.PI * 2;
    const cy = Math.round(13 + (1 - Math.cos(ph)) * 1.4);
    const cx = 11;

    for (let y = 6; y <= cy - 6; y++) {
      put(g, 11, y, y % 2 === 0 ? PAL.W : PAL.L);
    }

    // 奥側の厚み
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 7; dx++) {
        const d2 = (dx - 1) * (dx - 1) + dy * dy;
        if (d2 <= 36 && d2 >= 24) put(g, cx + dx, cy + dy, dy > 1 ? PAL.d : PAL.r);
      }
    }

    // 赤い丸いボディ（直径12px）
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 34) continue;
        let col = PAL.R;
        if (dx + dy < -5) col = PAL.h;
        else if (dx + dy < -1) col = PAL.B;
        else if (dx + dy > 5) col = PAL.r;
        put(g, cx + dx, cy + dy, col);
      }
    }

    // 白い星模様（上下運動に合わせてきらめき切り替わり）
    const star = Math.floor(t / 6) % 2 === 0 ? starA : starB;
    for (let j = 0; j < star.length; j++) {
      for (let i = 0; i < star[j].length; i++) {
        if (star[j][i] === "W") put(g, cx - 3 + i, cy - 3 + j, PAL.W);
      }
    }

    const fx = [];
    if (t >= 6 && t <= 16) {
      fx.push([3, cy - 2, "#ff9b8f"], [3, cy - 1, "#ffffff"], [20, cy - 1, "#ffffff"]);
    } else if (t >= 20 && t <= 30) {
      fx.push([3, cy + 1, "#ffffff"], [20, cy + 2, "#ff9b8f"], [20, cy + 1, "#ffffff"]);
    }

    flush(g, fx);
    return canvas;
  };
})();
return toy_yoyo_red_8bit;
},
function(){
const toy_kendama_wood_8bit = (() => {
  // 赤いけん玉 12fps・40コマ
  const S = 24, N = 40;
  const K = "#2a1912";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    L: "#f0c489",
    W: "#cf9455",
    D: "#965e30",
    S: "#f7f0e6",
    h: "#ff8c85",
    B: "#ff4248",
    R: "#d91f2e",
    r: "#8c1322",
    G: "#ffffff"
  };

  const ken = [
    "....LW....",
    "....LW....",
    "....LW....",
    "...LLWD...",
    "LLWLLLLWLL",
    "LWWLLWWLWD",
    ".DDLWWDLD.",
    "...LWWd...",
    "...LWWd...",
    "...LWWd...",
    "...LWWd...",
    "...LWWd...",
    "..LLWWD...",
    "..LLWWD...",
    "..LLWWDD..",
    "..DDWWDD..",
    "...DDDD..."
  ];

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function plotCurve(g, x0, y0, cx, cy, x1, y1, c) {
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const mu = 1 - u;
      const x = mu * mu * x0 + 2 * mu * u * cx + u * u * x1;
      const y = mu * mu * y0 + 2 * mu * u * cy + u * u * y1;
      put(g, x, y, c);
    }
  }

  function drawBall(g, cx, cy) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy > 10) continue;
        let col = PAL.R;
        if (dx <= -1 && dy <= -1) col = PAL.h;
        else if (dx <= 0 && dy <= 0) col = PAL.B;
        else if (dx + dy >= 3) col = PAL.r;
        put(g, cx + dx, cy + dy, col);
      }
    }
    put(g, cx - 1, cy - 1, PAL.G);
  }

  function flush(g, fx) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");

    // 赤い玉がぶら下がりからひょいっと左の皿へ乗る
    let bx = 5, by = 16;
    if (t < 10) {
      bx = 5;
      by = 16 + Math.round(Math.sin(t / 10 * Math.PI) * 1);
    } else if (t < 20) {
      const u = (t - 10) / 10;
      bx = Math.round(5 + u * 5);
      by = Math.round(16 - Math.sin(u * Math.PI * 0.65) * 11 - u * 1);
      if (by < 5) by = 5;
    } else if (t < 30) {
      bx = 10;
      by = 5;
    } else {
      const u = (t - 30) / 10;
      bx = Math.round(10 - u * 5);
      by = Math.round(5 + u * 11 - Math.sin(u * Math.PI) * 3);
    }

    // 白い紐（本体中央と玉を結ぶ）
    const ax = 13, ay = 10;
    const ctrlX = bx < 7 ? 7 : 6;
    const ctrlY = bx < 7 ? 13 : Math.max(ay + 5, by + 7);
    plotCurve(g, ax, ay, ctrlX, ctrlY, bx, by, PAL.S);

    // 木製けん玉本体
    for (let j = 0; j < ken.length; j++) {
      for (let i = 0; i < ken[j].length; i++) {
        const ch = ken[j][i];
        if (ch === ".") continue;
        put(g, 10 + i, 4 + j, PAL[ch === "d" ? "D" : ch]);
      }
    }

    // 艶やかな赤い玉
    drawBall(g, bx, by);

    // 皿に乗ったときの小さなきらめき
    const fx = [];
    if (t >= 21 && t <= 27) {
      fx.push([6, 3, "#ffffff"]);
      if (t >= 22 && t <= 26) fx.push([5, 3, "#ffe89e"], [7, 3, "#ffe89e"], [6, 2, "#ffe89e"], [6, 4, "#ffe89e"]);
    }

    flush(g, fx);
    return canvas;
  };
})();
return toy_kendama_wood_8bit;
},
function(){
const toy_toy_drum_8bit = (() => {
  // おもちゃの太鼓 12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#fffaf0",
    L: "#d8dce8",
    s: "#b8c8df",
    g: "#7e90ad",
    h: "#ff7272",
    R: "#e82a38",
    r: "#9e1626",
    Y: "#ffd438",
    O: "#f09a1e"
  };

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function plotLine(g, x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      put(g, x0 + (x1 - x0) * s / steps, y0 + (y1 - y0) * s / steps, c);
    }
  }

  function drawStick(g, x0, y0, x1, y1) {
    plotLine(g, x0, y0, x1, y1, PAL.R);
    plotLine(g, x0, y0 + 1, x1, y1 + 1, PAL.r);
    // 丸い白いバチ先
    put(g, x1, y1, PAL.W);
    put(g, x1 + 1, y1, PAL.W);
    put(g, x1, y1 + 1, PAL.L);
    put(g, x1 + 1, y1 + 1, PAL.W);
  }

  function flush(g, fx) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");

    const lHit = t >= 4 && t <= 6;
    const rHit = t >= 16 && t <= 18;
    const press = (lHit || rHit) ? 1 : 0;

    // ドラム本体
    const topY = 10 + press;
    for (let y = topY; y <= 20; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - 11.5;
        if (y === topY && Math.abs(dx) > 5.5) continue;
        if (y === 20 && Math.abs(dx) > 6.5) continue;

        if (y <= topY + 2) {
          const rim = y === topY + 2 || Math.abs(dx) >= 7;
          put(g, x, y, rim ? PAL.s : (y === topY ? PAL.W : PAL.L));
        } else if (y === 19 || y === 20) {
          put(g, x, y, dx > 3 ? PAL.g : PAL.s);
        } else {
          // はっきり見える赤と黄のギザギザ模様
          const zig = Math.abs(((x - 4) % 4) - 2);
          const relY = y - (topY + 3);
          let col = relY === zig || relY === zig + 1 ? PAL.Y : PAL.R;
          if (x >= 17) col = col === PAL.R ? PAL.r : PAL.O;
          if (x <= 6 && col === PAL.R) col = PAL.h;
          put(g, x, y, col);
        }
      }
    }

    // 交互にトントン叩く二本の赤いバチ
    const lTipY = lHit ? 9 : Math.round(6 + Math.sin(t / 12 * Math.PI) * 1.4);
    const rTipY = rHit ? 9 : Math.round(6 + Math.sin((t + 12) / 12 * Math.PI) * 1.4);
    drawStick(g, 3, lHit ? 4 : 3, 8, lTipY);
    drawStick(g, 20, rHit ? 4 : 3, 14, rTipY);

    const fx = [];
    if (lHit) fx.push([6, 8, "#ffffff"], [7, 7, "#ffd438"], [5, 7, "#ffd438"]);
    if (rHit) fx.push([17, 8, "#ffffff"], [16, 7, "#ffd438"], [18, 7, "#ffd438"]);

    flush(g, fx);
    return canvas;
  };
})();
return toy_toy_drum_8bit;
},
function(){
const toy_duck_pull_toy_8bit = (() => {
  // 引っ張りアヒル玩具 12fps・24コマ
  const S = 24, N = 24;
  const K = "#2b1a14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#fff08a",
    Y: "#ffd02b",
    G: "#eba118",
    O: "#f26a1f",
    W: "#c78548",
    w: "#8c5228",
    B: "#ff4b4b",
    R: "#d1202e",
    r: "#8f1322",
    C: "#ffe89e",
    K: "#2b1a14"
  };

  const headRows = [
    ".hYY..",
    "hYYKY.",
    "YYYYOO",
    ".YYG.."
  ];

  const bodyRows = [
    "hY......YY..",
    "hYYYYYYYYG..",
    ".YYOOGYYYG..",
    ".YYGGYYYYG..",
    "..GGGGGGGG.."
  ];

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function stamp(g, rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") put(g, ox + i, oy + j, PAL[ch]);
      }
    }
  }

  function drawWheel(g, cx, cy, phase, front) {
    const pts = [
      [0, -1], [1, -1],
      [-1, 0], [0, 0], [1, 0], [2, 0],
      [-1, 1], [0, 1], [1, 1], [2, 1],
      [0, 2], [1, 2]
    ];
    for (const [dx, dy] of pts) {
      let c = front ? PAL.R : PAL.r;
      if (front && dy <= 0 && dx <= 0) c = PAL.B;
      put(g, cx + dx, cy + dy, c);
    }
    const hub = [[0, 0], [1, 0], [1, 1], [0, 1]][phase % 4];
    put(g, cx + hub[0], cy + hub[1], front ? PAL.C : PAL.B);
  }

  function flush(g) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");

    const spin = Math.floor(t / 2);
    const nod = (t >= 4 && t <= 9) || (t >= 16 && t <= 20) ? 1 : 0;
    const stringWave = (t % 12 < 6) ? 0 : 1;

    // 奥の車輪2つ
    drawWheel(g, 6, 17, spin, false);
    drawWheel(g, 13, 17, spin + 1, false);

    // 木の台座と引き紐
    for (let x = 4; x <= 16; x++) {
      put(g, x, 14, PAL.W);
      put(g, x, 15, PAL.w);
    }
    put(g, 17, 15 + stringWave, PAL.R);
    put(g, 18, 16, PAL.B);
    put(g, 19, 16, PAL.R);
    put(g, 20, 15 + stringWave, PAL.B);
    put(g, 21, 15 + stringWave, PAL.R);

    // 黄色いアヒルの体と上下に揺れる首・頭
    stamp(g, bodyRows, 4, 10);
    // 首のつなぎ
    put(g, 12, 9 + nod, PAL.Y);
    put(g, 13, 9 + nod, PAL.Y);
    put(g, 14, 9 + nod, PAL.G);
    stamp(g, headRows, 11, 5 + nod);
    // くちばしの付け根調整
    put(g, 16, 7 + nod, PAL.O);

    // 手前の赤い車輪2つ
    drawWheel(g, 5, 18, spin, true);
    drawWheel(g, 12, 18, spin + 2, true);

    flush(g);
    return canvas;
  };
})();
return toy_duck_pull_toy_8bit;
},
function(){
const toy_bubble_wand_8bit = (() => {
  // しゃぼん玉ステッキ 12fps・36コマ
  const S = 24, N = 36;
  const K = "#2e1836";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#ffb3d6",
    P: "#ff66a8",
    p: "#c43072",
    C: "#7ef2ff",
    I: "#e8faff",
    Y: "#fff285",
    V: "#b49cff",
    M: "#ff9ee6",
    W: "#ffffff"
  };

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function plotLine(g, x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      put(g, x0 + (x1 - x0) * s / steps, y0 + (y1 - y0) * s / steps, c);
    }
  }

  function stampBubbleWithOutline(g, cx, cy, r, phase) {
    const rim = [PAL.C, PAL.M, PAL.Y, PAL.V];
    const pts = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.5) continue;
        const x = cx + dx, y = cy + dy;
        if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
        let col = PAL.I;
        if (d2 >= (r - 1) * (r - 1) + (r > 2 ? 0.5 : 0.3)) {
          const ang = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 4 + phase) % 4;
          col = rim[ang];
        }
        pts.push([x, y, col]);
      }
    }
    const set = new Set(pts.map(([x, y]) => y * S + x));
    for (const [x, y] of pts) {
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx >= 1 && ny >= 1 && nx <= S - 2 && ny <= S - 2 && !set.has(ny * S + nx)) {
          g[ny * S + nx] = K;
        }
      }
    }
    for (const [x, y, col] of pts) g[y * S + x] = col;
    if (r >= 2 && cx - 1 >= 2 && cy - 1 >= 2) g[(cy - 1) * S + (cx - 1)] = PAL.W;
    else if (cx >= 2 && cy >= 2) g[cy * S + cx] = PAL.W;
  }

  function flushWand(g) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    return out;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const wg = new Array(S * S).fill("");
    const wave = Math.round(Math.sin(t / N * Math.PI * 2) * 0.6);

    // 持ち手のピンクステッキ
    plotLine(wg, 3, 20, 7, 14 + wave, PAL.P);
    plotLine(wg, 4, 20, 8, 14 + wave, PAL.p);
    put(wg, 3, 19, PAL.h);

    // 星形の吹きリング（中は澄んだ水色のシャボン膜）
    const sx = 8, sy = 11 + wave;
    const star = [
      [0, -3, "h"],
      [-1, -2, "h"], [0, -2, "P"], [1, -2, "P"],
      [-3, -1, "h"], [-2, -1, "P"], [-1, -1, "C"], [0, -1, "I"], [1, -1, "I"], [2, -1, "P"], [3, -1, "p"],
      [-2, 0, "P"], [-1, 0, "I"], [0, 0, "W"], [1, 0, "C"], [2, 0, "p"],
      [-2, 1, "P"], [-1, 1, "P"], [0, 1, "P"], [1, 1, "p"], [2, 1, "p"],
      [-2, 2, "p"], [2, 2, "p"]
    ];
    for (const [dx, dy, k] of star) put(wg, sx + dx, sy + dy, PAL[k]);

    const g = flushWand(wg);

    // 個別の輪郭でくっきり分かれた虹色のしゃぼん玉たち
    const b1u = ((t + 4) % 36) / 36;
    const b1x = Math.round(14 + Math.sin(b1u * Math.PI) * 3);
    const b1y = Math.round(10 - b1u * 5);
    if (b1u < 0.85) stampBubbleWithOutline(g, b1x, Math.max(5, b1y), 3, Math.floor(t / 4));
    else {
      g[5 * S + 16] = "#ffffff";
      g[5 * S + 18] = "#7ef2ff";
      g[4 * S + 17] = "#ff9ee6";
    }

    const b2u = ((t + 18) % 36) / 36;
    const b2x = Math.round(16 + Math.cos(b2u * Math.PI) * 2);
    const b2y = Math.round(15 - b2u * 4);
    if (b2u < 0.86) stampBubbleWithOutline(g, Math.min(19, b2x), Math.max(12, b2y), 2, Math.floor(t / 4) + 2);
    else {
      g[12 * S + 18] = "#ffffff";
      g[13 * S + 19] = "#fff285";
    }

    const b3u = ((t + 26) % 36) / 36;
    const b3x = Math.round(10 + b3u * 2);
    const b3y = Math.round(5 - Math.sin(b3u * Math.PI) * 2);
    stampBubbleWithOutline(g, b3x, Math.max(4, b3y), 1, Math.floor(t / 3) + 1);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return toy_bubble_wand_8bit;
},
function(){
const toy_paper_airplane_8bit = (() => {
  // 白い紙飛行機 12fps・36コマ
  const S = 24, N = 36;
  const K = "#182440";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    L: "#e2ecfa",
    M: "#a8bfde",
    D: "#718db8",
    h: "#8eeaff",
    B: "#28a2f2",
    b: "#186ed4"
  };

  // 後端にシャープなV字の切り込みを入れて一目で紙飛行機と分かる造形
  const plane = [
    "............W",
    "..........WWW",
    "........WWWLW",
    "......WWWLMLW",
    "....WWWLLMDLW",
    "..WWLLMMMDLLW",
    ".WLL..MDDLLW.",
    "......DDLLW..",
    ".....DDDLW...",
    "......DDW...."
  ];

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function flush(g, sparks) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of sparks) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");
    const ph = t / N * Math.PI * 2;
    const glideY = Math.round(Math.sin(ph) * 1.5);
    const glideX = Math.round(Math.cos(ph) * 0.5);

    // 平行に流れる青い風の軌跡
    for (let k = 0; k < 7; k++) {
      const x1 = 3 + k;
      const y1 = 17 - Math.floor(k * 0.55);
      put(g, x1, y1, ((k + Math.floor(t / 3)) % 3 === 0) ? PAL.h : PAL.B);
    }
    for (let k = 0; k < 5; k++) {
      const x2 = 5 + k;
      const y2 = 20 - Math.floor(k * 0.6);
      put(g, x2, y2, ((k + Math.floor(t / 3)) % 3 === 0) ? PAL.h : PAL.b);
    }

    // 白い紙飛行機
    const ox = 8 + glideX;
    const oy = 5 + glideY;
    for (let j = 0; j < plane.length; j++) {
      for (let i = 0; i < plane[j].length; i++) {
        const ch = plane[j][i];
        if (ch !== ".") put(g, ox + i, oy + j, PAL[ch]);
      }
    }

    const sparks = [];
    if (t >= 8 && t <= 14) sparks.push([21, 4 + glideY, "#ffffff"]);
    if (t >= 20 && t <= 26) sparks.push([3, 14, "#8eeaff"]);

    flush(g, sparks);
    return canvas;
  };
})();
return toy_paper_airplane_8bit;
},
function(){
const play_chess_knight_w_8bit = (() => {
  // 白いナイト駒 12fps・40コマ
  const S = 24, N = 40;
  const K = "#2b211e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    L: "#fcf4e4",
    M: "#e3d2b8",
    D: "#b89f82",
    d: "#876e57",
    K: "#2b211e"
  };

  const head = [
    ".....W.M..",
    "....WWLMD.",
    "...WLLLMDD",
    "..WLLLKMMD",
    ".WLLLLMDDD",
    "WLLMMMD.KD",
    "MMMD......"
  ];

  const neckBase = [
    "......LLMMMD...",
    ".....WLLMMKDD..",
    ".....WLLMMKDD..",
    "....WLLMMMKDD..",
    "....WWLMMMDDd..",
    "...WLLLLMMMDd..",
    "..WWLLLLMMMDD..",
    ".LLLLLLMMMMDDd.",
    "LLLLLLLLMMMDDdd",
    ".DDDDDDDDDDDDd."
  ];

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function flush(g, fx) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");

    const nod = (t >= 10 && t <= 22) ? 1 : 0;
    const nodX = (t >= 12 && t <= 20) ? -1 : 0;
    const sheenY = Math.floor((t % 24) * 0.75) + 3;

    for (let j = 0; j < neckBase.length; j++) {
      for (let i = 0; i < neckBase[j].length; i++) {
        const ch = neckBase[j][i];
        if (ch === ".") continue;
        let col = PAL[ch];
        if (ch === "L" && Math.abs((11 + j) - sheenY) <= 1) col = PAL.W;
        put(g, 4 + i, 11 + j, col);
      }
    }

    for (let j = 0; j < head.length; j++) {
      for (let i = 0; i < head[j].length; i++) {
        const ch = head[j][i];
        if (ch === ".") continue;
        let col = PAL[ch];
        if ((ch === "L" || ch === "M") && Math.abs((3 + j) - sheenY) === 0) col = PAL.W;
        put(g, 6 + i + nodX, 3 + j + nod, col);
      }
    }
    put(g, 11, 9 + nod, PAL.L);
    put(g, 12, 9 + nod, PAL.M);
    put(g, 13, 9 + nod, PAL.M);
    put(g, 14, 9 + nod, PAL.D);
    put(g, 10, 10, PAL.L);
    put(g, 11, 10, PAL.L);
    put(g, 12, 10, PAL.M);
    put(g, 13, 10, PAL.M);
    put(g, 14, 10, PAL.D);

    const fx = [];
    if (t >= 14 && t <= 20) {
      fx.push([5, 5, "#ffffff"]);
      if (t >= 15 && t <= 19) fx.push([4, 5, "#fcf4e4"], [6, 5, "#fcf4e4"], [5, 4, "#fcf4e4"], [5, 6, "#fcf4e4"]);
    }

    flush(g, fx);
    return canvas;
  };
})();
return play_chess_knight_w_8bit;
},
function(){
const play_poker_chips_8bit = (() => {
  // ポーカーチップ束 12fps・36コマ
  const S = 24, N = 36;
  const K = "#1e1b2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#fffbf5",
    s: "#ccd6e6",
    Rh: "#ff5e64",
    R: "#dc2230",
    r: "#8f1324",
    Bh: "#5ca8ff",
    B: "#206de0",
    b: "#14408f",
    Gh: "#5ce07f",
    G: "#1ca84a",
    g: "#126b32"
  };

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function drawChipSide(g, cx, y, main, dark, hi, notchShift) {
    for (let dx = -4; dx <= 4; dx++) {
      let c = dx > 2 ? dark : dx < -2 ? hi : main;
      if (((dx + 4 + notchShift) % 4) === 1 && Math.abs(dx) <= 3) c = PAL.W;
      put(g, cx + dx, y, c);
      put(g, cx + dx, y + 1, c === PAL.W ? PAL.s : dark);
    }
  }

  function drawChipTop(g, cx, cy, main, hi, dark, spin) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if ((dx * dx) / 17 + (dy * dy) / 5 > 1.05) continue;
        const edge = Math.abs(dx) >= 3 || Math.abs(dy) === 2;
        if (edge) {
          const stripe = ((dx + dy + spin + 10) % 4) === 0;
          put(g, cx + dx, cy + dy, stripe ? PAL.W : (dy < 0 ? hi : dark));
        } else {
          put(g, cx + dx, cy + dy, (Math.abs(dx) <= 1 && dy === 0) ? PAL.W : main);
        }
      }
    }
  }

  function flush(g, fx) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");

    // 左奥のチップ束
    drawChipSide(g, 7, 17, PAL.G, PAL.g, PAL.Gh, 1);
    drawChipSide(g, 7, 15, PAL.B, PAL.b, PAL.Bh, 0);
    drawChipSide(g, 7, 13, PAL.R, PAL.r, PAL.Rh, 2);
    drawChipSide(g, 7, 11, PAL.G, PAL.g, PAL.Gh, 1);
    drawChipSide(g, 7, 9, PAL.B, PAL.b, PAL.Bh, 0);
    drawChipTop(g, 7, 7, PAL.B, PAL.Bh, PAL.b, 0);

    // 右手前のチップ束
    drawChipSide(g, 15, 19, PAL.R, PAL.r, PAL.Rh, 0);
    drawChipSide(g, 15, 17, PAL.G, PAL.g, PAL.Gh, 2);
    drawChipSide(g, 15, 15, PAL.B, PAL.b, PAL.Bh, 1);

    let hop = 0, spin = 0, flat = false;
    if (t >= 6 && t <= 22) {
      const u = (t - 6) / 16;
      hop = Math.round(Math.sin(u * Math.PI) * 7);
      spin = Math.floor((t - 6) / 2);
      flat = u > 0.25 && u < 0.75;
    }

    const ty = 12 - hop;
    if (flat) {
      drawChipSide(g, 15, ty, PAL.R, PAL.r, PAL.Rh, spin % 4);
      for (let dx = -3; dx <= 3; dx++) put(g, 15 + dx, ty - 1, ((dx + spin + 6) % 2 === 0) ? PAL.W : PAL.Rh);
    } else {
      drawChipSide(g, 15, ty + 1, PAL.R, PAL.r, PAL.Rh, spin % 4);
      drawChipTop(g, 15, ty - 1, PAL.R, PAL.Rh, PAL.r, spin);
    }

    const fx = [];
    if (t >= 12 && t <= 16) {
      fx.push([20, ty - 1, "#ffffff"]);
      if (t >= 13 && t <= 15) fx.push([19, ty - 1, "#ffe89e"], [21, ty - 1, "#ffe89e"], [20, ty - 2, "#ffe89e"], [20, ty, "#ffe89e"]);
    } else if (t >= 23 && t <= 25) {
      fx.push([10, 12, "#fffbf5"], [20, 12, "#fffbf5"]);
    }

    flush(g, fx);
    return canvas;
  };
})();
return play_poker_chips_8bit;
},
function(){
const play_roulette_mini_8bit = (() => {
  // ミニルーレット盤 12fps・48コマ
  const S = 24, N = 48;
  const K = "#26181c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    Wh: "#e09b52",
    Wm: "#a8622a",
    Wd: "#6b3416",
    R: "#e02834",
    B: "#2c2e40",
    G: "#1e8c45",
    Gh: "#fff09c",
    Gm: "#e6b02e",
    Gd: "#9c6816",
    T: "#e6d8be",
    W: "#ffffff",
    L: "#b8c9e0"
  };

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function flush(g) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");

    const cx = 11.5, cy = 11;
    const wheelAng = (t / N) * Math.PI * 2;
    const ballAng = -(t / N) * Math.PI * 4;

    // 木製リムの下側の厚み
    for (let y = 11; y <= 19; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = (x - cx) / 9.2;
        const dy = (y - (cy + 2)) / 7.2;
        if (dx * dx + dy * dy <= 1.0) put(g, x, y, y >= 17 ? PAL.Wd : PAL.Wm);
      }
    }

    // ルーレット盤本体（文字なし・赤と黒の交互マス目）
    for (let y = 3; y <= 18; y++) {
      for (let x = 2; x <= 21; x++) {
        const nx = (x - cx) / 9.2;
        const ny = (y - cy) / 7.2;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;

        if (r2 > 0.72) {
          put(g, x, y, ny < -0.2 ? PAL.Wh : (ny > 0.4 ? PAL.Wd : PAL.Wm));
        } else if (r2 > 0.56) {
          put(g, x, y, PAL.T);
        } else if (r2 > 0.16) {
          const ang = Math.atan2(ny, nx) - wheelAng;
          const idx = ((Math.floor((ang + Math.PI * 4) / (Math.PI * 2) * 12) % 12) + 12) % 12;
          put(g, x, y, idx === 0 ? PAL.G : (idx % 2 === 0 ? PAL.R : PAL.B));
        } else {
          put(g, x, y, ny < 0 ? PAL.Gm : PAL.Gd);
        }
      }
    }

    // 中央の金の回転クロス
    put(g, 11, 11, PAL.Gh);
    put(g, 12, 11, PAL.Gm);
    put(g, 11, 10, PAL.Gh);
    for (let s = 0; s < 4; s++) {
      const a = wheelAng + s * (Math.PI / 2);
      const hx = Math.round(cx + Math.cos(a) * 2.2);
      const hy = Math.round(cy + Math.sin(a) * 1.8);
      put(g, hx, hy, s === 0 ? PAL.Gh : PAL.Gm);
    }

    // 外周を逆回転で駆ける小さな白い玉と軌跡
    const tx = Math.round(cx + Math.cos(ballAng + 0.32) * 6.8);
    const ty = Math.round(cy + Math.sin(ballAng + 0.32) * 5.2);
    put(g, tx, ty, PAL.L);

    const bx = Math.round(cx + Math.cos(ballAng) * 6.8);
    const by = Math.round(cy + Math.sin(ballAng) * 5.2);
    put(g, bx, by, PAL.W);
    put(g, bx + 1, by, PAL.W);

    flush(g);
    return canvas;
  };
})();
return play_roulette_mini_8bit;
},
function(){
const play_bingo_cage_8bit = (() => {
  // ビンゴ抽選機 12fps・40コマ
  const S = 24, N = 40;
  const K = "#261a14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#fff099",
    G: "#e8b22e",
    g: "#9e6714",
    W: "#b86430",
    I: "#3b2d30",
    R: "#f23c42",
    r: "#a81d28",
    B: "#2c8bf2",
    Y: "#ffd83b",
    C: "#ffffff"
  };

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function plotLine(g, x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      put(g, x0 + (x1 - x0) * s / steps, y0 + (y1 - y0) * s / steps, c);
    }
  }

  function ball(g, cx, cy, col) {
    put(g, cx, cy, col);
    put(g, cx + 1, cy, col);
    put(g, cx, cy + 1, col);
    put(g, cx + 1, cy + 1, col === PAL.R ? PAL.r : col);
    if (col === PAL.R) put(g, cx, cy, "#ff918d");
    else if (col === PAL.Y) put(g, cx, cy, PAL.C);
  }

  function flush(g, fx) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");
    const ph = t / N * Math.PI * 2;
    const cx = 10, cy = 10;

    // 土台と脚のフレーム
    plotLine(g, 5, 13, 3, 20, PAL.g);
    plotLine(g, 15, 13, 17, 20, PAL.g);
    for (let x = 3; x <= 17; x++) put(g, x, 20, x < 10 ? PAL.G : PAL.g);
    for (let x = 4; x <= 16; x++) put(g, x, 19, PAL.h);

    // 暗いケージ内部
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 34) put(g, cx + dx, cy + dy, PAL.I);
      }
    }

    // 中の赤・青・黄・白のボール
    const orbit = [
      { a: ph, r: 2.8, c: PAL.R },
      { a: ph + 1.9, r: 3.1, c: PAL.B },
      { a: ph + 3.8, r: 2.9, c: PAL.Y },
      { a: ph + 5.1, r: 1.6, c: PAL.C }
    ];
    for (const o of orbit) {
      ball(g, Math.round(cx + Math.cos(o.a) * o.r) - 1, Math.round(cy + Math.sin(o.a) * o.r) - 1, o.c);
    }

    // 金の丸いワイヤーケージと回転バー
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 >= 26 && d2 <= 38) {
          put(g, cx + dx, cy + dy, dx + dy < -2 ? PAL.h : (dx + dy > 4 ? PAL.g : PAL.G));
        }
      }
    }
    const barShift = Math.round(Math.sin(ph) * 2.5);
    plotLine(g, cx - 4, cy + barShift, cx + 4, cy - barShift, PAL.G);
    plotLine(g, cx + barShift, cy - 5, cx - barShift, cy + 5, PAL.h);

    // 回るハンドル
    const hy = 10 + Math.round(Math.sin(ph * 2) * 3);
    plotLine(g, 16, 10, 19, hy, PAL.g);
    put(g, 20, hy, PAL.W);
    put(g, 21, hy, PAL.W);

    // 出口シュートとぽんと飛び出る赤い玉
    plotLine(g, 14, 15, 19, 17, PAL.G);
    const fx = [];
    if (t >= 18 && t <= 36) {
      const u = (t - 18) / 18;
      const rx = Math.round(17 + u * 3);
      const ry = Math.round(16 + u * 3 - Math.sin(u * Math.PI) * 3);
      ball(g, Math.min(20, rx), Math.min(19, ry), PAL.R);
      if (u > 0.25 && u < 0.75) fx.push([Math.min(21, rx + 2), Math.max(2, ry - 1), "#ffffff"]);
    }

    flush(g, fx);
    return canvas;
  };
})();
return play_bingo_cage_8bit;
}
]);
