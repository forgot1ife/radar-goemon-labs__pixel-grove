window.pixelBatch("7071-mono",[
function(){
const arctic_fishing_cabins_mono = (() => {
  // 雪山の麓に並ぶ赤い漁師小屋　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 角丸タイル（四辺に12pxの透明余白、132x132・84.6%）
  const TX0 = 12, TY0 = 12, TX1 = 143, TY1 = 143, RAD = 14;
  function tileDist(x, y) {
    const cx = Math.max(TX0 + RAD, Math.min(TX1 - RAD, x));
    const cy = Math.max(TY0 + RAD, Math.min(TY1 - RAD, y));
    return Math.hypot(x - cx, y - cy) - RAD;
  }
  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < TX0 + 3 || y < TY0 + 3 || x > TX1 - 3 || y > TY1 - 3) return;
    if (tileDist(x, y) > -3) return;
    main[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        setPx(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n);
      const y = Math.round(ay + (by - ay) * i / n);
      if (w <= 1) setPx(x, y, c);
      else rect(x, y, w, w, c);
    }
  }

  // 雪山の稜線プロファイル
  function ridgeY(x) {
    const u = x - TX0;
    const peaks = [
      [20, 48, 30],
      [58, 30, 38],
      [98, 22, 42],
      [126, 46, 30]
    ];
    let y = 76;
    for (const [px, py, sp] of peaks) {
      const h = (76 - py) * Math.max(0, 1 - Math.abs(u - px) / sp);
      y = Math.min(y, 76 - h);
    }
    return y + Math.sin(u * 0.25) * 1.4;
  }

  // 尾根の影面か光面かを分ける
  const peakCrests = [32, 70, 110, 138];
  function mountainShade(x, y, ry) {
    let bestC = peakCrests[0], bestD = 999;
    for (const c of peakCrests) {
      const d = Math.abs(x - c);
      if (d < bestD) { bestD = d; bestC = c; }
    }
    const rightSlope = x > bestC;
    const dy = y - ry;
    if (dy < 2) return K;
    if (!rightSlope) {
      // 光が当たる白い雪面（細かな亀裂の線だけ入れる）
      if ((x + y * 2) % 19 === 0 && dy > 6 && bayer(x, y) < 0.3) return K;
      return bayer(x, y) < 0.08 ? K : W;
    }
    // 影側の版画ハッチング
    const hatch = ((((x - y) % 4) + 4) % 4 === 0);
    if (dy < 16) return (hatch || bayer(x, y) < 0.38) ? K : W;
    return (hatch || ((((x + y) % 7) + 7) % 7 === 0) || bayer(x, y) < 0.62) ? K : W;
  }

  // 1) 空・雪山・海面の土台描画
  for (let y = TY0; y <= TY1; y++) {
    for (let x = TX0; x <= TX1; x++) {
      const d = tileDist(x, y);
      if (d > 0.3) continue;
      if (d > -3.1) { main[y * N + x] = K; continue; }
      const ry = ridgeY(x);
      if (y < ry) {
        // 極地の夜空（上ほど濃い網点、下は薄い）
        const v = (y - TY0) / 58;
        const dens = 0.90 - v * 0.36;
        main[y * N + x] = bayer(x, y) < dens ? K : W;
      } else if (y < 92) {
        // 麓の雪原・山肌
        if (y < 76) main[y * N + x] = mountainShade(x, y, ry);
        else {
          const shore = (y - 76) / 16;
          const dens = shore > 0.72 ? 0.55 : 0.14 + shore * 0.1;
          main[y * N + x] = bayer(x, y) < dens ? K : W;
        }
      } else {
        // 暗い極海のベース（水平の版画波筋）
        const v = (y - 92) / 51;
        const band = ((y % 4) === 0) ? 0.25 : 0;
        const dens = Math.min(0.92, 0.72 + v * 0.18 + band * 0.2);
        main[y * N + x] = bayer(x, y) < dens ? K : W;
      }
    }
  }

  // 岸辺の岩棚と雪縁
  for (let x = TX0 + 3; x <= TX1 - 3; x++) {
    const sy = Math.round(90 + Math.sin(x * 0.14) * 2.2);
    setPx(x, sy - 1, W);
    setPx(x, sy, K);
    setPx(x, sy + 1, K);
    if (hash(x >> 1, sy) > 0.65) {
      setPx(x, sy + 2, K);
      setPx(x + 1, sy + 2, W);
    }
  }

  // 2) 高床式の赤い漁師小屋（3棟）
  const cabins = [
    { x: 26, y: 69, w: 30, h: 20, roof: 11, lit: [[32, 76, 6, 6], [44, 76, 6, 6]] },
    { x: 61, y: 62, w: 36, h: 26, roof: 13, lit: [[67, 71, 7, 7], [83, 71, 7, 7], [75, 79, 6, 9]] },
    { x: 102, y: 71, w: 28, h: 18, roof: 10, lit: [[107, 77, 6, 6], [118, 77, 6, 6]] }
  ];

  // 桟橋・高床の支柱
  for (const c of cabins) {
    const legY = c.y + c.h;
    for (let lx = c.x + 2; lx <= c.x + c.w - 3; lx += 7) {
      rect(lx, legY, 3, 100 - legY, K);
      line(lx, legY, lx, 98, W, 1);
    }
    // 縁のデッキ板
    rect(c.x - 3, legY - 1, c.w + 6, 3, K);
    line(c.x - 2, legY - 1, c.x + c.w + 1, legY - 1, W, 1);
  }
  // 小屋同士をつなぐ細い桟橋
  rect(55, 89, 8, 3, K);
  line(55, 89, 62, 89, W, 1);
  rect(96, 89, 8, 3, K);
  line(96, 89, 103, 89, W, 1);

  // 小屋本体（縦板張りの濃い版画調）
  for (const c of cabins) {
    // 煙突
    rect(c.x + c.w - 9, c.y - c.roof - 5, 5, 11, K);
    line(c.x + c.w - 8, c.y - c.roof - 4, c.x + c.w - 8, c.y - c.roof + 2, W, 1);

    // 外壁（濃い赤を表す縦ハッチ＋網点）
    rect(c.x, c.y, c.w, c.h, (x, y) => {
      if (x === c.x || x === c.x + c.w - 1 || y === c.y + c.h - 1) return K;
      if ((x - c.x) % 4 === 0) return K;
      return bayer(x, y) < 0.68 ? K : W;
    });
    // 白い木枠のトリム（北欧小屋らしい縁取り）
    rect(c.x, c.y, 2, c.h, W);
    rect(c.x + c.w - 2, c.y, 2, c.h, W);

    // 切妻屋根（厚い雪を乗せたコントラスト）
    const mx = c.x + c.w * 0.5;
    for (let dy = 0; dy <= c.roof; dy++) {
      const span = Math.round((dy / c.roof) * (c.w * 0.5 + 4));
      const ry = c.y - c.roof + dy;
      for (let x = Math.round(mx - span); x <= Math.round(mx + span); x++) {
        if (Math.abs(x - mx) >= span - 1.5 || dy === c.roof) setPx(x, ry, K);
        else if (dy < 6) setPx(x, ry, W); // 積もった雪
        else setPx(x, ry, bayer(x, ry) < 0.16 ? K : W);
      }
    }
    // 軒下影
    line(c.x - 3, c.y + 1, c.x + c.w + 2, c.y + 1, K, 2);

    // 灯った格子窓（白い光＋細い黒の十字枠）
    for (const [wx, wy, ww, wh] of c.lit) {
      rect(wx - 1, wy - 1, ww + 2, wh + 2, K);
      rect(wx, wy, ww, wh, W);
      line(wx + Math.floor(ww / 2), wy, wx + Math.floor(ww / 2), wy + wh - 1, K, 1);
      line(wx, wy + Math.floor(wh / 2), wx + ww - 1, wy + Math.floor(wh / 2), K, 1);
    }
  }

  // 外枠の丸角境界をもう一度引き締める
  for (let y = TY0; y <= TY1; y++) {
    for (let x = TX0; x <= TX1; x++) {
      const d = tileDist(x, y);
      if (d <= 0.3 && d > -3.1) main[y * N + x] = K;
    }
  }

  base.set(main);

  // 星と映り込みの定義
  const stars = [
    [28, 26, 0.0], [45, 21, 1.4], [69, 19, 2.7], [86, 25, 4.1],
    [118, 24, 5.0], [131, 31, 1.9], [40, 35, 3.2]
  ];
  const reflections = [
    { x: 35, w: 6, ph: 0.2 }, { x: 47, w: 6, ph: 1.5 },
    { x: 70, w: 8, ph: 0.9 }, { x: 86, w: 7, ph: 2.3 },
    { x: 110, w: 6, ph: 3.1 }, { x: 121, w: 6, ph: 4.4 }
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = t / 48 * Math.PI * 2;
    main.set(base);

    // 瞬く星
    for (const [sx, sy, ph] of stars) {
      const b = 0.5 + 0.5 * Math.sin(ang * 2 + ph);
      setPx(sx, sy, W);
      if (b > 0.55) {
        setPx(sx - 1, sy, W); setPx(sx + 1, sy, W);
        setPx(sx, sy - 1, W); setPx(sx, sy + 1, W);
      }
      if (b > 0.85) {
        setPx(sx - 2, sy, W); setPx(sx + 2, sy, W);
        setPx(sx, sy - 2, W); setPx(sx, sy + 2, W);
      }
    }

    // 煙突から流れる小さな白い煙
    for (let i = 0; i < 6; i++) {
      const life = ((t / 48) + i / 6) % 1;
      const sy = 44 - life * 19;
      const sx = 89 + life * 14 + Math.sin(ang + i * 1.4) * 2.2;
      const r = 1.6 + Math.sin(life * Math.PI) * 2.2;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d < r && bayer(Math.round(sx + dx), Math.round(sy + dy)) < (1 - life * 0.65)) {
            setPx(sx + dx, sy + dy, W);
          }
        }
      }
    }

    // 極海に揺らぐ灯りの映り込み（水平に細かくちぎれて輝く）
    for (const rf of reflections) {
      for (let y = 95; y <= 136; y++) {
        const depth = (y - 95) / 41;
        if (((y - 95) % 3) === 2) continue;
        const sway = Math.sin(ang + y * 0.34 + rf.ph) * (1.8 + depth * 3.8);
        const half = Math.max(1, rf.w * (0.65 - depth * 0.38) + Math.sin(ang * 2 + y * 0.5) * 1.1);
        for (let x = Math.round(rf.x + sway - half); x <= Math.round(rf.x + sway + half); x++) {
          const u = Math.abs(x - (rf.x + sway)) / (half + 0.5);
          if (bayer(x, y) < (1 - u * 0.72) * (0.95 - depth * 0.52)) {
            setPx(x, y, W);
          }
        }
      }
    }

    // 海面の白い細波ハイライト
    for (let i = 0; i < 8; i++) {
      const wy = 98 + i * 5;
      const wx = 20 + ((i * 23 + Math.round(Math.sin(ang + i) * 7)) % 102);
      const len = 6 + (i % 3) * 3;
      line(wx, wy, wx + len, wy, W, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return arctic_fishing_cabins_mono;
},
function(){
const surgical_scrub_brush_mono = (() => {
  // 手洗い用の滅菌スクラブブラシ　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n;
      const y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // 接地影（斜めの柔らかい網点）
  for (let y = 118; y <= 134; y++) {
    for (let x = 22; x <= 134; x++) {
      const dx = (x - 78) / 54, dy = (y - 126) / 8;
      const r2 = dx * dx + dy * dy;
      if (r2 < 1 && bayer(x, y) < (1 - r2) * 0.48) main[y * N + x] = K;
    }
  }

  // スクラブブラシ（アイソメトリック3/4角度）
  // 頂点定義: 上面スポンジ -> 中央ベース台 -> 下部ブラシ毛面
  const T = [62, 46], R = [129, 71], F = [89, 95], L = [25, 69];
  const spDepth = 20;
  const bdDepth = 9;
  const brDepth = 18;

  // 下部：白い細かなブラシ毛群（密な縦彫りライン）
  part(() => {
    const bl = [L[0], L[1] + spDepth + bdDepth];
    const bf = [F[0], F[1] + spDepth + bdDepth];
    const br = [R[0], R[1] + spDepth + bdDepth];
    poly([bl, bf, [bf[0], bf[1] + brDepth], [bl[0], bl[1] + brDepth]], (x, y) => {
      const u = (x - bl[0]) / (bf[0] - bl[0]);
      const baseY = bl[1] + u * (bf[1] - bl[1]);
      const v = (y - baseY) / brDepth;
      // 束状の白いブラシ毛を細い黒筋で区切る
      const bristle = ((x % 3) === 0) || (v < 0.16 && bayer(x, y) < 0.65);
      return bristle ? K : W;
    });
    poly([bf, br, [br[0], br[1] + brDepth], [bf[0], bf[1] + brDepth]], (x, y) => {
      const u = (x - bf[0]) / (br[0] - bf[0]);
      const baseY = bf[1] + u * (br[1] - bf[1]);
      const v = (y - baseY) / brDepth;
      // 影側の毛面は2pxおきに濃い筋と網点
      const bristle = ((x % 2) === 0) || (v < 0.25 && bayer(x, y) < 0.85) || bayer(x, y) < 0.35;
      return bristle ? K : W;
    });
    // 毛先下の小さなギザギザ
    for (let x = bl[0] + 2; x < bf[0]; x += 4) {
      const u = (x - bl[0]) / (bf[0] - bl[0]);
      const y = bl[1] + u * (bf[1] - bl[1]) + brDepth;
      px(x, y + 1, K);
    }
    for (let x = bf[0] + 2; x < br[0]; x += 4) {
      const u = (x - bf[0]) / (br[0] - bf[0]);
      const y = bf[1] + u * (br[1] - bf[1]) + brDepth;
      px(x, y + 1, K);
    }
  }, 2);

  // 中央：医療用プラスチックの枠台（白くて清潔なエッジ）
  part(() => {
    const ml = [L[0] - 2, L[1] + spDepth];
    const mf = [F[0], F[1] + spDepth];
    const mr = [R[0] + 2, R[1] + spDepth];
    poly([ml, mf, [mf[0], mf[1] + bdDepth], [ml[0], ml[1] + bdDepth]], (x, y) => {
      const u = (x - ml[0]) / (mf[0] - ml[0]);
      const by = ml[1] + u * (mf[1] - ml[1]);
      const v = (y - by) / bdDepth;
      if (v < 0.28) return W;
      return bayer(x, y) < 0.18 + v * 0.22 ? K : W;
    });
    poly([mf, mr, [mr[0], mr[1] + bdDepth], [mf[0], mf[1] + bdDepth]], (x, y) => {
      const u = (x - mf[0]) / (mr[0] - mf[0]);
      const by = mf[1] + u * (mr[1] - mf[1]);
      const v = (y - by) / bdDepth;
      if (v < 0.22) return W;
      return bayer(x, y) < 0.48 + v * 0.25 ? K : W;
    });
    // 滑り止めの縦溝
    for (let i = 1; i <= 5; i++) {
      const u = i / 6;
      const gx = ml[0] + u * (mf[0] - ml[0]);
      const gy = ml[1] + u * (mf[1] - ml[1]);
      line(gx, gy + 2, gx, gy + bdDepth - 2, K, 1);
    }
  }, 2);

  // 上部：青いスポンジ層（濃い網点＋ランダム気泡の白抜き＆黒孔）
  function spongeTex(x, y, baseDens) {
    const cell = hash(Math.floor(x / 4), Math.floor(y / 4));
    if (cell > 0.86 && ((x % 4 === 1) || (x % 4 === 2)) && ((y % 4 === 1) || (y % 4 === 2))) return K;
    if (cell < 0.11 && (x % 4 === 2) && (y % 4 === 2)) return W;
    return bayer(x, y) < baseDens ? K : W;
  }

  part(() => {
    // 左側面
    poly([L, F, [F[0], F[1] + spDepth], [L[0], L[1] + spDepth]], (x, y) => {
      const u = (x - L[0]) / (F[0] - L[0]);
      const by = L[1] + u * (F[1] - L[1]);
      const v = (y - by) / spDepth;
      return spongeTex(x, y, 0.36 + v * 0.24);
    });
    // 右側面（濃い陰）
    poly([F, R, [R[0], R[1] + spDepth], [F[0], F[1] + spDepth]], (x, y) => {
      const u = (x - F[0]) / (R[0] - F[0]);
      const by = F[1] + u * (R[1] - F[1]);
      const v = (y - by) / spDepth;
      const hatch = ((((x + y) % 5) + 5) % 5 === 0) && v > 0.2;
      return hatch ? K : spongeTex(x, y, 0.58 + v * 0.22);
    });
    // 上面（明るいスポンジ天面）
    poly([T, R, F, L], (x, y) => {
      const u = (x - L[0]) / (R[0] - L[0]);
      return spongeTex(x, y, 0.18 + u * 0.16);
    });
    // 稜線ハイライトと引き締め
    line(L[0] + 2, L[1], F[0], F[1] - 1, W, 1);
    line(F[0], F[1], F[0], F[1] + spDepth, K, 2);
    line(L[0], L[1], F[0], F[1], K, 1);
    line(F[0], F[1], R[0], R[1], K, 1);
  }, 3);

  base.set(main);

  // 浮かび上がる清潔な泡の設定
  const bubbles = [
    { bx: 52, by: 54, r: 8.2, rise: 26, ph: 0.00 },
    { bx: 78, by: 57, r: 6.4, rise: 29, ph: 0.22 },
    { bx: 102, by: 60, r: 7.2, rise: 25, ph: 0.45 },
    { bx: 63, by: 48, r: 5.0, rise: 22, ph: 0.65 },
    { bx: 88, by: 50, r: 8.6, rise: 26, ph: 0.80 },
    { bx: 39, by: 65, r: 5.5, rise: 20, ph: 0.33 },
    { bx: 117, by: 67, r: 4.8, rise: 19, ph: 0.57 }
  ];

  function drawBubble(cx, cy, r) {
    if (r < 1.6) return;
    oval(cx, cy, r + 1.1, r + 1.1, K);
    oval(cx, cy, r - 0.5, r - 0.5, (x, y) => {
      const u = (x - cx) / r, v = (y - cy) / r;
      if (u > 0.25 && v > 0.25 && bayer(x, y) < 0.38) return K;
      return W;
    });
    // 左上の光沢ハイライト
    px(cx - r * 0.4, cy - r * 0.4, W);
    if (r >= 5) {
      px(cx - r * 0.25, cy - r * 0.52, W);
      px(cx - r * 0.52, cy - r * 0.2, K);
    }
  }

  function drawPop(cx, cy, prog) {
    const r = 3 + prog * 6;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.3;
      const dx = Math.cos(a), dy = Math.sin(a);
      line(cx + dx * (r * 0.55), cy + dy * (r * 0.55), cx + dx * r, cy + dy * r, K, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36;
    main.set(base);
    cur = main;

    // ブラシ天面の密着したもこもこ泡だまり
    part(() => {
      const sway = Math.sin(p * Math.PI * 2);
      oval(58, 56 + sway * 0.6, 13, 6.5, W);
      oval(75, 59 - sway * 0.6, 15, 7.2, W);
      oval(93, 64 + sway * 0.5, 11, 5.8, W);
      oval(68, 52 + sway * 0.5, 10, 5.5, W);
    }, 2);

    // 弾けて昇る泡
    for (const b of bubbles) {
      const life = (p + b.ph) % 1;
      const sway = Math.sin(life * Math.PI * 2 + b.ph * 8) * 3.5;
      const cx = b.bx + sway;
      const cy = b.by - life * b.rise;
      if (life < 0.80) {
        const s = life < 0.14 ? life / 0.14 : (1.0 - Math.max(0, life - 0.65) * 0.5);
        drawBubble(cx, cy, b.r * Math.min(1, s + 0.18));
      } else {
        drawPop(cx, cy, (life - 0.80) / 0.20);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return surgical_scrub_brush_mono;
},
function(){
const crafting_anvil_blueprint_mono = (() => {
  // 設計図を解放する青写真巻物UI　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) px(i, j, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const t = Math.max(0, 1 - Math.abs(i) / r);
        const w = Math.floor(t * t * r * 0.28);
        for (let d = -w; d <= w; d++) {
          px(cx + i, cy + d, W);
          px(cx + d, cy + i, W);
        }
      }
      const d = Math.floor(r * 0.48);
      for (let i = -d; i <= d; i++) {
        px(cx + i, cy + i, W);
        px(cx + i, cy - i, W);
      }
    }, 2);
  }

  function drawRoll(rx, ry, h, side) {
    part(() => {
      rect(rx - 9, ry, 18, h, (x, y) => {
        const u = (x - (rx - 9)) / 18;
        const shade = Math.abs(u - 0.35) * 0.95 + 0.14;
        if (side > 0 && u > 0.6) return bayer(x, y) < Math.min(0.9, shade + 0.25) ? K : W;
        return bayer(x, y) < Math.min(0.85, shade) ? K : W;
      });
      // 巻物の上端と下端の渦巻きキャップ
      oval(rx, ry, 9, 4.6, (x, y) => bayer(x, y) < 0.22 ? K : W);
      oval(rx, ry + h, 9, 4.8, (x, y) => bayer(x, y) < 0.55 ? K : W);
      // 渦巻き線
      px(rx, ry, K);
      oval(rx, ry, 5, 2.5, (x, y) => Math.hypot((x - rx) / 5, (y - ry) / 2.5) > 0.72 ? K : W);
      // 巻き口の線
      line(rx - 9, ry, rx - 9, ry + h, K, 1);
      line(rx + 9, ry, rx + 9, ry + h, K, 1);
    }, 2);
  }

  function drawHammer(cx, cy, tilt) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const tx = (x, y) => cx + x * c - y * s;
    const ty = (x, y) => cy + x * s + y * c;
    part(() => {
      // 柄（木目の斜め筋）
      const hPts = [
        [tx(-3.5, 4), ty(-3.5, 4)], [tx(3.5, 4), ty(3.5, 4)],
        [tx(4.2, 42), ty(4.2, 42)], [tx(-4.2, 42), ty(-4.2, 42)]
      ];
      poly(hPts, (x, y) => {
        const d = (x - cx) * c + (y - cy) * s;
        return (d > 1.2 || ((Math.floor(x + y) % 5) === 0 && d > -1)) ? K : W;
      });
      // 黄金の金槌ヘッド（明暗くっきり）
      const bPts = [
        [tx(-17, -11), ty(-17, -11)], [tx(13, -11), ty(13, -11)],
        [tx(22, -4), ty(22, -4)], [tx(22, 2), ty(22, 2)],
        [tx(13, 8), ty(13, 8)], [tx(-17, 8), ty(-17, 8)]
      ];
      poly(bPts, (x, y) => {
        const u = (x - cx) * c + (y - cy) * s;
        const v = -(x - cx) * s + (y - cy) * c;
        if (v < -6) return W; // 上の鏡面ハイライト
        if (v > 3) return bayer(x, y) < 0.72 ? K : W;
        if (u > 11) return bayer(x, y) < 0.42 ? K : W;
        return bayer(x, y) < 0.14 ? K : W;
      });
      // 口金と面取りの線
      line(tx(-16, -6), ty(-16, -6), tx(14, -6), ty(14, -6), K, 1);
      line(tx(-12, -10), ty(-12, -10), tx(-12, 7), ty(-12, 7), K, 1);
      line(tx(11, -10), ty(11, -10), tx(11, 7), ty(11, 7), K, 1);
    }, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = t / 48 * Math.PI * 2;
    const open = 0.5 - 0.5 * Math.cos(ang); // 0 -> 1 -> 0 広がり具合
    const hw = 40 + open * 13; // 巻物本体の半幅
    const sx0 = Math.round(78 - hw), sx1 = Math.round(78 + hw);
    const sy0 = 42, sy1 = 122;

    main.fill(0);
    cur = main;

    // 接地影
    for (let y = 124; y <= 139; y++) {
      for (let x = sx0 - 8; x <= sx1 + 8; x++) {
        const dx = (x - 78) / (hw + 14), dy = (y - 132) / 7;
        if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.45) main[y * N + x] = K;
      }
    }

    // 青写真本体（濃い網点背景＋白い製図グリッド＋白い枠）
    part(() => {
      rect(sx0, sy0, sx1 - sx0, sy1 - sy0, (x, y) => {
        const inBorder = x >= sx0 + 4 && x <= sx1 - 5 && y >= sy0 + 4 && y <= sy1 - 5;
        if (!inBorder) return K;
        // 枠線（白抜き二重線）
        if (x === sx0 + 4 || x === sx1 - 5 || y === sy0 + 4 || y === sy1 - 5) return W;
        // 方眼グリッド
        if ((x - 78) % 12 === 0 || (y - 82) % 12 === 0) return bayer(x, y) < 0.3 ? K : W;
        // 左側・右側の巻き影
        const edgeDist = Math.min(x - sx0, sx1 - x);
        const dens = edgeDist < 12 ? 0.88 : 0.72 + (y - sy0) / 80 * 0.10;
        return bayer(x, y) < dens ? K : W;
      });
      // 白線描きの金床（アンビル）設計図
      const acx = 76, acy = 88;
      // 台座
      line(acx - 21, acy + 18, acx + 21, acy + 18, W, 2);
      line(acx - 16, acy + 12, acx + 16, acy + 12, W, 1);
      line(acx - 21, acy + 18, acx - 14, acy + 12, W, 1);
      line(acx + 21, acy + 18, acx + 14, acy + 12, W, 1);
      // 胴体
      line(acx - 9, acy + 12, acx - 6, acy - 1, W, 2);
      line(acx + 9, acy + 12, acx + 6, acy - 1, W, 2);
      // 上部作業面と角（ホーン）
      line(acx - 26, acy - 4, acx - 10, acy - 9, W, 2);
      line(acx - 26, acy - 4, acx - 9, acy - 1, W, 1);
      line(acx - 10, acy - 9, acx + 20, acy - 9, W, 2);
      line(acx + 20, acy - 9, acx + 20, acy - 1, W, 2);
      line(acx + 6, acy - 1, acx + 20, acy - 1, W, 1);
      // 寸法補助線
      line(acx - 26, acy + 24, acx + 20, acy + 24, W, 1);
      line(acx - 26, acy + 22, acx - 26, acy + 26, W, 1);
      line(acx + 20, acy + 22, acx + 20, acy + 26, W, 1);
      // 右上隅のテキスト風点線
      for (let i = 0; i < 3; i++) {
        line(sx1 - 24, sy0 + 11 + i * 5, sx1 - 10, sy0 + 11 + i * 5, W, 1);
      }
    }, 3);

    // 左右の巻物ロール（広がりに合わせて移動）
    drawRoll(sx0, sy0 - 5, 90, -1);
    drawRoll(sx1, sy0 - 5, 90, 1);

    // 右上に斜めに載る小さな金槌（ふわりと浮く）
    const hy = 52 + Math.sin(ang) * 3.5;
    drawHammer(97, hy, -0.55 + Math.sin(ang) * 0.08);

    // 中央から解放される白い閃光星
    const flash = Math.pow(Math.max(0, Math.sin(ang * 0.5)), 2.2);
    const sr = Math.round(5 + flash * 17);
    star(72, 74, sr);
    if (flash > 0.65) {
      star(54, 52, Math.round(6 * (flash - 0.55) * 2.2));
      star(114, 98, Math.round(5 * (flash - 0.55) * 2.2));
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crafting_anvil_blueprint_mono;
},
function(){
const mini_thermal_receipt_cam_mono = (() => {
  // レシート紙に印刷する小型カメラ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const cx = Math.max(x + r, Math.min(x + w - 1 - r, i));
        const cy = Math.max(y + r, Math.min(y + h - 1 - r, j));
        if (Math.hypot(i - cx, j - cy) <= r + 0.3) px(i, j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(cx + i, cy + j, W);
      }
    }, 1);
  }

  // 静的なカメラ本体とシャッター土台を描画
  for (let y = 128; y <= 142; y++) {
    for (let x = 22; x <= 134; x++) {
      const dx = (x - 78) / 54, dy = (y - 135) / 6.5;
      if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.5) main[y * N + x] = K;
    }
  }

  // 排紙スリットの奥受け
  part(() => {
    rrect(40, 62, 76, 16, 4, K);
    line(44, 65, 112, 65, W, 1);
  }, 2);

  // カメラ本体（丸みのある水色ボディを爽やかな明暗網点で）
  part(() => {
    rrect(24, 67, 108, 69, 18, (x, y) => {
      const v = (y - 67) / 69, u = (x - 24) / 108;
      // 上端ハイライト・中央滑らか・下部影
      if (v < 0.08 && u > 0.1 && u < 0.9) return W;
      if (v > 0.85) return bayer(x, y) < 0.65 ? K : W;
      // グリップ部の横線装飾
      if (x < 40 && v > 0.25 && v < 0.8 && (y % 4 === 0)) return K;
      // 淡い本体トーン（右寄りがやや濃い）
      return bayer(x, y) < 0.14 + u * 0.12 + v * 0.12 ? K : W;
    });
    // 正面ツートン帯（上下の切り替え線）
    line(27, 81, 129, 81, K, 2);
    line(27, 83, 129, 83, W, 1);
    // 左下のストラップ穴と小金具
    oval(34, 121, 3.2, 3.2, K);
    oval(34, 121, 1.3, 1.3, W);
    // 右上フラッシュとファインダー
    rrect(101, 72, 16, 6, 2, W);
    rrect(103, 73, 12, 4, 1, (x, y) => ((x % 3) === 0 ? K : W));
    rrect(36, 71, 13, 7, 2, K);
    rrect(38, 73, 9, 3, 1, W);
    // 小さなドットランプ
    oval(96, 90, 2.2, 2.2, K);
  }, 3);

  // 中央の正面レンズ鏡筒
  part(() => {
    oval(78, 105, 25, 25, (x, y) => {
      const dx = (x - 78) / 25, dy = (y - 105) / 25;
      const d = Math.hypot(dx, dy);
      if (d > 0.84) return bayer(x, y) < (0.35 + dy * 0.35) ? K : W;
      if (d > 0.72) return K;
      if (d > 0.62) return W;
      return bayer(x, y) < 0.86 ? K : W;
    });
    // 絞りリングの白い目盛り
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      px(78 + Math.cos(a) * 20.5, 105 + Math.sin(a) * 20.5, K);
    }
    // 内側ガラスの反射弧
    oval(78, 105, 13.5, 13.5, (x, y) => {
      const dx = x - 78, dy = y - 105;
      const d = Math.hypot(dx, dy);
      if (d > 9 && d < 12 && dx < 0 && dy < 0) return W;
      if (d < 5.5) return K;
      return bayer(x, y) < 0.72 ? K : W;
    });
  }, 2);

  base.set(main);

  // 感熱紙の送り出し描画
  function drawPaper(ext, feedOff) {
    const topY = Math.round(45 - ext);
    const botY = 69;
    part(() => {
      for (let y = topY; y <= botY; y++) {
        const f = (botY - y) / Math.max(1, botY - topY);
        const curl = Math.sin(f * Math.PI * 0.85) * 4.5;
        const lx = Math.round(49 + curl * 0.6);
        const rx = Math.round(107 + curl * 0.6);
        for (let x = lx; x <= rx; x++) {
          // ギザギザの上端（カッター切れ目）
          if (y === topY && ((x - lx) % 6 < 2)) continue;
          // 左端に薄い影、中央は真っ白
          const shade = (x < lx + 4) ? 0.16 : 0.0;
          // 感熱印字されたミニ写真風枠＋レシート線
          const py = y + feedOff;
          let ink = false;
          if (x >= lx + 9 && x <= rx - 9) {
            if (py >= 44 && py <= 58) {
              if (x === lx + 9 || x === rx - 9 || py === 44 || py === 58) ink = true;
              else if (py >= 52 && Math.abs(x - (lx + 29)) < 14) ink = ((x + py) % 3 === 0);
              else if (py === 47 && x > lx + 27 && x < lx + 33) ink = true;
            }
            if ((py === 36 || py === 63) && (x % 4 !== 0)) ink = true;
            if ((py === 30 || py === 67) && x < rx - 18 && (x % 3 !== 0)) ink = true;
            if (py === 24 && (x % 2 === 0)) ink = true;
          }
          px(x, y, (ink || bayer(x, y) < shade) ? K : W);
        }
      }
    }, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    cur = main;

    // 0..10: シャッター押下＆レンズぴかり -> 10..38: レシートがせり出す -> 38..48: 穏やかに戻る
    let press = 0, flash = 0, ext = 0, feed = 0;
    if (t < 8) {
      press = Math.sin(t / 8 * Math.PI);
    }
    if (t >= 4 && t <= 16) {
      flash = Math.sin((t - 4) / 12 * Math.PI);
    }
    if (t < 10) {
      ext = 6;
      feed = 0;
    } else if (t < 36) {
      const u = (t - 10) / 26;
      ext = 6 + (1 - Math.pow(1 - u, 2)) * 23;
      feed = Math.round(u * 24);
    } else {
      const u = (t - 36) / 12;
      ext = 29 - u * 23;
      feed = Math.round((1 - u) * 24);
    }

    // シャッターボタン（押し込みアニメ）
    const by = 60 + Math.round(press * 3.5);
    part(() => {
      rrect(36, by, 14, 9 - Math.round(press * 2.5), 3, (x, y) => {
        if (y === by + 1) return W;
        return bayer(x, y) < 0.28 ? K : W;
      });
    }, 2);

    // 上からせり出す感熱レシート紙
    drawPaper(ext, feed);

    // 排紙口の前面リップ（紙が中から出てくるように見せる）
    for (let x = 44; x <= 112; x++) {
      main[68 * N + x] = K;
      main[69 * N + x] = K;
      main[70 * N + x] = W;
    }

    // レンズのきらめき反射とぴかり光
    if (flash > 0.15) {
      star(71, 97, Math.round(3 + flash * 13));
      // フラッシュ窓の発光星
      star(109, 75, Math.round(2 + flash * 6));
    } else {
      oval(72, 99, 2.5, 2.5, W);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_thermal_receipt_cam_mono;
},
function(){
const copper_rain_chain_cups_mono = (() => {
  // 雨を伝わせる銅の鎖樋カップ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let lx = cx + Math.cos(a0) * rx, ly = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const nx = cx + Math.cos(a) * rx, ny = cy + Math.sin(a) * ry;
      line(lx, ly, nx, ny, c, w);
      lx = nx; ly = ny;
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawLink(cx, cy, vertical) {
    part(() => {
      if (vertical) {
        arc(cx, cy, 3.2, 5.8, 0, Math.PI * 2, W, 2);
      } else {
        line(cx, cy - 5, cx, cy + 5, W, 2);
      }
    }, 1);
  }

  function drawCup(cx, topY) {
    const cupH = 26;
    part(() => {
      // 花型カップの外側胴体（銅の強い金属光沢＋縦リブ）
      for (let dy = 0; dy <= cupH; dy++) {
        const v = dy / cupH;
        const hw = 25 * Math.pow(1 - v * 0.72, 0.85) + Math.sin(v * Math.PI) * 2.5;
        const y = topY + dy;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // 花びらの溝ライン
          const flute = Math.cos(u * Math.PI * 3.0);
          // 左の白い金属ハイライト帯 + 右の濃い銅シャドウ
          let dens = 0.25 + Math.max(0, u + 0.15) * 0.56 + v * 0.22;
          if (u > -0.62 && u < -0.34) dens = 0.0; // 光沢帯
          if (flute < -0.78) dens += 0.35; // 彫り溝
          const hatch = u > 0.38 && ((((x + y) % 4) + 4) % 4 === 0);
          px(x, y, (hatch || bayer(x, y) < Math.min(0.92, dens)) ? K : W);
        }
      }
      // 広がった花びらの縁（スカラップ）
      for (let i = -3; i <= 3; i++) {
        const px0 = cx + i * 7.2;
        oval(px0, topY + 2, 5.0, 3.2, (x, y) => {
          const v = (y - topY) / 5;
          return (v < 0.25 || bayer(x, y) < 0.2) ? W : K;
        });
      }
      // 上面の暗いカップ内部
      oval(cx, topY + 1, 22, 6.2, (x, y) => {
        const v = (y - (topY + 1)) / 6.2;
        return bayer(x, y) < (0.86 - Math.max(0, v) * 0.28) ? K : W;
      });
      // 手前の白い縁ハイライト
      arc(cx, topY + 1.5, 22.5, 6.3, 0.2, Math.PI - 0.2, W, 1);
      // 底の丸口金
      oval(cx, topY + cupH + 1, 6.5, 2.8, K);
    }, 2);
  }

  // 上部の吊り金具と細い鎖
  drawLink(78, 17, true);
  drawLink(78, 25, false);
  // 1段目カップ
  const cupYs = [29, 69, 109];
  drawCup(78, cupYs[0]);
  // 連結鎖1->2
  drawLink(78, 59, true);
  drawLink(78, 65, false);
  // 2段目カップ
  drawCup(78, cupYs[1]);
  // 連結鎖2->3
  drawLink(78, 99, true);
  drawLink(78, 105, false);
  // 3段目カップ
  drawCup(78, cupYs[2]);
  // 受け側飾りリング
  part(() => {
    arc(78, 140, 4.2, 4.2, 0, Math.PI * 2, W, 1.8);
  }, 1);

  // 背景にうっすら雨垂れの装飾（静止せずフレーム描画で落とす）
  base.set(main);

  function drawDrop(cx, cy, r) {
    part(() => {
      for (let dy = -Math.ceil(r * 1.9); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const w = dy < 0 ? r * (1 - (-dy) / (r * 1.9)) : Math.sqrt(Math.max(0, r * r - dy * dy));
          if (Math.abs(dx) <= w) px(cx + dx, cy + dy, W);
        }
      }
      px(cx + 0.5, cy + 0.5, K);
    }, 1);
  }

  function drawSplash(cx, cy, prog) {
    if (prog <= 0 || prog >= 1) return;
    const spread = 4 + prog * 14;
    arc(cx, cy, spread, 2.5 + prog * 2.0, Math.PI * 0.08, Math.PI * 0.92, W, 1);
    const lift = Math.sin(prog * Math.PI) * 7;
    px(cx - spread * 0.55, cy - lift, W);
    px(cx + spread * 0.55, cy - lift, W);
    px(cx - spread * 0.55, cy - lift + 1, K);
    px(cx + spread * 0.55, cy - lift + 1, K);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const p = t / 48;
    main.set(base);
    cur = main;

    // 4つのしずくを時間差でぽとり・ぽとりと流す
    for (let i = 0; i < 4; i++) {
      const s = (p + i * 0.25) % 1;
      const seg = Math.floor(s * 4);
      const u = (s * 4) - seg;
      const fall = u * u;
      if (seg === 0) {
        drawDrop(78 + (i % 2 === 0 ? -10 : 10), 14 + fall * 15, 3.0);
        if (u > 0.8) drawSplash(78, 30, (u - 0.8) / 0.2);
      } else if (seg === 1) {
        drawDrop(78, 56 + fall * 14, 3.6);
        if (u > 0.78) drawSplash(78, 70, (u - 0.78) / 0.22);
      } else if (seg === 2) {
        drawDrop(78, 96 + fall * 14, 3.6);
        if (u > 0.78) drawSplash(78, 110, (u - 0.78) / 0.22);
      } else {
        const y = 135 + fall * 11;
        if (y < 146) drawDrop(78, y, 2.8);
      }
    }

    // カップの横にそっと落ちる細かな雨の筋（版画の趣）
    for (let i = 0; i < 4; i++) {
      const rx = [34, 46, 110, 122][i];
      const ry = 18 + ((t * 5 + i * 33) % 116);
      line(rx, ry, rx, Math.min(144, ry + 7), K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_rain_chain_cups_mono;
},
function(){
const harbor_life_ring_cabinet_mono = (() => {
  // 赤い浮き輪が入った港の救命箱　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const cx = Math.max(x + r, Math.min(x + w - 1 - r, i));
        const cy = Math.max(y + r, Math.min(y + h - 1 - r, j));
        if (Math.hypot(i - cx, j - cy) <= r + 0.3) px(i, j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // 接地影
  for (let y = 134; y <= 145; y++) {
    for (let x = 28; x <= 128; x++) {
      const dx = (x - 78) / 48, dy = (y - 140) / 5;
      if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.52) main[y * N + x] = K;
    }
  }

  // 港の台座・支柱
  part(() => {
    rrect(58, 126, 40, 14, 3, (x, y) => {
      const u = (x - 58) / 40;
      return bayer(x, y) < 0.25 + u * 0.35 ? K : W;
    });
    rrect(44, 134, 68, 7, 2, (x, y) => bayer(x, y) < 0.55 ? K : W);
  }, 2);

  // 白い縦長ボックス（奥行きのある右側面付き）
  part(() => {
    // 奥行きの側面（右側）
    rrect(108, 42, 12, 87, 3, (x, y) => {
      const hatch = ((((x + y) % 5) + 5) % 5 === 0);
      return (hatch || bayer(x, y) < 0.58) ? K : W;
    });
    // 前面の白いボックス本体
    rrect(38, 40, 74, 89, 6, (x, y) => {
      const v = (y - 40) / 89, u = (x - 38) / 74;
      if (x < 42 || y < 44) return W;
      return bayer(x, y) < 0.08 + u * 0.08 + v * 0.08 ? K : W;
    });
    // 扉の枠線
    rrect(43, 45, 64, 79, 4, K);
    rrect(45, 47, 60, 75, 3, (x, y) => bayer(x, y) < 0.07 ? K : W);
    // 左の蝶番2個
    rrect(39, 55, 5, 11, 1, (x, y) => bayer(x, y) < 0.6 ? K : W);
    rrect(39, 98, 5, 11, 1, (x, y) => bayer(x, y) < 0.6 ? K : W);
    // 右の金属ラッチハンドル
    rrect(99, 80, 6, 15, 2, K);
    line(101, 82, 101, 93, W, 1);

    // 覗き窓の奥（暗い内部）
    rrect(50, 56, 48, 52, 5, K);
    rrect(52, 58, 44, 48, 4, (x, y) => {
      const v = (y - 58) / 48;
      return bayer(x, y) < 0.72 + v * 0.14 ? K : W;
    });

    // 中の赤白救命浮き輪
    const cx = 74, cy = 83;
    for (let y = cy - 22; y <= cy + 22; y++) {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 20.5 && d >= 9.0) {
          if (d > 19.0 || d < 10.5) { px(x, y, K); continue; }
          const a = Math.atan2(y - cy, x - cx);
          const q = ((Math.floor((a + Math.PI) / (Math.PI * 0.25)) % 2) === 0);
          const roundShade = Math.abs(d - 14.5) / 5.5;
          if (q) {
            // 赤バンド（濃い斜線＆網点）
            const h = ((((x - y) % 3) + 3) % 3 === 0);
            px(x, y, (h || bayer(x, y) < 0.68 + roundShade * 0.2) ? K : W);
          } else {
            // 白バンド
            px(x, y, bayer(x, y) < roundShade * 0.34 ? K : W);
          }
        }
      }
    }
    // 浮き輪の周囲ロープ
    for (let i = 0; i < 4; i++) {
      const a0 = i * Math.PI / 2 + 0.15;
      const a1 = a0 + Math.PI / 2 - 0.3;
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const a = a0 + f * (a1 - a0);
        const rr = 21.0 + Math.sin(f * Math.PI) * 1.4;
        px(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, W);
      }
    }
    // 下のSOSラベルプレート
    rrect(56, 111, 36, 7, 1, K);
    for (let i = 0; i < 4; i++) line(60 + i * 7, 114, 64 + i * 7, 114, W, 1);

    // 覗き窓ガラスの斜め反射
    line(56, 61, 69, 61, W, 1);
    line(56, 62, 63, 73, W, 1);
  }, 3);

  // 非常灯の台座
  part(() => {
    rrect(62, 34, 28, 7, 2, (x, y) => {
      const u = (x - 62) / 28;
      return bayer(x, y) < 0.35 + u * 0.4 ? K : W;
    });
  }, 2);

  base.set(main);

  // 非常灯のドームと多段階網点ハロー光輪（48コマ滑らか明滅）
  const LAMP_X = 76, LAMP_Y = 27;
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = t / 48 * Math.PI * 2;
    const glow = 0.5 - 0.5 * Math.cos(ang); // 0 -> 1 -> 0 ゆっくり明滅
    const sweep = Math.sin(ang); // ガラス内部の回転反射

    main.set(base);
    cur = main;

    // 1) 多段階Bayer網点光輪（透明背景側に広がり、外周は点粒へ溶ける）
    const maxR = 15 + glow * 21;
    const bandCount = 3;
    for (let y = Math.max(7, Math.floor(LAMP_Y - maxR)); y <= Math.min(60, Math.ceil(LAMP_Y + maxR)); y++) {
      for (let x = Math.max(7, Math.floor(LAMP_X - maxR)); x <= Math.min(N - 8, Math.ceil(LAMP_X + maxR)); x++) {
        const idx = y * N + x;
        if (main[idx] !== 0) continue; // 箱の上を消さない
        const d = Math.hypot(x - LAMP_X, y - LAMP_Y);
        if (d > maxR || d < 8) continue;
        const norm = (d - 8) / (maxR - 8);
        // 段階的な明暗リング（内は白光・中盤は細かな網点・外縁は点在インク粒）
        const waveRing = 0.5 + 0.5 * Math.cos(norm * Math.PI * bandCount * 2 - ang * 2);
        const dens = (1 - norm) * (0.25 + glow * 0.65) * (0.55 + waveRing * 0.45);
        if (bayer(x, y) < dens * 0.72) {
          main[idx] = (norm < 0.35 + glow * 0.2 && bayer(x, y) < glow * 0.85) ? W : K;
        }
      }
    }

    // 放射状の光線（明滅ピーク時にくっきり伸びる）
    if (glow > 0.18) {
      const rays = 8;
      for (let i = 0; i < rays; i++) {
        const a = -Math.PI + (i / (rays - 1)) * Math.PI;
        const r0 = 12.5;
        const r1 = 15.5 + glow * (i % 2 === 0 ? 18 : 11);
        const ax = LAMP_X + Math.cos(a) * r0, ay = LAMP_Y + Math.sin(a) * r0;
        const bx = LAMP_X + Math.cos(a) * r1, by = LAMP_Y + Math.sin(a) * r1;
        // 背景と馴染む白線＋薄い黒縁
        line(ax, ay, bx, by, K, 2);
        line(ax, ay, bx, by, W, 1);
      }
    }

    // 2) ドーム型非常灯本体（ガラス反射が横へ滑る）
    part(() => {
      for (let y = 17; y <= 34; y++) {
        for (let x = LAMP_X - 10; x <= LAMP_X + 10; x++) {
          const dx = (x - LAMP_X) / 9.5;
          const dy = (y - 31) / 14.0;
          if (y <= 29 ? (dx * dx + dy * dy <= 1) : (Math.abs(x - LAMP_X) <= 9.5)) {
            const bandPos = dx - sweep * 0.55;
            const brightCore = Math.exp(-bandPos * bandPos * 6.5) * (0.35 + glow * 0.85);
            const lit = bayer(x, y) < (0.85 - glow * 0.45) - brightCore * 0.9;
            px(x, y, lit ? K : W);
          }
        }
      }
      // ガラス面の細い曲光沢
      const rx = LAMP_X - 4.5 + sweep * 2.0;
      line(rx, 21, rx - 1.5, 29, W, 1);
    }, 2);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_life_ring_cabinet_mono;
},
function(){
const cloche_felt_hat_ribbon_mono = (() => {
  // 丸い鐘形のレトロなクロッシェ帽　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // フェルト生地の柔らかな版画質感
  function felt(x, y, dens) {
    const n = hash(x >> 1, y >> 1);
    const fiber = (n > 0.88 ? 0.14 : (n < 0.10 ? -0.10 : 0));
    const h = (dens > 0.58 && ((((x + y * 2) % 6) + 6) % 6 === 0));
    return (h || bayer(x, y) < Math.min(0.92, Math.max(0, dens + fiber))) ? K : W;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = t / 36 * Math.PI * 2;
    const sway = Math.sin(ang) * 2.2;
    const flutter = Math.sin(ang * 2 - 0.6) * 4.5;
    const bob = Math.cos(ang) * 1.6;

    main.fill(0);
    cur = main;

    // 下の柔らかな影
    for (let y = 114; y <= 130; y++) {
      for (let x = 22; x <= 136; x++) {
        const dx = (x - 78) / 56, dy = (y - 122) / 7;
        const r2 = dx * dx + dy * dy;
        if (r2 < 1 && bayer(x, y) < (1 - r2) * 0.44) main[y * N + x] = K;
      }
    }

    // 帽子の内側の暗い空洞（つばの奥に見える深み）
    part(() => {
      oval(76, 100 + bob, 46, 13, (x, y) => {
        const v = (y - (100 + bob)) / 13;
        return bayer(x, y) < 0.82 - Math.max(0, v) * 0.18 ? K : W;
      });
    }, 2);

    // 釣鐘形クラウンと優雅に波打つつば
    part(() => {
      const cx = 74, topY = 30 + bob;
      // 後ろ側つばの下縁
      const brimPts = [];
      for (let i = 0; i <= 32; i++) {
        const u = i / 16 - 1; // -1..1
        const bx = cx + u * (59 + (u < 0 ? 2 : 0));
        const wave = -Math.sin(u * 1.9 + 0.5) * 6.5 + u * u * 10 + (u < 0 ? sway * 0.6 : -sway * 0.4);
        brimPts.push([bx, 96 + bob + wave]);
      }
      // つばの下返し
      const backPts = brimPts.slice().reverse().map(([bx, by], idx) => {
        const u = 1 - idx / 16;
        return [bx, by - 11 - (1 - u * u) * 5 + Math.sin(u * 2.1) * 3];
      });
      // つば本体を描画（深紅のフェルト感＝やや濃い網点と曲ハッチ）
      poly(brimPts.concat(backPts), (x, y) => {
        const u = (x - cx) / 60;
        const dens = 0.48 + Math.max(0, u) * 0.28 + Math.max(0, (y - 96) / 24) * 0.24;
        if (Math.abs(y - (96 + bob - Math.sin(u * 1.9 + 0.5) * 6.5 + u * u * 10)) < 2.2) return W;
        return felt(x, y, dens);
      });

      // 丸い鐘形のクラウン本体
      for (let y = Math.round(topY); y <= Math.round(92 + bob); y++) {
        const v = (y - topY) / 62;
        const hw = Math.sin(Math.pow(v, 0.56) * Math.PI * 0.58) * 44;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / Math.max(1, hw);
          // 左上からの光沢帯（深い赤の艶）
          let dens = 0.30 + Math.pow(Math.max(0, u + 0.36), 1.3) * 0.46 + v * 0.16;
          if (u > -0.68 && u < -0.38 && v > 0.18 && v < 0.72) dens = 0.06;
          // 縁ステッチの陰
          if (v > 0.88) dens += 0.22;
          px(x, y, felt(x, y, dens));
        }
      }

      // つばとクラウンの継ぎ目の優雅な曲線ステッチ
      for (let i = -24; i <= 24; i++) {
        const u = i / 24;
        const sx = cx + u * 44;
        const sy = 83 + bob + Math.pow(u, 2) * 5 + Math.sin(u * 1.4) * 1.5;
        if (i % 2 === 0) px(sx, sy, W);
        px(sx, sy + 1, K);
      }

      // つば縁の優雅なハイライト弧と外ステッチ
      for (let i = 1; i < brimPts.length - 1; i++) {
        const p = brimPts[i], q = brimPts[i + 1];
        line(p[0], p[1] - 2.2, q[0], q[1] - 2.2, W, 1);
      }
      // つば左側の落ち感カーブ線
      line(cx - 48, 92 + bob + sway * 0.4, cx - 32, 85 + bob, K, 1);
    }, 3);

    // 側面の黒いリボン帯（深みのある引き締め）
    part(() => {
      for (let i = -21; i <= 21; i++) {
        const u = i / 21;
        const rx = 74 + u * 42;
        const ry = 76 + bob + u * u * 5.2;
        for (let dy = -4; dy <= 5; dy++) {
          const gloss = (dy === -2 && u < 0.25 && u > -0.7);
          px(rx, ry + dy, gloss ? W : K);
        }
      }
    }, 1);

    // 垂れ下がる黒いリボン尾（そよ風に揺れる）
    part(() => {
      const bx = 109, by = 79 + bob;
      const tail1 = [
        [bx - 2, by + 2], [bx + 5, by + 2],
        [bx + 18 + flutter, by + 25], [bx + 11 + flutter * 0.85, by + 28],
        [bx + 10 + flutter * 0.7, by + 22]
      ];
      const tail2 = [
        [bx + 1, by + 2], [bx + 8, by + 1],
        [bx + 25 + flutter * 0.7, by + 18], [bx + 20 + flutter * 0.6, by + 22]
      ];
      poly(tail2, (x, y) => ((x + y) % 5 === 0) ? W : K);
      poly(tail1, (x, y) => ((x - y) % 6 === 0 && x > bx + 5) ? W : K);
    }, 1);

    // リボン結びの蝶々輪と中央結び目
    part(() => {
      const bx = 108, by = 76 + bob;
      // 左ループ
      oval(bx - 9, by - 2, 10, 6, (x, y) => {
        const v = (y - (by - 2)) / 6;
        return (Math.abs(v) < 0.22 && x < bx - 6) ? W : K;
      });
      // 右ループ
      oval(bx + 10, by - 1, 10, 6.2, (x, y) => {
        const v = (y - (by - 1)) / 6.2;
        return (Math.abs(v) < 0.22 && x > bx + 7) ? W : K;
      });
      // 結び目ハイライト
      oval(bx + 1, by, 5.2, 5.4, (x, y) => (y < by - 2 && x === bx) ? W : K);
      // 輪のしわ白線
      line(bx - 12, by - 2, bx - 4, by - 1, W, 1);
      line(bx + 6, by - 1, bx + 15, by - 1, W, 1);
    }, 2);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloche_felt_hat_ribbon_mono;
},
function(){
const finger_cymbals_zills_mono = (() => {
  // 指に付ける真鍮フィンガーシンバル　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let lx = cx + Math.cos(a0) * rx, ly = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const nx = cx + Math.cos(a) * rx, ny = cy + Math.sin(a) * ry;
      line(lx, ly, nx, ny, c, w);
      lx = nx; ly = ny;
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const t = Math.max(0, 1 - Math.abs(i) / r);
        const w = Math.floor(t * t * r * 0.25);
        for (let d = -w; d <= w; d++) {
          px(cx + i, cy + d, W);
          px(cx + d, cy + i, W);
        }
      }
      const d = Math.floor(r * 0.56);
      for (let i = -d; i <= d; i++) {
        px(cx + i, cy + i, W);
        px(cx + i, cy - i, W);
      }
    }, 2);
  }

  // 一枚のフィンガーシンバル（回転角度付き）
  function drawCymbal(cx, cy, rot, dir) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    // 1) 背面の赤いゴム紐ストラップ
    part(() => {
      const sx = cx - dir * 18 * cs;
      const sy = cy - dir * 18 * sn;
      arc(sx, sy, 15, 19, dir < 0 ? -1.4 : 1.7, dir < 0 ? 1.4 : 4.5, (x, y) => {
        return (((x + y) % 4 === 0) ? W : K);
      }, 6);
    }, 2);

    // 2) 真鍮の円盤本体（傾斜楕円）
    part(() => {
      const rx = 25, ry = 37;
      for (let dy = -42; dy <= 42; dy++) {
        for (let dx = -42; dx <= 42; dx++) {
          const lx = dx * cs + dy * sn;
          const ly = -dx * sn + dy * cs;
          const r = Math.hypot(lx / rx, ly / ry);
          if (r > 1.0) continue;
          const x = cx + dx, y = cy + dy;
          // 旋盤の同心円グルーブ模様
          const groove = Math.sin(r * Math.PI * 10);
          // 中央のドーム（ボス）表現
          const isDome = r < 0.44;
          let dens;
          if (isDome) {
            const dr = r / 0.44;
            const light = Math.max(0, 1 - Math.hypot(lx / 10 + 0.3, ly / 16 + 0.35));
            dens = 0.08 + dr * 0.38 - light * 0.32;
            if (dr > 0.85) dens = 0.9;
          } else {
            // 真鍮金属の扇状ハイライト＆シャドウ
            const ang = Math.atan2(ly / ry, lx / rx);
            const sheen = Math.cos(ang * 2 + 1.1);
            dens = 0.34 - sheen * 0.28 + (groove < -0.7 ? 0.22 : 0) + r * 0.14;
            if (r > 0.92) dens = 0.85;
          }
          // 縁裏側の厚み影
          if (dir < 0 && lx < -12) dens += 0.24;
          if (dir > 0 && lx > 12) dens += 0.24;
          // 白くきらめく金属反射帯
          if (r > 0.46 && r < 0.88 && lx * dir > -8 && lx * dir < 10 && ly < -6) dens = 0.0;
          px(x, y, bayer(x, y) < Math.min(0.92, Math.max(0, dens)) ? K : W);
        }
      }
      // 中央の紐通し穴金具
      const hx = cx + dir * 2 * cs, hy = cy + dir * 2 * sn;
      oval(hx, hy, 4.2, 5.2, K);
      oval(hx, hy, 1.8, 2.5, W);
    }, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    cur = main;

    // 0..10: 構えて近づく -> 11..14: チリン！と軽く合う -> 15..26: 余韻振動で離れる -> 26..36: 穏やかに戻る
    let gap, tilt, flash = 0, ring = 0;
    if (t < 11) {
      const u = t / 11;
      gap = 29 - u * u * 16;
      tilt = 0.36 - u * 0.28;
    } else if (t < 15) {
      gap = 12 + (t - 11) * 1.2;
      tilt = 0.06;
      flash = 1 - Math.abs(t - 12.5) / 3.5;
      ring = (t - 11) / 4;
    } else {
      const u = (t - 15) / 21;
      gap = 16 + Math.sin(u * Math.PI) * 16 + (1 - u) * Math.sin(u * Math.PI * 5) * 2.5;
      tilt = 0.1 + Math.sin(u * Math.PI) * 0.28;
      if (t < 24) ring = Math.min(1, (t - 11) / 13);
    }

    // 音色の響き弧（上下左右）
    if (ring > 0.05 && ring < 0.95) {
      const rr = 34 + ring * 26;
      arc(78, 78, rr, rr * 0.85, -2.15, -0.99, K, 1);
      arc(78, 78, rr, rr * 0.85, 0.99, 2.15, K, 1);
      arc(78, 78, rr + 6, (rr + 6) * 0.85, -1.9, -1.24, K, 1);
      arc(78, 78, rr + 6, (rr + 6) * 0.85, 1.24, 1.9, K, 1);
    }

    // 左右二枚のシンバル
    drawCymbal(78 - gap, 79 + Math.sin(t / 36 * Math.PI * 2) * 3, -tilt, -1);
    drawCymbal(78 + gap, 77 - Math.sin(t / 36 * Math.PI * 2) * 3, tilt, 1);

    // 合わせた瞬間の星形金属光
    if (flash > 0.1) {
      star(78, 76, Math.round(7 + flash * 14));
      star(78 - 18, 42, Math.round(3 + flash * 5));
      star(78 + 20, 114, Math.round(3 + flash * 5));
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return finger_cymbals_zills_mono;
},
function(){
const stone_olive_press_house_mono = (() => {
  // 石臼が外に並ぶオリーブ搾油小屋　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) px(i, j, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // 石畳の地面台座（背景なし・小物らしい接地）
  part(() => {
    oval(78, 127, 64, 10, (x, y) => {
      const dy = (y - 127) / 10;
      return bayer(x, y) < 0.25 + Math.max(0, dy) * 0.35 ? K : W;
    });
  }, 2);

  // 石積み平屋本体
  part(() => {
    // 砂色石積み（目地と石ごとの明暗差）
    rect(24, 68, 86, 57, (x, y) => {
      const row = Math.floor((y - 68) / 9);
      const off = (row % 2) * 8;
      const col = Math.floor((x - 24 + off) / 16);
      const ly = (y - 68) % 9;
      const lx = (x - 24 + off) % 16;
      if (ly === 0 || lx === 0) return K; // 石の目地
      const tone = 0.08 + hash(col + row * 7, row * 13) * 0.16;
      const topShade = (y < 76) ? 0.28 : 0; // 軒下影
      const rightShade = (x > 94) ? 0.25 : 0;
      return bayer(x, y) < tone + topShade + rightShade ? K : W;
    });

    // 右側面の少し暗い奥行き壁
    rect(110, 70, 22, 55, (x, y) => {
      const row = Math.floor((y - 70) / 9);
      const ly = (y - 70) % 9;
      if (ly === 0) return K;
      const hatch = ((((x + y) % 5) + 5) % 5 === 0);
      return (hatch || bayer(x, y) < 0.56 + (row % 2) * 0.08) ? K : W;
    });

    // 煙突
    rect(96, 32, 12, 24, (x, y) => {
      const lx = (x - 96) % 6;
      const ly = (y - 32) % 6;
      if (ly === 0 || lx === 0) return K;
      return bayer(x, y) < 0.24 ? K : W;
    });
    rect(94, 30, 16, 4, K);

    // アーチ形の重厚な木製入口扉
    const dx = 62, dy = 88;
    for (let y = dy; y <= 125; y++) {
      for (let x = dx - 14; x <= dx + 14; x++) {
        const inside = y >= dy + 12 ? true : Math.hypot((x - dx) / 14, (y - (dy + 12)) / 12) <= 1;
        if (!inside) continue;
        // 囲み石
        const border = y < dy + 12 ? Math.hypot((x - dx) / 14, (y - (dy + 12)) / 12) > 0.78 : (Math.abs(x - dx) > 11);
        if (border) { px(x, y, (y % 6 === 0) ? K : W); continue; }
        // 縦板の木目と濃い色
        px(x, y, ((x % 4 === 0) || bayer(x, y) < 0.72) ? K : W);
      }
    }
    // 扉の取っ手輪
    oval(dx + 6, 110, 2.2, 2.2, W);

    // 左の小さな木鎧戸付き小窓
    rect(34, 86, 14, 16, K);
    rect(36, 88, 10, 12, (x, y) => (y % 3 === 0 ? K : W));
    line(41, 88, 41, 100, K, 1);

    // 赤瓦の切妻屋根（うろこ状の丸瓦列）
    poly([[14, 71], [67, 42], [136, 51], [136, 72], [108, 72]], (x, y) => {
      // 瓦の波線
      const tileY = Math.floor((y - 42) / 6);
      const wave = Math.sin((x + (tileY % 2) * 4) * 0.78) * 1.6;
      const ly = ((y - 42 + wave) % 6 + 6) % 6;
      if (ly < 1.3) return K; // 瓦の重なり影
      if (ly > 4.2) return bayer(x, y) < 0.25 ? K : W; // 瓦の明るい山
      const hatch = ((((x - y) % 5) + 5) % 5 === 0);
      return (hatch || bayer(x, y) < 0.56) ? K : W;
    });
    // 屋根の棟ライン
    line(67, 42, 134, 51, K, 3);
    line(67, 41, 134, 50, W, 1);
    line(14, 71, 67, 42, K, 3);
    line(15, 72, 110, 72, K, 2);
  }, 3);

  // 軒先の丸い搾油石臼と受け石槽（右前景）
  part(() => {
    // 受け石槽
    oval(113, 121, 18, 7.5, (x, y) => bayer(x, y) < 0.35 ? K : W);
    oval(113, 119, 15, 5, (x, y) => bayer(x, y) < 0.78 ? K : W);
    // 立ち並ぶ丸い石臼輪
    oval(105, 111, 12, 13.5, (x, y) => {
      const d = Math.hypot((x - 105) / 12, (y - 111) / 13.5);
      if (d > 0.88) return K;
      // 石の溝彫り
      const a = Math.atan2(y - 111, x - 105);
      const spoke = Math.abs(Math.sin(a * 6)) < 0.14;
      if (d < 0.28) return K;
      if (spoke && d > 0.32) return K;
      return bayer(x, y) < 0.18 + (x - 95) / 40 * 0.28 ? K : W;
    });
    oval(105, 111, 3.2, 3.5, W);
    oval(122, 113, 9, 10.5, (x, y) => {
      const d = Math.hypot((x - 122) / 9, (y - 113) / 10.5);
      if (d > 0.85) return K;
      if (d < 0.3) return K;
      return bayer(x, y) < 0.36 ? K : W;
    });
  }, 2);

  // ランタンの金具ブラケット（扉左）
  line(77, 88, 86, 88, K, 2);
  line(86, 88, 86, 93, K, 1);

  base.set(main);

  function drawOliveBranch(ang) {
    const sway = Math.sin(ang) * 3.2;
    part(() => {
      line(18, 86, 36 + sway * 0.5, 56 + sway * 0.3, K, 2);
      const leaves = [
        [24, 74, -0.8], [30, 66, 0.7], [34, 58, -0.4],
        [21, 64, -1.1], [37, 65, 0.9], [28, 79, 0.5]
      ];
      for (const [lx, ly, a] of leaves) {
        const px0 = lx + sway * (1 - (ly - 54) / 36);
        const py0 = ly + sway * 0.2;
        const dx = Math.cos(a) * 6.5, dy = Math.sin(a) * 6.5;
        for (let s = -4; s <= 4; s++) {
          const w = (1 - Math.abs(s) / 4.6) * 3.2;
          oval(px0 + dx * (s / 4), py0 + dy * (s / 4), w, w * 0.75, (x, y) => bayer(x, y) < 0.34 ? K : W);
        }
      }
      // 小さなオリーブの実
      oval(28 + sway * 0.4, 73, 2.2, 2.6, K);
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = t / 48 * Math.PI * 2;
    const flick = 0.55 + 0.35 * Math.sin(ang * 2) + 0.10 * Math.sin(ang * 5);

    main.set(base);
    cur = main;

    // 左端のオリーブの小枝が風に揺れる
    drawOliveBranch(ang);

    // 煙突から昇る小さな煙
    for (let i = 0; i < 4; i++) {
      const life = ((t / 48) + i / 4) % 1;
      const sx = 102 + life * 12 + Math.sin(ang + i * 2) * 2;
      const sy = 27 - life * 16;
      const r = 1.8 + Math.sin(life * Math.PI) * 2.4;
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx, dy) < r && bayer(Math.round(sx + dx), Math.round(sy + dy)) < (1 - life * 0.6)) {
          px(sx + dx, sy + dy, W);
        }
      }
    }

    // 入口ランタンの温かい網点光輪＋本体
    const lx = 86, ly = 97;
    const lr = 7 + flick * 7;
    for (let y = Math.floor(ly - lr); y <= Math.ceil(ly + lr); y++) {
      for (let x = Math.floor(lx - lr); x <= Math.ceil(lx + lr); x++) {
        const d = Math.hypot(x - lx, y - ly);
        if (d < lr && d > 3.5 && bayer(x, y) < (1 - d / lr) * flick * 0.72) {
          px(x, y, W);
        }
      }
    }
    part(() => {
      rect(lx - 3, ly - 4, 6, 8, W);
      line(lx - 3, ly - 4, lx + 3, ly - 4, K, 1);
      line(lx - 3, ly + 4, lx + 3, ly + 4, K, 1);
    }, 1);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_olive_press_house_mono;
},
function(){
const quartz_vein_cliff_wall_mono = (() => {
  // 石英の白い脈が走る岩壁タイル　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n);
      const y = Math.round(ay + (by - ay) * i / n);
      if (w <= 1) px(x, y, c);
      else {
        for (let dy = -Math.floor(w / 2); dy <= Math.floor(w / 2); dy++) {
          for (let dx = -Math.floor(w / 2); dx <= Math.floor(w / 2); dx++) px(x + dx, y + dy, c);
        }
      }
    }
  }
  function part(fn, t = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    for (let y = Math.max(7, y0 - t); y <= Math.min(N - 8, y1 + t); y++) {
      for (let x = Math.max(7, x0 - t); x <= Math.min(N - 8, x1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < N && xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(r * 0.3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
        if (Math.abs(i) + Math.abs(j) <= k + 1) px(cx + i, cy + j, W);
      }
    }, 1);
  }

  // 不規則な岩壁タイルブロック（背景なし）
  const cliffPoly = [
    [26, 22], [58, 17], [96, 19], [128, 24],
    [136, 46], [134, 82], [138, 112], [124, 134],
    [92, 137], [56, 135], [26, 132], [18, 108],
    [21, 72], [19, 44]
  ];

  // 石英の主脈ラインと支脈
  function veinDist(x, y) {
    // 左下(24,116) -> 右上(132,34) をジグザグに走る鉱脈
    const u = (x - 24) / 108;
    const midY = 116 - u * 82 + Math.sin(u * Math.PI * 5.2) * 5.5 + Math.cos(u * Math.PI * 9) * 2.2;
    const mainD = Math.abs(y - midY);
    // 支脈（中央から左下・右下へ細く分岐）
    const b1Y = 74 + (x - 74) * 0.95 + Math.sin(x * 0.3) * 2;
    const b1D = (x > 66 && x < 104) ? Math.abs(y - b1Y) + 1.8 : 99;
    const b2Y = 66 - (x - 58) * 1.15;
    const b2D = (x > 40 && x < 68) ? Math.abs(y - b2Y) + 2.1 : 99;
    return Math.min(mainD, b1D, b2D);
  }

  part(() => {
    poly(cliffPoly, (x, y) => {
      // 上端の明るい岩棚面（奥行き表現）
      if (y < 32 + Math.sin(x * 0.14) * 3.5) {
        const edge = (y > 29 + Math.sin(x * 0.14) * 3.5);
        if (edge) return K;
        return bayer(x, y) < 0.28 + (x - 20) / 140 * 0.2 ? K : W;
      }
      // 石英の白い鉱脈
      const vd = veinDist(x, y);
      const pulseW = 5.4 + Math.sin(x * 0.22 + y * 0.15) * 1.9;
      if (vd < pulseW) {
        if (vd > pulseW - 1.5) return K; // 鋭い黒縁で脈をくっきり際立たせる
        // 結晶面のわずかなファセット陰線
        const facet = ((Math.floor(x * 0.4 + y * 0.3) % 5) === 0 && vd > 1.8);
        return (facet && bayer(x, y) < 0.4) ? K : W;
      }
      // 濃い灰色の岩肌（段層・クロスハッチング・岩ブロック感）
      const strata = Math.floor((y + Math.sin(x * 0.08) * 7) / 18);
      const crack = ((y + Math.round(Math.sin(x * 0.08) * 7)) % 18 === 0);
      if (crack) return K;
      const cell = hash(Math.floor(x / 12), strata);
      const h1 = ((((x + y) % 5) + 5) % 5 === 0);
      const h2 = ((((x - y) % 6) + 6) % 6 === 0);
      const dens = 0.60 + cell * 0.18 + (y > 102 ? 0.12 : 0) + (x > 110 ? 0.10 : 0);
      if (cell > 0.65 && h1 && h2) return K;
      return (bayer(x, y) < dens || (h1 && cell < 0.45)) ? K : W;
    });

    // 岩の鋭い亀裂ディテール
    line(34, 48, 52, 62, K, 2);
    line(96, 86, 121, 101, K, 2);
    line(42, 118, 68, 124, K, 1);
    line(82, 42, 95, 36, W, 1);
    line(28, 30, 56, 26, W, 1);
  }, 3);

  base.set(main);

  // 鉱脈に沿った結晶の閃きポイント
  const glints = [
    [34, 109, 0.00], [50, 96, 0.14], [65, 81, 0.28], [79, 71, 0.42],
    [93, 62, 0.56], [108, 49, 0.70], [123, 39, 0.84], [88, 92, 0.35],
    [54, 58, 0.62]
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const p = t / 48;
    main.set(base);
    cur = main;

    // 次々と瞬く結晶の白い星輝き
    for (const [gx, gy, ph] of glints) {
      let d = (p - ph + 1) % 1;
      if (d < 0.22) {
        const s = Math.sin(d / 0.22 * Math.PI);
        star(gx, gy, Math.round(2 + s * 6.5));
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quartz_vein_cliff_wall_mono;
}
]);
