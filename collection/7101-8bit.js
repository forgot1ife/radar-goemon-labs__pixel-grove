window.pixelBatch("7101-8bit",[
function(){
const velvet_tassel_key_charm_8bit = (() => {
  // 深青のタッセル飾り　12fps・24コマ
  const S = 24, N = 24;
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
    const t = f / N;
    const sway = Math.sin(t * Math.PI * 2);

    // 上部の金リング紐
    px(11, 3, "#e8b83a");
    px(12, 3, "#fff0a6");
    px(10, 4, "#c78e24");
    px(13, 4, "#e8b83a");
    px(10, 5, "#e8b83a");
    px(13, 5, "#c78e24");

    // 丸い深青の結び目
    const kx = 11;
    px(kx, 6, "#2c4fa1");
    px(kx + 1, 6, "#4f7be0");
    px(kx - 1, 7, "#1a306b");
    px(kx, 7, "#3a66cc");
    px(kx + 1, 7, "#ffe07d");
    px(kx + 2, 7, "#1a306b");
    px(kx, 8, "#1e377a");
    px(kx + 1, 8, "#2c4fa1");

    // 金紐で束ねた留め帯
    const bx = Math.round(sway * 0.4);
    for (let x = 9; x <= 14; x++) {
      const glint = x === 10 + (Math.floor(f / 3) % 4);
      px(x + bx, 9, glint ? "#fff6b8" : "#f0c243");
      px(x + bx, 10, "#bd821e");
    }

    // 優雅に左右へ揺れ動く藍色の房先
    const sheen = 9 + Math.floor(((sway + 1) / 2) * 5);
    for (let j = 0; j < 10; j++) {
      const y = 11 + j;
      const dx = Math.round(sway * (j / 9) * 2.4);
      const half = 2 + Math.floor(j * 0.35);
      for (let ox = -half; ox <= half; ox++) {
        // 先端を少し房ごとにばらけさせて繊細に見せる
        if (j === 9 && Math.abs(ox) % 2 === 1 && ((Math.abs(ox) + Math.floor(f / 6)) % 2 === 0)) continue;
        const x = 11 + dx + ox;
        const isLit = Math.abs(x - (sheen + dx)) <= 0.6;
        let c = "#1f3c85";
        if (ox === -half || ox === half) c = "#112252";
        else if (isLit) c = "#5e8bf0";
        else if (ox % 2 === 0) c = "#2d53b0";
        if (j === 9) c = ox % 2 === 0 ? "#f0c243" : "#4472d9";
        px(x, y, c);
      }
    }

    // 帯付近の小さな金色きらめき
    if (f % 12 < 4) dot(16, 8, "#fff6b8");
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
return velvet_tassel_key_charm_8bit;
},
function(){
const railroad_warning_cross_8bit = (() => {
  // 踏切警報柱　12fps・24コマ
  const S = 24, N = 24;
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function lampCol(lv) {
    if (lv > 0.85) return ["#fff0d9", "#ff3b3b", "#cc1b2c"];
    if (lv > 0.55) return ["#ff9e8a", "#e82936", "#9c1424"];
    if (lv > 0.28) return ["#b82834", "#8a1626", "#5e111f"];
    return ["#631b26", "#4a141e", "#361018"];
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

  function lamp(cx, cy, lv) {
    const [hi, mid, lo] = lampCol(lv);
    px(cx - 1, cy - 1, "#3b3540");
    px(cx, cy - 1, "#4f4754");
    px(cx + 1, cy - 1, "#3b3540");
    px(cx - 1, cy, mid);
    px(cx, cy, hi);
    px(cx + 1, cy, mid);
    px(cx, cy + 1, lo);
    if (lv > 0.78) {
      dot(cx + (cx < 11 ? -2 : 2), cy, "#ff7878");
      if (lv > 0.92) dot(cx, cy + 2, "#ffb3a6");
    }
  }

  function scene(f) {
    const t = f / N;
    // 左右の赤灯が多段階に交互明滅
    const lvL = (Math.sin(t * Math.PI * 2) + 1) / 2;
    const lvR = (Math.sin(t * Math.PI * 2 + Math.PI) + 1) / 2;
    // 鐘の滑らかな揺れ
    const bellDx = Math.round(Math.sin(t * Math.PI * 4) * 0.9);

    // 黒と黄色の斜め縞の支柱
    for (let y = 5; y <= 19; y++) {
      const stripe = (y + 1) % 4 < 2;
      px(11, y, stripe ? "#f5c733" : "#2f2a38");
      px(12, y, ((y + 2) % 4 < 2) ? "#f5c733" : "#2f2a38");
    }
    // 台座
    for (let x = 8; x <= 15; x++) px(x, 20, "#6f7782");
    for (let x = 9; x <= 14; x++) px(x, 19, "#9099a6");

    // 上部の金色の鐘
    for (let x = 10; x <= 13; x++) px(x + bellDx, 4, "#e6ad29");
    px(11 + bellDx, 3, "#ffe47a");
    px(12 + bellDx, 3, "#f5be33");
    if (Math.abs(bellDx) > 0) {
      dot(bellDx < 0 ? 8 : 15, 4, "#fff2b3");
    }

    // 上部のバッテン板（白い警告クロスマーク）
    for (let i = -4; i <= 4; i++) {
      px(11.5 + i, 9 + Math.round(i * 0.72), "#fff9ed");
      px(11.5 + i, 9 - Math.round(i * 0.72), "#fff9ed");
    }
    px(11, 9, "#e6c79c");
    px(12, 9, "#e6c79c");

    // ランプ横棒
    for (let x = 6; x <= 17; x++) px(x, 13, "#4f4754");

    // 左右の丸い赤ランプ
    lamp(6, 13, lvL);
    lamp(17, 13, lvR);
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
return railroad_warning_cross_8bit;
},
function(){
const newsboy_tweed_vest_8bit = (() => {
  // 懐中鎖のツイードチョッキ　12fps・24コマ
  const S = 24, N = 24;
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

  function scene(f) {
    // 灰茶色のヘリンボーン柄ベスト
    art(4, 3, [
      "..TTT......TTT..",
      ".TTTTT....TTTTT.",
      ".TTTTTT..TTTTTT.",
      ".tTTTTt..tTTTTt.",
      "..TTTTT..TTTTT..",
      "..tTTTTTTbTTTT..",
      "..TTTTTTTTTTTT..",
      "..TTTTTTTbTTTT..",
      "..tTTTTTTTTTTt..",
      ".TTTTTTTTbTTTTT.",
      ".TTpppTTTpTTppp.",
      ".TTTTTTTpTTTTTT.",
      ".TTTTTTbTTTTTTT.",
      ".tTTTTTtTTTTTTt.",
      "..TTTT...TTTT...",
      "...TT.....TT...."
    ], {
      T: "#7d6859",
      t: "#59483d",
      b: "#382c26",
      p: "#4a3b32"
    });

    // ヘリンボーン柄の斜め織り模様
    for (let y = 4; y <= 17; y++) {
      for (let x = 5; x <= 18; x++) {
        if (g[y * S + x] === "#7d6859") {
          const zig = (x < 12 ? (x + y) : (18 - x + y)) % 3;
          if (zig === 0) px(x, y, "#998372");
          else if (zig === 2) px(x, y, "#6b5749");
        }
      }
    }

    // 襟の立体縁取り
    for (let i = 0; i < 4; i++) {
      px(9 + i, 4 + i, "#ab9584");
      px(14 - i, 4 + i, "#665346");
    }

    // 胸の飾りポケットとボタン光沢
    const btnYs = [8, 10, 12, 15];
    const bIdx = Math.floor(f / 6) % btnYs.length;
    for (let i = 0; i < btnYs.length; i++) {
      px(12, btnYs[i], i === bIdx ? "#fff2a8" : "#c79a42");
    }

    // 懐中時計の細い金鎖（ボタンから右ポケットへ弧を描く）
    const chain = [
      [12, 10], [13, 11], [14, 12], [15, 12], [16, 12], [17, 13]
    ];
    const glint = f % 12;
    for (let i = 0; i < chain.length; i++) {
      const [cx, cy] = chain[i];
      const hot = i === glint || i === glint - 1;
      px(cx, cy, hot ? "#fff9c4" : i % 2 === 0 ? "#f2c446" : "#c99228");
    }
    // 懐中時計がのぞくポケットの縁キラリ
    if (glint === 5 || glint === 6) {
      dot(18, 11, "#fff6b8");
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
return newsboy_tweed_vest_8bit;
},
function(){
const origami_fox_familiar_8bit = (() => {
  // 紅白の式神キツネ　12fps・24コマ
  const S = 24, N = 24;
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
    const t = f / N;
    const hover = Math.sin(t * Math.PI * 2) > 0.3 ? -1 : 0;
    const twitchL = (f === 6 || f === 7) ? 1 : 0;
    const twitchR = (f === 18 || f === 19) ? 1 : 0;
    const wag = Math.sin(t * Math.PI * 4) > 0.35 ? 1 : Math.sin(t * Math.PI * 4) < -0.35 ? -1 : 0;
    const y0 = 4 + hover;

    // 左の鋭い三角耳（紅白折り紙）
    px(5 + twitchL, y0, "#d92b30");
    px(5, y0 + 1, "#ff594f");
    px(6, y0 + 1, "#fffaf0");
    px(5, y0 + 2, "#fffaf0");
    px(6, y0 + 2, "#f0e6d8");
    px(7, y0 + 2, "#fffaf0");

    // 右の鋭い三角耳
    px(13 - twitchR, y0, "#d92b30");
    px(12, y0 + 1, "#fffaf0");
    px(13, y0 + 1, "#d92b30");
    px(11, y0 + 2, "#e0d3c3");
    px(12, y0 + 2, "#fffaf0");
    px(13, y0 + 2, "#f0e6d8");

    // 角ばった子狐の顔と隈取り模様
    for (let x = 5; x <= 13; x++) px(x, y0 + 3, x <= 9 ? "#fffaf0" : "#e8ddd0");
    for (let x = 4; x <= 14; x++) px(x, y0 + 4, x <= 9 ? "#fffaf0" : "#dfd3c3");
    for (let x = 5; x <= 13; x++) px(x, y0 + 5, x <= 9 ? "#fffaf0" : "#e0d3c3");
    for (let x = 6; x <= 12; x++) px(x, y0 + 6, x <= 9 ? "#f5ede1" : "#d4c5b4");
    for (let x = 7; x <= 11; x++) px(x, y0 + 7, x <= 9 ? "#fffaf0" : "#d4c5b4");
    px(9, y0 + 8, "#30242e");
    // 赤い隈取りと鋭い黒瞳
    px(6, y0 + 4, "#d92b30");
    px(7, y0 + 5, "#2b202b");
    px(12, y0 + 4, "#d92b30");
    px(11, y0 + 5, "#2b202b");
    // 折り目シャドウ
    px(9, y0 + 4, "#bfb09f");
    px(9, y0 + 5, "#bfb09f");

    // 首の紅い折紐とシャープな胴体
    for (let x = 7; x <= 11; x++) px(x, y0 + 9, x === 9 ? "#ff5c4d" : "#c7222b");
    for (let y = 10; y <= 14; y++) {
      const half = 1 + Math.floor((y - 9) * 0.7);
      for (let x = 9 - half; x <= 9 + half; x++) {
        let c = x < 9 ? "#fffaf0" : x === 9 ? "#bfb09f" : "#dfd3c3";
        if (y === 14 && (x === 9 - half || x === 9 + half)) c = "#d92b30";
        px(x, y0 + y, c);
      }
    }

    // 振り動く紅白の折り紙尻尾
    const tx = 14 + wag;
    px(13, y0 + 13, "#e0d3c3");
    px(14, y0 + 12, "#fffaf0");
    px(15, y0 + 11, "#fffaf0");
    px(tx, y0 + 10, "#e0d3c3");
    px(tx + 1, y0 + 10, "#fffaf0");
    px(tx + 1, y0 + 9, "#d92b30");
    px(tx + 2, y0 + 8, "#ff594f");
    px(tx + 1, y0 + 8, "#d92b30");

    // 浮かび上がる小さな霊火粒
    const fy = y0 + 6 + Math.round(Math.sin(t * Math.PI * 2 + 1) * 1.5);
    if (f % 6 < 4) dot(18, fy, "#ff998a");
    if ((f + 12) % 24 < 6) dot(3, y0 + 9, "#fff6cf");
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
return origami_fox_familiar_8bit;
},
function(){
const wooden_ratchet_noisemaker_8bit = (() => {
  // 木製ラチェット打楽器　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    if (steps === 0) { px(x0, y0, c); return; }
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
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
    const t = f / N;
    const ang = t * Math.PI * 2;
    const cx = 11, cy = 10;

    // 回転する薄い木板のフレーム
    const dx = Math.cos(ang) * 7.2;
    const dy = Math.sin(ang) * 5.2;
    const nx = -Math.sin(ang) * 1.9;
    const ny = Math.cos(ang) * 1.9;

    const ex = cx + dx;
    const ey = cy + dy;

    // 枠板（上下2辺＋端板）
    line(cx + nx, cy + ny, ex + nx, ey + ny, "#d9a362");
    line(cx - nx, cy - ny, ex - nx, ey - ny, "#b57a3c");
    line(ex + nx, ey + ny, ex - nx, ey - ny, "#8f5624");
    // 歯車を叩くしなり薄板
    line(cx + dx * 0.15, cy + dy * 0.15, cx + dx * 0.85, cy + dy * 0.85, "#f2c683");

    // 持ち手の木柄（下方向）
    for (let y = 12; y <= 19; y++) {
      px(10, y, y === 19 ? "#6b3819" : "#b87439");
      px(11, y, y === 19 ? "#4f2710" : "#8f5324");
      px(12, y, "#6b3819");
    }
    px(10, 18, "#d99d55");

    // 中央の木製歯車軸
    for (let y = cy - 2; y <= cy + 2; y++) {
      for (let x = cx - 2; x <= cx + 2; x++) {
        if (Math.abs(x - cx) === 2 && Math.abs(y - cy) === 2) continue;
        const edge = Math.abs(x - cx) === 2 || Math.abs(y - cy) === 2;
        px(x, y, edge ? "#6e3d19" : "#9c5e2c");
      }
    }
    px(cx, cy, "#f2c86b");
    px(cx - 1, cy - 1, "#cf924a");

    // カチカチと弾ける音光線（4半周ごと）
    const beat = f % 6;
    if (beat < 3) {
      const sa = ang + 1.2;
      const sx = Math.round(cx + Math.cos(sa) * 5.2);
      const sy = Math.round(cy + Math.sin(sa) * 4.5);
      dot(sx, sy, beat === 0 ? "#ffffff" : "#ffe680");
      if (beat < 2) dot(sx + (sx < cx ? -1 : 1), sy - 1, "#ffd059");
    }
    if ((f + 3) % 6 < 2) {
      dot(cx - 6, cy - 4, "#fff8cf");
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
return wooden_ratchet_noisemaker_8bit;
},
function(){
const japanese_serow_fluff_8bit = (() => {
  // ニホンカモシカ　12fps・36コマ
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

  function scene(f) {
    const t = f / N;
    const breath = Math.sin(t * Math.PI * 2) > 0.55 ? -1 : 0;
    const earL = (f === 8 || f === 9) ? 1 : 0;
    const earR = (f === 24 || f === 25) ? 1 : 0;
    const blink = f === 16 || f === 17;
    const sway = Math.sin(t * Math.PI * 4) > 0.35 ? 1 : Math.sin(t * Math.PI * 4) < -0.35 ? -1 : 0;
    const y0 = 3 + breath;

    // 灰白色のふわふわ顔・長耳・二本角・豊かな顎毛
    art(3, y0, [
      "......kk..kk......",
      "......hk..kh......",
      ".....sWWWWWWs.....",
      ".ee.sWWGGGGWWs.ee.",
      ".egssWGGWWGGWssge.",
      "..ggWWGEGGWGEWWgg.",
      "..sWWGGGGNNGGWWs..",
      "...sWWGGnnnnWWs...",
      "...ssWWsWWsWWss...",
      "....ssWssssWss....",
      ".....ssWWWWss.....",
      "......sGWWGs......",
      "......ssWWss......",
      ".......s..s......."
    ], {
      k: "#302b36",
      h: "#5c5566",
      W: "#f4f4f0",
      s: "#cfd4dc",
      G: "#a1a8b5",
      g: "#78808f",
      e: "#d9b5b8",
      E: "#1e1a24",
      N: "#59505e",
      n: "#38303d"
    });

    // 耳のぴくぴく
    if (earL) {
      px(4, y0 + 2, "#f4f4f0");
      px(5, y0 + 2, "#d9b5b8");
    }
    if (earR) {
      px(19, y0 + 2, "#f4f4f0");
      px(18, y0 + 2, "#d9b5b8");
    }

    // つぶらな瞳のまばたきと光点
    if (blink) {
      px(9, y0 + 5, "#6e7685");
      px(14, y0 + 5, "#6e7685");
    } else {
      px(9, y0 + 5, "#1e1a24");
      px(9, y0 + 4, "#ffffff");
      px(14, y0 + 5, "#1e1a24");
      px(14, y0 + 4, "#ffffff");
    }

    // 風に揺れるふさふさの顎毛・胸毛
    px(10 + sway, y0 + 13, "#f4f4f0");
    px(13 + sway, y0 + 13, "#cfd4dc");
    px(11 + sway, y0 + 14, "#f4f4f0");
    px(12 + sway, y0 + 14, "#a1a8b5");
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
return japanese_serow_fluff_8bit;
},
function(){
const bookmark_folder_tree_ui_8bit = (() => {
  // 階層しおりUI　12fps・24コマ
  const S = 24, N = 24;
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

  function star(cx, cy, lit) {
    const core = lit ? "#fff9c2" : "#ffe066";
    const mid = lit ? "#ffe84d" : "#f0b429";
    const lo = lit ? "#ffc42e" : "#bd7b16";
    px(cx, cy - 2, core);
    px(cx - 1, cy - 1, mid);
    px(cx, cy - 1, core);
    px(cx + 1, cy - 1, mid);
    px(cx - 2, cy, core);
    px(cx - 1, cy, core);
    px(cx, cy, lit ? "#ffffff" : "#fff09e");
    px(cx + 1, cy, mid);
    px(cx + 2, cy, mid);
    px(cx - 1, cy + 1, mid);
    px(cx, cy + 1, lo);
    px(cx + 1, cy + 1, lo);
    px(cx - 1, cy + 2, lo);
    px(cx + 1, cy + 2, lo);
  }

  function scene(f) {
    // 青いフォルダ記号（左上）
    art(3, 3, [
      ".tttt....",
      "TTTTTTTTT",
      "THHHHHHHt",
      "TBBBBBBBt",
      "TBBBBBBbt",
      "tbbbbbbbt"
    ], {
      t: "#2b6ed4",
      T: "#66b2ff",
      H: "#99d1ff",
      B: "#3a89ed",
      b: "#2059b8"
    });

    // 枝分かれの木構造ライン
    for (let y = 9; y <= 18; y++) px(6, y, "#dcecff");
    for (let x = 7; x <= 13; x++) px(x, 12, "#dcecff");
    for (let x = 7; x <= 13; x++) px(x, 18, "#dcecff");

    // 整理信号の粒が枝を流れる
    if (f < 5) {
      px(6, 9 + Math.min(3, f), "#6ef2ff");
    } else if (f < 9) {
      px(7 + (f - 5) * 2, 12, "#6ef2ff");
    } else if (f < 14) {
      px(6, 12 + Math.min(6, (f - 8) * 1.2), "#6ef2ff");
    } else if (f < 18) {
      px(Math.min(13, 7 + (f - 14) * 2), 18, "#6ef2ff");
    }

    // 二つの黄色い星しおりが順番に点灯
    const lit1 = (f >= 7 && f <= 13) || f >= 20;
    const lit2 = f >= 16 && f <= 23;

    star(17, 11, lit1);
    star(17, 18, lit2);

    // 点灯瞬間のきらめき粒
    if (f >= 8 && f <= 10) {
      dot(20, 9, "#fff9cc");
      dot(14, 9, "#ffe680");
    }
    if (f >= 17 && f <= 19) {
      dot(20, 16, "#fff9cc");
      dot(14, 16, "#ffe680");
    }
    if (f >= 21 && f <= 22) {
      dot(19, 14, "#a6f4ff");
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
return bookmark_folder_tree_ui_8bit;
},
function(){
const bamboo_root_bank_step_8bit = (() => {
  // 竹の根が組む段差の土手足場　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 赤茶の土の段差ブロック
    art(3, 10, [
      ".GGgGGGgGGGg......",
      "GGgGGGgGgGGg......",
      "TttTTtttTttTGGgGG.",
      "tDDtBttDDttGGgGGgG",
      "dDDtRtDttRRtTttTtt",
      "dtRRrRtRRrttDDtRRt",
      "dRrRddtRrRdtDRrRdt",
      "dRrdtRdtRRddRrRdrd",
      "dddtRRddRRdRrrddrd",
      ".dddddddddddddddd."
    ], {
      G: "#3d8f4a", g: "#68bf5b",
      T: "#9e4d2d", t: "#c46d3b",
      D: "#7a3620", d: "#4d2315",
      B: "#8a4227",
      R: "#2b8a6d", r: "#195747"
    });

    // 段差を抱き込む青い竹根と節のハイライト
    px(5, 13, "#54c298"); px(6, 13, "#8ce3ba");
    px(7, 14, "#54c298"); px(8, 15, "#8ce3ba");
    px(9, 15, "#54c298"); px(9, 16, "#2b8a6d");
    px(10, 17, "#54c298"); px(11, 17, "#8ce3ba");
    px(12, 16, "#54c298"); px(13, 15, "#8ce3ba");
    px(14, 15, "#54c298"); px(15, 16, "#8ce3ba");
    px(16, 17, "#54c298"); px(17, 18, "#2b8a6d");
    px(4, 15, "#54c298"); px(4, 16, "#2b8a6d");
    px(5, 17, "#8ce3ba"); px(6, 17, "#2b8a6d");

    // 落ち葉を段差の上下へ添える
    px(8, 10, "#e3b24c"); px(9, 10, "#c98a2e");
    px(16, 12, "#e3b24c"); px(17, 12, "#a8641d");
    px(19, 18, "#c98a2e"); px(18, 18, "#e3b24c");

    // 風にさらさら揺れる小さな笹の葉（2株）
    const sw1 = Math.round(Math.sin((f / N) * Math.PI * 2) * 1.3);
    const sw2 = Math.round(Math.sin((f / N) * Math.PI * 2 + 1.1) * 1.2);
    // 左上の笹
    px(6, 9, "#2d6e42");
    px(6 + Math.round(sw1 * 0.4), 8, "#3e9956");
    px(6 + Math.round(sw1 * 0.7), 7, "#54bf68");
    px(5 + sw1, 6, "#6fd973"); px(6 + sw1, 6, "#9af08d");
    px(4 + sw1, 5, "#6fd973"); px(7 + sw1, 5, "#3e9956");
    px(8 + sw1, 6, "#54bf68");
    px(6 + sw1, 4, "#9af08d");
    // 中段右の笹
    px(15, 11, "#2d6e42");
    px(15 + Math.round(sw2 * 0.5), 10, "#3e9956");
    px(15 + Math.round(sw2 * 0.8), 9, "#54bf68");
    px(14 + sw2, 8, "#6fd973"); px(16 + sw2, 8, "#9af08d");
    px(13 + sw2, 7, "#9af08d"); px(17 + sw2, 8, "#3e9956");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bamboo_root_bank_step_8bit;
},
function(){
const shell_game_three_cups_8bit = (() => {
  // くるくる入れ替わる三連カップ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const cupRows = [
    ".hRr.",
    ".HRr.",
    "HRRrr",
    "HRRrr",
    "HRRrr",
    "rMMrr",
    "WwwwW"
  ];
  const cupPal = {
    h: "#ff9e8a",
    H: "#f0504a",
    R: "#d02c32",
    r: "#8c1622",
    M: "#6b101b",
    W: "#ffd78a",
    w: "#d99d4a"
  };

  function drawBall(cx, y, f) {
    const glint = (f % 6 < 2);
    art(cx - 1, y, [
      ".G.",
      "GgY",
      ".y."
    ], {
      G: glint ? "#fff8c4" : "#ffe054",
      g: "#ffc424",
      Y: "#fff8c4",
      y: "#b8740e"
    });
  }

  function ease(t) {
    return 0.5 - Math.cos(t * Math.PI) * 0.5;
  }

  function scene(f) {
    const base = [5, 11, 17];
    // 初期配置: カップ0=左(5), カップ1=中(11・黄金玉あり), カップ2=右(17)
    let pos = [
      { x: base[0], y: 11, z: 1 },
      { x: base[1], y: 11, z: 1 },
      { x: base[2], y: 11, z: 1 }
    ];
    let ballX = base[1];
    let ballVisible = false;

    if (f <= 5) {
      // 黄金の玉をちらりと見せてから伏せる
      const lift = f <= 1 ? 3 : f === 2 ? 3 : f === 3 ? 2 : f === 4 ? 1 : 0;
      pos[1].y -= lift;
      ballVisible = lift > 0;
    } else if (f <= 14) {
      // 中と左が軽快に交差
      const t = ease((f - 6) / 8);
      const s = Math.sin(t * Math.PI);
      pos[1].x = base[1] + (base[0] - base[1]) * t;
      pos[1].y = 11 - s * 3;
      pos[1].z = 2;
      pos[0].x = base[0] + (base[1] - base[0]) * t;
      pos[0].y = 11 + s * 2;
      pos[0].z = 0;
      ballX = pos[1].x;
    } else if (f <= 23) {
      // 右と新しい中(カップ0)が交差
      const t = ease((f - 15) / 8);
      const s = Math.sin(t * Math.PI);
      pos[1].x = base[0];
      pos[0].x = base[1] + (base[2] - base[1]) * t;
      pos[0].y = 11 - s * 3;
      pos[0].z = 2;
      pos[2].x = base[2] + (base[1] - base[2]) * t;
      pos[2].y = 11 + s * 2;
      pos[2].z = 0;
      ballX = base[0];
    } else if (f <= 31) {
      // 左(カップ1)と右(カップ0)が戻って交差
      const t = ease((f - 24) / 7);
      const s = Math.sin(t * Math.PI);
      pos[2].x = base[1];
      pos[1].x = base[0] + (base[1] - base[0]) * t;
      pos[1].y = 11 - s * 3;
      pos[1].z = 2;
      pos[2].x = base[1] + (base[2] - base[1]) * t;
      pos[2].y = 11 + s * 2;
      pos[2].z = 0;
      pos[0].x = base[2] + (base[0] - base[2]) * t;
      pos[0].y = 11 - s * 2;
      pos[0].z = 3;
      ballX = pos[1].x;
    } else {
      // 次の覗き見に向けて再び中央カップを少し持ち上げる
      const lift = f === 32 ? 0 : f === 33 ? 1 : f === 34 ? 2 : 3;
      pos[1].y -= lift;
      ballVisible = lift > 0;
    }

    if (ballVisible) drawBall(Math.round(ballX), 15, f);
    // 奥から手前へ描画
    const order = [0, 1, 2].sort((a, b) => pos[a].z - pos[b].z);
    for (const i of order) {
      art(Math.round(pos[i].x) - 2, Math.round(pos[i].y), cupRows, cupPal);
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
return shell_game_three_cups_8bit;
},
function(){
const wooden_beak_clacker_toy_8bit = (() => {
  // くちばし鳴る木製パチパチ鳥玩具　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const t = steps ? i / steps : 0;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawNote(x, y, c) {
    px(x, y, c);
    px(x + 1, y, c);
    px(x + 1, y - 1, c);
    px(x + 1, y - 2, c);
    px(x + 2, y - 2, c);
  }

  function scene(f) {
    // 0..11 と 12..23 の2回、軽快に開いてパチンと鳴る
    const phase = f % 12;
    const open = phase < 5 ? phase * 0.65 : phase === 5 ? 3 : phase === 6 ? 1.5 : 0;
    const snap = phase === 7;
    const headBob = snap ? 1 : 0;

    // 明るい緑の木製柄
    art(5, 12, [
      ".GGg.",
      ".HGg.",
      ".HGg.",
      ".HGg.",
      ".HGg.",
      ".HGg.",
      "HHGGg",
      ".ggg."
    ], { H: "#80eb78", G: "#3bb854", g: "#1e7535" });

    // 鳥の木製ヘッドととさか
    art(4, 4 + headBob, [
      "..rr...",
      ".rrR...",
      ".wwWW..",
      "wwWWkW.",
      "wWWWWp.",
      "wWddWp."
    ], {
      r: "#d93b3b", R: "#ff725e",
      w: "#d49246", W: "#f5c47a",
      d: "#9e6126", k: "#251728",
      p: "#e0483a"
    });
    px(8, 7 + headBob, "#251728");
    px(7, 7 + headBob, "#fffaf0");

    // 蝶番の内側（開いたときだけ赤い口内が見える）
    if (open > 0.6) {
      px(10, 9 + headBob, "#b82d2d");
      px(11, 9 + headBob, "#d94545");
    }

    // 上くちばし板
    const upTipY = Math.round(8 - open) + headBob;
    line(10, 8 + headBob, 18, upTipY, "#ffae2b");
    line(10, 7 + headBob, 17, upTipY - 1, "#ffe066");
    px(18, upTipY, "#c96a14");

    // 下くちばし板
    const dnTipY = Math.round(10 + open * 0.65) + headBob;
    line(10, 9 + headBob, 17, dnTipY, "#d97b1e");
    line(10, 10 + headBob, 16, dnTipY + 1, "#a65214");
    px(17, dnTipY, "#f5a536");

    // 蝶番の赤い丸ピン
    px(9, 8 + headBob, "#d93b3b");
    px(9, 9 + headBob, "#9e2020");

    // パチンと閉じた瞬間に跳ねる音符
    if (phase >= 7 && phase <= 11) {
      const t = phase - 7;
      const nx = 16 + Math.round(t * 0.6);
      const ny = 8 - t;
      const col = f < 12 ? "#ffe047" : "#64dbff";
      drawNote(nx, ny, col);
      if (t === 0) {
        px(19, 8, "#fff7b8");
        px(19, 10, "#fff7b8");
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
return wooden_beak_clacker_toy_8bit;
}
]);
