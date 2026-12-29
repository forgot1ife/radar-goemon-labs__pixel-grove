window.pixelBatch("7121-hi",[
function(){
const finger_cot_protector_hi = (() => {
  // 指先を守る白い医療用指サック　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const latexMask = new Uint8Array(N * N);
  const axisV = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.48) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 医療用乳白ゴムを青灰の多段階ランプで引き締める（立体陰影・半艶・巻き縁！）
  const rubber = [
    "#2c3b4f", // 最深陰影・内奥縁
    "#445873", // 深い青灰
    "#607694", // 陰影青灰
    "#8299b5", // 中間青灰
    "#a8bccf", // 淡い青灰
    "#c9d8e6", // 乳白寄りの明るみ
    "#e5eef7", // 清潔な乳白
    "#f6faff", // 半艶ハイライト
    "#ffffff"  // 鋭いゴム光沢
  ].map(hex);
  const cavity = ["#1e2938","#2e3e54","#425670"].map(hex);
  const OUT = hex("#223042");
  const SHADOW = hex("#293647");
  const WHITE = hex("#ffffff");

  // 斜め上にすっと立つ立体指サック座標（先端:右上、巻き口:左下）
  const ox = 56, oy = 114;      // 開口中心
  const tx = 108, ty = 42;      // 先端付近
  const dx = tx - ox, dy = ty - oy;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;      // 左上方向が負（主光側）

  // 1. 先に本体（丸い先端ドーム＋緩やかなテーパー円筒＋微細なゴム皺）
  for (let y = 12; y <= 148; y++) {
    for (let x = 22; x <= 144; x++) {
      const px = x - ox, py = y - oy;
      const s = px * ux + py * uy;   // 軸方向距離
      const t = px * nx + py * ny;   // 垂直距離
      if (s < -14 || s > len + 34) continue;

      // 先端ドーム半径（s: len-6 .. len+31）
      let r = 27.5 - clamp(s / len, 0, 1) * 4.5;
      let isDome = false;
      if (s > len) {
        const domeLen = 28.0;
        const ds = (s - len) / domeLen;
        if (ds > 1) continue;
        r = 23.0 * Math.sqrt(Math.max(0, 1 - ds * ds));
        isDome = true;
      }

      if (Math.abs(t) > r + 0.2) continue;
      if (s < 4) continue; // 巻き縁より手前は次工程で描く

      const u = t / Math.max(0.8, r);
      const vDome = isDome ? (s - len) / 28.0 : 0;
      const z = Math.sqrt(Math.max(0, 1 - clamp(u * u + vDome * vDome * 0.45, 0, 1)));
      const micro = (hash2(x, y) - 0.5) * 0.025;

      // 左上からの主光＋ゴム特有の半艶ワイドバンド＋右下エッジの青い反射光！
      const mainL = (-u * 0.58 + vDome * 0.22 + z * 0.62);
      const satin = Math.exp(-Math.pow((u + 0.36) / 0.19, 2)) * 0.28;
      const crispSpec = Math.exp(-Math.pow((u + 0.40) / 0.075, 2)) * 0.30;
      const rimBounce = u > 0.68 ? (u - 0.68) * 0.42 : 0;
      // 巻き縁のすぐ上の柔らかい食い込み影＋わずかなゴムの環状しわ
      const cuffShadow = s < 16 ? -0.34 * Math.pow(1 - (s - 4) / 12, 1.4) : 0;
      const wrinkle = (s > 16 && s < 42) ? Math.sin((s - 16) * 0.72) * 0.045 * (1 - (s - 16) / 26) : 0;

      let lum = 0.22 + 0.64 * mainL + satin + crispSpec + rimBounce + cuffShadow + wrinkle + micro;
      // 右下の縁をしっかり青灰で締める
      if (u > 0.85) lum -= 0.18;
      // 左上先端ドームの乳白ハイライト
      if (isDome && Math.hypot(u + 0.25, vDome - 0.45) < 0.36) lum += 0.24;

      const i = y * N + x;
      base[i] = pick(rubber, clamp(lum, 0, 1), x, y, 0.45);
      occ[i] = 1;
      latexMask[i] = 1;
      axisV[i] = s / (len + 28);
    }
  }

  // 2. 巻き縁（分厚いドーナツ状ロールリム＋裏側の暗い開口穴！）
  // 開口中心 (ox, oy) に沿った3Dトーラス楕円
  const cuffRX = 34.5, cuffRY = 15.8;
  const tubeR = 8.4; // 巻き縁のぷっくり厚み！

  // まず開口の内側穴（暗く深い青灰の窪み）
  for (let y = 84; y <= 148; y++) {
    for (let x = 18; x <= 102; x++) {
      const px = x - ox, py = y - oy;
      const s = px * ux + py * uy;
      const t = px * nx + py * ny;
      const u = t / (cuffRX - 4), v = (s + 4) / (cuffRY - 2);
      const d2 = u * u + v * v;
      if (d2 <= 1) {
        const i = y * N + x;
        const innerShade = clamp(0.18 + (u * 0.35 + v * 0.35) + (1 - Math.sqrt(d2)) * -0.15, 0, 1);
        base[i] = pick(cavity, innerShade, x, y, 0.35);
        occ[i] = 1;
      }
    }
  }

  // ぷっくりと厚いゴム巻き縁トーラス
  for (let y = 78; y <= 150; y++) {
    for (let x = 16; x <= 108; x++) {
      const px = x - ox, py = y - oy;
      const s = px * ux + py * uy;
      const t = px * nx + py * ny;
      const qx = t / cuffRX;
      const qy = (s + 2.5) / cuffRY;
      const rad = Math.hypot(qx, qy);
      const ringCenter = 0.80;
      const distRing = (rad - ringCenter) * cuffRX;
      const normDist = Math.hypot(distRing / tubeR, (s + 1.5 - (qy < 0 ? 0 : 1.0)) / (tubeR * 1.15));
      if (normDist > 1.0) {
        // 巻き縁のすぐ下に落ちるわずかな溝陰影
        if (rad < 1.05 && rad > 0.78 && s > -1 && s < 10) {
          const i = y * N + x;
          if (occ[i]) base[i] = pick(rubber, 0.25, x, y, 0.3);
        }
        continue;
      }
      // 後ろ側のリムの上半分は開口内から少し隠して立体感強調
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, normDist * normDist)));
      const localU = distRing / tubeR;
      const localV = qy;
      const ang = Math.atan2(qy, qx);
      let lum = 0.24 + 0.62 * (-Math.cos(ang) * 0.42 + (localU < 0 ? 0.14 : -0.18) + z * 0.66);
      // 巻き縁のゴム半艶の細い白い照り線
      if (z > 0.76 && Math.cos(ang) < 0.25 && qy < 0.55) lum += 0.26;
      if (Math.sin(ang) > 0.68 && Math.abs(localU) < 0.5) lum -= 0.16;
      // 縁と本体のくびれ溝
      if (normDist > 0.86 && s > 1) lum = 0.08;
      const i = y * N + x;
      base[i] = pick(rubber, clamp(lum, 0, 1), x, y, 0.42);
      occ[i] = 1;
      latexMask[i] = 1;
      axisV[i] = 0.04;
    }
  }

  // 外周輪郭（深い青灰で引き締め！）
  const baseFinal = new Uint32Array(base);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseFinal[i] = OUT;
      }
    }
  }

  function drawSpark(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let k = -r; k <= r; k++) {
      if (cx + k >= 8 && cx + k <= N - 9) out[cy * N + cx + k] = k === 0 ? WHITE : rubber[7];
      if (cy + k >= 8 && cy + k <= N - 9) out[(cy + k) * N + cx] = k === 0 ? WHITE : rubber[7];
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    // 軽く弾む清潔な浮遊バウンス
    const bobY = Math.round(Math.sin(ph) * 3.0);
    const sweep = -0.1 + (t / 26) * 1.25;

    out.fill(0);
    // 薄い接地影（市松ドット）
    const shR = 32 - bobY;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -shR; dx <= shR; dx++) {
        if ((dx * dx) / (shR * shR) + (dy * dy) / 36 <= 1 && ((dx + dy) & 1) === 0) {
          out[(142 + dy) * N + (62 + dx)] = SHADOW;
        }
      }
    }

    for (let y = 10; y < N - 10; y++) {
      const dy = y - bobY;
      if (dy < 8 || dy > N - 9) continue;
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        let c = baseFinal[i];
        if (!c) continue;
        // ゴム曲面に沿って滑らかに走る半艶の白い光沢スイープ
        if (latexMask[i]) {
          const d = Math.abs(axisV[i] - sweep);
          if (d < 0.085 && (c === rubber[5] || c === rubber[6] || c === rubber[7] || c === rubber[4])) {
            c = d < 0.036 ? WHITE : rubber[8];
          }
        }
        out[dy * N + x] = c;
      }
    }

    // 指先と巻き縁の清潔なきらめき星
    if (t >= 16 && t <= 25) {
      drawSpark(96, 36 - bobY, Math.sin(((t - 16) / 9) * Math.PI) * 9);
    }
    if (t >= 4 && t <= 12) {
      drawSpark(36, 102 - bobY, Math.sin(((t - 4) / 8) * Math.PI) * 6);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return finger_cot_protector_hi;
},
function(){
const convection_tank_loop_hi = (() => {
  // 赤青の水が巡る対流実験水槽　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.5) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 透明ガラス・台座・赤い温水・青い冷水・混ざる紫帯
  const glass = ["#4b6b82","#79a1b8","#aecede","#d8edf5","#f4fbff"].map(hex);
  const stand = ["#1e2430","#323b4d","#4d5970","#707e96"].map(hex);
  const heatPad = ["#781e12","#bd3b1c","#f26a2e","#ffb152"].map(hex);
  const icePad = ["#163c6e","#246eb0","#4baee3","#a8e6ff"].map(hex);
  const warmR = ["#691021","#9e192f","#d12a3b","#f2524c","#ff8c75","#ffd0c2"].map(hex);
  const coldB = ["#0d2254","#153f8a","#1f66bd","#3b94e0","#74c4f5","#c9ecff"].map(hex);
  const clearW = ["#78a6c4","#9ac5de","#c2e1f2","#e3f5ff"].map(hex);
  const mixP = ["#5e2369","#8c3582","#bf5799"].map(hex);
  const OUT = hex("#182230");
  const WHITE = hex("#ffffff");

  // 水槽内面領域
  const X0 = 26, X1 = 138, Y0 = 36, Y1 = 114;

  // 静的フレーム（水槽ガラス外枠＋下台の加熱器/冷却器パッド）
  function putB(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }
  // 下台スタンド（左に赤い加温プレート、右に青い冷却プレート）
  for (let y = 117; y <= 136; y++) {
    for (let x = 20; x <= 144; x++) {
      if (y > 128 && x > 36 && x < 128 && y < 135) continue;
      if (y >= 117 && y <= 122 && x >= 32 && x <= 62) {
        putB(x, y, pick(heatPad, 0.55 - (y - 117) * 0.08, x, y, 0.3));
      } else if (y >= 117 && y <= 122 && x >= 102 && x <= 132) {
        putB(x, y, pick(icePad, 0.55 - (y - 117) * 0.08, x, y, 0.3));
      } else {
        const lum = clamp(0.65 - (y - 117) * 0.025 - Math.abs(x - 82) / 140, 0, 1);
        putB(x, y, pick(stand, lum, x, y, 0.38));
      }
    }
  }
  // 水槽背面ガラスの厚み枠
  for (let y = Y0 - 6; y <= Y1 + 3; y++) {
    for (let x = X0 - 5; x <= X1 + 5; x++) {
      const inOuter = x >= X0 - 5 && x <= X1 + 5 && y >= Y0 - 5 && y <= Y1 + 2;
      const inInner = x >= X0 && x <= X1 && y >= Y0 && y <= Y1;
      if (inOuter && !inInner) {
        const rim = (y < Y0 || x < X0) ? 0.80 : (x > X1 ? 0.45 : 0.62);
        putB(x, y, pick(glass, rim, x, y, 0.25));
      }
    }
  }
  // 水槽背面の奥行き上部パース縁
  for (let x = X0 + 4; x <= X1 + 4; x++) {
    putB(x, Y0 - 9, glass[3]);
    putB(x, Y0 - 8, glass[2]);
  }
  for (let y = Y0 - 9; y <= Y0 - 5; y++) {
    putB(X0 - 5 + (Y0 - 5 - y) * 2, y, glass[3]);
    putB(X1 + 4, y, glass[1]);
  }

  // 対流する赤（温水）と青（冷水）の循環渦場を計算するヘルパー
  function drawFlowParticles(phase) {
    // 渦をぐるぐる回る小さな流線ドット（矢印代わりの生き生きとしたトレース！）
    for (let k = 0; k < 14; k++) {
      const u = ((k / 14) + phase) % 1;
      // 時計回りの丸角長方形ループ（左下加熱→上昇→右上冷却→下降→左へ）
      let px, py, col;
      if (u < 0.25) {
        const s = u / 0.25;
        px = 42 + Math.sin(s * Math.PI) * -5;
        py = 104 - s * 58;
        col = warmR[5];
      } else if (u < 0.5) {
        const s = (u - 0.25) / 0.25;
        px = 42 + s * 80;
        py = 46 - Math.sin(s * Math.PI) * 3;
        col = s < 0.55 ? warmR[4] : mixP[2];
      } else if (u < 0.75) {
        const s = (u - 0.5) / 0.25;
        px = 122 + Math.sin(s * Math.PI) * 5;
        py = 46 + s * 58;
        col = coldB[5];
      } else {
        const s = (u - 0.75) / 0.25;
        px = 122 - s * 80;
        py = 104 + Math.sin(s * Math.PI) * 3;
        col = s < 0.55 ? coldB[4] : mixP[1];
      }
      const bx = Math.round(px), by = Math.round(py);
      out[by * N + bx] = WHITE;
      out[by * N + bx + 1] = col;
      out[(by - 1) * N + bx] = col;
    }
  }

  // 静的外枠アウトラインを事前焼き込み（水槽内もocc=1にして輪郭確定）
  const baseFinal = new Uint32Array(base);
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) occ[y * N + x] = 1;
  for (let y = 20; y < 142; y++) {
    const row = y * N;
    for (let x = 14; x < 150; x++) {
      const i = row + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) baseFinal[i] = OUT;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36;
    const rad = ph * Math.PI * 2;
    out.set(baseFinal);

    // 1. 水槽内の澄んだ水＋赤（上昇）と青（下降）が巡る滑らかな対流渦！
    const invW = 1 / (X1 - X0), invH = 1 / (Y1 - Y0);
    for (let y = Y0; y <= Y1; y++) {
      const ny = (y - Y0) * invH;
      const cy = (ny - 0.52) * 1.05;
      const cy2 = cy * cy;
      const dyR = (ny - 0.88) * (ny - 0.88);
      const waveY = Math.sin(rad + y * 0.2) * 0.04;
      const row = y * N;
      for (let x = X0; x <= X1; x++) {
        const nx = (x - X0) * invW;
        const surfY = Y0 + 6 + Math.round(Math.sin(nx * 10 + rad * 2) * 1.4);
        if (y < surfY) {
          out[row + x] = glass[3];
          continue;
        }
        if (y === surfY) {
          out[row + x] = WHITE;
          continue;
        }

        const cx = nx - 0.5;
        const dist = Math.sqrt(cx * cx + cy2);
        const ang = Math.atan2(cy, cx);
        const dR2 = (nx - 0.16) * (nx - 0.16) + dyR;
        const dB2 = (nx - 0.84) * (nx - 0.84) + dyR;
        const redCore = dR2 < 0.22 ? Math.exp(-dR2 * 11.1) : 0;
        const blueCore = dB2 < 0.22 ? Math.exp(-dB2 * 11.1) : 0;
        const ringBand = Math.max(0, 1 - Math.abs(dist - 0.34) * 4.0);
        const swirl = Math.sin(ang - rad + dist * 4.5 + waveY);
        const redStream = clamp(redCore * 1.3 + (ang > 1.8 || ang < -0.15 ? 0.45 * ringBand : 0) + swirl * 0.18, 0, 1);
        const blueStream = clamp(blueCore * 1.3 + (ang > -0.3 && ang < 2.2 ? 0.45 * ringBand : 0) - swirl * 0.18, 0, 1);

        const diff = redStream - blueStream;
        const i = row + x;
        if (diff > 0.22 && redStream > 0.32) {
          out[i] = pick(warmR, clamp(0.32 + redStream * 0.55 - ny * 0.12, 0, 1), x, y, 0.48);
        } else if (diff < -0.22 && blueStream > 0.32) {
          out[i] = pick(coldB, clamp(0.32 + blueStream * 0.55 - ny * 0.12, 0, 1), x, y, 0.48);
        } else if (redStream > 0.28 && blueStream > 0.28) {
          out[i] = pick(mixP, clamp(0.35 + (redStream + blueStream) * 0.35, 0, 1), x, y, 0.45);
        } else {
          out[i] = pick(clearW, clamp(0.55 - ny * 0.18 + Math.sin(nx * 8 + rad) * 0.06, 0, 1), x, y, 0.35);
        }
      }
    }

    // 2. 巡る循環フロー粒子（赤→紫→青のリング運動）
    drawFlowParticles(ph);

    // 3. 手前ガラスの斜め反射光条（水中の色がはっきり透けて見える細帯）
    for (let y = Y0 + 3; y <= Y1 - 3; y++) {
      const gx = X0 + 18 + Math.round((y - Y0) * -0.14);
      if (gx >= X0 && gx + 3 <= X1 && (y % 3 !== 0)) {
        out[y * N + gx] = WHITE;
        out[y * N + gx + 1] = glass[4];
      }
      const gx2 = X0 + 28 + Math.round((y - Y0) * -0.14);
      if (gx2 >= X0 && gx2 <= X1 && y > Y0 + 12 && y < Y1 - 12 && (y & 1) === 0) {
        out[y * N + gx2] = glass[4];
      }
    }

    // 4. 赤と青の実験台インジケーター（左温・右冷の脈動）
    const pPulse = Math.sin(rad * 2) > 0 ? 3 : 2;
    for (let dx = 0; dx < 8; dx++) {
      out[120 * N + 42 + dx] = heatPad[pPulse];
      out[120 * N + 112 + dx] = icePad[pPulse];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return convection_tank_loop_hi;
},
function(){
const bicycle_courier_youth_hi = (() => {
  // 赤い配達鞄の自転車メッセンジャー　12fps・32コマ
  const N = 164;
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.45) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 黄色ヘルメット・赤い防水メッセンジャーバッグ・紺ジャケット・肌・茶髪
  const helmet = ["#8f5708","#c2810c","#ebb015","#fad12f","#ffe666","#fff7bd"].map(hex);
  const bag = ["#420a13","#6e121e","#9c1c28","#cc2933","#ed4747","#ff8075"].map(hex);
  const jacket = ["#162238","#233554","#334b73","#4d6b99","#7294c2"].map(hex);
  const skin = ["#b56752","#d98a70","#f2b194","#ffd4bd","#ffe9db"].map(hex);
  const hair = ["#261412","#42231c","#633828","#855038"].map(hex);
  const strap = ["#1b2029","#2f3642","#4c5566","#7a8599"].map(hex);
  const white = ["#c9d4e0","#f5f8fc"].map(hex);
  const cheek = hex("#ff8899"), eye = hex("#1d1620");
  const OUT = hex("#1c1521"), SHADOW = hex("#262230");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    const i = y * N + x;
    layer[i] = c; occ[i] = 1;
  }
  function flush(edge = OUT) {
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edge;
      }
    }
    layer.fill(0); occ.fill(0);
  }
  function oval(cx, cy, rx, ry, ramp, shadeBias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx, v = dy / ry;
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const lit = clamp(0.18 + 0.78 * (-0.42 * u - 0.56 * v + 0.68 * z) + shadeBias, 0, 1);
        setP(cx + dx, cy + dy, pick(ramp, lit, Math.round(cx + dx), Math.round(cy + dy), 0.42));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * t, py = y0 + dy * t;
        const d = Math.hypot(x - px, y - py);
        if (d > r) continue;
        const z = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        const u = (x - px) / r;
        const lit = clamp(0.22 + 0.74 * (-0.42 * u + z * 0.68), 0, 1);
        setP(x, y, pick(ramp, lit, x, y, 0.4));
      }
    }
  }
  function roundBox(x0, y0, x1, y1, rad, ramp, extraFn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + rad, x1 - rad);
        const cy = clamp(y, y0 + rad, y1 - rad);
        if (Math.hypot(x - cx, y - cy) > rad) continue;
        const u = (x - x0) / Math.max(1, x1 - x0);
        const v = (y - y0) / Math.max(1, y1 - y0);
        let lit = clamp(0.68 - u * 0.24 - v * 0.26, 0, 1);
        if (extraFn) {
          const override = extraFn(x, y, u, v, lit);
          if (override !== null) { setP(x, y, override); continue; }
        }
        setP(x, y, pick(ramp, lit, x, y, 0.42));
      }
    }
  }

  return function(frame = 0) {
    out.fill(0); layer.fill(0); occ.fill(0);
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    // 元気よく小さく弾むリズム
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * -5.5);
    // 右手をぐっと帽子つばへ運んできゅっと直す動き
    const tipAmt = t < 16 ? Math.sin((t / 16) * Math.PI) : 0;
    const bagSwing = Math.round(Math.sin(ph * 2 - 0.5) * 2.2);
    const by = bounce;

    // 地面の市松影
    const shR = 30 + bounce;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -shR; dx <= shR; dx++) {
        if ((dx * dx) / (shR * shR) + (dy * dy) / 25 <= 1 && ((dx + dy) & 1) === 0) {
          out[(142 + dy) * N + (82 + dx)] = SHADOW;
        }
      }
    }

    // 1. 両足・サイクリングシューズ
    capsule(72, 114 + by, 69, 134, 6.5, strap);
    capsule(92, 114 + by, 95, 134, 6.5, strap);
    oval(66, 136, 9.5, 5.5, bag);
    oval(98, 136, 9.5, 5.5, bag);
    flush();

    // 2. 胴体（紺のサイクリングジャケット＋胸の白ライン）
    roundBox(62, 74 + by, 102, 118 + by, 9, jacket, (x, y, u, v) => {
      if (v > 0.36 && v < 0.44) return white[1];
      if (Math.abs(x - 82) <= 1) return jacket[0];
      return null;
    });
    // 左腕（元気に腰のあたり）
    capsule(63, 82 + by, 50, 102 + by, 6.2, jacket);
    oval(49, 105 + by, 5.2, 5.2, skin);
    flush();

    // 3. 赤い防水メッセンジャーバッグ（斜め掛けストラップ＋大バックル！）
    const bx0 = 64 + bagSwing, by0 = 86 + by;
    // 斜めストラップ
    capsule(96, 76 + by, 62 + bagSwing, 102 + by, 3.8, strap);
    // バッグ本体と防水フラップ
    roundBox(bx0, by0, bx0 + 42, by0 + 30, 5, bag, (x, y, u, v) => {
      // 反射テープ（白銀）
      if (v > 0.62 && v < 0.72 && u > 0.14 && u < 0.86) return white[1];
      // フラップの縫い下影
      if (Math.abs(v - 0.56) < 0.05) return bag[0];
      if (u > 0.44 && u < 0.56 && v > 0.50 && v < 0.74) return strap[3];
      return null;
    });
    // ストラップのバックル金具
    roundBox(78, 86 + by, 86, 94 + by, 1.5, strap);
    flush();

    // 4. 頭・明るい笑顔・ほっぺ・茶髪・黄色ヘルメット＆つば
    const hx = 82, hy = 52 + by;
    oval(hx, hy, 22, 20, skin, 0.04);
    // 頬の赤み
    oval(hx - 12, hy + 5, 4, 2.5, [cheek, cheek]);
    oval(hx + 12, hy + 5, 4, 2.5, [cheek, cheek]);
    // くりっと元気な目（ウィンクは入れずキラキラ笑顔）
    oval(hx - 8, hy + 1, 2.6, 3.4, [eye, eye]);
    oval(hx + 8, hy + 1, 2.6, 3.4, [eye, eye]);
    setP(hx - 9, hy - 1, white[1]);
    setP(hx + 7, hy - 1, white[1]);
    // 元気な笑い口
    for (let dx = -5; dx <= 5; dx++) {
      setP(hx + dx, hy + 9 + (dx * dx < 12 ? 2 : 0), bag[1]);
    }
    // はみ出す茶髪の前髪＆もみあげ
    oval(hx - 18, hy - 4, 5.5, 9, hair);
    oval(hx + 18, hy - 4, 5.5, 9, hair);
    oval(hx - 8, hy - 11, 7, 5, hair);
    oval(hx + 5, hy - 12, 8, 4.5, hair);
    flush();

    // 黄色いサイクルヘルメット（通気ベンチレーション溝＋前つば！）
    const capTilt = Math.round(tipAmt * 2);
    oval(hx, hy - 14 + capTilt, 26, 17, helmet, 0.05);
    // ベンチレーション黒スリット
    for (const vx of [-11, 0, 11]) {
      capsule(hx + vx, hy - 25 + capTilt, hx + vx * 0.85, hy - 18 + capTilt, 1.8, strap);
    }
    // つば（帽子のバイザーがぴょこっと少し動く）
    roundBox(hx - 23, hy - 12 + capTilt, hx + 27, hy - 5 + capTilt, 3, helmet);
    // あご紐
    capsule(hx - 18, hy + 2, hx - 6, hy + 17, 1.6, strap);
    capsule(hx + 18, hy + 2, hx + 6, hy + 17, 1.6, strap);
    flush();

    // 5. 右腕（帽子つばをきゅっと直す手！）
    const handX = Math.round(108 - tipAmt * 5);
    const handY = Math.round(62 + by - tipAmt * 19);
    capsule(100, 82 + by, 113, 76 + by - tipAmt * 4, 5.8, jacket);
    capsule(113, 76 + by - tipAmt * 4, handX, handY, 5.2, jacket);
    oval(handX, handY - 2, 5.4, 4.8, skin);
    flush();

    // きゅっと直した瞬間の白い輝きアクセント
    if (tipAmt > 0.65) {
      const sx = 114, sy = 32 + by;
      for (let k = -5; k <= 5; k++) {
        out[sy * N + sx + k] = helmet[5];
        out[(sy + k) * N + sx] = helmet[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bicycle_courier_youth_hi;
},
function(){
const cotton_grass_tuffets_hi = (() => {
  // 白い綿毛が揺れるワタスゲの穂　12fps・36コマ
  const N = 164;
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.45) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 真っ白なふわふわワタスゲ綿毛（淡い青灰〜クリーム白）・湿原の細い緑茎・茶色の萼
  const cotton = ["#7f92a8","#a2b3c7","#c4d1e0","#dfe8f2","#f2f7fc","#ffffff"].map(hex);
  const stem = ["#163826","#225735","#337a45","#4ea156","#75c46b","#a8de8a"].map(hex);
  const bract = ["#3d2618","#613e26","#875a38","#ad7b50"].map(hex);
  const OUT_S = hex("#132b1e"), OUT_C = hex("#58687d");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setP(x, y, c) {
    x = (x + 0.5) | 0; y = (y + 0.5) | 0;
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    const i = y * N + x;
    layer[i] = c; occ[i] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge) {
    if (bx1 < bx0) return;
    const yA = by0 - 1, yB = by1 + 1, xA = bx0 - 1, xB = bx1 + 1;
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) {
      const s = y * N + bx0, e = y * N + bx1 + 1;
      layer.fill(0, s, e); occ.fill(0, s, e);
    }
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 細くしなやかに曲がる緑の茎
  function drawStem(x0, y0, tipX, tipY, archX, thick = 1.9) {
    const steps = 48;
    const mx = (x0 + tipX) * 0.5 + archX;
    const my = (y0 + tipY) * 0.5;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const u = 1 - t;
      const cx = u * u * x0 + 2 * u * t * mx + t * t * tipX;
      const cy = u * u * y0 + 2 * u * t * my + t * t * tipY;
      const r = thick * (1.15 - t * 0.42);
      const ir = Math.ceil(r);
      const r2 = r * r;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy > r2) continue;
          const x = (cx + ox + 0.5) | 0, y = (cy + oy + 0.5) | 0;
          const lit = clamp(0.45 - ox * 0.25 + t * 0.16, 0, 1);
          setP(x, y, pick(stem, lit, x, y, 0.35));
        }
      }
    }
  }

  // ふわふわの白い綿玉（不規則な丸綿毛＋風に流れる繊維のたなびき！）
  function drawCotton(cx, cy, r, windShift, seed) {
    const invR = 1 / r;
    for (let dy = 0; dy <= 6; dy++) {
      const hw = Math.floor((7 - dy) * 0.85);
      for (let dx = -hw; dx <= hw; dx++) {
        setP(cx + dx - windShift * 0.1, cy + r * 0.65 + dy, pick(bract, 0.5 - dx * 0.06, (cx + dx) | 0, (cy + dy) | 0, 0.3));
      }
    }
    const lobes = [
      [0, 0, 1.0], [-0.48, 0.15, 0.68], [0.48, 0.10, 0.72],
      [-0.25, -0.44, 0.68], [0.32, -0.40, 0.70],
      [0.18 + windShift * 0.12, 0.32, 0.56], [-0.20, 0.34, 0.52]
    ];
    const xScaleP = 1 / (1 + Math.max(0, windShift) * 0.14);
    const xScaleN = 1 / (1 + Math.max(0, -windShift) * 0.14);
    const yLim = Math.ceil(r * 1.25), xLim = Math.ceil(r * 1.45);
    for (let dy = -yLim; dy <= yLim; dy++) {
      const vy = dy * invR;
      for (let dx = -xLim; dx <= xLim; dx++) {
        const stretchX = dx > 0 ? dx * xScaleP : dx * xScaleN;
        const ux = stretchX * invR;
        let best = 0;
        let inAny = false;
        for (let m = 0; m < 7; m++) {
          const lb = lobes[m];
          const lx = ux - lb[0], ly = vy - lb[1], lr = lb[2];
          const d2 = (lx * lx + ly * ly) / (lr * lr);
          if (d2 <= 1.0) {
            inAny = true;
            const c = 1 - Math.sqrt(d2);
            if (c > best) best = c;
          }
        }
        const x = (cx + dx + 0.5) | 0, y = (cy + dy + 0.5) | 0;
        const wisp = hash2(x + seed, y);
        if (!inAny) {
          if (dx * windShift > 0 && (ux * ux + vy * vy) < 1.65 && wisp > 0.88) {
            setP(x, y, cotton[4]);
          }
          continue;
        }
        const lit = clamp(0.62 + best * 0.32 - dx * invR * 0.16 - vy * 0.32 + (wisp - 0.5) * 0.14, 0, 1);
        setP(x, y, pick(cotton, lit, x, y, 0.48));
      }
    }
    const dir = windShift >= 0 ? 1 : -1;
    const wLen = Math.round(3 + Math.abs(windShift) * 4.5);
    for (let k = 0; k < wLen; k++) {
      setP(cx + dir * (r * 0.90 + k), cy - 3 + Math.sin(k * 0.6) * 2, cotton[5]);
      if (k < wLen - 2) setP(cx + dir * (r * 0.86 + k), cy + 4 + Math.cos(k * 0.5) * 2, cotton[4]);
    }
  }

  return function(frame = 0) {
    out.fill(0); layer.fill(0); occ.fill(0);
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    // 涼風に吹かれて三つの穂が大きく揃ってたなびく！
    const breeze = Math.sin(ph) * 1.0 + Math.sin(ph * 2 + 0.5) * 0.25;
    const shiftL = Math.round(breeze * 11);
    const shiftM = Math.round(Math.sin(ph - 0.3) * 13);
    const shiftR = Math.round(Math.sin(ph - 0.6) * 12);

    // 1. 根元の湿原の細葉草株（足元のまとまり）
    const baseX = 82, baseY = 139;
    const blades = [
      [40, 108, -9], [52, 97, -7], [65, 103, -4], [75, 92, 2],
      [90, 94, 4], [105, 100, 6], [122, 108, 9], [114, 118, 7], [56, 122, -5]
    ];
    for (const [bx, by, ax] of blades) {
      drawStem(baseX + (bx - baseX) * 0.22, baseY, bx + Math.round(breeze * 5), by, ax, 2.1);
    }

    // 2. 三本のすらりとした細い茎（中央が高く、左右がバランスよく寄り添う）
    const h1 = [54 + shiftL, 69 + Math.abs(shiftL) * 0.22];
    const h2 = [82 + shiftM, 46 + Math.abs(shiftM) * 0.20];
    const h3 = [110 + shiftR, 73 + Math.abs(shiftR) * 0.22];
    drawStem(baseX - 7, baseY, h1[0], h1[1], -8 + shiftL * 0.3, 2.0);
    drawStem(baseX, baseY, h2[0], h2[1], 3 + shiftM * 0.3, 2.2);
    drawStem(baseX + 7, baseY, h3[0], h3[1], 8 + shiftR * 0.3, 1.9);
    flush(OUT_S);

    // 3. 三つの真っ白なふわふわ綿玉！
    drawCotton(h1[0], h1[1], 16.5, breeze, 11);
    drawCotton(h3[0], h3[1], 15.5, breeze * 0.95, 29);
    drawCotton(h2[0], h2[1], 19.2, breeze * 1.05, 47);
    flush(OUT_C);

    // 4. 風に乗ってふわり飛ぶ小さな綿毛2粒（収まりよく内側を通過）
    const d1 = (t / 36);
    const fx1 = Math.round(38 + d1 * 88);
    const fy1 = Math.round(52 + Math.sin(d1 * Math.PI * 3) * 9);
    const fx2 = Math.round(54 + ((d1 + 0.5) % 1) * 70);
    const fy2 = Math.round(36 + Math.cos(d1 * Math.PI * 2) * 7);
    if (fx1 > 12 && fx1 < N - 14) {
      out[fy1 * N + fx1] = cotton[5]; out[fy1 * N + fx1 + 1] = cotton[5];
      out[(fy1 + 1) * N + fx1] = cotton[3];
    }
    if (fx2 > 12 && fx2 < N - 14) {
      out[fy2 * N + fx2] = cotton[5];
      out[(fy2 + 1) * N + fx2 + 1] = cotton[4];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cotton_grass_tuffets_hi;
},
function(){
const patch_bay_modular_synth_hi = (() => {
  // 色ケーブルが交差するモジュラー盤　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.42) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 黒いシンセパネル・銀ジャック・アルミレール・赤青黄パッチケーブル・LED
  const panel = ["#11131a","#1a1d26","#242936","#303747","#3f485c"].map(hex);
  const rail = ["#444e61","#667287","#909eb3","#bdcad9","#e3ebf5"].map(hex);
  const silver = ["#343c4a","#5d6a80","#8d9bb0","#c4d0de","#f2f7fc"].map(hex);
  const knobC = ["#0d0f14","#1d212b","#323847","#50586e"].map(hex);
  const cableR = ["#5c0e19","#991827","#d62a35","#f75d59","#ffa89e"].map(hex);
  const cableB = ["#0c2b5c","#16509c","#2378d6","#54abff","#a8dbff"].map(hex);
  const cableY = ["#6b4807","#ab770f","#e3a91c","#ffd547","#fff2a3"].map(hex);
  const ledOff = hex("#2a2e38");
  const ledCols = [
    [hex("#ff2e4c"), hex("#ff99a8")],
    [hex("#24e87c"), hex("#b5ffd4")],
    [hex("#ffbe24"), hex("#fff0a8")],
    [hex("#24d4ff"), hex("#c2f4ff")]
  ];
  const labelC = hex("#7e8a9e");
  const OUT = hex("#0b0d12"), SHADOW = hex("#12151f");

  const X0 = 18, X1 = 146, Y0 = 28, Y1 = 134;

  // 1. パネル本体＋上下アルミレール＋セクション境界線＋固定ねじ
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const i = y * N + x;
      occ[i] = 1;
      const micro = (hash2(x, y) - 0.5) * 0.05;
      // 外枠の立体ベベル＋上下アルミレール
      if (y < Y0 + 9 || y > Y1 - 9) {
        const ly = y < Y0 + 9 ? (y - Y0) / 8 : (Y1 - y) / 8;
        base[i] = pick(rail, clamp(0.75 - ly * 0.35 - (x - X0) / 420 + micro, 0, 1), x, y, 0.3);
        continue;
      }
      if (x < X0 + 5 || x > X1 - 5) {
        base[i] = pick(rail, x < X0 + 5 ? 0.65 : 0.35, x, y, 0.3);
        continue;
      }
      // つや消し黒アルマイトパネル＋3モジュール区切り線
      if (x === 61 || x === 103) {
        base[i] = panel[0];
        continue;
      }
      if (x === 62 || x === 104) {
        base[i] = panel[4];
        continue;
      }
      const pLit = 0.42 - (y - Y0) / 280 - (x - X0) / 420 + micro;
      base[i] = pick(panel, clamp(pLit, 0, 1), x, y, 0.4);
    }
  }
  // モジュール見出し白シルクライン装飾
  for (const bx of [28, 70, 112]) {
    for (let k = 0; k < 24; k++) base[(Y0 + 13) * N + bx + k] = labelC;
  }
  // ラック固定ねじ（銀色丸）
  for (const [sx, sy] of [[28, Y0 + 4], [54, Y0 + 4], [70, Y0 + 4], [96, Y0 + 4], [112, Y0 + 4], [138, Y0 + 4],
                          [28, Y1 - 4], [54, Y1 - 4], [70, Y1 - 4], [96, Y1 - 4], [112, Y1 - 4], [138, Y1 - 4]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) base[(sy + dy) * N + sx + dx] = (dx === 0 && dy === 0) ? panel[0] : silver[3];
    }
  }

  // ロータリーつまみ（上段に6個）
  const knobs = [[36, 56], [52, 56], [76, 56], [92, 56], [118, 56], [134, 56]];
  const knobAngs = [-2.2, -1.1, -0.6, -2.5, -1.4, -0.8];
  for (let k = 0; k < knobs.length; k++) {
    const [kx, ky] = knobs[k];
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 6.5) continue;
      if (d > 5.0) {
        const notch = Math.sin(Math.atan2(dy, dx) * 10) > 0.2 ? 0.14 : -0.10;
        base[(ky + dy) * N + kx + dx] = pick(knobC, clamp(0.55 - dx * 0.04 - dy * 0.05 + notch, 0, 1), kx + dx, ky + dy, 0.3);
      } else {
        base[(ky + dy) * N + kx + dx] = pick(knobC, clamp(0.46 - dx * 0.05 - dy * 0.06, 0, 1), kx + dx, ky + dy, 0.3);
      }
    }
    // つまみの白い目盛ライン
    const a = knobAngs[k];
    for (let r = 1; r <= 5; r++) {
      base[Math.round(ky + Math.sin(a) * r) * N + Math.round(kx + Math.cos(a) * r)] = silver[4];
    }
  }

  // 銀色の3.5mmジャックを多数配置（2段×9列 = 18個！）
  const jacks = [];
  for (let row = 0; row < 2; row++) {
    const jy = 86 + row * 24;
    for (const jx of [32, 43, 54, 71, 82, 93, 111, 122, 133]) {
      jacks.push([jx, jy]);
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        if (d < 1.9) base[(jy + dy) * N + jx + dx] = panel[0];
        else if (d < 3.0) base[(jy + dy) * N + jx + dx] = pick(silver, clamp(0.75 - dx * 0.1 - dy * 0.1, 0, 1), jx + dx, jy + dy, 0.25);
        else base[(jy + dy) * N + jx + dx] = pick(silver, clamp(0.48 - dx * 0.08 - dy * 0.1, 0, 1), jx + dx, jy + dy, 0.3);
      }
    }
  }

  // 静的外枠アウトライン
  const baseFinal = new Uint32Array(base);
  for (let y = 7; y < N - 7; y++) {
    for (let x = 7; x < N - 7; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) baseFinal[i] = OUT;
    }
  }

  // 交差する赤・青・黄パッチケーブル定義（始点ジャック・終点ジャック・垂れ下がり・色）
  const cables = [
    { a: jacks[0], b: jacks[13], sag: 34, ramp: cableR },
    { a: jacks[4], b: jacks[16], sag: 28, ramp: cableB },
    { a: jacks[2], b: jacks[6],  sag: 30, ramp: cableY },
    { a: jacks[11], b: jacks[17], sag: 24, ramp: cableR },
    { a: jacks[7], b: jacks[12], sag: 32, ramp: cableB }
  ];

  function drawCable(c, pulsePos) {
    const [x0, y0] = c.a, [x1, y1] = c.b;
    const mx = (x0 + x1) * 0.5;
    const my = Math.max(y0, y1) + c.sag;
    const steps = 110;
    // パネルに落ちる影
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, u = 1 - t;
      const px = Math.round(u * u * x0 + 2 * u * t * mx + t * t * x1) + 2;
      const py = Math.round(u * u * y0 + 2 * u * t * my + t * t * y1) + 4;
      if (px >= X0 + 5 && px <= X1 - 5 && py >= Y0 + 9 && py <= Y1 - 9) {
        out[py * N + px] = SHADOW;
        out[(py + 1) * N + px] = SHADOW;
      }
    }
    // 外枠付きの丸いケーブル本体＋光パルス
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, u = 1 - t;
      const cx = u * u * x0 + 2 * u * t * mx + t * t * x1;
      const cy = u * u * y0 + 2 * u * t * my + t * t * y1;
      const gl = Math.exp(-Math.pow((t - pulsePos) / 0.10, 2));
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.1) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        if (d > 2.2) out[y * N + x] = c.ramp[0];
        else {
          const lit = clamp(0.54 - dy * 0.20 - dx * 0.12 + gl * 0.48, 0, 1);
          out[y * N + x] = pick(c.ramp, lit, x, y, 0.25);
        }
      }
    }
    // 両端の成形プラグキャップ
    for (const [px, py] of [c.a, c.b]) {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.0) continue;
        out[(py + dy) * N + px + dx] = d > 3.0 ? OUT : d < 1.8 ? c.ramp[3] : c.ramp[1];
      }
    }
  }

  // LEDインジケーター位置（8個・リズム点滅）
  const leds = [
    [32, 70, 0], [44, 70, 2], [54, 70, 1],
    [71, 70, 3], [82, 70, 0], [93, 70, 2],
    [118, 70, 1], [133, 70, 3]
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const step = Math.floor(t / 4); // 8拍シーケンサー
    out.set(baseFinal);

    // 1. LED点滅（リズムよく交互にチェイス点灯！）
    for (let k = 0; k < leds.length; k++) {
      const [lx, ly, colIdx] = leds[k];
      const on = (k === step) || ((k + 4) % 8 === step && t % 4 < 2);
      const [mainC, hotC] = ledCols[colIdx];
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4) continue;
        if (on) {
          out[(ly + dy) * N + lx + dx] = (dx === 0 && dy === 0) ? hotC : mainC;
        } else {
          out[(ly + dy) * N + lx + dx] = (dx === 0 && dy === 0) ? panel[4] : ledOff;
        }
      }
      // 点灯時の小さな十字ハロー
      if (on) {
        out[(ly - 3) * N + lx] = mainC; out[(ly + 3) * N + lx] = mainC;
        out[ly * N + lx - 3] = mainC; out[ly * N + lx + 3] = mainC;
      }
    }

    // 2. 色パッチケーブル（上を流れる信号パルス）
    for (let k = 0; k < cables.length; k++) {
      const pPos = ((t / 32) * 1.4 + k * 0.27) % 1.2 - 0.1;
      drawCable(cables[k], pPos);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return patch_bay_modular_synth_hi;
},
function(){
const iced_jasmine_flower_tea_hi = (() => {
  // 白い花が浮かぶ冷たいジャスミン茶　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const frontGlass = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.5) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Palettes (dark cool shadow -> warm lit highlight)
  const OUT_D = rgb("#1f2538");
  const OUT_M = rgb("#324d6b");
  const OUT_L = rgb("#5582a3");
  const OUT_FL = rgb("#4e627e");
  const SHADOW = ramp("#2e445c", "#425f7a");
  const GLASS = ramp("#2f5575", "#4c7d9e", "#74a8c7", "#a0cde3", "#c8e6f2", "#e3f5fc", "#f5fcff", "#ffffff");
  const GLASS_IN = ramp("#88bcd6", "#add6e8", "#cdeaf5", "#e4f6fc", "#f4fcff");
  const TEA = ramp("#57290b", "#7c3f11", "#a35b18", "#c87b22", "#e29d2e", "#f3be44", "#fcdb68", "#ffec96", "#fff7c8");
  const TEA_TOP = ramp("#b5731a", "#d6942a", "#ebb842", "#f8d464", "#ffea94", "#fff6c7");
  const ICE = ramp("#3b7396", "#5e9ec0", "#89c5df", "#b8e2f2", "#def4fc", "#f3fcff", "#ffffff");
  const PETAL = ramp("#7b90ab", "#9fb3c9", "#c2d2e3", "#dce6f0", "#eef4fa", "#f8fbff", "#ffffff");
  const STAMEN = ramp("#7c9638", "#b3a934", "#e3c53f", "#f7df65", "#fff4a8");
  const LEAF = ramp("#243b1e", "#395c2b", "#567f3a", "#7aa14e", "#a2c468");

  let cur = work, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, fn, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * (i / n);
      const nx = cx + Math.cos(a) * rx, ny = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, nx, ny) : fn;
      seg(px0, py0, nx, ny, c, w);
      px0 = nx; py0 = ny;
    }
  }
  function part(dest, draw, edgeFn, thick = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dest;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        if (!edgeFn) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 74;
  const TOP_Y = 26;
  const BOT_Y = 140;
  const LIQ_Y = 58;
  const LIQ_BOT = 128;

  function pitcherHW(y) {
    if (y < TOP_Y || y > BOT_Y) return 0;
    if (y < 48) {
      const t = (y - TOP_Y) / 22;
      return 33.5 - Math.sin(t * Math.PI * 0.65) * 5.2;
    }
    if (y < 98) {
      const t = (y - 48) / 50;
      return 28.8 + Math.sin(t * Math.PI * 0.56) * 18.2;
    }
    const t = (y - 98) / 42;
    return 46.8 * Math.sqrt(Math.max(0.14, 1 - t * t * 0.86));
  }
  function spoutExt(y) {
    if (y >= TOP_Y && y < 44) {
      const t = 1 - (y - TOP_Y) / 18;
      return t * t * 15.5;
    }
    return 0;
  }

  function outlinePitcher(x, y) {
    if (y < 40) return x < CX - 10 ? OUT_L : OUT_M;
    if (y > 120 || x > CX + 34) return OUT_D;
    return OUT_M;
  }

  function drawTeaLeaf(dest, cx, cy, ang, sc) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    cur = dest;
    const L = Math.round(9 * sc);
    for (let i = -L; i <= L; i++) {
      const u = i / L;
      const w = (1 - u * u) * 3.1 * sc;
      for (let j = -Math.ceil(w); j <= Math.ceil(w); j++) {
        const lx = cx + i * ca - j * sa;
        const ly = cy + i * sa * 0.58 + j * ca * 0.68;
        const shade = j === 0 ? 0.18 : 0.45 - j * 0.16 - u * 0.12;
        px(lx, ly, pick(LEAF, shade, Math.round(lx), Math.round(ly), 0.35));
      }
    }
  }

  // Build static pitcher base (shadow, handle, back wall, golden tea, thick glass base, leaves)
  function buildBase() {
    base.fill(0);
    // Crisp contact shadow beneath thick glass base
    cur = base;
    ell(CX + 2, 141, 34, 6.2, (x, y, u, v, d2) => pick(SHADOW, d2 < 0.45 ? 0 : 1, x, y, 0.7));
    // Warm golden caustic refraction spot on the shadow's front-right
    ell(CX + 12, 141, 13, 3.0, (x, y, u, v, d2) => d2 < 0.5 ? rgb("#9c7838") : rgb("#5c5a5c"));

    // Glass curved handle on right side
    part(base, () => {
      arc(CX + 41, 82, 23, 29, -1.28, 1.32, (a, x, y) => {
        const u = Math.cos(a);
        return pick(GLASS, 0.58 + Math.sin(a) * -0.18 + (u > 0.3 ? 0.18 : -0.1), Math.round(x), Math.round(y), 0.45);
      }, 9.5);
      arc(CX + 41, 82, 23.8, 29.8, -1.22, 1.24, (a) => {
        if (a > -1.05 && a < 0.05) return GLASS[7];
        if (a > 0.3 && a < 1.15) return GLASS[5];
        return GLASS[3];
      }, 2.4);
      arc(CX + 38.5, 83, 20.5, 26.5, -0.95, 1.05, GLASS[1], 2.0);
      // Thick glass attachment flares
      ell(CX + 38, 54, 6, 4.5, GLASS[3]);
      ell(CX + 40, 108, 7, 5, GLASS[2]);
    }, (x, y) => (y > 98 || x > CX + 60) ? OUT_D : OUT_M, 2);

    // Pitcher outer glass silhouette & cool interior back wall
    part(base, () => {
      for (let y = TOP_Y; y <= BOT_Y; y++) {
        const hw = pitcherHW(y);
        const sp = spoutExt(y);
        const x0 = Math.round(CX - hw - sp);
        const x1 = Math.round(CX + hw);
        for (let x = x0; x <= x1; x++) {
          const u = (x - CX) / (hw || 1);
          const dEdge = Math.min(x - x0, x1 - x);
          if (dEdge < 4.5) {
            const gVal = u < 0 ? 0.82 - dEdge * 0.08 : 0.42 + (dEdge === 1 ? 0.25 : 0);
            px(x, y, pick(GLASS, gVal, x, y, 0.4));
          } else {
            const v = (y - TOP_Y) / (BOT_Y - TOP_Y);
            px(x, y, pick(GLASS_IN, 0.72 - u * 0.28 - v * 0.12, x, y, 0.55));
          }
        }
      }
      // Inside rear rim shadow ellipse
      ell(CX, TOP_Y + 3, 31.5, 8.2, (x, y, u, v) => {
        if (v < 0.05) return pick(GLASS_IN, 0.48 - Math.abs(u) * 0.25, x, y, 0.4);
        return pick(GLASS_IN, 0.85 - v * 0.2, x, y, 0.4);
      });
    }, outlinePitcher, 2);

    // Golden-amber iced jasmine tea body
    cur = base;
    for (let y = LIQ_Y; y <= LIQ_BOT + 2; y++) {
      const hw = Math.max(8, pitcherHW(y) - 5.2);
      const x0 = Math.round(CX - hw);
      const x1 = Math.round(CX + hw);
      const v = (y - LIQ_Y) / (LIQ_BOT - LIQ_Y);
      for (let x = x0; x <= x1; x++) {
        const u = (x - CX) / hw;
        const grain = (noise(x, y) - 0.5) * 0.04;
        // Rich internal refraction: bright honey core, deep amber floor, warm backlit rim
        let lum = 0.82 - v * 0.46 - Math.pow(Math.abs(u + 0.14), 1.65) * 0.42 + grain;
        if (Math.abs(u) > 0.78) lum += 0.22; // backlit glass edge glow
        if (v > 0.72 && Math.abs(u) < 0.55) lum += (v - 0.72) * 0.55; // caustic glow near bottom
        if (y > LIQ_BOT - 3) lum -= 0.14;
        px(x, y, pick(TEA, lum, x, y, 0.55));
      }
    }

    // Sunken jasmine tea leaves visible through golden tea
    drawTeaLeaf(base, CX - 16, 114, 0.35, 1.15);
    drawTeaLeaf(base, CX + 13, 118, -0.45, 1.05);
    drawTeaLeaf(base, CX - 2, 123, 0.12, 0.95);
    drawTeaLeaf(base, CX + 22, 108, -0.9, 0.8);

    // Subtle internal glass curved wall reflection behind liquid
    for (let y = LIQ_Y + 4; y <= LIQ_BOT - 4; y++) {
      const hw = pitcherHW(y) - 7.5;
      if (hw > 10) {
        const n = Math.sin((y - LIQ_Y) * 0.12);
        if (n > -0.2) px(Math.round(CX - hw * 0.84), y, TEA[6]);
        px(Math.round(CX + hw * 0.88), y, TEA[7]);
      }
    }

    // Thick clear glass base slab with crisp caustic lines
    for (let y = LIQ_BOT; y <= BOT_Y - 2; y++) {
      const hw = Math.max(8, pitcherHW(y) - 3.0);
      const v = (y - LIQ_BOT) / (BOT_Y - 2 - LIQ_BOT);
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        let g = 0.68 - Math.abs(u) * 0.32 - v * 0.25;
        if (v > 0.25 && v < 0.55) g += 0.26;
        if (Math.abs(u) < 0.35 && v < 0.45) {
          px(x, y, pick(TEA, 0.55 - v * 0.3, x, y, 0.4));
          continue;
        }
        px(x, y, pick(GLASS, g, x, y, 0.45));
      }
    }
    seg(CX - 22, LIQ_BOT + 4, CX + 18, LIQ_BOT + 4, GLASS[7], 1.6);
    seg(CX - 14, LIQ_BOT + 6, CX + 8, LIQ_BOT + 6, TEA[8], 1.2);
    // Spout tip inner rim highlight
    seg(CX - 46, TOP_Y + 2, CX - 32, TOP_Y + 7, GLASS[6], 3.2);
    seg(CX - 45, TOP_Y + 1, CX - 32, TOP_Y + 6, GLASS[7], 1.2);
    seg(CX - 45, TOP_Y + 5, CX - 33, TOP_Y + 11, GLASS[2], 1.6);

    // Front glass specular layer (overlaid after floating ice/flowers so rim & highlights sit in front)
    frontGlass.fill(0);
    cur = frontGlass;
    // Lower half of upper glass lip
    arc(CX, TOP_Y + 3.5, 32.8, 8.6, 0.14, Math.PI - 0.12, (a) => a > 0.9 && a < 2.2 ? GLASS[7] : GLASS[5], 3.4);
    arc(CX, TOP_Y + 2.2, 33.4, 8.8, Math.PI + 0.18, Math.PI * 2 - 0.14, (a) => a > 4.2 && a < 5.3 ? GLASS[6] : GLASS[3], 2.0);
    arc(CX, TOP_Y + 1.0, 34.0, 9.2, Math.PI + 0.18, Math.PI * 2 - 0.14, OUT_L, 1.5);
    // Spout outer lip
    seg(CX - 47, TOP_Y + 1, CX - 33, TOP_Y + 8, GLASS[7], 2.6);
    seg(CX - 47, TOP_Y + 3, CX - 34, TOP_Y + 10, OUT_L, 1.2);
    // Crisp curved vertical specular strips on pitcher belly
    for (let y = 50; y <= 118; y++) {
      const hw = pitcherHW(y);
      const sx1 = Math.round(CX - hw * 0.72);
      const sx2 = Math.round(CX - hw * 0.56);
      const sx3 = Math.round(CX + hw * 0.74);
      if (y > 54 && y < 114) {
        const w1 = (y > 68 && y < 104) ? 4 : 2;
        for (let k = 0; k < w1; k++) px(sx1 + k, y, k === 0 || k === 1 ? GLASS[7] : GLASS[5]);
        if (y > 66 && y < 92) { px(sx2, y, TEA[8]); px(sx2 + 1, y, GLASS[6]); }
        if (y > 68 && y < 108 && (y & 1) === 0 || (y > 74 && y < 100)) px(sx3, y, GLASS[6]);
        if (y > 72 && y < 98) px(sx3 + 1, y, GLASS[4]);
      }
    }
    // Condensation droplets on exterior glass
    const drops = [[CX + 26, 86, 3.0], [CX + 30, 98, 2.2], [CX - 20, 102, 2.5], [CX + 18, 109, 2.0], [CX - 26, 88, 1.8], [CX + 24, 73, 1.8]];
    for (const [dx, dy, r] of drops) {
      ell(dx, dy, r, r * 1.25, (x, y, u, v) => {
        if (u < -0.15 && v < -0.15) return GLASS[7];
        if (v > 0.45) return GLASS[1];
        return GLASS[4];
      });
      px(dx + r * 0.4, dy + r * 0.9, OUT_M);
    }
  }
  buildBase();

  function drawIceCube(dest, cx, cy, rot, sz) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    part(dest, () => {
      const R = Math.ceil(sz * 1.4) + 2;
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const u = dx * ca + dy * sa;
          const v = (-dx * sa + dy * ca) * 1.35;
          const rx = sz * 0.85, ry = sz * 0.78;
          const corner = Math.max(Math.abs(u) - rx + 2.5, Math.abs(v) - ry + 2.5, 0);
          if (Math.hypot(Math.max(Math.abs(u) - rx + 2.5, 0), Math.max(Math.abs(v) - ry + 2.5, 0)) > 2.6 || Math.abs(u) > rx || Math.abs(v) > ry) continue;
          const topFace = v < -ry * 0.08;
          const edge = Math.abs(u) > rx - 1.5 || Math.abs(v) > ry - 1.5;
          let lv = topFace ? 0.85 - (u / rx) * 0.14 - (v / ry) * 0.12 : 0.36 - (u / rx) * 0.22;
          if (edge && topFace) lv = 0.96;
          if (!topFace && corner > 1.2) lv = 0.25;
          px(cx + dx, cy + dy, pick(ICE, lv, Math.round(cx + dx), Math.round(cy + dy), 0.45));
        }
      }
      // Sharp internal diagonal facet sheen
      seg(cx - sz * 0.45, cy - sz * 0.3, cx + sz * 0.15, cy - sz * 0.1, ICE[6], 1.4);
      px(cx - sz * 0.35, cy - sz * 0.45, ICE[6]);
    }, OUT_M, 1);
  }

  function drawJasmineFlower(dest, cx, cy, ang, sc) {
    part(dest, () => {
      for (let i = 0; i < 5; i++) {
        const a = ang + i * (Math.PI * 2 / 5);
        const fx = cx + Math.cos(a) * 6.8 * sc;
        const fy = cy + Math.sin(a) * 4.0 * sc;
        ell(fx, fy, 4.7 * sc, 2.9 * sc, (x, y, u, v, d2) => {
          const lum = 0.92 - (y - cy) * 0.025 - (x - cx) * 0.012 - d2 * 0.22 + (u * -0.08);
          return pick(PETAL, lum, x, y, 0.45);
        }, a);
        // Subtle petal crease line
        seg(cx + Math.cos(a) * 2.5 * sc, cy + Math.sin(a) * 1.6 * sc, cx + Math.cos(a) * 6.8 * sc, cy + Math.sin(a) * 4.0 * sc, PETAL[2], 1);
      }
      // Golden-chartreuse center bud
      ell(cx, cy, 3.1 * sc, 2.2 * sc, (x, y, u, v) => pick(STAMEN, 0.72 - v * 0.35 - u * 0.18, x, y, 0.35));
      px(cx - 1, cy - 0.5, STAMEN[4]);
      px(cx + 1, cy + 0.5, STAMEN[0]);
    }, OUT_FL, 1);
  }

  function drawSparkle(dest, cx, cy, r, tint) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    cur = dest;
    px(cx, cy, GLASS[7]);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? tint : GLASS[7];
      px(cx - i, cy, c); px(cx + i, cy, c);
      px(cx, cy - i, c); px(cx, cy + i, c);
    }
    if (r >= 4) {
      px(cx - 1, cy - 1, tint); px(cx + 1, cy - 1, tint);
      px(cx - 1, cy + 1, tint); px(cx + 1, cy + 1, tint);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    work.set(base);
    cur = work;

    // Rising delicate tea bubbles
    for (let i = 0; i < 10; i++) {
      const by = 123 - ((f * 1.45 + i * 11.3) % 58);
      const bx = CX - 24 + ((i * 19) % 48) + Math.sin(ph * 2 + i * 1.3) * 3.0;
      if (by > LIQ_Y + 7 && Math.abs(bx - CX) < pitcherHW(by) - 8) {
        const big = i % 3 === 0;
        px(bx, by, TEA[8]);
        if (big) {
          px(bx + 1, by, TEA[7]);
          px(bx, by + 1, TEA[6]);
          px(bx + 1, by + 1, TEA[4]);
        }
      }
    }

    // Elliptical golden tea meniscus surface
    const rx = 26.5, ry = 8.4;
    ell(CX, LIQ_Y, rx + 2.0, ry + 1.8, TEA_TOP[4]);
    ell(CX, LIQ_Y, rx, ry, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      const rip = Math.sin(r * 11 - ph * 2) * 0.1;
      const lum = 0.65 - v * 0.25 - u * 0.16 + rip;
      return pick(TEA_TOP, lum, x, y, 0.5);
    });
    // Expanding delicate surface ripple
    const rp = (f % 24) / 24;
    arc(CX, LIQ_Y, 6 + rp * 16, 2 + rp * 5, 0.25, 2.9, TEA_TOP[5], 1.2);

    // Orbiting ice cubes & white jasmine flowers on surface (Z-sorted)
    const items = [
      { kind: "ice", a: ph, rad: 15.5, sz: 9.2, rot: ph * 0.5 + 0.2 },
      { kind: "ice", a: ph + Math.PI * 0.94, rad: 13.8, sz: 8.2, rot: -ph * 0.5 + 0.7 },
      { kind: "flower", a: ph + Math.PI * 0.42, rad: 12.2, sc: 1.05, spin: ph },
      { kind: "flower", a: ph + Math.PI * 1.46, rad: 15.0, sc: 0.92, spin: -ph + 0.9 },
      { kind: "petal", a: ph + Math.PI * 1.84, rad: 18.2 }
    ];
    for (const it of items) {
      it.x = CX + Math.cos(it.a) * it.rad;
      it.y = LIQ_Y + Math.sin(it.a) * (it.rad * 0.30) + Math.sin(ph * 2 + it.a) * 1.2;
    }
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      if (it.kind === "ice") {
        drawIceCube(work, it.x, it.y - 2.5, it.rot, it.sz);
      } else if (it.kind === "flower") {
        drawJasmineFlower(work, it.x, it.y - 2.8, it.spin, it.sc);
      } else {
        ell(it.x, it.y, 4.0, 2.2, (x, y, u, v) => pick(PETAL, 0.85 - v * 0.3, x, y, 0.4), ph);
        px(it.x - 1, it.y - 1, PETAL[6]);
      }
    }

    // Composite front glass rim, highlights & condensation droplets
    for (let i = 0; i < work.length; i++) {
      if (frontGlass[i]) work[i] = frontGlass[i];
    }

    // Twinkling cold glass sparkles
    const s1 = f % 48;
    if (s1 >= 4 && s1 < 18) drawSparkle(work, CX - 30, 44, [0, 1, 2, 4, 5, 6, 5, 4, 3, 2, 1, 1, 0, 0][s1 - 4], GLASS[4]);
    const s2 = (f + 22) % 48;
    if (s2 >= 4 && s2 < 16) drawSparkle(work, CX + 31, 66, [0, 1, 2, 4, 5, 4, 3, 2, 1, 1, 0, 0][s2 - 4], TEA_TOP[4]);

    // Delicate drifting chilled-air droplets above rim
    for (let i = 0; i < 3; i++) {
      const cyP = 22 - ((f * 0.38 + i * 4.5) % 8);
      const cxP = CX - 18 + i * 19 + Math.sin(ph + i * 2.1) * 3.5;
      cur = work;
      ell(cxP, cyP, 1.1, 1.1, i === 1 ? GLASS[7] : GLASS[5]);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_jasmine_flower_tea_hi;
},
function(){
const airport_baggage_tug_hi = (() => {
  // 荷台を連ねる小さな空港牽引車　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const tugSprite = new Uint32Array(N * N);
  const cartSprite = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.5) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#1e1a29");
  const OUT_Y = rgb("#4a2d18");
  const OUT_B = rgb("#162845");
  const YEL = ramp("#66310b", "#944d0e", "#bf6f12", "#df941a", "#f2b729", "#ffd54f", "#ffea82", "#fff6bd");
  const BLU = ramp("#0f2447", "#193e73", "#265da1", "#3b7ec7", "#5aa1e0", "#89c2f2", "#c4e3fc");
  const GRY = ramp("#242836", "#3a4052", "#555e75", "#76819c", "#9da8bf", "#c4cde0", "#e6ecf7");
  const GLASS = ramp("#3b6485", "#5f93b5", "#8ec1de", "#c2e4f5", "#ebf9ff", "#ffffff");
  const TIRE = ramp("#15131c", "#23202e", "#363245", "#4c485e");
  const BAG_R = ramp("#4f121e", "#7a1d2d", "#aa2c39", "#d6454b", "#f06a65", "#ff9d8f");
  const BAG_T = ramp("#10383a", "#1c5a5c", "#2a827d", "#44ab9e", "#73d1bd", "#b3f0df");
  const BAG_L = ramp("#381c10", "#5c2f1b", "#854829", "#ad653a", "#d18852", "#edb077");
  const BEACON = ramp("#8c2d0b", "#c94910", "#f2781c", "#ffa930", "#ffd966", "#fff6b3", "#ffffff");

  let cur = work, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j, i / Math.max(1, w - 1), j / Math.max(1, h - 1)) : fn;
      if (c) px(x + i, y + j, c);
    }
  }
  function rrect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, i - (w - 1 - r), 0);
        const dy = Math.max(r - j, j - (h - 1 - r), 0);
        if (dx * dx + dy * dy > r * r + 0.5) continue;
        const c = typeof fn === "function" ? fn(x + i, y + j, i / Math.max(1, w - 1), j / Math.max(1, h - 1)) : fn;
        if (c) px(x + i, y + j, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(dest, draw, edgeFn, thick = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dest;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        if (!edgeFn) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildStaticSprites() {
    // === BLUE BAGGAGE CART (right side, x: 92..149) ===
    cartSprite.fill(0);
    // Back steel frame pillars
    part(cartSprite, () => {
      rect(94, 62, 4, 38, (x, y, u) => pick(BLU, 0.25 + (1 - u) * 0.25, x, y, 0.3));
      rect(144, 62, 4, 38, (x, y, u) => pick(BLU, 0.18 + (1 - u) * 0.2, x, y, 0.3));
      rect(94, 64, 54, 4, (x, y, u, v) => pick(BLU, 0.52 - v * 0.3, x, y, 0.3));
      rect(94, 76, 54, 3, BLU[1]);
    }, OUT_B, 2);

    // Stacked detailed luggage
    // 1. Red ribbed hard-shell suitcase (bottom left)
    part(cartSprite, () => {
      rrect(98, 76, 26, 20, 2.5, (x, y, u, v) => {
        const rib = (x - 98) % 5 === 1 ? -0.14 : (x - 98) % 5 === 0 ? 0.1 : 0;
        const lum = 0.85 - v * 0.48 - u * 0.2 + rib;
        return pick(BAG_R, lum, x, y, 0.4);
      });
      rect(103, 76, 3, 20, (x, y, u, v) => pick(YEL, 0.72 - v * 0.25, x, y, 0.25));
      rect(116, 76, 3, 20, (x, y, u, v) => pick(YEL, 0.68 - v * 0.25, x, y, 0.25));
      rect(107, 72, 8, 4, GRY[3]);
      rect(108, 73, 6, 3, OUT_D);
      rect(108, 72, 6, 1, GRY[6]);
      // Corner guards
      rect(98, 76, 4, 3, GRY[5]); rect(120, 76, 4, 3, GRY[4]);
    }, OUT_D, 1);

    // 2. Teal canvas rolling bag (bottom right)
    part(cartSprite, () => {
      rrect(123, 74, 21, 22, 3, (x, y, u, v) => {
        const weave = ((x + y) & 1) ? 0.04 : -0.04;
        const lum = 0.82 - v * 0.45 - u * 0.2 + weave;
        return pick(BAG_T, lum, x, y, 0.45);
      });
      rect(129, 74, 3, 22, (x, y, u, v) => pick(GRY, 0.82 - v * 0.25, x, y, 0.25));
      rect(126, 82, 15, 9, (x, y, u, v) => pick(BAG_T, 0.62 - v * 0.28, x, y, 0.35));
      rect(127, 82, 13, 1, GRY[5]); // zipper track
      px(139, 83, YEL[5]);
    }, OUT_D, 1);

    // 3. Stitched brown leather trunk (top)
    part(cartSprite, () => {
      rrect(106, 56, 28, 20, 2.5, (x, y, u, v) => {
        const grain = (noise(x, y) - 0.5) * 0.08;
        const lum = 0.88 - v * 0.48 - u * 0.22 + grain;
        return pick(BAG_L, lum, x, y, 0.45);
      });
      // Saddle stitching line
      for (let x = 109; x <= 131; x += 3) { px(x, 58, YEL[6]); px(x, 73, YEL[4]); }
      // Brass corner brackets & clasps
      rect(106, 56, 4, 4, YEL[5]); rect(130, 56, 4, 4, YEL[4]);
      rect(106, 72, 4, 4, YEL[3]); rect(130, 72, 4, 4, YEL[2]);
      rect(112, 62, 3, 4, YEL[6]); rect(125, 62, 3, 4, YEL[5]);
      // Leather grip handle
      rrect(116, 51, 8, 5, 1.5, BAG_L[1]);
      rect(118, 53, 4, 3, 0);
      rect(117, 51, 6, 1, BAG_L[4]);
      // Small vintage travel sticker (shapes only, no text)
      rect(115, 67, 7, 5, YEL[6]);
      rect(116, 68, 5, 3, BLU[3]);
      px(119, 69, BAG_R[4]);
    }, OUT_D, 1);

    // Cart lower blue chassis tray & front safety rails
    part(cartSprite, () => {
      rrect(92, 95, 56, 12, 2, (x, y, u, v) => {
        const lum = 0.84 - v * 0.62 - Math.abs(u - 0.35) * 0.2;
        return pick(BLU, lum, x, y, 0.35);
      });
      rect(93, 95, 54, 2, BLU[6]);
      rect(93, 105, 54, 2, BLU[0]);
      // Reflective safety tape dashes
      for (let x = 97; x < 142; x += 9) {
        rect(x, 100, 5, 3, (pxX, pxY) => ((pxX - x) < 3 ? rgb("#ffffff") : rgb("#ffe066")));
      }
      // Front corner vertical rails
      rect(95, 69, 3, 27, (x, y, u) => pick(BLU, 0.72 - u * 0.28, x, y, 0.3));
      rect(142, 69, 3, 27, (x, y, u) => pick(BLU, 0.65 - u * 0.3, x, y, 0.3));
      rect(97, 83, 46, 2, BLU[4]);
      // Wheel wells
      ell(105, 107, 10.5, 9, OUT_D);
      ell(136, 107, 10.5, 9, OUT_D);
    }, OUT_B, 2);

    // === YELLOW AIRPORT TUG (left side, x: 16..81) ===
    tugSprite.fill(0);
    part(tugSprite, () => {
      // Cab interior cavity & seat
      rect(43, 56, 27, 26, rgb("#252a3b"));
      rrect(58, 63, 10, 17, 2, (x, y, u, v) => pick(GRY, 0.35 - v * 0.15 - u * 0.1, x, y, 0.3));
      // Steering column & wheel
      seg(43, 78, 51, 67, GRY[4], 3.2);
      seg(48, 65, 54, 68, GRY[6], 2.2);
      // Cute airport driver silhouette (yellow hard hat + blue vest)
      ell(59, 59, 5.5, 5.2, (x, y, u, v) => pick(YEL, 0.85 - v * 0.35 - u * 0.2, x, y, 0.3));
      rect(53, 60, 11, 1.8, YEL[2]);
      rrect(55, 64, 9, 11, 2, (x, y, u, v) => pick(BLU, 0.72 - v * 0.25 - u * 0.2, x, y, 0.3));
      // High-vis diagonal vest stripe
      seg(56, 65, 62, 74, YEL[6], 1.4);

      // Sloped windshield glass & pillars
      seg(36, 79, 43, 45, GLASS[2], 4.8);
      seg(37, 77, 43, 47, GLASS[4], 2.4);
      seg(38, 70, 42, 52, GLASS[5], 1.4);
      // Rear yellow pillar
      rect(68, 46, 5, 34, (x, y, u) => pick(YEL, 0.55 - u * 0.32, x, y, 0.3));
      // Curved steel cab roof
      rrect(39, 41, 35, 7, 2.5, (x, y, u, v) => pick(YEL, 0.92 - v * 0.5 - u * 0.16, x, y, 0.35));
      rect(42, 41, 29, 2, YEL[7]);

      // Main sturdy rounded yellow chassis body
      for (let y = 76; y <= 106; y++) {
        const x0 = y < 81 ? 24 - (y - 76) * 0.8 : (y > 100 ? 22 : 20);
        const x1 = y < 81 ? 74 : 76;
        for (let x = Math.round(x0); x <= x1; x++) {
          const u = (x - 20) / 56;
          const v = (y - 76) / 30;
          const tex = (noise(x, y) - 0.5) * 0.04;
          let lum = 0.88 - v * 0.52 - Math.abs(u - 0.3) * 0.18 + tex;
          if (y <= 78) lum = 0.96;
          if (y >= 103) lum = 0.22;
          // Subtle recessed body seam
          if (x === 45 && y >= 81 && y <= 100) lum -= 0.25;
          if (y === 89 && x >= 47 && x <= 71) lum -= 0.18;
          px(x, y, pick(YEL, lum, x, y, 0.38));
        }
      }
      // Side grille louvers on hood
      for (let i = 0; i < 3; i++) {
        rect(25, 84 + i * 4, 11, 2, YEL[1]);
        rect(25, 83 + i * 4, 11, 1, YEL[6]);
      }
      // Diagonal hazard caution stripe along lower rear fender
      for (let x = 49; x < 74; x++) {
        for (let y = 94; y < 100; y++) {
          if (((x + y) >> 2) & 1) px(x, y, OUT_D);
        }
      }
      // Heavy rubber front bumper & rear bumper
      rrect(15, 92, 8, 13, 2, (x, y, u, v) => pick(GRY, 0.52 - v * 0.35 - u * 0.12, x, y, 0.3));
      rect(16, 93, 6, 2, GRY[5]);
      rrect(73, 95, 7, 10, 1.5, (x, y, u, v) => pick(GRY, 0.42 - v * 0.3, x, y, 0.3));
      // Warm bright headlight housing & lens
      rrect(19, 80, 5, 8, 1.2, (x, y, u, v) => pick(YEL, 0.96 - v * 0.18, x, y, 0.2));
      rect(19, 81, 3, 5, rgb("#fffce0"));
      px(20, 82, rgb("#ffffff"));
      // Small crimson taillight on rear
      rect(73, 81, 3, 6, rgb("#e03846"));
      px(74, 82, rgb("#ff8f99"));
      // Door step plate
      rect(46, 101, 12, 3, GRY[3]);
      // Side mirror arm
      seg(39, 64, 34, 62, GRY[2], 1.6);
      rect(33, 58, 3, 6, GRY[4]);
      // Deep wheel arch cutouts
      ell(33, 107, 12.2, 11.2, OUT_D);
      ell(64, 107, 12.2, 11.2, OUT_D);
      // Yellow fender brow highlights
      for (let a = Math.PI * 1.05; a < Math.PI * 1.95; a += 0.08) {
        px(33 + Math.cos(a) * 13.0, 107 + Math.sin(a) * 12.0, YEL[6]);
        px(64 + Math.cos(a) * 13.0, 107 + Math.sin(a) * 12.0, YEL[6]);
      }
    }, (x, y) => (y > 96 || x > 70) ? OUT_D : OUT_Y, 2);
  }
  buildStaticSprites();

  // Precompute compact pixel lists for blazing-fast blitting
  function packSprite(src) {
    const idx = [], col = [];
    for (let i = 0; i < src.length; i++) {
      if (src[i]) { idx.push(i); col.push(src[i]); }
    }
    return { idx: new Int32Array(idx), col: new Uint32Array(col) };
  }
  const tugList = packSprite(tugSprite);
  const cartList = packSprite(cartSprite);

  function blit(list, dy) {
    const off = Math.round(dy) * N;
    const idx = list.idx, col = list.col;
    for (let k = 0; k < idx.length; k++) {
      const ti = idx[k] + off;
      if (ti >= 0 && ti < work.length) work[ti] = col[k];
    }
  }

  function drawWheel(cx, cy, r, ang) {
    part(work, () => {
      ell(cx, cy, r, r, (x, y, u, v, d2) => {
        const d = Math.sqrt(d2);
        if (d > 0.56) {
          const tread = Math.sin(Math.atan2(v, u) * 12 - ang * 2) > 0.55 && d > 0.85 ? -0.18 : 0;
          const lum = 0.58 - u * 0.25 - v * 0.35 + tread;
          return pick(TIRE, lum, x, y, 0.35);
        }
        if (d > 0.44) return GRY[2];
        const lum = 0.82 - u * 0.28 - v * 0.28;
        return pick(GRY, lum, x, y, 0.3);
      });
      // Spinning lug bolts & spoke bar
      for (let i = 0; i < 4; i++) {
        const a = ang + i * Math.PI * 0.5;
        seg(cx + Math.cos(a) * r * 0.16, cy + Math.sin(a) * r * 0.16, cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.42, GRY[6], 1.2);
        px(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, TIRE[3]);
      }
      ell(cx, cy, r * 0.16, r * 0.16, GRY[5]);
      px(cx - 1, cy - 1, rgb("#ffffff"));
    }, OUT_D, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const tB = (f % 8 < 4) ? 0 : -2;
    const cB = ((f + 4) % 8 < 4) ? 0 : -2;
    const wAng = -(f / 12) * Math.PI * 2;

    work.fill(0);
    cur = work;

    // Ground contact shadows & scrolling tarmac markings
    ell(49, 120, 35, 5.2, rgb("#454c61"));
    ell(120, 120, 32, 4.8, rgb("#454c61"));
    for (let i = 0; i < 3; i++) {
      const lx = 16 + ((i * 46 + f * 7) % 128);
      const len = Math.min(18, 148 - lx);
      if (len > 3) {
        rect(lx, 127, len, 3, rgb("#9aa6bc"));
        rect(lx, 127, len, 1, rgb("#cdd7e8"));
      }
    }

    // Soft exhaust puffs drifting back-right from tug tailpipe
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 24) / 24;
      if (p < 0.88) {
        const ex = 83 + p * 18;
        const ey = 110 - p * 15 + Math.sin(p * 6) * 2.5;
        const er = p < 0.35 ? 4.2 : p < 0.7 ? 5.6 : 2.8;
        part(work, () => {
          ell(ex, ey, er, er * 0.85, (x, y, u, v) => pick(GRY, 0.94 - v * 0.25 - p * 0.2, x, y, 0.35));
        }, rgb("#5c657d"), 1);
      }
    }

    // Heavy steel coupling drawbar
    part(work, () => {
      seg(76, 102 + tB, 96, 102 + cB, GRY[2], 4.8);
      seg(76, 101 + tB, 96, 101 + cB, GRY[5], 1.8);
      ell(85, 101 + Math.round((tB + cB) * 0.5), 3.0, 2.5, YEL[5]);
      px(84, 100 + Math.round((tB + cB) * 0.5), YEL[7]);
    }, OUT_D, 1);

    // Composite static cart & tug with subtle suspension bounce
    blit(cartList, cB);
    blit(tugList, tB);

    // Rotating amber warning beacon & crisp star rays
    const bx = 56, by = 34 + tB;
    const flash = Math.sin(ph * 4);
    const bright = flash > 0.12;
    part(work, () => {
      rrect(bx - 7, by + 4, 14, 4, 1, GRY[3]);
      rect(bx - 6, by + 4, 12, 1, GRY[5]);
      ell(bx, by - 1, 6.2, 6.8, (x, y, u, v) => {
        if (bright) {
          const core = 1 - Math.hypot(u, v + 0.1);
          return pick(BEACON, 0.55 + core * 0.5, x, y, 0.35);
        }
        return pick(BEACON, 0.45 - u * 0.28 - v * 0.2, x, y, 0.35);
      });
      px(bx - 2, by - 4, BEACON[6]);
    }, OUT_D, 2);

    if (flash > 0.05) {
      const ray = flash > 0.65 ? 11 : 6;
      const g1 = flash > 0.65 ? BEACON[6] : BEACON[4];
      const g2 = flash > 0.65 ? BEACON[4] : BEACON[3];
      for (let i = 1; i <= ray; i++) {
        const c = i < ray * 0.5 ? g1 : g2;
        px(bx - i - 6, by - 1, c); px(bx + i + 6, by - 1, c);
        if (i <= ray - 2) px(bx, by - i - 7, c);
      }
      for (let i = 1; i <= Math.floor(ray * 0.72); i++) {
        const c = i < 4 ? g1 : g2;
        px(bx - i - 5, by - i - 5, c);
        px(bx + i + 5, by - i - 5, c);
      }
    }

    // Headlight glow cone flecks
    const lp = f % 6 < 3;
    rect(11, 81 + tB, 6, 4, lp ? rgb("#fff7bd") : rgb("#ffe066"));
    rect(9, 82 + tB, 3, 2, lp ? rgb("#ffffff") : rgb("#fff09c"));

    // Energetically spinning front wheels
    drawWheel(33, 108, 10.6, wAng);
    drawWheel(64, 108, 10.6, wAng);
    drawWheel(105, 110, 8.6, wAng * 1.25);
    drawWheel(136, 110, 8.6, wAng * 1.25);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airport_baggage_tug_hi;
},
function(){
const obsidian_feather_vortex_hi = (() => {
  // 漆黒の羽根が旋回する影の渦　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.5) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }

  const OUT = rgb("#0d0617");
  const WIND = ramp("#1d0f30", "#2f194a", "#4a2973", "#6d40a3", "#9464cc", "#bc94eb", "#dfc7ff", "#f3e8ff");
  const FEA = ramp("#0f081a", "#1a102b", "#291a42", "#3d2861", "#573b87", "#7c5cb3", "#ad8ce0", "#dfc7ff");
  const CORE = ramp("#0b0512", "#1c0b33", "#3a1966", "#6531ab", "#9e63f0", "#d4a8ff", "#ffffff");
  const QUILL = ramp("#5f408c", "#9773cc", "#cfafff", "#f2e6ff");

  const CX = 82, CY = 82;
  const R_MAX = 60;

  // Precompute polar lookup table for vortex wind layer (super fast rendering!)
  const polarIdx = [];
  const polarR = [];
  const polarA = [];
  for (let y = CY - R_MAX; y <= CY + R_MAX; y++) {
    for (let x = CX - R_MAX; x <= CX + R_MAX; x++) {
      const dx = x - CX, dy = y - CY;
      const r = Math.hypot(dx, dy);
      if (r < 6 || r > R_MAX) continue;
      polarIdx.push(y * N + x);
      polarR.push(r);
      polarA.push(Math.atan2(dy, dx));
    }
  }

  let cur = work, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edgeCol, thick = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = work;
    if (bx1 < bx0) return;
    const xS = Math.max(4, bx0 - thick), xE = Math.min(N - 5, bx1 + thick);
    const yS = Math.max(4, by0 - thick), yE = Math.min(N - 5, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { work[i] = tmp[i]; continue; }
        if (!edgeCol) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) work[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Glossy obsidian raven feather with notched barbs & iridescent violet sheen
  function drawFeather(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      // Exposed curved quill shaft at base
      for (let i = -8; i <= 0; i++) {
        const al = -len * 0.5 + i;
        px(cx + al * ca, cy + al * sa, QUILL[i > -3 ? 2 : 1]);
      }
      const steps = Math.round(len * 1.45);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const along = (t - 0.5) * len;
        const curve = Math.sin(t * Math.PI) * 4.2;
        let prof;
        if (t < 0.24) prof = (t / 0.24) * wid * 0.92;
        else prof = Math.pow(1 - (t - 0.24) / 0.76, 0.7) * wid;
        // Sharp natural barb splits
        let notch = 1.0;
        if (t > 0.3 && t < 0.8) {
          if (Math.abs(t - 0.41) < 0.028 || Math.abs(t - 0.62) < 0.026 || Math.abs(t - 0.74) < 0.02) notch = 0.42;
        }
        const hw = prof * notch;
        const iw = Math.ceil(hw);
        for (let w = -iw; w <= iw; w++) {
          const x = cx + along * ca - (w + curve) * sa;
          const y = cy + along * sa + (w + curve) * ca;
          if (Math.abs(w) <= 0.75) {
            px(x, y, pick(QUILL, 0.25 + t * 0.65, Math.round(x), Math.round(y), 0.2));
          } else {
            // Subtle diagonal barb texture + bright iridescent rim along leading edge
            const barb = ((Math.round(i * 0.7 + Math.abs(w) * 0.9) % 3) === 0) ? -0.1 : 0.06;
            let lum;
            if (w < -hw + 1.5) lum = 0.88 - t * 0.14;
            else if (w < 0) lum = 0.56 - t * 0.18 + barb;
            else lum = 0.24 - t * 0.08 + barb;
            px(x, y, pick(FEA, lum, Math.round(x), Math.round(y), 0.4));
          }
        }
      }
      // Crisp bright tip glint
      px(cx + len * 0.48 * ca, cy + len * 0.48 * sa, FEA[7]);
    }, OUT, 1);
  }

  const feathers = [
    { off: 0.0, r: 42, len: 39, wid: 7.2, tilt: 0.34 },
    { off: 1.05, r: 35, len: 34, wid: 6.4, tilt: 0.44 },
    { off: 2.1, r: 44, len: 37, wid: 6.9, tilt: 0.30 },
    { off: 3.14, r: 32, len: 32, wid: 6.0, tilt: 0.46 },
    { off: 4.19, r: 43, len: 36, wid: 6.8, tilt: 0.32 },
    { off: 5.24, r: 34, len: 30, wid: 5.8, tilt: 0.43 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    work.fill(0);
    cur = work;

    // 1. Precomputed polar swirl wind field
    for (let k = 0; k < polarIdx.length; k++) {
      const r = polarR[k];
      const sp = Math.sin(polarA[k] * 4 + r * 0.13 - ph * 2);
      if (sp > 0.72) {
        const idx = polarIdx[k];
        const x = idx % N, y = (idx / N) | 0;
        const edge = Math.min(1, (R_MAX - r) / 14);
        const lum = (0.16 + (sp - 0.72) * 2.1) * edge;
        work[idx] = pick(WIND, lum, x, y, 0.7);
      }
    }

    // 2. Four delicate spiraling violet wind ribbons pulled inward
    for (let arm = 0; arm < 4; arm++) {
      const baseA = arm * Math.PI * 0.5 - ph * 2;
      for (let k = 0; k <= 52; k++) {
        const t = k / 52;
        const r = 59 - t * 49;
        const a = baseA + t * 2.65;
        const x = CX + Math.cos(a) * r;
        const y = CY + Math.sin(a) * r;
        const w = t > 0.2 && t < 0.72 ? 2.2 : 1.1;
        const col = k < 6 ? WIND[1] : (k % 3 === 0 ? WIND[6] : t > 0.35 && t < 0.8 ? WIND[5] : WIND[3]);
        ell(x, y, w, w, col);
        px(x + 2, y + 2, WIND[0]);
      }
    }

    // 3. Swirling shadow embers & dust motes sucked toward core
    for (let i = 0; i < 18; i++) {
      const t = (f / 48 + i / 18) % 1;
      const r = 57 * (1 - t * 0.82);
      const a = i * 1.7 + t * 4.2 - ph * 2;
      const x = CX + Math.cos(a) * r;
      const y = CY + Math.sin(a) * r;
      const big = i % 3 === 0;
      px(x, y, big ? WIND[7] : WIND[4]);
      if (big) px(x + 1, y, WIND[5]);
    }

    // 4. Six swirling glossy obsidian raven feathers
    for (const fe of feathers) {
      const a = fe.off - ph;
      const breath = Math.sin(ph * 2 + fe.off) * 3.5;
      const rr = fe.r + breath;
      drawFeather(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr, a - Math.PI * 0.5 + fe.tilt, fe.len, fe.wid);
    }

    // 5. Abyssal vortex core orb with pulsing violet rim
    part(() => {
      ell(CX, CY, 13.5, 13.5, (x, y, u, v, d2) => {
        const d = Math.sqrt(d2);
        return pick(CORE, d * 0.62 + (Math.sin(ph * 4) * 0.06), x, y, 0.4);
      });
    }, WIND[3], 2);

    // 6. Crackling electric violet lightning bolts snapping out from core
    const spark = f % 12;
    const baseZ = Math.floor(f / 12) * 1.57;
    if (spark < 9) {
      const len = spark < 3 ? 14 : spark < 6 ? 19 : 12;
      for (let b = 0; b < 3; b++) {
        const ba = baseZ + b * 2.09 + (spark % 2) * 0.25;
        let zx = CX, zy = CY;
        for (let s = 1; s <= 4; s++) {
          const jag = (s & 1 ? 1 : -1) * 4.2;
          const r = s * (len / 4);
          const nx = CX + Math.cos(ba) * r - Math.sin(ba) * jag;
          const ny = CY + Math.sin(ba) * r + Math.cos(ba) * jag;
          seg(zx, zy, nx, ny, s <= 2 ? CORE[6] : CORE[5], s === 1 ? 2 : 1);
          zx = nx; zy = ny;
        }
      }
      ell(CX, CY, spark < 4 ? 5.2 : 3.2, spark < 4 ? 5.2 : 3.2, CORE[6]);
      ell(CX, CY, 2.2, 2.2, rgb("#ffffff"));
      px(CX + 3, CY + 2, CORE[5]);
      px(CX - 3, CY - 2, CORE[5]);
    } else {
      ell(CX, CY, 2.8, 2.8, CORE[5]);
      px(CX, CY, CORE[6]);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_feather_vortex_hi;
},
function(){
const floating_market_dawn_hi = (() => {
  // 朝霧に賑わう運河の水上市場　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.65) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const X0 = 16, Y0 = 16, X1 = 147, Y1 = 147, RAD = 24;
  const HORIZON = 75;
  const SKY = ramp("#4a4a82", "#695d94", "#926fa1", "#be849f", "#e0a092", "#f5be8e", "#ffe0a3", "#fff4cf");
  const RIVER = ramp("#13363b", "#1c4e4f", "#246861", "#318574", "#47a182", "#6ebf90", "#a6d6a0");
  const WOOD = ramp("#291512", "#45241b", "#663925", "#8a5233", "#b07144", "#d19660");
  const ROOF = ramp("#331715", "#54261f", "#7a392b", "#a34e34", "#c96f44");
  const LEAF = ramp("#19362d", "#264d3b", "#386b4a", "#4e8a58", "#6eab66");
  const FRAME_OUT = rgb("#21141c");
  const FRAME_WOOD = ramp("#40281d", "#613e28", "#875a38", "#b07d50");
  const MIST_SKY = rgb("#ffebd9");
  const MIST_W = rgb("#d8efe4");
  const GLINT_A = rgb("#fff4bd");
  const GLINT_B = rgb("#ffd280");
  const WHITE = rgb("#ffffff");

  // Build rounded vignette mask
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      let ok = true;
      if (x < X0 + RAD && y < Y0 + RAD) ok = (x - (X0 + RAD)) ** 2 + (y - (Y0 + RAD)) ** 2 <= RAD ** 2;
      else if (x > X1 - RAD && y < Y0 + RAD) ok = (x - (X1 - RAD)) ** 2 + (y - (Y0 + RAD)) ** 2 <= RAD ** 2;
      else if (x < X0 + RAD && y > Y1 - RAD) ok = (x - (X0 + RAD)) ** 2 + (y - (Y1 - RAD)) ** 2 <= RAD ** 2;
      else if (x > X1 - RAD && y > Y1 - RAD) ok = (x - (X1 - RAD)) ** 2 + (y - (Y1 - RAD)) ** 2 <= RAD ** 2;
      if (ok) mask[y * N + x] = 1;
    }
  }

  let cur = base;
  function px(x, y, c, clip = true) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const i = y * N + x;
    if (clip && !mask[i]) return;
    cur[i] = c;
  }
  function rect(x, y, w, h, fn, clip = true) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j) : fn;
      if (c) px(x + i, y + j, c, clip);
    }
  }
  function ell(cx, cy, rx, ry, fn, clip = true) {
    const R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c, clip);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1, clip = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c, clip);
      else ell(x, y, w * 0.5, w * 0.5, c, clip);
    }
  }

  function drawPalm(bx, by, lean, h) {
    const tx = bx + lean, ty = by - h;
    for (let i = 0; i <= h; i++) {
      const t = i / h;
      const pxX = bx + lean * t * t;
      const pxY = by - i;
      seg(pxX - 1.5, pxY, pxX + 1.5, pxY, WOOD[i % 4 === 0 ? 1 : 2], 1.2);
    }
    for (const ang of [-2.8, -2.2, -1.5, -0.7, -0.1, 0.4]) {
      const fx = tx + Math.cos(ang) * 16, fy = ty + Math.sin(ang) * 10 + 4;
      seg(tx, ty, fx, fy, LEAF[2], 2.2);
      seg(tx, ty - 1, fx, fy - 1, LEAF[3], 1);
    }
  }

  function buildStatic() {
    base.fill(0);
    cur = base;
    // 1. Dawn sky gradient
    for (let y = Y0; y < HORIZON; y++) {
      const t = (y - Y0) / (HORIZON - Y0);
      for (let x = X0; x <= X1; x++) px(x, y, pick(SKY, t, x, y, 0.85));
    }
    // Warm rising sun halo & core
    ell(84, 66, 21, 16, (x, y, u, v, d2) => {
      const d = Math.sqrt(d2);
      if (d < 0.46) return rgb("#fffce0");
      if (d < 0.72) return pick(SKY.slice(5), 1 - (d - 0.46) / 0.26, x, y, 0.85);
      return pick(SKY.slice(4, 7), 1 - (d - 0.72) / 0.28, x, y, 0.9);
    });
    // Distant rose-gold dawn clouds
    for (const [cx, cy, rw, rh] of [[44, 38, 22, 5.2], [116, 33, 24, 5.8], [66, 51, 15, 3.8]]) {
      ell(cx, cy, rw, rh, (x, y, u, v) => v < 0.05 ? rgb("#ffebd9") : rgb("#d69ba6"));
    }

    // 2. Tropical treeline along both canal banks
    for (let x = X0; x <= X1; x++) {
      const edge = Math.min(x - X0, X1 - x);
      const bh = edge < 34 ? 19 + Math.round(Math.sin(x * 0.21) * 5 + Math.cos(x * 0.45) * 3) : 6 + Math.round(Math.sin(x * 0.33) * 3);
      for (let y = HORIZON - bh; y <= HORIZON + 1; y++) {
        const l = (HORIZON - y) / (bh + 1) + (noise(x, y) - 0.5) * 0.2;
        px(x, y, pick(LEAF, l, x, y, 0.6));
      }
    }
    drawPalm(34, HORIZON - 2, -6, 26);
    drawPalm(128, HORIZON - 3, 7, 29);

    // 3. Stilt timber market houses with gabled tiled roofs & warm windows
    // Left bank house
    rect(23, 55, 26, 20, (x, y) => pick(WOOD, (x % 6 === 0 ? 0.28 : 0.46) - (y - 55) * 0.015, x, y, 0.4));
    for (let r = 0; r < 10; r++) {
      rect(19 + r, 55 - r, 34 - r * 2, 1, (x) => pick(ROOF, 0.72 - r * 0.02 - (x > 36 ? 0.25 : 0), x, 55 - r, 0.35));
    }
    rect(29, 62, 5, 5, rgb("#ffdb82")); rect(30, 63, 3, 3, rgb("#fff4bd"));
    rect(39, 62, 5, 5, rgb("#ffca68"));
    // Awning & stilts
    for (let x = 23; x <= 48; x += 6) rect(x, 73, 2, 5, WOOD[0]);
    rect(21, 69, 28, 3, (x) => ((x >> 2) & 1) ? rgb("#d9534f") : rgb("#ffe8c7"));

    // Right bank house
    rect(112, 57, 23, 18, (x, y) => pick(WOOD, (x % 5 === 0 ? 0.2 : 0.35) - (y - 57) * 0.012, x, y, 0.4));
    for (let r = 0; r < 9; r++) {
      rect(108 + r, 57 - r, 31 - r * 2, 1, (x) => pick(ROOF, 0.68 - r * 0.02 - (x > 122 ? 0.28 : 0), x, 57 - r, 0.35));
    }
    rect(119, 63, 5, 5, rgb("#ffcf70")); rect(120, 64, 3, 3, rgb("#fff0b3"));
    for (let x = 113; x <= 133; x += 6) rect(x, 73, 2, 5, WOOD[0]);

    // 4. Emerald-jade canal base gradient
    for (let y = HORIZON; y <= Y1; y++) {
      const t = (y - HORIZON) / (Y1 - HORIZON);
      for (let x = X0; x <= X1; x++) {
        const colDist = Math.max(0, 1 - Math.abs(x - 84) / 42);
        const lum = 0.78 - t * 0.62 + colDist * 0.16;
        px(x, y, pick(RIVER, lum, x, y, 0.75));
      }
    }

    // 5. Rounded wooden vignette frame (zero outer edge contact)
    frameBuf.fill(0);
    cur = frameBuf;
    for (let y = Y0 - 5; y <= Y1 + 5; y++) {
      for (let x = X0 - 5; x <= X1 + 5; x++) {
        if (mask[y * N + x]) continue;
        let minD = 99;
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < N && ny < N && mask[ny * N + nx]) {
              const d = Math.hypot(dx, dy);
              if (d < minD) minD = d;
            }
          }
        }
        if (minD <= 1.5) px(x, y, pick(FRAME_WOOD, y < 82 ? 0.85 : 0.42, x, y, 0.35), false);
        else if (minD <= 3.3) px(x, y, pick(FRAME_WOOD, y < 82 ? 0.52 : 0.18, x, y, 0.35), false);
        else if (minD <= 4.6) px(x, y, FRAME_OUT, false);
      }
    }
  }
  buildStatic();

  function drawBoat(cx, cy, sc, flip, bob, kind) {
    const dir = flip ? -1 : 1;
    const y0 = Math.round(cy + bob);
    cur = work;
    // Soft dark green water reflection shadow
    ell(cx, y0 + 10 * sc, 29 * sc, 5.2 * sc, RIVER[0]);

    // Boatman with woven conical hat (non la)
    const vx = cx - 17 * dir * sc;
    rect(vx - 3.5 * sc, y0 - 13 * sc, Math.max(4, Math.round(7 * sc)), Math.max(6, Math.round(12 * sc)), kind === 2 ? rgb("#8a4668") : rgb("#3d65a8"));
    const hatY = y0 - 19 * sc;
    const hh = Math.max(4, Math.round(8.5 * sc));
    for (let j = 0; j < hh; j++) {
      const hw = j * 1.45 + 1;
      seg(vx - hw, hatY + j, vx + hw, hatY + j, j === 0 ? rgb("#fff5bd") : j < hh - 1 ? rgb("#e0ba67") : rgb("#8c6223"));
    }

    // Vibrant heaped tropical fruit piles
    if (kind === 1) {
      // Mangoes, crimson rambutan/apples, green limes in woven basket
      ell(cx - 5 * dir * sc, y0 - 6 * sc, 9.5 * sc, 6.5 * sc, (x, y, u, v) => rgb(v < -0.2 ? "#ffea82" : u < 0 ? "#f7be2e" : "#c78214"));
      ell(cx + 8 * dir * sc, y0 - 5 * sc, 8.8 * sc, 6.0 * sc, (x, y, u, v) => rgb(v < -0.25 ? "#ff9994" : u < 0 ? "#e04646" : "#9c1e2a"));
      ell(cx + 1 * dir * sc, y0 - 10 * sc, 6.8 * sc, 4.8 * sc, (x, y, u, v) => rgb(v < -0.2 ? "#b8f288" : "#5da83e"));
    } else if (kind === 2) {
      // Dragonfruit, striped watermelons, yellow bananas
      ell(cx - 6 * dir * sc, y0 - 6 * sc, 8.5 * sc, 5.8 * sc, (x, y, u, v) => rgb(v < -0.2 ? "#ffb3cf" : u < 0 ? "#e0437c" : "#9c1f50"));
      ell(cx + 7 * dir * sc, y0 - 5.5 * sc, 9.2 * sc, 5.8 * sc, (x, y, u, v) => ((x + y) & 4) ? rgb("#26632d") : v < -0.2 ? rgb("#7fd160") : rgb("#3d8f40"));
      ell(cx + 0.5 * dir * sc, y0 - 9.5 * sc, 7.2 * sc, 4.2 * sc, (x, y, u, v) => rgb(v < -0.2 ? "#fff4a8" : "#f2c636"));
    } else {
      ell(cx, y0 - 4.5 * sc, 8.5 * sc, 4.6 * sc, (x, y, u, v) => rgb(v < -0.2 ? "#ffd694" : "#e8822a"));
    }

    // Curved timber sampan hull with wood planking sheen
    const hw = 31 * sc;
    for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
      const u = dx / hw;
      const lift = u * u * 8.5 * sc;
      const topY = Math.round(y0 - lift);
      const botY = Math.round(y0 + (1 - u * u * 0.72) * 9.5 * sc);
      for (let y = topY; y <= botY; y++) {
        const v = (y - topY) / Math.max(1, botY - topY);
        const plank = ((y - topY) % Math.max(2, Math.round(3 * sc)) === 0) ? -0.14 : 0;
        const lum = y === topY ? 0.92 : 0.72 - v * 0.6 + plank - u * 0.08 * dir;
        px(cx + dx, y, pick(WOOD, lum, cx + dx, y, 0.35));
      }
      px(cx + dx, topY - 1, FRAME_OUT);
      px(cx + dx, botY + 1, FRAME_OUT);
      if (Math.abs(u) < 0.7) px(cx + dx, topY + 2, WOOD[5]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    work.set(base);
    cur = work;

    // Animated golden sun reflection ripples on emerald canal
    for (let y = HORIZON + 3; y < Y1 - 4; y += 3) {
      const spread = 5 + (y - HORIZON) * 0.42;
      const sx = 84 + Math.sin(ph * 2 + y * 0.28) * 5.0;
      const len = 7 + ((y * 13 + f * 5) % 14);
      for (let dx = -len; dx <= len; dx += 2) {
        if (Math.abs(dx) < spread) px(sx + dx, y, y < 96 ? GLINT_A : GLINT_B);
      }
    }

    // Soft drifting dawn mist ribbon behind hero boats
    const mist1 = f * 2.2;
    for (let y = 62; y <= 84; y += 2) {
      for (let x = X0; x <= X1; x += 2) {
        const w = Math.sin((x - mist1) * 0.085 + y * 0.18) + Math.sin((x - mist1 * 0.5) * 0.045);
        if (w > 0.72 && bayer(x, y) < 0.62) px(x, y, y < 74 ? MIST_SKY : MIST_W);
      }
    }

    // Three sampan market boats bobbing gently (back -> front)
    drawBoat(84, 86, 0.52, false, Math.sin(ph + 1.2) * 1.1, 3);
    drawBoat(53, 110, 0.94, false, Math.sin(ph) * 1.8, 1);
    drawBoat(112, 123, 0.98, true, Math.sin(ph + 2.2) * 1.8, 2);

    // Subtle foreground mist wisps
    const mist2 = f * 2.75;
    for (let y = 93; y <= 102; y += 2) {
      for (let x = X0; x <= X1; x += 2) {
        const w = Math.sin((x - mist2) * 0.075 + y * 0.35);
        if (w > 0.88 && ((x + y) & 2) === 0) px(x, y, MIST_W);
      }
    }

    // Tiny sparkling morning glints on water
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 8) % 48;
      if (k < 6) {
        const sx = 64 + ((i * 19) % 44);
        const sy = 80 + ((i * 17) % 48);
        px(sx, sy, WHITE);
        if (k === 2 || k === 3) {
          px(sx - 1, sy, GLINT_A); px(sx + 1, sy, GLINT_A);
          px(sx, sy - 1, GLINT_A); px(sx, sy + 1, GLINT_A);
        }
      }
    }

    // Composite wooden vignette frame on top
    for (let i = 0; i < work.length; i++) {
      if (frameBuf[i]) work[i] = frameBuf[i];
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_market_dawn_hi;
},
function(){
const park_outdoor_chess_table_hi = (() => {
  // 石盤が埋め込まれた公園対局机　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  function pick(r, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * (r.length - 1) + (bayer(x, y) - 0.5) * d + 0.5), 0, r.length - 1);
    return r[i];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#1e1a28");
  const OUT_S = rgb("#3a4052");
  const STONE = ramp("#3c4252", "#535a6b", "#6c7487", "#8790a3", "#a4adbF", "#c1c9d9", "#dce2ed", "#f0f3f9");
  const MOSS = ramp("#284224", "#3d6630", "#5d8c3e", "#87b556");
  const SQ_W = ramp("#aba394", "#c9c1b2", "#e0d8c8", "#f0eadc", "#faf5eb");
  const SQ_B = ramp("#1d1e2b", "#2c2e40", "#3e4157", "#535770", "#6c718c");
  const W_PC = ramp("#7d6c56", "#a69276", "#c9b69a", "#e3d6be", "#f5ede0", "#ffffff");
  const B_PC = ramp("#1c110d", "#331e15", "#523120", "#75482e", "#9e6642", "#cc946a");

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d2) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(dest, draw, edgeFn, thick = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dest;
    if (bx1 < bx0) return;
    const xS = Math.max(2, bx0 - thick), xE = Math.min(N - 3, bx1 + thick);
    const yS = Math.max(2, by0 - thick), yE = Math.min(N - 3, by1 + thick);
    for (let y = yS; y <= yE; y++) {
      for (let x = xS; x <= xE; x++) {
        const i = y * N + x;
        if (tmp[i]) { dest[i] = tmp[i]; continue; }
        if (!edgeFn) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dest[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function boardPt(u, v) {
    const topY = 40, botY = 91;
    const y = topY + (botY - topY) * v;
    const hw = 37 + v * 16;
    return [82 + (u * 2 - 1) * hw, y];
  }

  function drawPiece(dest, cx, cy, rmp, sqX, sqY, isJump) {
    cur = dest;
    // Contact shadow on board square
    ell(sqX, sqY + 3, isJump ? 7.5 : 10.5, isJump ? 3.5 : 5.0, rgb("#282c3b"));
    part(dest, () => {
      // Stepped circular turned wood base
      ell(cx, cy + 1, 10.5, 5.2, (x, y, u, v) => pick(rmp, 0.72 - u * 0.25 - v * 0.22, x, y, 0.3));
      ell(cx, cy - 2, 9.2, 4.4, (x, y, u, v) => pick(rmp, 0.85 - u * 0.25 - v * 0.16, x, y, 0.3));
      // Lathe-turned waist & flared collar
      for (let j = 2; j <= 19; j++) {
        let w;
        if (j < 6) w = 8.4 - (j - 2) * 0.8;
        else if (j < 13) w = 5.4 - Math.sin((j - 6) / 7 * Math.PI) * 1.1;
        else if (j < 16) w = 7.8 - Math.abs(j - 14.5) * 0.8;
        else w = 4.4;
        const iw = Math.ceil(w);
        for (let dx = -iw; dx <= iw; dx++) {
          const u = dx / w;
          const lum = 0.84 - u * 0.48 - j * 0.012 + (j === 14 ? 0.15 : 0);
          px(cx + dx, cy - j, pick(rmp, lum, Math.round(cx + dx), Math.round(cy - j), 0.3));
        }
      }
      // Spherical knob head & tiny crown finial
      ell(cx, cy - 24, 6.4, 6.4, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        return pick(rmp, 0.16 + 0.84 * clamp(-0.45 * u - 0.55 * v + 0.72 * z, 0, 1), x, y, 0.3);
      });
      px(cx - 2, cy - 26, rmp[rmp.length - 1]);
      ell(cx, cy - 31, 2.0, 2.0, rmp[rmp.length - 2]);
      px(cx, cy - 32, rmp[rmp.length - 1]);
    }, OUT_D, 2);
  }

  function buildStatic() {
    base.fill(0);
    cur = base;
    // Ground cast shadow
    ell(82, 141, 43, 8.2, rgb("#3e4557"));

    // 1. Turned stone pedestal & stepped round base
    part(base, () => {
      // Lower plinth thickness
      ell(82, 134, 33, 12.5, (x, y, u, v) => {
        const gr = (noise(x, y) - 0.5) * 0.12;
        return pick(STONE, 0.62 - u * 0.3 - v * 0.22 + gr, x, y, 0.55);
      });
      ell(82, 128, 29, 10.2, (x, y, u, v) => pick(STONE, 0.78 - u * 0.26 - v * 0.12, x, y, 0.45));
      // Fluted granite cylindrical column
      for (let y = 92; y <= 128; y++) {
        const v = (y - 92) / 36;
        const flare = v < 0.2 ? (0.2 - v) * 28 : v > 0.8 ? (v - 0.8) * 24 : 0;
        const hw = 19 + flare;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const u = (x - 82) / hw;
          const flute = Math.sin(u * Math.PI * 5) * 0.08;
          const speck = noise(x, y) > 0.9 ? -0.14 : noise(x, y) < 0.08 ? 0.12 : 0;
          const ao = y < 103 ? -(103 - y) * 0.032 : 0;
          px(x, y, pick(STONE, 0.66 - u * 0.42 + flute + speck + ao, x, y, 0.5));
        }
      }
      // Subtle weathered moss tufts on base crevices
      for (const [mx, my, r] of [[65, 127, 4.2], [70, 129, 3.0], [96, 131, 4.0], [101, 129, 2.8]]) {
        ell(mx, my, r, r * 0.65, (x, y, u, v) => pick(MOSS, 0.7 - v * 0.35 + (noise(x, y) - 0.5) * 0.25, x, y, 0.4));
      }
    }, (x, y) => y > 118 ? OUT_D : OUT_S, 2);

    // 2. Thick chamfered round stone tabletop
    part(base, () => {
      // Side thickness skirt (granite speckle)
      for (let j = 16; j >= 0; j--) {
        ell(82, 70 + j, 66.5, 32.5, (x, y, u) => {
          const speck = noise(x, y) > 0.92 ? -0.12 : 0;
          return pick(STONE, 0.56 - u * 0.3 - j * 0.02 + speck, x, y, 0.55);
        });
      }
      // Top circular slab
      ell(82, 68, 66.5, 32.5, (x, y, u, v) => {
        const speck = noise(x, y) > 0.9 ? -0.11 : noise(x, y) < 0.08 ? 0.09 : 0;
        const ring = Math.hypot(u, v) > 0.92 ? 0.14 : 0;
        return pick(STONE, 0.78 - u * 0.14 - v * 0.18 + speck + ring, x, y, 0.5);
      });
      // Lower bevel rim catchlight
      for (let a = Math.PI * 0.08; a < Math.PI * 0.92; a += 0.025) {
        px(82 + Math.cos(a) * 65.5, 83 + Math.sin(a) * 32.0, STONE[3]);
        px(82 + Math.cos(a) * 65.5, 68 + Math.sin(a) * 31.8, STONE[7]);
      }
    }, (x, y) => y > 80 ? OUT_D : OUT_S, 2);

    // 3. Recessed inlaid marble 4x4 chess board
    part(base, () => {
      const b0 = boardPt(-0.05, -0.05), b1 = boardPt(1.05, -0.05);
      const b2 = boardPt(1.05, 1.05), b3 = boardPt(-0.05, 1.05);
      poly([b0, b1, b2, b3], STONE[1]);
    }, OUT_D, 1);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const p0 = boardPt(c / 4, r / 4), p1 = boardPt((c + 1) / 4, r / 4);
        const p2 = boardPt((c + 1) / 4, (r + 1) / 4), p3 = boardPt(c / 4, (r + 1) / 4);
        const white = ((r + c) & 1) === 0;
        poly([p0, p1, p2, p3], (x, y) => {
          const vein = Math.sin(x * 0.22 + y * 0.14) > 0.88 ? (white ? -0.14 : 0.16) : 0;
          const lum = 0.72 - r * 0.08 - (x - 82) * 0.003 + vein;
          return pick(white ? SQ_W : SQ_B, lum, x, y, 0.35);
        });
      }
    }

    // 4. Fixed dark walnut chess piece (upper-right square)
    const bp = boardPt(0.625, 0.375);
    drawPiece(base, bp[0], bp[1], B_PC, bp[0], bp[1], false);
  }
  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    work.set(base);
    cur = work;

    // Gentle swaying park grass blades flanking pedestal base
    const sway = Math.round(Math.sin(ph) * 2.5);
    seg(46, 134, 42 + sway, 125, MOSS[2], 1.6);
    seg(49, 136, 47 + sway, 128, MOSS[3], 1.4);
    seg(116, 136, 118 + sway, 128, MOSS[2], 1.4);
    seg(120, 134, 125 + sway, 124, MOSS[3], 1.6);

    // Subtle sunlit polish glint sweeping across marble tiles
    const gl = f % 48;
    if (gl >= 8 && gl < 22) {
      const gx = 54 + (gl - 8) * 4.5;
      const gy = 48 + (gl - 8) * 2.0;
      px(gx, gy, W_PC[5]); px(gx + 1, gy, W_PC[5]);
      px(gx - 1, gy, SQ_W[4]); px(gx + 2, gy, SQ_W[4]);
    }

    // White maple chess piece hops one square right, pauses, and hops back
    let tMove = 0, arcH = 0;
    if (f >= 10 && f < 22) {
      const p = (f - 10) / 12;
      tMove = p;
      arcH = Math.sin(p * Math.PI) * 26;
    } else if (f >= 22 && f < 34) {
      tMove = 1;
    } else if (f >= 34 && f < 46) {
      const p = (f - 34) / 12;
      tMove = 1 - p;
      arcH = Math.sin(p * Math.PI) * 26;
    }
    const wp = boardPt(0.375 + tMove * 0.25, 0.625);
    drawPiece(work, wp[0], wp[1] - arcH, W_PC, wp[0], wp[1], arcH > 3.5);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_outdoor_chess_table_hi;
}
]);
