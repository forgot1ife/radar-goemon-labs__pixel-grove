window.pixelBatch("7061-16bit",[
function(){
const paper_airplane_loop_16bit = (() => {
  // 宙返りする白い紙飛行機　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#232b45"),
    W: rgb("#ffffff"),
    P0: rgb("#8294b3"), P1: rgb("#adbed6"), P2: rgb("#d7e2f0"), P3: rgb("#f2f6fc"),
    T0: rgb("#4296d4"), T1: rgb("#7bc1ed"), T2: rgb("#bce4fa"), T3: rgb("#e8f7ff"),
    Y0: rgb("#ffe87a"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }

  // 可愛く美しい宙返りループ軌道
  function loopPos(u) {
    const a = u * Math.PI * 2;
    // 左下から入って上へくるりと宙返りし、右下へ流れる風らしい軌道
    const x = 34 + Math.sin(a) * 16.5 + Math.cos(a * 0.5 - 1.2) * 1.5;
    const y = 34 - Math.cos(a - Math.PI) * 17.5;
    return [x, y];
  }

  // 綺麗な楕円宙返り（ループ全体を正確に回って滑らかにつながる）
  function orbit(t) {
    const a = t * Math.PI * 2;
    const x = 34 + Math.cos(a) * 15.5;
    const y = 34 - Math.sin(a) * 15.5;
    return [x, y];
  }

  function scene(f) {
    const u = f / 48;

    // 淡い水色の飛行線ループ（後ろに長く伸びる軌道）
    part(() => {
      // ベースの薄いループ軌跡ドット（宙返りの輪が常に見える）
      for (let i = 0; i < 48; i++) {
        if (i % 2 !== 0) continue;
        const p = orbit(i / 48);
        px(p[0], p[1], C.T2);
      }
      // 導入の尻尾曲線（左から輪に入る線）と退出曲線（右へ抜ける線）
      for (let i = 0; i <= 14; i++) {
        const k = i / 14;
        if (i % 2 === 0) {
          px(9 + k * 17, 52 - k * 4.5, C.T1);
          px(42 + k * 17, 48 + Math.sin(k * 1.4) * 2.5, C.T1);
        }
      }
      // 飛行機の直後に続く鮮やかな水色リボン尾
      for (let k = 1; k <= 24; k++) {
        const age = k / 24;
        const pt = orbit((u - k * 0.014 + 1) % 1);
        const col = age < 0.25 ? C.T3 : (age < 0.6 ? C.T2 : C.T1);
        if (age < 0.72 || k % 2 === 0) {
          disc(pt[0], pt[1], age < 0.3 ? 1.3 : 0.7, col);
        }
      }
    }, C.T0);

    // 紙飛行機の現在位置と進行方向（くっきり折り目のついた白い機体）
    const pNow = orbit(u);
    const pNext = orbit((u + 0.015) % 1);
    const ang = Math.atan2(pNext[1] - pNow[1], pNext[0] - pNow[0]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const xf = (lx, ly) => [pNow[0] + lx * ca - ly * sa, pNow[1] + lx * sa + ly * ca];

    part(() => {
      // 奥の上側翼（真っ白）
      poly([xf(10.5, 0), xf(-8.5, -8.5), xf(-5.5, -1.2)], C.W);
      // 折り目の陰（センターキール）
      poly([xf(10.5, 0), xf(-5.5, -1.2), xf(-7.0, 2.2)], C.P1);
      // 最も深い谷折り内側
      poly([xf(10.5, 0), xf(-7.0, 2.2), xf(-3.8, 3.2)], C.P0);
      // 手前の翼面（明るい白〜青白グレー）
      poly([xf(10.5, 0), xf(-3.8, 3.2), xf(-7.8, 7.6)], (x, y) => {
        return ((x + y) & 1) === 0 ? C.P3 : C.P2;
      });
      // 先端と主翼の鋭い折り線ハイライト
      px(xf(9, 0)[0], xf(9, 0)[1], C.W);
    }, C.K);

    // 宙返りの頂点と底で弾ける可愛いきらめき星
    const s1 = f % 24;
    if (s1 < 7) {
      const r = [0, 1, 2, 2, 1, 1, 0][s1];
      for (let i = -r; i <= r; i++) {
        px(34 + i, 12, i === 0 ? C.W : C.Y0);
        px(34, 12 + i, i === 0 ? C.W : C.Y0);
      }
    }
    const s2 = (f + 12) % 24;
    if (s2 < 6) {
      const r = [0, 1, 2, 1, 1, 0][s2];
      for (let i = -r; i <= r; i++) {
        px(54 + i, 26, i === 0 ? C.W : C.T3);
        px(54, 26 + i, i === 0 ? C.W : C.T3);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_airplane_loop_16bit;
},
function(){
const pixel_glitch_shatter_fx_16bit = (() => {
  // モザイク片が跳ねる電脳グリッチ波　12fps・24コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#170e26"),
    W: rgb("#ffffff"),
    L0: rgb("#cbd7f5"),
    C0: rgb("#137ea3"), C1: rgb("#28d2f5"), C2: rgb("#9ef4ff"),
    M0: rgb("#8f1665"), M1: rgb("#f02997"), M2: rgb("#ff8fd0"),
    V0: rgb("#2a1b54"), V1: rgb("#4c328a"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }

  function block(x, y, w, h, c0, c1, c2) {
    rect(x, y, w, h, (pxX, pxY) => {
      if (pxY === y) return c2;
      if (pxX >= x + w - 1 || pxY >= y + h - 1) return c0;
      return c1;
    });
  }

  function scene(f) {
    // リズミカルなグリッチ波：拡大→左右スリップ→びりっと走査線→再集束
    const cyc = f % 12;
    const burst = [0.25, 0.7, 1.0, 0.85, 0.55, 0.9, 1.0, 0.75, 0.45, 0.3, 0.65, 0.4][cyc];
    const dir = f < 12 ? 1 : -1;
    const sx = Math.round(burst * 9) * dir;

    // 外側に弾ける紫・シアン・マゼンタの背景残像帯
    part(() => {
      const scanYs = [16, 22, 27, 33, 39, 44, 50];
      for (let i = 0; i < scanYs.length; i++) {
        const y = scanYs[i];
        const j = ((f * 5 + i * 7) % 9) - 4;
        const len = Math.round(12 + burst * 20 - Math.abs(i - 3) * 2);
        const rawX = 34 - Math.round(len / 2) + j + (i % 2 === 0 ? -sx : sx);
        const lx = Math.max(10, Math.min(57 - len, rawX));
        const col = i % 3 === 0 ? C.C1 : (i % 3 === 1 ? C.M1 : C.V1);
        rect(lx, y, Math.min(len, 46), (i === 3 && f % 4 < 2) ? 2 : 1, col);
      }
    }, C.K);

    // 中心から左右へずれて弾ける色収差ブロック層（シアン＆マゼンタ）
    part(() => {
      const cOff = -Math.round(3 + burst * 6);
      const mOff = Math.round(3 + burst * 6);
      // シアン側スライス塊
      block(25 + cOff, 18, 12, 6, C.C0, C.C1, C.C2);
      block(22 + cOff, 26, 15, 7, C.C0, C.C1, C.C2);
      block(26 + cOff, 35, 11, 6, C.C0, C.C1, C.C2);
      block(24 + cOff, 43, 10, 5, C.C0, C.C1, C.C2);
      // マゼンタ側スライス塊
      block(31 + mOff, 19, 11, 5, C.M0, C.M1, C.M2);
      block(32 + mOff, 27, 14, 7, C.M0, C.M1, C.M2);
      block(30 + mOff, 36, 13, 6, C.M0, C.M1, C.M2);
      block(33 + mOff, 44, 10, 4, C.M0, C.M1, C.M2);
    }, C.K);

    // 中心の眩しい白い電脳コア（びりっと割れる十字モザイク）
    part(() => {
      const coreShift = (f % 3 === 0) ? 2 * dir : (f % 3 === 1 ? -1 * dir : 0);
      block(29 + coreShift, 22, 10, 6, C.L0, C.W, C.W);
      block(26 - coreShift, 29, 16, 7, C.L0, C.W, C.W);
      block(28 + coreShift, 37, 12, 5, C.L0, C.W, C.W);
      // 白い走査線フラッシュ（びりっと横切る）
      const sy = 17 + ((f * 7) % 33);
      rect(10, sy, 48, 2, (x) => (x < 17 || x > 50) ? C.C2 : C.W);
      // 別の細い逆色走査線
      const sy2 = 49 - ((f * 5) % 28);
      rect(13, sy2, 42, 1, C.M2);
    }, C.K);

    // 四方へ跳ね飛ぶ小さなモザイク四角片（アウトライン付きでクッキリ）
    const shards = [
      { bx: 24, by: 20, dx: -11, dy: -7, sz: 4, c: [C.C0, C.C1, C.C2], p: 0 },
      { bx: 40, by: 19, dx: 11, dy: -7, sz: 4, c: [C.M0, C.M1, C.M2], p: 2 },
      { bx: 21, by: 34, dx: -10, dy: 2, sz: 5, c: [C.L0, C.W, C.W], p: 4 },
      { bx: 44, by: 32, dx: 10, dy: -3, sz: 4, c: [C.C0, C.C1, C.C2], p: 6 },
      { bx: 25, by: 45, dx: -11, dy: 6, sz: 4, c: [C.M0, C.M1, C.M2], p: 8 },
      { bx: 41, by: 44, dx: 10, dy: 6, sz: 5, c: [C.L0, C.W, C.W], p: 10 },
      { bx: 33, by: 16, dx: -3, dy: -5, sz: 3, c: [C.C0, C.C1, C.C2], p: 3 },
      { bx: 33, by: 50, dx: 4, dy: 4, sz: 3, c: [C.M0, C.M1, C.M2], p: 7 },
    ];
    for (const s of shards) {
      const t = ((f + s.p) % 12) / 12;
      const dist = Math.sin(t * Math.PI);
      const sx2 = Math.max(9, Math.min(59 - s.sz, Math.round(s.bx + s.dx * dist)));
      const sy2 = Math.max(10, Math.min(57 - s.sz, Math.round(s.by + s.dy * dist)));
      part(() => block(sx2, sy2, s.sz, s.sz, s.c[0], s.c[1], s.c[2]), C.K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pixel_glitch_shatter_fx_16bit;
},
function(){
const magnetic_page_bookmark_16bit = (() => {
  // ページを挟む猫耳磁石しおり　12fps・36コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#291a1c"),
    W: rgb("#ffffff"),
    O0: rgb("#6e3012"), O1: rgb("#9e4a1c"), O2: rgb("#cf6d2b"), O3: rgb("#f09b46"), O4: rgb("#ffca7d"),
    M0: rgb("#cfb396"), M1: rgb("#f2e0c7"), M2: rgb("#fff8ed"),
    P0: rgb("#c25d6b"), P1: rgb("#f29aa7"), P2: rgb("#ffccd4"),
    S0: rgb("#626d82"), S1: rgb("#a4b0c4"), S2: rgb("#e6ecf5"),
    G0: rgb("#c4c9d6"), G1: rgb("#eef1f7"),
    R0: rgb("#c93844"), B0: rgb("#3872c4"),
    Y0: rgb("#ffe169"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }

  function scene(f) {
    const ph = f / 36 * Math.PI * 2;
    // 上下のパーツが開いて「ぱちん！」と合わさり可愛く揺れる
    const snap = f < 16 ? Math.sin(f / 16 * Math.PI) : 0;
    const sway = Math.round(Math.sin(ph) * 2.2);
    const squash = (f === 16 || f === 17) ? 1 : 0;
    const happy = (f >= 15 && f <= 26);

    const cx = 34 + sway;
    const gap = Math.round(snap * 4.5);

    // 挟んでいる本の白いページの角（下側から覗く雰囲気）
    part(() => {
      poly([[cx - 19, 43], [cx + 19, 41], [cx + 21, 56], [cx - 17, 58]], (x, y) => {
        if (y > 54) return C.G0;
        if (x > cx + 14) return C.G1;
        return C.W;
      });
      line(cx - 15, 48, cx + 15, 46, C.G0);
      line(cx - 15, 52, cx + 14, 50, C.G1);
    }, C.K);

    // 裏側パーツ（折り目の奥に隠れている下半分のマグネット側）
    part(() => {
      poly([[cx - 14, 30], [cx + 14, 30], [cx + 15, 50 + gap * 0.4], [cx - 15, 50 + gap * 0.4]], (x, y) => {
        return y > 44 ? C.O0 : C.O1;
      });
      // 下側の磁石パッド（開くと赤と銀が見える）
      if (gap > 0) {
        rect(cx - 7, 43 + gap * 0.2, 14, 5, (x) => x < cx ? C.R0 : C.B0);
        rect(cx - 5, 44 + gap * 0.2, 10, 3, C.S2);
      }
    }, C.K);

    // 二つ折りの上ヒンジ背（折り返しリボン）
    part(() => {
      poly([[cx - 13, 10 + squash], [cx + 13, 10 + squash], [cx + 14, 21], [cx - 14, 21]], (x, y) => {
        if (y < 13 + squash) return C.O4;
        return x < cx ? C.O3 : C.O2;
      });
    }, C.K);

    // 手前の茶トラ猫の顔パーツ（ぱちんと下へ合う）
    const fy = -gap * 0.65 + squash;
    part(() => {
      // とがった猫耳（左右）
      poly([[cx - 14, 21 + fy], [cx - 13, 9 + fy], [cx - 4, 17 + fy]], (x, y) => y < 14 + fy ? C.O4 : C.O2);
      poly([[cx - 12, 19 + fy], [cx - 11.5, 13 + fy], [cx - 7, 17.5 + fy]], C.P1);
      poly([[cx + 14, 21 + fy], [cx + 13, 9 + fy], [cx + 4, 17 + fy]], (x, y) => y < 14 + fy ? C.O3 : C.O1);
      poly([[cx + 12, 19 + fy], [cx + 11.5, 13 + fy], [cx + 7, 17.5 + fy]], C.P0);

      // 丸っこいブックマーク猫の顔プレート
      const headY = 31 + fy;
      for (let y = Math.floor(headY - 14); y <= Math.ceil(headY + 13); y++) {
        for (let x = Math.floor(cx - 16); x <= Math.ceil(cx + 16); x++) {
          const u = (x - cx) / 15.5, v = (y - headY) / 13.0;
          if (u * u + v * v > 1.0) continue;
          let col = C.O2;
          if (-0.4 * u - 0.6 * v > 0.35) col = C.O4;
          else if (-0.4 * u - 0.6 * v > 0.05) col = C.O3;
          else if (v > 0.5 || u > 0.5) col = C.O1;
          // クリームの口周り
          if (v > 0.15 && Math.abs(u) < 0.55 && ((u * u) / 0.3 + ((v - 0.45) * (v - 0.45)) / 0.28 < 1)) {
            col = v > 0.7 ? C.M0 : (v > 0.35 ? C.M2 : C.M1);
          }
          px(x, y, col);
        }
      }
      // 茶トラの縞模様（おでこM字＋頬2本ずつ）
      rect(cx - 1, 19 + fy, 2, 5, C.O0);
      rect(cx - 5, 20 + fy, 2, 4, C.O0);
      rect(cx + 3, 20 + fy, 2, 4, C.O0);
      line(cx - 14, 28 + fy, cx - 10, 29 + fy, C.O0);
      line(cx - 14, 32 + fy, cx - 10, 32 + fy, C.O0);
      line(cx + 10, 29 + fy, cx + 14, 28 + fy, C.O0);
      line(cx + 10, 32 + fy, cx + 14, 32 + fy, C.O0);

      // ほっぺのピンクチーク
      disc(cx - 9, 34 + fy, 2.0, C.P1);
      disc(cx + 9, 34 + fy, 2.0, C.P1);

      // 目（ぱちん直後は嬉しそうににっこり！）
      if (happy) {
        line(cx - 8, 30 + fy, cx - 6, 28 + fy, C.K);
        line(cx - 6, 28 + fy, cx - 4, 30 + fy, C.K);
        line(cx + 4, 30 + fy, cx + 6, 28 + fy, C.K);
        line(cx + 6, 28 + fy, cx + 8, 30 + fy, C.K);
      } else {
        disc(cx - 6, 29 + fy, 1.9, C.K); px(cx - 7, 28 + fy, C.W);
        disc(cx + 6, 29 + fy, 1.9, C.K); px(cx + 5, 28 + fy, C.W);
      }

      // 小さなピンクの鼻とω口
      px(cx, 32 + fy, C.P0); px(cx - 1, 32 + fy, C.P1); px(cx + 1, 32 + fy, C.P1);
      px(cx - 2, 34 + fy, C.K); px(cx - 1, 35 + fy, C.K); px(cx, 34 + fy, C.K);
      px(cx + 1, 35 + fy, C.K); px(cx + 2, 34 + fy, C.K);

      // 底縁の銀色マグネットマーク（少し覗く可愛いアクセント）
      rect(cx - 5, 42 + fy, 10, 2, C.S1);
      rect(cx - 3, 42 + fy, 6, 1, C.S2);
    }, C.K);

    // ぱちんと閉じた瞬間の可愛いきらめき＆小さなハート
    if (f >= 15 && f <= 23) {
      const k = f - 15;
      const sx = cx + 18, sy = 15 - Math.floor(k * 0.6);
      px(sx, sy, C.Y0); px(sx - 1, sy, C.W); px(sx + 1, sy, C.W);
      px(sx, sy - 1, C.W); px(sx, sy + 1, C.W);
      // 磁石が合わさった合図ライン
      if (k < 4) {
        line(cx - 19, 41, cx - 16, 41, C.Y0);
        line(cx + 16, 41, cx + 19, 41, C.Y0);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_page_bookmark_16bit;
},
function(){
const japanese_tansu_tea_cabinet_16bit = (() => {
  // ガラス引き戸のレトロ水屋箪笥　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#211516"),
    W: rgb("#ffffff"),
    W0: rgb("#381f17"), W1: rgb("#573123"), W2: rgb("#7a4632"), W3: rgb("#a36243"), W4: rgb("#cc8962"),
    I0: rgb("#42281c"), I1: rgb("#6b4430"), I2: rgb("#946246"),
    G0: rgb("#597880"), G1: rgb("#89aeb0"), G2: rgb("#b8d6d4"), G3: rgb("#e2f2f0"),
    M0: rgb("#2e2726"), M1: rgb("#594c42"), M2: rgb("#a38249"), M3: rgb("#d9b15e"), M4: rgb("#fae294"),
    T0: rgb("#a64c34"), T1: rgb("#d66e4e"),
    E0: rgb("#477553"), E1: rgb("#7cb083"), E2: rgb("#dce8e4"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }

  function wood(x, y, base) {
    const grain = ((x * 3 + Math.floor(Math.sin(y * 0.45) * 2)) % 9 === 0);
    if (grain && base === C.W2) return C.W1;
    if (grain && base === C.W3) return C.W2;
    return base;
  }

  function scene(f) {
    // 引き戸がすっと少しだけ横に滑ってまた閉じる和やかな動き
    let slide = 0;
    if (f >= 6 && f < 16) slide = (1 - Math.cos((f - 6) / 10 * Math.PI)) * 0.5;
    else if (f >= 16 && f < 26) slide = 1;
    else if (f >= 26 && f < 36) slide = (1 + Math.cos((f - 26) / 10 * Math.PI)) * 0.5;
    const dx = Math.round(slide * 8);
    const glint = (f >= 10 && f <= 30) ? (f - 10) * 1.4 : -20;

    // 頑丈な木製フレーム・脚・天板
    part(() => {
      // 四角い台座脚
      rect(11, 55, 7, 3, (x) => x < 14 ? C.W2 : C.W0);
      rect(50, 55, 7, 3, (x) => x < 54 ? C.W2 : C.W0);
      rect(18, 55, 32, 2, C.W0);

      // 箪笥メイン外枠
      rect(10, 14, 48, 42, (x, y) => {
        if (x < 13 || y < 17) return wood(x, y, C.W3);
        if (x > 54 || y > 53) return C.W0;
        return wood(x, y, C.W2);
      });

      // 少し張り出した天板コーニス
      rect(8, 11, 52, 4, (x, y) => {
        if (y === 11) return C.W4;
        if (y === 12) return C.W3;
        if (y === 13) return C.W2;
        return C.W0;
      });
      // 四隅の黒い鉄金具（和箪笥らしさ）
      rect(10, 15, 3, 2, C.M0); px(11, 15, C.M1);
      rect(55, 15, 3, 2, C.M0);
      rect(10, 53, 3, 3, C.M0);
      rect(55, 53, 3, 3, C.M0);
    }, C.K);

    // 上段：棚の内部空間と可愛い急須・湯呑み
    rect(13, 17, 42, 19, (x, y) => {
      if (y === 17 || y === 18) return C.I0;
      if (x < 16 || x > 52) return C.I0;
      return y === 26 ? C.I2 : C.I1;
    });
    // 中仕切り棚板
    rect(13, 26, 42, 2, (x, y) => y === 26 ? C.W3 : C.W0);
    // 左棚の茶道具（白磁碗と緑茶湯呑）
    part(() => {
      rect(17, 21, 5, 5, C.E2); px(18, 21, C.W); px(21, 24, C.G1);
      rect(24, 22, 4, 4, C.E0); rect(24, 22, 2, 2, C.E1);
    }, C.K);
    // 右下棚の赤い急須（引き戸が開くとくっきり顔を出す！）
    part(() => {
      disc(45, 32, 3.6, C.T0);
      disc(44, 31, 2.5, C.T1);
      line(41, 31, 39, 30, C.T1);
      line(48, 31, 51, 32, C.W2);
      px(45, 28, C.T1);
      px(43, 30, C.W);
      // 隣の青磁湯呑
      rect(36, 31, 4, 5, C.E0);
      rect(36, 31, 2, 3, C.E1);
      px(37, 31, C.E2);
    }, C.K);
    // 左下棚の小壺
    part(() => {
      rect(18, 30, 5, 6, (x) => x < 20 ? C.E1 : C.E0);
      rect(19, 29, 3, 1, C.E2);
    }, C.K);

    // 左の格子ガラス引き戸（固定側）
    function drawGlassDoor(x0, w, isFront) {
      const y0 = 17, h = 19;
      // ガラス面
      for (let y = y0 + 2; y < y0 + h - 2; y++) {
        for (let x = x0 + 2; x < x0 + w - 2; x++) {
          const d = (x - x0) + (y - y0);
          let col = C.G1;
          if (Math.abs((x - x0) * 0.8 + (y - y0) - glint) < 1.6) col = C.W;
          else if (d < 10) col = C.G3;
          else if (d < 17) col = C.G2;
          else if (d > 29) col = C.G0;
          // 格子戸越しにうっすら茶器のシルエットを残す
          if (main[y * N + x] === C.T1 || main[y * N + x] === C.T0) {
            col = (col === C.W) ? C.W : C.G0;
          }
          // 格子部分（木枠桟）
          const gx = (x - (x0 + 2)) % 6 === 0;
          const gy = (y - (y0 + 2)) % 5 === 0;
          if (gx || gy) col = isFront ? C.W2 : C.W1;
          px(x, y, col);
        }
      }
      // 木枠本体
      rect(x0, y0, w, 2, isFront ? C.W3 : C.W2);
      rect(x0, y0 + h - 2, w, 2, C.W0);
      rect(x0, y0, 2, h, isFront ? C.W3 : C.W2);
      rect(x0 + w - 2, y0, 2, h, C.W0);
      // 掘り込み引き手（真鍮の丸座）
      const hx = isFront ? x0 + w - 3 : x0 + 2;
      rect(hx, y0 + 8, 2, 4, C.M0);
      px(hx, y0 + 9, C.M3);
    }

    // 奥の左戸を描いてから、手前の右戸をスライドさせて重ねる
    part(() => drawGlassDoor(13, 21, false), C.K);
    part(() => drawGlassDoor(34 - dx, 21, true), C.K);

    // 上段と下段を分ける横框（中仕切りビーム）
    part(() => {
      rect(10, 36, 48, 3, (x, y) => y === 36 ? C.W3 : (y === 37 ? C.W2 : C.W0));
    }, C.K);

    // 下段：小さな引き出し4杯＋広い下段引き出し1杯
    const smallDrawers = [
      [13, 40, 20, 6], [35, 40, 20, 6],
    ];
    for (const d of smallDrawers) {
      part(() => {
        rect(d[0], d[1], d[2], d[3], (x, y) => {
          if (y === d[1]) return C.W3;
          if (y === d[1] + d[3] - 1) return C.W0;
          return wood(x, y, C.W2);
        });
        // 鉄座プレートと真鍮の丸引き手環
        const mx = d[0] + Math.floor(d[2] / 2);
        rect(mx - 3, d[1] + 2, 6, 2, C.M0);
        rect(mx - 1, d[1] + 2, 2, 2, C.M3);
        px(mx - 1, d[1] + 2, C.M4);
      }, C.K);
    }
    // 最下段のワイド引き出し
    part(() => {
      rect(13, 47, 42, 6, (x, y) => {
        if (y === 47) return C.W3;
        if (y === 52) return C.W0;
        return wood(x, y, C.W2);
      });
      for (const mx of [23, 45]) {
        rect(mx - 3, 49, 6, 2, C.M0);
        rect(mx - 1, 49, 2, 2, C.M3);
        px(mx - 1, 49, C.M4);
      }
      // 中央のレトロな鍵座飾り
      rect(32, 48, 4, 4, C.M0);
      px(33, 49, C.M2); px(34, 49, C.M2);
    }, C.K);

    // 閉じ終わりの小さな真鍮きらめき
    if (f >= 36 && f <= 40) {
      px(52 - dx, 26, C.W); px(52 - dx, 25, C.M4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_tansu_tea_cabinet_16bit;
},
function(){
const fluffy_shiba_curl_tail_16bit = (() => {
  // くるんと巻いた柴犬の尾　12fps・24コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#261816"),
    W: rgb("#fffdf5"),
    F0: rgb("#6e3218"), F1: rgb("#a34e1f"), F2: rgb("#d4772f"), F3: rgb("#f0a04d"), F4: rgb("#ffc475"),
    C0: rgb("#bda07d"), C1: rgb("#e0c8a6"), C2: rgb("#f5e8d2"), C3: rgb("#fffaf0"),
    P0: rgb("#ff8f9e"), Y0: rgb("#ffe375"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }

  function scene(f) {
    // 嬉しい気持ちを伝えるように左右へぷりぷり小刻みに振れる
    const ph = f / 24 * Math.PI * 2;
    const wag = Math.sin(ph * 2); // 24コマで2往復の軽快なぷりぷり振り！
    const baseRot = wag * 0.14;
    const tipLag = Math.sin(ph * 2 - 0.8) * 0.12;
    const pivX = 19, pivY = 50;

    const rot = (x, y, ang) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const dx = x - pivX, dy = y - pivY;
      return [pivX + dx * ca - dy * sa, pivY + dx * sa + dy * ca];
    };

    // 付け根のふんわりしたお尻の毛束（柴尻の安心感）
    part(() => {
      const hp = rot(19, 51, baseRot * 0.25);
      disc(hp[0] - 2, hp[1] + 2, 7.2, C.F1);
      disc(hp[0] - 2, hp[1] + 1, 6.2, C.F2);
      disc(hp[0] + 1, hp[1] + 2, 5.2, C.C1);
      disc(hp[0] + 1, hp[1] + 3, 3.6, C.C2);
      // ふわふわ房の毛先
      disc(hp[0] - 7, hp[1] + 1, 2.5, C.F2);
      disc(hp[0] - 5, hp[1] - 3, 2.4, C.F3);
    }, C.K);

    // くるんと巻いた柴犬のふさふさ尻尾本体（下から時計回りに渦巻き）
    part(() => {
      // 螺旋軌道に沿って丸みある毛束セグメントを重ねて立体感を出す
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = Math.PI * 0.62 - u * Math.PI * 1.98;
        const spiralR = 17.5 - u * 11.2;
        const sx0 = 35 + Math.cos(a) * spiralR;
        const sy0 = 32 + Math.sin(a) * spiralR;
        // 外側が太くふわふわ、先端がくるんと少し細くなる
        const rad = 7.6 + Math.sin(u * Math.PI * 0.9) * 2.8 - u * 2.0;
        const localAng = baseRot + tipLag * u;
        const p = rot(sx0, sy0, localAng);

        // 各毛束の陰影（外背側は茶色グラデ、内側と先端側はクリーム色！）
        disc(p[0], p[1], rad, (x, y) => {
          const dx = (x - p[0]) / rad, dy = (y - p[1]) / rad;
          // 巻きの内側方向（中心(35,32)向き）ほどクリームふわふわ毛
          const toCenter = (35 - x) * Math.cos(a) + (32 - y) * Math.sin(a);
          const lum = -0.45 * dx - 0.55 * dy + 0.3;
          if (u > 0.78) {
            return lum > 0.35 ? C.C3 : (lum > 0 ? C.C2 : C.C1);
          }
          if (toCenter < -rad * 0.15) {
            if (lum > 0.48) return C.C3;
            if (lum > 0.15) return C.C2;
            return C.C1;
          }
          // 背中の香ばしい赤茶毛
          if (lum > 0.58) return C.F4;
          if (lum > 0.28) return C.F3;
          if (lum > -0.05) return C.F2;
          if (lum > -0.35) return C.F1;
          return C.F0;
        });

        // 外周のふさふさ房ツンツン（ぬいぐるみの塊感を消し毛並み感を出す）
        if (i % 4 === 2 && u < 0.85) {
          const nx = Math.cos(a), ny = Math.sin(a);
          const tuft = rot(sx0 + nx * (rad + 0.6), sy0 + ny * (rad + 0.6), localAng);
          disc(tuft[0], tuft[1], 2.5, u > 0.5 ? C.F4 : C.F3);
          px(tuft[0], tuft[1], C.F4);
        }
      }
      // くるんと巻いた先端のクリーム毛房
      const tipP = rot(34, 30, baseRot + tipLag * 1.1);
      disc(tipP[0], tipP[1], 3.8, C.C2);
      disc(tipP[0] - 1, tipP[1] - 1, 2.4, C.C3);
      // 渦中央の濃い影（巻き込みの立体感！）
      const innerP = rot(34, 35, baseRot + tipLag * 0.5);
      disc(innerP[0], innerP[1], 1.7, C.F0);
    }, C.K);

    // 嬉しい「ぷりぷり」動きライン（左右の振れピーク時にポップ出現）
    if (Math.abs(wag) > 0.55) {
      if (wag > 0) {
        line(55, 19, 58, 16, C.Y0);
        line(57, 25, 60, 24, C.C2);
        px(59, 20, C.W);
      } else {
        line(11, 22, 8, 19, C.Y0);
        line(10, 28, 7, 27, C.C2);
        px(9, 23, C.W);
      }
    }
    // 幸福感の小さなきらめき
    if (f < 6 || (f >= 12 && f < 18)) {
      const sx = f < 12 ? 52 : 16;
      const sy = f < 12 ? 12 : 14;
      px(sx, sy, C.W); px(sx - 1, sy, C.P0); px(sx + 1, sy, C.P0);
      px(sx, sy - 1, C.Y0); px(sx, sy + 1, C.Y0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fluffy_shiba_curl_tail_16bit;
},
function(){
const sea_glass_crab_spirit_16bit = (() => {
  // 色ガラスを背負う浜辺の精霊ガニ　12fps・36コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#1c2133"),
    W: rgb("#ffffff"),
    S0: rgb("#7890ad"), S1: rgb("#abc0d6"), S2: rgb("#d8e6f2"), S3: rgb("#f0f7fc"),
    P0: rgb("#cf6b76"), P1: rgb("#f79ea4"),
    B0: rgb("#175a82"), B1: rgb("#2d94bd"), B2: rgb("#6cd4ed"), B3: rgb("#c4f6ff"),
    G0: rgb("#1b634b"), G1: rgb("#32a376"), G2: rgb("#6ee0a6"), G3: rgb("#c7fce0"),
    M0: rgb("#9ab0c7"), M1: rgb("#d2e3f0"), M2: rgb("#f5fbff"),
    Y0: rgb("#fff29e"), A0: rgb("#87f7ea"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      if (w <= 1) px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
      else disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w * 0.5, c);
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }

  function seaGlass(cx, cy, rx, ry, r0, r1, r2, r3) {
    ell(cx, cy, rx, ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      // すりガラスの柔らかい光透過グラデーション
      const l = -0.45 * u - 0.55 * v + 0.55 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      if (l > 0.72) return r3;
      if (l > 0.42) return r2;
      if (l > 0.1) return r1;
      return r0;
    });
    // フロストガラスの丸み艶ドット
    px(cx - rx * 0.35, cy - ry * 0.35, C.W);
  }

  function scene(f) {
    const ph = f / 36 * Math.PI * 2;
    // 横歩きでトコトコ揺れるステップ＋ハサミ交互ぱちぱち
    const sx = Math.sin(ph) * 2.8;
    const bounce = Math.abs(Math.sin(ph * 3)) * 1.4;
    const cx = 34 + sx;
    const cy = 42 - bounce;
    const lClap = (f % 18 < 6) ? 1 : 0;
    const rClap = ((f + 9) % 18 < 6) ? 1 : 0;
    const gw = Math.sin(ph * 2) * 0.7;

    // 浜辺の小さな接地影ライン
    const shR = Math.round(16 - bounce * 2);
    for (let x = Math.round(cx - shR); x <= Math.round(cx + shR); x++) px(x, 53, C.S1);
    for (let x = Math.round(cx - shR * 0.7); x <= Math.round(cx + shR * 0.7); x++) px(x, 54, C.S0);

    // 交互に元気よく動く3対の白い脚
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const step = Math.sin(ph * 3 + i * 2.1 + (side > 0 ? 1.5 : 0)) * 2.2;
        const hipX = cx + side * (11 + i * 1.0);
        const hipY = cy + 2 + i * 2.1;
        const kneeX = cx + side * (17 + i * 1.6);
        const kneeY = hipY - 1 + step * 0.6;
        const footX = cx + side * (20 + i * 2.1);
        const footY = 51 + (step > 0 ? -Math.abs(step) * 0.9 : 0);
        part(() => {
          line(hipX, hipY, kneeX, kneeY, C.S2, 2.4);
          line(kneeX, kneeY, footX, footY, C.S1, 2.0);
          px(kneeX, kneeY, C.W);
          px(footX, footY, C.P1);
        }, C.K);
      }
    }

    // 小さな白い精霊ガニの丸い甲羅と可愛らしい顔
    part(() => {
      ell(cx, cy, 13.5, 9.5, (x, y) => {
        const u = (x - cx) / 13.5, v = (y - cy) / 9.5;
        const l = -0.4 * u - 0.55 * v + 0.68 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        if (l > 0.72) return C.W;
        if (l > 0.42) return C.S3;
        if (l > 0.12) return C.S2;
        if (l > -0.18) return C.S1;
        return C.S0;
      });
      // ほっぺのピンクとちょこんとした微笑み
      disc(cx - 7, cy + 2, 1.8, C.P1);
      disc(cx + 7, cy + 2, 1.8, C.P1);
      px(cx - 2, cy + 4, C.K); px(cx - 1, cy + 5, C.K); px(cx, cy + 5, C.K); px(cx + 1, cy + 5, C.K); px(cx + 2, cy + 4, C.K);
    }, C.K);

    // ちょこんと立つ可愛い目柄（つぶらな瞳）
    for (const side of [-1, 1]) {
      const bob = Math.sin(ph * 3 + side) * 0.7;
      part(() => {
        line(cx + side * 5, cy - 6, cx + side * 6, cy - 11 + bob, C.S2, 2.5);
        disc(cx + side * 6, cy - 11 + bob, 2.3, C.K);
        px(cx + side * 6 - 1, cy - 12 + bob, C.W);
      }, C.K);
    }

    // 背中に積まれた色とりどりの丸いシーグラス（青・緑・白！）
    part(() => {
      // 土台の白いシーグラス片
      seaGlass(cx - 6 + gw * 0.4, cy - 8, 5.2, 4.0, C.M0, C.M1, C.M2, C.W);
      // 右の緑のシーグラス欠片
      seaGlass(cx + 6 + gw * 0.5, cy - 9, 5.6, 4.5, C.G0, C.G1, C.G2, C.G3);
      // 手前中央の大きな青いシーグラス宝石
      seaGlass(cx - 1 + gw * 0.8, cy - 13, 6.2, 4.8, C.B0, C.B1, C.B2, C.B3);
      // 上に乗った小ぶりの緑＆白の欠片
      seaGlass(cx + 5 + gw, cy - 17, 4.0, 3.2, C.G0, C.G1, C.G2, C.G3);
      seaGlass(cx - 4 + gw, cy - 19, 3.8, 3.0, C.M0, C.M1, C.M2, C.W);
      // 頂点の小さな青ドロップ
      seaGlass(cx + gw * 1.1, cy - 23, 3.0, 2.6, C.B0, C.B1, C.B2, C.B3);
    }, C.K);

    // 左右に交互にぱちぱち鳴らすハサミ（可愛いサンゴ色の先）
    for (const side of [-1, 1]) {
      const clap = side < 0 ? lClap : rClap;
      const lift = clap ? -4 : -1;
      const hx = cx + side * 15;
      const hy = cy - 4 + lift;
      part(() => {
        // 腕アーム
        line(cx + side * 10, cy, hx - side * 2, hy + 2, C.S2, 3.2);
        // ハサミの丸い胴部
        disc(hx, hy, 4.3, C.S3);
        disc(hx + side * 1, hy + 1, 2.8, C.S1);
        // 動く上あご・下あご（ぱちぱち開閉）
        const jaw = clap ? 1 : 3;
        line(hx, hy - jaw, hx + side * 4, hy - jaw - 2, C.P1, 2.2);
        line(hx, hy + 1, hx + side * 4, hy + 2, C.P0, 1.8);
        px(hx - side, hy - 2, C.W);
      }, C.K);
      // ぱちんと鳴らした時の小さな合図ライン
      if (clap) {
        const sx0 = hx + side * 6, sy0 = hy - 3;
        px(sx0, sy0, C.Y0);
        px(sx0 + side, sy0 - 2, C.W);
      }
    }

    // 精霊らしい小さな光粒（青緑の揺れる光の雫）
    const m1 = f % 18;
    if (m1 < 12) {
      const my = 20 - m1 * 0.7;
      px(cx + 12, my, C.A0);
      if (m1 < 6) px(cx + 12, my - 1, C.W);
    }
    const m2 = (f + 9) % 18;
    if (m2 < 12) {
      const my = 24 - m2 * 0.8;
      px(cx - 12, my, C.B3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_glass_crab_spirit_16bit;
},
function(){
const titration_conical_drop_16bit = (() => {
  // 色が変わる中和滴定フラスコ　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#1a2033"),
    W: rgb("#ffffff"),
    G0: rgb("#708fb0"), G1: rgb("#a6c4de"), G2: rgb("#d8eefc"), G3: rgb("#f2faff"),
    M0: rgb("#384059"), M1: rgb("#64708f"), M2: rgb("#9aa8c4"),
    S0: rgb("#1e4e73"), S1: rgb("#3a8ac4"), S2: rgb("#7bc8f2"),
    A0: rgb("#76b2d4"), A1: rgb("#abdcf2"), A2: rgb("#d8f3fc"), A3: rgb("#f0fbff"),
    P0: rgb("#9e2c60"), P1: rgb("#d6548e"), P2: rgb("#f294bd"), P3: rgb("#ffcce0"), P4: rgb("#ffebf3"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function scene(f) {
    // 1回目の滴下(f=0..11)で透明→淡い桃色へ、2回目の滴下(f=24..35)で桃色→透明へ戻る
    let pink = 0;
    if (f >= 12 && f <= 20) pink = (f - 12) / 8;
    else if (f > 20 && f < 36) pink = 1;
    else if (f >= 36 && f <= 44) pink = 1 - (f - 36) / 8;
    else pink = 0;

    // 滴下ドロップ位置
    let dropY = -1;
    if (f >= 3 && f <= 11) dropY = 27 + (f - 3) * 2.5;
    else if (f >= 27 && f <= 35) dropY = 27 + (f - 27) * 2.5;
    const hitAge = (f >= 12 && f <= 18) ? f - 12 : ((f >= 36 && f <= 42) ? f - 36 : -1);

    // 上部のビュレット支持金具ヒント（右から管を挟む）
    part(() => {
      rect(38, 12, 11, 3, (x, y) => y === 12 ? C.M2 : (y === 14 ? C.M0 : C.M1));
      rect(46, 9, 3, 9, C.M1);
      px(47, 10, C.M2);
    }, C.K);

    // 上部の細いガラス管（ビュレット）と青コック
    part(() => {
      // 上端〜胴体ガラス管
      rect(30, 7, 9, 13, (x) => {
        if (x === 31 || x === 32) return C.W;
        if (x === 37 || x === 38) return C.G0;
        if (x >= 33 && x <= 36) return C.A2;
        return C.G2;
      });
      // 上縁リム
      rect(29, 6, 11, 2, (x) => x < 34 ? C.W : C.G1);
      // 細かい目盛り線
      for (const my of [10, 13, 16, 19]) {
        px(35, my, C.G0); px(36, my, C.G0);
      }
      // 青いコック（活栓ハンドル）
      rect(25, 20, 19, 3, (x, y) => y === 20 ? C.S2 : (y === 22 ? C.S0 : C.S1));
      rect(32, 19, 5, 5, (x, y) => (x < 34 && y < 22) ? C.S2 : C.S0);
      // 細いテーパーノズル先端
      poly([[32, 24], [37, 24], [35, 28], [34, 28]], (x) => x <= 34 ? C.G3 : C.G0);
      // 滴下直前に先端へ膨らむ雫
      if ((f >= 0 && f <= 2) || (f >= 24 && f <= 26)) {
        px(34, 29, C.A2); px(35, 29, C.A1);
        if (f % 24 >= 1) { px(34, 30, C.W); px(35, 30, C.A2); }
      }
    }, C.K);

    // 落下中の雫
    if (dropY > 0 && dropY < 48) {
      part(() => {
        const y = Math.round(dropY);
        px(34, y, C.W); px(35, y, C.A1);
        px(34, y - 1, C.A2);
        px(34, y + 1, C.A1); px(35, y + 1, C.A0);
      }, C.K);
    }

    // 下の三角フラスコ（透明〜淡い桃色に変化する中和液入り）
    part(() => {
      // フラスコの口リム（ダブルリップ）
      rect(28, 33, 13, 3, (x, y) => y === 33 ? C.W : (x < 33 ? C.G2 : C.G0));
      // 細首
      rect(29, 36, 11, 6, (x) => {
        if (x === 31) return C.W;
        if (x > 37) return C.G0;
        return C.G2;
      });
      // 三角ボディ（ガラス全体）
      poly([[29, 41], [40, 41], [52, 57], [49, 60], [20, 60], [17, 57]], (x, y) => {
        if (y >= 59) return C.G0;
        if (x < 24 && y > 48) return C.G3;
        return C.G2;
      });

      // 中の溶液（透明水色↔淡い桃色をベイヤーディザー波で滑らかに変化）
      const topY = 48;
      poly([[23.5, topY], [45.5, topY], [51, 57], [48.5, 59], [20.5, 59], [18, 57]], (x, y) => {
        const d = Math.hypot((x - 34.5) * 0.7, y - topY) / 14;
        const pLocal = Math.max(0, Math.min(1, pink * 1.45 - d * 0.45));
        const isPink = pLocal > dither(x, y);
        const depth = (y - topY) / 11;
        if (isPink) {
          if (y === topY) return C.P4;
          if (depth < 0.35) return C.P3;
          if (depth < 0.72) return C.P2;
          if (depth < 0.9) return C.P1;
          return C.P0;
        }
        if (y === topY) return C.W;
        if (depth < 0.38) return C.A3;
        if (depth < 0.72) return C.A2;
        if (depth < 0.9) return C.A1;
        return C.A0;
      });

      // 液面の楕円メニスカスハイライト＆波紋
      const rx = 10.5;
      for (let x = Math.round(34.5 - rx); x <= Math.round(34.5 + rx); x++) {
        const u = (x - 34.5) / rx;
        const yy = Math.round(topY + (1 - u * u) * 0.8);
        if (hitAge >= 0 && Math.abs(Math.abs(x - 34.5) - hitAge * 1.6) < 1.3) {
          px(x, yy, C.W);
        } else if (Math.abs(u) < 0.75) {
          px(x, yy, pink > 0.5 ? C.P4 : C.W);
        }
      }

      // 滴下ヒット時の小さな飛び跳ね粒
      if (hitAge >= 0 && hitAge < 4) {
        const sp = hitAge + 1;
        px(34 - sp * 1.3, topY - 2 - (hitAge === 1 ? 1 : 0), pink > 0.4 ? C.P3 : C.W);
        px(35 + sp * 1.3, topY - 2 - (hitAge === 1 ? 1 : 0), pink > 0.4 ? C.P3 : C.W);
      }

      // ガラスの美しい垂直光沢ハイライト
      line(31, 42, 22, 55, C.W);
      line(32, 42, 24, 54, C.G3);
      line(42, 45, 48, 55, C.G1);
      // 底縁の白い照り返し
      line(23, 58, 42, 58, C.W);
    }, C.K);

    // 液色が桃色へふわっと変わる時の小さなキラキラ
    if (pink > 0.65 && (f % 12 < 5)) {
      px(25, 53, C.W); px(43, 52, C.P4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return titration_conical_drop_16bit;
},
function(){
const electric_wine_opener_16bit = (() => {
  // コルクを抜く電動ワイン開栓機　12fps・36コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#1b1824"),
    W: rgb("#ffffff"),
    B0: rgb("#1a1a26"), B1: rgb("#2b2d42"), B2: rgb("#424663"), B3: rgb("#63688c"), B4: rgb("#959dc2"),
    G0: rgb("#664818"), G1: rgb("#a37628"), G2: rgb("#d9ad4a"), G3: rgb("#f5d87d"), G4: rgb("#fff2bd"),
    A0: rgb("#49637a"), A1: rgb("#7da3bf"), A2: rgb("#b8d9ed"), A3: rgb("#e3f5fc"),
    S0: rgb("#4d5669"), S1: rgb("#808ba3"), S2: rgb("#bac4d6"), S3: rgb("#edf2fa"),
    C0: rgb("#663b22"), C1: rgb("#9c633b"), C2: rgb("#cc905e"),
    L0: rgb("#154cb0"), L1: rgb("#2b88ff"), L2: rgb("#7cc8ff"), L3: rgb("#d4f4ff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      if (w <= 1) px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
      else disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w * 0.5, c);
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function cyl(x, x0, x1, r) {
    const u = (x - x0) / (x1 - x0);
    if (u < 0.14) return r[1];
    if (u < 0.34) return r[3];
    if (u < 0.58) return r[2];
    if (u < 0.82) return r[1];
    return r[0];
  }

  function scene(f) {
    const ph = f / 36 * Math.PI * 2;
    const ledPulse = 0.5 + 0.5 * Math.sin(ph * 3);
    const vib = (f % 6 === 0) ? 1 : 0;

    // 動作中の洗練された青いLEDオーラ光粒（左右にきらり）
    if (ledPulse > 0.55) {
      const r = ledPulse > 0.85 ? 2 : 1;
      for (let i = -r; i <= r; i++) {
        px(16 + i, 15, i === 0 ? C.L3 : C.L1);
        px(52 + i, 15, i === 0 ? C.L3 : C.L1);
      }
      px(16, 15 - 1, C.L2); px(52, 15 - 1, C.L2);
    }

    // 上部マットブラック＆ゴールドの本体ボディ
    part(() => {
      // 最上部の丸みを帯びたゴールドキャップ
      rect(27, 7, 15, 2, (x) => cyl(x, 27, 41, [C.G0, C.G1, C.G2, C.G3]));
      rect(25, 9, 19, 3, (x) => cyl(x, 25, 43, [C.G0, C.G1, C.G2, C.G4]));

      // 黒い円筒本体（わずかにテーパーして上品な佇まい）
      for (let y = 12; y <= 36; y++) {
        const hw = 9 + (y > 26 ? 0.5 : 0);
        const x0 = Math.round(34 - hw), x1 = Math.round(34 + hw);
        for (let x = x0; x <= x1; x++) {
          px(x, y, cyl(x, x0, x1, [C.B0, C.B1, C.B2, C.B3]));
        }
      }
      // 縦の光沢ハイライト筋
      line(28, 13, 28, 35, C.B4);

      // 青い動作LEDインジケーター（くるくる回転と連動して輝く）
      rect(31, 14, 7, 3, ledPulse > 0.5 ? C.L1 : C.L0);
      rect(32, 15, 5, 1, ledPulse > 0.65 ? C.L3 : C.L2);
      if (ledPulse > 0.75) { px(34, 15, C.W); px(34, 14, C.L2); }

      // ゴールド縁の縦長ロッカースイッチ
      rect(30, 19, 9, 12, (x, y) => (y === 19 || x === 30) ? C.G3 : C.G1);
      rect(31, 20, 7, 10, (x) => x < 34 ? C.B2 : C.B0);
      // 上下矢印マーク（下が押されて光る演出）
      px(34, 22, C.G3); px(33, 23, C.G2); px(35, 23, C.G2);
      px(34, 27, C.L3); px(33, 26, C.L1); px(35, 26, C.L1);

      // 中央の厚いシャンパンゴールドの区切りリング
      rect(24, 36, 21, 4, (x, y) => {
        if (y === 36) return cyl(x, 24, 44, [C.G1, C.G2, C.G3, C.G4]);
        if (y === 39) return C.G0;
        return cyl(x, 24, 44, [C.G0, C.G1, C.G2, C.G3]);
      });
    }, C.K);

    // 下部の透明窓＋回転する銀色の螺旋スクリュー＋コルク栓！
    part(() => {
      // 透明アクリルスリーブの内部暗がり
      rect(25, 40, 19, 16, (x) => {
        if (x === 25 || x === 43) return C.A1;
        if (x <= 27) return C.A2;
        if (x >= 41) return C.A0;
        return C.B0;
      });
      // 中にセットされた天然コルク上部（少しずつ回転振動）
      const corkY = 51 + (vib && f < 18 ? 0 : 0);
      rect(29, corkY, 11, 5, (x) => cyl(x, 29, 39, [C.C0, C.C1, C.C2, C.C2]));
      for (let i = 0; i < 6; i++) px(30 + ((i * 3) % 9), corkY + (i % 4), C.C0);

      // 銀のスクリュー螺旋（奧側の巻きを先に描く）
      const spin = ph * 3; // 36コマで3回転の滑らかなスクリュー回転！
      const segs = 38;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < segs; i++) {
          const u = i / segs;
          const yy = 40 + u * 13.5;
          const a = u * Math.PI * 5.2 - spin;
          const cz = Math.cos(a);
          const isFront = cz >= 0;
          if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;
          const xx = 34 + Math.sin(a) * 4.4;
          if (isFront) {
            disc(xx, yy, 1.35, C.S2);
            px(xx - 0.5, yy - 0.5, C.W);
          } else {
            disc(xx, yy, 1.15, C.S0);
            px(xx, yy, C.S1);
          }
        }
      }
      // 中央スクリュー軸のきらりとした芯
      px(34, 40, C.S3);

      // 透明窓前面のシャープなガラス反射ストライプ（奥のスクリューを映す感）
      line(27, 41, 27, 54, C.A3);
      px(27, 43, C.W); px(27, 44, C.W);
      line(41, 42, 41, 53, C.A1);

      // 最下部の黒い開口リムと細いゴールドアクセント
      rect(24, 56, 21, 2, (x) => cyl(x, 24, 44, [C.G0, C.G1, C.G2, C.G4]));
      rect(24, 58, 21, 3, (x, y) => y === 60 ? C.B0 : cyl(x, 24, 44, [C.B0, C.B1, C.B2, C.B3]));
    }, C.K);

    // 動作中のスクリューの小さな回転きらめき
    if (f % 12 < 4) {
      px(38, 46, C.W);
      px(29, 49, C.L2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_wine_opener_16bit;
},
function(){
const celestial_bell_mace_16bit = (() => {
  // 澄んだ鈴が鳴る星の聖杖メイス　12fps・36コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#23162b"),
    W: rgb("#ffffff"),
    G0: rgb("#6b4012"), G1: rgb("#a86c1c"), G2: rgb("#dca02a"), G3: rgb("#f7d054"), G4: rgb("#fff29e"),
    S0: rgb("#515c78"), S1: rgb("#8492b0"), S2: rgb("#b8c6db"), S3: rgb("#e6effa"),
    B0: rgb("#1f2b57"), B1: rgb("#324785"), B2: rgb("#4f6cb8"), B3: rgb("#8caae8"),
    L0: rgb("#a6e6ff"), L1: rgb("#fff4ad"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr) px(x, y, c);
      }
    }
  }
  function ring(cx, cy, r0, r1, c) {
    const a = r0 * r0, b = r1 * r1;
    for (let y = Math.floor(cy - r1); y <= Math.ceil(cy + r1); y++) {
      for (let x = Math.floor(cx - r1); x <= Math.ceil(cx + r1); x++) {
        const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d >= a && d <= b) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      if (w <= 1) px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
      else disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w * 0.5, c);
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function star4(cx, cy, r, c) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    px(x, y, C.W);
    for (let i = 1; i <= rr; i++) {
      px(x + i, y, i === rr ? c : C.W);
      px(x - i, y, i === rr ? c : C.W);
      px(x, y + i, i === rr ? c : C.W);
      px(x, y - i, i === rr ? c : C.W);
    }
  }

  function scene(f) {
    const ph = f / 36 * Math.PI * 2;
    // 全体が軽く振られて鈴から白い聖光の粒が弾け飛ぶ
    const swing = Math.sin(ph) * 0.13;
    const chime = Math.abs(Math.sin(ph)) > 0.72;
    const pivX = 16, pivY = 53;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const xf = (x, y) => {
      const dx = x - pivX, dy = y - pivY;
      return [pivX + dx * ca - dy * sa, pivY + dx * sa + dy * ca];
    };

    // 藍革と金装飾の柄（左下から右上へ斜めに走る華やかな杖身）
    part(() => {
      const p0 = xf(14, 54), p1 = xf(37, 31);
      line(p0[0], p0[1], p1[0], p1[1], C.B1, 4.2);
      line(p0[0] - 0.6, p0[1] - 0.6, p1[0] - 0.6, p1[1] - 0.6, C.B2, 2.0);
      // 螺旋状の金バンド巻き
      for (const t of [0.18, 0.36, 0.54, 0.72, 0.88]) {
        const bp = xf(14 + 23 * t, 54 - 23 * t);
        disc(bp[0], bp[1], 2.5, C.G2);
        px(bp[0] - 0.7, bp[1] - 0.7, C.G4);
      }
      // 杖尻の小さな翼付き金星ポンメル
      const pm = xf(13, 55);
      disc(pm[0], pm[1], 3.4, C.G1);
      disc(pm[0] - 0.6, pm[1] - 0.6, 2.3, C.G3);
      px(pm[0] - 1, pm[1] - 1, C.W);
      // 杖頭を支える羽飾りの襟ガード
      const ng = xf(35, 33);
      const wL = xf(29, 30), wR = xf(38, 39);
      line(ng[0], ng[1], wL[0], wL[1], C.G3, 2.8);
      line(ng[0], ng[1], wR[0], wR[1], C.G2, 2.8);
      px(wL[0], wL[1], C.G4);
    }, C.K);

    // 黄金色の透かし球体（星の籠メイスヘッド）
    const orb = xf(44, 24);
    const ox = orb[0], oy = orb[1];
    // 透かし球体の中央で聖光のように輝く星の核
    const coreR = chime ? 3.8 : 2.6;
    part(() => {
      star4(ox, oy, coreR + 1, C.G3);
      disc(ox, oy, 2.0, chime ? C.W : C.G4);
    }, C.G1);

    // 透かしの黄金外輪と経緯リボンアーチ
    part(() => {
      ring(ox, oy, 8.2, 10.6, (x, y) => {
        const dx = (x - ox) / 10.6, dy = (y - oy) / 10.6;
        const l = -0.5 * dx - 0.6 * dy;
        if (l > 0.35) return C.G4;
        if (l > 0.05) return C.G3;
        if (l > -0.25) return C.G2;
        return C.G1;
      });
      // 透かし格子（十字斜め2本）
      for (const a of [0.35, -0.35]) {
        const tx = Math.cos(a + swing) * 9.5;
        const ty = Math.sin(a + swing) * 9.5;
        line(ox - tx, oy - ty, ox + tx, oy + ty, C.G3, 1.8);
      }
      // 頂点の星冠フィニアル
      const apex = xf(53.5, 14.5);
      disc(apex[0], apex[1], 2.0, C.G3);
      star4(apex[0], apex[1], 3, C.G4);
    }, C.K);

    // 四つ付いた澄んだ音の小さな銀鈴（振りに合わせてぴょこっと弾む）
    const bellOffsets = [[-10, -6], [6, -10], [-10, 6], [10, 6]];
    for (let i = 0; i < bellOffsets.length; i++) {
      const bo = bellOffsets[i];
      const jiggle = chime ? ((f + i) % 2 === 0 ? 1.2 : -0.6) : 0;
      const bp = xf(44 + bo[0] + (bo[0] > 0 ? jiggle : -jiggle), 24 + bo[1] + (bo[1] > 0 ? jiggle * 0.5 : -jiggle * 0.5));
      part(() => {
        disc(bp[0], bp[1], 3.3, (x, y) => {
          const dx = (x - bp[0]) / 3.3, dy = (y - bp[1]) / 3.3;
          const l = -0.5 * dx - 0.5 * dy + 0.5;
          if (l > 0.72) return C.W;
          if (l > 0.35) return C.S3;
          if (l > 0.05) return C.S2;
          return C.S1;
        });
        // 銀鈴の鳴り口スリットと玉粒
        px(bp[0], bp[1] + 1, C.K);
        px(bp[0] + 1, bp[1] + 1, C.S0);
        px(bp[0] - 1, bp[1] - 1, C.W);
      }, C.K);
    }

    // 鈴から弾け飛ぶ白い聖光の粒（振れのピークに合わせて放射）
    const sparks = [
      { t0: 4, sx: ox + 11, sy: oy - 11, vx: 6, vy: -5, c: C.L1 },
      { t0: 6, sx: ox - 12, sy: oy - 9, vx: -6, vy: -4, c: C.L0 },
      { t0: 22, sx: ox + 13, sy: oy + 7, vx: 5, vy: 5, c: C.L0 },
      { t0: 24, sx: ox - 11, sy: oy + 10, vx: -5, vy: 4, c: C.L1 },
      { t0: 8, sx: ox + 2, sy: oy - 15, vx: 2, vy: -4, c: C.W },
    ];
    for (const s of sparks) {
      const age = (f - s.t0 + 36) % 36;
      if (age < 10) {
        const u = age / 10;
        const px0 = s.sx + s.vx * u;
        const py0 = s.sy + s.vy * u;
        if (px0 >= 5 && px0 <= 62 && py0 >= 5 && py0 <= 62) {
          if (age < 4) star4(px0, py0, 1, s.c);
          else px(px0, py0, C.W);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return celestial_bell_mace_16bit;
},
function(){
const hot_black_bean_milk_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#26181c", W = "#fffdf8";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
      const sx = Math.round(x + Math.sin(k * 0.48 - f * Math.PI / 12 + seed * 1.4) * 1.9) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4 && (k + seed) % 3 !== 0) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#9e8f8c";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#fff8ee";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const MUG = ["#705548", "#8f6f5c", "#b8967d", "#d8bda6", "#efe0cd"];
  const CLAY = ["#4f352a", "#6e4d3b", "#8a664f"];
  const GLAZE = ["#2f3b52", "#47597a", "#6b82a8"];
  const MILK = ["#b58654", "#cf9f6c", "#e4bc8a", "#f2d6ab"];
  const FOAM = ["#d9c5a9", "#ede0cb", "#f8f1e4", "#fffdf8"];
  const BEAN = ["#17121b", "#292133", "#40354f", "#665778"];

  function scene(f) {
    const ph = f * Math.PI / 24;
    const bob = Math.round(Math.sin(ph) * 0.6);

    // Handle on right
    part(() => {
      area(43, 32, 57, 50, (x, y) => {
        const dx = (x - 44.5) / 10.5, dy = (y - 41) / 8.2;
        const d = dx * dx + dy * dy;
        if (d > 1 || d < 0.34) return null;
        const l = -0.3 * dx - 0.7 * dy;
        if (l > 0.35) return "#e3cdb6";
        if (l > -0.1) return "#b8967d";
        return "#7d5c4c";
      });
    }, K);

    // Foot ring (unglazed clay)
    part(() => {
      ell(29, 58, 13.5, 4.2, CLAY);
      area(17, 57, 41, 61, (x, y) => {
        if (y >= 59 && x >= 19 && x <= 39 && (x + y) % 5 === 0) return "#3d271e";
        return null;
      });
    }, K);

    // Rounded Japanese stoneware mug body
    part(() => {
      area(9, 25, 49, 59, (x, y) => {
        const t = (y - 25) / 34;
        const hw = 18.8 + Math.sin(t * Math.PI * 0.88) * 1.4 - (t > 0.82 ? (t - 0.82) * 26 : 0);
        const dx = x - 29;
        if (Math.abs(dx) > hw) return null;
        const nx = dx / hw;
        const botCurve = Math.sqrt(Math.max(0, 1 - nx * nx));
        if (y > 54 + botCurve * 4.5) return null;
        // Indigo rim drip band
        const drip = 30.5 + Math.sin(x * 0.55) * 1.6 + Math.cos(x * 0.9) * 0.9;
        if (y < drip) {
          const gi = nx < -0.35 ? 2 : nx < 0.25 ? 1 : 0;
          return GLAZE[gi];
        }
        // Subtle stoneware glaze speckling + vertical lathe bands
        const l = -0.58 * nx - 0.22 * (t - 0.3) + 0.32 * Math.sqrt(Math.max(0, 1 - nx * nx));
        let idx = Math.floor((l + 0.42) / 1.15 * MUG.length);
        if (y >= 52) idx -= 1;
        if ((x * 13 + y * 29) % 41 === 0 && idx > 0) idx -= 1;
        if ((x * 7 + y * 19) % 37 === 0 && idx < MUG.length - 1) idx += 1;
        // Warm horizontal potter's line
        if (Math.abs(y - 46) <= 0.4 && Math.abs(nx) < 0.96) return nx < -0.2 ? "#8c6952" : "#5c4033";
        return tone(MUG, idx);
      });
      // Gloss specular arc on upper left belly
      px(14, 34, "#fff6ea"); px(14, 35, "#fff6ea"); px(14, 36, "#f7e8d6");
      px(15, 33, "#fff6ea"); px(15, 38, "#f0dfc8"); px(15, 39, "#e6d2b8");
      // Tiny hand-painted blue wave motif
      for (let i = -8; i <= 8; i++) {
        const wy = Math.round(42 + Math.sin(i * 0.55) * 1.3);
        px(28 + i, wy, i < -2 ? "#5a7296" : "#3a4c6b");
      }
    }, K);

    // Mug inner rim ellipse
    part(() => {
      ell(29, 27, 18.8, 7.6, ["#8c705c", "#c8ab91", "#f0e1ce"]);
      ell(29, 27.6, 16.5, 6.2, ["#4a3328", "#694a3b"]);
    }, K);

    // Warm beige kinako milk surface
    part(() => {
      ell(29, 28, 15.8, 5.6, MILK);
      // Light kinako powder dusting flecks
      for (let i = 0; i < 20; i++) {
        const ang = i * 2.1 + 0.3;
        const rad = 4 + (i * 3.7) % 10;
        const kx = 29 + Math.cos(ang) * rad * 1.1;
        const ky = 28 + Math.sin(ang) * rad * 0.38;
        px(kx, ky, i % 3 === 0 ? "#8f5b2e" : i % 2 === 0 ? "#a9723c" : "#f7e2be");
      }
    }, "#5e3e28");

    // Fluffy swaying milk foam puffs
    const puffs = [
      [21, 27, 5.2, 3.1, 0],
      [26, 25.5, 5.6, 3.5, 1.1],
      [33, 26, 5.3, 3.4, 2.2],
      [37.5, 27.8, 4.7, 2.9, 3.0],
      [23.5, 29.5, 5.0, 2.8, 4.1],
      [31, 30.1, 5.4, 2.9, 5.0],
      [28.5, 27.2, 6.4, 3.8, 0.7]
    ];
    part(() => {
      for (const [bx, by, rx, ry, sd] of puffs) {
        const dy = Math.sin(ph * 2 + sd) * 0.75;
        const dx = Math.cos(ph + sd) * 0.45;
        ell(bx + dx, by + dy + bob * 0.3, rx, ry, FOAM);
      }
      // Kinako powder specks on top foam
      for (let i = 0; i < 9; i++) {
        const sx = 21 + (i * 5) % 17;
        const sy = 25 + (i * 3) % 5 + Math.sin(ph * 2 + i) * 0.5;
        px(sx, sy, i % 2 ? "#c78f56" : "#a8703b");
      }
      // Tiny foam bubbles that subtly pop
      const b1 = (f % 24) / 24;
      if (b1 < 0.75) {
        ell(18 + Math.sin(ph) * 0.4, 28, 1.5 + b1 * 0.5, 1.1, FOAM);
        px(17.5, 27.5, W);
      }
      const b2 = ((f + 12) % 24) / 24;
      if (b2 < 0.75) {
        ell(39.5, 27.2, 1.4 + b2 * 0.5, 1.0, FOAM);
        px(39, 26.8, W);
      }
    }, "#9a7e64");

    // Front rim lip drawn slightly over foam bottom edge to seat it inside mug
    area(11, 29, 47, 36, (x, y) => {
      const u = (x - 29) / 18.8;
      if (Math.abs(u) > 1) return null;
      const rimY = 27 + Math.sqrt(1 - u * u) * 7.6;
      if (Math.abs(y - rimY) <= 1.2) {
        return Math.abs(y - rimY) < 0.55 ? (u < -0.2 ? "#e8d8c5" : "#9c806a") : "#47597a";
      }
      return null;
    });

    // Glossy single black bean nestled in the center foam
    const by = 26.6 + Math.sin(ph * 2 + 0.5) * 0.7;
    part(() => {
      ell(29, by, 4.1, 3.1, BEAN, -0.2);
      // Soft dark belly shadow in foam around bean
      px(26, by + 2.5, "#bfa688"); px(32, by + 2.5, "#bfa688");
      // Glossy highlight dot on black bean
      px(27.5, by - 1.2, "#c6bcd4");
      px(28.5, by - 1.5, W);
      px(27.2, by - 0.5, "#8b7ca0");
    }, "#140e1a");

    // Gentle warm steam ribbons
    steam(21, 21, 13, f, 0);
    steam(29, 19, 15, f, 1.8);
    steam(37, 21, 12, f, 3.2);

    // Subtle sparkle on bean & rim
    const t = f % 48;
    if (t >= 8 && t < 14) {
      glint(28, Math.round(by - 1), W);
      if (t >= 10 && t < 12) {
        glint(27, Math.round(by - 1), "#ffecc7");
        glint(29, Math.round(by - 1), "#ffecc7");
        glint(28, Math.round(by - 2), "#ffecc7");
        glint(28, Math.round(by), "#ffecc7");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return hot_black_bean_milk_16bit;
}
]);
