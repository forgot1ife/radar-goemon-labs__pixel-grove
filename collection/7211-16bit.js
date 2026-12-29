window.pixelBatch("7211-16bit",[
function(){
const throat_lozenge_blister_16bit = (() => {
  // のどを潤すハーブトローチシート 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 銀色アルミ台紙
    A0: "#424c62", A1: "#6a7690", A2: "#96a4bc", A3: "#c4d0e4", A4: "#e8f0fa", A5: "#ffffff",
    // ハーブ葉マーク（シート端の印刷）
    H0: "#24583c", H1: "#44965a", H2: "#88d284",
    // 黄金色のど飴ドーム
    G0: "#6a300c", G1: "#a65410", G2: "#dc8818", G3: "#f8be34", G4: "#ffe67c", G5: "#fffbe0",
    // 透明ブリスター縁の照り
    B0: "#788ea8", B1: "#b4cce2", B2: "#e4f4fc"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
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
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const ALU = [C.A0, C.A1, C.A2, C.A3, C.A4];
  const GOLD = [C.G0, C.G1, C.G2, C.G3, C.G4, C.G5];

  function star(x, y, r) {
    if (r <= 0) return;
    px(x, y, C.G5);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? C.G4 : C.G5;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    // シート全体が軽くゆらりと揺れる
    const swayY = Math.round(Math.sin(ph) * 1.4);
    const swayX = Math.round(Math.sin(ph * 2) * 0.5);
    const foilSheen = (f % 48) / 48 * 76 - 10;

    // 立体的な斜め向きブリスターシートの4隅
    const tl = [16 + swayX, 9 + swayY];
    const tr = [59 + swayX, 16 + swayY];
    const br = [52 + swayX, 57 + swayY];
    const bl = [9 + swayX, 50 + swayY];

    // 1. アルミ台紙の厚みエッジ（奥行き）
    part(() => {
      poly([
        [bl[0], bl[1] + 2],
        [br[0], br[1] + 2],
        [tr[0] + 1, tr[1] + 2],
        [tl[0], tl[1] + 2]
      ], C.A0);
    }, C.K);

    // 2. 銀色アルミ台紙の表面とエンボス格子縁
    part(() => {
      poly([tl, tr, br, bl], (x, y) => {
        const u = (x - 10) / 48, v = (y - 11) / 44;
        // 銀箔を斜めに走る光沢帯
        const band = Math.abs((x - 10) + (y - 11) * 0.65 - foilSheen);
        let lum = 0.72 - u * 0.28 - v * 0.26;
        if (band < 4.5) lum += 0.28;
        else if (band < 8.5) lum += 0.12;
        // 縁の細かな凹凸プレス模様
        const edge = u < 0.08 || u > 0.92 || v < 0.08 || v > 0.92;
        if (edge && ((x + y) % 2 === 0)) lum -= 0.18;
        return tone(ALU, lum);
      });
      // 上辺・左辺の光るカット縁
      seg(tl[0], tl[1], tr[0], tr[1], C.A5);
      seg(tl[0], tl[1], bl[0], bl[1], C.A4);
      // 切り取りミシン目（中央横ライン）
      for (let i = 1; i < 12; i += 2) {
        const t = i / 12;
        const x0 = tl[0] + (bl[0] - tl[0]) * 0.49;
        const y0 = tl[1] + (bl[1] - tl[1]) * 0.49;
        const x1 = tr[0] + (br[0] - tr[0]) * 0.49;
        const y1 = tr[1] + (br[1] - tr[1]) * 0.49;
        px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, C.A0);
      }
      // 小さなハーブ葉ロゴマーク（シート右下端）
      px(45 + swayX, 50 + swayY, C.H1);
      px(46 + swayX, 49 + swayY, C.H2);
      px(47 + swayX, 49 + swayY, C.H1);
      px(44 + swayX, 51 + swayY, C.H0);
    }, C.K);

    // 3. 並ぶ6粒（2列×3行）の丸い黄金色のど飴
    const rows = [0.24, 0.50, 0.76];
    const cols = [0.30, 0.70];
    const centers = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const u = cols[c], v = rows[r];
        const topX = tl[0] + (tr[0] - tl[0]) * u;
        const topY = tl[1] + (tr[1] - tl[1]) * u;
        const botX = bl[0] + (br[0] - bl[0]) * u;
        const botY = bl[1] + (br[1] - bl[1]) * u;
        centers.push([topX + (botX - topX) * v, topY + (botY - topY) * v, r * 2 + c]);
      }
    }

    for (const [cx, cy, idx] of centers) {
      part(() => {
        // 透明プラスチックの台座フランジリング
        oval(cx, cy + 1, 6.8, 5.4, (x, y, u, v) => {
          return v < -0.2 ? C.B2 : (v > 0.4 ? C.A0 : C.B0);
        });
        // 丸く艶やかな黄金トローチ本体
        const isHero = (idx === 2);
        const glintShift = isHero ? ((f % 32) / 32 * 10 - 5) : 0;
        oval(cx, cy, 5.5, 4.4, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          let l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.58 * v + 0.68 * z);
          if (isHero && Math.abs((x - cx) + (y - cy) * 0.5 - glintShift) < 1.3) {
            l += 0.35;
          }
          return tone(GOLD, l);
        });
        // ぷるんと丸いドームのガラス反射アーク
        px(cx - 2, cy - 2, C.G5);
        px(cx - 1, cy - 2, C.G4);
        px(cx - 3, cy - 1, C.B2);
      }, C.K);
    }

    // 4. 一粒の飴の上で温かな光沢がきらりと走る星
    const hero = centers[2];
    const t1 = (f + 4) % 48;
    if (t1 < 10) star(hero[0] - 1, hero[1] - 2, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][t1]);
    const t2 = (f + 28) % 48;
    if (t2 < 8) {
      const alt = centers[1];
      star(alt[0] - 1, alt[1] - 2, [0, 1, 2, 1, 0, 0, 0, 0][t2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return throat_lozenge_blister_16bit;
},
function(){
const brass_page_anchor_16bit = (() => {
  // 開いた頁を押さえる錨型文鎮 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 重厚な真鍮ゴールドのランプ
    B0: "#40260c", B1: "#6e4414", B2: "#a46a1c", B3: "#d4982c", B4: "#f2c852", B5: "#ffea8c", B6: "#fffbe0"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
      px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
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
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const BRASS = [C.B0, C.B1, C.B2, C.B3, C.B4, C.B5];

  function star(x, y, r) {
    if (r <= 0) return;
    part(() => {
      px(x, y, C.B6);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.B4 : C.B6;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, C.K);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    // 重みのあるゆったりした微小な揺れ
    const sway = Math.sin(ph) * 0.045;
    const cs = Math.cos(sway), sn = Math.sin(sway);
    const pivotX = 34, pivotY = 54;
    function tx(x, y) {
      const dx = x - pivotX, dy = y - pivotY;
      return [pivotX + dx * cs - dy * sn, pivotY + dx * sn + dy * cs];
    }
    const sheenT = (f % 48) / 48 * 48 - 10;

    function shadeBrass(x, y, base) {
      const d = Math.abs(Math.abs(x - 34) - sheenT);
      let l = base;
      if (d < 2.2) l += 0.34;
      else if (d < 4.8) l += 0.14;
      return tone(BRASS, l);
    }

    part(() => {
      // 1. 頂上の真鍮リング
      for (let a = 0; a < 48; a++) {
        const ang = a / 48 * Math.PI * 2;
        const rx = 34 + Math.cos(ang) * 5.8;
        const ry = 13.5 + Math.sin(ang) * 5.5;
        const [qx, qy] = tx(rx, ry);
        oval(qx, qy, 1.8, 1.8, (x, y, u, v) => {
          return tone(BRASS, 0.56 - Math.sin(ang) * 0.25 - Math.cos(ang) * 0.2 - v * 0.2);
        });
      }

      // 2. 太い中央の軸（シャンク：重厚な立体面取り）
      for (let y = 17; y <= 55; y++) {
        const w = y < 22 ? 4.2 : (y > 46 ? 4.8 + (y - 46) * 0.22 : 3.7);
        for (let x = Math.floor(34 - w); x <= Math.ceil(34 + w); x++) {
          const [qx, qy] = tx(x, y);
          const u = (x - 34) / w;
          // センターに鎬（しのぎ）筋がある重厚な真鍮断面
          const facet = u < 0 ? 0.72 - Math.abs(u) * 0.22 : 0.42 - u * 0.32;
          px(qx, qy, shadeBrass(x, y, facet));
        }
      }
      // 軸中央の盛り上がった飾りリング
      const [bx, by] = tx(34, 19);
      oval(bx, by, 5.2, 2.2, (x, y, u, v) => tone(BRASS, 0.72 - u * 0.35 - v * 0.25));

      // 3. 左右に伸びる横棒（ストック）と丸玉エンド
      for (let x = 18; x <= 50; x++) {
        for (let y = 23; y <= 28; y++) {
          const [qx, qy] = tx(x, y);
          const v = (y - 25.5) / 2.5;
          const u = (x - 34) / 16;
          px(qx, qy, shadeBrass(x, y, 0.62 - v * 0.36 - u * 0.14));
        }
      }
      for (const sx of [17, 51]) {
        const [ex, ey] = tx(sx, 25.5);
        oval(ex, ey, 3.6, 3.6, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return tone(BRASS, 0.12 + 0.88 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z));
        });
      }

      // 4. 左右に大きく反り上がる重厚な錨の腕（アーム）
      for (let s = -100; s <= 100; s++) {
        const t = s / 100; // -1..1
        const ax = 34 + t * 20.5;
        const ay = 54.0 - Math.pow(Math.abs(t), 1.95) * 16.5;
        const rad = 4.4 - Math.abs(t) * 1.1;
        const [qx, qy] = tx(ax, ay);
        oval(qx, qy, rad, rad, (x, y, u, v) => {
          const ridge = Math.abs(v) < 0.28 ? 0.18 : 0;
          const lum = 0.52 - v * 0.35 - t * 0.16 + ridge;
          return shadeBrass(ax, ay, lum);
        });
      }

      // 5. 先端の矢じり型の爪（フルーク左右）
      for (const side of [-1, 1]) {
        const tip = tx(34 + side * 24, 30);
        const out = tx(34 + side * 25.5, 41);
        const mid = tx(34 + side * 19.5, 38);
        const inn = tx(34 + side * 14.5, 36);
        poly([tip, out, mid, inn], (x, y) => {
          const l = side < 0 ? 0.72 - (y - 30) / 16 * 0.35 : 0.45 - (y - 30) / 18 * 0.28;
          return shadeBrass(34 + side * 20, y, l);
        });
        // 爪の中央稜線
        const [lx, ly] = tx(34 + side * 21.5, 33);
        px(lx, ly, C.B6);
      }

      // 6. 底部のクラウン丸み（紙を押さえる重厚な先端）
      const [cx0, cy0] = tx(34, 57);
      oval(cx0, cy0, 4.6, 3.0, (x, y, u, v) => tone(BRASS, 0.55 - v * 0.42 - u * 0.2));
      px(cx0 - 1, cy0 - 1, C.B5);
    }, C.K);

    // 7. 金属光沢が滑った瞬間に出る上品な星きらめき
    const t1 = (f + 8) % 48;
    if (t1 < 10) {
      const [sx, sy] = tx(12, 33);
      star(sx, sy, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t1]);
    }
    const t2 = (f + 30) % 48;
    if (t2 < 8) {
      const [sx, sy] = tx(54, 33);
      star(sx, sy, [0, 1, 2, 2, 1, 0, 0, 0][t2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_page_anchor_16bit;
},
function(){
const cloisonne_floral_egg_16bit = (() => {
  // 七宝焼きの花模様エッグ飾り 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 深い瑠璃色の釉薬（艶やかなガラス質ランプ）
    L0: "#0c1030", L1: "#162058", L2: "#223886", L3: "#345cb4", L4: "#5c8ee0", L5: "#b4d6ff",
    // 真鍮の三本脚台座と繊細な金線
    G0: "#4c2c0e", G1: "#845218", G2: "#bc8224", G3: "#e8b83c", G4: "#ffdf70", G5: "#fff8c8",
    // 赤い七宝花
    R0: "#681224", R1: "#a82034", R2: "#e03c48", R3: "#ff827c",
    // 白い七宝花
    W0: "#b8b4cc", W1: "#e6e4f2", W2: "#ffffff",
    // 葉の翡翠グリーン
    E0: "#184c34", E1: "#308854", E2: "#6cc878"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x + k, y + j, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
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
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const LAPIS = [C.L0, C.L1, C.L2, C.L3, C.L4];
  const GOLD = [C.G0, C.G1, C.G2, C.G3, C.G4];

  function blossom(cx, cy, isRed, goldCol) {
    const pDark = isRed ? C.R1 : C.W0;
    const pMid  = isRed ? C.R2 : C.W1;
    const pHi   = isRed ? C.R3 : C.W2;
    // ふっくら華やかな5弁の七宝花
    const offs = [[0, -3], [3, -1], [2, 3], [-2, 3], [-3, -1]];
    for (const [ox, oy] of offs) {
      px(cx + ox, cy + oy, pMid);
      px(cx + Math.sign(ox), cy + Math.sign(oy), pHi);
      if (ox <= 0 && oy <= 0) px(cx + ox, cy + oy, pHi);
      if (oy > 1) px(cx + ox, cy + oy, pDark);
      if (ox !== 0 && oy < 0) px(cx + ox, cy + oy + 1, pMid);
    }
    px(cx, cy, goldCol);
    px(cx - 1, cy, pHi); px(cx + 1, cy, pMid);
    px(cx, cy - 1, pHi); px(cx, cy + 1, pDark);
  }

  function star(x, y, r) {
    if (r <= 0) return;
    px(x, y, C.G5);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? C.G4 : C.G5;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const glintX = 14 + ((f % 48) / 48) * 40;
    const wireCol = (x, y) => Math.abs((x - 16) + (y - 10) * 0.45 - glintX) < 3.0 ? C.G5 : C.G3;
    const cx = 34;

    // 1. 真鍮の三本脚台座（奥側の中央受けと左右に優雅に広がる猫脚）
    part(() => {
      // 中央脚（少し後ろ・短めに見える）
      seg(cx, 48, cx, 57, C.G1, 3);
      oval(cx, 58, 2.8, 1.8, C.G2);
      // 左脚（優雅なS字カール）
      seg(cx - 6, 46, cx - 12, 53, C.G3, 3);
      seg(cx - 12, 53, cx - 15, 58, C.G2, 3);
      oval(cx - 15, 58, 2.6, 2.0, (x, y, u, v) => v < 0 ? C.G4 : C.G1);
      // 右脚
      seg(cx + 6, 46, cx + 12, 53, C.G2, 3);
      seg(cx + 12, 53, cx + 15, 58, C.G1, 3);
      oval(cx + 15, 58, 2.6, 2.0, (x, y, u, v) => v < 0 ? C.G3 : C.G0);
      // 卵を受ける真鍮カップ輪
      oval(cx, 46, 10.6, 3.6, (x, y, u, v) => tone(GOLD, 0.72 - u * 0.36 - v * 0.28));
      oval(cx, 47, 8.2, 2.0, C.G0);
    }, C.K);

    // 2. 深い瑠璃色の卵型七宝焼き本体
    part(() => {
      const cy = 28;
      for (let y = 11; y <= 46; y++) {
        const v = (y - cy) / 17.5; // -1..1
        // 上が細く下がふっくらした美しい卵曲線
        const taper = 1.0 + v * 0.24 - v * v * 0.06;
        const hw = 14.5 * taper * Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v * 0.85));
          let l = 0.14 + 0.82 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z);
          // 繊細な七宝の光沢帯
          const sweep = Math.abs((x - 16) + (y - 10) * 0.45 - glintX);
          if (sweep < 2.2) l += 0.26;
          px(x, y, tone(LAPIS, l));
        }
      }

      // 3. 繊細な金線の七宝唐草・帯装飾
      // 上下を区切る波打つ金のガーランド帯
      for (let x = 20; x <= 48; x++) {
        const u = (x - cx) / 15;
        if (Math.abs(u) > 0.98) continue;
        const by = 29 + Math.round(Math.sin(u * Math.PI * 3) * 1.4);
        const rim = 30 - Math.round((1 - u * u) * 0.8);
        px(x, rim - 1, wireCol(x, rim - 1));
        px(x, by + 3, wireCol(x, by + 3));
        if (Math.abs(x - cx) % 4 === 0) px(x, rim + 1, C.G4);
      }
      // 縦に巡る上品な唐草の金線アーチ
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const yy = 14 + t * 29;
        const xxL = cx - Math.sin(t * Math.PI) * 9.5;
        const xxR = cx + Math.sin(t * Math.PI) * 9.5;
        px(xxL, yy, wireCol(xxL, yy));
        px(xxR, yy, wireCol(xxR, yy));
      }
      // 金の小粒ビード（上部王冠リム）
      for (let x = 26; x <= 42; x += 2) {
        px(x, 16, wireCol(x, 16));
      }

      // 4. 赤と白の細密な七宝花と翡翠の葉
      // 葉
      const leaves = [[25, 22], [43, 22], [29, 36], [39, 36], [34, 25], [24, 38], [44, 37]];
      for (const [lx, ly] of leaves) {
        px(lx, ly, C.E1);
        px(lx + 1, ly - 1, C.E2);
      }
      // 赤い花
      blossom(cx, 22, true, wireCol(cx, 22));
      blossom(26, 37, true, wireCol(26, 37));
      blossom(42, 37, true, wireCol(42, 37));
      // 白い花
      blossom(26, 25, false, wireCol(26, 25));
      blossom(42, 25, false, wireCol(42, 25));
      blossom(cx, 39, false, wireCol(cx, 39));

      // ガラス釉薬の艶やかな左上光沢弧
      seg(26, 17, 23, 26, C.L5);
      px(27, 16, C.W2);
      px(23, 27, C.L4);

      // 頂上の真鍮の小さな飾り珠
      oval(cx, 10, 2.8, 2.4, (x, y, u, v) => tone(GOLD, 0.72 - u * 0.35 - v * 0.3));
      px(cx - 1, 9, C.G5);
    }, C.K);

    // 5. 金線が繊細にきらめく星アニメーション
    const t1 = (f + 4) % 48;
    if (t1 < 10) star(27, 22, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t1]);
    const t2 = (f + 20) % 48;
    if (t2 < 8) star(41, 35, [0, 1, 2, 2, 1, 0, 0, 0][t2]);
    const t3 = (f + 36) % 48;
    if (t3 < 8) star(cx, 10, [0, 1, 2, 1, 0, 0, 0, 0][t3]);
    // 裾台座の穏やかな照り返し
    if (Math.sin(ph) > 0.3) px(cx - 15, 57, C.G5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloisonne_floral_egg_16bit;
},
function(){
const waxed_canvas_field_coat_16bit = (() => {
  // 太畝襟の深緑フィールドコート 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 深いオリーブ防水キャンバス
    O0: "#18241b", O1: "#253927", O2: "#385234", O3: "#4f6f42", O4: "#6f9256", O5: "#98ba78",
    // 太畝（コーデュロイ）の茶襟
    C0: "#2e1912", C1: "#4e2d1c", C2: "#78492e", C3: "#a46a44", C4: "#cc9262",
    // 金属スナップボタン
    B0: "#5e4016", B1: "#a67624", B2: "#e4b846", B3: "#fff2a8", B4: "#ffffff"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
      px(x + i, y + j, c);
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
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
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const OLIVE = [C.O0, C.O1, C.O2, C.O3, C.O4, C.O5];
  const CORD = [C.C0, C.C1, C.C2, C.C3, C.C4];

  function pocket(x, y, w, h, sway, isGlow) {
    // 大きなフラップ付きマチポケット
    rect(x + sway, y + 3, w, h - 3, (px0, py0, i, j) => {
      if (i === 0 || i === w - 1 || j === h - 4) return C.O0;
      const crease = Math.abs(i - Math.floor(w / 2)) === 0 ? -0.1 : 0;
      return tone(OLIVE, 0.52 - j / h * 0.25 - i / w * 0.14 + crease);
    });
    // フラップ蓋
    rect(x + sway - 1, y, w + 2, 4, (px0, py0, i, j) => {
      return j === 0 ? C.O4 : (j === 3 ? C.O0 : C.O3);
    });
    // 金属スナップボタン
    const bx = x + sway + Math.floor(w / 2);
    px(bx, y + 2, isGlow ? C.B4 : C.B2);
    px(bx + 1, y + 2, C.B1);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const hemSway = Math.sin(ph) * 1.8;
    const cuffSway = Math.sin(ph - 0.6) * 1.4;
    const gleamRow = Math.floor(((f % 36) / 36) * 6);
    const cx = 34;

    // 1. 両袖（肩から裾へ向かって軽く揺れる）
    part(() => {
      // 左袖
      poly([
        [cx - 14, 17],
        [cx - 24 + cuffSway * 0.6, 36],
        [cx - 25 + cuffSway, 47],
        [cx - 15 + cuffSway * 0.7, 47],
        [cx - 13, 29]
      ], (x, y) => {
        const l = 0.65 - (y - 17) / 34 * 0.32 - (x - (cx - 25)) / 18 * 0.16;
        // ワックスドコットンの肘折れシワツヤ
        const fold = (y >= 32 && y <= 34) ? 0.16 : 0;
        return tone(OLIVE, l + fold);
      });
      // 左袖口折り返し
      rect(cx - 25 + Math.round(cuffSway), 44, 10, 3, C.C1);
      rect(cx - 24 + Math.round(cuffSway), 44, 8, 1, C.C3);

      // 右袖
      poly([
        [cx + 14, 17],
        [cx + 24 + cuffSway * 0.6, 36],
        [cx + 25 + cuffSway, 47],
        [cx + 15 + cuffSway * 0.7, 47],
        [cx + 13, 29]
      ], (x, y) => {
        const l = 0.48 - (y - 17) / 34 * 0.34 - (x - (cx + 14)) / 18 * 0.12;
        const fold = (y >= 32 && y <= 34) ? 0.12 : 0;
        return tone(OLIVE, l + fold);
      });
      // 右袖口折り返し
      rect(cx + 15 + Math.round(cuffSway), 44, 10, 3, C.C0);
      rect(cx + 16 + Math.round(cuffSway), 44, 8, 1, C.C2);
    }, C.K);

    // 2. 深緑オイルドコットンの胴体（裾がわずかに揺れる）
    part(() => {
      poly([
        [cx - 15, 16],
        [cx + 15, 16],
        [cx + 18 + hemSway, 57],
        [cx + 2 + hemSway * 0.6, 58],
        [cx - 2 + hemSway * 0.6, 58],
        [cx - 18 + hemSway, 57]
      ], (x, y) => {
        const t = (y - 16) / 42;
        const u = (x - cx) / 18;
        // オイルド生地特有のしっとりした照り返し
        const sheen = Math.sin(ph + t * 2.5 - u) * 0.08;
        const lum = 0.62 - t * 0.32 - u * 0.18 + sheen;
        return tone(OLIVE, lum);
      });
      // 裾の折り返しステッチ影
      seg(cx - 17 + hemSway, 55, cx + 17 + hemSway, 55, C.O0);
      // 肩の防水ラグラン切り替え線とハイライト
      seg(cx - 14, 18, cx - 10, 27, C.O5);
      seg(cx + 14, 18, cx + 10, 27, C.O3);

      // 3. 大きな四つポケット（上2つ＋下2つ）
      const pSwayHi = Math.round(hemSway * 0.25);
      const pSwayLo = Math.round(hemSway * 0.65);
      pocket(cx - 13, 27, 9, 9, pSwayHi, gleamRow === 1);
      pocket(cx + 4, 27, 9, 9, pSwayHi, gleamRow === 2);
      pocket(cx - 15, 41, 11, 11, pSwayLo, gleamRow === 3);
      pocket(cx + 4, 41, 11, 11, pSwayLo, gleamRow === 4);

      // 4. 中央の前立て（ストームフラップ）と真鍮スナップボタン列
      for (let y = 20; y <= 57; y++) {
        const t = (y - 20) / 37;
        const sx = cx + Math.round(hemSway * t * 0.65);
        rect(sx - 2, y, 5, 1, (px0, py0, i) => i === 0 ? C.O4 : (i === 4 ? C.O0 : C.O2));
      }
      const btnYs = [24, 32, 40, 48, 54];
      for (let i = 0; i < btnYs.length; i++) {
        const by = btnYs[i];
        const t = (by - 20) / 37;
        const bx = cx + Math.round(hemSway * t * 0.65);
        const lit = (i === gleamRow);
        rect(bx - 1, by - 1, 2, 2, lit ? C.B3 : C.B1);
        px(bx - 1, by - 1, lit ? C.B4 : C.B2);
      }
    }, C.K);

    // 5. 茶色の太畝コーデュロイ襟（はっきりした縦畝の質感）
    part(() => {
      // 首内側の暗い裏地
      poly([
        [cx - 8, 9],
        [cx + 8, 9],
        [cx + 7, 17],
        [cx - 7, 17]
      ], C.O0);
      // 立ち襟バック
      rect(cx - 9, 9, 19, 4, (x, y, i) => {
        return (i % 2 === 0) ? C.C2 : C.C1;
      });
      // 大きく折り返した左右の太畝襟
      poly([
        [cx - 9, 10],
        [cx - 14, 15],
        [cx - 7, 22],
        [cx - 1, 19],
        [cx - 4, 12]
      ], (x, y) => {
        const wale = (Math.floor(x) % 2 === 0) ? 0.22 : -0.18;
        return tone(CORD, 0.62 - (y - 10) / 16 * 0.2 + wale);
      });
      poly([
        [cx + 9, 10],
        [cx + 14, 15],
        [cx + 7, 22],
        [cx + 1, 19],
        [cx + 4, 12]
      ], (x, y) => {
        const wale = (Math.floor(x) % 2 === 0) ? 0.16 : -0.22;
        return tone(CORD, 0.50 - (y - 10) / 16 * 0.22 + wale);
      });
      // チンストラップの小さな留めボタン
      px(cx + 3, 18, C.B2);
    }, C.K);

    // 6. 金属スナップがきらりと光る小さな星
    const tw = (f + 8) % 48;
    if (tw < 8) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0][tw];
      if (r > 0) {
        const sx = cx, sy = 32;
        part(() => {
          px(sx, sy, C.B4);
          for (let k = 1; k <= r; k++) {
            px(sx - k, sy, C.B3); px(sx + k, sy, C.B3);
            px(sx, sy - k, C.B3); px(sx, sy + k, C.B3);
          }
        }, C.K);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waxed_canvas_field_coat_16bit;
},
function(){
const cobbler_stitching_awl_16bit = (() => {
  // 太糸を巻いた靴職人の縫い千枚通し 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 丸い木製グリップ（胡桃〜飴色の木目）
    W0: "#3e1e12", W1: "#6a361e", W2: "#9a562e", W3: "#c87c44", W4: "#e8aa6e", W5: "#fce0a6",
    // 真鍮のチャック・口金
    B0: "#4e3010", B1: "#8a5a1c", B2: "#c8902a", B3: "#f0c650", B4: "#fff2a8",
    // 鋼の針先
    S0: "#303a50", S1: "#586882", S2: "#90a4be", S3: "#ccddf0", S4: "#ffffff",
    // 太い白麻糸
    T0: "#9e98ac", T1: "#cec9d8", T2: "#edeae4", T3: "#ffffff"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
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
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const WOOD = [C.W0, C.W1, C.W2, C.W3, C.W4, C.W5];
  const BRASS = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const STEEL = [C.S0, C.S1, C.S2, C.S3, C.S4];

  function render(f) {
    // ひと突きモーション：鋭く斜め下へ突き刺す→引き抜き→太い白糸がぴんと張る
    const cyc = f % 48;
    let thrust = 0;
    if (cyc < 10) thrust = Math.sin(cyc / 10 * Math.PI * 0.5) * 4.2;
    else if (cyc < 22) thrust = 4.2 - (cyc - 10) / 12 * 4.2;
    else thrust = Math.sin((cyc - 22) / 26 * Math.PI * 2) * 0.7;

    const dx = -thrust * 0.65;
    const dy = thrust * 0.65;
    const taut = cyc >= 20 && cyc <= 42;
    const sheenT = (f % 24) / 24;

    // 1. 鋼の太め・シャープな針先（斜め左下へくっきり伸ばす）
    const nBaseX = 29 + dx, nBaseY = 34 + dy;
    const nTipX = 9 + dx, nTipY = 54 + dy;
    part(() => {
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const x = nBaseX + (nTipX - nBaseX) * t;
        const y = nBaseY + (nTipY - nBaseY) * t;
        const r = Math.max(0.7, 2.7 * (1 - t * 0.8));
        const flash = Math.abs(t - sheenT) < 0.14;
        oval(x, y, r, r, (px0, py0, u, v) => {
          if (flash) return C.S4;
          return tone(STEEL, 0.72 - u * 0.35 - v * 0.32);
        });
      }
      // はっきりした針先稜線と針穴
      seg(nBaseX - 1, nBaseY - 1, nTipX + 2, nTipY - 2, C.S4);
      px(nTipX + 5, nTipY - 5, C.K);
      px(nTipX + 6, nTipY - 6, C.S0);
    }, C.K);

    // 2. 丸い洋梨形の木製グリップ本体（すっきりと工芸品らしく絞る）
    part(() => {
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const x = 31 + dx + t * 18;
        const y = 32 + dy - t * 18;
        const rad = 4.2 + Math.sin(Math.pow(t, 0.62) * Math.PI) * 5.2;
        oval(x, y, rad, rad, (px0, py0, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const grain = Math.sin((px0 + py0) * 0.9) * 0.12;
          return tone(WOOD, 0.14 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z) + grain);
        });
      }
      // グリップ尻の真鍮キャップ
      oval(49 + dx, 14 + dy, 4.0, 4.0, (x, y, u, v) => tone(BRASS, 0.78 - u * 0.32 - v * 0.3));
      px(48 + dx, 13 + dy, C.B4);
      // 針を固定する真鍮チャック口金
      for (let i = 0; i < 6; i++) {
        const x = 28 + dx + i * 1.1;
        const y = 35 + dy - i * 1.1;
        oval(x, y, 3.4 + i * 0.32, 3.4 + i * 0.32, (px0, py0, u, v) => tone(BRASS, 0.76 - u * 0.34 - v * 0.3));
      }
    }, C.K);

    // 3. 側面にはっきり独立して見える木製糸巻きボビン（太い白糸がぎっしり）
    const sx = 49 + dx * 0.85, sy = 38 + dy * 0.85;
    part(() => {
      // 真鍮のL字サイドステー
      seg(36 + dx, 30 + dy, sx, sy - 6, C.B2, 3);
      seg(37 + dx, 29 + dy, sx, sy - 7, C.B3, 1);
      // 下の木製ボビン円盤
      oval(sx, sy + 6, 7.6, 3.4, (x, y, u, v) => tone(WOOD, 0.55 - u * 0.3 - v * 0.25));
      // 太い白麻糸のコイル層
      for (let i = -4; i <= 4; i++) {
        const yy = sy + i * 1.05;
        const stripe = Math.abs((i + Math.floor(f / 6)) % 2) === 0;
        oval(sx, yy, 6.2, 2.5, (x, y, u) => {
          const base = stripe ? 0.88 : 0.64;
          return tone([C.T0, C.T1, C.T2, C.T3], base - Math.abs(u) * 0.35);
        });
      }
      // 上の木製ボビン円盤と真鍮芯ボタン
      oval(sx, sy - 5, 7.6, 3.4, (x, y, u, v) => tone(WOOD, 0.76 - u * 0.3 - v * 0.25));
      oval(sx, sy - 5, 2.3, 1.2, C.B3);
      px(sx - 1, sy - 5, C.B4);
    }, C.K);

    // 4. ボビンから針穴を通って外へぴんと張る太い白糸
    const eyeX = nTipX + 5, eyeY = nTipY - 5;
    const endX = taut ? 56 : 51;
    const endY = taut ? 57 : 55;
    const slack = taut ? 0 : 4.2;
    part(() => {
      seg(sx - 5, sy + 1, 31 + dx, 37 + dy, C.T2, 2);
      seg(31 + dx, 37 + dy, eyeX, eyeY, C.T3, 1);
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const bx = eyeX + (endX - eyeX) * t;
        const by = eyeY + (endY - eyeY) * t + Math.sin(t * Math.PI) * slack;
        px(bx, by, taut ? C.T3 : C.T2);
        px(bx, by + 1, C.T1);
      }
      oval(endX, endY, 1.6, 1.6, C.T2);
    }, C.K);

    // 5. 針先・張った糸のきらめき（黒縁なし）
    if (cyc >= 26 && cyc <= 36) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0, 0][cyc - 26];
      if (r > 0) {
        px(nTipX + 1, nTipY - 1, C.S4);
        for (let k = 1; k <= r; k++) {
          px(nTipX + 1 - k, nTipY - 1, C.S4); px(nTipX + 1 + k, nTipY - 1, C.S4);
          px(nTipX + 1, nTipY - 1 - k, C.S4); px(nTipX + 1, nTipY - 1 + k, C.S4);
        }
      }
    }
    if (cyc >= 8 && cyc <= 14) {
      px(nTipX - 2, nTipY + 2, C.S3);
      px(nTipX - 1, nTipY + 4, C.T2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobbler_stitching_awl_16bit;
},
function(){
const chinese_yueqin_lute_16bit = (() => {
  // 満月のように丸い中国の月琴 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const WOOD = ["#8f643e", "#b58557", "#d4aa7b", "#ebd0a7", "#f7e8ca", "#fff7e8"].map(rgb);
  const RIM = ["#5c3720", "#825132", "#aa7148", "#ce9968"].map(rgb);
  const RED = ["#590d1b", "#8a182d", "#bc263d", "#e34252", "#ff757c", "#ffb5b3"].map(rgb);
  const GOLD = ["#7a4c10", "#b8791d", "#e3ab33", "#ffd966", "#fff5b8"].map(rgb);
  const DARK = ["#2c1d24", "#473036", "#69474c", "#8f6568"].map(rgb);
  const STR = rgb("#fff3d6");
  const STR_S = rgb("#d4b48a");
  const STR_G = rgb("#ffffff");
  const INK_R = rgb("#691426");
  const NOTE_C = rgb("#ff5768");
  const NOTE_H = rgb("#ffc7cc");
  const NOTE_S = rgb("#a81e36");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (temp[i]) main[i] = temp[i];
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    glint(cx, cy, STR_G);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : STR_G;
      glint(cx - k, cy, col); glint(cx + k, cy, col);
      glint(cx, cy - k, col); glint(cx, cy + k, col);
    }
  }
  function drawNote(x, y, s, type) {
    const ox = Math.round(x), oy = Math.round(y);
    if (s <= 0) return;
    part(() => {
      if (s === 1) {
        oval(ox, oy, 1.4, 1.1, NOTE_C);
        px(ox, oy, NOTE_H);
      } else if (type === 0) {
        oval(ox, oy, 2.2, 1.7, NOTE_C);
        px(ox - 1, oy - 1, NOTE_H);
        px(ox, oy - 1, NOTE_H);
        rect(ox + 1, oy - 6, 1, 6, NOTE_S);
        seg(ox + 2, oy - 6, ox + 4, oy - 4, NOTE_C);
        px(ox + 2, oy - 5, NOTE_H);
      } else {
        oval(ox, oy, 2.0, 1.5, NOTE_C);
        oval(ox + 5, oy - 1, 2.0, 1.5, NOTE_C);
        px(ox - 1, oy - 1, NOTE_H);
        px(ox + 4, oy - 2, NOTE_H);
        rect(ox + 1, oy - 6, 1, 6, NOTE_S);
        rect(ox + 6, oy - 7, 1, 6, NOTE_S);
        seg(ox + 1, oy - 6, ox + 6, oy - 7, NOTE_C);
        seg(ox + 1, oy - 5, ox + 6, oy - 6, NOTE_H);
      }
    }, INK_R);
  }

  function render(f) {
    // 軽い共鳴の揺れ
    const pulse = Math.sin(f * Math.PI / 12);
    const vib = (f % 12 === 1 || f % 12 === 2) ? 1 : 0;
    const cx = 34, cy = 41;

    // ペグ（糸巻き）4本
    const pegs = [
      { y: 12, dir: -1, len: 5 },
      { y: 16, dir: -1, len: 6 },
      { y: 12, dir: 1, len: 6 },
      { y: 16, dir: 1, len: 5 }
    ];
    for (const p of pegs) {
      part(() => {
        const x0 = cx + p.dir * 3;
        const x1 = cx + p.dir * (3 + p.len);
        const lo = Math.min(x0, x1), w = Math.abs(x1 - x0);
        rect(lo, p.y, w, 2, (x, y) => y === p.y ? RIM[3] : RIM[1]);
        oval(x1, p.y + 0.5, 1.6, 2.1, (x, y) => y < p.y ? RED[4] : y > p.y ? RED[1] : RED[3]);
        px(x1 - (p.dir < 0 ? 0 : 1), p.y - 1, RED[5]);
      });
    }

    // 棹と糸倉（ネック）
    part(() => {
      poly([[cx - 4, 9], [cx + 4, 9], [cx + 3, 25], [cx - 3, 25]], (x, y) => {
        const dx = (x - (cx - 4)) / 8;
        if (y <= 17) return rampPick(RED, 0.85 - dx * 0.55 - (y - 9) * 0.02);
        return rampPick(DARK, 0.8 - dx * 0.5);
      });
      // 頭飾り
      oval(cx, 9, 3.6, 1.5, (x, y) => x < cx ? GOLD[3] : GOLD[1]);
      px(cx - 1, 8, GOLD[4]);
      // 柱（フレット）
      for (const fy of [19, 22, 24]) {
        rect(cx - 3, fy, 6, 1, GOLD[2]);
        px(cx - 2, fy, GOLD[4]);
      }
    });

    // 満月の白木の胴（側面と厚み）
    part(() => {
      oval(cx, cy + 1, 18.2, 17.5, (x, y) => {
        const u = (x - cx) / 18.2, v = (y - (cy + 1)) / 17.5;
        return rampPick(RIM, Math.max(0.05, 0.72 - u * 0.4 - v * 0.55));
      });
    });

    // 満月の白木の表板
    part(() => {
      oval(cx, cy, 17.4, 16.6, (x, y) => {
        const u = (x - cx) / 17.4, v = (y - cy) / 16.6;
        const d = Math.sqrt(u * u + v * v);
        let l = 0.74 - 0.30 * u - 0.28 * v - d * 0.12;
        const grain = Math.sin(x * 0.7 + Math.sin(y * 0.14) * 0.5) * 0.03;
        return rampPick(WOOD, l + grain);
      });
      // 内周の繊細な縁取りと朱漆ライン
      for (let a = 0; a < 96; a++) {
        const t = a * Math.PI * 2 / 96;
        px(cx + Math.cos(t) * 15.5, cy + Math.sin(t) * 14.8, a > 40 && a < 80 ? RIM[0] : RIM[2]);
        px(cx + Math.cos(t) * 14.6, cy + Math.sin(t) * 13.9, RED[2]);
      }
      // 左上の柔らかいハイライト弧
      for (let i = 0; i < 16; i++) {
        const t = Math.PI * 0.92 + i * 0.08;
        px(cx + Math.cos(t) * 13.2, cy + Math.sin(t) * 12.6, WOOD[5]);
      }
      // 下端の小さな飾り房受け
      rect(cx - 2, cy + 15, 4, 2, GOLD[1]);
      px(cx - 1, cy + 15, GOLD[3]);
    });

    // 中央の赤い花文様（ロゼット飾り）
    part(() => {
      oval(cx, cy - 2, 8.8, 8.4, (x, y) => {
        const dx = (x - cx) / 8.8, dy = (y - (cy - 2)) / 8.4;
        return rampPick(GOLD, 0.72 - dx * 0.3 - dy * 0.3);
      });
      oval(cx, cy - 2, 7.2, 6.8, (x, y) => {
        const dx = (x - cx) / 7.2, dy = (y - (cy - 2)) / 6.8;
        return rampPick(RED, 0.78 - dx * 0.35 - dy * 0.35);
      });
      // 梅花風の8弁金朱模様
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.15;
        const bx = cx + Math.cos(a) * 4.2, by = (cy - 2) + Math.sin(a) * 4.0;
        oval(bx, by, 1.5, 1.4, k % 2 === 0 ? RED[4] : GOLD[3]);
        px(bx, by, k % 2 === 0 ? RED[5] : GOLD[4]);
      }
      // 中央の透かし円と対称飾り
      oval(cx, cy - 2, 2.4, 2.2, RED[0]);
      px(cx, cy - 2, GOLD[3]);
      px(cx - 1, cy - 3, RED[1]);
    }, INK_R);

    // 胴上部の短い指板とフレット延長
    part(() => {
      rect(cx - 3, 24, 6, 6, (x) => x < cx ? DARK[2] : DARK[1]);
      rect(cx - 3, 26, 6, 1, GOLD[2]);
      rect(cx - 3, 29, 6, 1, GOLD[2]);
      px(cx - 2, 26, GOLD[4]);
      px(cx - 2, 29, GOLD[4]);
    });

    // 駒（ブリッジ）
    part(() => {
      poly([[cx - 7, 51], [cx + 7, 51], [cx + 8, 54], [cx - 8, 54]], (x, y) => {
        if (y === 51) return RED[4];
        return x < cx ? RED[3] : RED[1];
      });
      rect(cx - 5, 52, 10, 1, GOLD[2]);
      px(cx - 4, 52, GOLD[4]);
    }, INK_R);

    // 4本の弦（1本ずつきらりと弾かれる）
    const sx = [cx - 3, cx - 1, cx + 1, cx + 3];
    const active = Math.floor(f / 12) % 4;
    const sub = f % 12;
    for (let i = 0; i < 4; i++) {
      const isHit = i === active;
      const amp = isHit ? Math.max(0, 1.4 - sub * 0.16) : 0;
      const flashY = isHit && sub < 8 ? 22 + sub * 3.5 : -99;
      for (let y = 15; y <= 50; y++) {
        const t = (y - 15) / 35;
        const env = Math.sin(t * Math.PI);
        const sway = isHit && sub < 9 ? Math.round(Math.sin(sub * 2.2) * amp * env) : 0;
        const x = sx[i] + sway;
        const col = Math.abs(y - flashY) < 3 ? STR_G : (isHit && sub < 5 ? GOLD[4] : (i % 2 === 0 ? STR : STR_S));
        px(x, y, col);
      }
    }

    // 弾かれた瞬間の小さな煌めき
    if (sub < 7) {
      const hy = 39 + (active % 2 === 0 ? -1 : 1);
      const r = [0, 2, 3, 2, 1, 1, 0][sub];
      if (r > 0) sparkle(sx[active] + (active < 2 ? -1 : 1), hy, r, RED[4]);
    }
    if (vib) {
      px(cx - 20, cy - 3, RED[5]);
      px(cx + 20, cy - 1, RED[5]);
    }

    // 舞い上がる柔らかな赤い音粒と小音符
    const particles = [
      { ox: 14, oy: 45, phase: 0, drift: -3, type: 0 },
      { ox: 52, oy: 42, phase: 12, drift: 3, type: 1 },
      { ox: 16, oy: 29, phase: 24, drift: -2, type: 1 },
      { ox: 50, oy: 29, phase: 36, drift: 3, type: 0 }
    ];
    for (const m of particles) {
      const t = (f + m.phase) % 48;
      if (t >= 34) continue;
      const p = t / 34;
      const nx = m.ox + Math.sin(p * Math.PI * 2 + m.phase) * 1.8 + m.drift * p * 0.35;
      const ny = m.oy - p * 15;
      const sz = t < 5 ? 1 : t < 24 ? 2 : 1;
      drawNote(nx, ny, sz, m.type);
    }

    // 浮遊する極小の赤い音粒ドット
    for (let i = 0; i < 6; i++) {
      const t = (f * 1 + i * 8) % 48;
      const p = t / 48;
      const side = i % 2 === 0 ? -1 : 1;
      const mx = cx + side * (17 + (i % 3) * 3 + Math.sin(p * 6.28 + i) * 2);
      const my = 48 - p * 34;
      if (my >= 10 && my <= 56 && t < 40) {
        glint(mx, my, t < 16 ? RED[4] : RED[3]);
        if (t > 6 && t < 28 && i % 2 === 0) glint(mx + 1, my, RED[5]);
      }
    }

    // さりげない共鳴の弧線
    if (pulse > 0.3) {
      glint(cx - 21, cy - 10, RED[4]);
      glint(cx - 22, cy - 8, RED[4]);
      glint(cx + 21, cy + 2, RED[4]);
      glint(cx + 22, cy + 4, RED[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_yueqin_lute_16bit;
},
function(){
const rockhopper_penguin_16bit = (() => {
  // 黄色い冠羽のイワトビペンギン 12fps 32コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const DARK = ["#1a2238", "#273554", "#3b4e75", "#5a729e", "#87a3cf"].map(rgb);
  const WHITE = ["#b8c9de", "#dce7f5", "#f2f7fc", "#ffffff"].map(rgb);
  const CREST = ["#ad6a0c", "#de9914", "#ffd22e", "#fff06e", "#fffcc2"].map(rgb);
  const BEAK = ["#8a2912", "#c4451d", "#f07229", "#ffa64d", "#ffd9a3"].map(rgb);
  const FOOT = ["#9e3f2d", "#d46342", "#f59062", "#ffc099"].map(rgb);
  const EYE_R = rgb("#d92136");
  const EYE_D = rgb("#750d1e");
  const EYE_H = rgb("#ff7880");
  const W = rgb("#ffffff");
  const DUST = rgb("#dce7f5");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function drawCrestSide(cx, cy, dir, lift) {
    part(() => {
      // 3本の元気な黄色い冠羽の房
      const s1 = [[cx, cy], [cx + dir * 5, cy - 7 - lift], [cx + dir * 11, cy - 8 - lift * 0.7], [cx + dir * 8, cy - 4 - lift * 0.3], [cx + dir * 3, cy + 1]];
      const s2 = [[cx + dir * 2, cy + 1], [cx + dir * 9, cy - 4 - lift * 0.5], [cx + dir * 14, cy - 3 - lift * 0.3], [cx + dir * 9, cy + 1], [cx + dir * 3, cy + 3]];
      const s3 = [[cx + dir * 3, cy + 2], [cx + dir * 9, cy + 1 - lift * 0.2], [cx + dir * 11, cy + 4 + lift * 0.2], [cx + dir * 6, cy + 5], [cx + dir * 2, cy + 4]];
      poly(s3, (x, y) => rampPick(CREST, 0.35 + (cy + 3 - y) * 0.08));
      poly(s2, (x, y) => rampPick(CREST, 0.55 + (cy + 1 - y) * 0.07));
      poly(s1, (x, y) => rampPick(CREST, 0.72 + (cy - 3 - y) * 0.06));
      seg(cx + dir * 3, cy - 2, cx + dir * 8, cy - 6 - lift * 0.6, CREST[4]);
      seg(cx + dir * 4, cy + 1, cx + dir * 10, cy - 2 - lift * 0.4, CREST[3]);
    });
  }

  function render(f) {
    // 32コマ：しゃがみ→勢いよくジャンプ→羽ばたき滞空→着地バウンド
    const t = f / 32;
    let jumpY = 0, sqX = 1, sqY = 1, flap = 0, footAng = 0, crestLift = 0;
    if (f < 6) {
      const k = Math.sin(f / 6 * Math.PI);
      sqX = 1 + 0.07 * k;
      sqY = 1 - 0.08 * k;
      jumpY = Math.round(1.5 * k);
      flap = -0.5 + k * 0.3;
      crestLift = -1.0 * k;
    } else if (f < 26) {
      const u = (f - 6) / 20;
      const arc = Math.sin(u * Math.PI);
      jumpY = -Math.round(6.5 * arc);
      sqX = 1 - 0.04 * Math.sin(u * Math.PI * 2) * (1 - u * 0.5);
      sqY = 1 + 0.05 * arc;
      flap = Math.sin(u * Math.PI * 4 - 0.4) * 0.95 + 0.35;
      footAng = arc * 3.5;
      crestLift = Math.sin(u * Math.PI * 2 + 0.5) * 2.0 + 0.9 * arc;
    } else {
      const k = Math.sin((f - 26) / 6 * Math.PI);
      sqX = 1 + 0.06 * k;
      sqY = 1 - 0.06 * k;
      jumpY = Math.round(1.2 * k);
      flap = -0.42 - 0.3 * k;
      crestLift = -1.2 * k;
    }

    const cx = 34;
    const baseY = 53 + jumpY;
    const bodyCY = baseY - Math.round(16 * sqY);
    const headCY = bodyCY - Math.round(13 * sqY);

    // 跳ね上がりの小さな風スジ・水しぶき粒
    if (f >= 7 && f <= 16) {
      const p = f - 7;
      post.push([18, 57 - Math.round(p * 0.4), DUST]);
      post.push([19, 57 - Math.round(p * 0.4), DUST]);
      post.push([49, 56 - Math.round(p * 0.4), DUST]);
      post.push([50, 56 - Math.round(p * 0.4), DUST]);
      if (p < 6) {
        post.push([24, 59, WHITE[1]]);
        post.push([44, 59, WHITE[1]]);
      }
    }

    // 後ろに垂れる冠羽の房（頭の左右外へ跳ねる）
    drawCrestSide(cx - 7, headCY - 4, -1, crestLift);
    drawCrestSide(cx + 7, headCY - 4, 1, crestLift);

    // 左右の足（ぴょんとぶら下がる）
    for (const side of [-1, 1]) {
      part(() => {
        const fx = cx + side * 7;
        const fy = baseY + Math.round(footAng * 0.7);
        poly([
          [fx - 4, fy - 2],
          [fx + 4, fy - 2],
          [fx + side * 5 + 3, fy + 3],
          [fx + side * 2, fy + 4],
          [fx - side * 2 - 2, fy + 3]
        ], (x, y) => rampPick(FOOT, 0.78 - (y - fy) * 0.14 - (x - fx) * side * 0.04));
        px(fx, fy - 1, FOOT[3]);
        px(fx + side * 3, fy + 1, FOOT[3]);
        // 水かきの指線
        seg(fx, fy + 1, fx + side * 1, fy + 3, FOOT[0]);
        seg(fx + side * 3, fy + 1, fx + side * 4, fy + 3, FOOT[0]);
      });
    }

    // 左右のフリッパー（ぱたぱた広がる翼）
    for (const side of [-1, 1]) {
      part(() => {
        const sx = cx + side * Math.round(11 * sqX);
        const sy = bodyCY - 5;
        const angle = -side * (0.65 - flap * 0.95);
        const dx = Math.sin(angle) * side * side;
        const ex = sx + side * Math.round(12 * Math.cos(flap * 0.7 - 0.15));
        const ey = sy - Math.round(11 * Math.sin(flap * 0.85 - 0.12));
        const mx = (sx + ex) * 0.5;
        const my = (sy + ey) * 0.5;
        const nx = -(ey - sy) * 0.25 * side;
        const ny = (ex - sx) * 0.25 * side;
        poly([
          [sx, sy - 4],
          [mx + nx, my + ny - 3],
          [ex, ey],
          [mx - nx * 0.85, my - ny * 0.85 + 5],
          [sx, sy + 7]
        ], (x, y) => {
          const d = (y - (sy - 4)) / 18;
          return rampPick(DARK, 0.72 - d * 0.45 - side * (x - mx) * 0.02);
        });
        seg(sx + side * 2, sy + 2, mx + side * 2, my + 2, WHITE[1]);
        if (dx > -99) px(ex - side * 2, ey + 1, DARK[4]);
      });
    }

    // ぽってりした胴体（紺色の背中＋真っ白なお腹）
    part(() => {
      oval(cx, bodyCY, 13.5 * sqX, 15 * sqY, (x, y) => {
        const u = (x - cx) / (13.5 * sqX), v = (y - bodyCY) / (15 * sqY);
        const l = 0.65 - u * 0.35 - v * 0.38;
        return rampPick(DARK, l);
      });
      // 白いお腹
      oval(cx + 1, bodyCY + 2, 9.6 * sqX, 11.8 * sqY, (x, y) => {
        const u = (x - (cx + 1)) / (9.6 * sqX), v = (y - (bodyCY + 2)) / (11.8 * sqY);
        const l = 0.88 - u * 0.34 - v * 0.38;
        return rampPick(WHITE, l);
      });
      // 胸元のふわりとした羽毛ハイライト
      oval(cx - 2, bodyCY - 2, 3.2, 4.2, WHITE[3]);
      // 尻尾のちょっとした跳ね
      px(cx - 13, bodyCY + 8, DARK[0]);
      px(cx + 13, bodyCY + 8, DARK[0]);
    });

    // 頭（丸く凛々しい）
    part(() => {
      oval(cx, headCY, 11.5 * sqX, 10.2 * sqY, (x, y) => {
        const u = (x - cx) / 11.5, v = (y - headCY) / 10.2;
        return rampPick(DARK, 0.72 - u * 0.3 - v * 0.42);
      });
      // 頭頂の逆立つ小羽根
      poly([[cx - 4, headCY - 9], [cx - 1, headCY - 12], [cx + 1, headCY - 9]], DARK[2]);
      poly([[cx + 1, headCY - 9], [cx + 4, headCY - 11], [cx + 5, headCY - 8]], DARK[1]);
      // 左上の柔らかい艶
      oval(cx - 4, headCY - 5, 3.5, 1.8, DARK[3]);
      px(cx - 5, headCY - 6, DARK[4]);
      // 白い顎縁
      oval(cx + 1, headCY + 6, 7.6, 3.5, (x, y) => y < headCY + 6 ? WHITE[2] : WHITE[1]);
      // 目の上の黄色い眉羽根の起点
      for (const side of [-1, 1]) {
        seg(cx + side * 3, headCY - 4, cx + side * 8, headCY - 5, CREST[2], 2);
        seg(cx + side * 4, headCY - 5, cx + side * 9, headCY - 6, CREST[4]);
      }
      // 鮮やかな赤い瞳
      for (const side of [-1, 1]) {
        const ex = cx + side * 5 + 0.5;
        const ey = headCY - 1;
        oval(ex, ey, 2.3, 2.5, K);
        oval(ex, ey, 1.6, 1.8, EYE_R);
        px(ex + (side < 0 ? 1 : -1) * 0, ey + 1, EYE_D);
        px(ex, ey, K);
        px(ex - 1, ey - 1, W);
        px(ex + 1, ey + 1, EYE_H);
      }
    });

    // 頼もしい橙色のくちばし
    part(() => {
      poly([
        [cx - 3.5, headCY + 2],
        [cx + 4.5, headCY + 2],
        [cx + 1.5, headCY + 7],
        [cx - 0.5, headCY + 7]
      ], (x, y) => {
        if (y <= headCY + 3) return x < cx ? BEAK[4] : BEAK[3];
        if (y >= headCY + 6) return BEAK[0];
        return x < cx ? BEAK[2] : BEAK[1];
      });
      seg(cx - 2, headCY + 4, cx + 3, headCY + 4, BEAK[0]);
      px(cx - 1, headCY + 2, BEAK[4]);
    });

    // 滞空時の元気なキラキラ星粒
    if (f >= 12 && f <= 20) {
      const k = Math.abs(f - 16);
      if (k < 3) {
        post.push([cx - 18, headCY - 10, CREST[3]]);
        post.push([cx + 18, headCY - 9, CREST[3]]);
        if (k < 2) {
          post.push([cx - 17, headCY - 10, W]);
          post.push([cx - 19, headCY - 10, W]);
          post.push([cx - 18, headCY - 11, W]);
          post.push([cx - 18, headCY - 9, W]);
        }
      }
    }
    // 頭頂が4px余白を超えないよう最終クランプはpx関数が担う
    if (t < 0) post.length = 0;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rockhopper_penguin_16bit;
},
function(){
const coral_limestone_arch_16bit = (() => {
  // 珊瑚石が固まった海辺の穴岩 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const ROCK = ["#694a36", "#8c664a", "#b38866", "#d4ae87", "#ebd2ad", "#f7e8cc", "#fff6e3"].map(rgb);
  const MOSS = ["#2f5e3e", "#4e8a56", "#7cb872"].map(rgb);
  const WATER = ["#0a454d", "#0e6e70", "#18a397", "#3dd4ba", "#8df5de", "#e0fff7"].map(rgb);
  const FOAM = rgb("#f2fffa");
  const CORAL = ["#a83a47", "#de6464", "#ff9e94"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function erase(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = 0;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  // 多孔質な珊瑚穴の位置（固定シード）
  const pores = [
    [22, 23, 2], [29, 19, 1], [38, 17, 2], [44, 23, 1],
    [16, 30, 2], [19, 39, 1], [14, 46, 2], [21, 50, 1],
    [49, 31, 2], [53, 39, 1], [48, 45, 2], [55, 48, 1],
    [26, 28, 1], [42, 28, 1], [12, 39, 1], [34, 15, 1]
  ];

  // 岩のシルエット定義（自然にごつごつした海辺のアーチ岩礁）
  const archOuter = [
    [7, 56], [6, 48], [9, 39], [8, 32], [13, 24], [19, 21],
    [25, 14], [35, 13], [43, 16], [47, 21], [54, 24], [58, 34],
    [60, 44], [61, 53], [58, 58], [48, 60], [34, 60], [17, 59]
  ];

  function render(f) {
    const ph = f * Math.PI / 24;

    // 珊瑚石灰岩の本体（中央の丸い波穴を完全にくり抜いて向こうの空を透かす）
    part(() => {
      poly(archOuter, (x, y) => {
        const u = (x - 34) / 28, v = (y - 35) / 26;
        // 横縞の堆積層＋多孔質感
        const strata = Math.sin(y * 0.52 + Math.sin(x * 0.17) * 0.9) * 0.09;
        const grit = (((x * 19 + y * 37) % 13) - 6) * 0.014;
        let l = 0.72 - u * 0.28 - v * 0.34 + strata + grit;
        if (y < 22 && x > 20 && x < 42) l += 0.14;
        if (y > 53) l -= 0.18;
        return rampPick(ROCK, l);
      });
      // 上面に差し込む暖かい陽だまりハイライト
      oval(28, 16, 6, 2.2, ROCK[6]);
      oval(38, 15, 4.5, 1.6, ROCK[5]);
      oval(14, 26, 3.5, 1.6, ROCK[5]);
      // 潮位付近のほのかな海苔・苔色
      for (let x = 8; x <= 60; x++) {
        const wave = Math.sin(x * 0.3) * 1.4;
        if (x < 21 || x > 47) {
          px(x, 53 + wave, MOSS[1]);
          px(x, 54 + wave, MOSS[0]);
          if (x % 3 === 0) px(x, 52 + wave, MOSS[2]);
        }
      }
      // 多孔質の小さな丸穴（珊瑚石らしさ）
      for (const p of pores) {
        if (p[2] === 2) {
          oval(p[0], p[1], 1.6, 1.4, ROCK[1]);
          px(p[0], p[1], ROCK[0]);
          px(p[0] + 1, p[1] + 1, ROCK[4]);
        } else {
          px(p[0], p[1], ROCK[0]);
          px(p[0] + 1, p[1], ROCK[1]);
          px(p[0], p[1] + 1, ROCK[4]);
        }
      }
      // 中央の丸い波穴をくり抜く（上部は透明、底に揺れるエメラルド潮水）
      for (let y = 26; y <= 49; y++) {
        for (let x = 20; x <= 48; x++) {
          const dx = (x - 34) / 12.6;
          const dy = (y - 38.5) / 10.8;
          const wob = Math.sin(Math.atan2(dy, dx) * 3 + 0.5) * 0.08;
          if (dx * dx + dy * dy < 1 + wob) {
            erase(x, y);
          }
        }
      }
    });

    // 波穴の縁の内影（上と左だけ少し厚み影を残し、中央上部は透き通らせる！）
    for (let y = 27; y <= 50; y++) {
      for (let x = 20; x <= 48; x++) {
        const dx = (x - 34) / 12.6;
        const dy = (y - 38.5) / 10.8;
        const wob = Math.sin(Math.atan2(dy, dx) * 3 + 0.5) * 0.08;
        const d = dx * dx + dy * dy;
        if (d < 1 + wob && !main[y * N + x]) {
          // 穴の内側アーチ厚み（ごく狭い上左の縁だけ影にして立体感）
          const surf = 41.2 + Math.sin(x * 0.28 + ph) * 1.4 + Math.cos(x * 0.16 - ph * 2) * 0.7;
          if (y < surf && d > 0.72 && (dy < -0.25 || dx < -0.55)) {
            main[y * N + x] = d > 0.87 ? K : ROCK[1];
          }
          // 揺れる鮮やかなエメラルド潮水
          if (y >= surf) {
            const dep = (y - surf) / 9;
            let col = rampPick(WATER, 0.94 - dep * 0.68);
            if (y - surf < 1.2) col = FOAM;
            else if (y - surf < 2.4) col = WATER[4];
            const sh = Math.sin(x * 0.55 - ph * 2 + y * 0.5);
            if (sh > 0.72 && dep > 0.18) col = WATER[4];
            if (sh > 0.88 && dep > 0.1 && dep < 0.6) col = FOAM;
            main[y * N + x] = col;
          }
        }
      }
    }

    // 穴の下縁に手前へ張り出す岩のレッジ（波を包む岸）
    part(() => {
      poly([
        [14, 52], [22, 48], [30, 50], [39, 49], [48, 50], [56, 54],
        [53, 59], [34, 60], [16, 58]
      ], (x, y) => {
        if (y < 51) return MOSS[2];
        const l = 0.64 - (y - 50) * 0.06 - (x - 34) * 0.008;
        return rampPick(ROCK, l);
      });
      px(23, 53, ROCK[0]); px(35, 55, ROCK[0]); px(46, 54, ROCK[0]);
      px(29, 51, ROCK[4]); px(41, 51, ROCK[4]);
    });

    // 岩の肩にちょこんと育つ小さなピンク珊瑚の小枝
    part(() => {
      px(48, 17, CORAL[1]); px(49, 16, CORAL[2]); px(50, 15, CORAL[2]);
      px(49, 15, CORAL[1]); px(47, 16, CORAL[1]); px(47, 14, CORAL[2]);
      px(48, 18, CORAL[0]);
      px(17, 22, CORAL[1]); px(16, 21, CORAL[2]); px(15, 20, CORAL[2]);
      px(16, 22, CORAL[0]);
    });

    // 水面のキラキラ光粒と小さな跳ね水滴
    const g1 = (f % 24) < 12;
    const gx = 29 + Math.round(Math.sin(ph) * 4);
    const gy = 41 + Math.round(Math.sin(gx * 0.28 + ph) * 1.1);
    post.push([gx, gy, FOAM]);
    if (g1) {
      post.push([gx + 1, gy, FOAM]);
      post.push([gx, gy - 1, WATER[5]]);
    }
    const bx = 40 + Math.round(Math.cos(ph) * 3);
    const by = 37 - Math.round(Math.abs(Math.sin(ph * 2)) * 2);
    if (f % 16 < 9) post.push([bx, by, WATER[5]]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_limestone_arch_16bit;
},
function(){
const electric_boot_hose_dryer_16bit = (() => {
  // 二股ノズルの長靴用温風乾燥機 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const CREAM = ["#8f7e6a", "#b8a690", "#dbd0be", "#f0e7d8", "#faf5eb", "#ffffff"].map(rgb);
  const BLUE = ["#193663", "#25528f", "#3878c4", "#5ea4e8", "#9cd0ff", "#dff1ff"].map(rgb);
  const WARM = ["#9e3512", "#d95b1e", "#f78d2a", "#ffc44a", "#fff2a3"].map(rgb);
  const DARK = ["#362d33", "#52464f", "#736570"].map(rgb);
  const INK_W = rgb("#6e240c");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function roundRect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (i - r + 0.5) ** 2 + (j - r + 0.5) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (j - r + 0.5) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (i - r + 0.5) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) px(x + i, y + j, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function drawHose(pts, f, side) {
    // 伸縮蛇腹ホースを丸の連続で描いて陰影の山谷を作る
    const sway = Math.sin(f * Math.PI / 12 + side) * 0.8;
    part(() => {
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const it = 1 - t;
        const x = it * it * pts[0][0] + 2 * it * t * (pts[1][0] + sway) + t * t * pts[2][0];
        const y = it * it * pts[0][1] + 2 * it * t * pts[1][1] + t * t * pts[2][1];
        const rib = (s % 2 === 0);
        const rad = rib ? 4.3 : 3.5;
        oval(x, y, rad, rad * 0.92, (pxX, pxY) => {
          const u = (pxX - x) / rad, v = (pxY - y) / rad;
          const base = rib ? 0.68 : 0.34;
          return rampPick(BLUE, base - u * 0.25 - v * 0.25);
        });
      }
      // 先端の二股ノズル（少し広がった吹き出し口）
      const nx = pts[2][0], ny = pts[2][1];
      oval(nx, ny, 5.4, 3.0, (x, y) => {
        if (y < ny - 0.8) return BLUE[0];
        return rampPick(BLUE, 0.72 - (x - nx) * 0.06);
      });
      oval(nx, ny - 1, 3.8, 1.5, (x) => x < nx ? WARM[2] : WARM[1]);
      px(nx, ny - 1, WARM[4]);
    });
  }

  function drawWarmWind(cx, cy, f, seed) {
    // ノズル先端からふわりと吹き出す温かな橙色の風線（炎っぽく見えない軽やかな曲線）
    for (let strand = -1; strand <= 1; strand++) {
      const off = (f + seed * 8 + (strand + 1) * 8) % 24;
      const p = off / 24;
      const len = strand === 0 ? 11 : 8;
      const yStart = cy - 4 - p * 8;
      for (let k = 0; k < len; k++) {
        const u = k / len;
        if (u > 0.85 && p > 0.78) continue;
        const wave = Math.sin(u * 3.1 - f * Math.PI / 12 + strand * 1.4) * (1.5 + u * 1.0);
        const wx = Math.round(cx + strand * (3.6 + p * 1.6) + wave);
        const wy = Math.round(yStart - k * 0.9);
        if (wy < 6 || wy > N - 5 || wx < 5 || wx > N - 6) continue;
        const col = u < 0.28 ? WARM[4] : u < 0.65 ? WARM[3] : WARM[2];
        post.push([wx, wy, col]);
        if (strand === 0 && u > 0.1 && u < 0.7) {
          post.push([wx + 1, wy, WARM[2]]);
        }
      }
    }
  }

  function render(f) {
    const hum = (f % 4 === 0 || f % 4 === 1) ? 0 : 0;
    const ledOn = Math.sin(f * Math.PI / 12) > -0.25;
    const bx = 18, by = 38 + hum, bw = 32, bh = 21;

    // 温かい風線（ホース先端からふんわり立ち昇る）
    drawWarmWind(18, 22, f, 0);
    drawWarmWind(50, 22, f, 1);

    // 二本の青い伸縮ホース
    drawHose([[25, 39], [16, 33], [18, 23]], f, 0);
    drawHose([[43, 39], [52, 33], [50, 23]], f, 2.2);

    // 本体上部の持ち手アーチ
    part(() => {
      oval(34, 38, 6.2, 4.0, (x, y) => y < 37 ? CREAM[4] : CREAM[2]);
      oval(34, 39, 3.2, 2.2, 0);
    });

    // 本体のゴム脚
    part(() => {
      roundRect(bx + 3, by + bh - 2, 6, 3, 1, DARK[0]);
      roundRect(bx + bw - 9, by + bh - 2, 6, 3, 1, DARK[0]);
    });

    // クリーム色のコンパクトな乾燥機本体
    part(() => {
      roundRect(bx, by, bw, bh, 5, (x, y) => {
        const u = (x - bx) / bw, v = (y - by) / bh;
        let l = 0.86 - u * 0.28 - v * 0.36;
        if (y <= by + 2 && x > bx + 4 && x < bx + bw - 4) l += 0.14;
        if (y >= by + bh - 3) l -= 0.18;
        return rampPick(CREAM, l);
      });
      // 上のホース取り付け口リング
      oval(25, by + 1, 5.2, 2.4, (x) => x < 25 ? BLUE[3] : BLUE[1]);
      oval(43, by + 1, 5.2, 2.4, (x) => x < 43 ? BLUE[3] : BLUE[1]);
      // 正面パネル凹み
      roundRect(bx + 3, by + 4, bw - 6, 13, 3, CREAM[2]);
      roundRect(bx + 4, by + 5, bw - 8, 11, 2, CREAM[3]);
      // 左側の吸気スリット
      for (let i = 0; i < 4; i++) {
        rect(bx + 6, by + 7 + i * 2, 9, 1, DARK[1]);
        px(bx + 6, by + 7 + i * 2, DARK[0]);
      }
      // 温風ボタン・ダイヤルタイマー
      oval(bx + 21, by + 11, 3.6, 3.6, (x, y) => y < by + 11 ? CREAM[5] : CREAM[1]);
      oval(bx + 21, by + 11, 2.1, 2.1, BLUE[2]);
      px(bx + 20, by + 10, BLUE[5]);
      // タイマー針（わずかに動く）
      const ang = -1.2 + Math.sin(f * Math.PI / 24) * 0.2;
      px(bx + 21 + Math.round(Math.cos(ang) * 2), by + 11 + Math.round(Math.sin(ang) * 2), CREAM[5]);
      // 通電の温かな橙色LED
      rect(bx + 25, by + 6, 2, 2, ledOn ? WARM[3] : WARM[0]);
      if (ledOn) px(bx + 25, by + 6, WARM[4]);
    });

    // 温かな空気のキラキラ小粒
    const s1 = f % 24;
    if (s1 < 14) {
      post.push([15 + (s1 % 3), 15 - Math.floor(s1 * 0.5), WARM[4]]);
      post.push([52 - (s1 % 3), 14 - Math.floor(s1 * 0.4), WARM[4]]);
    }
    if (INK_W < 0) post.length = 0;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_boot_hose_dryer_16bit;
},
function(){
const tin_windup_penguin_ski_16bit = (() => {
  // スキーを滑るブリキのペンギン 12fps 48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const TIN = ["#0f234d", "#183e82", "#2663b8", "#478ee0", "#8dc4ff", "#d9efff"].map(rgb);
  const WHITE = ["#b0c2d6", "#d8e6f2", "#f5f9fc", "#ffffff"].map(rgb);
  const SCARF = ["#6b1121", "#ad2132", "#e03e44", "#ff7c75", "#ffbeb5"].map(rgb);
  const SKI = ["#8f610d", "#c79014", "#f0c224", "#ffe45c", "#fff8b8"].map(rgb);
  const GOLD = ["#73450f", "#b07119", "#e0a52c", "#ffd65c", "#fff4b0"].map(rgb);
  const BEAK = ["#8f2e10", "#cf511d", "#f58833", "#ffcb85"].map(rgb);
  const SNOW = rgb("#edf6ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    if (edge) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) main[y * N + x] = temp[y * N + x];
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rampPick(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function drawSki(dx, dy, shade) {
    part(() => {
      const x0 = 13 + dx, y0 = 50 + dy;
      const pts = [
        [x0, y0 + 2],
        [x0 + 32, y0 + 2],
        [x0 + 39, y0 - 4],
        [x0 + 41, y0 - 2],
        [x0 + 33, y0 + 5],
        [x0, y0 + 5]
      ];
      poly(pts, (x, y) => {
        if (y >= y0 + 4) return SKI[0];
        if (y <= y0 + 2 - shade) return SKI[3];
        return SKI[shade ? 1 : 2];
      });
      seg(x0 + 33, y0 + 2, x0 + 39, y0 - 3, SKI[4]);
      // ビンディング金具
      rect(x0 + 16, y0, 8, 2, TIN[1]);
      px(x0 + 17, y0, TIN[4]);
    });
  }

  function render(f) {
    const ph = f * Math.PI / 12; // 1回転24コマで軽快に滑る
    const stride = Math.sin(ph);
    const bob = Math.abs(Math.cos(ph)) * 1.3;
    const keyRot = Math.cos(f * Math.PI / 8); // ねじがくるくる回る立体感

    const skiBackX = Math.round(-stride * 3.5);
    const skiFrontX = Math.round(stride * 3.5);

    // 奥の黄色いスキー板と脚
    drawSki(skiBackX + 2, -2, 1);
    part(() => {
      rect(34 + skiBackX, 46 - bob, 4, 5, BEAK[0]);
      px(35 + skiBackX, 47 - bob, BEAK[1]);
    });

    // 背中の真鍮のぜんまいねじ（くるくる回る8の字キー）
    part(() => {
      const kx = 22, ky = Math.round(36 - bob);
      seg(kx, ky, kx - 5, ky, GOLD[2], 2);
      const ry = Math.max(1.4, Math.abs(keyRot) * 5.2);
      oval(kx - 8, ky - ry * 0.72, 2.8, Math.max(1.3, ry * 0.72), (x, y) => y < ky - 2 ? GOLD[4] : GOLD[2]);
      oval(kx - 8, ky + ry * 0.72, 2.8, Math.max(1.3, ry * 0.72), (x, y) => y < ky + 1 ? GOLD[3] : GOLD[1]);
      if (ry > 2.8) {
        oval(kx - 8, ky - ry * 0.72, 1.1, Math.max(0.8, ry * 0.3), 0);
        oval(kx - 8, ky + ry * 0.72, 1.1, Math.max(0.8, ry * 0.3), 0);
      }
      px(kx - 5, ky - 1, GOLD[4]);
    });

    // 手前になびく赤いマフラーの端
    part(() => {
      const w1 = Math.sin(ph * 1.5) * 2.2;
      const w2 = Math.cos(ph * 1.5) * 2.0;
      const my = Math.round(25 - bob);
      poly([
        [30, my], [21, my + 1 + w1 * 0.4], [12, my + 3 + w1],
        [13, my + 7 + w1], [22, my + 5 + w2 * 0.3], [30, my + 4]
      ], (x, y) => {
        if ((x - my) % 6 < 2) return SCARF[3];
        return y < my + 3 + w1 * 0.4 ? SCARF[2] : SCARF[1];
      });
      // フリンジ房
      px(11, my + 3 + w1, SCARF[4]);
      px(11, my + 5 + w1, SCARF[3]);
      px(12, my + 7 + w1, SCARF[2]);
    });

    // ペンギンのブリキ胴体（光沢と継ぎ目・リベット）
    const cx = 35, cy = Math.round(36 - bob);
    part(() => {
      oval(cx, cy, 11.4, 11.6, (x, y) => {
        const u = (x - cx) / 11.4, v = (y - cy) / 11.6;
        return rampPick(TIN, 0.56 - u * 0.28 - v * 0.3);
      });
      // ブリキのつやつや白腹パネル
      oval(cx + 4, cy + 1, 6.2, 9.0, (x, y) => {
        const u = (x - (cx + 4)) / 6.2, v = (y - (cy + 1)) / 9.0;
        return rampPick(WHITE, 0.88 - u * 0.28 - v * 0.36);
      });
      // ブリキの継ぎ目線と小さなリベット
      seg(cx - 2, cy - 10, cx - 2, cy + 10, TIN[0]);
      px(cx - 4, cy - 6, TIN[4]); px(cx - 4, cy + 4, TIN[4]);
      // 強いエナメル光沢
      seg(cx - 7, cy - 5, cx - 5, cy - 8, TIN[5]);
      px(cx - 8, cy - 3, TIN[4]);
    });

    // 頭と赤いマフラー首元
    const hx = 37, hy = Math.round(20 - bob);
    part(() => {
      oval(hx, hy, 9.2, 8.4, (x, y) => {
        const u = (x - hx) / 9.2, v = (y - hy) / 8.4;
        return rampPick(TIN, 0.58 - u * 0.28 - v * 0.34);
      });
      // ホウロウ白艶ハイライト
      oval(hx - 3, hy - 4, 3.0, 1.5, TIN[5]);
      // 白い頬
      oval(hx + 3, hy + 2, 4.5, 4.0, (x, y) => y < hy + 2 ? WHITE[2] : WHITE[1]);
      // 丸いつぶらなブリキ瞳
      oval(hx + 4, hy, 2.0, 2.2, K);
      px(hx + 3, hy - 1, WHITE[3]);
      px(hx + 5, hy + 1, TIN[4]);
    });

    // 橙色のブリキくちばし
    part(() => {
      poly([[hx + 7, hy + 1], [hx + 16, hy + 4], [hx + 7, hy + 6]], (x, y) => {
        if (y <= hy + 2) return BEAK[3];
        if (y >= hy + 5) return BEAK[0];
        return BEAK[2];
      });
      seg(hx + 8, hy + 4, hx + 14, hy + 4, BEAK[0]);
    });

    // 首に巻いた赤いマフラー
    part(() => {
      oval(35, cy - 9, 10.6, 3.2, (x, y) => {
        if ((x - 24) % 5 < 2) return y < cy - 9 ? SCARF[4] : SCARF[2];
        return y < cy - 9 ? SCARF[3] : SCARF[1];
      });
    });

    // 手前のスキーストック＆青いブリキ翼
    part(() => {
      const fx = 33, fy = Math.round(31 - bob);
      const swing = Math.round(stride * 3);
      // 細い銀色ストック
      seg(fx - 2 - swing, fy + 4, 15 - swing, 50, WHITE[1]);
      px(17 - swing, 48, GOLD[2]); px(14 - swing, 49, GOLD[2]);
      // 翼パーツ（鋲止め）
      poly([
        [fx, fy - 1], [fx - 7 + swing * 0.4, fy + 8], [fx - 1, fy + 10], [fx + 4, fy + 4]
      ], (x, y) => rampPick(TIN, 0.78 - (y - fy) * 0.06));
      px(fx, fy + 1, GOLD[3]);
      px(fx - 3 + swing * 0.4, fy + 4, TIN[5]);
    });

    // 手前の脚と黄色いスキー板
    part(() => {
      rect(32 + skiFrontX, Math.round(47 - bob), 4, 6, BEAK[2]);
      px(33 + skiFrontX, Math.round(48 - bob), BEAK[3]);
    });
    drawSki(skiFrontX - 1, 2, 0);

    // 滑った後に舞う小さな雪しぶき粒
    const s = f % 12;
    if (s < 8) {
      post.push([10 - Math.floor(s * 0.4), 52 - s * 0.6, SNOW]);
      post.push([13 - Math.floor(s * 0.5), 50 - s * 0.5, WHITE[2]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    render(f);
    for (const q of post) {
      if (q[0] >= 4 && q[1] >= 4 && q[0] <= N - 5 && q[1] <= N - 5) main[q[1] * N + q[0]] = q[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_windup_penguin_ski_16bit;
}
]);
