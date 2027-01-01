window.pixelBatch("9461-8bit",[
function(){
const mon_mud_slime_8bit = (() => {
  // 泥スライム 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e1312";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#c99469", m: "#a3704d", b: "#7a5036", d: "#543524",
    p: "#3d2419", e: "#1d110f", g: "#deb892", w: "#f5dcbe"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const bodyBase = [
    "....mmmmLLmmm.....",
    "...mLLLmmmmmmm....",
    "..mLLmmmbbmmmbm...",
    ".mLmmbbbbbbbbbbm..",
    ".mmbbbbbbbbbbbbb..",
    "mmbbbbbbbbbbbbbbd.",
    "mbbbbbbbbbbbbbbdd.",
    "mbbbbbbbbbbbbbbdd.",
    "mbbbbbbbbbbbbbbdd.",
    "mbbbbbbbbbbbbbbdd.",
    "dbbbdbbbbbdbbbbdd.",
    ".pddddddddddddppp.",
    "..pppppppppppppp.."
  ];
  const bodySquish = [
    "....mmmmLLmmmm....",
    "...mLLLmmmmmbbm...",
    "..mLLmmbbbbbbbbm..",
    ".mLmmbbbbbbbbbbbd.",
    ".mmbbbbbbbbbbbbbdd",
    "mmbbbbbbbbbbbbbbdd",
    "mbbbbbbbbbbbbbbbdd",
    "mbbbbbbbbbbbbbbbdd",
    "mbbbbbbbbbbbbbbbdd",
    "dbbbdbbbbbdbbbbbdd",
    "ppddddddddddddpppp",
    ".pppppppppppppppp."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const ph = Math.sin(f * Math.PI * 2 / 24);
    const squish = ph > 0.4;
    const by = squish ? 8 : 7;
    art(3, by, squish ? bodySquish : bodyBase);

    // 眠そうな半目と垂れ口（左右対称にくっきり）
    const ey = squish ? 13 : 12;
    const blink = f >= 25 && f <= 28;
    // 左目
    px(7, ey, P.d); px(8, ey, P.d); px(9, ey, P.d);
    if (!blink) {
      px(7, ey + 1, P.g); px(8, ey + 1, P.e); px(9, ey + 1, P.e);
    } else {
      px(7, ey + 1, P.d); px(8, ey + 1, P.d); px(9, ey + 1, P.d);
    }
    // 右目
    px(13, ey, P.d); px(14, ey, P.d); px(15, ey, P.d);
    if (!blink) {
      px(13, ey + 1, P.g); px(14, ey + 1, P.e); px(15, ey + 1, P.e);
    } else {
      px(13, ey + 1, P.d); px(14, ey + 1, P.d); px(15, ey + 1, P.d);
    }
    // 小さな垂れ口
    px(10, ey + 3, P.e); px(11, ey + 2, P.e); px(12, ey + 3, P.e);

    // 泡がぶくぶく膨らんで弾ける (頭頂左)
    const b1 = f % 24;
    if (b1 < 8) {
      px(7, by - 1, P.L); px(8, by - 1, P.m);
    } else if (b1 < 15) {
      px(6, by - 1, P.m); px(7, by - 1, P.L); px(8, by - 1, P.m);
      px(7, by - 2, P.w); px(8, by - 2, P.L);
    } else if (b1 < 19) {
      dot(6, by - 3, P.w); dot(9, by - 2, P.L);
    }
    // 頭頂右の泡
    const b2 = (f + 12) % 24;
    if (b2 < 7) {
      px(14, by - 1, P.m); px(15, by - 1, P.L);
    } else if (b2 < 14) {
      px(13, by - 1, P.m); px(14, by - 1, P.w); px(15, by - 1, P.L);
      px(14, by - 2, P.w);
    } else if (b2 < 18) {
      dot(16, by - 2, P.w); dot(13, by - 3, P.L);
    }

    flush();
    return canvas;
  };
})();
return mon_mud_slime_8bit;
},
function(){
const mon_armor_ghost_8bit = (() => {
  // さまよう甲冑 12fps・48コマ
  const S = 24, N = 48;
  const K = "#19132b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a6c5eb", W: "#ebf5ff", m: "#5f7ba8", d: "#384a70",
    G: "#f0b832", g: "#a86b1a", p: "#8f45eb", P: "#db99ff",
    v: "#4b1f8a", s: "#c4daf5"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const armor = [
    ".....mLLm.......",
    "....mLLLWm......",
    "...dmmGLGmd...W.",
    "...dvvvvvvd..sW.",
    "...dmvmvmvd..sW.",
    "....dmmmmmd..sW.",
    ".mLLm.gGg.mLLsW.",
    "mLLmmdmGmdmLmsW.",
    "mmddmLmmLmdmmsW.",
    "dm..mLGGmmd..gGg",
    "dm..gGGGGgg...p.",
    ".....dmmGmmd..p.",
    "....dmmd.dmmd..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const bob = Math.sin(f * Math.PI * 2 / 24) > 0.35 ? 0 : 1;
    const ay = 3 + bob;
    art(4, ay, armor);

    // 剣のきらめき
    if (f % 24 >= 4 && f % 24 <= 9) {
      dot(18, ay + 3, P.W);
      dot(19, ay + 2, P.W);
    }

    // 兜の奥で紫の光が瞬く
    const eyeGlow = Math.sin(f * Math.PI * 2 / 16) > 0;
    const ey = ay + 3;
    px(9, ey, eyeGlow ? P.W : P.P);
    px(10, ey, P.p);
    px(12, ey, P.p);
    px(13, ey, eyeGlow ? P.W : P.P);

    // 裾からゆらめく紫の霊気
    const wave = Math.sin(f * Math.PI * 2 / 12);
    const sy = ay + 13;
    const s1 = wave > 0.2 ? 0 : 1;
    const s2 = wave < -0.2 ? 0 : 1;
    px(8, sy + s1, P.p); px(9, sy, P.P);
    px(11, sy, P.p); px(12, sy + 1 - s2, P.v);
    px(14, sy, P.P); px(15, sy + s2, P.p);
    px(10, sy + 1 + s2, P.v); px(13, sy + 1 + s1, P.p);

    // 左肩に浮かぶ紫の霊火（独立した光粒で綺麗に表現）
    const wy = ay + 3 - Math.round((Math.sin(f * Math.PI * 2 / 24) + 1) * 0.8);
    dot(3, wy, P.P);
    dot(3, wy + 1, P.p);
    dot(2, wy - 1, f % 8 < 4 ? P.W : P.P);
    dot(20, ay + 11 + (bob ? 0 : 1), f % 12 < 6 ? P.P : P.p);

    flush();
    return canvas;
  };
})();
return mon_armor_ghost_8bit;
},
function(){
const mon_mini_yeti_8bit = (() => {
  // 子雪男 12fps・36コマ
  const S = 24, N = 36;
  const K = "#19233d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", f: "#e3eeff", s: "#a6bfe6", d: "#7a95c2",
    b: "#85ccff", B: "#4c9de0", h: "#e0c294", H: "#a67e4f",
    e: "#18223b", p: "#ff85a8", c: "#d8f2ff"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const body = [
    ".hH...WW...Hh.",
    "..hWWWWWWWWf..",
    ".WWfBBBBBBfWW.",
    ".WWBbbbbbbBWW.",
    "WWfBbebbbebWWf",
    "WWfBbpbbbpbWWf",
    "WWffbbbbbbffWW",
    "fWWfffWWfffWWs",
    "fWWWWWWWWWWfWs",
    ".fWWWWWWWWffss",
    ".sffWWWWffsss.",
    "..ssffffffss..",
    "...sB.ss.Bs...",
    "...BB....BB..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const jump = Math.sin(f * Math.PI * 2 / 18);
    const by = jump > 0.5 ? 5 : 6;
    const armUp = jump > 0.1;

    art(5, by, body);

    // 頭頂のもふ毛
    px(11, by - 1, P.W); px(12, by - 1, P.f);

    // 小さな口と頬の赤み
    px(11, by + 5, P.e); px(12, by + 5, P.e);

    // 元気に上下する両腕（20px以内に収める）
    const ay = by + (armUp ? 4 : 6);
    // 左腕
    px(3, ay, P.W); px(4, ay, P.W);
    px(3, ay + 1, P.f); px(4, ay + 1, P.s);
    if (!armUp) { px(3, ay + 2, P.b); px(4, ay + 2, P.B); }
    else { px(4, ay - 1, P.W); }
    // 右腕
    px(19, ay, P.W); px(20, ay, P.W);
    px(19, ay + 1, P.f); px(20, ay + 1, P.s);
    if (!armUp) { px(19, ay + 2, P.B); px(20, ay + 2, P.b); }
    else { px(19, ay - 1, P.W); }

    // 白い息をぷはっと吐く
    const br = f % 18;
    if (br >= 3 && br <= 7) {
      dot(14, by + 5, P.W); dot(15, by + 4, P.c);
    } else if (br >= 8 && br <= 12) {
      dot(15, by + 4, P.W); dot(16, by + 3, P.W); dot(16, by + 4, P.c);
      dot(17, by + 3, P.c);
    } else if (br >= 13 && br <= 16) {
      dot(17, by + 2, P.W); dot(18, by + 3, P.c); dot(16, by + 4, P.W);
    }

    flush();
    return canvas;
  };
})();
return mon_mini_yeti_8bit;
},
function(){
const mon_star_slime_8bit = (() => {
  // 星屑スライム 12fps・48コマ
  const S = 24, N = 48;
  const K = "#141638";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#8ab8ff", W: "#eef7ff", m: "#4c68d6", b: "#3244a8",
    d: "#1f2a70", p: "#d476f2", y: "#ffe05c", Y: "#fff8c2",
    o: "#e09c24", e: "#0f1029"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const slimeBase = [
    ".......mLLm.......",
    ".....mmWLLmmm.....",
    "...mmWLLmmmbbmm...",
    "..mLLmmmmbbbbbbm..",
    ".mLmbbbbbbbbbbbbd.",
    ".mLmbbbbbbbbbbbbd.",
    "mmbbbbbbbbbbbbbbdd",
    "mbbbbbbbbbbbbbbbdd",
    "mbbbbbbbbbbbbbbbdd",
    "mbbpbbbbbbbbppbbdd",
    "dbbbbbbbbbbbbbbbdd",
    ".dLmmmmmmmmmmmmdd.",
    "..dddddddddddddd.."
  ];
  const slimeSquish = [
    ".......mLLm.......",
    "....mmWLLmmmbb....",
    "..mmWLLmmmbbbbmm..",
    ".mLLmmmmbbbbbbbbm.",
    ".mLmbbbbbbbbbbbbdd",
    "mmbbbbbbbbbbbbbbdd",
    "mbbbbbbbbbbbbbbbdd",
    "mbbbbbbbbbbbbbbbdd",
    "mbbpbbbbbbbbppbbdd",
    "dbbbbbbbbbbbbbbbdd",
    ".dmLmmmmmmmmmmddd.",
    "..dddddddddddddd.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const ph = Math.sin(f * Math.PI * 2 / 24);
    const squish = ph > 0.4;
    const by = squish ? 8 : 7;
    art(3, by, squish ? slimeSquish : slimeBase);

    // 可愛いつぶらな瞳とほっぺと小さな笑顔
    const ey = squish ? 14 : 13;
    const blink = f >= 30 && f <= 33;
    if (!blink) {
      px(8, ey, P.W); px(8, ey + 1, P.e);
      px(15, ey, P.W); px(15, ey + 1, P.e);
    } else {
      px(7, ey + 1, P.e); px(8, ey + 1, P.e);
      px(15, ey + 1, P.e); px(16, ey + 1, P.e);
    }
    px(11, ey + 2, P.e); px(12, ey + 2, P.e);

    // 体内の星屑がきらめく（顔と重ならない位置に配置）
    const t1 = Math.sin(f * Math.PI * 2 / 12) > 0;
    const t2 = Math.sin((f + 5) * Math.PI * 2 / 16) > 0;
    const t3 = Math.sin((f + 9) * Math.PI * 2 / 24) > 0;
    // 頭上の小星
    px(11, by + 3, t1 ? P.Y : P.y);
    px(12, by + 2, t1 ? P.y : P.o);
    px(12, by + 4, t1 ? P.y : P.m);
    px(13, by + 3, t1 ? P.y : P.m);
    // 左下の星
    px(6, by + 8, t2 ? P.Y : P.y);
    // 右上の星
    px(16, by + 4, t3 ? P.Y : P.o);
    // 中央下の星粒
    px(11, by + 10, t2 ? P.y : P.L);
    px(16, by + 9, t3 ? P.Y : P.m);

    // 外を漂う小さな星粒
    if (f % 16 < 11) dot(2, by + 1 - (f % 8 > 4 ? 1 : 0), P.Y);
    if ((f + 8) % 16 < 11) dot(21, by + 2 + (f % 12 > 6 ? 1 : 0), P.y);
    dot(18, 4, f % 24 < 12 ? P.Y : P.L);
    dot(6, 4, (f + 10) % 24 < 12 ? P.Y : P.L);

    flush();
    return canvas;
  };
})();
return mon_star_slime_8bit;
},
function(){
const equip_gold_sword_8bit = (() => {
  // 黄金の剣 12fps・36コマ
  const S = 24, N = 36;
  const K = "#2b1610";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#fffbd1", L: "#ffe875", G: "#f5b82e", d: "#ba7214",
    g: "#7a2926", h: "#4d1817", r: "#e62c3f", R: "#ff808c",
    c: "#45d6ff", C: "#c7f5ff"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const sword = [
    "................LW",
    "...............LWL",
    "..............LGLG",
    ".............LGLGd",
    "............LGLGd.",
    "...........LGLGd..",
    "..........LGLGd...",
    ".........LGLGd....",
    "....L...LGLGd.....",
    "....LG.LGLGd......",
    ".....LGLGLd.......",
    "......LCGd........",
    ".....hGGGLG.......",
    "....ghgd..GL......",
    "...ghg.....d......",
    "..Rrd.............",
    ".rRrG.............",
    ".drG.............."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 3, sword);

    // 刀身を走る黄金の閃光
    const pos = Math.floor((f % 24) / 2);
    for (let i = 0; i < 3; i++) {
      const k = pos - i;
      if (k >= 0 && k <= 9) {
        const sx = 10 + k;
        const sy = 13 - k;
        px(sx, sy, i === 0 ? P.W : P.L);
        px(sx + 1, sy, i === 0 ? P.W : P.L);
      }
    }

    // 宝石のきらめき
    if (f % 18 >= 6 && f % 18 <= 10) {
      px(9, 14, P.C);
    }
    if (f % 24 >= 12 && f % 24 <= 15) {
      px(5, 19, P.W);
    }

    // 切っ先の星光スパーク
    const sp = f % 18;
    if (sp >= 11 && sp <= 15) {
      dot(19, 3, P.W);
      if (sp >= 12 && sp <= 14) {
        dot(18, 3, P.L); dot(20, 3, P.L);
        dot(19, 2, P.L); dot(19, 4, P.L);
      }
    }
    // 刀身わきの小星
    const sp2 = (f + 9) % 36;
    if (sp2 >= 4 && sp2 <= 9) {
      dot(14, 11, P.W);
      if (sp2 >= 6 && sp2 <= 7) {
        dot(13, 11, P.L); dot(15, 11, P.L);
      }
    }

    flush();
    return canvas;
  };
})();
return equip_gold_sword_8bit;
},
function(){
const equip_iron_spear_8bit = (() => {
  // 鉄の長槍 12fps・36コマ
  const S = 24, N = 36;
  const K = "#1c1524";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#d6e6f7", s: "#94aac7", d: "#50617d",
    w: "#8f5c38", l: "#bd8355", b: "#59341e", G: "#edb432",
    r: "#d92b3a", R: "#ff6e75", D: "#8c1727"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const spear = [
    "................LW",
    "..............LLWs",
    ".............Lsssd",
    "............Lsssd.",
    "............ssdd..",
    "...........GGd....",
    "..........Gwb.....",
    ".........lwb......",
    "........lwb.......",
    ".......lwb........",
    "......lwb.........",
    ".....lwb..........",
    "....lwb...........",
    "...lwb............",
    "..lwb.............",
    ".lwb..............",
    ".ss...............",
    "ds................"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 3, spear);

    // 房飾りが風になびく
    const w1 = Math.round(Math.sin(f * Math.PI * 2 / 12) * 0.7);
    const w2 = Math.round(Math.sin((f - 2) * Math.PI * 2 / 12) * 0.9);
    const w3 = Math.round(Math.sin((f - 4) * Math.PI * 2 / 12) * 1.1);
    px(14, 9, P.R); px(15, 9, P.r);
    px(15, 10, P.R); px(16 + w1, 10, P.r);
    px(15 + w1, 11, P.r); px(16 + w1, 11, P.R); px(17 + w1, 11, P.D);
    px(16 + w2, 12, P.r); px(17 + w2, 12, P.D);
    px(16 + w2, 13, P.D); px(18 + w3, 13, P.r);
    px(17 + w3, 14, P.D);

    // 穂先を走る光沢と星光
    const t = f % 24;
    if (t >= 3 && t <= 7) {
      px(16, 6, P.W); px(17, 5, P.W);
    }
    if (t >= 8 && t <= 12) {
      px(18, 4, P.W); px(19, 3, P.W);
    }
    if (t >= 11 && t <= 16) {
      dot(20, 3, P.W);
      if (t >= 12 && t <= 14) {
        dot(19, 3, P.L); dot(21, 3, P.L);
        dot(20, 2, P.L); dot(20, 4, P.L);
      }
    }

    flush();
    return canvas;
  };
})();
return equip_iron_spear_8bit;
},
function(){
const equip_crystal_wand_8bit = (() => {
  // 水晶のワンド 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c132e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#5c4d8c", d: "#362b5c", s: "#b8c9e3", L: "#ebf3ff",
    a: "#6f7fa3", W: "#ffffff"
  };
  const RAINBOW = ["#ff6ea0", "#ffbd4a", "#6ef08f", "#52c7ff", "#b87aff", "#ff7cd8"];
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const wand = [
    "............ssL...",
    "...........L...s..",
    "...........s...a..",
    "..........L....a..",
    "..........sL..sa..",
    "..........pLsa....",
    ".........Lsaa.....",
    "........pda.......",
    ".......sLp........",
    "......pda.........",
    ".....sLp..........",
    "....pda...........",
    "...sLp............",
    "..pda.............",
    ".sLa..............",
    ".aa..............."
  ];

  const orbCoords = [
    [15, 4], [16, 4], [17, 4],
    [14, 5], [15, 5], [16, 5], [17, 5], [18, 5],
    [14, 6], [15, 6], [16, 6], [17, 6], [18, 6],
    [15, 7], [16, 7], [17, 7]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 4, wand);

    // 虹色に脈打つ水晶玉
    const shift = Math.floor(f / 4);
    for (let i = 0; i < orbCoords.length; i++) {
      const [ox, oy] = orbCoords[i];
      const ci = (Math.floor((ox - oy + shift) / 1.4) + 60) % RAINBOW.length;
      px(ox, oy, RAINBOW[ci]);
    }
    // 中心ハイライト
    px(15, 5, P.W);
    px(16, 5, f % 12 < 6 ? P.W : P.L);
    px(15, 6, P.L);
    if (f % 16 < 8) px(17, 6, P.W);

    // 周りを漂う光の粒子
    const m1 = f % 24;
    if (m1 < 18) dot(14 - (m1 > 9 ? 1 : 0), 3 - (m1 > 12 ? 1 : 0), RAINBOW[Math.floor(f / 8) % 6]);
    const m2 = (f + 12) % 24;
    if (m2 < 18) dot(20, 6 - Math.floor(m2 / 6), m2 % 4 < 2 ? P.W : "#8cf0ff");
    const m3 = (f + 6) % 24;
    if (m3 < 16) dot(19 - Math.floor(m3 / 8), 9, RAINBOW[(Math.floor(f / 6) + 2) % 6]);

    flush();
    return canvas;
  };
})();
return equip_crystal_wand_8bit;
},
function(){
const equip_tower_shield_iron_8bit = (() => {
  // 鋼の大盾 12fps・36コマ
  const S = 24, N = 36;
  const K = "#161a29";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a3b8d9", W: "#eef6ff", r: "#6b7d99", d: "#3d485e",
    b: "#486087", D: "#2c3c59", l: "#7a97bf", G: "#f2ba30",
    g: "#a86c16", y: "#fff099"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const shield = [
    "..LLrrGGrrLL..",
    "GLrrllLLllrrLG",
    "rLbbDDLLDDbbLr",
    "rLbbDDLLDDbbdr",
    "GLbbbbLLbbbbdG",
    "rLrbDDLLDDbrdr",
    "rLrLLLGGLLLrdr",
    "rLrbDGyyGDbrdr",
    "rLrbDGggGDbrdr",
    "rLrLLLggLLLrdr",
    "GLrbDDLLDDbrgG",
    "rLrbDDLLDDbrdr",
    ".rLrbbLLbbrdr.",
    ".GLrbbLLbbrgG.",
    "..rLrbbbbdrd..",
    "...rLrbbdrd...",
    "....GrGGdr....",
    ".....dddd....."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(5, 3, shield);

    // 斜めに走る鋭い銀光沢
    const band = (f % 24) - 4;
    for (let y = 4; y <= 19; y++) {
      for (let x = 5; x <= 18; x++) {
        if (!g[y * S + x]) continue;
        const d = (x + y) - (band + 15);
        if (d === 0) px(x, y, P.W);
        else if (d === 1) px(x, y, P.L);
      }
    }
    // 金の菱形飾りを保持
    px(11, 10, P.y); px(12, 10, P.y);
    px(11, 11, P.G); px(12, 11, P.g);

    if (f % 18 >= 4 && f % 18 <= 8) dot(6, 4, P.y);
    if (f % 24 >= 14 && f % 24 <= 18) dot(12, 10, P.W);

    flush();
    return canvas;
  };
})();
return equip_tower_shield_iron_8bit;
},
function(){
const equip_curved_scimitar_8bit = (() => {
  // 砂漠の曲刀 12fps・36コマ
  const S = 24, N = 36;
  const K = "#1f1526";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", L: "#dcebff", s: "#9fb5d1", d: "#5c6f8f",
    G: "#f2b830", y: "#ffea82", g: "#a36814", r: "#a32434",
    R: "#d63b4f", h: "#5e1420"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const blade = [
    ".......WWL.......",
    "........LLsL.....",
    "..........ssLL...",
    "...........sssL..",
    "............sssL.",
    "............sssd.",
    "............sssd.",
    "...........ssssd.",
    "..........ssssdd.",
    ".........ssssdd..",
    "....y...ssssdd...",
    "....Gy.ssssdd....",
    ".....yGGssdd.....",
    ".....hRGGgd......",
    "....hrRggGGg.....",
    "...hrh....g......",
    ".yGGh............",
    ".gGG............."
  ];

  const sheenPath = [
    [13, 14], [14, 13], [15, 12], [16, 11], [17, 10],
    [17, 9], [17, 8], [17, 7], [16, 6], [15, 5],
    [13, 4], [12, 3], [11, 3]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    art(3, 3, blade);

    // 湾曲刃に沿って走る鋭い光沢
    const idx = Math.floor((f % 24) * sheenPath.length / 20);
    for (let i = 0; i < 3; i++) {
      const p = sheenPath[idx - i];
      if (!p) continue;
      px(p[0], p[1], i === 0 ? P.W : P.L);
      px(p[0] - 1, p[1], i === 0 ? P.W : P.L);
    }

    const sp = f % 24;
    if (sp >= 16 && sp <= 21) {
      dot(10, 3, P.W);
      if (sp >= 17 && sp <= 19) {
        dot(9, 3, P.L); dot(11, 3, P.L);
        dot(10, 2, P.L); dot(10, 4, P.L);
      }
    }
    if (f % 18 >= 4 && f % 18 <= 8) dot(8, 14, P.y);

    flush();
    return canvas;
  };
})();
return equip_curved_scimitar_8bit;
},
function(){
const equip_magic_book_thunder_8bit = (() => {
  // 雷の魔導書 12fps・36コマ
  const S = 24, N = 36;
  const K = "#12142b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#263f8f", L: "#4467d4", d: "#182659", G: "#f5be2e",
    y: "#fff38c", g: "#a86c12", p: "#f2e7cc", s: "#bfae8a",
    r: "#d92b3a", c: "#82ecff", W: "#ffffff"
  };
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
      }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 斜め立体感のある雷の魔導書
  const book = [
    "....GGLLLLLLGG..",
    "...GdbbbbbbbbdG.",
    "..GdbbbbbbbbbbGG",
    ".GGdbbbbbbbbbdGp",
    ".Gdbbbbbbbbbbdsp",
    "GGdbbbbbbbbbbdsp",
    "Gdbbbbbbbbbbbdsp",
    "Gdbbbbbbbbbbbdsp",
    "Gdbbbbbbbbbbbdsp",
    "Gdbbbbbbbbbbbdsp",
    "GGddddddddddGGsp",
    ".GpspspspspsGss.",
    ".GsspspsrspsGG..",
    "..GGssssrGG.....",
    "........G......."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    const bob = Math.sin(f * Math.PI * 2 / 36) > 0.35 ? 0 : 1;
    const by = 4 + bob;
    art(4, by, book);

    // 稲妻紋様の脈動発光
    const pulse = Math.sin(f * Math.PI * 2 / 12);
    const boltColor = pulse > 0.35 ? P.W : pulse > -0.25 ? P.y : P.G;
    const bx = 4;
    // 紋様背景の暗い金縁
    px(bx + 7, by + 2, P.g); px(bx + 6, by + 3, P.g);
    px(bx + 9, by + 5, P.g); px(bx + 5, by + 8, P.g);
    const bolt = [
      [bx + 8, by + 2], [bx + 7, by + 3], [bx + 6, by + 4],
      [bx + 6, by + 5], [bx + 7, by + 5], [bx + 8, by + 5],
      [bx + 7, by + 6], [bx + 6, by + 7], [bx + 6, by + 8],
      [bx + 5, by + 9]
    ];
    for (const [x, y] of bolt) px(x, y, boltColor);

    // 周囲に弾ける小さな電撃火花
    const s1 = f % 12;
    if (s1 >= 1 && s1 <= 4) {
      dot(19, by + 2, P.W);
      dot(20, by + 1, P.c);
      if (s1 <= 2) dot(20, by + 3, P.y);
    }
    const s2 = (f + 4) % 12;
    if (s2 >= 1 && s2 <= 4) {
      dot(3, by + 5, P.W);
      dot(2, by + 4, P.c);
      dot(2, by + 6, P.c);
    }
    const s3 = (f + 8) % 12;
    if (s3 >= 1 && s3 <= 4) {
      dot(17, by - 1, P.c);
      dot(18, by - 2, P.W);
    }

    flush();
    return canvas;
  };
})();
return equip_magic_book_thunder_8bit;
}
]);
