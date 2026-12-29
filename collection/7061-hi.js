window.pixelBatch("7061-hi",[
function(){
const paper_airplane_loop_hi = (() => {
  // 宙返りする白い紙飛行機　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outP = rgb("#324766");
  const topWingR = R("#d4e2f0", "#e6f0fa", "#f2f8ff", "#ffffff");
  const midFoldR = R("#a3b9d1", "#bccfe3", "#d4e4f2");
  const bellyR = R("#6e84a3", "#859cba", "#9fb5cf");
  const trailR = R("#7ec9f2", "#a8e0ff", "#d4f2ff", "#eefaff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = outP, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 滑らかな傾き付き宙返りループ軌道（全体が中央〜余白に綺麗に収まる）
  function loopPos(s) {
    // s: 0..2*PI
    const cx = 82, cy = 82;
    const x = cx + Math.sin(s) * 44 - Math.sin(s * 2) * 5;
    const y = cy - Math.cos(s) * 34 + Math.sin(s) * 10;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);

    // 1. 淡い水色の飛行ループ線（破線＋飛行機の後ろで滑らかに濃くなる軌道）
    for (let i = 0; i < 64; i++) {
      const s = (i / 64) * Math.PI * 2;
      const [lx, ly] = loopPos(s);
      // 飛行機後方からの経過角度
      let back = ph - s;
      while (back < 0) back += Math.PI * 2;
      const isDash = (i % 4) < 2;
      if (back > 0.25 && back < 5.1) {
        const fade = clamp(1 - back / 5.1, 0, 1);
        if (back < 2.2) {
          // 直後の濃い滑らかな飛行線
          const r = fade > 0.72 ? 2.4 : 1.5;
          oval(lx, ly, r, r, trailR[fade > 0.8 ? 3 : fade > 0.55 ? 2 : 1]);
        } else if (isDash) {
          // 遠い軌跡は軽快な水色破線
          oval(lx, ly, 1.3, 1.3, trailR[fade > 0.35 ? 1 : 0]);
        }
      }
    }

    // 2. 現在の飛行機位置と進行方向（接線ベクトル）
    const [px0, py0] = loopPos(ph);
    const [px1, py1] = loopPos(ph + 0.05);
    const ang = Math.atan2(py1 - py0, px1 - px0);
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const bank = Math.sin(ph) * 0.25;

    function xf(u, v) {
      return [px0 + u * cs - v * sn, py0 + u * sn + v * cs];
    }

    // 3. 白い紙飛行機（くっきりした折り目と多段の青白い紙陰影）
    part(() => {
      // 奥翼（上面・最も明るい白）
      const farWing = [
        xf(28, 0),
        xf(-20, -19 + bank * 6),
        xf(-14, -4)
      ];
      poly(farWing, (x, y) => {
        const dx = (x - px0) * cs + (y - py0) * sn;
        const lit = clamp(0.84 + dx * 0.008, 0.4, 1);
        return pick(topWingR, lit, x, y, 0.35);
      });

      // 中央の深い折り目（腹面三角形・濃い青灰影）
      const keel = [
        xf(28, 0),
        xf(-14, -4),
        xf(-17, 11)
      ];
      poly(keel, (x, y) => {
        const dx = (x - px0) * cs + (y - py0) * sn;
        return pick(bellyR, clamp(0.45 + dx * 0.01, 0, 1), x, y, 0.45);
      });

      // 折り返し谷面（中間トーン）
      const crease = [
        xf(28, 0),
        xf(-17, 11),
        xf(-12, 3)
      ];
      poly(crease, (x, y) => {
        const dx = (x - px0) * cs + (y - py0) * sn;
        return pick(midFoldR, clamp(0.55 + dx * 0.01, 0, 1), x, y, 0.4);
      });

      // 手前翼（純白〜淡い青のシャープな折り紙翼）
      const nearWing = [
        xf(28, 0),
        xf(-12, 3),
        xf(-24, 16 + bank * 5)
      ];
      poly(nearWing, (x, y) => {
        const dx = (x - px0) * cs + (y - py0) * sn;
        return pick(topWingR, clamp(0.76 + dx * 0.01, 0.35, 1), x, y, 0.4);
      });

      // 尖った先端から翼縁に沿ってくっきり白いエッジハイライト
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const p1 = xf(28 - u * 48, -u * (19 - bank * 6));
        const p2 = xf(28 - u * 40, u * 3);
        px(p1[0], p1[1], rgb("#ffffff"));
        px(p2[0], p2[1], rgb("#eef6ff"));
      }
    }, outP, 2);

    // 4. 宙返りの頂点付近できらりと光る小さな白い風星
    if (t > 2 && t < 16) {
      const sx = 128, sy = 38;
      const sz = t < 9 ? 3 : 2;
      for (let d = -sz; d <= sz; d++) {
        buf[sy * N + sx + d] = rgb("#ffffff");
        buf[(sy + d) * N + sx] = rgb("#ffffff");
      }
      buf[sy * N + sx] = rgb("#a8e0ff");
    }
    if (t > 16 && t < 28) {
      const sx = 30, sy = 122;
      buf[sy * N + sx] = rgb("#d4f2ff");
      buf[sy * N + sx - 1] = rgb("#ffffff");
      buf[sy * N + sx + 1] = rgb("#ffffff");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_airplane_loop_hi;
},
function(){
const pixel_glitch_shatter_fx_hi = (() => {
  // モザイク片が跳ねる電脳グリッチ波　12fps・20コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const outD = rgb("#120c21");
  const cyanR = R("#0b6682", "#14a3bf", "#24e0f5", "#8cf5ff", "#e6fdff");
  const magR = R("#7a104f", "#bd1c77", "#f5319d", "#ff87c9", "#ffe6f4");
  const whiteC = rgb("#ffffff");
  const iceC = rgb("#d4f4ff");
  const violetC = rgb("#682bd9");

  function rect(x, y, w, h, c) {
    const x0 = Math.max(8, Math.round(x));
    const y0 = Math.max(10, Math.round(y));
    const x1 = Math.min(N - 9, Math.round(x + w - 1));
    const y1 = Math.min(N - 11, Math.round(y + h - 1));
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        buf[j * N + i] = c;
      }
    }
  }

  // 外枠付きグリッチブロック（背景透明でもくっきり映える）
  function block(x, y, w, h, col, edge, hi) {
    rect(x - 1, y - 1, w + 2, h + 2, edge);
    rect(x, y, w, h, col);
    if (w >= 4 && h >= 4) {
      rect(x, y, w, 2, hi);
      rect(x, y, 2, h, hi);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 20) + 20) % 20;
    const wave = (t % 10) / 10; // 10コマ周期で2連リズムの電脳波
    const burst = Math.sin(wave * Math.PI);
    const snap = Math.floor(t / 2); // ステップ状のデジタル感

    buf.fill(0);

    // 1. 鋭く走る水平走査線スライス（びりっと横切る）
    const slices = [
      { y: 48, off: (t % 4) * 6 - 9, w: 84, col: cyanR[3] },
      { y: 66, off: ((t + 2) % 4) * -7 + 10, w: 92, col: magR[3] },
      { y: 82, off: (snap % 3) * 8 - 8, w: 100, col: whiteC },
      { y: 98, off: ((t + 1) % 3) * -8 + 7, w: 88, col: cyanR[2] },
      { y: 115, off: (t % 4) * 5 - 7, w: 76, col: magR[2] }
    ];
    for (let i = 0; i < slices.length; i++) {
      const s = slices[i];
      const show = (t + i * 3) % 5 < 3;
      if (!show) continue;
      const hw = s.w * (0.55 + burst * 0.45) * 0.5;
      const sx = 82 + s.off - hw;
      // 走査線本体＋わずかな暗縁
      rect(sx - 1, s.y - 1, hw * 2 + 2, 4, outD);
      rect(sx, s.y, hw * 2, 2, s.col);
      // 端のドット欠片
      if (i % 2 === 0) rect(sx - 6, s.y, 4, 2, magR[2]);
      else rect(sx + hw * 2 + 3, s.y, 4, 2, cyanR[2]);
    }

    // 2. 中心コアの白い電脳閃光ブロック（ずれ重なり表現）
    const coreShift = ((snap % 3) - 1) * 5;
    const coreH = 38 + Math.round(burst * 14);
    const coreW = 28 + Math.round(burst * 10);
    // 左シアン残像・右マゼンタ残像・中央白核
    block(82 - coreW / 2 - 10 - burst * 8, 82 - coreH / 2 + coreShift, coreW, coreH, cyanR[2], outD, cyanR[4]);
    block(82 - coreW / 2 + 10 + burst * 8, 82 - coreH / 2 - coreShift, coreW, coreH, magR[2], outD, magR[4]);
    block(82 - coreW / 2 + coreShift, 82 - coreH / 2, coreW, coreH, whiteC, outD, iceC);
    // コア内の切り裂きスリット（電脳ノイズ模様）
    const slitY = 70 + ((t * 7) % 24);
    rect(82 - coreW / 2 + coreShift, slitY, coreW, 3, violetC);
    rect(82 - coreW / 2 + coreShift + 4, slitY + 7, coreW - 8, 2, cyanR[2]);

    // 3. 左右へリズミカルに弾け飛ぶ大小のモザイク片
    const shardDefs = [
      { dir: -1, y: 42, sz: 10, base: 16, col: cyanR, delay: 0 },
      { dir: 1, y: 46, sz: 12, base: 18, col: magR, delay: 2 },
      { dir: -1, y: 60, sz: 14, base: 20, col: magR, delay: 4 },
      { dir: 1, y: 64, sz: 10, base: 22, col: cyanR, delay: 1 },
      { dir: -1, y: 80, sz: 15, base: 24, col: cyanR, delay: 3 },
      { dir: 1, y: 84, sz: 14, base: 22, col: magR, delay: 5 },
      { dir: -1, y: 100, sz: 12, base: 19, col: magR, delay: 6 },
      { dir: 1, y: 102, sz: 13, base: 21, col: cyanR, delay: 2 },
      { dir: -1, y: 118, sz: 9, base: 15, col: cyanR, delay: 4 },
      { dir: 1, y: 116, sz: 11, base: 16, col: magR, delay: 7 },
      // 白い小さなスパーク片
      { dir: -1, y: 52, sz: 6, base: 26, col: [whiteC, whiteC, iceC, whiteC, whiteC], delay: 5 },
      { dir: 1, y: 74, sz: 7, base: 29, col: [whiteC, whiteC, iceC, whiteC, whiteC], delay: 1 },
      { dir: -1, y: 92, sz: 7, base: 28, col: [whiteC, whiteC, iceC, whiteC, whiteC], delay: 3 },
      { dir: 1, y: 110, sz: 6, base: 25, col: [whiteC, whiteC, iceC, whiteC, whiteC], delay: 6 }
    ];

    for (let i = 0; i < shardDefs.length; i++) {
      const sh = shardDefs[i];
      const age = ((t + sh.delay) % 10) / 10;
      const dist = sh.base + Math.sin(age * Math.PI) * 26;
      const jitY = Math.round((hash2(snap, i * 11) - 0.5) * 10);
      const shrink = age > 0.72 ? Math.max(4, sh.sz - Math.round((age - 0.72) * 20)) : sh.sz;
      const sx = 82 + sh.dir * dist - shrink / 2;
      const sy = sh.y + jitY - shrink / 2;
      // 矩形の横長モザイク感を強調
      const w = i % 3 === 0 ? shrink + 4 : shrink;
      const h = i % 3 === 0 ? Math.max(5, shrink - 3) : shrink;
      block(sx, sy, w, h, sh.col[2], outD, sh.col[4]);
    }

    // 4. 外周に散る細かいピクセル砂ノイズ
    for (let k = 0; k < 14; k++) {
      const sx = Math.round(24 + hash2(t * 7 + k, 13) * 114);
      const sy = Math.round(34 + hash2(k * 5, t * 3 + 7) * 96);
      const col = k % 3 === 0 ? cyanR[3] : k % 3 === 1 ? magR[3] : whiteC;
      rect(sx, sy, 3, 2, col);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pixel_glitch_shatter_fx_hi;
},
function(){
const magnetic_page_bookmark_hi = (() => {
  // ページを挟む猫耳磁石しおり　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outC = rgb("#3b2116");
  const furR = R("#87441c", "#b35f25", "#d97e32", "#f09e4a", "#fcbd6f", "#ffdba3");
  const stripeR = R("#572610", "#7a3616", "#9c4a1d");
  const creamR = R("#c4b299", "#dfd0b8", "#f2e7d5", "#fffaf0");
  const earPinkR = R("#c96b7e", "#e68e9e", "#fab6c2", "#ffd6de");
  const paperR = R("#b8c2d1", "#d4dce8", "#eaeff5", "#ffffff");
  const magSilver = R("#616e80", "#8c9cb0", "#b8c7d9", "#e3ecf5");
  const eyeDark = rgb("#21161b");
  const noseC = rgb("#e86f86");
  const cheekC = rgb("#ffa6b5");
  const sparkGold = rgb("#ffe366");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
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
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = outC, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    // 上下のしおりパーツがパカッと開き、ぱちんと合わさって可愛く揺れる
    let openGap = 0;
    if (t < 8) openGap = Math.sin((t / 8) * Math.PI) * 14;
    const snapBounce = (t >= 8 && t < 15) ? Math.sin(((t - 8) / 7) * Math.PI * 2) * 0.08 * (1 - (t - 8) / 7) : 0;
    const sway = Math.sin(ph) * 0.05 + snapBounce;

    const cs = Math.cos(sway), sn = Math.sin(sway);
    const pivX = 82, pivY = 26;
    function xf(u, v) {
      const dx = u - pivX, dy = v - pivY;
      return [pivX + dx * cs - dy * sn, pivY + dx * sn + dy * cs];
    }

    buf.fill(0);

    // 1. 奥側の折り返しバックパーツ（少しずれて磁石面と白い裏紙がチラッと見える）
    const backShift = Math.round(openGap * 0.55);
    part(() => {
      const bxPts = [
        xf(48 + backShift * 0.25, 32),
        xf(116 + backShift * 0.25, 32),
        xf(116 + backShift * 0.25, 134 - backShift * 0.2),
        xf(82 + backShift * 0.25, 146 - backShift * 0.2),
        xf(48 + backShift * 0.25, 134 - backShift * 0.2)
      ];
      poly(bxPts, (x, y) => {
        const dy = (y - 32) / 114;
        return pick(creamR, clamp(0.75 - dy * 0.35 + (hash2(x, y) - 0.5) * 0.08, 0, 1), x, y, 0.55);
      });
      // 内側に付いた丸い銀色の磁石シート
      const magPos = xf(82 + backShift * 0.2, 118 - backShift * 0.2);
      oval(magPos[0], magPos[1], 14, 11, (x, y) => pick(magSilver, clamp(0.72 - (y - magPos[1]) / 18, 0, 1), x, y, 0.4));
      oval(magPos[0], magPos[1], 9, 7, magSilver[1]);
    }, outC, 1);

    // 2. 挟まれる本のページの小さな角端（白色）
    part(() => {
      const pPts = [xf(34, 28), xf(130, 28), xf(130, 38), xf(34, 38)];
      poly(pPts, (x, y) => pick(paperR, clamp(0.85 - (y - 28) / 14, 0, 1), x, y, 0.35));
      for (let i = 0; i < 4; i++) {
        const a = xf(38, 30 + i * 2), b = xf(126, 30 + i * 2);
        px(a[0], a[1], paperR[1]);
        px(b[0], b[1], paperR[1]);
      }
    }, rgb("#616e80"), 1);

    // 3. 折り目のヒンジ金具リボン（上部・二つ折り部分）
    part(() => {
      poly([xf(48, 22), xf(116, 22), xf(116, 36), xf(48, 36)], (x, y) => {
        return pick(furR, clamp(0.78 - (y - 22) / 18, 0, 1), x, y, 0.45);
      });
    }, outC, 1);

    // 4. 手前の猫耳マグネット表フラップ（開くときは上へパタッと傾く感じ）
    const flapLift = Math.round(openGap * 0.65);
    const flapSq = 1.0 - openGap * 0.015;
    function ff(u, v) {
      const vy = 32 + (v - 32) * flapSq - flapLift;
      return xf(u, vy);
    }

    part(() => {
      // しおり本体カード（丸み下端＋可愛い茶トラ猫の顔＆耳）
      const earL = [ff(48, 52), ff(50, 22), ff(72, 42)];
      const earR = [ff(116, 52), ff(114, 22), ff(92, 42)];
      const cardPts = [
        ff(48, 36), ff(116, 36),
        ff(118, 92), ff(112, 128), ff(82, 138), ff(52, 128), ff(46, 92)
      ];

      // 下地（艶あり紙ラミネート＆茶トラ毛並み）
      poly(cardPts, (x, y) => {
        const dx = (x - 82) / 36, dy = (y - 76) / 60;
        const fuzz = (hash2(x >> 1, y) - 0.5) * 0.08;
        // 額のしましま茶トラ柄（中央3本と左右ひたい）
        const foreheadStripe = dy < -0.25 && dy > -0.68 && (Math.abs(dx) < 0.1 || (Math.abs(dx) > 0.25 && Math.abs(dx) < 0.36));
        const cheekStripe = dy > -0.1 && dy < 0.2 && Math.abs(dx) > 0.65;
        if (foreheadStripe || cheekStripe) {
          return pick(stripeR, clamp(0.65 - dy * 0.2 + fuzz, 0, 1), x, y, 0.5);
        }
        // 下部のクリーム色の胸毛・顎まわり
        if (dy > 0.22 + Math.abs(dx) * 0.18) {
          return pick(creamR, clamp(0.84 - (dy - 0.22) * 0.45 + fuzz, 0, 1), x, y, 0.5);
        }
        const lit = clamp(0.76 - dy * 0.28 - dx * 0.14 + fuzz, 0, 1);
        return pick(furR, lit, x, y, 0.55);
      });

      // ピンと立った猫耳（外は茶トラ・中はピンク）
      poly(earL, (x, y) => pick(furR, clamp(0.78 - (y - 24) / 34, 0, 1), x, y, 0.45));
      poly(earR, (x, y) => pick(furR, clamp(0.70 - (y - 24) / 34, 0, 1), x, y, 0.45));
      poly([ff(53, 47), ff(54, 30), ff(66, 43)], (x, y) => pick(earPinkR, clamp(0.75 - (y - 30) / 20, 0, 1), x, y, 0.4));
      poly([ff(111, 47), ff(110, 30), ff(98, 43)], (x, y) => pick(earPinkR, clamp(0.72 - (y - 30) / 20, 0, 1), x, y, 0.4));

      // ラミネートカードの左上から斜めに入る艶光帯
      for (let k = 0; k < 26; k++) {
        const p = ff(54 + k * 0.9, 44 + k * 0.65);
        px(p[0], p[1], rgb("#fff2d4"));
      }

      // 可愛い丸目＋白ハイライト＋ほっぺ＋鼻＆「ω」口
      const el = ff(67, 74), er = ff(97, 74);
      oval(el[0], el[1], 4.5, 5.2, eyeDark);
      oval(er[0], er[1], 4.5, 5.2, eyeDark);
      px(el[0] - 1, el[1] - 2, rgb("#ffffff")); px(el[0], el[1] - 2, rgb("#ffffff"));
      px(er[0] - 1, er[1] - 2, rgb("#ffffff")); px(er[0], er[1] - 2, rgb("#ffffff"));
      px(el[0] + 1, el[1] + 2, rgb("#f5d6b3"));
      px(er[0] + 1, er[1] + 2, rgb("#f5d6b3"));

      // ほっぺピンク
      const cl = ff(58, 84), cr = ff(106, 84);
      oval(cl[0], cl[1], 5, 3, cheekC);
      oval(cr[0], cr[1], 5, 3, cheekC);

      // 小さな三角鼻とにっこり口
      const ns = ff(82, 82);
      oval(ns[0], ns[1], 3.2, 2.2, noseC);
      px(ns[0] - 1, ns[1] - 1, rgb("#ffd6de"));
      for (let s = -1; s <= 1; s += 2) {
        for (let k = 1; k <= 5; k++) {
          const mp = ff(82 + s * k, 85 + Math.round(Math.sin((k / 5) * Math.PI) * 3));
          px(mp[0], mp[1], outC);
        }
      }

      // ひげ（左右2本ずつ）
      for (const s of [-1, 1]) {
        for (let k = 0; k < 10; k++) {
          const w1 = ff(82 + s * (20 + k), 80 - k * 0.15);
          const w2 = ff(82 + s * (20 + k), 85 + k * 0.2);
          px(w1[0], w1[1], stripeR[0]);
          px(w2[0], w2[1], stripeR[0]);
        }
      }

      // しおり下側のアクセントリボン印
      const badge = ff(82, 114);
      oval(badge[0], badge[1], 11, 5, (x, y) => pick(earPinkR, clamp(0.75 - (y - badge[1]) / 10, 0, 1), x, y, 0.35));
      px(badge[0], badge[1], rgb("#ffffff"));
    }, outC, 2);

    // 5. 「ぱちん！」と閉じた瞬間の小さな星キラリ
    if (t >= 8 && t <= 12) {
      const sz = t === 9 || t === 10 ? 5 : 3;
      const sx = 128, sy = 104;
      for (let k = -sz; k <= sz; k++) {
        buf[sy * N + sx + k] = sparkGold;
        buf[(sy + k) * N + sx] = sparkGold;
      }
      buf[sy * N + sx] = rgb("#ffffff");
      // 反対側の小さな「ぱちっ」線
      buf[110 * N + 34] = rgb("#fff4b8");
      buf[110 * N + 33] = sparkGold;
      buf[108 * N + 36] = rgb("#fff4b8");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_page_bookmark_hi;
},
function(){
const japanese_tansu_tea_cabinet_hi = (() => {
  // ガラス引き戸のレトロ水屋箪笥　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outW = rgb("#21120c");
  const woodR = R("#2e1810", "#452417", "#5e321f", "#7a432a", "#995738", "#b8714a", "#d49166");
  const darkWoodR = R("#1a0e09", "#29160e", "#3b2015", "#4f2c1e");
  const glassR = R("#5a7c82", "#7ca3a8", "#a2c7c9", "#cbe6e6", "#ebf7f7");
  const ironR = R("#1f2129", "#363a47", "#52586b", "#7a8299");
  const brassR = R("#6b4a18", "#a67526", "#deaa3e", "#f7d46c");
  const cupBlue = R("#285587", "#3d7bb3", "#70a8d9", "#d4eaf7");
  const cupWhite = R("#a9b5bd", "#cfd9de", "#edf2f5", "#ffffff");
  const teapotGreen = R("#294f3a", "#3d7354", "#629c76", "#95c9a4");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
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
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = outW, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function woodTex(x, y, base, horizontal = true) {
    const coord = horizontal ? y : x;
    const along = horizontal ? x : y;
    const grain = Math.sin(coord * 0.55 + Math.sin(along * 0.09) * 1.6) * 0.10 + (hash2(x >> 1, y) - 0.5) * 0.07;
    return clamp(base + grain, 0, 1);
  }

  // 静的な箪笥枠・棚・引き出し・中の茶器を焼き込み
  const cabinetStatic = new Uint32Array(N * N);
  function bakeCabinet() {
    buf.fill(0);

    // 1. 側面奥パネル・天板・台座・外枠
    part(() => {
      // 右側面（3/4の奥行き）
      poly([[128, 30], [144, 22], [144, 130], [128, 138]], (x, y) => {
        return pick(woodR, woodTex(x, y, 0.28 - (y - 30) * 0.001, false), x, y, 0.55);
      });
      // 天板上面（張り出し庇付き）
      poly([[18, 28], [36, 20], [146, 20], [130, 28]], (x, y) => {
        return pick(woodR, woodTex(x, y, 0.78 - (x - 20) * 0.002, true), x, y, 0.5);
      });
      // 正面外板（全体枠）
      rect(20, 28, 108, 110, (x, y) => pick(woodR, woodTex(x, y, 0.55 - (y - 28) * 0.0016 - (x - 20) * 0.0012, true), x, y, 0.55));
      // 天板フロント縁ハイライト
      rect(18, 26, 112, 5, (x, y) => pick(woodR, woodTex(x, y, y < 28 ? 0.85 : 0.45, true), x, y, 0.45));
      // 下部の脚・袴（台輪）
      rect(20, 132, 108, 8, (x, y) => pick(darkWoodR, clamp(0.45 - (y - 132) * 0.05, 0, 1), x, y, 0.4));
      rect(26, 138, 14, 4, darkWoodR[0]);
      rect(108, 138, 14, 4, darkWoodR[0]);
      // コーナー金具（L字黒鉄）
      for (const [cx, cy] of [[20, 31], [120, 31], [20, 126], [120, 126]]) {
        rect(cx, cy, 8, 2, ironR[1]);
        rect(cx === 20 ? cx : cx + 6, cy, 2, 7, ironR[1]);
      }

      // 2. 上段の棚内部（暗い奥壁と中棚板、急須と湯呑み！）
      rect(28, 36, 92, 46, (x, y) => pick(darkWoodR, clamp(0.28 + (y - 36) * 0.005, 0, 1), x, y, 0.45));
      // 奥の棚板
      rect(28, 59, 92, 3, woodR[3]);
      rect(28, 62, 92, 2, darkWoodR[0]);

      // 上段の茶器（青白湯呑み2客・白皿重ね）
      oval(48, 57, 8, 2.5, cupWhite[2]);
      oval(48, 55, 8, 2.5, cupWhite[3]);
      oval(48, 53, 8, 2.5, cupWhite[3]);
      for (const ux of [74, 96]) {
        rect(ux - 5, 49, 10, 9, (x, y) => pick(cupWhite, clamp(0.75 - (x - ux) * 0.06, 0, 1), x, y, 0.35));
        rect(ux - 5, 52, 10, 2, cupBlue[1]);
        oval(ux, 49, 5, 1.5, cupWhite[3]);
      }
      // 下段の茶器（緑の急須＋木製茶筒）
      oval(52, 73, 10, 7, (x, y) => pick(teapotGreen, clamp(0.72 - (x - 45) * 0.03 - (y - 68) * 0.04, 0, 1), x, y, 0.45));
      oval(52, 66, 5, 2, teapotGreen[3]);
      px(52, 64, teapotGreen[2]);
      // 急須注ぎ口と持ち手
      rect(61, 69, 4, 2, teapotGreen[2]);
      rect(40, 71, 3, 2, woodR[4]);
      // 右側の赤茶の茶筒
      rect(82, 66, 10, 14, (x, y) => pick(R("#542117", "#873726", "#bd543c", "#e68065"), clamp(0.75 - (x - 82) * 0.08, 0, 1), x, y, 0.4));
      rect(81, 66, 12, 3, brassR[2]);

      // 3. 下段の小引き出し3つ＋大引き出し2つ（黒鉄取手＆真鍮座金）
      // 中仕切り横板
      rect(24, 83, 100, 4, woodR[5]);
      rect(24, 87, 100, 2, darkWoodR[0]);

      // 小引き出し3列（上）
      for (let i = 0; i < 3; i++) {
        const dx = 28 + i * 31, dy = 91;
        rect(dx, dy, 29, 14, (x, y) => pick(woodR, woodTex(x, y, 0.62 - (y - dy) * 0.015, true), x, y, 0.5));
        rect(dx, dy, 29, 1, woodR[6]);
        rect(dx, dy + 13, 29, 1, darkWoodR[0]);
        // 取手
        rect(dx + 10, dy + 5, 9, 4, brassR[1]);
        rect(dx + 11, dy + 6, 7, 2, ironR[2]);
      }
      // 大引き出し2列（下）
      for (let i = 0; i < 2; i++) {
        const dx = 28 + i * 47, dy = 109;
        rect(dx, dy, 45, 19, (x, y) => pick(woodR, woodTex(x, y, 0.58 - (y - dy) * 0.012, true), x, y, 0.5));
        rect(dx, dy, 45, 1, woodR[6]);
        rect(dx, dy + 18, 45, 1, darkWoodR[0]);
        // 和風環取手
        rect(dx + 16, dy + 6, 13, 6, brassR[2]);
        rect(dx + 18, dy + 7, 9, 4, ironR[1]);
        rect(dx + 19, dy + 8, 7, 2, ironR[3]);
      }
    }, outW, 2);

    cabinetStatic.set(buf);
  }
  bakeCabinet();

  // 格子ガラス引き戸の描画
  function drawGlassDoor(x0, y0, w, h, front) {
    const shadeOff = front ? 0.08 : -0.05;
    // 半透明ガラス風の柔らかい反射＋格子木枠（完全不透明・ディザで奥の茶器が透けて見える！）
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const isFrame = (x - x0 < 3) || (x0 + w - 1 - x < 3) || (y - y0 < 3) || (y0 + h - 1 - y < 3);
        const isMuntinV = Math.abs((x - x0) - Math.floor(w / 2)) <= 1;
        const isMuntinH = Math.abs((y - y0) - Math.floor(h / 2)) <= 1;
        if (isFrame || isMuntinV || isMuntinH) {
          buf[y * N + x] = pick(woodR, woodTex(x, y, (front ? 0.64 : 0.48) - (isFrame && y < y0 + 3 ? -0.1 : 0), true), x, y, 0.45);
        } else {
          // ガラス面：斜めの白光筋＋Bayerディザで奥の茶器をほんのり見せる
          const diag = Math.abs((x - x0) * 0.8 + (y - y0) * 1.1 - 36);
          const diag2 = Math.abs((x - x0) * 0.8 + (y - y0) * 1.1 - 44);
          if (diag < 3.5) {
            buf[y * N + x] = glassR[4];
          } else if (diag2 < 2.2) {
            buf[y * N + x] = glassR[3];
          } else if (bayer(x, y) > (front ? 0.56 : 0.46)) {
            buf[y * N + x] = pick(glassR, clamp(0.45 + shadeOff - (y - y0) * 0.008, 0, 1), x, y, 0.35);
          }
        }
      }
    }
    // 引き手（丸い掘込み木引手）
    const pullX = front ? x0 + w - 6 : x0 + 4;
    rect(pullX, y0 + 18, 3, 9, darkWoodR[0]);
    px(pullX + 1, y0 + 19, brassR[3]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    // 引き戸がすっと少し左に滑って開き、しばらくしてすっと閉じる
    let slide = 0;
    if (t < 10) slide = Math.sin((t / 10) * Math.PI * 0.5) * 16;
    else if (t < 18) slide = 16;
    else if (t < 28) slide = Math.cos(((t - 18) / 10) * Math.PI * 0.5) * 16;
    else slide = 0;

    buf.set(cabinetStatic);

    // 奥（左）のガラス引き戸（静止）
    drawGlassDoor(28, 36, 48, 46, false);

    // 手前（右）のガラス引き戸（滑って動く）
    drawGlassDoor(Math.round(72 - slide), 36, 48, 46, true);

    // 戸を閉じたときのわずかな木艶キラリ
    if (t === 28 || t === 29) {
      const gx = 92, gy = 54;
      buf[gy * N + gx] = rgb("#ffffff");
      buf[gy * N + gx - 1] = glassR[3];
      buf[gy * N + gx + 1] = glassR[3];
      buf[(gy - 1) * N + gx] = glassR[3];
      buf[(gy + 1) * N + gx] = glassR[3];
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_tansu_tea_cabinet_hi;
},
function(){
const fluffy_shiba_curl_tail_hi = (() => {
  // くるんと巻いた柴犬の尾　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outC = rgb("#472414");
  const redFurR = R("#7a3719", "#a34c20", "#c9662a", "#e38239", "#f5a254", "#ffc27a");
  const creamFurR = R("#b89e82", "#d4bfa4", "#e8d8bf", "#f5ebda", "#fffaf0");
  const motionC = rgb("#ffd996");
  const heartPink = rgb("#ff85a2");

  const pivX = 82, pivY = 128;

  // 高密度な毛束スパイラル尾を初期化時に1回だけ焼き込む（毎フレームは高速回転＋しなり）
  const tailSprite = new Uint32Array(N * N);
  function bakeTail() {
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    function px(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
      tmp[y * N + x] = c;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }

    // 付け根の丸み
    const rootX = pivX, rootY = pivY - 12;
    for (let y = rootY - 20; y <= rootY + 14; y++) {
      for (let x = rootX - 24; x <= rootX + 24; x++) {
        const d = Math.hypot((x - rootX) / 21, (y - rootY) / 14);
        if (d <= 1.0) {
          const lit = clamp(0.68 - (y - rootY) * 0.035 - (x - rootX) * 0.015 + (hash2(x, y) - 0.5) * 0.08, 0, 1);
          px(x, y, pick(creamFurR, lit, x, y, 0.55));
        }
      }
    }

    // スパイラル毛束
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const ang = 1.55 - u * Math.PI * 1.92;
      const rad = 42 - u * 23;
      const sx = pivX + Math.cos(ang) * rad;
      const sy = pivY - 56 + Math.sin(ang) * rad * 1.05;
      const rr = 16 + Math.sin(u * Math.PI) * 14 - u * 6;
      const x0 = Math.floor(sx - rr - 4), x1 = Math.ceil(sx + rr + 4);
      const y0 = Math.floor(sy - rr - 4), y1 = Math.ceil(sy + rr + 4);
      const outwardX = Math.cos(ang), outwardY = Math.sin(ang);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - sx, dy = y - sy;
          const d = Math.hypot(dx, dy);
          const pa = Math.atan2(dy, dx);
          const tuft = Math.sin(pa * 9 + u * 11) * 1.9 + Math.cos(pa * 5 - u * 7) * 1.1;
          if (d <= rr + tuft) {
            const outDot = (dx * outwardX + dy * outwardY) / (rr || 1);
            const hairLine = Math.sin((dx * -outwardY + dy * outwardX) * 0.72 + hash2(x >> 1, y >> 1) * 1.3) * 0.12;
            const isCream = u > 0.72 || outDot < -0.18 + (u * 0.22);
            const lit = clamp(0.62 - (dy / rr) * 0.26 - (dx / rr) * 0.16 + hairLine + (hash2(x, y) - 0.5) * 0.08, 0, 1);
            px(x, y, isCream ? pick(creamFurR, clamp(lit + 0.12, 0, 1), x, y, 0.6) : pick(redFurR, lit, x, y, 0.6));
          }
        }
      }
    }

    // 巻きの中心のくるり陰影
    const cx = pivX + 6, cy = pivY - 56;
    for (let y = cy - 10; y <= cy + 10; y++) {
      for (let x = cx - 10; x <= cx + 10; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < 5.5) px(x, y, redFurR[0]);
        else if (d < 8.5 && bayer(x, y) > 0.45) px(x, y, redFurR[1]);
      }
    }

    // 外枠2pxの濃茶アウトライン
    for (let y = Math.max(8, by0 - 2); y <= Math.min(N - 9, by1 + 2); y++) {
      for (let x = Math.max(8, bx0 - 2); x <= Math.min(N - 9, bx1 + 2); x++) {
        const idx = y * N + x;
        if (tmp[idx]) { tailSprite[idx] = tmp[idx]; continue; }
        for (let k = 1; k <= 2; k++) {
          if (tmp[idx - k] || tmp[idx + k] || tmp[idx - k * N] || tmp[idx + k * N]) {
            tailSprite[idx] = outC;
            break;
          }
        }
      }
    }
  }
  bakeTail();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const wag = Math.sin(ph * 2) * 0.17;
    const tipLag = Math.sin(ph * 2 - 0.55) * 4.5;
    const bob = Math.abs(Math.sin(ph * 2)) * 2.5;
    const cs = Math.cos(-wag), sn = Math.sin(-wag);

    buf.fill(0);

    // 1. 可愛く左右へ揺れる元気なモーションアーク線
    const arcSide = Math.sin(ph * 2) > 0.25 ? 1 : (Math.sin(ph * 2) < -0.25 ? -1 : 0);
    if (arcSide !== 0) {
      const baseX = arcSide > 0 ? 128 : 34;
      for (let k = -8; k <= 8; k++) {
        const ax = baseX + arcSide * Math.round(Math.cos(k * 0.16) * 5);
        const ay = 64 + k * 2;
        buf[ay * N + ax] = motionC;
        buf[ay * N + ax + arcSide] = rgb("#fff0cc");
      }
      for (let k = -5; k <= 5; k++) {
        const ax = baseX + arcSide * (7 + Math.round(Math.cos(k * 0.2) * 3));
        const ay = 64 + k * 2;
        buf[ay * N + ax] = rgb("#ffebc2");
      }
    }

    // 2. 高速逆写像回転＋毛先の遅れしなりでぷりぷり揺らす
    for (let y = 7; y <= 140; y++) {
      const dy = y - pivY + bob;
      const shear = tipLag * Math.max(0, (pivY - y) / 110);
      const row = y * N;
      for (let x = 16; x <= 148; x++) {
        const dx = x - pivX - shear;
        const sx = Math.round(pivX + dx * cs - dy * sn);
        const sy = Math.round(pivY + dx * sn + dy * cs);
        if (sx >= 6 && sx < N - 6 && sy >= 6 && sy < N - 6) {
          const c = tailSprite[sy * N + sx];
          if (c) buf[row + x] = c;
        }
      }
    }

    // 3. 嬉しい小さなピンクのハート粒がぽんと跳ねる
    const hAge = t % 12;
    if (hAge < 9) {
      const p = hAge / 9;
      const hx = 122 + (t >= 12 ? -80 : 0);
      const hy = Math.round(44 - p * 14);
      if (hy > 12) {
        buf[hy * N + hx] = heartPink;
        buf[(hy - 1) * N + hx - 1] = heartPink;
        buf[(hy - 1) * N + hx + 1] = heartPink;
        buf[hy * N + hx - 1] = heartPink;
        buf[hy * N + hx + 1] = heartPink;
        buf[(hy + 1) * N + hx] = heartPink;
        buf[(hy - 1) * N + hx - 2] = rgb("#ffc9d6");
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fluffy_shiba_curl_tail_hi;
},
function(){
const sea_glass_crab_spirit_hi = (() => {
  // 色ガラスを背負う浜辺の精霊ガニ　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outCrab = rgb("#2b384d");
  const outGlass = rgb("#1b3b4a");
  const shellR = R("#94a4bd", "#b8c7db", "#d8e3f0", "#eef4fa", "#ffffff");
  const glassBlueR = R("#1a528a", "#267abd", "#42a8e6", "#7fd4fa", "#c4eeff", "#f0fbff");
  const glassGreenR = R("#156157", "#23917e", "#3cc2a5", "#7ce8cb", "#c2f7e8", "#f0fff9");
  const glassWhiteR = R("#8fb0bd", "#b4d2dc", "#d4ebf2", "#ebf8fc", "#ffffff");
  const eyeGlow = rgb("#2be0ff");
  const eyeCore = rgb("#14283d");
  const cheekC = rgb("#9ce8ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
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
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function pipe(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const steps = Math.max(1, Math.ceil(len * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      oval(cx, cy, r, r, (x, y) => pick(ramp, clamp(0.75 - (y - cy) * 0.14 - (x - cx) * 0.08, 0, 1), x, y, 0.4));
    }
  }
  function part(draw, edge = outCrab, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // すりガラス艶のある丸いシーグラス欠片
  function seaGlass(cx, cy, rx, ry, rot, ramp, glowPhase) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    part(() => {
      for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 4); y++) {
        for (let x = Math.floor(cx - rx - 4); x <= Math.ceil(cx + rx + 4); x++) {
          const dx = x - cx, dy = y - cy;
          const u = (dx * cs + dy * sn) / rx;
          const v = (-dx * sn + dy * cs) / ry;
          const ang = Math.atan2(v, u);
          const pebble = 1.0 - 0.08 * Math.cos(ang * 3 + 0.6) - 0.05 * Math.sin(ang * 5);
          const d = Math.hypot(u, v) / pebble;
          if (d <= 1.0) {
            // すりガラスらしい内側の柔らかな透過光＋丸いハイライト
            const frost = (hash2(x, y) - 0.5) * 0.09;
            const innerGlow = Math.max(0, 1 - Math.hypot(u - 0.15, v - 0.3)) * 0.25 + glowPhase * 0.12;
            const rim = d > 0.78 ? 0.18 : 0;
            const lit = clamp(0.45 + innerGlow + rim - v * 0.28 - u * 0.15 + frost, 0, 1);
            px(x, y, pick(ramp, lit, x, y, 0.5));
          }
        }
      }
      // つややかな丸い白光沢
      oval(cx - rx * 0.32, cy - ry * 0.32, rx * 0.26, ry * 0.18, ramp[ramp.length - 1]);
    }, outGlass, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const scuttleX = Math.round(Math.sin(ph) * 6);
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 3);
    const cx = 82 + scuttleX, cy = 104 - bob;

    // 左右ハサミが交互にぱちぱち鳴る
    const snapL = Math.max(0, Math.sin(ph * 2));
    const snapR = Math.max(0, Math.sin(ph * 2 + Math.PI));

    buf.fill(0);

    // 地面の小さな淡い影
    oval(cx, 128, 38, 4.5, (x, y) => {
      const q = Math.hypot((x - cx) / 38, (y - 128) / 4.5);
      return q < 0.8 && bayer(x, y) < 0.52 ? rgb("#9db5c7") : 0;
    });

    // 1. 6本の軽快に歩くカニ脚（左右3本ずつ交互ステップ）
    part(() => {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const step = Math.sin(ph * 4 + i * 2.1 + (side < 0 ? 0 : Math.PI)) * 4;
          const baseX = cx + side * (22 + i * 3);
          const baseY = cy + 6 + i * 3;
          const kneeX = baseX + side * 14;
          const kneeY = baseY - 3 + Math.min(0, step);
          const footX = baseX + side * 22 + step * 0.4;
          const footY = 123 - Math.max(0, -step * 0.8);
          pipe(baseX, baseY, kneeX, kneeY, 3.0, shellR);
          pipe(kneeX, kneeY, footX, footY, 2.2, shellR);
        }
      }
    }, outCrab, 1);

    // 2. 背中に積まれた青・緑・白の丸いシーグラス欠片の精霊山
    const gBob = Math.sin(ph * 2 - 0.35) * 1.2;
    seaGlass(cx - 18, cy - 16 + gBob, 14, 11, -0.35, glassGreenR, Math.sin(ph) * 0.5 + 0.5);
    seaGlass(cx + 17, cy - 17 + gBob, 15, 11, 0.28, glassBlueR, Math.cos(ph) * 0.5 + 0.5);
    seaGlass(cx - 4, cy - 26 + gBob, 16, 13, 0.12, glassWhiteR, Math.sin(ph + 1) * 0.5 + 0.5);
    seaGlass(cx + 10, cy - 34 + gBob, 11, 9, -0.25, glassGreenR, Math.cos(ph + 1) * 0.5 + 0.5);
    seaGlass(cx - 12, cy - 37 + gBob, 12, 10, 0.32, glassBlueR, Math.sin(ph + 2) * 0.5 + 0.5);
    seaGlass(cx, cy - 46 + gBob, 10, 8, 0.05, glassBlueR, Math.cos(ph + 2) * 0.5 + 0.5);

    // 3. 白い精霊ガニの丸い甲羅と顔
    part(() => {
      oval(cx, cy, 31, 18, (x, y) => {
        const u = (x - cx) / 31, v = (y - cy) / 18;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(0.24 + 0.72 * Math.max(0, -0.38 * u - 0.48 * v + 0.78 * z), 0, 1);
        return pick(shellR, lit, x, y, 0.5);
      });
      // 小さな水色の精霊チーク
      oval(cx - 15, cy + 5, 4.5, 2.5, cheekC);
      oval(cx + 15, cy + 5, 4.5, 2.5, cheekC);
      // ちょこんと飛び出た目柄と輝く精霊の瞳
      for (const s of [-1, 1]) {
        pipe(cx + s * 11, cy - 12, cx + s * 13, cy - 20, 2.4, shellR);
        oval(cx + s * 13, cy - 21, 4.2, 4.5, eyeCore);
        oval(cx + s * 13, cy - 21, 2.4, 2.6, eyeGlow);
        px(cx + s * 13 - 1, cy - 22, rgb("#ffffff"));
      }
      // 可愛い小さな口弧
      for (let k = -4; k <= 4; k++) {
        px(cx + k, cy + 5 + Math.round((k * k) / 10), outCrab);
      }
    }, outCrab, 2);

    // 4. 交互にぱちぱち鳴る両ハサミ（腕を上げ下げ）
    for (const [side, snap] of [[-1, snapL], [1, snapR]]) {
      part(() => {
        const lift = Math.round(snap * 8);
        const ax = cx + side * 26, ay = cy - 4;
        const ex = cx + side * 42, ey = cy - 14 - lift;
        pipe(ax, ay, ex, ey, 3.6, shellR);
        // ハサミの丸い本体
        oval(ex + side * 3, ey - 8, 10, 9, (x, y) => {
          const u = (x - ex) / 10, v = (y - (ey - 8)) / 9;
          return pick(shellR, clamp(0.76 - u * 0.25 * side - v * 0.35, 0, 1), x, y, 0.45);
        });
        // 開閉する指先（上刃・下刃）
        const openGap = Math.round(snap * 5);
        oval(ex + side * 6, ey - 15 - openGap, 5, 3.5, shellR[4]);
        oval(ex + side * 1, ey - 14 + openGap * 0.3, 4.5, 3.2, shellR[3]);
      }, outCrab, 1);

      // パチッ！と鳴った瞬間の小さな精霊光粒
      if (snap > 0.78) {
        const sx = cx + side * 48;
        const sy = cy - 42;
        buf[sy * N + sx] = rgb("#ffffff");
        buf[(sy - 1) * N + sx] = rgb("#9ceeff");
        buf[(sy + 1) * N + sx] = rgb("#9ceeff");
        buf[sy * N + sx - 1] = rgb("#9ceeff");
        buf[sy * N + sx + 1] = rgb("#9ceeff");
      }
    }

    // 5. 背中のシーグラスから淡く漂う小さな精霊光粒
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 8) % 24;
      if (age > 16) continue;
      const p = age / 16;
      const gx = Math.round(cx + (i - 1) * 18 + Math.sin(p * Math.PI * 2) * 3);
      const gy = Math.round(cy - 54 - p * 16);
      if (gy > 10) {
        buf[gy * N + gx] = i === 1 ? rgb("#d9fffa") : rgb("#b8efff");
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_glass_crab_spirit_hi;
},
function(){
const titration_conical_drop_hi = (() => {
  // 色が変わる中和滴定フラスコ　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixRgb(a, b, f) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    const r1 = b & 255, g1 = (b >> 8) & 255, b1 = (b >> 16) & 255;
    const r = Math.round(r0 + (r1 - r0) * f);
    const g = Math.round(g0 + (g1 - g0) * f);
    const bl = Math.round(b0 + (b1 - b0) * f);
    return (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outG = rgb("#21384a");
  const glassR = R("#5e8aa3", "#8cb6cc", "#b8d9e8", "#ddf0f7", "#ffffff");
  const clearLiqR = R("#8ab2c7", "#b0d5e6", "#d2edf7", "#e8f8fc", "#ffffff");
  const pinkLiqR = R("#b84b7a", "#de6f9b", "#f596ba", "#ffc2d8", "#ffe6ef");
  const valveTeal = R("#165963", "#248794", "#3cb6c4", "#7ee0eb");
  const markC = rgb("#325870");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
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
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = outG, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 三角フラスコの内側半幅関数（首から下へ広がる）
  function flaskHW(y) {
    if (y < 92) return 11;
    if (y < 140) return 11 + ((y - 92) / 48) * 30;
    return 41 - Math.pow((y - 140) / 8, 2) * 5;
  }

  // ビュレット（上部ガラス管・目盛・コック）を静的焼き込み
  const buretteStatic = new Uint32Array(N * N);
  function bakeBurette() {
    buf.fill(0);
    part(() => {
      // 上の細いガラス管（y: 12..54）＋テーパー先端（54..66）
      for (let y = 12; y <= 66; y++) {
        const hw = y <= 54 ? 6.5 : Math.max(1.8, 6.5 - ((y - 54) / 12) * 4.7);
        for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
          const un = (x - 82) / hw;
          // 内部の試薬溶液＋ガラス左右屈折
          if (y >= 20 && y <= 52 && Math.abs(un) < 0.72) {
            px(x, y, pick(clearLiqR, clamp(0.65 - un * 0.25, 0, 1), x, y, 0.4));
          } else {
            const lit = clamp(0.5 + 0.45 * Math.exp(-Math.pow((un + 0.48) / 0.3, 2)) + 0.25 * Math.exp(-Math.pow((un - 0.75) / 0.25, 2)), 0, 1);
            px(x, y, pick(glassR, lit, x, y, 0.35));
          }
        }
      }
      // ガラスの目盛り線
      for (let y = 18; y <= 46; y += 5) {
        rect(79, y, y % 10 === 8 ? 5 : 3, 1, markC);
      }
      // 上端リムリング
      oval(82, 12, 8.2, 2.5, glassR[3]);
      // ビュレットの青緑活栓（コックつまみ）
      rect(73, 49, 18, 5, (x, y) => pick(valveTeal, clamp(0.75 - (y - 49) / 6, 0, 1), x, y, 0.35));
      oval(95, 51, 4.5, 5.5, (x, y) => pick(valveTeal, clamp(0.78 - (y - 47) / 10, 0, 1), x, y, 0.4));
      oval(70, 51, 2.5, 4, valveTeal[2]);
    }, outG, 1);
    buretteStatic.set(buf);
  }
  bakeBurette();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(buretteStatic);

    // 滴下リズム：0..17 透明→桃色変化サイクル、18..35 桃色→透明に戻る（ふわり滑らか変化）
    const dropPhase = t % 18;
    const isPinkTurn = t < 18;
    // 液体色が滑らかに変化（雫が水面に触れる dropPhase === 11 付近からふわりと広がる！）
    let pinkAmt = 0;
    if (isPinkTurn) {
      pinkAmt = dropPhase < 11 ? 0.05 : clamp((dropPhase - 11) / 6, 0, 1);
    } else {
      pinkAmt = dropPhase < 11 ? 1.0 : clamp(1 - (dropPhase - 11) / 6, 0, 1);
    }

    // 1. 下の三角フラスコ（ガラス背壁→液面→液体→前面ガラス反射ハイライト）
    const liqTopY = 114;
    const rippleAge = dropPhase >= 11 ? (dropPhase - 11) / 6 : -1;

    part(() => {
      // フラスコ全体シルエット（首・円錐・底丸み）
      for (let y = 76; y <= 148; y++) {
        const hw = flaskHW(y);
        for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
          const un = (x - 82) / (hw || 1);
          // ガラス外縁の厚み
          if (Math.abs(un) > 0.89 || y > 144) {
            const lit = clamp(0.42 + 0.5 * Math.exp(-Math.pow((un + 0.82) / 0.16, 2)) + 0.35 * Math.exp(-Math.pow((un - 0.88) / 0.14, 2)), 0, 1);
            px(x, y, pick(glassR, lit, x, y, 0.35));
            continue;
          }

          // 液体エリア
          if (y >= liqTopY) {
            // 雫着水時のわずかな水面波
            const waveOffset = rippleAge >= 0 ? Math.sin(Math.abs(un) * 10 - rippleAge * 10) * (1 - rippleAge) * 1.4 : 0;
            const depth = clamp((y - liqTopY) / (144 - liqTopY), 0, 1);
            const lit = clamp(0.76 - depth * 0.38 - Math.abs(un) * 0.18 + waveOffset * 0.08, 0, 1);
            // 透明色帯と淡い桃色帯をふわりとブレンド
            const cClear = pick(clearLiqR, lit, x, y, 0.45);
            const cPink = pick(pinkLiqR, lit, x, y, 0.45);
            // 着水中心から同心円状に色が染まる演出
            let localPink = pinkAmt;
            if (dropPhase >= 11 && isPinkTurn) {
              const distC = Math.hypot(un * 0.9, (y - liqTopY) / 34);
              const waveR = ((dropPhase - 11) / 5) * 1.45;
              localPink = distC < waveR ? 1.0 : 0.12;
            }
            px(x, y, mixRgb(cClear, cPink, localPink));
            continue;
          }

          // 上部ガラス空洞の薄い反射（ディザ透明表現）
          if (bayer(x, y) > 0.72) {
            px(x, y, glassR[2]);
          } else {
            px(x, y, rgb("#edf7fc"));
          }
        }
      }

      // 液面の楕円メニスカスと波紋リング
      oval(82, liqTopY, flaskHW(liqTopY) - 3, 4.2, (x, y) => {
        const q = Math.hypot((x - 82) / (flaskHW(liqTopY) - 3), (y - liqTopY) / 4.2);
        const cClear = clearLiqR[q > 0.8 ? 4 : 2];
        const cPink = pinkLiqR[q > 0.8 ? 4 : 2];
        if (rippleAge >= 0 && Math.abs(q - rippleAge * 0.95) < 0.18) return rgb("#ffffff");
        return mixRgb(cClear, cPink, pinkAmt);
      });

      // フラスコ上部のガラス口リム
      oval(82, 76, 13.5, 3.2, (x, y) => pick(glassR, clamp(0.76 - (x - 82) * 0.03, 0, 1), x, y, 0.35));
      oval(82, 76, 10, 1.8, rgb("#dcecf5"));

      // 斜め側壁に走るクッキリ白いガラス艶反射ハイライト
      for (let y = 94; y <= 140; y++) {
        const hw = flaskHW(y);
        const gx = Math.round(82 - hw + 5);
        px(gx, y, rgb("#ffffff"));
        if (y > 100 && y < 136) px(gx + 1, y, rgb("#e8f6ff"));
        // 右側反対面の細長い反射線
        const rx = Math.round(82 + hw - 4);
        if (y % 2 === 0 || y > 116) px(rx, y, glassR[3]);
      }
      // フラスコ内の小さな白色目盛り
      for (const my of [106, 122, 134]) {
        rect(93, my, 5, 1, markC);
      }
    }, outG, 2);

    // 2. ビュレット先端から膨らみ落ちる雫
    if (dropPhase < 12) {
      if (dropPhase < 5) {
        // 先端でぷっくり膨らむ雫
        const r = 1.6 + (dropPhase / 4) * 2.2;
        oval(82, 68 + r * 0.4, r, r * 1.25, (x, y) => {
          return pick(clearLiqR, clamp(0.8 - (y - 68) * 0.08, 0, 1), x, y, 0.3);
        });
        px(81, 68, rgb("#ffffff"));
      } else {
        // 落下する雫（重力加速）
        const fp = (dropPhase - 5) / 6;
        const dy = Math.round(72 + fp * fp * 41);
        part(() => {
          oval(82, dy, 3.2, 4.4, (x, y) => pick(clearLiqR, clamp(0.88 - (y - dy) * 0.08, 0, 1), x, y, 0.3));
          px(81, dy - 2, rgb("#ffffff"));
        }, outG, 1);
      }
    }

    // 3. 中和完了の淡いピンク煌めき粒
    if (pinkAmt > 0.65 && (t % 6 < 4)) {
      const sx = 64 + ((t * 7) % 36);
      const sy = 104 - (t % 5) * 3;
      buf[sy * N + sx] = rgb("#ffffff");
      buf[(sy - 1) * N + sx] = rgb("#ffd4e6");
      buf[(sy + 1) * N + sx] = rgb("#ffd4e6");
      buf[sy * N + sx - 1] = rgb("#ffd4e6");
      buf[sy * N + sx + 1] = rgb("#ffd4e6");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return titration_conical_drop_hi;
},
function(){
const electric_wine_opener_hi = (() => {
  // コルクを抜く電動ワイン開栓機　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outD = rgb("#10111a");
  const blackR = R("#11131c", "#1d202e", "#2d3245", "#434a63", "#646e8f", "#919cbd");
  const goldR = R("#5c3d14", "#8f621e", "#c4912f", "#ebbd4e", "#fae07a", "#fff6c2");
  const silverR = R("#3e485c", "#63728c", "#8fa0b8", "#becce0", "#e6f0fa", "#ffffff");
  const glassWallR = R("#4d6278", "#7893ab", "#a9c5d9", "#d8ecf7", "#f2faff");
  const corkR = R("#5e371d", "#824f2a", "#a66a38", "#c98b51", "#e3ad70");
  const blueLedR = R("#1659a6", "#2a8cf5", "#6bc4ff", "#d4f2ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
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
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = outD, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 上部黒＆金円筒ボディ（静的焼き込み）
  const bodyStatic = new Uint32Array(N * N);
  function bakeBody() {
    buf.fill(0);
    const cx = 82;
    const hw = 25;

    part(() => {
      // 上部ボディ（y: 22..88）
      for (let y = 22; y <= 88; y++) {
        for (let x = cx - hw; x <= cx + hw; x++) {
          const un = (x - cx) / hw;
          // 洗練された黒アルミの垂直スペキュラー帯＋右側の控えめ反射
          const spec = Math.exp(-Math.pow((un + 0.44) / 0.25, 2)) * 0.56;
          const rimR = Math.exp(-Math.pow((un - 0.78) / 0.18, 2)) * 0.22;
          const brush = (hash2(x, y >> 1) - 0.5) * 0.04;
          const lit = clamp(0.20 + spec + rimR - Math.max(0, un) * 0.12 + brush, 0, 1);

          // 金色カラーリング（上部縁・中盤アクセント・下部境目）
          const isTopGold = y <= 28;
          const isMidGold = y >= 50 && y <= 53;
          const isBotGold = y >= 81 && y <= 88;
          if (isTopGold || isMidGold || isBotGold) {
            px(x, y, pick(goldR, clamp(0.26 + spec * 1.15 + rimR * 0.8 - (isBotGold && y > 86 ? 0.14 : 0), 0, 1), x, y, 0.45));
          } else {
            px(x, y, pick(blackR, lit, x, y, 0.45));
          }
        }
      }
      // 天面キャップの楕円
      oval(cx, 22, hw, 6, (x, y) => {
        const u = (x - cx) / hw, v = (y - 22) / 6;
        return pick(goldR, clamp(0.72 - u * 0.3 - v * 0.3, 0, 1), x, y, 0.4);
      });
      oval(cx, 22, hw - 4, 4, (x, y) => pick(blackR, clamp(0.55 - (x - cx) / hw * 0.25, 0, 1), x, y, 0.4));

      // 下部透明アクリル室の背壁フレーム（底金リム）
      for (let y = 89; y <= 140; y++) {
        for (let x = cx - hw; x <= cx + hw; x++) {
          const un = (x - cx) / hw;
          if (y >= 134) {
            const spec = Math.exp(-Math.pow((un + 0.4) / 0.26, 2)) * 0.5;
            px(x, y, pick(goldR, clamp(0.32 + spec - (y - 134) * 0.04, 0, 1), x, y, 0.45));
          } else if (Math.abs(un) > 0.86) {
            px(x, y, pick(glassWallR, clamp(0.4 + Math.exp(-Math.pow((un + 0.9) / 0.1, 2)) * 0.45, 0, 1), x, y, 0.35));
          } else {
            px(x, y, rgb("#1a2433"));
          }
        }
      }
      // 透明室ボトムの丸み
      oval(cx, 140, hw, 5.5, (x, y) => pick(goldR, clamp(0.68 - (x - cx) / hw * 0.3 - (y - 140) * 0.05, 0, 1), x, y, 0.4));
      oval(cx, 141, hw - 5, 3, rgb("#141926"));

      // 金の操作ロッカーボタン（上下ボタン）
      oval(cx, 66, 8, 11, (x, y) => pick(goldR, clamp(0.76 - (x - cx) / 14 - (y - 66) / 24, 0, 1), x, y, 0.4));
      oval(cx, 66, 6.2, 9.2, (x, y) => pick(blackR, clamp(0.48 - (y - 66) / 22, 0, 1), x, y, 0.35));
      // 上下三角アイコン（金色）
      px(cx, 60, goldR[4]); px(cx - 1, 61, goldR[3]); px(cx + 1, 61, goldR[3]);
      px(cx, 72, goldR[4]); px(cx - 1, 71, goldR[3]); px(cx + 1, 71, goldR[3]);
      px(cx - 3, 66, goldR[2]); px(cx - 2, 66, goldR[2]); px(cx + 2, 66, goldR[2]); px(cx + 3, 66, goldR[2]);
    }, outD, 2);
    bodyStatic.set(buf);
  }
  bakeBody();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const cx = 82;

    buf.set(bodyStatic);

    // 1. 透明室内のコルク（下からほんのり引き抜かれ上下）
    const corkY = 125 + Math.round(Math.sin(ph) * 2.2);
    for (let y = corkY - 7; y <= corkY + 8; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        if (y >= 134) continue;
        const un = (x - cx) / 12;
        const grit = (hash2(x, y) - 0.5) * 0.22;
        const lit = clamp(0.62 - un * 0.25 - (y - corkY) * 0.03 + grit, 0, 1);
        buf[y * N + x] = pick(corkR, lit, x, y, 0.5);
      }
    }
    // コルク天面楕円
    oval(cx, corkY - 7, 12, 3, (x, y) => pick(corkR, clamp(0.75 + (hash2(x, y) - 0.5) * 0.2, 0, 1), x, y, 0.45));

    // 2. くるくる回転する銀色の螺旋スクリュー（連続らせん位相回転）
    const screwTop = 89, screwBot = corkY - 5;
    for (let y = screwTop; y <= screwBot; y++) {
      const k = (y - screwTop) / Math.max(1, screwBot - screwTop);
      // 奥側半円（暗い銀）と手前側半円（明るい銀）を重ねる
      const sAng = k * Math.PI * 6.0 - ph * 2;
      const sx = Math.round(cx + Math.sin(sAng) * 8.5);
      const isFront = Math.cos(sAng) >= 0;
      const colR = isFront ? silverR : R("#2f3847", "#48556b", "#64748f");
      for (let ox = -2; ox <= 2; ox++) {
        const pxX = sx + ox;
        buf[y * N + pxX] = colR[isFront ? (ox < 0 ? 5 : ox === 0 ? 4 : 2) : (ox === 0 ? 2 : 0)];
        if (y + 1 <= screwBot) {
          buf[(y + 1) * N + pxX] = colR[isFront ? (ox < 0 ? 4 : 2) : 0];
        }
      }
    }
    // スクリュー上軸の銀円柱
    for (let y = 89; y <= 94; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        buf[y * N + x] = silverR[x < cx ? 5 : 2];
      }
    }

    // 3. 透明アクリル室のガラス反射ハイライト筋（スクリューの前に重ねる）
    for (let y = 90; y <= 132; y++) {
      buf[y * N + (cx - 17)] = glassWallR[4];
      buf[y * N + (cx - 16)] = glassWallR[3];
      buf[y * N + (cx - 15)] = bayer(cx - 15, y) > 0.45 ? glassWallR[2] : buf[y * N + (cx - 15)];
      buf[y * N + (cx + 16)] = bayer(cx + 16, y) > 0.35 ? glassWallR[3] : buf[y * N + (cx + 16)];
    }

    // 4. 青く光る動作LEDライト（本体上部に滑らかに呼吸発光）
    const glow = 0.65 + Math.sin(ph * 2) * 0.35;
    // LED周囲の青いオーラリング
    for (let y = 32; y <= 46; y++) {
      for (let x = cx - 10; x <= cx + 10; x++) {
        const d = Math.hypot(x - cx, y - 39);
        if (d < 3.4) {
          buf[y * N + x] = glow > 0.72 ? blueLedR[3] : blueLedR[2];
        } else if (d < 5.2 + glow * 2.2) {
          if (bayer(x, y) < glow * (1 - d / 8.5)) {
            buf[y * N + x] = d < 5.2 ? blueLedR[1] : blueLedR[0];
          }
        }
      }
    }
    // 動作中の小さな青LED反射（透明室上部リングをほんのり照らす）
    for (let x = cx - 8; x <= cx + 8; x++) {
      if (bayer(x, 89) < glow * 0.65) {
        buf[89 * N + x] = blueLedR[2];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_wine_opener_hi;
},
function(){
const celestial_bell_mace_hi = (() => {
  // 澄んだ鈴が鳴る星の聖杖メイス　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outG = rgb("#472a12");
  const outS = rgb("#26334a");
  const goldR = R("#5e3911", "#8f5c1a", "#c48929", "#ebba46", "#fae078", "#fff7c7");
  const silverR = R("#3c4b63", "#647999", "#8ea6c7", "#bcd0e8", "#e6f2fc", "#ffffff");
  const gripR = R("#1e3d6b", "#2e5c99", "#4680c7", "#70a8e6", "#a8cff5");
  const coreR = R("#6be0ff", "#a8f0ff", "#e0fcff", "#ffffff");
  const pearlR = R("#94a4bd", "#c4d1e3", "#edf2f7", "#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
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
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function pipe(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.max(1, Math.ceil(len * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      for (let oy = -Math.ceil(r) - 1; oy <= Math.ceil(r) + 1; oy++) {
        for (let ox = -Math.ceil(r) - 1; ox <= Math.ceil(r) + 1; ox++) {
          if (Math.hypot(ox, oy) <= r + 0.2) {
            const dot = (ox * nx + oy * ny) / (r + 0.1);
            px(cx + ox, cy + oy, (pxX, pxY) => pick(ramp, clamp(0.58 - dot * 0.45 - 0.15 * (oy / (r + 0.5)), 0, 1), pxX, pxY, 0.45));
          }
        }
      }
    }
  }
  function part(draw, edge = outG, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function star4(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (cx < 8 || cy < 8 || cx > N - 9 || cy > N - 9 || r < 1) return;
    for (let k = -r; k <= r; k++) {
      buf[cy * N + cx + k] = k === 0 ? rgb("#ffffff") : col;
      buf[(cy + k) * N + cx] = k === 0 ? rgb("#ffffff") : col;
    }
    if (r >= 3) {
      buf[(cy - 1) * N + cx - 1] = col;
      buf[(cy - 1) * N + cx + 1] = col;
      buf[(cy + 1) * N + cx - 1] = col;
      buf[(cy + 1) * N + cx + 1] = col;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    // 全体が気高く軽く振られる（柄の端を軸に穏やかな振り）
    const swing = Math.sin(ph) * 0.095;
    const pivX = 32, pivY = 132;
    const baseAng = -Math.PI * 0.25 + swing;
    const cs = Math.cos(baseAng), sn = Math.sin(baseAng);

    function xf(u, v) {
      return [pivX + u * cs - v * sn, pivY + u * sn + v * cs];
    }

    buf.fill(0);

    // 1. 聖杖の黄金柄・青い星巻きグリップ・小さな翼の飾り鍔
    part(() => {
      // 柄石突（丸真珠＆星）
      const pEnd = xf(0, 0);
      oval(pEnd[0], pEnd[1], 7, 7, (x, y) => pick(goldR, clamp(0.75 - (y - pEnd[1]) / 12, 0, 1), x, y, 0.4));
      oval(pEnd[0], pEnd[1], 4, 4, (x, y) => pick(coreR, clamp(0.85 - (y - pEnd[1]) / 8, 0, 1), x, y, 0.35));

      // 紺青の革巻きグリップ（螺旋ゴールドライン）
      const gStart = xf(7, 0), gEnd = xf(44, 0);
      pipe(gStart[0], gStart[1], gEnd[0], gEnd[1], 4.6, gripR);
      for (let u = 12; u <= 40; u += 7) {
        const a = xf(u, -4.5), b = xf(u + 3, 4.5);
        pipe(a[0], a[1], b[0], b[1], 1.1, goldR);
      }

      // 黄金の飾り鍔と翼リング
      const cA = xf(46, -11), cB = xf(46, 11);
      pipe(cA[0], cA[1], cB[0], cB[1], 3.2, goldR);
      // 黄金の細長い柄シャフト
      const sStart = xf(48, 0), sEnd = xf(78, 0);
      pipe(sStart[0], sStart[1], sEnd[0], sEnd[1], 3.4, goldR);
      // 首元の真珠カラー
      const collar = xf(76, 0);
      oval(collar[0], collar[1], 7, 7, (x, y) => pick(pearlR, clamp(0.8 - (y - collar[1]) / 12, 0, 1), x, y, 0.4));
    }, outG, 2);

    // 2. 黄金色の透かし球体ヘッド（奥の経線→中心で光る星核→手前の経線バンド）
    const headC = xf(104, 0);
    const hR = 23;
    const pulse = 0.72 + Math.sin(ph * 2) * 0.28;

    // 2a. 透かし球の奥半分リング
    part(() => {
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        const bx = headC[0] + Math.cos(a) * hR;
        const by = headC[1] + Math.sin(a) * hR;
        oval(bx, by, 2.2, 2.2, goldR[2]);
      }
      // 内部の縦斜め奥アーチ
      for (let i = -20; i <= 20; i++) {
        const u = (i / 20) * hR;
        const v = Math.sqrt(Math.max(0, hR * hR - u * u)) * 0.48;
        const p = xf(104 + u, -v);
        oval(p[0], p[1], 1.8, 1.8, goldR[1]);
      }
    }, outG, 1);

    // 2b. 透かし球の中心に浮かぶ聖なる光の星核
    oval(headC[0], headC[1], 9 + pulse * 3, 9 + pulse * 3, (x, y) => {
      const d = Math.hypot(x - headC[0], y - headC[1]);
      if (d < 4.5) return rgb("#ffffff");
      if (d < 8) return coreR[2];
      return bayer(x, y) < pulse * 0.75 ? coreR[1] : 0;
    });
    star4(headC[0], headC[1], 6 + Math.round(pulse * 2), rgb("#e6fcff"));

    // 2c. 透かし球の手前の黄金リボン格子バンド（立体的に星核を包み込む）
    part(() => {
      for (let i = -22; i <= 22; i++) {
        const u = (i / 22) * hR;
        const v1 = Math.sqrt(Math.max(0, hR * hR - u * u)) * 0.56;
        const v2 = -Math.sqrt(Math.max(0, hR * hR - u * u)) * 0.56;
        const p1 = xf(104 + u, v1);
        const p2 = xf(104 + u, v2);
        const p3 = xf(104 + v1 * 0.65, u);
        oval(p1[0], p1[1], 2.3, 2.3, goldR[4]);
        oval(p2[0], p2[1], 2.3, 2.3, goldR[3]);
        oval(p3[0], p3[1], 2.3, 2.3, goldR[4]);
      }
      // 球体の一番先の小さな金の星フィニアル
      const tip = xf(129, 0);
      oval(tip[0], tip[1], 5, 5, goldR[4]);
      px(tip[0] - 1, tip[1] - 1, goldR[5]);
    }, outG, 1);

    // 3. 四つの澄んだ小さな銀鈴（透かし球体の周囲4方向に可愛く付いてちりんちりん揺れる！）
    const bellAnchors = [
      xf(104, -27), // 上左側
      xf(104, 27),  // 下右側
      xf(123, -18), // 右上
      xf(123, 18)   // 右下
    ];
    for (let i = 0; i < 4; i++) {
      const ba = bellAnchors[i];
      const jingle = Math.sin(ph * 4 + i * 1.6) * 2.2;
      const bx = ba[0] + jingle * 0.8;
      const by = ba[1] + 5;
      // 鈴本体（丸銀鈴＋真ん中の黒スリット）
      part(() => {
        // 小さな金の釣り環
        oval(ba[0], ba[1], 2.2, 2.2, goldR[3]);
        // 銀鈴球体
        oval(bx, by, 6.2, 6.2, (x, y) => {
          const u = (x - bx) / 6.2, v = (y - by) / 6.2;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(silverR, clamp(0.24 + 0.78 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z), 0, 1), x, y, 0.45);
        });
        // 鈴の中央溝と丸孔
        oval(bx, by + 2.5, 1.8, 1.8, outS);
        for (let k = -4; k <= 4; k++) px(bx + k, by + 2, outS);
        // ピカッと光る銀のハイライト
        px(bx - 2, by - 2, rgb("#ffffff"));
        px(bx - 1, by - 3, rgb("#ffffff"));
      }, outS, 1);

      // 鈴から白い聖光の粒が弾け飛ぶ演出
      const age = (t + i * 6) % 24;
      if (age < 12) {
        const p = age / 12;
        const dirX = (ba[0] - headC[0]) / 27;
        const dirY = (ba[1] - headC[1]) / 27;
        const lx = bx + dirX * (8 + p * 18);
        const ly = by + dirY * (8 + p * 18);
        if (lx > 10 && lx < N - 10 && ly > 10 && ly < N - 10) {
          star4(lx, ly, age < 6 ? 3 : 1, rgb("#e8f8ff"));
        }
      }
    }

    // 4. 全体の周囲にふわり瞬く聖光の十字星
    const spPos = [[142, 34, 0], [82, 22, 10], [140, 88, 16]];
    for (const [sx, sy, off] of spPos) {
      const a = (t + off) % 24;
      if (a < 8) star4(sx, sy, a === 3 || a === 4 ? 4 : 2, rgb("#fff5c2"));
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return celestial_bell_mace_hi;
},
function(){
const hot_black_bean_milk_hi = (() => {
  // 泡がふっくら黒豆きな粉ミルク　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 和風陶磁器・きな粉ミルク・黒豆・湯気パレット
  const mugRamp = R("#4d392e", "#695040", "#856752", "#a08067", "#b8997c", "#ceb193", "#e0c7ab", "#efe0cb");
  const clayFoot = R("#3c2a21", "#593f32", "#755644", "#8c6b56");
  const bandRamp = R("#2d3c4e", "#3f5369", "#556d85", "#718ca4");
  const milkRamp = R("#8e6b4a", "#a9845f", "#c39f79", "#d8b895", "#e8ceb0", "#f3e1ca", "#fbf0df");
  const foamRamp = R("#bfa182", "#d4ba9e", "#e5cfb6", "#f2e2ce", "#faf0e2", "#fffaf2");
  const beanRamp = R("#1a131f", "#261b2c", "#392940", "#513c59", "#786280", "#b8a8bf");
  const kinakoDot = hex("#9f6c35");
  const kinakoHi = hex("#c78e49");
  const rimEdge = hex("#38231a");
  const rimMid = hex("#593a2b");
  const steamCol = [hex("#e8ded2"), hex("#f4ede3"), hex("#fffaf2")];

  // 静的ベース: 和風マグ本体・取っ手・高台・釉薬帯を焼き込み
  const cx = 74, topY = 74, botY = 141;
  const rxTop = 41, ryTop = 15;

  function mugHalfW(y) {
    if (y < topY || y > botY) return 0;
    const t = (y - topY) / (botY - topY);
    if (t > 0.88) {
      const f = (t - 0.88) / 0.12;
      return 33 - f * 6;
    }
    return 41 + Math.sin(t * Math.PI * 0.92) * 8.5 - t * t * 9;
  }

  // 右側の丸い取っ手（先にoccへ記録）
  const hcx = 113, hcy = 104, hrx = 22, hry = 22;
  for (let y = 78; y <= 130; y++) {
    for (let x = 102; x <= 142; x++) {
      const dx = (x - hcx) / hrx;
      const dy = (y - hcy) / hry;
      const d = Math.hypot(dx, dy);
      if (d >= 0.62 && d <= 1.04) {
        const ringT = (d - 0.62) / 0.42;
        const tubeN = Math.cos((ringT - 0.42) * Math.PI);
        const lit = clamp(0.28 + 0.44 * tubeN - 0.25 * dy + 0.12 * (dx < 0 ? 1 : -0.4), 0, 1);
        const sp = hash2(x * 3, y * 3);
        const idx = y * N + x;
        baseBuf[idx] = sp > 0.94 ? clayFoot[1] : pick(mugRamp, lit, x, y, 0.5);
        occ[idx] = 1;
      }
    }
  }

  // マグ胴体（丸みのある陶器造形）
  for (let y = topY; y <= botY; y++) {
    const hw = mugHalfW(y);
    const t = (y - topY) / (botY - topY);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const idx = y * N + x;
      // 下端の丸め込み
      if (t > 0.88) {
        const footCurve = Math.abs(u);
        if (footCurve > 0.99) continue;
        const lit = clamp(0.22 + 0.46 * z - 0.34 * u - (t - 0.88) * 2.2, 0, 1);
        baseBuf[idx] = pick(clayFoot, lit, x, y, 0.45);
        occ[idx] = 1;
        continue;
      }
      // 陶器の土肌・釉薬の垂れ・鉄粉斑点
      const drip = snoise(x * 0.14, y * 0.05) * 0.09 + snoise(x * 0.33, y * 0.22) * 0.06;
      const glazeFlow = Math.sin(u * 5.2 + snoise(x * 0.1, 2.3) * 1.6) * 0.035;
      const litBase = 0.26 + 0.52 * z - 0.32 * u + 0.15 * (1 - t) + drip + glazeFlow;
      let col = pick(mugRamp, litBase, x, y, 0.6);

      // 藍色の刷毛目ライン帯
      const bandCenter = 0.48 + Math.sin(u * 1.8) * 0.03;
      if (Math.abs(t - bandCenter) < 0.085) {
        const edgeJitter = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.025;
        if (Math.abs(t - bandCenter) < 0.072 + edgeJitter) {
          col = pick(bandRamp, 0.25 + 0.58 * z - 0.28 * u + drip * 0.5, x, y, 0.55);
        }
      }
      // 窯変の細い二重筋
      if (Math.abs(t - 0.34) < 0.015 || Math.abs(t - 0.62) < 0.015) {
        col = pick(clayFoot, 0.35 + 0.42 * z - 0.25 * u, x, y, 0.35);
      }
      // 釉薬の上辺ハイライトとツヤ線
      if (t > 0.10 && t < 0.78 && u > -0.62 && u < -0.36) {
        const spec = 1 - Math.abs(u + 0.49) / 0.13;
        if (spec > 0.38) col = mugRamp[Math.min(mugRamp.length - 1, 6 + (spec > 0.72 ? 1 : 0))];
      }
      // 焼き物の鉄点
      const iron = hash2(x + 19, y + 41);
      if (iron > 0.968 && t < 0.85) col = clayFoot[1];
      baseBuf[idx] = col;
      occ[idx] = 1;
    }
  }

  // 口縁の厚いリム（上面楕円外輪）
  for (let y = topY - ryTop - 3; y <= topY + ryTop + 3; y++) {
    for (let x = cx - rxTop - 3; x <= cx + rxTop + 3; x++) {
      const dx = (x - cx) / (rxTop + 1.5);
      const dy = (y - topY) / (ryTop + 1.5);
      const d = Math.hypot(dx, dy);
      if (d <= 1.0 && d >= 0.83) {
        const idx = y * N + x;
        const lit = clamp(0.62 - 0.35 * dy - 0.22 * dx + (d < 0.91 ? 0.12 : -0.14), 0, 1);
        baseBuf[idx] = pick(mugRamp, lit, x, y, 0.4);
        occ[idx] = 1;
      }
    }
  }

  // 内壁のミルク影縁を静的に埋める
  for (let y = topY - ryTop; y <= topY + ryTop; y++) {
    for (let x = cx - rxTop; x <= cx + rxTop; x++) {
      const dx = (x - cx) / (rxTop - 3.2);
      const dy = (y - topY) / (ryTop - 2.6);
      if (dx * dx + dy * dy <= 1.0) {
        const idx = y * N + x;
        baseBuf[idx] = pick(milkRamp, 0.35 - 0.25 * dy, x, y, 0.3);
        occ[idx] = 1;
      }
    }
  }

  // 静的外周アウトライン
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) {
        outlined[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 118 || x > 125 ? rimEdge : rimMid;
      }
    }
  }
  // 下端を少し重厚にする二重影線
  for (let y = 136; y < N - 2; y++) {
    for (let x = 40; x < 110; x++) {
      const i = y * N + x;
      if (!outlined[i] && occ[i - N]) outlined[i] = rimEdge;
    }
  }

  // きな粉ミルクの動的泡粒定義（決定論）
  const puffs = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + hash2(i, 7) * 0.25;
    const rad = 0.28 + hash2(i, 19) * 0.56;
    puffs.push({
      ax: Math.cos(a) * rad * 32,
      ay: Math.sin(a) * rad * 10.5,
      r: 4.0 + hash2(i, 31) * 4.5,
      ph: hash2(i, 43) * Math.PI * 2
    });
  }
  const sprinkles = [];
  for (let i = 0; i < 34; i++) {
    const a = hash2(i, 61) * Math.PI * 2;
    const rad = Math.sqrt(hash2(i, 73)) * 0.85;
    sprinkles.push({
      dx: Math.cos(a) * rad * 30,
      dy: Math.sin(a) * rad * 9.5,
      hi: hash2(i, 89) > 0.55
    });
  }

  function putPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 8 || iy < 8 || ix > N - 9 || iy > N - 9) return;
    out[iy * N + ix] = c;
  }

  function drawSteam(t) {
    const phase = (t / FRAMES) * Math.PI * 2;
    const tracks = [
      { bx: 58, ph: 0.0, amp: 5.5, h: 40, w: 3 },
      { bx: 75, ph: 2.1, amp: 6.5, h: 46, w: 4 },
      { bx: 91, ph: 4.2, amp: 4.8, h: 36, w: 3 }
    ];
    for (const tr of tracks) {
      for (let s = 0; s <= tr.h; s++) {
        const u = s / tr.h;
        const y = 63 - s;
        const sway = Math.sin(phase + u * 5.2 + tr.ph) * tr.amp * (0.4 + 0.7 * u);
        const x = tr.bx + sway;
        // 湯気の上下が途切れて丸く立ち昇る
        const drift = ((t / FRAMES) + tr.ph / (Math.PI * 2)) % 1;
        const vis = Math.sin(clamp((u - drift * 0.25 + 1) % 1, 0, 1) * Math.PI);
        if (vis < 0.22) continue;
        const rad = tr.w * (0.55 + 0.65 * Math.sin(u * Math.PI));
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          const d = Math.abs(ox) / (rad + 0.2);
          if (d > 1) continue;
          const b = bayer(Math.round(x + ox), Math.round(y));
          if (d > 0.72 && b > vis * 0.9) continue;
          const ci = d < 0.35 && vis > 0.62 ? 2 : d < 0.68 ? 1 : 0;
          putPx(x + ox, y, steamCol[ci]);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(outlined);

    // 湯気のふっくら立ち昇り
    drawSteam(t);

    // カップ内のミルク面（穏やかな波紋と温かなベージュ階調）
    for (let y = topY - ryTop + 2; y <= topY + ryTop - 2; y++) {
      for (let x = cx - rxTop + 3; x <= cx + rxTop - 3; x++) {
        const dx = (x - cx) / (rxTop - 3.6);
        const dy = (y - topY) / (ryTop - 3.0);
        const r2 = dx * dx + dy * dy;
        if (r2 > 1.0) continue;
        const rimShade = clamp((1 - Math.sqrt(r2)) * 2.1, 0, 1);
        const swirl = Math.sin(Math.hypot(dx, dy * 2.2) * 8 - ph * 2) * 0.05;
        const lit = 0.28 + 0.44 * rimShade - 0.16 * dy - 0.10 * dx + swirl;
        out[y * N + x] = pick(milkRamp, lit, x, y, 0.5);
      }
    }

    // 泡がふっくら盛り上がる丸ドーム群
    for (const p of puffs) {
      const bob = Math.sin(ph + p.ph) * 1.1;
      const rad = p.r + Math.sin(ph * 2 + p.ph) * 0.55;
      const px0 = cx + p.ax;
      const py0 = topY + p.ay + bob - 1.5;
      const rr = rad * 0.62;
      for (let y = Math.floor(py0 - rr - 1); y <= Math.ceil(py0 + rr + 1); y++) {
        for (let x = Math.floor(px0 - rad - 1); x <= Math.ceil(px0 + rad + 1); x++) {
          const ex = (x - cx) / (rxTop - 4.0);
          const ey = (y - topY) / (ryTop - 3.3);
          if (ex * ex + ey * ey > 0.98) continue;
          const ux = (x - px0) / rad;
          const uy = (y - py0) / rr;
          const d2 = ux * ux + uy * uy;
          if (d2 > 1.0) continue;
          const z = Math.sqrt(1 - d2);
          const lit = clamp(0.32 + 0.58 * z - 0.26 * uy - 0.22 * ux, 0, 1);
          out[y * N + x] = pick(foamRamp, lit, x, y, 0.45);
        }
      }
    }

    // きな粉の微細な粒子を軽くふりかけ
    const kinShift = Math.sin(ph) * 0.5;
    for (const s of sprinkles) {
      const x = Math.round(cx + s.dx + kinShift);
      const y = Math.round(topY + s.dy - 0.8);
      if (((x - cx) / (rxTop - 5)) ** 2 + ((y - topY) / (ryTop - 4)) ** 2 < 0.92) {
        out[y * N + x] = s.hi ? kinakoHi : kinakoDot;
      }
    }

    // 中央に浮かぶふっくら黒豆一粒と波紋
    const beanBob = Math.sin(ph) * 1.4;
    const bx = cx - 1, by = topY + beanBob - 1;
    // さざ波
    const ringR = 11.5 + Math.sin(ph) * 1.2;
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      const rx = Math.round(bx + Math.cos(ang) * ringR);
      const ry = Math.round(by + Math.sin(ang) * (ringR * 0.46) + 1.5);
      if (((rx - cx) / (rxTop - 4.5)) ** 2 + ((ry - topY) / (ryTop - 3.5)) ** 2 < 0.95) {
        if (Math.sin(ang * 2 + ph) > -0.2) out[ry * N + rx] = foamRamp[5];
      }
    }
    // 黒豆本体（艶やかな楕円と白ハイライト）
    const brx = 9.0, bry = 6.2;
    for (let y = Math.floor(by - bry - 1); y <= Math.ceil(by + bry + 1); y++) {
      for (let x = Math.floor(bx - brx - 1); x <= Math.ceil(bx + brx + 1); x++) {
        const ux = (x - bx) / brx;
        const uy = (y - by) / bry;
        const d2 = ux * ux + uy * uy;
        if (d2 > 1.16) continue;
        if (d2 > 0.96) {
          if (uy > 0.1) out[y * N + x] = milkRamp[0];
          continue;
        }
        const z = Math.sqrt(1 - d2);
        const lit = clamp(0.14 + 0.56 * z - 0.34 * uy - 0.30 * ux, 0, 1);
        out[y * N + x] = pick(beanRamp, lit, x, y, 0.35);
      }
    }
    // ツヤ点
    putPx(bx - 3, by - 2, beanRamp[5]);
    putPx(bx - 2, by - 2, beanRamp[5]);
    putPx(bx - 3, by - 1, beanRamp[4]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_black_bean_milk_hi;
}
]);
