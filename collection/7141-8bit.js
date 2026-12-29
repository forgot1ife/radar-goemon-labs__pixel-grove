window.pixelBatch("7141-8bit",[
function(){
const waxed_linen_thread_cake_8bit = (() => {
  // 革縫い用の蝋引き麻糸巻き 12fps・48コマ
  const S = 24, P = 48;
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
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const RAMP = ["#6e420b", "#9c6212", "#cc881c", "#ebb02d", "#f7cc4a", "#ffeb85", "#fffad1"];
  const C0 = "#362115", C1 = "#573725", C2 = "#87593e";

  function scene(f) {
    const ph = f / P * Math.PI * 2;
    const glossA = ph - 1.2;
    const cx = 11.2, cyTop = 8.6, h = 6.5;
    const rx = 7.4, ry = 3.6;
    const hrx = 2.6, hry = 1.65;

    // 側面の巻き束
    for (let y = 8; y <= 19; y++) {
      for (let x = 3; x <= 19; x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const dy = Math.sqrt(1 - u * u) * ry;
        if (y < cyTop + dy - 0.3 || y > cyTop + h + dy) continue;
        const v = (y - (cyTop + dy)) / h;
        const ang = Math.atan2(dy / ry, u);
        const strand = Math.sin(ang * 10 + v * 7.5);
        let l = 0.25 + 0.45 * (0.55 - 0.55 * u) - 0.16 * v + strand * 0.15;
        const da = Math.abs(Math.atan2(Math.sin(ang - glossA), Math.cos(ang - glossA)));
        const band = Math.max(0, 1 - da / 0.58);
        l += band * band * 0.42;
        if (v > 0.85) l -= 0.18;
        const idx = Math.max(0, Math.min(RAMP.length - 1, Math.floor(l * 6.4)));
        px(x, y, RAMP[idx]);
      }
    }

    // 上面の丸い糸束と菱形の巻き目
    for (let y = 5; y <= 13; y++) {
      for (let x = 3; x <= 19; x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const hu = (x - cx) / hrx, hv = (y - cyTop) / hry;
        if (hu * hu + hv * hv < 1) {
          px(x, y, hv < -0.15 ? (hu < 0 ? C1 : C2) : (hv > 0.35 ? C0 : K));
          continue;
        }
        const ang = Math.atan2(v, u);
        const rad = Math.sqrt(r2);
        const weave = Math.max(Math.sin(ang * 8 + rad * 10), Math.sin(ang * 8 - rad * 10));
        let l = 0.52 - 0.18 * u - 0.12 * v + weave * 0.16;
        const da = Math.abs(Math.atan2(Math.sin(ang - glossA), Math.cos(ang - glossA)));
        const gloss = Math.max(0, 1 - da / 0.52);
        l += gloss * gloss * 0.45;
        const idx = Math.max(0, Math.min(RAMP.length - 1, Math.floor(l * 6.3)));
        px(x, y, RAMP[idx]);
      }
    }

    // 芯の縁ハイライト
    px(10, 10, "#ffeb85"); px(11, 10, "#ffeb85"); px(12, 10, "#f7cc4a");

    // 右下に垂れる蝋引き糸の先
    const sway = Math.round(Math.sin(ph) * 0.7);
    px(18, 16, "#f7cc4a");
    px(19, 17, "#ebb02d");
    px(20, 17 + Math.max(0, sway), "#f7cc4a");
    px(19, 18 + Math.max(0, sway), "#cc881c");
    px(18, 19, "#ebb02d");
    px(17, 19, "#ffeb85");

    // 巡る艶のキラリ点
    const gx = Math.round(cx + Math.cos(glossA) * 5.2);
    const gy = Math.round(cyTop + Math.sin(glossA) * 2.4);
    if (Math.sin(ph * 2) > 0.1) dot(gx, gy, "#fffad1");
    const sa = glossA + 0.3;
    if (Math.sin(sa) > 0.25 && Math.sin(ph * 2 + 1.2) > 0.2) {
      dot(Math.round(cx + Math.cos(sa) * 5.6), Math.round(cyTop + Math.sin(sa) * 2.6 + 3.2), "#fffad1");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return waxed_linen_thread_cake_8bit;
},
function(){
const wrist_splint_brace_8bit = (() => {
  // 手首を固定する紺色サポーター 12fps・48コマ
  const S = 24, P = 48;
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
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
  function smoothPulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, P - d);
    if (d > width) return 0;
    return 0.5 + 0.5 * Math.cos(d / width * Math.PI);
  }

  function scene(t) {
    const sq1 = smoothPulse(t, 12, 9);
    const sq2 = smoothPulse(t, 28, 9);
    const p1 = sq1 > 0.52 ? 1 : 0;
    const p2 = sq2 > 0.52 ? 1 : 0;

    // 上部袖口の濃い内側
    for (let x = 6; x <= 17; x++) px(x, 3, x < 12 ? "#182442" : "#0c1224");

    // 紺色サポーター本体
    const NAVY = ["#18274f", "#263f78", "#385ba3", "#507ac7", "#7ba4e3"];
    for (let y = 4; y <= 20; y++) {
      const uY = (y - 11.5) / 8.5;
      let hw = 4.6 + uY * uY * 1.4;
      if (y >= 9 && y <= 11) hw -= p1 * 0.7;
      if (y >= 15 && y <= 17) hw -= p2 * 0.7;
      const x0 = Math.round(11.5 - hw), x1 = Math.round(11.5 + hw);
      for (let x = x0; x <= x1; x++) {
        // 親指穴（右上）
        if ((x === 16 || x === 17) && (y === 6 || y === 7)) continue;
        const u = (x - 11.5) / hw;
        let l = 0.50 - u * 0.48 + (1 - (y - 4) / 16) * 0.14;
        if (Math.abs(u + 0.2) < 0.2 && y > 5 && y < 19) l += 0.14;
        let col = NAVY[Math.max(0, Math.min(4, Math.floor(l * 4.8)))];
        // 上下パイピング縁
        if (y === 4 || y === 20) col = u < 0.15 ? "#c9dcf7" : "#7892bd";
        // 通気孔ドット
        if ((y === 6 || y === 13) && (x === 8 || x === 10 || x === 12 || x === 14)) col = "#0c1224";
        if (y === 7 && (x === 9 || x === 11 || x === 13)) col = "#0c1224";
        // 縦ステッチ
        if ((x === 10 || x === 12) && y > 4 && y < 20 && y % 2 === 1 && col !== "#0c1224") {
          col = x === 10 ? "#7296d4" : "#172545";
        }
        px(x, y, col);
      }
    }
    // 親指穴の内側影と縁
    px(16, 6, "#0c1224"); px(16, 7, "#0c1224");
    px(15, 6, "#c9dcf7"); px(15, 7, "#7892bd");

    // 面ファスナー帯1（左バックル）
    const sx1l = 6 + p1, sx1r = 17 - p1;
    for (let x = sx1l; x <= sx1r; x++) {
      const u = (x - 11.5) / 5.5;
      const colTop = sq1 > 0.35 ? "#8b9bbf" : (u < 0 ? "#7a8bb0" : "#56668a");
      const colBot = ((x & 1) === 0 && u > -0.2) ? "#21293d" : "#36425e";
      px(x, 9, colTop);
      px(x, 10, u < -0.1 ? "#56668a" : colBot);
    }
    px(sx1r - 1, 9, "#a6c2eb"); px(sx1r - 1, 10, "#a6c2eb");
    // 左Dカン金属バックル
    px(sx1l, 8, "#9eb0cf"); px(sx1l, 9, sq1 > 0.5 ? "#ffffff" : "#e1ecfc"); px(sx1l, 10, "#9eb0cf"); px(sx1l, 11, "#647494");

    // 面ファスナー帯2（右バックル）
    const sx2l = 6 + p2, sx2r = 17 - p2;
    for (let x = sx2l; x <= sx2r; x++) {
      const u = (x - 11.5) / 5.5;
      const colTop = sq2 > 0.35 ? "#8b9bbf" : (u < 0 ? "#7a8bb0" : "#56668a");
      const colBot = ((x & 1) === 1 && u < 0.2) ? "#21293d" : "#36425e";
      px(x, 15, colTop);
      px(x, 16, u < -0.1 ? "#56668a" : colBot);
    }
    px(sx2l + 1, 15, "#a6c2eb"); px(sx2l + 1, 16, "#a6c2eb");
    // 右Dカン金属バックル
    px(sx2r, 14, "#9eb0cf"); px(sx2r, 15, sq2 > 0.5 ? "#ffffff" : "#e1ecfc"); px(sx2r, 16, "#9eb0cf"); px(sx2r, 17, "#647494");

    // 締め込み時のキラッと光る強調
    if (sq1 > 0.65) { dot(sx1l - 1, 9, "#ffffff"); dot(sx1l, 8, "#e1ecfc"); }
    if (sq2 > 0.65) { dot(sx2r + 1, 15, "#ffffff"); dot(sx2r, 14, "#e1ecfc"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return wrist_splint_brace_8bit;
},
function(){
const roll_top_wooden_desk_8bit = (() => {
  // 蛇腹ふたが閉まる書斎デスク 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    // 蛇腹開閉（開 -> からから閉じる -> 少し保つ -> 開く）
    let closeAmt = 0;
    if (t >= 8 && t < 20) closeAmt = 0.5 - 0.5 * Math.cos((t - 8) / 12 * Math.PI);
    else if (t >= 20 && t < 29) closeAmt = 1;
    else if (t >= 29 && t < 41) closeAmt = 0.5 + 0.5 * Math.cos((t - 29) / 12 * Math.PI);
    const moving = (t >= 8 && t < 20) || (t >= 29 && t < 41);
    const shBot = Math.round(6 + closeAmt * 4);

    // 上部クラウン天板
    rect(5, 4, 14, 1, "#f2ba79");
    rect(4, 5, 16, 6, "#995427");
    // 側板の丸み立体感
    for (let y = 5; y <= 10; y++) {
      px(4, y, "#bd7239");
      px(19, y, "#4d2712");
    }

    // 内部の暗い書斎空間と小物
    rect(5, 5, 14, 6, "#24110a");
    // 棚板仕切り
    rect(5, 8, 14, 1, "#733c1b");
    px(9, 8, "#4d2712"); px(14, 8, "#4d2712");
    // 左: 緑本 / 中: 羊皮紙 / 右: インク壺
    px(6, 7, "#348a63"); px(7, 7, "#c48d24");
    px(10, 7, "#ede3cc"); px(11, 7, "#fffaf0");
    px(14, 7, "#5872a8"); px(16, 7, "#ede3cc"); px(17, 7, "#fffaf0");
    // 下部緑革デスクマット
    rect(6, 9, 12, 2, "#1e5942");
    rect(7, 10, 10, 1, "#348a63");
    px(7, 9, "#fffaf0");

    // 動く木製の蛇腹シャッター
    for (let y = 5; y <= shBot; y++) {
      const hi = (y % 2 === 1);
      for (let x = 5; x <= 18; x++) {
        px(x, y, hi ? (y < 7 ? "#f2ba79" : "#db9453") : "#733c1b");
      }
    }
    // 蛇腹下端の取っ手桟と真鍮錠前
    rect(5, shBot, 14, 1, "#4d2712");
    px(11, shBot, (moving || (t >= 21 && t <= 26)) ? "#fff3ab" : "#f5cc4f");
    px(12, shBot, "#c48d24");

    // 広い書き物天板
    rect(3, 11, 18, 1, "#f2ba79");
    rect(3, 12, 18, 1, "#733c1b");

    // 左右の袖引き出しと中央ニーホール
    rect(4, 13, 16, 6, "#2e160a");
    // 中央下引き出し
    rect(9, 13, 6, 2, "#995427");
    rect(9, 13, 6, 1, "#bd7239");
    px(11, 14, "#f5cc4f"); px(12, 14, "#fff3ab");
    // 左キャビネット（明るい側）
    rect(3, 13, 6, 6, "#995427");
    rect(3, 13, 6, 1, "#db9453");
    rect(3, 15, 6, 1, "#4d2712");
    rect(3, 16, 6, 1, "#bd7239");
    rect(3, 18, 6, 1, "#4d2712");
    px(5, 14, "#f5cc4f"); px(6, 14, "#fff3ab");
    px(5, 17, "#f5cc4f"); px(6, 17, "#c48d24");
    // 右キャビネット（陰側）
    rect(15, 13, 6, 6, "#733c1b");
    rect(15, 13, 6, 1, "#bd7239");
    rect(15, 15, 6, 1, "#4d2712");
    rect(15, 16, 6, 1, "#995427");
    rect(15, 18, 6, 1, "#2e160a");
    px(17, 14, "#f5cc4f"); px(18, 14, "#c48d24");
    px(17, 17, "#f5cc4f"); px(18, 17, "#c48d24");
    // 脚台
    rect(3, 19, 6, 1, "#733c1b");
    rect(15, 19, 6, 1, "#4d2712");

    // 巡る真鍮キラリ
    if (t >= 16 && t < 24) px(5, 14, "#fff3ab");
    if (t >= 38 && t < 46) px(17, 17, "#fff3ab");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return roll_top_wooden_desk_8bit;
},
function(){
const electric_candle_warmer_8bit = (() => {
  // 香りを溶かすキャンドル照明器 12fps・48コマ
  const S = 24, P = 48;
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
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // 黒い卓上台座
    rect(4, 19, 15, 2, "#2f2c45");
    rect(5, 18, 13, 1, "#4d486e");
    // 暖かな反射光と調光ツマミ
    rect(10, 18, 7, 1, glow > 0.4 ? "#d18c26" : "#824e35");
    px(7, 18, "#ffe275"); px(8, 18, "#8c5718");

    // 左から立ち上がり大きく弧を描く支柱（シェードと隙間を空けてくっきり）
    for (let y = 7; y <= 18; y++) {
      px(5, y, "#686291");
      px(6, y, "#3a3654");
    }
    px(5, 17, "#ffe275"); px(6, 17, "#d18c26");
    px(5, 6, "#686291"); px(6, 5, "#686291"); px(6, 6, "#3a3654");
    px(7, 4, "#8782ad"); px(7, 5, "#4d486e");
    px(8, 3, "#8782ad"); px(9, 3, "#686291"); px(10, 3, "#686291"); px(11, 3, "#4d486e");
    px(12, 3, "#686291"); px(13, 3, "#4d486e"); px(14, 4, "#4d486e");

    // ドーム型の黒いランプシェード（ネック下で右側に分離）
    rect(13, 4, 3, 1, "#686291");
    rect(12, 5, 5, 1, "#5c577d");
    rect(11, 6, 7, 1, "#484469");
    rect(10, 7, 9, 1, "#383452");
    px(12, 5, "#8782ad"); px(11, 6, "#8782ad"); px(10, 7, "#5c577d");
    // シェード内側の暖かな灯りと電球
    rect(11, 8, 7, 1, glow > 0.35 ? "#ffe275" : "#f5bd3d");
    rect(13, 8, 3, 1, "#fff7c2");
    px(14, 9, glow > 0.45 ? "#ffffff" : "#fff7c2");

    // 瓶キャンドル（透明ガラス＋クリーム蝋＋ラベル）
    rect(11, 13, 7, 5, "#e8b382");
    for (let y = 13; y <= 17; y++) {
      px(11, y, "#d8e6f7");
      px(17, y, "#7888a6");
    }
    rect(12, 13, 5, 1, "#fff7c2");
    rect(12, 14, 5, 1, "#fad6ae");
    rect(13, 15, 3, 2, "#e8dec8");
    px(13, 16, "#853830"); px(14, 16, "#853830"); px(15, 16, "#853830");
    rect(12, 17, 5, 1, "#a9bdd9");
    px(12, 14, "#ffffff"); px(12, 15, "#ffffff"); px(12, 16, "#d8e6f7");
    px(14, 13, "#3a3654");

    // ふわりと昇る香りの波（キャンドルと電球の空間）
    for (let k = 0; k < 3; k++) {
      const s = (k + Math.floor(t / 4)) % 3;
      if (s < 2) {
        const off = ((k + Math.floor(t / 6)) % 2 === 0) ? 0 : 1;
        dot(12 + off, 12 - k, s === 0 ? "#fff2d9" : "#ffe275");
      }
      const s2 = (k + Math.floor(t / 4) + 1) % 3;
      if (s2 < 2) {
        const off2 = ((k + Math.floor(t / 6)) % 2 === 0) ? 0 : -1;
        dot(16 + off2, 12 - k, s2 === 0 ? "#fff2d9" : "#ffe275");
      }
    }
    if (glow > 0.65) {
      dot(10, 9, "#ffe275");
      dot(18, 9, "#ffe275");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return electric_candle_warmer_8bit;
},
function(){
const moonstone_moth_grub_8bit = (() => {
  // 月光を纏う真珠色の小さな星芋虫 12fps・48コマ
  const S = 24, P = 48;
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
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function ball(cx, cy, r, tint) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.05) continue;
        let col;
        if (d2 > 0.72) col = "#6373b3";
        else if (v > 0.3 && tint) col = tint;
        else if (u < -0.15 && v < -0.15) col = "#ffffff";
        else if (u + v < 0.25) col = "#dce8ff";
        else col = "#9ab2eb";
        px(x, y, col);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const arch = 0.5 + 0.5 * Math.sin(ph);

    // 5つのふっくら丸い真珠節（左尾 -> 右頭）
    const segs = [
      { x: 4.5 + arch * 1.4, y: 15.0, r: 2.0, tint: "#cbb3f2" },
      { x: 7.5 + arch * 1.0, y: 14.5 - arch * 2.0, r: 2.3, tint: "#9ce3db" },
      { x: 10.8 + arch * 0.2, y: 14.0 - arch * 3.5, r: 2.6, tint: "#cbb3f2" },
      { x: 14.0 - arch * 0.6, y: 14.6 - arch * 2.0, r: 2.4, tint: "#9ce3db" },
      { x: 17.2 - arch * 1.0, y: 13.0 - arch * 0.6, r: 2.9, tint: "#9ce3db" }
    ];

    // 小さな足（接地感を出す）
    px(segs[0].x, 17, "#6373b3");
    px(segs[1].x, 17 - Math.round(arch * 1.5), "#6373b3");
    px(segs[3].x, 17 - Math.round(arch * 1.5), "#6373b3");
    px(segs[4].x - 1, 17, "#6373b3");

    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      ball(s.x, s.y, s.r, s.tint);
      if (i === 0) {
        // 尻尾の星粒
        px(s.x - 2, s.y - 1, "#ffd952");
      }
      if (i >= 1 && i <= 3) {
        // 背中で瞬く星粒
        const tw = Math.sin(ph * 2 - i * 1.4);
        dot(Math.round(s.x), Math.round(s.y - s.r - 1.2), tw > 0.35 ? "#ffffff" : "#ffd952");
      }
    }

    // 頭の可愛い目・ほっぺ・金色の触角（はっきり描く）
    const h = segs[4];
    const hx = Math.round(h.x), hy = Math.round(h.y);
    const blink = t >= 38 && t <= 40;
    if (blink) {
      dot(hx + 1, hy, "#201730"); dot(hx + 2, hy, "#201730");
    } else {
      dot(hx + 1, hy - 1, "#201730"); dot(hx + 1, hy, "#201730");
      dot(hx + 2, hy - 1, "#201730"); dot(hx + 2, hy, "#201730");
      dot(hx + 1, hy - 1, "#ffffff");
    }
    dot(hx + 2, hy + 1, "#f2a5c8");

    const sw = Math.round(Math.sin(ph + 0.6) * 0.6);
    px(hx - 1, hy - 3, "#c2d4f7"); px(hx - 1 + sw, hy - 4, "#ffd952");
    px(hx + 1, hy - 3, "#c2d4f7"); px(hx + 1 + sw, hy - 4, "#fff5b5");

    // 漂う星粒
    if (Math.sin(ph * 2) > 0.25) dot(9, Math.round(6 - arch), "#fff5b5");
    if (Math.sin(ph * 2 + 2.4) > 0.3) dot(14, Math.round(5 - (1 - arch)), "#9ce3db");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return moonstone_moth_grub_8bit;
},
function(){
const solar_eclipse_model_8bit = (() => {
  // 影が重なる日食の軌道実験 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    // 内側3..20に収めてアウトライン2..21 (20px = 83.3%)
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const sweep = Math.sin(ph);
    const moonX = 11.5 + sweep * 0.6;
    const moonY = 10.0 + sweep * 2.0;
    const shadowOn = Math.max(0, 1 - Math.abs(sweep) / 0.56);

    // 木製軌道台座とレール
    rect(4, 17, 16, 2, "#754128");
    rect(4, 17, 16, 1, "#9e5e38");
    rect(9, 17, 6, 1, "#2e1912");
    px(3, 17, "#e0a938"); px(3, 18, "#ab7722");
    px(20, 17, "#e0a938"); px(20, 18, "#ab7722");

    // 太陽と地球の真鍮支柱
    rect(6, 13, 1, 4, "#e0a938");
    rect(5, 16, 3, 1, "#ab7722");
    rect(17, 14, 1, 3, "#e0a938");
    rect(16, 16, 3, 1, "#ab7722");
    // 月のスライド支柱
    const mx = Math.round(moonX), my = Math.round(moonY);
    for (let y = my + 2; y <= 17; y++) px(mx, y, "#e0a938");
    px(mx - 1, 17, "#fae078"); px(mx, 17, "#e0a938");

    // 光線点線
    const maxRay = shadowOn > 0.3 ? mx - 2 : 14;
    for (let x = 9; x <= maxRay; x += 2) {
      if (((x + Math.floor(t / 4)) & 1) === 0) dot(x, 10, "#ffe875");
    }

    // 左: 明るい光源球（太陽）
    const sx = 5.8, sy = 10.0, sr = 2.8;
    for (let y = 6; y <= 14; y++) {
      for (let x = 3; x <= 9; x++) {
        const d = Math.hypot(x - sx, y - sy);
        if (d > sr) continue;
        px(x, y, d < 1.2 ? "#ffffff" : d < 2.1 ? "#ffe875" : "#f5881b");
      }
    }
    const fl = (Math.floor(t / 6) & 1) ? 1 : 0;
    dot(6, 6 - fl, "#ffe875");
    dot(6, 14, "#ffc130");

    // 右: 青い地球球＋大陸＋スライドする日食影
    const ex = 17.2, ey = 10.0, er = 3.2;
    const shY = 10.0 + sweep * 2.5;
    for (let y = 6; y <= 14; y++) {
      for (let x = 14; x <= 20; x++) {
        const u = (x - ex) / er, v = (y - ey) / er;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(1 - d2);
        const l = -0.8 * u + 0.55 * z;
        const land = (u > -0.25 && u < 0.35 && v > -0.35 && v < 0.35) || (u > 0.1 && v > 0.35 && v < 0.72);
        let col;
        if (v < -0.72) col = "#ffffff";
        else if (land) col = l > 0.2 ? "#6cd162" : "#2e7d3c";
        else col = l > 0.5 ? "#58a4eb" : l > 0.1 ? "#2e6ec2" : "#122652";
        if (shadowOn > 0.05) {
          const sd = Math.hypot((x - (ex - 1.1)) / (1.7 * (0.45 + 0.55 * shadowOn)), (y - shY) / 1.6);
          if (sd < 0.92 && l > -0.15) col = "#0c0d1f";
        }
        px(x, y, col);
      }
    }

    // 中央: 灰色の小さな月
    for (let y = my - 2; y <= my + 2; y++) {
      for (let x = mx - 2; x <= mx + 2; x++) {
        const u = (x - moonX) / 1.9, v = (y - moonY) / 1.9;
        if (u * u + v * v > 1.02) continue;
        const col = u < -0.45 ? "#fffbe0" : u < 0.1 ? "#a8b3cf" : (v > 0.2 ? "#474f69" : "#727d9c");
        px(x, y, col);
      }
    }

    // 皆既時のキラリ
    if (shadowOn > 0.78) dot(14, 10, "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return solar_eclipse_model_8bit;
},
function(){
const obsidian_eclipse_buckler_8bit = (() => {
  // 日食の輪が輝く黒曜の小円盾 12fps・48コマ
  const S = 24, P = 48;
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
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  const GOLD = ["#6e3b08", "#a8610e", "#db8f18", "#f7bc31", "#ffe26b", "#fff7ba", "#ffffff"];
  const OBS = ["#120e1f", "#231c3b", "#382c59", "#584682", "#836eb3", "#b8a8de"];

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const cx = 11.5, cy = 11.5;
    const outerR = 8.4, innerR = 6.2;
    const flashA = ph - Math.PI * 0.5;

    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const flare = Math.pow(Math.max(0, Math.cos(ang * 4)), 6) * 0.8;
        if (r > outerR + flare) continue;

        const da = Math.abs(Math.atan2(Math.sin(ang - flashA), Math.cos(ang - flashA)));
        const trailA = Math.atan2(Math.sin(flashA - ang), Math.cos(flashA - ang));
        const comet = Math.max(0, 1 - da / 0.65);
        const trail = (trailA > 0 && trailA < 1.3) ? (1 - trailA / 1.3) * 0.55 : 0;

        if (r >= innerR) {
          // 黄金色の日食コロナ外輪
          let l = 0.44 - dx * 0.03 - dy * 0.035 + comet * comet * 0.65 + trail * 0.45;
          if (r > outerR - 0.8 && comet < 0.2) l -= 0.14;
          const idx = Math.max(0, Math.min(GOLD.length - 1, Math.floor(l * 6.0)));
          px(x, y, GOLD[idx]);
        } else if (r >= 2.9) {
          // 艶やかな漆黒黒曜盤
          const diag = dx * 0.7 + dy * 0.7 - Math.sin(ph) * 0.9;
          let l = 0.25 + (-dx - dy) * 0.025;
          if (Math.abs(diag + 2.0) < 1.0) l += 0.38;
          else if (Math.abs(diag - 2.4) < 0.6) l += 0.22;
          if (r > innerR - 1.0 && da < 0.65) {
            px(x, y, da < 0.28 ? "#ffe26b" : "#db8f18");
          } else {
            px(x, y, OBS[Math.max(0, Math.min(OBS.length - 1, Math.floor(l * 5.0)))]);
          }
        } else if (r >= 2.0) {
          // 中央黒月を囲む日食の光の輪
          px(x, y, da < 0.55 ? "#ffffff" : da < 1.3 ? "#ffe26b" : "#db8f18");
        } else {
          // 中央の黒曜ボス
          px(x, y, (dx < -0.2 && dy < -0.2) ? "#6e5a9c" : (dx + dy < 0.4 ? "#2d2347" : "#0c0a14"));
        }
      }
    }

    // 4方向の小さな鋲ハイライト
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      px(cx + Math.cos(a) * 7.4, cy + Math.sin(a) * 7.4, "#fff7ba");
    }

    // 外周を巡るまぶしい閃光スター
    const fx = Math.round(cx + Math.cos(flashA) * 7.8);
    const fy = Math.round(cy + Math.sin(flashA) * 7.8);
    dot(fx, fy, "#ffffff");
    dot(fx - 1, fy, "#ffe26b"); dot(fx + 1, fy, "#ffe26b");
    dot(fx, fy - 1, "#ffe26b"); dot(fx, fy + 1, "#ffe26b");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return obsidian_eclipse_buckler_8bit;
},
function(){
const akashi_egg_dumplings_8bit = (() => {
  // 斜め下駄に並ぶ出汁の明石焼き 12fps・48コマ
  const S = 24, P = 48;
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
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  function ball(bx, by, wob) {
    const dy = wob < -0.58 ? 1 : 0;
    const x = Math.round(bx), y = Math.round(by + dy);
    // 丸みのあるぷるぷる卵焼き玉
    px(x, y - 1, "#fffbe0"); px(x + 1, y - 1, "#ffeb8f");
    px(x - 1, y, "#ffd44f"); px(x, y, "#ffd44f"); px(x + 1, y, "#edae24");
    px(x, y + 1, "#c77d14"); px(x + 1, y + 1, "#9e550a");
  }

  function scene(t) {
    const ph = t / P * Math.PI * 2;

    // 斜めの赤い木製下駄（左後ろ脚高・右前脚低）
    rect(4, 15, 2, 4, "#851b1d"); px(4, 15, "#b82a23");
    rect(11, 16, 2, 3, "#591014");
    for (let x = 3; x <= 15; x++) {
      const top = Math.round(11 - (x - 3) * 0.25);
      for (let y = top; y <= top + 4; y++) {
        px(x, y, y === top ? "#f57653" : (y === top + 4 ? "#851b1d" : "#b82a23"));
      }
    }
    px(3, 12, "#de4933"); px(3, 13, "#b82a23"); px(3, 14, "#851b1d");

    // 2段×3列の丸い黄色い明石焼き
    ball(5, 9, Math.sin(ph * 2));
    ball(9, 8, Math.sin(ph * 2 + 1.0));
    ball(13, 7, Math.sin(ph * 2 + 2.0));
    ball(6, 13, Math.sin(ph * 2 + 3.0));
    ball(10, 12, Math.sin(ph * 2 + 4.0));
    ball(14, 11, Math.sin(ph * 2 + 5.0));

    // 右下の藍色の出汁椀
    rect(14, 16, 6, 3, "#2f3d61");
    rect(15, 19, 4, 1, "#1c243b");
    px(14, 16, "#758dc2"); px(15, 17, "#4b608f"); px(19, 17, "#1c243b");
    const dSh = Math.sin(ph * 2) > 0 ? "#f0c259" : "#cc9635";
    rect(15, 15, 4, 1, "#cc9635");
    px(16, 15, dSh); px(18, 15, dSh);
    px(17, 15, "#58bd53");
    px(14, 15, "#758dc2"); px(19, 15, "#4b608f");

    // 淡紫の影を添えたほわほわ湯気（明背景でもくっきり）
    function steam(bx, baseY, seed) {
      for (let k = 0; k < 4; k++) {
        if ((k - Math.floor(t / 3) + seed * 2 + 48) % 5 >= 3) continue;
        const sx = bx + Math.round(Math.sin(k * 1.4 - ph * 2 + seed) * 0.7);
        dot(sx - 1, baseY - k, "#a399bd");
        dot(sx, baseY - k, "#ffffff");
      }
    }
    steam(7, 5, 0);
    steam(12, 4, 1);
    steam(17, 13, 2);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return akashi_egg_dumplings_8bit;
},
function(){
const linen_drawstring_bread_bag_8bit = (() => {
  // 口紐をキュッと絞るリネン保存袋 12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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

  const LINEN = ["#786248", "#9e8564", "#c2ab88", "#e0cfaf", "#f2e7d0", "#fcf6e8"];

  function scene(t) {
    const ph = t / P * Math.PI * 2;
    const cinch = 0.5 - 0.5 * Math.cos(ph);
    const sway = Math.round(Math.sin(ph) * 0.7);
    const cx = 11.5;
    const neckHW = 4.2 - cinch * 1.1;

    // ふわりと揺れる上部のフリル口
    for (let y = 3; y <= 7; y++) {
      const v = (y - 3) / 4;
      const hw = neckHW + (1 - v) * (2.6 + cinch * 0.5);
      const x0 = Math.round(cx - hw + sway * (1 - v));
      const x1 = Math.round(cx + hw + sway * (1 - v));
      for (let x = x0; x <= x1; x++) {
        const u = (x - (cx + sway * (1 - v))) / hw;
        if (y === 3 && ((x & 1) === 0)) continue;
        const pleat = Math.sin(u * 9.0) * 0.18;
        const col = LINEN[Math.max(0, Math.min(5, Math.floor((0.68 - u * 0.25 + pleat - v * 0.12) * 5.0)))];
        px(x, y, y === 3 ? "#69543c" : col);
      }
    }

    // ぷっくり丸いリネン袋本体
    for (let y = 8; y <= 20; y++) {
      const v = (y - 8) / 12;
      let hw;
      if (v < 0.25) hw = neckHW + (v / 0.25) * (6.2 - neckHW);
      else if (v < 0.80) hw = 6.2 + Math.sin((v - 0.25) / 0.55 * Math.PI) * 0.8;
      else hw = 6.2 - (v - 0.80) / 0.20 * 1.8;
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let l = 0.28 + 0.55 * (-0.38 * u + 0.65 * z - 0.18 * v);
        if (v < 0.45) l += Math.sin(u * 9.0) * (1 - v / 0.45) * (0.12 + cinch * 0.12);
        px(x, y, LINEN[Math.max(0, Math.min(5, Math.floor(l * 5.2)))]);
      }
    }

    // 中央の麦穂の刺繍ワンポイント
    px(11, 17, "#996518"); px(11, 16, "#d19326"); px(12, 15, "#d19326"); px(12, 14, "#d19326"); px(12, 13, "#f5c74c");
    px(10, 15, "#f5c74c"); px(13, 15, "#d19326");
    px(10, 14, "#fff09e"); px(13, 14, "#f5c74c");
    px(11, 13, "#f5c74c"); px(13, 13, "#f5c74c");
    px(12, 12, "#fff09e");

    // キュッと締まる茶色の口紐と左右の輪・結び目
    const nl = Math.round(cx - neckHW), nr = Math.round(cx + neckHW);
    for (let x = nl; x <= nr; x++) {
      px(x, 8, ((x + Math.round(cinch)) & 1) ? "#ba7a4c" : "#8c5630");
      px(x, 9, "#61381d");
    }
    // 結び目と中央の垂れ
    px(11, 9, "#ba7a4c"); px(12, 9, "#8c5630");
    px(10, 10, "#8c5630"); px(13, 10, "#61381d");
    px(10, 11, "#ba7a4c"); px(13, 11, "#8c5630");

    // 左右へ引かれる紐端
    const pull = Math.round(cinch * 1.4);
    px(nl - 1, 9, "#8c5630"); px(nl - 2 - pull, 10, "#8c5630"); px(nl - 2 - pull, 11, "#ba7a4c");
    px(nr + 1, 9, "#8c5630"); px(nr + 2 + pull, 10, "#61381d"); px(nr + 2 + pull, 11, "#8c5630");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return linen_drawstring_bread_bag_8bit;
},
function(){
const weather_season_wheel_ui_8bit = (() => {
  // 四季が巡る丸い季節ダイヤルUI 12fps・48コマ
  const S = 24, P = 48;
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
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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

  function pointerAngle(t) {
    const q = Math.floor(t / 12);
    const local = t % 12;
    let frac = 0;
    if (local >= 7) {
      const u = (local - 7) / 5;
      frac = u < 0.8 ? (0.5 - 0.5 * Math.cos(u / 0.8 * Math.PI)) * 1.07 : 1.07 - (u - 0.8) / 0.2 * 0.07;
    }
    return (-Math.PI * 0.75) + (q + frac) * (Math.PI * 0.5);
  }

  function scene(t) {
    const cx = 11.5, cy = 11.5;
    const outerR = 9.0, innerR = 7.3;
    const activeQ = Math.floor(((t + 2) % P) / 12);
    const pals = [
      ["#b54d75", "#e87ea6", "#ffa8cb"], // 春: 桜
      ["#b86a10", "#e68e15", "#ffbb33"], // 夏: 太陽
      ["#9e321a", "#e05b24", "#ff9b5c"], // 秋: 紅葉
      ["#32649c", "#5aa4ed", "#a8dcff"]  // 冬: 雪
    ];

    // 黄金ベゼル外枠と4色の季節セクター
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        if (d >= innerR) {
          const l = 0.5 - (dx + dy) * 0.035;
          px(x, y, l > 0.65 ? "#fff7c2" : l > 0.45 ? "#ffe275" : l > 0.28 ? "#e8b33c" : "#a36c1c");
        } else if (x === 11 || x === 12 ? Math.abs(dx) < 0.6 : false) {
          px(x, y, "#b57d24");
        } else if (Math.abs(dy) < 0.6) {
          px(x, y, "#b57d24");
        } else {
          const q = dx < 0 ? (dy < 0 ? 0 : 3) : (dy < 0 ? 1 : 2);
          const lit = q === activeQ;
          const p = pals[q];
          if (lit && d > innerR - 1.1) px(x, y, "#ffffff");
          else px(x, y, lit ? p[2] : (d < innerR * 0.72 ? p[1] : p[0]));
        }
      }
    }

    // 四隅の小さな季節記号
    // TL 春: 桜花
    const sp = activeQ === 0 ? "#ffffff" : "#ffd1e2";
    px(8, 7, sp); px(7, 8, sp); px(9, 8, sp); px(8, 9, sp); px(8, 8, "#ffe275");
    // TR 夏: 太陽
    const su = activeQ === 1 ? "#ffffff" : "#fff09e";
    px(15, 8, su); px(14, 8, su); px(16, 8, su); px(15, 7, su); px(15, 9, su);
    // BR 秋: 紅葉
    const au = activeQ === 2 ? "#ffffff" : "#ffc58f";
    px(15, 14, au); px(14, 15, au); px(15, 15, au); px(16, 15, au); px(15, 16, "#9e321a");
    // BL 冬: 雪結晶
    const wi = activeQ === 3 ? "#ffffff" : "#e3f5ff";
    px(8, 14, wi); px(7, 15, wi); px(8, 15, wi); px(9, 15, wi); px(8, 16, wi);

    // 4方向の黄金リベット
    px(11, 3, "#ffffff"); px(12, 20, "#ffe275"); px(3, 11, "#ffe275"); px(20, 12, "#e8b33c");

    // 回転する黄金指針と中央ボス
    const ang = pointerAngle(t);
    for (let k = 1; k <= 5; k++) {
      const tx = Math.round(cx + Math.cos(ang) * k);
      const ty = Math.round(cy + Math.sin(ang) * k);
      dot(tx, ty, k >= 4 ? "#ffffff" : "#ffe275");
    }
    px(11, 11, "#fff7c2"); px(12, 11, "#ffe275");
    px(11, 12, "#e8b33c"); px(12, 12, "#a36c1c");
    dot(11, 11, "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % P) + P) % P);
    flush();
    return canvas;
  };
})();
return weather_season_wheel_ui_8bit;
}
]);
