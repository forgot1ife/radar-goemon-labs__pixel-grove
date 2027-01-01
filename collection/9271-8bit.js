window.pixelBatch("9271-8bit",[
function(){
const bg_sunny_park_8bit = (() => {
  // 晴れた公園広場　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function canopy(cx, cy, rx, ry) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
        if (d > 1) continue;
        let col = "#4cb848";
        if (dy >= ry * 0.45 || (dy > 0.3 && d > 0.6)) col = "#2a7c34";
        else if (dy < 0 && dx <= 0) col = "#82e462";
        px(cx + dx, cy + dy, col);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const sw = Math.sin(a) > 0.45 ? 1 : 0;

    // 爽やかな青い空
    rect(3, 3, 18, 4, "#3c8ef0");
    rect(3, 7, 18, 5, "#6ebeff");
    rect(3, 11, 18, 2, "#9cd8ff");

    // ゆったり流れる白い雲
    const cx = 4 + ((Math.floor(f / 4)) % 14);
    rect(cx, 5, 4, 1, "#ffffff");
    rect(cx + 1, 4, 2, 1, "#eef6ff");
    px(cx + 3, 5, "#d8ecff");

    // 緑の芝生と砂の小道
    rect(3, 13, 18, 5, "#5cc852");
    rect(3, 18, 18, 3, "#3ca042");
    rect(4, 19, 16, 2, "#d8be8c");
    rect(5, 18, 14, 1, "#ecd8aa");

    // 背景の木々（左右＋中央奥小）
    rect(5, 11, 2, 4, "#5c3a24"); px(5, 12, "#805030");
    canopy(6 + sw, 8, 2.8, 2.7);
    rect(17, 11, 2, 4, "#5c3a24"); px(17, 12, "#805030");
    canopy(17 + sw, 8.6, 2.8, 2.7);
    rect(11, 12, 1, 2, "#5c3a24");
    canopy(11.5, 11, 2.1, 1.4);

    // 芝生の上にくっきり立つ木製ベンチ
    rect(8, 14, 8, 1, "#b87a42");
    rect(8, 15, 8, 1, "#6e4024");
    rect(7, 16, 10, 1, "#c88c52");
    px(8, 17, "#3a2016"); px(15, 17, "#3a2016");
    px(8, 18, "#3a2016"); px(15, 18, "#3a2016");
    px(8, 14, "#4a2a18"); px(15, 14, "#4a2a18");

    // 芝生に咲く小さな花
    px(4, 16, "#fff068"); px(19, 15, "#ff9ac4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_sunny_park_8bit;
},
function(){
const bg_castle_town_8bit = (() => {
  // ファンタジー城下町　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function house(x, y) {
    px(x + 1, y, "#f04c3c"); px(x + 2, y, "#f04c3c");
    rect(x, y + 1, 4, 1, "#c82c2c");
    px(x + 1, y + 1, "#f04c3c");
    rect(x, y + 2, 4, 2, "#fff2d6");
    px(x + 3, y + 2, "#d8c4a0"); px(x + 3, y + 3, "#d8c4a0");
    px(x + 1, y + 3, "#6e4028");
  }

  function scene(f) {
    // 青空
    rect(3, 3, 18, 6, "#3c88e8");
    rect(3, 9, 18, 5, "#74beff");

    // ゆったり流れる白い雲
    const cx = 3 + ((Math.floor(f / 4)) % 14);
    rect(cx, 5, 3, 1, "#ffffff");
    px(cx + 1, 4, "#eef6ff");

    // 緑の丘
    rect(3, 14, 18, 7, "#3ca042");
    rect(4, 13, 16, 1, "#5cc852");
    rect(6, 12, 12, 1, "#5cc852");
    rect(3, 19, 18, 2, "#287634");

    // 奥の丘の上の白いお城
    px(11, 5, "#5ea0ff"); px(12, 5, "#2e6cd8");
    rect(10, 6, 4, 1, "#2e6cd8");
    px(11, 6, "#5ea0ff");
    rect(10, 7, 4, 6, "#eef4ff");
    px(13, 7, "#a4b6d4"); px(13, 8, "#a4b6d4"); px(13, 9, "#a4b6d4");
    rect(8, 8, 2, 1, "#2e6cd8"); px(8, 7, "#5ea0ff");
    rect(8, 9, 2, 4, "#dae4f4");
    rect(14, 8, 2, 1, "#2e6cd8"); px(15, 7, "#5ea0ff");
    rect(14, 9, 2, 4, "#dae4f4"); px(15, 10, "#a4b6d4");
    rect(11, 11, 2, 2, "#242442");
    px(9, 10, "#242442"); px(14, 10, "#242442");
    // お城の小さな光る窓
    px(11, 8, (f % 24) < 12 ? "#fff49c" : "#6498e0");

    // なびく赤い旗
    px(11, 3, "#e8c458");
    px(11, 4, "#e8c458");
    const wave = (f % 12) < 6 ? 0 : 1;
    px(12, 3, "#ff5844");
    px(13, 3 + wave, "#e83838");

    // 手前の赤い三角屋根の街並み
    house(3, 15);
    house(8, 16);
    house(13, 15);
    house(17, 16);
    // 小さな石畳の通り
    rect(3, 20, 18, 1, "#b4a894");
    px(7, 20, "#d8ceb8"); px(12, 20, "#d8ceb8"); px(16, 20, "#d8ceb8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_castle_town_8bit;
},
function(){
const furn_armchair_cozy_8bit = (() => {
  // 一人掛けソファ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const bounce = Math.sin(a * 2) > 0.55 ? 1 : 0;

    // ふっくらした背もたれ（マスタードイエロー）
    rect(6, 3, 12, 1, "#ffe074");
    rect(5, 4, 14, 7, "#f2b838");
    rect(6, 4, 11, 2, "#ffe074");
    rect(17, 4, 2, 7, "#d89220");
    // 背もたれの縦ステッチ・くぼみ影
    rect(9, 6, 1, 4, "#c88218");
    rect(14, 6, 1, 4, "#c88218");
    px(9, 7, "#9e6014"); px(14, 7, "#9e6014");

    // 座面クッション（柔らかく弾む）
    const sy = 11 - bounce;
    rect(6, sy, 12, 3, "#f2b838");
    rect(7, sy, 9, 1, "#ffe074");
    rect(6, sy + 2, 12, 1, "#d89220");
    // 座面きらっと光る
    const sh = Math.floor(f / 4) % 10;
    if (sh < 7) px(7 + sh, sy, "#fff4b0");

    // 下部ベース枠
    rect(5, 14, 14, 3, "#d89220");
    rect(5, 16, 14, 1, "#9e6014");
    rect(6, 14, 12, 1, "#f2b838");

    // 両脇のふっくら肘掛け
    // 左肘掛け
    rect(3, 9, 3, 7, "#f2b838");
    rect(4, 8, 2, 1, "#ffe074");
    px(3, 9, "#ffe074"); px(3, 15, "#9e6014");
    rect(5, 10, 1, 5, "#9e6014");
    // 右肘掛け
    rect(18, 9, 3, 7, "#d89220");
    rect(18, 8, 2, 1, "#ffe074");
    px(20, 9, "#d89220"); px(20, 15, "#9e6014");
    rect(18, 10, 1, 5, "#9e6014");

    // 木製の脚
    rect(5, 17, 2, 3, "#6c3c22");
    px(6, 18, "#462618"); px(6, 19, "#462618");
    rect(17, 17, 2, 3, "#6c3c22");
    px(18, 18, "#462618"); px(18, 19, "#462618");
    // 脚の間をつなぐ陰の横棒
    rect(7, 17, 10, 1, "#462618");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_armchair_cozy_8bit;
},
function(){
const furn_bookshelf_mini_8bit = (() => {
  // 小さな本棚　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const sw = Math.sin(a * 2) > 0.4 ? 1 : 0;

    // 本体（明るい木目の二段カラーボックス）
    rect(4, 7, 16, 12, "#b87c44");
    rect(4, 7, 16, 1, "#d89c60");
    rect(19, 8, 1, 11, "#7a4c28");
    rect(4, 18, 16, 1, "#7a4c28");

    // 脚
    rect(5, 19, 2, 1, "#52301a");
    rect(17, 19, 2, 1, "#52301a");

    // 上段と下段の棚の奥
    rect(5, 9, 14, 4, "#4a2c1c");
    rect(5, 14, 14, 4, "#4a2c1c");

    // 上段のカラフルな本
    rect(6, 9, 2, 4, "#e84838"); px(6, 9, "#ff8c74");
    rect(8, 10, 2, 3, "#3c8cf0"); px(8, 10, "#86c8ff");
    rect(10, 9, 2, 4, "#f2c438"); px(10, 9, "#fff098");
    rect(13, 9, 2, 4, "#48b858"); px(13, 9, "#88e882");
    rect(15, 10, 2, 3, "#42c8d8"); px(15, 10, "#98f4ff");
    rect(17, 9, 1, 4, "#e064a8");

    // 下段の本と箱
    rect(6, 14, 2, 4, "#9452d8"); px(6, 14, "#cca4ff");
    rect(8, 15, 2, 3, "#e88430"); px(8, 15, "#ffc874");
    rect(10, 14, 2, 4, "#3c8cf0"); px(10, 14, "#86c8ff");
    rect(14, 15, 4, 3, "#8a5a36"); rect(15, 16, 2, 1, "#d8a45c");

    // 天板の積まれた本（左）
    rect(6, 6, 4, 1, "#e84838"); px(7, 6, "#ff927c");
    rect(6, 5, 3, 1, "#48b858"); px(7, 5, "#88e882");

    // 天板の小さな多肉鉢（右・揺れる）
    rect(14, 5, 3, 2, "#c85c34");
    px(16, 5, "#8e361c"); px(16, 6, "#8e361c");
    px(14 + sw, 4, "#46a85c"); px(15, 4, "#82dc74"); px(16 + sw, 4, "#46a85c");
    px(15 + sw, 3, "#a8f494");

    // 温かなツヤが天板を流れる
    const gl = Math.floor(f / 4) % 12;
    if (gl < 8) px(5 + gl, 7, "#ffdea0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_bookshelf_mini_8bit;
},
function(){
const furn_kitchen_table_8bit = (() => {
  // 丸いカフェテーブル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
        if (d <= 1) {
          const c = fn(dx, dy, d);
          if (c) px(cx + dx, cy + dy, c);
        }
      }
    }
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const sw = Math.sin(a * 2) > 0.45 ? 1 : 0;

    // 一本脚と丸台座
    rect(10, 13, 4, 5, "#dce6f2");
    rect(12, 13, 2, 5, "#a4b4cc");
    ell(11.5, 18.2, 4.5, 1.8, (dx, dy) => (dy > 0 ? "#8e9eb8" : "#c8d6e8"));

    // 白い丸天板の厚みと本体
    ell(11.5, 9.8, 8.2, 4.4, () => "#b0c0d8");
    ell(11.5, 8.8, 8.2, 4.4, (dx, dy) => {
      if (dy > 2.2) return "#dbe6f2";
      return "#ffffff";
    });
    // 天板を滑る光沢
    const gl = Math.floor(f / 6) % 6;
    if (gl < 4) px(6 + gl, 6, "#e8f8ff");

    // 赤いチェックのランチョンマット（布の端がそよ風にわずかに揺れる）
    for (let y = 7; y <= 14; y++) {
      const dxShift = y >= 13 ? sw : 0;
      for (let x = 9; x <= 14; x++) {
        const checker = ((x + y) % 2 === 0);
        let col;
        if (y === 14) col = checker ? "#a82028" : "#f09494";
        else if (y >= 11) col = checker ? "#c8262e" : "#f6e8ec";
        else col = checker ? "#e03434" : "#fff8fa";
        px(x + dxShift, y, col);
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
return furn_kitchen_table_8bit;
},
function(){
const furn_loft_bed_8bit = (() => {
  // ロフトベッド　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const puff = Math.sin(a * 2) > 0.3 ? 1 : 0;

    // 左の柱・右の柱（木製フレーム）
    rect(4, 4, 2, 16, "#8e5830");
    rect(4, 4, 1, 16, "#c0844c");
    rect(18, 4, 2, 16, "#8e5830");
    rect(19, 4, 1, 16, "#5a341b");

    // 上段の白い枕とふっくらした青い布団
    rect(6, 7, 3, 2, "#fffaf0");
    px(6, 8, "#d4dce8");
    rect(9, 7 - puff, 6, 2 + puff, "#3a8cf0");
    rect(9, 7 - puff, 5, 1, "#6cb8ff");
    px(14, 8, "#225ca8");

    // 上段の手すり柵・床板
    rect(6, 6, 9, 1, "#c0844c");
    rect(6, 9, 12, 2, "#8e5830");
    rect(6, 10, 12, 1, "#5a341b");
    px(8, 7, "#c0844c"); px(11, 7, "#c0844c"); px(14, 7, "#c0844c");

    // 下段の勉強机スペース
    rect(6, 14, 9, 1, "#c0844c");
    rect(6, 15, 9, 1, "#8e5830");
    rect(6, 16, 1, 4, "#5a341b");
    rect(14, 16, 1, 4, "#5a341b");
    // 机の上の本と小さなライト/マグ
    rect(7, 13, 3, 1, "#e84838");
    px(11, 13, "#ffd84c"); px(11, 12, "#fff4a8");
    // 小さなスツール
    rect(9, 17, 3, 1, "#b87c44");
    px(9, 18, "#6c3c22"); px(11, 18, "#6c3c22");

    // 右側のはしご
    rect(15, 6, 1, 14, "#c0844c");
    rect(18, 6, 1, 14, "#8e5830");
    for (const ry of [9, 12, 15, 18]) rect(16, ry, 2, 1, "#a86e3c");

    // 上段のほんわりしたきらめき
    if ((f % 24) < 10) px(7, 4, "#dff4ff");
    else if ((f % 24) < 18) px(8, 3, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_loft_bed_8bit;
},
function(){
const furn_dressing_mirror_8bit = (() => {
  // 姿見鏡　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    // スタンド脚（左右支柱・下の台）
    rect(6, 13, 1, 7, "#8e5830");
    rect(17, 13, 1, 7, "#6a3e22");
    px(6, 12, "#d89c60"); px(17, 12, "#d89c60");
    rect(5, 19, 14, 1, "#8e5830");
    rect(5, 20, 14, 1, "#4c2c1a");
    rect(6, 19, 12, 1, "#b87c44");
    px(4, 20, "#6a3e22"); px(19, 20, "#4c2c1a");

    // アーチ型の明るい木枠
    rect(9, 3, 6, 1, "#d89c60");
    rect(8, 4, 8, 1, "#b87c44");
    rect(7, 5, 10, 13, "#b87c44");
    rect(7, 5, 1, 13, "#d89c60");
    rect(16, 5, 1, 13, "#7a4c28");
    rect(7, 17, 10, 1, "#7a4c28");

    // 澄んだ水色の鏡面と斜めに滑る白い光の帯
    const band = -4 + Math.floor((f % 48) / 2.2);
    for (let y = 5; y <= 16; y++) {
      const x0 = y === 5 ? 9 : 8;
      const x1 = y === 5 ? 14 : 15;
      for (let x = x0; x <= x1; x++) {
        let col = "#94c4e8";
        if (x === x0 || y === 5) col = "#6c9cc4";
        if (y >= 13) col = "#7cb0d8";
        const d = (x - 8) + (y - 5);
        if (d === band || d === band + 1) col = "#ffffff";
        else if (d === band - 1 || d === band + 2) col = "#dff2ff";
        px(x, y, col);
      }
    }
    // 固定の斜め反射ハイライト
    px(10, 6, "#dff2ff"); px(9, 7, "#dff2ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_dressing_mirror_8bit;
},
function(){
const furn_shoe_rack_8bit = (() => {
  // 木製下駄箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const hop = (f >= 6 && f <= 13) ? 1 : 0;

    // 棚板（奥影と側面）
    rect(4, 11, 16, 7, "#4c2c1c");
    // 左右の支柱
    rect(3, 8, 2, 11, "#b87c44");
    rect(3, 8, 1, 11, "#d89c60");
    rect(19, 8, 2, 11, "#8e5830");
    rect(20, 8, 1, 11, "#6a3e22");
    // 上段・中段・下段の棚板
    rect(3, 9, 18, 2, "#b87c44");
    rect(3, 9, 18, 1, "#d89c60");
    rect(3, 14, 18, 2, "#b87c44");
    rect(3, 14, 18, 1, "#d89c60");
    rect(3, 18, 18, 1, "#7a4c28");
    // 棚板の木目が温かく光る
    const gl = Math.floor(f / 4) % 14;
    if (gl < 10) px(4 + gl, 9, "#ffe2a4");

    // 上の左：赤いスニーカー（軽く弾む）
    const sy = 8 - hop;
    rect(5, sy, 5, 1, "#ffffff");
    rect(5, sy - 1, 4, 1, "#e03434");
    rect(6, sy - 2, 3, 1, "#ff7868");
    px(8, sy - 3, "#e03434");
    px(7, sy - 2, "#ffffff");

    // 上の右：青いスリッパ
    rect(13, 8, 5, 1, "#1f4e94");
    rect(13, 7, 4, 1, "#3a8cf0");
    rect(14, 6, 2, 1, "#84c4ff");
    px(17, 7, "#dce8f8");

    // 下段の揃った靴
    rect(5, 13, 4, 1, "#a8242c");
    rect(14, 13, 4, 1, "#245ea8");

    // 脚の足元
    px(3, 19, "#6a3e22"); px(4, 19, "#4c2c1c");
    px(19, 19, "#6a3e22"); px(20, 19, "#4c2c1c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_shoe_rack_8bit;
},
function(){
const furn_chest_drawers_8bit = (() => {
  // 木製チェスト　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const sw = Math.sin(a) > 0.45 ? 1 : 0;

    // タンス本体
    rect(4, 8, 16, 11, "#a46a36");
    // 天板
    rect(3, 8, 18, 2, "#e0a668");
    rect(3, 9, 18, 1, "#7a4a24");
    // 右側面影
    rect(19, 10, 1, 9, "#6a3c20");
    // 下の土台と脚
    rect(4, 19, 2, 1, "#52301a");
    rect(18, 19, 2, 1, "#52301a");
    rect(6, 19, 12, 1, "#4c2c1c");

    // 四段の引き出しと丸い木のつまみ
    const dyList = [10, 12, 14, 16];
    for (const dy of dyList) {
      rect(5, dy, 13, 1, "#d89c60");
      rect(5, dy + 1, 13, 1, "#663a1e");
      px(8, dy, "#3d2214"); px(9, dy, "#ffe2a6");
      px(14, dy, "#3d2214"); px(15, dy, "#ffe2a6");
    }
    rect(5, 18, 13, 1, "#5c341a");
    // 天板を走る柔らかな光
    const gl = Math.floor(f / 4) % 14;
    if (gl < 10) px(5 + gl, 8, "#fff0c8");

    // 天板の上の小さな花瓶
    rect(10, 6, 3, 2, "#7cc8dc");
    px(11, 5, "#bcecf8"); px(10, 6, "#bcecf8"); px(12, 7, "#4a88a0");

    // そよ風に揺れる一輪花
    px(11, 4, "#3fa844");
    px(10, 5, "#3fa844"); px(12, 5, "#68cc58");
    px(10 + sw, 3, "#ff74a4"); px(12 + sw, 3, "#ff74a4");
    px(11 + sw, 2, "#ff9ac0"); px(11 + sw, 4, "#ff74a4");
    px(11 + sw, 3, "#ffe048");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_chest_drawers_8bit;
},
function(){
const furn_desk_lamp_green_8bit = (() => {
  // 緑のデスクランプ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    // 縁取りの後に光の粒を重ねて、柔らかな光を黒線なしで表現
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const pulse = (Math.sin(a * 2) + 1) * 0.5;
    const shift = Math.floor(f / 6) % 2;

    // 脈打つ温かな光（縁取りなし）
    const glowRows = pulse > 0.72 ? 6 : pulse > 0.42 ? 5 : pulse > 0.18 ? 4 : 3;
    for (let r = 0; r < glowRows; r++) {
      const y = 12 + r;
      const col = r < 2 ? "#fff6a8" : r < 4 ? "#ffd854" : "#f4b838";
      const xStart = Math.max(10, 12 - Math.floor(r * 0.4));
      const xEnd = Math.min(20, 17 + Math.floor(r * 0.7));
      for (let x = xStart; x <= xEnd; x++) {
        if ((x + y + shift) % 2 === 0) dot(x, y, col);
      }
    }

    // 真鍮の丸台座
    rect(5, 18, 9, 2, "#c48e28");
    rect(6, 17, 7, 1, "#f0c448");
    rect(5, 19, 9, 1, "#7c5416");
    px(7, 17, "#fff29c");

    // 曲がる真鍮アーム
    rect(7, 14, 2, 3, "#c48e28"); px(7, 14, "#f0c448");
    rect(6, 9, 2, 5, "#c48e28"); px(6, 10, "#f0c448");
    rect(7, 6, 2, 3, "#f0c448");
    rect(9, 4, 4, 2, "#f0c448");
    px(10, 4, "#fff29c");
    px(12, 5, "#c48e28");

    // 深い緑色のドーム型シェード
    rect(11, 5, 6, 2, "#288654");
    rect(10, 7, 8, 2, "#288654");
    rect(9, 9, 10, 2, "#145234");
    // シェードの艶ハイライト
    px(12, 5, "#52c87e"); px(13, 5, "#52c87e");
    px(11, 7, "#52c87e"); px(12, 7, "#52c87e");
    px(10, 8, "#4cb874");
    px(17, 7, "#145234"); px(17, 8, "#0c3824");
    rect(9, 10, 10, 1, "#0c3824");
    // シェード下の電球の光
    rect(11, 10, 6, 1, pulse > 0.4 ? "#fff8b8" : "#ffd84c");
    px(13, 11, "#fff8b8"); px(14, 11, "#fff8b8");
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
return furn_desk_lamp_green_8bit;
}
]);
