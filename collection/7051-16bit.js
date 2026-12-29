window.pixelBatch("7051-16bit",[
function(){
const rail_inspection_velocipede_16bit = (() => {
  // 三輪のレトロな線路点検自転車　12fps・24コマ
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
    K: rgb("#231926"),
    W: rgb("#fffdf5"),
    R0: rgb("#631622"), R1: rgb("#9e2230"), R2: rgb("#d63d44"), R3: rgb("#f26d63"), R4: rgb("#ffb0a3"),
    S0: rgb("#2e3345"), S1: rgb("#4f566e"), S2: rgb("#7d86a1"), S3: rgb("#b4bdd4"), S4: rgb("#e6ecf7"),
    B0: rgb("#694618"), B1: rgb("#a67628"), B2: rgb("#dbb044"), B3: rgb("#fae087"),
    D0: rgb("#3b2117"), D1: rgb("#633926"), D2: rgb("#91593a"), D3: rgb("#bd8056"),
    Y0: rgb("#e8b83a"), Y1: rgb("#fff2a1"),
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
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else disc(x, y, w * 0.5, c);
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
    for (let y = bx0 >= 0 ? Math.max(0, by0) : 0; y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }

  function drawWheel(cx, cy, r, ang, dark) {
    part(() => {
      const cRim0 = dark ? C.S0 : C.S1;
      const cRim1 = dark ? C.S1 : C.S2;
      const cRim2 = dark ? C.S2 : C.S3;
      const cSpoke = dark ? C.S0 : C.S2;
      ring(cx, cy, r - 2.3, r, cRim0);
      ring(cx, cy, r - 1.6, r - 0.5, (x, y) => (y - cy < -2 || x - cx < -2) ? cRim2 : cRim1);
      if (!dark) ring(cx, cy, r - 1.2, r - 0.6, (x, y) => (x - cx) + (y - cy) < -r * 0.5 ? C.S4 : 0);
      const count = 8;
      for (let i = 0; i < count; i++) {
        const a = ang + i * Math.PI * 2 / count;
        const sx = cx + Math.cos(a) * (r - 1.8);
        const sy = cy + Math.sin(a) * (r - 1.8);
        line(cx, cy, sx, sy, i % 2 === 0 ? cSpoke : (dark ? C.S1 : C.S3), 1);
      }
      disc(cx, cy, dark ? 2.1 : 2.6, dark ? C.B0 : C.B1);
      disc(cx - 0.4, cy - 0.4, dark ? 1.0 : 1.3, dark ? C.B1 : C.B2);
      if (!dark) px(cx - 1, cy - 1, C.B3);
    }, C.K);
  }

  function scene(f) {
    const t = f / 24;
    const ang = t * Math.PI * 2;
    const bob = (f % 12 === 2 || f % 12 === 3 || f % 12 === 8) ? -1 : 0;
    const railShift = (f * 2) % 12;

    // 遠い線路（奥のレール）
    part(() => {
      for (let i = -1; i < 6; i++) {
        const tx = 7 + i * 12 - railShift;
        if (tx > 6 && tx < 57) poly([[tx, 43], [tx + 6, 43], [tx + 4, 57], [tx - 2, 57]], (x, y) => y < 48 ? C.D1 : C.D2);
        if (tx > 8 && tx < 56) px(tx + 2, 46, C.D3);
      }
      // 枕木を画面内へ収めるマスク的な切り揃え
      rect(6, 44, 55, 2, C.S1);
      rect(6, 44, 55, 1, C.S2);
    }, C.K);

    // 奧の第3車輪と赤い補助トラス棒
    const outX = 33, outY = 34 + bob;
    drawWheel(outX, outY, 7.2, ang * 1.3, true);
    part(() => {
      line(21, 39 + bob, outX, outY, C.R0, 2);
      line(21, 38 + bob, outX, outY - 1, C.R1, 1);
      line(45, 39 + bob, outX, outY, C.R0, 2);
      line(45, 38 + bob, outX, outY - 1, C.R1, 1);
      line(31, 33 + bob, outX, outY, C.R0, 2);
    }, C.K);

    // 手前の線路（主レール）
    part(() => {
      // 枕木端とバラスト表現
      for (let x = 7; x <= 60; x += 12) {
        const sx = x - (railShift % 12);
        const lx = Math.max(7, sx), rx = Math.min(58, sx + 5);
        if (rx >= lx) {
          rect(lx, 55, rx - lx + 1, 3, C.D1);
          rect(lx, 55, rx - lx + 1, 1, C.D2);
          px(lx + 1, 56, C.D0);
        }
      }
      // 鉄レール本体
      rect(6, 51, 56, 5, C.S0);
      rect(6, 51, 56, 2, C.S2);
      rect(6, 51, 56, 1, C.S3);
      rect(6, 53, 56, 1, C.S1);
      rect(6, 55, 56, 1, C.S0);
      // 流れるレール光沢
      for (let k = 0; k < 3; k++) {
        const gx = 59 - ((f * 3 + k * 20) % 54);
        if (gx >= 7 && gx <= 59) { px(gx, 51, C.S4); px(gx + 1, 51, C.W); }
      }
    }, C.K);

    // ステップ木板（足置き）
    part(() => {
      poly([[21, 44 + bob], [41, 44 + bob], [43, 47 + bob], [20, 47 + bob]], C.D1);
      line(22, 44 + bob, 40, 44 + bob, C.D3, 1);
      line(21, 45 + bob, 41, 45 + bob, C.D2, 1);
      px(24, 46 + bob, C.D0); px(36, 46 + bob, C.D0);
    }, C.K);

    // 赤いメインフレーム（レトロ点検自転車の菱形フレーム）
    part(() => {
      // リアステー・チェーンステー
      line(18, 41 + bob, 24, 29 + bob, C.R1, 2);
      line(18, 41 + bob, 24, 29 + bob, C.R2, 1);
      line(18, 41 + bob, 32, 41 + bob, C.R1, 2);
      line(18, 41 + bob, 32, 40 + bob, C.R2, 1);
      // シートチューブ
      line(32, 41 + bob, 23, 25 + bob, C.R1, 2);
      line(32, 40 + bob, 23, 24 + bob, C.R3, 1);
      // トップチューブ・ダウンチューブ
      line(24, 29 + bob, 44, 26 + bob, C.R1, 2);
      line(24, 28 + bob, 44, 25 + bob, C.R3, 1);
      line(24, 28 + bob, 44, 25 + bob, C.R4, 1);
      line(32, 41 + bob, 44, 29 + bob, C.R1, 2);
      line(32, 40 + bob, 44, 28 + bob, C.R2, 1);
      // フロントフォーク
      line(44, 24 + bob, 49, 41 + bob, C.R1, 2);
      line(44, 24 + bob, 48, 40 + bob, C.R3, 1);
      // フロント泥除け弧
      for (let i = -3; i <= 3; i++) {
        const a = -Math.PI * 0.52 + i * 0.24;
        px(49 + Math.cos(a) * 11, 41 + bob + Math.sin(a) * 11, C.R2);
        px(49 + Math.cos(a) * 10, 41 + bob + Math.sin(a) * 10, C.R0);
      }
      // 溶接ラグの真鍮装飾
      rect(23, 28 + bob, 3, 2, C.B2);
      rect(43, 25 + bob, 3, 3, C.B2);
    }, C.K);

    // 後輪・前輪（鉄のスポーク車輪）
    drawWheel(18, 42 + bob, 9.2, ang, false);
    drawWheel(49, 42 + bob, 9.2, ang, false);

    // ペダルとクランク（くるくる回転）
    const bbX = 32, bbY = 41 + bob;
    part(() => {
      disc(bbX, bbY, 3.3, C.S1);
      disc(bbX, bbY, 2.2, C.S3);
      disc(bbX, bbY, 1.0, C.B2);
      // 奥側クランク
      const bx = bbX + Math.cos(ang + Math.PI) * 6;
      const by = bbY + Math.sin(ang + Math.PI) * 6;
      line(bbX, bbY, bx, by, C.S0, 1);
      rect(Math.round(bx) - 2, Math.round(by), 4, 2, C.D0);
    }, C.K);
    part(() => {
      // 手前側クランク
      const fx = bbX + Math.cos(ang) * 6;
      const fy = bbY + Math.sin(ang) * 6;
      line(bbX, bbY, fx, fy, C.S3, 2);
      line(bbX, bbY, fx, fy, C.S4, 1);
      rect(Math.round(fx) - 2, Math.round(fy) - 1, 5, 2, C.D1);
      rect(Math.round(fx) - 2, Math.round(fy) - 1, 5, 1, C.D3);
    }, C.K);

    // 革のレトロサドル＋スプリング
    part(() => {
      line(21, 24 + bob, 20, 27 + bob, C.S2, 1);
      line(24, 24 + bob, 25, 27 + bob, C.S2, 1);
      poly([[16, 22 + bob], [28, 22 + bob], [27, 25 + bob], [17, 25 + bob]], C.D1);
      line(17, 22 + bob, 27, 22 + bob, C.D3, 1);
      line(18, 23 + bob, 26, 23 + bob, C.D2, 1);
      px(17, 24 + bob, C.B2); px(26, 24 + bob, C.B2);
    }, C.K);

    // ハンドルバー・木製グリップ・真鍮ベル・点検ランプ
    part(() => {
      const sway = Math.round(Math.sin(ang) * 0.8);
      line(44, 24 + bob, 43, 18 + bob, C.S2, 2);
      line(43, 18 + bob, 42, 18 + bob, C.S4, 1);
      // 後ろへ曲がるハンドル
      line(43, 18 + bob, 37, 17 + bob + sway, C.S2, 2);
      line(43, 18 + bob, 37, 16 + bob + sway, C.S4, 1);
      // 木製グリップ
      rect(34, 16 + bob + sway, 4, 3, C.D1);
      rect(34, 16 + bob + sway, 4, 1, C.D3);
      // 真鍮ベル
      disc(41, 15 + bob, 2.0, C.B2);
      px(40, 14 + bob, C.B3);
      // 前照ランプ（真鍮ボディ）
      rect(46, 17 + bob, 5, 5, C.B1);
      rect(46, 17 + bob, 4, 2, C.B2);
      rect(50, 18 + bob, 2, 3, (f % 12 < 4) ? C.Y1 : C.Y0);
      px(47, 17 + bob, C.B3);
    }, C.K);

    // レールとの接点に弾ける小さな光沢火花・推進線
    const p1 = f % 6;
    if (p1 < 3) {
      px(14 - p1 * 2, 50 - (p1 === 1 ? 1 : 0), C.Y1);
      px(45 - p1 * 2, 50 - (p1 === 1 ? 1 : 0), C.W);
    }
    if (f % 8 < 4) {
      const ox = 8 - (f % 4);
      line(ox, 28, ox + 3, 28, C.S3, 1);
      line(ox + 2, 35, ox + 5, 35, C.S2, 1);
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
return rail_inspection_velocipede_16bit;
},
function(){
const espadrille_rope_shoe_16bit = (() => {
  // 麻紐ソールの夏色エスパドリーユ　12fps・36コマ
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
    K: rgb("#221d2d"),
    W: rgb("#ffffff"),
    B0: rgb("#173e73"), B1: rgb("#245ea3"), B2: rgb("#3e86cf"), B3: rgb("#74b4f0"),
    U0: rgb("#a8bdd4"), U1: rgb("#cfdeeb"), U2: rgb("#eef5fc"), U3: rgb("#fcfdff"),
    J0: rgb("#5c3f20"), J1: rgb("#876034"), J2: rgb("#b5884e"), J3: rgb("#d9b171"), J4: rgb("#f2d496"),
    R0: rgb("#7d1f2e"), R1: rgb("#bf3644"), R2: rgb("#eb6668"),
    I0: rgb("#a3896e"), I1: rgb("#cca886"), I2: rgb("#edd4b4"),
    G0: rgb("#6e8fb0"), G1: rgb("#9bc0de"),
    Y0: rgb("#ffe066"),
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      if (w <= 1) px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
      else rect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), w, w, c);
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

  function rotPt(x, y, px0, py0, ca, sa, dy) {
    const dx = x - px0, dyy = y - py0;
    return [px0 + dx * ca - dyy * sa, py0 + dx * sa + dyy * ca + dy];
  }

  function scene(f) {
    const ph = f / 36 * Math.PI * 2;
    const wave = 0.5 - 0.5 * Math.cos(ph);
    // かかとを軽やかに上げて歩く夏らしい角度（右つま先を支点に回転）
    const angle = -wave * 0.27;
    const lift = -Math.sin(ph) * 2.2;
    const dy = lift < 0 ? lift : lift * 0.2;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const pivX = 48, pivY = 47;
    const rp = (x, y) => rotPt(x, y, pivX, pivY, ca, sa, dy);

    // 地面の爽やかな影ライン（ステップに応じて縮む）
    const shW = Math.round(21 - wave * 5);
    const shCx = Math.round(35 + wave * 3);
    for (let y = 53; y <= 55; y++) {
      const rw = y === 54 ? shW : Math.round(shW * 0.72);
      for (let x = shCx - rw; x <= shCx + rw; x++) {
        if (y === 54) px(x, y, C.G0);
        else px(x, y, C.G1);
      }
    }

    // 履き口の内側（クリームのインソール・ライニング）
    part(() => {
      const pts = [[14, 24], [25, 22], [33, 27], [31, 33], [15, 33]].map(p => rp(p[0], p[1]));
      poly(pts, (x, y) => {
        const ly = (x - pivX) * (-sa) + (y - dy - pivY) * ca + pivY;
        return ly < 27 ? C.I0 : (ly < 30 ? C.I1 : C.I2);
      });
    }, C.K);

    // 麻縄ソール（編んだジュートの厚み＋ゴム底）
    part(() => {
      const sole = [
        [10, 41], [15, 42], [28, 43], [45, 42], [56, 39],
        [58, 43], [56, 48], [46, 51], [27, 51], [14, 50], [9, 46]
      ].map(p => rp(p[0], p[1]));
      poly(sole, (x, y) => {
        const lx = (x - pivX) * ca + (y - dy - pivY) * sa + pivX;
        const ly = (x - pivX) * (-sa) + (y - dy - pivY) * ca + pivY;
        if (ly > 48.2) return C.J0;
        // 編み込みの斜めジュート模様
        const braid = ((Math.round(lx) + Math.round(ly)) % 4);
        const row = Math.floor((ly - 40) / 2.2);
        const alt = (row % 2 === 0) ? ((Math.round(lx) + Math.round(ly)) % 4) : ((Math.round(lx) - Math.round(ly) + 64) % 4);
        if (ly < 43.2) return alt === 0 ? C.J2 : C.J4;
        if (ly > 46.8) return braid === 0 ? C.J0 : C.J1;
        return alt === 0 ? C.J1 : (alt === 1 ? C.J3 : C.J2);
      });
      // 上縁のステッチ（ブランケット縫い）
      for (let t = 0; t <= 16; t++) {
        const u = 11 + t * 2.8;
        const v = u < 45 ? 42.2 : 42.2 - (u - 45) * 0.28;
        const a = rp(u, v - 1.2), b = rp(u, v + 0.9);
        line(a[0], a[1], b[0], b[1], t % 2 ? C.U2 : C.J4, 1);
      }
      // ゴム底ハイライト
      const r0 = rp(15, 49.5), r1 = rp(46, 49.5);
      line(r0[0], r0[1], r1[0], r1[1], C.J0, 1);
    }, C.K);

    // 青白ストライプの帆布アッパー本体
    part(() => {
      const upper = [
        [11, 41], [11, 30], [14, 24], [18, 25], [22, 31],
        [30, 31], [35, 29], [43, 30], [52, 33], [57, 38],
        [56, 40], [45, 42], [28, 43], [15, 42]
      ].map(p => rp(p[0], p[1]));
      poly(upper, (x, y) => {
        const lx = (x - pivX) * ca + (y - dy - pivY) * sa + pivX;
        const ly = (x - pivX) * (-sa) + (y - dy - pivY) * ca + pivY;
        // キャンバス斜めストライプ
        const st = Math.floor((lx * 0.85 + ly * 0.55) / 4.2) % 2 === 0;
        // 光と影の計算（左上光・丸みのある甲）
        let shade = 2;
        if (ly < 32.5) shade = 3;
        else if (ly > 39.2 || lx < 14) shade = 1;
        if (lx > 52 && ly > 36) shade = 1;
        if (lx > 42 && lx < 51 && ly > 31 && ly < 36) shade = 3;
        // 帆布の細かい織り目
        if (((Math.round(lx) ^ Math.round(ly)) & 3) === 0 && shade > 1) shade--;
        if (st) {
          return [C.B0, C.B1, C.B2, C.B3][shade];
        }
        return [C.U0, C.U1, C.U2, C.U3][shade];
      });
      // つま先部分の補強縫いステッチ弧
      for (let i = 0; i < 6; i++) {
        const p0 = rp(41 + i * 2.2, 32 + i * 0.65);
        px(p0[0], p0[1], i % 2 === 0 ? C.B0 : C.U3);
      }
      // 履き口エッジのパイピング
      const collar = [[14, 24], [18, 25], [22, 31], [31, 31], [35, 29]].map(p => rp(p[0], p[1]));
      for (let i = 0; i < collar.length - 1; i++) {
        line(collar[i][0], collar[i][1], collar[i + 1][0], collar[i + 1][1], C.B1, 1);
      }
    }, C.K);

    // かかとのコーラルレッド・タブと補強当て布
    part(() => {
      const tab = [[10, 32], [15, 28], [16, 41], [10, 41]].map(p => rp(p[0], p[1]));
      poly(tab, (x, y) => {
        const ly = (x - pivX) * (-sa) + (y - dy - pivY) * ca + pivY;
        return ly < 32 ? C.R2 : (ly > 38 ? C.R0 : C.R1);
      });
      const pull = [[12, 24], [15, 24], [14, 28], [11, 28]].map(p => rp(p[0], p[1]));
      poly(pull, C.R2);
    }, C.K);

    // ステップの軽快な風ラインとかわいい夏のきらめき
    if (wave > 0.35) {
      const k = Math.round((wave - 0.35) * 8);
      line(6, 39 - k, 10, 37 - k, C.U2, 1);
      line(7, 45 - k, 12, 44 - k, C.B3, 1);
    }
    const sp = f % 18;
    if (sp < 7) {
      const sx = 54, sy = 25 - (sp > 2 ? 1 : 0);
      const r = [0, 1, 2, 2, 1, 1, 0][sp];
      for (let i = -r; i <= r; i++) {
        px(sx + i, sy, i === 0 ? C.W : C.Y0);
        px(sx, sy + i, i === 0 ? C.W : C.Y0);
      }
    }
    if (f > 18 && f < 26) {
      px(17, 17, C.Y0); px(16, 17, C.W); px(18, 17, C.W); px(17, 16, C.W); px(17, 18, C.W);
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
return espadrille_rope_shoe_16bit;
},
function(){
const cold_spray_can_med_16bit = (() => {
  // 患部を冷やす冷却スプレー缶　12fps・36コマ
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
    K: rgb("#1d2134"),
    W: rgb("#ffffff"),
    A0: rgb("#899cb5"), A1: rgb("#b8c9de"), A2: rgb("#dde8f5"), A3: rgb("#f5f9ff"),
    M0: rgb("#4e5a70"), M1: rgb("#7d8ca6"), M2: rgb("#b6c4d9"), M3: rgb("#e6effa"),
    C0: rgb("#0f506e"), C1: rgb("#1a84a8"), C2: rgb("#38b8d6"), C3: rgb("#7ae0f2"), C4: rgb("#c2f6ff"),
    B0: rgb("#12346e"), B1: rgb("#1e5cb0"), B2: rgb("#3a86e0"), B3: rgb("#7cb8fa"),
    I0: rgb("#7ec6de"), I1: rgb("#b8eef7"), I2: rgb("#e6fbff"),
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
  function tubeShade(x, x0, x1, r) {
    const u = (x - x0) / (x1 - x0);
    if (u < 0.14) return r[1];
    if (u < 0.36) return r[3];
    if (u < 0.62) return r[2];
    if (u < 0.84) return r[1];
    return r[0];
  }
  function snowflake(cx, cy, r, c) {
    px(cx, cy, c);
    for (let i = 1; i <= r; i++) {
      px(cx + i, cy, c); px(cx - i, cy, c); px(cx, cy + i, c); px(cx, cy - i, c);
      if (i < r) { px(cx + i, cy + i, c); px(cx - i, cy - i, c); px(cx + i, cy - i, c); px(cx - i, cy + i, c); }
    }
  }

  function scene(f) {
    // 噴射サイクル: 4〜22コマで勢いよく吹き出し、23〜35コマで消えていく
    const spraying = f >= 3 && f <= 20;
    const press = (f >= 3 && f <= 16) ? 2 : ((f === 2 || f === 17) ? 1 : 0);
    const recoil = (f >= 4 && f <= 8 && f % 2 === 0) ? -1 : 0;
    const cx = 19 + recoil;
    const x0 = cx - 9, x1 = cx + 9;

    // 缶本体の底リム（シルバー金属）
    part(() => {
      rect(x0, 56, 19, 3, (x) => tubeShade(x, x0, x1, [C.M0, C.M1, C.M2, C.M3]));
      rect(x0 + 1, 59, 17, 1, C.M0);
    }, C.K);

    // 缶の白い胴体（清潔な医療ラベル＋水色の波帯）
    part(() => {
      for (let y = 26; y <= 55; y++) {
        for (let x = x0; x <= x1; x++) {
          const u = (x - x0) / (x1 - x0);
          // 波打つ清潔な水色の帯
          const waveY = 39 + Math.sin(u * Math.PI * 1.4 - 0.5) * 2.2;
          if (y >= 46 && y <= 51) {
            px(x, y, tubeShade(x, x0, x1, [C.C0, C.C1, C.C2, C.C3]));
          } else if (Math.abs(y - waveY) < 2.1) {
            px(x, y, tubeShade(x, x0, x1, [C.C1, C.C2, C.C3, C.C4]));
          } else {
            px(x, y, tubeShade(x, x0, x1, [C.A0, C.A1, C.A2, C.A3]));
          }
        }
      }
      // 強い光沢縦ハイライト
      for (let y = 28; y <= 53; y++) px(x0 + 4, y, C.W);
      // 医療クロス＋冷却アイコン
      const mx = cx - 1, my = 32;
      rect(mx - 1, my - 3, 3, 7, C.B1);
      rect(mx - 3, my - 1, 7, 3, C.B1);
      rect(mx, my - 2, 1, 5, C.B3);
      rect(mx - 2, my, 5, 1, C.B3);
      // 雪の結晶プリント（下部）
      snowflake(cx + 3, 49, 2, C.W);
      rect(x0 + 3, 48, 5, 1, C.C4);
      rect(x0 + 3, 50, 3, 1, C.C3);
      // 下部情報ライン（ラベル文字表現）
      for (let lx = x0 + 3; lx <= x1 - 4; lx += 2) px(lx, 53, C.A0);
    }, C.K);

    // 缶上部のシルバー金属ドーム・クリンプ縁
    part(() => {
      rect(x0 - 1, 24, 21, 3, (x) => tubeShade(x, x0 - 1, x1 + 1, [C.M0, C.M1, C.M2, C.M3]));
      for (let y = 20; y <= 23; y++) {
        const w = 15 + (y - 20) * 1.4;
        const sx = Math.round(cx - w / 2), ex = Math.round(cx + w / 2);
        for (let x = sx; x <= ex; x++) px(x, y, tubeShade(x, sx, ex, [C.M0, C.M1, C.M2, C.M3]));
      }
      rect(cx - 5, 18, 11, 2, (x) => tubeShade(x, cx - 5, cx + 5, [C.M0, C.M1, C.M2, C.M3]));
    }, C.K);

    // 青いノズルカラーと押しボタン噴射口
    part(() => {
      // カラー台座
      rect(cx - 6, 17, 13, 3, (x) => tubeShade(x, cx - 6, cx + 6, [C.B0, C.B1, C.B2, C.B3]));
      // ノズル頭（押すと下がる）
      const ny = 10 + press;
      rect(cx - 4, ny + 1, 9, 7 - press + (press > 0 ? 1 : 0), (x) => tubeShade(x, cx - 4, cx + 4, [C.B0, C.B1, C.B2, C.B3]));
      rect(cx - 3, ny, 7, 2, C.B3);
      rect(cx - 2, ny, 4, 1, C.W);
      // 右向きの噴射口チップ
      rect(cx + 4, ny + 2, 4, 3, C.C2);
      px(cx + 7, ny + 3, C.W);
      // 上面指かけリブ
      px(cx - 3, ny + 2, C.B0); px(cx - 1, ny + 2, C.B0);
    }, C.K);

    // 冷気ミスト（真っ白な粒子クラウドとしゅっと伸びる噴射線）
    if (f >= 3 && f <= 31) {
      const p = f - 3; // 0..28
      const jetX = cx + 9;
      const jetY = 13 + press;
      part(() => {
        // 勢いある真っ直ぐな初速ジェット（噴射中のみ）
        if (spraying) {
          const jLen = Math.min(24, p * 4 + 6);
          for (let i = 0; i < jLen; i++) {
            const yy = jetY + (i % 3 === 0 ? -1 : (i % 5 === 0 ? 1 : 0));
            px(jetX + i, yy, i < 10 ? C.W : C.I2);
            if (i > 4 && i < jLen - 2) px(jetX + i, yy + 1, C.I1);
          }
          // 噴射直後の横スジ
          if (f % 2 === 0) {
            for (let i = 2; i < 14; i += 2) px(jetX + i, jetY - 2 - (i > 6 ? 1 : 0), C.I2);
          }
        }
        // 膨らんで流れて消えるミスト雲パフ
        const puffs = [
          { d: 0, vx: 1.55, vy: -0.25, r0: 4.5, life: 18 },
          { d: 3, vx: 1.65, vy: 0.25, r0: 5.8, life: 20 },
          { d: 6, vx: 1.5, vy: -0.45, r0: 6.2, life: 20 },
          { d: 9, vx: 1.45, vy: 0.5, r0: 5.2, life: 19 },
          { d: 12, vx: 1.6, vy: -0.1, r0: 4.6, life: 16 },
          { d: 15, vx: 1.35, vy: 0.3, r0: 3.8, life: 14 },
        ];
        for (const q of puffs) {
          const age = p - q.d;
          if (age < 0 || age >= q.life) continue;
          const u = age / q.life;
          const px0 = jetX + 3 + age * q.vx;
          const py0 = jetY + age * q.vy * 1.4 + Math.sin(age * 0.5) * 1.5;
          const rr = q.r0 * (u < 0.35 ? 0.5 + u * 1.5 : 1 - (u - 0.35) / 0.65);
          if (rr < 0.9 || px0 > 61) continue;
          disc(px0, py0, rr, (x, y) => {
            const dy = y - py0, dx = x - px0;
            if (dy > rr * 0.35) return C.I0;
            if (dx + dy < -rr * 0.2) return C.W;
            return C.I2;
          });
        }
      }, C.C1);

      // きらめく冷気の結晶粒
      if (f >= 6 && f <= 26) {
        const k1 = (f - 6) * 0.8;
        if (jetX + 12 + k1 < 61) snowflake(Math.round(jetX + 12 + k1), Math.round(9 + Math.sin(k1) * 1.5), (f % 6 < 3) ? 1 : 0, C.W);
        const k2 = (f - 8) * 0.9;
        if (k2 > 0 && jetX + 8 + k2 < 61) snowflake(Math.round(jetX + 8 + k2), Math.round(23 + Math.cos(k2) * 1.5), 1, C.I2);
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
return cold_spray_can_med_16bit;
},
function(){
const urban_vertical_planter_16bit = (() => {
  // 街灯柱に巻かれた立体花壇タワー　12fps・48コマ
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
    K: rgb("#221928"),
    W: rgb("#fffdf5"),
    P0: rgb("#272c3b"), P1: rgb("#424b63"), P2: rgb("#6a7594"), P3: rgb("#a0aec9"),
    B0: rgb("#704e1e"), B1: rgb("#b88834"), B2: rgb("#e8c15d"), B3: rgb("#fff0a8"),
    T0: rgb("#4a2920"), T1: rgb("#754434"), T2: rgb("#a6664c"), T3: rgb("#cf8c6b"),
    G0: rgb("#1c4024"), G1: rgb("#2d6934"), G2: rgb("#4c9c44"), G3: rgb("#7cc754"), G4: rgb("#b6eb7c"),
    R0: rgb("#7d182d"), R1: rgb("#c42b3e"), R2: rgb("#f05a62"), R3: rgb("#ffa19c"),
    Y0: rgb("#946010"), Y1: rgb("#d99c1e"), Y2: rgb("#fae042"), Y3: rgb("#fff5a3"),
    F0: rgb("#8a2b52"), F1: rgb("#c9517c"), F2: rgb("#f288ad"), F3: rgb("#ffc4d9"),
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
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
  function flower(cx, cy, ramp, core) {
    const x = Math.round(cx), y = Math.round(cy);
    disc(x - 1.5, y, 1.4, ramp[1]);
    disc(x + 1.5, y, 1.4, ramp[0]);
    disc(x, y - 1.5, 1.4, ramp[2]);
    disc(x, y + 1.5, 1.4, ramp[1]);
    px(x - 1, y - 1, ramp[3]);
    px(x, y, core);
  }
  function bowl(cx, cy, rx, h) {
    part(() => {
      for (let row = 0; row < h; row++) {
        const u = row / h;
        const w = rx * (1 - u * 0.25);
        for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
          const nu = (x - cx) / w;
          let col = C.T1;
          if (row === 0) col = nu < 0.2 ? C.T3 : C.T2;
          else if (row === h - 1) col = C.T0;
          else if (nu < -0.35) col = C.T2;
          else if (nu < -0.1) col = C.T3;
          else if (nu > 0.45) col = C.T0;
          px(x, cy + row, col);
        }
      }
      // 装飾バンド（中央に1本）
      const bandY = cy + Math.floor(h / 2);
      for (let x = Math.round(cx - rx * 0.85); x <= Math.round(cx + rx * 0.85); x++) {
        px(x, bandY, x < cx ? C.B2 : C.B0);
      }
      // ポールに留める鉄の飾りブラケット
      rect(cx - 2, cy + 1, 5, h - 1, C.P1);
      rect(cx - 1, cy + 1, 2, h - 1, C.P2);
      px(cx - 1, cy + 2, C.B2); px(cx + 1, cy + 2, C.B1);
    }, C.K);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const sw0 = Math.sin(ph);
    const sw1 = Math.sin(ph - 0.9);
    const sw2 = Math.sin(ph - 1.7);

    // 街灯柱の本体（下から上へ・中央軸）
    part(() => {
      // 台座ベース
      rect(27, 56, 15, 4, (x, y) => y === 56 ? C.P2 : (x < 33 ? C.P1 : C.P0));
      rect(29, 53, 11, 3, (x) => x < 33 ? C.P2 : C.P1);
      rect(31, 12, 7, 42, (x) => x === 31 ? C.P0 : (x === 32 || x === 33 ? C.P2 : (x === 34 ? C.P3 : C.P1)));
      // 柱上部の飾りキャップ＆街灯ランプ台座ヒント
      rect(29, 10, 11, 3, (x) => x < 35 ? C.P3 : C.P1);
      disc(34, 8, 2.3, C.B2);
      px(33, 7, C.B3);
    }, C.K);

    // 各段の立体花壇（下・中・上の順で重ねる）
    const tiers = [
      { cy: 46, rx: 17, h: 6, sw: sw2, f1: [C.R0, C.R1, C.R2, C.R3], f2: [C.Y0, C.Y1, C.Y2, C.Y3], f3: [C.F0, C.F1, C.F2, C.F3] },
      { cy: 33, rx: 14, h: 6, sw: sw1, f1: [C.Y0, C.Y1, C.Y2, C.Y3], f2: [C.F0, C.F1, C.F2, C.F3], f3: [C.R0, C.R1, C.R2, C.R3] },
      { cy: 20, rx: 11, h: 5, sw: sw0, f1: [C.F0, C.F1, C.F2, C.F3], f2: [C.R0, C.R1, C.R2, C.R3], f3: [C.Y0, C.Y1, C.Y2, C.Y3] },
    ];

    for (let ti = 0; ti < tiers.length; ti++) {
      const T = tiers[ti];
      bowl(34, T.cy, T.rx, T.h);
      const sx = T.sw * 1.6;
      const sxR = Math.round(sx);
      // 緑の葉と垂れるアイビー
      part(() => {
        ell(34 + sx * 0.5, T.cy - 2, T.rx + 1.5, 4.2, (x, y) => {
          const d = ((x - 34) + (y - T.cy) * 1.5);
          if (d < -6) return C.G3;
          if (d > 6) return C.G0;
          return ((x + y) % 3 === 0) ? C.G2 : C.G1;
        });
        // 葉の丸い房
        for (let k = -2; k <= 2; k++) {
          const lx = 34 + k * (T.rx * 0.42) + sx * 0.8;
          const ly = T.cy - 2 + (Math.abs(k) === 1 ? -1 : 1);
          disc(lx, ly, 2.7, k <= 0 ? C.G3 : C.G2);
          px(lx - 1, ly - 1, C.G4);
        }
        // 左右に垂れるつる葉
        for (const side of [-1, 1]) {
          const tx = 34 + side * (T.rx - 1) + sxR;
          disc(tx, T.cy + 1, 2.2, C.G2);
          disc(tx + side * 1, T.cy + 4, 1.8, C.G1);
          px(tx, T.cy, C.G3);
          px(tx + side * 1, T.cy + 3, C.G2);
          if (ti < 2) {
            disc(tx + side * (T.sw > 0 ? 1 : 0), T.cy + 6, 1.4, C.G0);
          }
        }
        // 花々（赤・黄・桃を可愛く配置）
        flower(34 - T.rx * 0.58 + sx, T.cy - 2, T.f1, C.Y3);
        flower(34 + sx, T.cy - 4, T.f2, C.W);
        flower(34 + T.rx * 0.58 + sx, T.cy - 2, T.f3, C.Y3);
        if (ti < 2) {
          flower(34 - T.rx * 0.28 + sx, T.cy - 1, T.f3, C.Y2);
          flower(34 + T.rx * 0.28 + sx, T.cy - 1, T.f1, C.W);
        }
      }, C.K);
    }

    // 優しい風に舞う花びら3枚
    const petals = [
      { p0: 0, sx: 46, sy: 18, vx: 12, vy: 28, c: C.F2 },
      { p0: 16, sx: 21, sy: 28, vx: -10, vy: 26, c: C.R2 },
      { p0: 32, sx: 50, sy: 34, vx: 9, vy: 22, c: C.Y2 },
    ];
    for (const pt of petals) {
      const a = (f - pt.p0 + 48) % 48;
      if (a < 22) {
        const u = a / 22;
        const x = pt.sx + pt.vx * u + Math.sin(u * Math.PI * 3) * 2.5;
        const y = pt.sy + pt.vy * u;
        px(x, y, pt.c);
        if (u < 0.7) px(x + 1, y, C.W);
      }
    }
    // 街灯飾り金球のきらめき
    if (f % 24 < 4) {
      px(33, 6, C.W); px(32, 7, C.B3); px(34, 7, C.B3);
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
return urban_vertical_planter_16bit;
},
function(){
const irish_uilleann_pipes_16bit = (() => {
  // ふいごで吹く緑のイリアンパイプ　12fps・48コマ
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
    K: rgb("#1b1f22"),
    W: rgb("#fffdf2"),
    G0: rgb("#0d2b1f"), G1: rgb("#164a34"), G2: rgb("#236e4c"), G3: rgb("#3b996a"), G4: rgb("#6cd196"),
    M0: rgb("#5c3d14"), M1: rgb("#9c6d22"), M2: rgb("#d1a13b"), M3: rgb("#f5d16e"), M4: rgb("#fff0ab"),
    D0: rgb("#2b1912"), D1: rgb("#4f2f20"), D2: rgb("#784932"), D3: rgb("#ab6e4d"),
    L0: rgb("#3b2e26"), L1: rgb("#665143"), L2: rgb("#967a66"),
    T0: rgb("#8a1e2e"), T1: rgb("#c93844"),
    N0: rgb("#ffe169"), N1: rgb("#8cf2cf"),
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
  function drawNote(x, y, col, kind) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      if (kind === 0) {
        // 八分音符
        rect(x, y, 3, 2, col);
        line(x + 2, y, x + 2, y - 5, col, 1);
        line(x + 2, y - 5, x + 4, y - 3, col, 1);
      } else {
        // 連桁音符
        rect(x - 2, y + 1, 3, 2, col);
        rect(x + 3, y, 3, 2, col);
        line(x, y + 1, x, y - 4, col, 1);
        line(x + 5, y, x + 5, y - 5, col, 1);
        line(x, y - 4, x + 5, y - 5, col, 1);
      }
    }, C.K);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    // ふいごが押されて袋がふっくら膨らむ連動リズム
    const pump = 0.5 - 0.5 * Math.cos(ph * 2);
    const swell = (0.5 - 0.5 * Math.cos(ph * 2 - 0.7)) * 2.1;

    // 3本の真鍮装飾ドローン管（扇状に右斜め上へ）
    const drones = [
      { x0: 33, y0: 33, x1: 45, y1: 14, r: 2.2 },
      { x0: 36, y0: 36, x1: 52, y1: 19, r: 2.0 },
      { x0: 39, y0: 39, x1: 57, y1: 26, r: 1.9 },
    ];
    for (let i = 0; i < drones.length; i++) {
      const d = drones[i];
      part(() => {
        // 木製チューブ本体
        line(d.x0, d.y0, d.x1, d.y1, C.D1, d.r * 2);
        line(d.x0 - 0.5, d.y0 - 0.5, d.x1 - 0.5, d.y1 - 0.5, C.D2, 2);
        // 真鍮装飾リング（フェルール）3箇所
        for (const t of [0.22, 0.58, 0.88]) {
          const rx = d.x0 + (d.x1 - d.x0) * t;
          const ry = d.y0 + (d.y1 - d.y0) * t;
          disc(rx, ry, d.r + 0.5, C.M1);
          disc(rx - 0.5, ry - 0.5, d.r - 0.2, C.M3);
          px(rx - 1, ry - 1, C.M4);
        }
        // 先端ラッパベル
        disc(d.x1, d.y1, d.r + 1.0, C.M2);
        px(d.x1, d.y1, C.D0);
        px(d.x1 - 1, d.y1 - 1, C.M4);
      }, C.K);
    }

    // ドローンを束ねる真鍮＆赤い組み紐飾り
    part(() => {
      line(43, 21, 51, 29, C.T1, 2);
      line(43, 21, 51, 28, C.M3, 1);
      // 垂れるタッセル房
      line(47, 26, 48, 33, C.T0, 2);
      line(47, 26, 47, 32, C.T1, 1);
      px(48, 33, C.M3);
    }, C.K);

    // 深い緑の布袋本体（ふいごに応じてふっくら膨らむ）
    part(() => {
      const cx = 29, cy = 41;
      const rx = 13.5 + swell * 0.9, ry = 10.0 + swell * 0.85;
      for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
        for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 2); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          // 愛嬌ある洋梨・豆型の曲線
          const skew = v * 0.25 + Math.sin(u * 1.4) * 0.1;
          const dist = u * u + (v - skew * 0.5) * (v - skew * 0.5) * (1 - 0.18 * u);
          if (dist > 1) continue;
          const light = -0.45 * u - 0.58 * v + 0.65 * Math.sqrt(Math.max(0, 1 - dist));
          const pat = ((Math.round(x) + Math.round(y)) % 6 === 0) || ((Math.round(x) - Math.round(y) + 64) % 6 === 0);
          let col = C.G1;
          if (light > 0.72) col = C.G4;
          else if (light > 0.45) col = C.G3;
          else if (light > 0.15) col = C.G2;
          else if (light < -0.15) col = C.G0;
          // さりげない金色チェック織模様
          if (pat && col !== C.G0 && col !== C.G4) col = light > 0.4 ? C.M2 : C.G2;
          px(x, y, col);
        }
      }
      // 縁の金色トリム
      disc(35, 36, 3.0, C.M1);
      disc(35, 36, 2.0, C.D2);
      px(34, 35, C.M4);
    }, C.K);

    // メロディ用チャンター管（袋の前から右下へ伸びる笛）
    part(() => {
      line(37, 45, 53, 55, C.D1, 4);
      line(37, 44, 53, 54, C.D2, 2);
      // 指穴
      for (const t of [0.3, 0.44, 0.58, 0.72]) {
        px(37 + 16 * t, 45 + 10 * t, C.K);
      }
      // 先端の真鍮マウントと根元のリング
      disc(37, 45, 2.6, C.M2);
      px(36, 44, C.M4);
      disc(53, 55, 2.8, C.M2);
      px(52, 54, C.M4);
      px(54, 56, C.D0);
    }, C.K);

    // 送風チューブと手押しふいご（左手側・開いたり閉じたり動く）
    const open = (1 - pump) * 5.2;
    part(() => {
      // ふいご→袋をつなぐ真鍮継手管
      line(20, 48, 25, 45, C.M2, 2);
      px(22, 46, C.M4);
      // アコーディオン蛇腹（革と布のヒダ）
      poly([[8, 43 - open], [22, 47], [22, 51], [8, 55 + open * 0.4]], (x, y) => {
        const pleat = Math.floor(y - x * 0.15) % 3;
        return pleat === 0 ? C.L0 : (pleat === 1 ? C.L2 : C.L1);
      });
      // 上の木板パドル（パカパカ開閉）
      line(7, 41 - open, 23, 47, C.D1, 3);
      line(7, 40 - open, 23, 46, C.D3, 1);
      // 下の木板パドル
      line(7, 55 + open * 0.4, 22, 52, C.D0, 3);
      line(7, 54 + open * 0.4, 22, 51, C.D2, 1);
      // 真鍮の留め鋲
      px(10, 42 - open, C.M3); px(20, 47, C.M3);
    }, C.K);

    // 管先からふわりと舞う音符たち
    const notes = [
      { t0: 0, sx: 46, sy: 12, col: C.N0, k: 0 },
      { t0: 16, sx: 54, sy: 17, col: C.N1, k: 1 },
      { t0: 32, sx: 56, sy: 49, col: C.N0, k: 0 },
    ];
    for (const n of notes) {
      const a = (f - n.t0 + 48) % 48;
      if (a < 22) {
        const u = a / 22;
        const ny = n.sy - u * 6.5 - (n.k === 1 ? 0 : 0);
        const nx = n.sx + Math.sin(u * Math.PI * 2) * 2.2;
        if (ny > 7 && ny < 58 && nx < 61) drawNote(nx, ny, n.col, n.k);
      }
    }
    // 音色のきらめき
    if (f % 16 < 4) px(52, 14, C.W);
    if ((f + 8) % 16 < 4) px(43, 10, C.M4);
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
return irish_uilleann_pipes_16bit;
},
function(){
const mudskipper_fin_walk_16bit = (() => {
  // 胸びれで歩く干潟のトビハゼ　12fps・48コマ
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
    K: rgb("#211a22"),
    W: rgb("#ffffff"),
    B0: rgb("#3b302b"), B1: rgb("#594b41"), B2: rgb("#7f6d5f"), B3: rgb("#a89483"), B4: rgb("#cfbda9"),
    U0: rgb("#ad9e8e"), U1: rgb("#d9cbb8"), U2: rgb("#f5ede0"),
    S0: rgb("#185c7a"), S1: rgb("#2e9abf"), S2: rgb("#64d4ed"), S3: rgb("#baf7ff"),
    G0: rgb("#946a1e"), G1: rgb("#d9a944"), G2: rgb("#fae084"),
    M0: rgb("#5e4b3f"), M1: rgb("#8a7160"),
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
    // 48コマ中に2回のひょこっと跳ね歩き＋誇らしい背びれ立ち＋かわいいまばたき
    const hopA = (f >= 4 && f < 16) ? Math.sin((f - 4) / 12 * Math.PI) : 0;
    const hopB = (f >= 28 && f < 40) ? Math.sin((f - 28) / 12 * Math.PI) : 0;
    const hop = Math.max(hopA, hopB);
    const shiftX = Math.sin(f / 48 * Math.PI * 2) * 2.2;
    const bx = 34 + shiftX;
    const by = 40 - hop * 5.2;
    const finFlare = (f >= 16 && f < 28) ? Math.sin((f - 16) / 12 * Math.PI) : (hop > 0.3 ? 0.4 : 0.15);
    const blink = (f >= 21 && f <= 23);

    // 地面の干潟の接触影・跳ねしぶき
    const shR = Math.round(16 - hop * 4);
    for (let x = Math.round(bx - shR); x <= Math.round(bx + shR); x++) {
      px(x, 51, C.M0);
      if (Math.abs(x - bx) < shR * 0.7) px(x, 52, C.M1);
    }
    if ((f >= 5 && f <= 9) || (f >= 29 && f <= 33)) {
      const k = f < 20 ? f - 5 : f - 29;
      px(bx - 12 - k, 49 - (k === 1 || k === 2 ? 2 : 0), C.S3);
      px(bx + 10 + k, 48 - (k === 1 ? 2 : 0), C.M1);
    }

    // 奥の胸びれ
    const backFin = Math.sin(f / 48 * Math.PI * 4) * 2.5;
    part(() => {
      line(bx + 5, by + 2, bx + 11 + backFin, by + 9 + hop * 2, C.B0, 5);
      disc(bx + 11 + backFin, by + 10 + hop * 2, 3.0, C.B1);
      px(bx + 12 + backFin, by + 10 + hop * 2, C.S1);
    }, C.K);

    // 立てる大きな背びれ（水色と黄金の棘）
    part(() => {
      const tall = 7 + finFlare * 8;
      // 第1背びれ（前の大きな扇）
      const p1 = [
        [bx - 2, by - 5],
        [bx + 1, by - 5 - tall],
        [bx + 5, by - 4 - tall * 0.85],
        [bx + 8, by - 4],
      ];
      poly(p1, (x, y) => {
        const d = (y - (by - 5 - tall));
        return d < 4 ? C.S3 : (d < 8 ? C.S2 : C.S1);
      });
      line(bx + 1, by - 5, bx + 1, by - 5 - tall, C.G1, 1);
      line(bx + 3, by - 5, bx + 4, by - 5 - tall * 0.9, C.G2, 1);
      line(bx + 6, by - 5, bx + 7, by - 4 - tall * 0.65, C.G1, 1);
      // 第2背びれ（後ろに長く続くヒレ）
      const t2 = 4 + finFlare * 4;
      const p2 = [
        [bx - 16, by + 1],
        [bx - 13, by - 2 - t2],
        [bx - 6, by - 4 - t2 * 0.8],
        [bx - 3, by - 4],
      ];
      poly(p2, (x, y) => (y < by - 4 ? C.S2 : C.S0));
      px(bx - 11, by - t2, C.S3); px(bx - 7, by - t2, C.S3);
    }, C.K);

    // 尾びれ（反り返る愛嬌ある尾）
    part(() => {
      const wag = Math.sin(f / 48 * Math.PI * 4) * 1.8;
      const tail = [
        [bx - 14, by + 2],
        [bx - 23, by - 4 + wag],
        [bx - 24, by + 4 + wag],
        [bx - 17, by + 8],
      ];
      poly(tail, (x, y) => y < by + wag ? C.B2 : C.B0);
      line(bx - 18, by + 2, bx - 22, by - 1 + wag, C.S2, 1);
      line(bx - 18, by + 5, bx - 22, by + 3 + wag, C.S1, 1);
    }, C.K);

    // 胴体・ふっくらした顔・水色の斑点
    part(() => {
      // しっぽ側〜腹部
      line(bx - 16, by + 4, bx + 7, by + 1, C.B2, 10);
      // 胸〜丸い頭部
      ell(bx + 10, by - 1, 9.5, 7.6, (x, y) => {
        const u = (x - (bx + 10)) / 9.5, v = (y - (by - 1)) / 7.6;
        if (v > 0.35) return u > 0 ? C.U2 : C.U1;
        if (v > 0.15) return C.U0;
        if (-u * 0.4 - v * 0.6 > 0.3) return C.B4;
        if (-u * 0.4 - v * 0.6 > 0.05) return C.B3;
        return C.B2;
      });
      // 腹部の明るいグラデ（体側）
      for (let x = Math.round(bx - 14); x <= Math.round(bx + 6); x++) {
        const u = (x - (bx - 14)) / 20;
        const top = by - 2 - u * 4;
        const bot = by + 7 - (1 - u) * 1;
        for (let y = Math.round(top); y <= Math.round(bot); y++) {
          const v = (y - top) / (bot - top || 1);
          if (v > 0.72) px(x, y, C.U1);
          else if (v > 0.56) px(x, y, C.U0);
          else if (v < 0.25) px(x, y, C.B3);
          else if (v < 0.42) px(x, y, C.B2);
          else px(x, y, C.B1);
        }
      }
      // 特徴的な水色の斑点たち
      const spots = [
        [-10, 2], [-6, 0], [-2, -2], [-4, 3], [1, 1], [5, -1], [4, 4], [11, 2], [14, 0],
      ];
      for (const s of spots) {
        px(bx + s[0], by + s[1], C.S2);
        px(bx + s[0] + 1, by + s[1], C.S3);
      }
      // かわいいニッコリ口（カエルっぽい愛嬌）
      line(bx + 12, by + 3, bx + 18, by + 2, C.K, 1);
      px(bx + 11, by + 2, C.K);
      // 頬の小さなえらライン
      line(bx + 6, by + 1, bx + 7, by + 5, C.B0, 1);
    }, C.K);

    // 頭頂の飛び出た大きな丸目（2つ並んでキョロッと可愛い！）
    part(() => {
      // 奥の目
      disc(bx + 13.5, by - 9.5, 4.2, C.B2);
      disc(bx + 13.5, by - 9.5, 3.1, blink ? C.B3 : C.W);
      if (!blink) {
        disc(bx + 14.5, by - 9.5, 1.5, C.K);
        px(bx + 14, by - 10.5, C.W);
      } else {
        line(bx + 11.5, by - 9.5, bx + 15.5, by - 9.5, C.K, 1);
      }
    }, C.K);
    part(() => {
      // 手前の目
      disc(bx + 7.5, by - 9.0, 4.6, C.B3);
      disc(bx + 7.5, by - 9.0, 3.4, blink ? C.B4 : C.W);
      if (!blink) {
        disc(bx + 8.5, by - 9.0, 1.7, C.K);
        px(bx + 8, by - 10.2, C.W);
      } else {
        line(bx + 5, by - 9.0, bx + 10, by - 9.0, C.K, 1);
      }
    }, C.K);

    // 手前の腕みたいな胸びれ（地面をひょこひょこ押して歩く）
    part(() => {
      const fx = -Math.sin(f / 48 * Math.PI * 4) * 3.0;
      const fy = Math.max(0, -hop * 2) + (hop > 0.2 ? 2.5 : 0);
      line(bx + 3, by + 4, bx + 4 + fx, by + 10 + fy, C.B2, 5);
      disc(bx + 5 + fx, by + 11 + fy, 3.3, C.B3);
      // 水色のヒレ先筋
      line(bx + 4 + fx, by + 12 + fy, bx + 7 + fx, by + 12 + fy, C.S2, 1);
      px(bx + 3 + fx, by + 10 + fy, C.B4);
      px(bx + 6 + fx, by + 11 + fy, C.S3);
    }, C.K);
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
return mudskipper_fin_walk_16bit;
},
function(){
const obsidian_mirror_pool_16bit = (() => {
  // 空を映す黒曜石の鏡面水盤　12fps・48コマ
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
    K: rgb("#120e1c"),
    W: rgb("#ffffff"),
    O0: rgb("#191426"), O1: rgb("#28213d"), O2: rgb("#3b3159"), O3: rgb("#574b80"), O4: rgb("#8275b0"), O5: rgb("#b8aee0"),
    S0: rgb("#1b2e52"), S1: rgb("#2b4d7d"), S2: rgb("#497cb3"), S3: rgb("#7bb4e6"), S4: rgb("#b5e0fa"), S5: rgb("#e6f6ff"),
    R0: rgb("#7da8cc"), R1: rgb("#bce0f7"), R2: rgb("#ebf8ff"),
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
    const cx = 34, cy = 33;
    const r1 = ((f / 48) % 1);
    const r2 = (((f + 24) / 48) % 1);

    // 黒曜石の立体基台と角ばった貝殻状割れ面（ガラス質の漆黒＋紫の反射エッジ）
    part(() => {
      // 下段の石台ベース
      poly([
        [7, 36], [13, 47], [29, 53], [46, 52], [58, 44], [61, 34],
        [55, 40], [34, 46], [12, 40]
      ], (x, y) => {
        if (x < 17) return C.O2;
        if (x < 28) return y > 48 ? C.O0 : C.O1;
        if (x < 44) return y > 48 ? C.O0 : C.O2;
        return C.O0;
      });
      // 上面スラブの鋭い八角形リム
      poly([
        [7, 34], [14, 21], [31, 16], [49, 19], [61, 30], [58, 40], [43, 47], [22, 46]
      ], (x, y) => {
        const dx = (x - cx) / 27, dy = (y - cy) / 16;
        // 貝殻状の鋭いカット面反射
        if (y < 23 && x < 42) return C.O4;
        if (x < 18 && y < 38) return C.O3;
        if (y > 41) return C.O1;
        if (x > 50 && y > 30) return C.O2;
        return (Math.abs(dx) + Math.abs(dy) > 0.95) ? C.O1 : C.O2;
      });
      // 黒曜石ファセットの光沢スジ
      const sheen = (f * 1.4) % 48;
      for (let i = 0; i < 16; i++) {
        px(15 + i, 21 - Math.floor(i * 0.25), C.O5);
        px(11 + Math.floor(i * 0.4), 35 + Math.floor(i * 0.55), i < 7 ? C.O3 : C.O4);
      }
      // 縁の移動する鋭いキラメキ
      if (sheen < 18) {
        const sx = Math.round(14 + sheen);
        const sy = Math.round(21 - (sheen < 10 ? sheen * 0.3 : 3 - (sheen - 10) * 0.2));
        px(sx, sy, C.W); px(sx + 1, sy, C.O5);
      }
    }, C.K);

    // 黒曜石の窪んだ内側のふち（水盤の淵）
    part(() => {
      const rx = 20.5, ry = 10.6;
      for (let y = Math.floor(cy - ry - 1.5); y <= Math.ceil(cy + ry + 1.5); y++) {
        for (let x = Math.floor(cx - rx - 1.5); x <= Math.ceil(cx + rx + 1.5); x++) {
          const u = (x - cx) / (rx + 1.3), v = (y - cy) / (ry + 1.3);
          const d = u * u + v * v;
          if (d <= 1) {
            px(x, y, v < 0 ? C.O0 : C.O3);
          }
        }
      }
    }, C.O0);

    // 鏡面のように空を映す澄んだ水盤の中身＋広がる銀色の光波紋
    const rx = 19.2, ry = 9.5;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.sqrt(u * u + v * v);
        if (d > 1) continue;

        // 波紋リングによる微細な鏡面ゆらぎ
        const w1 = Math.abs(d - r1);
        const w2 = Math.abs(d - r2);
        const ripple1 = w1 < 0.085 && r1 > 0.03;
        const ripple2 = w2 < 0.085 && r2 > 0.03;
        const wobble = (ripple1 ? 1.2 : 0) + (ripple2 ? -1.0 : 0);

        // 水盤に映った澄んだ空のグラデーション
        const skyV = v + wobble * 0.1;
        let col = C.S1;
        if (skyV < -0.45) col = C.S0;
        else if (skyV < -0.1) col = C.S2;
        else if (skyV < 0.35) col = C.S3;
        else col = C.S4;

        // 映り込んだちいさな白い雲
        const cloudU = u + 0.18 + wobble * 0.08 + Math.sin(f / 48 * Math.PI * 2) * 0.06;
        const cloudV = v - 0.12;
        const c1 = (cloudU * cloudU) / 0.12 + (cloudV * cloudV) / 0.14;
        const c2 = ((cloudU - 0.25) * (cloudU - 0.25)) / 0.07 + ((cloudV + 0.08) * (cloudV + 0.08)) / 0.09;
        if (c1 < 1 || c2 < 1) col = (cloudV < 0.08) ? C.S5 : C.S4;

        // 淵ぎわの鏡面深度
        if (d > 0.9) col = v < 0 ? C.S0 : C.S2;

        // 中心から外へ静かに広がる細い銀色の光波紋
        if (ripple1) {
          col = r1 < 0.55 ? (w1 < 0.04 ? C.W : C.R2) : (r1 < 0.85 ? C.R1 : C.R0);
        } else if (ripple2) {
          col = r2 < 0.55 ? (w2 < 0.04 ? C.W : C.R2) : (r2 < 0.85 ? C.R1 : C.R0);
        }

        // 水面に映る静かな星粒きらめき
        if (!ripple1 && !ripple2 && ((x === 42 && y === 29) || (x === 24 && y === 36))) {
          if (f % 24 < 6) col = C.W;
        }
        px(x, y, col);
      }
    }

    // 中央の静かな雫光（新波紋の生まれ際）
    if (f < 5 || (f >= 24 && f < 29)) {
      px(cx, cy, C.W);
      px(cx - 1, cy, C.R2); px(cx + 1, cy, C.R2);
    }
    // 縁に届いた波紋のわずかな光粒
    if (r1 > 0.88) { px(cx + 17, cy + 2, C.R2); px(cx - 16, cy - 3, C.R1); }
    if (r2 > 0.88) { px(cx - 18, cy + 1, C.W); px(cx + 15, cy - 4, C.R2); }
    // 黒曜石の外枠右上角に上品な白ハイライト
    px(49, 19, C.O5); px(50, 20, C.O4); px(60, 30, C.O4);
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
return obsidian_mirror_pool_16bit;
},
function(){
const tin_sparking_raygun_16bit = (() => {
  // 火花が散るレトロなブリキ光線銃　12fps・24コマ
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
    K: rgb("#201624"),
    W: rgb("#ffffff"),
    R0: rgb("#631322"), R1: rgb("#a11d2f"), R2: rgb("#d6363f"), R3: rgb("#f5695c"), R4: rgb("#ffab9c"),
    S0: rgb("#424759"), S1: rgb("#6c738a"), S2: rgb("#9ca5bd"), S3: rgb("#cfd6e6"), S4: rgb("#f5f8ff"),
    B0: rgb("#6e4c18"), B1: rgb("#b5842e"), B2: rgb("#e6ba4c"), B3: rgb("#fff09e"),
    I0: rgb("#24121b"), I1: rgb("#4f2128"), I2: rgb("#8c3128"),
    F0: rgb("#cc4514"), F1: rgb("#f5841d"), F2: rgb("#ffc83d"), F3: rgb("#fff59e"),
    G0: rgb("#6fb5cc"), G1: rgb("#bcebf7"),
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
    const hum = (f % 4 === 1) ? -1 : 0;
    const dy = hum;
    const flash = (f % 6 < 3) ? 1 : 0;
    const bigSpark = (f === 2 || f === 8 || f === 14 || f === 20);

    // 曲線的なレトログリップと引き金ガード
    part(() => {
      poly([[19, 36 + dy], [29, 36 + dy], [24, 54 + dy], [14, 52 + dy]], (x, y) => {
        const u = (x - 15 - (36 - y) * 0.25);
        if (y % 4 === 0 && y > 40 + dy && y < 52 + dy) return C.R0;
        if (u < 4) return C.R3;
        if (u > 8) return C.R0;
        return C.R2;
      });
      // グリップ底キャップ（真鍮）
      poly([[14, 52 + dy], [24, 54 + dy], [23, 57 + dy], [14, 55 + dy]], (x) => x < 19 ? C.B2 : C.B0);
      // 引き金ガードと赤いトリガー
      line(28, 39 + dy, 35, 39 + dy, C.S2, 2);
      line(35, 39 + dy, 37, 34 + dy, C.S1, 2);
      rect(30, 35 + dy, 3, 4, (f % 12 < 6) ? C.B3 : C.B1);
    }, C.K);

    // 後部レトロフィン（上下と中央）
    part(() => {
      poly([[9, 25 + dy], [20, 21 + dy], [22, 27 + dy], [12, 29 + dy]], (x, y) => y < 24 + dy ? C.S4 : C.S2);
      poly([[8, 28 + dy], [21, 27 + dy], [21, 31 + dy], [9, 32 + dy]], (x, y) => y < 29 + dy ? C.R3 : C.R1);
      // 後部丸キャップ（ブリキドーム）
      disc(12, 28 + dy, 4.0, C.S2);
      disc(11, 27 + dy, 2.2, C.S4);
    }, C.K);

    // 銀色テーパー銃身＋三連冷却リング＋真鍮発射口
    part(() => {
      // 銃身本体
      poly([[37, 23 + dy], [54, 26 + dy], [54, 32 + dy], [37, 35 + dy]], (x, y) => {
        if (y < 26 + dy) return C.S4;
        if (y < 29 + dy) return C.S3;
        if (y < 32 + dy) return C.S2;
        return C.S0;
      });
      // 三連の丸みある冷却フィンリング（ブリキ玩具の象徴）
      for (const rx of [42, 46, 50]) {
        const hh = rx === 42 ? 7 : (rx === 46 ? 6 : 5);
        rect(rx, 29 - hh + dy, 2, hh * 2 + 1, (x, y) => {
          if (y < 27 + dy) return C.S4;
          if (y < 30 + dy) return C.S2;
          return C.S0;
        });
        px(rx, 29 - hh + dy, C.W);
      }
      // 真鍮ラッパノズル皿
      rect(53, 24 + dy, 3, 10, (x, y) => y < 27 + dy ? C.B3 : (y < 31 + dy ? C.B2 : C.B0));
      // 赤い発光先端球
      disc(58, 29 + dy, 3.0, flash ? C.R3 : C.R2);
      px(57, 28 + dy, flash ? C.W : C.R4);
    }, C.K);

    // 光線銃メイン胴体（赤と銀の丸みあるSFブリキボディ）
    part(() => {
      ell(27, 29 + dy, 13.5, 9.8, (x, y) => {
        const v = (y - (29 + dy)) / 9.8;
        const u = (x - 27) / 13.5;
        // 下側と右端は落ち着いた銀＋赤いエナメル主外装
        if (u > 0.55) {
          if (v < -0.25) return C.S4;
          if (v < 0.25) return C.S3;
          return C.S1;
        }
        if (v < -0.55) return C.R4;
        if (v < -0.15) return C.R3;
        if (v < 0.35) return C.R2;
        if (v < 0.7) return C.R1;
        return C.R0;
      });
      // 上面のブリキ艶ハイライト帯
      line(19, 22 + dy, 33, 22 + dy, C.R4, 2);
      line(21, 21 + dy, 31, 21 + dy, C.W, 1);
      // 合わせ目とリベット
      line(14, 34 + dy, 38, 34 + dy, C.R0, 1);
      for (const bx of [17, 22, 34, 37]) px(bx, 33 + dy, C.S3);
      // 上部サイト（小さな背びれ照準）
      poly([[22, 20 + dy], [27, 15 + dy], [32, 20 + dy]], (x) => x < 27 ? C.S4 : C.S2);
      px(27, 15 + dy, C.R2);
    }, C.K);

    // 側面の透明な火花スロット（中で橙色の火花がぱちぱち弾け光る）
    part(() => {
      // 真鍮の縁フレーム
      rect(21, 24 + dy, 14, 9, (x, y) => (y === 24 + dy || x === 21) ? C.B3 : C.B1);
      // 暗い内部チャンバー（火花が強いとき温かく照らされる）
      rect(22, 25 + dy, 12, 7, bigSpark ? C.I2 : (flash ? C.I1 : C.I0));
      // 内部の小さな回転ヤスリ車ヒント
      disc(25, 29 + dy, 1.8, C.S1);
      px(25, 28 + dy, C.S3);

      // ぱちぱち連続で弾ける火花（フレームごとに位置・長さが変わるループ）
      const sparkSets = [
        [[26, 28, 3], [29, 26, 1], [31, 30, 1]],
        [[27, 27, 2], [31, 28, 2], [28, 30, 1]],
        [[28, 28, 4], [25, 26, 2], [32, 26, 2], [31, 30, 2]],
        [[29, 27, 2], [32, 29, 2], [27, 30, 1]],
        [[26, 29, 2], [30, 26, 2], [32, 28, 1]],
        [[28, 28, 3], [26, 26, 1], [31, 27, 2]],
      ];
      const sp = sparkSets[f % sparkSets.length];
      for (const s of sp) {
        const sx = s[0], sy = s[1] + dy, sz = s[2];
        px(sx, sy, C.W);
        if (sz >= 2) {
          px(sx + 1, sy, C.F3); px(sx - 1, sy, C.F2);
          px(sx, sy - 1, C.F2); px(sx, sy + 1, C.F1);
        }
        if (sz >= 3) {
          px(sx + 2, sy - 1, C.F1); px(sx + 1, sy + 1, C.F0);
        }
        if (sz >= 4) {
          px(sx - 2, sy - 1, C.F2); px(sx + 2, sy + 1, C.F2);
        }
      }
      // 透明カバーの斜めガラス反射（火花の上にも軽く乗せる）
      px(23, 26 + dy, C.G1); px(24, 25 + dy, C.G1);
      px(32, 31 + dy, C.G0);
    }, C.K);

    // 銃口先端の小さなパチッと弾ける光粒
    if (bigSpark) {
      px(61, 27 + dy, C.F2); px(61, 31 + dy, C.F1);
      px(62, 29 + dy, C.F3);
    } else if (f % 6 === 4) {
      px(61, 29 + dy, C.F2);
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
return tin_sparking_raygun_16bit;
},
function(){
const baseball_pitching_rubber_16bit = (() => {
  // 白線の張られた投手板と白球　12fps・24コマ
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
    K: rgb("#241820"),
    W: rgb("#ffffff"),
    D0: rgb("#4a2018"), D1: rgb("#753222"), D2: rgb("#a64a32"), D3: rgb("#cf6b48"), D4: rgb("#ea946e"),
    L0: rgb("#95a0b3"), L1: rgb("#c4cddb"), L2: rgb("#e6ebf2"), L3: rgb("#fafcff"),
    R0: rgb("#781622"), R1: rgb("#bd2430"), R2: rgb("#eb4d52"),
    A0: rgb("#8cb8db"), A1: rgb("#cce8fa"),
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
      if (w > 1) px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 1, c);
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

  function scene(f) {
    const ph = f / 24 * Math.PI * 2;
    const hover = Math.sin(ph * 2) * 0.8;

    // 赤土の小さなマウンド（白線・スパイク跡・立体斜面）
    part(() => {
      const cx = 34, cy = 48, rx = 26.5, ry = 9.5;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v > 1) continue;
          const pebble = ((x * 13 + y * 29) & 15) === 0;
          const speck = ((x * 7 + y * 19) & 31) === 0;
          let col = C.D2;
          if (v > 0.55) col = C.D0;
          else if (v > 0.25) col = C.D1;
          else if (v < -0.35 && u < 0.3) col = C.D3;
          if (u < -0.45 && v < 0) col = C.D3;
          if (pebble) col = v > 0.2 ? C.D0 : C.D4;
          else if (speck && v < 0.2) col = C.D1;
          px(x, y, col);
        }
      }
      // マウンド左右に張られた白線（チョークライン）
      line(10, 48, 22, 46, C.L3, 2);
      line(46, 46, 58, 48, C.L3, 2);
      // 球の下の接地影
      const shR = 11.5;
      for (let y = 41; y <= 45; y++) {
        const w = y === 43 ? shR : shR * 0.72;
        for (let x = Math.round(34 - w); x <= Math.round(34 + w); x++) px(x, y, C.D0);
      }
    }, C.K);

    // 赤土に埋まった白い長方形の投手板（ピッチャーズプレート）
    part(() => {
      poly([[18, 44], [50, 44], [53, 49], [15, 49]], (x, y) => {
        if (y === 44) return C.W;
        if (y === 45) return C.L3;
        if (y <= 47) return C.L2;
        return C.L0;
      });
      // 手前の厚み面
      poly([[15, 49], [53, 49], [53, 52], [15, 52]], (x) => x < 34 ? C.L1 : C.L0);
      // 土埃とスパイク擦れ跡
      px(21, 47, C.D2); px(22, 47, C.D3); px(44, 46, C.D2); px(47, 48, C.D1);
    }, C.K);

    // 浮きながら手前へ力強くスピンする白球（3D回転する赤い縫い目！）
    const bx = 34, by = 25 + hover, br = 12.6;
    const spinX = ph; // 手前向き（トップスピン）の回転角
    const cosR = Math.cos(spinX), sinR = Math.sin(spinX);
    part(() => {
      for (let y = Math.floor(by - br); y <= Math.ceil(by + br); y++) {
        for (let x = Math.floor(bx - br); x <= Math.ceil(bx + br); x++) {
          const nx = (x - bx) / br;
          const ny = (y - by) / br;
          const d2 = nx * nx + ny * ny;
          if (d2 > 1) continue;
          const nz = Math.sqrt(1 - d2);

          // 球面の陰影（左上光）
          const lum = -0.45 * nx - 0.55 * ny + 0.72 * nz;
          let col = C.L1;
          if (lum > 0.85) col = C.W;
          else if (lum > 0.52) col = C.L3;
          else if (lum > 0.16) col = C.L2;
          else if (lum < -0.18) col = C.L0;

          // X軸周りに手前へ回転させるローカル座標
          const ry = ny * cosR - nz * sinR;
          const rz = ny * sinR + nz * cosR;
          const rx = nx;

          // 野球ボールの正確な鞍型シーム曲線: x = ±(0.55 + 0.35*(rz^2 - ry^2))
          const curveX = 0.56 * Math.cos(Math.atan2(ry, rz) * 2) * 0.25 + 0.52;
          const dist1 = Math.abs(Math.abs(rx) - curveX - 0.14 * (rz * rz - ry * ry));
          // 横のS字接続表現のため簡易テニス曲線式 (|x|^2 - |z|^2 ≈ const)
          const seamVal = Math.abs((rx * rx - ry * ry) + 0.42 * rz * rz - 0.22);
          const seamAlt = Math.abs(Math.abs(rx) - (0.34 + 0.38 * (1 - Math.abs(rz))));
          if (seamVal < 0.085 || (Math.abs(rz) < 0.4 && seamAlt < 0.08)) {
            col = lum > 0.35 ? C.R2 : (lum > 0.05 ? C.R1 : C.R0);
          } else if (seamVal < 0.14 && ((Math.floor((Math.atan2(ry, rx) + 4) * 7) & 1) === 0)) {
            // 小さな赤い縫い目ハッシュ
            col = lum > 0.15 ? C.R1 : C.R0;
          }
          px(x, y, col);
        }
      }
      // 球面上部の白い光沢スポット
      px(bx - 4, by - 6, C.W);
      px(bx - 5, by - 5, C.W);
    }, C.K);

    // 回転の勢いを示す爽やかな気流弧線（左右に流れるスピード感）
    const p1 = (f % 12) / 12;
    const yL = 16 + p1 * 18;
    const yR = 14 + ((f + 6) % 12) / 12 * 18;
    line(14, yL, 16, yL + 5, C.A1, 1);
    line(16, yL + 5, 19, yL + 8, C.A0, 1);
    line(54, yR, 52, yR + 5, C.A1, 1);
    line(52, yR + 5, 49, yR + 8, C.A0, 1);
    // 投手板の端から舞う小さな白土・チョーク粒
    const dust = f % 8;
    if (dust < 5) {
      px(14 - dust, 47 - dust * 0.6, C.L3);
      px(54 + dust, 48 - dust * 0.4, C.D4);
    }
    if (f % 6 < 3) px(26, 44, C.W);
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
return baseball_pitching_rubber_16bit;
},
function(){
const pressed_cork_tile_set_16bit = (() => {
  // 粒模様が温かなコルク板二枚　12fps・36コマ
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
    K: rgb("#291a16"),
    W: rgb("#fff7e8"),
    T0: rgb("#472617"), T1: rgb("#693b22"), T2: rgb("#8f5532"), T3: rgb("#b87547"),
    T4: rgb("#d99862"), T5: rgb("#f0bd88"), T6: rgb("#faddb4"),
    S0: rgb("#593320"), S1: rgb("#7d4a2b"),
    A0: rgb("#d9c2a8"), A1: rgb("#f5ebe0"),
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

  // 温かな天然コルク粒模様（ローカル座標固定なので浮いても模様が崩れない）
  function corkGrain(lx, ly, seed, bright) {
    const u = Math.round(lx), v = Math.round(ly);
    const h = ((u * 374761393 + v * 668265263 + seed * 982451653) ^ (u * 17)) >>> 0;
    const m = h & 31;
    // 2pxくらいの温かな粒感を出す
    const h2 = (((u >> 1) * 19 + (v >> 1) * 31 + seed * 7) * 2654435761) >>> 0;
    const g = (h2 >> 26) & 15;
    if (m < 4) return bright ? C.T2 : C.T1;
    if (m < 7) return bright ? C.T6 : C.T5;
    if (g < 4) return bright ? C.T3 : C.T2;
    if (g < 10) return bright ? C.T4 : C.T3;
    if (g < 14) return bright ? C.T5 : C.T4;
    return bright ? C.T2 : C.T1;
  }

  function drawTile(cy, seed, thickness, castShadow) {
    const top = [[34, cy - 11], [58, cy], [34, cy + 11], [10, cy]];
    const left = [[10, cy], [34, cy + 11], [34, cy + 11 + thickness], [10, cy + thickness]];
    const right = [[34, cy + 11], [58, cy], [58, cy + thickness], [34, cy + 11 + thickness]];

    part(() => {
      // 上面
      poly(top, (x, y) => {
        if (castShadow && castShadow(x, y)) {
          const g = corkGrain(x, y - cy, seed, false);
          return g === C.T5 ? C.T2 : (g === C.T4 ? C.S1 : C.S0);
        }
        return corkGrain(x, y - cy, seed, true);
      });
      // 左側面（やや明るい圧縮粒）
      poly(left, (x, y) => {
        const g = corkGrain(x, y - cy, seed + 3, false);
        return g === C.T5 ? C.T4 : (g === C.T4 ? C.T3 : C.T2);
      });
      // 右側面（濃い圧縮粒）
      poly(right, (x, y) => {
        const g = corkGrain(x, y - cy, seed + 7, false);
        return (g === C.T1 || g === C.T2) ? C.T0 : C.T1;
      });
      // 角の温かな光ハイライト
      line(11, cy, 34, cy - 10, C.T6);
      line(34, cy - 10, 56, cy, C.T5);
      line(11, cy + 1, 34, cy + 11, C.T5);
      line(34, cy + 11, 34, cy + 10 + thickness, C.T4);
    }, C.K);
  }

  function scene(f) {
    const ph = f / 36 * Math.PI * 2;
    // 上のコルク板が軽やかな弾力感でふわっと浮いて弾む
    const bounce = Math.abs(Math.sin(ph));
    const lift = bounce * 7.2 + 2.5;
    const botY = 40;
    const topY = botY - 8 - lift;

    // 下のコルク板（上の板の高さに応じて影の広さが変わる）
    const shShrink = bounce * 4.5;
    drawTile(botY, 1, 6, (x, y) => {
      const u = Math.abs(x - 34) / (20 - shShrink);
      const v = Math.abs(y - (botY + 0.5)) / (8.5 - shShrink * 0.4);
      return u + v < 1.05;
    });

    // 弾力・浮遊感を示すやさしい空気ライン（浮いたときだけ出現）
    if (bounce > 0.35) {
      const k = Math.round((bounce - 0.35) * 4);
      line(10, botY - 4 - k, 10, botY - 7 - k, C.A1);
      line(58, botY - 4 - k, 58, botY - 7 - k, C.A1);
      px(34, botY - 12, C.A0);
    }

    // 上のコルク板（少し浮いて軽やかに上下）
    drawTile(topY, 9, 6, null);

    // ささやかな天然質感きらめき（上辺）
    if (f % 18 < 5) {
      px(22, topY - 4, C.W);
      px(23, topY - 4, C.T6);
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
return pressed_cork_tile_set_16bit;
}
]);
