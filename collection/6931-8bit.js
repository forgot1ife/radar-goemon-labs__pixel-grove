window.pixelBatch("6931-8bit",[
function(){
const cargo_bike_front_box_8bit = (() => {
  // 前荷台に花を積むカーゴ自転車 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const GR = ["#103324", "#1b543b", "#2d7d56", "#50ad78", "#8cd9a4"];
  const WD = ["#4a2614", "#784122", "#a86434", "#d69254", "#f2be7e"];
  const TI = ["#181421", "#2d273b", "#4c4663"];
  const MT = ["#5a687d", "#8fa1b8", "#c9d9eb", "#fffefd"];
  const LT = ["#4a2415", "#7d3e20", "#b56132"];
  const LF = ["#1b4d2a", "#2e7d3f", "#58b056", "#9ae07c"];
  const FR = ["#8c1c32", "#db3b4f", "#ff808a"];
  const FY = ["#b57210", "#f5be2c", "#fff29c"];
  const FP = ["#57247a", "#9c4dc4", "#dfa8ff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function wheel(cx, cy, spin) {
    // タイヤの外輪
    const pts = [
      [-1, -2], [0, -2], [1, -2],
      [-2, -1], [2, -1],
      [-2, 0], [2, 0],
      [-2, 1], [2, 1],
      [-1, 2], [0, 2], [1, 2]
    ];
    pts.forEach(([dx, dy]) => px(cx + dx, cy + dy, dy < 0 ? TI[2] : TI[1]));
    // 4角度でくるくる回るスポークとハブ
    const spoke = [
      [[0, -1], [0, 1]],
      [[1, -1], [-1, 1]],
      [[-1, 0], [1, 0]],
      [[-1, -1], [1, 1]]
    ][spin % 4];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        px(cx + dx, cy + dy, TI[0]);
      }
    }
    spoke.forEach(([dx, dy]) => px(cx + dx, cy + dy, MT[2]));
    px(cx, cy, MT[3]);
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
    const bob = Math.sin(a * 4) > 0.65 ? -1 : 0;
    const spin = Math.floor(f / 3) % 4;
    const sway = Math.round(Math.sin(a * 2) * 0.7);
    const ped = [[-1, 0], [0, 1], [1, 0], [0, -1]][spin];

    // くるくる回る前後輪
    wheel(7, 17, spin);
    wheel(17, 17, spin);

    // 濃い緑のフレーム
    const by = bob;
    rect(8, 15 + by, 6, 1, GR[2]);
    rect(9, 14 + by, 4, 1, GR[3]);
    px(10, 13 + by, GR[2]); px(11, 12 + by, GR[2]); px(12, 11 + by, GR[3]);
    // 後輪ステー・シートポスト
    px(14, 14 + by, GR[2]); px(15, 13 + by, GR[3]); px(16, 14 + by, GR[2]); px(17, 15 + by, GR[1]);
    px(15, 12 + by, GR[2]); px(15, 11 + by, GR[3]);
    px(14, 16 + by, GR[1]); px(15, 16 + by, GR[1]);
    // ハンドルバー
    px(11, 10 + by, MT[2]); px(12, 10 + by, MT[3]); px(13, 10 + by, LT[2]);
    // サドル（革茶）
    rect(14, 10 + by, 4, 1, LT[2]);
    px(14, 9 + by, LT[2]); px(15, 9 + by, LT[1]); px(17, 10 + by, LT[0]);
    // 回転するペダルクランク
    px(12, 16 + by, MT[3]);
    px(12 + ped[0], 16 + by + ped[1], MT[1]);
    // 前泥除け
    px(5, 14 + by, GR[1]); px(6, 14 + by, GR[2]); px(8, 14 + by, GR[1]);
    // 後泥除け
    px(16, 14 + by, GR[2]); px(18, 14 + by, GR[2]); px(19, 15 + by, GR[1]);

    // 大きな木製前荷台
    rect(4, 10 + by, 7, 5, WD[2]);
    rect(4, 10 + by, 7, 1, WD[4]);
    rect(4, 12 + by, 7, 1, WD[1]);
    rect(4, 14 + by, 7, 1, WD[0]);
    px(4, 11 + by, WD[3]); px(10, 11 + by, WD[1]); px(10, 13 + by, WD[0]);
    // 縦の補強桟
    px(6, 11 + by, WD[3]); px(8, 11 + by, WD[1]); px(6, 13 + by, WD[1]);

    // 木箱から覗く鮮やかな花束（ゆらゆら揺れる）
    const fy = by;
    // 葉
    px(4, 9 + fy, LF[2]); px(5, 9 + fy, LF[3]); px(6, 9 + fy, LF[2]);
    px(7, 9 + fy, LF[3]); px(8, 9 + fy, LF[2]); px(9, 9 + fy, LF[1]); px(10, 9 + fy, LF[2]);
    px(5, 8 + fy, LF[2]); px(8, 8 + fy, LF[3]);
    // 赤い花
    px(4, 7 + fy, FR[2]); px(5, 7 + fy, FR[1]); px(4, 8 + fy, FR[1]);
    // 黄色い花
    px(7 + (sway > 0 ? 1 : 0), 7 + fy, FY[2]); px(7, 8 + fy, FY[1]); px(6, 7 + fy, FY[1]);
    // 紫の花
    px(9, 5 + fy, FP[2]); px(8, 6 + fy, FP[1]); px(9, 6 + fy, FP[2]); px(9, 7 + fy, FP[1]);
    // 中央の花頭ハイライト
    px(6 + (sway < 0 ? -1 : 0), 6 + fy, FR[2]); px(5, 6 + fy, FY[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return cargo_bike_front_box_8bit;
},
function(){
const drop_leaf_bistro_table_8bit = (() => {
  // 天板が畳める小さな折り畳み机 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const W = ["#4a2210", "#753818", "#a85a26", "#d4843a", "#f2b462", "#ffe09e"];
  const B = ["#6e4110", "#b8791c", "#f2c14e", "#fff2a8"];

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
    const fold = (Math.sin(a) + 1) * 0.5; // 0=水平に開く, 1=ぱたんと垂れる
    const dropPx = Math.round(fold * 3.0);
    const wingW = Math.round(6 - fold * 1.6);
    const sheen = (f / N) * 22;

    // 脚（短い中央支柱と広がった三本脚）
    for (let y = 11; y <= 15; y++) {
      px(11, y, W[3]);
      px(12, y, W[2]);
      if (y === 11) { px(10, y, W[0]); px(11, y, W[1]); px(12, y, W[1]); px(13, y, W[0]); }
    }
    // 左右の曲線脚
    for (let i = 0; i <= 4; i++) {
      px(10 - i, 15 + i, i === 4 ? W[1] : W[3]);
      px(11 - i, 15 + i, W[2]);
      px(13 + i, 15 + i, i === 4 ? W[0] : W[2]);
      px(12 + i, 15 + i, W[1]);
    }
    px(11, 16, W[1]); px(12, 16, W[0]);

    // 広い横長楕円テーブルの中央固定天板（x:9..14, y:4..10）
    for (let y = 4; y <= 10; y++) {
      for (let x = 9; x <= 14; x++) {
        let col = W[3];
        if (y === 4) col = W[5];
        else if (y === 5) col = W[4];
        else if (y === 10) col = W[0];
        else if (y === 9) col = W[1];
        else if (x === 11 || x === 12) col = W[4];
        // 左右の蝶番の継ぎ目を濃い線でくっきり描く
        if (x === 9 || x === 14) col = W[1];
        if (y >= 5 && y <= 8 && Math.abs((x + y * 0.4) - sheen) < 1.2) col = W[5];
        px(x, y, col);
      }
    }

    // 左右の折りたたみ羽根板（平たく広く、折りたたみ時はぱたんと垂れる）
    for (let dx = 1; dx <= wingW; dx++) {
      const t = dx / Math.max(1, wingW);
      const yShift = Math.round(t * dropPx);
      const halfH = Math.max(1, Math.round(Math.sqrt(Math.max(0.1, 1 - t * t * 0.78)) * 3.0));
      for (let dy = -halfH; dy <= halfH; dy++) {
        const y = 7 + dy + yShift;
        let colL = W[3], colR = W[3];
        if (dy === -halfH) { colL = W[5]; colR = W[4]; }
        else if (dy === halfH) { colL = W[0]; colR = W[0]; }
        else if (dy === halfH - 1) { colL = W[1]; colR = W[1]; }
        else if (dx === 2 || dx === 4) { colL = W[2]; colR = W[2]; }
        else { colL = W[4]; colR = W[3]; }
        if (Math.abs(((9 - dx) + y * 0.4) - sheen) < 1.2 && dy < 1) colL = W[5];
        if (Math.abs(((14 + dx) + y * 0.4) - sheen) < 1.2 && dy < 1) colR = W[5];
        px(9 - dx, y, colL);
        px(14 + dx, y, colR);
      }
    }

    // くっきり光る真鍮の蝶番金具
    const hinges = [[9, 6], [9, 8], [14, 6], [14, 8]];
    hinges.forEach(([hx, hy]) => {
      px(hx, hy, B[3]);
      px(hx, hy + 1, B[1]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return drop_leaf_bistro_table_8bit;
},
function(){
const wooden_cribbage_board_8bit = (() => {
  // 木製クリベッジの点挿し盤 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const W = ["#2b1615", "#4a2820", "#6e3e2d", "#94593f", "#bd805a", "#e0a980"];
  const IN = ["#8a5814", "#cc8f24", "#f7cc58", "#fff3b0"];
  const HL = "#170d12";
  const RP = ["#6e1022", "#bf2233", "#f55858", "#ffc4be"];
  const BP = ["#122a66", "#2354ba", "#529bff", "#c9e8ff"];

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

  function insideOval(x, y, cx, cy, ang, rx, ry) {
    const dx = x - cx, dy = y - cy;
    const u = dx * Math.cos(ang) + dy * Math.sin(ang);
    const v = -dx * Math.sin(ang) + dy * Math.cos(ang);
    return (u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1;
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const ang = 0.62;
    const cx = 11.5, cy = 11.5;

    // 木の厚み（側面）
    for (let dy = 3; dy >= 1; dy--) {
      for (let y = 4; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          if (insideOval(x, y - dy, cx, cy - 0.5, ang, 8.2, 4.9)) {
            let col = W[1];
            if (x < 9) col = dy === 3 ? W[0] : W[2];
            else if (dy === 3) col = W[0];
            px(x, y, col);
          }
        }
      }
    }

    // 盤面トップ（明るいウォールナット面で穴とピンを際立たせる）
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (insideOval(x, y, cx, cy - 0.5, ang, 8.2, 4.9)) {
          const d = (x - 8) + (y - 7);
          let col = W[4];
          if (d < 1) col = W[5];
          else if (d > 10) col = W[3];
          if (x <= 7 && y <= 8 && !insideOval(x - 1, y - 1, cx, cy - 0.5, ang, 8.2, 4.9)) col = W[5];
          px(x, y, col);
        }
      }
    }

    // 中央の真鍮インレイ装飾ライン（明るく鮮明）
    const sh = (f / N) * 10;
    for (let i = -3; i <= 3; i++) {
      const lx = Math.round(cx + i * 0.9);
      const ly = Math.round(cy - 0.5 + i * 0.65);
      const bright = Math.abs((i + 4) - sh) < 1.3;
      px(lx, ly, bright ? IN[3] : IN[2]);
    }

    // カーブして並ぶ得点穴
    const holesA = [[6, 9], [8, 10], [10, 12], [12, 13], [14, 15], [16, 15]];
    const holesB = [[8, 7], [10, 8], [12, 9], [14, 11], [16, 12], [17, 14]];
    [...holesA, ...holesB].forEach(([hx, hy]) => px(hx, hy, HL));

    // 高コントラストな赤青の点挿しピン
    const drawPeg = (x, y, pal) => {
      px(x, y, HL);
      px(x, y - 1, pal[1]);
      px(x, y - 2, pal[2]);
      px(x, y - 3, pal[3]);
      px(x + 1, y - 3, pal[2]);
      px(x + 1, y - 2, pal[1]);
    };
    drawPeg(15, 11, BP);
    drawPeg(17, 12, BP);

    // 次の穴へぴょこんと差し替わる赤いピン
    const t = (f % 24) / 24;
    const hop = t < 0.55 ? Math.sin((t / 0.55) * Math.PI) : 0;
    const move = t < 0.55 ? t / 0.55 : 1;
    const rx = Math.round(11 + move * 2);
    const ry = Math.round(9 + move * 2 - hop * 2.6);
    const swap = f >= 24;
    if (!swap) {
      drawPeg(rx, ry, RP);
    } else {
      drawPeg(Math.round(13 - move * 2), Math.round(11 - move * 2 - hop * 2.6), RP);
    }
    // 手前の赤い先頭ピン
    drawPeg(8, 12, RP);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_cribbage_board_8bit;
},
function(){
const lavender_iced_lemonade_8bit = (() => {
  // 紫に輝くラベンダーレモネード 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const GL = ["#517299", "#87b0d6", "#c4e0f7", "#ebf6ff", "#fffefd"];
  const PU = ["#4a1e78", "#793ab0", "#ab66e0", "#d4a1fa", "#f2dcff"];
  const LM = ["#c78822", "#f0be42", "#ffe57a", "#fff6bd"];
  const LR = ["#a87010", "#e6b01c", "#ffe042"];
  const LV = ["#4b2273", "#7d40b0", "#b373e3", "#e3beff"];
  const ST = ["#1d4a30", "#327a46", "#5ead60"];
  const SW = ["#8c244f", "#d9487d", "#ff99bb"];
  const IC = ["#9ac7ed", "#cde8ff", "#f2faff", "#fffefd"];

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
    const bob1 = Math.round(Math.sin(a) * 0.7);
    const bob2 = Math.round(Math.sin(a + Math.PI) * 0.7);

    // 曲がったピンク縞ストロー（左上）
    px(5, 4, SW[2]); px(6, 3, SW[1]); px(7, 3, GL[4]);
    px(8, 4, SW[1]); px(8, 5, GL[4]); px(9, 6, SW[1]); px(9, 7, SW[2]); px(10, 8, GL[4]);

    // 添えた紫のラベンダー花穂（右上）
    px(13, 8, ST[1]); px(14, 7, ST[2]); px(15, 6, ST[1]);
    px(14, 5, LV[1]); px(15, 5, LV[2]); px(16, 4, LV[3]);
    px(15, 4, LV[1]); px(16, 5, LV[1]); px(17, 3, LV[2]);
    px(14, 6, LV[0]);

    // 縁のレモンスライス（右）
    px(17, 7, LR[2]); px(18, 7, LR[1]);
    px(18, 8, LR[2]); px(19, 8, LR[1]);
    px(18, 9, LM[3]); px(19, 9, LR[1]);
    px(17, 10, LM[2]); px(18, 10, LR[0]);
    px(17, 8, LM[2]); px(17, 9, LM[3]);

    // 丸い透明グラス本体（y=8..20）
    for (let y = 8; y <= 20; y++) {
      const t = (y - 8) / 12;
      const hw = Math.round(4.6 + Math.sin(t * Math.PI * 0.88) * 2.1);
      const x0 = 11 - hw, x1 = 12 + hw;
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1;
        let col;
        if (y === 8) col = x % 2 === 0 ? GL[4] : GL[3];
        else if (y === 20) col = x > 13 ? GL[0] : GL[1];
        else if (y === 19) col = edge ? GL[1] : GL[2];
        else if (edge) col = x === x0 ? GL[3] : GL[1];
        else if (y <= 10) col = GL[3];
        else if (y <= 15) {
          // 澄んだ薄紫ラベンダー層
          col = x < 9 ? PU[3] : x > 14 ? PU[1] : PU[2];
          if (y === 11) col = x % 2 === 0 ? PU[4] : PU[3];
        } else if (y === 16) {
          // グラデーション境目
          col = (x % 2 === 0) ? PU[3] : LM[2];
        } else {
          // 底のレモネード黄金層
          col = x < 10 ? LM[3] : x > 14 ? LM[0] : LM[1];
          if (y === 17) col = LM[2];
        }
        px(x, y, col);
      }
    }

    // 浮く角氷（上下に小さく揺れる）
    const iceCube = (ix, iy) => {
      px(ix, iy, IC[3]); px(ix + 1, iy, IC[2]);
      px(ix, iy + 1, IC[2]); px(ix + 1, iy + 1, IC[0]);
      px(ix + 2, iy + 1, IC[1]);
    };
    iceCube(8, 12 + bob1);
    iceCube(13, 13 + bob2);

    // 立ち昇る細かな気泡
    const bubs = [
      [10, 17, 0], [12, 16, 16], [15, 17, 32]
    ];
    bubs.forEach(([bx, by, off]) => {
      const p = ((f + off) % 48) / 48;
      const y = Math.round(by - p * 6);
      if (y >= 11 && y <= 17) px(bx, y, GL[4]);
    });

    // グラス表面の縦ハイライト
    px(7, 11, GL[4]); px(7, 12, GL[4]); px(7, 13, GL[3]);
    px(8, 15, GL[4]);
    // 縁の小さな光り
    if (Math.sin(a * 2) > 0.3) px(11, 8, GL[4]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return lavender_iced_lemonade_8bit;
},
function(){
const coastal_salt_terraces_8bit = (() => {
  // 海辺に広がる白い塩田の朝景 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const SK = ["#4f7bbd", "#78a4db", "#abc6e8", "#f0c9b8", "#ffe0b2", "#fff4c9"];
  const SE = ["#153a6b", "#1e5694", "#2f7ab8", "#5da8d9", "#ffe8b5"];
  const SU = ["#ffb85c", "#ffe28a", "#fffce0"];
  const CL = ["#f2d8d5", "#ffefe6", "#fffafd"];
  const SA = ["#8aa4bf", "#bfd1e3", "#e6eff7", "#fffefd"];
  const BN = ["#593b27", "#875c3c", "#b8875b", "#dec094"];
  const WD = ["#402315", "#693b22", "#965934"];
  const SL = ["#b0b9cc", "#dce4f0", "#fffefd"];
  const HL = ["#355c6e", "#4e808a", "#78aba3"];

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

  function inFrame(x, y) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return false;
    const cx = x <= 4 && y <= 4 && (x + y <= 6);
    const cx2 = x >= 19 && y <= 4 && (x - y >= 17);
    const cx3 = x <= 4 && y >= 19 && (y - x >= 17);
    const cx4 = x >= 19 && y >= 19 && (x + y >= 41);
    return !(cx || cx2 || cx3 || cx4);
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    // 角丸の風景フレーム
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inFrame(x, y)) continue;
        let col = SK[1];
        if (y <= 8) {
          // 朝の空グラデーション
          col = y <= 4 ? SK[1] : y === 5 ? SK[2] : y === 6 ? SK[3] : y === 7 ? SK[4] : SK[5];
          // 朝雲
          if (y === 5 && x >= 13 && x <= 17) col = CL[2];
          if (y === 6 && x >= 14 && x <= 18) col = CL[1];
          // 朝日
          const sd = Math.hypot(x - 8, y - 8);
          if (sd <= 1.8) col = SU[2];
          else if (sd <= 2.9) col = SU[1];
          else if (sd <= 3.7 && y >= 6) col = SU[0];
        } else if (y <= 12) {
          // 青い海と遠くの岬
          col = y === 9 ? SE[1] : y === 10 ? SE[2] : y === 11 ? SE[2] : SE[3];
          if (x >= 13 && (y === 9 || (y === 10 && x >= 15))) col = y === 9 ? HL[1] : HL[0];
          // 海面の朝日反射
          if (x >= 6 && x <= 10 && ((x + y + Math.floor(f / 6)) % 2 === 0)) col = SE[4];
          if (x === 8 && y === 9) col = SU[2];
        } else {
          // 幾何学模様に並ぶ真っ白な塩田
          const tilt = (y - 12) * 0.5;
          const u = ((x + tilt) % 5 + 5) % 5;
          const bundH = (y === 13 || y === 16 || y === 19);
          const bundV = u < 1.05;
          if (bundH || bundV) {
            col = bundH && y === 13 ? BN[3] : bundV ? BN[2] : BN[1];
          } else {
            // 塩田の水面と朝日のきらめき
            const shimmer = Math.sin(a * 2 + x * 0.9 + y * 1.1) > 0.62;
            col = shimmer ? SA[3] : y < 16 ? SA[2] : (x < 10 ? SA[2] : SA[1]);
            if (y === 14 && x >= 5 && x <= 8 && Math.sin(a * 2 + x) > 0) col = SU[2];
          }
        }
        // フレームの薄い白内縁（左上）
        if (y === 3 || x === 3) col = y <= 8 ? CL[2] : SA[3];
        px(x, y, col);
      }
    }

    // 小さな木製風車（右中景・くっきりした4枚羽根）
    const wx = 15, wy = 10;
    px(wx, wy + 1, WD[0]); px(wx, wy + 2, WD[1]); px(wx, wy + 3, WD[2]);
    px(wx - 1, wy + 3, WD[0]); px(wx + 1, wy + 3, WD[0]);
    px(wx - 1, wy + 2, WD[1]); px(wx + 1, wy + 2, WD[1]);
    // ゆっくり回る4枚羽根
    for (let k = 0; k < 4; k++) {
      const ang = a + k * (Math.PI / 2);
      for (let r = 1; r <= 3; r++) {
        const bx = Math.round(wx + Math.cos(ang) * r);
        const by = Math.round(wy + Math.sin(ang) * r);
        px(bx, by, r === 1 ? WD[0] : r === 2 ? SL[2] : SL[1]);
      }
    }
    px(wx, wy, WD[0]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return coastal_salt_terraces_8bit;
},
function(){
const hand_grip_dynamometer_8bit = (() => {
  // 握力を測る医療用握力計 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const MT = ["#364459", "#5c708a", "#8fa4bf", "#c9d9eb", "#fffefd"];
  const CH = ["#293447", "#4c5f78", "#8197b2", "#bdcfe3"];
  const DL = ["#b5c4d6", "#d9e3ed", "#f0f5fa", "#fffefd"];
  const TL = ["#124d54", "#1d7a82", "#35adab", "#7fe0d6"];
  const RD = ["#6e1222", "#bf2434", "#f55156", "#ffb0aa"];
  const GR = "#2db865";
  const AM = "#f2aa24";

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sq = Math.pow((Math.sin(a - Math.PI / 2) + 1) * 0.5, 1.3);
    const gripLift = Math.round(sq * 1.8); // 0..2px 上へ握り込む

    // 上部の丸型目盛り盤（中心 11.5, 7.5 半径4.6）
    const cx = 11.5, cy = 7.5;
    for (let y = 3; y <= 12; y++) {
      for (let x = 7; x <= 16; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 4.9) continue;
        if (d > 3.7) {
          px(x, y, y < cy && x < cx ? MT[4] : y > cy + 1 ? MT[0] : MT[2]);
        } else {
          px(x, y, y < cy - 1 ? DL[3] : y > cy + 2 ? DL[0] : DL[2]);
        }
      }
    }
    // 目盛りゾーン（緑・黄・赤）
    px(9, 6, GR); px(10, 5, GR);
    px(11, 5, AM); px(12, 5, AM);
    px(13, 5, RD[2]); px(14, 6, RD[1]);
    // 針の振れ（ぎゅっと握るほど大きく右の赤ゾーンへ）
    const ang = -2.55 + sq * 2.35;
    for (let r = 1; r <= 3.3; r += 0.7) {
      px(Math.round(cx + Math.cos(ang) * r), Math.round(cy + Math.sin(ang) * r), r > 2.2 ? RD[2] : RD[0]);
    }
    px(11, 8, CH[0]); px(12, 8, RD[1]);
    px(11, 7, CH[0]); px(12, 7, RD[2]);

    // 支柱首部と青い医療ボディ
    rect(10, 12, 4, 2, TL[2]);
    px(10, 12, TL[3]); px(13, 13, TL[0]);
    // 横幅のある上側グリップ本体（固定）
    rect(5, 13, 14, 2, MT[2]);
    rect(5, 13, 14, 1, MT[3]);
    px(6, 13, MT[4]); px(18, 14, MT[0]);
    // 左右の銀色ガイド柱
    rect(5, 15, 2, 5, CH[2]);
    rect(6, 15, 1, 5, CH[0]);
    rect(17, 15, 2, 5, CH[2]);
    rect(18, 15, 1, 5, CH[0]);
    // 中央ティール色のスケール帯（光が動く）
    rect(8, 15, 8, 2, TL[1]);
    rect(8, 15, 8, 1, TL[2]);
    px(8 + Math.round(sq * 6), 15, TL[3]);
    px(8 + Math.round(sq * 6), 16, TL[2]);

    // ぎゅっと握り上がる可動ハンドル（下）
    const hy = 18 - gripLift;
    rect(4, hy, 16, 2, MT[2]);
    rect(4, hy, 16, 1, MT[3]);
    rect(4, hy + 1, 16, 1, MT[1]);
    px(5, hy, MT[4]); px(19, hy + 1, MT[0]);
    // 下のストッパー脚
    rect(5, 20, 2, 1, CH[0]);
    rect(17, 20, 2, 1, CH[0]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return hand_grip_dynamometer_8bit;
},
function(){
const barometer_mercury_tube_8bit = (() => {
  // 大気圧を測るトリチェリの水銀柱 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const WD = ["#401d12", "#6b311d", "#9e4c2a", "#c97040", "#eba068"];
  const BR = ["#6b4010", "#ad701c", "#e6b03c", "#fff09e"];
  const GL = ["#436285", "#769ec4", "#b5d6f0", "#e6f5ff", "#fffefd"];
  const MR = ["#414c61", "#7988a3", "#b4c2d9", "#e0eaf7", "#fffefd"];
  const SC = ["#4a3319", "#6e4e26", "#966d34"];
  const VC = ["#1a2333", "#27354d", "#3c5070"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const mercTop = Math.round(8.5 + Math.sin(a) * 1.8); // 7..10 上下する液面
    const sheenY = 18 - Math.floor(((f / N) * 10) % 10);

    // 右の真鍮目盛り板（支柱付き）
    rect(13, 5, 4, 14, SC[1]);
    rect(13, 5, 1, 14, SC[2]);
    rect(16, 5, 1, 14, SC[0]);
    rect(13, 4, 4, 1, BR[2]);
    px(13, 4, BR[3]);
    // 細かな目盛りライン
    for (let y = 6; y <= 17; y += 2) {
      px(14, y, BR[3]);
      if (y % 4 === 0) px(15, y, BR[2]);
    }

    // 木製台座
    rect(4, 19, 15, 2, WD[2]);
    rect(4, 19, 15, 1, WD[3]);
    px(5, 19, WD[4]);
    rect(4, 20, 15, 1, WD[0]);
    px(18, 19, WD[1]);

    // 底の水銀溜めガラス皿
    rect(5, 15, 9, 4, GL[2]);
    rect(5, 15, 9, 1, GL[4]);
    rect(5, 16, 1, 3, GL[3]);
    rect(13, 16, 1, 3, GL[0]);
    // 溜まった銀色の水銀
    rect(6, 17, 7, 2, MR[2]);
    rect(6, 17, 4, 1, MR[4]);
    px(12, 18, MR[0]);

    // 細長いガラス管（丸い上部）
    px(8, 3, GL[3]); px(9, 3, GL[4]); px(10, 3, GL[2]);
    for (let y = 4; y <= 17; y++) {
      const isMerc = y >= mercTop;
      px(7, y, GL[3]);
      if (!isMerc) {
        // 真空空間
        px(8, y, VC[1]); px(9, y, VC[2]); px(10, y, VC[0]);
      } else {
        // 光る銀の水銀柱
        px(8, y, y === sheenY ? MR[4] : MR[3]);
        px(9, y, y === mercTop ? MR[4] : MR[2]);
        px(10, y, MR[1]);
      }
      px(11, y, GL[1]);
    }
    // 水銀液面の丸みメニスカスハイライト
    px(8, mercTop, MR[4]);
    px(9, mercTop, MR[4]);
    px(10, mercTop, MR[3]);

    // ガラス管を留める真鍮バンド（2か所）
    rect(7, 11, 6, 1, BR[2]);
    px(7, 11, BR[3]); px(12, 11, BR[1]);
    rect(7, 15, 6, 1, BR[2]);
    px(7, 15, BR[3]); px(12, 15, BR[1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return barometer_mercury_tube_8bit;
},
function(){
const accordion_receipt_wallet_8bit = (() => {
  // じゃばら仕切りの領収書ファイル 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const OC = ["#4d2b12", "#7d4a1d", "#b5742c", "#db9e44", "#f5c869", "#ffe59e"];
  const BR = ["#6e4210", "#ba7d1e", "#f7cc54", "#fff4b8"];
  const PL = ["#9c8f7d", "#c7b9a4", "#e8dcc8", "#fff7e8"];
  const ST = "#fff0c4";
  const TB = [
    ["#8c1a2e", "#e03c4e", "#ff8a8c"],
    ["#91410e", "#e87822", "#ffbc75"],
    ["#8f650b", "#ebbb20", "#fff08a"],
    ["#145c34", "#2aa358", "#7be094"],
    ["#164480", "#327be0", "#8ec4ff"],
    ["#4b2273", "#8d49c7", "#d4a1ff"],
    ["#851d52", "#d9458f", "#ffa1cf"]
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const open = (Math.sin(a) + 1) * 0.5; // 0..1 ふわっと開閉

    // 扇状に覗く虹色の仕切りタブ（7色）
    for (let i = 0; i < 7; i++) {
      const wave = Math.round(Math.sin(a * 2 - i * 0.65) * 0.7);
      const tx = 4 + i * 2 + (i >= 4 ? 1 : 0);
      const lift = Math.round(open * 2) + (wave > 0 ? 1 : 0);
      const ty = 6 - lift + (i === 0 || i === 6 ? 1 : 0);
      const tab = TB[i];
      // 後ろの紙シート
      rect(tx, ty + 2, 2, 4 + lift, i % 2 === 0 ? PL[3] : PL[2]);
      // 色タブ本体
      rect(tx, ty, 2, 3, tab[1]);
      px(tx, ty, tab[2]);
      px(tx + 1, ty + 2, tab[0]);
    }

    // 後ろ表紙の縁
    rect(4, 9, 16, 2, PL[2]);
    rect(4, 10, 16, 1, PL[1]);

    // 左右に広がるじゃばらマチ
    for (let row = 0; row < 3; row++) {
      const y = 12 + row * 2 + (row === 2 ? 1 : 0);
      px(3, y, PL[2]); px(3, y + 1, PL[0]);
      px(20, y, PL[1]); px(20, y + 1, PL[0]);
    }

    // 黄土色の硬い前表紙
    rect(4, 11, 16, 9, OC[3]);
    rect(4, 11, 16, 1, OC[5]);
    rect(4, 12, 16, 1, OC[4]);
    rect(4, 18, 16, 1, OC[2]);
    rect(4, 19, 16, 1, OC[1]);
    rect(19, 12, 1, 8, OC[1]);
    // フラップの三角陰影
    for (let x = 5; x <= 18; x++) {
      const fy = 12 + Math.round((1 - Math.abs(x - 11.5) / 7) * 3);
      px(x, fy, OC[2]);
      if (fy - 1 >= 12) px(x, fy - 1, OC[4]);
    }
    // ステッチの点線飾り
    for (let x = 5; x <= 18; x += 2) {
      px(x, 18, ST);
    }

    // 中央の真鍮スナップ金具（光沢が動く）
    const glint = Math.sin(a * 2) > 0.35;
    rect(11, 14, 2, 2, BR[2]);
    px(11, 14, glint ? BR[3] : BR[2]);
    px(12, 15, BR[1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return accordion_receipt_wallet_8bit;
},
function(){
const porcelain_carousel_box_8bit = (() => {
  // 木馬が回る白磁のオルゴール飾り　12fps・48コマ
  const S = 24, N = 48;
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawHorse(cx, by, main, shade, mane) {
    // 小さなパステル木馬（金ポール付き）
    px(cx, 10, "#d99a26");
    px(cx, 11, "#f6ce52");
    px(cx, 12, "#d99a26");
    px(cx, 13, "#d99a26");
    px(cx, 14, "#a66816");
    px(cx, 15, "#a66816");
    px(cx - 1, by, main);
    px(cx, by, main);
    px(cx + 1, by, shade);
    px(cx - 1, by + 1, shade);
    px(cx + 1, by + 1, shade);
    px(cx + 1, by - 1, main);
    px(cx + 2, by - 1, mane);
    px(cx - 1, by - 1, mane);
  }

  function scene(f) {
    const a0 = f / N * Math.PI * 2;
    const pal = {
      W: "#fffef9", w: "#e3eaf6", s: "#bac7e0", d: "#8896b8",
      B: "#72aef0", b: "#437bc4",
      G: "#f6ce52", g: "#d99a26", h: "#fff2a6", k: "#a66816",
      N: "#141830", n: "#1e2445", m: "#2e3866"
    };

    // 内部の暗い奥行き背景
    for (let y = 10; y <= 15; y++) {
      for (let x = 6; x <= 17; x++) {
        px(x, y, y < 12 ? pal.N : (x < 9 || x > 14 ? pal.n : pal.m));
      }
    }

    // 三頭の木馬の奥行きソート
    const horses = [
      { ang: a0, main: "#72c8f5", shade: "#3d8ec4", mane: "#fffef9", bob: 0 },
      { ang: a0 + Math.PI * 2 / 3, main: "#f58cb4", shade: "#c74c7d", mane: "#ffe07a", bob: 1 },
      { ang: a0 + Math.PI * 4 / 3, main: "#6ed4b2", shade: "#399e82", mane: "#fff4cc", bob: 2 }
    ].map(h => ({
      ...h,
      x: Math.round(11.5 + Math.cos(h.ang) * 4.2),
      depth: Math.sin(h.ang),
      by: Math.round(13 + Math.sin(h.ang * 2 + h.bob * 2.1) * 0.8)
    })).sort((a, b) => a.depth - b.depth);

    // 奥の木馬
    for (const h of horses) if (h.depth < 0) drawHorse(h.x, h.by, h.main, h.shade, h.mane);

    // 中央の金の支柱
    for (let y = 10; y <= 15; y++) {
      px(11, y, y % 2 === 0 ? pal.G : pal.g);
      px(12, y, pal.k);
    }

    // 手前の木馬
    for (const h of horses) if (h.depth >= 0) drawHorse(h.x, h.by, h.main, h.shade, h.mane);

    // 白磁のドーム屋根と金縁
    art(4, 3, [
      ".......hG.......",
      "......gGkg......",
      "....wwWWWWss....",
      "..wWBWWWWWbWss..",
      ".wWWBWWWWWbWWsd.",
      "wWWWWBWWWbWWWWsd",
      "gGhGgGhGgGhGgGkg"
    ], pal);

    // 手前の左右の細い金柱
    for (let y = 10; y <= 15; y++) {
      px(5, y, y === 10 ? pal.h : pal.G);
      px(18, y, y === 10 ? pal.G : pal.g);
    }

    // 台座と右側のぜんまい摘まみ
    art(4, 16, [
      "kGgGgGgGgGgGgGgk",
      ".wWWWWWWwwwwssd.",
      "..sBBbbbbbbbds..",
      "...kggggggggk..."
    ], pal);

    const knobY = (Math.floor(f / 6) % 2 === 0) ? 18 : 17;
    px(19, 18, pal.g);
    px(20, knobY, pal.h);
    px(20, 18, pal.G);

    // ドーム左上の小さなきらめき
    const sp = f % 24;
    if (sp < 8) {
      dot(3, 5, "#fff4a3");
      if (sp >= 2 && sp <= 5) {
        dot(2, 5, "#ffe07a"); dot(4, 5, "#ffe07a");
        dot(3, 4, "#ffe07a"); dot(3, 6, "#ffe07a");
      }
    } else if (sp >= 14 && sp < 19) {
      dot(19, 6, "#fff4a3");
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
return porcelain_carousel_box_8bit;
},
function(){
const striped_rugby_jersey_8bit = (() => {
  // 白襟の太縞ラガーシャツ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const wave = Math.sin(f / N * Math.PI * 2);
    const sL = wave > 0.45 ? -1 : 0;
    const sR = wave < -0.45 ? -1 : 0;
    const hemB = Math.sin(f / N * Math.PI * 4) > 0.55 ? -1 : 0;
    const shineX = Math.floor((f / N) * 26) - 2;

    const G0 = "#164a36", G1 = "#256e4f", G2 = "#3d9468", G3 = "#5eb886";
    const C0 = "#ddd0b9", C1 = "#f3ead6", C2 = "#fffaf0";
    const W0 = "#a2aec7", W1 = "#d6deed", W2 = "#f2f6fc";

    function stripeCol(y, x, isShade) {
      const band = Math.floor((y - 6) / 2) % 2;
      const inShine = (x + (y - 6) >= shineX && x + (y - 6) <= shineX + 1);
      if (band === 0) {
        if (inShine) return G3;
        return isShade ? G0 : (x < 10 ? G2 : G1);
      }
      if (inShine) return "#ffffff";
      return isShade ? C0 : (x < 10 ? C2 : C1);
    }

    // 胴体（太い横縞）
    for (let y = 6; y <= 17 + hemB; y++) {
      for (let x = 7; x <= 16; x++) {
        const edge = (x === 16 || y === 17 + hemB);
        px(x, y, stripeCol(y, x, edge));
      }
    }
    // 裾の小さなリブ影
    for (let x = 8; x <= 15; x++) {
      px(x, 18 + hemB, x % 2 === 0 ? G0 : "#0c2b20");
    }

    // 左袖
    const leftSleeve = [
      [6, 6, 3], [5, 7, 3], [5, 8, 3], [4, 9, 3], [4, 10, 3],
      [3, 11, 3], [3, 12, 3], [3, 13, 3], [3, 14, 3], [3, 15, 3]
    ];
    for (const [sx, sy, sw] of leftSleeve) {
      const yy = sy + (sy >= 12 ? sL : 0);
      for (let i = 0; i < sw; i++) {
        if (sy === 15) {
          px(sx + i, yy, i === 2 ? G0 : G1);
        } else {
          px(sx + i, yy, stripeCol(sy, sx + i, i === 0 && sy >= 11));
        }
      }
    }

    // 右袖
    const rightSleeve = [
      [15, 6, 3], [16, 7, 3], [16, 8, 3], [17, 9, 3], [17, 10, 3],
      [18, 11, 3], [18, 12, 3], [18, 13, 3], [18, 14, 3], [18, 15, 3]
    ];
    for (const [sx, sy, sw] of rightSleeve) {
      const yy = sy + (sy >= 12 ? sR : 0);
      for (let i = 0; i < sw; i++) {
        if (sy === 15) {
          px(sx + i, yy, i === 2 ? "#0c2b20" : G0);
        } else {
          px(sx + i, yy, stripeCol(sy, sx + i, i === 2));
        }
      }
    }

    // 丈夫な真っ白の襟と前立て
    const collar = [
      "..WWwwwWW..",
      ".WWw#NwWW.",
      ".WwwWNwwW.",
      "..w.WN.w.."
    ];
    const cp = { W: W2, w: W1, N: W0, "#": "#164a36" };
    for (let j = 0; j < collar.length; j++) {
      for (let i = 0; i < collar[j].length; i++) {
        px(7 + i, 4 + j, cp[collar[j][i]]);
      }
    }
    // 襟元の白い前立てとボタン
    px(11, 7, W2); px(12, 7, W1);
    px(11, 8, W2); px(12, 8, W0);
    px(11, 9, W2); px(12, 9, W1);
    px(11, 8, "#4c2e1c");

    // 胸の金の小さなエンブレム
    const crestGlint = (f % 24 >= 10 && f % 24 <= 12);
    px(14, 8, crestGlint ? "#fff09c" : "#f0bf48");
    px(14, 9, "#bd8424");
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
return striped_rugby_jersey_8bit;
}
]);
