window.pixelBatch("6891-8bit",[
function(){
const amethyst_spell_wand_8bit = (() => {
  // 紫水晶を冠した白木の魔法杖 12fps・36コマ
  const S = 24, N = 36;
  const K = "#261829";
  const PK = "#45176e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const P = {
    b: "#786554", t: "#a69380", T: "#cfc0ad", w: "#ede3d4", W: "#fffaf2",
    g: "#5e3e14", o: "#a67322", G: "#e3b642", y: "#fff0a6",
    d: "#2e0d4d", v: "#5c1d8f", V: "#8e3bcc", l: "#be6bf0", L: "#e6b3ff", Z: "#ffffff"
  };

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c, oc);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const by = 3 + (Math.sin(ph) > 0.35 ? 0 : 1);

    // 白木の杖本体（左下から右上へ斜めにねじれた柄）
    art(3, by + 7, [
      "........WT.",
      ".......WTt.",
      "......wtb..",
      ".....WTt...",
      "....wtb....",
      "...WTt.....",
      "..wtb......",
      ".WTt.......",
      "WTb........",
      "lb........."
    ], P);
    // 杖首の金ワイヤー留め金具と添え爪
    art(11, by + 5, [
      ".W..",
      ".t.G",
      "yGo.",
      "og.."
    ], P);
    // 結晶を包む前面の白木爪
    px(15, by + 6, P.w); px(16, by + 6, P.W); px(14, by + 7, P.T);

    // 大きく輝く多面体の紫水晶クラスター
    art(12, by, [
      ".....LZ.",
      "..l.LZZv",
      ".lVLLVVv",
      ".VVLVvVd",
      "tVVVVvd.",
      "..vVVvd.",
      "....lVd."
    ], P, PK);

    // 水晶の表面を斜めに走る閃光
    const gl = ((f + 8) % N) / N;
    if (gl > 0.12 && gl < 0.70) {
      const gf = (gl - 0.12) / 0.58;
      const gx = 13 + Math.round(gf * 4);
      const gy = by + 4 - Math.round(gf * 3);
      px(gx, gy, P.Z, PK);
      px(gx + 1, gy, P.L, PK);
    }

    // 杖先から舞い上がる魔法の星つぶ
    const stars = [
      { ox: 19, oy: 2, off: 0, dx: 0, dy: -0.5, c: P.Z },
      { ox: 12, oy: 2, off: 9, dx: -1, dy: -0.2, c: P.L },
      { ox: 20, oy: 6, off: 18, dx: 0, dy: -1, c: P.L },
      { ox: 15, oy: 2, off: 27, dx: 0, dy: 0, c: P.Z }
    ];
    for (const s of stars) {
      const a = (f + s.off) % N;
      if (a < 18) {
        const sx = Math.round(s.ox + (a / 18) * s.dx);
        const sy = Math.round(s.oy + (a < 9 ? 1 : 0) + (a / 18) * s.dy);
        px(sx, Math.max(2, sy), a > 4 && a < 13 ? P.Z : s.c, PK);
      }
    }
    // 左下の柄尻の紫宝石をひと粒きらめかせる
    px(3, by + 16, P.l, PK);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return amethyst_spell_wand_8bit;
},
function(){
const ripe_fig_cut_half_8bit = (() => {
  // 深紅の果肉が美しい割れイチジク 12fps・36コマ
  const S = 24, N = 36;
  const K = "#261224";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const P = {
    d: "#240e29", p: "#471c4f", P: "#70306e", m: "#9c528f", M: "#c988b8", w: "#f0cce6",
    i: "#ba9d82", I: "#e6d1ba", C: "#fff6e8",
    a: "#4d0a22", r: "#851536", R: "#bf2648", c: "#e64d5c", h: "#ff887d", H: "#ffd1c4",
    G: "#ffdc75", Y: "#fff5c2",
    e: "#163820", f: "#2b6330", F: "#4f9946", g: "#84c960", l: "#c2ed98",
    s: "#4a2d1b", t: "#784e2e", T: "#ad7a4d",
    Z: "#ffffff"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }

  function scene(f) {
    const sway = Math.sin((f / N) * Math.PI * 2) > 0.35 ? 1 : 0;

    // 後ろでそよぐ緑のイチジクの葉
    art(12 + sway, 3, [
      "...gF..",
      "..glFF.",
      ".gllFFf",
      "FglFFfe",
      "fFFfe.."
    ], P);

    // 左奥のまるごと熟れた紫イチジク
    art(3, 6, [
      "..Ts.....",
      "..ts.....",
      "..FMP....",
      ".wMmPP...",
      ".mMPPPp..",
      "wMmPPpp..",
      "mMPPPppd.",
      "MPPPpppd.",
      "PPPpppdd.",
      ".PPppdd..",
      "..pddd..."
    ], P);

    // 手前の主役・深紅の果肉と金の種が美しい割れイチジク
    art(9, 7, [
      "....Ts.....",
      "....ts.....",
      "...MPPp....",
      "...PICPp...",
      "..MICCRPp..",
      "..PCCGRRPp.",
      ".MICRGcRrp.",
      ".PCRcYcGrr.",
      "MCRcGcGaRr.",
      "PICcRhGRrr.",
      "PCrGcRcYrp.",
      ".iRrGRcrPp.",
      "..iRRRRpd..",
      "...iippd..."
    ], P);

    // 艶めく果肉を斜めに渡る光の筋
    const gl = (f + 6) % N;
    if (gl >= 4 && gl <= 16) {
      const s = Math.floor((gl - 4) / 2);
      const sx = 11 + s, sy = 16 - s;
      if (sx >= 11 && sx <= 17 && sy >= 11 && sy <= 17) {
        px(sx, sy, P.H);
        if (sx + 1 <= 17) px(sx + 1, sy, P.h);
      }
    }
    // 濡れた果肉と紫皮のハイライト
    px(12, 13, P.H);
    px(4, 11, P.w);
    if (gl >= 6 && gl <= 11) px(11, 12, P.Z);
    if (f >= 20 && f <= 26) px(5, 9, P.Z);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return ripe_fig_cut_half_8bit;
},
function(){
const forged_pruning_shears_8bit = (() => {
  // 赤い柄の頑丈な園芸剪定ばさみ 12fps・36コマ
  const S = 24, N = 36;
  const K = "#26141a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const P = {
    a: "#2d3645", s: "#58677a", S: "#8fa2b8", l: "#c7d6e6", L: "#f2f8ff", Z: "#ffffff",
    d: "#520e19", r: "#911a26", R: "#b8252b", C: "#dc3c3f", c: "#f26156", p: "#ffa69b",
    b: "#5e3812", o: "#a87020", G: "#e6b342", y: "#fff09e"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }

  // 開いた待機ポーズ
  const POSE_OPEN = [
    "..............lLZ.",
    ".............lLZa.",
    "............SLSa..",
    "...........SLsa...",
    "..........sLsa..Sa",
    ".........sSLl..SSa",
    ".........aGy...ssa",
    "........aGoG..ssa.",
    ".......pR.Gb.ssa..",
    "......pCR..ssaa...",
    ".....pCR.S..cR....",
    "....cCR.sS.cCRd...",
    "...cCR..Ss.cCRd...",
    "..CRd..s..cCRd....",
    ".CRd.....cRRd.....",
    ".Rd.....RRd......."
  ];
  // 半開きポーズ
  const POSE_MID = [
    "..............lLZ.",
    ".............lLZZa",
    "............SLSSa.",
    "...........SLSSa..",
    "..........sLSsa...",
    ".........sSLsa....",
    ".........aGyss....",
    "........aGoGa.....",
    ".......pR.Gb......",
    "......pCR.S.cR....",
    ".....pCR.sScCRd...",
    "....cCR..s.cCRd...",
    "...cCR....cCRd....",
    "..CRd....cRRd.....",
    ".CRd....cRRd......",
    ".Rd.....Rd........"
  ];
  // 閉じたチョキン！ポーズ
  const POSE_SHUT = [
    "...............lLZ",
    "..............lLZa",
    ".............SLSSa",
    "............SLSSa.",
    "...........sLSSa..",
    "..........sSLsa...",
    ".........aGySa....",
    "........aGoGa.....",
    ".......pR.Gb......",
    "......pCR..cR.....",
    ".....pCR..cCRd....",
    "....cCR..cCRd.....",
    "...cCR..cRRd......",
    "..CRd..cRRd.......",
    ".CRd..RRd.........",
    ".Rd...Rd.........."
  ];

  function scene(f) {
    let pose = POSE_OPEN;
    let snipFlash = false;
    let glint = -1;

    if (f >= 2 && f <= 4) pose = POSE_MID;
    else if (f === 5) { pose = POSE_SHUT; snipFlash = true; }
    else if (f >= 6 && f <= 8) pose = POSE_MID;
    else if (f >= 11 && f <= 14) pose = POSE_MID;
    else if (f === 15) { pose = POSE_SHUT; snipFlash = true; }
    else if (f >= 16 && f <= 19) { pose = POSE_MID; glint = (f - 16) / 4; }
    else if (f >= 20 && f <= 23) { pose = POSE_OPEN; glint = 0.5 + (f - 20) / 8; }

    art(3, 4, pose, P);

    // 刃を走る鋭い白い光沢
    if (glint >= 0) {
      const gx = 12 + Math.round(glint * 5);
      const gy = 9 - Math.round(glint * 4);
      px(gx, gy, P.Z);
      px(gx, gy - 1, P.L);
    }

    // チョキン！の瞬間の白い交差スパーク
    if (snipFlash) {
      px(19, 3, P.Z); px(20, 4, P.Z); px(18, 4, P.L); px(19, 5, P.L);
      px(19, 4, P.Z); px(20, 3, P.L);
    } else if (f <= 1 || f === 25) {
      px(19, 3, P.Z); px(18, 4, P.L);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return forged_pruning_shears_8bit;
},
function(){
const moss_stone_turtle_imp_8bit = (() => {
  // 背中に苔山を乗せた小岩亀魔物 12fps・36コマ
  const S = 24, N = 36;
  const K = "#221b26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const P = {
    k: "#32303c", s: "#595466", S: "#847e91", l: "#b0aab8", L: "#d8d3de",
    d: "#2d3d35", n: "#4c6655", N: "#74947a", h: "#a2bf9f",
    e: "#183d20", m: "#2e6b2e", M: "#549e3c", g: "#88cc56", G: "#c8f08c",
    w: "#bac9db", W: "#ebf2fa", Z: "#ffffff",
    o: "#d9921c", Y: "#ffdc54", r: "#d98b82", E: "#1a101c"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const step = Math.sin(ph);
    const bob = Math.abs(Math.sin(ph * 2)) > 0.65 ? -1 : 0;
    const sway = Math.round(Math.sin(ph - 0.8) * 0.9);
    const blink = f === 24 || f === 25;
    const cy = 11 + bob;

    // 苔山から伸びて揺れる茎と一輪の白い花
    const fx = 9 + sway;
    art(fx - 1, cy - 8, [
      ".ZW.",
      "WYWZ",
      ".wW."
    ], P);
    px(9 + Math.round(sway * 0.5), cy - 5, P.g);
    px(9, cy - 4, P.M);
    px(8 + Math.round(sway * 0.3), cy - 4, P.g);

    // 小さな尻尾
    px(3, cy + 5, P.N); px(4, cy + 6, P.d);

    // 苔のこんもり山を乗せた丸い石甲羅
    art(4, cy - 3, [
      "...GGgM...",
      ".GggMMmm..",
      "ggMMmMMme.",
      "lLMkSMmMMe",
      "LSkSSkSSsk",
      "LSsLLSSslk",
      "lLLLLLLlSk",
      "sSSssSSskk"
    ], P);
    px(5, cy + 1, P.M); px(5, cy + 2, P.m);

    // 甲羅につながった愛らしい右向きの顔
    art(14, cy + 1, [
      ".hNNNh",
      "nhNEEE",
      "NNrEEn",
      "nnddd."
    ], P);
    px(15, cy, P.h); px(16, cy, P.N); px(17, cy, P.N);
    if (blink) {
      px(16, cy + 2, P.E); px(17, cy + 2, P.E); px(18, cy + 2, P.E);
      px(16, cy + 1, P.N); px(17, cy + 1, P.N); px(18, cy + 1, P.N);
    } else {
      px(16, cy + 1, P.Z); px(17, cy + 1, P.E); px(18, cy + 1, P.n);
      px(16, cy + 2, P.E); px(17, cy + 2, P.Y);
    }
    px(15, cy + 3, P.r);
    px(17, cy + 3, P.d); px(18, cy + 3, P.d);

    // よちよち歩くぷっくり手前の足（甲羅のすぐ下に密着）
    const f1 = Math.round(step * 1.0);
    const f2 = -f1;
    art(5 + f1, 17 + (step > 0.5 ? -1 : 0), ["hNN", "nnL"], P);
    art(11 + f2, 17 + (step < -0.5 ? -1 : 0), ["hNN", "nnL"], P);

    // 花からふんわり漂うひと粒の花粉
    const pa = f % 18;
    if (pa < 12) {
      const py = Math.max(3, cy - 8 - Math.floor(pa / 4));
      const pxx = Math.min(20, fx + 3 + (pa > 5 ? 1 : 0));
      px(pxx, py, pa < 6 ? P.Y : P.Z);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return moss_stone_turtle_imp_8bit;
},
function(){
const bookshop_owl_keeper_8bit = (() => {
  // 丸眼鏡で本を抱える古書店主 12fps・36コマ
  const S = 24, N = 36;
  const K = "#26181f";
  const SK = "#6b4112";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const P = {
    d: "#9c634b", s: "#cc8d6e", f: "#ebb594", F: "#ffd9bd",
    h: "#453a36", H: "#6b5c55", a: "#96887f", A: "#c7bbb2",
    m: "#b5a793", M: "#dfd4c2", I: "#faf3e6",
    t: "#3d291a", T: "#5e4028", w: "#805b3b", W: "#a67c52",
    r: "#4a111c", R: "#821f2b", C: "#b83238", c: "#de5850",
    p: "#bfa784", P: "#e0cfb3", Q: "#f5ebd8",
    g: "#a6701b", G: "#f0bf3e", y: "#fff7b8", Z: "#ffffff",
    k: "#242029", b: "#3c3745", e: "#e89a8e",
    l: "#d4eef5"
  };

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c, oc);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const breath = Math.sin(ph) > 0.45 ? -1 : 0;
    const openAmt = 0.5 + 0.5 * Math.cos(ph);
    const blink = f === 18 || f === 19;
    const hy = 3 + breath;

    // 頭と銀茶の髪・優しい笑顔
    art(7, hy, [
      "..AAaaHH..",
      ".AaHHaHHh.",
      ".aFFffFFh.",
      ".fFFffFFs.",
      "sfFFffFFfs",
      "sfeFffFes.",
      ".sffddffs.",
      "..sffffs.."
    ], P);
    // くっきり丸い左右独立の金縁眼鏡（レンズの青白ツヤ＋黒い瞳！）
    // 左レンズ
    px(8, hy + 3, P.G); px(9, hy + 3, P.y); px(10, hy + 3, P.G);
    px(8, hy + 5, P.g); px(9, hy + 5, P.G); px(10, hy + 5, P.g);
    px(8, hy + 4, blink ? K : (f % 18 < 6 ? P.Z : P.l));
    px(9, hy + 4, blink ? K : K);
    px(10, hy + 4, P.l);
    // 眼鏡のブリッジ
    px(11, hy + 4, P.G);
    // 右レンズ
    px(12, hy + 3, P.G); px(13, hy + 3, P.y); px(14, hy + 3, P.G);
    px(12, hy + 5, P.g); px(13, hy + 5, P.G); px(14, hy + 5, P.g);
    px(12, hy + 4, blink ? K : (f % 18 < 6 ? P.Z : P.l));
    px(13, hy + 4, blink ? K : K);
    px(14, hy + 4, P.l);
    // ほっぺ＆優しい笑顔
    px(8, hy + 5, P.e); px(14, hy + 5, P.e);
    px(11, hy + 6, P.d); px(12, hy + 6, P.d);

    // 白襟シャツ・えんじの蝶ネクタイ・ツイードベスト
    art(6, 11 + breath, [
      ".MIcCRCMm.",
      "IMWTITWTMm",
      "IMTwTGTwMm",
      "mMWTTwTTmm"
    ], P);

    // 暗いズボン
    art(8, 18, [
      "kbbkbbkk",
      "kbbkbbkk"
    ], P);

    // 両手で抱える赤いハードカバーの本（表紙の赤枠と白い開いたページをハッキリ分ける）
    const wide = openAmt > 0.55;
    const by = 14 + (wide ? 0 : 1);
    if (wide) {
      art(5, by, [
        "cQQQQppQQQQc",
        "fCPPPppPPPCf",
        "CCCrpGGprCCC",
        ".rRRRRRRRRr."
      ], P);
      px(7, by + 1, P.p); px(8, by + 1, P.p);
      px(13, by + 1, P.p); px(14, by + 1, P.p);
      px(5, by + 1, P.F); px(16, by + 1, P.f);
    } else {
      art(7, by, [
        "cQQppQQc",
        "fCPppPCf",
        "CCRGGRCC",
        ".rRRRRr."
      ], P);
      px(7, by + 1, P.F); px(14, by + 1, P.f);
    }

    // 開いた本から立ち昇る小さな黄金の光つぶ
    if (openAmt > 0.25) {
      const motes = [[5, 0], [18, 9], [16, 18], [6, 27]];
      for (const [mx, off] of motes) {
        const a = (f + off) % N;
        if (a < 20) {
          const my = Math.max(4, 13 - Math.floor((a / 20) * 8));
          px(mx, my, a > 4 && a < 14 ? P.y : P.G, SK);
        }
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return bookshop_owl_keeper_8bit;
},
function(){
const check_circle_done_ui_8bit = (() => {
  // 鮮やかな緑の完了チェック丸UI 12fps・36コマ
  const S = 24, N = 36;
  const K = "#133320";
  const RK = "#8f5a14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const G = ["#0e4024", "#186e3b", "#28a653", "#4ed16d", "#8df096", "#d4ffd6"];
  const W = ["#b8ccd9", "#e1ecf5", "#ffffff"];
  const R = ["#e0a224", "#ffcf4a", "#fff08a", "#ffffff"];

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }

  const CHK = [
    [7, 12], [8, 13], [9, 14], [10, 15],
    [11, 14], [12, 13], [13, 12], [14, 11], [15, 10], [16, 9]
  ];

  function scene(f) {
    const cx = 11.5, cy = 11.5;
    let rad = 7.4;
    let prog = 1.0;
    let rayT = -1;
    let sweep = -1;

    if (f <= 7) {
      rayT = 0.25 + (f / 7) * 0.75;
      rad = f >= 1 && f <= 4 ? 7.8 : 7.4;
    } else if (f <= 14) {
      sweep = (f - 7) / 7;
    } else if (f <= 18) {
      rad = 7.1;
      prog = Math.max(0, 1 - (f - 14) / 4);
    } else if (f <= 30) {
      prog = (f - 18) / 12;
      rad = 7.2 + prog * 0.3;
    } else {
      const p = (f - 30) / 5;
      rad = 7.8;
      rayT = p * 0.25;
    }

    // つややかな立体グリーン丸バッジ
    for (let y = 4; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = (x - cx) / rad;
        const dy = (y - cy) / rad;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        const l = -0.45 * dx - 0.55 * dy + 0.5 * (1 - d * 0.6);
        let col;
        if (d > 0.79) {
          col = l > 0.4 ? G[4] : (l > 0.05 ? G[2] : (l > -0.25 ? G[1] : G[0]));
        } else {
          col = l > 0.72 ? G[4] : (l > 0.38 ? G[3] : (l > 0.0 ? G[2] : G[1]));
          if (dx < -0.15 && dy < -0.18 && d > 0.42 && d < 0.74 && dx + dy < -0.58) col = G[5];
          if (sweep >= 0) {
            const band = (dx + dy) - (-1.4 + sweep * 2.8);
            if (Math.abs(band) < 0.26) col = G[5];
          }
        }
        px(x, y, col, K);
      }
    }

    // 太くクッキリした白チェックマーク（濃い緑の影付き）
    const count = Math.round(prog * CHK.length);
    for (let i = 0; i < count; i++) {
      const [x, y] = CHK[i];
      px(x, y + 1, G[0], K);
      px(x + 1, y + 1, G[0], K);
    }
    for (let i = 0; i < count; i++) {
      const [x, y] = CHK[i];
      px(x, y, W[2], K);
      px(x, y - 1 >= 5 ? y - 1 : y, W[2], K);
      if (i === 3) {
        px(x + 1, y, W[1], K);
      } else if (i < 4) {
        px(x + 1, y, W[1], K);
      } else {
        px(x, y, i === count - 1 ? W[2] : W[1], K);
      }
    }

    // 四隅で弾ける黄金の祝福キラリ（枠内 3..20 厳守！）
    if (rayT >= 0 && rayT < 0.96) {
      const corners = [[4, 4], [19, 4], [4, 19], [19, 19]];
      for (const [rx, ry] of corners) {
        const shift = rayT > 0.45 ? 1 : 0;
        px(rx === 4 ? 4 - shift : 19 + shift, ry === 4 ? 4 - shift : 19 + shift, rayT < 0.5 ? R[3] : R[2], RK);
      }
      if (rayT < 0.55) {
        px(11, 3, R[2], RK);
        px(12, 20, R[1], RK);
        px(3, 12, R[2], RK);
        px(20, 11, R[1], RK);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return check_circle_done_ui_8bit;
},
function(){
const sugar_glider_glide_8bit = (() => {
  // 皮膜を広げて滑空するフクロモモンガ 12fps・36コマ
  const S = 24, N = 36;
  const K = "#26222e";
  const WK = "#5886ad";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const P = {
    d: "#4d5163", g: "#787f94", G: "#adb3c4", l: "#d8dce8", W: "#f6f7fa",
    c: "#9e8f87", C: "#cfc0b4", I: "#ede2d6",
    s: "#231e2b", S: "#3a3345",
    p: "#bf6978", P: "#ed9aa5", q: "#ffc9cf",
    E: "#14101a", w: "#d8eeff"
  };

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c, oc);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph) > 0.35 ? -1 : 0;
    const tailWave = Math.sin(ph) > 0 ? 0 : 1;
    const blink = f === 22 || f === 23;
    const oy = 4 + bob;

    // 左下に長くたなびく先黒のフサフサ尻尾
    art(3, oy + 11 + tailWave, [
      "....Gg",
      "..lGgd",
      ".GGgd.",
      "ssgd..",
      "ssd..."
    ], P);

    // 大きく広げた滑空皮膜・背中の黒スジ・丸い耳と可愛い顔
    art(5, oy, [
      "........gP....lP",
      "........GP....GP",
      "..P....lGlGGllG.",
      "..sGgg..GsSlGGGl",
      ".sGGglCsGlIWlsWl",
      ".sGGICIIsGlWEWEE",
      "dGGICIIlGIIlWEpW",
      ".dCIIClGICII.SS.",
      "..gCIIGdICCP....",
      "..Pgg..dP......."
    ], P);

    // 膜先のピンクの前足
    px(20, oy + 6 + (Math.sin(ph * 2) > 0 ? 0 : 1), P.P);

    // 大きなうるうる黒目とまばたき（スッキリ明るい灰白の顔！）
    if (blink) {
      px(15, oy + 5, P.E); px(16, oy + 5, P.E);
      px(18, oy + 5, P.E); px(19, oy + 5, P.E);
      px(16, oy + 4, P.l); px(18, oy + 4, P.l);
    } else {
      px(15, oy + 5, P.E); px(15, oy + 4, P.W); px(16, oy + 5, P.E);
      px(18, oy + 5, P.E); px(18, oy + 4, P.W); px(19, oy + 5, P.E);
    }
    px(17, oy + 6, P.P); // ボタン鼻

    // 滑空の勢いを示す水色の風スジ
    const wA = f % 18;
    if (wA < 10) {
      const wx = 19 - Math.floor(wA / 2);
      px(wx, 17, P.w, WK);
      if (wx - 1 >= 10) px(wx - 1, 18, P.w, WK);
    }
    const wB = (f + 9) % 18;
    if (wB < 9) {
      const wx = 10 - Math.floor(wB / 2);
      px(wx, 4, P.w, WK);
      if (wx - 1 >= 3) px(wx - 1, 5, P.w, WK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return sugar_glider_glide_8bit;
},
function(){
const flaky_almond_croissant_8bit = (() => {
  // 粉砂糖舞うアーモンドクロワッサン 12fps・36コマ
  const S = 24, N = 36;
  const K = "#361a0e";
  const SK = "#91a6bd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const P = {
    d: "#54240d", b: "#8c4215", o: "#c26b23", O: "#e69937", y: "#f7c865", Y: "#ffeba8",
    a: "#78451e", A: "#ba854d", m: "#e3bf8c", M: "#fff2d4",
    s: "#d9e3f0", Z: "#ffffff", G: "#ffea8f"
  };

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c, oc);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bounce = Math.sin(ph) > 0.35 ? -1 : 0;
    const by = 8 + bounce;

    // ふっくら三日月型のクロワッサンと焼きスライスアーモンド＆粉砂糖
    art(3, by, [
      "......YZZYMZY.....",
      "....yZMAMYyZMMy...",
      "...yOyyAAoOyyAAo..",
      "..oYOboOOZZOobOOo.",
      ".yOOMbOOYooYObOOMo",
      ".OYAbOOoOoOoObOAAb",
      "oYObOoobObbObobOYo",
      "OObbob.bddddb.bbOo",
      "Obd............dOb",
      "od..............do"
    ], P);

    // 舞い降りる純白の粉砂糖フレーク
    const flakes = [
      { ox: 6, off: 0 },
      { ox: 11, off: 7 },
      { ox: 16, off: 14 },
      { ox: 8, off: 21 },
      { ox: 14, off: 28 },
      { ox: 18, off: 32 }
    ];
    for (const fl of flakes) {
      const a = (f + fl.off) % N;
      if (a < 18) {
        const fy = 3 + Math.floor((a / 18) * 5);
        const fx = fl.ox + (a > 6 && a < 12 ? 1 : 0);
        px(fx, fy, a < 12 ? P.Z : P.s, SK);
      }
    }

    // こんがり黄金のきらめき
    if (f < 10 || (f >= 18 && f < 26)) {
      px(7, 4 + bounce, P.G, SK);
    }
    if (f >= 9 && f < 20) {
      px(17, 5 + bounce, P.G, SK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return flaky_almond_croissant_8bit;
},
function(){
const crossed_fingers_luck_8bit = (() => {
  // 幸運を祈るクロス指サイン 12fps・36コマ
  const S = 24, N = 36;
  const K = "#361a1d";
  const GK = "#6b400c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ok = [];

  const P = {
    d: "#70362c", s: "#a85942", m: "#d98664", f: "#f2b38c", F: "#ffdab8", W: "#fff0de",
    n: "#f0cbb6", N: "#fff7ed",
    c: "#193852", C: "#2c5e80", b: "#4f8db5", B: "#8ac4e6",
    g: "#cc8214", G: "#f5c238", y: "#ffed85", Z: "#ffffff"
  };

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
      const i = y * S + x;
      g[i] = c;
      ok[i] = oc || K;
    }
  }
  function art(x, y, rows, pal, oc) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c, oc);
      }
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph) > 0.35 ? -1 : 0;
    const oy = 4 + bob;

    // 中指が斜め左へはっきり重なるクロス指シルエット
    art(6, oy, [
      "......Nm...",
      "..N...ms...",
      ".WFd.dms...",
      ".mWFdfm....",
      "..dWFm.....",
      "...dWFm....",
      "....dWFmd..",
      "...fFmdFFd.",
      ".fFFWWfmdf.",
      ".mFFFFmsmd.",
      ".smmffmsd..",
      "..ssmmms..."
    ], P);
    art(8, oy + 12, [
      "BBbbCCc",
      "bCCCccc",
      ".bCCcc."
    ], P);

    // 交差した指の周りにきらめく幸運の金の星つぶ
    const stars = [
      { x: 4, y: 5, off: 0 },
      { x: 18, y: 4, off: 9 },
      { x: 5, y: 11, off: 18 },
      { x: 18, y: 10, off: 27 },
      { x: 11, y: 3, off: 13 }
    ];
    for (const s of stars) {
      const a = (f + s.off) % N;
      if (a < 20) {
        const sy = s.y + (a > 10 ? 0 : 1);
        const col = a >= 5 && a <= 12 ? P.Z : (a >= 2 && a <= 15 ? P.y : P.G);
        px(s.x, sy, col, GK);
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        const ni = g[i - 1] ? i - 1 : (g[i + 1] ? i + 1 : (g[i - S] ? i - S : (g[i + S] ? i + S : -1)));
        if (ni >= 0) out[i] = ok[ni] || K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ok = new Array(S * S).fill(K);
    scene(f);
    flush();
    return canvas;
  };
})();
return crossed_fingers_luck_8bit;
},
function(){
const wooden_pill_organizer_8bit = (() => {
  // 曜日ごとに分かれた木製ピルケース 12fps・36コマ
  const S = 24, N = 36;
  const K = "#30211c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const W = ["#593f2a", "#8c6846", "#ba946b", "#debe9c", "#f5e2c6", "#fff6e6"];
  const B = ["#664416", "#bd8a2d", "#f5d064"];
  const PILLS = [
    ["#8c1f2e", "#e04a57", "#ffa6aa"], // 日
    ["#9e5214", "#f09432", "#ffd496"], // 月
    ["#9e7912", "#f5cc38", "#fff2a6"], // 火
    ["#1c6e45", "#44bf74", "#a8f2be"], // 水
    ["#1d5a94", "#46a2eb", "#b5e6ff"], // 木
    ["#542d8c", "#9d65e3", "#dec2ff"], // 金
    ["#98adc2", "#dce8f2", "#ffffff"]  // 土
  ];
  const SHINE = "#ffffff";
  const SOFT = "#d8f0ff";

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const lidH = 4 + (Math.cos(ph) > 0.25 ? 1 : 0);
    const trayY = 10;
    const lidTop = trayY - lidH;

    // 後ろへ開いた丸みのある白木のフタ
    for (let y = lidTop; y < trayY; y++) {
      const inset = y === lidTop ? 1 : 0;
      for (let x = 3 + inset; x <= 20 - inset; x++) {
        let col = W[2];
        if (y === lidTop) col = W[4];
        else if (y === trayY - 1) col = W[0];
        else if (x === 3 + inset || x === 20 - inset) col = W[3];
        else if ((x + y) % 5 === 0) col = W[1];
        else col = W[3];
        px(x, y, col);
      }
    }
    // 小さな真鍮ヒンジ左右
    px(6, trayY - 1, B[2]); px(7, trayY - 1, B[1]);
    px(16, trayY - 1, B[2]); px(17, trayY - 1, B[1]);

    // 7つの曜日スロット枠と色とりどりの錠剤・カプセル
    for (let y = trayY; y <= 14; y++) {
      for (let x = 3; x <= 20; x++) {
        if (y === trayY) px(x, y, W[5]);
        else if (y === 14) px(x, y, W[4]);
        else if (x === 3 || x === 20) px(x, y, W[3]);
        else px(x, y, y === trayY + 1 ? W[0] : W[1]);
      }
    }
    for (let d = 0; d < 7; d++) {
      const sx = 5 + d * 2;
      const pc = PILLS[d];
      const tall = d % 2 === 1;
      px(sx, 11, tall ? pc[2] : pc[1]);
      px(sx + 1, 11, tall ? pc[1] : pc[0]);
      px(sx, 12, pc[2]);
      px(sx + 1, 12, pc[1]);
      px(sx, 13, pc[1]);
      px(sx + 1, 13, pc[0]);
      // 上端ツヤひと粒
      px(sx, tall ? 11 : 12, SHINE);
    }

    // 前面の木壁と曜日カラー印・中央の真鍮留め具
    for (let y = 15; y <= 19; y++) {
      const inset = y === 19 ? 1 : 0;
      for (let x = 3 + inset; x <= 20 - inset; x++) {
        let col = W[3];
        if (y === 15) col = W[5];
        else if (y === 19) col = W[0];
        else if (y === 18) col = W[1];
        else if (x < 8) col = W[4];
        else if (x > 16) col = W[2];
        px(x, y, col);
      }
    }
    for (let d = 0; d < 7; d++) {
      px(5 + d * 2, 16, PILLS[d][1]);
      px(5 + d * 2, 17, PILLS[d][0]);
    }
    px(11, 15, B[2]); px(12, 15, B[1]);

    // 斜めに走る清潔な白シャインスイープ
    const sweep = ((f + 4) % N) / N;
    if (sweep > 0.12 && sweep < 0.78) {
      const cx = 2 + ((sweep - 0.12) / 0.66) * 20;
      for (let y = lidTop; y <= 18; y++) {
        for (let x = 4; x <= 19; x++) {
          if (!g[y * S + x]) continue;
          const dist = Math.abs((x + (y - 12) * 0.6) - cx);
          if (dist < 0.9) px(x, y, dist < 0.45 ? SHINE : SOFT);
        }
      }
    }

    // フタの内側や上にキラリと光る清潔スパークル（外形を凸凹させない位置）
    if (f < 9 || (f >= 20 && f <= 27)) px(18, lidTop + 1, SHINE);
    if (f >= 8 && f <= 16) px(6, lidTop + 1, SOFT);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return wooden_pill_organizer_8bit;
}
]);
