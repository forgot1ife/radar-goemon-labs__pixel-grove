window.pixelBatch("6921-8bit",[
function(){
const wooden_spoke_shave_8bit = (() => {
  // 曲面を削る両手持ちの南京かんな 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    r0: "#591422", r1: "#8f1e30", r2: "#cc3342", r3: "#ee5c58", r4: "#ff9b87",
    i0: "#252e40", i1: "#3a4861", i2: "#546885", i3: "#7e95b3", i4: "#b8cce0",
    s2: "#b4c7de", s3: "#e4effa", s4: "#fffefd",
    b2: "#e0a232", b3: "#ffd466",
    c0: "#a37c52", c1: "#cfb082", c2: "#ebd5ad", c3: "#fff7e3",
    w0: "#4d2b18", w1: "#734226", w2: "#9c5f38", w3: "#c4844f", w4: "#e3ad76"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const pull = Math.round(Math.sin(a) * 0.75);
    const ty = 9 + pull;
    const curlStep = Math.floor(f / 6) % 4;

    // 曲面オーク材（手前の木のアーチ）
    for (let x = 4; x <= 19; x++) {
      const arch = Math.round(((x - 11.5) * (x - 11.5)) / 34);
      px(x, 16 + arch, P.w4);
      px(x, 17 + arch, x % 5 === 0 ? P.w2 : P.w3);
      px(x, 18 + arch, (x + 2) % 4 === 0 ? P.w1 : P.w2);
      px(x, 19 + arch, P.w0);
    }

    // 削られて舞い上がる白い木くずカール
    const curls = [
      [".cccc.", "c3333c", "c3113c", ".c221.", "..c3c."],
      ["..ccc.", ".c333c", "c3123c", "c321..", ".c3c.."],
      [".cccc.", "c3323c", "c2113c", ".c331.", "..c3.."],
      ["ccc...", "333c..", "123c..", "c33...", ".c2c.."]
    ];
    art(9 + (curlStep % 2), 3 + (pull > 0 ? 1 : 0), curls[curlStep], {
      c: P.c0, 1: P.c1, 2: P.c2, 3: P.c3
    });

    // 両手持ちの赤い木製ハンドル（x=3..7, 16..20 -> 輪郭x=2..21）
    art(3, ty + 2, [
      ".432.",
      "43222",
      "32211",
      ".2100"
    ], { 0: P.r0, 1: P.r1, 2: P.r2, 3: P.r3, 4: P.r4 });
    art(16, ty + 2, [
      ".234.",
      "22234",
      "11223",
      "0012."
    ], { 0: P.r0, 1: P.r1, 2: P.r2, 3: P.r3, 4: P.r4 });

    // 中央の鋳鉄ボディと刃・真鍮ネジ
    art(8, ty, [
      "..i33i..",
      ".b3223b.",
      "i324423i",
      "i2s44s2i",
      "i1s33s1i",
      ".i0000i."
    ], {
      i: P.i1, 0: P.i0, 1: P.i2, 2: P.i3, 3: P.i4, 4: P.s4, s: P.s2, b: P.b2
    });
    px(9, ty + 1, P.b3); px(14, ty + 1, P.b3);
    const gl = (f >> 2) % 4;
    px(10 + gl, ty + 3, P.s4);
    const chipY = 6 - (Math.floor(f / 6) % 3);
    dot(16, chipY, P.c3);
    if (f % 16 < 8) dot(7, 5 + (f % 3), P.c2);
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
return wooden_spoke_shave_8bit;
},
function(){
const street_umbrella_share_box_8bit = (() => {
  // 街角の貸し傘シェアボックス 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    b0: "#152e5c", b1: "#1f4c94", b2: "#3276cf", b3: "#5da6f2", b4: "#a8d8ff",
    s0: "#1c273b", s1: "#2a3b54", s2: "#3d5475",
    g1: "#1a8c4a", g2: "#40d473", g3: "#a8ffc2", g4: "#fffefd",
    w1: "#7d4524", w2: "#ad6738",
    m1: "#788ba3", m2: "#b0c3d9", m3: "#e6f0fa",
    u0: ["#b3243e", "#e84a5f", "#ff8e99"],
    u1: ["#9c47b8", "#c973e6", "#f0b8ff"],
    u2: ["#d48a15", "#f5c438", "#fff099"],
    u3: ["#198f7e", "#3cc4ad", "#99f0de"],
    u4: ["#cf541b", "#f5853b", "#ffc48f"]
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const pop = Math.max(0, Math.sin(a));
    const lift = pop > 0.82 ? 3 : pop > 0.52 ? 2 : pop > 0.22 ? 1 : 0;
    const ledBright = pop > 0.35;
    const sheenY = Math.floor((f / N) * 18) + 3;

    // 青い筐体フレーム
    rect(4, 3, 16, 18, P.b2);
    rect(4, 3, 16, 1, P.b4);
    rect(4, 4, 15, 2, P.b3);
    rect(19, 4, 1, 17, P.b0);
    rect(4, 20, 16, 1, P.b0);
    rect(4, 18, 15, 2, P.b1);
    // 左側ハイライトと走る光沢
    rect(4, 4, 1, 15, P.b3);
    if (sheenY >= 4 && sheenY <= 17) {
      px(4, sheenY, P.b4);
      if (sheenY + 1 <= 17) px(5, sheenY + 1, P.b4);
    }
    // 脚の受け皿リップ
    rect(4, 18, 16, 1, P.b3);
    rect(6, 19, 12, 1, P.b2);

    // 上部ヘッダー装飾（文字なしシンボルのみ）
    rect(6, 4, 7, 2, P.b1);
    px(7, 4, P.m3); px(8, 4, P.m3); px(9, 4, P.m3);
    px(8, 5, P.m2);
    // 進行バー風ドット（滑らかな連続アニメ）
    const activeDot = Math.floor((f / N) * 4) % 4;
    for (let d = 0; d < 3; d++) {
      px(11 + d, 5, d === activeDot ? P.b4 : P.b2);
    }
    // 緑の貸出LEDランプ（4段階脈動）
    const ledLevel = Math.sin(a * 2) * 0.5 + 0.5;
    rect(16, 4, 2, 2, P.b0);
    px(16, 4, ledLevel > 0.65 ? P.g4 : ledLevel > 0.3 ? P.g3 : P.g2);
    px(17, 4, ledLevel > 0.45 ? P.g3 : P.g2);
    px(16, 5, ledLevel > 0.5 ? P.g3 : P.g1);
    px(17, 5, ledBright ? P.g2 : P.g1);

    // 内側の暗い収納庫
    rect(6, 7, 12, 11, P.s0);
    rect(6, 7, 12, 2, P.s1);
    // 奥の仕切り棚ライン
    rect(6, 14, 12, 1, P.s2);

    // 5本のカラフルな折りたたみ傘
    const umbs = [P.u0, P.u1, P.u2, P.u3, P.u4];
    for (let i = 0; i < 5; i++) {
      const ux = 6 + i * 2 + (i >= 3 ? 1 : 0);
      const wave = Math.sin(a * 2 + i * 0.9) > 0.72 ? 1 : 0;
      const dy = i === 2 ? -lift : -wave;
      const top = 10 + dy;
      const col = umbs[i];
      // 傘布
      for (let y = top; y <= 17 + Math.min(0, dy + 1); y++) {
        if (y < 7 || y > 17) continue;
        px(ux, y, y === top ? col[2] : col[1]);
        px(ux + 1, y, y === top + 1 ? col[1] : col[0]);
      }
      // 先端の金具/持ち手
      if (top - 1 >= 7) {
        px(ux, top - 1, i === 2 ? P.w2 : P.m3);
        px(ux + 1, top - 1, i === 2 ? P.w1 : P.m1);
      }
      // 留めバンド
      if (top + 3 <= 17) {
        px(ux, top + 3, P.m3);
        px(ux + 1, top + 3, P.m1);
      }
    }
    // 持ち上がった中央傘のハンドル強調とキラキラ
    if (lift >= 1) {
      px(10, 7, P.w2);
      px(11, 7, P.m3);
    }
    if (ledBright) {
      dot(16, 2, ledLevel > 0.7 ? P.g4 : P.g3);
      if (pop > 0.65) {
        dot(17, 2, P.g4);
        dot(11, 6, P.g3);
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
return street_umbrella_share_box_8bit;
},
function(){
const terracotta_roof_clay_8bit = (() => {
  // 素焼き赤土のカーブ瓦パーツ 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const C = ["#4d1c16", "#7a2c20", "#aa4328", "#cf6236", "#eb8a52", "#f9bd7e", "#ffe5b5"];
  const U = ["#2f1415", "#4a1e1c", "#692a22"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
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

  function archTile(cx, cy, depth, rx, ry, sheenPos, backSeam) {
    // 奥から手前へ伸びる半円筒型の瓦（明確な二段構成）
    for (let t = depth; t >= 0; t -= 0.5) {
      const bx = cx + t * 0.72;
      const by = cy - t * 0.55;
      const isFront = t < 0.75;
      for (let a = -10; a <= 10; a++) {
        const u = a / 10;
        const x = Math.round(bx + u * rx);
        const y = Math.round(by - Math.sqrt(Math.max(0, 1 - u * u)) * ry);
        let shade = u < -0.45 ? 4 : u < 0.15 ? 4 : u < 0.55 ? 3 : u < 0.8 ? 2 : 1;
        if (((x * 3 + y * 5) & 7) === 0 && shade > 1 && shade < 5) shade--;
        // 陽光の帯が斜め曲面をゆっくり移動
        const dist = Math.abs((t * 1.15 - u * 1.8) - sheenPos);
        if (dist < 1.3 && u < 0.55) shade = Math.min(6, shade + 2);
        else if (dist < 2.2 && u < 0.65) shade = Math.min(5, shade + 1);
        if (isFront) shade = u < 0.2 ? Math.min(6, shade + 1) : shade;
        px(x, y, C[shade]);
        if (backSeam && u > 0.72 && t > 0.5) px(x, y + 1, C[0]);
      }
      // 重なった下側の暗い縁線（2枚の境界を際立たせる）
      if (t > 0.6) {
        const rxEdge = Math.round(bx + rx);
        const ryEdge = Math.round(by);
        px(rxEdge, ryEdge, C[1]);
        px(rxEdge, ryEdge + 1, C[0]);
      }
    }

    // 手前の暗い半円空洞（瓦のアーチ断面）
    for (let dx = -Math.floor(rx) + 1; dx <= Math.floor(rx) - 1; dx++) {
      const u = dx / rx;
      const topY = -Math.sqrt(Math.max(0, 1 - u * u)) * (ry - 1.1);
      for (let dy = Math.ceil(topY); dy <= 0; dy++) {
        px(cx + dx, cy + dy + 1, dy < -1 ? U[0] : u < 0 ? U[1] : U[2]);
      }
    }
    // 正面の赤土断面アーチ厚み
    px(cx - Math.floor(rx), cy + 1, C[3]);
    px(cx + Math.floor(rx), cy + 1, C[1]);
  }

  function scene(f) {
    const sheen = ((f / N) * 14) - 3;
    // 奥の瓦（右上側にしっかり見せて二枚重なりを明確化）
    archTile(15, 10, 5, 4.1, 3.7, sheen - 2.6, true);
    // 二枚の瓦を分ける濃い影の谷間
    for (let t = 0; t <= 5; t++) {
      const sx = Math.round(11 + t * 0.7);
      const sy = Math.round(13 - t * 0.55);
      px(sx, sy, C[0]);
      px(sx + 1, sy + 1, C[0]);
    }
    // 手前の瓦（左下にやや大きく配置）
    archTile(8, 17, 6, 4.6, 4.1, sheen, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return terracotta_roof_clay_8bit;
},
function(){
const oyster_drying_shack_8bit = (() => {
  // 貝殻が吊るされた海辺の牡蠣小屋 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    w0: "#24384f", w1: "#3a5b7c", w2: "#5b82a6", w3: "#88b0ce", w4: "#c2dceb",
    r0: "#1d2a38", r1: "#2f465c", r2: "#486985", r3: "#6e96b5", r4: "#a9cde3",
    d0: "#4a2a19", d1: "#754426", d2: "#a6673b", d3: "#d69458",
    t0: "#40475c", t1: "#667087", t2: "#949fb5",
    s1: "#b0bdd1", s2: "#dce5f2", s3: "#fffefd",
    l1: "#e38c24", l2: "#ffd252", l3: "#fff4b0",
    so: "#7e7b9e", si: "#f7f9ff", ss: "#d4ddf0"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function smokePuff(cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.3) {
          dot(cx + dx, cy + dy, dy > 0 && dx >= 0 ? P.ss : P.si);
        }
      }
    }
    // 薄い縁取りで明るい背景でも煙が読める
    dot(cx - r - 1, cy, P.so);
    dot(cx + r + 1, cy, P.so);
    dot(cx, cy - r - 1, P.so);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(a * 2) * 0.65);
    const flicker = Math.sin(a * 3) > 0.3;

    // 煙突
    rect(5, 6, 3, 4, P.d1);
    rect(5, 6, 1, 4, P.d2);
    rect(5, 6, 3, 1, P.d3);

    // 切妻スレート屋根
    for (let row = 0; row < 5; row++) {
      const x0 = 6 - Math.min(3, row);
      const x1 = 17 + Math.min(3, row);
      for (let x = x0; x <= x1; x++) {
        let col = P.r2;
        if (row === 0) col = P.r4;
        else if (row === 4) col = P.r0;
        else if ((x + row) % 3 === 0) col = P.r1;
        else if (x < 12 && row % 2 === 1) col = P.r3;
        px(x, 7 + row, col);
      }
    }

    // 風化した青い木板の外壁
    for (let y = 12; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        let col = P.w2;
        if (x % 3 === 0) col = P.w1;
        else if (x < 10 && y > 13) col = P.w3;
        if (y === 12) col = P.w0;
        px(x, y, col);
      }
    }
    // 柱
    rect(4, 12, 1, 7, P.w1);
    rect(19, 12, 1, 7, P.w0);

    // 温かい窓
    rect(6, 14, 5, 4, P.d0);
    rect(7, 15, 3, 2, flicker ? P.l3 : P.l2);
    px(9, 16, P.l1);
    px(8, 15, P.l3);

    // 右の木戸
    rect(14, 14, 3, 5, P.d1);
    rect(14, 14, 1, 5, P.d2);
    px(16, 16, P.l2);

    // 土台の石垣
    for (let x = 4; x <= 19; x++) {
      px(x, 19, x % 3 === 0 ? P.t0 : x % 2 === 0 ? P.t2 : P.t1);
    }

    // 軒下に吊るされた白い貝殻の紐飾り（ゆらゆら揺れる丸い牡蠣貝）
    const sx = [6, 9, 12, 15, 18];
    sx.forEach((bx, idx) => {
      const sh = idx % 2 === 0 ? sway : 0;
      px(bx + sh, 12, P.w0);
      px(bx + sh, 13, P.s3);
      px(bx + sh - 1, 13, P.s2);
      if (idx === 1 || idx === 3) {
        px(bx + sh, 14, P.s2);
      }
    });

    // 煙突から立ち昇る香ばしい白い煙（もくもく繋がる2塊）
    const lift = Math.sin(a) > 0 ? 1 : 0;
    const drift = Math.round(Math.cos(a) * 0.7);
    smokePuff(6, 5 - (lift ? 0 : 0), 1);
    smokePuff(7 + drift, 3 - lift, 1);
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
return oyster_drying_shack_8bit;
},
function(){
const amber_pollen_swirl_fx_8bit = (() => {
  // 黄金の花粉が舞う森の癒やし風 12fps・48コマ
  const S = 24, N = 48;
  const K = "#215238";
  const KG = "#693b08";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], kind = [];

  const L = ["#25703e", "#3aa854", "#70d660", "#bff27c", "#f5ffc9"];
  const G = ["#b8630a", "#ed9b12", "#ffca2b", "#ffed78", "#fffce3"];
  const M = ["#3eb890", "#82e8b3", "#dbffe6"];

  function px(x, y, c, isGold = false) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
      const i = y * S + x;
      g[i] = c;
      kind[i] = isGold ? 2 : 1;
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i]) {
          let k = 0;
          if (x > 0 && kind[i - 1]) k = Math.max(k, kind[i - 1]);
          if (x < S - 1 && kind[i + 1]) k = Math.max(k, kind[i + 1]);
          if (y > 0 && kind[i - S]) k = Math.max(k, kind[i - S]);
          if (y < S - 1 && kind[i + S]) k = Math.max(k, kind[i + S]);
          if (k > 0) out[i] = k === 2 ? KG : K;
        }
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
    const ph = (f / N) * Math.PI * 2;

    // 優しい二重螺旋の緑風の帯
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const y = 20 - t * 16;
      const env = Math.sin(t * Math.PI) * 0.8 + 0.25;
      const w = 6.2 * env;
      const x1 = 11.5 + Math.sin(t * Math.PI * 2.5 - ph) * w;
      const z1 = Math.cos(t * Math.PI * 2.5 - ph);
      const x2 = 11.5 + Math.sin(t * Math.PI * 2.5 - ph + Math.PI) * w;
      const z2 = Math.cos(t * Math.PI * 2.5 - ph + Math.PI);

      // 奥の帯
      if (z1 < 0) {
        px(x1, y, L[1]);
        px(x1 + 1, y, L[2]);
      }
      if (z2 < 0) {
        px(x2, y, M[0]);
        px(x2 + 1, y, M[1]);
      }
      // 手前の帯（明るく太め）
      if (z1 >= 0) {
        px(x1, y, z1 > 0.6 ? L[3] : L[2]);
        px(x1 + 1, y, z1 > 0.6 ? L[4] : L[3]);
        if (s % 4 === 0) px(x1, y - 1, L[2]);
      }
      if (z2 >= 0) {
        px(x2, y, z2 > 0.6 ? M[2] : M[1]);
        px(x2 + 1, y, M[1]);
      }
    }

    // 螺旋に沿って舞い上がる黄金の花粉粒
    for (let k = 0; k < 5; k++) {
      const u = ((f / N) + k / 5) % 1;
      const y = Math.round(20 - u * 16);
      const x = Math.round(11.5 + Math.sin(u * Math.PI * 2.5 - ph + k * 1.1) * (5.8 * (Math.sin(u * Math.PI) * 0.65 + 0.35)));
      const pulse = Math.sin(ph * 2 + k * 1.7);
      px(x, y, pulse > 0.2 ? G[4] : G[3], true);
      if (pulse > 0.1) {
        px(x - 1, y, G[2], true);
        px(x + 1, y, G[2], true);
        px(x, y - 1, G[3], true);
        px(x, y + 1, G[1], true);
      } else {
        px(x, y + 1, G[1], true);
      }
    }

    // 周りに漂う細かな花粉きらめき
    const sp = [
      [4, 8], [19, 10], [6, 16], [18, 15], [12, 3]
    ];
    sp.forEach(([sx, sy], i) => {
      if (Math.sin(ph * 2 + i * 1.3) > 0.25) {
        dot(sx, sy + Math.round(Math.sin(ph + i) * 0.8), i % 2 === 0 ? G[3] : L[4]);
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    kind = new Array(S * S).fill(0);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return amber_pollen_swirl_fx_8bit;
},
function(){
const picture_frame_aspect_ui_8bit = (() => {
  // 縦横比を切り替える比率枠UI 12fps・48コマ
  const S = 24, N = 48;
  const K = "#182236";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const B = ["#122b61", "#1d4ca1", "#317be0", "#69b0fa", "#b8e0ff"];
  const SC = ["#131c2e", "#1d2a45", "#293b5e", "#38507d"];
  const CY = "#6ee4ff";
  const WH = "#fffefd";
  const GD = "#ffe26a";

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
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

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const raw = (Math.sin(a) + 1) * 0.5;
    const ease = raw * raw * (3 - 2 * raw);
    const sheen = (f * 0.85) % 28;

    // 青い角丸フレーム本体（内側x:3..20, y:4..19 -> 輪郭x:2..21 幅20px・高さ18px）
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if ((x === 3 || x === 20) && (y === 4 || y === 19)) continue;
        const inner = x >= 5 && x <= 18 && y >= 6 && y <= 17;
        if (!inner) {
          let col = B[2];
          if (y === 4 || x === 3) col = B[4];
          else if (y === 5 || x === 4) col = B[3];
          else if (y === 19 || x === 20) col = B[0];
          else if (y === 18 || x === 19) col = B[1];
          const d = Math.abs((x + y) - sheen);
          if (d < 1.5 && (y <= 5 || x <= 4)) col = WH;
          px(x, y, col);
        } else {
          let col = (x + y) < 20 ? SC[2] : SC[1];
          if (y === 6 || x === 5) col = SC[0];
          px(x, y, col);
        }
      }
    }

    // 伸縮する内側の白い点線比率枠
    const hw = Math.round(2.5 + ease * 3.3); // 3..6
    const hh = Math.round(5 - ease * 1.6);   // 5..3
    const x0 = 11 - hw, x1 = 12 + hw;
    const y0 = 11 - hh, y1 = 12 + hh;

    for (let y = y0 + 1; y < y1; y++) {
      for (let x = x0 + 1; x < x1; x++) px(x, y, SC[3]);
    }
    const dashShift = Math.floor(f / 6) % 2;
    for (let x = x0; x <= x1; x++) {
      if ((x + dashShift) % 2 === 0 || x === x0 || x === x1) {
        px(x, y0, WH);
        px(x, y1, WH);
      }
    }
    for (let y = y0; y <= y1; y++) {
      if ((y + dashShift) % 2 === 0 || y === y0 || y === y1) {
        px(x0, y, WH);
        px(x1, y, WH);
      }
    }
    const corner = ease > 0.85 || ease < 0.15 ? GD : CY;
    px(x0, y0, corner); px(x0 + 1, y0, corner); px(x0, y0 + 1, corner);
    px(x1, y0, corner); px(x1 - 1, y0, corner); px(x1, y0 + 1, corner);
    px(x0, y1, corner); px(x0 + 1, y1, corner); px(x0, y1 - 1, corner);
    px(x1, y1, corner); px(x1 - 1, y1, corner); px(x1, y1 - 1, corner);

    px(11, 11, CY); px(12, 12, CY);
    px(12, 11, ease > 0.5 ? WH : CY);
    px(11, 12, ease > 0.5 ? CY : WH);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return picture_frame_aspect_ui_8bit;
},
function(){
const calligraphy_seal_carver_8bit = (() => {
  // 赤い印石を彫る篆刻職人 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const P = {
    h0: "#1f1826", h1: "#33283d", h2: "#4f3f5c", h3: "#78628a",
    k0: "#a66152", k1: "#d98d73", k2: "#f7bfa2", k3: "#ffe5cf",
    a0: "#173245", a1: "#244e69", a2: "#387294", a3: "#5c9ec2",
    c1: "#cfc7b6", c2: "#ede7d8", c3: "#fffcf5",
    w0: "#4a2716", w1: "#754122", w2: "#a86434", w3: "#d69458",
    r0: "#66121d", r1: "#9e1c28", r2: "#d43339", r3: "#ff685c", r4: "#ffb2a1",
    s1: "#889cb5", s2: "#c8d9eb", s3: "#fffefd",
    b1: "#c47d1c", b2: "#f5be45",
    gl: "#3a324a"
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const carve = Math.sin(a * 4);
    const handX = carve > 0.35 ? 1 : 0;
    const handY = carve < -0.35 ? 1 : 0;
    const bob = Math.sin(a * 2) > 0.65 ? 1 : 0;
    const hy = 3 + bob;

    // 髪と頭（落ち着いた丸顔職人）
    rect(8, hy, 8, 2, P.h1);
    rect(9, hy, 5, 1, P.h3);
    rect(7, hy + 1, 10, 4, P.h1);
    rect(8, hy + 1, 6, 1, P.h2);
    px(16, hy + 2, P.h0);
    // 顔
    rect(8, hy + 3, 8, 6, P.k2);
    rect(8, hy + 3, 3, 1, P.k3);
    rect(15, hy + 4, 1, 4, P.k1);
    rect(9, hy + 8, 6, 1, P.k1);
    // 耳
    px(7, hy + 5, P.k1);
    px(16, hy + 5, P.k0);
    // 前髪
    rect(8, hy + 2, 8, 2, P.h1);
    px(8, hy + 4, P.h0); px(15, hy + 4, P.h0);
    px(11, hy + 3, P.h2); px(12, hy + 3, P.h2);
    // 眼鏡と目（左右のレンズと黒目をくっきり分離）
    rect(8, hy + 5, 3, 2, P.s3);
    rect(13, hy + 5, 3, 2, P.s3);
    px(11, hy + 5, P.gl); px(12, hy + 5, P.gl); // 眼鏡ブリッジ
    px(8, hy + 4, P.gl); px(9, hy + 4, P.gl); px(10, hy + 4, P.gl);
    px(13, hy + 4, P.gl); px(14, hy + 4, P.gl); px(15, hy + 4, P.gl);
    px(8, hy + 5, P.gl); px(15, hy + 5, P.gl);
    px(9, hy + 5, P.s3); px(10, hy + 5, P.h0);
    px(13, hy + 5, P.h0); px(14, hy + 5, P.s3);
    px(9, hy + 6, P.k2); px(10, hy + 6, P.h0);
    px(13, hy + 6, P.h0); px(14, hy + 6, P.k2);
    // ほっぺ・口元
    px(8, hy + 7, P.r4); px(15, hy + 7, P.r4);
    px(11, hy + 7, P.k0); px(12, hy + 7, P.k0);

    // 胴体（藍のエプロンと生成りシャツ）
    rect(6, 12, 12, 5, P.a2);
    rect(6, 12, 3, 4, P.c2);
    rect(15, 12, 3, 4, P.c1);
    rect(8, 12, 1, 5, P.a1);
    rect(15, 12, 1, 5, P.a0);
    rect(9, 12, 6, 1, P.a3);
    rect(10, 12, 4, 1, P.c3); // 襟

    // 左手で押さえる赤い印石（暗い縁で背景からくっきり浮かす）
    rect(9, 13, 3, 4, P.r2);
    px(9, 13, P.r4); px(10, 13, P.r3); px(11, 13, P.r0);
    px(12, 14, P.a0); px(12, 15, P.a0);
    px(11, 14, P.r1); px(11, 15, P.r0);
    px(9, 16, P.r1);
    // 左手
    px(8, 14, P.k2); px(8, 15, P.k1);
    // 右手の印刀（リズミカルに動く）
    px(13 + handX, 13 + handY, P.s3);
    px(12 + handX, 14 + handY, P.s2);
    px(14 + handX, 13 + handY, P.b2);
    px(15, 14 + handY, P.w2);
    px(14, 15, P.k2); px(15, 15, P.k1);

    // 木の作業机
    rect(4, 17, 16, 4, P.w2);
    rect(4, 17, 16, 1, P.w3);
    rect(4, 19, 16, 1, P.w1);
    rect(4, 20, 16, 1, P.w0);
    px(18, 18, P.w1); px(7, 18, P.w1); px(13, 18, P.w3);

    // 舞う白い石粉
    const sp = (f % 12) / 12;
    if (sp < 0.75) {
      dot(11 + Math.round(sp * 2), 12 - Math.round(sp * 3), P.s3);
      if (sp > 0.25) dot(9 - Math.round(sp * 1.5), 11 - Math.round(sp * 2), P.s2);
    }
    if ((f + 6) % 12 < 7) {
      dot(12, 11 - Math.floor(((f + 6) % 12) / 3), P.s3);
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
return calligraphy_seal_carver_8bit;
},
function(){
const foxglove_bell_spire_8bit = (() => {
  // 紫の釣鐘花が連なるジギタリス 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const ST = ["#1c4228", "#2d6e3e", "#4ea352", "#88cf76"];
  const LF = ["#1a3d24", "#286137", "#438f48", "#75ba66", "#ade092"];
  const BL = ["#4a1442", "#7c2368", "#b53f93", "#e06db8", "#f7a8db"];
  const TH = ["#cfc2d4", "#f0e6f2", "#fffafd"];
  const SP = "#47103b";

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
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

  function bell(cx, cy, dir, pulse) {
    // 釣鐘の明瞭な段差 silhouette（上肩が丸く下が広がり口に白い斑点）
    px(cx, cy, pulse ? BL[4] : BL[3]);
    px(cx + dir, cy, BL[2]);
    px(cx, cy + 1, BL[3]);
    px(cx + dir, cy + 1, BL[1]);
    px(cx + dir * 2, cy + 1, BL[2]);
    // 釣鐘の内側（淡いピンク白と濃い斑点）
    px(cx + dir, cy + 2, TH[2]);
    px(cx + dir * 2, cy + 2, SP);
    px(cx, cy + 2, BL[0]);
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sw = (y) => {
      const t = (20 - y) / 17;
      return Math.round(Math.sin(a - t * 2.2) * (0.35 + t * 1.1));
    };

    // 根元の広がった緑の葉
    const lBase = [
      [5, 19, LF[3]], [6, 18, LF[4]], [7, 18, LF[3]], [8, 19, LF[2]], [6, 19, LF[2]], [7, 19, LF[1]], [7, 20, LF[0]], [8, 20, LF[1]],
      [18, 19, LF[2]], [17, 18, LF[3]], [16, 18, LF[2]], [15, 19, LF[1]], [17, 19, LF[1]], [16, 19, LF[1]], [16, 20, LF[0]], [15, 20, LF[1]]
    ];
    for (const [x, y, c] of lBase) px(x, y, c);

    // 真っ直ぐ伸びる緑の茎
    for (let y = 4; y <= 20; y++) {
      const cx = 11 + sw(y);
      px(cx, y, ST[2]);
      px(cx + 1, y, ST[1]);
      if (y % 4 === 0) px(cx, y, ST[3]);
    }

    // 頂上の緑紫の小さな蕾
    const tx = 11 + sw(4);
    px(tx, 3, ST[3]); px(tx + 1, 3, BL[2]);
    px(tx, 4, ST[2]); px(tx + 1, 4, BL[3]);

    // 明確に段差のある釣鐘花房（上から下へ波打つ光）
    const p0 = Math.sin(a * 2) > 0.35;
    const p1 = Math.sin(a * 2 - 1.1) > 0.35;
    const p2 = Math.sin(a * 2 - 2.2) > 0.35;
    const p3 = Math.sin(a * 2 - 3.3) > 0.35;

    // 1段目（小・上）
    bell(10 + sw(5), 5, -1, p0);
    bell(12 + sw(6), 6, 1, p0);

    // 2段目
    bell(10 + sw(9), 9, -1, p1);
    bell(13 + sw(9), 9, 1, p1);

    // 3段目
    bell(9 + sw(13), 12, -1, p2);
    bell(13 + sw(13), 12, 1, p2);

    // 4段目（下・大きめ）
    bell(8 + sw(16), 15, -1, p3);
    bell(14 + sw(16), 15, 1, p3);

    // 正面に垂れ下がる主花（くっきりした釣鐘シルエット）
    const front = (fx, fy, pl) => {
      px(fx, fy, pl ? BL[4] : BL[3]); px(fx + 1, fy, BL[2]);
      px(fx - 1, fy + 1, BL[3]); px(fx, fy + 1, BL[2]); px(fx + 1, fy + 1, BL[1]);
      px(fx - 1, fy + 2, TH[1]); px(fx, fy + 2, SP); px(fx + 1, fy + 2, BL[0]);
    };
    front(11 + sw(10), 10, p1);
    front(11 + sw(14), 14, p2);
    front(11 + sw(17), 17, p3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return foxglove_bell_spire_8bit;
},
function(){
const callus_palm_lifeline_8bit = (() => {
  // 手相が刻まれた手のひら 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const SK = ["#8f4940", "#bd6c57", "#e09577", "#f7bd9e", "#ffe2cc"];
  const CR = "#8f4342";
  const GD = ["#b87110", "#f0b224", "#ffe466", "#fffce0"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const thWig = Math.sin(a) > 0.35 ? -1 : 0;

    // 4本の指（人差し指・中指・薬指・小指）
    const fingers = [
      { x: 8, y: 5, h: 6 },
      { x: 11, y: 3, h: 8 },
      { x: 14, y: 4, h: 7 },
      { x: 17, y: 7, h: 5 }
    ];
    fingers.forEach((fg) => {
      rect(fg.x, fg.y, 2, fg.h, SK[3]);
      px(fg.x, fg.y, SK[4]);
      px(fg.x + 1, fg.y + 1, SK[2]);
      px(fg.x + 1, fg.y + fg.h - 2, SK[2]);
      px(fg.x, fg.y + 2, SK[4]);
    });

    // 手のひら本体
    rect(8, 10, 10, 7, SK[3]);
    rect(9, 17, 8, 2, SK[2]);
    rect(10, 19, 6, 2, SK[2]); // 手首
    px(10, 20, SK[1]); px(15, 20, SK[0]);
    // 陰影と丸み
    rect(8, 10, 2, 5, SK[4]);
    rect(17, 11, 1, 5, SK[1]);
    rect(16, 16, 1, 2, SK[1]);
    px(17, 12, SK[2]);
    px(9, 17, SK[1]); px(10, 18, SK[0]); px(15, 18, SK[0]);

    // わずかに揺れる親指
    const tx = 5 + thWig;
    px(tx, 11, SK[4]); px(tx + 1, 11, SK[3]);
    px(tx, 12, SK[3]); px(tx + 1, 12, SK[3]); px(tx + 2, 12, SK[2]);
    px(tx + 1, 13, SK[3]); px(tx + 2, 13, SK[3]); px(tx + 3, 13, SK[2]);
    px(tx + 2, 14, SK[2]); px(tx + 3, 14, SK[3]);
    px(tx + 2, 15, SK[1]); px(tx + 3, 15, SK[2]);
    px(8, 15, SK[2]); px(8, 16, SK[1]);

    // 手相の刻み（滑らかな生命線・頭脳線・感情線の3本を黄金に際立たせる）
    const life = [[10, 11], [10, 12], [11, 13], [11, 14], [11, 15], [10, 16], [10, 17]];
    const head = [[11, 12], [12, 12], [13, 13], [14, 13], [15, 13]];
    const heart = [[16, 11], [15, 11], [14, 11], [13, 11]];
    // 薄い影を親指側の付け根だけに限定し、線をすっきり保つ
    px(10, 13, CR); px(10, 14, CR); px(10, 15, CR);
    px(12, 13, CR); px(13, 14, CR);

    // 黄金色にきらりと走る光の波
    const wavePos = ((f / N) * 16) % 16;
    const drawGold = (ln, offset) => {
      ln.forEach(([lx, ly], idx) => {
        const d = Math.abs(((idx * 1.6 + offset) % 16) - wavePos);
        if (d < 1.5) px(lx, ly, GD[3]);
        else if (d < 3.0) px(lx, ly, GD[2]);
        else px(lx, ly, GD[1]);
      });
    };
    drawGold(life, 0);
    drawGold(head, 5);
    drawGold(heart, 10);

    // 掌の小さなきらめき粒
    const spIdx = Math.floor((f / N) * life.length) % life.length;
    const [sx, sy] = life[spIdx];
    px(sx, sy, GD[3]);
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
return callus_palm_lifeline_8bit;
},
function(){
const bamboo_leaf_zongzi_8bit = (() => {
  // 笹の葉で包んだ三角の中華ちまき 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const LT = ["#1b4729", "#2a6938", "#439448", "#6ec260", "#a6e088"];
  const LS = ["#112e1d", "#1c472b", "#2d693a", "#478a4a"];
  const RI = ["#c9bfa6", "#e8dfc8", "#fffbf0"];
  const RD = ["#66101e", "#9e1c2c", "#d63b45", "#ff7c75", "#ffc4ba"];
  const SO = "#7e7b9e", SI = "#f7f9ff", SS = "#d4ddf0";

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(a * 2) * 0.65);

    // 立体的な三角形のちまき本体
    for (let row = 0; row <= 12; row++) {
      const y = 8 + row;
      const hw = Math.floor(1 + row * 0.62);
      const ridge = 11 - Math.floor(row * 0.08);
      for (let x = 11 - hw; x <= 12 + hw; x++) {
        let col;
        if (x <= ridge) {
          // 明るい左側面（笹の筋入りで赤い紐が映える）
          const rib = ((x + y) % 3 === 0);
          col = row < 3 ? LT[4] : x === 11 - hw ? LT[4] : rib ? LT[2] : LT[3];
          if (x === ridge - 1 && row > 2) col = LT[4];
        } else {
          // 陰になる右側面
          const rib = ((x - y + 20) % 3 === 0);
          col = row > 9 ? LS[0] : x === 12 + hw ? LS[0] : rib ? LS[1] : LS[2];
          if (x === ridge + 1 && row < 8) col = LS[3];
        }
        // 底辺の折り返し影
        if (row === 12) col = x <= ridge ? LT[0] : LS[0];
        px(x, y, col);
      }
    }
    // 隙間から少し覗くもち米
    px(11, 13, RI[2]); px(12, 13, RI[1]);
    px(11, 14, RI[1]);

    // 交差して結ぶ赤い紐
    for (let i = 0; i <= 7; i++) {
      px(7 + i, 12 + Math.floor(i * 0.6), i < 3 ? RD[3] : RD[2]);
      px(16 - i, 12 + Math.floor(i * 0.6), i < 3 ? RD[2] : RD[1]);
    }
    // 頂上から下へ渡る縦紐
    for (let y = 9; y <= 15; y++) px(11, y, y < 12 ? RD[3] : RD[2]);
    // 中央の赤い蝶結びリボン
    px(10, 15, RD[3]); px(9, 15, RD[4]); px(11, 15, RD[1]); px(12, 15, RD[3]); px(13, 15, RD[2]);
    px(10, 16, RD[2]); px(12, 16, RD[2]);
    // 揺れる結び紐の端
    px(9 + sway, 17, RD[2]); px(8 + sway, 18, RD[1]);
    px(13 - sway, 17, RD[2]); px(14 - sway, 18, RD[1]);

    // ほのかに立ち昇る繋がった白い湯気リボン
    const steam = (sx, seed) => {
      const sh = Math.floor((f / N) * 6);
      for (let k = 0; k < 4; k++) {
        const y = 6 - k;
        const x = sx + Math.round(Math.sin((k + sh * 0.4) * 1.1 + seed) * 0.85);
        dot(x, y, k % 2 === 0 ? SI : SS);
        dot(x - 1, y, SO);
      }
    };
    steam(8, 0);
    steam(12, 2.2);
    steam(16, 4.4);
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
return bamboo_leaf_zongzi_8bit;
}
]);
