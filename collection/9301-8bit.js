window.pixelBatch("9301-8bit",[
function(){
const cloth_polo_shirt_8bit = (() => {
  // 青いポロシャツ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#14192e";
  const PAL = {
    L: "#82ccff",
    b: "#4ea8f5",
    B: "#2570d4",
    D: "#18479c",
    S: "#103170",
    W: "#fffaf0"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(x + i, y + j, PAL[ch]);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const body = [
    ".....LLSSSSLL.....",
    "...bbLLLSSLLLbb...",
    "..bLbbBLbbLBbbDD..",
    ".bbLbbBSWBSBbbDDD.",
    ".bbbbbBSbBSBbbDDD.",
    "bbbBBbBSWBSBbbDBDD",
    "BBBSbbBSSSSBbbDSDD",
    "DSSDbbBBBBBBbbDSSD",
    "....bLbbbbBBbbD...",
    "....bbbbbbBBBDD...",
    "....bbbbBBBBDDD...",
    "....bbbbBBBBDDD...",
    "....bbBBBBBBDDD...",
    "....bBBBBBBDDDD...",
    "....BBBBBBDDDDD...",
    "....DDDDSSDDDDD..."
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.sin(a);
    const breeze = Math.sin(a * 2 + 0.5);
    const ox = 3;
    const oy = 4;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      let dx = 0;
      if (j >= 12) dx = Math.round(sway * 0.85);
      else if (j >= 9) dx = Math.round(sway * 0.45);
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let lx = i + dx;
        let ly = j;
        if (j <= 1 && (i === 5 || i === 6 || i === 11 || i === 12)) {
          if (breeze > 0.55) ly -= 0;
        }
        if (j >= 6 && j <= 7 && (i <= 2 || i >= 15)) {
          lx += Math.round(sway * 0.35);
          if (breeze > 0.5 && (i <= 1 || i >= 16)) ly -= 1;
        }
        px(ox + lx, oy + ly, PAL[ch]);
      }
    }

    // 襟のわずかな揺れと光沢
    if (breeze > 0.35) {
      px(ox + 6, oy + 1, "#c4e8ff");
      px(ox + 11, oy + 1, "#c4e8ff");
    } else if (breeze < -0.35) {
      px(ox + 5, oy + 2, "#82ccff");
    }

    // 裾のスリット風アクセント
    const hemShift = Math.round(sway * 0.85);
    px(ox + 4 + hemShift, oy + 15, PAL.S);
    px(ox + 13 + hemShift, oy + 15, PAL.S);

    // 胸を斜めに走る淡い光の筋
    const sh = f % 36;
    if (sh < 14) {
      for (let j = 2; j < 13; j++) {
        const sx = ox + 3 + sh - Math.floor(j * 0.6);
        if (sx >= ox + 4 && sx <= ox + 13 && sx !== ox + 8 && sx !== ox + 9) {
          const idx = (oy + j) * S + sx;
          if (g[idx] === PAL.b || g[idx] === PAL.B) px(sx, oy + j, "#8fd1ff");
        }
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
return cloth_polo_shirt_8bit;
},
function(){
const cloth_pleated_skirt_8bit = (() => {
  // チェックのスカート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#191326";
  const PAL = {
    N: "#263a7a",
    d: "#16214d",
    R: "#d63140",
    r: "#f55862",
    c: "#91192a",
    G: "#f2c64b"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x < S - 3 && y < S - 2) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const rows = [
    "...NNNNNNNNNN...",
    "...GGRGGRRGGR...",
    "...dddddddddd...",
    "..NNRNRRNdNRNN..",
    "..NGRNRRNdNRGN..",
    "..NNRNRRcdNRdN..",
    ".rRNrNRRcdRNrNd.",
    ".rRNrNRRcdRNrNd.",
    ".GGRGGRRGdRGGGd.",
    ".rRNrNRRcdRNrNd.",
    "rRRNrNRRcdRNrNdc",
    "rRRNrNRRcdRNrNdc",
    "rRGGNNRRcdRRGGdc",
    "cRRNrNRRcdRNrNdc",
    "cRRNrNRRcdRNrNdc",
    "cccddRRccRRddccc"
  ];

  function scene(f) {
    const phase = (f / N) * Math.PI * 2;
    const ox = 4;
    const oy = 4;

    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const swayX = j >= 11 ? Math.round(Math.sin(phase - j * 0.22) * 0.9) :
                    j >= 7 ? Math.round(Math.sin(phase - j * 0.2) * 0.45) : 0;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let dy = 0;
        if (j === 15) {
          const w = Math.sin(phase * 2 - i * 0.65);
          if (w > 0.72) dy = -1;
        }
        px(ox + i + swayX, oy + j + dy, PAL[ch]);
      }
    }

    // プリーツ谷の控えめな光沢変化
    const gl = (f % 48);
    if (gl < 20) {
      const col = 2 + Math.floor((gl / 19) * 11);
      for (let j = 6; j <= 12; j++) {
        const sx = ox + col + (j >= 11 ? Math.round(Math.sin(phase - j * 0.22) * 0.9) : 0);
        if (g[(oy + j) * S + sx] === PAL.R) px(sx, oy + j, PAL.r);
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
return cloth_pleated_skirt_8bit;
},
function(){
const cloth_trench_coat_8bit = (() => {
  // ベージュのコート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#241714";
  const PAL = {
    L: "#f0d6b2",
    b: "#d9b484",
    m: "#b3875b",
    d: "#7d5535",
    c: "#4f311e",
    G: "#f2c44d"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const coat = [
    ".....LccccL.....",
    "...LLbbccbbLL...",
    "..LbLmbccbmLbL..",
    ".LbLmbbmmbbmLbm.",
    ".Lbmmbcbbcmmbbm.",
    ".Lbmbbmbbmbbmbm.",
    "Lbm.bbcbbcbb.mbm",
    "Lbm.mbbmmbbm.mbm",
    "dmd.mmGbbGmm.dmd",
    "ccc.bbbmmbbb.ccc",
    "...bbbmbbmbbb...",
    "...bbbmbcmbbb...",
    "...bbbmbbmbmm...",
    "..Lbbbmbbmbmmd..",
    "..Lbbbmbbmmbmd..",
    "..Lbbbmbdmbmmd..",
    "..bbbbmddmbbmd..",
    "..mmmm.dd.mmmm.."
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.sin(a);
    const ox = 4;
    const oy = 3;

    for (let j = 0; j < coat.length; j++) {
      const row = coat[j];
      const dx = j >= 14 ? Math.round(sway * 0.9) :
                 j >= 10 ? Math.round(sway * 0.45) : 0;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let lx = i + dx;
        if (j >= 8 && j <= 9 && (i <= 2 || i >= 13)) {
          lx += Math.round(sway * 0.3);
        }
        px(ox + lx, oy + j, PAL[ch]);
      }
    }

    // ウエストベルトと金バックル、揺れる垂れ端
    for (let i = 4; i <= 11; i++) {
      px(ox + i, oy + 8, i === 7 || i === 8 ? PAL.G : PAL.d);
      px(ox + i, oy + 9, PAL.m);
    }
    px(ox + 7, oy + 9, PAL.G);
    px(ox + 8, oy + 9, PAL.G);

    const t1 = Math.round(Math.sin(a - 0.7) * 0.95);
    const t2 = Math.round(Math.sin(a - 1.2) * 1.1);
    px(ox + 9, oy + 10, PAL.d);
    px(ox + 9 + t1, oy + 11, PAL.d);
    px(ox + 10 + t1, oy + 11, PAL.b);
    px(ox + 9 + t2, oy + 12, PAL.m);
    px(ox + 10 + t2, oy + 12, PAL.L);

    // 襟の小さな光沢変化
    if (Math.sin(a * 2) > 0.45) {
      px(ox + 4, oy + 1, "#fcebd0");
      px(ox + 3, oy + 2, "#fcebd0");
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
return cloth_trench_coat_8bit;
},
function(){
const cloth_pajamas_blue_8bit = (() => {
  // 水色のパジャマ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#19243d";
  const PAL = {
    L: "#d4efff",
    b: "#9bd2fa",
    m: "#6ca9de",
    d: "#487ab5",
    W: "#ffffff",
    Y: "#fff4b8"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const set = [
    ".....WWddWW.....",
    "...bbWLLLWbbb...",
    "..bLbLWbWbbmmm..",
    ".bLbbbmWbbbmmmd.",
    ".bbb.bLbmbb.dmd.",
    "Lbb..bbbbbm..dmd",
    "Lbm..bbbWbm..dmd",
    "WWW..bbbbbm..WWW",
    ".....bLLbmm.....",
    "....dWWWWWWd....",
    "....Lbmbmbmm....",
    "....Lbbmbbmd....",
    "....Lbmdmbmd....",
    "....bbmdmbmd....",
    "....bbm..bmd....",
    "....bbm..mmd....",
    "....Lbm..mmd....",
    "....WWW..WWW...."
  ];

  const stars = [
    [6, 3, 0],
    [10, 5, 12],
    [5, 12, 24],
    [10, 14, 36]
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.sin(a);
    const ox = 4;
    const oy = 3;

    for (let j = 0; j < set.length; j++) {
      const row = set[j];
      const dx = j >= 14 ? Math.round(Math.sin(a - 0.9) * 0.7) :
                 j >= 5 && j <= 7 ? 0 : 0;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let lx = i + dx;
        let ly = j;
        if (j >= 5 && j <= 7 && (i <= 2 || i >= 13)) {
          lx += Math.round(sway * (i <= 2 ? -0.6 : 0.6));
          if (j === 7 && Math.abs(sway) > 0.7) ly += sway > 0 ? 0 : 0;
        }
        px(ox + lx, oy + ly, PAL[ch]);
      }
    }

    // パジャマのズボンに濃い区切り線を入れて上下を明確に
    for (let i = 4; i <= 11; i++) {
      px(ox + i, oy + 9, i === 4 || i === 11 ? PAL.d : PAL.W);
    }

    // 小さな白い星柄がふわっと淡く光る
    for (const [sx, sy, off] of stars) {
      const tw = Math.sin(((f + off) / N) * Math.PI * 2 * 2);
      const col = tw > 0.55 ? PAL.Y : tw > -0.2 ? PAL.W : PAL.L;
      px(ox + sx, oy + sy, col);
    }

    // ふわりと浮かぶ小さな星きらめき
    const sp = (f % 48);
    if (sp >= 8 && sp <= 24) {
      const k = Math.sin(((sp - 8) / 16) * Math.PI);
      const sy = oy + 1 - Math.round(k * 1);
      px(ox + 1, sy, k > 0.6 ? PAL.Y : PAL.W);
    }
    if (sp >= 28 && sp <= 44) {
      const k = Math.sin(((sp - 28) / 16) * Math.PI);
      px(ox + 14, oy + 1 - Math.round(k * 1), k > 0.6 ? PAL.Y : PAL.W);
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
return cloth_pajamas_blue_8bit;
},
function(){
const cloth_swim_trunks_8bit = (() => {
  // 海パン水着　12fps・48コマ
  const S = 24, N = 48;
  const K = "#12203b";
  const PAL = {
    L: "#73e2ff",
    b: "#27b2ed",
    d: "#1475bd",
    s: "#0d4d8c",
    W: "#ffffff",
    c: "#c2f5ff",
    R: "#f03c47",
    r: "#ad1d2d"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x < S - 3 && y < S - 2) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const trunks = [
    ".LLLLbbbbbbdddd.",
    ".bLLbbbbbbbddsd.",
    ".Lbbbbbbbdbdddd.",
    ".Lbbbbbbbdbbbdd.",
    "LbbWWbbbbdbWWbdd",
    "LbWWcWbbdbWWcWdd",
    "LWWbbWWbdWWbbWdd",
    "Lbbbbbbbdbbbbddd",
    "Lbbbbbb..bbbbddd",
    "LbWWbbb..bWWbddd",
    "LWWcWW....WWcWdd",
    "dbbbWW....WWbbdd",
    "ddbbbb....bbbbdd",
    "ddssdd....ddssdd"
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const ox = 4;
    const oy = 5;

    for (let j = 0; j < trunks.length; j++) {
      const row = trunks[j];
      const dx = j >= 10 ? Math.round(Math.sin(a - j * 0.25) * 0.8) :
                 j >= 7 ? Math.round(Math.sin(a - j * 0.2) * 0.4) : 0;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let dy = 0;
        if (j === 13 && Math.sin(a * 2 - i * 0.55) > 0.72) dy = -1;
        px(ox + i + dx, oy + j + dy, PAL[ch]);
      }
    }

    // 潮風に揺れる赤い引き紐
    const lSwing = Math.round(Math.sin(a - 0.4) * 1.0);
    const rSwing = Math.round(Math.sin(a + 0.3) * 1.0);
    px(ox + 7, oy + 1, PAL.R);
    px(ox + 8, oy + 1, PAL.R);
    px(ox + 6, oy + 2, PAL.R);
    px(ox + 9, oy + 2, PAL.R);
    px(ox + 6 + lSwing, oy + 3, PAL.R);
    px(ox + 6 + lSwing, oy + 4, PAL.r);
    px(ox + 9 + rSwing, oy + 3, PAL.R);
    px(ox + 9 + rSwing, oy + 4, PAL.r);
    px(ox + 5 + Math.round(Math.sin(a - 0.8) * 1.1), oy + 5, PAL.R);
    px(ox + 9 + Math.round(Math.sin(a - 0.2) * 1.1), oy + 5, PAL.R);

    // 白波のきらめきが横切る
    const sp = Math.floor((f / 48) * 16);
    for (let j = 4; j <= 11; j++) {
      const sx = ox + ((sp + j) % 15);
      const idx = (oy + j) * S + sx;
      if (g[idx] === PAL.W) px(sx, oy + j, PAL.c);
    }
    const g2 = ox + ((sp + 5) % 14);
    if (g[(oy + 5) * S + g2] === PAL.W) px(g2, oy + 5, "#e8fcff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return cloth_swim_trunks_8bit;
},
function(){
const cloth_socks_striped_8bit = (() => {
  // 縞模様の靴下　12fps・32コマ
  const S = 24, N = 32;
  const K = "#1a162b";
  const PAL = {
    R: "#eb3d48",
    r: "#ad2232",
    W: "#fffdf7",
    w: "#cbd8eb",
    B: "#2d4c9c",
    b: "#1b2e66",
    Y: "#ffd954"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const sockRows = [
    "RRrRR...",
    "WWwWW...",
    "BBbBB...",
    "RRrRR...",
    "WWwWW...",
    "BBbBB...",
    "WWwWW...",
    "RRWWWR..",
    "rRRWWRR.",
    ".rRWWWRr",
    "..rRRRRr"
  ];

  function drawSock(ox, oy, toeLift) {
    for (let j = 0; j < sockRows.length; j++) {
      const row = sockRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let ly = j;
        if (i >= 5 && j >= 7) ly -= toeLift;
        px(ox + i, oy + ly, PAL[ch]);
      }
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const bounceL = Math.sin(a);
    const bounceR = Math.sin(a + Math.PI);
    const yL = 6 + (bounceL > 0.45 ? -1 : bounceL < -0.55 ? 1 : 0);
    const yR = 4 + (bounceR > 0.45 ? -1 : bounceR < -0.55 ? 1 : 0);
    const liftL = bounceL > 0.15 ? 1 : 0;
    const liftR = bounceR > 0.15 ? 1 : 0;

    drawSock(3, yL, liftL);
    drawSock(12, yR, liftR);

    if (bounceL > 0.72) {
      px(2, 4, PAL.Y);
      px(11, 15, PAL.W);
    }
    if (bounceR > 0.72) {
      px(20, 3, PAL.Y);
      px(20, 13, PAL.W);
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
return cloth_socks_striped_8bit;
},
function(){
const cloth_leather_loafers_8bit = (() => {
  // 茶色のローファー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d1212";
  const PAL = {
    L: "#d68549",
    b: "#9e532b",
    d: "#662f18",
    s: "#3d1e15",
    i: "#2b1612",
    W: "#fff5e2",
    c: "#f0c38f"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const shoeRows = [
    ".biiib..LL...",
    ".biibbbLLbb..",
    "bbbbdbLbLbbb.",
    "bbdbbbdbbbbLL",
    "dddddbdbbbbbb",
    "sss.sssssssss"
  ];

  function drawShoe(ox, oy, shinePos) {
    for (let j = 0; j < shoeRows.length; j++) {
      const row = shoeRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let col = PAL[ch];
        // つやつやしたハイライトが甲の上を滑る
        if ((ch === "L" || ch === "b") && j >= 1 && j <= 4 && i >= 6) {
          const dist = Math.abs((i - 6) + (j - 1) * 0.7 - shinePos);
          if (dist < 0.75) col = PAL.W;
          else if (dist < 1.55) col = PAL.c;
        }
        px(ox + i, oy + j, col);
      }
    }
    // サドルストラップの艶と境界
    px(ox + 7, oy + 2, PAL.d);
    px(ox + 7, oy + 3, PAL.d);
  }

  function scene(f) {
    const p1 = (f % 24) / 24 * 12 - 2;
    const p2 = ((f + 12) % 24) / 24 * 12 - 2;
    const bob = Math.sin((f / N) * Math.PI * 2) > 0.7 ? 0 : 0;

    // 奥のローファー（左上）
    drawShoe(3, 5 + bob, f < 26 ? p1 : -9);
    // 手前のローファー（右下）
    drawShoe(8, 12, f >= 18 ? p2 : -9);

    // 艶ピークの小さなきらめき
    if (f >= 10 && f <= 16) {
      px(13, 6, f === 13 ? PAL.W : PAL.c);
    }
    if (f >= 32 && f <= 39) {
      px(19, 13, f === 35 || f === 36 ? PAL.W : PAL.c);
      if (f === 35 || f === 36) px(18, 13, PAL.c);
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
return cloth_leather_loafers_8bit;
},
function(){
const cloth_blue_sandals_8bit = (() => {
  // 青いスポーツサンダル　12fps・36コマ
  const S = 24, N = 36;
  const K = "#141b36";
  const PAL = {
    L: "#52a3ff",
    B: "#2268e0",
    d: "#153d96",
    W: "#ffffff",
    s: "#b9cde8",
    m: "#5e78a3",
    A: "#7de6ff",
    g: "#e3fcff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function drop(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const sandalRows = [
    ".BB.LL.......",
    ".Bd.BBL......",
    ".Bd..dBB..LL.",
    ".BBmmBBm.BBL.",
    "WWWWWWWWWWWWW",
    ".sssssssssss."
  ];

  function drawSandal(ox, oy) {
    for (let j = 0; j < sandalRows.length; j++) {
      const row = sandalRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, PAL[ch]);
      }
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const h1 = Math.sin(a);
    const h2 = Math.sin(a + Math.PI);
    const dy1 = h1 > 0.55 ? -1 : h1 < -0.75 ? 1 : 0;
    const dy2 = h2 > 0.55 ? -1 : h2 < -0.75 ? 1 : 0;

    drawSandal(3, 5 + dy1);
    drawSandal(8, 13 + dy2);

    // ぽんと跳ねて光る小さな水滴（太い黒枠を付けず軽快に）
    const d1 = f % 18;
    if (d1 < 11) {
      const y = 4 - Math.round(Math.sin((d1 / 10) * Math.PI) * 2);
      const x = 17 + Math.floor(d1 / 6);
      drop(x, y, d1 < 5 ? PAL.g : PAL.A);
      drop(x, y + 1, PAL.B);
    }
    const d2 = (f + 9) % 18;
    if (d2 < 11) {
      const y = 14 - Math.round(Math.sin((d2 / 10) * Math.PI) * 2);
      const x = 5 - Math.floor(d2 / 6);
      drop(x, y, d2 < 5 ? PAL.g : PAL.A);
      drop(x, y + 1, PAL.B);
    }
    if (d1 >= 4 && d1 <= 8) drop(20, 10, PAL.A);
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
return cloth_blue_sandals_8bit;
},
function(){
const cloth_sun_hat_8bit = (() => {
  // 白い日よけ帽　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d263d";
  const PAL = {
    W: "#fffdf8",
    c: "#e6eef7",
    s: "#bdcce0",
    d: "#8498b8",
    L: "#75d2ff",
    B: "#2b95d9",
    b: "#1a62a3"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const hat = [
    "......WWWWcc......",
    "....WWWWWWccss....",
    "...WWWWWWWcccss...",
    "...WWWWWWWWccss...",
    "...WWWWWWWWccss...",
    "...LLLLBBBBbbLL...",
    "..cLLLLBBBBbLLLB..",
    ".ccWWWWWWWWccssdd.",
    "WccWWWWWWWWWWccssd",
    "WWccWWWWWWWWWccssd",
    ".WWccssWWWWccssdd.",
    "..ssddsssssssdd...",
    "....dddsssddd....."
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const ox = 3;
    const oy = 5;

    for (let j = 0; j < hat.length; j++) {
      const row = hat[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let lx = i;
        let ly = j;
        // 広いツバがそよ風にふわりと波打つ（穴が空かないよう外縁のみ）
        if (j === 8 || j === 9) {
          const w = Math.sin(a - i * 0.45);
          if ((i <= 1 || i >= 16) && w > 0.55) ly -= 1;
        }
        if (j === 10 && (i === 1 || i === 2) && Math.sin(a - i * 0.45) > 0.65) {
          px(ox + lx, oy + j, PAL.s);
        }
        px(ox + lx, oy + ly, PAL[ch]);
      }
    }

    // 右側の水色リボンの結び目と揺れる尾
    const tail = Math.round(Math.sin(a - 0.7) * 0.9);
    px(ox + 10, oy + 6, PAL.L);
    px(ox + 11, oy + 6, PAL.b);
    px(ox + 12, oy + 6, PAL.B);
    px(ox + 13, oy + 6, PAL.L);
    px(ox + 12, oy + 7, PAL.b);
    px(ox + 13 + tail, oy + 8, PAL.B);
    px(ox + 14 + tail, oy + 9, PAL.L);
    px(ox + 11 + Math.round(Math.sin(a - 1.1) * 0.7), oy + 8, PAL.B);

    // クラウンに優しい日光のきらめき
    if (Math.sin(a * 2) > 0.5) {
      px(ox + 7, oy + 1, "#ffffff");
      px(ox + 6, oy + 2, "#ffffff");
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
return cloth_sun_hat_8bit;
},
function(){
const cloth_apron_green_8bit = (() => {
  // 緑のエプロン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14261c";
  const PAL = {
    L: "#72db8e",
    G: "#3db568",
    d: "#227a48",
    s: "#175434",
    W: "#fffef7",
    c: "#bdd0db"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (
          (x > 0 && g[i - 1]) ||
          (x < S - 1 && g[i + 1]) ||
          (y > 0 && g[i - S]) ||
          (y < S - 1 && g[i + S])
        )) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const apron = [
    ".....WWWWW......",
    "....W.....W.....",
    "....c.....c.....",
    "....LGGGGGd.....",
    "....LGGGGGd.....",
    "...LLGGGGGGd....",
    "...LLGGGGGGdd...",
    "...LLGGGGGGdd...",
    "...LGGGGGGGGd...",
    "...LGGGGGGGGd...",
    "..LLGssssssGdd..",
    "..LLGsLGGLsGdd..",
    "..LLGsGGGGsGdd..",
    "..LLGsGGsGsGdd..",
    "..LLGssssssGdd..",
    "..LGGGGGGGGddd..",
    "..LGGGGGGGdddd..",
    "..ddGGGGGGdddd.."
  ];

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.sin(a);
    const ox = 4;
    const oy = 3;

    for (let j = 0; j < apron.length; j++) {
      const row = apron[j];
      const dx = j >= 14 ? Math.round(Math.sin(a - j * 0.2) * 0.85) :
                 j >= 10 ? Math.round(Math.sin(a - j * 0.18) * 0.45) : 0;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let ly = j;
        if (j === 17 && (i === 2 || i === 13) && Math.sin(a * 2 - i * 0.6) > 0.55) ly -= 1;
        px(ox + i + dx, oy + ly, PAL[ch]);
      }
    }

    // ウエストから軽やかに垂れる白い腰紐
    const lTip = Math.round(Math.sin(a - 0.5) * 0.9);
    const rTip = Math.round(Math.sin(a + 0.4) * 0.9);
    px(ox + 2, oy + 7, PAL.W);
    px(ox + 1, oy + 8, PAL.W);
    px(ox + 1, oy + 9, PAL.W);
    px(ox + 0 + (lTip > 0 ? 1 : 0), oy + 10, PAL.c);

    px(ox + 13, oy + 7, PAL.W);
    px(ox + 14, oy + 8, PAL.W);
    px(ox + 14, oy + 9, PAL.W);
    px(ox + 15 + (rTip < 0 ? -1 : 0), oy + 10, PAL.c);

    // 胸元へのやわらかな光
    if (sway > 0.35) {
      px(ox + 5, oy + 4, "#9ef0b2");
      px(ox + 4, oy + 5, "#9ef0b2");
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
return cloth_apron_green_8bit;
}
]);
