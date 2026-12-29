window.pixelBatch("6961-8bit",[
function(){
const brush_pen_water_cup_8bit = (() => {
  // 筆先を洗う二槽式ミニ筆洗　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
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

  const PAL = {
    L: "#e6f5ff", l: "#b0dcf7", p: "#6ca6d4",
    c: "#a8e8ff", b: "#4cb3e8", d: "#2d8ad6", D: "#1b5da3",
    w: "#ffffff"
  };

  const CUP = [
    ".LLLLLLLLLLLLLLLL.",
    ".LllllllplllllllL.",
    ".LccccccplbbbbbbL.",
    "LLwcccccplwbbbbbLL",
    "LcccbcccplbbddbbbL",
    "LcbbbcccplbddDdbbL",
    "LcbbbcccplbdddddbL",
    "LccccbccplbbddbbbL",
    "LcbbbcccplbddddbbL",
    "LpbbbbccplbDDDDbbL",
    ".pppppppppppppppp."
  ];

  function scene(f) {
    // 後ろの蓋
    for (let x = 4; x <= 19; x++) {
      px(x, 7, x === 4 || x === 19 ? "#6ca6d4" : "#d8f0ff");
      px(x, 8, x === 11 ? "#6ca6d4" : "#b0dcf7");
    }

    // 筆洗カップ本体
    art(3, 9, CUP, PAL);

    // 右槽で波紋が広がるアニメーション
    const rPhase = f % 18;
    const rx = rPhase < 6 ? 1 : rPhase < 12 ? 2 : 3;
    const cy = 12;
    if (rPhase < 15) {
      px(15 - rx, cy, "#e6f9ff");
      px(15 + rx, cy, "#e6f9ff");
      if (rx >= 2) {
        px(15 - rx + 1, cy - 1, "#a8e8ff");
        px(15 + rx - 1, cy - 1, "#a8e8ff");
      }
      if (rx === 3) {
        px(13, cy + 1, "#a8e8ff");
        px(17, cy + 1, "#a8e8ff");
      }
    }
    // 左槽の透明水面のきらめき
    const lx = 6 + (Math.floor(f / 6) % 4);
    px(lx, 12, "#ffffff");

    // 絵筆（くるりと揺れながら水に入る）
    const sway = Math.round(Math.sin(f * Math.PI / 9));
    // 水中の筆先（透け感表現）
    px(15 + sway, 13, "#1f3e6e");
    px(15 + sway, 14, "#245491");
    px(15, 12, "#1c355c");

    // 金属口金
    px(15, 11, "#1c355c");
    px(16, 10, "#e6f0fa");
    px(16, 9, "#b8c7d9");
    px(17, 9, "#8ba0b8");

    // 木の柄（明るい木肌で右上までくっきり）
    const tx = sway > 0 ? 1 : 0;
    px(16 + tx, 8, "#d99252");
    px(17 + tx, 7, "#b56c34");
    px(17 + tx, 8, "#8c4f24");
    px(18 + tx, 6, "#d99252");
    px(18 + tx, 5, "#b56c34");
    px(19, 4, "#e6a868");
    px(19, 3, "#b56c34");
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
return brush_pen_water_cup_8bit;
},
function(){
const brass_oil_wick_trimmer_8bit = (() => {
  // 蝋燭の芯を切る皿付きハサミ　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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

  function ring(cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d >= r - 0.8 && d <= r + 0.35) {
          px(cx + dx, cy + dy, dy < 0 ? "#f7cc54" : "#9c6618");
          if (dx === -1 && dy === -2) px(cx + dx, cy + dy, "#fff2a8");
        }
      }
    }
  }

  function scene(f) {
    // チョキンと開閉する動き（8-14でしっかり閉じる）
    const open = (f >= 8 && f <= 14) ? 0 : (f >= 5 && f <= 17) ? 1 : 2;
    const hShift = open === 2 ? -1 : 0;

    // 左下の指穴ハンドル2つ
    ring(5, 8 + hShift, 2);
    ring(6, 16, 2);

    // 支点へ向かう真鍮の柄
    line(7, 9 + hShift, 11, 12, "#d99d2b");
    line(7, 10 + hShift, 11, 13, "#9c6618");
    line(8, 15, 11, 12, "#f7cc54");
    line(8, 16, 12, 13, "#9c6618");

    // 受け皿（下刃の片側）
    for (let y = 7; y <= 14; y++) {
      for (let x = 13; x <= 19; x++) {
        if (x + y >= 21 && x + y <= 29) {
          const edge = (x === 19 || y === 14 || x + y === 29);
          px(x, y, edge ? "#9c6618" : "#d99d2b");
        }
      }
    }
    // 受け皿の内側の窪み（広く見せて芯先を際立たせる）
    for (let y = 9; y <= 12; y++) {
      for (let x = 14; x <= 17; x++) {
        if (x + y >= 23 && x + y <= 27) px(x, y, "#4a3326");
      }
    }
    line(14, 14, 19, 12, "#6e4710");

    // 上刃（開閉）
    const tipY = 6 - open;
    const tipX = open === 0 ? 19 : 18;
    line(12, 11, tipX, tipY, "#fff2a8");
    line(12, 12, tipX, tipY + 1, "#d99d2b");
    line(13, 12, tipX - 1, tipY + 2, "#9c6618");

    // 支点と真鍮の走る光沢
    const glintX = 8 + (Math.floor(f / 2) % 10);
    if (glintX >= 9 && glintX <= 16) px(glintX, 12 - Math.floor((glintX - 9) * 0.6), "#ffffff");
    px(11, 12, "#fff2a8");
    px(12, 12, "#9c6618");

    // 切られた黒い芯先が皿へ落ちて納まる（＋小さな白い閃光）
    if (f < 7) {
      px(17, 5, "#1c1418");
      px(18, 4, "#3a2c32");
    } else if (f < 10) {
      px(16, 8, "#1c1418");
      px(17, 8, "#3a2c32");
      dot(19, 4, "#ffffff");
      if (f === 8) dot(20, 5, "#fff2a8");
      if (f === 9) dot(18, 3, "#fff2a8");
    } else if (f < 16) {
      px(15, 10, "#1c1418");
      px(16, 10, "#3a2c32");
      px(15, 11, "#2a1f24");
    } else {
      const puff = f - 16;
      px(15, 11, "#1c1418");
      px(16, 11, "#2a1f24");
      if (puff < 4) dot(16 + (puff % 2), 9 - Math.floor(puff / 2), "#cfd6e0");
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
return brass_oil_wick_trimmer_8bit;
},
function(){
const archimedes_screw_lab_8bit = (() => {
  // 水を運ぶ透明なアルキメデスの螺旋　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    const phase = (f / N) * 4;

    // 左下の給水トレイ（青い水）
    for (let x = 3; x <= 8; x++) {
      px(x, 14, "#6fd4ff");
      px(x, 15, "#2f8be0");
      px(x, 16, "#1b5ca8");
      px(x, 17, "#1b5ca8");
    }
    px(4 + (Math.floor(f / 4) % 3), 14, "#eefaff");

    // 右の受けビーカー
    for (let y = 11; y <= 17; y++) {
      px(15, y, "#8ec2e8");
      px(20, y, "#8ec2e8");
      for (let x = 16; x <= 19; x++) {
        px(x, y, y >= 13 ? (y >= 15 ? "#2f8be0" : "#6fd4ff") : "#d9f2ff");
      }
    }
    px(16 + (Math.floor(f / 3) % 3), 13, "#eefaff");

    // 木製フレームの台座と支柱
    for (let x = 3; x <= 20; x++) {
      px(x, 18, "#b37243");
      px(x, 19, "#87502d");
      px(x, 20, "#522f1a");
    }
    for (let y = 8; y <= 17; y++) px(14, y, "#87502d");

    // 透明な斜め筒＋くっきり見える螺旋の帯（紺・青・透明白）
    for (let s = 0; s <= 11; s++) {
      const cx = 5 + s;
      const cy = 15 - s;
      // 外側ガラス壁
      px(cx - 2, cy - 1, "#d9f2ff");
      px(cx - 1, cy - 2, "#b5ddf5");
      px(cx + 1, cy + 2, "#8ec2e8");
      px(cx + 2, cy + 1, "#b5ddf5");

      // 螺旋に沿って上へ運ばれる青い水塊
      const m = (s - phase + 12) % 4;
      const isDarkRib = (m < 1.15);
      const isWater = (m >= 1.15 && m < 2.65);

      for (let o = -1; o <= 1; o++) {
        let c = "#e3f5ff";
        if (isDarkRib) c = o === 0 ? "#18427d" : "#2560ab";
        else if (isWater) c = o <= 0 ? "#48b9f5" : "#267dd1";
        else if (o === 0) c = "#9ecde8";
        px(cx + o, cy, c);
      }
      px(cx, cy - 1, isDarkRib ? "#18427d" : isWater ? "#8ae2ff" : "#ffffff");
      px(cx, cy + 1, isDarkRib ? "#18427d" : isWater ? "#267dd1" : "#b5ddf5");
    }

    // 上部の真鍮リングと回転ハンドル（赤）
    line(15, 3, 18, 6, "#ffe278");
    line(14, 4, 17, 7, "#c98a1c");
    const angle = f * Math.PI / 6;
    const kx = 19 + Math.round(Math.cos(angle));
    const ky = 4 + Math.round(Math.sin(angle));
    px(18, 4, "#e0a830");
    px(kx, Math.max(2, ky), "#d9452b");
    px(Math.min(20, kx), Math.max(2, ky - 1), "#ff7e5f");

    // 吐き出し口からビーカーへ落ちる水筋
    for (let y = 7; y <= 13; y++) {
      const drop = (y + Math.floor(f / 2)) % 3 !== 0;
      px(17, y, drop ? "#6fd4ff" : "#eefaff");
    }
    if (f % 6 < 3) px(18, 12, "#eefaff");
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
return archimedes_screw_lab_8bit;
},
function(){
const kite_maker_artisan_8bit = (() => {
  // 竹骨を組む笑顔の凧職人　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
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

  const PAL = {
    H: "#2c2433", W: "#f5f5fa",
    s: "#f5bfa0", c: "#e8847a", d: "#c98569", m: "#a8443e",
    N: "#4468a6", n: "#2b447a", D: "#1a284d",
    p: "#25202e", b: "#d6b174", o: "#9c7840",
    R: "#d9342b", Y: "#f5c142", C: "#fff7e6"
  };

  const ARTISAN = [
    "..HHHHH..",
    ".WWWWWWW.",
    ".sHsssHs.",
    ".scsmsds.",
    "..ssWss..",
    ".NNnWnNN.",
    "NnnNWnnnN",
    "sbnnWnns.",
    "obbbWbbb.",
    ".nNNNNNn.",
    ".nDD.DDn.",
    ".ppp.ppp.",
    ".ooo.ooo."
  ];

  const KITE = [
    "YYYYYYY",
    "YCRCRCY",
    "YRRYYRY",
    "YCYRRYC",
    "YRRYYRY",
    "YCRCRCY",
    "YYYYYYY"
  ];

  function scene(f) {
    const sway = Math.sin(f * Math.PI / 9);
    const kiteY = sway > 0.35 ? 4 : 5;
    const bodyY = 7;

    // 左側の笑顔の凧職人（紺の作務衣）
    art(3, bodyY, ARTISAN, PAL);
    // あご周りの肌をすっきり笑顔に見せる
    px(6, bodyY + 4, "#f5bfa0");
    px(7, bodyY + 4, "#f5bfa0");
    px(8, bodyY + 4, "#f5bfa0");
    // 笑顔の目まばたき
    if (f >= 28 && f <= 31) {
      px(5, bodyY + 2, "#c98569");
      px(9, bodyY + 2, "#c98569");
    }
    // 手元の細い竹ひご
    px(11, bodyY + 8, "#d6b174");
    px(12, bodyY + 7, "#9c7840");

    // 右上に掲げた赤い絵柄の和凧
    art(13, kiteY, KITE, PAL);
    px(16, kiteY + 3, "#fff7e6");

    // 風にふわりと揺れる赤い紙ひもの尾（2本）
    for (let k = 0; k < 6; k++) {
      const w1 = Math.round(Math.sin(f * Math.PI / 9 - k * 0.85) * 1.1);
      const w2 = Math.round(Math.sin(f * Math.PI / 9 - k * 0.85 + 0.65) * 1.1);
      const ty = kiteY + 7 + k;
      px(14 + w1, ty, k % 2 === 0 ? "#d9342b" : "#f5f5fa");
      px(18 + w2, ty, k % 2 === 0 ? "#f5f5fa" : "#d9342b");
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
return kite_maker_artisan_8bit;
},
function(){
const canola_train_embankment_8bit = (() => {
  // 菜の花の土手を走る春の線路　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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

  function inFrame(x, y) {
    if (x < 3 || x > 20 || y < 3 || y > 20) return false;
    if ((x === 3 || x === 20) && (y === 3 || y === 20)) return false;
    return true;
  }

  function scene(f) {
    const cloudShift = Math.floor(f / 12) % 4;
    const wave = f * Math.PI / 12;

    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        if (!inFrame(x, y)) continue;

        if (y <= 8) {
          // 青空
          let c = y <= 4 ? "#2c7cd9" : y <= 6 ? "#5caef2" : "#9ad6ff";
          // 白い雲
          const cx1 = 5 + cloudShift;
          const cx2 = 15 + ((cloudShift + 1) % 3);
          if ((y === 5 && x >= cx1 && x <= cx1 + 3) || (y === 6 && x >= cx1 - 1 && x <= cx1 + 4)) c = y === 6 ? "#d5eaf8" : "#f7fbff";
          if ((y === 4 && x >= cx2 && x <= cx2 + 2) || (y === 5 && x >= cx2 - 1 && x <= cx2 + 3)) c = y === 5 ? "#d5eaf8" : "#f7fbff";
          px(x, y, c);
        } else if (y === 9 || (y === 10 && x >= 4 && x <= 14)) {
          // 遠くの緑の丘と小さな紅白信号機
          let c = (x >= 5 && x <= 11 && y === 9) ? "#569c52" : "#2f6e3a";
          if (y === 9 && x > 14) c = "#9ad6ff";
          px(x, y, c);
        } else {
          // 両側の菜の花畑（大きな黄色の花波）
          const dist = Math.abs(x - 11.5);
          const ripple = Math.sin(wave - y * 0.65 - dist * 0.45);
          let c = "#f0be1a";
          if (ripple > 0.45) c = "#fff699";
          else if (ripple > 0.05) c = "#ffe44d";
          else if (ripple < -0.55) c = "#c48e12";
          if (y >= 17 && (x + y) % 5 === 0 && ripple < 0.2) c = "#438534";
          px(x, y, c);
        }
      }
    }

    // 奥の信号柱（紅白）
    px(15, 7, "#d9382e");
    px(15, 8, "#f7fbff");
    px(15, 9, "#d9382e");
    px(15, 10, "#f7fbff");

    // 真っ直ぐ奥へ伸びる線路（砂利・枕木・鉄レール）
    for (let y = 10; y <= 20; y++) {
      const t = (y - 10) / 10;
      const half = 0.8 + t * 3.4;
      const xl = Math.round(11.5 - half);
      const xr = Math.round(11.5 + half);
      for (let x = xl; x <= xr; x++) {
        if (!inFrame(x, y)) continue;
        let c = "#8c857d";
        if (y % 2 === 0 && x > xl && x < xr) c = "#61422e";
        else if ((x + y) % 3 === 0) c = "#6b645d";
        px(x, y, c);
      }
      // レール本体＋流れる陽の光
      const glint = (y === 20 - (Math.floor(f / 2) % 10));
      if (inFrame(xl, y)) px(xl, y, glint ? "#ffffff" : "#d4e0ed");
      if (inFrame(xr, y)) px(xr, y, glint ? "#ffffff" : "#d4e0ed");
      if (y >= 16) {
        if (inFrame(xl + 1, y)) px(xl + 1, y, "#6b7a8c");
        if (inFrame(xr - 1, y)) px(xr - 1, y, "#6b7a8c");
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
return canola_train_embankment_8bit;
},
function(){
const brass_pendulum_wall_sun_8bit = (() => {
  // 太陽の振り子が揺れる壁掛け飾り　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    const cx = 11.5, cy = 8;

    // 太陽型の黄金放射線（8方向・巡回で輝く）
    const activeRay = Math.floor(f / 4.5) % 8;
    for (let i = 0; i < 8; i++) {
      const ang = i * Math.PI / 4 - Math.PI / 2;
      const tipX = Math.round(cx + Math.cos(ang) * 5.8);
      const tipY = Math.round(cy + Math.sin(ang) * 5.2);
      const baseX = Math.round(cx + Math.cos(ang) * 3.8);
      const baseY = Math.round(cy + Math.sin(ang) * 3.8);
      const c = i === activeRay ? "#fff4a8" : (i % 2 === 0 ? "#f5c142" : "#c9881c");
      line(baseX, baseY, tipX, tipY, c);
      if (i === 0 || i === 4) px(tipX + 1, tipY, i === activeRay ? "#fff4a8" : "#f5c142");
    }

    // 振り子のロッドと丸い黄金ボブ（ゆったり左右へ揺れる）
    const swing = Math.sin(f * Math.PI / 18);
    const bobX = Math.round(11.5 + swing * 3.2);
    const bobY = 19;
    line(11, 12, bobX, bobY - 1, "#c9881c");
    line(12, 12, bobX, bobY - 1, "#f5c142");
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          let c = "#f5c142";
          if (dx === -1 && dy <= 0) c = "#fff099";
          if (dx === 1 || dy === 1) c = "#855110";
          px(bobX + dx, bobY + dy, c);
        }
      }
    }

    // 太陽時計の外縁（真鍮）と明るい文字盤
    for (let y = 4; y <= 12; y++) {
      for (let x = 7; x <= 16; x++) {
        const d = Math.hypot((x - cx) / 1.05, y - cy);
        if (d <= 4.35 && d >= 3.55) {
          px(x, y, y < cy ? "#f5c142" : "#c9881c");
        } else if (d < 3.55) {
          px(x, y, d > 2.9 ? "#e3d3b5" : "#fffaf0");
        }
      }
    }
    // くっきり読める針（10時10分の時計表情）
    px(11, 8, "#38231a"); px(12, 8, "#38231a");
    px(10, 7, "#38231a");
    px(13, 7, "#38231a");
    px(14, 6, "#38231a");
    // 12時・6時・3時・9時の小さな点
    px(11, 5, "#b3905e");
    px(12, 11, "#b3905e");
    // 秒針のように小さく刻む赤金アクセント
    const tick = Math.floor(f / 9) % 4;
    const tPos = [[11, 6], [13, 8], [11, 10], [9, 8]][tick];
    px(tPos[0], tPos[1], "#c9881c");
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
return brass_pendulum_wall_sun_8bit;
},
function(){
const persimmon_autumn_twig_8bit = (() => {
  // 葉を落とした枝に実る熟れ柿二個　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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

  function persimmon(cx, cy, sheen) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx * 0.92, dy * 1.05);
        if (d <= 3.35) {
          let c = "#eb6e1a";
          if (dx <= -1 && dy <= -1) c = "#ff9b2e";
          if (dx === -2 + sheen && dy === -1) c = "#fff0a8";
          if (dx >= 1 || dy >= 2) c = "#b84014";
          px(cx + dx, cy + dy, c);
        }
      }
    }
    // 柿のヘタ（濃いオリーブ色）
    px(cx - 2, cy - 3, "#586e2d");
    px(cx - 1, cy - 3, "#3b4d1d");
    px(cx, cy - 3, "#586e2d");
    px(cx + 1, cy - 3, "#3b4d1d");
    px(cx, cy - 4, "#3b4d1d");
  }

  function scene(f) {
    // 乾いた秋風で実と紅葉がそっと揺れる
    const swayL = Math.round(Math.sin(f * Math.PI / 24) * 0.95);
    const swayR = Math.round(Math.sin(f * Math.PI / 24 - 0.6) * 0.95);
    const leafDy = Math.round(Math.sin(f * Math.PI / 12) * 0.85);
    const leafDx = Math.sin(f * Math.PI / 24 + 0.8) > 0.5 ? -1 : 0;
    const sheen = (f % 24 >= 8 && f % 24 <= 15) ? 1 : 0;

    // 濃い茶色の小枝
    line(3, 8, 9, 6, "#6e3c26");
    line(3, 9, 9, 7, "#402218");
    line(9, 6, 15, 5, "#995c3c");
    line(9, 7, 15, 6, "#6e3c26");
    line(15, 5, 20, 7, "#6e3c26");
    line(15, 6, 20, 8, "#402218");
    line(6, 7, 5, 4, "#6e3c26");
    line(12, 5, 11, 4, "#995c3c");
    // 茎
    line(9, 7, 9 + swayL, 10, "#402218");
    line(14, 6, 14 + swayR, 8, "#402218");

    // 右奥の熟れ柿・左手前の熟れ柿
    persimmon(14 + swayR, 12, sheen);
    persimmon(9 + swayL, 15, sheen ? 0 : 1);

    // 枝先に残った一枚の紅葉
    const lx = 18 + leafDx;
    const ly = 8 + leafDy;
    px(lx, ly, "#cc3824");
    px(lx + 1, ly, "#f06e28");
    px(lx + 2, ly + 1, "#ffaa40");
    px(lx + 1, ly + 1, "#f06e28");
    px(lx, ly + 1, "#cc3824");
    px(lx + 1, ly + 2, "#a8281c");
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
return persimmon_autumn_twig_8bit;
},
function(){
const argyle_knit_vest_8bit = (() => {
  // ダイヤ柄のトラッドニットベスト　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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

  // 手描きのくっきりしたアーガイルベスト本体（赤・紺・白の菱形が明快に並ぶ）
  const VEST = [
    "..NNn....nNN..",
    "..NWN....NWN..",
    "..NNRn..nRNN..",
    ".NNwRwnnwRwNN.",
    ".NwwRRwwRRwwN.",
    "NnwRRwNNwRRwnN",
    "NNwRRwnnwRRwNN",
    "NRRwRwnnwRwRRN",
    "RRwwRWWWWwRRwR",
    "wRRwWWRRWWwRRw",
    "NNwRWWRRWWwRNN",
    "nnNwwWwwWwwNnn",
    "nNNwRRwwRRwNNn",
    "NNNwRRnnRRwNNN",
    ".nnRRRRRRRRnn.",
    ".NnNnNnNnNnNn."
  ];

  const PAL = {
    N: "#263e6e", n: "#182647",
    R: "#ad2e40", r: "#7a1e2e",
    W: "#f2ebe1", w: "#d9cfc1"
  };

  function scene(f) {
    // 温かく呼吸するような微細な揺れ＋編み目を走る柔らかい光沢
    const lift = (f >= 7 && f <= 13) ? -1 : 0;
    const waveY = 4 + (f / N) * 16;

    VEST.forEach((row, j) => {
      const y = 4 + j;
      const yy = y + (j <= 11 ? lift : 0);
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        // 呼吸の温かなハイライト波
        if (Math.abs(y - waveY) < 1.25) {
          if (ch === "R") c = "#e05868";
          else if (ch === "W") c = "#ffffff";
          else if (ch === "N") c = "#3c5e99";
        }
        // 右側陰影
        if (i >= 11 && j >= 4 && j <= 13) {
          if (ch === "R") c = "#7a1e2e";
          else if (ch === "W") c = "#d1c6b8";
          else if (ch === "N") c = "#182647";
        }
        px(5 + i, yy, c);
      }
    });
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
return argyle_knit_vest_8bit;
},
function(){
const smart_egg_incubator_8bit = (() => {
  // 温める小型の卓上ふ化器　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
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

  function egg(cx, cy, warmTop, tilt) {
    // 1つずつ丸みのある白い卵としてくっきり分離
    px(cx + tilt, cy, warmTop ? "#ffe0c7" : "#ffffff");
    px(cx - 1, cy + 1, "#ffffff");
    px(cx, cy + 1, warmTop ? "#fff0e0" : "#fcfaf5");
    px(cx + 1, cy + 1, "#d1c5b6");
    px(cx - 1, cy + 2, "#fcfaf5");
    px(cx, cy + 2, "#ebe2d5");
    px(cx + 1, cy + 2, "#b8a898");
    px(cx - 1, cy + 3, "#d1c5b6");
    px(cx, cy + 3, "#b8a898");
    px(cx + 1, cy + 3, "#9e8f80");
  }

  function scene(f) {
    const heat = 0.5 + 0.5 * Math.sin(f * Math.PI / 12);
    const warmBright = heat > 0.6;
    const tiltM = (f >= 12 && f <= 16) ? (f % 2 === 0 ? -1 : 1) : 0;
    const tiltL = (f >= 4 && f <= 6) ? 1 : 0;

    // 透明ドームの背景
    for (let y = 4; y <= 13; y++) {
      const half = y === 4 ? 3 : y === 5 ? 5 : y === 6 ? 6 : 7;
      for (let x = 11 - half + 1; x <= 12 + half - 1; x++) {
        let c = "#cce9fa";
        if (y <= 7 && heat > 0.45 && x >= 8 && x <= 15) c = "#ffe5d6";
        if (x === 11 - half + 1 || x === 12 + half - 1 || y === 4) c = "#7cb5db";
        px(x, y, c);
      }
    }

    // 上部中央の赤い保温灯（優しく明滅）
    const lampMain = warmBright ? "#ffb366" : heat > 0.35 ? "#ff4d2e" : "#a8241e";
    px(11, 5, lampMain); px(12, 5, lampMain);
    px(10, 6, "#a8241e"); px(11, 6, warmBright ? "#fff4cc" : "#ff4d2e");
    px(12, 6, warmBright ? "#ffaa66" : "#ff4d2e"); px(13, 6, "#a8241e");

    // 卵の間に濃い陰を入れて三つの卵がハッキリ分かるように配置
    for (let y = 9; y <= 12; y++) {
      px(9, y, "#6e869c");
      px(10, y, "#7a93ab");
      px(13, y, "#7a93ab");
      px(14, y, "#6e869c");
    }
    egg(7, 9, warmBright, tiltL);
    egg(12, 9, heat > 0.4, tiltM);
    egg(16, 9, warmBright, 0);

    // ガラスドーム左上の光沢
    px(6, 7, "#ffffff");
    px(6, 8, "#eefaff");

    // 卵の下のトレイ縁
    for (let x = 5; x <= 18; x++) px(x, 13, "#5e6573");

    // クリーム色の丸いふ化器ベース
    for (let y = 14; y <= 20; y++) {
      const half = y === 20 ? 5 : y === 19 ? 7 : 8;
      for (let x = 12 - half; x <= 11 + half; x++) {
        let c = "#ded1be";
        if (y === 14) c = "#f5ede0";
        else if (y >= 18 || x >= 17) c = "#b5a592";
        px(x, y, c);
      }
    }

    // デジタル表示パネル（穏やかに点滅）
    for (let x = 8; x <= 13; x++) {
      px(x, 16, "#332b30");
      px(x, 17, "#241e22");
    }
    const ledA = f % 8 < 4 ? "#ffd447" : "#ff9b38";
    const ledB = (f + 4) % 8 < 4 ? "#ffe680" : "#ff8c28";
    px(9, 16, ledA); px(11, 16, ledB); px(12, 16, ledA);
    px(9, 17, ledB); px(12, 17, "#ff8c28");
    // 操作ボタン
    px(15, 16, warmBright ? "#ff6854" : "#d94136");
    px(15, 17, "#828c99");
    px(17, 16, "#58a878");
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
return smart_egg_incubator_8bit;
},
function(){
const analog_light_meter_8bit = (() => {
  // 光を測る白い受光球の露出計　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) px(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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
    // 右に伸びる茶色いストラップ
    line(16, 17, 18, 17, "#7d4e38");
    line(18, 17, 19, 13, "#7d4e38");
    line(19, 13, 18, 11, "#4e3022");
    px(17, 18, "#4e3022");

    // 上部の真っ白な半球センサー（滑らかな丸み）
    for (let y = 3; y <= 6; y++) {
      const x0 = y === 3 ? 9 : y === 4 ? 8 : 7;
      const x1 = y === 3 ? 12 : y === 4 ? 13 : 14;
      for (let x = x0; x <= x1; x++) {
        let c = "#fcfcff";
        if (x >= 12) c = "#c8d6e8";
        else if (y === 6) c = "#e4eef7";
        px(x, y, c);
      }
    }
    if (f % 18 < 6) px(9, 4, "#ffffff");

    // 黒い掌サイズの本体
    for (let y = 7; y <= 20; y++) {
      const isCorner = (y === 7 || y === 20);
      for (let x = isCorner ? 6 : 5; x <= (isCorner ? 15 : 16); x++) {
        let c = "#4a5061";
        if (x === 5 || y === 7) c = "#70788c";
        if (x === 16 || y === 20) c = "#2d313d";
        px(x, y, c);
      }
    }

    // 側面の赤い測定スイッチ・緑ランプ
    px(5, 11, "#e6392e");
    px(5, 12, "#a8241e");
    px(13, 8, (f % 12 < 5) ? "#6bf088" : "#2e6b3d");

    // 露出計メーター窓（クリーム白）
    for (let y = 9; y <= 13; y++) {
      for (let x = 7; x <= 14; x++) px(x, y, y === 9 ? "#d9d4cc" : "#f5f2eb");
    }
    px(8, 10, "#70788c"); px(10, 10, "#2d313d"); px(11, 10, "#2d313d"); px(13, 10, "#70788c");

    // 滑らかに振れる赤い針
    const needle = Math.sin(f * Math.PI / 18);
    const tipX = Math.round(10.5 + needle * 2.7);
    line(11, 13, tipX, 10, "#e6392e");
    px(10, 13, "#2d313d"); px(11, 13, "#2d313d");

    // 下部の丸いダイヤル
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.3) {
          let c = "#22252e";
          if (d >= 1.5) c = (dx + dy < 0) ? "#b5bfcc" : "#70788c";
          else if (dx === 0 && dy === 0) c = "#b5bfcc";
          px(11 + dx, 17 + dy, c);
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
return analog_light_meter_8bit;
}
]);
