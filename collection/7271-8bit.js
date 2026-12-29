window.pixelBatch("7271-8bit",[
function(){
const hippo_wide_jaw_8bit = (() => {
  // 大きな臼歯が並ぶカバの顎　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const W = "#fffef8";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const SKIN = ["#362d3d", "#594c63", "#82738f", "#b09eba", "#d8cade"];
  const MOUTH = ["#451226", "#7a2440", "#b84660", "#e67890", "#ffabc0"];
  const TONGUE = ["#a83350", "#db5c78", "#ff90a6", "#ffc8d2"];
  const TOOTH = ["#aba3b5", "#d9d2e0", "#f5f0f8", "#ffffff"];

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const ph = f / N * Math.PI * 2;
    const open = Math.pow((1 + Math.cos(ph)) * 0.5, 0.85);
    const uy = Math.round(9 - open * 2.4);
    const ly = Math.round(13 + open * 3.8);
    const my = Math.round((uy + ly) * 0.5);

    // 大きく開く桃色の口内と丸い舌
    layer((b) => {
      for (let y = uy; y <= ly; y++) {
        for (let x = 5; x <= 18; x++) {
          const u = (x - 11.5) / 6.8;
          const v = (y - my) / Math.max(2, (ly - uy) * 0.58);
          const d = u * u + v * v;
          if (d > 1.0) continue;
          b[y * S + x] = d < 0.3 ? MOUTH[0] : d < 0.6 ? MOUTH[1] : (v < -0.1 ? MOUTH[2] : MOUTH[3]);
        }
      }
      // ぷっくりした舌
      if (open > 0.25) {
        for (let x = 8; x <= 15; x++) {
          const top = x >= 10 && x <= 13;
          px(b, x, ly - 1, top ? TONGUE[3] : TONGUE[2]);
          px(b, x, ly, TONGUE[0]);
        }
      }
    }, K);

    // 丸い上唇と二つの鼻の穴を持つカバの上顎
    layer((b) => {
      for (let y = uy - 5; y <= uy; y++) {
        for (let x = 4; x <= 19; x++) {
          const u = (x - 11.5) / 8.0;
          const v = (y - (uy - 2.3)) / 3.0;
          if (u * u + v * v > 1.0) continue;
          let c = SKIN[2];
          if (y === uy) c = MOUTH[3];
          else if (v < -0.35 && u < 0.3) c = SKIN[4];
          else if (v < 0.1) c = SKIN[3];
          else if (u > 0.45) c = SKIN[1];
          px(b, x, y, c);
        }
      }
      // 可愛い鼻の穴ふたつ
      px(b, 8, uy - 3, K); px(b, 9, uy - 3, SKIN[4]);
      px(b, 15, uy - 3, K); px(b, 14, uy - 3, SKIN[4]);
    }, K);

    // 上あごの四角い白い歯
    if (open > 0.15) {
      for (const tx of [7, 11, 15]) {
        px(g, tx, uy + 1, W); px(g, tx + 1, uy + 1, TOOTH[1]);
        if (open > 0.6) {
          px(g, tx, uy + 2, TOOTH[2]); px(g, tx + 1, uy + 2, TOOTH[0]);
        }
      }
    }

    // どっしり丸い下顎と左右の頬
    layer((b) => {
      for (let y = ly; y <= ly + 3; y++) {
        for (let x = 5; x <= 18; x++) {
          const u = (x - 11.5) / 7.2;
          const v = (y - (ly + 1.4)) / 2.4;
          if (u * u + v * v > 1.0) continue;
          px(b, x, y, y === ly ? MOUTH[3] : (y === ly + 3 ? SKIN[0] : (u > 0.35 ? SKIN[1] : SKIN[2])));
        }
      }
      // 両端の頬
      for (let y = uy; y <= ly; y++) {
        px(b, 4, y, SKIN[3]);
        px(b, 19, y, SKIN[1]);
      }
    }, K);

    // 下顎の大きな四角い白い臼歯と丸い牙
    const th = open > 0.55 ? 2 : 1;
    for (const [tx, tall] of [[6, true], [9, false], [13, false], [16, true]]) {
      const h = tall && open > 0.35 ? th + 1 : th;
      for (let k = 0; k < h; k++) {
        px(g, tx, ly - k, k === h - 1 ? W : TOOTH[2]);
        px(g, tx + 1, ly - k, k === h - 1 ? TOOTH[2] : TOOTH[0]);
      }
      // 歯の輪郭で四角くくっきり見せる
      if (ly - h >= 2) {
        px(g, tx, ly - h, K); px(g, tx + 1, ly - h, K);
      }
    }

    // あくびの小さな息ぷぅと歯のきらり
    if (f >= 20 && f <= 28) {
      const dx = Math.floor((f - 20) / 3);
      post.push([20 + dx, 8 - dx, f % 2 === 0 ? "#e8f2ff" : "#ffffff"]);
    }
    if (f >= 41 && f <= 45) {
      post.push([6, ly - th, W]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return hippo_wide_jaw_8bit;
},
function(){
const japanese_kane_hand_gong_8bit = (() => {
  // 撞木で打つ小さな祭りの摺り鉦　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const BRASS = ["#4d2d0c", "#855214", "#c2871f", "#f0c240", "#fff298"];
  const CORD = ["#520d1a", "#9c1e2e", "#e03a38", "#ff806a"];
  const WOOD = ["#472512", "#7d4822", "#bd793c", "#ebba70"];
  const ANTLER = ["#85725e", "#b8a38b", "#e3d6c2", "#fffaf0"];
  const GOLD = ["#f0b429", "#ffe366", "#fff8c4"];

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function seg(buf, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const local = f % 24;
    let swing = 0;
    if (local < 5) swing = 1 - local / 4;
    else if (local === 5) swing = 0;
    else if (local < 12) swing = (local - 5) / 7 * 0.8;
    else swing = 0.8 + Math.sin((local - 12) / 12 * Math.PI) * 0.2;

    const hit = local === 5 || local === 6;
    const gx = 9.5 + (hit ? (local === 5 ? -0.6 : 0.6) : 0);
    const gy = 13.5;

    // 祭りの赤い吊り紐（穴のあいた丸い輪）
    layer((b) => {
      px(b, 8, 3, CORD[3]); px(b, 9, 2, CORD[3]); px(b, 10, 2, CORD[2]); px(b, 11, 3, CORD[1]);
      px(b, 8, 4, CORD[2]); px(b, 11, 4, CORD[1]);
      px(b, 9, 5, CORD[3]); px(b, 10, 5, CORD[1]);
      seg(b, 8, 6, 8, 8, CORD[2]);
      seg(b, 11, 6, 11, 8, CORD[1]);
    }, K);

    // 真鍮の浅い丸皿鐘（摺り鉦）
    layer((b) => {
      // 厚みのある外側面スカート
      for (let y = 8; y <= 20; y++) {
        for (let x = 3; x <= 17; x++) {
          const u = (x - gx) / 6.8;
          const v = (y - (gy + 1.4)) / 5.4;
          if (u * u + v * v > 1.0) continue;
          px(b, x, y, u < -0.35 ? BRASS[3] : (u > 0.35 || v > 0.45 ? BRASS[0] : BRASS[1]));
        }
      }
      // 内側のくぼんだ磨き面と縁のハイライト
      for (let y = 7; y <= 19; y++) {
        for (let x = 3; x <= 17; x++) {
          const u = (x - gx) / 6.8;
          const v = (y - gy) / 5.2;
          const d = u * u + v * v;
          if (d > 1.0) continue;
          let c = BRASS[2];
          if (d > 0.72) c = (-u - v > 0.25) ? BRASS[4] : (u + v > 0.45 ? BRASS[1] : BRASS[3]);
          else if (d > 0.48 && v < 0) c = BRASS[0];
          else if (d > 0.48 && v > 0) c = BRASS[3];
          else if (-u - v > 0.15) c = BRASS[4];
          else if (u + v > 0.35) c = BRASS[1];
          px(b, x, y, c);
        }
      }
      // 紐通しの小さな穴と赤紐
      px(b, 8, 8, K); px(b, 11, 8, K);
      px(b, 8, 7, CORD[2]); px(b, 11, 7, CORD[2]);
    }, K);

    // 叩いた箇所から広がる黄金色の波紋
    if (local >= 5 && local <= 20) {
      const rt = (local - 5) / 15;
      const r = 1.6 + rt * 5.2;
      for (let i = 0; i < 16; i++) {
        if (rt > 0.65 && i % 2 === 0) continue;
        const a = i / 16 * Math.PI * 2;
        const rx = Math.round(gx + 3.2 + Math.cos(a) * r);
        const ry = Math.round(gy + 1.4 + Math.sin(a) * r * 0.8);
        if (rx >= 3 && ry >= 6 && rx <= 20 && ry <= 20) {
          post.push([rx, ry, rt < 0.3 ? GOLD[2] : rt < 0.65 ? GOLD[1] : GOLD[0]]);
        }
      }
    }

    // 鹿角の先端が付いた撞木（スイングして内縁を叩く）
    const hx = Math.round(gx + 3 + swing * 2.5);
    const hy = Math.round(gy + 1.5 - swing * 3.5);
    layer((b) => {
      seg(b, 19, 6, hx + 1, hy, WOOD[2]);
      seg(b, 19, 5, hx + 1, hy - 1, WOOD[3]);
      px(b, 20, 5, WOOD[1]);
      // 鹿角のT字の頭
      px(b, hx - 1, hy + 1, ANTLER[3]);
      px(b, hx, hy, ANTLER[2]);
      px(b, hx + 1, hy - 1, ANTLER[1]);
    }, K);

    if (hit) {
      post.push([Math.round(gx + 2), Math.round(gy + 1), W]);
      post.push([Math.round(gx + 3), Math.round(gy), GOLD[2]]);
      if (local === 5) post.push([Math.round(gx + 2), Math.round(gy + 2), GOLD[1]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return japanese_kane_hand_gong_8bit;
},
function(){
const oystercatcher_bird_8bit = (() => {
  // 橙のくちばしのミヤコドリ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#181321";
  const W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const BLK = ["#171826", "#272c45", "#40496b", "#64729e"];
  const WHT = ["#9ab0cc", "#cedcf0", "#edf4ff", "#ffffff"];
  const BILL = ["#99260a", "#db4f12", "#ff841f", "#ffc959"];
  const LEG = ["#993e52", "#d96d80", "#ffa8b4"];
  const SAND = ["#c9a474", "#f0d6a8"];

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function seg(buf, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    let peck = 0;
    let pebble = -1;
    if (f >= 14 && f < 22) {
      peck = Math.sin((f - 14) / 7 * Math.PI);
      if (f >= 17 && f <= 20) pebble = f - 17;
    } else if (f >= 23 && f < 31) {
      peck = Math.sin((f - 23) / 7 * Math.PI);
      if (f >= 26 && f <= 29) pebble = f - 26;
    }
    const dip = Math.round(peck * 1.6);
    const lift = Math.round(peck * 1.5);
    const br = Math.sin(f / N * Math.PI * 2 * 2) > 0.6 ? -1 : 0;
    const blink = f === 6 || f === 7;

    // 桃色の2本の脚
    layer((b) => {
      seg(b, 9, 15, 8, 19, LEG[0]);
      px(b, 7, 19, LEG[0]); px(b, 9, 19, LEG[1]);
      seg(b, 12, 15, 12, 19, LEG[1]);
      px(b, 12, 19, LEG[2]); px(b, 13, 19, LEG[2]); px(b, 14, 19, LEG[1]);
    }, K);

    // 尾羽（突く時にぴょこんと上がる）
    layer((b) => {
      px(b, 4, 11 - lift + br, BLK[2]);
      px(b, 5, 11 - lift + br, BLK[1]);
      px(b, 5, 12 - lift + br, BLK[0]);
      px(b, 6, 12 + br, WHT[2]);
    }, K);

    // 黒い背中と白いお腹・翼の白線
    layer((b) => {
      for (let y = 10; y <= 15; y++) {
        for (let x = 6; x <= 14; x++) {
          const u = (x - 10.2) / 4.4;
          const v = (y - (12.6 + (peck > 0.5 ? 1 : 0))) / 2.8;
          if (u * u + v * v > 1.0) continue;
          let c = WHT[3];
          if (v < -0.15) c = u > 0 ? BLK[2] : BLK[1];
          else if (v < 0.15 && x <= 11) c = WHT[3];
          else if (v > 0.5) c = WHT[1];
          px(b, x, y + br, c);
        }
      }
      // 翼のハイライトと特徴的な白帯
      px(b, 7, 11 + br, BLK[3]); px(b, 8, 11 + br, BLK[2]);
      px(b, 9, 12 + br, WHT[3]); px(b, 10, 12 + br, WHT[3]);
    }, K);

    // つややかな黒い頭と首（下に突く動作）
    const hx = Math.round(13 + peck * 2);
    const hy = Math.round(7 + peck * 6 + br);
    layer((b) => {
      // 首
      seg(b, 12, 10 + dip + br, hx, hy + 1, BLK[1]);
      seg(b, 13, 10 + dip + br, hx + 1, hy + 1, BLK[0]);
      // 頭
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
          px(b, hx + dx, hy + dy, dy < 0 && dx <= 0 ? BLK[3] : (dy < 1 ? BLK[2] : BLK[0]));
        }
      }
      // 赤橙のアイリングと瞳
      if (blink) {
        px(b, hx + 1, hy - 1, "#ff6830");
      } else {
        px(b, hx + 1, hy - 1, K);
        px(b, hx + 1, hy, "#ff4a24");
        px(b, hx, hy - 1, W);
      }
    }, K);

    // 長く鮮やかな橙色のくちばし
    const ang = -0.05 + peck * 0.85;
    const bx0 = hx + 2;
    const by0 = hy;
    const bx1 = bx0 + Math.cos(ang) * 5.6;
    const by1 = by0 + Math.sin(ang) * 5.6;
    layer((b) => {
      const steps = 10;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = bx0 + (bx1 - bx0) * t;
        const y = by0 + (by1 - by0) * t;
        px(b, x, y, t < 0.4 ? BILL[3] : BILL[2]);
        if (t < 0.55) px(b, x, y + 1, BILL[1]);
      }
    }, K);

    // 足元の小石がコツコツ弾ける
    if (pebble >= 0) {
      post.push([19 + (pebble % 2), 18 - (pebble === 1 ? 1 : 0), SAND[1]]);
      post.push([18 - Math.floor(pebble / 2), 19, SAND[0]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return oystercatcher_bird_8bit;
},
function(){
const glowing_calcite_basin_8bit = (() => {
  // 青い水が満ちる鍾乳石の段皿　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251b26";
  const W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const STONE = ["#5e4b45", "#8c7769", "#baa896", "#e0d2be", "#faf1e1"];
  const WATER = ["#0b5a73", "#128ca6", "#29c2cc", "#76ecf0", "#d4ffff"];

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function drawPool(cx, cy, rx, ry, skirt, f, seed) {
    layer((b) => {
      // 波打つ石灰華の垂れ飾り
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / rx;
        const rimY = Math.round(cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry);
        const drop = skirt + ((Math.abs(dx + seed) % 2 === 0) ? 1 : 0);
        for (let y = rimY; y <= rimY + drop; y++) {
          const depth = (y - rimY) / Math.max(1, drop);
          let c = STONE[2];
          if (depth < 0.25) c = STONE[4];
          else if (depth > 0.72) c = STONE[0];
          else if (dx % 2 === 0) c = STONE[3];
          else c = STONE[1];
          px(b, cx + dx, y, c);
        }
      }
      // ターコイズブルーの水盤とクリーム色の縁
      for (let y = cy - ry; y <= cy + ry; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          const d = u * u + v * v;
          if (d > 1.0) continue;
          if (d > 0.65) {
            px(b, x, y, v < -0.1 ? STONE[4] : (u > 0.3 ? STONE[2] : STONE[3]));
          } else {
            const wv = Math.sin(u * 4 + f * 0.26 + seed) * 0.16;
            let c = WATER[2];
            if (d > 0.48 && v < 0) c = WATER[0];
            else if (d < 0.25 + wv) c = WATER[4];
            else if (d < 0.46 + wv) c = WATER[3];
            px(b, x, y, c);
          }
        }
      }
      // きらめく水光
      if ((f + seed * 7) % 12 < 4) {
        px(b, cx + ((seed % 2) ? -1 : 1), cy, W);
      }
    }, K);
  }
  function drawStream(x, y0, y1, f, seed) {
    for (let y = y0; y <= y1; y++) {
      const k = (y - Math.floor(f / 2) + seed * 3 + 48) % 5;
      px(g, x, y, k < 2 ? W : k < 4 ? WATER[4] : WATER[2]);
    }
    if ((f + seed * 5) % 8 < 4) {
      px(g, x - 1, y1, WATER[4]);
      px(g, x + 1, y1, W);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    // 岩盤の土台
    layer((b) => {
      for (let y = 14; y <= 19; y++) {
        for (let x = 5; x <= 18; x++) {
          const u = (x - 11.5) / 7.2;
          const v = (y - 16.5) / 3.0;
          if (u * u + v * v <= 1.0) px(b, x, y, v > 0.35 ? STONE[0] : STONE[1]);
        }
      }
    }, K);

    // 下段の大きな段皿
    drawPool(11.5, 15, 7, 3, 2, f, 3);
    // 中段の段皿（右寄り）
    drawPool(14.5, 10, 5, 2.2, 2, f, 2);
    // 上段の段皿（左寄り）
    drawPool(8, 6, 4.5, 2.2, 2, f, 1);

    // 上段から下段へさらさら流れる細い水筋
    drawStream(10, 8, 10, f, 1);
    drawStream(7, 8, 14, f, 2);
    drawStream(14, 12, 15, f, 3);
    drawStream(16, 12, 14, f, 4);

    // 下段の縁から落ちる小さな水滴
    const dy = f % 12;
    if (dy < 6) {
      post.push([9, 19 + Math.floor(dy / 2), dy < 3 ? W : WATER[4]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    render(f);
    flush();
    return canvas;
  };
})();
return glowing_calcite_basin_8bit;
},
function(){
const wooden_quilt_ladder_rack_8bit = (() => {
  // 布を掛けるはしご型キルト掛け　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const WOOD = ["#6e4b2e", "#9e7348", "#c9a06e", "#ebd0a0", "#fcf0d4"];
  const RED_Q = ["#5c1220", "#992432", "#d94545", "#f57c6e", "#ffd4b0"];
  const BLU_Q = ["#182b57", "#274e91", "#4b82d6", "#8ec0f7", "#e3f2ff"];
  const CREAM = ["#d6c3a3", "#f0e1c4", "#fff8eb"];

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }
  function layer(fn, edge = K) {
    const tmp = new Array(S * S).fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = edge;
      }
    }
  }
  function drawQuilt(x0, y0, w, h, pal, sway) {
    // はしごの奥へ垂れる裏面
    layer((b) => {
      for (let dy = 1; dy <= Math.floor(h * 0.55); dy++) {
        for (let dx = 1; dx < w - 1; dx++) {
          px(b, x0 + dx, y0 + dy, pal[0]);
        }
      }
    }, K);
    // 手前側でそっと揺れるパッチワーク布
    layer((b) => {
      for (let dy = 0; dy <= h; dy++) {
        const u = dy / h;
        const shift = dy >= h - 2 ? sway : (dy >= h - 4 && Math.abs(sway) > 0 ? Math.sign(sway) : 0);
        for (let dx = 0; dx < w; dx++) {
          if (dy === h && (dx === 0 || dx === w - 1)) continue;
          const isCream = (Math.floor(dx / 2) + Math.floor(dy / 2)) % 2 === 1;
          let c;
          if (dy === 0) c = isCream ? CREAM[2] : pal[4];
          else if (dy === h) c = pal[1];
          else if (isCream) c = u > 0.72 ? CREAM[0] : CREAM[1];
          else c = dx === w - 1 ? pal[1] : (dx === 0 ? pal[3] : pal[2]);
          px(b, x0 + dx + shift, y0 + dy, c);
        }
      }
    }, K);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function render(f) {
    const ph = f / N * Math.PI * 2;
    const swR = Math.sin(ph) > 0.35 ? 1 : Math.sin(ph) < -0.35 ? -1 : 0;
    const swB = Math.sin(ph - 1.3) > 0.35 ? 1 : Math.sin(ph - 1.3) < -0.35 ? -1 : 0;

    // 白木の立てかけはしご（左右の柱）
    layer((b) => {
      for (let y = 3; y <= 20; y++) {
        const t = (y - 3) / 17;
        const lx = Math.round(7 - t * 2);
        const rx = Math.round(16 + t * 2);
        px(b, lx, y, WOOD[4]);
        px(b, lx + 1, y, WOOD[1]);
        px(b, rx, y, WOOD[3]);
        px(b, rx + 1, y, WOOD[0]);
      }
    }, K);

    // 4本の横桟
    for (const [ry, x0, x1] of [[6, 8, 16], [10, 7, 17], [14, 7, 17], [18, 6, 18]]) {
      layer((b) => {
        for (let x = x0; x <= x1; x++) {
          px(b, x, ry, WOOD[4]);
          px(b, x, ry + 1, WOOD[1]);
        }
      }, K);
    }

    // 上段左に掛ける赤いパッチワーク布
    drawQuilt(6, 5, 6, 6, RED_Q, swR);
    // 下段右に掛ける青いパッチワーク布
    drawQuilt(12, 10, 6, 6, BLU_Q, swB);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    render(f);
    flush();
    return canvas;
  };
})();
return wooden_quilt_ladder_rack_8bit;
},
function(){
const squeaky_rubber_octopus_8bit = (() => {
  // ぴゅっと鳴る桃色のお風呂タコ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1328";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#ffd6e6",
    P: "#ff8ab8",
    p: "#f05a94",
    d: "#bd316b",
    E: "#1c0e20",
    W: "#ffffff",
    c: "#78d2f5",
    b: "#3878b8"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const headNormal = [
    "...LLLLL..",
    ".LLPPPPPP.",
    "LLPPPPPppP",
    "LPPPPPPppP",
    "PPPEEPPEEp",
    "PPPEEPPEEp",
    "pPPEEPPEEp",
    "ppPPppPPdd",
    ".pppPPddd."
  ];
  const headSquish = [
    "...LLLLLLL..",
    ".LLPPPPPPPp.",
    "LLPPPPPPPPpp",
    "LPPPEEPPEEPp",
    "PPPEEPPEEPpd",
    "pPPEEPPEEPdd",
    "ppPPdPPdPPdd",
    ".dddppppddd."
  ];
  const headStretch = [
    "..LLLL..",
    ".LLPPPP.",
    "LLPPPPpP",
    "LPPPPppP",
    "PPPEEPPE",
    "PPPEEPPE",
    "pPPEEPPE",
    "ppPPPPpp",
    "pppPPddd",
    ".ppddpd."
  ];

  const legsBase = [
    "...pPp..pPp..pPp...",
    "..pPpp..pPp..ppPp..",
    ".dPpd.pPp.pPp.dpPd.",
    "dPPd.pPpp.ppPp.dPPd",
    "pPd..pPd...dpP..dPp",
    ".dd..ddd...ddd..dd."
  ];
  const legsWide = [
    "..pPp...pPp...pPp..",
    ".pPpp...pPp...ppPp.",
    "dPPd..pPp.pPp..dPPd",
    "pPpd.pPpp.ppPp.dpPp",
    ".dd..ddd...ddd..dd."
  ];

  function scene(f) {
    // 頭がぷにっと凹んで戻り、小さな水玉粒が弾ける
    const squeeze = f >= 6 && f <= 16;
    const stretch = f >= 18 && f <= 26;
    const bob = (f >= 30 && f <= 38) ? -1 : 0;

    if (squeeze) {
      paint(legsWide, 2, 15);
      paint(headSquish, 6, 8);
      // 目の白いハイライトとぷにっとした口
      px(10, 11, P.W); px(14, 11, P.W);
      px(11, 13, P.d); px(12, 13, P.d);
    } else if (stretch) {
      paint(legsBase, 2, 14);
      paint(headStretch, 8, 5);
      px(11, 9, P.W); px(15, 9, P.W);
      px(13, 12, P.E);
    } else {
      paint(legsBase, 2, 14);
      paint(headNormal, 7, 6 + bob);
      px(10, 10 + bob, P.W); px(14, 10 + bob, P.W);
      if (f % 48 >= 40 && f % 48 <= 42) {
        px(10, 10 + bob, P.P); px(14, 10 + bob, P.P);
      }
    }

    // 頭の側面から小さなピンク照りを足す
    if (!squeeze && !stretch) {
      px(8, 12 + bob, P.L);
    }

    // ぷにっと戻るときに弾ける水玉粒（明るい背景で見える青縁付き）
    if (f >= 16 && f <= 34) {
      const p = (f - 16) / 18;
      const lift = Math.round(Math.sin(p * Math.PI) * 3);
      const spread = Math.round(p * 3);
      const lx = 7 - spread, ly = 5 - lift;
      const rx = 16 + spread, ry = 5 - lift;
      dot(lx, ly, P.b); dot(lx, ly - 1, P.c);
      dot(rx, ry, P.b); dot(rx, ry - 1, P.c);
      if (f >= 18 && f <= 29) {
        const cy = 3 - Math.round(Math.sin(((f - 18) / 11) * Math.PI));
        dot(11, cy, P.b); dot(12, cy, P.W); dot(12, cy + 1, P.c);
      }
    }
    // 控えめな足先ぷるぷる
    if (!squeeze && Math.sin(f / N * Math.PI * 2) > 0.5) {
      px(3, 19, P.L); px(20, 19, P.L);
    } else {
      px(8, 19, P.L); px(15, 19, P.L);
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
return squeaky_rubber_octopus_8bit;
},
function(){
const stone_ice_cellar_mound_8bit = (() => {
  // 草屋根の半地下石造り氷貯蔵庫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#222938";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#9ce054", G: "#5cb434", g: "#347e24", d: "#1f501a",
    s: "#b8c7dc", S: "#7c8ca6", r: "#4d5c78",
    W: "#b87644", w: "#8a5028", b: "#583016", I: "#364154",
    c: "#dff4ff", m: "#9ad0f2", a: "#5a90c4"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const baseArt = [
    "............sssss",
    ".............Srs.",
    ".............sSr.",
    ".....hhhhh...Srs.",
    "...hhGGGGGhh.Sr..",
    "..hGGGGGGGGGggS..",
    ".hGGhsssssGGGgg..",
    ".hGGsSrrrSsGGgg..",
    "hGGsSWbWbWSsGGgg.",
    "hGGsSWbWbWSsGGgg.",
    "hGsSIbbIbbISsGGg.",
    "hGsSWbWbWbWSsGgg.",
    "gGsSWbWbWbWSsGgg.",
    "ggSIbbbIbbbISGdg.",
    "ggrSWbWbWbWwrSdg.",
    "ggrsbbbbbbbsrddg.",
    ".rrsssssssssrrr.."
  ];

  function scene(f) {
    paint(baseArt, 3, 3);
    // 扉の取っ手（右寄り）
    px(13, 14, P.s);
    // 草のちょっとした穂先の揺れ
    const sway = Math.round(Math.sin(f / N * Math.PI * 2));
    if (sway > 0) { px(9, 5, P.h); px(14, 7, P.h); }
    else if (sway < 0) { px(7, 6, P.h); px(13, 8, P.h); }

    // 煙突から小さな冷気の揺らぎ
    const cp = (f % 24) / 24;
    if (cp < 0.7) {
      dot(16 + (cp > 0.35 ? 1 : 0), 2, cp < 0.4 ? P.m : P.a);
    }

    // 扉の隙間からひんやり漏れる白い冷気の粒（まとまりのある小雲）
    for (let k = 0; k < 2; k++) {
      const phase = ((f + k * 24) % N) / N;
      const dx = 11 + Math.round(phase * 6);
      const dy = 17 - Math.round(Math.sin(phase * Math.PI) * 2);
      if (dx <= 19 && dy >= 13 && dy <= 18) {
        dot(dx, dy, P.a);
        dot(dx + 1, dy, P.c);
        if (phase < 0.75) {
          dot(dx, dy - 1, P.c);
          dot(dx + 1, dy - 1, P.m);
        }
      }
    }
    // 扉下の白い冷たい雪霜
    px(9, 18, P.c); px(10, 18, P.c); px(11, 18, P.m); px(12, 18, P.c); px(13, 18, P.c);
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
return stone_ice_cellar_mound_8bit;
},
function(){
const ski_wax_iron_brush_8bit = (() => {
  // 滑走面を整えるスキーワックス具　12fps・45コマ
  const S = 24, N = 45;
  const K = "#252036";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#e63936", r: "#b01e2b", h: "#ff8c7a",
    M: "#d4e0ef", m: "#8aa0bc", d: "#4e5c78",
    W: "#d69454", w: "#9c602e", b: "#5c361a",
    B: "#6b5046", k: "#44322e",
    I: "#f4f9ff", i: "#c6dcf4", s: "#7aa0cc",
    c: "#3ca0e8", y: "#fff8c8"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const iron = [
    "...hhhhh..",
    "...R...Rr.",
    "..RR...RRr",
    ".hRRRRRRRr",
    "hRRRRRRrrr",
    "MMMMMMMMmm"
  ];
  const brush = [
    ".WWWWWWWW.",
    "WWWWWWWWww",
    "wwwwbbbbbb",
    "kBkBkBkBkB",
    "kBkBkBkBkB",
    ".k.k.k.k.."
  ];
  const wax = [
    "IIIIIi.",
    "IIIIis.",
    "Iiiiss.",
    "iissis.",
    "ssssss."
  ];

  function scene(f) {
    const glide = Math.round(Math.sin(f / N * Math.PI * 2) * 1.3);
    // 左下の木製馬毛ブラシ
    paint(brush, 3, 13);
    // 右下の固形スキーワックス
    paint(wax, 14, 14);
    // 上部の赤いワックスアイロン（すっと左右に滑る）
    paint(iron, 7 + glide, 4);
    // アイロン先端の小さな艶
    if (f % 15 < 8) px(8 + glide, 9, P.I);

    // 滑走時に舞う雪結晶の光
    const p1 = (f + 4) % N;
    if (p1 < 22) {
      const sx = 4 + (p1 < 11 ? 0 : 1);
      const sy = 9 - Math.round(p1 / 11);
      dot(sx, sy, P.c);
      if (p1 > 3 && p1 < 16) {
        dot(sx - 1, sy, P.I);
        dot(sx + 1, sy, P.I);
        dot(sx, sy - 1, P.i);
        dot(sx, sy + 1, P.i);
      }
    }
    const p2 = (f + 22) % N;
    if (p2 < 20) {
      const sx = 19, sy = 10 + (p2 > 10 ? 1 : 0);
      dot(sx, sy, P.c);
      if (p2 > 3 && p2 < 15) {
        dot(sx - 1, sy, P.i);
        dot(sx + 1, sy, P.i);
        dot(sx, sy - 1, P.I);
        dot(sx, sy + 1, P.I);
      }
    }
    // ブラシとワックスの間できらめく小さな粉
    if (f % 9 < 4) dot(13, 12, P.c);
    if ((f + 5) % 12 < 5) dot(15, 13, P.y);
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
return ski_wax_iron_brush_8bit;
},
function(){
const amoeboid_pseudopod_8bit = (() => {
  // 形を変えて進むアメーバ細胞　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b3d66";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#f4fcff",
    L: "#c4ecff",
    B: "#84cff8",
    b: "#4ea8e2",
    N: "#245aa8",
    n: "#173c7a",
    h: "#6cb6f0"
  };
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    const a = f / N * Math.PI * 2;
    const cx = 11.5 + Math.sin(a) * 0.6;
    const cy = 11.8 + Math.cos(a * 2) * 0.35;

    // 柔らかな不定形仮足（偽足）を数式でゆったり伸縮させる
    for (let y = 4; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const ang = Math.atan2(dy, dx);
        const rx = 6.9 + 1.45 * Math.cos(ang * 3 - a) + 1.0 * Math.cos(ang * 2 + a * 2);
        const ry = 5.4 + 1.15 * Math.sin(ang * 3 + a) + 0.7 * Math.cos(ang * 2 - a);
        const d = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
        if (d <= 1.0) {
          let col = P.B;
          if (d > 0.72) {
            col = (dy < 0.2 || dx < -1) ? P.W : P.b;
          } else if (d > 0.45 && dy < -0.5) {
            col = P.L;
          }
          px(x, y, col);
        }
      }
    }

    // 細胞内の小さな泡（液胞）
    const vx = Math.round(cx - 3 + Math.sin(a + 1) * 0.8);
    const vy = Math.round(cy + 2 + Math.cos(a) * 0.4);
    px(vx, vy, P.W); px(vx + 1, vy, P.L);
    px(Math.round(cx + 3.5), Math.round(cy - 1.5), P.W);

    // 揺れる丸い細胞核（くっきり丸い3x3濃青＋白ハイライト）
    const nx = Math.round(cx + Math.sin(a - 0.5) * 1.1);
    const ny = Math.round(cy - 0.3 + Math.cos(a * 2 - 0.4) * 0.5);
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        px(nx + i, ny + j, (j === 1 || i === 1) ? P.n : P.N);
      }
    }
    px(nx, ny, P.N);
    px(nx - 1, ny - 1, P.h);
    px(nx, ny - 1, P.W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return amoeboid_pseudopod_8bit;
},
function(){
const violin_luthier_craft_8bit = (() => {
  // バイオリンの板を削る弦楽器職人　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251724";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    H: "#7a4424", h: "#4e2814",
    S: "#ffd2bc", s: "#eca08a", P: "#ff8c9e",
    W: "#f4f7fc", w: "#bcc7dc",
    A: "#915328", a: "#5d3216", l: "#be763e",
    V: "#dc9438", v: "#f7c962", u: "#98581e",
    M: "#b8c6d8", m: "#6c7a92",
    D: "#3c2418", y: "#fff5b8"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && P[ch]) px(x + i, y + j, P[ch]);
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
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const head = [
    ".HHHHHH.",
    "HHHHHHHh",
    "HHSSSSsh",
    "HSSSSSSh",
    "SPSSSSPs",
    ".sSSSSs."
  ];
  const body = [
    ".WWllWW.",
    "WWAAAAWW",
    "wWAAaAW.",
    "wWAAaA..",
    ".SAAAA..",
    "..AAAA..",
    "..aAAa..",
    "..DD.DD."
  ];
  const violin = [
    ".......uV",
    "......uV.",
    "...VVuu..",
    "..VvVV...",
    ".VvVVV...",
    ".VvvVu...",
    "uuVVuu...",
    ".uuuu...."
  ];

  function scene(f) {
    const breath = (Math.sin(f / N * Math.PI * 2) > 0.55) ? 1 : 0;
    const stroke = Math.round(Math.sin(f / N * Math.PI * 4) * 1.2);

    // 職人本体
    paint(body, 5, 11);
    paint(head, 4, 4 + breath);
    // 目（ときどき瞬き）
    if (f % 48 >= 38 && f % 48 <= 40) {
      px(6, 7 + breath, P.h); px(9, 7 + breath, P.h);
    } else {
      px(6, 7 + breath, P.D); px(9, 7 + breath, P.D);
    }
    // 優しい笑顔（小さな桃色の口）
    px(7, 8 + breath, P.P); px(8, 8 + breath, P.s);

    // 抱えている作りかけのバイオリン胴
    paint(violin, 10, 10);
    // 艶やかに光る木目ハイライト
    const shine = Math.floor((f % 24) / 6);
    if (shine === 1) px(13, 14, P.y);
    else if (shine === 2) px(14, 13, P.y);
    else if (shine === 3) px(13, 15, P.v);

    // 小さな丸かんなが優しく滑る
    const px0 = 13 + stroke;
    const py0 = 13 - Math.round(stroke * 0.6);
    px(px0, py0, P.M);
    px(px0 + 1, py0, P.m);
    px(px0, py0 - 1, P.l);
    // 右手の添え
    px(px0 - 1, py0 + 1, P.S);

    // 削りくずのきらめき
    if (stroke > 0 && f % 12 < 6) {
      dot(16, 12, P.y);
      dot(17, 13, P.v);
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
return violin_luthier_craft_8bit;
}
]);
