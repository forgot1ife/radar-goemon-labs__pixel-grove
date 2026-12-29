window.pixelBatch("7111-mono",[
function(){
const bamboo_leaf_bo_staff_mono = (() => {
  // 若葉が結ばれた青竹の六尺棒　12fps・36コマ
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
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      if (r >= 4) { px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W); px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W); }
    }, 1);
  }
  function drawBambooLeaf(ox, oy, ang, len, wid, darkBias) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const w = Math.sin(Math.pow(u, 0.65) * Math.PI) * wid;
      pts.push([ox + ca * len * u + nx * w, oy + sa * len * u + ny * w]);
    }
    for (let i = 9; i >= 1; i--) {
      const u = i / 10;
      const w = Math.sin(Math.pow(u, 0.65) * Math.PI) * wid;
      pts.push([ox + ca * len * u - nx * w, oy + sa * len * u - ny * w]);
    }
    part(() => {
      poly(pts, (x, y) => {
        const dx = x - ox, dy = y - oy;
        const s = dx * nx + dy * ny;
        const u = (dx * ca + dy * sa) / len;
        if (s > 0.4) return bayer(x, y) < darkBias + 0.25 + u * 0.14 ? K : W;
        return bayer(x, y) < darkBias * 0.4 + u * 0.1 ? K : W;
      });
      line(ox, oy, ox + ca * len * 0.94, oy + sa * len * 0.94, K, 1.1);
    }, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const bob = Math.sin(ph) * 2.5;
    const gleamU = (t / 36) * 1.4 - 0.2;
    main.fill(0);

    // 棒の軸（左下〜右上・占有率82%前後）
    const ax = 28, ay = 128 + bob;
    const bx = 128, by = 28 + bob;
    const dx = bx - ax, dy = by - ay;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = -uy, ny = ux; // 左上方向がマイナス（光側）
    const halfW = 7.6;

    // 1. 若葉の奥側1枚（揺れ）
    const anchorU = 0.64;
    const lx = ax + dx * anchorU, ly = ay + dy * anchorU;
    drawBambooLeaf(lx - nx * 4, ly - ny * 4, -0.08 + Math.sin(ph) * 0.12, 31, 7.6, 0.25);

    // 2. 青竹六尺棒本体（節・円筒網点・走る光沢帯）
    part(() => {
      const p0 = [ax + nx * halfW, ay + ny * halfW];
      const p1 = [bx + nx * halfW, by + ny * halfW];
      const p2 = [bx - nx * halfW, by - ny * halfW];
      const p3 = [ax - nx * halfW, ay - ny * halfW];
      poly([p0, p1, p2, p3], (x, y) => {
        const px0 = x - ax, py0 = y - ay;
        const u = (px0 * ux + py0 * uy) / L;
        const v = (px0 * nx + py0 * ny) / halfW; // -1..1（-1が光側）
        // 真鍮の石突（両端13%）
        if (u < 0.13 || u > 0.87) {
          const capGleam = Math.abs(u - gleamU) < 0.08;
          if (capGleam) return W;
          if (v < -0.35) return W;
          if (v > 0.35) return K;
          const cross = (((x + y) % 4 === 0) || ((x - y + 200) % 5 === 0)) ? 0.22 : 0;
          return bayer(x, y) < 0.56 + cross ? K : W;
        }
        // 光沢が端から端へ駆け抜ける
        if (Math.abs(u - gleamU) < 0.07) return W;
        if (Math.abs(u - gleamU + 0.09) < 0.025) return K;
        // 青竹の滑らかな円筒陰影
        if (v < -0.45) return W;
        if (v < -0.05) return bayer(x, y) < 0.16 ? K : W;
        if (v < 0.45) return bayer(x, y) < 0.46 ? K : W;
        return bayer(x, y) < 0.78 ? K : W;
      });
      // 竹の節（4か所）
      for (const u of [0.24, 0.44, 0.64, 0.78]) {
        const sx = ax + dx * u, sy = ay + dy * u;
        line(sx - nx * (halfW + 1.4), sy - ny * (halfW + 1.4),
             sx + nx * (halfW + 1.4), sy + ny * (halfW + 1.4), K, 2.2);
        line(sx - nx * (halfW + 0.6) + ux * 2.2, sy - ny * (halfW + 0.6) + uy * 2.2,
             sx + nx * (halfW + 0.6) + ux * 2.2, sy + ny * (halfW + 0.6) + uy * 2.2, W, 1.5);
      }
      // 石突の金属リング装飾と丸キャップ
      for (const u of [0.13, 0.87]) {
        const sx = ax + dx * u, sy = ay + dy * u;
        line(sx - nx * (halfW + 1.6), sy - ny * (halfW + 1.6),
             sx + nx * (halfW + 1.6), sy + ny * (halfW + 1.6), K, 3);
        line(sx - nx * (halfW + 0.4) - ux * 1.5, sy - ny * (halfW + 0.4) - uy * 1.5,
             sx + nx * (halfW + 0.4) - ux * 1.5, sy + ny * (halfW + 0.4) - uy * 1.5, W, 1.2);
      }
      // 先端の丸みキャップ
      dot(ax, ay, halfW + 0.8, (x, y) => ((x - ax) + (y - ay) < -1 ? W : K));
      dot(bx, by, halfW + 0.8, (x, y) => ((x - bx) + (y - by) < -1 ? W : K));
    }, 3);

    // 3. 巻き紐（若葉を結び留めるクロス巻き）
    part(() => {
      for (let i = -2; i <= 2; i++) {
        const sx = lx + ux * i * 3.8, sy = ly + uy * i * 3.8;
        line(sx - nx * (halfW + 1.5), sy - ny * (halfW + 1.5),
             sx + nx * (halfW + 1.5), sy + ny * (halfW + 1.5), i % 2 === 0 ? K : W, 2.2);
      }
    }, 2);

    // 4. 若葉の手前側1枚（しなやかに揺れる）
    drawBambooLeaf(lx + nx * 3, ly + ny * 3, 1.2 + Math.sin(ph - 0.8) * 0.13, 30, 7.0, 0.18);

    // 5. 光沢の通過に合わせたキラ星
    if (gleamU > 0.02 && gleamU < 0.98) {
      const gx = ax + dx * gleamU - nx * 6;
      const gy = ay + dy * gleamU - ny * 6;
      star(gx, gy, 7 + Math.sin(gleamU * Math.PI) * 5);
    }
    // 端の飾りキラリ
    if (t < 8 || t > 30) {
      star(128, 28, 5);
    } else if (t > 14 && t < 24) {
      star(28, 128, 5);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_leaf_bo_staff_mono;
},
function(){
const owl_ear_tufts_mono = (() => {
  // ぴんと立つミミズクの羽角　12fps・36コマ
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
  function part(fn, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), x1 = Math.min(N - 7, bx1 + t);
    const y0 = Math.max(6, by0 - t), y1 = Math.min(N - 7, by1 + t);
    // 4方向＋斜め簡易膨張で高速に縁取り
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
            (t >= 2 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N] ||
                        temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1])) ||
            (t >= 3 && (temp[i - 3] || temp[i + 3] || temp[i - 3 * N] || temp[i + 3 * N] ||
                        temp[i - 2 * N - 1] || temp[i - 2 * N + 1] || temp[i + 2 * N - 1] || temp[i + 2 * N + 1]))) {
          main[i] = K;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  // 1枚のふわふわ羽毛（外枠2pxを呼出側とまとめて高速描画）
  function featherShape(bx, by, ang, len, wid, mirror) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const w = Math.sin(Math.pow(u, 0.72) * Math.PI) * wid;
      pts.push([bx + ca * len * u + nx * w, by + sa * len * u + ny * w]);
    }
    for (let i = 7; i >= 1; i--) {
      const u = i / 8;
      const w = Math.sin(Math.pow(u, 0.72) * Math.PI) * wid * 0.92;
      pts.push([bx + ca * len * u - nx * w, by + sa * len * u - ny * w]);
    }
    poly(pts, (x, y) => {
      const dx = x - bx, dy = y - by;
      const u = (dx * ca + dy * sa) / len;
      const v = (dx * nx + dy * ny) / Math.max(1, wid);
      if (u > 0.78) return bayer(x, y) < 0.72 + (u - 0.78) * 1.2 ? K : W;
      const bar = Math.sin(u * 21 + Math.abs(v) * 2.5);
      const sideDark = (v * mirror > 0.15) ? 0.24 : -0.18;
      const hatch = ((Math.round(dx * nx + dy * ny)) % 3 === 0) ? 0.1 : 0;
      return bayer(x, y) < (bar > 0.18 ? 0.62 : 0.14) + sideDark + hatch ? K : W;
    });
    line(bx, by, bx + ca * len * 0.9, by + sa * len * 0.9, W, 1.3);
    line(bx + nx * 1.1, by + ny * 1.1, bx + ca * len * 0.85 + nx * 0.8, by + sa * len * 0.85 + ny * 0.8, K, 1);
  }
  function drawTuft(side, twitch) {
    // side: -1 左 / +1 右
    const bx = 78 + side * 18;
    const by = 104;
    const baseAng = side < 0 ? -2.08 - twitch * 0.75 : -1.06 + twitch * 0.75;
    // 奥から前へ重なる5枚の羽束（左右余裕あり・occ 80%前後）
    part(() => {
      featherShape(bx + side * 9, by + 4, baseAng + side * 0.28, 36, 10.5, side);
      featherShape(bx + side * 4, by - 1, baseAng + side * 0.16, 48, 11.5, side);
      featherShape(bx, by - 5, baseAng + side * 0.02, 58, 12.5, side);
    }, 2);
    part(() => {
      featherShape(bx - side * 4, by - 1, baseAng - side * 0.12, 44, 11, side);
      featherShape(bx + side * 2, by + 8, baseAng + side * 0.12, 32, 9.5, side);
    }, 2);
  }
  function pulseTwitch(t, start) {
    const d = t - start;
    if (d < 0 || d > 9) return 0;
    return Math.sin(d / 9 * Math.PI * 2) * Math.sin(d / 9 * Math.PI) * 0.28;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const breath = Math.sin(ph) * 2.2;
    main.fill(0);

    // 片方ずつ興味津々にぴくぴく動く
    const twL = pulseTwitch(t, 2) + pulseTwitch(t, 22) * 0.5;
    const twR = pulseTwitch(t, 15) + pulseTwitch(t, 28) * 0.6;

    // 1. 額〜眉間のふんわり頭頂ベース（羽角が独立して見える自然なシルエット）
    part(() => {
      poly([
        [30, 124 + breath], [38, 102 + breath], [58, 94 + breath],
        [78, 99 + breath], [98, 94 + breath], [118, 102 + breath],
        [126, 124 + breath], [108, 116 + breath], [78, 126 + breath],
        [48, 116 + breath]
      ], (x, y) => {
        const dx = (x - 78) / 54;
        const dy = (y - 108) / 22;
        // 中央は白っぽく、両脇と下部は羽毛の斑網点
        const d = Math.abs(dx) * 0.42 + Math.max(0, dy) * 0.48;
        const stripe = ((x * 2 + y) % 7 === 0) ? 0.16 : 0;
        return bayer(x, y) < d + stripe ? K : W;
      });
    }, 3);

    // 2. 左右の羽角本体
    drawTuft(-1, twL);
    drawTuft(1, twR);

    // 3. 中央のV字眉ライン（ミミズクらしさを決定づける）
    part(() => {
      line(78, 120 + breath, 52, 98 + breath, W, 3.2);
      line(78, 120 + breath, 104, 98 + breath, W, 3.2);
      line(78, 123 + breath, 54, 102 + breath, K, 2.2);
      line(78, 123 + breath, 102, 102 + breath, K, 2.2);
      // ふわふわの小羽テクスチャ
      for (let i = -3; i <= 3; i++) {
        line(78 + i * 7, 106 + Math.abs(i) * 2 + breath,
             78 + i * 8, 113 + Math.abs(i) * 2 + breath, K, 1.3);
      }
    }, 1);

    // 4. ぴくっと動いた側の可愛らしい動き線
    if (Math.abs(twL) > 0.08) {
      part(() => {
        line(36, 44, 28, 38, K, 2.0);
        line(34, 56, 26, 55, K, 2.0);
      }, 1);
    }
    if (Math.abs(twR) > 0.08) {
      part(() => {
        line(120, 44, 128, 38, K, 2.0);
        line(122, 56, 130, 55, K, 2.0);
      }, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return owl_ear_tufts_mono;
},
function(){
const tennis_ball_hopper_wire_mono = (() => {
  // ボールが詰まったテニス球かご　12fps・36コマ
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function wire(x0, y0, x1, y1, w = 2.6) {
    line(x0, y0, x1, y1, K, w + 1.8);
    line(x0, y0, x1, y1, W, w * 0.55);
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
  function drawTennisBall(cx, cy, rx, ry, rot) {
    part(() => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.45 * u - 0.55 * v + 0.7 * z;
        // 特徴的なテニスボールの白い継ぎ目カーブ
        const ca = Math.cos(rot), sa = Math.sin(rot);
        const ru = u * ca - v * sa;
        const rv = u * sa + v * ca;
        const seam = Math.abs(Math.abs(ru) - (0.34 + 0.28 * rv * rv));
        if (seam < 0.14) return W;
        if (seam < 0.2) return K;
        // 起毛フェルトの明るい網点球面
        if (lit > 0.78) return W;
        return bayer(x, y) < 0.62 - lit * 0.68 ? K : W;
      });
    }, 2);
  }

  // 静的なかごと中のボールたち
  const basketBase = new Uint32Array(N * N);
  {
    main.fill(0);
    // 1. 奥側の針金ハンドルとフレーム
    wire(44, 54, 44, 34, 3.2);
    wire(112, 54, 112, 34, 3.2);
    wire(44, 34, 112, 34, 3.2);
    // 持ち手のグリップ（黒網点）
    part(() => {
      for (let x = 62; x <= 94; x++) {
        for (let y = 30; y <= 38; y++) px(x, y, (i, j) => (j < 33 ? W : (bayer(i, j) < 0.7 ? K : W)));
      }
    }, 2);
    // 奥側のかご枠（垂直＋水平ワイヤー）
    wire(40, 56, 40, 122, 2.2);
    wire(116, 56, 116, 122, 2.2);
    wire(40, 56, 116, 56, 2.4);
    for (let x = 55; x <= 101; x += 15) wire(x, 56, x, 122, 1.8);
    for (let y = 74; y <= 116; y += 18) wire(40, y, 116, y, 1.8);

    // 2. ぎっしり積まれたテニスボール（下段→中段→上段）
    const balls = [
      // 奥側と下段
      [48, 114, 11.2, 0.3], [70, 116, 11.4, -0.5], [92, 115, 11.3, 0.8], [110, 113, 10.8, -0.2],
      [44, 96, 11.5, 0.7], [65, 97, 11.6, -0.3], [88, 97, 11.6, 0.4], [109, 95, 11.2, -0.7],
      [51, 79, 11.6, -0.4], [74, 80, 11.8, 0.6], [96, 79, 11.6, -0.5], [114, 78, 10.6, 0.2],
      // 上端から顔を覗かせる山盛り球
      [47, 64, 11.4, 0.2], [68, 63, 11.8, -0.4], [91, 63, 11.6, 0.5], [111, 65, 10.8, -0.3],
      [58, 52, 11.2, -0.2], [97, 52, 11.2, 0.6]
    ];
    for (const [bx, by, r, rot] of balls) drawTennisBall(bx, by, r, r, rot);

    // 3. 手前側の針金かご（ボールの上に立体交差）
    // 左右サイドの斜め奥行きバー
    wire(26, 68, 40, 56, 2.4);
    wire(130, 68, 116, 56, 2.4);
    wire(26, 132, 40, 122, 2.2);
    wire(130, 132, 116, 122, 2.2);
    // 手前フレーム外周
    wire(26, 68, 130, 68, 3.0);
    wire(26, 132, 130, 132, 3.0);
    wire(26, 68, 26, 132, 3.0);
    wire(130, 68, 130, 132, 3.0);
    // 手前格子
    for (let x = 47; x <= 109; x += 20.6) wire(x, 68, x, 132, 2.2);
    for (let y = 90; y <= 112; y += 21) wire(26, y, 130, y, 2.1);

    // 接地影（網点バー）
    for (let y = 136; y <= 140; y++) {
      for (let x = 28; x <= 128; x++) {
        if (bayer(x, y) < 0.52) main[y * N + x] = K;
      }
    }
    basketBase.set(main);
  }

  // 一番上のボールの2回ぽよんジャンプ（36コマ完全ループ）
  function bounceInfo(t) {
    // 1回目: 4..15（大きく）、2回目: 16..27（少し軽快）、28..35 落ち着く
    if (t >= 4 && t < 16) {
      const u = (t - 4) / 12;
      const h = Math.sin(u * Math.PI) * 28;
      const sq = (u < 0.14 || u > 0.86) ? 1.14 : 0.96;
      return { h, sq, rot: u * 2.2, hit: u > 0.88 };
    }
    if (t >= 16 && t < 27) {
      const u = (t - 16) / 11;
      const h = Math.sin(u * Math.PI) * 18;
      const sq = (u < 0.14 || u > 0.86) ? 1.1 : 0.97;
      return { h, sq, rot: 2.2 + u * 1.8, hit: u > 0.88 };
    }
    if (t === 3 || t === 27) return { h: 0, sq: 1.14, rot: 0, hit: true };
    return { h: 0, sq: 1, rot: 0, hit: false };
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const b = bounceInfo(t);
    main.set(basketBase);

    // 跳ねる主役のトップテニスボール
    const r = 12.2;
    const rx = r * b.sq;
    const ry = r / b.sq;
    const by = 48 - b.h + (r - ry);
    drawTennisBall(78, by, rx, ry, b.rot);

    // 跳ねているときのスピード弧線 / 着地時の弾み線
    if (b.h > 8) {
      part(() => {
        line(62, by + 8, 60, by + 18, K, 1.8);
        line(94, by + 8, 96, by + 18, K, 1.8);
      }, 1);
    }
    if (b.hit) {
      part(() => {
        line(56, 46, 48, 39, K, 2.1);
        line(100, 46, 108, 39, K, 2.1);
      }, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tennis_ball_hopper_wire_mono;
},
function(){
const roll_sticky_memo_cube_mono = (() => {
  // 引き出して切るロール付箋箱　12fps・36コマ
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

  // 静的な白い立方体ケースを事前焼き込み
  const cubeBase = new Uint32Array(N * N);
  {
    main.fill(0);
    // 接地影（斜めの柔らかい網点帯）
    poly([[26, 108], [76, 136], [134, 114], [126, 102], [28, 96]],
      (x, y) => (bayer(x, y) < 0.42 ? K : 0));

    // 立方体の頂点
    const T = [74, 22];
    const L = [26, 46];
    const R = [122, 46];
    const F = [74, 70];
    const LB = [26, 104];
    const RB = [122, 104];
    const FB = [74, 128];

    part(() => {
      // 上面（真っ白＋ごく薄い縁取り陰影）
      poly([T, R, F, L], (x, y) => {
        const d = (y - 22) / 48;
        return bayer(x, y) < 0.04 + d * 0.05 ? K : W;
      });
      // 左前面（明るい薄網点＋中央丸窓でロールが見える）
      poly([L, F, FB, LB], (x, y) => {
        const u = (x - 26) / 48;
        const v = (y - 46) / 68;
        return bayer(x, y) < 0.14 + v * 0.1 + (1 - u) * 0.08 ? K : W;
      });
      // 右側面（落ち着いた中濃網点＋斜線タッチ）
      poly([F, R, RB, FB], (x, y) => {
        const u = (x - 74) / 48;
        const v = (y - 46) / 68;
        const h = ((x + y) % 7 === 0) ? 0.14 : 0;
        return bayer(x, y) < 0.34 + u * 0.14 + v * 0.14 + h ? K : W;
      });
      // 稜線のシャープな描き分け
      line(L[0], L[1], F[0], F[1], K, 2.2);
      line(F[0], F[1], R[0], R[1], K, 2.2);
      line(F[0], F[1], FB[0], FB[1], K, 2.2);
      line(F[0] - 2, F[1] + 2, FB[0] - 2, FB[1] - 2, W, 1.4);
      line(L[0] + 2, L[1] + 2, F[0] - 2, F[1] + 2, W, 1.4);

      // 左前面の丸い残量確認窓（ロールの渦が見える）
      const wx = 50, wy = 86;
      dot(wx, wy, 13.5, K);
      dot(wx, wy, 11.2, (x, y) => {
        const r = Math.hypot(x - wx, y - wy);
        if (r < 4.5) return K;
        if (r < 6.0) return W;
        // 巻かれた黄色の紙層を同心円細線で
        return (Math.floor(r * 1.4) % 2 === 0) ? W : (bayer(x, y) < 0.36 ? K : W);
      });
      // 窓の小さなガラス光沢
      line(wx - 7, wy - 5, wx - 4, wy - 8, W, 1.5);

      // 上面のスリット引き出し口＋ギザギザ金属カッター刃
      poly([[48, 48], [60, 42], [100, 62], [88, 68]], K);
      // 右側の銀カッター歯（ギザギザ）
      for (let i = 0; i < 6; i++) {
        const tx = 89 + i * 2.0, ty = 67 - i * 1.0;
        px(tx, ty - 2, W);
        px(tx + 1, ty - 1, W);
      }
      // 側面下部の小さな装飾ラベル枠
      poly([[84, 86], [112, 73], [112, 92], [84, 105]], (x, y) => {
        return bayer(x, y) < 0.1 ? K : W;
      });
      line(88, 92, 108, 83, K, 1.4);
      line(88, 98, 103, 91, K, 1.4);
    }, 3);

    // 上面のスリットに詰まった黄色ロールの丸み背中
    part(() => {
      poly([[51, 46], [62, 41], [96, 58], [85, 63]], (x, y) => {
        return bayer(x, y) < 0.24 ? K : W;
      });
    }, 1);

    cubeBase.set(main);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    // 引き出され量のスムーズな往復（0.25〜1.0）
    const pull = 0.55 + 0.42 * (0.5 - 0.5 * Math.cos(ph));
    const wave = Math.sin(ph * 2) * 3.8;
    const len = 26 + pull * 30;
    main.set(cubeBase);

    // 引き出されてふわりと揺れるロール付箋の紙帯（右前面へ弧を描いて垂れる）
    part(() => {
      const topL = [82, 61], topR = [104, 51];
      const segs = 12;
      const leftEdge = [], rightEdge = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const drop = u * u * 18 + Math.sin(u * Math.PI) * 6;
        const sway = Math.sin(ph - u * 1.4) * (u * 5.5) + wave * u * u;
        const out = u * len * 0.72;
        const lx = topL[0] + out + sway * 0.4;
        const ly = topL[1] + out * 0.34 + drop - Math.sin(u * Math.PI) * 14;
        const rx = topR[0] + out + sway * 0.4;
        const ry = topR[1] + out * 0.34 + drop - Math.sin(u * Math.PI) * 14;
        leftEdge.push([lx, ly]);
        rightEdge.push([rx, ry]);
      }
      const strip = leftEdge.concat(rightEdge.slice().reverse());
      poly(strip, (x, y) => {
        // 付箋らしい明るい質感（淡い網点とわずかな罫線）
        const d = (y - 52) / 56;
        if (Math.floor((x + y * 0.4)) % 11 === 0) return bayer(x, y) < 0.25 ? K : W;
        return bayer(x, y) < 0.08 + d * 0.14 ? K : W;
      });
      // ミシン目（切り口ライン）
      const cutIdx = Math.floor(segs * 0.52);
      const cA = leftEdge[cutIdx], cB = rightEdge[cutIdx];
      for (let i = 0; i < 6; i++) {
        const f = i / 6;
        const cx = cA[0] + (cB[0] - cA[0]) * f;
        const cy = cA[1] + (cB[1] - cA[1]) * f;
        px(cx, cy, K);
        px(cx + 1, cy, K);
      }
      // 付箋の裏側のカール縁ライン
      for (let i = 1; i <= segs; i++) {
        line(leftEdge[i - 1][0], leftEdge[i - 1][1], leftEdge[i][0], leftEdge[i][1], K, 1.3);
        line(rightEdge[i - 1][0], rightEdge[i - 1][1], rightEdge[i][0], rightEdge[i][1], K, 1.3);
      }
      // 先端のわずかな丸まり影
      const tipL = leftEdge[segs], tipR = rightEdge[segs];
      line(tipL[0], tipL[1], tipR[0], tipR[1], K, 2.0);
    }, 2);

    // 引き出すときの軽快な風線
    if (pull > 0.72) {
      const tipX = 114 + pull * 14;
      part(() => {
        line(tipX, 68, tipX + 7, 63, K, 1.6);
        line(tipX + 2, 78, tipX + 9, 76, K, 1.6);
      }, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roll_sticky_memo_cube_mono;
},
function(){
const silver_wire_spool_mono = (() => {
  // 銀細工用の細銀線木製ボビン　12fps・36コマ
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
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
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
            (t >= 2 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N] ||
                        temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1])) ||
            (t >= 3 && (temp[i - 3] || temp[i + 3] || temp[i - 3 * N] || temp[i + 3 * N]))) {
          main[i] = K;
        }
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
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      if (r >= 4) { px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W); px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W); }
    }, 1);
  }

  // 静的なボビン木部フランジと接地影を事前焼き込み
  const cx = 68;
  const topY = 34, botY = 114;
  const flangeRx = 40, flangeRy = 14;
  const coilRx = 27, coilRy = 9.5;
  const spoolLower = new Uint32Array(N * N);
  const spoolUpper = new Uint32Array(N * N);
  const spoolMask = new Uint8Array(N * N);
  {
    main.fill(0);
    oval(cx + 2, botY + 18, 44, 9, (x, y) => (bayer(x, y) < 0.42 ? K : 0));
    part(() => {
      for (let y = botY + 9; y >= botY; y--) {
        oval(cx, y, flangeRx, flangeRy, (x, y0) => {
          const u = (x - cx) / flangeRx;
          if (u < -0.35) return bayer(x, y0) < 0.14 ? K : W;
          return bayer(x, y0) < 0.36 + u * 0.28 ? K : W;
        });
      }
      oval(cx, botY, flangeRx, flangeRy, (x, y) => {
        const d = Math.hypot((x - cx) / flangeRx, (y - botY) / flangeRy);
        const wood = (Math.floor(d * 8) % 3 === 0) ? 0.18 : 0;
        return bayer(x, y) < 0.08 + wood ? K : W;
      });
    }, 3);
    spoolLower.set(main);
    main.fill(0);
    part(() => {
      for (let y = topY + 8; y >= topY; y--) {
        oval(cx, y, flangeRx, flangeRy, (x, y0) => {
          const u = (x - cx) / flangeRx;
          if (u < -0.35) return bayer(x, y0) < 0.12 ? K : W;
          return bayer(x, y0) < 0.34 + u * 0.3 ? K : W;
        });
      }
      oval(cx, topY, flangeRx, flangeRy, (x, y) => {
        const u = (x - cx) / flangeRx, v = (y - topY) / flangeRy;
        const r = Math.hypot(u, v);
        const ring = (Math.abs(Math.sin(r * 16 + u * 1.1)) > 0.88) ? 0.25 : 0;
        return bayer(x, y) < 0.06 + ring + (u > 0.2 ? 0.1 : 0) ? K : W;
      });
      oval(cx, topY, 10, 4.2, K);
      oval(cx, topY + 1.2, 6, 2.2, (x, y) => bayer(x, y) < 0.4 ? K : W);
      line(cx - 28, topY + 4, cx - 10, topY + 10, W, 1.4);
    }, 3);
    spoolUpper.set(main);
    for (let i = 0; i < N * N; i++) if (spoolUpper[i]) spoolMask[i] = 1;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const gleamU = (t / 36);
    main.set(spoolLower);

    // 2. 胴体に整然と巻かれた極細の純銀ワイヤー
    part(() => {
      const yTop = topY + 11, yBot = botY + 1;
      for (let y = yTop; y <= yBot; y++) {
        const v = (y - yTop) / (yBot - yTop);
        const rx = coilRx + Math.sin(v * Math.PI) * 1.6;
        const rowGroove = (y % 3 === 0);
        const gleamPos = -0.85 + gleamU * 1.7;
        for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
          const u = (x - cx) / rx;
          const py = y + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 6.5);
          const isGleam = Math.abs(u - gleamPos) < 0.16;
          const isMainSpec = (u > -0.58 && u < -0.32);
          let col;
          if (isGleam || isMainSpec) col = rowGroove && bayer(x, py) < 0.25 ? K : W;
          else if (rowGroove && Math.abs(u) > 0.2) col = bayer(x, py) < 0.78 ? K : W;
          else col = bayer(x, py) < 0.28 + Math.max(0, u + 0.15) * 0.56 ? K : W;
          px(x, py, col);
        }
      }
      oval(cx, yTop + 1, coilRx, coilRy * 0.7, (x, y) => (bayer(x, y) < 0.22 ? K : W));
    }, 2);

    // 3. 焼き込み済み上部木製フランジを合成
    for (let i = 0; i < N * N; i++) {
      if (spoolMask[i]) main[i] = spoolUpper[i];
    }

    // 4. ボビンから右へくるりと弧を描いて伸びる先端の純銀線
    part(() => {
      const pts = [];
      const segs = 36;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        let x, y;
        if (u < 0.45) {
          const k = u / 0.45;
          x = 92 + k * 34;
          y = 84 + Math.sin(k * Math.PI * 0.5) * 14 + Math.sin(ph) * k * 2.5;
        } else {
          // くるりと優雅なループ弧を描く銀線
          const k = (u - 0.45) / 0.55;
          const a = -0.5 + k * Math.PI * 2.15;
          const lr = 16 - k * 4.5;
          x = 124 + Math.cos(a) * lr;
          y = 112 + Math.sin(a) * lr * 0.95 + Math.sin(ph) * 2.2;
        }
        pts.push([x, y, u]);
      }
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0, u0] = pts[i - 1];
        const [x1, y1] = pts[i];
        const bright = Math.abs(u0 - gleamU) < 0.14;
        line(x0, y0, x1, y1, bright ? W : W, 2.4);
        if (!bright && i % 2 === 0) px(Math.round(x0), Math.round(y0 + 1), K);
      }
      // 先端のキラリ粒子
      const end = pts[pts.length - 1];
      oval(end[0], end[1], 2.2, 2.2, W);
    }, 2);

    // 5. 金属光沢に合わせて移動するキラ星
    const spX = cx - 22 + gleamU * 44;
    star(spX, 66 + Math.sin(ph) * 6, 5 + Math.sin(gleamU * Math.PI) * 4);
    if (gleamU > 0.45) {
      const a = -0.5 + (gleamU - 0.45) / 0.55 * Math.PI * 2.15;
      star(124 + Math.cos(a) * 14, 112 + Math.sin(a) * 13, 6);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silver_wire_spool_mono;
},
function(){
const faction_reputation_seal_mono = (() => {
  // 友好度を示す蝋印リボン勲章UI　12fps・36コマ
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
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      if (r >= 4) { px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W); px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W); }
    }, 1);
  }
  function drawRibbon(side, sway) {
    const cx = 78;
    const xBase = cx + side * 16;
    const tipX = cx + side * 31 + sway;
    const yTop = 86;
    const yBot = 140;
    const notchY = 128;
    const pts = [
      [xBase - side * 11, yTop],
      [xBase + side * 12, yTop],
      [tipX + side * 13, yBot],
      [tipX + side * 1, notchY],
      [tipX - side * 11, yBot]
    ];
    part(() => {
      poly(pts, (x, y) => {
        const v = (y - yTop) / (yBot - yTop);
        // 内側ほど暗く、縁をステッチ線で装飾
        let d = (side < 0 ? 0.56 : 0.44) + v * 0.16;
        if (v < 0.25) d += 0.22; // 封蝋の落ち影
        if (((x - y + 200) % 5 === 0) && v > 0.3) d += 0.14;
        return bayer(x, y) < d ? K : W;
      });
      // 白いステッチ縁ライン
      line(pts[0][0] + side * 3, yTop + 6, pts[4][0] + side * 3, yBot - 6, W, 1.3);
      line(pts[1][0] - side * 3, yTop + 6, pts[2][0] - side * 3, yBot - 6, W, 1.3);
    }, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const swayL = Math.sin(ph) * 5.0;
    const swayR = Math.sin(ph + 0.55) * 5.5;
    const shine = -90 + (t / 36) * 210;
    main.fill(0);

    // 1. 誇らしげに揺れる二本の垂れリボン
    drawRibbon(-1, swayL);
    drawRibbon(1, swayR);

    // 2. 深紅の丸い封蝋（ぽってり波打つ外縁＋厚い盛り上がりリム）
    const cx = 78, cy = 62 + bob;
    const waxPts = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2;
      const r = 43 + Math.sin(a * 5 + 0.4) * 3.0 + Math.cos(a * 3 - 0.7) * 2.2;
      waxPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    part(() => {
      poly(waxPts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        // 斜めに走る光沢帯
        const diag = dx + dy - shine;
        if (Math.abs(diag) < 8 && r < 41) return W;
        // 外縁の厚い封蝋リム（左上白、右下濃ハッチ）
        if (r > 32) {
          const lit = -dx * 0.65 - dy * 0.75;
          if (lit > 14) return bayer(x, y) < 0.22 ? K : W;
          if (lit < -10) return K;
          return bayer(x, y) < 0.62 ? K : W;
        }
        // 中央の印盤（深い背景に黄金の握手紋が映える）
        if (r > 29) return K; // くっきり内溝
        const cross = ((x + y) % 5 === 0) ? 0.16 : 0;
        return bayer(x, y) < 0.74 + cross ? K : W;
      });
      // 内側の円形飾りリング
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * Math.PI * 2;
        const rx = cx + Math.cos(a) * 30.5, ry = cy + Math.sin(a) * 30.5;
        px(Math.round(rx), Math.round(ry), W);
      }
      // 3. 中央に白抜きで浮かび上がる「握手紋」
      // 左の袖口と腕
      poly([[cx - 24, cy - 8], [cx - 14, cy - 10], [cx - 10, cy + 5], [cx - 20, cy + 8]], W);
      line(cx - 19, cy - 7, cx - 15, cy + 6, K, 1.5);
      // 右の袖口と腕
      poly([[cx + 24, cy - 8], [cx + 14, cy - 10], [cx + 10, cy + 5], [cx + 20, cy + 8]], W);
      line(cx + 19, cy - 7, cx + 15, cy + 6, K, 1.5);
      // 握り合う手のひら
      dot(cx - 3, cy - 1, 9.5, W);
      dot(cx + 4, cy + 1, 9.0, W);
      // 親指と指の重なり線
      line(cx - 10, cy - 6, cx + 2, cy - 9, W, 3.0);
      line(cx - 4, cy - 1, cx + 8, cy + 5, K, 1.6);
      line(cx - 6, cy + 4, cx + 4, cy + 9, K, 1.6);
      line(cx - 2, cy - 4, cx + 7, cy + 1, K, 1.5);
      // 握手紋の上の小さな王冠ハート／友好星
      dot(cx, cy - 18, 2.8, W);
      line(cx - 6, cy - 15, cx - 3, cy - 16, W, 1.5);
      line(cx + 6, cy - 15, cx + 3, cy - 16, W, 1.5);
      // 蝋の上縁つや弧線
      for (let i = 0; i < 12; i++) {
        const a = 3.55 + i * 0.1;
        dot(cx + Math.cos(a) * 37, cy + Math.sin(a) * 37, 1.6, W);
      }
    }, 3);

    // 4. 光沢の通過タイミングに合わせたキラ星
    if (shine > -45 && shine < 45) {
      const sp = 1 - Math.abs(shine) / 45;
      star(cx - 22 + (shine + 45) * 0.45, cy - 22 + (shine + 45) * 0.45, 5 + sp * 6);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return faction_reputation_seal_mono;
},
function(){
const copper_measuring_spoons_mono = (() => {
  // 輪で束ねた四連の銅製計量スプーン　12fps・36コマ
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
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      if (r >= 4) { px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W); px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W); }
    }, 1);
  }
  function drawSpoon(px0, py0, ang, len, bowlR, glint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const bx = px0 + ca * len, by = py0 + sa * len;
    part(() => {
      // 柄（先端が少し細い銅フラットバー＋中央ハイライト）
      poly([
        [px0 - nx * 4.5, py0 - ny * 4.5],
        [px0 + nx * 4.5, py0 + ny * 4.5],
        [bx + nx * 2.8, by + ny * 2.8],
        [bx - nx * 2.8, by - ny * 2.8]
      ], (x, y) => {
        const dx = x - px0, dy = y - py0;
        const side = (dx * nx + dy * ny) / 4.2;
        if (side < -0.25) return W;
        return bayer(x, y) < 0.45 + side * 0.42 ? K : W;
      });
      // 柄の吊り穴
      dot(px0 + ca * 5, py0 + sa * 5, 2.0, K);
      // 銅製の丸い計量ボウル（外縁リム白＋内部窪みの深い網点コントラスト）
      dot(bx, by, bowlR, (x, y) => {
        const u = (x - bx) / bowlR, v = (y - by) / bowlR;
        const r = Math.hypot(u, v);
        if (r > 0.78) return (u + v < 0.25) ? W : K;
        // きらりと光る瞬間
        if (glint > 0.2 && Math.abs(u + v + 0.3) < 0.38) return W;
        // 内側ボウル：右下が明るく反射、左上が深い陰影（凹面の立体表現）
        const inner = 0.55 * u + 0.55 * v;
        if (inner > 0.36) return W;
        return bayer(x, y) < 0.62 - inner * 0.7 ? K : W;
      });
      // 銅リムの鋭いツヤ線
      line(bx - bowlR * 0.55, by - bowlR * 0.5, bx - bowlR * 0.15, by - bowlR * 0.72, W, 1.5);
    }, 2);
    return [bx, by];
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    // 扇のように少し広がって揃い直す
    const spread = 0.5 - 0.5 * Math.cos(ph);
    main.fill(0);

    const ringX = 78, ringY = 26;
    // 奥側リング半分
    part(() => {
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI + i / 24 * Math.PI;
        dot(ringX + Math.cos(a) * 14, ringY + Math.sin(a) * 9, 2.5, (x, y) => bayer(x, y) < 0.5 ? K : W);
      }
    }, 2);

    // 4本の銅製計量スプーン（大→小、奥→手前の順に描画）
    const specs = [
      { base: 1.57 - 0.58, open: -0.24, len: 82, r: 21 }, // 大
      { base: 1.57 - 0.18, open: -0.09, len: 74, r: 17 }, // 中
      { base: 1.57 + 0.22, open: 0.08,  len: 66, r: 14 }, // 小
      { base: 1.57 + 0.58, open: 0.22,  len: 58, r: 11 }  // 極小
    ];
    const centers = [];
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const ang = s.base + s.open * spread;
      // 揃い切った後半に4本が順々にきらりと光る
      const glintPhase = t - 20 - i * 3;
      const glint = (glintPhase >= 0 && glintPhase < 5) ? Math.sin(glintPhase / 4 * Math.PI) : 0;
      const [bx, by] = drawSpoon(ringX, ringY + 7, ang, s.len, s.r, glint);
      centers.push([bx, by, s.r, glint]);
    }

    // 手前側リング半分（柄の穴に掛かっている表現）
    part(() => {
      for (let i = 0; i <= 24; i++) {
        const a = i / 24 * Math.PI;
        dot(ringX + Math.cos(a) * 14, ringY + Math.sin(a) * 9, 2.8, (x, y) => (y < ringY + 5 ? W : (bayer(x, y) < 0.35 ? K : W)));
      }
      // 留め具の金具ビーズ
      dot(ringX + 14, ringY + 1, 3.6, W);
    }, 2);

    // 順に光るキラ星
    for (const [bx, by, r, g] of centers) {
      if (g > 0.25) star(bx - r * 0.4, by - r * 0.4, 5 + g * 5);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_measuring_spoons_mono;
},
function(){
const floating_hexagon_shelves_mono = (() => {
  // 蜂の巣状に組んだ六角壁棚　12fps・36コマ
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
  function hexPts(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3; // 平らな辺が上下に来る蜂の巣六角
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function drawHexShelf(cx, cy, rOuter, rInner) {
    const out = hexPts(cx, cy, rOuter);
    const inn = hexPts(cx, cy, rInner);
    const depth = 5;
    // 奥側の内壁影（各板の厚みが立体に見える）
    part(() => {
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        const p0 = out[i], p1 = out[j], p2 = inn[j], p3 = inn[i];
        // 上と右下の板で濃淡を変える
        const shade = i === 0 ? 0.56 : i === 1 ? 0.14 : i === 2 ? 0.34 : i === 3 ? 0.28 : i === 4 ? 0.08 : 0.44;
        poly([p0, p1, p2, p3], (x, y) => {
          const wood = (Math.floor((x * 0.3 + y * 0.5)) % 6 === 0) ? 0.14 : 0;
          return bayer(x, y) < shade + wood ? K : W;
        });
      }
      // 内壁の奥行きパネル（底板の影・上板の影）
      poly([inn[1], inn[2], [inn[2][0] + 2, inn[2][1] - depth], [inn[1][0] - 2, inn[1][1] - depth]],
        (x, y) => (bayer(x, y) < 0.22 ? K : W));
      poly([inn[4], inn[5], [inn[5][0] - 2, inn[5][1] + depth], [inn[4][0] + 2, inn[4][1] + depth]],
        (x, y) => (bayer(x, y) < 0.62 ? K : W));
      // 六角エッジの引き締め線
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        line(inn[i][0], inn[i][1], inn[j][0], inn[j][1], K, 1.5);
      }
    }, 2);
  }
  function drawLeaf(bx, by, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 7; i++) {
      const u = i / 7;
      const w = Math.sin(Math.pow(u, 0.7) * Math.PI) * wid;
      pts.push([bx + ca * len * u + nx * w, by + sa * len * u + ny * w]);
    }
    for (let i = 6; i >= 1; i--) {
      const u = i / 7;
      const w = Math.sin(Math.pow(u, 0.7) * Math.PI) * wid;
      pts.push([bx + ca * len * u - nx * w, by + sa * len * u - ny * w]);
    }
    part(() => {
      poly(pts, (x, y) => {
        const side = (x - bx) * nx + (y - by) * ny;
        return side > 0 ? (bayer(x, y) < 0.42 ? K : W) : (bayer(x, y) < 0.14 ? K : W);
      });
      line(bx, by, bx + ca * len * 0.85, by + sa * len * 0.85, K, 1);
    }, 2);
  }
  function star(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
    }, 1);
  }

  // 静的な3連六角棚＋鉢本体
  const shelfBase = new Uint32Array(N * N);
  const cL = [51, 52], cR = [105, 52], cB = [78, 99];
  {
    main.fill(0);
    // 蜂の巣配置（左・右・下中央）
    drawHexShelf(cL[0], cL[1], 32, 24);
    drawHexShelf(cR[0], cR[1], 32, 24);
    drawHexShelf(cB[0], cB[1], 32, 24);

    // 左棚の小鉢（陶器鉢）
    part(() => {
      poly([[42, 62], [60, 62], [57, 74], [45, 74]], (x, y) => (x < 48 ? W : (bayer(x, y) < 0.42 ? K : W)));
      poly([[40, 59], [62, 59], [62, 63], [40, 63]], (x, y) => (x < 48 ? W : (bayer(x, y) < 0.25 ? K : W)));
    }, 2);
    // 右棚の小本2冊＋丸い飾り球
    part(() => {
      poly([[94, 52], [100, 52], [100, 74], [94, 74]], (x, y) => bayer(x, y) < 0.56 ? K : W);
      poly([[101, 47], [107, 47], [107, 74], [101, 74]], (x, y) => bayer(x, y) < 0.16 ? K : W);
      dot(113, 68, 6.2, (x, y) => ((x - 113) + (y - 68) < -1 ? W : (bayer(x, y) < 0.44 ? K : W)));
    }, 2);
    // 下棚の鉢（葉が垂れやすい背高鉢）
    part(() => {
      poly([[68, 108], [88, 108], [84, 121], [72, 121]], (x, y) => (x < 75 ? W : (bayer(x, y) < 0.48 ? K : W)));
      poly([[66, 104], [90, 104], [90, 109], [66, 109]], (x, y) => (x < 74 ? W : (bayer(x, y) < 0.26 ? K : W)));
    }, 2);

    shelfBase.set(main);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const sway = Math.sin(ph) * 0.14;
    const sway2 = Math.sin(ph + 1.2) * 0.16;
    main.set(shelfBase);

    // 左棚の小鉢の揺れる若葉（3枚）
    drawLeaf(51, 59, -1.9 + sway, 17, 4.6);
    drawLeaf(51, 59, -1.1 + sway * 0.8, 16, 4.4);
    drawLeaf(51, 59, -2.55 - sway * 0.6, 12, 3.6);

    // 下棚の小鉢のふんわり揺れる緑葉（3枚）
    drawLeaf(78, 104, -1.6 + sway2, 19, 5.2);
    drawLeaf(78, 104, -2.35 + sway2 * 0.8, 16, 4.4);
    drawLeaf(78, 104, -0.78 - sway2 * 0.7, 16, 4.4);

    // 木枠を温かく巡る柔らかな光粒キラリ
    const p1 = Math.sin(ph) * 0.5 + 0.5;
    if (p1 > 0.6) star(30, 32, 3 + (p1 - 0.6) * 10);
    const p2 = Math.sin(ph + 2.1) * 0.5 + 0.5;
    if (p2 > 0.6) star(124, 34, 3 + (p2 - 0.6) * 10);
    const p3 = Math.sin(ph + 4.2) * 0.5 + 0.5;
    if (p3 > 0.6) star(100, 118, 3 + (p3 - 0.6) * 8);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_hexagon_shelves_mono;
},
function(){
const cordless_mini_mop_mono = (() => {
  // 二枚パッドの電動回転モップ　12fps・32コマ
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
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
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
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
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      if (r >= 4) { px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W); px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W); }
    }, 1);
  }
  // 青いマイクロファイバー回転円盤パッド（逆向き回転）
  function drawPad(cx, cy, rx, ry, ang) {
    part(() => {
      // 外周のふわふわモップ房
      const tufts = 16;
      for (let i = 0; i < tufts; i++) {
        const a = ang + i / tufts * Math.PI * 2;
        const tx = cx + Math.cos(a) * (rx + 2.5);
        const ty = cy + Math.sin(a) * (ry + 2.0);
        oval(tx, ty, 5.2, 3.8, (x, y) => bayer(x, y) < (i % 2 === 0 ? 0.56 : 0.34) ? K : W);
      }
      // 厚み側面
      for (let y = cy + 6; y >= cy; y--) {
        oval(cx, y, rx, ry, (x, y0) => bayer(x, y0) < 0.72 ? K : W);
      }
      // パッド上面（回転する放射模様で逆回転をくっきり見せる）
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r = Math.hypot(u, v);
        const a = Math.atan2(v, u) - ang;
        const spoke = Math.cos(a * 6);
        if (r < 0.25) return K;
        return bayer(x, y) < (spoke > 0.2 ? 0.64 : 0.28) ? K : W;
      });
    }, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = t / 32 * Math.PI * 2;
    const vib = Math.sin(ph * 4) * 1.2;
    main.fill(0);

    // 1. 床の薄いツヤ楕円影
    oval(78, 122, 62, 14, (x, y) => (bayer(x, y) < 0.22 ? K : 0));

    // 2. 二枚の青い回転パッド（左＝時計回り、右＝反時計回り）
    drawPad(50, 108 + vib, 30, 14, ph * 2);
    drawPad(106, 108 - vib, 30, 14, -ph * 2);

    // 3. 白い丸型ヘッド本体（ひょうたん型に2枚を覆うクリーンなカバー）
    part(() => {
      // ヘッドの厚み（下側面）
      oval(52, 95 + vib, 31, 16, (x, y) => bayer(x, y) < 0.36 ? K : W);
      oval(104, 95 - vib, 31, 16, (x, y) => bayer(x, y) < 0.36 ? K : W);
      poly([[52, 80 + vib], [104, 80 - vib], [104, 111 - vib], [52, 111 + vib]],
        (x, y) => bayer(x, y) < 0.34 ? K : W);
      // 上面の真っ白カバー（ツヤ帯と縁取り）
      oval(52, 87 + vib, 30, 15, (x, y) => {
        const v = (y - (87 + vib)) / 15;
        return bayer(x, y) < (v < 0.2 ? 0.04 : 0.14) ? K : W;
      });
      oval(104, 87 - vib, 30, 15, (x, y) => {
        const v = (y - (87 - vib)) / 15;
        return bayer(x, y) < (v < 0.2 ? 0.04 : 0.14) ? K : W;
      });
      poly([[52, 72 + vib], [104, 72 - vib], [104, 102 - vib], [52, 102 + vib]],
        (x, y) => {
          const v = (y - 72) / 30;
          return bayer(x, y) < (v < 0.2 ? 0.03 : 0.12) ? K : W;
        });
      // 中央の電池ドームと操作ボタン（点滅LED）
      oval(78, 84, 15, 8.5, (x, y) => (y < 82 ? W : (bayer(x, y) < 0.32 ? K : W)));
      const ledOn = Math.sin(ph * 2) > 0;
      oval(78, 83, 4.2, 2.5, ledOn ? W : K);
      // つやハイライト弧線
      line(34, 80, 50, 75, W, 2.2);
      line(96, 75, 116, 79, W, 2.2);
    }, 3);

    // 4. 斜め上へ伸びるコードレス柄と握りハンドル
    part(() => {
      // ジョイント軸
      oval(78, 74, 8, 5, (x, y) => bayer(x, y) < 0.56 ? K : W);
      // 支柱（白パイプに金属光沢）
      poly([[73, 72], [83, 72], [99, 26], [89, 26]], (x, y) => {
        const side = (x - (78 + (72 - y) * 0.34));
        if (side < -1.2) return W;
        return bayer(x, y) < 0.45 ? K : W;
      });
      // バッテリーグリップ部（上端）
      poly([[88, 30], [104, 24], [108, 34], [92, 40]], (x, y) => bayer(x, y) < 0.7 ? K : W);
      oval(105, 27, 6.2, 4.5, (x, y) => bayer(x, y) < 0.62 ? K : W);
      // グリップの小さな白筋
      line(92, 33, 102, 29, W, 1.5);
    }, 3);

    // 5. 逆回転を示す弧線矢印と弾む光粒
    part(() => {
      line(20, 121, 34, 128, K, 1.8);
      line(136, 121, 122, 128, K, 1.8);
      line(18, 114, 22, 122, K, 1.8);
      line(138, 114, 134, 122, K, 1.8);
    }, 1);

    // 光粒が左右交互にぴょんと弾む
    const pA = ((t % 16) / 16);
    star(22 + pA * 10, 110 - Math.sin(pA * Math.PI) * 18, 3 + Math.sin(pA * Math.PI) * 5);
    const pB = (((t + 8) % 16) / 16);
    star(134 - pB * 10, 110 - Math.sin(pB * Math.PI) * 18, 3 + Math.sin(pB * Math.PI) * 5);
    const pC = (((t + 4) % 16) / 16);
    star(78, 128 - Math.sin(pC * Math.PI) * 10, 3 + Math.sin(pC * Math.PI) * 3);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cordless_mini_mop_mono;
},
function(){
const covered_wooden_bridge_mono = (() => {
  // 赤い板壁と屋根の屋根付き木橋　12fps・36コマ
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

  // 静的な橋建築・石垣・切妻屋根を焼き込み
  const bridgeBase = new Uint32Array(N * N);
  {
    main.fill(0);
    // 1. 両岸の石垣橋台
    part(() => {
      // 左岸石垣
      poly([[14, 92], [44, 92], [46, 128], [14, 128]], (x, y) => {
        const row = Math.floor(y / 8);
        const mort = (y % 8 === 0) || ((x + row * 7) % 14 === 0);
        if (mort) return K;
        return bayer(x, y) < 0.28 + (y - 92) * 0.008 ? K : W;
      });
      // 右岸石垣
      poly([[112, 92], [142, 92], [142, 128], [110, 128]], (x, y) => {
        const row = Math.floor(y / 8);
        const mort = (y % 8 === 0) || ((x + row * 7) % 14 === 0);
        if (mort) return K;
        return bayer(x, y) < 0.42 + (y - 92) * 0.008 ? K : W;
      });
      // 岸上の小さな草むら
      for (const gx of [18, 28, 124, 134]) {
        poly([[gx - 5, 93], [gx, 84], [gx + 5, 93]], (x, y) => bayer(x, y) < 0.35 ? K : W);
      }
    }, 2);

    // 2. 橋桁のアーチ影と梁
    part(() => {
      poly([[38, 92], [118, 92], [118, 102], [38, 102]], (x, y) => {
        const v = (y - 92) / 10;
        return bayer(x, y) < 0.52 + v * 0.3 ? K : W;
      });
      // 木製のトラス補強梁
      for (let x = 44; x < 114; x += 14) {
        line(x, 92, x + 7, 102, K, 2);
        line(x + 7, 102, x + 14, 92, K, 2);
      }
    }, 2);

    // 3. 赤い板張りの側壁と入口切妻面
    part(() => {
      // 正面（左側）入口の三角妻面
      poly([[18, 56], [42, 28], [62, 56], [62, 92], [18, 92]], (x, y) => {
        const plank = (x % 5 === 0);
        if (plank) return K;
        return bayer(x, y) < 0.36 ? K : W;
      });
      // 入口の暗い木造トンネル開口
      poly([[26, 92], [26, 66], [36, 56], [46, 66], [46, 92]], (x, y) => {
        return bayer(x, y) < 0.86 ? K : W;
      });
      // 入口の白い枠トリム
      line(25, 92, 25, 65, W, 2.2);
      line(25, 65, 36, 55, W, 2.2);
      line(36, 55, 47, 65, W, 2.2);
      line(47, 65, 47, 92, W, 2.2);

      // 右側の赤い板張り長壁
      poly([[60, 56], [134, 56], [134, 92], [60, 92]], (x, y) => {
        // 縦の板目ペン線
        if (x % 6 === 0) return K;
        const underEave = y < 63 ? 0.25 : 0;
        const cross = ((x + y) % 8 === 0) ? 0.14 : 0;
        return bayer(x, y) < 0.52 + underEave + cross ? K : W;
      });
      // 軒下と床の白い化粧縁板
      line(60, 91, 134, 91, W, 2.2);
      line(60, 58, 134, 58, W, 1.5);
    }, 3);

    // 4. 暗い切妻屋根（こけら葺き横段＋棟木の白ハイライト）
    part(() => {
      // 大屋根の側面
      poly([[42, 26], [122, 26], [139, 57], [56, 57]], (x, y) => {
        const course = (y % 5 === 0);
        if (course) return K;
        const v = (y - 26) / 31;
        // 屋根の深い陰影＋斜め葺き線
        const shingle = (((x + (Math.floor(y / 5) * 4)) % 8) === 0) ? 0.18 : 0;
        return bayer(x, y) < 0.62 + v * 0.22 + shingle ? K : W;
      });
      // 左手前破風板（真っ白で縁取りくっきり）
      poly([[12, 57], [42, 25], [60, 57], [54, 59], [42, 33], [18, 59]], W);
      // 棟木の白いハイライトライン
      line(42, 26, 122, 26, W, 2.8);
      line(42, 28, 122, 28, K, 1.4);
      // 軒先の細い白縁
      line(56, 56, 139, 56, W, 1.6);
    }, 3);

    bridgeBase.set(main);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const shift = t * 1.4;
    main.set(bridgeBase);

    // 1. 橋の下をさらさら流れる川面（波形白線と網点の流れ）
    part(() => {
      poly([[42, 106], [114, 106], [114, 132], [42, 132]], (x, y) => {
        const v = (y - 106) / 26;
        const wave = Math.sin((x - shift * 2.5) * 0.18 + v * 3.5);
        // 橋の下の暗い水影
        if (y < 112) return bayer(x, y) < 0.58 ? K : W;
        // さらさら光る川面の白波スジ
        if (wave > 0.72) return W;
        return bayer(x, y) < 0.34 + v * 0.18 ? K : W;
      });
      // 横方向に流れるきらきら白波アクセント
      for (let i = 0; i < 4; i++) {
        const wy = 113 + i * 5;
        const wx = 46 + ((shift * 2.4 + i * 19) % 58);
        line(wx, wy, wx + 11, wy, W, 1.6);
      }
      // 川底の手前引き締め縁
      line(44, 132, 112, 132, K, 2);
    }, 1);

    // 2. 右側壁の3つの小窓（温かく明るく光って呼吸する）
    const glow = Math.sin(ph) * 0.5 + 0.5;
    for (let i = 0; i < 3; i++) {
      const wx = 72 + i * 20;
      const wy = 68;
      const bright = Math.sin(ph + i * 0.9) > -0.25;
      part(() => {
        // 窓枠
        poly([[wx - 1, wy - 1], [wx + 11, wy - 1], [wx + 11, wy + 13], [wx - 1, wy + 13]], K);
        // ガラス面
        poly([[wx, wy], [wx + 10, wy], [wx + 10, wy + 12], [wx, wy + 12]],
          (x, y) => bright ? W : (bayer(x, y) < 0.25 ? K : W));
        // 十字格子
        line(wx + 5, wy, wx + 5, wy + 12, K, 1.4);
        line(wx, wy + 6, wx + 10, wy + 6, K, 1.4);
      }, 1);
      // 窓の小さな光りキラリ
      if (bright && glow > 0.5 && i === 1) {
        part(() => {
          line(wx + 5, wy - 5, wx + 5, wy - 3, W, 1.5);
        }, 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return covered_wooden_bridge_mono;
}
]);
