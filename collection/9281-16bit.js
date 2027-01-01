window.pixelBatch("9281-16bit",[
function(){
const furn_cushion_pile_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const colorCache = {};

  function toU32(hex) {
    let v = colorCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colorCache[hex] = v;
    return v;
  }

  const C = {
    K: toU32(K),
    BL: [toU32("#2a5488"), toU32("#3f78b8"), toU32("#62a8e4"), toU32("#8fd0f8"), toU32("#c8ecff")],
    BP: toU32("#1e3d66"),
    BT: toU32("#e2f5ff"),
    YL: [toU32("#9e5d18"), toU32("#cc8a20"), toU32("#f0ba30"), toU32("#ffdd5c"), toU32("#fff3a8")],
    YP: toU32("#7c4612"),
    YT: toU32("#fff8cc"),
    RD: [toU32("#6e182d"), toU32("#a8243a"), toU32("#dc3c4b"), toU32("#f86b68"), toU32("#ffb2a8")],
    RP: toU32("#521122"),
    RT: toU32("#ffe0da"),
    GD: [toU32("#8f5616"), toU32("#d9982c"), toU32("#ffe070")],
    W: toU32("#fffefd"),
    SH: toU32("#1e1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function stampLayer(outline) {
    const o = outline || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) base[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawPillow(cx, cy, rx, ry, rot, ramp, pipeCol, stitchCol, sx, sy, hasTassels, hasButton, isTop) {
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);
    const irx = rx * sx;
    const iry = ry * sy;
    const R = Math.ceil(Math.max(irx, iry) * 1.45);
    const y0 = Math.max(2, Math.floor(cy - R));
    const y1 = Math.min(S - 3, Math.ceil(cy + R));
    const x0 = Math.max(2, Math.floor(cx - R));
    const x1 = Math.min(S - 3, Math.ceil(cx + R));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const lx = (dx * ca + dy * sa) / irx;
        const ly = (-dx * sa + dy * ca) / iry;
        const ax = Math.abs(lx);
        const ay = Math.abs(ly);
        const pinch = 0.08 * Math.pow(ax, 2) * Math.pow(ay, 2);
        const sxn = Math.pow(ax, 2.7);
        const syn = Math.pow(ay, 2.7);
        const dist = sxn + syn - pinch;
        if (dist > 1.0) continue;

        const r = Math.min(1, dist);
        const dome = Math.sqrt(Math.max(0, 1 - r * 0.92));
        const bx = Math.cos(rot) * lx - Math.sin(rot) * ly;
        const by = Math.sin(rot) * lx + Math.cos(rot) * ly;
        let light = 0.24 - 0.34 * bx - 0.42 * by + 0.56 * dome;

        if (isTop) {
          light += 0.07;
        }
        if (hasButton) {
          const bd = Math.hypot(lx * irx, (ly + 0.04) * iry);
          if (bd < 9.5) {
            const ang = Math.atan2(ly + 0.04, lx);
            const crease = Math.cos(ang * 4);
            light -= (1 - bd / 9.5) * 0.28 + Math.max(0, crease) * (1 - bd / 9.5) * 0.14;
          }
          if (bd < 2.2) {
            layer[y * S + x] = bd < 1.2 && lx < 0.05 && ly < 0 ? C.W : pipeCol;
            continue;
          }
        }

        // 側面と天面の厚み表現（ふっくらしたマチ）
        const lowerBand = ly > 0.36 && r < 0.96;
        if (lowerBand) {
          light -= (ly - 0.36) * 0.72;
        }

        // ステッチとパイピング
        if (r > 0.87) {
          layer[y * S + x] = ly < -0.15 && lx < 0.35 ? ramp[3] : pipeCol;
          continue;
        }
        const stitchBand = r > 0.73 && r < 0.82 && Math.abs(Math.sin((Math.atan2(ly, lx) + 0.4) * 14)) > 0.55;
        if (stitchBand && ly < 0.55) {
          layer[y * S + x] = stitchCol;
          continue;
        }

        // 柔らかなしわの筋（コーナー方向）
        const cornerPull = Math.abs(ax - ay);
        if (r > 0.45 && r < 0.78 && cornerPull < 0.14) {
          light -= (0.14 - cornerPull) * 0.9;
        }

        // 細かい織り目ドット（ディザ）
        const checker = ((x + y) & 1) === 0 ? 0.025 : -0.025;
        const lv = Math.max(0, Math.min(0.999, light + checker));
        let idx = Math.floor(lv * ramp.length);
        // 下部の角だけ深く締める
        if (ly > 0.62 && r > 0.65) idx = Math.max(0, idx - 1);
        layer[y * S + x] = ramp[idx];
      }
    }

    // 四隅のぷっくり角と小さな房タッセル
    if (hasTassels) {
      const corners = [[-0.92, -0.82], [0.92, -0.82], [-0.92, 0.82], [0.92, 0.82]];
      for (const [ux, uy] of corners) {
        const tx = cx + (ux * irx * ca - uy * iry * sa);
        const ty = cy + (ux * irx * sa + uy * iry * ca);
        const ddx = ux < 0 ? -1.4 : 1.4;
        const ddy = uy < 0 ? -0.6 : 1.0;
        px(layer, tx, ty, C.GD[1]);
        px(layer, tx + ddx, ty + ddy, C.GD[2]);
        px(layer, tx + ddx * 1.4, ty + ddy + 1, C.GD[1]);
        px(layer, tx + ddx * 1.2, ty + ddy + 2, C.GD[0]);
      }
    }

    // くぼみボタンのハイライトと穴
    if (hasButton) {
      const bx = cx - Math.sin(rot) * (-0.04 * iry);
      const by = cy + Math.cos(rot) * (-0.04 * iry);
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) {
          const d = i * i + j * j;
          if (d <= 3) px(layer, bx + i, by + j, d <= 1 ? (i < 0 && j < 0 ? ramp[4] : C.GD[2]) : C.GD[0]);
        }
      }
    }

    stampLayer(C.K);
  }

  // 一番下のクッションの角に付けた控えめな織りタグ
  function drawTag(x, y, colA, colB) {
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        px(layer, x + i, y + j, j === 1 ? colB : colA);
      }
    }
    stampLayer(C.K);
  }

  // ふっくら感を引き立てる柔らかなハイライト弧
  function drawSheen(cx, cy, rx, ry, rot, col) {
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);
    for (let a = 3.45; a <= 4.35; a += 0.08) {
      const ux = Math.cos(a) * rx;
      const uy = Math.sin(a) * ry;
      px(layer, cx + ux * ca - uy * sa, cy + ux * sa + uy * ca, col);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    base.fill(0);
    layer.fill(0);

    // 柔らかなぽよん弾み（下・中・上で位相をずらして連動）
    const b1 = Math.sin(ph);
    const b2 = Math.sin(ph - 0.85);
    const b3 = Math.sin(ph - 1.65);

    const sx1 = 1 + b1 * 0.045;
    const sy1 = 1 - b1 * 0.055;
    const y1 = 48 + Math.round(b1 * 1.1);

    const sx2 = 1 + b2 * 0.048;
    const sy2 = 1 - b2 * 0.058;
    const y2 = 34 + Math.round(b1 * 1.2 + b2 * 1.2);

    const sx3 = 1 + b3 * 0.052;
    const sy3 = 1 - b3 * 0.062;
    const y3 = 20 + Math.round(b1 * 1.0 + b2 * 1.4 + b3 * 1.6);

    // 床に落ちる柔らかな影（外郭なし）
    for (let y = 55; y <= 60; y++) {
      for (let x = 10; x <= 57; x++) {
        const u = (x - 33.5) / (23 + b1 * 1.2);
        const v = (y - 57.5) / 2.6;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 下段：水色クッション
    drawPillow(33, y1, 22, 10.5, -0.04, C.BL, C.BP, C.BT, sx1, sy1, true, false, false);
    drawSheen(31, y1 - 1, 14, 6.2, -0.04, C.BL[4]);

    // 下段と中段の接地影
    for (let x = 16; x <= 48; x++) {
      const sy = y2 + 9;
      if (sy >= 2 && sy < S - 2 && base[sy * S + x] && base[sy * S + x] !== C.K) {
        if (base[sy * S + x] === C.BL[2] || base[sy * S + x] === C.BL[3]) base[sy * S + x] = C.BL[0];
      }
    }

    // 中段：黄色クッション
    drawPillow(35, y2, 19.5, 9.8, 0.09, C.YL, C.YP, C.YT, sx2, sy2, false, true, false);
    drawSheen(33, y2 - 1, 12, 5.5, 0.09, C.YL[4]);

    // 上段：赤いクッション（くぼみボタン・タッセル付き）
    drawPillow(32, y3, 16.5, 9.2, -0.11, C.RD, C.RP, C.RT, sx3, sy3, true, true, true);
    drawSheen(30, y3 - 1, 9.8, 4.8, -0.11, C.RD[4]);

    // 弾みの頂点で控えめに瞬く小さな星粒
    const spark = f % 18;
    if (spark >= 3 && spark <= 8) {
      const r = spark <= 5 ? spark - 3 : 8 - spark;
      const sxp = spark < 9 && f < 18 ? 52 : 14;
      const syp = f < 18 ? 14 : 18;
      if (r >= 0) {
        px(base, sxp, syp, C.W);
        for (let k = 1; k <= r; k++) {
          const col = k === r ? C.YL[3] : C.W;
          px(base, sxp - k, syp, col);
          px(base, sxp + k, syp, col);
          px(base, sxp, syp - k, col);
          px(base, sxp, syp + k, col);
        }
      }
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_cushion_pile_16bit;
},
function(){
const furn_kotatsu_table_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#251728"),
    R: [hex("#5c1122"), hex("#8c1a2a"), hex("#bd2935"), hex("#e24a48"), hex("#f57a6c")],
    RC: [hex("#3e0d18"), hex("#6b1624"), hex("#8e202c")],
    GD: [hex("#7a4612"), hex("#c27e22"), hex("#f0be4a"), hex("#ffdf85")],
    CR: [hex("#b39370"), hex("#dfcaa8"), hex("#f8ebd2")],
    WD: [hex("#4d2515"), hex("#743b1e"), hex("#9e5529"), hex("#c5783a"), hex("#e09b54")],
    WT: [hex("#824420"), hex("#a85d2a"), hex("#cc7c3c"), hex("#e5a25b"), hex("#f4c27f")],
    BK: [hex("#4d2c12"), hex("#78481d"), hex("#a66b2e"), hex("#cf9246"), hex("#e8bc72")],
    OR: [hex("#a3380e"), hex("#d95c14"), hex("#f7881e"), hex("#ffbb38"), hex("#ffe68a")],
    LF: [hex("#1f5928"), hex("#3c8c38"), hex("#70be52")],
    W: hex("#fffefd"),
    SH: hex("#1f1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  function drawFuton(ph) {
    // 布団の下端から覗くこたつの短い木脚のシルエット影
    for (let y = 51; y <= 56; y++) {
      for (let x = 15; x <= 53; x++) {
        const u = (x - 34) / 20;
        const v = (y - 53.5) / 2.6;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 赤チェックのこたつ布団（ふっくら広がるドレープ）
    const topY = 26;
    const botY = 53;
    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / (botY - topY);
      const halfW = 16.5 + Math.pow(t, 0.72) * 8.2;
      const sway = Math.sin(ph + t * 1.4) * (0.35 + t * 0.7);
      const waveAmp = 0.55 + t * 1.25;
      for (let x = Math.floor(34 - halfW - 3); x <= Math.ceil(34 + halfW + 3); x++) {
        const nx = (x - (34 + sway)) / halfW;
        if (Math.abs(nx) > 1.03) continue;
        // 下端はふっくら波打つ裾
        const fold = Math.sin(nx * Math.PI * 3.1 + Math.sin(ph) * 0.25);
        const hemY = botY - 2.0 * Math.pow(Math.abs(nx), 2.4) + fold * waveAmp;
        if (y > hemY) continue;
        // 上部コーナー丸み
        if (t < 0.16 && Math.abs(nx) > 0.8 + t * 1.2) continue;

        // 格子柄チェック（曲面に合わせて少し歪ませる）
        const u = (nx * (1 + t * 0.48)) * 20;
        const v = (y - topY) * 1.08 + fold * 1.2;
        const mu = ((Math.floor(u) % 9) + 9) % 9;
        const mv = ((Math.floor(v) % 8) + 8) % 8;

        const isDarkBandX = mu >= 0 && mu <= 2;
        const isDarkBandY = mv >= 0 && mv <= 1;
        const isGoldLineX = mu === 5;
        const isGoldLineY = mv === 4;

        // 左上光＋ドレープの陰影
        let light = 0.46 - nx * 0.30 - (t - 0.35) * 0.34 + fold * 0.20;
        if (t < 0.14) light -= (0.14 - t) * 1.4; // 天板直下の落ち影
        if (y > hemY - 2.0) light -= 0.16;

        let col;
        if (isGoldLineX || isGoldLineY) {
          col = light > 0.56 ? C.CR[2] : light > 0.34 ? C.GD[2] : C.GD[1];
        } else if (isDarkBandX && isDarkBandY) {
          col = light > 0.52 ? C.RC[2] : light > 0.28 ? C.RC[1] : C.RC[0];
        } else if (isDarkBandX || isDarkBandY) {
          col = light > 0.54 ? C.R[2] : light > 0.32 ? C.R[1] : C.R[0];
        } else {
          const idx = Math.max(0, Math.min(4, Math.floor(light * 5)));
          col = C.R[idx];
        }

        // ふっくらステッチ縁（裾付近のキルト線）
        if (Math.abs(y - (hemY - 4)) < 0.65 && ((x + Math.round(ph * 0.5)) % 3 === 0)) {
          col = C.CR[1];
        }
        px(layer, x, y, col);
      }
    }
    flushLayer(C.K);
  }

  function drawTableTop() {
    // 厚みのある木製天板の側面
    for (let y = 26; y <= 32; y++) {
      const halfW = 21.2 - (y - 26) * 0.08;
      for (let x = Math.floor(34 - halfW); x <= Math.ceil(34 + halfW); x++) {
        const nx = (x - 34) / halfW;
        if (Math.abs(nx) > 0.99 && y > 30) continue;
        let idx = nx < -0.35 ? 3 : nx < 0.3 ? 2 : 1;
        if (y === 26 || y === 32) idx = Math.max(0, idx - 1);
        if (y === 27 && nx < 0.4) idx = Math.min(4, idx + 1);
        px(layer, x, y, C.WD[Math.max(0, Math.min(4, idx))]);
      }
    }

    // 遠近台形の木製天板上面（角丸）
    for (let y = 17; y <= 28; y++) {
      const t = (y - 17) / 11;
      const halfW = 16.5 + t * 4.8;
      for (let x = Math.floor(34 - halfW); x <= Math.ceil(34 + halfW); x++) {
        const nx = (x - 34) / halfW;
        if ((y === 17 && Math.abs(nx) > 0.86) || (y === 18 && Math.abs(nx) > 0.95)) continue;
        if ((y === 28 && Math.abs(nx) > 0.92) || (y === 27 && Math.abs(nx) > 0.98)) continue;
        const gWave = Math.sin(x * 0.22 + Math.sin(y * 0.65) * 1.8) + Math.sin(y * 1.35 + x * 0.06) * 0.9;
        let light = 0.68 - nx * 0.26 - t * 0.24 + (gWave > 0.8 ? -0.16 : gWave < -0.8 ? 0.10 : 0);
        // 天板フチの光沢ライン
        if (y === 18 || y === 27) light += y === 18 ? 0.18 : -0.15;
        if (x < 24 && y < 22 && gWave < 0.2) light += 0.12;
        const idx = Math.max(0, Math.min(4, Math.floor(light * 5)));
        px(layer, x, y, C.WT[idx]);
      }
    }
    flushLayer(C.K);
  }

  function drawMikan(cx, cy, rx, ry, shineShift) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d);
        let l = 0.22 - 0.45 * u - 0.52 * v + 0.62 * z;
        // 皮のつぶつぶ微細テクスチャ
        if (((x * 3 + y * 5) & 7) === 0 && d < 0.85) l -= 0.08;
        const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
        px(layer, x, y, C.OR[idx]);
      }
    }
    // つやつやハイライト
    px(layer, cx - rx * 0.38 + shineShift, cy - ry * 0.38, C.W);
    px(layer, cx - rx * 0.38 + 1 + shineShift, cy - ry * 0.38, C.OR[4]);
    // 緑の小さなヘタ
    px(layer, cx, cy - ry + 0.6, C.LF[0]);
    px(layer, cx - 1, cy - ry + 0.5, C.LF[1]);
    px(layer, cx + 1, cy - ry + 0.5, C.LF[2]);
    px(layer, cx, cy - ry - 0.3, C.LF[1]);
    flushLayer(C.K);
  }

  function drawBasket(ph) {
    // 竹かごの奥の縁
    for (let y = 14; y <= 23; y++) {
      const t = (y - 14) / 9;
      const halfW = 10.6 - Math.pow(t, 1.3) * 2.2;
      for (let x = Math.floor(34 - halfW); x <= Math.ceil(34 + halfW); x++) {
        const u = (x - 34) / halfW;
        if (y === 14 && Math.abs(u) > 0.82) continue;
        px(layer, x, y, y < 17 ? C.BK[1] : C.BK[0]);
      }
    }
    flushLayer(C.K);

    // みかん3個（奥の2個＋手前の1個＋てっぺんに1個）
    const sh = Math.sin(ph) > 0.55 ? 0 : 0;
    drawMikan(30, 15.2, 4.1, 3.6, sh);
    drawMikan(38.2, 15.2, 4.1, 3.6, -sh);
    drawMikan(34.2, 11.4, 4.1, 3.5, 0);

    // 竹かごの手前編み面
    for (let y = 17; y <= 24; y++) {
      const t = (y - 17) / 7;
      const halfW = 10.6 - Math.pow(t, 1.15) * 2.1;
      for (let x = Math.floor(34 - halfW); x <= Math.ceil(34 + halfW); x++) {
        const nx = (x - 34) / halfW;
        const weave = ((Math.floor(x / 2) + y) & 1) === 0;
        let l = 0.54 - nx * 0.28 - t * 0.26 + (weave ? 0.14 : -0.14);
        if (y === 17) l += 0.24; // フチ
        const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
        px(layer, x, y, C.BK[idx]);
      }
    }
    flushLayer(C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    base.fill(0);
    layer.fill(0);

    drawFuton(ph);
    drawTableTop();
    drawBasket(ph);

    // みかんの表面でキラッと光る小さな輝き
    const tw = f % 18;
    if (tw >= 2 && tw <= 6) {
      const r = tw <= 4 ? tw - 2 : 6 - tw;
      const gx = f < 18 ? 32 : 41;
      const gy = f < 18 ? 9 : 13;
      px(base, gx, gy, C.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.GD[3] : C.W;
        px(base, gx - k, gy, col);
        px(base, gx + k, gy, col);
        px(base, gx, gy - k, col);
        px(base, gx, gy + k, col);
      }
    }

    // 冬のぬくもりを感じさせる小さなきらめき粒（天板脇に控えめに）
    const p2 = (f + 9) % 36;
    if (p2 < 14) {
      const y = 39 - Math.floor(p2 / 2);
      const x = 57 + Math.round(Math.sin(p2 * 0.7));
      if (p2 % 4 < 2) px(base, x, y, C.GD[3]);
      else px(base, x, y, C.CR[2]);
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_kotatsu_table_16bit;
},
function(){
const app_oven_toaster_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#251728"),
    R: [hex("#5e1222"), hex("#961c2e"), hex("#cc2e3a"), hex("#ee514e"), hex("#ff8f7c"), hex("#ffd0c4")],
    SL: [hex("#383a4f"), hex("#636884"), hex("#9aa1be"), hex("#cfd6ea"), hex("#ffffff")],
    DK: [hex("#1f1a28"), hex("#362b3d"), hex("#54435c")],
    OV: [hex("#401616"), hex("#782210"), hex("#ba4212"), hex("#eb721c"), hex("#ffac38"), hex("#ffe27a")],
    CR: [hex("#5a2c14"), hex("#8c4a1d"), hex("#bc6e2c")],
    BR: [hex("#9e5c24"), hex("#cf8838"), hex("#efbb5f"), hex("#ffe39a")],
    GL: hex("#b8d8f0"),
    W: hex("#fffefd"),
    LP: [hex("#662010"), hex("#e86018"), hex("#ffba3a"), hex("#fff2a8")],
    GR: hex("#52e078"),
    SH: hex("#1d1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function rrect(buf, x0, y0, x1, y1, rad, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let dx = 0;
        let dy = 0;
        if (x < x0 + rad) dx = x0 + rad - x;
        else if (x > x1 - rad) dx = x - (x1 - rad);
        if (y < y0 + rad) dy = y0 + rad - y;
        else if (y > y1 - rad) dy = y - (y1 - rad);
        if (dx * dx + dy * dy > rad * rad) continue;
        px(buf, x, y, fn(x, y));
      }
    }
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  function drawToast(x0, y0, glow) {
    // 山型食パン（少し立体感）
    const w = 13;
    const h = 15;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let inside = false;
        if (j >= 4) {
          inside = i >= 1 && i <= w - 2;
        } else {
          const u = (i - (w - 1) / 2) / (w / 2);
          const v = (j - 4) / 4.2;
          inside = u * u + v * v <= 1;
        }
        if (!inside) continue;
        const edge = j === h - 1 || i === 1 || i === w - 2 || j === 0 || (j < 4 && (i === 0 || i === w - 1 || (j === 1 && (i < 3 || i > w - 4))));
        if (edge) {
          px(layer, x0 + i, y0 + j, j < 4 ? C.CR[2] : C.CR[glow > 0.5 ? 1 : 0]);
        } else {
          // 焼き色＋オレンジ照り返し
          const toasted = (j * 0.4 + Math.abs(i - 6) * 0.5) / 8;
          let idx = Math.floor((1 - toasted * 0.65 + glow * 0.35) * 3.4);
          if (i < 5 && j < 9) idx++;
          idx = Math.max(0, Math.min(3, idx));
          px(layer, x0 + i, y0 + j, C.BR[idx]);
        }
      }
    }
    // パンの中の焼き網焦げ筋
    for (let i = 3; i <= 9; i += 3) {
      px(layer, x0 + i, y0 + 10, C.CR[1]);
      px(layer, x0 + i, y0 + 11, C.CR[1]);
    }
    // 小さなバター片
    px(layer, x0 + 5, y0 + 7, C.OV[5]);
    px(layer, x0 + 6, y0 + 7, C.OV[5]);
    px(layer, x0 + 5, y0 + 8, C.OV[4]);
    px(layer, x0 + 6, y0 + 8, C.BR[2]);
    flushLayer(C.CR[0]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const glow2 = 0.5 + 0.5 * Math.sin(ph * 2);

    base.fill(0);
    layer.fill(0);

    // 設置影
    for (let y = 55; y <= 60; y++) {
      for (let x = 8; x <= 60; x++) {
        const u = (x - 34) / 26;
        const v = (y - 57.5) / 2.6;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // ゴム脚4本（手前2本・奥の角も少し見せる）
    for (const fx of [13, 51]) {
      rrect(layer, fx, 53, fx + 4, 57, 1, (x, y) => (y === 53 ? C.DK[0] : x === fx ? C.DK[2] : C.DK[1]));
    }
    flushLayer(C.K);

    // レトロボディの上面（少し見下ろした立体奥行き）
    for (let y = 14; y <= 23; y++) {
      const t = (y - 14) / 9;
      const x0 = Math.round(14 - t * 6);
      const x1 = Math.round(54 + t * 6);
      for (let x = x0; x <= x1; x++) {
        if (y === 14 && (x < x0 + 3 || x > x1 - 3)) continue;
        if (y === 15 && (x < x0 + 1 || x > x1 - 1)) continue;
        const nx = (x - 34) / ((x1 - x0) / 2);
        let idx = t < 0.35 ? 4 : t < 0.7 ? 3 : 2;
        if (nx < -0.35) idx++;
        if (nx > 0.5) idx--;
        // 上面の放熱スリット
        if (y >= 17 && y <= 19 && x >= 19 && x <= 44 && ((x - 19) % 4 < 2)) {
          px(layer, x, y, y === 17 ? C.R[0] : C.R[1]);
        } else {
          px(layer, x, y, C.R[Math.max(0, Math.min(5, idx))]);
        }
      }
    }

    // ボディ前面（丸みのあるレトロ赤筐体）
    rrect(layer, 8, 21, 60, 54, 5, (x, y) => {
      const nx = (x - 34) / 26;
      const ny = (y - 37) / 17;
      let idx = 3;
      if (ny < -0.68) idx = 4;
      if (ny < -0.82 && nx < 0.25) idx = 5;
      if (nx > 0.55) idx = 2;
      if (ny > 0.72) idx = 1;
      if (ny > 0.88) idx = 0;
      if (x === 9 || x === 10) idx = Math.max(idx, 4);
      // 扉の下のシルバーモールライン
      if (y === 48) return nx < -0.2 ? C.SL[4] : nx < 0.5 ? C.SL[2] : C.SL[1];
      if (y === 49) return C.R[0];
      return C.R[Math.max(0, Math.min(5, idx))];
    });
    flushLayer(C.K);

    // ガラス窓フレーム（銀色縁）
    rrect(layer, 12, 26, 46, 45, 3, (x, y) => {
      if (y === 26) return C.SL[3];
      if (x === 12) return C.SL[4];
      if (y === 45 || x === 46) return C.SL[1];
      return C.SL[2];
    });
    flushLayer(C.K);

    // 庫内（脈打つオレンジ光）
    for (let y = 28; y <= 43; y++) {
      for (let x = 14; x <= 44; x++) {
        const distTop = Math.abs(y - 30.5);
        const distBot = Math.abs(y - 42);
        const heat = Math.max(0, 1 - Math.min(distTop, distBot) / 7.5);
        const center = 1 - Math.abs(x - 29) / 21;
        const lv = heat * 0.55 + center * 0.35 + glow * 0.32;
        const idx = Math.max(0, Math.min(5, Math.floor(lv * 5.2)));
        px(base, x, y, C.OV[idx]);
      }
    }

    // 上部と下部の赤熱ヒーター管
    const hCol = glow > 0.55 ? C.OV[5] : C.OV[4];
    const hEdge = glow > 0.45 ? C.OV[4] : C.OV[3];
    for (let x = 15; x <= 43; x++) {
      base[30 * S + x] = x % 4 === 0 && glow2 > 0.5 ? C.W : hCol;
      base[31 * S + x] = hEdge;
      base[42 * S + x] = hCol;
    }

    // 奥の焼き食パン2枚
    drawToast(15, 29, glow);
    drawToast(30, 29, glow);

    // 手前の金属焼き網
    for (let x = 14; x <= 44; x++) {
      base[40 * S + x] = glow > 0.5 ? C.OV[4] : C.SL[2];
      base[41 * S + x] = C.DK[1];
    }
    for (let x = 16; x <= 42; x += 4) {
      base[39 * S + x] = C.SL[3];
      base[38 * S + x] = C.SL[1];
    }

    // ガラス斜め反射（シャープな16bitドット）
    for (let k = 0; k < 14; k++) {
      const gx = 16 + k;
      const gy = 41 - k;
      if (gx <= 43 && gy >= 29 && ((gx + gy) & 1) === 0) base[gy * S + gx] = C.GL;
      if (gx + 1 <= 43 && gy >= 29 && k > 2 && k < 11) base[gy * S + (gx + 1)] = C.W;
    }
    for (let k = 0; k < 7; k++) {
      const gx = 34 + k;
      const gy = 39 - k;
      if (gx <= 43 && gy >= 29 && ((gx + gy) & 1) === 1) base[gy * S + gx] = C.GL;
    }

    // 扉の持ち手ハンドル（銀色）
    rrect(layer, 15, 22, 43, 24, 1, (x, y) => (y === 22 ? C.SL[4] : y === 23 ? C.SL[2] : C.SL[0]));
    flushLayer(C.K);

    // 右側の操作パネル（文字なし：上ダイヤル、下ダイヤル、発光ランプ）
    rrect(layer, 49, 25, 57, 46, 2, (x, y) => (x === 49 ? C.R[0] : x === 57 ? C.R[1] : C.DK[1]));
    // ランプ（タイマー点灯：オレンジと緑の切り替え無しでオレンジが温かく光る）
    const lpCol = glow > 0.6 ? C.LP[3] : glow > 0.25 ? C.LP[2] : C.LP[1];
    px(layer, 53, 27, lpCol);
    px(layer, 54, 27, glow > 0.4 ? C.W : lpCol);
    px(layer, 53, 28, C.LP[1]);
    px(layer, 54, 28, lpCol);
    // 上ダイヤル（タイマー）
    const ang = -1.2 + Math.sin(ph) * 0.4;
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d = i * i + j * j;
        if (d > 10) continue;
        px(layer, 53 + i, 33 + j, d > 6 ? C.SL[1] : i < 0 && j < 0 ? C.SL[4] : C.SL[2]);
      }
    }
    px(layer, 53 + Math.round(Math.cos(ang) * 2), 33 + Math.round(Math.sin(ang) * 2), C.R[3]);
    px(layer, 53, 33, C.DK[0]);

    // 下ダイヤル（火力調整）
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d = i * i + j * j;
        if (d > 10) continue;
        px(layer, 53 + i, 42 + j, d > 6 ? C.SL[1] : i < 0 && j < 0 ? C.SL[4] : C.SL[2]);
      }
    }
    px(layer, 53 + 1, 42 - 1, C.OV[3]);
    px(layer, 53, 42, C.DK[0]);
    flushLayer(C.K);

    // 側面の小さな電源緑ランプ
    base[51 * S + 53] = glow > 0.3 ? C.GR : C.DK[2];
    base[51 * S + 54] = C.W;

    // 庫内上部の湯気/暖気のきらめき粒がほんのり上がる
    const hp = (f % 18);
    if (hp < 12) {
      const sy = 12 - Math.floor(hp / 3);
      const sx = 24 + (f < 18 ? 0 : 14) + Math.round(Math.sin(hp * 0.8));
      px(base, sx, sy, C.OV[4]);
      if (hp % 2 === 0) px(base, sx + 1, sy, C.OV[5]);
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_oven_toaster_16bit;
},
function(){
const app_blender_mixer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#251728"),
    WH: [hex("#788099"), hex("#adb5cb"), hex("#d8deee"), hex("#f0f4fa"), hex("#ffffff")],
    DK: [hex("#1f1a29"), hex("#39324a"), hex("#5e5573"), hex("#8c83a3")],
    SL: [hex("#4d566b"), hex("#7f8ca6"), hex("#bcc6dc"), hex("#ffffff")],
    GL: [hex("#7aa8c9"), hex("#aad4f0"), hex("#daf2ff"), hex("#ffffff")],
    OR: [hex("#9e300c"), hex("#d65312"), hex("#f57c1c"), hex("#ffa62b"), hex("#ffcf56"), hex("#fff0a8")],
    RD: [hex("#8f1c2e"), hex("#e03848"), hex("#ff7f7a")],
    GR: hex("#45d472"),
    SH: hex("#1d1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = f * Math.PI * 2 / 24;
    // モーター駆動の生き生きした1px揺れ（周期的）
    const vib = (f % 4 === 1) ? 1 : 0;
    const ox = 32;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 58; y <= 62; y++) {
      for (let x = 14; x <= 51; x++) {
        const u = (x - ox) / 18;
        const v = (y - 60) / 2.2;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 右横に少し伸びる電源コードの付け根
    for (let k = 0; k <= 8; k++) {
      const cx = 44 + k;
      const cy = 54 + Math.round(Math.sin(k * 0.45) * 1.5);
      px(layer, cx, cy, C.DK[1]);
      px(layer, cx, cy + 1, C.DK[0]);
    }
    flushLayer(C.K);

    // ゴム脚
    for (const fx of [20, 42]) {
      for (let y = 57; y <= 60; y++) {
        for (let x = fx; x <= fx + 4; x++) px(layer, x, y, y === 57 ? C.DK[0] : C.DK[1]);
      }
    }
    flushLayer(C.K);

    // 白い土台ボディ（台形ドーム）
    for (let y = 41; y <= 58; y++) {
      const t = (y - 41) / 17;
      const hw = 10.5 + Math.pow(t, 0.8) * 5.2;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        if (y === 58 && Math.abs(nx) > 0.94) continue;
        let l = 0.62 - nx * 0.36 - t * 0.14;
        if (y === 41 || y === 42) l -= 0.18; // 首元パッキンの落ち影
        if (y >= 55) l -= 0.16;
        const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
        px(layer, x, y, C.WH[idx]);
      }
    }
    // 首元の黒い接続リング
    for (let y = 39; y <= 42; y++) {
      for (let x = ox - 11; x <= ox + 11; x++) {
        const nx = (x - ox) / 11;
        px(layer, x, y, nx < -0.3 ? C.DK[3] : nx < 0.4 ? C.DK[1] : C.DK[0]);
      }
    }
    // 操作パネル（文字なし：赤い電源ボタン、白いスピードボタン2つ、緑LED）
    for (let y = 46; y <= 54; y++) {
      for (let x = ox - 7; x <= ox + 7; x++) {
        const nx = Math.abs(x - ox);
        if ((y === 46 || y === 54) && nx > 5) continue;
        px(layer, x, y, y === 46 ? C.DK[2] : C.DK[0]);
      }
    }
    // 赤丸スイッチ
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 5) px(layer, ox - 3 + i, 50 + j, j < 0 && i < 0 ? C.RD[2] : j > 0 ? C.RD[0] : C.RD[1]);
      }
    }
    // スピードボタン＆緑ランプ
    px(layer, ox + 2, 49, C.WH[4]);
    px(layer, ox + 3, 49, C.WH[2]);
    px(layer, ox + 2, 50, C.WH[1]);
    px(layer, ox + 3, 50, C.WH[0]);
    px(layer, ox + 5, 49, C.WH[3]);
    px(layer, ox + 5, 50, C.WH[1]);
    px(layer, ox + 2, 52, f % 6 < 3 ? C.GR : C.OR[4]);
    px(layer, ox + 3, 52, C.WH[4]);
    flushLayer(C.K);

    // 大きな持ち手ハンドル（ガラス容器の右側）
    for (let y = 16; y <= 37; y++) {
      const t = (y - 16) / 21;
      const arc = Math.sin(t * Math.PI);
      const xIn = ox + 12.2 - t * 2.2;
      const xOut = xIn + 3.2 + arc * 5.2;
      for (let x = Math.floor(xIn); x <= Math.ceil(xOut); x++) {
        const isHole = y >= 19 && y <= 34 && x < xOut - 3.1 && x > xIn + 1.0;
        if (isHole) continue;
        const isEdgeTop = y < 19;
        px(layer, x, y, isEdgeTop ? C.DK[3] : x > xOut - 2 ? C.DK[0] : C.DK[2]);
      }
    }
    // 左側注ぎ口の小さな嘴
    for (let y = 14; y <= 18; y++) {
      const w = 18 - y;
      for (let x = ox - 15 - w; x <= ox - 12; x++) {
        px(layer, x, y, y === 14 ? C.GL[3] : C.GL[1]);
      }
    }
    flushLayer(C.K);

    // 透明ガラスボトル＆勢いよく渦巻くオレンジジュース
    for (let y = 14; y <= 38; y++) {
      const t = (y - 14) / 24;
      const hw = 14.0 - Math.pow(t, 1.1) * 4.2;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        const isEdge = Math.abs(nx) > 0.87;
        if (isEdge) {
          px(layer, x, y, nx < 0 ? (y % 2 === 0 ? C.GL[3] : C.GL[2]) : C.GL[0]);
          continue;
        }

        // ジュースの波打つ液面（中央が渦で少し凹む）
        const wave = Math.sin(nx * 5.2 - ph * 2.0) * 1.4 + Math.cos(ph * 2.0 + nx * 2.5) * 0.9;
        const funnel = (1 - Math.min(1, Math.abs(nx) * 1.6)) * 3.0;
        const surfY = 19.5 + funnel + wave + (vib ? -0.4 : 0);

        if (y < surfY) {
          // 上の透明空間と飛び散るオレンジ飛沫
          const splash = Math.sin(x * 1.7 + ph * 3.0) > 0.86 && y > surfY - 4.0 && Math.abs(nx) < 0.72;
          if (splash) {
            px(layer, x, y, C.OR[4]);
          } else if (Math.abs(nx + 0.56) < 0.14) {
            px(layer, x, y, C.GL[3]);
          } else if (Math.abs(nx - 0.62) < 0.09) {
            px(layer, x, y, C.GL[2]);
          } else {
            px(layer, x, y, C.GL[1]);
          }
          continue;
        }

        // 渦巻きジュースのバンド（斜めにぐるぐる高速回転）
        const depth = (y - surfY) / Math.max(1, 38 - surfY);
        const swirl = Math.sin(nx * 4.5 + y * 0.55 - ph * 2.0) + Math.cos(nx * 3.2 - y * 0.4 + ph);
        let l = 0.45 - nx * 0.25 + swirl * 0.22 + (1 - depth) * 0.18;
        // 液面の白い泡リング
        if (y <= surfY + 1.8) {
          const foam = Math.sin(x * 1.3 - ph * 3.0) > -0.25;
          px(layer, x, y, foam ? C.OR[5] : C.OR[4]);
          continue;
        }
        // 飛び回る丸い気泡
        const b1 = Math.hypot(x - (ox + Math.sin(ph) * 5.5), y - (27 + Math.cos(ph) * 3.5));
        const b2 = Math.hypot(x - (ox - Math.sin(ph * 2) * 4.8), y - (32 - Math.cos(ph) * 2.5));
        if (b1 < 1.3 || b2 < 1.1) {
          px(layer, x, y, C.OR[5]);
          continue;
        }

        // ガラス越しの縦ハイライト反射
        if (nx > -0.66 && nx < -0.50 && y > 21 && y < 36) {
          px(layer, x, y, l > 0.5 ? C.GL[3] : C.GL[2]);
          continue;
        }
        // ボトル底の銀色回転刃チラ見え
        if (y >= 35 && Math.abs(nx) < 0.55) {
          const blade = Math.sin(ph * 4 + nx * 6) > 0.15;
          if (blade && y === 36) {
            px(layer, x, y, C.SL[3]);
            continue;
          }
          if (y === 37 && Math.abs(nx) < 0.35) {
            px(layer, x, y, C.SL[1]);
            continue;
          }
        }
        const idx = Math.max(0, Math.min(5, Math.floor(l * 5.8)));
        px(layer, x, y, C.OR[idx]);
      }
    }
    // 控えめな目盛り線（文字・数字なし）
    for (let y = 24; y <= 34; y += 5) {
      px(layer, ox - 5, y, C.GL[3]);
      px(layer, ox - 4, y, C.GL[2]);
    }
    flushLayer(C.K);

    // 濃いチャコールのフタ＋中央の透明キャップ
    for (let y = 9; y <= 14; y++) {
      const t = (y - 9) / 5;
      const hw = 10.5 + t * 4.5;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        px(layer, x, y, y === 9 ? C.DK[3] : nx < -0.3 ? C.DK[2] : nx < 0.5 ? C.DK[1] : C.DK[0]);
      }
    }
    for (let y = 6; y <= 9; y++) {
      for (let x = ox - 4; x <= ox + 4; x++) {
        const nx = (x - ox) / 4;
        px(layer, x, y, y === 6 || nx < -0.4 ? C.GL[3] : C.GL[1]);
      }
    }
    flushLayer(C.K);

    // 回転中の小さなきらめき
    if (f % 8 < 3) {
      const sy = 22 + (f % 8);
      px(base, ox - 9, sy, C.WH[4]);
      px(base, ox + 8, sy - 4, C.OR[5]);
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_blender_mixer_16bit;
},
function(){
const app_vacuum_canister_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#251728"),
    R: [hex("#5e1022"), hex("#961c30"), hex("#cf2e3e"), hex("#f05452"), hex("#ff8e7c"), hex("#ffd4ca")],
    DK: [hex("#1f1a29"), hex("#383148"), hex("#564d6b"), hex("#807596")],
    SL: [hex("#4d566b"), hex("#7e8ca6"), hex("#bcc6de"), hex("#ffffff")],
    SP: [hex("#74e0ff"), hex("#c7f6ff"), hex("#ffe675"), hex("#ffffff")],
    GR: hex("#52e078"),
    SH: hex("#1d1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  function drawCircle(buf, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r * r) px(buf, x, y, fn(dx, dy, r));
      }
    }
  }

  function drawSeg(buf, x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(buf, cx + dx, cy + dy, fn(dx, dy, t));
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const bob = Math.sin(ph) * 0.8;

    base.fill(0);
    layer.fill(0);

    // 接地影（本体側とヘッド側）
    for (let y = 52; y <= 57; y++) {
      for (let x = 28; x <= 61; x++) {
        const u = (x - 45) / 16;
        const v = (y - 54.5) / 2.6;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
      for (let x = 10; x <= 29; x++) {
        const u = (x - 19.5) / 9.5;
        const v = (y - 54.5) / 2.2;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 蛇腹ホース（左パイプ上からキャニスター前へゆったりアーチ）
    const p0x = 24, p0y = 24 + bob * 0.7;
    const p1x = 34, p1y = 14 - bob * 0.5;
    const p2x = 46, p2y = 15 + bob * 0.4;
    const p3x = 38, p3y = 39;
    const steps = 46;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const hx = u * u * u * p0x + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x;
      const hy = u * u * u * p0y + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y;
      const ridge = (i % 3 === 0);
      drawCircle(layer, hx, hy, ridge ? 2.6 : 2.1, (dx, dy) => {
        if (dy < -0.5) return ridge ? C.DK[3] : C.DK[1];
        if (dy > 0.8) return C.DK[0];
        return ridge ? C.DK[2] : C.DK[1];
      });
    }
    flushLayer(C.K);

    // 銀色伸縮パイプ＋握り手グリップ（左下へ斜めに降りる）
    drawSeg(layer, 23, 24 + bob * 0.7, 19, 49, 1.8, (dx, dy) => {
      if (dx < -0.4) return C.SL[3];
      if (dx < 0.7) return C.SL[2];
      return C.SL[0];
    });
    // 黒い握りグリップ
    drawSeg(layer, 25, 22 + bob * 0.7, 22, 29 + bob * 0.5, 2.3, (dx, dy) => (dx < -0.3 ? C.DK[3] : dy > 0.5 ? C.DK[0] : C.DK[1]));
    // 伸縮ロックリング
    drawCircle(layer, 21, 36 + bob * 0.3, 2.4, (dx, dy) => (dy < 0 ? C.R[3] : C.R[1]));
    flushLayer(C.K);

    // 吸い込みヘッド（赤アクセントのフロアノズル）
    for (let y = 47; y <= 53; y++) {
      const t = (y - 47) / 6;
      const x0 = 11 + (1 - t) * 4;
      const x1 = 27 - (1 - t) * 2;
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (y === 47 && x < x0 + 1) continue;
        if (y <= 49) px(layer, x, y, x < 18 ? C.R[4] : C.R[2]);
        else if (y === 50) px(layer, x, y, C.DK[2]);
        else px(layer, x, y, y === 53 ? C.DK[0] : C.DK[1]);
      }
    }
    // ヘッドの小さなタイヤとブラシ隙間
    px(layer, 24, 52, C.SL[2]);
    px(layer, 12, 52, C.DK[0]);
    px(layer, 13, 52, C.DK[0]);
    flushLayer(C.K);

    // キャニスター本体（赤い流線型の丸みボディ）
    for (let y = 30; y <= 50; y++) {
      for (let x = 31; x <= 60; x++) {
        const u = (x - 46) / 14.5;
        const v = (y - 42.5) / 10.5;
        // 左前が少し低く後ろがぷっくり高いシルエット
        const backBoost = u > 0 ? u * 0.16 : 0;
        const d = u * u + Math.pow(v + backBoost, 2);
        if (d > 1.04 || y > 49) continue;
        if (x < 33 && y < 38) continue;

        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
        let l = 0.25 - 0.38 * u - 0.56 * v + 0.56 * z;
        // 下端の濃い黒バンパーライン
        if (y >= 46) {
          px(layer, x, y, y === 46 ? C.DK[2] : x < 42 ? C.DK[1] : C.DK[0]);
          continue;
        }
        // 前側のホース接続口
        if (x <= 37 && y >= 37 && y <= 43) {
          px(layer, x, y, y < 40 ? C.DK[2] : C.DK[0]);
          continue;
        }
        // 背面の銀排気スリット
        if (x >= 52 && x <= 57 && y >= 36 && y <= 42 && y % 2 === 0) {
          px(layer, x, y, C.DK[0]);
          continue;
        }
        const idx = Math.max(0, Math.min(5, Math.floor(l * 5.8)));
        px(layer, x, y, C.R[idx]);
      }
    }
    // 本体のツヤハイライト弧
    for (let x = 37; x <= 48; x++) {
      px(layer, x, 34 + (x > 44 ? 1 : 0), C.R[5]);
    }
    // 本体の銀色大ボタン2つ＋緑電源ランプ
    drawCircle(layer, 45, 36, 2.5, (dx, dy) => (dx < 0 && dy < 0 ? C.SL[3] : dy > 0 ? C.SL[0] : C.SL[2]));
    drawCircle(layer, 51, 35, 1.8, (dx, dy) => (dy < 0 ? C.SL[3] : C.SL[1]));
    px(layer, 40, 38, f % 12 < 8 ? C.GR : C.R[4]);
    px(layer, 41, 38, C.SL[3]);
    flushLayer(C.K);

    // 大きな後ろタイヤ（銀ホイール）
    drawCircle(layer, 53, 49, 6.2, (dx, dy, r) => {
      const d = Math.hypot(dx, dy);
      if (d > r - 1.8) return dy < -1 ? C.DK[2] : C.DK[0];
      if (d > r - 3.6) return dx < 0 && dy < 0 ? C.SL[3] : C.SL[1];
      return C.DK[1];
    });
    // 前側の小さなキャスター車輪
    drawCircle(layer, 36, 51, 2.3, (dx, dy) => (dy < 0 ? C.DK[2] : C.DK[0]));
    flushLayer(C.K);

    // 吸い込み口へスーッと吸い込まれる小さなきらめき粒と風線
    const particles = [
      { off: 0, sx: 4, sy: 44, col: C.SP[0] },
      { off: 12, sx: 4, sy: 51, col: C.SP[2] },
      { off: 24, sx: 5, sy: 47, col: C.SP[3] },
      { off: 6, sx: 6, sy: 52, col: C.SP[1] }
    ];
    for (const p of particles) {
      const t = ((f + p.off) % 36) / 36;
      const ease = t * t;
      const x = Math.round(p.sx + (12 - p.sx) * ease);
      const y = Math.round(p.sy + (51 - p.sy) * ease + Math.sin(t * Math.PI * 2) * 0.8);
      if (t < 0.88) {
        px(base, x, y, p.col);
        if (t > 0.25 && t < 0.72) {
          px(base, x - 1, y, C.SP[1]);
          px(base, x + 1, y, C.SP[3]);
          px(base, x, y - 1, C.SP[1]);
          px(base, x, y + 1, C.SP[3]);
        }
      }
    }
    // 細い吸い込み風ドット線
    for (let k = 0; k < 2; k++) {
      const wt = ((f + k * 18) % 36) / 36;
      const x = Math.round(4 + wt * 8);
      const y = k === 0 ? 46 + Math.round(wt * 3) : 50;
      if (x <= 11) {
        px(base, x, y, C.SP[1]);
        px(base, x + 1, y, C.SP[3]);
      }
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_vacuum_canister_16bit;
},
function(){
const app_iron_steam_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#251728"),
    WH: [hex("#7a849e"), hex("#aeb7cc"), hex("#dbe2f0"), hex("#f2f6fc"), hex("#ffffff")],
    AQ: [hex("#246894"), hex("#3a92c4"), hex("#5ebce8"), hex("#96dcf8"), hex("#d2f4ff")],
    WT: [hex("#2a82b5"), hex("#52b6e6"), hex("#8ce0fc"), hex("#def8ff")],
    SL: [hex("#454c61"), hex("#76829e"), hex("#b2bed6"), hex("#e2e8f5"), hex("#ffffff")],
    DK: [hex("#292436"), hex("#474059")],
    ST: [hex("#9ea8c4"), hex("#dce8f7"), hex("#ffffff")],
    OR: hex("#ff9638"),
    GR: hex("#52e078"),
    SH: hex("#1d1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  function puff(cx, cy, r, edge) {
    const rr = r * r;
    const x0 = Math.max(2, Math.floor(cx - r - 1));
    const x1 = Math.min(S - 3, Math.ceil(cx + r + 1));
    const y0 = Math.max(2, Math.floor(cy - r - 1));
    const y1 = Math.min(S - 3, Math.ceil(cy + r + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= rr) {
          px(layer, x, y, dy < -r * 0.2 ? C.ST[2] : dy < r * 0.45 ? C.ST[1] : C.ST[0]);
        }
      }
    }
    if (edge) flushLayer(edge);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const bob = Math.round(Math.sin(ph) * 1.3);
    const tilt = Math.sin(ph) * 0.03;

    base.fill(0);
    layer.fill(0);

    // ふわっと立ち昇る背景スチーム蒸気（アイロン底面から左・下・右へぷしゅっと広がる雲）
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 4) % 36) / 36;
      const spread = (i - 4) * 5.2;
      const sx = 32 + spread * (0.65 + t * 0.55) + Math.sin(t * Math.PI * 2 + i) * 2.2;
      const sy = 45 + bob * 0.3 + Math.sin(t * Math.PI) * 6.5 - t * 3.0 + (Math.abs(i - 4) > 2 ? 1.5 : 0);
      const r = t < 0.18 ? 1.6 + t * 11 : t < 0.74 ? 3.6 - (t - 0.18) * 1.4 : 2.8 * (1 - (t - 0.74) / 0.26);
      if (r > 0.85) puff(sx, sy, r, false);
    }
    // 蒸気をまとめて縁取り（青灰の柔らかな輪郭）
    flushLayer(hex("#6f80a3"));

    // アイロン本体の座標オフセット
    const dy = bob - 2;

    // 銀色の分厚い底面ソールプレート（左がスッと尖る）
    for (let y = 41; y <= 46; y++) {
      const t = (y - 41) / 5;
      const xStart = Math.round(13 - t * 4.5);
      const xEnd = 56;
      for (let x = xStart; x <= xEnd; x++) {
        if (y === 46 && (x < xStart + 1 || x > xEnd - 1)) continue;
        const nx = (x - 32) / 24;
        let idx = y <= 42 ? 3 : y === 43 ? 2 : y === 44 ? 1 : 0;
        if (nx < -0.45 && y <= 43) idx = 4;
        if (y === 44 && (x === 17 || x === 24 || x === 32 || x === 40 || x === 48)) {
          px(layer, x, y + dy, C.DK[0]); // スチーム噴射穴
        } else {
          px(layer, x, y + dy, C.SL[idx]);
        }
      }
    }
    flushLayer(C.K);

    // 本体下段：白いベースカバー＋水色アクセント
    for (let y = 34; y <= 41; y++) {
      const t = (y - 34) / 7;
      const xStart = Math.round(21 - t * 9.5);
      const xEnd = Math.round(56 + t * 0.5);
      for (let x = xStart; x <= xEnd; x++) {
        const slopeTop = 41 - Math.pow((x - 11.5) / 45, 0.72) * 14;
        if (y < slopeTop && x < 42) continue;
        // 透明な水タンク窓（内部の水色水面が揺れる）
        if (x >= 22 && x <= 44 && y >= 35 && y <= 40) {
          const waveY = 37.2 + Math.sin(ph * 2 + x * 0.4) * 0.6;
          if (y < waveY) {
            px(layer, x, y + dy, x < 28 ? C.AQ[4] : C.AQ[3]);
          } else {
            px(layer, x, y + dy, y === Math.ceil(waveY) ? C.WT[3] : y > 39 ? C.WT[0] : C.WT[1]);
          }
          continue;
        }
        const nx = (x - 35) / 22;
        const idx = y === 34 ? 4 : y < 37 ? 3 : nx > 0.5 ? 1 : 2;
        px(layer, x, y + dy, C.WH[idx]);
      }
    }
    flushLayer(C.K);

    // 上部アーチハンドル（水色カバーと白い握り）
    for (let y = 16; y <= 39; y++) {
      for (let x = 18; x <= 57; x++) {
        const isRear = x >= 47 && y >= 22 && y <= 40 && (x <= 55 + (y - 22) * 0.08);
        const topCurve = 18.5 + Math.pow((x - 39) / 22, 2) * 13;
        const botCurve = topCurve + 6.5;
        const isArc = x >= 22 && x <= 55 && y >= topCurve && y <= botCurve;
        // ハンドル中央をくり抜く
        const inFront = x >= 19 && x <= 31 && y >= 28 - (x - 19) * 0.45 && y <= 38;
        if (!(isArc || isRear || inFront)) continue;
        // くり抜き窓
        if (x >= 27 && x <= 46 && y >= 25.5 && y <= 34.5) {
          const w1 = (x - 36.5) / 9.5;
          const w2 = (y - 30) / 4.8;
          if (w1 * w1 + w2 * w2 < 0.92) continue;
        }
        // 後端の丸い自立スタンド
        if (x > 55 && y > 37) continue;

        const isAquaBand = (isArc && y < botCurve - 1.6) || (x <= 26 && y < 34);
        if (isAquaBand) {
          const nx = (x - 38) / 20;
          let idx = 2;
          if (y < topCurve + 1.8) idx = 4;
          else if (y < topCurve + 3.2) idx = 3;
          else if (nx > 0.45) idx = 1;
          px(layer, x, y + dy + Math.round((x - 34) * tilt), C.AQ[idx]);
        } else {
          let idx = x < 34 ? 4 : x < 48 ? 3 : 2;
          if (y > 36) idx = Math.max(0, idx - 1);
          px(layer, x, y + dy, C.WH[idx]);
        }
      }
    }
    // 握り上のスチーム噴射丸ボタン＆スプレーノズル
    for (let x = 28; x <= 33; x++) {
      px(layer, x, 19 + dy, C.AQ[0]);
      px(layer, x, 18 + dy, x < 31 ? C.AQ[3] : C.AQ[2]);
    }
    px(layer, 22, 26 + dy, C.AQ[4]);
    px(layer, 21, 27 + dy, C.DK[0]); // スプレー穴
    // 温度調整ダイヤル＆ランプ
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 5) px(layer, 39 + i, 31 + j + dy, i < 0 && j < 0 ? C.WH[4] : C.SL[1]);
      }
    }
    px(layer, 49, 28 + dy, f % 12 < 6 ? C.OR : C.GR);
    px(layer, 50, 28 + dy, C.WH[4]);
    flushLayer(C.K);

    // ぷしゅっと横に散る蒸気のきらめき粒
    const sp = f % 12;
    if (sp < 8) {
      const px0 = 10 - sp;
      const py0 = 49 + dy - Math.floor(sp / 3);
      px(base, px0, py0, C.ST[2]);
      px(base, 54 + Math.floor(sp * 0.6), 47 + dy - Math.floor(sp / 2), C.ST[2]);
    }

    // 上部ハイライトの輝く粒
    if (f % 18 >= 4 && f % 18 <= 8) {
      px(base, 29, 23 + dy, C.WH[4]);
      px(base, 28, 23 + dy, C.AQ[4]);
      px(base, 30, 23 + dy, C.AQ[4]);
      px(base, 29, 22 + dy, C.AQ[4]);
      px(base, 29, 24 + dy, C.AQ[4]);
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_iron_steam_16bit;
},
function(){
const app_tv_flat_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#1d1424"),
    BZ: [hex("#161524"), hex("#262638"), hex("#3c3d56"), hex("#606380")],
    SL: [hex("#5c637a"), hex("#96a0bc"), hex("#d8e0f2"), hex("#ffffff")],
    SKY: [hex("#2f8de0"), hex("#48a8f2"), hex("#72c4fa"), hex("#a8e0ff"), hex("#d6f2ff")],
    HILL: [hex("#2a8248"), hex("#40aa56"), hex("#6cd06a")],
    RB: [
      hex("#f03e4d"),
      hex("#ff8828"),
      hex("#ffe042"),
      hex("#48d45c"),
      hex("#3cb0f8"),
      hex("#8c60ec")
    ],
    RBL: [
      hex("#ff8c96"),
      hex("#ffc27a"),
      hex("#fff4a0"),
      hex("#a0f5ac"),
      hex("#9cdfff"),
      hex("#cbb2ff")
    ],
    CL: [hex("#c6dff5"), hex("#eef7ff"), hex("#ffffff")],
    LED: [hex("#1e7844"), hex("#42de7c"), hex("#baffd2")],
    SH: hex("#1d1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  function drawCloud(buf, cx, cy, s) {
    const puffs = [
      [0, 0, 3.3 * s],
      [-3.1 * s, 1.0 * s, 2.5 * s],
      [3.1 * s, 1.1 * s, 2.4 * s],
      [1.2 * s, -1.3 * s, 2.2 * s]
    ];
    for (const [ox, oy, r] of puffs) {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const x = Math.round(cx + ox + dx);
            const y = Math.round(cy + oy + dy);
            if (x >= 9 && x <= 58 && y >= 17 && y <= 45) {
              buf[y * S + x] = dy > 1 ? C.CL[0] : dy > -1 ? C.CL[1] : C.CL[2];
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;

    base.fill(0);
    layer.fill(0);

    // テレビ下の柔らかな接地影
    for (let y = 55; y <= 59; y++) {
      for (let x = 13; x <= 54; x++) {
        const u = (x - 33.5) / 21;
        const v = (y - 57) / 2.2;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // スタイリッシュな八の字スタンド脚＋中央支柱
    for (let y = 49; y <= 54; y++) {
      for (let x = 30; x <= 37; x++) px(layer, x, y, x < 33 ? C.BZ[2] : C.BZ[0]);
    }
    for (let y = 53; y <= 56; y++) {
      const t = (y - 53) / 3;
      const spread = 12 + t * 5;
      for (let x = Math.floor(34 - spread); x <= Math.ceil(34 + spread); x++) {
        if (y === 56 && Math.abs(x - 34) > spread - 1) continue;
        px(layer, x, y, y === 53 ? C.SL[1] : y === 54 ? C.BZ[2] : C.BZ[0]);
      }
    }
    flushLayer(C.K);

    // テレビ本体のわずかな奥行き側面（上辺と右辺）
    for (let x = 8; x <= 60; x++) px(layer, x, 13, C.BZ[3]);
    for (let y = 13; y <= 48; y++) px(layer, 60, y, C.BZ[0]);

    // 黒いスリムベゼル筐体
    for (let y = 14; y <= 49; y++) {
      for (let x = 6; x <= 59; x++) {
        const corner = (y === 14 || y === 49) && (x === 6 || x === 59);
        if (corner) continue;
        let col = C.BZ[1];
        if (y === 14 || x === 6) col = C.BZ[3];
        else if (y === 49 || x === 59) col = C.BZ[0];
        else if (y >= 46) col = y === 46 ? C.BZ[2] : C.BZ[1];
        px(layer, x, y, col);
      }
    }
    flushLayer(C.K);

    // 下ベゼル中央のシルバーアクセント＋緑に脈打つ電源ランプ
    for (let x = 29; x <= 38; x++) px(base, x, 47, x < 34 ? C.SL[2] : C.SL[0]);
    const ledPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    px(base, 53, 47, ledPulse > 0.45 ? C.LED[1] : C.LED[0]);
    px(base, 54, 47, ledPulse > 0.6 ? C.LED[2] : C.LED[1]);

    // 液晶画面（青空＋虹＋もくもく雲＋緑の丘）
    const sx0 = 9, sy0 = 17, sx1 = 56, sy1 = 44;
    const shimmer = (f / 36) * 1.4 - 0.2;
    for (let y = sy0; y <= sy1; y++) {
      const ty = (y - sy0) / (sy1 - sy0);
      const skyIdx = Math.max(0, Math.min(4, Math.floor(ty * 4.8)));
      for (let x = sx0; x <= sx1; x++) {
        // 画面の青空グラデーション
        let col = C.SKY[skyIdx];

        // 大きくかかる7色（6色バンド）の虹のアーチ
        const dx = x - 33;
        const dy = y - 41.5;
        const dist = Math.hypot(dx, dy);
        if (dist >= 11.2 && dist <= 20.8 && y <= 41) {
          const band = Math.floor((20.8 - dist) / 1.6);
          if (band >= 0 && band < 6) {
            const ang = Math.atan2(-dy, dx) / Math.PI; // 0..1
            const isGlint = Math.abs((1 - ang) - shimmer) < 0.08;
            col = isGlint ? C.RBL[band] : C.RB[band];
          }
        }
        base[y * S + x] = col;
      }
    }

    // ゆっくり漂う白い雲2つ
    const c1x = 18 + Math.round(Math.sin(ph) * 2.5);
    const c2x = 47 - Math.round(Math.sin(ph) * 2.0);
    drawCloud(base, c1x, 24, 0.95);
    drawCloud(base, c2x, 29, 0.85);

    // 画面下部のなだらかな緑の丘
    for (let x = sx0; x <= sx1; x++) {
      const h1 = 38.5 + Math.sin((x - 10) * 0.11) * 2.8;
      const h2 = 40.5 + Math.cos((x - 12) * 0.13) * 2.2;
      for (let y = sy0; y <= sy1; y++) {
        if (y >= h2) base[y * S + x] = y === Math.ceil(h2) ? C.HILL[2] : y > 42 ? C.HILL[0] : C.HILL[1];
        else if (y >= h1) base[y * S + x] = y === Math.ceil(h1) ? C.HILL[2] : C.HILL[1];
      }
    }

    // 虹のキラキラ星粒
    const sIdx = f % 18;
    if (sIdx >= 2 && sIdx <= 7) {
      const r = sIdx <= 4 ? sIdx - 2 : 7 - sIdx;
      const gx = f < 18 ? 24 : 41;
      const gy = f < 18 ? 23 : 24;
      px(base, gx, gy, C.SL[3]);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.RBL[2] : C.SL[3];
        if (gx - k >= sx0) px(base, gx - k, gy, col);
        if (gx + k <= sx1) px(base, gx + k, gy, col);
        if (gy - k >= sy0) px(base, gx, gy - k, col);
        if (gy + k <= sy1) px(base, gx, gy + k, col);
      }
    }

    // 画面の左上ガラス光沢ライン（シャープなドット）
    for (let k = 0; k < 12; k++) {
      const gx = 10 + k;
      const gy = 28 - k;
      if (gx >= sx0 && gy >= sy0 && ((k & 1) === 0)) base[gy * S + gx] = C.CL[2];
    }

    // テレビ画面外周の引き締めインナーライン
    for (let x = sx0; x <= sx1; x++) {
      base[sy0 * S + x] = C.BZ[0];
      base[sy1 * S + x] = C.BZ[0];
    }
    for (let y = sy0; y <= sy1; y++) {
      base[y * S + sx0] = C.BZ[0];
      base[y * S + sx1] = C.BZ[0];
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_tv_flat_16bit;
},
function(){
const app_halogen_heater_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#251728"),
    WH: [hex("#7a829c"), hex("#adb5cb"), hex("#d8dfef"), hex("#f0f4fa"), hex("#ffffff")],
    SL: [hex("#4d4d63"), hex("#7c7d96"), hex("#b5b8cc"), hex("#eceef5")],
    HT: [
      hex("#521b18"),
      hex("#8c2818"),
      hex("#c94218"),
      hex("#f26f20"),
      hex("#ffa834"),
      hex("#ffdb66"),
      hex("#fff5bd"),
      hex("#ffffff")
    ],
    RD: hex("#e83c40"),
    DK: hex("#322a40"),
    SH: hex("#1d1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const pulse = 0.5 + 0.5 * Math.sin(ph);

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 57; y <= 62; y++) {
      for (let x = 15; x <= 53; x++) {
        const u = (x - 34) / 19;
        const v = (y - 59.5) / 2.4;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 下部の丸みのある白い台座ベース
    for (let y = 49; y <= 59; y++) {
      const t = (y - 49) / 10;
      const hw = 14.5 + Math.sin(Math.min(1, t * 1.2) * Math.PI / 2) * 4.5;
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const nx = (x - 34) / hw;
        if (y === 49 && Math.abs(nx) > 0.72) continue;
        if (y === 59 && Math.abs(nx) > 0.88) continue;
        let l = 0.65 - nx * 0.28 - t * 0.36;
        if (y === 50 || y === 51) l += 0.16;
        const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
        px(layer, x, y, C.WH[idx]);
      }
    }
    // 台座前面のダイヤル＋赤い通電ランプ
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 5) px(layer, 34 + i, 54 + j, j < 0 && i < 0 ? C.SL[3] : j > 0 ? C.SL[0] : C.SL[2]);
      }
    }
    px(layer, 34, 53, C.DK);
    px(layer, 27, 54, pulse > 0.3 ? C.RD : C.HT[1]);
    px(layer, 27, 53, pulse > 0.5 ? C.HT[6] : C.RD);
    px(layer, 41, 54, C.SL[1]);
    px(layer, 42, 54, C.SL[2]);
    flushLayer(C.K);

    // 支柱ネック
    for (let y = 41; y <= 50; y++) {
      for (let x = 29; x <= 39; x++) {
        const nx = (x - 34) / 5;
        px(layer, x, y, nx < -0.35 ? C.WH[4] : nx < 0.2 ? C.WH[2] : C.WH[0]);
      }
    }
    flushLayer(C.K);

    // 丸い白い反射皿シェードの外枠
    const cx = 34;
    const cy = 28;
    const R = 19.5;
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d >= R - 3.6) {
          const nx = dx / R;
          const ny = dy / R;
          let l = 0.62 - nx * 0.32 - ny * 0.34;
          if (d < R - 2.3) l -= 0.18;
          const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
          px(layer, x, y, C.WH[idx]);
        } else {
          // 凹面パラボラ反射皿（オレンジ光をじんわり反射）
          const rt = d / (R - 3.6);
          const facet = Math.cos(Math.atan2(dy, dx) * 10) * 0.06;
          let heat = (1 - rt * 0.85) * 0.72 + pulse * 0.28 + facet;
          // 外周の金属銀リム感
          if (rt > 0.84) {
            px(layer, x, y, dy < 0 ? C.SL[3] : C.SL[1]);
          } else {
            const idx = Math.max(0, Math.min(6, Math.floor(heat * 6.5)));
            px(layer, x, y, C.HT[idx]);
          }
        }
      }
    }

    // 中央のハロゲン発光管（円環＋中心の赤橙コイル）
    for (let y = cy - 7; y <= cy + 7; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 6.8) continue;
        if (d >= 3.2 && d <= 5.6) {
          // 明るく灯るハロゲン管リング
          const hot = pulse > 0.5 ? C.HT[7] : C.HT[6];
          px(layer, x, y, d < 4.8 && d > 3.9 ? hot : C.HT[5]);
        } else if (d < 3.2) {
          // 中央の耐熱セラミックコア
          px(layer, x, y, d < 1.5 ? C.HT[6] : C.HT[3]);
        }
      }
    }
    // 中心を包むほわっとした光輪
    for (let a = 0; a < 8; a++) {
      const ang = a * Math.PI / 4 + ph * 0.5;
      const rad = 8.2 + pulse * 1.4;
      px(layer, cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, C.HT[5]);
    }
    flushLayer(C.K);

    // 前面の安全ガードワイヤー（銀色の同心円＋放射線）
    const gR = R - 3.6;
    for (let y = Math.floor(cy - gR); y <= Math.ceil(cy + gR); y++) {
      for (let x = Math.floor(cx - gR); x <= Math.ceil(cx + gR); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        const onRing = Math.abs(d - 10.6) < 0.45 || Math.abs(d - 15.2) < 0.45;
        const onSpoke = (Math.abs(dx) < 0.5 || Math.abs(dy) < 0.5) && d > 4.2 && d < gR;
        if (onRing || onSpoke) {
          px(base, x, y, (dx < 0 && dy < 0) ? C.SL[3] : C.SL[1]);
        }
      }
    }
    // 中央のガード留め丸キャップ
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 4) px(base, cx + i, cy + j, j < 0 && i < 0 ? C.WH[4] : C.HT[4]);
      }
    }

    // 周囲にふわりと広がるぽかぽか熱のきらめきドット
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 9) % 36) / 36;
      const ang = -Math.PI * 0.78 + k * 0.52;
      const rad = 21.5 + t * 5.0;
      const hx = cx + Math.cos(ang) * rad;
      const hy = cy + Math.sin(ang) * rad;
      if (t < 0.8) {
        px(base, hx, hy, t < 0.4 ? C.HT[5] : C.HT[4]);
        if (t > 0.2 && t < 0.55) px(base, hx, hy - 1, C.HT[6]);
      }
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_halogen_heater_16bit;
},
function(){
const app_rice_warmer_pot_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#251728"),
    WH: [hex("#7a849e"), hex("#aeb7cc"), hex("#dbe2f0"), hex("#f2f6fc"), hex("#ffffff")],
    SL: [hex("#454c61"), hex("#76829e"), hex("#b2bed6"), hex("#e2e8f5"), hex("#ffffff")],
    DK: [hex("#252133"), hex("#443d57"), hex("#6a6182")],
    WT: [hex("#2268a8"), hex("#3a98dc"), hex("#6ecbf8"), hex("#b8ecff"), hex("#ffffff")],
    RD: [hex("#9e2230"), hex("#e8424a"), hex("#ff908c")],
    GR: hex("#52e078"),
    ST: [hex("#9fa8c4"), hex("#dce8f7"), hex("#ffffff")],
    SH: hex("#1d1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  function puff(cx, cy, r) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r * r) {
          px(layer, x, y, dy < 0 ? C.ST[2] : C.ST[1]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const ox = 35;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 57; y <= 62; y++) {
      for (let x = 17; x <= 53; x++) {
        const u = (x - ox) / 18;
        const v = (y - 59.5) / 2.4;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // ほのかに立ち昇る白い湯気（蒸気口の上から離れてゆらゆら揺れる2筋）
    for (let i = 0; i < 2; i++) {
      const seed = i * 2.4;
      const bx = ox + 5 + i * 4;
      for (let k = 0; k < 10; k++) {
        const cyc = (k - Math.floor(f / 3) + i * 5 + 36) % 10;
        if (cyc >= 6) continue;
        const sx = bx + Math.sin(k * 0.65 - ph + seed) * 1.4;
        const sy = 12 - k;
        if (sy < 4) continue;
        px(layer, sx, sy, k > 6 ? C.ST[1] : C.ST[2]);
        if (k < 6) px(layer, sx + 1, sy, C.ST[1]);
      }
    }
    flushLayer(hex("#7b88ab"));

    // 背面に沿う持ち手アーチ（上部から右側）
    for (let y = 17; y <= 46; y++) {
      for (let x = ox + 13; x <= ox + 19; x++) {
        if (y > 22 && y < 43 && x < ox + 16) continue;
        if ((y === 17 || y === 46) && x > ox + 17) continue;
        px(layer, x, y, x < ox + 16 ? C.DK[2] : x > ox + 17 ? C.DK[0] : C.DK[1]);
      }
    }
    flushLayer(C.K);

    // 左に突き出た銀色の給湯ノズル（くちばし）
    for (let y = 21; y <= 29; y++) {
      const t = (y - 21) / 8;
      const x0 = ox - 20 + Math.pow(t, 1.4) * 3;
      const x1 = ox - 12;
      for (let x = Math.floor(x0); x <= x1; x++) {
        if (y >= 26 && x < ox - 16) continue;
        px(layer, x, y, y <= 22 ? C.SL[4] : y <= 24 ? C.SL[2] : C.SL[0]);
      }
    }
    // 黒い吐水口
    px(layer, ox - 19, 26, C.DK[0]);
    px(layer, ox - 18, 26, C.DK[1]);
    flushLayer(C.K);

    // 回転台座リング（濃いグレー）
    for (let y = 55; y <= 60; y++) {
      const t = (y - 55) / 5;
      const hw = 14.5 - (y === 60 ? 1.2 : 0);
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        px(layer, x, y, nx < -0.35 ? C.SL[2] : nx < 0.4 ? C.SL[1] : C.SL[0]);
      }
    }
    flushLayer(C.K);

    // 白と銀色の電気ポット本体（円筒シェード）
    for (let y = 20; y <= 55; y++) {
      const t = (y - 20) / 35;
      const hw = 14.8 + Math.sin(t * Math.PI) * 1.4;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        // 下部の銀色スカート帯
        const isSilverBand = y >= 48 || y <= 23;
        let l = 0.62 - nx * 0.42 - t * 0.08;
        if (y === 24) l -= 0.16; // フタ直下の影
        if (isSilverBand) {
          const idx = Math.max(0, Math.min(4, Math.floor((l + 0.06) * 5)));
          px(layer, x, y, C.SL[idx]);
        } else {
          const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
          px(layer, x, y, C.WH[idx]);
        }
      }
    }
    // 縦のくっきりしたホワイト光沢ライン
    for (let y = 25; y <= 46; y++) {
      px(layer, ox - 10, y, C.WH[4]);
      if (y > 27 && y < 44) px(layer, ox - 9, y, C.WH[4]);
    }
    flushLayer(C.K);

    // 上部パネル・銀色のフタ＋給湯プッシュボタン
    for (let y = 14; y <= 21; y++) {
      const t = (y - 14) / 7;
      const hw = 13.0 + Math.sin(t * Math.PI / 2) * 2.2;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        if (y === 14 && Math.abs(nx) > 0.72) continue;
        let l = 0.66 - nx * 0.34 - t * 0.16;
        const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
        px(layer, x, y, C.SL[idx]);
      }
    }
    // 給湯ボタン（丸みのある白〜銀の押しボタン）
    for (let y = 13; y <= 17; y++) {
      for (let x = ox - 7; x <= ox - 1; x++) {
        px(layer, x, y, y === 13 ? C.WH[4] : y === 17 ? C.SL[0] : C.WH[2]);
      }
    }
    // ロック解除の小ボタン＋蒸気口スロット
    px(layer, ox + 1, 15, C.RD[1]);
    px(layer, ox + 2, 15, C.RD[2]);
    for (let x = ox + 4; x <= ox + 7; x++) px(layer, x, 16, C.DK[0]);
    flushLayer(C.K);

    // 前面の透明水位窓（文字なし：青い水柱＋浮かぶ球＋輝く水面）
    for (let y = 29; y <= 46; y++) {
      for (let x = ox - 4; x <= ox + 4; x++) {
        if (x === ox - 4 || x === ox + 4 || y === 29 || y === 46) {
          px(base, x, y, x === ox - 4 ? C.SL[2] : C.SL[0]);
          continue;
        }
        const waterTop = 34 + Math.round(Math.sin(ph) * 0.4);
        if (y < waterTop) {
          px(base, x, y, x < ox - 1 ? C.WH[4] : C.SL[3]);
        } else {
          const band = (y === waterTop);
          const shimPos = 34 + ((f / 36) * 14);
          const isGlint = Math.abs(y - shimPos) < 1.2 && x < ox + 1;
          if (band) px(base, x, y, C.WT[4]);
          else if (isGlint) px(base, x, y, C.WT[3]);
          else px(base, x, y, x < ox - 1 ? C.WT[2] : x < ox + 2 ? C.WT[1] : C.WT[0]);
        }
        // 左側の控えめ目盛りドット
        if (x === ox - 3 && (y % 4 === 0)) px(base, x, y, C.DK[1]);
      }
    }
    // 水面に浮かぶ赤い指標フロート球
    const floatY = 34 + Math.round(Math.sin(ph) * 0.4);
    px(base, ox, floatY, C.RD[1]);
    px(base, ox + 1, floatY, C.RD[2]);

    // 前面右上の保温赤ランプ＋緑ランプ
    const lp = 0.5 + 0.5 * Math.sin(ph * 2);
    px(base, ox + 7, 29, lp > 0.4 ? C.RD[1] : C.RD[0]);
    px(base, ox + 8, 29, lp > 0.5 ? C.RD[2] : C.RD[1]);
    px(base, ox + 7, 32, C.GR);
    px(base, ox + 8, 32, C.WT[4]);

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_rice_warmer_pot_16bit;
},
function(){
const app_sewing_electric_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const cache = {};

  function hex(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  const C = {
    K: hex("#251728"),
    WH: [hex("#7a849e"), hex("#aeb7cc"), hex("#dbe2f0"), hex("#f2f6fc"), hex("#ffffff")],
    AQ: [hex("#2675a6"), hex("#4aa4d6"), hex("#88d4f5"), hex("#ccf0ff")],
    SL: [hex("#454c61"), hex("#76829e"), hex("#b2bed6"), hex("#e2e8f5"), hex("#ffffff")],
    DK: [hex("#252133"), hex("#443d57")],
    BL: [hex("#1f458c"), hex("#2e66be"), hex("#4a8ee4"), hex("#7fb8f8"), hex("#b8deff")],
    RD: [hex("#7a1b2e"), hex("#c42e40"), hex("#ee585a"), hex("#ffa49c")],
    GR: hex("#52e078"),
    SH: hex("#1d1326")
  };

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function rrect(buf, x0, y0, x1, y1, rad, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let dx = 0;
        let dy = 0;
        if (x < x0 + rad) dx = x0 + rad - x;
        else if (x > x1 - rad) dx = x - (x1 - rad);
        if (y < y0 + rad) dy = y0 + rad - y;
        else if (y > y1 - rad) dy = y - (y1 - rad);
        if (dx * dx + dy * dy > rad * rad) continue;
        px(buf, x, y, fn(x, y));
      }
    }
  }

  function flushLayer(edge) {
    const o = edge || C.K;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          base[i] = o;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
    layer.fill(0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = f * Math.PI * 2 / 24;
    // 軽快なトントン針上下（1サイクルで4回刺す）
    const needlePos = Math.round(2.6 * (0.5 + 0.5 * Math.sin(ph * 4)));
    const stitchShift = Math.floor(f / 2) % 4;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 53; y <= 58; y++) {
      for (let x = 9; x <= 57; x++) {
        const u = (x - 33) / 24;
        const v = (y - 55.5) / 2.6;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 上部の糸巻きピン＋赤い糸コマ
    for (let y = 11; y <= 20; y++) px(layer, 45, y, C.SL[2]);
    // 赤い糸コマ本体（巻き模様）
    for (let y = 12; y <= 19; y++) {
      for (let x = 42; x <= 48; x++) {
        if (y === 12 || y === 19) px(layer, x, y, C.SL[2]);
        else px(layer, x, y, x < 44 ? C.RD[3] : x < 46 ? C.RD[2] : (y % 2 === 0 ? C.RD[1] : C.RD[0]));
      }
    }
    // 糸のガイドライン（糸コマから左の針先へ滑らかに張る）
    for (let x = 23; x <= 42; x++) {
      const y = 13 + Math.round(((42 - x) / 19) * 2.6);
      px(base, x, y, C.RD[2]);
    }
    flushLayer(C.K);

    // 右側のはずみ車プーリー
    for (let y = 21; y <= 34; y++) {
      for (let x = 54; x <= 59; x++) {
        const d = Math.abs(y - 27.5) / 6.5;
        if (d > 0.92 && x > 57) continue;
        const ridge = ((y + Math.floor(f / 2)) % 3 === 0);
        px(layer, x, y, ridge ? C.WH[4] : d < 0.4 ? C.WH[3] : y > 30 ? C.WH[0] : C.WH[2]);
      }
    }
    flushLayer(C.K);

    // ミシン本体の白いベース台座
    rrect(layer, 11, 45, 55, 54, 3, (x, y) => {
      if (y === 45 || y === 46) return x < 34 ? C.WH[4] : C.WH[3];
      if (y >= 52) return C.WH[0];
      if (y === 49) return x < 35 ? C.AQ[2] : C.AQ[1];
      return x > 45 ? C.WH[1] : C.WH[2];
    });
    // 左下の金属針板
    for (let x = 14; x <= 25; x++) px(layer, x, 45, x < 20 ? C.SL[4] : C.SL[2]);
    flushLayer(C.K);

    // ミシン本体の右柱＋上アーム＋左ヘッド（丸みのある一体型白ボディ）
    rrect(layer, 36, 19, 55, 48, 5, (x, y) => {
      const nx = (x - 45) / 10;
      const ny = (y - 33) / 15;
      let idx = 3;
      if (ny < -0.7 || nx < -0.6) idx = 4;
      if (nx > 0.55) idx = 1;
      if (ny > 0.72) idx = 0;
      return C.WH[idx];
    });
    rrect(layer, 14, 18, 51, 31, 4, (x, y) => {
      let idx = y < 22 ? 4 : y < 26 ? 3 : y < 29 ? 2 : 1;
      if (x > 46 && y > 24) idx--;
      return C.WH[Math.max(0, Math.min(4, idx))];
    });
    // 左のヘッド（針が降りる部分）
    rrect(layer, 14, 18, 25, 36, 3, (x, y) => {
      if (x < 17) return C.WH[4];
      if (y > 33) return C.WH[0];
      return C.WH[2];
    });
    // 水色の飾りライン＋ダイヤル＋緑ランプ（文字なし）
    for (let x = 26; x <= 48; x++) {
      px(layer, x, 25, C.AQ[1]);
      px(layer, x, 26, C.AQ[2]);
    }
    // 模様ダイヤル
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d = i * i + j * j;
        if (d <= 10) px(layer, 45 + i, 37 + j, d > 6 ? C.AQ[0] : i < 0 && j < 0 ? C.WH[4] : C.WH[2]);
      }
    }
    px(layer, 45 + Math.round(Math.cos(ph) * 1.4), 37 + Math.round(Math.sin(ph) * 1.4), C.RD[1]);
    px(layer, 39, 34, f % 8 < 4 ? C.GR : C.AQ[3]);
    // 返し縫いレバー
    for (let x = 40; x <= 45; x++) px(layer, x, 43, C.SL[2]);
    flushLayer(C.K);

    // 上下に動く金属ミシン針と押さえ金（トントン！）
    const nTop = 36 + needlePos;
    const nBot = 43 + needlePos;
    for (let y = nTop; y <= nBot; y++) {
      px(base, 19, y, y === nBot ? C.SL[4] : C.SL[2]);
    }
    // 針の上の金属クランプ
    px(base, 18, 36 + needlePos, C.SL[3]);
    px(base, 20, 36 + needlePos, C.SL[1]);
    // 赤い糸が針元へ繋がる
    for (let y = 29; y <= 36 + needlePos; y++) px(base, 17, y, C.RD[2]);
    // 押さえ金（固定気味）
    for (let x = 16; x <= 22; x++) px(base, x, 42, x < 19 ? C.SL[3] : C.SL[1]);

    // 青い布地（作業台の上から左へふんわり垂れる！）
    for (let y = 41; y <= 55; y++) {
      for (let x = 6; x <= 30; x++) {
        // 台の上は平たく、左端で優しくたわみ落ちる
        const topY = x >= 11 ? 43 : 43 + Math.pow((11 - x) / 5, 1.5) * 4.5;
        const botY = x >= 11 ? 47.2 + Math.sin(x * 0.45) * 0.6 : 49.5 + Math.pow((11 - x) / 5, 1.4) * 5.0;
        if (y < topY || y > botY) continue;
        const wave = Math.sin(x * 0.55 - stitchShift * 0.25) * 0.14;
        let l = 0.58 - ((y - topY) / Math.max(1, botY - topY)) * 0.42 + wave;
        if (x < 11) l -= 0.15;
        const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
        px(layer, x, y + (x < 18 && x > 11 ? 0 : 0), C.BL[idx]);
      }
    }
    flushLayer(C.K);

    // 青い布の上を進む白い縫い目（破線ステッチが左へ進む）
    for (let x = 12; x <= 18; x++) {
      if (((x + stitchShift) % 3) < 2) {
        px(base, x, 44, C.WH[4]);
      }
    }
    for (let x = 7; x <= 11; x++) {
      if (((x + stitchShift) % 3) < 2) {
        px(base, x, 44 + Math.round(Math.pow((11 - x) / 5, 1.5) * 4.2), C.WH[3]);
      }
    }

    // 針が刺さる瞬間の小さな可愛い星きらめき
    if (needlePos >= 2) {
      px(base, 22, 40, C.AQ[3]);
      px(base, 23, 39, C.WH[4]);
    }

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      const o = i * 4;
      d[o] = v & 255;
      d[o + 1] = (v >> 8) & 255;
      d[o + 2] = (v >> 16) & 255;
      d[o + 3] = v ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_sewing_electric_16bit;
}
]);
