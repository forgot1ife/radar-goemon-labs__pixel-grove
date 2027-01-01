window.pixelBatch("8971-8bit",[
function(){
const bg_winter_village_8bit = (() => {
  // 雪降る冬の村　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#161a30";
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function house(cx, by, w, h, wall, roofDark, f) {
    const hw = Math.floor(w / 2);
    // 雪に漏れる暖かな灯り
    rect(cx - hw, by, w, 1, "#f0d494");
    // 煙突と揺らぐ煙
    px(cx + 1, by - h - 3, "#584448");
    const sm = Math.floor(f / 8) % 3;
    px(cx + 1 + (sm === 1 ? 1 : 0), by - h - 4 - sm, sm < 2 ? "#c8d8ee" : "#708cb8");
    // 暗い木造壁と扉
    rect(cx - hw, by - h, w, h, wall);
    rect(cx - hw, by - h, w, 1, roofDark);
    px(cx, by - 1, "#381c18");
    // 温かい窓の灯り
    const win = Math.sin(f * TAU / 24 + cx) > -0.6 ? "#ffd858" : "#e8a838";
    px(cx - 1, by - 2, win);
    if (w >= 5) px(cx + 1, by - 2, "#fffbe0");
    // 暗い軒先＋雪を積もらせた三角屋根
    for (let j = 0; j < 3; j++) {
      const rw = j + 1;
      for (let dx = -rw; dx <= rw; dx++) {
        px(cx + dx, by - h - 3 + j, j === 0 ? "#ffffff" : dx > 0 ? "#c4dcf4" : "#eef6ff");
      }
    }
    rect(cx - 3, by - h, 7, 1, roofDark);
  }

  function scene(f) {
    const a = f * TAU / N;
    // 静かな冬の夜空
    rect(3, 3, 18, 4, "#142044");
    rect(3, 7, 18, 4, "#203364");
    rect(3, 11, 18, 4, "#2f4b86");
    // 冬の淡い月
    rect(16, 4, 2, 2, "#d8e8fa");
    px(16, 4, "#ffffff");
    // 遠くの雪山と針葉樹（暗い藍青で屋根の白を引き立てる）
    for (let x = 3; x <= 20; x++) {
      const top = 11 + Math.round(Math.sin(x * 0.45 + 1.0));
      for (let y = top; y <= 14; y++) px(x, y, y === top ? "#6d8ec0" : "#3a5486");
    }
    px(4, 10, "#dcebfa"); px(4, 11, "#224654"); px(3, 12, "#182c3a"); px(4, 12, "#224654");
    px(19, 10, "#dcebfa"); px(19, 11, "#224654"); px(18, 12, "#182c3a"); px(19, 12, "#224654");
    // 手前の雪地面（村の家より下に配置）
    rect(3, 15, 18, 6, "#dcebfa");
    rect(3, 15, 18, 1, "#ffffff");
    rect(3, 19, 18, 2, "#b4d0ec");
    // 三軒の雪屋根の家々（夜空に三角屋根がくっきり映える）
    house(6, 16, 5, 4, "#74524c", "#422432", f);
    house(17, 16, 5, 4, "#6a4c48", "#3a2230", f);
    house(11, 19, 5, 4, "#8a5e50", "#4c262c", f);
    // 街灯の温かい灯り
    px(8, 18, "#222436");
    px(8, 17, Math.sin(a * 4) > 0 ? "#fffbe0" : "#ffd858");
    // 絶えず舞い落ちる大小の雪片
    for (let i = 0; i < 12; i++) {
      const sp = i % 3 === 0 ? 2 : 1;
      const u = ((f * sp + i * 4) % N) / N;
      const sx = 3 + ((i * 7 + Math.round(Math.sin(a + i) * 1.1) + 18) % 18);
      const sy = 3 + ((i * 5 + Math.floor(u * 18)) % 18);
      px(sx, sy, i % 2 === 0 ? "#ffffff" : "#cce2fa");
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
return bg_winter_village_8bit;
},
function(){
const bg_autumn_forest_8bit = (() => {
  // 紅葉の森　12fps・48コマ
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

  function canopy(cx, cy, rx, ry, ramp) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2;
        if (d > 1) continue;
        let col = ramp[2];
        if (dy === ry || (dy > 0 && d > 0.65)) col = ramp[0];
        else if (dy < 0 && dx < 1) col = ramp[3];
        else if (dy > 0) col = ramp[1];
        px(cx + dx, cy + dy, col);
      }
    }
  }

  const RED = ["#5c141c", "#982424", "#d84028", "#ff723c"];
  const ORG = ["#6c2410", "#b44c18", "#e88424", "#ffc244"];
  const GLD = ["#784c0c", "#be8418", "#f0bc28", "#ffea74"];

  function scene(f) {
    const a = f * TAU / N;
    // 澄んだ秋の空
    rect(3, 3, 18, 5, "#5c8ec8");
    rect(3, 8, 18, 4, "#94c2e8");
    rect(3, 12, 18, 3, "#f0d8a8");
    // 落ち葉の絨毯と森の小道
    rect(3, 15, 18, 6, "#d86024");
    const patches = [
      [4,16,"#ffc244"],[6,17,"#982424"],[8,15,"#d84028"],[5,19,"#ff723c"],
      [15,16,"#f0bc28"],[18,17,"#982424"],[16,18,"#ff723c"],[19,15,"#ffc244"]
    ];
    for (const [lx, ly, col] of patches) px(lx, ly, col);
    for (let y = 15; y <= 20; y++) {
      const hw = 1 + Math.floor((y - 15) * 0.65);
      for (let dx = -hw; dx <= hw; dx++) {
        px(11 + dx, y, Math.abs(dx) === hw ? "#6c4428" : y < 18 ? "#94623c" : "#c08854");
      }
    }
    px(10, 17, "#ffc244"); px(12, 18, "#ff723c"); px(11, 19, "#d84028");
    // 幹
    rect(5, 11, 2, 8, "#46261e"); px(5, 11, "#281614"); px(6, 13, "#6e3e2c");
    rect(17, 11, 2, 8, "#46261e"); px(18, 11, "#281614"); px(17, 13, "#6e3e2c");
    // 揺れる紅葉の木冠
    const sw = Math.sin(a) > 0.5 ? 1 : 0;
    canopy(10, 10, 3, 2, GLD);
    canopy(13, 10, 3, 2, RED);
    canopy(6 + sw, 7, 4, 4, RED);
    canopy(9 + sw, 5, 3, 2, ORG);
    canopy(17 + sw, 7, 4, 4, ORG);
    canopy(14 + sw, 5, 3, 2, GLD);
    // 足元の落ち葉だまり
    rect(4, 19, 3, 1, "#ff723c"); px(5, 18, "#ffc244");
    rect(16, 19, 3, 1, "#ffc244"); px(17, 18, "#d84028");
    // 風に舞い降りる色とりどりの紅葉
    const cols = ["#ff5c34", "#ffa828", "#ffe448", "#d82c28"];
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 6) % N) / N;
      const lx = 3 + ((i * 9 + 18 - Math.floor(u * 16) + Math.round(Math.sin(u * TAU * 2 + i))) % 18);
      const ly = 3 + ((i * 7 + Math.floor(u * 18)) % 18);
      px(lx, ly, cols[i % cols.length]);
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
return bg_autumn_forest_8bit;
},
function(){
const furn_wooden_desk_8bit = (() => {
  // 木の学習机　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#2e1a14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const open = Math.sin(a - 0.5) > 0.35 ? 1 : 0;
    // 奥の幕板と足元空間
    rect(6, 9, 7, 5, "#522c18");
    // 左パネル脚
    rect(4, 9, 2, 10, "#ad6e3a");
    rect(4, 9, 1, 10, "#ecc07e");
    rect(4, 18, 2, 1, "#522c18");
    // 中央の薄い引き出しと横桟
    rect(6, 9, 7, 2, "#ad6e3a");
    rect(6, 9, 7, 1, "#ecc07e");
    px(9, 10, "#ffea82");
    rect(6, 14, 7, 1, "#7e4b26");
    // 右側の三段引き出し本体
    rect(13, 9, 6, 10, "#7e4b26");
    rect(19, 8, 1, 10, "#522c18");
    // 三段の引き出し（最上段がわずかに開閉）
    const ys = [10 + open, 13, 16];
    if (open) {
      rect(14, 10, 5, 1, "#24120c");
      rect(15, 10, 3, 1, "#fff6e2");
    }
    for (let i = 0; i < 3; i++) {
      const y = ys[i];
      rect(14, y, 4, 2, i === 0 && open ? "#ecc07e" : "#d29654");
      rect(14, y, 4, 1, i === 0 && open ? "#fbe0aa" : "#ecc07e");
      rect(14, y + 2, 4, 1, "#522c18");
      px(16, y, "#ffea82");
    }
    // 木目の天板（3/4遠近）
    rect(4, 5, 16, 2, "#d29654");
    rect(3, 7, 18, 2, "#ecc07e");
    rect(3, 7, 18, 1, "#fbe0aa");
    rect(3, 8, 18, 1, "#7e4b26");
    // 木目筋
    rect(6, 6, 4, 1, "#ad6e3a");
    rect(13, 6, 4, 1, "#ad6e3a");
    // 天板をすべる艶光
    const sx = 3 + Math.floor((f * 22 / N) - 2);
    if (sx >= 4 && sx <= 19) {
      dot(sx, 5, "#fff6dc");
      dot(sx - 1, 6, "#fff6dc");
      dot(sx - 1, 7, "#ffffff");
    }
    // 小さな艶きらめき
    if (f % 24 < 4) dot(7, 7, "#ffffff");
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
return furn_wooden_desk_8bit;
},
function(){
const furn_office_chair_8bit = (() => {
  // オフィスチェア　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#191a28";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const sw = Math.round(Math.sin(a) * 0.85);
    const sheenY = 4 + Math.floor((f * 10 / N) % 8);
    // 五本脚ベースとキャスター
    line(11, 18, 6, 19, "#3c4256");
    line(12, 18, 17, 19, "#3c4256");
    rect(11, 17, 2, 2, "#58607a");
    px(5, 20, "#282c3c"); px(5, 19, "#58607a");
    px(11, 20, "#282c3c");
    px(18, 20, "#282c3c"); px(18, 19, "#58607a");
    px(8, 19, "#3c4256"); px(15, 19, "#3c4256");
    // クローム昇降支柱とレバー
    rect(11, 14, 2, 3, "#c8d4ea");
    px(11, 14, "#f4f8ff"); px(11, 15, "#eef4fc");
    px(13, 15, "#7e88a6"); px(14, 15, "#3c4256");
    // 黒いメッシュ背もたれ（揺れ回転付き）
    rect(8 + sw, 3, 8, 8, "#282c3c");
    rect(9 + sw, 3, 6, 1, "#7e88a6");
    for (let y = 4; y <= 9; y++) {
      for (let x = 9 + sw; x <= 14 + sw; x++) {
        const chk = (x + y) % 2 === 0;
        const sh = y === sheenY && x < 14 + sw;
        px(x, y, sh && chk ? "#8a94b4" : chk ? "#3c4256" : "#161822");
      }
    }
    rect(8 + sw, 9, 8, 1, "#58607a");
    // T字アームレスト
    px(6 + sw, 11, "#282c3c"); px(6 + sw, 10, "#282c3c");
    rect(5 + sw, 9, 3, 1, "#7e88a6");
    px(17 + sw, 11, "#282c3c"); px(17 + sw, 10, "#282c3c");
    rect(16 + sw, 9, 3, 1, "#7e88a6");
    // 座面クッション
    rect(6 + sw, 11, 12, 3, "#282c3c");
    rect(7 + sw, 11, 10, 1, "#747e9e");
    rect(6 + sw, 13, 12, 1, "#181a24");
    // クローム柱のきらめき
    if (f % 24 < 4) dot(11, 15, "#ffffff");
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
return furn_office_chair_8bit;
},
function(){
const furn_folding_table_8bit = (() => {
  // 折りたたみテーブル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#2d1d16";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const hingeLit = Math.sin(a * 2) > 0.35;
    // 奥の白い金属脚と横桟（内側寄りでスッキリ分離）
    rect(7, 12, 1, 4, "#9aa6bc");
    rect(16, 12, 1, 4, "#9aa6bc");
    rect(8, 13, 8, 1, "#8a96ac");
    px(7, 16, "#262834"); px(16, 16, "#262834");
    // 手前の白い折りたたみ金属脚（隙間なし・まっすぐ細身）
    rect(4, 12, 2, 6, "#d8e2f0");
    rect(4, 12, 1, 6, "#f8fbff");
    rect(18, 12, 2, 6, "#d8e2f0");
    rect(18, 12, 1, 6, "#f8fbff");
    // 黒いゴムキャップ
    rect(4, 18, 2, 1, "#262834");
    rect(18, 18, 2, 1, "#262834");
    // 折りたたみ金具ヒンジ
    px(6, 12, hingeLit ? "#ffffff" : "#707890");
    px(17, 12, hingeLit ? "#ffffff" : "#707890");
    // 明るい木目天板（角丸の遠近）
    rect(5, 6, 14, 1, "#f6d89e");
    rect(4, 7, 16, 1, "#e8ba78");
    rect(3, 8, 18, 2, "#ca9254");
    // 木目筋
    rect(6, 7, 5, 1, "#ca9254");
    rect(12, 8, 5, 1, "#9e6836");
    rect(5, 9, 4, 1, "#9e6836");
    // 厚みと明るい面取り縁
    rect(3, 10, 18, 1, "#fff0c8");
    rect(3, 11, 18, 1, "#6e4422");
    // 天板を滑る艶光
    const sx = 3 + Math.floor((f * 24 / N) - 3);
    for (let j = 0; j < 4; j++) {
      const tx = sx + (3 - j);
      if (tx >= 5 && tx <= 18) dot(tx, 7 + j, j === 3 ? "#ffffff" : "#fff4d0");
    }
    const u = (f + 8) % 48;
    if (u < 6) dot(8, 10, "#ffffff");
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
return furn_folding_table_8bit;
},
function(){
const furn_green_sofa_8bit = (() => {
  // 緑のソファ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#14241e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const cyc = f % 24;
    let hop = 0, sq = 0;
    if (cyc < 10) {
      hop = -Math.round(Math.sin(cyc / 10 * Math.PI) * 2.2);
    } else if (cyc < 16) {
      sq = 1;
    }
    const dip = cyc >= 10 && cyc < 14 ? 1 : 0;
    // 木の脚
    rect(5, 18, 2, 2, "#5c3420"); px(5, 18, "#8c5432");
    rect(17, 18, 2, 2, "#5c3420"); px(17, 18, "#8c5432");
    // ふっくら背もたれ
    rect(5, 6, 14, 1, "#6cc482");
    rect(4, 7, 16, 5, "#2c744c");
    rect(5, 7, 14, 1, "#a2e2a8");
    // 中央縫い目と柔らかいタフト陰
    rect(11, 7, 1, 5, "#1d4e36");
    px(7, 8, "#1d4e36"); px(15, 8, "#1d4e36");
    // 座面クッション（左側はクッション着地時に少し沈む）
    rect(5, 12 + dip, 6, 3 - dip, "#449c62");
    rect(5, 12 + dip, 6, 1, "#a2e2a8");
    rect(12, 12, 7, 3, "#449c62");
    rect(12, 12, 7, 1, "#a2e2a8");
    // 下部スカート枠
    rect(5, 15, 14, 3, "#1d4e36");
    rect(5, 17, 14, 1, "#123024");
    // 丸い両肘掛け
    rect(3, 10, 2, 8, "#2c744c");
    px(3, 10, "#a2e2a8"); px(4, 10, "#6cc482");
    rect(19, 10, 2, 8, "#2c744c");
    px(19, 10, "#6cc482"); px(20, 10, "#449c62");
    // 背もたれの艶光
    const gx = 5 + Math.floor(f * 14 / N);
    if (gx >= 5 && gx <= 18) dot(gx, 7, "#c2f4c4");
    // 黄色い丸クッション（座面の上でぽふんと跳ねる）
    const cx = 8, cy = 11 + hop;
    const w = sq ? 6 : 4;
    const x0 = cx - Math.floor(w / 2);
    rect(x0, cy, w, 2, "#ffe064");
    rect(x0 + 1, cy - 1, w - 2, 1, "#fff6ae");
    rect(x0 + 1, cy + 2, w - 2, 1, "#f0ba2c");
    px(cx, cy + 1, "#c88818");
    if (cyc >= 4 && cyc <= 6) {
      dot(x0 - 1, cy - 1, "#fff8c4");
      dot(x0 + w, cy - 1, "#fff8c4");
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
return furn_green_sofa_8bit;
},
function(){
const furn_single_bed_8bit = (() => {
  // シングルベッド　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const puff = Math.sin(a) > 0.35 ? 1 : 0;
    // 木枠ヘッドボード
    rect(5, 4, 14, 6, "#ab6e38");
    rect(5, 4, 14, 1, "#f2ca86");
    rect(5, 4, 1, 6, "#d89e5a");
    rect(18, 4, 1, 6, "#784624");
    for (let x = 8; x <= 15; x += 3) rect(x, 6, 1, 3, "#784624");
    // 白いシーツとふわふわ枕
    rect(4, 9, 16, 4, "#ecf4fc");
    rect(6, 7, 12, 3, "#ffffff");
    rect(6, 9, 12, 1, "#c8d4ec");
    rect(9, 8, 6, 1, "#dce8f6");
    // ふっくら穏やかに揺れる水色の掛け布団
    const topY = 11 - puff;
    rect(4, topY + 1, 16, 6 + puff, "#327ecc");
    rect(3, topY + 3, 18, 4 + puff, "#60b0f2");
    rect(4, topY + 2, 16, 1, "#d4f0ff");
    rect(4, topY, 16, 2, "#ffffff");
    rect(4, topY + 1, 16, 1, "#c8d4ec");
    // キルティングの陰と穏やかに流れる艶波
    rect(7, topY + 4, 1, 3, "#1c4e92");
    rect(16, topY + 4, 1, 3, "#1c4e92");
    const wx = 4 + Math.floor((f * 16 / N));
    for (let k = 0; k < 4; k++) {
      const tx = 4 + ((wx + k) % 16);
      px(tx, topY + 3 + (k % 2), k < 2 ? "#d4f0ff" : "#9ad8ff");
    }
    // 木枠フットボードと脚
    rect(3, 17, 18, 2, "#ab6e38");
    rect(3, 17, 18, 1, "#f2ca86");
    rect(3, 16, 2, 4, "#784624"); px(3, 16, "#d89e5a");
    rect(19, 16, 2, 4, "#784624"); px(19, 16, "#d89e5a");
    // 掛け布団の上の小さなきらめき
    if (f % 24 < 5) dot(14, topY + 3, "#ffffff");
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
return furn_single_bed_8bit;
},
function(){
const furn_dining_table_8bit = (() => {
  // ダイニングテーブル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#2d1a14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const sway = Math.round(Math.sin(a) * 0.85);
    // 奥の脚（陰色）
    rect(6, 14, 1, 5, "#4a2816");
    rect(17, 14, 1, 5, "#4a2816");
    // 幕板
    rect(5, 13, 14, 2, "#784422");
    // 手前の木製脚
    rect(4, 14, 2, 6, "#a86634"); rect(4, 14, 1, 6, "#eab874");
    rect(18, 14, 2, 6, "#a86634"); rect(18, 14, 1, 6, "#eab874");
    // 温かな木製の天板（3/4遠近）
    rect(5, 9, 14, 1, "#eab874");
    rect(4, 10, 16, 1, "#d29250");
    rect(3, 11, 18, 2, "#d29250");
    rect(3, 12, 18, 1, "#fae0aa");
    rect(3, 13, 18, 1, "#784422");
    // 木目
    rect(5, 11, 4, 1, "#a86634");
    rect(14, 11, 4, 1, "#a86634");
    // 天板をすべる温かな木艶
    const sh = 3 + Math.floor(f * 20 / N);
    if (sh >= 4 && sh <= 18) {
      dot(sh, 10, "#fff4d4");
      dot(sh - 1, 11, "#fff4d4");
    }
    // 小さな花瓶
    rect(10, 9, 4, 2, "#e2ecfa");
    px(10, 9, "#ffffff"); px(13, 10, "#b4c4dc");
    rect(10, 10, 4, 1, "#58a0e0");
    rect(11, 8, 2, 1, "#b4c4dc");
    // 揺れる茎と双葉
    px(11 + sway, 7, "#348a40");
    px(10 + sway, 7, "#68c250");
    px(12 + sway, 7, "#68c250");
    // 一輪の黄色い花（ふっくら丸い花弁）
    const fx = 11 + sway;
    rect(fx - 1, 4, 3, 3, "#ffcf34");
    px(fx, 3, "#fff490");
    px(fx - 1, 4, "#fff490");
    px(fx + 1, 6, "#e4a418");
    px(fx, 5, "#7c3c10");
    // 花粉の小さな光粒
    const u = (f + 10) % 48;
    if (u < 8) dot(fx + 2, 4 - Math.floor(u / 4), "#fff8c4");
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
return furn_dining_table_8bit;
},
function(){
const furn_side_chest_8bit = (() => {
  // サイドチェスト　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1812";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const glowY = 10 + Math.floor((f * 10 / N) % 10);
    const ring = f % 24 >= 12 && f % 24 < 18;
    const wig = ring ? (f % 2 === 0 ? -1 : 1) : 0;
    // 短い木脚
    rect(7, 19, 2, 2, "#784220");
    rect(15, 19, 2, 2, "#784220");
    // 本体と右側面
    rect(6, 10, 11, 9, "#784220");
    rect(17, 9, 1, 10, "#4a2614");
    // 三段引き出し（木肌が温かく光る）
    for (let r = 0; r < 3; r++) {
      const dy = 10 + r * 3;
      const lit = Math.abs(dy - glowY) <= 1;
      rect(7, dy, 9, 2, lit ? "#f0c27a" : "#d69650");
      rect(7, dy, 9, 1, lit ? "#fce2ac" : "#f0c27a");
      rect(7, dy + 2, 9, 1, "#4a2614");
      px(11, dy, "#fff2a0"); px(11, dy + 1, "#b87a1c");
    }
    // 天板
    rect(6, 8, 12, 1, "#f0c27a");
    rect(5, 9, 13, 1, "#fce2ac");
    // 上に乗る白いツインベル目覚まし時計
    const cx = 11 + wig;
    // 小さな真鍮の足
    px(cx - 2, 8, "#6a3c0c"); px(cx + 2, 8, "#6a3c0c");
    // 左右の丸い真鍮ベル（耳らしく可愛く丸める）
    rect(cx - 3, 3, 2, 1, "#fff2a0"); px(cx - 3, 4, "#ecc03a"); px(cx - 2, 4, "#b87a1c");
    rect(cx + 2, 3, 2, 1, "#ecc03a"); px(cx + 2, 4, "#b87a1c"); px(cx + 3, 4, "#6a3c0c");
    // 中央ハンマー
    px(cx, 3, "#b87a1c");
    // 紺枠に包まれた丸い白い時計文字盤
    rect(cx - 2, 4, 5, 4, "#4a526e");
    rect(cx - 1, 4, 3, 1, "#eef4fc");
    rect(cx - 1, 5, 3, 2, "#fffef8");
    px(cx - 2, 5, "#eef4fc"); px(cx + 2, 5, "#c4d0e6");
    px(cx - 2, 6, "#eef4fc"); px(cx + 2, 6, "#c4d0e6");
    // はっきり読めるL字の針（12時と3時）
    px(cx, 5, "#251728");
    px(cx, 6, "#251728");
    px(cx + 1, 6, "#c83232");
    if (ring) {
      dot(cx - 4, 4, "#ffe896");
      dot(cx + 4, 4, "#ffe896");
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
return furn_side_chest_8bit;
},
function(){
const furn_wooden_wardrobe_8bit = (() => {
  // 木のクローゼット　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251412";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 脚と台座
    rect(6, 19, 2, 2, "#562a1a");
    rect(15, 19, 2, 2, "#562a1a");
    rect(5, 18, 13, 1, "#824226");
    // 右側面（3D奥行き）
    rect(18, 4, 1, 15, "#321812");
    rect(19, 4, 1, 14, "#562a1a");
    // 本体と観音開きの扉
    rect(5, 5, 13, 13, "#824226");
    // 左扉と右扉の装飾パネル
    for (const dx of [6, 12]) {
      rect(dx, 6, 5, 11, "#ae6034");
      rect(dx + 1, 7, 3, 6, "#824226");
      rect(dx + 1, 14, 3, 2, "#824226");
      rect(dx, 6, 5, 1, "#d68a50");
      rect(dx, 16, 5, 1, "#562a1a");
    }
    // 中央の合わせ目
    rect(11, 5, 1, 13, "#321812");
    // 上部のクラウン飾り縁
    rect(4, 3, 16, 1, "#f0b878");
    rect(4, 4, 15, 1, "#ae6034");
    // 扉を斜めに流れる艶光
    const sh = -4 + Math.floor(f * 28 / N);
    for (let y = 6; y <= 16; y++) {
      const x = sh - Math.floor((y - 6) * 0.45);
      if (x >= 6 && x <= 16 && x !== 11) {
        px(x, y, y % 2 === 0 ? "#f0b878" : "#d68a50");
      }
    }
    // 真鍮の丸い取っ手2つ
    px(10, 11, "#ecc03a"); px(10, 12, "#b87a1c");
    px(12, 11, "#ecc03a"); px(12, 12, "#b87a1c");
    // 取っ手の交互きらめき
    const u1 = (f + 4) % 48;
    const u2 = (f + 28) % 48;
    if (u1 < 5) dot(10, 11, "#fff49c");
    if (u2 < 5) dot(12, 11, "#fff49c");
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
return furn_wooden_wardrobe_8bit;
}
]);
