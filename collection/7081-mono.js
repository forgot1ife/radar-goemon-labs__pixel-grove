window.pixelBatch("7081-mono",[
function(){
const tea_harvest_basket_girl_mono = (() => {
  // 茶籠を背負う絣姿の茶摘み娘　12fps・36コマ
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

  // 絣模様（濃い藍地に白い十字の点）
  function kasuri(x, y) {
    const gx = ((x % 10) + 10) % 10;
    const gy = ((y % 10) + 10) % 10;
    if ((gx === 5 && gy >= 3 && gy <= 7) || (gy === 5 && gx >= 3 && gx <= 7)) return W;
    return bayer(x, y) < 0.78 ? K : W;
  }
  // 竹籠の網目模様
  function weave(x, y) {
    const bx = Math.floor(x / 5), by = Math.floor(y / 4);
    const fx = ((x % 5) + 5) % 5, fy = ((y % 4) + 4) % 4;
    if (fy === 0 || fx === 0) return K;
    return ((bx + by) % 2 === 0) ? (bayer(x, y) < 0.25 ? K : W) : (bayer(x, y) < 0.56 ? K : W);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = t / 36 * Math.PI * 2;
    const bob = Math.sin(ang * 2) * 2.1;
    const reach = 0.5 - 0.5 * Math.cos(ang * 2); // 摘み取り動作
    const leafLift = Math.sin(ang * 2) > 0.25 ? 1 : 0;

    main.fill(0);
    cur = main;

    // 接地影
    for (let y = 132; y <= 143; y++) {
      for (let x = 28; x <= 126; x++) {
        const dx = (x - 74) / 48, dy = (y - 137) / 5.5;
        if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.45) main[y * N + x] = K;
      }
    }

    // 右手前の小さな茶の株（若葉を摘み取る相手）
    part(() => {
      oval(115, 114, 19, 17, (x, y) => {
        const v = (y - 114) / 17;
        return bayer(x, y) < 0.42 + v * 0.25 ? K : W;
      });
      oval(106, 99, 12, 10, (x, y) => bayer(x, y) < 0.22 ? K : W);
      oval(124, 102, 11, 10, (x, y) => bayer(x, y) < 0.32 ? K : W);
      // 明るい新芽の葉っぱ
      for (const [lx, ly] of [[104, 92], [116, 90], [125, 95], [108, 104]]) {
        oval(lx, ly - leafLift, 4.2, 2.6, W);
        px(lx, ly - leafLift, K);
      }
    }, 2);

    // 腰に付けた竹製茶籠（左側にしっかり）
    part(() => {
      const cy = 92 + bob;
      // 籠の中の新芽
      oval(40, cy - 2, 14, 7, (x, y) => bayer(x, y) < 0.22 ? K : W);
      oval(33, cy - 4, 6, 3.5, W);
      oval(45, cy - 5, 6, 3.5, W);
      // 籠本体
      poly([[26, cy], [54, cy], [50, cy + 28], [30, cy + 28]], weave);
      // 口の厚い竹縁
      rect(24, cy - 2, 32, 5, (x, y) => bayer(x, y) < 0.45 ? K : W);
    }, 2);

    // 足元（紺の脚絆・白い足袋・草履）
    part(() => {
      rect(59, 121, 9, 14, K);
      rect(76, 121, 9, 14, K);
      oval(64, 136, 7.5, 3.5, W);
      oval(81, 136, 7.5, 3.5, W);
    }, 2);

    // 絣の着物＋前掛け（軽快な作業姿）
    part(() => {
      const sy = 56 + bob;
      poly([[46, sy + 14], [90, sy + 14], [96, 122 + bob * 0.4], [42, 122 + bob * 0.4]], kasuri);
      // 帯と白い前掛け
      rect(50, sy + 30, 38, 9, (x, y) => (y % 3 === 0 ? W : K));
      poly([[56, sy + 38], [86, sy + 38], [89, 114 + bob * 0.4], [53, 114 + bob * 0.4]], (x, y) => {
        const fold = ((x === 65 || x === 77) ? 0.45 : 0.06);
        return bayer(x, y) < fold ? K : W;
      });
      // 赤い襷掛け（肩から斜めにクロス）
      line(54, sy + 12, 86, sy + 32, K, 6);
      line(54, sy + 12, 86, sy + 32, W, 2);
      line(84, sy + 12, 52, sy + 32, K, 6);
      line(84, sy + 12, 52, sy + 32, W, 2);
      // 白い半衿
      line(62, sy + 11, 70, sy + 19, W, 3);
      line(78, sy + 11, 70, sy + 19, W, 3);
    }, 3);

    // 元気な顔と白い姉さんかぶり
    part(() => {
      const hy = 42 + bob;
      // 後ろへ垂れる手ぬぐいの端
      poly([[47, hy - 1], [57, hy + 5], [40 - reach * 3, hy + 26], [32 - reach * 3, hy + 20]], (x, y) => {
        return bayer(x, y) < 0.14 ? K : W;
      });
      // 顔
      oval(70, hy + 4, 15.5, 16, W);
      // 前髪
      oval(65, hy - 8, 12, 6.5, K);
      // 白い姉さんかぶり（頭巾）
      oval(68, hy - 12, 18.5, 11.5, (x, y) => {
        const fold = Math.abs((x - 68) * 0.2 + (y - (hy - 12))) < 1.2;
        return (fold || bayer(x, y) < 0.08) ? K : W;
      });
      // 笑顔の目・眉・頬・口
      oval(74, hy + 2, 2.0, 2.6, K);
      px(74, hy + 1, W);
      oval(82, hy + 2, 1.8, 2.4, K);
      px(82, hy + 1, W);
      // 頬のほのかな網点
      for (const bx of [70, 84]) {
        px(bx, hy + 7, K);
        px(bx + 2, hy + 8, K);
      }
      // 明るい微笑み口
      line(75, hy + 10, 79, hy + 12, K, 1);
      line(79, hy + 12, 82, hy + 10, K, 1);
    }, 2);

    // 摘み取り動作する両手・絣の袖
    part(() => {
      const ax = 78 + reach * 16;
      const ay = 75 + bob - reach * 8;
      // 後ろ腕
      line(80, 68 + bob, ax + 10, ay + 12, K, 9);
      line(80, 68 + bob, ax + 10, ay + 12, W, 3);
      oval(ax + 12, ay + 12, 4.2, 4.0, W);
      // 手前腕（絣の袖＋白い手甲）
      line(60, 69 + bob, ax, ay + 6, K, 10);
      line(60, 69 + bob, ax, ay + 6, (x, y) => kasuri(x, y), 6);
      oval(ax + 2, ay + 5, 4.6, 4.2, W);
      // 摘んだばかりの若葉一芽
      if (reach > 0.35) {
        oval(ax + 6, ay + 1, 3.8, 2.2, W);
        px(ax + 6, ay + 1, K);
      }
    }, 2);

    // ぽろっと茶籠へ舞う摘み立て葉
    const leafProg = (t / 36);
    const lx = 86 - leafProg * 48;
    const ly = 72 - Math.sin(leafProg * Math.PI) * 20 + leafProg * 14;
    if (lx > 34 && lx < 92) {
      part(() => {
        oval(lx, ly, 4.2, 2.4, W);
        px(lx, ly, K);
      }, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tea_harvest_basket_girl_mono;
},
function(){
const magnetic_dressup_bear_mono = (() => {
  // 着せ替え磁石のくまさんボード　12fps・48コマ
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

  // 接地影
  for (let y = 132; y <= 143; y++) {
    for (let x = 20; x <= 136; x++) {
      const dx = (x - 78) / 56, dy = (y - 137) / 5;
      if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.48) main[y * N + x] = K;
    }
  }

  // 青い磁気台紙ボード（厚みのあるエッジ＋白い縁取り）
  part(() => {
    rrect(20, 22, 118, 116, 11, (x, y) => bayer(x, y) < 0.72 ? K : W);
    rrect(18, 18, 118, 114, 11, (x, y) => {
      // 台紙の爽やかな点線格子
      if (x < 23 || y < 23 || x > 131 || y > 127) return W;
      const dot = ((x % 12 === 0) && (y % 12 === 0));
      if (dot) return W;
      return bayer(x, y) < 0.24 + (y - 18) / 140 * 0.14 ? K : W;
    });
    // 四隅の留め鋲
    for (const [rx, ry] of [[27, 27], [127, 27], [27, 123], [127, 123]]) {
      oval(rx, ry, 2.8, 2.8, K);
      px(rx - 1, ry - 1, W);
    }
    // 台紙右側の仕切り線
    for (let y = 26; y <= 122; y += 6) line(92, y, 92, y + 3, K, 1);
  }, 3);

  // 茶色いくまさんマグネット人形（白い抜き縁付きでくっきり浮かせる）
  function fur(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const d = 0.28 + Math.max(0, u * 0.28 + v * 0.34);
    return bayer(x, y) < Math.min(0.82, d) ? K : W;
  }
  part(() => {
    // 外側の白いマグネット台紙枠
    oval(40, 38, 11.5, 11.5, W);
    oval(73, 38, 11.5, 11.5, W);
    oval(56.5, 55, 25, 22, W);
    oval(33, 86, 10, 14, W);
    oval(80, 86, 10, 14, W);
    oval(56.5, 95, 21.5, 25, W);
    oval(43, 116, 11, 10, W);
    oval(70, 116, 11, 10, W);
  }, 2);
  part(() => {
    // 耳
    oval(40, 38, 9, 9, (x, y) => fur(x, y, 40, 38, 9, 9));
    oval(40, 39, 4.5, 4.5, W);
    oval(73, 38, 9, 9, (x, y) => fur(x, y, 73, 38, 9, 9));
    oval(73, 39, 4.5, 4.5, W);
    // 手足
    oval(34, 86, 7.5, 11.5, (x, y) => fur(x, y, 34, 86, 7.5, 11.5));
    oval(79, 86, 7.5, 11.5, (x, y) => fur(x, y, 79, 86, 7.5, 11.5));
    oval(43, 116, 8.5, 7.5, (x, y) => fur(x, y, 43, 116, 8.5, 7.5));
    oval(70, 116, 8.5, 7.5, (x, y) => fur(x, y, 70, 116, 8.5, 7.5));
    // 胴体とお腹パッチ
    oval(56.5, 95, 19, 22.5, (x, y) => fur(x, y, 56.5, 95, 19, 22.5));
    oval(56.5, 97, 11, 14, (x, y) => bayer(x, y) < 0.08 ? K : W);
    // 頭とマズル
    oval(56.5, 55, 22.5, 19.5, (x, y) => fur(x, y, 56.5, 55, 22.5, 19.5));
    oval(56.5, 62, 9.5, 6.8, W);
    // つぶらな目・鼻・口
    oval(48, 53, 2.5, 2.8, K); px(47, 52, W);
    oval(65, 53, 2.5, 2.8, K); px(64, 52, W);
    oval(56.5, 59, 3.2, 2.2, K);
    line(56.5, 61, 56.5, 64, K, 1);
    line(53, 64, 56.5, 65, K, 1);
    line(60, 64, 56.5, 65, K, 1);
  }, 1);

  // 右側に並ぶ着せ替えパーツ（スカート＋小さな帽子）
  part(() => {
    // パーツ1: ミニ帽子（白い台紙枠）
    oval(113, 39, 13, 8, W);
    oval(113, 35, 8.5, 7.5, W);
  }, 2);
  part(() => {
    oval(113, 39, 11, 5.5, (x, y) => bayer(x, y) < 0.65 ? K : W);
    oval(113, 35, 6.8, 5.8, (x, y) => bayer(x, y) < 0.52 ? K : W);
    line(106, 36, 120, 36, W, 1);
  }, 1);

  part(() => {
    // パーツ2: プリーツスカート（白い台紙枠）
    poly([[102, 92], [124, 92], [130, 118], [96, 118]], W);
  }, 2);
  part(() => {
    poly([[104, 94], [122, 94], [127, 115], [99, 115]], (x, y) => {
      const pleat = ((x - 99) % 6 === 0);
      return (pleat || bayer(x, y) < 0.64) ? K : W;
    });
    // 白い留めボタン2つ
    oval(108, 99, 1.8, 1.8, W);
    oval(118, 99, 1.8, 1.8, W);
  }, 1);

  base.set(main);

  function drawRibbon(cx, cy, s) {
    // 白いマグネット枠付き赤い蝶リボン
    part(() => {
      oval(cx - 8 * s, cy, 8.5 * s, 6.2 * s, W);
      oval(cx + 8 * s, cy, 8.5 * s, 6.2 * s, W);
      oval(cx, cy, 5.2 * s, 5.2 * s, W);
    }, 2);
    part(() => {
      oval(cx - 7.5 * s, cy, 6.2 * s, 4.2 * s, (x, y) => bayer(x, y) < 0.68 ? K : W);
      oval(cx + 7.5 * s, cy, 6.2 * s, 4.2 * s, (x, y) => bayer(x, y) < 0.68 ? K : W);
      oval(cx, cy, 3.3 * s, 3.3 * s, K);
      px(cx - 1, cy - 1, W);
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    cur = main;

    // 0..10: 右上でぴょこぴょこ -> 10..20: 胸元へ吸い付く -> 20..36: くっついて嬉しく揺れる -> 36..48: 戻る
    let rx, ry, scale = 1, snap = 0;
    if (t < 10) {
      rx = 113;
      ry = 68 + Math.sin(t / 10 * Math.PI * 2) * 3.5;
    } else if (t < 20) {
      const u = (t - 10) / 10;
      const e = u * u * (3 - 2 * u);
      rx = 113 + (56.5 - 113) * e;
      ry = 68 + (76 - 68) * e - Math.sin(u * Math.PI) * 14;
      scale = 1 + Math.sin(u * Math.PI) * 0.14;
    } else if (t < 36) {
      rx = 56.5;
      ry = 76 + Math.sin((t - 20) / 16 * Math.PI * 2) * 1.4;
      if (t < 26) snap = 1 - (t - 20) / 6;
    } else {
      const u = (t - 36) / 12;
      const e = u * u * (3 - 2 * u);
      rx = 56.5 + (113 - 56.5) * e;
      ry = 76 + (68 - 76) * e - Math.sin(u * Math.PI) * 11;
    }

    drawRibbon(rx, ry, scale);

    // 吸い付いた瞬間のカチッきらめき線
    if (snap > 0.15) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3;
        const r0 = 13 + (1 - snap) * 4;
        const r1 = 18 + (1 - snap) * 5;
        line(56.5 + Math.cos(a) * r0, 76 + Math.sin(a) * r0,
             56.5 + Math.cos(a) * r1, 76 + Math.sin(a) * r1, W, 2);
        line(56.5 + Math.cos(a) * r0, 76 + Math.sin(a) * r0,
             56.5 + Math.cos(a) * r1, 76 + Math.sin(a) * r1, K, 1);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_dressup_bear_mono;
},
function(){
const collapsible_silicone_funnel_mono = (() => {
  // 蛇腹に畳める青いシリコン漏斗　12fps・48コマ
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

  // シリコン質感（滑らかな水色の網点陰影）
  function silicone(x, y, cx, hw, darkBoost) {
    const u = (x - cx) / Math.max(1, hw);
    if (u > -0.68 && u < -0.42) return W; // 縦ハイライト帯
    let dens = 0.16 + Math.pow(Math.max(0, u + 0.3), 1.35) * 0.56 + darkBoost;
    return bayer(x, y) < Math.min(0.90, Math.max(0, dens)) ? K : W;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    // 0..16: ぽこんと伸びる -> 16..26: 伸びて静止 -> 26..40: ぺたんと畳む -> 40..48: 畳んで静止
    let ext;
    if (t < 16) {
      const u = t / 16;
      ext = 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.1;
      ext = Math.min(1.06, ext);
    } else if (t < 26) {
      ext = 1.0 + Math.sin((t - 16) / 10 * Math.PI * 2) * 0.025;
    } else if (t < 40) {
      const u = (t - 26) / 14;
      ext = 1 - u * u * (3 - 2 * u);
    } else {
      ext = 0.0;
    }

    main.fill(0);
    cur = main;

    const cx = 82;
    const rimY = Math.round(52 - ext * 16);
    const tierH = 5 + ext * 14;
    const tiers = [
      { rx: 48, ry: 15 },
      { rx: 38, ry: 12 },
      { rx: 28, ry: 9 },
      { rx: 18, ry: 6.2 }
    ];
    const spoutY = Math.round(rimY + 4 * tierH);

    // 接地影（伸縮に合わせて濃さと位置が変わる）
    const shY = Math.min(138, Math.round(rimY + 4 * tierH + 26));
    for (let y = shY - 5; y <= shY + 6; y++) {
      for (let x = 44; x <= 122; x++) {
        const dx = (x - cx) / 36, dy = (y - shY) / 5.5;
        if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.42) main[y * N + x] = K;
      }
    }

    // 先端の注ぎ口（最下部）
    part(() => {
      const spLen = 14 + ext * 10;
      const topR = 11.5, botR = 8.2;
      poly([
        [cx - topR, spoutY], [cx + topR, spoutY],
        [cx + botR, spoutY + spLen], [cx - botR, spoutY + spLen]
      ], (x, y) => {
        const v = (y - spoutY) / spLen;
        return silicone(x, y, cx, topR, v * 0.14);
      });
      // 斜めカット口先
      oval(cx, spoutY + spLen, botR, 3.6, (x, y) => bayer(x, y) < 0.85 ? K : W);
      arc(cx, spoutY + spLen, botR, 3.6, 0.2, Math.PI - 0.2, W, 1);
    }, 2);

    // 下から順に蛇腹の段（4層）を重ねる
    for (let i = tiers.length - 1; i >= 0; i--) {
      const topT = tiers[i];
      const botR = i < tiers.length - 1 ? tiers[i + 1].rx : 11.5;
      const yTop = Math.round(rimY + i * tierH);
      const yBot = Math.round(rimY + (i + 1) * tierH);
      const darkStep = (i % 2 === 1) ? 0.20 : 0.0;

      part(() => {
        // 台形の蛇腹外壁
        poly([
          [cx - topT.rx, yTop], [cx + topT.rx, yTop],
          [cx + botR, yBot], [cx - botR, yBot]
        ], (x, y) => {
          const v = (y - yTop) / Math.max(1, yBot - yTop);
          const hw = topT.rx + (botR - topT.rx) * v;
          return silicone(x, y, cx, hw, darkStep + v * 0.16);
        });
        // 段ごとの丸い折り返し帯
        oval(cx, yTop, topT.rx, topT.ry, (x, y) => {
          const u = (x - cx) / topT.rx;
          if (i === 0) return bayer(x, y) < 0.12 + Math.max(0, u) * 0.14 ? K : W;
          return silicone(x, y, cx, topT.rx, darkStep + 0.05);
        });
        // 前面リムの白抜き光沢線
        arc(cx, yTop + 1, topT.rx - 1, topT.ry - 1, 0.18, Math.PI - 0.18, W, 1);
      }, 2);
    }

    // 上部の吊り下げ取っ手耳（左側・穴開き）
    part(() => {
      oval(cx - 53, rimY - 2, 13.5, 9.5, (x, y) => bayer(x, y) < 0.18 ? K : W);
      oval(cx - 55, rimY - 2, 5.2, 3.6, K);
      oval(cx - 55, rimY - 2, 3.4, 2.0, W);
    }, 2);
    // 穴の中を透明に抜く
    for (let y = rimY - 4; y <= rimY; y++) {
      for (let x = cx - 58; x <= cx - 52; x++) {
        if (Math.hypot((x - (cx - 55)) / 3.4, (y - (rimY - 2)) / 2.0) <= 0.92) main[y * N + x] = 0;
      }
    }

    // 上端の内側空洞（奥の蛇腹の段々リングまで丁寧に見せる）
    part(() => {
      oval(cx, rimY, 42.5, 11.8, (x, y) => {
        const d = Math.hypot((x - cx) / 42.5, (y - rimY) / 11.8);
        const step = Math.floor(d * 4);
        const dens = step === 0 ? 0.88 : (step % 2 === 1 ? 0.45 : 0.24);
        return bayer(x, y) < dens + (y < rimY ? 0.18 : 0) ? K : W;
      });
      // 手前内側エッジハイライト
      arc(cx, rimY + 0.5, 42.5, 11.8, 0.12, Math.PI - 0.12, W, 2);
    }, 1);

    // 伸び切った／畳まれた時の小さな強調ライン
    if (ext > 0.98) {
      line(cx - 58, rimY + 34, cx - 64, rimY + 34, K, 1);
      line(cx + 58, rimY + 34, cx + 64, rimY + 34, K, 1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return collapsible_silicone_funnel_mono;
},
function(){
const clover_crown_braid_mono = (() => {
  // 花を編み込むシロツメクサ冠　12fps・48コマ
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

  function drawCloverLeaf(cx, cy, rot, sc) {
    part(() => {
      for (let i = 0; i < 3; i++) {
        const a = rot + i * (Math.PI * 2 / 3);
        const lx = cx + Math.cos(a) * 6.5 * sc;
        const ly = cy + Math.sin(a) * 6.5 * sc;
        oval(lx, ly, 5.2 * sc, 4.4 * sc, (x, y) => {
          const d = Math.hypot((x - lx) / (5.2 * sc), (y - ly) / (4.4 * sc));
          // 葉の白いV字斑模様
          if (d > 0.35 && d < 0.62 && (x - cx) * Math.cos(a) + (y - cy) * Math.sin(a) > 0) return W;
          return bayer(x, y) < 0.48 + d * 0.2 ? K : W;
        });
      }
    }, 1);
  }

  function drawCloverBloom(cx, cy, sc) {
    part(() => {
      // 小さながく片（下部影）
      oval(cx, cy + 4.5 * sc, 6.2 * sc, 3.8 * sc, (x, y) => bayer(x, y) < 0.68 ? K : W);
      // もこもこ丸いシロツメクサの白花
      const puffs = [
        [-5, -1, 4.8], [5, -1, 4.8], [0, -5, 5.2],
        [-3, 2.5, 4.2], [3, 2.5, 4.2], [0, -1, 5.4]
      ];
      for (const [ox, oy, r] of puffs) {
        oval(cx + ox * sc, cy + oy * sc, r * sc, r * sc * 0.92, (x, y) => {
          const v = (y - (cy + oy * sc)) / (r * sc);
          return bayer(x, y) < Math.max(0, v * 0.22 + 0.04) ? K : W;
        });
      }
      // 細かな花びら点刻
      for (const [ox, oy] of [[-4, -2], [0, -5], [4, -1], [-2, 1], [2, 2]]) {
        px(cx + ox * sc, cy + oy * sc, K);
      }
    }, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = t / 48 * Math.PI * 2;
    const swayY = Math.sin(ang) * 2.8;
    const swayX = Math.cos(ang) * 1.4;

    main.fill(0);
    cur = main;

    const cx = 75 + swayX;
    const cy = 79 + swayY;
    const rx = 44, ry = 31;

    // ふわっと浮いた下の柔らかな影
    for (let y = 113; y <= 128; y++) {
      for (let x = 30; x <= 122; x++) {
        const dx = (x - 76) / 44, dy = (y - 120) / 7;
        if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.34) main[y * N + x] = K;
      }
    }

    // 編み込んだ茎リング（2本の太い絡み紐）
    part(() => {
      for (let i = 0; i <= 96; i++) {
        const a = i / 96 * Math.PI * 2;
        const twist = Math.sin(a * 10) * 3.8;
        const x1 = cx + Math.cos(a) * (rx + twist);
        const y1 = cy + Math.sin(a) * (ry + twist * 0.72);
        const x2 = cx + Math.cos(a) * (rx - twist);
        const y2 = cy + Math.sin(a) * (ry - twist * 0.72);
        oval(x1, y1, 4.6, 4.2, (x, y) => bayer(x, y) < 0.56 ? K : W);
        oval(x2, y2, 4.2, 3.8, (x, y) => bayer(x, y) < 0.36 ? K : W);
      }
    }, 2);

    // 周囲に添えた三つ葉クローバー葉（8枚）
    const leafAngles = [-2.6, -1.9, -1.1, -0.35, 0.55, 1.35, 2.15, 2.95];
    for (let i = 0; i < leafAngles.length; i++) {
      const a = leafAngles[i];
      const lx = cx + Math.cos(a) * (rx + 7);
      const ly = cy + Math.sin(a) * (ry + 6);
      drawCloverLeaf(lx, ly, a + Math.sin(ang + i) * 0.08, 0.92 + (i % 2) * 0.16);
    }

    // 冠に編み込まれたシロツメクサの白花（7輪）
    const bloomAngles = [-2.35, -1.55, -0.78, 0.95, 1.72, 2.52, -3.1];
    for (let i = 0; i < bloomAngles.length; i++) {
      const a = bloomAngles[i];
      const bx = cx + Math.cos(a) * (rx - 1);
      const by = cy + Math.sin(a) * (ry - 1);
      drawCloverBloom(bx, by, 1.0 + (i % 3) * 0.12);
    }

    // 結び目に寄り添う新しい一輪の花＋細い茎
    const glide = 0.5 - 0.5 * Math.cos(ang); // 0(少し離れて浮く) -> 1(ぴたり寄り添う)
    const nx = cx + 38 + (1 - glide) * 10;
    const ny = cy + 6 - (1 - glide) * 12;
    part(() => {
      line(nx, ny + 4, nx + 6, ny + 18, K, 2);
      line(nx, ny + 4, nx + 6, ny + 18, W, 1);
    }, 1);
    drawCloverBloom(nx, ny, 1.18);

    // 寄り添った瞬間のささやかなきらめき
    if (glide > 0.72) {
      const s = (glide - 0.72) / 0.28;
      star(nx - 10, ny - 10, Math.round(2 + s * 4.5));
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clover_crown_braid_mono;
},
function(){
const archery_release_tab_mono = (() => {
  // 指を守る革のアーチェリータブ　12fps・48コマ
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

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = t / 48 * Math.PI * 2;
    const tilt = -0.22 + Math.sin(ang) * 0.08;
    const sheenPos = -40 + (t / 48) * 140; // 艶の移動
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const cx = 78, cy = 80;
    const tr = (lx, ly) => [cx + lx * cs - ly * sn, cy + lx * sn + ly * cs];

    main.fill(0);
    cur = main;

    // 接地影
    for (let y = 122; y <= 137; y++) {
      for (let x = 32; x <= 128; x++) {
        const dx = (x - 78) / 48, dy = (y - 129) / 7;
        if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.44) main[y * N + x] = K;
      }
    }

    // 指を通すループストラップ（背面）
    part(() => {
      const p0 = tr(-34, -22), p1 = tr(-18, -42), p2 = tr(-6, -24);
      line(p0[0], p0[1], p1[0], p1[1], K, 9);
      line(p1[0], p1[1], p2[0], p2[1], K, 9);
      line(p0[0], p0[1], p1[0], p1[1], W, 3);
      line(p1[0], p1[1], p2[0], p2[1], W, 3);
      const q0 = tr(-38, 12), q1 = tr(-54, 4), q2 = tr(-46, -12);
      line(q0[0], q0[1], q1[0], q1[1], K, 8);
      line(q1[0], q1[1], q2[0], q2[1], K, 8);
      line(q0[0], q0[1], q1[0], q1[1], (x, y) => bayer(x, y) < 0.35 ? K : W, 3);
    }, 2);

    // 厚革本体（人差し指＋中・薬指に分かれた二股シールド）
    const bodyPts = [
      [-42, -32], [-18, -40], [18, -32], [44, -18],
      [48, -6], [30, -2], [10, -2], [8, 4],
      [34, 8], [52, 16], [48, 30], [16, 40],
      [-20, 38], [-42, 24], [-48, 2]
    ].map(([lx, ly]) => tr(lx, ly));

    part(() => {
      // 厚革の側面厚み影
      const under = bodyPts.map(([x, y]) => [x + 4, y + 6]);
      poly(under, K);

      // 厚革の表面（シボ感＋移動する革の艶バンド）
      poly(bodyPts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        // 艶バンド
        const distSheen = Math.abs((lx * 0.8 + ly * 0.6) - sheenPos);
        const sheen = distSheen < 10 ? 0.32 * (1 - distSheen / 10) : 0;
        const pore = (hash(x >> 1, y >> 1) > 0.88 ? 0.14 : 0);
        const edgeDark = (Math.abs(ly) > 26 || lx > 28) ? 0.22 : 0;
        const hatch = (lx > 18 && ((((x + y) % 5) + 5) % 5 === 0));
        const dens = 0.44 + (ly + 40) / 110 * 0.22 + edgeDark + pore - sheen;
        if (sheen > 0.2 && bayer(x, y) < 0.72) return W;
        return (hatch || bayer(x, y) < Math.min(0.92, Math.max(0.06, dens))) ? K : W;
      });

      // 手縫いステッチ（縁に沿って白黒の破線）
      for (let i = 0; i < 12; i++) {
        const u = i / 11;
        const a = tr(-34 + u * 66, -30 + u * 12);
        if (i % 2 === 0) oval(a[0], a[1], 1.6, 1.0, W);
        const b = tr(-32 + u * 66, 30 - Math.abs(u - 0.5) * 8);
        if (i % 2 === 0) oval(b[0], b[1], 1.6, 1.0, W);
      }

      // 親指・手のひら固定の丸い金属リベット2つ
      for (const [rx, ry] of [[-28, -14], [-28, 16]]) {
        const [px0, py0] = tr(rx, ry);
        oval(px0, py0, 4.8, 4.8, K);
        oval(px0, py0, 3.0, 3.0, W);
        px(px0 + 1, py0 + 1, K);
      }
    }, 3);

    // 銀の仕切りプレート（人差し指と中指の間に光る金具）
    part(() => {
      const platePts = [
        [-22, -16], [14, -10], [26, -1], [14, 9], [-22, 10], [-28, -2]
      ].map(([lx, ly]) => tr(lx, ly));
      poly(platePts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const ly = -dx * sn + dy * cs;
        if (ly < -5) return W; // 鏡面エッジ
        return bayer(x, y) < 0.22 + (ly + 10) / 36 * 0.28 ? K : W;
      });
      // 中央の突起ブロック（フィンガースペーサー）
      const spPts = [
        [-2, -9], [16, -6], [22, 0], [16, 6], [-2, 6]
      ].map(([lx, ly]) => tr(lx, ly));
      poly(spPts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const ly = -dx * sn + dy * cs;
        return (ly < -2) ? W : (bayer(x, y) < 0.35 ? K : W);
      });
      // 固定ボルト穴
      const [bx, by] = tr(-13, -3);
      oval(bx, by, 3.2, 3.2, K);
      px(bx - 1, by - 1, W);
    }, 2);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archery_release_tab_mono;
},
function(){
const sea_kelp_air_bladders_mono = (() => {
  // 丸い浮き袋が連なる揺れる昆布　12fps・48コマ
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

  function drawBlade(pts, darkBias) {
    part(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0, w0] = pts[i];
        const [x1, y1, w1] = pts[i + 1];
        const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
        for (let s = 0; s <= steps; s++) {
          const f = s / steps;
          const bx = x0 + (x1 - x0) * f;
          const by = y0 + (y1 - y0) * f;
          const hw = w0 + (w1 - w0) * f;
          // 葉幅に沿って濃淡＋中央主脈
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            const u = dx / Math.max(1, hw);
            let dens = 0.56 + darkBias + Math.max(0, u) * 0.24;
            if (u < -0.62) dens = 0.14; // 光る左縁
            if (Math.abs(u) < 0.12) dens = 0.85; // 中央葉脈
            px(bx + dx, by, bayer(Math.round(bx + dx), Math.round(by)) < dens ? K : W);
          }
        }
      }
    }, 2);
  }

  function drawBladder(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r * 0.94, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / (r * 0.94);
        const light = Math.hypot(u + 0.36, v + 0.38);
        if (light < 0.42) return W; // 黄金色の丸い浮き袋の艶
        return bayer(x, y) < 0.16 + Math.max(0, u * 0.32 + v * 0.38) ? K : W;
      });
    }, 2);
  }

  function drawBubble(cx, cy, r) {
    oval(cx, cy, r + 0.9, r + 0.9, K);
    oval(cx, cy, Math.max(1, r - 0.5), Math.max(1, r - 0.5), W);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = t / 48 * Math.PI * 2;
    main.fill(0);
    cur = main;

    // 岩の根元（ホールドファスト）
    part(() => {
      oval(78, 134, 24, 9, (x, y) => {
        const v = (y - 134) / 9;
        return bayer(x, y) < 0.62 + Math.max(0, v) * 0.25 ? K : W;
      });
      // 絡み付く根筋
      line(66, 132, 74, 122, K, 3);
      line(90, 132, 82, 122, K, 3);
    }, 2);

    // 3本の揺れる昆布の葉（後ろ・左・中央主葉）
    const stipes = [
      { bx: 68, h: 102, phase: 0.4, wBase: 8.5, lean: -14, dark: 0.10 },
      { bx: 88, h: 108, phase: 2.2, wBase: 9.0, lean: 15, dark: 0.14 },
      { bx: 78, h: 112, phase: 1.2, wBase: 11.5, lean: 2, dark: 0.0 }
    ];

    for (const st of stipes) {
      const pts = [];
      const bladders = [];
      const segs = 12;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const wave = Math.sin(ang - u * Math.PI * 1.9 + st.phase) * (u * 13.5);
        const sx = st.bx + st.lean * Math.pow(u, 1.3) + wave;
        const sy = 126 - u * st.h;
        const w = st.wBase * Math.sin(Math.pow(u, 0.72) * Math.PI) + 1.8;
        pts.push([sx, sy, w]);
        if (i >= 2 && i <= 9 && i % 2 === 1) {
          const side = (i % 4 === 1) ? -1 : 1;
          bladders.push([sx + side * (w * 0.65 + 4.5), sy, 5.2 + (1 - u) * 2.2]);
        }
      }
      // 葉本体
      drawBlade(pts, st.dark);
      // 茎に沿った丸い黄金色の浮き袋
      for (const [bx, by, r] of bladders) {
        drawBladder(bx, by, r);
      }
    }

    // 立ち昇る小さな海の泡
    for (let i = 0; i < 4; i++) {
      const life = ((t / 48) + i * 0.25) % 1;
      const bx = [42, 62, 98, 114][i] + Math.sin(ang * 2 + i * 1.7) * 3.5;
      const by = 124 - life * 102;
      if (by > 14 && by < 126) drawBubble(bx, by, i % 2 === 0 ? 2.8 : 2.1);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_kelp_air_bladders_mono;
},
function(){
const celestite_geode_cluster_mono = (() => {
  // 空色の天青石結晶クラスター　12fps・48コマ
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
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) px(x + dx, y + dy, c);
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

  // 接地影
  for (let y = 122; y <= 138; y++) {
    for (let x = 22; x <= 134; x++) {
      const dx = (x - 78) / 56, dy = (y - 130) / 7;
      if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.5) main[y * N + x] = K;
    }
  }

  // 灰色の母岩（荒々しい鉱石の器）
  const rockPoly = [
    [22, 92], [30, 62], [54, 46], [88, 42], [118, 52],
    [136, 78], [134, 108], [118, 126], [86, 132], [44, 130], [24, 114]
  ];
  part(() => {
    poly(rockPoly, (x, y) => {
      const distRim = Math.hypot((x - 78) / 56, (y - 88) / 42);
      // 外縁は岩肌、中央くぼみは濃い影
      if (distRim < 0.72) return bayer(x, y) < 0.88 ? K : W;
      const h = ((((x + y) % 5) + 5) % 5 === 0) || ((((x - y) % 6) + 6) % 6 === 0);
      const grain = hash(x >> 2, y >> 2) > 0.7 ? 0.14 : 0;
      const dens = 0.50 + (y > 96 ? 0.2 : 0) + grain;
      return (h && y > 82 || bayer(x, y) < dens) ? K : W;
    });
    // 母岩の白い縁割れハイライト
    line(34, 62, 54, 49, W, 1);
    line(110, 52, 126, 66, W, 1);
  }, 3);

  // 角柱状の空色天青石結晶を描く（光面・中間面・影面の3面表現）
  function drawCrystal(bx, by, len, w, ang) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const p = (u, v) => [bx + u * cs - v * sn, by + u * sn + v * cs];
    const tip = p(0, -len);
    const shoulderL = p(-w, -len + w * 1.15);
    const shoulderR = p(w, -len + w * 1.15);
    const baseL = p(-w, 0);
    const baseR = p(w, 0);
    const midTop = p(-w * 0.18, -len + w * 0.9);
    const midBot = p(-w * 0.18, 0);

    part(() => {
      // 左の光面（白く澄んだ結晶面）
      poly([baseL, shoulderL, tip, midTop, midBot], (x, y) => bayer(x, y) < 0.08 ? K : W);
      // 右の中間〜影面（淡い水色の繊細な網点）
      poly([midBot, midTop, tip, shoulderR, baseR], (x, y) => bayer(x, y) < 0.34 ? K : W);
      // 先端のシャープな稜線引き締め
      line(midTop[0], midTop[1], tip[0], tip[1], K, 1);
      line(midTop[0], midTop[1], shoulderL[0], shoulderL[1], K, 1);
      line(midTop[0], midTop[1], shoulderR[0], shoulderR[1], K, 1);
      line(midBot[0], midBot[1], midTop[0], midTop[1], K, 1);
      // 白い鏡面閃き線
      const g0 = p(-w * 0.65, -len + w * 1.4);
      const g1 = p(-w * 0.65, -w * 0.5);
      line(g0[0], g0[1], g1[0], g1[1], W, 1);
    }, 2);
  }

  // 奥列から手前列へ密集クラスターを配置
  const crystals = [
    [52, 96, 56, 10.5, -0.52],
    [104, 96, 58, 11.0, 0.50],
    [68, 92, 66, 12.0, -0.18],
    [90, 92, 64, 11.5, 0.16],
    [79, 98, 72, 13.0, 0.02],
    [44, 106, 40, 9.0, -0.78],
    [114, 106, 42, 9.5, 0.72],
    [61, 108, 46, 10.0, -0.28],
    [96, 108, 45, 9.5, 0.28],
    [77, 114, 34, 9.0, -0.05]
  ];
  for (const [bx, by, len, w, a] of crystals) drawCrystal(bx, by, len, w, a);

  // 前面の母岩リップ（結晶がくぼみから生えて見えるように重ねる）
  part(() => {
    poly([[26, 108], [46, 116], [78, 120], [112, 115], [132, 106], [122, 126], [84, 132], [44, 130]], (x, y) => {
      const h = ((((x - y) % 5) + 5) % 5 === 0);
      return (h || bayer(x, y) < 0.62) ? K : W;
    });
    line(30, 111, 78, 120, W, 1);
    line(78, 120, 126, 109, W, 1);
  }, 2);

  base.set(main);

  // 結晶先端で交互に光る星
  const tips = [
    [25, 48, 0.00], [56, 30, 0.20], [80, 26, 0.40],
    [101, 29, 0.60], [130, 46, 0.80], [49, 64, 0.50], [108, 66, 0.12]
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const p = t / 48;
    main.set(base);
    cur = main;

    for (const [sx, sy, ph] of tips) {
      const d = (p - ph + 1) % 1;
      if (d < 0.24) {
        const s = Math.sin(d / 0.24 * Math.PI);
        star(sx, sy, Math.round(2 + s * 8.5));
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return celestite_geode_cluster_mono;
},
function(){
const drafting_lead_pointer_mono = (() => {
  // 芯先を尖らせる回転式芯研器　12fps・48コマ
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
  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
    }, 1);
  }

  const CX = 76;

  // 接地影
  for (let y = 126; y <= 141; y++) {
    for (let x = 28; x <= 126; x++) {
      const dx = (x - CX) / 48, dy = (y - 134) / 7;
      if (dx * dx + dy * dy < 1 && bayer(x, y) < (1 - dx * dx - dy * dy) * 0.5) main[y * N + x] = K;
    }
  }

  // 下部：深い青色の円筒形ベース容器（削り粉が溜まる窓帯付き）
  part(() => {
    for (let y = 84; y <= 130; y++) {
      const v = (y - 84) / 46;
      const hw = 41 - v * 2.5;
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        // 左の爽やかなハイライト帯、右の深い濃青陰
        let dens = 0.42 + Math.pow(Math.max(0, u + 0.35), 1.2) * 0.42 + v * 0.14;
        if (u > -0.72 && u < -0.46) dens = 0.08;
        if (y > 96 && y < 107) {
          // 粉落とし用のクリア窓帯（内部に黒鉛の艶粉が溜まる）
          const powder = y > 102 ? 0.85 : 0.18;
          dens = u > -0.5 && u < -0.25 ? 0.0 : powder;
        }
        const hatch = (u > 0.35 && y > 107 && ((((x + y) % 4) + 4) % 4 === 0));
        px(x, y, (hatch || bayer(x, y) < Math.min(0.92, dens)) ? K : W);
      }
    }
    // 底の楕円キャップ
    oval(CX, 130, 38.5, 9.5, (x, y) => {
      const v = (y - 130) / 9.5;
      return bayer(x, y) < 0.72 + Math.max(0, v) * 0.2 ? K : W;
    });
    // 白い下段エッジ装飾線
    arc(CX, 130, 38.5, 9.5, 0.2, Math.PI - 0.2, W, 1);
    arc(CX, 107, 39.5, 9.2, 0.15, Math.PI - 0.15, W, 1);
    arc(CX, 96, 40.5, 9.5, 0.12, Math.PI - 0.12, K, 1);
  }, 3);

  base.set(main);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = t / 48 * Math.PI * 2;
    const rotShift = (t / 48) * Math.PI * 2;

    main.set(base);
    cur = main;

    // 回転する上部のドーム蓋（縦のローレット溝がくるりと回る！）
    part(() => {
      for (let y = 58; y <= 87; y++) {
        const v = (y - 58) / 29;
        const hw = 36 + Math.sin(v * Math.PI * 0.52) * 7;
        for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
          const u = (x - CX) / hw;
          // 回転角度に連動する縦溝
          const theta = Math.asin(Math.max(-1, Math.min(1, u))) + rotShift;
          const rib = Math.cos(theta * 14);
          let dens = 0.28 + Math.max(0, u + 0.35) * 0.44 + (rib < -0.5 ? 0.32 : 0);
          if (u > -0.68 && u < -0.45 && rib > -0.3) dens = 0.04;
          px(x, y, bayer(x, y) < Math.min(0.92, dens) ? K : W);
        }
      }
      // 天面の段差楕円リング
      oval(CX, 59, 36, 10.5, (x, y) => {
        const u = (x - CX) / 36;
        return bayer(x, y) < 0.26 + Math.max(0, u) * 0.32 ? K : W;
      });
      // 中央の金属ガイド円盤
      oval(CX, 58, 17, 6.2, (x, y) => bayer(x, y) < 0.14 ? K : W);
      oval(CX, 58, 8.5, 3.6, K);
    }, 2);

    // 回転する深度ゲージの目盛り印（白い点と印）
    const mx = CX + Math.sin(ang) * 28;
    const my = 60 + Math.cos(ang) * 7;
    if (Math.cos(ang) > -0.25) {
      oval(mx, my, 2.8, 2.0, W);
      px(mx, my, K);
    }

    // 上部中央に差し込まれた細い製図芯ホルダーと芯先
    const sway = Math.sin(ang) * 2.5;
    part(() => {
      // ホルダーの細い軸（右斜め上へ伸びる）
      line(CX, 57, CX + 22 + sway, 17, K, 6);
      line(CX, 57, CX + 22 + sway, 17, W, 2);
      // 金属チャックの節リング
      line(CX + 5, 48, CX + 9, 41, K, 8);
      line(CX + 5, 48, CX + 9, 41, W, 3);
      // 上端ノックキャップ
      oval(CX + 23 + sway, 16, 4.2, 3.0, K);
      px(CX + 22 + sway, 15, W);
    }, 2);

    // 黒鉛粉の艶のきらめき（クリア窓帯＆蓋縁）
    const g1 = Math.sin(ang * 2);
    if (g1 > 0.35) star(CX - 14, 102, Math.round(2 + (g1 - 0.35) * 6));
    const g2 = Math.sin(ang * 2 + 2.2);
    if (g2 > 0.35) star(CX + 18, 104, Math.round(2 + (g2 - 0.35) * 5));
    const g3 = Math.sin(ang + 1.0);
    if (g3 > 0.5) star(CX + 20 + sway, 22, Math.round(2 + (g3 - 0.5) * 6));

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drafting_lead_pointer_mono;
},
function(){
const peacock_feather_crest_mono = (() => {
  // 冠羽が揺れる孔雀の頭飾り　12fps・36コマ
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
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rotOval(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) px(cx + dx, cy + dy, c);
      }
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u;
      const y = ay + (by2 - ay) * u;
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
      for (let i = -ir; i <= ir; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(ir * 0.34));
      for (let j = -k; j <= k; j++) {
        for (let i = -k; i <= k; i++) {
          if (Math.abs(i) + Math.abs(j) <= k + 1) px(cx + i, cy + j, W);
        }
      }
    }, 1);
  }

  // 7本の冠羽配置（中心から左右対称に扇状配置）
  const feathers = [
    { a: -0.78, len: 64, rx: 8.5, ry: 10, lag: 0.0 },
    { a: -0.52, len: 72, rx: 9.2, ry: 11, lag: 0.9 },
    { a: -0.26, len: 79, rx: 9.8, ry: 11.5, lag: 1.8 },
    { a: 0.0, len: 83, rx: 10.5, ry: 12, lag: 2.7 },
    { a: 0.26, len: 79, rx: 9.8, ry: 11.5, lag: 3.6 },
    { a: 0.52, len: 72, rx: 9.2, ry: 11, lag: 4.5 },
    { a: 0.78, len: 64, rx: 8.5, ry: 10, lag: 5.4 }
  ];

  function drawPlume(bx, by0, ang, len, rx, ry, glow) {
    const tipX = bx + Math.sin(ang) * len;
    const tipY = by0 - Math.cos(ang) * len;
    // しなる細軸のベジェ補間点
    const bend = Math.sin(ang) * 14;
    const c1x = bx + Math.sin(ang) * len * 0.35 - bend * 0.45;
    const c1y = by0 - Math.cos(ang) * len * 0.38;
    const c2x = bx + Math.sin(ang) * len * 0.72 + bend * 0.2;
    const c2y = by0 - Math.cos(ang) * len * 0.72;

    // 細軸と白抜き芯
    part(() => {
      let lx = bx, ly = by0;
      for (let i = 1; i <= 22; i++) {
        const u = i / 22, iu = 1 - u;
        const x = iu * iu * iu * bx + 3 * iu * iu * u * c1x + 3 * iu * u * u * c2x + u * u * u * tipX;
        const y = iu * iu * iu * by0 + 3 * iu * iu * u * c1y + 3 * iu * u * u * c2y + u * u * u * tipY;
        seg(lx, ly, x, y, i > 4 && i % 2 === 0 ? W : K, 1.8);
        // 繊細な小羽枝（軸の左右に短く広がるペン画線）
        if (i >= 5 && i <= 18 && i % 2 === 1) {
          const tx = x - lx, ty = y - ly;
          const tl = Math.hypot(tx, ty) || 1;
          const nx = -ty / tl, ny = tx / tl;
          const blen = 3 + Math.sin((i / 22) * Math.PI) * 5;
          seg(x, y, x + nx * blen - tx * 0.4, y + ny * blen - ty * 0.4, K, 1);
          seg(x, y, x - nx * blen - tx * 0.4, y - ny * blen - ty * 0.4, K, 1);
        }
        lx = x; ly = y;
      }
    }, 1);

    // 先端の孔雀羽（版画風の層状眼状紋）
    const nx = Math.cos(ang), ny = Math.sin(ang);
    part(() => {
      // 外側羽縁の細毛
      rotOval(tipX, tipY, rx + 2.2, ry + 2.5, ang, (x, y) => {
        const dx = x - tipX, dy = y - tipY;
        const u = (dx * nx + dy * ny) / (rx + 2);
        const v = (-dx * ny + dy * nx) / (ry + 2);
        const stripe = ((Math.round((u * 5 + v * 4) * 2)) & 1) === 0;
        return stripe || by(x, y) < 0.35 ? K : W;
      });
      // 白い光輪リング
      rotOval(tipX, tipY - Math.cos(ang) * 0.8, rx * 0.82, ry * 0.8, ang, (x, y) => {
        const dx = x - tipX, dy = y - tipY;
        const d = Math.hypot((dx * nx + dy * ny) / rx, (-dx * ny + dy * nx) / ry);
        return d > 0.62 ? W : by(x, y) < 0.58 ? K : W;
      });
      // 中間の網点虹彩
      rotOval(tipX, tipY + Math.cos(ang) * 0.6, rx * 0.6, ry * 0.58, ang, (x, y) => {
        const dx = x - tipX, dy = y - tipY;
        const d = Math.hypot((dx * nx + dy * ny) / (rx * 0.6), (-dx * ny + dy * nx) / (ry * 0.58));
        return by(x, y) < (0.85 - d * 0.35) ? K : W;
      });
      // 濃い中心玉
      rotOval(tipX, tipY + Math.cos(ang) * 1.4, rx * 0.34, ry * 0.34, ang, K);
      // 玉のきらめきハイライト
      const gx = tipX - nx * rx * 0.25 - Math.sin(ang) * 2;
      const gy = tipY - ny * ry * 0.25 - Math.cos(ang) * 2.2;
      disc(gx, gy, glow > 0.55 ? 2.4 : 1.7, glow > 0.55 ? 2.4 : 1.7, W);
    }, 2);

    // 放射状のきらめき線（先端の玉が順番に光る）
    if (glow > 0.45) {
      star(tipX - nx * rx * 0.3, tipY - Math.cos(ang) * ry * 0.72, 4 + glow * 4.5);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const lift = Math.sin(ph) * 2.8;
    const sway = Math.sin(ph - 0.5) * 0.045;
    const cx = 78;
    const baseY = 123 + lift;

    main.fill(0);

    // 冠羽の後ろに添える柔らかな装飾尾リボン（下部の座り）
    part(() => {
      disc(cx, baseY + 2, 24, 10, (x, y) => {
        const u = (x - cx) / 24, v = (y - baseY - 2) / 10;
        const d = u * u + v * v;
        return by(x, y) < 0.28 + d * 0.45 ? K : W;
      });
    }, 2);

    // 各冠羽（外側から先に描いて中央を前面に重ねる）
    const order = [0, 6, 1, 5, 2, 4, 3];
    for (const idx of order) {
      const f = feathers[idx];
      const breathe = Math.sin(ph + f.lag * 0.45) * 0.045;
      const stretch = 1 + Math.sin(ph - idx * 0.2) * 0.025;
      const glow = 0.5 + 0.5 * Math.sin(ph * 2 - f.lag);
      drawPlume(
        cx + Math.sin(f.a) * 10,
        baseY - 4,
        f.a * (1 + Math.sin(ph) * 0.05) + sway + breathe,
        f.len * stretch,
        f.rx,
        f.ry,
        glow
      );
    }

    // 根元の房飾りと帯金具
    part(() => {
      for (let i = -3; i <= 3; i++) {
        seg(cx + i * 3.5, baseY - 2, cx + i * 8, baseY - 17, K, 2.2);
      }
      disc(cx, baseY - 2, 16, 11, (x, y) => {
        const u = (x - cx) / 16, v = (y - baseY + 2) / 11;
        const shade = 0.16 + Math.max(0, u * 0.45 + v * 0.65);
        return by(x, y) < shade ? K : W;
      });
      // 金具風の二重刻線
      seg(cx - 12, baseY - 2, cx + 12, baseY - 2, K, 2);
      seg(cx - 10, baseY + 2, cx + 10, baseY + 2, K, 1.5);
      // 根元中央の宝石玉
      disc(cx, baseY - 6, 4.5, 4.5, W);
      disc(cx, baseY - 6, 2.6, 2.6, K);
      px(cx - 1, baseY - 7, W);
      // 下向きの飾り羽
      disc(cx - 9, baseY + 8, 5, 3, (x, y) => (by(x, y) < 0.5 ? K : W));
      disc(cx + 9, baseY + 8, 5, 3, (x, y) => (by(x, y) < 0.5 ? K : W));
    }, 2);

    // 浮遊する細かな光粒（余白内に収める）
    const s1 = 0.5 + 0.5 * Math.sin(ph);
    const s2 = 0.5 + 0.5 * Math.sin(ph + 2.2);
    star(31, 39 + Math.round(Math.sin(ph + 1) * 3), 2 + s1 * 4.5);
    star(125, 43 + Math.round(Math.cos(ph) * 3), 2 + s2 * 4.5);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peacock_feather_crest_mono;
},
function(){
const polar_hydro_catamaran_mono = (() => {
  // 流氷の間を進む青い調査双胴船　12fps・36コマ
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
    const bob = Math.sin(ph) * 3.0;
    const rock = Math.sin(ph - 0.8) * 1.4;
    const o = Math.round(bob);
    const r = Math.round(rock);

    main.fill(0);

    // 後景の小さな流氷片
    const iceShift = Math.sin(ph) * 2.5;
    part(() => {
      const ix = 16 + Math.round(iceShift);
      poly([[ix, 102], [ix + 10, 91], [ix + 25, 89], [ix + 32, 97], [ix + 28, 105], [ix + 4, 106]], (x, y) => {
        if (y < 95) return W;
        return by(x, y) < 0.25 ? K : W;
      });
      seg(ix + 10, 91, ix + 15, 101, K, 1.5);
      seg(ix + 4, 101, ix + 28, 100, K, 1);
    }, 2);

    // 奥側（左舷）の船体
    part(() => {
      poly([[42, 83 + o], [64, 70 + o - r], [116, 63 + o - r], [123, 71 + o], [66, 87 + o]], (x, y) => {
        return by(x, y) < 0.48 + (y - 68) * 0.01 ? K : W;
      });
    }, 2);

    // 船橋デッキ（白を基調にした甲板）
    part(() => {
      poly([[35, 92 + o], [62, 74 + o - r], [120, 68 + o - r], [129, 77 + o], [99, 98 + o], [43, 101 + o]], (x, y) => {
        const shade = ((x + y) % 9 === 0 && y > 82 + o) ? 0.24 : 0.07;
        return by(x, y) < shade ? K : W;
      });
      // 甲板の横手すり
      seg(45, 90 + o, 67, 76 + o - r, K, 1.5);
      seg(67, 76 + o - r, 114, 71 + o - r, K, 1.5);
    }, 2);

    // 調査船のキャビン（白壁＋濃紺イメージの角窓）
    part(() => {
      // 上部側面（左向きの明るい面）
      poly([[56, 78 + o], [56, 56 + o - r], [95, 50 + o - r], [107, 57 + o - r], [107, 75 + o], [68, 84 + o]], (x, y) => {
        if (x > 91) return by(x, y) < 0.56 ? K : W;
        return by(x, y) < 0.09 ? K : W;
      });
      // 屋根プレート
      poly([[53, 56 + o - r], [77, 45 + o - r], [109, 51 + o - r], [88, 60 + o - r]], (x, y) => {
        return by(x, y) < 0.16 ? K : W;
      });
      // 操舵室の連窓
      poly([[60, 63 + o], [60, 58 + o - r], [82, 54 + o - r], [82, 60 + o]], K);
      seg(67, 56 + o - r, 67, 62 + o, W, 1.5);
      seg(74, 55 + o - r, 74, 61 + o, W, 1.5);
      seg(61, 59 + o, 65, 58 + o, W, 1);
      // 側面小窓（船体側）
      for (let i = 0; i < 3; i++) {
        const wx = 66 + i * 9, wy = 71 + o - i * 1;
        disc(wx, wy, 2.2, 2.2, K);
        px(wx - 1, wy - 1, W);
      }
      // ドア枠
      poly([[94, 76 + o], [94, 60 + o - r], [101, 59 + o - r], [101, 74 + o]], (x, y) => ((y & 1) ? K : W));
      seg(94, 60 + o - r, 101, 59 + o - r, K, 1.5);
    }, 2);

    // マスト＆回転する白いレーダードーム
    const mx = 81, my = 49 + o - r;
    part(() => {
      seg(mx, my, mx, my - 19, K, 3);
      seg(mx - 6, my - 9, mx + 6, my - 9, K, 2);
      // レーダー台座
      poly([[mx - 7, my - 15], [mx + 7, my - 15], [mx + 5, my - 10], [mx - 5, my - 10]], K);
      // 白い丸レーダードーム
      disc(mx, my - 21, 9, 8.5, (x, y) => {
        const u = (x - mx) / 9, v = (y - (my - 21)) / 8.5;
        return by(x, y) < 0.08 + Math.max(0, u * 0.4 + v * 0.5) * 0.55 ? K : W;
      });
      // くるくる回るレーダーの筋（角度に応じて表裏を周回）
      const rad = ph * 2;
      const sx = Math.sin(rad) * 8.2;
      if (Math.cos(rad) >= -0.25) {
        seg(mx + sx, my - 28, mx + sx, my - 14, K, 2);
      }
      // ドーム横の回転バー
      const bx2 = Math.cos(rad) * 14;
      seg(mx - bx2, my - 14, mx + bx2, my - 14, K, 2.2);
      disc(mx + bx2, my - 14, 2.2, 2.2, W);
      // てっぺんの点滅航法灯
      const lamp = Math.sin(ph * 2) > 0.25;
      disc(mx, my - 32, lamp ? 3.2 : 2, lamp ? 3.2 : 2, lamp ? W : K);
      if (lamp) {
        seg(mx - 7, my - 32, mx + 7, my - 32, K, 1);
        seg(mx, my - 39, mx, my - 26, K, 1);
      }
    }, 2);

    // 手前側（右舷）の青い主船体（双胴の象徴）
    part(() => {
      // 上縁の白い舷側ライン
      poly([[29, 102 + o], [43, 94 + o], [111, 80 + o], [134, 83 + o], [123, 93 + o], [44, 111 + o]], (x, y) => {
        return by(x, y) < 0.2 ? K : W;
      });
      // 船体の濃いハッチング下部（水面を切り裂く鋭い船首）
      poly([[27, 104 + o], [44, 109 + o], [124, 91 + o], [134, 84 + o], [126, 102 + o], [46, 120 + o]], (x, y) => {
        const hatch = (((x + y * 2) % 5) === 0);
        return (y > 103 + o || hatch) ? (by(x, y) < 0.72 ? K : W) : (by(x, y) < 0.45 ? K : W);
      });
      // 喫水線の白抜きハイライト筋
      seg(36, 105 + o, 126, 86 + o, W, 2);
      // 観測番号ストライプ
      seg(55, 108 + o, 67, 105 + o, W, 1.5);
      seg(74, 104 + o, 83, 102 + o, W, 1.5);
    }, 2);

    // 手前右下の流氷片
    part(() => {
      const ix = 99 - Math.round(iceShift * 0.8);
      poly([[ix, 114], [ix + 12, 102], [ix + 29, 104], [ix + 37, 112], [ix + 26, 119], [ix + 6, 118]], (x, y) => {
        if (y < 110) return W;
        return by(x, y) < 0.34 ? K : W;
      });
      seg(ix + 12, 102, ix + 19, 114, K, 1.5);
    }, 2);

    // 船首から流れる白波・穏やかな波紋の帯（ループ移動）
    part(() => {
      for (let w = 0; w < 3; w++) {
        const baseY = 114 + w * 9;
        for (let x = 16; x <= 136; x += 2) {
          const waveY = baseY + Math.sin(x * 0.12 - ph * 2 + w * 1.9) * (2.6 + w * 0.5);
          if (w === 0 && x < 42) {
            disc(x, waveY - 3, 2.2, 1.8, W);
          }
          const gap = ((x + Math.round(t * 2.5) + w * 11) % 18) < 13;
          if (gap) seg(x, waveY, x + 2, waveY, w === 1 ? K : W, w === 0 ? 3 : 2.2);
        }
      }
      // 船首が蹴る白飛沫
      for (let i = 0; i < 4; i++) {
        const p = (t / FRAMES + i * 0.25) % 1;
        const sx = 32 - p * 16;
        const sy = 104 - Math.sin(p * Math.PI) * 12 + i;
        if (p < 0.85) disc(sx, sy, 3.2 - p * 2, 2.8 - p * 1.8, W);
      }
    }, 1);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polar_hydro_catamaran_mono;
}
]);
