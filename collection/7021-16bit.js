window.pixelBatch("7021-16bit",[
function(){
const braille_refresh_display_16bit = (() => {
  // 点字ディスプレイ 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const yStart = Math.max(2, by0 - 1), yEnd = Math.min(N - 3, by1 + 1);
    const xStart = Math.max(2, bx0 - 1), xEnd = Math.min(N - 3, bx1 + 1);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          layer[i] = ec;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col) {
    if (r <= 0) return;
    const c = rgb("#ffffff"), e = rgb(col);
    px(x, y, c);
    for (let i = 1; i <= r; i++) {
      const p = i === r ? e : c;
      px(x - i, y, p); px(x + i, y, p); px(x, y - i, p); px(x, y + i, p);
    }
  }

  // 8セル分の点字パターン（6点: 2列x3行）
  const CELLS = [
    [1, 0, 1, 1, 0, 0],
    [1, 1, 0, 0, 1, 0],
    [0, 1, 1, 1, 0, 1],
    [1, 0, 0, 1, 1, 1],
    [1, 1, 1, 0, 1, 0],
    [0, 1, 1, 0, 1, 1],
    [1, 0, 1, 1, 1, 0],
    [1, 1, 0, 1, 0, 1],
  ];

  // スクリーン座標変換（奥行きある斜め上3/4表示）
  function deckPt(u, v) {
    const lx = 10 + u * 48;
    const rx = 6 + u * 56;
    const x = lx + (rx - lx) * v;
    const y = 21 + v * 22;
    return [x, y];
  }

  function renderPin(cx, cy, lift, active) {
    // 凹んだピン穴
    px(cx, cy, "#10131c");
    px(cx + 1, cy, "#161a26");
    if (lift <= 0) {
      px(cx, cy, "#5b647d");
      return;
    }
    const topY = cy - lift;
    // 小さな下影
    px(cx, cy + 1, "#0d0f17");
    px(cx + 1, cy + 1, "#181c28");
    // 短い側面（スッキリした点字ピン感）
    if (lift >= 2) {
      px(cx, cy - 1, "#9aa8c7");
      px(cx + 1, cy - 1, "#6b7896");
    }
    // くっきり丸い白ピン頭（2x1pxで整列感を強調！）
    px(cx, topY, active ? "#ffffff" : "#edf3ff");
    px(cx + 1, topY, active ? "#ccf2ff" : "#bcc8e0");
  }

  function scene(f) {
    const phase = (f / 48) * Math.PI * 2;
    // 後ろへ伸びる電源コード（画面の奥行きとボリューム感を出す）
    part(() => {
      const cord = [
        [20, 21], [19, 17], [22, 13], [30, 12], [38, 14], [43, 12], [46, 15], [47, 19]
      ];
      for (let i = 1; i < cord.length; i++) {
        seg(cord[i - 1][0], cord[i - 1][1], cord[i][0], cord[i][1], "#3b4258");
        seg(cord[i - 1][0], cord[i - 1][1] - 1, cord[i][0], cord[i][1] - 1, "#5c6684");
      }
      rect(18, 19, 4, 3, "#2a2f40");
      px(19, 19, "#6a7594");
    });

    // ベース本体（下部のゴム足）
    part(() => {
      rect(9, 49, 8, 4, "#1e2230");
      rect(51, 49, 8, 4, "#1e2230");
      rect(11, 50, 4, 2, "#353c52");
      rect(53, 50, 4, 2, "#353c52");
    });

    // 本体筐体（濃灰〜青灰の重厚なアルミ）
    part(() => {
      // 上面傾斜プレート
      poly([[10, 20], [58, 20], [62, 43], [6, 43]], (x, y) => {
        const t = (y - 20) / 23;
        if (t < 0.14) return "#6c7692";
        if (t < 0.25) return "#535c75";
        if (t < 0.72) return "#40475c";
        return "#363c50";
      });
      // 手前フロント面
      poly([[6, 43], [62, 43], [61, 51], [7, 51]], (x, y) => {
        if (y === 43) return "#7f8aa8";
        if (y === 44) return "#5e6782";
        if (y >= 49) return "#222634";
        return "#2e3346";
      });
      // 左右サイドの縁取りハイライトと影
      seg(10, 20, 6, 43, "#7f8aa8");
      seg(58, 20, 62, 43, "#2a2e3e");
      seg(11, 20, 57, 20, "#94a0bf");
      // 金属の斜め光沢（ゆっくり流れる）
      const gx = 10 + ((f * 1.4) % 52);
      for (let y = 21; y <= 42; y++) {
        const lx = Math.round(gx + (y - 21) * 0.25);
        if (lx > 10 && lx < 58 && y < 24) px(lx, y, "#9eaac8");
      }
      // サイドグリップボタン（左・右）
      poly([[10, 27], [13, 27], [12, 36], [9, 36]], "#2d3346");
      seg(10, 27, 9, 36, "#5d6782");
      poly([[55, 27], [58, 27], [59, 36], [56, 36]], "#2d3346");
      seg(55, 27, 56, 36, "#5d6782");
      // 手前の親指キー（スクロール用4キー）
      for (let i = 0; i < 4; i++) {
        const kx = 14 + i * 10 + (i >= 2 ? 4 : 0);
        rect(kx, 45, 7, 4, "#1e2230");
        rect(kx, 45, 7, 2, "#515a75");
        rect(kx + 1, 45, 5, 1, "#7b86a6");
        px(kx + 1, 47, "#2a3044");
      }
      // 中央スペースバー風アクセントと緑LED
      rect(31, 46, 6, 3, "#1a1e2a");
      const ledOn = Math.sin(phase * 2) > -0.2;
      px(33, 47, ledOn ? "#6dff9e" : "#246e42");
      px(34, 47, ledOn ? "#c8ffdb" : "#2c824e");
    });

    // ルーティングボタン列（各セルの上の丸キー）
    const wavePos = (f / 48) * 8;
    for (let c = 0; c < 8; c++) {
      const u = (c + 0.5) / 8;
      const [bx, by] = deckPt(u, 0.16);
      const d = Math.min(Math.abs(c - wavePos), 8 - Math.abs(c - wavePos));
      const lit = d < 1.1;
      rect(bx - 1, by - 1, 3, 2, "#191c28");
      px(bx - 1, by - 1, lit ? "#74ecff" : "#3a7a9e");
      px(bx, by - 1, lit ? "#d6faff" : "#56a4c9");
      px(bx + 1, by - 1, lit ? "#74ecff" : "#3a7a9e");
    }

    // 点字ディスプレイ凹部プレート
    poly([[12, 28], [56, 28], [58, 41], [10, 41]], "#161924");
    seg(12, 28, 56, 28, "#0f1118");
    seg(11, 41, 57, 41, "#68728e");
    seg(12, 28, 10, 41, "#232838");
    seg(56, 28, 58, 41, "#4c546e");

    // セル間の細い仕切り線
    for (let c = 1; c < 8; c++) {
      const u = c / 8;
      const [x0, y0] = deckPt(u, 0.34);
      const [x1, y1] = deckPt(u, 0.89);
      seg(x0, y0, x1, y1, "#282f42");
    }

    // 左から右へ波打つ点字ピン（6ドット×8セル・見やすい高さ0〜2）
    for (let c = 0; c < 8; c++) {
      const pat = CELLS[c];
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 2; col++) {
          const idx = row * 2 + col;
          const u = (c + 0.25 + col * 0.45) / 8;
          const v = 0.42 + row * 0.21;
          const [px0, py0] = deckPt(u, v);
          const wPhase = phase - (c + col * 0.35) * 0.78;
          const w = (Math.sin(wPhase) + 1) * 0.5;
          const isSet = pat[idx] === 1;
          let lift = 0;
          if (isSet) {
            lift = w > 0.48 ? 2 : 1;
          } else if (w > 0.86) {
            lift = 1;
          }
          renderPin(Math.round(px0) - 1, Math.round(py0), lift, w > 0.65 && isSet);
        }
      }
    }

    // 波のピーク付近でキラッと光る
    const peakCell = (wavePos + 0.5) % 8;
    if (f % 16 < 6) {
      const [sx, sy] = deckPt((peakCell + 0.5) / 8, 0.34);
      const r = [0, 1, 2, 2, 1, 0][f % 16];
      star(Math.round(sx), Math.round(sy) - 5, r, "#a8f2ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return braille_refresh_display_16bit;
},
function(){
const monk_strap_dress_shoe_16bit = (() => {
  // 銀のバックル付き革モンク靴 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const yStart = Math.max(2, by0 - 1), yEnd = Math.min(N - 3, by1 + 1);
    const xStart = Math.max(2, bx0 - 1), xEnd = Math.min(N - 3, bx1 + 1);
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          layer[i] = ec;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col) {
    if (r <= 0) return;
    const c = rgb("#ffffff"), e = rgb(col);
    px(x, y, c);
    for (let i = 1; i <= r; i++) {
      const p = i === r ? e : c;
      px(x - i, y, p); px(x + i, y, p); px(x, y - i, p); px(x, y + i, p);
    }
  }

  // 上質な焦げ茶の革の明暗ランプ
  const L = ["#2a140e", "#401f14", "#5c2f1d", "#7c4228", "#9e5c38", "#bf7d52", "#dfa77a", "#f7d9ba"];

  function shoeBody(x, y) {
    // 左（かかと）〜右（艶やかなつま先）
    const dToe = Math.hypot((x - 51) / 13, (y - 39) / 9);
    const dVamp = Math.hypot((x - 36) / 15, (y - 31) / 12);
    let tone = 0.35;
    if (x < 22) tone = 0.25 + (36 - y) * 0.02;
    else tone = 0.55 - (y - 28) * 0.028;
    if (dToe < 1.1) tone = Math.max(tone, 0.72 - dToe * 0.38);
    if (dVamp < 1.0 && y < 34) tone = Math.max(tone, 0.58 - dVamp * 0.25);
    if (y > 43) tone -= 0.24;
    if (x < 13) tone -= 0.16;
    const idx = Math.max(0, Math.min(L.length - 1, Math.floor(tone * L.length)));
    return L[idx];
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f / 48 * Math.PI * 2) * 1.1);
    const dy = bob;

    // 地面の小さな反射影（さりげなく重みを演出）
    oval(34, 54, 24, 2, "#3a303e");
    oval(35, 54, 18, 1, "#2a2230");

    // 履き口の奥（濃い茶色の内側ライニング）
    part(() => {
      poly([
        [10, 21 + dy], [18, 18 + dy], [27, 20 + dy], [30, 25 + dy],
        [17, 28 + dy], [10, 25 + dy]
      ], (x, y) => {
        if (y < 21 + dy) return "#b87a4e";
        if (y < 23 + dy) return "#8a522e";
        return "#401e12";
      });
      // 中敷きの明るいレザー
      oval(19, 23 + dy, 7, 2, "#754126");
      oval(19, 23 + dy, 4, 1, "#a66740");
    });

    // ソール＆スタックドヒール（積み革のヒール）
    part(() => {
      // かかとブロック
      poly([[7, 45 + dy], [21, 45 + dy], [21, 52 + dy], [8, 52 + dy]], (x, y) => {
        if (y >= 50 + dy) return "#1c1317";
        if (y % 2 === 0) return "#3d2218";
        return "#5e3626";
      });
      // 土踏まず〜前底のウェルトとソール
      poly([
        [7, 44 + dy], [22, 44 + dy], [30, 45 + dy], [42, 47 + dy],
        [59, 46 + dy], [61, 48 + dy], [58, 51 + dy], [40, 51 + dy],
        [29, 48 + dy], [21, 47 + dy], [7, 47 + dy]
      ], (x, y) => {
        if (y <= 45 + dy || (x > 40 && y <= 47 + dy)) return "#6e4028";
        if (y >= 49 + dy) return "#1a1216";
        return "#382118";
      });
      // ステッチ（ウェルトの細い縫い目）
      for (let x = 9; x <= 57; x += 3) {
        const sy = x < 24 ? 44 : x < 42 ? 45 + Math.round((x - 24) / 9) : 46;
        px(x, sy + dy, "#b37b4f");
      }
      // つま先底の照り返しエッジ
      seg(43, 50 + dy, 57, 50 + dy, "#5c4a50");
    });

    // アッパー革本体（丸みある美しいシルエット）
    part(() => {
      poly([
        [10, 22 + dy], [12, 26 + dy], [20, 28 + dy], [28, 23 + dy],
        [35, 25 + dy], [43, 32 + dy], [53, 34 + dy], [60, 38 + dy],
        [61, 44 + dy], [58, 47 + dy], [41, 47 + dy], [28, 45 + dy],
        [20, 45 + dy], [7, 44 + dy], [6, 36 + dy], [8, 27 + dy]
      ], (x, y) => shoeBody(x, y - dy));

      // ヒールカウンターの切り替え線とステッチ
      seg(15, 28 + dy, 17, 36 + dy, "#3d1e12");
      seg(17, 36 + dy, 21, 44 + dy, "#3d1e12");
      for (let i = 0; i < 6; i++) {
        px(16 + Math.round(i * 0.7), 30 + i * 2 + dy, "#8d5232");
      }

      // 履き口パイピングのハイライト
      seg(10, 23 + dy, 20, 28 + dy, "#b06e44");
      seg(20, 28 + dy, 29, 23 + dy, "#cf8f62");

      // 艶やかなキャップトゥ（つま先境目の装飾線）
      seg(44, 33 + dy, 42, 46 + dy, "#3a1b10");
      seg(45, 34 + dy, 43, 46 + dy, "#9e5e3a");
      for (let y = 34; y <= 45; y += 2) px(46, y + dy, "#bd7d52");

      // 常設の鏡面ハイライト（つま先の丸みを演出）
      poly([
        [49, 36 + dy], [55, 37 + dy], [58, 40 + dy], [53, 40 + dy], [48, 38 + dy]
      ], "#e8be96");
      poly([[50, 36 + dy], [55, 37 + dy], [54, 38 + dy], [49, 37 + dy]], "#fff2e2");

      // 甲のなめらかな常設ハイライト
      seg(31, 26 + dy, 39, 32 + dy, "#cfa078");
      seg(30, 27 + dy, 37, 32 + dy, "#a86c44");
    });

    // 甲を渡るモンクストラップ（革ベルト）
    part(() => {
      poly([
        [24, 32 + dy], [34, 24 + dy], [39, 28 + dy], [29, 39 + dy], [23, 35 + dy]
      ], (x, y) => {
        const t = ((x - 24) * 0.4 + (39 - y) * 0.6) / 16;
        if (t > 0.72) return "#a8673e";
        if (t > 0.42) return "#7c4226";
        return "#4a2415";
      });
      // ベルト端の丸みと小穴
      px(36, 26 + dy, "#26120c");
      px(38, 28 + dy, "#26120c");
      // ベルトの縫い目ステッチ
      seg(25, 33 + dy, 33, 26 + dy, "#c78b60");
      seg(28, 38 + dy, 37, 30 + dy, "#61311c");
      // ベルトを留める小さな革ループ（猿革）
      poly([[34, 27 + dy], [36, 25 + dy], [40, 29 + dy], [38, 31 + dy]], "#63321d");
      seg(35, 26 + dy, 39, 30 + dy, "#9e5f38");
    });

    // 輝く銀のバックル（くっきり角の立った長方形シルバーフレーム＋ピン）
    part(() => {
      const bx = 24, by = 29 + dy;
      rect(bx, by, 10, 8, "#7e8ba3");
      rect(bx, by, 9, 7, "#cbd6e8");
      rect(bx, by, 8, 2, "#ffffff");
      seg(bx, by, bx, by + 6, "#f2f6ff");
      seg(bx + 9, by, bx + 9, by + 7, "#5e6a82");
      seg(bx, by + 7, bx + 9, by + 7, "#5e6a82");
      // バックルの内穴（濃い革が見える）
      rect(bx + 2, by + 2, 6, 4, "#3b1b10");
      rect(bx + 2, by + 2, 5, 2, "#5c2f1d");
      // 中央を横切る銀ピン（タング）
      rect(bx + 2, by + 3, 6, 2, "#dce6f5");
      seg(bx + 2, by + 3, bx + 7, by + 3, "#ffffff");
      px(bx + 8, by + 1, "#e8f0ff");
    });

    // つま先の鏡面磨きをすっと滑る白い光沢アニメーション（0〜24コマ）
    const sw = f < 26 ? f - 4 : -20;
    if (sw >= -4 && sw <= 24) {
      for (let y = 34; y <= 46; y++) {
        for (let w = 0; w < 3; w++) {
          const sx = Math.round(42 + sw + (46 - y) * 0.45 + w);
          const sy = y + dy;
          if (sx >= 44 && sx <= 60 && sy >= 35 + dy && sy <= 45 + dy) {
            // つま先楕円の内側だけ光らせる
            const dx = (sx - 52) / 9, dyy = (sy - (41 + dy)) / 6.5;
            if (dx * dx + dyy * dyy <= 1.0) {
              px(sx, sy, w === 1 ? "#ffffff" : "#ffeed8");
            }
          }
        }
      }
    }
    // 2周目は甲の革を淡い光沢がすっと流れる（26〜42コマ）
    const sw2 = f >= 24 && f < 44 ? f - 26 : -20;
    if (sw2 >= 0 && sw2 <= 16) {
      for (let y = 26; y <= 41; y++) {
        const sx = Math.round(28 + sw2 + (36 - y) * 0.4);
        if (sx >= 29 && sx <= 44) {
          const dx = (sx - 36) / 10, dyy = (y - 34) / 8;
          if (dx * dx + dyy * dyy <= 0.95) {
            px(sx, y + dy, "#ffdcb8");
            px(sx + 1, y + dy, "#fff3e0");
          }
        }
      }
    }

    // 銀バックルのキラキラ星
    if (f >= 14 && f <= 26) {
      const idx = Math.floor((f - 14) / 2);
      const r = [0, 2, 4, 4, 3, 2, 0][Math.min(6, idx)];
      star(30, 27 + dy, r, "#c2e4ff");
    }
    // つま先先端の小さな仕上げキラッ
    if (f >= 10 && f <= 18) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0, 0][f - 10];
      star(57, 36 + dy, r, "#fff0a8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return monk_strap_dress_shoe_16bit;
},
function(){
const shamisen_bachi_plectrum_16bit = (() => {
  // 銀杏型の白い三味線ばち 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function star(x, y, r, col) {
    if (r <= 0) return;
    const c = rgb("#ffffff"), e = rgb(col);
    px(x, y, c);
    for (let i = 1; i <= r; i++) {
      const p = i === r ? e : c;
      px(x - i, y, p); px(x + i, y, p); px(x, y - i, p); px(x, y + i, p);
    }
  }
  function partFlush(edge = K) {
    const ec = edge ? rgb(edge) : 0;
    if (bx1 < bx0) return;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 撥のローカル座標: y=0(柄の尻) 〜 y=43(銀杏の刃先)
  function bachiHalfWidth(v) {
    if (v < 14) return 4.2 + v * 0.14;
    const t = (v - 14) / 29;
    return 6.2 + Math.pow(t, 1.5) * 15.0;
  }

  const IVORY = ["#8c7660", "#b39d84", "#d1c0a8", "#e8dcc7", "#f5eee0", "#fffdf7"];
  const RED = ["#5c0c1b", "#961829", "#cc2d36", "#f2554c", "#ff9985"];

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;
    const tilt = Math.sin(p) * 0.22 + Math.sin(p * 2) * 0.04;
    const baseAngle = -0.32 + tilt;
    const ca = Math.cos(baseAngle), sa = Math.sin(baseAngle);
    const pivX = 33, pivY = 48;
    const bobY = Math.round(Math.sin(p * 2) * 0.9);

    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    const glintPos = ((f % 24) / 24) * 50 - 8;

    for (let y = 6; y <= 61; y++) {
      for (let x = 6; x <= 61; x++) {
        const dx = x - pivX, dy = y - (pivY + bobY);
        const lx = dx * ca + dy * sa;
        const ly = -(-dx * sa + dy * ca);
        const v = ly + 6; // v: 0..44
        if (v < 0 || v > 44) continue;

        const hw = bachiHalfWidth(Math.min(43, Math.max(0, v)));
        const tipCurve = 41.5 + Math.cos((lx / 22) * 1.1) * 2.5;
        if (v > tipCurve || Math.abs(lx) > hw) continue;

        const distTip = tipCurve - v;

        // 飾り糸（赤い組紐バンド）
        if (v >= 2.2 && v <= 9.8) {
          const braid = Math.sin(lx * 1.45 + v * 1.85) * 0.5 + 0.5;
          const light = 0.25 + (1 - lx / (hw || 1)) * 0.3 + braid * 0.28;
          const ri = Math.max(0, Math.min(RED.length - 1, Math.floor(light * RED.length)));
          if (Math.abs(v - 6.0) < 0.7 && Math.abs(lx) < 2.1) {
            px(x, y, "#ffe066");
          } else {
            px(x, y, RED[ri]);
          }
          continue;
        }
        if (v < 2.2) {
          px(x, y, lx < 0 ? "#4f4038" : "#2e2420");
          continue;
        }
        if (v > 9.8 && v <= 11.2) {
          px(x, y, lx < 0 ? "#f7d463" : "#b88224");
          continue;
        }

        const grain = Math.sin(lx * 0.9) * 0.06;
        let shade = 0.58 - (lx / (hw || 1)) * 0.26 + (v / 44) * 0.22 + grain;
        if (lx > hw * 0.65 && v < 38) shade -= 0.22;
        if (distTip < 3.4) shade += 0.26;
        if (distTip < 1.2) shade = 1.0;

        if (v > 20 && Math.abs((v + lx * 0.65) - (glintPos + 16)) < 2.2 && f < 26) {
          px(x, y, "#ffffff");
          continue;
        }

        const idx = Math.max(0, Math.min(IVORY.length - 1, Math.floor(shade * IVORY.length)));
        px(x, y, IVORY[idx]);
      }
    }

    // 撥の柄から横に軽やかに揺れる赤い飾り房（タッセル）
    const sw = Math.sin(p - 0.5) * 2.5;
    const cordX = pivX + 5 * ca;
    const cordY = pivY + bobY + 5 * sa;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const cx = cordX + t * (6 + sw * 0.6);
      const cy = cordY + t * 5;
      px(cx, cy, t > 0.6 ? "#f2554c" : "#b81d2c");
      px(cx, cy + 1, "#7d101f");
      if (i >= 5) {
        px(cx + 1, cy, "#d42e38");
        if (i >= 7) px(cx - 1, cy + 1, "#5c0c1b");
      }
    }
    px(cordX + 2, cordY + 1, "#ffd45c");

    cur = layer;
    partFlush(K);

    // 刃先の鋭い隅でキラッと光る閃光スター
    const tipLx = -17, tipLy = 34;
    const stX = Math.round(pivX + tipLx * ca - tipLy * sa);
    const stY = Math.round(pivY + bobY - (tipLx * sa + tipLy * ca));
    if (f >= 6 && f <= 16) {
      const r = [0, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][f - 6];
      star(stX, stY, r, "#fff0a8");
    }
    const tipRx = 16, tipRy = 35;
    const srX = Math.round(pivX + tipRx * ca - tipRy * sa);
    const srY = Math.round(pivY + bobY - (tipRx * sa + tipRy * ca));
    if (f >= 30 && f <= 39) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][f - 30];
      star(srX, srY, r, "#d9f4ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shamisen_bachi_plectrum_16bit;
},
function(){
const volcanic_pumice_raft_16bit = (() => {
  // 海面に漂う軽石の浮き床 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const STONE = ["#52505a", "#6e6c78", "#8e8d98", "#afafb8", "#ceced6", "#e8e8ee"];

  // 無数の小さな気孔がある軽石塊を描く
  function drawPumice(cx, cy, rx, ry, pits, bob) {
    part(() => {
      const yOff = cy + bob;
      oval(cx, yOff, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - yOff) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // 左上からの柔らかな光＋下部には海の照り返し
        let l = 0.25 + (-0.45 * u - 0.58 * v + 0.65 * z) * 0.72;
        if (v > 0.52) l -= 0.14;
        const i = Math.max(0, Math.min(STONE.length - 1, Math.floor(l * STONE.length)));
        return STONE[i];
      });
      // 上の少し平らな浮き面
      oval(cx - rx * 0.1, yOff - ry * 0.22, rx * 0.68, ry * 0.45, (x, y) => {
        const t = ((x - cx) / rx + (y - yOff) / ry) * 0.3;
        return t < -0.1 ? "#ebeaf0" : t < 0.08 ? "#d2d2da" : "#b8b8c2";
      });
      // 特徴的な気泡穴（暗い穴＋右下の明るい縁）
      for (const [ox, oy, sz] of pits) {
        const hx = Math.round(cx + ox), hy = Math.round(yOff + oy);
        if (sz === 2) {
          px(hx, hy, "#3a3846");
          px(hx + 1, hy, "#4e4c5c");
          px(hx, hy + 1, "#545262");
          px(hx + 1, hy + 1, "#dcdce6"); // 穴縁ハイライト
        } else {
          px(hx, hy, "#454352");
          px(hx + 1, hy + 1, "#d8d8e4");
        }
      }
      // 濡れた水際の暗い帯
      for (let x = Math.ceil(cx - rx + 1); x <= Math.floor(cx + rx - 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 0.96) continue;
        const wy = Math.round(yOff + ry * Math.sqrt(1 - u * u)) - 1;
        px(x, wy, "#45556e");
        px(x, wy + 1, "#2f4a6b");
      }
    }, K);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bobA = Math.round(Math.sin(ph) * 2.0);
    const bobB = Math.round(Math.sin(ph + 1.4) * 1.8);
    const bobC = Math.round(Math.sin(ph + 2.7) * 1.6);
    const bobD = Math.round(Math.sin(ph + 4.1) * 1.5);

    // 後ろの青い波面（軽石を囲む海水の浮き輪状のベース）
    part(() => {
      oval(34, 41, 27, 13, (x, y) => {
        const d = Math.hypot((x - 34) / 27, (y - 41) / 13);
        const ripple = Math.sin(x * 0.35 + ph * 2) * 0.08 + Math.cos(y * 0.6 - ph) * 0.06;
        const t = d + ripple;
        if (t > 0.88) return "#1b4e87";
        if (t > 0.68) return "#2776b8";
        if (t > 0.45) return "#48a4de";
        return "#78cff0";
      });
      // 白い泡のさざ波リング（外周）
      for (let a = 0; a < 28; a++) {
        const ang = (a / 28) * Math.PI * 2 + ph * 0.4;
        const rMod = 1 + Math.sin(a * 3 + ph * 2) * 0.04;
        const fx = 34 + Math.cos(ang) * 24.5 * rMod;
        const fy = 41 + Math.sin(ang) * 11 * rMod;
        if (a % 3 !== 0) px(fx, fy, a % 2 === 0 ? "#dff6ff" : "#8ddcf7");
      }
    }, "#173661");

    // 後ろの小軽石たち
    drawPumice(20, 29, 8.5, 6.5, [[-4, -2, 2], [2, -3, 1], [-1, 1, 2], [4, 1, 1], [-5, 2, 1]], bobC);
    drawPumice(48, 28, 9, 6.5, [[-4, -1, 2], [2, -2, 2], [5, 1, 1], [-1, 2, 1], [1, 3, 1]], bobD);

    // 左・右の中くらいの軽石
    drawPumice(16, 36, 9, 7, [[-4, -2, 2], [1, -3, 1], [3, 0, 2], [-3, 2, 1], [0, 3, 1]], bobB);
    drawPumice(52, 36, 8.5, 7, [[-3, -2, 1], [2, -2, 2], [-4, 1, 2], [1, 2, 1], [4, 1, 1]], bobC);

    // 中央の主役・大きな軽石の塊
    drawPumice(34, 33, 14, 10, [
      [-8, -4, 2], [-3, -5, 1], [2, -4, 2], [7, -2, 2],
      [-9, 1, 1], [-4, 0, 2], [1, -1, 1], [6, 2, 2],
      [-2, 4, 2], [4, 5, 1], [-6, 4, 1], [10, 0, 1]
    ], bobA);

    // 手前右の小さな浮き粒
    drawPumice(42, 44, 6.5, 4.5, [[-2, -1, 1], [2, 0, 2], [0, 1, 1]], bobD);
    drawPumice(23, 45, 7, 5, [[-3, -1, 2], [1, -2, 1], [2, 1, 1], [-1, 2, 1]], bobB);

    // 手前の小波と白い波頭（軽石の下端と海の馴染み）
    for (let i = 0; i < 6; i++) {
      const wx = 12 + ((i * 9 + f * 0.45) % 44);
      const wy = 47 + Math.round(Math.sin(wx * 0.28 + ph) * 1.6);
      const len = i % 2 === 0 ? 6 : 4;
      for (let k = 0; k < len; k++) {
        px(wx + k, wy, k === 0 || k === len - 1 ? "#8de0f7" : "#f2fcff");
        px(wx + k, wy + 1, "#2a7cc2");
      }
    }

    // 浮き床からぴょんと跳ねる小さな水しぶき粒
    for (let s = 0; s < 3; s++) {
      const st = (f + s * 16) % 48;
      if (st < 14) {
        const u = st / 14;
        const sx = [10, 56, 33][s] + (s === 0 ? -u * 3 : s === 1 ? u * 3 : Math.sin(u * 3) * 2);
        const sy = [38, 36, 49][s] - Math.sin(u * Math.PI) * 5;
        px(sx, sy, "#f2fcff");
        px(sx, sy + 1, "#72cef2");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_pumice_raft_16bit;
},
function(){
const historic_horse_trough_16bit = (() => {
  // 石造りのレトロな馬の水飲み槽 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function stoneShade(x, y, base) {
    const grain = ((x * 13 + y * 7) % 11 === 0) ? -1 : ((x * 5 + y * 17) % 13 === 0) ? 1 : 0;
    const p = ["#4a4c56", "#646773", "#838794", "#a4a8b5", "#c5c8d4", "#e0e2ea"];
    return p[Math.max(0, Math.min(p.length - 1, base + grain))];
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;

    // 脇に立つ石の吐水柱（レトロな丸頭ボラード）
    part(() => {
      rect(9, 13, 12, 22, (x, y) => {
        if (x < 12) return stoneShade(x, y, 4);
        if (x < 17) return stoneShade(x, y, 2);
        return stoneShade(x, y, 1);
      });
      // 石柱の丸い装飾笠
      oval(15, 13, 7, 3, (x, y) => y < 13 ? "#d8dae3" : "#969aa8");
      rect(8, 14, 14, 2, "#8a8e9c");
      seg(9, 14, 21, 14, "#e3e5ed");
      // 真鍮のプレート飾り
      rect(13, 19, 4, 5, "#9c6d1d");
      rect(14, 20, 2, 3, "#e3b342");
    });

    // 長方形の石水槽本体（重厚な彫刻入り3/4ビュー）
    part(() => {
      // 台座（下部のひと回り太い石ベース）
      poly([[7, 51], [59, 51], [61, 56], [5, 56]], (x, y) => {
        if (y === 51) return "#c7cad6";
        if (y === 55) return "#4a4c56";
        return stoneShade(x, y, 1);
      });
      // 水槽の正面壁
      poly([[8, 33], [58, 33], [59, 51], [7, 51]], (x, y) => {
        const b = y < 36 ? 3 : y > 47 ? 1 : 2;
        return stoneShade(x, y, b);
      });
      // 正面の彫り込み額縁パネル
      rect(13, 37, 40, 10, "#5c5f6c");
      rect(14, 38, 38, 8, (x, y) => stoneShade(x, y, 2));
      seg(14, 38, 51, 38, "#454752");
      seg(14, 46, 51, 46, "#b8bcc9");
      // 中央のレトロな蹄鉄／菱形レリーフ飾り
      poly([[33, 39], [37, 42], [33, 45], [29, 42]], "#b5b9c7");
      poly([[33, 40], [35, 42], [33, 44], [31, 42]], "#686c7a");
      px(33, 41, "#e6e8f0");
      // 左右の飾り溝
      for (const mx of [21, 45]) {
        rect(mx - 2, 40, 4, 4, "#666978");
        px(mx - 1, 41, "#adb1bf");
        px(mx, 41, "#adb1bf");
      }
      // 石の厚みある上縁（水槽リム）
      poly([[11, 22], [55, 22], [59, 33], [7, 33]], (x, y) => {
        return y < 25 ? stoneShade(x, y, 4) : stoneShade(x, y, 3);
      });
      seg(11, 22, 55, 22, "#eaecf2");
      seg(7, 33, 59, 33, "#9094a3");
      // 基部にちょこんと付いた苔のアクセント
      for (const [mx, my] of [[10, 50], [11, 51], [12, 50], [15, 51], [52, 51], [54, 50], [55, 51], [56, 50]]) {
        px(mx, my, (mx + my) % 2 ? "#4b7038" : "#719c4d");
      }
    });

    // 内側の澄んだ水面（水槽の中をさらさら波打つ水）
    poly([[13, 25], [53, 25], [55, 31], [11, 31]], (x, y) => {
      const wave = Math.sin(x * 0.35 + ph * 2) * 0.6 + Math.cos(y * 1.1 - ph) * 0.4;
      if (y === 25) return "#1c4d73"; // 奥の石縁の影
      if (wave > 0.55) return "#9ce4ff";
      if (wave > 0.0) return "#4db2e0";
      return "#257db5";
    });
    // 縁の水際ライン
    seg(12, 25, 54, 25, "#3b465c");

    // 吐水口から落ちた水滴の広がる波紋
    const dropCycle = 16;
    const dStep = f % dropCycle;
    const impactAge = (f + 4) % dropCycle;
    if (impactAge < 12) {
      const r = impactAge * 0.9;
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const rx = 26 + Math.cos(ang) * r * 1.3;
        const ry = 28 + Math.sin(ang) * r * 0.34;
        if (rx > 12 && rx < 54 && ry > 25.5 && ry < 30.8) {
          px(rx, ry, impactAge < 5 ? "#f0fcff" : "#9fe6ff");
        }
      }
    }
    // さらさら光る水面の煌めき筋
    for (let s = 0; s < 3; s++) {
      const sx = 16 + ((s * 14 + f * 0.7) % 34);
      const sy = 27 + (s % 2) * 2;
      px(sx, sy, "#f2fdff");
      px(sx + 1, sy, "#c2f2ff");
    }

    // 脇の小さな真鍮吐水口（湾曲スパウト＋ナット）
    part(() => {
      // 壁面の取り付け座金
      rect(18, 17, 3, 6, "#8c6118");
      rect(19, 18, 1, 4, "#f0c854");
      // 湾曲した真鍮パイプ
      poly([[20, 18], [26, 18], [27, 21], [24, 22], [23, 20], [20, 21]], (x, y) => {
        if (y === 18) return "#ffe78c";
        if (y === 19) return "#d9a536";
        return "#8a5e16";
      });
      // 上の小ハンドル
      rect(20, 15, 2, 3, "#a87620");
      rect(18, 14, 6, 2, "#f0c854");
      px(18, 14, "#fff4b8");
      // 先端のノズルリング
      rect(24, 21, 3, 1, "#6e4810");
    });

    // 吐水口からぽたりと落ちる細かな水滴（2粒を時間差ループ）
    for (let d = 0; d < 2; d++) {
      const age = (f + d * 8) % 16;
      if (age < 10) {
        const t = age / 9;
        const dy = 22 + t * t * 6;
        const dx = 25.5;
        px(dx, dy, "#f0fcff");
        px(dx, dy + 1, "#55c0f0");
      } else if (age === 10) {
        // 着水のちいさな水しぶき冠
        px(24, 27, "#f0fcff");
        px(27, 27, "#f0fcff");
        px(25, 26, "#a8ebff");
        px(26, 26, "#a8ebff");
      }
    }
    void dStep;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return historic_horse_trough_16bit;
},
function(){
const violet_mirror_shatter_fx_16bit = (() => {
  // 紫水晶の鏡面が砕ける空間光 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 鋭く尖った不規則な三角形・多角形の鏡破片（大きさ・形にメリハリ！）
  const SHARDS = [
    // 左上の大破片
    { a: -2.42, dist: 12.0, rot: -0.22, pts: [[-10, -5], [6, -9], [4, 1], [-5, 7]] },
    // 上の鋭い三角片
    { a: -1.48, dist: 11.5, rot: 0.14,  pts: [[0, -11], [6, 3], [-5, 5]] },
    // 右上の大破片
    { a: -0.58, dist: 12.5, rot: 0.28,  pts: [[-7, -7], [9, -4], [4, 6], [-5, 2]] },
    // 右の小楔片
    { a: 0.18,  dist: 12.5, rot: -0.10, pts: [[-5, -4], [9, 0], [-3, 5]] },
    // 右下の大破片
    { a: 0.96,  dist: 12.0, rot: 0.18,  pts: [[-5, -5], [8, 2], [2, 9], [-7, 2]] },
    // 下の鋭い三角片
    { a: 1.88,  dist: 12.0, rot: -0.20, pts: [[-4, -6], [6, 1], [-2, 10], [-7, 2]] },
    // 左の中破片
    { a: 2.78,  dist: 12.5, rot: -0.06, pts: [[-10, -2], [3, -6], [4, 4], [-5, 6]] },
  ];

  // 外側へ弾け飛ぶ細い水晶スリバー（範囲内82%〜85%に収める）
  const SPLINTERS = [
    { a: -1.96, r0: 15, r1: 22, len: 3.5, off: 0 },
    { a: -1.04, r0: 15, r1: 22, len: 3.0, off: 12 },
    { a: -0.20, r0: 16, r1: 22, len: 3.5, off: 24 },
    { a: 0.56,  r0: 15, r1: 22, len: 3.0, off: 36 },
    { a: 1.44,  r0: 15, r1: 22, len: 3.5, off: 8 },
    { a: 2.34,  r0: 15, r1: 22, len: 3.0, off: 20 },
  ];

  function xform(pts, cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    return pts.map(([x, y]) => [
      cx + (x * ca - y * sa),
      cy + (x * sa + y * ca)
    ]);
  }

  function starFlare(cx, cy, rMain, rDiag, colOuter, colMid) {
    for (let i = -rMain; i <= rMain; i++) {
      const d = Math.abs(i) / (rMain || 1);
      const col = d < 0.35 ? "#ffffff" : d < 0.72 ? colMid : colOuter;
      px(cx + i, cy, col);
      px(cx, cy + i, col);
      if (d < 0.4) {
        px(cx + i, cy - 1, colMid); px(cx + i, cy + 1, colMid);
        px(cx - 1, cy + i, colMid); px(cx + 1, cy + i, colMid);
      }
    }
    for (let i = -rDiag; i <= rDiag; i++) {
      const d = Math.abs(i) / (rDiag || 1);
      const col = d < 0.4 ? "#ffffff" : colMid;
      px(cx + i, cy + i, col);
      px(cx + i, cy - i, col);
    }
    poly([[cx, cy - 4], [cx + 4, cy], [cx, cy + 4], [cx - 4, cy]], colMid);
    poly([[cx, cy - 2], [cx + 2, cy], [cx, cy + 2], [cx - 2, cy]], "#ffffff");
  }

  function scene(f) {
    const cx = 34, cy = 34;
    const ph = (f / 48) * Math.PI * 2;
    const burst = 0.5 + 0.5 * Math.sin(ph);
    const snap = Math.pow(0.5 + 0.5 * Math.sin(ph * 2 - 0.5), 2);

    // 割れ目の奥から覗く眩しい星雲コア
    part(() => {
      const rad = 9 + burst * 2.5;
      const crackPts = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + ph * 0.08;
        const r = i % 2 === 0 ? rad + 4 : rad * 0.58;
        crackPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      poly(crackPts, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d < 4.5) return "#ffffff";
        if (d < 8) return "#f3c7ff";
        if (d < 11) return "#b35cff";
        return "#4a1b82";
      });
    }, "#2a0e4f");

    // 鋭い鏡の破片たち
    for (let i = 0; i < SHARDS.length; i++) {
      const sh = SHARDS[i];
      const wobble = Math.sin(ph + i * 0.85);
      const dist = sh.dist + burst * 2.8 + wobble * 1.0;
      const sx = cx + Math.cos(sh.a) * dist;
      const sy = cy + Math.sin(sh.a) * dist;
      const rot = sh.rot + Math.sin(ph + i * 0.7) * 0.14;
      const tp = xform(sh.pts, sx, sy, rot);
      const gleam = ((f + i * 6) % 24) < 5;

      part(() => {
        poly(tp, (x, y) => {
          const nx = (x - sx) * Math.cos(sh.a) + (y - sy) * Math.sin(sh.a);
          const ny = -(x - sx) * Math.sin(sh.a) + (y - sy) * Math.cos(sh.a);
          if (gleam && Math.abs(ny) < 1.5) return "#ffffff";
          if (nx < -2.2) return "#ffffff"; // 割れた直後の強烈な白ハイライト面
          if (nx < 0.8 && ny < 1.5) return "#dfb0ff";
          if (ny < -0.5) return "#964ae6";
          if (nx < 4) return "#6125a3";
          return "#361463";
        });
        // 鏡の切断面ハイライト（真っ白でパリンとした鋭さ！）
        seg(tp[0][0], tp[0][1], tp[1][0], tp[1][1], "#ffffff");
        seg(tp[0][0], tp[0][1], tp[tp.length - 1][0], tp[tp.length - 1][1], "#e8c8ff");
      }, K);
    }

    // 弾け散る小破片
    for (const sp of SPLINTERS) {
      const t = ((f + sp.off) % 24) / 24;
      const rr = sp.r0 + t * (sp.r1 - sp.r0);
      const sx = cx + Math.cos(sp.a) * rr;
      const sy = cy + Math.sin(sp.a) * rr;
      const ex = sx + Math.cos(sp.a) * sp.len;
      const ey = sy + Math.sin(sp.a) * sp.len;
      seg(sx, sy, ex, ey, t < 0.45 ? "#ffffff" : "#d496ff");
      px(sx, sy, "#f6d4ff");
    }

    // 中央の眩しい閃光星
    starFlare(cx, cy, Math.round(10 + snap * 4), Math.round(5 + snap * 3), "#8e3dff", "#f2b8ff");

    // 周囲の繊細な星屑きらめき
    const sparkles = [[16, 17, 0], [52, 18, 12], [51, 50, 24], [17, 50, 36]];
    for (const [sx, sy, at] of sparkles) {
      const age = (f - at + 48) % 48;
      if (age < 8) {
        const r = [0, 1, 2, 2, 1, 0, 0, 0][age];
        if (r > 0) {
          px(sx, sy, "#ffffff");
          for (let k = 1; k <= r; k++) {
            const c = k === r ? "#d69bff" : "#ffffff";
            px(sx - k, sy, c); px(sx + k, sy, c); px(sx, sy - k, c); px(sx, sy + k, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return violet_mirror_shatter_fx_16bit;
},
function(){
const wooden_ball_drop_tree_16bit = (() => {
  // 葉っぱを玉が転がる木製ツリー 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 螺旋状に並ぶ虹色の葉っぱ板（上から下：赤・橙・黄・緑・水色・紫）
  const LEAVES = [
    { dir: -1, y: 18, len: 12, c: ["#8f2828", "#d64940", "#f57d6e"] },
    { dir: 1,  y: 23, len: 13, c: ["#9e4f16", "#e8842e", "#ffb863"] },
    { dir: -1, y: 28, len: 15, c: ["#a37c12", "#ebbd2a", "#ffe675"] },
    { dir: 1,  y: 34, len: 16, c: ["#286e33", "#4eb556", "#8be07e"] },
    { dir: -1, y: 40, len: 18, c: ["#1f5d8f", "#3e9be0", "#82d4ff"] },
    { dir: 1,  y: 46, len: 20, c: ["#53308a", "#8a5cd4", "#c29cff"] },
  ];

  // 葉の上をコロコロ転がる玉の軌道（u: 0..1）
  function ballPos(u) {
    if (u < 0.86) {
      const seg = u / 0.86 * LEAVES.length;
      const idx = Math.min(LEAVES.length - 1, Math.floor(seg));
      const local = seg - idx;
      const lf = LEAVES[idx];
      // 幹側から先端へコロコロ転がり、先端でぽろっと次へ落ちる
      const startX = 34 + lf.dir * 3;
      const endX = 34 + lf.dir * (lf.len - 2);
      const drop = local > 0.8 ? Math.pow((local - 0.8) / 0.2, 2) * 4.5 : 0;
      const bx = startX + (endX - startX) * Math.min(1, local * 1.15);
      const by = lf.y - 3 + local * 2.5 + drop;
      return { x: bx, y: by, idx };
    }
    // 一番下の受け皿にコロンと着地して転がる
    const t = (u - 0.86) / 0.14;
    const bx = 50 - t * 24;
    const by = 52 - Math.abs(Math.sin(t * Math.PI * 2)) * 2.5;
    return { x: bx, y: by, idx: 6 };
  }

  function drawBall(x, y, ramp) {
    part(() => {
      oval(x, y, 3.0, 3.0, (px0, py0) => {
        const u = (px0 - x) / 3.0, v = (py0 - y) / 3.0;
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        if (l > 0.72) return ramp[2];
        if (l > 0.28) return ramp[1];
        return ramp[0];
      });
      px(x - 1, y - 1, "#fffaf0");
    }, K);
  }

  function drawLeaf(lf, bounce) {
    const d = lf.dir;
    const x0 = 34 + d * 2;
    const x1 = 34 + d * lf.len;
    const y0 = lf.y + bounce;
    const y1 = lf.y + 3 + bounce;
    part(() => {
      // 葉っぱ板の下側の木の厚み縁
      poly([
        [x0, y0 + 2],
        [34 + d * (lf.len * 0.55), y0 - 1 + 3],
        [x1, y1 + 2],
        [x1 - d * 2, y1 + 4],
        [34 + d * (lf.len * 0.55), y0 + 6],
        [x0, y0 + 5]
      ], lf.c[0]);
      // カラフルな葉っぱ表面（ぷっくり丸いティアドロップ）
      poly([
        [x0, y0 - 1],
        [34 + d * (lf.len * 0.45), y0 - 3],
        [34 + d * (lf.len * 0.85), y0],
        [x1 + d * 2, y1 + 1],
        [34 + d * (lf.len * 0.82), y1 + 2],
        [34 + d * (lf.len * 0.42), y0 + 4],
        [x0, y0 + 2]
      ], (x, y) => {
        if (y <= y0) return lf.c[2];
        if (y <= y0 + 2) return lf.c[1];
        return lf.c[0];
      });
      // 中央の葉脈（さりげない木工ディテール）
      px(34 + d * 6, y0 + 1, lf.c[2]);
      px(34 + d * 9, y0 + 1, lf.c[2]);
    }, K);
  }

  function scene(f) {
    const u1 = (f / 48) % 1;
    const u2 = ((f + 24) / 48) % 1;
    const b1 = ballPos(u1);
    const b2 = ballPos(u2);

    // どの葉が玉の重みでちょこんと弾むか計算
    function leafBounce(idx) {
      let amt = 0;
      if (b1.idx === idx) amt += 1;
      if (b2.idx === idx) amt += 1;
      return amt > 0 ? 1 : 0;
    }

    // 下の丸い木製受け皿トレイ（奥のフチ）
    part(() => {
      oval(34, 54, 21, 5.5, (x, y) => y < 53 ? "#9c6230" : "#6b3e1b");
      oval(34, 53, 18, 3.8, (x, y) => y < 52 ? "#5e3617" : "#804e24");
    });

    // 中央の木の幹（温かなブナ材）
    part(() => {
      rect(31, 12, 6, 42, (x, y) => {
        if (x === 31) return "#f0cfa0";
        if (x === 32) return "#d9ab72";
        if (x <= 34) return "#ba864b";
        return "#8a5a2c";
      });
      // ほのかな木目線
      for (const my of [16, 26, 36, 44]) {
        px(33, my, "#9e6b35");
        px(33, my + 1, "#9e6b35");
      }
      // 頂上の丸いつぼみフィニアル（赤木玉の飾り）
      oval(34, 10, 4.5, 4, (x, y) => {
        if (x < 33 && y < 10) return "#f5dfa8";
        if (y < 11) return "#d6a468";
        return "#966130";
      });
      px(32, 8, "#fff7df");
    });

    // 虹色の葉っぱ板を全6枚描画
    for (let i = 0; i < LEAVES.length; i++) {
      drawLeaf(LEAVES[i], leafBounce(i));
    }

    // トレイの手前リム（玉がトレイの内側に入るように手前に被せる）
    part(() => {
      poly([[13, 54], [55, 54], [53, 58], [15, 58]], (x, y) => {
        if (y === 54) return "#edc58a";
        if (y <= 56) return "#c78e4e";
        return "#825227";
      });
      // 皿の中に止まっているお休みの緑玉＆黄玉（彩りと満タン感）
      oval(21, 52, 2.5, 2.5, "#60c46c");
      px(20, 51, "#d8ffe0");
      oval(45, 52, 2.5, 2.5, "#f2ce46");
      px(44, 51, "#fff8cf");
    });

    // 転がる2つの木玉（自然木色 & チェリーレッド）
    drawBall(b1.x, b1.y, ["#8a5426", "#d99a56", "#fae0ad"]);
    drawBall(b2.x, b2.y, ["#8c1c28", "#e04648", "#ffaba0"]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_ball_drop_tree_16bit;
},
function(){
const compass_needle_imp_16bit = (() => {
  // 方位盤を抱えた真鍮の小鬼 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BLUE = ["#1d346b", "#2a52a3", "#4178d6", "#6da6f2", "#a8d2ff"];
  function blueSphere(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.25 + (-0.42 * u - 0.55 * v + 0.68 * z) * 0.72;
      return BLUE[Math.max(0, Math.min(BLUE.length - 1, Math.floor(l * BLUE.length)))];
    };
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    // ぴょんぴょんと元気よく跳ねるリズム（2回跳ねて48コマでループ）
    const hop = Math.abs(Math.sin(ph));
    const dy = -Math.round(hop * 3.5);
    const flap = Math.round(Math.sin(ph * 4) * 3.0);
    const tailWag = Math.round(Math.sin(ph * 2) * 3.0);
    const blink = (f >= 20 && f <= 23);

    // 地面の影（ジャンプすると小さくなる）
    oval(34, 58, Math.round(18 - hop * 4), 2, "#393047");

    // 背中のちっちゃなコウモリ羽（左右にパタパタ）
    part(() => {
      poly([[22, 30 + dy], [10, 22 + dy - flap], [12, 31 + dy], [16, 32 + dy], [18, 36 + dy]], (x, y) => {
        return y < 27 + dy ? "#5064b0" : "#253166";
      });
      poly([[46, 30 + dy], [58, 22 + dy - flap], [56, 31 + dy], [52, 32 + dy], [50, 36 + dy]], (x, y) => {
        return y < 27 + dy ? "#5064b0" : "#253166";
      });
    });

    // 右後ろからくるんと覗くスペードのしっぽ
    part(() => {
      const tx = 54 + Math.round(tailWag * 0.5), ty = 44 + dy - Math.round(hop * 1.5);
      seg(43, 47 + dy, 51, 49 + dy, "#2a52a3");
      seg(51, 49 + dy, tx, ty, "#4178d6");
      seg(43, 48 + dy, 51, 50 + dy, "#1d346b");
      seg(51, 50 + dy, tx, ty + 1, "#2a52a3");
      poly([[tx, ty - 4], [tx + 4, ty], [tx, ty + 3], [tx - 3, ty]], "#6da6f2");
      px(tx, ty - 2, "#b8dcff");
    });

    // ぴょんと跳ねる青い足
    part(() => {
      oval(25, 53 + dy + Math.round(hop * 1), 4.2, 3.2, blueSphere(25, 53 + dy, 4.2, 3.2));
      oval(43, 53 + dy + Math.round(hop * 1), 4.2, 3.2, blueSphere(43, 53 + dy, 4.2, 3.2));
      // ちいさな白い爪
      px(22, 55 + dy, "#fff3d6"); px(24, 55 + dy, "#fff3d6");
      px(44, 55 + dy, "#fff3d6"); px(46, 55 + dy, "#fff3d6");
    });

    // ちび悪魔の胴体（ぷっくり可愛い青）
    part(() => {
      oval(34, 41 + dy, 12, 11, blueSphere(34, 41 + dy, 12, 11));
    });

    // 尖った大きな悪魔耳
    part(() => {
      poly([[22, 17 + dy], [9, 13 + dy], [14, 24 + dy], [21, 25 + dy]], (x, y) => {
        if (y < 18 + dy && x < 18) return "#7eb6f5";
        return "#2e5cb8";
      });
      poly([[19, 19 + dy], [12, 16 + dy], [15, 22 + dy]], "#c288bf");
      poly([[46, 17 + dy], [59, 13 + dy], [54, 24 + dy], [47, 25 + dy]], (x, y) => {
        if (y < 18 + dy && x > 50) return "#639de6";
        return "#244991";
      });
      poly([[49, 19 + dy], [56, 16 + dy], [53, 22 + dy]], "#b074ad");
    });

    // 頭（大きめで超キュートなデフォルメ）
    part(() => {
      oval(34, 21 + dy, 14, 12, blueSphere(34, 21 + dy, 14, 12));
      // 左おでこのツヤ
      oval(28, 13 + dy, 4, 2, "#a8d2ff");
      // とんがり可愛い牙つきのニカッと笑顔（羅針盤の上からチラリ）
      if (!blink) {
        // 輝く黄色い目（左右）
        oval(28, 22 + dy, 3.8, 4.2, "#1c1226");
        oval(40, 22 + dy, 3.8, 4.2, "#1c1226");
        oval(28, 22 + dy, 2.8, 3.2, (x, y) => y < 22 + dy ? "#fff68f" : "#ffbd24");
        oval(40, 22 + dy, 2.8, 3.2, (x, y) => y < 22 + dy ? "#fff68f" : "#ffbd24");
        // 黒目と元気なハイライト
        px(29, 22 + dy, "#251728"); px(29, 23 + dy, "#251728");
        px(39, 22 + dy, "#251728"); px(39, 23 + dy, "#251728");
        px(27, 20 + dy, "#ffffff"); px(39, 20 + dy, "#ffffff");
        // きりっと可愛い眉
        seg(24, 17 + dy, 30, 18 + dy, "#182d5e");
        seg(44, 17 + dy, 38, 18 + dy, "#182d5e");
      } else {
        seg(25, 22 + dy, 31, 22 + dy, "#182d5e");
        seg(37, 22 + dy, 43, 22 + dy, "#182d5e");
      }
      // ほっぺの淡い赤みとニヤッと口
      oval(22, 26 + dy, 2, 1, "#9076c4");
      oval(46, 26 + dy, 2, 1, "#9076c4");
      seg(29, 27 + dy, 39, 27 + dy, "#251728");
      px(31, 28 + dy, "#ffffff"); px(37, 28 + dy, "#ffffff");
    });

    // くりっと可愛い象牙色の小角（2本）
    part(() => {
      poly([[23, 13 + dy], [20, 6 + dy], [26, 7 + dy], [28, 12 + dy]], (x, y) => {
        if (x < 24 && y < 10 + dy) return "#fff0cc";
        if (y < 11 + dy) return "#dfc08c";
        return "#967448";
      });
      poly([[45, 13 + dy], [48, 6 + dy], [42, 7 + dy], [40, 12 + dy]], (x, y) => {
        if (x < 45 && y < 10 + dy) return "#f5dfa8";
        if (y < 11 + dy) return "#cca872";
        return "#8a673e";
      });
    });

    // 盾のように抱える大きな真鍮の羅針盤（主役アイテム！）
    const cx = 34, cy = 42 + dy;
    part(() => {
      // 上部の吊り環リング
      oval(cx, cy - 13, 3.2, 2.8, (x, y) => y < cy - 13 ? "#ffe88a" : "#9e6f1e");
      oval(cx, cy - 13, 1.3, 1.2, K);
      // 厚みある真鍮の外枠ベゼル
      oval(cx, cy, 12.8, 12.8, (x, y) => {
        const u = (x - cx) / 12.8, v = (y - cy) / 12.8;
        const rim = Math.hypot(u, v);
        const l = -0.45 * u - 0.55 * v + 0.5;
        if (rim > 0.88 && l > 0.55) return "#fff0a6";
        if (l > 0.55) return "#f5cf58";
        if (l > 0.25) return "#c7942a";
        if (l > -0.05) return "#8f6218";
        return "#5e3c0e";
      });
      // やや落ち着いたクリーム羊皮紙の文字盤（赤白の針がクッキリ際立つ！）
      oval(cx, cy, 9.8, 9.8, (x, y) => {
        const d = Math.hypot(x - (cx - 2), y - (cy - 2));
        if (d < 5) return "#ede4cf";
        if (d < 9.0) return "#dbd0b4";
        return "#bfb193";
      });
      // 方位目盛り
      px(cx, cy - 8, "#c72434"); px(cx, cy - 9, "#c72434");
      px(cx, cy + 8, "#4a3e32");
      px(cx + 8, cy, "#4a3e32");
      px(cx - 8, cy, "#4a3e32");
      for (const [ox, oy] of [[6, -6], [-6, -6], [6, 6], [-6, 6]]) {
        px(cx + ox, cy + oy, "#7d6d54");
      }

      // 勢いよくくるくる回る赤白の磁針（黒い縁取りで超クッキリ！）
      const nAng = ph * 3 + Math.sin(ph * 2) * 1.6;
      const dx = Math.cos(nAng), dy0 = Math.sin(nAng);
      const px0 = -dy0, py0 = dx;
      // 針の引き締めダーク縁
      poly([
        [cx + dx * 9.0, cy + dy0 * 9.0],
        [cx + px0 * 3.1, cy + py0 * 3.1],
        [cx - dx * 9.0, cy - dy0 * 9.0],
        [cx - px0 * 3.1, cy - py0 * 3.1],
      ], K);
      // 赤い北針
      poly([
        [cx + dx * 7.8, cy + dy0 * 7.8],
        [cx + px0 * 2.0, cy + py0 * 2.0],
        [cx - px0 * 2.0, cy - py0 * 2.0],
      ], "#e02b3c");
      seg(cx + dx * 7.8, cy + dy0 * 7.8, cx + px0 * 1.2, cy + py0 * 1.2, "#ff8787");
      // 白い南針（明るい白＋青灰の陰影で文字盤から浮き立つ！）
      poly([
        [cx - dx * 7.8, cy - dy0 * 7.8],
        [cx + px0 * 2.0, cy + py0 * 2.0],
        [cx - px0 * 2.0, cy - py0 * 2.0],
      ], "#f7faff");
      seg(cx - dx * 7.8, cy - dy0 * 7.8, cx - px0 * 1.2, cy - py0 * 1.2, "#9bb3d6");
      // 中央の真鍮ピボットピン
      oval(cx, cy, 2.0, 2.0, "#f5cf58");
      px(cx - 1, cy - 1, "#fff8d6");
    }, K);

    // 羅針盤の左右をぎゅっと掴む青い手
    part(() => {
      oval(21, 41 + dy, 3.6, 3.2, blueSphere(21, 41 + dy, 3.6, 3.2));
      oval(47, 41 + dy, 3.6, 3.2, blueSphere(47, 41 + dy, 3.6, 3.2));
      px(23, 40 + dy, "#b8dcff"); px(23, 42 + dy, "#b8dcff");
      px(45, 40 + dy, "#b8dcff"); px(45, 42 + dy, "#b8dcff");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return compass_needle_imp_16bit;
},
function(){
const biohazard_specimen_bag_16bit = (() => {
  // 検体を運ぶ密封ジッパー袋 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rotPt(x, y, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }
  function rotPoly(pts, cx, cy, ang) {
    return pts.map(([x, y]) => rotPt(x, y, cx, cy, ang));
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.085;
    const pivX = 34, pivY = 10;
    const rp = (x, y) => rotPt(x, y, pivX, pivY, ang);
    const rpoly = (pts) => rotPoly(pts, pivX, pivY, ang);

    // 1. 透明ジッパー袋の背景シート（不透明なアイスブルーで表現）
    part(() => {
      poly(rpoly([
        [17, 9], [51, 9], [52, 13], [54, 17],
        [54, 57], [51, 60], [17, 60], [14, 57], [14, 17], [16, 13]
      ]), (x, y) => {
        const local = rotPt(x, y, pivX, pivY, -ang);
        if (local[0] < 18 || local[0] > 50 || local[1] > 56) {
          return local[0] < 34 ? "#d9f0fc" : "#9dc4de";
        }
        if (local[1] < 17) return local[1] < 12 ? "#e8f7ff" : "#c7e5f7";
        return local[0] < 24 ? "#e4f6ff" : local[0] > 45 ? "#b8daed" : "#cfeaf7";
      });
      // 上部のフック丸穴
      const h = rp(34, 12);
      px(h[0] - 1, h[1], K); px(h[0], h[1], K); px(h[0] + 1, h[1], K);
      px(h[0] - 1, h[1] + 1, "#82b4d4"); px(h[0], h[1] + 1, "#6297bd"); px(h[0] + 1, h[1] + 1, "#82b4d4");
      // 圧着シール点のエンボス
      for (let yy = 20; yy <= 55; yy += 4) {
        const pl = rp(16, yy), pr = rp(52, yy);
        px(pl[0], pl[1], "#a2cde8");
        px(pr[0], pr[1], "#7ea6c2");
      }
    }, K);

    // 2. 袋の中の試験管本体（少し斜めに収まる）
    const tPivX = 33, tPivY = 38;
    const tAng = ang + 0.16;
    const trp = (x, y) => rotPt(x, y, tPivX, tPivY, tAng);
    const trpoly = (pts) => rotPoly(pts, tPivX, tPivY, tAng);

    part(() => {
      poly(trpoly([
        [26, 26], [40, 26], [40, 49], [38, 53], [35, 55], [31, 55], [28, 53], [26, 49]
      ]), (x, y) => {
        const q = rotPt(x, y, tPivX, tPivY, -tAng);
        if (q[1] >= 34) {
          if (q[1] < 36) return "#d4fff2";
          if (q[0] < 31) return "#66e0c2";
          if (q[0] < 36) return "#2eb89b";
          return "#1b7d6e";
        }
        if (q[0] < 29) return "#f2fbff";
        if (q[0] < 37) return "#cfe8f5";
        return "#98bdd4";
      });
      // 検体液の中で浮かぶ小さな気泡
      const b1y = 49 - ((f * 0.45) % 12);
      const b2y = 49 - (((f + 22) * 0.38) % 11);
      const bb1 = trp(31, b1y), bb2 = trp(36, b2y);
      px(bb1[0], bb1[1], "#ffffff");
      px(bb2[0], bb2[1], "#e6fff8");
      // 白いラベル帯（文字なし）
      poly(trpoly([[27, 28], [39, 28], [39, 35], [27, 35]]), "#fffdf7");
      const l1 = trp(29, 30), l2 = trp(36, 30);
      const l3 = trp(29, 32), l4 = trp(34, 32);
      const l5 = trp(29, 34), l6 = trp(37, 34);
      seg(l1[0], l1[1], l2[0], l2[1], "#556880");
      seg(l3[0], l3[1], l4[0], l4[1], "#e04848");
      seg(l5[0], l5[1], l6[0], l6[1], "#899db5");
      // ガラス縦反射（左右に1本ずつで透明感UP）
      const g1 = trp(28, 27), g2 = trp(28, 50);
      const g3 = trp(38, 36), g4 = trp(38, 49);
      seg(g1[0], g1[1], g2[0], g2[1], "#ffffff");
      seg(g3[0], g3[1], g4[0], g4[1], "#b2f5e6");
    }, K);

    // 3. 青い密封キャップ
    part(() => {
      poly(trpoly([[24, 20], [42, 20], [42, 27], [24, 27]]), (x, y) => {
        const q = rotPt(x, y, tPivX, tPivY, -tAng);
        const rib = Math.floor(q[0]) % 3 === 0 ? -1 : 0;
        if (q[1] < 22) return rib ? "#559ef0" : "#80c2ff";
        if (q[0] < 31) return rib ? "#2e73d4" : "#4f96ed";
        if (q[0] < 38) return rib ? "#1f53a8" : "#2f6bc4";
        return "#163c7d";
      });
      const c1 = trp(25, 21), c2 = trp(33, 21);
      seg(c1[0], c1[1], c2[0], c2[1], "#d6eeff");
    }, K);

    // 4. 黄色い警告マークパッチ（文字なしシンボル）
    part(() => {
      poly(rpoly([[38, 45], [50, 45], [50, 55], [38, 55]]), "#ffcf40");
      const st1 = rp(39, 46), st2 = rp(49, 46);
      seg(st1[0], st1[1], st2[0], st2[1], "#fff09e");
      const pts = [[0, -2.2], [2.2, 1.5], [-2.2, 1.5]];
      for (const [ox, oy] of pts) {
        const p = rp(44 + ox, 50 + oy);
        px(p[0], p[1], K);
        px(p[0] + 1, p[1], K);
      }
      const cc = rp(44, 50);
      px(cc[0], cc[1], "#ffcf40");
    }, "#8c5f0f");

    // 5. 赤い密封ジッパーライン＆光沢オーバーレイ（不透明）
    const z1 = rp(15, 17), z2 = rp(53, 17);
    const z3 = rp(15, 18), z4 = rp(53, 18);
    const z5 = rp(15, 19), z6 = rp(53, 19);
    seg(z1[0], z1[1], z2[0], z2[1], "#a81828");
    seg(z3[0], z3[1], z4[0], z4[1], "#f23d4a");
    seg(z5[0], z5[1], z6[0], z6[1], "#7a101d");
    const gx = 16 + ((f * 1.4) % 36);
    const gp1 = rp(gx, 17), gp2 = rp(gx + 3, 18);
    seg(gp1[0], gp1[1], gp2[0], gp2[1], "#fff2f2");
    px(Math.round(gp1[0]) + 1, Math.round(gp1[1]), "#ffffff");

    // ビニール袋の斜めハイライト筋
    const glareOffset = Math.sin(ph) * 2;
    for (let i = 0; i < 18; i++) {
      const y = 24 + i * 1.3;
      const p = rp(19 + glareOffset + i * 0.12, y);
      px(p[0], p[1], "#ffffff");
      px(p[0] + 1, p[1], i % 3 === 0 ? "#e6f7ff" : "#ffffff");
    }
    const s2a = rp(48, 25), s2b = rp(48, 39);
    seg(s2a[0], s2a[1], s2b[0], s2b[1], "#f2fbff");

    // きらめき星
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0, 0][f - 18];
      const sp = rp(47, 17);
      if (r > 0) {
        const sx = Math.round(sp[0]), sy = Math.round(sp[1]);
        px(sx, sy, "#ffffff");
        for (let k = 1; k <= r; k++) {
          const c = k === r ? "#ffd4d4" : "#ffffff";
          px(sx - k, sy, c); px(sx + k, sy, c); px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return biohazard_specimen_bag_16bit;
},
function(){
const boxing_speed_bag_16bit = (() => {
  // 軽快に弾む革のスピードバッグ 12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const rgbCache = {};
  let cur = layer, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = rgbCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = rgbCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "string" ? rgb(c) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(0, Math.floor(lo)); hi = Math.min(N - 1, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = layer;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0;
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { layer[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) layer[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const RED = ["#590f1d", "#871929", "#bd2632", "#e34642", "#ff7a6b", "#ffc4ba"];

  function scene(f) {
    // 12コマで1往復（ぱん・ぱん！）→ 48コマで4回リズミカルに弾む
    const c = (f % 12) / 12;
    const ph = (f / 48) * Math.PI * 2;
    // 左右へ大きく弾みつつ、両端で天井板にパンッと跳ね返る
    const swing = Math.sin(ph * 4); // -1..1 (速い反復)
    const hitPeak = Math.abs(swing);
    const ang = swing * 0.56;
    const impact = hitPeak > 0.88 ? 1 : 0;
    const boardShake = impact ? -1 : 0;

    // 丸い木製天井ドラム板（上部の頑丈な反発板）
    part(() => {
      // 上面・側面の木製ボード（3/4円盤）
      oval(34, 15 + boardShake, 26, 6.5, (x, y) => {
        if (y < 14 + boardShake) return "#c78b4e";
        if (y < 17 + boardShake) return "#8a5328";
        return "#522e14";
      });
      oval(34, 12 + boardShake, 26, 5.5, (x, y) => {
        const d = Math.hypot((x - 28) / 26, (y - (10 + boardShake)) / 5.5);
        if (d < 0.5) return "#e8ba82";
        if (d < 0.9) return "#c99052";
        return "#9c6734";
      });
      // 金属フレームのボルト（4箇所）
      for (const [bx, by] of [[15, 13], [27, 15], [41, 15], [53, 13]]) {
        px(bx, by + boardShake, "#d8e0ed");
        px(bx + 1, by + boardShake, "#6d768a");
      }
    });

    // 中央の金属スイベル金具（真鍮と鋼の自在ジョイント）
    const pivX = 34, pivY = 19 + boardShake;
    part(() => {
      oval(34, 17 + boardShake, 5, 2.5, "#9aa6bd");
      oval(34, 17 + boardShake, 3, 1.5, "#dce6f5");
      // 真鍮のU字フック軸
      oval(pivX, pivY, 2.6, 2.6, (x, y) => y < pivY ? "#ffe78c" : "#b37c1e");
      px(pivX - 1, pivY - 1, "#fff9d4");
    });

    // 吊り輪を支点に回転する洋梨形の赤い革スピードバッグ
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sxScale = impact ? 1.09 : 1.0;
    const syScale = impact ? 0.91 : 1.0;

    part(() => {
      for (let y = 18; y <= 63; y++) {
        for (let x = 6; x <= 61; x++) {
          const dx = x - pivX, dy = y - pivY;
          const lx = (dx * ca + dy * sa) / sxScale;
          const ly = (-dx * sa + dy * ca) / syScale;
          // ly: 0(結び首) 〜 36(丸い底)
          if (ly < 2 || ly > 37) continue;

          // 上の吊り革ループ
          if (ly >= 2 && ly < 6) {
            if (Math.abs(lx) <= 2.6) {
              px(x, y, lx < 0 ? "#8a562e" : "#4d2c15");
            }
            continue;
          }

          // 洋梨形の半径カーブ（首は細く、下でふっくら丸い！）
          const v = (ly - 6) / 31; // 0..1
          let r = 0;
          if (v < 0.25) {
            r = 4.2 + Math.pow(v / 0.25, 1.4) * 3.8;
          } else {
            const t = (v - 0.25) / 0.75; // 0..1
            r = 8.0 + Math.sin(t * Math.PI * 0.88) * 5.8 - Math.pow(t, 4) * 1.4;
            if (t > 0.78) {
              const b = (t - 0.78) / 0.22;
              r *= Math.sqrt(Math.max(0, 1 - b * b));
            }
          }
          if (Math.abs(lx) > r) continue;

          // 上端の黒い口紐・ハトメ襟
          if (v < 0.14) {
            px(x, y, lx < -1 ? "#e6e0d4" : lx < 2 ? "#b8ad9c" : "#61564a");
            continue;
          }

          // 4枚の革パネルの縦縫い目（中央付近と左右のシーム）
          const u = lx / (r || 1);
          const seam = Math.abs(Math.abs(u) - 0.42) < 0.08 && v > 0.16 && v < 0.92;
          if (seam) {
            px(x, y, "#4a0b15");
            continue;
          }

          // ふっくら光沢ある赤い革シェーディング
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          let l = 0.22 + (-0.42 * u - 0.35 * (v - 0.55) + 0.65 * z) * 0.75;
          if (v > 0.84) l -= 0.18;
          const idx = Math.max(0, Math.min(RED.length - 1, Math.floor(l * RED.length)));
          px(x, y, RED[idx]);
        }
      }

      // 革表面の艶やかなカーブハイライト（斜め左上）
      for (let i = 0; i < 9; i++) {
        const ly = 17 + i * 1.4;
        const lx = -5.5 - Math.sin(i / 8 * Math.PI) * 2.2;
        const wx = pivX + lx * sxScale * ca - ly * syScale * sa;
        const wy = pivY + lx * sxScale * sa + ly * syScale * ca;
        px(wx, wy, i < 5 ? "#fff0eb" : "#ffaba0");
        px(wx + 1, wy, "#ff8c7d");
      }
    }, K);

    // ぱん・ぱん！の軽快な打撃モーション線＆インパクト輪
    if (impact) {
      const side = swing > 0 ? 1 : -1;
      const hx = 34 + side * 14, hy = 20;
      // ボードを叩く白い衝撃スター線
      seg(hx, hy, hx + side * 5, hy + 2, "#fff5bd");
      seg(hx, hy + 2, hx + side * 6, hy + 5, "#ffffff");
      seg(hx - side * 1, hy + 4, hx + side * 4, hy + 8, "#ffe066");
    } else {
      // 反転軌道の素早いスピード弧線
      const dir = Math.cos(ph * 4) > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const a = ang + dir * (0.28 + i * 0.1);
        const ax = pivX - Math.sin(a) * (27 + i * 2);
        const ay = pivY + Math.cos(a) * (27 + i * 2);
        px(ax, ay, i === 0 ? "#ffffff" : "#ffd6cc");
        px(ax + dir, ay - 1, "#ffe6de");
      }
    }
    void c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0); temp.fill(0);
    scene(f);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boxing_speed_bag_16bit;
}
]);
