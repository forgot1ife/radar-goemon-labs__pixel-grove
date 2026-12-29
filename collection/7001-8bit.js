window.pixelBatch("7001-8bit",[
function(){
const train_mirror_safety_panel_8bit = (() => {
  // 駅ホームの安全確認ミラー柱　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 支柱の台座
    rect(8, 19, 8, 2, "#596075");
    rect(8, 19, 8, 1, "#858da6");
    px(15, 20, "#3b4052");

    // 黄色と黒の注意縞が入った支柱
    for (let y = 11; y <= 18; y++) {
      for (let x = 10; x <= 13; x++) {
        const stripe = (x + y) % 5 < 2;
        if (stripe) px(x, y, x === 13 ? "#1e1f2b" : "#323447");
        else px(x, y, x === 10 ? "#ffe159" : x === 13 ? "#c98b16" : "#f5bc28");
      }
    }
    // 支柱上部の取付金具
    rect(9, 10, 6, 2, "#4a4f66");
    rect(9, 10, 6, 1, "#7a829c");

    // 横長の黒い枠の広角ミラー
    rect(4, 3, 16, 8, "#303345");
    rect(3, 4, 18, 6, "#303345");
    rect(4, 3, 16, 1, "#5c627a");

    // 鏡面（駅ホームの青空と黄色い点字ラインを映す）
    for (let y = 5; y <= 8; y++) {
      for (let x = 4; x <= 19; x++) {
        let col = y === 5 ? "#6ea4d9" : y === 6 ? "#9ec7ed" : y === 7 ? "#b8d7f5" : "#4a6180";
        if (y === 8 && x >= 6 && x <= 18) col = "#f2c64b";
        if (y === 8 && x >= 15) col = "#d99a26";
        px(x, y, col);
      }
    }
    // 左端のわずかな柱影の映り込み
    px(4, 6, "#5d82ab"); px(4, 7, "#4f6f94"); px(5, 7, "#769ec7");

    // 斜めにすっと滑る白い光沢反射
    const sweep = (f % 48) - 8;
    for (let y = 5; y <= 8; y++) {
      const gx = sweep + (8 - y);
      if (gx >= 4 && gx <= 19) px(gx, y, "#ffffff");
      if (gx + 1 >= 4 && gx + 1 <= 19 && y <= 7) px(gx + 1, y, "#e0f2ff");
    }

    // 反射が端へ抜けたときの小さなきらめき
    if (f >= 20 && f <= 26) {
      dot(18, 5, "#ffffff");
      if (f >= 22 && f <= 24) {
        dot(17, 5, "#d9f0ff"); dot(19, 5, "#d9f0ff");
        dot(18, 4, "#d9f0ff"); dot(18, 6, "#d9f0ff");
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
return train_mirror_safety_panel_8bit;
},
function(){
const plush_sheep_rattle_8bit = (() => {
  // 鈴が鳴るもこもこ羊のぬいぐるみ　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    const t = f / N * Math.PI * 2;
    const sw = Math.round(Math.sin(t * 2) * 0.85);
    const bellSw = Math.round(Math.sin(t * 2 - 0.9) * 1.0);

    const woolHi = "#fffaf0";
    const wool = "#f2e1c4";
    const woolSh = "#cfb08c";

    // 小さな茶色い足
    px(8, 19, "#5e3628"); px(9, 19, "#42241a");
    px(14, 19, "#5e3628"); px(15, 19, "#42241a");

    // もこもこ丸い羊毛ボディ
    const bodyRows = [
      [7, 16, 10], [6, 17, 11], [5, 18, 12], [5, 18, 13],
      [5, 18, 14], [5, 18, 15], [6, 17, 16], [6, 17, 17], [7, 16, 18]
    ];
    for (const [l, r, y] of bodyRows) {
      for (let x = l; x <= r; x++) {
        let col = wool;
        if (y >= 17 || x === r) col = woolSh;
        else if (y <= 12 && x <= 11) col = woolHi;
        else if ((x === 6 && y === 14) || (x === 16 && y === 14)) col = woolHi;
        px(x + sw, y, col);
      }
    }
    // 側面のもこもこ凹凸
    px(4 + sw, 13, woolHi); px(4 + sw, 14, wool);
    px(19 + sw, 13, wool); px(19 + sw, 14, woolSh);

    // 垂れ耳
    px(6 + sw, 7, "#5e3628"); px(7 + sw, 7, "#7a4936"); px(7 + sw, 8, "#47271c");
    px(16 + sw, 7, "#7a4936"); px(17 + sw, 7, "#5e3628"); px(16 + sw, 8, "#47271c");

    // 茶色い顔（目と口がくっきり映える温かいココア色）
    for (let y = 6; y <= 10; y++) {
      for (let x = 8; x <= 15; x++) {
        if ((y === 6 || y === 10) && (x === 8 || x === 15)) continue;
        px(x + sw, y, y === 10 ? "#5c3426" : "#87523c");
      }
    }
    // 頭頂のもこもこ前髪
    for (let x = 8; x <= 15; x++) px(x + sw, 5, x < 13 ? woolHi : wool);
    for (let x = 9; x <= 14; x++) px(x + sw, 4, woolHi);

    // 目・ほっぺ・鼻口
    px(10 + sw, 8, "#1c1220"); px(13 + sw, 8, "#1c1220");
    px(9 + sw, 8, "#9e664e"); px(14 + sw, 8, "#9e664e");
    px(9 + sw, 9, "#ff9ead"); px(14 + sw, 9, "#ff9ead");
    px(11 + sw, 9, "#ffe4d4"); px(12 + sw, 9, "#f0c2ab");

    // 首の赤いリボン
    for (let x = 9; x <= 14; x++) px(x + sw, 11, x === 11 || x === 12 ? "#ff525c" : "#cc2936");

    // きらりと揺れる金色の鈴
    const bx = 11 + sw + bellSw;
    px(bx, 12, "#fff3a8"); px(bx + 1, 12, "#f0b429");
    px(bx, 13, "#f0b429"); px(bx + 1, 13, "#b87414");
    dot(bx, 13, "#704010"); // 鈴の穴

    // 鈴が揺れたときのきらめき音粒
    if (bellSw !== 0) {
      const sx = bellSw > 0 ? bx + 2 : bx - 1;
      dot(sx, 12, "#ffe866");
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
return plush_sheep_rattle_8bit;
},
function(){
const botanical_seed_vault_8bit = (() => {
  // 雪山に突き出る未来の種子保管庫　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f / N * Math.PI * 2;
    const pulse = (Math.sin(t * 2) + 1) * 0.5;
    const glow = pulse > 0.65 ? "#c4f7ff" : pulse > 0.3 ? "#52d1ff" : "#289ce6";
    const glowDark = pulse > 0.5 ? "#28a3e6" : "#1c6ab0";

    // 下に広がる白い雪斜面
    for (let y = 14; y <= 20; y++) {
      const half = Math.min(8, 5 + (y - 13));
      for (let x = 12 - half; x <= 11 + half; x++) {
        let col = "#eef6ff";
        if (y >= 19 || x > 14 + (y - 14)) col = "#9ec0e0";
        else if (y === 18) col = "#c7def2";
        px(x, y, col);
      }
    }

    // 雪面に突き出た銀灰色の幾何学入口
    rect(8, 4, 8, 15, "#8da2bd");
    rect(9, 3, 6, 1, "#d9e6f5");
    rect(8, 4, 1, 14, "#c4d6eb");
    rect(15, 4, 1, 15, "#4f627d");
    // 中央のパネル分割線
    rect(10, 12, 4, 6, "#5d718c");
    rect(11, 13, 2, 5, "#364559");

    // 入口上部の水色モザイク光帯（静かに明滅）
    rect(9, 5, 6, 4, "#24476e");
    px(10, 5, glowDark); px(11, 5, glow); px(12, 5, glow); px(13, 5, glowDark);
    px(9, 6, glowDark); px(10, 6, glow); px(11, 6, "#ffffff"); px(12, 6, glow); px(13, 6, glow); px(14, 6, glowDark);
    px(10, 7, glow); px(11, 7, glow); px(12, 7, "#c4f7ff"); px(13, 7, glow);
    px(11, 8, glowDark); px(12, 8, glowDark);

    // 下の細い水色ライン灯
    rect(9, 10, 6, 1, glow);
    px(9, 10, glowDark); px(14, 10, glowDark);
    px(11, 10, pulse > 0.5 ? "#ffffff" : glow);

    // 静かに舞う雪粒
    const snows = [
      { bx: 5, by: 4, ph: 0 },
      { bx: 18, by: 5, ph: 16 },
      { bx: 19, by: 10, ph: 32 }
    ];
    for (const s of snows) {
      const k = (f + s.ph) % 48;
      if (k < 36) {
        const y = s.by + Math.floor(k / 4);
        const x = s.bx + Math.round(Math.sin(k * 0.4));
        if (y <= 15 && x >= 2 && x <= 21) {
          dot(x, y, "#4f7eb3");
          if (k % 6 < 3 && y >= 3) dot(x, y - 1, "#e8f6ff");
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
return botanical_seed_vault_8bit;
},
function(){
const golf_tee_putting_cup_8bit = (() => {
  // カップに沈むパターと白球　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    // 緑の小さな芝円盤と下の土縁
    for (let y = 13; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = (x - 11.5) / 7.5;
        const dy = (y - 16) / 3.2;
        if (dx * dx + dy * dy <= 1.0) {
          let col = y >= 18 ? "#59321b" : y === 17 ? "#2f7a24" : "#67c93e";
          if (y === 14 || y === 15) col = (x + y) % 3 === 0 ? "#82e354" : "#56bd35";
          px(x, y, col);
        }
      }
    }
    // 黒いカップ穴
    px(13, 15, "#1a1f24"); px(14, 15, "#262e36");
    px(13, 16, "#0f1217"); px(14, 16, "#1a1f24");

    // 旗棒（右寄り）
    for (let y = 5; y <= 15; y++) px(14, y, y < 10 ? "#eef5ff" : "#b8cae0");

    // 赤い三角旗（ひらひら揺れる）
    const flap = Math.sin(f / N * Math.PI * 2 * 2) > 0 ? 1 : 0;
    px(15, 5, "#f03e44"); px(16, 5, "#f03e44"); px(17, 5 + (flap ? 1 : 0), "#ff6b6b");
    px(15, 6, "#d92b34"); px(16, 6, "#f03e44"); px(17, 6, "#d92b34"); px(18, 6 + (flap ? 0 : 1), "#b81f2a");
    px(15, 7, "#bd222d"); px(16, 7, "#d92b34");

    // パターの振り（構える→打つ→戻る）
    let swing = 0;
    if (f >= 4 && f < 10) swing = -1;
    else if (f >= 10 && f < 18) swing = 1;
    else if (f >= 18 && f < 26) swing = 0;
    line(5 + swing, 6, 7 + swing, 15, "#c4d2e3");
    px(5 + swing, 6, "#363b4c"); px(5 + swing, 7, "#4d556b");
    px(7 + swing, 15, "#788aa3"); px(8 + swing, 15, "#a9bed6");

    // 白いゴルフ球がころんとカップへ吸い込まれる
    if (f < 10) {
      px(9, 15, "#ffffff"); px(9, 16, "#7a8da6");
    } else if (f < 28) {
      const p = (f - 10) / 18;
      const bx = Math.round(9 + p * 4);
      px(bx, 15, "#ffffff");
      if (bx < 13) px(bx, 16, "#7a8da6");
    } else if (f >= 40) {
      px(9, 15, "#ffffff"); px(9, 16, "#7a8da6");
    }

    // カップイン時の小さな星が弾ける
    if (f >= 28 && f <= 39) {
      const rise = Math.floor((f - 28) / 3);
      const sy = Math.max(4, 13 - rise);
      dot(12, sy, "#ffe159");
      dot(13, sy - 1, "#fff7b0");
      dot(11, sy - 1, "#ffb820");
      if (f <= 34) {
        dot(14, Math.max(4, sy - 1), "#ffe159");
        dot(12, Math.max(4, sy - 2), "#ffb820");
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
return golf_tee_putting_cup_8bit;
},
function(){
const accordion_busker_girl_8bit = (() => {
  // 蛇腹を奏でる赤い帽子の楽士　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function note(x, y, dark, light) {
    // ひと目でわかる小さな八分音符
    dot(x, y, dark); dot(x + 1, y, light);
    dot(x + 1, y - 1, dark);
    dot(x + 1, y - 2, dark);
    dot(x + 2, y - 2, light);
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
    const t = f / N * Math.PI * 2;
    const expand = Math.sin(t * 2) > 0.15 ? 1 : 0;
    const bob = expand ? 0 : 1;

    // 離れた小さな茶色い靴
    rect(8, 19, 2, 2, "#59301a");
    rect(13, 19, 2, 2, "#4a2514");

    // ふんわり広がる青いスカート
    for (let x = 8; x <= 14; x++) px(x, 16, x % 2 === 0 ? "#6ea8ff" : "#2f6cd9");
    for (let x = 7; x <= 15; x++) px(x, 17, x === 7 || x === 15 ? "#1b4599" : x % 3 === 0 ? "#6ea8ff" : "#3a7ae6");
    for (let x = 7; x <= 15; x++) px(x, 18, "#1b4599");

    // 丸みのある茶色いボブ髪
    rect(7, 6 + bob, 9, 5, "#6e381e");
    px(6, 8 + bob, "#542916"); px(6, 9 + bob, "#6e381e");
    px(16, 8 + bob, "#542916"); px(16, 9 + bob, "#6e381e");

    // 斜めにかぶった明るい赤いベレー帽
    rect(7, 3 + bob, 7, 1, "#ff636e");
    rect(6, 4 + bob, 9, 2, "#e32e3c");
    px(7, 4 + bob, "#ff7880"); px(15, 5 + bob, "#a61c28");
    px(10, 2 + bob, "#b81f2a");

    // 顔とほっぺ
    rect(8, 7 + bob, 7, 4, "#ffd6bd");
    px(9, 8 + bob, "#251728"); px(13, 8 + bob, "#251728");
    px(8, 9 + bob, "#ff99a8"); px(14, 9 + bob, "#ff99a8");
    px(11, 10 + bob, "#cc665c");
    // 前髪
    px(8, 7 + bob, "#7d4324"); px(11, 7 + bob, "#7d4324"); px(14, 7 + bob, "#7d4324");

    // 赤い上着と手
    px(6 - expand, 13 + bob, "#ffd6bd");
    px(16 + expand, 13 + bob, "#ffd6bd");
    rect(7 - expand, 12 + bob, 1, 3, "#e32e3c");
    rect(15 + expand, 12 + bob, 1, 3, "#c42332");

    // 大きく伸縮する蛇腹アコーディオン
    const accL = 8 - expand;
    const accR = 14 + expand;
    for (let y = 12 + bob; y <= 15 + bob; y++) {
      px(accL, y, "#d92b34");
      px(accR, y, "#b81f2a");
      for (let x = accL + 1; x <= accR - 1; x++) {
        px(x, y, (x - accL) % 2 === 0 ? "#7c8ca6" : "#f2f6ff");
      }
    }
    px(accL, 13 + bob, "#ffe680");

    // 蛇腹に合わせてふわりと浮かぶ八分音符
    const n1 = f % 24;
    const n1y = Math.max(5, 11 - Math.floor(n1 / 4));
    note(2, n1y, "#c9850c", "#ffe159");

    const n2 = (f + 12) % 24;
    const n2y = Math.max(5, 12 - Math.floor(n2 / 4));
    note(18, n2y, "#1c4ea6", "#5ea8ff");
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
return accordion_busker_girl_8bit;
},
function(){
const braided_copper_strap_8bit = (() => {
  // 編み込み銅線の平たい金属帯　12fps・48コマ
  const S = 24, N = 48;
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) out[i] = K;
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
    const wave = (f / N) * 20;
    const braidDark = "#6e2614";
    const braidMid = "#a8441e";
    const braidHot = "#d66c2f";
    const braidHi = "#f7a048";
    const braidSpark = "#fff0b0";
    const lugDark = "#8c6218";
    const lugMid = "#d99d2c";
    const lugHi = "#f5cd5a";

    // 左下の真鍮端子ラグ（取り付け穴つき）
    const lugL = [
      "..MMH",
      ".MDMH",
      "MMH.M",
      "MDMMM",
      ".DDD."
    ];
    const lp = { D: lugDark, M: lugMid, H: lugHi };
    for (let j = 0; j < lugL.length; j++) {
      for (let i = 0; i < lugL[j].length; i++) {
        const ch = lugL[j][i];
        if (ch !== ".") px(3 + i, 15 + j, lp[ch]);
      }
    }
    dot(6, 17, K);

    // 右上の真鍮端子ラグ（取り付け穴つき）
    const lugR = [
      ".HHH.",
      "HM.HM",
      "HMHMD",
      "MDMMD",
      "DDD.."
    ];
    for (let j = 0; j < lugR.length; j++) {
      for (let i = 0; i < lugR[j].length; i++) {
        const ch = lugR[j][i];
        if (ch !== ".") px(16 + i, 4 + j, lp[ch]);
      }
    }
    dot(18, 6, K);

    // 赤銅色の平たいメッシュ編み帯（左下〜右上）
    for (let y = 5; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        const u = x + (S - 1 - y) - 21; // 帯の長さ方向
        const v = (x - 4) - (18 - y);   // 帯の幅方向
        if (u < -8 || u > 8) continue;
        const halfW = Math.abs(u) >= 7 ? 2 : 3;
        if (Math.abs(v) > halfW) continue;

        const mesh = ((x + y) & 1) === 0 ? ((x - y + 40) % 4 === 0 ? 2 : 1) : ((x + y) % 4 === 0 ? 1 : 0);
        const ridge = (x + (S - 1 - y)) - 10;
        const d1 = Math.abs(((ridge - wave) % 20 + 20) % 20);
        const dist = Math.min(d1, 20 - d1);

        let c = mesh === 0 ? braidDark : mesh === 1 ? braidMid : braidHot;
        if (v === -halfW || v === halfW) c = mesh === 0 ? "#4f1a0e" : braidDark;
        if (dist < 1.2 && mesh >= 1) c = braidSpark;
        else if (dist < 2.6 && mesh >= 1) c = braidHi;
        else if (dist < 3.6 && mesh === 0) c = braidHot;

        // 縁の立体ハイライト
        if (v === -halfW + 1 && c === braidMid) c = braidHot;
        px(x, y, c);
      }
    }

    // 編み端の真鍮カシメ帯
    px(6, 15, lugHi); px(7, 16, lugMid); px(8, 17, lugDark);
    px(15, 6, lugHi); px(16, 7, lugMid); px(17, 8, lugDark);

    // 端子のきらめき
    const gL = (f + 4) % 24;
    if (gL < 3) dot(4, 16, gL === 1 ? braidSpark : lugHi);
    const gR = (f + 16) % 24;
    if (gR < 3) dot(19, 4, gR === 1 ? braidSpark : lugHi);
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
return braided_copper_strap_8bit;
},
function(){
const garden_bulb_planter_8bit = (() => {
  // 球根を植える円筒形の穴掘り器　12fps・47コマ
  const S = 24, N = 47;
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) out[i] = K;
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
    const t = (f / N) * Math.PI * 2;
    const dip = Math.sin(t) > 0.35 ? 1 : 0;
    const twist = Math.round(Math.sin(t * 2) * 1.1);
    const y0 = 2 + dip;

    const gDark = "#266b30", gMid = "#4ea344", gHi = "#8dd968";
    const mDark = "#5a6778", mMid = "#8f9eb0", mHi = "#c5d4e2", mShine = "#eef6ff";
    const mDeep = "#3d4654", red = "#c9342c", redHi = "#ff6c5c";

    // 緑のT字ハンドル
    for (let x = 6; x <= 17; x++) {
      px(x, y0, x >= 8 && x <= 13 ? gHi : gMid);
      px(x, y0 + 1, x === 6 || x === 17 ? gDark : gMid);
      px(x, y0 + 2, gDark);
    }
    // 捻り感を出すハイライトの横移動
    px(10 + twist, y0, "#b8f590");

    // 支柱
    for (let y = y0 + 3; y <= y0 + 4; y++) {
      px(10, y, gDark);
      px(11, y, gMid);
      px(12, y, gMid);
      px(13, y, gDark);
    }

    // 右の赤い解除レバー
    const ry = y0 + 6;
    px(17, ry, redHi);
    px(17, ry + 1, red);
    px(18, ry + 1, red);

    // 銀色の円筒スコップ本体
    const cy = y0 + 5;
    // 上部の開口楕円リム
    for (let x = 8; x <= 15; x++) px(x, cy, x >= 9 && x <= 12 ? mShine : mHi);
    for (let x = 7; x <= 16; x++) px(x, cy + 1, x === 7 || x === 16 ? mDark : x >= 9 && x <= 13 ? mDeep : mDark);

    // 円筒胴体（光沢帯が左右に揺れる）
    const shineX = 9 + twist;
    for (let y = cy + 2; y <= cy + 9; y++) {
      for (let x = 7; x <= 16; x++) {
        let c = mMid;
        if (x === 7 || x === 16) c = mDark;
        else if (x === shineX || x === shineX + 1) c = mShine;
        else if (x === shineX + 2 || x === 8) c = mHi;
        else if (x >= 14) c = mDark;
        px(x, y, c);
      }
    }

    // 深さ目盛り（捻りに追従して横ズレ）
    const gx = 12 + twist;
    if (gx >= 9 && gx <= 15) {
      dot(gx, cy + 4, mDeep);
      dot(gx, cy + 6, mDeep);
      dot(gx, cy + 8, mDeep);
      if (gx + 1 <= 15) {
        dot(gx + 1, cy + 4, mDeep);
        dot(gx + 1, cy + 8, mDeep);
      }
    }

    // ギザギザの底刃
    const ty = cy + 10;
    const phase = twist > 0 ? 1 : 0;
    for (let x = 7; x <= 16; x++) {
      if ((x + phase) % 2 === 0) px(x, ty, x < 12 ? mHi : mDark);
      else dot(x, ty, mDeep);
    }
    // 歯の鋭い先端
    for (let x = 7; x <= 16; x++) {
      if ((x + phase) % 2 === 0 && cy + 11 < S - 2) px(x, ty + 1, mDeep);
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
return garden_bulb_planter_8bit;
},
function(){
const dental_explorer_probe_8bit = (() => {
  // 歯間を整える歯科用探針　12fps・48コマ
  const S = 24, N = 48;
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) out[i] = K;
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
    const t = (f / N) * Math.PI * 2;
    const tilt = Math.sin(t) > 0.45 ? 1 : Math.sin(t) < -0.45 ? -1 : 0;

    const sDark = "#586b82", sMid = "#8fa5bd", sHi = "#c8dceb", shine = "#ffffff";
    const tDark = "#2a7d79", tHi = "#5ebfb8", spark = "#8df0ff";

    // 左下フック〜中央の柄〜右上フック（斜め配置）
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const x = 6 + i;
      const y = 17 - i;
      pts.push([x, y]);
    }

    // 走る光沢の位置
    const sweep = ((f % 24) / 24) * 16 - 1;

    // 柄本体（太さあり＋中央にティール帯グリップ）
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const thick = i >= 2 && i <= 10;
      const isGrip = i >= 5 && i <= 7;
      const isShine = Math.abs(i - sweep) < 1.3;

      let c1 = isGrip ? tHi : sHi;
      let c2 = isGrip ? tDark : sMid;
      if (isShine) { c1 = shine; c2 = sHi; }

      px(x, y, c1);
      if (thick) {
        px(x, y + 1, isShine ? sHi : isGrip ? tDark : sDark);
        if (i >= 3 && i <= 9) px(x - 1, y, isShine ? shine : c2);
      }
    }

    // 左下の繊細な曲がり針先
    px(5, 18, sHi);
    px(4, 18, sMid);
    px(3, 18 + (tilt < 0 ? -1 : 0), sDark);
    px(3, 17, shine);

    // 右上の曲がり針先
    const tipY = 4 + (tilt > 0 ? 1 : 0);
    px(18, 5, sHi);
    px(18, tipY, sMid);
    px(17, tipY - 1 < 2 ? 2 : tipY - 1, shine);
    px(16, 3, sDark);

    // 右上先端の清潔なきらめき星
    const sp = f % 24;
    if (sp >= 11 && sp <= 18) {
      const big = sp >= 13 && sp <= 16;
      dot(19, 3, shine);
      if (big) {
        dot(18, 3, spark);
        dot(20, 3, spark);
        dot(19, 2, spark);
        dot(19, 4, spark);
      }
    }
    // 左下の小さな一瞬の照り
    if (f >= 2 && f <= 5) {
      dot(4, 16, shine);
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
return dental_explorer_probe_8bit;
},
function(){
const banksia_cone_blossom_8bit = (() => {
  // 黄金のブラシ花咲くバンクシア　12fps・48コマ
  const S = 24, N = 48;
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) out[i] = K;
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
    const t = (f / N) * Math.PI * 2;
    const sway = Math.sin(t) > 0.5 ? 1 : 0;

    const lDark = "#1d5428", lMid = "#378439", lHi = "#64b54d";
    const cDeep = "#7a3b0b", cMid = "#bf6c15", cGold = "#eb9c1e", cBri = "#ffd23f", cSpark = "#fff7c0";
    const stem = "#4e3015";

    // 下部の茎
    px(11, 18, stem); px(12, 18, stem);
    px(11, 19, "#36200d"); px(12, 19, stem);

    // ぎざぎざに広く開く濃い緑葉（バンクシア特有の鋸歯葉）
    const leafRows = [
      ".LL...........LL.",
      "LMMLL..L.L..LLMMl",
      ".DMMMMLMMMMMMMDD.",
      "..DMMMLMMMLMMMDD.",
      "...lDMM.M.MMDl...",
      "..lDMM..M..MMDl..",
      ".lDM.........MDl."
    ];
    const lp = { L: lHi, M: lMid, D: lDark, l: lDark };
    for (let j = 0; j < leafRows.length; j++) {
      for (let i = 0; i < leafRows[j].length; i++) {
        const ch = leafRows[j][i];
        if (ch !== ".") px(3 + i, 12 + j, lp[ch]);
      }
    }
    // 葉先の微かな呼吸
    if (sway) {
      px(3, 12, lHi);
      px(19, 12, lMid);
    }

    // 黄金色のふわふわ円筒ブラシ花穂
    for (let y = 3; y <= 14; y++) {
      const half = (y === 3 || y === 14) ? 2 : 3;
      for (let x = 11 - half; x <= 12 + half; x++) {
        const right = x >= 13;
        const stripe = ((x + Math.floor(y / 2)) % 3);
        let c = cGold;
        if (y === 3) c = x <= 11 ? cBri : cGold;
        else if (right && stripe === 0) c = cDeep;
        else if (right) c = cMid;
        else if (stripe === 0) c = cBri;
        else if (stripe === 2 && x <= 10) c = cBri;
        else if (y >= 12) c = cMid;
        px(x, y, c);
      }
    }

    // 放射状に突き出す細かなおしべの毛先
    const bristles = [
      [10, 2, cBri], [13, 2, cGold],
      [7, 5, cBri], [7, 8, cGold], [7, 11, cMid],
      [16, 5, cGold], [16, 8, cMid], [16, 11, cDeep]
    ];
    for (const [bx, by, bc] of bristles) px(bx, by, bc);

    // 陽光を浴びて順々にきらめくおしべ
    const sparks = [
      [10, 2], [9, 5], [12, 6], [7, 8],
      [14, 7], [11, 9], [16, 8], [10, 11], [13, 12]
    ];
    for (let k = 0; k < sparks.length; k++) {
      const phase = ((f - k * 5) % N + N) % N;
      if (phase < 6) {
        const [sx, sy] = sparks[k];
        dot(sx, sy, phase >= 2 && phase <= 3 ? cSpark : cBri);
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
return banksia_cone_blossom_8bit;
},
function(){
const magnet_table_hockey_8bit = (() => {
  // 磁石で弾く卓上ミニ対戦盤　12fps・48コマ
  const S = 24, N = 48;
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function has(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) out[i] = K;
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
    const fDark = "#1c3d75", fMid = "#2c5ea8", fHi = "#5089d1";
    const ice = "#dceeff", iceShade = "#b8d7f5", line = "#6fa2db";
    const goal = "#c92c34";
    const sDark = "#252636", sMid = "#3f4159", sHi = "#6e7294";
    const ball = "#ffffff", ballEdge = "#3e5e87";

    // 青い木枠（少し台形気味の卓上視点）
    for (let y = 3; y <= 20; y++) {
      const lx = y < 5 ? 4 : 3;
      const rx = y < 5 ? 19 : 20;
      for (let x = lx; x <= rx; x++) {
        let c = fMid;
        if (y === 3) c = fHi;
        else if (y >= 18) c = fDark;
        else if (x === lx || x === rx) c = fMid;
        px(x, y, c);
      }
    }
    // 手前側面のスコア表示ドット
    dot(6, 19, "#ffffff");
    dot(8, 19, "#ffffff");
    dot(17, 19, "#ff5252");

    // 盤面の氷面
    for (let y = 5; y <= 16; y++) {
      for (let x = 5; x <= 18; x++) {
        let c = y === 5 ? iceShade : ice;
        if (y === 11) c = line;
        const dx = x - 11.5, dy = y - 10.5;
        const d2 = dx * dx + dy * dy;
        if (d2 >= 4 && d2 <= 9) c = line;
        px(x, y, c);
      }
    }

    // 上下の赤いゴールポケット
    for (let x = 10; x <= 13; x++) {
      dot(x, 5, goal);
      dot(x, 16, goal);
    }

    // 白い玉の往復バウンド軌道（48コマ周期）
    const p = f / N;
    const bounceY = Math.abs(Math.sin(p * Math.PI * 2));
    const ballY = Math.round(7 + bounceY * 6);
    const bounceX = Math.abs(((p * 4) % 2) - 1);
    const ballX = Math.round(6 + bounceX * 10);

    // 上下の丸い黒い磁石コマが玉を追って左右へ滑る
    const topX = Math.round(8 + Math.sin(p * Math.PI * 2 - 0.5) * 2.8);
    const botX = Math.round(12 + Math.cos(p * Math.PI * 2) * 2.8);

    function drawStriker(cx, cy) {
      // 3x3の丸みを帯びた黒コマ＋上部のつまみハイライト
      dot(cx + 1, cy, sHi); dot(cx + 2, cy, sMid);
      dot(cx, cy + 1, sMid); dot(cx + 1, cy + 1, sHi); dot(cx + 2, cy + 1, sDark); dot(cx + 3, cy + 1, sDark);
      dot(cx, cy + 2, sDark); dot(cx + 1, cy + 2, sDark); dot(cx + 2, cy + 2, sDark); dot(cx + 3, cy + 2, sDark);
    }

    drawStriker(topX, 6);
    drawStriker(botX, 13);

    // 白い玉（青灰の影縁で氷面でもくっきり）
    dot(ballX, ballY, ball);
    dot(ballX + 1, ballY, ballEdge);
    dot(ballX, ballY + 1, ballEdge);
    dot(ballX + 1, ballY + 1, ballEdge);

    // 打ち返し時のきらめき火花
    if (f === 0 || f === 24) {
      dot(ballX - 1, ballY, "#ffd23f");
      dot(ballX + 2, ballY, "#fff7b0");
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
return magnet_table_hockey_8bit;
}
]);
