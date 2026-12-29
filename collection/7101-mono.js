window.pixelBatch("7101-mono",[
function(){
const velvet_tassel_key_charm_mono = (() => {
  // 金房が揺れる深青のタッセル飾り　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    part(() => {
      for (let i = -ir; i <= ir; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      disc(cx, cy, 1.5, 1.5, W);
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    // 上部の結び目から房先へ向かって位相遅れでさらさら揺れる
    const sw1 = Math.sin(ph) * 4.5;
    const sw2 = Math.sin(ph - 0.65) * 11.5;
    const sw3 = Math.sin(ph - 1.25) * 18.0;
    const cx = 78;

    main.fill(0);

    // 上部の組紐吊りループ
    part(() => {
      let lx = cx - 3, ly = 44;
      for (let i = 1; i <= 26; i++) {
        const a = Math.PI + (i / 26) * Math.PI;
        const rx = cx + sw1 * 0.2 + Math.cos(a) * 10;
        const ry = 29 + Math.sin(a) * 15;
        if (i > 1) seg(lx, ly, rx, ry, (i & 1) ? K : W, 4.2);
        lx = rx; ly = ry;
      }
      seg(cx - 10 + sw1 * 0.2, 29, cx - 3 + sw1 * 0.5, 45, K, 4);
      seg(cx + 10 + sw1 * 0.2, 29, cx + 3 + sw1 * 0.5, 45, K, 4);
    }, 2);

    // 上部の丸い装飾結び目（二重紐模様）
    const kx = cx + sw1 * 0.65, ky = 50;
    part(() => {
      disc(kx, ky, 13.5, 11.5, (x, y) => {
        const u = (x - kx) / 13.5, v = (y - ky) / 11.5;
        const braid = Math.sin((u + v) * 9) > 0.3;
        return by(x, y) < 0.22 + Math.max(0, u * 0.4 + v * 0.4) + (braid ? 0.22 : -0.1) ? K : W;
      });
      // 横の金紐アクセント筋
      seg(kx - 11, ky - 1, kx + 11, ky + 1, W, 1.8);
      seg(kx - 10, ky + 3, kx + 10, ky + 5, K, 1.5);
    }, 3);

    // 房の主体：左右にさらさらと揺れる深い藍色の絹糸スカート
    const topY = 74;
    const botY = 136;
    part(() => {
      const topPts = [];
      const botPts = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16 - 0.5;
        topPts.push([cx + sw1 + u * 26, topY]);
        // 房先は優雅にふわりと扇状に揺れ、先端がやや波打つ
        const tipWave = Math.sin(u * 15 + ph) * 2.2;
        botPts.push([cx + sw3 + u * 56, botY + Math.cos(u * Math.PI) * 5 + tipWave]);
      }
      poly(topPts.concat(botPts.reverse()), (x, y) => {
        const v = (y - topY) / (botY - topY);
        const midX = cx + sw1 * (1 - v) + sw3 * v;
        const halfW = 13 + v * 15;
        const u = (x - midX) / halfW;
        // 絹糸の艶波（縦筋に沿って柔らかな白い光沢）
        const strand = Math.sin(u * 26) > 0.42;
        const sheen = Math.exp(-Math.pow(v - (0.38 + Math.sin(ph) * 0.08), 2) / 0.035) * 0.46;
        const d = 0.78 - sheen + Math.max(0, u * 0.16) + (strand ? 0.14 : -0.18);
        return by(x, y) < d ? K : W;
      });
      // 手前の繊細な絹糸すじ（動きのしなりを際立たせる）
      for (let i = -5; i <= 5; i++) {
        const u = i / 5;
        let lx = cx + sw1 + u * 11, ly = topY;
        for (let s = 1; s <= 10; s++) {
          const v = s / 10;
          const sw = sw1 * (1 - v) + sw2 * v * (1 - v) * 1.4 + sw3 * v * v;
          const sx = cx + sw + u * (11 + v * 16);
          const sy = topY + v * (botY - topY);
          seg(lx, ly, sx, sy, (i % 2 === 0 && v > 0.25 && v < 0.6) ? W : K, i === 0 ? 1.6 : 1.1);
          lx = sx; ly = sy;
        }
      }
      // 房先のほつれ小束シルエット
      for (let i = -4; i <= 4; i++) {
        const bx = cx + sw3 + i * 6.2;
        const by0 = botY + 3 + (i % 2) * 2;
        disc(bx, by0, 2.2, 4.2, K);
      }
    }, 2);

    // 房を束ねる金紐の飾り筒（細かい斜め巻き線と白い光沢）
    const bx = cx + sw1 * 0.9, by0 = 67;
    part(() => {
      poly([
        [bx - 13, by0 - 8], [bx + 13, by0 - 8],
        [bx + 15, by0 + 10], [bx - 15, by0 + 10]
      ], (x, y) => {
        const u = (x - bx) / 14;
        const stripe = (((y - by0 + 12) % 4) < 1);
        const glint = Math.abs(u + 0.35) < 0.24 ? 0.0 : 0.22;
        return by(x, y) < glint + (stripe ? 0.38 : 0) + Math.max(0, u * 0.3) ? K : W;
      });
      // 上下縁の白い玉縁
      seg(bx - 13, by0 - 8, bx + 13, by0 - 8, W, 2);
      seg(bx - 15, by0 + 10, bx + 15, by0 + 10, W, 2);
      // 結び垂れの金小房
      seg(bx + 12, by0 + 2, bx + 20 + sw2 * 0.3, by0 + 18, W, 2.4);
      disc(bx + 20 + sw2 * 0.3, by0 + 19, 3, 3, K);
    }, 2);

    // 揺れるたび光る小さな金星きらめき
    const sp1 = 0.5 + 0.5 * Math.sin(ph * 2);
    if (sp1 > 0.35) star(42 + Math.round(sw2 * 0.4), 98, 2 + sp1 * 5);
    star(114 + Math.round(sw2 * 0.3), 72, 2 + (1 - sp1) * 4.5);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velvet_tassel_key_charm_mono;
},
function(){
const railroad_warning_cross_mono = (() => {
  // 赤灯が交互に光る踏切警報柱　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawLamp(lx, ly, power, ph) {
    // ランプ背面のフード円盤
    part(() => {
      disc(lx, ly, 16, 16, (x, y) => (by(x, y) < 0.85 ? K : W));
      // 点滅の強さでレンズの網点輝きを滑らかに変化
      disc(lx, ly, 12.2, 12.2, (x, y) => {
        const u = (x - lx) / 12.2, v = (y - ly) / 12.2;
        const r = Math.hypot(u, v);
        if (power > 0.28) {
          const core = 0.12 + power * 0.72;
          const glow = r < core ? 0.0 : (r - core) * (1.2 - power * 0.55) + 0.12;
          return by(x, y) < glow ? K : W;
        }
        // 消灯時の格子ガラスレンズ
        const grid = ((x + y) % 5 === 0) || ((x - y + 100) % 5 === 0);
        return grid || by(x, y) < 0.62 - power * 0.3 ? K : W;
      });
      // 上部庇（ひさし）
      poly([[lx - 13, ly - 10], [lx + 13, ly - 10], [lx + 10, ly - 15], [lx - 10, ly - 15]], K);
      // レンズのハイライト粒
      disc(lx - 4, ly - 3, 2.8, 2.2, W);
    }, 2);

    // 点灯側の放射光線＆二重リング（滑らかに明滅）
    if (power > 0.22) {
      const r0 = 18;
      const r1 = 20 + power * 12;
      part(() => {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8 + (power > 0.6 ? Math.sin(ph) * 0.08 : 0);
          seg(lx + Math.cos(a) * r0, ly + Math.sin(a) * r0, lx + Math.cos(a) * r1, ly + Math.sin(a) * r1, W, 2.2);
        }
      }, 1);
      // 外周の光輪破線
      const hr = 18 + power * 7;
      for (let i = 0; i < 24; i += 2) {
        const a = (i * Math.PI) / 12 + ph * 0.5;
        px(lx + Math.cos(a) * hr, ly + Math.sin(a) * hr, K);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const cx = 78;

    // 交互になめらかに切り替わる左右ランプの明るさ（12fps・2回明滅/ループ）
    const wave = Math.sin(ph * 2);
    const leftP = 0.5 + 0.5 * wave;
    const rightP = 0.5 - 0.5 * wave;

    main.fill(0);

    // 淡い接地影
    for (let y = 135; y <= 143; y++) {
      for (let x = 44; x <= 112; x++) {
        const u = (x - cx) / 34, v = (y - 139) / 4;
        if (u * u + v * v <= 1 && ((x + y) % 3 === 0)) px(x, y, K);
      }
    }

    // コンクリート基礎台座
    part(() => {
      poly([[56, 139], [61, 126], [95, 126], [100, 139]], (x, y) => {
        return by(x, y) < 0.25 + (x > cx + 6 ? 0.35 : 0) + (y > 134 ? 0.16 : 0) ? K : W;
      });
      seg(59, 133, 97, 133, K, 1.4);
    }, 2);

    // 黒と黄色の斜め縞ポール（版画調のくっきりゼブラ）
    part(() => {
      poly([[cx - 6, 19], [cx + 6, 19], [cx + 6.5, 128], [cx - 6.5, 128]], (x, y) => {
        const band = ((y + (x - cx) * 1.15 + 200) % 16) < 8;
        if (band) return by(x, y) < 0.9 ? K : W;
        return x > cx + 2 ? (by(x, y) < 0.38 ? K : W) : W;
      });
      // ポール頂上キャップ
      disc(cx, 19, 8.5, 4.5, K);
    }, 2);

    // ポール中段の小さなリレー制御ボックス
    part(() => {
      poly([[cx - 12, 92], [cx + 12, 92], [cx + 12, 114], [cx - 12, 114]], (x, y) => {
        return by(x, y) < (x > cx + 5 ? 0.56 : 0.22) ? K : W;
      });
      seg(cx - 8, 96, cx - 8, 110, K, 1.4);
      disc(cx + 6, 103, 2, 2, K);
    }, 2);

    // ランプを支える横アームバー
    part(() => {
      seg(43, 73, 113, 73, K, 6);
      seg(45, 72, 111, 72, W, 1.4);
    }, 2);

    // 踏切バッテン板（X字クロスマーク）
    part(() => {
      poly([[46, 22], [54, 15], [110, 56], [102, 63]], (x, y) => {
        const edge = Math.abs((x - 78) * 0.72 - (y - 39) * 0.99) < 2;
        return edge ? W : (by(x, y) < 0.14 ? K : W);
      });
      poly([[110, 22], [102, 15], [46, 56], [54, 63]], (x, y) => {
        const edge = Math.abs((x - 78) * 0.72 + (y - 39) * 0.99) < 2;
        return edge ? W : (by(x, y) < 0.14 ? K : W);
      });
      // 中央の黒ボルト留め
      disc(cx, 39, 5, 5, K);
      disc(cx - 1, 38, 2, 2, W);
    }, 3);

    // 左右2つの丸い警報灯
    drawLamp(43, 76, leftP, ph);
    drawLamp(113, 76, rightP, ph + Math.PI);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return railroad_warning_cross_mono;
},
function(){
const newsboy_tweed_vest_mono = (() => {
  // 懐中鎖のツイードチョッキ　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // 本格的なヘリンボーン・ツイード織柄関数
  function herringbone(x, y, shade) {
    const col = Math.floor(x / 8);
    const flip = (col & 1) === 1;
    const weave = flip ? ((x + y) & 3) : (((x - y) % 4 + 4) & 3);
    const dark = weave < 2;
    if (dark) return by(x, y) < shade + 0.34 ? K : W;
    return by(x, y) < Math.max(0.06, shade - 0.14) ? K : W;
  }

  // 静的ベース（チョッキ本体とポケット・襟・ボタン）を事前焼き込み
  const bg = new Uint32Array(N * N);
  {
    const cx = 78;
    // 内側の裏地背見返し（Vネックの奥に見える濃い布）
    part(() => {
      poly([[50, 17], [106, 17], [102, 54], [78, 70], [54, 54]], (x, y) => {
        return by(x, y) < 0.72 + ((y % 4 === 0) ? 0.14 : 0) ? K : W;
      });
      // 背裏タグ
      poly([[69, 25], [87, 25], [87, 34], [69, 34]], W);
      seg(72, 29, 84, 29, K, 1.3);
    }, 2);

    // 左前身頃（ヘリンボーン織り＋左上の明かり陰影）
    part(() => {
      poly([
        [45, 19], [60, 19], [78, 68], [78, 123],
        [47, 138], [24, 124], [30, 82], [23, 60], [34, 34]
      ], (x, y) => {
        const shade = 0.2 + Math.max(0, (x - 24) / 90) * 0.2 + Math.max(0, (y - 25) / 140) * 0.14;
        return herringbone(x, y, shade);
      });
      // 左ラペル縁のくっきり折り目
      seg(58, 22, 75, 67, W, 1.8);
      seg(56, 22, 74, 67, K, 1.3);
    }, 3);

    // 右前身頃（やや深めの陰影で紳士的な立体感）
    part(() => {
      poly([
        [111, 19], [96, 19], [78, 68], [78, 123],
        [109, 138], [132, 124], [126, 82], [133, 60], [122, 34]
      ], (x, y) => {
        const shade = 0.32 + Math.max(0, (x - 75) / 95) * 0.22 + Math.max(0, (y - 25) / 140) * 0.14;
        return herringbone(x, y, shade);
      });
      // 右ラペル縁の陰影ステッチ
      seg(98, 22, 81, 67, K, 2.2);
      seg(100, 22, 82, 67, W, 1.2);
    }, 3);

    // 胸ポケット（左右）と腰フラップポケット（左右）
    part(() => {
      // 右胸の懐中時計ポケット口
      poly([[89, 80], [116, 77], [116, 83], [89, 86]], (x, y) => (y < 81 ? W : K));
      // 左右の腰ポケット
      poly([[33, 108], [62, 110], [61, 116], [32, 114]], (x, y) => (y < 111 ? W : K));
      poly([[94, 110], [123, 108], [124, 114], [95, 116]], (x, y) => (y < 111 ? W : K));
    }, 2);

    // 前立ての重ね線と5つの丸い飾りボタン
    seg(cx, 68, cx, 123, K, 2.5);
    for (let i = 0; i < 5; i++) {
      const by0 = 72 + i * 11.2;
      part(() => {
        disc(cx, by0, 3.8, 3.8, K);
        disc(cx - 0.8, by0 - 0.8, 1.8, 1.8, W);
        px(cx + 1, by0 + 1, K);
      }, 1);
    }

    // 裾の尖った合わせスリットの裏影
    bg.set(main);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const glintU = (t / FRAMES);

    main.set(bg);

    // 胸ボタンから右胸ポケットへ優雅に垂れ下がる金の懐中鎖
    const ax = 78, ay = 83;
    const bx = 104, by0 = 81;
    const sag = 15 + Math.sin(ph) * 1.6;
    const chainPts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const x = ax + (bx - ax) * u + sway * Math.sin(u * Math.PI) * 0.4;
      const y = ay + (by0 - ay) * u + Math.sin(u * Math.PI) * sag;
      chainPts.push([x, y]);
    }
    part(() => {
      for (let i = 0; i < chainPts.length; i++) {
        const [cx, cy] = chainPts[i];
        const nearGlint = Math.abs(i / 18 - glintU) < 0.14;
        if (i > 0) seg(chainPts[i - 1][0], chainPts[i - 1][1], cx, cy, nearGlint ? W : (i & 1 ? W : K), nearGlint ? 3.2 : 2.3);
        disc(cx, cy, nearGlint ? 2.4 : 1.7, nearGlint ? 2.4 : 1.7, nearGlint ? W : (i & 1 ? W : K));
      }
      // 鎖端のTバー留め金具
      seg(bx - 1, by0 - 4, bx + 1, by0 + 4, W, 2.2);
    }, 2);

    // 懐中鎖上をちらりと走る黄金星閃光
    const gi = Math.min(18, Math.max(0, Math.round(glintU * 18)));
    const [gx, gy] = chainPts[gi];
    const sr = Math.round(3 + Math.sin(glintU * Math.PI) * 4.5);
    part(() => {
      for (let i = -sr; i <= sr; i++) {
        px(gx + i, gy, W);
        px(gx, gy + i, W);
      }
      disc(gx, gy, 1.4, 1.4, W);
    }, 1);

    // 左胸ラペル上部に微細な光沢アクセント
    const sp = 0.5 + 0.5 * Math.sin(ph * 2);
    if (sp > 0.55) {
      part(() => {
        for (let i = -3; i <= 3; i++) { px(42 + i, 44, W); px(42, 44 + i, W); }
      }, 1);
    }

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return newsboy_tweed_vest_mono;
},
function(){
const origami_fox_familiar_mono = (() => {
  // 和紙で折られた紅白の式神キツネ　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    part(() => {
      for (let i = -ir; i <= ir; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      disc(cx, cy, 1.4, 1.4, W);
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const floatY = Math.round(Math.sin(ph) * 4.5);
    const tailWag = Math.sin(ph * 1.0 - 0.5) * 9.5;
    // 左右のとんがり耳がぴくぴくと時間差で動く
    const earL = Math.max(0, Math.sin(ph * 2 - 0.3)) * 5;
    const earR = Math.max(0, Math.sin(ph * 2 - 2.6)) * 5;
    const cx = 74;
    const oy = floatY;

    main.fill(0);

    // 浮遊する式神の下の薄い陰影と霊気 wisps
    for (let y = 132; y <= 140; y++) {
      for (let x = 44; x <= 106; x++) {
        const u = (x - 75) / 31, v = (y - 136) / 4;
        if (u * u + v * v <= 1 && ((x + y) % 3 === 0)) px(x, y, K);
      }
    }

    // くるり揺れる折り紙の尻尾（鋭い多角形面＋赤い隈取りの濃い先端）
    part(() => {
      const tx = 122 + tailWag * 0.7;
      const ty = 42 + oy + Math.cos(ph) * 3;
      // 尻尾のベース白面
      poly([[84, 108 + oy], [107, 106 + oy], [128 + tailWag, 74 + oy], [109, 71 + oy]], (x, y) => (by(x, y) < 0.08 ? K : W));
      // 折り目の陰影面
      poly([[84, 108 + oy], [128 + tailWag, 74 + oy], [109, 98 + oy]], (x, y) => (by(x, y) < 0.32 ? K : W));
      // 尖った先端の隈取り赤面（濃い版画ハッチング）
      poly([[109, 71 + oy], [128 + tailWag, 74 + oy], [tx, ty]], (x, y) => {
        const stripe = ((x + y) % 4 === 0);
        return by(x, y) < 0.78 || stripe ? K : W;
      });
      // シャープな折り目ライン
      seg(84, 108 + oy, 128 + tailWag, 74 + oy, K, 1.8);
      seg(109, 71 + oy, 128 + tailWag, 74 + oy, W, 1.4);
    }, 3);

    // 折り紙の胴体（胸元の三角重ね折り）
    part(() => {
      poly([[50, 123 + oy], [64, 79 + oy], [86, 79 + oy], [101, 121 + oy]], (x, y) => {
        return by(x, y) < 0.06 ? K : W;
      });
      // 胴体の右影折り面
      poly([[75, 81 + oy], [86, 79 + oy], [101, 121 + oy], [74, 123 + oy]], (x, y) => {
        return by(x, y) < 0.24 ? K : W;
      });
      // 胸元の赤い三角飾り折り返し
      poly([[63, 79 + oy], [87, 79 + oy], [75, 96 + oy]], (x, y) => (by(x, y) < 0.78 ? K : W));
      // 折り目エッジ
      seg(75, 96 + oy, 74, 123 + oy, K, 1.8);
      // 小さな前足折り角
      poly([[50, 123 + oy], [61, 123 + oy], [64, 104 + oy]], (x, y) => (by(x, y) < 0.14 ? K : W));
      poly([[89, 121 + oy], [101, 121 + oy], [88, 102 + oy]], (x, y) => (by(x, y) < 0.34 ? K : W));
    }, 3);

    // 左耳（ぴくりと揺れる鋭い三角折り＋濃い隈取り）
    part(() => {
      const tipX = 41 + earL * 0.4, tipY = 17 + oy + earL * 0.6;
      poly([[46, 56 + oy], [66, 48 + oy], [tipX, tipY]], W);
      poly([[tipX, tipY], [51, 51 + oy], [59, 44 + oy]], (x, y) => (by(x, y) < 0.76 ? K : W));
      seg(tipX, tipY, 56, 52 + oy, K, 1.6);
    }, 3);

    // 右耳（少し遅れてぴくっと動く）
    part(() => {
      const tipX = 104 - earR * 0.4, tipY = 18 + oy + earR * 0.6;
      poly([[83, 48 + oy], [102, 56 + oy], [tipX, tipY]], (x, y) => (by(x, y) < 0.16 ? K : W));
      poly([[tipX, tipY], [88, 45 + oy], [96, 52 + oy]], (x, y) => (by(x, y) < 0.8 ? K : W));
      seg(tipX, tipY, 92, 52 + oy, K, 1.6);
    }, 3);

    // 折り紙の子狐の顔（シャープな菱形和紙ファセット＋紅白の隈取り）
    part(() => {
      // 左白面
      poly([[cx, 44 + oy], [34, 62 + oy], [73, 86 + oy]], W);
      // 右淡影面
      poly([[cx, 44 + oy], [113, 62 + oy], [73, 86 + oy]], (x, y) => (by(x, y) < 0.17 ? K : W));
      // 額の中央折り筋
      seg(cx, 44 + oy, 73, 86 + oy, K, 1.6);
      // 頬の赤い隈取り模様（歌舞伎風のシャープな三角インク帯）
      poly([[43, 60 + oy], [61, 66 + oy], [55, 72 + oy]], K);
      poly([[104, 60 + oy], [86, 66 + oy], [92, 72 + oy]], K);
      // つり上がった涼しい切れ長瞳
      seg(51, 62 + oy, 63, 66 + oy, W, 1.4);
      seg(95, 62 + oy, 83, 66 + oy, W, 1.4);
      // 額の小さな菱形紋章
      poly([[73, 52 + oy], [77, 57 + oy], [73, 62 + oy], [69, 57 + oy]], K);
      // 鼻先の三角印
      poly([[69, 78 + oy], [77, 78 + oy], [73, 86 + oy]], K);
    }, 3);

    // 宙に舞う小さな和紙光粒
    const sp = 0.5 + 0.5 * Math.sin(ph * 2);
    star(26, 46 + Math.round(Math.sin(ph) * 4), 2 + sp * 4.5);
    star(128, 34 + Math.round(Math.cos(ph) * 4), 2 + (1 - sp) * 4);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_fox_familiar_mono;
},
function(){
const wooden_ratchet_noisemaker_mono = (() => {
  // 回すと鳴る木製ラチェット打楽器　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const ax = 78, ay = 68;
    const ca = Math.cos(ph), sa = Math.sin(ph);
    const rot = (lx, ly) => [ax + lx * ca - ly * sa, ay + lx * sa + ly * ca];

    main.fill(0);

    // 回転モーションを示す薄い円弧破線（余白内・上品な軌跡）
    for (let i = 0; i < 36; i++) {
      const a = ph + i * 0.17;
      if ((i % 3) < 2) px(ax + Math.cos(a) * 58, ay + Math.sin(a) * 58, K);
    }

    // 縦の木製持ち手ハンドル（下側にしっかり固定）
    part(() => {
      poly([[ax - 7, 74], [ax + 7, 74], [ax + 9, 134], [ax - 9, 134]], (x, y) => {
        const u = (x - ax) / 8;
        const grain = Math.sin(x * 0.7 + Math.sin(y * 0.12) * 1.4) > 0.52;
        return by(x, y) < 0.28 + Math.max(0, u * 0.45) + (grain ? 0.24 : 0) ? K : W;
      });
      // ハンドルの段差飾り輪
      seg(ax - 8, 92, ax + 8, 92, K, 2.2);
      seg(ax - 9, 128, ax + 9, 128, K, 2.2);
      disc(ax, 135, 11, 5.5, (x, y) => (by(x, y) < 0.55 ? K : W));
    }, 3);

    // 回転する薄い木板フレーム本体（コの字形枠＋しなる打鳴らし舌板）
    const flick = Math.abs(Math.sin(ph * 6)) * 5.2;
    part(() => {
      // 上下側枠板
      const p = [rot(-20, -24), rot(50, -20), rot(50, 20), rot(-20, 24)];
      poly(p, (x, y) => {
        // 木目ハッチング（回転ローカル軸方向へ）
        const dx = x - ax, dy = y - ay;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const grain = Math.sin(v * 0.65 + Math.sin(u * 0.14) * 1.2) > 0.55;
        return by(x, y) < 0.2 + (v > 8 ? 0.22 : 0) + (grain ? 0.24 : 0) ? K : W;
      });
      // 枠の内側をくり抜いた風の濃い内窓陰影
      poly([rot(-14, -14), rot(25, -13), rot(25, 13), rot(-14, 14)], (x, y) => {
        return by(x, y) < 0.68 ? K : W;
      });
      // 歯車に当たってカチカチ弾む薄い木製舌板（リード）
      const tonguePts = [
        rot(44, -4), rot(44, 4),
        rot(16, 4 + flick * 0.55), rot(16, -2 + flick * 0.55)
      ];
      poly(tonguePts, (x, y) => (by(x, y) < 0.08 ? K : W));
      // 端の留め鋲2点
      const r1 = rot(44, -11), r2 = rot(44, 11);
      disc(r1[0], r1[1], 2.3, 2.3, W);
      disc(r2[0], r2[1], 2.3, 2.3, W);
    }, 3);

    // 中心の鋭い木製ラチェット歯車（軸に固定）
    part(() => {
      const teeth = 10;
      const gPts = [];
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i * Math.PI) / teeth;
        const r = i % 2 === 0 ? 18 : 11.5;
        gPts.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r]);
      }
      poly(gPts, (x, y) => {
        const u = (x - ax) / 18;
        return by(x, y) < 0.52 + u * 0.2 ? K : W;
      });
      disc(ax, ay, 6.2, 6.2, W);
      disc(ax, ay, 3.0, 3.0, K);
    }, 2);

    // カチカチと小気味よい光線スパーク（歯を弾くたびに外へ跳ねる）
    const clack = Math.abs(Math.sin(ph * 6));
    if (clack > 0.62) {
      const hitPt = rot(52, 0);
      part(() => {
        for (let k = -1; k <= 1; k++) {
          const ang = ph + k * 0.5;
          const r0 = 5, r1 = 13 + clack * 4;
          seg(
            hitPt[0] + Math.cos(ang) * r0, hitPt[1] + Math.sin(ang) * r0,
            hitPt[0] + Math.cos(ang) * r1, hitPt[1] + Math.sin(ang) * r1,
            W, 2.4
          );
        }
      }, 1);
    }

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_ratchet_noisemaker_mono;
},
function(){
const japanese_serow_fluff_mono = (() => {
  // ふわふわ毛並みのニホンカモシカ　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const cx = 78;
    const breath = Math.sin(ph) * 1.8;
    const breeze = Math.sin(ph - 0.6) * 4.5;
    // 左右の長い耳が時間差でぴくっと動く
    const earL = Math.max(0, Math.sin(ph * 2 - 0.2)) * 6.5;
    const earR = Math.max(0, Math.sin(ph * 2 - 2.9)) * 6.0;

    main.fill(0);

    // ふわふわの肩・胸元モフ毛の襟巻き（灰白色の長い毛並み）
    part(() => {
      disc(cx, 114 + breath * 0.5, 48, 28, (x, y) => {
        const u = (x - cx) / 48, v = (y - 114) / 28;
        const hair = Math.sin(x * 0.65 + y * 0.15) > 0.42;
        const shade = 0.08 + Math.max(0, u * 0.28 + v * 0.34) + (hair ? 0.16 : 0);
        return by(x, y) < shade ? K : W;
      });
      // ふさふさ毛束の先っぽシルエット（左右と胸下）
      for (let i = -5; i <= 5; i++) {
        const bx = cx + i * 8.2 + breeze * 0.3;
        const by0 = 128 + (Math.abs(i) < 2 ? 9 : 4 - Math.abs(i) * 1.2);
        poly([[bx - 5.5, 118], [bx + 5.5, 118], [bx + breeze * 0.5, by0 + 9]], W);
        seg(bx, 114, bx + breeze * 0.4, by0 + 4, K, 1.3);
      }
      // 胸元の繊細な毛流れペン画線
      for (let i = -6; i <= 6; i++) {
        seg(cx + i * 6.2, 97, cx + i * 7.2 + breeze * 0.25, 118 + (i & 1) * 6, K, 1.2);
      }
    }, 3);

    // 左右に広がる長いカモシカ耳
    part(() => {
      const ly = 56 - earL * 0.5;
      poly([[56, 56], [23, 39 - earL], [19, 53 - earL * 0.7], [46, 67]], (x, y) => {
        return y > 51 - earL * 0.5 ? (by(x, y) < 0.28 ? K : W) : W;
      });
      seg(50, 58, 25, 46 - earL * 0.85, K, 2.2);
    }, 3);
    part(() => {
      poly([[100, 56], [133, 39 - earR], [137, 53 - earR * 0.7], [110, 67]], (x, y) => {
        return y > 51 - earR * 0.5 ? (by(x, y) < 0.34 ? K : W) : W;
      });
      seg(106, 58, 131, 46 - earR * 0.85, K, 2.2);
    }, 3);

    // 小さな黒い二本角（特徴的な横節リング付き）
    part(() => {
      poly([[66, 44], [58, 17], [65, 15], [75, 42]], (x, y) => {
        const ring = (y % 5 === 0);
        return ring ? W : K;
      });
      poly([[90, 44], [98, 17], [91, 15], [81, 42]], (x, y) => {
        const ring = (y % 5 === 0);
        return ring ? W : K;
      });
    }, 2);

    // 丸みを帯びた灰白色の顔とふわふわの頬毛
    part(() => {
      disc(cx, 69 + breath * 0.4, 34, 29, (x, y) => {
        const u = (x - cx) / 34, v = (y - 69) / 29;
        // 顔中央を明るく残し、額と頬縁に柔らかな灰白毛の網点
        const d = Math.hypot(u, v);
        const fluff = Math.sin(Math.atan2(v, u) * 16) * 0.08;
        const shade = (d > 0.65 + fluff ? 0.25 : 0.06) + Math.max(0, u * 0.2);
        return by(x, y) < shade ? K : W;
      });
      // 左右に揺れる頬毛の房
      for (const s of [-1, 1]) {
        poly([
          [cx + s * 28, 69], [cx + s * 42 + breeze * 0.35, 81],
          [cx + s * 29 + breeze * 0.2, 91]
        ], (x, y) => (by(x, y) < 0.14 ? K : W));
        seg(cx + s * 25, 74, cx + s * 37 + breeze * 0.3, 81, K, 1.2);
      }
    }, 3);

    // 風に揺れるふさふさの顎毛（ニホンカモシカのチャームポイント！）
    part(() => {
      for (let i = -3; i <= 3; i++) {
        const bx = cx + i * 5.2;
        poly([
          [bx - 4.2, 92], [bx + 4.2, 92],
          [bx + breeze + i * 1.1, 114 - Math.abs(i) * 2.2]
        ], (x, y) => (by(x, y) < (i % 2 === 0 ? 0.05 : 0.22) ? K : W));
      }
    }, 2);

    // 額のちょんとした白い旋毛と毛並みタッチ
    seg(cx - 5, 45, cx - 2, 55, K, 1.2);
    seg(cx + 5, 45, cx + 2, 55, K, 1.2);
    seg(cx, 44, cx, 57, K, 1.4);

    // つぶらで穏やかな黒い丸瞳（白いハイライト粒）
    for (const ex of [64, 92]) {
      part(() => {
        disc(ex, 67 + breath * 0.4, 5.2, 5.5, K);
        disc(ex - 1.6, 65.4 + breath * 0.4, 1.9, 1.9, W);
        px(ex + 1.5, 68.5 + breath * 0.4, W);
        // 穏やかなまぶたの細眉線
        seg(ex - 6, 60, ex + 6, 60, K, 1.2);
      }, 1);
    }

    // 可愛らしい黒い鼻先と口元
    part(() => {
      disc(cx, 83 + breath * 0.4, 9.2, 6.2, K);
      disc(cx - 2.6, 81 + breath * 0.4, 2.2, 1.2, W);
      seg(cx, 89 + breath * 0.4, cx, 94 + breath * 0.4, K, 1.6);
      seg(cx - 6, 94 + breath * 0.4, cx + 6, 94 + breath * 0.4, K, 1.4);
    }, 1);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_serow_fluff_mono;
},
function(){
const bookmark_folder_tree_ui_mono = (() => {
  // 階層しおりを整理する枝分かれUI　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let py = Math.floor(y); py <= Math.ceil(y + h); py++) {
      for (let px0 = Math.floor(x); px0 <= Math.ceil(x + w); px0++) {
        const cx = Math.max(x + r, Math.min(x + w - r, px0));
        const cy = Math.max(y + r, Math.min(y + h - r, py));
        if (Math.hypot(px0 - cx, py - cy) <= r) px(px0, py, c);
      }
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function drawStar(cx, cy, r, lit) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = (i & 1) === 0 ? r : r * 0.44;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    part(() => {
      poly(pts, (x, y) => {
        if (lit) return W;
        return by(x, y) < 0.34 ? K : W;
      });
      if (lit) disc(cx, cy, r * 0.25, r * 0.25, W);
    }, 2);
    if (lit) {
      part(() => {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          seg(cx + Math.cos(a) * (r + 3), cy + Math.sin(a) * (r + 3), cx + Math.cos(a) * (r + 7.5), cy + Math.sin(a) * (r + 7.5), W, 1.8);
        }
      }, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const u = t / FRAMES;

    // 2つの星が順番にぽんと明るく点灯するアニメーション
    const pop1 = u >= 0.08 && u <= 0.48 ? Math.sin(((u - 0.08) / 0.4) * Math.PI) : 0;
    const pop2 = u >= 0.5 && u <= 0.9 ? Math.sin(((u - 0.5) / 0.4) * Math.PI) : 0;

    main.fill(0);

    // 枝分かれツリー配線パイプ（左上フォルダから2つのしおりカードへ）
    part(() => {
      // 主幹（縦）
      seg(43, 66, 43, 114, W, 6.2);
      // 上枝（横）
      seg(43, 79, 77, 79, W, 6.2);
      // 下枝（横）
      seg(43, 114, 77, 114, W, 6.2);
      // 配線内部を走る整理信号ドット
      const flowY = 66 + (u * 2 % 1) * 48;
      disc(43, flowY, 2.2, 2.2, K);
      const flowX = 43 + (u * 2 % 1) * 32;
      if (u < 0.5) disc(flowX, 79, 2.4, 2.4, K);
      else disc(flowX, 114, 2.4, 2.4, K);
      // 分岐点の丸ジョイント
      disc(43, 79, 4.5, 4.5, K);
      disc(43, 114, 4.5, 4.5, K);
    }, 2);

    // 親の青いフォルダ記号（左上にどっしり配置・版画の濃淡フラップ）
    part(() => {
      // 奥タブ
      rrect(16, 20, 29, 20, 4, (x, y) => (by(x, y) < 0.72 ? K : W));
      // フォルダ背面プレート
      rrect(16, 29, 64, 38, 6, (x, y) => (by(x, y) < 0.78 ? K : W));
      // 前面フタ（白抜きの斜めハイライト帯付き）
      poly([[16, 37], [80, 37], [76, 67], [20, 67]], (x, y) => {
        const gloss = Math.abs(x - 36 + (y - 37) * 0.45) < 6;
        if (gloss) return W;
        return by(x, y) < 0.56 + (y - 37) * 0.008 ? K : W;
      });
      // 上縁の白筋ハイライト
      seg(19, 39, 77, 39, W, 1.8);
      // フォルダの中の見出し横ライン2本
      seg(26, 48, 52, 48, W, 2);
      seg(26, 56, 44, 56, W, 2);
    }, 3);

    // 右側の2段のしおりカードリボン（階層整理UI）
    const rows = [
      { y: 79, pop: pop1 },
      { y: 114, pop: pop2 }
    ];
    for (const row of rows) {
      const cy = row.y;
      const lit = row.pop > 0.3;
      part(() => {
        // 横長しおりカード枠（右端にしおりリボンVノッチ付き）
        poly([[74, cy - 15], [136, cy - 15], [136, cy + 15], [74, cy + 15]], (x, y) => {
          return by(x, y) < (lit ? 0.06 : 0.14) ? K : W;
        });
        // 右端の小さな見出しバー2本
        seg(84, cy - 4, 102, cy - 4, K, 2.2);
        seg(84, cy + 4, 97, cy + 4, K, 1.8);
      }, 2);
      // カード右側の黄色い小さな星しおり（順番にぽんと明るく点灯！）
      const sr = 9.5 + row.pop * 3.8;
      drawStar(120, cy, sr, lit);
    }

    // 整理完了のさりげないチェック閃光（両方が光ったあと上部でちらり）
    const sp = 0.5 + 0.5 * Math.sin(ph * 2);
    if (sp > 0.55) {
      part(() => {
        for (let i = -4; i <= 4; i++) { px(94 + i, 33, W); px(94, 33 + i, W); }
      }, 1);
    }

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bookmark_folder_tree_ui_mono;
},
function(){
const bamboo_root_bank_step_mono = (() => {
  // 竹の根が組む段差の土手足場　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(cx, cy, r, c) {
    const r2 = (r + 0.35) * (r + 0.35);
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(6, Math.floor(lo)); hi = Math.min(N - 7, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(6, Math.round(xs[i])), x1 = Math.min(N - 7, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(Math.round(x), Math.round(y), c);
      else dot(x, y, w * 0.5, c);
    }
  }
  function part(fn, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    const t2 = t * t;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= N) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t2) continue;
            const xx = x + dx;
            if (xx >= 0 && xx < N && temp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  // 曲線状の太さ変化あり竹根を描く（節付き）
  function drawRoot(pts, r0, r1, nodeAt) {
    part(() => {
      const segs = 32;
      const samples = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const m = 1 - u;
        let x, y;
        if (pts.length === 3) {
          x = m * m * pts[0][0] + 2 * m * u * pts[1][0] + u * u * pts[2][0];
          y = m * m * pts[0][1] + 2 * m * u * pts[1][1] + u * u * pts[2][1];
        } else {
          x = m * m * m * pts[0][0] + 3 * m * m * u * pts[1][0] + 3 * m * u * u * pts[2][0] + u * u * u * pts[3][0];
          y = m * m * m * pts[0][1] + 3 * m * m * u * pts[1][1] + 3 * m * u * u * pts[2][1] + u * u * u * pts[3][1];
        }
        const r = r0 + (r1 - r0) * u;
        samples.push([x, y, r, u]);
      }
      for (let i = 0; i < samples.length; i++) {
        const [sx, sy, sr] = samples[i];
        const nx = i < samples.length - 1 ? samples[i + 1][0] - sx : sx - samples[i - 1][0];
        const ny = i < samples.length - 1 ? samples[i + 1][1] - sy : sy - samples[i - 1][1];
        const len = Math.hypot(nx, ny) || 1;
        const pxn = -ny / len, pyn = nx / len;
        dot(sx, sy, sr, (x, y) => {
          const side = (x - sx) * pxn + (y - sy) * pyn;
          const d = side / Math.max(1, sr);
          // 上側を白抜きハイライト、下側を繊細な網点で立体化
          if (d < -0.3) return W;
          if (d < 0.25) return bayer(x, y) < 0.14 ? K : W;
          if (d < 0.7) return bayer(x, y) < 0.44 ? K : W;
          return bayer(x, y) < 0.72 ? K : W;
        });
      }
      // 竹の節ライン
      for (const u of nodeAt) {
        const idx = Math.min(samples.length - 1, Math.round(u * segs));
        const [sx, sy, sr] = samples[idx];
        const a = samples[Math.max(0, idx - 1)], b = samples[Math.min(samples.length - 1, idx + 1)];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const pxn = -(b[1] - a[1]) / len, pyn = (b[0] - a[0]) / len;
        line(sx - pxn * sr, sy - pyn * sr, sx + pxn * sr, sy + pyn * sr, K, 1.8);
        line(sx - pxn * (sr - 0.5) + (b[0] - a[0]) / len * 1.6,
             sy - pyn * (sr - 0.5) + (b[1] - a[1]) / len * 1.6,
             sx + pxn * (sr - 0.5) + (b[0] - a[0]) / len * 1.6,
             sy + pyn * (sr - 0.5) + (b[1] - a[1]) / len * 1.6, W, 1);
      }
    }, 2);
  }
  function drawLeaf(cx, cy, ang, len, wid, shade) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const w = Math.sin(Math.pow(u, 0.7) * Math.PI) * wid;
      pts.push([cx + ca * len * u + nx * w, cy + sa * len * u + ny * w]);
    }
    for (let i = 7; i >= 1; i--) {
      const u = i / 8;
      const w = Math.sin(Math.pow(u, 0.7) * Math.PI) * wid;
      pts.push([cx + ca * len * u - nx * w, cy + sa * len * u - ny * w]);
    }
    part(() => {
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const side = dx * nx + dy * ny;
        const u = (dx * ca + dy * sa) / len;
        if (side > 0.3) return bayer(x, y) < shade + u * 0.14 ? K : W;
        return bayer(x, y) < Math.max(0, shade - 0.25 + u * 0.08) ? K : W;
      });
      line(cx, cy, cx + ca * len * 0.9, cy + sa * len * 0.9, K, 1);
    }, 2);
  }

  // 静的な土手足場＋竹根＋落ち葉を事前焼き込み
  const baseBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // 下段の土手本体
    const lowerSoil = [
      [16, 100], [56, 86], [134, 86], [140, 106], [134, 126],
      [96, 136], [34, 134], [14, 118]
    ];
    // 上段の土手本体
    const upperSoil = [
      [38, 66], [76, 56], [130, 60], [136, 84], [116, 98], [46, 98], [32, 84]
    ];
    // 接地側の影の厚み
    part(() => {
      poly([[18, 120], [36, 136], [96, 139], [136, 128], [132, 121], [22, 116]],
        (x, y) => (bayer(x, y) < 0.88 ? K : W));
    }, 1);

    // 下段の側面（赤茶の土：濃い斜線クロスハッチ＋石粒）
    part(() => {
      poly(lowerSoil, (x, y) => {
        if (y < 99) return W;
        const h1 = ((x + y) % 5 === 0) ? 1 : 0;
        const h2 = ((x - y * 2 + 300) % 7 === 0) ? 1 : 0;
        const g = hash(x >> 1, y >> 1);
        let d = 0.56 + (y - 99) * 0.008;
        if (h1) d += 0.24;
        if (h2 && y > 112) d += 0.16;
        if (g > 0.86) return W;
        if (g < 0.14) return K;
        return bayer(x, y) < d ? K : W;
      });
      // 下段の上面踏み面（明るい白ベース＋土の粒と薄い網点）
      poly([[18, 100], [56, 86], [132, 86], [136, 96], [118, 106], [42, 108], [18, 102]],
        (x, y) => {
          const g = hash(x >> 1, y >> 1);
          let d = 0.16 + (x > 95 ? 0.1 : 0);
          if (y < 91) d += 0.12;
          if (g > 0.91) return K;
          return bayer(x, y) < d ? K : W;
        });
      // 縁の段差ライン
      line(18, 102, 42, 108, K, 2);
      line(42, 108, 118, 106, K, 2);
      line(118, 106, 136, 96, K, 2);
    }, 3);

    // 上段の土手
    part(() => {
      poly(upperSoil, (x, y) => {
        if (y < 72) return W;
        const h1 = ((x + y) % 5 === 0) ? 1 : 0;
        const h2 = ((x - y + 300) % 8 === 0) ? 1 : 0;
        const g = hash(x >> 1, y >> 1);
        let d = 0.52 + (y - 72) * 0.011;
        if (h1) d += 0.25;
        if (h2) d += 0.14;
        if (g > 0.88) return W;
        if (g < 0.14) return K;
        return bayer(x, y) < d ? K : W;
      });
      // 上段の踏み面（さらに明るくして段差の前後関係をくっきり）
      poly([[40, 66], [76, 56], [128, 60], [132, 70], [108, 78], [46, 76]],
        (x, y) => {
          const g = hash(x >> 1, y >> 1);
          let d = 0.1 + (y > 72 ? 0.14 : 0);
          if (g > 0.92) return K;
          return bayer(x, y) < d ? K : W;
        });
      line(40, 66, 46, 76, K, 2);
      line(46, 76, 108, 78, K, 2);
      line(108, 78, 132, 70, K, 2);
    }, 3);

    // 埋め込み小石
    for (const [sx, sy, sr] of [[68, 118, 4.2], [116, 116, 3.6], [84, 88, 3.4], [54, 122, 2.8]]) {
      part(() => {
        dot(sx, sy, sr, (x, y) => {
          const u = (x - sx) / sr, v = (y - sy) / sr;
          return (u + v < -0.2) ? W : (bayer(x, y) < 0.55 ? K : W);
        });
      }, 2);
    }

    // 土手を抱き込む青い竹根の網目（太・中・細＋節）
    drawRoot([[36, 72], [28, 98], [46, 116], [42, 133]], 5.5, 3.2, [0.28, 0.62]);
    drawRoot([[46, 74], [62, 82], [90, 74], [126, 78]], 5.8, 4.2, [0.25, 0.55, 0.8]);
    drawRoot([[92, 76], [82, 98], [100, 114], [94, 132]], 5.0, 2.8, [0.3, 0.66]);
    drawRoot([[124, 72], [134, 92], [122, 112], [128, 126]], 4.8, 3.0, [0.34, 0.72]);
    drawRoot([[22, 102], [58, 110], [88, 104], [132, 108]], 5.2, 4.0, [0.22, 0.52, 0.78]);
    drawRoot([[64, 106], [60, 120], [72, 132]], 3.6, 2.2, [0.48]);
    drawRoot([[106, 107], [116, 118], [110, 130]], 3.4, 2.1, [0.52]);

    // 足場の落ち葉数枚（上段と下段の端）
    drawLeaf(100, 66, -0.35, 16, 4.6, 0.36);
    drawLeaf(112, 68, 0.55, 13, 4.0, 0.52);
    drawLeaf(52, 98, -0.18, 15, 4.2, 0.44);
    drawLeaf(120, 101, 2.55, 12, 3.8, 0.32);

    // 左端の小さな竹の切り株／芽の根元
    part(() => {
      poly([[22, 99], [30, 99], [33, 82], [25, 81]], (x, y) => {
        const u = (x - 24) / 8;
        if (u < 0.35) return W;
        return bayer(x, y) < 0.35 + (u - 0.35) * 0.6 ? K : W;
      });
      line(24, 90, 32, 90, K, 2);
      line(25, 82, 33, 82, K, 2);
    }, 2);

    baseBuf.set(main);
  }

  // 風に揺れる笹の茎と葉（上段縁と左の株）
  function drawBambooSprig(bx, by, height, bend, phase, scale) {
    const tipX = bx + bend * height;
    const tipY = by - height;
    const midX = bx + bend * height * 0.38;
    const midY = by - height * 0.54;
    part(() => {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, m = 1 - u;
        const x = m * m * bx + 2 * m * u * midX + u * u * tipX;
        const y = m * m * by + 2 * m * u * midY + u * u * tipY;
        dot(x, y, 1.5 - u * 0.5, W);
      }
    }, 1);
    const sway1 = Math.sin(phase) * 0.16;
    const sway2 = Math.sin(phase - 0.7) * 0.2;
    drawLeaf(tipX, tipY, -2.25 + sway1, 20 * scale, 4.8 * scale, 0.22);
    drawLeaf(tipX, tipY, -0.78 + sway2, 23 * scale, 5.2 * scale, 0.34);
    drawLeaf(midX, midY, -0.3 + sway1 * 0.8, 17 * scale, 4.2 * scale, 0.42);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    main.set(baseBuf);

    // 上段の縁から伸びる2組の笹
    drawBambooSprig(52, 62, 22, -0.18 + Math.sin(ph) * 0.12, ph, 1.0);
    drawBambooSprig(82, 58, 18, 0.16 + Math.sin(ph + 1.1) * 0.14, ph + 0.8, 0.9);
    // 左下の切り株から伸びる若い笹
    drawBambooSprig(29, 82, 16, -0.14 + Math.sin(ph + 2.0) * 0.1, ph + 1.5, 0.78);

    // さらさら揺れる風の細線
    const gust = (t % 36) / 36;
    for (let k = 0; k < 2; k++) {
      const u = (gust + k * 0.5) % 1;
      const sx = 24 + u * 102;
      const sy = 26 + k * 14 + Math.sin(u * Math.PI * 2) * 3;
      const len = Math.sin(u * Math.PI) * 14;
      if (len > 3) {
        part(() => line(sx, sy, sx + len, sy - 2, W, 1.5), 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_root_bank_step_mono;
},
function(){
const shell_game_three_cups_mono = (() => {
  // くるくる入れ替わる三連カップ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const sx = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(6, Math.floor(lo)); hi = Math.min(N - 7, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    const t2 = t * t;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= N) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t2) continue;
            const xx = x + dx;
            if (xx >= 0 && xx < N && temp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  function star(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      if (r >= 4) { px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W); px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W); }
    }, 1);
  }
  function drawBall(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.45 * u - 0.58 * v + 0.68 * z;
        // 黄金の玉：ツヤのあるハイライト白抜き＋右下の繊細な網点
        if (lit > 0.78) return W;
        return bayer(x, y) < 0.78 - lit * 0.85 ? K : W;
      });
    }, 2);
  }
  function drawCup(cx, baseY, sc, cupId) {
    const h = 44 * sc, rBot = 20 * sc, rTop = 12.5 * sc;
    const topY = baseY - h;
    // 接地影（網点楕円）
    const shY = baseY + 2;
    oval(cx, shY, rBot * 1.06, 5.5 * sc, (x, y) => {
      const u = (x - cx) / (rBot * 1.06), v = (y - shY) / (5.5 * sc);
      return (u * u + v * v < 0.92 && bayer(x, y) < 0.55) ? K : 0;
    });
    part(() => {
      // 底縁のリム
      oval(cx, baseY, rBot, 6.2 * sc, (x, y) => {
        const u = (x - cx) / rBot;
        if (u < -0.25 && u > -0.68) return W;
        return bayer(x, y) < 0.72 ? K : W;
      });
      // カップ胴体（赤い漆器調の濃い網点＋斜め光沢帯）
      const body = [];
      body.push([cx - rBot + 1, baseY]);
      body.push([cx - rTop, topY]);
      body.push([cx + rTop, topY]);
      body.push([cx + rBot - 1, baseY]);
      poly(body, (x, y) => {
        const v = clamp((y - topY) / h, 0, 1);
        const rw = rTop + (rBot - rTop) * v;
        const u = (x - cx) / rw;
        // 左寄りに鋭い白ハイライト帯
        if (u > -0.58 && u < -0.3) return W;
        if (u > -0.3 && u < -0.18 && bayer(x, y) < 0.25) return K;
        // 識別しやすい装飾バンド（カップごとに微差）
        const bandV = cupId === 0 ? 0.62 : cupId === 1 ? 0.52 : 0.62;
        if (Math.abs(v - bandV) < 0.055) return W;
        if (Math.abs(v - (bandV + 0.08)) < 0.025) return K;
        // 右側へ濃くなる斜線ハッチ＋網点
        let d = 0.42 + (u + 0.3) * 0.46;
        if (u > 0.2 && ((x - y) % 4 === 0)) d += 0.22;
        return bayer(x, y) < d ? K : W;
      });
      // 上端のリムと凹み（底を上に向けたカップ）
      oval(cx, topY, rTop, 4.2 * sc, (x, y) => {
        const u = (x - cx) / rTop;
        return u < 0 ? W : (bayer(x, y) < 0.38 ? K : W);
      });
      oval(cx, topY, rTop * 0.68, 2.3 * sc, (x, y) => bayer(x, y) < 0.58 ? K : W);
      // 縁のくっきりした白線ハイライト
      line(cx - rBot + 4, baseY + 2, cx - rTop + 3, topY + 3, W, 1.5);
    }, 2);
  }

  // 3つのスロット座標
  const slots = [38, 78, 118];
  const baseLine = 114;

  // カップ位置・前後・持ち上げ量を算出（48コマ完全ループ）
  // 0..9: 中央持ち上げ（黄金の玉ちら見せ）
  // 10..21: カップ0と1が弧を描いて入れ替わる
  // 22..33: カップ1と2が弧を描いて入れ替わる
  // 34..45: カップ0と2が外回り大きく交差（位置を戻す）
  // 46..47: 小さく弾んでリセット
  function stateAt(t) {
    // 初期 [cupId, x, z, lift]
    const cups = [
      { id: 0, x: slots[0], z: 0, lift: 0 },
      { id: 1, x: slots[1], z: 0, lift: 0 },
      { id: 2, x: slots[2], z: 0, lift: 0 }
    ];
    let ballX = slots[1], ballY = baseLine - 8, ballVisible = false, sparkle = 0;

    if (t < 11) {
      const lift = Math.sin(clamp(t / 10, 0, 1) * Math.PI);
      cups[1].lift = lift * 26;
      ballVisible = lift > 0.12;
      ballX = slots[1];
      ballY = baseLine - 6;
      sparkle = lift;
    } else if (t < 22) {
      const u = smooth((t - 11) / 11);
      const a = Math.PI * u;
      cups[0].x = 58 - Math.cos(a) * 20;
      cups[0].z = -Math.sin(a) * 16;
      cups[1].x = 58 + Math.cos(a) * 20;
      cups[1].z = Math.sin(a) * 16;
      // 玉は cups[1] の下についてくる
      ballX = cups[1].x;
      if (u > 0.35 && u < 0.65) ballVisible = false;
    } else if (t < 33) {
      const u = smooth((t - 22) / 11);
      const a = Math.PI * u;
      // 現在 slot0 に cup1, slot1 に cup0, slot2 に cup2
      cups[1].x = slots[0];
      cups[0].x = 98 - Math.cos(a) * 20;
      cups[0].z = -Math.sin(a) * 16;
      cups[2].x = 98 + Math.cos(a) * 20;
      cups[2].z = Math.sin(a) * 16;
    } else if (t < 46) {
      const u = smooth((t - 33) / 13);
      const a = Math.PI * u;
      // cup1 を中央へ戻し、cup0 を左へ、cup2 を右へ滑らかに戻す
      cups[1].x = 38 + u * 40;
      cups[1].z = Math.sin(a) * 18;
      cups[2].x = 78 - u * 40;
      cups[2].z = -Math.sin(a) * 15;
      cups[0].x = slots[2];
      cups[0].z = Math.sin(a * 2) * 5;
      // 戻る途中の最終演出で中央に収まったら少し持ち上がる準備
      if (t > 43) {
        const k = (t - 43) / 3;
        cups[1].x = 78; cups[1].z = 0;
        cups[0].x = slots[0] * k + slots[2] * (1 - k);
        cups[2].x = slots[2] * k + slots[0] * (1 - k);
      }
    } else {
      const b = Math.sin((t - 46) / 2 * Math.PI);
      cups[1].lift = b * 4;
    }
    return { cups, ballX, ballY, ballVisible, sparkle };
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // 薄いテーブルの楕円ベース（遠近の接地感）
    oval(78, baseLine + 1, 63, 14, (x, y) => {
      const u = (x - 78) / 63, v = (y - (baseLine + 1)) / 14;
      const r2 = u * u + v * v;
      if (r2 > 0.94 && r2 < 1.0) return K;
      return bayer(x, y) < 0.08 + r2 * 0.14 ? K : W;
    });

    const st = stateAt(t);
    // Z順で奥から手前へ描画
    const order = st.cups.slice().sort((a, b) => a.z - b.z);
    for (const c of order) {
      // 黄金の玉を中央カップの下に表示
      if (st.ballVisible && c.id === 1) {
        drawBall(st.ballX, st.ballY, 10.5);
      }
      const sc = 1 + c.z * 0.008;
      const cy = baseLine + c.z * 0.68 - c.lift;
      drawCup(c.x, cy, sc, c.id);
    }

    // 入れ替えの勢いを表す軽快な弧状スピードライン
    if (t >= 11 && t < 44) {
      const w = Math.sin(((t - 11) % 11) / 11 * Math.PI);
      if (w > 0.35) {
        const yArc = 42 + (t % 2) * 3;
        part(() => {
          line(48, yArc, 68, yArc - 4, W, 1.5);
          line(88, yArc - 4, 108, yArc, W, 1.5);
        }, 1);
      }
    }

    // 黄金の玉が覗いたときのキラキラ
    if (st.sparkle > 0.3) {
      star(62, 56, 7 * st.sparkle);
      star(97, 50, 6 * st.sparkle);
      star(78, 96, 5 * st.sparkle);
    }
    // カップのトップの控えめなキラリ
    if (t >= 20 && t <= 26) star(42, 62, 5 * Math.sin((t - 20) / 6 * Math.PI));
    if (t >= 32 && t <= 38) star(116, 62, 5 * Math.sin((t - 32) / 6 * Math.PI));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shell_game_three_cups_mono;
},
function(){
const wooden_beak_clacker_toy_mono = (() => {
  // くちばし鳴る木製パチパチ鳥玩具　12fps・32コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(cx, cy, r, c) {
    const r2 = (r + 0.35) * (r + 0.35);
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(6, Math.floor(lo)); hi = Math.min(N - 7, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      dot(x, y, w * 0.5, c);
    }
  }
  function rot(px0, py0, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (px0 - cx) * ca - (py0 - cy) * sa, cy + (px0 - cx) * sa + (py0 - cy) * ca];
  }
  function part(fn, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    const t2 = t * t;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= N) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t2) continue;
            const xx = x + dx;
            if (xx >= 0 && xx < N && temp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  // 小さな音符（♪）
  function note(cx, cy, s, doubleFlag) {
    part(() => {
      dot(cx, cy, 4.2 * s, K);
      dot(cx - 1.0 * s, cy - 1.0 * s, 1.4 * s, W);
      line(cx + 3.2 * s, cy, cx + 3.2 * s, cy - 15 * s, K, 2.2 * s);
      if (doubleFlag) {
        dot(cx + 11 * s, cy + 2 * s, 4.0 * s, K);
        dot(cx + 10 * s, cy + 1 * s, 1.2 * s, W);
        line(cx + 14.2 * s, cy + 2 * s, cx + 14.2 * s, cy - 13 * s, K, 2.2 * s);
        poly([
          [cx + 2.5 * s, cy - 15 * s], [cx + 15 * s, cy - 13 * s],
          [cx + 15 * s, cy - 9.2 * s], [cx + 2.5 * s, cy - 11.2 * s]
        ], K);
      } else {
        poly([
          [cx + 2.6 * s, cy - 15 * s], [cx + 10.5 * s, cy - 10 * s],
          [cx + 8.5 * s, cy - 6.8 * s], [cx + 2.6 * s, cy - 10.8 * s]
        ], K);
      }
    }, 2);
  }

  // 32コマ：2回パチン・パチンと勢いよく開閉
  function clapState(t) {
    const p = t % 16;
    if (p < 5) return { open: p / 5 * 0.62, snap: 0, noteAge: -1 };
    if (p < 8) return { open: 0.62 + (p - 5) / 3 * 0.16, snap: 0, noteAge: -1 };
    if (p === 8) return { open: 0.04, snap: 1.0, noteAge: 0 };
    return { open: 0.04 + Math.max(0, 1 - (p - 8) / 4) * 0.08, snap: Math.max(0, 1 - (p - 8) / 4), noteAge: p - 8 };
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const st = clapState(t);
    const tilt = st.snap * 0.08 - st.open * 0.05;
    main.fill(0);

    // 鳥の頭と柄の回転基点
    const hx = 68, hy = 72;
    const jawPivotX = 80, jawPivotY = 74;

    // 1. 緑の木製柄（左下から斜めに握るハンドル＋引き紐レバー）
    part(() => {
      const p0 = rot(22, 134, hx, hy, tilt);
      const p1 = rot(32, 140, hx, hy, tilt);
      const p2 = rot(68, 92, hx, hy, tilt);
      const p3 = rot(56, 86, hx, hy, tilt);
      poly([p0, p1, p2, p3], (x, y) => {
        // 柄の円筒網点＋木目の縦スジ
        const tProj = ((x - 27) * 0.62 - (y - 137) * 0.78);
        const side = ((x - 27) * 0.78 + (y - 137) * 0.62);
        const d = 0.28 + side * 0.05;
        const grain = ((Math.floor(tProj * 0.35 + Math.sin(side * 0.6) * 1.4)) % 5 === 0) ? 0.28 : 0;
        if (side < -2) return W;
        return bayer(x, y) < d + grain ? K : W;
      });
      // 握り部の装飾リング
      for (const u of [0.22, 0.34, 0.78]) {
        const ax = p0[0] + (p3[0] - p0[0]) * u, ay = p0[1] + (p3[1] - p0[1]) * u;
        const bx = p1[0] + (p2[0] - p1[0]) * u, by = p1[1] + (p2[1] - p1[1]) * u;
        line(ax, ay, bx, by, K, 2.2);
      }
      // 下端の丸玉キャップ
      dot(24, 136, 7.5, (x, y) => {
        const u = (x - 24) / 7.5, v = (y - 136) / 7.5;
        return u + v < -0.35 ? W : (bayer(x, y) < 0.45 + (u + v) * 0.3 ? K : W);
      });
    }, 3);

    // 2. 小さな羽冠（頭頂部のトサカ）
    part(() => {
      for (let i = 0; i < 3; i++) {
        const a = -1.9 + i * 0.35 + tilt;
        const len = 18 - Math.abs(i - 1) * 4;
        const bx = hx - 6 + i * 4, by = hy - 22;
        const tipX = bx + Math.cos(a) * len, tipY = by + Math.sin(a) * len;
        poly([
          [bx - 4, by + 2], [tipX - 2, tipY + 2], [tipX + 3, tipY], [bx + 5, by + 2]
        ], (x, y) => bayer(x, y) < 0.25 + i * 0.12 ? K : W);
      }
    }, 2);

    // 3. 上くちばしの木製板
    const upAng = -st.open * 0.62 + tilt;
    part(() => {
      const pts = [
        rot(jawPivotX - 6, jawPivotY - 12, jawPivotX, jawPivotY, upAng),
        rot(136, 56, jawPivotX, jawPivotY, upAng),
        rot(139, 64, jawPivotX, jawPivotY, upAng),
        rot(128, 72, jawPivotX, jawPivotY, upAng),
        rot(jawPivotX - 4, jawPivotY, jawPivotX, jawPivotY, upAng)
      ];
      poly(pts, (x, y) => {
        const v = (y - 54) / 22;
        if (v < 0.28) return W;
        const hatch = ((x + y) % 6 === 0) ? 0.24 : 0;
        return bayer(x, y) < 0.18 + v * 0.35 + hatch ? K : W;
      });
      // 上の白いハイライト縁
      line(pts[0][0] + 2, pts[0][1] + 2, pts[1][0] - 4, pts[1][1] + 1, W, 1.5);
    }, 2);

    // 4. 下くちばしの木製板
    const dnAng = st.open * 0.68 + tilt;
    part(() => {
      const pts = [
        rot(jawPivotX - 4, jawPivotY, jawPivotX, jawPivotY, dnAng),
        rot(130, 74, jawPivotX, jawPivotY, dnAng),
        rot(132, 82, jawPivotX, jawPivotY, dnAng),
        rot(118, 92, jawPivotX, jawPivotY, dnAng),
        rot(jawPivotX - 6, jawPivotY + 13, jawPivotX, jawPivotY, dnAng)
      ];
      poly(pts, (x, y) => {
        const v = (y - 72) / 24;
        const hatch = ((x - y + 200) % 5 === 0) ? 0.25 : 0;
        return bayer(x, y) < 0.42 + v * 0.3 + hatch ? K : W;
      });
    }, 2);

    // 5. 丸い鳥の頭部（蝶番の上から重ねて可愛く仕上げる）
    part(() => {
      dot(hx, hy, 25, (x, y) => {
        const u = (x - hx) / 25, v = (y - hy) / 25;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.45 * u - 0.55 * v + 0.7 * z;
        // 木の丸玉頭：左上白抜き＋右下の細やかな網点
        if (lit > 0.62) return W;
        return bayer(x, y) < 0.65 - lit * 0.8 ? K : W;
      });
      // 頬のほのかな網点
      dot(hx + 3, hy + 10, 6.5, (x, y) => bayer(x, y) < 0.35 ? K : W);
      // ぱっちり丸い目
      dot(hx + 7, hy - 7, 6.5, K);
      dot(hx + 5, hy - 9, 2.2, W);
      dot(hx + 9, hy - 4, 1.0, W);
      // 蝶番のリベットピン
      dot(jawPivotX - 3, jawPivotY + 2, 4.2, W);
      dot(jawPivotX - 3, jawPivotY + 2, 1.6, K);
      // 木製のつや弧線
      line(hx - 17, hy - 8, hx - 11, hy - 16, W, 2);
    }, 3);

    // 6. パチン！の衝撃線と跳ねる音符
    if (st.snap > 0.25) {
      part(() => {
        line(128, 52, 138, 42, K, 2.2);
        line(136, 67, 147, 64, K, 2.2);
        line(130, 90, 140, 100, K, 2.2);
      }, 1);
    }
    if (st.noteAge >= 0 && st.noteAge < 8) {
      const u = st.noteAge / 7;
      const doubleNote = t >= 16;
      const nx = 104 + u * 18;
      const ny = 42 - Math.sin(u * Math.PI) * 16 - u * 4;
      note(nx, ny, 0.85 + Math.sin(u * Math.PI) * 0.25, doubleNote);
      if (st.noteAge >= 1 && st.noteAge < 7) {
        const u2 = (st.noteAge - 1) / 6;
        note(122 + u2 * 12, 46 - u2 * 18, 0.65, false);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_beak_clacker_toy_mono;
}
]);
