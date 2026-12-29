window.pixelBatch("7311-16bit",[
function(){
const portable_leather_amp_16bit = (() => {
  // 革張りのレトロな小型箱型アンプ　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#1f1422",
    L0: "#2e1819", L1: "#522b23", L2: "#7d4332", L3: "#ad6446", L4: "#d69169",
    ST: "#e8c499",
    B0: "#543614", B1: "#8f6220", B2: "#cfa038", B3: "#f5d46c", B4: "#fff5bf",
    M0: "#362313", M1: "#63431e", M2: "#996d2f", M3: "#d4a448",
    C0: "#171421", C1: "#292638", C2: "#423e57", C3: "#6b6685",
    R0: "#7a1426", R1: "#e83b42", R2: "#ffb5a8",
    N0: "#47b8ff", N1: "#ffd84f", N2: "#fff6cc"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function leather(x, y, base) {
    // 細かなシボ革テクスチャ
    const n = ((x * 37 + y * 17) ^ (x * 13)) & 7;
    if (n === 0 && base > 0) return base - 1;
    if (n === 7 && base < 4) return base + 1;
    return base;
  }
  const LEA = [C.L0, C.L1, C.L2, C.L3, C.L4];
  const BRS = [C.B0, C.B1, C.B2, C.B3, C.B4];

  function drawScene(t) {
    // リズムよく2ビート（48コマ中 0と24付近でぷるん！）
    const bt = t % 24;
    const thump = bt < 6 ? Math.sin(bt / 6 * Math.PI) : 0;
    const bounce = bt < 5 ? -Math.round(Math.sin(bt / 5 * Math.PI) * 1.1) : 0;
    const sy = bounce;

    // 1. ゴム脚（底にしっかり接地）
    part(() => {
      rect(14, 57, 7, 3, (x, y) => y === 59 ? C.C0 : C.C1);
      rect(46, 57, 7, 3, (x, y) => y === 59 ? C.C0 : C.C1);
      px(15, 57, C.C2);
      px(47, 57, C.C2);
    }, C.K, 1);

    // 2. 上部の革ハンドルストラップ＋真鍮留め具
    part(() => {
      // アーチ革ストラップ
      rect(22, 13 + sy, 23, 4, (x, y) => y === 13 + sy ? C.L4 : y === 16 + sy ? C.L0 : C.L2);
      rect(19, 16 + sy, 4, 5, C.L1);
      rect(44, 16 + sy, 4, 5, C.L1);
      // 真鍮ブリッジ金具
      rect(18, 19 + sy, 6, 3, (x, y) => y === 19 + sy ? C.B3 : C.B1);
      rect(43, 19 + sy, 6, 3, (x, y) => y === 19 + sy ? C.B3 : C.B1);
      px(20, 20 + sy, C.B4);
      px(45, 20 + sy, C.B4);
    }, C.K, 1);

    // 3. 茶色い革張り箱型キャビネット（わずかに3/4奥行き）
    part(() => {
      // 天板（少し斜め上から見た奥行き面）
      rect(11, 20 + sy, 45, 7, (x, y) => {
        const edge = (x === 11 || x === 55 || y === 20 + sy);
        if (edge) return y === 20 + sy ? C.L4 : C.L1;
        return LEA[leather(x, y, y < 23 + sy ? 3 : 2)];
      });
      // 前面ボディ
      rect(9, 25 + sy, 49, 32, (x, y) => {
        if (x <= 11) return LEA[leather(x, y, 2)];
        if (x >= 55) return LEA[leather(x, y, 0)];
        if (y >= 54 + sy) return C.L0;
        return LEA[leather(x, y, y < 34 + sy ? 2 : 1)];
      });
      // 右端のわずかな丸み光沢
      seg(10, 26 + sy, 10, 54 + sy, C.L3);
      // 手縫いのステッチ点線（レトロ革感！）
      for (let x = 13; x <= 53; x += 3) {
        px(x, 26 + sy, C.ST);
        px(x, 55 + sy, C.L3);
      }
      // 四隅のアンティーク真鍮コーナープロテクター
      for (const [cx, cy, hx, hy] of [
        [9, 25 + sy, 1, 1], [54, 25 + sy, -1, 1],
        [9, 53 + sy, 1, -1], [54, 53 + sy, -1, -1]
      ]) {
        rect(cx, cy, 4, 4, (x, y) => (x - cx + y - cy < 3) ? BRS[hx > 0 ? 3 : 2] : C.B0);
        px(cx + (hx > 0 ? 1 : 2), cy + (hy > 0 ? 1 : 2), C.B4);
      }
    }, C.K, 1);

    // 4. 上部の真鍮コントロールパネル＆丸つまみ3個＆赤ランプ
    part(() => {
      rect(13, 28 + sy, 41, 8, (x, y) => {
        if (y === 28 + sy) return C.B4;
        if (y === 29 + sy) return C.B3;
        if (y === 35 + sy) return C.B0;
        return y < 32 + sy ? C.B2 : C.B1;
      });
      // 3つの真鍮ロータリーつまみ
      const knobAngles = [-0.6, 0.3, -0.1];
      for (let i = 0; i < 3; i++) {
        const kx = 20 + i * 10, ky = 32 + sy;
        oval(kx, ky, 3.0, 2.8, (x, y) => {
          const dx = x - kx, dy = y - ky;
          if (dx + dy < -1.2) return C.B4;
          if (dx + dy > 1.8) return C.B0;
          return C.C1;
        });
        // 目盛り白いティック
        px(kx + Math.round(Math.sin(knobAngles[i]) * 2), ky - Math.round(Math.cos(knobAngles[i]) * 2), C.B4);
      }
      // 入力ジャック
      oval(47, 32 + sy, 1.8, 1.8, C.B0);
      px(47, 32 + sy, C.C0);
      // 通電の赤い宝石LEDランプ
      const lit = thump > 0.3;
      oval(51, 32 + sy, 1.5, 1.5, lit ? C.R1 : C.R0);
      px(50.5, 31.5 + sy, lit ? C.N2 : C.R2);
    }, C.K, 1);

    // 5. 前面の金網スピーカーグリル＆奥でリズムよくぷるんと震えるコーン！
    const gx0 = 13, gy0 = 37 + sy, gw = 41, gh = 17;
    const cx = 33.5, cy = 45.5 + sy;
    const coneR = 7.4 + thump * 1.4;
    const dustR = 2.8 + thump * 0.7;

    part(() => {
      // 暗いスピーカーボックス内枠
      rect(gx0, gy0, gw, gh, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.sqrt(dx * dx + dy * dy);
        // 内奥で震える丸いスピーカーコーン
        let under;
        if (d < dustR) {
          under = dx + dy < -1 ? C.C3 : dx + dy > 1.2 ? C.C0 : C.C2;
        } else if (d < coneR) {
          const ring = Math.abs(d - coneR * 0.68) < 0.75;
          under = ring ? (thump > 0.4 ? C.C3 : C.C2) : (dx < 0 && dy < 0 ? C.C2 : C.C1);
        } else {
          under = C.C0;
        }
        // 前面を覆う金網（格子＋斜め織りハイライト）
        const mesh = ((x + y) % 3 === 0) || (((x - y) % 3 + 3) % 3 === 0);
        if (x === gx0 || x === gx0 + gw - 1 || y === gy0 || y === gy0 + gh - 1) return C.B1;
        if (mesh) {
          // コーンが膨らむ中央は金網が少し明るく光る
          if (d < coneR && thump > 0.3) return ((x + y) % 2 === 0) ? C.B3 : C.M3;
          return y < gy0 + 5 ? C.M3 : ((x + y) & 1) ? C.M2 : C.M1;
        }
        return under;
      });
      // 上縁・左縁の細い金枠ハイライト
      seg(gx0, gy0, gx0 + gw - 1, gy0, C.B3);
      seg(gx0, gy0, gx0, gy0 + gh - 1, C.B2);
      // バッジプレート（右下に小さく）
      rect(44, 50 + sy, 8, 2, C.B3);
      px(45, 51 + sy, C.B0);
      px(48, 51 + sy, C.B0);
      px(50, 51 + sy, C.B0);
    }, C.K, 1);

    // 6. コーンからリズムよく跳ねる音粒（♪やキラキラ粒！天板の上の余白を軽快に浮く）
    const p1 = (t % 24) / 24;
    if (p1 < 0.78) {
      const s = p1 / 0.78;
      const nx = Math.round(14 - s * 2 + Math.sin(s * Math.PI * 2) * 1.0);
      const ny = Math.round(17 - s * 8);
      if (ny >= 7 && nx >= 8) {
        part(() => {
          oval(nx, ny + 3, 1.8, 1.4, C.N1);
          seg(nx + 1, ny + 2, nx + 1, ny - 2, C.N1);
          seg(nx + 1, ny - 2, nx + 3, ny - 1, C.N2);
        }, C.K, 1);
      }
    }
    const p2 = ((t + 12) % 24) / 24;
    if (p2 < 0.75) {
      const s = p2 / 0.75;
      const mx = Math.round(52 + s * 2);
      const my = Math.round(18 - s * 9);
      if (my >= 7 && mx <= 57) {
        part(() => {
          oval(mx, my, 1.6, 1.6, s < 0.4 ? C.N0 : C.N2);
          px(mx, my - 0.5, C.N2);
        }, C.K, 1);
      }
    }
    // 音圧リングちらり（ビートの瞬間だけ前面左右）
    if (thump > 0.55) {
      seg(6, 42, 8, 40, C.B3);
      seg(6, 48, 8, 50, C.B3);
      seg(59, 42, 57, 40, C.B3);
      seg(59, 48, 57, 50, C.B3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_leather_amp_16bit;
},
function(){
const ink_swatch_brush_card_16bit = (() => {
  // インクの色見本を描く塗り札　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#201829",
    P0: "#9fa8bf", P1: "#c7cfe0", P2: "#e6ebf5", P3: "#f5f7fc", P4: "#ffffff",
    T0: "#092f42", T1: "#0e586b", T2: "#188f96", T3: "#45c9bc", T4: "#a6f2e6", T5: "#eafffc",
    G0: "#613910", G1: "#a66c16", G2: "#deaf33", G3: "#f7d963", G4: "#fff5c2",
    B0: "#5e4326", B1: "#a67b46", B2: "#deb878",
    L0: "#6e7891"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const TEAL = [C.T0, C.T1, C.T2, C.T3, C.T4, C.T5];
  const GOLD = [C.G0, C.G1, C.G2, C.G3, C.G4];

  function pick(ramp, l, x, y) {
    const b = ((y & 1) * 2 + ((x + y) & 1) - 1.5) * 0.08;
    const i = Math.floor((l + b) * (ramp.length - 1));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function drawScene(t) {
    // カードを少し傾けたローカル座標系（厚紙札の立体感！）
    const cx = 33, cy = 33, ang = -0.11;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const W = 20.0, H = 23.5;

    // 艶やかな光沢が斜めにきらりと移動する位置（0..48周期）
    const sheenPos = -34 + (t / 48) * 76;

    // 1. 白い厚紙カード（厚みエッジ＋コットン紙質＋ハトメ穴）
    part(() => {
      // 厚み側面（右下に少し見える厚紙の断面）
      for (let y = 4; y < N - 4; y++) {
        for (let x = 4; x < N - 4; x++) {
          const dx = x - cx - 2.1, dy = y - cy - 2.6;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          if (Math.abs(u) <= W && Math.abs(v) <= H) {
            if (Math.abs(u) > W - 2.2 && Math.abs(v) > H - 2.2 && Math.hypot(Math.abs(u) - (W - 2.2), Math.abs(v) - (H - 2.2)) > 2.2) continue;
            px(x, y, u > W - 4 ? C.P0 : C.P1);
          }
        }
      }
      // 表面の白い厚紙
      for (let y = 4; y < N - 4; y++) {
        for (let x = 4; x < N - 4; x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          if (Math.abs(u) > W || Math.abs(v) > H) continue;
          // 角丸
          if (Math.abs(u) > W - 2.4 && Math.abs(v) > H - 2.4 &&
              Math.hypot(Math.abs(u) - (W - 2.4), Math.abs(v) - (H - 2.4)) > 2.4) continue;

          // 上端の小さな吊り穴（真鍮ハトメ付き）
          const hd = Math.hypot(u, v + 18.8);
          if (hd < 1.65) continue;
          if (hd < 3.1) {
            px(x, y, u + v + 18.8 < -0.5 ? C.B2 : u + v + 18.8 > 1.2 ? C.B0 : C.B1);
            continue;
          }

          // 下端の見本罫線マーク（色見本札らしさ）
          if (v > 14.5 && v < 15.6 && u > -13 && u < 13) { px(x, y, C.L0); continue; }
          if (v > 17.6 && v < 18.6 && u > -13 && u < 4) { px(x, y, C.P0); continue; }
          if (v > 17.6 && v < 18.6 && u > 7 && u < 13) { px(x, y, C.T2); continue; }

          // ベース紙色＋ごく微細なコットン紙粒
          const grain = ((x * 29 + y * 13) & 15) === 0;
          let col = v > H - 2.2 || u > W - 2.2 ? C.P2 : v < -H + 2.0 ? C.P4 : grain ? C.P2 : C.P3;

          // --- 青緑と金の鮮やかなインク広がり（伸びやかな筆塗りスウォッチ！）---
          // 斜め左上から右下へ大きくはらう筆ストローク2層（青緑の帯＋金の帯）
          const dTeal = Math.hypot((u + 2.8) * 0.68, (v + 3.8 + u * 0.32) * 1.32)
                      + Math.sin(u * 0.35 + v * 0.25) * 1.3;
          const dTealTail = Math.hypot((u - 10.5) * 0.85, (v + 7.2) * 1.35);
          const dGold = Math.hypot((u - 3.0) * 0.70, (v - 4.2 + u * 0.30) * 1.30)
                      + Math.cos(u * 0.32 - v * 0.28) * 1.25;
          const dGoldTail = Math.hypot((u + 9.2) * 0.88, (v - 6.6) * 1.35);

          const inTeal = dTeal < 8.4 || dTealTail < 4.2;
          const inGold = dGold < 8.0 || dGoldTail < 4.0;
          const drop1 = Math.hypot(u - 13.5, v + 0.5) < 1.5;
          const drop2 = Math.hypot(u + 13.2, v + 7.0) < 1.3;
          const drop3 = Math.hypot(u + 3.5, v - 11.2) < 1.2;

          if (inTeal || inGold || drop1 || drop2 || drop3) {
            const shDist = Math.abs((u + v * 0.92) - sheenPos);
            const sheen = shDist < 2.2 ? 0.55 : shDist < 4.2 ? 0.28 : 0;
            // 境界で美しく溶け合う青緑と金のマーブル
            const mix = (u * 0.04 + v * 0.14) + Math.sin(u * 0.38 - v * 0.25) * 0.28;
            const useGold = drop3 || (inGold && (!inTeal || mix > 0.2));
            if (useGold) {
              let gl = 0.56 - (u + v) * 0.015 + Math.sin(u * 0.35) * 0.12 + sheen;
              if (dGold > 6.8 && dGoldTail >= 3.2) gl -= 0.22;
              col = shDist < 1.8 ? C.G4 : pick(GOLD, gl, x, y);
            } else {
              let tl = 0.56 - (u * 0.012 + v * 0.018) + Math.cos(u * 0.3 - v * 0.2) * 0.12 + sheen;
              if (dTeal > 7.1 && dTealTail >= 3.4) tl -= 0.24;
              col = shDist < 1.8 ? C.T5 : pick(TEAL, tl, x, y);
            }
          }

          px(x, y, col);
        }
      }
    }, C.K, 1);

    // 2. インクの濡れた艶ドット＆光沢通過タイミングのきらり星
    const spark1 = Math.max(0, Math.sin((t - 10) / 10 * Math.PI));
    if (t >= 10 && t <= 20 && spark1 > 0.35) {
      const gx = 26, gy = 26;
      const r = spark1 > 0.7 ? 2 : 1;
      for (let i = -r; i <= r; i++) {
        main[gy * N + (gx + i)] = i === 0 ? C.P4 : C.T4;
        main[(gy + i) * N + gx] = i === 0 ? C.P4 : C.T4;
      }
    }
    const spark2 = Math.max(0, Math.sin((t - 24) / 10 * Math.PI));
    if (t >= 24 && t <= 34 && spark2 > 0.35) {
      const gx = 40, gy = 38;
      const r = spark2 > 0.7 ? 2 : 1;
      for (let i = -r; i <= r; i++) {
        main[gy * N + (gx + i)] = i === 0 ? C.P4 : C.G4;
        main[(gy + i) * N + gx] = i === 0 ? C.P4 : C.G4;
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ink_swatch_brush_card_16bit;
},
function(){
const beach_flag_warning_pole_16bit = (() => {
  // 海辺の遊泳注意を知らせる旗柱　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#201729",
    P0: "#7e8ea8", P1: "#b2c2d6", P2: "#e1eaf5", P3: "#ffffff",
    R0: "#630f24", R1: "#ab1d2e", R2: "#e64045", R3: "#ff8c78",
    Y0: "#854510", Y1: "#cf8718", Y2: "#f5c827", Y3: "#fff08c",
    S0: "#855638", S1: "#b57e4a", S2: "#dea666", S3: "#f5cd8c", S4: "#fff0c4",
    G0: "#6b4718", G1: "#c99636", G2: "#fae082",
    C0: "#e699a8", C1: "#ffd6dd",
    W0: "#b8edff", W1: "#f0fcff"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const RED = [C.R0, C.R1, C.R2, C.R3];
  const YEL = [C.Y0, C.Y1, C.Y2, C.Y3];

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    const poleX = 18;

    // 1. 潮風にはためく赤黄二色の三角旗（ぱたぱた連続2波！）
    part(() => {
      const fx0 = poleX + 2;
      const len = 39;
      for (let i = 0; i <= len; i++) {
        const u = i / len; // 0=ポール側, 1=三角先端
        // なびき波形（先端ほど大きく弾む）
        const waveY = Math.sin(u * 6.5 - ph * 2) * (u * 3.8 + 0.5)
                    + Math.sin(u * 11.5 - ph * 4) * (u * 1.1);
        const slope = Math.cos(u * 6.5 - ph * 2);
        const cy = 24.5 + waveY;
        const hh = 11.2 * (1 - u * 0.96) + 0.5;
        const yTop = cy - hh, yBot = cy + hh;
        const x = fx0 + i;

        for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
          if (y < yTop || y > yBot) continue;
          const v = (y - yTop) / Math.max(0.5, yBot - yTop); // 0=上端, 1=下端
          // 白いポール側の縫い込み帯
          if (u < 0.09) {
            px(x, y, v < 0.35 ? C.P3 : v > 0.78 ? C.P0 : C.P2);
            continue;
          }
          // 上半分=赤、下半分=黄の鮮やかな二色警告旗！
          const isRed = v < 0.5;
          const ramp = isRed ? RED : YEL;
          let shade = 0.62 + slope * 0.32;
          if (v < 0.14 || (isRed && v > 0.44)) shade += 0.08;
          if (!isRed && v > 0.85) shade -= 0.18;
          const idx = Math.floor(shade * 3.6);
          px(x, y, ramp[idx < 0 ? 0 : idx > 3 ? 3 : idx]);
        }
      }
      // ハトメ金具（上下の紐留め）
      px(fx0 + 1, 16, C.G1);
      px(fx0 + 1, 32, C.G1);
    }, C.K, 1);

    // 2. 白いポール＋頂上の丸い真鍮キャップ
    part(() => {
      // わずかなたわみを持たせた白い柱
      rect(poleX - 1, 13, 3, 41, (x) => {
        if (x === poleX - 1) return C.P3;
        if (x === poleX) return C.P2;
        return C.P0;
      });
      // 上部・旗取り付けリング
      rect(poleX - 2, 15, 5, 2, C.G1);
      px(poleX - 1, 15, C.G2);
      rect(poleX - 2, 31, 5, 2, C.G1);
      px(poleX - 1, 31, C.G2);
      // 下部の警戒赤バンド
      rect(poleX - 1, 45, 3, 3, C.R2);
      px(poleX - 1, 45, C.R3);
      // 頂上の丸い金フィニアル
      oval(poleX, 11.2, 2.7, 2.6, (x, y) => {
        const dx = x - poleX, dy = y - 11.2;
        return dx + dy < -1 ? C.G2 : dx + dy > 1.2 ? C.G0 : C.G1;
      });
      px(poleX - 1, 10, C.P3);
    }, C.K, 1);

    // 3. 砂地の小さな丘（貝殻と砂粒で海辺感！）
    part(() => {
      const mx = 24, my = 56;
      for (let x = 7; x <= 44; x++) {
        const u = (x - mx) / 18.5;
        if (Math.abs(u) > 1) continue;
        const h = (1 - u * u) * 7.8;
        const top = my - h;
        for (let y = Math.floor(top); y <= 59; y++) {
          if (y < top) continue;
          const depth = y - top;
          let col;
          if (depth < 1.3 && u < 0.25) col = C.S4;
          else if (depth < 2.8 && u < 0.55) col = C.S3;
          else if (y >= 58 || u > 0.65) col = C.S0;
          else if (depth > 4.2 || u > 0.35) col = C.S1;
          else col = C.S2;
          // 砂粒きらめき
          if (((x * 19 + y * 31) & 15) === 0 && depth > 1 && y < 58) col = C.S4;
          px(x, y, col);
        }
      }
      // ポールの根元の落ち影＆ちび砂だまり
      oval(poleX, 51.8, 3.6, 1.3, C.S1);
      rect(poleX + 2, 52, 5, 1, C.S0);
      // 可愛らしいピンクの小さな貝殻
      oval(33, 55.2, 2.4, 1.8, C.C0);
      px(32, 54.5, C.C1);
      px(33, 54.2, C.C1);
      // 小さな小石
      px(13, 56, C.P0);
      px(14, 56, C.P1);
    }, C.K, 1);

    // 4. 軽快に通り抜ける潮風の白い細筋
    const w1 = ((t * 1.4) % 48);
    if (w1 < 30) {
      const wx = Math.round(28 + w1 * 1.0);
      const wy = 11 + Math.round(Math.sin(w1 * 0.25) * 1.5);
      if (wx + 5 <= N - 5) {
        seg(wx, wy, wx + 4, wy, C.W1);
        px(wx - 1, wy + 1, C.W0);
      }
    }
    const w2 = (((t + 22) * 1.3) % 48);
    if (w2 < 26) {
      const wx = Math.round(30 + w2 * 1.05);
      const wy = 40 + Math.round(Math.cos(w2 * 0.3) * 1.5);
      if (wx + 4 <= N - 5) {
        seg(wx, wy, wx + 3, wy, C.W0);
        px(wx + 4, wy - 1, C.W1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beach_flag_warning_pole_16bit;
},
function(){
const calzone_folded_pizza_16bit = (() => {
  // こんがり半月型のカルツォーネ　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#26161f",
    D0: "#5e2914", D1: "#94491b", D2: "#cc7626", D3: "#ebaa40", D4: "#ffdb78", D5: "#fff3c7",
    B0: "#3d1b0e",
    T0: "#75121e", T1: "#c72a2a", T2: "#f55e4c",
    C0: "#e6b95e", C1: "#fff2bd",
    H0: "#27592c", H1: "#4ea346",
    S0: "#9189ab", S1: "#ebe9f7", S2: "#ffffff"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const DOUGH = [C.D1, C.D2, C.D3, C.D4, C.D5];
  function pick(ramp, l) {
    const i = Math.floor(l * (ramp.length - 1));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    const cx = 34, by = 52.5;

    // 1. こんがり焼き上げたふっくら半月型カルツォーネ本体
    part(() => {
      // ふっくら半月ドーム本体
      for (let y = 26; y <= 57; y++) {
        for (let x = 9; x <= 59; x++) {
          const dx = x - cx;
          // 少し斜め手前にふくらんだ半月シルエット
          const nu = dx / 23.0;
          if (Math.abs(nu) > 1) continue;
          const arch = Math.sqrt(1 - nu * nu);
          const topY = by - 2.0 - arch * 21.5;
          const botY = by - 1.0 + arch * 4.5;
          if (y < topY || y > botY) continue;
          const nv = (y - topY) / Math.max(1, botY - topY); // 0=奥上縁, 1=手前底縁
          // ふっくら焼き立て黄金色のパン陰影（暗くならないよう明るく美味しそうに！）
          let l = 0.80 - nu * 0.22 - Math.pow(nv, 1.45) * 0.48;
          if (nv > 0.15 && nv < 0.56 && nu < 0.35 && nu > -0.65) l += 0.14;
          let col = pick(DOUGH, l);
          const blisters = [[21, 43], [30, 35], [42, 37], [49, 45]];
          for (const [bx, bsy] of blisters) {
            const bd = Math.hypot(x - bx, y - bsy);
            if (bd < 1.2) col = C.D0;
            else if (bd < 2.1) col = C.D1;
          }
          // 乾燥オレガノの小さな緑粒
          if (((x * 23 + y * 37) % 53) === 0 && nv > 0.2 && nv < 0.78 && Math.abs(nu) < 0.78) {
            col = (x & 1) ? C.H1 : C.H0;
          }
          // 小麦粉がうっすら残ったマットハイライト
          if (nv > 0.22 && nv < 0.38 && nu > -0.5 && nu < 0.0 && ((x + y) & 1) === 0) {
            col = C.D5;
          }
          px(x, y, col);
        }
      }
      // 焼き目の照り底影帯
      for (let x = 13; x <= 55; x++) {
        const nu = (x - cx) / 23.0;
        if (Math.abs(nu) < 0.96) {
          const botY = Math.round(by - 1.5 + Math.sqrt(1 - nu * nu) * 4.2);
          px(x, botY, C.D0);
        }
      }
    }, C.K, 1);

    // 2. 縄状に美しく編み込んだふっくら縁取り（半月カーブの上弧！）
    part(() => {
      const twists = 11;
      for (let i = 0; i < twists; i++) {
        const s = (i + 0.5) / twists; // 0..1
        const ang = Math.PI + s * Math.PI; // 左->上->右
        const rx = cx + Math.cos(ang) * 21.8;
        const ry = by - 2.0 + Math.sin(ang) * 20.5;
        oval(rx, ry, 3.6, 3.0, (x, y) => {
          const dx = x - rx, dy = y - ry;
          // 縄のひねり陰影
          const diag = (dx * 0.75 - dy * 0.65);
          if (diag > 1.8) return C.D0;
          if (diag > 0.5) return C.D1;
          if (diag < -1.3) return s < 0.62 ? C.D4 : C.D3;
          return s < 0.72 ? C.D3 : C.D2;
        });
        px(rx - 1, ry - 1, s < 0.6 ? C.D5 : C.D4);
      }
    }, C.K, 1);

    // 3. 3つの空気穴から覗くとろりトマトと溶けチーズ！
    const vents = [[24, 41, -0.35], [34, 38.5, 0], [44, 41, 0.35]];
    const bub = Math.sin(ph * 2) > 0.45 ? 1 : 0;
    for (let i = 0; i < vents.length; i++) {
      const [vx, vy] = vents[i];
      part(() => {
        // 切り込みの香ばしい焼きフチ
        oval(vx, vy, 3.4, 2.0, C.D0);
        // トマトソースの赤
        oval(vx, vy, 2.6, 1.4, (x) => x < vx ? C.T2 : C.T1);
        // とろ〜り溶け出すチーズ
        oval(vx + 0.4, vy + 0.2, 1.5, 0.9, (i === 1 && bub) ? C.C1 : C.C0);
        px(vx - 0.5, vy - 0.2, C.C1);
        // 中央のぷくっと小気泡
        if (i === 1 && bub) px(vx + 1, vy - 0.6, C.T2);
      }, C.K, 1);
    }

    // 4. 空気穴からトマトとチーズの温かな白い湯気がぷわっと昇る！
    const mist = [];
    for (let v = 0; v < 3; v++) {
      const baseX = vents[v][0];
      const baseY = vents[v][1] - 4;
      const maxH = v === 1 ? 26 : 20;
      const seed = v * 2.1;
      for (let k = 0; k < maxH; k++) {
        const cyc = ((k - Math.floor(t * 0.65) + v * 11 + 96) % 14);
        if (cyc >= 10) continue;
        const drift = Math.sin(k * 0.34 - ph * 2 + seed) * (1.2 + k * 0.08);
        const mx = Math.round(baseX + drift);
        const my = Math.round(baseY - k);
        if (my < 7 || mx < 6 || mx > N - 7) continue;
        mist.push([mx, my]);
        if (k > 2 && k < maxH - 3 && cyc > 0 && cyc < 9) mist.push([mx + 1, my]);
        if (v === 1 && k > 4 && k < 19 && cyc > 1 && cyc < 8) mist.push([mx - 1, my]);
      }
    }
    // やさしいラベンダーグレーの縁取り＋温かな白湯気（unaju_box流）
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + dx, ny = my + dy;
        if (nx > 4 && ny > 4 && nx < N - 5 && ny < N - 5 && !main[ny * N + nx]) {
          main[ny * N + nx] = C.S0;
        }
      }
    }
    for (const [mx, my] of mist) {
      main[my * N + mx] = ((mx + my) % 3 === 0) ? C.S2 : C.S1;
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calzone_folded_pizza_16bit;
},
function(){
const rooftop_pigeon_loft_wood_16bit = (() => {
  // 格子窓が並ぶ木造の屋上鳩舎　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#20192b",
    W0: "#8597b8", W1: "#b2c2db", W2: "#dbe5f2", W3: "#ffffff",
    B0: "#1e4775", B1: "#2f70a8", B2: "#50a2d9", B3: "#8cd2f2", B4: "#cff2ff",
    R0: "#393e54", R1: "#58607a", R2: "#818aa6",
    I0: "#181526", I1: "#2b2540",
    G0: "#8f5f3d", G1: "#c99262", G2: "#ebd0a6",
    F0: "#9aa8c4", F1: "#f0f5fc", F2: "#ffffff"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawLatticeWindow(x, y, w, h) {
    // 格子窓枠（水色）＋暗い巣穴内部＋白い木格子
    rect(x - 1, y - 1, w + 2, h + 2, C.B1);
    rect(x, y, w, h, (pxX, pxY) => pxY < y + 2 ? C.I0 : C.I1);
    // 格子バー
    for (let i = 1; i < w; i += 2) seg(x + i, y, x + i, y + h - 1, C.W2);
    for (let j = 2; j < h; j += 3) seg(x, y + j, x + w - 1, y + j, C.W1);
    // 下の入り口アーチ小穴（少しだけ暗い）
    const mx = x + Math.floor(w / 2);
    rect(mx - 1, y + h - 3, 2, 3, C.I0);
  }

  function drawScene(t) {
    // 1. 屋上コンクリートの台座＋木製脚柱
    part(() => {
      rect(11, 56, 46, 4, (x, y) => y === 56 ? C.R2 : y === 59 ? C.R0 : C.R1);
      // 4本の水色木脚（手前2本大きく、右側面1本見える）
      rect(15, 50, 4, 7, (x) => x === 15 ? C.B3 : x === 18 ? C.B0 : C.B1);
      rect(40, 50, 4, 7, (x) => x === 40 ? C.B2 : x === 43 ? C.B0 : C.B1);
      rect(50, 49, 4, 7, (x) => x === 50 ? C.B1 : C.B0);
      // 筋交い横木
      rect(18, 52, 23, 2, C.B0);
    }, C.K, 1);

    // 2. 白と水色の木造鳩小屋本体（可愛い3/4視点）
    part(() => {
      // 正面の白い板壁（横羽目板）
      rect(13, 26, 32, 25, (x, y) => {
        if (y % 4 === 0) return C.W1;
        return x < 16 ? C.W3 : C.W2;
      });
      // 正面破風の三角壁
      poly([[13, 27], [29, 13], [45, 27]], (x, y) => y % 4 === 0 ? C.W1 : x < 29 ? C.W3 : C.W2);

      // 右側の影になった側面壁（3/4立体感）
      poly([[45, 26], [56, 23], [56, 47], [45, 51]], (x, y) => {
        if ((y + Math.floor((x - 45) * 0.27)) % 4 === 0) return C.W0;
        return C.W1;
      });
      // 側面小さな丸窓
      oval(50.5, 36, 2.3, 2.6, C.I0);
      seg(50, 34, 50, 38, C.W1);

      // 水色のコーナー柱・縁取りトリム
      rect(12, 26, 3, 25, (x) => x === 12 ? C.B3 : C.B1);
      rect(43, 26, 3, 25, (x) => x === 43 ? C.B2 : C.B0);
      rect(12, 49, 34, 2, C.B1);
      poly([[45, 49], [56, 45], [56, 47], [45, 51]], C.B0);

      // 破風頂上の小さな丸い換気口
      oval(29, 20.5, 3.0, 3.0, C.B2);
      oval(29, 20.5, 2.0, 2.0, C.I0);
      px(28, 19.5, C.B4);
    }, C.K, 1);

    // 3. 二段の可愛い格子窓＋小さな止まり板（張り出し！）
    drawLatticeWindow(18, 28, 7, 7);
    drawLatticeWindow(32, 28, 7, 7);
    // 上段止まり板（水色＋木目縁）
    part(() => {
      rect(15, 36, 28, 2, (x, y) => y === 36 ? C.B4 : C.B1);
      // 下の三角受け材
      px(17, 38, C.B0); px(39, 38, C.B0);
    }, C.K, 1);

    drawLatticeWindow(18, 40, 7, 7);
    drawLatticeWindow(32, 40, 7, 7);
    // 下段止まり板
    part(() => {
      rect(15, 48, 28, 2, (x, y) => y === 48 ? C.B4 : C.B1);
      px(17, 50, C.B0); px(39, 50, C.B0);
      // 止まり板の隅にちょこんと置かれた木のエサ粒
      px(36, 47, C.G2);
      px(38, 47, C.G1);
    }, C.K, 1);

    // 4. 水色の切り妻屋根（こけら葺きテクスチャ＋可愛い棟飾り）
    part(() => {
      // 右斜面の奥屋根（やや暗めの水色＋段々瓦筋）
      poly([[29, 10], [45, 10], [59, 23], [46, 27]], (x, y) => {
        const tile = (y - 10) % 4 === 0;
        const seam = ((x + Math.floor(y / 4) * 3) % 6) === 0;
        if (tile) return C.B0;
        if (seam) return C.B1;
        return y < 18 ? C.B2 : C.B1;
      });
      // 正面左の軒板（明るい水色）
      poly([[8, 26], [29, 9], [31, 12], [11, 28]], (x, y) => y < 19 ? C.B4 : C.B3);
      // 正面右の軒板
      poly([[29, 9], [48, 26], [46, 28], [28, 12]], (x, y) => y < 19 ? C.B3 : C.B2);
      // 棟の白い縁木＋左の可愛い尖り飾り
      seg(29, 9, 45, 10, C.W3);
      rect(28, 6, 3, 4, (x) => x === 28 ? C.W3 : C.B2);
      px(29, 5, C.W3);
    }, C.K, 1);

    // 5. 小さな止まり板の上をふわりと舞い落ちる白い羽根一枚！
    // 屋根飾りから離れた見やすい正面の止まり板上で優雅に舞う
    let fx, fy, ftilt;
    if (t <= 32) {
      const s = t / 32;
      fx = 29 + Math.sin(s * Math.PI * 2.4) * 8.0;
      fy = 27 + s * 19.5;
      ftilt = Math.cos(s * Math.PI * 2.4) * 0.55;
    } else if (t <= 42) {
      const s = (t - 32) / 10;
      fx = 29 + Math.sin(s * Math.PI) * 1.4;
      fy = 46.5;
      ftilt = -0.1 + Math.sin(s * Math.PI) * 0.08;
    } else {
      const s = (t - 42) / 6;
      fx = 29 + s * 7.0;
      fy = 46.5 - s * 8.5;
      ftilt = -0.45;
    }
    const ca = Math.cos(ftilt), sa = Math.sin(ftilt);
    const fScale = t >= 45 ? 0.65 : t <= 3 ? 0.6 + t * 0.13 : 1.0;
    part(() => {
      // ふっくら白い羽弁（曲線シェイプ）
      for (let u = -4.2; u <= 4.2; u += 0.6) {
        const w = (1 - (u / 4.4) * (u / 4.4)) * 1.9 * fScale;
        for (let v = -w; v <= w; v += 0.6) {
          const ux = u * fScale;
          const wx = fx + ux * ca - v * sa;
          const wy = fy + ux * sa + v * ca;
          px(wx, wy, Math.abs(v) < 0.3 ? C.F0 : v < 0 ? C.F2 : C.F1);
        }
      }
      // 羽軸
      seg(fx - 4.4 * fScale * ca, fy - 4.4 * fScale * sa,
          fx + 4.4 * fScale * ca, fy + 4.4 * fScale * sa, C.F2);
      px(fx + 5.0 * fScale * ca, fy + 5.0 * fScale * sa, C.F0);
    }, C.K, 1);
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rooftop_pigeon_loft_wood_16bit;
},
function(){
const museum_fossil_preparator_16bit = (() => {
  // 小さな筆で化石を払う古生物学者　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#231624",
    H0: "#361d1c", H1: "#63362b", H2: "#94563d", H3: "#c98663",
    S0: "#d68d7a", S1: "#f5be9f", S2: "#ffe0cc", BL: "#f28f9b",
    V0: "#59412d", V1: "#8a6847", V2: "#bfa075", V3: "#e3cca0", V4: "#fff0cf",
    C0: "#bdbfb8", C1: "#e6e4dc", C2: "#fffdf5",
    P0: "#2d3326", P1: "#4a543c", P2: "#6f7d58",
    B0: "#261717", B1: "#523229", B2: "#82503e",
    G0: "#6b4718", G1: "#c79434", G2: "#fae084",
    L0: "#85b8cf", L1: "#d6f2ff",
    R0: "#2e2b36", R1: "#4a4754", R2: "#6b6878", R3: "#918ea0", R4: "#b8b4c4",
    A0: "#543214", A1: "#945a24", A2: "#d19341", A3: "#f5cc73", A4: "#fff2bd",
    D0: "#a88f70", D1: "#d9c3a0", D2: "#f5e8cc"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y, ex, ey, w, t) : c);
      }
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    const breath = Math.round(Math.sin(ph * 2) * 0.6);
    const blink = (t >= 34 && t <= 37);
    // 細筆のさらさら往復（4回／周期）
    const brushSweep = Math.sin(ph * 4);

    // 1. 地層岩塊＆渦巻きアンモナイト化石（右側）
    part(() => {
      // ごつごつ堆積岩マトリクス
      poly([
        [33, 56], [32, 46], [35, 36], [43, 30], [53, 31],
        [59, 37], [60, 48], [58, 56]
      ], (x, y) => {
        const layer = Math.sin((y + x * 0.14) * 0.52);
        const lit = (50 - x) * 0.02 + (42 - y) * 0.03;
        if (y >= 53) return C.R0;
        if (layer < -0.55) return C.R1;
        if (lit > 0.35 && y < 37) return C.R4;
        if (lit > 0.08) return C.R3;
        return C.R2;
      });
      // 地層クラック筋
      seg(36, 48, 57, 46, C.R0);
      seg(34, 39, 44, 36, C.R1);
      // 岩の上面ハイライト
      seg(43, 31, 52, 32, C.R4);
      // 削り出されたアンモナイトの凹み影
      oval(47.2, 43.0, 9.2, 8.8, C.R0);

      // 美しい渦巻きアンモナイト化石（肋模様付き！）
      const acx = 47.0, acy = 42.5;
      for (let i = 0; i <= 140; i++) {
        const s = i / 140; // 0=中心, 1=外側開口
        const ang = s * Math.PI * 5.2 - 0.5;
        const rad = 0.6 + s * 6.8;
        const tubeR = 0.7 + s * 2.1;
        const px0 = acx + Math.cos(ang) * rad;
        const py0 = acy + Math.sin(ang) * rad;
        // 肋（チャンバーの筋）
        const rib = Math.sin(s * 54) > 0.35;
        oval(px0, py0, tubeR, tubeR, (x, y) => {
          const dx = x - px0, dy = y - py0;
          if (rib) return C.A1;
          if (dx + dy < -0.6) return s > 0.55 ? C.A4 : C.A3;
          if (dx + dy > 0.9) return C.A0;
          return s > 0.35 ? C.A2 : C.A1;
        });
      }
      // 化石のツヤ点
      px(44, 38, C.A4);
      px(49, 36, C.A4);
      px(52, 43, C.A3);
    }, C.K, 1);

    // 2. 膝立ちする古生物学者の下半身（オリーブズボン＋革ブーツ）
    part(() => {
      // 奥側の膝・ブーツ
      cap(14, 53, 21, 53, 3.0, 2.8, C.P0);
      // 後ろに曲げたブーツ
      poly([[9, 49], [16, 49], [16, 56], [10, 56]], C.B1);
      rect(9, 53, 3, 3, C.B0);
      // 前側の太もも＆膝（しゃがみ・片膝立ち）
      cap(18, 43, 24, 52, 4.4, 3.8, (x, y, ex) => ex < -1.2 ? C.P2 : ex > 1.8 ? C.P0 : C.P1);
      cap(24, 52, 16, 54, 3.7, 3.0, (x, y, ex, ey) => ey < -1 ? C.P2 : C.P0);
      // 膝当てパッチ（可愛い探検感）
      oval(24, 51.5, 2.3, 2.4, C.V1);
      px(23.5, 50.8, C.V2);
      // 前の革ブーツ底（ちょこんと接地）
      oval(27, 55.2, 4.4, 2.4, (x, y) => y < 54.5 ? C.B2 : y > 56.2 ? C.B0 : C.B1);
      px(26, 54, C.B2);
    }, C.K, 1);

    // 3. ベージュの探検ベスト＋クリーム色の捲り袖シャツ
    const by = breath;
    part(() => {
      // 左奥の腕（岩へそっと添えて支える手）
      cap(25, 36 + by, 34, 41 + by, 2.6, 2.2, C.C1);
      oval(35, 41 + by, 2.2, 2.0, C.S0);

      // 丸みのある胴体（少し前かがみ）
      poly([
        [14, 33 + by], [27, 32 + by], [29, 46 + by], [13, 47 + by]
      ], (x, y) => {
        if (x < 17) return C.V3;
        if (x > 26 || y > 44 + by) return C.V0;
        return y < 38 + by ? C.V2 : C.V1;
      });
      // 中に見えるクリームシャツの襟＆肩
      poly([[19, 31 + by], [26, 32 + by], [24, 36 + by]], C.C2);
      // ベストのフラップポケット＆真鍮ボタン
      rect(18, 39 + by, 6, 4, (x, y) => y === 39 + by ? C.V3 : y === 42 + by ? C.V0 : C.V1);
      px(21, 40 + by, C.G2);
      // 胸ポケットから覗くルーペ柄＆赤メモ？ 真鍮ボタン！
      rect(23, 35 + by, 3, 2, C.V0);
      px(24, 34 + by, C.G2);
      px(25, 34 + by, C.L1);
      // 前あわせ縦ライン＆ボタン
      seg(26, 34 + by, 27, 46 + by, C.V0);
      px(26, 37 + by, C.G1);
      px(26, 41 + by, C.G1);
    }, C.K, 1);

    // 4. 大きな可愛い丸顔＋栗色のふんわり髪＋丸い真鍮めがね！
    part(() => {
      // 後ろの襟足髪
      oval(18.5, 22.5 + by, 10.6, 10.2, (x, y) => x < 14 ? C.H2 : C.H0);
      // ふっくら頬の可愛い頭
      oval(21.5, 23.5 + by, 9.2, 8.6, (x, y) => {
        const dx = (x - 21.5) / 9.2, dy = (y - (23.5 + by)) / 8.6;
        if (dx + dy < -0.5) return C.S2;
        if (dx > 0.65 || dy > 0.68) return C.S0;
        return C.S1;
      });
      // 頬のほのかな赤み
      oval(25.5, 26.2 + by, 2.2, 1.3, C.BL);
      oval(17.5, 26.2 + by, 1.5, 1.0, C.BL);

      // 小さな耳
      oval(13.0, 24.5 + by, 2.0, 2.3, C.S1);
      px(13.0, 24.8 + by, C.S0);

      // 表情豊かな目（ときどきまばたき！）
      if (blink) {
        seg(20, 24 + by, 22, 24 + by, C.K);
        seg(26, 24 + by, 28, 24 + by, C.K);
      } else {
        rect(20, 22 + by, 2, 4, C.K);
        px(20, 22 + by, C.C2);
        rect(26, 22 + by, 2, 4, C.K);
        px(26, 22 + by, C.C2);
      }
      // 丸い真鍮メガネ（古生物学者アイコン！）
      for (const ex of [21, 27]) {
        oval(ex, 23.5 + by, 3.3, 3.3, (x, y) => {
          const d = Math.hypot(x - ex, y - (23.5 + by));
          if (d >= 2.25) return x < ex && y < 23.5 + by ? C.G2 : C.G1;
          return 0; // レンズ透過
        });
        px(ex - 1, 22 + by, C.L1);
      }
      seg(24, 23 + by, 25, 23 + by, C.G1);
      seg(13, 23 + by, 18, 23 + by, C.G0);

      // 集中したやさしい笑顔
      px(24, 27.5 + by, C.K);
      px(25, 27.5 + by, C.K);
      px(26, 27 + by, C.S0);

      // ふんわり外ハネの栗色前髪＆探検ベレー/帽子のつば
      oval(19.5, 16.5 + by, 10.2, 5.8, (x, y) => {
        if (y < 14 + by && x < 22) return C.H3;
        if (y > 19 + by) return C.H0;
        return x < 24 ? C.H2 : C.H1;
      });
      // 前髪カーブ房
      poly([[12, 18 + by], [16, 17 + by], [15, 23 + by], [11, 23 + by]], C.H1);
      poly([[16, 15 + by], [22, 16 + by], [20, 21 + by], [17, 20 + by]], C.H2);
      poly([[22, 15 + by], [28, 17 + by], [26, 21 + by], [23, 20 + by]], C.H2);
      // 髪のつやつやリングハイライト
      seg(15, 13.5 + by, 22, 13.0 + by, C.H3);
      px(25, 14.5 + by, C.H3);
      // ちょこんと可愛いつば付き探検キャップ（ベージュ）
      poly([[10, 14 + by], [24, 11 + by], [31, 15 + by], [27, 16 + by], [14, 15 + by]], (x, y) => y < 13 + by ? C.V3 : C.V1);
      seg(18, 12.2 + by, 24, 11.8 + by, C.V4);
      // 帽子に巻いた革バンド
      seg(12, 14.5 + by, 25, 13.8 + by, C.B1);
    }, C.K, 1);

    // 5. 手前に伸ばした右腕＋アンモナイトの上縁をさらさら払う細筆！
    const tipX = 42.5 + brushSweep * 3.2;
    const tipY = 36.2 + brushSweep * 1.2;
    const handX = 32.0 + brushSweep * 1.2;
    const handY = 40.5 + by + brushSweep * 0.3;
    part(() => {
      // 捲り袖の白いシャツ肩袖
      cap(19, 34 + by, 25, 38 + by, 3.6, 3.0, (x, y, ex, ey) => ey < -1 ? C.C2 : ey > 1.5 ? C.C0 : C.C1);
      // 前腕＆手
      cap(25, 38 + by, handX, handY, 2.3, 2.0, (x, y, ex, ey) => ey < -0.6 ? C.S2 : C.S1);
      oval(handX, handY, 2.4, 2.2, C.S1);
      // 細筆の木軸
      cap(handX - 4.0, handY - 2.6, tipX - 1.8, tipY + 0.1, 1.1, 0.9, C.H2);
      seg(handX - 3.6, handY - 3.0, tipX - 2.2, tipY - 0.3, C.H3);
      // 金属の口金
      seg(tipX - 2.5, tipY - 0.2, tipX - 1.0, tipY + 0.2, C.C2);
      // 柔らかい穂先（アンモナイト表面を掃く）
      oval(tipX, tipY + 0.2, 2.0, 1.2, C.V3);
      px(tipX + 1.0, tipY + 0.2, C.V4);
    }, C.K, 1);

    // 6. 筆先からふわりと舞う小さな砂埃の粒！（化石の渦を隠さず上空へ）
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      if (p > 0.72) continue;
      const s = p / 0.72;
      const dx = tipX + 3.0 + s * 9.0 + Math.sin(s * 6 + i * 1.7) * 2.2;
      const dy = tipY - 3.5 - s * 13.5;
      const r = s < 0.25 ? 1.1 : s < 0.65 ? 1.5 : 0.85;
      if (dx > 5 && dx < N - 5 && dy > 6 && dy < N - 5) {
        oval(dx, dy, r, r, s < 0.45 ? C.D2 : C.D1);
        px(dx, dy - 0.5, C.D2);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return museum_fossil_preparator_16bit;
},
function(){
const deer_cloven_hoof_16bit = (() => {
  // 力強く踏み締めるシカの蹄　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#1b1220",
    F0: "#42241b", F1: "#70412d", F2: "#a36843", F3: "#d4986a", F4: "#f2d6b3",
    C0: "#cfc1b0", C1: "#f7efe0",
    H0: "#171019", H1: "#2e1f23", H2: "#523832", H3: "#825b4f", H4: "#c79f91", H5: "#fff2e8",
    G0: "#2e4729", G1: "#4d753d", G2: "#7eb356", G3: "#b8e37b",
    E0: "#422e24", E1: "#6e4d3a",
    S0: "#ffe066", S1: "#fff8cc", S2: "#c7f7d8"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y, ex, ey, w, t) : c);
      }
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const FUR = [C.F0, C.F1, C.F2, C.F3, C.F4];
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function drawScene(t) {
    // 地面を軽やかにコツンと2度踏み鳴らすリズム！ (t=12, t=26)
    let lift = 0, tapGlow1 = 0, tapGlow2 = 0, toePitch = 0;
    if (t >= 4 && t <= 12) {
      const s = (t - 4) / 8;
      lift = Math.sin(s * Math.PI) * 5.0;
      toePitch = Math.sin(s * Math.PI) * 0.14;
    } else if (t >= 18 && t <= 26) {
      const s = (t - 18) / 8;
      lift = Math.sin(s * Math.PI) * 4.0;
      toePitch = Math.sin(s * Math.PI) * 0.10;
    }
    if (t >= 12 && t <= 21) tapGlow1 = 1 - (t - 12) / 9;
    if (t >= 26 && t <= 39) tapGlow2 = 1 - (t - 26) / 13;
    const sy = -lift;

    // 1. 森の苔と土の小さな地面クッション（左向きに踏み締める舞台）
    part(() => {
      const shW = 21.0 - lift * 0.8;
      oval(30.5, 56.5, shW, 3.6, (x, y) => {
        if (y > 57.6) return C.E0;
        if (Math.abs(x - 30.5) < shW * 0.55) return C.E0;
        return C.G1;
      });
      // ふっくら緑の草ブレード（左右で軽快な自然感）
      seg(12, 56, 9, 51, C.G2);
      seg(14, 56, 13, 49, C.G3);
      seg(47, 56, 51, 51, C.G2);
      seg(45, 56, 48, 50, C.G3);
      px(17, 55, C.G2);
      px(42, 55, C.G2);
    }, C.K, 1);

    // 2. 斜め右上から優雅にS字カーブを描く細いシカの肢！（一目で動物の脚とわかる角度）
    part(() => {
      // すね〜上端を一体で滑らかな鹿毛シルエットとして描画（段差や丸コブ無し！）
      poly([
        [43.0, 11.5 + sy * 0.22],
        [48.5, 9.5 + sy * 0.20],
        [54.2, 12.2 + sy * 0.22],
        [50.2, 22.0 + sy * 0.45],
        [45.8, 31.8 + sy * 0.72],
        [37.4, 31.2 + sy * 0.72],
        [40.6, 20.5 + sy * 0.45]
      ], (x, y) => {
        const cx = 46.5 - (y - 12) * 0.28;
        const hw = Math.max(3.5, 6.2 - (y - 12) * 0.11);
        const nu = (x - cx) / hw;
        const l = 0.58 - nu * 0.46;
        return pick(FUR, l);
      });
      // 上端のやわらかな毛先ギザギザ（シカの肢の自然な切り上がり）
      seg(43.5, 11.5 + sy * 0.22, 48.0, 9.8 + sy * 0.20, C.F4);
      seg(48.5, 9.8 + sy * 0.20, 53.5, 12.0 + sy * 0.22, C.F2);
      // 球節（くるぶし）で前方向へくっと折れるしなやかな繋（パスターン）
      cap(41.5, 31 + sy * 0.72, 31.5, 43.0 + sy, 4.6, 5.2, (x, y, ex, ey, w) => {
        const nu = ex / (w || 1);
        const l = 0.56 - nu * 0.44 - ey * 0.04;
        return pick(FUR, l);
      });
      // 鹿の白い内毛アクセント（脚の優雅さ）
      seg(45, 17 + sy * 0.3, 40, 29 + sy * 0.65, C.F4);
      // 後側の小さな白いフサ毛と対になった黒い副蹄（デュークロー）！
      poly([[42, 31 + sy * 0.75], [49, 34 + sy * 0.85], [46, 39 + sy * 0.9], [40, 36 + sy * 0.85]], C.C0);
      px(45, 34 + sy * 0.8, C.C1);
      // 奥側・手前側の副蹄2粒
      oval(47.2, 36.2 + sy * 0.85, 2.2, 2.5, C.H1);
      px(46.8, 35.4 + sy * 0.85, C.H4);
      oval(44.5, 37.8 + sy * 0.88, 2.1, 2.3, C.H2);
      px(44.0, 37.0 + sy * 0.88, C.H4);
      // すねの毛並みの柔らかなハイライト
      seg(42.5, 20 + sy * 0.4, 38.0, 31 + sy * 0.7, C.F4);
      // 蹄の上を包むふわふわの毛冠
      poly([
        [24, 42 + sy], [30, 39.5 + sy], [37, 40.5 + sy],
        [40, 44 + sy], [32, 45.5 + sy], [24, 44.5 + sy]
      ], C.F2);
      seg(26, 41.5 + sy, 36, 41.5 + sy, C.F4);
    }, C.K, 1);

    // 3. 左斜め下へ力強く踏み締める、くっきり二つに割れた艶やかな濃い茶色の蹄！
    const dp = toePitch * 8;
    part(() => {
      // 奥（左前方）の細尖った蹄ハーフシェル
      poly([
        [25.5, 42.5 + sy], [32.5, 43.0 + sy], [29.0, 52.0 + sy],
        [18.5 - dp, 55.2 + sy], [17.0 - dp, 51.8 + sy], [21.5, 46.5 + sy]
      ], (x, y) => {
        if (y > 53.6 + sy) return C.H0;
        if (x < 23 && y < 50 + sy) return C.H3;
        return C.H2;
      });
      seg(20.0 - dp, 51.0 + sy, 25.0, 44.5 + sy, C.H4);

      // くっきり二つに分ける暗黒のV字割れ隙間（ひと目で「割れた蹄」！）
      poly([
        [28.5, 45.0 + sy], [31.5, 45.0 + sy], [29.0, 56.0 + sy], [25.0, 56.0 + sy]
      ], C.K);

      // 手前（右側）のぷっくり艶やかな主役蹄ハーフシェル
      poly([
        [30.5, 43.2 + sy], [38.5, 43.0 + sy], [39.5, 50.5 + sy],
        [37.2, 55.5 + sy], [27.0, 55.6 + sy], [28.0, 49.0 + sy]
      ], (x, y) => {
        const ny = (y - (43 + sy)) / 12.5;
        if (y > 53.6 + sy) return C.H0;
        if (ny < 0.25) return C.H3;
        if (x < 32.0 && ny < 0.72) return C.H4;
        if (x > 37.0) return C.H1;
        return C.H2;
      });
      // 自然な角質の横成長リッジ
      seg(28.5, 48 + sy, 38.5, 47.5 + sy, C.H1);
      seg(27.8, 52 + sy, 37.8, 51.8 + sy, C.H1);
      // 艶やかな白ハイライト筋
      seg(30.2, 45.2 + sy, 29.0, 52.0 + sy, C.H4);
      seg(30.8, 45.5 + sy, 30.2, 48.2 + sy, C.H5);
      px(30.0, 45.4 + sy, C.H5);
    }, C.K, 1);

    // 4. コツン！と踏み鳴らした瞬間の光粒＆衝撃ライン
    const showBurst = (g, dirSeed) => {
      if (g <= 0.05) return;
      const p = 1 - g;
      if (p < 0.55) {
        const len = 3 + p * 6;
        seg(15, 53, 15 - len, 53 - len * 0.7, C.S1);
        seg(43, 53, 43 + len, 53 - len * 0.7, C.S1);
      }
      for (let i = 0; i < 4; i++) {
        const side = i < 2 ? -1 : 1;
        const spread = (i % 2 === 0 ? 1.0 : 0.55);
        const gx = Math.round(29 + side * (12 + p * 16 * spread) + dirSeed);
        const gy = Math.round(54 - Math.sin(p * Math.PI) * (9 + (i % 2) * 5) - p * 4);
        if (gx >= 5 && gx <= N - 6 && gy >= 6 && gy <= N - 6) {
          main[gy * N + gx] = i % 2 === 0 ? C.S1 : C.S2;
          if (g > 0.55) {
            main[gy * N + gx - 1] = C.S0;
            main[gy * N + gx + 1] = C.S0;
          }
        }
      }
    };
    showBurst(tapGlow1, 0);
    showBurst(tapGlow2, 1);
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deer_cloven_hoof_16bit;
},
function(){
const smart_plant_grow_lamp_16bit = (() => {
  // 輪っか灯の卓上植物育成ライト　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#211728",
    T0: "#5e2920", T1: "#944633", T2: "#c96b50", T3: "#eb9e82", T4: "#ffd1ba",
    S0: "#211614", S1: "#3b261f", S2: "#593b30", S3: "#ded4c5",
    M0: "#475269", M1: "#8192b0", M2: "#c4d3e8", M3: "#ffffff",
    W0: "#8ea0bd", W1: "#d5e0f0", W2: "#ffffff",
    L0: "#ffbfd9", L1: "#ffdef0", L2: "#fff5fa",
    G0: "#17472a", G1: "#297a3e", G2: "#52b84f", G3: "#9be66e", G4: "#e3ffb5"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y, ex, ey, w, t) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const POT = [C.T0, C.T1, C.T2, C.T3, C.T4];
  function pick(ramp, l, x, y) {
    const i = Math.floor((l + (bayer(x, y) - 0.5) * 0.14) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    const glow = (Math.sin(ph * 2) + 1) * 0.5;
    const leafSway = Math.sin(ph) * 2.2;
    const cx = 33;

    // 1. 鉢に挿した伸縮ポール（背面のシルバー支柱＋継ぎ目リング）
    part(() => {
      // 下段太ポール
      rect(42, 31, 4, 16, (x) => x === 42 ? C.M3 : x === 43 ? C.M2 : x === 45 ? C.M0 : C.M1);
      // 伸縮ジョイントリング
      rect(41, 30, 6, 2, (x, y) => y === 30 ? C.M3 : C.M0);
      // 上段細ポール
      rect(43, 14, 2, 16, (x) => x === 43 ? C.M3 : C.M1);
      // 上端L字アーム（リングを横から保持）
      rect(41, 13, 5, 3, (x, y) => y === 13 ? C.M3 : C.M1);
      px(44, 14, C.W2);
    }, C.K, 1);

    // 2. 小さなテラコッタ鉢＋受け皿＋土の粒
    part(() => {
      // 受け皿
      oval(cx, 57.5, 13.5, 3.0, (x, y) => {
        if (y > 58.5) return C.T0;
        return x < cx - 3 ? C.T2 : C.T1;
      });
      // 鉢本体（すこし丸みある可愛い台形ポット）
      for (let y = 44; y <= 57; y++) {
        const v = (y - 44) / 13;
        const hw = 13.5 - v * 3.0;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const nu = (x - cx) / hw;
          let l = 0.56 - nu * 0.44 - v * 0.2;
          if (y <= 46) l += 0.14;
          if (y === 47) l -= 0.18;
          // 育成光が鉢縁にほんのり照り返る桃ハイライト
          const col = (y === 44 && Math.abs(nu) < 0.7) ? C.L1 : pick(POT, l, x, y);
          px(x, y, col);
        }
      }
      // 鉢の上口＋濃い培養土
      oval(cx, 44.0, 14.2, 3.6, (x, y) => {
        const dx = (x - cx) / 14.2, dy = (y - 44.0) / 3.6;
        if (Math.hypot(dx, dy) > 0.8) return dy > 0.1 ? C.T1 : C.T3;
        if (dy < -0.15 && Math.abs(dx) < 0.65) return C.S2;
        return ((x * 13 + y * 29) & 15) === 0 ? C.S3 : ((x + y) & 1) ? C.S1 : C.S0;
      });
    }, C.K, 1);

    // 3. 桃白い柔らかな育成光の降り注ぐディザー光線コーン（背景透過の16bit表現！）
    // ※ main の空白画素にだけ優しいドット光を描く（αは strictly 255/0！）
    for (let y = 17; y <= 43; y++) {
      const s = (y - 17) / 26;
      const hw = 11.5 + s * 6.0;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = Math.abs(x - cx) / hw;
        const intensity = (1 - nx * nx * 0.75) * (1 - s * 0.52) * (0.48 + glow * 0.34);
        if (bayer(x, y) < intensity * 0.78) {
          const i = y * N + x;
          if (!main[i]) {
            main[i] = y < 25 || (intensity > 0.52 && ((x + y) & 1) === 0) ? C.L2 : (s < 0.55 ? C.L1 : C.L0);
          }
        }
      }
    }

    // 4. 光を浴びてふわりと揺れる元気な若葉（くるんと上向きに開く双葉＋ちび新芽）
    part(() => {
      const tipX = cx + leafSway * 0.85;
      // しなる細い緑茎
      cap(cx, 44, tipX, 36.2, 1.6, 1.15, (x, y, ex) => ex < -0.3 ? C.G3 : C.G1);
      // 左の若葉（斜め上へ開く丸い葉っぱ）
      const lx = tipX - 5.6, ly = 33.2 - leafSway * 0.28;
      cap(tipX - 0.5, 36.2, lx - 1.5, ly - 1.2, 2.2, 3.3, (x, y, ex, ey) => {
        if (ey < -1.8) return glow > 0.4 ? C.L2 : C.G4;
        if (ey < -0.3) return C.G3;
        if (ey > 1.4) return C.G0;
        return C.G2;
      });
      seg(tipX - 1.2, 36.0, lx - 2.2, ly - 0.6, C.G1);
      // 右の若葉（斜め上へ開く丸い葉っぱ）
      const rx = tipX + 5.6, ry = 33.2 + leafSway * 0.28;
      cap(tipX + 0.5, 36.2, rx + 1.5, ry - 1.2, 2.2, 3.3, (x, y, ex, ey) => {
        if (ey < -1.8) return glow > 0.4 ? C.L2 : C.G4;
        if (ey < -0.3) return C.G3;
        if (ey > 1.4) return C.G0;
        return C.G2;
      });
      seg(tipX + 1.2, 36.0, rx + 2.2, ry - 0.6, C.G1);
      // 真ん中の小さな芽先
      oval(tipX, 33.0, 1.7, 2.4, C.G4);
      px(tipX, 31.8, C.L2);
    }, C.K, 1);

    // 5. 上部の白い円形LEDリングライト（輪っか灯の主役！）
    part(() => {
      const ry = 5.8, rx = 17.6, cy = 13.8;
      for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > 1.04 || d < 0.58) continue;
          // 下面の厚みリング（白いアルミ枠）
          if (d >= 0.72 && d <= 0.94 && dy > -0.1) {
            px(x, y, glow > 0.5 ? C.W2 : C.L2);
          } else if (dy < -0.2) {
            px(x, y, dx < 0.2 ? C.W2 : C.W1);
          } else {
            px(x, y, d > 0.95 ? C.W0 : C.L1);
          }
        }
      }
      // リング下面のふんわり桃白い発光ディフューザー弧
      for (let x = cx - 12; x <= cx + 12; x++) {
        const u = (x - cx) / 12.5;
        if (Math.abs(u) <= 1) {
          const ly = Math.round(cy + Math.sqrt(1 - u * u) * 3.8);
          px(x, ly, glow > 0.45 ? C.W2 : C.L2);
          if (glow > 0.35 && (x & 1) === 0) px(x, ly + 1, C.L0);
        }
      }
      // リングの小さなタッチ電源インジケータ点
      px(cx + 13, cy + 1, glow > 0.5 ? C.L2 : C.L0);
    }, C.K, 1);

    // 6. 光の中を漂う小さな桃白い光の粒（2粒）
    for (let i = 0; i < 2; i++) {
      const p = ((t + i * 24) % 48) / 48;
      const gx = Math.round(cx + (i === 0 ? -6.5 : 6.5) + Math.sin(p * Math.PI * 2) * 2.0);
      const gy = Math.round(21 + p * 16);
      if (!main[gy * N + gx]) {
        main[gy * N + gx] = C.L2;
        if (p > 0.25 && p < 0.75) main[(gy - 1) * N + gx] = C.L1;
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_plant_grow_lamp_16bit;
},
function(){
const hot_chestnut_latte_cup_16bit = (() => {
  // 栗クリーム絞りのマロンラテ　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#241620",
    M0: "#2e191b", M1: "#542d24", M2: "#824936", M3: "#b36d4f", M4: "#db9972", M5: "#ffe0c7",
    B0: "#c99f77", B1: "#f0d4b0",
    C0: "#5e3e28", C1: "#8f6544", C2: "#ba8e63", C3: "#dec094", C4: "#f5e3c1", C5: "#fff6e0",
    N0: "#522812", N1: "#945220", N2: "#cf8738", N3: "#f7c768", N4: "#fff2c9",
    F0: "#ccb295", F1: "#f2e4ce",
    S0: "#9189ab", S1: "#ebe9f7", S2: "#ffffff"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y, ex, ey, w, t) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const MUG = [C.M0, C.M1, C.M2, C.M3, C.M4];
  const CREAM = [C.C0, C.C1, C.C2, C.C3, C.C4, C.C5];
  function pick(ramp, l) {
    const i = Math.floor(l * (ramp.length - 1));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    const cx = 30.5;

    // 1. マグカップの丸い持ち手（右側）
    part(() => {
      const hpts = [
        [45, 38], [52.5, 38.5], [55.2, 43.0], [54.5, 49.0], [50.2, 53.0], [43.5, 53.2]
      ];
      for (let i = 0; i < hpts.length - 1; i++) {
        const p = hpts[i], q = hpts[i + 1];
        cap(p[0], p[1], q[0], q[1], 2.7, 2.5, (x, y, ex, ey, w) => {
          const l = (-0.4 * ex - 0.8 * ey) / (w || 1) * 0.45 + 0.52;
          return pick(MUG, l, x, y);
        });
      }
      seg(48, 39.2, 53.5, 42.5, C.M4);
      seg(48, 53.2, 52.5, 51.0, C.M0);
    }, C.K, 1);

    // 2. 温かな茶色の陶器マグ本体
    part(() => {
      // 小さな下縁ソーサー影リム
      oval(cx, 57.6, 12.8, 3.0, C.M0);
      for (let y = 34; y <= 57; y++) {
        const v = (y - 34) / 23;
        const hw = 16.0 - Math.pow(v, 1.55) * 3.6;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const nu = (x - cx) / hw;
          let l = 0.56 - nu * 0.46 - v * 0.16;
          // 陶器のツヤ縦ハイライト
          if (nu > -0.62 && nu < -0.36 && v > 0.12 && v < 0.86) l += 0.34;
          // 下の方に入った温かなベージュ帯アクセント
          let col;
          if (y === 47 || y === 48) {
            col = nu < -0.15 ? C.B1 : C.B0;
          } else {
            col = pick(MUG, l, x, y);
          }
          px(x, y, col);
        }
      }
      // ぷっくり丸いツヤハイライト細線
      seg(19.5, 40, 20.5, 51, C.M5);
      // ベージュ帯の中央に可愛い小さな栗アイコン飾り
      oval(cx, 47.5, 2.5, 2.2, C.M2);
      px(cx - 0.5, 46.8, C.M4);
      px(cx, 45.2, C.M1);
      // マグの口縁リング（内側に温かなラテフォームが覗く）
      oval(cx, 34.4, 16.2, 4.4, (x, y) => {
        const dx = (x - cx) / 16.2, dy = (y - 34.4) / 4.4;
        if (Math.hypot(dx, dy) > 0.88) return dy > 0.1 ? C.M1 : C.M4;
        return dy < 0 ? C.F1 : C.F0;
      });
    }, C.K, 1);

    // 3. 渦巻き状に美しく絞られたベージュの栗クリーム（モンブラン風ソフト渦！）
    const tiers = [
      { y: 33.2, rx: 14.5, ry: 4.5, off: 0 },
      { y: 28.5, rx: 11.4, ry: 3.9, off: 0.6 },
      { y: 24.1, rx: 8.2, ry: 3.4, off: -0.5 },
      { y: 20.0, rx: 4.8, ry: 2.8, off: 0.3 }
    ];
    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i];
      part(() => {
        oval(cx + tr.off, tr.y, tr.rx, tr.ry, (x, y) => {
          const dx = (x - (cx + tr.off)) / tr.rx;
          const dy = (y - tr.y) / tr.ry;
          // 口金から絞った渦巻き斜め筋（立体のうねり！）
          const flute = Math.sin((dx * 5.2 + dy * 1.4) + i * 1.1);
          let l = 0.56 - dx * 0.34 - dy * 0.24 + flute * 0.2;
          if (dy > 0.55) l -= 0.22;
          if (dy < -0.35 && dx < 0.25) l += 0.18;
          return pick(CREAM, l, x, y);
        });
        // 渦の谷にそっと落ちるツヤ筋
        seg(cx + tr.off - tr.rx * 0.55, tr.y - tr.ry * 0.35, cx + tr.off - tr.rx * 0.1, tr.y - tr.ry * 0.55, C.C5);
      }, C.K, 1);
    }
    // くるりと可愛く曲がったクリーム頂点のツノ
    part(() => {
      cap(cx + 0.5, 19.8, cx + 2.4, 16.0, 3.0, 0.85, (x, y, ex, ey) => {
        if (ex < -0.7 || ey < -0.5) return C.C5;
        return ex > 0.8 ? C.C1 : C.C3;
      });
    }, C.K, 1);

    // 4. 艶やかに光る栗粒（キャンディマロンのかけら＆ちょこんと半粒栗）
    const bits = [
      [22.5, 31.5, 2.2, 1.7],
      [33.5, 29.5, 2.4, 1.8],
      [26.5, 24.8, 2.0, 1.6],
      [36.5, 25.6, 1.7, 1.4],
      [39.5, 32.0, 1.9, 1.5]
    ];
    const sheen = (t % 24) / 24;
    for (let i = 0; i < bits.length; i++) {
      const [bx, by, brx, bry] = bits[i];
      part(() => {
        oval(bx, by, brx, bry, (x, y) => {
          const dx = x - bx, dy = y - by;
          if (dx + dy < -0.6) return C.N3;
          if (dx + dy > 0.8) return C.N0;
          return C.N2;
        });
        px(bx - 0.5, by - 0.5, (i === Math.floor(sheen * bits.length)) ? C.N4 : C.N3);
      }, C.K, 1);
    }

    // 5. クリームの頂点から細く温かな湯気がふわりと昇る！
    const mist = [];
    for (let k = 0; k < 13; k++) {
      const cyc = ((k - Math.floor(t * 0.52) + 48) % 12);
      if (cyc >= 9) continue;
      const mx = Math.round(cx + 2.2 + Math.sin(k * 0.52 - ph * 2) * (1.2 + k * 0.14));
      const my = Math.round(14.5 - k * 0.72);
      if (my >= 5 && my <= N - 6) {
        mist.push([mx, my]);
        if (k < 6 && cyc > 1 && cyc < 8) mist.push([mx + 1, my]);
      }
    }
    // 細く繊細な白湯気のソフト縁取り
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + dx, ny = my + dy;
        if (nx > 4 && ny > 4 && nx < N - 5 && ny < N - 5 && !main[ny * N + nx]) {
          main[ny * N + nx] = C.S0;
        }
      }
    }
    for (const [mx, my] of mist) {
      main[my * N + mx] = (my < 10) ? C.S1 : C.S2;
    }

    // 栗粒の小さなきらり光点
    if (t >= 18 && t <= 28) {
      const tw = Math.sin((t - 18) / 10 * Math.PI);
      if (tw > 0.45) {
        const gx = 33, gy = 29;
        main[gy * N + gx] = C.N4;
        if (tw > 0.78) {
          main[gy * N + gx - 1] = C.C5;
          main[gy * N + gx + 1] = C.C5;
          main[(gy - 1) * N + gx] = C.C5;
          main[(gy + 1) * N + gx] = C.C5;
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_chestnut_latte_cup_16bit;
},
function(){
const purple_allium_sphere_16bit = (() => {
  // 紫のまんまる花火花アリウム　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#20152b",
    G0: "#173d2a", G1: "#296b41", G2: "#4ca356", G3: "#8bd474", G4: "#c7f2a8",
    B0: "#997f66", B1: "#cfb89c", B2: "#f0dfc4",
    P0: "#2e144a", P1: "#52237a", P2: "#803eb3", P3: "#b068de", P4: "#dba1f7", P5: "#fbe0ff",
    C0: "#ffe08c", C1: "#fff8db"
  };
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y, ex, ey, w, t) : c);
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // フィボナッチ螺旋で球面にぎっしり配置した小星花（決定論・均一！）
  const FLORETS = [];
  const GOLDEN = 2.3999632;
  for (let i = 0; i < 34; i++) {
    const r = Math.sqrt((i + 0.6) / 34) * 13.8;
    const a = i * GOLDEN;
    FLORETS.push([Math.cos(a) * r, Math.sin(a) * r, (i % 3) * 0.45]);
  }
  // 外縁に花火っぽく飛び出す星小花リング
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2 + 0.12;
    FLORETS.push([Math.cos(a) * 14.3, Math.sin(a) * 14.3, a]);
  }

  const PURP = [C.P0, C.P1, C.P2, C.P3, C.P4, C.P5];

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    // 風に吹かれてぽよんと優雅に左右へ揺れる（頭ほどしなやかに遅れて揺れる）
    const sway = Math.sin(ph) * 4.8;
    const headLag = Math.sin(ph - 0.35) * 1.4;
    const bx = 34, by = 58.0;
    const hx = bx + sway + headLag;
    const hy = 25.0 + Math.abs(Math.sin(ph)) * 0.9;

    // 1. 細い真っ直ぐな緑の茎（根元は固定し、上でしなやかにしなる）
    part(() => {
      let px0 = bx, py0 = by;
      for (let i = 1; i <= 14; i++) {
        const s = i / 14;
        const bend = s * s;
        const nx = bx + (sway + headLag * 0.6) * bend;
        const ny = by - s * 22.0;
        cap(px0, py0, nx, ny, 2.1 - s * 0.4, 2.0 - s * 0.4, (x, y, ex) => {
          return ex < -0.5 ? C.G3 : ex > 0.7 ? C.G0 : C.G2;
        });
        px0 = nx; py0 = ny;
      }
      // アリウム特有の乾いた小さな花包（球体の付け根飾り）
      oval(px0, py0 + 1.0, 3.6, 2.1, C.B1);
      px(px0 - 2, py0 + 2, C.B0);
      px(px0 + 2, py0 + 2, C.B2);
    }, C.K, 1);

    // 2. 根元にすっと広がる細長い緑の葉っぱ（2枚＋奥1枚）
    part(() => {
      const lSway = sway * 0.18;
      // 左のアーチ葉
      let x0 = bx - 0.5, y0 = by;
      for (let i = 1; i <= 8; i++) {
        const s = i / 8;
        const nx = bx - 1.0 - s * 14.5 + lSway * s;
        const ny = by - Math.sin(s * Math.PI * 0.85) * 8.5 + s * 1.2;
        cap(x0, y0, nx, ny, 2.4 * (1 - s * 0.68), 2.1 * (1 - s * 0.68), (x, y, ex, ey) => ey < -0.4 ? C.G3 : ey > 0.7 ? C.G0 : C.G2);
        x0 = nx; y0 = ny;
      }
      // 右のアーチ葉
      x0 = bx + 0.5; y0 = by;
      for (let i = 1; i <= 8; i++) {
        const s = i / 8;
        const nx = bx + 1.0 + s * 14.5 + lSway * s;
        const ny = by - Math.sin(s * Math.PI * 0.85) * 7.8 + s * 1.4;
        cap(x0, y0, nx, ny, 2.4 * (1 - s * 0.68), 2.1 * (1 - s * 0.68), (x, y, ex, ey) => ey < -0.4 ? C.G3 : ey > 0.7 ? C.G0 : C.G1);
        x0 = nx; y0 = ny;
      }
      // 根元をまとめるちび葉先
      oval(bx, by - 0.5, 3.0, 2.2, C.G2);
      px(bx - 1, by - 1, C.G4);
    }, C.K, 1);

    // 3. 紫色の極小花がぎっしり球形に咲く花火花アリウム！
    part(() => {
      // 下地の丸い深い紫球（隙間から濃い影が見えて立体感MAX！）
      oval(hx, hy, 13.8, 13.5, (x, y) => {
        const dx = (x - hx) / 13.8, dy = (y - hy) / 13.5;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const l = -0.45 * dx - 0.55 * dy + 0.7 * z;
        return l < 0.25 ? C.P0 : l < 0.65 ? C.P1 : C.P2;
      });

      // ぎっしり咲き誇る星形の極小花ひとつひとつ！
      for (let i = 0; i < FLORETS.length; i++) {
        const [ox, oy, ang] = FLORETS[i];
        const fx = hx + ox;
        const fy = hy + oy;
        const d = Math.hypot(ox, oy) / 14.5;
        const l = Math.max(0, Math.min(1, 0.56 - (ox / 14) * 0.52 - (oy / 14) * 0.52 + (1 - d) * 0.22));
        const cIdx = Math.max(1, Math.min(5, Math.floor(l * 5.2)));
        const tipCol = PURP[cIdx];
        const midCol = PURP[Math.max(0, cIdx - 1)];

        // 5弁っぽい星花ドット（花火の放射感！）
        px(fx, fy, l > 0.62 ? C.C1 : l > 0.42 ? C.C0 : C.P0);
        for (let k = 0; k < 5; k++) {
          const pa = ang + k / 5 * Math.PI * 2;
          px(fx + Math.cos(pa) * 1.4, fy + Math.sin(pa) * 1.4, tipCol);
          if (d > 0.72) {
            px(fx + Math.cos(pa) * 2.2, fy + Math.sin(pa) * 2.2, midCol);
          }
        }
      }
      // 冠部のふわっと輝く花粉・ハイライト粒
      for (const [gx, gy] of [[-5, -7], [-2, -9], [-8, -2], [-4, -3], [2, -8]]) {
        px(hx + gx, hy + gy, C.P5);
      }
    }, C.K, 1);

    // 4. 風に乗って揺れる小さな花びら・花粉のきらめき（2粒）
    for (let i = 0; i < 2; i++) {
      const p = ((t + i * 24) % 48) / 48;
      const sx = Math.round(hx + (i === 0 ? 15 : -15) + Math.sin(p * Math.PI * 2) * 3.5);
      const sy = Math.round(hy - 4 + p * 12);
      if (sx >= 5 && sx <= N - 6 && sy >= 5 && sy <= N - 6 && !main[sy * N + sx]) {
        main[sy * N + sx] = i === 0 ? C.P5 : C.C1;
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return purple_allium_sphere_16bit;
}
]);
