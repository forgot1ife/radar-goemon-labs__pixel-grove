window.pixelBatch("7181-mono",[
function(){
const crystal_ice_cave_glow_mono = (() => {
  // 青い氷が透き通る氷河洞窟内　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const bgBuf = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      const c = Math.max(1, Math.floor(r * 0.3));
      rect(cx - c, cy - c, c * 2 + 1, c * 2 + 1, W);
    }, 1);
  }

  const cx = 78, cy = 85, baseY = 133;
  function inArch(x, y) {
    if (y > baseY) return false;
    if (y >= 78) {
      const taper = (y - 78) / 55;
      return Math.abs(x - cx) <= 62 - Math.pow(taper, 3) * 8;
    }
    const u = (x - cx) / 62, v = (y - 78) / 57;
    return u * u + v * v <= 1;
  }

  // 洞窟幾何情報をキャッシュして各フレームを高速化
  const archMask = new Uint8Array(N * N);
  const fIdx = [], fY = [], fRef = [], fBase = [], fBay = [], fDash = [];
  const wIdx = [], wNorm = [], wBase = [], wBay = [], wSpark = [], wRib = [];

  for (let y = 19; y <= 134; y++) {
    for (let x = 15; x <= 141; x++) {
      if (!inArch(x, y)) continue;
      const i = y * N + x;
      archMask[i] = 1;
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy * 1.15);
      if (y >= 106) {
        const fd = (y - 106) / 28;
        fIdx.push(i);
        fY.push(y);
        fRef.push(Math.exp(-Math.pow(dx / (18 + fd * 23), 2)));
        fBase.push(0.22 - fd * 0.24);
        fBay.push(bayer(x, y));
        fDash.push((x + y * 2) % 7 === 0 ? 1 : 0);
      } else if (dist < 18) {
        bgBuf[i] = W;
      } else {
        const norm = dist / 64;
        const rib = Math.sin(norm * 23);
        const facet = Math.sin(Math.atan2(dy, dx) * 9 + norm * 3) * 0.05;
        wIdx.push(i);
        wNorm.push(norm);
        wBase.push((1 - Math.min(1, norm * 0.98)) * 0.88 + 0.04 + rib * 0.09 + facet);
        wBay.push(bayer(x, y));
        wSpark.push((x * 2 - y) % 15 === 0 && norm < 0.9 ? 1 : 0);
        wRib.push(norm > 0.35 && rib < -0.82 && norm < 0.95 ? 1 : 0);
      }
    }
  }
  // 外輪郭3pxを事前焼き付け
  for (let y = 16; y <= 137; y++) {
    for (let x = 12; x <= 144; x++) {
      const i = y * N + x;
      if (archMask[i]) continue;
      for (let k = 1; k <= 3; k++) {
        if (archMask[i - k] || archMask[i + k] || archMask[i - k * N] || archMask[i + k * N]) {
          bgBuf[i] = K;
          break;
        }
      }
    }
  }

  // 静的な氷柱・結晶氷塊・外周ハイライト弧をオーバーレイとして事前生成
  const fgBuf = new Uint32Array(N * N);
  cur = fgBuf;
  for (const [ix, iy, len] of [
    [34, 51, 21], [46, 39, 16], [60, 30, 14], [76, 28, 19],
    [94, 30, 14], [108, 39, 18], [120, 51, 16]
  ]) {
    for (let k = 0; k < len; k++) {
      const w = Math.max(0, 1 - k / len) * 4.8;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (Math.abs(dx) <= w) px(ix + dx, iy + k, dx < 0 ? W : (dx === 0 && k < len - 3 && bayer(ix, iy + k) >= 0.3) ? W : K);
      }
    }
    px(ix, iy + len - 1, W);
  }
  for (const [a, b, c] of [
    [[25, 129], [34, 101], [46, 129]], [[41, 131], [50, 110], [60, 131]],
    [[98, 131], [110, 105], [121, 131]], [[112, 129], [124, 96], [133, 129]]
  ]) {
    for (let y = b[1]; y <= a[1]; y++) {
      const u = (y - b[1]) / (a[1] - b[1]);
      const xL = Math.round(b[0] + (a[0] - b[0]) * u);
      const xR = Math.round(b[0] + (c[0] - b[0]) * u);
      for (let x = xL; x <= xR; x++) {
        px(x, y, x < b[0] ? (bayer(x, y) < 0.22 ? K : W) : x === b[0] ? W : (bayer(x, y) < 0.8 ? K : W));
      }
    }
    line(b[0], b[1], b[0] - 2, b[1] + 11, W, 2);
  }
  for (let a = 0; a <= 36; a++) {
    const ang = Math.PI * 1.1 + (a / 36) * Math.PI * 0.8;
    rect(Math.round(cx + Math.cos(ang) * 56), Math.round(78 + Math.sin(ang) * 51), 2, 2, W);
  }
  const fgIdx = [], fgCol = [];
  for (let i = 0; i < fgBuf.length; i++) if (fgBuf[i]) { fgIdx.push(i); fgCol.push(fgBuf[i]); }
  cur = main;

  const tw = [[2, 44, 60], [12, 106, 55], [22, 78, 44], [32, 55, 89], [40, 110, 94]];

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t);
    main.set(bgBuf);
    cur = main;

    for (let p = 0; p < wIdx.length; p++) {
      const i = wIdx[p];
      if (wRib[p]) { main[i] = K; continue; }
      const n = wNorm[p];
      const lum = wBase[p] + Math.sin(n * 11 - t * 2) * 0.08 + (1 - n) * pulse * 0.12;
      main[i] = lum > 0.82 ? W : lum < 0.22 ? (wSpark[p] ? W : K) : wBay[p] < (1 - lum) * 0.94 ? K : W;
    }
    for (let p = 0; p < fIdx.length; p++) {
      const i = fIdx[p];
      const lum = fBase[p] + fRef[p] * (0.64 + pulse * 0.16) + Math.sin(fY[p] * 0.52 - t * 2) * 0.1;
      main[i] = lum > 0.72 ? W : lum < 0.26 ? (fDash[p] ? W : K) : fBay[p] < (1 - lum) * 0.92 ? K : W;
    }
    for (let p = 0; p < fgIdx.length; p++) main[fgIdx[p]] = fgCol[p];

    const rayOff = Math.round(Math.sin(t) * 4.5);
    for (let k = 0; k < 28; k += 2) {
      const u = k / 28;
      const rx = Math.round(cx - 9 + rayOff + u * 25);
      const ry = Math.round(cy + u * 34);
      if (archMask[ry * N + rx]) rect(rx, ry, 2, 2, W);
    }
    const refY = 115 + Math.round(Math.sin(t) * 3.5);
    line(67, refY, 89, refY, W, 2);
    line(71, refY + 9, 85, refY + 9, W, 2);
    for (let i = 0; i < 3; i++) {
      const phase = ((f + i * 16) % 48) / 48;
      const mx = Math.round(cx + Math.sin(phase * Math.PI * 2 + i * 2) * 11);
      const my = Math.round(103 - phase * 44);
      if (archMask[my * N + mx]) rect(mx, my, 2, 2, W);
    }
    for (const [at, tx, ty] of tw) {
      const p = (f - at + 48) % 48;
      if (p < 9) {
        const r = [0, 2, 4, 6, 5, 3, 2, 0, 0][p];
        if (r >= 2) star(tx, ty, r);
      }
    }
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_ice_cave_glow_mono;
},
function(){
const giant_bubble_hoop_play_mono = (() => {
  // 大輪で作る巨大シャボン玉遊び　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function miniBubble(cx, cy, r, t, phase) {
    part(() => {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const u = (x - cx) / r, v = (y - cy) / r;
          const d = Math.hypot(u, v);
          if (d > 1) continue;
          if (d > 0.72) {
            const wave = Math.sin(Math.atan2(v, u) * 3 + t + phase);
            px(x, y, wave > 0.15 ? W : bayer(x, y) < 0.58 ? K : W);
          } else {
            px(x, y, W);
          }
        }
      }
      oval(cx - r * 0.36, cy - r * 0.36, Math.max(1.2, r * 0.22), Math.max(1.0, r * 0.18), W);
      line(cx - r * 0.65, cy - r * 0.1, cx - r * 0.55, cy - r * 0.45, K, 1);
    }, 2);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const wobbleX = Math.sin(t * 2) * 3.5;
    const wobbleY = Math.cos(t * 2) * 3.2;
    const floatY = Math.sin(t) * 4.0;

    // 巨大シャボン玉（右上へぷかぷか膨らむ）
    const bx = 92 + Math.cos(t) * 1.8;
    const by = 62 + floatY;
    const rx = 42 + wobbleX;
    const ry = 38 + wobbleY;

    part(() => {
      // 輪っか棒に繋がる首膜
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        const nx = 50 + (bx - 50) * u * 0.56;
        const ny = 96 + (by - 96) * u * 0.56;
        oval(nx, ny, 16 + u * 11, 12 + u * 9, (x, y) => bayer(x, y) < 0.18 ? K : W);
      }

      // 巨大シャボン玉本体（繊細な白抜け＋渦巻く網点と斜線バンドで虹光沢を暗示）
      for (let y = Math.floor(by - ry - 1); y <= Math.ceil(by + ry + 1); y++) {
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x++) {
          const u = (x - bx) / rx, v = (y - by) / ry;
          const r2 = u * u + v * v;
          if (r2 > 1) continue;
          const r = Math.sqrt(r2);
          const ang = Math.atan2(v, u);

          if (r > 0.68) {
            // 外周のシャボン膜：流れるリボン状の明暗波
            const flow = Math.sin(ang * 3 + t * 2 + r * 4.2);
            const band = (flow + 1) * 0.5;
            if (band > 0.68) px(x, y, W);
            else if (band < 0.24) px(x, y, ((x + y) % 3 === 0) ? W : K);
            else px(x, y, bayer(x, y) < (1 - band) * 0.68 ? K : W);
          } else {
            // 内側：透き通った白ベースに斜めへ流れる虹膜リボン
            const swirl = Math.sin(u * 2.8 + v * 2.3 - t * 2);
            if (swirl > 0.62) {
              px(x, y, bayer(x, y) < 0.34 ? K : W);
            } else if (r > 0.54 && swirl < -0.5) {
              px(x, y, bayer(x, y) < 0.2 ? K : W);
            } else {
              px(x, y, W);
            }
          }
        }
      }

      // 左上の大きなツヤ弧（くっきり白＋内側細縁）
      for (let i = 0; i <= 28; i++) {
        const a = Math.PI * 0.92 + (i / 28) * Math.PI * 0.48;
        const hx = bx + Math.cos(a) * (rx * 0.72);
        const hy = by + Math.sin(a) * (ry * 0.72);
        const sz = i > 5 && i < 23 ? 3.8 : 2.2;
        oval(hx, hy, sz, sz, W);
      }
      // 光沢弧の輪郭を少し締める細線（虹膜と分離して透明感アップ）
      for (let i = 4; i <= 24; i++) {
        const a = Math.PI * 0.95 + (i / 28) * Math.PI * 0.42;
        px(bx + Math.cos(a) * (rx * 0.72 + 4.5), by + Math.sin(a) * (ry * 0.72 + 4.5), K);
      }
      // 左上の楕円ツヤ粒
      oval(bx - rx * 0.28, by - ry * 0.66, 4.8, 3.0, W);
      // 右下の反射ハイライト弧
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * 0.1 + (i / 14) * Math.PI * 0.28;
        oval(bx + Math.cos(a) * (rx * 0.76), by + Math.sin(a) * (ry * 0.76), 1.6, 1.6, W);
      }
    }, 3);

    // 青い大きな輪っか棒（濃いインク調＋白ツヤ弧）
    part(() => {
      // 持ち手（溝付きグリップ）
      line(22, 134, 46, 110, K, 8);
      line(21, 132, 44, 109, W, 2);
      oval(21, 134, 5.2, 5.2, K);
      oval(19, 132, 1.8, 1.8, W);
      for (let k = 0; k < 4; k++) {
        line(26 + k * 5, 129 - k * 5, 29 + k * 5, 132 - k * 5, W, 1);
      }

      // 大きな楕円フープ
      const hx = 55, hy = 89, hrx = 14.5, hry = 24.5;
      const tilt = -0.35;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const lx = Math.cos(a) * hrx, ly = Math.sin(a) * hry;
        const wx = hx + lx * ct - ly * st;
        const wy = hy + lx * st + ly * ct;
        const lit = ly < -9 || lx < -5;
        oval(wx, wy, 4.4, 4.4, lit ? (x, y) => bayer(x, y) < 0.36 ? K : W : K);
      }
      // 輪っか左上の白ツヤ筋
      for (let i = 26; i < 46; i++) {
        const a = (i / 72) * Math.PI * 2;
        const lx = Math.cos(a) * hrx, ly = Math.sin(a) * hry;
        oval(hx + lx * ct - ly * st, hy + lx * st + ly * ct, 1.3, 1.3, W);
      }
    }, 3);

    // ぷかぷか浮く小さなシャボン玉2個
    miniBubble(30, 44 + Math.sin(t + 1.2) * 5.0, 10, t, 1.0);
    miniBubble(120, 114 + Math.cos(t + 0.5) * 4.5, 8.2, -t, 2.4);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giant_bubble_hoop_play_mono;
},
function(){
const wooden_lint_comb_sweater_mono = (() => {
  // 毛玉を梳かす小さな木製ニットくし　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function roundRect(x, y, w, h, r, fn) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i - 0.5 : i >= w - r ? i - (w - r) + 0.5 : 0;
        const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
        if (dx * dx + dy * dy <= r * r) {
          px(x + i, y + j, typeof fn === "function" ? fn(i, j, w, h) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function puff(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r * 0.86, W);
      oval(cx + r * 0.25, cy + r * 0.25, r * 0.45, r * 0.35, (x, y) => bayer(x, y) < 0.35 ? K : W);
    }, 2);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const sweepX = Math.sin(t) * 9.5;
    const sweepY = Math.abs(Math.sin(t)) * 2.4;
    const shineU = (f % 24) / 24;

    // ふんわり編み目のニットセーター布片（リブ＋V字ステッチ模様）
    part(() => {
      roundRect(22, 92, 112, 37, 14, (i, j) => {
        if (j >= 30) return K;
        if (j <= 3) return W;
        // 縦リブ編みとV字ニット模様
        const rib = (i % 12) < 6;
        const phase = i % 6;
        const chevron = ((j + phase) % 7 === 0 && phase < 3) || ((j + (5 - phase)) % 7 === 0 && phase >= 3);
        if (chevron) return rib ? K : (bayer(i, j) < 0.72 ? K : W);
        return bayer(i, j) < (rib ? 0.56 : 0.34) ? K : W;
      });
      for (let x = 35; x <= 120; x += 6) rect(x, 94, 3, 2, W);
    }, 3);

    // 布の上にまだ残っている小さな白い毛玉
    puff(38, 106, 4.3);
    puff(114, 108, 3.8);

    // 木製ニットくし（丸みのある木柄）
    const cx = 78 + sweepX;
    const cy = 65 + sweepY;
    part(() => {
      for (let y = -30; y <= 7; y++) {
        const u = (y + 30) / 37;
        const hw = u < 0.55
          ? 38 * Math.sin(Math.pow(u / 0.55, 0.72) * Math.PI * 0.5)
          : 38 - (u - 0.55) * 25;
        for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
          if (Math.abs(x) > hw) continue;
          const grain = Math.sin(y * 0.4 + Math.sin(x * 0.11) * 1.4);
          const shade = 0.14 + u * 0.52 + (x / 46) * 0.16;
          if (y < -18 && x < 12 && grain < 0.78) px(cx + x, cy + y, W);
          else if (grain > 0.86) px(cx + x, cy + y, K);
          else if (shade > 0.72) px(cx + x, cy + y, K);
          else px(cx + x, cy + y, bayer(Math.round(cx + x), Math.round(cy + y)) < shade ? K : W);
        }
      }
      // 木柄の上部ツヤ線
      for (let x = -18; x <= 14; x++) {
        rect(Math.round(cx + x), Math.round(cy - 23 + Math.abs(x) * 0.16), 1, 2, W);
      }
      // 吊り紐用の丸穴
      oval(cx + 22, cy - 11, 4.2, 4.2, K);
      px(cx + 21, cy - 12, W);
      // 金属リベット留め具2つ
      for (const rx of [-16, 16]) {
        oval(cx + rx, cy + 2, 3.2, 3.2, K);
        oval(cx + rx - 0.5, cy + 1.5, 1.5, 1.5, W);
      }
    }, 3);

    // 先端の細かな真鍮メッシュ刃ヘッド
    part(() => {
      const mx = Math.round(cx - 44);
      const my = Math.round(cy + 7);
      roundRect(mx, my, 88, 20, 5, (i, j) => {
        const shine = Math.abs(i / 88 - shineU) < 0.1;
        if (shine && j > 1 && j < 18) return W;
        if (j <= 2) return W;
        if (j >= 17) return K;
        // 細かなクロス網目刃
        const mesh = ((i + j) % 4 === 0) || ((i - j + 120) % 4 === 0);
        if (j > 12) return mesh ? K : W;
        return mesh ? K : W;
      });
      // 下端の細かな櫛歯
      for (let i = 5; i <= 82; i += 4) {
        rect(mx + i, my + 20, 2, 4, K);
        px(mx + i, my + 20, W);
      }
    }, 3);

    // 浮き上がる白い毛玉3つ
    const lints = [
      { ph: 0, x0: 57, y0: 94, dir: -1 },
      { ph: 16, x0: 83, y0: 96, dir: 1 },
      { ph: 32, x0: 102, y0: 94, dir: 1 }
    ];
    for (const ln of lints) {
      const u = ((f + ln.ph) % 48) / 48;
      if (u < 0.65) {
        const p = u / 0.65;
        const lx = ln.x0 + ln.dir * p * 23 + Math.sin(p * Math.PI * 2) * 3.0;
        const ly = ln.y0 - Math.sin(p * Math.PI) * 21 - p * 7;
        const lr = p > 0.8 ? 2.6 : 4.2 - p * 0.8;
        puff(lx, ly, lr);
      }
    }

    // さらりと撫でるスピード線
    if (Math.abs(Math.cos(t)) > 0.42) {
      const dir = Math.cos(t) > 0 ? -1 : 1;
      const sx = cx + dir * 50;
      part(() => {
        line(sx, cy + 14, sx + dir * 7, cy + 14, W, 2);
        line(sx + dir * 3, cy + 22, sx + dir * 10, cy + 22, W, 2);
      }, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_lint_comb_sweater_mono;
},
function(){
const stained_glass_owl_kin_mono = (() => {
  // 色ガラスの羽を持つフクロウ精　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // ステンドグラス羽根の模様モード (0: 白明るめ, 1: 網点ミドル, 2: 黒ハッチ暗め)
  function glassFill(x, y, mode, shim) {
    if (shim) return W;
    if (mode === 0) return bayer(x, y) < 0.14 ? K : W;
    if (mode === 1) return bayer(x, y) < 0.44 ? K : W;
    return ((x - y) % 5 === 0) ? W : K;
  }

  function pane(cx, cy, rx, ry, mode, shim) {
    part(() => {
      oval(cx, cy, rx, ry, (x, y) => glassFill(x, y, mode, shim));
      // ガラスの艶ハイライト粒
      oval(cx - rx * 0.36, cy - ry * 0.36, Math.max(1.2, rx * 0.18), Math.max(1.0, ry * 0.16), W);
    }, 3);
  }

  function featherPane(cx, cy, len, wid, ang, mode, shim) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let j = -Math.ceil(len); j <= Math.ceil(len); j += 0.75) {
        const t = j / len;
        if (Math.abs(t) > 1) continue;
        const w = wid * Math.sin(Math.pow((t + 1) / 2, 0.78) * Math.PI);
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i += 0.75) {
          if (Math.abs(i) > w) continue;
          const x = Math.round(cx + j * ca - i * sa);
          const y = Math.round(cy + j * sa + i * ca);
          px(x, y, glassFill(x, y, mode, shim));
        }
      }
      // 羽根中央のツヤ筋
      const gx = cx + ca * -len * 0.35 - sa * -wid * 0.25;
      const gy = cy + sa * -len * 0.35 + ca * -wid * 0.25;
      oval(gx, gy, 1.8, 1.4, W);
    }, 3);
  }

  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      rect(cx - 1, cy - 1, 3, 3, W);
    }, 1);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 3.4;
    const flap = Math.sin(t - 0.7) * 4.5;
    const blink = (f >= 12 && f <= 16) || (f >= 38 && f <= 41);
    const shimmerBand = (f / 48) * 6;
    const cx = 78, cy = 78 + bob;

    // 尾羽（下端のステンドガラス羽根3枚）
    for (const [ox, mode, si] of [[-12, 1, 0], [0, 2, 1], [12, 0, 2]]) {
      featherPane(cx + ox, cy + 39, 13.5, 6.8, Math.PI / 2, mode, Math.abs(si - shimmerBand % 3) < 0.7);
    }

    // 翼（左右に扇状に広がる色ガラス羽根）
    for (const sgn of [-1, 1]) {
      const wx = cx + sgn * 35;
      const wy = cy + 2 + flap;
      const baseTilt = sgn > 0 ? 0 : Math.PI;
      featherPane(wx + sgn * 12, wy - 10, 17.5, 8.8, baseTilt + sgn * -0.35, 1, Math.abs(1 - shimmerBand % 3) < 0.65);
      featherPane(wx + sgn * 13, wy + 4, 16.5, 8.2, baseTilt + sgn * 0.15, 0, Math.abs(2 - shimmerBand % 3) < 0.65);
      featherPane(wx + sgn * 9, wy + 17, 14.2, 7.2, baseTilt + sgn * 0.65, 2, Math.abs(0 - shimmerBand % 3) < 0.65);
      pane(wx - sgn * 1, wy - 3, 10, 12.8, sgn < 0 ? 2 : 1, false);
    }

    // 小さな爪足
    for (const sgn of [-1, 1]) {
      part(() => {
        rect(cx + sgn * 14 - 4, cy + 41, 9, 7, W);
        line(cx + sgn * 14 - 2, cy + 42, cx + sgn * 14 - 2, cy + 47, K, 1);
        line(cx + sgn * 14 + 2, cy + 42, cx + sgn * 14 + 2, cy + 47, K, 1);
      }, 2);
    }

    // 丸いフクロウの胴体ベース（鉛線ブラックフレーム）
    part(() => {
      oval(cx, cy + 4, 36, 39, K);
    }, 3);

    // お腹の鱗状ステンドガラス羽根モザイク
    const rows = [
      { y: cy + 12, xs: [-18, 0, 18], modes: [0, 2, 1] },
      { y: cy + 25, xs: [-11, 11], modes: [1, 0] },
      { y: cy + 35, xs: [0], modes: [2] }
    ];
    for (let r = 0; r < rows.length; r++) {
      for (let i = 0; i < rows[r].xs.length; i++) {
        const shim = Math.abs((r + i) - shimmerBand % 4) < 0.65;
        pane(cx + rows[r].xs[i], rows[r].y, 11, 9.6, rows[r].modes[i], shim);
      }
    }

    // 耳羽（ぴょこんと立つステンド三角）
    for (const sgn of [-1, 1]) {
      part(() => {
        for (let j = 0; j < 18; j++) {
          const w = Math.max(2, 11.5 - j * 0.6);
          for (let dx = -Math.floor(w); dx <= Math.floor(w); dx++) {
            const mode = sgn < 0 ? (j < 9 ? 0 : 2) : (j < 9 ? 1 : 2);
            px(cx + sgn * (23 + j * 0.4) + dx, cy - 28 - j, glassFill(Math.round(cx + dx), Math.round(cy - j), mode, false));
          }
        }
        oval(cx + sgn * 27, cy - 39, 1.8, 1.8, W);
      }, 3);
    }

    // 頭部・顔面の鉛線パネル
    part(() => {
      oval(cx, cy - 14, 31.5, 24.5, (x, y) => bayer(x, y) < 0.36 ? K : W);
      // 眉のステンド冠装飾（白い弧がくっきり）
      line(cx - 25, cy - 23, cx, cy - 32, W, 4);
      line(cx, cy - 32, cx + 25, cy - 23, W, 4);
      line(cx - 25, cy - 20, cx, cy - 29, K, 2);
      line(cx, cy - 29, cx + 25, cy - 20, K, 2);
    }, 3);

    // 大きな金色の瞳（ぱちくり瞬き）
    for (const sgn of [-1, 1]) {
      const ex = cx + sgn * 14.2;
      const ey = cy - 12;
      part(() => {
        oval(ex, ey, 11.8, 11.4, W);
        if (blink) {
          oval(ex, ey, 11.4, 11.0, (x, y) => bayer(x, y) < 0.25 ? K : W);
          line(ex - 7, ey, ex, ey + 3.5, K, 3);
          line(ex, ey + 3.5, ex + 7, ey, K, 3);
        } else {
          // 瞳孔と大きなキラキラ星ハイライト
          oval(ex + sgn * 0.8, ey + 0.5, 5.2, 5.8, K);
          oval(ex - 3.0, ey - 3.2, 2.8, 2.8, W);
          oval(ex + 2.8, ey + 3.0, 1.4, 1.4, W);
        }
      }, 3);
    }

    // ひし形クチバシ
    part(() => {
      for (let j = -5; j <= 7; j++) {
        const w = Math.max(0, 5.6 - Math.abs(j) * 0.82);
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
          if (Math.abs(i) <= w) px(cx + i, cy - 2 + j, i <= 0 ? W : K);
        }
      }
    }, 2);

    // 周囲を舞う魔導の光粒
    const mx1 = Math.round(23 + Math.cos(t) * 6);
    const my1 = Math.round(41 + Math.sin(t * 2) * 8);
    if (f % 16 < 10) star(mx1, my1, f % 16 < 5 ? 5 : 3);
    const mx2 = Math.round(133 + Math.sin(t) * 6);
    const my2 = Math.round(46 + Math.cos(t * 2) * 8);
    if ((f + 8) % 16 < 10) star(mx2, my2, (f + 8) % 16 < 5 ? 5 : 3);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_owl_kin_mono;
},
function(){
const wooden_nut_boat_candle_mono = (() => {
  // くるみ殻に灯る小さな浮き蝋燭　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 3.2;
    const tilt = Math.sin(t - 0.5) * 0.08;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const cx = 78, boatY = 90 + bob;

    function bt(u, v) {
      return [cx + u * ct - v * st, boatY + u * st + v * ct];
    }

    // 青い水紋パッチ（濃いインク＋水平波紋＋白く光る炎の映り込み）
    part(() => {
      const wx = 78, wy = 108, wrx = 59, wry = 26;
      oval(wx, wy, wrx, wry, (x, y) => {
        const u = (x - wx) / wrx, v = (y - wy) / wry;
        const r = Math.hypot(u, v);
        // 広がる同心円波紋リング（くっきり白抜け）
        const ring = Math.sin(r * 14 - t * 2);
        if (ring > 0.72 && r > 0.45 && r < 0.94) return W;
        // 水面中央の炎照り返し（点描でふわり）
        const glow = Math.exp(-Math.pow(u * 2.5, 2) - Math.pow((v - 0.35) * 2.3, 2));
        if (glow > 0.42 && bayer(x, y) > 0.36) return W;
        // 外側は濃い水平木版波線
        const shade = 0.48 + r * 0.42 + v * 0.1;
        if (y % 4 === 0 && r > 0.55) return W;
        return bayer(x, y) < shade ? K : W;
      });
      // 手前水面のきらきら白ドット
      const gx = 46 + Math.round(Math.sin(t) * 7);
      rect(gx, 119, 5, 2, W);
      rect(110 - Math.round(Math.cos(t) * 5), 116, 4, 2, W);
    }, 3);

    // くるみの殻舟（ゴツゴツの凹凸リブを木版彫りで表現）
    part(() => {
      for (let v = -4; v <= 30; v += 0.75) {
        const hr = Math.max(0, (v + 4) / 34);
        const halfW = 45 * Math.sqrt(Math.max(0, 1 - Math.pow(hr, 1.85)));
        for (let u = -halfW; u <= halfW; u += 0.75) {
          const [wx, wy] = bt(u, v);
          const ridge = Math.sin(u * 0.27 + Math.sin(v * 0.17) * 1.4);
          const shade = 0.24 + (u / 52) * 0.25 + hr * 0.48 - ridge * 0.22;
          if (ridge > 0.72 && hr < 0.7 && u < 18) px(wx, wy, W);
          else if (ridge < -0.58 || shade > 0.78) px(wx, wy, K);
          else px(wx, wy, bayer(Math.round(wx), Math.round(wy)) < shade ? K : W);
        }
      }
      // くるみ殻の縁の白いハイライトと反り上がった舟首・舟尾
      for (let u = -43; u <= 43; u += 0.75) {
        const lift = Math.pow(Math.abs(u) / 43, 2.2) * 7.5;
        const [wx, wy] = bt(u, -2.5 - lift + Math.sin(u * 0.08) * 1.1);
        oval(wx, wy, 1.8, 1.4, u < 10 ? W : (x, y) => bayer(x, y) < 0.45 ? K : W);
        px(wx, wy + 2, K);
      }
      // 水際しぶき
      oval(cx - 44, boatY + 9, 2.2, 1.6, W);
      oval(cx + 44, boatY + 9, 2.2, 1.6, W);
    }, 3);

    // 殻の中に注がれた滑らかな白い蝋
    part(() => {
      for (let v = -15; v <= 6; v += 0.75) {
        for (let u = -38; u <= 38; u += 0.75) {
          const e = (u * u) / (38 * 38) + ((v + 4.5) * (v + 4.5)) / (11 * 11);
          if (e > 1) continue;
          const [wx, wy] = bt(u, v);
          const shade = Math.max(0, (u / 45) * 0.14 + ((v + 4.5) / 14) * 0.18);
          px(wx, wy, bayer(Math.round(wx), Math.round(wy)) < shade ? K : W);
        }
      }
      // 小さな蝋の柱（可愛い芯台）
      const [px0, py0] = bt(0, -11);
      oval(px0, py0, 10.5, 11.8, (x, y) => {
        const u = (x - px0) / 10.5;
        if (u < 0.3) return W;
        return bayer(x, y) < (u - 0.1) * 0.5 ? K : W;
      });
      // とろり垂れた蝋のしずく
      const [dx, dy] = bt(-7.5, -7);
      oval(dx, dy, 3.0, 5.2, W);
      // 黒い芯
      const [wkx, wky] = bt(0, -24);
      line(wkx, wky + 5, wkx, wky - 4, K, 3);
    }, 3);

    // 揺らめく小さな炎（黒太縁＋眩しく白く輝く内芯）
    const sway = Math.sin(t * 2 + 0.4) * 3.0;
    const flickH = 27 + Math.sin(t * 3) * 3.6 + Math.cos(t * 5) * 1.4;
    const [fx0, fy0] = bt(0, -30);
    part(() => {
      for (let j = 0; j <= flickH; j += 0.75) {
        const u = j / flickH;
        const w = 10.8 * Math.sin(Math.pow(u, 0.58) * Math.PI);
        const cxF = fx0 + sway * Math.pow(u, 1.5);
        const cyF = fy0 - j;
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
          if (Math.abs(i) > w) continue;
          const d = Math.abs(i) / (w || 1);
          // 内芯は眩しい白、外縁に繊細な網点ハロー
          if (u < 0.74 && d < 0.68) px(cxF + i, cyF, W);
          else px(cxF + i, cyF, bayer(Math.round(cxF + i), Math.round(cyF)) < 0.45 ? K : W);
        }
      }
      // 炎の先端から跳ねる小さな火の粉粒
      const spY = fy0 - flickH - 6 - ((f % 16) * 1.0);
      if (f % 16 < 10 && spY > 8) {
        oval(fx0 + sway + Math.sin(f * 0.6) * 3.5, spY, 2.0, 2.0, W);
      }
    }, 3);

    // 炎の周りに漂う小さな光粒
    const p1 = (f % 24) / 24;
    if (p1 < 0.72) {
      part(() => { oval(fx0 - 19 - Math.sin(t) * 3.5, fy0 - 9 - p1 * 16, 1.8, 1.8, W); }, 1);
    }
    const p2 = ((f + 12) % 24) / 24;
    if (p2 < 0.72) {
      part(() => { oval(fx0 + 19 + Math.cos(t) * 3.5, fy0 - 7 - p2 * 16, 1.8, 1.8, W); }, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_nut_boat_candle_mono;
},
function(){
const perforated_ticket_roll_mono = (() => {
  // ミシン目入りのロール回数券 12fps・48コマ
  const N = 156, P = 48;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    const v = ((x * dx + y * dy) % gap + gap) % gap;
    return v < w;
  }
  function xhatch(x, y, gap) {
    return hatch(x, y, gap, 1, 1, 1) || hatch(x, y, gap, 1, -1, 1);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pxFn(x, y, fn) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const c = fn(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const rxi = Math.ceil(rx + 1), ryi = Math.ceil(ry + 1);
    for (let y = Math.floor(cy - ryi); y <= Math.ceil(cy + ryi); y++) {
      for (let x = Math.floor(cx - rxi); x <= Math.ceil(cx + rxi); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w || 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if ((w || 1) <= 1) px(x, y, c);
      else oval(x, y, rad, rad, c);
    }
  }
  function part(draw, edge, thick) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? (thick || 1) : 0;
    if (e > 0) {
      const r2 = e * e + 0.5;
      const offs = [];
      for (let dy = -e; dy <= e; dy++) {
        for (let dx = -e; dx <= e; dx++) {
          if ((dx || dy) && dx * dx + dy * dy <= r2) offs.push(dy * N + dx);
        }
      }
      for (let y = by0; y <= by1; y++) {
        const row = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!temp[i]) continue;
          if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
          for (let k = 0; k < offs.length; k++) main[i + offs[k]] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const v = temp[i];
        if (v) { main[i] = v; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 2);
  }

  // 先端へ連なる2枚綴り回数券を木版ペン画で描く
  function drawTickets(bob, ph, t) {
    const flap1 = Math.sin(ph) * 3.0;
    const flap2 = Math.sin(ph - 0.8) * 6.8;
    const len = 76;
    const halfH = 19.5;
    const perfS = 38;
    const sweep = (t % 24) / 23;
    const sweepV = sweep < 0.78 ? (sweep / 0.78) * 38 - 19 : 999;

    part(() => {
      for (let s = 0; s <= len; s += 0.9) {
        const isFirst = s < perfS;
        const u = s / len;
        const wave = isFirst
          ? Math.sin(u * 2.8) * 1.4 + flap1 * (s / perfS) * 0.55
          : flap1 * 0.55 + Math.sin((s - perfS) / (len - perfS) * 2.05) * flap2;
        const bx = 56 + s * 0.96;
        const by = 80 + bob + s * 0.32 + wave;

        const isPerf = Math.abs(s - perfS) < 1.3;
        const distPerf = Math.abs(s - perfS);
        const atTip = s >= len - 1.6;
        for (let v = -halfH; v <= halfH; v += 0.9) {
          const av = Math.abs(v);
          // チケット縁の半円切り欠き（ミシン目左右と先端中央）
          if (distPerf < 2.2 && av > halfH - 4.4) continue;
          if (s >= len - 3.6 && av < 4.2 && (len - s) * (len - s) + v * v < 18) continue;
          // ミシン目パンチ穴
          if (isPerf) {
            const hole = Math.abs(((v + 30) % 6) - 3);
            if (hole < 1.25 && av < halfH - 4.5) continue;
          }
          const nx = bx - v * 0.25;
          const ny = by + v * 0.97;
          const ix = Math.round(nx), iy = Math.round(ny);
          const inBorder = av > halfH - 4.2 || s < 3.6 || Math.abs(s - (perfS - 2.6)) < 1.4 || Math.abs(s - (perfS + 2.6)) < 1.4 || s > len - 4.2;
          const innerRule = !inBorder && Math.abs(av - (halfH - 6.6)) < 0.75;
          const sideRule = !inBorder && (Math.abs(s - 5.8) < 0.7 || Math.abs(s - (perfS - 5.2)) < 0.7 || Math.abs(s - (perfS + 5.2)) < 0.7 || Math.abs(s - (len - 6.4)) < 0.7);
          const localS = isFirst ? s - 19 : s - 57;
          const roDist = Math.hypot(localS * 0.85, v * 0.98);
          const lightGrad = 0.56 + 0.22 * Math.sin(u * 2.5 + 0.4) - (v / halfH) * 0.16 + (isFirst ? 0 : Math.cos(ph - 0.8) * 0.14);

          let col = W;
          if (isPerf) {
            col = Math.abs(v - sweepV) < 4.5 ? W : K;
          } else if (inBorder) {
            // 赤枠を濃密な木版斜線ハッチ＋暗側ベタ＋上縁の白ハイライトで表現
            if (v < -halfH + 1.6 && !atTip && Math.abs(localS) < 12) col = W;
            else if (lightGrad < 0.34) col = K;
            else if (xhatch(ix, iy, 4) || bayer(ix, iy) < (0.72 - lightGrad * 0.45)) col = K;
            else col = W;
          } else if (innerRule || sideRule) {
            col = K;
          } else if (roDist < 8.4) {
            // 文字を使わない中央ロゼット紋章（菊花・星章）
            const ang = Math.atan2(v, localS);
            const starR = 6.2 + 2.0 * Math.cos(ang * 8);
            if (roDist > starR) col = W;
            else if (roDist > starR - 1.5) col = K;
            else if (roDist < 2.2) col = K;
            else if (roDist < 3.6) col = W;
            else col = hatch(ix, iy, 3, 1, 1, 1) ? K : W;
          } else if (Math.abs(v) < 1.2 && Math.abs(localS) > 9.5 && Math.abs(localS) < 13.5) {
            col = K;
          } else {
            // クリーム券面：すっきり白を残し下縁だけ繊細な点描
            const shade = v > 6 ? (v - 6) / 14 * 0.24 : 0;
            col = bayer(ix, iy) < shade ? K : W;
          }
          px(ix, iy, col);
        }
      }
      // 先端チケットを捲れるようにする内側の線と上縁光沢
      const tX = 112, tY = 82 + bob + flap1 * 0.55 + flap2 * 0.65;
      line(tX - 10, tY - 1, tX + 8, tY + 2, W, 2);
      // 切り取り線のきらめく横ラインアクセント
      if (sweep < 0.78) {
        const px0 = 56 + perfS * 0.96 - sweepV * 0.25;
        const py0 = 80 + bob + perfS * 0.32 + flap1 * 0.55 + sweepV * 0.97;
        oval(px0, py0, 4.0, 4.0, W);
        line(px0 - 6, py0, px0 + 6, py0, W, 1);
      }
    }, K, 3);

    // ミシン目を沿う細い破線ガイドを黒インクで補強
    for (let v = -halfH + 6; v <= halfH - 6; v += 6) {
      const gx = 56 + perfS * 0.96 - v * 0.25;
      const gy = 80 + bob + perfS * 0.32 + flap1 * 0.55 + v * 0.97;
      oval(gx, gy, 1.3, 1.3, K);
    }
    return { flap1, flap2 };
  }

  // 静止した赤いロール側面を事前キャッシュして高速描画
  const cxR = 48, cyR = 54, rxR = 27.5, ryR = 26.8;
  const dxStep = 0.85, dyStep = -0.37;
  const cylBuf = new Uint32Array(N * N);
  {
    const savedMain = main.slice();
    main.fill(0);
    part(() => {
      for (let d = 38; d >= 0; d -= 1.0) {
        const ox = cxR + d * dxStep;
        const oy = cyR + d * dyStep;
        for (let y = Math.floor(oy - ryR); y <= Math.ceil(oy + ryR); y++) {
          for (let x = Math.floor(ox - rxR); x <= Math.ceil(ox + rxR); x++) {
            const dx = (x - ox) / rxR, dy = (y - oy) / ryR;
            if (dx * dx + dy * dy > 1) continue;
            const lit = 0.22 + 0.78 * Math.max(0, -0.38 * dx - 0.76 * dy + 0.34);
            const band = Math.abs(d - 19) < 5.6;
            const trim = Math.abs(d - 13.0) < 1.3 || Math.abs(d - 25.0) < 1.3;
            let col = W;
            if (band) {
              if (lit > 0.48) col = W;
              else if (lit > 0.28) col = bayer(x, y) < (0.52 - lit) * 1.4 ? K : W;
              else col = hatch(x, y, 4, 1, 1, 1) ? K : W;
            } else if (trim) {
              col = (lit > 0.64) ? W : K;
            } else {
              if (lit > 0.82) col = W;
              else if (lit > 0.56) col = (hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < 0.3) ? K : W;
              else if (lit > 0.32) col = (xhatch(x, y, 4) || bayer(x, y) < 0.65) ? K : W;
              else col = bayer(x, y) < 0.88 ? K : W;
            }
            px(x, y, col);
          }
        }
      }
      line(cxR + 3, cyR - 23, cxR + 33, cyR - 36, W, 3);
      line(cxR + 8, cyR - 19, cxR + 34, cyR - 30, W, 2);
      for (const bd of [13.5, 24.5]) {
        const bx = cxR + bd * dxStep, by = cyR + bd * dyStep;
        for (let a = -1.1; a < 1.4; a += 0.05) {
          px(bx + Math.cos(a) * rxR, by + Math.sin(a) * ryR, K);
        }
      }
      // 前面断面は下地だけ塗っておく
      for (let y = Math.floor(cyR - ryR); y <= Math.ceil(cyR + ryR); y++) {
        for (let x = Math.floor(cxR - rxR); x <= Math.ceil(cxR + rxR); x++) {
          const dx = (x - cxR) / rxR, dy = (y - cyR) / ryR;
          if (dx * dx + dy * dy <= 1) px(x, y, W);
        }
      }
    }, K, 3);
    cylBuf.set(main);
    main.set(savedMain);
  }

  // 赤いロール紙円筒本体（キャッシュ貼り付け＋渦巻き断面アニメーション）
  function drawRoll(bob, t) {
    const shift = Math.round(bob);
    const cy = cyR + shift;
    const yStart = Math.max(4, 10 + shift), yEnd = Math.min(N - 5, 88 + shift);
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y - shift;
      if (sy < 0 || sy >= N) continue;
      const dRow = y * N, sRow = sy * N;
      for (let x = 14; x < 126; x++) {
        const v = cylBuf[sRow + x];
        if (v) main[dRow + x] = v;
      }
    }
    for (let y = Math.floor(cy - ryR); y <= Math.ceil(cy + ryR); y++) {
      for (let x = Math.floor(cxR - rxR); x <= Math.ceil(cxR + rxR); x++) {
        const dx = (x - cxR) / rxR, dy = (y - cy) / ryR;
        const r = Math.hypot(dx, dy);
        if (r > 1) continue;
        const ang = Math.atan2(dy, dx);
        const lit = 0.35 + 0.65 * Math.max(0, -0.35 * dx - 0.55 * dy + 0.5);
        let col = W;
        if (r < 0.21) {
          col = (dx < -0.05 && dy > 0.06 && bayer(x, y) < 0.3) ? W : K;
        } else if (r < 0.31) {
          col = (dx + dy < 0.08) ? (bayer(x, y) < 0.45 ? K : W) : (xhatch(x, y, 3) ? K : W);
        } else if (r < 0.43) {
          col = (r < 0.335 || r > 0.41) ? K : (bayer(x, y) < (0.68 - lit * 0.45) ? K : W);
        } else if (r > 0.84) {
          if (r < 0.87) col = K;
          else if (dx < -0.25 && dy < -0.2) col = hatch(x, y, 4, 1, 1, 1) ? K : W;
          else col = xhatch(x, y, 3) || bayer(x, y) < 0.62 ? K : W;
        } else {
          const spiral = (r * 7.2 + ang / (Math.PI * 2) + (t / P)) % 1;
          const ringEdge = spiral < 0.14 || (spiral > 0.5 && spiral < 0.57);
          const shade = (dx * 0.28 + dy * 0.35 > 0.22) ? 0.22 : 0.0;
          col = (ringEdge || bayer(x, y) < shade) ? K : W;
        }
        main[y * N + x] = col;
      }
    }
    for (let a = 3.25; a < 4.55; a += 0.05) {
      px(cxR + Math.cos(a) * (rxR - 2.6), cy + Math.sin(a) * (ryR - 2.6), W);
      px(cxR + Math.cos(a) * (rxR - 3.6), cy + Math.sin(a) * (ryR - 3.6), W);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;

    // 1. 下から伸びる連なり回数券
    const fl = drawTickets(bob, ph, t);
    // 2. 重なる手前上の赤いロール本体
    drawRoll(bob, t);

    // 3. ミシン目＆先端のきらめき星（黒縁つき白ダイヤ星）
    const perfX = 56 + 38 * 0.96;
    const perfY = 80 + bob + 38 * 0.32 + fl.flap1 * 0.55;
    star(perfX + 2, perfY - 22, 9 * pulse(t, 6, 12, 16, 23));
    star(perfX - 3, perfY + 23, 6.5 * pulse(t, 18, 22, 25, 31));
    star(126, 86 + bob + fl.flap2 * 0.55, 8 * pulse(t, 28, 34, 38, 45));
    // 先端が揺れる風切り小ペン線
    if (Math.abs(fl.flap2) > 4.2) {
      const dir = fl.flap2 > 0 ? 1 : -1;
      line(134, 118 + bob, 142, 118 + bob + dir * 4, K, 2);
      line(136, 108 + bob, 143, 108 + bob + dir * 3, K, 1);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return perforated_ticket_roll_mono;
},
function(){
const fair_isle_wool_socks_mono = (() => {
  // 雪結晶柄の厚手ウール靴下 12fps・48コマ
  const N = 156, P = 48;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    const v = ((x * dx + y * dy) % gap + gap) % gap;
    return v < w;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const rxi = Math.ceil(rx + 1), ryi = Math.ceil(ry + 1);
    for (let y = Math.floor(cy - ryi); y <= Math.ceil(cy + ryi); y++) {
      for (let x = Math.floor(cx - rxi); x <= Math.ceil(cx + rxi); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.ceil(Math.max(r0, r1) + 1);
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= w * w) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (w * w)));
          const l = Math.max(0, Math.min(1, 0.28 + 0.65 * (-0.48 * (ex / w) - 0.5 * (ey / w) + 0.55 * nz)));
          px(x, y, fn(x, y, s, l, ex / w, ey / w));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w || 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if ((w || 1) <= 1) px(x, y, c);
      else oval(x, y, rad, rad, c);
    }
  }
  function part(draw, edge, thick) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? (thick || 1) : 0;
    if (e > 0) {
      const r2 = e * e + 0.5;
      const offs = [];
      for (let dy = -e; dy <= e; dy++) {
        for (let dx = -e; dx <= e; dx++) {
          if ((dx || dy) && dx * dx + dy * dy <= r2) offs.push(dy * N + dx);
        }
      }
      for (let y = by0; y <= by1; y++) {
        const row = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!temp[i]) continue;
          if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
          for (let k = 0; k < offs.length; k++) main[i + offs[k]] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const v = temp[i];
        if (v) { main[i] = v; temp[i] = 0; }
      }
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(r * 0.3));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  // 雪の結晶ビットパターン（15x15）
  function isSnowflake(mx, my) {
    const ax = Math.abs(mx), ay = Math.abs(my);
    if (ax <= 1 && ay <= 8) return ax === 0 || (ay === 4 && ax === 1);
    if (ay <= 1 && ax <= 8) return ay === 0 || (ax === 4 && ay === 1);
    if (Math.abs(ax - ay) <= 0 && ax <= 6) return true;
    if ((ax === 2 && ay === 6) || (ax === 6 && ay === 2)) return true;
    if ((ax === 3 && ay === 5) || (ax === 5 && ay === 3)) return true;
    return false;
  }

  function drawSock(ox, oy, liftH, flexT, isBack) {
    const dimBias = isBack ? 0.14 : -0.02;
    part(() => {
      const heelX = ox - 2;
      const heelY = oy + 68 - liftH * 0.8;
      const toeX = ox + 42 + flexT * 2.4;
      const toeY = oy + 80 - flexT * 3.0;

      // 1. 足部（白地＋つま先赤ハッチ＋かかと紺ベタ寄り）
      cap(heelX, heelY, toeX, toeY, 20.5, 17.5, (x, y, s, l) => {
        const lx = Math.round(x - ox), ly = Math.round(y - oy);
        const stitch = ((lx + ly) & 1) ? 0.05 : -0.05;
        if (s > 0.67) {
          // 赤いつま先キャップ：斜め編みハッチ＋右上白ハイライト
          const d = 0.68 - l * 0.55 + dimBias + stitch;
          if (hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < d) return K;
          return W;
        }
        if (s < 0.27) {
          // 紺のかかと：濃密な編み目黒＋明るい左上点描
          const d = 0.96 - l * 0.45 + dimBias;
          return bayer(x, y) < d ? K : W;
        }
        // クリーム白の足の甲：北欧小菱形＆繊細な点描影
        const px0 = ((lx + 100) % 10) - 5;
        const py0 = ((ly - 58 + 100) % 10) - 5;
        const diamond = Math.abs(px0) + Math.abs(py0);
        if (diamond === 0 || (diamond === 3 && Math.abs(px0) > 0 && Math.abs(py0) > 0)) return K;
        const shade = Math.max(0, 0.36 - l * 0.45 + dimBias);
        return bayer(x, y) < shade ? K : W;
      });
      // かかとの丸み強調パッチ境界の白点ステッチ
      cap(heelX - 3, heelY + 2, heelX + 5, heelY + 7, 14.5, 12.2, (x, y, s, l) => {
        const stitch = (x % 3 === 0 && y % 3 === 0);
        if (stitch && l > 0.45) return W;
        const d = 0.95 - l * 0.38 + dimBias;
        return bayer(x, y) < d ? K : W;
      });

      // 2. すねの筒（厚手リブ口ゴム→紺雪結晶帯→白ジグザグ帯→赤菱形帯）
      cap(ox, oy, ox, oy + 62, 22.0, 20.5, (x, y, s, l) => {
        const lx = Math.round(x - ox);
        const ly = Math.round(y - oy);
        const ribLine = ((lx + 40) % 4 === 0);
        const ribShade = ((lx + 40) % 4 === 1);

        if (ly < -5) {
          // 履き口の折り返し厚手リブ（赤ベース＋縦畝＋白縁ハイライト）
          if (ly < -18) return K;
          if (ly < -13) return ribLine ? K : (bayer(x, y) < 0.14 + dimBias ? K : W);
          return ribLine ? K : (ribShade && bayer(x, y) < 0.45 + dimBias ? K : W);
        }
        if (ly < 3) {
          // 白リブ細帯と区切り黒ボーダー
          if (ly === -5 || ly === -4 || ly === 1 || ly === 2) return K;
          return ribLine ? K : W;
        }
        if (ly < 29) {
          // 紺色の雪結晶フェアアイル帯（濃い黒インク地に白の雪結晶が鮮やかに浮かぶ！）
          if (ly === 3 || ly === 28) return K;
          if (ly === 6 || ly === 25) return ((lx + 40) % 4 < 2) ? W : K;
          const my = ly - 16;
          if (isSnowflake(lx, my)) return W;
          if (isSnowflake(lx - 21, my) || isSnowflake(lx + 21, my)) return W;
          // 紺地ニット微テクスチャ
          const knitWhite = ((lx + ly) % 4 === 0 && (ly % 3 === 0)) && l > 0.45 && !isBack;
          return knitWhite ? W : K;
        }
        if (ly < 40) {
          // 白地に赤い山路（北欧ジグザグ帯）
          const zig = Math.abs(((lx + 48) % 10) - 5);
          if (ly === 31 + zig || ly === 32 + zig || ly === 33 + zig) return K;
          return bayer(x, y) < (0.14 - l * 0.1 + dimBias) ? K : W;
        }
        if (ly < 43) {
          return ((lx + 40) % 2 === 0) ? K : W;
        }
        // 下部の赤ニット帯（斜線ハッチ地に白の北欧菱形格子）
        const cellX = ((lx + 60) % 14) - 7;
        const cellY = ly - 51;
        const d = Math.abs(cellX) + Math.abs(cellY);
        if (d === 4 || d === 5 || d === 0) return W;
        if (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < 0.72 - l * 0.35 + dimBias) return K;
        return W;
      });

      // 口ゴム上端をふっくら白で引き締めて重ね奥行きを見せる
      line(ox - 16, oy - 16, ox + 12, oy - 16, W, 2);
      // つま先上側のぽかぽかハイライト弧
      cap(toeX - 8, toeY - 8, toeX + 6, toeY - 3, 4.2, 2.2, () => W);
    }, K, 3);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const bounce1 = Math.abs(Math.sin(ph)) * 5.0;
    const bounce2 = Math.abs(Math.sin(ph + Math.PI * 0.5)) * 5.0;
    const flex1 = Math.sin(ph * 2) * 1.0;
    const flex2 = Math.sin(ph * 2 + Math.PI) * 1.0;

    // 1. 奥の靴下（少し左上）
    drawSock(46, 46 - Math.round(bounce1), bounce1, flex1, true);
    // 2. 手前の靴下（右下に重ねて主役に）
    drawSock(80, 56 - Math.round(bounce2), bounce2, flex2, false);

    // 3. ぽかぽかの温もりキラッ（かかと・つま先・履き口）
    star(130, 114 - Math.round(bounce2 * 0.5), 8 * pulse(t, 4, 9, 13, 19));
    star(25, 98 - Math.round(bounce1 * 0.5), 7 * pulse(t, 20, 25, 29, 35));
    star(114, 29, 7 * pulse(t, 32, 37, 41, 47));

    // 小さなほわっと上がる温もり湯気ドット
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % P) / P;
      const wx = 48 + i * 28 + Math.sin(k * Math.PI * 2 + i) * 4;
      const wy = 32 - k * 10;
      if (k > 0.12 && k < 0.85) {
        part(() => {
          oval(wx, wy, 2.2, 2.2, W);
        }, K, 1);
      }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fair_isle_wool_socks_mono;
},
function(){
const alchemist_bandolier_kit_mono = (() => {
  // 三色小瓶が並ぶ革の斜め掛け帯 12fps・48コマ
  const N = 156, P = 48;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    const v = ((x * dx + y * dy) % gap + gap) % gap;
    return v < w;
  }
  function xhatch(x, y, gap) {
    return hatch(x, y, gap, 1, 1, 1) || hatch(x, y, gap, 1, -1, 1);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const rxi = Math.ceil(rx + 1), ryi = Math.ceil(ry + 1);
    for (let y = Math.floor(cy - ryi); y <= Math.ceil(cy + ryi); y++) {
      for (let x = Math.floor(cx - rxi); x <= Math.ceil(cx + rxi); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.ceil(Math.max(r0, r1) + 1);
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, s, ex / w, ey / w));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w || 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if ((w || 1) <= 1) px(x, y, c);
      else oval(x, y, rad, rad, c);
    }
  }
  function part(draw, edge, thick) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? (thick || 1) : 0;
    if (e > 0) {
      const r2 = e * e + 0.5;
      const offs = [];
      for (let dy = -e; dy <= e; dy++) {
        for (let dx = -e; dx <= e; dx++) {
          if ((dx || dy) && dx * dx + dy * dy <= r2) offs.push(dy * N + dx);
        }
      }
      for (let y = by0; y <= by1; y++) {
        const row = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!temp[i]) continue;
          if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
          for (let k = 0; k < offs.length; k++) main[i + offs[k]] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const v = temp[i];
        if (v) { main[i] = v; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      oval(cx, cy, Math.max(1, r * 0.3), Math.max(1, r * 0.3), W);
    }, K, 2);
  }

  // 丸薬瓶（style 0=赤:濃密黒ベタ寄り, 1=青:波線木版調, 2=緑:網点中明度）
  function drawVial(cx, cy, style, phase, t) {
    part(() => {
      // コルク栓（明るい木目点描と上端ライン）
      rect(cx - 6, cy - 36, 13, 10, (x, y) => {
        const shade = (x - cx) * 0.06 + (y - (cy - 31)) * 0.03;
        if (y === cy - 36 || x === cx - 6) return W;
        return (bayer(x, y) < (0.26 + shade)) ? K : W;
      });
      line(cx - 6, cy - 36, cx + 6, cy - 36, K, 1);
      // ガラス口リムと首
      rect(cx - 8, cy - 28, 17, 5, (x, y) => (x < cx - 1 && y === cy - 27) ? W : (bayer(x, y) < (x > cx + 2 ? 0.65 : 0.14) ? K : W));
      rect(cx - 6, cy - 23, 13, 9, (x, y) => {
        if (x === cx - 4 || x === cx - 3) return W;
        if (x > cx + 2) return K;
        return bayer(x, y) < 0.12 ? K : W;
      });

      // 丸いガラス本体（液面はこぽこぽ揺れる）
      const rx = 16.5, ry = 16.5;
      oval(cx, cy, rx, ry, (x, y, u, v) => {
        const d2 = u * u + v * v;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // ガラス内縁の黒い輪郭リング
        if (d2 > 0.85) return (u < -0.3 && v < -0.2) ? W : K;

        const tilt = Math.sin(phase) * 0.22;
        const ripple = Math.sin(u * 4.2 + phase * 1.6) * 0.08;
        const level = -0.12 + u * tilt + ripple;

        if (v > level && d2 < 0.81) {
          // 液体表面をくっきり白い波筋に
          if (v < level + 0.17) return W;
          if (v < level + 0.27) return K;
          const depth = (v - level);
          if (style === 0) {
            // 赤液：重厚な黒ベタ寄り＋左下照り返し白ドット
            if (u < -0.25 && v > 0.35 && d2 < 0.62 && bayer(x, y) > 0.45) return W;
            return bayer(x, y) < (0.86 + depth * 0.2 - z * 0.25) ? K : W;
          } else if (style === 1) {
            // 青液：細かな水平波ハッチ＋下部黒影
            if (depth > 0.55 || u > 0.4) return bayer(x, y) < 0.72 ? K : W;
            return (hatch(x, y, 3, 0, 1, 1) || bayer(x, y) < 0.35) ? K : W;
          } else {
            // 緑液：中明度の爽やかな網点ディザ
            const d = 0.52 + depth * 0.28 + u * 0.25 - z * 0.15;
            return bayer(x, y) < d ? K : W;
          }
        }
        // 上半分の透明ガラス（すっきり白残し！）
        if (u > 0.55 && bayer(x, y) < 0.48) return K;
        return bayer(x, y) < 0.06 ? K : W;
      });

      // 立ち昇る白い気泡
      const b1 = ((t + Math.round(phase * 6)) % 24) / 24;
      const b1x = cx - 2 + Math.sin(b1 * Math.PI * 2 + phase) * 4;
      const b1y = cy + 9 - b1 * 10;
      if (b1y > cy) oval(b1x, b1y, 2.0, 2.0, W);
      const b2 = ((t + 12 + Math.round(phase * 5)) % 24) / 24;
      if (b2 < 0.72) oval(cx + 5, cy + 8 - b2 * 8, 1.5, 1.5, W);

      // ガラス肩のくっきり白ハイライト三日月
      line(cx - 10, cy - 7, cx - 8, cy - 10, W, 2);
      line(cx - 10, cy - 6, cx - 10, cy - 2, W, 2);
      oval(cx - 7, cy + 7, 1.8, 1.8, W);

      // 瓶を留める頑丈な革ホルスターバンド（黒革＋白ステッチ＋留め鋲）
      for (let x = cx - 16; x <= cx + 16; x++) {
        const y = cy + 7;
        for (let h = 0; h < 6; h++) {
          const isEdge = h === 0 || h === 5;
          const stitch = h === 2 && ((x % 5) === 0);
          const col = isEdge ? K : (stitch ? W : (h === 1 ? (bayer(x, y) < 0.55 ? K : W) : K));
          px(x, y + h, col);
        }
      }
      oval(cx - 12, cy + 10, 1.7, 1.7, W);
      oval(cx + 12, cy + 10, 1.7, 1.7, W);
    }, K, 3);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const shiftY = Math.round(Math.abs(Math.sin(ph * 2)) * 4.5) - 2;

    // 1. 焦げ茶の頑丈な斜め掛け革ベルト
    part(() => {
      cap(28, 120 + shiftY, 128, 36 + shiftY, 15.5, 15.5, (x, y) => {
        const d = ((x - 28) * (-84) - (y - (120 + shiftY)) * 100) / Math.hypot(100, 84);
        const ad = Math.abs(d);
        // 革の縁ステッチ（白い縫い目破線）
        if (ad > 10.0 && ad < 12.6 && ((x + y) % 9 < 4)) return W;
        if (ad > 12.8) return K;
        // 左上エッジに細い革の白光沢線
        if (d < -7.5 && d > -9.6) return W;
        // 革本体：深いクロスハッチ＋下側黒ベタ
        if (d > 4.5) return bayer(x, y) < 0.88 ? K : W;
        if (xhatch(x, y, 5) || bayer(x, y) < 0.62) return K;
        return W;
      });

      // 右上端の真鍮ループ金具
      oval(130, 34 + shiftY, 9.5, 9.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.42) return K;
        if (u + v < -0.25) return W;
        return hatch(x, y, 3, 1, -1, 1) ? K : W;
      });

      // 左下の重厚な真鍮バックル（内窓黒・左上白光沢）
      oval(28, 120 + shiftY, 12.5, 11.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.48) return K;
        if (u < -0.1 && v < -0.1) return W;
        if (r > 0.84) return K;
        return bayer(x, y) < 0.42 ? K : W;
      });
      line(22, 120 + shiftY, 34, 120 + shiftY, W, 2);
      // ベルト上の金属鋲リベット
      for (const [rx, ry] of [[68, 96], [96, 72], [122, 48]]) {
        oval(rx, ry + shiftY, 2.8, 2.8, W);
        px(rx + 1, ry + 1 + shiftY, K);
      }
    }, K, 3);

    // 2. 三本の小瓶を挟み込む革ポケット裏当て
    const vials = [
      { x: 52, y: 92 + shiftY, s: 0, ph: ph * 2 },
      { x: 82, y: 69 + shiftY, s: 1, ph: ph * 2 + 2.1 },
      { x: 112, y: 46 + shiftY, s: 2, ph: ph * 2 + 4.2 }
    ];
    for (const v of vials) {
      part(() => {
        rect(v.x - 17, v.y - 6, 35, 22, (x, y) => {
          return xhatch(x, y, 4) || bayer(x, y) < 0.72 ? K : W;
        });
      }, K, 2);
    }

    // 3. 三色の丸薬瓶
    for (const v of vials) {
      drawVial(v.x, v.y, v.s, v.ph, t);
    }

    // 4. 瓶のきらめきアクセント
    const blink = (at, x, y) => {
      const k = (t - at + P) % P;
      if (k < 10) star(x, y, [0, 3, 5, 7, 8, 7, 5, 3, 0, 0][k]);
    };
    blink(4, 38, 78 + shiftY);
    blink(20, 68, 54 + shiftY);
    blink(36, 98, 30 + shiftY);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alchemist_bandolier_kit_mono;
},
function(){
const ear_wax_curette_light_mono = (() => {
  // 先端が光る診察用耳かきライト 12fps・48コマ
  const N = 156, P = 48;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    const v = ((x * dx + y * dy) % gap + gap) % gap;
    return v < w;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const rxi = Math.ceil(rx + 1), ryi = Math.ceil(ry + 1);
    for (let y = Math.floor(cy - ryi); y <= Math.ceil(cy + ryi); y++) {
      for (let x = Math.floor(cx - rxi); x <= Math.ceil(cx + rxi); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.ceil(Math.max(r0, r1) + 1);
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= w * w) {
          const nx = ex / (w || 1), ny = ey / (w || 1);
          const l = Math.max(0, Math.min(1, 0.56 - 0.55 * nx - 0.55 * ny));
          px(x, y, fn(x, y, s, l, d2 / (w * w)));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w || 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if ((w || 1) <= 1) px(x, y, c);
      else oval(x, y, rad, rad, c);
    }
  }
  function part(draw, edge, thick) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? (thick || 1) : 0;
    if (e > 0) {
      const r2 = e * e + 0.5;
      const offs = [];
      for (let dy = -e; dy <= e; dy++) {
        for (let dx = -e; dx <= e; dx++) {
          if ((dx || dy) && dx * dx + dy * dy <= r2) offs.push(dy * N + dx);
        }
      }
      for (let y = by0; y <= by1; y++) {
        const row = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!temp[i]) continue;
          if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
          for (let k = 0; k < offs.length; k++) main[i + offs[k]] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const v = temp[i];
        if (v) { main[i] = v; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      oval(cx, cy, Math.max(1, r * 0.3), Math.max(1, r * 0.3), W);
    }, K, 2);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const tipX = 111, tipY = 45;

    // 1. 先端から温かく放たれる光輪と放射ペン線（漫画トーンの光束）
    const auraR = 18 + glow * 6.5;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + ph * 0.2;
      const isMain = (i % 2 === 0);
      const r0 = 12;
      const r1 = (isMain ? 24 : 18) + glow * 4.5;
      part(() => {
        line(tipX + Math.cos(a) * r0, tipY + Math.sin(a) * r0, tipX + Math.cos(a) * r1, tipY + Math.sin(a) * r1, W, isMain ? 3 : 2);
      }, K, 1);
    }
    part(() => {
      oval(tipX, tipY, auraR * 0.72, auraR * 0.72, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.75) return W;
        return bayer(x, y) < 0.25 ? K : W;
      });
    }, K, 1);

    // 2. 診察用耳かきライト本体（左下から右上へのすっきりと清潔な斜め構図）
    part(() => {
      // 白い細長い本体（左上側は真っ白、右下縁に繊細な点描シャドウ）
      cap(33, 123, 81, 75, 11.4, 12.6, (x, y, s, l) => {
        // 滑り止め凹溝（細い横刻み）
        if (s > 0.16 && s < 0.38 && Math.abs(((x - y) % 8)) < 1.5 && l < 0.85) return K;
        if (l < 0.24) return bayer(x, y) < 0.72 ? K : W;
        if (l < 0.44) return bayer(x, y) < 0.24 ? K : W;
        return W;
      });
      // 持ち手尾端の丸キャップ（濃い医療ティール＝斜線ハッチ＋黒陰＋白艶筋）
      cap(28, 128, 35, 121, 9.8, 11.0, (x, y, s, l) => {
        if (l > 0.84) return W;
        if (l < 0.38) return K;
        return hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.55 ? K : W;
      });
      // ポケット差しクリップ（金属のシャープな白黒コントラスト）
      line(38, 106, 63, 81, K, 6);
      line(39, 105, 62, 82, W, 3);
      line(38, 106, 42, 102, K, 2);

      // 医療ティールのグリップリング（はっきり引き締まる濃色帯）
      cap(66, 90, 74, 82, 13.0, 13.0, (x, y, s, l) => {
        if (l > 0.82) return W;
        if (l < 0.36) return K;
        return (hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < 0.62) ? K : W;
      });
      // 電源スイッチボタンと光るLED小窓
      cap(54, 96, 60, 90, 4.8, 4.8, (x, y, s, l) => l > 0.6 ? W : K);
      oval(57, 93, glow > 0.5 ? 2.5 : 1.9, glow > 0.5 ? 2.5 : 1.9, W);

      // クローム金属カラー（鏡面のように白と黒が斜めに交互に光る）
      cap(79, 77, 90, 66, 11.4, 8.2, (x, y, s, l) => {
        const band = Math.sin(ph + s * 5.0 + l * 3.2);
        if (l > 0.84 || band > 0.45) return W;
        if (l < 0.34 || band < -0.25) return K;
        return hatch(x, y, 3, 1, 0, 1) ? K : W;
      });

      // 透明な耳鏡軸（導光の細い白芯＋繊細なガラス縁）
      cap(90, 66, 106, 50, 5.8, 4.2, (x, y, s, l) => {
        if (l > 0.58) return W;
        if (l < 0.22) return K;
        return bayer(x, y) < 0.35 ? K : W;
      });
      // スプーン型透明耳鏡の受け皿（先が丸く明るく灯る）
      oval(tipX, tipY, 12.2, 9.0, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.84) return (u < -0.2 && v < -0.2) ? W : K;
        if (d < 0.65) return W;
        return bayer(x, y) < (0.32 - glow * 0.14) ? K : W;
      });
      // 受け皿内側の薄い陰弧
      for (let a = 0.2; a < 1.9; a += 0.08) {
        px(tipX + Math.cos(a) * 7.8, tipY + Math.sin(a) * 5.2, K);
      }

      // 持ち手の艶ハイライト帯
      line(38, 113, 74, 77, W, 3);
      // 導光スイープ
      const sw = (t % 24) / 23;
      const sx = 90 + sw * 23, sy = 66 - sw * 23;
      oval(sx, sy, 2.2, 2.2, W);
    }, K, 3);

    // 3. 清潔にきらめく4点星
    star(128, 28, 8.5 * pulse(t, 4, 10, 14, 21));
    star(92, 25, 7.5 * pulse(t, 24, 30, 34, 41));
    star(84, 58, 5.5 * pulse(t, 14, 18, 22, 28));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ear_wax_curette_light_mono;
},
function(){
const marimba_yarn_mallets_mono = (() => {
  // 毛糸巻き頭の二本マリンバばち 12fps・48コマ
  const N = 156, P = 48;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    const v = ((x * dx + y * dy) % gap + gap) % gap;
    return v < w;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const rxi = Math.ceil(rx + 1), ryi = Math.ceil(ry + 1);
    for (let y = Math.floor(cy - ryi); y <= Math.ceil(cy + ryi); y++) {
      for (let x = Math.floor(cx - rxi); x <= Math.ceil(cx + rxi); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.ceil(Math.max(r0, r1) + 1);
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) {
          const l = Math.max(0, Math.min(1, 0.56 - 0.48 * (ex / w) - 0.35 * (ey / w)));
          px(x, y, fn(x, y, s, l));
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if ((w || 1) <= 1) px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
      else oval(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w / 2, w / 2, c);
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if ((w || 1) <= 1) px(x, y, c);
      else oval(x, y, w / 2, w / 2, c);
    }
  }
  function part(draw, edge, thick) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? (thick || 1) : 0;
    if (e > 0) {
      const r2 = e * e + 0.5;
      const offs = [];
      for (let dy = -e; dy <= e; dy++) {
        for (let dx = -e; dx <= e; dx++) {
          if ((dx || dy) && dx * dx + dy * dy <= r2) offs.push(dy * N + dx);
        }
      }
      for (let y = by0; y <= by1; y++) {
        const row = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!temp[i]) continue;
          if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
          for (let k = 0; k < offs.length; k++) main[i + offs[k]] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const v = temp[i];
        if (v) { main[i] = v; temp[i] = 0; }
      }
    }
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      oval(cx, cy, Math.max(1, r * 0.3), Math.max(1, r * 0.3), W);
    }, K, 2);
  }

  function drawMallet(hx, hy, bx, by, isDarkHead, squish, spin) {
    part(() => {
      // 細長い藤柄（白ベースの細い木目ペン線）
      cap(bx, by, hx, hy, 4.8, 3.3, (x, y, s, l) => {
        if (l < 0.28) return K;
        if ((Math.round(s * 34) % 7 === 0) && l < 0.65) return K;
        return W;
      });
      // グリップ末端の丸飾り
      oval(bx, by, 6.8, 5.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.2 + 0.8 * Math.max(0, -0.4 * u - 0.5 * v + 0.55 * z);
        return bayer(x, y) < (0.8 - l * 0.72) ? K : W;
      });

      // 毛糸の巻き付け頭（本物の毛糸球らしい斜め交差ウール線の彫刻）
      const rx = 25.0 + squish * 3.0;
      const ry = 22.0 - squish * 3.2;
      oval(hx, hy, rx, ry, (x, y, u, v) => {
        const d2 = u * u + v * v;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const w1 = Math.sin((u * 4.8 + v * 3.8 + spin) * 2.1);
        const w2 = Math.sin((u * 3.9 - v * 4.8 - spin * 0.6) * 2.1);
        const groove = (Math.abs(w1) < 0.16 && w2 < 0.3) || (Math.abs(w2) < 0.16 && w1 < 0.3);
        const lit = 0.24 + 0.72 * Math.max(0, -0.48 * u - 0.54 * v + 0.65 * z);
        if (groove) return K;
        if (isDarkHead) {
          // 青い毛糸頭：やや濃密で重厚なディザ＆交差毛糸筋
          if (lit > 0.78) return bayer(x, y) < 0.14 ? K : W;
          if (lit > 0.52) return hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < 0.42 ? K : W;
          return bayer(x, y) < (0.96 - lit * 0.55) ? K : W;
        } else {
          // 赤い毛糸頭：抜けよく明るい平行巻き毛糸＋下側の深い黒陰
          if (lit > 0.66) return W;
          if (lit > 0.38) return hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < 0.24 ? K : W;
          return bayer(x, y) < (0.88 - lit * 0.75) ? K : W;
        }
      });

      // ふんわり光る毛糸の白ハイライト弧
      arc(hx - 5, hy - 5, 11.5, 8.2, 3.25, 4.75, W, 3);
      arc(hx - 6, hy - 1, 8.5, 6.0, 3.4, 4.3, K, 1);
    }, K, 3);
  }

  function tapEffect(x, y, age) {
    if (age < 0 || age > 5) return;
    const p = age / 5;
    const r = 10 + p * 10;
    // 打撃波紋（打撃直下できりっと弾ける短いリズム弧）
    part(() => {
      arc(x, y + 12, r, r * 0.34, 0.35, Math.PI - 0.35, W, 2);
      if (age < 3) arc(x, y + 16, r * 0.62, r * 0.24, 0.4, Math.PI - 0.4, W, 2);
    }, K, 1);
  }

  const art = (t) => {
    const tp = (t + 6) % P;
    const beat = (tp % 24) / 24;
    const liftL = Math.pow(Math.abs(Math.sin(beat * Math.PI)), 0.78);
    const liftR = Math.pow(Math.abs(Math.sin(((tp + 12) % 24) / 24 * Math.PI)), 0.78);
    const ageL = tp % 24;
    const ageR = (tp + 12) % 24;
    const sqL = ageL < 3 ? (3 - ageL) * 0.36 : 0;
    const sqR = ageR < 3 ? (3 - ageR) * 0.36 : 0;

    const lhx = 48 + Math.round((1 - liftL) * 3.5);
    const lhy = 63 - Math.round(liftL * 24) + Math.round(sqL * 5);
    const rhx = 108 - Math.round((1 - liftR) * 3.5);
    const rhy = 63 - Math.round(liftR * 24) + Math.round(sqR * 5);

    if (ageL < 9) tapEffect(48, 66, ageL);
    if (ageR < 9) tapEffect(108, 66, ageR);

    const spin = Math.sin(t / P * Math.PI * 2) * 0.22;
    if (liftL > liftR) {
      drawMallet(lhx, lhy, 88, 130, true, sqL, spin);
      drawMallet(rhx, rhy, 68, 130, false, sqR, -spin);
    } else {
      drawMallet(rhx, rhy, 68, 130, false, sqR, -spin);
      drawMallet(lhx, lhy, 88, 130, true, sqL, spin);
    }

    const sp = (at, x, y) => {
      const k = (t - at + P) % P;
      if (k < 8) star(x, y, [3, 6, 8, 6, 4, 0, 0, 0][k]);
    };
    sp(0, 22, 52);
    sp(12, 134, 52);
    sp(24, 30, 38);
    sp(36, 126, 38);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marimba_yarn_mallets_mono;
}
]);
