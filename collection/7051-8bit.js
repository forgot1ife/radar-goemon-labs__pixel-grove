window.pixelBatch("7051-8bit",[
function(){
const rail_inspection_velocipede_8bit = (() => {
  // 線路点検自転車　12fps・24コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (let i = 0; i < 40; i++) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function wheel(cx, cy, r, ang, hub) {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y);
        if (d >= r - 0.65 && d <= r + 0.35) {
          px(cx + x, cy + y, y < 0 ? "#b8c7d9" : "#647285");
        } else if (d < r - 0.65) {
          px(cx + x, cy + y, "#2e3545");
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      const a = ang + k * Math.PI / 2;
      px(cx + Math.round(Math.cos(a) * (r - 1)), cy + Math.round(Math.sin(a) * (r - 1)), "#d9e6f5");
    }
    px(cx, cy, hub);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    const t = f / N;
    const ang = t * Math.PI * 2;
    const tieShift = Math.floor(t * 16) % 4;
    const lever = Math.round(Math.sin(ang));

    // 奥レールと三輪目（補助車輪）
    for (let x = 10; x <= 18; x++) px(x, 12, "#8f9eb0");
    wheel(14, 10, 2, ang * 1.5, "#f2b84b");

    // 手前レールと流れる枕木
    for (let x = 3; x <= 20; x++) {
      px(x, 19, "#d2dfed");
      px(x, 20, ((x + tieShift) % 4 < 2) ? "#7d5438" : "#566375");
    }

    // 赤い細フレーム（三輪連結アーム）
    line(14, 10, 12, 13, "#a82430");
    line(12, 13, 11, 15, "#e03a3e");
    line(7, 16, 11, 15, "#c92b36");
    line(7, 16, 8, 11, "#e84848");
    line(8, 11, 15, 11, "#e84848");
    line(8, 11, 11, 15, "#d6323a");
    line(15, 11, 11, 15, "#b8222e");
    line(15, 11, 16, 16, "#e84848");
    px(9, 10, "#ff7873");
    px(12, 10, "#ff7873");

    // サドルと手押しバー・前照灯
    px(6, 9, "#693b24"); px(7, 9, "#8c5230"); px(8, 9, "#8c5230"); px(9, 9, "#522c1a");
    line(15, 10, 14 + lever, 6, "#d4e0ed");
    px(13 + lever, 6, "#8c5230");
    px(15 + lever, 6, "#ffd166");
    // 前方の小さな黄色点検灯
    px(16, 10, "#f5b83d"); px(17, 10, "#fff4b0");
    if (f % 6 < 3) dot(19, 10, "#fff8cf");

    // 鉄の前後輪
    wheel(7, 16, 2.5, ang, "#ffd166");
    wheel(16, 16, 2.5, ang, "#ffd166");

    // ペダルとクランクの回転
    const p1x = 11 + Math.round(Math.cos(ang) * 2);
    const p1y = 15 + Math.round(Math.sin(ang) * 2);
    const p2x = 11 - Math.round(Math.cos(ang) * 2);
    const p2y = 15 - Math.round(Math.sin(ang) * 2);
    line(11, 15, p2x, p2y, "#7c8b9e");
    px(p2x, p2y, "#3a4252");
    px(11, 15, "#f2c14e");
    line(11, 15, p1x, p1y, "#dce8f5");
    px(p1x, p1y, "#ffde7a");

    // 後方の軽快な風線
    if (f % 12 < 6) dot(2, 14, "#b8e1ff");
    if ((f + 4) % 12 < 5) dot(3, 12, "#e0f2ff");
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
return rail_inspection_velocipede_8bit;
},
function(){
const espadrille_rope_shoe_8bit = (() => {
  // エスパドリーユ　12fps・24コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // 右向き側面（幅18px）
  const shape = [
    ".BBBB.............",
    "BWWWWB............",
    "BWBBWBLMMMM.......",
    "BWBBBWLLLLMMBBB...",
    "BWWWWWWBBWWWWBWWB.",
    "BWWBBWWBBWWWWBWWWB",
    "BWWBBWWBBWWBWWWWWB",
    "BWWBBWWBBWWBWWWCCB",
    "RRRRRRRRRRRRRRRRRR",
    "rRrRrRrRrRrRrRrRrR",
    ".DDDDDDDDDDDDDDDD."
  ];
  const pal = {
    B: "#2d7dd2", W: "#f5faff", L: "#d9c29c", M: "#a8875b",
    C: "#1b5094", R: "#e3b868", r: "#b88238", D: "#7d5422"
  };

  function scene(f) {
    const t = f / N;
    const wave = (Math.sin(t * Math.PI * 2 - Math.PI / 2) + 1) * 0.5;
    const lift = wave * 3.4;
    const bob = Math.round(wave * 1.2);
    const ox = 3, oy = 8 - bob;

    // 地面に落ちる淡い影
    const shY = 20;
    for (let x = 7; x <= 20; x++) {
      if (wave < 0.7 || x >= 11) dot(x, shY, "#8aa8c4");
    }

    // かかとを浮かせる弾性シアー変換
    for (let j = 0; j < shape.length; j++) {
      const row = shape[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = pal[ch];
        // つま先の麻縄と帆布のストライプ照り
        if (ch === "R" && (i + j) % 2 === 0) c = "#f2d28b";
        if (ch === "r" && (i + j) % 2 === 0) c = "#cf9b4a";
        if (ch === "B" && j <= 2) c = "#55a4f0";
        const dy = Math.round(lift * Math.max(0, (16 - i) / 16));
        px(ox + i, oy + j - dy, c);
      }
    }

    // 軽やかな夏風・キラキラ粒
    const sp = f % 24;
    if (sp >= 4 && sp < 14) {
      const p = (sp - 4) / 10;
      dot(3 - Math.round(p), 16 - Math.round(p * 3), sp % 4 < 2 ? "#ffffff" : "#9fe3ff");
    }
    if (sp >= 10 && sp < 20) {
      const p = (sp - 10) / 10;
      dot(6 - Math.round(p * 2), 6 - Math.round(p), "#fff5b8");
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
return espadrille_rope_shoe_8bit;
},
function(){
const cold_spray_can_med_8bit = (() => {
  // 冷却スプレー缶　12fps・24コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    b: "#2a7fd4", B: "#6bc2ff", n: "#174b8c",
    s: "#d8e7f2", S: "#8aa3bd", d: "#566e87",
    W: "#f4fbff", I: "#cbe8fa", c: "#34a4eb", C: "#1d6cb8"
  };

  function scene(f) {
    // 押し込みサイクル：2〜13コマで勢いよく噴射
    const spraying = f >= 2 && f <= 16;
    const press = (f >= 2 && f <= 11) ? 1 : 0;

    // 青いノズル
    art(5, 3 + press, [
      ".BBb.",
      "bBBbn",
      "bbnnb"
    ], pal);
    px(9, 4 + press, "#1a3552");

    // 金属の肩と口金
    art(3, 6, [
      ".sSSd..",
      "sSSsSSd"
    ], pal);

    // 白と水色の冷却缶本体
    art(3, 8, [
      "WWWWWII",
      "cCCCCcc",
      "WWcWWII",
      "WcWcWII",
      "WWcWWII",
      "WWWWWII",
      "cCCCCcc",
      "IIIIIcc",
      "WWWWWII",
      "cCCCCcc",
      "WWWWWII",
      "sSSSSdd"
    ], pal);

    // 噴射ミスト（真っ白な冷気と氷晶）
    if (spraying) {
      const p = (f - 2) / 14;
      const reach = Math.min(1, p * 2.1);
      const fade = p > 0.55 ? (p - 0.55) / 0.45 : 0;
      const maxDx = Math.round(10 * reach);
      for (let dx = 1; dx <= maxDx; dx++) {
        const cx = 11 + dx;
        const spread = Math.max(0, Math.floor(dx * 0.45));
        for (let dy = -spread; dy <= spread; dy++) {
          const hash = (dx * 7 + (dy + 5) * 13 + f * 5) % 11;
          if (dx > maxDx - 2 && hash < 5) continue;
          if (fade > 0 && hash < Math.floor(fade * 9)) continue;
          if (Math.abs(dy) === spread && dx > 3 && hash < 4) continue;
          const col = (Math.abs(dy) <= 1 && dx < 6) ? "#ffffff"
            : (hash % 3 === 0 ? "#ffffff" : hash % 3 === 1 ? "#c7f2ff" : "#7fd6ff");
          if (dx <= 5 && Math.abs(dy) <= 1 && fade < 0.4) {
            px(cx, 5 + dy, col);
          } else {
            dot(cx, 5 + dy, col);
          }
        }
      }
      // 上下に舞う小さな冷気粒
      const drift = Math.floor(p * 6);
      if (f < 15) {
        dot(14 + drift, 2 + (f % 2), "#d6f6ff");
        dot(15 + drift, 9 + (f % 3), "#a6e6ff");
      }
    } else {
      // 静止時のノズル先端に小さな残気キラキラ
      if (f === 17 || f === 18) dot(12, 5, "#d8f4ff");
      if (f === 19) dot(13, 4, "#ffffff");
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
return cold_spray_can_med_8bit;
},
function(){
const urban_vertical_planter_8bit = (() => {
  // 立体花壇タワー　12fps・24コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function pot(y, hw) {
    for (let x = 11 - hw; x <= 12 + hw; x++) {
      const shade = x < 10 ? "#d97b52" : x > 14 ? "#874029" : "#b85c38";
      px(x, y, x < 11 ? "#eb956c" : shade);
      if (x >= 12 - hw && x <= 11 + hw) px(x, y + 1, x > 13 ? "#6b311e" : "#9c492b");
    }
  }

  function flowerCluster(y, hw, sway, cols) {
    for (let x = 11 - hw; x <= 12 + hw; x++) {
      const gcol = (x + y) % 2 === 0 ? "#43a34f" : "#2b783c";
      px(x + sway, y, gcol);
      if (x === 11 - hw || x === 12 + hw) {
        px(x + sway, y + 1, "#5ec25a");
      }
    }
    // 花々（赤・黄・桃）
    const spots = [-hw + 1, 0, hw];
    for (let k = 0; k < spots.length; k++) {
      const fx = 11 + spots[k] + sway;
      const c = cols[k % cols.length];
      px(fx, y - 1, c);
      px(fx + 1, y - 1, c);
      px(fx, y, "#fff199");
      if (k === 1) px(fx + 1, y - 2, c);
    }
  }

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const sw1 = Math.round(Math.sin(a) * 0.65);
    const sw2 = Math.round(Math.sin(a - 0.9) * 0.85);
    const sw3 = Math.round(Math.sin(a - 1.8) * 1.0);

    // 支柱と台座
    for (let y = 3; y <= 20; y++) {
      px(11, y, "#c2d0e0");
      px(12, y, "#6c7b8f");
    }
    // 支柱頭頂のキャップ
    px(11, 2, "#e0ecfa"); px(12, 2, "#8797ad");
    for (let x = 8; x <= 15; x++) px(x, 20, x < 12 ? "#5e6d82" : "#3a4454");
    for (let x = 9; x <= 14; x++) px(x, 19, "#708096");

    // 下段（広め）
    pot(16, 5);
    flowerCluster(15, 5, sw1, ["#eb445a", "#ffd23f", "#ff7ab6"]);
    // 垂れ下がる葉
    px(6 + sw1, 17, "#5ec25a");
    px(17 + sw1, 17, "#2b783c");

    // 中段
    pot(11, 4);
    flowerCluster(10, 4, sw2, ["#ff7ab6", "#eb445a", "#ffd23f"]);
    px(7 + sw2, 12, "#5ec25a");
    px(16 + sw2, 12, "#43a34f");

    // 上段（小さめ）
    pot(6, 3);
    flowerCluster(5, 3, sw3, ["#ffd23f", "#ff7ab6", "#eb445a"]);
    px(8 + sw3, 7, "#6fd464");

    // 風に舞う花びら
    const p1 = (f + 0) % 24;
    if (p1 < 18) {
      const px1 = 16 + Math.floor(p1 * 0.35);
      const py1 = 5 + Math.floor(p1 * 0.65);
      dot(px1 + Math.round(Math.sin(p1 * 0.6)), py1, p1 % 2 === 0 ? "#ffb3d9" : "#ff7ab6");
    }
    const p2 = (f + 12) % 24;
    if (p2 < 16) {
      dot(17 + Math.floor(p2 * 0.25), 10 + Math.floor(p2 * 0.45), "#ffe97f");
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
return urban_vertical_planter_8bit;
},
function(){
const irish_uilleann_pipes_8bit = (() => {
  // イリアンパイプ　12fps・24コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (let i = 0; i < 40; i++) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    const a = (f / N) * Math.PI * 2;
    const inflate = (Math.sin(a) + 1) * 0.5;
    const squeeze = 1 - inflate;
    const bulge = Math.round(inflate * 1.1);
    const bx = Math.round(squeeze * 1.2);

    // 三本の真鍮装飾ドローン管
    const drones = [
      [11, 11, 6, 4],
      [13, 10, 11, 3],
      [15, 11, 16, 4]
    ];
    for (const [x0, y0, x1, y1] of drones) {
      line(x0, y0, x1, y1, "#4d342b");
      // 真鍮リング
      px(Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), "#ffd166");
      px(x1, y1, "#ffde7a");
      px(x0, y0, "#c9922b");
    }

    // 旋律を吹くチャンター管
    line(15, 16, 20, 19, "#3d2922");
    px(17, 17, "#ffd166");
    px(20, 19, "#ffd166");
    px(19, 18, "#6e4e42");

    // 深い緑の布袋（ふいごで膨らむ）
    for (let y = 11 - bulge; y <= 18 + Math.floor(bulge * 0.5); y++) {
      for (let x = 7; x <= 16; x++) {
        const ny = (y - 14.5) / (4 + bulge * 0.8);
        const nx = (x - 11.5) / 5.0;
        if (nx * nx + ny * ny <= 1.0) {
          let c = "#1f6940";
          if (ny < -0.35 && nx < 0.25) c = "#40ab68";
          else if (ny < -0.1) c = "#2c8a54";
          else if (ny > 0.45) c = "#124028";
          if (x === 11 && y === 12 - bulge) c = "#66cc88";
          // 金色の縁飾り
          if (y === 14 && (x === 14 || x === 15)) c = "#e6b84a";
          px(x, y, c);
        }
      }
    }
    // 袋と管の真鍮継ぎ手
    px(11, 11, "#e6b84a");
    px(13, 10, "#e6b84a");
    px(15, 11, "#e6b84a");

    // 手押しふいご（左側で開閉）
    const topY = 13 + bx;
    line(3, topY, 6, 15, "#8a522a");
    line(3, 18, 6, 17, "#663c1d");
    for (let y = topY + 1; y < 18; y++) {
      px(3, y, (y % 2 === 0) ? "#e8d5b0" : "#b89f78");
      px(4, y, "#d4bd94");
      px(5, y, "#b89f78");
    }
    px(6, 16, "#e6b84a");

    // 管先から舞う音符の粒
    const n1 = f % 24;
    if (n1 < 18) {
      const ny = 4 - Math.floor(n1 / 6);
      const nx = 18 + Math.floor(n1 / 8);
      if (ny >= 1 && nx <= 22) {
        dot(nx, ny, "#ffe375");
        dot(nx + 1, ny, "#fff7c2");
        if (ny + 1 <= 22) dot(nx, ny + 1, "#ffe375");
      }
    }
    const n2 = (f + 12) % 24;
    if (n2 < 16) {
      dot(13 + (n2 % 3 > 1 ? 1 : 0), 2 + (n2 < 8 ? 0 : -1), "#fff6cc");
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
return irish_uilleann_pipes_8bit;
},
function(){
const mudskipper_fin_walk_8bit = (() => {
  // トビハゼ　12fps・24コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    // 24コマで2回ひょこひょこ跳ね歩き
    const phase = (f % 12) / 12;
    const hop = Math.sin(phase * Math.PI);
    const lift = Math.round(hop * 2.4);
    const finUp = Math.round(hop * 3.0);
    const oy = 14 - lift;
    const tailWag = Math.round(Math.sin((f / N) * Math.PI * 2) * 1.1);

    // 地面の干潟影
    for (let x = 5; x <= 18; x++) {
      if (hop < 0.7 || (x >= 7 && x <= 16)) dot(x, 20, "#6c645a");
    }

    // 立つ背びれ
    for (let i = 0; i < 4; i++) {
      const top = oy - 2 - finUp + (i === 0 ? 1 : i === 3 ? 2 : 0);
      for (let y = top; y <= oy - 1; y++) {
        px(9 + i, y, (y === top) ? "#6ee2f5" : (i % 2 === 0 ? "#a3917b" : "#786958"));
      }
    }

    // 尾びれ（左）
    px(3, oy + 2 + tailWag, "#706254");
    px(3, oy + 3 + tailWag, "#8c7c6b");
    px(4, oy + 2 + tailWag, "#8c7c6b");
    px(4, oy + 3 + tailWag, "#695c4e");

    // 胴体（灰褐色＋水色斑点）
    for (let x = 5; x <= 19; x++) {
      const top = x >= 14 ? oy - 1 : x >= 8 ? oy : oy + 1;
      const bot = x >= 17 ? oy + 3 : x >= 9 ? oy + 4 : oy + 3;
      for (let y = top; y <= bot; y++) {
        let c = "#7c7061";
        if (y === bot) c = "#c7ba9f";
        else if (y === top) c = "#574c41";
        px(x, y, c);
      }
    }
    // 特徴的な水色の斑点
    px(8, oy + 1, "#6ee2f5");
    px(11, oy + 2, "#6ee2f5");
    px(13, oy + 1, "#3db2cc");
    px(15, oy + 2, "#6ee2f5");
    px(6, oy + 2, "#3db2cc");

    // 口元（笑顔の丸い鼻先）
    px(18, oy + 2, "#382c2b");
    px(19, oy + 2, "#4d3e3b");
    px(19, oy + 1, "#9c8d7b");

    // 頭頂の飛び出た大きな丸目
    px(15, oy - 3, "#f7fbff"); px(16, oy - 3, "#f7fbff");
    px(15, oy - 2, "#ffffff"); px(16, oy - 2, "#23222b");
    px(17, oy - 3, "#d9eaf5"); px(17, oy - 2, "#f7fbff");
    px(18, oy - 2, "#23222b");

    // 歩く二枚の胸びれ
    const step = (f % 12 < 6) ? 1 : -1;
    // 奥ひれ
    px(15 - step, oy + 4, "#594e43");
    px(16 - step, oy + 5, "#594e43");
    // 手前ひれ
    px(12 + step, oy + 4, "#948470");
    px(13 + step, oy + 4, "#7a6c5c");
    px(12 + step, oy + 5, "#a69580");
    px(13 + step, oy + 5, "#6b5e50");

    // 着地時の小さな水しぶき粒
    if (f % 12 === 10 || f % 12 === 11) {
      dot(19, 19, "#9ce8ff");
      dot(5, 19, "#b8f0ff");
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
return mudskipper_fin_walk_8bit;
},
function(){
const obsidian_mirror_pool_8bit = (() => {
  // 黒曜石の鏡面水盤　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    const cx = 11.5, cy = 10.5;
    // 下側の黒曜石の厚み断面（鋭い破断面）
    for (let y = 11; y <= 18; y++) {
      for (let x = 3; x <= 20; x++) {
        const nx = (x - cx) / 8.8;
        const ny = (y - (cy + 3.5)) / 4.2;
        if (Math.abs(nx) * 0.72 + Math.abs(ny) * 0.78 <= 1.0 && nx * nx + ny * ny <= 1.15) {
          let c = "#1b172b";
          if (y === 18) c = "#131020";
          else if ((x + y) % 5 === 0) c = "#464069";
          else if (x < 9 && y < 16) c = "#312c4d";
          else if (x > 15 && y < 16) c = "#3c375e";
          px(x, y, c);
        }
      }
    }

    // 上面の漆黒の黒曜石プレート
    for (let y = 5; y <= 15; y++) {
      for (let x = 3; x <= 20; x++) {
        const nx = (x - cx) / 8.8;
        const ny = (y - cy) / 5.1;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) {
          let c = "#231e38";
          if (d > 0.78) {
            c = (y < cy) ? "#7d79ad" : "#4a4470";
          } else if (d > 0.56) {
            c = (x < cx && y < cy) ? "#595482" : "#2e284a";
          } else {
            // 中央の澄んだ鏡面水盤（空を映す）
            const skyY = (y - 7) / 6;
            c = skyY < 0.35 ? "#6aa6d8" : skyY < 0.7 ? "#9cd0f5" : "#d9f2ff";
            if ((x === 9 && y === 9) || (x === 10 && y === 9) || (x === 14 && y === 10)) c = "#eef9ff";
          }
          px(x, y, c);
        }
      }
    }

    // 中心から外へ静かに広がる銀色の波紋（2段）
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 16) % N) / N;
      const rx = p * 5.8;
      const ry = p * 3.1;
      if (rx < 0.5) continue;
      const col = p < 0.55 ? "#ffffff" : p < 0.8 ? "#c2e5fa" : "#7cb4de";
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2;
        const wx = Math.round(cx + Math.cos(ang) * rx);
        const wy = Math.round(cy + Math.sin(ang) * ry);
        const nx = (wx - cx) / 6.3;
        const ny = (wy - cy) / 3.6;
        if (nx * nx + ny * ny <= 0.96) px(wx, wy, col);
      }
    }

    // 黒曜石の縁を走る淡い鏡面ハイライト
    const gl = f % 32;
    if (gl < 8) {
      px(5 + gl, 7 - (gl > 4 ? 1 : 0), "#c6c4f0");
    }
    if (gl >= 16 && gl < 22) {
      px(17 - (gl - 16), 14, "#9490c7");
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
return obsidian_mirror_pool_8bit;
},
function(){
const tin_sparking_raygun_8bit = (() => {
  // ブリキ光線銃　12fps・24コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pal = {
    R: "#e03038", h: "#ff726a", r: "#9c1a27",
    S: "#eef4fc", s: "#9ab0c7", d: "#5c6f87",
    G: "#202b3a", c: "#88cde6"
  };

  function scene(f) {
    const recoil = (f % 6 === 1) ? -1 : 0;
    const ox = 3 + recoil;

    art(ox, 5, [
      "...RR...",
      "..sSSs..",
      ".hRRRRh..",
      "hRRRRRRrs",
      "RRGGGGGRsSssSsSS",
      "RRGcGGGRSSSsSSSS",
      "rRGGGGGRdSdsdsdd",
      "rRRRRRRrs",
      ".rSSrRss.",
      ".hRRR.s..",
      ".RrrR....",
      "hRRR.....",
      "rRRr.....",
      "sSSs....."
    ], pal);

    // 透明カバー内の連続火花
    const pts = [
      [ox + 3, 9], [ox + 4, 10], [ox + 5, 9], [ox + 5, 11], [ox + 4, 11],
      [ox + 6, 10], [ox + 3, 11], [ox + 4, 9], [ox + 6, 9], [ox + 3, 10]
    ];
    for (let k = 0; k < 4; k++) {
      const idx = (f * 3 + k * 7) % pts.length;
      const [sx, sy] = pts[idx];
      const col = k === 0 ? "#fff9c4" : k === 1 ? "#ffbe33" : "#ff6b1a";
      px(sx, sy, col);
    }
    // 銃口の小さな光輪ちらつき
    if (f % 6 === 0 || f % 6 === 1) {
      dot(ox + 16, 10, "#fff8cc");
      dot(ox + 17, 9, "#ffb833");
      dot(ox + 17, 11, "#ff7b1a");
    } else if (f % 6 === 2) {
      dot(ox + 17, 10, "#ffe48f");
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
return tin_sparking_raygun_8bit;
},
function(){
const baseball_pitching_rubber_8bit = (() => {
  // 投手板と白球　12fps・24コマ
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
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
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
    const t = f / N;
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 0.65);

    // 赤土のマウンド
    for (let y = 13; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        const nx = (x - 11.5) / 8.8;
        const ny = (y - 19.5) / 6.2;
        if (nx * nx + ny * ny <= 1.0) {
          let c = "#b85c38";
          if (y <= 14) c = "#d97f54";
          else if (y >= 18) c = "#7d3a23";
          else if ((x * 5 + y * 3) % 7 === 0) c = "#9e4b2b";
          else if ((x * 3 + y * 7) % 11 === 0) c = "#d47a50";
          px(x, y, c);
        }
      }
    }

    // 埋まった白い長方形の投手板
    for (let x = 6; x <= 17; x++) px(x, 15, "#f5f8fc");
    for (let x = 5; x <= 18; x++) {
      px(x, 16, "#ffffff");
      px(x, 17, "#c8d1de");
    }

    // スピンする白球（上・手前へ回転）
    const cx = 11.5, cy = 7.5 + bob, r = 4.4;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r) {
          let c = "#f5f8fc";
          if (dx < -1 && dy < -1) c = "#ffffff";
          else if (dx > 1.5 || dy > 1.5) c = "#b8c6d9";
          else if (dy > 0.6) c = "#dde5f0";

          // 赤い縫い目が上から手前下へ回転移動
          const phi = Math.asin(Math.max(-0.99, Math.min(0.99, dy / r)));
          const rot = phi - t * Math.PI * 2;
          const seamX = Math.sin(rot * 1.0) * 1.85;
          if (Math.abs(Math.abs(dx) - (1.1 + seamX * 0.45 + Math.cos(rot) * 0.7)) < 0.58) {
            c = "#d92638";
          }
          px(x, y, c);
        }
      }
    }

    // 回転を示す勢い線
    const arc = f % 12;
    if (arc < 8) {
      dot(6, 5 + Math.floor(arc * 0.4), "#ffffff");
      dot(17, 6 + Math.floor(arc * 0.4), "#d9ecff");
    }
    if ((f + 5) % 12 < 7) {
      dot(5, 9, "#e6f4ff");
      dot(18, 9, "#ffffff");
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
return baseball_pitching_rubber_8bit;
},
function(){
const pressed_cork_tile_set_8bit = (() => {
  // コルク板二枚　12fps・24コマ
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function corkColor(x, y, seed) {
    const h = (x * 17 + y * 31 + seed * 13) % 19;
    if (h < 3) return "#8a5628";
    if (h < 7) return "#b3763b";
    if (h < 10) return "#f0c389";
    return "#d69a5c";
  }

  function drawTile(cy, seed, dimShadow) {
    const cx = 11.5;
    // 上面（ひし形）
    for (let dy = -4; dy <= 4; dy++) {
      const hw = Math.round((4.2 - Math.abs(dy)) * 1.9);
      for (let dx = -hw; dx <= hw; dx++) {
        const x = Math.round(cx + dx);
        const y = cy + dy;
        let c = corkColor(x, y - cy, seed);
        if (dimShadow && dy <= 1 && Math.abs(dx) <= hw - 2) {
          c = (x + y) % 3 === 0 ? "#693e1a" : "#875325";
        }
        px(x, y, c);
      }
    }
    // 左下の側面厚み
    for (let dx = -7; dx <= 0; dx++) {
      const topY = cy + 4 + Math.floor(dx / 2);
      px(Math.round(cx + dx), topY + 1, (dx % 3 === 0) ? "#855226" : "#a66c35");
      px(Math.round(cx + dx), topY + 2, "#7d4c22");
    }
    // 右下の側面厚み
    for (let dx = 1; dx <= 7; dx++) {
      const topY = cy + 4 - Math.floor(dx / 2);
      px(Math.round(cx + dx), topY + 1, (dx % 2 === 0) ? "#693e1a" : "#804e23");
      px(Math.round(cx + dx), topY + 2, "#593315");
    }
  }

  function scene(f) {
    const t = f / N;
    // 上の板がふわりと浮いて弾力感を示す
    const lift = Math.round(((Math.sin(t * Math.PI * 2 - Math.PI / 2) + 1) * 0.5) * 4);
    drawTile(14, 1, lift <= 2);
    drawTile(10 - lift, 2, false);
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
return pressed_cork_tile_set_8bit;
}
]);
