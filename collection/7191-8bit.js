window.pixelBatch("7191-8bit",[
function(){
const red_laterite_cracked_bed_8bit = (() => {
  // 赤土のひび割れ乾季タイル　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const tmp = new Array(S * S);
  const over = [];

  const D0 = "#361211", D1 = "#592017";
  const T0 = "#782616", T1 = "#ad3e22", T2 = "#d45e31", T3 = "#eb8349", T4 = "#f7ad6a";
  const G0 = "#174f20", G1 = "#2d8f2f", G2 = "#60cf44", G3 = "#b4f576", G4 = "#ecffd1";
  const Y0 = "#ffe382", Y1 = "#ffffff";

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }
  function stamp(fn) {
    tmp.fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = K;
      }
    }
  }

  // ひび割れパターン（乾燥大地らしい連続した濃い亀裂網）
  const cracks = new Set([
    "9,6", "9,7", "9,8", "10,8", "11,9", "12,9", "13,8", "14,8", "15,8",
    "8,8", "7,9", "6,9", "5,10",
    "11,10", "11,11", "11,12", "10,12", "9,13",
    "12,11", "13,11", "14,12", "15,12",
    "6,11", "7,11", "8,11", "15,10", "16,10", "17,10"
  ]);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 1.1);
    const sweep = (f / P) * 26 - 3;

    grid.fill("");
    over.length = 0;

    // 1. 立体的で厚みのある乾燥赤土ブロック
    stamp((b) => {
      for (let x = 3; x <= 20; x++) {
        const dist = Math.abs(x - 11.5);
        const halfH = Math.max(0, Math.round(5.0 - dist * 0.56));
        const yTop = 10 - halfH;
        const yBot = 10 + halfH;
        // 上面（太陽に焼かれた赤茶のプレート＋濃いひび割れ）
        for (let y = yTop; y <= yBot; y++) {
          const isCrack = cracks.has(`${x},${y}`);
          let col;
          if (isCrack) {
            col = D0;
          } else if (y === yBot && x <= 11) {
            col = T4;
          } else if (y === yBot) {
            col = T2;
          } else {
            const glint = Math.abs((x + y * 0.7) - sweep) < 1.3;
            if (glint) col = T4;
            else if (y < 9 && x < 12) col = T3;
            else if (x > 14) col = T1;
            else col = (x * 3 + y * 5) % 4 === 0 ? T3 : T2;
          }
          px(b, x, y, col);
        }
        // 厚み側面（地層断面と縦ひび）
        const sideH = 5;
        for (let k = 1; k <= sideH; k++) {
          const y = yBot + k;
          const isLeft = x <= 11;
          const vertCrack = (x === 7 && k < 4) || (x === 11 && k > 1) || (x === 16 && k < 4);
          let col;
          if (vertCrack || k === sideH) col = D0;
          else if (k === 1) col = isLeft ? T1 : T0;
          else if (k === 3) col = isLeft ? T0 : D1;
          else col = isLeft ? D1 : D0;
          px(b, x, y, col);
        }
      }
      // 砂粒アクセント
      px(b, 8, 10, T4);
      px(b, 14, 11, T4);
    });

    // 2. 亀裂の隅からぴょこんと揺れる若緑の新芽
    stamp((b) => {
      const bx = 14, by = 8;
      // しなやかな茎
      px(b, bx, by, G1);
      px(b, bx + Math.round(sway * 0.4), by - 1, G2);
      px(b, bx + sway, by - 2, G2);
      px(b, bx + sway, by - 3, G2);
      // 左の若葉
      const tx = bx + sway, ty = by - 3;
      px(b, tx - 1, ty, G2);
      px(b, tx - 2, ty - 1, G3);
      px(b, tx - 3, ty - 1, G4);
      px(b, tx - 2, ty, G1);
      // 右の若葉
      px(b, tx + 1, ty - 1, G2);
      px(b, tx + 2, ty - 2, G3);
      px(b, tx + 3, ty - 2, G4);
      px(b, tx + 2, ty - 1, G1);
      px(b, bx + 1, by, G0);
    });

    // 乾いた光のチリ・新芽のきらめき
    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 24) % P) / P;
      if (k > 0.15 && k < 0.8) {
        const dx = 6 + i * 11 + Math.round(Math.sin(k * Math.PI * 2));
        const dy = 7 - Math.round(k * 4);
        dot(dx, dy, k < 0.45 ? Y1 : Y0);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!grid[i]) continue;
      ctx.fillStyle = grid[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return red_laterite_cracked_bed_8bit;
},
function(){
const wooden_balancing_acrobats_8bit = (() => {
  // 積み上げる曲芸師の木製人形　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const over = [];

  const W0 = "#59311b", W1 = "#8c542e", W2 = "#c2874d", W3 = "#e8bb82", W4 = "#fce4bd";
  const R0 = "#ab1d30", R1 = "#e03e47", R2 = "#ff877d";
  const B0 = "#1f4ca8", B1 = "#3b84eb", B2 = "#8ac8ff";
  const Y0 = "#cc8014", Y1 = "#f7be2a", Y2 = "#fff085";
  const G1 = "#ffe866", G2 = "#ffffff", P0 = "#f08c92";

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }

  function drawDoll(cx, botY, cDark, cMid, cLit, armOff, wideArms, hasPole, poleTilt) {
    // 両脚
    px(cx - 1, botY, W1);
    px(cx + 1, botY, W1);
    // 衣装チュニック胴体
    px(cx - 1, botY - 1, cMid); px(cx, botY - 1, cLit); px(cx + 1, botY - 1, cDark);
    px(cx - 1, botY - 2, cLit); px(cx, botY - 2, G1); px(cx + 1, botY - 2, cMid);
    // 広げて釣り合う両腕
    const span = wideArms ? 3 : 2;
    for (let i = 2; i <= span; i++) {
      px(cx - i, botY - 2 + (i === span ? armOff : 0), cMid);
      px(cx + i, botY - 2 - (i === span ? armOff : 0), cDark);
    }
    px(cx - span - 1, botY - 2 + armOff, W4);
    px(cx + span + 1, botY - 2 - armOff, W4);

    // 最上段のバランス棒と金球飾り
    if (hasPole) {
      for (let dx = -6; dx <= 6; dx++) {
        const py = botY - 2 + Math.round((dx / 6) * poleTilt);
        if (Math.abs(dx) === 6) {
          px(cx + dx, py, Y1);
          if (dx < 0) px(cx + dx, py - 1, Y2);
        } else if (Math.abs(dx) > 3) {
          px(cx + dx, py, W2);
        }
      }
    }

    // 可愛い木製こけし頭
    px(cx - 1, botY - 3, W3);
    px(cx, botY - 3, W4);
    px(cx + 1, botY - 3, W2);
    px(cx - 1, botY - 4, W4);
    px(cx, botY - 4, W3);
    px(cx + 1, botY - 4, W2);
    // 帽子アクセント
    px(cx - 1, botY - 5, cMid);
    px(cx, botY - 5, cLit);
    px(cx + 1, botY - 5, cDark);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const s0 = Math.sin(ph);
    const s1 = Math.sin(ph - 0.35);
    const s2 = Math.sin(ph - 0.7);
    const x1 = 11 + Math.round(s0 * 0.6);
    const x2 = 11 + Math.round(s1 * 1.3);
    const x3 = 11 + Math.round(s2 * 2.1);
    const poleTilt = Math.round(s2 * 1.5);

    grid.fill("");
    over.length = 0;

    // 1. ろくろ挽きの木製台座
    for (let x = 7; x <= 15; x++) {
      px(x, 20, x < 11 ? W2 : W1);
      px(x, 21, W0);
    }
    px(8, 20, G1); px(11, 20, G1); px(14, 20, G1);

    // 2. 下段：赤い衣装
    drawDoll(x1, 19, R0, R1, R2, s0 > 0.4 ? -1 : 0, true, false, 0);
    // ほっぺ・目の小さな印
    px(x1 - 1, 15, P0); px(x1 + 1, 15, P0);
    // 3. 中段：青い衣装
    drawDoll(x2, 14, B0, B1, B2, s1 < -0.4 ? -1 : 0, true, false, 0);
    // 4. 上段：黄色い衣装（バランス棒付き）
    drawDoll(x3, 9, Y0, Y1, Y2, 0, false, true, poleTilt);
    // 最上段の小さなとんがり帽子先
    px(x3, 3, Y1);
    px(x3, 4, Y2);

    // 揺れ頂点のきらめき
    if (Math.abs(s0) > 0.8) {
      const side = s0 > 0 ? 1 : -1;
      dot(x3 + side * 6, 4, G2);
      dot(x3 + side * 6, 3, G1);
    }

    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return wooden_balancing_acrobats_8bit;
},
function(){
const merchant_haggle_scale_8bit = (() => {
  // 売買交渉の金貨天秤アイコンUI　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);

  const B0 = "#0e1c47", B1 = "#19367a", B2 = "#2a56b8", B3 = "#4c88e8";
  const G0 = "#61360a", G1 = "#9e5f12", G2 = "#d9961c", G3 = "#f7c83b", G4 = "#fff08a", W = "#ffffff";
  const R0 = "#ad184a", R1 = "#eb3f76", R2 = "#ff99bc";

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const tilt = Math.round(Math.sin(ph) * 1.4);
    const sheen = (f / P) * 32 - 6;

    grid.fill("");

    // 1. 青い丸バッジ（外周は金縁ベゼル）
    const cx = 11.5, cy = 11.5;
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = (x - cx) / 8.8;
        const v = (y - cy) / 8.8;
        const r = Math.hypot(u, v);
        if (r > 1.0) continue;
        if (r > 0.85) {
          const lit = -u * 0.5 - v * 0.5;
          px(x, y, lit > 0.35 ? G4 : (lit > -0.15 ? G3 : (lit > -0.5 ? G2 : G1)));
        } else if (r > 0.74) {
          px(x, y, B0);
        } else {
          const band = Math.abs((x + y) - (8 + sheen)) < 1.8;
          if (band) px(x, y, B3);
          else if (r < 0.48) px(x, y, B2);
          else px(x, y, B1);
        }
      }
    }
    // 金縁の4点飾りハイライト
    px(11, 3, G4); px(12, 3, G4);
    px(3, 11, G4); px(20, 12, G2);

    // 2. 黄金の天秤支柱と台座
    px(9, 16, G2); px(10, 16, G3); px(11, 16, G4); px(12, 16, G3); px(13, 16, G2); px(14, 16, G1);
    px(10, 15, G2); px(11, 15, G3); px(12, 15, G2); px(13, 15, G1);
    for (let y = 7; y <= 14; y++) {
      px(11, y, G4);
      px(12, y, G2);
    }
    px(11, 6, W); px(12, 6, G3);

    // 3. 傾く横棒（左右端が交互に上下する）
    const ly = 8 - tilt;
    const ry = 8 + tilt;
    for (let x = 6; x <= 17; x++) {
      const s = (x - 6) / 11;
      const y = Math.round(ly + (ry - ly) * s);
      px(x, y, (x === 11 || x === 12) ? W : G3);
      if (x === 11 || x === 12) px(x, y + 1, G1);
    }

    // 4. 吊りひもと左皿（金貨の山）
    const lpy = ly + 5;
    px(6, ly + 1, G3); px(6, ly + 2, G2); px(6, ly + 3, G2);
    px(5, ly + 3, G2); px(7, ly + 3, G2);
    px(5, lpy - 1, G3); px(6, lpy - 1, G4); px(7, lpy - 1, G3);
    px(6, lpy - 2, G4);
    px(4, lpy, G2); px(5, lpy, G3); px(6, lpy, G4); px(7, lpy, G3); px(8, lpy, G1);
    px(5, lpy + 1, G0); px(6, lpy + 1, G1); px(7, lpy + 1, G0);

    // 5. 吊りひもと右皿（輝くルビー宝石）
    const rpy = ry + 5;
    px(17, ry + 1, G3); px(17, ry + 2, G2); px(17, ry + 3, G2);
    px(16, ry + 3, G2); px(18, ry + 3, G2);
    px(17, rpy - 3, R2);
    px(16, rpy - 2, R2); px(17, rpy - 2, W); px(18, rpy - 2, R1);
    px(16, rpy - 1, R1); px(17, rpy - 1, R1); px(18, rpy - 1, R0);
    px(15, rpy, G2); px(16, rpy, G3); px(17, rpy, G4); px(18, rpy, G3); px(19, rpy, G1);
    px(16, rpy + 1, G0); px(17, rpy + 1, G1); px(18, rpy + 1, G0);

    // きらめき
    if (f >= 6 && f <= 13) px(5, lpy - 2, W);
    if (f >= 28 && f <= 35) px(18, rpy - 3, W);

    // 濃い暗色1pxアウトライン
    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return merchant_haggle_scale_8bit;
},
function(){
const smart_aroma_nebulizer_8bit = (() => {
  // 水なし噴霧のガラス芳香器　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const mist = new Array(S * S);

  const W0 = "#422414", W1 = "#6b3c20", W2 = "#9c5e34", W3 = "#cc8c54";
  const B0 = "#b88225", B1 = "#f0c84d", B2 = "#fff3a6";
  const G0 = "#597599", G1 = "#95b8d9", G2 = "#d2ebfa", G3 = "#ffffff";
  const O0 = "#7548a8", O1 = "#a870e0", O2 = "#d4abfa", O3 = "#f2e3ff";
  const M0 = "#9170bd", M1 = "#b596de", M2 = "#dac4fa", M3 = "#f2e8ff";

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const glow = Math.sin(ph) > 0;

    grid.fill("");
    mist.fill("");

    // 1. 立ち昇るラベンダー色の香りミスト（柔らかな2段のS字ゆらぎ）
    for (let i = 0; i < 4; i++) {
      const u = ((f / P) + i / 4) % 1;
      const my = 7 - Math.round(u * 4.8);
      const mx = 11.5 + Math.sin(u * 6.0 - ph + i * 0.9) * (0.8 + u * 1.9);
      const col = u < 0.35 ? G3 : (u < 0.7 ? M3 : M2);
      px(mist, mx, my, col);
      if (u < 0.5 && i % 2 === 0) px(mist, mx + 1, my, M3);
    }

    // 2. 噴霧ノズル
    px(grid, 10, 8, G2); px(grid, 11, 8, G3); px(grid, 12, 8, G1); px(grid, 13, 8, G0);
    px(grid, 10, 9, G1); px(grid, 11, 9, G3); px(grid, 12, 9, G1); px(grid, 13, 9, G0);

    // 3. 丸いガラス瓶ボディ（オイル溜まりと細い噴霧管）
    for (let y = 10; y <= 16; y++) {
      const hw = (y === 10 || y === 16) ? 3 : 4;
      for (let dx = -hw; dx <= hw; dx++) {
        const x = 11 + dx;
        if (x < 7 || x > 16) continue;
        const wave = Math.sin(dx * 1.1 + ph * 2) > 0.2 ? 14 : 15;
        if (y >= wave && Math.abs(dx) < hw) {
          px(grid, x, y, y === wave ? O3 : (dx < 0 ? O2 : O1));
        } else if (dx === 0 && y >= 10 && y <= 15) {
          px(grid, x, y, y < 14 ? G3 : O3);
        } else if (dx <= -2 && y >= 11 && y <= 13) {
          px(grid, x, y, G3);
        } else if (dx > 2) {
          px(grid, x, y, G0);
        } else {
          const swirl = (y + Math.round(Math.sin(ph * 2))) % 3 === 0 && Math.abs(dx) <= 2;
          px(grid, x, y, swirl ? M3 : (dx < 0 ? G2 : G1));
        }
      }
    }
    px(grid, 15, 11, G2); px(grid, 15, 12, G1);
    px(grid, 8, 12, G3); px(grid, 8, 13, G3);

    // 4. 真鍮リングと木製台座
    for (let x = 7; x <= 16; x++) {
      px(grid, x, 16, x < 10 ? B2 : (x < 14 ? B1 : B0));
    }
    for (let y = 17; y <= 20; y++) {
      for (let x = 6; x <= 17; x++) {
        if (y === 20 && (x === 6 || x === 17)) continue;
        let col = x < 9 ? W3 : (x < 13 ? W2 : (x < 16 ? W1 : W0));
        if (y === 20) col = x < 11 ? W1 : W0;
        px(grid, x, y, col);
      }
    }
    // 呼吸するラベンダーLEDタッチボタン
    px(grid, 11, 18, glow ? G3 : O2);
    px(grid, 12, 18, glow ? M3 : O1);
    px(grid, 11, 19, B1); px(grid, 12, 19, B0);
    // 木目の小さな艶
    px(grid, 8, 17, W3); px(grid, 8, 18, W3);

    // 描画合成（ミストは柔らかな紫縁、本体は引き締まった暗色縁）
    const out = new Array(S * S).fill("");
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mist[i]) out[i] = mist[i];
        else if (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S]) out[i] = O0;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) out[i] = grid[i];
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    // きらめき1点
    if (f >= 12 && f <= 22) px(out, 15, 4, G3);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return smart_aroma_nebulizer_8bit;
},
function(){
const agility_ladder_floor_8bit = (() => {
  // ステップを刻む黄色いラダー　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const over = [];

  const Y0 = "#784909", Y1 = "#b87a10", Y2 = "#ebae1e", Y3 = "#ffd842", Y4 = "#fff59e";
  const F0 = "#54b8ed", F1 = "#9ee6ff", F2 = "#e0f8ff", W = "#ffffff";

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }
  function seg(x0, y0, x1, y1, c, sh) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      if (sh) px(x, y + 1, sh);
      px(x, y, c);
    }
  }

  // 斜めに敷かれた4マス分のラダー（左下→右上）
  const A0 = [3, 14], A1 = [15, 3];
  const B0 = [8, 19], B1 = [20, 8];
  function pt(u, v) {
    const lx = A0[0] + (A1[0] - A0[0]) * u;
    const ly = A0[1] + (A1[1] - A0[1]) * u;
    const rx = B0[0] + (B1[0] - B0[0]) * u;
    const ry = B0[1] + (B1[1] - B0[1]) * u;
    return [lx + (rx - lx) * v, ly + (ry - ly) * v];
  }

  const SEQ = [0, 1, 2, 3, 3, 2, 1, 0];
  const SIDE = [-1, 1, -1, 1, -1, 1, -1, 1];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const stepLen = 6;
    const stepIdx = Math.floor(f / stepLen);
    const local = (f % stepLen) / stepLen;

    grid.fill("");
    over.length = 0;

    // 1. サイドベルト（黄色＋濃い厚み影）
    seg(A0[0], A0[1], A1[0], A1[1], Y2, Y0);
    seg(B0[0], B0[1], B1[0], B1[1], Y2, Y0);

    // 2. 5本の平らな黄色い横桟（4マスを形成）
    for (let i = 0; i <= 4; i++) {
      const u = i / 4;
      const p0 = pt(u, 0), p1 = pt(u, 1);
      seg(p0[0], p0[1], p1[0], p1[1], i % 2 === 0 ? Y3 : Y2, Y1);
      px(p0[0], p0[1], Y4);
      px(p1[0], p1[1], Y4);
    }

    // 3. マスを跳び進む白い足跡の光
    const cellNow = SEQ[stepIdx % 8];
    const sideNow = SIDE[stepIdx % 8];
    const prevIdx = (stepIdx + 7) % 8;
    const cellPrev = SEQ[prevIdx];
    const sidePrev = SIDE[prevIdx];

    // ひとつ前の残像足跡
    if (local < 0.72) {
      const pp = pt((cellPrev + 0.5) / 4, 0.5 + sidePrev * 0.14);
      dot(Math.round(pp[0]), Math.round(pp[1]), F0);
      dot(Math.round(pp[0]) + 1, Math.round(pp[1]) - 1, F1);
    }

    // 現在の白い足跡（ぽんと跳ねて着地）
    const cp = pt((cellNow + 0.5) / 4, 0.5 + sideNow * 0.14);
    const hop = local > 0.15 && local < 0.7 ? -1 : 0;
    const cx = Math.round(cp[0]);
    const cy = Math.round(cp[1]) + hop;
    dot(cx, cy + 1, F2);
    dot(cx, cy, W);
    dot(cx + 1, cy - 1, W);
    dot(cx - 1, cy, F1);
    // 着地のきらめき粒
    if (local < 0.45) {
      dot(cx - 2, cy - 1, Y4);
      dot(cx + 2, cy + 1, F2);
    }

    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return agility_ladder_floor_8bit;
},
function(){
const vinyl_listening_console_8bit = (() => {
  // 脚付きレトロな音楽キャビネット　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const over = [];

  const W0 = "#422112", W1 = "#6e381a", W2 = "#a3582a", W3 = "#d18040", W4 = "#f0b06e";
  const F0 = "#6b5942", F1 = "#998265", F2 = "#c7b18e", F3 = "#ebe0c7", F4 = "#fff8eb";
  const B0 = "#b57e22", B1 = "#f0c243";
  const V0 = "#171626", V1 = "#2e2b45", V2 = "#504b70";
  const R0 = "#d63848", T0 = "#2da8a8", Y0 = "#f0c438";
  const N0 = "#36b8e8", N1 = "#9ee8ff", W = "#ffffff";
  const A0 = "#ff9e38", A1 = "#fff29e";

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const beat = Math.sin(ph * 2) > 0.35;
    const spin = Math.floor(f / 6) % 2;

    grid.fill("");
    over.length = 0;

    // 1. 細身の斜め木脚（真鍮キャップ付き）
    px(4, 17, W2); px(3, 18, W2); px(3, 19, W1); px(3, 20, B1);
    px(6, 17, W1); px(6, 18, W0);
    px(19, 17, W2); px(20, 18, W1); px(20, 19, W1); px(20, 20, B0);
    px(17, 17, W1); px(17, 18, W0);

    // 2. 天板の上のレコードプレーヤーと立て掛けジャケット
    for (let x = 5; x <= 12; x++) px(x, 8, x === 8 ? R0 : (x === (spin ? 6 : 11) ? V2 : V0));
    px(6, 7, V1); px(7, 7, V2); px(8, 7, R0); px(9, 7, V1); px(10, 7, V1); px(11, 7, V0);
    px(12, 7, B1); px(13, 8, F3);
    // ジャケット端
    px(15, 6, R0); px(16, 6, Y0); px(17, 6, Y0); px(18, 6, T0);
    px(15, 7, R0); px(16, 7, F4); px(17, 7, T0); px(18, 7, T0);
    px(15, 8, R0); px(16, 8, T0); px(17, 8, T0); px(18, 8, T0);

    // 3. キャビネット木枠本体
    for (let y = 9; y <= 16; y++) {
      for (let x = 3; x <= 20; x++) {
        let col = W2;
        if (y === 9) col = x < 16 ? W4 : W3;
        else if (y === 16) col = W0;
        else if (x === 3 || x === 20) col = W1;
        px(x, y, col);
      }
    }

    // 4. 左側：布張りスピーカー格子（音に合わせてわずかに弾む）
    for (let y = 11; y <= 15; y++) {
      for (let x = 5; x <= 11; x++) {
        const checker = (x + y) % 2 === 0;
        const center = x >= 7 && x <= 9 && y >= 12 && y <= 14;
        let col = checker ? F2 : F1;
        if (center) col = beat ? (checker ? F4 : F3) : (checker ? F3 : F2);
        else if (y === 15) col = F0;
        px(x, y, col);
      }
    }
    px(7, 15, B1); px(8, 15, B1); px(9, 15, B0);

    // 5. 右上：操作ダイヤルパネルとパイロットランプ
    for (let x = 13; x <= 18; x++) {
      px(x, 10, W0);
      px(x, 11, W0);
    }
    px(14, 11, B1); px(16, 11, B1);
    px(14, 10, F3); px(15, 10, R0); px(16, 10, F3);
    px(18, 10, beat ? A1 : A0);

    // 6. 右下：色とりどりのレコード収納棚
    const spines = [R0, F3, T0, Y0, N0, R0];
    for (let i = 0; i < spines.length; i++) {
      const sx = 13 + i;
      px(sx, 13, F4);
      px(sx, 14, spines[i]);
      px(sx, 15, spines[i]);
    }

    // 7. スピーカー布から揺れる振動波と浮遊音符（明るい背景でも映える濃青＋水色）
    const wavePhase = Math.floor(f / 12) % 2;
    if (wavePhase === 0) {
      dot(2, 12, N0); dot(1, 13, N1); dot(2, 14, N0);
    } else {
      dot(2, 11, N0); dot(1, 12, N0); dot(1, 14, N0); dot(2, 15, N0);
    }
    // 音符がふわりと上昇
    const n1 = (f / P) % 1;
    if (n1 < 0.85) {
      const ny = 6 - Math.round(n1 * 3.0);
      const nx = 4 + Math.round(Math.sin(n1 * Math.PI * 2));
      dot(nx, ny, K);
      dot(nx + 1, ny - 1, N0);
      dot(nx + 1, ny - 2, N0);
      dot(nx + 2, ny - 2, N1);
    }
    const n2 = ((f + 24) / P) % 1;
    if (n2 < 0.85) {
      const ny = 5 - Math.round(n2 * 2.5);
      const nx = 10 + Math.round(Math.sin(n2 * Math.PI * 2));
      dot(nx, ny, N0);
      dot(nx + 1, ny - 1, K);
      dot(nx + 1, ny - 2, N0);
    }

    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      out[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return vinyl_listening_console_8bit;
},
function(){
const glazed_azulejo_tile_8bit = (() => {
  // 青白幾何学の彩釉陶器タイル　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);

  const T0 = "#59281a", T1 = "#8f4529", T2 = "#c26c42";
  const W0 = "#adc2db", W1 = "#d6e4f5", W2 = "#eff5fc", W3 = "#ffffff";
  const B0 = "#0d1f59", B1 = "#183b94", B2 = "#285ec9", B3 = "#4f8ded", B4 = "#8ec4ff";

  // 16x16 正方形の青白星花パターン
  const pattern = [
    "01112..22..21110",
    "1B..W..11..W..B1",
    "1.W...1221...W.1",
    "1..W..1BB1..W..1",
    "2...1.2BB2.1...2",
    "....12B00B21....",
    ".112B0BWWB0B211.",
    ".12B0BW33WB0B21.",
    ".12B0BW33WB0B21.",
    ".112B0BWWB0B211.",
    "....12B00B21....",
    "2...1.2BB2.1...2",
    "1..W..1BB1..W..1",
    "1.W...1221...W.1",
    "1B..W..11..W..B1",
    "01112..22..21110"
  ];

  const cmap = {
    ".": W2, "W": W3, "0": B0, "1": B1, "2": B2, "B": B3, "3": B4
  };

  function px(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const glide = (f / P) * 40 - 8;
    const glide2 = glide - 3.5;

    grid.fill("");

    // 1. 素焼きテラコッタ側面（右下へ立体的に覗く厚み）
    for (let i = 5; i <= 20; i++) {
      px(19, i, i > 17 ? T1 : T2);
      px(20, i, i > 15 ? T0 : T1);
      px(i, 19, i > 17 ? T0 : T1);
      px(i, 20, T0);
    }

    // 2. 真っ白な正方形陶器面＋コバルトブルーの幾何学星花模様
    for (let j = 0; j < 16; j++) {
      for (let i = 0; i < 16; i++) {
        const ch = pattern[j][i];
        let col = cmap[ch] || W2;
        // 緩やかな釉薬のドーム陰影
        if (ch === "." && (i > 12 || j > 12)) col = W1;
        if (ch === "." && i > 13 && j > 13) col = W0;
        // 左上リムの白い艶
        if (ch === "1" && (i === 0 || j === 0)) col = B2;

        // 釉薬の上を滑る斜めの白ハイライト帯
        const d = i + j;
        if (Math.abs(d - glide) < 1.35) {
          col = W3;
        } else if (Math.abs(d - glide2) < 0.7) {
          col = ch === "." ? W3 : B4;
        }
        px(3 + i, 3 + j, col);
      }
    }
    // 縁の艶やかな左上エッジ
    px(4, 3, W3); px(3, 4, W3);
    // 交互にきらめく釉薬の星光
    if (f >= 6 && f <= 13) px(6, 5, W3);
    if (f >= 26 && f <= 33) px(15, 14, W3);

    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return glazed_azulejo_tile_8bit;
},
function(){
const riverside_boatbuilder_shed_8bit = (() => {
  // 木舟が覗く川辺の造船小屋　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);

  const R0 = "#1f2b3d", R1 = "#334966", R2 = "#4f6f91", R3 = "#7ca0c4", R4 = "#b5d2ed";
  const W0 = "#3d2417", W1 = "#664028", W2 = "#91603b", W3 = "#bd8958";
  const B0 = "#54260d", B1 = "#8c4514", B2 = "#cc701f", B3 = "#f5a642", B4 = "#ffe08c";
  const S0 = "#363c4a", S1 = "#5e677a", S2 = "#8f98ab", S3 = "#c7ced9";
  const A0 = "#1d5d7a", A1 = "#3694ba", A2 = "#82d4f0";
  const G0 = "#f08a1d", G1 = "#ffc947", G2 = "#fff09c", W = "#ffffff";
  const D0 = "#1c1317";

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const glow = Math.sin(ph * 2) > 0;
    const vaneCos = Math.cos(ph);
    const swing = Math.sin(ph) > 0.5 ? 1 : (Math.sin(ph) < -0.5 ? -1 : 0);

    grid.fill("");

    // 1. 川辺の石積み土台と小さな桟橋・川波
    for (let x = 4; x <= 19; x++) {
      px(x, 19, x % 3 === 0 ? S0 : S1);
      px(x, 20, x % 2 === 0 ? S1 : S2);
    }
    // 水面きらめき（左右両端）
    const wShift = Math.floor(f / 8) % 2;
    px(4, 20, wShift ? A2 : A1); px(5, 20, A0); px(6, 20, wShift ? A1 : A2);
    px(17, 20, wShift ? A2 : A1); px(18, 20, A0); px(19, 20, wShift ? A1 : A2);
    // 手前中央の小さな桟橋板
    for (let x = 9; x <= 14; x++) px(x, 20, x % 2 === 0 ? W3 : W2);

    // 2. 板張りの小屋本体
    for (let y = 11; y <= 18; y++) {
      for (let x = 5; x <= 18; x++) {
        px(x, y, x % 3 === 0 ? W1 : W2);
      }
    }
    // 大きく開いた両開き扉（左右外向き）
    for (let y = 13; y <= 18; y++) {
      px(3, y, y === 13 || y === 18 ? W0 : W2);
      px(4, y, y === 13 || y === 18 ? W0 : W3);
      px(19, y, y === 13 || y === 18 ? W0 : W2);
      px(20, y, y === 13 || y === 18 ? W0 : W1);
    }
    px(4, 14, S2); px(19, 14, S2);

    // 3. 大きな戸口の奥（温かく灯る作業空間）
    for (let y = 12; y <= 18; y++) {
      for (let x = 7; x <= 16; x++) {
        const d = Math.hypot((x - 11.5) / 5.5, (y - 13.5) / 5.5);
        px(x, y, d < (glow ? 0.85 : 0.65) ? (d < 0.45 ? B1 : B0) : D0);
      }
    }

    // 4. 戸口から顔を覗かせる作りかけの飴色木舟（暗い室内との境界でくっきり）
    for (let x = 8; x <= 15; x++) {
      px(x, 16, Math.abs(x - 11.5) < 2 ? B0 : B2);
      px(x, 17, x < 12 ? B3 : B2);
    }
    px(8, 15, D0); px(15, 15, D0);
    for (let x = 9; x <= 14; x++) {
      px(x, 18, x < 12 ? B3 : B1);
    }
    // 中央に突き出す鮮やかな船首材
    px(11, 15, B4); px(12, 15, B3);
    px(11, 16, B4); px(12, 16, B3);
    px(11, 17, B4); px(12, 17, B2);
    px(11, 18, B4); px(12, 18, B2);
    px(11, 19, B3); px(12, 19, B1);
    // 船縁ハイライト
    px(9, 16, B4); px(14, 16, B3);

    // 5. 青灰色の傾斜スレート板屋根
    for (let row = 0; row <= 6; row++) {
      const y = 5 + row;
      const hw = row + 2;
      for (let dx = -hw; dx <= hw; dx++) {
        const x = 11 + dx + (dx > 0 ? 1 : 0);
        if (x < 3 || x > 20) continue;
        let col = dx < 0 ? R3 : R1;
        if (dx === -hw) col = R4;
        else if (dx === hw) col = R0;
        else if (row % 2 === 1) col = dx < 0 ? R2 : R0;
        px(x, y, col);
      }
    }
    // 切妻の小丸窓（温かい灯り）
    px(11, 8, glow ? G2 : G1); px(12, 8, G1);
    px(11, 9, G1); px(12, 9, G0);

    // 6. 軒先に吊るされた温かな作業灯
    const lx = 11 + swing;
    px(lx, 12, glow ? W : G2);
    px(lx + 1, 12, glow ? G2 : G1);
    px(lx, 13, G1);

    // 7. 屋根頂の回転する風見矢
    px(11, 4, S2);
    const dir = vaneCos >= 0 ? 1 : -1;
    const len = Math.max(1, Math.round(Math.abs(vaneCos) * 2.5));
    for (let dx = -len; dx <= len; dx++) {
      px(11 + dx, 3, dx === 0 ? G2 : S3);
    }
    px(11 + dir * len, 2, G1);
    px(11 + dir * len, 4, G0);

    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return riverside_boatbuilder_shed_8bit;
},
function(){
const mercury_liquid_splash_fx_8bit = (() => {
  // 銀の水滴が王冠状に弾ける金属波　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);
  const tmp = new Array(S * S);
  const over = [];

  const M0 = "#242d42", M1 = "#3e4e6e", M2 = "#63789c", M3 = "#8ea6c7";
  const M4 = "#bacfe8", M5 = "#dfecfc", W = "#ffffff";
  const C0 = "#7fc2f7", C1 = "#c7bdff";

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    over.push([x, y, c]);
  }
  function stamp(fn) {
    tmp.fill("");
    fn(tmp);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) grid[i] = K;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const flare = Math.sin(ph) > 0.35 ? 1 : 0;

    grid.fill("");
    over.length = 0;

    // 1. 広がる鏡銀の水たまり＋同心波紋（幅18px以内に収め占有率83〜88%）
    stamp((b) => {
      for (let y = 16; y <= 20; y++) {
        for (let x = 4 - flare; x <= 19 + flare; x++) {
          const u = (x - 11.5) / (7.8 + flare);
          const v = (y - 18) / 2.2;
          const r = Math.hypot(u, v);
          if (r > 1.0) continue;
          const ring = Math.sin(r * 9 - ph * 2);
          if (r > 0.85 && v > 0.2) px(b, x, y, M0);
          else if (ring > 0.65) px(b, x, y, v < 0 ? W : C0);
          else px(b, x, y, v < 0 ? M4 : M2);
        }
      }
    });

    // 2. 奥側の暗い王冠内壁（ボウル奥の反り返り・中央隙間なし）
    stamp((b) => {
      for (let y = 11; y <= 16; y++) {
        const hw = Math.round(4.0 + (16 - y) * 0.55);
        for (let x = 11 - hw; x <= 12 + hw; x++) {
          const dx = x - 11.5;
          const peak = (Math.abs(dx) >= hw - 0.5 || Math.abs(Math.abs(dx) - 3) < 0.8 || Math.abs(dx) < 0.8) ? 10 : 12;
          if (y < peak) continue;
          px(b, x, y, y === peak ? M5 : (y < 14 ? M2 : M1));
        }
      }
    });

    // 3. 手前の鏡面クローム王冠（外へ跳ねる5本の峰と銀反射帯・中央隙間なし）
    const spikes = [
      [4 - flare, 10],
      [8, 9 - flare],
      [11, 11],
      [15, 9 - flare],
      [19 + flare, 10]
    ];
    stamp((b) => {
      for (let y = 10; y <= 18; y++) {
        const t = (18 - y) / 8;
        const hw = Math.round(4.6 + t * 3.2 + flare * 0.5);
        for (let x = 11 - hw; x <= 12 + hw; x++) {
          const u = (x - 11.5) / (hw + 0.5);
          const crown = Math.pow(Math.abs(Math.cos(u * Math.PI * 2.0)), 1.9);
          const dip = Math.cos(u * 1.4) * 1.5;
          const rimY = 12.6 + dip - crown * (3.1 + flare * 0.5);
          if (y < rimY) continue;
          if (y - rimY < 1.1) px(b, x, y, W);
          else if (Math.abs(y - 15) <= 0.6) px(b, x, y, M1);
          else if (u < -0.5 && y > 14) px(b, x, y, C1);
          else if (u > 0.4 && y > 14) px(b, x, y, C0);
          else if (u > -0.35 && u < -0.05 && y < 16) px(b, x, y, W);
          else px(b, x, y, y < 14 ? M5 : (y < 16 ? M3 : M4));
        }
      }
      // 冠の先端に結ぶ銀の玉
      for (let i = 0; i < spikes.length; i++) {
        const sx = spikes[i][0];
        const sy = spikes[i][1] + (i % 2 === 0 ? 0 : flare ? -1 : 0);
        px(b, sx, sy, W);
        px(b, sx, sy + 1, M4);
      }
    });

    // 4. 宙へ弾ける丸い鏡銀の雫（時間差でぽぽんと上昇）
    const drops = [
      [5, 8, -1, -4, 0],
      [8, 7, -1, -4, 12],
      [12, 6, 0, -3, 24],
      [15, 7, 1, -4, 36],
      [18, 8, 1, -4, 18]
    ];
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const k = ((f + d[4]) % P) / P;
      const dx = Math.round(d[0] + d[2] * k);
      const dy = Math.round(d[1] + d[3] * k + 6.5 * k * k);
      if (dy < 3 || dy > 11 || dx < 3 || dx > 20) continue;
      stamp((b) => {
        px(b, dx, dy, W);
        if (k < 0.55) {
          px(b, dx + 1, dy, M4);
          px(b, dx, dy + 1, C0);
          px(b, dx + 1, dy + 1, M2);
        }
      });
    }

    // 銀光のきらめき
    if (f >= 4 && f <= 11) dot(6, 7, W);
    if (f >= 22 && f <= 29) dot(17, 6, C0);
    if (f >= 38 && f <= 45) dot(12, 16, W);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!grid[i]) continue;
      ctx.fillStyle = grid[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    for (let i = 0; i < over.length; i++) {
      const p = over[i];
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return mercury_liquid_splash_fx_8bit;
},
function(){
const crystal_lattice_cube_8bit = (() => {
  // 球と棒で組んだ食塩の結晶格子　12fps・48コマ
  const S = 24, P = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const grid = new Array(S * S);

  const VR = ["#36125c", "#63229e", "#9945d9", "#cf87ff", "#f3dbff"];
  const GR = ["#0d4727", "#1a8042", "#39c25b", "#8af28c", "#dbffda"];
  const SR = ["#364459", "#697e9c", "#a8bdd6", "#edf5ff"];
  const Y0 = "#ffe866", W = "#ffffff";

  // 立方体8頂点（紫と緑がすべての辺で交互）
  const NODES = [];
  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        const kind = ((x + 1) / 2 + (y + 1) / 2 + (z + 1) / 2) % 2;
        NODES.push([x, y, z, kind]);
      }
    }
  }
  const EDGES = [];
  for (let i = 0; i < NODES.length; i++) {
    for (let j = i + 1; j < NODES.length; j++) {
      const a = NODES[i], b = NODES[j];
      const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
      if (d === 2) EDGES.push([i, j]);
    }
  }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    grid[y * S + x] = c;
  }

  function drawBall(cx, cy, r, ramp, lx, ly, dim) {
    const rad = Math.ceil(r);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r - 0.1) continue;
        const u = dx / r;
        const v = dy / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = 0.28 + 0.72 * Math.max(0, u * lx + v * ly + z * 0.7) + dim;
        const hx = u - lx * 0.52;
        const hy = v - ly * 0.52;
        let col;
        if (hx * hx + hy * hy < 0.24 && z > 0.45) col = ramp[4];
        else if (lit > 0.72) col = ramp[3];
        else if (lit > 0.48) col = ramp[2];
        else if (lit > 0.26) col = ramp[1];
        else col = ramp[0];
        px(cx + dx, cy + dy, col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = f / P * Math.PI * 2;
    const yaw = 0.62 + Math.sin(ph) * 0.34;
    const pitch = 0.48 + Math.cos(ph) * 0.18;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const lx = -0.45 + Math.cos(ph) * 0.26;
    const ly = -0.55 + Math.sin(ph) * 0.14;

    const half = 4.0;
    const pts = NODES.map((n) => {
      const x0 = n[0] * half, y0 = n[1] * half, z0 = n[2] * half;
      const x1 = x0 * cy - z0 * sy;
      const z1 = x0 * sy + z0 * cy;
      const y2 = y0 * cp - z1 * sp;
      const z2 = y0 * sp + z1 * cp;
      const persp = 36 / (36 - z2 * 0.85);
      return {
        sx: 11.5 + x1 * persp,
        sy: 11.5 + y2 * persp,
        z: z2,
        persp,
        kind: n[3]
      };
    });

    const items = [];
    for (let k = 0; k < EDGES.length; k++) {
      const e = EDGES[k];
      items.push({ t: 0, i: e[0], j: e[1], z: (pts[e[0]].z + pts[e[1]].z) / 2 });
    }
    for (let i = 0; i < pts.length; i++) {
      items.push({ t: 1, i, z: pts[i].z });
    }
    items.sort((a, b) => a.z - b.z);

    grid.fill("");

    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      if (it.t === 0) {
        const a = pts[it.i], b = pts[it.j];
        const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b.sx - a.sx), Math.abs(b.sy - a.sy))));
        const col = it.z > 1.2 ? SR[3] : (it.z > -1 ? SR[2] : SR[1]);
        for (let s = 0; s <= steps; s++) {
          const x = a.sx + (b.sx - a.sx) * s / steps;
          const y = a.sy + (b.sy - a.sy) * s / steps;
          px(x, y, col);
        }
      } else {
        const p = pts[it.i];
        const ramp = p.kind === 0 ? VR : GR;
        const baseR = p.kind === 0 ? 1.85 : 2.05;
        const dim = p.z > 1 ? 0.1 : (p.z < -1 ? -0.14 : 0);
        drawBall(Math.round(p.sx), Math.round(p.sy), baseR * p.persp, ramp, lx, ly, dim);
      }
    }

    // 巡る光沢の結晶きらめき
    if (f >= 6 && f <= 13) px(Math.round(pts[0].sx) - 1, Math.round(pts[0].sy) - 1, f < 10 ? W : Y0);
    if (f >= 28 && f <= 35) px(Math.round(pts[7].sx) - 1, Math.round(pts[7].sy) - 1, f < 32 ? W : Y0);

    ctx.clearRect(0, 0, S, S);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = K;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return crystal_lattice_cube_8bit;
}
]);
