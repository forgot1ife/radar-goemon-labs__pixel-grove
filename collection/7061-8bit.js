window.pixelBatch("7061-8bit",[
function(){
const paper_airplane_loop_8bit = (() => {
  // 宙返り紙飛行機　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function tri(ax, ay, bx, by, cx, cy, col) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx)));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(ax, bx, cx)));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy)));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(ay, by, cy)));
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 0.01) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
        const w2 = (cx - bx) * (y - by) - (cy - by) * (x - bx);
        const w3 = (ax - cx) * (y - cy) - (ay - cy) * (x - cx);
        if ((w1 >= -0.2 && w2 >= -0.2 && w3 >= -0.2) || (w1 <= 0.2 && w2 <= 0.2 && w3 <= 0.2)) {
          px(x, y, col);
        }
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    const cx = 11.5, cy = 11.5, r = 5.1;
    const t = f / N;
    const headAng = -t * Math.PI * 2;

    // 淡い水色の宙返り軌跡リボン
    for (let k = 1; k <= 26; k++) {
      const a = headAng + k * 0.19;
      const tx = Math.round(cx + Math.cos(a) * r);
      const ty = Math.round(cy + Math.sin(a) * r);
      if (k > 18 && k % 2 === 1) continue;
      const col = k < 9 ? "#e8f8ff" : k < 18 ? "#9cd8fa" : "#67baf0";
      dot(tx, ty, col);
    }

    // 進行方向接線に向けた紙飛行機
    const px0 = cx + Math.cos(headAng) * r;
    const py0 = cy + Math.sin(headAng) * r;
    const dirX = Math.sin(headAng);
    const dirY = -Math.cos(headAng);
    const norX = -dirY;
    const norY = dirX;

    const tipX = px0 + dirX * 3.8, tipY = py0 + dirY * 3.8;
    const tailX = px0 - dirX * 3.3, tailY = py0 - dirY * 3.3;
    const wingLX = tailX + norX * 3.0, wingLY = tailY + norY * 3.0;
    const wingRX = tailX - norX * 1.8, wingRY = tailY - norY * 1.8;
    const foldX = tailX - dirX * 0.5 + norX * 0.25, foldY = tailY - dirY * 0.5 + norY * 0.25;

    // 下翼（影）→ 折り目 → 上翼（真っ白）
    tri(tipX, tipY, foldX, foldY, wingRX, wingRY, "#b8cee6");
    tri(tipX, tipY, tailX, tailY, foldX, foldY, "#8aa4c7");
    tri(tipX, tipY, wingLX, wingLY, foldX, foldY, "#ffffff");
    px(tipX, tipY, "#ffffff");
    px(Math.round((tipX + foldX) * 0.5), Math.round((tipY + foldY) * 0.5), "#dce8f5");

    // 軽やかなキラキラ粒
    if (f % 8 < 4) dot(cx + Math.round(Math.cos(headAng - 0.5) * (r + 1.4)), cy + Math.round(Math.sin(headAng - 0.5) * (r + 1.4)), "#ffffff");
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
return paper_airplane_loop_8bit;
},
function(){
const pixel_glitch_shatter_fx_8bit = (() => {
  // 電脳グリッチ波　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    const t = f / N;
    const wave = Math.sin(t * Math.PI * 2);
    const snap = Math.abs(Math.sin(t * Math.PI * 4));
    const shiftA = Math.round(wave * 3);
    const shiftB = Math.round(-wave * 3);

    // 中心コアが左右へずれて分裂
    rect(8 + shiftA, 5, 4, 2, "#2ef2ff");
    rect(12 + shiftA, 5, 2, 2, "#ffffff");
    rect(7 + shiftB, 8, 5, 3, "#ff2ea6");
    rect(11 + shiftA, 9, 5, 2, "#ffffff");
    rect(9 + shiftA, 11, 6, 3, "#2ef2ff");
    rect(6 + shiftB, 14, 5, 2, "#ff2ea6");
    rect(11 + shiftB, 14, 4, 2, "#ffffff");
    rect(9 + shiftA, 17, 5, 2, "#2ef2ff");

    // 弾け飛ぶ左右のモザイク片
    const burst = 1 + Math.round(snap * 4);
    const blocks = [
      [8 - burst, 6, 2, 2, "#ff2ea6"],
      [14 + burst, 7, 2, 2, "#2ef2ff"],
      [7 - burst, 12, 2, 2, "#ffffff"],
      [15 + burst, 12, 2, 2, "#ff2ea6"],
      [8 - Math.floor(burst * 0.8), 16, 2, 2, "#2ef2ff"],
      [14 + Math.floor(burst * 0.8), 16, 2, 2, "#ffffff"]
    ];
    for (const [bx, by, bw, bh, c] of blocks) {
      rect(bx, by, bw, bh, c);
    }

    // びりっと走る水平走査線
    const scanY1 = 5 + ((f * 3) % 13);
    const scanY2 = 17 - ((f * 2) % 12);
    for (let x = 3; x <= 20; x++) {
      if ((x + f) % 3 !== 0) dot(x, scanY1, x % 2 === 0 ? "#2ef2ff" : "#ffffff");
      if ((x + f * 2) % 4 < 2) dot(x, scanY2, "#ff2ea6");
    }
    // 外側アンカー微粒子
    dot(3 + (f % 2), 10, "#2ef2ff");
    dot(20 - (f % 2), 13, "#ff2ea6");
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
return pixel_glitch_shatter_fx_8bit;
},
function(){
const magnetic_page_bookmark_8bit = (() => {
  // 猫耳磁石しおり　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const frontPal = {
    O: "#f29b3e", h: "#ffc878", s: "#c4681d",
    P: "#f78fa7", C: "#fff2dc", e: "#2b2024"
  };

  function scene(f) {
    // 0..10 開いて揺れ、11..12 ぱちんと閉じる、13..23 可愛く揺れる
    let gap = 0, sway = 0;
    if (f < 8) {
      gap = Math.round(Math.sin((f / 8) * Math.PI) * 3);
    } else if (f >= 12) {
      sway = Math.round(Math.sin(((f - 12) / 12) * Math.PI * 2) * 1.1);
    }

    const bx = 6 + sway;

    // 後ろ側の白い磁石フラップ（開いた時に覗く）
    const rx = bx + 2 + gap;
    const ry = 5 + Math.floor(gap * 0.5);
    for (let y = ry; y <= ry + 13; y++) {
      for (let x = rx; x <= rx + 7; x++) {
        let c = "#f2ebdc";
        if (x === rx + 7 || y === ry + 13) c = "#cbbda6";
        if (y >= ry + 9 && y <= ry + 11 && x >= rx + 2 && x <= rx + 4) c = "#525866";
        px(x, y, c);
      }
    }

    // 折り目ブリッジ（上端）
    for (let x = bx + 3; x <= bx + 7; x++) px(x, 3, "#d47e28");

    // 前側の茶トラ猫しおり本体
    art(bx, 4, [
      ".OO...OO.",
      "OPOs.sOPO",
      "hOhssshOh",
      "OOsOOOsOO",
      "OOOOOOOOO",
      "OOeOOOeOO",
      "OCOCPCOCO",
      "OCCCCCCCO",
      ".hOOOOOh.",
      ".OOsOsOO.",
      ".OOOOOOO.",
      ".OOsOsOO.",
      ".OOOOOOO.",
      "..sOOOs..",
      "...OOO..."
    ], frontPal);

    // ぱちんと閉じた瞬間のキラキラ
    if (f === 10 || f === 11 || f === 12) {
      dot(bx - 1, 13, "#fff6b8");
      dot(bx + 10, 14, "#ffd970");
      dot(bx + 11, 11, "#ffffff");
    }
    // 揺れるときの小さな装飾ハート/光粒
    if (f >= 15 && f <= 20) {
      dot(bx + 10, 5 + ((f - 15) % 2), "#ffb3cb");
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
return magnetic_page_bookmark_8bit;
},
function(){
const japanese_tansu_tea_cabinet_8bit = (() => {
  // レトロ水屋箪笥　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    // 引き戸が滑って少し開き、すっと閉じる
    let slide = 0;
    if (f < 10) slide = Math.round((f / 10) * 4);
    else if (f < 16) slide = 4;
    else if (f < 26) slide = Math.round(((26 - f) / 10) * 4);
    else slide = 0;

    // 本体外枠（深い茶色の木枠）
    rect(3, 4, 18, 15, "#6b3d24");
    // 天板の明るい縁
    rect(3, 3, 18, 1, "#945a36");
    rect(3, 4, 18, 1, "#4a2816");
    // 脚
    rect(3, 19, 3, 1, "#422212");
    rect(18, 19, 3, 1, "#422212");
    // 鉄金具（四隅）
    px(3, 4, "#2d2833"); px(20, 4, "#2d2833");
    px(3, 18, "#2d2833"); px(20, 18, "#2d2833");

    // 上段内部（暗い棚と白い湯呑み・茶筒）
    rect(4, 5, 16, 8, "#2e1a12");
    rect(4, 9, 16, 1, "#52301e");
    // 白い湯呑み
    rect(15, 7, 2, 2, "#f0f4f7");
    px(15, 7, "#dce8f0");
    // 茶筒（緑）
    rect(17, 6, 2, 3, "#3b7d4e");
    px(17, 6, "#6ec280");
    // 下棚の小鉢
    rect(16, 11, 2, 2, "#e0b05a");

    // 左の格子ガラス引き戸（固定）
    rect(4, 5, 8, 8, "#945a36");
    rect(5, 6, 6, 6, "#b8dce0");
    // 格子木桟と光沢
    rect(7, 6, 1, 6, "#6b3d24");
    rect(5, 8, 6, 1, "#6b3d24");
    rect(5, 10, 6, 1, "#6b3d24");
    px(6, 6, "#e8f8fa");
    px(6, 7, "#d9f0f2");

    // 右の格子ガラス引き戸（横に滑る）
    const dx = 12 - slide;
    rect(dx, 5, 8, 8, "#7d482b");
    rect(dx + 1, 6, 6, 6, "#a8ced4");
    rect(dx + 3, 6, 1, 6, "#5c341e");
    rect(dx + 1, 8, 6, 1, "#5c341e");
    rect(dx + 1, 10, 6, 1, "#5c341e");
    px(dx + 2, 6, "#d9f0f2");
    px(dx + 5, 9, "#e8bc52"); // 引き手

    // 中段仕切り
    rect(3, 13, 18, 1, "#422212");

    // 下段：小さな引き出し3つ
    for (let k = 0; k < 3; k++) {
      const xx = 4 + k * 5 + (k === 2 ? 1 : 0);
      const ww = k === 1 ? 5 : 5;
      rect(xx, 14, ww, 4, "#7a472a");
      rect(xx, 14, ww, 1, "#9c603c");
      rect(xx, 17, ww, 1, "#4f2a17");
      px(xx + 2, 16, "#e8bc52"); // 真鍮取っ手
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
return japanese_tansu_tea_cabinet_8bit;
},
function(){
const fluffy_shiba_curl_tail_8bit = (() => {
  // 柴犬の巻き尾　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function disc(cx, cy, r, outer, mid, inner) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) {
          let c = mid;
          if (y < cy - 0.5) c = outer;
          else if (y > cy + 0.8) c = inner;
          px(x, y, c);
        }
      }
    }
  }

  function scene(f) {
    // 嬉しい気持ちを伝えるように左右へぷりぷり小刻みに振る
    const wag = Math.sin((f / N) * Math.PI * 4);
    const tipShift = wag * 2.1;

    // 付け根のクリーム色おしり毛並み
    for (let x = 9; x <= 14; x++) {
      px(x, 19, "#e6cfa8");
      px(x, 18, "#fff5e0");
    }
    px(10, 17, "#fff5e0"); px(11, 17, "#f0b459"); px(12, 17, "#f0b459"); px(13, 17, "#fff5e0");

    // くるんと巻く太いふさふさ軌道
    const pts = [
      [12.0, 17.0, 2.2, 0.05],
      [14.2, 15.2, 2.5, 0.25],
      [15.4, 12.6, 2.6, 0.45],
      [15.0, 9.5, 2.7, 0.65],
      [13.0, 6.9, 2.7, 0.85],
      [9.9, 6.5, 2.6, 1.0],
      [7.4, 8.2, 2.4, 1.0],
      [6.8, 11.2, 2.2, 0.9],
      [8.5, 13.0, 1.9, 0.8],
      [10.8, 12.2, 1.6, 0.7]
    ];

    for (let k = 0; k < pts.length; k++) {
      const [bx, by, r, weight] = pts[k];
      const cx = bx + tipShift * weight;
      const cy = by + Math.abs(wag) * weight * 0.4;
      const isTip = k >= pts.length - 3;
      const outer = isTip ? "#fff7e6" : "#f5ba5d";
      const mid = isTip ? "#fff0d1" : "#e08e36";
      const inner = isTip ? "#e0c8a4" : "#b86724";
      disc(cx, cy, r, outer, mid, inner);
    }

    // ふわふわ感を出す外周毛束
    const fluff = Math.round(tipShift * 0.8);
    px(15 + Math.round(tipShift * 0.5), 7, "#fff5e0");
    px(5 + fluff, 9, "#f5ba5d");
    px(11 + fluff, 4, "#f5ba5d");

    // 振った向きの外側にぷりぷり運動線
    if (wag > 0.55) {
      dot(19, 8, "#ffe4ad");
      dot(20, 10, "#fff6de");
      dot(19, 12, "#ffe4ad");
    } else if (wag < -0.55) {
      dot(4, 8, "#ffe4ad");
      dot(3, 10, "#fff6de");
      dot(4, 12, "#ffe4ad");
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
return fluffy_shiba_curl_tail_8bit;
},
function(){
const sea_glass_crab_spirit_8bit = (() => {
  // 浜辺の精霊ガニ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    const t = f / N;
    const swayX = Math.round(Math.sin(t * Math.PI * 2) * 1.2);
    const bob = Math.abs(Math.sin(t * Math.PI * 4)) > 0.65 ? -1 : 0;
    const cx = 11 + swayX;
    const cy = 14 + bob;
    const stepA = (f % 6 < 3) ? 0 : 1;
    const stepB = 1 - stepA;

    // 交互にぱちぱち鳴るハサミ
    const snapL = f % 12 < 3;
    const snapR = (f + 6) % 12 < 3;

    // 足（左右2本ずつ＋外足で軽快に横歩き）
    for (let k = 0; k < 3; k++) {
      const liftL = (k % 2 === 0 ? stepA : stepB);
      const liftR = (k % 2 === 0 ? stepB : stepA);
      const dx = Math.min(k, 2);
      px(cx - 4 - (dx === 2 ? 1 : dx), cy + 2 + dx - liftL, "#d2dfed");
      px(cx - 4 - dx, cy + 3 + (dx > 0 ? 1 : 0) - liftL, "#f2f7fc");
      px(cx + 5 + (dx === 2 ? 1 : dx), cy + 2 + dx - liftR, "#d2dfed");
      px(cx + 5 + dx, cy + 3 + (dx > 0 ? 1 : 0) - liftR, "#f2f7fc");
    }

    // 左ハサミ
    px(cx - 5, cy, "#d2dfed");
    px(cx - 6, cy - 1, "#f2f7fc");
    px(cx - 6, cy - 2, "#f2f7fc");
    if (snapL) {
      px(cx - 6, cy - 3, "#ffffff");
      px(cx - 7, cy - 2, "#ffffff");
      dot(cx - 7, cy - 4, "#e6faff");
    } else {
      px(cx - 7, cy - 3, "#f2f7fc");
      px(cx - 5, cy - 3, "#ffffff");
    }

    // 右ハサミ
    px(cx + 6, cy, "#d2dfed");
    px(cx + 7, cy - 1, "#f2f7fc");
    px(cx + 7, cy - 2, "#f2f7fc");
    if (snapR) {
      px(cx + 7, cy - 3, "#ffffff");
      px(cx + 8, cy - 2, "#ffffff");
      dot(cx + 8, cy - 4, "#e6faff");
    } else {
      px(cx + 8, cy - 3, "#f2f7fc");
      px(cx + 6, cy - 3, "#ffffff");
    }

    // 小さな白いカニの胴体
    for (let y = cy - 1; y <= cy + 2; y++) {
      for (let x = cx - 4; x <= cx + 5; x++) {
        if ((y === cy - 1 || y === cy + 2) && (x === cx - 4 || x === cx + 5)) continue;
        let c = "#f5f8fc";
        if (y === cy + 2) c = "#c7d6e6";
        else if (y === cy - 1) c = "#ffffff";
        px(x, y, c);
      }
    }
    // ほっぺとつぶらな目
    px(cx - 2, cy + 1, "#ffb0c4");
    px(cx + 3, cy + 1, "#ffb0c4");
    px(cx - 2, cy - 2, "#e8f0f7"); px(cx - 2, cy - 3, "#262230");
    px(cx + 3, cy - 2, "#e8f0f7"); px(cx + 3, cy - 3, "#262230");

    // 背中に積まれたシーグラス欠片（青・緑・白）
    // 青ガラス（左）
    px(cx - 3, cy - 2, "#42b9e8"); px(cx - 2, cy - 2, "#42b9e8");
    px(cx - 3, cy - 3, "#8ce0ff"); px(cx - 2, cy - 3, "#b3f0ff");
    px(cx - 2, cy - 4, "#42b9e8");
    // 緑ガラス（右）
    px(cx + 2, cy - 2, "#4cd99c"); px(cx + 3, cy - 2, "#4cd99c");
    px(cx + 2, cy - 3, "#99ffd1"); px(cx + 3, cy - 3, "#4cd99c");
    px(cx + 2, cy - 4, "#b8ffe0");
    // 乳白ガラス（中央）
    px(cx - 1, cy - 3, "#d9f0ff"); px(cx, cy - 3, "#ffffff"); px(cx + 1, cy - 3, "#d9f0ff");
    px(cx - 1, cy - 4, "#ffffff"); px(cx, cy - 4, "#e6f5ff"); px(cx + 1, cy - 4, "#c2e4f7");
    px(cx, cy - 5, "#ffffff");
    // 青の頂点ピース
    px(cx, cy - 6, "#8ce0ff");
    px(cx + 1, cy - 6, "#42b9e8");
    px(cx, cy - 7, "#c9f4ff");

    // 精霊の光の粒
    if (f % 8 < 5) dot(cx - 1, cy - 8, "#ffffff");
    if ((f + 4) % 8 < 4) dot(cx + 3, cy - 6, "#b8ffe0");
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
return sea_glass_crab_spirit_8bit;
},
function(){
const titration_conical_drop_8bit = (() => {
  // 中和滴定フラスコ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function mixHex(a, b, t) {
    t = Math.max(0, Math.min(1, t));
    const ra = parseInt(a.slice(1, 3), 16), ga = parseInt(a.slice(3, 5), 16), ba = parseInt(a.slice(5, 7), 16);
    const rb = parseInt(b.slice(1, 3), 16), gb = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
    const h = v => Math.round(v).toString(16).padStart(2, "0");
    return "#" + h(ra + (rb - ra) * t) + h(ga + (gb - ga) * t) + h(ba + (bb - ba) * t);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    // 桃色強度：雫が落ちた直後にふわりと色付き、ゆっくり透明へ戻る
    let pink = 0;
    if (f >= 11 && f < 22) pink = (f - 11) / 11;
    else if (f >= 22) pink = Math.max(0, 1 - (f - 22) / 14);
    pink = pink * pink * (3 - 2 * pink);

    const liqTop = mixHex("#d6f2ff", "#ffc2de", pink);
    const liqMid = mixHex("#a8daf2", "#ff87be", pink);
    const liqBot = mixHex("#7ec1e6", "#f05fa0", pink);

    // 上の細いガラス管（ビュレット先端）と赤いコック
    for (let y = 2; y <= 6; y++) {
      px(10, y, "#e8f8ff");
      px(11, y, "#b8e2f5");
      px(12, y, "#8bc0db");
    }
    px(11, 7, "#cceeff");
    // コックつまみ
    px(8, 4, "#d94854"); px(9, 4, "#ff7882");
    px(13, 4, "#b83240"); px(14, 4, "#d94854");

    // 下の三角フラスコ（首〜底）
    // 口リムと首
    for (let x = 9; x <= 13; x++) px(x, 10, "#e8f8ff");
    for (let y = 11; y <= 12; y++) {
      px(10, y, "#e8f8ff");
      px(11, y, "#c9e8f5");
      px(12, y, "#94c4db");
    }
    // 三角胴体と内部液体
    for (let y = 13; y <= 19; y++) {
      const hw = Math.min(7, 2 + Math.floor((y - 12) * 0.85));
      for (let x = 11 - hw; x <= 11 + hw; x++) {
        let c = "#d9f0fa";
        if (y >= 15 && y <= 18) {
          c = y === 15 ? liqTop : y === 18 ? liqBot : liqMid;
          // 着水波紋
          if (f >= 11 && f <= 16 && y === 15) {
            const dist = Math.abs(x - 11);
            if (dist === f - 11) c = "#ffffff";
          }
          // 気泡・光沢
          if ((f >= 13 && f <= 21) && x === 10 + (f % 3) && y === 17 - Math.floor((f - 13) / 4)) c = "#ffffff";
        }
        // ガラス壁面ハイライト
        if (x === 11 - hw) c = "#f2fbff";
        else if (x === 11 + hw) c = "#9ccce0";
        else if (y === 19) c = "#b8dff0";
        else if (x === 12 - hw && y >= 14 && y <= 17) c = "#f2fbff";
        px(x, y, c);
      }
    }

    // 落下する雫
    if (f >= 2 && f <= 11) {
      const p = (f - 2) / 9;
      const dy = Math.round(8 + p * p * 6.5);
      dot(11, dy, "#e8f9ff");
      if (dy > 8 && dy < 14) dot(11, dy - 1, "#ffffff");
    } else if (f === 0 || f === 1) {
      dot(11, 8, "#d6f2ff");
    }

    // 着水時の小さな跳ね水
    if (f === 12 || f === 13) {
      dot(9, 14, "#ffd6eb");
      dot(13, 14, "#ffffff");
    }
    // 反応時のふんわり光粒
    if (pink > 0.55) {
      dot(6, 12 + (f % 2), "#ffd9ec");
      dot(16, 13 - (f % 2), "#ffe6f2");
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
return titration_conical_drop_8bit;
},
function(){
const electric_wine_opener_8bit = (() => {
  // 電動ワイン開栓機　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    const t = f / N;
    const pulse = (Math.sin(t * Math.PI * 2) + 1) * 0.5;
    const ledBright = pulse > 0.45;

    // 上部キャップ（金）
    for (let x = 8; x <= 15; x++) {
      px(x, 2, x < 11 ? "#fff0a8" : x > 13 ? "#b88224" : "#f2c45a");
    }

    // 黒と金の円筒ボディ
    for (let y = 3; y <= 11; y++) {
      for (let x = 7; x <= 16; x++) {
        let c = "#282b36";
        if (y === 3 || y === 11) {
          c = x < 10 ? "#fff0a8" : x > 14 ? "#b88224" : "#e8b84a";
        } else {
          if (x === 8 || x === 9) c = "#50566b";
          else if (x >= 14) c = "#1a1b24";
          else if (x === 7) c = "#3a3f52";
        }
        px(x, y, c);
      }
    }

    // 動作ボタンと青い動作灯
    for (let y = 5; y <= 9; y++) {
      px(11, y, "#1d2230");
      px(12, y, "#1d2230");
    }
    px(11, 5, "#464d63"); px(12, 5, "#3a4054");
    px(11, 7, ledBright ? "#9eeeff" : "#2f8fe6");
    px(12, 7, ledBright ? "#38c6ff" : "#1c63b8");
    px(11, 8, ledBright ? "#38c6ff" : "#1f7ae0");
    px(12, 8, ledBright ? "#9eeeff" : "#2f8fe6");

    // 透明な筒ケース（下段）
    for (let y = 12; y <= 19; y++) {
      for (let x = 7; x <= 16; x++) {
        let c = "#243442";
        if (y === 19) {
          c = x < 10 ? "#fff0a8" : x > 14 ? "#b88224" : "#e8b84a";
        } else if (y === 12) {
          c = "#3c586e";
        } else {
          if (x === 7) c = "#9ad4eb";
          else if (x === 8) c = "#d9f4ff";
          else if (x === 16) c = "#5a869e";
          else if (y === 13 && (x === 11 || x === 12)) c = ledBright ? "#4ec8ff" : "#2c6b8a";
        }
        px(x, y, c);
      }
    }

    // 中でくるくる回転する銀色の螺旋スクリュー
    const phase = t * Math.PI * 6;
    for (let y = 12.5; y <= 18.5; y += 0.35) {
      const ang = y * 2.15 - phase;
      const s = Math.sin(ang);
      const sx = Math.round(11.5 + s * 2.1);
      const front = Math.cos(ang) >= 0;
      const col = front ? (s > 0.3 ? "#ffffff" : "#dce6f2") : "#6e8299";
      px(sx, Math.round(y), col);
      if (front) px(sx + (s < 0 ? 1 : -1), Math.round(y), "#a9bdd1");
    }

    // 青い動作光の微かな輝き（左右）
    if (ledBright) {
      dot(5, 7, "#9eeeff");
      dot(18, 7, "#59cfff");
    } else {
      dot(6, 6, "#59cfff");
      dot(17, 8, "#38a4e6");
    }
    // 回転感の小さな輝き
    if (f % 6 < 3) {
      dot(18, 15, "#e6f8ff");
    } else {
      dot(5, 16, "#b8e9ff");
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
return electric_wine_opener_8bit;
},
function(){
const celestial_bell_mace_8bit = (() => {
  // 星の聖杖メイス　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (let i = 0; i < 40; i++) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function bell(cx, cy) {
    px(cx, cy - 1, "#ffffff");
    px(cx + 1, cy - 1, "#c7d8e8");
    px(cx, cy, "#e6f0fa");
    px(cx + 1, cy, "#8aa0b8");
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const swing = Math.sin(a);
    const lag = Math.sin(a - 0.8);
    const hx = 14 + Math.round(swing * 1.2);
    const hy = 9 - Math.round(swing * 0.8);

    // 持ち手シャフト（左下→右上）
    line(4, 19, hx - 2, hy + 2, "#593b6e");
    line(5, 19, hx - 1, hy + 2, "#7c5694");
    // 金の螺旋装飾と柄頭
    px(4, 19, "#ffd24d"); px(3, 19, "#fff2a8"); px(4, 20, "#c9891f");
    px(7, 16, "#ffd24d");
    px(10, 13, "#ffd24d");
    px(hx - 3, hy + 3, "#ffd24d");

    // 黄金色の透かし球体（中心に青い聖光）
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.3 && d >= 2.2) {
          px(hx + dx, hy + dy, (dx < 0 || dy < 0) ? "#ffe066" : "#c9891f");
        } else if (d < 2.2) {
          const cross = (dx === 0 || dy === 0);
          px(hx + dx, hy + dy, cross ? "#fff2a8" : (dx === -1 && dy === -1 ? "#e6f9ff" : "#7ec8ff"));
        }
      }
    }
    px(hx, hy, "#ffffff");

    // 四つの小さな銀鈴
    const jx = Math.round(lag * 0.7);
    bell(hx - 1 + jx, hy - 5);       // 上
    bell(hx + 4 + jx, hy - 1);       // 右
    bell(hx - 5 - jx, hy - 1);       // 左
    bell(hx + 2 - jx, hy + 4);       // 下右

    // 鈴から弾け飛ぶ白い聖光の粒
    const sp1 = f % 12;
    if (sp1 < 9) {
      const p = sp1 / 9;
      dot(hx + 5 + Math.round(p * 3), hy - 3 - Math.round(p * 2), sp1 < 4 ? "#ffffff" : "#fff6bd");
      dot(hx - 5 - Math.round(p * 2), hy - 3 - Math.round(p * 2), sp1 < 5 ? "#ffffff" : "#d9f4ff");
    }
    const sp2 = (f + 6) % 12;
    if (sp2 < 9) {
      const p = sp2 / 9;
      dot(hx + Math.round(p * 2), hy - 6 - Math.round(p), "#ffffff");
      dot(hx + 4 + Math.round(p * 2), hy + 5 + Math.round(p), "#fff6bd");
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
return celestial_bell_mace_8bit;
},
function(){
const hot_black_bean_milk_8bit = (() => {
  // 泡がふっくら黒豆きな粉ミルク　12fps・36コマ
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
  function steam(bx, by, h, f, phase) {
    for (let k = 0; k < h; k++) {
      const t = (f + phase * 12) % N;
      const band = (k * 4 - Math.floor(t / 3) + 48) % 9;
      if (band >= 5) continue;
      const dx = Math.round(Math.sin(k * 1.1 - f * Math.PI * 2 / N + phase * 2.1) * 0.8);
      const col = band < 2 ? "#f2ebf5" : "#c7bccf";
      dot(bx + dx, by - k, col);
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
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.55);
    const sway = Math.round(Math.sin(f * Math.PI * 2 / N + 1.2) * 0.55);
    // 丸い和風マグ本体と取っ手
    art(3, 8, [
      "..RRRRRRRRRRR...",
      ".RmmmmmmmmmmmR..",
      "RCmmmmmmmmmmmCH.",
      "RCBBBBBBBBBBBCHH",
      "RCBBBBBBBBBBBC.H",
      "RCBBhBBBBBBBBC.H",
      "RCBhBBBsBBBBBCHH",
      "RCBBBBssBBBBBC..",
      "RCBBBBBBBBBBBC..",
      ".RCCBBBBBBBBCC..",
      "..CCDDDDDDDDCC..",
      "...CCCCCCCCCC..."
    ], {
      R: "#d6bea2", m: "#c79e6e", C: "#6e4e3f", B: "#966d54",
      h: "#bd9170", s: "#573d33", D: "#4a3228", H: "#805a46"
    });
    // 取っ手の内側穴をくり抜き、輪郭で締める
    px(17, 11, ""); px(17, 12, ""); px(17, 13, "");
    px(16, 11, "#6e4e3f"); px(16, 12, "#6e4e3f"); px(16, 13, "#6e4e3f");
    px(18, 10, "#8f6954"); px(18, 11, "#a67e63"); px(18, 14, "#6e4e3f");

    // 温かなベージュ色のミルク面
    art(4, 9, [
      "..mmmmmmmmm..",
      ".mMMMMMMMMMm.",
      ".mMMMMMMMMMm.",
      "..mmmmmmmmm.."
    ], { m: "#bf9361", M: "#e0bd8e" });

    // ふっくら揺れる泡の層
    art(5, 7 + bob, [
      "..fff.fff..",
      ".fFFFfFFFf.",
      "fFFFFFFFFFf",
      ".fFFpFFpFf.",
      "..ff...ff.."
    ], { f: "#e8d2b2", F: "#fff7e8", p: "#d1a673" });

    // 泡のふくらみを少し揺らす
    px(6 + sway, 7 + bob, "#fff7e8");
    px(12 - sway, 7 + bob, "#fff7e8");
    px(9, 6 + Math.min(0, bob), "#fff7e8");
    // きな粉の粒
    px(6, 9 + bob, "#ba854c");
    px(12, 10 + bob, "#c48f54");
    px(13, 8 + bob, "#d6a66c");

    // 中央に浮かぶ艶やかな黒豆一粒
    const by = 8 + bob;
    px(9, by, "#2c2233"); px(10, by, "#2c2233");
    px(8, by + 1, "#221a28"); px(9, by + 1, "#382c42"); px(10, by + 1, "#221a28");
    px(9, by + 2, "#1c1522"); px(10, by + 2, "#1c1522");
    // 黒豆のハイライト
    px(9, by, "#dcd4e8");
    px(8, by + 1, "#5c4d69");

    // マグ表面の素朴な横筋模様と照り
    px(5, 13, "#d1a886"); px(6, 13, "#d1a886");
    px(5, 14, "#b88a68");
    px(13, 15, "#593e34"); px(14, 15, "#593e34");

    // 優しい湯気
    steam(7, 5, 4, f, 0);
    steam(11, 5, 4, f, 1);
    steam(14, 6, 3, f, 2);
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
return hot_black_bean_milk_8bit;
}
]);
