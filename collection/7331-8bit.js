window.pixelBatch("7331-8bit",[
function(){
const plush_mushroom_house_toy_8bit = (() => {
  // 扉が開く布製キノコのおうち玩具　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b161c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const cap = [
    ".....RRRRRR.....",
    "...RRRPWWPRRR...",
    "..RPWWWWPPRRRR..",
    ".RRPWWPRRRWWPRR.",
    ".RRRRRRRRRWWPRR.",
    "RRWWPRRRRRRRRrrR",
    "RRWWPRRRRRPRRrrR",
    "RRRRRRRRRPWWrRRr",
    "rrRRRRRRRRRRrrRr",
    ".rrrrrrrrrrrrrr."
  ];
  const stem = [
    "..CCccccccccCC..",
    "..CccCCCCCCccC..",
    "..cCCCCCCCCCCc..",
    "..cCCCCCCCCCCc..",
    "..cCCCCCCCCCCc..",
    ".gcCCCCCCCCCCcg.",
    "gGCcCCCCCCCCcCGg",
    ".ggccccccccccgg."
  ];
  const PAL = {
    R: "#dc3238", P: "#f26454", r: "#a01e2c", W: "#fff8ea",
    C: "#fff5e2", c: "#d8c2a4",
    g: "#468440", G: "#78c062"
  };

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function scene(f) {
    for (let j = 0; j < stem.length; j++) {
      const row = stem[j];
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(4 + i, 12 + j, c);
      }
    }
    for (let j = 0; j < cap.length; j++) {
      const row = cap[j];
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(4 + i, 3 + j, c);
      }
    }
    // 小さな丸窓（右）
    px(14, 15, "#5a3c28"); px(15, 15, "#ffe898"); px(16, 15, "#5a3c28");
    px(14, 16, "#ffe898"); px(15, 16, "#8c5c34"); px(16, 16, "#ffe898");
    px(14, 17, "#5a3c28"); px(15, 17, "#d49a38"); px(16, 17, "#5a3c28");

    // ふわっと開く茶色い布扉
    const open = pulse(f, 8, 16, 30, 38);
    const doorW = open > 0.65 ? 1 : open > 0.25 ? 2 : 4;
    const warm = open > 0.2;
    for (let y = 14; y <= 18; y++) {
      for (let x = 8; x <= 11; x++) {
        if (warm) {
          const glow = (f % 6 < 3 && (y === 16 || x === 10)) ? "#fff8b8" : "#ffbe3c";
          px(x, y, y === 14 ? "#d47c24" : glow);
        } else {
          px(x, y, "#6a3c22");
        }
      }
    }
    for (let y = 14; y <= 18; y++) {
      for (let i = 0; i < doorW; i++) {
        const x = 8 + i;
        if (y === 14 && (i === 0 || i === doorW - 1) && doorW === 4) {
          px(x, y, "#c8b094");
          continue;
        }
        px(x, y, i === 0 ? "#b87442" : i === doorW - 1 ? "#68381e" : "#8c5028");
      }
    }
    if (doorW >= 3) px(10, 16, "#ffe068");
    if (open > 0.4) {
      px(9, 19, "#ffe488");
      px(10, 19, "#fff6c0");
    }
    if (f % 24 < 6) px(10, 5, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return plush_mushroom_house_toy_8bit;
},
function(){
const capillary_rainbow_cups_8bit = (() => {
  // 色水を繋ぐ虹のキッチン紙実験　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c243a";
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

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function drawCup(x0, dark, mid, light) {
    for (let i = 0; i < 5; i++) px(x0 + i, 9, i === 0 || i === 4 ? "#ffffff" : "#dceaff");
    for (let y = 10; y <= 18; y++) {
      px(x0, y, y === 12 || y === 13 ? "#ffffff" : "#cfe4f8");
      px(x0 + 4, y, "#7c98be");
      for (let i = 1; i <= 3; i++) {
        if (y === 10) px(x0 + i, y, "#eef6ff");
        else if (y === 11) px(x0 + i, y, light);
        else if (y >= 17) px(x0 + i, y, dark);
        else px(x0 + i, y, i === 3 ? dark : mid);
      }
    }
    px(x0, 18, "#8aa8cc");
    px(x0 + 1, 18, "#8aa8cc"); px(x0 + 2, 18, "#8aa8cc"); px(x0 + 3, 18, "#8aa8cc");
  }

  function scene(f) {
    // 3つのふっくら透明カップ（赤・黄・青）
    drawCup(3, "#a81e2c", "#ee3e4c", "#ff9ea4");
    drawCup(9, "#c88208", "#ffd028", "#fff69a");
    drawCup(15, "#164da8", "#348ee8", "#9cd8ff");

    // キッチン紙の虹の橋（赤→橙→黄、黄→緑→青）
    const phase = Math.floor((f / N) * 8);
    const bridge1 = [
      [5, 10], [5, 9], [6, 8], [7, 7], [8, 7], [9, 8], [10, 9], [11, 10]
    ];
    const pal1 = ["#ff4a58", "#ff6840", "#ff8828", "#ffa820", "#ffc620", "#ffe030", "#ffee58", "#fff698"];
    bridge1.forEach(([x, y], idx) => {
      const col = (idx === phase) ? "#ffffff" : pal1[idx];
      px(x, y, col);
      px(x, y + 1, pal1[idx]);
    });

    const bridge2 = [
      [11, 10], [11, 9], [12, 8], [13, 7], [14, 7], [15, 8], [16, 9], [17, 10]
    ];
    const pal2 = ["#ffe030", "#c4e030", "#76d848", "#38c868", "#26b898", "#289cd8", "#348ee8", "#68b8ff"];
    bridge2.forEach(([x, y], idx) => {
      const col = ((idx + 4) % 8 === phase) ? "#ffffff" : pal2[idx];
      px(x, y, col);
      px(x, y + 1, pal2[idx]);
    });

    // 虹の混色がきらめく粒（縁を崩さずに光る）
    const k = Math.floor(f / 6) % 4;
    if (k === 0) dot(8, 5, "#ffaa44");
    if (k === 1) { dot(8, 5, "#ffffff"); dot(7, 5, "#ffaa44"); dot(9, 5, "#ffe858"); }
    if (k === 2) dot(14, 5, "#5ce688");
    if (k === 3) { dot(14, 5, "#ffffff"); dot(13, 5, "#ffe858"); dot(15, 5, "#68c8ff"); }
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
return capillary_rainbow_cups_8bit;
},
function(){
const fencing_piste_reel_8bit = (() => {
  // 剣線を巻き取るフェンシングリール　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e2234";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const caseRows = [
    "...WWWWWW...",
    "..WWwwwwWW..",
    ".WWwrrrrwWW.",
    "WWwrwwwwrwWW",
    "WwwrwwwwrwwW",
    "WwwrwwwwrwwW",
    "WwwrwwwwrwwW",
    "WWwrwwwwrwWW",
    ".WWwrrrrwWW.",
    "..WWssssWW..",
    ".bbSSSSSSbb.",
    "bbbbbbbbbbbb"
  ];
  const PAL = {
    W: "#ffffff", w: "#dce6f4", s: "#9cb0c8", S: "#7a8ea8",
    b: "#425068", r: "#d83038"
  };

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function scene(f) {
    // 伸び縮みする赤いコードの距離
    const pull = pulse(f, 4, 18, 28, 40);
    const cordLen = Math.round(pull * 5);

    // 白い丸型リール本体
    for (let j = 0; j < caseRows.length; j++) {
      const row = caseRows[j];
      for (let i = 0; i < row.length; i++) {
        const c = PAL[row[i]];
        if (c) px(3 + i, 6 + j, c);
      }
    }
    // 中心ハブと回転する針
    const ang = pull * Math.PI * 3;
    const dx = Math.round(Math.cos(ang));
    const dy = Math.round(Math.sin(ang));
    px(8, 11, "#627490");
    px(9, 11, "#8ea2be");
    px(8 + dx, 11 + dy, "#3c4c66");
    // 外周の赤い目盛り
    px(8, 8, "#ff6870"); px(8, 14, "#cc222e");
    px(5, 11, "#ff6870"); px(12, 11, "#cc222e");

    // 右側のコード出口ノズル
    px(14, 10, "#9cb0c8"); px(14, 11, "#7a8ea8"); px(14, 12, "#586a84");
    px(15, 11, "#d83038");

    // 細い赤いコード
    for (let i = 0; i < cordLen; i++) {
      const cx = 16 + i;
      const cy = 11 + (pull > 0.2 && pull < 0.9 && i === 2 ? 1 : 0);
      px(cx, cy, i % 2 === 0 ? "#ff4a52" : "#cc202c");
    }
    // 先端コネクタ（黒いプラグ）
    const px0 = Math.min(19, 16 + cordLen);
    px(px0, 10, "#4e5e78");
    px(px0, 11, "#2e384e");
    px(px0, 12, "#4e5e78");
    px(px0 + 1, 11, "#b4c6de");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fencing_piste_reel_8bit;
},
function(){
const brass_rivet_assortment_8bit = (() => {
  // 真鍮の丸頭リベット小粒セット　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2c1a14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function dome(x, y, rows) {
    const P = { h: "#fff4b8", Y: "#ffd858", G: "#e2a424", b: "#a66816", d: "#6b3b12" };
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) {
        const c = P[r[i]];
        if (c) px(x + i, y + j, c);
      }
    });
  }

  function scene(f) {
    // 独立した丸頭リベットとワッシャー（重なりすぎず一粒ずつ読める配置）
    // 中央上の大きい丸頭リベット
    dome(9, 4, [
      "..hhG..",
      ".hYYGb.",
      "hYYYGGb",
      "YYGGGbd",
      ".bbbdd."
    ]);
    // 左の小リベット
    dome(3, 8, [
      ".hG.",
      "hYGb",
      "YGbd",
      ".dd."
    ]);
    // 右の小リベット
    dome(17, 7, [
      ".hG.",
      "hYGb",
      "YGbd",
      ".dd."
    ]);
    // 左下の丸頭リベット
    dome(5, 14, [
      ".hYG.",
      "hYGGb",
      ".bbb."
    ]);
    // 右中央のワッシャー輪
    dome(15, 13, [
      ".YG.",
      "YdbG",
      ".bb."
    ]);
    // 下中央の平ワッシャー輪
    dome(10, 17, [
      ".YYG.",
      "YddGb",
      ".bbb."
    ]);

    // 左から右へ順にきらめく鋭い白い光点
    const sparks = [
      [4, 9, 6],
      [6, 15, 12],
      [11, 5, 18],
      [12, 18, 24],
      [16, 14, 30],
      [18, 8, 36]
    ];
    sparks.forEach(([sx, sy, st]) => {
      const d = Math.abs(((f - st + N + N / 2) % N) - N / 2);
      if (d <= 2) {
        px(sx, sy, "#ffffff");
        if (d === 0) {
          px(sx - 1, sy, "#fff8d0");
          px(sx + 1, sy, "#fff8d0");
        }
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return brass_rivet_assortment_8bit;
},
function(){
const wooden_bowling_mini_8bit = (() => {
  // 卓上ミニ木製ボウリング盤　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1a14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function pin(x, y, tilt) {
    px(x + tilt, y - 3, "#fffaf0");
    px(x + tilt, y - 2, "#d83038");
    px(x, y - 1, "#fffaf0");
    px(x, y, "#c8d4e2");
  }

  function scene(f) {
    // 温かな斜めの木製ボウリング盤（手前を少し広めに取って奥行き感を強調）
    for (let step = 0; step < 12; step++) {
      const bx = 4 + step;
      const by = 17 - Math.floor(step * 0.72);
      const w = step < 4 ? 3 : 2;
      for (let k = -2; k <= w; k++) {
        const x = bx + k;
        const y = by + Math.floor(k * 0.5);
        let col = (step + k) % 2 === 0 ? "#df9c54" : "#c8823c";
        if (k === -2) col = "#f2c27e";
        if (k === w) col = "#9c5e28";
        if (k === 0 && step >= 2 && step <= 8) col = "#d83838";
        px(x, y, col);
      }
      px(bx + w, by + Math.floor(w * 0.5) + 1, "#7c461e");
      px(bx + w - 1, by + Math.floor(w * 0.5) + 1, "#9a5c28");
    }
    for (let k = -2; k <= 3; k++) {
      px(3 + k, 18 + Math.floor(k * 0.5), "#9c5e28");
      px(3 + k, 19 + Math.floor(k * 0.5), "#703c1a");
    }

    let roll = 0;
    let scatter = 0;
    if (f < 16) {
      roll = f / 16;
    } else if (f < 26) {
      roll = 1 - (f - 16) * 0.025;
      scatter = Math.sin(((f - 16) / 10) * Math.PI);
    } else if (f < 36) {
      roll = 0.75 * (1 - (f - 26) / 10);
      scatter = Math.sin(((f - 26) / 10) * Math.PI) * 0.35;
    }

    // 奥に並ぶ6本の白木ピン
    const tL = Math.round(-scatter * 1.1);
    const tR = Math.round(scatter * 1.1);
    const tM = Math.round(scatter * 0.6);
    pin(13, 8, tL);
    pin(15, 7, tM);
    pin(17, 7, tR);
    pin(14, 9, tL);
    pin(16, 9, tR);
    pin(15, 10, tM);

    if (f >= 15 && f <= 20) {
      px(12, 10, "#ffffff");
      px(14, 11, "#fff298");
    }

    // 丸く艶やかな青い木球
    const bx = Math.round(4 + roll * 7);
    const by = Math.round(16 - roll * 5);
    px(bx, by - 2, "#58b0f8"); px(bx + 1, by - 2, "#286cd0");
    px(bx - 1, by - 1, "#286cd0"); px(bx, by - 1, "#b8e8ff"); px(bx + 1, by - 1, "#286cd0"); px(bx + 2, by - 1, "#14387c");
    px(bx, by, "#14387c"); px(bx + 1, by, "#14387c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_bowling_mini_8bit;
},
function(){
const rainbow_prism_spark_fx_8bit = (() => {
  // 七色の菱形閃光が弾ける祝福光　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22183a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function diamond(cx, cy, r, c1, c2) {
    if (r <= 0) return;
    px(cx, cy, c2);
    if (r >= 2) {
      px(cx - 1, cy, c1);
      px(cx + 1, cy, c1);
      px(cx, cy - 1, c1);
      px(cx, cy + 1, c1);
    }
    if (r >= 3) {
      px(cx, cy - 2, c1);
      px(cx, cy + 2, c1);
      px(cx - 2, cy, c1);
      px(cx + 2, cy, c1);
    }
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const alt = Math.sin(ph * 4);
    const cx = 11, cy = 11;

    // 中央の白い十字星
    const arm = alt >= 0 ? 4 : 3;
    const core = alt >= 0 ? "#ffffff" : "#e6f6ff";
    const edge = alt >= 0 ? "#d2f0ff" : "#b8e0ff";
    for (let d = -arm; d <= arm; d++) {
      const col = Math.abs(d) <= 1 ? core : edge;
      px(cx + d, cy, col);
      px(cx, cy + d, col);
    }
    px(cx - 1, cy - 1, edge); px(cx + 1, cy - 1, edge);
    px(cx - 1, cy + 1, edge); px(cx + 1, cy + 1, edge);
    if (alt < 0) {
      px(cx - 2, cy - 2, "#fff8d6");
      px(cx + 2, cy + 2, "#fff8d6");
    }

    // 4方向の主菱形（赤・黄・水色・紫）
    const pulseA = Math.sin(ph * 2) > 0;
    const pOff = pulseA ? 1 : 0;
    diamond(cx, cy - 7 - pOff, 2, "#ff3b6b", "#ffc6d4");
    diamond(cx + 7 + pOff, cy, 2, "#ffc928", "#fff6b8");
    diamond(cx, cy + 7 + pOff, 2, "#24b8ff", "#c4f6ff");
    diamond(cx - 7 - pOff, cy, 2, "#9e3dff", "#e4c2ff");

    // 4斜めの小菱形（橙・緑・青・桃）
    const diagA = Math.sin(ph * 2 + Math.PI * 0.5) > 0;
    const diagB = Math.sin(ph * 2 - Math.PI * 0.5) > 0;
    const dr1 = diagA ? 2 : 1;
    const dr2 = diagB ? 2 : 1;
    diamond(cx + 5, cy - 5, dr1, "#ff7a24", "#ffdca8");
    diamond(cx + 5, cy + 5, dr2, "#28d45a", "#c2ffd4");
    diamond(cx - 5, cy + 5, dr1, "#3574ff", "#bfd4ff");
    diamond(cx - 5, cy - 5, dr2, "#ff48b0", "#ffc4ea");

    // 外周で瞬く極小の粒
    if (Math.sin(ph * 4 + 0.8) > 0.25) px(cx + 3, cy - 8, "#ffe46b");
    if (Math.sin(ph * 4 + 2.3) > 0.25) px(cx + 8, cy + 3, "#7affb0");
    if (Math.sin(ph * 4 + 3.9) > 0.25) px(cx - 3, cy + 8, "#80e8ff");
    if (Math.sin(ph * 4 + 5.1) > 0.25) px(cx - 8, cy - 3, "#ff9cd2");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return rainbow_prism_spark_fx_8bit;
},
function(){
const smart_plant_soil_probe_8bit = (() => {
  // 土に挿す二本針の水分センサー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b1f30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const HEAD = [
    "...WWWWWW...",
    "..WWHHHHWW..",
    ".WHHBBBBHHW.",
    ".WHBNNNNBHW.",
    "WWHBNNNNBHWW",
    "WCHBNNNNBHCC",
    "WCHBNNNNBHCC",
    "CCHBNNNNBHCC",
    ".CCBBBBBBCC.",
    "..TTCCCCTT..",
    "...TTTTTT..."
  ];
  const PAL = {
    W: "#ffffff", H: "#e6effa", C: "#b6c7de",
    B: "#203657", N: "#15233d",
    T: "#39b58e"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // 二本の銀色測定針
    for (const bx of [8, 14]) {
      for (let y = 14; y <= 19; y++) {
        px(bx, y, "#e6f0fc");
        px(bx + 1, y, y <= 15 ? "#8094b0" : "#6c809e");
      }
      px(bx, 20, "#a8bad4");
    }

    // 丸い白ヘッド
    art(6, 3, HEAD, PAL);

    // 右上の控えめな影と下部のミント縁
    px(15, 11, "#8ba2bf");
    px(14, 12, "#248768");
    px(13, 13, "#248768");
    px(12, 13, "#248768");

    // 画面内で明滅する青いしずくランプ
    const dDark = glow > 0.55 ? "#2eb8ff" : "#1c7ad4";
    const dMid = glow > 0.55 ? "#7cf0ff" : "#3aa8f0";
    const dHi = glow > 0.65 ? "#ffffff" : "#b8f4ff";
    if (glow > 0.72) {
      px(10, 8, "#225e9e"); px(13, 8, "#225e9e");
      px(10, 9, "#225e9e"); px(13, 9, "#225e9e");
    }
    px(11, 6, dMid); px(12, 6, dDark);
    px(11, 7, dHi); px(12, 7, dMid);
    px(10, 8, dDark); px(11, 8, dHi); px(12, 8, dMid); px(13, 8, dDark);
    px(10, 9, dDark); px(11, 9, dMid); px(12, 9, dDark); px(13, 9, dDark);
    px(11, 10, dDark); px(12, 10, dDark);

    // 右上へふわりと通知する電波粒
    const sig = f % 24;
    if (sig >= 3 && sig <= 14) {
      px(18, 4, "#4ac8ff");
      px(19, 5, "#9cf0ff");
    }
    if (sig >= 8 && sig <= 19) {
      px(19, 3, "#4ac8ff");
      px(20, 4, "#7ae2ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return smart_plant_soil_probe_8bit;
},
function(){
const desktop_paper_spike_8bit = (() => {
  // 伝票を刺す真鍮の伝票差し　12fps・48コマ
  const S = 24, N = 48;
  const K = "#26181f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    B: "#f8d46a", b: "#d9982c", d: "#995c16", h: "#fff4b8",
    S: "#eef4fa", s: "#98a9c0",
    P: "#fffdf6", p: "#ece2d0", e: "#c4b49c",
    r: "#d84c4c", t: "#6f7484"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function slip(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
    });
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 丸い真鍮の重り台
    slip(5, 17, [
      "...BBBBBBBB...",
      ".BBhhhBBBBbbB.",
      "BBBBBBBBBBbbdd",
      ".dddddddddddd."
    ]);

    // 針の下側
    for (let y = 10; y <= 17; y++) px(11, y, y % 3 === 0 ? PAL.S : PAL.s);

    // 刺さった三枚の白伝票（段々と輪郭の陰）
    slip(6, 14, [
      "PPPPPPPPPPPP",
      "pPPtPPrPPpPe",
      "eeeeeeeeeeee"
    ]);
    slip(5, 12, [
      "PPPPPPPPPPPP",
      "pPrPPtttPppe",
      "eeeeeeeeeeee"
    ]);
    slip(7, 10, [
      "PPPPPPPPPPP",
      "pPttPPrPpPe",
      "eeeeeeeeeee"
    ]);

    // 真っ直ぐ伸びる針の上側
    for (let y = 3; y <= 10; y++) {
      px(11, y, y === 3 ? PAL.S : (y % 2 === 0 ? PAL.S : PAL.s));
    }

    // 上から一枚の紙がふわっと降りて重なる動き
    let dy = 0, dx = 0;
    if (f < 26) {
      const u = f / 26;
      const ease = 1 - (1 - u) * (1 - u);
      dy = Math.round(ease * 5);
      dx = Math.round(Math.sin(u * Math.PI * 2) * 0.8);
    } else if (f < 36) {
      dy = 5;
      dx = 0;
    } else {
      const u = (f - 36) / 12;
      dy = Math.round((1 - u) * 0);
      dx = Math.round(Math.sin(u * Math.PI) * 0.6);
    }
    const sy = 4 + dy;
    const sx = 6 + dx;
    slip(sx, sy, [
      "PPPPPPPPPPP",
      "PPttPPrPPPe",
      "eeeeeeeeeee"
    ]);
    // 針に刺さっている箇所を見せる
    if (sy <= 9) px(11, sy, PAL.s);
    px(11, 3, PAL.S);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return desktop_paper_spike_8bit;
},
function(){
const town_bell_fire_post_8bit = (() => {
  // 軒下の小さな半鐘付き通報柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#231720";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    R: "#e24a38", r: "#b02622", G: "#f5ca4c", g: "#c4841c",
    W: "#8c5a38", w: "#5c3620",
    C: "#7c889e", c: "#4e586e",
    I: "#7482a0", i: "#465068", d: "#272e3f",
    B: "#e6323a", H: "#ffffff", M: "#a86d3e", m: "#6e4222"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
    });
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const cycle = f % 24;
    const hit = cycle >= 10 && cycle <= 12;
    const swing = cycle < 8 ? 0 : (cycle < 10 ? -1 : (hit ? -2 : (cycle < 16 ? -1 : 0)));
    const bellDx = cycle === 11 ? -1 : 0;

    // 柱と台座
    art(4, 18, [
      ".CCCCC.",
      "CcccccC",
      "ccccccc"
    ]);
    for (let y = 8; y <= 17; y++) {
      px(6, y, PAL.W);
      px(7, y, PAL.w);
    }
    // 通報ボタン箱（くっきりした白ボタン）
    art(4, 13, [
      "BBBBB",
      "BBHBB",
      "BHHHB",
      "BBBBB"
    ]);
    // 軒の横木
    for (let x = 6; x <= 16; x++) px(x, 8, x % 3 === 0 ? PAL.W : PAL.w);

    // 黒鉄の半鐘
    art(10 + bellDx, 9, [
      ".II.",
      "IiiI",
      "Iiid",
      "Iiid",
      "iiid",
      "dddd"
    ]);
    px(11 + bellDx, 15, PAL.g);

    // 赤い小屋根と金の棟
    art(4, 3, [
      ".....GGGG.....",
      "..RRRRggRRRR..",
      ".RrRrRrRrRrRr.",
      "RrrRrrRrrRrrRr",
      ".rrrrrrrrrrrr."
    ]);

    // 吊るされた木槌が鐘を打つ
    const mx = 18 + swing;
    px(17, 9, PAL.w);
    px(17 + (swing < -1 ? -1 : 0), 10, PAL.w);
    px(mx, 11, "#d89250");
    px(mx + 1, 11, PAL.m);
    px(mx, 12, PAL.M);
    px(mx + 1, 12, PAL.m);
    px(mx, 13, PAL.m);

    // コンと鳴った時の金の音波の輪
    if (cycle >= 11 && cycle <= 16) {
      px(14, 12, "#ffe866");
      px(15, 11, "#ffe866");
      px(15, 13, "#ffbc2e");
    }
    if (cycle >= 14 && cycle <= 20) {
      px(18, 10, "#ffe866");
      px(19, 12, "#ffca3c");
      px(18, 14, "#ffaa22");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return town_bell_fire_post_8bit;
},
function(){
const gecko_sticky_toepad_8bit = (() => {
  // 細かな溝が並ぶヤモリの足裏　12fps・48コマ
  const S = 24, N = 48;
  const K = "#18291d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    L: "#8be64a", M: "#56ad2b", D: "#327520",
    W: "#f6ffeb", w: "#cdeea8", G: "#78cf3c"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, PAL[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 2; y <= S - 3; y++) {
      for (let x = 2; x <= S - 3; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function pad(pts, glow) {
    const c1 = glow ? "#ffffff" : "#f2fee4";
    const c2 = glow ? "#d8ffbe" : "#c0e69c";
    const rim = glow ? "#9bf258" : "#62b830";
    for (let i = 0; i < pts.length; i++) {
      const [x, y, kind] = pts[i];
      if (kind === "r") px(x, y, rim);
      else if (kind === "a") px(x, y, c1);
      else px(x, y, c2);
    }
  }

  function scene(f) {
    // 幹（足首）と手のひら
    art(6, 13, [
      ".LLMMLLMMLL.",
      ".LMMWWWWMMD.",
      "..MMLwwLMD..",
      "...LLMMMD...",
      "...LLMMMD...",
      "...LMMMMD...",
      "...LMMMMD...",
      "....DDDD...."
    ]);

    // 5本指が順にぐっと光りながら密着する（各指の間をくっきり空ける）
    const active = (start) => {
      const d = ((f - start) + N) % N;
      return d < 14;
    };
    const g0 = active(0), g1 = active(9), g2 = active(18), g3 = active(27), g4 = active(36);
    const dy = (on) => (on ? -1 : 0);

    // 1: 左端の指
    pad([
      [3, 10 + dy(g0), "r"], [4, 10 + dy(g0), "a"], [5, 10 + dy(g0), "r"],
      [3, 11 + dy(g0), "a"], [4, 11 + dy(g0), "b"], [5, 11 + dy(g0), "a"], [6, 11, "r"],
      [4, 12, "r"], [5, 12, "b"], [6, 12, "a"], [7, 13, "r"]
    ], g0);
    // 2: 左上の指
    pad([
      [6, 6 + dy(g1), "r"], [7, 6 + dy(g1), "a"], [8, 6 + dy(g1), "r"],
      [6, 7 + dy(g1), "a"], [7, 7 + dy(g1), "b"], [8, 7 + dy(g1), "a"],
      [6, 8 + dy(g1), "r"], [7, 8, "a"], [8, 8, "b"], [9, 8, "r"],
      [7, 9, "r"], [8, 9, "a"], [9, 9, "b"],
      [8, 10, "r"], [9, 10, "a"], [9, 11, "r"], [9, 12, "b"]
    ], g1);
    // 3: 中央の長い指
    pad([
      [11, 5 + dy(g2), "r"], [12, 5 + dy(g2), "r"],
      [10, 6 + dy(g2), "r"], [11, 6 + dy(g2), "a"], [12, 6 + dy(g2), "a"], [13, 6 + dy(g2), "r"],
      [10, 7 + dy(g2), "a"], [11, 7 + dy(g2), "b"], [12, 7 + dy(g2), "b"], [13, 7 + dy(g2), "a"],
      [10, 8, "r"], [11, 8, "a"], [12, 8, "a"], [13, 8, "r"],
      [11, 9, "b"], [12, 9, "b"],
      [11, 10, "a"], [12, 10, "a"],
      [11, 11, "b"], [12, 11, "b"], [11, 12, "a"], [12, 12, "a"]
    ], g2);
    // 4: 右上の指
    pad([
      [15, 6 + dy(g3), "r"], [16, 6 + dy(g3), "a"], [17, 6 + dy(g3), "r"],
      [15, 7 + dy(g3), "a"], [16, 7 + dy(g3), "b"], [17, 7 + dy(g3), "a"],
      [14, 8, "r"], [15, 8, "b"], [16, 8, "a"], [17, 8 + dy(g3), "r"],
      [14, 9, "b"], [15, 9, "a"], [16, 9, "r"],
      [14, 10, "a"], [15, 10, "r"], [14, 11, "r"], [14, 12, "b"]
    ], g3);
    // 5: 右端の指
    pad([
      [18, 10 + dy(g4), "r"], [19, 10 + dy(g4), "a"], [20, 10 + dy(g4), "r"],
      [17, 11, "r"], [18, 11 + dy(g4), "a"], [19, 11 + dy(g4), "b"], [20, 11 + dy(g4), "a"],
      [16, 13, "r"], [17, 12, "a"], [18, 12, "b"], [19, 12, "r"]
    ], g4);

    // 吸盤の付け根を馴染ませる
    px(10, 13, PAL.G); px(13, 13, PAL.G);
    px(11, 13, PAL.W); px(12, 13, PAL.W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gecko_sticky_toepad_8bit;
}
]);
