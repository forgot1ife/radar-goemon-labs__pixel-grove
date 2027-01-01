window.pixelBatch("8891-hi",[
function(){
const ui_wifi_signal_hi = (() => {
  // Wi-Fi電波 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = c32("#181a30");
  const INK_B = c32("#1c3261");
  const IDLE = [c32("#1f3052"), c32("#2c4673"), c32("#3d6194"), c32("#5a82b5")];
  const GLOW = [
    c32("#123173"), c32("#194ea8"), c32("#2674de"), c32("#45a3ff"),
    c32("#80ccff"), c32("#c7ecff"), c32("#f7fdff")
  ];
  const WHITE = c32("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.34), 0, n);
    return ramp[k];
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  const cx = 82;
  const cy = 128;

  // 丸角の扇形バー距離
  function arcDist(px, py, rad, maxA) {
    const dx = px - cx;
    const dy = py - cy;
    const ang = Math.atan2(dy, dx) + Math.PI * 0.5;
    if (Math.abs(ang) <= maxA) return Math.abs(Math.hypot(dx, dy) - rad);
    const ea = -Math.PI * 0.5 + (ang < 0 ? -maxA : maxA);
    return Math.hypot(px - (cx + Math.cos(ea) * rad), py - (cy + Math.sin(ea) * rad));
  }

  const bands = [
    { r: 36.5, half: 8.2, maxA: 0.78 },
    { r: 63.5, half: 8.5, maxA: 0.80 },
    { r: 90.5, half: 8.8, maxA: 0.81 }
  ];

  // 各バーの画素と相対法線を事前計算して毎フレーム高速化
  const bandPts = bands.map((b) => {
    const idx = [];
    const relY = [];
    const relX = [];
    const side = [];
    for (let y = 16; y <= 134; y++) {
      for (let x = 14; x <= 150; x++) {
        const d = arcDist(x, y, b.r, b.maxA);
        if (d <= b.half) {
          const rad = Math.hypot(x - cx, y - cy);
          idx.push(y * SIZE + x);
          relY.push(-((rad - b.r) / b.half)); // -1=上外縁 +1=下内縁
          relX.push((x - cx) / b.r);
          side.push(d > b.half - 1.8 && y > cy - b.r ? 1 : 0);
        }
      }
    }
    return {
      r: b.r, half: b.half, maxA: b.maxA,
      idx: Int32Array.from(idx),
      relY: Float32Array.from(relY),
      relX: Float32Array.from(relX),
      side: Uint8Array.from(side)
    };
  });

  // 立体厚み影の座標を事前収集
  const depthPts = bands.map((b) => {
    const idx = [];
    for (let y = 20; y <= 138; y++) {
      for (let x = 14; x <= 150; x++) {
        if (arcDist(x, y - 5, b.r, b.maxA) <= b.half) idx.push(y * SIZE + x);
      }
    }
    return Int32Array.from(idx);
  });

  // 外周輪郭を事前計算
  for (let bi = 0; bi < bandPts.length; bi++) {
    const bp = bandPts[bi];
    for (let n = 0; n < bp.idx.length; n++) occ[bp.idx[n]] = 1;
    const dp = depthPts[bi];
    for (let n = 0; n < dp.length; n++) occ[dp[n]] = 1;
  }
  const dotR = 13.0;
  for (let y = 112; y <= 148; y++) {
    for (let x = 66; x <= 98; x++) {
      if (Math.hypot(x - cx, y - cy) <= dotR || Math.hypot(x - cx, y - (cy + 5)) <= dotR) {
        occ[y * SIZE + x] = 1;
      }
    }
  }
  const outIdx = [];
  const outCol = [];
  for (let y = 12; y <= 152; y++) {
    for (let x = 12; x <= 152; x++) {
      const i = y * SIZE + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
        outIdx.push(i);
        outCol.push(y < 100 && x < 110 ? INK_B : INK_D);
      }
    }
  }
  const outlineIndices = Int32Array.from(outIdx);
  const outlineColors = Uint32Array.from(outCol);

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const wavePos = (f / PERIOD) * 5.2;
    const levelAt = (offset) => {
      const dist = wavePos - offset;
      if (dist >= 0 && dist < 1.25) return Math.sin((dist / 1.25) * Math.PI);
      if (wavePos >= 2.8 && wavePos < 4.3 && offset <= wavePos - 2.2) {
        return 0.56 + 0.34 * Math.sin(((wavePos - 2.8) / 1.5) * Math.PI);
      }
      if (wavePos >= 4.0) return Math.max(0.06, 0.5 * (1 - (wavePos - 4.0) / 1.2));
      if (dist >= 1.0 && wavePos < 3.6) return 0.52;
      return 0.08;
    };

    const lvDot = Math.max(0.32, levelAt(0));
    const lvs = [levelAt(0.85), levelAt(1.70), levelAt(2.55)];

    // 1. 立体厚み側面
    for (let bi = 0; bi < 3; bi++) {
      const col = lvs[bi] > 0.45 ? GLOW[0] : IDLE[0];
      const dp = depthPts[bi];
      for (let n = 0; n < dp.length; n++) buf[dp[n]] = col;
    }
    for (let y = 114; y <= 146; y++) {
      for (let x = 67; x <= 97; x++) {
        if (Math.hypot(x - cx, y - (cy + 5)) <= dotR) {
          buf[y * SIZE + x] = lvDot > 0.45 ? GLOW[0] : IDLE[0];
        }
      }
    }

    // 2. 三段の艶やかな扇形電波バー
    for (let bi = 0; bi < 3; bi++) {
      const lv = lvs[bi];
      const bp = bandPts[bi];
      const isLit = lv > 0.16;
      const ramp = isLit ? GLOW : IDLE;
      for (let n = 0; n < bp.idx.length; n++) {
        const i = bp.idx[n];
        const px = i % SIZE;
        const py = (i / SIZE) | 0;
        const ry = bp.relY[n];
        const rx = bp.relX[n];
        if (bp.side[n] && lv < 0.72) {
          buf[i] = ramp[0];
          continue;
        }
        let v = 0.44 - ry * 0.36 - rx * 0.14 + lv * 0.38;
        // 艶やかな上縁ハイライト帯
        if (ry < -0.18 && ry > -0.68 && rx < 0.25) v += 0.16;
        // 点灯ピーク時の白い光沢
        if (lv > 0.78 && ry < -0.05) v = 1.0;
        buf[i] = pick(ramp, clamp(v, 0.04, 1.0), px, py);
      }
    }

    // 3. 下部の宝石のような球状発信点
    for (let y = 113; y <= 143; y++) {
      for (let x = 67; x <= 97; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > dotR) continue;
        const u = dx / dotR;
        const v = dy / dotR;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const hl = Math.hypot(u + 0.32, v + 0.36);
        if (hl < 0.24) buf[y * SIZE + x] = WHITE;
        else {
          const lv = 0.26 + 0.56 * clamp(-0.42 * u - 0.50 * v + 0.72 * z, 0, 1) + lvDot * 0.22;
          buf[y * SIZE + x] = pick(GLOW, clamp(lv, 0.06, 0.99), x, y);
        }
      }
    }

    // 4. アウトライン
    for (let n = 0; n < outlineIndices.length; n++) {
      buf[outlineIndices[n]] = outlineColors[n];
    }

    // 5. 最大電波の瞬間にきらめく星アクセント
    if (lvs[2] > 0.70) {
      const r = Math.round(((lvs[2] - 0.70) / 0.30) * 6.5) + 1;
      const sx = 132, sy = 33;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.58 ? GLOW[4] : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c);
        put(sx, sy - k, c); put(sx, sy + k, c);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_wifi_signal_hi;
},
function(){
const ui_battery_low_hi = (() => {
  // 電池残量低下 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = hex("#1f1629");
  const STEEL = [
    hex("#2d364d"), hex("#4c5978"), hex("#7384a6"),
    hex("#a1b2cf"), hex("#cfdbf0"), hex("#f2f7ff")
  ];
  const DARK = [hex("#131521"), hex("#1d2033"), hex("#2b2f47"), hex("#3c4361")];
  const RED = [
    hex("#4d0a1a"), hex("#871627"), hex("#c72631"),
    hex("#f04d4b"), hex("#ff8a7d"), hex("#ffd1c9"), hex("#fff2ee")
  ];
  const WHITE = hex("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.34), 0, n);
    return ramp[k];
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const ph = (f / PERIOD) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const nudge = pulse > 0.86 && (f % 2 === 0) ? 2 : 0;

    const x0 = 16 + nudge;
    const y0 = 47;
    const x1 = 132 + nudge;
    const y1 = 117;

    // 1. 右端のプラス極キャップ（ヘアライン金属＆縦リブ）
    for (let y = 66; y <= 98; y++) {
      for (let x = x1 - 2; x <= x1 + 15; x++) {
        if (!inRR(x, y, x1 - 4, 66, x1 + 14, 98, 6.5)) continue;
        const ty = (y - 66) / 32;
        const rib = (x > x1 + 2 && x < x1 + 11 && (x % 3 === 0)) ? -0.10 : 0;
        let sv = 0.86 - ty * 0.72 + rib;
        if (x >= x1 + 10) sv -= 0.24;
        put(x, y, pick(STEEL, clamp(sv, 0.04, 0.98), x, y));
      }
    }

    // 2. 下の立体厚みリム
    for (let y = y1 - 6; y <= y1 + 5; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inRR(x, y - 4, x0, y0, x1, y1, 10.5)) {
          put(x, y, STEEL[x < 40 ? 1 : 0]);
        }
      }
    }

    // 3. 丸角ブラッシュドスチール枠＆スモークガラス内部
    for (let y = y0; y <= y1; y++) {
      const ty = (y - y0) / (y1 - y0);
      const brush = ((y & 1) === 0) ? 0.03 : -0.02;
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, 10.5)) continue;
        const inner = inRR(x, y, x0 + 8.5, y0 + 8.5, x1 - 8.5, y1 - 8.5, 4.5);
        if (!inner) {
          let sv = 0.68 - ty * 0.56 + brush;
          if (y <= y0 + 4) sv = x < 98 ? 0.96 : 0.82;
          else if (y >= y1 - 5) sv = x < 42 ? 0.30 : 0.14;
          else if (x <= x0 + 5) sv = 0.68 - ty * 0.26;
          else if (x >= x1 - 5) sv = 0.48 - ty * 0.34;
          // 赤い残量バーの照り返しを左端内壁にうっすら映す
          if (pulse > 0.35 && x >= x0 + 4 && x <= x0 + 8 && y >= y0 + 14 && y <= y1 - 14) {
            put(x, y, pick(RED, clamp(0.45 + pulse * 0.30, 0.2, 0.88), x, y));
            continue;
          }
          put(x, y, pick(STEEL, clamp(sv, 0.04, 0.99), x, y));
        } else {
          // 暗い空チャンバー（空きスロット3本分の凹み表現）
          let dv = 0.24 + ty * 0.42;
          if (y < y0 + 14) dv -= 0.18;
          for (const sx of [55, 79, 103]) {
            const bx = sx + nudge;
            if (x >= bx && x <= bx + 18 && y >= y0 + 15 && y <= y1 - 15) {
              dv = (x === bx || x === bx + 18 || y < y0 + 21) ? 0.08 : 0.30;
            }
          }
          // ガラスカバーの斜め光沢筋
          const diag = (x - x0) + (y - y0) * 1.4;
          if (diag > 96 && diag < 110 && y > y0 + 11 && y < y1 - 11) {
            dv += 0.24;
          }
          // 左端の赤い残量から漏れる赤いアンビエント光
          const dRed = x - (x0 + 32);
          if (pulse > 0.4 && dRed >= 0 && dRed < 24 && y > y0 + 13 && y < y1 - 13) {
            const glow = (1 - dRed / 24) * (pulse - 0.35) * 0.9;
            if (glow > 0.18) {
              put(x, y, pick(RED, clamp(glow * 0.65, 0.04, 0.45), x, y));
              continue;
            }
          }
          put(x, y, pick(DARK, clamp(dv, 0.03, 0.95), x, y));
        }
      }
    }

    // 4. 左端にだけ残った赤い残量バー（1本分・脈動発光）
    const bx0 = x0 + 13;
    const bx1 = x0 + 32;
    const by0 = y0 + 14;
    const by1 = y1 - 14;
    for (let y = by0; y <= by1; y++) {
      const ty = (y - by0) / (by1 - by0);
      for (let x = bx0; x <= bx1; x++) {
        if (!inRR(x, y, bx0, by0, bx1, by1, 3.0)) continue;
        const tx = (x - bx0) / (bx1 - bx0);
        let rv = 0.24 + pulse * 0.56 - ty * 0.22 - (tx > 0.78 ? 0.18 : 0);
        if (y <= by0 + 4) rv += 0.24;
        if (y >= by1 - 4) rv -= 0.22;
        if (x <= bx0 + 3) rv += 0.14;
        // 内部コアのツヤ筋
        if (pulse > 0.45 && x >= bx0 + 4 && x <= bx0 + 7 && y >= by0 + 5 && y <= by0 + 22) {
          rv = clamp(rv + 0.32, 0, 1.0);
        }
        put(x, y, pick(RED, clamp(rv, 0.04, 1.0), x, y));
      }
    }

    // 5. 全体のアウトライン
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = INK_D;
        }
      }
    }

    // 6. 警告脈動ピーク時に左上に光る小さな注意きらめき
    if (pulse > 0.68) {
      const r = Math.round(((pulse - 0.68) / 0.32) * 5.8) + 1;
      const sx = 35 + nudge;
      const sy = 31;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.5 ? RED[4] : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c);
        put(sx, sy - k, c); put(sx, sy + k, c);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_battery_low_hi;
},
function(){
const ui_battery_full_hi = (() => {
  // 満充電バッテリー 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = c32("#18212e");
  const STEEL = [
    c32("#2d364d"), c32("#4c5978"), c32("#7384a6"),
    c32("#a1b2cf"), c32("#cfdbf0"), c32("#f2f7ff")
  ];
  const DARK = c32("#141f24");
  const GREEN = [
    c32("#114729"), c32("#197338"), c32("#2ba84a"),
    c32("#4cd45c"), c32("#8ff080"), c32("#cfffba"), c32("#f7fff2")
  ];
  const WHITE = c32("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.34), 0, n);
    return ramp[k];
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const shineX = -16 + (f / PERIOD) * 198;
    const x0 = 16;
    const y0 = 47;
    const x1 = 132;
    const y1 = 117;

    // 1. 右端のプラス極キャップ（縦リブ付き金属）
    for (let y = 66; y <= 98; y++) {
      for (let x = x1 - 2; x <= x1 + 15; x++) {
        if (!inRR(x, y, x1 - 4, 66, x1 + 14, 98, 6.5)) continue;
        const ty = (y - 66) / 32;
        const rib = (x > x1 + 2 && x < x1 + 11 && (x % 3 === 0)) ? -0.10 : 0;
        let sv = 0.86 - ty * 0.72 + rib;
        if (x >= x1 + 10) sv -= 0.24;
        put(x, y, pick(STEEL, clamp(sv, 0.04, 0.98), x, y));
      }
    }

    // 2. 下の立体厚みリム
    for (let y = y1 - 6; y <= y1 + 5; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inRR(x, y - 4, x0, y0, x1, y1, 10.5)) {
          put(x, y, STEEL[x < 40 ? 1 : 0]);
        }
      }
    }

    // 3. 丸角ブラッシュドスチール枠
    for (let y = y0; y <= y1; y++) {
      const ty = (y - y0) / (y1 - y0);
      const brush = ((y & 1) === 0) ? 0.03 : -0.02;
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, 10.5)) continue;
        const inner = inRR(x, y, x0 + 8.5, y0 + 8.5, x1 - 8.5, y1 - 8.5, 4.5);
        if (!inner) {
          let sv = 0.68 - ty * 0.56 + brush;
          if (y <= y0 + 4) sv = x < 98 ? 0.96 : 0.82;
          else if (y >= y1 - 5) sv = x < 42 ? 0.30 : 0.14;
          else if (x <= x0 + 5) sv = 0.68 - ty * 0.26;
          else if (x >= x1 - 5) sv = 0.48 - ty * 0.34;
          // フレームにも爽やかな光沢が滑る
          const diag = x + (y - y0) * 0.55;
          if (Math.abs(diag - shineX) < 7.0 && y < y1 - 5) sv = 0.99;
          put(x, y, pick(STEEL, clamp(sv, 0.04, 0.99), x, y));
        } else {
          put(x, y, DARK);
        }
      }
    }

    // 4. 満タンに並ぶ鮮やかな緑の4本バー（立体ベベル＋流れる光沢）
    const bars = [29, 53, 77, 101];
    const barW = 19;
    const by0 = y0 + 14;
    const by1 = y1 - 14;
    for (const bx of bars) {
      const bxEnd = bx + barW;
      for (let y = by0; y <= by1; y++) {
        const ty = (y - by0) / (by1 - by0);
        for (let x = bx; x <= bxEnd; x++) {
          if (!inRR(x, y, bx, by0, bxEnd, by1, 3.0)) continue;
          const diag = x + (y - by0) * 0.55;
          const dShine = Math.abs(diag - shineX);

          let gv = 0.72 - ty * 0.52;
          if (y <= by0 + 4) gv += 0.22;
          if (y >= by1 - 4) gv -= 0.18;
          if (x <= bx + 2) gv += 0.14;
          if (x >= bxEnd - 2) gv -= 0.22;

          if (dShine < 5.0) gv = 1.0;
          else if (dShine < 10.5) gv = clamp(gv + 0.30, 0, 0.96);

          put(x, y, pick(GREEN, clamp(gv, 0.04, 1.0), x, y));
        }
      }
    }

    // 5. 全体のアウトライン
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = INK_D;
        }
      }
    }

    // 6. 光沢が右端を抜けるタイミングできらりスター
    if (f >= 22 && f <= 33) {
      const p = Math.sin(((f - 22) / 11) * Math.PI);
      const r = Math.round(p * 7.6);
      const sx = 128, sy = 33;
      if (r >= 1) {
        put(sx, sy, WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k > r * 0.58 ? GREEN[4] : WHITE;
          put(sx - k, sy, c); put(sx + k, sy, c);
          put(sx, sy - k, c); put(sx, sy + k, c);
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_battery_full_hi;
},
function(){
const ui_bell_alert_hi = (() => {
  // お知らせベル 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = pack("#241522");
  const INK_G = pack("#4d2a12");
  const INK_R = pack("#4f1222");
  const GOLD = [
    pack("#592b0b"), pack("#8c4d12"), pack("#bf781c"), pack("#e6a62e"),
    pack("#ffcf4f"), pack("#ffe98c"), pack("#fffce0")
  ];
  const RED = [
    pack("#590b1c"), pack("#8f1627"), pack("#c72632"),
    pack("#eb3f42"), pack("#ff736b"), pack("#ffb8ad"), pack("#ffe9e5")
  ];
  const WHITE = pack("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.36), 0, n);
    return ramp[k];
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const ph = (f / PERIOD) * Math.PI * 2;
    const swing = f < 22 ? Math.sin((f / 22) * Math.PI * 3) * 0.16 * (1 - f / 25) : 0;
    const clapLag = f < 24 ? Math.sin(((f - 2) / 22) * Math.PI * 3) * 0.25 * (1 - f / 27) : 0;

    const pivX = 80;
    const pivY = 28;
    const ca = Math.cos(swing);
    const sa = Math.sin(swing);

    // 1. 揺れる内部の真鍮玉（クラッパー）
    const clapX = pivX - Math.sin(clapLag) * 94.0;
    const clapY = pivY + Math.cos(clapLag) * 94.0 + 3.0;
    const clapR = 12.6;
    for (let y = Math.floor(clapY - clapR - 1); y <= Math.ceil(clapY + clapR + 1); y++) {
      for (let x = Math.floor(clapX - clapR - 1); x <= Math.ceil(clapX + clapR + 1); x++) {
        const dx = x - clapX;
        const dy = y - clapY;
        const d = Math.hypot(dx, dy);
        if (d > clapR) continue;
        const u = dx / clapR;
        const v = dy / clapR;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const gv = 0.22 + 0.56 * clamp(-0.4 * u - 0.48 * v + 0.65 * z, 0, 1);
        put(x, y, pick(GOLD, clamp(gv, 0.04, 0.96), x, y));
      }
    }

    // 2. 黄金のベル本体と上部リング
    for (let y = 14; y <= 140; y++) {
      for (let x = 20; x <= 142; x++) {
        const dx = x - pivX;
        const dy = y - pivY;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;

        let col = 0;

        // 上部の丸い吊りリング
        const ringD = Math.hypot(u, v + 1.0);
        if (ringD <= 10.6 && ringD >= 4.4) {
          const ang = Math.atan2(v + 1.0, u);
          const gv = 0.56 - Math.cos(ang) * 0.24 - Math.sin(ang) * 0.28;
          col = pick(GOLD, clamp(gv, 0.05, 0.98), x, y);
        }

        // ドームから裾へ美しく広がるベル形状
        if (!col && v >= 3.5 && v <= 90.0) {
          let hw;
          if (v < 43) {
            const t = (v - 3.5) / 39.5;
            hw = 13.0 + Math.sin(t * Math.PI * 0.5) * 24.0;
          } else if (v < 73) {
            const t = (v - 43) / 30;
            hw = 37.0 + Math.pow(t, 1.35) * 16.5;
          } else {
            const t = (v - 73) / 17.0;
            hw = 53.5 - Math.pow(t, 1.8) * 3.5;
          }

          if (Math.abs(u) <= hw) {
            const un = u / Math.max(1, hw);
            if (v >= 81.5) {
              // 下口内側の深いブロンズ陰影
              const gv = Math.abs(un) < 0.72 ? 0.08 : 0.24 - Math.abs(un) * 0.1;
              col = pick(GOLD, clamp(gv, 0.03, 0.4), x, y);
            } else if (v >= 72.5) {
              // 厚く巻いた光る下リム
              const rimT = (v - 72.5) / 9.0;
              let gv = 0.62 - un * 0.38 - Math.abs(rimT - 0.38) * 0.46;
              if (un > -0.5 && un < -0.15 && rimT < 0.55) gv += 0.24;
              col = pick(GOLD, clamp(gv, 0.06, 0.99), x, y);
            } else {
              // ベル胴体の滑らかな金属曲面＋反射縦帯
              const nz = Math.sqrt(Math.max(0, 1 - un * un));
              let gv = 0.32 - un * 0.36 + nz * 0.32;
              if (v < 16 && un < 0.25) gv += 0.18;
              // 窓の映り込み風の白い縦ハイライト帯
              if (un > -0.46 && un < -0.22 && v > 14 && v < 66) {
                gv = un > -0.40 && un < -0.28 ? 1.0 : 0.88;
              }
              // 細かな装飾段差ライン
              if (v > 69.5 && v < 72.5) gv -= 0.26;
              if (v > 18 && v < 20.5) gv -= 0.12;
              col = pick(GOLD, clamp(gv, 0.04, 1.0), x, y);
            }
          }
        }

        if (col) put(x, y, col);
      }
    }

    // 3. 選択的アウトライン（上・明るい面は濃茶金、下は暗紫黒）
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = y < 92 && x < 102 ? INK_G : INK_D;
        }
      }
    }

    // 4. チリンと鳴る音の弧線アクセント（左右2重弧）
    const chime = f < 18 ? Math.sin((f / 18) * Math.PI) : 0;
    if (chime > 0.30) {
      for (let k = -11; k <= 11; k++) {
        const curve = Math.round(k * k * 0.065);
        put(23 - curve, 86 + k, Math.abs(k) > 7 ? GOLD[4] : GOLD[6]);
        put(22 - curve, 86 + k, GOLD[5]);
        put(137 + curve, 82 + k, Math.abs(k) > 7 ? GOLD[3] : GOLD[5]);
        put(138 + curve, 82 + k, GOLD[4]);
      }
      if (chime > 0.62) {
        for (let k = -6; k <= 6; k++) {
          const curve = Math.round(k * k * 0.1);
          put(14 - curve, 86 + k, GOLD[5]);
          put(146 + curve, 82 + k, GOLD[4]);
        }
      }
    }

    // 5. 右上の鮮やかな赤いお知らせドット（艶やかな球体・脈動）
    const dotPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const bx = 117;
    const by = 45;
    const br = 18.0 + dotPulse * 2.8;
    for (let y = Math.floor(by - br - 4); y <= Math.ceil(by + br + 4); y++) {
      for (let x = Math.floor(bx - br - 4); x <= Math.ceil(bx + br + 4); x++) {
        if (x < 6 || y < 6 || x > SIZE - 7 || y > SIZE - 7) continue;
        const dx = x - bx;
        const dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d <= br) {
          const u = dx / br;
          const v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const hl = Math.hypot(u + 0.34, v + 0.36);
          if (hl < 0.22) buf[y * SIZE + x] = WHITE;
          else if (hl < 0.42) buf[y * SIZE + x] = dotPulse > 0.45 ? RED[6] : RED[5];
          else {
            let rv = 0.28 + 0.52 * clamp(-0.42 * u - 0.50 * v + 0.72 * z, 0, 1) + dotPulse * 0.08;
            if (d > br - 2.4 && u + v > 0.1) rv -= 0.26;
            buf[y * SIZE + x] = pick(RED, clamp(rv, 0.04, 0.99), x, y);
          }
        } else if (d <= br + 2.2) {
          buf[y * SIZE + x] = d < br + 1.2 ? INK_R : INK_D;
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_bell_alert_hi;
},
function(){
const ui_search_clear_hi = (() => {
  // 検索クリア 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = c32("#181a30");
  const INK_B = c32("#163161");
  const FRAME = [
    c32("#122c66"), c32("#1a4594"), c32("#2568c7"),
    c32("#3b92ed"), c32("#73c2ff"), c32("#c4e8ff")
  ];
  const METAL = [c32("#3d4a66"), c32("#6f82a3"), c32("#a8bdd9"), c32("#e6f0fa")];
  const LENS = [
    c32("#17407d"), c32("#2059a8"), c32("#317cd4"),
    c32("#54a8f5"), c32("#9ad6ff"), c32("#e0f4ff"), c32("#ffffff")
  ];
  const WHITE = c32("#ffffff");
  const ICE_SHADE = c32("#cfe5ff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.34), 0, n);
    return ramp[k];
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const cx = 70;
    const cy = 68;
    const rOut = 46.5;
    const rIn = 34.0;
    const shine = -62 + (f / PERIOD) * 136;
    const pop = f >= 14 && f <= 26 ? Math.sin(((f - 14) / 12) * Math.PI) : 0;
    const xScale = 1.0 + pop * 0.17;

    // 1. 右下へ伸びる太い青いグリップと銀口金
    const hx0 = 96, hy0 = 94;
    const hx1 = 133, hy1 = 131;
    const dxH = hx1 - hx0, dyH = hy1 - hy0;
    const lenH = Math.hypot(dxH, dyH);
    const ux = dxH / lenH, uy = dyH / lenH;
    const vx = -uy, vy = ux;
    for (let y = 80; y <= 148; y++) {
      for (let x = 80; x <= 148; x++) {
        const px = x - hx0;
        const py = y - hy0;
        const u = clamp(px * ux + py * uy, 0, lenH);
        const qx = hx0 + u * ux;
        const qy = hy0 + u * uy;
        const d = Math.hypot(x - qx, y - qy);
        const w = u < 13.0 ? 10.6 : 11.4 + (u / lenH) * 1.4;
        if (d > w) continue;

        const s = (px * vx + py * vy) / w; // -1=右上 +1=左下
        const cyl = Math.sqrt(Math.max(0, 1 - s * s));
        if (u < 13.0) {
          // 金属の口金カラー（段差溝あり）
          let mv = 0.44 - s * 0.42 + cyl * 0.22;
          if (u > 10.2 || Math.abs(u - 6.0) < 0.9) mv -= 0.28;
          put(x, y, pick(METAL, clamp(mv, 0.04, 0.98), x, y));
        } else {
          // 艶やかな青いグリップハンドル
          let fv = 0.42 - s * 0.40 + cyl * 0.22;
          if (s > -0.68 && s < -0.34 && u > 16 && u < lenH - 4) fv += 0.26;
          if (u > lenH - 3.5 && s > 0.15) fv -= 0.22;
          put(x, y, pick(FRAME, clamp(fv, 0.04, 0.99), x, y));
        }
      }
    }

    // 2. 青い立体ベゼルの虫眼鏡リムと凸面ガラスレンズ
    for (let y = Math.floor(cy - rOut - 1); y <= Math.ceil(cy + rOut + 1); y++) {
      for (let x = Math.floor(cx - rOut - 1); x <= Math.ceil(cx + rOut + 1); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > rOut) continue;

        if (r > rIn) {
          const u = dx / rOut;
          const v = dy / rOut;
          const mid = (rOut + rIn) * 0.5;
          const rim = 1 - Math.abs(r - mid) / ((rOut - rIn) * 0.58);
          let fv = 0.36 - 0.32 * u - 0.38 * v + 0.38 * clamp(rim, 0, 1);
          if (r < rIn + 2.4 && v < 0.25) fv -= 0.28;
          if (r > rOut - 2.2 && u + v > 0.25) fv -= 0.22;
          put(x, y, pick(FRAME, clamp(fv, 0.04, 0.99), x, y));
        } else {
          const u = dx / rIn;
          const v = dy / rIn;
          let lv = 0.48 - v * 0.28 - u * 0.08;
          if (r > rIn - 4.4) lv += v < 0.05 ? -0.34 : 0.26;
          // レンズ左上のカーブした反射窓
          if (r < rIn - 5.2 && u < -0.05 && v < -0.05 && Math.abs(r - (rIn - 8.6)) < 2.8) {
            lv = 0.80;
          }
          // 滑らかに横切る斜めハイライト帯
          const diag = dx + dy * 0.8;
          const ds = Math.abs(diag - shine);
          if (ds < 5.0) lv = 1.0;
          else if (ds < 10.2) lv = clamp(lv + 0.32, 0, 0.95);
          put(x, y, pick(LENS, clamp(lv, 0.04, 1.0), x, y));
        }
      }
    }

    // 3. レンズ中央のくっきり白いバツ印（濃青の縁取りで弾む）
    const arm = 17.5 * xScale;
    const thick = 5.6 * (0.94 + pop * 0.08);
    const xMask = new Uint8Array(TOTAL);
    for (let y = cy - 28; y <= cy + 28; y++) {
      for (let x = cx - 28; x <= cx + 28; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d1 = Math.abs(dx - dy) * Math.SQRT1_2;
        const l1 = Math.abs(dx + dy) * Math.SQRT1_2;
        const d2 = Math.abs(dx + dy) * Math.SQRT1_2;
        const l2 = Math.abs(dx - dy) * Math.SQRT1_2;
        const c1 = l1 <= arm ? d1 : Math.hypot(l1 - arm, d1);
        const c2 = l2 <= arm ? d2 : Math.hypot(l2 - arm, d2);
        const d = Math.min(c1, c2);
        if (d <= thick) {
          const i = y * SIZE + x;
          xMask[i] = 1;
          buf[i] = (dy > 6.5 || d > thick - 1.4 && dy > 0) ? ICE_SHADE : WHITE;
        }
      }
    }
    for (let y = cy - 30; y <= cy + 30; y++) {
      for (let x = cx - 30; x <= cx + 30; x++) {
        const i = y * SIZE + x;
        if (xMask[i]) continue;
        if (xMask[i - 1] || xMask[i + 1] || xMask[i - SIZE] || xMask[i + SIZE] ||
            xMask[i - 2] || xMask[i + 2] || xMask[i - SIZE * 2] || xMask[i + SIZE * 2]) {
          buf[i] = FRAME[0];
        }
      }
    }

    // 4. 全体の選択的アウトライン
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = y < 90 && x < 95 ? INK_B : INK_D;
        }
      }
    }

    // 5. レンズ左上のきらめき星
    if (f >= 6 && f <= 17) {
      const p = Math.sin(((f - 6) / 11) * Math.PI);
      const r = Math.round(p * 7.2);
      const sx = 33, sy = 33;
      if (r >= 1) {
        put(sx, sy, WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k > r * 0.58 ? FRAME[5] : WHITE;
          put(sx - k, sy, c); put(sx + k, sy, c);
          put(sx, sy - k, c); put(sx, sy + k, c);
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_search_clear_hi;
},
function(){
const ui_sort_asc_hi = (() => {
  // 昇順並び替え 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = c32("#181930");
  const INK_B = c32("#1a3266");
  const BAR = [
    c32("#112d6b"), c32("#1a47a3"), c32("#2a70d6"),
    c32("#52a4f7"), c32("#9ad4ff"), c32("#dff3ff"), c32("#ffffff")
  ];
  const ARROW = [
    c32("#103f70"), c32("#1864ad"), c32("#2b96eb"),
    c32("#5bc4ff"), c32("#a8e8ff"), c32("#f2fcff")
  ];
  const WHITE = c32("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.34), 0, n);
    return ramp[k];
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function drawBar(x0, y0, x1, y1, lit) {
    // 下の立体厚み側面
    for (let y = y0 + 5; y <= y1 + 5; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inRR(x, y - 5, x0, y0, x1, y1, 7.0)) put(x, y, BAR[0]);
      }
    }
    // 表面の艶やかな丸角バー
    for (let y = y0; y <= y1; y++) {
      const ty = (y - y0) / (y1 - y0);
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, 7.0)) continue;
        let v = 0.62 - ty * 0.44 + lit * 0.38;
        if (y <= y0 + 4) v += 0.18;
        if (y >= y1 - 3) v -= 0.18;
        if (x <= x0 + 3 && ty > 0.2 && ty < 0.78) v += 0.12;
        if (x >= x1 - 3 && ty > 0.3) v -= 0.16;
        if (lit > 0.72 && ty < 0.35) v = 1.0;
        put(x, y, pick(BAR, clamp(v, 0.04, 1.0), x, y));
      }
    }
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const t = f / PERIOD;
    const ph = t * Math.PI * 2;
    const wave = t * 4.4;
    const pulseAt = (idx) => {
      const d = wave - idx;
      return d >= 0 && d < 1.25 ? Math.sin((d / 1.25) * Math.PI) : 0;
    };

    // 上（短）→中→下（長）へ順に光る青い3段バー
    drawBar(16, 33, 52, 53, pulseAt(0));
    drawBar(16, 70, 72, 90, pulseAt(1));
    drawBar(16, 107, 92, 127, pulseAt(2));

    // 右側の上向きシアン矢印（すっと上昇して滑らかに戻る）
    const rise = Math.round(Math.sin(ph) * -8.5);
    const aLit = 0.5 + 0.5 * Math.sin(ph - 0.8);
    const ax = 124;
    const headTop = 34 + rise;
    const headBase = 68 + rise;
    const stemBot = 127 + Math.round(rise * 0.65);

    // 立体厚み影（下5px）
    for (let y = headTop + 5; y <= stemBot + 5; y++) {
      if (y <= headBase + 5) {
        const k = (y - (headTop + 5)) / (headBase - headTop);
        const hw = 3.5 + k * 21.5;
        for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) put(x, y, ARROW[0]);
      } else {
        for (let x = ax - 10; x <= ax + 10; x++) {
          if (y > stemBot + 2 && Math.abs(x - ax) > 10 - (y - (stemBot + 2))) continue;
          put(x, y, ARROW[0]);
        }
      }
    }

    // 矢印の頭部（三角形・左右ファセット）
    for (let y = headTop; y <= headBase; y++) {
      const k = (y - headTop) / (headBase - headTop);
      const hw = 2.8 + k * 22.0;
      for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) {
        const u = (x - ax) / Math.max(1, hw);
        let av = 0.58 - u * 0.34 - k * 0.14 + aLit * 0.18;
        if (u < -0.58 || y - headTop < 6) av += 0.18;
        if (u > 0.62) av -= 0.18;
        if (y >= headBase - 2 && Math.abs(x - ax) > 10) av = 0.12;
        if (aLit > 0.72 && (y - headTop < 10 || u < -0.35)) av = 1.0;
        put(x, y, pick(ARROW, clamp(av, 0.04, 1.0), x, y));
      }
    }

    // 矢印の丸底シャフト
    for (let y = headBase; y <= stemBot; y++) {
      for (let x = ax - 10; x <= ax + 10; x++) {
        if (y > stemBot - 3 && Math.abs(x - ax) > 10 - (y - (stemBot - 3))) continue;
        const u = (x - ax) / 10;
        let av = 0.56 - u * 0.40 + aLit * 0.14;
        if (u > -0.68 && u < -0.32) av += 0.22;
        if (y >= stemBot - 2) av = 0.12;
        put(x, y, pick(ARROW, clamp(av, 0.04, 0.99), x, y));
      }
    }

    // 選択的アウトライン
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = y < 86 && x < 100 ? INK_B : INK_D;
        }
      }
    }

    // 上昇ピークできらりと光る星
    if (rise <= -4) {
      const r = Math.min(7, Math.round((-rise - 3) * 1.4));
      const sx = ax;
      const sy = Math.max(12, headTop - 11);
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.55 ? ARROW[4] : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c);
        put(sx, sy - k, c); put(sx, sy + k, c);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_sort_asc_hi;
},
function(){
const ui_sort_desc_hi = (() => {
  // 降順並び替え 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = hex("#181930");
  const INK_B = hex("#1a3266");
  const BAR = [
    hex("#112d6b"), hex("#1a47a3"), hex("#2a70d6"),
    hex("#52a4f7"), hex("#9ad4ff"), hex("#dff3ff"), hex("#ffffff")
  ];
  const ARROW = [
    hex("#103f70"), hex("#1864ad"), hex("#2b96eb"),
    hex("#5bc4ff"), hex("#a8e8ff"), hex("#f2fcff")
  ];
  const WHITE = hex("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.34), 0, n);
    return ramp[k];
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function drawBar(x0, y0, x1, y1, lit) {
    for (let y = y0 + 5; y <= y1 + 5; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inRR(x, y - 5, x0, y0, x1, y1, 7.0)) put(x, y, BAR[0]);
      }
    }
    for (let y = y0; y <= y1; y++) {
      const ty = (y - y0) / (y1 - y0);
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, 7.0)) continue;
        let v = 0.62 - ty * 0.44 + lit * 0.38;
        if (y <= y0 + 4) v += 0.18;
        if (y >= y1 - 3) v -= 0.18;
        if (x <= x0 + 3 && ty > 0.2 && ty < 0.78) v += 0.12;
        if (x >= x1 - 3 && ty > 0.3) v -= 0.16;
        if (lit > 0.72 && ty < 0.35) v = 1.0;
        put(x, y, pick(BAR, clamp(v, 0.04, 1.0), x, y));
      }
    }
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const t = f / PERIOD;
    const ph = t * Math.PI * 2;
    const wave = t * 4.4;
    const pulseAt = (idx) => {
      const d = wave - idx;
      return d >= 0 && d < 1.25 ? Math.sin((d / 1.25) * Math.PI) : 0;
    };

    // 上（長）→中→下（短）へ順に光る青い3段バー
    drawBar(16, 33, 92, 53, pulseAt(0));
    drawBar(16, 70, 72, 90, pulseAt(1));
    drawBar(16, 107, 52, 127, pulseAt(2));

    // 右側の下向きシアン矢印（すっと下降して戻る）
    const drop = Math.round(Math.sin(ph) * 8.5);
    const aLit = 0.5 + 0.5 * Math.sin(ph - 0.8);
    const ax = 124;
    const stemTop = 34 + Math.round(drop * 0.65);
    const headBase = 92 + drop;
    const headTip = 126 + drop;

    // 立体厚み影（下5px）
    for (let y = stemTop + 5; y <= headTip + 5; y++) {
      if (y < headBase + 5) {
        for (let x = ax - 10; x <= ax + 10; x++) {
          if (y < stemTop + 8 && Math.abs(x - ax) > 10 - ((stemTop + 8) - y)) continue;
          put(x, y, ARROW[0]);
        }
      } else {
        const k = 1 - (y - (headBase + 5)) / (headTip - headBase);
        const hw = 3.5 + Math.max(0, k) * 21.5;
        for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) put(x, y, ARROW[0]);
      }
    }

    // 矢印の丸頭シャフト
    for (let y = stemTop; y <= headBase; y++) {
      for (let x = ax - 10; x <= ax + 10; x++) {
        if (y < stemTop + 3 && Math.abs(x - ax) > 10 - ((stemTop + 3) - y)) continue;
        const u = (x - ax) / 10;
        let av = 0.56 - u * 0.40 + aLit * 0.14;
        if (y <= stemTop + 3) av += 0.20;
        if (u > -0.68 && u < -0.32) av += 0.22;
        put(x, y, pick(ARROW, clamp(av, 0.04, 0.99), x, y));
      }
    }

    // 矢印の下向き頭部（三角形）
    for (let y = headBase; y <= headTip; y++) {
      const k = 1 - (y - headBase) / (headTip - headBase);
      const hw = 2.8 + k * 22.0;
      for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) {
        const u = (x - ax) / Math.max(1, hw);
        let av = 0.58 - u * 0.34 - (1 - k) * 0.14 + aLit * 0.18;
        if (y <= headBase + 3 && Math.abs(x - ax) > 10) av += 0.22;
        if (u < -0.58) av += 0.16;
        if (u > 0.60) av -= 0.18;
        if (aLit > 0.72 && (u < -0.30 || y > headTip - 9)) av = 1.0;
        put(x, y, pick(ARROW, clamp(av, 0.04, 1.0), x, y));
      }
    }

    // 選択的アウトライン
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = y < 86 && x < 100 ? INK_B : INK_D;
        }
      }
    }

    // 下降ピークできらりと光る星
    if (drop >= 4) {
      const r = Math.min(7, Math.round((drop - 3) * 1.4));
      const sx = ax;
      const sy = Math.min(SIZE - 13, headTip + 11);
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.55 ? ARROW[4] : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c);
        put(sx, sy - k, c); put(sx, sy + k, c);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_sort_desc_hi;
},
function(){
const ui_pie_chart_hi = (() => {
  // 円グラフ 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const baseMask = new Uint8Array(TOTAL);
  const wedgeBuf = new Uint32Array(TOTAL);
  const wedgeMask = new Uint8Array(TOTAL);

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = pack("#1f162b");
  const WHITE = pack("#f7fcff");
  const RAMPS = [
    [pack("#0e2861"), pack("#174396"), pack("#256ed1"), pack("#45a0f7"), pack("#8fd0ff"), pack("#dcf4ff")], // 青
    [pack("#590e1c"), pack("#8f1b28"), pack("#c93034"), pack("#eb5249"), pack("#ff8f7d"), pack("#ffd4cc")], // 赤
    [pack("#6b3f0b"), pack("#a36914"), pack("#d99a1e"), pack("#f5c236"), pack("#ffe178"), pack("#fff6c4")], // 黄
    [pack("#0e4728"), pack("#18733a"), pack("#2ba84a"), pack("#4ed460"), pack("#94f08e"), pack("#d4ffd1")]  // 緑
  ];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.34), 0, n);
    return ramp[k];
  }

  function norm(a) { return ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); }
  function sectorAt(ang) {
    const deg = norm(ang) * (180 / Math.PI);
    if (deg >= 268 || deg < 52) return 0; // 青（最大扇形・右上〜右下）
    if (deg < 132) return 1; // 赤（下）
    if (deg < 198) return 2; // 黄（左下）
    return 3; // 緑（左上）
  }

  const cx = 74;
  const cy = 83;
  const rx = 52.0;
  const ry = 45.2;
  const depth = 13;

  // 本体の3色（赤・黄・緑）と切り口の内壁は静止なので初期化時に事前生成
  const staticPie = new Uint32Array(TOTAL);
  const staticMask = new Uint8Array(TOTAL);
  const staticOutIdx = [];
  const staticOutCol = [];

  for (let d = depth; d >= 1; d--) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const ux = (x - cx) / rx;
        const uy = (y - cy) / ry;
        if (ux * ux + uy * uy > 1.0) continue;
        const sec = sectorAt(Math.atan2(uy, ux));
        if (sec === 0) continue;
        const py = y + d;
        const v = (depth - d) / depth * 0.24 + (ux < 0 ? 0.06 : -0.04);
        staticPie[py * SIZE + x] = pick(RAMPS[sec], clamp(v, 0.02, 0.45), x, py);
        staticMask[py * SIZE + x] = 1;
      }
    }
  }
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const ux = (x - cx) / rx;
      const uy = (y - cy) / ry;
      const rr = ux * ux + uy * uy;
      if (rr > 1.0) continue;
      const ang = Math.atan2(uy, ux);
      const sec = sectorAt(ang);
      if (sec === 0) continue;
      const deg = norm(ang) * (180 / Math.PI);
      const nearBorder =
        Math.abs(deg - 268) < 2.1 || Math.abs(deg - 52) < 2.1 ||
        Math.abs(deg - 132) < 2.1 || Math.abs(deg - 198) < 2.1;

      const idx = y * SIZE + x;
      if (nearBorder) {
        staticPie[idx] = RAMPS[sec][0];
      } else {
        let v = 0.56 - 0.24 * ux - 0.28 * uy;
        if (rr > 0.86 && uy < 0) v += 0.22;
        if (rr > 0.88 && uy > 0.2) v -= 0.18;
        staticPie[idx] = pick(RAMPS[sec], clamp(v, 0.06, 0.98), x, y);
      }
      staticMask[idx] = 1;
    }
  }
  // 飛び出す隙間から覗く断面の暗い内壁（緑の上端・赤の下端）
  for (let y = 30; y <= 145; y++) {
    for (let x = 18; x <= 135; x++) {
      const i = y * SIZE + x;
      if (staticMask[i]) continue;
      if (staticMask[i - 1] || staticMask[i + 1] || staticMask[i - SIZE] || staticMask[i + SIZE]) {
        staticOutIdx.push(i);
        staticOutCol.push(INK_D);
      }
    }
  }
  const baseOutIdx = Int32Array.from(staticOutIdx);

  // 青い扇形（側面・表面・外周アウトライン・光沢座標）を初期化時に事前計算して高速化
  const blueTopIdx = [];
  const blueTopBase = [];
  const blueTopDiag = [];
  const blueSideIdx = [];
  const blueSideCol = [];
  const blueOutIdx = [];
  const wMask = new Uint8Array(TOTAL);
  const wCol = new Uint32Array(TOTAL);

  for (let d = depth; d >= 1; d--) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const uy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const ux = (x - cx) / rx;
        if (ux * ux + uy * uy > 1.0) continue;
        if (sectorAt(Math.atan2(uy, ux)) !== 0) continue;
        const py = y + d;
        const i = py * SIZE + x;
        const v = (depth - d) / depth * 0.28 + (uy < 0 ? 0.08 : -0.02);
        wCol[i] = pick(RAMPS[0], clamp(v, 0.02, 0.45), x, py);
        wMask[i] = 1;
      }
    }
  }
  const topSeen = new Uint8Array(TOTAL);
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const uy = (y - cy) / ry;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const ux = (x - cx) / rx;
      const rr = ux * ux + uy * uy;
      if (rr > 1.0) continue;
      const ang = Math.atan2(uy, ux);
      if (sectorAt(ang) !== 0) continue;
      const deg = norm(ang) * (180 / Math.PI);
      const nearCut = Math.abs(deg - 268) < 2.2 || Math.abs(deg - 52) < 2.2;
      let v = 0.56 - 0.22 * ux - 0.26 * uy;
      if (rr > 0.86 && uy < 0.05) v += 0.24;
      if (nearCut) v += 0.20;
      const i = y * SIZE + x;
      blueTopIdx.push(i);
      blueTopBase.push(clamp(v, 0.06, 0.98));
      blueTopDiag.push((x - cx) + (y - cy) * 0.7);
      topSeen[i] = 1;
      wMask[i] = 1;
    }
  }
  for (let i = 0; i < TOTAL; i++) {
    if (wMask[i] && !topSeen[i]) {
      blueSideIdx.push(i);
      blueSideCol.push(wCol[i]);
    }
  }
  for (let y = 30; y <= 145; y++) {
    for (let x = 60; x <= 135; x++) {
      const i = y * SIZE + x;
      if (wMask[i]) continue;
      if (wMask[i - 1] || wMask[i + 1] || wMask[i - SIZE] || wMask[i + SIZE]) {
        blueOutIdx.push(i);
      }
    }
  }
  const wTopIdx = Int32Array.from(blueTopIdx);
  const wTopBase = Float32Array.from(blueTopBase);
  const wTopDiag = Float32Array.from(blueTopDiag);
  const wSideIdx = Int32Array.from(blueSideIdx);
  const wSideCol = Uint32Array.from(blueSideCol);
  const wOutIdx = Int32Array.from(blueOutIdx);

  function render(f) {
    buf.set(staticPie);

    const ph = (f / PERIOD) * Math.PI * 2;
    const popEase = 0.5 - 0.5 * Math.cos(ph);
    const popDist = 3.5 + popEase * 12.5;
    const blueAng = (-20 * Math.PI) / 180;
    const bOx = Math.round(Math.cos(blueAng) * popDist);
    const bOy = Math.round(Math.sin(blueAng) * popDist);
    const shift = bOx + bOy * SIZE;
    const shine = -56 + (f / PERIOD) * 124;

    // 1. 本体アウトライン
    for (let n = 0; n < baseOutIdx.length; n++) buf[baseOutIdx[n]] = INK_D;

    // 2. 青い扇形のアウトライン・側面・表面（事前計算テーブルで超高速転送）
    for (let n = 0; n < wOutIdx.length; n++) buf[wOutIdx[n] + shift] = INK_D;
    for (let n = 0; n < wSideIdx.length; n++) buf[wSideIdx[n] + shift] = wSideCol[n];
    for (let n = 0; n < wTopIdx.length; n++) {
      const dst = wTopIdx[n] + shift;
      const ds = Math.abs(wTopDiag[n] - shine);
      if (ds < 5.0) {
        buf[dst] = WHITE;
      } else if (ds < 10.0) {
        const px = dst % SIZE;
        const py = (dst / SIZE) | 0;
        buf[dst] = pick(RAMPS[0], clamp(wTopBase[n] + 0.30, 0, 0.99), px, py);
      } else {
        const px = dst % SIZE;
        const py = (dst / SIZE) | 0;
        buf[dst] = pick(RAMPS[0], wTopBase[n], px, py);
      }
    }

    // 3. 飛び出したピーク時に右上にきらめく星
    if (popEase > 0.70) {
      const r = Math.round(((popEase - 0.70) / 0.30) * 6.8) + 1;
      const sx = 136;
      const sy = 31;
      buf[sy * SIZE + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.56 ? RAMPS[0][4] : WHITE;
        buf[sy * SIZE + (sx - k)] = c;
        buf[sy * SIZE + (sx + k)] = c;
        buf[(sy - k) * SIZE + sx] = c;
        buf[(sy + k) * SIZE + sx] = c;
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_pie_chart_hi;
},
function(){
const ui_line_chart_up_hi = (() => {
  // 上昇折れ線グラフ 12fps・48コマ
  const SIZE = 164;
  const PERIOD = 48;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = c32("#1e1a2e");
  const INK_G = c32("#12472b");
  const CARD = [c32("#7687a3"), c32("#aebfd6"), c32("#dbe5f5"), c32("#f2f7ff"), c32("#ffffff")];
  const GRID = c32("#d2def0");
  const AXIS = c32("#546482");
  const GREEN = [
    c32("#0f4727"), c32("#197539"), c32("#2ab04c"),
    c32("#4fd960"), c32("#92f587"), c32("#d9ffd4"), c32("#ffffff")
  ];
  const MINT = c32("#d9f7df");
  const MINT_L = c32("#ecfaf0");
  const WHITE = c32("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.34), 0, n);
    return ramp[k];
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function segInfo(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return { d: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t };
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  // 静止カードと薄緑エリア・補助グリッドを事前生成して高速化
  const x0 = 21, y0 = 28, x1 = 138, y1 = 135;
  const pts = [
    [38, 111],
    [65, 87],
    [84, 96],
    [116, 52]
  ];

  const staticBuf = new Uint32Array(TOTAL);
  const staticOcc = new Uint8Array(TOTAL);
  for (let y = y0; y <= y1 + 5; y++) {
    for (let x = x0; x <= x1; x++) {
      if (inRR(x, y - 5, x0, y0, x1, y1, 12.0)) {
        staticBuf[y * SIZE + x] = CARD[x < 56 ? 1 : 0];
        staticOcc[y * SIZE + x] = 1;
      }
    }
  }
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!inRR(x, y, x0, y0, x1, y1, 12.0)) continue;
      const i = y * SIZE + x;
      const inner = inRR(x, y, x0 + 7.5, y0 + 7.5, x1 - 7.5, y1 - 7.5, 6.0);
      if (!inner) {
        let cv = 0.62;
        if (y <= y0 + 5) cv = 0.99;
        else if (x <= x0 + 5) cv = 0.86;
        else if (y >= y1 - 5) cv = 0.16;
        else cv = 0.44;
        staticBuf[i] = pick(CARD, cv, x, y);
      } else {
        let col = (y < y0 + 17 || x < x0 + 17) ? WHITE : CARD[3];
        if ((y === 58 || y === 84 || y === 110) && x >= 35 && x <= 125) col = GRID;
        if ((x === 58 || x === 82 || x === 106) && y >= 42 && y <= 118) col = GRID;
        staticBuf[i] = col;
      }
      staticOcc[i] = 1;
    }
  }
  // 折れ線の下の柔らかな薄緑ディザー塗り
  for (let x = 38; x <= 116; x++) {
    let lineY = 111;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (x >= a[0] && x <= b[0]) {
        const k = (x - a[0]) / Math.max(1, b[0] - a[0]);
        lineY = a[1] + k * (b[1] - a[1]);
        break;
      }
    }
    for (let y = Math.ceil(lineY); y <= 118; y++) {
      const ty = (y - lineY) / Math.max(1, 118 - lineY);
      staticBuf[y * SIZE + x] = ty < 0.35 ? MINT : ((x + y) & 1) === 0 ? MINT : MINT_L;
    }
  }
  // 枠内のL字軸
  for (let y = 43; y <= 120; y++) {
    staticBuf[y * SIZE + 34] = AXIS;
    staticBuf[y * SIZE + 35] = AXIS;
  }
  for (let x = 34; x <= 124; x++) {
    staticBuf[119 * SIZE + x] = AXIS;
    staticBuf[120 * SIZE + x] = AXIS;
  }

  // 折れ線のドロップ影を静的バッファへ焼き込み、折れ線画素の距離・進行度も事前計算
  for (let y = 44; y <= 122; y++) {
    for (let x = 34; x <= 124; x++) {
      let best = 99;
      for (let i = 0; i < pts.length - 1; i++) {
        const d = segInfo(x, y - 4, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]).d;
        if (d < best) best = d;
      }
      if (best <= 4.8) staticBuf[y * SIZE + x] = GRID;
    }
  }

  const lineIdx = [];
  const lineBase = [];
  const lineU = [];
  for (let y = 38; y <= 120; y++) {
    for (let x = 32; x <= 126; x++) {
      let bestD = 99;
      let bestU = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const info = segInfo(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
        if (info.d < bestD) {
          bestD = info.d;
          bestU = (i + info.t) / (pts.length - 1);
        }
      }
      if (bestD <= 5.4) {
        let gv = 0.52 + (1 - bestD / 5.4) * 0.26;
        if (bestD > 3.6) gv -= 0.34;
        lineIdx.push(y * SIZE + x);
        lineBase.push(gv);
        lineU.push(bestU);
      }
    }
  }
  const pIdx = Int32Array.from(lineIdx);
  const pBase = Float32Array.from(lineBase);
  const pU = Float32Array.from(lineU);

  function render(f) {
    buf.set(staticBuf);
    occ.set(staticOcc);

    const lightU = (f / PERIOD) * 1.35;
    const peakHit = lightU > 0.72 && lightU < 1.25
      ? Math.sin(((lightU - 0.72) / 0.53) * Math.PI)
      : 0;
    const arrowLift = Math.round(peakHit * 6.0);

    // 1. 事前計算済み折れ線に流れる光パルスを適用
    for (let n = 0; n < pIdx.length; n++) {
      const i = pIdx[n];
      const glow = Math.max(0, 1 - Math.abs(pU[n] - lightU) / 0.22);
      const gv = clamp(pBase[n] + glow * 0.48, 0.04, 1.0);
      buf[i] = pick(GREEN, gv, i % SIZE, (i / SIZE) | 0);
      occ[i] = 1;
    }

    // 中間3点の丸いノード
    for (let i = 0; i < 3; i++) {
      const [px, py] = pts[i];
      const u = i / 3;
      const lit = Math.abs(u - lightU) < 0.16;
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 6.2) continue;
          const gv = d < 2.8 ? (lit ? 1.0 : 0.85) : d > 4.6 ? 0.18 : 0.52 - dx * 0.04 - dy * 0.04;
          put(px + dx, py + dy, pick(GREEN, clamp(gv, 0.04, 1.0), px + dx, py + dy));
        }
      }
    }

    // 2. 右上へ向かう大きな上昇矢印の頭
    const ax = 123 + Math.round(arrowLift * 0.4);
    const ay = 41 - arrowLift;
    for (let dy = -17; dy <= 17; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const u = dx * 0.62 - dy * 0.78;
        const v = dx * 0.78 + dy * 0.62;
        if (u >= -8.5 && u <= 15.0) {
          const hw = ((15.0 - u) / 23.5) * 16.5;
          if (Math.abs(v) <= hw) {
            let gv = 0.56 + (u / 20) * 0.24 - (v / 20) * 0.26 + peakHit * 0.34;
            if (u < -5.8) gv -= 0.30;
            put(ax + dx, ay + dy, pick(GREEN, clamp(gv, 0.04, 1.0), ax + dx, ay + dy));
          }
        }
      }
    }

    // 3. 頂点の大きな丸ポイント
    const [tx, ty] = pts[3];
    const dotR = 10.2 + peakHit * 3.6;
    for (let y = Math.floor(ty - dotR - 4); y <= Math.ceil(ty + dotR + 4); y++) {
      for (let x = Math.floor(tx - dotR - 4); x <= Math.ceil(tx + dotR + 4); x++) {
        const dx = x - tx;
        const dy = y - ty;
        const d = Math.hypot(dx, dy);
        if (d <= dotR) {
          const u = dx / dotR;
          const v = dy / dotR;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const hl = Math.hypot(u + 0.3, v + 0.32);
          if (hl < 0.26) buf[y * SIZE + x] = WHITE;
          else {
            let gv = 0.28 + 0.54 * clamp(-0.4 * u - 0.48 * v + 0.72 * z, 0, 1) + peakHit * 0.22;
            if (d > dotR - 2.2 && u + v > 0) gv -= 0.26;
            buf[y * SIZE + x] = pick(GREEN, clamp(gv, 0.05, 0.99), x, y);
          }
        } else if (d <= dotR + 2.0) {
          buf[y * SIZE + x] = INK_G;
        }
      }
    }

    // 4. アウトライン（カード外周＋矢印周辺に限定）
    for (let y = 14; y <= 145; y++) {
      const row = y * SIZE;
      for (let x = 16; x <= 148; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = INK_D;
        }
      }
    }

    // 5. 頂点到達時に右上に弾けるきらめき星
    if (peakHit > 0.42) {
      const r = Math.round(((peakHit - 0.42) / 0.58) * 6.8) + 1;
      const sx = 142, sy = 21;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.56 ? GREEN[4] : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c);
        put(sx, sy - k, c); put(sx, sy + k, c);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_line_chart_up_hi;
},
function(){
const ui_cloud_error_hi = (() => {
  // クラウド同期エラー 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(TOTAL);
  const occ = new Uint8Array(TOTAL);

  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = hex("#221c33");
  const INK_C = hex("#3a486b");
  const INK_R = hex("#4f1222");
  const CLOUD = [
    hex("#6b7f9e"), hex("#95a9c7"), hex("#bdd0e6"),
    hex("#dce8f7"), hex("#f0f6ff"), hex("#ffffff")
  ];
  const RED = [
    hex("#590b1c"), hex("#8c1627"), hex("#c72632"),
    hex("#eb3f42"), hex("#ff736b"), hex("#ffb8ad"), hex("#ffe9e5")
  ];
  const WHITE = hex("#ffffff");
  const EX_SHADE = hex("#d4e1f5");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.36), 0, n);
    return ramp[k];
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  const puffs = [
    { cx: 74, cy: 62, r: 32.5 },
    { cx: 109, cy: 74, r: 25.5 },
    { cx: 43, cy: 86, r: 24.5 },
    { cx: 118, cy: 94, r: 23.6 }
  ];

  // 雲本体（静止座標系）を事前生成して、毎フレームのブルブル震えを高速に反映
  const cBuf = new Uint32Array(TOTAL);
  const cOcc = new Uint8Array(TOTAL);
  const cPts = [];
  const cOutIdx = [];
  const cOutCol = [];

  for (let y = 24; y <= 122; y++) {
    for (let x = 14; x <= 146; x++) {
      let inside = false;
      let maxH = -1;
      for (const p of puffs) {
        const dx = (x - p.cx) / p.r;
        const dy = (y - p.cy) / p.r;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0) {
          inside = true;
          const h = Math.sqrt(1.0 - d2);
          if (h > maxH) maxH = h;
        }
      }
      if (x >= 43 && x <= 118 && y >= 82 && y <= 117) {
        inside = true;
        if (maxH < 0.2) maxH = 0.35;
      }
      if (y > 117) inside = false;
      if (!inside) continue;

      let v = 0.56 + maxH * 0.36;
      // 雲の底へ向かうほど柔らかなブルーグレー陰影
      if (y > 90) v -= ((y - 90) / 27) * 0.58;
      if (y > 109) v -= 0.16;
      // 各モコモコ上縁のふんわり白いハイライト
      for (const p of puffs) {
        const dx = x - p.cx;
        const dy = y - p.cy;
        const d = Math.hypot(dx, dy);
        if (d <= p.r && d >= p.r - 6.0 && dy < -p.r * 0.25 && dx < p.r * 0.42) {
          v = 0.99;
        }
      }
      // コブ同士のくびれに柔らかな陰影
      if (Math.hypot(x - 53, y - 72) < 7.8 && y > 68) v -= 0.22;
      if (Math.hypot(x - 101, y - 66) < 6.8 && y > 63) v -= 0.20;
      if (x > 114 && y > 72) v -= 0.16;

      const i = y * SIZE + x;
      cBuf[i] = pick(CLOUD, clamp(v, 0.04, 0.99), x, y);
      cOcc[i] = 1;
      cPts.push(i);
    }
  }
  for (let y = 22; y <= 124; y++) {
    for (let x = 12; x <= 148; x++) {
      const i = y * SIZE + x;
      if (cOcc[i]) continue;
      if (cOcc[i - 1] || cOcc[i + 1] || cOcc[i - SIZE] || cOcc[i + SIZE]) {
        cOutIdx.push(i);
        cOutCol.push(y < 86 && x < 118 ? INK_C : INK_D);
      }
    }
  }
  const cloudIndices = Int32Array.from(cPts);
  const cloudOutIdx = Int32Array.from(cOutIdx);
  const cloudOutCol = Uint32Array.from(cOutCol);

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const ph = (f / PERIOD) * Math.PI * 2;
    let sx = 0, sy = 0;
    if (f >= 6 && f <= 13) {
      sx = f % 2 === 0 ? -5 : 5;
      sy = (f === 7 || f === 11) ? 2 : 0;
    } else if (f >= 14 && f <= 17) {
      sx = f % 2 === 0 ? -2 : 2;
    }

    // 1. 雲本体とアウトラインを震えオフセット付きで転写
    for (let n = 0; n < cloudIndices.length; n++) {
      const src = cloudIndices[n];
      const x = (src % SIZE) + sx;
      const y = ((src / SIZE) | 0) + sy;
      if (x >= 5 && y >= 5 && x <= SIZE - 6 && y <= SIZE - 6) {
        buf[y * SIZE + x] = cBuf[src];
      }
    }
    for (let n = 0; n < cloudOutIdx.length; n++) {
      const src = cloudOutIdx[n];
      const x = (src % SIZE) + sx;
      const y = ((src / SIZE) | 0) + sy;
      if (x >= 5 && y >= 5 && x <= SIZE - 6 && y <= SIZE - 6) {
        buf[y * SIZE + x] = cloudOutCol[n];
      }
    }

    // 2. 中央の赤い警告バッジ（艶やかな球体・脈動）
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const bx = 82 + Math.round(sx * 0.5);
    const by = 99 + sy;
    const br = 27.5 + pulse * 2.6;

    for (let y = Math.floor(by - br - 4); y <= Math.ceil(by + br + 4); y++) {
      for (let x = Math.floor(bx - br - 4); x <= Math.ceil(bx + br + 4); x++) {
        if (x < 6 || y < 6 || x > SIZE - 7 || y > SIZE - 7) continue;
        const dx = x - bx;
        const dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d <= br) {
          const u = dx / br;
          const v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const hl = Math.hypot(u + 0.32, v + 0.36);
          if (hl < 0.24) {
            buf[y * SIZE + x] = pulse > 0.45 ? RED[6] : RED[5];
          } else {
            let rv = 0.28 + 0.52 * clamp(-0.40 * u - 0.48 * v + 0.72 * z, 0, 1) + pulse * 0.10;
            if (d > br - 3.2 && u + v > 0.05) rv -= 0.26;
            buf[y * SIZE + x] = pick(RED, clamp(rv, 0.04, 0.99), x, y);
          }
        } else if (d <= br + 2.4) {
          buf[y * SIZE + x] = d < br + 1.3 ? INK_R : INK_D;
        }
      }
    }

    // 3. くっきり立体白い感嘆符（！）
    const exMask = new Uint8Array(TOTAL);
    for (let y = by - 16; y <= by + 3; y++) {
      const t = (y - (by - 16)) / 19;
      const hw = 5.2 - t * 1.4;
      for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
        if (x < 8 || y < 8 || x > SIZE - 9 || y > SIZE - 9) continue;
        // 上端を丸める
        if (y < by - 14 && Math.abs(x - bx) > hw - 1.2) continue;
        const i = y * SIZE + x;
        exMask[i] = 1;
        buf[i] = y >= by ? EX_SHADE : WHITE;
      }
    }
    for (let y = by + 7; y <= by + 17; y++) {
      for (let x = bx - 5; x <= bx + 5; x++) {
        const d = Math.hypot(x - bx, y - (by + 12));
        if (d <= 4.8) {
          const i = y * SIZE + x;
          exMask[i] = 1;
          buf[i] = y >= by + 14 ? EX_SHADE : WHITE;
        }
      }
    }
    // 感嘆符をくっきり浮かせる濃赤縁
    for (let y = by - 19; y <= by + 20; y++) {
      for (let x = bx - 8; x <= bx + 8; x++) {
        const i = y * SIZE + x;
        if (exMask[i]) continue;
        if (exMask[i - 1] || exMask[i + 1] || exMask[i - SIZE] || exMask[i + SIZE]) {
          buf[i] = RED[0];
        }
      }
    }

    // 4. 震え瞬間に左右に弾むエラー振動ライン
    if (f >= 6 && f <= 15) {
      for (let k = -6; k <= 6; k++) {
        const curve = Math.round(k * k * 0.08);
        put(11 + curve, 74 + k, Math.abs(k) > 3 ? RED[3] : RED[4]);
        put(152 - curve, 74 + k, Math.abs(k) > 3 ? RED[3] : RED[4]);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_cloud_error_hi;
}
]);
