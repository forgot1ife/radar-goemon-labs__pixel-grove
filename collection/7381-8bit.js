window.pixelBatch("7381-8bit",[
function(){
const resonance_twin_pendulum_8bit = (() => {
  // 共鳴振り子　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function drawBob(cx, cy, pal) {
    // 4x4の丸玉を内側に描き、暗い縁取りで立体感を出す
    const rows = [
      ".KK.",
      "KHHK",
      "KMMK",
      ".DD."
    ];
    const ox = Math.round(cx) - 2, oy = Math.round(cy) - 2;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(ox + i, oy + j, pal[ch]);
      }
    });
    dot(ox + 1, oy, pal.R);
    dot(ox + 2, oy, pal.R);
    dot(ox, oy + 1, pal.R);
    dot(ox + 3, oy + 1, pal.D);
    dot(ox, oy + 2, pal.R);
    dot(ox + 3, oy + 2, pal.D);
    dot(ox + 1, oy + 3, pal.D);
    dot(ox + 2, oy + 3, pal.D);
    // 光沢ハイライト
    dot(ox + 1, oy + 1, pal.S);
    dot(ox + 2, oy + 1, pal.L);
    dot(ox + 1, oy + 2, pal.M);
    dot(ox + 2, oy + 2, pal.d);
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

  const woodPal = {
    L: "#e6aa62", M: "#b87436", D: "#7d4420", d: "#542a16",
    G: "#ffd97a", g: "#c8963c", B: "#d8e0ef", b: "#7b869e"
  };
  const redPal = {
    S: "#ffebe4", L: "#ff8480", M: "#e84048", d: "#aa2030", R: "#5a1424", D: "#3b0c18"
  };
  const bluePal = {
    S: "#ecfcff", L: "#7cd4ff", M: "#3c92e8", d: "#1f54a8", R: "#142c5c", D: "#0e1d3e"
  };

  function scene(f) {
    // 木製の横棒と両柱、台座
    art(3, 4, [
      "GLMMMMMMMMMMMMMMLG",
      "bDddddddddddddddDb",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      ".LM............MD.",
      "LLMMMMMMMMMMMMMMDD",
      "DMMDDDDDGGDDDDDMMD",
      ".dd............dd."
    ], woodPal);
    // 横棒の留め金具
    dot(8, 5, woodPal.G);
    dot(15, 5, woodPal.G);
    // 台座の中央プレート
    dot(10, 19, woodPal.G);
    dot(11, 19, woodPal.G);
    dot(12, 19, woodPal.g);
    dot(13, 19, woodPal.g);

    // 振り子の共鳴往復（赤の揺れが収まると青が大きく揺れる）
    const envPhase = 2 * Math.PI * f / N;
    const osc = Math.sin(2 * Math.PI * 6 * f / N);
    const ampA = 2.6 * (0.5 + 0.5 * Math.cos(envPhase));
    const ampB = 2.6 * (0.5 - 0.5 * Math.cos(envPhase));

    const dxA = Math.round(ampA * osc);
    const dyA = Math.abs(dxA) >= 2 ? -1 : 0;
    const dxB = Math.round(ampB * Math.sin(2 * Math.PI * 6 * f / N - 0.8));
    const dyB = Math.abs(dxB) >= 2 ? -1 : 0;

    // 糸を描いてから玉を重ねる
    const bxA = 8 + dxA, byA = 14 + dyA;
    const bxB = 15 + dxB, byB = 14 + dyB;
    line(8, 6, bxA, byA - 1, "#3a2e40");
    line(15, 6, bxB, byB - 1, "#3a2e40");

    // 大きく揺れている側に控えめな動き線
    if (Math.abs(dxA) >= 2) {
      const side = dxA > 0 ? -1 : 1;
      dot(bxA + side * 3, byA - 1, "#ffc2a8");
      dot(bxA + side * 3, byA, "#f07a72");
    }
    if (Math.abs(dxB) >= 2) {
      const side = dxB > 0 ? -1 : 1;
      dot(bxB + side * 3, byB - 1, "#c8f2ff");
      dot(bxB + side * 3, byB, "#58b0f0");
    }

    drawBob(bxA, byA, redPal);
    drawBob(bxB, byB, bluePal);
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
return resonance_twin_pendulum_8bit;
},
function(){
const lava_rope_pahoehoe_pad_8bit = (() => {
  // 縄状溶岩の岩床　12fps・48コマ
  const S = 24, N = 48;
  const K = "#201124";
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 息づくような熱い橙〜黄の明滅
    const b = 0.5 + 0.5 * Math.sin(2 * Math.PI * f / N);
    const Y = b > 0.65 ? "#fff6a8" : b > 0.3 ? "#ffd848" : "#ff8e28";
    const O = b > 0.6 ? "#ffa028" : b > 0.25 ? "#f45c20" : "#c83020";
    const R = b > 0.55 ? "#d83024" : "#841c28";
    const pal = {
      H: "#9a82b4", h: "#6c5488", M: "#48345e", D: "#302044", d: "#201430",
      Y, O, R
    };
    // ゴツゴツした岩縁＋縄状の光沢稜線＋Y字に走る溶岩の割れ目
    art(3, 5, [
      ".....HHhh..hHH....",
      "...HHhMMhhhMMhH...",
      "..hMMhMMhRhMMhMh..",
      ".hMhORMMROYRMMhMh.",
      "HMMhOOYRYOORMMMhMH",
      "hMMMhROYOOROhMMhMD",
      "DhMMhMROORhMhMMMDd",
      "DDhMMhhOORMMhMMMDd",
      "dDDMhMMROMMMhMDdDd",
      "dDDdDMhRDMdDMDDdd.",
      ".ddDdDDMDdDDDdDd..",
      "..dd.dDDdDDd.dd...",
      "......dd..dd......"
    ], pal);
    // 熱いY字の中心をよりくっきり輝かせる
    dot(11, 9, Y);
    dot(10, 9, O);
    dot(11, 10, O);
    dot(12, 8, Y);
    dot(8, 8, O);
    // 縄状の艶ハイライトをゆっくり巡らせる
    const glint = (f >> 4) % 3;
    if (glint === 0) dot(8, 6, "#c8b2e0");
    if (glint === 1) dot(15, 7, "#c8b2e0");
    if (glint === 2) dot(6, 10, "#b498cc");

    // 割れ目から昇る小さな火の粉（枠内）
    const p1 = (f + 4) % 24;
    if (p1 < 9) {
      dot(11 + (p1 > 4 ? 1 : 0), 7 - Math.floor(p1 / 3), p1 < 5 ? "#ffe868" : "#ff6828");
    }
    const p2 = (f + 16) % 24;
    if (p2 < 8) {
      dot(9 - (p2 > 3 ? 1 : 0), 6 - Math.floor(p2 / 3), p2 < 4 ? "#fff4a8" : "#ff7e28");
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
return lava_rope_pahoehoe_pad_8bit;
},
function(){
const capsule_chute_drop_8bit = (() => {
  // ガチャカプセルの滑り台　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function drawCapsule(cx, cy, phase) {
    // くっきり丸い赤白ツートンカプセル（4状態回転）
    const R = "#ec3840", r = "#b41e2c", W = "#ffffff", S2 = "#cce6ee", H = "#ff9ca0", rim = "#281628";
    const lay = [
      [[R, R], [W, S2]],
      [[R, W], [r, S2]],
      [[W, S2], [r, R]],
      [[S2, R], [W, r]]
    ][phase % 4];
    dot(cx - 1, cy - 2, rim); dot(cx, cy - 2, rim);
    dot(cx - 2, cy - 1, rim); dot(cx + 1, cy - 1, rim);
    dot(cx - 2, cy, rim);     dot(cx + 1, cy, rim);
    dot(cx - 1, cy + 1, rim); dot(cx, cy + 1, rim);
    dot(cx - 1, cy - 1, lay[0][0]); dot(cx, cy - 1, lay[0][1]);
    dot(cx - 1, cy, lay[1][0]);     dot(cx, cy, lay[1][1]);
    if (phase % 4 === 0) dot(cx - 1, cy - 1, H);
    else if (phase % 4 === 1) dot(cx, cy - 1, W);
    else if (phase % 4 === 2) dot(cx - 1, cy - 1, W);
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

  const pal = {
    L: "#b0f0ec", M: "#5cb8be", D: "#2c7482",
    C: "#f6ecd8", c: "#cbbca0", s: "#8d7e6c",
    k: "#2e2030", B: "#82dce2", b: "#3c9aa8",
    R: "#e23c42", W: "#f8fcff", g: "#485868"
  };

  function scene(f) {
    // ミント枠のアーチ口＋クリーム色の支柱＋ゆるやかなカーブ滑り台＋水平の出口トレー
    art(3, 4, [
      "LLLLLL............",
      "LMMMML............",
      "LMkkML............",
      "LMkkMLL...........",
      "LMkkMBBL..........",
      "LMkkMBBBL.........",
      "LCcMMMBBBL........",
      "LCcsMMMBBBL.......",
      "LCcsDMMMBBBL......",
      "LCcs.DMMMBBBL.....",
      "LCcs..DMMMBBBL....",
      "LCcs...DDMMBBBBLL.",
      "LCcs....DDMMBBBWWR",
      "LCcs.....DDMMBWWWR",
      "LCcs......DDgggggg",
      "LCcs.......DDDDDDD"
    ], pal);

    // 滑り台の凹カーブ軌道（左上アーチ口 → 右下水平トレー）
    const path = [
      [6, 9], [7, 10], [8, 11], [9, 12], [10, 13],
      [11, 14], [12, 15], [13, 16], [14, 16], [15, 16],
      [16, 16], [17, 16], [18, 16]
    ];

    if (f < 8) {
      // アーチ口からひょっこり顔を出して揺れる
      drawCapsule(6, 8 + (f % 4 < 2 ? 0 : 1), 0);
    } else if (f < 30) {
      // 滑り台をころんと転がり落ちる
      const idx = Math.min(path.length - 1, Math.floor((f - 8) * path.length / 22));
      const [cx, cy] = path[idx];
      drawCapsule(cx, cy, Math.floor((f - 8) / 2));
    } else if (f < 42) {
      // 出口トレーに着地して弾み、星光がぱっと弾ける
      const local = f - 30;
      const bounce = local < 3 ? -1 : 0;
      drawCapsule(18, 16 + bounce, 2);
      if (local >= 1 && local <= 8) {
        const d = local <= 3 ? 2 : 3;
        dot(18 + d, 15 - d, local <= 4 ? "#fff8b0" : "#ffd048");
        dot(18 - d, 15 - d, local <= 4 ? "#ffffff" : "#80f0ff");
        dot(19, 12, "#fff8d0");
        dot(15, 13, "#ffe058");
      }
    } else {
      drawCapsule(18, 16, 2);
      if (f < 45) dot(20, 13, "#fff4a8");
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
return capsule_chute_drop_8bit;
},
function(){
const wooden_sorting_bus_toy_8bit = (() => {
  // 木製型はめバス　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const busPal = {
    B: "#80bcff", b: "#3c7ee0", d: "#224a98",
    Y: "#ffec84", y: "#f4c83c", o: "#c88e1c",
    G: "#d8f2ff", g: "#78b4e0",
    t: "#e64848", h: "#fff8a8",
    r: "#ff8088", R: "#cc3442", m: "#f8b4b8"
  };

  function scene(f) {
    // 軽快な走行の1px揺れ
    const hop = (f % 12 === 3 || f % 12 === 4) ? -1 : 0;
    const by = 8 + hop;

    // 屋根からひょっこり顔を出す赤い星ブロック
    const starLift = Math.round(1.5 * (0.5 - 0.5 * Math.cos(2 * Math.PI * f / N)));
    const sy = by - 4 - starLift;
    art(9, sy, [
      "..m..",
      ".rRr.",
      "rRrRr",
      ".rRr."
    ], busPal);
    dot(11, sy + 1, "#ffd0d4");

    // 黄色と青の木製バス本体（右向き・4pxの黄色い側面に型穴3種）
    art(3, by, [
      "..BBBBBBBBBBBBBB..",
      ".BbbbbbbbbbbbbbbB.",
      "YyyyyyyyyyyyyyGGy.",
      "YyyyyyyyyyyyyyGGy.",
      "Yyyyyyyyyyyyyyggy.",
      "Yyyyyyyyyyyyyyyyyh",
      "tbbbbbbbbbbbbbbbdd",
      "bdddWWWWbdddWWWWdd"
    ], busPal);

    // 側面の丸・三角・四角の型抜き穴（1px余白でくっきり分離）
    const hole = "#2a1c2a";
    // 左：丸（2x2に明るい内縁）
    dot(5, by + 3, hole); dot(6, by + 3, hole);
    dot(5, by + 4, hole); dot(6, by + 4, hole);
    dot(4, by + 3, "#e8a828"); dot(7, by + 4, "#ffe87c");
    // 中：三角（上1点＋下3点）
    dot(9, by + 3, hole);
    dot(8, by + 4, hole); dot(9, by + 4, hole); dot(10, by + 4, hole);
    dot(9, by + 2, "#ffe87c");
    // 右：四角（高さ3pxの縦長または2x2くっきり枠＋暗影）
    dot(12, by + 2, hole); dot(13, by + 2, hole);
    dot(12, by + 3, hole); dot(13, by + 3, hole);
    dot(12, by + 4, hole); dot(13, by + 4, hole);

    // 車体にしっかり収まる前後タイヤ（くるくる回るハブ）
    const spin = Math.floor(f / 3) % 4;
    const drawWheel = (wx, wy) => {
      const tire = "#241928", hub = "#ffe888", hub2 = "#d89228";
      // 外周（gに入れて外枠を一体化）
      art(wx, wy, [
        "TTTT",
        "THHT",
        "THHT",
        ".TT."
      ], { T: tire, H: hub });
      const sp = [[1, 1], [2, 1], [2, 2], [1, 2]][spin];
      dot(wx + 1, wy + 1, hub); dot(wx + 2, wy + 1, hub);
      dot(wx + 1, wy + 2, hub); dot(wx + 2, wy + 2, hub);
      dot(wx + sp[0], wy + sp[1], hub2);
    };
    drawWheel(5, 15);
    drawWheel(14, 15);

    // 星が顔を出している間のきらめき
    if (starLift >= 1 && f % 8 < 4) dot(14, sy + 1, "#fff8b0");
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
return wooden_sorting_bus_toy_8bit;
},
function(){
const mirror_prism_wand_8bit = (() => {
  // プリズム魔法杖　12fps・48コマ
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

  function scene(f) {
    // 銀の柄（左下から右上へ斜め）
    const W = "#e8f2ff", M = "#9eb0d0", D = "#5a6c94", B = "#4e6ad8", G = "#ffe46c", g2 = "#d4982c";
    const shaft = [
      [5, 19, W], [4, 18, M], [5, 18, W], [6, 18, D],
      [6, 17, W], [5, 17, B], [7, 17, D],
      [7, 16, W], [6, 16, M], [8, 16, D],
      [8, 15, W], [7, 15, B], [9, 15, D],
      [9, 14, W], [8, 14, M], [10, 14, D],
      [10, 13, W], [9, 13, B], [11, 13, D],
      [11, 12, W], [10, 12, M], [12, 12, D],
      // 金の受け口
      [11, 11, G], [12, 11, G], [13, 11, g2],
      [12, 10, g2], [13, 10, G]
    ];
    for (const [x, y, c] of shaft) px(x, y, c);

    // 細い金の輪（斜め楕円）
    const ring = [
      [11, 9], [11, 8], [12, 7], [13, 6], [14, 5],
      [15, 5], [16, 5], [17, 6], [18, 7], [18, 8],
      [17, 9], [16, 10], [15, 10], [14, 10]
    ];
    for (let i = 0; i < ring.length; i++) {
      const [rx, ry] = ring[i];
      const glint = (i + Math.floor(f / 3)) % ring.length === 0;
      px(rx, ry, glint ? "#fff8b8" : i % 3 === 0 ? g2 : G);
    }

    // 回転する八面体プリズム水晶
    const bob = (Math.floor(f / 12) % 2 === 0) ? 0 : -1;
    const spin = Math.floor(f / 4) % 4;
    const palettes = [
      ["#ffffff", "#98f4ff", "#4cb8f4", "#b8a0ff"],
      ["#f0ffff", "#b8a0ff", "#ffffff", "#68e8f8"],
      ["#b8f8ff", "#ffffff", "#98d8ff", "#f8a8e8"],
      ["#ffffff", "#78e8e0", "#c8a8ff", "#58a8f0"]
    ];
    const [c0, c1, c2, c3] = palettes[spin];
    const cy = 7 + bob;
    // ひし形多面体
    px(14, cy - 2, c0); px(15, cy - 2, c1);
    px(13, cy - 1, c1); px(14, cy - 1, c0); px(15, cy - 1, c2); px(16, cy - 1, c1);
    px(13, cy, c2);     px(14, cy, c0);     px(15, cy, c3);     px(16, cy, c2);
    px(14, cy + 1, c3); px(15, cy + 1, c2);

    // 七色の小さな光粒がふわりと瞬く（枠内 x=2..21, y=2..21）
    const colors = ["#ff8cd4", "#ffe868", "#70f4c4", "#78d8ff", "#c498ff", "#ffaa78"];
    const spots = [
      [10, 4], [19, 3], [20, 9], [16, 13], [9, 9], [14, 2]
    ];
    for (let i = 0; i < spots.length; i++) {
      const phase = (f + i * 8) % 24;
      if (phase >= 14) continue;
      const [sx, sy] = spots[i];
      const c = colors[(i + Math.floor(f / 6)) % colors.length];
      dot(sx, sy, phase < 4 ? "#ffffff" : c);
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
return mirror_prism_wand_8bit;
},
function(){
const wooden_mitre_box_guide_8bit = (() => {
  // 木製マイター箱　12fps・36コマ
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
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const woodPal = {
    L: "#f4d6a2", M: "#d09c60", D: "#9a6838", d: "#684222",
    g: "#3b2316", W: "#fbe8c0", w: "#c89050"
  };
  const sawPal = {
    H: "#f4f8ff", S: "#c0d0e8", s: "#7888a4",
    h: "#d4703e", r: "#8c4020", k: "#5c2614"
  };

  function scene(f) {
    // 銀の鋸が斜めガイド溝に沿ってすっと滑る
    const slide = Math.round(1.4 * Math.sin(2 * Math.PI * f / N));
    const sx = 6 + slide;
    const sy = 4 + (slide > 0 ? 0 : 1);

    // 鋸の刃（直線エッジの矩形刃＋右上の木製ハンドル）
    art(sx, sy, [
      "........hhrk",
      ".HHHHHHHHhrr",
      ".SSSSSSSShrk",
      ".SSSSSSsshh.",
      ".SSSSssss...",
      ".SSssss....."
    ], sawPal);

    // 角の立った白木U字マイター箱（斜め切り溝3本）
    art(3, 10, [
      ".LLLLLLLLLLLLL....",
      "LLWWgWWgWWgMMML...",
      "LMLLgLLgLLgMMMMD..",
      "LMLLgLLgLLgMMMMDd.",
      "LMMMgMMgMMgMMMMDd.",
      "LMMMgMMgMMgMMMMDd.",
      "LMMMgMMgMMgMMMMDd.",
      "LDDDgDDgDDgDDDDDd.",
      ".dddgddgddgddddd.."
    ], woodPal);

    // ガイド溝の中を通る銀の刃先ハイライト
    dot(7, 11, "#f0f6ff");
    dot(7, 12, "#bccce4");
    dot(10, 11, "#3b2316");
    dot(13, 11, "#3b2316");
    // 箱右側の小木片（切り口が見える）
    dot(15, 11, "#fbe8c0"); dot(16, 11, "#d09c60");
    dot(15, 12, "#d09c60"); dot(16, 12, "#9a6838");

    // 挽きくずが溝からこぼれる
    if (slide >= 1) {
      const p = f % 6;
      dot(9, 14 + Math.min(3, Math.floor(p / 2)), "#fff2c0");
      if (p >= 2) dot(11, 13 + Math.min(3, Math.floor((p - 2) / 2)), "#e8be7c");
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
return wooden_mitre_box_guide_8bit;
},
function(){
const hand_call_me_gesture_8bit = (() => {
  // もしもしの手　12fps・24コマ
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    n: "#fff2ea", H: "#ffe2cc", L: "#f6bfa0", M: "#e49876",
    D: "#bd6c50", c: "#823c30"
  };

  function scene(f) {
    // 小指と親指の間を軽やかに往復する揺れ
    const p = Math.sin(2 * Math.PI * f / N);
    const tilt = p > 0.38 ? 1 : p < -0.38 ? -1 : 0;

    if (tilt === 0) {
      art(4, 4, [
        ".nL.............",
        "LHL.............",
        "LML..HL.HL.H....",
        ".LM.LHMLHMLML...",
        ".LMLMMcMMcMMc...",
        "..LMMMcMMcMMc...",
        "..LMMMDMMDMMLHH.",
        "...LMMMMMMMMLLHL",
        "...LMMMMMMMDMMM.",
        "....LMMMMMDDcc..",
        ".....LMMMDD.....",
        ".....LMMMDD.....",
        "......LMMDD.....",
        "......LMMDD.....",
        ".......ccDD....."
      ], pal);
      // 握りこぶしの丸い折り目
      dot(10, 8, "#823c30"); dot(13, 8, "#823c30");
    } else if (tilt > 0) {
      art(4, 3, [
        "nL..............",
        "HL..............",
        "LML.............",
        ".LML.HL.HL.H....",
        ".LMLHMLHMLML....",
        "..LMMcMMcMMc....",
        "..LMDcMMcMMc....",
        "...LMMMMMMMLL...",
        "...LMMMMMMMMLLH.",
        "....LMMMMMMDMMHL",
        "....LMMMMMDDMM..",
        ".....LMMMDDcc...",
        ".....LMMMDD.....",
        "......LMMDD.....",
        ".......ccDD....."
      ], pal);
      dot(10, 8, "#823c30"); dot(13, 8, "#823c30");
    } else {
      art(4, 5, [
        "..nL............",
        "..HL.HL.HL.H....",
        "..LMLHMLHMLMLHH.",
        "..LMMcMMcMMcLHL.",
        "...LMDcMMcMMMML.",
        "...LMMMMMMMDD...",
        "...LMMMMMMMD....",
        "....LMMMMMDD....",
        ".....LMMMDD.....",
        ".....LMMMDD.....",
        "......LMMDD.....",
        "......LMMDD.....",
        ".......ccDD....."
      ], pal);
      dot(10, 8, "#823c30"); dot(13, 8, "#823c30");
    }

    // 指の揺れを添える控えめな動き線
    if (tilt > 0) { dot(3, 6, "#ffe4c8"); dot(20, 14, "#ffd0b8"); }
    else if (tilt < 0) { dot(20, 8, "#ffe4c8"); dot(4, 9, "#ffd0b8"); }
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
return hand_call_me_gesture_8bit;
},
function(){
const skate_spinner_board_8bit = (() => {
  // スピンボード　12fps・48コマ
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

  const pal = {
    W: "#ebfbff", H: "#8ce2ff", M: "#38a4f0", D: "#1a62b4", d: "#103a78",
    c: "#c8f4ff"
  };

  function scene(f) {
    // 緩やかに反った長方形ボードの水平スピン
    const angle = 2 * Math.PI * f / N;
    const wCos = Math.cos(angle);
    const wSin = Math.sin(angle);
    const halfLen = 8.0 * (0.68 + 0.32 * Math.abs(wCos));
    const tiltY = wSin * 2.2;

    for (let u = -9; u <= 9; u++) {
      const t = u / 9;
      const sx = Math.round(11.5 + t * halfLen);
      // 緩やかで自然なU字の反り
      const rocker = -Math.round((t * t) * 2.8);
      const sy = Math.round(13.0 + rocker + t * tiltY);
      const halfThick = Math.max(2, Math.round((1 - t * t * 0.28) * 2.6));

      for (let w = -halfThick; w <= halfThick; w++) {
        const y = sy + Math.round(w * (0.52 + 0.22 * Math.abs(wSin)));
        let c = pal.M;
        if (w === -halfThick) c = pal.H;
        else if (w === -halfThick + 1) c = pal.W;
        else if (w === halfThick) c = pal.D;
        px(sx, y, c);
      }
      // 側面の厚み
      const botY = sy + Math.round(halfThick * (0.52 + 0.22 * Math.abs(wSin)));
      px(sx, botY + 1, pal.D);
      px(sx, botY + 2, pal.d);
    }

    // 中央支点の円ハイライト
    dot(11, 12, "#d8f8ff"); dot(12, 12, "#d8f8ff");
    dot(11, 13, "#70d4ff"); dot(12, 13, "#1a62b4");

    // 回転方向の艶ハイライト帯
    const shineX = 11 + Math.round(Math.sin(angle * 2) * 4);
    dot(shineX, 12, pal.W);

    // 周囲の回転軌跡ドット（枠内）
    for (let k = 0; k < 5; k++) {
      const ta = angle - k * 0.26;
      const ax = Math.round(11.5 + Math.cos(ta) * 7.8);
      const ay = Math.round(16.6 + Math.sin(ta) * 2.0);
      if (ax >= 2 && ax <= 21 && ay >= 3 && ay <= 21) dot(ax, ay, k < 2 ? "#c4f4ff" : "#58c4f8");
    }
    for (let k = 0; k < 4; k++) {
      const ta = angle + Math.PI - k * 0.26;
      const ax = Math.round(11.5 + Math.cos(ta) * 7.8);
      const ay = Math.round(16.6 + Math.sin(ta) * 2.0);
      if (ax >= 2 && ax <= 21 && ay >= 3 && ay <= 21) dot(ax, ay, k < 2 ? "#a8ecff" : "#3a9ce0");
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
return skate_spinner_board_8bit;
},
function(){
const eraser_dust_broom_mini_8bit = (() => {
  // ミニちりとりとブラシ　12fps・36コマ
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
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const panPal = {
    L: "#fff2a4", M: "#f4cc58", D: "#c89028",
    G: "#dce6f4", g: "#8a98b2"
  };

  function scene(f) {
    // ブラシが2度ちりとりの縁をさらさら掃いて戻る
    let bx = 11, by = 5;
    let dustShift = 0;
    if (f < 10) {
      const k = Math.sin(Math.PI * f / 10);
      bx = 11 - Math.round(k * 2);
      by = 5 + Math.round(k * 1);
      dustShift = k > 0.4 ? -1 : 0;
    } else if (f >= 12 && f < 22) {
      const k = Math.sin(Math.PI * (f - 12) / 10);
      bx = 11 - Math.round(k * 2);
      by = 5 + Math.round(k * 1);
      dustShift = k > 0.35 ? -2 : -1;
    } else if (f >= 22 && f < 30) {
      dustShift = -1;
    }

    // パステル黄色のミニちりとり（左）
    art(3, 6, [
      "LL..........",
      "LML.........",
      ".LMD........",
      "..LMD.......",
      "..LMMMMMM...",
      "..LMMMMMMD..",
      "..LMMMMMMMD.",
      "..LMMMMMMMMD",
      "..LMMMMMMMMD",
      "..LMMDDDDDDD",
      "..GGGGGGGGgg",
      "..gggggggggg"
    ], panPal);

    // 消しカス
    dot(8 + Math.max(-1, dustShift), 13, "#fffaf0");
    dot(10 + Math.max(-2, dustShift), 14, "#e8f0f8");
    dot(7, 14, "#fff8e8");

    // 短い青ハンドルのミニブラシを前面にくっきり重ねる（黒縁でちりとりと分離）
    const brush = [
      ".....kk...",
      "....kBBk..",
      "...kBBbk..",
      "..kBBbdk..",
      "..kbbddk..",
      ".kTTTTTTk.",
      "kTTtTTtTTk",
      "kTtTtTtTsk",
      ".kk.kk.kk."
    ];
    const bPal = {
      k: "#251728",
      B: "#8cd4ff", b: "#428ce0", d: "#225098",
      T: "#f6e4bc", t: "#caa674", s: "#8c6844"
    };
    brush.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(bx + i, by + j, bPal[ch]);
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
return eraser_dust_broom_mini_8bit;
},
function(){
const charred_cedar_plank_8bit = (() => {
  // 焼き杉の黒板材　12fps・42コマ
  const S = 24, N = 42;
  const K = "#120d18";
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

  // 縦に流れる滑らかな年輪木目（左下の節を楕円に囲む連続線）
  const rows = [
    "..TTTTTTTTTT..",
    ".TT32222222Ts.",
    "T42223222422ss",
    "T42223222422ss",
    "T42232224223ss",
    "T42322224223ss",
    "T32422322423ss",
    "T32423222423ss",
    "T32423242423ss",
    "T32423242423ss",
    "T32423242423ss",
    "T32423222423ss",
    "T32422322423ss",
    "T42322224223ss",
    "T42232224223ss",
    "T42223222422ss",
    "T42223222422ss",
    ".12222222221s."
  ];

  function scene(f) {
    // 強い木目の稜線に沿って静かな銀光沢がすっと滑る
    const sweep = -4 + (f / (N - 1)) * 28;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const band = Math.abs((j + i * 0.25) - sweep);
        const glint = band < 1.3 ? 2 : band < 2.6 ? 1 : 0;
        let c = "#1c1826";
        if (ch === "T") c = glint >= 2 ? "#d0d4e8" : glint === 1 ? "#8c8aa6" : "#5e5a74";
        else if (ch === "s") c = i === row.length - 1 ? "#1a1522" : "#342e42";
        else if (ch === "4") c = glint >= 2 ? "#f4f8ff" : glint === 1 ? "#c0c6de" : "#8886a4";
        else if (ch === "3") c = glint >= 2 ? "#ccd2ea" : glint === 1 ? "#8f8fae" : "#5c5878";
        else if (ch === "2") c = glint >= 2 ? "#46425c" : "#282236";
        else if (ch === "1") c = "#201a2c";
        px(5 + i, 3 + j, c);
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
return charred_cedar_plank_8bit;
}
]);
