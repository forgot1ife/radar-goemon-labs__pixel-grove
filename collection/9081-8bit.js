window.pixelBatch("9081-8bit",[
function(){
const play_dartboard_8bit = (() => {
  // ダーツの的　12fps・48コマ
  const S = 24, N = 48;
  const K = "#221728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const cx = 10, cy = 12;
  const boardColors = {
    b: "#2a2736", w: "#f4ead4", s: "#d8c8a8",
    r: "#d92b3f", R: "#ff5563", g: "#1f8c4c", G: "#42b86a",
    k: "#4d2f24", d: "#7a4a33", y: "#f5c242"
  };

  function drawBoard() {
    for (let y = 4; y <= 20; y++) {
      for (let x = 2; x <= 18; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 7.6) continue;
        const ang = Math.atan2(dy, dx) + Math.PI;
        const seg = Math.floor(ang / (Math.PI / 6)) % 12;
        const odd = seg % 2 === 1;
        let col;
        if (r > 6.6) {
          col = odd ? boardColors.k : boardColors.d;
          if (dx < -3 && dy < -3 && !odd) col = "#9c6244";
        } else if (r > 5.4) {
          col = odd ? boardColors.g : boardColors.r;
          if (r > 6.0 && dy < 0) col = odd ? boardColors.G : boardColors.R;
        } else if (r > 3.9) {
          col = odd ? boardColors.w : boardColors.b;
          if (odd && dy > 2) col = boardColors.s;
        } else if (r > 2.8) {
          col = odd ? boardColors.g : boardColors.r;
        } else if (r > 1.5) {
          col = odd ? boardColors.w : boardColors.b;
        } else if (r > 0.7) {
          col = boardColors.g;
        } else {
          col = boardColors.R;
        }
        setPx(x, y, col);
      }
    }
    // 木枠の上部に小さな真鍮ピン
    setPx(cx, 5, boardColors.y);
  }

  function drawDart(f) {
    // 刺さった矢が二回ぶるっと小刻みに揺れるループ
    const phase = f % 24;
    let vib = 0;
    if (phase < 12) vib = Math.sin(phase * 1.9) * (1 - phase / 12);
    const tailShift = Math.round(vib * 1.15);
    const midShift = Math.round(vib * 0.5);

    // 銀色のシャフト（刺さり点 cx, cy から右上へ）
    setPx(10, 12, "#d8e6f5");
    setPx(11, 11, "#9aaec8");
    setPx(12, 10, "#eaf4ff");
    setPx(13, 9 + midShift, "#b4c6dc");
    setPx(14, 8 + midShift, "#dce9f8");

    // 矢の軸（赤いバレル）
    const fy = 6 + tailShift;
    setPx(15, fy + 1, "#9e1c34");
    setPx(16, fy + 1, "#e6324b");
    setPx(16, fy, "#ff6878");

    // 羽根（上下に開いた赤いフライト）
    const fMap = [
      "..RR.",
      ".RrR.",
      "rrwrr",
      ".rR.."
    ];
    paintMap(fMap, 16, 2 + tailShift, {
      R: "#ff5a6c", r: "#d6223e", w: "#ffd8dc"
    });
    // シャフトの先端の金属光沢を前面に出す
    addOver(10, 12, "#eef8ff");
    if (f % 24 >= 2 && f % 24 <= 5) {
      addOver(19, 2 + tailShift, "#fff4b8");
    }
    if (f % 48 === 20 || f % 48 === 21) {
      addOver(12, 9, "#ffffff");
    }
    // 右上にわずかな揺れ筋
    if (Math.abs(vib) > 0.55) {
      const sy = tailShift >= 0 ? 2 : 6;
      addOver(21, sy, "#ff99a8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];
    drawBoard();
    drawDart(f);
    flush();
    return canvas;
  };
})();
return play_dartboard_8bit;
},
function(){
const play_jigsaw_puzzle_8bit = (() => {
  // ジグソーパズル　12fps・36コマ
  const S = 24, N = 36;
  const K = "#211829";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 左上（赤）：右に丸い凸タブ、下に凹み
  const redRows = [
    ".HHHHHH..",
    "HMMMMMM..",
    "HMMMMMMHH",
    "HMMMMMMMs",
    "HMMMMMM..",
    "HM..MMM..",
    "Hs..sss.."
  ];
  // 左下（緑）：上に丸い凸タブ、右に凹み
  const greenRows = [
    "..HH...",
    ".HHHH..",
    "MMMMMMM",
    "MMMMMs.",
    "MMMMMs.",
    "MMMMMMM",
    "sssssss"
  ];
  // 右下（黄）：左に丸い凸タブ、上に凹み
  const yellowRows = [
    "...HH..",
    "...H..H",
    ".HHMMMM",
    "HMMMMMM",
    "sMMMMMM",
    ".ssMMMs",
    "..sssss"
  ];
  // 右上（青）：左に凹み、下に凸タブ（近づいてカチッと嵌まる）
  const blueRows = [
    ".HHHHHH",
    "HMMMMMM",
    ".MMMMMM",
    ".MMMMMM",
    "HMMMMMs",
    "ssssss.",
    "..ss..."
  ];

  const redPal = { H: "#ff7888", M: "#e02b40", s: "#9e1930" };
  const greenPal = { H: "#6de68d", M: "#24b054", s: "#147539" };
  const yellowPal = { H: "#ffeb78", M: "#f5b828", s: "#b87a10" };
  const bluePal = { H: "#7cd4ff", M: "#2684eb", s: "#144ea3" };

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    // 固定の3ピースを正方形2x2の隅にピタリと配置
    paintMap(redRows, 3, 6, redPal);
    paintMap(greenRows, 3, 13, greenPal);
    paintMap(yellowRows, 10, 13, yellowPal);

    // 内部の区切りをくっきり見せる細い暗線
    for (let x = 3; x <= 9; x++) {
      if (x === 5 || x === 6) continue;
      setPx(x, 12, "#211829");
    }
    for (let y = 13; y <= 19; y++) {
      if (y === 15 || y === 16) continue;
      setPx(10, y, "#211829");
    }

    // 右上の青いピースがすっと近づいて嵌まり、光るループ
    let dx = 2, dy = -2;
    if (f < 11) {
      const p = easeOut(f / 11);
      dx = Math.round(2 * (1 - p));
      dy = Math.round(-2 * (1 - p));
    } else if (f < 23) {
      dx = 0; dy = 0;
    } else if (f < 33) {
      const p = (f - 23) / 10;
      dx = Math.round(2 * p * p);
      dy = Math.round(-2 * p * p);
    }

    paintMap(blueRows, 11 + dx, 6 + dy, bluePal);

    // 嵌まった瞬間の継ぎ目フラッシュと星光
    if (f >= 11 && f <= 20) {
      const col = f <= 14 ? "#ffffff" : "#fff2a8";
      addOver(11, 8, col);
      addOver(11, 9, col);
      addOver(13, 12, col);
      if (f >= 11 && f <= 15) {
        addOver(10, 4, "#fff4a8");
        addOver(10, 5, "#ffffff");
        addOver(11, 5, "#fff4a8");
        addOver(9, 5, "#fff4a8");
        addOver(19, 4, "#fff4a8");
        addOver(19, 5, "#ffffff");
        addOver(20, 5, "#fff4a8");
        addOver(18, 5, "#fff4a8");
      }
    }
    if (f >= 28 && f <= 31) addOver(20, 3, "#a8e6ff");

    flush();
    return canvas;
  };
})();
return play_jigsaw_puzzle_8bit;
},
function(){
const play_pinwheel_rainbow_8bit = (() => {
  // 七色の風車　12fps・36コマ
  const S = 24, N = 36;
  const K = "#22182a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const blades = [
    ["#e62944", "#ff7280", "#9e1930"], // 赤
    ["#f2741f", "#ffab5c", "#b5490f"], // 橙
    ["#f2c422", "#fff078", "#ba880f"], // 黄
    ["#2ab054", "#72e68c", "#187336"], // 緑
    ["#2482eb", "#78ccff", "#1550a3"], // 青
    ["#8f38de", "#c98aff", "#591d94"]  // 紫
  ];

  const cx = 12, cy = 9;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    // 木の棒
    for (let y = cy + 2; y <= 21; y++) {
      setPx(cx - 1, y, "#8a522c");
      setPx(cx, y, "#ba7843");
    }

    // 6枚の折り込み風車羽根を角度回転させて描画
    const base = (f / N) * Math.PI * 2;
    for (let y = 2; y <= 16; y++) {
      for (let x = 5; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 6.8 || r < 1.1) continue;
        // 風車らしい捻じれオフセットで羽根のカーブを表現
        let a = Math.atan2(dy, dx) - base - r * 0.14;
        a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const slot = a / (Math.PI / 3);
        const idx = Math.floor(slot) % 6;
        const frac = slot - Math.floor(slot);
        // 羽根の間の切り込み
        if (r > 4.4 && frac > 0.78) continue;
        const pal = blades[idx];
        let col = pal[0];
        if (frac < 0.25 && r > 2.2) col = pal[1];
        else if (r < 2.9 || frac > 0.65) col = pal[2];
        setPx(x, y, col);
      }
    }

    // 中央の金色ピン
    setPx(cx - 1, cy - 1, "#fff29e");
    setPx(cx, cy - 1, "#f7c432");
    setPx(cx - 1, cy, "#f7c432");
    setPx(cx, cy, "#b57a10");
    if (f % 12 < 3) addOver(cx - 1, cy - 1, "#ffffff");

    // 風の流れを示すさりげないきらめきドット
    const w = f % 18;
    if (w < 6) addOver(3 + Math.floor(w / 2), 6, "#d9f4ff");
    if (w >= 9 && w < 15) addOver(19 - Math.floor((w - 9) / 2), 13, "#d9f4ff");

    flush();
    return canvas;
  };
})();
return play_pinwheel_rainbow_8bit;
},
function(){
const med_penlight_doc_8bit = (() => {
  // 診察ペンライト　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1f2438";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function drawBody() {
    // 銀色のスリムなペンライト本体（左下から中央へ）
    const body = [
      "......ww.",
      ".....wSS.",
      "....wSBB.",
      "...wSBBs.",
      "..wSBBs..",
      ".wSCBs...",
      ".SCBs....",
      ".bBs.....",
      ".bb......"
    ];
    const pal = {
      w: "#f0f7ff", S: "#c4d4e8", C: "#7d93b8",
      B: "#5a749e", s: "#3c5278", b: "#42a8f5"
    };
    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(3 + i, 12 + j, c);
      }
    }
    // ポケットクリップ
    setPx(4, 14, "#eaf4ff");
    setPx(5, 13, "#b4c8e0");
    setPx(6, 12, "#9cb2d0");
    // 先端レンズのリング
    setPx(9, 10, "#9aaec8");
    setPx(10, 11, "#dce9f8");
    setPx(11, 12, "#7d93b8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    // 柔らかな白い光束（周期的にふわっと広がる）
    const wave = (Math.sin((f / N) * Math.PI * 2 - 0.6) + 1) * 0.5;
    const reach = 7 + Math.round(wave * 3);
    for (let d = 0; d <= reach; d++) {
      const cx = 11 + d;
      const cy = 10 - d;
      const half = 1 + Math.floor(d * 0.42);
      for (let o = -half; o <= half; o++) {
        const px = cx + Math.round(o * 0.72);
        const py = cy + Math.round(o * 0.72);
        if (px < 1 || py < 1 || px >= S - 1 || py >= S - 1) continue;
        // 中心は真っ白、縁は淡い水色で明背景でもくっきり見せる
        const edge = Math.abs(o) === half || d === reach;
        const inner = Math.abs(o) <= 1 && d < reach - 2;
        if (inner) addOver(px, py, "#ffffff");
        else if (edge) addOver(px, py, wave > 0.55 ? "#6abaff" : "#80c6ff");
        else addOver(px, py, (px + py + Math.floor(f / 4)) % 2 === 0 ? "#d9f3ff" : "#b3e4ff");
      }
    }

    drawBody();
    // レンズ先端の発光コア
    addOver(10, 10, "#ffffff");
    addOver(11, 11, wave > 0.3 ? "#ffffff" : "#d9f3ff");

    // ぱっときらめく小さな光粒
    const sp = f % 18;
    if (sp < 6) addOver(16 + Math.floor(sp / 2), 4, "#ffffff");
    if (sp >= 8 && sp < 14) addOver(18, 8 - Math.floor((sp - 8) / 2), "#8ad4ff");

    flush();
    return canvas;
  };
})();
return med_penlight_doc_8bit;
},
function(){
const med_medicine_bag_8bit = (() => {
  // お薬袋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#21263b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 袋の口から覗く錠剤シート
  const sheetRows = [
    ".SSwSSw.",
    "SPpSPpS.",
    "SSwSSwS.",
    "SPpSPpS.",
    "SSwSSwS."
  ];
  const sheetPal = {
    S: "#7c98be", w: "#d9ecff", P: "#ffffff", p: "#adc4e3"
  };

  // 白い紙薬袋（文字なし・緑十字と側面の折り陰）
  const bagRows = [
    ".WWWWWWWWWWds",
    "WWwwwwwwwwwds",
    "WWWWWWWWWWWds",
    "WWWWgGGWWWWds",
    "WWWWgGGWWWWds",
    "WWgGGGGGGWWds",
    "WWgGGGGGGWWds",
    "WWWWgGGWWWWds",
    "WWWWgGGWWWWds",
    "WWWWWWWWWWWds",
    "WWwwwwwwwwwds",
    "WWsssssssssds",
    ".ssssssssssss"
  ];
  const bagPal = {
    W: "#ffffff", w: "#dce6f2", s: "#a6bad6", d: "#c0d0e6",
    g: "#1b8a46", G: "#32c468"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const sway = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.7);
    const bob = (f % 24 >= 8 && f % 24 <= 12) ? -1 : 0;
    const sheetLift = (f % 24 >= 6 && f % 24 <= 14) ? -1 : 0;

    paintMap(sheetRows, 7 + sway, 4 + bob + sheetLift, sheetPal);
    paintMap(bagRows, 5 + sway, 8 + bob, bagPal);

    // 袋の口元の細い影ライン
    for (let x = 6 + sway; x <= 14 + sway; x++) addOver(x, 8 + bob, "#c8d8ec");

    // 緑十字の上をきらりと光が横切る
    const sp = f % 24;
    if (sp >= 10 && sp <= 18) {
      const gx = 8 + sway + (sp - 12);
      if (gx >= 7 + sway && gx <= 13 + sway) {
        addOver(gx, 13 + bob, "#c8ffdb");
        if (sp >= 13 && sp <= 15) addOver(10 + sway, 12 + bob, "#ffffff");
      }
    }
    if (f % 48 >= 30 && f % 48 <= 35) addOver(9 + sway, 5 + bob + sheetLift, "#ffffff");

    flush();
    return canvas;
  };
})();
return med_medicine_bag_8bit;
},
function(){
const med_pill_organizer_8bit = (() => {
  // 曜日ピルケース　12fps・48コマ
  const S = 24, N = 48;
  const K = "#19223a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 半透明青い仕切り付きケース本体（4マス）
  const boxRows = [
    ".CCCCCCCCCCCCCCCCC.",
    "CCcccCdddCcccCcccCC",
    "CBBBBBBBBBBBBBBBBBC",
    "CBbBWBdYYbBGBbBPBBC",
    "CBbBWBdYYbBGBbBPBBC",
    "CBBBBBBBBBBBBBBBBBC",
    "CDDDCDDDCDDDCDDDDDC",
    "CDsDCDsDCDsDCDssDDC",
    ".DDDDDDDDDDDDDDDDD."
  ];
  const boxPal = {
    C: "#9ce0ff", c: "#69c4ff", B: "#2c8de8", b: "#1d6bc4",
    d: "#124285", D: "#1b58a6", s: "#123d7a",
    W: "#fff8f8", Y: "#ffda47", G: "#4fd67b", P: "#ff88a8"
  };

  // 開いた蓋（濃い青縁＋薄い水色内面で赤いカプセルがくっきり映える）
  const lidRows = [
    ".CCCCC.",
    "CCcccCC",
    "CccCccC",
    ".CCCCC."
  ];
  const lidPal = { C: "#8cd6ff", c: "#4baef5" };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const lift = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.7);
    const pillBob = (f % 24 >= 8 && f % 24 <= 15) ? -1 : 0;

    // 開いた蓋
    paintMap(lidRows, 7, 4 + lift, lidPal);

    // ケース本体
    paintMap(boxRows, 2, 10, boxPal);

    // 暗いポケットの奥から鮮やかに覗く赤白カプセルと丸錠剤
    const px = 8, py = 9 + pillBob;
    setPx(px, py, "#e62c44");
    setPx(px + 1, py, "#ff5c72");
    setPx(px + 2, py, "#ffffff");
    setPx(px + 3, py, "#cddcf0");
    // 縁を少し引き締めて視認性アップ
    setPx(px - 1, 10, "#124285");
    setPx(px + 4, 10, "#124285");
    // 手前の黄色い丸錠剤
    setPx(px + 1, 10, "#ffe45c");
    setPx(px + 2, 10, "#f2b824");

    // 仕切り前の透明ツマミ
    setPx(5, 16, "#a6e6ff");
    setPx(10, 16, "#a6e6ff");
    setPx(14, 16, "#a6e6ff");
    setPx(18, 16, "#a6e6ff");

    // カプセルのきらめき
    const sp = f % 24;
    if (sp >= 10 && sp <= 14) {
      addOver(10, 8 + pillBob, "#ffffff");
      if (sp === 12) {
        addOver(9, 8 + pillBob, "#fff6ba");
        addOver(11, 8 + pillBob, "#fff6ba");
      }
    }
    if (f % 48 >= 34 && f % 48 <= 39) addOver(16, 11, "#ffffff");

    flush();
    return canvas;
  };
})();
return med_pill_organizer_8bit;
},
function(){
const med_cooling_patch_8bit = (() => {
  // 冷えピタシート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#192642";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const ph = (f / N) * Math.PI * 2;
    const peel = Math.round((Math.sin(ph) + 1) * 0.5);
    const bob = Math.sin(ph) > 0.35 ? -1 : 0;

    // きれいな斜め長方形の水色ジェルシート
    for (let x = 3; x <= 16; x++) {
      const slope = Math.floor((x - 3) * 0.25);
      const yTop = 10 - slope + bob;
      const yBot = yTop + 8;
      for (let y = yTop; y <= yBot; y++) {
        // ジェル表面の穏やかな冷気の波ハイライト
        const sheen = Math.sin(ph * 1.5 - x * 0.45 + y * 0.35);
        let col = "#35aef5";
        if (y === yTop) col = "#a6eaff";
        else if (y === yBot) col = "#1970c8";
        else if (y === yBot - 1) col = "#1e82db";
        else if (sheen > 0.6) col = "#7ad8ff";
        else if (sheen > 0.2) col = "#4ec2ff";
        setPx(x, y, col);
      }
    }

    // 右側でぱたっとめくれる白い保護フィルム
    for (let x = 15; x <= 20; x++) {
      const yTop = 6 + Math.floor((x - 15) * 0.45) + bob - peel;
      const yBot = yTop + 9 - Math.floor((x - 15) * 0.3);
      for (let y = yTop; y <= yBot; y++) {
        let col = "#f2f7ff";
        if (x === 15) col = "#b4c9e6";
        else if (y === yBot) col = "#a6bede";
        else if (y === yTop) col = "#ffffff";
        else if (x === 16 && y < yBot - 1) col = "#dbe8f8";
        setPx(x, y, col);
      }
    }

    // くっきり浮かぶ白い氷結晶マーク（大・小）
    const sx = 7, sy = 13 + bob;
    setPx(sx, sy, "#ffffff");
    setPx(sx - 1, sy, "#e6f8ff");
    setPx(sx + 1, sy, "#e6f8ff");
    setPx(sx, sy - 1, "#e6f8ff");
    setPx(sx, sy + 1, "#e6f8ff");
    setPx(sx - 1, sy - 1, "#b8efff");
    setPx(sx + 1, sy + 1, "#b8efff");

    setPx(12, 11 + bob, "#ffffff");
    setPx(11, 11 + bob, "#d4f4ff");
    setPx(13, 11 + bob, "#d4f4ff");
    setPx(12, 10 + bob, "#d4f4ff");
    setPx(12, 12 + bob, "#d4f4ff");

    // ふわっと漂う冷気ドット
    const t = f % 24;
    if (t < 11) addOver(6, 7 - Math.floor(t / 5), t % 2 === 0 ? "#80d4ff" : "#ffffff");
    if (t >= 7 && t < 19) addOver(11, 5 - Math.floor((t - 7) / 6), "#ffffff");
    if (t >= 14) addOver(14, 4, "#a6e6ff");

    flush();
    return canvas;
  };
})();
return med_cooling_patch_8bit;
},
function(){
const med_medical_mask_8bit = (() => {
  // 白いマスク　12fps・36コマ
  const S = 24, N = 36;
  const K = "#242b40";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    // 呼吸に合わせた穏やかな膨らみ（横幅は outline 込み 20px 以内に収める）
    const breath = (Math.sin((f / N) * Math.PI * 2) + 1) * 0.5;
    const expandY = breath > 0.65 ? 1 : 0;
    const earShift = breath > 0.8 ? 1 : 0;

    const top = 7 - expandY;
    const bot = 16 + expandY;
    const left = 6;
    const right = 17;

    // 左右の柔らかな耳ひも
    for (let y = 8; y <= 14; y++) {
      const curve = (y === 8 || y === 14) ? 1 : 0;
      setPx(4 - earShift + curve, y, "#dce6f2");
      setPx(19 + earShift - curve, y, "#dce6f2");
    }
    setPx(5, 8, "#ffffff");
    setPx(5, 14, "#b4c4de");
    setPx(18, 8, "#ffffff");
    setPx(18, 14, "#b4c4de");

    // 白い不織布マスク本体（ノーズフィット＋3段プリーツ）
    for (let y = top; y <= bot; y++) {
      for (let x = left; x <= right; x++) {
        if ((y === top || y === bot) && (x === left || x === right)) continue;
        let col = "#ffffff";
        if (y === top && x >= left + 3 && x <= right - 3) col = "#d6e8fb";
        else if (y === top + 3 || y === top + 6 || y === bot - 2) col = "#a6b8d4";
        else if (y === top + 4 || y === top + 7 || y === bot - 1) col = "#d8e4f2";
        else if (y === bot) col = "#96adc9";
        else if (x === left || x === right) col = "#c5d4ea";
        setPx(x, y, col);
      }
    }

    // 清潔感のハイライトと小さなきらめき
    if (breath > 0.45) {
      addOver(9, top + 1, "#ffffff");
      addOver(10, top + 1, "#d9f3ff");
    }
    const sp = f % 18;
    if (sp >= 11 && sp <= 15) {
      addOver(18, 4, "#ffffff");
      if (sp === 13) addOver(18, 5, "#b3e4ff");
    }

    flush();
    return canvas;
  };
})();
return med_medical_mask_8bit;
},
function(){
const body_smiling_eye_8bit = (() => {
  // 微笑む瞳　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1e1729";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    let close = 0;
    if (f === 13 || f === 19) close = 1;
    else if (f === 14 || f === 18) close = 2;
    else if (f >= 15 && f <= 17) close = 3;

    if (close === 3) {
      for (let x = 4; x <= 19; x++) {
        const dx = (x - 11.5) / 7.5;
        const y = Math.round(13 - dx * dx * 3.0);
        setPx(x, y, "#3b2434");
        setPx(x, y - 1, "#5c394d");
      }
      setPx(19, 9, "#3b2434");
      setPx(20, 8, "#3b2434");
    } else {
      const h = close === 2 ? 2.5 : close === 1 ? 3.9 : 5.0;
      for (let x = 6; x <= 17; x++) {
        const dx = (x - 11.5) / 6;
        setPx(x, Math.round(5.4 + dx * dx * 1.4), "#8f553c");
      }
      for (let y = 7; y <= 18; y++) {
        for (let x = 3; x <= 20; x++) {
          const dx = (x - 11.5) / 8.0;
          const dy = (y - 12.2) / h;
          if (dx * dx + dy * dy > 1.0) continue;
          let col = "#ffffff";
          if (x <= 5 && Math.abs(y - 12) <= 1) col = "#f28da2";
          else if (dy < -0.58) col = "#cad8f0";
          const rd = Math.hypot(x - 11.5, y - 12.2);
          if (rd < 4.2) {
            if (rd < 1.85) col = "#192038";
            else if (y > 13.5) col = "#75d4ff";
            else if (rd > 3.15) col = "#144ea8";
            else col = "#2a8cff";
          }
          setPx(x, y, col);
        }
      }
      for (let x = 4; x <= 19; x++) {
        const dx = (x - 11.5) / 8.0;
        const uy = Math.round(12.2 - h * Math.sqrt(Math.max(0, 1 - dx * dx)));
        setPx(x, uy, "#2d1d2d");
      }
      setPx(19, 10 - (close === 0 ? 1 : 0), "#2d1d2d");
      setPx(20, 9 - (close === 0 ? 1 : 0), "#2d1d2d");
      addOver(10, 10 + (close >= 2 ? 1 : 0), "#ffffff");
      if (close <= 1) {
        addOver(10, 11, "#e6f5ff");
        addOver(11, 10, "#ffffff");
        addOver(13, 14, "#d9f4ff");
      }
    }

    if (f >= 21 && f <= 26) {
      addOver(19, 5, "#fff4a8");
      if (f === 22 || f === 23) {
        addOver(18, 5, "#ffffff");
        addOver(20, 5, "#ffffff");
        addOver(19, 4, "#ffffff");
        addOver(19, 6, "#ffffff");
      }
    }

    flush();
    return canvas;
  };
})();
return body_smiling_eye_8bit;
},
function(){
const body_red_heart_organ_8bit = (() => {
  // 鼓動するハート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1222";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let grid = [], over = [];

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function addOver(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) over.push([x, y, c]);
  }
  function paintMap(rows, x0, y0, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[i]];
        if (c) setPx(x0 + i, y0 + j, c);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (const [x, y, c] of over) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const baseHeart = [
    "...HHH...MMM...",
    ".HWWWHHMMPPPPM.",
    "HWHPPPMPPPPPPPd",
    "HPPPPPPPPPPPPPd",
    "HPPPPPPPPPPPPdd",
    "MPPPPPPPPPPPPdd",
    ".MPPPPPPPPPPdd.",
    "..MPPPPPPPPdd..",
    "...MPPPPPPdd...",
    "....MPPPPdd....",
    ".....MPPdd.....",
    "......Mdd......"
  ];

  const bigHeart = [
    "...HHHH...MMMM...",
    ".HWWWWHHMMMPPPPM.",
    "HWHWPPPMPPPPPPPPd",
    "HWWPPPPPPPPPPPPPd",
    "HPPPPPPPPPPPPPPdd",
    "HPPPPPPPPPPPPPPdd",
    "MPPPPPPPPPPPPPddd",
    ".MPPPPPPPPPPPddd.",
    "..MPPPPPPPPPddd..",
    "...MPPPPPPPddd...",
    "....MPPPPPddd....",
    ".....MPPPddd.....",
    "......MPddd......",
    ".......Mdd......."
  ];

  const pal = {
    W: "#ffe8ee", H: "#ff7a8c", P: "#e82644", M: "#cf1d3a", d: "#96142e"
  };
  const palBright = {
    W: "#ffffff", H: "#ff9aa8", P: "#ff3352", M: "#e02442", d: "#a81834"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    grid = new Array(S * S).fill("");
    over = [];

    const beat1 = f >= 4 && f <= 9;
    const beat2 = f >= 14 && f <= 18;
    const big = beat1 || beat2;

    if (big) {
      paintMap(bigHeart, 3, 5, beat1 ? palBright : pal);
      if (f === 5 || f === 6 || f === 15 || f === 16) {
        addOver(2, 6, "#ff7890");
        addOver(21, 6, "#ff7890");
        addOver(2, 10, "#ffa6b8");
        addOver(21, 10, "#ffa6b8");
      }
      if (f === 7 || f === 17) addOver(6, 7, "#ffffff");
    } else {
      paintMap(baseHeart, 4, 6, pal);
      if (f >= 28 && f <= 31) addOver(7, 7, "#ffffff");
      if (f >= 32 && f <= 34) addOver(8, 7, "#ffd4de");
    }

    flush();
    return canvas;
  };
})();
return body_red_heart_organ_8bit;
}
]);
