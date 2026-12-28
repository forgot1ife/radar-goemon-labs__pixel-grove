window.pixelBatch("6641-8bit",[
function(){
const obsidian_lava_ledge_8bit = (() => {
  // 溶岩が脈打つ黒曜石の足場　12fps・48コマ
  const S = 24, N = 48;
  const K = "#140e1f";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    const t = f * Math.PI * 2 / N;
    const pulse = (Math.sin(t * 2) + 1) * 0.5;
    const lavaCore = pulse > 0.6 ? "#fff68a" : (pulse > 0.3 ? "#ffd43b" : "#ff9d1a");
    const lavaMid = pulse > 0.45 ? "#ff7d00" : "#e85000";
    const lavaDeep = pulse > 0.55 ? "#d93200" : "#a3220a";

    // 黒曜石の上面フラット台地（横幅20px枠内＝83.3%）
    for (let y = 6; y <= 9; y++) {
      const lx = y === 6 ? 6 : (y === 7 ? 4 : 3);
      const rx = y === 6 ? 17 : (y === 7 ? 19 : 20);
      for (let x = lx; x <= rx; x++) {
        let c = "#382c4d";
        if (y === 6) c = "#665282";
        else if (y === 7) c = x <= 14 ? "#4a3c63" : "#3a2e4f";
        else if (y === 9) c = "#261d36";
        px(x, y, c);
      }
    }
    // 鋭角的な漆黒の崖底面
    for (let y = 10; y <= 19; y++) {
      let lx = 3 + Math.floor((y - 10) * 0.58);
      let rx = 20 - Math.floor((y - 10) * 0.58);
      if (y === 12) { lx = 4; rx = 19; }
      if (y === 14) { lx = 5; rx = 18; }
      if (y === 16) { lx = 7; rx = 16; }
      if (y === 18) { lx = 9; rx = 14; }
      if (y === 19) { lx = 11; rx = 12; }
      for (let x = lx; x <= rx; x++) {
        let c = "#261d36";
        if (x === lx || x === rx) c = "#46375e";
        else if ((x >= 8 && x <= 10) && y <= 15) c = "#382b4d";
        else if (x >= 14 && y >= 11) c = "#1d152b";
        else if (y >= 17) c = "#1a1226";
        px(x, y, c);
      }
    }

    // くっきり脈打つ橙〜黄色のマグマ亀裂
    const cracksTop = [
      [7, 8], [8, 8], [9, 8], [10, 7], [11, 7], [12, 8], [13, 8], [14, 7], [15, 7], [16, 8]
    ];
    for (const [cx, cy] of cracksTop) {
      px(cx, cy, (cx >= 10 && cx <= 13) ? lavaCore : lavaMid);
    }
    const veins = [
      [7, 9, lavaMid], [8, 10, lavaMid], [8, 11, lavaCore], [9, 12, lavaDeep],
      [11, 9, lavaCore], [11, 10, lavaCore], [12, 10, lavaMid], [12, 11, lavaCore],
      [12, 12, lavaMid], [12, 13, lavaCore], [12, 14, lavaMid], [11, 15, lavaMid], [12, 16, lavaDeep],
      [15, 9, lavaMid], [15, 10, lavaCore], [15, 11, lavaMid], [16, 12, lavaDeep]
    ];
    for (const [vx, vy, vc] of veins) px(vx, vy, vc);

    // 足場からふわりと離れて浮かぶ火の粉
    const e1 = (f + 4) % 24;
    if (e1 < 10) {
      const ey = 4 - Math.floor(e1 / 4);
      const ex = 8 + Math.round(Math.sin(e1 * 0.7) * 1.2);
      dot(ex, ey, e1 < 5 ? "#ff9d1a" : "#ffe066");
    }
    const e2 = (f + 16) % 24;
    if (e2 < 9) {
      const ey = 4 - Math.floor(e2 / 4);
      dot(16, ey, e2 < 4 ? "#ff6600" : "#ffd43b");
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
return obsidian_lava_ledge_8bit;
},
function(){
const knit_pom_earmuffs_8bit = (() => {
  // ぽんぽん付き白いニット耳当て　12fps・48コマ
  const S = 24, N = 48;
  const K = "#291c2b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function disc(cx, cy, r, cMain, cHi, cShade, cBlush) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        let c = cMain;
        if (dx <= -0.6 && dy <= -0.6) c = cHi;
        else if (dx >= 1.0 || dy >= 1.0) c = cShade;
        else if (Math.abs(dx) < 1.0 && Math.abs(dy) < 1.0 && cBlush) c = cBlush;
        px(cx + dx, cy + dy, c);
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

  function scene(f) {
    const t = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(t * 2) * 0.8);
    const pomLag = Math.round(Math.sin(t * 2 - 1.0) * 0.8);
    const sway = Math.round(Math.cos(t * 2) * 0.7);
    const warm = Math.sin(t * 2) > 0.1;

    // ケーブル編みの白いヘッドバンド（高さ20px枠内にしっかり収める）
    for (let a = 0; a <= 40; a++) {
      const ang = Math.PI + (a / 40) * Math.PI;
      const ax = 11.5 + Math.cos(ang) * 6.0;
      const ay = 10.0 + bob + Math.sin(ang) * 5.0;
      const ix = Math.round(ax), iy = Math.round(ay);
      const knit = (a % 6 < 3);
      for (let dy = -1; dy <= 0; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dy === -1 && Math.abs(dx) === 1 && a > 4 && a < 36) continue;
          let c = knit ? "#ffffff" : "#dce4f2";
          if (dy === 0 && a > 6 && a < 34) c = knit ? "#e0e8f5" : "#bcc8de";
          if (warm && a >= 10 && a <= 18 && dy === -1) c = "#fffcf0";
          px(ix + dx, iy + dy, c);
        }
      }
    }

    // 左右の銅茶色留め具バンド（耳当てとバンドをくっきり分離）
    for (let x = 4; x <= 7; x++) {
      px(x, 10 + bob, x === 5 ? "#f5c4a2" : "#c77d54");
    }
    for (let x = 16; x <= 19; x++) {
      px(x, 10 + bob, x === 17 ? "#f5c4a2" : "#c77d54");
    }

    // ふわふわで丸い大きな耳当て（少し外側へ広げる）
    disc(5.5, 13.0 + bob, 2.8, "#eef3fb", "#ffffff", "#c2cee2", "#f5d6e2");
    disc(17.5, 13.0 + bob, 2.8, "#eef3fb", "#ffffff", "#c2cee2", "#f5d6e2");

    // 内側に垂れる小さな丸いぽんぽん2つ（耳当てと可愛く分離）
    px(7, 15 + bob, "#a68a9c");
    px(16, 15 + bob, "#a68a9c");
    disc(8 + sway, 17.5 + pomLag, 1.9, "#f2f6fc", "#ffffff", "#bcc8de", warm ? "#f7d4e0" : "#e3eaf5");
    disc(15 + sway, 17.5 + pomLag, 1.9, "#f2f6fc", "#ffffff", "#bcc8de", warm ? "#f7d4e0" : "#e3eaf5");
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
return knit_pom_earmuffs_8bit;
},
function(){
const spiced_chai_clay_cup_8bit = (() => {
  // 素焼きカップの湯気立つチャイ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1614";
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 3) + seed * 3 + 48) % 6 >= 4) continue;
      const sx = x + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12 + seed * 2.2) * 1.1);
      dot(sx, y - k, k >= h - 2 ? "#c4bccf" : "#968da6");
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

  function scene(f) {
    const t = f * Math.PI * 2 / N;
    const ripple = Math.sin(t * 2) > 0;

    // くるりと昇る湯気
    steam(8, 7, 5, f, 0);
    steam(12, 6, 5, f, 2);

    // ころんと丸い素焼きの赤土カップ（高さ低め・幅広め）
    for (let y = 11; y <= 19; y++) {
      const u = (y - 11) / 8;
      const half = 6.8 - u * 2.2;
      for (let x = Math.round(10.5 - half); x <= Math.round(10.5 + half); x++) {
        const dx = (x - 10.5) / half;
        let c = "#c7683e";
        if (dx < -0.55) c = "#e69967";
        else if (dx < -0.2) c = "#d4794a";
        else if (dx > 0.5) c = "#8a3a20";
        else if (dx > 0.25) c = "#ab4e2c";
        if (y === 14 || y === 17) c = dx < 0 ? "#a84e2c" : "#78311b";
        if (y === 19) c = "#6b2b18";
        px(x, y, c);
      }
    }

    // 飲み口の縁（濃い赤土のふち）とクリーミーなミルクティー
    for (let y = 8; y <= 13; y++) {
      for (let x = 3; x <= 18; x++) {
        const dx = (x - 10.5) / 7.0;
        const dy = (y - 10.6) / 2.7;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        if (d > 0.68) {
          px(x, y, dy < 0 ? "#d47f50" : "#9c4324");
        } else {
          let c = "#f7ead2";
          if (dy < -0.15 && ripple) c = "#fff8eb";
          else if (dy > 0.3) c = "#dec096";
          px(x, y, c);
        }
      }
    }
    // チャイのスパイス粒
    px(8, 10, "#8f522a");
    px(11, 11, ripple ? "#a66434" : "#804520");
    px(13, 10, "#c98b55");

    // 細身でくっきりした斜めのシナモン棒
    for (let k = 0; k <= 5; k++) {
      const sx = 14 + k;
      const sy = 10 - k;
      px(sx, sy, k === 5 ? "#d9925e" : "#78361c");
      if (k === 5) px(sx + 1, sy, "#592410");
      else px(sx, sy - 1, "#a6542e");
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
return spiced_chai_clay_cup_8bit;
},
function(){
const wooden_marionette_cat_8bit = (() => {
  // 糸で踊る木製あやつり黒猫　12fps・48コマ
  const S = 24, N = 48;
  const K = "#191521";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function linePost(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      dot(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, c);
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

  function scene(f) {
    const t = f * Math.PI * 2 / N;
    const tilt = Math.round(Math.sin(t * 2) * 0.9);
    const stepL = Math.sin(t * 2) > 0.15 ? -1 : (Math.sin(t * 2) < -0.5 ? 1 : 0);
    const stepR = -stepL;
    const headShift = Math.sin(t * 2) > 0.5 ? 1 : (Math.sin(t * 2) < -0.5 ? -1 : 0);

    // 十字の木棒（高さ19〜20px枠内にすっきり収める）
    const barL = 4 + tilt, barR = 4 - tilt;
    for (let x = 6; x <= 17; x++) {
      const by = Math.round(barL + (barR - barL) * ((x - 6) / 11));
      px(x, by, x <= 11 ? "#d49c5a" : "#ab7238");
    }
    px(11, 3, "#c48d4d"); px(12, 3, "#8a5628");

    // 細い吊り糸（外側の手に広く斜めに伸びて顔を塞がない）
    linePost(6, barL + 1, 6, 13 + stepL, "#bca47d");
    linePost(17, barR + 1, 17, 13 + stepR, "#bca47d");
    linePost(11, 5, 11 + headShift, 7, "#bca47d");

    // 黒猫の体と赤い首輪
    for (let y = 13; y <= 17; y++) {
      for (let x = 9; x <= 14; x++) {
        px(x, y, x <= 10 ? "#514866" : (x >= 13 ? "#2b2438" : "#3a324a"));
      }
    }
    px(10, 13, "#e03131"); px(11, 13, "#ff5c5c"); px(12, 13, "#e03131"); px(13, 13, "#b01f1f");

    // ぴょこぴょこ踊る手
    px(8, 13, "#49405c"); px(7, 13 + stepL, "#3a324a"); px(6, 14 + stepL, "#594f70");
    px(15, 13, "#2b2438"); px(16, 13 + stepR, "#3a324a"); px(17, 14 + stepR, "#4d4363");

    // 交互に弾む足
    px(9, 18, "#3a324a"); px(8, 19 + Math.min(0, stepL), "#4d4363");
    px(14, 18, "#2b2438"); px(15, 19 + Math.min(0, stepR), "#3a324a");

    // くるっと揺れるしっぽ
    const tw = Math.round(Math.sin(t * 2 + 0.8) * 1.0);
    px(15, 17, "#3a324a");
    px(16, 16, "#4d4363");
    px(17, 16 + tw, "#594f70");

    // とんがり耳の黒猫の顔
    const hx = 11 + headShift;
    for (let y = 8; y <= 12; y++) {
      for (let x = hx - 2; x <= hx + 3; x++) {
        if (y === 12 && (x === hx - 2 || x === hx + 3)) continue;
        let c = "#3a324a";
        if (x <= hx - 1) c = "#554b6e";
        else if (x >= hx + 2) c = "#282236";
        px(x, y, c);
      }
    }
    // 左右の三角耳
    px(hx - 2, 7, "#554b6e"); px(hx - 1, 8, "#f08cae");
    px(hx + 3, 7, "#3a324a"); px(hx + 2, 8, "#d97598");
    // 明るい黄色の目とピンクの鼻
    px(hx - 1, 10, "#ffe44d");
    px(hx + 2, 10, "#ffe44d");
    px(hx, 11, "#ff99b8"); px(hx + 1, 11, "#e66e95");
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
return wooden_marionette_cat_8bit;
},
function(){
const brass_ship_bell_wall_8bit = (() => {
  // 真鍮の壁掛けマリンベル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#261614";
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

  function scene(f) {
    const t = f * Math.PI * 2 / N;
    const ang = Math.sin(t * 2) * 0.22;
    const ropeLag = Math.sin(t * 2 - 0.85) * 0.34;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivotX = 12.0, pivotY = 5.5;
    const flash = Math.floor(f % 16);

    function rot(x, y, c) {
      const rx = pivotX + (x - pivotX) * ca - (y - pivotY) * sa;
      const ry = pivotY + (x - pivotX) * sa + (y - pivotY) * ca;
      px(rx, ry, c);
    }

    // 左上の壁掛け金具と真鍮アーム
    for (let y = 3; y <= 9; y++) {
      for (let x = 3; x <= 6; x++) {
        if ((y === 3 || y === 9) && (x === 3 || x === 6)) continue;
        let c = "#9c6424";
        if (x === 4 && y <= 6) c = "#d99d3b";
        else if (x === 6 || y === 9) c = "#613a12";
        px(x, y, c);
      }
    }
    px(4, 4, "#f5cf6e"); px(4, 8, "#4f2d0d");
    for (let x = 7; x <= 12; x++) {
      const ay = x <= 10 ? 5 : 4;
      px(x, ay, "#e8b448");
      px(x, ay + 1, "#8c561a");
    }

    // 鐘の内部（濃い影）
    for (let dy = 8; dy <= 10; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) === 5 && dy === 8) continue;
        rot(pivotX + dx, pivotY + dy, dy === 10 ? "#2e190a" : "#543012");
      }
    }
    // 編み込みロープの房（下にふわっと広がる）
    const rsa = Math.sin(ropeLag);
    for (let k = 0; k <= 4; k++) {
      const rx = pivotX - rsa * (k * 1.4);
      const ry = 15 + k;
      px(rx, ry, k <= 1 ? "#c4a374" : "#f2e2be");
      if (k >= 2) {
        px(rx - 1, ry, "#d8c094");
        px(rx + 1, ry, "#b89564");
      }
    }
    rot(pivotX, pivotY + 10, "#9c6822");

    // 黄金色の真鍮ベル本体
    for (let dy = 1; dy <= 9; dy++) {
      let half = 1.6;
      if (dy <= 2) half = 1.8;
      else if (dy <= 4) half = 3.0;
      else if (dy <= 6) half = 3.8;
      else if (dy === 7) half = 4.6;
      else if (dy === 8) half = 5.4;
      else half = 6.0;
      const ih = Math.round(half);
      for (let dx = -ih; dx <= ih; dx++) {
        const u = dx / Math.max(half, 1);
        let c = "#e6b032";
        if (u < -0.45) c = "#ffe47a";
        else if (u < -0.15) c = "#ffd042";
        else if (u > 0.45) c = "#945b14";
        else if (u > 0.15) c = "#c7861e";
        if (dy === 9) c = u < 0 ? "#ffd447" : "#804c10";
        if (flash < 8 && Math.abs((dx + dy * 0.7) - (flash - 3.5)) < 1.0 && dx < 2) {
          c = "#fff8c4";
        }
        rot(pivotX + dx, pivotY + dy, c);
      }
    }
    rot(pivotX - 3, pivotY + 8, "#fff2a8");
    rot(pivotX - 2, pivotY + 8, "#fff2a8");

    // 鳴り響く小さな音弧マーク
    if (Math.abs(ang) > 0.18) {
      const side = ang > 0 ? -1 : 1;
      const sx = Math.round(pivotX + side * 8.5);
      dot(sx, 11, "#ffd447");
      dot(sx, 14, "#ffeb85");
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
return brass_ship_bell_wall_8bit;
},
function(){
const shuttlecock_feather_arc_8bit = (() => {
  // 羽根が綺麗なバドミントンシャトル 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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

  const pal = {
    W: "#ffffff",
    C: "#fff2db",
    S: "#b6cbe6",
    D: "#6d88b5",
    R: "#e2474e",
    r: "#a62030"
  };

  // 丸いコルク＋赤い帯＋左下へ広がる羽根スカート
  const poseA = [
    "...........WWW..",
    "..........WWWWW.",
    "....WWW..RRWWWWC",
    "..WWSWW.WRrWWWCC",
    ".WWWSWWSWRrWWCC.",
    "WWDWWSWWSRrWCC..",
    ".WWDWWSWWSRrS...",
    "..WSDWWWSWRrS...",
    "...WWSDWWSWWS...",
    "...WWWDWWWSW....",
    "....WWWDWWSD....",
    ".....WWWDWD.....",
    "......WWSW......",
    ".......DS......."
  ];
  const poseB = [
    "...........WWW..",
    "..........WWWWW.",
    "....WWS..RRWWWWC",
    "..WWWWD.WRrWWWCC",
    ".WWDSWWSWRrWWCC.",
    "WWSWWSWWSRrWCC..",
    ".WWSWWDSWSRrS...",
    "..WWDWWSWWRrS...",
    "...WWSWWSWWWS...",
    "...WSDWWSWWS....",
    "....WWSWWSD.....",
    ".....WWDWWD.....",
    "......WSSW......",
    ".......DD......."
  ];

  function scene(f) {
    const t = f * Math.PI * 2 / N;
    const dx = Math.round(Math.cos(t) * 1.0);
    const dy = Math.round(Math.sin(t * 2) * 1.0);
    const ox = 4 + dx;
    const oy = 5 + dy;
    const spin = Math.floor(f / 6) % 2;
    art(ox, oy, spin === 0 ? poseA : poseB, pal);

    // くるくる回る羽根の艶
    const r = Math.floor(f / 8) % 3;
    px(ox + 3 + r, oy + 5 + r, "#ffffff");
    px(ox + 5 + r, oy + 8, "#dbeeff");

    // 軽やかに弧を描く軌跡の金粒
    const s1 = f % 24;
    if (s1 < 16) dot(19 - Math.floor(s1 / 3), 4 + (s1 % 3 === 0 ? 0 : 1), s1 < 6 ? "#fff6b0" : "#ffd24d");
    const s2 = (f + 12) % 24;
    if (s2 < 14) dot(3 + Math.floor(s2 / 4), 16 - Math.floor(s2 / 5), s2 < 5 ? "#ffffff" : "#ffd24d");
    if ((f + 4) % 16 < 6) dot(20, 6 + dy, "#ffe46b");
    if ((f + 10) % 16 < 5) dot(16, 3 + Math.max(0, dy), "#fff6b0");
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
return shuttlecock_feather_arc_8bit;
},
function(){
const brass_french_horn_mini_8bit = (() => {
  // 渦巻き輝く小さなホルン楽器 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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

  const pal = {
    H: "#fff2a6",
    G: "#f5ba30",
    M: "#c67b18",
    D: "#7b4010",
    B: "#3e1c0c",
    S: "#dce6f0"
  };

  // 左上にマウスピース、中央に管とピストン、右に大きく広がるベル口
  const horn = [
    "SS...GGGGG.......",
    ".GG.GHHHHHG......",
    "..GGG.....GG.GGG.",
    ".GG..M.M.M..GBBHG",
    ".G..HGHGHGH.GBBBG",
    "GG..M.M.M.M.GBBBG",
    "GG..GGGGGGG.GBBBG",
    "GG..M.G.M.G.MBBG.",
    ".GG..GGGGGG..GGM.",
    "..GG........GGM..",
    "...GGMMMMMMGGM...",
    "....GGGGGGGGM...."
  ];

  function scene(f) {
    const t = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(t * 2) * 0.65);
    const ox = 3, oy = 7 + bob;
    art(ox, oy, horn, pal);

    // 真鍮の艶がぐるっと回る
    const shineIdx = Math.floor(f / 4) % 12;
    const shinePts = [
      [5, 1], [7, 1], [9, 1], [11, 2],
      [15, 2], [13, 8], [10, 10], [7, 11],
      [4, 10], [2, 8], [1, 5], [3, 2]
    ];
    const [sx, sy] = shinePts[shineIdx];
    px(ox + sx, oy + sy, "#ffffff");
    const [sx2, sy2] = shinePts[(shineIdx + 1) % 12];
    px(ox + sx2, oy + sy2, "#fff2a6");

    // ベル上方から離れて浮かぶ小さな音符
    const np = f % 24;
    const ny = 5 - Math.floor(np / 8);
    const nx = 19 + (np >= 12 ? 1 : 0);
    if (ny >= 2 && ny <= 5) {
      dot(nx, ny - 1, "#251728");
      dot(nx + 1, ny - 1, "#251728");
      dot(nx, ny, "#251728");
      dot(nx, ny + 1, "#251728");
      dot(nx - 1, ny + 1, "#251728");
    }

    // ベル口からふわっと弾ける金の光粒
    const g1 = (f + 8) % 24;
    if (g1 < 16) dot(20, 10 - Math.floor(g1 / 5), g1 < 6 ? "#ffffff" : "#ffd64a");
    const g2 = (f + 16) % 24;
    if (g2 < 12) dot(20, 14 - Math.floor(g2 / 4), "#fff4b0");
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
return brass_french_horn_mini_8bit;
},
function(){
const polished_amber_fossil_8bit = (() => {
  // 葉を閉じ込めた琥珀の原石 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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

  const pal = {
    W: "#fff8c4",
    H: "#ffdf66",
    A: "#f7a428",
    D: "#c86014",
    R: "#8f340e",
    L: "#8be652",
    G: "#3c9e30",
    V: "#1c5420"
  };

  // 幅広の丸い琥珀の中央に、斜めのギザギザ古代葉をくっきり閉じ込める
  const gem = [
    ".....HHHHHH.....",
    "...HHWWWWAAAA...",
    "..HWWWWWAAAAAA..",
    ".HWWHAAAAAAAAAA.",
    ".HWHAAVVLLVVAAA.",
    "HWWAAVLGLGLVAAAD",
    "HHAAVLGLVGLGVADD",
    "HAAAVLGLGLGLVAAD",
    "AAAAVGLVGLGVAADD",
    "AAAAAVGLGLGVAAAD",
    "AAAAAAVLGLVAAAAD",
    ".AAAAAAVVGVAAAD.",
    ".AAAAAAAVDAAADD.",
    "..AAAAAADDDDDR..",
    "...AAAADDRRRR...",
    ".....DDRRRR....."
  ];

  function scene(f) {
    const ox = 4, oy = 4;
    art(ox, oy, gem, pal);

    // 内部を斜めに流れる柔らかな黄金光
    const sweep = (f % 48) - 8;
    for (let j = 2; j < 14; j++) {
      const x = sweep - Math.floor(j * 0.6);
      if (x >= 2 && x < 14) {
        const cur = g[(oy + j) * S + (ox + x)];
        if (cur === "#f7a428" || cur === "#ffdf66") {
          px(ox + x, oy + j, "#fff6ad");
        }
      }
    }

    // 古代葉のきらめき
    const pulse = (f % 24) < 12 ? "#c0ff7a" : "#8be652";
    if (Math.floor(f / 6) % 2 === 0) {
      px(ox + 8, oy + 5, pulse);
      px(ox + 10, oy + 7, "#fff8c4");
    }

    // 琥珀表面の艶ドット
    if (f % 16 < 8) dot(ox + 3, oy + 2, "#ffffff");
    else dot(ox + 4, oy + 2, "#ffffff");

    const p1 = f % 24;
    if (p1 < 8) dot(3, 6, p1 < 3 ? "#ffffff" : "#ffdf66");
    const p2 = (f + 10) % 24;
    if (p2 < 8) dot(20, 17, p2 < 3 ? "#ffffff" : "#ffdf66");
    const p3 = (f + 18) % 24;
    if (p3 < 6) dot(19, 5, "#fff8c4");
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
return polished_amber_fossil_8bit;
},
function(){
const copper_kettle_whistle_8bit = (() => {
  // 湯気吹く赤銅の丸いヤカン 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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

  const pal = {
    W: "#fff2dc",
    L: "#ffd2a6",
    C: "#e8844c",
    M: "#bf582a",
    D: "#7e2f19",
    H: "#695d78",
    h: "#3b3248",
    G: "#ffe26a"
  };

  // 左右対称の丸い赤銅胴＋アーチ取っ手＋右斜め上へ反る注ぎ口
  const kettle = [
    "...HHHHHH......",
    "..Hh.hh.hH.....",
    "..h..HH..h...GG",
    "..h.CCCC.h..CCG",
    "..LLLLCCMM..CM.",
    ".LLWWCCMMMMCCM.",
    "LLLWWCCMMMMCM..",
    "LLCCCCMMMMMMD..",
    "LLCCCCMMMMMMD..",
    ".CCCCMMMMMMDD..",
    ".CCMMMMMMMMDD..",
    "..DDDDDDDDDD...",
    "..hhhhhhhhhh..."
  ];

  function scene(f) {
    // 沸騰でわずかにコトコト弾む
    const bounce = (f % 12 === 2 || f % 12 === 8) ? -1 : 0;
    const ox = 4, oy = 8 + bounce;
    art(ox, oy, kettle, pal);

    // 胴の艶がきらり
    const sh = Math.floor(f / 8) % 3;
    px(ox + 2 + sh, oy + 6, "#ffffff");

    // 注ぎ口から勢いよく吹き出す白蒸気
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      const sx = 18 + (p < 18 ? Math.floor(p / 10) : 1);
      const sy = 8 - Math.floor(p / 7);
      if (sy < 2 || sy > 8) continue;
      const rim = p < 30 ? "#8e96b8" : "#b0b8d4";
      dot(sx, sy, "#ffffff");
      dot(sx + 1, sy, "#ffffff");
      dot(sx, sy - 1, rim);
      if (p >= 6 && p < 34) {
        dot(sx + 1, sy - 1, "#ffffff");
        dot(sx - 1, sy, rim);
        dot(sx + 2, sy, rim);
      }
      if (p >= 14 && p < 30) {
        dot(sx, sy + 1, rim);
        dot(sx + 1, sy + 1, "#e6ecf7");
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
return copper_kettle_whistle_8bit;
},
function(){
const frost_crystal_burst_8bit = (() => {
  // 弾け広がる氷結晶の衝撃波 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f2b4d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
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

  const pal = {
    W: "#ffffff",
    L: "#c4f4ff",
    B: "#5ec0ff",
    D: "#2f78cf"
  };

  const crystalCore = [
    ".......WW.......",
    "......WLLW......",
    "..W..W.BB.W..W..",
    ".WLW..WLLW..WLW.",
    "..BLLWBWWBWLLB..",
    "...BBLLWWLLBB...",
    "...DLBWWWWBLD...",
    "..DLBWLLLLWBLD..",
    "...DLBWWWWBLD...",
    "...BBLLWWLLBB...",
    "..BLLWBWWBWLLB..",
    ".WLW..WLLW..WLW.",
    "..W..W.BB.W..W..",
    "......WDDW......",
    ".......DD......."
  ];

  const crystalPulse = [
    ".......LL.......",
    "......LWWL......",
    "..L..W.LL.W..L..",
    ".LWL..LWWL..LWL.",
    "..BLLLBWWBLLLB..",
    "...LLBWWWWBLL...",
    "...BLWWWWWWLB...",
    "..WLWWLLLLWWLW..",
    "...BLWWWWWWLB...",
    "...LLBWWWWBLL...",
    "..BLLLBWWBLLLB..",
    ".LWL..LWWL..LWL.",
    "..L..W.LL.W..L..",
    "......LBBW......",
    ".......BB......."
  ];

  function scene(f) {
    const ox = 4, oy = 4;
    const pulse = (f % 24) < 12;
    art(ox, oy, pulse ? crystalCore : crystalPulse, pal);

    // 淡い背景でもはっきり映る冷気リング
    const phase = f % 24;
    const rad = 5.6 + phase * 0.16;
    const steps = 12;
    for (let i = 0; i < steps; i++) {
      const ang = (i * Math.PI * 2) / steps + phase * 0.08;
      const rx = Math.round(11.5 + Math.cos(ang) * rad);
      const ry = Math.round(11.5 + Math.sin(ang) * rad);
      const c = phase < 8 ? "#3a94eb" : phase < 16 ? "#5ec0ff" : "#8be0ff";
      if (rx >= 2 && rx <= 21 && ry >= 2 && ry <= 21) dot(rx, ry, c);
    }

    // キラキラ弾けて消える氷粒
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 12) % 48;
      if (p >= 22) continue;
      const ang = i * Math.PI * 0.5 + 0.785;
      const dist = 4 + p * 0.24;
      const sx = Math.round(11.5 + Math.cos(ang) * dist);
      const sy = Math.round(11.5 + Math.sin(ang) * dist);
      if (sx >= 2 && sx <= 21 && sy >= 2 && sy <= 21) {
        dot(sx, sy, p < 8 ? "#ffffff" : "#2f78cf");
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
return frost_crystal_burst_8bit;
}
]);
