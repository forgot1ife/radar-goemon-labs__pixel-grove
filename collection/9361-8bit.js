window.pixelBatch("9361-8bit",[
function(){
const sport_golf_ball_tee_8bit = (() => {
  // ゴルフボールとティー 12fps・40コマ
  const S = 24, N = 40;
  const K = "#1e1c30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    L: "#e6eef8",
    M: "#b4c4dd",
    D: "#7b90b4",
    R: "#f04248",
    r: "#c92434",
    d: "#871428",
    h: "#ff9b8f",
    G: "#ffffff",
    B: "#b8eaff"
  };

  const ballRows = [
    "...WWWWWW...",
    ".WWWWWLLWW..",
    ".WWMWWLWWML.",
    "WWWLWWLWLWLL",
    "WWLLMWLWMLMM",
    "WLLWLWWLWLMM",
    "LLWMLWMWLLMD",
    "LLWLWWLWLMMD",
    ".LLMMWMMLLD.",
    ".DDMMLLMMDD.",
    "..DDDDDDDD.."
  ];

  const teeRows = [
    "hRRRRRr",
    ".RRRRr.",
    "..Rrd..",
    "..Rrd..",
    "..Rrd..",
    "..rRd..",
    "..rrd..",
    "...d..."
  ];

  function createGrid() {
    return new Array(S * S).fill("");
  }

  function put(g, x, y, ch) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!ch || ch === "." || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = PAL[ch] || ch;
  }

  function stamp(g, rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(g, ox + i, oy + j, row[i]);
      }
    }
  }

  function renderOutlined(g, fx) {
    ctx.clearRect(0, 0, S, S);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = createGrid();
    const fx = [];

    const sway = Math.round(Math.sin(t / N * Math.PI * 2));
    const bob = (t >= 8 && t <= 12) || (t >= 28 && t <= 32) ? -1 : 0;

    // ティー（下・固定）
    stamp(g, teeRows, 8, 13);
    // ボールの影
    put(g, 9 + sway, 13, "d");
    put(g, 10 + sway, 13, "d");
    put(g, 11 + sway, 13, "r");

    // ボール（わずかに揺れる）
    const bx = 6 + sway;
    const by = 3 + bob;
    stamp(g, ballRows, bx, by);

    // 表面を走る白い光沢
    const glint = (t % 20);
    if (glint >= 2 && glint <= 9) {
      const gx = bx + 2 + Math.floor((glint - 2) * 0.6);
      const gy = by + 2;
      put(g, gx, gy, "W");
      put(g, gx + 1, gy, "W");
      put(g, gx, gy + 1, "W");
    }

    // 瞬く星型のハイライト
    const sp = t % 20;
    if (sp >= 5 && sp <= 11) {
      const sx = 19, sy = 4;
      fx.push([sx, sy, "#ffffff"]);
      if (sp >= 6 && sp <= 10) {
        fx.push([sx - 1, sy, "#b8eaff"], [sx + 1, sy, "#b8eaff"], [sx, sy - 1, "#b8eaff"], [sx, sy + 1, "#b8eaff"]);
      }
    }
    if (t >= 24 && t <= 29) {
      fx.push([4, 6, "#ffffff"]);
      if (t >= 25 && t <= 28) {
        fx.push([3, 6, "#b8eaff"], [5, 6, "#b8eaff"], [4, 5, "#b8eaff"], [4, 7, "#b8eaff"]);
      }
    }

    renderOutlined(g, fx);
    return canvas;
  };
})();
return sport_golf_ball_tee_8bit;
},
function(){
const sport_bowling_strike_8bit = (() => {
  // ボウリングピン 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b2038";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    L: "#dce7f6",
    M: "#9cb1d0",
    R: "#f0303f",
    r: "#a8182a"
  };

  // 首に赤い2本ラインがはっきり読めるボウリングピン
  const pinShape = [
    ".WWL.",
    ".WLM.",
    ".WLM.",
    ".RrR.",
    ".WWW.",
    ".RrR.",
    ".WLM.",
    "WWLLM",
    "WWLLM",
    "WWLLM",
    "WWLMM",
    ".LMM."
  ];

  function drawPin(g, ox, oy, tilt, sheenRow) {
    const mask = [];
    for (let j = 0; j < pinShape.length; j++) {
      const dx = j < 6 ? tilt : 0;
      const row = pinShape[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = ox + i + dx;
        const y = oy + j;
        if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
        mask.push([x, y, row[i], j]);
      }
    }
    const occupied = new Set(mask.map(([x, y]) => y * S + x));
    for (const [x, y] of mask) {
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx >= 1 && ny >= 1 && nx <= S - 2 && ny <= S - 2 && !occupied.has(ny * S + nx)) {
          g[ny * S + nx] = K;
        }
      }
    }
    for (const [x, y, ch, j] of mask) {
      let col = PAL[ch];
      if (ch === "L" && (j === sheenRow || j === sheenRow + 1)) col = PAL.W;
      g[y * S + x] = col;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");
    const ph = (t / N) * Math.PI * 2;

    const sheen = Math.floor((t % 24) / 2);
    const backBob = Math.round(Math.max(0, Math.sin(ph - 0.6)) * -1);
    const leftLean = Math.round(Math.sin(ph) * 0.7);
    const rightLean = Math.round(Math.sin(ph + 2.0) * 0.7);
    const leftBob = (t >= 4 && t <= 10) ? -1 : 0;
    const rightBob = (t >= 26 && t <= 32) ? -1 : 0;

    // 奥の中央ピン
    drawPin(g, 9, 4 + backBob, Math.round(Math.sin(ph + 0.9) * 0.55), sheen);
    // 手前左のピン
    drawPin(g, 3, 8 + leftBob, leftLean, sheen - 2);
    // 手前右のピン
    drawPin(g, 15, 8 + rightBob, rightLean, sheen - 4);

    // 艶やかな白い光沢のきらめき
    if (t >= 10 && t <= 16) {
      g[2 * S + 11] = "#ffffff";
      if (t >= 11 && t <= 15) {
        g[2 * S + 10] = "#dce7f6";
        g[2 * S + 12] = "#dce7f6";
      }
    }
    if (t >= 30 && t <= 36) {
      g[6 * S + 20] = "#ffffff";
      if (t >= 31 && t <= 35) {
        g[6 * S + 19] = "#dce7f6";
        g[6 * S + 21] = "#dce7f6";
        g[5 * S + 20] = "#dce7f6";
        g[7 * S + 20] = "#dce7f6";
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_bowling_strike_8bit;
},
function(){
const sport_boxing_gloves_8bit = (() => {
  // 赤いボクシング手袋 12fps・36コマ
  const S = 24, N = 36;
  const K = "#29131c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#ff9b8f",
    B: "#ff4a4a",
    R: "#dc202c",
    r: "#961422",
    d: "#640d1a",
    W: "#fff6ee",
    s: "#d9c8be",
    C: "#f5e2c4",
    c: "#c9a882",
    K: "#29131c"
  };

  const leftGlove = [
    ".WWWWs.",
    ".sCRsc.",
    ".BBRR..",
    "hBBRRR.",
    "hBBRRBR",
    "BBRRKKR",
    "BBRRKRR",
    "BRRRrRr",
    "RRrrrrr",
    ".rrrdd."
  ];

  const rightGlove = leftGlove.map(row => row.split("").reverse().join(""));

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

  function drawLaceLine(g, x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / steps);
      const y = Math.round(y0 + (y1 - y0) * s / steps);
      put(g, x, y, c);
    }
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

    const phase = (t % 18) / 18;
    const swing = phase < 0.35 ? 1 : phase < 0.5 ? 0 : phase < 0.72 ? 2 : 1;
    const lift = swing === 2 ? -1 : 0;

    const lx = 3 + (swing === 2 ? 2 : swing === 1 ? 1 : 0);
    const rx = 14 - (swing === 2 ? 2 : swing === 1 ? 1 : 0);
    const gy = 10 + lift;

    // 吊り紐ループと結び目
    const ring = [
      [10, 3], [11, 3], [12, 3], [13, 3],
      [9, 4], [14, 4],
      [9, 5], [14, 5],
      [10, 6], [13, 6],
      [11, 7], [12, 7]
    ];
    for (const [x, y] of ring) put(g, x, y, PAL.C);
    put(g, 11, 7, PAL.c);
    put(g, 12, 7, PAL.c);
    drawLaceLine(g, 11, 7, lx + 3, gy, PAL.C);
    drawLaceLine(g, 12, 7, rx + 3, gy, PAL.C);

    stamp(g, leftGlove, lx, gy);
    stamp(g, rightGlove, rx, gy);

    const sparks = [];
    if (swing === 2) {
      sparks.push([11, 18, "#fff6ee"], [12, 18, "#fff6ee"]);
      if (t % 18 >= 9 && t % 18 <= 11) {
        sparks.push([11, 9, "#ffe46b"], [12, 9, "#ffe46b"], [10, 8, "#ffffff"], [13, 8, "#ffffff"]);
      }
    }

    flush(g, sparks);
    return canvas;
  };
})();
return sport_boxing_gloves_8bit;
},
function(){
const sport_kickboard_swim_8bit = (() => {
  // 青いビート板 12fps・36コマ
  const S = 24, N = 36;
  const K = "#132240";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    h: "#c4f5ff",
    B: "#6ee6ff",
    C: "#2cb4f8",
    M: "#157ed6",
    D: "#0d4d9e",
    F: "#def8ff"
  };

  // 手掛け穴と波模様がくっきり読める丸角ビート板
  const board = [
    ".hBBBBBBh.",
    "hBBCCCCBBM",
    "BCC....CCM",
    "BCCCCCCCCM",
    "BWWCCBBWWM",
    "BWWBWWWWBM",
    "BCCCCCCCBM",
    "BWWWWCCCBM",
    "BCCCWWWWCM",
    "BCCCCCCCBM",
    ".MMMMMMMM."
  ];

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function flush(g, drops) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of drops) {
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
    const bob = Math.round(Math.sin(ph) * 0.8);
    const sway = Math.round(Math.cos(ph) * 0.6);

    // ビート板本体（少し斜めに立てて立体感を表現）
    const ox = 7 + sway;
    const oy = 4 + bob;
    for (let j = 0; j < board.length; j++) {
      const skew = j < 4 ? 1 : 0;
      const row = board[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        put(g, ox + i + skew, oy + j, PAL[ch]);
      }
    }
    // 手掛け穴は透明に抜く（周囲の暗い輪郭でくっきり穴に見える）

    // 下部の青い波しぶき（横幅を抑えて83%前後に調整）
    const waveShift = Math.floor(t / 3);
    for (let x = 4; x <= 19; x++) {
      const wy = 15 + Math.round(Math.sin((x + waveShift) * 0.75) * 1.0);
      for (let y = wy; y <= 19; y++) {
        let col = PAL.D;
        if (y === wy) col = ((x + waveShift) % 4 < 2) ? PAL.W : PAL.F;
        else if (y === wy + 1) col = PAL.B;
        else if (y === wy + 2) col = PAL.C;
        else if (y === wy + 3) col = PAL.M;
        put(g, x, y, col);
      }
    }

    // 弾ける水滴のきらめき
    const drops = [];
    const d1 = (t % 18) / 18;
    const y1 = Math.round(13 - Math.sin(d1 * Math.PI) * 5);
    drops.push([4, y1, d1 < 0.5 ? PAL.W : PAL.B]);

    const d2 = ((t + 9) % 18) / 18;
    const y2 = Math.round(12 - Math.sin(d2 * Math.PI) * 5);
    drops.push([19, y2, d2 < 0.5 ? PAL.W : PAL.h]);

    if (t % 12 < 5) drops.push([19, 5 + bob, PAL.W]);

    flush(g, drops);
    return canvas;
  };
})();
return sport_kickboard_swim_8bit;
},
function(){
const sport_skate_board_blue_8bit = (() => {
  // 青いスケボー 12fps・24コマ
  const S = 24, N = 24;
  const K = "#161b30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#9ce6ff",
    B: "#3eb0ff",
    C: "#1c6fe6",
    D: "#12439e",
    W: "#e3b579",
    s: "#b8c8df",
    g: "#6e809d",
    Y: "#ffe457",
    G: "#f2a81d",
    o: "#b86d14"
  };

  const deck = [
    "................hB",
    "..............hBBC",
    "...........hBBBBCC",
    "hB......hBBBBBBCCW",
    "BBCCChBBBBBBBBCCW.",
    ".WWCCCCCCCCBBCCW..",
    "..DDDCCCCCCWWDD...",
    "....DDDDDDDDDD...."
  ];

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function drawWheel(g, cx, cy, phase, front) {
    const shape = [
      [0, -1], [1, -1],
      [-1, 0], [0, 0], [1, 0], [2, 0],
      [-1, 1], [0, 1], [1, 1], [2, 1],
      [0, 2], [1, 2]
    ];
    for (const [dx, dy] of shape) {
      let c = front ? PAL.G : PAL.o;
      if (dy <= 0 && dx <= 1 && front) c = PAL.Y;
      else if (dy <= 0 && !front) c = PAL.G;
      put(g, cx + dx, cy + dy, c);
    }
    const spokes = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const [sx, sy] = spokes[phase % 4];
    put(g, cx + sx, cy + sy, front ? "#ffffff" : PAL.Y);
  }

  function flush(g, streaks) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of streaks) {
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

    const bounce = [0, 0, -1, -2, -2, -2, -1, 0, 0, 1, 0, -1][Math.floor(t / 2)];
    const spin = Math.floor(t / 2);
    const ox = 3, oy = 6 + bounce;

    // 奥の車輪2つ
    drawWheel(g, ox + 3, oy + 9, spin, false);
    drawWheel(g, ox + 11, oy + 7, spin + 1, false);

    // 金具トラック
    put(g, ox + 5, oy + 8, PAL.g);
    put(g, ox + 6, oy + 8, PAL.s);
    put(g, ox + 12, oy + 6, PAL.g);
    put(g, ox + 13, oy + 6, PAL.s);

    // 青いデッキ
    for (let j = 0; j < deck.length; j++) {
      for (let i = 0; i < deck[j].length; i++) {
        const ch = deck[j][i];
        if (ch !== ".") put(g, ox + i, oy + j, PAL[ch]);
      }
    }

    // 手前の黄色い車輪2つ
    drawWheel(g, ox + 6, oy + 10, spin, true);
    drawWheel(g, ox + 14, oy + 8, spin + 2, true);

    // 疾走ダッシュと影
    const streaks = [];
    const s1 = t % 8;
    if (s1 < 5) streaks.push([3, 17, "#9ce6ff"], [4, 17, "#3eb0ff"]);
    if ((t + 4) % 8 < 5) streaks.push([18, 18, "#9ce6ff"], [19, 18, "#3eb0ff"]);
    const sd = (t % 6 < 3) ? 0 : 1;
    streaks.push([8 + sd, 20, "#b8c8df"], [9 + sd, 20, "#b8c8df"], [10 + sd, 20, "#b8c8df"], [11 + sd, 20, "#b8c8df"]);

    flush(g, streaks);
    return canvas;
  };
})();
return sport_skate_board_blue_8bit;
},
function(){
const sport_whistle_silver_8bit = (() => {
  // 審判のホイッスル 12fps・36コマ
  const S = 24, N = 36;
  const K = "#1e1c2b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    L: "#d6e2f2",
    M: "#92a4bf",
    D: "#586780",
    G: "#f5c142",
    g: "#b87a1c",
    R: "#ff4d54",
    r: "#cc2233",
    d: "#821426"
  };

  // 丸いチャンバー＋細長い横向き吹き口で一目でホイッスルと分かる輪郭
  const whistle = [
    "...WWWW.KKLLW",
    "..WLLLLWKKLLW",
    ".WWLLLMLLLLDD",
    "gWLLMMMLLDD..",
    "GGLLMMMDD....",
    ".G.LMMDD.....",
    "....MDD......"
  ];

  const strap = [
    "..Rr..",
    ".RrRr.",
    "Rr..Rr",
    "rR..rR",
    "Rr..Rr",
    ".Rdrd.",
    "..dd.."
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

  function flush(g, waves) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of waves) {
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

    const blowing = t < 24;
    const shakeX = blowing ? (t % 2 === 0 ? 0 : 1) : 0;
    const shakeY = blowing && (t % 4 === 1) ? -1 : 0;
    const strapSwing = Math.round(Math.sin(t / N * Math.PI * 2) * 0.8);

    // 赤いネックストラップ
    stamp(g, strap, 3 + strapSwing, 13);
    put(g, 4, 11 + shakeY, PAL.G);
    put(g, 5 + strapSwing, 12, PAL.r);

    // 銀色ホイッスル本体
    stamp(g, whistle, 4 + shakeX, 6 + shakeY);

    // 吹き口から勢いよく広がる白い音波ライン
    const waves = [];
    const wx = 19;
    const cy = 6;
    for (let k = 0; k < 2; k++) {
      const p = (t + k * 9) % 18;
      if (p < 14) {
        const d = Math.floor(p / 4);
        const x = Math.min(21, wx + d);
        const c = d <= 1 ? "#ffffff" : "#9fe3ff";
        waves.push([x, cy, c]);
        if (d >= 1) {
          waves.push([x - 1, cy - 2, c], [x - 1, cy + 2, c]);
          waves.push([x, cy - 1, "#ffffff"], [x, cy + 1, "#ffffff"]);
        }
        if (d >= 2 && cy - 3 >= 2) {
          waves.push([x - 2, cy - 3, "#9fe3ff"], [x - 2, cy + 3, "#9fe3ff"]);
        }
      }
    }

    flush(g, waves);
    return canvas;
  };
})();
return sport_whistle_silver_8bit;
},
function(){
const sport_stopwatch_gold_8bit = (() => {
  // 金ストップウォッチ 12fps・36コマ
  const S = 24, N = 36;
  const K = "#2b1b16";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#fff2a8",
    G: "#ffd24a",
    M: "#df9a1f",
    D: "#9c5c12",
    W: "#ffffff",
    L: "#dae4f2",
    R: "#f23c42",
    r: "#a31b26",
    K: "#2b1b16"
  };

  function put(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 2 || iy < 2 || ix > S - 3 || iy > S - 3) return;
    g[iy * S + ix] = c;
  }

  function plotLine(g, x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / steps);
      const y = Math.round(y0 + (y1 - y0) * s / steps);
      put(g, x, y, c);
    }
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

    const cx = 11.5, cy = 13.5;
    const press = (t <= 3 || t >= 34) ? 1 : 0;

    // 上部の金のボタン
    for (let x = 10; x <= 13; x++) put(g, x, 3 + press, x <= 11 ? PAL.h : PAL.G);
    put(g, 11, 4 + press, PAL.M);
    put(g, 12, 4 + press, PAL.D);
    put(g, 11, 5, PAL.G);
    put(g, 12, 5, PAL.M);

    // 右上の赤い計測ボタン（弾む）
    const rPush = (t >= 1 && t <= 4) ? -1 : 0;
    put(g, 17 + rPush, 6 - rPush, PAL.R);
    put(g, 18 + rPush, 6 - rPush, PAL.R);
    put(g, 18 + rPush, 7 - rPush, PAL.r);
    put(g, 17, 7, PAL.r);

    // 金の丸いケース＆白い文字盤
    for (let y = 6; y <= 21; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > 60) continue;
        if (d2 <= 34) {
          put(g, x, y, dx + dy > 4.5 ? PAL.L : PAL.W);
        } else {
          if (dx + dy < -5) put(g, x, y, PAL.h);
          else if (dx + dy < 2) put(g, x, y, PAL.G);
          else if (dx + dy < 7) put(g, x, y, PAL.M);
          else put(g, x, y, PAL.D);
        }
      }
    }

    // 4方向の目盛り（文字なし）
    put(g, 11, 8, K);
    put(g, 12, 8, K);
    put(g, 11, 18, K);
    put(g, 6, 13, K);
    put(g, 17, 13, K);

    // くるり回る黒い針
    const angle = (t / N) * Math.PI * 2 - Math.PI / 2;
    const tx = Math.round(cx + Math.cos(angle) * 4.5);
    const ty = Math.round(cy + Math.sin(angle) * 4.5);
    plotLine(g, 11.5, 13.5, tx, ty, K);
    put(g, 11, 13, PAL.R);
    put(g, 12, 13, PAL.R);

    // 輝くハイライト
    const sparks = [];
    if (t >= 10 && t <= 16) {
      sparks.push([3, 7, "#ffffff"]);
      if (t >= 11 && t <= 15) sparks.push([2, 7, "#fff2a8"], [4, 7, "#fff2a8"], [3, 6, "#fff2a8"], [3, 8, "#fff2a8"]);
    }
    if (t >= 26 && t <= 31) {
      sparks.push([20, 18, "#ffffff"]);
      if (t >= 27 && t <= 30) sparks.push([19, 18, "#fff2a8"], [21, 18, "#fff2a8"], [20, 17, "#fff2a8"], [20, 19, "#fff2a8"]);
    }

    flush(g, sparks);
    return canvas;
  };
})();
return sport_stopwatch_gold_8bit;
},
function(){
const sport_ski_poles_8bit = (() => {
  // スキー板とストック 12fps・36コマ
  const S = 24, N = 36;
  const K = "#1a1d33";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    h: "#ff7a7a",
    R: "#e82a38",
    r: "#961424",
    W: "#ffffff",
    L: "#cfe0f5",
    P: "#8a9eb8",
    G: "#3c4966",
    B: "#a6ecff"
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

  function drawSki(g, dir, sheenT) {
    for (let y = 3; y <= 19; y++) {
      const u = (y - 3) / 16;
      const cx = dir > 0 ? 7 + u * 8 : 15 - u * 8;
      const width = y === 3 ? 2 : 3;
      for (let w = 0; w < width; w++) {
        const x = Math.round(cx) + w;
        const stripe = Math.floor((y + (dir > 0 ? 0 : 1)) / 3) % 2;
        let col = stripe === 0 ? (w < 2 ? PAL.W : PAL.L) : (w < 2 ? PAL.R : PAL.r);
        if (y <= 5) col = w === 0 ? PAL.h : PAL.R;
        if (y >= 11 && y <= 12) col = PAL.G;
        if (Math.abs(y - sheenT) <= 0) col = stripe === 1 ? PAL.W : PAL.B;
        put(g, x, y, col);
      }
    }
  }

  function drawPole(g, dir) {
    const x0 = dir > 0 ? 4 : 19;
    const x1 = dir > 0 ? 17 : 6;
    plotLine(g, x0, 6, x1, 18, PAL.P);
    put(g, x0, 5, PAL.G);
    put(g, x0, 6, PAL.G);
    put(g, x0 + (dir > 0 ? -1 : 1), 6, PAL.R);
    // バスケット（先端）
    const bx = dir > 0 ? 16 : 7;
    put(g, bx - 1, 17, PAL.G);
    put(g, bx, 17, PAL.L);
    put(g, bx + 1, 17, PAL.G);
    put(g, x1, 18, PAL.G);
  }

  function flush(g, snow) {
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of snow) {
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
    const sheenT = (t % 24) - 2;

    // 交差する2本のストック
    drawPole(g, 1);
    drawPole(g, -1);

    // くっきり交差する赤と白のカービングスキー板一対
    drawSki(g, -1, sheenT);
    drawSki(g, 1, sheenT - 3);

    // 舞い光る雪のきらめき（キャンバス内に収めて83%前後）
    const snow = [];
    const s1 = t % 18;
    const sy1 = 3 + Math.floor(s1 * 0.75);
    const sx1 = 11 + Math.round(Math.sin(s1 * 0.6) * 2);
    if (sy1 <= 18) snow.push([sx1, sy1, "#ffffff"]);

    const s2 = (t + 7) % 18;
    const sy2 = 4 + Math.floor(s2 * 0.7);
    snow.push([4, Math.min(18, sy2), s2 % 4 < 2 ? "#ffffff" : "#a6ecff"]);

    const s3 = (t + 12) % 18;
    const sy3 = 4 + Math.floor(s3 * 0.7);
    snow.push([19, Math.min(18, sy3), s3 % 4 < 2 ? "#ffffff" : "#a6ecff"]);

    if (t >= 6 && t <= 12) {
      snow.push([12, 4, "#ffffff"]);
      if (t >= 7 && t <= 11) snow.push([11, 4, "#a6ecff"], [13, 4, "#a6ecff"], [12, 3, "#a6ecff"], [12, 5, "#a6ecff"]);
    }
    if (t >= 22 && t <= 28) {
      snow.push([19, 12, "#ffffff"]);
      if (t >= 23 && t <= 27) snow.push([18, 12, "#a6ecff"], [20, 12, "#a6ecff"], [19, 11, "#a6ecff"], [19, 13, "#a6ecff"]);
    }

    flush(g, snow);
    return canvas;
  };
})();
return sport_ski_poles_8bit;
},
function(){
const toy_plush_bear_white_8bit = (() => {
  // 白クマぬいぐるみ 12fps・40コマ
  const S = 24, N = 40;
  const K = "#232036";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    L: "#eef4fc",
    M: "#c1d2eb",
    D: "#95acc9",
    P: "#ff9eb8",
    h: "#6ee2ff",
    B: "#2aa8eb",
    b: "#1b6db0",
    K: "#232036"
  };

  const head = [
    "..WWWWWWWW..",
    ".WWWWWWWLWW.",
    "WWWWWWWWWLLM",
    "WWKWWWWWKWLM",
    "WPWWWKWWWPWM",
    "WWWWLLLLWWMM",
    ".WWLLLLLLMM.",
    "..MMMMMMMM.."
  ];

  const body = [
    ".hBhhBhhBh..",
    "..bBBBBBbb..",
    ".WWWbBWWLLM.",
    "WWLWWWWWWLMM",
    "WWWWWWWWWLMM",
    "MMWPLWWWLPMM",
    "MMPPLLLLPPMM",
    ".MMMMMMMMDD."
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

    const earL = (t >= 6 && t <= 10) ? -1 : 0;
    const earR = (t >= 26 && t <= 30) ? -1 : 0;
    const wave = Math.round(Math.sin(t / 10 * Math.PI) * 1.1);
    const blink = (t === 19 || t === 20);

    // 丸い耳（ぴくりと交互に動く）
    put(g, 6, 4 + earL, PAL.W);
    put(g, 7, 4 + earL, PAL.W);
    put(g, 6, 5 + earL, PAL.P);
    put(g, 7, 5 + earL, PAL.L);

    put(g, 14, 4 + earR, PAL.W);
    put(g, 15, 4 + earR, PAL.M);
    put(g, 14, 5 + earR, PAL.L);
    put(g, 15, 5 + earR, PAL.P);

    // 左の丸い手
    put(g, 4, 15, PAL.W);
    put(g, 4, 16, PAL.L);
    put(g, 5, 16, PAL.M);

    // 右の小さく振る手
    const ax = 17 + (wave > 0 ? 1 : 0);
    const ay = 12 - wave;
    put(g, 17, 14, PAL.L);
    put(g, 17, 13, PAL.W);
    put(g, ax, ay + 1, PAL.W);
    put(g, ax + 1, ay + 1, PAL.L);
    put(g, ax, ay, PAL.W);
    put(g, ax + 1, ay, PAL.P);

    // 体と水色のリボン
    stamp(g, body, 5, 13);

    // 丸い頭
    stamp(g, head, 5, 5);
    if (blink) {
      put(g, 7, 8, PAL.L);
      put(g, 13, 8, PAL.L);
      put(g, 7, 9, K);
      put(g, 13, 9, K);
    }

    // 肉球つきの足裏
    put(g, 6, 20, PAL.M);
    put(g, 15, 20, PAL.M);
    put(g, 7, 20, PAL.P);
    put(g, 14, 20, PAL.P);

    flush(g);
    return canvas;
  };
})();
return toy_plush_bear_white_8bit;
},
function(){
const toy_rubik_cube_mini_8bit = (() => {
  // カラフル立体パズル 12fps・36コマ
  const S = 24, N = 36;
  const K = "#1e2030";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    R: "#ef3840",
    B: "#277ef2",
    Y: "#ffd438",
    G: "#2cc95a",
    W: "#f7fbff",
    O: "#ff8426"
  };

  const SHADE = {
    R: "#bd222e",
    B: "#1854b5",
    Y: "#d1a018",
    G: "#1c913e",
    W: "#c4d2e6",
    O: "#cc5d12"
  };

  const topInit = [
    ["W", "Y", "O"],
    ["R", "W", "Y"],
    ["B", "G", "W"]
  ];
  const leftInit = [
    ["R", "O", "B"],
    ["Y", "R", "G"],
    ["G", "B", "O"]
  ];
  const rightInit = [
    ["G", "B", "Y"],
    ["W", "G", "R"],
    ["B", "O", "Y"]
  ];

  function rotCW(m) {
    return [
      [m[2][0], m[1][0], m[0][0]],
      [m[2][1], m[1][1], m[0][1]],
      [m[2][2], m[1][2], m[0][2]]
    ];
  }

  function twist(top, left, right) {
    return [
      rotCW(top),
      [right[0].slice(), left[1].slice(), left[2].slice()],
      [left[0].slice(), right[1].slice(), right[2].slice()]
    ];
  }

  const topChars = "012345678";
  const leftChars = "abcdefghi";
  const rightChars = "ABCDEFGHI";

  // 厳密に整数座標で3面を描く（1px黒溝＋2x2マス）
  const cubeRows = [
    "........KKK........",
    "......KK000KK......",
    "....KK33K0K11KK....",
    "..KK66K3K4K1K22KK..",
    "KK66K33K444K11K22KK",
    "KaaKK777KKK555KKAAK",
    "KaaKbbK7K8K5KBBKAAK",
    "KaaKbbKcc8CCKBBKAAK",
    "KKKbbKccKKKCCKBBKKK",
    "KddKeeKccKCCKEEKDDK",
    "KddKeeKffKFFKEEKDDK",
    "KKKeeKffKKKFFKEEKKK",
    "KggKhhKffKFFKHHKGGK",
    "KggKhhKiiKIIKHHKGGK",
    ".KKKhhKiiKIIKHHKKK.",
    "...KKKKiiKIIKKKK...",
    ".....KKKKKKKKK....."
  ];

  function fillCell(g, x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const g = new Array(S * S).fill("");

    const turns = Math.floor(t / 9);
    const local = t % 9;
    let top = topInit.map(r => r.slice());
    let left = leftInit.map(r => r.slice());
    let right = rightInit.map(r => r.slice());
    for (let i = 0; i < turns; i++) [top, left, right] = twist(top, left, right);

    const glint = t % 12;
    const ox = 2, oy = 3;
    for (let j = 0; j < cubeRows.length; j++) {
      const row = cubeRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        if (ch === "K") {
          fillCell(g, ox + i, oy + j, K);
          continue;
        }
        const ti = topChars.indexOf(ch);
        if (ti >= 0) {
          const r = Math.floor(ti / 3), c = ti % 3;
          const shine = glint >= 2 && glint <= 7 && (r + c) === (glint - 2);
          fillCell(g, ox + i, oy + j, shine ? "#ffffff" : PAL[top[r][c]]);
          continue;
        }
        const li = leftChars.indexOf(ch);
        if (li >= 0) {
          const r = Math.floor(li / 3), c = li % 3;
          const shift = r === 0 && local === 4;
          fillCell(g, ox + i, oy + j, shift ? "#ffffff" : PAL[left[r][c]]);
          continue;
        }
        const ri = rightChars.indexOf(ch);
        if (ri >= 0) {
          const r = Math.floor(ri / 3), c = ri % 3;
          const shift = r === 0 && local === 4;
          fillCell(g, ox + i, oy + j, shift ? PAL[right[r][c]] : SHADE[right[r][c]]);
        }
      }
    }

    // 回転時のきらめき星
    if (local >= 4 && local <= 6) {
      g[3 * S + 19] = "#ffffff";
      if (local === 5) {
        g[3 * S + 18] = "#ffd438";
        g[3 * S + 20] = "#ffd438";
        g[2 * S + 19] = "#ffd438";
        g[4 * S + 19] = "#ffd438";
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return toy_rubik_cube_mini_8bit;
}
]);
