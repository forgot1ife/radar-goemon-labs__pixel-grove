window.pixelBatch("7011-8bit",[
function(){
const vintage_fire_pumper_8bit = (() => {
  // 真鍮ボイラーの馬引き蒸気消防車　12fps・48コマ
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

  function wheel(cx, cy, r, rot, rim, spoke) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 1) continue;
        if (d2 >= (r - 0.8) * (r - 0.8)) px(cx + dx, cy + dy, rim);
        else if (dx === 0 && dy === 0) dot(cx, cy, "#f7cc4f");
        else {
          const hit = rot === 0 ? (dx === 0 || dy === 0) : (Math.abs(dx) === Math.abs(dy));
          if (hit) dot(cx + dx, cy + dy, spoke);
          else dot(cx + dx, cy + dy, K);
        }
      }
    }
  }

  function scene(f) {
    const chug = (Math.floor(f / 4) % 2 === 0) ? 0 : -1;
    const rot = Math.floor(f / 3) % 2;

    const rDark = "#8a1822", rMid = "#c8282f", rHi = "#f0564d";
    const bDark = "#8c5616", bMid = "#d99826", bHi = "#f7cc4f", bShine = "#fff2a8";
    const wood = "#5c301c", rim = "#d4332a", spk = "#f5bd42";
    const sEdge = "#8e9eb8", sMid = "#c8d5ec", sHi = "#f4f8ff";

    // 左向きの赤い車体フレーム
    for (let x = 3; x <= 19; x++) {
      px(x, 14 + chug, rHi);
      px(x, 15 + chug, rMid);
      px(x, 16 + chug, rDark);
    }
    // 御者台と前ランプ（左側）
    for (let y = 11; y <= 13; y++) {
      for (let x = 5; x <= 9; x++) {
        px(x, y + chug, y === 11 ? rHi : x === 5 ? wood : rMid);
      }
    }
    px(4, 12 + chug, bShine);
    px(4, 13 + chug, bMid);
    px(3, 15 + chug, wood);

    // 真鍮のポンプ部（中央）
    px(10, 12 + chug, bHi); px(11, 12 + chug, bMid);
    px(10, 13 + chug, bMid); px(11, 13 + chug, bDark);
    px(12, 13 + chug, bHi);

    // 輝く黄金の縦型ボイラー（フラットな煙突クラウンつき）
    const glint = (f % 16) < 8 ? 14 : 15;
    for (let y = 9; y <= 14; y++) {
      for (let x = 13; x <= 18; x++) {
        let c = bMid;
        if (y === 11 || y === 13) c = x === glint ? bHi : bDark;
        else if (x === 13 || x === 18) c = bDark;
        else if (x === glint) c = y === 10 ? bShine : bHi;
        else if (x === 17) c = bDark;
        px(x, y + chug, c);
      }
    }
    // 煙突の首とフレア冠
    for (let x = 14; x <= 17; x++) px(x, 8 + chug, bDark);
    for (let x = 13; x <= 18; x++) px(x, 7 + chug, x === 14 || x === 15 ? bShine : bMid);

    // 煙突からぽっぽと昇る白い蒸気（輪郭を淡い青灰にして浮遊感を演出）
    const puffA = f % 24;
    const py1 = 5 - Math.floor(puffA / 8);
    if (py1 >= 2) {
      dot(15, py1, sHi);
      dot(16, py1, sHi);
      dot(17, py1, sMid);
      dot(16, Math.max(2, py1 - 1), sHi);
      dot(14, py1, sEdge);
    }
    const puffB = (f + 12) % 24;
    const py2 = 4 - Math.floor(puffB / 8);
    if (py2 >= 2 && puffB < 20) {
      const ox = puffB > 8 ? 1 : 0;
      dot(17 + ox, py2, sHi);
      dot(18 + ox, py2, sMid);
      dot(17 + ox, Math.max(2, py2 - 1), sEdge);
    }

    // 大きなスポーク車輪（前輪・後輪）
    wheel(6, 17, 2, rot, rim, spk);
    wheel(16, 16, 3, rot, rim, spk);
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
return vintage_fire_pumper_8bit;
},
function(){
const nesting_wooden_tables_8bit = (() => {
  // 入れ子になる三連の木製小机　12fps・39コマ
  const S = 24, N = 39;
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

  function drawTop(x0, y0, w, gleam) {
    const tHi = "#ebb06c", tMid = "#ba7538", tDark = "#7a441d";
    // 奥の板
    for (let i = 0; i < w; i++) {
      let c = gleam >= 0 && Math.abs(i - gleam) <= 0.6 ? "#ffd891" : tHi;
      px(x0 + i + 1, y0, c);
    }
    // 手前の板
    for (let i = 0; i < w; i++) {
      let c = gleam >= 0 && Math.abs(i - gleam) <= 0.6 ? "#ffd891" : tMid;
      px(x0 + i, y0 + 1, c);
    }
    // 天板の濃い側面リム
    for (let i = 0; i < w; i++) dot(x0 + i, y0 + 2, tDark);
    dot(x0 + w, y0 + 1, tDark);
  }

  function drawLegs(lx, rx, backX, yTop, yBot) {
    const lHi = "#8f5228", lDark = "#4d2712";
    // 奥の脚（右端から少し下がって止まる）
    if (backX !== null) {
      for (let y = yTop; y <= yBot - 2; y++) {
        dot(backX, y, lDark);
        if (backX + 1 < S - 1) dot(backX + 1, y, K);
      }
      dot(backX, yBot - 1, K);
    }
    // 前左の脚
    if (lx !== null) {
      for (let y = yTop; y <= yBot; y++) {
        dot(lx, y, lHi);
        if (lx - 1 >= 1) dot(lx - 1, y, K);
      }
      dot(lx, yBot + 1, K);
    }
    // 前右の脚
    if (rx !== null) {
      for (let y = yTop; y <= yBot; y++) {
        dot(rx, y, lHi);
        if (rx + 1 < S - 1) dot(rx + 1, y, K);
      }
      dot(rx, yBot + 1, K);
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const pull = Math.sin(t) > 0.2 ? (Math.sin(t) > 0.7 ? 2 : 1) : 0;
    const gPos = f % 26 < 12 ? f % 12 : -1;

    // 大（右奥）— 右側にすっきりした脚と抜け空間が見える
    drawLegs(null, 17, 19, 6, 15);
    drawTop(11, 3, 8, gPos);

    // 中（中央）— 右の脚が1本、間に抜け空間
    drawLegs(null, 13, null, 10, 17);
    drawTop(7, 7, 8, gPos - 2);

    // 小（左手前・前後にすっと引き出されて戻る）
    const sx = 4 - pull;
    const sy = 12 + (pull === 2 ? 1 : 0);
    drawLegs(sx, sx + 5, null, sy + 3, 19);
    drawTop(sx, sy, 7, gPos - 4);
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
return nesting_wooden_tables_8bit;
},
function(){
const carbon_transfer_sheet_8bit = (() => {
  // 青く複写するカーボン紙セット　12fps・48コマ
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
    const wPaper = "#fffcf5", wShade = "#cbd5e6", rule = "#a8c2e8", margin = "#e07d7d";
    const cDark = "#142663", cMid = "#1d3c94", cHi = "#3662c7";
    const cream = "#e8dab8", creamS = "#c2b086";
    const pRed = "#d63636", pHi = "#ff736b", pDark = "#8c1d24";
    const wood = "#f0c492", ferr = "#c0ccd9", inkBlue = "#1d4ed8", spark = "#a8d5ff";

    // 下のクリーム色複写紙
    for (let y = 13; y <= 19; y++) {
      for (let x = 4; x <= 14; x++) px(x, y, y === 19 ? creamS : cream);
    }

    // 深い群青色のカーボン紙（右下に覗く）
    for (let y = 7; y <= 18; y++) {
      for (let x = 7; x <= 18; x++) {
        let c = cMid;
        if (y === 18 || x === 18) c = cDark;
        else if (x + y === 22) c = cHi;
        px(x, y, c);
      }
    }

    // 上の白い便箋（少し斜めっぽく配置）
    for (let y = 4; y <= 15; y++) {
      for (let x = 3; x <= 13; x++) {
        let c = y === 15 ? wShade : wPaper;
        if (x === 5 && y >= 5 && y <= 14) c = margin;
        else if ((y === 7 || y === 10 || y === 13) && x >= 6) c = rule;
        px(x, y, c);
      }
    }

    // 描かれていく青い転写線（さらさら進む）
    const prog = f < 34 ? Math.floor((f / 34) * 6) : 6;
    const stroke = [
      [7, 8], [8, 9], [9, 8], [10, 9], [11, 8], [12, 9]
    ];
    for (let i = 0; i < prog; i++) {
      const [sx, sy] = stroke[i];
      dot(sx, sy, inkBlue);
      // 下の複写紙にも青い写り線
      if (i >= 1) dot(sx + 3, sy + 6, cHi);
    }

    // 赤い鉛筆（右上に傾き、線の進み具合で動く）
    const active = Math.min(prog, stroke.length - 1);
    const tipX = f < 34 ? stroke[active][0] : 12;
    const tipY = f < 34 ? stroke[active][1] : 9;

    dot(tipX, tipY, K);
    px(tipX + 1, tipY - 1, wood);
    for (let k = 2; k <= 5; k++) {
      const ex = tipX + k;
      const ey = tipY - k;
      px(ex, ey, pRed);
      px(ex - 1, ey, pHi);
      px(ex, ey + 1, pDark);
    }
    px(tipX + 6, tipY - 6, ferr);
    px(tipX + 5, tipY - 6, ferr);

    // 転写完了時の青い星きらめき
    if (f >= 35 && f <= 43) {
      dot(10, 17, spark);
      dot(9, 17, cHi);
      dot(11, 17, cHi);
      dot(10, 16, cHi);
      dot(10, 18, cHi);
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
return carbon_transfer_sheet_8bit;
},
function(){
const enamel_bread_bin_box_8bit = (() => {
  // 丸蓋が開くクリーム色のブレッド缶　12fps・19コマ
  const S = 24, N = 19;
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
    const open = Math.round((1 - Math.cos(t)) * 1.6); // 0..3px持ち上がる

    const cHi = "#fff9eb", cMid = "#ebdcc2", cShade = "#c2b093", cSide = "#99886e";
    const inside = "#3b2018";
    const bHi = "#f0a642", bMid = "#c97420", bDark = "#7d3e14";
    const crumb = "#f7dfab";
    const knob = "#c92c34", knobHi = "#ff7870", knobDark = "#8a1822";

    // ホーロー本体の丸い外箱
    for (let y = 5; y <= 18; y++) {
      const lx = y === 5 ? 5 : y === 6 ? 4 : 3;
      const rx = y === 5 ? 18 : y === 6 ? 19 : 20;
      for (let x = lx; x <= rx; x++) {
        let c = cMid;
        if (y === 5 || y === 6) c = x <= 14 ? cHi : cShade;
        else if (x >= 17) c = x >= 19 ? cSide : cShade;
        else if (x === 3 || x === 4) c = cHi;
        else if (y === 18) c = cShade;
        px(x, y, c);
      }
    }
    // 側面パネルの縦継ぎ目と足元ベース
    for (let y = 7; y <= 17; y++) dot(16, y, cSide);
    for (let x = 4; x <= 19; x++) px(x, 19, cSide);

    // 開口部の暗い奥＋こんがり丸い食パンの断面
    for (let y = 10; y <= 17; y++) {
      for (let x = 5; x <= 15; x++) dot(x, y, inside);
    }
    for (let y = 12; y <= 17; y++) {
      for (let x = 6; x <= 14; x++) {
        if (y === 12 && (x <= 7 || x >= 13)) continue;
        let c = bMid;
        if (y === 12) c = bHi;
        else if (y >= 14 && x >= 7 && x <= 12 && y <= 16) c = crumb;
        else if (y === 17 || x === 14) c = bDark;
        dot(x, y, c);
      }
    }
    // パンの焼き色ハイライト
    if (open >= 2) dot(9, 12, "#ffe099");

    // 上下に滑るロール蓋（シンプルで上品なホーロー段差）
    const lidBottom = 14 - open;
    for (let y = 6; y <= lidBottom; y++) {
      const lx = y === 6 ? 5 : 4;
      const rx = 15;
      for (let x = lx; x <= rx; x++) {
        let c = y <= 8 ? cHi : cMid;
        if (y === lidBottom) c = K;
        else if (y === lidBottom - 1) c = cShade;
        else if (y === lidBottom - 2) c = cHi;
        dot(x, y, c);
      }
    }
    // 蓋中央の「BREAD」風プレート（細いアクセント線のみ）
    if (lidBottom >= 10) {
      for (let x = 7; x <= 12; x++) dot(x, lidBottom - 3, "#529b9e");
    }

    // 蓋の下縁に付く赤い丸つまみ
    const ky = lidBottom - 1;
    dot(9, ky, knobHi); dot(10, ky, knob);
    dot(9, ky + 1, knob); dot(10, ky + 1, knobDark);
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
return enamel_bread_bin_box_8bit;
},
function(){
const convex_lens_ray_focus_8bit = (() => {
  // 光を集める凸レンズ光路実験　12fps・23コマ
  const S = 24, N = 23;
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
    const bDark = "#2d3852", bMid = "#4a597a", bHi = "#7689ad";
    const lDark = "#2b6eb8", lMid = "#56a9eb", lHi = "#9ee0ff", white = "#ffffff";
    const rDark = "#c98814", rMid = "#ffcb2b", rHi = "#fff394";

    // 下部の光学ベンチ台レール
    for (let x = 3; x <= 20; x++) {
      px(x, 18, x >= 7 && x <= 11 ? bHi : bMid);
      px(x, 19, bDark);
    }
    // レンズホルダー台座
    px(8, 17, bHi); px(9, 17, bMid); px(10, 17, bDark);
    px(7, 17, bDark); px(11, 17, bDark);
    // 焦点マーカーピン（右端）
    px(19, 17, bMid); px(20, 17, bDark);

    // 左寄りの青い凸レンズ（縦長アーモンド形・ガラス縁くっきり）
    for (let y = 4; y <= 16; y++) {
      const d = Math.abs(y - 10);
      const half = d <= 2 ? 2 : d <= 5 ? 1 : 0;
      for (let x = 9 - half; x <= 9 + half; x++) {
        let c = lMid;
        if (x === 9 - half && y <= 12) c = lHi;
        else if (x === 9 + half) c = lDark;
        if (x === 8 && (y === 6 || y === 7 || y === 8)) c = white;
        px(x, y, c);
      }
    }

    // 光パルスが左から右へ走って一点に収束
    const pulse = (f / N) * 18;
    const hitDist = Math.abs(pulse - 15.5);
    const focusOn = hitDist < 2.6 || (f >= 14 && f <= 18);

    // 左からレンズへ水平に入る三本の光線（上・中・下）
    const ys = [6, 10, 14];
    for (const ry of ys) {
      for (let x = 2; x <= 8; x++) {
        const bright = Math.abs((x - 2) - pulse) < 1.8;
        px(x, ry, bright ? white : rMid);
        if (x < 7) dot(x, ry + 1, rDark);
      }
    }

    // レンズから焦点 (19, 10) へ収束する三本の光線
    for (let i = 0; i <= 10; i++) {
      const x = 9 + i;
      const frac = i / 10;
      const bright = Math.abs((i + 7) - pulse) < 1.9;
      const c = bright ? white : i % 2 === 0 ? rHi : rMid;

      // 上光線
      const uy = Math.round(6 + frac * 4);
      if (i > 1) px(x, uy, c);
      else dot(x, uy, i === 0 ? lHi : rHi);
      // 中光線
      if (i > 1) px(x, 10, bright ? white : rHi);
      else dot(x, 10, white);
      // 下光線
      const dy = Math.round(14 - frac * 4);
      if (i > 1) px(x, dy, c);
      else dot(x, dy, i === 0 ? lHi : rHi);
    }

    // 右の焦点きらめき
    dot(19, 10, focusOn ? white : rHi);
    if (focusOn) {
      dot(19, 9, rHi);
      dot(19, 11, rHi);
      dot(18, 10, rHi);
      dot(20, 10, white);
      if (hitDist < 1.4 || f === 16) {
        dot(19, 8, white);
        dot(19, 12, white);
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
return convex_lens_ray_focus_8bit;
},
function(){
const iced_plum_syrup_water_8bit = (() => {
  // 青梅が一粒沈む冷たい梅ジュース　12fps・48コマ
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
    const iceBob1 = Math.sin(t) > 0.35 ? 1 : 0;
    const iceBob2 = Math.cos(t) > 0.45 ? 1 : 0;
    const shineY = 4 + Math.floor(((f % 24) / 24) * 14);

    const gRim = "#ffffff", gHi = "#dff2ff", gMid = "#94c2eb", gDark = "#4b73a8";
    const aHi = "#f7be4f", aMid = "#df9126", aDark = "#a85d12";
    const iHi = "#ffffff", iMid = "#bae3ff", iDark = "#6ba6db";
    const pDark = "#2f5c1e", pMid = "#5f9e2f", pHi = "#9ed657", pShine = "#dcff9e";

    // グラスの外形（不透明ハイライト表現）
    for (let y = 3; y <= 20; y++) {
      const shrink = y >= 16 ? 1 : 0;
      const lx = 5 + shrink;
      const rx = 18 - shrink;
      for (let x = lx; x <= rx; x++) {
        let c = gHi;
        if (y === 3) c = x <= 14 ? gRim : gMid;
        else if (y === 4) c = x === lx || x === rx ? gDark : gMid;
        else if (y >= 19) c = x === lx || x === rx ? gDark : gMid;
        else if (y === 18) c = gDark;
        else if (x === lx) c = gRim;
        else if (x === rx) c = gDark;
        else if (y >= 8 && y <= 17) {
          c = y <= 10 ? aHi : y <= 14 ? aMid : aDark;
        }
        px(x, y, c);
      }
    }

    // 液面の縁ハイライト
    for (let x = 6; x <= 17; x++) dot(x, 8, x <= 12 ? "#ffecaa" : aHi);

    // 浮かぶ氷二つ（ぷかぷか揺れる）
    const i1y = 6 + iceBob1;
    for (let dy = 0; dy <= 2; dy++) {
      for (let dx = 0; dx <= 3; dx++) {
        let c = dy === 0 ? iHi : dx === 3 || dy === 2 ? iDark : iMid;
        dot(7 + dx, i1y + dy, c);
      }
    }
    const i2y = 7 + iceBob2;
    for (let dy = 0; dy <= 2; dy++) {
      for (let dx = 0; dx <= 2; dx++) {
        let c = dy === 0 ? iHi : dx === 2 || dy === 2 ? iDark : iMid;
        dot(13 + dx, i2y + dy, c);
      }
    }

    // 底に沈む艶やかな青梅
    const plumRows = [
      ".PHM.",
      "PSHMM",
      "PMMMD",
      ".DDD."
    ];
    const pp = { P: pHi, S: pShine, H: pHi, M: pMid, D: pDark };
    for (let j = 0; j < plumRows.length; j++) {
      for (let i = 0; i < plumRows[j].length; i++) {
        const ch = plumRows[j][i];
        if (ch !== ".") dot(10 + i, 13 + j, pp[ch]);
      }
    }

    // 切子グラスの斜め格子カット（下部）
    for (let y = 13; y <= 17; y++) {
      for (let x = 6; x <= 17; x++) {
        if ((x + y) % 4 === 0 || (x - y + 20) % 4 === 0) {
          const isPlum = x >= 10 && x <= 14 && y >= 13 && y <= 16;
          if (!isPlum) dot(x, y, y >= 16 ? gMid : gHi);
        }
      }
    }

    // グラス壁を走る涼やかな白い縦ハイライト
    dot(6, shineY, gRim);
    if (shineY + 1 <= 18) dot(6, shineY + 1, gHi);
    // 左縁の固定ガラス筋
    dot(7, 5, gRim);
    dot(16, 11, gHi);
    // ささやかな上昇気泡（不透明）
    const bY = 12 - (f % 16 < 8 ? Math.floor((f % 8) / 2) : 0);
    if (f % 16 < 8) dot(9, bY, "#fff5c2");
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
return iced_plum_syrup_water_8bit;
},
function(){
const electric_tea_kettle_brew_8bit = (() => {
  // 茶こし内蔵のガラス電気ティー器　12fps・48コマ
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
    const bDark = "#353f4f", bMid = "#56657d", bHi = "#8a9bb5";
    const gHi = "#e8f4ff", white = "#ffffff";
    const infDark = "#4f5c70", infHi = "#b3c4d9";
    const tHi = "#f2a830", tMid = "#d67418", tDark = "#94400c";
    const leaf = "#45240e", bub = "#fff0a8", steam = "#c8d6eb", sEdge = "#9aaac2";

    // 右側の持ち手（ループ）
    for (let y = 8; y <= 16; y++) {
      px(19, y, bDark);
      px(20, y, y <= 10 ? bHi : bMid);
    }
    px(17, 8, bMid); px(18, 8, bHi);
    px(17, 16, bDark); px(18, 16, bMid);

    // 左側の注ぎ口
    px(4, 8, white); px(5, 8, gHi);
    px(4, 9, bHi); px(5, 9, gHi);
    px(5, 10, tHi);

    // 蓋と上部つまみ
    px(10, 4, bHi); px(11, 4, bMid); px(12, 4, bDark);
    for (let x = 7; x <= 15; x++) px(x, 5, x <= 11 ? bHi : bMid);
    for (let x = 6; x <= 16; x++) px(x, 6, bDark);

    // ガラス丸ポット本体（不透明ハイライト・すっきりした琥珀のお茶層）
    for (let y = 7; y <= 18; y++) {
      const lx = y <= 8 || y >= 17 ? 6 : 5;
      const rx = y <= 8 || y >= 17 ? 16 : 17;
      for (let x = lx; x <= rx; x++) {
        let c = gHi;
        if (y >= 11) {
          c = y === 11 ? tHi : y <= 15 ? tMid : tDark;
          if (x === lx) c = y <= 14 ? white : gHi;
          else if (x === rx) c = tDark;
        } else {
          if (x === lx) c = white;
          else if (x === rx) c = bHi;
        }
        px(x, y, c);
      }
    }

    // 中央の銀色メッシュ茶こし筒（端の暗枠で読みやすく）
    for (let y = 7; y <= 16; y++) {
      dot(10, y, y % 2 === 0 ? infHi : infDark);
      dot(11, y, y % 2 === 1 ? infHi : infDark);
      dot(12, y, y % 2 === 0 ? infHi : infDark);
    }
    // 液面ツヤライン
    for (let x = 6; x <= 9; x++) dot(x, 11, "#ffdd88");
    for (let x = 13; x <= 16; x++) dot(x, 11, "#ffdd88");

    // 沸騰して昇る細かい泡
    const bubSeeds = [[7, 0], [8, 9], [14, 4], [15, 13], [11, 7]];
    for (const [bx, off] of bubSeeds) {
      const age = (f + off * 3) % 16;
      const by = 17 - Math.floor(age / 2.2);
      if (by >= 11) dot(bx, by, bub);
    }

    // ふわりと踊る茶葉
    const l1y = 14 + Math.round(Math.sin((f / N) * Math.PI * 2) * 1.4);
    const l2y = 13 + Math.round(Math.cos((f / N) * Math.PI * 2 + 1) * 1.5);
    dot(8, l1y, leaf);
    dot(14, l2y, leaf);
    dot(11, 12 + (f % 16 < 8 ? 0 : 1), leaf);

    // 電気ベース台と温ランプ
    for (let x = 6; x <= 16; x++) {
      px(x, 19, x <= 11 ? bMid : bDark);
      px(x, 20, bDark);
    }
    dot(14, 19, (f % 24) < 18 ? "#ff6955" : "#ffd080");

    // 注ぎ口から昇る淡い小さな蒸気（輪郭を淡色にして軽やかに）
    const sp = f % 24;
    const sy = 6 - Math.floor(sp / 8);
    if (sy >= 2 && sp < 20) {
      dot(4, sy, sp < 10 ? white : steam);
      dot(3, Math.max(2, sy - 1), sEdge);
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
return electric_tea_kettle_brew_8bit;
},
function(){
const moss_temple_rain_garden_8bit = (() => {
  // 雨に濡れる苔庭と小さな濡れ縁　12fps・24コマ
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
    const bamDark = "#1e4538", bamMid = "#2f6b54", bamHi = "#468c6e";
    const mDark = "#1a592c", mMid = "#328c41", mHi = "#5fc454";
    const stDark = "#4d5c69", stMid = "#7b8f9e", stHi = "#b4c6d4";
    const woodDark = "#4a2d20", woodMid = "#6e422c", woodHi = "#8f5c3d";
    const lantern = "#9ab0bd", glow = (f % 12) < 6 ? "#ffe675" : "#ffd24d";
    const rain = "#b8e3ff", ripple = "#ffffff";

    // 角丸フレーム内の苔庭背景（四辺に十分な余白）
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        // 四隅を1pxずつ丸める
        if ((x === 3 || x === 20) && (y === 3 || y === 20)) continue;
        // 枠の色
        if (x === 3 || x === 20 || y === 3 || y === 20) {
          px(x, y, woodDark);
          continue;
        }
        // 奥の竹林背景
        let c = bamDark;
        if (x === 6 || x === 11 || x === 15) c = bamMid;
        if (x === 12 && y <= 9) c = bamHi;
        // 翡翠色の苔のうねり
        const mound = 11 + Math.round(Math.sin((x - 3) * 0.45) * 1.3);
        if (y >= mound) {
          c = y <= mound + 1 ? mHi : y <= mound + 4 ? mMid : mDark;
          if ((x + y) % 5 === 0 && y > mound) c = mDark;
        }
        px(x, y, c);
      }
    }

    // 飛び石ふたつ
    dot(8, 13, stHi); dot(9, 13, stHi); dot(10, 13, stMid);
    dot(8, 14, stDark); dot(9, 14, stMid); dot(10, 14, stDark);

    dot(13, 15, stHi); dot(14, 15, stMid);
    dot(12, 16, stDark); dot(13, 16, stMid); dot(14, 16, stDark);

    // 小さな灯籠（右奥にほのかな明かり）
    dot(17, 9, lantern);
    dot(16, 10, stMid); dot(17, 10, stHi); dot(18, 10, stDark);
    dot(17, 11, glow);
    dot(17, 12, stMid); dot(17, 13, stDark);

    // 手前の小さな濡れ縁（木の縁側）
    for (let x = 4; x <= 19; x++) {
      dot(x, 18, woodHi);
      dot(x, 19, x % 4 === 0 ? woodDark : woodMid);
    }

    // 斜めに降る細かな雨筋（灯籠から離して見やすく）
    const drops = [
      [6, 0], [10, 6], [14, 11], [19, 4], [8, 15], [15, 18]
    ];
    for (const [bx, off] of drops) {
      const k = (f + off) % 16;
      const ry = 4 + k;
      const rx = bx - Math.floor(k / 4);
      if (rx >= 5 && rx <= 19 && ry >= 4 && ry <= 16) {
        dot(rx, ry, rain);
        if (ry + 1 <= 16) dot(rx - 1, ry + 1, "#d9f1ff");
      }
    }

    // 苔と石に広がる小さな水平水紋
    const rip1 = f % 12;
    if (rip1 < 5) {
      dot(9, 13, ripple);
      if (rip1 >= 2) {
        dot(8, 13, rain);
        dot(10, 13, rain);
      }
    }
    const rip2 = (f + 6) % 12;
    if (rip2 < 5) {
      dot(13, 15, ripple);
      if (rip2 >= 2) {
        dot(12, 15, rain);
        dot(14, 15, rain);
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
return moss_temple_rain_garden_8bit;
},
function(){
const curled_goat_ears_8bit = (() => {
  // ふわふわ横向きのヤギ耳　12fps・45コマ
  const S = 24, N = 45;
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
    // 左耳→休み→右耳の順でくいくい揺れる
    const lTwitch = (f >= 4 && f <= 9) || (f >= 13 && f <= 16) ? -1 : 0;
    const rTwitch = (f >= 24 && f <= 29) || (f >= 33 && f <= 36) ? -1 : 0;

    const cHi = "#fff7e6", cMid = "#e8d7bc", cDark = "#bda687";
    const pHi = "#f0c2b2", pMid = "#e3a796", pDark = "#bd7e6d";
    const hHi = "#b8855b", hMid = "#855a3b", hDark = "#523523";

    // 小さな茶色い角（左右）
    px(8, 7, hMid); px(8, 8, hMid); px(9, 8, hHi); px(9, 9, hDark);
    px(7, 6, hHi); px(8, 6, hDark);

    px(15, 7, hMid); px(15, 8, hDark); px(14, 8, hHi); px(14, 9, hMid);
    px(16, 6, hHi); px(15, 6, hDark);

    // ふわふわの頭頂部と額
    const headRows = [
      "..HHHHH..",
      ".HHMMHHH.",
      "HHMMMMMHH",
      "HMMMMMMMD",
      "MMMMMMMMD",
      ".MMDDMDM.",
      "..DDDDD.."
    ];
    const hp = { H: cHi, M: cMid, D: cDark };
    for (let j = 0; j < headRows.length; j++) {
      for (let i = 0; i < headRows[j].length; i++) {
        const ch = headRows[j][i];
        if (ch !== ".") px(7 + i, 10 + j, hp[ch]);
      }
    }

    // 左の横向きヤギ耳（くいくい揺れる）
    for (let x = 3; x <= 7; x++) {
      const tip = x <= 4 ? lTwitch : 0;
      const y = 11 + tip;
      px(x, y, x === 3 ? cHi : cMid);
      px(x, y + 1, x <= 4 ? pHi : pMid);
      px(x, y + 2, x <= 4 ? pMid : pDark);
      if (x >= 4) px(x, y + 3, cDark);
    }
    px(3, 12 + lTwitch, cHi);
    dot(5, 13 + lTwitch, pDark);

    // 右の横向きヤギ耳（交互にくいくい揺れる）
    for (let x = 16; x <= 20; x++) {
      const tip = x >= 19 ? rTwitch : 0;
      const y = 11 + tip;
      px(x, y, x === 20 ? cHi : cMid);
      px(x, y + 1, x >= 19 ? pHi : pMid);
      px(x, y + 2, x >= 19 ? pMid : pDark);
      if (x <= 19) px(x, y + 3, cDark);
    }
    px(20, 12 + rTwitch, cHi);
    dot(18, 13 + rTwitch, pDark);

    // 額のふわっと毛ハイライト
    dot(11, 10, cHi);
    dot(12, 10, cHi);
    dot(11, 11, cHi);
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
return curled_goat_ears_8bit;
},
function(){
const woven_wheat_harvest_knot_8bit = (() => {
  // 黄金の麦穂で編んだ収穫の飾り　12fps・47コマ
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
    const sway = Math.sin(t) > 0.45 ? 1 : Math.sin(t) < -0.45 ? -1 : 0;

    const wDark = "#784b10", wMid = "#bd7f18", wBri = "#ebae2a", wHi = "#ffd85e", spark = "#fff8c4";
    const rDark = "#821822", rMid = "#c92a32", rHi = "#f55b56";

    // 丸く編んだ黄金の麦の輪（滑らかな楕円穴あき）
    for (let y = 3; y <= 11; y++) {
      for (let x = 6; x <= 17; x++) {
        const dx = (x - 11.5) / 1.05;
        const dy = y - 7.0;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r < 2.25 || r > 4.75) continue;
        const grain = ((x * 5 + y * 9) % 4);
        let c = wBri;
        if (r > 4.0 || dy > 2.3) c = grain === 0 ? wDark : wMid;
        else if (dy < -1.2 && dx < 1.2) c = grain === 0 ? wBri : wHi;
        else if (grain === 0) c = wDark;
        else if (grain === 1) c = wMid;
        px(x, y, c);
      }
    }
    // 輪の外側に放射線状にのぞく麦穂ひげ
    px(11, 2, wHi); px(12, 2, wBri);
    px(7, 4, wHi); px(16, 4, wMid);
    px(6, 7, wBri); px(17, 7, wDark);

    // 下にふさふさと広がる黄金の麦房
    for (let y = 14; y <= 20; y++) {
      const half = 2 + Math.floor((y - 14) / 2);
      for (let x = 11 - half; x <= 12 + half; x++) {
        const gap = (y >= 19 && (x === 10 || x === 13));
        if (gap) continue;
        let c = (x + y) % 3 === 0 ? wMid : wBri;
        if (x <= 10 && y <= 17) c = wHi;
        if (x >= 13 || y === 20) c = wDark;
        px(x, y, c);
      }
    }

    // ぱっと目を引く赤い蝶結びリボン
    const bowRows = [
      "HMM.HH.MMM",
      "MMDHMMDMDD",
      "..DD..DD.."
    ];
    const rp = { H: rHi, M: rMid, D: rDark };
    for (let j = 0; j < bowRows.length; j++) {
      for (let i = 0; i < bowRows[j].length; i++) {
        const ch = bowRows[j][i];
        if (ch !== ".") px(7 + i, 11 + j, rp[ch]);
      }
    }

    // そっと揺れる赤いリボン垂れ（左右に開く）
    const txL = 9 + sway;
    const txR = 14 + sway;
    px(10, 14, rMid); px(txL, 15, rHi); px(txL - 1, 16, rDark); px(txL, 16, rMid);
    px(13, 14, rMid); px(txR, 15, rMid); px(txR, 16, rDark); px(txR + 1, 16, rDark);

    // 順々にきらめく麦粒
    const pts = [[9, 3], [14, 4], [8, 7], [15, 7], [10, 17], [13, 18]];
    for (let k = 0; k < pts.length; k++) {
      const p = ((f - k * 7) % N + N) % N;
      if (p < 6) dot(pts[k][0], pts[k][1], p >= 2 && p <= 3 ? spark : wHi);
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
return woven_wheat_harvest_knot_8bit;
}
]);
