window.pixelBatch("9031-hi",[
function(){
const street_ticket_machine_hi = (() => {
  // 駅の券売機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_BLUE = R(["#103766", "#1a5696", "#277bc4", "#44a1e6", "#74c2f7", "#b0e0ff", "#e8f6ff"]);
  const R_STEEL = R(["#343d52", "#4c5973", "#697794", "#8998b5", "#adbcd4", "#d1dceb", "#eef3fa"]);
  const R_DARK = R(["#101524", "#1b2338", "#293552", "#3b4c70"]);
  const R_SCR = R(["#081b36", "#0e2f59", "#174b85", "#2771bd", "#50a8f5", "#b8e6ff"]);
  const R_TICKET = R(["#b89e82", "#dfd0bd", "#f5eee1", "#fffdf7"]);
  const R_CORAL = hex("#ff7d7d");
  const R_GOLD = hex("#ffd45c");
  const R_MINT = hex("#57e39f");
  const OUT_COL = hex("#14192e");

  function rrSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
    const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
    return Math.hypot(qx, qy) - r + Math.min(Math.max(Math.abs(x - cx) - (hw - r), Math.abs(y - cy) - (hh - r)), 0);
  }
  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
  }

  // 1. 筐体右側面厚み（水色スチール）
  for (let y = 20; y <= 142; y++) {
    for (let x = 96; x <= 126; x++) {
      const d = rrSDF(x - 10, y, 78, 81, 38, 60, 10);
      if (d <= 0) {
        const v = (y - 21) / 120;
        const speck = (hash(x, y) - 0.5) * 0.04;
        setPx(x, y, pick(R_BLUE, 0.24 - v * 0.14 + speck, x, y, 0.45));
      }
    }
  }

  // 2. 水色メインボディ前面
  for (let y = 18; y <= 143; y++) {
    for (let x = 36; x <= 118; x++) {
      const d = rrSDF(x, y, 76, 80, 38, 60, 10);
      if (d > 0) continue;
      const u = (x - 38) / 76, v = (y - 20) / 120;
      const paint = (hash(x, y) - 0.5) * 0.04;
      let t = 0.72 - u * 0.2 - v * 0.22 + paint;
      if (d > -3) t = u + v < 1.0 ? 0.94 : 0.28;
      // 下端の暗いキックベース
      if (y >= 134) {
        setPx(x, y, pick(R_DARK, 0.22 - u * 0.12 + (y === 134 ? 0.12 : 0), x, y, 0.35));
        continue;
      }
      setPx(x, y, pick(R_BLUE, t, x, y, 0.55));
    }
  }

  // 上部キャノピー光バー（状態ランプ）
  for (let y = 26; y <= 31; y++) {
    for (let x = 49; x <= 103; x++) {
      setPx(x, y, y === 26 ? R_DARK[0] : pick(R_SCR, 0.72 - (x - 49) / 110, x, y, 0.3));
    }
  }

  // 3. 中央のステンレスヘアライン前面パネル
  for (let y = 37; y <= 129; y++) {
    for (let x = 44; x <= 108; x++) {
      const brush = (hash(0, y) - 0.5) * 0.09 + (hash(x, y) - 0.5) * 0.03;
      const u = (x - 44) / 64, v = (y - 37) / 92;
      let t = 0.72 - u * 0.18 - v * 0.2 + brush;
      if (x === 44 || y === 37) t = 0.18;
      else if (x === 108 || y === 129) t = 0.92;
      // 決済段差の棚リップ（y=86..89）
      if (y >= 85 && y <= 88) t = y === 85 ? 0.92 : y === 88 ? 0.24 : 0.58;
      setPx(x, y, pick(R_STEEL, t, x, y, 0.55));
    }
  }

  // 4. タッチパネル画面（凹枠＋カラフルな運賃ボタン図形・文字なし）
  const sx0 = 49, sy0 = 42, sx1 = 103, sy1 = 79;
  for (let y = sy0 - 2; y <= sy1 + 2; y++) {
    for (let x = sx0 - 2; x <= sx1 + 2; x++) {
      if (x < sx0 || y < sy0 || x > sx1 || y > sy1) {
        setPx(x, y, y < sy0 || x < sx0 ? R_DARK[0] : R_STEEL[6]);
      } else {
        setPx(x, y, pick(R_SCR, 0.22 + (1 - (y - sy0) / 37) * 0.26, x, y, 0.4));
      }
    }
  }

  // 5. 決済モジュール群（硬貨投入口・紙幣挿入口・ICタッチパッド）
  // コインスロット（左）
  for (let y = 92; y <= 104; y++) {
    for (let x = 49; x <= 62; x++) {
      const r = Math.hypot(x - 55.5, y - 98);
      if (r <= 5.5) setPx(x, y, Math.abs(x - 55.5) < 1.2 && Math.abs(y - 98) < 3.5 ? R_DARK[0] : pick(R_STEEL, 0.65 - (y - 92) * 0.04, x, y, 0.25));
    }
  }
  // 紙幣挿入口（中央・黒スロット）
  for (let y = 94; y <= 101; y++) {
    for (let x = 67; x <= 87; x++) {
      if (y === 94 || x === 67) setPx(x, y, R_DARK[0]);
      else if (y === 101 || x === 87) setPx(x, y, R_STEEL[5]);
      else setPx(x, y, y >= 96 && y <= 98 ? R_DARK[0] : R_DARK[2]);
    }
  }
  // ICリーダーパッド（右・淡い青ライトプレート）
  for (let y = 92; y <= 103; y++) {
    for (let x = 91; x <= 103; x++) {
      if (x === 91 || y === 92 || x === 103 || y === 103) setPx(x, y, R_BLUE[1]);
      else setPx(x, y, pick(R_SCR, 0.45 + (1 - (y - 92) / 11) * 0.25, x, y, 0.25));
    }
  }

  // 6. 下部・切符取り出し口リセス
  const tx0 = 58, ty0 = 109, tx1 = 94, ty1 = 124;
  for (let y = ty0 - 2; y <= ty1 + 2; y++) {
    for (let x = tx0 - 2; x <= tx1 + 2; x++) {
      if (x < tx0 || y < ty0 || x > tx1 || y > ty1) {
        setPx(x, y, y < ty0 || x < tx0 ? R_STEEL[0] : R_STEEL[6]);
      } else {
        setPx(x, y, y < ty0 + 4 ? R_DARK[0] : R_DARK[1]);
      }
    }
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // 画面上のカラフルな選択タイル（文字なし）
  const tiles = [
    { x0: 53, y0: 47, x1: 73, y1: 58, c: R_CORAL },
    { x0: 76, y0: 47, x1: 99, y1: 58, c: R_GOLD },
    { x0: 53, y0: 61, x1: 68, y1: 72, c: R_MINT },
    { x0: 71, y0: 61, x1: 84, y1: 72, c: R_SCR[4] },
    { x0: 87, y0: 61, x1: 99, y1: 72, c: R_SCR[3] }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(sprite);

    // 1. 画面ボタンの点灯＋選択ハイライト巡回
    const activeIdx = Math.floor(f / 10) % tiles.length;
    for (let i = 0; i < tiles.length; i++) {
      const t = tiles[i];
      const isAct = i === activeIdx;
      for (let y = t.y0; y <= t.y1; y++) {
        for (let x = t.x0; x <= t.x1; x++) {
          if (x === t.x0 || y === t.y0 || x === t.x1 || y === t.y1) {
            out[y * N + x] = isAct ? R_SCR[5] : R_SCR[0];
          } else if (y === t.y0 + 1) {
            out[y * N + x] = R_SCR[5];
          } else {
            out[y * N + x] = t.c;
          }
        }
      }
    }
    // 画面下部ステータス細バー
    for (let x = 53; x <= 99; x++) {
      out[75 * N + x] = (x < 53 + Math.round(46 * ((f % 24) / 24))) ? R_SCR[4] : R_SCR[2];
      out[76 * N + x] = R_SCR[1];
    }

    // 斜めに滑る画面光沢
    const band = 32 + f * 2.2;
    for (let y = sy0; y <= sy1; y++) {
      const gx = Math.round(band + (y - sy0) * 0.55);
      for (let w = 0; w < 3; w++) {
        const x = gx + w;
        if (x >= sx0 && x <= sx1 && ((x + y) & 1) === 0 && out[y * N + x] === R_SCR[0]) {
          out[y * N + x] = R_SCR[3];
        }
      }
    }

    // 2. 上部キャノピー青光バーの揺らぎ
    const glowX = 50 + Math.floor(((f % 24) / 24) * 52);
    for (let x = glowX - 8; x <= glowX + 8; x++) {
      if (x >= 50 && x <= 102) {
        out[28 * N + x] = R_SCR[5];
        out[29 * N + x] = R_SCR[4];
      }
    }

    // 3. 紙幣挿入口ガイドの緑LED
    const ledOn = (f % 16) < 10;
    for (let x = 72; x <= 82; x++) {
      out[92 * N + x] = ledOn ? R_MINT : R_DARK[2];
    }

    // 4. 取り出し口からちょこんと顔を出して上下に弾む小さな切符！
    const bob = Math.round(Math.sin(ph * 2) * 3.2);
    const tkTop = 113 - Math.max(0, bob) - (bob < 0 ? Math.round(bob * 0.4) : 0);
    const tkBot = Math.min(130, tkTop + 13);
    for (let y = tkTop; y <= tkBot; y++) {
      for (let x = 66; x <= 86; x++) {
        if (y < ty0 + 1) continue;
        if (x === 66 || x === 86 || y === tkBot) out[y * N + x] = OUT_COL;
        else if (y === tkTop) out[y * N + x] = R_TICKET[3];
        else if (y === tkTop + 4 || y === tkTop + 5) out[y * N + x] = R_BLUE[3]; // 切符の飾り帯
        else out[y * N + x] = pick(R_TICKET, 0.85 - (y - tkTop) * 0.03 - (x - 66) * 0.01, x, y, 0.35);
      }
    }

    // 切符がぴょんと上がった時のきらめき十字
    if (bob >= 2) {
      const sx = 86, sy = tkTop + 1;
      const sp = bob >= 3 ? 3 : 2;
      for (let k = -sp; k <= sp; k++) {
        out[sy * N + (sx + k)] = R_TICKET[3];
        out[(sy + k) * N + sx] = R_TICKET[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_ticket_machine_hi;
},
function(){
const street_park_bench_hi = (() => {
  // 公園のベンチ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const woodMask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_WOOD = R(["#3b1c0e", "#592b14", "#7a3f1a", "#9e5924", "#be762e", "#d99640", "#edb65c", "#fbd286"]);
  const R_WOOD_SHADE = R(["#341a0d", "#4c2712", "#69381a", "#854b23", "#a26230"]);
  const R_IRON = R(["#0e111a", "#191f2e", "#263045", "#384663", "#506185", "#7284ab"]);
  const R_BRASS = R(["#6e4c14", "#b58220", "#ebbc42", "#fff0a8"]);
  const OUT_COL = hex("#180f12");

  function setPx(x, y, c, isWood) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
    woodMask[i] = isWood ? 1 : 0;
  }
  function ironTube(pts, rad) {
    for (let i = 0; i < pts.length - 1; i++) {
      const x0 = pts[i][0], y0 = pts[i][1], x1 = pts[i + 1][0], y1 = pts[i + 1][1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad * rad) continue;
            const nx = dx / rad, ny = dy / rad, nz = Math.sqrt(1 - d2 / (rad * rad));
            const lit = clamp(0.16 + 0.8 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz), 0, 1);
            setPx(Math.round(px + dx), Math.round(py + dy), pick(R_IRON, lit, Math.round(px + dx), Math.round(py + dy), 0.45), false);
          }
        }
      }
    }
  }
  function drawPlank(x0, x1, y0, y1, depth, seed, baseLight) {
    for (let y = y0; y <= y1 + depth; y++) {
      for (let x = x0; x <= x1; x++) {
        const isFrontEdge = y > y1;
        // 温かな年輪・木目テクスチャ
        const warp = smoothNoise(x * 0.06 + seed, y * 0.25) * 4.2;
        const grain = Math.sin((y * 0.95 + warp) * 1.35) * 0.11 + (smoothNoise(x * 0.25, y * 0.8 + seed) - 0.5) * 0.16;
        // 時々小さな節（木目の渦）
        const kx = (x - (x0 + (seed * 37 % 82) + 12));
        const ky = (y - (y0 + 5));
        const knot = Math.exp(-(kx * kx / 24 + ky * ky / 10)) * 0.26;
        const u = (x - x0) / (x1 - x0);
        let t = baseLight - u * 0.14 + grain - knot;
        if (isFrontEdge) t = 0.22 + (1 - (y - y1) / depth) * 0.12 + grain * 0.6;
        else if (y === y0) t += 0.24; // 天面エッジの陽当たりハイライト
        else if (y === y1) t -= 0.18;
        // 左端・右端のわずかな丸み影
        if (x <= x0 + 2) t -= 0.12;
        if (x >= x1 - 2) t -= 0.18;
        setPx(x, y, pick(R_WOOD, t, x, y, 0.55), !isFrontEdge);
      }
    }
    // 左右両側の真鍮ボルト頭（2個ずつ）
    for (const bx of [x0 + 14, x1 - 14]) {
      const by = Math.round((y0 + y1) * 0.5);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4) {
            setPx(bx + dx, by + dy, pick(R_BRASS, 0.72 - dx * 0.14 - dy * 0.14, bx + dx, by + dy, 0.25), false);
          }
        }
      }
    }
  }

  // 1. 背面支柱（奥の鉄フレーム）
  ironTube([[36, 46], [34, 96]], 4.0);
  ironTube([[128, 46], [130, 96]], 4.0);
  // 下側Xクロス補強バー（奥行き演出）
  ironTube([[34, 114], [130, 114]], 2.8);

  // 2. 背もたれ木板3枚（少し奥へ下がり陽当たり豊か）
  drawPlank(23, 141, 44, 57, 3, 1.3, 0.74);
  drawPlank(23, 141, 63, 76, 3, 4.7, 0.68);
  drawPlank(23, 141, 82, 94, 3, 8.2, 0.58);

  // 3. 座面木板2枚（手前に張り出す厚板・上段の方が奥で暗め、手前が立体！）
  drawPlank(20, 144, 99, 108, 4, 12.1, 0.64);
  drawPlank(18, 146, 112, 121, 5, 16.4, 0.72);

  function ironSpline(ctrl, rad) {
    const pts = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i];
      const p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < 10; s++) {
        const t = s / 10, t2 = t * t, t3 = t2 * t;
        pts.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    pts.push(ctrl[ctrl.length - 1]);
    ironTube(pts, rad);
  }

  // 4. 両端の鋳鉄S字スクロール肘掛け＆前脚・後脚（滑らかなスプライン曲線）
  for (const side of [-1, 1]) {
    const ox = side < 0 ? 27 : 137;
    // 肘掛けメインアーチ〜前脚
    ironSpline([[ox, 74], [ox - side * 5, 77], [ox - side * 5, 92], [ox - side * 2, 114], [ox - side * 4, 136]], 3.8);
    // 肘掛け上端の優雅な巻き込みカール
    ironSpline([[ox - side * 4, 78], [ox - side * 9, 82], [ox - side * 8, 89], [ox - side * 4, 91]], 2.6);
    // 下側の飾りSスクロール
    ironSpline([[ox - side * 3, 98], [ox - side * 9, 106], [ox - side * 6, 119], [ox - side * 11, 130]], 2.3);
    // 後脚（奥に踏ん張る脚）
    ironSpline([[ox + side * 3, 110], [ox + side * 5, 123], [ox + side * 6, 134]], 3.3);
    // 鋳鉄の脚先パッド（接地の安定感）
    ironTube([[ox - side * 8, 137], [ox + side * 1, 137]], 3.0);
    ironTube([[ox + side * 4, 135], [ox + side * 9, 135]], 2.6);
    // 肘掛け金属リベット
    setPx(ox - side * 3, 77, R_BRASS[2], false);
    setPx(ox - side * 3, 125, R_BRASS[1], false);
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 130 && occ[i - N] && !occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // 葉影を落とすための暗い木目マップ（事前計算で高速！）
  const shadedWood = new Uint32Array(N * N);
  for (let y = 40; y <= 125; y++) {
    for (let x = 16; x <= 148; x++) {
      const i = y * N + x;
      if (!woodMask[i]) continue;
      const c = base[i];
      const idx = R_WOOD.indexOf(c);
      if (idx >= 0) {
        shadedWood[i] = R_WOOD_SHADE[Math.max(0, Math.min(R_WOOD_SHADE.length - 1, idx - 1))];
      } else {
        shadedWood[i] = c;
      }
    }
  }

  // 木漏れ日用の葉影楕円群
  const leaves = [
    { cx: 52, cy: 62, rx: 16, ry: 10, phase: 0.0, amp: 5 },
    { cx: 88, cy: 76, rx: 19, ry: 11, phase: 1.8, amp: 6 },
    { cx: 120, cy: 68, rx: 15, ry: 12, phase: 3.1, amp: 4 },
    { cx: 66, cy: 108, rx: 21, ry: 10, phase: 2.3, amp: 6 },
    { cx: 106, cy: 115, rx: 17, ry: 9, phase: 4.5, amp: 5 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(sprite);

    // 1. ゆらゆら揺れる木漏れ日の葉影（ディザー境界で柔らかく落とす）
    for (let l = 0; l < leaves.length; l++) {
      const lv = leaves[l];
      const ox = Math.sin(ph + lv.phase) * lv.amp;
      const oy = Math.cos(ph * 2 + lv.phase) * 2.5;
      const lx = lv.cx + ox, ly = lv.cy + oy;
      for (let y = Math.floor(ly - lv.ry); y <= Math.ceil(ly + lv.ry); y++) {
        if (y < 42 || y > 123) continue;
        for (let x = Math.floor(lx - lv.rx); x <= Math.ceil(lx + lv.rx); x++) {
          if (x < 18 || x > 146) continue;
          const i = y * N + x;
          if (!woodMask[i]) continue;
          const d = Math.hypot((x - lx) / lv.rx, (y - ly) / lv.ry);
          if (d < 0.72) {
            out[i] = shadedWood[i];
          } else if (d < 1.0 && B4[(y & 3) * 4 + (x & 3)] < (1 - d) * 48) {
            out[i] = shadedWood[i];
          }
        }
      }
    }

    // 2. 隙間から差す温かい木漏れ日のキラ点（金色の陽だまり）
    const spots = [
      [42, 48, 0.2], [75, 50, 1.4], [105, 65, 2.7], [54, 102, 3.6], [96, 114, 0.9]
    ];
    for (const [sx, sy, p0] of spots) {
      const cx = Math.round(sx + Math.sin(ph + p0) * 5);
      const cy = Math.round(sy + Math.cos(ph * 2 + p0) * 1.5);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const i = (cy + dy) * N + (cx + dx);
          if (woodMask[i] && Math.abs(dx) + Math.abs(dy) <= 2) {
            out[i] = (dx === 0 && dy === 0) ? R_WOOD[7] : R_WOOD[6];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_park_bench_hi;
},
function(){
const street_clock_pillar_hi = (() => {
  // 公園の時計柱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_GREEN = R(["#0e241d", "#183d30", "#225744", "#32755b", "#499674", "#6eb893", "#a2dbbc"]);
  const R_BRASS = R(["#593c10", "#8c6118", "#bf8d28", "#e8bd4c", "#ffe28a", "#fff6cc"]);
  const R_DIAL = R(["#a69d88", "#ccc3ad", "#e6dfcc", "#f5f0e1", "#fffdf5"]);
  const R_HAND = R(["#181521", "#312d42", "#55506e"]);
  const R_RED = hex("#d93636");
  const OUT_COL = hex("#101f19");

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
  }
  function tube(pts, rad, ramp) {
    for (let i = 0; i < pts.length - 1; i++) {
      const x0 = pts[i][0], y0 = pts[i][1], x1 = pts[i + 1][0], y1 = pts[i + 1][1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad * rad) continue;
            const nx = dx / rad, ny = dy / rad, nz = Math.sqrt(1 - d2 / (rad * rad));
            const lit = clamp(0.18 + 0.8 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz), 0, 1);
            setPx(Math.round(px + dx), Math.round(py + dy), pick(ramp, lit, Math.round(px + dx), Math.round(py + dy), 0.45));
          }
        }
      }
    }
  }

  const cx = 82;

  // 1. 装飾ベース台座（段付き鋳鉄グリーン・幅広安定感）
  const baseProfile = [
    { y0: 138, y1: 146, hw0: 31, hw1: 33 },
    { y0: 129, y1: 138, hw0: 21, hw1: 30 },
    { y0: 122, y1: 129, hw0: 19, hw1: 23 },
    { y0: 109, y1: 122, hw0: 12, hw1: 18 },
    { y0: 104, y1: 109, hw0: 16, hw1: 16 },
    { y0: 84, y1: 104, hw0: 10, hw1: 13 }
  ];
  for (const s of baseProfile) {
    for (let y = s.y0; y <= s.y1; y++) {
      const v = (y - s.y0) / Math.max(1, s.y1 - s.y0);
      const hw = s.hw0 + (s.hw1 - s.hw0) * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        const speck = (hash(x, y) - 0.5) * 0.07;
        // 縦溝（フルーティング）凹凸テクスチャ
        const flute = (s.y0 < 125 && Math.abs(u) < 0.85) ? Math.sin(u * Math.PI * 5) * 0.1 : 0;
        let t = 0.22 + 0.62 * Math.max(0, Math.cos((u + 0.36) * 1.45)) + flute + speck;
        if (y === s.y0) t += 0.22;
        if (y === s.y1) t -= 0.22;
        // 台座縁に真鍮の細飾りリング
        if (y === 123 || y === 105) {
          setPx(x, y, pick(R_BRASS, t + 0.1, x, y, 0.3));
        } else {
          setPx(x, y, pick(R_GREEN, t, x, y, 0.55));
        }
      }
    }
  }

  // 2. 時計を支える左右の飾りアイアンスクロール（滑らかな曲線鍛鉄）
  for (const side of [-1, 1]) {
    const s1 = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const a = Math.PI * 0.65 - t * Math.PI * 0.9;
      s1.push([cx + side * (16 + Math.cos(a) * 16 + t * 8), 87 - Math.sin(a) * 8 - t * 6]);
    }
    tube(s1, 2.8, R_GREEN);
    tube([[cx + side * 32, 77], [cx + side * 38, 72], [cx + side * 34, 65]], 2.1, R_GREEN);
    setPx(cx + side * 35, 76, R_BRASS[3]);
    setPx(cx + side * 36, 76, R_BRASS[2]);
  }

  // 3. 頭頂部のクラシカルな尖塔飾りフィニアル
  tube([[cx, 25], [cx, 17]], 3.8, R_GREEN);
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    if (dx * dx + dy * dy <= 16) {
      const nu = dx / 4, nv = dy / 4, nz = Math.sqrt(Math.max(0, 1 - nu * nu - nv * nv));
      setPx(cx + dx, 18 + dy, pick(R_BRASS, 0.2 + 0.8 * Math.max(0, -0.4 * nu - 0.5 * nv + 0.7 * nz), cx + dx, 18 + dy, 0.3));
    }
  }

  // 4. 大きな円形時計ハウジング（深緑外枠＋アンティーク真鍮ベゼル）
  const cy = 58;
  for (let y = cy - 35; y <= cy + 35; y++) {
    for (let x = cx - 35; x <= cx + 35; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 33) continue;
      const nx = dx / 33, ny = dy / 33;
      const lit = clamp(0.24 + 0.72 * Math.max(0, -0.46 * nx - 0.52 * ny + 0.68), 0, 1);

      if (r > 27.5) {
        // 深緑鋳鉄の丸フレーム
        const speck = (hash(x, y) - 0.5) * 0.06;
        setPx(x, y, pick(R_GREEN, lit + (r > 31 ? -0.18 : 0.12) + speck, x, y, 0.5));
      } else if (r > 24) {
        // 真鍮の装飾ベゼルリング
        setPx(x, y, pick(R_BRASS, lit + 0.06, x, y, 0.4));
      } else {
        // クリームアイボリーの文字盤（中央に向かってふんわり明るく）
        const dRatio = r / 24;
        let t = 0.86 - dRatio * 0.22 - (nx * 0.1 + ny * 0.16);
        if (r > 22) t -= 0.16; // ベゼル内側の落ち影
        setPx(x, y, pick(R_DIAL, t, x, y, 0.45));
      }
    }
  }
  // 文字盤の12時間インデックス目盛り（数字なし・上品なクラシック棒）
  for (let h = 0; h < 12; h++) {
    const a = h * Math.PI / 6 - Math.PI / 2;
    const isCard = (h % 3) === 0;
    const r0 = isCard ? 15.5 : 18;
    const r1 = 21.5;
    for (let s = 0; s <= 12; s++) {
      const rr = r0 + (r1 - r0) * (s / 12);
      const tx = Math.round(cx + Math.cos(a) * rr);
      const ty = Math.round(cy + Math.sin(a) * rr);
      setPx(tx, ty, R_HAND[0]);
      if (isCard) {
        setPx(tx + Math.round(-Math.sin(a)), ty + Math.round(Math.cos(a)), R_HAND[1]);
      }
    }
  }
  // ベゼル周りの小さな金鋲
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4;
    setPx(Math.round(cx + Math.cos(a) * 30), Math.round(cy + Math.sin(a) * 30), R_BRASS[4]);
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 140 && occ[i - N] && !occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  function drawHand(ang, len, thick, col) {
    const steps = Math.ceil(len * 2);
    for (let s = -Math.ceil(len * 0.14); s <= steps; s++) {
      const r = s / 2;
      const hx = Math.round(cx + Math.cos(ang) * r);
      const hy = Math.round(cy + Math.sin(ang) * r);
      if (thick <= 1) {
        out[hy * N + hx] = col;
      } else {
        for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) {
          out[(hy + dy) * N + (hx + dx)] = col;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(sprite);

    // 1. カチコチ刻む秒針（12ステップで1周するクラシカルな動き）
    const tickStep = Math.floor(f / 4);
    const bounce = (f % 4 === 0) ? 0.05 : 0;
    const secAng = -Math.PI / 2 + (tickStep / 12) * Math.PI * 2 + bounce;
    const minAng = -Math.PI / 2 + Math.PI * 0.18 + (f / 48) * (Math.PI / 6);
    const hrAng = -Math.PI / 2 + Math.PI * 1.65;

    // 2. 文字盤を斜めに滑る明るいガラス光沢
    const band = -30 + (f / 48) * 68;
    for (let y = cy - 23; y <= cy + 23; y++) {
      for (let x = cx - 23; x <= cx + 23; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > 23 * 23) continue;
        const diag = dx * 0.72 + dy * 0.69 - band;
        if (Math.abs(diag) < 3.6 && ((x + y) & 1) === 0) {
          out[y * N + x] = R_DIAL[4];
        }
      }
    }

    // 3. 時針・分針・秒針と中央金ピン
    drawHand(hrAng, 11.5, 2, R_HAND[0]);
    drawHand(minAng, 17.5, 2, R_HAND[0]);
    drawHand(secAng, 19.5, 1, R_RED);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) out[(cy + dy) * N + (cx + dx)] = (dx <= 0 && dy <= 0) ? R_BRASS[5] : R_BRASS[2];
    }

    // 4. 時計縁と頭頂フィニアルの小さなきらめき星
    const tw = f % 24;
    if (tw < 7) {
      const sp = [0, 1, 3, 4, 3, 1, 0][tw];
      const sx = cx - 18, sy = cy - 18;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_BRASS[5] : R_BRASS[3];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }
    const tw2 = (f + 12) % 24;
    if (tw2 < 6) {
      const sp = [0, 1, 2, 2, 1, 0][tw2];
      const sx = cx + 2, sy = 16;
      for (let k = -sp; k <= sp; k++) {
        out[sy * N + (sx + k)] = R_BRASS[5];
        out[(sy + k) * N + sx] = R_BRASS[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_clock_pillar_hi;
},
function(){
const street_crosswalk_sign_hi = (() => {
  // 横断歩道標識　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const plateMask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_BLUE = R(["#0b265c", "#123c87", "#1a57b5", "#2974d9", "#4c96ed", "#87c2ff", "#d4ecff"]);
  const R_WHITE = R(["#7a88a3", "#a2b0c9", "#c7d2e6", "#e4ebf5", "#f5f8fc", "#ffffff"]);
  const R_POLE = R(["#566278", "#75829c", "#97a5bd", "#bcc8db", "#dee6f2", "#f5f8fc"]);
  const OUT_COL = hex("#121a33");

  function setPx(x, y, c, isPlate) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
    if (isPlate) plateMask[i] = 1;
  }

  // 1. 白い塗装スチール支柱（下端〜プレート裏面）
  for (let y = 104; y <= 148; y++) {
    for (let x = 74; x <= 90; x++) {
      const u = (x - 82) / 8;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      let lit = 0.22 + 0.62 * Math.cos((u + 0.4) * 1.42) + 0.16 * nz + (hash(x, y) - 0.5) * 0.04;
      if (y < 114) lit -= 0.25; // 標識プレート下の落ち影
      setPx(x, y, pick(R_POLE, lit, x, y, 0.45), false);
    }
  }
  // 支柱の根本固定フランジキャップ
  for (let y = 142; y <= 148; y++) {
    for (let x = 67; x <= 97; x++) {
      const u = (x - 82) / 15;
      let t = 0.34 + 0.48 * Math.cos((u + 0.35) * 1.35) + (y === 142 ? 0.16 : y === 148 ? -0.18 : 0);
      setPx(x, y, pick(R_POLE, t, x, y, 0.4), false);
    }
  }

  // 2. 五角形プレートの内外判定関数（日本の横断歩道標識形状）
  const pentOuter = [[82, 16], [134, 57], [134, 114], [30, 114], [30, 57]];
  function inPoly(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if ((ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay)) c = !c;
    }
    return c;
  }
  function distToEdges(pts, x, y) {
    let md = 999;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
      md = Math.min(md, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
    }
    return md;
  }

  // プレートのわずかな右・下厚みエッジ（立体金属感）
  for (let y = 16; y <= 119; y++) {
    for (let x = 30; x <= 140; x++) {
      if (inPoly(pentOuter, x - 4, y - 4) && !inPoly(pentOuter, x, y)) {
        setPx(x, y, pick(R_POLE, 0.16 + (1 - (y - 16) / 103) * 0.18, x, y, 0.3), false);
      }
    }
  }

  // プレート表面（白い外枠＋深いコバルト再帰反射ブルー）
  for (let y = 14; y <= 116; y++) {
    for (let x = 28; x <= 136; x++) {
      if (!inPoly(pentOuter, x, y)) continue;
      const edgeD = distToEdges(pentOuter, x, y);
      const u = (x - 30) / 104, v = (y - 16) / 98;
      // 再帰反射シートの微細プリズム粒子テクスチャ
      const prism = ((hash(x, y) - 0.5) * 0.08) + (((x + y) % 4 === 0) ? 0.04 : -0.02);

      if (edgeD < 7.2) {
        // 白い反射フチ枠
        let t = 0.88 - u * 0.18 - v * 0.16 + prism * 0.5;
        if (edgeD < 1.8) t += u + v < 1.0 ? 0.15 : -0.22;
        if (edgeD > 6.2) t -= 0.14;
        setPx(x, y, pick(R_WHITE, t, x, y, 0.45), true);
      } else {
        // 深い青の背景プレート
        let t = 0.62 - u * 0.24 - v * 0.22 + prism;
        setPx(x, y, pick(R_BLUE, t, x, y, 0.6), true);
      }
    }
  }

  // 3. 中央の白い歩行者ピクトグラムと横断歩道の縞（文字なし）
  function fillShape(fn) {
    for (let y = 26; y <= 106; y++) {
      for (let x = 38; x <= 126; x++) {
        if (fn(x, y)) {
          const u = (x - 38) / 88, v = (y - 26) / 80;
          setPx(x, y, pick(R_WHITE, 0.94 - u * 0.12 - v * 0.1, x, y, 0.3), true);
        }
      }
    }
  }
  function segDist(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
    return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
  }
  fillShape((x, y) => {
    // 歩行者の頭
    if (Math.hypot(x - 82, y - 41) <= 7.0) return true;
    // 胴体（わずかに前傾）
    if (segDist(x, y, 81, 52, 82, 71) <= 5.4) return true;
    // 両腕（前後に歩く姿）
    if (segDist(x, y, 80, 54, 65, 68) <= 3.6) return true;
    if (segDist(x, y, 83, 54, 98, 65) <= 3.6) return true;
    // 両脚（大きく踏み出す歩幅）
    if (segDist(x, y, 80, 71, 66, 94) <= 4.3) return true;
    if (segDist(x, y, 83, 71, 98, 93) <= 4.3) return true;
    // 下部の白い横断歩道ゼブラ帯（遠近台形3本）
    if (y >= 95 && y <= 102) {
      if (x >= 46 && x <= 60) return true;
      if (x >= 73 && x <= 91) return true;
      if (x >= 104 && x <= 118) return true;
    }
    return false;
  });

  // 上部にさりげない取付ボルト丸
  for (const by of [31, 98]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(82 + dx, by + dy, dy < 0 ? R_WHITE[5] : R_POLE[2], true);
    }
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // プレートのブルー/ホワイトのハイライト遷移マップ
  const sheenBlue = new Map();
  for (let i = 0; i < R_BLUE.length; i++) sheenBlue.set(R_BLUE[i], R_BLUE[Math.min(R_BLUE.length - 1, i + 2)]);
  const sheenWhite = new Map();
  for (let i = 0; i < R_WHITE.length; i++) sheenWhite.set(R_WHITE[i], R_WHITE[Math.min(R_WHITE.length - 1, i + 2)]);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.set(sprite);

    // 1. プレート表面を斜めに走る明るい再帰反射光沢リボン
    const band = -40 + (f / 36) * 210;
    for (let y = 16; y <= 114; y++) {
      for (let x = 30; x <= 134; x++) {
        const i = y * N + x;
        if (!plateMask[i]) continue;
        const diag = (x - 30) * 0.8 + (y - 16) * 0.65 - band;
        if (Math.abs(diag) < 11) {
          const core = Math.abs(diag) < 4;
          const c = sprite[i];
          if (core) {
            out[i] = sheenBlue.get(c) || sheenWhite.get(c) || R_WHITE[5];
          } else if (((x + y) & 1) === 0) {
            out[i] = sheenBlue.get(c) || sheenWhite.get(c) || c;
          }
        }
      }
    }

    // 2. 光沢が通り抜けた瞬間に上部エッジで光る十字スター
    if (f >= 7 && f <= 16) {
      const sp = [0, 2, 4, 6, 7, 6, 4, 3, 1, 0][f - 7];
      const sx = 82, sy = 22;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 3 ? R_WHITE[5] : R_BLUE[5];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }
    // 3. 右下角の追いかけきらめき
    if (f >= 23 && f <= 30) {
      const sp = [0, 1, 3, 4, 3, 2, 1, 0][f - 23];
      const sx = 124, sy = 96;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_WHITE[5] : R_BLUE[5];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_crosswalk_sign_hi;
},
function(){
const street_road_cone_hi = (() => {
  // 赤いカラーコーン　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const bandMask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_RED = R(["#470b14", "#70111a", "#a11a20", "#cf2828", "#ec4434", "#fa6e52", "#ffa488", "#ffd4c2"]);
  const R_BAND = R(["#6e7894", "#9aa4bd", "#c2cae0", "#e2e8f5", "#f5f8fc", "#ffffff"]);
  const R_BASE = R(["#380910", "#5c0f18", "#87171f", "#b32426", "#d93d32", "#f5684e"]);
  const OUT_COL = hex("#260a10");

  function setPx(x, y, c, isBand) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
    bandMask[i] = isBand || 0;
  }

  const cx = 82;

  // 1. 重量感のある赤い四角いベース台座（奥行き遠近・丸角）
  for (let y = 108; y <= 145; y++) {
    const v = (y - 108) / 37;
    // 上面は台形パース (半幅 39 -> 54)
    const isTop = y <= 135;
    const tY = clamp((y - 108) / 27, 0, 1);
    const halfW = isTop ? (36 + tY * 21) : 57;
    // 下側面が少し丸くすぼまる
    const edgeRound = y > 140 ? (y - 140) * 1.4 : 0;
    for (let x = Math.round(cx - halfW + edgeRound); x <= Math.round(cx + halfW - edgeRound); x++) {
      const u = (x - cx) / halfW;
      const speck = (hash(x, y) - 0.5) * 0.06;
      let t;
      if (isTop) {
        t = 0.72 - u * 0.24 - tY * 0.16 + speck;
        // コーン本体の落とし影
        if (Math.hypot(u * 1.15, (tY - 0.42) * 1.8) < 0.78 && y > 116) t -= 0.26;
        if (y === 135) t += 0.14;
      } else {
        // 台座フロント厚みエッジ
        t = 0.32 - (y - 135) / 10 * 0.22 - u * 0.12 + speck;
      }
      setPx(x, y, pick(R_BASE, t, x, y, 0.5), 0);
    }
  }

  // 2. コーン裾の丸いフレアスカート（三角錐→ベースへの滑らかな接続）
  for (let y = 113; y <= 128; y++) {
    const v = (y - 113) / 15;
    const halfW = 32 + v * 7;
    for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
      const u = (x - cx) / halfW;
      const d2 = u * u + ((y - 120) / 8) ** 2;
      if (d2 > 1.0 && y > 120) continue;
      let t = 0.22 + 0.64 * Math.max(0, Math.cos((u + 0.42) * 1.42));
      if (y > 124) t -= 0.14;
      setPx(x, y, pick(R_RED, t, x, y, 0.5), 0);
    }
  }

  // 3. 三角錐コーン本体（2本の曲面再帰反射ホワイト帯つき！）
  const yTop = 18, yBot = 123;
  for (let y = yTop; y <= yBot; y++) {
    const v = (y - yTop) / (yBot - yTop); // 0=先端, 1=裾
    const halfW = 8.5 + v * 28;
    // 先端キャップは少し丸める
    const capRound = y < 23 ? (1 - Math.sqrt(Math.max(0, 1 - ((23 - y) / 5) ** 2))) * 2.5 : 0;
    const w = halfW - capRound;
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
      const u = (x - cx) / Math.max(1, w);
      // 曲面を沿う帯カーブ（下が少し丸く垂れるパース曲線）
      const curveV = v - (1 - u * u) * 0.042 * (0.4 + v);
      const isBand1 = curveV >= 0.24 && curveV <= 0.40;
      const isBand2 = curveV >= 0.54 && curveV <= 0.72;

      const speck = (hash(x, y) - 0.5) * 0.055;
      // 艶のあるプラスチック円錐の光の当たり方（左寄りハイライト帯）
      let cyl = 0.18 + 0.68 * Math.max(0, Math.cos((u + 0.42) * 1.45));
      if (u > -0.58 && u < -0.24) cyl += 0.18;
      if (u > 0.66) cyl += 0.08;
      if (y <= 21) cyl += 0.14;

      if (isBand1 || isBand2) {
        // ハニカム風再帰反射微細テクスチャ
        const hexTex = (((x + y) % 3 === 0) && ((x - y) % 3 === 0)) ? -0.1 : 0.04;
        setPx(x, y, pick(R_BAND, cyl + hexTex, x, y, 0.55), isBand1 ? 1 : 2);
      } else {
        setPx(x, y, pick(R_RED, cyl + speck, x, y, 0.55), 0);
      }
    }
  }
  // 頂上のくぼみリング（コーンの丸い上口）
  for (let y = 17; y <= 21; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const u = (x - cx) / 6, v = (y - 19) / 2.2;
      if (u * u + v * v <= 1) setPx(x, y, y < 19 ? R_RED[6] : R_RED[3], 0);
    }
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 138 && occ[i - N] && !occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.set(sprite);

    // 1. 2本の白い反射帯を斜めにきらりと走るフラッシュ光沢
    const prog1 = (f / 36);
    const xBeam1 = 42 + prog1 * 88;
    const xBeam2 = 34 + ((f + 10) % 36) / 36 * 102;
    for (let y = 38; y <= 108; y++) {
      for (let x = 45; x <= 120; x++) {
        const i = y * N + x;
        const bm = bandMask[i];
        if (!bm) continue;
        const beamX = bm === 1 ? xBeam1 : xBeam2;
        const dist = Math.abs((x + (y - 60) * 0.4) - beamX);
        if (dist < 4.5) {
          out[i] = R_BAND[5];
        } else if (dist < 8 && ((x + y) & 1) === 0) {
          out[i] = R_BAND[4];
        }
      }
    }

    // 2. 上の反射帯できらりと瞬く星スパークル
    if (f >= 6 && f <= 16) {
      const sp = [0, 2, 4, 6, 7, 6, 4, 3, 2, 1, 0][f - 6];
      const sx = 74, sy = 56;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 3 ? R_BAND[5] : R_BAND[4];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    // 3. 下の反射帯できらりと瞬く星スパークル（時間差）
    if (f >= 20 && f <= 30) {
      const sp = [0, 2, 4, 5, 6, 5, 4, 2, 1, 0, 0][f - 20];
      const sx = 69, sy = 90;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_BAND[5] : R_BAND[4];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_road_cone_hi;
},
function(){
const deco_party_balloon_hi = (() => {
  // 風船の束　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_BLUE = R(["#0e3778", "#1657b0", "#227ee0", "#47a8fa", "#80ceff", "#bfebff", "#ffffff"]);
  const R_YEL = R(["#7a450b", "#b86e14", "#e69a1c", "#ffc42e", "#ffdf66", "#fff1a8", "#ffffff"]);
  const R_RED = R(["#5e1120", "#911a2c", "#c92737", "#eb4247", "#ff706b", "#ffa8a1", "#ffffff"]);
  const R_STR = R(["#7c849c", "#adb5cc", "#d8deed", "#f5f7fc", "#ffffff"]);
  const OUT_COL = hex("#1f1428");

  // 風船1個をティアドロップ（洋梨球体）としてプリベイクし高速転送＋回転なし高精細！
  function bakeBalloon(rx, ry, tilt, ramp) {
    const pad = 8;
    const w = rx * 2 + pad * 2, h = ry * 2 + 16 + pad * 2;
    const cx = Math.floor(w / 2), cy = ry + pad;
    const buf = new Uint32Array(w * h);
    const mask = new Uint8Array(w * h);
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ct + dy * st) / rx;
        const vRaw = (-dx * st + dy * ct) / ry;
        // 風船らしいティアドロップ形状（下がやや細まる）
        const taper = vRaw > 0 ? 1.0 - vRaw * 0.24 : 1.0 + Math.abs(vRaw) * 0.06;
        const nu = u / Math.max(0.25, taper);
        const d2 = nu * nu + vRaw * vRaw;

        // 結び目（ノット三角）
        const knotU = u / 0.22;
        const knotV = (vRaw - 0.96) / 0.22;
        const inKnot = knotV >= 0 && knotV <= 1 && Math.abs(knotU) <= 0.35 + knotV * 0.72;

        if (d2 <= 1.0) {
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          // 左上からの艶ライト＋右下からの透過バウンス光！
          const nx = nu * ct - vRaw * st;
          const ny = nu * st + vRaw * ct;
          let lit = 0.22 + 0.78 * Math.max(0, -0.45 * nx - 0.56 * ny + 0.69 * nz);
          // ゴムの半透明な底側リムグロウ
          if (ny > 0.38 && d2 > 0.55) lit += 0.14;
          // ぱきっとした湾曲窓ハイライト
          const hlDist = Math.hypot((nu + 0.42) * 1.15, (vRaw + 0.38) * 0.85);
          let col = pick(ramp, lit, x, y, 0.55);
          if (hlDist < 0.26) col = ramp[6];
          else if (hlDist < 0.35) col = ramp[5];
          // 脇の小ハイライト点
          if (Math.hypot(nu + 0.36, vRaw - 0.14) < 0.11) col = ramp[5];

          buf[y * w + x] = col;
          mask[y * w + x] = 1;
        } else if (inKnot) {
          buf[y * w + x] = pick(ramp, 0.35 - knotU * 0.2, x, y, 0.25);
          mask[y * w + x] = 1;
        }
      }
    }

    // アウトライン付きで返す
    const outBuf = new Uint32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (mask[i]) outBuf[i] = buf[i];
        else if (mask[i - 1] || mask[i + 1] || mask[i - w] || mask[i + w]) outBuf[i] = OUT_COL;
      }
    }
    return { w, h, buf: outBuf, knotX: Math.round(cx + Math.sin(tilt) * (ry + 5)), knotY: Math.round(cy + Math.cos(tilt) * (ry + 5)) };
  }

  const bBlue = bakeBalloon(23, 27, -0.22, R_BLUE);
  const bYel = bakeBalloon(23, 27, 0.24, R_YEL);
  const bRed = bakeBalloon(26, 31, -0.02, R_RED);

  function stamp(spr, cx, cy) {
    const x0 = Math.round(cx - spr.w / 2);
    const y0 = Math.round(cy - spr.h / 2 + 4);
    for (let j = 0; j < spr.h; j++) {
      const ty = y0 + j;
      if (ty < 8 || ty >= N - 8) continue;
      for (let i = 0; i < spr.w; i++) {
        const c = spr.buf[j * spr.w + i];
        if (!c) continue;
        const tx = x0 + i;
        if (tx < 8 || tx >= N - 8) continue;
        out[ty * N + tx] = c;
      }
    }
    return [x0 + spr.knotX, y0 + spr.knotY];
  }

  // ベジェ曲線リボン紐（縁取り付きでくっきり白く）
  function drawString(x0, y0, cx1, cy1, x1, y1, colCore, colEdge) {
    const steps = 42;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, mt = 1 - t;
      const x = Math.round(mt * mt * x0 + 2 * mt * t * cx1 + t * t * x1);
      const y = Math.round(mt * mt * y0 + 2 * mt * t * cy1 + t * t * y1);
      if (x < 10 || y < 10 || x >= N - 10 || y >= N - 10) continue;
      out[y * N + x] = colCore;
      out[y * N + x + 1] = colEdge;
      if (occ[y * N + x - 1] === 0) out[y * N + x - 1] = OUT_COL;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.fill(0);

    // 3つの風船がそれぞれゆったりと別位相で浮かび揺れる
    const bx = 50 + Math.sin(ph) * 3.5;
    const by = 64 + Math.cos(ph * 2) * 3.5;
    const yx = 114 + Math.cos(ph + 0.6) * 3.5;
    const yy = 66 + Math.sin(ph * 2 + 0.8) * 3.5;
    const rx = 82 + Math.sin(ph + 1.4) * 3.0;
    const ry = 54 + Math.sin(ph * 2 + 0.3) * 4.0;

    // 結び目の収束点（手元リボン）
    const tieX = 82 + Math.sin(ph - 0.5) * 2.5;
    const tieY = 128 + Math.sin(ph * 2 - 0.4) * 1.5;

    // 1. 先に白い紐を描く（風船の下側から滑らかに束へ）
    occ.fill(0);
    const kBlueX = Math.round(bx + 7), kBlueY = Math.round(by + 30);
    const kYelX = Math.round(yx - 7), kYelY = Math.round(yy + 30);
    const kRedX = Math.round(rx), kRedY = Math.round(ry + 35);

    drawString(kBlueX, kBlueY, 64 + Math.sin(ph) * 4, 106, tieX, tieY, R_STR[4], R_STR[2]);
    drawString(kYelX, kYelY, 98 + Math.cos(ph) * 4, 108, tieX, tieY, R_STR[4], R_STR[2]);
    drawString(kRedX, kRedY, 80 - Math.sin(ph) * 3, 105, tieX, tieY, R_STR[4], R_STR[2]);

    // 束から下に垂れるひらひらリボン端（2本）
    drawString(tieX, tieY, tieX - 8 + Math.sin(ph) * 3, tieY + 7, tieX - 5 + Math.cos(ph) * 4, tieY + 14, R_STR[3], R_STR[1]);
    drawString(tieX, tieY, tieX + 9 + Math.cos(ph) * 3, tieY + 8, tieX + 6 + Math.sin(ph) * 4, tieY + 15, R_STR[3], R_STR[1]);

    // 小さな白い結びリボン
    for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 4) {
        const px = Math.round(tieX + dx), py = Math.round(tieY + dy);
        out[py * N + px] = (Math.abs(dx) === 4 || Math.abs(dy) === 3) ? OUT_COL : pick(R_STR, 0.85 - dy * 0.1, px, py, 0.2);
      }
    }

    // 2. 奥から順にスタンプ（青 → 黄 → 赤手前）
    stamp(bBlue, bx, by);
    stamp(bYel, yx, yy);
    stamp(bRed, rx, ry);

    // 3. 赤風船・青風船の小さなきらめき星
    const tw = f % 24;
    if (tw < 6) {
      const sp = [0, 2, 3, 3, 2, 0][tw];
      const sx = Math.round(rx - 10), sy = Math.round(ry - 12);
      for (let k = -sp; k <= sp; k++) {
        out[sy * N + (sx + k)] = R_RED[6];
        out[(sy + k) * N + sx] = R_RED[6];
      }
    }
    const tw2 = (f + 12) % 24;
    if (tw2 < 5) {
      const sp = [0, 1, 2, 2, 0][tw2];
      const sx = Math.round(yx - 8), sy = Math.round(yy - 10);
      for (let k = -sp; k <= sp; k++) {
        out[sy * N + (sx + k)] = R_YEL[6];
        out[(sy + k) * N + sx] = R_YEL[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_party_balloon_hi;
},
function(){
const deco_trophy_cup_hi = (() => {
  // 金メダルリボン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_RIB = R(["#470b18", "#751424", "#a81e2c", "#d62d36", "#f04e46", "#ff806e", "#ffc2b8"]);
  const R_RIB_B = R(["#300712", "#540e1c", "#781523", "#9c1e2a"]);
  const R_GOLD = R(["#4f2d08", "#7d490d", "#b06e14", "#de9a1e", "#f7c231", "#ffe066", "#fff2a8", "#ffffff"]);
  const OUT_COL = hex("#2a1216");

  // 静止時のリボン・メダル・五芒星をフルサイズでプリベイクし、各フレームで振子微揺れ＋光沢スイープ
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const medalMask = new Uint8Array(N * N);
  const starMask = new Uint8Array(N * N);

  function setPx(x, y, c, isM, isS) {
    const ix = x | 0, iy = y | 0;
    if (ix < 8 || iy < 8 || ix >= N - 8 || iy >= N - 8) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
    if (isM) medalMask[i] = 1;
    if (isS) starMask[i] = 1;
  }

  function fillQuad(pts, fn) {
    let y0 = N, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      const sy = y + 0.5;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) {
          const c = fn(x, y);
          if (c) setPx(x, y, c, false, false);
        }
      }
    }
  }

  // 1. 奥側の赤い首掛けリボン帯（Vの奥裏地）
  fillQuad([[46, 20], [118, 20], [110, 32], [54, 32]], (x, y) => {
    const weave = ((x + y) % 2 === 0) ? 0.04 : -0.04;
    return pick(R_RIB_B, 0.42 - (y - 20) * 0.025 + weave, x, y, 0.4);
  });

  // 2. 左・右のV字フロントリボン（金糸エッジライン＆織物グログラン質感）
  // 左ストラップ
  fillQuad([[44, 20], [67, 20], [84, 62], [65, 62]], (x, y) => {
    const v = (y - 20) / 42;
    const xl = 44 + v * 21, xr = 67 + v * 17;
    const u = (x - xl) / Math.max(1, xr - xl);
    // グログランリボンの横畝テクスチャ
    const rib = ((y % 3) === 0) ? -0.07 : 0.04;
    if (u > 0.08 && u < 0.17 || u > 0.83 && u < 0.92) {
      return pick(R_GOLD, 0.62 - v * 0.16 + rib, x, y, 0.35);
    }
    const lit = 0.72 - Math.abs(u - 0.38) * 0.45 - v * 0.14 + rib;
    return pick(R_RIB, lit, x, y, 0.55);
  });
  // 右ストラップ
  fillQuad([[97, 20], [120, 20], [99, 62], [80, 62]], (x, y) => {
    const v = (y - 20) / 42;
    const xl = 97 - v * 17, xr = 120 - v * 21;
    const u = (x - xl) / Math.max(1, xr - xl);
    const rib = ((y % 3) === 0) ? -0.07 : 0.04;
    if (u > 0.08 && u < 0.17 || u > 0.83 && u < 0.92) {
      return pick(R_GOLD, 0.52 - v * 0.18 + rib, x, y, 0.35);
    }
    const lit = 0.56 - Math.abs(u - 0.36) * 0.48 - v * 0.16 + rib;
    return pick(R_RIB, lit, x, y, 0.55);
  });

  // 3. 金具クラスプ（V字の付け根の丸カン＆横バー）
  for (let y = 58; y <= 65; y++) {
    for (let x = 67; x <= 97; x++) {
      const u = (x - 82) / 15;
      let t = 0.74 - Math.abs(u + 0.18) * 0.55 - (y - 58) * 0.05;
      if (y === 58) t += 0.15;
      setPx(x, y, pick(R_GOLD, t, x, y, 0.35), false, false);
    }
  }
  for (let y = 63; y <= 73; y++) {
    for (let x = 75; x <= 89; x++) {
      const d = Math.hypot((x - 82) / 6.5, (y - 68) / 4.5);
      if (d <= 1.15 && d >= 0.55) {
        setPx(x, y, pick(R_GOLD, 0.68 - (y - 63) * 0.05 - (x - 75) * 0.02, x, y, 0.3), false, false);
      }
    }
  }

  // 4. 大きな黄金の丸メダル本体（重厚エッジ＋サンバースト磨き＋立体五芒星！）
  const mx = 82, my = 106, mr = 37;
  // 右下に厚み側面
  for (let y = my - mr; y <= my + mr + 3; y++) {
    for (let x = mx - mr; x <= mx + mr + 3; x++) {
      const d = Math.hypot(x - (mx + 2), y - (my + 2.5));
      if (d <= mr && Math.hypot(x - mx, y - my) > mr - 1) {
        setPx(x, y, pick(R_GOLD, 0.18 + (1 - (y - (my - mr)) / (mr * 2)) * 0.18, x, y, 0.3), true, false);
      }
    }
  }
  // メダル表面
  for (let y = my - mr; y <= my + mr; y++) {
    for (let x = mx - mr; x <= mx + mr; x++) {
      const dx = x - mx, dy = y - my;
      const r = Math.hypot(dx, dy);
      if (r > mr) continue;
      const ang = Math.atan2(dy, dx);
      const nx = dx / mr, ny = dy / mr;
      const baseLit = clamp(0.32 + 0.58 * (-0.48 * nx - 0.56 * ny + 0.55), 0, 1);
      const grain = (hash(x, y) - 0.5) * 0.04;

      if (r > 32) {
        // 外縁ローレット（月桂樹・刻み風リム）
        const notch = Math.sin(ang * 32) > 0.25 ? 0.12 : -0.1;
        setPx(x, y, pick(R_GOLD, baseLit + notch + 0.06, x, y, 0.45), true, false);
      } else if (r > 29.5) {
        // 凹みグルーブ溝
        setPx(x, y, pick(R_GOLD, baseLit * 0.42, x, y, 0.3), true, false);
      } else if (r > 26.8) {
        // 内側ハイライトベベルリング
        setPx(x, y, pick(R_GOLD, baseLit + 0.16, x, y, 0.35), true, false);
      } else {
        // 中央の放射サンバーストヘアライン磨き面
        const ray = Math.sin(ang * 24) * 0.07;
        setPx(x, y, pick(R_GOLD, baseLit * 0.85 + ray + grain, x, y, 0.5), true, false);
      }
    }
  }

  // 5. 中央の立体ファセット五芒星（10枚の三角面で本物の彫金立体感！）
  const outerR = 20, innerR = 8.6;
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = (i % 2 === 0) ? outerR : innerR;
    starPts.push([mx + Math.cos(a) * rad, my + Math.sin(a) * rad]);
  }
  function triCross(ax, ay, bx, by, px, py) {
    return (bx - ax) * (py - ay) - (by - ay) * (px - ax);
  }
  function inTri(p0, p1, p2, x, y) {
    const c1 = triCross(p0[0], p0[1], p1[0], p1[1], x, y);
    const c2 = triCross(p1[0], p1[1], p2[0], p2[1], x, y);
    const c3 = triCross(p2[0], p2[1], p0[0], p0[1], x, y);
    return (c1 >= 0 && c2 >= 0 && c3 >= 0) || (c1 <= 0 && c2 <= 0 && c3 <= 0);
  }
  // 星のわずかな彫金ドロップシャドウ
  for (let y = my - 22; y <= my + 24; y++) {
    for (let x = mx - 22; x <= mx + 24; x++) {
      for (let i = 0; i < 10; i++) {
        const a = starPts[i], b = starPts[(i + 1) % 10];
        if (inTri([mx, my], a, b, x - 1.5, y - 2.0)) {
          setPx(x, y, R_GOLD[1], true, false);
          break;
        }
      }
    }
  }
  // 星のファセット面（左上を明るく・右下を深く刻む）
  const facetLit = [0.95, 0.56, 0.88, 0.42, 0.58, 0.25, 0.34, 0.72, 0.48, 0.92];
  for (let y = my - 22; y <= my + 22; y++) {
    for (let x = mx - 22; x <= mx + 22; x++) {
      for (let i = 0; i < 10; i++) {
        const a = starPts[i], b = starPts[(i + 1) % 10];
        if (inTri([mx, my], a, b, x, y)) {
          const d = Math.hypot(x - mx, y - my) / outerR;
          setPx(x, y, pick(R_GOLD, facetLit[i] - d * 0.14 + 0.08, x, y, 0.35), true, true);
          break;
        }
      }
    }
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  const sheenMap = new Map();
  for (let i = 0; i < R_GOLD.length; i++) sheenMap.set(R_GOLD[i], R_GOLD[Math.min(R_GOLD.length - 1, i + 2)]);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 4.5;
    out.fill(0);

    // 1. 首元から下に向かって自然に揺れるペンデュラム水平シフト
    const band = -45 + (f / 48) * 145;
    for (let y = 12; y < N - 12; y++) {
      const weight = clamp((y - 22) / 96, 0, 1);
      const sx = Math.round(sway * weight * weight);
      for (let x = 14; x < N - 14; x++) {
        const i = y * N + x;
        const c = sprite[i];
        if (!c) continue;
        let col = c;
        // メダルと星の上を斜めに走る金色の鏡面フラッシュ
        if (medalMask[i]) {
          const diag = (x - mx) * 0.72 + (y - my) * 0.69 - band + 30;
          if (Math.abs(diag) < 7.5) {
            col = Math.abs(diag) < 3.0 ? R_GOLD[7] : (sheenMap.get(c) || R_GOLD[6]);
          } else if (starMask[i] && Math.abs(diag) < 16 && ((x + y) & 1) === 0) {
            col = sheenMap.get(c) || R_GOLD[6];
          }
        }
        const tx = x + sx;
        if (tx >= 10 && tx < N - 10) out[y * N + tx] = col;
      }
    }

    // 2. 五芒星の先端とメダルリムで瞬く十字きらめき
    const tw1 = f % 24;
    if (tw1 < 8) {
      const sp = [0, 2, 4, 6, 7, 5, 3, 1][tw1];
      const sx = Math.round(mx + sway * 0.78);
      const sy = my - 19;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 3 ? R_GOLD[7] : R_GOLD[5];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }
    const tw2 = (f + 13) % 24;
    if (tw2 < 7) {
      const sp = [0, 2, 3, 5, 4, 2, 0][tw2];
      const sx = Math.round(mx + 26 + sway * 0.85);
      const sy = my - 12;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_GOLD[7] : R_GOLD[5];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_trophy_cup_hi;
},
function(){
const deco_gift_ribbon_box_hi = (() => {
  // 赤いギフト箱　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const ribbonMask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_RED = R(["#4a0b1a", "#781326", "#a81d2f", "#d42b38", "#ee4647", "#ff756b", "#ffb0a6"]);
  const R_GOLD = R(["#63350a", "#9c5910", "#d18217", "#f2b022", "#ffd54f", "#ffea8f", "#fff7cc", "#ffffff"]);
  const OUT_COL = hex("#2c0b16");

  function setPx(x, y, c, isRib) {
    const ix = x | 0, iy = y | 0;
    if (ix < 8 || iy < 8 || ix >= N - 8 || iy >= N - 8) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
    if (isRib) ribbonMask[i] = 1;
  }
  function fillPoly(pts, fn) {
    let y0 = N, y1 = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < y0) y0 = pts[i][1];
      if (pts[i][1] > y1) y1 = pts[i][1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      const sy = y + 0.5;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) {
          fn(x, y);
        }
      }
    }
  }

  // 1. 下箱（3/4アイソメ風・左正面が明るく右側面が深い赤）
  // 左正面 (x=42..98, y=82..138)
  fillPoly([[42, 74], [100, 81], [100, 141], [42, 134]], (x, y) => {
    const u = (x - 42) / 58, v = (y - 74) / 67;
    const grain = (hash(x, y) - 0.5) * 0.045;
    // 左側を明るく、上蓋の下に濃い落ち影！
    let t = 0.72 - u * 0.16 - v * 0.22 + grain;
    if (y < 86 + u * 7) t -= 0.28;
    // 中央縦ゴールドリボン
    if (u > 0.39 && u < 0.61) {
      const ru = (u - 0.39) / 0.22;
      const silk = Math.sin(ru * Math.PI) * 0.2;
      let rt = 0.66 + silk - v * 0.18 + ((y % 4 === 0) ? -0.04 : 0.03);
      if (y < 86 + u * 7) rt -= 0.26;
      if (ru < 0.12 || ru > 0.88) rt = 0.85; // サテン縁の縫い金光
      setPx(x, y, pick(R_GOLD, rt, x, y, 0.45), true);
    } else {
      setPx(x, y, pick(R_RED, t, x, y, 0.55), false);
    }
  });

  // 右側面 (x=100..124, y=73..141)
  fillPoly([[100, 81], [124, 71], [124, 129], [100, 141]], (x, y) => {
    const u = (x - 100) / 24, v = (y - 71) / 70;
    const grain = (hash(x, y) - 0.5) * 0.04;
    let t = 0.34 - u * 0.12 - v * 0.14 + grain;
    if (y < 90 - u * 10) t -= 0.2;
    if (u > 0.36 && u < 0.64) {
      const ru = (u - 0.36) / 0.28;
      let rt = 0.46 + Math.sin(ru * Math.PI) * 0.18 - v * 0.14;
      if (y < 90 - u * 10) rt -= 0.2;
      setPx(x, y, pick(R_GOLD, rt, x, y, 0.4), true);
    } else {
      setPx(x, y, pick(R_RED, t, x, y, 0.5), false);
    }
  });

  // 2. 蓋（箱より一回り張り出す立体キャップ）
  // 蓋天板
  fillPoly([[38, 60], [66, 51], [128, 57], [100, 67]], (x, y) => {
    const u = (x - 38) / 90, v = (y - 51) / 16;
    let t = 0.88 - u * 0.2 - v * 0.16 + (hash(x, y) - 0.5) * 0.04;
    // 十字ゴールドリボン（2方向）
    const d1 = Math.abs((y - 58.5) - (x - 83) * 0.105);
    const d2 = Math.abs((x - 83) + (y - 58.5) * 2.5);
    if (d1 < 4.5 || d2 < 10.5) {
      setPx(x, y, pick(R_GOLD, 0.78 - u * 0.14, x, y, 0.4), true);
    } else {
      setPx(x, y, pick(R_RED, t, x, y, 0.5), false);
    }
  });
  // 蓋左前側面
  fillPoly([[38, 60], [100, 67], [100, 84], [38, 77]], (x, y) => {
    const u = (x - 38) / 62, v = (y - 60) / 24;
    let t = 0.78 - u * 0.14 - v * 0.18;
    if (y === 60 + Math.round(u * 7)) t += 0.2;
    if (u > 0.39 && u < 0.61) {
      setPx(x, y, pick(R_GOLD, 0.78 - v * 0.16, x, y, 0.35), true);
    } else {
      setPx(x, y, pick(R_RED, t, x, y, 0.5), false);
    }
  });
  // 蓋右側面
  fillPoly([[100, 67], [128, 57], [128, 73], [100, 84]], (x, y) => {
    const u = (x - 100) / 28, v = (y - 57) / 27;
    let t = 0.42 - u * 0.14 - v * 0.16;
    if (u > 0.36 && u < 0.64) {
      setPx(x, y, pick(R_GOLD, 0.56 - v * 0.14, x, y, 0.35), true);
    } else {
      setPx(x, y, pick(R_RED, t, x, y, 0.45), false);
    }
  });

  // 3. 蓋の上で華やかに膨らむ大きな金の蝶結びリボン（2ループ＋結び目＋垂れ2本）
  // 垂れリボン（右・左手前へくるん）
  const tailPtsL = [[77, 57], [68, 69], [57, 74], [54, 68], [62, 62]];
  const tailPtsR = [[88, 57], [97, 68], [108, 72], [111, 66], [102, 60]];
  for (const [tp, isL] of [[tailPtsL, true], [tailPtsR, false]]) {
    fillPoly(tp, (x, y) => {
      const lit = (isL ? 0.72 : 0.58) - (y - 57) * 0.015;
      setPx(x, y, pick(R_GOLD, lit, x, y, 0.35), true);
    });
  }
  // 左右のふっくら蝶結びループ（陰影の深い内側谷＋外縁光沢）
  function drawBowLoop(cx, cy, rx, ry, ang, litBase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - ry - 12); y <= Math.ceil(cy + ry + 12); y++) {
      for (let x = Math.floor(cx - rx - 12); x <= Math.ceil(cx + rx + 12); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        // 中央に折り皺の影穴
        const crease = Math.hypot((u - (ang < 0 ? -0.1 : 0.1)) * 1.4, v * 2.2);
        let t = litBase - u * 0.18 - v * 0.34 + Math.sqrt(1 - d2) * 0.22;
        if (crease < 0.45) t -= 0.36;
        else if (d2 > 0.78) t += 0.12;
        setPx(x, y, pick(R_GOLD, t, x, y, 0.45), true);
      }
    }
  }
  drawBowLoop(63, 45, 22, 13, 0.36, 0.68);
  drawBowLoop(103, 43, 22, 13, -0.34, 0.56);

  // 中央のリボン結び目クッション
  for (let y = 44; y <= 60; y++) {
    for (let x = 74; x <= 93; x++) {
      const u = (x - 83.5) / 9.5, v = (y - 52) / 8;
      const d2 = u * u + v * v;
      if (d2 > 1.05) continue;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d2)));
      let t = 0.28 + 0.74 * Math.max(0, -0.4 * u - 0.55 * v + 0.72 * nz);
      setPx(x, y, pick(R_GOLD, t, x, y, 0.35), true);
    }
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // バウンス伸縮（下端 pivotY=141 を接地基準にしてぽんと弾む！）
  const pivotX = 83, pivotY = 141;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    // 0..6 少し沈む -> 6..18 ぽんとジャンプ -> 18..24 着地つぶれ -> 24..36 余韻
    let hopY = 0, scaleX = 1, scaleY = 1;
    if (f < 6) {
      const u = Math.sin((f / 6) * Math.PI);
      scaleX = 1 + u * 0.06; scaleY = 1 - u * 0.06;
    } else if (f < 20) {
      const u = (f - 6) / 14;
      hopY = -Math.sin(u * Math.PI) * 14;
      const stretch = Math.sin(u * Math.PI) * 0.05;
      scaleX = 1 - stretch; scaleY = 1 + stretch;
    } else if (f < 26) {
      const u = Math.sin(((f - 20) / 6) * Math.PI);
      scaleX = 1 + u * 0.065; scaleY = 1 - u * 0.065;
    } else {
      const u = Math.sin(((f - 26) / 10) * Math.PI);
      hopY = -u * 2.5;
    }

    out.fill(0);
    const invX = 1 / scaleX, invY = 1 / scaleY;
    const gleamBand = -30 + (f / 36) * 180;

    for (let y = 10; y < N - 10; y++) {
      const sy = Math.round(pivotY + (y - pivotY - hopY) * invY);
      if (sy < 12 || sy >= N - 12) continue;
      for (let x = 10; x < N - 10; x++) {
        const sx = Math.round(pivotX + (x - pivotX) * invX);
        if (sx < 12 || sx >= N - 12) continue;
        const si = sy * N + sx;
        let col = sprite[si];
        if (!col) continue;
        // 金色リボンを滑るきらめき帯
        if (ribbonMask[si]) {
          const diag = sx * 0.7 + sy * 0.7 - gleamBand;
          if (Math.abs(diag) < 5) col = R_GOLD[7];
          else if (Math.abs(diag) < 10 && ((sx + sy) & 1) === 0) col = R_GOLD[6];
        }
        out[y * N + x] = col;
      }
    }

    // リボン上で瞬く小さな星スパークル（2箇所）
    if (f >= 9 && f <= 17) {
      const sp = [0, 2, 4, 5, 5, 4, 2, 1, 0][f - 9];
      const sx = 63, sy = Math.round(39 + hopY);
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_GOLD[7] : R_GOLD[5];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }
    if (f >= 23 && f <= 30) {
      const sp = [0, 1, 3, 4, 3, 2, 1, 0][f - 23];
      const sx = 102, sy = Math.round(38 + hopY);
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_GOLD[7] : R_GOLD[5];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_gift_ribbon_box_hi;
},
function(){
const deco_photo_frame_hi = (() => {
  // 木の写真立て　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const glassMask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_WOOD = R(["#3f1f0f", "#5e3017", "#804520", "#a65f2a", "#c97e38", "#e3a150", "#f5c476", "#fde0a6"]);
  const R_MAT = R(["#bdb2a0", "#dbd2c3", "#f0e9dc", "#fcfaf2"]);
  const R_SKY = R(["#276ec2", "#3b8be0", "#5aaef5", "#86caff", "#bce3ff", "#e8f6ff"]);
  const R_CLOUD = R(["#bddaf5", "#dff0ff", "#f5fbff", "#ffffff"]);
  const R_SUN = R(["#f2b222", "#ffdb5e", "#fff4b0", "#ffffff"]);
  const R_HILL_B = R(["#266948", "#35875a", "#4aa66c", "#6ec282"]);
  const R_HILL_F = R(["#2e7328", "#489935", "#68bf43", "#8fde5b", "#c0f28a"]);
  const R_PATH = R(["#b59867", "#d9bd86", "#f0dba8"]);
  const OUT_COL = hex("#26130b");

  function setPx(x, y, c, isG) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
    if (isG) glassMask[i] = 1;
  }

  // 右奥の側面厚み（卓上3/4の立体木枠）
  for (let y = 26; y <= 142; y++) {
    for (let x = 132; x <= 142; x++) {
      const topLimit = 26 + (x - 132) * 0.6;
      const botLimit = 136 + (x - 132) * 0.5;
      if (y < topLimit || y > botLimit) continue;
      const warp = smoothNoise(x * 0.3, y * 0.08) * 3.0;
      const g = Math.sin((x * 0.8 + warp) * 1.4) * 0.08;
      setPx(x, y, pick(R_WOOD, 0.24 - (y - 26) / 360 + g, x, y, 0.45), false);
    }
  }
  // 下端厚みエッジ
  for (let y = 135; y <= 142; y++) {
    for (let x = 22; x <= 142; x++) {
      const leftLimit = 22 + (y - 135) * 1.2;
      if (x < leftLimit) continue;
      const g = (smoothNoise(x * 0.1, y * 0.5) - 0.5) * 0.1;
      setPx(x, y, pick(R_WOOD, 0.18 + g, x, y, 0.4), false);
    }
  }

  // メイン木製フレーム（x=22..133, y=26..136）留め継ぎ45度ジョイント＋木目方向別！
  const fx0 = 22, fy0 = 26, fx1 = 133, fy1 = 136;
  const fw = 18;
  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      const dl = x - fx0, dr = fx1 - x, dt = y - fy0, db = fy1 - y;
      const minD = Math.min(dl, dr, dt, db);
      if (minD >= fw) continue; // 内側の写真エリア

      // 留め継ぎ（45°斜め線）を判定
      let rail, litBase, grain;
      if (dt <= dl && dt <= dr && dt < fw) {
        rail = 0; // 上レール（横木目）
        const warp = smoothNoise(x * 0.05, y * 0.24) * 4.0;
        grain = Math.sin((y * 0.85 + warp) * 1.3) * 0.1 + (smoothNoise(x * 0.2, y * 0.7) - 0.5) * 0.14;
        litBase = 0.8 - (x - fx0) / 380;
        if (dt <= 2) litBase += 0.16;
        if (dt === fw - 1) litBase -= 0.24;
      } else if (db <= dl && db <= dr && db < fw) {
        rail = 2; // 下レール（横木目）
        const warp = smoothNoise(x * 0.05 + 4, y * 0.24) * 4.0;
        grain = Math.sin((y * 0.85 + warp) * 1.3) * 0.1 + (smoothNoise(x * 0.2, y * 0.7) - 0.5) * 0.14;
        litBase = 0.48 - (x - fx0) / 420;
        if (db === fw - 1) litBase += 0.24;
        if (db <= 2) litBase -= 0.2;
      } else if (dl < dr) {
        rail = 3; // 左レール（縦木目）
        const warp = smoothNoise(x * 0.24, y * 0.05 + 2) * 4.0;
        grain = Math.sin((x * 0.85 + warp) * 1.3) * 0.1 + (smoothNoise(x * 0.7, y * 0.2) - 0.5) * 0.14;
        litBase = 0.72 - (y - fy0) / 420;
        if (dl <= 2) litBase += 0.14;
        if (dl === fw - 1) litBase -= 0.24;
      } else {
        rail = 1; // 右レール（縦木目）
        const warp = smoothNoise(x * 0.24 + 3, y * 0.05) * 4.0;
        grain = Math.sin((x * 0.85 + warp) * 1.3) * 0.1 + (smoothNoise(x * 0.7, y * 0.2) - 0.5) * 0.14;
        litBase = 0.42 - (y - fy0) / 450;
        if (dr === fw - 1) litBase += 0.2;
        if (dr <= 2) litBase -= 0.18;
      }

      // 留め継ぎの細かい継ぎ目線
      const isMiter =
        (Math.abs(dl - dt) < 0.75 && dl < fw) ||
        (Math.abs(dr - dt) < 0.75 && dr < fw) ||
        (Math.abs(dl - db) < 0.75 && dl < fw) ||
        (Math.abs(dr - db) < 0.75 && dr < fw);
      // 外周近くの細い飾り面取り溝
      const isGroove = minD >= 5 && minD <= 6;

      if (isMiter) {
        setPx(x, y, R_WOOD[1], false);
      } else {
        let t = litBase + grain;
        if (isGroove) t -= 0.16;
        else if (minD === 7) t += 0.1;
        setPx(x, y, pick(R_WOOD, t, x, y, 0.55), false);
      }
    }
  }

  // 内側のクリームマット台紙枠
  const mx0 = fx0 + fw, my0 = fy0 + fw, mx1 = fx1 - fw, my1 = fy1 - fw;
  const mw = 8;
  for (let y = my0; y <= my1; y++) {
    for (let x = mx0; x <= mx1; x++) {
      const minD = Math.min(x - mx0, mx1 - x, y - my0, my1 - y);
      if (minD >= mw) continue;
      let t = 0.78 - (x - mx0) / 220 - (y - my0) / 220;
      if (y < my0 + 2 || x < mx0 + 2) t -= 0.26; // 木枠がマットに落とす落ち影
      if (minD === mw - 1) t = 0.32;
      setPx(x, y, pick(R_MAT, t, x, y, 0.35), true);
    }
  }

  // 写真の中の穏やかな青空と緑の丘の風景イラスト
  const px0 = mx0 + mw, py0 = my0 + mw, px1 = mx1 - mw, py1 = my1 - mw;
  for (let y = py0; y <= py1; y++) {
    for (let x = px0; x <= px1; x++) {
      const u = (x - px0) / (px1 - px0);
      const v = (y - py0) / (py1 - py0);

      // 遠景の丘と近景の丘のうねり
      const hillBack = 0.56 + Math.sin(u * Math.PI * 1.4 - 0.5) * 0.08 + Math.cos(u * Math.PI * 2.6) * 0.03;
      const hillFront = 0.67 + Math.sin(u * Math.PI * 1.2 + 2.1) * 0.09;

      if (v >= hillFront) {
        // 手前の鮮やかな緑の丘（小道付き）
        const pathCx = 0.5 + (v - 0.67) * 0.25 + Math.sin(v * 16) * 0.06;
        const pathW = 0.03 + (v - 0.67) * 0.14;
        if (Math.abs(u - pathCx) < pathW) {
          setPx(x, y, pick(R_PATH, 0.72 - (v - 0.67) * 0.4 + (hash(x, y) - 0.5) * 0.12, x, y, 0.35), true);
        } else {
          const meadow = (smoothNoise(x * 0.18, y * 0.25) - 0.5) * 0.22;
          const lit = 0.78 - (v - 0.67) * 0.9 - Math.abs(u - 0.72) * 0.2 + meadow;
          setPx(x, y, pick(R_HILL_F, lit, x, y, 0.5), true);
        }
      } else if (v >= hillBack) {
        // 奥の涼しげな青緑の丘
        const lit = 0.66 - (v - hillBack) * 1.8 - u * 0.16;
        setPx(x, y, pick(R_HILL_B, lit, x, y, 0.45), true);
      } else {
        // 青空グラデーション
        let t = 0.14 + (v / hillBack) * 0.72;
        setPx(x, y, pick(R_SKY, t, x, y, 0.55), true);

        // もこもこ雲（左）
        const c1 = Math.hypot((u - 0.24) * 1.5, (v - 0.26) * 2.4);
        const c2 = Math.hypot((u - 0.35) * 1.7, (v - 0.22) * 2.2);
        const c3 = Math.hypot((u - 0.18) * 2.2, (v - 0.32) * 2.8);
        const cd = Math.min(c1, c2, c3);
        if (cd < 0.21) {
          const clLit = 0.92 - (v - 0.18) * 2.2;
          setPx(x, y, pick(R_CLOUD, clLit, x, y, 0.35), true);
        }
        // 小さな雲（中央下）
        const c4 = Math.hypot((u - 0.58) * 1.8, (v - 0.40) * 3.0);
        if (c4 < 0.12) {
          setPx(x, y, pick(R_CLOUD, 0.85 - (v - 0.36) * 2.4, x, y, 0.3), true);
        }

        // 温かい太陽（右上）
        const sunD = Math.hypot((x - (px0 + 49)), (y - (py0 + 13)));
        if (sunD < 6.8) {
          setPx(x, y, pick(R_SUN, 1 - sunD / 8, x, y, 0.3), true);
        } else if (sunD < 10.5 && ((x + y) & 1) === 0) {
          setPx(x, y, R_SKY[5], true);
        }
      }
    }
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // ガラス面用の白混ぜ光沢テーブル（半透明禁止のため整数RGBブレンドで事前作成）
  function blendWhite(c, a) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(
      Math.round(r + (255 - r) * a),
      Math.round(g + (255 - g) * a),
      Math.round(b + (255 - b) * a)
    );
  }
  const sheenStrong = new Uint32Array(N * N);
  const sheenSoft = new Uint32Array(N * N);
  for (let i = 0; i < N * N; i++) {
    if (glassMask[i]) {
      sheenStrong[i] = blendWhite(sprite[i], 0.72);
      sheenSoft[i] = blendWhite(sprite[i], 0.38);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(sprite);

    // 1. ガラス面を斜めにゆったり滑る2本の白い光沢リボン
    const band = -48 + (f / 48) * 195;
    for (let y = my0; y <= my1; y++) {
      for (let x = mx0; x <= mx1; x++) {
        const i = y * N + x;
        if (!glassMask[i]) continue;
        const diag = (x - mx0) * 0.75 + (y - my0) * 0.72 - band;
        if (Math.abs(diag) < 5.2) {
          out[i] = sheenStrong[i];
        } else if (Math.abs(diag) < 10.5 && ((x + y) & 1) === 0) {
          out[i] = sheenSoft[i];
        } else if (diag > 15 && diag < 19) {
          out[i] = sheenSoft[i];
        }
      }
    }

    // 2. 光が写真右上の太陽に重なる時のきらめき
    if (f >= 14 && f <= 24) {
      const sp = [0, 1, 3, 4, 5, 4, 3, 2, 1, 0, 0][f - 14];
      const sx = px0 + 49, sy = py0 + 13;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_SUN[3] : R_SUN[2];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    // 3. フレーム左上角の小さな木枠ツヤきらめき
    const tw = (f + 8) % 48;
    if (tw < 7) {
      const sp = [0, 1, 2, 3, 2, 1, 0][tw];
      const sx = 30, sy = 34;
      for (let k = -sp; k <= sp; k++) {
        out[sy * N + (sx + k)] = R_WOOD[7];
        out[(sy + k) * N + sx] = R_WOOD[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_photo_frame_hi;
},
function(){
const deco_wall_wreath_hi = (() => {
  // 緑のドアリース　12fps・42コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, t, x, y, d) {
    const s = d ? (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    return ramp[clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1)];
  }
  function R(arr) { return arr.map(hex); }

  const R_PINE = R(["#0b2116", "#133622", "#1c4f30", "#296e40", "#3b8f50", "#59b366", "#87d685", "#baf0a8"]);
  const R_RED = R(["#470914", "#6e101f", "#991727", "#c42230", "#e3393d", "#f5625b", "#ff9d94", "#ffe8e5"]);
  const R_GOLD = R(["#a66d14", "#e3a829", "#ffe275", "#fff9d4"]);
  const OUT_COL = hex("#101f16");

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 8 || iy < 8 || ix >= N - 8 || iy >= N - 8) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
  }

  const cx = 82, cy = 86;
  const ringR = 42;

  // 1. 下地の暗いモミ枝ベースリング（厚みと奥行き感）
  for (let y = 26; y <= 146; y++) {
    for (let x = 22; x <= 142; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d >= 26 && d <= 58) {
        const rd = Math.abs(d - ringR) / 16;
        if (rd <= 1) {
          setPx(x, y, pick(R_PINE, 0.14 + (1 - rd) * 0.16, x, y, 0.4));
        }
      }
    }
  }

  // 2. 放射状に重なり合う繊細なモミの葉クラスター（数百本の立体葉房！）
  for (let layer = 0; layer < 4; layer++) {
    const count = 42 + layer * 10;
    for (let k = 0; k < count; k++) {
      const seed = hash(k + layer * 97, layer * 31 + 7);
      const a = (k / count) * Math.PI * 2 + seed * 0.14;
      const radialOff = (seed - 0.5) * 14 + (layer === 0 ? -4 : layer === 3 ? 2 : 0);
      const fx = cx + Math.cos(a) * (ringR + radialOff);
      const fy = cy + Math.sin(a) * (ringR + radialOff);
      // 葉房がリースの流れに沿って外斜め向きに広がる
      const leafAng = a + 0.55 + (seed - 0.5) * 0.65;
      const leafLen = 9 + hash(k, layer + 5) * 7;
      const lx = Math.cos(leafAng), ly = Math.sin(leafAng);
      const nx = -ly, ny = lx;
      // 左上が明るい方向ライティング
      const posLit = clamp(0.45 - Math.cos(a) * 0.24 - Math.sin(a) * 0.28 + layer * 0.16, 0, 1);

      for (let s = 0; s <= leafLen; s++) {
        const u = s / leafLen;
        const w = (1 - u * u) * 3.4 + 0.8;
        for (let t = -w; t <= w; t += 0.9) {
          const px = Math.round(fx + lx * s + nx * t);
          const py = Math.round(fy + ly * s + ny * t);
          const shade = posLit + u * 0.22 - Math.abs(t / w) * 0.16;
          setPx(px, py, pick(R_PINE, shade, px, py, 0.45));
        }
      }
      // ときどき針葉の細かいトゲ先アクセント
      const tipX = Math.round(fx + lx * (leafLen + 2));
      const tipY = Math.round(fy + ly * (leafLen + 2));
      setPx(tipX, tipY, pick(R_PINE, posLit + 0.3, tipX, tipY, 0.3));
    }
  }

  // 3. リースのあちこちに煌めく赤いヒイラギの実クラスター（3粒×7束）
  const berryClusters = [
    [47, 56], [39, 92], [54, 122], [82, 129], [111, 120], [124, 88], [116, 56]
  ];
  const berryOffsets = [[-4, -2], [4, -1], [0, 4]];
  const berryPts = [];
  for (const [bx, by] of berryClusters) {
    for (const [ox, oy] of berryOffsets) {
      const px = bx + ox, py = by + oy;
      berryPts.push([px, py]);
      const br = 4.2;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > br * br) continue;
          if (d2 > (br - 0.9) * (br - 0.9)) {
            setPx(px + dx, py + dy, R_RED[0]);
            continue;
          }
          const nu = dx / br, nv = dy / br, nz = Math.sqrt(Math.max(0, 1 - d2 / (br * br)));
          const lit = clamp(0.18 + 0.8 * Math.max(0, -0.45 * nu - 0.55 * nv + 0.7 * nz), 0, 1);
          setPx(px + dx, py + dy, pick(R_RED, lit, px + dx, py + dy, 0.3));
        }
      }
      // つやつやピンポイント白光
      setPx(px - 1, py - 2, R_RED[7]);
      setPx(px - 2, py - 1, R_RED[6]);
    }
  }

  // 4. さりげない小さな金の飾り玉（オーナメントドット）
  const goldDots = [[60, 46], [104, 48], [41, 74], [123, 72], [68, 126], [98, 125]];
  for (const [gx, gy] of goldDots) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 9) {
        const nu = dx / 3, nv = dy / 3, nz = Math.sqrt(Math.max(0, 1 - d2 / 9));
        setPx(gx + dx, gy + dy, pick(R_GOLD, clamp(0.15 + 0.85 * Math.max(0, -0.4 * nu - 0.5 * nv + 0.7 * nz), 0, 1), gx + dx, gy + dy, 0.25));
      }
    }
  }

  // リース本体アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // 頂上の大きな真っ赤なリボン（独立レイヤーにして風でふわり揺らす！）
  function drawBow(swayX, swayTail) {
    const bx0 = 36, by0 = 14, bw = 92, bh = 74;
    const buf = new Uint32Array(bw * bh);
    const mask = new Uint8Array(bw * bh);

    function bPx(x, y, c) {
      const lx = Math.round(x - bx0), ly = Math.round(y - by0);
      if (lx < 1 || ly < 1 || lx >= bw - 1 || ly >= bh - 1) return;
      buf[ly * bw + lx] = c;
      mask[ly * bw + lx] = 1;
    }
    // リボンの垂れ足（Vカット先でふわり揺れる）
    function drawTail(sx, dir) {
      for (let v = 0; v <= 36; v++) {
        const t = v / 36;
        const center = sx + dir * (4 + t * 14) + swayTail * t;
        const halfW = 5.5 + t * 3.0;
        const py = 46 + v;
        for (let u = -halfW; u <= halfW; u += 0.8) {
          // 下端Vカット
          if (v > 30 && Math.abs(u) < (v - 29) * 1.1) continue;
          const px = center + u;
          const shade = 0.62 - Math.abs(u / halfW) * 0.2 - t * 0.22 - (dir > 0 ? 0.08 : 0);
          bPx(px, py, pick(R_RED, shade, Math.round(px), Math.round(py), 0.4));
        }
      }
    }
    drawTail(74 + swayX * 0.3, -1);
    drawTail(90 + swayX * 0.3, 1);

    // 左右の立体サテンループ
    function drawLoop(cxL, cyL, rx, ry, ang, baseLit) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let y = cyL - 22; y <= cyL + 22; y++) {
        for (let x = cxL - 28; x <= cxL + 28; x++) {
          const dx = x - cxL, dy = y - cyL;
          const u = (dx * ca + dy * sa) / rx;
          const v = (-dx * sa + dy * ca) / ry;
          const d2 = u * u + v * v;
          if (d2 > 1.0) continue;
          const fold = Math.hypot((u - (ang < 0 ? -0.1 : 0.1)) * 1.3, v * 2.1);
          let t = baseLit - u * 0.16 - v * 0.32 + Math.sqrt(1 - d2) * 0.2;
          if (fold < 0.48) t -= 0.34;
          else if (d2 > 0.78) t += 0.1;
          bPx(x, y, pick(R_RED, t, x, y, 0.45));
        }
      }
    }
    drawLoop(62 + swayX * 0.6, 39, 22, 14, 0.34, 0.68);
    drawLoop(102 + swayX * 0.6, 39, 22, 14, -0.34, 0.56);

    // 中央のふっくら結び目
    for (let y = 32; y <= 49; y++) {
      for (let x = 73; x <= 91; x++) {
        const u = (x - 82) / 9, v = (y - 40.5) / 8.5;
        const d2 = u * u + v * v;
        if (d2 > 1.05) continue;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d2)));
        const t = 0.25 + 0.76 * Math.max(0, -0.4 * u - 0.55 * v + 0.7 * nz);
        bPx(x + swayX * 0.4, y, pick(R_RED, t, x, y, 0.35));
      }
    }

    // リース本体の上に専用アウトライン付きで合成
    for (let j = 1; j < bh - 1; j++) {
      for (let i = 1; i < bw - 1; i++) {
        const k = j * bw + i;
        const dst = (by0 + j) * N + (bx0 + i);
        if (mask[k]) out[dst] = buf[k];
        else if (mask[k - 1] || mask[k + 1] || mask[k - bw] || mask[k + bw]) out[dst] = OUT_COL;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 42) + 42) % 42;
    const ph = f * Math.PI * 2 / 42;
    out.set(sprite);

    // 1. 赤いリボンが冬風でやさしく揺れる
    const swayX = Math.sin(ph) * 2.2;
    const swayTail = Math.sin(ph - 0.9) * 4.5;
    drawBow(swayX, swayTail);

    // 2. 赤いヒイラギの実がつややかに順に瞬く
    for (let i = 0; i < berryClusters.length; i++) {
      const tw = (f + i * 6) % 42;
      if (tw < 6) {
        const sp = [0, 1, 2, 2, 1, 0][tw];
        const [bx, by] = berryClusters[i];
        const sx = bx - 5, sy = by - 3;
        for (let k = -sp; k <= sp; k++) {
          out[sy * N + (sx + k)] = R_RED[7];
          out[(sy + k) * N + sx] = R_RED[7];
        }
      }
    }

    // 3. 金オーナメント＆リボン頂上の小さなきらめき星
    const twG = f % 21;
    if (twG < 7) {
      const sp = [0, 1, 3, 3, 2, 1, 0][twG];
      const sx = 60, sy = 46;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_GOLD[3] : R_GOLD[2];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }
    const twR = (f + 10) % 21;
    if (twR < 6) {
      const sp = [0, 1, 2, 3, 2, 0][twR];
      const sx = Math.round(56 + swayX * 0.6), sy = 33;
      for (let k = -sp; k <= sp; k++) {
        out[sy * N + (sx + k)] = R_RED[7];
        out[(sy + k) * N + sx] = R_RED[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_wall_wreath_hi;
}
]);
