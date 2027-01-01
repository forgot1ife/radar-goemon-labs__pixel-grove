window.pixelBatch("9021-hi",[
function(){
const dev_desktop_pc_hi = (() => {
  // デスクトップPC　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const partId = new Uint8Array(N * N);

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
    const idx = clamp(Math.round(t * (ramp.length - 1) + s), 0, ramp.length - 1);
    return ramp[idx];
  }
  function makeRamp(arr) { return arr.map(hex); }
  function put(x, y, c, pid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
    if (pid !== undefined) partId[i] = pid;
  }
  function fillPoly(pts, fn, pid) {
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
        const xa = Math.ceil(xs[k] - 0.5), xb = Math.floor(xs[k + 1] - 0.5);
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) put(x, y, c, pid);
        }
      }
    }
  }
  function roundRect(x0, y0, x1, y1, r, fn, pid) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const qx = Math.max(Math.abs(x - (x0 + x1) * 0.5) - ((x1 - x0) * 0.5 - r), 0);
        const qy = Math.max(Math.abs(y - (y0 + y1) * 0.5) - ((y1 - y0) * 0.5 - r), 0);
        if (qx * qx + qy * qy <= r * r) {
          const c = fn(x, y);
          if (c) put(x, y, c, pid);
        }
      }
    }
  }

  const R_METAL = makeRamp(["#1a2030", "#273046", "#38445f", "#4d5c7c", "#6a7b9e", "#8fa2c4", "#bccbe4", "#e4edfa"]);
  const R_CASE = makeRamp(["#111521", "#181e2f", "#222a40", "#2e3954", "#3d4b6b", "#506185", "#6a7ca3", "#8d9fc2"]);
  const R_ALU = makeRamp(["#3e4961", "#54627e", "#6d7d9c", "#8a9ab8", "#a8b8d4", "#c8d5eb", "#e8f0fc"]);
  const R_KEY = makeRamp(["#1a2030", "#252e44", "#34405c", "#475678", "#617296", "#8396ba"]);
  const R_SCR = makeRamp(["#07142b", "#0a1f42", "#0f2e5e", "#143e7a", "#1c549e"]);
  const R_CYAN = makeRamp(["#0e5c8c", "#1888bd", "#2ab8eb", "#66dbff", "#b8f2ff", "#f0fdff"]);
  const R_GREEN = makeRamp(["#0f5236", "#1e9e62", "#47e08f", "#b8ffd6"]);
  const R_OUT = hex("#111320");
  const R_OUT_S = hex("#1d263b");

  // 1. PCタワー本体（右奥・3/4立体）
  // 前面パネル
  fillPoly([[106, 26], [139, 29], [139, 121], [106, 120]], (x, y) => {
    const u = (x - 106) / 33, v = (y - 26) / 95;
    const brush = (hash(0, y) - 0.5) * 0.08 + (hash(x, y) - 0.5) * 0.04;
    let t = 0.52 - u * 0.16 - v * 0.24 + brush;
    if (x === 106 || y === 26) t += 0.26;
    if (x === 107) t += 0.12;
    if (x === 138) t -= 0.14;
    // フロント装飾ベベル筋
    if (y >= 34 && y <= 39 && x >= 111 && x <= 134) {
      return y === 34 ? R_CASE[0] : y === 39 ? R_CASE[4] : R_CASE[1];
    }
    if (y >= 42 && y <= 46 && x >= 111 && x <= 134) {
      return y === 42 ? R_CASE[0] : y === 46 ? R_CASE[4] : R_CASE[1];
    }
    // USB/端子スロット
    if (y >= 54 && y <= 57 && ((x >= 112 && x <= 116) || (x >= 119 && x <= 123))) return R_CASE[0];
    if (y === 55 && (x === 127 || x === 131)) return R_CYAN[1];
    // 通気スリット（下部）
    if (y >= 80 && y <= 112 && x >= 111 && x <= 134) {
      const m = (y - 80) % 4;
      if (m < 2) return R_CASE[0];
      if (m === 2) return pick(R_CASE, 0.22 - u * 0.08, x, y, 0.4);
      return pick(R_CASE, 0.48 - u * 0.12, x, y, 0.4);
    }
    return pick(R_CASE, t, x, y, 0.65);
  }, 1);

  // タワー天板
  fillPoly([[106, 26], [122, 22], [148, 25], [139, 29]], (x, y) => {
    const u = (x - 106) / 42, v = (y - 22) / 7;
    const speck = (hash(x, y) - 0.5) * 0.07;
    let t = 0.78 - u * 0.2 - v * 0.14 + speck;
    // 天板の排気メッシュドット
    if (x >= 118 && x <= 140 && y >= 24 && y <= 27 && ((x + y) & 1) === 0) t -= 0.3;
    return pick(R_CASE, t, x, y, 0.5);
  }, 1);

  // タワー右側面（やや暗く金属ルーバー＋ガラスアクセントライン）
  fillPoly([[139, 29], [148, 25], [148, 113], [139, 121]], (x, y) => {
    const u = (x - 139) / 9, v = (y - 25) / 96;
    const brush = (hash(x, 0) - 0.5) * 0.07;
    let t = 0.28 - u * 0.1 - v * 0.14 + brush;
    if (x === 140) t += 0.12;
    if (y >= 46 && y <= 98 && x >= 141 && x <= 146) {
      const m = (y - 46) % 5;
      if (m < 2) t -= 0.18;
      else if (m === 2) t += 0.1;
    }
    return pick(R_CASE, t, x, y, 0.5);
  }, 1);

  // タワー脚
  roundRect(108, 120, 116, 124, 1, (x, y) => pick(R_METAL, y === 120 ? 0.35 : 0.12, x, y, 0.3), 1);
  roundRect(131, 120, 138, 124, 1, (x, y) => pick(R_METAL, y === 120 ? 0.3 : 0.1, x, y, 0.3), 1);
  roundRect(142, 113, 147, 117, 1, (x, y) => pick(R_METAL, 0.08, x, y, 0.2), 1);

  // 2. タワー電源ボタン枠
  roundRect(112, 64, 121, 73, 4, (x, y) => {
    const d = Math.hypot(x - 116.5, y - 68.5);
    return d < 2.2 ? R_CYAN[2] : pick(R_METAL, 0.45 - (y - 64) * 0.04, x, y, 0.3);
  }, 1);

  // 3. モニター背面〜支柱〜台座（アルミ調）
  // 支柱ネック
  fillPoly([[58, 102], [74, 102], [76, 116], [56, 116]], (x, y) => {
    const u = (x - 56) / 20;
    const brush = (hash(x, 1) - 0.5) * 0.08;
    let t = 0.55 - Math.abs(u - 0.36) * 0.65 + brush;
    if (y <= 105) t -= 0.25;
    if (y >= 113) t += 0.15;
    return pick(R_ALU, t, x, y, 0.5);
  }, 2);
  // 台座プレート
  fillPoly([[40, 115], [92, 115], [99, 121], [33, 121]], (x, y) => {
    const u = (x - 33) / 66, v = (y - 115) / 6;
    const brush = (hash(0, y) - 0.5) * 0.06;
    let t = 0.72 - Math.abs(u - 0.42) * 0.35 - v * 0.22 + brush;
    if (y === 115) t += 0.18;
    if (y === 121) t -= 0.3;
    if (x >= 55 && x <= 77 && y <= 117) t -= 0.24;
    return pick(R_ALU, t, x, y, 0.45);
  }, 2);
  // 台座前端厚み
  fillPoly([[33, 121], [99, 121], [99, 124], [33, 124]], (x, y) => {
    return pick(R_ALU, 0.26 + (y === 121 ? 0.18 : 0) - (y === 124 ? 0.14 : 0), x, y, 0.3);
  }, 2);

  // 4. モニター本体ベゼル（左〜中央・スリムで精悍）
  roundRect(15, 29, 117, 101, 5, (x, y) => {
    const u = (x - 15) / 102, v = (y - 29) / 72;
    const brush = (hash(0, y) - 0.5) * 0.05;
    let t = 0.56 - u * 0.18 - v * 0.22 + brush;
    if (y <= 31) t += 0.25;
    if (x <= 17) t += 0.18;
    if (y >= 98) t -= 0.12;
    if (y === 94) t -= 0.14;
    // 下部チン部のロゴ風ドットバーとスリムアルミライン
    if (y === 95 && x >= 19 && x <= 113) return R_ALU[4];
    if (y >= 97 && y <= 98 && x >= 61 && x <= 71) return R_ALU[5];
    return pick(R_METAL, t, x, y, 0.55);
  }, 3);
  // 背面厚み縁（右上にかけての薄い立体エッジ）
  fillPoly([[116, 31], [120, 33], [120, 99], [116, 100]], (x, y) => {
    return pick(R_CASE, 0.25 - (x - 116) * 0.05 - (y - 31) * 0.002, x, y, 0.3);
  }, 3);

  // 画面内側ベースベゼル影
  roundRect(20, 34, 112, 92, 2, (x, y) => {
    if (x === 20 || y === 34) return R_CASE[0];
    if (x === 112 || y === 92) return R_METAL[3];
    return pick(R_SCR, 0.18 + (1 - (y - 34) / 58) * 0.22, x, y, 0.4);
  }, 4);

  // 画面枠内の極細グリッド下地
  for (let y = 36; y <= 90; y++) {
    for (let x = 22; x <= 110; x++) {
      const i = y * N + x;
      let t = 0.22 + (1 - (y - 36) / 54) * 0.26 - Math.abs(x - 66) / 140;
      if ((x - 22) % 11 === 0 || (y - 36) % 9 === 0) t += 0.16;
      if (y === 63) t += 0.12;
      base[i] = pick(R_SCR, t, x, y, 0.45);
    }
  }
  // 画面左下ステータスバー（装飾ドット）
  for (let k = 0; k < 4; k++) {
    const bx = 25 + k * 7;
    roundRect(bx, 85, bx + 4, 88, 0.5, () => k === 0 ? R_GREEN[2] : R_CYAN[1], 4);
  }
  // 画面上部のウィンドウ飾りドット
  put(25, 38, hex("#ff6a6a"), 4); put(26, 38, hex("#ff6a6a"), 4);
  put(29, 38, hex("#ffd166"), 4); put(30, 38, hex("#ffd166"), 4);
  put(33, 38, R_GREEN[2], 4); put(34, 38, R_GREEN[2], 4);
  for (let x = 38; x <= 106; x++) put(x, 38, R_SCR[3], 4);

  // 5. キーボード（手前に角度を付けて配置・メカニカル立体キーキャップ）
  // 底面シャーシ
  fillPoly([[17, 129], [107, 129], [113, 141], [12, 141]], (x, y) => {
    const v = (y - 129) / 12;
    return pick(R_METAL, 0.34 - v * 0.2, x, y, 0.4);
  }, 5);
  // 天面アルミフレーム
  fillPoly([[20, 125], [104, 125], [111, 137], [14, 137]], (x, y) => {
    const u = (x - 14) / 97, v = (y - 125) / 12;
    let t = 0.62 - u * 0.2 - v * 0.14;
    if (y === 125) t += 0.2;
    return pick(R_CASE, t, x, y, 0.4);
  }, 5);
  // キーキャップ配列（3段で視認性高く・パースに沿って台形展開）
  const rows = [
    { y0: 126, y1: 128, xl: 22, xr: 102, cols: 13 },
    { y0: 129, y1: 131, xl: 20, xr: 105, cols: 13 },
    { y0: 132, y1: 134, xl: 18, xr: 108, cols: 12 }
  ];
  for (let r = 0; r < rows.length; r++) {
    const rw = rows[r];
    for (let c = 0; c < rw.cols; c++) {
      const kx0 = Math.round(rw.xl + (rw.xr - rw.xl) * (c / rw.cols)) + 1;
      const kx1 = Math.round(rw.xl + (rw.xr - rw.xl) * ((c + 1) / rw.cols)) - 1;
      const isEnter = r === 1 && c === rw.cols - 1;
      const isEsc = r === 0 && c === 0;
      for (let y = rw.y0; y <= rw.y1; y++) {
        for (let x = kx0; x <= kx1; x++) {
          let col;
          if (isEsc) col = y === rw.y0 ? R_CYAN[3] : R_CYAN[1];
          else if (isEnter) col = y === rw.y0 ? R_CYAN[2] : R_SCR[3];
          else {
            const top = y === rw.y0;
            const bounce = Math.max(0, 1 - Math.abs(x - 63) / 48) * 0.16;
            col = pick(R_KEY, (top ? 0.84 : y === rw.y1 ? 0.24 : 0.56) + bounce, x, y, 0.3);
          }
          put(x, y, col, 5);
        }
      }
    }
  }
  // 下段スペースバー＆装飾キー
  const botKeys = [[17, 25], [27, 34], [36, 78], [80, 88], [90, 99], [101, 109]];
  for (const [xa, xb] of botKeys) {
    for (let y = 135; y <= 137; y++) {
      for (let x = xa; x <= xb; x++) {
        const bounce = xa === 36 ? 0.14 : 0;
        put(x, y, pick(R_KEY, (y === 135 ? 0.82 : y === 137 ? 0.2 : 0.52) + bounce, x, y, 0.25), 5);
      }
    }
  }
  // キーボード右上の細いインジケーターバー
  put(98, 125, R_GREEN[2], 5); put(101, 125, R_CYAN[2], 5);

  // 外周アウトライン（色付きセレクティブ）
  const sprite = new Uint32Array(base);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        const near = partId[i - 1] || partId[i + 1] || partId[i - N] || partId[i + N];
        sprite[i] = y < 40 && near === 3 ? R_OUT_S : R_OUT;
      }
    }
  }
  // 2px目の下側補強影エッジ
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 118 && occ[i - N] && !occ[i + N]) sprite[i] = R_OUT;
    }
  }

  // パーツ境界の引き締め
  function setPx(x, y, c) {
    if (x >= 22 && x <= 110 && y >= 39 && y <= 84) out[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(sprite);

    // 1. 画面内の滑らかに動く2重波形（シアン主波形 + 緑副波形）
    const sx0 = 23, sx1 = 109;
    const scanX = sx0 + Math.floor((f / 48) * (sx1 - sx0 + 1));

    // スキャン縦ライン淡光
    for (let y = 40; y <= 83; y++) {
      const idx = y * N + scanX;
      if ((y & 1) === 0) out[idx] = R_SCR[4];
      if (scanX > sx0) {
        const i2 = y * N + scanX - 1;
        if (base[i2] === R_SCR[0] || base[i2] === R_SCR[1]) out[i2] = R_SCR[2];
      }
    }

    // 副波形（ティールグリーン）
    let prevY2 = null;
    for (let x = sx0; x <= sx1; x++) {
      const u = (x - sx0) / (sx1 - sx0);
      const yVal = Math.round(64 + Math.sin(u * Math.PI * 4 - ph * 2) * 9 + Math.cos(u * Math.PI * 2 + ph) * 3);
      if (prevY2 !== null) {
        const a = Math.min(prevY2, yVal), b = Math.max(prevY2, yVal);
        for (let y = a; y <= b; y++) setPx(x, y, R_GREEN[1]);
      } else setPx(x, yVal, R_GREEN[1]);
      prevY2 = yVal;
    }

    // 主波形（鮮やかなシアン＆ピーク白光）
    let prevY = null;
    for (let x = sx0; x <= sx1; x++) {
      const u = (x - sx0) / (sx1 - sx0);
      const yVal = Math.round(62 - Math.sin(u * Math.PI * 2.5 - ph) * 14 - Math.sin(u * Math.PI * 5 - ph * 2) * 4);
      // 波形下の淡いエリア塗り（ハーフトーン）
      for (let y = yVal + 1; y <= 82; y++) {
        const dist = y - yVal;
        if (dist < 16 && ((x + y) & 1) === 0) {
          setPx(x, y, dist < 5 ? R_CYAN[0] : R_SCR[3]);
        }
      }
      const a = prevY === null ? yVal : Math.min(prevY, yVal);
      const b = prevY === null ? yVal : Math.max(prevY, yVal);
      for (let y = a; y <= b; y++) {
        setPx(x, y - 1, R_CYAN[1]);
        setPx(x, y, R_CYAN[3]);
        setPx(x, y + 1, R_CYAN[2]);
      }
      // スキャンライン交点で白光ドット
      if (Math.abs(x - scanX) <= 2) {
        setPx(x, yVal, R_CYAN[5]);
        if (x === scanX) {
          setPx(x, yVal - 1, R_CYAN[4]);
          setPx(x, yVal + 1, R_CYAN[4]);
          setPx(x - 1, yVal, R_CYAN[4]);
          setPx(x + 1, yVal, R_CYAN[4]);
        }
      }
      prevY = yVal;
    }

    // 2. 斜めに滑るガラス光沢リボン
    const glint = -18 + f * 3.1;
    for (let y = 36; y <= 90; y++) {
      const gx = Math.round(glint + (y - 36) * 0.65);
      for (let w = 0; w < 5; w++) {
        const x = gx + w;
        if (x < 22 || x > 110) continue;
        if (w === 2 && ((x + y) & 1) === 0) {
          const cur = out[y * N + x];
          if (cur === R_SCR[0] || cur === R_SCR[1] || cur === R_SCR[2]) out[y * N + x] = R_SCR[4];
        } else if (w === 0 && y < 56 && x < 50) {
          out[y * N + x] = R_SCR[3];
        }
      }
    }

    // 3. 画面下のモニターLED & タワー電源LED & アクセスLED
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const ledCol = pulse > 0.65 ? R_CYAN[5] : pulse > 0.3 ? R_CYAN[3] : R_CYAN[1];
    const glowCol = pulse > 0.5 ? R_CYAN[2] : R_CYAN[0];
    // タワー電源ボタン中央発光
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 2) out[(68 + dy) * N + (116 + dx)] = ledCol;
        else if (d <= 5) out[(68 + dy) * N + (116 + dx)] = glowCol;
      }
    }
    // アクセスLED（小）
    const actOn = (f % 8) < 3 || (f % 17) < 2;
    out[68 * N + 125] = actOn ? R_GREEN[3] : R_GREEN[0];
    out[68 * N + 126] = actOn ? R_GREEN[2] : R_GREEN[0];
    out[69 * N + 125] = actOn ? R_GREEN[1] : R_CASE[1];
    // モニター下パワーLED
    out[97 * N + 106] = ledCol;
    out[97 * N + 107] = glowCol;
    // モニター下縁の微細な光漏れ
    if (pulse > 0.55) {
      out[95 * N + 64] = R_CYAN[4];
      out[95 * N + 65] = R_CYAN[4];
      out[95 * N + 66] = R_CYAN[4];
    }

    // スキャン先端の十字きらめき
    if (f % 24 < 6) {
      const sp = [0, 1, 2, 2, 1, 0][f % 24];
      const kx = 116, ky = 68;
      for (let k = -sp; k <= sp; k++) {
        if (k === 0) continue;
        if (ky + k >= 63 && ky + k <= 74) out[(ky + k) * N + kx] = R_CYAN[5];
        if (kx + k >= 111 && kx + k <= 122) out[ky * N + (kx + k)] = R_CYAN[5];
      }
    }

    // キーボード中央に画面光の淡い反射
    const kbShift = Math.round(Math.sin(ph) * 8);
    for (let x = 50 + kbShift; x <= 68 + kbShift; x++) {
      if (x >= 38 && x <= 76 && ((x + (f & 1)) & 1) === 0) {
        out[135 * N + x] = R_KEY[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_desktop_pc_hi;
},
function(){
const dev_tablet_stylus_hi = (() => {
  // タブレットとペン　12fps・48コマ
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

  const R_BODY = R(["#161926", "#21273b", "#2f3852", "#434f70", "#5d6c94", "#8292ba", "#b2c0de"]);
  const R_SCR = R(["#0e152c", "#141f40", "#1c2c56", "#273b6e", "#364f8a"]);
  const R_GOLD = R(["#8a4310", "#bf6914", "#e8981c", "#ffbf36", "#ffe170", "#fff4b8"]);
  const R_PINK = R(["#6e183d", "#a62456", "#d93d72", "#f56a96", "#ffa0bc", "#ffd6e3"]);
  const R_MINT = R(["#0c4f44", "#128568", "#1fba8a", "#52e3aa", "#9bf7cc", "#d8ffec"]);
  const R_CYAN = R(["#1570ab", "#26a8e8", "#5cd4ff", "#a8edff", "#ebfbff"]);
  const R_PEN = R(["#7a86a1", "#9ca8c2", "#bcc7de", "#dce4f5", "#f0f5fc", "#ffffff"]);
  const R_PEN_DARK = R(["#1c2336", "#313c57", "#4d5c80", "#7c8eb3"]);
  const OUT_COL = hex("#141222");

  // タブレット角丸SDF
  function rrSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
    const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
    return Math.hypot(qx, qy) - r + Math.min(Math.max(Math.abs(x - cx) - (hw - r), Math.abs(y - cy) - (hh - r)), 0);
  }

  // 下側厚み（わずかな3D立体）
  for (let y = 18; y <= 148; y++) {
    for (let x = 22; x <= 140; x++) {
      const d = rrSDF(x, y - 5, 76, 82, 50, 58, 12);
      if (d <= 0) {
        const i = y * N + x;
        occ[i] = 1;
        const u = (x - 26) / 100;
        base[i] = pick(R_BODY, 0.08 + (1 - u) * 0.25 + (y > 139 ? -0.08 : 0.05), x, y, 0.35);
      }
    }
  }

  // 本体ベゼル
  for (let y = 18; y <= 144; y++) {
    for (let x = 22; x <= 132; x++) {
      const d = rrSDF(x, y, 76, 81, 50, 58, 12);
      if (d <= 0) {
        const i = y * N + x;
        occ[i] = 1;
        const u = (x - 26) / 100, v = (y - 23) / 116;
        const grain = (hash(x, y) - 0.5) * 0.04;
        let t = 0.58 - u * 0.24 - v * 0.2 + grain;
        if (d > -2.2) t = u + v < 1.0 ? 0.92 : 0.24;
        else if (d > -3.5) t += u + v < 1.0 ? 0.14 : -0.14;
        base[i] = pick(R_BODY, t, x, y, 0.55);
      }
    }
  }

  // インカメラ
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const dd = dx * dx + dy * dy;
      if (dd <= 4) base[(29 + dy) * N + (76 + dx)] = dd <= 1 ? (dx === -1 && dy === -1 ? R_CYAN[3] : R_SCR[0]) : R_BODY[0];
    }
  }

  // 液晶スクリーン（内側）
  const sx0 = 33, sy0 = 35, sx1 = 119, sy1 = 128;
  for (let y = sy0 - 1; y <= sy1 + 1; y++) {
    for (let x = sx0 - 1; x <= sx1 + 1; x++) {
      const i = y * N + x;
      if (x < sx0 || y < sy0 || x > sx1 || y > sy1) {
        base[i] = (x < sx0 || y < sy0) ? R_BODY[0] : R_BODY[4];
        continue;
      }
      const u = (x - sx0) / (sx1 - sx0), v = (y - sy0) / (sy1 - sy0);
      let t = 0.24 + (1 - v) * 0.34 - u * 0.14;
      // 薄いドット方眼キャンバス
      if ((x - sx0) % 10 === 0 && (y - sy0) % 10 === 0) t += 0.22;
      base[i] = pick(R_SCR, t, x, y, 0.5);
    }
  }

  // 上部ミニツールバー（文字なし）
  for (let y = sy0 + 2; y <= sy0 + 9; y++) {
    for (let x = sx0 + 3; x <= sx1 - 3; x++) {
      base[y * N + x] = y === sy0 + 9 ? R_SCR[0] : pick(R_SCR, 0.36, x, y, 0.3);
    }
  }
  for (let k = 0; k < 3; k++) {
    const dx = sx0 + 7 + k * 6;
    for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) {
      base[(sy0 + 5 + yy) * N + dx + xx] = k === 0 ? R_PINK[3] : k === 1 ? R_GOLD[3] : R_MINT[3];
    }
  }
  for (let x = sx1 - 24; x <= sx1 - 6; x++) base[(sy0 + 5) * N + x] = R_SCR[4];

  // 画面上のカラフルな図形イラスト
  // 1) 左上の黄金スフィア
  const gx = 54, gy = 65, gr = 13.5;
  for (let y = gy - 15; y <= gy + 15; y++) {
    for (let x = gx - 15; x <= gx + 15; x++) {
      const dx = (x - gx) / gr, dy = (y - gy) / gr, d2 = dx * dx + dy * dy;
      if (d2 <= 1.0) {
        const nz = Math.sqrt(1 - d2);
        const lit = clamp(0.18 + 0.85 * Math.max(0, -0.46 * dx - 0.56 * dy + 0.68 * nz), 0, 1);
        base[y * N + x] = pick(R_GOLD, lit, x, y, 0.55);
      } else if (d2 <= 1.15) {
        base[y * N + x] = R_SCR[0];
      }
    }
  }
  // 球の光沢ハイライト
  base[(gy - 6) * N + (gx - 6)] = R_GOLD[5];
  base[(gy - 6) * N + (gx - 5)] = R_GOLD[5];
  base[(gy - 5) * N + (gx - 6)] = R_GOLD[5];

  // 2) 中央のピンク〜マゼンタ立体三角錐
  for (let y = 52; y <= 90; y++) {
    const v = (y - 52) / 38;
    const xl = Math.round(86 - v * 21);
    const xm = Math.round(86 + v * 3);
    const xr = Math.round(86 + v * 20);
    for (let x = xl; x <= xr; x++) {
      if (x === xl || x === xr || y === 90) { base[y * N + x] = R_PINK[0]; continue; }
      const leftFace = x < xm;
      let t = leftFace ? 0.66 - v * 0.24 + (xm - x) * 0.008 : 0.26 + (xr - x) * 0.008 - v * 0.1;
      if (x === xm) t += 0.24;
      base[y * N + x] = pick(R_PINK, t, x, y, 0.5);
    }
  }

  // 3) 左下のミントグリーン回転ダイヤ
  const mx = 54, my = 97;
  for (let y = my - 13; y <= my + 13; y++) {
    for (let x = mx - 13; x <= mx + 13; x++) {
      const d = Math.abs(x - mx) + Math.abs(y - my);
      if (d > 12) continue;
      if (d === 12) { base[y * N + x] = R_MINT[0]; continue; }
      const upper = (y - my) < 0;
      const left = (x - mx) < 0;
      let t = upper ? (left ? 0.85 : 0.55) : (left ? 0.45 : 0.22);
      t += (12 - d) * 0.012;
      base[y * N + x] = pick(R_MINT, t, x, y, 0.45);
    }
  }

  // 4) 下部パレットドック
  for (let y = 114; y <= 125; y++) {
    for (let x = sx0 + 3; x <= sx1 - 3; x++) {
      base[y * N + x] = (y === 114 || y === 125) ? R_SCR[0] : pick(R_SCR, 0.34, x, y, 0.3);
    }
  }
  const swatches = [R_PINK[3], R_GOLD[3], R_MINT[3], R_CYAN[2], hex("#9b72ff"), hex("#f5f7ff")];
  for (let s = 0; s < swatches.length; s++) {
    const px0 = sx0 + 8 + s * 12;
    for (let y = 117; y <= 122; y++) {
      for (let x = px0; x <= px0 + 6; x++) {
        base[y * N + x] = (y === 117 && x === px0 + 1) ? hex("#ffffff") : swatches[s];
      }
    }
    if (s === 3) {
      for (let x = px0 - 1; x <= px0 + 7; x++) { base[116 * N + x] = hex("#ffffff"); base[123 * N + x] = hex("#ffffff"); }
      for (let y = 116; y <= 123; y++) { base[y * N + px0 - 1] = hex("#ffffff"); base[y * N + px0 + 7] = hex("#ffffff"); }
    }
  }

  // 外周アウトライン（タブレット本体）
  const sprite = new Uint32Array(base);
  for (let y = 6; y < N - 6; y++) {
    for (let x = 6; x < N - 6; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }
  for (let y = 6; y < N - 6; y++) {
    for (let x = 6; x < N - 6; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 132 && occ[i - N] && !occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // スタイラスペンを描画する関数（動的バッファ上へ独立配置＋アウトライン＋画面落ち影）
  function drawStylus(shiftX, shiftY, tipGlow) {
    // ペン軸：先端 (88,101) → 後端 (136,36)
    const x0 = 88 + shiftX, y0 = 101 + shiftY;
    const x1 = 136 + shiftX, y1 = 36 + shiftY;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux; // 左上向き法線（-0.8, -0.6付近）

    // 1. 画面上への柔らかいディザー影（左下へオフセット）
    for (let y = Math.floor(Math.min(y0, y1) - 6); y <= Math.ceil(Math.max(y0, y1) + 12); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - 10); x <= Math.ceil(Math.max(x0, x1) + 6); x++) {
        if (x < sx0 || x > sx1 || y < sy0 || y > sy1) continue;
        const px = x + 4, py = y - 6;
        const t = ((px - x0) * ux + (py - y0) * uy);
        if (t < 0 || t > len) continue;
        const side = Math.abs((px - x0) * nx + (py - y0) * ny);
        const rad = t < 16 ? 1.2 + (t / 16) * 4.2 : 5.2;
        if (side < rad && ((x + y) & 1) === 0) {
          out[y * N + x] = R_SCR[0];
        }
      }
    }

    // 2. ペン本体レイヤーをローカルマスクで生成
    const bx0 = Math.max(8, Math.floor(Math.min(x0, x1) - 12));
    const bx1 = Math.min(N - 9, Math.ceil(Math.max(x0, x1) + 12));
    const by0 = Math.max(8, Math.floor(Math.min(y0, y1) - 12));
    const by1 = Math.min(N - 9, Math.ceil(Math.max(y0, y1) + 12));
    const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
    const penBuf = new Uint32Array(bw * bh);

    for (let py = by0; py <= by1; py++) {
      for (let px = bx0; px <= bx1; px++) {
        const t = (px - x0) * ux + (py - y0) * uy;
        if (t < 0 || t > len) continue;
        const s = (px - x0) * nx + (py - y0) * ny; // 正が左上側（光側）
        let halfW;
        if (t < 4) halfW = 0.8 + (t / 4) * 1.4;
        else if (t < 15) halfW = 2.2 + ((t - 4) / 11) * 3.4;
        else if (t > len - 6) halfW = 5.6 * Math.sqrt(Math.max(0, 1 - ((t - (len - 6)) / 6) ** 2));
        else halfW = 5.6;
        if (Math.abs(s) > halfW) continue;

        const normS = s / Math.max(0.5, halfW); // -1(影) .. +1(光)
        const nz = Math.sqrt(Math.max(0, 1 - normS * normS));
        const lit = clamp(0.18 + 0.52 * normS + 0.34 * nz, 0, 1);

        let col;
        if (t < 4.5) {
          col = tipGlow > 0.5 ? R_CYAN[4] : R_CYAN[2];
        } else if (t < 15) {
          col = pick(R_PEN_DARK, lit * 0.9, px, py, 0.45);
        } else if (t >= 15 && t < 17.5) {
          // 金属グリップリング
          col = pick(R_BODY, 0.45 + 0.45 * lit, px, py, 0.3);
        } else if (t > len - 9 && t < len - 7) {
          // キャップ銀ライン
          col = pick(R_BODY, 0.55 + 0.35 * lit, px, py, 0.3);
        } else {
          // パールホワイトのボディ（フラットな側面にハイライト帯）
          let v = lit;
          if (normS > 0.35 && normS < 0.72) v = Math.min(1, v + 0.25);
          col = pick(R_PEN, v, px, py, 0.5);
        }
        penBuf[(py - by0) * bw + (px - bx0)] = col;
      }
    }

    // 3. ペン専用アウトラインと合成
    for (let j = 1; j < bh - 1; j++) {
      for (let i = 1; i < bw - 1; i++) {
        const k = j * bw + i;
        const c = penBuf[k];
        const dst = (by0 + j) * N + (bx0 + i);
        if (c) out[dst] = c;
        else if (penBuf[k - 1] || penBuf[k + 1] || penBuf[k - bw] || penBuf[k + bw]) {
          out[dst] = OUT_COL;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(sprite);

    // ペン先の軽やかな描画揺れ
    const swayX = Math.round(Math.sin(ph) * 4);
    const swayY = Math.round(Math.cos(ph * 2) * 2.5);
    const tipX = 88 + swayX;
    const tipY = 101 + swayY;

    // 画面上に流れる光るシアン描画リボン
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const cx = Math.round(67 + (tipX - 67) * u);
      const cy = Math.round(103 + Math.sin(u * Math.PI * 1.8 - ph * 0.5) * 6 * (1 - u) + (tipY - 103) * u);
      const r = u > 0.72 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const px = cx + dx, py = cy + dy;
            if (px >= sx0 && px <= sx1 && py >= sy0 && py <= sy1) {
              out[py * N + px] = dx * dx + dy * dy === 0 ? R_CYAN[u > 0.65 ? 4 : 2] : R_CYAN[1];
            }
          }
        }
      }
    }

    // 画面を斜めに横切るガラス光沢
    const band = -22 + f * 3.8;
    for (let y = sy0; y <= sy1; y++) {
      const gx = Math.round(band + (y - sy0) * 0.72);
      for (let w = 0; w < 6; w++) {
        const x = gx + w;
        if (x < sx0 || x > sx1) continue;
        if ((w === 2 || w === 3) && ((x + y) & 1) === 0) {
          const i = y * N + x;
          if (out[i] === R_SCR[0] || out[i] === R_SCR[1] || out[i] === R_SCR[2]) out[i] = R_SCR[4];
        }
      }
    }

    // ペン先の光輪リング
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const rr = Math.round(4 + pulse * 4);
    for (let a = 0; a < 16; a++) {
      const ang = a * Math.PI * 2 / 16;
      const rx = Math.round(tipX + Math.cos(ang) * rr);
      const ry = Math.round(tipY + Math.sin(ang) * rr);
      if (rx >= sx0 && rx <= sx1 && ry >= sy0 && ry <= sy1) {
        out[ry * N + rx] = pulse > 0.5 ? R_CYAN[3] : R_CYAN[1];
      }
    }

    drawStylus(swayX, swayY, pulse);

    // ペン先きらめき十字
    if (pulse > 0.35) {
      const sp = pulse > 0.75 ? 4 : 2;
      for (let k = -sp; k <= sp; k++) {
        const col = Math.abs(k) < sp ? R_CYAN[4] : R_CYAN[2];
        out[tipY * N + tipX + k] = col;
        out[(tipY + k) * N + tipX] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_tablet_stylus_hi;
},
function(){
const dev_wireless_mouse_hi = (() => {
  // ワイヤレスマウス　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const clickMask = new Uint8Array(N * N);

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

  const R_SHELL = R(["#4c5670", "#6b7694", "#8e9bb8", "#b2bfd9", "#d2dcef", "#ebf0fa", "#f8faff", "#ffffff"]);
  const R_GRIP = R(["#181e2e", "#263047", "#384461", "#4f5e80", "#6e7fa3"]);
  const R_SEAM = hex("#181c2c");
  const R_WHEEL = R(["#0b3e73", "#1168b0", "#1f9be0", "#5cd1ff", "#b8efff", "#f0fdff"]);
  const R_OUT = hex("#16182a");

  // 3/4斜め配置マウス（左上を向き、右下にふっくら丸く膨らむエルゴノミクス形状）
  const cx = 86, cy = 84;
  const ang = 0.68;
  const ca = Math.cos(ang), sa = Math.sin(ang);

  // マウス高さ関数（u=左右幅, v=前後長: 負が先端、正が手のひら後端）
  function mouseHeight(u, v) {
    const ev = v / 56;
    if (Math.abs(ev) >= 1.0) return -1;
    // 先端はやや細め、中央〜後端はふっくら丸いエルゴノミクス輪郭
    const widthScale = 0.94 + 0.14 * Math.sin((ev + 0.25) * 1.45) - 0.08 * ev * ev;
    const halfW = 39 * Math.max(0.4, widthScale);
    // 左側（親指側）にわずかなエルゴくびれ
    const shiftU = u - (ev > -0.2 && ev < 0.45 ? 2.5 * Math.sin((ev + 0.2) / 0.65 * Math.PI) : 0);
    const eu = shiftU / halfW;
    const d2 = eu * eu + ev * ev;
    if (d2 >= 1.0) return -1;
    const dome = Math.pow(1 - d2, 0.52);
    const hump = 1.0 + 0.28 * Math.exp(-((ev - 0.16) ** 2) * 3.8);
    // 右ボタン側へ向けてわずかに傾くエルゴ斜面
    const slope = 1.0 - 0.14 * eu;
    return dome * hump * slope;
  }

  // 本体シェル＋下部ラバースカート描画
  for (let y = 18; y <= 148; y++) {
    for (let x = 20; x <= 150; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      const h = mouseHeight(u, v);

      // 下側サイドスカートのラバー基盤
      const dyLow = y - 11 - cy;
      const uLow = dx * ca + dyLow * sa;
      const vLow = -dx * sa + dyLow * ca;
      const hLow = mouseHeight(uLow, vLow);

      if (hLow >= 0 && h < 0) {
        const i = y * N + x;
        occ[i] = 1;
        const dimple = (((x + y) % 3 === 0) && ((x - y) % 3 === 0)) ? -0.15 : 0.03;
        const t = 0.28 - (x - 42) / 140 * 0.16 + (y - 68) / 180 * -0.06 + dimple;
        base[i] = pick(R_GRIP, t, x, y, 0.4);
        continue;
      }

      if (h < 0) continue;
      const i = y * N + x;
      occ[i] = 1;

      const eps = 1.1;
      const hx = mouseHeight(u + eps, v) - mouseHeight(u - eps, v);
      const hy = mouseHeight(u, v + eps) - mouseHeight(u, v - eps);
      const nxL = -hx * 16, nyL = -hy * 16;
      const nx = nxL * ca - nyL * sa;
      const ny = nxL * sa + nyL * ca;
      const nz = 1.0;
      const nl = Math.hypot(nx, ny, nz);
      const NNx = nx / nl, NNy = ny / nl, NNz = nz / nl;

      let lit = clamp(0.18 + 0.84 * Math.max(0, -0.46 * NNx - 0.56 * NNy + 0.69 * NNz), 0, 1);
      // 下右フチにほんのりバウンス光
      if (NNx > 0.3 && NNy > 0.25 && h < 0.45) lit += 0.12;
      const grain = (hash(x, y) - 0.5) * 0.035;

      // クリック部とパームレスト部の優雅なアーチ境界線
      const seamV = -8 + (u * u) / 92;
      const isFront = v < seamV;
      const isMidSeam = Math.abs(u) < 1.25 && v < seamV + 1;
      const isCrossSeam = Math.abs(v - seamV) < 1.15 && Math.abs(u) < 38;
      // 親指側（左）ラバーグリップ帯
      const isThumbGrip = u < -29 && v > -20 && v < 36;

      // サイド戻る／進むボタン
      if (u < -31 && u > -38 && ((v > -15 && v < -2) || (v > 2 && v < 14))) {
        base[i] = pick(R_GRIP, 0.58 - (v > 0 ? 0.1 : 0), x, y, 0.25);
        continue;
      }
      if (isThumbGrip) {
        const dotTex = (((x % 3) === 0) && ((y % 3) === 0)) ? -0.16 : 0.04;
        base[i] = pick(R_GRIP, clamp(lit * 0.68 + dotTex, 0, 1), x, y, 0.4);
        continue;
      }

      // スクロールホイール収納のくぼみポケット
      const inWell = Math.abs(u) < 7.6 && v > -43 && v < -12;
      if (inWell) {
        const wd = Math.max(Math.abs(u) / 7.6, Math.abs(v + 27.5) / 15.5);
        base[i] = wd > 0.85 ? R_SEAM : R_GRIP[0];
        continue;
      }

      // 小型DPIボタン（ホイール後ろ）
      if (Math.abs(u) < 3.4 && v > -6 && v < 2) {
        base[i] = (Math.abs(u) > 2.6 || v < -5 || v > 1) ? R_SEAM : pick(R_GRIP, 0.55 + lit * 0.22, x, y, 0.25);
        continue;
      }

      // クリック分割スリット
      if (isMidSeam || isCrossSeam) {
        base[i] = R_SEAM;
        continue;
      }

      // 右クリック側（奥上部ボタン）光演出マスク
      if (isFront && u < -1.5 && v < seamV - 2) {
        clickMask[i] = 1;
      }

      // 本体パールホワイトの多段階陰影＋上品な曲線ハイライト
      let col = pick(R_SHELL, lit + grain, x, y, 0.6);
      if (u > 6 && u < 20 && v > 8 && v < 34 && lit > 0.82) col = R_SHELL[7];
      if (u > -20 && u < -6 && v > -36 && v < -14 && lit > 0.8) col = R_SHELL[7];
      // 後端に上品なグレーの細いアクセント弧ライン
      if (Math.abs(v - 38) < 1.2 && Math.abs(u) < 16) col = R_SHELL[2];
      base[i] = col;
    }
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = R_OUT;
    }
  }
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 106 && occ[i - N] && !occ[i + N]) sprite[i] = R_OUT;
    }
  }

  // ホイール中心とDPIランプのワールド座標計算ヘルパー
  function toScreen(u, v) {
    return [cx + u * ca - v * sa, cy + u * sa + v * ca];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(sprite);

    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const clickGlow = Math.max(0, Math.sin(ph * 2 - 0.5));

    // 1. 左クリック面の淡いブルー発光リップル
    if (clickGlow > 0.2) {
      for (let y = 26; y <= 104; y++) {
        for (let x = 28; x <= 116; x++) {
          const i = y * N + x;
          if (!clickMask[i]) continue;
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (v > -44 && v < -12 && u < -4 && u > -24) {
            if (u > -15 && v > -34 && v < -20) out[i] = R_WHEEL[3];
            else if (((x + y) & 1) === 0 && clickGlow > 0.6) out[i] = R_WHEEL[4];
          }
        }
      }
    }

    // 2. 光って回転する青いスクロールホイール（トレッド溝が滑らかに回る）
    const spin = f * 0.72;
    for (let y = 32; y <= 102; y++) {
      for (let x = 32; x <= 106; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) <= 5.4 && v >= -41 && v <= -14) {
          const normU = u / 5.4;
          const normV = (v + 27.5) / 13.5;
          const cylZ = Math.sqrt(Math.max(0, 1 - normV * normV));
          const tread = Math.sin((v + spin) * 1.15);
          let t = 0.24 + cylZ * 0.52 - Math.abs(normU) * 0.2 + pulse * 0.14;
          if (tread > 0.42) t += 0.22;
          else if (tread < -0.52) t -= 0.26;
          // 縁が鮮やかなシアンLEDリングのように光る
          if (Math.abs(normU) > 0.7) t = 0.66 + pulse * 0.28;
          out[y * N + x] = pick(R_WHEEL, t, x, y, 0.3);
        }
      }
    }

    // ホイール上の十字きらめき
    if (f % 18 < 6) {
      const sp = [0, 1, 2, 3, 2, 0][f % 18];
      const [wxF, wyF] = toScreen(0, -28);
      const wx = Math.round(wxF), wy = Math.round(wyF);
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_WHEEL[5] : R_WHEEL[3];
        out[wy * N + (wx + k)] = c;
        out[(wy + k) * N + wx] = c;
      }
    }

    // 3. DPIランプ点滅
    const [dxF, dyF] = toScreen(0, -2);
    const dpiX = Math.round(dxF), dpiY = Math.round(dyF);
    out[dpiY * N + dpiX] = pulse > 0.4 ? R_WHEEL[4] : R_WHEEL[1];
    out[dpiY * N + dpiX + 1] = pulse > 0.4 ? R_WHEEL[3] : R_WHEEL[0];

    // 4. 左上に漂う3重のワイヤレス電波アーク
    const [arcX, arcY] = toScreen(0, -52);
    const baseAng = -Math.PI * 0.78;
    for (let k = 0; k < 3; k++) {
      const prog = ((f / 36) + k / 3) % 1;
      const rad = 10 + prog * 21;
      const col = prog < 0.38 ? R_WHEEL[4] : prog < 0.72 ? R_WHEEL[2] : R_WHEEL[1];
      const steps = 18;
      for (let s = 0; s <= steps; s++) {
        const a = baseAng - 0.56 + (s / steps) * 1.12;
        const ax = Math.round(arcX + Math.cos(a) * rad);
        const ay = Math.round(arcY + Math.sin(a) * rad);
        if (ax >= 12 && ay >= 12 && ax < N - 12 && ay < N - 12) {
          out[ay * N + ax] = col;
          out[ay * N + ax + 1] = col;
          out[(ay + 1) * N + ax] = col;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_wireless_mouse_hi;
},
function(){
const dev_gaming_headset_hi = (() => {
  // ヘッドセット　12fps・48コマ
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

  const R_BODY = R(["#121624", "#1b2235", "#27314a", "#374463", "#4c5c82", "#697ca6", "#8ea3cc", "#bccbe6"]);
  const R_LEATHER = R(["#141320", "#222133", "#32314a", "#474666", "#605e82", "#8280a6"]);
  const R_ALU = R(["#3c475f", "#566480", "#7686a6", "#99a9c9", "#c2d0eb", "#edf3ff"]);
  const R_BLUE = R(["#0a3b75", "#126cb8", "#20a7ed", "#64d8ff", "#bef2ff", "#f2feff"]);
  const OUT_COL = hex("#10101e");

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 8 || iy < 8 || ix >= N - 8 || iy >= N - 8) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
  }
  function tube(pts, r, ramp, texMode) {
    for (let i = 0; i < pts.length - 1; i++) {
      const x0 = pts[i][0], y0 = pts[i][1], x1 = pts[i + 1][0], y1 = pts[i + 1][1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
        const rad = r(i + u);
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad * rad) continue;
            const nx = dx / rad, ny = dy / rad, nz = Math.sqrt(1 - d2 / (rad * rad));
            let t = 0.16 + 0.84 * Math.max(0, -0.45 * nx - 0.56 * ny + 0.69 * nz);
            const X = Math.round(px + dx), Y = Math.round(py + dy);
            if (texMode === 1) {
              // 細かいステッチ風レザー質感
              t += (hash(X, Y) - 0.5) * 0.1;
              if (Math.sin((i + u) * 3.1) > 0.82) t -= 0.16;
            } else if (texMode === 2) {
              // 蛇腹マイクアーム
              if (((i + s) % 4) === 0) t -= 0.25;
            } else {
              t += (hash(X, Y) - 0.5) * 0.025;
            }
            setPx(X, Y, pick(ramp, t, X, Y, 0.35));
          }
        }
      }
    }
  }

  // 1. ヘッドバンド内側レザークッション（下側アーチ）
  const padPts = [];
  for (let i = 0; i <= 28; i++) {
    const a = Math.PI + (i / 28) * Math.PI;
    padPts.push([82 + Math.cos(a) * 43, 73 + Math.sin(a) * 44]);
  }
  tube(padPts, (u) => 5.5 + 3.0 * Math.sin(u / 28 * Math.PI), R_LEATHER, 1);

  // 2. メインヘッドバンド外殻アーチ（上側ボリューム・ステッチアクセント）
  const bandPts = [];
  for (let i = 0; i <= 32; i++) {
    const a = Math.PI + (i / 32) * Math.PI;
    bandPts.push([82 + Math.cos(a) * 46, 68 + Math.sin(a) * 46]);
  }
  tube(bandPts, (u) => 8.5 + 3.2 * Math.sin(u / 32 * Math.PI), R_BODY, 0);

  // ヘッドバンド頂上の青い細アクセントラインとステッチドット
  for (let i = 6; i <= 26; i++) {
    const a = Math.PI + (i / 32) * Math.PI;
    const bx = Math.round(82 + Math.cos(a) * 51);
    const by = Math.round(68 + Math.sin(a) * 51);
    setPx(bx, by, i > 8 && i < 24 ? R_BLUE[2] : R_BODY[5]);
    setPx(bx, by + 1, R_BODY[7]);
  }

  // 3. 左右アルミスライダー＆ヨークアーム
  for (const side of [-1, 1]) {
    const sx = 82 + side * 46;
    // スライダー支柱
    for (let y = 66; y <= 84; y++) {
      for (let x = sx - 5; x <= sx + 5; x++) {
        const u = (x - sx) / 5;
        let t = 0.62 - Math.abs(u + 0.2) * 0.55 + (hash(0, y) - 0.5) * 0.08;
        if (Math.abs(x - sx) >= 4) t -= 0.28;
        setPx(x, y, pick(R_ALU, t, x, y, 0.35));
      }
    }
    // ヨーク二股ブラケット
    tube([[sx, 80], [sx - side * 5, 96]], () => 4.2, R_ALU, 0);
    // ピボット丸ネジ
    const px = sx - side * 1, py = 82;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = dx * dx + dy * dy;
      if (d <= 9) setPx(px + dx, py + dy, d <= 2 ? R_BODY[0] : pick(R_ALU, 0.72 - dx * 0.08 - dy * 0.08, px + dx, py + dy, 0.2));
    }
  }

  // 4. 左右イヤーパッド（ふっくらメモリフォームレザー）
  for (const side of [-1, 1]) {
    const ex = 82 + side * 34;
    const ey = 100;
    for (let y = ey - 25; y <= ey + 25; y++) {
      for (let x = ex - 12; x <= ex + 12; x++) {
        const u = (x - ex) / 11, v = (y - ey) / 24;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const wrinkle = Math.sin(v * 18 + u * 4) * 0.07;
        const lit = clamp(0.18 + 0.78 * Math.max(0, -0.45 * u - 0.45 * v + 0.76 * nz) + wrinkle, 0, 1);
        setPx(x, y, pick(R_LEATHER, lit, x, y, 0.55));
      }
    }
  }

  // 5. 左右イヤーカップ外殻（メカニカル造形＋LEDリング溝）
  const cupCenters = [[41, 100, -1], [123, 100, 1]];
  for (const [cx, cy, side] of cupCenters) {
    for (let y = cy - 26; y <= cy + 26; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const u = (x - cx) / 16, v = (y - cy) / 25;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = clamp(0.18 + 0.85 * Math.max(0, -0.42 * u - 0.5 * v + 0.75 * nz), 0, 1);
        const grain = (hash(x, y) - 0.5) * 0.05;
        const ring = Math.hypot((x - cx - side * 2) / 9.5, (y - cy) / 15.5);
        // 内側サイドプレート
        if (ring > 0.72 && ring < 1.05) {
          setPx(x, y, R_BLUE[1]); // 動的に上書きする下地
        } else if (ring <= 0.72) {
          // 中央ベントメッシュ
          const mesh = ((x + y) % 3 === 0) ? -0.14 : 0.05;
          setPx(x, y, pick(R_BODY, clamp(lit * 0.75 + mesh, 0, 1), x, y, 0.45));
        } else {
          // 外殻斜めリブカット
          let t = lit + grain;
          if (Math.abs(v) > 0.65 && Math.abs(u) < 0.4) t -= 0.14;
          setPx(x, y, pick(R_BODY, t, x, y, 0.5));
        }
      }
    }
    // サイド金属アクセントビス
    setPx(cx + side * 2, cy - 19, R_ALU[4]);
    setPx(cx + side * 2, cy + 19, R_ALU[3]);
  }

  // 6. マイクブーム（左カップ下端から中央下へしなやかにカーブ）
  const micPts = [[37, 118], [41, 131], [54, 139], [68, 138]];
  tube(micPts, () => 2.8, R_BODY, 2);
  // 先端マイクヘッド（カプセル形状）
  for (let y = 132; y <= 143; y++) {
    for (let x = 67; x <= 84; x++) {
      const u = (x - 75.5) / 8.5, v = (y - 137.5) / 5;
      const d2 = u * u + v * v;
      if (d2 > 1) continue;
      const nz = Math.sqrt(1 - d2);
      const lit = clamp(0.18 + 0.8 * Math.max(0, -0.4 * u - 0.55 * v + 0.72 * nz), 0, 1);
      const mesh = ((x % 2 === 0) && (y % 2 === 0)) ? -0.18 : 0.04;
      setPx(x, y, pick(R_LEATHER, clamp(lit + mesh, 0, 1), x, y, 0.45));
    }
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 6; y < N - 6; y++) {
    for (let x = 6; x < N - 6; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(sprite);

    const pulse = 0.5 + 0.5 * Math.sin(ph);

    // 1. 両イヤーカップの青いLEDリング脈打ち＋回転ハイライト
    for (const [cx, cy, side] of cupCenters) {
      for (let y = cy - 18; y <= cy + 18; y++) {
        for (let x = cx - 12; x <= cx + 14; x++) {
          const rx = (x - cx - side * 2) / 9.5;
          const ry = (y - cy) / 15.5;
          const ring = Math.hypot(rx, ry);
          if (ring > 0.72 && ring < 1.05) {
            const ang = Math.atan2(ry, rx);
            const sweep = Math.max(0, Math.cos(ang - ph * 2));
            const core = 1 - Math.abs(ring - 0.88) / 0.17;
            const b = clamp(0.28 + core * 0.42 + pulse * 0.25 + sweep * 0.35, 0, 1);
            out[y * N + x] = pick(R_BLUE, b, x, y, 0.35);
          } else if (ring <= 0.72 && ring > 0.56 && ((x + y) & 1) === 0 && pulse > 0.4) {
            // リング内側へ漏れる微光
            out[y * N + x] = R_BLUE[0];
          }
        }
      }
      // 外部へ漂う音波アーク（2本・端との余裕を確保）
      for (let k = 0; k < 2; k++) {
        const prog = ((f / 48) + k * 0.5) % 1;
        const rad = 10 + prog * 11;
        const col = prog < 0.45 ? R_BLUE[4] : prog < 0.8 ? R_BLUE[2] : R_BLUE[0];
        const a0 = side < 0 ? Math.PI - 0.7 : -0.7;
        const steps = 16;
        for (let s = 0; s <= steps; s++) {
          const a = a0 + (s / steps) * 1.4;
          const wx = Math.round(cx + side * 6 + Math.cos(a) * rad);
          const wy = Math.round(cy + Math.sin(a) * (rad * 1.2));
          if (wx >= 14 && wx < N - 14 && wy >= 16 && wy < N - 16) {
            out[wy * N + wx] = col;
            out[wy * N + wx + (side < 0 ? -1 : 1)] = col;
          }
        }
      }
    }

    // 2. ヘッドバンド上部アクセントの微光移動
    const sheenIdx = 8 + Math.floor(((f % 24) / 24) * 16);
    const sa = Math.PI + (sheenIdx / 32) * Math.PI;
    const sx = Math.round(82 + Math.cos(sa) * 51);
    const sy = Math.round(68 + Math.sin(sa) * 51);
    out[sy * N + sx] = R_BLUE[5];
    out[sy * N + sx + 1] = R_BLUE[4];
    out[(sy + 1) * N + sx] = R_BLUE[3];

    // 3. マイク先端LED
    const mCol = pulse > 0.55 ? R_BLUE[5] : pulse > 0.25 ? R_BLUE[3] : R_BLUE[1];
    out[137 * N + 82] = mCol;
    out[138 * N + 82] = mCol;
    out[137 * N + 81] = R_BLUE[2];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_gaming_headset_hi;
},
function(){
const dev_sd_card_reader_hi = (() => {
  // SDカードリーダー　12fps・36コマ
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

  const R_ALU = R(["#343d52", "#4c5873", "#687694", "#8695b5", "#a7b6d4", "#cad7ed", "#e8effb", "#ffffff"]);
  const R_DARK = R(["#121622", "#1e2436", "#2c354d", "#3f4b6b", "#59688d"]);
  const R_BLUE = R(["#0b2c66", "#11469c", "#1a68d1", "#2c8cf5", "#5cb2ff", "#99d2ff", "#d6eeff"]);
  const R_GOLD = R(["#7a490c", "#b57414", "#e3a622", "#ffd24a", "#fff2a6"]);
  const R_LED = R(["#0a3869", "#1578c7", "#36bcff", "#a8eeff", "#f5feff"]);
  const OUT_COL = hex("#141524");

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
          if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
          const c = fn(x, y);
          if (c) {
            const i = y * N + x;
            base[i] = c;
            occ[i] = 1;
          }
        }
      }
    }
  }

  // 1. 右奥のUSBコネクタ突起（スッキリ収める）
  fillPoly([[134, 52], [148, 52], [148, 65], [134, 65]], (x, y) => {
    const v = (y - 52) / 13;
    let t = 0.68 - Math.abs(v - 0.35) * 0.68;
    if (x >= 146) t -= 0.2;
    return pick(R_ALU, t, x, y, 0.35);
  });
  fillPoly([[128, 49], [138, 49], [138, 68], [128, 68]], (x, y) => {
    const v = (y - 49) / 19;
    return pick(R_DARK, 0.55 - v * 0.36, x, y, 0.35);
  });

  // 2. 統合された3/4アルミ筐体（上面・右側面・正面がぴったり噛み合う角！）
  // 上面（左前30,52 -> 右前120,52 -> 右奥135,38 -> 左奥45,38）
  fillPoly([[45, 38], [135, 38], [120, 52], [30, 52]], (x, y) => {
    const u = (x - 30) / 105, v = (y - 38) / 14;
    const brush = (hash(0, y) - 0.5) * 0.09 + (hash(x, y) - 0.5) * 0.03;
    let t = 0.88 - u * 0.22 - v * 0.14 + brush;
    if (y === 38 || y === 39) t += 0.12;
    if (y === 52) t += 0.18;
    // 上面のスリム装飾ライン
    if (y === 45 && x >= 52 && x <= 116) t -= 0.14;
    return pick(R_ALU, t, x, y, 0.55);
  });

  // 右側面（右前120,52 -> 右奥135,38 -> 右奥下135,79 -> 右前下120,94）
  fillPoly([[120, 52], [135, 38], [135, 79], [120, 94]], (x, y) => {
    const u = (x - 120) / 15, v = (y - 38) / 56;
    const brush = (hash(x, 2) - 0.5) * 0.07;
    let t = 0.36 - u * 0.14 - v * 0.18 + brush;
    if (x === 120) t += 0.12;
    return pick(R_ALU, t, x, y, 0.45);
  });

  // 正面パネル（角が上面・側面と完全に一致！）
  fillPoly([[30, 52], [120, 52], [120, 94], [30, 94]], (x, y) => {
    const u = (x - 30) / 90, v = (y - 52) / 42;
    const brush = (hash(0, y) - 0.5) * 0.09 + (hash(x, y) - 0.5) * 0.03;
    let t = 0.72 - u * 0.18 - v * 0.3 + brush;
    if (y <= 54) t += 0.22;
    if (x <= 32) t += 0.14;
    if (y >= 92) t -= 0.22;
    if (x >= 118) t -= 0.14;
    // 右側ミニmicroSDスロット
    if (x >= 100 && x <= 114 && y >= 68 && y <= 72) {
      return y === 68 ? R_DARK[0] : y === 72 ? R_ALU[6] : R_DARK[1];
    }
    return pick(R_ALU, t, x, y, 0.6);
  });

  // ゴム足
  for (const [fx0, fx1] of [[38, 54], [98, 114]]) {
    for (let y = 94; y <= 98; y++) {
      for (let x = fx0; x <= fx1; x++) {
        base[y * N + x] = pick(R_DARK, y === 94 ? 0.26 : 0.12, x, y, 0.25);
        occ[y * N + x] = 1;
      }
    }
  }

  // SDスロット開口（正面中央左）
  const slotX0 = 38, slotX1 = 92, slotY0 = 66, slotY1 = 79;
  for (let y = slotY0 - 1; y <= slotY1 + 1; y++) {
    for (let x = slotX0 - 1; x <= slotX1 + 1; x++) {
      if (x < slotX0 || y < slotY0 || x > slotX1 || y > slotY1) {
        base[y * N + x] = (y < slotY0 || x < slotX0) ? R_ALU[1] : R_ALU[6];
      } else {
        base[y * N + x] = y < slotY0 + 3 ? R_DARK[0] : R_DARK[1];
      }
    }
  }

  // LEDハウジング（スロット右上）
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9) {
        base[(61 + dy) * N + (107 + dx)] = dx * dx + dy * dy > 4 ? R_ALU[1] : R_LED[0];
      }
    }
  }

  // 外周アウトライン
  const readerSprite = new Uint32Array(base);
  for (let y = 6; y < N - 6; y++) {
    for (let x = 6; x < N - 6; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) readerSprite[i] = OUT_COL;
    }
  }

  // 逆写像による欠けゼロ・高精細SDカード描画
  function drawSDCard(slide) {
    const topY = 68 - Math.round(slide * 0.9);
    const botY = topY + 62;
    const thick = 6;
    const bx0 = 20, bx1 = 104, by0 = 68, by1 = 142;
    const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
    const cBuf = new Uint32Array(bw * bh);
    const cOcc = new Uint8Array(bw * bh);

    for (let py = by0; py <= by1; py++) {
      const inTop = py >= topY && py <= botY;
      const inFront = py > botY && py <= botY + thick;
      if (!inTop && !inFront) continue;

      const vTop = (py - topY) / 62;
      const vUse = inTop ? vTop : 1.0;
      const skewX = Math.round(slide * 0.35 - vUse * 16);
      const lx = 41 + skewX;
      const rx = 90 + skewX;

      for (let px = bx0; px <= bx1; px++) {
        // 上面
        if (inTop && px >= lx && px <= rx) {
          const u = (px - lx) / (rx - lx);
          const v = vTop;
          // 右上角のSDカードらしい斜め切り欠き
          if (u > 0.84 && v < 0.14 && (u - 0.84) + (0.14 - v) > 0.13) continue;

          const grain = (hash(px, py) - 0.5) * 0.045;
          let t = 0.7 - u * 0.24 - v * 0.18 + grain;
          if (v < 0.05 || u < 0.04) t += 0.18;

          let col;
          if (v > 0.07 && v < 0.29 && u > 0.11 && u < 0.82) {
            const pIdx = ((u - 0.11) / 0.71) * 9;
            const frac = pIdx - Math.floor(pIdx);
            if (frac < 0.7) {
              const sheen = Math.sin((u * 9 + slide * 0.2) * Math.PI * 0.5);
              col = pick(R_GOLD, clamp(0.5 + sheen * 0.32 + (1 - v) * 0.2, 0, 1), px, py, 0.25);
            } else col = R_BLUE[0];
          } else if (u < 0.09 && v > 0.35 && v < 0.54) {
            col = pick(R_ALU, 0.7 - (v - 0.35) * 1.1, px, py, 0.25);
          } else if (v > 0.36 && v < 0.87 && u > 0.12 && u < 0.88) {
            if (v < 0.5) col = pick(R_ALU, 0.9 - u * 0.16, px, py, 0.3);
            else if (v < 0.54) col = R_BLUE[2];
            else col = pick(R_BLUE, 0.56 - u * 0.18 + (v < 0.7 ? 0.12 : -0.06), px, py, 0.4);
          } else {
            if (v > 0.92 && u > 0.34 && u < 0.66) t -= 0.18;
            col = pick(R_BLUE, t, px, py, 0.55);
          }
          const k = (py - by0) * bw + (px - bx0);
          cBuf[k] = col;
          cOcc[k] = 1;
          continue;
        }
        // 手前厚み
        if (inFront && px >= lx && px <= rx) {
          const d = (py - botY) / thick;
          const k = (py - by0) * bw + (px - bx0);
          cBuf[k] = pick(R_BLUE, 0.24 - d * 0.12, px, py, 0.3);
          cOcc[k] = 1;
          continue;
        }
        // 右側厚み
        const vSide = (py - topY - thick) / 62;
        if (py >= topY + 2 && py <= botY + thick) {
          const rxCurr = 90 + Math.round(slide * 0.35 - clamp(vTop, 0, 1) * 16);
          if (px > rxCurr && px <= rxCurr + 4 && vSide > -0.02 && vSide < 1.0) {
            const k = (py - by0) * bw + (px - bx0);
            cBuf[k] = pick(R_BLUE, 0.14 + (1 - (px - rxCurr) / 4) * 0.14, px, py, 0.3);
            cOcc[k] = 1;
          }
        }
      }
    }

    for (let j = 1; j < bh - 1; j++) {
      for (let i = 1; i < bw - 1; i++) {
        const k = j * bw + i;
        const dst = (by0 + j) * N + (bx0 + i);
        if (cOcc[k]) out[dst] = cBuf[k];
        else if (cOcc[k - 1] || cOcc[k + 1] || cOcc[k - bw] || cOcc[k + bw]) out[dst] = OUT_COL;
      }
    }
    // スロット口元の落ち影
    for (let x = slotX0; x <= slotX1; x++) out[68 * N + x] = R_DARK[0];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    let slide;
    if (f < 12) {
      const u = f / 12;
      slide = 16 * (u * u * (3 - 2 * u));
    } else if (f < 22) {
      slide = 16;
    } else {
      const u = (f - 22) / 14;
      slide = 16 * (1 - u * u * (3 - 2 * u));
    }

    out.set(readerSprite);
    drawSDCard(slide);

    const active = slide > 10;
    const ledLit = active ? 1 : (slide > 4 ? 0.45 : 0.08);
    const lx = 107, ly = 61;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 6) {
          out[(ly + dy) * N + (lx + dx)] = active
            ? (d2 <= 1 ? R_LED[4] : d2 <= 4 ? R_LED[3] : R_LED[2])
            : pick(R_LED, ledLit, lx + dx, ly + dy, 0.2);
        }
      }
    }
    if (f >= 13 && f <= 21) {
      const sp = [0, 2, 4, 5, 5, 4, 3, 2, 1][f - 13];
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_LED[4] : R_LED[2];
        out[ly * N + (lx + k)] = c;
        out[(ly + k) * N + lx] = c;
      }
    }

    const sheenX = 34 + f * 3.2;
    for (let y = 39; y <= 51; y++) {
      const gx = Math.round(sheenX + (y - 39) * 0.5);
      if (gx >= 36 && gx <= 126 && readerSprite[y * N + gx] !== 0 && readerSprite[y * N + gx] !== OUT_COL) {
        if (((gx + y) & 1) === 0 && out[y * N + gx] === R_ALU[4]) out[y * N + gx] = R_ALU[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_sd_card_reader_hi;
},
function(){
const dev_charging_dock_hi = (() => {
  // スマホ充電スタンド　12fps・48コマ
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

  const R_WHITE = R(["#4c5870", "#6c7a96", "#8d9cb8", "#b2bfd9", "#d2dcef", "#ebf0fa", "#f8faff", "#ffffff"]);
  const R_METAL = R(["#1b2130", "#293247", "#3d4a66", "#586787", "#7989ad", "#a4b3d4"]);
  const R_SCR = R(["#081426", "#0d1f3a", "#142e52", "#1b3f6e", "#26558f"]);
  const R_GREEN = R(["#0c4f31", "#168c52", "#27cc74", "#66f2a3", "#b8ffd6", "#edfff5"]);
  const R_BLUE = R(["#0d4b82", "#1988d6", "#4ac4ff", "#ade8ff", "#f0fbff"]);
  const OUT_COL = hex("#141526");

  function rrSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.max(Math.abs(x - cx) - (hw - r), 0);
    const qy = Math.max(Math.abs(y - cy) - (hh - r), 0);
    return Math.hypot(qx, qy) - r + Math.min(Math.max(Math.abs(x - cx) - (hw - r), Math.abs(y - cy) - (hh - r)), 0);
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
          if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
          const c = fn(x, y);
          if (c) {
            base[y * N + x] = c;
            occ[y * N + x] = 1;
          }
        }
      }
    }
  }

  // 1. 白スタンド背面支柱（右斜め後ろへ伸びる三角サポート）
  fillPoly([[98, 42], [116, 48], [126, 121], [108, 124]], (x, y) => {
    const u = (x - 98) / 28, v = (y - 42) / 82;
    const grain = (hash(x, y) - 0.5) * 0.04;
    return pick(R_WHITE, 0.38 - u * 0.2 - v * 0.14 + grain, x, y, 0.5);
  });
  // 右側ケーブルプラグ突起
  fillPoly([[122, 114], [134, 115], [134, 124], [122, 124]], (x, y) => {
    return pick(R_WHITE, 0.55 - (y - 114) * 0.05, x, y, 0.35);
  });

  // 2. スタンド下側ベースプレート（重厚で丸みある台座）
  fillPoly([[32, 125], [126, 125], [134, 134], [24, 134]], (x, y) => {
    const u = (x - 24) / 110, v = (y - 125) / 9;
    return pick(R_WHITE, 0.85 - u * 0.22 - v * 0.18, x, y, 0.5);
  });
  fillPoly([[24, 134], [134, 134], [134, 142], [24, 142]], (x, y) => {
    const v = (y - 134) / 8;
    const u = (x - 24) / 110;
    let t = 0.56 - v * 0.36 - u * 0.1;
    if (y === 134) t += 0.2;
    return pick(R_WHITE, t, x, y, 0.45);
  });

  // 3. スマートフォン本体（角度をつけて立てかけ）
  // 右側面厚み
  for (let y = 22; y <= 119; y++) {
    for (let x = 80; x <= 114; x++) {
      const d = rrSDF(x - 6, y, 79, 71, 30, 48, 10);
      if (d <= 0) {
        base[y * N + x] = pick(R_METAL, 0.22 - (x - 80) * 0.006, x, y, 0.35);
        occ[y * N + x] = 1;
      }
    }
  }
  // フロントフレーム
  for (let y = 21; y <= 119; y++) {
    for (let x = 44; x <= 110; x++) {
      const d = rrSDF(x, y, 77, 70, 30, 48, 10);
      if (d <= 0) {
        const i = y * N + x;
        occ[i] = 1;
        const u = (x - 47) / 60, v = (y - 22) / 96;
        let t = 0.55 - u * 0.2 - v * 0.16;
        if (d > -2.2) t = u + v < 1 ? 0.92 : 0.2;
        base[i] = pick(R_METAL, t, x, y, 0.45);
      }
    }
  }

  // 有機ELスクリーン内部
  const sx0 = 51, sy0 = 26, sx1 = 103, sy1 = 113;
  for (let y = sy0; y <= sy1; y++) {
    for (let x = sx0; x <= sx1; x++) {
      const d = rrSDF(x, y, 77, 69.5, 26, 43.5, 7);
      if (d <= 0) {
        const v = (y - sy0) / (sy1 - sy0);
        const u = (x - sx0) / (sx1 - sx0);
        let t = 0.22 + (1 - v) * 0.24 - u * 0.12;
        base[y * N + x] = pick(R_SCR, t, x, y, 0.45);
      }
    }
  }
  // 上部ダイナミックアイランド風ノッチ
  for (let y = 29; y <= 32; y++) {
    for (let x = 69; x <= 85; x++) {
      base[y * N + x] = R_METAL[0];
    }
  }
  base[30 * N + 82] = R_BLUE[2];
  // 下部ホームバー
  for (let x = 66; x <= 88; x++) base[109 * N + x] = R_WHITE[5];

  // 4. スタンド前面の白クレイドル（スマホ下端を支える顎部分）
  fillPoly([[38, 102], [116, 102], [122, 128], [32, 128]], (x, y) => {
    const u = (x - 32) / 90, v = (y - 102) / 26;
    const grain = (hash(x, y) - 0.5) * 0.03;
    let t = 0.84 - u * 0.24 - v * 0.22 + grain;
    if (y === 102 || y === 103) t += 0.14;
    if (y >= 124) t -= 0.16;
    // 左右のくびれシェード
    if (x < 44 || x > 110) t -= 0.1;
    // 中央のスリット影
    if (y >= 111 && y <= 114 && x >= 49 && x <= 105) {
      return y === 111 ? R_WHITE[2] : y === 114 ? R_WHITE[6] : R_WHITE[1];
    }
    return pick(R_WHITE, t, x, y, 0.5);
  });
  // クレイドル内縁の小さなスマホ影
  for (let x = 47; x <= 107; x++) {
    base[102 * N + x] = R_WHITE[3];
    base[103 * N + x] = R_WHITE[4];
  }

  // 外周アウトライン
  const sprite = new Uint32Array(base);
  for (let y = 6; y < N - 6; y++) {
    for (let x = 6; x < N - 6; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) sprite[i] = OUT_COL;
    }
  }
  for (let y = 6; y < N - 6; y++) {
    for (let x = 6; x < N - 6; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 136 && occ[i - N] && !occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // 充電稲妻ポリゴン（画面中央）
  const boltPts = [
    [82, 48], [67, 73], [77, 73], [72, 92], [89, 66], [79, 66]
  ];
  function inPoly(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if ((ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay)) c = !c;
    }
    return c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    out.set(sprite);

    const cx = 77, cy = 70;

    // 1. 画面上の同心円チャージリング（外へ拡散しながら脈打つ）
    for (let y = 40; y <= 100; y++) {
      for (let x = 52; x <= 102; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 22 && d < 24.4) {
          // ベースリング＋回転ハイライト
          const ang = Math.atan2(y - cy, x - cx);
          const prog = ((ang + Math.PI) / (Math.PI * 2) - f / 48 + 2) % 1;
          out[y * N + x] = prog < 0.3 ? R_GREEN[4] : prog < 0.65 ? R_GREEN[2] : R_GREEN[0];
        } else if (d < 22 && d > 15 && ((x + y) & 1) === 0 && pulse > 0.3) {
          // 内側ソフトグロー
          const ringR = 14 + ((f / 24) % 1) * 8;
          if (Math.abs(d - ringR) < 1.6) out[y * N + x] = R_GREEN[2];
        }
      }
    }

    // 2. 中央の立体グリーン稲妻アイコン（脈打ち発光）
    for (let y = 46; y <= 94; y++) {
      for (let x = 64; x <= 92; x++) {
        if (!inPoly(boltPts, x + 0.5, y + 0.5)) continue;
        const v = (y - 48) / 44;
        const u = (x - 67) / 22;
        const lit = clamp(0.45 + (1 - v) * 0.34 - u * 0.16 + pulse * 0.32, 0, 1);
        out[y * N + x] = pick(R_GREEN, lit, x, y, 0.35);
      }
    }
    // 稲妻内部の白いキラ芯
    if (pulse > 0.45) {
      for (let y = 60; y <= 76; y++) {
        for (let x = 73; x <= 82; x++) {
          if (inPoly(boltPts, x + 0.5, y + 0.5) && x >= 75 && x <= 79 && y >= 66 && y <= 72) {
            out[y * N + x] = R_GREEN[5];
          }
        }
      }
    }

    // 3. 画面上部に浮かぶ充電バー（3セグメントが順に点灯）
    const level = 1 + (Math.floor(f / 12) % 3);
    for (let s = 0; s < 3; s++) {
      const bx0 = 67 + s * 7;
      const lit = s < level;
      for (let y = 100; y <= 103; y++) {
        for (let x = bx0; x <= bx0 + 4; x++) {
          out[y * N + x] = lit ? (y === 100 ? R_GREEN[4] : R_GREEN[2]) : R_SCR[3];
        }
      }
    }

    // 4. 画面を横切る斜めガラス光沢
    const band = 20 + f * 3.0;
    for (let y = sy0 + 2; y <= sy1 - 2; y++) {
      const gx = Math.round(band + (y - sy0) * 0.52);
      for (let w = 0; w < 5; w++) {
        const x = gx + w;
        if (x < sx0 + 2 || x > sx1 - 2) continue;
        const cur = out[y * N + x];
        if ((w === 1 || w === 2) && ((x + y) & 1) === 0 && (cur === R_SCR[0] || cur === R_SCR[1] || cur === R_SCR[2])) {
          out[y * N + x] = R_SCR[4];
        }
      }
    }

    // 5. スタンド下部の青いLEDインジケーターバー（中央から波打つ）
    for (let x = 58; x <= 98; x++) {
      const dist = Math.abs(x - 78) / 20;
      const wave = clamp(1 - dist * 0.75 + (pulse - 0.5) * 0.7, 0, 1);
      const col = pick(R_BLUE, wave, x, 138, 0.25);
      out[137 * N + x] = col;
      out[138 * N + x] = pick(R_BLUE, clamp(wave + 0.15, 0, 1), x, 139, 0.2);
      // 下エッジへの光反射
      if (wave > 0.65 && ((x & 1) === 0)) out[139 * N + x] = R_BLUE[1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_charging_dock_hi;
},
function(){
const dev_wifi_router_hi = (() => {
  // Wi-Fiルーター　12fps・48コマ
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

  const R_WHITE = R(["#4c5870", "#6c7a96", "#8d9cb8", "#b2bfd9", "#d4deef", "#edf2fb", "#f8faff", "#ffffff"]);
  const R_ANT = R(["#121624", "#1f263b", "#2f3a54", "#465475", "#67769c", "#95a4c7"]);
  const R_PANEL = R(["#0e121f", "#182033", "#26314a", "#394869"]);
  const R_GREEN = R(["#0c4f2e", "#179451", "#38e07c", "#9effc2", "#ebfff3"]);
  const R_BLUE = R(["#0e5c94", "#1c98e0", "#5ad0ff", "#b8efff", "#f0fdff"]);
  const OUT_COL = hex("#141526");

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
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
          const c = fn(x, y);
          if (c) setPx(x, y, c);
        }
      }
    }
  }

  // 1. 二本の黒いアンテナ（根元の丸ヒンジ＋上へやや細くなる円筒）
  const antSpecs = [
    { x0: 44, y0: 94, x1: 52, y1: 38, tip: [52, 36] },
    { x0: 120, y0: 94, x1: 112, y1: 38, tip: [112, 36] }
  ];
  for (const a of antSpecs) {
    const dx = a.x1 - a.x0, dy = a.y1 - a.y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    for (let y = 32; y <= 98; y++) {
      for (let x = a.x0 - 16; x <= a.x0 + 16; x++) {
        const t = (x - a.x0) * ux + (y - a.y0) * uy;
        if (t < -3 || t > len + 3) continue;
        const s = (x - a.x0) * nx + (y - a.y0) * ny;
        const u = clamp(t / len, 0, 1);
        const rad = t > len ? 4.2 * Math.sqrt(Math.max(0, 1 - ((t - len) / 3) ** 2)) : 6.0 - u * 1.9;
        if (Math.abs(s) > rad) continue;
        const nu = s / Math.max(0.5, rad);
        const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
        let lit = clamp(0.18 + 0.52 * (-nu) + 0.34 * nz, 0, 1);
        // 根元のリブ溝と上部カラーアクセント
        if (t < 18 && (Math.floor(t) % 4 === 0)) lit -= 0.16;
        if (t > len - 6 && t < len - 3) lit += 0.2;
        setPx(x, y, pick(R_ANT, lit, x, y, 0.45));
      }
    }
    // 根元の関節丸ボス
    for (let dy2 = -6; dy2 <= 6; dy2++) {
      for (let dx2 = -6; dx2 <= 6; dx2++) {
        if (dx2 * dx2 + dy2 * dy2 <= 36) {
          const nu = dx2 / 6, nv = dy2 / 6, nz = Math.sqrt(Math.max(0, 1 - nu * nu - nv * nv));
          setPx(a.x0 + dx2, a.y0 + dy2, pick(R_ANT, 0.2 + 0.72 * Math.max(0, -0.4 * nu - 0.5 * nv + 0.7 * nz), a.x0 + dx2, a.y0 + dy2, 0.35));
        }
      }
    }
  }

  // 2. ルーター本体の天面（手前に傾斜したクリーンなホワイトデッキ）
  fillPoly([[28, 86], [136, 86], [146, 112], [18, 112]], (x, y) => {
    const u = (x - 18) / 128, v = (y - 86) / 26;
    const grain = (hash(x, y) - 0.5) * 0.035;
    let t = 0.9 - u * 0.22 - v * 0.16 + grain;
    if (y === 86 || y === 87) t += 0.1;
    // 天面放熱スリット（整然としたルーバー列）
    if (y >= 92 && y <= 104 && x >= 34 && x <= 130) {
      const m = (x - 34) % 8;
      if (m < 3) return y === 92 ? R_ANT[0] : pick(R_ANT, 0.2 + (y - 92) * 0.015, x, y, 0.3);
      if (m === 3) t -= 0.12;
      else if (m === 7) t += 0.08;
    }
    return pick(R_WHITE, t, x, y, 0.5);
  });

  // 3. ルーター正面パネル（角丸感のある厚いボディ）
  fillPoly([[18, 112], [146, 112], [144, 134], [20, 134]], (x, y) => {
    const u = (x - 18) / 128, v = (y - 112) / 22;
    const grain = (hash(x, y) - 0.5) * 0.03;
    let t = 0.72 - u * 0.18 - v * 0.26 + grain;
    if (y <= 114) t += 0.22;
    if (y >= 132) t -= 0.18;
    // 左〜中央に凹型ステータスLEDバー
    if (y >= 119 && y <= 127 && x >= 28 && x <= 136) {
      if (y === 119 || x === 28) return R_WHITE[2];
      if (y === 127 || x === 136) return R_WHITE[6];
      return pick(R_PANEL, 0.22 + (1 - (y - 120) / 6) * 0.2, x, y, 0.35);
    }
    return pick(R_WHITE, t, x, y, 0.5);
  });

  // 右下角の小さなWPS丸ボタン
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(126 + dx, 123 + dy, R_WHITE[4]);
    }
  }

  // 4. ゴム足
  for (const [fx0, fx1] of [[28, 42], [122, 136]]) {
    for (let y = 134; y <= 138; y++) {
      for (let x = fx0; x <= fx1; x++) {
        setPx(x, y, pick(R_PANEL, y === 134 ? 0.3 : 0.1, x, y, 0.2));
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
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 132 && occ[i - N] && !occ[i + N]) sprite[i] = OUT_COL;
    }
  }

  // 3つのステータスLED座標
  const leds = [46, 66, 86];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(sprite);

    // 1. 3つの緑色ステータスランプが交互にリズミカル点滅
    for (let k = 0; k < 3; k++) {
      const lx = leds[k], ly = 123;
      const phase = (f + k * 16) % 48;
      const bright = phase < 18 ? 1 : phase < 26 ? 0.55 : 0.12;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.abs(dx) / 4 + Math.abs(dy) / 2;
          if (d <= 1.2) {
            out[(ly + dy) * N + (lx + dx)] = pick(R_GREEN, clamp(bright - d * 0.22, 0, 1), lx + dx, ly + dy, 0.2);
          }
        }
      }
      if (bright > 0.8) {
        out[ly * N + lx] = R_GREEN[4];
        out[ly * N + lx - 1] = R_GREEN[4];
        out[ly * N + lx + 1] = R_GREEN[3];
        // パネル表面の微細な反射光
        if (k === 1 || k === 0) out[126 * N + lx] = R_GREEN[1];
      }
    }

    // 2. 両アンテナ先端の小さな電波発信スパーク＋波紋アーク
    const spark = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / 24);
    for (let s = 0; s < 2; s++) {
      const cx = antSpecs[s].tip[0], cy = antSpecs[s].tip[1];
      const col = spark > 0.55 ? R_BLUE[4] : R_BLUE[2];
      out[cy * N + cx] = col;
      out[(cy - 1) * N + cx] = col;
      out[cy * N + cx + (s === 0 ? -1 : 1)] = col;

      // 左右外側に広がる2重〜3重の電波アーク（キャンバス端に触れない安全距離）
      for (let k = 0; k < 3; k++) {
        const prog = ((f / 48) + k / 3 + s * 0.15) % 1;
        const rad = 10 + prog * 24;
        const aCol = prog < 0.35 ? R_BLUE[4] : prog < 0.72 ? R_BLUE[2] : R_BLUE[0];
        const aStart = s === 0 ? Math.PI * 0.88 : -Math.PI * 0.5;
        const aSpan = Math.PI * 0.62;
        const steps = 20;
        for (let i = 0; i <= steps; i++) {
          const ang = aStart + (i / steps) * aSpan;
          const ax = Math.round(cx + Math.cos(ang) * rad);
          const ay = Math.round(cy + Math.sin(ang) * rad);
          if (ax >= 12 && ax < N - 12 && ay >= 10 && ay < N - 12) {
            out[ay * N + ax] = aCol;
            if (prog < 0.6) out[ay * N + ax + (s === 0 ? -1 : 1)] = aCol;
          }
        }
      }
    }

    // 3. 白天面を横切る柔らかな光沢移動
    const sx = 24 + f * 2.6;
    for (let x = Math.floor(sx); x <= Math.floor(sx) + 5; x++) {
      if (x >= 30 && x <= 134 && sprite[88 * N + x] !== OUT_COL) {
        out[87 * N + x] = R_WHITE[7];
        out[88 * N + x] = R_WHITE[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_wifi_router_hi;
},
function(){
const dev_mirrorless_camera_hi = (() => {
  // ミラーレスカメラ　12fps・36コマ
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

  const R_SILVER = R(["#475166", "#64708a", "#8593ad", "#a8b5cf", "#cad5e8", "#e8eef7", "#ffffff"]);
  const R_LEATHER = R(["#0e101c", "#181d2e", "#242a40", "#333b57", "#485273", "#647094"]);
  const R_BARREL = R(["#111421", "#1d2236", "#2c344f", "#3f496b", "#57658c", "#7b8bb5"]);
  const R_RED = R(["#6e121e", "#a81d2d", "#de3141", "#ff626e", "#ffadb3"]);
  const R_GLASS = R(["#070b1a", "#0d1a3d", "#143069", "#1d529e", "#3688d6", "#7cc7ff", "#dff4ff"]);
  const R_COAT = R(["#29164f", "#562d9e", "#8f5ce0", "#c49eff"]);
  const R_GREEN = R(["#147044", "#2ee687", "#c4ffdf"]);
  const OUT_COL = hex("#100f1c");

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

  // 1. トッププレート上部のアクセサリー（赤いシャッター・モードダイヤル・ホットシュー）
  // 赤いシャッターボタン（左上・クラシック位置）
  for (let y = 37; y <= 46; y++) {
    for (let x = 29; x <= 46; x++) {
      const u = (x - 37.5) / 8.5, v = (y - 41.5) / 4.5;
      if (u * u + v * v <= 1.0 && y <= 45) {
        const lit = clamp(0.45 - u * 0.35 - v * 0.3, 0, 1);
        setPx(x, y, pick(R_RED, lit, x, y, 0.3));
      }
    }
  }
  // モードダイヤル（ローレット溝付きシルバー）
  for (let y = 34; y <= 46; y++) {
    for (let x = 104; x <= 128; x++) {
      const u = (x - 116) / 12;
      const knurl = ((x % 3) === 0) ? -0.18 : 0.08;
      let t = 0.72 - u * 0.25 + knurl;
      if (y === 34 || y === 35) t += 0.16;
      setPx(x, y, pick(R_SILVER, t, x, y, 0.35));
    }
  }
  // 軍艦部中央ペンタ風プリズム・ホットシュー台
  for (let y = 36; y <= 47; y++) {
    for (let x = 60; x <= 100; x++) {
      const inset = y < 40 ? (40 - y) * 1.4 : 0;
      if (x < 60 + inset || x > 100 - inset) continue;
      const u = (x - 60) / 40;
      let t = 0.78 - u * 0.24 - (y - 36) * 0.025 + (hash(0, y) - 0.5) * 0.05;
      if (x >= 72 && x <= 88 && y <= 40) t = y <= 38 ? 0.22 : 0.55;
      setPx(x, y, pick(R_SILVER, t, x, y, 0.4));
    }
  }

  // 2. カメラメインボディ（角丸クラシック筐体）
  for (let y = 44; y <= 130; y++) {
    for (let x = 19; x <= 145; x++) {
      const d = rrSDF(x, y, 82, 87, 61, 41, 10);
      if (d > 0) continue;
      const u = (x - 21) / 122, v = (y - 46) / 82;

      // 上部シルバー軍艦部（y < 64）
      if (y < 64) {
        const brush = (hash(0, y) - 0.5) * 0.09 + (hash(x, y) - 0.5) * 0.03;
        let t = 0.84 - u * 0.24 - (y - 46) / 18 * 0.22 + brush;
        if (d > -2.5) t += u < 0.5 ? 0.14 : -0.18;
        if (y === 63) t -= 0.28;
        setPx(x, y, pick(R_SILVER, t, x, y, 0.55));
      } else if (y >= 120) {
        // 下部シルバーベースプレート
        const brush = (hash(0, y) - 0.5) * 0.08;
        let t = 0.62 - u * 0.22 - (y - 120) * 0.04 + brush;
        if (y === 120) t += 0.2;
        setPx(x, y, pick(R_SILVER, t, x, y, 0.45));
      } else {
        // 中央シボ革レザーレット貼り（細かい粒子凹凸テクスチャ！）
        const pebble = ((hash(x, y) + hash(x >> 1, y >> 1)) * 0.5 - 0.5) * 0.34;
        let t = 0.42 - u * 0.18 - (v - 0.22) * 0.2 + pebble;
        // 右手グリップ部の隆起ハイライト
        if (x < 46) {
          const g = Math.sin((x - 21) / 25 * Math.PI);
          t += g * 0.22;
        }
        setPx(x, y, pick(R_LEATHER, t, x, y, 0.5));
      }
    }
  }

  // 右上の小さなファインダー窓＆AF補助光ランプ
  for (let y = 50; y <= 59; y++) {
    for (let x = 112; x <= 130; x++) {
      if (x === 112 || y === 50 || x === 130 || y === 59) setPx(x, y, R_LEATHER[0]);
      else setPx(x, y, pick(R_GLASS, 0.2 + (1 - (y - 50) / 9) * 0.35 - (x - 112) * 0.015, x, y, 0.3));
    }
  }
  setPx(116, 53, R_GLASS[6]); setPx(117, 53, R_GLASS[5]);

  // ストラップ金具（左右耳）
  for (const sx of [16, 146]) {
    for (let y = 66; y <= 76; y++) {
      for (let x = sx; x <= sx + 3; x++) {
        setPx(x, y, pick(R_SILVER, 0.7 - (y - 66) * 0.04, x, y, 0.3));
      }
    }
  }
  // 小さな銀のレンズ脱着ボタン
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (dx * dx + dy * dy <= 9) setPx(126 + dx, 108 + dy, pick(R_SILVER, 0.7 - dy * 0.08 - dx * 0.08, 126 + dx, 108 + dy, 0.2));
  }

  // 3. 大口径ミラーレスレンズ（段付き鏡筒＋ローレット＋多層コートガラス）
  const lx = 84, ly = 92;
  for (let y = ly - 44; y <= ly + 44; y++) {
    for (let x = lx - 44; x <= lx + 44; x++) {
      const dx = x - lx, dy = y - ly;
      const r = Math.hypot(dx, dy);
      if (r > 38) continue;
      const ang = Math.atan2(dy, dx);
      const nx = dx / 38, ny = dy / 38;
      const baseLit = clamp(0.28 + 0.56 * (-0.5 * nx - 0.55 * ny + 0.6), 0, 1);

      if (r > 33) {
        // 銀色マウントベゼルリング
        setPx(x, y, pick(R_SILVER, baseLit + (r > 36 ? -0.15 : 0.14), x, y, 0.45));
      } else if (r > 26) {
        // 黒いローレットフォーカスリング（放射状ギザギザ凹凸！）
        const knurl = Math.sin(ang * 44) > 0.15 ? 0.16 : -0.16;
        setPx(x, y, pick(R_BARREL, baseLit * 0.9 + knurl, x, y, 0.4));
      } else if (r > 23) {
        // 内側ステップリング＋細い銀ライン
        setPx(x, y, r > 24.6 ? R_SILVER[4] : R_BARREL[0]);
      } else if (r > 20) {
        // レンズフード内壁遮光溝
        setPx(x, y, pick(R_BARREL, 0.18 + (r - 20) * 0.06, x, y, 0.3));
      } else {
        // 曲面光学ガラス玉（ベースは深いサファイア〜シアン）
        const gr = r / 20;
        const gz = Math.sqrt(Math.max(0, 1 - gr * gr));
        let t = 0.22 + (1 - gr) * 0.12 + Math.max(0, -0.45 * nx - 0.55 * ny) * 0.38;
        if (gr > 0.85) t -= 0.18;
        if (gr < 0.36) {
          // 中央の絞り奥闇＋微小コーティング反射
          setPx(x, y, pick(R_COAT, 0.15 + (0.36 - gr) * 0.5, x, y, 0.3));
        } else {
          setPx(x, y, pick(R_GLASS, t + gz * 0.08, x, y, 0.45));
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(sprite);

    // 1. レンズガラス面を斜めに走る光沢とパープルコーティング反射
    const band = -26 + (f / 36) * 56;
    for (let y = ly - 20; y <= ly + 20; y++) {
      for (let x = lx - 20; x <= lx + 20; x++) {
        const dx = x - lx, dy = y - ly;
        const r = Math.hypot(dx, dy);
        if (r >= 19.5) continue;
        // 常設の丸い光学窓ハイライト（左上＋右下カウンター反射）
        const dHL1 = Math.hypot(dx + 8, dy + 8);
        const dHL2 = Math.hypot(dx - 8, dy - 7);
        if (dHL1 < 3.4) {
          out[y * N + x] = dHL1 < 1.8 ? R_GLASS[6] : R_GLASS[5];
          continue;
        }
        if (dHL2 < 2.2) {
          out[y * N + x] = R_COAT[3];
          continue;
        }
        // スイーピング反射リボン
        const diag = dx * 0.72 + dy * 0.69 - band;
        if (Math.abs(diag) < 4.5 && r > 6) {
          if (Math.abs(diag) < 1.6) out[y * N + x] = R_GLASS[6];
          else if (diag > 0) out[y * N + x] = R_GLASS[4];
          else out[y * N + x] = R_COAT[2];
        }
      }
    }

    // 2. AF補助光ランプ（小さな緑〜白点灯）
    const ledOn = (f >= 6 && f <= 20);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) {
          out[(70 + dy) * N + (46 + dx)] = ledOn
            ? (dx * dx + dy * dy <= 1 ? R_GREEN[2] : R_GREEN[1])
            : R_GREEN[0];
        }
      }
    }

    // 3. 赤いシャッターボタンの小さな金属きらめき
    if (f >= 10 && f <= 16) {
      const sp = [0, 1, 2, 3, 2, 1, 0][f - 10];
      for (let k = -sp; k <= sp; k++) {
        out[39 * N + (36 + k)] = R_RED[4];
        out[(39 + k) * N + 36] = R_RED[4];
      }
    }

    // 4. レンズ左上のきらり十字スター
    if (f >= 14 && f <= 24) {
      const sp = [0, 2, 4, 6, 7, 6, 4, 3, 2, 1, 0][f - 14];
      const sx = lx - 9, sy = ly - 9;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 3 ? R_GLASS[6] : R_GLASS[4];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_mirrorless_camera_hi;
},
function(){
const street_crosswalk_button_hi = (() => {
  // 横断押しボタン箱　12fps・40コマ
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

  const R_YEL = R(["#6e3b08", "#a8610e", "#d68c16", "#f2b222", "#ffd247", "#ffe680", "#fff4b8"]);
  const R_POLE = R(["#2f384a", "#48546b", "#66748f", "#8897b3", "#aebcd4", "#d6e0f0", "#f2f6fc"]);
  const R_DARK = R(["#121826", "#1d263b", "#2d3a57", "#425275"]);
  const R_BLUE = R(["#082447", "#0d3e75", "#1769b5", "#2ba8ed", "#75dcff", "#d4f6ff"]);
  const R_BTN = R(["#6b180e", "#a82d16", "#d94b21", "#f57333", "#ffa45e", "#ffd3a3"]);
  const OUT_COL = hex("#221712");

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

  // 1. 右側の亜鉛メッキ鋼ポール（円筒メタルシェーディング）
  for (let y = 14; y <= 148; y++) {
    for (let x = 104; x <= 128; x++) {
      const u = (x - 116) / 12;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      const speck = (hash(x, y) - 0.5) * 0.08 + (hash(0, y) - 0.5) * 0.05;
      // 塗装ポール特有の縦方向の反射帯（左寄りにピーク）
      let lit = clamp(0.18 + 0.65 * Math.cos((u + 0.42) * 1.45) + 0.16 * nz + speck, 0, 1);
      if (y <= 17 || y >= 145) lit -= 0.14;
      setPx(x, y, pick(R_POLE, lit, x, y, 0.55));
    }
  }
  // ポールを巻く上下マウントバンド金具
  for (const by of [44, 118]) {
    for (let y = by - 5; y <= by + 5; y++) {
      for (let x = 90; x <= 130; x++) {
        const u = (x - 116) / 14;
        const v = (y - by) / 5;
        let t = x > 102 ? 0.25 + 0.6 * Math.cos((u + 0.35) * 1.35) : 0.48 - v * 0.2;
        if (y === by - 5) t += 0.16;
        if (y === by + 5) t -= 0.2;
        setPx(x, y, pick(R_POLE, t, x, y, 0.4));
      }
    }
    // 六角ボルト頭
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) setPx(100 + dx, by + dy, dy < 0 ? R_POLE[5] : R_POLE[1]);
    }
  }

  // 2. 黄色い箱の右側面厚み（3/4立体）
  for (let y = 26; y <= 138; y++) {
    for (let x = 66; x <= 99; x++) {
      const d = rrSDF(x - 10, y, 64, 82, 26, 54, 8);
      if (d <= 0) {
        const v = (y - 28) / 108;
        const speck = (hash(x, y) - 0.5) * 0.06;
        setPx(x, y, pick(R_YEL, 0.26 - v * 0.16 + speck, x, y, 0.45));
      }
    }
  }

  // 3. 黄色い箱の正面（温かみある山吹〜レモンイエロー塗装）
  for (let y = 24; y <= 138; y++) {
    for (let x = 35; x <= 92; x++) {
      const d = rrSDF(x, y, 63, 81, 27, 55, 8);
      if (d > 0) continue;
      const u = (x - 36) / 54, v = (y - 26) / 110;
      const paint = (hash(x, y) - 0.5) * 0.055;
      let t = 0.78 - u * 0.22 - v * 0.24 + paint;
      // 縁の立体面取りベベル
      if (d > -3.2) {
        t = (u + v < 1.0) ? 0.96 : 0.34;
      } else if (d > -5.5) {
        t += (u + v < 1.0) ? 0.12 : -0.14;
      }
      // 内側プレートの凹み溝
      const innerD = rrSDF(x, y, 63, 81, 21, 49, 5);
      if (innerD > -1.2 && innerD <= 0.4) t = u + v < 1 ? 0.3 : 0.9;
      setPx(x, y, pick(R_YEL, t, x, y, 0.6));
    }
  }

  // 四隅の小さなマイナスネジ頭
  for (const [rx, ry] of [[44, 34], [82, 34], [44, 128], [82, 128]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(rx + dx, ry + dy, dy === 0 ? R_YEL[0] : pick(R_POLE, 0.62 - dx * 0.1, rx + dx, ry + dy, 0.2));
    }
  }

  // 4. 上部の雨よけ庇＆待機表示窓枠（文字なし）
  for (let y = 41; y <= 76; y++) {
    for (let x = 44; x <= 82; x++) {
      const d = rrSDF(x, y, 63, 58.5, 19, 17, 4);
      if (d > 0) continue;
      if (d > -2.5) {
        setPx(x, y, y < 58 ? R_DARK[0] : R_YEL[5]);
      } else {
        setPx(x, y, pick(R_BLUE, 0.1 + (1 - (y - 44) / 28) * 0.12, x, y, 0.35));
      }
    }
  }

  // 5. 下部の丸押しボタン台座カラー（くぼみリング）
  const bx = 63, by = 107;
  for (let y = by - 22; y <= by + 22; y++) {
    for (let x = bx - 22; x <= bx + 22; x++) {
      const r = Math.hypot(x - bx, y - by);
      if (r <= 19.5 && r >= 14) {
        const nx = (x - bx) / 19.5, ny = (y - by) / 19.5;
        let t = 0.56 - 0.32 * nx - 0.38 * ny;
        if (r < 16) t = 0.14;
        setPx(x, y, pick(R_DARK, t, x, y, 0.35));
      } else if (r < 14) {
        setPx(x, y, R_DARK[0]);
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 40) + 40) % 40;
    out.set(sprite);

    // 押し込み周期：f=8..14で押し込み、14..28で待機窓点灯、28..35で戻る
    let press = 0;
    if (f >= 6 && f < 12) press = (f - 6) / 6;
    else if (f >= 12 && f < 22) press = 1;
    else if (f >= 22 && f < 28) press = 1 - (f - 22) / 6;

    const lit = (f >= 10 && f < 32)
      ? (f < 14 ? (f - 10) / 4 : f > 26 ? (32 - f) / 6 : 1)
      : 0;

    // 1. 丸い押しボタン（押されると少し右下へ沈み・エッジ影が薄くなる）
    const offY = Math.round(press * 2.4);
    const btnR = 13.5 - press * 0.7;
    for (let y = by - 16; y <= by + 16; y++) {
      for (let x = bx - 16; x <= bx + 16; x++) {
        const dx = x - bx, dy = y - (by + offY);
        const r = Math.hypot(dx, dy);
        if (r > btnR) continue;
        const nu = dx / btnR, nv = dy / btnR;
        const nz = Math.sqrt(Math.max(0, 1 - nu * nu - nv * nv));
        let t = 0.16 + 0.86 * Math.max(0, -0.45 * nu - 0.56 * nv + 0.69 * nz);
        if (press > 0.5) t += 0.1;
        out[y * N + x] = pick(R_BTN, t, x, y, 0.5);
      }
    }
    // ボタン中央のリング凹み模様と光沢ハイライト
    for (let a = 0; a < 24; a++) {
      const ang = a * Math.PI * 2 / 24;
      const rx = Math.round(bx + Math.cos(ang) * 7.5);
      const ry = Math.round(by + offY + Math.sin(ang) * 7.5);
      out[ry * N + rx] = press > 0.5 ? R_BTN[5] : R_BTN[4];
    }
    out[(by + offY - 5) * N + (bx - 5)] = R_BTN[5];
    out[(by + offY - 5) * N + (bx - 4)] = R_BTN[5];
    out[(by + offY - 4) * N + (bx - 5)] = R_BTN[5];

    // 2. 上部青い待機表示窓（点灯時は鮮やかに輝くシアンブルー＋中央の光バー）
    for (let y = 45; y <= 72; y++) {
      for (let x = 48; x <= 78; x++) {
        const d = rrSDF(x, y, 63, 58.5, 15, 13.5, 2.5);
        if (d > 0) continue;
        if (lit > 0.05) {
          const dist = Math.hypot((x - 63) / 15, (y - 58.5) / 13.5);
          const pulse = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / 10);
          let t = clamp(0.28 + lit * (0.68 - dist * 0.35 + pulse * 0.14), 0, 1);
          // 待機窓の中の光る横線ピクト（文字なし）
          if (y >= 54 && y <= 57 && x >= 54 && x <= 72) t = clamp(t + 0.3, 0, 1);
          if (y >= 61 && y <= 63 && x >= 57 && x <= 69) t = clamp(t + 0.25, 0, 1);
          out[y * N + x] = pick(R_BLUE, t, x, y, 0.35);
        } else {
          // 消灯時もガラスらしい斜め reflection をうっすら表示
          const diag = (x - 48) + (y - 45) * 0.8;
          out[y * N + x] = (diag > 12 && diag < 18) ? R_BLUE[1] : R_BLUE[0];
        }
      }
    }

    // 点灯ピーク時のガラスきらめき
    if (lit > 0.7 && f >= 12 && f <= 20) {
      const sp = [0, 2, 3, 4, 4, 3, 2, 1, 0][f - 12];
      const sx = 54, sy = 50;
      for (let k = -sp; k <= sp; k++) {
        out[sy * N + (sx + k)] = R_BLUE[5];
        out[(sy + k) * N + sx] = R_BLUE[5];
      }
    }

    // 下部の押しボタン枠外側に一瞬の白い押下波紋
    if (f >= 11 && f <= 16) {
      const rr = 18 + (f - 11) * 1.4;
      for (let a = 0; a < 20; a++) {
        const ang = a * Math.PI * 2 / 20;
        const rx = Math.round(bx + Math.cos(ang) * rr);
        const ry = Math.round(by + Math.sin(ang) * rr);
        if (rx >= 36 && rx <= 90 && ry >= 82 && ry <= 134 && (a & 1) === 0) {
          out[ry * N + rx] = R_YEL[6];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_crosswalk_button_hi;
},
function(){
const street_postbox_red_hi = (() => {
  // 赤い郵便ポスト　12fps・48コマ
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

  const R_RED = R(["#470b14", "#73111c", "#a31823", "#cf252a", "#eb413b", "#fa6b57", "#ffa48e", "#ffd4c7"]);
  const R_WHITE = R(["#7a7f96", "#a8aec4", "#d1d6e6", "#edf0f7", "#ffffff"]);
  const R_DARK = R(["#12121e", "#202233", "#32364d", "#4a506e", "#6d7494"]);
  const R_PAPER = R(["#8a92a8", "#bcc3d6", "#e1e6f2", "#f5f7fc", "#ffffff"]);
  const R_GOLD = R(["#b57414", "#f0ba2e", "#fff4ad"]);
  const OUT_COL = hex("#260c14");

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || iy < 6 || ix >= N - 6 || iy >= N - 6) return;
    const i = iy * N + ix;
    base[i] = c;
    occ[i] = 1;
  }

  const cx = 86;

  // 1. 下端の黒い鋳鉄台座リング
  for (let y = 132; y <= 145; y++) {
    for (let x = 44; x <= 128; x++) {
      const u = (x - cx) / 40, v = (y - 138) / 7;
      if (u * u + v * v <= 1.0 && y >= 134) {
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let t = 0.16 + 0.56 * Math.cos((u + 0.35) * 1.4) + 0.1 * nz;
        if (y >= 142) t -= 0.16;
        setPx(x, y, pick(R_DARK, t, x, y, 0.4));
      }
    }
  }

  // 2. 広がる赤いスカート裾台座（レトロな円柱ベース）
  for (let y = 116; y <= 139; y++) {
    const v = (y - 116) / 23;
    const halfW = 30 + Math.pow(v, 1.3) * 9;
    for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
      const u = (x - cx) / halfW;
      const speck = (hash(x, y) - 0.5) * 0.06;
      let t = 0.24 + 0.58 * Math.cos((u + 0.4) * 1.45) + speck;
      if (y <= 119) t += 0.18;
      if (y >= 136) t -= 0.2;
      setPx(x, y, pick(R_RED, t, x, y, 0.55));
    }
  }

  // 3. 円筒胴体（光沢エナメル赤＋白い帯＋〒風マーク）
  for (let y = 52; y <= 117; y++) {
    const halfW = 30.5;
    for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
      const u = (x - cx) / halfW;
      const speck = (hash(x, y) - 0.5) * 0.05;
      // 塗装金属円筒の光沢ピークは左側 u=-0.38
      let cyl = 0.2 + 0.68 * Math.max(0, Math.cos((u + 0.38) * 1.42));
      if (u > -0.52 && u < -0.25) cyl += 0.16; // 縦ハイライトリボン
      if (u > 0.68) cyl += 0.08; // 右エッジの淡い反射光
      // 帯の下影
      if (y === 115 || y === 116) cyl -= 0.22;

      // 白い水平ベルト帯（y=83..102）
      if (y >= 82 && y <= 103) {
        if (y === 82 || y === 103) {
          setPx(x, y, pick(R_RED, cyl - 0.15, x, y, 0.3));
        } else {
          // 中央に赤い〒風シンボル（文字なしマーク）
          const inTopBar = (y >= 85 && y <= 87 && Math.abs(x - cx) <= 10);
          const inMidBar = (y >= 90 && y <= 92 && Math.abs(x - cx) <= 9);
          const inStem = (y >= 90 && y <= 100 && Math.abs(x - cx) <= 2);
          if (inTopBar || inMidBar || inStem) {
            setPx(x, y, pick(R_RED, cyl + 0.05, x, y, 0.35));
          } else {
            setPx(x, y, pick(R_WHITE, cyl + speck, x, y, 0.5));
          }
        }
        continue;
      }

      // 下側取り出しドア枠の細い合わせ溝
      if (y >= 106 && y <= 114 && Math.abs(u) < 0.72) {
        if (y === 106 || Math.abs(Math.abs(u) - 0.72) < 0.04) {
          setPx(x, y, R_RED[0]);
          continue;
        }
      }
      setPx(x, y, pick(R_RED, cyl + speck, x, y, 0.55));
    }
  }

  // 4. ツインの投函口（庇つき黒スリット）
  const slotL = [cx - 21, cx - 3];
  const slotR = [cx + 3, cx + 21];
  for (const [sa, sb] of [slotL, slotR]) {
    // 投函口の上の小さな赤い雨除け庇
    for (let y = 63; y <= 67; y++) {
      for (let x = sa - 2; x <= sb + 2; x++) {
        const u = (x - cx) / 30;
        const lit = 0.36 + 0.48 * Math.cos((u + 0.4) * 1.4) + (y === 63 ? 0.2 : -0.1);
        setPx(x, y, pick(R_RED, lit, x, y, 0.4));
      }
    }
    // 深い黒スロット開口
    for (let y = 68; y <= 75; y++) {
      for (let x = sa; x <= sb; x++) {
        if (y === 75) setPx(x, y, R_RED[4]);
        else if (x === sa || x === sb) setPx(x, y, R_RED[1]);
        else setPx(x, y, y < 71 ? R_DARK[0] : R_DARK[1]);
      }
    }
  }

  // 5. 頭頂部の丸い鍔（つば）リング
  for (let y = 47; y <= 57; y++) {
    for (let x = cx - 35; x <= cx + 35; x++) {
      const u = (x - cx) / 35, v = (y - 52) / 5.5;
      if (u * u + v * v <= 1.0 && y >= 48) {
        let t = 0.28 + 0.62 * Math.max(0, Math.cos((u + 0.4) * 1.42));
        if (y <= 50) t += 0.16;
        if (y >= 55) t -= 0.24;
        setPx(x, y, pick(R_RED, t, x, y, 0.5));
      }
    }
  }

  // 6. 丸みを帯びたドームキャップ（鋳鉄レッド艶）
  for (let y = 18; y <= 50; y++) {
    for (let x = cx - 31; x <= cx + 31; x++) {
      const u = (x - cx) / 30, v = (y - 50) / 31;
      const d2 = u * u + v * v;
      if (d2 > 1.0) continue;
      const nz = Math.sqrt(1 - d2);
      const speck = (hash(x, y) - 0.5) * 0.045;
      let lit = clamp(0.14 + 0.88 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * nz) + speck, 0, 1);
      // 濡れたような鮮明なエナメル窓ハイライト
      if (u > -0.58 && u < -0.22 && v > -0.78 && v < -0.25 && lit > 0.78) lit = 1.0;
      setPx(x, y, pick(R_RED, lit, x, y, 0.55));
    }
  }
  // ドーム頂点の小さな丸飾りつまみ
  for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
    if ((dx / 3) ** 2 + (dy / 2) ** 2 <= 1) setPx(cx + dx, 18 + dy, pick(R_RED, 0.65 - dx * 0.1 - dy * 0.15, cx + dx, 18 + dy, 0.25));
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

  // 手紙を描画（左上の空から左の投函口へふわり吸い込まれる！）
  function drawLetter(lx, ly, tilt, scale) {
    if (scale <= 0.12) return;
    const hw = 13 * scale, hh = 9 * scale;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const bx0 = Math.max(8, Math.floor(lx - 20)), bx1 = Math.min(N - 9, Math.ceil(lx + 20));
    const by0 = Math.max(8, Math.floor(ly - 16)), by1 = Math.min(N - 9, Math.ceil(ly + 16));
    const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
    const buf = new Uint32Array(bw * bh);
    const mask = new Uint8Array(bw * bh);

    for (let py = by0; py <= by1; py++) {
      for (let px = bx0; px <= bx1; px++) {
        const dx = px - lx, dy = py - ly;
        const u = dx * ct + dy * st;
        const v = -dx * st + dy * ct;
        if (Math.abs(u) > hw || Math.abs(v) > hh) continue;
        // 投函口の奥側へ入ったらクリップ
        if (px > 76 && px < 86 && py >= 67 && py <= 75 && scale < 0.72) continue;

        let col;
        // 上の三角封筒フラップライン
        const flapY = -hh + (1 - Math.abs(u) / hw) * (hh * 1.15);
        if (Math.abs(v - flapY) < 0.9 && v < 2) {
          col = R_PAPER[0];
        } else if (v < flapY) {
          col = pick(R_PAPER, 0.9 - (v + hh) * 0.02, px, py, 0.25);
        } else {
          col = pick(R_PAPER, 0.72 - (u / hw) * 0.12 - (v / hh) * 0.14, px, py, 0.35);
        }
        // 赤いミニ封蝋／ハート風スタンプドット
        if (Math.hypot(u, v - 0.5) < 2.2 * scale) col = R_RED[4];
        const k = (py - by0) * bw + (px - bx0);
        buf[k] = col;
        mask[k] = 1;
      }
    }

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
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(sprite);

    // 1. 投函口のきらりと走る黄金ハイライト
    const slotGlint = (f % 24) / 24;
    if (slotGlint < 0.55) {
      const gx = Math.round(slotL[0] + (slotR[1] - slotL[0]) * (slotGlint / 0.55));
      for (let dy = 0; dy <= 2; dy++) {
        const x = gx + dy;
        if ((x >= slotL[0] && x <= slotL[1]) || (x >= slotR[0] && x <= slotR[1])) {
          out[(69 + dy) * N + x] = dy === 1 ? R_GOLD[2] : R_GOLD[1];
        }
      }
    }

    // 2. 小さな手紙が左でふわり揺れて投函口へ吸い込まれるループ
    let lx, ly, tilt, scale = 1;
    if (f < 26) {
      // ふわふわ待機揺れ
      const u = f / 26;
      lx = 41 + Math.sin(u * Math.PI * 2) * 3;
      ly = 62 + Math.sin(ph * 2) * 4;
      tilt = -0.18 + Math.sin(u * Math.PI * 2) * 0.1;
      scale = 1.0;
    } else if (f < 40) {
      // 左投函口 (74, 71) へすっと滑り込みながら縮小
      const u = (f - 26) / 14;
      const e = u * u * (3 - 2 * u);
      lx = 41 + (74 - 41) * e;
      ly = 62 + (71 - 62) * e;
      tilt = -0.18 + 0.18 * e;
      scale = 1.0 - e * 0.78;
    } else {
      // ふんわり再登場
      const u = (f - 40) / 8;
      const e = u * u * (3 - 2 * u);
      lx = 34 + (41 - 34) * e;
      ly = 60 + (62 - 60) * e;
      tilt = -0.18;
      scale = 0.15 + 0.85 * e;
    }
    drawLetter(lx, ly, tilt, scale);

    // 吸い込まれた瞬間の投函口きらめき十字
    if (f >= 36 && f <= 43) {
      const sp = [0, 2, 4, 5, 4, 3, 2, 0][f - 36];
      const sx = 74, sy = 71;
      for (let k = -sp; k <= sp; k++) {
        const c = Math.abs(k) < 2 ? R_GOLD[2] : R_GOLD[1];
        out[sy * N + (sx + k)] = c;
        out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_postbox_red_hi;
}
]);
