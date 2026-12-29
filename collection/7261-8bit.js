window.pixelBatch("7261-8bit",[
function(){
const folder_color_tab_clip_8bit = (() => {
  // 見出し色分けの矢印クリップ束　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const CLIPS = [
    { cx: 5,  pal: { a: "#7d1626", b: "#ea464d", c: "#ff8d80", d: "#ffd6cc" } },
    { cx: 9,  pal: { a: "#8c5c0c", b: "#f2c330", c: "#ffea78", d: "#fff9c4" } },
    { cx: 13, pal: { a: "#124f38", b: "#3eb364", c: "#8ce696", d: "#d2ffd2" } },
    { cx: 17, pal: { a: "#183478", b: "#4d92ed", c: "#9cd0ff", d: "#dff0ff" } }
  ];
  const METAL = { m: "#5d6887", s: "#c4d0e6", h: "#f0f6ff", k: "#251728" };
  const BASE_PAL = {
    p: "#fffcf5", P: "#ede8de", q: "#b2a89e",
    f: "#d4a874", F: "#a87c4e", t: "#7a5634", g: "#f2c330",
    R: "#ea464d", Y: "#f2c330", G: "#3eb364", B: "#4d92ed"
  };

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function art(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function drawClip(info, hop, spark) {
    const by = 6 - hop;
    const p = Object.assign({}, info.pal, METAL);
    layer((b) => {
      // 上向きの矢印型カラー金属タブと銀のクリップ足
      art(b, info.cx - 1, by, [
        ".d.",
        "cbd",
        "cba",
        "cba",
        "csa",
        ".s.",
        "msm"
      ], p);
      if (hop > 0) {
        // 飛び上がった時の小さな矢印の翼
        px(b, info.cx - 2, by + 2, info.pal.c);
        px(b, info.cx + 2, by + 2, info.pal.a);
      }
    }, K);
    if (spark) {
      post.push([info.cx + 1, by - 1, W]);
      if (spark > 1) {
        post.push([info.cx, by - 1, info.pal.d]);
        post.push([info.cx + 2, by - 1, info.pal.d]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const seg = 12;
    const active = Math.floor(f / seg);
    const local = f % seg;

    // クラフト紙フォルダと白い見出しカードの束
    layer((b) => {
      art(b, 3, 12, [
        "ppppppppppppppppp",
        "PPPPqPPPqPPPqPPPP",
        "PqRRqYYYqGGGqBBqP",
        "fffffffffffffffff",
        "FFgFFFFFFFFFFFgFF",
        "FFFFFFFFFFFFFFFFF",
        "ttttttttttttttttt"
      ], BASE_PAL);
    }, K);

    // 奥に並ぶ3本を描き、跳ねる1本を最後に手前へ描く
    const order = [0, 1, 2, 3].filter((i) => i !== active).concat([active]);
    for (const i of order) {
      let hop = 0;
      let spark = 0;
      if (i === active) {
        hop = Math.round(Math.sin(local / seg * Math.PI) * 3);
        if (local >= 4 && local <= 7) spark = (local === 5 || local === 6) ? 2 : 1;
      }
      drawClip(CLIPS[i], hop, spark);
    }

    // 紙の端を留める銀の爪を前面に配置
    CLIPS.forEach((info, i) => {
      const hop = i === active ? Math.round(Math.sin(local / seg * Math.PI) * 3) : 0;
      const cy = 12 - hop;
      if (hop === 0) {
        px(g, info.cx - 1, cy + 1, METAL.h);
        px(g, info.cx, cy + 1, METAL.s);
        px(g, info.cx + 1, cy + 1, METAL.m);
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return folder_color_tab_clip_8bit;
},
function(){
const pinecone_hedgehog_kin_8bit = (() => {
  // 松ぼっくりの鱗を纏う森の小獣　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const PAL = {
    a: "#331914", b: "#592b1d", c: "#874427", d: "#b86b3a", e: "#e6a462",
    s: "#8f5f4c", t: "#ba886c", u: "#e3ba98", v: "#f7dfc4",
    p: "#e88882", n: "#3b2024", w: "#fffefd",
    l: "#174727", m: "#28783c", g: "#52b850", h: "#9ee874", y: "#e0ffad"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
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

  function render(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const sway = Math.sin(ph) > 0.35 ? 1 : Math.sin(ph) < -0.35 ? -1 : 0;
    const blink = f === 22 || f === 23;
    const sniff = (f === 7 || f === 10 || f === 31 || f === 34) ? -1 : 0;

    // 頭頂の若葉（風でそよぐ）
    px(11 + sway, 4 + bob, PAL.y);
    px(12 + sway, 4 + bob, PAL.h);
    px(11, 5 + bob, PAL.g);
    px(13, 5 + bob, PAL.m);
    px(14 + sway, 4 + bob, PAL.h);
    px(15 + sway, 4 + bob, PAL.g);
    px(13, 6 + bob, PAL.l);

    // 左・右の鱗の間から覗く若葉
    px(7, 9 + bob - Math.max(0, sway), PAL.h);
    px(8, 10 + bob, PAL.g);
    px(19, 11 + bob + sway, PAL.h);
    px(20, 10 + bob + sway, PAL.g);
    px(18, 12 + bob, PAL.m);

    // 松ぼっくりの鱗が重なる体
    art(8, 7 + bob, [
      "...eedc...",
      "..edcbcb..",
      ".edebedcb.",
      ".dcbcbcca.",
      "edebedebea",
      "dcbcbccbca",
      "cdedebedba",
      ".bcbcbcca.",
      "..acbcba..",
      "...abba..."
    ]);

    // 後ろ足（小さく下に見せる）
    px(11, 18, PAL.u); px(12, 18, PAL.s);
    px(15, 18, PAL.u); px(16, 18, PAL.s);

    // 左側に覗く森の小獣の顔・耳・前足
    art(4, 12 + bob, [
      "..vvuu.",
      ".vuuvup",
      "vuuuuup",
      "tutttus",
      ".suts.."
    ]);
    // 丸い鼻先（ひくひく上下）
    px(3, 14 + bob + sniff, PAL.n);
    px(4, 14 + bob + sniff, PAL.v);
    px(4, 15 + bob + sniff, PAL.t);
    // 目の瞬き
    if (blink) {
      px(7, 14 + bob, K);
      px(8, 14 + bob, K);
    } else {
      px(7, 13 + bob, PAL.w);
      px(7, 14 + bob, K);
      px(8, 13 + bob, K);
      px(8, 14 + bob, K);
    }
    // ちょこんとした前足
    px(6, 18, PAL.v);
    px(7, 18, PAL.u);
    px(8, 18, PAL.s);

    // ふわっと浮かぶ森の光の粒
    const my = 10 - (f % 16);
    if (my >= 3 && my <= 9) {
      px(5 + (f % 6 < 3 ? 0 : 1), my, f % 16 > 10 ? PAL.h : "#fff7b8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    render(f);
    flush();
    return canvas;
  };
})();
return pinecone_hedgehog_kin_8bit;
},
function(){
const hot_lemon_black_tea_cup_8bit = (() => {
  // 輪切りレモン入りのガラス紅茶杯　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#46618c", b: "#749ac4", c: "#aad0f0", d: "#d8eeff", e: "#f6fcff",
    t: "#4d110a", r: "#85220c", o: "#c24412", u: "#e8781f", m: "#ffb94a", n: "#ffe08a",
    y: "#fadc20", z: "#fff475", p: "#ffe43b", q: "#fff58c", k: "#9c6004", w: "#fffefd"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(x + i, y + j, PAL[ch]);
      }
    });
  }
  function steam(x, y, h, f, phase) {
    for (let k = 0; k < h; k++) {
      const cyc = (k - Math.floor(f / 3) + phase + 48) % 6;
      if (cyc >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + phase) * 0.7);
      const sy = y - k;
      dot(sx, sy, cyc === 0 ? "#c8d6f0" : "#f5f8ff");
      if (k < h - 1 && cyc === 2) dot(sx + 1, sy, "#9ca8c9");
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const ph = f / N * Math.PI * 2;
    const wave = Math.sin(ph) > 0.3 ? 1 : Math.sin(ph) < -0.3 ? -1 : 0;

    // 透明耐熱ガラスの本体
    art(4, 9, [
      ".eeeeeeeeeeee.",
      "edbbbccbbbbdbe",
      "edouuuuuuuodbe",
      "edouooooouocba",
      "edooooooooocba",
      "edrorrrrrrrcba",
      "edrrrrrrrrrcba",
      ".drrrrrrrrrba.",
      ".etrrrrrrrrba.",
      "..eddddddcba..",
      "..abbbbbbbba.."
    ]);

    // ガラス右側の丸い取っ手
    art(17, 11, [
      "ee.",
      ".ce",
      ".bc",
      ".bc",
      ".ba",
      "aa."
    ]);

    // 紅茶の表面に浮かぶ輪切りレモン（ゆらゆら上下）
    const ly = 10 + (wave > 0 ? 1 : 0);
    art(7, ly, [
      ".kzzzzk.",
      "kyqwpqyk",
      ".kyypyk."
    ]);
    // 液面越しに透けるレモン色
    px(8, 13 + (wave > 0 ? 1 : 0), PAL.k);
    px(9, 13 + (wave > 0 ? 1 : 0), PAL.m);
    px(10, 13 + (wave > 0 ? 1 : 0), PAL.p);
    px(11, 13 + (wave > 0 ? 1 : 0), PAL.m);
    px(12, 13 + (wave > 0 ? 1 : 0), PAL.k);

    // 液面の揺らぎハイライト
    px(6 + (wave >= 0 ? 0 : 1), 11, PAL.n);
    px(15 - (wave <= 0 ? 0 : 1), 11, PAL.m);

    // ガラス左面の縦の反射ハイライトと光沢の走り
    for (let y = 11; y <= 17; y++) px(5, y, PAL.e);
    if (f >= 12 && f <= 20) {
      const gy = 10 + Math.floor((f - 12) * 0.9);
      px(6, gy, W);
      if (f >= 15 && f <= 17) px(7, gy, W);
    }

    // 立ち上る白い湯気（3本）
    steam(7, 7, 5, f, 0);
    steam(10, 6, 5, f, 2);
    steam(14, 7, 5, f, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return hot_lemon_black_tea_cup_8bit;
},
function(){
const amethyst_rune_orbit_fx_8bit = (() => {
  // 紫の結晶片が周回する守護軌道　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const ORB = ["#421d6b", "#7538ad", "#b569eb", "#e8baff", "#fff5ff"];
  const GEM_B = ["#361452", "#5d268c", "#8c44c7", "#c484f2"];
  const GEM_F = ["#4c1c75", "#8632c4", "#c462f5", "#f0b0ff", "#ffffff"];

  const CX = 11.5, CY = 11.5;
  const RX = 8.0, RY = 4.6;
  const TILT = -0.44;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);

  function orbitPt(a, rx = RX, ry = RY) {
    const ex = Math.cos(a) * rx;
    const ey = Math.sin(a) * ry;
    return [CX + ex * CT - ey * ST, CY + ex * ST + ey * CT];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function drawShard(cx, cy, front, flash) {
    const ramp = front ? GEM_F : GEM_B;
    const x = Math.round(cx), y = Math.round(cy);
    if (flash > 0.65) {
      px(x, y - 1, W);
      px(x - 1, y, W); px(x, y, W); px(x + 1, y, ramp[3]);
      px(x, y + 1, ORB[4]);
      dot(x, y - 2, ORB[4]);
      dot(x - 2, y, ORB[3]);
      dot(x + 2, y, ORB[3]);
      return;
    }
    px(x, y - 1, front ? W : ramp[3]);
    px(x - 1, y, ramp[front ? 3 : 2]);
    px(x, y, ramp[front ? 2 : 1]);
    px(x + 1, y, ramp[front ? 1 : 0]);
    px(x, y + 1, ramp[0]);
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
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const rot = f / N * Math.PI * 2;

    // 軌道の奥半分（細く軽やかに）
    for (let i = 0; i < 40; i++) {
      const a = Math.PI + i / 40 * Math.PI;
      const [x, y] = orbitPt(a);
      px(x, y, (i + f) % 7 < 2 ? ORB[3] : ORB[1]);
    }

    // 中央で脈動する守護の核
    const pulse = Math.sin(rot * 2) > 0.2;
    px(11, 11, W); px(12, 11, ORB[3]);
    px(11, 12, ORB[3]); px(12, 12, ORB[2]);
    if (pulse) {
      px(11, 10, ORB[4]); px(10, 11, ORB[3]);
      px(13, 12, ORB[2]); px(12, 13, ORB[2]);
    }

    // 6つの菱形アメジスト光片の位置計算
    const shards = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      const [x, y] = orbitPt(a);
      const apex = Math.max(0, 1 - (y - (CY - 5.6)) / 2.8);
      shards.push({ x, y, a, front: Math.sin(a) >= 0, flash: apex * apex });
    }

    // 奥の結晶片
    shards.filter((s) => !s.front).sort((p, q) => p.y - q.y).forEach((s) => {
      const [tx, ty] = orbitPt(s.a - 0.24);
      px(tx, ty, ORB[3]);
      drawShard(s.x, s.y, false, s.flash);
    });

    // 軌道の手前半分
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI;
      const [x, y] = orbitPt(a);
      px(x, y, (i + f) % 7 < 3 ? ORB[4] : ORB[2]);
    }

    // 手前の結晶片
    shards.filter((s) => s.front).sort((p, q) => p.y - q.y).forEach((s) => {
      const [tx, ty] = orbitPt(s.a - 0.22);
      px(tx, ty, ORB[4]);
      drawShard(s.x, s.y, true, 0);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return amethyst_rune_orbit_fx_8bit;
},
function(){
const cliffside_white_village_8bit = (() => {
  // 青い海を見下ろす白い段々街　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const SKY = ["#2c78cf", "#4ba1e6", "#82ccf7", "#c6eeff"];
  const SEA = ["#0c346b", "#144d96", "#1e6ec4", "#3b9de0", "#7ad2f5"];
  const CLIFF = ["#422b2e", "#6b433b", "#96614e", "#c28c6e"];
  const WHT = ["#98a8c7", "#c8d6eb", "#ebf2ff", "#ffffff"];
  const DOME = ["#143880", "#2258b5", "#3f87e8", "#88c6ff"];
  const FLOWER = ["#e83c8a", "#ff8cc0"];
  const GOLD = "#ffd95e";

  const X0 = 3, Y0 = 4, X1 = 20, Y1 = 19;
  function inside(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    if ((x === X0 || x === X1) && (y === Y0 || y === Y1)) return false;
    return true;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y) && c) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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

  function render(f) {
    // 鮮やかな青空（y: 4..9）
    for (let y = Y0; y <= 9; y++) {
      const c = y <= 5 ? SKY[0] : y <= 7 ? SKY[1] : y === 8 ? SKY[2] : SKY[3];
      for (let x = X0; x <= X1; x++) px(x, y, c);
    }
    // ゆっくり流れる白い雲
    const cx = 10 + ((Math.floor(f / 8)) % 9);
    rect(cx, 6, 4, 1, "#ffffff");
    rect(cx + 1, 5, 2, 1, "#ffffff");

    // 深い紺碧の海（y: 10..19）
    for (let y = 10; y <= Y1; y++) {
      const c = y <= 11 ? SEA[0] : y <= 14 ? SEA[1] : y <= 17 ? SEA[2] : SEA[3];
      for (let x = X0; x <= X1; x++) px(x, y, c);
    }
    // 水平線のきらめき
    for (let x = 11; x <= X1; x++) px(x, 10, SEA[4]);

    // 遠くの小さなヨット
    const by = 11 + (Math.sin(f / N * Math.PI * 2) > 0.4 ? 0 : 1);
    px(17, by, "#ffffff");
    px(17, by + 1, "#4a2e28");
    px(18, by + 1, "#4a2e28");

    // 海面に絶えず踊る白い陽光のきらめき
    const glints = [
      [13, 12, 0], [16, 13, 3], [19, 12, 6], [14, 15, 9],
      [18, 16, 12], [15, 18, 4], [12, 17, 10], [19, 18, 1],
      [16, 16, 7], [13, 14, 14]
    ];
    for (const [gx, gy, off] of glints) {
      const ph = (f + off * 2) % 12;
      if (ph < 3) px(gx, gy, "#ffffff");
      else if (ph === 4) px(gx, gy, SEA[4]);
    }

    // 右下へ落ちる茶褐色の崖
    for (let y = 11; y <= Y1; y++) {
      const edge = 9 + Math.floor((y - 10) * 0.45);
      for (let x = X0; x <= edge; x++) {
        px(x, y, x === edge ? CLIFF[0] : ((x + y) % 3 === 0 ? CLIFF[2] : CLIFF[1]));
      }
      // 崖の根元の白波
      const foam = (f + y * 3) % 12 < 6;
      px(edge + 1, y, foam ? "#ffffff" : "#9ce4ff");
    }

    // 崖の上の青い丸屋根の教会と金の十字架
    px(5, 5, GOLD);
    rect(4, 6, 3, 2, DOME[2]);
    px(4, 6, DOME[3]); px(6, 7, DOME[0]);
    // 上段の白い家々
    rect(3, 8, 5, 3, WHT[3]);
    rect(7, 8, 1, 3, WHT[0]);
    px(4, 9, DOME[0]); px(6, 9, DOME[0]);

    rect(8, 9, 3, 3, WHT[3]);
    px(10, 9, WHT[1]); px(10, 10, WHT[0]); px(10, 11, WHT[0]);
    px(9, 10, DOME[0]);

    // 中段と下段の段々家屋
    rect(3, 12, 5, 3, WHT[3]);
    rect(7, 12, 1, 3, WHT[0]);
    px(4, 13, DOME[0]); px(6, 13, DOME[1]);

    rect(8, 13, 3, 3, WHT[2]);
    px(9, 14, DOME[0]); px(10, 14, WHT[0]); px(10, 15, WHT[0]);

    rect(4, 16, 5, 3, WHT[3]);
    rect(8, 16, 1, 3, WHT[0]);
    px(5, 17, DOME[0]); px(7, 17, DOME[0]);

    rect(9, 17, 3, 2, WHT[3]);
    px(10, 18, DOME[0]);

    // 青く塗られた階段の道筋
    const stairs = [[7, 11], [8, 12], [7, 13], [8, 14], [9, 15], [8, 16], [9, 17], [10, 18]];
    for (const [sx, sy] of stairs) px(sx, sy, DOME[2]);

    // 鮮やかなブーゲンビリアの花点
    const sw = Math.sin(f / N * Math.PI * 2 * 2) > 0.4 ? 1 : 0;
    px(6 + sw, 11, FLOWER[0]);
    px(7, 15, FLOWER[1]);
    px(10, 16, FLOWER[0]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    render(f);
    flush();
    return canvas;
  };
})();
return cliffside_white_village_8bit;
},
function(){
const magnetic_grapple_anchor_8bit = (() => {
  // 四本爪が開く銀の投げ鉤錨　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const ROPE = ["#59351e", "#8a5430", "#c2864a", "#ebc07c"];
  const STEEL = ["#2b3347", "#4f5e7d", "#879aba", "#c4d4eb", "#f2f8ff"];
  const BACK = ["#202738", "#3d4a66", "#66789c", "#9eb0cf"];
  const MAG = ["#1e408a", "#3d82de", "#86d0ff", "#e8fbff"];

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function drawClaw(dir, openT, isBack, flash) {
    const ramp = isBack ? BACK : STEEL;
    const x0 = 11 + (dir > 0 ? 1 : 0) + dir;
    const y0 = isBack ? 15 : 17;
    const reach = isBack ? Math.round(2 + openT * 2.5) : Math.round(3 + openT * 4);
    const drop = isBack ? 4 : 5;
    layer((b) => {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const it = 1 - t;
        const px0 = x0;
        const px1 = x0 + dir * reach;
        const px2 = x0 + dir * reach;
        const py0 = y0;
        const py1 = y0 + (openT > 0.35 ? 1 : 0);
        const py2 = y0 - drop;
        const cx = it * it * px0 + 2 * it * t * px1 + t * t * px2;
        const cy = it * it * py0 + 2 * it * t * py1 + t * t * py2;
        const sheen = flash && Math.abs((cx + cy) - flash) < 2.2;
        const c = sheen ? W : (t > 0.72 ? ramp[ramp.length - 1] : t > 0.35 ? ramp[2] : ramp[1]);
        px(b, cx, cy, c);
        if (!isBack && t < 0.55) px(b, cx, cy + 1, sheen ? MAG[2] : ramp[0]);
      }
      // 内向きの鋭い返し爪
      px(b, x0 + dir * (reach - 1), y0 - drop + 1, flash ? W : ramp[ramp.length - 1]);
    }, K);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const tShift = (f + 4) % N;
    let openT = 0;
    if (tShift < 8) openT = 1 - Math.pow(1 - tShift / 7, 3);
    else if (tShift < 28) openT = 1;
    else if (tShift < 36) openT = Math.pow(1 - (tShift - 28) / 7, 2);
    const flash = (tShift >= 11 && tShift <= 25) ? 14 + (tShift - 11) * 1.4 : 0;

    // 左上から伸びる頑丈な縄と結び目
    layer((b) => {
      px(b, 6, 4, ROPE[2]); px(b, 7, 4, ROPE[3]); px(b, 8, 4, ROPE[2]);
      px(b, 5, 5, ROPE[1]); px(b, 9, 5, ROPE[3]); px(b, 10, 5, ROPE[2]);
      px(b, 6, 6, ROPE[2]); px(b, 10, 6, ROPE[3]); px(b, 11, 6, ROPE[2]); px(b, 12, 6, ROPE[1]);
    }, K);

    // 鋼の吊り輪（穴あき）
    layer((b) => {
      px(b, 10, 7, STEEL[4]); px(b, 13, 7, STEEL[3]);
      px(b, 10, 8, STEEL[2]); px(b, 13, 8, STEEL[1]);
      px(b, 11, 9, STEEL[1]); px(b, 12, 9, STEEL[0]);
    }, K);

    // 奥の2本の銀爪（3本目・4本目）
    drawClaw(-1, openT, true, flash);
    drawClaw(1, openT, true, flash);

    // 中央の鋼シャフトと光る磁石リング帯
    layer((b) => {
      for (let y = 9; y <= 17; y++) {
        px(b, 11, y, STEEL[4]);
        px(b, 12, y, STEEL[1]);
      }
      const lit = openT > 0.8 && (f % 6 < 3);
      for (let x = 10; x <= 13; x++) {
        px(b, x, 12, lit ? MAG[3] : MAG[2]);
        px(b, x, 13, MAG[0]);
      }
      // 4本爪を束ねる丸いヒンジ台座
      px(b, 10, 17, STEEL[3]); px(b, 11, 17, STEEL[4]); px(b, 12, 17, STEEL[2]); px(b, 13, 17, STEEL[0]);
      px(b, 11, 18, STEEL[1]); px(b, 12, 18, STEEL[0]);
    }, K);

    // 手前の2本の銀爪（1本目・2本目）
    drawClaw(-1, openT, false, flash);
    drawClaw(1, openT, false, flash);

    // 爪が開き切った時の鋭い輝き
    if (tShift === 7 || tShift === 8) {
      post.push([11, 17, W]);
      post.push([12, 17, MAG[2]]);
    }
    if (tShift >= 16 && tShift <= 20) {
      post.push([18, 12, W]);
      if (tShift === 18) {
        post.push([17, 12, MAG[2]]);
        post.push([19, 12, MAG[2]]);
        post.push([18, 11, MAG[2]]);
        post.push([18, 13, MAG[2]]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return magnetic_grapple_anchor_8bit;
},
function(){
const dried_lavender_wreath_8bit = (() => {
  // 紫が香るドライラベンダーの輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    s: "#2c4239", g: "#4f7060", m: "#7da38e", h: "#b5d6c1",
    a: "#381c4a", b: "#603480", c: "#915eb8", d: "#c292e6", e: "#ead0ff",
    w: "#755138",
    l: "#664b33", n: "#947352", o: "#c4a47c", p: "#e8cfa8", q: "#fcf0d4"
  };

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function art(buf, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(buf, x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !g[y * S + x]) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const ph = f / N * Math.PI * 2;
    const sw1 = Math.sin(ph) > 0.35 ? 1 : Math.sin(ph) < -0.35 ? -1 : 0;
    const sw2 = Math.sin(ph - 0.9) > 0.35 ? 1 : Math.sin(ph - 0.9) < -0.35 ? -1 : 0;

    // 吊り紐と銀緑・紫ラベンダーの丸いリース
    layer((b) => {
      px(b, 11, 2, PAL.p); px(b, 12, 2, PAL.o);
      px(b, 10, 3, PAL.o); px(b, 13, 3, PAL.n);
      art(b, 4, 4, [
        "....hecech..d...",
        "...mebdcdedcm...",
        "..hdcmh.gwcdeh..",
        ".decm.....gmdbd.",
        ".cbdg.....mcbca.",
        "hdbm.......gdcdh",
        "ecbm.......mbcbe",
        ".bdmg.....gmcbm.",
        ".acbw.....hbdb..",
        "..hcdghgmhcdbh..",
        "...mdbecdcbcm...",
        ".....gcbdbg....."
      ]);
    }, K);

    // そよ風に揺れる生成り麻リボンの垂れ
    layer((b) => {
      px(b, 10, 16, PAL.o);
      px(b, 9, 17, PAL.p); px(b, 10, 17, PAL.n);
      px(b, 9 + sw1, 18, PAL.p); px(b, 8 + sw1, 18, PAL.o);
      px(b, 8 + sw1, 19, PAL.n); px(b, 9 + sw1, 19, PAL.p);
      px(b, 7 + sw1, 20, PAL.p);

      px(b, 13, 16, PAL.o);
      px(b, 13, 17, PAL.n); px(b, 14, 17, PAL.o);
      px(b, 14 + sw2, 18, PAL.o); px(b, 15 + sw2, 18, PAL.l);
      px(b, 14 + sw2, 19, PAL.p); px(b, 15 + sw2, 19, PAL.n);
      px(b, 16 + sw2, 20, PAL.o);
    }, K);

    // 麻リボンの結び輪と中央の結び目
    layer((b) => {
      art(b, 8, 15, [
        ".qp.q.po.",
        "polqonpln"
      ]);
    }, K);

    // ほのかに漂う紫の香りの粒
    const t1 = f % 24;
    if (t1 < 12) post.push([3, 7 - Math.floor(t1 / 3), t1 < 4 || t1 > 8 ? PAL.d : PAL.e]);
    const t2 = (f + 12) % 24;
    if (t2 < 12) post.push([20, 9 - Math.floor(t2 / 3), t2 < 4 || t2 > 8 ? PAL.d : PAL.e]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return dried_lavender_wreath_8bit;
},
function(){
const cordless_ice_shaver_hand_8bit = (() => {
  // 手持ち式のコードレス氷削り器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const PAL = {
    a: "#285685", b: "#4c8ec2", c: "#7bc2ed", d: "#b8e6fc", e: "#ebfbff",
    s: "#39455c", m: "#667896", r: "#9eb0c9", h: "#d6e2f2",
    i: "#5c9cd1", j: "#98d4f5", k: "#d4f2ff", w: "#ffffff",
    u: "#1a4ea8", v: "#2d82e6", q: "#5ee3ff", z: "#e8ffff"
  };

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function art(buf, x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && PAL[ch]) px(buf, x + i, y + j, PAL[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !g[y * S + x]) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const ph = f / N * Math.PI * 2;
    const lit = Math.sin(ph * 2) > 0.1;
    const jx = f % 6 < 3 ? 0 : 1;

    // 下の吐き出し口からさらさら落ちる細雪氷
    layer((b) => {
      for (let k = 0; k < 5; k++) {
        const y = 16 + k;
        const spread = 1 + Math.floor(k * 0.38);
        for (let dx = -spread; dx <= spread; dx++) {
          const hash = ((dx * 7 + k * 13 - f * 3) % 7 + 7) % 7;
          if (k > 2 && hash > 3) continue;
          const x = 11 + dx + (k % 2 === 0 && (f % 4 < 2) ? 1 : 0);
          px(b, x, y, hash < 3 ? W : "#c9ebff");
        }
      }
    }, "#7a9ec4");

    // 舞い散る白い氷粒
    for (let i = 0; i < 6; i++) {
      const cyc = (f + i * 4) % 16;
      const side = i % 2 === 0 ? -1 : 1;
      const fx = 11 + side * (3 + Math.floor(cyc * 0.22));
      const fy = 16 + Math.floor(cyc * 0.28);
      if (fy <= 20 && fx >= 4 && fx <= 18) dot(fx, fy, cyc % 4 < 2 ? W : "#b8e6fc");
    }

    // 水色のスリム縦型ボディ・透明氷室・銀の刃口
    layer((b) => {
      art(b, 8, 4, [
        "..edcc..",
        ".edcbbc.",
        "edcccbba",
        "edcccbbb",
        "edcccbba",
        "hhhhmmss",
        "ejwkjkja",
        "ejkjkwka",
        "ekjwkkja",
        "abbbbbba",
        ".hrmmms.",
        ".hrmmms."
      ]);
      // 氷室の中の氷ブロックをわずかに震わせる
      px(b, 10 + jx, 11, W);
      px(b, 13 - jx, 12, W);
      // バッテリー緑LED点
      px(b, 14, 6, f % 16 < 12 ? "#6bffb8" : "#1c6b4d");
      // 右側面の持ち手フィン
      px(b, 16, 6, PAL.c);
      px(b, 16, 7, PAL.b);
      px(b, 16, 8, PAL.a);
    }, K);

    // 上部の青い電源ボタン（周期的に点灯）
    px(g, 11, 6, lit ? PAL.z : PAL.q);
    px(g, 12, 6, lit ? PAL.q : PAL.v);
    px(g, 11, 7, lit ? PAL.q : PAL.v);
    px(g, 12, 7, lit ? PAL.v : PAL.u);
    if (lit) {
      dot(6, 6, PAL.q);
      dot(7, 4, PAL.z);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return cordless_ice_shaver_hand_8bit;
},
function(){
const bolero_cropped_jacket_8bit = (() => {
  // 金縁飾りの赤い短丈ボレロ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const R = ["#470a18", "#82142b", "#c4233b", "#eb4656", "#ff8784"];
  const L = ["#2b0712", "#4d1022", "#701a32"];
  const G = ["#70420a", "#b87414", "#f0b636", "#fff096"];

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.35 ? -1 : 0;
    const flare = Math.round((Math.sin(ph * 2 - 0.5) + 1) * 0.5 * 2); // 0..2
    const cuffLift = Math.sin(ph * 2 + 0.6) > 0.45 ? -1 : 0;
    const glint = (f * 2) % N;

    // 奥に見える深いワインレッドの裏地
    layer((b) => {
      for (let y = 6 + bob; y <= 14 + bob; y++) {
        for (let x = 8; x <= 15; x++) {
          px(b, x, y, Math.abs(x - 11.5) < 1.5 ? L[0] : (y < 8 + bob ? L[2] : L[1]));
        }
      }
      px(b, 11, 7 + bob, G[2]); px(b, 12, 7 + bob, G[1]);
    }, K);

    // 左右のパフスリーブと金刺繍の袖口
    for (const dir of [-1, 1]) {
      const shx = dir < 0 ? 7 : 16;
      const out = flare > 0 ? dir : 0;
      layer((b) => {
        for (let y = 6 + bob; y <= 15 + bob + cuffLift; y++) {
          const t = (y - (6 + bob)) / 9;
          const cx = shx + dir * (t > 0.3 ? 2 : 1) + (t > 0.55 ? out : 0);
          px(b, cx - dir, y, y < 8 + bob ? R[4] : R[1]);
          px(b, cx, y, y < 9 + bob ? R[3] : R[2]);
          px(b, cx + dir, y, y > 11 + bob ? R[1] : R[2]);
        }
        // 肩の金モール
        px(b, shx, 6 + bob, G[3]);
        px(b, shx + dir, 6 + bob, G[2]);
        // 袖口の二重金縁飾り
        const cfx = shx + dir * 2 + out;
        const cfy = 14 + bob + cuffLift;
        for (let dx = -1; dx <= 1; dx++) {
          px(b, cfx + dx, cfy, G[3]);
          px(b, cfx + dx, cfy + 1, G[1]);
        }
      }, K);
    }

    // 立ち襟（赤い生地と金縁）
    layer((b) => {
      for (let x = 8; x <= 15; x++) {
        px(b, x, 5 + bob, x <= 11 ? G[3] : G[2]);
        px(b, x, 6 + bob, R[2]);
      }
      px(b, 7, 6 + bob, G[2]); px(b, 16, 6 + bob, G[1]);
    }, K);

    // 開閉しながら揺れる左右の前身頃（金糸の縁取り付き）
    for (const dir of [-1, 1]) {
      const cx0 = dir < 0 ? 10 : 13;
      const spread = dir * flare;
      layer((b) => {
        for (let dy = 0; dy <= 8; dy++) {
          const y = 7 + bob + dy;
          const inner = Math.round(cx0 + dir * Math.floor(dy * 0.42) + (dy >= 4 ? spread * (dy - 3) / 6 : 0));
          const outer = Math.round((dir < 0 ? 8 : 15) + (dy >= 5 ? Math.sign(spread) * (flare > 1 ? 1 : 0) : 0));
          const xStart = Math.min(inner, outer);
          const xEnd = Math.max(inner, outer);
          for (let x = xStart; x <= xEnd; x++) {
            if (dy === 8 && x === outer) continue; // 丸みのある短丈ボレロの裾
            let c = dy < 4 ? R[3] : dy > 6 ? R[0] : R[2];
            if (x === inner) c = dy < 5 ? G[3] : G[2];
            if (dy === 8) c = G[2];
            if (dy === 7 && x === inner + dir) c = G[3];
            px(b, x, y, c);
          }
          // 小さな金の留め飾り
          if (dy === 2 || dy === 5) {
            const gx = inner + dir;
            px(b, gx, y, Math.abs(y - (6 + glint * 0.25)) < 1.2 ? W : G[3]);
            px(b, gx + dir, y, G[1]);
          }
        }
      }, K);
    }

    // 大きく開いた瞬間の金縁きらめき
    if (flare === 2) {
      post.push([7, 16 + bob, W]);
      post.push([16, 16 + bob, G[3]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return bolero_cropped_jacket_8bit;
},
function(){
const stealth_sound_ripple_ui_8bit = (() => {
  // 足音の大きさを示す靴音波紋UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#181629";
  const W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const BEZEL = ["#1d2540", "#34456e", "#5872a8", "#94b4e6", "#d8ebff"];
  const DIAL = ["#0c1326", "#13203d", "#1c2f57", "#274170"];
  const RING = ["#1b58ab", "#2d92e0", "#64d8ff", "#d4faff"];
  const FOOT = ["#96b8e0", "#d4e8ff", "#ffffff"];

  const CX = 11.5, CY = 11.5;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function drawRipple(t) {
    const r = 2.6 + t * 5.0;
    const steps = 28;
    for (let i = 0; i < steps; i++) {
      if (t > 0.72 && i % 3 !== 0) continue;
      if (t > 0.45 && i % 2 === 0) continue;
      const a = i / steps * Math.PI * 2;
      const rx = Math.round(CX + Math.cos(a) * r);
      const ry = Math.round(CY + 0.5 + Math.sin(a) * r * 0.88);
      if (Math.hypot(rx - CX, ry - CY) > 7.4) continue;
      px(rx, ry, t < 0.25 ? RING[3] : t < 0.55 ? RING[2] : t < 0.8 ? RING[1] : RING[0]);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    let sink = 0;
    if (f >= 4 && f < 16) sink = Math.sin((f - 4) / 12 * Math.PI) > 0.55 ? 1 : 0;
    else if (f >= 28 && f < 40) sink = Math.sin((f - 28) / 12 * Math.PI) > 0.65 ? 1 : 0;

    // 暗い紺色の丸型UIバッジ本体（外周ベゼル＋内側文字盤）
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const u = (x - CX) / 9.2;
        const v = (y - CY) / 9.2;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const l = -0.55 * u - 0.55 * v;
        if (d > 0.72) {
          px(x, y, l > 0.42 ? BEZEL[4] : l > 0 ? BEZEL[2] : l > -0.4 ? BEZEL[1] : BEZEL[0]);
        } else {
          px(x, y, d < 0.25 ? DIAL[3] : d < 0.52 ? DIAL[2] : DIAL[1]);
        }
      }
    }
    // 上下左右の計器目盛り
    px(11, 4, BEZEL[4]); px(12, 4, BEZEL[3]);
    px(11, 19, BEZEL[2]); px(12, 19, BEZEL[2]);
    px(4, 11, BEZEL[4]); px(19, 11, BEZEL[2]);

    // 足元から静かに広がって消える青い音輪
    const r1 = ((f - 6 + N) % N) / N;
    const r2 = ((f - 30 + N) % N) / N;
    if (r1 < 0.82) drawRipple(r1 / 0.82);
    if (r2 < 0.82) drawRipple(r2 / 0.82);

    // 浮かび上がり・そっと沈む白い足跡（くっきりした指＋足裏＋かかと）
    const fy = sink;
    if (fy === 0) {
      px(10, 17, DIAL[0]); px(11, 17, DIAL[0]); px(12, 17, DIAL[0]);
    }
    // 隙間を空けて並ぶ丸いつま先（親指〜小指）
    px(9, 6 + fy, W); px(9, 7 + fy, W);
    px(11, 6 + fy, W);
    px(13, 7 + fy, FOOT[1]);
    px(14, 9 + fy, FOOT[1]);
    // 広い前足部
    px(9, 9 + fy, W); px(10, 9 + fy, W); px(11, 9 + fy, W); px(12, 9 + fy, FOOT[1]);
    px(9, 10 + fy, W); px(10, 10 + fy, W); px(11, 10 + fy, W); px(12, 10 + fy, FOOT[1]); px(13, 10 + fy, FOOT[0]);
    px(10, 11 + fy, W); px(11, 11 + fy, FOOT[1]); px(12, 11 + fy, FOOT[0]);
    // 左側がくぼんだ土踏まず
    px(11, 12 + fy, W); px(12, 12 + fy, FOOT[0]);
    // 丸いかかと
    px(10, 14 + fy, W); px(11, 14 + fy, W); px(12, 14 + fy, FOOT[1]);
    px(10, 15 + fy, W); px(11, 15 + fy, FOOT[1]); px(12, 15 + fy, FOOT[0]);
    px(10, 16 + fy, FOOT[1]); px(11, 16 + fy, FOOT[0]);

    // 左上のレンズ反射
    px(6, 5, W); px(5, 6, BEZEL[4]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    render(f);
    flush();
    return canvas;
  };
})();
return stealth_sound_ripple_ui_8bit;
}
]);
