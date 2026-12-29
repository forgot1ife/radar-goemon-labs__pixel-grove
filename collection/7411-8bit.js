window.pixelBatch("7411-8bit",[
function(){
const floating_lotus_root_isle_8bit = (() => {
  // 根を垂らして浮かぶ小草島　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221826";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    L: "#c8f778",
    G: "#6ed94c",
    g: "#3da645",
    d: "#1f6b36",
    F: "#ffd6ec",
    W: "#ffffff",
    r: "#8a5a3a",
    R: "#5e3a29",
    D: "#3d241c",
    b: "#b87440",
    B: "#8a4c28",
    k: "#592e1a",
    c: "#b3f3ff",
    C: "#3cb3ff"
  };

  const isle = [
    ".....gL.........",
    "....gLLG........",
    "..gLLGGLLGgg....",
    ".gLGGFGGGLGGg...",
    "GLLGGGGGGGGWGG..",
    "GGGGGGGGGGGGGGg.",
    "gGGgGGgGGGGgGGd.",
    ".dggdggddggddgd.",
    "..rRRRRrrrrRRD..",
    "..RDRDrRRRRDR...",
    "...b..B..b..B...",
    "..bB..k..Bk.b...",
    "..k...B...k..B..",
    "..C...k......C..",
    "......c........."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // ゆったり上下に浮遊（全体がy=2..21の範囲に収まる）
    const bob = f < 12 ? 0 : f < 24 ? 1 : f < 36 ? 0 : -1;
    const by = 4 + bob;
    art(4, by, isle, pal);

    // 草の芽のそよぎ
    if (f >= 12 && f < 36) {
      px(8, by - 1, "#6ed94c");
      px(9, by - 1, "#c8f778");
    }

    // 根の先の雫が垂れて一滴落ちる
    const phase = f % 24;
    if (phase < 10) {
      const len = phase < 5 ? 0 : 1;
      px(10, by + 13 + len, len ? "#b3f3ff" : "#3cb3ff");
      if (len) px(10, by + 12, "#3cb3ff");
    } else if (phase < 20) {
      const dy = Math.min(3, Math.floor((phase - 10) * 0.4));
      const dropY = Math.min(20, by + 14 + dy);
      px(10, dropY, "#3cb3ff");
      if (dropY > 3) dot(10, dropY - 1, "#b3f3ff");
    }

    // 左右の根の雫のきらめき
    if (f % 16 < 8) {
      px(6, by + 13, "#b3f3ff");
    } else {
      px(17, by + 13, "#b3f3ff");
    }

    // 浮遊の光の粒
    const sp = f % 24;
    if (sp < 6) dot(3, 8 + (bob > 0 ? 1 : 0), "#b3f3ff");
    else if (sp >= 12 && sp < 18) dot(20, 7 - (bob > 0 ? 1 : 0), "#c8f778");

    flush();
    return canvas;
  };
})();
return floating_lotus_root_isle_8bit;
},
function(){
const wooden_pop_toaster_toy_8bit = (() => {
  // パンが跳ねる木製トースター玩具　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    b: "#b8f2ff",
    B: "#72d0f0",
    s: "#43a5d4",
    d: "#2a6e99",
    w: "#ecc08c",
    W: "#bd7f4c",
    m: "#7a4929",
    c: "#fff7e0",
    C: "#f0cc92",
    t: "#c97a36",
    T: "#8c451e",
    p: "#ff99b8",
    r: "#ff8880",
    R: "#d64952",
    e: "#251728",
    h: "#ffffff"
  };

  const bread = [
    ".tt..ttt.",
    "tccTtcccT",
    "tCCttCCCT",
    "tCCttCCCT",
    "tCCttCCCT"
  ];

  const body = [
    "..bbbbbbbbbbbb..",
    ".bbBBBBBBBBBBBs.",
    ".Bwwwwwwwwwwwws.",
    ".BBBBBBBBBBBBBs.",
    ".BBWWBBBBBBBBBs.",
    ".BWmwBBeBBBeBBs.",
    ".BWWBBpBBeBpBBs.",
    ".BBBBBBBBBBBBBs.",
    ".dssssssssssssd.",
    ".mWWWWWWWWWWWWm.",
    "..mm........mm.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // レバー操作とパンのポップアップ
    let lift = 0;
    let leverY = 12;
    if (f >= 6 && f < 10) {
      leverY = 14;
    } else if (f >= 10 && f < 16) {
      lift = 2;
      leverY = 14;
    } else if (f >= 16 && f < 22) {
      lift = 1;
      leverY = 13;
    } else if (f >= 22 && f < 26) {
      lift = 0;
      leverY = 12;
    }

    // 二枚の木製食パン
    art(6, 5 - lift, bread, pal);

    // トースター本体
    art(3, 9, body, pal);

    // まばたき
    if (f >= 28 && f < 31) {
      px(10, 14, "#72d0f0");
      px(14, 14, "#72d0f0");
      px(10, 15, "#251728");
      px(14, 15, "#251728");
    }

    // 右横のレバーと桃色のつまみ
    px(18, leverY, "#7a4929");
    px(19, leverY, "#ff8880");
    px(19, leverY + 1, "#d64952");
    px(20, leverY, "#ff8880");

    // ダイヤルの艶
    if (f % 18 < 9) px(5, 13, "#fff7e0");
    // 跳ねた瞬間のきらめき
    if (lift === 2) {
      dot(4, 5, "#fff7e0");
      dot(18, 4, "#fff7e0");
    } else if (lift === 1) {
      dot(17, 6, "#b8f2ff");
    }

    // 本体のツヤ
    px(5, 10, "#ffffff");
    px(6, 10, "#ffffff");

    flush();
    return canvas;
  };
})();
return wooden_pop_toaster_toy_8bit;
},
function(){
const stencil_brush_stipple_8bit = (() => {
  // ぽんぽん叩く丸筆ステンシルブラシ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#201b2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    h: "#fff4d9",
    w: "#e6cb99",
    W: "#bfa06d",
    m: "#8f6f44",
    f: "#eef6ff",
    F: "#b2c6e0",
    s: "#7289ad",
    S: "#465878",
    c: "#fffaf0",
    C: "#d6ccb4",
    d: "#a3967c",
    a: "#9be8ff",
    b: "#42a5f5",
    B: "#1d68cc",
    n: "#143e8a"
  };

  const brushNormal = [
    "...hhhh...",
    "..hwwwwW..",
    "..wWWWWm..",
    "..wWWWWm..",
    "...wWWm...",
    "..hwwwwW..",
    "..fFFFFs..",
    "..FFsFFS..",
    "..sSSSSS..",
    "..cCCCcd..",
    ".cCCCcCdd.",
    ".cCCcCCdd.",
    ".abbbBBBn.",
    ".bbbbBBnn.",
    ".BnnnnnnB."
  ];

  const brushTap = [
    "...hhhh...",
    "..hwwwwW..",
    "..wWWWWm..",
    "..wWWWWm..",
    "...wWWm...",
    "..hwwwwW..",
    "..fFFFFs..",
    "..FFsFFS..",
    "..sSSSSS..",
    ".cCCCCcdd.",
    ".cCCcCCdd.",
    "acCcccCCdd",
    "abbbbbBBnn",
    ".BnnnnnnB."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 上下にトントン叩く動き
    const t = f % 12;
    const tap = t >= 4 && t <= 6;
    const lift = t === 0 || t === 11 ? 0 : t < 4 ? 1 : t === 7 ? 1 : 0;
    if (tap) {
      art(7, 4, brushTap, pal);
    } else {
      art(7, 2 + lift, brushNormal, pal);
    }

    // 叩いた時に青い色粒が下に咲く
    if (t >= 4 && t <= 10) {
      const spread = Math.min(2, Math.floor((t - 4) / 2));
      dot(6 - spread, 19, "#42a5f5");
      dot(9, 20 + (t === 6 ? 1 : 0), "#9be8ff");
      dot(13, 20, "#1d68cc");
      dot(17 + spread, 19, "#42a5f5");
      if (t >= 5 && t <= 8) {
        dot(11, 19, "#9be8ff");
        dot(15, 21, "#9be8ff");
      }
      if (t === 6 || t === 7) {
        dot(7, 21, "#1d68cc");
        dot(16, 20, "#42a5f5");
      }
    } else {
      dot(9, 19, "#9be8ff");
      dot(14, 20, "#42a5f5");
    }

    flush();
    return canvas;
  };
})();
return stencil_brush_stipple_8bit;
},
function(){
const quick_command_bolt_ui_8bit = (() => {
  // 即時実行を示す丸枠の稲妻UI　12fps・24コマ
  const S = 24, N = 24;
  const K = "#2b1610";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    h: "#fff7ad",
    y: "#ffe042",
    Y: "#ffb917",
    o: "#f08505",
    O: "#c75700",
    d: "#8f3400",
    W: "#ffffff",
    c: "#fff7cc"
  };

  const btn = [
    "..hhhhhhhhhhhhhh..",
    ".hyyyyyyyyyyyyyyh.",
    "hyyyYYYYYYYYYYYYoh",
    "hyyYYYYYYWWWYYYYoh",
    "hyYYYYYYWWWWYYYYoh",
    "hYYYYYYWWWWYYYYYoh",
    "hYYYYYWWWWYYYYYYoh",
    "hYYYYWWWWWWWWWYYoo",
    "hYYYYWWWWWWWWYYYoo",
    "oYYYYYYYYWWWWYYYoo",
    "oYYYYYYYWWWWYYYYoo",
    "oYYYYYYWWWWYYYYYoo",
    "oYYYYYWWWYYYYYYYoo",
    "ooYYYYWWYYYYYYYOOo",
    "ooOOOOOWOOOOOOOOoo",
    ".OOddddddddddddOO.",
    "..dddddddddddddd.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 軽く弾むボタン
    const by = (f === 6 || f === 7) ? 4 : (f === 8) ? 2 : 3;
    art(3, by, btn, pal);

    // 稲妻が上から下へびりっと眩しく光る
    const sweep = f % 12;
    if (sweep < 10) {
      const sy = by + 3 + sweep;
      for (let x = 7; x <= 15; x++) {
        const cur = g[sy * S + x];
        if (cur === "#ffb917" || cur === "#f08505") px(x, sy, "#ffe042");
        if (cur === "#ffffff" || cur === "#fff7cc") px(x, sy, "#d9fbff");
      }
      if (sy + 1 < 22) {
        for (let x = 7; x <= 15; x++) {
          if (g[(sy + 1) * S + x] === "#ffffff") px(x, sy + 1, "#ffffff");
        }
      }
    }

    // 周囲の小さな電気スパーク
    if (f === 2 || f === 3) dot(2, by + 2, "#fff7ad");
    if (f === 7 || f === 8) dot(21, by + 13, "#fff7ad");
    if (f === 14 || f === 15) dot(21, by + 3, "#ffffff");
    if (f === 19 || f === 20) dot(2, by + 14, "#ffe042");

    flush();
    return canvas;
  };
})();
return quick_command_bolt_ui_8bit;
},
function(){
const volleyball_antenna_net_8bit = (() => {
  // ネットに立つ赤白縞アンテナ棒　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1f1d2e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    R: "#f0353f",
    r: "#b3192c",
    p: "#ff8c8c",
    W: "#ffffff",
    c: "#d8e4f2",
    s: "#9cb0c9",
    d: "#3a4154",
    D: "#272c3b"
  };

  const net = [
    "WWWWWWWWWWWWWWWW",
    "cccccccccccccccc",
    "WddWddWddWddWddW",
    "WDDWDDWDDWDDWDDW",
    "WWWWWWWWWWWWWWWW",
    "WddWddWddWddWddW",
    "WDDWDDWDDWDDWDDW",
    "cccccccccccccccc"
  ];

  const pole = [
    "pR",
    "Rr",
    "Wc",
    "Wc",
    "Rr",
    "Rr",
    "Wc",
    "Wc",
    "Rr",
    "Rr",
    "Wc",
    "Wc",
    "Rr",
    "Rr",
    "Wc",
    "Rr",
    "Rr"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // ネット全体がぴょんと弾む
    const bounce = (f === 4 || f === 5) ? -1 : (f === 6 || f === 16) ? 1 : 0;
    const ny = 12 + bounce;

    // ネット本体
    art(4, ny, net, pal);

    // アンテナ棒（先が少しだけ揺れる）
    const sway = (f >= 4 && f <= 6) ? 1 : (f >= 16 && f <= 18) ? -1 : 0;
    for (let j = 0; j < pole.length; j++) {
      const dx = j < 6 ? sway : 0;
      art(11 + dx, 3 + bounce + j, [pole[j]], pal);
    }

    // 縞の線が光る
    const glint = f % 12;
    const gy = 3 + bounce + (15 - glint);
    if (gy >= 3 && gy <= 19) {
      const dx = (gy - (3 + bounce)) < 6 ? sway : 0;
      px(11 + dx, gy, "#ffffff");
      if (glint % 3 === 0) dot(10 + dx, gy, "#ff8c8c");
    }

    // 先端きらめき
    if (f >= 5 && f <= 7) dot(14, 3 + bounce, "#ffffff");
    if (f >= 17 && f <= 19) dot(9, 3 + bounce, "#ffffff");

    flush();
    return canvas;
  };
})();
return volleyball_antenna_net_8bit;
},
function(){
const acoustic_echo_sonar_8bit = (() => {
  // 海底を測る黄色い小型ソナー魚雷　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b2133";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    h: "#fff585",
    y: "#f7c92a",
    Y: "#d49112",
    o: "#9c5e0a",
    r: "#f54949",
    R: "#b81e2b",
    c: "#c4e7fa",
    s: "#6da2cc",
    S: "#44688c",
    d: "#2a3e59",
    w: "#ffffff"
  };

  const pod = [
    "..............Ss..",
    "...hhhYYYYYhrSss..",
    ".cwyhhhhhhhhrSSs..",
    "csyyyyyyyyyyRrSSd.",
    "csYYYYYYYYYYRRSdd.",
    ".SYYoooooooYRSss..",
    "...ooooooSoo..Sd..",
    ".......csS........"
  ];

  function drawArc(cx, y, half, bright) {
    const col = bright ? "#b3f7ff" : "#3ac3ff";
    const edge = bright ? "#3ac3ff" : "#1875d1";
    for (let dx = -half; dx <= half; dx++) {
      const ay = y - (Math.abs(dx) === half ? 1 : 0);
      if (ay >= 2 && ay <= 21) {
        dot(cx + dx, ay, Math.abs(dx) >= half - 1 ? edge : col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 魚雷ポッドがゆっくり上下に漂う
    const bob = f < 24 ? 0 : 1;
    art(3, 5 + bob, pod, pal);

    // レンズと腹面センサーの明滅
    if (f % 16 < 8) px(4, 7 + bob, "#ffffff");
    if (f % 12 < 6) px(11, 12 + bob, "#b3f7ff");

    // 尾部の小さな水流ドット
    if (f % 8 < 4) dot(21, 8 + bob, "#c4e7fa");
    else dot(21, 9 + bob, "#6da2cc");

    // 水色の音波弧がリズムよく下へ広がる
    const p1 = f % 24;
    const p2 = (f + 12) % 24;
    for (const p of [p1, p2]) {
      const stage = Math.floor(p / 6);
      if (stage === 0) drawArc(11, 15, 2, true);
      else if (stage === 1) drawArc(11, 17, 3, true);
      else if (stage === 2) drawArc(11, 19, 4, false);
      else drawArc(11, 21, 5, false);
    }

    flush();
    return canvas;
  };
})();
return acoustic_echo_sonar_8bit;
},
function(){
const dried_madder_root_bundle_8bit = (() => {
  // 赤い染料の茜の根の乾燥束　12fps・48コマ
  const S = 24, N = 48;
  const K = "#26161c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    h: "#eb7c5e",
    r: "#c44b37",
    R: "#8f2c24",
    d: "#5e1a1b",
    c: "#ffd2b0",
    W: "#fffdf5",
    w: "#e8dac0",
    t: "#b8a380",
    T: "#78664b"
  };

  const bundle = [
    "..............hR...",
    ".............hrRd..",
    "...........hR.hrd..",
    "..........hrdhrRd..",
    ".........hrdWWWRd..",
    "........hrWWwWWRd..",
    ".......hRWWtWWWR...",
    "......hrdTwWWtwd...",
    ".....hrR.hrTWTdRd..",
    "....hRr..hrRrRrd...",
    "...hrR..hrRrRrd....",
    "..cRr..hrRrRrd.....",
    ".crR..cRrRrd.......",
    ".rR..crRrd.........",
    "cr...rRd..........."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 斜めの茜の根の束
    art(3, 4, bundle, pal);

    // 白い麻紐の結び端がそっと揺れる
    const sway = f < 16 ? 0 : f < 32 ? 1 : -1;
    px(11 + Math.max(0, sway), 11, "#fffdf5");
    px(11 + sway, 12, "#e8dac0");
    px(11 + sway, 13, "#b8a380");
    px(13 + Math.min(0, sway), 11, "#e8dac0");
    px(14 + sway, 12, "#b8a380");
    if (sway === 1) px(12, 13, "#e8dac0");
    if (sway === -1) px(13, 13, "#78664b");

    // 根の赤い艶が静かに光る
    const glint = f % 24;
    if (glint < 6) {
      px(17, 5, "#ffd2b0");
      dot(19, 3, "#ffd2b0");
    } else if (glint >= 12 && glint < 18) {
      px(5, 16, "#ffd2b0");
      dot(3, 19, "#eb7c5e");
    }

    flush();
    return canvas;
  };
})();
return dried_madder_root_bundle_8bit;
},
function(){
const diagnostic_charger_dock_8bit = (() => {
  // 充電台に立つ二連の診察ライト　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c2336";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    w: "#ffffff",
    c: "#dce8f5",
    s: "#a1b6d1",
    S: "#647c9e",
    b: "#c9efff",
    t: "#9ef7f2",
    T: "#2cc7cf",
    q: "#148499",
    n: "#30527d",
    N: "#1f2e4f",
    g: "#2ee66c",
    G: "#149647"
  };

  const dock = [
    ".ww..........ww.",
    "wwbb........bbww",
    "wbbc........cbbw",
    ".tTq........qTt.",
    ".tTq........qTt.",
    "..tTq......qTt..",
    "..nNq......qNn..",
    "..nNq......qNn..",
    "..nNq......qNn..",
    "..nNq......qNn..",
    "..wNNcwwwwcNNw..",
    ".wwccNssssNccww.",
    "wwccccssssccccww",
    "wcccccsGGscccccw",
    "wcccccsgGscccccw",
    "sSSSSSsGGsSSSSSs",
    ".SSSSSSSSSSSSSS."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 充電台と二本の診察ライト（丸い先端ライト・18x19px占有）
    art(4, 3, dock, pal);

    // 充電ランプが優しく明滅
    const pulse = f % 24;
    if (pulse < 12) {
      px(11, 16, "#9effb5");
      px(12, 16, "#2ee66c");
      px(11, 17, "#2ee66c");
      px(12, 17, "#149647");
    } else {
      px(11, 16, "#149647");
      px(12, 16, "#149647");
      px(11, 17, "#0f5e32");
      px(12, 17, "#0f5e32");
    }

    // チューブ内を充電光が上がる
    const ry = 12 - Math.floor((f % 16) / 3);
    if (ry >= 6 && ry <= 12) {
      const lx = ry <= 7 ? 5 : 6;
      const rx = ry <= 7 ? 18 : 17;
      px(lx, ry, "#9ef7f2");
      px(rx, ry, "#9ef7f2");
    }

    // 先端ライトの柔らかなきらめき
    if (f < 10) {
      dot(3, 3, "#c9efff");
      dot(20, 3, "#c9efff");
    } else if (f >= 24 && f < 34) {
      px(5, 4, "#ffffff");
      px(18, 4, "#ffffff");
      dot(12, 2, "#9effb5");
    }

    flush();
    return canvas;
  };
})();
return diagnostic_charger_dock_8bit;
},
function(){
const street_solar_beacon_stud_8bit = (() => {
  // 先端が光る太陽光ロードスタッド　12fps・48コマ
  const S = 24, N = 48;
  const K = "#151824";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    h: "#606e8a",
    b: "#3e485c",
    B: "#293040",
    d: "#1c212e",
    p: "#5c88bd",
    P: "#345787",
    n: "#1e3254",
    y: "#ffd24a",
    Y: "#e08a14",
    o: "#8c4c0c"
  };

  // 幅18px+輪郭2px=20px (83.3%占有)
  const stud = [
    "..hhhhhhhhhhhhhh..",
    "..hbpppnpppnppbh..",
    ".hBbPPPnPPPnPPbBh.",
    ".hBbpppnpppnppbBh.",
    ".hBbbbbbbbbbbbbBh.",
    "hBBbbyybbyybbyybBh",
    "hBBbbYobYYobYYobBh",
    "BBBBbbbbbbbbbbbbBB",
    "BBBBBBBBBBBBBBBBBB",
    "BddddddddddddddddB",
    ".dddddddddddddddd."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 台形ロードスタッド本体
    art(3, 7, stud, pal);

    // 三つの黄色い発光灯が順にきらりと瞬く
    const active = Math.floor(f / 16);
    const sub = f % 16;
    const positions = [8, 11, 15];
    // 位置調整: y=12..13
    const lxList = [8, 12, 16];
    for (let idx = 0; idx < 3; idx++) {
      const lx = lxList[idx] - 1;
      if (idx === active && sub < 12) {
        px(lx, 12, "#fffad1");
        px(lx + 1, 12, "#ffffff");
        px(lx, 13, "#ffd24a");
        px(lx + 1, 13, "#e08a14");
        if (sub >= 2 && sub < 8) {
          dot(lx, 10, "#fffad1");
          dot(lx + 1, 11, "#ffd24a");
          dot(lx, 14, "#ffd24a");
        }
      } else {
        px(lx, 12, "#e08a14");
        px(lx + 1, 12, "#ffd24a");
        px(lx, 13, "#8c4c0c");
        px(lx + 1, 13, "#8c4c0c");
      }
    }

    // 中央の余分な旧黄色ドットをクリアしないよう位置を揃える
    px(10, 12, "#3e485c");
    px(10, 13, "#3e485c");
    px(14, 12, "#3e485c");
    px(14, 13, "#3e485c");

    // ソーラーパネルの上を光の筋が横切る
    const sx = 6 + (f % 24);
    if (sx >= 6 && sx <= 16) {
      px(sx, 8, "#a8d8ff");
      if (sx + 1 <= 16) px(sx + 1, 9, "#5c88bd");
    }

    flush();
    return canvas;
  };
})();
return street_solar_beacon_stud_8bit;
},
function(){
const electric_scalp_massager_8bit = (() => {
  // 四本爪の電動ヘッドスパ家電　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1d2236";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    w: "#ffffff",
    c: "#e8edf5",
    s: "#b8c4d9",
    S: "#7d8ca8",
    l: "#fff0cc",
    g: "#e6c88a",
    G: "#b8965c",
    m: "#806436",
    b: "#b8f5ff",
    B: "#3ea8f5",
    n: "#1f69b8"
  };

  const head = [
    "...wwwwww...",
    ".wwccccccw..",
    ".wccccccccs.",
    "wccccllccccs",
    "wcccgBBgcccS",
    "wcscGBBGcssS",
    "ssSSsGGsSSss",
    "lggggggggggm",
    "gGGGGGGGGGGm",
    "gGGmmmmmmGGm"
  ];

  function drawProng(x, y, bright) {
    const hi = bright ? "#a8e4ff" : "#57b8f2";
    const mid = bright ? "#57b8f2" : "#2a7cc9";
    const dk = bright ? "#2a7cc9" : "#184f8f";
    px(x, y, hi);
    px(x + 1, y, mid);
    px(x, y + 1, hi);
    px(x + 1, y + 1, dk);
    px(x, y + 2, mid);
    px(x + 1, y + 2, dk);
    px(x, y + 3, mid);
    px(x + 1, y + 3, dk);
    px(x, y + 4, dk);
    px(x + 1, y + 4, dk);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];

    // 四本の青いシリコン揉み爪を左右均等に配置し円を描くようにうねる
    const a = (f / N) * Math.PI * 2;
    const p1x = 6 + Math.round(Math.sin(a) * 0.8);
    const p1y = 14 + Math.round(Math.cos(a) * 1);
    const p2x = 9 + Math.round(Math.sin(a + Math.PI * 0.5) * 0.8);
    const p2y = 15 + Math.round(Math.cos(a + Math.PI * 0.5) * 1);
    const p3x = 13 + Math.round(Math.sin(a + Math.PI) * 0.8);
    const p3y = 15 + Math.round(Math.cos(a + Math.PI) * 1);
    const p4x = 16 + Math.round(Math.sin(a + Math.PI * 1.5) * 0.8);
    const p4y = 14 + Math.round(Math.cos(a + Math.PI * 1.5) * 1);

    drawProng(p1x, p1y, false);
    drawProng(p4x, p4y, false);
    drawProng(p2x, p2y, true);
    drawProng(p3x, p3y, true);

    // 白金ボディ
    art(6, 3, head, pal);

    // 中央の青い電源ボタンが脈打つ
    const glow = f % 12 < 6;
    px(11, 7, glow ? "#b8f5ff" : "#3ea8f5");
    px(12, 7, glow ? "#ffffff" : "#b8f5ff");
    px(11, 8, glow ? "#3ea8f5" : "#1f69b8");
    px(12, 8, glow ? "#1f69b8" : "#1f69b8");

    // 動作中の優しい光点
    if (f % 8 < 4) dot(5, 17, "#a8e4ff");
    else dot(19, 17, "#a8e4ff");

    flush();
    return canvas;
  };
})();
return electric_scalp_massager_8bit;
}
]);
