window.pixelBatch("7071-hi",[
function(){
const arctic_fishing_cabins_hi = (() => {
  // 雪山の麓に並ぶ赤い漁師小屋　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 角丸ミニチュア風景タイル（四辺に14px透明余白）
  const X0 = 14, Y0 = 14, X1 = 149, Y1 = 149, RAD = 18;
  function inTile(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const cx = clamp(x, X0 + RAD, X1 - RAD);
    const cy = clamp(y, Y0 + RAD, Y1 - RAD);
    return Math.hypot(x - cx, y - cy) <= RAD + 0.25;
  }

  const skyRamp = R("#0d1d33", "#152b47", "#1f3c60", "#2c527a", "#3f6d96", "#5b8bb0", "#82abc6");
  const snowRamp = R("#7a95b0", "#9cb4ca", "#bed1e2", "#d8e6f2", "#ecf4fa", "#f8fcff");
  const rockRamp = R("#223042", "#314258", "#43566e", "#5b6f86");
  const redWall = R("#5e171c", "#832125", "#a92c2d", "#cb3b35", "#e25444", "#f0725c");
  const roofDark = R("#1a2230", "#263142", "#354257", "#48586f");
  const trimWhite = R("#b8c8d8", "#dce6f0", "#f4f8fc");
  const woodRamp = R("#2e211b", "#463329", "#604738", "#7a5b47");
  const waterRamp = R("#081526", "#0d223b", "#143252", "#1c456b", "#295c84", "#3c769e");
  const glowRamp = R("#a34317", "#d96c22", "#f59d34", "#ffcb57", "#fff09c", "#fffbe0");
  const auroraCol = [hex("#246078"), hex("#3a8c9e"), hex("#65c2b6")];
  const frameEdge = hex("#0f1b2b");
  const frameHi = hex("#7695b3");

  // 地形シルエット定義
  const waterY = 104;
  function mountainY(x) {
    const u = (x - X0) / (X1 - X0);
    const p1 = Math.max(0, 1 - Math.abs(u - 0.24) * 4.4) * 42;
    const p2 = Math.max(0, 1 - Math.abs(u - 0.56) * 3.8) * 52;
    const p3 = Math.max(0, 1 - Math.abs(u - 0.84) * 4.1) * 44;
    const jag = (snoise(x * 0.14, 1.7) - 0.5) * 6;
    return 86 - Math.max(p1, p2, p3) + jag;
  }
  function shoreY(x) {
    return 94 + Math.sin(x * 0.09) * 3.5 + (snoise(x * 0.18, 4.2) - 0.5) * 4;
  }

  // 小屋3棟の定義（水際の高床ロルブー）
  const cabins = [
    { x: 25, w: 30, roofY: 66, eaveY: 81, baseY: 98, winX: [32, 43], winY: 86 },
    { x: 60, w: 38, roofY: 57, eaveY: 77, baseY: 100, winX: [68, 83], winY: 83 },
    { x: 103, w: 31, roofY: 64, eaveY: 80, baseY: 99, winX: [110, 122], winY: 85 }
  ];

  // 静的背景を焼き込み
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!inTile(x, y)) continue;
      const i = y * N + x;
      mask[i] = 1;

      if (y < waterY) {
        // 極地の夜空グラデーション
        const skyT = (y - Y0) / (waterY - Y0);
        let col = pick(skyRamp, skyT * 0.92 + 0.04, x, y, 0.7);
        const mY = mountainY(x);
        const sY = shoreY(x);
        if (y >= mY && y < sY) {
          // 鋭い雪山の尾根と岩影
          const slope = mountainY(x + 2) - mountainY(x - 2);
          const ridgeTex = snoise(x * 0.12, y * 0.12) * 0.25;
          const depth = (y - mY) / Math.max(12, sY - mY);
          const lit = clamp((slope < 0 ? 0.74 : 0.24) - depth * 0.22 + ridgeTex, 0, 1);
          if (y - mY < 16 + Math.sin(x * 0.2) * 4 || (slope < -0.5 && lit > 0.42)) {
            col = pick(snowRamp, lit, x, y, 0.55);
          } else {
            col = pick(rockRamp, lit * 0.85, x, y, 0.55);
          }
          // 遠景の雪だまり筋
          if (y > mY + 12 && snoise(x * 0.25, y * 0.35) > 0.70) {
            col = pick(snowRamp, 0.42, x, y, 0.4);
          }
        } else if (y >= sY) {
          // 雪の岸辺と丸岩
          const n = snoise(x * 0.2, y * 0.2);
          const lit = clamp(0.68 - (y - sY) * 0.03 + n * 0.22, 0, 1);
          col = n < 0.28 && y > sY + 4 ? pick(rockRamp, 0.45, x, y, 0.45) : pick(snowRamp, lit, x, y, 0.5);
        }
        staticBuf[i] = col;
      } else {
        // 暗い極海のベース色
        const wt = (y - waterY) / (Y1 - waterY);
        staticBuf[i] = pick(waterRamp, 0.48 - wt * 0.40, x, y, 0.6);
      }
    }
  }

  // 星を空へ配置
  for (let s = 0; s < 26; s++) {
    const sx = X0 + 6 + Math.floor(hash2(s, 11) * (X1 - X0 - 12));
    const sy = Y0 + 5 + Math.floor(hash2(s, 23) * 40);
    if (sy < mountainY(sx) - 3 && inTile(sx, sy)) {
      staticBuf[sy * N + sx] = s % 3 === 0 ? hex("#eef6ff") : hex("#b2cde6");
    }
  }

  // 高床の木製桟橋と支柱
  for (let x = 22; x <= 140; x++) {
    if (!inTile(x, 100)) continue;
    for (let y = 98; y <= 103; y++) {
      const plank = (x % 4 === 0) ? 0.15 : 0.42 + (hash2(x, y) - 0.5) * 0.2;
      staticBuf[y * N + x] = pick(woodRamp, plank + (y === 98 ? 0.35 : 0), x, y, 0.35);
    }
  }
  for (const px of [28, 41, 51, 64, 78, 93, 107, 120, 132]) {
    for (let y = 100; y <= 109; y++) {
      staticBuf[y * N + px] = woodRamp[1];
      staticBuf[y * N + px + 1] = woodRamp[2];
    }
  }

  // 赤い漁師小屋（板張り・三角屋根の積雪・白枠）を描画
  for (const c of cabins) {
    const mid = c.x + c.w / 2;
    const hw = c.w / 2;
    // 胴体の縦羽目板
    for (let y = c.eaveY; y <= c.baseY; y++) {
      for (let x = c.x + 2; x <= c.x + c.w - 2; x++) {
        const plank = (x % 3 === 0) ? -0.14 : 0.08;
        const sideShade = x < mid ? 0.14 : -0.16;
        const ao = y < c.eaveY + 3 ? -0.20 : 0;
        const grain = (hash2(x, y) - 0.5) * 0.08;
        staticBuf[y * N + x] = pick(redWall, 0.54 + plank + sideShade + ao + grain, x, y, 0.4);
      }
    }
    // 隅の白いコーナー柱
    for (let y = c.eaveY; y <= c.baseY; y++) {
      staticBuf[y * N + c.x + 2] = trimWhite[1];
      staticBuf[y * N + c.x + c.w - 2] = trimWhite[0];
    }
    // 三角屋根の妻壁
    for (let y = c.roofY; y < c.eaveY; y++) {
      const span = ((y - c.roofY) / (c.eaveY - c.roofY)) * hw;
      for (let x = Math.round(mid - span); x <= Math.round(mid + span); x++) {
        const plank = (x % 3 === 0) ? -0.12 : 0.08;
        staticBuf[y * N + x] = pick(redWall, 0.58 + plank - (x - mid) * 0.01, x, y, 0.35);
      }
      // 屋根軒の暗木と積雪キャップ
      const lx = Math.round(mid - span) - 1;
      const rx = Math.round(mid + span) + 1;
      for (let d = 0; d < 3; d++) {
        staticBuf[(y - d) * N + lx - d * 0.5 | 0] = roofDark[1 + (d === 2 ? 1 : 0)];
        staticBuf[(y - d) * N + rx + d * 0.5 | 0] = roofDark[0];
      }
      staticBuf[(y - 2) * N + lx] = snowRamp[4];
      staticBuf[(y - 3) * N + lx] = snowRamp[5];
      staticBuf[(y - 2) * N + rx] = snowRamp[3];
    }
    // 屋根の上の厚い雪帽子の稜線
    for (let x = c.x - 1; x <= c.x + c.w + 1; x++) {
      const t = Math.abs(x - mid) / (hw + 1);
      if (t > 1.04) continue;
      const ry = Math.round(c.roofY + t * (c.eaveY - c.roofY)) - 1;
      staticBuf[(ry - 1) * N + x] = snowRamp[4];
      staticBuf[(ry - 2) * N + x] = x < mid ? snowRamp[5] : snowRamp[3];
      staticBuf[ry * N + x] = roofDark[2];
    }
    // 小さな煙突
    const chX = Math.round(mid + 4);
    for (let y = c.roofY - 3; y <= c.roofY + 5; y++) {
      staticBuf[y * N + chX] = roofDark[1];
      staticBuf[y * N + chX + 1] = roofDark[2];
      staticBuf[y * N + chX + 2] = roofDark[0];
    }
    staticBuf[(c.roofY - 4) * N + chX] = snowRamp[4];
    staticBuf[(c.roofY - 4) * N + chX + 1] = snowRamp[5];

    // 桟橋下の小さな白い氷の縁
    for (let x = c.x; x <= c.x + c.w; x++) {
      if (hash2(x, 7) > 0.35) staticBuf[99 * N + x] = trimWhite[0];
    }
    // 暖かい明かりの四角い開口部（十字枠）
    for (const wx of c.winX) {
      for (let y = c.winY; y < c.winY + 7; y++) {
        for (let x = wx; x < wx + 6; x++) {
          staticBuf[y * N + x] = trimWhite[1];
        }
      }
      for (let y = c.winY + 1; y < c.winY + 6; y++) {
        for (let x = wx + 1; x < wx + 5; x++) {
          staticBuf[y * N + x] = glowRamp[3 + (y < c.winY + 3 ? 1 : 0)];
        }
      }
      // 十字の格子
      for (let x = wx + 1; x < wx + 5; x++) staticBuf[(c.winY + 3) * N + x] = woodRamp[1];
      for (let y = c.winY + 1; y < c.winY + 6; y++) staticBuf[y * N + wx + 2] = woodRamp[1];
    }
  }

  // 外周角丸タイル枠
  const framed = new Uint32Array(N * N);
  for (let y = Y0 - 1; y <= Y1 + 1; y++) {
    for (let x = X0 - 1; x <= X1 + 1; x++) {
      const i = y * N + x;
      if (mask[i]) {
        const edge = !mask[i - 1] || !mask[i + 1] || !mask[i - N] || !mask[i + N];
        framed[i] = edge ? (y < 70 && x < 90 ? frameHi : frameEdge) : staticBuf[i];
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        framed[i] = frameEdge;
      }
    }
  }

  // 降雪粒子（決定論）
  const flakes = [];
  for (let i = 0; i < 24; i++) {
    flakes.push({
      x: X0 + 6 + hash2(i, 101) * (X1 - X0 - 12),
      y: Y0 + 4 + hash2(i, 107) * 90,
      sp: 1 + (i % 2),
      big: i % 5 === 0
    });
  }

  // 水面の反射元リスト
  const lightCols = [];
  for (const c of cabins) {
    for (const wx of c.winX) lightCols.push({ cx: wx + 3, w: 7, warm: true });
    lightCols.push({ cx: c.x + c.w / 2, w: c.w - 4, warm: false });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(framed);

    // 淡いオーロラ帯が上部空をゆっくり流れる
    for (let x = X0 + 4; x < X1 - 4; x++) {
      const ay = 26 + Math.sin(x * 0.065 + ph) * 6 + Math.cos(x * 0.03 - ph) * 3;
      const mY = mountainY(x);
      for (let d = -5; d <= 5; d++) {
        const y = Math.round(ay + d);
        if (y < Y0 + 2 || y >= mY - 1 || !mask[y * N + x]) continue;
        const aStrength = (1 - Math.abs(d) / 5.5) * (0.55 + 0.45 * Math.sin(x * 0.08 + ph * 2));
        if (aStrength > 0.35 && bayer(x, y) < aStrength * 0.72) {
          out[y * N + x] = d < 0 ? auroraCol[2] : d < 2 ? auroraCol[1] : auroraCol[0];
        }
      }
    }

    // 暗い極海の水面に赤い小屋と灯りがゆらゆら映る
    const redStart = [cabins[0].x + 2, cabins[1].x + 2, cabins[2].x + 2];
    const redEnd = [cabins[0].x + cabins[0].w - 2, cabins[1].x + cabins[1].w - 2, cabins[2].x + cabins[2].w - 2];
    const winList = [];
    for (let ci = 0; ci < cabins.length; ci++) {
      for (const wx of cabins[ci].winX) winList.push(wx);
    }
    const sinPh2 = Math.sin(ph * 2);
    for (let y = waterY + 2; y < Y1 - 2; y++) {
      const dy = y - waterY;
      const rowOff = y * N;
      const ripple = Math.sin(dy * 0.65 - ph * 2) * (1.2 + dy * 0.08) + Math.cos(dy * 0.3 + ph) * 1.4;
      const ripRed = ripple * 0.75;
      const ripWin = ripple * (0.9 + dy * 0.02);
      const redFade = dy < 32 ? (1 - dy / 32) : 0;
      const winFade = dy < 39 ? (1 - dy / 40) : 0;
      const hwScale = 0.75 + 0.25 * Math.sin(dy * 0.8 + ph * 3);
      const hw = (3.4 + dy * 0.06) * hwScale;
      const invHw = 1 / hw;
      const waveYPhase = y * 0.9 - ph * 2;
      const bayRow = (y & 3) * 4;
      const winCenters = [];
      const winFlicks = [];
      if (winFade > 0) {
        for (let k = 0; k < winList.length; k++) {
          const wx = winList[k];
          winCenters.push(wx + 3 + ripWin);
          winFlicks.push(0.78 + 0.22 * Math.sin(ph * 2 + dy * 0.55 + wx));
        }
      }
      for (let x = X0 + 2; x < X1 - 2; x++) {
        if (!mask[rowOff + x]) continue;
        const b = (BAYER[bayRow + (x & 3)] + 0.5) * 0.0625;
        const waveLine = Math.sin(waveYPhase + x * 0.09);
        let col = framed[rowOff + x];

        // 赤い小屋壁の揺らぐ反射
        if (redFade > 0) {
          const rx = x - ripRed;
          if ((rx >= redStart[0] && rx <= redEnd[0]) ||
              (rx >= redStart[1] && rx <= redEnd[1]) ||
              (rx >= redStart[2] && rx <= redEnd[2])) {
            if (b < redFade * (0.55 + 0.25 * waveLine)) {
              const li = Math.floor(clamp(0.22 + redFade * 0.22 + waveLine * 0.08, 0, 0.999) * redWall.length + (b - 0.5) * 0.3);
              col = redWall[clamp(li, 0, redWall.length - 1)];
            }
          }
        }
        // 金色の灯りの縦揺らぎ反射（赤より上に重ねる）
        if (winFade > 0) {
          for (let k = 0; k < winCenters.length; k++) {
            const dist = Math.abs(x - winCenters[k]) * invHw;
            if (dist < 1.0) {
              const str = winFade * (1 - dist * dist) * winFlicks[k];
              if (str > 0.18 && (str > 0.45 || b < str * 1.3)) {
                const gi = Math.floor(clamp(str * 1.15, 0.1, 0.95) * glowRamp.length + (b - 0.5) * 0.35);
                col = glowRamp[clamp(gi, 0, glowRamp.length - 1)];
              }
            }
          }
        }
        // 手前の細かな白波ハイライト
        if (waveLine > 0.92 && dy > 6 && ((x + y * 3 + t) % 7) < 2) {
          col = waterRamp[5];
        }
        out[rowOff + x] = col;
      }
    }
    void sinPh2;

    // 小屋の小さな灯りの穏やかな呼吸
    const glowPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    for (const c of cabins) {
      for (const wx of c.winX) {
        for (let y = c.winY + 1; y < c.winY + 6; y++) {
          for (let x = wx + 1; x < wx + 5; x++) {
            if (y === c.winY + 3 || x === wx + 2) continue;
            out[y * N + x] = glowPulse > 0.65 ? glowRamp[5] : glowRamp[4];
          }
        }
      }
    }

    // 手前の浮氷片
    const iceShift = Math.sin(ph) * 2.0;
    for (const [ix, iy, iw] of [[36, 134, 14], [116, 139, 16], [82, 141, 10]]) {
      const cx0 = ix + iceShift * (iy > 137 ? 1 : -0.7);
      for (let ox = -iw / 2; ox <= iw / 2; ox++) {
        const px = Math.round(cx0 + ox);
        if (px <= X0 + 2 || px >= X1 - 2) continue;
        out[iy * N + px] = snowRamp[4];
        out[(iy + 1) * N + px] = snowRamp[2];
      }
    }

    // ゆっくり舞い落ちる細雪
    for (const f of flakes) {
      const y = Y0 + 4 + ((f.y - Y0 + t * f.sp * 1.9) % 96);
      const x = X0 + 5 + ((f.x - X0 + Math.sin(ph + f.y * 0.2) * 3 + (X1 - X0)) % (X1 - X0 - 10));
      const ix = Math.round(x), iy = Math.round(y);
      if (!mask[iy * N + ix]) continue;
      out[iy * N + ix] = snowRamp[5];
      if (f.big && mask[iy * N + ix + 1]) out[iy * N + ix + 1] = snowRamp[4];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return arctic_fishing_cabins_hi;
},
function(){
const surgical_scrub_brush_hi = (() => {
  // 手洗い用の滅菌スクラブブラシ　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 青い滅菌スポンジ・白い樹脂台・細かなブラシ面・清潔な泡
  const spongeRamp = R("#0b4170", "#135f96", "#1d7eb8", "#2d9cd4", "#4eb9e8", "#80d4f5", "#bfe9fb");
  const plasticRamp = R("#8fa4b8", "#b2c3d3", "#cedbe6", "#e4edf4", "#f3f8fc", "#ffffff");
  const bristleRamp = R("#7a93aa", "#9db4c7", "#bfd1e0", "#dce8f2", "#eef5fa", "#ffffff");
  const edgeBlue = hex("#102c47");
  const edgeMid = hex("#264966");
  const bubbleRim = hex("#84cbe8");
  const bubbleFill = hex("#dcf5ff");
  const bubbleHi = hex("#ffffff");
  const bubblePink = hex("#f0d8f2");

  // アイソメ風3D角丸直方体（青いスポンジ上層＋白い台座＋白いブラシ毛束下層）
  const cx = 82, cy = 89;
  const axX = 36, axY = 18;
  const bxX = 28, bxY = -14;
  const hz = 29;
  const det = axX * bxY - bxX * axY;

  function toUV(dx, dy, w) {
    const ry = dy + w * hz;
    return [(dx * bxY - bxX * ry) / det, (axX * ry - dx * axY) / det];
  }
  function boxSDF(u, v, w) {
    const ru = 1.04, rv = 0.98, rw = 1.0;
    const bevel = 0.16;
    const qx = Math.max(Math.abs(u) - (ru - bevel), 0);
    const qy = Math.max(Math.abs(v) - (rv - bevel), 0);
    const qz = Math.max(Math.abs(w) - (rw - bevel), 0);
    return Math.hypot(qx, qy, qz) + Math.min(Math.max(Math.abs(u) - (ru - bevel), Math.abs(v) - (rv - bevel), Math.abs(w) - (rw - bevel)), 0) - bevel;
  }

  for (let sy = 28; sy <= 148; sy++) {
    for (let sx = 18; sx <= 146; sx++) {
      const dx = sx - cx, dy = sy - cy;
      let hit = false, tu = 0, tv = 0, tw = 0;
      for (let st = 0; st <= 38; st++) {
        const w = 1.18 - st * 0.062;
        const u0 = (dx * bxY - bxX * (dy + w * hz)) / det;
        if (u0 < -1.25 || u0 > 1.25) continue;
        const v0 = (axX * (dy + w * hz) - dx * axY) / det;
        if (v0 < -1.25 || v0 > 1.25) continue;
        if (boxSDF(u0, v0, w) <= 0) {
          let lo = w, hi = w + 0.062;
          for (let k = 0; k < 5; k++) {
            const m = (lo + hi) * 0.5;
            const mu = (dx * bxY - bxX * (dy + m * hz)) / det;
            const mv = (axX * (dy + m * hz) - dx * axY) / det;
            if (boxSDF(mu, mv, m) <= 0) lo = m; else hi = m;
          }
          tu = (dx * bxY - bxX * (dy + lo * hz)) / det;
          tv = (axX * (dy + lo * hz) - dx * axY) / det;
          tw = lo;
          hit = true;
          break;
        }
      }
      if (!hit) continue;
      const idx = sy * N + sx;
      occ[idx] = 1;

      // 層構造：tw > -0.02 が青スポンジ、-0.02..-0.30 が白樹脂台、-0.30以下が白ブラシ毛面
      if (tw > -0.04) {
        // スポンジ気泡セルノイズ
        const p1 = snoise(sx * 0.34, sy * 0.34);
        const p2 = snoise(sx * 0.72 + 13, sy * 0.72 + 7);
        const pore = p1 * 0.6 + p2 * 0.4;
        const isHole = pore < 0.28 || (p2 < 0.16);
        const isTop = tw > 0.74;
        const side = tu > 0.76 ? -0.18 : tv < -0.74 ? 0.08 : 0.0;
        let lit = (isTop ? 0.72 : 0.48) + side + (tw - 0.3) * 0.18 - (tu * 0.12 - tv * 0.12);
        if (isHole) lit -= 0.46;
        else if (pore > 0.72) lit += 0.14;
        // 接着面の影
        if (tw < 0.08) lit -= 0.18;
        baseBuf[idx] = pick(spongeRamp, lit, sx, sy, 0.5);
      } else if (tw > -0.32) {
        // 滅菌白プラスチック台（側面の凹凸グリップ溝付き）
        const grip = Math.sin((tu + tv * 0.4) * 26) > 0.55 ? -0.12 : 0.04;
        const side = tu > 0.72 ? -0.22 : 0.06;
        const lit = 0.62 + side + grip + (tw + 0.18) * 0.35;
        baseBuf[idx] = pick(plasticRamp, lit, sx, sy, 0.4);
      } else {
        // 細かな白いブラシ毛束面（規則的な縦スリット陰影）
        const uGrid = Math.abs(Math.sin(tu * 28));
        const vGrid = Math.abs(Math.sin(tv * 24));
        const tuft = Math.min(uGrid, vGrid);
        const side = tu > 0.72 ? -0.24 : 0.06;
        const lit = 0.38 + side + tuft * 0.46 - (-0.32 - tw) * 0.28;
        baseBuf[idx] = pick(bristleRamp, lit, sx, sy, 0.35);
      }
    }
  }

  // 外周アウトライン
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) {
        outlined[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 96 || x > 118 ? edgeBlue : edgeMid;
      }
    }
  }

  // 清潔な泡粒の設計（弾けて浮き上がる）
  const bubbles = [
    { x: 54, y: 60, r: 9.5, rise: 18, ph: 0.0 },
    { x: 76, y: 50, r: 12.5, rise: 22, ph: 0.32 },
    { x: 102, y: 58, r: 8.5, rise: 17, ph: 0.61 },
    { x: 64, y: 68, r: 6.5, rise: 16, ph: 0.18 },
    { x: 92, y: 64, r: 7.0, rise: 19, ph: 0.80 },
    { x: 114, y: 69, r: 5.5, rise: 15, ph: 0.46 },
    { x: 46, y: 74, r: 5.0, rise: 14, ph: 0.72 },
    { x: 84, y: 44, r: 6.0, rise: 18, ph: 0.12 }
  ];

  // 上面に常駐する小さな泡クッション
  const baseSuds = [];
  for (let i = 0; i < 20; i++) {
    const u = (hash2(i, 5) - 0.5) * 1.4;
    const v = (hash2(i, 13) - 0.5) * 1.3;
    baseSuds.push({
      x: cx + u * axX + v * bxX,
      y: cy - 26 + u * axY + v * bxY,
      r: 3.5 + hash2(i, 29) * 3.8,
      ph: hash2(i, 41) * Math.PI * 2
    });
  }

  function drawBubble(bx, by, r) {
    if (r < 1.2) return;
    const ri = Math.ceil(r) + 1;
    for (let y = Math.floor(by - ri); y <= Math.ceil(by + ri); y++) {
      for (let x = Math.floor(bx - ri); x <= Math.ceil(bx + ri); x++) {
        if (x < 9 || y < 9 || x > N - 10 || y > N - 10) continue;
        const ux = (x - bx) / r;
        const uy = (y - by) / r;
        const d = Math.hypot(ux, uy);
        if (d > 1.05) continue;
        if (d > 0.82) {
          out[y * N + x] = bubbleRim;
        } else if (d > 0.58 && ux > 0.25 && uy > 0.25) {
          out[y * N + x] = bubblePink;
        } else if (d < 0.72 || bayer(x, y) > 0.4) {
          out[y * N + x] = bubbleFill;
        }
      }
    }
    const hx = Math.round(bx - r * 0.35), hy = Math.round(by - r * 0.35);
    if (hx >= 9 && hy >= 9 && hx < N - 9 && hy < N - 9) {
      out[hy * N + hx] = bubbleHi;
      if (r >= 6) {
        out[hy * N + hx + 1] = bubbleHi;
        out[(hy + 1) * N + hx] = bubbleHi;
      }
    }
  }

  function drawBurst(bx, by, s) {
    const r = Math.round(4 + s * 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const px = Math.round(bx + Math.cos(a) * r);
      const py = Math.round(by + Math.sin(a) * r);
      if (px >= 10 && py >= 10 && px < N - 10 && py < N - 10) {
        out[py * N + px] = bubbleHi;
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(outlined);

    // ほんのり上下に弾む呼吸感
    // スポンジ上面に寄り添う小さな泡粒
    for (const s of baseSuds) {
      const r = s.r * (0.86 + 0.16 * Math.sin(ph * 2 + s.ph));
      const sx = s.x + Math.sin(ph + s.ph) * 0.8;
      const sy = s.y + Math.cos(ph + s.ph) * 0.8;
      for (let y = Math.floor(sy - r); y <= Math.ceil(sy + r); y++) {
        for (let x = Math.floor(sx - r); x <= Math.ceil(sx + r); x++) {
          const d = Math.hypot(x - sx, y - sy) / r;
          if (d <= 1.0) {
            out[y * N + x] = d > 0.78 ? bubbleRim : d < 0.45 && (x < sx || y < sy) ? bubbleHi : bubbleFill;
          }
        }
      }
    }

    // ぽこぽこと弾けて浮かび上がる清潔な泡
    for (const b of bubbles) {
      const u = ((t / FRAMES) + b.ph) % 1;
      const y = b.y - u * b.rise;
      const x = b.x + Math.sin(u * Math.PI * 2 + b.ph * 6) * 3.0;
      if (u < 0.84) {
        const scale = u < 0.16 ? u / 0.16 : u > 0.72 ? 1 + (u - 0.72) * 0.8 : 1;
        drawBubble(x, y, b.r * scale);
      } else {
        drawBurst(x, y, (u - 0.84) / 0.16);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return surgical_scrub_brush_hi;
},
function(){
const crafting_anvil_blueprint_hi = (() => {
  // 設計図を解放する青写真巻物UI　12fps・40コマ
  const N = 164;
  const FRAMES = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 青写真・金槌・木柄・真鍮軸キャップパレット
  const bpRamp = R("#0b2c59", "#12427d", "#1c5ca3", "#2b79c7", "#4898de");
  const bpRoll = R("#081d3d", "#0f3669", "#1a5294", "#2c74be", "#59a4e3");
  const gridCol = hex("#458cd1");
  const chalkCol = hex("#cfeaff");
  const chalkHi = hex("#f2fbff");
  const goldRamp = R("#5e3609", "#8c5611", "#bf7d1b", "#e3a629", "#f7cc4a", "#ffe782", "#fff8cc");
  const woodRamp = R("#381f14", "#5c331f", "#80492b", "#a6643c", "#c98556");
  const strapRed = R("#6e1a22", "#9e2932", "#c93f46");
  const edgeDk = hex("#091a30");
  const edgeGold = hex("#4a2907");
  const sparkCol = [hex("#bfe9ff"), hex("#fff2a8"), hex("#ffffff")];

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 9 || iy < 9 || ix > N - 10 || iy > N - 10) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  function flushWithOutline(edgeCol) {
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeCol;
      }
    }
    layer.fill(0);
    occ.fill(0);
  }

  function drawAnvilSchematic(cx, cy, glow) {
    const c = glow > 0.55 ? chalkHi : chalkCol;
    // 方眼と破線の図面枠
    for (let x = cx - 34; x <= cx + 34; x += 2) {
      if ((x & 3) === 0) {
        putL(x, cy - 26, c); putL(x, cy + 26, c);
      }
    }
    for (let y = cy - 26; y <= cy + 26; y += 2) {
      if ((y & 3) === 0) {
        putL(cx - 34, y, c); putL(cx + 34, y, c);
      }
    }
    // 金床（アンビル）の白線設計図
    for (let x = cx - 18; x <= cx + 18; x++) putL(x, cy + 16, c);
    for (let x = cx - 15; x <= cx + 15; x++) putL(x, cy + 11, c);
    for (let y = cy + 11; y <= cy + 16; y++) { putL(cx - 15 - (y - cy - 11), y, c); putL(cx + 15 + (y - cy - 11), y, c); }
    for (let y = cy + 2; y <= cy + 11; y++) { putL(cx - 8, y, c); putL(cx + 8, y, c); }
    for (let x = cx - 20; x <= cx + 17; x++) putL(x, cy - 6, c);
    for (let x = cx - 12; x <= cx + 16; x++) putL(x, cy + 2, c);
    // 左の尖った角
    for (let i = 0; i <= 9; i++) {
      putL(cx - 20 + i * 0.8, cy - 6 + i * 0.88, c);
      putL(cx + 17, cy - 6 + i * 0.88, c);
    }
    // 寸法線と円ゲージ
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      if (a % 3 === 0) continue;
      putL(cx + Math.cos(ang) * 24, cy + 2 + Math.sin(ang) * 20, gridCol);
    }
  }

  function drawScrollCylinder(xc, y0, y1, rad) {
    // 巻物の上下真鍮キャップ
    for (let y = y0 - 5; y <= y1 + 5; y++) {
      const isCap = y < y0 + 5 || y > y1 - 5;
      for (let x = Math.round(xc - rad); x <= Math.round(xc + rad); x++) {
        const u = (x - xc) / rad;
        const lit = clamp(0.28 + 0.62 * Math.sqrt(Math.max(0, 1 - u * u)) - 0.25 * u, 0, 1);
        const col = isCap ? pick(goldRamp, lit, x, y, 0.4) : pick(bpRoll, lit, x, y, 0.45);
        putL(x, y, col);
      }
    }
    // 端の丸飾りツマミ
    for (const ey of [y0 - 7, y1 + 7]) {
      for (let y = ey - 3; y <= ey + 3; y++) {
        for (let x = xc - 5; x <= xc + 5; x++) {
          const d = Math.hypot((x - xc) / 5.2, (y - ey) / 3.4);
          if (d <= 1.0) putL(x, y, pick(goldRamp, 0.35 + 0.6 * (1 - d), x, y, 0.3));
        }
      }
    }
    // 紙の渦巻き断面（上端）
    for (let y = y0 - 3; y <= y0 + 2; y++) {
      for (let x = Math.round(xc - rad + 2); x <= Math.round(xc + rad - 2); x++) {
        const d = Math.hypot((x - xc) / (rad - 1.5), (y - y0 + 0.5) / 3.2);
        if (d < 0.9 && d > 0.35 && ((x + y) & 1)) putL(x, y, chalkCol);
      }
    }
  }

  function drawHammer(cx, cy, tilt) {
    // 黄金の小さな金槌（斜め掛け配置）
    const co = Math.cos(tilt), si = Math.sin(tilt);
    function rot(lx, ly) {
      return [cx + lx * co - ly * si, cy + lx * si + ly * co];
    }
    // 木柄
    for (let ly = -12; ly <= 34; ly += 0.5) {
      const hw = 4.6 + (ly > 20 ? 1.2 : 0);
      for (let lx = -hw; lx <= hw; lx += 0.5) {
        const [x, y] = rot(lx, ly);
        const lit = clamp(0.32 + 0.56 * Math.cos(lx / hw * 1.3) - 0.16 * (lx / hw), 0, 1);
        const isStrap = (ly > 14 && ly < 19) || (ly > 23 && ly < 28);
        const col = isStrap ? pick(strapRed, lit, x, y, 0.35) : pick(woodRamp, lit + (hash2(Math.round(x), Math.round(y)) - 0.5) * 0.1, x, y, 0.4);
        putL(x, y, col);
      }
    }
    // 柄尻の黄金キャップ
    for (let ly = 33; ly <= 38; ly += 0.5) {
      for (let lx = -6.2; lx <= 6.2; lx += 0.5) {
        const [x, y] = rot(lx, ly);
        putL(x, y, pick(goldRamp, 0.4 + 0.5 * Math.cos(lx / 6.5 * 1.2), x, y, 0.35));
      }
    }
    // 黄金の鎚ヘッド
    for (let ly = -23; ly <= -5; ly += 0.5) {
      for (let lx = -22; lx <= 22; lx += 0.5) {
        const waist = Math.abs(lx) < 8 ? 1.0 : 0.88 + Math.min(0.28, (Math.abs(lx) - 8) * 0.025);
        if (Math.abs(ly + 14) > 8.8 * waist) continue;
        const [x, y] = rot(lx, ly);
        const ny = (ly + 14) / 9;
        const bevel = Math.abs(lx) > 17 ? -0.18 : 0.05;
        const spec = (ny < -0.25 && lx > -14 && lx < 12) ? 0.25 : 0;
        const lit = clamp(0.45 - ny * 0.36 - lx * 0.008 + bevel + spec, 0, 1);
        putL(x, y, pick(goldRamp, lit, x, y, 0.4));
      }
    }
  }

  function drawStar(cx, cy, r, col) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let i = -ri; i <= ri; i++) {
      const thick = Math.abs(i) < ri * 0.26 ? 2 : Math.abs(i) < ri * 0.52 ? 1 : 0;
      for (let w = -thick; w <= thick; w++) {
        out[(Math.round(cy + w)) * N + Math.round(cx + i)] = i === 0 || w === 0 ? sparkCol[2] : col;
        out[(Math.round(cy + i)) * N + Math.round(cx + w)] = i === 0 || w === 0 ? sparkCol[2] : col;
      }
    }
    // 45度の短い光芒
    const dr = Math.round(ri * 0.45);
    for (let i = -dr; i <= dr; i++) {
      out[(Math.round(cy + i)) * N + Math.round(cx + i)] = col;
      out[(Math.round(cy - i)) * N + Math.round(cx + i)] = col;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.fill(0);

    // 巻物がゆっくり少し広がる呼吸アニメーション
    const expand = Math.round((0.5 + 0.5 * Math.sin(ph)) * 5);
    const leftX = 30 - expand, rightX = 134 + expand;
    const topY = 44, botY = 122;

    // 広げた青写真シート本体
    for (let y = topY; y <= botY; y++) {
      const wave = Math.sin(((y - topY) / (botY - topY)) * Math.PI) * 1.5;
      for (let x = leftX + 6; x <= rightX - 6; x++) {
        const u = (x - leftX) / (rightX - leftX);
        const v = (y - topY) / (botY - topY);
        const crease = Math.sin(u * Math.PI * 2.5) * 0.06;
        const grain = (hash2(x, y) - 0.5) * 0.05;
        let lit = 0.55 - v * 0.25 - Math.abs(u - 0.5) * 0.28 + crease + grain;
        let col = pick(bpRamp, lit, x, y, 0.45);
        // 方眼グリッド
        if ((x - 82) % 10 === 0 || (y - 83) % 10 === 0) col = gridCol;
        // 紙の白縁飾り線
        if (Math.abs(y - topY - 4) === 0 || Math.abs(y - botY + 4) === 0) col = chalkCol;
        putL(x, y + wave * 0.3, col);
      }
    }
    // 中央の設計図アンビル線画
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    drawAnvilSchematic(82, 84, glow);

    // 左右の丸まった青写真ロール＋真鍮軸
    drawScrollCylinder(leftX, topY - 3, botY + 3, 10);
    drawScrollCylinder(rightX, topY - 3, botY + 3, 10);
    flushWithOutline(edgeDk);

    // 上に載る黄金の小さな金槌（わずかに浮いて揺れる）
    const hammerLift = Math.round(Math.sin(ph) * 2.5);
    drawHammer(97, 68 + hammerLift, -0.58 + Math.sin(ph) * 0.05);
    flushWithOutline(edgeGold);

    // 中央に浮かぶ白い閃光の星マーク
    const starPulse = Math.max(0, Math.sin(ph) * 0.65 + 0.45);
    const starR = 10 + Math.round(starPulse * 9);
    drawStar(81, 83, starR, sparkCol[1]);
    // 周囲の小さな光芒
    drawStar(54, 62, 4 + Math.round(Math.max(0, Math.sin(ph + 1.4)) * 5), sparkCol[0]);
    drawStar(116, 104, 4 + Math.round(Math.max(0, Math.sin(ph + 3.2)) * 4), sparkCol[1]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crafting_anvil_blueprint_hi;
},
function(){
const mini_thermal_receipt_cam_hi = (() => {
  // レシート紙に印刷する小型カメラ　12fps・40コマ
  const N = 164;
  const FRAMES = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 水色ボディ・銀リング・感熱紙・コーラルボタン
  const bodyRamp = R("#2d6f8f", "#4592b5", "#65b4d6", "#8fd0ea", "#b8e5f5", "#ddf4fc");
  const gripRamp = R("#1f536e", "#2e6d8c", "#4289ab");
  const silverRamp = R("#4d5d6e", "#76899c", "#a3b5c7", "#cbd9e6", "#ebf3fa", "#ffffff");
  const glassRamp = R("#0b1829", "#132c47", "#1c4a6b", "#297499", "#4bb2cc");
  const paperRamp = R("#a7b3bf", "#cad3dc", "#e3e9ef", "#f2f6fa", "#ffffff");
  const inkCol = hex("#3e4c5c");
  const inkLight = hex("#7a8a9c");
  const pinkBtn = R("#8f2f42", "#c74c62", "#ed7286", "#ffa3b1");
  const edgeDk = hex("#183647");
  const slotCol = hex("#0f202e");

  function inRoundBox(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  // 静的ボディ（カメラ本体）を焼き込み
  const bx0 = 26, by0 = 66, bx1 = 138, by1 = 144, brad = 20;
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      if (!inRoundBox(x, y, bx0, by0, bx1, by1, brad)) continue;
      const i = y * N + x;
      occ[i] = 1;
      const u = (x - bx0) / (bx1 - bx0);
      const v = (y - by0) / (by1 - by0);
      const grain = (hash2(x, y) - 0.5) * 0.05;
      const bevel = Math.min(u, 1 - u, v, 1 - v) < 0.09 ? (v < 0.5 ? 0.14 : -0.22) : 0;
      let col = pick(bodyRamp, 0.72 - v * 0.34 - u * 0.16 + bevel + grain, x, y, 0.5);

      // 左右の持ち手ラバー帯
      if (x < 46 && y > 80 && y < 130) {
        const rib = (y % 4 === 0) ? -0.14 : 0.06;
        col = pick(gripRamp, 0.58 + rib - u * 0.25, x, y, 0.35);
      }
      // 中央ラインの飾り溝
      if (y === 81 || y === 82) col = y === 81 ? bodyRamp[1] : bodyRamp[4];
      // 上部スリット口（紙が出る溝）
      if (y >= 67 && y <= 71 && x >= 52 && x <= 112) col = slotCol;
      staticBuf[i] = col;
    }
  }

  // 銀ファインダーとフラッシュ
  for (let y = 85; y <= 98; y++) {
    for (let x = 49; x <= 68; x++) {
      if (!inRoundBox(x, y, 49, 85, 68, 98, 4)) continue;
      const isGlass = x >= 52 && x <= 65 && y >= 88 && y <= 95;
      staticBuf[y * N + x] = isGlass ? glassRamp[(x + y) < 148 ? 3 : 1] : silverRamp[y < 91 ? 4 : 2];
    }
  }
  // 小さなストロボ発光窓
  for (let y = 86; y <= 96; y++) {
    for (let x = 109; x <= 125; x++) {
      if (!inRoundBox(x, y, 109, 86, 125, 96, 3)) continue;
      staticBuf[y * N + x] = (x > 111 && x < 123 && y > 88 && y < 94) ? hex("#eef8ff") : silverRamp[3];
    }
  }

  // 正面の丸いレンズ鏡筒（多段銀リング＋多層コーティングガラス）
  const lx = 86, ly = 112;
  for (let y = ly - 26; y <= ly + 26; y++) {
    for (let x = lx - 26; x <= lx + 26; x++) {
      const dx = x - lx, dy = y - ly;
      const d = Math.hypot(dx, dy);
      if (d > 25.5) continue;
      const i = y * N + x;
      if (d > 21.5) {
        const ang = Math.atan2(dy, dx);
        staticBuf[i] = pick(silverRamp, 0.52 - Math.sin(ang + 0.8) * 0.34, x, y, 0.35);
      } else if (d > 17.5) {
        staticBuf[i] = slotCol;
      } else if (d > 14.5) {
        const ang = Math.atan2(dy, dx);
        staticBuf[i] = pick(silverRamp, 0.60 + Math.cos(ang + 0.7) * 0.28, x, y, 0.35);
      } else {
        const lit = clamp(0.18 + (1 - d / 14.5) * 0.42 - dy * 0.025 - dx * 0.015, 0, 1);
        staticBuf[i] = pick(glassRamp, lit, x, y, 0.4);
      }
    }
  }
  // 虹色レンズの固定反射弧
  for (let a = 0; a < 18; a++) {
    const ang = -2.4 + a * 0.08;
    const gx = Math.round(lx + Math.cos(ang) * 9.5);
    const gy = Math.round(ly + Math.sin(ang) * 9.5);
    staticBuf[gy * N + gx] = hex("#9de8ff");
    staticBuf[(gy + 1) * N + gx] = hex("#58b6db");
  }

  // 右上の小さな吊り紐リング
  for (let y = 84; y <= 98; y++) {
    for (let x = 138; x <= 145; x++) {
      const d = Math.hypot(x - 139, y - 91);
      if (d >= 3.2 && d <= 6.2) {
        staticBuf[y * N + x] = silverRamp[y < 91 ? 4 : 2];
        occ[y * N + x] = 1;
      }
    }
  }

  // 静的外周アウトライン
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) outlined[i] = staticBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) outlined[i] = edgeDk;
    }
  }

  function drawPaper(feedOffset) {
    const px0 = 56, px1 = 108;
    const baseBottom = 69;
    const topEdge = 24 - Math.round(feedOffset * 8);
    // 紙本体
    for (let y = topEdge; y <= baseBottom; y++) {
      const u = (y - topEdge) / Math.max(1, baseBottom - topEdge);
      // ギザギザ切り口
      for (let x = px0; x <= px1; x++) {
        if (y === topEdge && ((x - px0) % 6 < 3)) continue;
        if (y === topEdge + 1 && ((x - px0) % 6 === 1)) continue;
        const curve = Math.sin(u * Math.PI * 0.85) * 0.14;
        const shade = 0.88 - Math.pow(u, 1.8) * 0.34 - curve + (hash2(x, y) - 0.5) * 0.04;
        const col = pick(paperRamp, shade, x, y, 0.35);
        out[y * N + x] = col;
      }
      // 感熱紙の輪郭線
      out[y * N + (px0 - 1)] = edgeDk;
      out[y * N + (px1 + 1)] = edgeDk;
    }
    // ギザギザ上辺の輪郭
    for (let x = px0; x <= px1; x++) {
      const ty = topEdge + (((x - px0) % 6 < 3) ? 1 : 0);
      out[(ty - 1) * N + x] = edgeDk;
    }
    // レシート印刷内容（小さなモノクロ風景写真＋感熱文字行）
    const pTop = topEdge + 6;
    for (let y = pTop; y <= pTop + 22; y++) {
      if (y >= baseBottom - 1) break;
      for (let x = px0 + 6; x <= px1 - 6; x++) {
        const isBorder = y === pTop || y === pTop + 22 || x === px0 + 6 || x === px1 - 6;
        if (isBorder) { out[y * N + x] = inkCol; continue; }
        const py = y - pTop, px = x - px0 - 6;
        // 山と太陽のドット絵風サムネイル
        const mH = 17 - Math.max(0, 8 - Math.abs(px - 12)) - Math.max(0, 6 - Math.abs(px - 26));
        if (py >= mH) out[y * N + x] = ((px + py) & 1) ? inkCol : inkLight;
        else if (Math.hypot(px - 31, py - 7) < 3.2) out[y * N + x] = inkCol;
      }
    }
    // レシート明細ライン
    for (let r = 0; r < 3; r++) {
      const ry = pTop + 27 + r * 4;
      if (ry >= baseBottom - 1) break;
      for (let x = px0 + 7; x <= px1 - 7 - (r === 2 ? 12 : r * 3); x++) {
        if (x % 3 !== 0) out[ry * N + x] = r === 0 ? inkCol : inkLight;
      }
    }
  }

  function drawStar(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 1) return;
    for (let i = -ri; i <= ri; i++) {
      out[Math.round(cy) * N + Math.round(cx + i)] = hex("#ffffff");
      out[Math.round(cy + i) * N + Math.round(cx)] = hex("#ffffff");
    }
    if (ri >= 4) {
      out[(cy - 1) * N + (cx - 1)] = hex("#d8f6ff");
      out[(cy + 1) * N + (cx + 1)] = hex("#d8f6ff");
      out[(cy - 1) * N + (cx + 1)] = hex("#d8f6ff");
      out[(cy + 1) * N + (cx - 1)] = hex("#d8f6ff");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(outlined);

    // レンズ閃光 → シャッター押下 → 感熱紙がすっとせり出す連動アニメ
    const flash = t >= 4 && t <= 12 ? Math.sin(((t - 4) / 8) * Math.PI) : 0;
    const press = t >= 3 && t <= 9 ? Math.sin(((t - 3) / 6) * Math.PI) * 2.5 : 0;
    let feed = 0;
    if (t >= 10 && t <= 26) feed = Math.sin(((t - 10) / 16) * Math.PI * 0.5);
    else if (t > 26 && t <= 36) feed = 1 - (t - 26) / 10;

    // 紙を描画（スロットから上部へ伸びる）
    drawPaper(feed);

    // コーラルピンクのシャッターボタン（押下時少し沈む）
    const byTop = Math.round(58 + press);
    for (let y = byTop; y <= 65; y++) {
      for (let x = 112; x <= 127; x++) {
        const lit = 0.72 - (x - 112) * 0.025 - (y - byTop) * 0.06;
        out[y * N + x] = pick(pinkBtn, lit, x, y, 0.35);
      }
    }
    for (let x = 112; x <= 127; x++) out[(byTop - 1) * N + x] = edgeDk;
    for (let y = byTop; y <= 65; y++) {
      out[y * N + 111] = edgeDk;
      out[y * N + 128] = edgeDk;
    }

    // レンズ中央のキラリと光る反射
    const shine = Math.max(0.25, flash);
    drawStar(lx - 4, ly - 5, Math.round(2 + shine * 9));
    // フラッシュ窓の発光
    if (flash > 0.25) {
      drawStar(117, 91, Math.round(3 + flash * 8));
    }

    // カメラ本体の底面の微かな印刷振動（紙送り中）
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_thermal_receipt_cam_hi;
},
function(){
const copper_rain_chain_cups_hi = (() => {
  // 雨を伝わせる銅の鎖樋カップ　12fps・40コマ
  const N = 164;
  const FRAMES = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 赤銅鎚目・酸化緑青アクセント・澄んだ青い水滴
  const copRamp = R("#3d1b12", "#632b1a", "#8e4023", "#b8592f", "#d67742", "#ea9a61", "#f8c089", "#ffe2bd");
  const patina = R("#2d5249", "#467566");
  const dropRamp = R("#1a588a", "#2e84bf", "#5ab2e6", "#9cd8fa", "#e3f7ff", "#ffffff");
  const edgeDk = hex("#26100a");
  const dropEdge = hex("#123c63");

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 8 || iy < 8 || ix > N - 9 || iy > N - 9) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  function flush(edgeCol) {
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeCol;
      }
    }
    layer.fill(0);
    occ.fill(0);
  }

  function drawChainLink(cx, cy, rX, rY, front) {
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      const px = cx + Math.cos(ang) * rX;
      const py = cy + Math.sin(ang) * rY;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (Math.abs(ox) + Math.abs(oy) > 1) continue;
          const lit = clamp(0.45 - Math.cos(ang) * 0.32 - Math.sin(ang) * 0.25 + (front ? 0.12 : -0.1), 0, 1);
          putL(px + ox, py + oy, pick(copRamp, lit, Math.round(px + ox), Math.round(py + oy), 0.35));
        }
      }
    }
  }

  function drawCopperCup(cx, topY, h, wTop, wBot, sway) {
    const xC = cx + sway;
    // 花型カップの内側影（背面楕円）
    for (let y = Math.floor(topY - 7); y <= Math.ceil(topY + 6); y++) {
      for (let x = Math.floor(xC - wTop); x <= Math.ceil(xC + wTop); x++) {
        const dx = (x - xC) / wTop;
        const dy = (y - topY) / 7.5;
        if (dx * dx + dy * dy <= 1.0) {
          const lit = clamp(0.14 + (dy + 1) * 0.18 - Math.abs(dx) * 0.12, 0, 1);
          // わずかな水面反射の青み
          const isWater = dy > 0.05 && Math.abs(dx) < 0.72;
          putL(x, y, isWater ? pick(dropRamp, 0.28 + (1 - Math.abs(dx)) * 0.28, x, y, 0.4) : pick(copRamp, lit, x, y, 0.35));
        }
      }
    }
    // 外側の花弁カップ胴体（鎚目ノイズ＋金属スペキュラー＋緑青点）
    for (let y = Math.floor(topY); y <= Math.ceil(topY + h); y++) {
      const v = (y - topY) / h;
      const hw = wTop * (1 - v * 0.56) + (wBot - wTop * 0.44) * (v * v) + Math.sin(v * Math.PI) * 3.5;
      for (let x = Math.floor(xC - hw); x <= Math.ceil(xC + hw); x++) {
        const u = (x - xC) / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // 花型縦リブ（7枚の花びら稜線）
        const petal = Math.abs(Math.sin(u * Math.PI * 3.2)) * 0.14;
        // 銅の鎚目ディンプル
        const hammer = (snoise(x * 0.36, y * 0.36) - 0.5) * 0.18;
        const rimCurve = v < 0.14 ? Math.abs(Math.sin(u * Math.PI * 3.5)) * 2.5 : 0;
        if (y - topY < rimCurve - 1) continue;
        let lit = clamp(0.28 + 0.58 * z - 0.26 * u + petal + hammer - v * 0.18, 0, 1);
        // 鋭い金属ハイライト筋
        if (u > -0.52 && u < -0.30 && v > 0.12 && v < 0.85) lit = Math.min(0.98, lit + 0.22);
        let col = pick(copRamp, lit, x, y, 0.5);
        // 隙間にわずかな緑青パティナ
        if ((u > 0.65 || v > 0.84) && hash2(x, y) > 0.84) col = patina[hash2(x + 3, y) > 0.5 ? 1 : 0];
        putL(x, y, col);
      }
    }
    // 縁の厚い折り返しリップハイライト
    for (let x = Math.floor(xC - wTop); x <= Math.ceil(xC + wTop); x++) {
      const u = (x - xC) / wTop;
      const ly = topY + Math.sqrt(Math.max(0, 1 - u * u)) * 6.5;
      putL(x, ly, pick(copRamp, 0.52 - u * 0.34, x, Math.round(ly), 0.3));
    }
  }

  function drawDrop(dx, dy, stretch) {
    const rx = 4.2, ry = 5.4 * stretch;
    for (let y = Math.floor(dy - ry - 2); y <= Math.ceil(dy + ry + 1); y++) {
      for (let x = Math.floor(dx - rx - 1); x <= Math.ceil(dx + rx + 1); x++) {
        const v = (y - (dy + ry * 0.25)) / ry;
        const taper = v < 0 ? Math.max(0.15, 1 + v * 0.85) : 1.0;
        const u = (x - dx) / (rx * taper);
        const d = u * u + v * v;
        if (d > 1.0 && d <= 1.48) {
          out[y * N + x] = dropEdge;
        } else if (d <= 1.0) {
          const lit = clamp(0.32 + (1 - d) * 0.55 - v * 0.25 - u * 0.25, 0, 1);
          out[y * N + x] = pick(dropRamp, lit, x, y, 0.3);
        }
      }
    }
    out[Math.round(dy - 0.5) * N + Math.round(dx - 1.5)] = dropRamp[5];
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.fill(0);

    const cx = 82;
    // 上部の吊り金具と横棒
    for (let x = cx - 22; x <= cx + 22; x++) {
      for (let y = 14; y <= 18; y++) {
        putL(x, y, pick(copRamp, 0.65 - (y - 14) * 0.14, x, y, 0.3));
      }
    }
    drawChainLink(cx, 23, 3.8, 6.2, true);

    // 三段の赤銅花型カップ（雫が当たると微かに揺れる）
    const cups = [
      { y: 31, h: 25, wt: 24, wb: 6, phOff: 0.0 },
      { y: 71, h: 25, wt: 24, wb: 6, phOff: 2.1 },
      { y: 111, h: 25, wt: 24, wb: 6, phOff: 4.2 }
    ];
    for (let idx = 0; idx < cups.length; idx++) {
      const c = cups[idx];
      const sway = Math.sin(ph + c.phOff) * 1.1;
      drawCopperCup(cx, c.y, c.h, c.wt, c.wb, sway);
      // 下に伸びる鎖リンク
      drawChainLink(cx + sway * 0.8, c.y + c.h + 5, 3.2, 6.5, idx % 2 === 0);
      drawChainLink(cx + sway * 0.5, c.y + c.h + 11, 2.2, 5.2, false);
    }
    flush(edgeDk);

    // 雫がぽとり・ぽとりと上から下へ落ち続ける
    for (let d = 0; d < 3; d++) {
      const u = ((t / FRAMES) + d / 3) % 1;
      const y = 21 + u * 124;
      const stretch = 0.85 + 0.45 * Math.sin(u * Math.PI * 3);
      if (y > 14 && y < 147) {
        drawDrop(cx + Math.sin(ph + d * 2) * 0.6, y, stretch);
      }
      // 各カップに届く瞬間の小さな水しぶき
      for (const cy of [33, 73, 113]) {
        const dist = y - cy;
        if (dist >= -2 && dist <= 7) {
          const sp = (dist + 2) / 9;
          for (const dir of [-1, 1]) {
            const sx = Math.round(cx + dir * (6 + sp * 11));
            const sy = Math.round(cy - 3 - Math.sin(sp * Math.PI) * 5);
            out[sy * N + sx] = dropRamp[4];
            out[(sy - 1) * N + sx] = dropRamp[5];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_rain_chain_cups_hi;
},
function(){
const harbor_life_ring_cabinet_hi = (() => {
  // 赤い浮き輪が入った港の救命箱　12fps・48コマ（非常灯の滑らかな多段階発光＆ガラス反射）
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 港の白い防滴キャビネット・赤白浮き輪・多段階発光非常灯
  const whiteBox = R("#8293a6", "#a2b2c4", "#c2d0de", "#dbe4ed", "#ecf2f8", "#f7fafd");
  const sideMetal = R("#5a6c80", "#76899e", "#95a8bd", "#b3c4d6");
  const interior = R("#0e1926", "#162638", "#20364d");
  const ringRed = R("#6e141a", "#a32226", "#d13434", "#eb5249", "#f77a6e");
  const ringWhite = R("#a7b3bf", "#ccd6e0", "#e8eef4", "#ffffff");
  const ropeCol = R("#917f66", "#baa688", "#d9caa8", "#efe6ce");
  const chrome = R("#3d4d5e", "#697c91", "#9ab0c7", "#d0dfed", "#ffffff");
  const beaconRamp = R("#4d0a11", "#7c111b", "#b31926", "#e02c34", "#fa574d", "#ff967a", "#ffd1ba", "#fff6ee");
  const glassTint = R("#224966", "#3d7496", "#6ea8c9", "#b3def2", "#e8f8ff");
  const edgeDk = hex("#263547");

  // 箱本体（少し3/4斜め向きで奥行き表現）
  const x0 = 40, x1 = 114, sideX1 = 126;
  const y0 = 36, y1 = 148;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= sideX1; x++) {
      const i = y * N + x;
      // 塩風によるわずかな斑点と質感
      const grain = (hash2(x, y) - 0.5) * 0.05;
      const v = (y - y0) / (y1 - y0);
      if (x <= x1) {
        // 前面白い塗装パネル
        const bevel = (x < x0 + 3 || y < y0 + 3) ? 0.12 : (x > x1 - 3 || y > y1 - 3) ? -0.18 : 0;
        baseBuf[i] = pick(whiteBox, 0.72 - v * 0.24 + bevel + grain, x, y, 0.45);
      } else {
        // 右側面の奥行き陰面（下段の傾きを少し削る）
        const skew = Math.round((x - x1) * 0.25);
        if (y < y0 + skew || y > y1 - skew) continue;
        baseBuf[i] = pick(sideMetal, 0.62 - v * 0.30 - (x - x1) * 0.025 + grain, x, y, 0.45);
      }
      occ[i] = 1;
    }
  }
  // 扉の段差縁線・蝶番・水抜きスリット
  for (let y = y0 + 5; y <= y1 - 5; y++) {
    baseBuf[y * N + x0 + 5] = sideMetal[1];
    baseBuf[y * N + x1 - 5] = sideMetal[2];
  }
  for (let x = x0 + 5; x <= x1 - 5; x++) {
    baseBuf[(y0 + 5) * N + x] = sideMetal[2];
    baseBuf[(y1 - 5) * N + x] = sideMetal[1];
  }
  // 左の金属ヒンジ2個
  for (const hy of [58, 118]) {
    for (let y = hy; y <= hy + 12; y++) {
      for (let x = x0 + 2; x <= x0 + 7; x++) {
        baseBuf[y * N + x] = chrome[x === x0 + 4 ? 3 : 1];
      }
    }
  }
  // 右のT字クロームラッチハンドル
  for (let y = 84; y <= 102; y++) {
    for (let x = x1 - 11; x <= x1 - 6; x++) {
      baseBuf[y * N + x] = chrome[(x === x1 - 9 || y === 89) ? 4 : 2];
    }
  }
  for (let y = 90; y <= 96; y++) {
    for (let x = x1 - 13; x <= x1 - 8; x++) baseBuf[y * N + x] = chrome[3];
  }

  // 下段の赤い救命十字マークと小さな通気スリット
  for (let i = -5; i <= 5; i++) {
    for (let w = -1; w <= 1; w++) {
      baseBuf[(128 + w) * N + (77 + i)] = ringRed[2];
      baseBuf[(128 + i) * N + (77 + w)] = ringRed[2];
    }
  }
  for (const vx of [54, 92]) {
    for (let s = 0; s < 3; s++) {
      for (let x = vx; x <= vx + 9; x++) baseBuf[(134 + s * 3) * N + x] = sideMetal[0];
    }
  }

  // 前面観察窓（黒いゴム枠＋暗い庫内）
  const gx0 = 50, gx1 = 99, gy0 = 49, gy1 = 114;
  for (let y = gy0 - 3; y <= gy1 + 3; y++) {
    for (let x = gx0 - 3; x <= gx1 + 3; x++) {
      const i = y * N + x;
      if (x < gx0 || x > gx1 || y < gy0 || y > gy1) {
        baseBuf[i] = edgeDk;
      } else {
        const ao = Math.min(x - gx0, gx1 - x, y - gy0, gy1 - y) < 5 ? 0 : 1;
        baseBuf[i] = interior[ao + (y > 90 ? 1 : 0)];
      }
    }
  }

  // 庫内に掛かる赤白の救命浮き輪＋白いロープ
  const rcx = 74, rcy = 82, ro = 20.5, ri = 9.5;
  for (let y = rcy - 22; y <= rcy + 22; y++) {
    for (let x = rcx - 22; x <= rcx + 22; x++) {
      const dx = x - rcx, dy = y - rcy;
      const d = Math.hypot(dx, dy);
      if (d < ri || d > ro) continue;
      const tube = Math.sin(((d - ri) / (ro - ri)) * Math.PI);
      const ang = Math.atan2(dy, dx);
      // 4箇所に白い反射キャンバスバンド
      const isWhiteBand = Math.abs(Math.sin(ang * 2)) < 0.36;
      const lit = clamp(0.28 + 0.56 * tube - 0.18 * (dy / ro) - 0.14 * (dx / ro), 0, 1);
      baseBuf[y * N + x] = isWhiteBand ? pick(ringWhite, lit, x, y, 0.35) : pick(ringRed, lit, x, y, 0.45);
    }
  }
  // 浮き輪外周の白い命綱ロープ（4点ループ）
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const wave = Math.sin(ang * 4) * 1.4;
    const rx = Math.round(rcx + Math.cos(ang) * (ro + 1.5 + wave));
    const ry = Math.round(rcy + Math.sin(ang) * (ro + 1.5 + wave));
    if (rx >= gx0 && rx <= gx1 && ry >= gy0 && ry <= gy1) {
      baseBuf[ry * N + rx] = ropeCol[(a & 3) < 2 ? 3 : 1];
    }
  }
  // 掛け金具のシルバーフック
  for (let y = 55; y <= 63; y++) {
    baseBuf[y * N + rcx] = chrome[3];
    baseBuf[y * N + rcx + 1] = chrome[2];
  }

  // 上部の非常灯台座
  const bcx = 77, bBaseY = 36;
  for (let y = bBaseY - 4; y <= bBaseY; y++) {
    for (let x = bcx - 13; x <= bcx + 13; x++) {
      baseBuf[y * N + x] = chrome[x < bcx - 2 ? 3 : x > bcx + 5 ? 0 : 2];
      occ[y * N + x] = 1;
    }
  }
  // 非常灯のドーム形状を静的にoccへ登録
  for (let y = 17; y <= 32; y++) {
    for (let x = bcx - 10; x <= bcx + 10; x++) {
      const dx = (x - bcx) / 9.8;
      const dy = (y - 31) / 14.5;
      if (dy <= 0 && dx * dx + dy * dy <= 1.0) occ[y * N + x] = 1;
    }
  }

  // 外周アウトライン
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) outlined[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) outlined[i] = edgeDk;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(outlined);

    // 48コマの滑らかな非常灯明滅カーブ（緩急ある二重パルス）
    const p1 = Math.pow(0.5 + 0.5 * Math.sin(ph - Math.PI * 0.5), 1.8);
    const p2 = 0.25 * Math.pow(0.5 + 0.5 * Math.sin(ph * 2 - 0.6), 3.0);
    const glow = clamp(p1 * 0.92 + p2, 0.05, 1.0);

    // 赤い非常灯ドーム（内部コア＋縦リブ＋多段階ガラス輝度）
    const bcy = 31;
    for (let y = 17; y <= 32; y++) {
      for (let x = bcx - 10; x <= bcx + 10; x++) {
        const dx = (x - bcx) / 9.8;
        const dy = (y - bcy) / 14.5;
        const d2 = dx * dx + dy * dy;
        if (dy > 0 || d2 > 1.0) continue;
        const rib = (Math.abs(Math.sin(dx * Math.PI * 4)) * 0.14) - 0.05;
        const core = Math.max(0, 1 - Math.hypot(dx, dy + 0.42) * 1.45);
        const lit = clamp(0.14 + glow * (0.42 + 0.58 * core) - dx * 0.16 + rib, 0, 1);
        let col = pick(beaconRamp, lit, x, y, 0.45);
        // ガラスドーム左上の鋭い白反射筋
        if (dx > -0.58 && dx < -0.34 && dy > -0.82 && dy < -0.25) {
          col = glow > 0.55 ? beaconRamp[7] : beaconRamp[5];
        }
        out[y * N + x] = col;
      }
    }

    // 非常灯周囲の多層ディザ光輪（透明背景なのでドット粒子で柔らかく表現）
    const haloR = 11 + glow * 13;
    if (glow > 0.20) {
      for (let y = Math.max(8, Math.floor(24 - haloR)); y <= Math.min(N - 9, Math.ceil(24 + haloR)); y++) {
        for (let x = Math.max(8, Math.floor(bcx - haloR)); x <= Math.min(N - 9, Math.ceil(bcx + haloR)); x++) {
          if (occ[y * N + x]) continue;
          const d = Math.hypot(x - bcx, (y - 24) * 1.15);
          if (d > haloR || d < 8) continue;
          const s = (1 - d / haloR) * glow;
          if (s > 0.18 && bayer(x, y) < s * 0.68) {
            out[y * N + x] = s > 0.58 ? beaconRamp[5] : s > 0.36 ? beaconRamp[4] : beaconRamp[2];
          }
        }
      }
    }

    // 天面・扉上端への非常灯からの赤い照り返し
    if (glow > 0.30) {
      for (let y = y0; y <= y0 + 5; y++) {
        for (let x = x0 + 6; x <= x1 - 6; x++) {
          const dist = Math.abs(x - bcx) / 36;
          if (dist < 1 && bayer(x, y) < (1 - dist) * (1 - (y - y0) / 6) * glow * 0.65) {
            out[y * N + x] = glow > 0.72 && dist < 0.45 ? beaconRamp[5] : beaconRamp[4];
          }
        }
      }
    }

    // ガラス窓を斜めに滑らかに横切る反射ハイライト帯
    const sweep = ((t / FRAMES) * 150) - 45;
    for (let y = gy0 + 1; y <= gy1 - 1; y++) {
      for (let x = gx0 + 1; x <= gx1 - 1; x++) {
        const diag = (x - gx0) + (y - gy0) * 0.72;
        const d1 = Math.abs(diag - sweep);
        const d2 = Math.abs(diag - (sweep + 12));
        if (d1 < 4.5 && bayer(x, y) < (1 - d1 / 4.5) * 0.85) {
          out[y * N + x] = glassTint[4];
        } else if (d2 < 2.2 && bayer(x, y) < 0.55) {
          out[y * N + x] = glassTint[3];
        } else if (diag > 12 && diag < 18 && bayer(x, y) < 0.32) {
          // 常設の淡い青ガラス斜め反射
          out[y * N + x] = glassTint[3];
        }
      }
    }

    // クローム取っ手のきらり反射
    const handleShine = Math.pow(0.5 + 0.5 * Math.sin(ph - 1.2), 4);
    if (handleShine > 0.45) {
      out[88 * N + (x1 - 9)] = hex("#ffffff");
      out[89 * N + (x1 - 9)] = hex("#ffffff");
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_life_ring_cabinet_hi;
},
function(){
const cloche_felt_hat_ribbon_hi = (() => {
  // 丸い鐘形のレトロなクロッシェ帽　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 深紅フェルト起毛・裏側バーガンディ・黒サテンリボン・真鍮ボタン
  const feltRamp = R("#380a16", "#541021", "#73172d", "#941f3a", "#b52c4a", "#cf4560", "#e3687e");
  const innerRamp = R("#21050d", "#330815", "#4a0e20", "#61162b");
  const ribRamp = R("#0e0c14", "#1b1826", "#2c283d", "#45405c", "#6b6685", "#9994b3");
  const goldPin = R("#6e4614", "#b87e28", "#f0be59", "#fff0a8");
  const edgeDk = hex("#26060f");

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 9 || iy < 9 || ix > N - 10 || iy > N - 10) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    layer.fill(0);
    occ.fill(0);
    out.fill(0);

    const sway = Math.sin(ph) * 2.2;
    const bob = Math.cos(ph) * 1.2;
    const cx = 82, crownTop = 30 + bob;

    // 1. 帽子の暗い内側空洞（下から覗く裏地影）
    for (let y = Math.round(104 + bob); y <= Math.round(134 + bob); y++) {
      for (let x = Math.round(28 + sway * 0.6); x <= Math.round(136 + sway * 0.6); x++) {
        const dx = (x - (cx + sway * 0.6)) / 52;
        const dy = (y - (112 + bob)) / 18;
        if (dx * dx + dy * dy <= 1.0 && dy > -0.15) {
          const feltNap = (hash2(x, y) - 0.5) * 0.08;
          const lit = clamp(0.18 + (1 - dx * dx) * 0.35 + dy * 0.12 + feltNap, 0, 1);
          putL(x, y, pick(innerRamp, lit, x, y, 0.45));
        }
      }
    }

    // 2. 丸い鐘形クラウンと優美に波打つつば本体
    const brimBase = 114 + bob;
    for (let y = Math.round(crownTop); y <= Math.round(brimBase + 16); y++) {
      const v = (y - crownTop) / (brimBase - crownTop + 16);
      // 鐘の断面プロフィール：上は丸く、中段はすっと降り、下端は優雅に広がる
      let hw;
      if (v < 0.62) {
        const tv = v / 0.62;
        hw = Math.sqrt(Math.max(0, 1 - Math.pow(1 - tv, 2.05))) * 46;
      } else {
        const tv = (v - 0.62) / 0.38;
        hw = 46 + Math.pow(tv, 1.35) * 19;
      }
      const xCenter = cx + sway * (0.25 + v * 0.65);
      for (let x = Math.round(xCenter - hw); x <= Math.round(xCenter + hw); x++) {
        const u = (x - xCenter) / Math.max(1, hw);
        // つば下端の優美な波曲線（前側を低く、左をやや反り上げ）
        const wave = Math.sin(u * 2.2 - 0.5) * 7.5 + Math.cos(u * 1.1) * 4.5 + Math.sin(ph + u * 2.0) * 1.8;
        const maxBot = brimBase + 2 + wave;
        if (y > maxBot) continue;

        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // フェルトの柔らかな起毛感ノイズ
        const nap = (snoise(x * 0.42, y * 0.42) - 0.5) * 0.14 + (hash2(x, y) - 0.5) * 0.08;
        // 左側クラウンの柔らかい布折れ影
        const fold = Math.exp(-Math.pow((u - 0.34) * 3.8, 2)) * (v > 0.18 && v < 0.58 ? -0.14 : 0);
        // つば外縁の反りハイライト
        const brimLip = y > maxBot - 5.5 ? 0.14 * (1 - (maxBot - y) / 5.5) : 0;
        // 左上から当たる柔らかなベルベット反射
        const crownHi = v < 0.48 && u > -0.65 && u < -0.10 ? 0.16 * (1 - v) : 0;
        let lit = clamp(0.28 + 0.50 * z - 0.24 * u - 0.20 * v + nap + fold + brimLip + crownHi, 0, 1);

        // クラウン下部のリボン帯位置
        const ribY = 83 + bob + Math.pow(u, 2) * 8 + Math.sin(u * 1.4) * 2;
        let col;
        if (y >= ribY && y <= ribY + 13) {
          // サテン黒リボンの滑らかな艶バンド
          const rv = (y - ribY) / 13;
          const sheenShift = Math.sin(ph) * 0.18;
          const sheen = Math.exp(-Math.pow((u + 0.25 - sheenShift) * 3.2, 2)) * 0.36;
          const ribLit = clamp(0.18 + 0.38 * z - 0.15 * u + sheen + (rv < 0.2 || rv > 0.8 ? -0.12 : 0.06), 0, 1);
          col = pick(ribRamp, ribLit, x, y, 0.35);
          // 帯縁の細い飾りステッチ
          if (Math.abs(y - ribY - 2) < 0.6 || Math.abs(y - ribY - 11) < 0.6) {
            if ((x & 3) < 2) col = ribRamp[4];
          }
        } else {
          col = pick(feltRamp, lit, x, y, 0.55);
          // つば端の微細ステッチライン
          if (Math.abs(y - (maxBot - 2.5)) < 0.7 && (x & 3) === 0) col = feltRamp[1];
        }
        putL(x, y, col);
      }
    }

    // 3. 側面の黒い小さなリボン飾り（蝶結びループ＋揺れる垂れ端）
    const bx = 114 + sway * 0.65, by = 92 + bob;
    const flap = Math.sin(ph - 0.5) * 3.2;

    // 左・右のリボンループ
    for (const dir of [-1, 1]) {
      const lx = bx + dir * 11, ly = by - 1 + dir * 1.5;
      for (let y = Math.round(ly - 8); y <= Math.round(ly + 8); y++) {
        for (let x = Math.round(lx - 11); x <= Math.round(lx + 11); x++) {
          const dx = (x - lx) / 10.5;
          const dy = (y - ly) / (6.8 + Math.abs(dx) * 1.8);
          const d = dx * dx + dy * dy;
          if (d <= 1.0) {
            const crease = Math.abs(dy) < 0.28 && Math.abs(dx) < 0.7 ? -0.22 : 0;
            const lit = clamp(0.38 + (1 - d) * 0.42 - dy * 0.24 + crease, 0, 1);
            putL(x, y, pick(ribRamp, lit, x, y, 0.35));
          }
        }
      }
    }
    // そっと動く2本のリボン垂れ端
    for (const [ox, len, fMul] of [[-4, 24, 0.9], [5, 29, 1.3]]) {
      for (let s = 0; s <= len; s++) {
        const u = s / len;
        const tx = bx + ox + Math.sin(u * 2.2) * 3 + flap * u * fMul;
        const ty = by + 4 + s;
        const hw = 3.2 + u * 2.2;
        for (let wx = -hw; wx <= hw; wx++) {
          // 燕尾ノッチ切り欠き
          if (u > 0.86 && Math.abs(wx) < hw * (u - 0.84) * 3.8) continue;
          const lit = clamp(0.28 + 0.38 * Math.cos(wx / hw * 1.2) - u * 0.14, 0, 1);
          putL(tx + wx, ty, pick(ribRamp, lit, Math.round(tx + wx), Math.round(ty), 0.35));
        }
      }
    }
    // 結び目の中心クッション＋小さな真鍮留め飾り
    for (let y = Math.round(by - 5); y <= Math.round(by + 5); y++) {
      for (let x = Math.round(bx - 5); x <= Math.round(bx + 5); x++) {
        const d = Math.hypot((x - bx) / 4.8, (y - by) / 5.2);
        if (d <= 1.0) putL(x, y, pick(ribRamp, 0.55 - d * 0.35, x, y, 0.3));
      }
    }
    for (let y = Math.round(by - 2); y <= Math.round(by + 2); y++) {
      for (let x = Math.round(bx - 2); x <= Math.round(bx + 2); x++) {
        const d = Math.hypot(x - bx, y - by);
        if (d <= 2.2) putL(x, y, goldPin[d < 0.9 ? 3 : x < bx ? 2 : 1]);
      }
    }

    // 外周アウトラインを焼き込んで転写
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeDk;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloche_felt_hat_ribbon_hi;
},
function(){
const finger_cymbals_zills_hi = (() => {
  // 指に付ける真鍮フィンガーシンバル　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 真鍮ゴールド・赤いゴム紐・金属閃光
  const brass = R("#4d2c0b", "#7a4912", "#a86c1c", "#d4942a", "#f0ba48", "#ffdc78", "#fff0ad", "#fffbe0");
  const strapRed = R("#5c131d", "#8c1e2a", "#bd303d", "#e34f57", "#f57c7a");
  const edgeDk = hex("#331c07");
  const sparkHi = hex("#fffce6");
  const sparkGold = hex("#ffe06e");

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 9 || iy < 9 || ix > N - 10 || iy > N - 10) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  function flush(edgeCol) {
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeCol;
      }
    }
    layer.fill(0);
    occ.fill(0);
  }

  function drawStrap(cx, cy, ang, side) {
    // 赤いゴム紐ループ（シンバル背面のスリットから伸びる）
    const co = Math.cos(ang), si = Math.sin(ang);
    for (let a = 0; a < 42; a++) {
      const th = (a / 42) * Math.PI * 2;
      const lx = Math.cos(th) * 19 + side * 14;
      const ly = Math.sin(th) * 11 - 6;
      const rx = cx + lx * co - ly * si;
      const ry = cy + lx * si + ly * co;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy > 5.2) continue;
          const weave = ((Math.round(a + ox) & 1) ? 0.08 : -0.06);
          const lit = clamp(0.45 - Math.sin(th) * 0.25 + weave - oy * 0.08, 0, 1);
          putL(rx + ox, ry + oy, pick(strapRed, lit, Math.round(rx + ox), Math.round(ry + oy), 0.35));
        }
      }
    }
  }

  function drawZill(cx, cy, rx, ry, tilt, flipDome) {
    const co = Math.cos(tilt), si = Math.sin(tilt);
    const pad = Math.ceil(Math.max(rx, ry)) + 8;
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        const u = dx / rx;
        const v = dy / ry;
        const r = Math.hypot(u, v);
        if (r > 1.0) continue;
        // 中央のドーム盛り上がり（旋盤の同心ヘアライン溝付き）
        const dome = r < 0.56 ? Math.sqrt(Math.max(0, 1 - (r / 0.56) ** 2)) * 9.5 : 0;
        const domeOff = flipDome ? dome * 0.45 : -dome * 0.45;
        const px = cx + dx * co - (dy + domeOff) * si;
        const py = cy + dx * si + (dy + domeOff) * co;
        // 放射状アニソトロピー金属光沢（角度で明暗が鋭く切れる）
        const ang = Math.atan2(v, u);
        const lathe = Math.sin(r * 38) * 0.055;
        const sheen = Math.pow(Math.abs(Math.cos(ang + 0.72)), 1.6) * 0.48;
        const lip = r > 0.88 ? 0.14 : 0;
        const domeHi = r < 0.55 && r > 0.15 ? 0.18 * (1 - Math.abs(r - 0.34) * 3) : 0;
        const grain = (hash2(Math.round(px), Math.round(py)) - 0.5) * 0.04;
        const lit = clamp(0.24 + sheen + lathe + lip + domeHi + grain - u * 0.16, 0, 1);
        let col = pick(brass, lit, Math.round(px), Math.round(py), 0.4);
        // 中央の小さな通し穴スロット
        if (r < 0.10) col = edgeDk;
        else if (r > 0.52 && r < 0.57) col = brass[1];
        putL(px, py, col);
      }
    }
    // 縁の厚み側面リム
    for (let a = 0; a < 90; a++) {
      const th = (a / 90) * Math.PI * 2;
      if (Math.sin(th) < -0.1) continue;
      const dx = Math.cos(th) * rx;
      const dy = Math.sin(th) * ry;
      for (let t = 1; t <= 4; t++) {
        const px = cx + dx * co - (dy + t) * si;
        const py = cy + dx * si + (dy + t) * co;
        putL(px, py, brass[Math.cos(th) < -0.2 ? 3 : 1]);
      }
    }
  }

  function drawStar(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let i = -ri; i <= ri; i++) {
      const w = Math.abs(i) < ri * 0.25 ? 2 : Math.abs(i) < ri * 0.55 ? 1 : 0;
      for (let o = -w; o <= w; o++) {
        const col = i === 0 || o === 0 ? sparkHi : sparkGold;
        const x1 = Math.round(cx + i), y1 = Math.round(cy + o);
        const x2 = Math.round(cx + o), y2 = Math.round(cy + i);
        if (x1 > 9 && x1 < N - 9 && y1 > 9 && y1 < N - 9) out[y1 * N + x1] = col;
        if (x2 > 9 && x2 < N - 9 && y2 > 9 && y2 < N - 9) out[y2 * N + x2] = col;
      }
    }
    const dr = Math.round(ri * 0.56);
    for (let i = -dr; i <= dr; i++) {
      const col = Math.abs(i) < dr * 0.4 ? sparkHi : sparkGold;
      out[Math.round(cy + i) * N + Math.round(cx + i)] = col;
      out[Math.round(cy - i) * N + Math.round(cx + i)] = col;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    out.fill(0);

    // チリンと打ち合わさる動作（18コマ目で接触＆閃光）
    let close = 0;
    if (t < 12) close = Math.pow(t / 12, 2.0) * 0.2;
    else if (t < 18) close = 0.2 + Math.pow((t - 12) / 6, 1.5) * 0.8;
    else if (t < 24) close = 1.0 - (t - 18) / 6 * 0.72;
    else close = 0.28 * (1 - (t - 24) / 12);

    const gap = Math.round((1 - close) * 14);
    const tilt = (1 - close) * 0.22;

    // 左のフィンガーシンバル（ゴム紐＋真鍮円盤）
    drawStrap(44 - gap * 0.5, 86, -0.45 - tilt, -1);
    drawZill(56 - gap, 92, 27, 29, -0.28 - tilt, false);
    flush(edgeDk);

    // 右のフィンガーシンバル（手前に重なる角度）
    drawStrap(120 + gap * 0.5, 82, 0.45 + tilt, 1);
    drawZill(106 + gap, 88, 28, 30, 0.24 + tilt, true);
    flush(edgeDk);

    // チリン！星形の金属閃光と音の波紋
    if (t >= 17 && t <= 28) {
      const u = (t - 17) / 11;
      const starSize = Math.sin(u * Math.PI) * 20;
      drawStar(81, 88, starSize);
      // 広がる音波リング
      const ringR = 14 + u * 26;
      for (let a = 0; a < 28; a++) {
        if ((a & 3) === 0) continue;
        const ang = (a / 28) * Math.PI * 2;
        const px = Math.round(81 + Math.cos(ang) * ringR);
        const py = Math.round(88 + Math.sin(ang) * ringR);
        if (px > 10 && px < N - 10 && py > 10 && py < N - 10 && bayer(px, py) > u * 0.8) {
          out[py * N + px] = sparkGold;
        }
      }
    }
    // 待機中の小さなキラリ光沢
    const glint = Math.pow(0.5 + 0.5 * Math.sin((t / FRAMES) * Math.PI * 4), 4);
    if (glint > 0.4 && t < 15) {
      drawStar(48 - gap, 78, Math.round(3 + glint * 5));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return finger_cymbals_zills_hi;
},
function(){
const stone_olive_press_house_hi = (() => {
  // 石臼が外に並ぶオリーブ搾油小屋　12fps・40コマ
  const N = 164;
  const FRAMES = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 砂色石積み・赤瓦屋根・搾油石臼・木扉・オリーブ枝・ランタン
  const stoneRamp = R("#6e5e4b", "#8a7860", "#a69377", "#bfab8c", "#d6c4a5", "#e8dac0");
  const mortarCol = hex("#544637");
  const roofRamp = R("#5e2217", "#85311f", "#ad4429", "#cc5d38", "#e07b4d", "#f0a070");
  const millRamp = R("#47494d", "#63666b", "#82858a", "#a2a6ab", "#c2c6cc");
  const woodRamp = R("#382315", "#543520", "#754b2d", "#96633d");
  const groundRamp = R("#635742", "#857458", "#a89572", "#c4b28d");
  const oliveLeaf = R("#33472b", "#4b633c", "#6c8557", "#95ab7c");
  const oliveFruit = R("#2d1f36", "#4b3554", "#705978");
  const lanternGlow = R("#a34317", "#d97524", "#f7b138", "#ffe680", "#fffbe0");
  const edgeDk = hex("#2e2017");

  // 地面の基礎石敷き
  for (let y = 122; y <= 144; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = (x - 82) / 64;
      const dy = (y - 133) / 11;
      if (dx * dx + dy * dy > 1.0) continue;
      const i = y * N + x;
      const cobble = ((Math.floor(x / 12) + Math.floor(y / 6)) & 1) ? 0.08 : -0.05;
      baseBuf[i] = pick(groundRamp, 0.56 - dy * 0.28 + cobble + (hash2(x, y) - 0.5) * 0.14, x, y, 0.5);
      occ[i] = 1;
    }
  }

  // 石造りの平屋本体（砂色の不揃い石積み＆目地）
  const wx0 = 30, wx1 = 124, wy0 = 76, wy1 = 128;
  for (let y = wy0; y <= wy1; y++) {
    const row = Math.floor((y - wy0) / 8);
    const inMortarY = ((y - wy0) % 8 === 0);
    for (let x = wx0; x <= wx1; x++) {
      const i = y * N + x;
      occ[i] = 1;
      const rowOff = (row & 1) * 7;
      const col = Math.floor((x - wx0 + rowOff) / 14);
      const inMortarX = ((x - wx0 + rowOff) % 14 === 0);
      if (inMortarY || inMortarX) {
        baseBuf[i] = mortarCol;
        continue;
      }
      const bRand = (hash2(col, row) - 0.5) * 0.20;
      const grain = (hash2(x, y) - 0.5) * 0.10;
      const eaveAO = y < wy0 + 6 ? -0.22 : 0;
      const rightShade = x > 98 ? -0.14 : 0.08;
      baseBuf[i] = pick(stoneRamp, 0.56 + bRand + grain + eaveAO + rightShade, x, y, 0.45);
    }
  }
  // 小さな石積み煙突
  for (let y = 30; y <= 54; y++) {
    for (let x = 104; x <= 117; x++) {
      const i = y * N + x;
      occ[i] = 1;
      const mortar = (y % 6 === 0) || ((x + Math.floor(y / 6) * 4) % 7 === 0);
      baseBuf[i] = mortar ? mortarCol : pick(stoneRamp, 0.55 - (x - 104) * 0.03, x, y, 0.4);
    }
  }
  for (let x = 102; x <= 119; x++) {
    baseBuf[29 * N + x] = roofRamp[2];
    baseBuf[30 * N + x] = roofRamp[4];
    occ[29 * N + x] = 1;
    occ[30 * N + x] = 1;
  }

  // 赤瓦の三角屋根（波打つ丸瓦の重なり段）
  const rx0 = 20, rx1 = 136, rTop = 44, rBot = 79;
  for (let y = rTop; y <= rBot; y++) {
    const v = (y - rTop) / (rBot - rTop);
    const pad = Math.round((1 - v) * 20);
    for (let x = rx0 + pad; x <= rx1 - pad; x++) {
      const i = y * N + x;
      occ[i] = 1;
      // 波状の丸瓦列
      const tileWave = Math.sin((x - rx0) * 0.65);
      const course = ((y - rTop) % 7 === 0) ? -0.22 : ((y - rTop) % 7 === 1 ? 0.10 : 0);
      const colorVar = (hash2(Math.floor(x / 9), Math.floor(y / 7)) - 0.5) * 0.16;
      const ridge = y < rTop + 4 ? 0.18 : 0;
      const lit = clamp(0.42 + tileWave * 0.24 + course + colorVar + ridge - v * 0.14, 0, 1);
      baseBuf[i] = pick(roofRamp, lit, x, y, 0.45);
    }
  }

  // アーチ型の重厚な木製入口扉
  const dcx = 64, dy0 = 93, dy1 = 128;
  for (let y = dy0; y <= dy1; y++) {
    for (let x = dcx - 13; x <= dcx + 13; x++) {
      const dx = (x - dcx) / 13.5;
      const inArch = y > dy0 + 12 || (dx * dx + ((y - (dy0 + 12)) / 12) ** 2) <= 1.0;
      if (!inArch) continue;
      const i = y * N + x;
      if (Math.abs(x - dcx) > 10.5 || (y < dy0 + 12 && Math.hypot(dx, (y - (dy0 + 12)) / 12) > 0.80)) {
        baseBuf[i] = pick(stoneRamp, 0.68 - dx * 0.25, x, y, 0.3);
      } else {
        const plank = ((x - dcx) % 4 === 0) ? -0.18 : 0.08;
        const brace = (y === 106 || y === 120) ? -0.12 : 0;
        baseBuf[i] = pick(woodRamp, 0.45 + plank + brace + (hash2(x, y) - 0.5) * 0.1, x, y, 0.35);
      }
    }
  }
  // 小さな格子小窓
  for (let y = 92; y <= 104; y++) {
    for (let x = 37; x <= 47; x++) {
      const border = y === 92 || y === 104 || x === 37 || x === 47;
      baseBuf[y * N + x] = border ? woodRamp[1] : lanternGlow[2 + (y < 98 ? 1 : 0)];
    }
  }

  // 軒先に並ぶ2個の搾油用石臼（石の受け皿＋丸い石輪車）
  const troughX0 = 84, troughX1 = 132, troughY0 = 117, troughY1 = 132;
  for (let y = troughY0; y <= troughY1; y++) {
    for (let x = troughX0; x <= troughX1; x++) {
      const i = y * N + x;
      const rim = y < troughY0 + 3;
      baseBuf[i] = pick(millRamp, (rim ? 0.72 : 0.44) - (y - troughY0) * 0.02 + (hash2(x, y) - 0.5) * 0.12, x, y, 0.4);
      occ[i] = 1;
    }
  }
  // 2枚の立て掛け石臼ホイール
  for (const [mx, my, mr] of [[104, 114, 15], [126, 118, 12]]) {
    for (let y = my - mr; y <= my + mr; y++) {
      for (let x = mx - mr; x <= mx + mr; x++) {
        const dx = x - mx, dy = y - my;
        const d = Math.hypot(dx, dy);
        if (d > mr) continue;
        const i = y * N + x;
        occ[i] = 1;
        if (d < mr * 0.25) {
          baseBuf[i] = woodRamp[1];
        } else {
          // 石臼の放射状の目立て筋
          const groove = Math.sin(Math.atan2(dy, dx) * 14) > 0.65 ? -0.14 : 0.04;
          const lit = clamp(0.55 - (dx + dy) / (mr * 2.5) + groove + (hash2(x, y) - 0.5) * 0.12, 0, 1);
          baseBuf[i] = pick(millRamp, lit, x, y, 0.45);
        }
      }
    }
  }
  // 入口脇のオリーブの鉢木（幹）
  for (let y = 114; y <= 132; y++) {
    for (let x = 26; x <= 38; x++) {
      if (Math.abs(x - 32) <= 5 + (132 - y) * 0.12 && y >= 120) {
        baseBuf[y * N + x] = pick(roofRamp, 0.48 - (x - 32) * 0.05, x, y, 0.35);
        occ[y * N + x] = 1;
      }
    }
  }
  // ランタンの吊り金具
  for (let x = 75; x <= 84; x++) {
    baseBuf[88 * N + x] = woodRamp[0];
    occ[88 * N + x] = 1;
  }

  // 外周アウトライン焼き込み
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) outlined[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) outlined[i] = edgeDk;
    }
  }

  function drawOliveBranch(sway) {
    const twigs = [
      { cx: 32 + sway, cy: 112, ang: -0.9 },
      { cx: 28 + sway * 1.2, cy: 102, ang: -1.4 },
      { cx: 36 + sway * 0.8, cy: 104, ang: -0.4 },
      { cx: 25 + sway * 1.1, cy: 114, ang: -2.0 }
    ];
    for (const tw of twigs) {
      for (let i = 0; i < 6; i++) {
        const a = tw.ang + (i - 2.5) * 0.45;
        const lx = tw.cx + Math.cos(a) * 6;
        const ly = tw.cy + Math.sin(a) * 6;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -3; ox <= 3; ox++) {
            const px = Math.round(lx + ox), py = Math.round(ly + oy);
            if (ox * ox / 9 + oy * oy / 4 <= 1.0 && px > 10 && py > 10) {
              out[py * N + px] = oliveLeaf[(ox + oy < 0) ? 3 : 1];
            }
          }
        }
      }
      // 小さな紫色のオリーブの実
      const fx = Math.round(tw.cx + 2), fy = Math.round(tw.cy + 3);
      out[fy * N + fx] = oliveFruit[1];
      out[fy * N + (fx + 1)] = oliveFruit[2];
      out[(fy + 1) * N + fx] = oliveFruit[0];
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(outlined);

    // 入り口脇のオリーブの小枝がゆらゆら
    drawOliveBranch(Math.sin(ph) * 2.1);

    // 小さなランタンの温かい灯りとゆらめき
    const glow = 0.65 + 0.35 * Math.sin(ph * 2 + Math.sin(ph) * 0.6);
    const lx = 81, ly = 94;
    for (let y = ly - 10; y <= ly + 10; y++) {
      for (let x = lx - 10; x <= lx + 10; x++) {
        const d = Math.hypot(x - lx, y - ly);
        if (d > 10) continue;
        if (d < 3.6) {
          out[y * N + x] = d < 1.8 && glow > 0.7 ? lanternGlow[4] : lanternGlow[3];
        } else {
          const s = (1 - d / 10) * glow;
          if (bayer(x, y) < s * 0.72) out[y * N + x] = lanternGlow[s > 0.45 ? 2 : 1];
        }
      }
    }
    // ランタンの鉄傘
    for (let x = lx - 4; x <= lx + 4; x++) out[(ly - 4) * N + x] = edgeDk;

    // 煙突から細くのぼる優しい白煙
    for (let s = 0; s < 14; s++) {
      const u = ((t / FRAMES) + s / 14) % 1;
      const sy = Math.round(28 - u * 16);
      const sx = Math.round(110 + Math.sin(u * 5 + ph) * 3.5);
      if (sy > 10 && bayer(sx, sy) > u * 0.65) {
        out[sy * N + sx] = hex("#eee6d8");
        if (u < 0.5) out[sy * N + (sx + 1)] = hex("#d6ccba");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_olive_press_house_hi;
},
function(){
const quartz_vein_cliff_wall_hi = (() => {
  // 石英の白い脈が走る岩壁タイル　12fps・40コマ
  const N = 164;
  const FRAMES = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 濃い灰色の硬い岩盤・真っ白な水晶鉱脈・淡い青み結晶反射
  const rockRamp = R("#1a1e24", "#272d36", "#373f4a", "#4a5361", "#606a7a", "#788394", "#94a0b2");
  const quartzRamp = R("#89a5bd", "#b2cce0", "#d4e6f2", "#eaf5fc", "#f7fcff", "#ffffff");
  const mossRamp = R("#2f4531", "#486344");
  const edgeDk = hex("#11151a");

  // 岩盤タイルの角張った自然シルエット（四辺余白あり）
  function insideRock(x, y) {
    const cx = 82, cy = 82;
    const dx = (x - cx) / 62;
    const dy = (y - cy) / 59;
    const ang = Math.atan2(dy, dx);
    const jag = (snoise(Math.cos(ang) * 2.8 + 4, Math.sin(ang) * 2.8 + 4) - 0.5) * 0.16;
    const sq = Math.pow(Math.abs(dx), 4.0) + Math.pow(Math.abs(dy), 4.0);
    return sq <= 0.92 + jag;
  }

  // 斜め石英鉱脈の距離関数（主脈＋枝脈2本）
  function veinDist(x, y) {
    // 主脈：左下から右上へジグザグに走る
    const warp = (snoise(x * 0.08, y * 0.08) - 0.5) * 14 + (snoise(x * 0.22, y * 0.22) - 0.5) * 4;
    const dMain = Math.abs((x + y - 164) * 0.707 + warp);
    // 枝脈1（左上方面へ）
    const dB1 = (x < 86 && y < 86) ? Math.abs((x - y * 0.55 - 40) + warp * 0.45) * 1.15 : 99;
    // 枝脈2（右下方面へ）
    const dB2 = (x > 74 && y > 82) ? Math.abs((y - 0.45 * x - 62) + warp * 0.45) * 1.25 : 99;
    return Math.min(dMain, dB1 + 1.5, dB2 + 1.8);
  }

  // 岩壁ファセットと石英脈を初期化時焼き込み
  const sparkPts = [];
  for (let y = 14; y < N - 14; y++) {
    for (let x = 14; x < N - 14; x++) {
      if (!insideRock(x, y)) continue;
      const i = y * N + x;
      occ[i] = 1;

      const strata = snoise(x * 0.06, y * 0.16);
      const ridge = snoise(x * 0.14 + 7, y * 0.14 - 3);
      const grain = (hash2(x, y) - 0.5) * 0.10;
      const topBias = 1 - (y - 20) / 124;
      const facet = Math.floor(ridge * 4) / 4;
      const litRock = clamp(0.18 + facet * 0.42 + strata * 0.18 + topBias * 0.18 + grain, 0, 1);

      const vd = veinDist(x, y);
      const crystalFacet = Math.abs(Math.sin((x - y) * 0.25 + ridge * 4));
      let col;
      if (vd < 6.8) {
        // 真っ白な石英鉱脈ライン（結晶筋とエッジ透明感）
        const centerBoost = 1 - vd / 6.8;
        const qlit = clamp(0.45 + centerBoost * 0.45 + crystalFacet * 0.22 + (hash2(x, y) - 0.5) * 0.06, 0, 1);
        col = pick(quartzRamp, qlit, x, y, 0.35);
        if (vd < 2.2 && (x + y) % 14 === 0 && hash2(x, y) > 0.45) {
          sparkPts.push({ x, y, ph: sparkPts.length * 0.72 });
        }
      } else if (vd < 9.2) {
        // 鉱脈際の濃い破砕岩影
        col = pick(rockRamp, Math.max(0.05, litRock - 0.28), x, y, 0.4);
      } else {
        // 硬い岩盤（わずかな地衣・苔アクセント）
        col = pick(rockRamp, litRock, x, y, 0.55);
        if (topBias > 0.72 && strata > 0.62 && hash2(x, y) > 0.52) {
          col = mossRamp[topBias > 0.85 ? 1 : 0];
        }
      }
      baseBuf[i] = col;
    }
  }

  // 外周アウトライン
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) outlined[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) outlined[i] = edgeDk;
    }
  }

  // 煌めきの座標が少なすぎた場合の保険点
  const glints = sparkPts.length >= 6 ? sparkPts.slice(0, 12) : [
    { x: 46, y: 118, ph: 0.0 },
    { x: 64, y: 100, ph: 0.8 },
    { x: 82, y: 82, ph: 1.6 },
    { x: 98, y: 66, ph: 2.4 },
    { x: 116, y: 48, ph: 3.2 },
    { x: 58, y: 58, ph: 4.0 },
    { x: 108, y: 104, ph: 4.8 }
  ];

  function drawSparkle(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 1) return;
    for (let i = -ri; i <= ri; i++) {
      const px = cx + i, py = cy + i;
      if (px > 10 && px < N - 10) out[cy * N + px] = Math.abs(i) < ri * 0.5 ? quartzRamp[5] : quartzRamp[3];
      if (py > 10 && py < N - 10) out[py * N + cx] = Math.abs(i) < ri * 0.5 ? quartzRamp[5] : quartzRamp[3];
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(outlined);

    // 鉱脈沿いに光のウェーブと細かな結晶煌めきが次々と瞬く
    const scanPos = (t / FRAMES) * 180;
    for (const g of glints) {
      const distWave = Math.abs(((g.x - g.y + 120) % 180) - scanPos);
      const local = Math.max(0, Math.sin(ph * 2 + g.ph));
      const str = Math.max(local * 0.7, Math.max(0, 1 - distWave / 26));
      if (str > 0.35) {
        drawSparkle(g.x, g.y, 2 + Math.round(str * 6));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quartz_vein_cliff_wall_hi;
}
]);
