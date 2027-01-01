window.pixelBatch("8881-hi",[
function(){
const tool_silver_key_hi = (() => {
  // 銀の鍵 12fps・36コマ
  const SIZE = 164;
  const PERIOD = 36;
  const TOTAL = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(TOTAL);
  const alphaMask = new Uint8Array(TOTAL);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const SILVER = [
    rgb("#2d3652"), rgb("#404e70"), rgb("#586a90"), rgb("#7387ad"),
    rgb("#92a8cc"), rgb("#b4c8e4"), rgb("#d4e4f7"), rgb("#eef6ff"), rgb("#ffffff")
  ];
  const SKY = [rgb("#4f7cb5"), rgb("#74a8de"), rgb("#a6d4fa")];
  const INK_DARK = rgb("#211a30");
  const INK_MID = rgb("#323a5c");
  const INK_LIT = rgb("#4e5c85");
  const SPARK_GOLD = rgb("#fff0a8");
  const SPARK_ICE = rgb("#a8ebff");
  const WHITE = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 静的マスク＆法線・位置データを初期化時に事前計算して高速化
  const matU = new Float32Array(TOTAL);
  const baseL = new Float32Array(TOTAL);
  const tintFlag = new Uint8Array(TOTAL); // 1=sky bounce, 2=groove/bevel dark
  const partMask = new Uint8Array(TOTAL);
  let yMin = SIZE, yMax = 0, xMin = SIZE, xMax = 0;

  // 鍵は左上→右下の対角線上に配置（占有率約78〜82%）
  const cosA = Math.SQRT1_2;
  const sinA = Math.SQRT1_2;
  const ox = 52;
  const oy = 52;

  const teeth = [
    { u0: 55.5, u1: 64.5, v1: 26.5, cut: false },
    { u0: 68.5, u1: 77.0, v1: 18.8, cut: true },
    { u0: 81.2, u1: 92.0, v1: 31.2, cut: true }
  ];

  for (let y = 10; y < SIZE - 10; y++) {
    for (let x = 10; x < SIZE - 10; x++) {
      const dx = x - ox;
      const dy = y - oy;
      const u = dx * cosA + dy * sinA;
      const v = -dx * sinA + dy * cosA;
      let hit = false;
      let light = 0;
      let flag = 0;

      // 持ち手先端の飾り小リング（冠リング）
      const fu = (u + 34.5) / 7.2;
      const fv = v / 8.0;
      const fd = fu * fu + fv * fv;
      const fHole = ((u + 34.5) / 2.6) ** 2 + (v / 3.0) ** 2;
      if (fd <= 1.0 && fHole >= 1.0) {
        const rim = 1 - Math.abs(Math.sqrt(fd) - 0.66) / 0.36;
        light = 0.42 - 0.32 * fu - 0.42 * fv + 0.36 * clamp(rim, 0, 1);
        if (fHole < 1.55) light -= 0.24;
        hit = true;
      }

      // 持ち手（すっきりした楕円のボウ・外縁ベベル＆内縁段差付き）
      if (!hit) {
        const bu = (u + 1.0) / 31.0;
        const bv = v / 25.8;
        const bd = bu * bu + bv * bv;
        const hu = (u + 2.2) / 14.0;
        const hv = v / 11.2;
        const hd = hu * hu + hv * hv;
        if (bd <= 1.0 && hd >= 1.0) {
          const r = Math.sqrt(bd);
          const arch = 1 - Math.abs(r - 0.69) / 0.34;
          const flute = Math.abs(r - 0.72) < 0.045 ? -0.14 : 0;
          light = 0.36 - 0.38 * bu - 0.46 * bv + 0.42 * clamp(arch, 0, 1) + flute;
          // 内穴まわりの引き締め
          if (hd < 1.24) light -= 0.34;
          else if (hd < 1.44 && bv > 0) light += 0.10;
          // 外縁の面取り
          if (r > 0.91 && bv < 0.15) light += 0.18;
          if (r > 0.91 && bv > 0.35) light -= 0.20;
          // 持ち手根元の飾りくぼみ
          if (u < -22 && Math.abs(v) < 5.2) light -= 0.18;
          // 青い環境照り返し
          if (bv > 0.40 && bu < 0.18 && light > 0.18 && light < 0.58) flag = 1;
          hit = true;
        }
      }

      // ボウと軸をつなぐ段付きリング（カラー）
      if (!hit && u >= 24.5 && u <= 38.2) {
        const profile =
          u < 28.0 ? 12.6 :
          u < 30.8 ? 10.6 :
          u < 34.4 ? 12.8 : 9.4;
        if (Math.abs(v) <= profile) {
          const side = -v / profile;
          const cyl = Math.sqrt(Math.max(0, 1 - side * side));
          const groove = (Math.abs(u - 29.4) < 1.1 || Math.abs(u - 34.8) < 0.9) ? -0.34 : 0.08;
          const edge = (u < 25.8 || u > 37.2) ? -0.22 : 0;
          light = 0.34 + 0.40 * side + 0.24 * cyl + groove + edge;
          if (v > profile * 0.48 && v < profile * 0.85) flag = 1;
          hit = true;
        }
      }

      // 円柱状の鍵軸（中央に細い溝・上端エッジ反射）
      if (!hit && u >= 37.5 && u <= 96.0 && Math.abs(v) <= 7.4) {
        const side = -v / 7.4;
        const cyl = Math.sqrt(Math.max(0, 1 - side * side));
        const slot = (u >= 41 && u <= 88 && Math.abs(v + 0.3) < 1.1) ? -0.28 : 0;
        const tipFade = u > 92.5 ? -0.24 : 0;
        light = 0.34 + 0.42 * side + 0.24 * cyl + slot + tipFade;
        if (v > 2.6 && v < 5.6 && slot === 0) flag = 1;
        if (v > 5.8) light -= 0.14;
        hit = true;
      }

      // 軸先端の丸みキャップ
      if (!hit && u > 95.5 && u <= 102.0 && Math.abs(v) <= 7.2) {
        const cu = (u - 95.5) / 6.5;
        const cv = v / 7.2;
        if (cu * cu + cv * cv <= 1.0) {
          const cz = Math.sqrt(Math.max(0, 1 - cu * cu - cv * cv));
          light = 0.28 - 0.36 * cv - 0.26 * cu + 0.46 * cz;
          if (cv > 0.45) flag = 1;
          hit = true;
        }
      }

      // 歯の連結プレート（一体感ある基部）
      if (!hit && u >= 55.6 && u <= 91.8 && v >= 5.2 && v <= 11.4) {
        const root = v < 7.6 ? -0.22 : 0.04;
        const notch = ((u > 64.4 && u < 68.6) || (u > 76.9 && u < 81.3)) ? -0.24 : 0;
        light = 0.40 - (v - 5.2) * 0.045 + root + notch;
        hit = true;
      }

      // 三段の鍵歯（機械加工された斜めベベル付き）
      if (!hit) {
        for (let k = 0; k < teeth.length; k++) {
          const t = teeth[k];
          if (u >= t.u0 && u <= t.u1 && v >= 5.0 && v <= t.v1) {
            const wRel = (u - t.u0) / (t.u1 - t.u0);
            const hRel = (v - 5.0) / (t.v1 - 5.0);
            // 歯先の角をわずかに面取り
            if (hRel > 0.90 && (wRel < 0.09 || wRel > 0.91)) continue;
            // 左側エッジは光を受けて明るく、右側は引き締まった陰
            light = 0.62 - wRel * 0.46 - (hRel > 0.85 ? 0.22 : 0) + (hRel < 0.14 ? -0.22 : 0);
            // 斜めの加工ファセット
            if (wRel < 0.26 && hRel > 0.15 && hRel < 0.86) {
              light += 0.20;
              flag = 1;
            }
            if (k === 2 && hRel > 0.72 && wRel > 0.35) light += 0.18;
            // 歯の中央の細いスリット彫り
            if (t.cut && Math.abs(wRel - 0.54) < 0.11 && hRel > 0.22 && hRel < 0.78) {
              light -= 0.24;
            }
            hit = true;
            break;
          }
        }
      }

      if (hit) {
        const idx = y * SIZE + x;
        // 繊細なヘアライン金属研磨の質感
        const brush = (Math.sin(v * 2.2 + grain(x >> 1, y >> 1) * 0.8) * 0.035) + (grain(x, y) - 0.5) * 0.055;
        matU[idx] = u;
        baseL[idx] = clamp(light + brush, 0.02, 0.98);
        tintFlag[idx] = flag;
        partMask[idx] = 1;
        if (x < xMin) xMin = x;
        if (x > xMax) xMax = x;
        if (y < yMin) yMin = y;
        if (y > yMax) yMax = y;
      }
    }
  }

  // 外周と内穴の選択的カラーアウトライン（左上はやや明るく、右下は引き締め）
  const outIdx = [];
  const outCol = [];
  const padY0 = Math.max(4, yMin - 2);
  const padY1 = Math.min(SIZE - 5, yMax + 2);
  const padX0 = Math.max(4, xMin - 2);
  const padX1 = Math.min(SIZE - 5, xMax + 2);
  for (let y = padY0; y <= padY1; y++) {
    for (let x = padX0; x <= padX1; x++) {
      const i = y * SIZE + x;
      if (partMask[i]) continue;
      if (partMask[i - 1] || partMask[i + 1] || partMask[i - SIZE] || partMask[i + SIZE]) {
        const c = (x + y < 145 && partMask[i + SIZE]) ? INK_LIT : (x + y > 175 ? INK_DARK : INK_MID);
        outIdx.push(i);
        outCol.push(c);
      }
    }
  }
  const outlineIndices = Int32Array.from(outIdx);
  const outlineColors = Uint32Array.from(outCol);

  // アクティブ画素リストを事前収集し、毎フレームの処理を高速化
  const fillIdx = [];
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const i = y * SIZE + x;
      if (partMask[i]) fillIdx.push(i);
    }
  }
  const filled = Int32Array.from(fillIdx);

  function drawSpark(cx, cy, r, tint) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r < 1) return;
    const set = (x, y, c) => {
      if (x >= 5 && y >= 5 && x <= SIZE - 6 && y <= SIZE - 6) {
        layer[y * SIZE + x] = c;
        alphaMask[y * SIZE + x] = 1;
      }
    };
    set(cx, cy, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.58 ? tint : WHITE;
      set(cx - k, cy, c);
      set(cx + k, cy, c);
      set(cx, cy - k, c);
      set(cx, cy + k, c);
    }
    if (r >= 4) {
      const d = Math.floor(r * 0.34);
      for (let k = 1; k <= d; k++) {
        set(cx - k, cy - k, tint);
        set(cx + k, cy - k, tint);
        set(cx - k, cy + k, tint);
        set(cx + k, cy + k, tint);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = (f / PERIOD) * Math.PI * 2;
    const sheenU = -48 + (f / PERIOD) * 168;
    const bobY = Math.round(Math.sin(ph) * 3.0);

    layer.fill(0);
    alphaMask.fill(0);

    for (let n = 0; n < filled.length; n++) {
      const src = filled[n];
      const sx = src % SIZE;
      const sy = (src / SIZE) | 0;
      const dy = sy + bobY;
      if (dy < 4 || dy > SIZE - 5) continue;
      const dst = dy * SIZE + sx;

      const u = matU[src];
      const dist = Math.abs(u - sheenU);
      let l = baseL[src];
      let col;

      if (dist < 4.5 && l > 0.14) {
        col = dist < 2.1 && l > 0.25 ? WHITE : SILVER[8];
      } else if (dist < 10.5 && l > 0.18) {
        l = clamp(l + (1 - (dist - 4.5) / 6.0) * 0.34, 0, 1);
        const k = clamp(Math.floor(l * 8 + dither(sx, sy) * 0.45), 0, 8);
        col = SILVER[k];
      } else if (tintFlag[src] === 1 && l > 0.18 && l < 0.62) {
        const si = l < 0.32 ? 0 : l < 0.48 ? 1 : 2;
        col = SKY[si];
      } else {
        const k = clamp(Math.floor(l * 8 + dither(sx, sy) * 0.55), 0, 8);
        col = SILVER[k];
      }
      layer[dst] = col;
      alphaMask[dst] = 1;
    }

    for (let n = 0; n < outlineIndices.length; n++) {
      const src = outlineIndices[n];
      const sx = src % SIZE;
      const sy = (src / SIZE) | 0;
      const dy = sy + bobY;
      if (dy >= 4 && dy <= SIZE - 5) {
        layer[dy * SIZE + sx] = outlineColors[n];
        alphaMask[dy * SIZE + sx] = 1;
      }
    }

    // ハイライト帯の通過に同期した4芒星のきらめき
    const tNorm = f / PERIOD;
    if (tNorm > 0.10 && tNorm < 0.42) {
      const p = Math.sin(((tNorm - 0.10) / 0.32) * Math.PI);
      drawSpark(36, 36 + bobY, Math.round(p * 8.5), SPARK_ICE);
    }
    if (tNorm > 0.44 && tNorm < 0.76) {
      const p = Math.sin(((tNorm - 0.44) / 0.32) * Math.PI);
      drawSpark(88, 80 + bobY, Math.round(p * 7.2), SPARK_GOLD);
    }
    if (tNorm > 0.62 && tNorm < 0.94) {
      const p = Math.sin(((tNorm - 0.62) / 0.32) * Math.PI);
      drawSpark(123, 127 + bobY, Math.round(p * 7.5), SPARK_ICE);
    }

    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_silver_key_hi;
},
function(){
const tool_scroll_magic_hi = (() => {
  // 魔法の巻物 12fps・48コマ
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

  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = hex("#261926");
  const INK_W = hex("#4f3328");
  const PAPER = [
    hex("#7a5536"), hex("#9e734b"), hex("#be9364"), hex("#d8b482"),
    hex("#ebd1a4"), hex("#f7e7c4"), hex("#fff6df")
  ];
  const WOOD = [
    hex("#361b14"), hex("#542a1b"), hex("#783e25"), hex("#9e5834"),
    hex("#c47849"), hex("#e09e69")
  ];
  const BRASS = [
    hex("#59320e"), hex("#8c5519"), hex("#bd7e27"), hex("#e6b03c"),
    hex("#ffda6e"), hex("#fff4ad")
  ];
  const MAGIC = [
    hex("#163273"), hex("#2256b8"), hex("#3388e6"), hex("#5ebeff"),
    hex("#a1e3ff"), hex("#dcf8ff"), hex("#f7feff")
  ];
  const RIBBON = [hex("#5c1627"), hex("#8c2337"), hex("#c2384b"), hex("#e8666a")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 事前計算ノイズ（和紙・羊皮紙の繊細な繊維質感）
  const fiber = new Float32Array(TOTAL);
  const speck = new Float32Array(TOTAL);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      const r1 = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
      let h2 = Math.imul(x >> 1, 1597334677) + Math.imul(y >> 1, 3812015801);
      h2 = Math.imul(h2 ^ (h2 >>> 13), 1274126177);
      const r2 = ((h2 ^ (h2 >>> 16)) >>> 0) / 4294967296;
      fiber[y * SIZE + x] = (r1 - 0.5) * 0.14 + (r2 - 0.5) * 0.16;
      speck[y * SIZE + x] = r1;
    }
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function pickPaper(v, x, y) {
    const k = clamp(Math.floor(v * 6 + bayer(x, y) * 0.45), 0, 6);
    return PAPER[k];
  }
  function pickWood(v, x, y) {
    const k = clamp(Math.floor(v * 5 + bayer(x, y) * 0.4), 0, 5);
    return WOOD[k];
  }
  function pickBrass(v, x, y) {
    const k = clamp(Math.floor(v * 5 + bayer(x, y) * 0.35), 0, 5);
    return BRASS[k];
  }

  // 巻物ロール（上・下）と魔法陣の座標情報を初期化時に事前計算して高速化
  const ROLL_H = 26; // cy - 13 .. cy + 12
  const ROLL_CY = 13;
  function buildRollSprite(isTop) {
    const rb = new Uint32Array(SIZE * ROLL_H);
    const ro = new Uint8Array(SIZE * ROLL_H);
    const xStart = 32;
    const xEnd = 132;
    const rollH = 10.2;
    const putR = (x, y, c) => {
      x = x | 0; y = y | 0;
      if (x < 4 || x > SIZE - 5 || y < 0 || y >= ROLL_H) return;
      rb[y * SIZE + x] = c;
      ro[y * SIZE + x] = 1;
    };

    for (const side of [-1, 1]) {
      const innerX = side < 0 ? xStart : xEnd;
      const capStart = side < 0 ? 15 : 134;
      const capEnd = side < 0 ? 30 : 149;
      for (let y = Math.floor(ROLL_CY - 9); y <= Math.ceil(ROLL_CY + 9); y++) {
        const dy = y - ROLL_CY;
        for (let x = capStart; x <= capEnd; x++) {
          const dist = side < 0 ? x - capStart : capEnd - x;
          let rad = 5.4;
          if (dist < 2) rad = 3.2;
          else if (dist < 5) rad = 5.8;
          else if (dist < 8) rad = 6.8;
          else if (dist < 11) rad = 5.2;
          else rad = 7.8;
          if (Math.abs(dy) > rad) continue;
          const ny = -dy / rad;
          const nx = -side * (dist < 6 ? 0.35 : 0.05);
          const nz = Math.sqrt(Math.max(0, 1 - ny * ny));
          let lit = 0.42 + 0.42 * ny + 0.16 * nz + 0.12 * nx;
          if (dist === 11 || dist === 12) lit -= 0.22;
          if (dist === 13) lit += 0.12;
          if (dist < 11 && dist >= 8) putR(x, y, pickWood(clamp(lit, 0.04, 0.96), x, y));
          else putR(x, y, pickBrass(clamp(lit, 0.04, 0.96), x, y));
        }
      }
      for (let y = Math.floor(ROLL_CY - 7); y <= Math.ceil(ROLL_CY + 7); y++) {
        const dy = y - ROLL_CY;
        if (Math.abs(dy) > 6.6) continue;
        const ny = -dy / 6.6;
        putR(innerX - side, y, pickWood(clamp(0.45 + ny * 0.4, 0.05, 0.95), innerX, y));
      }
    }

    for (let y = Math.floor(ROLL_CY - rollH); y <= Math.ceil(ROLL_CY + rollH); y++) {
      const dy = y - ROLL_CY;
      if (Math.abs(dy) > rollH) continue;
      const ny = -dy / rollH;
      const nz = Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = xStart; x <= xEnd; x++) {
        const edgeX = Math.min(x - xStart, xEnd - x);
        const endShade = edgeX < 5 ? -0.18 * (1 - edgeX / 5) : 0;
        const topHighlight = x < 92 && ny > 0.25 ? 0.09 : 0;
        let v = 0.36 + 0.42 * ny + 0.22 * nz + endShade + topHighlight + fiber[y * SIZE + x] * 0.5;
        if (edgeX <= 4) {
          const sx = (edgeX - 1.5) / 3.5;
          const sy = dy / (rollH * 0.8);
          const sr = Math.hypot(sx, sy);
          const sa = Math.atan2(sy, sx);
          const coil = Math.sin(sr * 10.5 + sa);
          if (sr < 0.30) {
            putR(x, y, pickWood(clamp(0.44 + ny * 0.38, 0.05, 0.95), x, y));
            continue;
          }
          if (coil > 0.62) v -= 0.36;
          else if (coil < -0.5) v += 0.06;
        } else {
          if (isTop && dy > 4.2 && dy < 5.8) v -= 0.30;
          if (!isTop && dy < -4.2 && dy > -5.8) v -= 0.26;
          if (isTop && dy > 2.5 && dy <= 4.2) v += 0.12;
          if (Math.abs(dy) > rollH - 1.4) v -= 0.26;
        }
        putR(x, y, pickPaper(clamp(v, 0.02, 0.98), x, y));
      }
    }
    const bx = isTop ? 36 : 128;
    for (let y = Math.floor(ROLL_CY - rollH + 0.5); y <= Math.ceil(ROLL_CY + rollH - 0.5); y++) {
      const ny = -(y - ROLL_CY) / rollH;
      const colIdx = ny > 0.45 ? 3 : ny > 0.0 ? 2 : ny > -0.55 ? 1 : 0;
      putR(bx, y, RIBBON[colIdx]);
      putR(bx + 1, y, RIBBON[Math.max(0, colIdx - 1)]);
    }

    const idx = [];
    const col = [];
    for (let i = 0; i < rb.length; i++) {
      if (ro[i]) { idx.push(i); col.push(rb[i]); }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }

  const topRollSprite = buildRollSprite(true);
  const botRollSprite = buildRollSprite(false);

  function stampRoll(sprite, cy) {
    const offY = (cy - ROLL_CY) | 0;
    const idx = sprite.idx;
    const col = sprite.col;
    for (let n = 0; n < idx.length; n++) {
      const s = idx[n];
      const d = s + offY * SIZE;
      buf[d] = col[n];
      occ[d] = 1;
    }
  }

  // 魔法陣領域の半径・角度を事前計算
  const SIGIL_HALF = 33;
  const SIGIL_W = SIGIL_HALF * 2 + 1;
  const sigilR = new Float32Array(SIGIL_W * SIGIL_W);
  const sigilA = new Float32Array(SIGIL_W * SIGIL_W);
  const sigilDiam = new Int16Array(SIGIL_W * SIGIL_W);
  for (let dy = -SIGIL_HALF; dy <= SIGIL_HALF; dy++) {
    for (let dx = -SIGIL_HALF; dx <= SIGIL_HALF; dx++) {
      const si = (dy + SIGIL_HALF) * SIGIL_W + (dx + SIGIL_HALF);
      sigilR[si] = Math.hypot(dx, dy);
      sigilA[si] = Math.atan2(dy, dx);
      sigilDiam[si] = Math.abs(dx) + Math.abs(dy);
    }
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    const ph = (f / PERIOD) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph) * 2.2);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const pulseSlow = 0.5 + 0.5 * Math.cos(ph * 2);

    const topY = 30 - breath;
    const botY = 133 + breath;
    const cx = 82;
    const cy = 82;
    const span = Math.max(1, botY - topY);

    // 1. 羊皮紙本体（緩やかな左右うねり＋古びた小さな欠け）
    for (let y = topY + 6; y <= botY - 6; y++) {
      const t = (y - topY) / span;
      const swayL = Math.round(Math.sin(t * Math.PI * 2.2 + ph) * 2.8);
      const swayR = Math.round(Math.sin(t * Math.PI * 2.2 + ph + 1.0) * 2.8);
      const notchL = (y >= 64 && y <= 69) ? 4 - Math.abs(y - 66.5) * 0.8
        : (y >= 104 && y <= 107) ? 2.5 : 0;
      const notchR = (y >= 92 && y <= 97) ? 4 - Math.abs(y - 94.5) * 0.8
        : (y >= 54 && y <= 57) ? 2.5 : 0;

      const xL = Math.round(35 + swayL + notchL);
      const xR = Math.round(129 + swayR - notchR);
      const topShadow = y - topY;
      const botShadow = botY - y;
      const tShad = topShadow < 18 ? 0.44 * (1 - topShadow / 18) ** 1.6 : 0;
      const bShad = botShadow < 16 ? 0.36 * (1 - botShadow / 16) ** 1.6 : 0;
      const baseRow = 0.72 + Math.sin(t * Math.PI * 2.2 + ph) * 0.08 - t * 0.08 - tShad - bShad;
      const row = y * SIZE;
      const dyC = y - cy;
      const inHaloY = dyC > -36 && dyC < 36;

      for (let x = xL; x <= xR; x++) {
        const dEdge = Math.min(x - xL, xR - x);
        let v = baseRow + fiber[row + x] + (1 - (x - xL) / 96) * 0.14;
        if (dEdge < 3) v -= 0.34 * (1 - dEdge / 3);
        else if (dEdge < 8) v -= 0.14 * (1 - dEdge / 8);
        if (speck[row + x] > 0.985) v -= 0.18;

        if (inHaloY) {
          const dxC = x - cx;
          if (dxC > -36 && dxC < 36) {
            const d2 = dxC * dxC + dyC * dyC;
            if (d2 < 1296) {
              const halo = (1 - Math.sqrt(d2) / 36) * (0.28 + pulse * 0.30);
              if (halo > 0.22 && v > 0.35) {
                const mi = halo > 0.44 ? 4 : halo > 0.33 ? 3 : 2;
                const paperC = pickPaper(clamp(v, 0.02, 0.98), x, y);
                buf[row + x] = (bayer(x, y) + 0.5) < (halo - 0.12) * 1.4 ? MAGIC[mi] : paperC;
                occ[row + x] = 1;
                continue;
              }
            }
          }
        }
        buf[row + x] = pickPaper(clamp(v, 0.02, 0.98), x, y);
        occ[row + x] = 1;
      }
    }

    // 2. 右端に垂れ下がって揺れる赤い封印リボン
    for (let k = 0; k < 24; k++) {
      const rx = 128 + Math.round(k * 0.42 + Math.sin(ph + k * 0.24) * 2.6);
      const ry = 99 + k;
      if (ry > botY - 3) break;
      const split = k > 19 ? 1 : 0;
      for (let w = -2; w <= 2; w++) {
        if (split && Math.abs(w) < 1) continue;
        const c = w <= -1 ? RIBBON[3] : w === 0 ? RIBBON[2] : (k < 6 ? RIBBON[0] : RIBBON[1]);
        put(rx + w, ry, c);
      }
    }

    // 3. 中央の輝く青い魔法紋様（事前計算済み半径・角度を使用）
    const rOuter = 27.5;
    const rInner = 18.8;
    const qPts = [];
    for (let q = 0; q < 4; q++) {
      const qa = q * Math.PI * 0.5 + ph * 0.5;
      qPts.push(Math.cos(qa) * 23.0, Math.sin(qa) * 23.0);
    }
    const cHigh = pulse > 0.35 ? MAGIC[6] : MAGIC[5];
    const cMain = pulse > 0.65 ? MAGIC[5] : pulse > 0.25 ? MAGIC[4] : MAGIC[3];
    const cSub = pulse > 0.5 ? MAGIC[4] : MAGIC[2];
    const cHalo = pulse > 0.65 ? MAGIC[3] : MAGIC[1];

    for (let dy = -SIGIL_HALF; dy <= SIGIL_HALF; dy++) {
      const y = cy + dy;
      const row = y * SIZE;
      const sRow = (dy + SIGIL_HALF) * SIGIL_W;
      for (let dx = -SIGIL_HALF; dx <= SIGIL_HALF; dx++) {
        const si = sRow + (dx + SIGIL_HALF);
        const r = sigilR[si];
        if (r > 32.5) continue;
        const ang = sigilA[si];
        let level = 0;

        if (Math.abs(r - rOuter) < 1.55) level = 3;
        else if (Math.abs(r - rOuter) < 2.8) level = 1;

        if (r > 22.0 && r < 25.4 && Math.abs(Math.sin((ang - ph * 0.25) * 6)) < 0.085) {
          level = Math.max(level, 2);
        }
        if (Math.abs(r - rInner) < 1.35) level = 3;

        const rot1 = ang - ph * 0.5;
        const rot2 = rot1 + Math.PI * 0.25;
        const sq1 = 12.6 / Math.max(0.2, Math.max(Math.abs(Math.cos(rot1)), Math.abs(Math.sin(rot1))));
        const sq2 = 12.6 / Math.max(0.2, Math.max(Math.abs(Math.cos(rot2)), Math.abs(Math.sin(rot2))));
        if (Math.abs(r - sq1) < 1.18 || Math.abs(r - sq2) < 1.18) level = 3;
        else if (Math.abs(r - sq1) < 2.2 || Math.abs(r - sq2) < 2.2) level = Math.max(level, 1);

        for (let q = 0; q < 8; q += 2) {
          const dqx = dx - qPts[q];
          const dqy = dy - qPts[q + 1];
          const dq2 = dqx * dqx + dqy * dqy;
          if (dq2 < 4.0) level = 4;
          else if (dq2 < 11.56) level = Math.max(level, 2);
        }

        const diam = sigilDiam[si];
        if (diam <= 5) level = 4;
        else if (diam <= 8) level = Math.max(level, 2);

        if (level === 4) { buf[row + cx + dx] = cHigh; occ[row + cx + dx] = 1; }
        else if (level === 3) { buf[row + cx + dx] = cMain; occ[row + cx + dx] = 1; }
        else if (level === 2) { buf[row + cx + dx] = cSub; occ[row + cx + dx] = 1; }
        else if (level === 1 && pulse > 0.18) { buf[row + cx + dx] = cHalo; occ[row + cx + dx] = 1; }
      }
    }

    // 上下に添える抽象的な古代記号のドット列
    const upperY = topY + 20;
    const lowerY = botY - 19;
    const symColA = pulseSlow > 0.5 ? MAGIC[2] : MAGIC[1];
    const symColB = pulse > 0.45 ? MAGIC[4] : MAGIC[2];
    for (let i = -24; i <= 24; i += 2) {
      const m = Math.abs(i) % 8;
      if (m === 0) continue;
      if (upperY < cy - 29) {
        put(cx + i, upperY, m === 4 ? symColB : symColA);
        put(cx + i, upperY + 1, symColA);
      }
      if (lowerY > cy + 29) {
        put(cx + i, lowerY, m === 2 ? symColB : symColA);
        put(cx + i, lowerY + 1, symColA);
      }
    }

    // 4. 事前生成した上下の羊皮紙ロール＆木軸を高速転送
    stampRoll(topRollSprite, topY);
    stampRoll(botRollSprite, botY);

    // 5. 選択的アウトライン（描画範囲に限定して高速化）
    for (let y = 14; y <= 148; y++) {
      const row = y * SIZE;
      for (let x = 12; x <= 152; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = (y < 60 && x < 120) ? INK_W : INK_D;
        }
      }
    }

    // 6. 浮かび上がる青い魔法粒子
    const motes = [
      { bx: 56, off: 0.0, amp: 5.5, r: 2 },
      { bx: 108, off: 0.22, amp: 5.0, r: 2 },
      { bx: 84, off: 0.46, amp: 6.5, r: 3 },
      { bx: 44, off: 0.68, amp: 4.5, r: 1 },
      { bx: 118, off: 0.84, amp: 4.8, r: 1 }
    ];
    for (const m of motes) {
      const life = ((f / PERIOD) + m.off) % 1;
      const mx = Math.round(m.bx + Math.sin(life * Math.PI * 2 + m.off * 8) * m.amp);
      const my = Math.round(104 - life * 82);
      if (my < 10 || my > 152 || mx < 10 || mx > 154) continue;
      const core = life < 0.72 ? MAGIC[6] : MAGIC[5];
      const glow = life < 0.65 ? MAGIC[4] : MAGIC[2];
      put(mx, my, core);
      if (m.r >= 2 && life > 0.12 && life < 0.82) {
        put(mx - 1, my, glow); put(mx + 1, my, glow);
        put(mx, my - 1, glow); put(mx, my + 1, glow);
      }
      if (m.r === 3 && life > 0.2 && life < 0.72) {
        put(mx - 2, my, MAGIC[3]); put(mx + 2, my, MAGIC[3]);
        put(mx, my - 2, MAGIC[3]); put(mx, my + 2, MAGIC[3]);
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
return tool_scroll_magic_hi;
},
function(){
const tool_wooden_chest_hi = (() => {
  // 木の宝箱 12fps・36コマ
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

  const INK_D = c32("#1f1221");
  const INK_W = c32("#3b1e16");
  const OAK = [
    c32("#361710"), c32("#522416"), c32("#73361e"), c32("#944b27"),
    c32("#b56432"), c32("#d18141"), c32("#e8a45c"), c32("#f7c986")
  ];
  const IRON = [
    c32("#202436"), c32("#363d54"), c32("#515c78"), c32("#7381a1"),
    c32("#99a8c4"), c32("#c4d1e6"), c32("#e8f0fa")
  ];
  const GOLD = [
    c32("#66340c"), c32("#965714"), c32("#c9821e"), c32("#edae2f"),
    c32("#ffd452"), c32("#fff09c"), c32("#fffde0")
  ];
  const GLOW = [c32("#ff991a"), c32("#ffc836"), c32("#ffea75"), c32("#fffcd4")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function woodTex(x, y) {
    const wave = Math.sin(y * 0.68 + Math.sin(x * 0.085) * 2.4 + Math.cos(x * 0.21 + y * 0.12) * 0.8);
    const fine = (hash(x, y) - 0.5) * 0.07;
    return (wave > 0.72 ? -0.14 : wave < -0.68 ? 0.06 : 0) + fine;
  }
  function ironTex(x, y) {
    const hammer = hash(x >> 1, y >> 1) - 0.5;
    return hammer * 0.10 + (hash(x, y) - 0.5) * 0.04;
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.42), 0, n);
    return ramp[k];
  }

  function rivet(cx, cy, litBoost) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.8) continue;
        const v = clamp(0.55 - 0.14 * dx - 0.16 * dy + (d < 1.1 ? 0.28 : 0) + litBoost, 0.05, 0.99);
        put(cx + dx, cy + dy, pick(IRON, v, cx + dx, cy + dy));
      }
    }
  }

  // 宝箱下部・丸蓋・錠前を事前描画して毎フレーム高速合成
  function captureSprite(drawFn) {
    buf.fill(0);
    occ.fill(0);
    drawFn();
    const idx = [];
    const col = [];
    for (let y = 14; y <= 146; y++) {
      const row = y * SIZE;
      for (let x = 14; x <= 152; x++) {
        const i = row + x;
        if (occ[i]) { idx.push(i); col.push(buf[i]); }
      }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }

  function stamp(sprite, dx, dy) {
    const idx = sprite.idx;
    const col = sprite.col;
    const shift = dx + dy * SIZE;
    for (let n = 0; n < idx.length; n++) {
      const d = idx[n] + shift;
      buf[d] = col[n];
      occ[d] = 1;
    }
  }

  function buildBodySprite(squash) {
    return captureSprite(() => {
      const bodyTop = 82 + squash;
      const bodyBot = 136;
      for (let y = bodyTop; y <= bodyBot; y++) {
        const t = (y - bodyTop) / Math.max(1, bodyBot - bodyTop);
        const xL = Math.round(22 + t * 5);
        const xMid = Math.round(112 + t * 2);
        const xR = Math.round(142 - t * 6);
        const rowInPlank = (y - bodyTop) % 18;
        const seam = rowInPlank === 0 || rowInPlank === 17;
        const bevelTop = rowInPlank === 1;
        for (let x = xL; x <= xR; x++) {
          if (x < xMid) {
            let v = 0.56 - t * 0.24 + (1 - (x - xL) / 90) * 0.14 + woodTex(x, y);
            if (seam) v = 0.12;
            else if (bevelTop) v += 0.14;
            const inLeftStrap = x >= 35 + Math.round(t * 2) && x <= 48 + Math.round(t * 2);
            const inRightStrap = x >= 88 && x <= 101;
            const inCorner = x <= xL + 6 || x >= xMid - 6;
            const inBotRim = y >= bodyBot - 6;
            if (inLeftStrap || inRightStrap) {
              const loc = inLeftStrap ? x - (35 + Math.round(t * 2)) : x - 88;
              let iv = 0.58 - (loc / 13) * 0.36 - t * 0.22 + ironTex(x, y);
              if (loc === 0) iv += 0.22;
              if (loc === 13) iv -= 0.24;
              if (y >= bodyBot - 5) iv -= 0.20;
              put(x, y, pick(IRON, clamp(iv, 0.04, 0.98), x, y));
            } else if (inCorner || inBotRim) {
              let iv = 0.44 - t * 0.20 + ironTex(x, y);
              if (x <= xL + 1) iv += 0.18;
              if (x >= xMid - 2) iv -= 0.18;
              if (inBotRim && y === bodyBot - 6) iv += 0.16;
              if (y >= bodyBot - 2) iv -= 0.20;
              put(x, y, pick(IRON, clamp(iv, 0.04, 0.96), x, y));
            } else {
              put(x, y, pick(OAK, clamp(v, 0.04, 0.98), x, y));
            }
          } else {
            let v = 0.30 - t * 0.16 - ((x - xMid) / 30) * 0.12 + woodTex(x + 25, y);
            if (seam) v = 0.08;
            const inSideFrame = x <= xMid + 4 || x >= xR - 6 || y >= bodyBot - 6 || y <= bodyTop + 5;
            if (inSideFrame) {
              let iv = 0.26 - t * 0.12 + ironTex(x, y);
              if (x === xMid + 1) iv += 0.14;
              if (y >= bodyBot - 2 || x >= xR - 2) iv -= 0.12;
              put(x, y, pick(IRON, clamp(iv, 0.02, 0.92), x, y));
            } else {
              put(x, y, pick(OAK, clamp(v, 0.02, 0.90), x, y));
            }
          }
        }
      }
      for (const ry of [bodyTop + 12, bodyTop + 28, bodyTop + 44]) {
        rivet(42, ry, 0.08);
        rivet(94, ry, 0.02);
      }
    });
  }

  const bodyNormal = buildBodySprite(0);
  const bodySquashed = buildBodySprite(2);

  const lidSprite = captureSprite(() => {
    const lidY0 = 36;
    const lidY1 = 82;
    const lidH = lidY1 - lidY0;
    for (let y = lidY0; y <= lidY1; y++) {
      const t = (y - lidY0) / Math.max(1, lidH);
      const arch = Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
      const xL = Math.round(31 - arch * 12);
      const xMid = Math.round(103 + arch * 11);
      const xR = Math.round(126 + arch * 19);
      const plankBand = (t > 0.27 && t < 0.30) || (t > 0.58 && t < 0.61) || (t > 0.85 && t < 0.88);
      const plankHighlight = (t > 0.30 && t < 0.33) || (t > 0.61 && t < 0.64);
      const domeLit = Math.sin((1 - t * 0.82) * Math.PI * 0.62);
      for (let x = xL; x <= xR; x++) {
        if (x < xMid) {
          let v = 0.24 + domeLit * 0.54 + (1 - (x - xL) / 92) * 0.12 + woodTex(x, y);
          if (plankBand) v = 0.12;
          else if (plankHighlight) v += 0.12;
          const leftBandX = 36 - Math.round(arch * 3);
          const rightBandX = 87 + Math.round(arch * 2);
          const inLeft = x >= leftBandX && x <= leftBandX + 13;
          const inRight = x >= rightBandX && x <= rightBandX + 13;
          const inEdge = x <= xL + 6 || x >= xMid - 6;
          const inLip = y >= lidY1 - 4;
          if (inLeft || inRight) {
            const loc = inLeft ? x - leftBandX : x - rightBandX;
            let iv = 0.24 + domeLit * 0.56 - (loc / 13) * 0.28 + ironTex(x, y);
            if (loc <= 1 && t < 0.72) iv += 0.20;
            if (loc >= 12) iv -= 0.22;
            if (inLip) iv -= 0.22;
            put(x, y, pick(IRON, clamp(iv, 0.04, 0.99), x, y));
          } else if (inEdge || inLip) {
            let iv = 0.20 + domeLit * 0.44 + ironTex(x, y);
            if (x <= xL + 2 && t < 0.5) iv += 0.18;
            if (inLip && y === lidY1) iv -= 0.24;
            put(x, y, pick(IRON, clamp(iv, 0.04, 0.96), x, y));
          } else {
            put(x, y, pick(OAK, clamp(v, 0.04, 0.98), x, y));
          }
        } else {
          let v = 0.18 + domeLit * 0.26 - ((x - xMid) / 36) * 0.10 + woodTex(x + 17, y);
          if (plankBand) v = 0.08;
          const inSideIron = x <= xMid + 4 || x >= xR - 6 || y >= lidY1 - 5 || (t > 0.46 && t < 0.58 && x > xMid + 6 && x < xR - 6);
          if (inSideIron) {
            let iv = 0.18 + domeLit * 0.28 + ironTex(x, y);
            if (x === xMid + 1) iv += 0.14;
            put(x, y, pick(IRON, clamp(iv, 0.02, 0.90), x, y));
          } else {
            put(x, y, pick(OAK, clamp(v, 0.02, 0.88), x, y));
          }
        }
      }
    }
    rivet(41, Math.round(lidY0 + lidH * 0.36), 0.12);
    rivet(40, Math.round(lidY0 + lidH * 0.72), 0.06);
    rivet(95, Math.round(lidY0 + lidH * 0.36), 0.06);
    rivet(96, Math.round(lidY0 + lidH * 0.72), 0.02);
  });

  const lockSprite = captureSprite(() => {
    const lockX = 58, lockY = 71;
    for (let y = lockY - 9; y <= lockY; y++) {
      for (let x = lockX + 5; x <= lockX + 18; x++) {
        let iv = 0.52 - ((x - (lockX + 5)) / 13) * 0.28 + ironTex(x, y);
        if (y <= lockY - 7) iv += 0.24;
        if (y === lockY) iv -= 0.28;
        put(x, y, pick(IRON, clamp(iv, 0.05, 0.98), x, y));
      }
    }
    const lw = 23, lh = 27;
    for (let y = lockY; y <= lockY + lh; y++) {
      for (let x = lockX; x <= lockX + lw; x++) {
        const dx = x - lockX, dy = y - lockY;
        if ((dx < 2 || dx > lw - 2) && (dy < 2 || dy > lh - 2)) continue;
        if (dy > lh - 5 && (dx < dy - (lh - 5) || dx > lw - (dy - (lh - 5)))) continue;
        let gv = 0.66 - (dx / lw) * 0.34 - (dy / lh) * 0.26 + ironTex(x, y) * 0.5;
        if (dx <= 2 || dy <= 2) gv += 0.24;
        if (dx >= lw - 2 || dy >= lh - 2) gv -= 0.26;
        const kx = dx - lw * 0.5, ky = dy - 10.5;
        if (Math.hypot(kx, ky) <= 3.6 || (Math.abs(kx) <= 2.0 && dy >= 12 && dy <= 20)) {
          put(x, y, INK_D);
          continue;
        }
        if (Math.hypot(kx, ky) <= 5.0 || (Math.abs(kx) <= 3.2 && dy >= 11 && dy <= 21)) {
          gv += kx + ky > 0 ? 0.14 : -0.22;
        }
        put(x, y, pick(GOLD, clamp(gv, 0.04, 0.99), x, y));
      }
    }
  });

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    let lift = 0;
    let rattle = 0;
    let squash = 0;
    let beam = 0;
    if (f >= 5 && f <= 9) {
      rattle = f % 2 === 0 ? -2 : 2;
      lift = 2;
      beam = 0.45;
    } else if (f >= 10 && f <= 13) {
      const k = (f - 9) / 4;
      lift = Math.round(2 + k * 7);
      beam = 0.5 + k * 0.4;
    } else if (f >= 14 && f <= 21) {
      lift = 9 + (f === 16 || f === 19 ? 1 : 0);
      rattle = f === 15 || f === 18 ? 2 : f === 16 || f === 20 ? -1 : 0;
      beam = 1.0;
    } else if (f >= 22 && f <= 26) {
      const k = 1 - (f - 21) / 5;
      lift = Math.round(k * 9);
      beam = k * 0.9;
    } else if (f === 27 || f === 28) {
      squash = 2;
      beam = 0;
    }

    // 1. 事前生成済み本体を転送
    stamp(squash ? bodySquashed : bodyNormal, 0, 0);

    // 2. 蓋と本体の隙間から溢れる金色の光帯
    if (lift > 0) {
      const gapTop = 81 - lift;
      const gapBot = 85 + squash;
      for (let y = gapTop; y <= gapBot; y++) {
        for (let x = 25; x <= 137; x++) {
          const distC = Math.abs(x - 74) / 56;
          const isSide = x > 112;
          let g = 1.0 - distC * 0.55 - (isSide ? 0.25 : 0);
          if (y === gapTop && lift > 2) g -= 0.14;
          put(x, y, pick(GLOW, clamp(g * (0.6 + beam * 0.4), 0.1, 1), x, y));
        }
      }
      // 木リムへの温かい光の反射
      for (let x = 27; x <= 110; x++) {
        if ((x >= 35 && x <= 50) || (x >= 88 && x <= 101)) continue;
        buf[(83 + squash) * SIZE + x] = GLOW[beam > 0.7 ? 2 : 1];
      }
    }

    // 3. 事前生成済みの丸蓋と真鍮錠前をオフセット転送
    stamp(lidSprite, rattle, -lift);
    stamp(lockSprite, Math.round(rattle * 0.5), -Math.round(lift * 0.35) + squash);

    // 4. 選択的アウトライン（宝箱の範囲内のみ走査）
    for (let y = 20; y <= 140; y++) {
      const row = y * SIZE;
      for (let x = 14; x <= 150; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = y < 65 && x < 115 ? INK_W : INK_D;
        }
      }
    }

    // 5. 蓋が開いた隙に放射される金色の光筋と舞う煌めき
    if (beam > 0.25) {
      const rays = [
        { x0: 27, y0: 78 - lift, dx: -1.0, dy: -0.55, len: Math.round(11 * beam) },
        { x0: 44, y0: 75 - lift, dx: -0.5, dy: -1.0, len: Math.round(12 * beam) },
        { x0: 102, y0: 74 - lift, dx: 0.65, dy: -0.9, len: Math.round(12 * beam) },
        { x0: 129, y0: 78 - lift, dx: 1.0, dy: -0.45, len: Math.round(10 * beam) }
      ];
      for (const r of rays) {
        for (let k = 1; k <= r.len; k++) {
          const rx = Math.round(r.x0 + r.dx * k);
          const ry = Math.round(r.y0 + r.dy * k);
          const c = k < r.len * 0.45 ? GLOW[3] : k < r.len * 0.8 ? GLOW[2] : GLOW[1];
          put(rx, ry, c);
          if (k < r.len * 0.6) put(rx + 1, ry, c);
        }
      }

      const stars = [
        [52, 24, 0.35, 0],
        [114, 28, 0.6, 1],
        [82, 18, 0.45, 2]
      ];
      for (const [sx, sy, thr, idx] of stars) {
        if (beam < thr) continue;
        const rise = (f - 10 + idx * 3) % 10;
        const py = sy - Math.round(rise * 0.8);
        const r = Math.round(beam * 5.2 * (1 - rise / 14));
        if (py < 9 || r < 1) continue;
        put(sx, py, GLOW[3]);
        for (let k = 1; k <= r; k++) {
          const c = k > r * 0.5 ? GLOW[2] : GLOW[3];
          put(sx - k, py, c); put(sx + k, py, c);
          put(sx, py - k, c); put(sx, py + k, c);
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
return tool_wooden_chest_hi;
},
function(){
const tool_iron_pickaxe_hi = (() => {
  // 鉄のつるはし 12fps・36コマ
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

  const INK_D = pack("#1e182b");
  const INK_W = pack("#3a241d");
  const STEEL = [
    pack("#242c40"), pack("#3a4661"), pack("#566687"), pack("#788bad"),
    pack("#9fb3d1"), pack("#c7d8ed"), pack("#e8f2fc"), pack("#ffffff")
  ];
  const ASH = [
    pack("#381c13"), pack("#592d1b"), pack("#7f4225"), pack("#a85f33"),
    pack("#cc8148"), pack("#e8a86b"), pack("#f7c994")
  ];
  const LEATHER = [pack("#2b1920"), pack("#472a2e"), pack("#6b403f"), pack("#8f5951")];
  const GOLD_GLINT = pack("#fff3ad");
  const WHITE = pack("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.42), 0, n);
    return ramp[k];
  }

  function drawSpark(cx, cy, r, tint) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r < 1) return;
    const set = (x, y, c) => {
      if (x >= 5 && y >= 5 && x <= SIZE - 6 && y <= SIZE - 6) {
        buf[y * SIZE + x] = c;
        occ[y * SIZE + x] = 1;
      }
    };
    set(cx, cy, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.6 ? tint : WHITE;
      set(cx - k, cy, c); set(cx + k, cy, c);
      set(cx, cy - k, c); set(cx, cy + k, c);
    }
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    // 振りかぶり→軽く振り下ろす→滑らかに戻るループ
    let swing = 0;
    if (f < 12) swing = -0.14 * Math.sin((f / 12) * Math.PI * 0.5);
    else if (f < 20) swing = -0.14 + 0.34 * Math.sin(((f - 12) / 8) * Math.PI * 0.5);
    else swing = 0.20 * Math.cos(((f - 20) / 16) * Math.PI * 0.5);

    const ang = -Math.PI * 0.25 + swing;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const pivX = 69;
    const pivY = 96;
    const sheenV = -72 + (f / PERIOD) * 144;

    for (let y = 7; y < SIZE - 7; y++) {
      for (let x = 7; x < SIZE - 7; x++) {
        const dx = x - pivX;
        const dy = y - pivY;
        const u = dx * ca + dy * sa;      // 柄の長手方向（+先）
        const v = -dx * sa + dy * ca;     // 直交方向

        let col = 0;

        // 1. 両側が鋭く尖った鋼鉄ヘッド（中央ソケット＋鍛造稜線）
        const absV = Math.abs(v);
        if (absV <= 67.5) {
          const arcU = 51.0 - 0.0086 * v * v;
          const halfThick = absV < 14.5
            ? 12.8
            : Math.max(0, 12.2 * Math.pow(1 - (absV - 14.5) / 53.0, 0.84));
          const du = u - arcU;
          if (Math.abs(du) <= halfThick) {
            const rel = du / Math.max(0.8, halfThick); // +1=外刃縁 -1=内刃縁
            const hammer = (hash(Math.floor(u * 0.45), Math.floor(v * 0.45)) - 0.5) * 0.12;
            const shine = Math.max(0, 1 - Math.abs(v - sheenV) / 7.5);

            if (absV < 13.0) {
              // 頑丈な中央ソケット部（木口を覗かせる）
              if (absV < 5.6 && du > 6.0 && du < 11.4) {
                const woodV = 0.45 + (1 - Math.abs(v) / 5.6) * 0.25 + (hash(x, y) - 0.5) * 0.08;
                col = pick(ASH, clamp(woodV, 0.1, 0.9), x, y);
              } else {
                let sv = 0.48 + rel * 0.34 + hammer + shine * 0.32;
                if (absV > 10.2) sv -= 0.24;
                if (rel > 0.72) sv += 0.18;
                // ソケットの小さな固定鋲
                if (Math.hypot(Math.abs(v) - 8.5, du + 1.5) < 1.9) sv += 0.30;
                col = pick(STEEL, clamp(sv, 0.04, 0.99), x, y);
              }
            } else {
              // 鍛造の稜線で上下のベベル面に光を分ける
              let sv = rel > 0.08
                ? 0.62 + rel * 0.26 + hammer
                : 0.34 + rel * 0.24 + hammer;
              if (rel > 0.68) sv += 0.20 + (absV > 46 ? 0.16 : 0);
              if (rel < -0.62) sv -= 0.22;
              if (Math.abs(rel - 0.12) < 0.14 && absV < 52) sv += 0.22;
              sv += shine * 0.42;
              col = pick(STEEL, clamp(sv, 0.03, 0.99), x, y);
            }
          }
        }

        // 2. ソケット直下の鉄留めリング
        if (!col && u >= 33.5 && u <= 42.5 && Math.abs(v) <= 10.2) {
          const s = -v / 10.2;
          let sv = 0.44 + s * 0.42 + (hash(x, y) - 0.5) * 0.06;
          if (u < 35.5 || u > 40.8) sv -= 0.24;
          col = pick(STEEL, clamp(sv, 0.04, 0.96), x, y);
        }

        // 3. 丈夫なトネリコの木柄＋革巻きグリップ
        if (!col && u >= -64.0 && u <= 40.0) {
          const flare = u < -50.0 ? (( -50.0 - u) / 14.0) * 2.2 : 0;
          const taper = 6.8 + flare + (u > 28 ? (u - 28) * 0.12 : 0);
          if (Math.abs(v) <= taper) {
            const s = -v / taper;
            if (u >= -54.0 && u <= -24.0) {
              // クロス巻き革グリップ
              const wrapPos = (u + 54.0 + v * 0.42);
              const band = Math.floor(wrapPos / 7.2) % 2;
              const seam = Math.abs(((wrapPos % 7.2) + 7.2) % 7.2 - 0.5) < 0.9;
              let lv = 0.42 + s * 0.40 + (band ? 0.10 : -0.04) + (hash(x, y) - 0.5) * 0.08;
              if (seam) lv = 0.06;
              col = pick(LEATHER, clamp(lv, 0.02, 0.96), x, y);
            } else {
              // 繊細な縦木目
              const fiber = Math.sin(v * 1.45 + Math.sin(u * 0.16) * 1.8) > 0.64 ? -0.14 : 0.03;
              const grain = (hash(x, y) - 0.5) * 0.06;
              let wv = 0.50 + s * 0.36 + fiber + grain;
              if (u < -60.0) wv -= 0.18;
              if (u > 28.0) wv -= 0.10;
              col = pick(ASH, clamp(wv, 0.04, 0.98), x, y);
            }
          }
        }

        if (col) {
          const i = y * SIZE + x;
          buf[i] = col;
          occ[i] = 1;
        }
      }
    }

    // 選択的アウトライン（鋼側は青紫暗色、柄側は焦げ茶）
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = x + y < 176 ? INK_D : INK_W;
        }
      }
    }

    // 振り下ろし側の鋭い先端にきらめきスター
    const tvR = 66.0;
    const tuR = 51.0 - 0.0086 * tvR * tvR;
    const rx = clamp(pivX + tuR * ca - tvR * sa, 12, SIZE - 13);
    const ry = clamp(pivY + tuR * sa + tvR * ca, 12, SIZE - 13);
    if (f >= 18 && f <= 29) {
      const p = Math.sin(((f - 18) / 11) * Math.PI);
      drawSpark(rx, ry, Math.round(p * 8.5), GOLD_GLINT);
    }
    if (f >= 3 && f <= 12) {
      const tvL = -64.5;
      const tuL = 51.0 - 0.0086 * tvL * tvL;
      const lx = clamp(pivX + tuL * ca - tvL * sa, 12, SIZE - 13);
      const ly = clamp(pivY + tuL * sa + tvL * ca, 12, SIZE - 13);
      const p2 = Math.sin(((f - 3) / 9) * Math.PI);
      drawSpark(lx, ly, Math.round(p2 * 6.0), STEEL[6]);
    }

    // 振り下ろしの風切りスピードライン
    if (f >= 15 && f <= 19) {
      for (let k = 0; k < 10; k++) {
        const sx = Math.round(clamp(rx + 6 - k * 1.4, 8, SIZE - 9));
        const sy = Math.round(clamp(ry - 8 - k * 2.2, 8, SIZE - 9));
        const c = k < 5 ? WHITE : STEEL[5];
        buf[sy * SIZE + sx] = c;
        buf[sy * SIZE + (sx - 1)] = STEEL[4];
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
return tool_iron_pickaxe_hi;
},
function(){
const tool_wood_torch_hi = (() => {
  // 木のたいまつ 12fps・32コマ
  const SIZE = 164;
  const PERIOD = 32;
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

  const INK_D = hex("#221421");
  const INK_F = hex("#611a14");
  const WOOD = [
    hex("#2d150f"), hex("#472216"), hex("#693520"), hex("#8f4b2b"),
    hex("#b86637"), hex("#db8748"), hex("#f5b164")
  ];
  const CLOTH = [
    hex("#291c18"), hex("#452f27"), hex("#664638"), hex("#8a624a"),
    hex("#b08261"), hex("#d6a87c")
  ];
  const IRON = [hex("#1f2230"), hex("#3a4054"), hex("#5d6782"), hex("#8e9cb8"), hex("#c7d4e6")];
  const FLAME = [
    hex("#941712"), hex("#c92c14"), hex("#eb5415"), hex("#ff8817"),
    hex("#ffbc26"), hex("#ffe554"), hex("#fff69c"), hex("#fffdf0")
  ];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.4), 0, n);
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
    const flicker = 0.5 + 0.5 * Math.sin(ph * 3 + 0.4);
    const swayBase = Math.sin(ph * 2) * 3.0;

    // 1. たくましくわずかに傾いた木柄（左下→上中央）
    const ax = 66, ay = 143;
    const bx = 87, by = 80;
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    for (let y = 65; y <= 148; y++) {
      for (let x = 44; x <= 116; x++) {
        const rx = x - ax;
        const ry = y - ay;
        const t = rx * ux + ry * uy;
        const s = rx * nx + ry * ny;
        if (t < -2 || t > len + 6) continue;
        const hw = 7.4 + (t / len) * 6.0;
        if (Math.abs(s) > hw) continue;
        const sn = s / hw;

        if (t < 2.5) {
          // 柄尻の切り口
          put(x, y, pick(WOOD, clamp(0.28 - sn * 0.16, 0.04, 0.9), x, y));
        } else if (t > len - 17.5 && t <= len - 9.8) {
          // 焦げ防止と布固定のリベット付き鉄輪
          let iv = 0.46 - sn * 0.34 + flicker * 0.18 * Math.max(0, 1 - Math.abs(sn));
          if (t < len - 15.6 || t > len - 11.4) iv -= 0.16;
          if (Math.hypot(s - 3.6, t - (len - 13.5)) < 1.8 || Math.hypot(s + 3.6, t - (len - 13.5)) < 1.8) iv += 0.32;
          put(x, y, pick(IRON, clamp(iv, 0.04, 0.98), x, y));
        } else if (t > len - 9.8) {
          // 鉄輪上の布巻き根元
          const weave = Math.sin(t * 0.9 + s * 0.6) > 0.25 ? 0.12 : -0.06;
          const cv = 0.34 - sn * 0.28 + weave + flicker * 0.22;
          put(x, y, pick(CLOTH, clamp(cv, 0.04, 0.98), x, y));
        } else {
          // 樹皮と炎の照り返しを受ける木目
          const bark = Math.sin(s * 1.15 + Math.sin(t * 0.16) * 2.2) > 0.62 ? -0.18 : 0.03;
          const pore = (hash(x, y) - 0.5) * 0.07;
          const fireBounce = Math.pow(Math.max(0, t / len), 1.8) * (0.14 + flicker * 0.18);
          const char = t > len - 24 ? -0.14 * ((t - (len - 24)) / 7) : 0;
          const wv = 0.44 - sn * 0.34 + bark + pore + fireBounce + char;
          put(x, y, pick(WOOD, clamp(wv, 0.03, 0.98), x, y));
        }
      }
    }

    // 2. 先端に厚く巻き付けた粗織り布の燃え皿
    const cx = 88, cy = 72;
    for (let y = 56; y <= 88; y++) {
      for (let x = 62; x <= 114; x++) {
        const ex = (x - cx) / 21.8;
        const ey = (y - cy) / 13.0;
        const d = ex * ex + ey * ey;
        if (d > 1.0) continue;
        // 交差する巻き布ひだ＋織目
        const fold1 = Math.sin((x - y * 0.68) * 0.34);
        const fold2 = Math.sin((x + y * 0.55) * 0.28);
        const loom = ((x & 1) !== (y & 1)) ? -0.05 : 0.04;
        if (y <= 65 && d < 0.72) {
          // 炎に焦げた布縁と赤橙の照り返し
          const fv = 0.22 + (1 - d) * 0.42 + flicker * 0.18;
          put(x, y, fv > 0.42 ? pick(FLAME, clamp(fv * 0.5, 0, 0.4), x, y) : pick(CLOTH, clamp(0.18 + flicker * 0.25, 0, 0.8), x, y));
          continue;
        }
        let cv = 0.38 + (fold1 * 0.14 + fold2 * 0.10) + loom + (hash(x, y) - 0.5) * 0.08;
        if (y < 69) cv += 0.24 + flicker * 0.16;
        if (ex > 0.38 || ey > 0.52) cv -= 0.24;
        put(x, y, pick(CLOTH, clamp(cv, 0.02, 0.98), x, y));
      }
    }

    // 左横に垂れ下がったほつれた布端
    for (let k = 0; k < 14; k++) {
      const tx = 68 - Math.round(k * 0.32 + Math.sin(ph + k * 0.25) * 0.8);
      const ty = 76 + k;
      const w = k < 10 ? 3 : 2;
      for (let i = 0; i < w; i++) {
        put(tx + i, ty, CLOTH[clamp(i === 0 ? 3 : i === 1 ? 2 : 0, 0, 5)]);
      }
    }

    // 3. 大きくゆらゆら燃え上がる多層炎（白熱核→黄→橙→朱赤）
    const flameH = 52 + Math.round(Math.sin(ph * 2) * 5.0 + Math.cos(ph * 3) * 2.5);
    const baseY = 70;
    for (let j = 0; j < flameH; j++) {
      const bt = j / Math.max(1, flameH - 1);
      const sway = swayBase * bt * 1.4
        + Math.sin(ph * 2 - bt * 3.5) * (2.5 + bt * 9.5)
        + Math.cos(ph * 3 - bt * 2.2) * (1.2 + bt * 3.8);
      const prof = bt < 0.24
        ? 0.72 + Math.sin((bt / 0.24) * Math.PI * 0.5) * 0.34
        : Math.pow(1 - (bt - 0.24) / 0.76, 0.72) * 1.06;
      const hw = 22.8 * prof;
      const y = baseY - j;
      if (y < 14) continue;

      for (let x = Math.floor(cx + sway - hw - 3); x <= Math.ceil(cx + sway + hw + 3); x++) {
        const dx = Math.abs(x - (cx + sway)) / Math.max(0.8, hw);
        const lick = Math.sin(ph * 4 + j * 0.32 + (x < cx + sway ? 0 : 2.3)) * 0.14;
        const r = dx + lick;
        if (r > 1.0) continue;

        // 温度スコア（高いほど白熱）
        let temp = (1 - r) * 0.72 + (1 - bt) * 0.52;
        if (bt < 0.22 && r < 0.42) temp += 0.28;
        if (bt > 0.80) temp -= 0.18;
        // 繊細な火炎ノイズ
        temp += (Math.sin(x * 0.25 + y * 0.22 + ph * 2) * 0.05);
        put(x, y, pick(FLAME, clamp(temp, 0.02, 0.99), x, y));
      }
    }

    // 左右から躍る補助の炎舌
    const drawTongue = (ox, height, dir, phaseOff) => {
      for (let j = 0; j < height; j++) {
        const bt = j / Math.max(1, height - 1);
        const sx = ox + Math.sin(bt * 2.8 + ph * 2 + phaseOff) * 2.6 * dir;
        const hw = Math.max(1.2, (1 - bt) * 5.2);
        const y = 62 - j;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const r = Math.abs(dx) / hw;
          const temp = (1 - r) * 0.5 + (1 - bt) * 0.35;
          put(Math.round(sx + dx), y, pick(FLAME, clamp(temp, 0.03, 0.78), Math.round(sx + dx), y));
        }
      }
    };
    drawTongue(71, Math.round(16 + Math.sin(ph * 2 + 1.1) * 5.5), -1, 0.5);
    drawTongue(105, Math.round(18 + Math.cos(ph * 2 + 0.6) * 5.5), 1, 2.2);

    // 4. 選択的アウトライン（炎周囲は深い臙脂赤、木柄・布は暗紫黒）
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = y < 58 ? INK_F : INK_D;
        }
      }
    }

    // 5. 舞い上がる火の粉（余白を確保して優雅に上昇）
    const sparks = [
      { bx: 74, off: 0.0, amp: 8.5, sz: 2 },
      { bx: 102, off: 0.21, amp: 7.5, sz: 2 },
      { bx: 88, off: 0.43, amp: 10.0, sz: 3 },
      { bx: 68, off: 0.62, amp: 6.2, sz: 1 },
      { bx: 112, off: 0.77, amp: 7.0, sz: 2 },
      { bx: 82, off: 0.90, amp: 6.5, sz: 1 }
    ];
    for (const sp of sparks) {
      const life = ((f / PERIOD) + sp.off) % 1;
      const sx = Math.round(sp.bx + Math.sin(life * Math.PI * 2 + sp.off * 9) * sp.amp);
      const sy = Math.round(58 - life * 44);
      if (sy < 9 || sx < 9 || sx > SIZE - 10) continue;
      const c = life < 0.3 ? FLAME[6] : life < 0.62 ? FLAME[4] : FLAME[2];
      put(sx, sy, c);
      if (sp.sz >= 2 && life < 0.72) {
        put(sx, sy - 1, life < 0.35 ? FLAME[7] : FLAME[5]);
        if (sp.sz === 3) {
          put(sx - 1, sy, FLAME[3]);
          put(sx + 1, sy, FLAME[3]);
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
return tool_wood_torch_hi;
},
function(){
const tool_camp_lantern_hi = (() => {
  // キャンプランタン 12fps・36コマ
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

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = rgb("#21121d");
  const INK_R = rgb("#47131e");
  const ENAMEL = [
    rgb("#450b16"), rgb("#6e141f"), rgb("#9c2026"), rgb("#c7322e"),
    rgb("#e6533e"), rgb("#fa7f5c"), rgb("#ffb08f")
  ];
  const METAL = [
    rgb("#262c3d"), rgb("#465069"), rgb("#6d7b99"), rgb("#9eb0cc"),
    rgb("#d0def2"), rgb("#f2f7ff")
  ];
  const GLASS = [rgb("#5c789c"), rgb("#8db2d6"), rgb("#c4e0f7"), rgb("#eef7ff"), rgb("#ffffff")];
  const LIGHT = [
    rgb("#4d1e10"), rgb("#8a3514"), rgb("#c95a18"), rgb("#f28b1f"),
    rgb("#ffba33"), rgb("#ffe06b"), rgb("#fff5ad"), rgb("#fffef0")
  ];
  const BRASS = [rgb("#613a10"), rgb("#9c631c"), rgb("#d99c32"), rgb("#ffd96e")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.38), 0, n);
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
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2 + 0.5);
    const sway = Math.sin(ph) * 5.2;
    const cx = 82;

    // 1. 背後の揺れるワイヤーハンドル（上アーチ）
    for (let k = 0; k <= 120; k++) {
      const a = Math.PI + (k / 120) * Math.PI;
      const amt = -Math.sin(a);
      const hx = cx + Math.cos(a) * 35.0 + sway * amt * 1.15;
      const hy = 53.0 + Math.sin(a) * 33.0;
      for (let t = -1.5; t <= 1.5; t += 0.75) {
        const ny = -Math.sin(a);
        const mv = clamp(0.38 + ny * 0.34 - (t > 0.2 ? 0.22 : 0) + (Math.cos(a) < 0 ? 0.14 : -0.06), 0.04, 0.98);
        put(Math.round(hx), Math.round(hy + t), pick(METAL, mv, Math.round(hx), Math.round(hy + t)));
      }
    }

    // 2. 透明ガラスのホヤ（丸みのあるタル型）＋内部の温かな灯り
    for (let y = 63; y <= 112; y++) {
      const ty = (y - 87.5) / 25.0;
      const bulge = Math.sqrt(Math.max(0.26, 1 - ty * ty * 0.62));
      const hw = 27.5 * bulge;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const r = Math.hypot(dx / (23.0 + pulse * 3.8), (y - 92.5) / (20.5 + pulse * 3.0));
        let col;

        if (r < 0.98) {
          const temp = clamp(1.02 - r * 0.88 + pulse * 0.12, 0.06, 0.99);
          col = pick(LIGHT, temp, x, y);
        } else {
          col = pick(LIGHT, clamp(0.18 - (r - 0.98) * 0.4 + glow * 0.08, 0.02, 0.35), x, y);
        }

        // 中央のしずく型の炎
        const flameTop = 76 - Math.round(pulse * 2.8);
        if (y >= flameTop && y <= 98) {
          const ft = (y - flameTop) / Math.max(1, 98 - flameTop);
          const fw = Math.sin(ft * Math.PI * 0.84) * (7.2 + pulse * 1.4);
          const fx = Math.sin(ph * 3) * (1 - ft) * 1.8;
          if (Math.abs(dx - fx) <= fw) {
            const fNorm = Math.abs(dx - fx) / Math.max(0.6, fw);
            const coreT = clamp((1 - fNorm) * 0.65 + ft * 0.48, 0.4, 1.0);
            col = pick(LIGHT, coreT, x, y);
          }
        }

        // 真鍮の芯台・バーナー
        if (y >= 99 && y <= 108 && Math.abs(dx) <= 8.2) {
          const u = dx / 8.2;
          if (y <= 101) col = pick(BRASS, clamp(0.62 - u * 0.28 + pulse * 0.16, 0.1, 0.98), x, y);
          else col = pick(METAL, clamp(0.32 - u * 0.28, 0.04, 0.82), x, y);
        }

        // ガラスのクールなフレネル反射縁
        const edge = hw - Math.abs(dx);
        if (edge < 3.6) {
          if (dx < 0) col = edge < 1.5 ? GLASS[3] : edge < 2.6 ? GLASS[2] : GLASS[1];
          else col = edge < 1.8 ? GLASS[0] : GLASS[1];
        }
        // 左上のカーブした艶ハイライト窓
        if (dx < -10.0 && dx > -19.5 && y >= 68 && y <= 94) {
          const arcX = -15.5 + ty * ty * 4.2;
          const da = Math.abs(dx - arcX);
          if (da < 2.1) col = GLASS[4];
          else if (da < 3.6) col = GLASS[3];
        }
        // 右側の細い二次ガラス反射
        if (dx > 13.0 && dx < 18.2 && y >= 72 && y <= 95) {
          const arcR = 15.6 - ty * ty * 2.5;
          if (Math.abs(dx - arcR) < 1.4) col = GLASS[2];
        }
        put(x, y, col);
      }
    }

    // 3. 左右の赤い空気パイプフレーム＋金属ワイヤーガード
    for (const side of [-1, 1]) {
      // ガラスを守っている縦ガードワイヤー
      const gx = cx + side * 17;
      for (let y = 69; y <= 107; y++) {
        put(gx, y, METAL[side < 0 ? 3 : 2]);
        put(gx + 1, y, METAL[side < 0 ? 1 : 0]);
      }

      // 大きく弧を描く赤い空気パイプ
      for (let y = 57; y <= 115; y++) {
        const t = (y - 57) / 58;
        const bend = Math.sin(t * Math.PI) * 9.5;
        const px = cx + side * (32.5 + bend);
        for (let d = -5; d <= 5; d++) {
          const x = Math.round(px + d);
          const u = d / 5; // -1=左 +1=右
          const innerLight = side < 0 ? u : -u;
          const warmBounce = innerLight > 0.25 && y > 70 && y < 106 ? (0.14 + glow * 0.20) : 0;
          let ev = (side < 0 ? 0.56 - u * 0.34 : 0.40 - u * 0.32) + warmBounce;
          if (side < 0 && d <= -3 && t > 0.14 && t < 0.72) ev += 0.20;
          put(x, y, pick(ENAMEL, clamp(ev, 0.04, 0.99), x, y));
        }
      }

      // ハンドル取り付けリベット耳
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = 0; dx <= 5; dx++) {
          const ex = cx + side * (35 + dx);
          const mv = 0.58 - (dy / 6) * 0.36 - (side > 0 ? 0.18 : 0);
          put(ex, 53 + dy, pick(METAL, clamp(mv, 0.08, 0.96), ex, 53 + dy));
        }
      }
    }

    // 水平のワイヤーガードリング2本
    for (const gy of [78, 92]) {
      for (let dx = -25; dx <= 25; dx++) {
        if (Math.abs(dx) > 25) continue;
        const u = dx / 25;
        put(cx + dx, gy, pick(METAL, clamp(0.56 - Math.abs(u) * 0.16 - u * 0.14, 0.12, 0.95), cx + dx, gy));
        put(cx + dx, gy + 1, METAL[0]);
      }
    }

    // 4. 上部の赤いホーロードーム笠（通気口つき）
    for (let y = 40; y <= 67; y++) {
      const t = (y - 40) / 27;
      let hw;
      if (t < 0.32) hw = 15.5 + (t / 0.32) * 8.5;
      else if (t < 0.76) hw = 24.0 + ((t - 0.32) / 0.44) * 18.0;
      else hw = 42.0 + ((t - 0.76) / 0.24) * 4.5;

      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let ev = 0.56 - u * 0.38 - t * 0.12;
        if (t > 0.76) ev = 0.62 - u * 0.34 - (t - 0.76) * 0.8;
        if (y >= 65) {
          // 笠のつば裏に灯りの温かい照り返し
          ev = Math.abs(u) < 0.65 ? 0.55 + glow * 0.28 : 0.14;
        }
        // ホーローの艶ハイライト帯
        if (u > -0.52 && u < -0.26 && t > 0.12 && t < 0.72) ev += 0.26;
        // 通気スリット窓
        if (y >= 46 && y <= 52 && (Math.abs(x - cx) >= 4 && Math.abs(x - cx) <= 7 || Math.abs(x - cx) >= 12 && Math.abs(x - cx) <= 15)) {
          ev = 0.04;
        }
        put(x, y, pick(ENAMEL, clamp(ev, 0.02, 0.99), x, y));
      }
    }
    // 笠頂点の金属ノブリング
    for (let y = 34; y <= 39; y++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (y === 34 && Math.abs(dx) > 6) continue;
        const mv = 0.60 - (dx / 8) * 0.32 - (y - 34) * 0.08;
        put(cx + dx, y, pick(METAL, clamp(mv, 0.06, 0.98), cx + dx, y));
      }
    }

    // 5. 下部の赤い円筒燃料タンク（給油キャップ＆調光つまみ付き）
    for (let y = 109; y <= 143; y++) {
      const t = (y - 109) / 34;
      const hw = t < 0.20 ? 32.5 + t * 40.0
        : t < 0.84 ? 40.5 + Math.sin(((t - 0.2) / 0.64) * Math.PI) * 1.8
        : 43.2 - (t - 0.84) * 6.0;

      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let ev = 0.56 - u * 0.40;
        if (y <= 111) {
          ev = Math.abs(u) < 0.62 ? 0.58 + glow * 0.28 : 0.34;
        } else if (y === 112 || y === 113) {
          ev = 0.14;
        } else if (y >= 139) {
          ev = 0.16 - u * 0.12;
        } else if (y === 132 || y === 133) {
          // プレス成型リム段差
          ev = y === 132 ? ev + 0.18 : 0.12;
        } else if (u > -0.56 && u < -0.30 && y > 114 && y < 130) {
          ev += 0.28;
        }
        put(x, y, pick(ENAMEL, clamp(ev, 0.03, 0.99), x, y));
      }
    }

    // 右側の真鍮給油キャップ
    for (let y = 117; y <= 126; y++) {
      for (let x = cx + 19; x <= cx + 31; x++) {
        const dx = x - (cx + 19);
        const knurl = (dx % 2 === 0 && y > 119 && y < 125) ? -0.14 : 0.08;
        const bv = 0.62 - (dx / 12) * 0.42 - ((y - 117) / 9) * 0.22 + knurl;
        put(x, y, pick(BRASS, clamp(bv, 0.06, 0.98), x, y));
      }
    }
    // 左側の調光ダイヤル
    for (let y = 119; y <= 128; y++) {
      for (let x = cx - 30; x <= cx - 22; x++) {
        const dx = x - (cx - 26), dy = y - 123.5;
        if (Math.hypot(dx, dy) > 4.6) continue;
        const mv = 0.54 - dx * 0.08 - dy * 0.08;
        put(x, y, pick(METAL, clamp(mv, 0.06, 0.96), x, y));
      }
    }

    // 6. 選択的アウトライン（赤ホーロー付近は深い臙脂、底部・金具は暗紫黒）
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = y < 108 && y > 40 ? INK_R : INK_D;
        }
      }
    }

    // 7. 脈動ピークに合わせてホヤ外に優しく灯る光の粒
    if (pulse > 0.52) {
      const k = (pulse - 0.52) / 0.48;
      const pts = [[31, 80], [133, 88], [35, 101], [129, 72]];
      for (const [gx, gy] of pts) {
        put(gx, gy, LIGHT[7]);
        if (k > 0.45) {
          put(gx - 1, gy, LIGHT[5]); put(gx + 1, gy, LIGHT[5]);
          put(gx, gy - 1, LIGHT[5]); put(gx, gy + 1, LIGHT[5]);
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
return tool_camp_lantern_hi;
},
function(){
const tool_coin_pouch_hi = (() => {
  // 金貨の巾着 12fps・36コマ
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

  const INK_D = c32("#21121c");
  const INK_W = c32("#452117");
  const LEATHER = [
    c32("#361812"), c32("#54271b"), c32("#783b24"), c32("#9e522f"),
    c32("#c26f3c"), c32("#de9154"), c32("#f2b678")
  ];
  const CORD = [c32("#663f1a"), c32("#96642b"), c32("#c79144"), c32("#ebd07a"), c32("#fff3be")];
  const GOLD = [
    c32("#6b360a"), c32("#9c5b10"), c32("#cf8719"), c32("#f0b529"),
    c32("#ffd954"), c32("#fff29e"), c32("#ffffff")
  ];
  const WHITE = c32("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function pick(ramp, v, x, y) {
    const n = ramp.length - 1;
    const k = clamp(Math.floor(v * n + bayer(x, y) * 0.4), 0, n);
    return ramp[k];
  }

  function put(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > SIZE - 5 || y > SIZE - 5) return;
    const i = y * SIZE + x;
    buf[i] = c;
    occ[i] = 1;
  }

  function drawCoin(cx, cy, rx, ry, shine) {
    const y0 = Math.floor(cy - ry - 2);
    const y1 = Math.ceil(cy + ry + 6);
    const x0 = Math.floor(cx - rx - 2);
    const x1 = Math.ceil(cx + rx + 2);
    const thick = 4.6;

    // 側面の厚みとギザ縁（ミルドエッジ）
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dyS = (y - (cy + thick)) / ry;
        if (y > cy && dx * dx + dyS * dyS <= 1.0) {
          const reed = (x & 1) === 0 ? -0.10 : 0.06;
          put(x, y, pick(GOLD, clamp(0.24 - dx * 0.16 + reed, 0.04, 0.62), x, y));
        }
      }
    }

    // 表面（盛り上がったリム・星型レリーフ刻印・光沢スイープ）
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const r = Math.hypot(dx, dy);
        if (r > 1.0) continue;

        let v = 0.56 - dx * 0.24 - dy * 0.28;
        if (r > 0.78) {
          // 盛り上がった縁リム
          v = 0.52 - dx * 0.34 - dy * 0.38;
        } else if (r > 0.68) {
          // 内縁の溝
          v = 0.26 - dx * 0.14 - dy * 0.14;
        } else {
          // 中央のエンボスひし形紋章（文字なし）
          const diam = Math.abs(dx) * 1.15 + Math.abs(dy) * 1.0;
          if (diam < 0.42) v += diam < 0.24 ? 0.22 : -0.14;
        }

        const sweep = (x - cx) + (y - cy) * 0.68;
        const dS = Math.abs(sweep - shine);
        if (dS < 2.6) v = 1.0;
        else if (dS < 5.0) v = clamp(v + 0.30, 0, 0.98);
        put(x, y, pick(GOLD, clamp(v, 0.04, 1.0), x, y));
      }
    }
  }

  function render(f) {
    buf.fill(0);
    occ.fill(0);

    // ぽんと可愛く弾むスクワッシュ＆ストレッチ
    let dy = 0, sx = 1.0, sy = 1.0, cordLag = 0;
    if (f >= 4 && f <= 6) { dy = 3.5; sx = 1.06; sy = 0.94; cordLag = -3.8; }
    else if (f >= 7 && f <= 12) {
      const p = Math.sin(((f - 7) / 5) * Math.PI);
      dy = -10.5 * p;
      sx = 0.95; sy = 1.05;
      cordLag = 6.8 * p;
    } else if (f >= 13 && f <= 16) {
      const p = Math.sin(((f - 13) / 3) * Math.PI);
      dy = 3.0 * p;
      sx = 1.04; sy = 0.96;
      cordLag = -3.2 * p;
    }

    const shine = -30 + (f / PERIOD) * 60;
    const cx = 74;
    const baseY = 136;

    // 1. 口から溢れて覗いている金貨たち
    drawCoin(cx - 12, 46 + dy * 1.18, 12.6, 10.0, shine);
    drawCoin(cx + 15, 42 + dy * 1.22, 13.0, 10.4, shine - 6);
    drawCoin(cx + 1, 35 + dy * 1.28, 13.8, 11.0, shine + 4);

    // 2. ふっくらした茶革の巾着袋（シボ感・ひだ・ステッチ付き）
    for (let y = 48; y <= 138; y++) {
      const ty = (y - 48) / 90;
      let hw;
      if (ty < 0.17) {
        hw = 29.8 - (ty / 0.17) * 9.5;
      } else if (ty < 0.28) {
        hw = 20.3 + ((ty - 0.17) / 0.11) * 2.8;
      } else {
        const bt = (ty - 0.28) / 0.72;
        hw = 23.1 + Math.sin(Math.pow(bt, 0.72) * Math.PI * 0.88) * 25.5;
        if (bt > 0.82) hw -= Math.pow((bt - 0.82) / 0.18, 2) * 11.5;
      }
      const wScaled = hw * sx;
      const py = Math.round(baseY + (y - baseY) * sy + dy);

      for (let x = Math.round(cx - wScaled); x <= Math.round(cx + wScaled); x++) {
        const u = (x - cx) / Math.max(1, wScaled);
        const pebble = (hash(x >> 1, y >> 1) - 0.5) * 0.08 + (hash(x, y) - 0.5) * 0.05;
        let v;

        if (ty < 0.18) {
          // くしゅっと広がったフリル口
          const fold = Math.sin(u * 11.5);
          v = 0.44 - u * 0.18 + fold * 0.22 + pebble;
          if (y === 48) v += 0.12;
        } else if (ty < 0.29) {
          v = 0.34 - u * 0.22 + pebble;
        } else {
          // 丸く膨らんだお腹の立体陰影＋革ハイライト
          const d = Math.hypot((u + 0.28) * 1.05, (ty - 0.56) * 1.9);
          v = clamp(0.86 - d * 0.62, 0.08, 0.96) + pebble;
          // 首元から放射状に広がる深い革じわ
          if (ty < 0.50) {
            const crease = Math.abs(Math.sin(u * 8.4));
            if (crease > 0.84) v -= (1 - (ty - 0.29) / 0.21) * 0.28;
          }
          // 中央縦の手縫いサドルステッチ
          if (ty > 0.38 && ty < 0.88 && Math.abs(u) < 0.032) {
            v = (y % 6 < 3) ? 0.10 : 0.72;
          }
          // 底面・右縁の落ち影
          if (ty > 0.85) v -= 0.24;
          if (u > 0.70) v -= 0.20;
        }
        put(x, py, pick(LEATHER, clamp(v, 0.03, 0.98), x, py));
      }
    }

    // 3. 首元を縛る編み麻紐・結び玉・揺れるタッセル房
    const neckY = Math.round(baseY + (68 - baseY) * sy + dy);
    const nHalf = Math.round(24 * sx);
    for (let x = cx - nHalf; x <= cx + nHalf; x++) {
      const u = (x - cx) / Math.max(1, nHalf);
      const braid = Math.sin(x * 0.75) * 0.14;
      for (let t = -3; t <= 3; t++) {
        const cv = 0.56 - t * 0.12 - u * 0.18 + braid;
        put(x, neckY + t, pick(CORD, clamp(cv, 0.04, 0.98), x, neckY + t));
      }
    }
    // 結び目の玉
    for (let yy = -5; yy <= 5; yy++) {
      for (let xx = -6; xx <= 6; xx++) {
        if (Math.hypot(xx * 0.9, yy) > 5.4) continue;
        const cv = 0.62 - xx * 0.07 - yy * 0.09;
        put(cx + 5 + xx, neckY + yy, pick(CORD, clamp(cv, 0.04, 0.99), cx + 5 + xx, neckY + yy));
      }
    }
    // 垂れ下がって遅れて揺れる2本の紐
    for (let k = 1; k <= 25; k++) {
      const t = k / 25;
      const lx = Math.round(cx + 2 - t * 9.0 + cordLag * t);
      const ly = Math.round(neckY + 3 + k);
      const rx = Math.round(cx + 10 + t * 11.5 + cordLag * t * 1.15);
      const ry = Math.round(neckY + 3 + k * 0.92);
      const tw = (k % 3 === 0) ? 0.16 : -0.04;
      for (let w = -1; w <= 1; w++) {
        put(lx + w, ly, pick(CORD, clamp(0.54 - w * 0.18 + tw, 0.05, 0.95), lx + w, ly));
        put(rx + w, ry, pick(CORD, clamp(0.46 - w * 0.18 + tw, 0.05, 0.92), rx + w, ry));
      }
      // 先端の房
      if (k === 25) {
        for (let fdy = 1; fdy <= 4; fdy++) {
          for (let fdx = -2; fdx <= 2; fdx++) {
            put(lx + fdx, ly + fdy, CORD[fdx < 0 ? 3 : 2]);
            put(rx + fdx, ry + fdy, CORD[fdx < 0 ? 2 : 1]);
          }
        }
      }
    }

    // 4. 巾着の右横にこぼれ積み上がった金貨たち
    const cHop = Math.min(0, dy * 0.42);
    drawCoin(119, 108 + cHop, 12.6, 9.2, shine - 10);
    drawCoin(111, 124, 13.4, 9.6, shine);
    drawCoin(128, 129, 12.2, 8.8, shine + 8);

    // 5. 選択的アウトライン（金貨・左上は焦げ茶、右下は暗紫黒）
    for (let y = 5; y < SIZE - 5; y++) {
      for (let x = 5; x < SIZE - 5; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = y < 105 && x < 115 ? INK_W : INK_D;
        }
      }
    }

    // 6. きらりと光る金貨スター
    const star = (sx, sy, r) => {
      if (r < 1) return;
      sx = Math.round(sx); sy = Math.round(sy);
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.6 ? GOLD[5] : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c);
        put(sx, sy - k, c); put(sx, sy + k, c);
      }
    };
    if (f >= 6 && f <= 20) {
      const p = Math.sin(((f - 6) / 14) * Math.PI);
      star(88, 25 + dy * 0.4, Math.round(p * 8.0));
    }
    if (f >= 20 && f <= 33) {
      const p = Math.sin(((f - 20) / 13) * Math.PI);
      star(132, 118, Math.round(p * 6.8));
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
return tool_coin_pouch_hi;
},
function(){
const tool_compass_classic_hi = (() => {
  // 丸い方位磁針 12fps・48コマ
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

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = pack("#221524");
  const INK_B = pack("#4f2f12");
  const BRASS = [
    pack("#4a280b"), pack("#784614"), pack("#ab6c1d"), pack("#d4962c"),
    pack("#f2c249"), pack("#ffe682"), pack("#fff8c7")
  ];
  const DIAL = [pack("#9aa7bf"), pack("#bfcae0"), pack("#dfe7f5"), pack("#f2f6fc"), pack("#ffffff")];
  const RED = [pack("#5e101d"), pack("#991c28"), pack("#d13032"), pack("#f25a4e"), pack("#ff9c8c")];
  const SILV = [pack("#6a7794"), pack("#9aa8c4"), pack("#cbd6e8"), pack("#f2f6fc")];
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

  // 静止ケース＆文字盤を事前計算して毎フレームの速度を高速化
  const cx = 82;
  const cy = 91;
  const outerR = 54.5;
  const innerR = 42.2;

  const bezelInfo = new Float32Array(TOTAL); // >0 = ベゼル基礎光量, -1 = 対象外
  const bezelAngle = new Float32Array(TOTAL);
  const staticBuf = new Uint32Array(TOTAL);
  const staticOcc = new Uint8Array(TOTAL);
  const outlineMask = new Uint8Array(TOTAL);

  for (let y = 12; y <= 152; y++) {
    for (let x = 22; x <= 142; x++) {
      const i = y * SIZE + x;
      bezelInfo[i] = -1;
      const dx = x - cx;
      const dy = y - cy;

      // 1. 上部の丸い吊りリング
      const ringD = Math.hypot(dx, y - 26.5);
      if (ringD <= 13.8 && ringD >= 7.6) {
        const ang = Math.atan2(y - 26.5, dx);
        const rim = 1 - Math.abs(ringD - 10.7) / 3.2;
        const bv = 0.56 - Math.cos(ang) * 0.22 - Math.sin(ang) * 0.28 + rim * 0.16;
        staticBuf[i] = pick(BRASS, clamp(bv, 0.04, 0.99), x, y);
        staticOcc[i] = 1;
        continue;
      }

      // 2. ギザギザ彫りの竜頭（つまみ柱）
      if (y >= 29 && y <= 41 && Math.abs(dx) <= (y <= 35 ? 9.5 : 7.5)) {
        const knurl = y <= 35 ? ((Math.round(dx + 12) % 3 === 0) ? -0.20 : 0.10) : 0;
        const bv = 0.54 - (dx / 10) * 0.30 + knurl;
        staticBuf[i] = pick(BRASS, clamp(bv, 0.04, 0.98), x, y);
        staticOcc[i] = 1;
        continue;
      }

      // 3. ケース下部の立体厚みリム
      const r = Math.hypot(dx, dy);
      if (dy > 0 && r > outerR - 3.5) {
        const rBot = Math.hypot(dx, y - (cy + 5.8));
        if (rBot <= outerR) {
          const bv = 0.24 - (dx / outerR) * 0.18;
          staticBuf[i] = pick(BRASS, clamp(bv, 0.02, 0.52), x, y);
          staticOcc[i] = 1;
          continue;
        }
      }

      if (r > outerR) continue;

      if (r > innerR) {
        // 多段面取りの真鍮ベゼル
        const u = dx / outerR;
        const v = dy / outerR;
        const mid = (outerR + innerR) * 0.5;
        const rim = 1 - Math.abs(r - mid) / ((outerR - innerR) * 0.58);
        let bv = 0.44 - 0.34 * u - 0.38 * v + 0.30 * clamp(rim, 0, 1);
        // 内外段差ステップ
        if (r > outerR - 2.6 && u + v > 0.2) bv -= 0.22;
        if (r < innerR + 2.5) bv = v < 0.1 ? 0.12 : 0.28;
        if (Math.abs(r - (innerR + 5.0)) < 0.9) bv -= 0.14;
        bezelInfo[i] = clamp(bv, 0.03, 0.98);
        bezelAngle[i] = u * 0.7 - v * 0.7;
        staticBuf[i] = pick(BRASS, bezelInfo[i], x, y);
        staticOcc[i] = 1;
      } else {
        // 磁針を収めるアイボリー文字盤（中央コンパスローズ＋東西南北目盛り）
        const u = dx / innerR;
        const v = dy / innerR;
        let dv = 0.80 - u * 0.08 - v * 0.10;
        // ベゼルの落ち影
        if (r > innerR - 4.5) {
          dv -= (u * -0.5 + v * -0.6 < -0.15) ? 0.42 : 0.16;
        }
        let col = pick(DIAL, clamp(dv, 0.05, 0.99), x, y);

        // 繊細なコンパスローズ星模様
        const ang = Math.atan2(dy, dx);
        const star4 = Math.abs(Math.cos(ang * 2));
        const starDiag = Math.abs(Math.sin(ang * 2));
        if (r < 27.0 && r > 6.0) {
          const rMain = 26.0 * Math.pow(star4, 3.2);
          const rSub = 18.0 * Math.pow(starDiag, 3.2);
          if (r < rMain) {
            const side = Math.sin(ang * 4) > 0;
            col = side ? DIAL[1] : DIAL[2];
          } else if (r < rSub) {
            const side = Math.cos(ang * 4) > 0;
            col = side ? DIAL[0] : DIAL[2];
          }
        }
        // 外周の飾り細円
        if (Math.abs(r - 32.0) < 0.8 || Math.abs(r - 38.2) < 0.8) {
          col = DIAL[1];
        }

        // 目盛り（文字なし・北は赤い三角形）
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        if (dy <= -28.0 && dy >= -40.5 && ax <= (dy + 41.2) * 0.56) {
          col = dx < 0 ? RED[3] : RED[1];
        } else if (dy >= 29.0 && dy <= 39.2 && ax <= 2.4) {
          col = BRASS[0];
        } else if (dx >= 29.0 && dx <= 39.2 && ay <= 2.4) {
          col = BRASS[0];
        } else if (dx <= -29.0 && dx >= -39.2 && ay <= 2.4) {
          col = BRASS[0];
        } else {
          // 16方向の繊細な目盛り線
          const major = Math.abs(Math.sin(ang * 4)) < 0.055;
          const minor = Math.abs(Math.sin(ang * 8)) < 0.05;
          if (major && r >= 31.5 && r <= 39.0) col = BRASS[1];
          else if (minor && r >= 34.5 && r <= 38.5) col = DIAL[0];
        }

        staticBuf[i] = col;
        staticOcc[i] = 1;
      }
    }
  }

  // アウトライン位置を事前記録
  const outIdx = [];
  const outCol = [];
  for (let y = 11; y <= 153; y++) {
    for (let x = 21; x <= 143; x++) {
      const i = y * SIZE + x;
      if (staticOcc[i]) continue;
      if (staticOcc[i - 1] || staticOcc[i + 1] || staticOcc[i - SIZE] || staticOcc[i + SIZE]) {
        outIdx.push(i);
        outCol.push(y < 85 && x < 115 ? INK_B : INK_D);
        outlineMask[i] = 1;
      }
    }
  }
  const outlineIndices = Int32Array.from(outIdx);
  const outlineColors = Uint32Array.from(outCol);

  function render(f) {
    buf.set(staticBuf);
    occ.set(staticOcc);

    const ph = (f / PERIOD) * Math.PI * 2;
    // 真鍮ベゼルをゆっくり滑るゴールド光沢
    const sweepPos = Math.sin(ph) * 0.92;
    for (let y = 34; y <= 148; y++) {
      const row = y * SIZE;
      for (let x = 26; x <= 138; x++) {
        const i = row + x;
        const bv = bezelInfo[i];
        if (bv < 0) continue;
        const d = Math.abs(bezelAngle[i] - sweepPos);
        if (d < 0.14) {
          buf[i] = d < 0.06 ? BRASS[6] : BRASS[5];
        }
      }
    }

    // 磁針が小刻みに揺れて北（真上）を指し示す減衰振動
    const needleAng = Math.sin(ph * 2) * 0.18 * (0.62 + 0.38 * Math.cos(ph)) + Math.sin(ph * 5) * 0.06;
    const ca = Math.cos(needleAng);
    const sa = Math.sin(needleAng);

    // 針のわずかな落ち影（文字盤に浮き感を演出）
    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const u = dx * sa + dy * ca;
        const v = dx * ca - dy * sa;
        if (Math.abs(u) <= 32.0 && Math.abs(v) <= (1 - Math.abs(u) / 32.0) * 9.0) {
          const sx = cx + dx + 2;
          const sy = cy + dy + 3;
          if (Math.hypot(sx - cx, sy - cy) < innerR - 1.5) {
            buf[sy * SIZE + sx] = DIAL[0];
          }
        }
      }
    }

    // 赤（北）・白銀（南）の立体ファセット磁針
    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const u = dx * sa + dy * ca;
        const v = dx * ca - dy * sa;
        const absU = Math.abs(u);
        if (absU > 32.5) continue;
        const maxV = (1 - absU / 32.5) * 9.2;
        if (Math.abs(v) > maxV) continue;

        const px = cx + dx;
        const py = cy + dy;
        let col;
        if (u <= 0) {
          // 北針（中央稜線で左右の光沢が切り替わる赤）
          const rv = v < 0 ? 0.72 - Math.abs(v) / 22 : 0.34 - v / 22;
          col = pick(RED, clamp(rv, 0.04, 0.98), px, py);
          if (Math.abs(v) > maxV - 1.2 && v > 0) col = RED[0];
        } else {
          // 南針（中央稜線で切り替わる白銀）
          const sv = v < 0 ? 0.78 - Math.abs(v) / 24 : 0.36 - v / 24;
          col = pick(SILV, clamp(sv, 0.05, 0.98), px, py);
        }
        put(px, py, col);
      }
    }

    // 中央のドーム真鍮ピン留め
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.8) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / 6.8) ** 2));
        const bv = 0.38 - (dx / 6.8) * 0.28 - (dy / 6.8) * 0.32 + nz * 0.38;
        put(cx + dx, cy + dy, pick(BRASS, clamp(bv, 0.06, 0.99), cx + dx, cy + dy));
      }
    }

    // 凸面ガラスのさりげない斜めハイライト弧（針の上に薄く映る白い帯）
    for (let dy = -38; dy <= 6; dy++) {
      for (let dx = -38; dx <= 4; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > innerR - 3.5 || r < 14) continue;
        const diag = dx + dy * 0.85;
        if (Math.abs(diag + 24.0) < 2.8 && dx < -4 && dy < -6) {
          buf[(cy + dy) * SIZE + (cx + dx)] = WHITE;
        }
      }
    }

    for (let n = 0; n < outlineIndices.length; n++) {
      buf[outlineIndices[n]] = outlineColors[n];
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
return tool_compass_classic_hi;
},
function(){
const ui_mail_unread_hi = (() => {
  // 未読メール 12fps・36コマ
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

  const INK_D = hex("#26192c");
  const INK_R = hex("#4f1222");
  const PAPER = [
    hex("#6e7e9e"), hex("#96a6c4"), hex("#bccae0"),
    hex("#dae4f2"), hex("#edf3fc"), hex("#f7faff"), hex("#ffffff")
  ];
  const RED = [
    hex("#590b1c"), hex("#8c1627"), hex("#c22532"),
    hex("#e83d40"), hex("#ff6e66"), hex("#ffb0a6"), hex("#ffe6e1")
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
    // 封筒が小さく揺れてお知らせを促す動き
    const wiggle = f >= 6 && f <= 20
      ? Math.sin(((f - 6) / 14) * Math.PI * 4) * 0.062 * Math.sin(((f - 6) / 14) * Math.PI)
      : 0;
    const hop = f >= 6 && f <= 14 ? -Math.sin(((f - 6) / 8) * Math.PI) * 4.5 : 0;

    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const badgeR = 20.5 + pulse * 3.2;

    const cx = 76;
    const cy = 91 + hop;
    const ca = Math.cos(wiggle);
    const sa = Math.sin(wiggle);
    const hw = 54.0;
    const hh = 38.0;

    // 1. 白い封筒（繊細な紙の質感・折り目の段差・下部の立体厚み）
    for (let y = 30; y <= 148; y++) {
      for (let x = 10; x <= 148; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const qx = Math.max(0, Math.abs(lx) - (hw - 7.5));
        const qy = Math.max(0, Math.abs(ly) - (hh - 7.5));
        if (Math.hypot(qx, qy) > 7.5) continue;

        const linen = ((x + y) % 5 === 0) ? -0.025 : 0.015;
        let pv;

        if (ly > hh - 5.5) {
          // 封筒底の立体厚み
          pv = 0.16 - (lx / hw) * 0.12;
        } else {
          const flapY = -hh + 3.5 + (1 - Math.abs(lx) / hw) * 43.0;
          const distFlap = ly - flapY;
          const foldY = hh - 5.5 - (1 - Math.abs(lx) / hw) * 36.0;

          if (Math.abs(distFlap) < 2.2) {
            pv = distFlap < 0 ? 0.94 : 0.14; // 上縁ハイライト＆濃い折り線
          } else if (distFlap < 0) {
            // 上フラップの三角形面（最も明るい）
            pv = 0.88 - (lx / hw) * 0.08 - (ly + hh) * 0.002 + linen;
            if (distFlap > -4.8) pv -= 0.08;
            if (ly < -hh + 5.5) pv = 0.98;
          } else if (distFlap < 6.8) {
            // 上フラップが落とす柔らかい影
            pv = 0.42 + (distFlap / 6.8) * 0.34 + linen;
          } else if (Math.abs(ly - foldY) < 1.8 && ly > 2) {
            pv = 0.40;
          } else if (ly > foldY && ly > 2) {
            // 下三角ポケット面
            pv = 0.72 - ((ly - foldY) / 38) * 0.24 - (lx / hw) * 0.06 + linen;
          } else {
            // 左右の側面三角
            pv = (lx < 0 ? 0.84 : 0.66) - Math.abs(lx) * 0.002 + linen;
            if (Math.abs(lx) > hw - 4.5) pv = lx < 0 ? 0.96 : 0.42;
          }
          // 右上の赤いバッジが落とすほんのり赤い照り返し
          const dBadge = Math.hypot(x - 122, y - 50);
          if (dBadge < badgeR + 10) {
            pv -= 0.18 * (1 - (dBadge - badgeR) / 10);
          }
        }
        put(x, y, pick(PAPER, clamp(pv, 0.04, 0.99), x, y));
      }
    }

    // 封筒のアウトラインを先に描画
    for (let y = 6; y < SIZE - 6; y++) {
      for (let x = 6; x < SIZE - 6; x++) {
        const i = y * SIZE + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SIZE] || occ[i + SIZE]) {
          buf[i] = INK_D;
        }
      }
    }

    // 2. 右上に輝く鮮やかな赤い未読丸バッジ（艶のあるエナメル球体）
    const bx = 122;
    const by = 49 + hop * 0.55;
    for (let y = Math.floor(by - badgeR - 4); y <= Math.ceil(by + badgeR + 4); y++) {
      for (let x = Math.floor(bx - badgeR - 4); x <= Math.ceil(bx + badgeR + 4); x++) {
        if (x < 6 || y < 6 || x > SIZE - 7 || y > SIZE - 7) continue;
        const dx = x - bx;
        const dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d <= badgeR) {
          const u = dx / badgeR;
          const v = dy / badgeR;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const hl = Math.hypot(u + 0.34, v + 0.36);
          let col;
          if (hl < 0.22) col = WHITE;
          else if (hl < 0.42) col = pulse > 0.45 ? RED[6] : RED[5];
          else {
            let rv = 0.28 + 0.52 * clamp(-0.42 * u - 0.52 * v + 0.72 * z, 0, 1);
            if (d > badgeR - 2.6 && u + v > 0.1) rv -= 0.28;
            if (d > badgeR - 2.2 && u + v < -0.25) rv += 0.16;
            rv += pulse * 0.08;
            col = pick(RED, clamp(rv, 0.04, 0.99), x, y);
          }
          buf[y * SIZE + x] = col;
        } else if (d <= badgeR + 2.2) {
          buf[y * SIZE + x] = d < badgeR + 1.2 ? INK_R : INK_D;
        }
      }
    }

    // 脈動ピーク時にバッジ右上に小さな光沢パルス
    if (pulse > 0.68) {
      const k = Math.round(((pulse - 0.68) / 0.32) * 5.2);
      const sx = Math.min(SIZE - 11, bx + Math.round(badgeR) + 4);
      const sy = Math.max(11, Math.round(by - badgeR) + 2);
      put(sx, sy, WHITE);
      for (let i = 1; i <= k; i++) {
        put(sx - i, sy, RED[5]); put(sx + i, sy, RED[5]);
        put(sx, sy - i, RED[5]); put(sx, sy + i, RED[5]);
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
return ui_mail_unread_hi;
},
function(){
const ui_mail_open_hi = (() => {
  // 開封済みメール 12fps・48コマ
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

  function pack(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  }

  const INK_D = pack("#251b30");
  const PAPER = [
    pack("#7384a3"), pack("#99aac7"), pack("#bfcee3"),
    pack("#dde6f4"), pack("#eff4fc"), pack("#ffffff")
  ];
  const LINING = [pack("#2f4c75"), pack("#486fa1"), pack("#6b97cc"), pack("#9bc2ed")];
  const BLUE = [pack("#1e4fa3"), pack("#3278d9"), pack("#5ca5f7"), pack("#a8d6ff")];
  const SHEET = [pack("#bcc9de"), pack("#dee6f2"), pack("#f2f6fc"), pack("#ffffff")];
  const WHITE = pack("#ffffff");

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

    const ph = (f / PERIOD) * Math.PI * 2;
    const slide = 0.5 - 0.5 * Math.cos(ph);
    const paperLift = Math.round(slide * 24);
    const flapLift = Math.round(slide * 5);
    const shineX = 30 + (f / PERIOD) * 108;

    const cx = 82;
    const envTop = 66;
    const envBot = 140;
    const hw = 58;

    // 1. 後ろに大きく開いた上フラップ（裏地は爽やかな斜め縞セキュリティ模様）
    const flapTipY = 30 - flapLift;
    for (let y = flapTipY; y <= envTop + 4; y++) {
      const t = (y - flapTipY) / Math.max(1, envTop + 4 - flapTipY);
      const half = Math.max(7, t * hw);
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
        const edge = Math.abs(x - cx) > half - 4.8;
        if (edge || y < flapTipY + 5) {
          const pv = y < flapTipY + 5 ? 0.96 : (x < cx ? 0.88 : 0.64);
          put(x, y, pick(PAPER, pv, x, y));
        } else {
          // 封筒内面の斜め模様入りブルー裏地
          const stripe = ((x + y) % 8 < 2) ? 0.14 : -0.04;
          const lv = 0.72 - t * 0.42 + stripe;
          put(x, y, pick(LINING, clamp(lv, 0.05, 0.96), x, y));
        }
      }
    }

    // 2. 封筒内ポケットの深い青陰影
    for (let y = envTop; y <= envBot - 8; y++) {
      for (let x = cx - hw + 2; x <= cx + hw - 2; x++) {
        const t = (y - envTop) / (envBot - envTop);
        put(x, y, pick(LINING, clamp(0.45 - t * 0.38, 0.04, 0.62), x, y));
      }
    }

    // 3. すっと顔を覗かせる青い線の便箋（文字なし）
    const cardTop = 58 - paperLift;
    const cardBot = 122 - Math.round(paperLift * 0.25);
    const cardHW = 43;
    for (let y = cardTop; y <= cardBot; y++) {
      for (let x = cx - cardHW; x <= cx + cardHW; x++) {
        const dl = x - (cx - cardHW);
        const dr = (cx + cardHW) - x;
        const dt = y - cardTop;
        if ((dl < 2 || dr < 2) && dt < 2) continue;

        let sv = 0.78 - (dt / 64) * 0.14 - (dl / 86) * 0.08;
        if (dl < 3 || dt < 3) sv = 0.96;
        if (dr < 3) sv = 0.46;
        const sweep = Math.abs(x - shineX + dt * 0.42);
        if (sweep < 5.5) sv = 1.0;
        else if (sweep < 10.5) sv = clamp(sv + 0.18, 0, 0.99);
        put(x, y, pick(SHEET, clamp(sv, 0.05, 1.0), x, y));
      }
    }

    // 便箋の青い見出しバーと罫線（文字ではない抽象ライン）
    const lines = [
      { dy: 11, x0: -28, x1: 6, h: 5, c: 1 },
      { dy: 23, x0: -28, x1: 28, h: 4, c: 0 },
      { dy: 34, x0: -28, x1: 22, h: 4, c: 1 },
      { dy: 45, x0: -28, x1: 28, h: 4, c: 0 },
      { dy: 56, x0: -28, x1: 12, h: 4, c: 2 }
    ];
    for (const ln of lines) {
      const ly = cardTop + ln.dy;
      if (ly > cardBot - 4) continue;
      for (let yy = 0; yy < ln.h; yy++) {
        for (let x = cx + ln.x0; x <= cx + ln.x1; x++) {
          const isGlint = Math.abs(x - shineX + (ly - cardTop) * 0.42) < 5.5;
          const col = isGlint ? BLUE[3] : (yy === 0 ? BLUE[Math.min(3, ln.c + 1)] : BLUE[ln.c]);
          put(x, ly + yy, col);
        }
      }
    }

    // 4. 前側ポケット（浅いV字切れ込み・折り目陰影・底の立体厚み）
    for (let y = envTop; y <= envBot; y++) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        const lx = x - cx;
        if (y > envBot - 7 && Math.abs(lx) > hw - (y - (envBot - 7))) continue;
        const vEdgeY = envTop + (1 - Math.abs(lx) / hw) * 35.0;
        if (y < vEdgeY) continue;

        const bFoldY = envBot - 5 - (1 - Math.abs(lx) / hw) * 42.0;
        const linen = ((x + y) % 5 === 0) ? -0.025 : 0.01;
        let pv;

        if (y >= envBot - 5) {
          pv = 0.22 - (lx / hw) * 0.14;
        } else if (Math.abs(y - vEdgeY) < 2.2) {
          pv = 0.18;
        } else if (y < vEdgeY + 4.8) {
          pv = 0.92;
        } else if (Math.abs(y - bFoldY) < 2.0 && y > envTop + 20) {
          pv = 0.36;
        } else if (y > bFoldY) {
          pv = 0.72 - ((y - bFoldY) / 42) * 0.24 - (lx / hw) * 0.08 + linen;
        } else {
          pv = (lx < 0 ? 0.86 : 0.66) + linen;
          if (Math.abs(lx) > hw - 5) pv = lx < 0 ? 0.96 : 0.42;
        }
        put(x, y, pick(PAPER, clamp(pv, 0.04, 0.99), x, y));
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

    // 6. 便箋が開ききったときに浮かぶ爽やかなきらめき星
    if (slide > 0.70) {
      const p = (slide - 0.70) / 0.30;
      const r = Math.round(p * 7.2);
      const sx = 132, sy = 36;
      if (r >= 1) {
        put(sx, sy, WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k > r * 0.58 ? BLUE[3] : WHITE;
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
return ui_mail_open_hi;
}
]);
