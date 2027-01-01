window.pixelBatch("8891-8bit",[
function(){
const ui_wifi_signal_8bit = (() => {
  // Wi-Fi電波 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    d0: "#3b5f96",
    d1: "#5e89c4",
    b0: "#1a52b0",
    b1: "#2e8bf5",
    b2: "#6ed0ff",
    W: "#f5fcff"
  };

  // 各段の座標（輪郭込みで x=2..21, y=3..20 = 20px = 83.3%）
  const DOT = [
    [11, 17], [12, 17], [10, 18], [11, 18], [12, 18], [13, 18],
    [11, 19], [12, 19]
  ];

  const BAR1 = [
    [10, 13], [11, 13], [12, 13], [13, 13],
    [8, 14], [9, 14], [10, 14], [11, 14], [12, 14], [13, 14], [14, 14], [15, 14],
    [8, 15], [9, 15], [14, 15], [15, 15]
  ];

  const BAR2 = [
    [9, 9], [10, 9], [11, 9], [12, 9], [13, 9], [14, 9],
    [6, 10], [7, 10], [8, 10], [9, 10], [10, 10], [11, 10], [12, 10], [13, 10], [14, 10], [15, 10], [16, 10], [17, 10],
    [5, 11], [6, 11], [7, 11], [16, 11], [17, 11], [18, 11],
    [5, 12], [6, 12], [17, 12], [18, 12]
  ];

  const BAR3 = [
    [7, 4], [8, 4], [9, 4], [10, 4], [11, 4], [12, 4], [13, 4], [14, 4], [15, 4], [16, 4],
    [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5], [11, 5], [12, 5], [13, 5], [14, 5], [15, 5], [16, 5], [17, 5], [18, 5], [19, 5],
    [3, 6], [4, 6], [5, 6], [18, 6], [19, 6], [20, 6],
    [3, 7], [4, 7], [19, 7], [20, 7]
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const wave = (f / N) * 5.2;
    const lvl = (idx) => {
      const d = wave - idx;
      if (d >= 0 && d < 1.2) return Math.sin((d / 1.2) * Math.PI);
      if (d >= 1.0 && wave < 3.8) return 0.62;
      if (wave >= 3.8) return Math.max(0.14, 0.62 * (1 - (wave - 3.8) / 1.4));
      return 0.14;
    };

    const paintBar = (pts, lv, topY) => {
      for (const [x, y] of pts) {
        let c;
        if (lv > 0.68) c = (y <= topY || x < 11) ? PAL.W : PAL.b2;
        else if (lv > 0.36) c = y <= topY ? PAL.b2 : PAL.b1;
        else if (lv > 0.16) c = y <= topY ? PAL.b1 : PAL.b0;
        else c = y <= topY ? PAL.d1 : PAL.d0;
        put(x, y, c);
      }
    };

    const l0 = Math.max(0.38, lvl(0));
    const l1 = lvl(0.85);
    const l2 = lvl(1.7);
    const l3 = lvl(2.55);

    paintBar(BAR3, l3, 5);
    paintBar(BAR2, l2, 10);
    paintBar(BAR1, l1, 13);
    paintBar(DOT, l0, 17);

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 最上段点灯ピークのきらめき
    if (l3 > 0.72) {
      out[2 * S + 19] = PAL.W;
      if (l3 > 0.85) {
        out[2 * S + 18] = PAL.b2;
        out[2 * S + 20] = PAL.b2;
        out[3 * S + 19] = PAL.b2;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_wifi_signal_8bit;
},
function(){
const ui_battery_low_8bit = (() => {
  // 電池残量低下 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    M: "#eff5ff",
    m: "#adc0db",
    s: "#687a9c",
    d: "#3a4561",
    i: "#2b3047",
    I: "#171929",
    r0: "#6e1320",
    r1: "#b8212e",
    r2: "#f03c3c",
    r3: "#ff8c80",
    r4: "#ffe0da"
  };

  // 本体15px + キャップ2px = 17px（揺れ＋輪郭込みでも 2..21 = 20px = 83.3%）
  const FRAME = [
    ".MMMMMMMMMMMMm.",
    "MIIIIIIIIIIIIms",
    "MIIIIIIIIIIIIms",
    "MIiiiiiiiiiIIms",
    "MIiiiiiiiiiIIms",
    "MIiiiiiiiiiIIms",
    "MIiiiiiiiiiIIms",
    "MIIIIIIIIIIIIms",
    "sddddddddddddds"
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const ph = (f / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const nudge = (pulse > 0.86 && f % 2 === 0) ? 1 : 0;
    const ox = 3 + nudge, oy = 7;

    // 電池本体枠
    for (let j = 0; j < FRAME.length; j++) {
      const row = FRAME[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        put(ox + i, oy + j, PAL[ch]);
      }
    }
    // プラス極キャップ
    for (let y = oy + 3; y <= oy + 5; y++) {
      put(ox + 15, y, y === oy + 3 ? PAL.M : y === oy + 4 ? PAL.m : PAL.s);
      put(ox + 16, y, y === oy + 3 ? PAL.m : PAL.d);
    }

    // 空きスロット区切り線（4スロット構成）
    for (const sx of [4, 7, 10]) {
      for (let y = oy + 2; y <= oy + 6; y++) put(ox + sx, y, PAL.I);
    }

    // 左端にだけ残る赤い残量バー（脈動点滅）
    const hi = pulse > 0.68 ? PAL.r4 : pulse > 0.35 ? PAL.r3 : PAL.r2;
    const mid = pulse > 0.68 ? PAL.r3 : pulse > 0.35 ? PAL.r2 : PAL.r1;
    const lo = pulse > 0.68 ? PAL.r2 : pulse > 0.35 ? PAL.r1 : PAL.r0;
    for (let y = oy + 2; y <= oy + 6; y++) {
      for (let x = ox + 2; x <= ox + 3; x++) {
        let c = mid;
        if (y === oy + 2) c = hi;
        else if (y === oy + 6) c = lo;
        else if (x === ox + 2 && pulse > 0.5) c = hi;
        put(x, y, c);
      }
    }
    if (pulse > 0.55) {
      put(ox + 1, oy + 3, PAL.r2);
      put(ox + 1, oy + 4, PAL.r3);
      put(ox + 1, oy + 5, PAL.r2);
    }

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 脈動ピークの赤い警告きらめき
    if (pulse > 0.72) {
      const sx = 5 + nudge, sy = 4;
      out[sy * S + sx] = PAL.r4;
      if (pulse > 0.88) {
        out[sy * S + (sx - 1)] = PAL.r3;
        out[sy * S + (sx + 1)] = PAL.r3;
        out[(sy - 1) * S + sx] = PAL.r3;
        out[(sy + 1) * S + sx] = PAL.r3;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_battery_low_8bit;
},
function(){
const ui_battery_full_8bit = (() => {
  // 満充電バッテリー 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    M: "#eff5ff",
    m: "#adc0db",
    s: "#687a9c",
    d: "#3a4561",
    I: "#162124",
    g0: "#175e32",
    g1: "#25a349",
    g2: "#50db5c",
    g3: "#a8ff91",
    W: "#f7fff2"
  };

  // ui_battery_low と同サイズ（本体15px + キャップ2px -> 輪郭込み 20px = 83.3%）
  const FRAME = [
    ".MMMMMMMMMMMMm.",
    "MIIIIIIIIIIIIms",
    "MIIIIIIIIIIIIms",
    "MIIIIIIIIIIIIms",
    "MIIIIIIIIIIIIms",
    "MIIIIIIIIIIIIms",
    "MIIIIIIIIIIIIms",
    "MIIIIIIIIIIIIms",
    "sddddddddddddds"
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const ox = 3, oy = 7;
    const shine = -3 + (f / N) * 24;

    // 電池フレーム本体
    for (let j = 0; j < FRAME.length; j++) {
      const row = FRAME[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        if ((ch === "m" || ch === "M") && Math.abs((i + j * 0.5) - shine) < 1.3) c = PAL.W;
        put(ox + i, oy + j, c);
      }
    }
    // プラス極キャップ
    for (let y = oy + 3; y <= oy + 5; y++) {
      put(ox + 15, y, y === oy + 3 ? PAL.M : y === oy + 4 ? PAL.m : PAL.s);
      put(ox + 16, y, y === oy + 3 ? PAL.m : PAL.d);
    }

    // 満タンの緑の4本バー（幅2px×4本＋1px隙間）
    const bars = [2, 5, 8, 11];
    for (const bx of bars) {
      for (let y = oy + 2; y <= oy + 6; y++) {
        for (let x = ox + bx; x <= ox + bx + 1; x++) {
          const d = Math.abs(((x - ox) + (y - oy) * 0.5) - shine);
          let c;
          if (d < 1.1) c = PAL.W;
          else if (d < 2.1) c = PAL.g3;
          else if (y === oy + 2) c = PAL.g3;
          else if (y <= oy + 4) c = PAL.g2;
          else if (y === oy + 5) c = PAL.g1;
          else c = PAL.g0;
          put(x, y, c);
        }
      }
    }

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 光沢が右へ抜けた時のきらり星
    if (f >= 23 && f <= 33) {
      const sx = 18, sy = 4;
      out[sy * S + sx] = PAL.W;
      if (f >= 26 && f <= 30) {
        out[sy * S + (sx - 1)] = PAL.g3;
        out[sy * S + (sx + 1)] = PAL.g3;
        out[(sy - 1) * S + sx] = PAL.g3;
        out[(sy + 1) * S + sx] = PAL.g3;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_battery_full_8bit;
},
function(){
const ui_bell_alert_8bit = (() => {
  // お知らせベル 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#fffde8",
    Y: "#ffea7a",
    g: "#f2c138",
    G: "#bd7c1a",
    d: "#7a4212",
    h: "#ff7f70",
    r: "#f03c3c",
    R: "#a81a2c",
    p: "#ffd6d1"
  };

  const BELL = [
    ".....gG.....",
    "....gYYG....",
    "...gWYYgG...",
    "..gWYYYgGG..",
    "..gWYYYgGG..",
    "..gWYYYgGG..",
    "..gWYYYgGG..",
    ".gWYYYYggGG.",
    ".gWYYYYggGG.",
    "gWWYYYYYggGG",
    "gGGGGGGGGGdd",
    ".dddddddddd."
  ];

  const BADGE = [
    ".hph.",
    "hpWrh",
    "hrrrR",
    "rrrRR",
    ".RRR."
  ];

  const BADGE_BIG = [
    "..hh..",
    ".hpWh.",
    "hpWrrR",
    "hrrrrR",
    ".rRRR.",
    "..RR.."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    // 左右にチリンと揺れるベル
    let swing = 0, clap = 0;
    if (f >= 4 && f <= 7) { swing = -1; clap = 1; }
    else if (f >= 8 && f <= 11) { swing = 1; clap = -1; }
    else if (f >= 12 && f <= 15) { swing = -1; clap = 0; }
    else if (f >= 16 && f <= 19) { swing = 1; clap = 1; }

    // 吊り輪
    put(11, 4, PAL.Y);
    put(12, 4, PAL.G);

    // ベル本体（下段ほど大きく揺れる）
    for (let j = 0; j < BELL.length; j++) {
      const row = BELL[j];
      const shift = j >= 6 ? swing : (j >= 3 ? Math.round(swing * 0.5) : 0);
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        put(6 + i + shift, 5 + j, PAL[ch]);
      }
    }

    // 遅れて揺れる下の玉（クラッパー）
    const cx = 11 + clap;
    put(cx, 17, PAL.g);
    put(cx + 1, 17, PAL.d);
    put(cx, 18, PAL.G);
    put(cx + 1, 18, PAL.d);

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 音のチリン振動線
    if (f >= 5 && f <= 19) {
      const set = (x, y, c) => {
        if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
      };
      set(3, 11, PAL.Y); set(2, 12, PAL.g); set(3, 13, PAL.Y);
      set(20, 12, PAL.Y); set(21, 13, PAL.g); set(20, 14, PAL.Y);
    }

    // 右上の脈打つ赤いお知らせドット
    const ph = (f / N) * Math.PI * 2;
    const big = Math.sin(ph * 2) > 0.3;
    const br = big ? BADGE_BIG : BADGE;
    const bx = big ? 14 : 15;
    const by = big ? 3 : 4;
    const bg = new Array(S * S).fill("");
    const bm = new Array(S * S).fill(0);
    for (let j = 0; j < br.length; j++) {
      for (let i = 0; i < br[j].length; i++) {
        const ch = br[j][i];
        if (ch === ".") continue;
        const x = bx + i, y = by + j;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
          bg[y * S + x] = PAL[ch];
          bm[y * S + x] = 1;
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (bm[i]) out[i] = bg[i];
        else if (bm[i - 1] || bm[i + 1] || bm[i - S] || bm[i + S]) out[i] = K;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_bell_alert_8bit;
},
function(){
const ui_search_clear_8bit = (() => {
  // 検索クリア 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    B: "#8ed4ff",
    b: "#3285e8",
    d: "#1c4fa3",
    D: "#122f6e",
    l: "#4aa8f5",
    L: "#2974cc",
    s: "#d6e4f7",
    m: "#7a90b0",
    W: "#ffffff"
  };

  const GLASS = [
    "....BBBBbb...",
    "..BBbbbbbbdd.",
    ".BbbllLLllbbd",
    ".BbllllLLlbbd",
    "BbllLLLLLLlbd",
    "BbllLLLLLLlbd",
    "BblLLLLLLLLbd",
    "BblLLLLLLLLbd",
    ".bblLLLLLLbd.",
    ".ddblLLLLbdD.",
    "..ddbbbbbdd..",
    "....dddddD..."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const shine = -3 + (f / N) * 22;
    const bounce = (f >= 14 && f <= 23);

    // 1. 右下への持ち手（銀口金＋青いグリップ）
    const handle = [
      [13, 13, PAL.s], [14, 13, PAL.m], [13, 14, PAL.m], [14, 14, PAL.m],
      [15, 14, PAL.B], [14, 15, PAL.d], [15, 15, PAL.b], [16, 15, PAL.B],
      [15, 16, PAL.d], [16, 16, PAL.b], [17, 16, PAL.b],
      [16, 17, PAL.D], [17, 17, PAL.b], [18, 17, PAL.b],
      [17, 18, PAL.D], [18, 18, PAL.b], [19, 18, PAL.d],
      [18, 19, PAL.D], [19, 19, PAL.d], [20, 19, PAL.D],
      [19, 20, PAL.D]
    ];
    for (const [hx, hy, c] of handle) put(hx, hy, c);

    // 2. 青い虫眼鏡フレーム＆ガラスレンズ
    const gx = 3, gy = 3;
    for (let j = 0; j < GLASS.length; j++) {
      const row = GLASS[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        // レンズ上を滑らかに走る白い光沢
        if ((ch === "l" || ch === "L") && Math.abs((i + j * 0.7) - shine) < 1.3) {
          c = PAL.W;
        }
        put(gx + i, gy + j, c);
      }
    }

    // 3. 中央のくっきり白いバツ印（濃青の縁影＋弾むアニメーション）
    const cx = 9, cy = 8;
    const xPts = bounce ? [
      [-3, -2], [-2, -2], [-2, -1], [-1, -1], [0, 0],
      [1, 1], [2, 1], [2, 2], [3, 2],
      [3, -2], [2, -2], [2, -1], [1, -1],
      [-1, 1], [-2, 1], [-2, 2], [-3, 2]
    ] : [
      [-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2],
      [2, -2], [1, -1], [-1, 1], [-2, 2],
      [-2, -1], [2, -1], [-2, 1], [2, 1]
    ];
    for (const [dx, dy] of xPts) put(cx + dx, cy + dy + 1, PAL.D);
    for (const [dx, dy] of xPts) put(cx + dx, cy + dy, PAL.W);

    // 4. 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 5. レンズ左上のきらり星
    if (f >= 6 && f <= 16) {
      out[4 * S + 4] = PAL.W;
      if (f >= 9 && f <= 13) {
        out[4 * S + 3] = PAL.B; out[4 * S + 5] = PAL.B;
        out[3 * S + 4] = PAL.B; out[5 * S + 4] = PAL.B;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_search_clear_8bit;
},
function(){
const ui_sort_asc_8bit = (() => {
  // 昇順並び替え 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#f5fcff",
    b3: "#94dcff",
    b2: "#3b92f0",
    b1: "#1f58ba",
    b0: "#123475",
    a3: "#9ef0ff",
    a2: "#38b6ff",
    a1: "#1b76c2",
    a0: "#114678"
  };

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const t = f / N;
    const wave = t * 4.4;
    const barLit = (idx) => {
      const d = wave - idx;
      return (d >= 0 && d < 1.2) ? Math.sin((d / 1.2) * Math.PI) : 0;
    };

    const drawBar = (y0, w, lit) => {
      for (let y = y0; y <= y0 + 2; y++) {
        for (let x = 3; x < 3 + w; x++) {
          let c;
          if (lit > 0.6) c = y === y0 ? PAL.W : y === y0 + 1 ? PAL.b3 : PAL.b2;
          else if (lit > 0.25) c = y === y0 ? PAL.b3 : y === y0 + 1 ? PAL.b2 : PAL.b1;
          else c = y === y0 ? PAL.b3 : y === y0 + 1 ? PAL.b2 : PAL.b0;
          put(x, y, c);
        }
      }
    };

    // 上：短 → 中：中 → 下：長
    drawBar(5, 5, barLit(0));
    drawBar(10, 7, barLit(1));
    drawBar(15, 10, barLit(2));

    // 右側の上向き矢印（すっと上昇）
    const ph = t * Math.PI * 2;
    const rise = Math.round(Math.sin(ph) * -1.4);
    const ax = 17, top = 5 + rise;
    const arrow = [
      "..W..",
      ".a3a.",
      "a3a21",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".000."
    ];
    for (let j = 0; j < arrow.length; j++) {
      const row = arrow[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL.a2;
        if (ch === "W") c = PAL.W;
        else if (ch === "3") c = PAL.a3;
        else if (ch === "a") c = (rise < 0) ? PAL.a3 : PAL.a2;
        else if (ch === "1") c = PAL.a1;
        else if (ch === "0") c = PAL.a0;
        put(ax - 2 + i, top + j, c);
      }
    }

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 上昇ピーク時のきらめき
    if (rise < 0) {
      out[2 * S + 17] = PAL.W;
      out[2 * S + 16] = PAL.a3;
      out[2 * S + 18] = PAL.a3;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_sort_asc_8bit;
},
function(){
const ui_sort_desc_8bit = (() => {
  // 降順並び替え 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#f5fcff",
    b3: "#94dcff",
    b2: "#3b92f0",
    b1: "#1f58ba",
    b0: "#123475",
    a3: "#9ef0ff",
    a2: "#38b6ff",
    a1: "#1b76c2",
    a0: "#114678"
  };

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const t = f / N;
    const wave = t * 4.4;
    const barLit = (idx) => {
      const d = wave - idx;
      return (d >= 0 && d < 1.2) ? Math.sin((d / 1.2) * Math.PI) : 0;
    };

    const drawBar = (y0, w, lit) => {
      for (let y = y0; y <= y0 + 2; y++) {
        for (let x = 3; x < 3 + w; x++) {
          let c;
          if (lit > 0.6) c = y === y0 ? PAL.W : y === y0 + 1 ? PAL.b3 : PAL.b2;
          else if (lit > 0.25) c = y === y0 ? PAL.b3 : y === y0 + 1 ? PAL.b2 : PAL.b1;
          else c = y === y0 ? PAL.b3 : y === y0 + 1 ? PAL.b2 : PAL.b0;
          put(x, y, c);
        }
      }
    };

    // 上：長 → 中：中 → 下：短
    drawBar(5, 10, barLit(0));
    drawBar(10, 7, barLit(1));
    drawBar(15, 5, barLit(2));

    // 右側の下向き矢印（すっと下降）
    const ph = t * Math.PI * 2;
    const drop = Math.round(Math.sin(ph) * 1.4);
    const ax = 17, top = 6 + drop;
    const arrow = [
      ".333.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      ".a21.",
      "a3a21",
      ".a30.",
      "..W.."
    ];
    for (let j = 0; j < arrow.length; j++) {
      const row = arrow[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL.a2;
        if (ch === "W") c = PAL.W;
        else if (ch === "3") c = PAL.a3;
        else if (ch === "a") c = (drop > 0) ? PAL.a3 : PAL.a2;
        else if (ch === "1") c = PAL.a1;
        else if (ch === "0") c = PAL.a0;
        put(ax - 2 + i, top + j, c);
      }
    }

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 下降ピーク時のきらめき
    if (drop > 0) {
      out[21 * S + 17] = PAL.W;
      out[21 * S + 16] = PAL.a3;
      out[21 * S + 18] = PAL.a3;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_sort_desc_8bit;
},
function(){
const ui_pie_chart_8bit = (() => {
  // 円グラフ 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#f7fcff",
    B: "#8ed4ff", b: "#338ef2", bd: "#1a4ea3",
    G: "#94ed8c", g: "#3dc754", gd: "#1c7a38",
    Y: "#ffea78", y: "#f0b829", yd: "#a87012",
    R: "#ff8c7a", r: "#e64642", rd: "#961e2a"
  };

  // 丸みを整えた3色ベース（緑・黄・赤）12x12（底を丸く収める）
  const BASE = [
    "...GGGg..",
    "..GGgggd.",
    ".GGggggd.",
    "GGggggggd",
    "GGgggYgg.",
    "YYYYYYyy.",
    "YYYYyyrr.",
    "YYyyyrrr.",
    ".yyydrrr.",
    "..ydrrrr.",
    "...drrrr.",
    "....ddd.."
  ];

  // スムーズな弧を描く最大の青い扇形（右上〜右下へ飛び出す）
  const BLUE = [
    "BBBbb...",
    "BBBBbb..",
    "Bbbbbbb.",
    "bbbbbbb.",
    ".bbbbbbb",
    ".bbbbbbb",
    "..bbbbbd",
    "..bbbbbd",
    ".bbbbbdd",
    ".bbbddd.",
    "..dddd.."
  ];

  const draw = (f) => {
    const out = new Array(S * S).fill("");
    const gBase = new Array(S * S).fill("");
    const mBase = new Array(S * S).fill(0);
    const putBase = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        gBase[i] = c;
        mBase[i] = 1;
      }
    };

    // 本体3色（緑・黄・赤）＋ 下側立体厚み
    const ox = 4, oy = 6;
    const baseCols = {
      G: PAL.G, g: PAL.g, d: PAL.gd,
      Y: PAL.Y, y: PAL.y,
      R: PAL.R, r: PAL.r
    };
    for (let j = 0; j < BASE.length; j++) {
      const row = BASE[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = baseCols[ch];
        if (j === BASE.length - 1 || (j >= 10 && i >= 4)) c = PAL.rd;
        else if (ch === "d") c = j >= 9 ? PAL.rd : (j >= 7 ? PAL.yd : PAL.gd);
        putBase(ox + i, oy + j, c);
      }
    }
    // 本体の暗色アウトライン
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mBase[i]) out[i] = gBase[i];
        else if (mBase[i - 1] || mBase[i + 1] || mBase[i - S] || mBase[i + S]) out[i] = K;
      }
    }

    // 滑らかに右上へ飛び出す大きな青い扇形
    const ph = (f / N) * Math.PI * 2;
    const popEase = 0.5 - 0.5 * Math.cos(ph);
    const popX = Math.round(popEase * 2);
    const popY = Math.round(popEase * -2);
    const shine = -1 + (f / N) * 15;

    const gBlue = new Array(S * S).fill("");
    const mBlue = new Array(S * S).fill(0);
    const bx = 11 + popX, by = 6 + popY;
    for (let j = 0; j < BLUE.length; j++) {
      const row = BLUE[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = bx + i, y = by + j;
        if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
        let c = ch === "B" ? PAL.B : ch === "d" ? PAL.bd : PAL.b;
        if (ch !== "d" && Math.abs((i + j * 0.6) - shine) < 1.2) c = PAL.W;
        gBlue[y * S + x] = c;
        mBlue[y * S + x] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mBlue[i]) out[i] = gBlue[i];
        else if (mBlue[i - 1] || mBlue[i + 1] || mBlue[i - S] || mBlue[i + S]) out[i] = K;
      }
    }

    // 飛び出しピークのきらめき
    if (popEase > 0.72) {
      out[2 * S + 19] = PAL.W;
      if (popEase > 0.88) {
        out[2 * S + 18] = PAL.B;
        out[2 * S + 20] = PAL.B;
        out[1 * S + 19] = PAL.B;
        out[3 * S + 19] = PAL.B;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_pie_chart_8bit;
},
function(){
const ui_line_chart_up_8bit = (() => {
  // 上昇折れ線グラフ 12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    c: "#f0f5fc",
    s: "#bdcde3",
    d: "#7c8ca8",
    gr: "#d4e0f2",
    ax: "#596a87",
    m: "#d9f7df",
    g0: "#155931",
    g1: "#23a349",
    g2: "#47d65e",
    g3: "#9eff91"
  };

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const t = f / N;
    const pulsePos = t * 1.4;
    const peakHit = (pulsePos > 0.7 && pulsePos < 1.25)
      ? Math.sin(((pulsePos - 0.7) / 0.55) * Math.PI)
      : 0;
    const lift = peakHit > 0.4 ? -1 : 0;

    // 1. 白いグラフカード枠（3..19, 5..19）
    for (let y = 5; y <= 19; y++) {
      for (let x = 3; x <= 19; x++) {
        if ((x === 3 || x === 19) && (y === 5 || y === 19)) continue;
        let c = PAL.c;
        if (y === 5 || x === 3) c = PAL.W;
        else if (y === 19) c = PAL.d;
        else if (y === 18 || x === 19) c = PAL.s;
        else if (y === 9 || y === 13 || x === 9 || x === 14) c = PAL.gr;
        put(x, y, c);
      }
    }

    // 2. 折れ線の下の薄いミント領域
    const linePts = [
      [5, 16], [6, 15], [7, 14], [8, 13], [9, 12],
      [10, 12], [11, 13], [12, 13],
      [13, 12], [14, 11], [15, 10], [16, 9]
    ];
    for (const [lx, ly] of linePts) {
      for (let y = ly + 1; y <= 16; y++) put(lx, y, PAL.m);
    }

    // 3. L字の軸
    for (let y = 7; y <= 17; y++) put(4, y, PAL.ax);
    for (let x = 4; x <= 17; x++) put(x, 17, PAL.ax);

    // 4. 緑の折れ線（左から右へ光が走る）
    for (let k = 0; k < linePts.length; k++) {
      const [lx, ly] = linePts[k];
      const u = k / (linePts.length - 1);
      const glow = Math.abs(u - pulsePos);
      const cTop = glow < 0.14 ? PAL.W : glow < 0.28 ? PAL.g3 : PAL.g2;
      const cBot = glow < 0.2 ? PAL.g3 : PAL.g1;
      put(lx, ly, cTop);
      put(lx, ly + 1, cBot);
    }

    // 5. 頂点の丸ポイント & 右上矢印（到達時にぽんと弾む）
    const py = 8 + lift;
    put(16, py, peakHit > 0.35 ? PAL.W : PAL.g3);
    put(17, py, PAL.g2);
    put(16, py + 1, PAL.g1);
    put(17, py + 1, PAL.g0);

    // 上昇矢印ヘッド（右上へ伸びる）
    put(18, 5 + lift, PAL.g3);
    put(19, 5 + lift, PAL.W);
    put(20, 5 + lift, PAL.g2);
    put(19, 6 + lift, PAL.g2);
    put(20, 6 + lift, PAL.g1);
    put(20, 7 + lift, PAL.g0);

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 頂点到達のきらり星
    if (peakHit > 0.6) {
      out[2 * S + 18] = PAL.W;
      out[2 * S + 17] = PAL.g3;
      out[2 * S + 19] = PAL.g3;
      out[1 * S + 18] = PAL.g3;
      out[3 * S + 18] = PAL.g3;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_line_chart_up_8bit;
},
function(){
const ui_cloud_error_8bit = (() => {
  // クラウド同期エラー 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    w: "#edf3fc",
    s: "#bdcde3",
    d: "#7d90ad",
    h: "#ff8c80",
    p: "#ffd6d1",
    r: "#f03c3c",
    R: "#a81a2c"
  };

  // ふっくら雲 15x9（震え＋輪郭込み 20px = 83.3%）
  const CLOUD = [
    ".....WWWW......",
    "...WWwwwwWW....",
    "..WwwwwwwwwWW..",
    ".WwwwwwwwwwwWW.",
    "Wwwwwwwwwwwwwww",
    "Wwwwwwwwwwwwwws",
    "Wwwwwssssswwwws",
    "Wssssssdddsssss",
    ".ddddddddddddd."
  ];

  // 丸くくっきりした赤い警告バッジ＋明瞭な白い「！」（周囲のピンク光が感嘆符に干渉しない配置）
  const BADGE = [
    "..hhhhh..",
    ".hrrrrrr.",
    "hrrrWrrRr",
    "hrrrWrrRr",
    "hrrrWrrRr",
    "hrrrrrrRr",
    ".rrrWrrR.",
    "..RRRRR.."
  ];

  const BADGE_BIG = [
    "..hhhhh..",
    ".hprrrrr.",
    "hrrrWrrRr",
    "hrrrWrrRr",
    "hrrrWrrRr",
    "hrrrrrrRr",
    ".rrrWrrR.",
    "..RRRRR.."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    // 同期エラーを伝える雲の小さな震え
    let sx = 0, sy = 0;
    if (f >= 6 && f <= 13) {
      sx = f % 2 === 0 ? -1 : 1;
      sy = (f === 8 || f === 12) ? 1 : 0;
    }

    const cx = 4 + sx, cy = 5 + sy;
    for (let j = 0; j < CLOUD.length; j++) {
      const row = CLOUD[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") put(cx + i, cy + j, PAL[ch]);
      }
    }

    // 雲の外周に濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 震え瞬間の警告アクセント（x=2..21内に収める）
    if (f >= 6 && f <= 13) {
      out[6 * S + 2] = PAL.h;
      out[7 * S + 2] = PAL.r;
      out[6 * S + 21] = PAL.h;
      out[7 * S + 21] = PAL.r;
    }

    // 中央〜下部の脈打つ赤い警告丸と白い感嘆符
    const ph = (f / N) * Math.PI * 2;
    const big = Math.sin(ph * 2) > 0.25;
    const br = big ? BADGE_BIG : BADGE;
    const bx = 7 + (sx > 0 ? 1 : 0);
    const by = 11 + sy;

    const bg = new Array(S * S).fill("");
    const bm = new Array(S * S).fill(0);
    for (let j = 0; j < br.length; j++) {
      for (let i = 0; i < br[j].length; i++) {
        const ch = br[j][i];
        if (ch === ".") continue;
        const x = bx + i, y = by + j;
        if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
          bg[y * S + x] = PAL[ch];
          bm[y * S + x] = 1;
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (bm[i]) out[i] = bg[i];
        else if (bm[i - 1] || bm[i + 1] || bm[i - S] || bm[i + S]) out[i] = K;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_cloud_error_8bit;
}
]);
