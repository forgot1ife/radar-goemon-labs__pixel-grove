window.pixelBatch("9061-8bit",[
function(){
const sport_basketball_8bit = (() => {
  // バスケットボール　12fps・24コマ
  const S = 24, N = 24;
  const K = "#23172b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function ball(cx, cy, rx, ry, seamShift) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1.0) continue;
        // 鮮やかなオレンジ球体シェーディング
        const light = -nx * 0.55 - ny * 0.65;
        let col = "#f5721d";
        if (light > 0.72) col = "#ffd875";
        else if (light > 0.30) col = "#ff9d2e";
        else if (light < -0.58) col = "#942812";
        else if (light < -0.20) col = "#cc4414";
        // すっきり細めのシームライン
        const sx = nx + seamShift * 0.1;
        const vLine = Math.abs(Math.round(x - cx)) === 0;
        const hLine = Math.abs(Math.round(y - cy)) === 0;
        const cLeft = Math.abs(Math.hypot(sx + 1.02, ny) - 0.72) < 0.095;
        const cRight = Math.abs(Math.hypot(sx - 1.02, ny) - 0.72) < 0.095;
        if (vLine || hLine || cLeft || cRight) col = "#2a1624";
        px(x, y, col);
      }
    }
    // 左上の小さな光沢ハイライト
    px(cx - 2.6, cy - 2.8, "#ffe48f");
  }

  function scene(f) {
    // f=0が丸くきれいな空中姿勢になるよう位相を調整
    const ph = (f + 6) % 12;
    const bounce = Math.sin((ph / 12) * Math.PI);
    const sq = (ph === 0 || ph === 11);
    const rx = sq ? 6.8 : 6.2;
    const ry = sq ? 5.3 : 6.2;
    const cy = sq ? 13.5 : (12.2 - bounce * 4.0);
    const spin = Math.sin((f / N) * Math.PI * 2);

    // 床影（弾み具合に合わせて伸縮）
    const sw = sq ? 6 : Math.round(3 + (1 - bounce) * 2.5);
    for (let x = 11 - sw + 1; x <= 12 + sw - 1; x++) {
      dot(x, 20, Math.abs(x - 11.5) < sw - 1.5 ? "#504766" : "#6c6382");
    }
    if (sq) {
      dot(3, 18, "#ffd97d"); dot(20, 18, "#ffd97d");
    }
    ball(11.5, cy, rx, ry, spin);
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
return sport_basketball_8bit;
},
function(){
const sport_baseball_glove_8bit = (() => {
  // 野球グローブと球　12fps・24コマ
  const S = 24, N = 24;
  const K = "#241628";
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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

  const glovePal = {
    L: "#f0a454", B: "#c87132", D: "#8f4720", S: "#5e2a16", T: "#f7c479"
  };
  const gloveRows = [
    "......LL.LL.LL...",
    ".....LBLLBLLBL...",
    ".....LBBDBBBDBLL.",
    ".LL..LBDBBBBDBBL.",
    "LBL..BBBBBBBBDBB.",
    "LBB..BDDBBBBBDBB.",
    ".BBB.BDDDDDBBDDB.",
    ".BBBBDDDDDDDDBDB.",
    "..BBBDSSSSSDDBDB.",
    "...BBDSSSSSDDDDB.",
    "...BBDDDDDDDDDB..",
    "....BDDDDDDDBBB..",
    ".....BBTBTBBBB...",
    "......BBBBBBB...."
  ];
  const ballPal = {
    W: "#fffdf7", C: "#d4dce8", R: "#de2c35"
  };
  // くっきり分離した赤い縫い目カーブ
  const ballRows = [
    "..WWW..",
    ".WRWWR.",
    "WWRWWRW",
    "WWRWWRC",
    "WWRWWRW",
    ".CRWWC.",
    "..CCC.."
  ];
  const ballRowsAlt = [
    "..WWW..",
    ".WWWRW.",
    "WRWWWRW",
    "RWWWWRC",
    "WRWWWRW",
    ".CWWRC.",
    "..CCC.."
  ];

  function scene(f) {
    let ballDy = 0, gloveDy = 0;
    if (f >= 2 && f <= 12) {
      const p = (f - 2) / 10;
      ballDy = -Math.round(Math.sin(p * Math.PI) * 4);
    }
    if (f === 12 || f === 13) gloveDy = 1;
    art(3, 6 + gloveDy, gloveRows, glovePal);

    const bx = 8, by = 8 + ballDy + (gloveDy && ballDy === 0 ? 1 : 0);
    const br = (f >= 5 && f <= 9) ? ballRowsAlt : ballRows;
    if (ballDy < 0) {
      for (let j = 0; j < br.length; j++) {
        for (let i = 0; i < br[j].length; i++) {
          if (br[j][i] === ".") continue;
          const x = bx + i, y = by + j;
          for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            dot(x + ox, y + oy, K);
          }
        }
      }
      for (let j = 0; j < br.length; j++) {
        for (let i = 0; i < br[j].length; i++) {
          const c = ballPal[br[j][i]];
          if (c) dot(bx + i, by + j, c);
        }
      }
    } else {
      for (let j = 0; j < br.length; j++) {
        for (let i = 0; i < br[j].length; i++) {
          if (br[j][i] === ".") continue;
          px(bx + i, by + j, ballPal[br[j][i]]);
        }
      }
      // ボール下縁と上左右の区切り
      for (let i = 1; i <= 5; i++) dot(bx + i, by + 7, "#5e2a16");
      dot(bx + 1, by, K); dot(bx + 5, by, K);
    }

    // 手前の親指の重なり
    art(3, 6 + gloveDy, [
      "......",
      "......",
      "......",
      "......",
      "......",
      "......",
      "......",
      "......",
      "..BBB.",
      "...BB.",
      "...BB."
    ], glovePal);
    if (f === 12) {
      dot(6, 5, "#ffe47a"); dot(17, 4, "#ffe47a");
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
return sport_baseball_glove_8bit;
},
function(){
const sport_pingpong_set_8bit = (() => {
  // ピンポン玉と網　12fps・36コマ
  const S = 24, N = 36;
  const K = "#21162a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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

  function drawTable() {
    // きれいな青い卓球台（菱形）
    for (let y = 10; y <= 18; y++) {
      let x0, x1;
      if (y <= 14) {
        x0 = Math.round(11 - (y - 10) * 2.0);
        x1 = Math.round(12 + (y - 10) * 2.0);
      } else {
        x0 = Math.round(3 + (y - 14) * 2.0);
        x1 = Math.round(20 - (y - 14) * 2.0);
      }
      for (let x = x0; x <= x1; x++) {
        let col = y <= 13 ? "#3188f5" : "#226bd1";
        if (x === x0 || x === x1) col = "#f2f7ff";
        px(x, y, col);
      }
    }
    // 側面厚み（暗青＋赤アクセント）
    line(3, 15, 11, 19, "#153675");
    line(3, 16, 11, 20, "#d1323d");
    line(12, 19, 20, 15, "#0f2759");
    line(12, 20, 20, 16, "#961e2b");
    // 手前と奥の白縁
    line(3, 14, 11, 18, "#f2f7ff");
    line(12, 18, 20, 14, "#f2f7ff");
    // 控えめな中央ライン
    px(11, 12, "#d8ebff"); px(12, 12, "#d8ebff");
    px(11, 16, "#d8ebff"); px(12, 16, "#d8ebff");
  }

  function drawNet() {
    // 斜めの白いネット（上の白テープをくっきり）
    for (let i = 0; i <= 10; i++) {
      const x = 6 + i;
      const yBase = 16 - Math.round(i * 0.52);
      if (i === 0 || i === 10) {
        for (let h = 0; h <= 4; h++) dot(x, yBase - h, i === 0 ? "#4a5a7c" : "#2f3c59");
      } else {
        dot(x, yBase - 4, "#ffffff");
        dot(x, yBase - 3, "#d5e6ff");
        dot(x, yBase - 2, (i % 2 === 0) ? "#ffffff" : "#2359a8");
        dot(x, yBase - 1, (i % 2 === 1) ? "#d5e6ff" : "#1c478a");
        dot(x, yBase, "#243b6b");
      }
      if (i >= 1 && i <= 9) dot(x, yBase - 5, K);
    }
  }

  function drawBall(bx, by) {
    const rx = Math.round(bx), ry = Math.round(by);
    for (const [ox, oy] of [[0, -2], [1, -2], [-1, -1], [2, -1], [-1, 0], [2, 0], [0, 1], [1, 1]]) {
      dot(rx + ox, ry + oy, K);
    }
    dot(rx, ry - 1, "#ffdc5e");
    dot(rx + 1, ry - 1, "#ff8b1f");
    dot(rx, ry, "#ff7816");
    dot(rx + 1, ry, "#d94514");
  }

  function scene(f) {
    drawTable();
    // f=0がネット越えの見せ場になるよう位相オフセット
    const tf = (f + 6) % N;
    const forward = tf < 18;
    const p = forward ? (tf / 18) : ((tf - 18) / 18);
    const x = forward ? (5 + p * 12) : (17 - p * 12);
    const arc = Math.sin(p * Math.PI);
    const y = (12.5 - p * (forward ? 0.5 : -0.5)) - arc * 7.2;

    // 台上の影
    const sy = Math.round(13 + (forward ? (1 - p) : p) * 1.2);
    dot(Math.round(x), sy, "#153675");

    if (forward && p > 0.42) {
      drawNet();
      drawBall(x, y);
    } else if (!forward && p < 0.58) {
      drawNet();
      drawBall(x, y);
    } else {
      drawBall(x, y);
      drawNet();
    }
    if (tf === 0 || tf === 1) {
      dot(4, 14, "#fff6cc"); dot(7, 14, "#fff6cc");
    }
    if (tf === 18 || tf === 19) {
      dot(16, 12, "#fff6cc"); dot(19, 12, "#fff6cc");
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
return sport_pingpong_set_8bit;
},
function(){
const sport_badminton_racket_8bit = (() => {
  // バドミントンラケット　12fps・36コマ
  const S = 24, N = 36;
  const K = "#20172b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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

  function drawRacket(bob) {
    const dy = bob;
    // 斜め青フレームのラケット頭部（右上）
    const cx = 14.5, cy = 8.5 + dy;
    for (let y = 2 + dy; y <= 15 + dy; y++) {
      for (let x = 8; x <= 21; x++) {
        const dx = x - cx, ry = y - cy;
        // 45度傾けた楕円座標
        const u = (dx + ry) * 0.7071;
        const v = (dx - ry) * 0.7071;
        const d = (u * u) / (3.9 * 3.9) + (v * v) / (5.4 * 5.4);
        if (d <= 1.0 && d >= 0.56) {
          const col = (dx < 0 && ry < 0) ? "#6ac2ff" : (dx > 1.5 || ry > 1.5) ? "#1b4fa8" : "#2e84f2";
          px(x, y, col);
        } else if (d < 0.56) {
          // 格子ガット
          const net = ((x + y) % 2 === 0) || ((x - y + 24) % 2 === 0);
          px(x, y, (x % 2 === 0 && y % 2 === 0) ? "#f4f9ff" : (net ? "#bfd8f7" : "#6c86b0"));
        }
      }
    }
    // ジョイントと細いシャフト
    line(11, 12 + dy, 7, 16 + dy, "#2e84f2");
    line(11, 13 + dy, 7, 17 + dy, "#18418c");
    // グリップ（白＋青ライン）
    line(6, 17 + dy, 4, 19 + dy, "#e8f2ff");
    line(7, 17 + dy, 5, 19 + dy, "#a6bcd9");
    px(4, 19 + dy, "#2e84f2");
    px(5, 19 + dy, "#18418c");
  }

  function drawShuttle(sx, sy, wag) {
    // 羽根部分（上・左に開く白羽根）
    const rows = wag > 0 ? [
      "W.W.W",
      ".WSWS",
      ".WWCW",
      "..CC.",
      "..RR."
    ] : wag < 0 ? [
      "W.W.W",
      "WSWS.",
      "WCWW.",
      "..CC.",
      "..RR."
    ] : [
      "W.W.W",
      "SWWWS",
      ".WWC.",
      "..CC.",
      "..RR."
    ];
    const pal = { W: "#ffffff", S: "#c2d4ed", C: "#f7ecd5", R: "#e03a43" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(sx + i, sy + j, pal[row[i]]);
      }
    });
    // コルク丸み
    px(sx + 2, sy + 5, "#fff4db");
    px(sx + 3, sy + 5, "#d9c29e");
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const floatY = Math.round(Math.sin(t) * 1.4);
    const wag = Math.sin(t * 2) > 0.35 ? 1 : (Math.sin(t * 2) < -0.35 ? -1 : 0);
    const rBob = Math.sin(t - 0.8) > 0.55 ? 1 : 0;
    drawRacket(rBob);
    drawShuttle(3, 5 + floatY, wag);
    // 軽快な煌めき
    if (f >= 16 && f <= 20) dot(11, 5, "#fff49e");
    if (f >= 3 && f <= 6) dot(6, 3, "#e0f6ff");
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
return sport_badminton_racket_8bit;
},
function(){
const sport_bowling_pin_ball_8bit = (() => {
  // ボウリングの球とピン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#21162a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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

  const pinRows = [
    ".WW.",
    "WWWC",
    ".RR.",
    ".WW.",
    ".RR.",
    "WWWC",
    "WWWC",
    "WWWC",
    "WWCC",
    ".WC."
  ];
  const pinPal = { W: "#ffffff", C: "#b8c9e0", R: "#e3323b" };

  function drawPin(x, y, tilt) {
    pinRows.forEach((row, j) => {
      const shift = j < 4 ? tilt : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i + shift, y + j, pinPal[row[i]]);
      }
    });
  }

  function drawBall(cx, cy, roll) {
    const r = 4.6;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const nx = (x - cx) / r, ny = (y - cy) / r;
        if (nx * nx + ny * ny > 1.0) continue;
        const l = -nx * 0.55 - ny * 0.65;
        let c = "#2570e6";
        if (l > 0.62) c = "#8ce0ff";
        else if (l > 0.25) c = "#3d94ff";
        else if (l < -0.5) c = "#122f78";
        else if (l < -0.15) c = "#1948a8";
        px(x, y, c);
      }
    }
    const hx = Math.round(cx + roll * 0.7);
    const hy = Math.round(cy - 1);
    dot(hx - 1, hy, "#102045");
    dot(hx + 1, hy, "#102045");
    dot(hx, hy + 2, "#102045");
    dot(Math.round(cx - 2), Math.round(cy - 2), "#ffffff");
    dot(Math.round(cx - 1), Math.round(cy - 3), "#b3eeff");
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const tiltL = Math.sin(t) > 0.5 ? -1 : 0;
    const tiltR = Math.sin(t + Math.PI) > 0.5 ? 1 : 0;
    const tiltC = Math.sin(t * 2) > 0.65 ? 1 : (Math.sin(t * 2) < -0.65 ? -1 : 0);
    const sway = Math.round(Math.sin(t) * 0.9);
    for (let x = 4; x <= 19; x++) dot(x, 20, "#666280");
    drawPin(10, 3, tiltC);
    drawPin(4, 6, tiltL);
    drawPin(16, 6, tiltR);
    const bx = 11.5 + sway * 0.8, by = 14.5;
    for (let y = 9; y <= 20; y++) {
      for (let x = 6; x <= 17; x++) {
        const dx = x - bx, dy = y - by;
        const d = dx * dx + dy * dy;
        if (d <= 5.5 * 5.5 && d >= 4.4 * 4.4) px(x, y, K);
      }
    }
    drawBall(bx, by, sway);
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
return sport_bowling_pin_ball_8bit;
},
function(){
const sport_dumbbell_pair_8bit = (() => {
  // 鉄アレイ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1f162b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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

  function hexWeight(x, y) {
    // 5x5 どっしり青い六角ウェイト
    const rows = [
      ".LLL.",
      "LBBBd",
      "LHBdd",
      "BBBDd",
      ".DDD."
    ];
    const pal = { L: "#7cd0ff", H: "#bae8ff", B: "#2b7de8", d: "#1a4da6", D: "#133070" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
      }
    });
  }

  function dumbbell(x, y) {
    for (let i = 0; i < 6; i++) {
      const bx = x + 3 + i;
      const by = y + 3 - Math.floor(i * 0.35);
      px(bx, by, "#edf4ff");
      px(bx, by + 1, "#8ca3c4");
    }
    hexWeight(x, y + 1);
    hexWeight(x + 8, y - 1);
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const lift1 = -Math.round((Math.sin(t) * 0.5 + 0.5) * 2);
    const lift2 = -Math.round((Math.sin(t + Math.PI) * 0.5 + 0.5) * 2);
    dumbbell(3, 5 + lift1);
    dumbbell(8, 14 + lift2);
    if (f >= 4 && f <= 8) {
      dot(15, 2, "#ffe57a"); dot(16, 2, "#fff8cf");
    }
    if (f >= 16 && f <= 20) {
      dot(20, 11, "#ffe57a"); dot(19, 10, "#fff8cf");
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
return sport_dumbbell_pair_8bit;
},
function(){
const sport_jump_rope_8bit = (() => {
  // 縄跳び　12fps・36コマ
  const S = 24, N = 36;
  const K = "#21162b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x < S - 3 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 1 && x < S - 2 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function handleLeft(x, y) {
    const rows = [
      ".YY.",
      "RLRR",
      "RDRR",
      "RLRR",
      "RDR.",
      ".CC."
    ];
    const pal = { Y: "#ffd45c", L: "#ff7466", R: "#e0313a", D: "#961b2a", C: "#78e3ff" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
      }
    });
  }

  function handleRight(x, y) {
    const rows = [
      ".YY.",
      "RRLR",
      "RRDR",
      "RRLR",
      ".RDR",
      ".CC."
    ];
    const pal = { Y: "#ffd45c", L: "#ff7466", R: "#e0313a", D: "#961b2a", C: "#78e3ff" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
      }
    });
  }

  function drawRope(phase) {
    // ふっくら丸いU字アーチが軽快に波打つ
    const swing = Math.sin(phase);
    const amp = 7.2 + swing * 2.0;
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = 4.5 + u * 14;
      const arch = Math.pow(Math.sin(u * Math.PI), 0.7);
      const wave = Math.sin(u * Math.PI * 2 - phase * 2) * 0.55;
      const y = 10 + arch * amp + wave;
      const glint = Math.abs(((u + phase / (Math.PI * 2)) % 1) - 0.5) < 0.1;
      px(x, y, glint ? "#dffaff" : "#2cc5f0");
      px(x, y + 1, "#187cb8");
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 1.0);
    drawRope(t);
    handleLeft(3, 5 + bob);
    handleRight(17, 5 - bob);
    if (f % 18 < 5) dot(11, 20, "#a6f2ff");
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
return sport_jump_rope_8bit;
},
function(){
const toy_teddy_bear_8bit = (() => {
  // テディベア　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261626";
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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

  const pal = {
    L: "#e8a866", B: "#c27a3e", D: "#8f5126",
    C: "#fff0cf", P: "#f29ca4", E: "#221426",
    R: "#e63544", r: "#a81c2b", H: "#ff808b"
  };

  const headRows = [
    ".BB......BB.",
    "BLCB.BB.BCLB",
    ".BBLLLLLLBB.",
    ".LLLLLLLLLL.",
    ".LLBLLLLBLL.",
    ".LLPCCCCPLL.",
    ".BBBCEECBBB.",
    "..BBCCCCBB..",
    "...DDDDDD..."
  ];

  const bodyRows = [
    "..HRrRrRH.",
    "..rRrrRrR.",
    ".BLLrRrLLB",
    "BLLCCCCLLB",
    "BBCCCCCCBB",
    ".BBCCCCBB.",
    ".BLLDDLLB.",
    "BCBB..BBCB",
    "BCCB..BCCB",
    ".BB....BB."
  ];

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const tilt = Math.sin(t) > 0.45 ? 1 : (Math.sin(t) < -0.45 ? -1 : 0);
    const waveL = Math.sin(t * 2) > 0 ? -1 : 0;
    const waveR = Math.sin(t * 2 + Math.PI) > 0 ? -1 : 0;
    const blink = (f === 22 || f === 23);

    art(7, 11, bodyRows, pal);
    // 左腕ふりふり
    px(5, 13 + waveL, "#c27a3e");
    px(6, 13 + waveL, "#e8a866");
    px(5, 14 + waveL, "#8f5126");
    px(6, 14 + waveL, "#c27a3e");
    // 右腕ふりふり
    px(17, 13 + waveR, "#c27a3e");
    px(18, 13 + waveR, "#c27a3e");
    px(17, 14 + waveR, "#8f5126");
    px(18, 14 + waveR, "#8f5126");

    // 頭（小さく傾く）
    const hx = 6 + tilt;
    art(hx, 3, headRows, pal);
    if (tilt > 0) {
      px(hx + 1, 3, "#e8a866");
      px(hx + 10, 4, "#8f5126");
    } else if (tilt < 0) {
      px(hx + 10, 3, "#e8a866");
      px(hx + 1, 4, "#8f5126");
    }
    if (blink) {
      px(hx + 3, 7, "#221426");
      px(hx + 8, 7, "#221426");
    } else {
      px(hx + 3, 7, "#221426");
      px(hx + 8, 7, "#221426");
      dot(hx + 3, 6, "#fff8e6");
      dot(hx + 8, 6, "#fff8e6");
    }
    px(hx + 5, 9, "#221426");
    px(hx + 6, 9, "#221426");

    // 首元の立体的な赤い蝶リボン＋結び目ハイライト
    dot(10, 11, "#e63544"); dot(13, 11, "#e63544");
    dot(11, 11, "#ff808b"); dot(12, 11, "#ff808b");
    dot(11, 12, "#a81c2b"); dot(12, 12, "#a81c2b");
    dot(10, 13, "#e63544"); dot(13, 13, "#a81c2b");

    if (f >= 10 && f <= 14) dot(20, 4, "#ffe985");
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
return toy_teddy_bear_8bit;
},
function(){
const toy_building_blocks_8bit = (() => {
  // 積み木セット　12fps・32コマ
  const S = 24, N = 32;
  const K = "#221629";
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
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

  const blueRows = [
    "LLLLLLL",
    "LBBBBB.",
    "LBBBBBd",
    "BBBBBBd",
    "BBBBBDd",
    "DDDDDDd"
  ];
  const greenRows = [
    "LLLLLLL",
    "LGGGGGd",
    "LGGGGGd",
    "GGGGGGd",
    "GGGGGDd",
    "DDDDDDd"
  ];
  const yellowRows = [
    "LLLLLLLL",
    "LYYYYYYd",
    "LYYYYYYd",
    "YYYYYYYd",
    "DDDDDDDd"
  ];
  const redTri = [
    "...RR...",
    "..LRRD..",
    ".LRRRRD.",
    "LRRRRRRD",
    "RRDDDDDD"
  ];

  function scene(f) {
    // 4..18で上の赤い三角積み木がぽんと弾む
    let hop = 0, wob = 0;
    if (f >= 4 && f <= 16) {
      const p = (f - 4) / 12;
      hop = Math.round(Math.sin(p * Math.PI) * 3);
      if (hop >= 2) wob = (f < 10) ? -1 : 1;
    }
    const squish = (f === 17 || f === 18) ? 1 : 0;

    // 底段：左青・右緑
    art(4, 15, blueRows, { L: "#75c4ff", B: "#2f7ee8", d: "#1a4b9e", D: "#14387a" });
    // 青右端の継ぎ目
    for (let y = 15; y <= 20; y++) px(10, y, "#14387a");
    art(12, 15, greenRows, { L: "#7ee88b", G: "#35b857", d: "#1e7a3a", D: "#145728" });
    // 中央継ぎ目ライン
    for (let y = 15; y <= 20; y++) px(11, y, K);

    // 中段：黄色の長方・円柱風ブロック
    art(7, 10 + squish, yellowRows, { L: "#fff08a", Y: "#f7c22d", d: "#cf8e16", D: "#a36610" });
    // 黄色と底段の境界線
    for (let x = 7; x <= 14; x++) px(x, 14 + squish, "#8a500c");

    // 上段：赤い三角積み木
    art(7 + wob, 5 - hop + squish, redTri, { L: "#ff8c7a", R: "#e6353f", D: "#9c1928" });
    if (hop === 0) {
      for (let x = 7; x <= 14; x++) px(x, 9 + squish, "#7a1420");
    }
    // 着地きらめき
    if (f === 17) {
      dot(6, 9, "#fff099"); dot(16, 9, "#fff099");
    }
    // 木のハイライトドット
    dot(5, 16, "#bce6ff");
    dot(13, 16, "#c2ffd0");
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
return toy_building_blocks_8bit;
},
function(){
const toy_rubber_ball_8bit = (() => {
  // カラフルゴムボール　12fps・32コマ
  const S = 24, N = 32;
  const K = "#21162a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const panelBase = ["#f03542", "#ffd230", "#2f80f0", "#32c459"];
  const panelLight = ["#ff858a", "#fff294", "#78c8ff", "#80f096"];
  const panelDark = ["#a81b2a", "#c98c10", "#1846a6", "#1a7a38"];

  function drawBall(cx, cy, rx, ry, rot) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1.0) continue;
        // 中心キャップを中央寄りに丸く配置
        const cdx = nx + 0.08, cdy = ny + 0.14;
        const light = -nx * 0.55 - ny * 0.65;
        if (cdx * cdx + cdy * cdy < 0.055) {
          px(x, y, light > 0.1 ? "#ffffff" : "#d0dbed");
          continue;
        }
        let ang = Math.atan2(cdy, cdx) + rot;
        if (ang < 0) ang += Math.PI * 2;
        const idx = Math.floor((ang / (Math.PI * 2)) * 4) % 4;
        let col = panelBase[idx];
        if (light > 0.58) col = panelLight[idx];
        else if (light < -0.35) col = panelDark[idx];
        px(x, y, col);
      }
    }
    px(cx - 2.4, cy - 2.8, "#ffffff");
  }

  function scene(f) {
    // f=0が丸くて元気な空中ポーズになるよう位相を調整
    const rot = ((f + 4) / N) * Math.PI * 2;
    const ph = (f + 8) % 16;
    const hop = Math.sin((ph / 16) * Math.PI);
    const sq = (ph === 0 || ph === 15);
    const rx = sq ? 6.6 : 5.8;
    const ry = sq ? 5.1 : 5.8;
    const cy = sq ? 13.7 : (12.2 - hop * 3.5);
    const sw = sq ? 5 : Math.round(2.5 + (1 - hop) * 2);
    for (let x = 11 - sw + 1; x <= 12 + sw - 1; x++) {
      dot(x, 20, Math.abs(x - 11.5) < sw - 1.5 ? "#504766" : "#6c6382");
    }
    drawBall(11.5, cy, rx, ry, rot);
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
return toy_rubber_ball_8bit;
}
]);
