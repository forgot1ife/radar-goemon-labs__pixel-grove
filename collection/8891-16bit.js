window.pixelBatch("8891-16bit",[
function(){
const ui_wifi_signal_16bit = (() => {
  // Wi-Fi電波 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = pack("#251728");
  // 待機時の落ち着いたスレートブルー
  const D0 = pack("#263b5e");
  const D1 = pack("#3a5a8a");
  const D2 = pack("#557cb0");
  // 点灯時の鮮やかな青〜水色〜白光
  const B0 = pack("#17428f");
  const B1 = pack("#236cd4");
  const B2 = pack("#45a3ff");
  const B3 = pack("#96dbff");
  const W = pack("#f5fbff");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  // 丸角の扇形バーへの最短距離（厚みつきカプセル円弧）
  function arcDist(px, py, cx, cy, rad, maxAng) {
    const dx = px - cx;
    const dy = py - cy;
    const ang = Math.atan2(dy, dx) + Math.PI * 0.5; // 0=真上
    if (Math.abs(ang) <= maxAng) {
      return Math.abs(Math.hypot(dx, dy) - rad);
    }
    const edgeA = -Math.PI * 0.5 + (ang < 0 ? -maxAng : maxAng);
    const ex = cx + Math.cos(edgeA) * rad;
    const ey = cy + Math.sin(edgeA) * rad;
    return Math.hypot(px - ex, py - ey);
  }

  function barShade(level, relY, isBottom) {
    // level: 0(暗) .. 1(最大輝き)
    if (isBottom) return level > 0.5 ? B0 : D0;
    if (level > 0.78) {
      return relY < -0.25 ? W : relY < 0.25 ? B3 : relY < 0.65 ? B2 : B1;
    }
    if (level > 0.42) {
      return relY < -0.35 ? B3 : relY < 0.2 ? B2 : relY < 0.68 ? B1 : B0;
    }
    if (level > 0.14) {
      return relY < -0.2 ? B2 : relY < 0.45 ? B1 : B0;
    }
    return relY < -0.2 ? D2 : relY < 0.45 ? D1 : D0;
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const cx = 34, cy = 53;
    // 下の丸点から一段目→二段目→三段目へ滑らかに満ちて光る波
    const wavePos = (f / 36) * 5.2; // 0..5.2
    const bandLevel = (idx) => {
      const dist = wavePos - idx;
      if (dist >= 0 && dist < 1.2) return Math.sin((dist / 1.2) * Math.PI);
      if (wavePos >= 2.8 && wavePos < 4.3 && idx <= (wavePos - 2.2)) {
        return 0.55 + 0.35 * Math.sin(((wavePos - 2.8) / 1.5) * Math.PI);
      }
      if (wavePos >= 4.0) {
        // 終盤は全体に心地よく灯り、滑らかに0へ収束
        return Math.max(0, 0.5 * (1 - (wavePos - 4.0) / 1.2));
      }
      // 点灯済みの段はしばらく明るく保つ
      if (dist >= 1.0 && wavePos < 3.6) return 0.52;
      return 0.08;
    };

    const lvDot = Math.max(0.28, bandLevel(0));
    const lv1 = bandLevel(0.85);
    const lv2 = bandLevel(1.70);
    const lv3 = bandLevel(2.55);

    const arcs = [
      { r: 15.0, half: 3.3, maxA: 0.78, lv: lv1 },
      { r: 26.2, half: 3.4, maxA: 0.80, lv: lv2 },
      { r: 37.5, half: 3.5, maxA: 0.81, lv: lv3 }
    ];

    // 1. 先に少し下にずらした立体厚み影を描画
    for (const a of arcs) {
      for (let y = 6; y <= 55; y++) {
        for (let x = 5; x <= 62; x++) {
          const d = arcDist(x, y - 2, cx, cy, a.r, a.maxA);
          if (d <= a.half) {
            put(x, y, a.lv > 0.45 ? B0 : D0);
          }
        }
      }
    }
    // 下の丸点の立体厚み
    for (let y = 46; y <= 61; y++) {
      for (let x = 27; x <= 41; x++) {
        if (Math.hypot(x - cx, y - (cy + 2)) <= 5.4) {
          put(x, y, lvDot > 0.45 ? B0 : D0);
        }
      }
    }

    // 2. 三段の扇形電波バー表面
    for (const a of arcs) {
      for (let y = 6; y <= 54; y++) {
        for (let x = 5; x <= 62; x++) {
          const d = arcDist(x, y, cx, cy, a.r, a.maxA);
          if (d <= a.half) {
            const rad = Math.hypot(x - cx, y - cy);
            const relY = -((rad - a.r) / a.half); // -1=上外縁 +1=下内縁
            let c = barShade(a.lv, relY, d > a.half - 0.85 && y > cy - a.r);
            // 左側の明るいハイライト（左上光）
            if (a.lv > 0.3 && x < cx - 2 && relY < 0.0) {
              c = a.lv > 0.65 ? W : B3;
            }
            put(x, y, c);
          }
        }
      }
    }

    // 3. 下部の丸い発信点
    for (let y = 46; y <= 60; y++) {
      for (let x = 27; x <= 41; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r <= 5.4) {
          const hl = Math.hypot(dx + 1.6, dy + 1.8);
          let c = lvDot > 0.55 ? B2 : B1;
          if (hl < 1.8) c = lvDot > 0.4 ? W : B3;
          else if (hl < 3.4) c = lvDot > 0.45 ? B3 : B2;
          else if (r > 4.2 && dx + dy > 0) c = B0;
          put(x, y, c);
        }
      }
    }

    // 4. 全体のアウトラインを 1px 暗色で描く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 5. 最上段が満ちた瞬間に浮かぶ澄んだきらめき
    if (lv3 > 0.72) {
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      const sx = 54, sy = 14;
      const r = lv3 > 0.88 ? 2 : 1;
      set(sx, sy, W);
      for (let k = 1; k <= r; k++) {
        set(sx - k, sy, B3); set(sx + k, sy, B3);
        set(sx, sy - k, B3); set(sx, sy + k, B3);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_wifi_signal_16bit;
},
function(){
const ui_battery_low_16bit = (() => {
  // 電池残量低下 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const hex = (h) => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = hex("#251728");
  // 銀グレーの金属フレーム
  const M0 = hex("#364059");
  const M1 = hex("#5e6d8c");
  const M2 = hex("#94a6c4");
  const M3 = hex("#ced9eb");
  const M4 = hex("#f2f7ff");
  // 暗い電池内部チャンバー
  const I0 = hex("#181926");
  const I1 = hex("#26283b");
  const I2 = hex("#353952");
  // 赤い残量バー（警告点滅脈動）
  const R0 = hex("#4f0d1b");
  const R1 = hex("#8f1827");
  const R2 = hex("#d42c34");
  const R3 = hex("#f55852");
  const R4 = hex("#ff9e91");
  const R5 = hex("#ffe0d9");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, y0 + r), y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 36) * Math.PI * 2;
    // 赤い警告脈動（2周期でゆっくりくっきり点滅・呼吸）
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    // わずかな注意のふるえ（ピーク時だけ1px横に揺れる）
    const nudge = pulse > 0.88 && (f % 2 === 0) ? 1 : 0;

    const x0 = 7 + nudge, y0 = 20, x1 = 55 + nudge, y1 = 49;

    // 1. 右端のプラス極キャップ
    for (let y = 28; y <= 41; y++) {
      for (let x = x1 - 1; x <= x1 + 6; x++) {
        if (!inRoundRect(x, y, x1 - 2, 28, x1 + 5.5, 41, 2.8)) continue;
        let c = M2;
        if (y <= 30) c = M4;
        else if (y <= 33) c = M3;
        else if (y <= 37) c = M2;
        else if (y <= 39) c = M1;
        else c = M0;
        if (x >= x1 + 4) c = y < 34 ? M2 : M0;
        put(x, y, c);
      }
    }

    // 2. 外側の丸角金属フレーム（立体厚みつき）
    for (let y = y0; y <= y1 + 1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 4.5)) continue;
        let c = M2;
        const inner = inRoundRect(x, y, x0 + 3.5, y0 + 3.5, x1 - 3.5, y1 - 3.5, 2.0);
        if (!inner) {
          if (y <= y0 + 2) c = x < 42 ? M4 : M3;
          else if (y >= y1 - 2) c = x < 16 ? M1 : M0;
          else if (x <= x0 + 2) c = y < 36 ? M3 : M2;
          else c = y < 32 ? M2 : M1;
          // 残量が光っているときは左端フレーム内縁に淡く赤い照り返し
          if (pulse > 0.4 && x >= x0 + 2 && x <= x0 + 3 && y >= y0 + 5 && y <= y1 - 5) {
            c = R3;
          }
          // 上端にシャープなハイライト角
          if (y === y0 + 1 && x >= x0 + 6 && x <= x1 - 7) c = M4;
        } else {
          // 電池内部の暗い空チャンバー
          c = y < y0 + 6 ? I0 : (y > y1 - 5 ? I2 : I1);
          // ガラスカバー風の細い反射筋
          if (y >= y0 + 5 && y <= y0 + 6 && x >= x0 + 16 && x <= x1 - 6) c = I2;
          // 空きスロット3本分のうっすら凹みライン
          for (const sx of [23, 33, 43]) {
            if (x >= sx + nudge && x <= sx + 7 + nudge && y >= y0 + 7 && y <= y1 - 7) {
              c = y < y0 + 10 ? I0 : I1;
              if (x === sx + nudge || x === sx + 7 + nudge) c = I0;
            }
          }
          // 左端からじんわり漏れる赤い反射光
          if (pulse > 0.45 && x >= x0 + 12 && x <= x0 + 16 && y >= y0 + 8 && y <= y1 - 8) {
            c = pulse > 0.78 ? R1 : R0;
          }
        }
        put(x, y, c);
      }
    }

    // 3. 左端にだけ残った赤い残量バー（1本分・脈動発光）
    const bx0 = x0 + 5, bx1 = x0 + 13;
    const by0 = y0 + 6, by1 = y1 - 6;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if ((x === bx0 || x === bx1) && (y === by0 || y === by1)) continue;
        let c;
        if (pulse > 0.7) {
          c = y <= by0 + 2 ? R5 : y <= by0 + 5 ? R4 : y >= by1 - 2 ? R2 : R3;
          if (x === bx0) c = R4;
          if (x === bx1) c = R2;
        } else if (pulse > 0.35) {
          c = y <= by0 + 2 ? R4 : y <= by0 + 5 ? R3 : y >= by1 - 2 ? R1 : R2;
          if (x === bx0) c = R3;
          if (x === bx1) c = R1;
        } else {
          c = y <= by0 + 2 ? R2 : y >= by1 - 2 ? R0 : R1;
        }
        // 中央のシャープな光沢バンド
        if (pulse > 0.5 && x === bx0 + 2 && y >= by0 + 2 && y <= by0 + 8) c = R5;
        put(x, y, c);
      }
    }

    // 4. 全体のアウトラインを 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 5. 脈動ピーク時に左上に小さな赤の警告きらめき
    if (pulse > 0.72) {
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      const sx = 15 + nudge, sy = 13;
      const r = pulse > 0.9 ? 2 : 1;
      set(sx, sy, R5);
      for (let k = 1; k <= r; k++) {
        set(sx - k, sy, R3); set(sx + k, sy, R3);
        set(sx, sy - k, R3); set(sx, sy + k, R3);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_battery_low_16bit;
},
function(){
const ui_battery_full_16bit = (() => {
  // 満充電バッテリー 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const c32 = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };

  const K = c32("#251728");
  // 銀グレーの金属フレーム
  const M0 = c32("#364059");
  const M1 = c32("#5e6d8c");
  const M2 = c32("#94a6c4");
  const M3 = c32("#ced9eb");
  const M4 = c32("#f2f7ff");
  // 暗い電池内部ベース
  const I0 = c32("#162124");
  // 鮮やかな緑の4本バー
  const G0 = c32("#14522e");
  const G1 = c32("#208742");
  const G2 = c32("#3ec254");
  const G3 = c32("#7ee86f");
  const G4 = c32("#c9ffab");
  const W = c32("#f7fff2");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, y0 + r), y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    // 左から右へ爽やかに流れる光沢帯
    const shineX = -6 + ((f % 36) / 36) * 82;
    const x0 = 7, y0 = 20, x1 = 55, y1 = 49;

    // 1. 右端のプラス極キャップ
    for (let y = 28; y <= 41; y++) {
      for (let x = x1 - 1; x <= x1 + 6; x++) {
        if (!inRR(x, y, x1 - 2, 28, x1 + 5.5, 41, 2.8)) continue;
        let c = M2;
        if (y <= 30) c = M4;
        else if (y <= 33) c = M3;
        else if (y <= 37) c = M2;
        else if (y <= 39) c = M1;
        else c = M0;
        if (x >= x1 + 4) c = y < 34 ? M2 : M0;
        put(x, y, c);
      }
    }

    // 2. 丸角金属フレーム
    for (let y = y0; y <= y1 + 1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, 4.5)) continue;
        const inner = inRR(x, y, x0 + 3.5, y0 + 3.5, x1 - 3.5, y1 - 3.5, 2.0);
        if (!inner) {
          let c = M2;
          if (y <= y0 + 2) c = x < 42 ? M4 : M3;
          else if (y >= y1 - 2) c = x < 16 ? M1 : M0;
          else if (x <= x0 + 2) c = y < 36 ? M3 : M2;
          else c = y < 32 ? M2 : M1;
          if (y === y0 + 1 && x >= x0 + 6 && x <= x1 - 7) c = M4;
          // フレームにも軽く光沢が滑る
          const diag = x + (y - y0) * 0.55;
          if (Math.abs(diag - shineX) < 3.0 && y < y1 - 2) c = M4;
          put(x, y, c);
        } else {
          put(x, y, I0);
        }
      }
    }

    // 3. 満タンに並ぶ鮮やかな緑の4本バー
    const bars = [12, 22, 32, 42];
    const barW = 8;
    const by0 = y0 + 6, by1 = y1 - 6;
    for (const bx of bars) {
      const bxEnd = bx + barW;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx; x <= bxEnd; x++) {
          if ((x === bx || x === bxEnd) && (y === by0 || y === by1)) continue;
          const diag = x + (y - by0) * 0.55;
          const dShine = Math.abs(diag - shineX);

          let c = G2;
          if (dShine < 2.2) c = W;
          else if (dShine < 4.5) c = y < by0 + 8 ? G4 : G3;
          else {
            if (y <= by0 + 2) c = G4;
            else if (y <= by0 + 5) c = G3;
            else if (y <= by1 - 5) c = G2;
            else if (y <= by1 - 2) c = G1;
            else c = G0;
            // 各バーの立体的な縁ベベル
            if (x === bx && y > by0 + 1 && y < by1 - 1) c = y < by0 + 10 ? G3 : G2;
            if (x === bxEnd && y > by0 + 1) c = G0;
          }
          // 上段にさりげない爽やかなツヤ筋
          if (y === by0 + 1 && x >= bx + 1 && x <= bxEnd - 1 && dShine >= 2.2) c = G4;
          put(x, y, c);
        }
      }
    }

    // 4. 全体のアウトラインを 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 5. 光沢が右端を抜けるタイミングできらりスター
    if (f >= 23 && f <= 33) {
      const p = Math.sin(((f - 23) / 10) * Math.PI);
      const r = Math.round(p * 3.2);
      const sx = 54, sy = 14;
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      if (r >= 1) {
        set(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? G3 : W;
          set(sx - k, sy, c); set(sx + k, sy, c);
          set(sx, sy - k, c); set(sx, sy + k, c);
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_battery_full_16bit;
},
function(){
const ui_bell_alert_16bit = (() => {
  // お知らせベル 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = pack("#251728");
  // 黄金色のベル
  const G0 = pack("#6e390e");
  const G1 = pack("#a86216");
  const G2 = pack("#de9826");
  const G3 = pack("#f7c845");
  const G4 = pack("#ffea80");
  const W = pack("#fffce6");
  // 赤いお知らせドット
  const R0 = pack("#6b0f1f");
  const R1 = pack("#b81c2e");
  const R2 = pack("#f23c3c");
  const R3 = pack("#ff8070");
  const R4 = pack("#ffd9d4");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 36) * Math.PI * 2;
    // チリンと左右に揺れて落ち着く滑らかなループ
    const swing =
      f < 22
        ? Math.sin((f / 22) * Math.PI * 3) * 0.16 * (1 - f / 25)
        : 0;
    // 振り子の中の玉はわずかに遅れて揺れる
    const clapperLag =
      f < 24
        ? Math.sin(((f - 2) / 22) * Math.PI * 3) * 0.24 * (1 - f / 27)
        : 0;

    const pivX = 33, pivY = 12;
    const ca = Math.cos(swing), sa = Math.sin(swing);

    // 1. 揺れる下の玉（クラッパー）
    const clapX = pivX - Math.sin(clapperLag) * 39;
    const clapY = pivY + Math.cos(clapperLag) * 39 + 1;
    for (let y = Math.floor(clapY - 6); y <= Math.ceil(clapY + 6); y++) {
      for (let x = Math.floor(clapX - 6); x <= Math.ceil(clapX + 6); x++) {
        const dx = x - clapX, dy = y - clapY;
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) {
          let c = G2;
          if (dx + dy < -2.2) c = G3;
          else if (d > 3.6 || dy > 2.2) c = G0;
          else if (dx > 1.2) c = G1;
          put(x, y, c);
        }
      }
    }

    // 2. ベル本体と上部の吊り輪（pivX, pivY を支点に回転描画）
    for (let y = 7; y <= 57; y++) {
      for (let x = 9; x <= 57; x++) {
        const dx = x - pivX;
        const dy = y - pivY;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca; // v=0 が支点, +が下方向

        let col = 0;

        // 上部の小さな丸リング
        const ringD = Math.hypot(u, v + 0.5);
        if (ringD <= 4.4 && ringD >= 1.8) {
          col = u < 0 ? G4 : G1;
        }

        // ベルのドームから裾広がりのスカート形状（v: 2 .. 36）
        if (!col && v >= 1.5 && v <= 37.5) {
          let halfW;
          if (v < 18) {
            const t = (v - 1.5) / 16.5;
            halfW = 5.5 + Math.sin(t * Math.PI * 0.5) * 9.8;
          } else if (v < 30.5) {
            const t = (v - 18) / 12.5;
            halfW = 15.3 + Math.pow(t, 1.35) * 6.8;
          } else {
            // 裾の丸いリム縁
            const t = (v - 30.5) / 7.0;
            halfW = 22.1 - Math.pow(t, 1.8) * 1.4;
          }

          if (Math.abs(u) <= halfW) {
            const un = u / Math.max(1, halfW); // -1(左)..+1(右)
            if (v >= 33.8) {
              // ベル下口の内側影
              col = Math.abs(un) < 0.72 ? G0 : G1;
            } else if (v >= 30.2) {
              // ふっくら光る下の縁リム
              if (un < -0.35) col = G4;
              else if (un < 0.25) col = G3;
              else if (un < 0.72) col = G2;
              else col = G1;
              if (v >= 32.8) col = G1;
            } else {
              // ドームとボディの立体陰影
              if (un < -0.62) col = G2;
              else if (un < -0.22) col = v > 7 && v < 24 ? W : G4;
              else if (un < 0.16) col = G3;
              else if (un < 0.58) col = G2;
              else if (un < 0.84) col = G1;
              else col = G0;
              // 細く光るハイライト縦帯
              if (un > -0.45 && un < -0.28 && v > 6 && v < 28) col = W;
              // 裾リム直上の締めライン
              if (v > 28.8 && v < 30.2) col = G1;
              // 頭頂部の丸ハイライト
              if (v < 6.0 && un < 0.15) col = G4;
            }
          }
        }

        if (col) put(x, y, col);
      }
    }

    // 3. ベル全体のアウトラインを 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 4. チリンと鳴る音の弧線アクセント（左右に控えめに弾む）
    const chime = f < 18 ? Math.sin((f / 18) * Math.PI) : 0;
    if (chime > 0.35) {
      const set = (x, y, c) => {
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      for (let k = -4; k <= 4; k++) {
        const curve = Math.round(k * k * 0.15);
        set(9 - curve, 36 + k, G4);
        set(57 + curve, 34 + k, G3);
      }
    }

    // 5. 右上の鮮やかな赤いお知らせドット（脈動してくっきり目立つ）
    const dotPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const bx = 48, by = 19;
    const br = 7.4 + dotPulse * 1.2;
    for (let y = Math.floor(by - br - 2); y <= Math.ceil(by + br + 2); y++) {
      for (let x = Math.floor(bx - br - 2); x <= Math.ceil(bx + br + 2); x++) {
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        const d = Math.hypot(x - bx, y - by);
        if (d <= br) {
          const ux = (x - bx) / br, uy = (y - by) / br;
          const hl = Math.hypot(ux + 0.34, uy + 0.36);
          let c = R2;
          if (hl < 0.25) c = W;
          else if (hl < 0.48) c = dotPulse > 0.5 ? R4 : R3;
          else if (ux + uy < 0.28) c = R3;
          else if (d > br - 1.3 && ux + uy > 0) c = R0;
          else if (ux + uy > 0.65) c = R1;
          buf[y * S + x] = c;
        } else if (d <= br + 1.2) {
          buf[y * S + x] = K;
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_bell_alert_16bit;
},
function(){
const ui_search_clear_16bit = (() => {
  // 検索クリア 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const c32 = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };

  const K = c32("#251728");
  // 青い虫眼鏡フレーム＆持ち手
  const B0 = c32("#142f6e");
  const B1 = c32("#1e4fa3");
  const B2 = c32("#3080de");
  const B3 = c32("#63b6ff");
  const B4 = c32("#bde4ff");
  // 銀の口金
  const M0 = c32("#455470");
  const M1 = c32("#8094b3");
  const M2 = c32("#c5d4eb");
  const M3 = c32("#f0f6ff");
  // ガラスレンズ面
  const L0 = c32("#1c4a8c");
  const L1 = c32("#2a6ec4");
  const L2 = c32("#4aa0f2");
  const L3 = c32("#8ed4ff");
  const W = c32("#ffffff");
  const W1 = c32("#d4e9ff");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const cx = 29, cy = 28;
    const rOut = 19.2;
    const rIn = 14.0;
    // レンズを滑らかに横切る光沢帯
    const shine = -26 + ((f % 36) / 36) * 56;
    // 白いバツ印がぽんと弾むスケール
    const pop = f >= 14 && f <= 26 ? Math.sin(((f - 14) / 12) * Math.PI) : 0;
    const xScale = 1.0 + pop * 0.18;

    // 1. 右下へ伸びる太い青い持ち手（銀の口金つき）
    const hx0 = 40, hy0 = 39;
    const hx1 = 55, hy1 = 54;
    const dxH = hx1 - hx0, dyH = hy1 - hy0;
    const lenH = Math.hypot(dxH, dyH);
    const ux = dxH / lenH, uy = dyH / lenH;
    const vx = -uy, vy = ux;
    for (let y = 34; y <= 60; y++) {
      for (let x = 34; x <= 60; x++) {
        const px = x - hx0, py = y - hy0;
        const u = Math.max(0, Math.min(lenH, px * ux + py * uy));
        const qx = hx0 + u * ux, qy = hy0 + u * uy;
        const d = Math.hypot(x - qx, y - qy);
        const w = u < 5.5 ? 4.4 : 4.8 + (u / lenH) * 0.6;
        if (d <= w) {
          const s = (px * vx + py * vy) / w; // -1(右上)..+1(左下)
          let c;
          if (u < 5.5) {
            // 金属口金
            c = s < -0.35 ? M3 : s < 0.15 ? M2 : s < 0.6 ? M1 : M0;
            if (u > 4.2) c = M0;
          } else {
            // 青いグリップ
            c = s < -0.35 ? B3 : s < 0.15 ? B2 : s < 0.6 ? B1 : B0;
            if (s < -0.58 && u > 7 && u < lenH - 2) c = B4;
            if (u > lenH - 1.5 && s > 0.2) c = B0;
          }
          put(x, y, c);
        }
      }
    }

    // 2. 青いベベルの虫眼鏡リムと透明感あるガラスレンズ
    for (let y = cy - 22; y <= cy + 22; y++) {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > rOut) continue;

        let c = B2;
        if (r > rIn) {
          // 立体的な青い丸フレーム
          const u = dx / rOut, v = dy / rOut;
          const rim = 1 - Math.abs(r - (rOut + rIn) * 0.5) / ((rOut - rIn) * 0.65);
          const l = -0.5 * u - 0.55 * v + 0.62 * Math.max(0, rim);
          if (l > 0.72) c = B4;
          else if (l > 0.42) c = B3;
          else if (l > 0.08) c = B2;
          else if (l > -0.24) c = B1;
          else c = B0;
          // 内側のフチ影
          if (r < rIn + 1.0 && v < 0.2) c = B0;
        } else {
          // ガラスレンズ面（深い空色グラデーション）
          const u = dx / rIn, v = dy / rIn;
          c = v < -0.3 ? L2 : v < 0.35 ? L1 : L0;
          if (r > rIn - 1.8 && v < 0.1) c = L0;
          if (r > rIn - 2.2 && v > 0.3) c = L3;
          // 左上の固定ガラス艶弧
          if (r < rIn - 2.0 && u < -0.1 && v < -0.1 && Math.abs(r - (rIn - 3.6)) < 1.3) {
            c = L3;
          }
          // 滑らかに走る白い斜め反射光
          const diag = dx + dy * 0.8;
          if (Math.abs(diag - shine) < 2.2) c = W;
          else if (Math.abs(diag - shine) < 4.4) c = L3;
        }
        put(x, y, c);
      }
    }

    // 3. レンズ中央のくっきり白いバツ印（暗色ふち付きで弾む）
    const arm = 7.2 * xScale;
    const thick = 2.4 * (0.94 + pop * 0.08);
    const xMask = new Uint8Array(S * S);
    for (let y = cy - 12; y <= cy + 12; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const dx = x - cx, dy = y - cy;
        // 2本の対角線セグメントとの最短距離
        const d1 = Math.abs(dx - dy) * Math.SQRT1_2;
        const l1 = Math.abs(dx + dy) * Math.SQRT1_2;
        const d2 = Math.abs(dx + dy) * Math.SQRT1_2;
        const l2 = Math.abs(dx - dy) * Math.SQRT1_2;
        const c1 = l1 <= arm ? d1 : Math.hypot(l1 - arm, d1);
        const c2 = l2 <= arm ? d2 : Math.hypot(l2 - arm, d2);
        const d = Math.min(c1, c2);
        if (d <= thick) {
          xMask[y * S + x] = 1;
          buf[y * S + x] = dy > 2.0 ? W1 : W;
        }
      }
    }
    // バツ印をくっきり引き立てる細い濃青の縁影
    for (let y = cy - 13; y <= cy + 13; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        const i = y * S + x;
        if (xMask[i]) continue;
        if (xMask[i - 1] || xMask[i + 1] || xMask[i - S] || xMask[i + S]) {
          buf[i] = B0;
        }
      }
    }

    // 4. 全体のアウトラインを 1px 暗色で描く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 5. レンズの左上にきらめく星
    if (f >= 6 && f <= 16) {
      const p = Math.sin(((f - 6) / 10) * Math.PI);
      const r = Math.round(p * 3.0);
      const sx = 14, sy = 14;
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      if (r >= 1) {
        set(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? B4 : W;
          set(sx - k, sy, c); set(sx + k, sy, c);
          set(sx, sy - k, c); set(sx, sy + k, c);
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_search_clear_16bit;
},
function(){
const ui_sort_asc_16bit = (() => {
  // 昇順並び替え 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const c32 = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };

  const K = c32("#251728");
  // 青い3段バー
  const B0 = c32("#133375");
  const B1 = c32("#1d56b8");
  const B2 = c32("#3589ed");
  const B3 = c32("#78c3ff");
  const B4 = c32("#d1ecff");
  // 明るいシアン青の上向き矢印
  const A0 = c32("#12487d");
  const A1 = c32("#1c76c2");
  const A2 = c32("#38b0ff");
  const A3 = c32("#8fe0ff");
  const W = c32("#f2fbff");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, y0 + r), y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function drawBar(x0, y0, x1, y1, lit) {
    // 立体厚み影
    for (let y = y0 + 2; y <= y1 + 2; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inRR(x, y - 2, x0, y0, x1, y1, 3.0)) put(x, y, B0);
      }
    }
    // 表面の丸角バー
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, 3.0)) continue;
        const ty = (y - y0) / (y1 - y0);
        let c = B2;
        if (lit > 0.65) {
          c = ty < 0.25 ? W : ty < 0.52 ? B4 : ty < 0.8 ? B3 : B2;
        } else if (lit > 0.25) {
          c = ty < 0.22 ? B4 : ty < 0.5 ? B3 : ty < 0.82 ? B2 : B1;
        } else {
          c = ty < 0.22 ? B3 : ty < 0.58 ? B2 : ty < 0.86 ? B1 : B0;
        }
        if (x === x0 + 1 && ty > 0.2 && ty < 0.72) c = lit > 0.5 ? W : B3;
        if (x === x1 - 1 && ty > 0.35) c = B1;
        put(x, y, c);
      }
    }
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const t = f / 36;
    const ph = t * Math.PI * 2;
    // 上の短い棒→中の棒→下の長い棒へ順に光る波
    const wave = t * 4.4;
    const pulseBar = (idx) => {
      const d = wave - idx;
      if (d >= 0 && d < 1.25) return Math.sin((d / 1.25) * Math.PI);
      return 0;
    };

    drawBar(7, 14, 21, 22, pulseBar(0)); // 短（上）
    drawBar(7, 29, 30, 37, pulseBar(1)); // 中（中）
    drawBar(7, 44, 38, 52, pulseBar(2)); // 長（下）

    // 右側の上向き矢印（すっと上昇して滑らかに戻る）
    const rise = Math.round(Math.sin(ph) * -3.5);
    const arrowLit = 0.5 + 0.5 * Math.sin(ph - 0.8);
    const ax = 51;
    const headTop = 14 + rise;
    const headBase = 28 + rise;
    const stemBot = 52 + Math.round(rise * 0.65);

    // 矢印の立体厚み（下2px）
    for (let y = headTop + 2; y <= stemBot + 2; y++) {
      if (y <= headBase + 2) {
        const k = (y - (headTop + 2)) / (headBase - headTop);
        const hw = 1.5 + k * 9.0;
        for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) {
          put(x, y, A0);
        }
      } else {
        for (let x = ax - 4; x <= ax + 4; x++) put(x, y, A0);
      }
    }

    // 矢印の頭部（三角形）
    for (let y = headTop; y <= headBase; y++) {
      const k = (y - headTop) / (headBase - headTop);
      const hw = 1.2 + k * 9.2;
      for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) {
        const u = (x - ax) / Math.max(1, hw);
        let c = A2;
        if (arrowLit > 0.72 && (y - headTop < 5 || u < -0.25)) c = W;
        else if (u < -0.35 || y - headTop < 3) c = A3;
        else if (u > 0.52) c = A1;
        if (y === headBase && Math.abs(x - ax) > 4) c = A0;
        put(x, y, c);
      }
    }

    // 矢印の丸底シャフト
    for (let y = headBase; y <= stemBot; y++) {
      for (let x = ax - 4; x <= ax + 4; x++) {
        if (y === stemBot && Math.abs(x - ax) >= 4) continue;
        const u = (x - ax) / 4;
        let c = A2;
        if (u < -0.45) c = arrowLit > 0.65 ? W : A3;
        else if (u < 0.1) c = arrowLit > 0.72 ? A3 : A2;
        else if (u < 0.6) c = A1;
        else c = A0;
        if (y === stemBot) c = A0;
        put(x, y, c);
      }
    }

    // 全体のアウトラインを 1px 暗色で描く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 上昇ピークできらりと光る星
    if (rise <= -2) {
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      const sx = ax, sy = Math.max(5, headTop - 5);
      set(sx, sy, W);
      set(sx - 1, sy, A3); set(sx + 1, sy, A3);
      set(sx, sy - 1, A3); set(sx, sy + 1, A3);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_sort_asc_16bit;
},
function(){
const ui_sort_desc_16bit = (() => {
  // 降順並び替え 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const hex = (h) => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = hex("#251728");
  // 青い3段バー（長→中→短）
  const B0 = hex("#133375");
  const B1 = hex("#1d56b8");
  const B2 = hex("#3589ed");
  const B3 = hex("#78c3ff");
  const B4 = hex("#d1ecff");
  // 鮮やかなシアン青の下向き矢印
  const A0 = hex("#12487d");
  const A1 = hex("#1c76c2");
  const A2 = hex("#38b0ff");
  const A3 = hex("#8fe0ff");
  const W = hex("#f2fbff");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, y0 + r), y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  function drawBar(x0, y0, x1, y1, lit) {
    for (let y = y0 + 2; y <= y1 + 2; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inRR(x, y - 2, x0, y0, x1, y1, 3.0)) put(x, y, B0);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, 3.0)) continue;
        const ty = (y - y0) / (y1 - y0);
        let c = B2;
        if (lit > 0.65) {
          c = ty < 0.25 ? W : ty < 0.52 ? B4 : ty < 0.8 ? B3 : B2;
        } else if (lit > 0.25) {
          c = ty < 0.22 ? B4 : ty < 0.5 ? B3 : ty < 0.82 ? B2 : B1;
        } else {
          c = ty < 0.22 ? B3 : ty < 0.58 ? B2 : ty < 0.86 ? B1 : B0;
        }
        if (x === x0 + 1 && ty > 0.2 && ty < 0.72) c = lit > 0.5 ? W : B3;
        if (x === x1 - 1 && ty > 0.35) c = B1;
        put(x, y, c);
      }
    }
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const t = f / 36;
    const ph = t * Math.PI * 2;
    // 上の長い棒→中の棒→下の短い棒へ順に光る波
    const wave = t * 4.4;
    const pulseBar = (idx) => {
      const d = wave - idx;
      if (d >= 0 && d < 1.25) return Math.sin((d / 1.25) * Math.PI);
      return 0;
    };

    drawBar(7, 14, 38, 22, pulseBar(0)); // 長（上）
    drawBar(7, 29, 30, 37, pulseBar(1)); // 中（中）
    drawBar(7, 44, 21, 52, pulseBar(2)); // 短（下）

    // 右側の下向き矢印（すっと下降して滑らかに戻る）
    const drop = Math.round(Math.sin(ph) * 3.5);
    const arrowLit = 0.5 + 0.5 * Math.sin(ph - 0.8);
    const ax = 51;
    const stemTop = 14 + Math.round(drop * 0.65);
    const headBase = 38 + drop;
    const headTip = 52 + drop;

    // 立体厚み（下2px）
    for (let y = stemTop + 2; y <= headTip + 2; y++) {
      if (y < headBase + 2) {
        for (let x = ax - 4; x <= ax + 4; x++) put(x, y, A0);
      } else {
        const k = 1 - (y - (headBase + 2)) / (headTip - headBase);
        const hw = 1.5 + Math.max(0, k) * 9.0;
        for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) {
          put(x, y, A0);
        }
      }
    }

    // 矢印の丸頭シャフト
    for (let y = stemTop; y <= headBase; y++) {
      for (let x = ax - 4; x <= ax + 4; x++) {
        if (y === stemTop && Math.abs(x - ax) >= 4) continue;
        const u = (x - ax) / 4;
        let c = A2;
        if (y === stemTop) c = A3;
        else if (u < -0.45) c = arrowLit > 0.65 ? W : A3;
        else if (u < 0.1) c = arrowLit > 0.72 ? A3 : A2;
        else if (u < 0.6) c = A1;
        else c = A0;
        put(x, y, c);
      }
    }

    // 矢印の下向き頭部（三角形）
    for (let y = headBase; y <= headTip; y++) {
      const k = 1 - (y - headBase) / (headTip - headBase);
      const hw = 1.2 + k * 9.2;
      for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) {
        const u = (x - ax) / Math.max(1, hw);
        let c = A2;
        if (y === headBase && Math.abs(x - ax) > 4) c = A3;
        else if (arrowLit > 0.72 && (u < -0.22 || y > headTip - 4)) c = W;
        else if (u < -0.35) c = A3;
        else if (u > 0.45) c = A1;
        if (y >= headTip - 1) c = arrowLit > 0.6 ? A3 : A2;
        put(x, y, c);
      }
    }

    // 全体のアウトラインを 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 下降ピークできらりと光る星
    if (drop >= 2) {
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      const sx = ax, sy = Math.min(S - 6, headTip + 5);
      set(sx, sy, W);
      set(sx - 1, sy, A3); set(sx + 1, sy, A3);
      set(sx, sy - 1, A3); set(sx, sy + 1, A3);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_sort_desc_16bit;
},
function(){
const ui_pie_chart_16bit = (() => {
  // 円グラフ 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = pack("#251728");
  const W = pack("#f7fcff");
  // 4色の立体カラーランプ（暗い側面→影→標準→ハイライト）
  const BLUE = [pack("#133475"), pack("#1f5bb8"), pack("#358ef2"), pack("#7dc7ff")];
  const RED = [pack("#691220"), pack("#a8222f"), pack("#e64642"), pack("#ff8e7a")];
  const YEL = [pack("#7d4d0e"), pack("#bd8118"), pack("#f2bc2c"), pack("#ffea78")];
  const GRN = [pack("#13522f"), pack("#1f8c44"), pack("#44c958"), pack("#94ed8c")];

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  // 角度を [0, 2PI) に正規化
  const norm = (a) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  function sectorAt(ang) {
    // 0 = 右(3時), 時計回り
    // 青（最大扇形・右上〜右下）: 268° 〜 52° (幅144° = 40%)
    // 赤（下）: 52° 〜 132° (80° = 22%)
    // 黄（左下）: 132° 〜 198° (66° = 18%)
    // 緑（左上）: 198° 〜 268° (70° = 20%)
    const deg = norm(ang) * (180 / Math.PI);
    if (deg >= 268 || deg < 52) return 0; // 青
    if (deg < 132) return 1; // 赤
    if (deg < 198) return 2; // 黄
    return 3; // 緑
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 36) * Math.PI * 2;
    // 青い扇形が滑らかに外側へ飛び出して戻る
    const popEase = 0.5 - 0.5 * Math.cos(ph); // 0..1..0
    const popDist = 1.5 + popEase * 5.2;
    // 青い扇形の中心方向角（340° = 右上寄り）
    const blueAng = (-20 * Math.PI) / 180;
    const bOx = Math.cos(blueAng) * popDist;
    const bOy = Math.sin(blueAng) * popDist;

    const shine = -24 + ((f % 36) / 36) * 52;
    const cx = 31, cy = 35;
    const rx = 21.5, ry = 18.8; // わずかな3/4俯瞰の立体円グラフ
    const depth = 5;
    const ramps = [BLUE, RED, YEL, GRN];

    // 1. 本体3色（緑・黄・赤）の側面厚み → 表面
    const drawBasePie = (onlyBlue) => {
      const ox = onlyBlue ? bOx : 0;
      const oy = onlyBlue ? bOy : 0;

      // 立体側面（下方向へ depth 分）
      for (let d = depth; d >= 1; d--) {
        for (let y = Math.floor(cy + oy - ry); y <= Math.ceil(cy + oy + ry); y++) {
          for (let x = Math.floor(cx + ox - rx); x <= Math.ceil(cx + ox + rx); x++) {
            const ux = (x - (cx + ox)) / rx;
            const uy = (y - (cy + oy)) / ry;
            const rr = ux * ux + uy * uy;
            if (rr > 1.0) continue;
            const sec = sectorAt(Math.atan2(uy, ux));
            if (onlyBlue ? sec !== 0 : sec === 0) continue;
            // 側面は外縁だけ暗いトーン、境界がくっきり見えるように
            const c = d > 2 ? ramps[sec][0] : ramps[sec][1];
            put(x, y + d, c);
          }
        }
      }

      // 表面
      for (let y = Math.floor(cy + oy - ry); y <= Math.ceil(cy + oy + ry); y++) {
        for (let x = Math.floor(cx + ox - rx); x <= Math.ceil(cx + ox + rx); x++) {
          const ux = (x - (cx + ox)) / rx;
          const uy = (y - (cy + oy)) / ry;
          const rr = ux * ux + uy * uy;
          if (rr > 1.0) continue;
          const ang = Math.atan2(uy, ux);
          const sec = sectorAt(ang);
          if (onlyBlue ? sec !== 0 : sec === 0) continue;

          // 扇形同士の境目を薄い暗色で締めて読みやすくする
          const deg = norm(ang) * (180 / Math.PI);
          const nearBorder =
            Math.abs(deg - 268) < 2.3 || Math.abs(deg - 52) < 2.3 ||
            Math.abs(deg - 132) < 2.3 || Math.abs(deg - 198) < 2.3;

          const r = ramps[sec];
          let c = r[2];
          if (nearBorder) {
            c = r[0];
          } else {
            const light = -0.45 * ux - 0.55 * uy;
            if (rr > 0.85 && uy < 0) c = r[3];
            else if (light > 0.25) c = r[3];
            else if (light > -0.25) c = r[2];
            else c = r[1];
            if (rr > 0.88 && uy > 0.2) c = r[1];
          }

          // 青い扇形を滑らかに走る光沢
          if (onlyBlue && !nearBorder) {
            const diag = (x - (cx + ox)) + (y - (cy + oy)) * 0.7;
            if (Math.abs(diag - shine) < 2.4) c = W;
            else if (Math.abs(diag - shine) < 4.4) c = BLUE[3];
          }

          put(x, y, c);
        }
      }
    };

    // まず奥の本体の3色を描く
    drawBasePie(false);
    // 次に飛び出す大きな青い扇形を重ねる前に、青の切り口にも暗縁を付けるため mask チェック
    const baseMask = mask.slice();
    const blueMask = new Uint8Array(S * S);

    // 青の扇形だけを一時的に書き出して縁取りしてから重ねる
    const ox = bOx, oy = bOy;
    const blueCol = new Uint32Array(S * S);
    for (let d = depth; d >= 0; d--) {
      for (let y = Math.floor(cy + oy - ry); y <= Math.ceil(cy + oy + ry); y++) {
        for (let x = Math.floor(cx + ox - rx); x <= Math.ceil(cx + ox + rx); x++) {
          const ux = (x - (cx + ox)) / rx;
          const uy = (y - (cy + oy)) / ry;
          const rr = ux * ux + uy * uy;
          if (rr > 1.0) continue;
          const ang = Math.atan2(uy, ux);
          if (sectorAt(ang) !== 0) continue;
          const py = y + d;
          if (x < 2 || py < 2 || x >= S - 2 || py >= S - 2) continue;
          const idx = py * S + x;
          if (d > 0) {
            blueCol[idx] = d > 2 ? BLUE[0] : BLUE[1];
          } else {
            const light = -0.45 * ux - 0.55 * uy;
            let c = light > 0.2 ? BLUE[3] : light > -0.25 ? BLUE[2] : BLUE[1];
            if (rr > 0.85 && uy < 0.05) c = BLUE[3];
            const diag = (x - (cx + ox)) + (y - (cy + oy)) * 0.7;
            if (Math.abs(diag - shine) < 2.3) c = W;
            else if (Math.abs(diag - shine) < 4.5) c = BLUE[3];
            blueCol[idx] = c;
          }
          blueMask[idx] = 1;
        }
      }
    }

    // 本体の暗色アウトライン（青と重なる隙間に濃い輪郭を作る）
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - S] || baseMask[i + S]) {
          buf[i] = K;
        }
      }
    }
    // 青扇形の暗色アウトライン + 本体上書き
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (blueMask[i]) {
          buf[i] = blueCol[i];
          mask[i] = 1;
        } else if (blueMask[i - 1] || blueMask[i + 1] || blueMask[i - S] || blueMask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 飛び出したピーク時に右上にきらりスター
    if (popEase > 0.72) {
      const r = popEase > 0.9 ? 3 : 2;
      const sx = 56, sy = 14;
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      set(sx, sy, W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? BLUE[3] : W;
        set(sx - k, sy, c); set(sx + k, sy, c);
        set(sx, sy - k, c); set(sx, sy + k, c);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_pie_chart_16bit;
},
function(){
const ui_line_chart_up_16bit = (() => {
  // 上昇折れ線グラフ 12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const c32 = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
  };

  const K = c32("#251728");
  // 白いグラフ枠カード
  const C0 = c32("#7c8ca8");
  const C1 = c32("#b5c3db");
  const C2 = c32("#dfe8f5");
  const C3 = c32("#f5f9ff");
  const W = c32("#ffffff");
  // 薄い補助グリッド・軸
  const GR = c32("#d2def0");
  const AX = c32("#5c6d8a");
  // 鮮やかな緑の折れ線・矢印・ポイント
  const G0 = c32("#13522e");
  const G1 = c32("#208f43");
  const G2 = c32("#42cc58");
  const G3 = c32("#8ef282");
  const G4 = c32("#dcffd4");
  const MINT = c32("#dbf7df");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, y0 + r), y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  // 線分への最短距離と進行度 t(0..1)
  function segInfo(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
    return { d: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t };
  }

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const tAnim = f / 48;
    // 左から右へ折れ線上を流れる光のパルス
    const lightU = tAnim * 1.35; // 0..1.35
    // 頂点の丸ポイントと上昇矢印が到達後にぽんと弾む
    const peakHit = lightU > 0.72 && lightU < 1.25
      ? Math.sin(((lightU - 0.72) / 0.53) * Math.PI)
      : 0;
    const arrowLift = Math.round(peakHit * 2.5);

    const x0 = 9, y0 = 12, x1 = 57, y1 = 56;

    // 1. 白い丸角フレームカード（下に立体厚み）
    for (let y = y0; y <= y1 + 2; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y - 2, x0, y0, x1, y1, 5.0)) continue;
        put(x, y, x < 24 ? C1 : C0);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRR(x, y, x0, y0, x1, y1, 5.0)) continue;
        const inner = inRR(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, 2.5);
        if (!inner) {
          let c = C2;
          if (y <= y0 + 2) c = W;
          else if (x <= x0 + 2) c = C3;
          else if (y >= y1 - 2) c = C0;
          else c = C1;
          put(x, y, c);
        } else {
          // グラフ盤面の薄いグリッド線
          let c = (y < y0 + 7 || x < x0 + 7) ? W : C3;
          if ((y === 24 || y === 35 || y === 46) && x >= 15 && x <= 51) c = GR;
          if ((x === 24 || x === 34 || x === 44) && y >= 18 && y <= 49) c = GR;
          put(x, y, c);
        }
      }
    }

    // 折れ線の座標（右肩上がり）
    const pts = [
      [16, 46],
      [27, 36],
      [35, 40],
      [48, 22]
    ];

    // 折れ線の下側に爽やかな薄緑エリア塗り（視認性アップ）
    for (let x = 16; x <= 48; x++) {
      let lineY = 46;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (x >= a[0] && x <= b[0]) {
          const k = (x - a[0]) / Math.max(1, b[0] - a[0]);
          lineY = a[1] + k * (b[1] - a[1]);
          break;
        }
      }
      for (let y = Math.ceil(lineY); y <= 48; y++) {
        if ((x + y) % 2 === 0 || y < lineY + 4) {
          put(x, y, MINT);
        }
      }
    }

    // グラフのL字軸
    for (let y = 18; y <= 50; y++) put(14, y, AX);
    for (let x = 14; x <= 51; x++) put(x, 50, AX);

    // 2. 緑の折れ線（立体感ある濃緑影 + 鮮やかな緑本体 + 走る光）
    for (let y = 15; y <= 51; y++) {
      for (let x = 13; x <= 53; x++) {
        let bestD = 99, bestU = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const info = segInfo(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
          if (info.d < bestD) {
            bestD = info.d;
            bestU = (i + info.t) / (pts.length - 1);
          }
        }
        if (bestD <= 2.3) {
          const glow = Math.max(0, 1 - Math.abs(bestU - lightU) / 0.22);
          let c = G2;
          if (glow > 0.65) c = W;
          else if (glow > 0.28) c = G4;
          else if (bestD > 1.55) c = G0;
          else c = G2;
          put(x, y, c);
        } else if (bestD <= 3.1 && y > 22) {
          // 折れ線のすぐ下にさりげない陰影
          const infoBelow = segInfo(x, y - 1, pts[0][0], pts[0][1], pts[1][0], pts[1][1]);
          if (infoBelow.d <= 2.4 && x < 28) put(x, y, G1);
        }
      }
    }

    // 中間の折れ点小ドット
    for (let i = 0; i < 3; i++) {
      const [px, py] = pts[i];
      const u = i / 3;
      const lit = Math.abs(u - lightU) < 0.16;
      for (let yy = -3; yy <= 3; yy++) {
        for (let xx = -3; xx <= 3; xx++) {
          const d = Math.hypot(xx, yy);
          if (d <= 2.6) {
            put(px + xx, py + yy, d < 1.3 ? (lit ? W : G4) : G1);
          }
        }
      }
    }

    // 3. 頂点の大きな上昇矢印（右上へ伸びて弾む）
    const ax = 51 + Math.round(arrowLift * 0.4);
    const ay = 17 - arrowLift;
    const arrowMask = new Uint8Array(S * S);
    const setA = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
      buf[y * S + x] = c;
      mask[y * S + x] = 1;
      arrowMask[y * S + x] = 1;
    };
    // 右上向きのくっきりした三角形矢印頭
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        // 先端 (ax+4, ay-6) へ向かう斜め矢印
        const rx = dx * 0.65 - dy * 0.76;
        const ry = dx * 0.76 + dy * 0.65;
        // 矢印ローカル座標: u=先端(+方向), v=幅
        const u = dx * 0.62 - dy * 0.78;
        const v = dx * 0.78 + dy * 0.62;
        if (u >= -3.5 && u <= 6.2) {
          const hw = ((6.2 - u) / 9.7) * 6.8;
          if (Math.abs(v) <= hw) {
            let c = G2;
            if (peakHit > 0.5 && u > 1.5) c = W;
            else if (v < -1.0 || u > 3.2) c = G3;
            else if (v > 2.2) c = G1;
            if (u < -2.4) c = G0;
            setA(ax + dx, ay + dy, c);
          }
        }
      }
    }

    // 4. 頂点の丸いポイント（到達時にぽんと弾んで光る）
    const [tx, ty] = pts[3];
    const dotR = 4.2 + peakHit * 1.6;
    for (let y = Math.floor(ty - dotR - 2); y <= Math.ceil(ty + dotR + 2); y++) {
      for (let x = Math.floor(tx - dotR - 2); x <= Math.ceil(tx + dotR + 2); x++) {
        const d = Math.hypot(x - tx, y - ty);
        if (d <= dotR) {
          const ux = (x - tx) / dotR, uy = (y - ty) / dotR;
          let c = G2;
          if (d < dotR * 0.42) c = peakHit > 0.35 ? W : G4;
          else if (ux + uy < 0) c = G3;
          else if (d > dotR - 1.2) c = G0;
          else c = G1;
          put(x, y, c);
        } else if (d <= dotR + 1.1) {
          buf[y * S + x] = K;
        }
      }
    }

    // 5. 全体のアウトラインを 1px 暗色で引く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 6. 頂点到達時の右上のきらめき星
    if (peakHit > 0.45) {
      const r = peakHit > 0.8 ? 3 : 2;
      const sx = 59, sy = 9;
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
      };
      set(sx, sy, W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? G3 : W;
        set(sx - k, sy, c); set(sx + k, sy, c);
        set(sx, sy - k, c); set(sx, sy + k, c);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_line_chart_up_16bit;
},
function(){
const ui_cloud_error_16bit = (() => {
  // クラウド同期エラー 12fps・36コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);

  const pack = (hex) => {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  };

  const K = pack("#251728");
  // ふっくら白い雲（立体感のある青みグレー陰影）
  const C0 = pack("#7b8ead");
  const C1 = pack("#adc0dc");
  const C2 = pack("#d6e2f5");
  const C3 = pack("#f2f7ff");
  const W = pack("#ffffff");
  // 赤い警告丸と感嘆符
  const R0 = pack("#6b0f1f");
  const R1 = pack("#b51c2e");
  const R2 = pack("#f03c3c");
  const R3 = pack("#ff8070");
  const R4 = pack("#ffd6d1");

  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    buf[i] = c;
    mask[i] = 1;
  };

  function drawScene(f) {
    buf.fill(0);
    mask.fill(0);

    const ph = (f / 36) * Math.PI * 2;
    // 同期失敗を伝える雲の小さな震え（一瞬ブルッと揺れて落ち着くループ）
    let sx = 0, sy = 0;
    if (f >= 6 && f <= 13) {
      sx = f % 2 === 0 ? -2 : 2;
      sy = (f === 7 || f === 11) ? 1 : 0;
    } else if (f >= 14 && f <= 17) {
      sx = f % 2 === 0 ? -1 : 1;
    }

    // 雲を構成する4つのふっくらした丸 + 平らな底面
    const puffs = [
      { cx: 31, cy: 26, r: 13.5 }, // 上中央の大きなコブ
      { cx: 45, cy: 31, r: 10.6 }, // 右上のコブ
      { cx: 18, cy: 36, r: 10.2 }, // 左側のコブ
      { cx: 49, cy: 39, r: 9.8 }   // 右下のコブ
    ];

    // 1. 雲のシルエットと多段階のふっくら陰影
    for (let y = 10; y <= 52; y++) {
      for (let x = 6; x <= 62; x++) {
        const px = x - sx, py = y - sy;
        let inside = false;
        let minTop = 999;
        let nearOuter = 999;
        for (const p of puffs) {
          const d = Math.hypot(px - p.cx, py - p.cy);
          if (d <= p.r) {
            inside = true;
            minTop = Math.min(minTop, py - (p.cy - p.r));
            nearOuter = Math.min(nearOuter, p.r - d);
          }
        }
        // 底をきれいに整える横長のつなぎ部
        if (px >= 18 && px <= 49 && py >= 34 && py <= 48.5) {
          inside = true;
          minTop = Math.min(minTop, py - 24);
        }
        if (py > 48.5) inside = false;
        if (!inside) continue;

        let c = C3;
        if (py > 45.5) c = C0;
        else if (py > 42.5) c = C1;
        else if (py > 38.5) c = C2;
        else if (py < 24 && px < 42) c = W;
        else if (py < 30 && px < 30) c = W;
        else if (px > 48 && py > 29) c = C2;

        // もこもこ上部のハイライト弧
        for (const p of puffs) {
          const dx = px - p.cx, dy = py - p.cy;
          const d = Math.hypot(dx, dy);
          if (d <= p.r && d >= p.r - 2.6 && dy < -p.r * 0.28 && dx < p.r * 0.45) {
            c = W;
          }
        }
        // 中央コブの内側くびれにうっすら丸み影
        if (Math.hypot(px - 22, py - 30) < 3.2 && py > 29) c = C2;
        if (Math.hypot(px - 42, py - 28) < 2.8 && py > 27) c = C2;

        put(x, y, c);
      }
    }

    // 2. 雲全体のアウトラインを 1px 暗色で描く
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = K;
        }
      }
    }

    // 3. 中央の赤い丸の警告バッジ（脈打って目立つ）
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const bx = 34 + Math.round(sx * 0.5);
    const by = 41 + sy;
    const br = 11.4 + pulse * 1.1;

    for (let y = Math.floor(by - br - 2); y <= Math.ceil(by + br + 2); y++) {
      for (let x = Math.floor(bx - br - 2); x <= Math.ceil(bx + br + 2); x++) {
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        const d = Math.hypot(x - bx, y - by);
        if (d <= br) {
          const ux = (x - bx) / br, uy = (y - by) / br;
          let c = R2;
          const hl = Math.hypot(ux + 0.32, uy + 0.35);
          if (hl < 0.28) c = pulse > 0.5 ? R4 : R3;
          else if (ux + uy < 0.25) c = pulse > 0.65 ? R3 : R2;
          else if (d > br - 1.6 && ux + uy > 0) c = R0;
          else if (ux + uy > 0.65) c = R1;
          buf[y * S + x] = c;
        } else if (d <= br + 1.2) {
          buf[y * S + x] = K;
        }
      }
    }

    // 4. 赤丸の中に浮かぶくっきり白い感嘆符（！）
    const exMask = new Uint8Array(S * S);
    // 上のテーパー縦棒
    for (let y = by - 7; y <= by + 1; y++) {
      const t = (y - (by - 7)) / 8;
      const hw = 2.1 - t * 0.55;
      for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) {
          exMask[y * S + x] = 1;
          buf[y * S + x] = y >= by ? C2 : W;
        }
      }
    }
    // 下の丸ドット
    for (let y = by + 3; y <= by + 7; y++) {
      for (let x = bx - 2; x <= bx + 2; x++) {
        const d = Math.hypot(x - bx, y - (by + 5));
        if (d <= 2.05) {
          exMask[y * S + x] = 1;
          buf[y * S + x] = y >= by + 6 ? C2 : W;
        }
      }
    }
    // 白マークを赤から引き離す細い濃赤の縁取り
    for (let y = by - 8; y <= by + 8; y++) {
      for (let x = bx - 4; x <= bx + 4; x++) {
        const i = y * S + x;
        if (exMask[i]) continue;
        if (exMask[i - 1] || exMask[i + 1] || exMask[i - S] || exMask[i + S]) {
          buf[i] = R0;
        }
      }
    }

    // 5. 震え瞬間に雲の左右に浮かぶ小さなエラー振動アクセント
    if (f >= 6 && f <= 15) {
      const set = (x, y, c) => {
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(5, 29, R3); set(4, 32, R2);
      set(63, 29, R3); set(64, 32, R2);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    drawScene(f);
    out32.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_cloud_error_16bit;
}
]);
