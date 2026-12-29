window.pixelBatch("7031-8bit",[
function(){
const woven_burlap_roll_8bit = (() => {
  // 素朴な茶色の麻布ロール素材　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1c12";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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

  const pal = {
    h: "#ebcc94",
    l: "#d4a668",
    m: "#b58246",
    s: "#8c5c2e",
    d: "#5e3b1b",
    k: "#382110",
    t: "#f5e3be",
    b: "#784c24"
  };

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const flapShift = Math.round(Math.sin(t) * 0.6);

    // 麻布ロール本体（左の渦巻き断面をよりくっきり！）
    art(3, 6, [
      "..lllhhhlhhlhhlhl.",
      ".lthlhlmltlmltlmlm",
      "lsmhllmlmlmlmlmlml",
      "lsdkdlmslmslmslmsl",
      "lshlkmmtmmtmmtmmtm",
      "lsdkdmmbsmbmsmbmsm",
      "lsmhdsmsmsmsmsmsms",
      "ldsmssssssstssssss",
      ".dsdsddddddddddddd",
      "..dddddddddddddddd"
    ], pal);

    // 麻ひもの縛り2本
    for (let y = 6; y <= 14; y++) {
      px(10, y, y < 9 ? pal.t : y < 12 ? pal.h : pal.s);
      px(16, y, y < 9 ? pal.t : y < 12 ? pal.h : pal.s);
    }
    px(10, 15, pal.d);
    px(16, 15, pal.d);

    // 左端の渦巻き強調（明暗のぐるぐる）
    dot(5, 8, pal.t);
    dot(6, 8, pal.h);
    dot(4, 9, pal.h);
    dot(5, 9, pal.k);
    dot(6, 9, pal.k);
    dot(5, 10, pal.k);
    dot(6, 10, pal.l);
    dot(4, 11, pal.d);
    dot(5, 11, pal.k);
    dot(6, 11, pal.d);

    // 少し垂れ下がって揺れる巻き端とフリンジ
    const fy = 16;
    for (let x = 5; x <= 19; x++) {
      const wave = ((x + Math.floor(f / 8)) % 4 === 0) ? 1 : 0;
      const col = (x % 2 === 0) ? pal.l : pal.m;
      if (x >= 5 && x <= 18) px(x, fy, col);
      if (x % 2 === 1 && x >= 5 && x <= 19) {
        px(x + (x > 12 ? flapShift : 0), fy + 1 + (wave & 1), (x % 4 === 1) ? pal.h : pal.s);
      }
    }

    // 織りの上を静かに流れる暖かな光沢
    const glint = Math.floor((f % 48) / 3);
    if (glint >= 1 && glint <= 11) {
      const gx = 8 + glint;
      if (gx >= 9 && gx <= 19 && gx !== 10 && gx !== 16) {
        dot(gx, 7, pal.t);
        dot(gx, 8, pal.h);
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
return woven_burlap_roll_8bit;
},
function(){
const frost_feather_quiver_8bit = (() => {
  // 雪羽根の矢が収まる青い矢筒　12fps・48コマ
  const S = 24, N = 48;
  const K = "#172136";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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

  const pal = {
    W: "#ffffff",
    f: "#dcefff",
    e: "#a6cef5",
    s: "#507eb8",
    q: "#2a4e82",
    L: "#73c9ff",
    b: "#3280db",
    d: "#1d4f9e",
    n: "#14316b",
    S: "#e8f5ff",
    m: "#8fb2d6"
  };

  function scene(f) {
    // 4本の真っ白な雪羽根矢をはっきり分離させた青い矢筒
    art(4, 3, [
      ".........WW..WW.",
      "........WfWqWfWq",
      ".......WWqWfWqWf",
      "......WWfWqWfWfe",
      ".....WfWqWfWqWfW",
      "......SSSSqWfWe.",
      ".....SmSSSefWe..",
      "....SLLLbbbSS...",
      "...LLbbWbbbS....",
      "...LbWbbWbbm....",
      "..LLbbWWbbdd....",
      "..LbWbbWbbdn....",
      ".LLbbbWbbddn....",
      ".Lbbbbbbbdd.....",
      ".SSSbbbbddn.....",
      "SSmmSSSddn......",
      "Lbbbbbddn.......",
      ".dnnnnn........."
    ], pal);

    // 4本の矢羽根の軸＆分割影で一枚一枚くっきり見せる
    dot(13, 5, pal.s);
    dot(12, 6, pal.q);
    dot(15, 5, pal.s);
    dot(14, 6, pal.q);
    dot(17, 6, pal.s);
    dot(16, 7, pal.q);
    dot(18, 7, pal.s);

    // 銀の雪紋金具の煌めき
    const g1 = f % 24;
    if (g1 >= 4 && g1 <= 10) {
      dot(10, 12, pal.W);
      dot(9, 13, pal.S);
      dot(11, 13, pal.S);
      dot(10, 14, pal.S);
    }

    // 矢羽根の周囲をふわりと舞う冷気粒
    const specks = [
      { bx: 18, by: 4, phase: 0, dx: 1, dy: -2 },
      { bx: 11, by: 5, phase: 16, dx: -1, dy: -2 },
      { bx: 19, by: 10, phase: 32, dx: 1, dy: -3 },
      { bx: 8, by: 8, phase: 24, dx: -2, dy: -2 }
    ];
    for (const sp of specks) {
      const k = ((f + sp.phase) % 48) / 48;
      if (k > 0.72) continue;
      const u = k / 0.72;
      const x = Math.round(sp.bx + sp.dx * u);
      const y = Math.round(sp.by + sp.dy * u);
      if (x >= 2 && x <= 21 && y >= 2 && y <= 21) {
        dot(x, y, u < 0.35 ? "#ffffff" : "#b8f2ff");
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
return frost_feather_quiver_8bit;
},
function(){
const origami_jumping_frog_8bit = (() => {
  // ぴょんと跳ねる折り紙カエル　12fps・29コマ
  const S = 24, N = 29;
  const K = "#193012";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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

  const pal = {
    L: "#e4ffa1",
    h: "#a4eb52",
    m: "#66c734",
    d: "#3d9424",
    s: "#235c16",
    e: "#193012"
  };

  // 折り目がはっきりした右向き折り紙カエル（背中三角・Z字後ろ脚・前脚）
  const frogIdle = [
    "...........LLLhh..",
    ".........LLhhhhem.",
    ".......LLhhLhhmhm.",
    "......mhhmmLmmmdd.",
    "...mm.mmhmdmm.hhm.",
    "..mhmmdmmdd...dmm.",
    ".mhmmd.dds.....mm.",
    "mhmdd..dd......ss.",
    "mmddsssss.........",
    ".sss..ss.........."
  ];

  // 後ろ脚をぐっと折りたたんで溜め
  const frogCrouch = [
    "...........LLLhhh.",
    ".........LLhhhhem.",
    ".......LLhhLhhmhm.",
    "..mmm.mmhmmLmmmdd.",
    ".mhmmdmmhmmdm.hhm.",
    "mhmmd.ddmdss..dmm.",
    "mmmdsssss......ss.",
    ".sss.............."
  ];

  // ぴょーんと宙へ伸びる跳躍ポーズ
  const frogJump = [
    "...........LLLhh..",
    ".........LLhhhhem.",
    ".......LLhhLhhmhm.",
    "......mhhmmLmmmdd.",
    "....mmhmdmmdd.hhm.",
    "...mmhmd.dds...mm.",
    "..mmdd.........s..",
    ".mmdd.............",
    "mmd...............",
    ".ss..............."
  ];

  function scene(f) {
    const p = f % N;
    let pose = frogIdle;
    let ox = 3;
    let oy = 8;

    if (p >= 4 && p <= 9) {
      pose = frogCrouch;
      ox = 3;
      oy = 11;
    } else if (p >= 10 && p <= 12) {
      pose = frogJump;
      ox = 3;
      oy = 7;
    } else if (p >= 13 && p <= 16) {
      pose = frogJump;
      ox = 3;
      oy = 4;
    } else if (p >= 17 && p <= 19) {
      pose = frogJump;
      ox = 3;
      oy = 7;
    } else if (p >= 20 && p <= 23) {
      pose = frogCrouch;
      ox = 3;
      oy = 11;
    }

    art(ox, oy, pose, pal);

    // 跳躍時のスピード線
    if (p >= 11 && p <= 16) {
      dot(3, oy + 12 < 21 ? oy + 12 : 20, "#dfff96");
      dot(6, oy + 13 < 21 ? oy + 13 : 20, "#a4eb52");
      dot(15, oy + 12 < 21 ? oy + 12 : 20, "#dfff96");
    }
    if (p >= 20 && p <= 22) {
      dot(2, 18, "#c2f279");
      dot(20, 18, "#c2f279");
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
return origami_jumping_frog_8bit;
},
function(){
const parry_timing_spark_ui_8bit = (() => {
  // ジャスト防御の交差盾剣UI　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1f152b";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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

  const pal = {
    S: "#e6f0fc",
    m: "#9eb4cf",
    k: "#657996",
    L: "#82ccff",
    b: "#3280e8",
    d: "#1d4eb0",
    G: "#ffe26e",
    g: "#d99826",
    r: "#945714",
    W: "#ffffff",
    Y: "#fff280",
    O: "#ffaa24"
  };

  function scene(f) {
    const p = f % N;
    // パリィ衝撃的反動（0コマ目がちょうど最大閃光）
    const recoil = (p <= 4 || p >= 21) ? -1 : 0;
    const swShift = (p <= 3 || p >= 22) ? 1 : 0;

    // 左の青い盾（銀縁つき・文字なし）
    art(3 + recoil, 6, [
      "...SSS...",
      ".SSbbbSS.",
      "SLLbbbdbS",
      "SLbbbbbdk",
      "SLbbbbbdk",
      "Sbbbbbbdk",
      ".Sbbbddk.",
      "..Sbbdk..",
      "...Sdk...",
      "....m...."
    ], pal);

    // 右上から左下へぶつかり合う銀の剣
    const sx = 10 + swShift;
    const sy = 5 - Math.max(0, swShift);
    art(sx, sy, [
      "........SS",
      ".......WSm",
      "......WSm.",
      ".....WSm..",
      "....WSm...",
      "...WSm....",
      "..WSm.....",
      ".GGm......",
      "rGgG......",
      "rr..G....."
    ], pal);

    // 交差点を狙ってぱちんと弾ける黄金の星火花
    const cx = 11, cy = 10;
    const big = p <= 4 || p >= 21;
    const mid = p >= 5 && p <= 11;
    const ray = big ? 6 : mid ? 4 : 2;

    // 核心の閃光
    dot(cx, cy, pal.W);
    dot(cx + 1, cy, pal.W);
    dot(cx, cy + 1, pal.Y);

    // 上下左右の鋭い星光ライン
    for (let k = 1; k <= ray; k++) {
      const col = k <= 2 ? pal.W : k <= 4 ? pal.Y : pal.O;
      if (cy - k >= 2) dot(cx, cy - k, col);
      if (cy + k <= 21) dot(cx, cy + k, col);
      if (cx - k >= 2) dot(cx - k, cy, col);
      if (cx + k <= 21) dot(cx + k, cy, col);
    }

    // 斜めの星火花
    if (big || mid) {
      const d = big ? 3 : 2;
      for (let k = 1; k <= d; k++) {
        const col = k === 1 ? pal.Y : pal.O;
        dot(cx - k, cy - k, col);
        dot(cx + k, cy - k, col);
        dot(cx - k, cy + k, col);
        dot(cx + k, cy + k, col);
      }
    }

    // 飛び散る小さな火花粒
    if (p >= 2 && p <= 15) {
      const dist = Math.floor((p - 1) / 3);
      if (cx - 2 - dist >= 2 && cy - 2 - dist >= 2) dot(cx - 2 - dist, cy - 2 - dist, pal.G);
      if (cx + 3 + dist <= 21 && cy + 2 + dist <= 21) dot(cx + 3 + dist, cy + 2 + dist, pal.O);
      if (cx + 2 + dist <= 21 && cy - 3 - dist >= 2) dot(cx + 2 + dist, cy - 3 - dist, pal.Y);
      if (cx - 3 - dist >= 2 && cy + 3 + dist <= 21) dot(cx - 3 - dist, cy + 3 + dist, pal.G);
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
return parry_timing_spark_ui_8bit;
},
function(){
const wax_seal_bead_jar_8bit = (() => {
  // 色とりどりの封蝋ワックス粒瓶　12fps・46コマ
  const S = 24, N = 46;
  const K = "#291a24";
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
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

  const pal = {
    C: "#edd09c",
    c: "#c78c52",
    o: "#945f2e",
    t: "#e0b878",
    W: "#ffffff",
    b: "#e8f5ff",
    s: "#bcd9ed",
    d: "#8aaec9",
    r: "#e6393f",
    R: "#8f1420",
    y: "#f7c93e",
    Y: "#b87e14",
    g: "#2eb866",
    G: "#146334",
    k: "#40262b"
  };

  // きらめく八角ワックス粒のハイライト位置
  const beads = [
    [8, 12, "#ff878b"],
    [11, 11, "#fff18c"],
    [14, 12, "#75f2a4"],
    [9, 14, "#fff18c"],
    [13, 14, "#ff878b"],
    [10, 16, "#75f2a4"],
    [14, 16, "#fff18c"],
    [12, 17, "#ff878b"]
  ];

  function scene(f) {
    const p = f % N;
    const tilt = p >= 8 && p <= 16 ? -1 : p >= 28 && p <= 36 ? 1 : 0;

    // コルク栓と麻ひもの首元
    art(9 + tilt, 3, [
      ".CCCCc",
      "CCCCco",
      "cccooo",
      "tttttt"
    ], pal);

    // 不透明ガラス瓶＋丸みのある赤・金・緑の八角ワックス粒（濃い粒陰影kでくっきり分離）
    art(5, 7, [
      "...Wbbbsss...",
      "..WbWWWWsbs..",
      ".WbWbbbbbssd.",
      "WbWbbggbRrrsd",
      "WbWryykGgrRds",
      "WbRryYkgGyyRs",
      "WbyykggkYyrds",
      "WbgGkrrykyYrs",
      "WbrkGRrygGygd",
      "WbgyYkrRgYysd",
      ".sRRyYggRRsd.",
      "..sddddddds..",
      "...sssssss..."
    ], pal);

    // ガラス瓶のくっきり不透明ハイライト
    dot(6, 10, pal.W);
    dot(6, 11, pal.W);
    dot(6, 12, pal.W);
    dot(7, 9, pal.W);
    dot(15, 9, pal.b);
    dot(16, 11, pal.b);

    // 順番にきらめくワックス粒の艶
    const idx = Math.floor((f / N) * beads.length) % beads.length;
    const idx2 = (idx + 4) % beads.length;
    const b1 = beads[idx];
    const b2 = beads[idx2];
    dot(b1[0], b1[1], "#ffffff");
    dot(b2[0], b2[1], b2[2]);

    if (tilt !== 0) {
      dot(11 + tilt, 7, pal.W);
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
return wax_seal_bead_jar_8bit;
},
function(){
const baker_wire_rack_shelf_8bit = (() => {
  // 鉄枠と木板のパン屋飾り棚　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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

  const rack = [
    "........ss........",
    "......isSSsi......",
    "....is.S..S.si....",
    "...IsIsIsIsIsIs...",
    "..Ii..I.ss.I..iI..",
    "..I.HHhhhhhhHH.I..",
    "..I.WWWWWWWWWW.I..",
    "..I.wwwwwwwwww.I..",
    "..Ii.dddddddd.iI..",
    "..I.HHhhhhhhHH.I..",
    ".Is.WWWWWWWWWW.sI.",
    ".Ii.wwwwwwwwww.iI.",
    ".I...dddddddd...I.",
    ".I..HHhhhhhhHH..I.",
    ".I..WWWWWWWWWW..I.",
    ".I..wwwwwwwwww..I.",
    "Ii...dddddddd...iI",
    "I.II..........II.I"
  ];
  const PAL = {
    I: "#3c3b54",
    i: "#65658a",
    s: "#9ea5cc",
    S: "#d5ddf5",
    W: "#eab46c",
    w: "#c47d3d",
    H: "#f7d494",
    h: "#ffe9bc",
    d: "#7a4424"
  };

  function scene(f) {
    art(3, 3, rack, PAL);
    for (const y of [9, 13, 17]) {
      px(7, y, "#b0682f");
      px(12, y, "#d99852");
      px(15, y, "#b0682f");
      px(8, y + 1, "#a6622c");
      px(14, y + 1, "#a6622c");
    }
    // 飾り唐草を走るきらめき
    const t = f % 24;
    if (t < 10) {
      const gx = 7 + t;
      const gy = 4 + Math.abs(Math.round((t - 4.5) * 0.45));
      if (gx >= 6 && gx <= 17) {
        dot(gx, gy, "#fff8d6");
        if (t === 4 || t === 5) {
          dot(gx, gy - 1, "#ffe57f");
          dot(gx + 1, gy, "#ffe57f");
        }
      }
    }
    const sp = f % 48;
    const drawSpark = (cx, cy, phase) => {
      if (phase < 3) {
        dot(cx, cy, "#fffef0");
      } else if (phase < 6) {
        dot(cx, cy, "#ffffff");
        dot(cx - 1, cy, "#ffe47a");
        dot(cx + 1, cy, "#ffe47a");
        dot(cx, cy - 1, "#ffe47a");
        dot(cx, cy + 1, "#ffe47a");
      } else if (phase < 9) {
        dot(cx, cy, "#fff1a8");
      }
    };
    if (sp >= 8 && sp < 17) drawSpark(11, 3, sp - 8);
    if (sp >= 28 && sp < 37) drawSpark(15, 5, sp - 28);
    for (let s = 0; s < 3; s++) {
      const shift = (f + s * 16) % 48;
      if (shift < 10) {
        const lx = 7 + shift;
        const ly = 9 + s * 4;
        if (lx <= 16) {
          dot(lx, ly, "#fff0c4");
          dot(lx, ly + 1, "#f7ca7b");
        }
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
return baker_wire_rack_shelf_8bit;
},
function(){
const singapore_kaya_toast_8bit = (() => {
  // 緑のジャムとバターのカヤトースト　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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

  const plate = [
    "...pppppppppppp...",
    ".ppWWWWWWWWWWWWpp.",
    "ppWWqWWWWWqWWWWWpp",
    ".pSSSSSSSSSSSSSSp.",
    "..ssssssssssssss.."
  ];
  const backToast = [
    "...CC...",
    "..CTtC..",
    ".CPPPtC.",
    "CPPPPTtC",
    "CJJBBBJC",
    "CjjbbbJC",
    "CCCCCCCC"
  ];
  const frontToast = [
    "....CC....",
    "...CTtC...",
    "..CPPPT...",
    ".CPPPPTt..",
    "CPPPTTtC..",
    "CJJJBBBJC.",
    "CjjjbbbJC.",
    "CTTTTTtC..",
    "CCCCCCCC.."
  ];
  const PAL = {
    p: "#d4e3ea",
    W: "#f7fcff",
    q: "#76b0a8",
    S: "#b4cbd6",
    s: "#819bad",
    C: "#8a461c",
    T: "#e39b42",
    t: "#b86b24",
    P: "#fff0c4",
    J: "#30b872",
    j: "#1a7a47",
    B: "#ffeb70",
    b: "#f0b428"
  };

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const m = (k - Math.floor(f / 4) + seed * 2 + 48) % 5;
      if (m >= 3) continue;
      const sx = x + (k >= 2 ? 1 : 0) + (seed === 1 ? -1 : 0);
      dot(sx, y - k, m === 1 ? "#f2f7ff" : "#98a6c4");
    }
  }

  function scene(f) {
    art(3, 15, plate, PAL);
    art(11, 8, backToast, PAL);
    art(4, 7, frontToast, PAL);
    // 手前トーストのパン耳の焼き色コントラスト
    px(5, 13, "#30b872"); px(6, 13, "#30b872"); px(7, 13, "#30b872");
    px(8, 13, "#ffeb70"); px(9, 13, "#ffeb70"); px(10, 13, "#fff8c4");
    px(11, 13, "#30b872");
    // 奥トーストのカヤ＆バターもはっきり見せる
    px(13, 13, "#30b872"); px(14, 13, "#ffeb70"); px(15, 13, "#ffeb70"); px(16, 13, "#30b872");
    // バターの艶の移動
    const sh = f % 24;
    if (sh < 6) {
      dot(8 + Math.floor(sh / 2), 13, "#ffffff");
    }
    if (sh >= 12 && sh < 18) {
      dot(14 + Math.floor((sh - 12) / 3), 13, "#ffffff");
    }
    // カヤジャム上端の小さな光点
    if (f >= 20 && f < 26) dot(6, 13, "#a8f5c5");
    if (f >= 32 && f < 38) dot(16, 13, "#a8f5c5");
    // 温かな湯気
    steamWisp(7, 6, 4, f, 0);
    steamWisp(12, 5, 4, f, 1);
    steamWisp(16, 6, 4, f, 2);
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
return singapore_kaya_toast_8bit;
},
function(){
const clockmaker_gable_shop_8bit = (() => {
  // 大きな歯車看板の時計修理店　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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

  const house = [
    "........RR........",
    "..mm...RrRR.......",
    "..cc..RRrrRR......",
    "..cc.RRrCCrRR.....",
    "..ccRRrCCCCrRR....",
    "..cRRrCCCCCCrRR...",
    ".RRrrCCCCCCCCrrRR.",
    "RRrrCCccccccCCrrRR",
    "RRrCCCCCCCCCCCCrRR",
    ".rCCddddddddddCCr.",
    "..CCCCCCCCCCCCCC..",
    "..CLLLLLC..ooo.C..",
    "..CLYLLLC.oOoooC..",
    "..CLLLLLC.oOoYoC..",
    "..CLLLLLC.oOoooC..",
    "..CCCCCCC.oOoooC..",
    "..BBBBBBBBBBBBBB..",
    "..bbbbbbbbbbbbbb.."
  ];
  const PAL = {
    R: "#cc352b",
    r: "#961e1d",
    m: "#8f98a8",
    c: "#c49a74",
    C: "#f6e5c3",
    d: "#d9b988",
    L: "#ffe26a",
    Y: "#fff7c2",
    o: "#754120",
    O: "#a15e32",
    B: "#8f8591",
    b: "#5c5363"
  };

  function drawGear(cx, cy, angle) {
    // 歯の輪郭と明るい黄金の歯車本体
    for (let i = 0; i < 6; i++) {
      const a = angle + i * (Math.PI * 2 / 6);
      const tx = cx + Math.round(Math.cos(a) * 2.9);
      const ty = cy + Math.round(Math.sin(a) * 2.9);
      dot(tx, ty, i % 2 === 0 ? "#ffe75c" : "#d9921c");
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist <= 2.35) {
          if (dx === 0 && dy === 0) dot(cx, cy, "#47251a");
          else if (dist < 1.2) dot(cx + dx, cy + dy, "#b86b16");
          else dot(cx + dx, cy + dy, dx + dy <= 0 ? "#ffea70" : "#e0991f");
        }
      }
    }
    const hx = cx + Math.round(Math.cos(angle) * 1.6);
    const hy = cy + Math.round(Math.sin(angle) * 1.6);
    dot(hx, hy, "#fffdf0");
  }

  function scene(f) {
    art(3, 3, house, PAL);
    px(11, 3, "#f06a52");
    px(10, 4, "#e65640");
    px(9, 5, "#e65640");
    px(8, 6, "#e65640");
    px(7, 14, "#6b3c1f");
    px(7, 15, "#6b3c1f");
    px(7, 16, "#6b3c1f");
    px(5, 15, "#6b3c1f");
    px(6, 15, "#6b3c1f");
    px(8, 15, "#6b3c1f");
    px(9, 15, "#6b3c1f");
    if (f % 24 < 12) dot(6, 14, "#fffbe0");
    else dot(8, 16, "#ffea91");
    const angle = (f / 16) * Math.PI * 2;
    drawGear(11, 9, angle);
    const sy = 3 - (Math.floor(f / 8) % 2);
    if (f % 16 < 12) dot(5, sy, "#d2dbe8");
    if (f % 16 >= 6) dot(6, 2, "#b1bccf");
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
return clockmaker_gable_shop_8bit;
},
function(){
const pendulum_lissajous_sand_8bit = (() => {
  // 八の字を描くリサージュ振り子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function line(x0, y0, x1, y1, c, usePost) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (usePost) dot(x, y, c);
      else px(x, y, c);
    }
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

  function scene(f) {
    // 砂盤（楕円の濃い紫砂地＋木の縁）
    for (let y = 13; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot((x - 11.5) / 8.5, (y - 16.5) / 3.7);
        if (d <= 1.0) {
          if (d > 0.80) px(x, y, y >= 17 ? "#7a4420" : "#b8743c");
          else px(x, y, "#2e2242");
        }
      }
    }
    // 木製の門型フレームと横棒
    for (let y = 4; y <= 14; y++) {
      px(4, y, "#99572a");
      px(5, y, "#cc8644");
      px(18, y, "#99572a");
      px(19, y, "#cc8644");
    }
    for (let x = 4; x <= 19; x++) {
      px(x, 4, "#e6a842");
      px(x, 5, "#9c5e22");
    }
    px(4, 3, "#ffd86b"); px(5, 3, "#e6a842");
    px(18, 3, "#ffd86b"); px(19, 3, "#e6a842");

    // 砂盤上のくっきり光る無限大（八の字）の軌跡
    const trailSteps = 48;
    for (let i = 0; i < trailSteps; i++) {
      const a = (i / trailSteps) * Math.PI * 2;
      const lx = Math.round(11.5 + Math.sin(a) * 5.6);
      const ly = Math.round(16.5 + Math.sin(2 * a) * 1.9);
      dot(lx, ly, "#7e8fd9");
    }
    const u = (f / N) * Math.PI * 2;
    for (let k = 12; k >= 1; k--) {
      const pu = u - k * 0.13;
      const tx = Math.round(11.5 + Math.sin(pu) * 5.6);
      const ty = Math.round(16.5 + Math.sin(2 * pu) * 1.9);
      dot(tx, ty, k <= 3 ? "#fff8b8" : k <= 7 ? "#ffbe3b" : "#b375e8");
    }
    // Y字の吊り紐と滑らかに揺れる赤い重り
    const wx = Math.round(11.5 + Math.sin(u) * 5.0);
    const wy = Math.round(13.0 + Math.sin(2 * u) * 1.4);
    const kx = Math.round(11.5 + Math.sin(u) * 1.4);
    const ky = 8;
    line(5, 5, kx, ky, "#f5d47a", true);
    line(18, 5, kx, ky, "#f5d47a", true);
    line(kx, ky, wx, wy - 1, "#fff2bd", true);
    dot(kx, ky, "#ffd45c");
    dot(wx, wy - 1, "#991f2a");
    dot(wx - 1, wy, "#991f2a");
    dot(wx + 1, wy, "#991f2a");
    dot(wx, wy + 1, "#991f2a");
    dot(wx, wy, "#e62e3d");
    dot(wx, wy - 1, "#ff9ca8");
    const gx = Math.round(11.5 + Math.sin(u) * 5.6);
    const gy = Math.round(16.5 + Math.sin(2 * u) * 1.9);
    dot(gx, gy, "#ffffff");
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
return pendulum_lissajous_sand_8bit;
},
function(){
const marionette_carver_elder_8bit = (() => {
  // 木偶の顔を彫る優しい人形職人　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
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

  const elder = [
    "...HHHHHH...",
    "..HWhhhhWH..",
    ".HhhFFFFhhH.",
    ".HhFFFFFFhH.",
    "..hFrFFrFh..",
    "..HWWWWwwH..",
    "...hwwwwh...",
    ".SSAAAAAAss.",
    ".SSaLLLLaSS.",
    ".sSLLLLLLSs.",
    "..SLLLLLLs..",
    "..SlLLLLlS..",
    "..SLLllLLS..",
    "..SllllllS..",
    "..ppp..ppp..",
    "..bbb..bbb.."
  ];
  const PAL = {
    H: "#b4becf",
    W: "#ffffff",
    h: "#dde5f0",
    w: "#cdd6e4",
    F: "#f7c9a6",
    f: "#e8a87e",
    r: "#eb948c",
    S: "#f2ece1",
    s: "#cfc4b2",
    A: "#d1935a",
    a: "#945a2d",
    L: "#8f4e28",
    l: "#5e2f16",
    p: "#4c5069",
    b: "#3b231d"
  };

  function scene(f) {
    const wave = Math.sin((f / N) * Math.PI * 2);
    const bob = wave > 0.55 ? -1 : 0;
    const arm = Math.round(Math.sin((f / 24) * Math.PI * 2));
    art(6, 4 + bob, elder, PAL);
    // 優しい瞳と丸眼鏡のブリッジ（離して描く）
    dot(10, 7 + bob, "#2b1a22");
    dot(13, 7 + bob, "#2b1a22");
    dot(11, 7 + bob, "#f5d47a");
    dot(12, 7 + bob, "#f5d47a");
    if (f >= 20 && f <= 22) {
      dot(10, 7 + bob, "#e8a87e");
      dot(13, 7 + bob, "#e8a87e");
    }
    // 左手に持つ小さな木偶人形（はっきりした木肌と赤い服）
    const py = 10 + (arm > 0 ? -1 : 0);
    px(3, py, "#f2b87a");
    px(4, py, "#e09a52");
    px(3, py + 1, "#d98f46");
    px(4, py + 1, "#c47935");
    dot(3, py, "#3d2015");
    px(3, py + 2, "#e04038");
    px(4, py + 2, "#b52828");
    px(3, py + 3, "#c47e42");
    px(4, py + 3, "#a86432");
    px(2, py + 2 + (arm < 0 ? 1 : 0), "#f2b87a");
    px(6, 12 + bob, "#f2ece1");
    px(5, 12 + bob, "#f7c9a6");

    // 右手の銀色の彫刻刀
    const cy = 10 + (arm < 0 ? -1 : 0);
    px(18, 12 + bob, "#f7c9a6");
    px(19, cy + 1, "#8f5129");
    px(20, cy, "#9ab0c9");
    px(20, cy - 1, "#e6f0fa");
    if (f % 24 < 6) dot(20, cy - 1, "#ffffff");
    if (f % 24 >= 14 && f % 24 < 18) dot(19, cy - 1, "#d9ecff");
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
return marionette_carver_elder_8bit;
}
]);
