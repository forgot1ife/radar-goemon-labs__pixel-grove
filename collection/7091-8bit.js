window.pixelBatch("7091-8bit",[
function(){
const pottery_wire_clay_cutter_8bit = (() => {
  // 木柄の切り糸　12fps・24コマ
  const S = 24, N = 24;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function handle(cx, cy) {
    art(cx - 2, cy - 2, [
      ".hhh.",
      "hRRRh",
      "hRrRh",
      "hrmmh",
      ".ddd."
    ], { h: "#ff8c73", R: "#d93b32", r: "#b32424", m: "#8f1920", d: "#6b121b" });
  }

  function scene(f) {
    const t = f / N;
    // 両柄がすっと引き合う動きと糸の張り
    const pull = (Math.sin(t * Math.PI * 2 - Math.PI / 2) + 1) / 2;
    const tight = pull > 0.4;
    const spread = pull > 0.65 ? 1 : 0;

    const x1 = 6 - spread, y1 = 16;
    const x2 = 17 + spread, y2 = 7;

    // 細い銀のピアノ線（緩み→ピンと張る）
    const sag = (1 - pull) * 4.2;
    const steps = 16;
    const glintPos = Math.floor(((f % 16) / 16) * (steps + 1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = x1 + (x2 - x1) * u;
      const sy = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
      let col = "#a9bac9";
      if (tight && Math.abs(i - glintPos) <= 1) col = "#ffffff";
      else if (Math.abs(i - glintPos) === 0) col = "#e6f6ff";
      else if (i % 3 === 0) col = "#d6e5f2";
      px(sx, sy, col);
    }

    // 糸の結び目（真鍮リング）
    px(x1 + 2, y1 - 1, "#f2c85b");
    px(x2 - 2, y2 + 1, "#f2c85b");

    // 赤い木製丸ハンドル
    handle(x1, y1);
    handle(x2, y2);

    // 張り切った瞬間の小さな光沢粒
    if (tight && f % 16 >= 5 && f % 16 <= 11) {
      const gx = Math.round(x1 + (x2 - x1) * ((f % 16) / 16));
      const gy = Math.round(y1 + (y2 - y1) * ((f % 16) / 16));
      dot(gx, gy - 2, "#fff8d6");
    }
    if (pull > 0.85) {
      dot(x1 - 3, y1, "#ffe89e");
      dot(x2 + 3, y2, "#ffe89e");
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
return pottery_wire_clay_cutter_8bit;
},
function(){
const velvet_tufted_bench_8bit = (() => {
  // 深緑ベルベット長椅子　12fps・24コマ
  const S = 24, N = 24;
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
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 彫刻木脚と金縁付きの座面本体
    art(3, 6, [
      "..LLLLLLLLLLLLLL..",
      ".LVVVVVVVVVVVVVVL.",
      "LVvVVVvVVVvVVVvVVL",
      "LVVVbVVVbVVVbVVVVL",
      "LvvVVvvVVvvVVvvVVL",
      "LdddVVdddVVdddVVdL",
      "gggggggggggggggggg",
      "mWWWWWWWWWWWWWWWWm",
      ".WW............WW.",
      ".Ww............wW.",
      ".w..............w.",
      ".w..............w."
    ], {
      L: "#3da678",
      V: "#1c6b4d",
      v: "#134c38",
      b: "#0b3024",
      d: "#0e3d2c",
      g: "#d9a938",
      m: "#5e3322",
      W: "#7a442c",
      w: "#4d271a"
    });

    // 左右ロールクッションの立体丸み
    px(3, 7, "#2a8560");
    px(20, 7, "#134c38");
    px(3, 10, "#0b3024");
    px(20, 10, "#0b3024");

    // 彫刻木脚の装飾足先
    px(4, 17, "#9c623d");
    px(19, 17, "#7a442c");
    px(5, 13, "#9c623d");
    px(18, 13, "#7a442c");

    // ベルベットの柔らかな艶波
    const wave = (f / N) * 20;
    for (let y = 6; y <= 11; y++) {
      for (let x = 4; x <= 19; x++) {
        const d = Math.abs((x - 4) + (y - 6) * 0.7 - wave);
        const mod = (wave + 20) % 20;
        const d2 = Math.min(d, Math.abs((x - 4) + (y - 6) * 0.7 - (mod - 20)));
        if (d2 < 1.35 && g[y * S + x] !== "#0b3024") {
          px(x, y, y <= 7 ? "#7ae0ad" : "#44b885");
        } else if (d2 < 2.25 && g[y * S + x] === "#1c6b4d") {
          px(x, y, "#2b8c64");
        }
      }
    }

    // ボタン絞りの金ボタン（波通過できらり）
    const buttons = [7, 11, 15];
    for (let i = 0; i < buttons.length; i++) {
      const bx = buttons[i];
      const glint = Math.abs(wave - (bx - 2)) < 2.0;
      px(bx, 9, glint ? "#fff6b8" : "#d9a938");
    }
    // 金縁にも光沢が走る
    const gx = 3 + Math.floor((f / N) * 18);
    px(gx, 12, "#fff2a6");
    if (gx + 1 <= 20) px(gx + 1, 12, "#f0c954");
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
return velvet_tufted_bench_8bit;
},
function(){
const electric_citrus_juicer_8bit = (() => {
  // 電動柑橘ジューサー　12fps・24コマ
  const S = 24, N = 24;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const press = Math.sin(t * Math.PI * 2) > 0.3 ? 1 : 0;

    // 白いドーム土台と透明受け皿・果汁
    art(4, 10, [
      "...ccccccccccc...",
      "..cOOOOOOOOOOOc..",
      "..cOOooooooOOOc..",
      ".WWOOOOOOOOOOOWW.",
      ".WWWWWWWWWWWWWWcc",
      "WWWWWsWWWWWWWWSW.",
      "WWWssWWWBBWWWWWW.",
      "WWWWWWWWbbWWWWWW.",
      "DDDDDDDDDDDDDDDD.",
      ".dddddddddddddd.."
    ], {
      c: "#bce7f5",
      O: "#ff9b2e",
      o: "#e06614",
      W: "#fffdf7",
      s: "#dce6ed",
      S: "#b9c9d6",
      B: "#7a92a6",
      b: "#38a66e",
      D: "#d2dce6",
      d: "#9eb0c2"
    });

    // 黄色い円錐の絞り部（溝が回転）
    const spin = f % 6;
    for (let j = 0; j < 4; j++) {
      const half = 2 + j;
      for (let x = 11 - half; x <= 12 + half; x++) {
        const rib = (x + spin + (j & 1)) % 3 === 0;
        const edge = x === 11 - half || x === 12 + half;
        px(x, 8 + j, edge ? "#d99214" : rib ? "#fff29c" : "#f7c42d");
      }
    }

    // 半分に切ったオレンジ（上に軽く押される）
    const oy = 3 + press;
    art(6, oy, [
      "...RRRRRR...",
      ".RRppppppRR.",
      "RppOOWWOOppR",
      "RpOOWOOWOOpR",
      "RpOOooooOOpR"
    ], {
      R: "#e85f10",
      p: "#fff3cc",
      O: "#ffa226",
      W: "#ffe399",
      o: "#e87812"
    });
    // 果実の上端ハイライト
    px(9, oy, "#ff9933");
    px(10, oy, "#ff9933");

    // 橙色の果汁が下に滴る
    const dropPhase = f % 12;
    if (dropPhase < 7) {
      const dy = 14 + Math.floor(dropPhase * 0.65);
      px(19, Math.min(18, dy), "#ffa226");
      if (dy >= 16 && dy <= 18) dot(19, dy - 1, "#ffe080");
    } else {
      px(19, 18, "#ff9b2e");
      px(20, 17, "#ffc966");
    }
    const drip2 = (f + 6) % 12;
    if (drip2 < 5) {
      px(7, 11 + drip2, "#ffa226");
    }

    // 本体ボタンの稼働ランプ
    if (f % 8 < 5) px(12, 16, "#5ef29f");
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
return electric_citrus_juicer_8bit;
},
function(){
const dna_ribosome_ribbon_8bit = (() => {
  // リボソーム模型　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function ball(cx, cy, hi, mid, lo) {
    px(cx, cy, hi);
    px(cx + 1, cy, mid);
    px(cx, cy + 1, mid);
    px(cx + 1, cy + 1, lo);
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
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const beads = [
    ["#ff9b9b", "#e84a5f", "#a3223b"],
    ["#ffe98c", "#f2b824", "#bd7e11"],
    ["#8cf7cc", "#26ba88", "#127557"],
    ["#d1a3ff", "#884de0", "#54269e"]
  ];

  function scene(f) {
    const t = f / N;
    const shift = Math.floor(f / 2);
    const rx = 10 + Math.round(Math.sin(t * Math.PI * 2) * 1.4);

    // 水平に連なる色とりどりの丸珠鎖
    for (let x = 3; x <= 20; x++) {
      px(x, 14, "#b8cbe0");
    }
    for (let k = 0; k < 6; k++) {
      const bx = 3 + ((k * 3 - (shift % 3) + 18) % 18);
      if (bx > 19) continue;
      const col = beads[(k + Math.floor(shift / 3)) % beads.length];
      ball(bx, 13, col[0], col[1], col[2]);
    }

    // 上へ新しく伸びる珠の鎖
    const grow = Math.floor(f / 3) % 8;
    for (let i = 0; i < 4; i++) {
      const py = 9 - i * 2 + (grow >= 4 ? -1 : 0);
      const pxPos = rx + 2 + Math.round(Math.sin(i * 1.3 + t * Math.PI * 2) * 1.4);
      if (py >= 3 && py <= 9) {
        const col = beads[(i + Math.floor(f / 6)) % beads.length];
        ball(pxPos, py, col[0], col[1], col[2]);
      }
    }

    // 青い二連カプセル（リボソーム本体）
    // 上の大きいサブユニット
    for (let y = 9; y <= 13; y++) {
      for (let x = rx - 2; x <= rx + 4; x++) {
        if ((y === 9 || y === 13) && (x === rx - 2 || x === rx + 4)) continue;
        const c = y === 9 ? "#7fd6ff" : y === 10 ? "#3da1f0" : y === 13 ? "#15468c" : "#226dc4";
        px(x, y, c);
      }
    }
    px(rx, 10, "#d4f4ff");
    px(rx + 1, 11, "#9be8ff");

    // 下の小さいサブユニット
    for (let y = 15; y <= 18; y++) {
      for (let x = rx - 1; x <= rx + 3; x++) {
        if (y === 18 && (x === rx - 1 || x === rx + 3)) continue;
        const c = y === 15 ? "#5bbef7" : y === 18 ? "#103266" : "#1f61b0";
        px(x, y, c);
      }
    }

    // 読み取り中の小さな光点
    if (f % 6 < 3) {
      px(rx + 1, 14, "#fff8b8");
      dot(rx + 5, 8, "#d4f4ff");
    } else {
      px(rx + 2, 14, "#9ef7ff");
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
return dna_ribosome_ribbon_8bit;
},
function(){
const hongkong_egg_waffle_8bit = (() => {
  // 香港エッグワッフル　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function puff(cx, cy, lit) {
    px(cx, cy, lit ? "#fff0a6" : "#ffd266");
    px(cx + 1, cy, "#f2b035");
    px(cx, cy + 1, "#d9891c");
    px(cx + 1, cy + 1, "#9e5312");
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 24) % 6 >= 3) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 6 + seed * 2) * 0.8);
      if (y - k >= 2) dot(sx, y - k, k === h - 1 ? "#e6dfeb" : "#fff9f0");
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
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bounce = Math.sin(f / N * Math.PI * 2) > 0.65 ? -1 : 0;
    const by = bounce;

    // 玉と玉の間の香ばしい焼き生地（蜂の巣ベース）
    for (let y = 8; y <= 17; y++) {
      for (let x = 5; x <= 18; x++) {
        if (y === 8 && (x < 7 || x > 16)) continue;
        if (y === 17 && (x < 8 || x > 15)) continue;
        px(x, y + by, "#75370e");
      }
    }

    // 蜂の巣状の黄金の丸玉
    const glintIdx = Math.floor(f / 2) % 12;
    let idx = 0;
    const rows = [
      { y: 7, xs: [7, 10, 13] },
      { y: 10, xs: [5, 8, 11, 14, 17] },
      { y: 13, xs: [6, 9, 12, 15] },
      { y: 16, xs: [8, 11, 14] }
    ];
    for (const r of rows) {
      for (const x of r.xs) {
        puff(x, r.y + by, idx === glintIdx || idx === (glintIdx + 1) % 12);
        idx++;
      }
    }

    // 下に敷いた赤い紙スリーブ（持ち手）
    for (let x = 7; x <= 16; x++) {
      px(x, 18 + by, "#fff2e0");
      if (x >= 8 && x <= 15) px(x, 19 + by, x % 2 === 0 ? "#d93d32" : "#b82424");
    }

    // ふわりと昇る白い湯気
    steam(7, 5, 4, f, 0);
    steam(12, 4, 3, f, 1);
    steam(16, 5, 4, f, 2);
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
return hongkong_egg_waffle_8bit;
},
function(){
const golden_bell_ripple_fx_8bit = (() => {
  // 黄金の共鳴輪　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function octDist(x, y) {
    const dx = Math.abs(x - 11.5);
    const dy = Math.abs(y - 11.5);
    return Math.max(dx, dy, (dx + dy) * 0.72);
  }

  function scene(f) {
    const t = f / N;
    // 3重に広がる黄金の八角波紋
    for (let k = 0; k < 3; k++) {
      const p = (t + k / 3) % 1;
      const r = 1.6 + p * 6.9;
      for (let y = 3; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          const d = octDist(x, y);
          if (Math.abs(d - r) < 0.56) {
            // 外側の波は音粒のように途切れさせる
            if (p > 0.78 && (x + y + f) % 2 === 0) continue;
            let c = "#fff7c2";
            if (p > 0.68) c = "#cf771b";
            else if (p > 0.42) c = "#f5b82e";
            else if (p > 0.2) c = "#ffe47a";
            px(x, y, c);
          }
        }
      }
    }

    // 中心の星光
    const pulse = Math.sin(t * Math.PI * 4) > 0;
    px(11, 11, "#fffef0");
    px(12, 11, "#fffef0");
    px(11, 12, "#fff5b8");
    px(12, 12, "#ffe066");
    if (pulse) {
      px(11, 10, "#fff2a6");
      px(12, 13, "#f5b82e");
      px(10, 12, "#fff2a6");
      px(13, 11, "#f5b82e");
    }

    // 周囲にきらめく音粒
    for (let i = 0; i < 6; i++) {
      const ang = i * Math.PI / 3 + t * Math.PI * 0.5;
      const rad = 7.4 + ((i + Math.floor(f / 4)) % 2) * 0.9;
      const sx = Math.round(11.5 + Math.cos(ang) * rad);
      const sy = Math.round(11.5 + Math.sin(ang) * rad);
      if (sx >= 3 && sx <= 20 && sy >= 3 && sy <= 20 && (f + i * 4) % 12 < 7) {
        dot(sx, sy, (f + i) % 3 === 0 ? "#ffffff" : "#ffe880");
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
return golden_bell_ripple_fx_8bit;
},
function(){
const cotton_ball_jar_med_8bit = (() => {
  // 脱脂綿のガラス容器　12fps・24コマ
  const S = 24, N = 24;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const lift = Math.sin(t * Math.PI * 2) > 0.35 ? 2 : Math.sin(t * Math.PI * 2) > -0.15 ? 1 : 0;

    // 透明な円筒ガラス容器と真っ白な丸い綿球の山
    art(5, 9, [
      ".gggggggggggg.",
      "gCWWWwWWWWwwCg",
      "gWWWWWwWWWWWwg",
      "gWWWwWWWwWWWWg",
      "gCWWWWwWWWWWcg",
      "gWWwWWWWWwWWcg",
      "gWWWWWwWWWWwcg",
      "gCWwWWWWwWWwcg",
      "gCCCCCCCCCCCCg",
      ".gggggggggggg."
    ], {
      g: "#7fb8d4",
      C: "#bfe8f7",
      c: "#99d4ed",
      W: "#ffffff",
      w: "#d8dce8"
    });

    // 容器の上からのぞく綿球の丸い頭
    for (let x = 8; x <= 15; x++) px(x, 8, x === 11 || x === 12 ? "#d8dce8" : "#ffffff");
    if (lift >= 1) {
      px(9, 7, "#ffffff");
      px(10, 7, "#ffffff");
      px(13, 7, "#ffffff");
      px(14, 7, "#ffffff");
    }

    // 銀の蓋とつまみ（少し持ち上がる）
    const ly = 5 - lift;
    art(6, ly, [
      ".....HH.....",
      "....hMMh....",
      ".HHHHHHHHHH.",
      "sMMMMMMMMMMm"
    ], {
      H: "#eef5fa",
      h: "#d3e0eb",
      M: "#a4b8c9",
      m: "#6b8094",
      s: "#ffffff"
    });
    // 蓋の下の縁の細影
    for (let x = 7; x <= 16; x++) px(x, ly + 4, "#748ca1");

    // 清潔なガラス光沢が斜めに走る
    const shine = (f / N) * 18;
    for (let y = 10; y <= 17; y++) {
      const sx = Math.round(6 + shine - (y - 10) * 0.65);
      if (sx >= 6 && sx <= 17) px(sx, y, "#e6fbff");
    }
    if (lift === 2 && f % 6 < 3) {
      dot(18, 4, "#ffffff");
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
return cotton_ball_jar_med_8bit;
},
function(){
const sparkling_blood_orange_8bit = (() => {
  // ブラッドオレンジ炭酸杯　12fps・24コマ
  const S = 24, N = 24;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;
    const tilt = Math.sin(t * Math.PI * 2) > 0.5 ? 1 : 0;

    // 透明グラスと情熱的な赤橙色の炭酸果汁
    art(5, 7, [
      "cFFFFFFFFc",
      "cOOOOOOOOc",
      "cOHOOOOhOc",
      "cORRRRRRRc",
      "cORhRRRRRc",
      "cODDDDDDDc",
      "cOddddddOc",
      ".cBBBBBBc.",
      ".cggggggc.",
      "..cccccc..",
      "....cc....",
      "...cccc..."
    ], {
      c: "#bce7f5",
      F: "#ffe6d6",
      O: "#ff7236",
      H: "#ffb899",
      h: "#ff9b70",
      R: "#d9272e",
      D: "#a61626",
      d: "#7a0e20",
      B: "#5c0b1c",
      g: "#9cd3ea"
    });

    // 氷キューブの照り
    px(7, 9, "#ffd9c9");
    px(8, 9, "#ff9975");
    px(7, 10, "#ff875c");
    px(11, 11, "#ffa185");
    px(12, 11, "#e84a3d");

    // ガラス側面の縦ハイライト
    for (let y = 8; y <= 13; y++) px(6, y, "#e6faff");

    // 右縁に添えた赤い輪切りブラッドオレンジ
    art(12, 4 + tilt, [
      "..OOOO..",
      ".OppppO.",
      "OpRRRRpO",
      "OpRwwRpO",
      "OpRrrRpO",
      ".OppppO."
    ], {
      O: "#e85914",
      p: "#ffe9cc",
      R: "#db1d2a",
      r: "#9c0d1f",
      w: "#ffb0b8"
    });

    // 炭酸泡がぱちぱち昇る
    const seeds = [
      { x: 8, o: 0 },
      { x: 10, o: 4 },
      { x: 12, o: 8 },
      { x: 9, o: 12 },
      { x: 11, o: 16 }
    ];
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const life = (f + s.o) % 12;
      const by = 13 - Math.floor(life * 0.6);
      if (by >= 7 && by <= 13) px(s.x, by, by <= 8 ? "#ffffff" : "#ffd6c2");
    }

    // グラス上で弾ける小さな泡粒
    if (f % 6 < 3) dot(8, 5, "#ffffff");
    if ((f + 3) % 8 < 3) dot(11, 4, "#ffe6d6");
    if ((f + 1) % 7 < 2) dot(9, 6, "#fff7f0");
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
return sparkling_blood_orange_8bit;
},
function(){
const solar_weather_station_8bit = (() => {
  // 太陽電池の気象計　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N;

    // 細い支柱と台座
    for (let y = 4; y <= 18; y++) px(11, y, y % 2 === 0 ? "#b8c7d4" : "#889bab");
    for (let x = 8; x <= 14; x++) px(x, 19, "#697d8f");
    for (let x = 9; x <= 13; x++) px(x, 18, "#8fa4b5");

    // 左側の白いセンサー（百葉箱型）
    for (let y = 8; y <= 13; y++) {
      for (let x = 4; x <= 8; x++) {
        px(x, y, y % 2 === 0 ? "#ffffff" : "#cad8e3");
      }
    }
    px(9, 10, "#8fa4b5");
    px(10, 10, "#8fa4b5");

    // 右下の太陽電池パネル（斜め）
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        const sx = 13 + i;
        const sy = 10 + j + Math.floor(i * 0.35);
        const grid = i === 2 || i === 5 || j === 2;
        px(sx, sy, grid ? "#80b8f0" : "#1d4b96");
      }
    }
    px(12, 12, "#8fa4b5");
    // 太陽電池に光沢が走る
    const shine = Math.floor(f / 3) % 6;
    px(13 + shine, 10 + Math.floor(shine * 0.35), "#c7ebff");

    // 上部の風向羽根（くるりと向きを変える）
    const ang = t * Math.PI * 2;
    const len = Math.cos(ang) * 5;
    const xA = Math.round(11 - len);
    const xB = Math.round(11 + len);
    const minX = Math.min(xA, xB);
    const maxX = Math.max(xA, xB);
    for (let x = minX; x <= maxX; x++) px(x, 5, "#dce8f2");
    // 矢印と尾翼
    px(xB, 4, "#ff5b4a");
    px(xB, 6, "#ff5b4a");
    px(xA, 4, "#ffd14a");
    px(xA, 5, "#ffd14a");
    px(11, 4, "#eef7ff");
    px(11, 5, "#ff7b61");

    // 送信灯の緑点滅と小さな電波
    const on = (f % 12) < 5;
    px(6, 12, on ? "#54ff92" : "#1d6e43");
    if (on) {
      dot(3, 11, "#9effc2");
      if (f % 12 < 3) dot(2, 10, "#d4ffe3");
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
return solar_weather_station_8bit;
},
function(){
const desert_canyon_star_arch_8bit = (() => {
  // 石アーチと銀河（背景タイル）　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inTile(x, y) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return false;
    if ((x === 3 || x === 20) && (y === 3 || y === 20)) return false;
    return true;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inTile(x, y)) g[y * S + x] = c;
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

  const stars = [
    [6, 6, 0], [9, 5, 6], [13, 4, 12], [17, 6, 18],
    [11, 8, 24], [15, 9, 3], [8, 10, 9], [14, 12, 15],
    [10, 13, 21], [12, 11, 27], [16, 14, 30]
  ];

  function scene(f) {
    // 深い青紫の夜空と斜めの天の川
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inTile(x, y)) continue;
        const band = Math.abs((x - 5) * 0.72 - (y - 3) + 1.8);
        let c = "#131433";
        if (y >= 15) c = "#2e1c47";
        else if (band < 1.3) c = "#664d9e";
        else if (band < 2.6) c = "#402e70";
        else if (band < 4.0) c = "#241d4f";
        px(x, y, c);
      }
    }

    // 淡い星屑のきらめき
    for (const [sx, sy, o] of stars) {
      const tw = (f + o) % 18;
      if (tw < 4) px(sx, sy, "#fff8d6");
      else if (tw < 9) px(sx, sy, "#c2d4ff");
      else if (tw < 14) px(sx, sy, "#8282cc");
    }

    // アーチの奥を横切る一筋の小さな流れ星
    if (f >= 4 && f <= 16) {
      const u = f - 4;
      const hx = 17 - u;
      const hy = 7 + Math.floor(u * 0.55);
      px(hx, hy, "#ffffff");
      if (u >= 1) px(hx + 1, hy - 1, "#c4e8ff");
      if (u >= 2) px(hx + 2, hy - 1, "#82a8e8");
    }

    // 手前の巨大な砂岩アーチ（暗色シルエット＋ほのかな縁光）
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inTile(x, y)) continue;
        const dx = (x - 11.5) / 5.4;
        const dy = (y - 16.5) / 7.2;
        const archOpen = dx * dx + dy * dy < 1 && y >= 9;
        const isGround = y >= 17;
        const isOuterRock =
          (y >= 4 && (x <= 5 || x >= 18)) ||
          (y <= 6 && x >= 5 && x <= 18) ||
          (y === 7 && (x <= 9 || x >= 14)) ||
          (!archOpen && y >= 8 && y <= 17 && (x <= 8 || x >= 15 || y <= 9));
        if (isGround || isOuterRock) {
          const innerRim =
            (y === 7 && x >= 9 && x <= 14) ||
            (y === 9 && x >= 9 && x <= 14) ||
            (y >= 9 && y <= 16 && (x === 7 || x === 16)) ||
            (y === 17 && x >= 8 && x <= 15);
          let c = y >= 18 ? "#24111c" : "#3a1c28";
          if (innerRim) c = y <= 10 ? "#854454" : "#6e3336";
          if (y === 17 && x >= 9 && x <= 14) c = "#5e2d34";
          px(x, y, c);
        }
      }
    }
    // 砂岩の段差ハイライト（少し立体感を出す）
    px(5, 11, "#592b36");
    px(6, 12, "#592b36");
    px(17, 13, "#4f2530");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return desert_canyon_star_arch_8bit;
}
]);
