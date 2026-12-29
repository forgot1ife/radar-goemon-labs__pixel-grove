window.pixelBatch("7071-8bit",[
function(){
const arctic_fishing_cabins_8bit = (() => {
  // 雪山の麓に並ぶ赤い漁師小屋　12fps・48コマ（角丸ミニチュア風景タイル）
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function fillRect(x, y, w, h, c) {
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
    // 極海の青空ベース（四辺2px以上の透明余白を確保するため内側は3..20）
    for (let y = 3; y <= 12; y++) {
      const c = y < 5 ? "#264e82" : y < 8 ? "#3a72ad" : "#64a1d1";
      fillRect(3, y, 18, 1, c);
    }
    // 暗い極海の水面
    for (let y = 14; y <= 20; y++) {
      const c = y < 16 ? "#1b3f6b" : y < 19 ? "#142e52" : "#0f223d";
      fillRect(3, y, 18, 1, c);
    }
    // 背後の白い雪峰
    const leftPeak = [
      [7, 5, "#f2f8ff"],
      [6, 6, "#f2f8ff"], [7, 6, "#e0eeff"], [8, 6, "#a4c6e8"],
      [5, 7, "#f2f8ff"], [6, 7, "#d9ebff"], [7, 7, "#a4c6e8"], [8, 7, "#799ec7"], [9, 7, "#6588b3"],
      [4, 8, "#f2f8ff"], [5, 8, "#cce2fa"], [6, 8, "#93b8de"], [7, 8, "#6a8db8"], [8, 8, "#5878a1"], [9, 8, "#8fb5db"], [10, 8, "#5878a1"]
    ];
    for (const [x, y, c] of leftPeak) px(x, y, c);
    const rightPeak = [
      [14, 4, "#f7fbff"],
      [13, 5, "#f7fbff"], [14, 5, "#deedff"], [15, 5, "#a3c6e8"],
      [12, 6, "#f7fbff"], [13, 6, "#d9ebff"], [14, 6, "#b4d2f0"], [15, 6, "#7aa0c9"], [16, 6, "#6489b3"],
      [11, 7, "#f2f8ff"], [12, 7, "#c9e0f8"], [13, 7, "#90b5de"], [14, 7, "#668ab5"], [15, 7, "#56759c"], [16, 7, "#56759c"], [17, 7, "#7aa0c9"],
      [10, 8, "#f2f8ff"], [11, 8, "#bdd7f2"], [12, 8, "#7da1c9"], [13, 8, "#5a79a1"], [14, 8, "#526f94"], [15, 8, "#7aa0c9"], [16, 8, "#4c678a"], [17, 8, "#4c678a"], [18, 8, "#7aa0c9"]
    ];
    for (const [x, y, c] of rightPeak) px(x, y, c);
    // 麓の雪の斜面と岩肌
    fillRect(3, 9, 18, 4, "#dcebfa");
    fillRect(3, 9, 18, 1, "#b4d0ed");
    px(3, 10, "#9ab9db"); px(4, 10, "#b8d2ed");
    px(10, 10, "#8eb0d4"); px(11, 10, "#b8d2ed");
    px(19, 10, "#9ab9db"); px(20, 10, "#85a6c9");
    // 岸辺の白い雪帯
    fillRect(3, 13, 18, 1, "#edf5ff");
    px(3, 13, "#b7d1eb"); px(11, 13, "#c4dcf2"); px(20, 13, "#b7d1eb");

    // 左の赤い漁師小屋（高床式）
    px(6, 9, "#f5f9ff"); px(7, 9, "#f5f9ff"); px(8, 9, "#dce8f5");
    px(5, 10, "#f5f9ff"); px(6, 10, "#d9363c"); px(7, 10, "#b8252d"); px(8, 10, "#d9363c"); px(9, 10, "#dce8f5");
    fillRect(5, 11, 5, 3, "#cf3036");
    fillRect(8, 11, 2, 3, "#991f28");
    // 小屋の暖かい窓と白い枠
    const glowA = Math.sin(f * Math.PI * 2 / N) > -0.2;
    px(6, 12, glowA ? "#ffe680" : "#ffd059");
    px(7, 11, "#fff6c7");
    px(8, 12, "#f2b844");
    // 高床の柱
    px(5, 14, "#5e3c2f"); px(9, 14, "#4a2e24");
    px(5, 15, "#42271e"); px(9, 15, "#362019");

    // 右の赤い漁師小屋（やや大きめ）
    px(14, 8, "#f7fbff"); px(15, 8, "#f7fbff"); px(16, 8, "#dce8f5");
    px(13, 9, "#f7fbff"); px(14, 9, "#e03a3e"); px(15, 9, "#c42931"); px(16, 9, "#e03a3e"); px(17, 9, "#dce8f5");
    px(12, 10, "#f7fbff"); fillRect(13, 10, 5, 4, "#d93238"); px(18, 10, "#dce8f5");
    fillRect(16, 10, 2, 4, "#9e212a");
    // 屋根雪の垂れ
    px(12, 11, "#c7dcef"); px(18, 11, "#c7dcef");
    // 暖かな灯りの窓
    px(14, 11, "#fff4bd"); px(14, 12, "#ffd95e");
    px(16, 11, "#ffd254"); px(16, 12, "#f5aa38");
    // 白い扉・高床柱
    px(15, 13, "#e8edf5");
    px(13, 14, "#5e3c2f"); px(15, 14, "#4a2e24"); px(17, 14, "#4a2e24");
    px(13, 15, "#42271e"); px(17, 15, "#362019");

    // 桟橋
    px(10, 14, "#855b42"); px(11, 14, "#9e6e50"); px(12, 14, "#704a36");

    // 暗い水面にゆらゆら映る赤い小屋と灯り
    for (let j = 0; j < 5; j++) {
      const y = 16 + j;
      const swayL = Math.round(Math.sin(f * Math.PI * 2 / N + j * 1.15) * 0.75);
      const swayR = Math.round(Math.sin(f * Math.PI * 2 / N + j * 1.05 + 1.8) * 0.75);
      const rCol = j < 2 ? "#7a2334" : "#4d1d34";
      const yCol = j === 0 ? "#ffe078" : j < 3 ? "#e6a43e" : "#9c6230";
      px(6 + swayL, y, rCol);
      px(7 + swayL, y, j < 3 ? yCol : rCol);
      px(8 + swayL, y, rCol);
      px(14 + swayR, y, j < 4 ? yCol : rCol);
      px(15 + swayR, y, rCol);
      px(16 + swayR, y, j < 3 ? "#d99236" : rCol);
      px(17 + swayR, y, rCol);
    }
    // 水面のさざ波ハイライト
    const wShift = Math.floor(f / 6) % 8;
    px(4 + (wShift % 3), 17, "#2c5a8a");
    px(10 + ((wShift + 2) % 3), 18, "#295480");
    px(18 - (wShift % 2), 19, "#244973");

    // 空のきら星と舞う雪粒
    const s1 = (f % 24) < 12;
    px(4, 4, s1 ? "#d4ebff" : "#7ca8d6");
    px(19, 5, s1 ? "#8eb8e0" : "#e3f2ff");
    for (let k = 0; k < 4; k++) {
      const fx = (4 + k * 5 + Math.floor(f / 8) + (k % 2)) % 17;
      const fy = (3 + k * 3 + Math.floor(f / 6)) % 12;
      dot(3 + fx, 3 + fy, "#eef6ff");
    }

    // 角丸タイル形状（四隅を切り落として1pxアウトラインが四辺2px余白に収まる）
    px(3, 3, ""); px(20, 3, ""); px(3, 20, ""); px(20, 20, "");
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
return arctic_fishing_cabins_8bit;
},
function(){
const surgical_scrub_brush_8bit = (() => {
  // 手洗い用の滅菌スクラブブラシ　12fps・36コマ
  const S = 24, N = 36;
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    });
  }
  function bubble(cx, cy, phase, maxH, seed) {
    const t = ((phase + seed * 9) % N) / N;
    const y = Math.round(cy - t * maxH);
    const x = Math.round(cx + Math.sin(t * Math.PI * 2 + seed) * 1.1);
    if (t < 0.78) {
      if (t > 0.25 && t < 0.65 && seed % 2 === 0) {
        dot(x, y, "#ffffff");
        dot(x + 1, y, "#c4e8fc");
        dot(x, y + 1, "#d9f2ff");
        dot(x + 1, y + 1, "#8ccbf0");
      } else {
        dot(x, y, "#f5fcff");
      }
    } else if (t < 0.9) {
      // 弾ける瞬間の小さな白い閃き
      dot(x - 1, y, "#e8f9ff");
      dot(x + 1, y, "#ffffff");
      dot(x, y - 1, "#c4e8fc");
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.45);
    const oy = 9 + bob;
    // 青い滅菌スポンジと白いブラシベース
    art(3, oy, [
      "...LLLLLLLLLLLL...",
      "..LLBBBBbBBBBBBL..",
      ".LBbBBBBBBbBBBBBD.",
      ".LBBBBbBBBBbBBBBDD",
      "bBBbBBBBBBBBBBbBDD",
      "BBBBBBBBBBBBBBBBDD",
      "PPPPPPPPPPPPPPPPpp",
      "WWWWWWWWWWWWWWWWww",
      "W w W w W w W w ww",
      "W w W w W w W w ww"
    ], {
      L: "#7cd0fa", B: "#3793db", b: "#2069a8", D: "#195287",
      P: "#eef6fc", p: "#bcd2e6",
      W: "#ffffff", w: "#b8cee3"
    });
    // ブラシ毛先を細く際立たせる
    for (let x = 4; x <= 17; x += 2) {
      px(x, oy + 8, "#ffffff");
      px(x + 1, oy + 8, "#9fb8d1");
      px(x, oy + 9, "#e6f1fa");
      px(x + 1, oy + 9, "#7d9ab8");
    }
    // 端の白い側面ブラシ
    px(18, oy + 8, "#c2d7eb"); px(19, oy + 8, "#8da6c2");
    px(18, oy + 9, "#adc4db"); px(19, oy + 9, "#7590ad");
    // 滅菌スポンジの白い泡だまり
    const pulse = (f % 18) < 9 ? 0 : 1;
    px(5, oy - 1, "#ffffff"); px(6, oy - 1, "#e6f7ff");
    px(10, oy - 1, "#ffffff"); px(11, oy - 1, "#d9f1ff"); px(12, oy - 1, "#ffffff");
    px(15, oy - 1, pulse ? "#ffffff" : "#e3f5ff");
    px(6, oy, "#f2fbff"); px(7, oy, "#d4eeff");
    px(11, oy, "#ffffff"); px(12, oy, "#f2fbff");
    px(14, oy + 1, "#e6f7ff");
    // スポンジ中央にさりげない医療クロス風の白ハイライト
    px(9, oy + 3, "#a8e0ff"); px(10, oy + 3, "#dff4ff");
    px(9, oy + 4, "#dff4ff");

    // ぽこぽこ弾けて浮かぶ清潔な白い泡粒
    bubble(6, oy - 1, f, 6, 0);
    bubble(9, oy - 2, f, 6, 1);
    bubble(13, oy - 1, f, 7, 2);
    bubble(16, oy - 1, f, 5, 3);
    bubble(11, oy - 2, f, 6, 4);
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
return surgical_scrub_brush_8bit;
},
function(){
const crafting_anvil_blueprint_8bit = (() => {
  // 設計図を解放する青写真巻物UI　12fps・36コマ
  const S = 24, N = 36;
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function fillRect(x, y, w, h, c) {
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
    // 巻物がゆっくり少し広がって戻るリズム
    const open = Math.round((Math.sin(f * Math.PI * 2 / N) * 0.5 + 0.5) * 1.0);
    const lx = 4 - open;
    const rx = 18 + open;

    // 鮮やかな青写真シート本体
    fillRect(lx + 1, 7, rx - lx - 1, 11, "#1e67c9");
    fillRect(lx + 1, 7, rx - lx - 1, 1, "#5aa8ff");
    fillRect(lx + 1, 17, rx - lx - 1, 1, "#14458f");
    // 設計図の方眼線と金床シルエット
    for (let x = lx + 3; x < rx - 1; x += 3) {
      for (let y = 8; y < 17; y += 2) px(x, y, "#3d88e8");
    }
    // 中央の白い金床ライン図
    const ax = 8, ay = 13;
    px(ax, ay, "#d9f0ff"); px(ax + 1, ay, "#d9f0ff"); px(ax + 2, ay, "#ffffff");
    px(ax + 3, ay, "#ffffff"); px(ax + 4, ay, "#d9f0ff"); px(ax + 5, ay, "#d9f0ff");
    px(ax + 2, ay + 1, "#d9f0ff"); px(ax + 3, ay + 1, "#d9f0ff");
    px(ax + 1, ay + 2, "#9ed0ff"); px(ax + 2, ay + 2, "#d9f0ff");
    px(ax + 3, ay + 2, "#d9f0ff"); px(ax + 4, ay + 2, "#9ed0ff");
    // 補助線
    px(ax - 1, ay + 3, "#8ac4ff"); px(ax + 6, ay + 3, "#8ac4ff");

    // 左右の巻物ロール軸と黄金キャップ
    for (const rxPos of [lx, rx]) {
      fillRect(rxPos, 6, 2, 13, "#d6e9ff");
      fillRect(rxPos + 1, 6, 1, 13, "#7eb0e8");
      px(rxPos, 5, "#ffd95e"); px(rxPos + 1, 5, "#c9861f");
      px(rxPos, 19, "#f0b438"); px(rxPos + 1, 19, "#a36310");
    }

    // 上に載る黄金の小さな金槌（やや斜めに鎮座して少し弾む）
    const hy = 5 - Math.round((Math.sin(f * Math.PI * 2 / N) * 0.5 + 0.5) * 0.6);
    // 木の柄
    px(11, hy + 4, "#9e5a30"); px(12, hy + 3, "#c47842");
    px(13, hy + 2, "#b56a38"); px(14, hy + 1, "#8c4d26");
    // 黄金の槌頭
    px(12, hy - 1, "#fff3b5"); px(13, hy - 1, "#ffe066");
    px(13, hy, "#ffcf40"); px(14, hy, "#f5aa1f"); px(15, hy, "#d48512");
    px(14, hy + 1, "#ffe066"); px(15, hy + 1, "#f5aa1f"); px(16, hy + 1, "#a6620c");
    px(15, hy + 2, "#c97b14"); px(16, hy + 2, "#8c4e0a");

    // 中央に浮かび上がる白い閃光の星マーク
    const sp = Math.sin(f * Math.PI * 2 / N - 0.6);
    if (sp > -0.3) {
      const sx = 10, sy = 11;
      dot(sx, sy, "#ffffff");
      if (sp > 0.1) {
        dot(sx - 1, sy, "#fff8d6"); dot(sx + 1, sy, "#fff8d6");
        dot(sx, sy - 1, "#fff8d6"); dot(sx, sy + 1, "#fff8d6");
      }
      if (sp > 0.55) {
        dot(sx - 2, sy, "#a6deff"); dot(sx + 2, sy, "#a6deff");
        dot(sx, sy - 2, "#a6deff"); dot(sx, sy + 2, "#a6deff");
        dot(sx - 1, sy - 1, "#fff0a8"); dot(sx + 1, sy - 1, "#fff0a8");
        dot(sx - 1, sy + 1, "#fff0a8"); dot(sx + 1, sy + 1, "#fff0a8");
      }
    }
    // 隅の小さな解放スパークル
    if (f >= 18 && f <= 28) {
      dot(7, 8, "#ffffff");
      dot(16, 15, "#ffe880");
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
return crafting_anvil_blueprint_8bit;
},
function(){
const mini_thermal_receipt_cam_8bit = (() => {
  // レシート紙に印刷する小型カメラ　12fps・36コマ
  const S = 24, N = 36;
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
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
    // レンズが光った後に感熱紙がせり出すアニメサイクル
    const flash = f >= 4 && f <= 9;
    let paperH = 4;
    if (f >= 10 && f < 22) paperH = 4 + Math.round(((f - 10) / 11) * 2.4);
    else if (f >= 22 && f < 30) paperH = 6;
    else if (f >= 30) paperH = 6 - Math.round(((f - 30) / 6) * 2.0);
    const pyTop = 9 - paperH;

    // 上部から伸びる白い感熱紙（ギザギザ上端）
    for (let x = 8; x <= 14; x++) {
      const zig = x % 2 === 0 ? 0 : 1;
      for (let y = pyTop + zig; y <= 9; y++) {
        px(x, y, x === 14 ? "#d4e0ed" : "#fffdf7");
      }
    }
    // 印字された写真風の点線
    const printShift = Math.floor(f / 6) % 2;
    for (let y = pyTop + 2 + printShift; y <= 8; y += 2) {
      px(9, y, "#8a99ad"); px(10, y, "#adb9c9"); px(12, y, "#8a99ad"); px(13, y, "#b8c4d4");
    }

    // 丸みのある水色カメラ本体
    art(3, 9, [
      "..BBBBBBBBBBB.r.",
      ".BLLLLLLLLLLLBBB",
      "BLBBBBBBBBBBBBBD",
      "BBBBssssssssBBBD",
      "BBBsgGGGGGGgsBBD",
      "BBBsgGggggGgsBBD",
      "BBBsgGgGGgGgsBBD",
      "BBBsgGGGGGGgsBBD",
      "BBBBssssssssBDDD",
      ".BDDDDDDDDDDDDD.",
      "..DDDDDDDDDDDD.."
    ], {
      B: "#5abae8", L: "#a6e2ff", D: "#2b73ad",
      r: "#ff6b6b",
      s: "#c9d7e6", g: "#344257", G: "#192a45"
    });
    // 左上の小さな表示ランプ・ファインダー
    px(5, 11, "#2a3b52"); px(6, 11, "#e6f5ff");
    px(16, 11, flash ? "#fff7a8" : "#ff8585");
    // レンズ中心のガラス艶
    px(9, 13, "#61d9ff"); px(10, 13, "#b8f2ff");
    px(11, 14, "#245787"); px(12, 15, "#245787");
    px(8, 15, "#3880bf");
    // 排出スロットの影
    for (let x = 7; x <= 15; x++) px(x, 9, "#27374a");

    // レンズがぴかりと光る白い閃光
    if (flash) {
      const strong = f === 6 || f === 7;
      dot(10, 14, "#ffffff");
      dot(9, 14, "#d9f6ff"); dot(11, 14, "#d9f6ff");
      dot(10, 13, "#d9f6ff"); dot(10, 15, "#d9f6ff");
      if (strong) {
        dot(8, 14, "#a8eaff"); dot(12, 14, "#a8eaff");
        dot(10, 12, "#fff9cc"); dot(10, 16, "#fff9cc");
        dot(9, 13, "#ffffff"); dot(11, 13, "#ffffff");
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
return mini_thermal_receipt_cam_8bit;
},
function(){
const copper_rain_chain_cups_8bit = (() => {
  // 雨を伝わせる銅の鎖樋カップ　12fps・36コマ
  const S = 24, N = 36;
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
    });
  }
  function cup(cx, ty, ripple) {
    // 温かな赤銅色の花型カップ
    art(cx - 4, ty, [
      "Hhhbbwwdd",
      "LCCCCccDD",
      ".LCCCcDD.",
      "..lccdd.."
    ], {
      H: "#ffd9b5", h: "#f0a06e", b: "#1d4f8a", w: "#5ab3f5", d: "#5e2518",
      L: "#f2a472", C: "#d1683b", c: "#9e4326", D: "#69281a", l: "#b85530"
    });
    // 内側の澄んだ水面の揺らぎ
    px(cx - 1, ty, ripple ? "#a8e0ff" : "#5ab3f5");
    px(cx, ty, ripple ? "#e8f8ff" : "#388fd9");
    px(cx + 1, ty, "#2368ad");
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
    // 軒先の細い吊り具バー（全体が2..21に収まるように配置）
    for (let x = 6; x <= 17; x++) px(x, 3, x < 12 ? "#8c4a2e" : "#5c2b1c");

    // 縦に三段連なる銅のカップ
    const t = f % 18;
    const hit2 = t >= 7 && t <= 9;
    const hit3 = ((f + 9) % 18) >= 7 && ((f + 9) % 18) <= 9;

    // 細い鎖（上→中→下）
    px(11, 8, "#bd653e"); px(12, 9, "#8c4128");
    px(11, 14, "#bd653e"); px(12, 15, "#8c4128");
    // カップのわずかな揺れ
    const sw = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.45);
    cup(11, 4, false);
    cup(11 + sw, 10, hit2);
    cup(11, 16, hit3);

    // 落ち続ける澄んだ青い水滴（ぽとり・ぽとり）
    const d1 = Math.floor((t / 18) * 6);
    if (d1 >= 1 && d1 <= 5) {
      dot(11, 7 + d1, d1 % 2 === 0 ? "#e8f8ff" : "#5ec2ff");
      if (d1 >= 2 && d1 <= 4) dot(11, 6 + d1, "#2a84cc");
    }
    const t2 = (f + 9) % 18;
    const d2 = Math.floor((t2 / 18) * 6);
    if (d2 >= 1 && d2 <= 5) {
      dot(11, 13 + d2, d2 % 2 === 0 ? "#e8f8ff" : "#5ec2ff");
      if (d2 >= 2 && d2 <= 4) dot(11, 12 + d2, "#2a84cc");
    }
    const t3 = (f + 4) % 18;
    if (t3 >= 1 && t3 <= 6) {
      dot(11, 20, t3 < 4 ? "#e8f8ff" : "#5ec2ff");
    } else if (t3 >= 7 && t3 <= 12) {
      dot(11, 21, t3 < 10 ? "#5ec2ff" : "#e8f8ff");
    }
    // 着水時の小さな飛沫
    if (hit2) {
      dot(9 + sw, 9, "#b8e9ff");
      dot(13 + sw, 9, "#ffffff");
    }
    if (hit3) {
      dot(9, 15, "#b8e9ff");
      dot(13, 15, "#ffffff");
    }
    // 金属の艶がキラッと光る
    const shine = f % 36;
    if (shine < 10) px(8, 5, "#ffe8cc");
    else if (shine < 20) px(8 + sw, 11, "#ffe8cc");
    else if (shine < 30) px(8, 17, "#ffe8cc");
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
return copper_rain_chain_cups_8bit;
},
function(){
const harbor_life_ring_cabinet_8bit = (() => {
  // 赤い浮き輪が入った港の救命箱　12fps・36コマ（非常灯は多段階明滅）
  const S = 24, N = 36;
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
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
    // 非常灯の多段階スムーズ明滅（0.0〜1.0）
    const p = 0.5 - 0.5 * Math.cos(f * Math.PI * 2 / N);
    const lampCols = ["#5e1622", "#8f1d28", "#c92832", "#f5533d", "#ff965e", "#fff2bd"];
    const lvl = Math.min(5, Math.floor(p * 5.99));
    const core = lampCols[lvl];
    const side = lampCols[Math.max(0, lvl - 1)];

    // 上部の小さな赤い非常灯ドームと台座
    px(11, 4, core); px(12, 4, lvl >= 4 ? "#ffffff" : core);
    px(10, 5, side); px(11, 5, core); px(12, 5, core); px(13, 5, side);
    px(10, 6, "#5b6c82"); px(11, 6, "#8fa2ba"); px(12, 6, "#8fa2ba"); px(13, 6, "#455366");

    // 白い縦長の扉付きボックス本体
    art(5, 7, [
      "LLLLLLLLLLLLLS",
      "LWWWWWWWWWWWWs",
      "LWggggggggggWs",
      "LWgDDDDDDDDgWh",
      "LWgDrrWWrWDgWh",
      "LWgDrWDDWrDgWs",
      "LWgDWDDDDWDgWs",
      "LWgDrWDDWrDgWs",
      "LWgDrrWWrWDgWs",
      "LWgDDDDDDDDgWs",
      "LWggggggggggWs",
      "LWWWWWWWWWWWWs",
      "LssRRRRRRRRsss",
      ".DDDDDDDDDDDD."
    ], {
      L: "#ffffff", W: "#eef4fa", s: "#b8c9dc", S: "#98adc4",
      h: "#708299", g: "#344e6e", D: "#1d3552",
      r: "#d93038", R: "#cf2e36"
    });
    // 救命浮き輪を丸く赤白の帯で丁寧に描き直す
    const ring = [
      [10, 11, "#fff9f5"], [11, 11, "#e03131"], [12, 11, "#e03131"], [13, 11, "#fff9f5"],
      [9, 12, "#e03131"], [10, 12, "#ff5c5c"], [13, 12, "#e03131"], [14, 12, "#a81e28"],
      [9, 13, "#e03131"], [14, 13, "#a81e28"],
      [9, 14, "#fff9f5"], [10, 14, "#e03131"], [13, 14, "#a81e28"], [14, 14, "#dce3ed"],
      [10, 15, "#e03131"], [11, 15, "#a81e28"], [12, 15, "#fff9f5"], [13, 15, "#a81e28"]
    ];
    for (const [x, y, c] of ring) px(x, y, c);
    // 内側の暗い窓背景
    px(11, 12, "#19304d"); px(12, 12, "#19304d");
    px(10, 13, "#19304d"); px(11, 13, "#1f3a5c"); px(12, 13, "#1f3a5c"); px(13, 13, "#19304d");
    px(11, 14, "#19304d"); px(12, 14, "#19304d");
    // 窓ガラスの斜め反射
    px(8, 10, "#9ecaf0"); px(9, 10, "#c8e6ff");
    px(8, 11, "#7ab0de");
    // 扉の取っ手・赤い港の警戒帯
    px(17, 13, "#4e5e73"); px(17, 14, "#c9d6e5");
    px(6, 19, "#dce6f2"); px(17, 19, "#9fb3c9");

    // 非常灯が放つ滑らかな光の輪と放射光線
    if (lvl >= 2) {
      dot(9, 4, lvl >= 4 ? "#ff9e6b" : "#c43036");
      dot(14, 4, lvl >= 4 ? "#ff9e6b" : "#c43036");
      dot(11, 3, lvl >= 4 ? "#ffe69e" : "#f5533d");
      dot(12, 3, lvl >= 4 ? "#ffe69e" : "#f5533d");
    }
    if (lvl >= 3) {
      dot(8, 3, "#ff7b54"); dot(15, 3, "#ff7b54");
      dot(8, 5, "#d63b3e"); dot(15, 5, "#d63b3e");
    }
    if (lvl >= 4) {
      dot(7, 4, "#ff9e6b"); dot(16, 4, "#ff9e6b");
      dot(10, 2, "#ffe08a"); dot(13, 2, "#ffe08a");
    }
    if (lvl === 5) {
      dot(11, 2, "#fff5c7"); dot(12, 2, "#fff5c7");
      dot(6, 3, "#ffbfa0"); dot(17, 3, "#ffbfa0");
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
return harbor_life_ring_cabinet_8bit;
},
function(){
const cloche_felt_hat_ribbon_8bit = (() => {
  // 丸い鐘形のレトロなクロッシェ帽　12fps・36コマ
  const S = 24, N = 36;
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
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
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
    const tilt = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.55);
    const tail = Math.round(Math.sin(f * Math.PI * 2 / N + 1.4) * 0.65);
    const oy = 6 + tilt;

    // 深紅フェルトの釣鐘クロッシェ帽
    art(3, oy, [
      "......HHCCDD......",
      "....HHCCCCCCDD....",
      "...HCCCCCCCCCCD...",
      "..HCCCCCCCCCCCCD..",
      "..HCCCCRCCCCCCCD..",
      "..bbbbbKKKKbbbDD..",
      ".bbBBbbKkkKbbBBb..",
      ".HCCCCCKkkKCCCCDD.",
      "HCCCCRRCCCDDDDDDD.",
      "CCRRDDDDddddDDDDD.",
      "CDDdddddDDDDdddd..",
      ".ddddd......ddd..."
    ], {
      H: "#f06782", C: "#ad1f3d", R: "#d43b59", D: "#73132b", d: "#470c1c",
      b: "#2e2436", B: "#52445e", K: "#1c1621", k: "#3b3045"
    });
    // 頭頂部に柔らかなフェルトの光沢がゆっくり流れる
    const gleam = Math.floor((f / N) * 5);
    px(9 + gleam, oy + 1, "#ff99ab");
    px(8 + gleam, oy + 2, "#f06782");

    // 側面の黒い小さなリボン飾りとそっと揺れる端
    px(13, oy + 5, "#42364d"); px(14, oy + 5, "#2b2233");
    px(15, oy + 5, "#594a66"); px(16, oy + 5, "#2b2233");
    px(14, oy + 6, "#1f1826"); px(15, oy + 6, "#42364d");
    px(16, oy + 6, "#1f1826"); px(17, oy + 6, "#3b3045");
    // 垂れ下がって揺れるリボン端
    px(15, oy + 7, "#261e2e");
    px(16 + tail, oy + 8, "#30263b");
    px(16 + tail, oy + 9, "#1c1621");
    px(14, oy + 8, "#261e2e");
    px(14 + Math.min(0, tail), oy + 9, "#3d314a");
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
return cloche_felt_hat_ribbon_8bit;
},
function(){
const finger_cymbals_zills_8bit = (() => {
  // 指に付ける真鍮フィンガーシンバル　12fps・36コマ
  const S = 24, N = 36;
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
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
    // 2枚のシンバルがチリンと軽く合わさるモーション
    const phase = f % 18;
    let gap = 1;
    if (phase >= 4 && phase <= 7) gap = 0;
    else if (phase === 3 || phase === 8) gap = 0;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.4);
    const pal = {
      W: "#fff8c7", H: "#ffe070", G: "#edb336", g: "#bd7c1a", D: "#824b0d",
      r: "#d93244", R: "#ff6970", d: "#8c1a2a"
    };

    // 左の真鍮円盤＋赤いゴム紐
    art(4 + (1 - gap), 7 + bob, [
      "....W...",
      "...HG...",
      ".rrHGG..",
      "R.rHGG..",
      "d.rWGGD.",
      ".ddgGGD.",
      "...gDD..",
      "....D..."
    ], pal);
    // 左円盤の艶と厚み
    px(7 + (1 - gap), 9 + bob, "#fff6c2");
    px(6 + (1 - gap), 11 + bob, "#a86814");
    px(8 + (1 - gap), 12 + bob, "#ffe680");

    // 右の真鍮円盤＋赤いゴム紐
    art(12 - (1 - gap), 7 + bob, [
      "...W....",
      "..GGH...",
      "..GGHrr.",
      "..GGHr.R",
      ".DGGWr.d",
      ".DGggdd.",
      "..DDg...",
      "...D...."
    ], pal);
    px(16 - (1 - gap), 9 + bob, "#fff6c2");
    px(17 - (1 - gap), 11 + bob, "#a86814");
    px(15 - (1 - gap), 12 + bob, "#ffe680");

    // 金属の接触時にぱっと弾ける星形の光と響きの弧
    if (phase >= 4 && phase <= 10) {
      const peak = phase >= 5 && phase <= 7;
      dot(11, 10 + bob, "#ffffff");
      dot(12, 10 + bob, "#fff8d6");
      dot(11, 9 + bob, "#fff0a8");
      dot(11, 11 + bob, "#fff0a8");
      if (peak) {
        dot(11, 6 + bob, "#ffffff"); dot(12, 6 + bob, "#ffe680");
        dot(11, 5 + bob, "#ffe680");
        dot(11, 14 + bob, "#ffffff"); dot(12, 14 + bob, "#ffe680");
        dot(11, 15 + bob, "#ffe680");
        dot(9, 6 + bob, "#fff0b3"); dot(14, 6 + bob, "#fff0b3");
        dot(9, 15 + bob, "#fff0b3"); dot(14, 15 + bob, "#fff0b3");
      } else {
        dot(11, 5 + bob, "#ffd966");
        dot(12, 15 + bob, "#ffd966");
      }
    }
    // 音色の小さな余韻キラキラ
    if (phase >= 11 && phase <= 15) {
      dot(10, 5, "#ffe680");
      dot(13, 16, "#fff5bf");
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
return finger_cymbals_zills_8bit;
},
function(){
const stone_olive_press_house_8bit = (() => {
  // 石臼が外に並ぶオリーブ搾油小屋　12fps・36コマ
  const S = 24, N = 36;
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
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
    const sway = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.55);
    const warm = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / N * 2);

    // 温かな砂色石積みの平屋と赤瓦屋根（幅17pxに収め輪郭込み20px以内）
    art(4, 6, [
      ".....RRrrrr......",
      "...RRTTttRRrr....",
      "..RTTttRRTTttRR..",
      ".RTTttRRTTttRRtR.",
      "rrTTTTTTTTTTTTTdd",
      ".SSSssssSSSSssSD.",
      ".SSsDDDDSSWWssSD.",
      ".SSsDwwDSsWWssSD.",
      ".SSsDwwDSSSSssSD.",
      ".SSsDDDDSSSSssSD.",
      ".SSssSSsSSSSssSD.",
      "GGGggggGGGGggggGG"
    ], {
      R: "#de6845", T: "#c24b33", t: "#993424", r: "#852a1e", d: "#611c14",
      S: "#e6cfa3", s: "#bfa375", D: "#856b49",
      W: "#523220", w: "#3d2316",
      G: "#8c9c6b", g: "#64754a"
    });
    // 砂色の石積みディテール
    px(6, 11, "#f2e2be"); px(10, 15, "#a68b61"); px(13, 14, "#f0ddb4");
    // 軒先の丸い搾油石臼（右側）
    art(14, 12, [
      ".MMm.",
      "MmAmM",
      "MMaMM",
      "mMMM.",
      "oMMMo"
    ], { M: "#a8acb3", m: "#787c85", A: "#6e462c", a: "#4a2c1a", o: "#758f36" });
    px(15, 12, "#d9dde3"); px(16, 13, "#d1d5db");
    // 搾りたてオリーブオイルの艶がひとすじ
    px(16, 16, warm > 0.5 ? "#b5d645" : "#8dad31");

    // 入り口アーチと温かなランタンの灯り
    const lc = warm > 0.66 ? "#fff7c7" : warm > 0.33 ? "#ffd966" : "#f0a93e";
    px(11, 12, lc);
    px(10, 13, "#6b4128"); px(11, 13, "#4d2d1b"); px(12, 13, "#4d2d1b");
    px(10, 14, "#5e3821"); px(11, 14, "#3b2214"); px(12, 14, "#3b2214");
    px(10, 15, "#5e3821"); px(11, 15, "#3b2214"); px(12, 15, "#3b2214");
    // 扉横のランタンの柔らかい光の粒
    px(9, 12, warm > 0.5 ? "#ffcf59" : "#d98d2b");
    if (warm > 0.45) dot(9, 11, "#fff2ad");
    // 小窓の明かり
    px(6, 12, "#6b472d"); px(6, 13, warm > 0.5 ? "#ffd966" : "#e6a83e");

    // 揺れるオリーブの小枝（左側・x>=3に維持）
    px(3, 15, "#593e2c"); px(3, 14, "#4d6b3b"); px(3, 13, "#6e9450");
    px(3 + Math.max(0, sway), 12, "#94bd6d");
    px(4 + Math.max(0, sway), 11, "#a8cf82");
    px(4, 12, "#5c8244");
    px(3, 12, "#3f274a"); // 小さなオリーブの実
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
return stone_olive_press_house_8bit;
},
function(){
const quartz_vein_cliff_wall_8bit = (() => {
  // 石英の白い脈が走る岩壁タイル　12fps・36コマ
  const S = 24, N = 36;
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (c) px(x + i, y + j, c);
      }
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
    // 濃い灰色の硬い岩盤タイル
    art(3, 3, [
      "..LLLLLLLHMMMLMM..",
      ".LLMMQQLMMHMMdMMM.",
      "LMMMqqQQMMMdMMMMdM",
      "LMMdMqqQQMMMMMddMM",
      "MMMMddMqQQMMMdMMMM",
      "MMddMMMqqQQMMdMMdd",
      "MMMMMMMdMqQQqMMMdd",
      "MddMMdMMMqqQQQMMdM",
      "MMMMdMMMMdMqQQQMdM",
      "MMdMMddMMdMMqqQQMM",
      "MMMddMMMMMMddMqQQM",
      "MMdMMMMdMMdMMMqqQM",
      "dMMMMddMMMMMMddqQM",
      "MMddMMMMdMMddMMMqM",
      "MMMddMMddMMMMdMMd.",
      ".ddMMddMMddMMMdd..",
      "..ddddd...dddd...."
    ], {
      H: "#8f98ab", L: "#6e778a", M: "#4e5666", d: "#323745",
      Q: "#ffffff", q: "#b8d9f5"
    });
    // 岩盤の細い分岐脈
    px(12, 8, "#d4ecff"); px(13, 7, "#ffffff");
    px(14, 7, "#9dc6ed"); px(15, 6, "#d4ecff");
    px(8, 12, "#d4ecff"); px(7, 13, "#9dc6ed");
    // 陰影を際立たせる岩の割れ目
    px(16, 12, "#242836"); px(15, 13, "#242836");
    px(6, 9, "#2a2f3e"); px(5, 10, "#2a2f3e");
    px(11, 16, "#242836"); px(12, 16, "#242836");

    // 鉱脈ラインに沿って次々と瞬く細かな白い煌めき
    const vein = [
      [8, 4], [9, 6], [10, 8], [12, 10], [14, 11], [16, 13], [18, 15], [13, 7], [8, 12]
    ];
    for (let i = 0; i < vein.length; i++) {
      const p = (f - i * 4 + N) % N;
      if (p < 7) {
        const [sx, sy] = vein[i];
        dot(sx, sy, "#ffffff");
        if (p >= 2 && p <= 4) {
          dot(sx - 1, sy, "#c2e8ff");
          dot(sx + 1, sy, "#c2e8ff");
          dot(sx, sy - 1, "#fff9e0");
          dot(sx, sy + 1, "#c2e8ff");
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
return quartz_vein_cliff_wall_8bit;
}
]);
