window.pixelBatch("9151-8bit",[
function(){
const char_tennis_player_8bit = (() => {
  // テニス選手 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1f33";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#d99242", H: "#f5be66",
    b: "#2864d4", B: "#569eff", d: "#1b3d85",
    s: "#ffd6b8", e: "#1f2438", m: "#c24c58",
    w: "#fffdf8", a: "#cfdaf0",
    r: "#d92b3d", R: "#ff5c6c",
    y: "#c9e82c", Y: "#f4ff78", g: "#8ca81a"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    ".HHHHh..",
    ".BBBBBb.",
    "hBBBBBbb",
    ".ssssss.",
    ".sesess.",
    "..ssms.."
  ];
  const dress = [
    ".wBBw..",
    "wwBBww.",
    ".waaw..",
    "wwawww.",
    "bBBBBb.",
    ".s..s..",
    ".w..w.."
  ];
  const racket = [
    ".RRR.",
    "RwaR.",
    "RawR.",
    "RwaR.",
    ".rR..",
    ".r...",
    "b...."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const hop = Math.abs(Math.sin(f * Math.PI / 12)) > 0.6 ? -1 : 0;
    const sw = Math.sin(f * Math.PI / 12) > 0.2 ? -1 : 0;
    const tail = Math.sin(f * Math.PI / 8) > 0 ? 0 : 1;

    // 揺れる金髪のポニーテール
    px(4, 6 + hop + tail, P.H);
    px(3, 7 + hop + tail, P.h);
    px(4, 7 + hop, P.H);

    // 白いスポーツウェアと青いプリーツ
    draw(dress, 5, 11 + hop);
    // 左腕
    px(4, 12 + hop, P.s); px(4, 13 + hop, P.s);
    // 頭と青いサンバイザー
    draw(head, 5, 5 + hop);
    px(11, 7 + hop, P.B); px(12, 7 + hop, P.b);
    if (f >= 34 && f <= 36) { px(7, 9 + hop, P.s); px(10, 9 + hop, P.s); }

    // 軽く素振りする赤いラケット
    px(12, 13 + hop, P.s); px(13, 13 + hop + sw, P.s);
    draw(racket, 15, 8 + hop + sw);
    px(14, 14 + hop + sw, P.b);

    // 弾む蛍光イエローのテニスボール（ラケットの上にくっきり分離）
    const bArc = Math.abs(Math.sin(f * Math.PI / 12 + 0.8));
    const by = Math.round(5 - bArc * 2.5);
    px(18, by, P.Y); px(19, by, P.y);
    px(18, by + 1, P.y); px(19, by + 1, P.g);
    if (bArc > 0.65) spark(20, by - 1, P.w);

    flush();
    return canvas;
  };
})();
return char_tennis_player_8bit;
},
function(){
const char_painter_artist_8bit = (() => {
  // 絵描きさん 12fps・48コマ
  const S = 24, N = 48;
  const K = "#26181c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    r: "#cc2b3d", R: "#ff5c6c", d: "#8c1a2a",
    h: "#6e4226", H: "#a1633b",
    s: "#ffd6b8", p: "#ff99a8", e: "#24181e", m: "#b03d4d",
    w: "#faf7f2", a: "#d4dce8", b: "#2c74db", y: "#f5c428",
    g: "#33a854", n: "#284c9c", t: "#5c3620",
    o: "#c4844a", O: "#e8b478"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    "...dR...",
    ".RRRRRr.",
    "RRRRRRrr",
    ".drrrrd.",
    "hHssssHh",
    "hspsesps",
    "h.ssms.h"
  ];
  const smock = [
    ".wnrnw.",
    "wwwawww",
    "wwbwyww",
    "awrwwaw",
    ".n...n.",
    ".t...t."
  ];
  const palette = [
    ".OOO.",
    "OyrbO",
    "OgoOO",
    ".ooo."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.55 ? -1 : 0;
    const sw = Math.round(Math.sin(f * Math.PI / 8) * 0.9);
    const tipColor = [P.R, P.y, P.b, P.g][Math.floor(f / 12) % 4];

    // 絵の具の付いた白いスモック
    draw(smock, 8, 12 + bob);
    // 頭と赤いベレー帽
    draw(head, 7, 5 + bob);
    if (f >= 30 && f <= 32) { px(10, 10 + bob, P.s); px(13, 10 + bob, P.s); }
    else { px(10, 10 + bob, P.e); px(13, 10 + bob, P.e); }

    // 左手に持ったカラフルパレット
    draw(palette, 3, 11 + bob);
    px(7, 13 + bob, P.s); px(8, 13 + bob, P.w);

    // 右手で軽やかに動かす筆
    px(15, 13 + bob, P.w); px(16, 12 + bob, P.s);
    px(17, 11 + bob + sw, P.o);
    px(18, 10 + bob + sw, P.O);
    px(19, 9 + bob + sw, P.o);
    px(19, 8 + bob + sw, tipColor);

    // 筆先からきらめく彩りの雫
    const t = (f % 16) / 16;
    if (t < 0.7) {
      spark(20, 7 + bob + sw - Math.round(t * 2), tipColor);
      if (t > 0.2 && t < 0.55) spark(18, 6 + bob, P.y);
    }
    if (f % 24 < 5) spark(20, 12 + bob, P.b);

    flush();
    return canvas;
  };
})();
return char_painter_artist_8bit;
},
function(){
const mon_blue_slime_drop_8bit = (() => {
  // 水スライム 12fps・48コマ
  const S = 24, N = 48;
  const K = "#14264f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c5ec4", b: "#2c92f2", B: "#56c2ff", l: "#a8edff", w: "#ffffff",
    e: "#142142", p: "#ff8fb0", m: "#193975"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const normal = [
    "......BB......",
    ".....BBBB.....",
    "....BllBBB....",
    "...BwwBBBBB...",
    "..BwlBBBBBBb..",
    ".BBBBBBBBBBbb.",
    ".BBeBBBBBBeBb.",
    "BBBBBBBBBBBBbb",
    "BbpBBBBBBBBpbb",
    "bBBBBbmmbBBBBd",
    "bbBBBBbbbbBBdd",
    ".bBBBBBBBBBBd.",
    "..ddbbbbbbdd.."
  ];
  const squash = [
    "......BB......",
    "....BBBBBB....",
    "..BBllBBBBBB..",
    ".BwwBBBBBBBBb.",
    "BwlBBBBBBBBBBb",
    "BBeBBBBBBBeBBb",
    "BbpBBBBBBBBpbd",
    "bBBBBbmmbBBBdd",
    ".bbBBBBBBBBdd.",
    "..dddddddddd.."
  ];
  const stretch = [
    ".....B......",
    "....BBB.....",
    "...BBBBB....",
    "...BllBB....",
    "..BwwBBBB...",
    "..BwlBBBBb..",
    ".BBBBBBBBbb.",
    ".BBeBBBBeBb.",
    ".BBBBBBBBbb.",
    ".BbpBBBBpbb.",
    ".bBBbmmbBdd.",
    "..bBBBBBdd..",
    "..bBBBBBBd..",
    "...ddbbdd..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const cyc = f % 24;
    let rows = normal, x = 5, y = 7;
    if (cyc >= 4 && cyc < 9) { rows = squash; x = 5; y = 10; }
    else if (cyc >= 9 && cyc < 16) { rows = stretch; x = 6; y = cyc < 13 ? 4 : 5; }
    else if (cyc >= 16 && cyc < 20) { rows = normal; x = 5; y = 6; }

    draw(rows, x, y);
    // つやつやの目の白い光
    if (rows === normal) {
      px(x + 3, y + 6, P.w); px(x + 10, y + 6, P.w);
      if (f >= 38 && f <= 40) { px(x + 3, y + 6, P.B); px(x + 10, y + 6, P.B); }
    } else if (rows === squash) {
      px(x + 2, y + 5, P.w); px(x + 10, y + 5, P.w);
    } else {
      px(x + 3, y + 7, P.w); px(x + 8, y + 7, P.w);
    }

    // 飛び散るぷるぷる水滴（キャンバス内 75〜85% に収まる範囲）
    if (cyc >= 4 && cyc <= 14) {
      const t = (cyc - 4) / 10;
      const lx = Math.max(3, Math.round(5 - t * 2));
      const rx = Math.min(20, Math.round(18 + t * 2));
      const dy = Math.round(13 - Math.sin(t * Math.PI) * 5);
      spark(lx, dy, P.l);
      spark(rx, dy, P.B);
      if (t < 0.7) spark(lx, dy - 1, P.w);
      if (t > 0.25) spark(rx, dy + 1, P.l);
    } else {
      spark(4, 9, P.l);
      if (f % 16 < 8) spark(19, 8, P.B);
    }

    flush();
    return canvas;
  };
})();
return mon_blue_slime_drop_8bit;
},
function(){
const mon_goblin_archer_8bit = (() => {
  // ゴブリン弓兵 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1d14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#468c32", G: "#74bd4b", l: "#a5e06b", d: "#2d5c20",
    h: "#694124", H: "#9c6334",
    e: "#ffdd33", r: "#cc2828", w: "#fff8f0",
    t: "#804e24", T: "#b07136", y: "#f0be30",
    b: "#703c1b", B: "#a8612f", c: "#d9c298",
    m: "#b8c7d9", M: "#f0f7ff"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    "..HHHHh..",
    ".HhhhhHh.",
    ".dGGGGGd.",
    "GGGeGGeG.",
    "gGGGGGGG.",
    ".dGwGwGd."
  ];
  const body = [
    ".TTtTT.",
    "ggTTTgg",
    ".hhyhh.",
    ".d...d."
  ];
  const bow = [
    "B..",
    ".B.",
    "..B",
    "..b",
    "..b",
    "..b",
    "..B",
    ".B.",
    "B.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const ph = f % 24;
    const stepL = ph < 12 ? -1 : 0;
    const stepR = ph >= 12 ? -1 : 0;
    const bob = (ph % 12 < 5) ? -1 : 0;
    const pull = Math.sin(f * Math.PI / 24) > 0.35 ? 1 : 0;
    const earT = (f % 16 < 4) ? -1 : 0;

    // 背中の矢筒
    px(4, 10 + bob, P.r); px(5, 11 + bob, P.t); px(5, 12 + bob, P.T); px(6, 13 + bob, P.t);

    // 小刻みな足踏み
    px(7, 17 + bob + stepL, P.g); px(8, 17 + bob + stepL, P.h);
    px(7, 18 + bob + stepL, P.h); px(8, 18 + bob + stepL, P.h);
    px(11, 17 + bob + stepR, P.g); px(12, 17 + bob + stepR, P.h);
    px(11, 18 + bob + stepR, P.h); px(12, 18 + bob + stepR, P.h);

    // 胴体と革鎧
    draw(body, 6, 12 + bob);

    // 尖った耳（ぴくっと動く）
    px(4, 8 + bob + earT, P.l); px(5, 8 + bob, P.G); px(5, 9 + bob, P.g);
    px(14, 8 + bob + earT, P.l); px(13, 8 + bob, P.G);

    // 頭と革の帽子
    draw(head, 5, 6 + bob);
    // 黄色い目に赤い瞳
    px(9, 9 + bob, P.r); px(12, 9 + bob, P.r);

    // 弓を構える両腕
    px(13, 12 + bob, P.G); px(14, 12 + bob, P.G);
    px(11 - pull, 13 + bob, P.G); px(12 - pull, 13 + bob, P.g);

    // 弦
    const sx = 15 - pull;
    for (let j = 0; j < 9; j++) {
      const lx = (j === 0 || j === 8) ? 15 : sx;
      px(lx, 7 + j + bob, P.c);
    }
    // 小さな木の弓
    draw(bow, 15, 7 + bob);

    // 矢（引き絞りで後退）
    const ax = 12 - pull;
    px(ax, 11 + bob, P.r);
    for (let i = 1; i <= 6; i++) px(ax + i, 11 + bob, P.B);
    px(ax + 7, 11 + bob, P.m); px(ax + 8, 11 + bob, P.M);
    if (pull === 1 && f % 10 < 4) spark(ax + 9, 10 + bob, P.M);

    flush();
    return canvas;
  };
})();
return mon_goblin_archer_8bit;
},
function(){
const mon_skeleton_mage_8bit = (() => {
  // 骸骨魔導士 12fps・48コマ
  const S = 24, N = 48;
  const K = "#191124";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#4c2c7a", P: "#7a4ab8", d: "#2d194d", h: "#a87ce0",
    f: "#1a1122",
    b: "#ece7dc", B: "#fffdf8", c: "#b8b0a4",
    r: "#cc1f3b", R: "#ff4f6e", q: "#ffbcc8", w: "#fff8fc",
    g: "#d9a82e"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const hood = [
    "...PPh...",
    "..PPPPp..",
    ".PPffPPp.",
    ".PfBBfPp.",
    "PPfBffPPp",
    "pPfcbffpp",
    "ppPffffpp"
  ];
  const robe = [
    "..pbbbp..",
    ".pPPbPPp.",
    ".pPgggPp.",
    ".PPppppP.",
    "pPPppppPP",
    "pP.pPp.Pp",
    "d...d...d"
  ];
  const gemA = [".RR.", "RqRw", "RrrR", ".rR."];
  const gemB = [".qq.", "qwwR", "RRrR", ".RR."];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 12) > 0.55 ? -1 : 0;
    const sway = Math.round(Math.sin(f * Math.PI / 16) * 0.7);
    const sbob = Math.sin((f + 8) * Math.PI / 12) > 0.5 ? -1 : 0;

    // ボロボロの紫フードローブ
    draw(robe, 4, 12 + bob);
    // 裾の揺れ
    if (sway !== 0) {
      px(4 + (sway > 0 ? 1 : 0), 18 + bob, P.d);
      px(11 + (sway > 0 ? 1 : 0), 18 + bob, P.d);
    }
    // 左袖の骨の手
    px(3, 14 + bob, P.p); px(3, 15 + bob, P.b);

    // 頭蓋骨とフード
    draw(hood, 4, 5 + bob);
    // 骸骨の顎と目の奥のほのかな赤光
    px(7, 8 + bob, f % 24 < 6 ? P.R : P.f);
    px(9, 8 + bob, f % 24 < 6 ? P.R : P.f);
    px(7, 10 + bob, P.b); px(8, 10 + bob, P.c); px(9, 10 + bob, P.b);
    // 右端の揺れるフード飾り
    px(12 + (sway > 0 ? 1 : 0), 7 + bob, P.P);

    // 骨の杖
    px(13, 13 + bob, P.P); px(14, 13 + bob, P.b);
    px(15, 13 + sbob, P.b); px(16, 13 + sbob, P.B);
    for (let j = 0; j < 11; j++) px(17, 9 + j + sbob, j % 3 === 0 ? P.B : P.b);
    // 杖先の赤い宝石（脈動する）
    draw((f % 12 < 5) ? gemB : gemA, 15, 5 + sbob);

    // 周囲に怪しく漂う赤い魔力粒
    const ang = f * Math.PI / 12;
    const gx = 17 + Math.cos(ang) * 2.8;
    const gy = 7 + sbob + Math.sin(ang) * 2.5;
    spark(gx, gy, f % 4 < 2 ? P.w : P.q);
    if (f % 8 < 4) spark(15, 3 + sbob + (f % 2), P.R);
    if (f % 16 < 5) spark(20, 4 + sbob, P.q);

    flush();
    return canvas;
  };
})();
return mon_skeleton_mage_8bit;
},
function(){
const mon_sand_golem_8bit = (() => {
  // 砂のゴーレム 12fps・48コマ
  const S = 24, N = 48;
  const K = "#291c12";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#bd863a", S: "#e6b45a", l: "#ffde8a", d: "#7d5320",
    b: "#1754b0", c: "#209eff", C: "#7ae2ff", w: "#f2fdff",
    e: "#24160e"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    ".lSSSl.",
    "SSeSeSS",
    "dSSSSSd"
  ];
  const torso = [
    "lSSbbSSl",
    "SSbcCbSS",
    "SbcCwCbS",
    "dSbcCbSd",
    ".ddddd..",
    ".sS.Ss..",
    "ssS.Sss.",
    "ddd.ddd."
  ];
  const arm = [
    "lSSl",
    "SScS",
    "dssd",
    "lSSl",
    "SSsS",
    "dddd"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const cyc = f * Math.PI / 12;
    const armL = Math.sin(cyc) > 0.25 ? -1 : 0;
    const armR = Math.sin(cyc + Math.PI) > 0.25 ? -1 : 0;
    const bob = Math.sin(cyc * 2) > 0.7 ? -1 : 0;
    const glow = (f % 24 < 8);

    // 胴体と頭
    draw(torso, 8, 9 + bob);
    draw(head, 8, 5 + bob);
    // 胸の古代紋様（周期的に強く光る）
    if (glow) {
      px(11, 10 + bob, P.C); px(12, 10 + bob, P.w);
      px(10, 11 + bob, P.C); px(11, 11 + bob, P.w); px(12, 11 + bob, P.w); px(13, 11 + bob, P.C);
      px(11, 12 + bob, P.C); px(12, 12 + bob, P.w);
    }
    // 目の微かな青い光
    if (f % 24 < 6) { px(10, 6 + bob, P.C); px(12, 6 + bob, P.C); }

    // 左右の重い砂岩の腕
    draw(arm, 3, 9 + armL);
    draw(arm, 17, 9 + armR);

    // こぼれ落ちる細かな砂粒
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 48;
      const t = p / 48;
      const gx = [4, 6, 18, 20][k];
      const gy = 15 + Math.round(t * 5);
      if (gy <= 21 && t < 0.9) spark(gx, gy, k % 2 === 0 ? P.l : P.S);
    }

    flush();
    return canvas;
  };
})();
return mon_sand_golem_8bit;
},
function(){
const mon_poison_spider_8bit = (() => {
  // 毒グモ 12fps・48コマ
  const S = 24, N = 48;
  const K = "#160d21";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    p: "#593482", P: "#8a59bf", d: "#361e52", h: "#ba8ce8",
    g: "#4de036", G: "#b0ff78",
    r: "#ff244a", R: "#ff99a8",
    v: "#c45cff", V: "#f2d6ff"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const body = [
    "...PPPh...",
    "..PPgPPp..",
    ".PPgGgPPp.",
    ".PgggggPp.",
    "PPgPgPgPPd",
    "pPPPPPPPpd",
    "pprPPrPppd",
    ".dppPPppd.",
    "..dv..vd.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.sin(f * Math.PI / 8) > 0.55 ? -1 : 0;
    const w = (i) => (Math.sin(f * Math.PI / 6 + i * 1.4) > 0 ? -1 : 0);

    // 8本の脚（カサカサ交互に動く・占有率 83% 以内に収める）
    // 左側4本
    px(7, 9 + bob, P.p); px(5, 7 + w(0), P.P); px(4, 8 + w(0), P.p); px(3, 10 + w(0), P.d);
    px(7, 11 + bob, P.p); px(5, 10 + w(1), P.P); px(3, 12 + w(1), P.p); px(3, 14 + w(1), P.d);
    px(7, 13 + bob, P.d); px(5, 13 + w(2), P.p); px(4, 15 + w(2), P.p); px(4, 17 + w(2), P.d);
    px(8, 14 + bob, P.d); px(6, 16 + w(3), P.p); px(5, 18 + w(3), P.d);

    // 右側4本
    px(16, 9 + bob, P.p); px(18, 7 + w(1), P.P); px(19, 8 + w(1), P.p); px(20, 10 + w(1), P.d);
    px(16, 11 + bob, P.p); px(18, 10 + w(2), P.P); px(20, 12 + w(2), P.p); px(20, 14 + w(2), P.d);
    px(16, 13 + bob, P.d); px(18, 13 + w(3), P.p); px(19, 15 + w(3), P.p); px(19, 17 + w(3), P.d);
    px(15, 14 + bob, P.d); px(17, 16 + w(0), P.p); px(18, 18 + w(0), P.d);

    // 丸い腹部・黄緑の毒模様・赤い目
    draw(body, 7, 7 + bob);
    // 目の光
    if (f % 16 < 6) {
      px(9, 13 + bob, P.R); px(12, 13 + bob, P.R);
    }
    px(10, 12 + bob, P.r); px(13, 12 + bob, P.r);

    // 牙先から落ちる紫の毒雫
    const drop = f % 24;
    if (drop < 12) {
      const dy = 16 + bob + Math.floor(drop / 3);
      if (dy <= 21) spark(10, dy, drop < 5 ? P.V : P.v);
    } else {
      const dy = 16 + bob + Math.floor((drop - 12) / 3);
      if (dy <= 21) spark(13, dy, drop < 17 ? P.V : P.v);
    }
    if (f % 12 < 4) spark(11, 8 + bob, P.G);

    flush();
    return canvas;
  };
})();
return mon_poison_spider_8bit;
},
function(){
const mon_frost_spirit_8bit = (() => {
  // 雪の精霊 12fps・48コマ
  const S = 24, N = 48;
  const K = "#214e8f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", l: "#d6f2ff", b: "#78c8ff", B: "#3c98f0", d: "#2b6dc9",
    e: "#1f3e78", p: "#c4dcff"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const crown = [
    "...w...",
    ".w.b.w.",
    "bBwBwBb",
    ".bBBBb."
  ];
  const spirit = [
    "..lwwl..",
    ".lwwwwl.",
    ".wwwwww.",
    ".wpwwpl.",
    "..lBwl..",
    ".bbwwbb.",
    "bbwllwbb",
    ".bblwbb.",
    "..bBBb..",
    "...bB...",
    "....b..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const bob = Math.round(Math.sin(f * Math.PI / 12) * 1);
    const sway = Math.sin(f * Math.PI / 16) > 0 ? 1 : 0;

    // 宙を舞う雪の精霊の本体と結晶冠
    draw(spirit, 8, 8 + bob);
    if (f >= 32 && f <= 34) { px(10, 10 + bob, P.l); px(13, 10 + bob, P.l); }
    else { px(10, 10 + bob, P.e); px(13, 10 + bob, P.e); }
    // 両袖を広げる
    px(7, 13 + bob, P.w); px(7, 14 + bob, P.b);
    px(16, 13 + bob, P.w); px(16, 14 + bob, P.b);
    // 裾のふわり揺れ
    px(11 + sway, 18 + bob, P.B);
    draw(crown, 8, 4 + bob);

    // くるくる舞う小さな雪結晶（外側縁なしできらめく・占有率 83% 以内）
    const a1 = f * Math.PI / 12;
    const x1 = Math.max(3, Math.min(6, Math.round(4 + Math.cos(a1) * 0.9)));
    const y1 = Math.round(10 + Math.sin(a1) * 2.0);
    const x2 = Math.max(17, Math.min(20, Math.round(19 + Math.cos(a1 + Math.PI) * 0.9)));
    const y2 = Math.round(11 + Math.sin(a1 + Math.PI) * 2.0);

    // 左の六角風雪結晶
    spark(x1, y1, P.w); spark(x1 - 1, y1, P.B); spark(x1 + 1, y1, P.B);
    spark(x1, y1 - 1, P.B); spark(x1, y1 + 1, P.B);
    // 右の六角風雪結晶
    spark(x2, y2, P.w); spark(x2 - 1, y2, P.B); spark(x2 + 1, y2, P.B);
    spark(x2, y2 - 1, P.B); spark(x2, y2 + 1, P.B);

    // きらめく細かな氷粒
    if (f % 12 < 5) spark(15, 4 + bob, P.w);
    if (f % 16 < 6) spark(6, 5 + bob, P.l);
    if (f % 20 < 5) spark(11, 20, P.w);

    flush();
    return canvas;
  };
})();
return mon_frost_spirit_8bit;
},
function(){
const mon_baby_dragon_blue_8bit = (() => {
  // 青い子竜 12fps・48コマ
  const S = 24, N = 48;
  const K = "#14264f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#2a7de0", B: "#5cb8ff", l: "#b3ecff", d: "#194a99",
    w: "#fffcf5", a: "#cfe2ff", e: "#18213d",
    h: "#e8f2ff", c: "#9cb5d9"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    ".h..h..",
    "cB..B..",
    ".BBBBb.",
    "BBBBewB",
    "BBBBBBl",
    ".bBBbb."
  ];
  const body = [
    "...BBB.",
    "..BBww.",
    ".bBBww.",
    "dbBBwa.",
    "ddBBaa.",
    ".dB..B.",
    ".dd..d."
  ];
  const wingUp = [
    "lB...",
    "lBB..",
    ".lBB.",
    "..bB."
  ];
  const wingDown = [
    "..bB.",
    ".lBB.",
    "lBB..",
    "lB..."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const flap = Math.sin(f * Math.PI / 6) > 0;
    const bob = Math.sin(f * Math.PI / 12) > 0.55 ? -1 : 0;

    // 尻尾（翼と重ならないよう低くカール）
    px(3, 17 + bob, P.l); px(4, 18 + bob, P.B); px(5, 18 + bob, P.b);
    px(6, 17 + bob, P.b); px(7, 17 + bob, P.d);

    // ぱたぱた羽ばたく翼
    draw(flap ? wingUp : wingDown, 4, (flap ? 7 : 9) + bob);

    // 体と白いお腹
    draw(body, 7, 11 + bob);
    // 頭と角
    draw(head, 9, 4 + bob);
    if (f >= 32 && f <= 34) { px(13, 7 + bob, P.B); px(14, 7 + bob, P.B); }

    // 背中の小さなトゲ
    px(8, 12 + bob, P.h); px(7, 14 + bob, P.h);

    // 口元からぽっと吐く白い冷気粒（0フレーム目からくっきり表示）
    const bCycle = (f + 4) % 24;
    if (bCycle >= 2 && bCycle <= 18) {
      const t = (bCycle - 2) / 16;
      const bx = Math.round(17 + t * 4);
      const by = Math.round(8 + bob + Math.sin(t * Math.PI) * -1.4);
      spark(bx, by, t < 0.55 ? P.w : P.l);
      if (bCycle >= 4 && bCycle <= 15) spark(bx - 1, by + 1, P.l);
    }
    if (f % 16 < 6) spark(20, 6 + bob, P.w);

    flush();
    return canvas;
  };
})();
return mon_baby_dragon_blue_8bit;
},
function(){
const mon_treasure_ghost_8bit = (() => {
  // 金貨おばけ 12fps・48コマ
  const S = 24, N = 48;
  const K = "#262847";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", l: "#e4edff", s: "#b8c9e8",
    e: "#1f2440", p: "#ff99b8", m: "#2c3457",
    g: "#f7c224", G: "#fff08a", o: "#c47c14", d: "#8c510d",
    r: "#ff2e58", R: "#ff9eb3"
  };
  let buf = [], fx = [];
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function draw(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, P[r[i]]);
    }
  }
  function spark(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of fx) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const ghost = [
    "...wwww...",
    "..wwwwww..",
    ".wwwwwwwl.",
    ".wewwwewl.",
    ".wpwwwwpl.",
    ".wwmmmmwl.",
    ".lwwmmwws.",
    ".llwwwwss."
  ];
  const coins = [
    "...Gg.gG..rR..",
    "..gGogGgo.rr..",
    ".Gg.gG.gG.gGg.",
    "gGogGogGogGogG",
    "odgGodgGodgGod",
    ".odgGodgGoddo."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");
    fx = [];
    const floatY = Math.round(Math.sin(f * Math.PI / 12) * 1.1);
    const wave = Math.sin(f * Math.PI / 8) > 0 ? -1 : 0;

    // ふわりと浮かぶ白いお化け
    const gy = 5 + floatY;
    draw(ghost, 7, gy);
    if (f >= 30 && f <= 32) {
      px(9, gy + 3, P.w); px(13, gy + 3, P.w);
    }
    // ちょこんと動く両手
    px(6, gy + 4 + wave, P.w); px(5, gy + 4 + wave, P.l);
    px(17, gy + 4 - wave, P.l); px(18, gy + 4 - wave, P.s);

    // 前に重なる金貨の山と小さな赤い宝石
    draw(coins, 5, 14);
    px(6, 17, P.G); px(10, 16, P.G); px(14, 17, P.G);

    // きらめく金貨と宝石の輝き
    const p = f % 24;
    if (p < 7) {
      spark(6, 13, P.w);
      spark(16, 12, P.R);
    }
    if (p >= 8 && p < 15) {
      spark(11, 15, P.G);
      spark(18, 16, P.w);
    }
    if (p >= 16) {
      spark(14, 14, P.w);
      spark(8, 17, P.G);
    }
    if (f % 16 < 5) spark(18, 4 + floatY, P.w);

    flush();
    return canvas;
  };
})();
return mon_treasure_ghost_8bit;
}
]);
