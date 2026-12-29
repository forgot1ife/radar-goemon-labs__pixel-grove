window.pixelBatch("7301-8bit",[
function(){
const brass_cable_stripper_8bit = (() => {
  // 被覆を剥く赤いワイヤーストリッパー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const snap = f >= 12 && f <= 26;
    const pinching = f >= 8 && f <= 24 ? 1 : 0;

    // 左の赤い電線（水平まっすぐ・銅芯付き）
    for (let x = 3; x <= 9; x++) {
      px(x, 6, "#e83838");
      px(x, 7, "#a81a24");
    }
    px(10, 6, "#ffc074"); px(10, 7, "#d47632");
    px(11, 6, "#ffc074"); px(11, 7, "#d47632");
    px(12, 6, "#ffc074"); px(12, 7, "#d47632");
    px(13, 6, "#e89248"); px(13, 7, "#b86028");

    // 剥かれてぴょんと弾ける右の赤い被覆片（常にくっきり見える）
    let cx = 15, cy = 6;
    if (snap) {
      const u = (f - 12) / 14;
      cx = 15 + Math.round(u * 2.5);
      cy = 6 - Math.round(Math.sin(u * Math.PI) * 2.4);
    } else if (f > 26 && f < 40) {
      cx = 16; cy = 6;
    }
    for (let i = 0; i < 4; i++) {
      px(cx + i, cy, i === 0 ? "#ff6868" : "#e03036");
      px(cx + i, cy + 1, "#a41822");
    }

    // 精密な銀の顎（切り欠き付き・すっきりした形状）
    const off = pinching ? 0 : 1;
    // 左顎
    px(9 - off + 1, 3, "#eef4fc"); px(10 - off + 1, 3, "#a8b8ce");
    px(9 - off, 4, "#eef4fc"); px(10 - off, 4, "#94a6be");
    px(9 - off, 5, "#b8c8dc"); px(10 - off, 5, "#64748e");
    px(9 - off, 8, "#b8c8dc"); px(10 - off, 8, "#64748e");
    px(10 - off, 9, "#a8b8ce");
    // 右顎
    px(13 + off - 1, 3, "#a8b8ce"); px(14 + off - 1, 3, "#eef4fc");
    px(13 + off, 4, "#94a6be"); px(14 + off, 4, "#eef4fc");
    px(13 + off, 5, "#64748e"); px(14 + off, 5, "#b8c8dc");
    px(13 + off, 8, "#64748e"); px(14 + off, 8, "#b8c8dc");
    px(13 + off, 9, "#a8b8ce");

    // 中央の大きな真鍮リベット軸
    px(10, 9, "#64748e"); px(13, 9, "#64748e");
    px(11, 9, "#ffe878"); px(12, 9, "#d89824");
    px(10, 10, "#ffe878"); px(11, 10, "#ffd848"); px(12, 10, "#d89824"); px(13, 10, "#8e5814");
    px(11, 11, "#d89824"); px(12, 11, "#8e5814");

    // 赤い滑り止めハンドル
    const hIn = pinching ? 1 : 0;
    for (let j = 0; j < 8; j++) {
      const spread = j < 2 ? 0 : j < 5 ? 1 : 2;
      const hxL = 9 - spread + hIn;
      const hxR = 13 + spread - hIn;
      const grip = j % 2 === 0;
      px(hxL, 12 + j, grip ? "#ff6868" : "#d82a34");
      px(hxL + 1, 12 + j, grip ? "#d82a34" : "#9c1824");
      px(hxR, 12 + j, grip ? "#d82a34" : "#9c1824");
      px(hxR + 1, 12 + j, grip ? "#ff6868" : "#d82a34");
    }

    // パチン！のきらめき火花
    if (f >= 12 && f <= 16) {
      dot(12, 4, "#fff688");
      dot(13, 3, "#ffffff");
    }
    if (f >= 14 && f <= 20) {
      dot(11, 10, "#ffffff");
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
return brass_cable_stripper_8bit;
},
function(){
const wooden_gears_board_toy_8bit = (() => {
  // 噛み合って回る虹色歯車ボード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1c14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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

  // くっきり可愛い6x6木製歯車スタンプ（2位相回転で歯がはっきり噛み合う）
  const G_A = [
    ".T..T.",
    "THMMHT",
    ".MPPM.",
    ".MPpM.",
    "DMMmMD",
    ".D..D."
  ];
  const G_B = [
    "..TT..",
    ".HHHH.",
    "TMPPMd",
    "TMPpMD",
    ".MMMM.",
    "..DD.."
  ];

  function stampGear(cx, cy, phase, hi, mid, sh, spoke) {
    const rows = phase === 0 ? G_A : G_B;
    const x0 = cx - 3, y0 = cy - 3;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const c = ch === "T" || ch === "H" ? hi : ch === "M" ? mid : ch === "m" || ch === "D" || ch === "d" ? sh : ch === "p" ? "#a6703c" : "#f6e6c8";
        px(x0 + i, y0 + j, c);
      }
    });
    // 回転を示す小さな艶点
    const dotPos = [
      [cx - 1, cy - 1], [cx, cy - 1], [cx, cy], [cx - 1, cy]
    ][spoke % 4];
    px(dotPos[0], dotPos[1], "#ffffff");
  }

  function scene(f) {
    // 白木の角丸ボード土台
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        const corner = (x === 3 || x === 20) && (y === 4 || y === 19);
        if (corner) continue;
        let c = "#f4dab2";
        if (y === 19) c = "#b27c44";
        else if (y === 18) c = "#d4a870";
        else if (y === 7 || y === 12 || y === 15) c = "#e6c490";
        px(x, y, c);
      }
    }
    px(4, 5, "#b88248"); px(19, 5, "#b88248");

    const step = Math.floor(f / 4);
    const pA = step % 2;
    const pB = (step + 1) % 2;

    // 4つのカラフル歯車を噛み合う距離に配置（赤・緑・黄・青）
    stampGear(8, 9, pA, "#ff8278", "#e43434", "#981c22", step);
    stampGear(15, 9, pB, "#8ef078", "#36b848", "#1c782c", 48 - step);
    stampGear(10, 15, pB, "#fff480", "#f4be20", "#b87a10", 48 - step);
    stampGear(17, 15, pA, "#86d0ff", "#2e8cf0", "#184ea4", step);

    // ボード上端を走る淡い木肌のつや光
    const gx = 5 + (Math.floor(f / 4) % 14);
    px(gx, 4, "#fff4dc");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_gears_board_toy_8bit;
},
function(){
const cloud_whale_calf_8bit = (() => {
  // 綿雲を潮に吹く小さな空クジラ　12fps・48コマ
  const S = 24, N = 48;
  const K_WHALE = "#20345a";
  const K_CLOUD = "#3e527a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], oCol = [], post = [];

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      oCol[i] = oc;
    }
  }
  function art(x, y, rows, pal, oc) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (pal[row[i]]) px(x + i, y + j, pal[row[i]], oc);
      }
    });
  }
  function disc(cx, cy, r, hi, mid, sh, oc) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if (Math.hypot(x - cx, y - cy) <= r) {
          const c = (y - cy < -r * 0.25) ? hi : (y - cy > r * 0.35) ? sh : mid;
          px(x, y, c, oc);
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
        if (!g[i]) {
          const nbs = [i - 1, i + 1, i - S, i + S].filter((k) => g[k]);
          if (nbs.length) {
            const pick = nbs.find((k) => oCol[k] === K_WHALE) ?? nbs[0];
            out[i] = oCol[pick] || K_CLOUD;
          }
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 0.6);
    const flap = Math.round(Math.sin(t * 2) * 0.7);
    const tailUp = Math.round(Math.cos(t * 2) * 0.6);

    // 頭からぽこぽこ昇る丸い綿雲の潮（二段で可愛く）
    const p1 = (f % 24) / 24;
    const p2 = ((f + 12) % 24) / 24;
    disc(8.5, 8.2 - p1 * 1.4, 1.3 + (p1 < 0.5 ? p1 * 0.6 : 0.3), "#ffffff", "#e2edfb", "#b0c6e6", K_CLOUD);
    disc(10.2 + p2 * 1.1, 6.2 - p2 * 1.8, 1.7 + (p2 < 0.5 ? p2 * 0.6 : (1 - p2) * 0.6), "#ffffff", "#e2edfb", "#b0c6e6", K_CLOUD);

    // 空色の丸い子クジラ（左向き）
    art(4, 10 + bob, [
      "...LLLLL......",
      ".LLBBBBBBb....",
      "LBBBBBBBBbb...",
      "LBBBBBBBBbbb..",
      "BBBBBBBBBBBB..",
      "BBBPBWWWWWWw..",
      ".BWWWWWWWWw...",
      "..wwwwwwww...."
    ], {
      L: "#98dcff", B: "#58b0f2", b: "#3a88d4",
      W: "#f8fbff", w: "#b8d0ec", P: "#ff9ab8"
    }, K_WHALE);

    // 切れ込みの可愛い小さな尾びれ
    art(16, 12 + bob + tailUp, [
      "..LB",
      "BBB.",
      ".bbB",
      "..b."
    ], { L: "#98dcff", B: "#58b0f2", b: "#3a88d4" }, K_WHALE);

    // ゆったり羽ばたく胸びれ（影の区切り付き）
    px(10, 16 + bob + flap, "#2a6cb8", K_WHALE);
    px(11, 16 + bob + flap, "#7cc8ff", K_WHALE);
    px(11, 17 + bob + flap, "#3a88d4", K_WHALE);

    // つぶらな瞳と白いキラリ光
    post.push([6, 14 + bob, "#18223a"]);
    post.push([7, 14 + bob, "#18223a"]);
    post.push([6, 13 + bob, "#ffffff"]);
    post.push([7, 13 + bob, "#18223a"]);
    post.push([8, 15 + bob, "#ff98b6"]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    oCol = new Array(S * S).fill(K_WHALE);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cloud_whale_calf_8bit;
},
function(){
const medical_penlight_8bit = (() => {
  // 瞳孔を確認する銀のペンライト　12fps・48コマ
  const S = 24, N = 48;
  const K_PEN = "#222a3a";
  const K_BEAM = "#5a96cc";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], oCol = [], post = [];

  function px(x, y, c, oc) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      g[i] = c;
      oCol[i] = oc;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) {
          const nbs = [i - 1, i + 1, i - S, i + S].filter((k) => g[k]);
          if (nbs.length) {
            const pick = nbs.find((k) => oCol[k] === K_PEN) ?? nbs[0];
            out[i] = oCol[pick] || K_PEN;
          }
        }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N * Math.PI * 2;
    const pulse = Math.sin(t) * 0.5 + 0.5;
    const bright = pulse > 0.32;

    // 穴のないなめらかな光の円錐（淡青縁＋純白の光心）
    const maxSum = bright ? 12 : 10;
    for (let y = 12; y <= 20; y++) {
      for (let x = 12; x <= 20; x++) {
        const dx = x - 13, dy = y - 13;
        const sum = dx + dy;
        if (dx < 0 || dy < 0 || sum < 1 || sum > maxSum) continue;
        const half = sum * 0.42 + 0.35;
        const off = Math.abs(dx - dy);
        if (off <= half) {
          const core = off < half * 0.55 && sum < maxSum - 1;
          const col = core ? (bright ? "#ffffff" : "#e8f8ff") : (bright ? "#c4eeff" : "#a6d6f6");
          px(x, y, col, K_BEAM);
        }
      }
    }

    // 細身の銀色金属ボディ（滑らかな斜めグラデーション）
    for (let i = 0; i < 8; i++) {
      const x = 4 + i, y = 4 + i;
      px(x, y, "#eef4fc", K_PEN);
      px(x + 1, y, "#b4c4d8", K_PEN);
      px(x, y + 1, "#6c809a", K_PEN);
      px(x + 1, y + 1, "#9aaec6", K_PEN);
    }
    // 頭頂部のノックボタン
    px(3, 4, "#4e5e78", K_PEN);
    px(4, 3, "#a8b8d0", K_PEN);

    // 側面ポケットクリップ（右上に平行）
    for (let i = 0; i < 5; i++) {
      px(6 + i, 3 + i, i === 0 ? "#ffffff" : "#b8c8dc", K_PEN);
    }

    // 赤い診察カラーリングとレンズ
    px(11, 11, "#e8383c", K_PEN);
    px(12, 11, "#ff7070", K_PEN);
    px(11, 12, "#a41e26", K_PEN);
    px(12, 12, "#dce8f6", K_PEN);
    px(13, 13, bright ? "#ffffff" : "#d4f2ff", K_BEAM);

    // 金属ボディを走るキラリ光沢
    const gl = f % 24;
    if (gl >= 2 && gl <= 9) {
      post.push([3 + gl, 3 + gl, "#ffffff"]);
    }
    if (bright) {
      post.push([15, 15, "#ffffff"]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    oCol = new Array(S * S).fill(K_PEN);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return medical_penlight_8bit;
},
function(){
const chaos_magnet_pendulum_8bit = (() => {
  // 磁石の上で踊るカオス振り子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251818";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function disc(cx, cy, rx, ry, hi, mid, sh) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          px(x, y, dy < -0.25 ? hi : dy > 0.35 ? sh : mid);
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
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N * Math.PI * 2;

    // ゆったり広めの円形木製台座
    disc(11.5, 17.6, 7.2, 2.5, "#b47440", "#8c542e", "#5a2e18");
    disc(11.5, 16.5, 6.8, 2.1, "#c8884c", "#a06236", "#784222");

    // 3色の円盤磁石（赤・緑・青を大きくくっきり）
    disc(11.5, 14.9, 2.1, 1.2, "#88ec7c", "#3ec452", "#1c7c32");
    disc(7.8, 16.2, 2.1, 1.2, "#ff8278", "#e83c3c", "#9c1e24");
    disc(15.2, 16.2, 2.1, 1.2, "#7cc8ff", "#308cf0", "#1a4ea4");

    // 広めに開いた木のA字スタンド支柱
    for (let y = 4; y <= 15; y++) {
      const lx = Math.round(10.5 - (y - 4) * 0.5);
      const rx = Math.round(12.5 + (y - 4) * 0.5);
      px(lx, y, "#e8b874"); px(lx + 1, y, "#a06236");
      px(rx, y, "#a06236"); px(rx + 1, y, "#e8b874");
    }
    // 頂点の真鍮ピボット金具
    px(11, 3, "#ffe878"); px(12, 3, "#d89824");
    px(10, 4, "#e8b434"); px(11, 4, "#ffd848"); px(12, 4, "#d89824"); px(13, 4, "#9c6216");

    // 3つの磁石へ引かれるように踊る銀の振り子球
    const bx = Math.round(11.5 + Math.sin(t) * 3.6 + Math.sin(t * 2) * 0.9);
    const by = Math.round(11.6 + Math.cos(t * 3) * 1.4 + Math.sin(t) * 0.4);

    // 吊り糸
    line(11.5, 4.5, bx, by - 1, "#382c38");

    // 濃縁付きで背景からくっきり浮き上がる銀球
    dot(bx, by - 2, "#251818"); dot(bx, by + 2, "#251818");
    dot(bx - 2, by, "#251818"); dot(bx + 2, by, "#251818");
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        dot(bx + dx, by + dy, (Math.abs(dx) === 1 && Math.abs(dy) === 1) ? "#251818" : "#647a98");
      }
    }
    dot(bx, by - 1, "#eef6ff");
    dot(bx - 1, by, "#c8dcf0");
    dot(bx + 1, by, "#8096b4");
    dot(bx, by, "#ffffff");

    // 近づいた磁石がぴかりと反応
    if (Math.hypot(bx - 7.8, by - 15) < 4.8) dot(7, 15, "#fff2ee");
    if (Math.hypot(bx - 11.5, by - 14) < 3.8) dot(11, 14, "#eeffee");
    if (Math.hypot(bx - 15.2, by - 15) < 4.8) dot(15, 15, "#eef8ff");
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
return chaos_magnet_pendulum_8bit;
},
function(){
const cycling_water_bidon_8bit = (() => {
  // 自転車ケージの競技用ボトル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d1526";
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

  const PAL = {
    B: "#0f78ec", b: "#0950b5", h: "#52d1ff", w: "#eef8ff",
    o: "#ff8c2c", c: "#2b354d", C: "#566787", l: "#899ab8",
    d: "#1d2438", n: "#80eaff", W: "#ffffff"
  };

  // わずかに右傾きした競技ボトルと黒いアルミケージ
  const base = [
    "........nWn...",
    ".......CCcc...",
    "......Cccccc..",
    ".....BBBBBBB..",
    "....dBhBBBBb..",
    "....CBhBBBBbC.",
    "...CdBwwwwBbC.",
    "...CdBooooBbC.",
    "...CCBBBBBbbC.",
    "..CdlBBBBBBbd.",
    "..CdCBBBBBbCd.",
    "...CCdBBBBddC.",
    "...CCCBBBBCC..",
    "....ddddddd..."
  ];

  function scene(f) {
    const t = f % 24;
    const pop = t >= 3 && t <= 11 ? 1 : 0;
    const sq = t >= 4 && t <= 8 ? 1 : 0;

    art(4, 6 + sq, base, PAL);
    if (pop) {
      // 押し出された飲み口
      art(12, 5, ["nWn", "CCc"], PAL);
    }

    // ボトル側面の艶ハイライト移動
    const sh = Math.floor((t % 12) / 3);
    if (sh < 3) {
      px(10 + (sh > 1 ? 1 : 0), 9 + sh * 2, "#b5f3ff");
    }

    // ぴょんと弾ける水しぶき
    if (t >= 3 && t <= 15) {
      const p = t - 3;
      if (p < 3) {
        dot(14, 4 - p, "#25a3ff");
        dot(15, 5 - p, "#6be0ff");
      } else if (p < 8) {
        const k = p - 3;
        dot(15 + Math.floor(k / 2), 2 + Math.floor(k / 3), "#1e96ff");
        dot(16 + Math.floor(k / 2), 3 + Math.floor(k / 2), "#68dcff");
        dot(13, 3 + Math.floor(k / 3), "#a6efff");
      } else {
        const k = p - 8;
        dot(18, 4 + Math.min(3, k), "#38b6ff");
        if (k < 3) dot(17, 2 + k, "#7ce2ff");
      }
    }
    if (f >= 28 && f <= 36) {
      const k = f - 28;
      dot(15 + Math.min(3, Math.floor(k / 2)), 4 - Math.round(Math.sin(k / 8 * Math.PI) * 2), "#1b92f0");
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
return cycling_water_bidon_8bit;
},
function(){
const porcelain_slip_pitcher_8bit = (() => {
  // 磁器土の真っ白な泥漿ピッチャー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221826";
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

  const PAL = {
    W: "#ffffff", s: "#ddeaf7", m: "#b2c8e0",
    G: "#8aa3bf", g: "#647c99", d: "#455873",
    T: "#bf885e", t: "#8c5b3b"
  };

  const pitcher = [
    "...ssssWWWWWss...",
    "..sWWWWWWWWWWWss.",
    ".GGsWWWWWWWWWsss.",
    "G..gGGmsssGGmWW..",
    "G..GGGGgggGGGW...",
    "G.gGGGGGgggG.s...",
    "GGgGGGGGgggG.....",
    ".GGgGGGGggGG.....",
    "..gGGGGGGggG.....",
    "..gGGGGGGggd.....",
    "...gGGGGggd......",
    "...TTTTTTtt......",
    "....TTTTtt......."
  ];

  function scene(f) {
    art(3, 5, pitcher, PAL);

    // 液面のぷるんとした波打ち
    const w = Math.round(Math.sin(f / 48 * Math.PI * 2 * 2) * 1.0);
    px(8 + w, 5, "#ffffff");
    px(9 + w, 5, "#ffffff");
    px(11 - w, 6, "#ddeaf7");
    px(10 + w, 7, "#b2c8e0");

    // 注ぎ口からとろりと伸びる白い泥漿（最初から垂れが見える）
    const ph = f % 48;
    const stretch = ph < 26 ? 2 + Math.floor(ph / 8) : 0;
    const fallY = ph >= 26 && ph < 38 ? Math.floor((ph - 26) * 0.6) : -1;

    // 固定の注ぎ口垂れ
    px(16, 9, "#ffffff");
    px(17, 9, "#ddeaf7");
    px(16, 10, "#ffffff");
    px(17, 10, "#ddeaf7");
    px(16, 11, "#ffffff");

    if (ph < 26) {
      for (let i = 0; i < stretch; i++) {
        px(16, 12 + i, i === stretch - 1 ? "#ffffff" : "#ddeaf7");
        if (i === stretch - 1 && stretch >= 2) px(17, 12 + i, "#ddeaf7");
      }
    } else if (fallY >= 0) {
      const dy = Math.min(18, 12 + fallY);
      px(16, dy, "#ffffff");
      px(17, dy, "#ddeaf7");
      if (dy < 18) px(16, dy - 1, "#ddeaf7");
    }

    // 地面の白い泥漿だまり（着滴時にぷっくり広がる）
    const ripple = ph >= 35 && ph <= 44 ? 1 : 0;
    art(13, 19, [ripple ? "sWWWWWWs" : ".sWWWWs."], PAL);
    if (ripple) {
      px(16, 18, "#ffffff");
      px(17, 18, "#ddeaf7");
    }
    px(15, 19, "#ddeaf7");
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
return porcelain_slip_pitcher_8bit;
},
function(){
const jade_ribbon_chakram_8bit = (() => {
  // 翡翠輪と赤い房の舞踏戦輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1d1424";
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
    const cx = 10, cy = 10;
    const rot = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(rot * 2) * 0.5);

    // 翡翠の滑らかな円輪（3つの金飾りが回転）
    for (let y = 2; y <= 18; y++) {
      for (let x = 2; x <= 18; x++) {
        const dx = x - cx, dy = y - (cy + bob);
        const r = Math.hypot(dx, dy);
        if (r >= 4.2 && r <= 6.8) {
          const ang = Math.atan2(dy, dx);
          // 立体感のある翡翠色
          let c = "#239d82";
          if (dx + dy < -2.2) c = "#67e0b8";
          else if (dx + dy < 2.2) c = "#2dc29a";
          else c = "#177064";

          // 3箇所の金バンドがくるくる回る
          for (let k = 0; k < 3; k++) {
            const target = rot + k * (Math.PI * 2 / 3);
            let diff = Math.abs(Math.atan2(Math.sin(ang - target), Math.cos(ang - target)));
            if (diff < 0.24) {
              c = r > 5.5 ? "#ffd452" : "#c78624";
            }
          }
          // 内側の縁光沢
          if (r < 4.9 && c === "#239d82") c = "#4dd4aa";
          px(x, y, c);
        }
      }
    }

    // 結び目の金＆赤リング（右下）
    const kx = 14, ky = 14 + bob;
    px(kx, ky, "#ff5c6c");
    px(kx + 1, ky, "#c91c3b");
    px(kx, ky + 1, "#d92544");
    px(kx + 1, ky + 1, "#f2c144");

    // 優雅にたなびく二本の赤い絹房
    for (let s = 1; s <= 6; s++) {
      const wave1 = Math.sin(rot * 2 - s * 0.65) * 1.1;
      const wave2 = Math.sin(rot * 2 - s * 0.7 + 1.0) * 1.3;
      const x1 = Math.min(20, kx + Math.round(s * 0.75 + wave1 * 0.35));
      const y1 = Math.min(20, ky + Math.round(s * 0.95));
      px(x1, y1, s < 3 ? "#ff5b6c" : s < 5 ? "#e02442" : "#a81834");
      if (s <= 4) px(x1 + 1, y1, "#c71b38");

      const x2 = Math.min(20, kx + Math.round(s * 1.05));
      const y2 = Math.min(19, ky + Math.round(s * 0.45 + wave2 * 0.5));
      px(x2, y2, s < 3 ? "#ff737d" : "#dc2242");
    }

    // 翡翠の輝き粒子
    const sp = Math.floor(f / 8) % 6;
    if (sp === 0 || sp === 1) dot(3, 5, "#6ee8be");
    if (sp === 2 || sp === 3) dot(17, 4, "#3fd1a2");
    if (sp === 4 || sp === 5) dot(4, 16, "#55dda8");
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
return jade_ribbon_chakram_8bit;
},
function(){
const tin_can_pyramid_toss_8bit = (() => {
  // 積み上げた空き缶倒しゲーム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221626";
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

  const CANS = {
    r: ["#f25252", "#c92434", "#911428"],
    b: ["#49a6ff", "#1f68db", "#154199"],
    y: ["#ffe05e", "#f0ae24", "#bd7614"]
  };

  function drawCan(x, y, col) {
    const [hi, mid, lo] = CANS[col];
    px(x, y, "#eef4fc"); px(x + 1, y, "#cbd8ea"); px(x + 2, y, "#cbd8ea"); px(x + 3, y, "#8e9eb5");
    px(x, y + 1, hi); px(x + 1, y + 1, mid); px(x + 2, y + 1, mid); px(x + 3, y + 1, lo);
    px(x, y + 2, "#fff5e6"); px(x + 1, y + 2, hi); px(x + 2, y + 2, mid); px(x + 3, y + 2, lo);
    px(x, y + 3, mid); px(x + 1, y + 3, lo); px(x + 2, y + 3, lo); px(x + 3, y + 3, "#647287");
  }

  function scene(f) {
    // 木の棚台
    for (let x = 6; x <= 20; x++) {
      px(x, 19, x % 3 === 0 ? "#b87442" : "#9c592f");
      px(x, 20, "#63351c");
    }

    // 衝撃・揺れタイミング
    let topDx = 0, topDy = 0, midDx = 0;
    if (f >= 15 && f < 34) {
      const k = f - 15;
      topDx = Math.round(Math.sin(k * 1.15) * (1 - k / 20) * 1.8);
      topDy = k < 5 ? -1 : 0;
      if (k < 12) midDx = Math.round(Math.sin(k * 1.6) * (1 - k / 14) * 1.0);
    }

    // 下段：赤・黄・青
    drawCan(6, 15, "r");
    drawCan(11, 15, "y");
    drawCan(16, 15, "b");
    // 中段：青・赤
    drawCan(8 + midDx, 10, "b");
    drawCan(14 + midDx, 10, "r");
    // 上段：黄
    drawCan(11 + topDx, 5 + topDy, "y");

    // 間の暗い仕切り線
    px(10, 16, K); px(10, 17, K); px(15, 16, K); px(15, 17, K);
    px(13 + midDx, 11, K); px(13 + midDx, 12, K);

    // 左の宙から飛んで当たって跳ね返る赤いボール（缶から離して見やすく）
    let bx = 2, by = 11;
    if (f < 15) {
      const p = f / 14;
      bx = Math.round(2 + p * 5);
      by = Math.round(11 - Math.sin(p * Math.PI * 0.7) * 3);
    } else if (f < 28) {
      const p = (f - 15) / 13;
      bx = Math.round(7 - p * 5);
      by = Math.round(8 + p * 3 - Math.sin(p * Math.PI) * 2);
    } else {
      bx = 2;
      by = f >= 36 && f <= 41 ? 10 : 11;
    }

    px(bx, by, "#ff7878"); px(bx + 1, by, "#e02c3e");
    px(bx, by + 1, "#d92238"); px(bx + 1, by + 1, "#8f1229");

    // ヒット火花
    if (f >= 14 && f <= 18) {
      dot(8, 8, "#ffe466");
      dot(6, 9, "#ff9933");
      dot(9, 7, "#fff5b8");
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
return tin_can_pyramid_toss_8bit;
},
function(){
const relic_socket_slot_ui_8bit = (() => {
  // 遺物を嵌める三連宝石ソケットUI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b1626";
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

  const PAL = {
    L: "#e6eef8", S: "#a4b3ca", s: "#6e7e99", d: "#414c66"
  };

  const framePlate = [
    "........LL........",
    ".......LSSs.......",
    ".LLLLLLLLLLLLLLLL.",
    ".LSSsSSsSSsSSsSSs.",
    "LSSs...........sSd",
    "LsS.............sd",
    "Lss.............sd",
    ".sss...........sd.",
    ".dddddddddddddddd.",
    ".......sssd.......",
    "........dd........"
  ];

  function scene(f) {
    art(3, 7, framePlate, PAL);

    // 左ソケット：赤いルビー
    art(5, 11, [
      "sRRs",
      "RwRr",
      "Rrrq",
      "sqqs"
    ], { s: "#2d243b", R: "#ff5c74", w: "#ffd6de", r: "#d91e3b", q: "#801026" });

    // 中ソケット：青いサファイア
    art(10, 11, [
      "sBBs",
      "BwBb",
      "Bbbn",
      "snns"
    ], { s: "#2d243b", B: "#5cbdff", w: "#daf6ff", b: "#1d6ee8", n: "#123b94" });

    // 宝石の上をきらりと滑る光沢
    const glint = f % 48;
    if (glint >= 4 && glint <= 8) dot(6 + Math.floor((glint - 4) / 2), 12, "#ffffff");
    if (glint >= 22 && glint <= 26) dot(11 + Math.floor((glint - 22) / 2), 12, "#ffffff");

    // 右空きソケット：黄金色の点滅（中央に明るい菱芯）
    const pulse = (Math.sin(f / 48 * Math.PI * 2 * 2) + 1) * 0.5;
    const rim = pulse > 0.6 ? "#ffe875" : pulse > 0.25 ? "#f0b42c" : "#b87a1c";
    const core = pulse > 0.55 ? "#fff6b8" : pulse > 0.25 ? "#ffd452" : "#6e4c1b";
    art(15, 11, [
      "gggg",
      "gceg",
      "gecg",
      "gggg"
    ], { g: rim, e: "#281e36", c: "#4a3317" });
    px(16, 12, core); px(17, 13, "#8a5e1e");
    px(17, 12, "#f0b830"); px(16, 13, core);

    // 銀枠の上で宙に浮く黄金の下向き矢印マーカー
    const bob = pulse > 0.5 ? 0 : 1;
    dot(16, 3 + bob, "#e0991f");
    dot(17, 3 + bob, "#ffd24c");
    dot(18, 3 + bob, "#e0991f");
    dot(17, 4 + bob, "#fff2a6");
    dot(17, 5 + bob, "#c47d14");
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
return relic_socket_slot_ui_8bit;
}
]);
