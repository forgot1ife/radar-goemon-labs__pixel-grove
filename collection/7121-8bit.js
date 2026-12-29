window.pixelBatch("7121-8bit",[
function(){
const finger_cot_protector_8bit = (() => {
  // 指先を守る白い医療用指サック　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    // 軽く弾む動き（着地時に1pxぷくっと広がる）
    const bounce = f <= 5 ? -1 : (f === 6 || f === 18) ? 1 : (f >= 12 && f <= 16) ? -1 : 0;
    const dy = bounce === -1 ? -1 : 0;
    const puff = bounce === 1 ? 1 : 0;
    const shineY = 17 - Math.floor((f / N) * 14);

    // 乳白色のゴム本体（濃い青灰の影でしっかり立体感）
    for (let y = 4; y <= 15; y++) {
      const yy = y + dy;
      let rx = 4;
      if (y === 4) rx = 2;
      else if (y === 5) rx = 3;
      else if (y >= 11) rx = 4 + (y >= 14 ? puff : 0);
      for (let dx = -rx; dx <= rx; dx++) {
        const x = 11 + dx;
        let col = "#e6eef6";
        if (dx <= -rx + 1 && y <= 11) col = "#ffffff";
        else if (dx >= rx - 1) col = "#4d6382";
        else if (dx >= rx - 2) col = "#7991b0";
        else if (dx >= 0) col = "#b5c7dc";
        // 曲線に沿ってきらめく清潔な光沢
        if (dx <= -1 && dx >= -2 && Math.abs(y - shineY) <= 1) {
          col = "#ffffff";
        }
        px(x, yy, col);
      }
    }

    // くるりと巻かれた白いゴム縁（2段リング）
    const rimW = 6 + puff;
    for (let dx = -rimW; dx <= rimW; dx++) {
      const x = 11 + dx;
      const topC = dx < -1 ? "#ffffff" : dx < 2 ? "#c7d6e8" : "#617896";
      const midC = dx < -2 ? "#edf3fa" : dx < 1 ? "#8ea4bf" : "#435673";
      const botC = dx < -3 ? "#b5c7dc" : "#3a4c66";
      px(x, 16 + dy, topC);
      px(x, 17 + dy, midC);
      if (Math.abs(dx) <= rimW - 1) px(x, 18 + dy, botC);
    }
    // 縁の内側シャドウ
    for (let dx = -4; dx <= 4; dx++) px(11 + dx, 19 + dy, "#34445c");
    // 先端の小さなきらめき
    if (f % 12 < 3) {
      px(9, 5 + dy, "#ffffff");
      px(8, 6 + dy, "#ffffff");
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
return finger_cot_protector_8bit;
},
function(){
const convection_tank_loop_8bit = (() => {
  // 赤青の水が巡る対流実験水槽　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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

  // 時計回りの対流ループ座標（左下赤→上昇→右へ→右下青へ沈降→左へ）
  const loop = [
    [6, 15], [6, 13], [6, 11], [6, 9], [7, 8],
    [9, 8], [11, 8], [13, 8], [15, 8], [17, 8],
    [17, 10], [17, 12], [17, 14], [16, 15],
    [14, 15], [12, 15], [10, 15], [8, 15]
  ];
  const colorAt = (idx) => {
    if (idx <= 4) return ["#ff3038", "#ff7a52"];
    if (idx <= 8) return ["#c9429e", "#ff75a8"];
    if (idx <= 13) return ["#1a65d9", "#4db4ff"];
    return ["#2648b8", "#6b9eff"];
  };

  function scene(f) {
    // 透明な四角いガラス水槽本体
    for (let y = 5; y <= 17; y++) {
      for (let x = 3; x <= 20; x++) {
        const border = x === 3 || x === 20 || y === 17;
        if (border) px(x, y, x === 3 ? "#e6f5ff" : "#8fb0c7");
        else if (y === 5) px(x, y, "#ffffff");
        else if (y === 6) px(x, y, "#d9f0fc");
        else px(x, y, "#b8d9eb");
      }
    }
    // ガラス上縁のハイライト
    px(4, 5, "#ffffff"); px(19, 5, "#d9f0fc");
    // 水槽の台脚
    for (let x = 4; x <= 19; x++) px(x, 18, x <= 6 || x >= 17 ? "#4b5869" : "#6c7c91");

    // 左下の温水ヒーター・右下の冷水パック
    px(5, 16, "#b81d2a"); px(6, 16, "#ff4d42"); px(7, 16, "#ff8259"); px(8, 16, "#b81d2a");
    px(15, 16, "#14489e"); px(16, 16, "#2c82f0"); px(17, 16, "#75cfff"); px(18, 16, "#14489e");

    // 赤上昇・青沈降の滑らかな対流渦
    const shift = Math.floor((f / N) * loop.length);
    for (let i = 0; i < loop.length; i++) {
      const [lx, ly] = loop[i];
      const [mainC, hiC] = colorAt(i);
      const pulse = (i - shift + loop.length) % 6;
      if (pulse <= 2) {
        px(lx, ly, pulse === 0 ? "#ffffff" : hiC);
        const nx = lx + (i <= 4 ? 1 : i >= 10 && i <= 13 ? -1 : 0);
        const ny = ly + (i >= 5 && i <= 9 ? 1 : i >= 14 ? -1 : 0);
        px(nx, ny, mainC);
      } else {
        px(lx, ly, mainC);
      }
    }
    // 中央に渦の余韻を示す淡い水筋
    px(10, 11, "#9cc6e0"); px(11, 10, "#9cc6e0");
    px(13, 12, "#9cc6e0"); px(12, 13, "#9cc6e0");
    // ガラス斜め光沢
    px(5, 7, "#f0faff"); px(5, 8, "#dcf2ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return convection_tank_loop_8bit;
},
function(){
const bicycle_courier_youth_8bit = (() => {
  // 赤い配達鞄の自転車メッセンジャー　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    // 小さく弾みながらヘルメットつばを直す
    const hop = (f >= 4 && f <= 9) || (f >= 16 && f <= 20) ? -1 : 0;
    const adjust = f >= 6 && f <= 14;
    const tilt = (f >= 9 && f <= 11) ? 1 : 0;

    // 脚と赤いスニーカー（地面に接地）
    art(8, 16, [
      ".pp.pp.",
      ".pp.pp.",
      ".rW.rW.",
      "rrw.rrw"
    ], { p: "#2c3545", r: "#e62e38", W: "#ffffff", w: "#d4dde8" });

    // 上半身・ジャケット・斜め掛けストラップ
    art(7, 10 + hop, [
      ".TTTTT.",
      "TssKTTT",
      "TTTKGTT",
      "TTKKTTT",
      "TTTTTTT",
      ".ppppp."
    ], {
      T: "#397296", s: "#27506b",
      K: "#2e323d", G: "#ffe054",
      p: "#2c3545"
    });

    // 赤い防水メッセンジャーバッグ（腰左側に大きく存在感）
    art(5, 11 + hop, [
      "RRRRr",
      "RrHRr",
      "RRrRr",
      "rRRrr"
    ], { R: "#e0242d", r: "#94141c", H: "#ff7a70" });

    // 顔
    art(8, 6 + hop, [
      ".hss..",
      ".sksk.",
      ".spss.",
      "..ss.."
    ], { h: "#4a2c1d", s: "#ffdfc4", k: "#251728", p: "#f09a8a" });

    // 黄色い自転車ヘルメットとつば（きゅっと直す）
    art(7, 3 + hop + tilt, [
      "..HHH...",
      ".HYYYy..",
      "HYYYYyy.",
      ".yyyKKK."
    ], {
      H: "#fff799", Y: "#ffd426", y: "#d99212", K: "#2c3545"
    });
    // あご紐
    px(9, 8 + hop, "#3b2d26");

    // 腕（つばを直すときに右手がスッと上がる）
    if (adjust) {
      px(13, 10 + hop, "#397296");
      px(14, 9 + hop, "#397296");
      px(14, 8 + hop, "#ffdfc4");
      px(14, 7 + hop + tilt, "#ffdfc4");
      px(13, 6 + hop + tilt, "#f0b892");
    } else {
      px(13, 11 + hop, "#397296");
      px(14, 12 + hop, "#4e8fb8");
      px(14, 13 + hop, "#ffdfc4");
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
return bicycle_courier_youth_8bit;
},
function(){
const cotton_grass_tuffets_8bit = (() => {
  // 白い綿毛が揺れるワタスゲの穂　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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

  function puff(cx, cy, r, gust) {
    const rr = Math.ceil(r);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx - gust * 0.25, dy);
        if (d > r + 0.1) continue;
        let col = "#f2f7fc";
        if (dy < 0 && dx <= 0) col = "#ffffff";
        else if (dy >= 1) col = "#9bb4cf";
        else if (dx >= 1) col = "#c7d8eb";
        px(cx + dx, cy + dy, col);
      }
    }
    // 穂の下の茶色いガク
    px(cx - 1, cy + rr, "#754c24");
    px(cx, cy + rr, "#9c6b36");
    px(cx + 1, cy + rr, "#633d1a");
    // 涼風にたなびく綿毛の先
    if (gust > 0.35) px(cx + rr + 1, cy - 1, "#ffffff");
    else if (gust < -0.35) px(cx - rr - 1, cy - 1, "#ffffff");
  }

  function stem(bx, by, tx, ty, col) {
    const steps = Math.max(Math.abs(tx - bx), Math.abs(ty - by));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bend = Math.sin(t * Math.PI) * 0.6;
      const x = bx + (tx - bx) * (t * t * 0.6 + t * 0.4) + bend;
      const y = by + (ty - by) * t;
      px(x, y, i % 3 === 0 ? "#5db852" : col);
    }
  }

  function scene(f) {
    const t = f / N;
    const wind = Math.sin(t * Math.PI * 2) * 1.6;

    // 湿原の細い緑の株元
    px(9, 19, "#265929"); px(10, 19, "#3e853c"); px(11, 19, "#54a84b");
    px(12, 19, "#3e853c"); px(13, 19, "#265929");
    px(8, 18, "#3e853c"); px(7, 17, "#5db852");
    px(14, 18, "#3e853c"); px(15, 17, "#5db852");

    // 3本の茎（揃って大きくたなびく）
    const p1x = Math.round(7 + wind * 0.8), p1y = 11;
    const p2x = Math.round(11.5 + wind * 1.0), p2y = 6;
    const p3x = Math.round(16 + wind * 0.8), p3y = 12;

    stem(10, 18, p1x, p1y + 2, "#2f7d3a");
    stem(11, 18, p2x, p2y + 3, "#368a40");
    stem(13, 18, p3x, p3y + 2, "#2f7d3a");

    // 3つの真っ白なふわふわ綿玉
    puff(p1x, p1y, 2.0, wind);
    puff(p3x, p3y, 2.0, wind);
    puff(p2x, p2y, 2.4, wind);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return cotton_grass_tuffets_8bit;
},
function(){
const patch_bay_modular_synth_8bit = (() => {
  // 色ケーブルが交差するモジュラー盤　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function cable(x0, y0, cx, cy, x1, y1, mainC, hiC, plugC) {
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      px(x, y, i % 4 === 0 ? hiC : mainC);
    }
    px(x0, y0, plugC);
    px(x1, y1, plugC);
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
    // 黒いモジュラーパネルと銀サイドレール
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (x === 3 || x === 20) px(x, y, y % 2 === 0 ? "#aeb9c9" : "#7e8a9e");
        else if (y === 4) px(x, y, "#434c5e");
        else if (y === 19) px(x, y, "#1d212b");
        else if (x === 9 || x === 14) px(x, y, "#1d212b");
        else px(x, y, "#2e3442");
      }
    }
    // 四隅の銀ネジ
    px(3, 5, "#f0f5fc"); px(20, 5, "#f0f5fc");
    px(3, 18, "#d4e0ec"); px(20, 18, "#d4e0ec");

    // リズムよく交互に点滅するLED群
    const step = Math.floor(f / 4) % 8;
    const leds = [
      { x: 5, y: 6, on: "#3eff8b", off: "#1e4a34", active: step === 0 || step === 4 },
      { x: 7, y: 6, on: "#ffb82b", off: "#4f3b1e", active: step === 1 || step === 5 },
      { x: 11, y: 6, on: "#ff55b8", off: "#4d203a", active: step === 2 || step === 6 },
      { x: 16, y: 6, on: "#3ee8ff", off: "#1e4452", active: step === 3 || step === 7 },
      { x: 18, y: 6, on: "#ff5c42", off: "#4d241e", active: step % 2 === 0 }
    ];
    for (const l of leds) px(l.x, l.y, l.active ? l.on : l.off);

    // 回転つまみ（2つ）
    const rot = Math.floor(f / 8) % 4;
    const knobPos = [[0, 0], [1, 0], [1, 1], [0, 1]][rot];
    for (const kx of [5, 16]) {
      px(kx, 8, "#6f7d94"); px(kx + 1, 8, "#6f7d94");
      px(kx, 9, "#4e596b"); px(kx + 1, 9, "#4e596b");
      px(kx + knobPos[0], 8 + knobPos[1], "#eef4fc");
    }

    // 銀色のジャック配列
    const jackYs = [11, 14, 17];
    const jackXs = [5, 7, 11, 12, 16, 18];
    for (const jy of jackYs) {
      for (const jx of jackXs) {
        px(jx, jy, "#c8d4e3");
      }
    }
    // 穴表現（中央を暗く）
    px(11, 11, "#181c24"); px(7, 14, "#181c24"); px(18, 17, "#181c24");
    px(5, 17, "#181c24"); px(16, 14, "#181c24"); px(12, 17, "#181c24");

    // 交差して弧を描く赤・青・黄のパッチケーブル（軽くたわむ）
    const sw = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.6);
    cable(5, 11, 8, 18 + sw, 16, 17, "#268cf0", "#7ac6ff", "#153a6e");
    cable(12, 11, 16, 19 - sw, 18, 14, "#f03636", "#ff8787", "#73141a");
    cable(7, 17, 11, 12 + sw, 16, 11, "#ffd22b", "#fff29c", "#8f6510");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return patch_bay_modular_synth_8bit;
},
function(){
const iced_jasmine_flower_tea_8bit = (() => {
  // 白い花が浮かぶ冷たいジャスミン茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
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
    W: "#ffffff", g: "#dcf6ff", G: "#8ccbe6", d: "#508eb0",
    T: "#ffe88c", t: "#f2be3d", a: "#cc861c", b: "#965812",
    e: "#6e8f42"
  };

  const PITCHER = [
    "WWGGGGGGGGGG....",
    ".gWWGGGGGGWWg...",
    "..gTTTTTTTtG....",
    "..gTTtttttTG.GG.",
    "..gttTTTTttGGWWG",
    ".GWtTTttTTtGW..G",
    ".GWttttttttGW..G",
    ".GWttTTTTttGW..G",
    ".GWtTTTTTTtGG..G",
    "GWtTTaTTTaaGW.GG",
    "GWtTTaaTTaaGWWG.",
    "GWaTTaaaaTaGGG..",
    "GWaeaaTeaeaG....",
    "GWaaaaaaaaaG....",
    ".GbaabbbbaG.....",
    ".GWGGGGGGWG.....",
    "..GWWWWWWG......"
  ];

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    art(3, 4, PITCHER, PAL);

    // 浮き沈みしながらゆったり回る白い小花と氷
    const items = [
      { kind: "ice", a: ph, rx: 3.1, ry: 0.9 },
      { kind: "flower", a: ph + Math.PI * 0.48, rx: 3.1, ry: 0.9 },
      { kind: "flower", a: ph + Math.PI * 1.48, rx: 2.8, ry: 0.8 },
      { kind: "ice", a: ph + Math.PI * 0.95, rx: 2.8, ry: 0.8 }
    ];
    for (const it of items) {
      it.x = 9.5 + Math.cos(it.a) * it.rx;
      it.y = 7.0 + Math.sin(it.a) * it.ry;
    }
    items.sort((u, v) => u.y - v.y);

    for (const it of items) {
      const ix = Math.round(it.x);
      const iy = Math.round(it.y);
      if (it.kind === "ice") {
        px(ix, iy, "#8cd4f0");
        px(ix + 1, iy, "#dcf6ff");
        px(ix, iy - 1, "#ffffff");
        px(ix + 1, iy - 1, "#bfeafa");
      } else {
        // 白い小花を金色のお茶からくっきり浮かせる
        px(ix, iy, "#e8a825");
        px(ix - 1, iy, "#ffffff");
        px(ix + 1, iy, "#ffffff");
        px(ix, iy - 1, "#ffffff");
        px(ix, iy + 1, "#c8d6e8");
      }
    }

    // ガラス側面の光沢と上がる気泡
    const by1 = 16 - Math.floor((f * 0.25) % 8);
    if (by1 >= 9 && by1 <= 16) px(9 + Math.round(Math.sin(ph * 2)), by1, "#fff6be");
    const by2 = 16 - Math.floor(((f + 24) * 0.25) % 8);
    if (by2 >= 10 && by2 <= 16) px(12, by2, "#ffe88c");

    // 氷の冷気キラめき
    if (f % 24 < 6) {
      dot(3, 3, "#c8f2ff");
      if (f % 24 >= 2 && f % 24 <= 3) dot(4, 2, "#ffffff");
    }
    if ((f + 12) % 24 < 5) {
      dot(15, 11, "#fff29e");
    }
    // 結露粒
    px(13, 13, "#ffffff");
    px(13, 14, "#8ccbe6");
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
return iced_jasmine_flower_tea_8bit;
},
function(){
const airport_baggage_tug_8bit = (() => {
  // 荷台を連ねる小さな空港牽引車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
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

  function wheel(cx, cy, f, phase) {
    rect(cx - 1, cy - 1, 3, 3, "#2b2738");
    const step = (Math.floor(f / 3) + phase) % 4;
    px(cx, cy, "#dce6f5");
    if (step === 0) px(cx - 1, cy, "#7d8aa6");
    else if (step === 1) px(cx, cy - 1, "#7d8aa6");
    else if (step === 2) px(cx + 1, cy, "#7d8aa6");
    else px(cx, cy + 1, "#7d8aa6");
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const tb = (f % 8 < 4) ? 0 : -1;
    const cb = ((f + 4) % 8 < 4) ? 0 : -1;

    // 連結ドローバー
    rect(11, 15 + tb, 3, 1, "#8894ab");
    px(12, 15 + tb, "#f5be2c");

    // 右側: 青い手荷物カートと色とりどりの鞄
    rect(14, 11 + cb, 7, 1, "#2b64ab"); // 奥フレーム
    rect(14, 12 + cb, 1, 4, "#2b64ab");
    rect(20, 12 + cb, 1, 4, "#2b64ab");
    // 下段左: 赤スーツケース
    rect(15, 11 + cb, 3, 4, "#d93d45");
    px(16, 11 + cb, "#ffd480");
    px(16, 12 + cb, "#ff8c78");
    // 下段右: ティール鞄
    rect(18, 11 + cb, 2, 4, "#3ca898");
    px(19, 11 + cb, "#8ae0ce");
    // 上段: 茶革トランク
    rect(15, 8 + cb, 5, 3, "#a86432");
    rect(15, 8 + cb, 5, 1, "#d99a62");
    px(17, 7 + cb, "#6e3b1e");
    px(17, 9 + cb, "#ffef96");
    // カート荷台本体
    rect(13, 14 + cb, 8, 2, "#2b64ab");
    rect(13, 14 + cb, 8, 1, "#6fb2f0");
    px(15, 15 + cb, "#ffffff");
    px(19, 15 + cb, "#ffffff");

    // 左側: 黄色い牽引車
    // 運転席内部と窓
    rect(6, 9 + tb, 4, 3, "#364059");
    rect(6, 9 + tb, 2, 3, "#99d4f2");
    px(6, 9 + tb, "#e8f8ff");
    px(8, 9 + tb, "#ffe67a"); // ヘルメット
    px(8, 10 + tb, "#3b76ba");
    rect(10, 9 + tb, 1, 3, "#d98f1c");
    // 屋根
    rect(5, 8 + tb, 6, 1, "#ffe670");
    // 牽引車ボディ
    rect(3, 12 + tb, 8, 4, "#f5be2c");
    rect(3, 12 + tb, 8, 1, "#fff09c");
    rect(3, 15 + tb, 8, 1, "#c77814");
    // バンパー・ヘッドライト・テールランプ
    rect(3, 13 + tb, 1, 2, "#fff6a8");
    px(3, 13 + tb, "#ffffff");
    px(2, 14 + tb, "#495066");
    px(10, 13 + tb, "#ff4d5a");
    // 警戒ストライプ
    px(7, 14 + tb, "#2e2a38");
    px(9, 14 + tb, "#2e2a38");

    // 上部の橙色回転灯（ぴかぴか点滅）
    const flash = Math.sin(ph * 4);
    px(7, 7 + tb, "#8894ab");
    px(8, 7 + tb, "#8894ab");
    if (flash > 0.1) {
      px(7, 6 + tb, "#ff9b2e");
      px(8, 6 + tb, "#fff0a0");
      dot(7, 4 + tb, "#ffba42");
      if (flash > 0.6) {
        dot(5, 5 + tb, "#fff6b0");
        dot(10, 5 + tb, "#fff6b0");
        dot(8, 4 + tb, "#ffffff");
      }
    } else {
      px(7, 6 + tb, "#c74d14");
      px(8, 6 + tb, "#ff8e2b");
    }

    // 前進のヘッドライトチラつき
    if (f % 6 < 3) dot(1, 13 + tb, "#fff6a8");

    // 回転する4つのタイヤ
    wheel(5, 17, f, 0);
    wheel(9, 17, f, 2);
    wheel(15, 17, f, 1);
    wheel(19, 17, f, 3);

    // 排気の小さなポンポン（牽引車の後ろ＝上右へ）
    const puff = f % 12;
    if (puff < 8) {
      dot(11 + Math.floor(puff / 4), 12 - Math.floor(puff / 3), puff < 4 ? "#f0f4ff" : "#b8c8e0");
    }

    // 流れる地面の白破線
    const d1 = 21 - (f % 6) * 3;
    if (d1 >= 2 && d1 <= 19) dot(d1, 20, "#9aa6ba");
    if (d1 - 9 >= 2 && d1 - 9 <= 19) dot(d1 - 9, 20, "#9aa6ba");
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
return airport_baggage_tug_8bit;
},
function(){
const obsidian_feather_vortex_8bit = (() => {
  // 漆黒の羽根が旋回する影の渦　12fps・48コマ
  const S = 24, N = 48;
  const K = "#140b1f";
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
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

  function feather(cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = -2; i <= 2; i++) {
      const bend = (i * i) * 0.16;
      const fx = cx + i * ca - bend * sa;
      const fy = cy + i * sa + bend * ca;
      if (i === -2) {
        px(fx, fy, "#d8c0fa");
      } else if (i === 2) {
        px(fx, fy, "#eedbff");
      } else {
        px(fx, fy, i === 0 ? "#8a5fd1" : "#3a2259");
        if (i === 0) px(fx - sa, fy + ca, "#a87ee8");
      }
    }
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const cx = 11.5, cy = 11.5;

    // 細い紫の風線スパイラル（中央へ吸い込まれる4本）
    for (let arm = 0; arm < 4; arm++) {
      const baseA = arm * Math.PI * 0.5 - ph * 2;
      for (let k = 0; k < 13; k++) {
        const t = k / 12;
        const r = 7.4 - t * 5.4;
        const a = baseA + t * 2.7;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const c = t < 0.25 ? "#5a3291" : (k % 3 === 0 ? "#e2c4ff" : "#a06de0");
        px(x, y, c);
      }
    }

    // 旋回する漆黒の羽根4枚
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5 - ph + 0.35;
      const rr = 5.4 + Math.sin(ph * 2 + i * 1.5) * 0.7;
      const fx = cx + Math.cos(a) * rr;
      const fy = cy + Math.sin(a) * rr;
      feather(fx, fy, a - Math.PI * 0.45 + 0.3);
    }

    // 中心の濃い影コア
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 4) px(cx + dx, cy + dy, d <= 1 ? "#5c2ca3" : "#24113d");
      }
    }

    // 芯でぱちりと光る紫電
    const sp = f % 12;
    const baseZ = Math.floor(f / 12) * 1.57;
    if (sp < 8) {
      dot(11, 11, "#ffffff");
      dot(12, 11, "#e8c4ff");
      dot(11, 12, "#d8a8ff");
      for (let b = 0; b < 3; b++) {
        const ba = baseZ + b * 2.09;
        const rad = sp < 4 ? 3 : 2;
        dot(cx + Math.cos(ba) * rad, cy + Math.sin(ba) * rad, sp < 4 ? "#ffffff" : "#c78cff");
      }
    } else {
      dot(11, 11, "#d8a8ff");
      dot(12, 12, "#8d4de0");
    }

    // 吸い込まれる紫の粒
    for (let i = 0; i < 4; i++) {
      const t = (f / N + i / 4) % 1;
      const r = 7.4 * (1 - t * 0.65);
      const a = i * 1.6 + t * 3.0 - ph * 2;
      dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i % 2 === 0 ? "#f2e2ff" : "#a872e8");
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
return obsidian_feather_vortex_8bit;
},
function(){
const floating_market_dawn_8bit = (() => {
  // 朝霧に賑わう運河の水上市場　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function inWin(x, y) {
    if (x < 4 || x > 19 || y < 4 || y > 19) return false;
    const dx = x < 7 ? 7 - x : x > 16 ? x - 16 : 0;
    const dy = y < 7 ? 7 - y : y > 16 ? y - 16 : 0;
    return dx + dy <= 4;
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

  const SKY = ["#6e62a0", "#8e73ab", "#cf8c9e", "#f2ba8d", "#ffe3a8", "#fff6cf"];

  function drawBoat(cx, cy, flip, bob, variant) {
    const dir = flip ? -1 : 1;
    const y0 = cy + bob;
    // 果物の山（鮮やかに引き立てる）
    if (variant === 1) {
      px(cx - 1, y0 - 1, "#ffe036"); px(cx, y0 - 1, "#ff4a4a"); px(cx + 1, y0 - 1, "#7ae054");
      px(cx, y0 - 2, "#fff5a8");
    } else {
      px(cx - 1, y0 - 1, "#ff5c94"); px(cx, y0 - 1, "#44b34e"); px(cx + 1, y0 - 1, "#ffe245");
      px(cx + 1, y0 - 2, "#9ff078");
    }
    // 笠をかぶった船頭
    const vx = cx - 3 * dir;
    px(vx, y0 - 1, "#4a6ca8");
    px(vx - 1, y0 - 2, "#d9b25f"); px(vx, y0 - 2, "#fff0a8"); px(vx + 1, y0 - 2, "#d9b25f");
    // 木造小舟
    for (let dx = -3; dx <= 3; dx++) {
      px(cx + dx, y0, Math.abs(dx) === 3 ? "#c7854e" : "#965834");
      if (Math.abs(dx) <= 2) px(cx + dx, y0 + 1, "#472518");
    }
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const horizon = 10;

    // 1. 角丸窓内の朝焼け空と緑の運河
    for (let y = 4; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        if (!inWin(x, y)) continue;
        if (y < horizon) {
          px(x, y, SKY[Math.min(SKY.length - 1, y - 4)]);
        } else {
          const depth = (y - horizon) / 9;
          const colDist = Math.abs(x - 12);
          let c = "#246660";
          if (depth < 0.25) c = "#4ea382";
          else if (depth > 0.72) c = "#184548";
          else if (colDist <= 3) c = "#328575";
          px(x, y, c);
        }
      }
    }

    // 2. 朝日と柔らかな朝光
    px(11, 8, "#fffbe0"); px(12, 8, "#fffbe0"); px(13, 8, "#fffbe0");
    px(11, 9, "#ffe69e"); px(12, 9, "#fffbe0"); px(13, 9, "#ffe69e");
    px(12, 7, "#ffe69e");

    // 3. 両岸の緑と小さな高床家屋
    for (const x of [4, 5, 6, 17, 18, 19]) {
      if (inWin(x, 9)) px(x, 9, "#356e4b");
      if (inWin(x, 8)) px(x, 8, x === 4 || x === 19 ? "#244a38" : "#4e915c");
    }
    px(5, 7, "#a84e34"); px(6, 7, "#a84e34"); px(5, 8, "#ffd980");
    px(17, 7, "#753528"); px(18, 7, "#a84e34"); px(18, 8, "#ffca6e");

    // 4. 水面に揺れる朝日の反射
    for (let y = 11; y <= 18; y += 2) {
      const sx = 12 + Math.round(Math.sin(ph * 2 + y) * 1.1);
      if (inWin(sx, y)) px(sx, y, y < 15 ? "#fff4ba" : "#ffd68a");
      const sx2 = sx + ((f + y) % 2 === 0 ? 1 : -1);
      if (inWin(sx2, y)) px(sx2, y, "#ffe69e");
    }

    // 5. 流れる朝霧（ゆっくり左→右へ）
    const mist = Math.floor(f / 4) % 12;
    for (let i = 0; i < 6; i++) {
      const mx = 5 + ((i * 3 + mist) % 14);
      const my = 10 + (i % 2);
      if (inWin(mx, my)) px(mx, my, my === 10 ? "#ffebd9" : "#d9ede3");
    }

    // 6. 果物を積んだ二艘の小舟
    const b1 = Math.sin(ph) > 0.35 ? -1 : 0;
    const b2 = Math.sin(ph + 2.2) > 0.35 ? 1 : 0;
    drawBoat(8, 15, false, b1, 1);
    drawBoat(15, 17, true, b2, 2);

    // 7. 手前の光きらめき粒
    const sp = f % 24;
    if (sp < 4) px(13, 12, "#ffffff");
    if ((sp + 12) % 24 < 4) px(10, 18, "#fff4ba");

    // 8. 角丸の木製フレーム枠（内枠のみ上書き）
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (inWin(x, y)) continue;
        const n = inWin(x - 1, y) || inWin(x + 1, y) || inWin(x, y - 1) || inWin(x, y + 1);
        if (n) px(x, y, y < 12 ? "#8c613d" : "#5e3c26");
      }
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
return floating_market_dawn_8bit;
},
function(){
const park_outdoor_chess_table_8bit = (() => {
  // 石盤が埋め込まれた公園対局机　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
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

  function piece(cx, cy, isWhite, sqX, sqY) {
    // 接地影
    px(sqX - 1, sqY, "#4a4e5c");
    px(sqX, sqY, "#4a4e5c");
    px(sqX + 1, sqY, "#4a4e5c");

    const hi = isWhite ? "#ffffff" : "#a87450";
    const mid = isWhite ? "#ede0c5" : "#6b422b";
    const sh = isWhite ? "#b8a07a" : "#3d2417";
    // 白駒の輪郭をくっきり浮かせる
    if (isWhite) {
      for (let dy = -5; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dy === -5 && dx === 0) dot(cx, cy - 5, K);
          else if ((dy === -4 || dy === -3) && Math.abs(dx) === 2) dot(cx + dx, cy + dy, K);
          else if (dy === -4 && Math.abs(dx) === 1) dot(cx + dx, cy + dy, K);
          else if ((dy === -2 || dy === -1) && Math.abs(dx) === 1) dot(cx + dx, cy + dy, K);
        }
      }
    }
    // 台座
    dot(cx - 1, cy, mid); dot(cx, cy, hi); dot(cx + 1, cy, sh);
    // 胴体と丸頭
    dot(cx, cy - 1, mid);
    dot(cx, cy - 2, mid);
    dot(cx - 1, cy - 3, hi); dot(cx, cy - 3, hi); dot(cx + 1, cy - 3, sh);
    dot(cx, cy - 4, hi);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const cx = 11.5;

    // 1. 石造りの台座と丸脚
    ell(cx, 19.5, 4.5, 1.5, (x) => x < cx ? "#b8c0cf" : "#6c7382");
    for (let y = 14; y <= 18; y++) {
      for (let x = 9; x <= 14; x++) {
        px(x, y, x < 11 ? "#c4cad6" : (x < 13 ? "#8e95a6" : "#5e6473"));
      }
    }
    // 公園の苔アクセントと草
    px(9, 18, "#588c40"); px(10, 19, "#73ad4e");
    const sway = Math.sin(ph) > 0.3 ? 1 : 0;
    px(6 + sway, 19, "#6b9e4a"); px(6, 20, "#4a7337");
    px(17, 19, "#4a7337"); px(17 + sway, 18, "#7ab554");

    // 2. 厚みのある石テーブル天板
    ell(cx, 12.2, 8.6, 3.6, (x) => x < cx ? "#8c93a3" : "#595e6b");
    ell(cx, 10.6, 8.6, 3.6, (x, y) => {
      if (y > 11.8 && x > 10) return "#9da4b3";
      return x < 10 ? "#e4e8f0" : "#c4cad6";
    });

    // 3. 埋め込まれた白黒4x4市松盤面（濃い枠線で引き締め）
    for (let x = 6; x <= 17; x++) px(x, 7, "#3a3e4d");
    for (let r = 0; r < 4; r++) {
      const y = 8 + r;
      const cellW = r >= 2 ? 3 : 2;
      for (let c = 0; c < 4; c++) {
        const white = (r + c) % 2 === 0;
        const col = white ? "#fffaf0" : "#282a3b";
        const bx = r >= 2 ? 6 + c * 3 : 7 + c * 2 + (c >= 2 ? 1 : 0);
        for (let k = 0; k < cellW; k++) {
          if (bx + k >= 6 && bx + k <= 17) px(bx + k, y, col);
        }
      }
    }
    for (let x = 6; x <= 17; x++) px(x, 12, "#3a3e4d");

    // 4. 二個の木駒（奥=黒駒、手前=白駒がぴょんと右1マス往復）
    piece(13, 9, false, 13, 9);

    let tMove = 0, arc = 0;
    if (f >= 10 && f < 22) {
      const p = (f - 10) / 12;
      tMove = p;
      arc = Math.sin(p * Math.PI) * 3.8;
    } else if (f >= 22 && f < 34) {
      tMove = 1;
    } else if (f >= 34 && f < 46) {
      const p = (f - 34) / 12;
      tMove = 1 - p;
      arc = Math.sin(p * Math.PI) * 3.8;
    }
    const wx = Math.round(9 + tMove * 4);
    const wy = Math.round(11 - arc);
    piece(wx, wy, true, wx, 11);

    // 盤面の小さなキラめき
    if (f >= 12 && f < 16) dot(8, 8, "#ffffff");
    if (f >= 36 && f < 40) dot(15, 10, "#fff8d6");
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
return park_outdoor_chess_table_8bit;
}
]);
