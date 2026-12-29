window.pixelBatch("7081-hi",[
function(){
const tea_harvest_basket_girl_hi = (() => {
  // 茶籠を背負う絣姿の茶摘み娘　12fps・32コマ
  const N = 164;
  const FRAMES = 32;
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

  // 絣紺・赤い襷・白い姉さんかぶり・竹籠・若葉の新芽・肌
  const skinRamp = R("#cf8a73", "#e6ab90", "#f5c7ad", "#ffe0cc", "#fff0e3");
  const hairRamp = R("#1a1521", "#2b2236", "#423552");
  const clothW = R("#aeb8c7", "#d1d9e3", "#edf1f7", "#ffffff");
  const indigo = R("#13203d", "#1e325c", "#2d497d", "#41659e", "#6086bd");
  const kasuriW = hex("#dce8f7");
  const redSash = R("#7a1520", "#ad2230", "#d93644", "#f05e66", "#ff8c90");
  const bamboo = R("#5e431c", "#87622b", "#b0843e", "#d6aa5a", "#edd085");
  const leafRamp = R("#225926", "#378038", "#59a84c", "#86d169", "#bbf092");
  const edgeDk = hex("#1b1521");

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 9 || iy < 9 || ix > N - 10 || iy > N - 10) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) putL(x, y, fn(x, y, u, v));
      }
    }
  }

  function lineL(x0, y0, x1, y1, w, colFn) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const px = x0 + (x1 - x0) * i / steps;
      const py = y0 + (y1 - y0) * i / steps;
      ovalL(px, py, w, w, (x, y) => colFn(x, y, i / steps));
    }
  }

  // 絣（かすり）井桁・十字柄パターン
  function kasuriShade(x, y, u, base) {
    const gx = ((x % 10) + 10) % 10;
    const gy = ((y % 10) + 10) % 10;
    const isCross = (gx === 4 && gy >= 2 && gy <= 6) || (gy === 4 && gx >= 2 && gx <= 6);
    if (isCross) return kasuriW;
    return pick(indigo, base - u * 0.16, x, y, 0.45);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    layer.fill(0);
    occ.fill(0);
    out.fill(0);

    const bob = Math.sin(ph * 2) * 1.6;
    const nod = Math.sin(ph) * 1.2;
    const cx = 78;

    // 1. 背中〜腰に付けた竹編みの茶籠（あふれ出す新茶の若葉）
    const bkx = 104, bky = 92 + bob * 0.8;
    // 若葉のこんもり山
    for (let i = 0; i < 16; i++) {
      const lx = bkx - 14 + (i % 5) * 6.5 + Math.sin(ph + i) * 0.8;
      const ly = bky - 16 - Math.floor(i / 5) * 4;
      ovalL(lx, ly, 5.5, 4.2, (x, y, u, v) => pick(leafRamp, 0.62 - v * 0.3 - u * 0.15, x, y, 0.35));
    }
    // 竹籠本体（網目編みテクスチャ）
    for (let y = Math.round(bky - 12); y <= Math.round(bky + 20); y++) {
      const v = (y - (bky - 12)) / 32;
      const hw = 18 - v * 5;
      for (let x = Math.round(bkx - hw); x <= Math.round(bkx + hw); x++) {
        const u = (x - bkx) / hw;
        const weave = ((Math.floor(x / 3) + Math.floor(y / 3)) & 1) ? 0.14 : -0.14;
        const rim = v < 0.15 ? 0.18 : 0;
        putL(x, y, pick(bamboo, 0.56 - u * 0.22 + weave + rim, x, y, 0.4));
      }
    }

    // 2. 下半身の絣着物スカートと足元（草履＋白足袋）
    for (let y = 132; y <= 145; y++) {
      for (const fx of [cx - 12, cx + 10]) {
        ovalL(fx, y, 6, 3.2, (x, y) => y < 141 ? clothW[2] : bamboo[1]);
      }
    }
    for (let y = Math.round(92 + bob); y <= 136; y++) {
      const v = (y - (92 + bob)) / 44;
      const hw = 19 + v * 12;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const fold = Math.sin(u * 6.5) * 0.08;
        putL(x, y, kasuriShade(x, y, u, 0.54 + fold - v * 0.12));
      }
    }

    // 3. 上着の絣着物＋赤い帯と赤い襷（たすき）
    for (let y = Math.round(58 + bob); y <= Math.round(96 + bob); y++) {
      const v = (y - (58 + bob)) / 38;
      const hw = 16 + v * 4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        // 白い半衿
        if (v < 0.25 && Math.abs(u) < 0.42 - v * 1.1) {
          putL(x, y, pick(clothW, 0.78 - v, x, y, 0.3));
        } else {
          putL(x, y, kasuriShade(x, y, u, 0.58 - v * 0.08));
        }
      }
    }
    // 腰の赤い帯
    for (let y = Math.round(87 + bob); y <= Math.round(98 + bob); y++) {
      for (let x = cx - 20; x <= cx + 20; x++) {
        const u = (x - cx) / 20;
        putL(x, y, pick(redSash, 0.58 - Math.abs(u) * 0.25 - (y - 92 - bob) * 0.04, x, y, 0.35));
      }
    }
    // 赤い襷掛け（斜めX字バンド）
    lineL(cx - 13, 60 + bob, cx + 15, 88 + bob, 2.8, (x, y) => pick(redSash, 0.68, x, y, 0.3));
    lineL(cx + 13, 60 + bob, cx - 15, 88 + bob, 2.8, (x, y) => pick(redSash, 0.56, x, y, 0.3));

    // 4. 頭・顔・白い姉さんかぶり
    const hx = cx, hy = 41 + bob + nod * 0.5;
    // 後ろでなびく姉さんかぶりの結び紐
    const tieWave = Math.sin(ph * 2 + 0.6) * 3.5;
    lineL(hx + 16, hy + 2, hx + 30, hy - 2 + tieWave, 3.2, (x, y) => clothW[2]);
    lineL(hx + 15, hy + 5, hx + 27, hy + 10 + tieWave * 0.8, 2.8, (x, y) => clothW[1]);
    // 顔丸み
    ovalL(hx, hy + 3, 18, 17, (x, y, u, v) => pick(skinRamp, 0.62 - v * 0.24 - u * 0.16, x, y, 0.35));
    // 濃い茶髪の前髪とサイド髪
    ovalL(hx - 15, hy + 6, 4.5, 11, (x, y) => hairRamp[1]);
    ovalL(hx + 15, hy + 6, 4.5, 11, (x, y) => hairRamp[0]);
    for (let x = hx - 16; x <= hx + 16; x++) {
      const bang = 32 + bob + nod * 0.5 + Math.abs(Math.sin((x - hx) * 0.25)) * 4;
      for (let y = Math.round(28 + bob); y <= Math.round(bang); y++) {
        putL(x, y, hairRamp[x < hx ? 2 : 1]);
      }
    }
    // 元気な目・ほっぺ・笑顔
    for (const ex of [hx - 7, hx + 5]) {
      ovalL(ex, hy + 5, 2.2, 2.8, () => edgeDk);
      putL(ex - 1, hy + 4, hex("#ffffff"));
    }
    ovalL(hx - 10, hy + 10, 3.5, 2.0, () => hex("#f5949c"));
    ovalL(hx + 9, hy + 10, 3.5, 2.0, () => hex("#f5949c"));
    for (let ox = -4; ox <= 3; ox++) {
      putL(hx + ox, hy + 13 - (Math.abs(ox) > 2 ? 1 : 0), hex("#a63c4b"));
    }
    // 白い姉さんかぶり本体
    ovalL(hx, hy - 7, 21, 14, (x, y, u, v) => {
      if (v > 0.35) return 0;
      const fold = Math.sin(u * 4.5) * 0.08;
      return pick(clothW, 0.78 - v * 0.35 - u * 0.14 + fold, x, y, 0.35);
    });
    // 姉さんかぶりの赤い縁リボンライン
    for (let x = hx - 19; x <= hx + 19; x++) {
      putL(x, hy - 4 + Math.abs(x - hx) * 0.06, redSash[2]);
    }

    // 5. 両手で新芽を軽快に摘み取るリズム動作＋手前の若葉枝
    const pickL = Math.sin(ph * 2) * 5.0;
    const pickR = Math.sin(ph * 2 + Math.PI) * 5.0;
    // 左手袖と手
    lineL(cx - 17, 67 + bob, cx - 32, 82 + pickL, 7.5, (x, y) => kasuriShade(x, y, -0.3, 0.62));
    ovalL(cx - 35, 84 + pickL, 4.8, 4.2, (x, y) => skinRamp[2]);
    // 右手袖と手
    lineL(cx + 12, 69 + bob, cx - 4, 86 + pickR, 7.2, (x, y) => kasuriShade(x, y, 0.2, 0.56));
    ovalL(cx - 7, 88 + pickR, 4.6, 4.0, (x, y) => skinRamp[2]);

    // 手前の茶の若葉の枝（摘まれる動きに合わせて少し揺れる）
    const leafSway = Math.sin(ph * 2) * 2.2;
    const twigs = [
      [cx - 36, 98, -0.7], [cx - 24, 96, -1.2], [cx - 14, 99, -0.9], [cx - 30, 108, -0.4]
    ];
    for (const [tx, ty, a] of twigs) {
      ovalL(tx + leafSway, ty, 8.5, 5.0, (x, y, u, v) => pick(leafRamp, 0.66 - v * 0.35 - u * 0.2, x, y, 0.35));
      ovalL(tx - 3 + leafSway, ty - 5, 5.2, 3.2, (x, y, u, v) => pick(leafRamp, 0.80 - v * 0.2, x, y, 0.3));
    }

    // 外周アウトライン
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeDk;
      }
    }

    // 摘み取り時のキラキラ新芽マーク
    if (Math.sin(ph * 4) > 0.65) {
      const sx = cx - 22, sy = 76;
      for (let i = -3; i <= 3; i++) {
        out[sy * N + (sx + i)] = hex("#f7ffba");
        out[(sy + i) * N + sx] = hex("#f7ffba");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tea_harvest_basket_girl_hi;
},
function(){
const magnetic_dressup_bear_hi = (() => {
  // 着せ替え磁石のくまさんボード　12fps・40コマ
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
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 青いマグネットボード・茶色いくま人形・赤い服パーツとリボン
  const boardRamp = R("#2d6ca1", "#448bc4", "#64abde", "#8ac7f0", "#b3defa");
  const frameRamp = R("#8f785c", "#b89f7c", "#dbcaa8", "#f0e6ce");
  const bearRamp = R("#4d2c19", "#734427", "#996038", "#bf814f", "#db9e6e");
  const muzzle = R("#ab8560", "#cca77f", "#ebd0ad");
  const redPart = R("#731620", "#a62430", "#d43844", "#eb5a62", "#fa898c");
  const dieCutW = hex("#f7fbff");
  const shadowB = hex("#22517a");
  const metalRiv = hex("#9cb0c4");
  const edgeDk = hex("#182f47");

  function inRoundBox(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  // 1. 青い台紙ボード（クリーム木縁＋四隅リベット）を静的焼き込み
  const bx0 = 18, by0 = 24, bx1 = 146, by1 = 140;
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      if (!inRoundBox(x, y, bx0, by0, bx1, by1, 14)) continue;
      const i = y * N + x;
      occ[i] = 1;
      const inner = inRoundBox(x, y, bx0 + 6, by0 + 6, bx1 - 6, by1 - 6, 10);
      if (!inner) {
        const bevel = (y < 60 && x < 100) ? 0.78 : (y > 120 ? 0.25 : 0.52);
        baseBuf[i] = pick(frameRamp, bevel + (hash2(x, y) - 0.5) * 0.06, x, y, 0.35);
      } else {
        const u = (x - bx0) / (bx1 - bx0), v = (y - by0) / (by1 - by0);
        const dot = ((x % 12 === 0) && (y % 12 === 0)) ? 0.12 : 0;
        baseBuf[i] = pick(boardRamp, 0.78 - v * 0.34 - u * 0.16 + dot, x, y, 0.45);
      }
    }
  }
  // 四隅の留め鋲
  for (const [rx, ry] of [[28, 34], [136, 34], [28, 130], [136, 130]]) {
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      if (ox * ox + oy * oy <= 4.5) baseBuf[(ry + oy) * N + (rx + ox)] = (ox < 0 && oy < 0) ? dieCutW : metalRiv;
    }
  }

  // パーツを白枠マグネットシール風に描くヘルパ
  const tmpMask = new Uint8Array(N * N);
  const tmpCol = new Uint32Array(N * N);
  function beginMagnet() { tmpMask.fill(0); tmpCol.fill(0); }
  function mPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 12 || iy < 12 || ix > N - 13 || iy > N - 13) return;
    tmpMask[iy * N + ix] = 1;
    tmpCol[iy * N + ix] = c;
  }
  function mOval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) mPx(x, y, fn(x, y, u, v));
      }
    }
  }
  function commitMagnet(dst, shadowShiftX = 2, shadowShiftY = 2) {
    for (let y = 26; y < 138; y++) {
      for (let x = 20; x < 144; x++) {
        const i = y * N + x;
        if (!tmpMask[i]) {
          // 白いダイカット磁石縁
          if (tmpMask[i - 1] || tmpMask[i + 1] || tmpMask[i - N] || tmpMask[i + N] ||
              tmpMask[i - 2] || tmpMask[i + 2] || tmpMask[i - 2 * N] || tmpMask[i + 2 * N]) {
            dst[i] = dieCutW;
          } else if (tmpMask[(y - shadowShiftY) * N + (x - shadowShiftX)]) {
            dst[i] = shadowB;
          }
        }
      }
    }
    for (let y = 26; y < 138; y++) {
      for (let x = 20; x < 144; x++) {
        const i = y * N + x;
        if (tmpMask[i]) dst[i] = tmpCol[i];
      }
    }
  }

  // 2. 中央に立つ茶色いくま人形（静的焼き込み）
  beginMagnet();
  const bx = 82;
  // 耳・頭
  mOval(bx - 16, 44, 7.5, 7.5, (x, y, u, v) => Math.hypot(u, v) < 0.55 ? bearRamp[1] : pick(bearRamp, 0.62 - v * 0.25, x, y, 0.35));
  mOval(bx + 16, 44, 7.5, 7.5, (x, y, u, v) => Math.hypot(u, v) < 0.55 ? bearRamp[1] : pick(bearRamp, 0.56 - v * 0.25, x, y, 0.35));
  mOval(bx, 60, 21, 18, (x, y, u, v) => pick(bearRamp, 0.65 - v * 0.28 - u * 0.18 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.4));
  // 手足・胴体
  mOval(bx - 21, 90, 7, 11, (x, y, u, v) => pick(bearRamp, 0.60 - v * 0.22, x, y, 0.35));
  mOval(bx + 21, 90, 7, 11, (x, y, u, v) => pick(bearRamp, 0.52 - v * 0.22, x, y, 0.35));
  mOval(bx - 10, 120, 7.5, 10, (x, y, u, v) => pick(bearRamp, 0.58 - v * 0.2, x, y, 0.35));
  mOval(bx + 10, 120, 7.5, 10, (x, y, u, v) => pick(bearRamp, 0.50 - v * 0.2, x, y, 0.35));
  mOval(bx, 98, 19, 24, (x, y, u, v) => pick(bearRamp, 0.62 - v * 0.26 - u * 0.16, x, y, 0.4));
  // 淡いおなか＆口周りマズル
  mOval(bx, 100, 11, 14, (x, y, u, v) => pick(muzzle, 0.72 - v * 0.25, x, y, 0.3));
  mOval(bx, 65, 8.5, 6.2, (x, y, u, v) => pick(muzzle, 0.75 - v * 0.25, x, y, 0.3));
  // ボタン目と鼻・にっこり口
  for (const ex of [bx - 8, bx + 8]) {
    mOval(ex, 57, 2.5, 2.8, () => edgeDk);
    mPx(ex - 1, 56, dieCutW);
  }
  mOval(bx, 63, 3.2, 2.2, () => edgeDk);
  mPx(bx - 1, 66, edgeDk); mPx(bx + 1, 66, edgeDk); mPx(bx, 67, edgeDk);
  commitMagnet(baseBuf, 2, 2);

  // 3. 左に並ぶ赤いワンピース・スカートパーツ＆小さな帽子
  beginMagnet();
  for (let y = 78; y <= 106; y++) {
    const v = (y - 78) / 28;
    const hw = 7 + v * 9;
    for (let x = Math.round(42 - hw); x <= Math.round(42 + hw); x++) {
      const u = (x - 42) / hw;
      const pleat = Math.sin(u * 5.2) * 0.10;
      mPx(x, y, pick(redPart, 0.58 - u * 0.2 + pleat, x, y, 0.35));
    }
  }
  // 小さな白ボタン2個
  mPx(42, 85, dieCutW); mPx(42, 91, dieCutW);
  // 左上の赤いベレー帽パーツ
  mOval(42, 54, 12, 7.5, (x, y, u, v) => pick(redPart, 0.65 - v * 0.3 - u * 0.2, x, y, 0.35));
  mOval(42, 46, 2.2, 2.2, () => redPart[2]);
  // 右下の赤い靴ペア
  mOval(122, 108, 7.5, 5.2, (x, y, u, v) => pick(redPart, 0.64 - v * 0.28, x, y, 0.35));
  mOval(122, 121, 7.5, 5.2, (x, y, u, v) => pick(redPart, 0.58 - v * 0.28, x, y, 0.35));
  commitMagnet(baseBuf, 2, 2);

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
    out.set(outlined);

    // 赤いリボンが右の待機位置からぴょこんとくまの胸元へ吸い付く
    let s = 0;
    if (t < 10) s = Math.pow(t / 10, 0.6); // 胸元へ吸い付き移動
    else if (t < 24) s = 1.0; // ぴったり装着
    else if (t < 34) s = 1.0 - (t - 24) / 10; // ぴょこんと戻る
    else s = 0;

    const ease = s < 1 && s > 0 ? s * s * (3 - 2 * s) : s;
    const rx = 122 + (82 - 122) * ease;
    const ry = 60 + (82 - 60) * ease - Math.sin(ease * Math.PI) * 10;
    const sh = Math.round(2 + (1 - Math.abs(ease - 0.5) * 2) * 3);

    beginMagnet();
    mOval(rx - 7.5, ry, 6.2, 4.6, (x, y, u, v) => pick(redPart, 0.68 - v * 0.28, x, y, 0.3));
    mOval(rx + 7.5, ry, 6.2, 4.6, (x, y, u, v) => pick(redPart, 0.60 - v * 0.28, x, y, 0.3));
    mOval(rx, ry, 3.2, 3.2, () => redPart[3]);
    commitMagnet(out, sh, sh);

    // 吸い付き瞬間の小さなきらめき星
    if (t >= 10 && t <= 16) {
      const r = t < 13 ? (t - 9) : (17 - t);
      for (let i = -r; i <= r; i++) {
        out[(Math.round(ry - 10)) * N + (Math.round(rx + 12 + i))] = dieCutW;
        out[(Math.round(ry - 10 + i)) * N + (Math.round(rx + 12))] = dieCutW;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_dressup_bear_hi;
},
function(){
const collapsible_silicone_funnel_hi = (() => {
  // 蛇腹に畳める青いシリコン漏斗　12fps・40コマ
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

  // 水色シリコンのマット光沢と深い蛇腹谷影
  const silRamp = R("#0e476e", "#176796", "#2487bd", "#3aa8db", "#62c5ed", "#96ddfa", "#cff0fc");
  const innerRamp = R("#082b45", "#0f4266", "#1a5c87", "#2a7ba8");
  const edgeDk = hex("#0b2d47");

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 8 || iy < 8 || ix > N - 9 || iy > N - 9) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    layer.fill(0);
    occ.fill(0);
    out.fill(0);

    // 蛇腹がぽこんと伸びてからぺたんと畳まれる滑らかな伸縮係数
    const raw = 0.5 - 0.5 * Math.cos(ph);
    const ext = clamp(Math.pow(raw, 0.85), 0.08, 1.0);

    const cx = 76;
    const topY = 58 - Math.round(ext * 16);
    const rimRx = 53, rimRy = 15;

    // 1. 下部の細い注ぎ口パイプ
    const tierStep = 5.5 + ext * 11.5;
    const spoutTopY = topY + tierStep * 3.8;
    const spoutH = 12 + ext * 16;
    for (let y = Math.round(spoutTopY); y <= Math.round(spoutTopY + spoutH); y++) {
      const v = (y - spoutTopY) / spoutH;
      const hw = 13.5 - v * 2.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // 先端の斜め切り落とし
        if (y > spoutTopY + spoutH - (u + 1) * 2.2) continue;
        const lit = clamp(0.26 + 0.58 * z - 0.28 * u - v * 0.14 + (hash2(x, y) - 0.5) * 0.04, 0, 1);
        putL(x, y, pick(silRamp, lit, x, y, 0.45));
      }
    }

    // 2. 4段の蛇腹アコーディオン胴体（下段から重ねて立体感を確保）
    const tiers = [
      { rTop: 22, rBot: 14, yOff: 3 },
      { rTop: 32, rBot: 20, yOff: 2 },
      { rTop: 42, rBot: 29, yOff: 1 },
      { rTop: 52, rBot: 39, yOff: 0 }
    ];
    for (const tr of tiers) {
      const y0 = topY + tr.yOff * tierStep + 4;
      const y1 = y0 + tierStep + 3;
      const h = y1 - y0;
      for (let y = Math.round(y0); y <= Math.round(y1 + 10); y++) {
        const v = clamp((y - y0) / h, 0, 1.4);
        const hw = tr.rTop + (tr.rBot - tr.rTop) * clamp(v, 0, 1);
        const ry = Math.max(4, hw * 0.25);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          const curve = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
          const rowY = y0 + clamp(v, 0, 1) * h + curve * 0.85;
          if (Math.abs(y - rowY) > 2.2) continue;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          // 蛇腹の折れ目：上側の山が明るく、下側の谷が深い影になる
          const fold = v < 0.26 ? 0.22 : v > 0.72 ? -0.30 : (0.5 - v) * 0.25;
          const spec = (u > -0.58 && u < -0.34 && v < 0.72) ? 0.22 : 0;
          const grain = (hash2(x, y) - 0.5) * 0.04;
          const lit = clamp(0.32 + 0.48 * z - 0.24 * u + fold + spec + grain, 0, 1);
          putL(x, y, pick(silRamp, lit, x, y, 0.45));
        }
      }
    }

    // 3. 右側に張り出した吊り下げ用の取っ手タブ（丸穴付き）
    const tabX0 = cx + 44, tabX1 = cx + 70, tabY = topY;
    for (let y = Math.round(tabY - 8); y <= Math.round(tabY + 8); y++) {
      for (let x = tabX0; x <= tabX1; x++) {
        const dx = (x - (tabX1 - 8)) / 9;
        const dy = (y - tabY) / 7.5;
        if (x > tabX1 - 8 && dx * dx + dy * dy > 1.0) continue;
        // 穴を開ける
        if (Math.hypot(x - (tabX1 - 9), y - tabY) < 3.6) continue;
        const lit = clamp(0.68 - dy * 0.30 - (x - tabX0) * 0.008, 0, 1);
        putL(x, y, pick(silRamp, lit, x, y, 0.35));
      }
    }

    // 4. 上部開口の内側すり鉢（蛇腹のリング段差が見える）
    for (let y = Math.round(topY - rimRy); y <= Math.round(topY + rimRy); y++) {
      for (let x = Math.round(cx - rimRx + 4); x <= Math.round(cx + rimRx - 4); x++) {
        const dx = (x - cx) / (rimRx - 5);
        const dy = (y - topY) / (rimRy - 4);
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        // 同心円の蛇腹内リング段差
        const step = Math.sin(d * Math.PI * 6.5) * 0.16;
        const lit = clamp(0.18 + (1 - d) * 0.18 + dy * 0.32 + step, 0, 1);
        let col = pick(innerRamp, lit, x, y, 0.4);
        if (d < 0.22) col = edgeDk; // 注ぎ口奥の暗い穴
        putL(x, y, col);
      }
    }

    // 5. 厚みのある丸縁トップリム
    for (let y = Math.round(topY - rimRy - 4); y <= Math.round(topY + rimRy + 5); y++) {
      for (let x = Math.round(cx - rimRx - 3); x <= Math.round(cx + rimRx + 3); x++) {
        const dx = (x - cx) / rimRx;
        const dy = (y - topY) / rimRy;
        const d = Math.hypot(dx, dy);
        if (d >= 0.85 && d <= 1.06) {
          const lit = clamp(0.72 - dy * 0.34 - dx * 0.20 + (d < 0.94 ? 0.12 : -0.16), 0, 1);
          putL(x, y, pick(silRamp, lit, x, y, 0.35));
        }
      }
    }

    // 外周アウトライン
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeDk;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return collapsible_silicone_funnel_hi;
},
function(){
const clover_crown_braid_hi = (() => {
  // 花を編み込むシロツメクサ冠　12fps・36コマ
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

  // 三つ葉・編み茎・シロツメクサ白花弁・淡緑影・花粉粒
  const stemRamp = R("#1a421f", "#2b632d", "#41853f", "#64ab58", "#91d179");
  const leafRamp = R("#1d4d24", "#327535", "#4c9947", "#73bd60", "#a6e08b");
  const leafMark = hex("#cfe8b0");
  const flowerRamp = R("#9fb0a4", "#c5d1c7", "#e3ebe5", "#f4f7f5", "#ffffff");
  const flowerWarm = hex("#f0ead3");
  const edgeDk = hex("#18331c");

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 8 || iy < 8 || ix > N - 9 || iy > N - 9) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) putL(x, y, fn(x, y, u, v));
      }
    }
  }

  function drawCloverLeaf(cx, cy, rot, sc = 1) {
    // 特徴的な三つ葉（V字の淡い斑入り）
    for (let k = 0; k < 3; k++) {
      const a = rot + (k * Math.PI * 2) / 3;
      const lx = cx + Math.cos(a) * 6.5 * sc;
      const ly = cy + Math.sin(a) * 6.5 * sc;
      ovalL(lx, ly, 5.4 * sc, 4.8 * sc, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.35 && d < 0.62 && v > -0.1 && Math.abs(u) < 0.55) return leafMark;
        return pick(leafRamp, 0.62 - d * 0.3 - v * 0.18, x, y, 0.35);
      });
    }
  }

  function drawCloverBlossom(cx, cy, r) {
    // 丸く密集した小花束のシロツメクサ
    // 下側の緑のがく片
    for (let i = -2; i <= 2; i++) {
      ovalL(cx + i * 2.2, cy + r * 0.68, 2.4, 2.2, () => stemRamp[1]);
    }
    // 放射状の細かな白い小花粒
    const petals = 14;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      const rad = r * (0.35 + (i % 3) * 0.22);
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad * 0.88;
      ovalL(px, py, r * 0.34, r * 0.30, (x, y, u, v) => {
        const lit = clamp(0.68 - Math.sin(a) * 0.22 - v * 0.25 + (hash2(x, y) - 0.5) * 0.08, 0, 1);
        return Math.sin(a) > 0.45 && lit < 0.55 ? flowerWarm : pick(flowerRamp, lit, x, y, 0.35);
      });
    }
    // てっぺんのふんわり白い冠ハイライト
    ovalL(cx - 1.5, cy - 2.0, r * 0.42, r * 0.34, (x, y, u, v) => pick(flowerRamp, 0.88 - v * 0.2, x, y, 0.25));
  }

  // 冠リング上の花と葉の配置
  const flowers = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.12;
    flowers.push({
      a,
      r: 10.5 + (i % 3) * 1.6,
      front: Math.sin(a) >= 0
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    layer.fill(0);
    occ.fill(0);
    out.fill(0);

    const cx = 82;
    const cy = 84 + Math.sin(ph) * 2.5;
    const rx = 50, ry = 35;

    // 1. 編み込まれた緑の茎リング（奥側→手前側）
    for (let s = 0; s < 140; s++) {
      const a = (s / 140) * Math.PI * 2;
      const braid = Math.sin(a * 12) * 2.4;
      const sx = cx + Math.cos(a) * (rx + braid * 0.5);
      const sy = cy + Math.sin(a) * (ry + braid * 0.6);
      ovalL(sx, sy, 4.4, 3.8, (x, y, u, v) => {
        const strand = Math.sin(a * 12 + u * 2) * 0.16;
        return pick(stemRamp, 0.56 - Math.sin(a) * 0.14 + strand - v * 0.2, x, y, 0.35);
      });
    }

    // 2. 奥側の三つ葉と花
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      if (f.front) continue;
      const lx = cx + Math.cos(f.a + 0.28) * (rx + 9);
      const ly = cy + Math.sin(f.a + 0.28) * (ry + 6);
      drawCloverLeaf(lx, ly, f.a + Math.sin(ph + i) * 0.08, 1.0);
      const fx = cx + Math.cos(f.a) * rx;
      const fy = cy + Math.sin(f.a) * ry - 2;
      drawCloverBlossom(fx, fy, f.r);
    }

    // 3. 手前側の三つ葉と花
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      if (!f.front) continue;
      const lx = cx + Math.cos(f.a - 0.22) * (rx + 10);
      const ly = cy + Math.sin(f.a - 0.22) * (ry + 7);
      drawCloverLeaf(lx, ly, f.a + Math.sin(ph + i) * 0.1, 1.08);
      const fx = cx + Math.cos(f.a) * rx;
      const fy = cy + Math.sin(f.a) * ry;
      drawCloverBlossom(fx, fy, f.r + 1.0);
    }

    // 4. 新しい一輪が上側からそっと結び目へ寄り添う動き
    const nest = 0.5 - 0.5 * Math.cos(ph);
    const nx = cx + 10 - nest * 8;
    const ny = 34 + nest * 15;
    // 添えた茎
    for (let k = 0; k <= 12; k++) {
      putL(nx + 4 + k * 0.8, ny + 8 + k * 0.6, stemRamp[2]);
      putL(nx + 5 + k * 0.8, ny + 8 + k * 0.6, stemRamp[3]);
    }
    drawCloverBlossom(nx, ny, 11.5);

    // 外周アウトライン
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeDk;
      }
    }

    // 舞い漂う淡い花の光の粒
    for (let p = 0; p < 5; p++) {
      const u = ((t / FRAMES) + p * 0.2) % 1;
      const px = Math.round(cx - 38 + p * 20 + Math.sin(ph + p * 2) * 5);
      const py = Math.round(52 - u * 18 + Math.cos(ph + p) * 3);
      if (py > 10 && py < N - 10) out[py * N + px] = hex("#fffbe0");
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clover_crown_braid_hi;
},
function(){
const archery_release_tab_hi = (() => {
  // 指を守る革のアーチェリータブ　12fps・36コマ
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

  // 厚革のしぼ質感・銀色仕切りプレート・真鍮ビス・白い縫製ステッチ
  const leatherRamp = R("#381c0f", "#572d18", "#784123", "#9c5931", "#bd7444", "#d9925d", "#f0b782");
  const leatherEdge = hex("#261209");
  const stitchCol = hex("#edd6b4");
  const plateRamp = R("#475361", "#6c7b8c", "#96a6b8", "#c2d0de", "#e6eef5", "#ffffff");
  const bandRamp = R("#1a1c21", "#2c3038", "#454b57", "#656d7d");
  const brass = R("#6e4c14", "#b5822a", "#ebd071", "#fff7bd");

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 9 || iy < 9 || ix > N - 10 || iy > N - 10) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  // 革タブ本体のシルエットSDF（指割れスリット＋丸みのある下側2指フラップ）
  function inLeather(u, v) {
    // u: -1..1 (左端丸み〜右端指先), v: -1..1 (上人差し指側〜下薬指側)
    const body = (u * u * 0.85 + v * v * 0.98) <= 1.0 && u > -0.92;
    if (!body) return false;
    // 左側（手首寄り）を少し引き締める
    if (u < -0.3 && Math.abs(v) > 0.72 + (u + 0.3) * 0.45) return false;
    // 指先の割れ目スリット（v = -0.18付近、右側から深く切り込み）
    if (u > 0.05 && Math.abs(v + 0.16) < 0.10) return false;
    // 人差し指側の自然な丸み
    if (v < -0.16 && u > 0.74 - Math.pow(v + 0.56, 2) * 0.85) return false;
    // 中指・薬指のやや丸い外縁
    if (v > 0.55 && u > 0.68 - (v - 0.55) * 0.9) return false;
    return true;
  }

  // 静的ベース＋しぼノイズテーブル（高速1パス描画用）
  const pebbleLUT = new Float32Array(N * N);
  const grainLUT = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      pebbleLUT[y * N + x] = (snoise(x * 0.46, y * 0.46) - 0.5) * 0.14;
      grainLUT[y * N + x] = (hash2(x, y) - 0.5) * 0.06;
    }
  }

  // 革本体のベースを1回だけ初期化時焼き込み
  const baseTilt = -0.31;
  const bco = Math.cos(baseTilt), bsi = Math.sin(baseTilt);
  const baseCx = 82, baseCy = 83;
  const kindBuf = new Uint8Array(N * N); // 0=空 1=バンド 2=革コバ 3=革面 4=ステッチ 5=銀板 6=真鍮ビス 7=スペーサー
  const uBuf = new Float32Array(N * N);
  const vBuf = new Float32Array(N * N);
  const baseLit = new Float32Array(N * N);

  function toBaseLocal(x, y) {
    const dx = x - baseCx, dy = y - baseCy;
    return [(dx * bco + dy * bsi) / 56, (-dx * bsi + dy * bco) / 52];
  }

  for (let y = 18; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      const i = y * N + x;
      const [u, v] = toBaseLocal(x, y);
      const [uc, vc] = toBaseLocal(x - 3, y - 5);
      const loop = Math.hypot((u + 0.25) / 0.34, (v + 0.45) / 0.42);
      const onBand = loop >= 0.72 && loop <= 1.02;
      const onCoba = inLeather(uc, vc);
      const hole = Math.hypot((u + 0.30) / 0.17, (v + 0.08) / 0.22) < 0.92;
      const onLeather = inLeather(u, v) && !hole;
      const onSpacer = u >= 0.06 && u <= 0.34 && Math.abs(v + 0.16) <= 0.10;
      const onPlate = u >= -0.58 && u <= 0.12 && v >= -0.58 && v <= 0.52 &&
                      (u * u * 1.1 + v * v * 0.9) <= 0.60 && !hole;

      uBuf[i] = u;
      vBuf[i] = v;

      if (onSpacer) {
        kindBuf[i] = 7;
        baseLit[i] = clamp(0.55 - (v + 0.16) * 2.5, 0, 1);
      } else if (onPlate) {
        let hitScrew = 0;
        for (const [su, sv] of [[-0.08, -0.34], [-0.08, 0.26]]) {
          const d = Math.hypot((u - su) / 0.08, (v - sv) / 0.08);
          if (d < 1.0) hitScrew = d < 0.38 ? 8 : (u < su ? 6 : 9);
        }
        if (hitScrew) {
          kindBuf[i] = hitScrew;
        } else {
          kindBuf[i] = 5;
          const brush = (hash2(x, y >> 1) - 0.5) * 0.06;
          const bevel = Math.abs(u - 0.12) < 0.05 || Math.abs(v + 0.58) < 0.05 ? 0.18 : 0;
          baseLit[i] = clamp(0.38 - v * 0.24 - u * 0.12 + brush + bevel, 0, 1);
        }
      } else if (onLeather) {
        const nearEdge = !inLeather(u + 0.10, v) || !inLeather(u - 0.10, v) || !inLeather(u, v + 0.10) || !inLeather(u, v - 0.10);
        if (nearEdge && ((x + y) % 6 < 2) && u < 0.72) {
          kindBuf[i] = 4;
        } else {
          kindBuf[i] = 3;
          const dome = clamp(1 - Math.hypot(u * 0.8, v * 0.8) * 0.42, 0.2, 1);
          const slitAO = (u > 0.02 && Math.abs(v + 0.16) < 0.20) ? -0.18 : 0;
          baseLit[i] = clamp(0.28 + dome * 0.44 - v * 0.16 + pebbleLUT[i] + grainLUT[i] + slitAO, 0, 1);
        }
      } else if (onCoba) {
        kindBuf[i] = 2;
      } else if (onBand) {
        kindBuf[i] = 1;
        baseLit[i] = clamp(0.45 - v * 0.2 - u * 0.15, 0, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    layer.fill(0);
    occ.fill(0);
    out.fill(0);

    // わずかに弓を引くようにしなりながら、革と銀板へ艶ハイライトが走る
    const pull = 0.5 - 0.5 * Math.cos(ph);
    const shiftX = Math.round(-pull * 3);
    const shiftY = Math.round(Math.sin(ph) * 2);
    const sheenPos = -0.75 + (t / FRAMES) * 1.5;

    for (let y = 18; y <= 146; y++) {
      const dy = y + shiftY;
      if (dy < 9 || dy > N - 10) continue;
      const rowS = y * N;
      const rowD = dy * N;
      for (let x = 18; x <= 146; x++) {
        const i = rowS + x;
        const k = kindBuf[i];
        if (!k) continue;
        const dx = x + shiftX;
        if (dx < 9 || dx > N - 10) continue;
        const u = uBuf[i];
        let col;
        if (k === 1 || k === 7) col = pick(bandRamp, baseLit[i], dx, dy, 0.35);
        else if (k === 2) col = leatherRamp[0];
        else if (k === 3) {
          const d = u - sheenPos;
          const sheen = Math.exp(-d * d * 7.8) * 0.26;
          col = pick(leatherRamp, baseLit[i] + sheen, dx, dy, 0.5);
        } else if (k === 4) col = stitchCol;
        else if (k === 5) {
          const d = u - sheenPos * 0.7;
          const ms = Math.exp(-d * d * 14.0) * 0.36;
          col = pick(plateRamp, baseLit[i] + ms, dx, dy, 0.35);
        } else if (k === 6) col = brass[3];
        else if (k === 8) col = leatherEdge;
        else col = brass[1];
        const di = rowD + dx;
        layer[di] = col;
        occ[di] = 1;
      }
    }

    // 外周アウトライン
    for (let y = 14; y < N - 14; y++) {
      const row = y * N;
      for (let x = 14; x < N - 14; x++) {
        const i = row + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = leatherEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archery_release_tab_hi;
},
function(){
const sea_kelp_air_bladders_hi = (() => {
  // 丸い浮き袋が連なる揺れる昆布　12fps・40コマ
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

  // 深いオリーブ昆布葉・黄金色の丸い浮き袋・根付岩・小さな気泡
  const kelpRamp = R("#1a2b14", "#27421c", "#3a5e27", "#537d34", "#719e44", "#98c25f");
  const stipeRamp = R("#2d2b16", "#4a4421", "#6b612d", "#8c7d3b");
  const bulbRamp = R("#5e3f0f", "#8f6218", "#bf8826", "#e6b23e", "#f7d468", "#fff09e");
  const stoneRamp = R("#242b33", "#38424d", "#515e6b", "#6f7e8f");
  const bubCol = hex("#d4f4ff");
  const edgeDk = hex("#111d0f");

  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 8 || iy < 8 || ix > N - 9 || iy > N - 9) return;
    layer[iy * N + ix] = c;
    occ[iy * N + ix] = 1;
  }

  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) putL(x, y, fn(x, y, u, v));
      }
    }
  }

  function drawBlade(bx, by, side, len, angBase, ph, idx) {
    // フリル波打ちのある細長い海藻葉
    for (let s = 0; s <= len; s++) {
      const u = s / len;
      const wave = Math.sin(u * 5.2 - ph * 1.0 + idx) * (6.5 * u + 1.5);
      const ang = angBase + Math.sin(ph - u * 2.5 + idx) * 0.14;
      const cx = bx + Math.cos(ang) * s * side + wave * 0.5;
      const cy = by - s * 0.72 + Math.sin(u * 3.0) * 6;
      const w = (2.8 + Math.sin(u * Math.PI) * 8.2) * (0.85 + 0.15 * Math.sin(u * 14));
      for (let ow = -Math.ceil(w); ow <= Math.ceil(w); ow++) {
        const nv = ow / Math.max(1, w);
        const crinkle = Math.sin(u * 16 + nv * 3) * 0.12;
        const vein = Math.abs(nv) < 0.16 ? 0.14 : 0;
        const lit = clamp(0.32 + (1 - Math.abs(nv)) * 0.36 + vein + crinkle - u * 0.08 + (nv < 0 ? 0.14 : -0.10), 0, 1);
        putL(cx + ow * 0.65, cy + ow * 0.45, pick(kelpRamp, lit, Math.round(cx + ow), Math.round(cy), 0.4));
      }
    }
  }

  const nodes = [
    { u: 0.18, side: -1, len: 46, r: 6.2 },
    { u: 0.33, side: 1, len: 52, r: 6.8 },
    { u: 0.49, side: -1, len: 54, r: 6.6 },
    { u: 0.64, side: 1, len: 48, r: 6.2 },
    { u: 0.79, side: -1, len: 42, r: 5.5 },
    { u: 0.90, side: 1, len: 34, r: 5.0 }
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    layer.fill(0);
    occ.fill(0);
    out.fill(0);

    const baseX = 82, baseY = 136;

    // 1. 昆布が根付く海底の小石と付着根
    ovalL(baseX, baseY + 4, 21, 9.5, (x, y, u, v) => pick(stoneRamp, 0.58 - v * 0.32 - u * 0.18 + (hash2(x, y) - 0.5) * 0.14, x, y, 0.45));
    for (let k = -3; k <= 3; k++) {
      for (let s = 0; s <= 12; s++) {
        putL(baseX + k * 2.5 * (s / 12), baseY - 6 + s * 0.9, stipeRamp[s < 6 ? 2 : 1]);
      }
    }

    // 2. しなやかに波打つ茎（スティープ）と各節の浮き袋・葉
    const stemPts = [];
    for (let s = 0; s <= 104; s++) {
      const u = s / 104;
      const sx = baseX + Math.sin(u * 3.8 - ph) * (14 * Math.pow(u, 0.85));
      const sy = baseY - 5 - s;
      stemPts.push([sx, sy]);
      const sw = 2.6 - u * 0.8;
      for (let ox = -sw; ox <= sw; ox++) {
        putL(sx + ox, sy, pick(stipeRamp, 0.55 - ox / sw * 0.3, Math.round(sx + ox), Math.round(sy), 0.3));
      }
    }

    // 先に昆布葉を描画
    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i];
      const pt = stemPts[Math.round(nd.u * 104)];
      drawBlade(pt[0] + nd.side * 9, pt[1] - 2, nd.side, nd.len, 0.42, ph, i * 1.1);
    }

    // 黄金色の丸い浮き袋を前面にふっくら描画
    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i];
      const pt = stemPts[Math.round(nd.u * 104)];
      const bx = pt[0] + nd.side * 6.5;
      const by = pt[1] - 2;
      // 浮き袋をつなぐ小柄
      for (let k = 0; k < 5; k++) putL(pt[0] + nd.side * k * 1.3, pt[1] - k * 0.4, stipeRamp[2]);
      ovalL(bx, by, nd.r, nd.r * 1.08, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(0.24 + 0.62 * z - 0.25 * u - 0.32 * v, 0, 1);
        return pick(bulbRamp, lit, x, y, 0.35);
      });
      // つやハイライト点
      putL(bx - 1.5, by - 2.0, bulbRamp[5]);
      putL(bx - 0.5, by - 2.0, bulbRamp[5]);
    }

    // 外周アウトライン
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeDk;
      }
    }

    // 潮を舞う小さな気泡粒
    for (let b = 0; b < 5; b++) {
      const u = ((t / FRAMES) + b * 0.21) % 1;
      const bx = Math.round(42 + b * 20 + Math.sin(ph * 2 + b * 1.7) * 5);
      const by = Math.round(132 - u * 108);
      if (by > 12 && by < 146) {
        out[by * N + bx] = bubCol;
        if (b % 2 === 0) out[by * N + (bx + 1)] = hex("#ffffff");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_kelp_air_bladders_hi;
},
function(){
const celestite_geode_cluster_hi = (() => {
  // 空色の天青石結晶クラスター　12fps・40コマ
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
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 灰色母岩・黄土のメノウ縁層・澄んだ空色の天青石結晶群
  const matrixRamp = R("#22262e", "#353b45", "#4c5461", "#66707f", "#838e9e");
  const rindRamp = R("#5e5347", "#877764", "#b09e86", "#cfc0a8");
  const cavityDk = hex("#112136");
  const crystalRamp = R("#1f4d78", "#3072a6", "#4b99cf", "#75bee8", "#a6dcf7", "#d9f3ff", "#ffffff");
  const edgeDk = hex("#171b21");
  const tipEdge = hex("#1b3f63");

  const cx = 82, cy = 83;

  // 1. ジオード母岩の外殻とくぼみを初期化時焼き込み
  for (let y = 18; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = (x - cx) / 59;
      const dy = (y - cy) / 56;
      const ang = Math.atan2(dy, dx);
      const warp = (snoise(Math.cos(ang) * 2.5 + 3, Math.sin(ang) * 2.5 + 5) - 0.5) * 0.16;
      const d = Math.hypot(dx, dy) + warp;
      if (d > 1.0) continue;

      const i = y * N + x;
      occ[i] = 1;
      const grain = (hash2(x, y) - 0.5) * 0.14;
      const rockTex = snoise(x * 0.18, y * 0.18) * 0.22;
      if (d > 0.78) {
        // ゴツゴツした灰色母岩の外皮
        const lit = clamp(0.45 - dy * 0.25 - dx * 0.20 + rockTex + grain, 0, 1);
        baseBuf[i] = pick(matrixRamp, lit, x, y, 0.55);
      } else if (d > 0.68) {
        // 母岩と結晶の境目の縞メノウ層
        const band = Math.sin(d * 55) * 0.12;
        baseBuf[i] = pick(rindRamp, 0.58 - dy * 0.2 + band + grain * 0.5, x, y, 0.35);
      } else {
        // 結晶の密集する暗く深いくぼみ
        baseBuf[i] = cavityDk;
      }
    }
  }

  // 2. 密集する角柱状の天青石結晶群（多面ファセットを個別に描画）
  const crystals = [
    { x: 52, y: 74, w: 12, h: 32, ang: 0.52 },
    { x: 64, y: 58, w: 13, h: 36, ang: 0.34 },
    { x: 80, y: 52, w: 14, h: 42, ang: 0.06 },
    { x: 96, y: 58, w: 13, h: 36, ang: -0.28 },
    { x: 111, y: 72, w: 12, h: 30, ang: -0.56 },
    { x: 48, y: 94, w: 11, h: 28, ang: 0.88 },
    { x: 114, y: 92, w: 12, h: 30, ang: -0.82 },
    { x: 62, y: 88, w: 14, h: 34, ang: 0.28 },
    { x: 98, y: 86, w: 14, h: 34, ang: -0.26 },
    { x: 76, y: 80, w: 16, h: 40, ang: -0.05 },
    { x: 88, y: 92, w: 14, h: 32, ang: 0.14 },
    { x: 70, y: 106, w: 13, h: 28, ang: -0.18 },
    { x: 96, y: 108, w: 12, h: 26, ang: 0.25 },
    { x: 82, y: 112, w: 15, h: 26, ang: 0.02 }
  ];

  const tips = [];
  for (let idx = 0; idx < crystals.length; idx++) {
    const cr = crystals[idx];
    const co = Math.cos(cr.ang), si = Math.sin(cr.ang);
    const tipX = Math.round(cr.x - si * cr.h * 0.52);
    const tipY = Math.round(cr.y - co * cr.h * 0.52);
    if (idx % 2 === 0 || idx === 2 || idx === 9) {
      tips.push({ x: tipX, y: tipY, ph: idx * 0.65 });
    }
    const hw = cr.w / 2;
    const hh = cr.h / 2;
    const bound = Math.ceil(Math.hypot(hw, hh)) + 2;
    for (let dy = -bound; dy <= bound; dy++) {
      for (let dx = -bound; dx <= bound; dx++) {
        const lx = dx * co - dy * si;
        const ly = dx * si + dy * co;
        if (Math.abs(lx) > hw || ly < -hh || ly > hh) continue;
        // 先端を鋭い六角・斜め錘形に切り出す
        const tipCut = -hh + Math.abs(lx) * 0.92;
        if (ly < tipCut) continue;
        const px = Math.round(cr.x + dx);
        const py = Math.round(cr.y + dy);
        if (px < 16 || py < 16 || px >= N - 16 || py >= N - 16) continue;
        // くぼみの中だけ描画
        const edgeOutline = (Math.abs(lx) > hw - 1.1 || Math.abs(ly - tipCut) < 1.1);
        if (edgeOutline) {
          baseBuf[py * N + px] = tipEdge;
          continue;
        }
        // 左面・中央稜面・右面の3面ファセット明暗
        const u = lx / hw;
        const v = (ly + hh) / cr.h;
        let facetVal;
        if (ly < tipCut + 6.5) {
          facetVal = u < 0 ? 0.88 : 0.64; // 結晶先端の輝く斜面
        } else if (u < -0.26) {
          facetVal = 0.72 - v * 0.25;
        } else if (u < 0.26) {
          facetVal = 0.56 - v * 0.30;
        } else {
          facetVal = 0.26 - v * 0.14;
        }
        // 内部の澄んだ透明ハイライト筋
        if (Math.abs(u + 0.24) < 0.10) facetVal += 0.20;
        baseBuf[py * N + px] = pick(crystalRamp, clamp(facetVal, 0.08, 0.98), px, py, 0.35);
      }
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

  function drawStar(sx, sy, r) {
    const ri = Math.round(r);
    if (ri < 1) return;
    for (let i = -ri; i <= ri; i++) {
      const c = Math.abs(i) < ri * 0.45 ? crystalRamp[6] : crystalRamp[5];
      if (sx + i > 12 && sx + i < N - 12) out[sy * N + (sx + i)] = c;
      if (sy + i > 12 && sy + i < N - 12) out[(sy + i) * N + sx] = c;
    }
    if (ri >= 4) {
      out[(sy - 1) * N + (sx - 1)] = crystalRamp[6];
      out[(sy + 1) * N + (sx + 1)] = crystalRamp[6];
      out[(sy - 1) * N + (sx + 1)] = crystalRamp[6];
      out[(sy + 1) * N + (sx - 1)] = crystalRamp[6];
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(outlined);

    // 空色の結晶先端が星のように交互にきらきら白く光る
    for (const tp of tips) {
      const s = Math.pow(Math.max(0, Math.sin(ph * 2 + tp.ph)), 2.2);
      if (s > 0.28) {
        drawStar(tp.x, tp.y, 2 + Math.round(s * 6.5));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return celestite_geode_cluster_hi;
},
function(){
const drafting_lead_pointer_hi = (() => {
  // 芯先を尖らせる回転式芯研器　12fps・40コマ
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
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 深い青の円筒ボディ・銀リング・黒い鉛筆粉と製図芯
  const blueRamp = R("#0b1d3d", "#143161", "#1e4887", "#2e64ad", "#4883cf", "#76a9e3", "#b2d2f5");
  const silverRamp = R("#475361", "#6e7e91", "#98a9bd", "#c6d4e3", "#edf3fa", "#ffffff");
  const leadRamp = R("#13151a", "#252933", "#3d4352", "#626b80", "#959fb5");
  const padRamp = R("#9eaab8", "#c2ccd6", "#dfe6ed", "#f5f8fb");
  const edgeDk = hex("#081326");

  const cx = 82, bodyTop = 70, bodyBot = 142, rx = 38, ry = 14;

  // 1. 静的円筒ボディ（下部ローレット溝＋銀リング＋側面白い芯拭きスポンジ窓）
  for (let y = bodyTop; y <= bodyBot; y++) {
    const v = (y - bodyTop) / (bodyBot - bodyTop);
    const hw = rx + (v > 0.85 ? (v - 0.85) * 8 : 0);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      // 下端の丸みカーブ
      if (y > bodyBot - ry * 0.55) {
        const dy = (y - (bodyBot - ry * 0.55)) / (ry * 0.55);
        if (u * u + dy * dy > 1.0) continue;
      }
      const i = y * N + x;
      occ[i] = 1;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const grain = (hash2(x, y) - 0.5) * 0.04;
      let col;
      // 上縁の銀色トリムリング
      if (v < 0.09 || (v > 0.83 && v < 0.88)) {
        col = pick(silverRamp, 0.34 + 0.54 * z - 0.25 * u, x, y, 0.35);
      } else {
        // 下部の滑り止めローレット縦溝
        const knurl = v > 0.58 && v < 0.83 ? (Math.sin(Math.asin(clamp(u, -0.99, 0.99)) * 28) * 0.14) : 0;
        const spec = (u > -0.58 && u < -0.34) ? 0.22 : 0;
        const lit = clamp(0.26 + 0.50 * z - 0.24 * u + knurl + spec + grain, 0, 1);
        col = pick(blueRamp, lit, x, y, 0.45);
      }
      baseBuf[i] = col;
    }
  }

  // 上面縁の円盤ベース
  for (let y = bodyTop - ry; y <= bodyTop + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - bodyTop) / ry;
      if (dx * dx + dy * dy <= 1.0) {
        const i = y * N + x;
        occ[i] = 1;
        baseBuf[i] = pick(blueRamp, 0.54 - dy * 0.28 - dx * 0.20, x, y, 0.4);
      }
    }
  }
  // 小さな白い芯拭きパッド（右寄りの肩にくぼみ配置）
  const wx = 104, wy = 71;
  for (let y = wy - 5; y <= wy + 5; y++) {
    for (let x = wx - 6; x <= wx + 6; x++) {
      const d = Math.hypot((x - wx) / 6, (y - wy) / 4.2);
      if (d <= 1.0) {
        baseBuf[y * N + x] = d < 0.34 ? leadRamp[1] : pick(padRamp, 0.78 - d * 0.35, x, y, 0.3);
      }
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

    // 回転する上蓋タレット（くるりと回るガイド穴とローレット筋）
    const capRx = 31, capRy = 11.5, capTop = 58, capBot = 69;
    for (let y = capTop; y <= capBot; y++) {
      for (let x = cx - capRx; x <= cx + capRx; x++) {
        const u = (x - cx) / capRx;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // 回転角に合わせて縦溝が滑らかに横流れ
        const ang = Math.asin(clamp(u, -0.99, 0.99)) + ph;
        const ridge = Math.sin(ang * 14) * 0.14;
        const lit = clamp(0.30 + 0.50 * z - 0.22 * u + ridge, 0, 1);
        out[y * N + x] = pick(blueRamp, lit, x, y, 0.4);
      }
      out[y * N + (cx - capRx - 1)] = edgeDk;
      out[y * N + (cx + capRx + 1)] = edgeDk;
    }
    // 蓋上面の楕円
    for (let y = Math.round(capTop - capRy); y <= Math.round(capTop + capRy); y++) {
      for (let x = cx - capRx; x <= cx + capRx; x++) {
        const dx = (x - cx) / capRx;
        const dy = (y - capTop) / capRy;
        if (dx * dx + dy * dy <= 1.0) {
          out[y * N + x] = pick(blueRamp, 0.66 - dy * 0.24 - dx * 0.18, x, y, 0.35);
        }
      }
    }
    // くるりと公転する銀ガイドカラーと黒鉛穴
    const hx = cx + Math.cos(ph) * 11.5;
    const hy = capTop + Math.sin(ph) * 4.2;
    for (let y = Math.round(hy - 6); y <= Math.round(hy + 6); y++) {
      for (let x = Math.round(hx - 7); x <= Math.round(hx + 7); x++) {
        const d = Math.hypot((x - hx) / 6.8, (y - hy) / 4.4);
        if (d <= 1.0 && d > 0.58) out[y * N + x] = silverRamp[x < hx ? 4 : 2];
        else if (d <= 0.58) out[y * N + x] = leadRamp[0];
      }
    }
    // 蓋外縁アウトライン
    for (let a = 0; a < 90; a++) {
      const th = (a / 90) * Math.PI * 2;
      const ex = Math.round(cx + Math.cos(th) * (capRx + 1));
      const ey = Math.round(capTop + Math.sin(th) * (capRy + 1));
      if (ey < capTop + 2) out[ey * N + ex] = edgeDk;
    }

    // 差し込まれた細い製図芯（2mmグラファイト芯＋上側銀チャック暗示）
    const tipX = hx, tipY = hy - 1;
    const topX = cx + Math.cos(ph) * 2.5 + 7;
    const topY = 18;
    const steps = 42;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = topX + (tipX - topX) * u;
      const py = topY + (tipY - topY) * u;
      const hw = u < 0.25 ? 2.6 : 1.7;
      for (let ox = -hw; ox <= hw; ox++) {
        const col = u < 0.25 ? silverRamp[ox < 0 ? 4 : 2] : leadRamp[ox < 0 ? 3 : 1];
        out[Math.round(py) * N + Math.round(px + ox)] = col;
      }
    }

    // 黒い鉛筆粉の艶がわずかにきらめく粒子
    for (let g = 0; g < 6; g++) {
      const s = Math.pow(Math.max(0, Math.sin(ph * 2 + g * 1.15)), 3.0);
      if (s > 0.45) {
        const gx = Math.round(hx + Math.cos(g * 1.1) * 9);
        const gy = Math.round(hy + Math.sin(g * 1.1) * 4);
        if (gx > 14 && gx < N - 14 && gy > 14 && gy < N - 14) {
          out[gy * N + gx] = s > 0.8 ? hex("#f0f5ff") : leadRamp[4];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drafting_lead_pointer_hi;
},
function(){
const peacock_feather_crest_hi = (() => {
  // 冠羽が揺れる孔雀の頭飾り　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, l, x, y, d = 0.7) {
    const v = l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1) {
          const val = typeof c === "function" ? c(x, y, u / rx, v / ry) : c;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function sparkle(cx, cy, r, c1, c2, edge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) <= Math.max(1, Math.floor(r * 0.35)) ? c2 : c1;
        px(cx + i, cy, col);
        px(cx, cy + i, col);
      }
      if (r >= 4) {
        const d = Math.floor(r * 0.35);
        for (let i = -d; i <= d; i++) {
          px(cx + i, cy + i, c1);
          px(cx + i, cy - i, c1);
        }
        px(cx, cy, c2);
      }
    }, edge, 1);
  }

  const outD = rgb("#111730"), outM = rgb("#1b3260"), outL = rgb("#2b5691");
  const shaftR = R("#142852", "#1e4480", "#2f6cb8", "#5ea4e6", "#9bd6ff");
  const tuftR = R("#0e1f44", "#17356e", "#20519c", "#2d72c9", "#4f9ce8", "#89cbfa");
  const vaneR = R("#0c2f4f", "#0f4e6d", "#13778a", "#1aa6a8", "#3ad1bc", "#85f2d6", "#d6fff3");
  const goldR = R("#704114", "#b56e18", "#e8a825", "#ffd654", "#fff4ad");
  const jewelR = R("#142357", "#1e4aa3", "#2b8ce0", "#61dcff", "#e8fdff");
  const eyeCore = rgb("#0d1533");

  // 7本の扇状冠羽パラメータ（角度・長さ・羽弁サイズ・揺れ位相）
  const feathers = [
    { ang: -0.66, len: 72, rx: 9.5,  ry: 13.0, ph: 0.0 },
    { ang: -0.44, len: 80, rx: 10.5, ry: 14.0, ph: 0.8 },
    { ang: -0.22, len: 86, rx: 11.0, ry: 14.5, ph: 1.5 },
    { ang:  0.00, len: 90, rx: 11.5, ry: 15.0, ph: 2.2 },
    { ang:  0.22, len: 86, rx: 11.0, ry: 14.5, ph: 2.9 },
    { ang:  0.44, len: 80, rx: 10.5, ry: 14.0, ph: 3.6 },
    { ang:  0.66, len: 72, rx: 9.5,  ry: 13.0, ph: 4.3 }
  ];

  // 台座の羽毛房を描画する関数
  function drawBaseTuft(bx, by, bob) {
    // 背後へ広がる飾り小羽
    for (const s of [-1, 1]) {
      part(() => {
        rotOval(bx + s * 17, by - 4 + bob * 0.5, 11, 6, s * -0.45, (x, y, u, v) => {
          const rib = Math.sin((u + v * 0.6) * 9) * 0.09;
          return pick(tuftR, 0.45 - v * 0.25 - u * s * 0.15 + rib, x, y, 0.6);
        });
      }, outM, 1);
    }
    // 立体的な青い羽毛台座
    part(() => {
      oval(bx, by + 2, 22, 13, (x, y) => {
        const u = (x - bx) / 22, v = (y - (by + 2)) / 13;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const fur = Math.sin(Math.atan2(v, u) * 14) * 0.08 + (hash2(x, y) - 0.5) * 0.14;
        return pick(tuftR, 0.18 + 0.72 * Math.max(0, -0.35 * u - 0.5 * v + 0.72 * z) + fur, x, y, 0.75);
      });
      // 下部のふんわりした毛先段差
      for (let i = -3; i <= 3; i++) {
        const fx = bx + i * 5.5;
        const fy = by + 11 - Math.abs(i) * 1.2;
        oval(fx, fy, 4, 3.2, (x, y) => {
          const l = 0.25 + (by + 14 - y) * 0.06 + (hash2(x, y) - 0.5) * 0.1;
          return pick(tuftR, l, x, y, 0.5);
        });
      }
      // 金色の根元留め帯
      oval(bx, by - 5, 15, 4.5, (x, y) => {
        const u = (x - bx) / 15, v = (y - (by - 5)) / 4.5;
        return pick(goldR, 0.62 - Math.abs(u) * 0.32 - v * 0.28, x, y, 0.5);
      });
    }, (x, y) => y > by + 6 ? outD : outM, 2);
  }

  function render(t) {
    const phase = (t / FRAMES) * Math.PI * 2;
    const breath = Math.sin(phase);
    const baseX = 82;
    const baseY = Math.round(130 + breath * 2);

    // 各冠羽の軸と先玉を後方から描画
    const tipPositions = [];
    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      const sway = Math.sin(phase + f.ph * 0.55) * 0.055 + breath * 0.02 * (f.ang < 0 ? -1 : f.ang > 0 ? 1 : 0);
      const ang = f.ang + sway;
      const len = f.len + breath * 2.2;
      const sx = baseX + Math.sin(f.ang) * 7;
      const sy = baseY - 6;
      const mx = sx + Math.sin(ang * 0.72) * (len * 0.52);
      const my = sy - Math.cos(ang * 0.72) * (len * 0.52);
      const ex = sx + Math.sin(ang) * len;
      const ey = sy - Math.cos(ang) * len;
      tipPositions.push({ x: ex, y: ey, i });

      // 細くしなる羽軸
      part(() => {
        const steps = 32;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const inv = 1 - u;
          const px0 = inv * inv * sx + 2 * inv * u * mx + u * u * ex;
          const py0 = inv * inv * sy + 2 * inv * u * my + u * u * ey;
          const col = (u > 0.3 && u < 0.85) ? shaftR[Math.min(4, 2 + Math.floor(Math.sin(u * Math.PI) * 2))] : shaftR[1];
          const w = u < 0.25 ? 3 : 2;
          oval(px0, py0, w * 0.45, w * 0.45, (x, y) => {
            const hl = (x < px0 || y < py0) ? 1 : 0;
            return hl ? shaftR[Math.min(4, (u > 0.5 ? 3 : 2) + 1)] : col;
          });
        }
        // 羽軸に沿う繊細な副羽
        for (let s = 6; s < 26; s += 4) {
          const u = s / steps;
          const inv = 1 - u;
          const cx = inv * inv * sx + 2 * inv * u * mx + u * u * ex;
          const cy = inv * inv * sy + 2 * inv * u * my + u * u * ey;
          const nx = Math.cos(ang), ny = Math.sin(ang);
          const side = ((s / 4) & 1) ? 1 : -1;
          line(cx, cy, cx + nx * side * 5 - Math.sin(ang) * 2, cy + ny * side * 5 + Math.cos(ang) * 2, vaneR[2], 1);
          px(cx + nx * side * 6 - Math.sin(ang) * 3, cy + ny * side * 6 + Math.cos(ang) * 3, vaneR[4]);
        }
      }, outD, 1);

      // 扇状の先端羽冠（孔雀の目玉模様と玉光沢）
      const shimmer = 0.5 + 0.5 * Math.sin(phase * 2 + f.ph);
      part(() => {
        // 外側エメラルド〜ターコイズ羽弁
        rotOval(ex, ey, f.rx, f.ry, ang, (x, y, u, v) => {
          const r = Math.hypot(u, v);
          const barb = Math.abs(Math.sin((Math.atan2(v, u) + u * 0.4) * 14));
          // 外縁のふさふさ切れ込み表現
          if (r > 0.84 && barb < 0.35 && hash2(x, y) < 0.72) return 0;
          const l = clamp(0.45 - v * 0.32 - u * 0.16 + shimmer * 0.18 + (barb - 0.5) * 0.22 + (r > 0.7 ? -0.15 : 0.08), 0, 1);
          return pick(vaneR, l, x, y, 0.55);
        });
        // 内側ブロンズ金の環
        rotOval(ex, ey + 1 * Math.cos(ang), f.rx * 0.66, f.ry * 0.60, ang, (x, y, u, v) => {
          const r = Math.hypot(u, v);
          if (r < 0.54) return 0;
          const l = clamp(0.55 - v * 0.30 - u * 0.22 + shimmer * 0.22 + (hash2(x, y) - 0.5) * 0.12, 0, 1);
          return pick(goldR, l, x, y, 0.5);
        });
        // 玉虫サファイアの先端玉
        rotOval(ex, ey - 1 * Math.cos(ang), f.rx * 0.44, f.ry * 0.42, ang, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          if (Math.hypot(u, v + 0.12) < 0.34) return eyeCore;
          const l = clamp(0.20 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z) + shimmer * 0.16, 0, 1);
          return pick(jewelR, l, x, y, 0.4);
        });
        // 左上の鋭い艶ハイライト
        px(ex - 2, ey - 3, jewelR[4]);
        px(ex - 1, ey - 4, jewelR[4]);
        px(ex - 2, ey - 4, rgb("#fffef5"));
      }, (x, y) => y < ey ? outL : outD, 1);
    }

    drawBaseTuft(baseX, baseY, breath * 2);

    // 冠羽の先端玉に順番にきらめきを走らせる
    const glintIdx = Math.floor((t / FRAMES) * 7);
    const localP = ((t / FRAMES) * 7) % 1;
    const rad = localP < 0.45 ? Math.sin((localP / 0.45) * Math.PI) * 5.5 : 0;
    const gp = tipPositions[glintIdx];
    if (rad >= 2 && gp) {
      sparkle(gp.x + 2, gp.y - 3, rad, goldR[3], rgb("#fffef2"), outM);
    }
    const g2Idx = (glintIdx + 3) % 7;
    const rad2 = localP > 0.35 && localP < 0.85 ? Math.sin(((localP - 0.35) / 0.5) * Math.PI) * 4.2 : 0;
    const gp2 = tipPositions[g2Idx];
    if (rad2 >= 2 && gp2) {
      sparkle(gp2.x - 2, gp2.y - 2, rad2, vaneR[5], rgb("#fffef5"), outM);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    render(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peacock_feather_crest_hi;
},
function(){
const polar_hydro_catamaran_hi = (() => {
  // 流氷の間を進む青い調査双胴船　12fps・32コマ
  const N = 164;
  const FRAMES = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, l, x, y, d = 0.65) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const outD = rgb("#132742"), outM = rgb("#1f446b");
  const cyanR = R("#0b4c7a", "#1172a8", "#1ca2db", "#47ccf2", "#8de6ff", "#ccf5ff");
  const whiteR = R("#7a98b8", "#a8c4de", "#cfe4f4", "#eaf5fc", "#fffefe");
  const darkR = R("#112640", "#1b3b61", "#285382", "#3e70a3");
  const glassR = R("#0d3659", "#175e8c", "#2d92c4", "#70d4f7", "#d9f8ff");
  const iceR = R("#64a9cc", "#8ed0eb", "#bfe9f8", "#e2f7ff", "#f8feff");
  const foamR = R("#8ccbe8", "#bde8f7", "#e3f8ff", "#fffefe");
  const orangeR = R("#8f2418", "#cf3c24", "#f56a38", "#ffa166");

  // 流氷ブロック描画
  function drawIceFloe(cx, cy, w, h, seed) {
    part(() => {
      const top = [
        [cx - w * 0.45, cy - h * 0.15],
        [cx - w * 0.12, cy - h * 0.55],
        [cx + w * 0.36, cy - h * 0.42],
        [cx + w * 0.50, cy + h * 0.05],
        [cx + w * 0.18, cy + h * 0.32],
        [cx - w * 0.38, cy + h * 0.24]
      ];
      const side = [
        [cx - w * 0.45, cy - h * 0.15],
        [cx - w * 0.38, cy + h * 0.24],
        [cx + w * 0.18, cy + h * 0.32],
        [cx + w * 0.50, cy + h * 0.05],
        [cx + w * 0.46, cy + h * 0.62],
        [cx + w * 0.12, cy + h * 0.85],
        [cx - w * 0.36, cy + h * 0.72]
      ];
      poly(side, (x, y) => {
        const l = 0.22 + (cy + h * 0.85 - y) * 0.025 + (hash2(x + seed, y) - 0.5) * 0.12;
        return pick(iceR, l, x, y, 0.7);
      });
      poly(top, (x, y) => {
        const l = 0.65 - (y - (cy - h * 0.55)) * 0.02 - (x - cx) * 0.008 + (hash2(x, y + seed) - 0.5) * 0.08;
        return pick(iceR, l, x, y, 0.55);
      });
      line(cx - w * 0.35, cy + h * 0.22, cx + w * 0.16, cy + h * 0.30, iceR[4], 1);
    }, outM, 1);
  }

  function render(t) {
    const ph = (t / FRAMES) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const bob2 = Math.round(Math.sin(ph + 1.4) * 2.0);
    const wakeShift = (t / FRAMES) * 16;

    // 奥側の小さな流氷
    drawIceFloe(130 + Math.round(Math.sin(ph + 0.6) * 2), 62 + bob2, 26, 12, 11);

    // 船の背面にある白波（左後方へたなびく）
    part(() => {
      for (let i = 0; i < 6; i++) {
        const u = ((i * 3.1 + wakeShift) % 16) / 16;
        const wx = 52 - u * 34;
        const wy = 98 + u * 8 + Math.sin(ph + i * 1.4) * 2;
        oval(wx, wy, 7 * (1 - u * 0.45), 3.2 * (1 - u * 0.35), (x, y) => {
          return pick(foamR, 0.4 + (1 - u) * 0.55 + (hash2(x, y) - 0.5) * 0.18, x, y, 0.7);
        });
      }
      // 船首を切る水面リップル
      oval(115, 112 + bob * 0.3, 18, 4, (x, y) => pick(foamR, 0.35 + (x - 98) * 0.025, x, y, 0.7));
    }, outM, 1);

    const hy = bob;

    // 右奥の双胴船体（遠側ハル）
    part(() => {
      const farHull = [
        [44, 86 + hy], [112, 74 + hy], [136, 86 + hy],
        [124, 98 + hy], [46, 98 + hy]
      ];
      poly(farHull, (x, y) => {
        const seam = ((x % 18) === 0) ? -0.14 : 0;
        return pick(cyanR, 0.52 - (y - (74 + hy)) * 0.018 + seam + (hash2(x, y) - 0.5) * 0.06, x, y, 0.5);
      });
      line(46, 94 + hy, 126, 92 + hy, darkR[1], 2);
      // 白い甲板縁
      line(46, 85 + hy, 112, 74 + hy, whiteR[4], 2);
    }, outD, 1);

    // 双胴をつなぐ中央ブリッジデッキ
    part(() => {
      const deck = [
        [34, 92 + hy], [108, 80 + hy], [128, 92 + hy],
        [52, 108 + hy]
      ];
      poly(deck, (x, y) => {
        const plank = ((x + y) % 10 === 0) ? -0.07 : 0;
        return pick(whiteR, 0.62 - (y - (80 + hy)) * 0.012 + plank, x, y, 0.5);
      });
    }, outM, 1);

    // 船橋キャビン（白＋水色ストライプ＋曲面ガラス）
    part(() => {
      // キャビン側壁
      const side = [
        [48, 89 + hy], [48, 66 + hy], [86, 59 + hy], [108, 72 + hy],
        [108, 86 + hy], [62, 95 + hy]
      ];
      poly(side, (x, y) => {
        const isFront = x > 84;
        const base = isFront ? 0.42 : 0.72;
        const l = base - (y - (59 + hy)) * 0.010 + (hash2(x, y) - 0.5) * 0.05;
        return pick(whiteR, l, x, y, 0.45);
      });
      // 鮮やかな水色の帯ライン
      poly([
        [48, 83 + hy], [63, 86 + hy], [108, 78 + hy],
        [108, 83 + hy], [63, 91 + hy], [48, 88 + hy]
      ], (x, y) => pick(cyanR, 0.68 - (x > 84 ? 0.22 : 0), x, y, 0.4));
      // 屋根プレート
      poly([
        [46, 65 + hy], [86, 57 + hy], [106, 67 + hy], [64, 76 + hy]
      ], (x, y) => pick(whiteR, 0.88 - (y - (57 + hy)) * 0.012, x, y, 0.4));
      // 観測窓（前＋横）
      poly([[56, 77 + hy], [78, 72 + hy], [78, 81 + hy], [56, 85 + hy]], (x, y) => {
        const glint = Math.abs((x - 62) + (y - (74 + hy))) < 2 ? 0.42 : 0;
        return pick(glassR, 0.32 + glint + (81 + hy - y) * 0.025, x, y, 0.3);
      });
      poly([[84, 72 + hy], [101, 69 + hy], [104, 76 + hy], [84, 80 + hy]], (x, y) => {
        const glint = Math.abs((x - 90) + (y - (71 + hy))) < 2 ? 0.45 : 0;
        return pick(glassR, 0.25 + glint, x, y, 0.3);
      });
      // 救命浮環（オレンジアクセント）
      oval(49, 77 + hy, 3.6, 4.4, (x, y) => pick(orangeR, 0.65 - (y - (73 + hy)) * 0.08, x, y, 0.3));
      oval(49, 77 + hy, 1.4, 2.0, whiteR[2]);
    }, outD, 2);

    // 屋根上マストと回転レーダードーム
    part(() => {
      line(74, 62 + hy, 74, 41 + hy, darkR[2], 3);
      line(70, 52 + hy, 84, 52 + hy, whiteR[3], 2);
      // レーダー回転バー（後ろ側と前側の見え方を位相で切替）
      const rCos = Math.cos(ph * 2);
      const rSin = Math.sin(ph * 2);
      const rx1 = 74 + rCos * 14, ry1 = 38 + hy + rSin * 3.5;
      const rx2 = 74 - rCos * 14, ry2 = 38 + hy - rSin * 3.5;
      line(rx1, ry1, rx2, ry2, (x, y) => {
        return pick(cyanR, rSin > 0 ? 0.85 : 0.45, x, y, 0.3);
      }, 3);
      // 赤く光るアンテナ先灯
      oval(74, 32 + hy, 2, 2, Math.sin(ph * 2) > 0.2 ? orangeR[3] : orangeR[1]);
      // 小さな白いレーダードーム（球面）
      oval(86, 56 + hy, 8.5, 7.5, (x, y) => {
        const u = (x - 86) / 8.5, v = (y - (56 + hy)) / 7.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // 回転する反射帯
        const band = Math.abs(u - Math.sin(ph * 2) * 0.65) < 0.16 ? 0.22 : 0;
        return pick(whiteR, clamp(0.25 + 0.7 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z) + band, 0, 1), x, y, 0.45);
      });
    }, outD, 1);

    // 手前側の双胴船体（メインハル）
    part(() => {
      const hull = [
        [24, 98 + hy], [108, 86 + hy], [134, 98 + hy],
        [120, 114 + hy], [30, 114 + hy]
      ];
      poly(hull, (x, y) => {
        const v = (y - (86 + hy)) / 28;
        const seam = (x === 58 || x === 88) ? -0.15 : 0;
        const lit = 0.72 - v * 0.52 + (x > 106 ? -0.16 : 0) + seam + (hash2(x, y) - 0.5) * 0.05;
        return pick(cyanR, lit, x, y, 0.5);
      });
      // 白いアッパーチャインライン
      poly([
        [24, 97 + hy], [108, 85 + hy], [132, 97 + hy],
        [128, 100 + hy], [107, 90 + hy], [26, 101 + hy]
      ], (x, y) => pick(whiteR, 0.85 - (y - (85 + hy)) * 0.02, x, y, 0.35));
      // 濃紺の防舷材・喫水帯
      line(30, 111 + hy, 121, 111 + hy, darkR[0], 3);
      line(32, 106 + hy, 118, 106 + hy, cyanR[5], 1);
      // 丸窓ポートホール
      for (const px0 of [46, 68, 92]) {
        oval(px0, 103 + hy, 2.8, 2.8, glassR[0]);
        px(px0 - 1, 102 + hy, glassR[4]);
      }
      // 船首の赤い調査マーキング
      poly([[113, 98 + hy], [123, 99 + hy], [119, 105 + hy], [110, 104 + hy]], orangeR[2]);
    }, outD, 2);

    // 手前ハルの白波飛沫
    part(() => {
      for (let i = 0; i < 8; i++) {
        const u = ((i * 2.1 + wakeShift) % 16) / 16;
        const wx = 122 - u * 96;
        const wy = 114 + Math.sin(ph * 2 + i * 0.9) * 2.2;
        const r = 4.5 + Math.sin(u * Math.PI) * 3.5;
        oval(wx, wy, r * 1.4, r * 0.52, (x, y) => pick(foamR, 0.45 + (wy + 2 - y) * 0.14 + (hash2(x, y) - 0.5) * 0.2, x, y, 0.6));
      }
      // 船首スプラッシュ粒
      for (let k = 0; k < 4; k++) {
        const p = ((t / FRAMES) * 2 + k * 0.25) % 1;
        const dx = 126 + Math.sin(p * Math.PI) * (8 + k * 2);
        const dy = 108 - Math.sin(p * Math.PI) * (9 + k * 1.5);
        oval(dx, dy, 2.2 - p * 0.8, 2.0 - p * 0.6, foamR[3]);
      }
    }, outM, 1);

    // 手前左の小さな流氷
    drawIceFloe(36 + Math.round(Math.cos(ph) * 2), 121 - Math.round(Math.sin(ph) * 1.5), 30, 12, 37);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    render(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polar_hydro_catamaran_hi;
}
]);
