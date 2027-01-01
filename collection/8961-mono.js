window.pixelBatch("8961-mono",[
function(){
const terr_coral_reef_lagoon_mono = (() => {
  // サンゴ礁の浅瀬 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  // 0=透明 1=黒 2=白
  const baseBuf = new Uint8Array(N);
  const waterMask = new Uint8Array(N);
  const fgBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const tmpMask = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (darkness, x, y) => (bayer(x, y) < darkness ? 1 : 2);

  function setPx(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) buf[iy * S + ix] = v;
  }

  function applyOutline(src, dst, r, col) {
    const r2 = r * r + 0.35;
    const rn = Math.ceil(r);
    for (let y = 3; y <= S - 4; y++) {
      for (let x = 3; x <= S - 4; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = false;
        for (let dy = -rn; dy <= rn && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < S && src[ny * S + nx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = col;
      }
    }
    for (let i = 0; i < N; i++) if (src[i]) dst[i] = src[i];
  }

  function stampCapsule(buf, x0, y0, x1, y1, r0, r1, shadeFn) {
    const maxR = Math.max(r0, r1) + 1;
    const xa = Math.max(3, Math.floor(Math.min(x0, x1) - maxR));
    const xb = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + maxR));
    const ya = Math.max(3, Math.floor(Math.min(y0, y1) - maxR));
    const yb = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + maxR));
    const ax = x1 - x0, ay = y1 - y0, len2 = ax * ax + ay * ay || 1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / len2, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const nx = ex / (r || 1), ny = ey / (r || 1);
          buf[y * S + x] = shadeFn(x, y, nx, ny, t);
        }
      }
    }
  }

  function drawBranchCoral(target, branches, baseDark, tipDark, lineR) {
    tmpMask.fill(0);
    for (const b of branches) {
      stampCapsule(tmpMask, b[0], b[1], b[2], b[3], b[4], b[5], (x, y, nx, ny, t) => {
        const lit = -0.5 * nx - 0.55 * ny;
        let d = baseDark + (tipDark - baseDark) * t - lit * 0.28;
        if (Math.sin((y + x * 0.25) * 0.7) > 0.72 && nx > -0.2) d += 0.16;
        return tone(clamp(d, 0.04, 0.92), x, y);
      });
    }
    applyOutline(tmpMask, target, lineR, 1);
  }

  const CX = 78, CY = 68;
  const RX = 64, RY = 42;
  const RIM_DEPTH = 25;

  function buildBase() {
    const islandMask = new Uint8Array(N);

    // 島全体のシルエット（上側の砂浜リング + 前側の断面崖）
    for (let y = 16; y <= 145; y++) {
      for (let x = 8; x <= 148; x++) {
        const dx = (x - CX) / RX;
        const dyTop = (y - CY) / RY;
        const wobble = Math.sin(Math.atan2(dyTop, dx) * 5 + 0.7) * 0.018
          + Math.sin(Math.atan2(dyTop, dx) * 11) * 0.008;
        const eTop = dx * dx + dyTop * dyTop - wobble;
        const dyBot = (y - (CY + RIM_DEPTH)) / RY;
        const eBot = dx * dx + dyBot * dyBot - wobble;
        const inWall = Math.abs(dx) <= 1.005 && y >= CY && y <= CY + RIM_DEPTH + Math.sqrt(Math.max(0, 1 - dx * dx)) * RY;

        if (eTop <= 1.0 || eBot <= 1.0 || inWall) {
          islandMask[y * S + x] = 1;
        }
      }
    }

    // まず島の内側を断面崖・砂浜・浅瀬に塗り分け
    for (let y = 16; y <= 145; y++) {
      for (let x = 8; x <= 148; x++) {
        const i = y * S + x;
        if (!islandMask[i]) continue;
        const dx = (x - CX) / RX;
        const dy = (y - CY) / RY;
        const wobble = Math.sin(Math.atan2(dy, dx) * 5 + 0.7) * 0.018
          + Math.sin(Math.atan2(dy, dx) * 11) * 0.008;
        const r2 = dx * dx + dy * dy - wobble;

        if (r2 <= 1.0) {
          // 島の上面
          const innerSand = r2 <= 0.77 + Math.sin(x * 0.14 + y * 0.09) * 0.03;
          const rimBand = r2 > 0.87;
          if (!innerSand) {
            // 白い砂浜縁
            let d = 0.06 + Math.max(0, dy) * 0.12 + (rimBand ? 0.10 : 0);
            if (hash(x >> 1, y >> 1) > 0.88 && d < 0.25) d += 0.35;
            if (r2 > 0.96) d = 0.65;
            baseBuf[i] = tone(d, x, y);
            // 砂縁の小石や点描
            if (hash(x, y) > 0.965 && !rimBand) baseBuf[i] = 1;
          } else {
            // 浅瀬の透明感のある水面
            waterMask[i] = 1;
            const dCenter = Math.sqrt(r2);
            let d = 0.18 + (1 - dCenter) * 0.16 + Math.max(0, -dy) * 0.08;
            // 水底の白い砂だまり
            const sandPatch1 = Math.hypot((x - 56) / 17, (y - 68) / 10);
            const sandPatch2 = Math.hypot((x - 98) / 15, (y - 78) / 9);
            const sandPatch3 = Math.hypot((x - 76) / 22, (y - 90) / 8);
            if (sandPatch1 < 1 || sandPatch2 < 1 || sandPatch3 < 1) d -= 0.14;
            // 内側の岸陰
            if (dy < -0.35 && dCenter > 0.66) d += 0.26;
            // 水深による薄い斜めハッチング
            if (dCenter < 0.56 && ((x + y * 2) % 7 === 0) && bayer(x, y) < 0.45) d += 0.16;
            baseBuf[i] = tone(clamp(d, 0.03, 0.72), x, y);
            // 岸辺の白い水際リム
            if (r2 > 0.70 + Math.sin(x * 0.14 + y * 0.09) * 0.03 && dy < 0.35) {
              baseBuf[i] = 2;
            }
          }
        } else {
          // 前側断面（透明な水層断面＋砂地・岩層）
          const topEdge = CY + Math.sqrt(Math.max(0, 1 - dx * dx + wobble)) * RY;
          const depth = y - topEdge;
          const rightShade = dx > 0.18 ? (dx - 0.18) * 0.42 : 0;
          if (depth < 4) {
            // 断面の白い砂縁ハイライト
            baseBuf[i] = depth < 2.2 ? 2 : 1;
          } else if (depth < 12) {
            // 透き通る水の側面バンド
            let d = 0.28 + (depth - 4) * 0.045 + rightShade;
            if (((x - y) & 7) === 0 && bayer(x, y) < 0.6) d += 0.22;
            if (depth >= 10.6) d = 0.85;
            baseBuf[i] = tone(clamp(d, 0.1, 0.92), x, y);
          } else if (depth < 19) {
            // 明るい砂岩層
            const strata = Math.sin(x * 0.11 + depth * 0.9) * 0.09;
            let d = 0.42 + rightShade + strata + (depth - 12) * 0.03;
            if (hash(x, y >> 1) > 0.90) d += 0.28;
            if (((x * 3 + y) % 13 === 0) && depth > 13 && depth < 18) d += 0.35;
            baseBuf[i] = tone(clamp(d, 0.15, 0.92), x, y);
          } else {
            // 下底の濃い岩盤陰
            let d = 0.68 + rightShade * 0.6 + (depth - 19) * 0.045;
            if (((x + y) & 3) === 0) d += 0.12;
            if (((x - y) % 5 === 0) && dx > 0.1) d += 0.18;
            baseBuf[i] = tone(clamp(d, 0.45, 0.96), x, y);
          }
        }
      }
    }

    // 島の断面の境目に細い黒ライン
    for (let x = 16; x <= 140; x++) {
      const dx = (x - CX) / RX;
      if (Math.abs(dx) > 0.98) continue;
      const topEdge = CY + Math.sqrt(Math.max(0, 1 - dx * dx)) * RY;
      setPx(baseBuf, x, topEdge, 1);
      setPx(baseBuf, x, topEdge + 1, 1);
      if (Math.sin(x * 0.22) > -0.6) setPx(baseBuf, x, topEdge + 12, 1);
    }

    // 水面の小石とヒトデ
    const drawPebble = (cx, cy, rx, ry) => {
      tmpMask.fill(0);
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v <= 1) {
            const d = 0.16 + Math.max(0, u * 0.35 + v * 0.45) * 0.55;
            setPx(tmpMask, x, y, tone(d, x, y));
          }
        }
      }
      applyOutline(tmpMask, baseBuf, 1.3, 1);
    };
    drawPebble(34, 72, 6, 4);
    drawPebble(121, 67, 5.5, 3.5);
    drawPebble(114, 92, 6.5, 4);
    drawPebble(46, 94, 4.5, 3);

    // 左の赤い枝サンゴ風（白地×細かな点描と濃い枝陰）
    drawBranchCoral(fgBuf, [
      [44, 62, 42, 48, 3.8, 2.8],
      [42, 49, 34, 34, 2.8, 1.9],
      [34, 34, 31, 25, 1.9, 1.4],
      [38, 41, 41, 29, 2.1, 1.5],
      [42, 48, 50, 34, 2.8, 2.0],
      [50, 34, 52, 24, 2.0, 1.4],
      [47, 42, 57, 36, 2.0, 1.3]
    ], 0.32, 0.08, 1.8);

    // 右奥の大きな角サンゴ
    drawBranchCoral(fgBuf, [
      [104, 58, 106, 42, 4.2, 3.0],
      [106, 42, 99, 27, 2.9, 1.8],
      [99, 27, 96, 19, 1.7, 1.3],
      [103, 35, 108, 23, 2.1, 1.4],
      [106, 43, 117, 31, 2.9, 1.8],
      [117, 31, 121, 22, 1.7, 1.3],
      [112, 38, 122, 38, 1.9, 1.2],
      [105, 51, 93, 42, 2.3, 1.4]
    ], 0.56, 0.14, 1.8);

    // 中央奥のブレインコーラル（迷路模様の丸サンゴ）
    tmpMask.fill(0);
    const bcx = 76, bcy = 48, brx = 13.5, bry = 11;
    for (let y = Math.floor(bcy - bry); y <= Math.ceil(bcy + bry); y++) {
      for (let x = Math.floor(bcx - brx); x <= Math.ceil(bcx + brx); x++) {
        const u = (x - bcx) / brx, v = (y - bcy) / bry;
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const z = Math.sqrt(1 - r2);
          const lit = clamp(-0.4 * u - 0.5 * v + 0.7 * z, 0, 1);
          const groove = Math.sin(x * 0.78 + Math.sin(y * 0.55) * 2.1);
          let val = tone(clamp(0.55 - lit * 0.42, 0.05, 0.72), x, y);
          if (groove > 0.72 && r2 < 0.88) val = 1;
          else if (groove < -0.78 && lit > 0.35) val = 2;
          setPx(tmpMask, x, y, val);
        }
      }
    }
    applyOutline(tmpMask, fgBuf, 1.8, 1);

    // 右手前のウチワサンゴ（濃いレース状の枝網）
    drawBranchCoral(fgBuf, [
      [96, 86, 98, 70, 3.0, 2.0],
      [98, 72, 90, 58, 2.2, 1.4],
      [98, 72, 108, 59, 2.2, 1.4],
      [90, 58, 86, 49, 1.5, 1.1],
      [90, 58, 97, 50, 1.5, 1.1],
      [108, 59, 105, 49, 1.5, 1.1],
      [108, 59, 114, 52, 1.5, 1.1]
    ], 0.72, 0.28, 1.6);

    // 左手前の小さなチューブサンゴ＋貝殻
    drawBranchCoral(fgBuf, [
      [51, 86, 49, 77, 3.1, 2.4],
      [56, 87, 58, 79, 2.7, 2.1],
      [46, 88, 43, 82, 2.4, 1.8]
    ], 0.52, 0.16, 1.5);

    // 手前の岩・貝のような角張ったサンゴ石（アイコンのアクセント）
    tmpMask.fill(0);
    const gemPts = [[78, 86], [90, 92], [86, 104], [78, 108], [69, 102], [68, 91]];
    for (let y = 84; y <= 110; y++) {
      for (let x = 66; x <= 92; x++) {
        let inside = false;
        for (let i = 0, j = gemPts.length - 1; i < gemPts.length; j = i++) {
          const xi = gemPts[i][0], yi = gemPts[i][1];
          const xj = gemPts[j][0], yj = gemPts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        let d = y < 95 ? (x < 78 ? 0.08 : 0.28) : (x < 78 ? 0.44 : 0.68);
        if (Math.abs(y - 95) < 1.2 || (x === 78 && y > 86 && y < 107)) d = 0.9;
        setPx(tmpMask, x, y, tone(d, x, y));
      }
    }
    applyOutline(tmpMask, fgBuf, 1.8, 1);

    // 島全体の太い外側輪郭（2.6px）
    const outerTmp = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (baseBuf[i]) outerTmp[i] = baseBuf[i];
    baseBuf.fill(0);
    applyOutline(outerTmp, baseBuf, 2.5, 1);
  }

  buildBase();

  function drawFish(buf, fx, fy, dir, size, striped) {
    const cx = Math.round(fx), cy = Math.round(fy);
    const pts = [];
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size - 2; dx <= size + 2; dx++) {
        const lx = dx * dir;
        const body = (lx * lx) / ((size + 0.6) * (size + 0.6)) + (dy * dy) / ((size * 0.62) * (size * 0.62)) <= 1;
        const tail = lx <= -size + 0.4 && lx >= -size - 2.4 && Math.abs(dy) <= (-lx - size + 1.3) * 0.85;
        if (body || tail) pts.push([cx + dx, cy + dy, lx, dy]);
      }
    }
    for (const [x, y] of pts) {
      if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) continue;
      if (!waterMask[y * S + x]) continue;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const ni = (y + oy) * S + (x + ox);
          if (waterMask[ni] && !fgBuf[ni]) buf[ni] = 1;
        }
      }
    }
    for (const [x, y, lx, dy] of pts) {
      const i = y * S + x;
      if (!waterMask[i] || fgBuf[i]) continue;
      let c = 2;
      if (striped && (lx === 0 || lx === -2)) c = 1;
      if (lx === Math.max(1, size - 1) && dy === 0) c = 1;
      buf[i] = c;
    }
  }

  function sparkle(buf, cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, x0 + i, y0 - 1, 1); setPx(buf, x0 + i, y0 + 1, 1);
      setPx(buf, x0 - 1, y0 + i, 1); setPx(buf, x0 + 1, y0 + i, 1);
    }
    setPx(buf, x0 - r - 2, y0, 1); setPx(buf, x0 + r + 2, y0, 1);
    setPx(buf, x0, y0 - r - 2, 1); setPx(buf, x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      setPx(buf, x0 + i, y0, 2); setPx(buf, x0, y0 + i, 2);
    }
  }

  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(baseBuf);

    // 水面のきらきら波紋バンド
    for (let y = 34; y <= 104; y++) {
      const row = y * S;
      for (let x = 22; x <= 134; x++) {
        const i = row + x;
        if (!waterMask[i]) continue;
        const w1 = Math.sin(x * 0.16 + y * 0.22 - ph * 2);
        const w2 = Math.cos(x * 0.11 - y * 0.28 + ph);
        if (w1 > 0.87 && w2 > 0.2) frameBuf[i] = 2;
        else if (w1 < -0.92 && ((x + y) & 1) === 0) frameBuf[i] = 1;
      }
    }

    // 泳ぐ小魚たち
    const f1x = 67 + Math.sin(ph) * 16;
    const f1y = 66 + Math.sin(ph * 2) * 3.5;
    drawFish(frameBuf, f1x, f1y, Math.cos(ph) >= 0 ? 1 : -1, 4, true);

    const f2x = 80 - Math.sin(ph + 1.4) * 18;
    const f2y = 75 + Math.cos(ph + 0.6) * 4;
    drawFish(frameBuf, f2x, f2y, -Math.cos(ph + 1.4) >= 0 ? 1 : -1, 3, false);

    // サンゴや岩を前面に合成
    for (let i = 0; i < N; i++) if (fgBuf[i]) frameBuf[i] = fgBuf[i];

    // 浮き上がる小さな泡
    for (let k = 0; k < 3; k++) {
      const bt = (f + k * 16) % 48;
      if (bt < 34) {
        const bx = Math.round([58, 92, 74][k] + Math.sin(bt * 0.45 + k) * 2.2);
        const by = Math.round([82, 76, 62][k] - bt * 0.55);
        setPx(frameBuf, bx - 1, by, 1); setPx(frameBuf, bx + 1, by, 1);
        setPx(frameBuf, bx, by - 1, 1); setPx(frameBuf, bx, by + 1, 1);
        setPx(frameBuf, bx, by, 2);
      }
    }

    // 水面のきらめき星
    const sp1 = Math.round(5 * pulse(f, 2, 7, 10, 16));
    const sp2 = Math.round(4 * pulse(f, 24, 29, 32, 38));
    const sp3 = Math.round(4 * pulse((f + 12) % 48, 30, 35, 38, 44));
    if (sp1 >= 2) sparkle(frameBuf, 54, 58, sp1);
    if (sp2 >= 2) sparkle(frameBuf, 108, 72, sp2);
    if (sp3 >= 2) sparkle(frameBuf, 64, 88, sp3);

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_coral_reef_lagoon_mono;
},
function(){
const terr_waterfall_cliff_mono = (() => {
  // 滝の崖 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const baseBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const chuteMask = new Uint8Array(N);
  const poolMask = new Uint8Array(N);
  const topRiverMask = new Uint8Array(N);
  const fgRocks = new Uint8Array(N);
  const tmpMask = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function setPx(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) buf[iy * S + ix] = v;
  }

  function applyOutline(src, dst, r, col) {
    const r2 = r * r + 0.35, rn = Math.ceil(r);
    for (let y = 3; y <= S - 4; y++) {
      for (let x = 3; x <= S - 4; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = false;
        for (let dy = -rn; dy <= rn && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < S && src[ny * S + nx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = col;
      }
    }
    for (let i = 0; i < N; i++) if (src[i]) dst[i] = src[i];
  }

  function inPoly(x, y, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function drawBoulder(dst, cx, cy, rx, ry, bias) {
    tmpMask.fill(0);
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const wob = Math.sin(Math.atan2(v, u) * 5 + bias) * 0.08;
        const r2 = u * u + v * v + wob;
        if (r2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - r2));
        const lit = -0.45 * u - 0.62 * v + 0.64 * z;
        let d = 0.68 - lit * 0.56;
        if (lit > 0.72) d = 0.08;
        if (v > 0.35 && ((x + y) & 1) === 0) d += 0.14;
        if (u > 0.25 && ((x - y) % 3 === 0)) d += 0.16;
        setPx(tmpMask, x, y, tone(clamp(d, 0.03, 0.94), x, y));
      }
    }
    applyOutline(tmpMask, dst, 2.0, 1);
  }

  function drawPine(dst, cx, topY, h, w, seed) {
    tmpMask.fill(0);
    const tiers = 3;
    for (let t = 0; t < tiers; t++) {
      const ty0 = topY + t * (h * 0.28);
      const ty1 = topY + (t + 1.3) * (h * 0.3);
      const tw = w * (0.58 + t * 0.24);
      for (let y = Math.floor(ty0); y <= Math.ceil(ty1); y++) {
        const p = clamp((y - ty0) / (ty1 - ty0), 0, 1);
        const half = tw * p + Math.sin(y * 0.9 + seed) * 1.1;
        for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
          const u = (x - cx) / (half || 1);
          let d = 0.36 + u * 0.34 + p * 0.18;
          if (u < -0.35 && p < 0.7) d -= 0.26;
          if (((x + y) & 3) === 0 && u > 0) d += 0.2;
          setPx(tmpMask, x, y, tone(clamp(d, 0.04, 0.92), x, y));
        }
      }
    }
    applyOutline(tmpMask, dst, 1.8, 1);
  }

  function buildBase() {
    const raw = new Uint8Array(N);

    // 島の下部と滝壺楕円
    const poolCX = 78, poolCY = 109, poolRX = 56, poolRY = 27;
    for (let y = 78; y <= 141; y++) {
      for (let x = 16; x <= 140; x++) {
        const dx = (x - poolCX) / poolRX;
        const dy = (y - poolCY) / poolRY;
        const r2 = dx * dx + dy * dy;
        if (r2 <= 1.0) {
          poolMask[y * S + x] = 1;
          let d = 0.42 + (1 - Math.sqrt(r2)) * 0.22 + (dy < 0 ? 0.12 : 0);
          if (r2 > 0.84) d += 0.28;
          raw[y * S + x] = tone(clamp(d, 0.18, 0.92), x, y);
        } else if (Math.abs(dx) <= 1.0 && y > poolCY && y <= poolCY + 9 + Math.sqrt(Math.max(0, 1 - dx * dx)) * poolRY) {
          // 池の底縁の濃い石の台座
          let d = 0.74 + dx * 0.12 + (y - poolCY) * 0.008;
          if (((x - y) & 3) === 0) d += 0.15;
          raw[y * S + x] = tone(clamp(d, 0.55, 0.97), x, y);
        }
      }
    }

    // 奥の左右の岩崖シルエット
    const leftCliff = [[24, 34], [58, 32], [58, 102], [20, 104], [15, 76], [22, 48]];
    const rightCliff = [[98, 32], [132, 34], [134, 48], [141, 76], [136, 104], [98, 102]];
    for (let y = 26; y <= 108; y++) {
      for (let x = 13; x <= 143; x++) {
        const inL = inPoly(x, y, leftCliff);
        const inR = inPoly(x, y, rightCliff);
        if (!inL && !inR) continue;
        const isR = inR;
        const edgeX = isR ? x - 98 : 58 - x;
        const crack = Math.sin(x * 0.31 + (y >> 3) * 1.4) + Math.cos(y * 0.19 - x * 0.12);
        let d = isR ? 0.62 : 0.48;
        if (y < 46) d -= 0.16;
        if (edgeX < 6) d += 0.22;
        if (y > 76) d += 0.16;
        // 垂直岩脈のハッチング
        if ((x % 6 === 0 && hash(x, y >> 2) > 0.3) || crack > 1.48) d += 0.28;
        if (((x - y) % 5 === 0) && isR && y > 54) d += 0.2;
        if (((x + y) % 7 === 0) && !isR && edgeX > 14 && y < 74) d -= 0.18;
        // 苔の段差ハイライト
        if (y < 43 + Math.sin(x * 0.22) * 4) {
          d = 0.22 + (isR ? 0.16 : 0) + (y > 39 ? 0.25 : 0);
          if (hash(x, y) > 0.85) d = 0.72;
        }
        raw[y * S + x] = tone(clamp(d, 0.06, 0.96), x, y);
      }
    }

    // 上流の川（崖の天面・自然な曲線岸）
    for (let y = 21; y <= 41; y++) {
      const riverHalf = 22 + Math.sin((y - 21) / 20 * Math.PI) * 6;
      const riverCenter = 78 + Math.sin((y - 21) * 0.14) * 3;
      const topArc = 22 + Math.abs(riverCenter - 78) * 0.1;
      if (y < topArc) continue;
      for (let x = Math.floor(riverCenter - riverHalf); x <= Math.ceil(riverCenter + riverHalf); x++) {
        if (x < 3 || x >= S - 3) continue;
        const u = Math.abs(x - riverCenter) / riverHalf;
        if (y === 21 && u > 0.72) continue;
        topRiverMask[y * S + x] = 1;
        let d = 0.16 + u * 0.14 + (41 - y) * 0.008;
        if (y >= 38) d = 0.05; // 滝の落ち口の白い縁
        raw[y * S + x] = tone(clamp(d, 0.02, 0.58), x, y);
      }
    }

    // 滝の水流（落ち口から滝壺まで）
    for (let y = 39; y <= 106; y++) {
      const spread = (y - 39) * 0.085;
      const xa = 55 - spread, xb = 101 + spread;
      for (let x = Math.floor(xa); x <= Math.ceil(xb); x++) {
        if (x < 3 || x >= S - 3) continue;
        const i = y * S + x;
        chuteMask[i] = 1;
        const u = (x - 78) / ((xb - xa) * 0.5 || 1);
        let d = 0.12 + Math.abs(u) * 0.18 + (u > 0.35 ? 0.16 : 0);
        if (y < 43) d = 0.02;
        raw[i] = tone(clamp(d, 0.02, 0.72), x, y);
      }
    }

    // 滝の落ち口の縁と左右の岩壁との境線
    for (let y = 38; y <= 103; y++) {
      const spread = (y - 39) * 0.085;
      setPx(raw, 55 - spread, y, 1);
      setPx(raw, 101 + spread, y, 1);
      if (y < 60) { setPx(raw, 54 - spread, y, 1); setPx(raw, 102 + spread, y, 1); }
    }
    for (let x = 56; x <= 100; x++) {
      const archY = Math.round(21 + Math.pow((x - 78) / 22, 2) * 3.5);
      setPx(raw, x, archY, 1);
      setPx(raw, x, archY + 1, 1);
    }

    // 左右上の松の木と苔の塊（自然な段差と非対称）
    drawPine(raw, 31, 13, 35, 18, 0.5);
    drawPine(raw, 46, 20, 25, 13, 1.9);
    drawPine(raw, 125, 16, 33, 17, 3.1);
    drawPine(raw, 110, 21, 24, 12, 4.2);

    // 滝壺左右の丸い苔岩（前面レイヤー）
    drawBoulder(fgRocks, 39, 108, 17, 13, 0.6);
    drawBoulder(fgRocks, 117, 108, 17, 13, 2.2);
    drawBoulder(fgRocks, 56, 126, 9, 6.5, 1.1);
    drawBoulder(fgRocks, 102, 125, 10, 6.5, 3.4);

    // 全体の外側アウトラインを太くくっきり焼成
    applyOutline(raw, baseBuf, 2.6, 1);
  }

  buildBase();

  function drawFoamPuff(buf, cx, cy, r) {
    if (r <= 0.6) return;
    const rn = Math.ceil(r + 1.5);
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= (r + 1.4) * (r + 1.4)) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          if (x >= 4 && y >= 4 && x <= S - 5 && y <= S - 5 && buf[y * S + x]) {
            if (d2 > r * r) buf[y * S + x] = 1;
          }
        }
      }
    }
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= r * r) {
          setPx(buf, cx + dx, cy + dy, 2);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(baseBuf);

    // 上流の川の流れ（奥から落ち口へ）
    for (let y = 23; y <= 40; y++) {
      for (let x = 53; x <= 103; x++) {
        const i = y * S + x;
        if (!topRiverMask[i]) continue;
        const flow = (y - f * 0.5 + 96) % 8;
        if (flow < 1.8 && Math.sin(x * 0.28 + y * 0.2) > -0.3) frameBuf[i] = 2;
        else if (flow > 5.5 && flow < 6.8 && (x % 3 !== 0)) frameBuf[i] = 1;
      }
    }

    // 滝の落下水流（勢いのある白黒縦ストリーク）
    const speed = f * 2.5;
    for (let y = 39; y <= 106; y++) {
      const row = y * S;
      for (let x = 48; x <= 108; x++) {
        const i = row + x;
        if (!chuteMask[i]) continue;
        const u = (x - 78) / 24;
        const band = Math.sin(x * 0.55) * 0.4 + Math.sin(x * 1.1 + 0.8) * 0.35;
        const drop = ((y - speed + Math.floor(x * 3.7) % 15 + 240) % 15);
        const isEdge = Math.abs(u) > 0.78;
        if (y < 43) {
          frameBuf[i] = (x + (f >> 1)) % 7 === 0 ? 1 : 2;
        } else if (drop < 5.5 && band > -0.15) {
          frameBuf[i] = 2;
        } else if ((drop > 11.2 && band < 0.28) || (isEdge && drop > 8)) {
          frameBuf[i] = 1;
        } else if (band < -0.25 && ((x + y) & 1) === 0) {
          frameBuf[i] = 1;
        } else if (!isEdge && band > 0.25) {
          frameBuf[i] = 2;
        }
      }
    }

    // 滝壺の波紋
    for (let y = 96; y <= 135; y++) {
      for (let x = 24; x <= 132; x++) {
        const i = y * S + x;
        if (!poolMask[i]) continue;
        const dx = (x - 78) / 48;
        const dy = (y - 109) / 22;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const ring = (dist * 4.5 - f / 12 + 12) % 1.0;
        if (ring < 0.14 && dist > 0.22 && dist < 0.94) frameBuf[i] = 2;
        else if (ring > 0.88 && dist > 0.3 && ((x + y) & 1) === 0) frameBuf[i] = 1;
      }
    }

    // 岩の前面を合成
    for (let i = 0; i < N; i++) if (fgRocks[i]) frameBuf[i] = fgRocks[i];

    // 滝壺で弾ける白泡（黒ふち付き）
    const foam = [
      [54, 105, 6.2, 0.0],
      [64, 108, 7.6, 1.1],
      [78, 109, 8.8, 2.0],
      [92, 108, 7.4, 3.2],
      [102, 105, 5.8, 4.1],
      [70, 101, 5.2, 5.0],
      [86, 101, 5.4, 0.7]
    ];
    for (const [bx, by, br, off] of foam) {
      const r = br + Math.sin(ph * 2 + off) * 1.8;
      drawFoamPuff(frameBuf, bx + Math.cos(ph + off) * 1.2, by + Math.sin(ph * 2 + off) * 1.0, r);
    }

    // 飛び散る水しぶき粒
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 8) % 24) / 24;
      const sx = 78 + (k - 2.5) * 9.5 + (k % 2 ? 1 : -1) * t * 6;
      const sy = 104 - Math.sin(t * Math.PI) * (14 + (k % 3) * 4);
      setPx(frameBuf, sx - 1, sy, 1); setPx(frameBuf, sx + 1, sy, 1);
      setPx(frameBuf, sx, sy - 1, 1); setPx(frameBuf, sx, sy + 1, 1);
      setPx(frameBuf, sx, sy, 2);
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_waterfall_cliff_mono;
},
function(){
const terr_stepping_stones_mono = (() => {
  // 小川の飛び石 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const baseBuf = new Uint8Array(N);
  const brookMask = new Uint8Array(N);
  const frontWaterMask = new Uint8Array(N);
  const stonesBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const tmpMask = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function setPx(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) buf[iy * S + ix] = v;
  }

  function applyOutline(src, dst, r, col) {
    const r2 = r * r + 0.35, rn = Math.ceil(r);
    for (let y = 3; y <= S - 4; y++) {
      for (let x = 3; x <= S - 4; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = false;
        for (let dy = -rn; dy <= rn && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < S && src[ny * S + nx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = col;
      }
    }
    for (let i = 0; i < N; i++) if (src[i]) dst[i] = src[i];
  }

  const CX = 78, CY = 68, RX = 65, RY = 43, DEPTH = 24;

  // 斜めの小川の中心線（上から左下へゆるやかに蛇行）
  const brookCenter = (y) => 106 - (y - 24) * 0.72 + Math.sin((y - 24) * 0.055) * 6.5;
  const brookHalfW = (y) => 19 + (y - 24) * 0.09;

  const STONES = [
    { cx: 51, cy: 84, rx: 11.5, ry: 7.5, h: 6.5 },
    { cx: 77, cy: 64, rx: 12.5, ry: 8.2, h: 7.0 },
    { cx: 103, cy: 46, rx: 10.5, ry: 7.0, h: 6.0 }
  ];

  function drawStone(dst, s) {
    tmpMask.fill(0);
    // 石の側面（厚み）
    for (let y = Math.floor(s.cy - s.ry); y <= Math.ceil(s.cy + s.ry + s.h); y++) {
      for (let x = Math.floor(s.cx - s.rx); x <= Math.ceil(s.cx + s.rx); x++) {
        const u = (x - s.cx) / s.rx;
        const vt = (y - s.cy) / s.ry;
        const vb = (y - (s.cy + s.h)) / s.ry;
        const inWall = Math.abs(u) <= 1.0 && y >= s.cy && vb * vb + u * u <= 1.0;
        if (vt * vt + u * u <= 1.0) {
          // 明るい平石の上面
          let d = 0.06 + Math.max(0, u * 0.25 + vt * 0.28) * 0.3;
          if (hash(x >> 1, y >> 1) > 0.90 && u > -0.6) d += 0.25;
          if (vt < -0.78) d = 0.0;
          setPx(tmpMask, x, y, tone(clamp(d, 0, 0.55), x, y));
        } else if (inWall) {
          // 石の立体側面（斜線ハッチング陰）
          let d = 0.48 + u * 0.22 + (y - s.cy) * 0.02;
          if (((x - y) % 3 === 0) && u > -0.2) d += 0.24;
          if (y > s.cy + s.ry + s.h - 2.5) d = 0.85;
          setPx(tmpMask, x, y, tone(clamp(d, 0.25, 0.94), x, y));
        }
      }
    }
    // 上面と側面の境の細い陰線
    for (let x = Math.floor(s.cx - s.rx + 1); x <= Math.ceil(s.cx + s.rx - 1); x++) {
      const u = (x - s.cx) / s.rx;
      if (Math.abs(u) >= 0.96) continue;
      const yEdge = s.cy + Math.sqrt(Math.max(0, 1 - u * u)) * s.ry;
      setPx(tmpMask, x, yEdge, 1);
    }
    applyOutline(tmpMask, dst, 2.0, 1);
  }

  function buildBase() {
    const raw = new Uint8Array(N);

    for (let y = 18; y <= 142; y++) {
      for (let x = 10; x <= 146; x++) {
        const dx = (x - CX) / RX;
        const dyTop = (y - CY) / RY;
        const wob = Math.sin(Math.atan2(dyTop, dx) * 6 + 0.4) * 0.014;
        const eTop = dx * dx + dyTop * dyTop - wob;
        const dyBot = (y - (CY + DEPTH)) / RY;
        const eBot = dx * dx + dyBot * dyBot - wob;
        const inWall = Math.abs(dx) <= 1.0 && y >= CY && y <= CY + DEPTH + Math.sqrt(Math.max(0, 1 - dx * dx)) * RY;
        if (eTop > 1.0 && eBot > 1.0 && !inWall) continue;

        const i = y * S + x;
        const bc = brookCenter(y);
        const bw = brookHalfW(y);
        const inBrook = Math.abs(x - bc) <= bw;

        if (eTop <= 1.0) {
          if (inBrook) {
            brookMask[i] = 1;
            const bankDist = 1 - Math.abs(x - bc) / bw;
            let d = 0.34 + bankDist * 0.16;
            if (bankDist < 0.14) d = 0.62; // 岸辺の陰
            raw[i] = tone(clamp(d, 0.16, 0.78), x, y);
            // 左岸の水際白ハイライト
            if (x - bc < -bw + 2.2 && x - bc > -bw + 0.6) raw[i] = 2;
          } else {
            // 芝生の丘面
            const rightSide = x > bc;
            const bankEdge = Math.abs(x - bc) - bw;
            let d = 0.16 + (rightSide ? 0.14 : 0) + Math.max(0, dyTop) * 0.14;
            if (bankEdge < 4.5) d += 0.22; // 川縁の土陰
            // 草の質感ハッチング
            if (hash(x >> 1, y >> 1) > 0.82 && (x % 3 === 0)) d += 0.34;
            if (bankEdge > 6 && ((x + y * 2) % 9 === 0) && bayer(x, y) < 0.5) d += 0.2;
            raw[i] = tone(clamp(d, 0.05, 0.82), x, y);
          }
        } else {
          // 前側断面（小川の透明断面＋土層・根・岩）
          const topEdge = CY + Math.sqrt(Math.max(0, 1 - dx * dx + wob)) * RY;
          const depth = y - topEdge;
          const cutBC = brookCenter(topEdge);
          const cutBW = brookHalfW(topEdge);
          if (Math.abs(x - cutBC) <= cutBW && depth < 19) {
            frontWaterMask[i] = 1;
            let d = 0.28 + depth * 0.025;
            if (depth < 2.2) d = 0.0;
            raw[i] = tone(clamp(d, 0.0, 0.78), x, y);
          } else if (depth < 5.5) {
            // 芝生の垂れ下がり縁
            const tuft = Math.sin(x * 0.7) * 1.4;
            raw[i] = depth < 2.5 + tuft ? 2 : 1;
          } else {
            // 濃い土の断面（横地層＋斜線ハッチング）
            const shade = dx > 0.15 ? (dx - 0.15) * 0.3 : 0;
            let d = 0.58 + shade + depth * 0.012;
            if (depth > 14) d += 0.14;
            if (((x - y) % 4 === 0) && depth > 7) d += 0.18;
            if (hash(x, y >> 1) > 0.92) d -= 0.3;
            raw[i] = tone(clamp(d, 0.25, 0.96), x, y);
          }
        }
      }
    }

    // 川の岸縁と上面境界に締まりのあるインク線
    for (let y = 26; y <= 112; y++) {
      const bc = brookCenter(y), bw = brookHalfW(y);
      const dxL = (bc - bw - CX) / RX, dxR = (bc + bw - CX) / RX;
      const dy = (y - CY) / RY;
      if (dxL * dxL + dy * dy <= 0.98) { setPx(raw, bc - bw, y, 1); setPx(raw, bc - bw - 1, y, 1); }
      if (dxR * dxR + dy * dy <= 0.98) { setPx(raw, bc + bw, y, 1); setPx(raw, bc + bw + 1, y, 1); }
    }
    for (let x = 16; x <= 140; x++) {
      const dx = (x - CX) / RX;
      if (Math.abs(dx) > 0.98) continue;
      const topEdge = CY + Math.sqrt(Math.max(0, 1 - dx * dx)) * RY;
      setPx(raw, x, topEdge, 1);
      setPx(raw, x, topEdge + 1, 1);
    }

    // 岸の小花（白い花弁）と草むら
    const drawFlower = (fx, fy) => {
      for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
        setPx(raw, fx + ox - 1, fy + oy, 1); setPx(raw, fx + ox + 1, fy + oy, 1);
        setPx(raw, fx + ox, fy + oy - 1, 1); setPx(raw, fx + ox, fy + oy + 1, 1);
      }
      for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) setPx(raw, fx + ox, fy + oy, 2);
      setPx(raw, fx, fy, 1);
    };
    drawFlower(34, 62); drawFlower(46, 86); drawFlower(118, 52); drawFlower(123, 84);

    // 岸辺の小さな丸石
    for (const [rx, ry, rw] of [[38, 49, 4], [116, 68, 4], [40, 74, 3]]) {
      for (let dy = -rw; dy <= rw; dy++) {
        for (let dx = -rw; dx <= rw; dx++) {
          if (dx * dx + dy * dy <= rw * rw) {
            setPx(raw, rx + dx, ry + dy, dx * dx + dy * dy > (rw - 1.2) * (rw - 1.2) ? 1 : (dx + dy > 0 ? tone(0.45, rx + dx, ry + dy) : 2));
          }
        }
      }
    }

    // 飛び石 3つ
    for (const s of STONES) drawStone(stonesBuf, s);

    applyOutline(raw, baseBuf, 2.5, 1);
  }

  buildBase();

  function drawReed(buf, bx, by, h, lean, hasCattail) {
    for (let k = 0; k <= h; k++) {
      const p = k / h;
      const x = Math.round(bx + lean * p * p);
      const y = Math.round(by - k);
      setPx(buf, x - 1, y, 1); setPx(buf, x + 1, y, 1);
      setPx(buf, x, y, k % 3 === 0 ? 2 : 1);
      if (hasCattail && k >= h - 7 && k <= h - 1) {
        setPx(buf, x - 2, y, 1); setPx(buf, x + 2, y, 1);
        setPx(buf, x - 1, y, 1); setPx(buf, x + 1, y, 1);
        setPx(buf, x, y, (k === h - 5 && lean >= 0) ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(baseBuf);

    // 小川を右上から左下へ流れる白線と波紋
    for (let y = 26; y <= 112; y++) {
      const row = y * S;
      const bc = brookCenter(y);
      for (let x = 22; x <= 134; x++) {
        const i = row + x;
        if (!brookMask[i]) continue;
        const along = y * 0.9 + (104 - x) * 0.55 - f * 1.15;
        const across = x - bc;
        const w = Math.sin(along * 0.42 + Math.sin(across * 0.35) * 1.6);
        if (w > 0.84) frameBuf[i] = 2;
        else if (w < -0.9 && ((x + y) & 1) === 0) frameBuf[i] = 1;
      }
    }

    // 飛び石の周りの白い波紋リング
    for (let k = 0; k < STONES.length; k++) {
      const s = STONES[k];
      const prog = ((f + k * 16) % 24) / 24;
      const rScale = 1.08 + prog * 0.42;
      const steps = 36;
      for (let a = 0; a < steps; a++) {
        const ang = (a / steps) * Math.PI * 2;
        const rx = Math.round(s.cx + Math.cos(ang) * s.rx * rScale);
        const ry = Math.round(s.cy + 4 + Math.sin(ang) * s.ry * rScale);
        if (rx < 4 || ry < 4 || rx >= S - 4 || ry >= S - 4) continue;
        const i = ry * S + rx;
        if (brookMask[i] && prog < 0.88 && (a % 3 !== 0 || prog < 0.4)) {
          frameBuf[i] = 2;
        }
      }
    }

    // 前面の水の断面に落ちる細い白筋
    for (let y = 94; y <= 136; y++) {
      for (let x = 20; x <= 90; x++) {
        const i = y * S + x;
        if (!frontWaterMask[i]) continue;
        const s = (y - f * 0.65 + (x % 9) * 3 + 96) % 10;
        if (s < 2.2 && (x % 5 === 0 || x % 7 === 0)) frameBuf[i] = 2;
      }
    }

    // 飛び石3つを合成
    for (let i = 0; i < N; i++) if (stonesBuf[i]) frameBuf[i] = stonesBuf[i];

    // 風に揺れるガマの穂と草（葉の広がり付き）
    const sway = Math.sin(ph) * 2.4;
    drawReed(frameBuf, 28, 62, 19, sway - 2.2, true);
    drawReed(frameBuf, 32, 65, 14, sway + 2.4, false);
    drawReed(frameBuf, 24, 66, 12, sway - 4.0, false);
    drawReed(frameBuf, 126, 70, 20, sway + 2.0, true);
    drawReed(frameBuf, 121, 68, 15, sway - 2.2, false);
    drawReed(frameBuf, 130, 74, 13, sway + 3.8, false);
    drawReed(frameBuf, 114, 94, 13, sway + 1.4, false);

    // 水面の小さなきらめき
    if ((f % 24) < 8) {
      const k = Math.sin(((f % 24) / 8) * Math.PI);
      const sx = 68, sy = 83;
      const r = Math.round(k * 3);
      for (let d = -r; d <= r; d++) { setPx(frameBuf, sx + d, sy, 2); setPx(frameBuf, sx, sy + d, 2); }
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_stepping_stones_mono;
},
function(){
const terr_ice_floe_mono = (() => {
  // 浮かぶ流氷 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const seaBuf = new Uint8Array(N);
  const seaMask = new Uint8Array(N);
  const mainFloe = new Uint8Array(N);
  const smallFloe = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const tmpMask = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function setPx(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) buf[iy * S + ix] = v;
  }

  function inPoly(x, y, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function drawLine(buf, x0, y0, x1, y1, v) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= steps; k++) {
      setPx(buf, x0 + (x1 - x0) * k / steps, y0 + (y1 - y0) * k / steps, v);
    }
  }

  function applyOutline(src, dst, r, col) {
    const r2 = r * r + 0.35, rn = Math.ceil(r);
    for (let y = 3; y <= S - 4; y++) {
      for (let x = 3; x <= S - 4; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = false;
        for (let dy = -rn; dy <= rn && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          for (let dx = -rn; dx <= rn; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < S && src[ny * S + nx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = col;
      }
    }
    for (let i = 0; i < N; i++) if (src[i]) dst[i] = src[i];
  }

  function buildSea() {
    const raw = new Uint8Array(N);
    const cx = 78, cy = 80, rx = 64, ry = 54;
    for (let y = 20; y <= 140; y++) {
      for (let x = 10; x <= 146; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const wob = Math.sin(Math.atan2(dy, dx) * 7 + 1.0) * 0.02;
        const r2 = dx * dx + dy * dy - wob;
        if (r2 > 1.0) continue;
        const i = y * S + x;
        seaMask[i] = 1;
        // 冷たい濃い海面（うねりのある濃淡トーンで流氷をくっきり際立たせる）
        const swell = Math.sin(y * 0.24 + Math.sin(x * 0.08) * 1.2) * 0.08;
        let d = 0.72 + swell + Math.max(0, dy) * 0.14 + Math.max(0, dx) * 0.06;
        if (r2 > 0.88) d += 0.14;
        if (((x - y) % 5 === 0) && dy > -0.25) d += 0.06;
        raw[i] = tone(clamp(d, 0.56, 0.96), x, y);
      }
    }
    applyOutline(raw, seaBuf, 2.6, 1);
  }

  function buildMainFloe() {
    tmpMask.fill(0);
    // 重厚なテーブル状の多角形流氷（自然な段差とクリスタル側面）
    const backStep = [[53, 41], [72, 34], [91, 37], [100, 45], [84, 52], [58, 51]];
    const topPts = [[38, 60], [50, 45], [75, 42], [99, 44], [109, 58], [93, 76], [59, 78], [41, 69]];
    const frontLeft = [[38, 60], [41, 69], [59, 78], [59, 100], [40, 86]];
    const frontMid = [[59, 78], [93, 76], [92, 98], [59, 100]];
    const frontRight = [[93, 76], [109, 58], [108, 84], [92, 98]];

    for (let y = 32; y <= 104; y++) {
      for (let x = 35; x <= 112; x++) {
        if (inPoly(x, y, backStep) && y < 45) {
          // 後ろに少し盛り上がる平らな氷棚
          const d = x < 78 ? 0.02 : 0.22;
          setPx(tmpMask, x, y, tone(d, x, y));
        } else if (inPoly(x, y, topPts)) {
          // 真っ白な上面（端だけクールな点描陰）
          let d = 0.0;
          if (y > 72 && x > 62) d = 0.12;
          if (x > 99) d = 0.16;
          setPx(tmpMask, x, y, tone(d, x, y));
        } else if (inPoly(x, y, frontLeft)) {
          // 左のクリスタル側面（淡い縦割れハッチング）
          let d = 0.16 + (y - 62) * 0.008;
          if ((x - 38) % 6 === 0) d += 0.24;
          if (y > 84) d += 0.18;
          setPx(tmpMask, x, y, tone(clamp(d, 0.06, 0.72), x, y));
        } else if (inPoly(x, y, frontMid)) {
          // 正面の厚い氷壁（縦ファセット）
          let d = 0.34 + (y - 76) * 0.01;
          if (x > 76) d += 0.14;
          if ((x - 59) % 8 === 0) d += 0.30;
          if (y > 93) d += 0.22;
          setPx(tmpMask, x, y, tone(clamp(d, 0.12, 0.88), x, y));
        } else if (inPoly(x, y, frontRight)) {
          // 右の影側氷壁（重厚な斜線ハッチング）
          let d = 0.62 + (y - 62) * 0.01;
          if ((x + y) % 3 === 0) d += 0.22;
          setPx(tmpMask, x, y, tone(clamp(d, 0.45, 0.94), x, y));
        }
      }
    }

    // 結晶の稜線をシャープな白黒で強調
    drawLine(tmpMask, 59, 78, 59, 100, 1);
    drawLine(tmpMask, 58, 79, 58, 99, 2);
    drawLine(tmpMask, 93, 76, 92, 98, 1);
    drawLine(tmpMask, 38, 60, 41, 69, 1);
    drawLine(tmpMask, 41, 69, 59, 78, 1);
    drawLine(tmpMask, 59, 78, 93, 76, 1);
    drawLine(tmpMask, 93, 76, 109, 58, 1);
    drawLine(tmpMask, 42, 68, 59, 77, 2);
    drawLine(tmpMask, 60, 77, 92, 75, 2);
    drawLine(tmpMask, 51, 45, 75, 42, 1);
    drawLine(tmpMask, 75, 42, 98, 44, 1);
    drawLine(tmpMask, 57, 57, 74, 53, 1);
    drawLine(tmpMask, 74, 53, 88, 61, 1);

    applyOutline(tmpMask, mainFloe, 2.3, 1);
  }

  function buildSmallFloe() {
    tmpMask.fill(0);
    const top = [[97, 84], [116, 80], [128, 88], [119, 98], [100, 96]];
    const sideL = [[97, 84], [100, 96], [100, 108], [97, 97]];
    const sideM = [[100, 96], [119, 98], [118, 110], [100, 108]];
    const sideR = [[119, 98], [128, 88], [127, 100], [118, 110]];

    for (let y = 78; y <= 112; y++) {
      for (let x = 95; x <= 130; x++) {
        if (inPoly(x, y, top)) setPx(tmpMask, x, y, tone(x > 118 ? 0.14 : 0.0, x, y));
        else if (inPoly(x, y, sideL)) setPx(tmpMask, x, y, tone(0.24, x, y));
        else if (inPoly(x, y, sideM)) setPx(tmpMask, x, y, tone(0.42 + (x % 4 === 0 ? 0.2 : 0), x, y));
        else if (inPoly(x, y, sideR)) setPx(tmpMask, x, y, tone(0.7, x, y));
      }
    }
    drawLine(tmpMask, 100, 96, 119, 98, 1);
    drawLine(tmpMask, 119, 98, 118, 110, 1);
    applyOutline(tmpMask, smallFloe, 2.0, 1);
  }

  function blitShift(src, dst, dy) {
    for (let y = 3; y <= S - 4; y++) {
      const ty = y + dy;
      if (ty < 3 || ty > S - 4) continue;
      const sr = y * S, tr = ty * S;
      for (let x = 3; x <= S - 4; x++) {
        const v = src[sr + x];
        if (v) dst[tr + x] = v;
      }
    }
  }

  function sparkle(buf, cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, x0 + i, y0 - 1, 1); setPx(buf, x0 + i, y0 + 1, 1);
      setPx(buf, x0 - 1, y0 + i, 1); setPx(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { setPx(buf, x0 + i, y0, 2); setPx(buf, x0, y0 + i, 2); }
  }

  buildSea();
  buildMainFloe();
  buildSmallFloe();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(seaBuf);

    // 暗い北国の海にうねる白い波頭
    for (let y = 30; y <= 130; y++) {
      const row = y * S;
      for (let x = 18; x <= 138; x++) {
        const i = row + x;
        if (!seaMask[i]) continue;
        const wave = Math.sin(x * 0.14 + Math.sin(y * 0.22) * 1.4 - ph * 2);
        const crest = Math.sin(y * 0.34 - ph);
        if (wave > 0.86 && crest > 0.45) frameBuf[i] = 2;
      }
    }

    const bob1 = Math.round(Math.sin(ph) * 2.8);
    const bob2 = Math.round(Math.sin(ph + 1.8) * 2.4);

    // 流氷の周囲に広がる白い波紋リング
    const ringR1 = 1 + ((f % 24) / 24) * 0.26;
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const rx = Math.round(74 + Math.cos(ang) * 38 * ringR1);
      const ry = Math.round(86 + bob1 + Math.sin(ang) * 20 * ringR1);
      if (rx >= 4 && ry >= 4 && rx < S - 4 && ry < S - 4 && seaMask[ry * S + rx] && a % 2 === 0) {
        frameBuf[ry * S + rx] = 2;
        if (a % 4 === 0) frameBuf[ry * S + rx + 1] = 2;
      }
    }

    // 流氷本体と小流氷（揺らぎ描画）
    blitShift(mainFloe, frameBuf, bob1);
    blitShift(smallFloe, frameBuf, bob2);

    // 流氷の波打ち際ハイライト
    for (let x = 44; x <= 104; x++) {
      const wy = Math.round(98 + bob1 - Math.abs(x - 74) * 0.18 + Math.sin(x * 0.4 + ph * 2) * 1.1);
      if (x % 3 !== 0) setPx(frameBuf, x, wy, 2);
    }

    // 左端の小さなドリフト氷粒
    const bob3 = Math.round(Math.sin(ph + 3.1) * 1.8);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx / 25 + dy * dy / 9 <= 1) {
          setPx(frameBuf, 29 + dx, 84 + bob3 + dy, dx * dx / 25 + dy * dy / 9 > 0.52 ? 1 : 2);
        }
      }
    }

    // 氷のきらめき
    const sp1 = (f < 12) ? Math.round(Math.sin((f / 12) * Math.PI) * 5) : 0;
    const sp2 = (f >= 24 && f < 36) ? Math.round(Math.sin(((f - 24) / 12) * Math.PI) * 4) : 0;
    if (sp1 >= 2) sparkle(frameBuf, 71, 46 + bob1, sp1);
    if (sp2 >= 2) sparkle(frameBuf, 112, 87 + bob2, sp2);

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_ice_floe_mono;
},
function(){
const bg_sunny_meadow_mono = (() => {
  // 晴れた草原 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const frameMask = new Uint8Array(N); // 0=外 1=内 2=黒枠
  const skyBuf = new Uint8Array(N);
  const landBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function setIn(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S && frameMask[iy * S + ix] === 1) {
      buf[iy * S + ix] = v;
    }
  }

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    return Math.hypot(x - cx, y - cy) - r;
  }

  const backHillY = (x) => 91 + Math.sin(x * 0.042 + 0.5) * 9 + Math.cos(x * 0.085) * 3;
  const midHillY = (x) => 101 + Math.sin(x * 0.052 + 2.4) * 8;
  const foreHillY = (x) => 114 - Math.sin(x * 0.046 - 0.8) * 10 + Math.cos(x * 0.09) * 2;

  function buildStatic() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = roundedRectDist(x, y, 11, 11, 144, 144, 21);
        const i = y * S + x;
        if (d > 0) continue;
        frameMask[i] = d >= -3.2 ? 2 : 1;
        if (frameMask[i] !== 1) continue;

        // 爽やかな昼の空のグラデーション
        const skyT = clamp((y - 14) / 76, 0, 1);
        let darkness = 0.28 * (1 - skyT) + 0.04;
        // 太陽付近の白い後光
        const sunDist = Math.hypot(x - 39, y - 38);
        if (sunDist < 28) darkness *= clamp((sunDist - 12) / 16, 0, 1);
        skyBuf[i] = tone(clamp(darkness, 0, 0.35), x, y);

        // 奥の丘・中景の丘・手前の草原
        const by = backHillY(x), my = midHillY(x), fy = foreHillY(x);
        if (y >= fy) {
          const p = (y - fy) / 40;
          let ld = 0.14 + p * 0.26;
          // 丘の等高線ハッチング
          if (Math.abs((y - fy) % 9) < 1 && ((x + y) % 3 !== 0)) ld += 0.25;
          if (y < fy + 2.5) ld = 1.0; // 丘の輪郭線
          else if (y < fy + 4.5) ld = 0.0; // 白い日当たり縁
          landBuf[i] = tone(clamp(ld, 0, 1), x, y);
        } else if (y >= my) {
          const p = (y - my) / 28;
          let ld = 0.34 + p * 0.16;
          if (((x + y * 2) % 6 === 0) && bayer(x, y) < 0.65) ld += 0.18;
          if (y < my + 2.2) ld = 1.0;
          landBuf[i] = tone(clamp(ld, 0, 1), x, y);
        } else if (y >= by) {
          let ld = 0.22 + (y - by) * 0.015;
          if (((x - y) % 7 === 0) && bayer(x, y) < 0.5) ld += 0.15;
          if (y < by + 2.0) ld = 1.0;
          landBuf[i] = tone(clamp(ld, 0, 1), x, y);
        }
      }
    }

    // 奥の丘の小さな白い木柵
    for (let x = 22; x <= 70; x += 8) {
      const py = Math.round(backHillY(x));
      for (let h = -8; h <= 0; h++) {
        setIn(landBuf, x - 1, py + h, 1);
        setIn(landBuf, x, py + h, 2);
        setIn(landBuf, x + 1, py + h, 1);
      }
      if (x + 8 <= 70) {
        const ny = Math.round(backHillY(x + 8));
        for (let t = 0; t <= 8; t++) {
          const ry = Math.round(py + (ny - py) * (t / 8)) - 5;
          setIn(landBuf, x + t, ry - 1, 1);
          setIn(landBuf, x + t, ry, 2);
          setIn(landBuf, x + t, ry + 1, 1);
        }
      }
    }

    // 草むらの小さなインク線ディテール
    for (let k = 0; k < 28; k++) {
      const gx = 18 + Math.floor(hash(k, 1) * 120);
      const gy = Math.floor(foreHillY(gx) + 6 + hash(k, 2) * 26);
      setIn(landBuf, gx, gy, 1);
      setIn(landBuf, gx - 1, gy - 2, 1);
      setIn(landBuf, gx + 1, gy - 2, 1);
    }
  }

  buildStatic();

  function drawCloud(buf, cx, cy, scale) {
    const puffs = [
      [-20, 4, 11], [-8, -2, 14], [7, -6, 16], [21, 1, 13], [32, 6, 9],
      [-2, 6, 12], [14, 6, 12]
    ];
    // 輪郭パス
    for (const [ox, oy, r] of puffs) {
      const px = cx + ox * scale, py = cy + oy * scale, pr = r * scale + 2;
      for (let y = Math.floor(py - pr); y <= Math.ceil(py + pr); y++) {
        for (let x = Math.floor(px - pr); x <= Math.ceil(px + pr); x++) {
          if ((x - px) * (x - px) + (y - py) * (y - py) <= pr * pr) setIn(buf, x, y, 1);
        }
      }
    }
    // 内部の白と底部の淡いディザ陰
    for (const [ox, oy, r] of puffs) {
      const px = cx + ox * scale, py = cy + oy * scale, pr = r * scale;
      for (let y = Math.floor(py - pr); y <= Math.ceil(py + pr); y++) {
        for (let x = Math.floor(px - pr); x <= Math.ceil(px + pr); x++) {
          if ((x - px) * (x - px) + (y - py) * (y - py) <= pr * pr) {
            const bottom = (y - (cy + 5 * scale));
            const d = bottom > 0 ? clamp(bottom * 0.055, 0, 0.34) : 0;
            setIn(buf, x, y, tone(d, x, y));
          }
        }
      }
    }
    // 雲の下線を平らに整える
    const baseY = Math.round(cy + 11 * scale);
    for (let x = Math.floor(cx - 28 * scale); x <= Math.ceil(cx + 38 * scale); x++) {
      setIn(buf, x, baseY, 1);
      setIn(buf, x, baseY + 1, 1);
    }
  }

  function drawSun(buf, cx, cy, ph) {
    // ゆっくり回る光線
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2 + ph * 0.25;
      const r1 = 15, r2 = k % 2 ? 21 : 25;
      for (let r = r1; r <= r2; r += 0.8) {
        setIn(buf, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 1);
      }
      for (let r = r1; r <= r2 - 1; r += 0.8) {
        setIn(buf, cx + Math.cos(ang + 0.06) * r, cy + Math.sin(ang + 0.06) * r, 2);
      }
    }
    // 太陽本体
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 169) setIn(buf, cx + dx, cy + dy, d2 > 121 ? 1 : 2);
      }
    }
  }

  function drawBird(buf, bx, by, wing) {
    const w = Math.round(wing);
    setIn(buf, bx, by, 1);
    setIn(buf, bx - 1, by - 1, 1); setIn(buf, bx - 2, by - 2 + w, 1); setIn(buf, bx - 3, by - 2 + w, 1);
    setIn(buf, bx + 1, by - 1, 1); setIn(buf, bx + 2, by - 2 + w, 1); setIn(buf, bx + 3, by - 2 + w, 1);
    setIn(buf, bx, by + 1, 1);
  }

  function drawFlower(buf, fx, fy, sway, big) {
    const topX = Math.round(fx + sway);
    const topY = Math.round(fy - (big ? 9 : 6));
    const steps = big ? 9 : 6;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      setIn(buf, fx + (topX - fx) * t * t, fy - (fy - topY) * t, 1);
    }
    const offsets = big ? [[-2, 0], [2, 0], [0, -2], [0, 2]] : [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [ox, oy] of offsets) {
      setIn(buf, topX + ox - 1, topY + oy, 1); setIn(buf, topX + ox + 1, topY + oy, 1);
      setIn(buf, topX + ox, topY + oy - 1, 1); setIn(buf, topX + ox, topY + oy + 1, 1);
    }
    for (const [ox, oy] of offsets) setIn(buf, topX + ox, topY + oy, 2);
    setIn(buf, topX, topY, 1);
  }

  const FLOWERS = [
    [28, 128, 1], [44, 134, 0], [56, 122, 1], [72, 130, 0],
    [88, 125, 1], [103, 135, 1], [116, 121, 0], [128, 131, 1],
    [35, 118, 0], [64, 138, 1], [96, 132, 0], [122, 114, 1],
    [52, 114, 0], [82, 117, 1]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.fill(0);

    for (let i = 0; i < N; i++) {
      if (frameMask[i] === 2) frameBuf[i] = 1;
      else if (frameMask[i] === 1) frameBuf[i] = skyBuf[i];
    }

    drawSun(frameBuf, 39, 38, ph);

    // ゆっくり流れる入道雲
    const drift = ((f / 48) * 140) - 20;
    const cx1 = 96 + Math.sin(ph) * 6;
    drawCloud(frameBuf, cx1, 56, 0.96);
    drawCloud(frameBuf, ((drift + 140) % 140) - 8, 42, 0.56);

    // 空を横切る小さな鳥
    const b1x = 58 + Math.sin(ph) * 18;
    drawBird(frameBuf, Math.round(b1x), Math.round(48 + Math.cos(ph * 2) * 3), Math.sin(ph * 6) * 1.4);
    drawBird(frameBuf, Math.round(118 - Math.cos(ph) * 12), Math.round(32 + Math.sin(ph * 2) * 2), Math.cos(ph * 6) * 1.4);

    // 丘と草原
    for (let i = 0; i < N; i++) if (landBuf[i]) frameBuf[i] = landBuf[i];

    // 風に揺れる小さな花畑
    for (let k = 0; k < FLOWERS.length; k++) {
      const [fx, fy, big] = FLOWERS[k];
      const sway = Math.sin(ph + fx * 0.08 + k * 0.3) * 2.2;
      drawFlower(frameBuf, fx, fy, sway, big);
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunny_meadow_mono;
},
function(){
const bg_sunset_beach_mono = (() => {
  // 夕焼けの海辺 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const frameMask = new Uint8Array(N);
  const baseBuf = new Uint8Array(N);
  const seaMask = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function setIn(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S && frameMask[iy * S + ix] === 1) {
      buf[iy * S + ix] = v;
    }
  }

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  const HORIZON = 82;
  const SUN_X = 72, SUN_Y = 78;
  const beachEdge = (x) => 126 - (x - 14) * 0.14 + Math.sin(x * 0.06) * 4.5;

  function buildBase() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = roundedRectDist(x, y, 11, 11, 144, 144, 21);
        const i = y * S + x;
        if (d > 0) continue;
        frameMask[i] = d >= -3.2 ? 2 : 1;
        if (frameMask[i] !== 1) continue;

        if (y < HORIZON) {
          // 夕焼け空（上部は濃い版画の夕暮れ、水平線は眩しい白）
          const t = clamp((y - 14) / (HORIZON - 14), 0, 1);
          const sunDist = Math.hypot(x - SUN_X, y - SUN_Y);
          let darkness = 0.88 * Math.pow(1 - t, 1.35) + 0.06;
          // 太陽の輪と放射の明るさ
          if (sunDist < 20) darkness = 0.0;
          else if (sunDist < 38) darkness *= clamp((sunDist - 20) / 18, 0, 1);
          // 横長に棚引く雲の帯
          const cloudBand = Math.sin(y * 0.32) * 0.5 + 0.5;
          if (y > 26 && y < 62 && cloudBand > 0.72 && Math.abs(x - SUN_X) > 22) {
            darkness += 0.22;
          }
          // 水平線近くの細い白帯
          if (y > 32 && y < 74 && y % 6 === 0 && darkness > 0.2 && darkness < 0.75) darkness -= 0.18;
          baseBuf[i] = tone(clamp(darkness, 0, 0.96), x, y);
        } else if (y < beachEdge(x)) {
          // 夕闇の海面（水平線付近は明るく、手前ほど重厚）
          seaMask[i] = 1;
          const t = (y - HORIZON) / 48;
          let darkness = 0.44 + t * 0.40;
          if (y % 4 === 0 && t > 0.15) darkness += 0.12;
          baseBuf[i] = tone(clamp(darkness, 0.35, 0.92), x, y);
        } else {
          // 砂浜（明るい点描＋わずかな影）
          const by = beachEdge(x);
          const depth = y - by;
          let darkness = 0.12 + depth * 0.015;
          if (hash(x, y) > 0.91 && depth > 3) darkness += 0.45;
          if (depth > 14 && (x + y * 2) % 7 === 0) darkness += 0.2;
          if (depth < 2.2) darkness = 0.0;
          baseBuf[i] = tone(clamp(darkness, 0, 0.65), x, y);
        }
      }
    }

    // 水平線の引き締め
    for (let x = 14; x <= 141; x++) setIn(baseBuf, x, HORIZON, 1);

    // 太陽の輪郭
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const y = SUN_Y + dy;
        if (y >= HORIZON) continue;
        const r2 = dx * dx + dy * dy;
        if (r2 <= 361) setIn(baseBuf, SUN_X + dx, y, r2 > 315 ? 1 : 2);
      }
    }
  }

  buildBase();

  function drawPalmTree(buf, sway) {
    // 砂浜から伸びるヤシの幹（シルエット＋白い縁光）
    const baseX = 114, baseY = 128;
    const tipX = 104 + sway, tipY = 58 + Math.abs(sway) * 0.2;
    const steps = 60;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const cx = baseX + (tipX - baseX) * t + Math.sin(t * Math.PI) * 14;
      const cy = baseY + (tipY - baseY) * t;
      const half = 4.6 - t * 2.2;
      for (let dx = -Math.ceil(half); dx <= Math.ceil(half); dx++) {
        const isRing = (k % 5 === 0) && dx < 0;
        const isRim = dx === Math.floor(-half) + 0 && k % 2 === 0;
        setIn(buf, cx + dx, cy, isRim || isRing ? 2 : 1);
      }
      setIn(buf, cx - half - 0.5, cy, 1);
      setIn(buf, cx + half + 0.5, cy, 1);
    }

    // 葉の房（左右へ大きく広がるシルエット＋葉脈ギザギザ）
    const fronds = [
      [-1.1, -0.35, 34, 0.35],
      [-0.95, 0.15, 30, 0.45],
      [-0.65, -0.75, 25, 0.28],
      [0.15, -0.78, 22, 0.3],
      [0.85, -0.45, 29, 0.35],
      [1.05, 0.05, 31, 0.48]
    ];
    for (const [fx, fy, len, droop] of fronds) {
      for (let s = 0; s <= len; s++) {
        const t = s / len;
        const ex = tipX + fx * s + sway * t * 0.6;
        const ey = tipY + fy * s + droop * s * t * 1.45;
        setIn(buf, ex, ey, 1);
        setIn(buf, ex, ey + 1, 1);
        setIn(buf, ex, ey - 1, 1);
        // 葉のしなやかなカーブ小葉（風にそよぐ南国の弧）
        const blade = Math.sin(t * Math.PI) * 8.0;
        if (s > 2 && s % 2 === 0) {
          for (let b = 1; b <= blade; b++) {
            const curl = (fx < 0 ? 1 : -1) * (b * b * 0.055);
            setIn(buf, ex + curl, ey + b * 0.92, 1);
          }
        }
      }
    }
    // ヤシの実の塊
    for (const [cx, cy] of [[-2, 3], [2, 3], [0, 5]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) setIn(buf, tipX + cx + dx, tipY + cy + dy, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.fill(0);

    for (let i = 0; i < N; i++) {
      if (frameMask[i] === 2) frameBuf[i] = 1;
      else if (frameMask[i] === 1) frameBuf[i] = baseBuf[i];
    }

    // 海面にきらきら波打つ太陽の光の道
    for (let y = HORIZON + 1; y <= 130; y++) {
      const row = y * S;
      const dist = y - HORIZON;
      const halfSpan = 16 - dist * 0.14 + Math.sin(y * 0.42 - ph * 2) * 3.5;
      for (let x = 14; x <= 141; x++) {
        const i = row + x;
        if (!seaMask[i]) continue;
        const shift = Math.sin(y * 0.36 - ph * 2) * 2.2;
        const u = Math.abs(x - (SUN_X + shift));
        const band = Math.sin(y * 0.85 - ph * 3);
        if (u <= halfSpan * (0.7 + 0.3 * Math.cos(ph + y * 0.15)) && band > -0.25) {
          frameBuf[i] = 2;
        } else if (u <= halfSpan * 1.45 && band > 0.65 && (x & 1) === 0) {
          frameBuf[i] = 2;
        } else if (Math.sin(x * 0.16 + y * 0.3 + ph) > 0.91 && (y & 1) === 0) {
          frameBuf[i] = 2;
        }
      }
    }

    // 波打ち際の寄せ引きする白い泡エッジ
    const surge = Math.sin(ph) * 2.8;
    for (let x = 14; x <= 141; x++) {
      const wy = Math.round(beachEdge(x) + surge + Math.sin(x * 0.18 + ph * 2) * 1.2);
      setIn(frameBuf, x, wy - 2, 1);
      setIn(frameBuf, x, wy - 1, 2);
      setIn(frameBuf, x, wy, 2);
      setIn(frameBuf, x, wy + 1, 1);
    }

    // 風に揺れるヤシの木シルエット
    drawPalmTree(frameBuf, Math.sin(ph) * 3.2);

    // 遠くを飛ぶカモメ一羽
    const bx = 42 + Math.sin(ph) * 9;
    const by = 45 + Math.cos(ph * 2) * 2;
    const flap = Math.round(Math.sin(ph * 4) * 1.5);
    setIn(frameBuf, bx, by, 1);
    setIn(frameBuf, bx - 2, by - 1 + flap, 1); setIn(frameBuf, bx - 4, by - 2 + flap, 1);
    setIn(frameBuf, bx + 2, by - 1 + flap, 1); setIn(frameBuf, bx + 4, by - 2 + flap, 1);

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunset_beach_mono;
},
function(){
const bg_starry_night_hill_mono = (() => {
  // 星空の丘 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const frameMask = new Uint8Array(N);
  const baseBuf = new Uint8Array(N);
  const hillMask = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function setIn(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S && frameMask[iy * S + ix] === 1) {
      buf[iy * S + ix] = v;
    }
  }

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  const hillY = (x) => 108 - Math.sin((x - 16) * 0.044) * 14 + Math.cos(x * 0.09) * 3;
  const MOON_X = 43, MOON_Y = 44;

  function buildBase() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = roundedRectDist(x, y, 11, 11, 144, 144, 21);
        const i = y * S + x;
        if (d > 0) continue;
        frameMask[i] = d >= -3.2 ? 2 : 1;
        if (frameMask[i] !== 1) continue;

        const hy = hillY(x);
        if (y >= hy) {
          hillMask[i] = 1;
          // 丘のシルエット（月明かりで縁がわずかに白く光る）
          if (y < hy + 1.8) baseBuf[i] = 2;
          else {
            let dk = 0.94;
            if (y < hy + 10 && x < 92) dk = 0.78 + (y - hy) * 0.02;
            if (y > hy + 12 && ((x - y) % 9 === 0) && hash(x >> 1, y >> 1) > 0.6) dk = 0.62;
            baseBuf[i] = tone(dk, x, y);
          }
        } else {
          // 深い藍色の夜空（地平線にほのかな薄明りを入れて木をくっきり浮かび上がらせる）
          const t = clamp((y - 14) / 90, 0, 1);
          const moonDist = Math.hypot(x - MOON_X, y - MOON_Y);
          let dk = 0.96 - Math.pow(t, 1.35) * 0.34;
          // 天の川のような淡い点描帯
          const mw = Math.abs((x - 30) * 0.7 - (y - 95) + Math.sin(x * 0.06) * 8);
          if (mw < 16) dk -= (1 - mw / 16) * 0.18;
          // 月の周りの淡い光暈
          if (moonDist < 28 && moonDist >= 15) {
            dk -= (1 - (moonDist - 15) / 13) * 0.34;
          }
          baseBuf[i] = tone(clamp(dk, 0.38, 0.98), x, y);
        }
      }
    }

    // 三日月
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const dOuter = Math.hypot(dx, dy);
        const dInner = Math.hypot(dx - 6.5, dy + 4);
        if (dOuter <= 14.5 && dInner >= 11.8) {
          const isCrater = dOuter > 11 && dy > 2 && bayer(MOON_X + dx, MOON_Y + dy) < 0.25;
          setIn(baseBuf, MOON_X + dx, MOON_Y + dy, isCrater ? 1 : 2);
        }
      }
    }

    // 丘の上の一本木（幹と枝・こんもりした樹冠シルエット）
    const tx = 62, ty = Math.round(hillY(tx));
    for (let k = 0; k <= 31; k++) {
      const w = 4.2 - (k / 31) * 1.9;
      const ox = Math.sin(k * 0.18) * 1.3;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        setIn(baseBuf, tx + ox + dx, ty - k, (dx === Math.floor(-w) && k > 4 && k % 2 === 0) ? 2 : 1);
      }
    }
    // 枝
    for (let k = 0; k < 12; k++) {
      setIn(baseBuf, tx - k * 0.9, ty - 22 - k * 0.55, 1);
      setIn(baseBuf, tx + k * 0.85, ty - 20 - k * 0.65, 1);
    }
    // 樹冠（月光側に繊細な白いリム光を入れてシルエットを浮かび上がらせる）
    const puffs = [[-10, -34, 11], [10, -33, 11], [0, -40, 14], [-6, -28, 9], [7, -28, 9], [0, -32, 12]];
    for (const [ox, oy, r] of puffs) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= r * r) {
            const x = tx + ox + dx, y = ty + oy + dy;
            if ((dx < -r * 0.25 || dy < -r * 0.55) && d2 > (r - 1.6) * (r - 1.6)) {
              setIn(baseBuf, x, y, 2);
            } else {
              setIn(baseBuf, x, y, 1);
            }
          }
        }
      }
    }
    // 枝の隙間の光
    for (const [gx, gy] of [[tx - 8, ty - 35], [tx + 6, ty - 38], [tx - 2, ty - 30]]) {
      setIn(baseBuf, gx, gy, 2);
    }

    // 丘の小さな草穂と花点
    for (let x = 20; x <= 136; x += 6) {
      const hy = Math.round(hillY(x));
      if (Math.abs(x - tx) < 8) continue;
      setIn(baseBuf, x, hy - 2, 1);
      setIn(baseBuf, x + (x % 12 ? 1 : -1), hy - 3, 2);
    }
  }

  buildBase();

  const STARS = [
    [28, 25, 0], [66, 22, 12], [86, 30, 5], [108, 24, 24], [128, 36, 18],
    [118, 56, 30], [92, 52, 8], [74, 42, 36], [134, 68, 42], [102, 74, 15],
    [32, 72, 22], [22, 56, 40], [122, 82, 4], [84, 66, 27], [112, 40, 33],
    [52, 24, 20], [95, 22, 44], [24, 86, 10], [132, 48, 26]
  ];

  function drawStar(buf, sx, sy, r) {
    if (r <= 0) return;
    setIn(buf, sx, sy, 2);
    if (r >= 1) {
      for (let d = 1; d <= r; d++) {
        setIn(buf, sx + d, sy, 2); setIn(buf, sx - d, sy, 2);
        setIn(buf, sx, sy + d, 2); setIn(buf, sx, sy - d, 2);
      }
    }
    if (r >= 3) {
      setIn(buf, sx - 1, sy - 1, 2); setIn(buf, sx + 1, sy - 1, 2);
      setIn(buf, sx - 1, sy + 1, 2); setIn(buf, sx + 1, sy + 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.fill(0);

    for (let i = 0; i < N; i++) {
      if (frameMask[i] === 2) frameBuf[i] = 1;
      else if (frameMask[i] === 1) frameBuf[i] = baseBuf[i];
    }

    // 瞬く星々
    for (let k = 0; k < STARS.length; k++) {
      const [sx, sy, lag] = STARS[k];
      const wave = Math.sin(((f + lag) / 48) * Math.PI * 4);
      const isBig = (k % 3 === 0);
      const r = isBig ? (wave > 0.35 ? 3 : wave > -0.35 ? 2 : 1) : (wave > 0.2 ? 1 : 0);
      if (wave > -0.75) drawStar(frameBuf, sx, sy, r);
    }

    // 一筋の流れ星（左上から右下へ）
    const st = f - 14;
    if (st >= 0 && st < 16) {
      const p = st / 15;
      const hx = 132 - p * 64;
      const hy = 22 + p * 34;
      for (let t = 0; t < 18; t++) {
        const tx = hx + t * 1.4;
        const ty = hy - t * 0.74;
        if (t === 0 || (t < 8 && t % 1 === 0) || (t % 2 === 0)) {
          setIn(frameBuf, tx, ty, 2);
          if (t < 3) { setIn(frameBuf, tx, ty + 1, 2); setIn(frameBuf, tx + 1, ty, 2); }
        }
      }
      drawStar(frameBuf, Math.round(hx), Math.round(hy), 2);
    }

    // 丘の上で小さく灯るホタル／星の反映
    const fireflies = [[38, 122, 0.0], [88, 118, 2.2], [116, 126, 4.1]];
    for (const [fx, fy, off] of fireflies) {
      const on = Math.sin(ph * 2 + off) > 0.15;
      if (on) {
        const px = Math.round(fx + Math.sin(ph + off) * 3);
        const py = Math.round(fy + Math.cos(ph * 2 + off) * 1.5);
        setIn(frameBuf, px, py, 2);
        if (Math.sin(ph * 2 + off) > 0.65) {
          setIn(frameBuf, px - 1, py, 2); setIn(frameBuf, px + 1, py, 2);
        }
      }
    }

    // 枠が暗い背景に埋もれないよう、角丸の内側に細い白縁ライン（月光アクセント）
    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_starry_night_hill_mono;
},
function(){
const bg_cherry_park_mono = (() => {
  // 桜並木の公園 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const frameMask = new Uint8Array(N);
  const baseBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function setIn(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S && frameMask[iy * S + ix] === 1) {
      buf[iy * S + ix] = v;
    }
  }

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  const pathHalfW = (y) => 6 + Math.pow(clamp((y - 84) / 60, 0, 1), 1.35) * 32;
  const pathCenter = (y) => 78 + Math.sin((y - 84) * 0.085 - 0.5) * 10;

  function drawTrunk(buf, bx, by, topY, wBot, wTop, lean) {
    const h = by - topY;
    for (let k = 0; k <= h; k++) {
      const t = k / h;
      const cx = bx + lean * t * t;
      const w = wBot + (wTop - wBot) * t;
      const y = by - k;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        let d = 0.85;
        if (dx < -w * 0.25 && ((y % 4) !== 0)) d = 0.42; // 幹の日当たり側樹皮
        if (Math.abs(dx) >= w - 0.8) d = 1.0;
        setIn(buf, cx + dx, y, tone(d, Math.round(cx + dx), y));
      }
    }
  }

  function drawBlossomCloud(buf, cx, cy, r, seed) {
    // 輪郭
    for (let dy = -r - 2; dy <= r + 2; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        const ang = Math.atan2(dy, dx);
        const wob = Math.sin(ang * 5 + seed) * 2.2 + Math.cos(ang * 8 - seed) * 1.1;
        const dist = Math.hypot(dx, dy);
        if (dist <= r + wob + 1.8 && dist > r + wob) {
          setIn(buf, cx + dx, cy + dy, 1);
        }
      }
    }
    // 淡く明るい桜の花びらトーン（上側は真っ白、下側に繊細な点描陰）
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const ang = Math.atan2(dy, dx);
        const wob = Math.sin(ang * 5 + seed) * 2.2 + Math.cos(ang * 8 - seed) * 1.1;
        const dist = Math.hypot(dx, dy);
        if (dist <= r + wob) {
          const v = dy / r;
          let d = 0.02 + Math.max(0, v + 0.35) * 0.20;
          // 枝の隙間・花房のくぼみ点
          const cluster = hash((Math.floor((cx + dx) / 3)), (Math.floor((cy + dy) / 3)));
          if (cluster > 0.88 && v > -0.1) d += 0.28;
          if (v > 0.62) d += 0.16;
          setIn(buf, cx + dx, cy + dy, tone(clamp(d, 0, 0.56), cx + dx, cy + dy));
        }
      }
    }
  }

  function buildBase() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = roundedRectDist(x, y, 11, 11, 144, 144, 21);
        const i = y * S + x;
        if (d > 0) continue;
        frameMask[i] = d >= -3.2 ? 2 : 1;
        if (frameMask[i] !== 1) continue;

        if (y < 86) {
          // 明るい春の空（わずかなディザ）
          const t = clamp((y - 14) / 72, 0, 1);
          baseBuf[i] = tone(0.18 * (1 - t) + 0.02, x, y);
        } else {
          const pc = pathCenter(y), hw = pathHalfW(y);
          const dist = Math.abs(x - pc);
          if (dist <= hw) {
            // 小道（砂利道・軽い点描と落ちた花びらの白粒）
            let dk = 0.16 + (dist / hw) * 0.18;
            if (hash(x, y) > 0.90) dk = 0.0;
            else if (hash(x + 7, y) > 0.94) dk = 0.65;
            if (dist > hw - 2) dk = 0.95;
            baseBuf[i] = tone(clamp(dk, 0, 1), x, y);
          } else {
            // 両側の芝生（横線ハッチング陰）
            let dk = 0.56 + clamp((dist - hw) * 0.008, 0, 0.22);
            if (((y + (x & 3)) % 5 === 0) && bayer(x, y) < 0.7) dk += 0.14;
            // 木陰の下に落ちる花びら
            if (hash(x >> 1, y >> 1) > 0.90 && y > 96) dk = 0.05;
            baseBuf[i] = tone(clamp(dk, 0.05, 0.88), x, y);
          }
        }
      }
    }

    // 遠くの木（小さく奥行き）
    drawTrunk(baseBuf, 64, 96, 68, 3.2, 2.0, 2);
    drawTrunk(baseBuf, 92, 96, 68, 3.2, 2.0, -2);
    // 手前〜中景の並木幹
    drawTrunk(baseBuf, 44, 114, 58, 5.2, 3.2, 6);
    drawTrunk(baseBuf, 112, 114, 58, 5.2, 3.2, -6);
    drawTrunk(baseBuf, 26, 134, 48, 7.2, 4.2, 11);
    drawTrunk(baseBuf, 130, 134, 48, 7.2, 4.2, -11);

    // 並木の満開桜キャノピー（上空をふんわりアーチ状に覆い、明るい白基調の花房）
    const clouds = [
      [56, 62, 16, 0.4], [100, 62, 16, 1.8],
      [78, 52, 14, 2.5], [40, 50, 21, 3.1], [116, 50, 21, 4.2],
      [25, 36, 22, 0.9], [131, 36, 22, 2.0],
      [54, 30, 25, 5.0], [102, 30, 25, 1.4],
      [26, 20, 21, 3.8], [130, 20, 21, 4.6], [78, 22, 24, 0.2]
    ];
    for (const [cx, cy, r, seed] of clouds) {
      drawBlossomCloud(baseBuf, cx, cy, r, seed);
    }

    // 道の両端に落ちた小さな花びら点
    for (let k = 0; k < 20; k++) {
      const py = 92 + Math.floor(hash(k, 3) * 48);
      const px = Math.round(pathCenter(py) + (hash(k, 4) - 0.5) * pathHalfW(py) * 1.8);
      setIn(baseBuf, px, py, 2); setIn(baseBuf, px + 1, py, 2);
      setIn(baseBuf, px, py + 1, 1);
    }
  }

  buildBase();

  const PETALS = [];
  for (let k = 0; k < 18; k++) {
    PETALS.push({
      x0: 14 + (k * 29) % 124,
      y0: 14 + (k * 37) % 124,
      vx: (k % 3 === 0 ? 1 : 0.7) * (1.2 + (k % 4) * 0.25),
      vy: 1.5 + (k % 3) * 0.4,
      big: k % 4 === 0,
      phase: k * 0.9
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.fill(0);

    for (let i = 0; i < N; i++) {
      if (frameMask[i] === 2) frameBuf[i] = 1;
      else if (frameMask[i] === 1) frameBuf[i] = baseBuf[i];
    }

    // ひらひら舞う無数の桜の花びら（黒ふち＋白芯でクッキリ）
    const span = 128;
    for (const p of PETALS) {
      const t = f / 48;
      const px = 14 + (((p.x0 - 14 + t * span * p.vx + Math.sin(ph * 2 + p.phase) * 7) % span + span) % span);
      const py = 14 + (((p.y0 - 14 + t * span * p.vy) % span + span) % span);
      const ix = Math.round(px), iy = Math.round(py);
      const tilt = Math.sin(ph * 3 + p.phase) > 0 ? 1 : -1;
      if (p.big) {
        setIn(frameBuf, ix - 1, iy, 1); setIn(frameBuf, ix + 2, iy, 1);
        setIn(frameBuf, ix, iy - 1, 1); setIn(frameBuf, ix + 1, iy - 1, 1);
        setIn(frameBuf, ix, iy + 1, 1); setIn(frameBuf, ix + 1, iy + 1, 1);
        setIn(frameBuf, ix, iy, 2); setIn(frameBuf, ix + 1, iy, 2);
      } else {
        setIn(frameBuf, ix - tilt, iy, 1); setIn(frameBuf, ix + tilt, iy + 1, 1);
        setIn(frameBuf, ix, iy, 2); setIn(frameBuf, ix + tilt, iy, 2);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cherry_park_mono;
},
function(){
const bg_cozy_library_mono = (() => {
  // 静かな図書室 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const frameMask = new Uint8Array(N);
  const baseDark = new Float32Array(N);
  const baseForce = new Uint8Array(N); // 0=tone, 1=ink, 2=paper
  const frameBuf = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function setForce(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S && frameMask[iy * S + ix] === 1) {
      baseForce[iy * S + ix] = v;
    }
  }
  function setDark(x, y, d) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S && frameMask[iy * S + ix] === 1) {
      baseDark[iy * S + ix] = d;
      baseForce[iy * S + ix] = 0;
    }
  }

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function drawBooksRow(x0, x1, yBot, seed) {
    let bx = x0;
    let idx = 0;
    while (bx < x1 - 4) {
      const bw = 4 + Math.floor(hash(seed, idx) * 4);
      const bh = 12 + Math.floor(hash(seed + 7, idx) * 7);
      if (bx + bw > x1) break;
      const shade = [0.22, 0.56, 0.80, 0.36, 0.68][Math.floor(hash(seed + 13, idx) * 5)];
      for (let y = yBot - bh; y < yBot; y++) {
        for (let x = bx; x < bx + bw; x++) {
          if (x === bx || x === bx + bw - 1 || y === yBot - bh) {
            setForce(x, y, 1);
          } else if (y === yBot - bh + 3 || y === yBot - 4) {
            // 背表紙の金帯風白線
            setForce(x, y, shade > 0.5 ? 2 : 1);
          } else {
            setDark(x, y, shade);
          }
        }
      }
      bx += bw + 1;
      idx++;
    }
  }

  function buildBase() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = roundedRectDist(x, y, 11, 11, 144, 144, 21);
        const i = y * S + x;
        if (d > 0) continue;
        frameMask[i] = d >= -3.2 ? 2 : 1;
        if (frameMask[i] !== 1) continue;

        if (y >= 116) {
          // 木製の板張り床（奥行きパース線）
          let dk = 0.42 + (y - 116) * 0.008;
          if (y === 116 || y === 117) dk = 1.0;
          const plankX = ((x - 78) * (46 / (y - 98)));
          if (Math.abs(plankX % 14) < 0.8 || y % 9 === 0) dk = 0.92;
          baseDark[i] = dk;
        } else {
          // 落ち着いた図書室の暗い木壁
          let dk = 0.72;
          if (((x - y) % 5 === 0) && y > 16) dk = 0.80;
          baseDark[i] = dk;
        }
      }
    }

    // 左右の天井まで続く本棚枠
    const shelvesY = [36, 58, 80, 102, 116];
    for (const [x0, x1, seed] of [[14, 48, 1], [108, 142, 2]]) {
      for (let y = 14; y <= 116; y++) {
        setForce(x0, y, 1); setForce(x0 + 1, y, 1);
        setForce(x1, y, 1); setForce(x1 - 1, y, 1);
      }
      for (let s = 0; s < shelvesY.length; s++) {
        const sy = shelvesY[s];
        // 奥行き暗い空間
        if (s > 0) {
          const prev = shelvesY[s - 1];
          for (let y = prev + 3; y < sy; y++) {
            for (let x = x0 + 2; x < x1 - 1; x++) setDark(x, y, 0.88);
          }
          drawBooksRow(x0 + 3, x1 - 2, sy, seed * 10 + s);
        } else {
          for (let y = 14; y < sy; y++) {
            for (let x = x0 + 2; x < x1 - 1; x++) setDark(x, y, 0.86);
          }
          drawBooksRow(x0 + 3, x1 - 2, sy, seed * 10);
        }
        // 棚板（白いハイライト縁）
        for (let x = x0; x <= x1; x++) {
          setForce(x, sy, 1);
          setForce(x, sy + 1, 2);
          setForce(x, sy + 2, 1);
        }
      }
    }

    // 中央の窓枠まわりの壁板
    for (let y = 14; y < 116; y++) {
      for (let x = 50; x <= 106; x++) {
        const panel = (x % 7 === 0) ? 0.88 : 0.64;
        setDark(x, y, panel);
      }
    }

    // 丸窓（明るい外の空と丘が覗く）
    const wx = 78, wy = 51, wr = 23;
    for (let dy = -wr - 4; dy <= wr + 4; dy++) {
      for (let dx = -wr - 4; dx <= wr + 4; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist <= wr + 4 && dist > wr) {
          // 木製の厚い丸窓フレーム
          const rim = dist > wr + 2.6 || dist < wr + 1.0 ? 1 : (dx + dy < 0 ? 2 : 0);
          if (rim === 0) setDark(wx + dx, wy + dy, 0.56);
          else setForce(wx + dx, wy + dy, rim);
        } else if (dist <= wr) {
          const y = wy + dy, x = wx + dx;
          // 窓外の景色（空＋雲＋なだらかな丘）
          const hill = 62 + Math.sin(x * 0.14) * 3.5;
          if (y > hill) setDark(x, y, 0.28 + (y - hill) * 0.02);
          else {
            const c = Math.hypot(x - 71, y - 42) < 7 || Math.hypot(x - 80, y - 43) < 6;
            setDark(x, y, c ? 0.0 : 0.10);
          }
        }
      }
    }
    // 十字の窓桟
    for (let k = -wr; k <= wr; k++) {
      setForce(wx + k, wy - 1, 1); setForce(wx + k, wy, 2); setForce(wx + k, wy + 1, 1);
      setForce(wx - 1, wy + k, 1); setForce(wx, wy + k, 2); setForce(wx + 1, wy + k, 1);
    }

    // 窓下の小さな読書デスクと積まれた本
    for (let y = 89; y <= 116; y++) {
      for (let x = 56; x <= 100; x++) {
        if (y <= 92) setForce(x, y, y === 90 ? 2 : 1);
        else if (x === 57 || x === 58 || x === 98 || x === 99) setForce(x, y, 1);
        else if (y < 100) setDark(x, y, 0.52);
        else setDark(x, y, 0.85);
      }
    }
    // 机の上の本スタック
    for (let y = 82; y <= 88; y++) {
      for (let x = 64; x <= 79; x++) {
        if (y === 82 || y === 85 || y === 88 || x === 64 || x === 79) setForce(x, y, 1);
        else setForce(x, y, y < 85 ? 2 : 0);
        if (y >= 86 && x > 64 && x < 79) setDark(x, y, 0.35);
      }
    }
    // 小さな卓上ランプ
    for (let y = 78; y <= 88; y++) setForce(90, y, 1);
    for (let x = 85; x <= 95; x++) { setForce(x, 78, 1); setForce(x, 77, 2); }
    for (let x = 87; x <= 93; x++) { setForce(x, 74, 1); setForce(x, 75, 2); setForce(x, 76, 2); }

    // 右棚に立てかけた木製はしご
    for (let y = 32; y <= 118; y++) {
      const lx = Math.round(109 - (y - 32) * 0.14);
      setForce(lx, y, 1); setForce(lx + 1, y, 2);
      setForce(lx + 10, y, 1); setForce(lx + 11, y, 2);
      if (y % 11 === 0 && y < 114) {
        for (let r = 0; r <= 11; r++) { setForce(lx + r, y, 1); setForce(lx + r, y + 1, 2); }
      }
    }
  }

  buildBase();

  const DUST = [];
  for (let k = 0; k < 18; k++) {
    DUST.push({
      u: hash(k, 11),
      v: hash(k, 23),
      ph: k * 0.85,
      big: k % 5 === 0
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.fill(0);

    // 窓から床へ斜めに差し込む陽光の筋（わずかに呼吸する明るさ）
    const glowShift = Math.sin(ph) * 2;
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        if (frameMask[i] === 2) { frameBuf[i] = 1; continue; }
        if (frameMask[i] !== 1) continue;

        let force = baseForce[i];
        let dk = baseDark[i];

        // 太陽光シャフトの領域
        if (y >= 46 && y <= 136) {
          const t = (y - 46) / 90;
          const beamL = 62 - t * 24 + glowShift * t;
          const beamR = 94 + t * 22 + glowShift * t;
          if (x >= beamL && x <= beamR) {
            const center = 1 - Math.abs(x - (beamL + beamR) * 0.5) / ((beamR - beamL) * 0.5);
            const boost = 0.28 + center * 0.24;
            if (force === 0) dk = Math.max(0.02, dk - boost);
            else if (force === 1 && y > 116 && center > 0.72 && ((x + y) & 1) === 0) force = 2;
          }
        }
        // 床の陽だまり楕円
        if (y >= 117) {
          const ex = (x - (79 + glowShift)) / 30;
          const ey = (y - 127) / 8;
          if (ex * ex + ey * ey <= 1 && force === 0) {
            dk = Math.max(0.02, dk - 0.36);
          }
        }

        frameBuf[i] = force ? force : (bayer(x, y) < dk ? 1 : 2);
      }
    }

    // 光の筋の中でふわりと舞う塵の粒
    for (const d of DUST) {
      const y = 52 + ((d.v * 76 + f * 0.65) % 76);
      const t = (y - 46) / 90;
      const beamL = 64 - t * 20;
      const beamR = 92 + t * 18;
      const x = beamL + d.u * (beamR - beamL) + Math.sin(ph * 2 + d.ph) * 4;
      const ix = Math.round(x), iy = Math.round(y);
      if (ix >= 14 && iy >= 14 && ix <= 141 && iy <= 141 && frameMask[iy * S + ix] === 1) {
        if (d.big) {
          frameBuf[iy * S + ix] = 2;
          if (ix + 1 < 142) frameBuf[iy * S + ix + 1] = 2;
          if (iy - 1 > 14 && frameBuf[(iy - 1) * S + ix] === 2) frameBuf[(iy - 1) * S + ix] = 1;
        } else {
          frameBuf[iy * S + ix] = 2;
        }
      }
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cozy_library_mono;
},
function(){
const bg_dungeon_corridor_mono = (() => {
  // 石造りの迷宮 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const frameMask = new Uint8Array(N);
  const baseDark = new Float32Array(N);
  const mortarMask = new Uint8Array(N);
  const deepDoor = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function setIn(buf, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S && frameMask[iy * S + ix] === 1) {
      buf[iy * S + ix] = v;
    }
  }

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function buildBase() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = roundedRectDist(x, y, 11, 11, 144, 144, 21);
        const i = y * S + x;
        if (d > 0) continue;
        frameMask[i] = d >= -3.2 ? 2 : 1;
        if (frameMask[i] !== 1) continue;

        // 奥の真っ暗なアーチ通路
        const inArchRect = x >= 60 && x <= 96 && y >= 74 && y <= 112;
        const inArchTop = y < 74 && Math.hypot((x - 78) / 18, (y - 74) / 18) <= 1.0;
        if (inArchRect || inArchTop) {
          deepDoor[i] = 1;
          baseDark[i] = 0.99;
          continue;
        }

        // パースの付いた床（y > 112 と左右斜め線）
        const floorL = 60 - (y - 112) * 1.48;
        const floorR = 96 + (y - 112) * 1.48;
        const isFloor = y > 112 && x >= floorL && x <= floorR;
        const isLeftWall = x < 60 && y <= 112 + (60 - x) * 0.68 && y >= 14 + (60 - x) * 0.0;
        const isRightWall = x > 96 && y <= 112 + (x - 96) * 0.68;

        if (isFloor) {
          // 石畳床（奥行きグリッド＋ひび）
          const depth = (y - 112) / 32;
          const rowF = Math.floor(Math.pow(depth, 0.72) * 6);
          const perspX = (x - 78) / (0.45 + depth * 0.85);
          const colF = Math.floor((perspX + (rowF & 1) * 11) / 22);
          const isMortar = Math.abs(Math.pow(depth, 0.72) * 6 - rowF) < 0.09
            || Math.abs(((perspX + (rowF & 1) * 11) / 22) - colF) < 0.06;
          mortarMask[i] = isMortar ? 1 : 0;
          baseDark[i] = 0.78 - depth * 0.12 + (hash(colF, rowF) - 0.5) * 0.14;
        } else if (y < 42 && x >= 44 && x <= 112) {
          // 天井の石アーチ
          const rib = Math.hypot((x - 78) / 34, (y - 54) / 26);
          const isMortar = Math.abs((rib * 5) % 1) < 0.14 || (Math.abs(x - 78) < 1.2);
          mortarMask[i] = isMortar ? 1 : 0;
          baseDark[i] = 0.84 + (hash(x >> 3, y >> 3) - 0.5) * 0.1;
        } else if (isLeftWall || isRightWall || (x >= 44 && x <= 112)) {
          // 石レンガの壁面（段違いの目地＋苔）
          const brickH = 12;
          const row = Math.floor(y / brickH);
          const brickW = 20;
          const shift = (row & 1) * 10;
          const col = Math.floor((x + shift) / brickW);
          const isMortar = (y % brickH === 0) || ((x + shift) % brickW === 0);
          mortarMask[i] = isMortar ? 1 : 0;
          let dk = 0.86 + (hash(col, row) - 0.5) * 0.16;
          // 入口アーチの石縁を濃く引き締め
          const archRim = Math.hypot((x - 78) / 18, (y - 74) / 18);
          if (y < 74 && archRim >= 1.0 && archRim <= 1.26) {
            dk = 0.68;
            if (Math.abs(archRim - 1.04) < 0.05 || Math.abs(archRim - 1.24) < 0.04) mortarMask[i] = 1;
          }
          // 苔・汚れのクラック
          if (hash(x >> 1, y >> 1) > 0.90 && y > 96) dk += 0.12;
          baseDark[i] = dk;
        }

        // 外側フレーム近くの重厚な柱影
        if (x < 28 || x > 128) {
          const colEdge = Math.abs(x - 28) < 2 || Math.abs(x - 128) < 2;
          if (colEdge) mortarMask[i] = 1;
          baseDark[i] += 0.10;
        }
      }
    }

    // 入口アーチの太い黒エッジ
    for (let y = 74; y <= 112; y++) {
      mortarMask[y * S + 59] = 1; mortarMask[y * S + 97] = 1;
    }
    // 苔の房（床と壁の境目のアクセント）
    for (const [mx, my, r] of [[24, 126, 6], [128, 124, 7], [52, 114, 5], [104, 113, 5]]) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r * 0.85) {
            const ix = mx + dx, iy = my + dy;
            if (ix >= 14 && iy >= 14 && ix < 142 && iy < 142) {
              baseDark[iy * S + ix] = dy < 0 ? 0.56 : 0.82;
            }
          }
        }
      }
    }
  }

  buildBase();

  function drawTorch(buf, tx, ty, sway, tall) {
    // 鉄の燭台（壁掛け金具）
    for (let k = 0; k <= 12; k++) {
      setIn(buf, tx - 1, ty + k, 1); setIn(buf, tx, ty + k, 1); setIn(buf, tx + 1, ty + k, 1);
      if (k > 2 && k < 10) setIn(buf, tx, ty + k, k % 2 ? 2 : 1);
    }
    for (let dx = -3; dx <= 3; dx++) { setIn(buf, tx + dx, ty + 2, 1); setIn(buf, tx + dx, ty + 3, 1); }
    setIn(buf, tx - 2, ty + 1, 1); setIn(buf, tx + 2, ty + 1, 1);

    // ゆらめく炎（外黒ふち＋明るい白コア）
    const h = 10 + tall;
    for (let k = 0; k <= h; k++) {
      const t = k / h;
      const half = Math.sin(Math.pow(t, 0.7) * Math.PI) * 5.2;
      const cx = tx + sway * t * t;
      const y = ty - k;
      for (let dx = -Math.ceil(half) - 1; dx <= Math.ceil(half) + 1; dx++) {
        const ad = Math.abs(dx);
        if (ad <= half - 0.6) setIn(buf, cx + dx, y, 2);
        else if (ad <= half + 1.0) setIn(buf, cx + dx, y, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.fill(0);

    const f1 = Math.sin(ph * 3) * 1.4 + Math.cos(ph * 5) * 0.7;
    const f2 = Math.cos(ph * 3 + 1.2) * 1.4 + Math.sin(ph * 5) * 0.7;
    const rad1 = 36 + Math.sin(ph * 4) * 3.5;
    const rad2 = 36 + Math.cos(ph * 4 + 0.8) * 3.5;

    const LTX = 40, LTY = 68;
    const RTX = 116, RTY = 68;

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        if (frameMask[i] === 2) { frameBuf[i] = 1; continue; }
        if (frameMask[i] !== 1) continue;
        if (deepDoor[i]) { frameBuf[i] = 1; continue; }
        if (mortarMask[i]) { frameBuf[i] = 1; continue; }

        // 二つのたいまつが石壁と床を揺らぎながら照らす
        const d1 = Math.hypot(x - LTX, y - LTY) / rad1;
        const d2 = Math.hypot(x - RTX, y - RTY) / rad2;
        const light1 = d1 < 1 ? Math.pow(1 - d1, 1.15) * 0.76 : 0;
        const light2 = d2 < 1 ? Math.pow(1 - d2, 1.15) * 0.76 : 0;
        const dk = clamp(baseDark[i] - Math.max(light1, light2) - Math.min(light1, light2) * 0.25, 0.04, 0.98);
        frameBuf[i] = bayer(x, y) < dk ? 1 : 2;
      }
    }

    drawTorch(frameBuf, LTX, LTY, f1, Math.sin(ph * 6) * 1.8);
    drawTorch(frameBuf, RTX, RTY, f2, Math.cos(ph * 6 + 1) * 1.8);

    // たいまつの火の粉粒
    for (let k = 0; k < 4; k++) {
      const tx = k < 2 ? LTX : RTX;
      const t = ((f + k * 12) % 24) / 24;
      const sx = Math.round(tx + Math.sin(t * 6 + k) * 4);
      const sy = Math.round(LTY - 12 - t * 14);
      if (t < 0.85) setIn(frameBuf, sx, sy, 2);
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_dungeon_corridor_mono;
}
]);
