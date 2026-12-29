window.pixelBatch("7251-8bit",[
function(){
const sumo_kesho_mawashi_8bit = (() => {
  // 金刺繍の華やかな化粧まわし　12fps・48コマ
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
    N: "#243b85", n: "#18255c", L: "#3454b0", H: "#4e73d6",
    G: "#dfa126", Y: "#ffd14a", W: "#fff099", d: "#a66b14",
    r: "#e64552"
  };

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const gleam = (f / N) * 20 - 3;

    // 深い群青の帯と金の波・太陽の刺繍（中央x=12で左右対称）
    art(3, 3, [
      "HHHLLLLNNNNNNNNnnd",
      "LLLNNNNNNNNNNNNnnn",
      "..rGGGGGGGGGGGGG..",
      "..GYNNYNNWYNNNYd..",
      "..GNNNYWWYWWNNNd..",
      "..GNLNNYYYYYNNnd..",
      "..GNNNWYYNYYWNnd..",
      "..GNWYNNWYNNWYnd..",
      "..GYGGWWGGGWWGYd..",
      "..GNGGGGGGGGGGnd..",
      "..GYYYYYYYYYYYYd..",
      "..dGGGGGGGGGGGGd.."
    ], PAL);

    // 刺繍面を斜めに走る金の艶
    for (let y = 6; y <= 13; y++) {
      for (let x = 6; x <= 18; x++) {
        const d = (x - 6) + (y - 6) * 0.8 - gleam;
        if (d >= 0 && d < 1.3 && (g[y * S + x] === "#ffd14a" || g[y * S + x] === "#dfa126")) {
          px(x, y, "#fffdf0");
        }
      }
    }

    // 堂々と左右へゆったり揺れる黄金の房飾り（等間隔5本）
    const tasselXs = [6, 9, 12, 15, 18];
    for (let i = 0; i < tasselXs.length; i++) {
      const bx = tasselXs[i];
      const sway = Math.sin(a - i * 0.45);
      for (let k = 0; k < 6; k++) {
        const dx = k >= 4 ? Math.round(sway * 1.1) : (k >= 2 ? Math.round(sway * 0.5) : 0);
        const col = k === 0 ? "#e64552" : (k === 5 ? "#a66b14" : (k === 4 ? "#fff099" : "#ffd14a"));
        px(bx + dx, 15 + k, col);
      }
    }

    // きらめき
    if (f >= 6 && f <= 12) dot(12, 7, "#fffdf0");
    if (f >= 24 && f <= 30) dot(14, 11, "#fff099");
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
return sumo_kesho_mawashi_8bit;
},
function(){
const bent_plywood_sheet_8bit = (() => {
  // 美しく曲がる積層合板の波板　12fps・48コマ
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

  const PLIES = ["#fae4bc", "#754222", "#f2d8aa", "#8c532a", "#fff0cf"];

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const flex = 2.6 + Math.sin(a) * 0.65;
    const sheenU = (f / N) * 1.4 - 0.2;

    function waveY(u) {
      return 12.6 - Math.sin(u * Math.PI * 2) * flex - Math.cos(u * Math.PI * 1.2) * 0.6;
    }

    // 奥へ広がる隙間のない滑らかな白木S字曲面
    const dMax = 4;
    for (let d = dMax; d >= 0; d--) {
      const v = d / dMax;
      for (let x = 3; x <= 16; x++) {
        const u = (x - 3) / 13;
        const y0 = Math.round(waveY(u) - d);
        const yNext = d > 0 ? Math.round(waveY(u) - (d - 1)) : y0 + 1;
        const pxX = x + d;
        const sheen = Math.abs(u - sheenU + v * 0.14) < 0.11;
        let col = d === dMax ? "#fae6bf" : (u < 0.45 ? "#f2d4a0" : "#e3b67c");
        if (d === 2 || d === 3) {
          col = sheen ? "#fff8e6" : (d === 2 ? "#c9935a" : "#e3b67c");
        } else if (sheen) {
          col = "#fff8e6";
        }
        // 横隣との隙間も埋めて滑らかな面にする
        px(pxX, y0, col);
        px(pxX - 1, y0, col);
        if (yNext > y0 + 1) px(pxX, y0 + 1, col);
      }
    }

    // 手前の厚い断面にくっきり並ぶ積層縞（5層）
    for (let x = 3; x <= 16; x++) {
      const u = (x - 3) / 13;
      const y0 = Math.round(waveY(u));
      const sheen = Math.abs(u - sheenU) < 0.09;
      for (let k = 0; k < 5; k++) {
        let col = PLIES[k];
        if (sheen && k % 2 === 0) col = "#fff8e6";
        px(x, y0 + k, col);
      }
    }

    // 右端の折り込み厚み
    const rxEnd = 16;
    const ryEnd = Math.round(waveY(1));
    for (let d = 1; d <= 4; d++) {
      const ry = ryEnd - d;
      for (let k = 0; k < 4; k++) {
        px(rxEnd + d, ry + k + 1, k % 2 === 0 ? "#c9935a" : "#754222");
      }
    }

    // 滑らかな木の光沢キラリ
    if (sheenU >= 0.15 && sheenU <= 0.78) {
      const gx = Math.round(5 + sheenU * 12);
      const gy = Math.round(waveY(sheenU) - 2);
      dot(gx, gy, "#fff8e6");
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
return bent_plywood_sheet_8bit;
},
function(){
const rotifer_wheel_microbe_8bit = (() => {
  // 頭頂の輪が回るワムシ微生物　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f2338";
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

  function wheel(cx, cy, spin, dir) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 5) continue;
        px(cx + dx, cy + dy, d2 === 0 ? "#3a7c9e" : (dx + dy < 0 ? "#d4f7ff" : "#64b5d1"));
      }
    }
    // くるくる回る繊毛のきらめき
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + spin * dir;
      const wx = cx + Math.round(Math.cos(ang) * 2.4);
      const wy = cy + Math.round(Math.sin(ang) * 2.2);
      px(wx, wy, i % 2 === 0 ? "#f7fdff" : "#9ce0f0");
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const bob = Math.sin(a * 2) > 0.45 ? -1 : 0;
    const spin = a * 2;
    const toeSway = Math.sin(a) > 0.4 ? 1 : Math.sin(a) < -0.4 ? -1 : 0;

    // 透き通る淡い水色の細長い体（なめらかな左右対称シルエット）
    const bodyRows = [
      "...aaAAaa...",
      "..AAWWWWAA..",
      ".AAWerrWWAA.",
      ".AWWWJJWWaA.",
      "AWWWwWWwwaAA",
      "AWWWggGwwaAA",
      "AWWWgGGwwaAA",
      ".AWWggGwsaA.",
      "..AAWWwsaA..",
      "...aAAssa..."
    ];
    const pal = {
      A: "#9ce0f0", a: "#64b5d1", s: "#3a7c9e",
      W: "#d4f7ff", w: "#f7fdff",
      e: "#ff4d6d", r: "#9e1c3a",
      J: Math.sin(a * 4) > 0 ? "#dec7ed" : "#8c6c9e",
      g: "#aae098", G: "#69b578"
    };
    bodyRows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(6 + i, 8 + j + bob, pal[row[i]]);
      }
    });

    // 下端の尾脚と二股の指
    px(11, 18 + bob, "#9ce0f0");
    px(12, 18 + bob, "#64b5d1");
    px(10 + toeSway, 19 + bob, "#64b5d1");
    px(13 + toeSway, 19 + bob, "#3a7c9e");
    px(9 + toeSway, 20 + bob, "#3a7c9e");
    px(14 + toeSway, 20 + bob, "#3a7c9e");

    // 頭頂に並ぶ二つの回る繊毛輪
    wheel(8, 6 + bob, spin, -1);
    wheel(15, 6 + bob, spin, 1);

    // 繊毛輪へ吸い込まれる小さな水流粒
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const p = ((f / N) + i * 0.25) % 1;
      const sx = 11.5 + side * 7.5;
      const sy = 2 + (i > 1 ? 1 : 0);
      const ex = 11.5 + side * 2.0;
      const ey = 6.5 + bob;
      const dx = Math.round(sx + (ex - sx) * p);
      const dy = Math.round(sy + (ey - sy) * p);
      dot(dx, dy, p > 0.6 ? "#ffffff" : "#8ee4fa");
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
return rotifer_wheel_microbe_8bit;
},
function(){
const ceramic_tea_bag_dish_8bit = (() => {
  // 急須形の小さなティーバッグ受け皿　12fps・48コマ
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
    H: "#ffffff", L: "#f2f6fc", M: "#dde6f2", D: "#b8c8db", d: "#8c9eb5",
    b: "#6ea3d4", B: "#326296",
    t: "#d1782e", T: "#994b1e", e: "#5e2b14",
    p: "#e3cfa8", P: "#bfa07c", s: "#8f623d"
  };

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const sway = Math.sin(a) > 0.35 ? 1 : Math.sin(a) < -0.35 ? -1 : 0;

    // 急須形の白い磁器ミニ小皿（左に注ぎ口・右に耳手・上に蓋つまみ）
    art(3, 6, [
      "......HH........",
      ".....HMMb.......",
      ".HH.HbbbbH.HHH..",
      "HLLbLLMMMMMbMMH.",
      ".DLLbttPPpbMM.D.",
      "..DLBtePPPMB.MD.",
      "...LBTpPPsTBMD..",
      "...LBBTTTTBBd...",
      "....dDDMMMDd...."
    ], PAL);

    // 紅茶の艶ゆらぎ
    px(8 + (Math.sin(a) > 0 ? 1 : 0), 10, "#ffffff");

    // そっと揺れる糸とティーバッグのタグ
    const tx = 17 + sway;
    px(13, 12, "#fff8e6");
    px(14, 13, "#a38e73");
    px(15 + Math.round(sway * 0.5), 14, "#fff8e6");
    px(16 + sway, 15, "#a38e73");

    art(tx - 1, 16, [
      "lGl",
      "GYG",
      "dGd"
    ], { l: "#9be0b5", G: "#4da374", Y: "#f0bf3d", d: "#2e6b4e" });

    // ほんのり立ち昇る湯気
    for (let k = 0; k < 3; k++) {
      if ((k + Math.floor(f / 5)) % 4 >= 2) continue;
      dot(10 + (k % 2), 4 - k, "#9da8bf");
      dot(13 - (k % 2), 5 - k, "#f5f9ff");
    }

    // 縁のきらめき
    if (f >= 18 && f <= 24) dot(6, 8, "#ffffff");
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
return ceramic_tea_bag_dish_8bit;
},
function(){
const elastic_bandage_clip_8bit = (() => {
  // 包帯を留める小さな金属クリップ　12fps・48コマ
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

  function plate(x0, sheen) {
    for (let j = 0; j < 10; j++) {
      const y = 7 + j;
      for (let i = 0; i < 3; i++) {
        const x = x0 + i;
        let col = "#9cadc2";
        if (j === 0) col = "#f2f8ff";
        else if (j === 1) col = "#ccd8e8";
        else if (j === 9) col = "#404d5e";
        else if (j === 8) col = "#68788f";
        else if (i === 1) col = j % 2 === 0 ? "#ccd8e8" : "#68788f";
        if (Math.abs(x + y * 0.6 - sheen) < 1.3) col = "#ffffff";
        px(x, y, col);
      }
    }
  }

  function claws(edgeX, dir, pinch) {
    const ys = [8, 11, 14];
    for (const y of ys) {
      px(edgeX + dir, y, "#f2f8ff");
      px(edgeX + dir * 2, y + pinch, "#ccd8e8");
      px(edgeX + dir, y + 1 + pinch, "#68788f");
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const contract = Math.sin(a * 2) < -0.2 ? 1 : 0;
    const pinch = contract;
    const sheen = (f / N) * 28;

    // 占有率75%〜83.3%内に収める（最大幅20px・最小幅18px）
    const lx = 5 + contract;
    const rx = 16 - contract;

    // 左右に噛み合う金属の極小爪
    claws(lx, -1, pinch);
    claws(rx + 2, 1, pinch);

    // 茶色い伸縮ゴム帯（リブ織り模様）
    for (let x = lx + 3; x <= rx - 1; x++) {
      const u = (x - (lx + 3)) / Math.max(1, rx - lx - 4);
      const arch = Math.sin(u * Math.PI) > 0.4 ? -1 : 0;
      for (let y = 8 + arch; y <= 15 + arch; y++) {
        const rib = (y - arch) % 2 === 0;
        let col = rib ? "#ad7653" : "#7d4f37";
        if (y === 8 + arch) col = "#ebd0b0";
        else if (y === 15 + arch) col = "#523122";
        else if (x === lx + 3 || x === rx - 1) col = "#523122";
        else if (rib && ((x + contract) % 2 === 0)) col = "#d19c73";
        px(x, y, col);
      }
    }

    // 両端のアルミ留め板
    plate(lx, sheen);
    plate(rx, sheen);

    // 金属のキラリ
    if (f >= 10 && f <= 16) dot(lx + 1, 6, "#ffffff");
    if (f >= 28 && f <= 34) dot(rx + 1, 6, "#ffffff");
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
return elastic_bandage_clip_8bit;
},
function(){
const handheld_geiger_wand_8bit = (() => {
  // 持ち手と棒センサーの携帯線量計　12fps・48コマ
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

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const warn = (f >= 4 && f <= 11) || (f >= 24 && f <= 31);
    const peak = (f === 6 || f === 7 || f === 26 || f === 27);
    const jitter = Math.sin(a * 5) * 0.6 + Math.cos(a * 11) * 0.4;
    const nOff = Math.round((warn ? 1 : 0) + jitter * 1.1);

    // 黄色い線量計本体と持ち手
    art(3, 4, [
      ".hMMMMMm.",
      ".M.....m.",
      "HHHHHHHHr",
      "HmWWWWWmD",
      "HmWWWWRmD",
      "HmwwwwmmD",
      "HYyYYyyYD",
      "HddYYMMyD",
      "HYYyYMMMD",
      "HddYYyyyD",
      "HDDDDDDDm",
      "MMMMMMMMm"
    ], {
      H: "#fff094", Y: "#ffd242", y: "#ebae23", d: "#87590e", D: "#bd8215",
      W: "#f7f4e8", w: "#dcd5c0", R: "#d92638",
      h: "#a9b6d1", M: "#4e556b", m: "#323647",
      r: warn ? (peak ? "#ffffff" : "#ff4f5e") : "#691522"
    });

    // 白いアナログ針がぴくぴく振れる
    const tipX = Math.max(5, Math.min(8, 7 + nOff));
    px(7, 9, "#d92638");
    px(tipX, 7, "#251728");
    px(Math.round((7 + tipX) / 2), 8, "#251728");

    // 赤警告灯の点滅ドット
    if (warn) {
      px(11, 6, peak ? "#ffffff" : "#ff4f5e");
      dot(13, 5, peak ? "#ffc9cc" : "#ff4f5e");
      dot(12, 4, "#ff4f5e");
    }

    // 右の黒い円筒センサー棒
    art(17, 4, [
      "lMm",
      "lGm",
      "lMd",
      "lGm",
      "lMd",
      "lGm",
      "Wlm",
      "lmd",
      "Mmd",
      "lmd",
      "Mmd",
      ".m."
    ], {
      W: "#ffffff", l: "#a9b6d1", M: "#4e556b", m: "#323647", d: "#1e202b",
      G: warn ? "#8cd973" : "#1e202b"
    });

    // なめらかなカールコードで接続
    const cord = [
      [9, 16], [10, 18], [11, 17], [12, 19], [13, 18], [14, 19], [15, 18], [16, 19], [17, 17], [18, 16]
    ];
    for (let i = 0; i < cord.length; i++) {
      px(cord[i][0], cord[i][1], i % 2 === 0 ? "#75809c" : "#323647");
    }

    // センサー検出パルス
    if (warn) {
      dot(15, 6, peak ? "#fff094" : "#8cd973");
      dot(15, 8, peak ? "#ffffff" : "#8cd973");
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
return handheld_geiger_wand_8bit;
},
function(){
const garden_dibber_wooden_8bit = (() => {
  // 種まき穴を開ける先尖り木製棒　12fps・48コマ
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

  function scene(f) {
    let dy = 0;
    let crumb = -1;
    if (f >= 6 && f < 13) {
      dy = [1, 2, 2, 2, 1, 0, 0][f - 6];
      if (f >= 7 && f <= 10) crumb = f - 7;
    } else if (f >= 24 && f < 31) {
      dy = [1, 2, 2, 2, 1, 0, 0][f - 24];
      if (f >= 25 && f <= 28) crumb = f - 25;
    }
    const cordSway = Math.sin(f * Math.PI * 2 / 24) > 0.35 ? 1 : 0;

    // 地面の小さな土山と若葉の芽
    art(6, 17, [
      "...lMMkkkMMMl.g..",
      "..lMMMMMMMMMMLG..",
      ".sMMMMMMMMMMMMs..",
      "ssDDDDDDDDDDDDss."
    ], {
      l: "#9c6747", M: "#754934", s: "#523225", D: "#36201a", k: "#251728",
      g: "#7fc44b", G: "#3e7330"
    });
    px(17, 16, "#7fc44b");
    px(19, 16, "#7fc44b");

    // 握り柄から垂れる革ひも
    px(5, 7 + dy, "#d9724e");
    px(4, 8 + dy, "#a3472e");
    px(4 + cordSway, 9 + dy, "#a3472e");
    px(5 + cordSway, 10 + dy, "#d9724e");

    // L字型の白木柄と真鍮の先金
    const sheen = (f / N) * 10 - 2;
    art(5, 3 + dy, [
      ".HHHHHHHHH.",
      "HLLLLLLLMmD",
      "MMMMMMMMmDD",
      "......LMmD.",
      "......LMdD.",
      "......LMmD.",
      "......LMdD.",
      "......BYbD.",
      "......BYb..",
      "......yYb..",
      ".......Y...",
      ".......y..."
    ], {
      H: "#fae0b4", L: "#e8c08a", M: "#cc965e", m: "#a36c3e", D: "#734728", d: "#523225",
      B: "#fff09e", Y: "#ffcf54", y: "#de9e2c", b: "#a36e1c"
    });

    // 真鍮先の艶スライド
    const sy = 10 + dy + Math.round(sheen);
    if (sy >= 10 + dy && sy <= 13 + dy) px(12, sy, "#ffffff");

    // 土を突いた時の小さな土粒
    if (crumb >= 0) {
      dot(10 - crumb, 16 - (crumb < 2 ? 1 : 0), "#9c6747");
      dot(15 + crumb, 16 - (crumb < 2 ? 1 : 0), "#754934");
    }

    // 先金のきらめき
    if (f >= 14 && f <= 20) dot(11, 13 + dy, "#ffffff");
    if (f >= 34 && f <= 40) dot(14, 12 + dy, "#fff09e");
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
return garden_dibber_wooden_8bit;
},
function(){
const treasure_clue_map_play_8bit = (() => {
  // 赤いバツ印の宝探し地図遊び　12fps・48コマ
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

  const TRAIL = [[6, 15], [8, 14], [10, 14], [11, 12], [13, 10]];

  function scene(f) {
    const active = Math.floor((f % 24) / 3);
    let xBounce = 0;
    if (f >= 16 && f <= 26) xBounce = [0, -1, -2, -2, -1, 0, 0, -1, -1, 0, 0][f - 16];
    else if (f >= 40 && f <= 45) xBounce = [0, -1, -1, 0, 0, 0][f - 40];

    // 端が少し丸まった茶色の宝探し地図
    art(3, 4, [
      "..............MMHH",
      ".SHHLLHHLLHHHLLMHL",
      ".SsLLLLLmLLLLLLLLM",
      ".SSLLLLmMmLLLLLLLM",
      ".LLLLtLLLLLLLLLLLM",
      ".MLLLLLLLLLLLLLLLM",
      "dMLLLLgLLLLLLLLLLM",
      "dMLLLgGgLLLLLLLLLM",
      "dMLLLLtLLLLLgLLLLM",
      "dMLLLLLLLLLgGgLLMM",
      "dMLLkLLLLLLLtLsSLL",
      "dMLLLLLLLLLLLSSMd.",
      "dMMMMMMMMMMMMMMMd.",
      "ddDDDDDDDDDDDDDD.."
    ], {
      H: "#faebc4", L: "#e8c68e", M: "#cf9b60", D: "#a8703f", d: "#784b28",
      S: "#76b8c4", s: "#aae0e8",
      m: "#bd8a54", g: "#64a654", G: "#366b38", t: "#523120",
      k: "#523120"
    });

    // 順に光る点線ルート
    for (let i = 0; i < TRAIL.length; i++) {
      const [tx, ty] = TRAIL[i];
      const col = active === i ? "#fff8ba" : (active === i + 1 ? "#ffcf3d" : "#523120");
      px(tx, ty, col);
    }

    // ぴょこんと弾む赤いバツ印
    const xc = 15, yc = 8 + xBounce;
    const xCols = [
      [-2, -2, "#ffbfc4"], [-1, -1, "#ff5764"], [0, 0, "#d92538"], [1, 1, "#d92538"], [2, 2, "#871625"],
      [2, -2, "#ff5764"], [1, -1, "#ff5764"], [-1, 1, "#d92538"], [-2, 2, "#871625"]
    ];
    for (const [dx, dy, c] of xCols) {
      px(xc + dx, yc + dy, c);
    }

    // 弾んだ時のわくわく星きらめき
    if (f >= 17 && f <= 25) {
      dot(19, 4, "#ffe04a");
      if (f >= 19 && f <= 23) dot(12, 4, "#fff8ba");
    } else if (f >= 40 && f <= 44) {
      dot(19, 5, "#ffe04a");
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
return treasure_clue_map_play_8bit;
},
function(){
const key_lime_pie_slice_8bit = (() => {
  // 爽やかな緑のキーライムパイ　12fps・48コマ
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
    W: "#ffffff", w: "#eff4fa", s: "#d1dceb",
    r: "#3a8f3d", R: "#1f592e", z: "#73c74e", p: "#d6f58c",
    h: "#f8ffe0", H: "#e8faae", L: "#cbed7d", M: "#a3d658", D: "#75ad3e",
    C: "#dea154", c: "#ba7636", B: "#854c21", b: "#542d13", F: "#f5cd84"
  };

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const sway = Math.sin(a) > 0.4 ? 1 : Math.sin(a) < -0.4 ? -1 : 0;
    const sheen = (f / N) * 20 - 3;

    // クッキー土台・キーライム緑フィリング・白いホイップ絞り
    art(3, 5, [
      "............zrr...",
      "..........WWWprR..",
      ".........WWWWLpB..",
      "........wwWWwsFCc.",
      "......HHHLsssFCCB.",
      "....HHLLLLLMMcCCB.",
      "..HHLLLLLLMMMccCB.",
      ".hhLLLLLLMMMMcCcB.",
      "hMMMMMMMMMMMMcCCB.",
      "MMMMMMMMMMMDcCCb..",
      "CCMMMMMMDDDcccBb..",
      ".FCCcccCCCBBBBb...",
      "...BcccBBBBbb....."
    ], PAL);

    // 涼やかに流れるフィリングの艶
    for (let y = 10; y <= 14; y++) {
      for (let x = 4; x <= 14; x++) {
        const cur = g[y * S + x];
        if (cur === "#cbed7d" || cur === "#a3d658" || cur === "#e8faae") {
          const d = (x - 4) + (y - 10) * 0.7 - sheen;
          if (d >= 0 && d < 1.5) px(x, y, "#f8ffe0");
        }
      }
    }

    // 揺れるライム皮の飾り
    px(8 + sway, 11, "#3a8f3d");
    px(9 + sway, 11, "#a8eb5e");
    px(11, 10, "#1f592e");
    px(6 + Math.round(sway * 0.5), 12, "#73c74e");

    // 爽やかなキラリ
    if (f >= 10 && f <= 16) dot(8, 12, "#ffffff");
    if (f >= 28 && f <= 34) dot(14, 6, "#ffffff");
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
return key_lime_pie_slice_8bit;
},
function(){
const park_exercise_twister_8bit = (() => {
  // 公園の健康ひねり運動ボード　12fps・48コマ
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

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const spin = Math.sin(a) * 0.85;
    const cosS = Math.cos(spin);
    const sinS = Math.sin(spin);

    // 地面の金属台座
    rect(8, 19, 8, 2, "#8896ab");
    px(8, 19, "#cbd6e6");
    px(15, 20, "#4e596b");
    px(9, 20, "#ffffff");
    px(14, 20, "#ffffff");

    // 黄色と青の左右対称な手すり柱
    art(5, 3, [
      "......Bb......",
      "..BbHYHYyHBm..",
      "..BbH.WW.HmB..",
      "..Bb..HY..mB..",
      "..Bb..HY..mB..",
      "...yHHHYyHy...",
      "......HY......",
      "......HY......",
      "......HY......",
      "......HY......",
      "......HY......"
    ], {
      H: "#fff39e", Y: "#ffd645", y: "#bd7d12",
      B: "#61a6f7", b: "#3278db", m: "#1e4ea8",
      W: "#ffffff"
    });

    // 青い丸い回転ステップ円盤
    const cx = 11.5, cy = 15.5;
    for (let y = 14; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        const u = (x - cx) / 7.5;
        const v = (y - (cy + 1)) / 2.6;
        if (u * u + v * v <= 1.0) px(x, y, y === 18 ? "#122e6e" : "#1e4ea8");
      }
    }
    for (let y = 13; y <= 17; y++) {
      for (let x = 4; x <= 19; x++) {
        const u = (x - cx) / 7.5;
        const v = (y - cy) / 2.4;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          px(x, y, d2 > 0.72 ? (u + v < 0 ? "#a8d4ff" : "#1e4ea8") : (u + v < -0.2 ? "#61a6f7" : "#3278db"));
        }
      }
    }

    // くるりと回転する黄色い足跡パッド
    px(11, 15, "#fff39e");
    px(12, 15, "#ffd645");
    for (const side of [-1, 1]) {
      const fx = Math.round(cx + side * 3.8 * cosS);
      const fy = Math.round(cy + side * 1.6 * sinS);
      px(fx, fy - 1, "#fff39e");
      px(fx, fy, "#ffd645");
      px(fx + (side < 0 ? 1 : -1), fy, "#ebae23");
      px(fx, fy + 1, "#bd7d12");
    }

    // 回転方向を示す小さな動きのきらめき
    if (Math.cos(a) >= 0) dot(20, 15, "#a8d4ff");
    else dot(3, 15, "#a8d4ff");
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
return park_exercise_twister_8bit;
}
]);
