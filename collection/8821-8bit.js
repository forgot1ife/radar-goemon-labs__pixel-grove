window.pixelBatch("8821-8bit",[
function(){
const drink_cold_brew_bottle_8bit = (() => {
  // 水出しコーヒー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1424";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    C: "#6e688c", c: "#453f5c", d: "#2e283f",
    W: "#ffffff", g: "#d8ebff", b: "#8ca4c4", s: "#5a6b8a",
    H: "#b86b32", M: "#6d341c", D: "#3b1912", E: "#240e0d",
    L: "#fffcf5", l: "#e8e0d4", a: "#c4bab0", B: "#592b1a", r: "#854b2c"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const tilt = Math.sin(ph) * 0.65;
    art(8, 3, [
      ".CCCCCC.",
      ".cCdcdc.",
      ".cdcdcd.",
      ".gWggbs.",
      "gWgggbbb",
      "Wggggbbb"
    ], PAL);

    // 肩から下のボトルガラス本体と珈琲液体
    for (let y = 8; y <= 20; y++) {
      const x0 = y === 8 ? 8 : 7;
      const x1 = y === 8 ? 15 : 16;
      for (let x = x0; x <= x1; x++) {
        const u = (x - 11.5) / 4.5;
        if (y === 20) {
          px(x, y, u < -0.3 ? PAL.g : (u < 0.35 ? PAL.b : PAL.s));
          continue;
        }
        if (y === 19) {
          px(x, y, u < -0.45 ? PAL.W : (u < 0.25 ? PAL.H : PAL.M));
          continue;
        }
        if (y >= 12 && y <= 17) {
          let c = u < -0.4 ? PAL.L : (u > 0.55 ? PAL.a : PAL.l);
          if (y === 12 || y === 17) c = u < 0.4 ? PAL.a : "#a89d92";
          px(x, y, c);
          continue;
        }
        const surfY = 9.3 + tilt * u;
        if (y < surfY) {
          px(x, y, u < -0.5 ? PAL.W : (u > 0.55 ? PAL.s : PAL.g));
        } else if (y < surfY + 1) {
          px(x, y, u < 0.2 ? PAL.H : PAL.M);
        } else {
          let c = PAL.M;
          if (u < -0.55) c = PAL.H;
          else if (u > 0.55) c = PAL.E;
          else if (u > 0.15) c = PAL.D;
          px(x, y, c);
        }
      }
    }
    // ガラス側面の光筋
    px(8, 9, PAL.W);
    px(8, 10, PAL.g);
    px(8, 11, PAL.g);
    px(8, 18, PAL.W);

    // 白ラベル中央の小さな豆マーク（文字なし）
    px(11, 14, PAL.r); px(12, 14, PAL.B);
    px(11, 15, PAL.B); px(12, 15, PAL.r);

    // ラベルを斜めに流れる光沢
    const sw = (f % 32) - 8;
    for (let j = 0; j < 4; j++) {
      const sx = 9 + sw - j;
      if (sx >= 8 && sx <= 15 && Math.abs(sx - 11.5) > 1.2) {
        px(sx, 13 + j, PAL.W);
      }
    }

    // ガラスのきらめき
    const t1 = (f + 4) % 48;
    const t2 = (f + 28) % 48;
    if (t1 < 8) {
      dot(4, 9, PAL.W);
      if (t1 >= 2 && t1 <= 5) {
        dot(3, 9, PAL.g); dot(5, 9, PAL.g);
        dot(4, 8, PAL.g); dot(4, 10, PAL.g);
      }
    }
    if (t2 < 8) {
      dot(19, 15, PAL.W);
      if (t2 >= 2 && t2 <= 5) {
        dot(18, 15, PAL.g); dot(20, 15, PAL.g);
        dot(19, 14, PAL.g); dot(19, 16, PAL.g);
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
return drink_cold_brew_bottle_8bit;
},
function(){
const drink_iced_tea_lemon_8bit = (() => {
  // アイスレモンティー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    M: "#318042", m: "#59bd5e", h: "#a2ed82",
    R: "#e09c12", r: "#ffd438", P: "#fff6cc", p: "#ffe466",
    W: "#ffffff", g: "#d8ebff", b: "#94b0cf", s: "#6780a3",
    A: "#ffe382", B: "#ffa930", C: "#d96c14", D: "#993612", E: "#611f0c",
    I: "#fff2bd", i: "#e8b454"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob1 = Math.round(Math.sin(ph) * 0.65);
    const bob2 = Math.round(Math.sin(ph + 2.1) * 0.65);

    // 右縁の輪切りレモン
    art(12, 3, [
      ".RRRrr.",
      "RPPpPPR",
      "RppPppR",
      "rPpppPr",
      "rppPppr",
      ".RrrRR."
    ], PAL);

    // 左上に添えたミントの葉
    const mb = Math.round(Math.sin(ph + 1.0) * 0.5);
    art(4, 3 + mb, [
      ".hm..m.",
      "hmM.hMm",
      ".mM.mM.",
      "..MMMM."
    ], PAL);

    // グラスと琥珀色の紅茶
    for (let y = 7; y <= 20; y++) {
      const inset = y >= 15 ? 1 : 0;
      const x0 = 6 + inset;
      const x1 = 15 - inset;
      for (let x = x0; x <= x1; x++) {
        const u = (x - 10.5) / 4.5;
        if (y === 20) {
          px(x, y, u < -0.2 ? PAL.g : (u < 0.4 ? PAL.b : PAL.s));
        } else if (y === 19) {
          px(x, y, u < -0.1 ? PAL.W : PAL.g);
        } else if (y === 7) {
          px(x, y, u < 0.2 ? PAL.W : PAL.g);
        } else if (y === 8) {
          px(x, y, u < -0.2 ? PAL.g : PAL.b);
        } else {
          const wave = Math.sin(u * 2.5 + ph * 2) * 0.4;
          const d = (y - 9 + wave) / 9;
          let c = PAL.C;
          if (d < 0.14) c = PAL.A;
          else if (u < -0.5) c = PAL.B;
          else if (u > 0.55) c = PAL.D;
          else if (d > 0.78) c = u > 0.1 ? PAL.E : PAL.D;
          else if (d < 0.35) c = PAL.B;
          px(x, y, c);
        }
      }
    }

    // 紅茶の中でゆらりと揺れる氷
    art(8, 10 + bob1, [
      "WI",
      "Ii"
    ], PAL);
    art(12, 12 + bob2, [
      "WI",
      "Ii"
    ], PAL);
    art(9, 15 - bob1, [
      "IW",
      "iI"
    ], PAL);

    // 液面の光沢とグラス左縁の白いハイライト
    for (let x = 7; x <= 14; x++) {
      px(x, 9, (x + Math.floor(f / 6)) % 4 === 0 ? PAL.W : PAL.A);
    }
    for (let y = 9; y <= 17; y++) {
      const lx = y >= 15 ? 7 : 6;
      px(lx, y, y === 13 ? PAL.g : PAL.W);
    }

    // きらめき
    const t1 = (f + 3) % 48;
    const t2 = (f + 27) % 48;
    if (t1 < 8) {
      dot(3, 12, PAL.A);
      if (t1 >= 2 && t1 <= 5) {
        dot(2, 12, PAL.W); dot(4, 12, PAL.W);
        dot(3, 11, PAL.W); dot(3, 13, PAL.W);
      }
    }
    if (t2 < 8) {
      dot(18, 13, PAL.g);
      if (t2 >= 2 && t2 <= 5) {
        dot(17, 13, PAL.W); dot(19, 13, PAL.W);
        dot(18, 12, PAL.W); dot(18, 14, PAL.W);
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
return drink_iced_tea_lemon_8bit;
},
function(){
const drink_pink_lemonade_8bit = (() => {
  // ピンクレモネード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    R: "#e3a114", r: "#ffd133", P: "#fff7cc", p: "#ffe76b",
    B: "#8f1336", b: "#e32952", k: "#ff9eb3",
    W: "#ffffff", g: "#dfebff", s: "#9fb2d1", d: "#6f80a3",
    L: "#ffe0ea", l: "#ffb0c8", M: "#f0658f", D: "#cc3365", E: "#991b48",
    I: "#fff2f6", i: "#ffd4e4"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 0.6);

    // 右縁の輪切りレモン
    art(12, 3, [
      ".RRrrr.",
      "RPPpPPR",
      "RppPppR",
      "rPpppPr",
      "rppPppr",
      ".RrrRR."
    ], PAL);

    // グラス上部・胴体・脚・台座
    art(6, 7, [
      "WWWWgggsgg",
      "WLLLLlMMDs",
      "WLLllMMMDs",
      "WLllMMMMDs",
      "WllMMMDDDs",
      "WllMMDDDss",
      "WlMMMDDDss",
      ".lMMDDDEs.",
      "..MMMMDs..",
      "...Wggs...",
      "...Wggd...",
      "..Wggssd..",
      ".Wgggsssd.",
      "..sssssd.."
    ], PAL);

    // 上に浮かぶ赤いベリー
    art(7, 5 + (bob > 0 ? 0 : 0), [
      ".kB.kB.",
      "bBB.bBB",
      ".b...b."
    ], PAL);
    px(8, 6, PAL.k); px(12, 6, PAL.k);

    // グラス内のピンク色の氷
    art(8, 10 + bob, [
      "WI",
      "Ii"
    ], PAL);
    art(12, 12 - bob, [
      "WI",
      "Ii"
    ], PAL);

    // しゅわしゅわ上昇する炭酸泡
    const bub = [
      [7, 0, 1], [10, 10, 1], [13, 20, 1], [9, 30, 1], [12, 38, 1], [11, 16, 1]
    ];
    for (const [bx0, off, spd] of bub) {
      const cyc = ((f * spd + off) % 24) / 24;
      const by = Math.round(14 - cyc * 6);
      const bx = bx0 + Math.round(Math.sin(cyc * Math.PI * 2 + off) * 0.5);
      if (by >= 8 && by <= 14 && bx >= 7 && bx <= 13) {
        if (cyc > 0.85) {
          px(bx, by - 1, PAL.W);
        } else {
          px(bx, by, cyc > 0.5 ? PAL.W : PAL.I);
        }
      }
    }

    // グラスのハイライトと泡の縁
    for (let x = 7; x <= 14; x++) {
      px(x, 8, (x + Math.floor(f / 4)) % 3 === 0 ? PAL.W : PAL.L);
    }
    px(6, 9, PAL.W); px(6, 10, PAL.W); px(6, 12, PAL.W); px(6, 13, PAL.W);

    // きらめき
    const t1 = (f + 6) % 48;
    const t2 = (f + 30) % 48;
    if (t1 < 8) {
      dot(3, 8, PAL.l);
      if (t1 >= 2 && t1 <= 5) {
        dot(2, 8, PAL.W); dot(4, 8, PAL.W);
        dot(3, 7, PAL.W); dot(3, 9, PAL.W);
      }
    }
    if (t2 < 8) {
      dot(19, 13, PAL.p);
      if (t2 >= 2 && t2 <= 5) {
        dot(18, 13, PAL.W); dot(20, 13, PAL.W);
        dot(19, 12, PAL.W); dot(19, 14, PAL.W);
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
return drink_pink_lemonade_8bit;
},
function(){
const drink_peach_juice_8bit = (() => {
  // ピーチジュース　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    W: "#ffffff", t: "#edf2fa", q: "#aeb9cf",
    g: "#e1ebfa", b: "#aebcd4", s: "#74839e",
    P: "#fff2eb", p: "#ffd3c7", M: "#f5a49a", D: "#d4766e", E: "#b55254",
    S: "#d93e53", r: "#ff7d87", F: "#ffe6d9", f: "#fff8f2", c: "#f2aba7"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sway = Math.sin(ph) * 0.5;

    // 左上に伸びる白いストロー
    art(5, 3, [
      "Wt...",
      ".Wt..",
      "..Wt.",
      "...Wt",
      "....W"
    ], PAL);

    // 透明グラスと白桃ジュース
    for (let y = 8; y <= 20; y++) {
      const inset = y >= 16 ? 1 : 0;
      const x0 = 6 + inset;
      const x1 = 15 - inset;
      for (let x = x0; x <= x1; x++) {
        const u = (x - 10.5) / 4.5;
        if (y === 20) {
          px(x, y, u < -0.2 ? PAL.g : (u < 0.35 ? PAL.b : PAL.s));
        } else if (y === 19) {
          px(x, y, u < 0.1 ? PAL.W : PAL.g);
        } else if (y === 8) {
          px(x, y, u < 0.1 ? PAL.W : PAL.g);
        } else if (y === 9) {
          px(x, y, u < -0.15 ? PAL.g : PAL.b);
        } else {
          const wave = Math.sin(u * 2.4 + ph * 2) * 0.35 + sway * u;
          const d = (y - 10 + wave) / 8;
          let c = PAL.p;
          if (d < 0.16) c = PAL.P;
          else if (u < -0.5) c = PAL.P;
          else if (u > 0.52) c = PAL.D;
          else if (d > 0.72) c = u > 0.1 ? PAL.E : PAL.M;
          else if (d > 0.42) c = PAL.M;
          px(x, y, c);
        }
      }
    }

    // 果汁の中に透けて見えるストロー
    px(10, 11, PAL.P); px(11, 13, PAL.p); px(12, 15, PAL.p);

    // とろりと揺れる果汁ツヤ帯
    const bandY = 12 + Math.round(Math.sin(ph) * 1.4);
    for (let x = 7; x <= 12; x++) {
      if (bandY >= 11 && bandY <= 17) px(x, bandY, PAL.P);
    }

    // グラス表面の白い光沢と水滴
    px(6, 10, PAL.W); px(6, 11, PAL.W); px(6, 13, PAL.W); px(6, 14, PAL.W);
    const d1 = (f % 24) < 6;
    const d2 = ((f + 12) % 24) < 6;
    px(8, 12, d1 ? PAL.W : PAL.g);
    px(13, 14, d2 ? PAL.W : PAL.g);
    px(8, 16, d2 ? PAL.W : PAL.g);

    // 液面の縁ハイライト
    for (let x = 7; x <= 14; x++) {
      px(x, 10, x < 12 ? PAL.W : PAL.P);
    }

    // 右縁に添えた大きめのくし切り白桃
    art(13, 5, [
      ".cFrS.",
      "cFfWrS",
      "FfFFrS",
      "cFFFSS",
      ".ccSS.",
      "..SS.."
    ], PAL);

    // きらめき
    const t1 = (f + 8) % 48;
    const t2 = (f + 32) % 48;
    if (t1 < 8) {
      dot(3, 11, PAL.p);
      if (t1 >= 2 && t1 <= 5) {
        dot(2, 11, PAL.W); dot(4, 11, PAL.W);
        dot(3, 10, PAL.W); dot(3, 12, PAL.W);
      }
    }
    if (t2 < 8) {
      dot(19, 13, PAL.P);
      if (t2 >= 2 && t2 <= 5) {
        dot(18, 13, PAL.W); dot(20, 13, PAL.W);
        dot(19, 12, PAL.W); dot(19, 14, PAL.W);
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
return drink_peach_juice_8bit;
},
function(){
const drink_banana_shake_8bit = (() => {
  // バナナシェイク　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    Y: "#ffd93b", y: "#fff49e", o: "#c98c0e",
    W: "#ffffff", C: "#fff8e8", c: "#ebdec7", a: "#b8c0d9",
    B: "#fff4bd", b: "#f0d47f", r: "#b58435", k: "#6e421e",
    S: "#fffbe0", s: "#f0dc8c", M: "#d6b15c", D: "#ad8945",
    g: "#dfebff", q: "#a7b7d4", d: "#7180a3"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const tip = Math.round(Math.sin(ph) * 0.65);
    const jig = Math.round(Math.sin(ph * 2) * 0.45);

    // 左上に伸びる黄色いストロー
    art(5, 3, [
      "yY...",
      ".Yo..",
      "..yY.",
      "...Yo",
      "....Y"
    ], PAL);

    // 高く絞ったホイップクリーム（先端がぷるんと揺れる）
    art(10 + tip, 3 + jig, [
      "WC.",
      "WCc"
    ], PAL);
    art(8, 5, [
      "..WCCc..",
      ".WWCCca.",
      "WWCCcca.",
      "WCCCccaa",
      "CCCCccaa"
    ], PAL);
    // ホイップの艶が横へ流れる
    const hx = 9 + Math.round(Math.sin(ph) * 2);
    px(hx, 7, PAL.W);
    px(hx - 1, 9, PAL.W);

    // チューリップグラスと濃厚バナナシェイク
    art(6, 10, [
      "WSSSSssMMd",
      "WSSSssMMDd",
      "WSSssMMDDd",
      ".WSssMDDd.",
      ".WssMMDDd.",
      "..sMMDDd..",
      "...Wggd...",
      "...Wggd...",
      "..Wggqqd..",
      ".Wgggqqqd.",
      "..qqqddd.."
    ], PAL);

    // グラスの水滴がきらりと光る
    const d1 = (f % 24) < 6;
    const d2 = ((f + 12) % 24) < 6;
    px(8, 12, d1 ? PAL.W : PAL.g);
    px(13, 12, d2 ? PAL.W : PAL.g);
    px(11, 14, d1 ? PAL.W : PAL.g);

    // 右側に乗せた輪切りバナナ（種のドット入り）
    art(14, 6 + jig, [
      ".BBr.",
      "WBkBr",
      "BkBkr",
      "Bbbbr",
      ".rrr."
    ], PAL);

    // きらめき
    const t1 = (f + 4) % 48;
    const t2 = (f + 26) % 48;
    if (t1 < 8) {
      dot(18, 4, PAL.y);
      if (t1 >= 2 && t1 <= 5) {
        dot(17, 4, PAL.W); dot(19, 4, PAL.W);
        dot(18, 3, PAL.W); dot(18, 5, PAL.W);
      }
    }
    if (t2 < 8) {
      dot(3, 13, PAL.g);
      if (t2 >= 2 && t2 <= 5) {
        dot(2, 13, PAL.W); dot(4, 13, PAL.W);
        dot(3, 12, PAL.W); dot(3, 14, PAL.W);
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
return drink_banana_shake_8bit;
},
function(){
const ani_black_cat_8bit = (() => {
  // 黒猫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#120a1a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    B: "#2c253d", b: "#473f61", h: "#6f658f", e: "#8f5470",
    Y: "#ffb820", y: "#ffea6b", p: "#120a1a", W: "#fff8d6",
    R: "#e0283a", r: "#ff6b75", G: "#f5c236", g: "#fff099", n: "#ff99a8"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sway = Math.sin(ph);
    const ear = f >= 14 && f <= 17 ? 1 : 0;

    // 長い黒尻尾が優雅にゆらゆら揺れる
    const tail = [
      ".hb",
      "hbB",
      "bB.",
      "bB.",
      "bB.",
      ".bB",
      ".bB",
      "..b",
      "..B"
    ];
    tail.forEach((row, j) => {
      const k = Math.max(0, 1 - j / 7);
      const dx = Math.round(sway * 1.35 * k);
      for (let i = 0; i < row.length; i++) px(4 + dx + i, 9 + j, PAL[row[i]]);
    });
    px(6, 17, PAL.B); px(7, 17, PAL.B); px(7, 18, PAL.B); px(8, 18, PAL.B);

    // 黒猫の体（座り正面・赤い首輪と金の鈴）
    art(8, 3, [
      ".h.......h.",
      ".heB...Beh.",
      ".hBbhhhbBh.",
      ".bhhbbbbbB.",
      "bhbbbbbbbbB",
      "hbbyYbbYyBB",
      "hbbpYbbYpBB",
      ".bbBBnBBBB.",
      "..RrrRRRR..",
      ".hbRGgGRbB.",
      ".hbBGGGBBB.",
      "hbbbBBBBBBB",
      "hbbBbbbbBBB",
      "bbBBbhbhBBB",
      "bbBBhbBbhBB",
      "BBBBB.B.BBB",
      ".bbbB.B.bB.",
      "..hB...Bh.."
    ], PAL);

    if (ear) {
      px(17, 3, ""); px(16, 3, PAL.h);
    }

    // 黄金色のまんまる瞳（瞬き）
    const blink = (f >= 20 && f <= 22) || (f >= 43 && f <= 44);
    if (blink) {
      px(11, 8, PAL.p); px(12, 8, PAL.p);
      px(15, 8, PAL.p); px(16, 8, PAL.p);
      px(11, 9, PAL.b); px(12, 9, PAL.b);
      px(15, 9, PAL.b); px(16, 9, PAL.b);
    } else {
      px(11, 8, PAL.W); px(12, 8, PAL.Y);
      px(11, 9, PAL.y); px(12, 9, PAL.p);
      px(15, 8, PAL.W); px(16, 8, PAL.Y);
      px(15, 9, PAL.y); px(16, 9, PAL.p);
    }

    px(13, 12, PAL.g); px(14, 12, PAL.G);
    px(13, 13, PAL.G);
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
return ani_black_cat_8bit;
},
function(){
const ani_white_cat_8bit = (() => {
  // 白猫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    W: "#ffffff", c: "#eaf1fa", s: "#c4d2e6", d: "#9eb0cc",
    P: "#ffa3bc", p: "#ff759b",
    B: "#2070db", b: "#66beff", e: "#182b4d"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sway = Math.sin(ph);

    // ふわふわ長い白尻尾
    const tail = [
      ".Wc",
      "WWc",
      "Wcs",
      "WWc",
      "Wcs",
      ".Wcs",
      ".WWc",
      "..cs",
      "..ss"
    ];
    tail.forEach((row, j) => {
      const k = Math.max(0, 1 - j / 7);
      const dx = Math.round(sway * 1.2 * k);
      for (let i = 0; i < row.length; i++) px(4 + dx + i, 9 + j, PAL[row[i]]);
    });
    px(6, 17, PAL.c); px(7, 17, PAL.s); px(7, 18, PAL.s); px(8, 18, PAL.s);

    // 白猫の上品なお座り本体
    const twitch = f >= 10 && f <= 14 ? 1 : 0;
    art(8, 3, [
      ".W.......W.",
      ".WPc...cPW.",
      ".WcWWWWWcW.",
      ".WWWWWWccc.",
      "WWWWWWWWccs",
      "WWbBWWWBbcs",
      "WWBeWWWeBcs",
      ".WWccpcWWs.",
      "..WWcccWs..",
      ".WWWWcccss.",
      ".WWWWcccss.",
      "WWWWWcccsss",
      "WWWWWcccsss",
      "WWWWcWcWcss",
      "WWWWcWcWcss",
      "WWWcc.c.css",
      ".cccs.s.ss.",
      "..cc...cc.."
    ], PAL);

    // 片耳がぴくりと動く
    if (twitch) {
      px(9, 3, ""); px(10, 3, PAL.W);
      px(10, 4, PAL.P); px(9, 4, PAL.W);
    }

    // 澄んだ青い瞳（ときどき瞬き）
    const blink = f >= 32 && f <= 34;
    if (blink) {
      px(10, 8, PAL.e); px(11, 8, PAL.e);
      px(15, 8, PAL.e); px(16, 8, PAL.e);
      px(10, 9, PAL.c); px(11, 9, PAL.c);
      px(15, 9, PAL.c); px(16, 9, PAL.c);
    } else {
      px(10, 8, PAL.W); px(11, 8, PAL.B);
      px(10, 9, PAL.b); px(11, 9, PAL.e);
      px(15, 8, PAL.W); px(16, 8, PAL.B);
      px(15, 9, PAL.b); px(16, 9, PAL.e);
    }

    // 上品なきらめき
    const t1 = (f + 4) % 48;
    if (t1 < 8) {
      dot(19, 5, PAL.b);
      if (t1 >= 2 && t1 <= 5) {
        dot(18, 5, PAL.W); dot(20, 5, PAL.W);
        dot(19, 4, PAL.W); dot(19, 6, PAL.W);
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
return ani_white_cat_8bit;
},
function(){
const ani_orange_tabby_8bit = (() => {
  // 茶トラ猫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    O: "#f59436", o: "#ffb859", s: "#c45a1e", d: "#873310",
    C: "#fff2cc", c: "#f2d699", P: "#ff9aa4", p: "#e06d78",
    G: "#5da62a", g: "#b4e854", e: "#251728", W: "#ffffff"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const wag = Math.sin(ph * 2);

    // 縞模様のふさふさ尻尾をご機嫌に振る
    const tail = [
      "oo",
      "ss",
      "OO",
      "ds",
      "OO",
      "ss",
      ".OO",
      ".ds",
      "..O"
    ];
    tail.forEach((row, j) => {
      const k = Math.max(0, 1 - j / 6.5);
      const dx = Math.round(wag * 1.3 * k);
      for (let i = 0; i < row.length; i++) px(4 + dx + i, 9 + j, PAL[row[i]]);
    });
    px(6, 17, PAL.O); px(7, 17, PAL.s); px(7, 18, PAL.O); px(8, 18, PAL.s);

    // 茶トラ猫のふっくら本体
    art(8, 3, [
      ".o.......o.",
      ".oPO...OPo.",
      ".oOOsOsOOo.",
      ".oOOOOOOsO.",
      "oOsOOOOOOsO",
      "OOgGOOOGgOO",
      "OOGeOCOeGOO",
      ".OOCCpCCOs.",
      "..oOCCCOs..",
      ".oOOCCCssO.",
      ".sOOCCCssO.",
      "oOOsCCCsssO",
      "sOOsCCCsssO",
      "oOOCCCCssOs",
      "OOOsCsCssOs",
      "OCCC.C.CCss",
      ".ccc.c.sss.",
      "..c.....c.."
    ], PAL);

    // 瞬き
    const blink = f >= 24 && f <= 26;
    if (blink) {
      px(10, 8, PAL.e); px(11, 8, PAL.e);
      px(15, 8, PAL.e); px(16, 8, PAL.e);
      px(10, 9, PAL.O); px(11, 9, PAL.O);
      px(15, 9, PAL.O); px(16, 9, PAL.O);
    } else {
      px(10, 8, PAL.W); px(11, 8, PAL.G);
      px(10, 9, PAL.g); px(11, 9, PAL.e);
      px(15, 8, PAL.W); px(16, 8, PAL.G);
      px(15, 9, PAL.g); px(16, 9, PAL.e);
    }

    // ひげドットがぴくり
    const wt = f >= 12 && f <= 16 ? -1 : 0;
    post.push([7, 10 + wt, K], [19, 10 - wt, K]);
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
return ani_orange_tabby_8bit;
},
function(){
const ani_tuxedo_cat_8bit = (() => {
  // ハチワレ猫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#17101f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    B: "#2e2a42", b: "#474161", h: "#6b648a",
    W: "#ffffff", c: "#edf1fa", s: "#c4cee3",
    P: "#f59cb0", p: "#d96c84",
    G: "#29914c", g: "#70e385", e: "#17101f"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const wag = Math.sin(ph * 2);
    const tilt = f >= 16 && f <= 32 ? 1 : 0;

    // 先が白い長い黒尻尾
    const tail = [
      "Wc",
      "Wc",
      "hb",
      "hb",
      "bB",
      "bB",
      ".bB",
      ".bB",
      "..B"
    ];
    tail.forEach((row, j) => {
      const k = Math.max(0, 1 - j / 7);
      const dx = Math.round(wag * 1.25 * k);
      for (let i = 0; i < row.length; i++) px(4 + dx + i, 9 + j, PAL[row[i]]);
    });
    px(6, 17, PAL.B); px(7, 17, PAL.B); px(7, 18, PAL.B); px(8, 18, PAL.B);

    // 体（黒い背中・白い胸・白い靴下の前足）
    art(8, 11, [
      "..bBWWWBB..",
      ".hbBWWWBBB.",
      ".hbBWWWBBB.",
      "hbbBWWWBBBB",
      "hbbBWsWBBBB",
      "bbbBWsWBBBB",
      "bbbBWWBWBBB",
      "WWWc.B.cWWW",
      ".sss.B.sss.",
      "..s.....s.."
    ], PAL);

    // 頭（額が八の字に分かれた黒白ハチワレ、少し傾ぐ）
    art(8 + tilt, 3, [
      ".h.......h.",
      ".hPB...BPh.",
      ".hbBbhbBbh.",
      ".bbBWWWBbb.",
      "bbBWWWWWBbb",
      "bBgGWWWGgBb",
      "bBGecWcGeBb",
      ".bWWcpCWWb."
    ], { ...PAL, C: PAL.W });

    // 瞬き
    const blink = f >= 20 && f <= 22;
    if (blink) {
      px(10 + tilt, 8, PAL.e); px(11 + tilt, 8, PAL.e);
      px(15 + tilt, 8, PAL.e); px(16 + tilt, 8, PAL.e);
      px(10 + tilt, 9, PAL.W); px(11 + tilt, 9, PAL.W);
      px(15 + tilt, 9, PAL.W); px(16 + tilt, 9, PAL.W);
    } else {
      px(10 + tilt, 8, PAL.W); px(11 + tilt, 8, PAL.G);
      px(10 + tilt, 9, PAL.g); px(11 + tilt, 9, PAL.e);
      px(15 + tilt, 8, PAL.W); px(16 + tilt, 8, PAL.G);
      px(15 + tilt, 9, PAL.g); px(16 + tilt, 9, PAL.e);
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
return ani_tuxedo_cat_8bit;
},
function(){
const ani_corgi_dog_8bit = (() => {
  // コーギー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    O: "#f59d3b", o: "#ffc56e", d: "#c96620",
    W: "#fffbf2", c: "#edf0f7", s: "#c6cedd",
    P: "#ff8ca0", p: "#f05675", e: "#251728"
  };

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bounce = Math.sin(ph * 4) > 0.45 ? -1 : 0;
    const wag = Math.round(Math.sin(ph * 6) * 0.8);
    const earBob = Math.sin(ph * 2) > 0.45 ? 1 : 0;

    // ぷりぷり動く短いしっぽ
    art(3, 11 + bounce + wag, [
      "oW",
      "WO"
    ], PAL);

    // 茶白のふっくら胴体と食パンお尻
    art(4, 10 + bounce, [
      "ooOOOOOOOOO",
      "oOOOOOOOOOO",
      "dOOOWWWWWWO",
      "ddWWWWWWWWc",
      "dWWWWccccsc",
      "dWWc....WWc",
      ".cWc....Wc."
    ], PAL);
    // 接地した短い脚
    px(5, 17, PAL.W); px(6, 17, PAL.c); px(7, 17, PAL.s);
    px(5, 18, PAL.c); px(6, 18, PAL.s);
    px(12, 17, PAL.W); px(13, 17, PAL.c); px(14, 17, PAL.s);
    px(12, 18, PAL.c); px(13, 18, PAL.s);

    // 大きな立ち耳（2枚くっきり）
    art(10, 3 + bounce + earBob, [
      ".o....o.",
      "oPo..oPo",
      "oPo..oPo",
      "oOO..OOo"
    ], PAL);

    // 笑顔の頭（右向き・可愛いピンク舌）
    art(10, 7 + bounce, [
      ".oOOOWOOO",
      "oOOOOWOOO",
      "oOOWWeWOO",
      "OOWWWWWWe",
      "WWWWWWWW.",
      ".WWcccpP.",
      "..ccsss.."
    ], PAL);
    // くりくり瞳と鼻先
    px(15, 9 + bounce, PAL.e);
    px(15, 8 + bounce, PAL.W);
    px(19, 10 + bounce, PAL.e);
    // 舌が少し動く
    const tong = Math.sin(ph * 4) > 0 ? 1 : 0;
    px(16, 12 + bounce, PAL.p);
    px(17, 12 + bounce, PAL.P);
    if (tong) px(17, 13 + bounce, PAL.P);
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
return ani_corgi_dog_8bit;
}
]);
