window.pixelBatch("7401-8bit",[
function(){
const harbor_floating_crane_8bit = (() => {
  // 大きな鉄腕がそびえる起重機船　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f2230";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    R: "#e24236", r: "#a82422", h: "#ff7a58",
    G: "#8d9aa8", g: "#5a6676", d: "#363e4a",
    W: "#f4f8fc", w: "#c8d6e4", b: "#3c98e4",
    Y: "#f6c838", y: "#c89020"
  };

  const shipRows = [
    "..............hR..",
    ".............hRrR.",
    "............hRRrR.",
    "...........hR.Rr..",
    "..........hRr.R...",
    ".........hRR..r...",
    "...W....hRrR..r...",
    "..WWW..hRR.r..r...",
    ".WbbbWhRr..r..r...",
    ".WwwwW.R...r..r...",
    ".WWWWWgRg..r..r...",
    "dGGGGGGGGGGGGGG...",
    "dRRRRRRRRRRRRRR...",
    ".gggggggggggggg..."
  ];

  function scene(f) {
    const rock = Math.sin(f * Math.PI / 24) > 0.5 ? -1 : 0;
    const hookBob = Math.sin((f + 8) * Math.PI / 24) > 0.4 ? -1 : 0;

    // 台船・操舵室・赤いA字型クレーン
    art(3, 4 + rock, shipRows, pal);

    // 操舵室の後ろから伸びる支えケーブル
    px(8, 12 + rock, "#363e4a");
    px(9, 11 + rock, "#363e4a");
    px(10, 10 + rock, "#363e4a");
    px(11, 9 + rock, "#363e4a");

    // 吊りワイヤーと黄色いフック（わずかに上下する）
    const hx = 19;
    const tipY = 6 + rock;
    const hookTop = 12 + rock + hookBob;
    px(18, 5 + rock, "#e24236");
    px(19, 5 + rock, "#ff7a58");
    for (let y = tipY; y < hookTop; y++) px(hx, y, "#4a5464");
    px(hx, hookTop, "#ffe048");
    px(hx - 1, hookTop, "#d49820");
    px(hx, hookTop + 1, "#5a6676");
    px(hx - 1, hookTop + 1, "#ffd238");
    px(hx, hookTop + 2, "#f6c838");
    px(hx - 1, hookTop + 2, "#c89020");

    // 揺れる青い波（船底と滑らかに繋ぐ）
    for (let x = 3; x <= 20; x++) {
      const wave = Math.sin((x + f * 0.4) * 0.7);
      const wy = wave > 0.35 ? 17 : 18;
      px(x, wy, wave > 0.6 ? "#e2f6ff" : "#56b2fa");
      for (let y = wy + 1; y <= 19; y++) {
        px(x, y, y === 19 ? "#1b58b4" : "#2476de");
      }
      if (wave < -0.5) dot(x, 19, "#144898");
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
return harbor_floating_crane_8bit;
},
function(){
const cobalt_lightning_lance_8bit = (() => {
  // 一直線に貫く蒼銀の雷槍閃光　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14245a";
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const step = Math.floor(f / 3) % 4;
    const mid = 12;

    // 左から右へ鋭く走るジグザグの蒼白い雷槍
    for (let x = 3; x <= 18; x++) {
      const zig = Math.sin(x * 0.9 + step * 1.6) * (x > 14 ? 0.6 : 1.7);
      const y = Math.round(mid + zig);
      // 外側の蒼い電撃オーラ
      px(x, y - 2, "#246ef0");
      px(x, y + 2, "#246ef0");
      // シアンの閃光帯
      px(x, y - 1, "#5ed8ff");
      px(x, y + 1, "#5ed8ff");
      // まぶしい白銀の中心軸
      px(x, y, "#ffffff");
    }

    // 根元（左側）の細い尻尾
    px(2, 12 + (step % 2 === 0 ? 0 : -1), "#5ed8ff");
    px(3, 12, "#ffffff");

    // 周囲を巻く細い電撃輪
    const ringX1 = 5 + ((step * 3) % 10);
    const ringX2 = 8 + ((step * 2 + 5) % 8);
    px(ringX1, 8, "#8cf0ff"); px(ringX1 + 1, 9, "#3688ff");
    px(ringX1, 16, "#3688ff"); px(ringX1 - 1, 15, "#8cf0ff");
    px(ringX2, 9, "#ffffff"); px(ringX2 + 1, 15, "#8cf0ff");

    // 先端（右側）がまぶしく弾ける閃光
    const tx = 19, ty = 12;
    px(tx - 1, ty - 2, "#3688ff"); px(tx - 1, ty + 2, "#3688ff");
    px(tx, ty - 2, "#8cf0ff"); px(tx, ty + 2, "#8cf0ff");
    px(tx, ty - 1, "#c8f8ff"); px(tx, ty + 1, "#c8f8ff");
    px(tx, ty, "#ffffff");
    px(tx + 1, ty, step % 2 === 0 ? "#ffffff" : "#8cf0ff");
    px(tx + 1, ty - 1, "#5ed8ff");
    px(tx + 1, ty + 1, "#5ed8ff");

    // 弾けて散る小さな光粒
    const s1 = step;
    dot(18 + (s1 % 3), 7 + (s1 % 2), "#8cf0ff");
    dot(19 + (s1 % 2), 17 - (s1 % 2), "#c8f8ff");
    dot(16 - (s1 % 3), 7, "#5ed8ff");
    dot(13 + (s1 % 2), 17, "#8cf0ff");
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
return cobalt_lightning_lance_8bit;
},
function(){
const lantern_mountain_stairs_8bit = (() => {
  // 石段に灯籠が連なる夕暮れの参道　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const pal = {
    k: "#161d28",
    s: "#2c2444", S: "#44345c", p: "#5c3e64",
    t: "#1b3634", T: "#284c48", d: "#112426",
    r: "#3a2434", R: "#5a3848",
    g: "#646c80", G: "#485064", h: "#9aa2b6",
    c: "#3c4252", C: "#727a90"
  };

  // 丸角の夕暮れビネット背景（周囲2pxの余白を保った20x20）
  const baseRows = [
    "...kkkkkkkkkkkkkk...",
    "..kssSssssssSsSssk..",
    ".ktssppRRRRRRppsstk.",
    "kdtTSprRRRRRRrpSTtdk",
    "kdttTTpggggggpTTttdk",
    "kdtTTtdhhhhhhdTTttdk",
    "kdttTTdggggggdTTttdk",
    "kdtTTtdhhhhhhdTTttdk",
    "kdttTtdggggggdTtTTdk",
    "kdtTTtdhhhhhhdTTttdk",
    "kdttTtdggggggdTtTTdk",
    "kdtTTtdhhhhhhdTTttdk",
    "kdttTtdggggggdTtTTdk",
    "kdtTTtdhhhhhhdTTttdk",
    "kdttTdggggggggdTtTdk",
    "kdtTTdhhhhhhhhdTTtdk",
    "kdttTdggggggggdTtTdk",
    ".kdtTdhhhhhhhhdTTdk.",
    "..kddGGGGGGGGGGddk..",
    "...kkkkkkkkkkkkkk..."
  ];

  function dot(x, y, c) {
    if (x >= 2 && y >= 2 && x <= 21 && y <= 21) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // ビネット本体描画
    for (let j = 0; j < baseRows.length; j++) {
      const row = baseRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        ctx.fillStyle = pal[ch];
        ctx.fillRect(2 + i, 2 + j, 1, 1);
      }
    }

    // 夕暮れの瞬く星
    dot(7, 4, f % 24 < 12 ? "#fff2a8" : "#8c7eb0");
    dot(16, 4, (f + 12) % 24 < 12 ? "#ffe89a" : "#7a6da0");
    dot(12, 3, f % 32 < 16 ? "#fff6cc" : "#6c5e94");

    // 4基の石灯籠（笠・くっきりした縦の橙色の火袋・台座）
    const lanterns = [
      { x: 7, y: 10, ph: 0 },
      { x: 16, y: 10, ph: 11 },
      { x: 6, y: 15, ph: 23 },
      { x: 17, y: 15, ph: 35 }
    ];
    for (const l of lanterns) {
      const fl = (f + l.ph) % 16;
      // 暗い石の笠
      dot(l.x - 1, l.y - 1, "#2a303e");
      dot(l.x, l.y - 1, "#7c8498");
      dot(l.x + 1, l.y - 1, "#2a303e");
      dot(l.x, l.y - 2, "#565e74");
      // 温かく灯る橙・黄の四角い炎
      dot(l.x - 1, l.y, "#3a2e38");
      dot(l.x + 1, l.y, "#3a2e38");
      dot(l.x, l.y, fl % 8 < 4 ? "#fff6b0" : "#ffd248");
      dot(l.x, l.y + 1, fl < 8 ? "#ff8420" : "#ffa832");
      // 石の支柱
      dot(l.x, l.y + 2, "#5c6478");
      dot(l.x - 1, l.y + 2, "#363e50");
      dot(l.x + 1, l.y + 2, "#363e50");
      // 石段へこぼれる温かい照り返し
      const inner = l.x < 12 ? 1 : -1;
      dot(l.x + inner * 2, l.y + 1, fl < 10 ? "#c8864c" : "#a27256");
    }

    return canvas;
  };
})();
return lantern_mountain_stairs_8bit;
},
function(){
const tatami_low_storage_box_8bit = (() => {
  // 畳蓋が開く小上がり収納ベンチ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 0-10閉じ、11-16開く、17-22開き維持、23-28閉じる、29-35待機
    let lift = 0;
    if (f >= 11 && f < 14) lift = 1;
    else if (f >= 14 && f < 23) lift = 2;
    else if (f >= 23 && f < 27) lift = 1;

    // 立体3/4の木箱（正面の長辺 x=3..14, 右短辺 x=15..19）
    for (let i = 0; i < 12; i++) {
      const fx = 3 + i;
      const topY = 12 + Math.floor(i / 4);
      for (let h = 0; h < 6; h++) {
        let c = "#c8904e";
        if (h === 0 || h === 3) c = "#e2b274";
        if (h === 2 || h === 4) c = "#9e6832";
        if (h === 5) c = "#744820";
        px(fx, topY + h, c);
      }
    }
    for (let d = 1; d <= 5; d++) {
      const sx = 14 + d;
      const topY = 14 - Math.floor((d + 1) / 2);
      for (let h = 0; h < 6; h++) {
        let c = "#825228";
        if (h === 0 || h === 3) c = "#9a6636";
        if (h === 5) c = "#543218";
        px(sx, topY + h, c);
      }
    }

    // 蓋が開いた時に見える暗い収納内部
    if (lift > 0) {
      for (let i = 0; i < 12; i++) {
        const fx = 4 + i;
        const baseY = 11 + Math.floor(i / 4);
        if (fx <= 14) {
          px(fx, baseY, "#2a1812");
          if (lift >= 2) px(fx, baseY - 1, "#44281a");
        }
      }
      dot(15, 13, "#362018");
    }

    // 縁付き畳の蓋（奥辺から手前へ塗り、隙間なくすっと持ち上がる）
    for (let d = 5; d >= 0; d--) {
      const rowLift = Math.round(lift * (1 - d / 5));
      for (let i = 0; i < 12; i++) {
        const tx = 3 + i + d;
        const ty = 10 + Math.floor(i / 4) - Math.floor((d + 1) / 2) - rowLift;
        const isEdge = i === 0 || i === 11 || d === 0 || d === 5;
        let c;
        if (isEdge) {
          c = (d === 0 || i === 0) ? "#4a5c32" : "#344422";
        } else {
          c = ((i + d) % 2 === 0) ? "#9ed25e" : "#80b648";
        }
        if (d > 0 && d < 5 && i > 0 && i < 11) {
          px(tx, ty + 1, "#80b648");
        }
        px(tx, ty, c);
        // 蓋の厚み側面
        if (d === 0) px(tx, ty + 1, i % 3 === 0 ? "#c8904e" : "#8a5a2c");
      }
      px(14 + d + 1, 12 - Math.floor((d + 1) / 2) - rowLift + 1, "#623e1e");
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
return tatami_low_storage_box_8bit;
},
function(){
const floating_glass_buoy_net_8bit = (() => {
  // 麻網に包まれた青いガラス浮き玉　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    r: "#e0b070", R: "#a8743a", d: "#704820",
    L: "#62daf8", M: "#26a4e2", D: "#166bb2", S: "#104a84"
  };

  // 透き通った丸い海色のガラス球（中の余計な網模様を無くしてクリーンに）
  const buoyRows = [
    ".......rR.......",
    "......r..R......",
    "......R..r......",
    ".....rRRRRR.....",
    "...rRLLMMLLRr...",
    "..rLLLMMMMMLRr..",
    ".rLLLLMMMMMMMDd.",
    ".RLLLMMMMMMMMDd.",
    "rLLMMMMMMMMMMMDd",
    "rLMMMMMMMMMMMMDd",
    "rMMMMMMMMMMMMDDd",
    "RMMMMMMMMMMMMDDd",
    ".rMMMMMMMMMMDDR.",
    ".RrrDDDDDDDDRRr.",
    "..rRDDDDDDDDDr..",
    "...rRDDDDDDRr...",
    ".....RRRRRR....."
  ];

  // すっきり対称なひし形X字の麻網をガラス球の上から掛ける
  function drawRopeNet() {
    // 大きなXクロス
    for (let k = -4; k <= 4; k++) {
      px(12 + k, 13 + k, k % 2 === 0 ? "#e2b272" : "#a8743a");
      px(12 + k, 13 - k, k % 2 === 0 ? "#d4a060" : "#9c6a34");
    }
    // 外側のダイヤ辺
    const outer = [
      [8, 9], [7, 10], [6, 11], [5, 12],
      [16, 9], [17, 10], [18, 11], [19, 12],
      [6, 14], [7, 15], [8, 16],
      [18, 14], [17, 15], [16, 16]
    ];
    for (let i = 0; i < outer.length; i++) {
      px(outer[i][0], outer[i][1], i % 2 === 0 ? "#b88246" : "#885a2a");
    }
    // 中央と下部の結び目
    px(12, 13, "#f0c888");
    px(12, 8, "#d4a060");
    px(11, 18, "#a8743a");
    px(12, 18, "#d4a060");
  }

  function scene(f) {
    art(4, 3, buoyRows, pal);
    drawRopeNet();

    // ガラス球内部でゆらりと揺れる白いハイライト
    const shift = Math.round(Math.sin(f * Math.PI / 24) * 0.7);
    const bright = f % 24 < 12;
    dot(9 + shift, 10, bright ? "#ffffff" : "#dcf8ff");
    dot(10 + shift, 10, "#e6faff");
    dot(8 + shift, 11, "#9ce8ff");
    dot(14 - shift, 15, bright ? "#b0eeff" : "#62daf8");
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
return floating_glass_buoy_net_8bit;
},
function(){
const paisley_silk_neckerchief_8bit = (() => {
  // 三角に結んだ赤いペイズリー首巻き　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    R: "#be243a", r: "#8a1628", h: "#e44c5e", d: "#580e1c",
    w: "#fff4f6", p: "#ffd4dc"
  };

  function scene(f) {
    const wave = Math.sin(f * Math.PI / 12);
    const sway1 = wave > 0.5 ? 1 : wave < -0.5 ? -1 : 0;
    const sway2 = Math.sin((f - 5) * Math.PI / 12) > 0.5 ? 1 : Math.sin((f - 5) * Math.PI / 12) < -0.5 ? -1 : 0;

    // 首元の輪と中央の丸い結び目
    art(5, 3, [
      "...rrrrrrrr...",
      "..hRRRRRRRRr..",
      ".rR........Rr.",
      ".Rr..hhhh..rR.",
      "rRr.hRRRRr.rRr",
      "dRrr.rRRr.rrRd"
    ], pal);

    // 三角の布本体（繊細な白ドット縁と控えめなペイズリー点描）
    art(4, 9, [
      "rRwRRRRRRRRwRr",
      ".rRRRhRRhRRRr.",
      "..rRwRRRRwRr.."
    ], pal);
    art(6 + sway1, 12, [
      "rRRRRRRRRRr",
      ".rRwRhpRwRr",
      ".dRrRprRrd.",
      "..rRwRRwRr."
    ], pal);
    art(8 + sway2, 16, [
      ".rRRRRRr",
      "..rRwRr.",
      "..drRrd.",
      "...rRr..",
      "....d..."
    ], pal);

    // 結び目のハイライト
    dot(11, 7, "#ff8c9a");
    dot(12, 7, "#ffb0b8");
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
return paisley_silk_neckerchief_8bit;
},
function(){
const geological_fault_block_8bit = (() => {
  // 断層がずれる地殻模型ブロック　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function frontColor(layer) {
    if (layer <= 1) return "#6e4426";
    if (layer <= 3) return "#daa85a";
    if (layer <= 5) return "#dc6830";
    if (layer <= 7) return "#ebd27e";
    return "#583824";
  }
  function sideColor(layer) {
    if (layer <= 1) return "#4a2e1a";
    if (layer <= 3) return "#9e763a";
    if (layer <= 5) return "#9c441e";
    if (layer <= 7) return "#ad9652";
    return "#3b2416";
  }

  function scene(f) {
    let shift = 0;
    if (f >= 10 && f < 22) shift = 1;
    if (f >= 13 && f < 19) shift = 2;

    // 左端3〜15（13px幅）＋奥行き4pxでバランスよく中央配置
    for (let i = 0; i < 13; i++) {
      const fx = 3 + i;
      const topY = 9;
      for (let d = 0; d < 4; d++) {
        const tx = fx + d;
        const ty = topY - 1 - d;
        const faultTop = 8 + Math.floor(d * 0.6);
        const onRightTop = i >= faultTop;
        const dy = onRightTop ? shift : 0;
        const isTopCrack = i === faultTop;
        const grass = isTopCrack ? "#2d4c1c" : ((i + d) % 3 === 0 ? "#88c64e" : (d >= 3 ? "#528a2e" : "#6ca83e"));
        px(tx, ty + dy, grass);
      }
      for (let layer = 0; layer < 9; layer++) {
        const y = topY + layer;
        const faultX = 11 - Math.floor((layer + 1) / 3);
        const isRight = fx >= faultX;
        const dy = isRight ? shift : 0;
        const isCrack = fx === faultX;
        px(fx, y + dy, isCrack ? "#341e18" : frontColor(layer));
      }
    }

    // 右側面（常に右ブロック側なので一緒にずれる）
    for (let d = 1; d <= 4; d++) {
      const sx = 15 + d;
      const topY = 9 - d;
      for (let layer = 0; layer < 9; layer++) {
        px(sx, topY + layer + shift, sideColor(layer));
      }
      px(sx, topY + shift, "#50862c");
    }

    if (shift > 0) {
      post.push([11, 9, "#f8e2a4"]);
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
return geological_fault_block_8bit;
},
function(){
const festival_yo_yo_hook_8bit = (() => {
  // こよりで釣る水風船釣り遊び　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    B: "#2278e0", b: "#58b8fc", D: "#164ea8",
    Y: "#ffd834", y: "#e89c1c", W: "#ffffff", O: "#f2642a",
    P: "#f46ea6", p: "#ffa8cc"
  };

  function scene(f) {
    let lift = 0;
    if (f >= 16 && f < 22) lift = 1;
    else if (f >= 22 && f < 34) lift = 2;
    else if (f >= 34 && f < 40) lift = 1;

    const hookDown = f >= 8 && f < 16 ? 1 : 0;
    const ripple = Math.floor(f / 6) % 3;

    // 青い水面の楕円と波紋
    art(4, 16, [
      "...bbbbbbbbbb...",
      ".bbBBBBBBBBBBbb.",
      "bBBbDDDDDDDDbBBb",
      ".bBBBBBBBBBBBBb.",
      "...DDDDDDDDDD..."
    ], pal);
    if (ripple === 0) {
      dot(7, 17, "#e2f6ff"); dot(16, 17, "#e2f6ff");
    } else if (ripple === 1) {
      dot(6, 18, "#e2f6ff"); dot(17, 18, "#e2f6ff");
    } else {
      dot(8, 19, "#c8eeff"); dot(15, 19, "#c8eeff");
    }

    // 縞柄の黄色い水風船（ふわりと浮く）
    const by = 10 - lift;
    art(8, by, [
      "..YYYY..",
      ".YYYWWY.",
      "YYWWOOYY",
      "YOOOWWYY",
      "yYYOOOyY",
      ".yyYYyy.",
      "..yyyy.."
    ], pal);
    dot(10, by + 1, "#ffffff");
    dot(9, by + 2, "#fff6c8");

    // ゴムの輪っか
    px(11, by - 1, "#ffa8cc");
    px(12, by - 1, "#f46ea6");
    px(11, by - 2, "#f46ea6");

    // すっきり細い紙のこより糸と小さな釣り針（post描画で太黒化を防ぐ）
    const hookY = by - 2 + (lift > 0 ? 0 : hookDown);
    for (let y = 3; y < hookY; y++) {
      dot(12, y, y % 2 === 0 ? "#8a94a6" : "#d8dee8");
    }
    dot(11, hookY, "#586274");
    dot(12, hookY, "#dde4ee");
    dot(13, hookY - 1, "#6d788a");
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
return festival_yo_yo_hook_8bit;
},
function(){
const hand_stop_palm_8bit = (() => {
  // しっかり止めるパーの制止手　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    h: "#ffd8b8", p: "#f4b088", s: "#d2825e", l: "#c27454", k: "#251728"
  };

  const handRows = [
    ".......hp.....",
    "....hp.hp.....",
    "....hp.hp.hp..",
    "....hp.hp.hp..",
    "....hpkhpkhp.h",
    "....hskhskhskp",
    ".hh.ppppppppps",
    "hppsppppppppps",
    ".hspsllppplpps",
    "..hspplppplpps",
    "...sppppllpps.",
    "...spppppppps.",
    "....sppsppps..",
    ".....ssssss...",
    ".....spppps...",
    ".....spppps..."
  ];

  function scene(f) {
    // すっと前へ押し出すような力強い弾み
    const push = (f >= 4 && f < 9) || (f >= 16 && f < 21);
    const oy = push ? -1 : 0;

    art(5, 5 + oy, handRows, pal);

    // 周囲に光る小さな黄色の強調線
    if (push) {
      dot(4, 7, "#ffd842"); dot(3, 6, "#fff298");
      dot(7, 3, "#ffd842"); dot(7, 2, "#fff298");
      dot(13, 2, "#fff298"); dot(14, 3, "#ffd842");
      dot(19, 5, "#ffd842"); dot(20, 4, "#fff298");
      dot(20, 9, "#ffd842"); dot(21, 9, "#fff298");
    } else if (f % 12 < 6) {
      dot(4, 8, "#ffe468");
      dot(19, 6, "#ffe468");
      dot(12, 2, "#fff298");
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
return hand_stop_palm_8bit;
},
function(){
const wooden_temple_blocks_8bit = (() => {
  // 五音が並ぶ木製のテンプルブロック　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawBlock(x, y, w, h, hit) {
    const oy = hit ? -1 : 0;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (j === 0 && w >= 3 && (i === 0 || i === w - 1)) continue;
        let c = "#d4382c";
        if (j === 0) c = hit ? "#ff9070" : "#f26448";
        else if (j === h - 1) c = "#94201c";
        else if (j === h - 2 && i >= Math.floor(w / 2) && w >= 3) c = "#5a161a";
        px(x + i, y + j + oy, c);
      }
    }
    // 小さな丸い艶ハイライト
    px(x + (w >= 4 ? 1 : 0), y + oy, "#ffe0cc");
  }

  function scene(f) {
    // 5個の丸みある赤いテンプルブロック（左大→右小）
    const blocks = [
      { x: 3, y: 9, w: 4, h: 4 },
      { x: 8, y: 10, w: 3, h: 3 },
      { x: 12, y: 10, w: 2, h: 3 },
      { x: 15, y: 11, w: 2, h: 2 },
      { x: 18, y: 11, w: 2, h: 2 }
    ];

    const beat = Math.floor(f / 8) % 6;
    const active = beat < 5 ? beat : -1;
    const sub = f % 8;

    // ブロックと横棒を繋ぐ小さな受け金具
    blocks.forEach((b) => {
      px(b.x + Math.floor(b.w / 2), 13, "#707a8c");
    });

    // 横棒スタンド
    for (let x = 3; x <= 20; x++) {
      px(x, 14, x % 3 === 0 ? "#94a0b2" : "#687284");
      px(x, 15, "#3e4656");
    }
    // 左右の支柱と足台
    for (let y = 15; y <= 19; y++) {
      px(6, y, y === 19 ? "#58442c" : "#8c96a6");
      px(17, y, y === 19 ? "#58442c" : "#8c96a6");
    }
    px(5, 19, "#3c3e4c"); px(7, 19, "#3c3e4c");
    px(16, 19, "#3c3e4c"); px(18, 19, "#3c3e4c");
    // 下に置いた木のマレット（ばち）
    for (let x = 8; x <= 14; x++) {
      px(x, 19 - (x >= 12 ? 1 : 0), "#c89050");
    }
    px(15, 18, "#8c5c30");

    // ブロックと跳ねる音粒
    blocks.forEach((b, idx) => {
      const hit = idx === active && sub < 4;
      drawBlock(b.x, b.y, b.w, b.h, hit);
      if (idx === active && sub >= 1 && sub < 6) {
        const py = b.y - 2 - Math.floor((sub - 1) / 2);
        const pxPos = b.x + Math.floor(b.w / 2);
        dot(pxPos, py, idx % 2 === 0 ? "#ff98c8" : "#ffe868");
        if (sub < 4) dot(pxPos + 1, py + 1, "#ffffff");
      }
    });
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
return wooden_temple_blocks_8bit;
}
]);
