window.pixelBatch("8971-mono",[
function(){
const bg_winter_village_mono = (() => {
  // 雪降る冬の村 12fps・48コマ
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

  function drawSnowPine(buf, cx, topY, h, w) {
    for (let t = 0; t < 3; t++) {
      const y0 = topY + t * h * 0.28;
      const y1 = topY + (t + 1.25) * h * 0.30;
      const tw = w * (0.55 + t * 0.25);
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        const p = clamp((y - y0) / (y1 - y0), 0, 1);
        const half = tw * p;
        for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
          // 枝の上に積もった雪ハイライト
          setIn(buf, x, y, p < 0.32 ? 2 : 1);
        }
      }
    }
  }

  function drawCottage(buf, cx, baseY, w, wallH, roofH, hasChimney, litRight) {
    const hw = w / 2;
    const roofBot = baseY - wallH;
    const apexY = roofBot - roofH;

    // 煙突
    if (hasChimney) {
      for (let y = apexY + 2; y <= roofBot - 2; y++) {
        for (let x = Math.round(cx + hw * 0.35); x <= Math.round(cx + hw * 0.35 + 6); x++) {
          setIn(buf, x, y, (y <= apexY + 4) ? 2 : 1);
        }
      }
    }

    // 暗い壁面（木の板目ハッチング）
    for (let y = roofBot; y <= baseY; y++) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const isEdge = x <= cx - hw + 1 || x >= cx + hw - 1 || y === baseY;
        if (isEdge) setIn(buf, x, y, 1);
        else {
          let dk = 0.72 + (x > cx ? 0.14 : 0);
          if (y % 4 === 0) dk += 0.12;
          setIn(buf, x, y, tone(clamp(dk, 0.55, 0.96), x, y));
        }
      }
    }

    // 雪をかぶった三角屋根（真っ白＋下の軒陰）
    for (let y = apexY; y <= roofBot + 3; y++) {
      const p = clamp((y - apexY) / (roofBot - apexY), 0, 1);
      const rHalf = (hw + 5) * p;
      for (let x = Math.floor(cx - rHalf); x <= Math.ceil(cx + rHalf); x++) {
        const isEdge = Math.abs(x - cx) >= rHalf - 1.6 || y <= apexY + 1.5;
        const isEave = y >= roofBot + 1;
        if (isEdge || isEave) setIn(buf, x, y, 1);
        else {
          const dk = (x > cx + 2 && p > 0.35) ? 0.18 : (y >= roofBot - 2 ? 0.16 : 0.0);
          setIn(buf, x, y, tone(dk, x, y));
        }
      }
    }

    // 温かい灯りが点った窓（白発光＋黒の十字格子）
    const winW = Math.round(w * 0.28), winH = Math.round(wallH * 0.42);
    const drawWin = (wx, wy) => {
      for (let y = wy; y <= wy + winH; y++) {
        for (let x = wx; x <= wx + winW; x++) {
          const frame = x === wx || x === wx + winW || y === wy || y === wy + winH
            || x === wx + Math.round(winW / 2) || y === wy + Math.round(winH / 2);
          setIn(buf, x, y, frame ? 1 : 2);
        }
      }
    };
    drawWin(Math.round(cx - hw * 0.62), Math.round(roofBot + wallH * 0.32));
    if (litRight) drawWin(Math.round(cx + hw * 0.14), Math.round(roofBot + wallH * 0.32));
    else {
      // 小さな木の扉
      const dx0 = Math.round(cx + hw * 0.14), dx1 = Math.round(cx + hw * 0.56);
      for (let y = roofBot + Math.round(wallH * 0.36); y <= baseY; y++) {
        for (let x = dx0; x <= dx1; x++) {
          setIn(buf, x, y, (x === dx0 || x === dx1 || y === roofBot + Math.round(wallH * 0.36)) ? 1 : (y === baseY - 6 && x === dx1 - 2 ? 2 : 1));
        }
      }
    }
  }

  const MOON_X = 115, MOON_Y = 36;

  function buildBase() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = roundedRectDist(x, y, 11, 11, 144, 144, 21);
        const i = y * S + x;
        if (d > 0) continue;
        frameMask[i] = d >= -3.2 ? 2 : 1;
        if (frameMask[i] !== 1) continue;

        const hillY = 92 + Math.sin(x * 0.045) * 6;
        if (y < hillY) {
          // 静かな冬の夜空
          const moonD = Math.hypot(x - MOON_X, y - MOON_Y);
          let dk = 0.88 - ((y - 14) / 80) * 0.14;
          if (moonD < 25) dk -= (1 - moonD / 25) * 0.42;
          baseBuf[i] = tone(clamp(dk, 0.35, 0.94), x, y);
        } else {
          // 雪の丘（白地＋緩やかな陰影）
          const slope = (y - hillY) / 50;
          let dk = 0.02 + slope * 0.14;
          if (y < hillY + 2) dk = 1.0;
          if (y > 122 && Math.sin(x * 0.08 + y * 0.25) > 0.7) dk += 0.12;
          baseBuf[i] = tone(clamp(dk, 0, 1), x, y);
        }
      }
    }

    // 満月
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (dx * dx + dy * dy <= 144) setIn(baseBuf, MOON_X + dx, MOON_Y + dy, 2);
      }
    }

    // 小さな星々
    const stars = [[26, 26], [48, 22], [72, 32], [90, 24], [38, 44], [62, 50], [131, 56], [86, 46]];
    for (const [sx, sy] of stars) setIn(baseBuf, sx, sy, 2);

    // 遠景の雪かぶり針葉樹
    drawSnowPine(baseBuf, 22, 62, 34, 13);
    drawSnowPine(baseBuf, 54, 58, 32, 12);
    drawSnowPine(baseBuf, 100, 62, 30, 11);
    drawSnowPine(baseBuf, 134, 60, 35, 13);

    // 3軒の三角屋根の家（中央・左・右）
    drawCottage(baseBuf, 35, 114, 28, 17, 17, false, true);
    drawCottage(baseBuf, 120, 115, 29, 18, 17, false, true);
    drawCottage(baseBuf, 78, 121, 38, 22, 22, true, false);

    // 手前の雪だまりの曲線
    for (let x = 14; x <= 141; x++) {
      const dr = 123 + Math.sin(x * 0.065 + 0.4) * 4.5;
      for (let y = Math.round(dr); y <= 142; y++) {
        if (y === Math.round(dr)) setIn(baseBuf, x, y, 1);
        else setIn(baseBuf, x, y, tone((y - dr) * 0.008 + (y > 134 ? 0.14 : 0.0), x, y));
      }
    }

    // 村の小さな街灯（右寄りの手前）
    for (let y = 104; y <= 125; y++) setIn(baseBuf, 54, y, 1);
    setIn(baseBuf, 53, 103, 1); setIn(baseBuf, 55, 103, 1);
    setIn(baseBuf, 53, 102, 1); setIn(baseBuf, 55, 102, 1);
    setIn(baseBuf, 54, 103, 2); setIn(baseBuf, 54, 102, 2);
    setIn(baseBuf, 53, 101, 1); setIn(baseBuf, 54, 101, 1); setIn(baseBuf, 55, 101, 1);
  }

  buildBase();

  const FLAKES = [];
  for (let k = 0; k < 28; k++) {
    FLAKES.push({
      x0: 14 + (k * 31) % 126,
      y0: 14 + (k * 23) % 126,
      speed: (k % 3) + 1, // 周期整合のため整数周回
      big: k % 6 === 0,
      phase: k * 0.7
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

    // 煙突からゆるやかに昇る白い煙
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const sx = 88 + t * 8 + Math.sin(t * 6 + ph) * 2.5;
      const sy = 77 - t * 24;
      const r = 1.6 + t * 2.0;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r && bayer(Math.round(sx + dx), Math.round(sy + dy)) < 0.75) {
            setIn(frameBuf, sx + dx, sy + dy, 2);
          }
        }
      }
    }

    // 絶えず舞い落ちる大小の雪片
    const span = 128;
    for (const fl of FLAKES) {
      const px = 14 + (((fl.x0 - 14) + Math.sin(ph * 2 + fl.phase) * 6 + span) % span);
      const py = 14 + (((fl.y0 - 14) + (f / 48) * span * fl.speed) % span);
      const ix = Math.round(px), iy = Math.round(py);
      if (fl.big) {
        setIn(frameBuf, ix - 1, iy, 1); setIn(frameBuf, ix + 1, iy, 1);
        setIn(frameBuf, ix, iy - 1, 1); setIn(frameBuf, ix, iy + 1, 1);
        setIn(frameBuf, ix, iy, 2);
        setIn(frameBuf, ix - 1, iy - 1, 2); setIn(frameBuf, ix + 1, iy + 1, 2);
      } else {
        setIn(frameBuf, ix, iy, 2);
        if (iy + 1 < 142 && (fl.speed >= 2)) setIn(frameBuf, ix, iy + 1, 2);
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
return bg_winter_village_mono;
},
function(){
const bg_autumn_forest_mono = (() => {
  // 紅葉の森 12fps・48コマ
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

  const pathHalfW = (y) => 7 + Math.pow(clamp((y - 82) / 62, 0, 1), 1.25) * 34;
  const pathMid = (y) => 78 + (y - 110) * 0.22;

  function drawTrunk(buf, cx, baseY, topY, wBot, wTop, lean) {
    const h = baseY - topY;
    for (let k = 0; k <= h; k++) {
      const t = k / h;
      const mx = cx + lean * t * t;
      const w = wBot + (wTop - wBot) * t;
      const y = baseY - k;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const edge = Math.abs(dx) >= w - 0.8;
        let dk = 0.82;
        if (dx < -w * 0.2 && y % 3 !== 0) dk = 0.36;
        else if (dx > w * 0.25 && y % 2 === 0) dk = 0.94;
        setIn(buf, mx + dx, y, edge ? 1 : tone(dk, Math.round(mx + dx), y));
      }
    }
  }

  function drawFoliagePuff(buf, cx, cy, rx, ry, shadeTier, seed) {
    // 輪郭
    for (let dy = -ry - 2; dy <= ry + 2; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const u = dx / rx, v = dy / ry;
        const wob = Math.sin(Math.atan2(v, u) * 6 + seed) * 0.10;
        const r = Math.sqrt(u * u + v * v) + wob;
        if (r <= 1.12 && r > 0.96) setIn(buf, cx + dx, cy + dy, 1);
      }
    }
    // 紅葉の色の違いを3段階の木版トーン（白系/中網点/濃ハッチング）で表現
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const u = dx / rx, v = dy / ry;
        const wob = Math.sin(Math.atan2(v, u) * 6 + seed) * 0.10;
        const r = Math.sqrt(u * u + v * v) + wob;
        if (r > 0.96) continue;
        let dk = shadeTier + Math.max(0, v + 0.15) * 0.32 + Math.max(0, u) * 0.12;
        // 葉の質感パッチ
        const leaf = hash(Math.floor((cx + dx) / 2), Math.floor((cy + dy) / 2));
        if (leaf > 0.85 && v < 0.3) dk -= 0.22;
        else if (leaf < 0.15 && v > -0.1) dk += 0.22;
        if (v < -0.45 && u < 0.1) dk = Math.max(0.0, dk - 0.18);
        setIn(buf, cx + dx, cy + dy, tone(clamp(dk, 0.0, 0.90), cx + dx, cy + dy));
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

        if (y < 84) {
          // 明るい秋晴れの間隙空
          baseBuf[i] = tone(0.14 * (1 - (y - 14) / 70), x, y);
        } else {
          const hw = pathHalfW(y);
          const dist = Math.abs(x - pathMid(y));
          if (dist <= hw) {
            // 小道（落ち着いた土道＋点在する落ち葉）
            let dk = 0.28 + (dist / hw) * 0.22;
            const lf = hash(x >> 1, y >> 1);
            if (lf > 0.92) dk = 0.02;
            else if (lf < 0.08) dk = 0.78;
            if (dist > hw - 1.8) dk = 0.95;
            baseBuf[i] = tone(clamp(dk, 0, 1), x, y);
          } else {
            // 足元を覆う落ち葉の絨毯（明暗斑模様の点描）
            let dk = 0.50 + clamp((dist - hw) * 0.008, 0, 0.22);
            const lf = hash(Math.floor(x / 3), Math.floor(y / 2));
            if (lf > 0.76) dk = 0.14;
            else if (lf < 0.22) dk = 0.80;
            baseBuf[i] = tone(clamp(dk, 0.06, 0.92), x, y);
          }
        }
      }
    }

    // 非対称の紅葉樹幹（深い奥行きと森の重なり）
    drawTrunk(baseBuf, 54, 96, 56, 3.2, 2.0, 2);
    drawTrunk(baseBuf, 98, 94, 58, 3.0, 1.9, -2);
    drawTrunk(baseBuf, 35, 118, 44, 6.2, 4.0, 3);
    drawTrunk(baseBuf, 118, 114, 48, 5.4, 3.4, -3);
    drawTrunk(baseBuf, 22, 136, 40, 8.4, 5.2, 5);
    drawTrunk(baseBuf, 134, 134, 44, 7.2, 4.4, -5);

    // 紅葉・黄葉の段違いキャノピー（白金の明層×濃い深紅の陰層を大胆に対比）
    drawFoliagePuff(baseBuf, 58, 56, 18, 12, 0.52, 0.4);
    drawFoliagePuff(baseBuf, 102, 54, 19, 12, 0.08, 1.8);
    drawFoliagePuff(baseBuf, 78, 38, 17, 13, 0.48, 2.5);
    drawFoliagePuff(baseBuf, 34, 42, 24, 15, 0.08, 3.3);
    drawFoliagePuff(baseBuf, 118, 40, 24, 14, 0.56, 4.4);
    drawFoliagePuff(baseBuf, 26, 22, 23, 14, 0.46, 0.9);
    drawFoliagePuff(baseBuf, 130, 24, 22, 15, 0.10, 1.7);
    drawFoliagePuff(baseBuf, 60, 22, 20, 13, 0.08, 2.9);
    drawFoliagePuff(baseBuf, 104, 22, 20, 13, 0.50, 5.1);
  }

  buildBase();

  const LEAVES = [];
  for (let k = 0; k < 16; k++) {
    LEAVES.push({
      x0: 14 + (k * 33) % 124,
      y0: 14 + (k * 27) % 124,
      speed: k % 3 === 0 ? 1 : 2,
      light: k % 2 === 0,
      phase: k * 0.8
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

    // 風に舞いながら降り注ぐ紅葉
    const span = 126;
    for (const lf of LEAVES) {
      const t = f / 48;
      const px = 14 + (((lf.x0 - 14 + Math.sin(ph * 2 + lf.phase) * 10 + t * 28) % span + span) % span);
      const py = 14 + (((lf.y0 - 14 + t * span * lf.speed) % span + span) % span);
      const ix = Math.round(px), iy = Math.round(py);
      const c = lf.light ? 2 : 1;
      const rim = lf.light ? 1 : 2;
      setIn(frameBuf, ix, iy - 2, rim); setIn(frameBuf, ix - 2, iy, rim); setIn(frameBuf, ix + 2, iy, rim);
      setIn(frameBuf, ix, iy + 2, rim);
      setIn(frameBuf, ix, iy, c);
      setIn(frameBuf, ix - 1, iy, c); setIn(frameBuf, ix + 1, iy, c);
      setIn(frameBuf, ix, iy - 1, c); setIn(frameBuf, ix, iy + 1, c);
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_autumn_forest_mono;
},
function(){
const furn_wooden_desk_mono = (() => {
  // 木の学習机 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const staticBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const raw = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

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

  function fillRectTone(buf, x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(buf, x, y, fn(x, y));
    }
  }

  function drawDrawerFace(buf, x0, y0, x1, y1, pullDark) {
    fillRectTone(buf, x0, y0, x1, y1, (x, y) => {
      if (x === x0 || x === x1 || y === y0 || y === y1) return 1;
      if (y === y0 + 1) return 2; // 上辺の明るい面取り
      if (y === y1 - 1) return 1;
      const grain = Math.sin(y * 0.65 + Math.sin(x * 0.08) * 1.4) > 0.72;
      let dk = 0.28 + (y - y0) / (y1 - y0) * 0.16;
      if (grain) dk += 0.26;
      if (x > x1 - 4) dk += 0.14;
      return tone(clamp(dk, 0.12, 0.85), x, y);
    });
    // 丸い取っ手
    const cx = Math.round((x0 + x1) * 0.5), cy = Math.round((y0 + y1) * 0.5);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 10) setPx(buf, cx + dx, cy + dy, d2 > 4.2 ? 1 : (pullDark ? tone(0.35, cx + dx, cy + dy) : 2));
      }
    }
  }

  function buildStatic() {
    // 奥の暗い膝入れパネル（クロスハッチング）
    fillRectTone(raw, 28, 72, 82, 121, (x, y) => {
      let dk = 0.78 + (y < 84 ? 0.16 : 0);
      if ((x + y) % 4 === 0 || (x - y) % 5 === 0) dk += 0.14;
      return tone(clamp(dk, 0.62, 0.98), x, y);
    });

    // 左の側板脚
    fillRectTone(raw, 22, 56, 30, 128, (x, y) => {
      if (x === 22 || x === 30 || y === 128) return 1;
      return tone(x < 25 ? 0.18 : 0.44 + (y > 110 ? 0.18 : 0), x, y);
    });
    // 左奥の脚の厚み（暗い側面）
    fillRectTone(raw, 30, 56, 34, 122, (x, y) => (x === 34 ? 1 : tone(0.72, x, y)));

    // 中央の浅い引き出し枠
    drawDrawerFace(raw, 31, 56, 80, 72, false);

    // 右の袖キャビネット本体
    fillRectTone(raw, 80, 56, 134, 128, (x, y) => {
      if (x === 80 || x === 134 || y === 128) return 1;
      return tone(0.46, x, y);
    });
    // 下2段の引き出し（固定）
    drawDrawerFace(raw, 84, 81, 130, 102, false);
    drawDrawerFace(raw, 84, 104, 130, 125, false);
    // 右袖の枠線・縁
    for (let y = 56; y <= 128; y++) { setPx(raw, 81, y, 2); setPx(raw, 133, y, 1); }
    for (let x = 80; x <= 134; x++) { setPx(raw, x, 126, 1); setPx(raw, x, 127, 1); }

    // 脚の先端の短い木ブロック影
    for (const [fx0, fx1] of [[22, 30], [80, 88], [126, 134]]) {
      for (let x = fx0; x <= fx1; x++) { setPx(raw, x, 128, 1); setPx(raw, x, 129, 1); }
    }

    // 広い木目天板（台形・立体ベベル）
    for (let y = 32; y <= 49; y++) {
      const t = (y - 32) / 17;
      const xa = Math.round(24 - t * 11);
      const xb = Math.round(132 + t * 11);
      for (let x = xa; x <= xb; x++) {
        if (y === 32 || y === 49 || x === xa || x === xb) {
          setPx(raw, x, y, 1);
        } else if (y === 33 || y === 48) {
          setPx(raw, x, y, 2);
        } else {
          const grain = Math.sin(y * 0.72 + Math.sin(x * 0.065) * 1.8);
          let dk = 0.08 + t * 0.08 + (x > 110 ? 0.06 : 0);
          if (grain > 0.76) dk += 0.34;
          setPx(raw, x, y, tone(clamp(dk, 0, 0.72), x, y));
        }
      }
    }
    // 天板の厚い前面縁
    fillRectTone(raw, 13, 50, 143, 56, (x, y) => {
      if (y === 56 || x === 13 || x === 143) return 1;
      if (y === 50 || y === 51) return 2;
      return tone(0.42 + (x > 105 ? 0.14 : 0), x, y);
    });

    // 右上引き出しが収まる暗い溝背景（アニメで奥から覗く）
    fillRectTone(raw, 84, 59, 130, 79, (x, y) => tone(0.92, x, y));

    applyOutline(raw, staticBuf, 2.6, 1);
  }

  buildStatic();

  function sparkle(buf, cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, x0 + i, y0 - 1, 1); setPx(buf, x0 + i, y0 + 1, 1);
      setPx(buf, x0 - 1, y0 + i, 1); setPx(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { setPx(buf, x0 + i, y0, 2); setPx(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(staticBuf);

    // 天板を斜めに横切る光沢ツヤ
    const sheen = -10 + (f / 48) * 185;
    for (let y = 34; y <= 47; y++) {
      const t = (y - 32) / 17;
      const xa = Math.round(25 - t * 11), xb = Math.round(131 + t * 11);
      for (let x = xa; x <= xb; x++) {
        const d = (x + (y - 34) * 1.4) - sheen;
        if (d >= 0 && d <= 9) frameBuf[y * S + x] = 2;
      }
    }

    // 右の一番上の引き出しが軽く手前にスライド開閉
    const pull = Math.max(0, Math.sin(ph - 0.6));
    const slide = Math.round(pull * 3.8);
    tmp.fill(0);
    // スライドした引き出しの上側厚み（わずかな隙間）
    if (slide > 0) {
      fillRectTone(tmp, 84, 59, 130, 59 + slide, (x, y) => (y === 59 ? 1 : 2));
    }
    drawDrawerFace(tmp, 84, 59 + slide, 130, 79 + slide, false);
    for (let y = 58; y <= 84; y++) {
      for (let x = 83; x <= 131; x++) {
        if (tmp[y * S + x]) frameBuf[y * S + x] = tmp[y * S + x];
      }
    }

    // 引き出しの取っ手付近の小さなきらめき
    if (pull > 0.65) {
      const sp = Math.round((pull - 0.65) / 0.35 * 4);
      if (sp >= 2) sparkle(frameBuf, 107, 69 + slide, sp);
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wooden_desk_mono;
},
function(){
const furn_office_chair_mono = (() => {
  // オフィスチェア 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const baseBuf = new Uint8Array(N);
  const topBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const rawBase = new Uint8Array(N);
  const rawTop = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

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

  function capsule(buf, x0, y0, x1, y1, r, fn) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        if (ex * ex + ey * ey <= r * r) setPx(buf, x, y, fn(x, y, ex / r, ey / r, t));
      }
    }
  }

  function roundedBoxDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function buildBase() {
    // 5本脚のキャスターホイール
    const wheels = [[38, 128], [56, 134], [78, 137], [100, 134], [118, 128]];
    for (const [wx, wy] of wheels) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= 25) setPx(rawBase, wx + dx, wy + dy, d2 < 4 ? 2 : (dx < 0 && dy < 0 ? tone(0.45, wx + dx, wy + dy) : 1));
        }
      }
    }

    // 5本放射脚（スプレッドフレーム）
    for (const [wx, wy] of wheels) {
      capsule(rawBase, 78, 114, wx, wy - 4, 3.6, (x, y, nx, ny) => {
        if (ny < -0.45) return 2;
        if (ny > 0.35) return 1;
        return tone(0.62, x, y);
      });
    }

    // 中央のガスシリンダー支柱
    for (let y = 94; y <= 118; y++) {
      for (let x = 73; x <= 83; x++) {
        let dk = 0.72;
        if (x === 75 || x === 76) dk = 0.08;
        else if (x === 77) dk = 0.35;
        setPx(rawBase, x, y, tone(dk, x, y));
      }
    }
    applyOutline(rawBase, baseBuf, 2.2, 1);
  }

  function buildTop() {
    // 背もたれを支える後ろ支柱
    capsule(rawTop, 78, 70, 78, 92, 5.2, (x, y, nx) => (nx < -0.35 ? 2 : 1));

    // メッシュ背もたれ外枠（丸みのある現代的なオフィスチェア）
    for (let y = 16; y <= 76; y++) {
      const pinch = Math.sin(((y - 16) / 60) * Math.PI) * 3;
      const x0 = 46 - pinch, x1 = 110 + pinch;
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const d = roundedBoxDist(x, y, x0, 16, x1, 76, 15);
        if (d > 0) continue;
        if (d >= -5.5) {
          // 樹脂フレーム（左上に白エッジ光）
          const isRim = d >= -2.0 || d <= -4.4;
          const shine = (x < 68 && y < 40 && !isRim) ? 0.16 : 0.78;
          setPx(rawTop, x, y, d >= -1.2 ? 1 : tone(shine, x, y));
        } else {
          // 通気性メッシュ網目（くっきりダイヤクロスハッチ）
          const diag1 = ((x + y) % 4 === 0);
          const diag2 = ((x - y) % 4 === 0);
          const isLumbar = y >= 55 && y <= 61;
          if (isLumbar) {
            setPx(rawTop, x, y, y === 55 || y === 61 ? 1 : tone(0.45, x, y));
          } else if (diag1 || diag2) {
            setPx(rawTop, x, y, 1);
          } else {
            setPx(rawTop, x, y, tone(0.18 + (x > 84 ? 0.16 : 0), x, y));
          }
        }
      }
    }

    // 肘掛け（左右のT字アーム）
    for (const side of [-1, 1]) {
      const ax = side < 0 ? 35 : 121;
      // 支柱
      capsule(rawTop, side < 0 ? 44 : 112, 86, ax, 68, 3.8, (x, y, nx) => (nx < -0.3 ? 2 : 1));
      // 肘パッド
      for (let y = 63; y <= 70; y++) {
        for (let x = ax - 10; x <= ax + 10; x++) {
          const d = roundedBoxDist(x, y, ax - 10, 63, ax + 10, 70, 3);
          if (d <= 0) setPx(rawTop, x, y, y <= 65 ? 2 : tone(0.68, x, y));
        }
      }
    }

    // 厚みのある座面クッション
    for (let y = 74; y <= 96; y++) {
      for (let x = 38; x <= 118; x++) {
        const d = roundedBoxDist(x, y, 38, 74, 118, 96, 8);
        if (d > 0) continue;
        if (y <= 82) {
          // 座面上側（濃い布＋中央ハイライト）
          let dk = 0.56 + Math.abs(x - 78) * 0.004;
          if (y <= 76) dk = 0.12;
          setPx(rawTop, x, y, tone(clamp(dk, 0.08, 0.85), x, y));
        } else {
          // 座面の丸い前厚み＋下部樹脂パン
          let dk = 0.78 + (y - 82) * 0.015;
          if (y === 83) dk = 0.22;
          if (y === 89) dk = 1.0;
          setPx(rawTop, x, y, tone(clamp(dk, 0.1, 0.96), x, y));
        }
      }
    }
    // 昇降レバー
    capsule(rawTop, 102, 95, 113, 98, 1.8, () => 1);
    for (let x = 111; x <= 118; x++) { setPx(rawTop, x, 97, 1); setPx(rawTop, x, 98, 2); setPx(rawTop, x, 99, 1); }

    applyOutline(rawTop, topBuf, 2.5, 1);
  }

  buildBase();
  buildTop();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(baseBuf);

    // 座面〜背もたれがわずかに回転揺れ
    const swayX = Math.round(Math.sin(ph) * 2.4);
    const sheenX = 36 + (f / 48) * 90;

    for (let y = 3; y <= S - 4; y++) {
      for (let x = 3; x <= S - 4; x++) {
        const v = topBuf[y * S + x];
        if (!v) continue;
        const tx = x + swayX;
        if (tx < 3 || tx > S - 4) continue;
        let outV = v;
        // メッシュ背もたれの上を滑る光沢
        if (v === 2 && y >= 22 && y <= 54 && x >= 52 && x <= 104) {
          if (Math.abs((x + (y - 22) * 0.5) - sheenX) < 5) outV = 2;
        }
        if (v === 1 && y >= 22 && y <= 54 && x >= 52 && x <= 104) {
          if (Math.abs((x + (y - 22) * 0.5) - sheenX) < 2.5 && ((x + y) & 1) === 0) outV = 2;
        }
        frameBuf[y * S + tx] = outV;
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
return furn_office_chair_mono;
},
function(){
const furn_folding_table_mono = (() => {
  // 折りたたみテーブル 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const staticBuf = new Uint8Array(N);
  const topMask = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const raw = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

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

  function capsule(buf, x0, y0, x1, y1, r, fn) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        if (ex * ex + ey * ey <= r * r) setPx(buf, x, y, fn(x, y, ex / r, ey / r, t));
      }
    }
  }

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function buildStatic() {
    // 折りたたみ金具と白い金属パイプ脚（後ろ2本→前2本）
    const drawLeg = (x0, y0, x1, y1, isBack) => {
      capsule(raw, x0, y0, x1, y1, 3.8, (x, y, nx, ny) => {
        if (Math.hypot(nx, ny) > 0.72) return 1;
        return tone((isBack ? 0.36 : 0.08) + Math.max(0, nx * 0.45), x, y);
      });
      // 床に接する黒いゴムキャップ
      capsule(raw, x1 - 0.5, y1 - 2, x1, y1 + 2, 4.1, () => 1);
      setPx(raw, x1 - 1, y1, 2);
    };

    // 後ろ脚（少し奥・陰）
    drawLeg(43, 79, 36, 114, true);
    drawLeg(113, 79, 120, 114, true);
    // 折りたたみクロスバー
    capsule(raw, 40, 96, 116, 96, 2.0, (x, y) => (y === 95 ? 2 : 1));
    // 前脚（白くクッキリ）
    drawLeg(35, 81, 27, 126, false);
    drawLeg(121, 81, 129, 126, false);

    // 折り畳みヒンジブラケット
    for (const [hx, hy] of [[37, 81], [119, 81]]) {
      for (let dy = -3; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) {
        setPx(raw, hx + dx, hy + dy, (dx === 0 && dy === 2) ? 2 : 1);
      }
    }

    // テーブル天板（手前の丸み側面厚み）
    for (let y = 41; y <= 84; y++) {
      for (let x = 14; x <= 142; x++) {
        const dBot = roundedRectDist(x, y, 14, 41, 142, 84, 21);
        if (dBot > 0) continue;
        const isEdge = dBot >= -1.8;
        let dk = 0.44 + (x > 102 ? 0.16 : 0) + (y > 76 ? 0.14 : 0);
        if (isEdge) dk = 1.0;
        setPx(raw, x, y, tone(clamp(dk, 0, 1), x, y));
      }
    }

    // 天板の上面（明るく温かな木目とツヤ）
    for (let y = 32; y <= 75; y++) {
      for (let x = 14; x <= 142; x++) {
        const d = roundedRectDist(x, y, 14, 32, 142, 75, 21);
        if (d > 0) continue;
        if (d >= -1.6) {
          setPx(raw, x, y, 1);
        } else if (d >= -3.4) {
          setPx(raw, x, y, 2); // 明るい面取りハイライト縁
        } else {
          topMask[y * S + x] = 1;
          const grain = Math.sin(y * 0.68 + Math.sin(x * 0.045) * 0.78);
          const knot = Math.hypot((x - 98) / 8, (y - 54) / 3.2);
          let dk = 0.07 + ((y - 32) / 43) * 0.07;
          if (grain > 0.76) dk += 0.28;
          if (knot < 1.0 && Math.abs(Math.sin(knot * 8)) > 0.5) dk += 0.22;
          setPx(raw, x, y, tone(clamp(dk, 0, 0.68), x, y));
        }
      }
    }

    applyOutline(raw, staticBuf, 2.6, 1);
  }

  buildStatic();

  function sparkle(buf, cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, x0 + i, y0 - 1, 1); setPx(buf, x0 + i, y0 + 1, 1);
      setPx(buf, x0 - 1, y0 + i, 1); setPx(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { setPx(buf, x0 + i, y0, 2); setPx(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(staticBuf);

    // 木目天板の上をすべる爽やかな斜め光沢
    const sweep = -18 + (f / 48) * 196;
    for (let y = 34; y <= 73; y++) {
      const row = y * S;
      for (let x = 16; x <= 140; x++) {
        const i = row + x;
        if (!topMask[i]) continue;
        const d = (x + (y - 34) * 1.15) - sweep;
        if (d >= 0 && d <= 11) frameBuf[i] = 2;
        else if (d >= 13 && d <= 16 && ((x + y) & 1) === 0) frameBuf[i] = 2;
      }
    }

    // 脚と天板の小さなきらめき
    const sp1 = f >= 10 && f < 22 ? Math.round(Math.sin(((f - 10) / 12) * Math.PI) * 5) : 0;
    const sp2 = f >= 30 && f < 42 ? Math.round(Math.sin(((f - 30) / 12) * Math.PI) * 4) : 0;
    if (sp1 >= 2) sparkle(frameBuf, 44, 46, sp1);
    if (sp2 >= 2) sparkle(frameBuf, 118, 60, sp2);

    // 金属脚の小さな反射光上下移動
    const ry = Math.round(100 + Math.sin(ph) * 6);
    setPx(frameBuf, 29, ry, 2); setPx(frameBuf, 29, ry + 1, 2); setPx(frameBuf, 29, ry + 2, 2);
    setPx(frameBuf, 127, ry, 2); setPx(frameBuf, 127, ry + 1, 2); setPx(frameBuf, 127, ry + 2, 2);

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_folding_table_mono;
},
function(){
const furn_green_sofa_mono = (() => {
  // 緑のソファ 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const staticBuf = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const raw = new Uint8Array(N);
  const pillowBuf = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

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

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function buildStatic() {
    // 短い木製の脚 4本
    for (const [lx0, lx1] of [[28, 38], [118, 128]]) {
      for (let y = 116; y <= 127; y++) {
        for (let x = lx0; x <= lx1; x++) {
          setPx(raw, x, y, (x === lx0 || x === lx1 || y === 127) ? 1 : (x < lx0 + 4 ? tone(0.4, x, y) : 1));
        }
      }
    }

    // ふっくらした背もたれ（濃いファブリック＋タフトボタン）
    for (let y = 32; y <= 84; y++) {
      for (let x = 24; x <= 132; x++) {
        const d = roundedRectDist(x, y, 24, 32, 132, 84, 22);
        if (d > 0) continue;
        let dk = 0.56 + (y - 32) / 52 * 0.24;
        // 織り目のクロスハッチング
        if ((x + y) % 5 === 0 && (x - y) % 4 === 0) dk += 0.14;
        // 上部のふっくらハイライト縁
        if (y <= 36 && d < -1.5) dk = 0.14;
        if (d >= -1.8) dk = 1.0;
        setPx(raw, x, y, tone(clamp(dk, 0, 1), x, y));
      }
    }

    // タフトボタンと放射線ジワ
    for (const [bx, by] of [[56, 56], [100, 56]]) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) setPx(raw, bx + dx, by + dy, 1);
      }
      setPx(raw, bx - 1, by - 1, 2);
      for (let k = 4; k <= 10; k++) {
        if (k % 2 === 0) {
          setPx(raw, bx - k, by - k * 0.5, 1);
          setPx(raw, bx + k, by - k * 0.5, 1);
          setPx(raw, bx - k, by + k * 0.5, 1);
          setPx(raw, bx + k, by + k * 0.5, 1);
        }
      }
    }

    // 座面の2枚のクッション
    for (const [cx0, cx1] of [[32, 77], [79, 124]]) {
      for (let y = 76; y <= 101; y++) {
        for (let x = cx0; x <= cx1; x++) {
          const d = roundedRectDist(x, y, cx0, 76, cx1, 101, 7);
          if (d > 0) continue;
          let dk = y < 86 ? 0.34 + (y - 76) * 0.02 : 0.62 + (y - 86) * 0.015;
          if (y >= 78 && y <= 80 && x > cx0 + 4 && x < cx1 - 4) dk = 0.08;
          if (y === 87) dk = 0.92;
          if (d >= -1.8) dk = 1.0;
          setPx(raw, x, y, tone(clamp(dk, 0, 1), x, y));
        }
      }
    }

    // 下部フレームエプロン
    for (let y = 100; y <= 117; y++) {
      for (let x = 22; x <= 134; x++) {
        const isEdge = y === 100 || y === 117 || x === 22 || x === 134;
        if (isEdge) setPx(raw, x, y, 1);
        else {
          let dk = 0.72 + (y - 100) * 0.012;
          if (y === 102) dk = 0.3;
          setPx(raw, x, y, tone(clamp(dk, 0.25, 0.96), x, y));
        }
      }
    }

    // 左右の丸い肘掛け（ロールアーム）
    for (const [ax0, ax1, isR] of [[14, 37, false], [119, 142, true]]) {
      for (let y = 60; y <= 114; y++) {
        for (let x = ax0; x <= ax1; x++) {
          const d = roundedRectDist(x, y, ax0, 60, ax1, 114, 10);
          if (d > 0) continue;
          let dk = (isR ? 0.64 : 0.48) + (y - 60) / 54 * 0.25;
          if (y < 66 && d < -1.5) dk = 0.14;
          if (d >= -1.8) dk = 1.0;
          // 前面の巻き模様ライン
          const rollX = (ax0 + ax1) * 0.5;
          if (y >= 64 && y <= 84 && Math.abs(Math.hypot(x - rollX, y - 73) - 6) < 0.9) dk = 1.0;
          setPx(raw, x, y, tone(clamp(dk, 0, 1), x, y));
        }
      }
    }

    applyOutline(raw, staticBuf, 2.6, 1);
  }

  buildStatic();

  function drawPillow(buf, cx, cy, rx, ry) {
    pillowBuf.fill(0);
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const z = Math.sqrt(1 - r2);
          const lit = clamp(-0.42 * u - 0.55 * v + 0.7 * z, 0, 1);
          // 濃いソファに映える真っ白な丸クッション
          let dk = 0.22 - lit * 0.24;
          if (Math.hypot(x - cx, y - cy) < 2.3) dk = 1.0; // 中央のボタン
          else if (Math.hypot(x - cx, y - cy) < 5.5 && Math.abs(u) > Math.abs(v) * 0.4) dk += 0.18;
          setPx(pillowBuf, x, y, tone(clamp(dk, 0, 1), x, y));
        }
      }
    }
    applyOutline(pillowBuf, buf, 2.2, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(staticBuf);

    // 黄色い丸クッションが「ぽふん」と弾むアニメ
    const bounce = Math.abs(Math.sin(ph)) * Math.max(0, Math.sin(ph));
    const lift = bounce * 4.5;
    const squash = Math.sin(ph * 2) * 1.4;
    const rx = 16 + squash * 0.8;
    const ry = 14.5 - squash * 0.9;
    drawPillow(frameBuf, 54, 79 - lift - (14.5 - ry) * 0.5, rx, ry);

    // ソファ背もたれにそっと走る光沢
    const gl = 32 + Math.round(((f / 48) * 90));
    if (gl >= 34 && gl <= 122) {
      setPx(frameBuf, gl, 35, 2); setPx(frameBuf, gl + 1, 35, 2);
      setPx(frameBuf, gl + 2, 35, 2); setPx(frameBuf, gl + 1, 36, 2);
    }

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_green_sofa_mono;
},
function(){
const furn_single_bed_mono = (() => {
  // シングルベッド 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const staticBuf = new Uint8Array(N);
  const frontFoot = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const raw = new Uint8Array(N);
  const rawFoot = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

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

  function roundedRectDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    if (dx === 0 && dy === 0) return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function buildStatic() {
    // ヘッドボード（縦羽目板＋丸みのある木枠）
    for (let y = 17; y <= 58; y++) {
      for (let x = 38; x <= 118; x++) {
        const d = roundedRectDist(x, y, 38, 17, 118, 62, 7);
        if (d > 0) continue;
        if (d >= -1.8) setPx(raw, x, y, 1);
        else if (y <= 21) setPx(raw, x, y, y === 19 ? 2 : tone(0.28, x, y));
        else {
          const plank = (x % 10 === 0);
          let dk = 0.28 + (x > 96 ? 0.16 : 0);
          if (x < 45 || x > 111) dk += 0.16; // 両脇の木柱
          if (plank && x > 44 && x < 112) dk = 0.9;
          else if ((x + y) % 9 === 0 && bayer(x, y) < 0.4) dk += 0.16;
          setPx(raw, x, y, tone(clamp(dk, 0.08, 0.92), x, y));
        }
      }
    }

    // パース付きマットレス＋白いシーツ折り返し
    for (let y = 52; y <= 118; y++) {
      const t = (y - 52) / 66;
      const xa = Math.round(37 - t * 11);
      const xb = Math.round(119 + t * 11);
      for (let x = xa; x <= xb; x++) {
        if (x === xa || x === xb) { setPx(raw, x, y, 1); continue; }
        // 白いシーツ部分（上部〜折り返し帯）
        let dk = 0.04 + (x > xb - 10 ? 0.14 : 0);
        if (y > 76 && y < 82) dk = 0.0;
        if (y === 82) dk = 0.9;
        setPx(raw, x, y, tone(dk, x, y));
      }
    }

    // ふわふわの白い枕
    for (let y = 45; y <= 69; y++) {
      for (let x = 47; x <= 109; x++) {
        const d = roundedRectDist(x, y, 47, 45, 109, 69, 9);
        if (d > 0) continue;
        if (d >= -1.8) setPx(raw, x, y, 1);
        else {
          const u = (x - 78) / 31, v = (y - 57) / 12;
          let dk = (v > 0.35 ? 0.16 : 0.0) + Math.max(0, Math.abs(u) - 0.5) * 0.25;
          if (y > 65) dk += 0.18;
          setPx(raw, x, y, tone(clamp(dk, 0, 0.55), x, y));
        }
      }
    }

    applyOutline(raw, staticBuf, 2.6, 1);

    // フットボードと木製の脚（前面レイヤー）
    for (let y = 113; y <= 139; y++) {
      for (let x = 25; x <= 131; x++) {
        const isLegL = x >= 25 && x <= 35;
        const isLegR = x >= 121 && x <= 131;
        const isBar = y >= 113 && y <= 129;
        if (!isBar && !isLegL && !isLegR) continue;
        if (x === 25 || x === 131 || y === 113 || (isBar && y === 129 && !isLegL && !isLegR) || y === 139) {
          setPx(rawFoot, x, y, 1);
        } else if (y === 114 || y === 115) {
          setPx(rawFoot, x, y, 2);
        } else {
          let dk = isLegL || isLegR ? 0.54 : 0.38;
          if (x > 100 && !isLegR) dk += 0.12;
          if (y > 125 && isBar) dk += 0.18;
          if (Math.sin(y * 0.7) > 0.78 && isBar) dk += 0.22;
          setPx(rawFoot, x, y, tone(clamp(dk, 0.1, 0.92), x, y));
        }
      }
    }
    applyOutline(rawFoot, frontFoot, 2.2, 1);
  }

  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(staticBuf);

    // ふっくら穏やかに揺れる掛け布団
    const puff = Math.sin(ph) * 2.2;
    const waveOffset = Math.sin(ph) * 3.0;
    for (let y = 73; y <= 116; y++) {
      const t = (y - 52) / 66;
      const xa = Math.round(37 - t * 11);
      const xb = Math.round(119 + t * 11);
      for (let x = xa + 1; x <= xb - 1; x++) {
        const u = (x - 78) / ((xb - xa) * 0.5);
        const topEdge = 78 + Math.cos(u * 1.4) * 3 - puff * (1 - u * u * 0.7);
        if (y < topEdge) continue;
        if (y < topEdge + 1.8) { frameBuf[y * S + x] = 1; continue; }
        if (y < topEdge + 4.2) { frameBuf[y * S + x] = 2; continue; } // シーツ折り返し光沢
        // 掛け布団のキルト調トーンとやわらかな波紋光沢
        const fold = Math.sin((x - 78) * 0.16 + waveOffset * 0.25 + (y - 80) * 0.06);
        const breeze = ((x + y * 0.6) - (-10 + (f / 48) * 165));
        let dk = 0.24 + (y - 80) / 38 * 0.22 + Math.max(0, Math.abs(u) - 0.65) * 0.34;
        if (fold > 0.72) dk += 0.16;
        else if (fold < -0.78 && y < 104) dk = Math.max(0.02, dk - 0.18);
        if (breeze >= 0 && breeze <= 8 && y > topEdge + 11) dk = Math.max(0.0, dk - 0.22);
        // 折り返しライン
        if (Math.abs(y - (topEdge + 10)) < 1.1) dk = 0.92;
        frameBuf[y * S + x] = tone(clamp(dk, 0.0, 0.95), x, y);
      }
    }

    // 前面のフットボードを重ねる
    for (let i = 0; i < N; i++) if (frontFoot[i]) frameBuf[i] = frontFoot[i];

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_single_bed_mono;
},
function(){
const furn_dining_table_mono = (() => {
  // ダイニングテーブル 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const staticBuf = new Uint8Array(N);
  const topMask = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const raw = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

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

  function drawLeg(buf, x0, y0, x1, y1, wTop, wBot, darkBase) {
    const h = y1 - y0;
    for (let k = 0; k <= h; k++) {
      const t = k / h;
      const cx = x0 + (x1 - x0) * t;
      const hw = (wTop + (wBot - wTop) * t) * 0.5;
      const y = y0 + k;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) >= hw - 0.6 || k === h) setPx(buf, cx + dx, y, 1);
        else {
          const lit = dx < -hw * 0.15 ? darkBase - 0.2 : darkBase + 0.18;
          setPx(buf, cx + dx, y, tone(clamp(lit + (k < 8 ? 0.18 : 0), 0.12, 0.9), Math.round(cx + dx), y));
        }
      }
    }
  }

  function buildStatic() {
    // 後ろ脚2本（幕板の下で少し暗め）
    drawLeg(raw, 40, 96, 38, 127, 8, 6.5, 0.58);
    drawLeg(raw, 116, 96, 118, 127, 8, 6.5, 0.64);
    // 幕板（テーブル下の木フレーム）
    for (let y = 96; y <= 107; y++) {
      for (let x = 26; x <= 130; x++) {
        if (y === 107 || x === 26 || x === 130) setPx(raw, x, y, 1);
        else setPx(raw, x, y, tone(0.58 + (x > 96 ? 0.14 : 0), x, y));
      }
    }
    // 手前脚2本
    drawLeg(raw, 26, 99, 25, 138, 9.5, 7.5, 0.42);
    drawLeg(raw, 130, 99, 131, 138, 9.5, 7.5, 0.52);

    // 広い四角い木製テーブル天板（パース台形）
    for (let y = 58; y <= 92; y++) {
      const t = (y - 58) / 34;
      const xa = Math.round(31 - t * 17);
      const xb = Math.round(125 + t * 17);
      for (let x = xa; x <= xb; x++) {
        if (y === 58 || y === 92 || x === xa || x === xb) setPx(raw, x, y, 1);
        else if (y === 59 || y === 91) setPx(raw, x, y, 2);
        else {
          topMask[y * S + x] = 1;
          const grain = Math.sin(y * 0.58 + Math.sin(x * 0.05) * 1.9);
          let dk = 0.09 + t * 0.08;
          if (grain > 0.72) dk += 0.30;
          // 花瓶の落とす小さな影
          const sh = Math.hypot((x - 81) / 11, (y - 77) / 4.5);
          if (sh < 1.0) dk += 0.34;
          setPx(raw, x, y, tone(clamp(dk, 0, 0.78), x, y));
        }
      }
    }
    // 天板の手前厚縁
    for (let y = 93; y <= 99; y++) {
      for (let x = 14; x <= 142; x++) {
        if (y === 99 || x === 14 || x === 142) setPx(raw, x, y, 1);
        else if (y === 93) setPx(raw, x, y, 2);
        else setPx(raw, x, y, tone(0.42 + (x > 102 ? 0.16 : 0), x, y));
      }
    }

    // 小さな陶器の花瓶
    tmp.fill(0);
    for (let y = 55; y <= 78; y++) {
      const t = (y - 55) / 23;
      const half = t < 0.25 ? 4.2 - t * 2 : 3.7 + Math.sin((t - 0.18) * 3.1) * 5.2;
      for (let x = Math.floor(78 - half); x <= Math.ceil(78 + half); x++) {
        const u = (x - 78) / (half || 1);
        let dk = 0.12 + Math.max(0, u + 0.15) * 0.44;
        if (u < -0.25 && u > -0.65 && t > 0.2) dk = 0.0;
        if (y === 55 || y === 56) dk = 0.05;
        setPx(tmp, x, y, tone(clamp(dk, 0, 0.78), x, y));
      }
    }
    applyOutline(tmp, raw, 1.9, 1);

    applyOutline(raw, staticBuf, 2.6, 1);
  }

  buildStatic();

  function drawFlower(buf, sway) {
    tmp.fill(0);
    const topX = 78 + sway;
    const topY = 30;
    // 茎
    for (let k = 0; k <= 26; k++) {
      const t = k / 26;
      const sx = 78 + sway * t * t;
      const sy = 56 - k;
      setPx(tmp, sx, sy, 2);
      setPx(tmp, sx - 1, sy, 1); setPx(tmp, sx + 1, sy, 1);
    }
    // 小さな双葉
    for (const side of [-1, 1]) {
      const lx0 = 78 + sway * 0.25;
      const ly0 = 47;
      for (let s = 0; s <= 9; s++) {
        const t = s / 9;
        const cx = lx0 + side * s * 0.95;
        const cy = ly0 - Math.sin(t * Math.PI * 0.8) * 4;
        const r = Math.sin(t * Math.PI) * 2.4;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          setPx(tmp, cx, cy + dy, side > 0 ? tone(0.45, cx, cy + dy) : 2);
        }
      }
    }
    // 8枚のふっくら白い花びら（くっきり切り込み）
    for (let p = 0; p < 8; p++) {
      const ang = (p / 8) * Math.PI * 2 + sway * 0.04;
      const px = topX + Math.cos(ang) * 9.5;
      const py = topY + Math.sin(ang) * 8.8;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= 15) {
            const dk = (d2 > 10.5) ? 1.0 : (dy > 2 || dx > 2) ? 0.14 : 0.0;
            setPx(tmp, px + dx, py + dy, tone(dk, px + dx, py + dy));
          }
        }
      }
    }
    // 花の丸い花芯（網点陰影）
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 30) {
          setPx(tmp, topX + dx, topY + dy, d2 > 20 ? 1 : tone(0.54 + (dx + dy) * 0.03, topX + dx, topY + dy));
        }
      }
    }
    applyOutline(tmp, buf, 1.9, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(staticBuf);

    // テーブル天板の光沢ツヤ移動
    const sheen = -16 + (f / 48) * 190;
    for (let y = 60; y <= 90; y++) {
      const row = y * S;
      for (let x = 16; x <= 140; x++) {
        const i = row + x;
        if (!topMask[i]) continue;
        if (Math.hypot((x - 78) / 9, (y - 74) / 7) < 1.1) continue;
        const d = (x + (y - 60) * 1.2) - sheen;
        if (d >= 0 && d <= 9) frameBuf[i] = 2;
      }
    }

    // そよ風に小さく揺れる一輪の花
    drawFlower(frameBuf, Math.sin(ph) * 4.2);

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_dining_table_mono;
},
function(){
const furn_side_chest_mono = (() => {
  // サイドチェスト 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const staticBuf = new Uint8Array(N);
  const topMask = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const raw = new Uint8Array(N);
  const tmp = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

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

  function drawDrawer(buf, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x === x0 || x === x1 || y === y0 || y === y1) setPx(buf, x, y, 1);
        else if (y === y0 + 1) setPx(buf, x, y, 2);
        else if (y === y1 - 1) setPx(buf, x, y, 1);
        else {
          const grain = Math.sin(y * 0.68 + Math.sin(x * 0.08) * 1.4) > 0.72;
          let dk = 0.28 + (y - y0) / (y1 - y0) * 0.16;
          if (grain) dk += 0.26;
          if (x > x1 - 5) dk += 0.14;
          setPx(buf, x, y, tone(clamp(dk, 0.08, 0.85), x, y));
        }
      }
    }
    const cx = Math.round((x0 + x1) * 0.5), cy = Math.round((y0 + y1) * 0.5);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 10) setPx(buf, cx + dx, cy + dy, d2 > 4.2 ? 1 : 2);
    }
  }

  function buildStatic() {
    // 短い木製の脚 4本
    for (const [fx0, fx1] of [[34, 46], [110, 122]]) {
      for (let y = 127; y <= 139; y++) {
        const taper = (y - 127) * 0.2;
        const a = Math.round(fx0 + taper), b = Math.round(fx1 - taper);
        for (let x = a; x <= b; x++) {
          setPx(raw, x, y, (x === a || x === b || y === 139) ? 1 : tone(x < a + 4 ? 0.35 : 0.68, x, y));
        }
      }
    }

    // チェスト本体
    for (let y = 63; y <= 128; y++) {
      for (let x = 32; x <= 124; x++) {
        if (x === 32 || x === 124 || y === 128) setPx(raw, x, y, 1);
        else setPx(raw, x, y, tone(x > 116 ? 0.64 : 0.44, x, y));
      }
    }
    // 3段の引き出し
    drawDrawer(raw, 37, 68, 119, 85);
    drawDrawer(raw, 37, 88, 119, 105);
    drawDrawer(raw, 37, 108, 119, 124);

    // オーバーハングした天板（木目）
    for (let y = 47; y <= 60; y++) {
      const t = (y - 47) / 13;
      const xa = Math.round(35 - t * 8);
      const xb = Math.round(121 + t * 8);
      for (let x = xa; x <= xb; x++) {
        if (y === 47 || y === 60 || x === xa || x === xb) setPx(raw, x, y, 1);
        else if (y === 48 || y === 59) setPx(raw, x, y, 2);
        else {
          topMask[y * S + x] = 1;
          const grain = Math.sin(y * 0.72 + Math.sin(x * 0.06) * 1.6) > 0.74;
          let dk = 0.08 + t * 0.08 + (grain ? 0.28 : 0);
          if (Math.hypot((x - 78) / 16, (y - 54) / 4) < 1.0) dk += 0.22;
          setPx(raw, x, y, tone(clamp(dk, 0, 0.76), x, y));
        }
      }
    }
    // 天板の前面厚み
    for (let y = 61; y <= 66; y++) {
      for (let x = 27; x <= 129; x++) {
        if (y === 66 || x === 27 || x === 129) setPx(raw, x, y, 1);
        else if (y === 61) setPx(raw, x, y, 2);
        else setPx(raw, x, y, tone(0.42 + (x > 98 ? 0.16 : 0), x, y));
      }
    }

    applyOutline(raw, staticBuf, 2.6, 1);
  }

  buildStatic();

  function drawClock(buf, tilt, handAng, ringing) {
    tmp.fill(0);
    const cx = 78 + tilt * 2.2;
    const cy = 36 - Math.abs(tilt) * 1.2;

    // 脚2本
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 7; k++) {
        setPx(tmp, cx + side * (7 + k * 0.55), cy + 12 + k * 0.7, 1);
        setPx(tmp, cx + side * (8 + k * 0.55), cy + 12 + k * 0.7, 1);
      }
    }
    // 左右のツインベル（丸い鐘）
    for (const side of [-1, 1]) {
      const bx = cx + side * 12;
      const by = cy - 13;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (dx * dx / 49 + dy * dy / 36 <= 1 && dy <= 1) {
            setPx(tmp, bx + dx, by + dy, (dx * dx / 49 + dy * dy / 36 > 0.65 || dy === 1) ? 1 : (side < 0 && dy < -1 ? 2 : tone(0.28, bx + dx, by + dy)));
          }
        }
      }
    }
    // 上のハンマー
    for (let k = 0; k <= 5; k++) setPx(tmp, cx, cy - 14 - k, 1);
    for (let dx = -3; dx <= 3; dx++) setPx(tmp, cx + dx, cy - 19, 1);

    // 白い丸時計本体
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 225) {
          if (d2 > 165) setPx(tmp, cx + dx, cy + dy, dx < -5 && dy < -5 ? 2 : 1);
          else if (d2 > 140) setPx(tmp, cx + dx, cy + dy, 1);
          else setPx(tmp, cx + dx, cy + dy, 2);
        }
      }
    }
    // 文字盤の目盛り 12/3/6/9
    for (let t = 0; t < 4; t++) {
      const a = t * Math.PI * 0.5;
      setPx(tmp, cx + Math.cos(a) * 9.5, cy + Math.sin(a) * 9.5, 1);
      setPx(tmp, cx + Math.cos(a) * 10.5, cy + Math.sin(a) * 10.5, 1);
    }
    // 時針・分針
    for (let k = 0; k <= 6; k++) setPx(tmp, cx + k * 0.7, cy - k * 0.55, 1);
    for (let k = 0; k <= 8; k++) setPx(tmp, cx + Math.cos(handAng) * k, cy + Math.sin(handAng) * k, 1);
    setPx(tmp, cx, cy, 1);

    applyOutline(tmp, buf, 1.9, 1);

    // ベルが揺れるときの振動アーク
    if (ringing) {
      for (const side of [-1, 1]) {
        for (let k = -4; k <= 4; k++) {
          setPx(buf, cx + side * (22 + Math.abs(k) * 0.25), cy - 13 + k, 1);
          setPx(buf, cx + side * (25 + Math.abs(k) * 0.15), cy - 13 + k, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    frameBuf.set(staticBuf);

    // 木肌に温かく走る光沢
    const sweep = -10 + (f / 48) * 176;
    for (let y = 49; y <= 58; y++) {
      const row = y * S;
      for (let x = 28; x <= 128; x++) {
        const i = row + x;
        if (!topMask[i]) continue;
        if (Math.abs((x + (y - 49)) - sweep) < 6) frameBuf[i] = 2;
      }
    }

    // 軽く揺れる白い目覚まし時計
    const ringing = f >= 18 && f < 30;
    const tilt = ringing ? Math.sin(f * 2.1) * 1.15 : Math.sin(ph) * 0.45;
    drawClock(frameBuf, tilt, -Math.PI * 0.5 + ph, ringing);

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_side_chest_mono;
},
function(){
const furn_wooden_wardrobe_mono = (() => {
  // 木のクローゼット 12fps・48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const staticBuf = new Uint8Array(N);
  const doorMask = new Uint8Array(N);
  const frameBuf = new Uint8Array(N);
  const raw = new Uint8Array(N);

  const bayer = (x, y) => BM[((y & 3) << 2) | (x & 3)] / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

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

  function buildDoorPanel(x0, y0, x1, y1, isRight) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const isOuter = x === x0 || x === x1 || y === y0 || y === y1;
        if (isOuter) { setPx(raw, x, y, 1); continue; }
        const inInner = x >= x0 + 6 && x <= x1 - 6 && y >= y0 + 7 && y <= y1 - 7;
        const innerEdge = inInner && (x === x0 + 6 || x === x1 - 6 || y === y0 + 7 || y === y1 - 7);
        const innerHi = inInner && (x === x0 + 7 || y === y0 + 8);
        if (innerEdge) { setPx(raw, x, y, 1); continue; }
        if (innerHi) { setPx(raw, x, y, 2); continue; }
        doorMask[y * S + x] = 1;
        // 木目の縦筋と立体陰影
        const grain = Math.sin(x * 0.65 + Math.sin(y * 0.065) * 1.9);
        let dk = (inInner ? 0.24 : 0.40) + (isRight ? 0.09 : 0.0);
        if (grain > 0.72) dk += 0.26;
        else if (grain < -0.78) dk -= 0.10;
        if (y > y1 - 12 && inInner) dk += 0.10;
        setPx(raw, x, y, tone(clamp(dk, 0.06, 0.85), x, y));
      }
    }
  }

  function buildStatic() {
    // 冠モールディング（上部の段付き天蓋）
    for (let y = 16; y <= 30; y++) {
      const step = y < 22 ? 0 : y < 26 ? 2 : 4;
      const xa = 27 + step, xb = 129 - step;
      for (let x = xa; x <= xb; x++) {
        if (y === 16 || y === 30 || x === xa || x === xb) setPx(raw, x, y, 1);
        else if (y === 17 || y === 18 || y === 23) setPx(raw, x, y, 2);
        else setPx(raw, x, y, tone(y >= 26 ? 0.76 : 0.34 + (x > 102 ? 0.16 : 0), x, y));
      }
    }

    // タンス本体外枠（右にわずかな側面厚み）
    for (let y = 30; y <= 128; y++) {
      for (let x = 32; x <= 124; x++) {
        if (x === 32 || x === 124) setPx(raw, x, y, 1);
        else if (x >= 117) {
          // 濃い側面
          setPx(raw, x, y, tone(0.68 + (x === 117 ? 0.25 : 0), x, y));
        } else {
          setPx(raw, x, y, tone(0.46, x, y));
        }
      }
    }

    // 観音開きの両扉パネル
    buildDoorPanel(36, 34, 74, 121, false);
    buildDoorPanel(77, 34, 114, 121, true);
    // 扉中央の引き締め溝
    for (let y = 34; y <= 122; y++) { setPx(raw, 75, y, 1); setPx(raw, 76, y, 1); }

    // 丸い真鍮の取っ手 2つ（明るい白ハイライト＋黒枠）
    for (const kx of [69, 82]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 <= 17) {
            setPx(raw, kx + dx, 78 + dy, d2 > 7.5 ? 1 : (dx <= 0 && dy <= 0 ? 2 : tone(0.32, kx + dx, 78 + dy)));
          }
        }
      }
    }

    // 下部の台座と飾りアーチ脚
    for (let y = 124; y <= 139; y++) {
      const xa = y < 129 ? 30 : 32;
      const xb = y < 129 ? 126 : 124;
      for (let x = xa; x <= xb; x++) {
        // 中央下を軽くアーチ状に抜き脚感を出す
        if (y >= 134 && x >= 50 && x <= 106) {
          const arch = Math.sin(((x - 50) / 56) * Math.PI) * 5.2;
          if (y > 139 - arch) continue;
        }
        if (y === 124 || y === 139 || x === xa || x === xb) setPx(raw, x, y, 1);
        else if (y === 125) setPx(raw, x, y, 2);
        else setPx(raw, x, y, tone(y > 132 ? 0.72 : 0.48 + (x > 98 ? 0.16 : 0), x, y));
      }
    }

    applyOutline(raw, staticBuf, 2.6, 1);
  }

  buildStatic();

  function sparkle(buf, cx, cy, r) {
    if (r < 1) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, x0 + i, y0 - 1, 1); setPx(buf, x0 + i, y0 + 1, 1);
      setPx(buf, x0 - 1, y0 + i, 1); setPx(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { setPx(buf, x0 + i, y0, 2); setPx(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    frameBuf.set(staticBuf);

    // 扉の木肌をゆっくり滑り落ちる斜め光沢
    const sweep = -12 + (f / 48) * 165;
    for (let y = 36; y <= 119; y++) {
      const row = y * S;
      for (let x = 38; x <= 112; x++) {
        const i = row + x;
        if (!doorMask[i]) continue;
        const d = (x * 0.55 + y) - sweep;
        if (d >= 0 && d <= 9) frameBuf[i] = 2;
        else if (d >= 11 && d <= 14 && ((x + y) & 1) === 0) frameBuf[i] = 2;
      }
    }

    // 真鍮の丸取っ手が小さくきらめく
    const sp1 = f >= 8 && f < 20 ? Math.round(Math.sin(((f - 8) / 12) * Math.PI) * 5) : 0;
    const sp2 = f >= 28 && f < 40 ? Math.round(Math.sin(((f - 28) / 12) * Math.PI) * 5) : 0;
    if (sp1 >= 2) sparkle(frameBuf, 68, 76, sp1);
    if (sp2 >= 2) sparkle(frameBuf, 83, 76, sp2);

    for (let i = 0; i < N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wooden_wardrobe_mono;
}
]);
