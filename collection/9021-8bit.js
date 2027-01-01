window.pixelBatch("9021-8bit",[
function(){
const dev_desktop_pc_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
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
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const monitor = [
    "HHHHHHHHHHHHH",
    "HsssssssssssB",
    "HsssssssssssB",
    "HsssssssssssB",
    "HsssssssssssB",
    "HsssssssssssB",
    "HsssssssssssB",
    "HsssssssssssB",
    "BBBBBBBBBBBBB",
    ".....aA......",
    "....AAAa....."
  ];
  const tower = [
    "TTTTt",
    "MdddM",
    "MdddM",
    "M...M",
    "M.P.M",
    "M...M",
    "MgggM",
    "MgggM",
    "MgggM",
    "MgggM",
    "MgggM",
    "MMMMM",
    "m...m"
  ];
  const kb = [
    "BBBBBBBBBBBB",
    "BkekekekekeB",
    "BMMkkkkkkMMB"
  ];
  const pal = {
    H: "#6c7899", B: "#2c344a", s: "#10284c",
    A: "#a4b3cf", a: "#5d6a87",
    T: "#586382", t: "#39425e", M: "#272e42", m: "#1a1f2e",
    d: "#181d2c", P: "#205f99", g: "#3c4663",
    k: "#dce6f7", e: "#63d8ff"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    // 右の黒いタワー本体
    paint(16, 4, tower, pal);
    const pwr = Math.sin(f * Math.PI / 12);
    put(18, 8, pwr > 0.35 ? "#c8ffff" : pwr > -0.25 ? "#40d4ff" : "#1d6fa8");
    put(19, 8, ((f * 5 + 3) % 11 < 4) ? "#7dffab" : "#1e3d35");
    put(17, 10, "#141824");
    put(19, 10, "#141824");
    // タワーの吸気スリット筋
    for (let y = 10; y <= 14; y += 2) {
      put(17, y, "#1b2030"); put(18, y, "#2486c4"); put(19, y, "#1b2030");
    }

    // 中央〜左の液晶モニター
    paint(2, 5, monitor, pal);
    // 画面のうっすらグリッド
    for (let x = 3; x <= 13; x++) {
      if (x % 3 === 0) {
        put(x, 7, "#163a6e"); put(x, 9, "#163a6e"); put(x, 11, "#163a6e");
      }
      put(x, 9, "#1c4a82");
    }
    // 滑らかに流れる青い波形
    const ph = f * Math.PI / 12;
    let prev = null;
    for (let i = 0; i < 11; i++) {
      const wy = Math.round(9 + Math.sin(i * 0.75 - ph) * 1.9);
      const sx = 3 + i;
      put(sx, wy + 1, "#1d6fd1");
      if (prev !== null && Math.abs(wy - prev) > 1) {
        put(sx, Math.round((wy + prev) / 2), "#3ac2ff");
      }
      put(sx, wy, (i + Math.floor(f / 2)) % 5 === 0 ? "#d9ffff" : "#5ce4ff");
      prev = wy;
    }
    // 走査ドット
    const cx = 3 + (Math.floor(f / 2) % 11);
    const cy = Math.round(9 + Math.sin((cx - 3) * 0.75 - ph) * 1.9);
    put(cx, cy, "#ffffff");
    // モニター角の光沢とLED
    put(3, 6, "#3b76b0");
    put(13, 13, (f % 24) < 16 ? "#64f2ff" : "#1e6e8a");

    // 下のキーボード
    paint(2, 17, kb, pal);
    put(3, 18, "#4dc2ff");
    put(12, 18, "#3aa0eb");
    put(6, 19, "#f0f5fc"); put(7, 19, "#f0f5fc");
    put(8, 19, "#f0f5fc"); put(9, 19, "#f0f5fc");
    put(12, 17, (f % 24) < 12 ? "#5ef5ff" : "#256e8a");

    flush();
    return canvas;
  };
})();
return dev_desktop_pc_8bit;
},
function(){
const dev_tablet_stylus_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], penBuf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }

  const tablet = [
    ".HHHHHHHHHHHH.",
    "HBBBBBBBBBBBBh",
    "BBssssssssssBB",
    "BBssssssssssBB",
    "BBssssssssssBB",
    "BBssssssssssBB",
    "BBssssssssssBB",
    "BBssssssssssBB",
    "BBssssssssssBB",
    "BBssssssssssBB",
    "BBppppppppppBB",
    "BBssssssssssBB",
    "BBBBBBBBBBBBbb",
    ".bbbbbbbbbbbb."
  ];
  const pal = {
    H: "#677294", h: "#495270", B: "#272d42", b: "#181c2b",
    s: "#1c2d5c", p: "#111936"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI / 24;
    g = new Array(S * S).fill("");
    penBuf = new Array(S * S).fill("");
    ov = [];

    // タブレット本体（幅14px + 枠 = 16px, x=2..17）
    paint(g, 3, 5, tablet, pal);
    // カメラ点とホームバー
    set(g, 9, 6, "#5bc8ff");
    for (let x = 7; x <= 12; x++) set(g, x, 17, "#5d688a");

    // 画面内のカラフルな図形
    const bob = Math.round(Math.sin(ph) * 0.6);
    // 黄色の太陽丸
    set(g, 7, 8 + bob, "#fff5a8"); set(g, 8, 8 + bob, "#ffd847");
    set(g, 6, 9 + bob, "#ffe675"); set(g, 7, 9 + bob, "#ffd847"); set(g, 8, 9 + bob, "#e89220");
    set(g, 7, 10 + bob, "#e89220");
    // ピンクの三角
    set(g, 11, 8 - bob, "#ffa8b8");
    set(g, 10, 9 - bob, "#ff7899"); set(g, 11, 9 - bob, "#ff668a"); set(g, 12, 9 - bob, "#d63b67");
    set(g, 10, 10 - bob, "#ff668a"); set(g, 11, 10 - bob, "#e84a76"); set(g, 12, 10 - bob, "#b52c56");
    // ミントのひし形
    set(g, 7, 12, "#b8ffe4");
    set(g, 6, 13, "#50e8b3"); set(g, 7, 13, "#2bc491"); set(g, 8, 13, "#1b8a6b");
    set(g, 7, 14, "#1b8a6b");
    // シアンの波線ストローク
    for (let i = 0; i < 5; i++) {
      const wy = Math.round(13 + Math.sin(i * 1.0 + ph) * 0.7);
      set(g, 9 + i, wy, i < 2 ? "#9ef6ff" : "#33c9ff");
    }
    // 画面下部の色パレット
    const sw = ["#ff5c84", "#ffd24a", "#4ce8b0", "#45c4ff", "#c484ff"];
    sw.forEach((c, i) => set(g, 5 + i * 2, 15, c));

    // スタイラスペン（右端 x<=20 内に収めて占有率83%〜87%）
    const tx = 13 + Math.round(Math.sin(ph) * 0.9);
    const ty = 12 + Math.round(Math.cos(ph * 2) * 0.7);
    const penPts = [
      [0, 0, "#272d42"],
      [1, -1, "#8fa1c2"],
      [2, -2, "#eef4fc"], [2, -1, "#b8c7e0"],
      [3, -3, "#ffffff"], [3, -2, "#cbd8ec"],
      [4, -4, "#ffffff"], [4, -3, "#b8c7e0"],
      [5, -5, "#dce6f5"], [5, -4, "#7e90b3"],
      [6, -6, "#ffffff"]
    ];
    for (const [dx, dy, c] of penPts) set(penBuf, tx + dx, ty + dy, c);

    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(g, out);
    applyLayer(penBuf, out);

    // ペン先の光とキラ星
    const sp = f % 24;
    ov.push([tx, ty, sp < 10 ? "#ffffff" : "#68f0ff"]);
    if (sp >= 2 && sp <= 7) {
      const c = sp >= 3 && sp <= 6 ? "#fff280" : "#5be2ff";
      ov.push([tx - 1, ty, c]);
      ov.push([tx, ty + 1, c]);
      if (sp === 4 || sp === 5) {
        ov.push([tx - 2, ty, "#5be2ff"]);
        ov.push([tx, ty + 2, "#5be2ff"]);
      }
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_tablet_stylus_8bit;
},
function(){
const dev_wireless_mouse_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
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
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 丸みのある白いエルゴノミクス無線マウス（中央ホイール配置）
  const body = [
    "...WWWWww...",
    "..WWWWwwrr..",
    ".WWWWwwwrrr.",
    ".WWWWsswrrr.",
    "WWWWssswwrrg",
    "WWWWssswwrrg",
    "dWWWssswwrrg",
    "dWWWWWWwwrrg",
    "dWWWWWWwwrrg",
    "dWWWWWWwwrrg",
    "dWWWWWWwwrrg",
    "dWWWWWwwrrgg",
    ".dWWWwwwrgg.",
    ".ddwwwwgggg.",
    "..ddggggyy..",
    "...ggggg...."
  ];
  const pal = {
    W: "#ffffff", w: "#dce6f7", r: "#b4c3db", g: "#424c6b",
    d: "#2a3147", y: "#202536", s: "#1a2236"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    paint(6, 5, body, pal);
    // 左/右ボタンの分割ライン（中央）
    for (let y = 5; y <= 11; y++) put(11, y, "#505d7a");
    for (let x = 7; x <= 16; x++) put(x, 12, "#6c7b99");
    // サイドボタン銀
    put(6, 12, "#cbd8ec"); put(6, 13, "#8fa1c2");

    // クリック部の発光
    const leftClick = f >= 6 && f < 16;
    const rightClick = f >= 28 && f < 36;
    if (leftClick) {
      const peak = f >= 9 && f <= 12;
      const c1 = peak ? "#e3fbff" : "#80e2ff";
      const c2 = peak ? "#69d9ff" : "#3baef5";
      put(9, 6, c1); put(10, 6, c1);
      put(8, 7, c1); put(9, 7, c1); put(10, 7, c2);
      put(7, 8, c1); put(8, 8, c1); put(9, 8, c2);
      put(7, 9, c2); put(8, 9, c2); put(9, 9, c2);
      put(7, 10, c2); put(8, 10, c2); put(9, 10, c2);
      put(8, 11, c2); put(9, 11, c2);
      put(5, 6, "#ffffff");
      put(4, 6, "#5ce4ff"); put(5, 5, "#5ce4ff");
    }
    if (rightClick) {
      put(12, 6, "#8ae6ff"); put(13, 6, "#d9f9ff");
      put(12, 7, "#4bc4ff"); put(13, 7, "#8ae6ff"); put(14, 7, "#d9f9ff");
      put(13, 8, "#4bc4ff"); put(14, 8, "#8ae6ff");
      put(13, 9, "#4bc4ff"); put(14, 9, "#8ae6ff");
      put(13, 10, "#4bc4ff"); put(14, 10, "#8ae6ff");
    }

    // 中央のくるくる回る光る青いスクロールホイール
    const sc = Math.floor(f / 3) % 3;
    put(10, 7, "#163b78"); put(11, 7, "#163b78"); put(12, 7, "#163b78");
    put(10, 8, "#163b78"); put(12, 8, "#163b78");
    put(11, 8, sc === 0 ? "#e6fcff" : sc === 1 ? "#48bfff" : "#176cd4");
    put(10, 9, "#163b78"); put(12, 9, "#163b78");
    put(11, 9, sc === 1 ? "#e6fcff" : sc === 2 ? "#48bfff" : "#176cd4");
    put(10, 10, "#163b78"); put(12, 10, "#163b78");
    put(11, 10, sc === 2 ? "#e6fcff" : sc === 0 ? "#48bfff" : "#176cd4");
    put(10, 11, "#163b78"); put(11, 11, "#163b78"); put(12, 11, "#163b78");
    // ホイール下のDPIドット
    put(11, 13, (f % 24) < 12 ? "#5ee8ff" : "#226cb5");

    // ワイヤレス電波アーク
    const wp = (f % 24) / 24;
    if (wp < 0.78) {
      const c = wp < 0.35 ? "#2ea8ff" : "#70e0ff";
      const d = Math.round(wp * 2);
      put(10 - d, 3 - Math.min(1, d), c);
      put(11, 2, c);
      put(12 + d, 3 - Math.min(1, d), c);
    }
    const wp2 = ((f + 12) % 24) / 24;
    if (wp2 < 0.65) {
      put(9, 4, "#a6f0ff");
      put(13, 4, "#a6f0ff");
    }

    flush();
    return canvas;
  };
})();
return dev_wireless_mouse_8bit;
},
function(){
const dev_gaming_headset_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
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
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 幅14px（x=5..18、アウトライン込 x=4..19）。両側に音波スペースを確保
  const headset = [
    "...HHHHHHHH...",
    "..HhBBBBBBhH..",
    ".HBb......bBH.",
    ".HB........BH.",
    "sS..........Ss",
    "sS..........Ss",
    "hBBc......cBBh",
    "hBRc......cRBh",
    "BRRc......cRRB",
    "BRRc......cRRB",
    "BRRc......cRRB",
    "hBRc......cRBh",
    "hBBc......cBBh",
    ".BB........BB.",
    "..B...........",
    "..bB..........",
    "...bBBmMMm....",
    "......mmmm...."
  ];
  const pal = {
    H: "#7b88ad", h: "#525c7d", B: "#2b324a", b: "#1a1f30",
    s: "#dce6f7", S: "#7c8ba8", c: "#3c4563", R: "#2278d4",
    M: "#4f5978", m: "#272e45"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    paint(5, 3, headset, pal);
    const pulse = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    const bright = pulse > 0.7 ? "#e0fcff" : pulse > 0.35 ? "#66dfff" : "#259dff";
    const mid = pulse > 0.5 ? "#33b8ff" : "#166ed4";

    // 光る青いLEDリング（左右）
    const L = [[6, 10], [7, 10], [6, 11], [7, 11], [6, 12], [7, 12], [6, 13], [7, 13], [6, 14], [7, 14]];
    const R = [[16, 10], [17, 10], [16, 11], [17, 11], [16, 12], [17, 12], [16, 13], [17, 13], [16, 14], [17, 14]];
    for (const [x, y] of L) put(x, y, mid);
    for (const [x, y] of R) put(x, y, mid);
    put(6, 11, bright); put(6, 12, bright); put(6, 13, bright);
    put(17, 11, bright); put(17, 12, bright); put(17, 13, bright);
    // カップ中央の暗いハブ
    put(7, 12, "#242b40"); put(16, 12, "#242b40");
    // マイク先端のLED
    put(14, 19, bright);
    put(13, 19, mid);

    // 左右外側の揺れる音波アーク（x=2..21 内に収める）
    const w1 = (f % 24) / 24;
    const w2 = ((f + 12) % 24) / 24;
    const drawWave = (ph) => {
      if (ph > 0.85) return;
      const dx = ph > 0.45 ? 1 : 0;
      const c = ph < 0.35 ? "#c9faff" : ph < 0.7 ? "#4dd4ff" : "#1d7ed4";
      put(3 - dx, 11, c); put(3 - dx, 12, c); put(3 - dx, 13, c);
      put(20 + dx, 11, c); put(20 + dx, 12, c); put(20 + dx, 13, c);
    };
    drawWave(w1);
    drawWave(w2);

    flush();
    return canvas;
  };
})();
return dev_gaming_headset_8bit;
},
function(){
const dev_sd_card_reader_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let bodyBuf = [], cardBuf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  const reader = [
    "..HHHHHHHHHHHHHH...",
    ".HTTTTTTTTTTTTTTH..",
    "HHHHHHHHHHHHHHHHH..",
    "SSSSSSSSssssssSScc.",
    "SddddddddssmmSScccW",
    "SddddddddssmmSSccwW",
    "sssssssssssssss...."
  ];
  const pal = {
    H: "#f4f8ff", T: "#d4dfef", S: "#b0bfd6", s: "#73829e",
    d: "#141928", m: "#1b2133", c: "#3a4461", w: "#9aaac7", W: "#dce6f5"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    bodyBuf = new Array(S * S).fill("");
    cardBuf = new Array(S * S).fill("");
    ov = [];

    let slide = 0;
    if (f < 12) slide = ease(f / 12);
    else if (f < 30) slide = 1;
    else if (f < 42) slide = 1 - ease((f - 30) / 12);
    const shift = Math.round(slide * 4);
    const ledOn = f >= 10 && f <= 31;
    const ledPeak = f >= 12 && f <= 20;

    // 銀色のスリムなリーダー本体
    paint(bodyBuf, 3, 5, reader, pal);
    // 上面の光沢スイープ
    if (f >= 13 && f <= 25) {
      const sx = 5 + (f - 13);
      if (sx >= 5 && sx <= 16) {
        ov.push([sx, 6, "#ffffff"]);
        if (sx + 1 <= 16) ov.push([sx + 1, 7, "#eef6ff"]);
      }
    }
    // 上面右のステータスLED
    set(bodyBuf, 15, 6, "#2c3652");
    set(bodyBuf, 16, 6, "#2c3652");

    // 半分差し込まれた青いSDカード（スロット中央に綺麗に収める）
    const topY = 12 - shift;
    const cardRows = [
      "BgggggB.",
      "BcccccBB",
      "BWWWWWWB",
      "BAAAAAAb",
      "Bbbbbbbb",
      "BBBBbbbb",
      ".bbbbb.."
    ];
    const cPal = {
      B: "#3a98ff", b: "#1859bd", c: "#2378e6",
      g: "#ffd94a", W: "#f2f8ff", A: "#5ad4ff"
    };
    cardRows.forEach((row, j) => {
      const py = topY + j;
      if (py < 10 || py > 20) return;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        if (i === 0 && j === 4) continue;
        set(cardBuf, 4 + i, py, cPal[ch]);
      }
    });
    if (topY + 4 >= 10 && topY + 4 <= 20) set(cardBuf, 4, topY + 4, "#eef6ff");

    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(bodyBuf, out);
    applyLayer(cardBuf, out);

    // スロット縁の手前リップ（カード上端を自然に隠して奥へ差し込む）
    for (let x = 4; x <= 11; x++) {
      out[8 * S + x] = "#e8f0fc";
      out[9 * S + x] = "#141928";
      out[10 * S + x] = "#141928";
    }
    // 縁のすぐ下からカードを描画
    for (let x = 4; x <= 11; x++) {
      if (cardBuf[11 * S + x]) out[11 * S + x] = cardBuf[11 * S + x];
    }

    // LED点灯とキラ星
    if (ledOn) {
      ov.push([15, 6, ledPeak ? "#e8fcff" : "#5ce4ff"]);
      ov.push([16, 6, ledPeak ? "#ffffff" : "#2a9dff"]);
      if (f >= 12 && f <= 17) {
        ov.push([16, 4, "#88f0ff"]);
        ov.push([16, 5, "#ffffff"]);
        ov.push([15, 5, "#88f0ff"]);
        ov.push([17, 5, "#88f0ff"]);
      }
    } else {
      ov.push([15, 6, "#1f446e"]);
      ov.push([16, 6, "#173459"]);
    }

    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_sd_card_reader_8bit;
},
function(){
const dev_charging_dock_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let standBuf = [], phoneBuf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }

  const stand = [
    ".......WWWWW....",
    "........WWWWw...",
    ".........WWWw...",
    ".........WWWw...",
    "..........WWw...",
    "..........WWw...",
    "..........WWw...",
    "..........WWw...",
    "..........WWw...",
    "..........WWw...",
    "..WWWWWWWWWWWW..",
    ".WWWWWWWWWWwww..",
    "WWWWWWWWWWwwwwww",
    "gggggggggggggggg",
    ".dddddddddddddd."
  ];
  const phone = [
    "HHHHHHHHH",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "HBsssssBB",
    "BBBBBBBBB"
  ];
  const pal = {
    W: "#eef4fc", w: "#b8c7e0", g: "#8a9cb8", d: "#364059",
    H: "#677294", B: "#262c40", s: "#0e2b36"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const pulse = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    const blue = Math.sin(f * Math.PI / 24) * 0.5 + 0.5;
    standBuf = new Array(S * S).fill("");
    phoneBuf = new Array(S * S).fill("");
    ov = [];

    // 右後ろへ伸びる小さな充電コード
    set(standBuf, 19, 18, "#d5e0f0");
    set(standBuf, 20, 18, "#9baac7");
    set(standBuf, 21, 17, "#667491");

    // 白い充電スタンドと広い台座
    paint(standBuf, 3, 5, stand, pal);
    // スマホ本体
    paint(phoneBuf, 6, 3, phone, pal);
    // スピーカーとカメラ
    set(phoneBuf, 9, 4, "#141826");
    set(phoneBuf, 10, 4, "#141826");
    set(phoneBuf, 11, 4, "#3d6aa3");
    // 画面中央のほんのり緑発光
    const glowBg = pulse > 0.5 ? "#164d44" : "#103936";
    for (let y = 6; y <= 11; y++) {
      for (let x = 8; x <= 12; x++) set(phoneBuf, x, y, glowBg);
    }

    // 緑の稲妻アイコン
    const boltC = pulse > 0.7 ? "#d9ffe3" : pulse > 0.35 ? "#69ff99" : "#2be072";
    const boltS = pulse > 0.5 ? "#21bf62" : "#128547";
    const bolt = [
      [11, 6, "#ffffff"], [10, 7, boltC], [11, 7, boltC],
      [9, 8, "#f2fff5"], [10, 8, boltC], [11, 8, boltC],
      [10, 9, boltC], [11, 9, boltS],
      [10, 10, boltC], [9, 11, boltS]
    ];
    for (const [x, y, c] of bolt) set(phoneBuf, x, y, c);

    // 画面下部の充電バー（1〜3段）
    const bars = 1 + Math.floor(f / 16);
    for (let b = 0; b < 3; b++) {
      const y = 13 - b;
      const lit = b < bars;
      const c = lit ? (b === bars - 1 ? "#a6ffc2" : "#34e07c") : "#163847";
      if (b === 0) {
        set(phoneBuf, 8, y, c); set(phoneBuf, 9, y, c);
        set(phoneBuf, 10, y, c); set(phoneBuf, 11, y, c); set(phoneBuf, 12, y, c);
      }
    }
    // 立ち上がる緑のエネルギー粒
    const sy = 13 - (Math.floor(f / 3) % 7);
    if (sy >= 5 && sy <= 12) ov.push([8 + (f % 2 === 0 ? 0 : 4), sy, "#b8ffd0"]);

    // 合成
    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(standBuf, out);
    applyLayer(phoneBuf, out);

    // 手前クレードル縁（スマホの底を支える白い受け）
    for (let x = 6; x <= 14; x++) {
      out[15 * S + x] = "#ffffff";
      out[16 * S + x] = "#c6d3e8";
    }
    // 下部の青いLEDバー
    const ledC = blue > 0.65 ? "#e6fcff" : blue > 0.3 ? "#6be0ff" : "#2ba4ff";
    const ledA = blue > 0.45 ? "#2598f0" : "#185cb5";
    ov.push([8, 18, ledA]); ov.push([9, 18, ledC]);
    ov.push([10, 18, blue > 0.65 ? "#ffffff" : ledC]);
    ov.push([11, 18, ledC]); ov.push([12, 18, ledA]);
    if (pulse > 0.8) {
      ov.push([4, 5, "#ffffff"]);
      ov.push([3, 5, "#8cffb8"]); ov.push([5, 5, "#8cffb8"]);
      ov.push([4, 4, "#8cffb8"]); ov.push([4, 6, "#8cffb8"]);
    }

    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return dev_charging_dock_8bit;
},
function(){
const dev_wifi_router_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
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
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const body = [
    "..HHHHHHHHHHHHHH..",
    ".HTTvTvTvTvTvTTH..",
    "WWWWWWWWWWWWWWWWWW",
    "WWddddddddddddddWW",
    "WWddddddddddddddWW",
    "wwwwwwwwwwwwwwwwww",
    ".b..............b."
  ];
  const pal = {
    H: "#f7faff", T: "#d4dfef", v: "#6c7b99",
    W: "#eef4fc", w: "#9aaac7", d: "#272e45", b: "#1d2233"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    // 2本の黒いアンテナ
    for (let y = 6; y <= 13; y++) {
      set(6, y, y === 6 ? "#8e9abf" : "#434c6b");
      set(7, y, y === 6 ? "#454f6e" : "#22273a");
      set(16, y, y === 6 ? "#8e9abf" : "#434c6b");
      set(17, y, y === 6 ? "#454f6e" : "#22273a");
    }

    // 白い本体
    paint(3, 13, body, pal);

    // 3つの緑ステータスランプが交互に点滅
    const seq = [
      [2, 1, 0], [2, 2, 0], [1, 2, 1], [0, 2, 2],
      [0, 1, 2], [1, 0, 2], [2, 1, 1], [2, 2, 2]
    ];
    const st = seq[Math.floor(f / 6) % seq.length];
    const xs = [7, 11, 15];
    xs.forEach((lx, i) => {
      const lv = st[i];
      const core = lv === 2 ? "#e8fff0" : lv === 1 ? "#45f08c" : "#154a36";
      const glow = lv === 2 ? "#54ff9a" : lv === 1 ? "#1eb864" : "#1b2436";
      put(lx, 16, glow);
      put(lx + 1, 16, glow);
      put(lx, 17, core);
      put(lx + 1, 17, core);
    });

    // 前面のさりげない光沢スイープ
    const sw = (f % 48) * 0.6 - 4;
    const sx = Math.round(4 + sw);
    if (sx >= 4 && sx <= 19) put(sx, 15, "#ffffff");

    // アンテナ先端から広がる電波アーク
    const wave = (cx, offset) => {
      const p1 = ((f / 24) + offset) % 1;
      const p2 = ((f / 24) + offset + 0.5) % 1;
      for (const p of [p1, p2]) {
        if (p > 0.85) continue;
        const c = p < 0.35 ? "#e8fcff" : p < 0.65 ? "#5de0ff" : "#2296f0";
        const r = p < 0.45 ? 1 : 2;
        if (r === 1) {
          put(cx - 1, 4, c); put(cx, 3, c); put(cx + 1, 4, c);
        } else {
          put(cx - 2, 4, c); put(cx - 1, 3, c); put(cx, 2, c);
          put(cx + 1, 3, c); put(cx + 2, 4, c);
        }
      }
      if (Math.sin(f * Math.PI / 12 + cx) > 0.1) put(cx, 5, "#d9fbff");
    };
    wave(6, 0);
    wave(17, 0.25);

    flush();
    return canvas;
  };
})();
return dev_wifi_router_8bit;
},
function(){
const dev_mirrorless_camera_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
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
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 幅18px（ストラップ金具込・アウトライン込で20px = 83.3%）
  const cam = [
    "......HHHHHH......",
    ".....HTTTTTtH.....",
    ".HHHHHHHHHHHHHHHH.",
    ".HSSSSSSSSSSffSSH.",
    ".sSSBBBBBBBBBBSSs.",
    ".BBBGGGrGGGGGBBBB.",
    "LBBGbbBBBBBBBBbBBL",
    ".BBGbbBBBBBBBBbBB.",
    ".BBGbbBBBBBBBBbBB.",
    ".BBGbbBBBBBBBBbBB.",
    ".BBGbbBBBBBBBBbBB.",
    ".BBBbbBBBBBBBBbBB.",
    ".ssssssssssssssss."
  ];
  const pal = {
    H: "#f0f5fc", S: "#cbd7eb", s: "#7d8cab", T: "#313852", t: "#1d2233",
    B: "#252b40", b: "#191d2c", G: "#1c2033", r: "#d92b3f",
    f: "#181d2e", L: "#9aaac7"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    paint(3, 6, cam, pal);
    // 左上の赤いシャッターボタン（押す一瞬だけ1px下がる）
    const dip = (f === 24 || f === 25) ? 1 : 0;
    set(5, 7 + dip, "#ff6870");
    set(6, 7 + dip, "#d92638");
    set(5, 6 + dip, "#ffb3b8");
    set(6, 6 + dip, "#e83546");
    // 右上の銀ダイヤル
    set(16, 7, "#dce6f5"); set(17, 7, "#7d8cab"); set(18, 7, "#dce6f5");
    set(16, 6, "#eef4fc"); set(17, 6, "#b0bfd6"); set(18, 6, "#eef4fc");
    // ファインダー窓の光
    put(16, 9, "#9ae0ff"); put(17, 9, "#355c8c");

    // 大きな丸いガラスレンズ（中心 x=12, y=13）
    const lx = 12, ly = 13;
    const lens = [
      "..MMMMMM..",
      ".MMkkkkMM.",
      "MkGGGGGGkM",
      "MkGggggGkM",
      "MkGgpGGgkM",
      "MkGGggGGkM",
      "MkGGGGGGkM",
      ".MmkkkkMM.",
      "..mmmmmm.."
    ];
    const lPal = {
      M: "#d8e3f5", m: "#6b7996", k: "#181d2c",
      G: "#102854", g: "#1d63a6", p: "#060b1c"
    };
    lens.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") put(lx - 5 + i, ly - 4 + j, lPal[ch]);
      }
    });
    // ガラスハイライトと紫コート反射
    put(lx - 3, ly - 2, "#ffffff");
    put(lx - 2, ly - 2, "#c4f0ff");
    put(lx - 3, ly - 1, "#9ee4ff");
    put(lx + 1, ly + 1, "#7c52b8");

    // 斜めに走るレンズの反射光
    if (f >= 18 && f <= 34) {
      const sw = (f - 18) * 0.7 - 4;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs((dx - dy * 0.7) - sw) < 0.7) {
            put(lx + dx, ly + dy, dx + dy < 0 ? "#ffffff" : "#99ecff");
          }
        }
      }
    }
    // AFランプの点滅
    const lampOn = f >= 14 && f <= 26 && (Math.floor(f / 3) % 2 === 0);
    if (lampOn) {
      put(18, 11, "#fff2ad");
      put(17, 11, "#ffbe3b"); put(18, 10, "#ffbe3b");
    } else {
      put(18, 11, "#40526b");
    }
    // レンズ上のキラ星
    if (f >= 23 && f <= 29) {
      const big = f >= 25 && f <= 27;
      put(lx - 2, ly - 3, "#ffffff");
      if (big) {
        put(lx - 3, ly - 3, "#88f0ff"); put(lx - 1, ly - 3, "#88f0ff");
        put(lx - 2, ly - 4, "#88f0ff"); put(lx - 2, ly - 2, "#88f0ff");
      }
    }

    flush();
    return canvas;
  };
})();
return dev_mirrorless_camera_8bit;
},
function(){
const street_crosswalk_button_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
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
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const boxRows = [
    ".HHHHHHHHHo.",
    "HYYYYYYYYYyo",
    "HYYddddddYYo",
    "HYYddddddYYo",
    "HYYddddddYYo",
    "HYYddddddYYo",
    "HYYYYYYYYYYo",
    "HYYkkkkkkYYo",
    "HYYk....kYYo",
    "HYYk....kYYo",
    "HYYk....kYYo",
    "HYYkkkkkkYYo",
    "HYYYYYYYYYYo",
    ".oooooooooo."
  ];
  const pal = {
    H: "#fff29c", Y: "#f7c92a", y: "#d99316", o: "#9e600f",
    d: "#142c4f", k: "#252c42"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    let press = 0;
    if (f >= 11 && f < 15) press = 1;
    else if (f >= 15 && f < 35) press = 1;
    else if (f >= 35 && f < 39) press = 0.5;
    const lit = f >= 14 && f <= 35;

    // 銀色のポール
    for (let y = 3; y <= 20; y++) {
      set(16, y, "#dce6f5");
      set(17, y, "#8fa0bd");
      set(18, y, "#4b5670");
    }
    // 金具バンド
    for (const cy of [7, 15]) {
      set(15, cy, "#5c6887"); set(16, cy, "#dce6f5");
      set(17, cy, "#8fa0bd"); set(18, cy, "#3b445c");
    }

    // 黄色い箱本体
    paint(4, 5, boxRows, pal);

    // 上の青い待機表示窓
    for (let y = 7; y <= 10; y++) {
      for (let x = 7; x <= 12; x++) {
        if (!lit) {
          put(x, y, y === 7 ? "#1b3f6b" : "#112845");
        } else {
          put(x, y, (x >= 8 && x <= 11 && y >= 8 && y <= 9) ? "#e8fcff" : "#30b5ff");
        }
      }
    }
    // 窓内の小さな待機マーク棒
    const ic = lit ? "#ffffff" : "#3c6ea8";
    put(8, 8, ic); put(9, 8, lit ? "#a6f2ff" : "#3c6ea8");
    put(10, 8, ic); put(11, 8, lit ? "#a6f2ff" : "#3c6ea8");
    if (lit) {
      put(6, 8, "#78dfff"); put(13, 8, "#78dfff");
      put(9, 11, "#a8efff"); put(10, 11, "#a8efff");
      if ((f - 14) % 12 < 6) {
        put(12, 6, "#ffffff");
        put(11, 6, "#78ecff"); put(13, 6, "#78ecff");
        put(12, 5, "#78ecff"); put(12, 7, "#78ecff");
      }
    } else {
      put(7, 7, "#4676ad");
    }

    // 丸い押しボタン（押されると少し沈む）
    const p = press >= 1 ? 1 : 0;
    const bx = 8 + (p ? 1 : 0);
    const by = 13 + (p ? 1 : 0);
    // 窪み影
    for (let y = 13; y <= 15; y++) {
      for (let x = 8; x <= 11; x++) put(x, y, "#191e2e");
    }
    put(bx, by, "#fff0e0");
    put(bx + 1, by, "#ff9070");
    put(bx + 2, by, "#e84a38");
    put(bx, by + 1, "#ff7854");
    put(bx + 1, by + 1, p ? "#ff5238" : "#e84130");
    put(bx + 2, by + 1, "#b82c22");
    put(bx, by + 2, "#d93c2b");
    put(bx + 1, by + 2, "#b82c22");
    // 押し込みキラキラ
    if (f >= 12 && f <= 17) {
      put(6, 13, "#ffe978"); put(7, 12, "#ffffff");
    }

    flush();
    return canvas;
  };
})();
return street_crosswalk_button_8bit;
},
function(){
const street_postbox_red_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let postBuf = [], mailBuf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }

  const post = [
    "...pRRR...",
    ".ppRRRRr..",
    "pHRRRRRrr.",
    "pRRRRRRrr.",
    "RRRRRRRRrr",
    ".rdddddd..",
    ".PRRRRPrr.",
    ".Pddd.drr.",
    ".PRRRRPrr.",
    ".WWWWWWww.",
    ".WrrrrWww.",
    ".WWWrrWww.",
    ".WWWWWWww.",
    ".PRRRRPrr.",
    ".PRRRyPrr.",
    ".PRRRRPrr.",
    ".rRRRRrrr.",
    "gggggggggg",
    "dddddddddd"
  ];
  const pal = {
    H: "#ffd0c2", p: "#ff7a66", R: "#e33039", r: "#b01c2d", d: "#240a14",
    P: "#f55a4c", W: "#f4f8ff", w: "#aebdd4", y: "#ffe066",
    g: "#7d8cab", d2: "#3b445c"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    postBuf = new Array(S * S).fill("");
    mailBuf = new Array(S * S).fill("");
    ov = [];

    // ポスト本体（右寄せで左に手紙スペース確保）
    paint(postBuf, 9, 3, post, pal);
    // 台座の下段は濃いグレーにする
    for (let x = 9; x <= 18; x++) postBuf[21 * S + x] = "#3b445c";
    // 左と右の2つの投函口をハッキリ描く（間に赤い柱を残す）
    for (const sx of [10, 15]) {
      postBuf[9 * S + sx] = "#ff8570"; postBuf[9 * S + sx + 1] = "#ff8570";
      postBuf[10 * S + sx] = "#1c060e"; postBuf[10 * S + sx + 1] = "#1c060e";
      postBuf[11 * S + sx] = "#ffd0c2"; postBuf[11 * S + sx + 1] = "#e87870";
    }
    postBuf[9 * S + 12] = "#e33039"; postBuf[9 * S + 13] = "#d92638"; postBuf[9 * S + 14] = "#b01c2d";
    postBuf[10 * S + 12] = "#e33039"; postBuf[10 * S + 13] = "#d92638"; postBuf[10 * S + 14] = "#b01c2d";
    postBuf[11 * S + 12] = "#e33039"; postBuf[11 * S + 13] = "#d92638"; postBuf[11 * S + 14] = "#b01c2d";
    // 白い帯にくっきり「〒」調マーク（横2本＋縦1本）
    for (let x = 10; x <= 17; x++) {
      postBuf[12 * S + x] = x >= 16 ? "#cbd7eb" : "#f4f8ff";
      postBuf[13 * S + x] = x >= 16 ? "#cbd7eb" : "#f4f8ff";
      postBuf[14 * S + x] = x >= 16 ? "#cbd7eb" : "#f4f8ff";
      postBuf[15 * S + x] = x >= 16 ? "#cbd7eb" : "#f4f8ff";
    }
    for (let x = 11; x <= 15; x++) {
      postBuf[12 * S + x] = "#d92638";
      postBuf[14 * S + x] = "#d92638";
    }
    postBuf[15 * S + 13] = "#d92638";
    // 投函口の内部キラ光り
    const slotGlow = (f >= 18 && f <= 29) || (f >= 38 && f <= 44);
    if (slotGlow) {
      postBuf[10 * S + 10] = "#ffe8a6";
      postBuf[10 * S + 11] = "#ffe8a6";
    }

    // 浮いて吸い込まれる白い手紙
    if (f < 27 || f >= 38) {
      let mx = 3, my = 9, enter = 0;
      if (f < 15) {
        mx = 3 + Math.round(Math.sin(f * Math.PI / 7) * 0.7);
        my = 9 + Math.round(Math.sin(f * Math.PI / 5) * 1.1);
      } else if (f < 27) {
        const t = (f - 15) / 12;
        enter = t;
        mx = 3 + Math.round(t * 7);
        my = 9 + Math.round(t * 1);
      } else {
        const t = (f - 38) / 10;
        mx = 2 + Math.round(t * 1);
        my = 8 + Math.round(t * 1);
      }
      const w = enter > 0.5 ? 3 : 5;
      const h = 4;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const px = mx + i, py = my + j;
          if (enter > 0.25 && px >= 10) continue;
          let c = "#f4f8ff";
          if (j === 0) c = "#ffffff";
          else if (j === h - 1 || i === w - 1) c = "#b8c7e0";
          if (j === 1 && (i === 1 || i === 3)) c = "#8a9cb8";
          if (j === 2 && i === 2) c = "#e62e3d";
          set(mailBuf, px, py, c);
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(postBuf, out);
    applyLayer(mailBuf, out);

    // 吸い込み後のキラ星
    if (f >= 23 && f <= 33) {
      const big = f >= 26 && f <= 29;
      ov.push([11, 9, "#ffffff"]);
      if (big) {
        ov.push([10, 9, "#ffe775"]); ov.push([12, 9, "#ffe775"]);
        ov.push([11, 8, "#ffe775"]); ov.push([11, 10, "#ffe775"]);
      }
    }
    if (f < 8) {
      ov.push([11, 4, "#ffffff"]);
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_postbox_red_8bit;
}
]);
