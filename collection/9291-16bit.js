window.pixelBatch("9291-16bit",[
function(){
const daily_umbrella_fold_16bit = (() => {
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
    K: hex("#1d1629"),
    BL: [hex("#1a3b7a"), hex("#2557ad"), hex("#387ce0"), hex("#63aaf8"), hex("#9ed4ff"), hex("#d8f0ff")],
    UB: hex("#162c59"),
    SL: [hex("#4d566b"), hex("#7f8ea8"), hex("#bcc7de"), hex("#ffffff")],
    HD: [hex("#292138"), hex("#473b5c"), hex("#6d5e87")],
    ST: [hex("#1c4a94"), hex("#458be8"), hex("#92cbff")],
    DR: [hex("#5ec8ff"), hex("#c4f0ff"), hex("#ffffff")],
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

  function seg(buf, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(buf, cx + dx, cy + dy, typeof c === "function" ? c(dx, dy, t) : c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const ang = -0.22 + Math.sin(ph) * 0.055;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const pivX = 34;
    const pivY = 18;

    function rot(lx, ly) {
      return [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    }

    base.fill(0);
    layer.fill(0);

    // 回転ローカル座標で傘全体を描画
    // 1. 揺れるストラップ紐（持ち手の下端からくるんとループ）
    const sw = Math.sin(ph - 0.6) * 2.2;
    const [hx, hy] = rot(0, 39);
    for (let i = 0; i <= 24; i++) {
      const t = i / 24 * Math.PI * 2;
      const sx = hx - 2.6 + Math.sin(t) * 3.1 + sw * (1 - Math.cos(t)) * 0.25;
      const sy = hy + 3.0 - Math.cos(t) * 3.2;
      px(layer, sx, sy, t < Math.PI ? C.ST[1] : C.ST[0]);
      if (i % 4 === 0) px(layer, sx, sy - 0.6, C.ST[2]);
    }
    flushLayer(C.K);

    // 2. 折りたたみ傘のコンパクトな銀シャフト＋黒い短い持ち手
    const [s0x, s0y] = rot(0, -10);
    const [s1x, s1y] = rot(0, 29);
    seg(layer, s0x, s0y, s1x, s1y, 1.3, (dx) => (dx < -0.2 ? C.SL[3] : dx < 0.5 ? C.SL[2] : C.SL[0]));
    // 折りたたみ関節の銀リング
    const [rx, ry] = rot(0, 20);
    seg(layer, rx - 1.5, ry, rx + 1.5, ry, 1.2, C.SL[1]);
    // 持ち手（少し丸みのあるコンパクトグリップ）
    const [h0x, h0y] = rot(0, 28);
    const [h1x, h1y] = rot(0, 39);
    seg(layer, h0x, h0y, h1x, h1y, 2.7, (dx, dy) => (dx < -0.6 ? C.HD[2] : dx > 0.9 ? C.HD[0] : C.HD[1]));
    const [capX, capY] = rot(0, 39);
    px(layer, capX, capY, C.SL[2]);
    flushLayer(C.K);

    // 3. 傘の内側奥の暗部（立体的なアーチの奥行き）
    for (let ly = 8; ly <= 17; ly++) {
      for (let lx = -25; lx <= 25; lx++) {
        const edgeY = 12.2 + Math.cos(lx * Math.PI / 25 * 2.0) * 1.6;
        if (ly >= edgeY - 2 && ly <= edgeY + 3.2 - (lx * lx) / 280) {
          const [wx, wy] = rot(lx, ly);
          px(layer, wx, wy, C.UB);
        }
      }
    }
    // 傘の骨（少し覗く銀色リブ）
    for (const ribX of [-15, 0, 15]) {
      const [a0, a1] = rot(0, 8);
      const [b0, b1] = rot(ribX, 13);
      seg(layer, a0, a1, b0, b1, 0.5, C.SL[1]);
    }
    flushLayer(C.K);

    // 4. 青いキャノピー（5枚パネルの立体ドーム＋スカラップの裾）
    for (let ly = -8; ly <= 16; ly++) {
      for (let lx = -27; lx <= 27; lx++) {
        const nx = lx / 26.5;
        if (Math.abs(nx) > 1.0) continue;
        // 丸みのあるドーム上カーブ
        const domeTop = -6.5 + Math.pow(Math.abs(nx), 1.85) * 18.5;
        // 裾の可愛らしい4山スカラップ波形
        const panelPhase = Math.abs(Math.sin(nx * Math.PI * 2.0));
        const scallopBot = 13.8 - panelPhase * 2.7 - nx * nx * 1.2;
        if (ly < domeTop || ly > scallopBot) continue;

        // 5枚パネル分割（-1..-0.55, -0.55..-0.18, -0.18..0.18, 0.18..0.55, 0.55..1）
        const pIdx = nx < -0.58 ? 0 : nx < -0.19 ? 1 : nx < 0.19 ? 2 : nx < 0.58 ? 3 : 4;
        const seam = Math.abs(nx + 0.58) < 0.03 || Math.abs(nx + 0.19) < 0.03 || Math.abs(nx - 0.19) < 0.03 || Math.abs(nx - 0.58) < 0.03;
        const ht = (ly - domeTop) / Math.max(1, scallopBot - domeTop);

        let light = 0.72 - pIdx * 0.11 - ht * 0.25;
        if (pIdx === 1 && ht < 0.35) light += 0.15;
        if (pIdx === 0 && ht < 0.45) light += 0.12;
        if (ly > scallopBot - 1.7) light += 0.10; // パイピング縁の明るさ
        if (seam) light -= 0.28;

        const idx = Math.max(0, Math.min(5, Math.floor(light * 5.8)));
        const [wx, wy] = rot(lx, ly);
        px(layer, wx, wy, C.BL[idx]);
      }
    }
    // 左パネルの艶やかな光沢ドット弧
    for (let k = -13; k <= -4; k++) {
      const [wx, wy] = rot(k, -1.8 + Math.pow(Math.abs(k) / 26.5, 1.8) * 18);
      px(layer, wx, wy, C.BL[5]);
    }
    // 裾の丸い露先ビーズ
    for (const bx of [-25, -15, -5, 5, 15, 25]) {
      const [wx, wy] = rot(bx, 13.8 - (bx * bx) / 620);
      px(layer, wx, wy, C.SL[2]);
    }
    // てっぺんの銀色石突き（コンパクト）
    const [t0x, t0y] = rot(0, -10.5);
    const [t1x, t1y] = rot(0, -6.5);
    seg(layer, t0x, t0y, t1x, t1y, 1.4, (dx) => (dx < 0 ? C.SL[3] : C.SL[1]));
    flushLayer(C.K);

    // 傘の縁からポタリと落ち、キラッと光る水滴（複数・周期的）
    const drops = [
      { lx: -20, off: 0, len: 18 },
      { lx: 19, off: 12, len: 16 },
      { lx: -6, off: 24, len: 14 }
    ];
    for (const dr of drops) {
      const t = ((f + dr.off) % 36) / 36;
      if (t > 0.65) continue;
      const dt = t / 0.65;
      const [ex, ey] = rot(dr.lx, 13.5);
      const y = ey + dt * dt * dr.len;
      const x = ex;
      if (y < S - 4) {
        px(base, x, y, C.DR[1]);
        px(base, x, y + 1, C.DR[0]);
        if (dt > 0.15 && dt < 0.7) px(base, x, y - 1, C.DR[2]);
      }
    }

    // 傘の表面でキラリと光る小さな星粒
    const tw = f % 18;
    if (tw >= 3 && tw <= 8) {
      const r = tw <= 5 ? tw - 3 : 8 - tw;
      const [gx, gy] = rot(f < 18 ? -11 : 6, f < 18 ? 1 : -1);
      px(base, gx, gy, C.DR[2]);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.BL[4] : C.DR[2];
        px(base, gx - k, gy, col);
        px(base, gx + k, gy, col);
        px(base, gx, gy - k, col);
        px(base, gx, gy + k, col);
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
return daily_umbrella_fold_16bit;
},
function(){
const daily_bath_towel_16bit = (() => {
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
    K: hex("#262238"),
    BL: [hex("#3f76ad"), hex("#639ed4"), hex("#8ec6f2"), hex("#bee2fb"), hex("#e6f5ff")],
    BB: [hex("#2a5a8c"), hex("#ffffff")],
    WH: [hex("#8898ba"), hex("#b5c3de"), hex("#dbe4f5"), hex("#f0f5fc"), hex("#ffffff")],
    WB: [hex("#69afe8"), hex("#a4d8ff")],
    SP: hex("#fff7bd"),
    SH: hex("#1d1629")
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

  function drawTowelSlab(cx, cy, hw, hh, topH, ramp, bandDark, bandLight, flipFold) {
    // 1. 奥へふんわり丸まる上面（遠近角丸台形）
    const yFront = cy - hh / 2;
    const yBack = yFront - topH;
    for (let y = Math.floor(yBack); y <= Math.ceil(yFront + 1); y++) {
      const t = (y - yBack) / Math.max(1, yFront + 1 - yBack);
      const w = hw * (0.86 + t * 0.14);
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const nx = (x - cx) / w;
        if (t < 0.22 && Math.abs(nx) > 0.86 + t * 0.6) continue;
        // ふわふわパイル織り質感
        const pile = ((x * 5 + y * 3) & 7) === 0 ? -0.10 : (((x + y) & 3) === 0 ? 0.05 : 0);
        let l = 0.72 - nx * 0.18 - (1 - t) * 0.12 + pile;
        if (t > 0.82) l += 0.14; // 手前の折り返しフチの明るさ
        // 装飾ボーダーライン（縦方向ヘム）
        if (Math.abs(nx - (flipFold ? 0.56 : -0.56)) < 0.075) {
          px(layer, x, y, bandLight);
        } else {
          const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
          px(layer, x, y, ramp[idx]);
        }
      }
    }

    // 2. 前面（二段折り返しがふんわり丸く重なった厚み）
    const yBot = cy + hh / 2;
    for (let y = Math.floor(yFront); y <= Math.ceil(yBot); y++) {
      const ny = (y - yFront) / Math.max(1, yBot - yFront);
      // 上下端と真ん中の折り目でふっくら丸み
      const bulge = Math.sin(ny * Math.PI * 2);
      const edgeBulge = ny < 0.5 ? Math.sin(ny * 2 * Math.PI) : Math.sin((ny - 0.5) * 2 * Math.PI);
      const w = hw + edgeBulge * 1.4;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const nx = (x - cx) / w;
        // 四隅の丸み
        if (Math.abs(nx) > 0.92 && (ny < 0.12 || ny > 0.88)) continue;
        // 折り目サイドのくるんとU字折り返し溝
        if (Math.abs(ny - 0.5) < 0.085) {
          const isTurnEdge = flipFold ? nx > 0.86 : nx < -0.86;
          px(layer, x, y, isTurnEdge ? ramp[2] : ramp[0]);
          continue;
        }
        const localNy = ny < 0.5 ? ny * 2 : (ny - 0.5) * 2;
        const pile = ((x * 3 + y * 7) & 7) === 0 ? -0.10 : (((x + y) & 3) === 0 ? 0.05 : 0);
        let l = 0.60 - nx * 0.22 - localNy * 0.30 + pile + (edgeBulge > 0.7 ? 0.08 : 0);
        if (ny > 0.86) l -= 0.16;
        // ふわふわドビー織り帯
        if (Math.abs(ny - 0.26) < 0.055 || Math.abs(ny - 0.76) < 0.055) {
          px(layer, x, y, bandDark);
        } else if (Math.abs(nx - (flipFold ? 0.56 : -0.56)) < 0.065) {
          px(layer, x, y, bandLight);
        } else {
          const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
          px(layer, x, y, ramp[idx]);
        }
      }
      void bulge;
    }

    // 端の小さなパイルループ表現（1〜2px）
    const lx = Math.round(flipFold ? cx + hw + 1.2 : cx - hw - 1.2);
    px(layer, lx, Math.round(cy - 3), ramp[3]);
    px(layer, lx, Math.round(cy + 3), ramp[1]);

    flushLayer(C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const b1 = Math.sin(ph) * 0.6;
    const b2 = Math.sin(ph - 0.85) * 0.9;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 51; y <= 57; y++) {
      for (let x = 9; x <= 59; x++) {
        const u = (x - 34) / 24.5;
        const v = (y - 54) / 2.6;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 下段：パステルブルーの大きなバスタオル
    drawTowelSlab(34, 44 + b1, 22.5, 16, 7.5, C.BL, C.BB[0], C.BB[1], false);

    // 上タオルの落ち影（下タオル上面を少し引き締める）
    for (let x = 14; x <= 53; x++) {
      const sy = Math.round(35 + b1);
      if (base[sy * S + x] && base[sy * S + x] !== C.K) base[sy * S + x] = C.BL[0];
    }

    // 上段：真っ白なふわふわバスタオル（少し小ぶり）
    drawTowelSlab(34, 29 + b2, 19.5, 15, 8.5, C.WH, C.WB[0], C.WB[1], true);

    // 右横にちょこんと付いたパステルブルーの小さな布タグ
    const ty = Math.round(27 + b2);
    px(layer, 54, ty, C.BL[3]);
    px(layer, 55, ty, C.BL[2]);
    px(layer, 54, ty + 1, C.BL[1]);
    px(layer, 55, ty + 1, C.BL[0]);
    flushLayer(C.K);

    // 清潔感のあるきらめき星（交互に2箇所）
    const tw = f % 18;
    if (tw >= 2 && tw <= 7) {
      const r = tw <= 4 ? tw - 2 : 7 - tw;
      const gx = f < 18 ? 49 : 17;
      const gy = f < 18 ? 13 : 14;
      px(base, gx, gy, C.WH[4]);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? (f < 18 ? C.SP : C.BL[4]) : C.WH[4];
        px(base, gx - k, gy, col);
        px(base, gx + k, gy, col);
        px(base, gx, gy - k, col);
        px(base, gx, gy + k, col);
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
return daily_bath_towel_16bit;
},
function(){
const daily_soap_bar_pink_16bit = (() => {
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
    K: hex("#3b152a"),
    PK: [hex("#8f2448"), hex("#c43d6b"), hex("#e86694"), hex("#fa96ba"), hex("#ffc8dc"), hex("#fff0f5")],
    FM: [hex("#9ec4e6"), hex("#cde8fa"), hex("#eef8ff"), hex("#ffffff")],
    FME: hex("#5f7ca6"),
    BB: [hex("#5cb8f2"), hex("#9ce0ff"), hex("#ffb8df"), hex("#ffffff")],
    SH: hex("#261224")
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

  function foamBall(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const l = 0.52 - (dx / r) * 0.25 - (dy / r) * 0.45;
        const idx = Math.max(0, Math.min(3, Math.floor(l * 4)));
        px(layer, x, y, C.FM[idx]);
      }
    }
  }

  // 透明感のあるシャボン玉リング
  function drawBubble(cx, cy, r, tint) {
    const ri = Math.round(r);
    if (ri < 1) return;
    for (let y = Math.floor(cy - ri - 1); y <= Math.ceil(cy + ri + 1); y++) {
      for (let x = Math.floor(cx - ri - 1); x <= Math.ceil(cx + ri + 1); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - r) < 0.72) {
          if (dx < 0 && dy < 0) px(base, x, y, C.BB[3]);
          else if (dy > r * 0.35 && dx > 0) px(base, x, y, C.BB[2]);
          else px(base, x, y, tint);
        }
      }
    }
    if (r >= 2.2) {
      px(base, cx - r * 0.42, cy - r * 0.42, C.BB[3]);
      px(base, cx - r * 0.42 + 1, cy - r * 0.42, C.BB[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 51; y <= 57; y++) {
      for (let x = 10; x <= 57; x++) {
        const u = (x - 33.5) / 23.5;
        const v = (y - 54) / 2.8;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 奥の白いもこもこ泡クラスター
    const wob = Math.sin(ph) * 0.5;
    foamBall(19, 39 + wob, 6.2);
    foamBall(26, 36 - wob, 5.5);
    foamBall(49, 41 + wob, 6.5);
    foamBall(42, 34 - wob, 4.2);
    flushLayer(C.FME);

    // 斜めの愛らしい桃色固形石けん（ぷっくり立体＋天面の楕円レリーフ）
    const cx = 34;
    const cy = 38;
    const rot = -0.22;
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);

    // 1. 石けんの側面厚み
    for (let y = 26; y <= 52; y++) {
      for (let x = 14; x <= 54; x++) {
        const dx = x - cx;
        const dy = y - (cy + 5.5);
        const lx = (dx * ca + dy * sa) / 18.0;
        const ly = (-dx * sa + dy * ca) / 10.6;
        const d = Math.pow(Math.abs(lx), 2.6) + Math.pow(Math.abs(ly), 2.6);
        if (d > 1) continue;
        let l = 0.34 - lx * 0.25 - ly * 0.14;
        if (ly > 0.55) l -= 0.12;
        const idx = Math.max(0, Math.min(2, Math.floor(l * 3.8)));
        px(layer, x, y, C.PK[idx]);
      }
    }

    // 2. 石けんのつやつや上面
    for (let y = 20; y <= 46; y++) {
      for (let x = 13; x <= 55; x++) {
        const dx = x - cx;
        const dy = y - (cy - 1.5);
        const lx = (dx * ca + dy * sa) / 18.2;
        const ly = (-dx * sa + dy * ca) / 10.5;
        const d = Math.pow(Math.abs(lx), 2.6) + Math.pow(Math.abs(ly), 2.6);
        if (d > 1) continue;
        const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, d) * 0.85));
        let l = 0.32 - lx * 0.28 - ly * 0.38 + dome * 0.45;
        // 中央の可愛いくぼみ楕円ライン
        const rd = Math.hypot(lx * 1.4, ly * 1.65);
        if (rd > 0.58 && rd < 0.72) {
          l += (lx < 0 && ly < 0) ? -0.22 : 0.16;
        }
        // つるんとした角ハイライト
        if (lx > -0.62 && lx < -0.18 && ly > -0.68 && ly < -0.35) l += 0.22;
        const idx = Math.max(0, Math.min(5, Math.floor(l * 5.8)));
        px(layer, x, y, C.PK[idx]);
      }
    }
    // 左上の白いツヤハイライト弧（光沢が少し揺れる）
    const shOff = Math.round(Math.sin(ph) * 0.7);
    px(layer, 23 + shOff, 32, C.PK[5]);
    px(layer, 24 + shOff, 31, C.PK[5]);
    px(layer, 25 + shOff, 31, C.PK[5]);
    px(layer, 27 + shOff, 30, C.PK[5]);
    flushLayer(C.K);

    // 手前のふっくら泡クラスター（石けんの根元に寄り添う）
    foamBall(16, 46 - wob * 0.5, 5.2);
    foamBall(23, 49 + wob * 0.5, 5.6);
    foamBall(31, 51 - wob * 0.4, 4.4);
    foamBall(46, 48 + wob * 0.6, 5.8);
    foamBall(52, 44 - wob * 0.5, 4.6);
    // 左上の石けん縁にちょこんと乗った泡粒
    foamBall(21, 31, 2.8);
    foamBall(24, 29, 2.2);
    flushLayer(C.FME);

    // ふわりと昇ってぷちんと弾けるシャボン玉（3個ループ）
    const bubbles = [
      { ox: 48, sy: 34, rise: 24, r: 4.4, off: 0, tint: C.BB[0] },
      { ox: 20, sy: 27, rise: 18, r: 3.6, off: 12, tint: C.BB[1] },
      { ox: 36, sy: 25, rise: 17, r: 2.9, off: 24, tint: C.BB[0] }
    ];
    for (const b of bubbles) {
      const t = ((f + b.off) % 36) / 36;
      const bx = b.ox + Math.sin(t * Math.PI * 2 + b.off) * 2.8;
      const by = b.sy - t * b.rise;
      if (t < 0.78) {
        drawBubble(bx, by, b.r * (0.75 + t * 0.35), b.tint);
      } else if (t < 0.94) {
        // 弾ける瞬間の小さな4方向キラキラ粒
        const p = (t - 0.78) / 0.16;
        const rr = b.r + p * 2.4;
        px(base, bx - rr, by, C.BB[3]);
        px(base, bx + rr, by, C.BB[1]);
        px(base, bx, by - rr, C.BB[3]);
        px(base, bx, by + rr, C.BB[2]);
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
return daily_soap_bar_pink_16bit;
},
function(){
const daily_tooth_cup_16bit = (() => {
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
    K: hex("#22172b"),
    CP: [hex("#246a9c"), hex("#3c92cc"), hex("#64bbed"), hex("#9cdcf9"), hex("#d8f4ff"), hex("#ffffff")],
    CI: hex("#1a4c78"),
    RD: [hex("#6b1428"), hex("#a82238"), hex("#e03c4a"), hex("#ff7674"), hex("#ffc2bd")],
    WH: [hex("#8896b3"), hex("#bcc8e0"), hex("#e0e8f6"), hex("#f4f8ff"), hex("#ffffff")],
    AQ: [hex("#2892bd"), hex("#54c4ec")],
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
    const sway = Math.sin(ph) * 0.065;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 55; y <= 60; y++) {
      for (let x = 17; x <= 51; x++) {
        const u = (x - 33) / 16.5;
        const v = (y - 57.5) / 2.2;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 1. コップの奥の内側リム
    for (let y = 30; y <= 39; y++) {
      for (let x = 18; x <= 46; x++) {
        const u = (x - 32) / 13.5;
        const v = (y - 34.5) / 4.2;
        if (u * u + v * v <= 1) px(layer, x, y, C.CI);
      }
    }
    flushLayer(C.K);

    // 2. 右に立つ白い歯磨き粉チューブ（文字なし：赤と水色の波帯）
    const tAng = 0.24 - sway * 0.3;
    const tc = Math.cos(tAng), ts = Math.sin(tAng);
    const tpx = 38, tpy = 37;
    for (let ly = -24; ly <= 6; ly++) {
      const t = (ly + 24) / 30; // 0=圧着の上端, 1=コップの中
      const hw = 7.4 - t * 1.4;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        const nx = lx / hw;
        const wx = tpx + lx * tc - ly * ts;
        const wy = tpy + lx * ts + ly * tc;
        // 上端の圧着ギザギザクリンプ
        if (ly <= -20) {
          px(layer, wx, wy, (lx % 2 === 0) ? C.WH[1] : C.WH[3]);
          continue;
        }
        // 爽やかな波ストライプ模様
        const wave = Math.sin(nx * 2.2) * 1.5;
        if (ly > -12 + wave && ly < -6 + wave) {
          px(layer, wx, wy, nx < 0 ? C.RD[3] : C.RD[1]);
        } else if (ly >= -6 + wave && ly < -2.5 + wave) {
          px(layer, wx, wy, nx < 0 ? C.AQ[1] : C.AQ[0]);
        } else {
          let l = 0.72 - nx * 0.38;
          const idx = Math.max(0, Math.min(4, Math.floor(l * 4.8)));
          px(layer, wx, wy, C.WH[idx]);
        }
      }
    }
    flushLayer(C.K);

    // 3. 左〜中央で軽く揺れる赤い歯ブラシ（白の毛先ヘッド付き）
    const bAng = -0.34 + sway;
    const bc = Math.cos(bAng), bs = Math.sin(bAng);
    const bpx = 28, bpy = 37;
    // 毛先（ギザギザの白ブラシ）
    for (let ly = -27; ly <= -17; ly++) {
      const tipCut = ((ly + 27) % 2 === 0) ? 0 : 0.6;
      for (let lx = -5.8 + tipCut; lx <= -1.2; lx++) {
        const wx = bpx + lx * bc - ly * bs;
        const wy = bpy + lx * bs + ly * bc;
        px(layer, wx, wy, lx < -4.2 ? C.WH[4] : ly % 2 === 0 ? C.WH[2] : C.WH[0]);
      }
    }
    // 赤い柄＋白い滑り止めグリップ
    for (let ly = -28; ly <= 6; ly++) {
      const hw = ly < -16 ? 2.1 : 1.7 + (ly > -8 ? 0.5 : 0);
      for (let lx = -hw; lx <= hw; lx++) {
        const wx = bpx + lx * bc - ly * bs;
        const wy = bpy + lx * bs + ly * bc;
        if (ly >= -9 && ly <= -1 && Math.abs(lx) < 1.1) {
          px(layer, wx, wy, C.WH[4]);
        } else {
          const idx = lx < -0.5 ? 3 : lx < 0.7 ? 2 : 0;
          px(layer, wx, wy, C.RD[idx]);
        }
      }
    }
    flushLayer(C.K);

    // 4. コップ右側の丸み持ち手耳
    for (let y = 37; y <= 52; y++) {
      const t = (y - 37) / 15;
      const arc = Math.sin(t * Math.PI);
      const xIn = 43 - t * 1.6;
      const xOut = xIn + 3.0 + arc * 4.8;
      for (let x = Math.floor(xIn); x <= Math.ceil(xOut); x++) {
        if (y >= 40 && y <= 49 && x < xOut - 2.6 && x > xIn + 0.8) continue;
        px(layer, x, y, y < 40 ? C.CP[4] : x > xOut - 2 ? C.CP[0] : C.CP[2]);
      }
    }
    flushLayer(C.K);

    // 5. 水色のプラスチックコップ前面ボディ（下すぼまり）
    for (let y = 34; y <= 58; y++) {
      const t = (y - 34) / 24;
      const hw = 14.5 - Math.pow(t, 0.95) * 3.2;
      for (let x = Math.floor(32 - hw); x <= Math.ceil(32 + hw); x++) {
        const nx = (x - 32) / hw;
        if (y === 58 && Math.abs(nx) > 0.86) continue;
        let l = 0.56 - nx * 0.36 - t * 0.16;
        // 控えめな可愛い波凹凸ボーダー
        if (y >= 45 && y <= 47 && Math.abs(Math.sin(nx * 5.0)) > 0.65) l += 0.14;
        // 底面の厚みリム
        if (y >= 55) l -= 0.14;
        // 上端の丸い口縁ハイライト
        if (y === 34) l += 0.25;
        if (y === 35) l += 0.14;
        if (y === 36) l -= 0.14;
        const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
        px(layer, x, y, C.CP[idx]);
      }
    }
    // つやつやの縦ハイライト帯
    for (let y = 38; y <= 54; y++) {
      const t = (y - 34) / 24;
      const hx = 23 + t * 1.8;
      px(layer, hx, y, C.CP[5]);
      if (y > 39 && y < 52) px(layer, hx + 1, y, C.CP[4]);
    }
    flushLayer(C.K);

    // 清潔感のあるきらめき星（毛先とコップ縁）
    const tw = f % 18;
    if (tw >= 2 && tw <= 7) {
      const r = tw <= 4 ? tw - 2 : 7 - tw;
      const gx = f < 18 ? 16 : 47;
      const gy = f < 18 ? 14 : 26;
      px(base, gx, gy, C.WH[4]);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.CP[4] : C.WH[4];
        px(base, gx - k, gy, col);
        px(base, gx + k, gy, col);
        px(base, gx, gy - k, col);
        px(base, gx, gy + k, col);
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
return daily_tooth_cup_16bit;
},
function(){
const daily_clothes_hanger_16bit = (() => {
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
    K: hex("#261724"),
    WD: [hex("#592d17"), hex("#874822"), hex("#b56a30"), hex("#db934a"), hex("#f2c27a"), hex("#ffe4a8")],
    SL: [hex("#495066"), hex("#7f8ba6"), hex("#bbc6de"), hex("#edf2fa"), hex("#ffffff")],
    GL: hex("#fff7d1")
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

  function woodGrain(lx, ly) {
    return Math.sin(lx * 0.25 + Math.sin(ly * 0.8) * 1.4) + Math.sin(ly * 1.55) * 0.6;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    // 銀色フック先端を軸にゆらゆら揺れる振り子角
    const ang = Math.sin(ph) * 0.088;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const px0 = 34;
    const py0 = 13;

    function rot(lx, ly) {
      return [px0 + lx * ca - ly * sa, py0 + lx * sa + ly * ca];
    }

    base.fill(0);
    layer.fill(0);

    // 1. 銀色の回転フック（上部：揺れ支点は上端丸カーブ）
    for (let i = 0; i <= 36; i++) {
      const a = Math.PI * 1.08 + (i / 36) * Math.PI * 1.42;
      const hx = Math.cos(a) * 5.0;
      const hy = 3.5 + Math.sin(a) * 5.0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.2) {
            const [wx, wy] = rot(hx + dx * 0.6, hy + dy * 0.6);
            px(layer, wx, wy, dy < 0 || dx < 0 ? C.SL[4] : C.SL[1]);
          }
        }
      }
    }
    // フックの首（直線シャフト）
    for (let ly = 8; ly <= 17; ly++) {
      for (let lx = -1; lx <= 1; lx++) {
        const [wx, wy] = rot(lx, ly);
        px(layer, wx, wy, lx < 0 ? C.SL[4] : lx === 0 ? C.SL[2] : C.SL[0]);
      }
    }
    // 先端の丸い玉キャップ
    const [tipX, tipY] = rot(-4.8, 4.6);
    px(layer, tipX, tipY, C.SL[4]);
    px(layer, tipX + 1, tipY, C.SL[2]);
    // 回転ナット座金
    for (let lx = -2.5; lx <= 2.5; lx += 0.8) {
      for (let ly = 15; ly <= 18; ly += 0.8) {
        const [wx, wy] = rot(lx, ly);
        px(layer, wx, wy, ly < 16.5 ? C.SL[3] : C.SL[0]);
      }
    }
    flushLayer(C.K);

    // 2. 下のパンツバー（左右の肩先を繋ぐ丸棒）
    for (let lx = -20; lx <= 20; lx += 0.6) {
      for (let ly = 35; ly <= 39; ly += 0.6) {
        const [wx, wy] = rot(lx, ly);
        const ny = (ly - 37) / 2.0;
        const g = woodGrain(lx, ly);
        let l = 0.56 - ny * 0.38 - (lx / 30) * 0.12 + (g > 0.7 ? -0.14 : g < -0.7 ? 0.10 : 0);
        const idx = Math.max(0, Math.min(5, Math.floor(l * 5.6)));
        px(layer, wx, wy, C.WD[idx]);
      }
    }
    flushLayer(C.K);

    // 3. 木製ハンガーの優雅なカーブ肩バー（厚みと木目・肩の切り欠きくぼみ付き）
    for (let lx = -23.5; lx <= 23.5; lx += 0.55) {
      const ax = Math.abs(lx) / 23.5;
      // 中央がふっくら丸く持ち上がり、左右になだらかに降りる肩曲線
      const centerY = 18.5 + Math.pow(ax, 1.35) * 18.5;
      // 中央と肩先がやや太い高級木製ハンガーの厚み
      let halfH = 4.4 - Math.sin(ax * Math.PI) * 1.3;
      if (ax > 0.84) halfH += (ax - 0.84) * 5.5; // 先端丸み
      // ストラップを掛けるための可愛らしい切り欠きくぼみ
      const isNotch = Math.abs(Math.abs(lx) - 16.8) < 1.3;
      for (let dy = -halfH; dy <= halfH; dy += 0.55) {
        if (isNotch && dy < -halfH + 2.2) continue;
        // 肩端を丸くカット
        if (Math.abs(lx) > 21.2) {
          const ex = (Math.abs(lx) - 21.2) / 2.3;
          const ey = dy / halfH;
          if (ex * ex + ey * ey > 1.05) continue;
        }
        const ly = centerY + dy;
        const ny = dy / halfH;
        const g = woodGrain(lx, dy + centerY * 0.3);
        let l = 0.58 - ny * 0.42 - (lx / 32) * 0.14 + (g > 0.72 ? -0.15 : g < -0.7 ? 0.10 : 0);
        // 上辺のツヤハイライトライン
        if (ny < -0.62) l += 0.22;
        if (ny > 0.65) l -= 0.18;
        const idx = Math.max(0, Math.min(5, Math.floor(l * 5.8)));
        const [wx, wy] = rot(lx, ly);
        px(layer, wx, wy, C.WD[idx]);
      }
    }
    flushLayer(C.K);

    // 木目の艶ハイライトに走る小さなきらめき
    const tw = f % 18;
    if (tw >= 4 && tw <= 9) {
      const r = tw <= 6 ? tw - 4 : 9 - tw;
      const [gx, gy] = rot(f < 18 ? -10 : 0, f < 18 ? 22 : 16);
      px(base, gx, gy, C.SL[4]);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.GL : C.SL[4];
        px(base, gx - k, gy, col);
        px(base, gx + k, gy, col);
        px(base, gx, gy - k, col);
        px(base, gx, gy + k, col);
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
return daily_clothes_hanger_16bit;
},
function(){
const daily_laundry_basket_16bit = (() => {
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
    K: hex("#251a2e"),
    WH: [hex("#7a86a3"), hex("#adb8d1"), hex("#dce3f2"), hex("#f2f6fc"), hex("#ffffff")],
    HOLE: hex("#3b4059"),
    PK: [hex("#9e2c50"), hex("#de5880"), hex("#ff96b2"), hex("#ffd1dd")],
    YL: [hex("#a66e14"), hex("#e3a826"), hex("#ffd84d"), hex("#fff2a8")],
    MT: [hex("#1f785c"), hex("#38b588"), hex("#72e0b4"), hex("#c2f7e2")],
    BL: [hex("#2459a3"), hex("#478ee0"), hex("#87c4ff"), hex("#d4edff")],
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

  function drawClothMound(cx, cy, rx, ry, rot, ramp, dy) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const dx = x - cx, dy0 = y - cy;
        const lx = (dx * ca + dy0 * sa) / rx;
        const ly = (-dx * sa + dy0 * ca) / ry;
        const d = Math.pow(Math.abs(lx), 2.3) + Math.pow(Math.abs(ly), 2.3);
        if (d > 1) continue;
        const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, d) * 0.85));
        let l = 0.25 - lx * 0.28 - ly * 0.42 + dome * 0.50;
        // 柔らかい折り目の筋
        if (Math.abs(ly - 0.15) < 0.12 && Math.abs(lx) < 0.72) l -= 0.18;
        if (((x + y) & 3) === 0) l += 0.03;
        const idx = Math.max(0, Math.min(3, Math.floor(l * 4.2)));
        px(layer, x, y + dy, ramp[idx]);
      }
    }
    flushLayer(C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const b1 = Math.sin(ph);
    const b2 = Math.sin(ph - 0.7);
    const basketDy = Math.round(b1 * 0.7);
    const clothDy = Math.round(b1 * 0.5 + b2 * 0.9);
    const sx = 1 + b1 * 0.025;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 55; y <= 60; y++) {
      for (let x = 13; x <= 55; x++) {
        const u = (x - 34) / (21 * sx);
        const v = (y - 57.5) / 2.4;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 1. バスケットの上からこんもり覗くカラフルな畳み洗濯物
    drawClothMound(26, 20, 10.5, 6.5, -0.18, C.BL, clothDy);
    drawClothMound(43, 21, 9.5, 6.0, 0.16, C.YL, clothDy);
    drawClothMound(34, 15, 9.0, 5.8, -0.05, C.PK, clothDy - Math.round(b2 * 0.3));
    drawClothMound(22, 26, 9.8, 5.8, -0.06, C.PK, clothDy);
    drawClothMound(43, 26, 10.0, 5.8, 0.08, C.MT, clothDy);
    drawClothMound(33, 23, 10.2, 6.0, 0.02, C.YL, clothDy);

    // 2. 白いランドリーバスケット本体（上が広く下がすぼまった遠近台形）
    for (let y = 29; y <= 58; y++) {
      const t = (y - 29) / 29;
      const hw = (23.5 - Math.pow(t, 0.95) * 6.8) * sx;
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const nx = (x - 34) / hw;
        if (y === 58 && Math.abs(nx) > 0.9) continue;

        // 下端と上端のリムバンド（穴のない丈夫な白枠）
        if (y >= 54 || y <= 32) {
          let l = 0.68 - nx * 0.30 - (y >= 54 ? 0.22 : 0);
          if (y === 30) l += 0.15;
          if (y === 32) l -= 0.16;
          const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
          px(layer, x, y + basketDy, C.WH[idx]);
          continue;
        }

        // 網目メッシュ穴（横長カプセル穴から中の色とりどり布がチラ見え）
        const row = y - 33;
        const cellH = 5;
        const cellW = 6;
        const ry = row % cellH;
        const stagger = (Math.floor(row / cellH) & 1) * 3;
        const rx = ((x - Math.floor(34 - hw) + stagger) % cellW + cellW) % cellW;
        const isBorderFrame = Math.abs(nx) > 0.88;
        const isHole = !isBorderFrame && ry >= 1 && ry <= 3 && rx >= 1 && rx <= 3;

        if (isHole) {
          // 穴の奥から中のカラフルな衣類が透けて見える
          let peek;
          if (nx < -0.28) peek = y < 44 ? C.PK[1] : C.BL[0];
          else if (nx < 0.28) peek = y < 43 ? C.YL[1] : C.PK[0];
          else peek = y < 44 ? C.MT[1] : C.YL[0];
          px(layer, x, y + basketDy, ry === 1 ? C.HOLE : peek);
        } else {
          let l = 0.64 - nx * 0.34 - t * 0.16;
          if (ry === 0) l += 0.12;
          if (ry === 4) l -= 0.10;
          const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
          px(layer, x, y + basketDy, C.WH[idx]);
        }
      }
    }
    flushLayer(C.K);

    // 左右上端の丸い持ち手耳＋穴
    for (const side of [-1, 1]) {
      const hx = 34 + side * Math.round(23.5 * sx);
      for (let y = 26; y <= 33; y++) {
        for (let dx = -2; dx <= 2; dx++) {
          const x = hx + dx;
          if (y === 26 && Math.abs(dx) > 1) continue;
          if (y >= 28 && y <= 30 && Math.abs(dx) === 0 && side * dx >= 0) continue;
          px(layer, x, y + basketDy, y <= 27 ? C.WH[4] : side > 0 ? C.WH[1] : C.WH[3]);
        }
      }
    }
    flushLayer(C.K);

    // 柔らかな光のきらめき星（交互に2箇所）
    const tw = f % 18;
    if (tw >= 2 && tw <= 7) {
      const r = tw <= 4 ? tw - 2 : 7 - tw;
      const gx = f < 18 ? 16 : 51;
      const gy = f < 18 ? 14 : 15;
      px(base, gx, gy, C.WH[4]);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? (f < 18 ? C.BL[3] : C.YL[3]) : C.WH[4];
        px(base, gx - k, gy, col);
        px(base, gx + k, gy, col);
        px(base, gx, gy - k, col);
        px(base, gx, gy + k, col);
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
return daily_laundry_basket_16bit;
},
function(){
const daily_broom_dustpan_16bit = (() => {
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
    K: hex("#241729"),
    BL: [hex("#1a3e7d"), hex("#285fa8"), hex("#3c84db"), hex("#6eb2f8"), hex("#b5dcff")],
    RB: [hex("#252336"), hex("#47445e")],
    WD: [hex("#592d17"), hex("#874822"), hex("#b86e30"), hex("#de984c"), hex("#f5c782")],
    RD: [hex("#8f1e2e"), hex("#e03e4b"), hex("#ff8e88")],
    SL: [hex("#4d566b"), hex("#8592ad"), hex("#c7d1e6"), hex("#ffffff")],
    BR: [hex("#6e4314"), hex("#9c631c"), hex("#c98a28"), hex("#edb842"), hex("#ffdf78")],
    SP: [hex("#c4f0ff"), hex("#ffffff"), hex("#fff0a8")],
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

  function seg(buf, x0, y0, x1, y1, r, fn) {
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
    const sweep = Math.sin(ph) * 0.14;
    const sweepFast = Math.sin(ph * 2) * 0.08;
    const ang = -0.22 + sweep + sweepFast * 0.5;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 55; y <= 60; y++) {
      for (let x = 11; x <= 57; x++) {
        const u = (x - 34) / 23;
        const v = (y - 57.5) / 2.4;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 1. 右側に置く青いプラスチックちりとり（立体パン＋背壁＋ハンドル）
    // ハンドル（右斜め上に伸びるグリップ）
    seg(layer, 45, 36, 52, 16, 2.3, (dx, dy) => (dx < -0.5 ? C.BL[4] : dx > 0.7 ? C.BL[0] : C.BL[2]));
    // ハンドルの引っ掛け穴
    px(layer, 51, 17, C.K);
    px(layer, 51, 18, C.K);
    flushLayer(C.K);

    // ちりとりの受け皿（遠近台形の立体側壁）
    for (let y = 34; y <= 55; y++) {
      const t = (y - 34) / 21;
      const xL = Math.round(33 - t * 6);
      const xR = Math.round(54 + t * 5);
      for (let x = xL; x <= xR; x++) {
        const nx = (x - (xL + xR) / 2) / ((xR - xL) / 2);
        // 奥の背壁
        if (y <= 41) {
          if (nx < -0.82 && y < 37) continue;
          let idx = nx < -0.3 ? 3 : nx < 0.4 ? 2 : 1;
          if (y === 34) idx = 4;
          px(layer, x, y, C.BL[idx]);
        } else if (y <= 52) {
          // 受け皿内部（底は暗め、左右の壁縁は明るい）
          if (x <= xL + 2 || x >= xR - 2) {
            px(layer, x, y, x <= xL + 2 ? C.BL[3] : C.BL[0]);
          } else {
            const idx = t > 0.78 ? 1 : (nx < -0.2 ? 2 : 0);
            px(layer, x, y, C.BL[idx]);
          }
        } else {
          // 手前先端のグレーゴムリップ
          px(layer, x, y, y === 53 ? C.RB[1] : C.RB[0]);
        }
      }
    }
    flushLayer(C.K);

    // 2. 左〜中央でサッサッと軽く掃く温かな木柄ほうき
    const pivX = 25;
    const pivY = 12;
    function rot(lx, ly) {
      return [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    }

    // 木の柄（先端丸キャップ＋赤い吊り紐ループ）
    const [lp0, lp1] = rot(-1, -4);
    for (let i = 0; i <= 14; i++) {
      const a = i / 14 * Math.PI * 2;
      px(layer, lp0 + Math.cos(a) * 2.1, lp1 + Math.sin(a) * 2.1, a < Math.PI ? C.RD[1] : C.RD[2]);
    }
    flushLayer(C.K);

    const [h0x, h0y] = rot(0, -1);
    const [h1x, h1y] = rot(0, 29);
    seg(layer, h0x, h0y, h1x, h1y, 2.0, (dx) => (dx < -0.4 ? C.WD[4] : dx < 0.6 ? C.WD[2] : C.WD[0]));
    // 金属口金（金色の結び帯）
    const [c0x, c0y] = rot(-4, 29);
    const [c1x, c1y] = rot(4, 29);
    seg(layer, c0x, c0y, c1x, c1y, 2.2, (dx, dy) => (dy < -0.5 ? C.SL[3] : dy > 0.6 ? C.SL[0] : C.SL[2]));
    flushLayer(C.K);

    // 扇状に広がる黄金のわら穂先（掃く動きに合わせて下端がほんのりしなる！）
    const flex = (sweep + sweepFast * 0.5) * -14;
    for (let ly = 29; ly <= 47; ly += 0.6) {
      const t = (ly - 29) / 18;
      const hw = 3.8 + Math.pow(t, 0.85) * 9.5;
      const bend = t * t * flex;
      for (let lx = -hw; lx <= hw; lx += 0.6) {
        const nx = lx / hw;
        // 下端の自然な毛先ギザギザ
        const jag = Math.sin(lx * 2.1 + 0.5) * 1.1;
        if (t > 0.88 && ly > 45.8 + jag) continue;
        // 筋状のわら繊維テクスチャ
        const straw = Math.sin(nx * 14.0);
        let l = 0.56 - nx * 0.22 - t * 0.14 + (straw > 0.55 ? 0.18 : straw < -0.55 ? -0.18 : 0);
        // 穂先を束ねる赤い縫い糸ライン（2本）
        if (Math.abs(ly - 35) < 0.7 || Math.abs(ly - 39) < 0.7) {
          const [wx, wy] = rot(lx + bend, ly);
          px(layer, wx, wy, Math.abs(nx) < 0.7 ? C.RD[1] : C.RD[0]);
          continue;
        }
        const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
        const [wx, wy] = rot(lx + bend, ly);
        px(layer, wx, wy, C.BR[idx]);
      }
    }
    flushLayer(C.K);

    // 穂先の掃き動作に合わせた小さな清潔きらめき星（ちりとり側へフワッ）
    const p1 = f % 18;
    if (p1 < 12) {
      const pt = p1 / 12;
      const gx = 28 + pt * 12;
      const gy = 54 - Math.sin(pt * Math.PI) * 6;
      px(base, gx, gy, C.SP[1]);
      if (p1 % 4 < 2) {
        px(base, gx - 1, gy, C.SP[0]);
        px(base, gx + 1, gy, C.SP[0]);
        px(base, gx, gy - 1, C.SP[2]);
        px(base, gx, gy + 1, C.SP[2]);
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
return daily_broom_dustpan_16bit;
},
function(){
const daily_sponge_yellow_16bit = (() => {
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
    K: hex("#261a24"),
    YL: [hex("#9e6212"), hex("#cc8d1c"), hex("#f2be2e"), hex("#ffdf5c"), hex("#fff49c")],
    YP: hex("#80490c"),
    GR: [hex("#195932"), hex("#288246"), hex("#40ab5b"), hex("#6fd175"), hex("#b5f0a8")],
    FM: [hex("#a0c4e8"), hex("#d0e8fc"), hex("#eef8ff"), hex("#ffffff")],
    FME: hex("#637fa8"),
    BB: [hex("#5ec4fa"), hex("#bff0ff"), hex("#ffffff")],
    SH: hex("#1d1424")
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

  function foam(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > r * r) continue;
        const l = 0.56 - (dx / r) * 0.25 - (dy / r) * 0.45;
        const idx = Math.max(0, Math.min(3, Math.floor(l * 4)));
        px(layer, x, y, C.FM[idx]);
      }
    }
  }

  // スポンジらしい気泡の小さな凹み穴
  function hashPore(x, y) {
    const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return h - Math.floor(h);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const sq = Math.sin(ph);
    // ぷにゅっと弾むsquash & stretch
    const sx = 1 + sq * 0.055;
    const sy = 1 - sq * 0.075;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 52; y <= 57; y++) {
      for (let x = 9; x <= 59; x++) {
        const u = (x - 34) / (25 * sx);
        const v = (y - 54.5) / 2.6;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // 立体的な斜め二層スポンジ（底辺基準で伸縮）
    const baseY = 53;
    function mapPt(lx, ly) {
      return [34 + lx * sx, baseY + (ly - baseY) * sy];
    }

    // 上面の遠近四角形4隅（ローカル座標）
    // A(左奥), B(右奥), C(右手前), D(左手前)
    const cx = 34;
    for (let ly = 21; ly <= 53; ly += 0.65) {
      for (let lx = -25; lx <= 25; lx += 0.65) {
        // アイソメ風の丸みのある立体投影判定
        const u = lx / 24.0;
        // 前の下端が丸く少し膨らむ
        const frontLeftX = -22, frontLeftY = 39;
        const frontRightX = 4, frontRightY = 51;
        const backLeftX = -4, backLeftY = 23;
        const backRightX = 22, backRightY = 33;

        // 上面・左側面・右側面の判定（逆投影ベースでシンプルかつ綺麗）
        const inLeftFace = (lx >= -23 && lx <= 4) && (ly >= 35 + (lx + 23) * 0.44 && ly <= 53 + (lx - 4) * 0.38);
        const inRightFace = (lx >= 4 && lx <= 23) && (ly >= 47 - (lx - 4) * 0.46 && ly <= 53 - (lx - 4) * 0.42);
        void u; void frontLeftX; void frontLeftY; void frontRightX; void frontRightY; void backLeftX; void backLeftY; void backRightX; void backRightY;

        // 簡潔かつ滑らかな平行六面体 SDF（上面＋左前側面＋右前側面）
        const topDx = lx - 0;
        const topDy = (ly - 30) * 1.95;
        const rA = (topDx * 0.72 + topDy * 0.68) / 18.0;
        const rB = (-topDx * 0.72 + topDy * 0.68) / 17.5;
        const onTop = Math.pow(Math.abs(rA), 3.4) + Math.pow(Math.abs(rB), 3.4) <= 1.0;

        // 下に押し出した厚み層（0..16）
        let foundLayer = -1;
        if (onTop) {
          foundLayer = 0;
        } else {
          for (let h = 1; h <= 16; h += 1) {
            const tdy = (ly - (30 + h)) * 1.95;
            const a = (topDx * 0.72 + tdy * 0.68) / 18.0;
            const b = (-topDx * 0.72 + tdy * 0.68) / 17.5;
            if (Math.pow(Math.abs(a), 3.4) + Math.pow(Math.abs(b), 3.4) <= 1.0) {
              foundLayer = h;
              break;
            }
          }
        }
        if (foundLayer < 0) continue;

        const [wx, wy] = mapPt(lx, ly);
        const pxX = Math.round(wx), pxY = Math.round(wy);
        if (foundLayer === 0) {
          // 上面：鮮やかな緑の不織布（細かい繊維テクスチャ）
          const fiber = hashPore(Math.round(lx), Math.round(ly));
          let l = 0.64 - (lx / 24) * 0.22 - ((ly - 30) / 12) * 0.16;
          if (fiber > 0.78) l += 0.14;
          else if (fiber < 0.2) l -= 0.18;
          const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
          px(layer, pxX, pxY, C.GR[idx]);
        } else if (foundLayer <= 4) {
          // 緑層の側面エッジ（濃い緑と左ハイライト）
          const isLeftSide = lx < 0;
          let idx = isLeftSide ? 3 : 1;
          if (foundLayer === 4) idx = Math.max(0, idx - 1);
          px(layer, pxX, pxY, C.GR[idx]);
        } else {
          // 下の厚い黄色ウレタンスポンジ層（大小の気泡穴ドット！）
          const isLeftSide = lx < 0;
          const pore = hashPore(Math.round(lx * 0.7), Math.round(ly * 0.7));
          if (pore > 0.86) {
            px(layer, pxX, pxY, C.YP);
          } else {
            let l = isLeftSide ? 0.68 : 0.36;
            l -= (foundLayer - 5) / 15 * 0.28;
            if (pore < 0.12) l += 0.12;
            const idx = Math.max(0, Math.min(4, Math.floor(l * 5)));
            px(layer, pxX, pxY, C.YL[idx]);
          }
        }
      }
    }
    flushLayer(C.K);

    // 上面に乗った白いもこもこ洗剤の泡（ぷにゅっと揺れる！）
    const fmDy = Math.round(-sq * 1.4);
    foam(29, 25 + fmDy, 5.8);
    foam(37, 23 + fmDy, 5.2);
    foam(43, 27 + fmDy, 4.4);
    foam(22, 29 + fmDy, 4.2);
    foam(34, 29 + fmDy, 5.0);
    foam(39, 32 + fmDy, 3.6);
    foam(18, 33 + fmDy, 2.8);
    // 左側面に垂れた小さな泡粒
    foam(15, 38 + Math.round(-sq * 0.8), 2.4);
    flushLayer(C.FME);

    // ふわりと浮かび上がって弾けるミニシャボン玉（2個）
    const bubbles = [
      { bx: 21, sy: 22, r: 3.1, off: 0 },
      { bx: 45, sy: 20, r: 2.6, off: 18 }
    ];
    for (const b of bubbles) {
      const t = ((f + b.off) % 36) / 36;
      const x = b.bx + Math.sin(t * Math.PI * 2) * 2.2;
      const y = b.sy - t * 14;
      if (t < 0.78) {
        for (let dy = -Math.ceil(b.r); dy <= Math.ceil(b.r); dy++) {
          for (let dx = -Math.ceil(b.r); dx <= Math.ceil(b.r); dx++) {
            const d = Math.hypot(dx, dy);
            if (Math.abs(d - b.r) < 0.65) {
              px(base, x + dx, y + dy, dx < 0 && dy < 0 ? C.BB[2] : C.BB[0]);
            }
          }
        }
        px(base, x - b.r * 0.4, y - b.r * 0.4, C.BB[2]);
      } else if (t < 0.92) {
        px(base, x - 3, y, C.BB[2]);
        px(base, x + 3, y, C.BB[1]);
        px(base, x, y - 3, C.BB[2]);
        px(base, x, y + 3, C.BB[1]);
      }
    }

    // 泡がキラリと光るアクセント
    if (f % 18 >= 4 && f % 18 <= 8) {
      const gx = f < 18 ? 35 : 27;
      const gy = f < 18 ? 19 + fmDy : 23 + fmDy;
      px(base, gx, gy, C.BB[2]);
      px(base, gx - 1, gy, C.BB[1]);
      px(base, gx + 1, gy, C.BB[1]);
      px(base, gx, gy - 1, C.BB[1]);
      px(base, gx, gy + 1, C.BB[1]);
    }
    void cx;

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
return daily_sponge_yellow_16bit;
},
function(){
const daily_mug_cup_red_16bit = (() => {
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
    K: hex("#2b1420"),
    RD: [hex("#590e20"), hex("#8c172b"), hex("#c22835"), hex("#e64545"), hex("#ff7f75"), hex("#ffc9bf")],
    WH: [hex("#a3999a"), hex("#d6cccc"), hex("#f5efeb"), hex("#ffffff")],
    CF: [hex("#381c10"), hex("#5e321a"), hex("#874d28"), hex("#b57342")],
    ST: [hex("#9da8c4"), hex("#dbe8f8"), hex("#ffffff")],
    STE: hex("#7684a6"),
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
    const ox = 31;

    base.fill(0);
    layer.fill(0);

    // 接地影
    for (let y = 55; y <= 61; y++) {
      for (let x = 14; x <= 51; x++) {
        const u = (x - (ox + 1)) / 18;
        const v = (y - 58) / 2.5;
        if (u * u + v * v <= 1) base[y * S + x] = C.SH;
      }
    }

    // ゆらゆら立ち昇る白い湯気（滑らかなS字リボン2本＋小粒子）
    const streams = [
      { bx: ox - 5, h: 17, seed: 0 },
      { bx: ox + 4, h: 19, seed: 1.9 },
      { bx: ox - 1, h: 14, seed: 3.7 }
    ];
    for (const s of streams) {
      for (let k = 0; k < s.h; k++) {
        const wave = ((k - Math.floor(f / 2) + Math.round(s.seed * 4) + 36) % 12);
        if (wave >= 8) continue;
        const t = k / s.h;
        const sx = s.bx + Math.sin(t * 4.5 - ph + s.seed) * (1.8 + t * 1.4);
        const sy = 25 - k;
        px(layer, sx, sy, t > 0.65 ? C.ST[1] : C.ST[2]);
        if (k < s.h - 4) px(layer, sx + 1, sy, C.ST[1]);
      }
    }
    flushLayer(C.STE);

    // 右側の丸みのある大きな耳型ハンドル（つやつや陶器）
    for (let y = 30; y <= 50; y++) {
      const t = (y - 30) / 20;
      const arc = Math.sin(t * Math.PI);
      const xIn = ox + 13.5 - t * 1.2;
      const xOut = xIn + 4.2 + arc * 7.2;
      for (let x = Math.floor(xIn); x <= Math.ceil(xOut); x++) {
        if (y >= 34 && y <= 46 && x < xOut - 3.6 && x > xIn + 1.0) continue;
        let idx = 2;
        if (y < 34) idx = 4;
        else if (y < 37 && x > xOut - 4.5) idx = 5;
        else if (x > xOut - 2.0) idx = 0;
        else if (y > 46) idx = 1;
        px(layer, x, y, C.RD[idx]);
      }
    }
    flushLayer(C.K);

    // マグカップ本体（ぷっくり丸みのある真っ赤な陶器ボディ）
    for (let y = 26; y <= 58; y++) {
      const t = (y - 26) / 32;
      // 上が少し広くお腹が丸く膨らんで底にかけて優しくすぼまる
      const hw = 16.5 + Math.sin(t * Math.PI) * 1.8 - Math.pow(t, 1.8) * 3.8;
      for (let x = Math.floor(ox - hw); x <= Math.ceil(ox + hw); x++) {
        const nx = (x - ox) / hw;
        if (y === 58 && Math.abs(nx) > 0.85) continue;
        // 素焼きの白い高台ベースが少し覗く
        if (y >= 56) {
          px(layer, x, y, nx < -0.2 ? C.WH[2] : nx < 0.4 ? C.WH[1] : C.WH[0]);
          continue;
        }
        let l = 0.56 - nx * 0.46 - t * 0.24;
        // 下部の丸い照り返し
        if (y >= 52 && nx < 0.2) l += 0.08;
        const idx = Math.max(0, Math.min(5, Math.floor(l * 5.8)));
        px(layer, x, y, C.RD[idx]);
      }
    }
    // つやつや陶器の真っ白な縦カーブ光沢反射（少しだけキラッと動く）
    const sheenMove = Math.round(Math.sin(ph) * 0.6);
    for (let y = 32; y <= 51; y++) {
      const t = (y - 32) / 19;
      const hx = ox - 11.2 + t * 1.6 + sheenMove;
      px(layer, hx, y, C.WH[3]);
      if (y >= 34 && y <= 46) px(layer, hx + 1, y, y < 40 ? C.WH[3] : C.RD[5]);
    }
    px(layer, ox - 12 + sheenMove, 33, C.RD[5]);
    flushLayer(C.K);

    // 上部口縁の丸い楕円（白い陶器内側リム＋温かなコーヒー/ココア）
    for (let y = 21; y <= 31; y++) {
      for (let x = ox - 17; x <= ox + 17; x++) {
        const u = (x - ox) / 16.5;
        const v = (y - 26) / 4.8;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (d > 0.72) {
          px(layer, x, y, v < 0 ? C.WH[3] : C.WH[1]);
        } else {
          // 温かな飲み物面（中心がほわっと明るい反射）
          const ripple = Math.sin(u * 4.5 + ph * 2.0) * 0.12;
          const cl = 0.56 - v * 0.4 + ripple;
          const idx = Math.max(0, Math.min(3, Math.floor(cl * 3.8)));
          px(layer, x, y, C.CF[idx]);
        }
      }
    }
    // 飲み物表面のツヤハイライト
    px(layer, ox - 5, 25, C.WH[2]);
    px(layer, ox - 4, 25, C.CF[3]);
    px(layer, ox - 3, 25, C.CF[3]);
    flushLayer(C.K);

    // 陶器面の小さなきらめき星
    const tw = f % 18;
    if (tw >= 3 && tw <= 8) {
      const r = tw <= 5 ? tw - 3 : 8 - tw;
      const gx = f < 18 ? ox - 10 : ox + 6;
      const gy = f < 18 ? 37 : 29;
      px(base, gx, gy, C.WH[3]);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.RD[5] : C.WH[3];
        px(base, gx - k, gy, col);
        px(base, gx + k, gy, col);
        px(base, gx, gy - k, col);
        px(base, gx, gy + k, col);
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
return daily_mug_cup_red_16bit;
},
function(){
const daily_wall_clock_round_16bit = (() => {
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
    K: hex("#211420"),
    WD: [hex("#381b12"), hex("#592c1b"), hex("#7c4024"), hex("#a15932"), hex("#c77844"), hex("#e39b62")],
    GD: [hex("#825418"), hex("#c99028"), hex("#f5ce5b"), hex("#fff2a8")],
    FC: [hex("#cad1e0"), hex("#e6eaf2"), hex("#f5f7fc"), hex("#ffffff")],
    HD: [hex("#1c1624"), hex("#3c334a")],
    SD: hex("#a8b2c7"),
    RD: [hex("#a31b2c"), hex("#e83842"), hex("#ff8885")],
    GL: hex("#ffffff")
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

  function line(buf, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      if (r <= 0.6) {
        px(buf, cx, cy, c);
      } else {
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) px(buf, cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const cx = 34;
    const cy = 34;
    const R = 25.5;

    base.fill(0);
    layer.fill(0);

    // 1. 壁掛け時計の濃い木枠フレーム（わずかな立体厚み＋木目）
    // 下右への立体ドロップ陰影
    for (let y = Math.floor(cy - R + 1); y <= Math.ceil(cy + R + 3); y++) {
      for (let x = Math.floor(cx - R + 1); x <= Math.ceil(cx + R + 3); x++) {
        const d = Math.hypot(x - (cx + 1.5), y - (cy + 2.5));
        if (d <= R && d >= R - 6) base[y * S + x] = C.K;
      }
    }

    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d >= R - 6.0) {
          // 濃い木枠（左上から光が当たる丸ベゼル＋木目の年輪模様）
          const nx = dx / R;
          const ny = dy / R;
          const ang = Math.atan2(dy, dx);
          const grain = Math.sin(d * 1.45 + Math.sin(ang * 3.0) * 1.4) + Math.sin(ang * 5.0) * 0.4;
          let l = 0.50 - nx * 0.36 - ny * 0.40 + (grain > 0.7 ? -0.16 : grain < -0.7 ? 0.12 : 0);
          if (d > R - 1.4) l -= 0.16;
          if (d < R - 4.4 && d >= R - 5.2) l -= 0.22; // 内側リム落ち影
          const idx = Math.max(0, Math.min(5, Math.floor(l * 5.8)));
          px(layer, x, y, C.WD[idx]);
        } else if (d >= R - 7.3) {
          // 細い真鍮ゴールドアクセントリング
          const nx = dx / R;
          const ny = dy / R;
          const gl = 0.55 - nx * 0.42 - ny * 0.42;
          const idx = Math.max(0, Math.min(3, Math.floor(gl * 3.8)));
          px(layer, x, y, C.GD[idx]);
        } else {
          // 清潔感のある白い文字盤（上部と右側にわずかなガラス内影）
          const rt = d / (R - 7.3);
          const shade = (dy < -10 && rt > 0.72) ? C.FC[0] : (dy < -7 && rt > 0.78) ? C.FC[1] : (dx < -10 && rt > 0.76) ? C.FC[1] : (rt > 0.90 ? C.FC[1] : C.FC[3]);
          px(layer, x, y, shade);
        }
      }
    }
    flushLayer(C.K);

    // 2. 文字なしのアナログ目盛り（12個の刻み：12/3/6/9時は太バー、その他はシャープな細バー）
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const major = (i % 3 === 0);
      const r0 = major ? 12.2 : 14.2;
      const r1 = 16.4;
      const x0 = cx + Math.cos(a) * r0;
      const y0 = cy + Math.sin(a) * r0;
      const x1 = cx + Math.cos(a) * r1;
      const y1 = cy + Math.sin(a) * r1;
      line(base, x0, y0, x1, y1, major ? 1.0 : 0.4, major ? C.HD[0] : C.WD[1]);
      if (major && i === 0) px(base, cx, cy - 14, C.GD[2]); // 12時上の小さな金accent
    }

    // 3. 針の落ち影（文字盤に立体感）
    const hAng = -Math.PI * 0.84; // 10時すぎ
    const mAng = -Math.PI * 0.17; // 2時ごろ
    line(base, cx + 1, cy + 1, cx + 1 + Math.cos(hAng) * 9.5, cy + 1 + Math.sin(hAng) * 9.5, 1.0, C.SD);
    line(base, cx + 1, cy + 1, cx + 1 + Math.cos(mAng) * 13.5, cy + 1 + Math.sin(mAng) * 13.5, 0.8, C.SD);

    // 4. 黒い短針と長針
    line(base, cx, cy, cx + Math.cos(hAng) * 9.5, cy + Math.sin(hAng) * 9.5, 1.05, C.HD[0]);
    line(base, cx, cy, cx + Math.cos(mAng) * 13.5, cy + Math.sin(mAng) * 13.5, 0.8, C.HD[0]);

    // 5. カチコチとリズミカルに進む赤い秒針（12ステップ＋オーバーシュートの小弾み！）
    const stepLen = 3;
    const step = Math.floor(f / stepLen); // 0..11
    const sub = f % stepLen; // 0=進んだ瞬間 overshoot, 1=戻り, 2=静止
    const tickBounce = sub === 0 ? 0.08 : sub === 1 ? -0.02 : 0;
    const sAng = ((step / 12) * Math.PI * 2 - Math.PI / 2) + tickBounce;
    // 秒針の落ち影
    line(base, cx + 1, cy + 1, cx + 1 + Math.cos(sAng) * 14.8, cy + 1 + Math.sin(sAng) * 14.8, 0.4, C.FC[0]);
    // 尾のカウンターウェイト付き赤秒針
    line(base, cx - Math.cos(sAng) * 4.5, cy - Math.sin(sAng) * 4.5, cx + Math.cos(sAng) * 15.0, cy + Math.sin(sAng) * 15.0, 0.45, C.RD[1]);
    px(base, cx - Math.cos(sAng) * 4.2, cy - Math.sin(sAng) * 4.2, C.RD[0]);

    // 6. 中央の丸い真鍮＆黒キャップ留め金具
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        const d = i * i + j * j;
        if (d <= 5) px(base, cx + i, cy + j, d <= 1 ? (i < 0 && j < 0 ? C.GD[3] : C.GD[2]) : C.HD[0]);
      }
    }

    // 7. ガラスの左上ハイライト光沢がゆっくり斜めきらめき
    for (let k = 0; k < 10; k++) {
      const gx = 21 + k;
      const gy = 31 - k;
      if (Math.hypot(gx - cx, gy - cy) < 16 && ((k + Math.floor(f / 6)) % 3 !== 0)) {
        px(base, gx, gy, C.GL);
      }
    }
    // 12時付近の真鍮フレームにきらりと瞬く光
    const tw = f % 12;
    if (tw === 1 || tw === 2) {
      px(base, cx - 1, cy - 20, C.GL);
      px(base, cx, cy - 20, C.GD[3]);
      px(base, cx + 1, cy - 20, C.GL);
      px(base, cx, cy - 21, C.GL);
      px(base, cx, cy - 19, C.GL);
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
return daily_wall_clock_round_16bit;
}
]);
