window.pixelBatch("7291-8bit",[
function(){
const kiwi_mint_agua_glass_8bit = (() => {
  // 緑の種が可愛いキウイミント水　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e242c";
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
      for (let i = 0; i < row.length; i++) {
        if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
      }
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

  function scene(f) {
    const t = f / N * Math.PI * 2;
    const bob1 = Math.round(Math.sin(t) * 0.55);
    const bob2 = Math.round(Math.sin(t + Math.PI) * 0.55);
    const sway = Math.sin(t) > 0.6 ? 1 : 0;

    // 爽やかなミントの葉（右上）
    art(12 + sway, 3, [
      "..mMM.",
      ".mMMMm",
      "mMMmm.",
      "dmmd.."
    ], { m: "#2e9c4a", M: "#78e86e", d: "#1c6c34" });

    // 透明円筒グラスと鮮やかな黄緑果汁
    art(6, 5, [
      ".RRRRRRRR.",
      "RWffffffWR",
      "cgGGGGGGgc",
      "cgGGGGGGgc",
      "cgGGGGGGgc",
      "cgGGGGGGgc",
      ".gGGGGGGg.",
      ".gGGGGGGg.",
      ".gGGGGGGg.",
      ".gGGGGGGg.",
      ".gGGGGGGg.",
      ".gddGGddg.",
      ".cddddddg.",
      ".cBBWBBBc.",
      "..BBBBBB.."
    ], {
      R: "#d8f4ff", W: "#ffffff", c: "#88c4e0", B: "#6498ba",
      f: "#d4fc94", G: "#8ee434", g: "#56b224", d: "#368020"
    });

    // 上部から覗く小さなキウイ片
    art(7, 7 + bob1, [
      ".kk.",
      "kCCk"
    ], { k: "#5cb820", C: "#e8f8b0" });
    px(8, 8 + bob1, "#1e2a18");

    // 氷の角ブロック（すっきり可愛く）
    art(11, 8 + bob2, [
      "WWC",
      "WCC",
      "cc."
    ], { W: "#ffffff", C: "#bcecff", c: "#78bddc" });

    // 下部のくっきり輪切りキウイ
    art(8, 13, [
      ".KKKK.",
      "KCCCCK",
      "KCccCK",
      "KCCCCK",
      ".kkkk."
    ], { K: "#66c622", k: "#3c921c", C: "#dff69e", c: "#f8ffe4" });
    px(9, 14, "#1a2616"); px(12, 14, "#1a2616");
    px(9, 16, "#1a2616"); px(12, 16, "#1a2616");

    // 涼やかに漂う種と気泡
    px(10, 10 + bob1, "#1a2616");
    px(13, 12 - bob2, "#1a2616");
    px(8, 11 - bob1, "#1a2616");

    // 左ガラス縁の白い光沢筋と流れるきらめき
    px(7, 7, "#ffffff"); px(7, 8, "#ffffff"); px(7, 9, "#dcf8ff");
    px(8, 15, "#e6fbff");
    const glint = f % 24;
    if (glint >= 2 && glint <= 12) {
      const gy = 6 + (glint - 2);
      px(14, gy, "#ffffff");
    }
    const bubbleY = 16 - (f % 12);
    if (bubbleY >= 7 && bubbleY <= 15) dot(13, bubbleY, "#f2ffff");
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
return kiwi_mint_agua_glass_8bit;
},
function(){
const electric_bean_roaster_8bit = (() => {
  // 卓上の小型電動コーヒー焙煎機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1d2c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], oCol = [];

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      oCol[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (pal[row[i]]) px(x + i, y + j, pal[row[i]], oc);
      }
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
        if (!g[i]) {
          const nb = g[i - 1] ? i - 1 : g[i + 1] ? i + 1 : g[i - S] ? i - S : g[i + S] ? i + S : -1;
          if (nb >= 0) out[i] = oCol[nb] || K;
        }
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
    const t = f / N * Math.PI * 2;
    const heat = Math.sin(t * 2) > 0;

    // 香ばしい煙の細い立ち上がり（淡い青灰の輪郭）
    const sy = Math.floor(f / 8) % 2;
    px(17, 3, "#e4eaf6", "#646e88");
    px(18 - sy, 2, "#f6f8ff", "#76829c");

    // しっかり接地した卓上本体ベースと支持アーム
    art(4, 14, [
      "..ssHHHHHHss...",
      ".SSSSSSSSSSSSS.",
      "sDDDDDDDDDDDDDd",
      "sBBBBBBBBKOBBBd",
      "sBBBBBBBBKKBBBd",
      ".ddddddddddddd."
    ], {
      S: "#828ba4", s: "#4c526c", D: "#383e54", B: "#25293c", d: "#1a1e2e",
      H: heat ? "#ffaa2e" : "#e86e18",
      K: heat ? "#ff9824" : "#d85e16",
      O: heat ? "#ffe878" : "#ffae3c"
    });
    // 左下の赤パイロットランプ
    px(6, 17, "#e04842");

    // ドラムを支える両サイドの暗い支柱（ベースと一体化）
    px(6, 13, "#4c526c"); px(7, 13, "#646c88");
    px(14, 13, "#4c526c"); px(15, 13, "#646c88");
    px(15, 12, "#4c526c"); px(16, 12, "#383e54");

    // 右上の小さな排気ノズル（太くくっきり）
    art(15, 4, [
      "WW",
      "AA",
      "aa"
    ], { W: "#eaf2ff", A: "#b0bdd2", a: "#687490" });

    // 斜めのガラスドラムと存在感のある銅キャップ
    art(5, 6, [
      ".....cGGYY...",
      "...ccGGGGYYb.",
      "..cGGGGGGGYYb",
      ".YYGGGGGGGGbb",
      "YYYGGGGGGGg..",
      "YBBGGGGGGg...",
      ".BbbBBBBg...."
    ], {
      Y: "#f6c24c", B: "#d88424", b: "#8c4a14",
      c: "#bce4fa", G: "#d8f2ff", g: "#82b4d6"
    });
    // ドラムのガラス帯のハイライト
    px(10, 7, "#ffffff"); px(9, 8, "#ffffff"); px(8, 9, "#e8f8ff");
    px(11, 7, "#dff4ff");

    // ドラム内で跳ね回る茶色い珈琲豆（4粒）
    const beans = [
      [10 + Math.round(Math.cos(t * 3) * 1.4), 10 + Math.round(Math.sin(t * 3) * 0.9)],
      [12 + Math.round(Math.cos(t * 3 + 1.8) * 1.3), 9 + Math.round(Math.sin(t * 3 + 1.8) * 0.9)],
      [11 + Math.round(Math.cos(t * 3 + 3.4) * 1.2), 11 + Math.round(Math.sin(t * 3 + 3.4) * 0.8)],
      [9 + Math.round(Math.cos(t * 3 + 4.9) * 1.0), 10 + Math.round(Math.sin(t * 3 + 4.9) * 0.8)]
    ];
    for (let i = 0; i < beans.length; i++) {
      const [bx, by] = beans[i];
      if (bx >= 8 && bx <= 13 && by >= 8 && by <= 12) {
        dot(bx, by, i % 2 === 0 ? "#683014" : "#441e0e");
        dot(bx + 1, by, "#a65a28");
      }
    }
    // ガラス上を走る光沢
    const gl = Math.floor(f / 4) % 4;
    dot(9 + gl, 8 - Math.floor(gl / 2), "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    oCol = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return electric_bean_roaster_8bit;
},
function(){
const clover_meadow_windmill_8bit = (() => {
  // 白い雲とシロツメクサの大草原　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251e2f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const W = 18, H = 18, OX = 3, OY = 3;

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  }
  function inCard(lx, ly) {
    if (lx < 0 || ly < 0 || lx >= W || ly >= H) return false;
    if ((lx === 0 || lx === W - 1) && (ly === 0 || ly === H - 1)) return false;
    return true;
  }

  function scene(f) {
    const buf = new Array(S * S).fill("");
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x >= OX && y >= OY && x < OX + W && y < OY + H && inCard(x - OX, y - OY)) buf[y * S + x] = c;
    };

    // 青空グラデーション
    for (let ly = 0; ly < 10; ly++) {
      const col = ly < 3 ? "#3e9aff" : ly < 6 ? "#68bdff" : "#a4e0ff";
      for (let lx = 0; lx < W; lx++) put(OX + lx, OY + ly, col);
    }

    // ゆったり漂う大きな入道雲（左）と小雲（右）
    const cShift = Math.floor(f / 24);
    const cloud = [
      "..WWWW...",
      ".WWWWWW..",
      "WWWCCWWw.",
      ".ccCCccc."
    ];
    cloud.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const c = ch === "W" ? "#ffffff" : ch === "C" ? "#e4f2ff" : "#bed8f4";
        put(OX + 1 + i + cShift, OY + 1 + j, c);
      }
    });
    const rc = [
      ".WWW.",
      "WWCCw"
    ];
    rc.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        put(OX + 12 + i - cShift, OY + 1 + j, ch === "W" ? "#ffffff" : ch === "C" ? "#e4f2ff" : "#bed8f4");
      }
    });

    // 緑の丘と手前の草原
    for (let lx = 0; lx < W; lx++) {
      const hillY = 8 + Math.round(Math.sin(lx * 0.28 + 1.0) * 1.1);
      const nearY = 10 + Math.round(Math.cos(lx * 0.26) * 0.8);
      for (let ly = hillY; ly < H; ly++) {
        let c = "#46b834";
        if (ly >= nearY + 2) c = (lx + ly) % 3 === 0 ? "#6edc3a" : "#44b432";
        if (ly >= 15) c = (lx + ly) % 2 === 0 ? "#389c2e" : "#2c822a";
        put(OX + lx, OY + ly, c);
      }
    }

    // 右の丘に立つ赤い屋根の白い風車（輪郭はっきり）
    put(OX + 13, OY + 4, "#9c2e24");
    put(OX + 14, OY + 4, "#9c2e24");
    put(OX + 13, OY + 5, "#d84836");
    put(OX + 14, OY + 5, "#b8362a");
    put(OX + 13, OY + 6, "#fff8f0");
    put(OX + 14, OY + 6, "#ddd0c0");
    put(OX + 13, OY + 7, "#fff8f0");
    put(OX + 14, OY + 7, "#ddd0c0");
    put(OX + 13, OY + 8, "#f2e6d8");
    put(OX + 14, OY + 8, "#b8a898");

    // 軽快に回る風車の木製羽根（濃茶で空からくっきり分離）
    const phase = Math.floor(f / 6) % 2;
    const cx = OX + 13, cy = OY + 6;
    if (phase === 0) {
      put(cx - 2, cy, "#8c5428"); put(cx - 1, cy, "#c88844");
      put(cx + 1, cy, "#c88844"); put(cx + 2, cy, "#8c5428");
      put(cx, cy - 2, "#8c5428"); put(cx, cy - 1, "#c88844");
      put(cx, cy + 1, "#c88844"); put(cx, cy + 2, "#8c5428");
    } else {
      put(cx - 2, cy - 2, "#8c5428"); put(cx - 1, cy - 1, "#c88844");
      put(cx + 2, cy - 2, "#8c5428"); put(cx + 1, cy - 1, "#c88844");
      put(cx - 2, cy + 2, "#8c5428"); put(cx - 1, cy + 1, "#c88844");
      put(cx + 2, cy + 2, "#8c5428"); put(cx + 1, cy + 1, "#c88844");
    }
    put(cx, cy, "#5c3218");

    // 風が左から右へ渡るシロツメクサの波
    const wavePos = (f / N) * (W + 4) - 2;
    const flowers = [
      [1, 13], [3, 15], [4, 12], [6, 14], [7, 16], [9, 13],
      [11, 15], [12, 12], [14, 14], [15, 16], [16, 13]
    ];
    for (const [fx, fy] of flowers) {
      const dist = Math.abs(fx - wavePos);
      const lift = dist < 2.2 ? -1 : 0;
      const sway = dist < 2.2 ? 1 : 0;
      put(OX + fx + sway, OY + fy + lift, dist < 2.2 ? "#ffffff" : "#eef8e8");
    }

    // 周囲2px透明余白の角丸濃色フレーム
    for (let y = 2; y <= S - 3; y++) {
      for (let x = 2; x <= S - 3; x++) {
        if (buf[y * S + x]) continue;
        if (buf[y * S + x - 1] || buf[y * S + x + 1] || buf[(y - 1) * S + x] || buf[(y + 1) * S + x]) {
          buf[y * S + x] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= S - 3; y++) {
      for (let x = 2; x <= S - 3; x++) {
        if (buf[y * S + x]) set(x, y, buf[y * S + x]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f);
    return canvas;
  };
})();
return clover_meadow_windmill_8bit;
},
function(){
const whale_baleen_comb_8bit = (() => {
  // 櫛のように並ぶクジラのひげ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1f30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
      }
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N * Math.PI * 2;
    // 濃紺の上顎アーチ（左右対称で美しく）
    art(3, 5, [
      ".....HHhhHHhh.....",
      "...hhBBBBBBBBhh...",
      "..hBBBBBBBBBBBBh..",
      ".hBBNNNNNNNNNNBBh.",
      "hBNNNNddddddddNNBh",
      "hBNNddddddddddddBh",
      ".dd..dddddddd..dd."
    ], {
      H: "#7898c8", h: "#4c6a9e", B: "#2e4472", N: "#1e2e54", d: "#141e38"
    });

    // 左右対称の櫛歯ひげ板（クリームと茶の筋がくっきり）
    const cols = [
      { x: 5, top: 10, len: 6 },
      { x: 7, top: 10, len: 8 },
      { x: 9, top: 10, len: 9 },
      { x: 11, top: 10, len: 9 },
      { x: 13, top: 10, len: 9 },
      { x: 15, top: 10, len: 8 },
      { x: 17, top: 10, len: 6 }
    ];
    for (let idx = 0; idx < cols.length; idx++) {
      const c = cols[idx];
      for (let j = 0; j < c.len; j++) {
        const tipWave = j >= c.len - 2 ? Math.round(Math.sin(t * 2) * Math.sin((idx + 1) * 0.9) * 0.65) : 0;
        const x = c.x + tipWave;
        const y = c.top + j;
        const bright = Math.sin(t - idx * 0.6) > 0.65 && j >= c.len - 2;
        const mainCol = j === 0 ? "#8a663e" : bright ? "#fffbe6" : j % 2 === 0 ? "#faecc6" : "#e6cb98";
        px(x, y, mainCol);
        px(x + 1, y, j >= c.len - 1 ? "#6c4a28" : "#9c7848");
      }
    }

    // 上顎をなでる水流きらめき
    const wx = 5 + ((Math.floor(f / 3)) % 14);
    px(wx, 6, "#96b8e6");
    if (wx + 1 < 19) px(wx + 1, 7, "#d2e8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return whale_baleen_comb_8bit;
},
function(){
const brass_hourglass_locket_8bit = (() => {
  // 砂が落ちる極小砂時計チャーム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1c14";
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
      for (let i = 0; i < row.length; i++) {
        if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
      }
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

  function scene(f) {
    // 吊り下げバチカン環（トップ・完全対称）
    art(10, 3, [
      ".YY.",
      "Y..y",
      "yGGy"
    ], { Y: "#fff098", y: "#c8881e", G: "#e8b434" });

    // 真鍮の上下キャップと細い左右柱（完全左右対称）
    art(6, 5, [
      ".YYYYGGGGyy.",
      "yGGGGGGGGgg.",
      ".y.CWWWWc.y.",
      ".G.cssssC.g.",
      ".G.cSSSSC.g.",
      ".y..sSSs..y.",
      ".G...ss...g.",
      ".G..cWWc..g.",
      ".y.CWWWWc.y.",
      ".G.CWssWc.g.",
      ".G.cssssc.g.",
      ".y.sSSSSs.y.",
      "YYYYGGGGGGyy",
      ".yyyggggggg.",
      ".....gg....."
    ], {
      Y: "#fff098", G: "#e2a228", y: "#9e6214", g: "#7c4a10",
      W: "#eefaff", C: "#b8e4fa", c: "#7eb8dc",
      S: "#ffd640", s: "#d89218"
    });
    // 右肩の1ドット対称補正
    px(17, 6, "#7c4a10");

    // 落ち続ける黄金の砂粒（途切れない流れ）
    const step = f % 4;
    dot(11, 11 + (step % 2), "#ffe668");
    dot(12, 12 + (step % 2 === 0 ? 1 : 0), "#ffd038");
    dot(11, 13 + (step > 1 ? 1 : 0), "#ffbe28");
    dot(11, 14 + (step % 2), "#ffd848");
    if (f % 16 < 8) {
      dot(10, 9, "#fff6a8");
      dot(12, 15, "#fff498");
    } else {
      dot(13, 9, "#fff6a8");
      dot(11, 16, "#fff498");
    }

    // 真鍮フレームの煌めき（48コマ一周）
    const gPos = f % 48;
    if (gPos < 6) dot(7 + gPos, 5, "#ffffff");
    else if (gPos >= 16 && gPos < 22) dot(7 + (gPos - 16), 17, "#fffef0");
    else if (gPos >= 32 && gPos < 36) dot(7, 8 + (gPos - 32), "#ffffff");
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
return brass_hourglass_locket_8bit;
},
function(){
const corduroy_pinafore_dress_8bit = (() => {
  // 前ポケットの茶色ジャンスカ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2c1a12";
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
      for (let i = 0; i < row.length; i++) {
        if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
      }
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

  function scene(f) {
    const t = f / N * Math.PI * 2;
    const sway = Math.round(Math.sin(t) * 0.55);
    const pal = { L: "#e8b874", c: "#c88844", r: "#a4682c", b: "#6c3c18" };

    // 軽やかに揺れる2本の肩紐
    art(8, 3, [
      "Lc....cL",
      "Lc....cL",
      "Lc....cL"
    ], pal);
    if (Math.sin(t * 2) > 0.7) {
      px(8, 2, "#e8b874"); px(15, 2, "#e8b874");
    }

    // 胸当てとウエストベルト
    art(7, 6, [
      "rLcLcLcLcr",
      "rLcLcLcLcr",
      "rLcLcLcLcr",
      "rLcLcLcLcr",
      "bbbbbbbbbb"
    ], pal);

    // コーデュロイ縦畝のきれいなAラインスカート
    const skirt = [
      "..cLcLcLcL..",
      ".rLcLcLcLcr.",
      ".rLcLcLcLcr.",
      "cLcLcLcLcLcL",
      "rLcLcLcLcLcr",
      "rLcLcLcLcLcr",
      "cLcLcLcLcLcL",
      "rLcLcLcLcLcr",
      "bbbbbbbbbbbb"
    ];
    skirt.forEach((row, j) => {
      const dx = j >= 4 ? sway : 0;
      for (let i = 0; i < row.length; i++) {
        if (pal[row[i]]) px(6 + i + dx, 11 + j, pal[row[i]]);
      }
    });

    // 木製ボタン2つ（胸当て両肩）
    dot(8, 7, "#5e2c10"); dot(9, 7, "#f0c888");
    dot(14, 7, "#5e2c10"); dot(15, 7, "#f0c888");

    // 立体感のある前ポケット2つ（ステッチ枠付き）
    const pdx = sway;
    art(7 + pdx, 14, [
      "bbbb",
      "bLLb",
      "bccb",
      ".bb."
    ], pal);
    art(13 + pdx, 14, [
      "bbbb",
      "bLLb",
      "bccb",
      ".bb."
    ], pal);

    // 縦畝を滑らかに流れる柔らかな光沢
    const shineX = 7 + (Math.floor(f / 4) % 9);
    for (let j = 11; j <= 17; j++) {
      if ((j + shineX) % 2 === 0 && shineX !== 10 && shineX !== 12) {
        dot(shineX + (j >= 15 ? sway : 0), j, "#ffe2a8");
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
return corduroy_pinafore_dress_8bit;
},
function(){
const celtic_harp_lap_8bit = (() => {
  // 膝に乗る小ぶりなケルトの竪琴　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2d1624";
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
      for (let i = 0; i < row.length; i++) {
        if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
      }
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

  function scene(f) {
    // 桜色の曲線木枠（左の柱・上の首・右の厚みある共鳴胴）
    art(4, 3, [
      ".YYGG..........",
      "YRRPPH.......Y.",
      "RP..RPPHH..YYP.",
      "RP....RRPPHGGP.",
      "RP........RRPP.",
      ".RP......RRPPP.",
      ".RP......RddPP.",
      ".RP.....RRPPd..",
      "..RP...RRdPP...",
      "..RP...RRPP....",
      "...RP.RRPP.....",
      "...RPRRdPP.....",
      "....RPPPP......",
      "...YYRPPY......",
      "...RRRRRR......",
      "....GGGG......."
    ], {
      Y: "#ffe478", G: "#d89c28", H: "#f8cad0", P: "#e48c98",
      R: "#b85468", d: "#7c2c40"
    });

    // 金銀の弦が左から右へ波のように順番に震えてきらめく
    const strings = [
      { x: 7, y0: 7, y1: 11, col: "#d8a024" },
      { x: 9, y0: 8, y1: 13, col: "#7c98be" },
      { x: 11, y0: 8, y1: 14, col: "#d8a024" },
      { x: 13, y0: 7, y1: 13, col: "#8ca6ca" },
      { x: 15, y0: 6, y1: 10, col: "#e2b232" }
    ];
    const active = Math.floor(f / 4) % 12;
    strings.forEach((s, idx) => {
      const lit = active === idx || active === idx + 1;
      for (let y = s.y0; y <= s.y1; y++) {
        const vib = lit && y > s.y0 && y < s.y1 && (f % 2 === 0) ? 1 : 0;
        const c = lit ? (idx % 2 === 0 ? "#fff698" : "#f4fbff") : s.col;
        dot(s.x + vib, y, c);
      }
    });

    // 共鳴胴の響孔
    dot(15, 10, "#5c2032");
    dot(13, 13, "#5c2032");
    dot(11, 15, "#5c2032");

    // 音色のきらめき星粒
    if (active < 5) {
      dot(strings[active].x, Math.max(2, strings[active].y0 - 2), "#fff280");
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
return celtic_harp_lap_8bit;
},
function(){
const brass_fireplace_screen_8bit = (() => {
  // 三つ折りの真鍮メッシュ暖炉衝立　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261812";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N * Math.PI * 2;
    const flick = Math.sin(t * 4) * 0.5 + Math.cos(t * 3) * 0.5;
    const G = "#dfa028", Y = "#ffe87c", gS = "#9c6216";

    // 上部中央のアーチ装飾
    px(11, 3, Y); px(12, 3, Y);
    px(9, 4, G); px(10, 4, Y); px(11, 4, gS); px(12, 4, gS); px(13, 4, Y); px(14, 4, G);

    // 三連式の真鍮フレーム
    for (let y = 5; y <= 18; y++) {
      px(8, y, y === 5 || y === 18 ? Y : G);
      px(15, y, y === 5 || y === 18 ? Y : G);
      if (y === 8 || y === 15) { px(7, y, Y); px(16, y, Y); }
      else if (y > 5 && y < 18) { px(7, y, gS); px(16, y, gS); }
      if (y >= 6) {
        px(3, y, y === 6 ? Y : G);
        px(20, y, y === 6 ? Y : G);
      }
    }
    for (let x = 8; x <= 15; x++) { px(x, 5, Y); px(x, 18, G); }
    for (let x = 3; x <= 6; x++) { px(x, 6, Y); px(x, 18, G); }
    for (let x = 17; x <= 20; x++) { px(x, 6, Y); px(x, 18, G); }

    // 脚部
    px(3, 19, gS); px(4, 19, G);
    px(8, 19, G); px(15, 19, G);
    px(19, 19, G); px(20, 19, gS);

    // 細網越しに温かくゆらぐ橙色の炉炎（中央が明るく両袖は深みある暖色）
    const flameColor = (x, y) => {
      const dx = Math.abs(x - 11.5);
      const wave = Math.sin(t * 2 + x * 0.9) * 0.7;
      const heat = 1.0 - (dx / 7.5) - ((17 - y) / 13.0) * 0.55 + flick * 0.14 + wave * 0.08;
      if (heat > 0.72) return "#ffd868";
      if (heat > 0.48) return "#ff8c20";
      if (heat > 0.22) return "#c84618";
      return "#4e221a";
    };

    for (let y = 7; y <= 17; y++) {
      for (let x = 4; x <= 6; x++) px(x, y, (x + y) % 2 === 0 ? "#241614" : flameColor(x, y));
      for (let x = 17; x <= 19; x++) px(x, y, (x + y) % 2 === 0 ? "#241614" : flameColor(x, y));
    }
    for (let y = 6; y <= 17; y++) {
      for (let x = 9; x <= 14; x++) px(x, y, (x + y) % 2 === 0 ? "#241614" : flameColor(x, y));
    }

    const gx = 8 + (Math.floor(f / 4) % 8);
    px(gx, 5, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return brass_fireplace_screen_8bit;
},
function(){
const cobbled_courtyard_drain_8bit = (() => {
  // 雨水が集まる石畳の中央排水枡　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c202c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const cx = 11.5, cy = 11.5;
    // 滑らかな丸いメダリオン（上下左右に突起なし）
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 8.1) continue;
        // 中央の黒鉄排水格子
        if (x >= 9 && x <= 14 && y >= 9 && y <= 14) {
          const border = x === 9 || x === 14 || y === 9 || y === 14;
          if (border) {
            px(x, y, (x + y < 22) ? "#6e7e9c" : "#30384c");
          } else {
            px(x, y, (y === 10 || y === 12) ? "#0e121c" : "#4a5672");
          }
          continue;
        }
        const ang = (Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2);
        const ring = r < 5.7 ? 0 : 1;
        const segs = ring === 0 ? 8 : 12;
        const aPos = (ang * segs + ring * 0.5) % 1;
        const seam = aPos < 0.14 || aPos > 0.9 || Math.abs(r - 5.7) < 0.35;
        if (seam) {
          px(x, y, "#2a3142");
        } else {
          const stoneId = Math.floor(ang * segs + ring * 0.5) + ring * 17;
          const sheenWave = Math.sin(f / N * Math.PI * 2 - r * 0.7 + stoneId * 0.5);
          if (sheenWave > 0.78) px(x, y, "#aac4e2");
          else if (aPos < 0.42 && r < (ring === 0 ? 5.0 : 7.6)) px(x, y, "#889cb8");
          else if (stoneId % 2 === 0) px(x, y, "#687694");
          else px(x, y, "#54607a");
        }
      }
    }

    // ぽつぽつ落ちる雨粒と排水口へ吸い込まれる水紋
    const drops = [
      { ox: 7, oy: 6, off: 0 },
      { ox: 16, oy: 8, off: 16 },
      { ox: 8, oy: 16, off: 32 }
    ];
    for (const d of drops) {
      const p = (f + d.off) % 24;
      if (p < 3) {
        px(d.ox, d.oy, "#e8f8ff");
      } else if (p < 8) {
        px(d.ox, d.oy, "#a6e0ff");
        const tx = Math.round(d.ox + (cx - d.ox) * ((p - 3) / 6));
        const ty = Math.round(d.oy + (cy - d.oy) * ((p - 3) / 6));
        px(tx, ty, "#dff6ff");
      } else if (p < 12) {
        px(d.ox < cx ? 9 : 14, d.oy < cy ? 9 : 14, "#c6f0ff");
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
return cobbled_courtyard_drain_8bit;
},
function(){
const steam_gear_puff_fx_8bit = (() => {
  // 蒸気が噴き出す歯車加速光　12fps・48コマ
  const S = 24, N = 48;
  const K_GEAR = "#382012";
  const K_CLOUD = "#40567c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], oCol = [], gGear = [], post = [];

  function px(arr, x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      arr[i] = c;
      if (oc) oCol[i] = oc;
    }
  }
  function disc(arr, cx, cy, r, hi, mid, sh, oc) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) {
          const c = (x - cx + y - cy < -r * 0.3) ? hi : (y - cy > r * 0.4) ? sh : mid;
          px(arr, x, y, c, oc);
        }
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    // 後ろの蒸気雲を淡青灰の輪郭付きで描く
    for (let i = 0; i < S * S; i++) if (g[i]) out[i] = g[i];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K_CLOUD;
      }
    }
    // 手前に黄金歯車を濃茶の輪郭付きでクッキリ重ねる
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!gGear[i] && (gGear[i - 1] || gGear[i + 1] || gGear[i - S] || gGear[i + S])) out[i] = K_GEAR;
      }
    }
    for (let i = 0; i < S * S; i++) if (gGear[i]) out[i] = gGear[i];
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
    const cx = 11.5, cy = 11.5;

    // 周囲からぽん・ぽんと噴き出す真っ白な丸い蒸気雲（歯車の外側を縁取る）
    const puffs = [
      { ang: Math.PI * 1.18, ph: 0.0 },
      { ang: Math.PI * 1.82, ph: 0.25 },
      { ang: Math.PI * 0.56, ph: 0.5 },
      { ang: Math.PI * 0.92, ph: 0.72 },
      { ang: Math.PI * 0.14, ph: 0.38 }
    ];
    for (const pf of puffs) {
      const u = (f / N + pf.ph) % 1;
      const dist = 5.4 + u * 2.1;
      const rad = u < 0.25 ? 1.8 + u * 2.2 : u < 0.72 ? 2.3 : Math.max(1.5, 2.3 - (u - 0.72) * 2.8);
      disc(g, cx + Math.cos(pf.ang) * dist, cy + Math.sin(pf.ang) * dist, rad, "#ffffff", "#e2edfb", "#adc2e2", K_CLOUD);
    }

    // 中央で主役として力強く回転する黄金歯車（8歯）
    const rot = (f / 24) * Math.PI * 2;
    for (let k = 0; k < 8; k++) {
      const a = rot + k * (Math.PI / 4);
      const tx = cx + Math.cos(a) * 4.2;
      const ty = cy + Math.sin(a) * 4.2;
      px(gGear, tx, ty, Math.sin(a) < 0 ? "#ffe878" : "#c88218", K_GEAR);
      px(gGear, cx + Math.cos(a) * 3.3, cy + Math.sin(a) * 3.3, "#e2a228", K_GEAR);
    }
    disc(gGear, cx, cy, 3.1, "#ffef96", "#e8a628", "#a46016", K_GEAR);
    // 歯車中央の濃い軸穴
    px(gGear, 11, 11, "#4e2812", K_GEAR);
    px(gGear, 12, 11, "#4e2812", K_GEAR);
    px(gGear, 11, 12, "#4e2812", K_GEAR);
    px(gGear, 12, 12, "#2e160c", K_GEAR);

    // 加速光の小さな黄金スパーク
    const sp = f % 12;
    if (sp < 6) {
      post.push([18, 4, "#ffda40"]);
      post.push([4, 19, "#ffc828"]);
    } else {
      post.push([4, 5, "#ffda40"]);
      post.push([19, 18, "#ffc828"]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    gGear = new Array(S * S).fill("");
    oCol = new Array(S * S).fill(K_CLOUD);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return steam_gear_puff_fx_8bit;
}
]);
