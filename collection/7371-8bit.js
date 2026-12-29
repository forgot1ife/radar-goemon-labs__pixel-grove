window.pixelBatch("7371-8bit",[
function(){
const sand_whirl_shield_fx_8bit = (() => {
  // 砂粒が帯になって守る砂塵の環　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3b2312";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawBand(cx, cy, rx, ry, tilt, f, dir, isFrontPass) {
    const steps = 48;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const phaseShift = (f / N) * Math.PI * 2 * dir;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const depth = Math.sin(a);
      if (isFrontPass ? depth < 0 : depth >= 0) continue;

      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const x = cx + lx * cosT - ly * sinT;
      const y = cy + lx * sinT + ly * cosT;

      const shimmer = Math.sin(a * 3 - phaseShift);
      let c;
      if (depth >= 0) {
        c = shimmer > 0.45 ? "#fff0b0" : shimmer > -0.2 ? "#f5c24c" : "#d89432";
      } else {
        c = shimmer > 0.35 ? "#e0a23c" : "#b87424";
      }
      px(x, y, c);
      if (depth >= 0) {
        px(x, y + 1, shimmer > 0.2 ? "#f5c24c" : "#b87424");
      }
    }
  }

  function scene(f) {
    const cx = 11.5, cy = 11.5;
    const t1 = 0.46;
    const t2 = -0.46;

    // 滑らかな楕円の二層砂帯（背面）
    drawBand(cx, cy, 8.6, 3.8, t1, f, 1, false);
    drawBand(cx, cy, 8.6, 3.8, t2, f, -1, false);

    // 交差して前面を回る砂帯
    drawBand(cx, cy, 8.6, 3.8, t2, f, -1, true);
    drawBand(cx, cy, 8.6, 3.8, t1, f, 1, true);

    // 外側へ弾け飛ぶ小さな砂粒
    for (let i = 0; i < 8; i++) {
      const p = ((f + i * 6) % 24) / 24;
      const ang = (i * 0.785) + (f / N) * Math.PI * 2;
      const rad = 6.4 + p * 3.6;
      const sx = Math.round(11.5 + Math.cos(ang) * rad);
      const sy = Math.round(11.5 + Math.sin(ang) * rad * 0.85);
      if (sx < 2 || sx > 21 || sy < 2 || sy > 21) continue;
      dot(sx, sy, p < 0.78 ? (i % 2 === 0 ? "#e8aa38" : "#c47d24") : "#f7d46c");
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
return sand_whirl_shield_fx_8bit;
},
function(){
const eye_chart_occluder_8bit = (() => {
  // 片目を隠す黒い視力検査遮眼子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#191524";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    B: "#242230",
    D: "#3a384a",
    M: "#58566e",
    H: "#8d93ad",
    h: "#c8d0e4",
    W: "#f5f8fc",
    L: "#cbd8e8",
    C: "#75b6e0",
    c: "#4585b5",
    G: "#8e9eb3"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // お玉型の遮眼円盤
  const head = [
    "..MMMMMM..",
    ".MhhDDDDM.",
    "MhHDBBBBDM",
    "MHDDBBBBBD",
    "MDBBBBBBBD",
    "MDBBBBBBBD",
    "MDBBBBBBBD",
    ".DBBBBBBDD",
    "..DBBBBDD.",
    "...DDDDD.."
  ];

  function scene(f) {
    // 視力検査で左右へすっと傾く動き
    const ph = (f / N) * Math.PI * 2;
    const tilt = Math.sin(ph);
    const hxShift = Math.round(tilt * 2.1);
    const hyShift = Math.abs(hxShift) >= 2 ? 1 : 0;

    // 地面の小さな影
    for (let x = 9; x <= 14; x++) dot(x, 21, x >= 10 && x <= 13 ? "#4c465c" : "#787085");

    // 細長い白い柄（下端の基準点 x=11, y=20 から頭部へ補間）
    const topX = 11 + hxShift;
    const topY = 12 + hyShift;
    const botX = 11;
    const botY = 20;
    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / (botY - topY);
      const sx = Math.round(topX + (botX - topX) * t);
      let lc = "#f5f8fc", rc = "#cbd8e8";
      if (y === topY || y === topY + 1) {
        lc = "#8d93ad"; rc = "#58566e";
      } else if (y === 16) {
        lc = "#75b6e0"; rc = "#4585b5";
      } else if (y === 17) {
        lc = "#4585b5"; rc = "#32648f";
      } else if (y === botY) {
        lc = "#cbd8e8"; rc = "#8e9eb3";
      }
      px(sx, y, lc);
      px(sx + 1, y, rc);
    }

    // 黒い円盤ヘッド
    art(7 + hxShift, 3 + hyShift, head, pal);

    // つややかな左上のカーブ光沢（角度に合わせてキラリと移動）
    const shineShift = tilt > 0.35 ? 1 : 0;
    px(9 + hxShift + shineShift, 5 + hyShift, "#f5f8fc");
    px(8 + hxShift + shineShift, 6 + hyShift, "#c8d0e4");
    px(10 + hxShift + shineShift, 5 + hyShift, "#8d93ad");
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
return eye_chart_occluder_8bit;
},
function(){
const persimmon_smoothie_cup_8bit = (() => {
  // 鮮やかな柿色スムージーグラス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    G: "#50a838",
    g: "#2d7026",
    L: "#8cd652",
    O: "#f5761a",
    o: "#d45110",
    d: "#ab380c",
    Y: "#ffa938",
    y: "#ffd875",
    W: "#fffdf8",
    A: "#cfe6f5",
    a: "#9abbd1",
    T: "#6e3e22"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 横に広がる柿のヘタ葉飾りとくっきりした透明グラス＋右上の柿スライス
  const cup = [
    ".......T......YYY.",
    "....gGGGGGg..YOYoY",
    "...LGGgLgGGL.YOooY",
    "..AAWYYYYYWAA.YOY.",
    "..AOOYOYOOOOA..Y..",
    ".AWYOOOOOOOooA....",
    ".AWYOOOOOOOOoA....",
    ".AWOOOOOOOOOoA....",
    ".AWOOOOOOOOooA....",
    ".AWOOOOOOOOooA....",
    ".AWOOOOOOOoodA....",
    ".AaOOOOOOooddA....",
    "..AaOOOOoodda.....",
    "...AaOOoodda......",
    "....AWWWWWa.......",
    "...aAAAAAAAa......",
    "...aWWAAAAaa......"
  ];

  function scene(f) {
    art(4, 4, cup, pal);

    // 地面影
    for (let x = 7; x <= 16; x++) dot(x, 21, x >= 8 && x <= 15 ? "#5a4854" : "#806e78");

    // 表面がぷるんと揺れる艶ハイライト
    const wob = Math.round(Math.sin((f / N) * Math.PI * 4) * 0.7);
    const waveX = 10 + wob;
    px(waveX, 7, "#ffd875");
    px(waveX + 1, 7, "#fffdf8");
    px(waveX + 2, 7, "#ffa938");
    if (wob > 0) {
      px(8, 8, "#ffa938");
      px(14, 8, "#d45110");
    } else if (wob < 0) {
      px(8, 8, "#d45110");
      px(14, 8, "#ffa938");
    }

    // グラス側面の艶の移動
    const glint = f % 24;
    if (glint < 10) {
      px(6, 10, "#fffdf8");
      px(6, 11, "#fffdf8");
      px(6, 12, "#cfe6f5");
    } else if (glint < 16) {
      px(6, 11, "#fffdf8");
      px(6, 12, "#fffdf8");
      px(7, 9, "#ffd875");
    } else {
      px(6, 9, "#fffdf8");
      px(6, 10, "#fffdf8");
      px(15, 11, "#ffd875");
    }

    // ヘタの葉のわずかな揺らぎ
    if (f % 24 >= 12) {
      px(7, 6, "#8cd652");
      px(15, 6, "#2d7026");
    }

    // きらりと光る艶ドット
    if (f % 48 >= 10 && f % 48 <= 14) {
      dot(19, 3, "#f5a623");
    }
    if (f % 48 >= 32 && f % 48 <= 36) {
      dot(4, 10, "#f7c860");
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
return persimmon_smoothie_cup_8bit;
},
function(){
const alpine_cowbell_pasture_8bit = (() => {
  // 雪峰を望む緑の高原牧場風景　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    b: "#3e8ce0",
    s: "#66b2f5",
    c: "#a3d6ff",
    W: "#ffffff",
    w: "#dceaf7",
    M: "#8aa2ba",
    m: "#5e768f",
    T: "#2d6e42",
    t: "#1e4d30",
    G: "#6cc74c",
    g: "#4aa638",
    d: "#2f7d2c",
    L: "#9ce364"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 角丸のビネット風景（18x18、枠1pxで20x20=83%）
  const base = [
    ".bbbbbbbbbbbbbbbb.",
    "bbbbWWbbbbbbWWWbbb",
    "ssswwwwsssswwwwwss",
    "ssssssssssssssWWss",
    "ccccccWccccccWWMcc",
    "cccccWWMccccWWMMcc",
    "ccWccWWMMccWWMMMcc",
    "cWWMWWWWMMMWWWMMMc",
    "WWMMMMWWMMMMWWMMMm",
    "TTtTTtTTTTtTTtTTtT",
    "tTTtTTtTTtTTtTTtTt",
    "LLLLLLLLGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGg",
    "GGGGGGGGGGGGGGGGgg",
    "gGGGGGGGGGGGGGGggg",
    "gGGGGGGGGGGGGGGggg",
    "dggggggggggggggddd",
    ".dddddddddddddddd."
  ];

  function hillShade(x, y, cloudX) {
    const dx = x - cloudX;
    const inShadow = dx >= -2 && dx <= 2 && (y - 14) + Math.abs(dx) * 0.45 < 6;
    if (!inShadow) return null;
    const cur = g[y * S + x];
    if (cur === "#9ce364") return "#6cc74c";
    if (cur === "#6cc74c") return "#4aa638";
    if (cur === "#4aa638") return "#2f7d2c";
    if (cur === "#cf935c") return "#a66c3c";
    if (cur === "#a66c3c") return "#704422";
    return null;
  }

  function scene(f) {
    art(3, 3, base, pal);

    // 雲がゆっくり右へ移動
    const cd = Math.floor(f / 12) % 4;
    px(7 + cd, 4, "#ffffff");
    px(8 + cd, 4, "#ffffff");
    px(8 + cd, 5, "#dceaf7");

    // 遠くの雪峰にきめ細かな光沢
    if (f % 24 < 12) {
      px(10, 7, "#ffffff");
      px(15, 8, "#ffffff");
    }

    // 手前の木柵（緑の丘の中にきれいに収め、下端は草原のままにする）
    for (let x = 4; x <= 19; x++) {
      const isPost = (x === 5 || x === 9 || x === 13 || x === 17);
      if (isPost) {
        px(x, 14, "#cf935c");
        px(x, 15, "#a66c3c");
        px(x, 16, "#a66c3c");
        px(x, 17, "#704422");
      } else {
        px(x, 15, "#cf935c");
        px(x, 16, "#704422");
      }
    }

    // 白い雲の影が丘の上をゆっくり流れる
    const cloudX = 3 + ((f / N) * 18);
    for (let y = 14; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const sc = hillShade(x, y, cloudX);
        if (sc) g[y * S + x] = sc;
      }
    }

    // 手前の草原に小さくゆらぐ野花ドット
    const sway = (f % 16) < 8 ? 0 : 1;
    px(6 + sway, 19, "#fff2a8");
    px(11, 19, "#ffffff");
    px(16 - sway, 19, "#fff2a8");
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
return alpine_cowbell_pasture_8bit;
},
function(){
const tin_shadow_candle_cone_8bit = (() => {
  // 星穴から光が漏れるブリキの傘　12fps・48コマ
  const S = 24, N = 48;
  const K = "#15192e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    L: "#4e6da6",
    B: "#2d4478",
    N: "#1c2b52",
    D: "#121a36",
    G: "#ffd452",
    g: "#d49524",
    d: "#8f5916",
    Y: "#fff2a8",
    W: "#ffffff",
    O: "#f59d2a"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 上に真鍮リング、下縁は細く光が漏れる深い紺色の円錐カバー
  const cone = [
    ".......GGG......",
    "......Gg.gG.....",
    ".......GGG......",
    "......LLBBD.....",
    "......LBBNN.....",
    ".....LBBNNND....",
    ".....LBBNNND....",
    "....LLBBNNNND...",
    "....LBBBNNNND...",
    "...LLBBBNNNNND..",
    "...LBBBBNNNNND..",
    "..LLBBBBNNNNNND.",
    "..LBBBBBNNNNNND.",
    ".LLBBBBBNNNNNNND",
    ".LBBBBBBNNNNNNND",
    "gGGGGGGGGGGGGGGg",
    ".dddggYYYYggddd.",
    "..DDDDggggDDDD.."
  ];

  const stars = [
    [11, 7, 0], [10, 10, 8], [13, 10, 16], [9, 13, 24],
    [12, 13, 4], [15, 13, 30], [8, 16, 12], [11, 16, 36], [14, 16, 20]
  ];

  function scene(f) {
    art(4, 3, cone, pal);

    // 地面の温かな光反射
    for (let x = 7; x <= 16; x++) {
      dot(x, 21, x >= 9 && x <= 14 ? "#d49524" : "#805418");
    }

    // 星穴の奥から温かな黄色の光がぱちぱち瞬く
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, off] = stars[i];
      const t = (f + off) % 24;
      const c = t < 5 ? "#ffffff" : t < 12 ? "#fff2a8" : t < 19 ? "#ffd452" : "#f59d2a";
      px(sx, sy, c);
      if (t < 6 && i % 2 === 0 && sy <= 15) {
        px(sx, sy - 1, "#f59d2a");
      }
    }

    // 下縁スリットから漏れる蝋燭の揺らぎ
    const glow = f % 12 < 6;
    px(10, 19, glow ? "#ffffff" : "#fff2a8");
    px(11, 19, glow ? "#fff2a8" : "#ffd452");
    px(12, 19, glow ? "#ffd452" : "#fff2a8");
    px(13, 19, glow ? "#fff2a8" : "#ffffff");

    // 周囲の微細な瞬き
    if (f % 16 < 6) {
      dot(3, 11, "#f5be36");
      dot(20, 14, "#ffd452");
    } else if (f % 16 >= 8 && f % 16 < 13) {
      dot(4, 16, "#f5a623");
      dot(19, 9, "#ffd452");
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
return tin_shadow_candle_cone_8bit;
},
function(){
const wooden_shoe_carousel_8bit = (() => {
  // 回転する木製の丸い靴飾り台　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1916";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    L: "#e8b474",
    M: "#c28246",
    D: "#8a5228",
    d: "#5c3318",
    H: "#f5d098"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawDisc(cy, rx, ry) {
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = 11 - rx; x <= 12 + rx; x++) {
        const dx = (x - 11.5) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          px(x, y, y < cy ? "#e8b474" : y === cy ? "#c28246" : "#8a5228");
        }
      }
    }
    for (let x = 11 - rx + 1; x <= 12 + rx - 1; x++) {
      px(x, cy + ry + 1, "#5c3318");
    }
  }

  function drawShoe(x, y, mainCol, shadeCol, faceRight) {
    if (x < 4 || x > 19) return;
    const dir = faceRight ? 1 : -1;
    px(x, y, mainCol);
    px(x + dir, y, shadeCol);
    px(x, y + 1, "#fff8ed");
    px(x + dir, y + 1, mainCol);
    if (x + dir * 2 >= 4 && x + dir * 2 <= 19) px(x + dir * 2, y + 1, shadeCol);
  }

  const topColors = [
    ["#4a8ce8", "#2758a8"],
    ["#e85258", "#a82a34"],
    ["#4ab864", "#287a3c"],
    ["#f2b838", "#b87a1c"]
  ];
  const botColors = [
    ["#8b5ce0", "#58349c"],
    ["#d9783e", "#8f441e"],
    ["#4ec2d6", "#25788f"],
    ["#e86ca8", "#9c386e"]
  ];

  function scene(f) {
    // 地面の影
    for (let x = 6; x <= 17; x++) dot(x, 21, x >= 8 && x <= 15 ? "#4a322e" : "#705650");

    // ベース台座
    art(8, 19, ["MMMMMMMM", "dDDDDDDd"], pal);

    // 中心支柱（下段）
    art(10, 11, ["LMD", "LMD", "LMD", "LMD", "LMD", "LMD", "LMD", "LMD"], pal);

    // 下段円盤（時計回り）
    drawDisc(16, 7, 2);
    const aBot = (f / N) * Math.PI * 2;
    const botItems = [];
    for (let i = 0; i < 4; i++) {
      const a = aBot + i * (Math.PI / 2);
      botItems.push({ a, x: Math.round(11.5 + Math.cos(a) * 5.0), d: Math.sin(a), col: botColors[i] });
    }
    botItems.sort((p, q) => p.d - q.d);
    for (const it of botItems) {
      if (it.d > -0.25) {
        drawShoe(it.x, it.d > 0.35 ? 15 : 14, it.col[0], it.col[1], Math.cos(it.a) >= 0);
      }
    }

    // 支柱の上部と頂点ノブ
    art(10, 3, ["HML", "LMD", "LMD", "LMD", "LMD", "LMD", "LMD", "LMD"], pal);
    px(11, 2, "#f5d098");

    // 上段円盤（反時計回り）
    drawDisc(10, 6, 2);
    const aTop = -(f / N) * Math.PI * 2;
    const topItems = [];
    for (let i = 0; i < 4; i++) {
      const a = aTop + i * (Math.PI / 2) + 0.4;
      topItems.push({ a, x: Math.round(11.5 + Math.cos(a) * 4.2), d: Math.sin(a), col: topColors[i] });
    }
    topItems.sort((p, q) => p.d - q.d);
    for (const it of topItems) {
      if (it.d > -0.2) {
        drawShoe(it.x, it.d > 0.35 ? 9 : 8, it.col[0], it.col[1], Math.cos(it.a) >= 0);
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
return wooden_shoe_carousel_8bit;
},
function(){
const sun_brim_gardening_hat_8bit = (() => {
  // 首日除け布付きの園芸帽子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    H: "#fff0cc",
    B: "#e8cb92",
    M: "#c9a468",
    D: "#99733f",
    G: "#62a86b",
    g: "#3f7a4b",
    L: "#9ce0f5",
    C: "#5ab0d6",
    c: "#357da6",
    d: "#245678"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const hat = [
    "........HHBB......",
    "......HHBBBBM.....",
    ".....HBBBBBMMD....",
    "....HBBBBBBMMMD...",
    "....GggggGGGggD...",
    "...BBBGGGGggGGMD..",
    ".HHBBBBMMBBBBMMMD.",
    "HHBBMMDDDDDDMMBMM.",
    ".BMMMDDDDDDDDMMM..",
    "..DDMDDDDDDDDDD..."
  ];

  function scene(f) {
    // そよ風に吹かれてふわりとたなびく水色の首カバー布
    const ph = (f / N) * Math.PI * 2;
    for (let row = 0; row < 10; row++) {
      const wave = Math.sin(ph - row * 0.45) * (0.4 + row * 0.14);
      const sx = 6 + Math.round(wave) - (row > 6 ? 1 : 0);
      const sy = 10 + row;
      const w = 6 + (row >= 5 ? 1 : 0);
      for (let i = 0; i < w; i++) {
        let c = "#5ab0d6";
        if (row === 0 || row === 1) c = "#357da6";
        else if (i === 0) c = "#357da6";
        else if (i === 1 && row < 8) c = "#9ce0f5";
        else if (i === w - 1) c = "#245678";
        else if (row === 8 || row === 9) c = i % 2 === 0 ? "#9ce0f5" : "#357da6";
        px(sx + i, sy, c);
      }
    }

    // 柔らかなベージュの広いツバとセージグリーンのリボン
    art(3, 4, hat, pal);

    // 麦わらの編み目ハイライト
    px(11, 5, "#fff0cc");
    px(12, 6, "#fff0cc");
    px(9, 10, "#fff0cc");
    px(14, 10, "#e8cb92");

    // そよ風の小さな線ドット（中明度シアン）
    if (f % 24 < 6) {
      dot(3, 14, "#7cc8e8");
      dot(2, 16, "#a8e0f5");
    } else if (f % 24 >= 12 && f % 24 < 18) {
      dot(3, 17, "#7cc8e8");
      dot(2, 12, "#a8e0f5");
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
return sun_brim_gardening_hat_8bit;
},
function(){
const coral_seahorse_drake_8bit = (() => {
  // 珊瑚の角を持つ小さな海竜の幼体　12fps・48コマ
  const S = 24, N = 48;
  const K = "#192038";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    R: "#ff6b52",
    r: "#d93d2b",
    d: "#9c241b",
    L: "#6fd4ff",
    B: "#298ee0",
    b: "#1a5ba8",
    N: "#153670",
    Y: "#ffe082",
    y: "#e0ad48",
    E: "#161b2e",
    W: "#ffffff",
    F: "#a6f0ff",
    f: "#54c2e6"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 16行にすっきり凝縮し、上下の余白をしっかり確保（occ約83%）
  const body = [
    "....R.R...RR..",
    "....RrR..RrrR.",
    "....LLLBBrr...",
    "..LLLBWLBb....",
    ".LLBBBEBBb....",
    ".LLBBBBBb.....",
    "....YBBBBF....",
    "...YBLBBBbFF..",
    "...YBLBBBbFF..",
    "...yBBLBBbF...",
    "...yBBBBBb....",
    "....yBBBBb....",
    "....BBb.bB....",
    "...BBbB..Bb...",
    "...NbBBBBNb...",
    "....NNNNNN...."
  ];

  function scene(f) {
    const bob = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.7);
    art(5, 4 + bob, body, pal);

    // ぱたぱた揺れる背びれ
    const finPhase = Math.floor(f / 4) % 2;
    if (finPhase === 0) {
      px(15, 11 + bob, "#a6f0ff");
      px(16, 12 + bob, "#54c2e6");
      px(15, 13 + bob, "#a6f0ff");
    } else {
      px(15, 12 + bob, "#54c2e6");
      px(16, 13 + bob, "#a6f0ff");
      px(15, 14 + bob, "#54c2e6");
    }

    // 珊瑚角の艶やかドット
    if (f % 24 < 12) {
      px(9, 4 + bob, "#ffd0b8");
      px(16, 4 + bob, "#ffd0b8");
    }

    // 口元から吹き出る水色の泡玉（y=3..9内に収めて高さ超過を防ぐ）
    const bubbles = [
      { start: 0, bx: 4 },
      { start: 16, bx: 3 },
      { start: 32, bx: 5 }
    ];
    for (let i = 0; i < bubbles.length; i++) {
      const t = (f + bubbles[i].start) % 48;
      if (t >= 30) continue;
      const p = t / 30;
      const by = Math.max(3, Math.round(8 + bob - p * 5.0));
      const bx = bubbles[i].bx + Math.round(Math.sin(p * Math.PI * 2) * 0.7);
      if (bx < 2) continue;
      dot(bx, by, "#3caae6");
      if (p > 0.25 && p < 0.75 && bx + 1 < 22) {
        dot(bx + 1, by, "#a6f0ff");
        if (by + 1 < 21) dot(bx, by + 1, "#70ccf2");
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
return coral_seahorse_drake_8bit;
},
function(){
const double_reed_oboe_case_8bit = (() => {
  // 赤い糸で巻かれたオーボエのリード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    L: "#fff5cf",
    C: "#e8d29c",
    c: "#c2a870",
    d: "#947a4c",
    R: "#f24c64",
    r: "#c92642",
    m: "#8f172e",
    T: "#e3b27d",
    t: "#bd834d",
    b: "#85522c",
    h: "#261515"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 先端の薄い二枚葦を少しだけ広げて本物らしく
  const reed = [
    ".............LLL.",
    "...........LLCCCL",
    "..........LLCCCcd",
    ".........LLCCCcd.",
    ".........LLCCcd..",
    "........LLCCcd...",
    "........RRCcd....",
    ".......RRrRm.....",
    "......RRrRm......",
    ".....RRrRm.......",
    "....TTtrm........",
    "...TTttb.........",
    "..TTttb..........",
    ".TTttb...........",
    "Thtbb............",
    "Thhb.............",
    ".bb.............."
  ];

  function scene(f) {
    const vib = (f % 4 === 0) ? -1 : 0;
    const tipBuzz = (f % 6 < 3);

    art(4, 4, reed, pal);

    // 赤い糸の巻き光沢
    if (tipBuzz) {
      px(11, 10, "#ff8ca0");
      px(10, 11, "#f24c64");
    } else {
      px(10, 11, "#ff8ca0");
      px(9, 12, "#f24c64");
    }

    // 先端の薄い葦の振動ハイライト
    if (vib === -1) {
      px(18, 4, "#fff5cf");
      px(19, 5, "#e8d29c");
      px(17, 5, "#c2a870");
    } else {
      px(18, 5, "#ffffff");
      px(17, 6, "#fff5cf");
    }

    // 澄んだ音のきらめき（金＆シアン）
    const sp = f % 24;
    if (sp < 6) {
      dot(20, 3, "#f5be36");
      dot(15, 2, "#7cc8e8");
    } else if (sp >= 8 && sp < 14) {
      dot(21, 5, "#ffd452");
      dot(14, 3, "#9ce0f5");
    } else if (sp >= 16 && sp < 22) {
      dot(19, 2, "#f5be36");
      dot(21, 7, "#7cc8e8");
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
return double_reed_oboe_case_8bit;
},
function(){
const regal_blue_tang_fish_8bit = (() => {
  // 鮮やかな青と黄のナンヨウハギ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14182e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    L: "#4ea8ff",
    B: "#1864e0",
    D: "#0f3c9e",
    P: "#1c1b29",
    p: "#2e2c42",
    Y: "#ffe02e",
    y: "#f5a818",
    W: "#ffffff",
    C: "#75d4ff",
    E: "#12131f"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, p) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, p[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const fishBody = [
    "....PPPPPPPP..",
    "..PPBBBBBBPP..",
    ".PLBPPPPPBLBP.",
    "LLWLPBBBPPBBP.",
    "LLBEPBBBBPBBP.",
    "LBBBPBBBBBPBP.",
    "LBBBBPPPPPBBP.",
    ".DBBBBBBBBBYP.",
    ".DBBBBBBBBDYY.",
    "..DDBBBBBDDy..",
    "...PPPPPPPP..."
  ];

  function scene(f) {
    // 滑らかに泳ぐ上下の浮遊
    const bob = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.8);
    const fx = 4;
    const fy = 6 + bob;

    // 尾びれ（ひらひら軽快に振る）
    const sw = Math.sin((f / N) * Math.PI * 8);
    const ty = fy + 2 + (sw > 0.45 ? -1 : sw < -0.45 ? 1 : 0);
    const tail = sw > 0.35 ? [
      "..YY",
      ".YYy",
      "YYYy",
      "YYy.",
      ".y.."
    ] : sw < -0.35 ? [
      ".y..",
      "YYy.",
      "YYYy",
      ".YYy",
      "..YY"
    ] : [
      "..YY",
      ".YYy",
      "YYYy",
      ".YYy",
      "..YY"
    ];
    art(fx + 13, ty, tail, pal);

    // ナンヨウハギ本体（コバルトブルー＋パレットマークの黒帯）
    art(fx, fy, fishBody, pal);

    // 小さな黄色の胸びれがぱたぱた揺れる
    const pec = Math.floor(f / 4) % 2;
    px(fx + 5, fy + 6 + pec, "#ffe02e");
    px(fx + 6, fy + 6 + pec, "#f5a818");

    // 目の輝き
    px(fx + 2, fy + 3, "#ffffff");

    // 口元の小さな泡玉（白背景でもくっきり）
    for (let i = 0; i < 2; i++) {
      const t = (f + i * 24) % 48;
      if (t >= 28) continue;
      const p = t / 28;
      const bx = 2 + (i === 1 ? 1 : 0);
      const by = Math.round(fy + 3 - p * 5);
      if (by < 1) continue;
      dot(bx, by, "#3caae6");
      if (p < 0.6 && bx + 1 < 22) dot(bx + 1, by, "#a6f0ff");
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
return regal_blue_tang_fish_8bit;
}
]);
