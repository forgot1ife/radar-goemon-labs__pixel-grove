window.pixelBatch("7061-mono",[
function(){
const paper_airplane_loop_mono = (() => {
  // 宙返りする白い紙飛行機　12fps・40コマ
  const S = 156;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7 || !v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disk(cx, cy, r, fn) {
    const rr = r + 0.35;
    for (let y = Math.ceil(cy - rr); y <= Math.floor(cy + rr); y++) {
      const dy = y - cy;
      const dxm = Math.sqrt(Math.max(0, rr * rr - dy * dy));
      for (let x = Math.ceil(cx - dxm); x <= Math.floor(cx + dxm); x++) {
        put(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      disk(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, fn);
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = 2, thick = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - thick), x1 = Math.min(S - 7, bx1 + thick);
    const y0 = Math.max(6, by0 - thick), y1 = Math.min(S - 7, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const ny = y + dy, nx = x + dx;
            if (ny >= by0 && ny <= by1 && nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true; break;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // 宙返りの軌道（左→中央下でくるりと一回転ループ→右へ抜ける滑らかな閉〜開曲線）
  function loopPos(u) {
    // u: 0..1
    const a = u * Math.PI * 2;
    // 横幅の広い綺麗なループ（占有率 82% 付近に安定配置）
    const x = 78 + Math.sin(a) * 39 - Math.sin(a * 2) * 4;
    const y = 78 - Math.cos(a) * 30 - Math.cos(a * 2) * 7;
    return [x, y];
  }

  function rot(pts, cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return pts.map(([lx, ly]) => [cx + lx * c - ly * s, cy + lx * s + ly * c]);
  }

  function renderFrame(t) {
    buf.fill(0);
    const uHead = t / N;

    // 淡い水色の飛行ループ線（繊細な破線＋白い縁取り）
    const steps = 110;
    for (let i = 0; i < steps; i++) {
      const u = i / steps;
      const distBack = ((uHead - u) % 1 + 1) % 1;
      const [lx, ly] = loopPos(u);
      // 機体の直後ろは濃くはっきりしたリボン線、離れた部分は軽やかな破線
      if (distBack < 0.34) {
        if (distBack < 0.14 || (i % 3 !== 0)) {
          disk(lx, ly, distBack < 0.12 ? 1.8 : 1.1, 1);
          put(Math.round(lx), Math.round(ly), 2);
          if (distBack < 0.16) put(Math.round(lx + 1), Math.round(ly + 1), 2);
        }
      } else if (i % 5 < 2) {
        put(Math.round(lx), Math.round(ly), 2);
      }
    }

    // そよ風の飾りラインと小さな星
    for (const [cx, cy, lag] of [[24, 48, 0], [131, 44, 14], [126, 114, 26]]) {
      const k = (t + lag) % N;
      if (k < 18) {
        const r = k < 9 ? Math.round(k * 0.6) : Math.round((18 - k) * 0.6);
        if (r >= 2) {
          for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
        }
      }
    }

    // 紙飛行機の現在位置と進行方向角度
    const [px, py] = loopPos(uHead);
    const [nx, ny] = loopPos((uHead + 0.015) % 1);
    const ang = Math.atan2(ny - py, nx - px);

    // 紙飛行機を立体的な3枚面（奥翼・腹の折り溝・手前翼）で描画
    const nose = [26, 0];
    const farTip = [-20, -14];
    const farFold = [-15, -3];
    const keel = [-14, 9];
    const nearFold = [-17, -1];
    const nearTip = [-22, 13];

    const farWing = rot([nose, farTip, farFold], px, py, ang);
    const belly = rot([nose, farFold, keel], px, py, ang);
    const nearWing = rot([nose, nearFold, nearTip], px, py, ang);

    part(() => {
      // 奥翼（真っ白＋ごく薄い陰影エッジ）
      poly(farWing, (x, y) => {
        const d = Math.hypot(x - px, y - py);
        return bm(x, y) < (d < 8 ? 0.02 : 0.09) ? 2 : 1;
      });
      // 中央の折り谷（紙の影：中間網点＋斜線）
      poly(belly, (x, y) => {
        const hatch = ((x + y) % 4 === 0) ? 0.2 : 0;
        return bm(x, y) < 0.44 + hatch ? 2 : 1;
      });
      // 手前翼（くっきり真っ白＋縁近くのごく淡い紙質感）
      poly(nearWing, (x, y) => {
        const hatch = ((x - y + 200) % 9 === 0) ? 0.08 : 0;
        return bm(x, y) < 0.04 + hatch ? 2 : 1;
      });
    }, 2, 2);

    // 折り目のシャープな黒インク線
    const pNose = rot([nose], px, py, ang)[0];
    const pFarFold = rot([farFold], px, py, ang)[0];
    const pNearFold = rot([nearFold], px, py, ang)[0];
    const pKeel = rot([keel], px, py, ang)[0];
    seg(pNose[0], pNose[1], pFarFold[0], pFarFold[1], 0.8, 2);
    seg(pNose[0], pNose[1], pNearFold[0], pNearFold[1], 0.8, 2);
    seg(pNose[0], pNose[1], pKeel[0], pKeel[1], 0.7, 2);

    // 機体下部にさりげない風の軌跡（平行細線）
    const pTail = rot([[-26, 2]], px, py, ang)[0];
    const pTail2 = rot([[-34, 2]], px, py, ang)[0];
    seg(pTail[0], pTail[1], pTail2[0], pTail2[1], 0.6, 2);

    // 外周バランスの確保：ループをふんわり囲む雲アクセント
    part(() => {
      const cx1 = 27 + Math.sin(uHead * Math.PI * 2) * 1.5;
      const cy1 = 84;
      disk(cx1, cy1, 6.2, (x, y) => (y > cy1 + 2 ? (bm(x, y) < 0.25 ? 2 : 1) : 1));
      disk(cx1 + 6, cy1 + 1, 5.0, 1);
      disk(cx1 - 5, cy1 + 2, 4.2, 1);
    }, 2, 1);
    part(() => {
      const cx2 = 128 - Math.sin(uHead * Math.PI * 2) * 1.5;
      const cy2 = 74;
      disk(cx2, cy2, 5.8, (x, y) => (y > cy2 + 2 ? (bm(x, y) < 0.25 ? 2 : 1) : 1));
      disk(cx2 + 5, cy2 + 2, 4.2, 1);
      disk(cx2 - 5, cy2 + 1, 4.6, 1);
    }, 2, 1);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    return renderFrame(t);
  };
})();
return paper_airplane_loop_mono;
},
function(){
const pixel_glitch_shatter_fx_mono = (() => {
  // モザイク片が跳ねる電脳グリッチ波　12fps・32コマ
  const S = 156;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  const buf = new Uint8Array(S * S);

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    buf[yi * S + xi] = v;
  }

  // kind: 0=白ブロック（黒枠）, 1=シアン相当（明るい網点＋細枠）, 2=マゼンタ相当（濃い斜線ハッチ＋黒枠）
  function drawBlock(x, y, w, h, kind) {
    const x0 = Math.max(8, Math.round(x));
    const y0 = Math.max(8, Math.round(y));
    const x1 = Math.min(S - 9, Math.round(x + w));
    const y1 = Math.min(S - 9, Math.round(y + h));
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const edge = px === x0 || px === x1 || py === y0 || py === y1;
        const inner = px === x0 + 1 || px === x1 - 1 || py === y0 + 1 || py === y1 - 1;
        if (edge) { put(px, py, 2); continue; }
        if (kind === 0) {
          put(px, py, inner && bm(px, py) < 0.14 ? 2 : 1);
        } else if (kind === 1) {
          const d = ((px + py) % 4 === 0) ? 0.42 : 0.22;
          put(px, py, bm(px, py) < d ? 2 : 1);
        } else {
          const stripe = ((px - py + 300) % 4 < 2);
          put(px, py, stripe || bm(px, py) < 0.68 ? 2 : 1);
        }
      }
    }
  }

  // 飛び散るモザイク片定義
  const shards = [];
  for (let i = 0; i < 20; i++) {
    const side = (i % 2 === 0) ? -1 : 1;
    const row = (i % 5) - 2;
    shards.push({
      side,
      baseY: 78 + row * 14 + (hash(i, 1) - 0.5) * 6,
      dist: 10 + (hash(i, 2) * 27),
      w: 7 + Math.floor(hash(i, 3) * 11),
      h: 7 + Math.floor(hash(i, 4) * 9),
      kind: i % 3,
      lag: (i * 3) % N
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);

    const p = (t / N) * Math.PI * 2;
    const wave = Math.sin(p * 2);

    // 水平の走査線（左右へリズミカルにズレる電脳グリッチ帯）
    for (let y = 34; y <= 122; y += 6) {
      const bandShift = Math.round(Math.sin(p * 2 + y * 0.25) * 11);
      const halfSpan = Math.round(42 - Math.abs(y - 78) * 0.42);
      const x0 = 78 - halfSpan + bandShift;
      const x1 = 78 + halfSpan + bandShift;
      for (let x = x0; x <= x1; x++) {
        if ((x + t * 3) % 5 < 3) put(x, y, 2);
        else if ((y % 12 === 0) && (x % 3 === 0)) put(x, y, 1);
      }
    }

    // 中央の砕けるコア（菱形枠をグリッチシフトさせて重ね描き）
    const shiftC = Math.round(Math.sin(p * 4) * 5);
    const coreBands = [
      { y0: 44, y1: 58, dx: -shiftC, kind: 1 },
      { y0: 59, y1: 77, dx: shiftC, kind: 0 },
      { y0: 78, y1: 96, dx: -shiftC * 1.2, kind: 2 },
      { y0: 97, y1: 112, dx: shiftC * 0.8, kind: 1 }
    ];
    for (const b of coreBands) {
      for (let y = b.y0; y <= b.y1; y++) {
        const hw = Math.round(32 - Math.abs(y - 78) * 0.72);
        if (hw < 4) continue;
        const x0 = 78 - hw + Math.round(b.dx);
        const x1 = 78 + hw + Math.round(b.dx);
        for (let x = x0; x <= x1; x++) {
          const edge = x <= x0 + 2 || x >= x1 - 2 || y === b.y0 || y === b.y1;
          if (edge) put(x, y, 2);
          else if (b.kind === 0) put(x, y, ((x + y) % 8 === 0) ? 2 : 1);
          else if (b.kind === 1) put(x, y, bm(x, y) < 0.3 ? 2 : 1);
          else put(x, y, (((x - y + 300) % 4 < 2) || bm(x, y) < 0.56) ? 2 : 1);
        }
      }
    }

    // 中央コアの白い十字信号マーク
    for (let i = -9; i <= 9; i++) {
      put(78 + shiftC + i, 78, 1); put(78 + shiftC + i, 77, 2);
      put(78 + shiftC, 78 + i, 1); put(78 + shiftC + 1, 78 + i, 2);
    }

    // 左右へ弾けてずれるモザイク片
    for (const sh of shards) {
      const k = ((t + sh.lag) % N) / N;
      const push = Math.sin(k * Math.PI);
      const sx = 78 + sh.side * (16 + sh.dist * (0.45 + push * 0.75)) - (sh.side < 0 ? sh.w : 0);
      const sy = sh.baseY + Math.round(Math.sin(k * Math.PI * 2) * 4);
      drawBlock(sx, sy, sh.w, sh.h, sh.kind);
    }

    // びりっと走る電脳鋸歯波（上下2本）
    for (const wy of [32, 124]) {
      for (let x = 20; x <= 136; x++) {
        const zig = Math.round(Math.sin((x + t * 8) * 0.36) * 3);
        const py = wy + zig;
        put(x, py, 2);
        put(x, py + 1, wave > 0 ? 1 : 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pixel_glitch_shatter_fx_mono;
},
function(){
const magnetic_page_bookmark_mono = (() => {
  // ページを挟む猫耳磁石しおり　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7 || !v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disk(cx, cy, r, fn) {
    const rr = r + 0.35;
    for (let y = Math.ceil(cy - rr); y <= Math.floor(cy + rr); y++) {
      const dy = y - cy;
      const dxm = Math.sqrt(Math.max(0, rr * rr - dy * dy));
      for (let x = Math.ceil(cx - dxm); x <= Math.floor(cx + dxm); x++) {
        put(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        put(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      disk(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, fn);
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = 2, thick = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - thick), x1 = Math.min(S - 7, bx1 + thick);
    const y0 = Math.max(6, by0 - thick), y1 = Math.min(S - 7, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const ny = y + dy, nx = x + dx;
            if (ny >= by0 && ny <= by1 && nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true; break;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // 茶トラ猫の毛並み（明るい茶ベースに濃いトラ縞）
  function tabbyFur(x, y, lx, ly) {
    const furGrain = ((x + y * 2) % 5 === 0) ? 0.12 : 0;
    // おでこ3本線＋頬縞
    const brow = Math.abs(ly + 16) < 9 && (Math.abs(lx) < 3 || Math.abs(Math.abs(lx) - 9) < 2.2);
    const cheek = Math.abs(lx) > 16 && (Math.abs(ly - 1) < 2 || Math.abs(ly - 7) < 2);
    if (brow || cheek) return bm(x, y) < 0.72 + furGrain ? 2 : 1;
    // 顔の下半分と口元はクリーム色（明るめ白地）
    if (ly > 4 && Math.abs(lx) < 16) return bm(x, y) < 0.08 ? 2 : 1;
    return bm(x, y) < 0.28 + furGrain + clamp(lx * 0.008, 0, 0.18) ? 2 : 1;
  }

  function rot(pts, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return pts.map(([lx, ly]) => [px + lx * c - ly * s, py + lx * s + ly * c]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const p = (t / N) * Math.PI * 2;
    // ぱちんと閉じる開閉アニメ & 可愛く揺れる振り子
    const sway = Math.sin(p) * 0.07;
    const snapCycle = (t % 36) / 36;
    const gap = snapCycle < 0.35
      ? Math.sin((snapCycle / 0.35) * Math.PI) * 14
      : 0;
    const justSnapped = snapCycle >= 0.33 && snapCycle < 0.48;

    const pivotX = 78, pivotY = 26;
    const toW = (lx, ly) => rot([[lx, ly]], pivotX, pivotY, sway)[0];

    // 後ろ側のしおりフラップ（茶トラ模様＋丸い磁石ディスク）
    const backPts = [
      [-28, 0], [28, 0], [32, 92 + gap * 0.35], [14, 108 + gap * 0.35],
      [0, 100 + gap * 0.35], [-14, 108 + gap * 0.35], [-32, 92 + gap * 0.35]
    ].map(([lx, ly]) => toW(lx + 10 + gap * 0.6, ly + 8));

    part(() => {
      poly(backPts, (x, y) => {
        const stripe = ((x + y) % 10 < 3);
        return bm(x, y) < (stripe ? 0.72 : 0.42) ? 2 : 1;
      });
    }, 2, 2);

    // 二つ折りの上端ヒンジ（本を挟む折り目部分）
    const hingePts = [[-26, -8], [26, -8], [28, 8], [-28, 8]].map(([lx, ly]) => toW(lx, ly + 2));
    part(() => {
      poly(hingePts, (x, y) => bm(x, y) < 0.22 ? 2 : 1);
    }, 2, 2);

    // 前側の茶トラ猫しおり本体（耳つき）
    const bodyOffX = -gap * 0.4;
    const bodyPts = [
      [-32, 16], [-32, 90], [-14, 106], [14, 106], [32, 90], [32, 16],
      [34, 4], [26, -6], [14, 8], [-14, 8], [-26, -6], [-34, 4]
    ].map(([lx, ly]) => toW(lx + bodyOffX, ly + 10));

    // 猫の耳
    const earL = [[-28, 12], [-29, -8], [-10, 8]].map(([lx, ly]) => toW(lx + bodyOffX, ly + 10));
    const earR = [[28, 12], [29, -8], [10, 8]].map(([lx, ly]) => toW(lx + bodyOffX, ly + 10));

    part(() => {
      poly(bodyPts, (x, y) => {
        const lx = x - (pivotX + bodyOffX);
        const ly = y - (pivotY + 48);
        // 内側の紙エッジ影
        if (ly > 54) return bm(x, y) < 0.36 ? 2 : 1;
        return tabbyFur(x, y, lx, ly);
      });
      poly(earL, (x, y) => bm(x, y) < 0.38 ? 2 : 1);
      poly(earR, (x, y) => bm(x, y) < 0.38 ? 2 : 1);
    }, 2, 3);

    // 耳の内側（白抜けピンク調）
    const earInL = [[-25, 10], [-26, -1], [-16, 8]].map(([lx, ly]) => toW(lx + bodyOffX, ly + 10));
    const earInR = [[25, 10], [26, -1], [16, 8]].map(([lx, ly]) => toW(lx + bodyOffX, ly + 10));
    poly(earInL, (x, y) => bm(x, y) < 0.14 ? 2 : 1);
    poly(earInR, (x, y) => bm(x, y) < 0.14 ? 2 : 1);

    // 下部の磁石マーク（円形のくぼみとステッチ）
    const magP = toW(bodyOffX, 82);
    part(() => {
      oval(magP[0], magP[1], 11, 11, (x, y) => bm(x, y) < 0.16 ? 2 : 1);
      oval(magP[0], magP[1], 6, 6, (x, y) => bm(x, y) < 0.48 ? 2 : 1);
    }, 2, 1);

    // 可愛い猫の顔（大きな丸目、鼻、ω口、ひげ）
    const fCenter = toW(bodyOffX, 48);
    const eL = toW(-12 + bodyOffX, 46);
    const eR = toW(12 + bodyOffX, 46);
    for (const [ex, ey] of [eL, eR]) {
      disk(ex, ey, 4.3, 2);
      disk(ex - 1.2, ey - 1.3, 1.5, 1);
    }
    // 鼻とω口
    const nose = toW(bodyOffX, 53);
    disk(nose[0], nose[1], 2.1, 2);
    seg(nose[0], nose[1] + 1, nose[0] - 4, nose[1] + 5, 0.9, 2);
    seg(nose[0], nose[1] + 1, nose[0] + 4, nose[1] + 5, 0.9, 2);
    // ひげ
    for (const side of [-1, 1]) {
      for (const dy of [-2, 3]) {
        const a = toW(side * 16 + bodyOffX, 53 + dy);
        const b = toW(side * 28 + bodyOffX, 51 + dy * 1.6);
        seg(a[0], a[1], b[0], b[1], 0.7, 2);
      }
    }

    // ぱちん！と合わさった瞬間の小さな星・効果線
    if (justSnapped) {
      const k = (snapCycle - 0.33) / 0.15;
      const len = Math.round(5 + k * 7);
      for (const side of [-1, 1]) {
        const sx = 78 + side * 44;
        seg(sx, 74, sx + side * len, 70, 0.9, 2);
        seg(sx, 86, sx + side * len, 90, 0.9, 2);
      }
      // 上下に小さなきらめき星
      const stX = 122, stY = 34;
      for (let i = -5; i <= 5; i++) { put(stX + i, stY, 2); put(stX, stY + i, 2); }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_page_bookmark_mono;
},
function(){
const japanese_tansu_tea_cabinet_mono = (() => {
  // ガラス引き戸のレトロ水屋箪笥　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  const buf = new Uint8Array(S * S);

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    buf[yi * S + xi] = v;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        put(px, py, typeof fn === "function" ? fn(px, py) : fn);
      }
    }
  }
  function frameBox(x, y, w, h, t, fn) {
    rect(x, y, w, t, fn);
    rect(x, y + h - t, w, t, fn);
    rect(x, y, t, h, fn);
    rect(x + w - t, y, t, h, fn);
  }
  function disk(cx, cy, r, v) {
    const rr = r + 0.35;
    for (let y = Math.ceil(cy - rr); y <= Math.floor(cy + rr); y++) {
      for (let x = Math.ceil(cx - rr); x <= Math.floor(cx + rr); x++) {
        if (Math.hypot(x - cx, y - cy) <= rr) put(x, y, typeof v === "function" ? v(x, y) : v);
      }
    }
  }

  // 深い茶色の和箪笥木目
  function woodH(x, y, baseD = 0.64) {
    const g = Math.sin(y * 0.62 + Math.sin(x * 0.08) * 1.8) > 0.58;
    const ch = ((x + y) % 6 === 0) ? 0.1 : 0;
    return (g || bm(x, y) < baseD + ch) ? 2 : 1;
  }
  function woodV(x, y, baseD = 0.62) {
    const g = Math.sin(x * 0.65 + Math.sin(y * 0.1) * 1.6) > 0.56;
    return (g || bm(x, y) < baseD) ? 2 : 1;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);

    // 地面への薄い落ち影
    for (let y = 132; y <= 139; y++) {
      for (let x = 22; x <= 136; x++) {
        const dx = (x - 79) / 56, dy = (y - 135.5) / 3.5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.44 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // 短い四つ脚（袴枠）
    rect(26, 126, 12, 8, (x, y) => woodV(x, y, 0.72));
    rect(118, 126, 12, 8, (x, y) => woodV(x, y, 0.78));
    frameBox(26, 126, 12, 8, 2, 2);
    frameBox(118, 126, 12, 8, 2, 2);

    // 箪笥の本体天板（わずかに見下ろし立体感）
    rect(20, 18, 116, 10, (x, y) => (y < 21 ? 2 : y === 21 ? 1 : woodH(x, y, 0.42)));
    frameBox(20, 18, 116, 10, 2, 2);

    // 外枠キャビネット
    rect(24, 28, 108, 98, (x, y) => woodV(x, y, 0.72));
    frameBox(24, 28, 108, 98, 3, 2);

    // ── 上段：ガラス引き戸の収納空間（湯呑み・急須が見える）──
    const gx = 30, gy = 34, gw = 96, gh = 42;
    rect(gx, gy, gw, gh, (x, y) => (bm(x, y) < 0.14 ? 2 : 1)); // 奥の明るい棚内
    // 棚板（上下2段）
    rect(gx, gy + 21, gw, 3, (x, y) => woodH(x, y, 0.56));
    // 棚の中の茶器シルエット（急須と湯呑み2つ・茶筒）
    // 上棚左：急須
    disk(49, gy + 15, 6.2, (x, y) => (y > gy + 11 ? 2 : bm(x, y) < 0.58 ? 2 : 1));
    rect(46, gy + 7, 6, 3, 2);
    rect(39, gy + 12, 4, 2, 2);
    rect(55, gy + 11, 3, 6, 2);
    // 上棚右：湯呑み2つ
    for (const cx of [70, 84]) {
      rect(cx - 4, gy + 12, 8, 9, (x, y) => (y === gy + 12 ? 2 : bm(x, y) < 0.45 ? 2 : 1));
    }
    // 下棚：茶筒と重ね小皿
    rect(42, gy + 29, 10, 12, (x, y) => (bm(x, y) < 0.6 ? 2 : 1));
    rect(42, gy + 29, 10, 3, 2);
    rect(60, gy + 35, 16, 6, (x, y) => (y % 2 === 0 ? 2 : 1));
    rect(96, gy + 31, 10, 10, (x, y) => (bm(x, y) < 0.5 ? 2 : 1));

    // 左の固定ガラス引き戸（格子組子＋斜め反射線）
    const dLeftX = gx;
    const dw = 48;
    rect(dLeftX, gy, dw, gh, (x, y) => {
      const inGlass = x >= dLeftX + 4 && x < dLeftX + dw - 4 && y >= gy + 4 && y < gy + gh - 4;
      if (!inGlass) return woodV(x, y, 0.66);
      // ガラス反射筋
      const ref = Math.abs((x - dLeftX) + (y - gy) - 34) < 2.2 || Math.abs((x - dLeftX) + (y - gy) - 41) < 1.2;
      if (ref) return 1;
      return buf[y * S + x]; // 中の茶器がうっすら透ける
    });
    // 左戸の格子組子（和の桟）
    frameBox(dLeftX, gy, dw, gh, 2, 2);
    rect(dLeftX + 16, gy + 3, 2, gh - 6, 2);
    rect(dLeftX + 31, gy + 3, 2, gh - 6, 2);
    rect(dLeftX + 3, gy + 15, dw - 6, 2, 2);
    rect(dLeftX + 3, gy + 28, dw - 6, 2, 2);
    // 左戸の丸いくぼみ引き手
    rect(dLeftX + 5, gy + 18, 4, 8, 2);

    // 右の可動ガラス引き戸（すっと横へスライドして閉じる）
    const p = (t / N) * Math.PI * 2;
    const slide = Math.round(Math.max(0, Math.sin(p - 0.3)) * 16);
    const rx = gx + dw - slide;
    rect(rx, gy, dw, gh, (x, y) => {
      const inGlass = x >= rx + 4 && x < rx + dw - 4 && y >= gy + 4 && y < gy + gh - 4;
      if (!inGlass) return woodV(x, y, 0.56);
      const ref = Math.abs((x - rx) + (y - gy) - 28) < 2.4 || Math.abs((x - rx) + (y - gy) - 35) < 1.2;
      if (ref) return 1;
      // 透かしは少し白みがかったガラス越しに
      const old = buf[y * S + x];
      return old === 2 ? (bm(x, y) < 0.72 ? 2 : 1) : (bm(x, y) < 0.08 ? 2 : 1);
    });
    frameBox(rx, gy, dw, gh, 2, 2);
    rect(rx + 16, gy + 3, 2, gh - 6, 2);
    rect(rx + 31, gy + 3, 2, gh - 6, 2);
    rect(rx + 3, gy + 15, dw - 6, 2, 2);
    rect(rx + 3, gy + 28, dw - 6, 2, 2);
    // 右戸の引き手（黒金金具）
    rect(rx + dw - 9, gy + 18, 4, 8, 2);

    // 引き戸の外枠縁を再補強
    frameBox(gx - 2, gy - 2, gw + 4, gh + 4, 2, 2);

    // ── 中段：小さな引き出し3杯 ──
    const dy1 = 80;
    for (let i = 0; i < 3; i++) {
      const dx = 30 + i * 33;
      const dwS = 30;
      rect(dx, dy1, dwS, 16, (x, y) => (y === dy1 + 1 ? 1 : woodH(x, y, 0.56)));
      frameBox(dx, dy1, dwS, 16, 2, 2);
      // 黒鉄の丸環引き手
      disk(dx + dwS / 2, dy1 + 8, 3.0, 2);
      put(dx + dwS / 2, dy1 + 8, 1);
    }

    // ── 下段：大引き出し2杯（どっしり安定感）──
    const dy2 = 100;
    for (let i = 0; i < 2; i++) {
      const dx = 30 + i * 50;
      const dwL = 46;
      rect(dx, dy2, dwL, 21, (x, y) => (y === dy2 + 1 ? 1 : woodH(x, y, 0.62)));
      frameBox(dx, dy2, dwL, 21, 2, 2);
      // 伝統の角座金＋横長引き手
      rect(dx + dwL / 2 - 7, dy2 + 8, 14, 5, 2);
      rect(dx + dwL / 2 - 4, dy2 + 10, 8, 2, 1);
    }

    // 隅の補強鉄金具（和箪笥らしい意匠）
    for (const [kx, ky] of [[24, 28], [126, 28], [24, 120], [126, 120]]) {
      rect(kx, ky, 6, 6, 2);
      put(kx + 2, ky + 2, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_tansu_tea_cabinet_mono;
},
function(){
const fluffy_shiba_curl_tail_mono = (() => {
  // くるんと巻いた柴犬の尾　12fps・32コマ
  const S = 156;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7 || !v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disk(cx, cy, r, fn) {
    const rr = r + 0.35;
    const isFn = typeof fn === "function";
    for (let y = Math.ceil(cy - rr); y <= Math.floor(cy + rr); y++) {
      const dy = y - cy;
      const dxm = Math.sqrt(Math.max(0, rr * rr - dy * dy));
      for (let x = Math.ceil(cx - dxm); x <= Math.floor(cx + dxm); x++) {
        put(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      disk(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, fn);
    }
  }
  function part(fn, edge = 2, thick = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - thick), x1 = Math.min(S - 7, bx1 + thick);
    const y0 = Math.max(6, by0 - thick), y1 = Math.min(S - 7, by1 + thick);
    // 高速2パス（1pxずつ膨張させることで輪郭2〜3pxを瞬時に生成）
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        else if (thick >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2] || tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) buf[i] = edge;
        else if (thick >= 3 && (tmp[i - S - 2] || tmp[i - S + 2] || tmp[i + S - 2] || tmp[i + S + 2] || tmp[i - S * 2 - 1] || tmp[i - S * 2 + 1] || tmp[i + S * 2 - 1] || tmp[i + S * 2 + 1])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function rotPt(lx, ly, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [px + lx * c - ly * s, py + lx * s + ly * c];
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const p = (t / N) * Math.PI * 2;
    // 嬉しい気持ちで左右へ小刻みにぷりぷり揺れる
    const wag = Math.sin(p * 2) * 0.22 + Math.sin(p * 4) * 0.04;
    const bob = Math.abs(Math.sin(p * 2)) * 2.5;

    const pivotX = 78;
    const pivotY = 122;

    // 地面の柔らかな落ち影
    for (let y = 124; y <= 134; y++) {
      for (let x = 44; x <= 112; x++) {
        const dx = (x - 78) / 34, dy = (y - 129) / 5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.36 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // 振れていることを示す軽快な動き線（左右）
    if (Math.abs(Math.sin(p * 2)) > 0.45) {
      const side = Math.sin(p * 2) > 0 ? 1 : -1;
      for (let k = 0; k < 2; k++) {
        const sy = 56 + k * 24;
        const sx = 78 + side * (48 + k * 4);
        seg(sx, sy - 6, sx + side * 6, sy + 6, 0.9, 2);
        seg(sx + side * 6, sy - 4, sx + side * 11, sy + 5, 0.7, 2);
      }
    }

    // くるんと巻いた柴犬のふさふさ尻尾を節の連続＋房（毛束）で立体描画
    part(() => {
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps; // 0=付け根 .. 1=くるんと丸まった先端
        // 巻き上がった螺旋座標
        const ang = -Math.PI * 0.5 + u * Math.PI * 1.92;
        const radSpiral = 37 - u * 23;
        const lx = Math.cos(ang + Math.PI * 0.95) * radSpiral * 1.05;
        const ly = -44 + Math.sin(ang + Math.PI * 0.95) * radSpiral * 1.1;
        const r = 13 + Math.sin(u * Math.PI) * 8 - u * 2.5;
        const [wx, wy] = rotPt(lx, ly - bob, pivotX, pivotY, wag);

        // 毛の束で少しぎざぎざふわっとしたシルエットに
        const tuft = Math.sin(u * Math.PI * 11) * 2.8;
        const fx = wx + Math.cos(ang) * tuft * 0.7;
        const fy = wy + Math.sin(ang) * tuft * 0.7;

        disk(fx, fy, r, (x, y) => {
          // くるみの内側（クリーム色のふさ毛）と外側（赤茶の柴毛）のコントラスト
          const dCenter = Math.hypot(x - (pivotX + lx * 0.1), y - (pivotY - 46 - bob));
          const isCream = (u > 0.35 && (y - wy) > r * 0.08) || (dCenter < 22 && u > 0.25);
          const flow = ((Math.round((x - wx) * 0.9 + (y - wy) * 0.6) % 5) === 0);
          if (isCream) {
            // クリーム色のふわふわ毛
            return bm(x, y) < (flow ? 0.2 : 0.06) ? 2 : 1;
          }
          // 赤茶色の柴犬の毛並み（中〜濃いめペン画タッチ）
          const shade = u < 0.22 ? 0.54 : 0.38 + Math.max(0, (x - wx) / r) * 0.22;
          return bm(x, y) < (flow ? shade + 0.22 : shade) ? 2 : 1;
        });
      }
      // 先端の可愛いもふもふ房
      const [tx, ty] = rotPt(-4, -56 - bob, pivotX, pivotY, wag);
      disk(tx, ty, 8.5, (x, y) => (bm(x, y) < 0.12 ? 2 : 1));
    }, 2, 3);

    // 付け根のふんわりおしりベース（柴犬の白い下毛と茶の上毛）
    part(() => {
      disk(78, 114 - bob * 0.5, 22, (x, y) => {
        const u = (x - 78) / 22, v = (y - (114 - bob * 0.5)) / 22;
        if (v > 0.15) return bm(x, y) < 0.1 ? 2 : 1; // クリームお尻毛
        const flow = ((x + y) % 5 === 0) ? 0.18 : 0;
        return bm(x, y) < 0.36 + Math.max(0, u * 0.25) + flow ? 2 : 1;
      });
    }, 2, 3);

    // 尻尾の巻きラインに沿って繊細な毛流れインク線
    for (let i = 2; i < 16; i += 3) {
      const u = i / 18;
      const ang = -Math.PI * 0.5 + u * Math.PI * 1.92;
      const rs = 37 - u * 23;
      const lx = Math.cos(ang + Math.PI * 0.95) * rs * 1.05;
      const ly = -44 + Math.sin(ang + Math.PI * 0.95) * rs * 1.1;
      const p1 = rotPt(lx, ly - bob, pivotX, pivotY, wag);
      const p2 = rotPt(lx + Math.cos(ang + 1.2) * 8, ly + Math.sin(ang + 1.2) * 8 - bob, pivotX, pivotY, wag);
      seg(p1[0], p1[1], p2[0], p2[1], 0.7, 2);
    }

    // 嬉しい小さなきらめき星（右上に交互点灯）
    const stPhase = (t % 16) / 16;
    const sr = Math.round(Math.sin(stPhase * Math.PI) * 7);
    if (sr >= 2) {
      const sx = 122, sy = 32;
      part(() => {
        for (let i = -sr; i <= sr; i++) { put(sx + i, sy, 1); put(sx, sy + i, 1); }
        disk(sx, sy, 1.8, 1);
      }, 2, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fluffy_shiba_curl_tail_mono;
},
function(){
const sea_glass_crab_spirit_mono = (() => {
  // 色ガラスを背負う浜辺の精霊ガニ　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7 || !v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disk(cx, cy, r, fn) {
    const rr = r + 0.35;
    for (let y = Math.ceil(cy - rr); y <= Math.floor(cy + rr); y++) {
      const dy = y - cy;
      const dxm = Math.sqrt(Math.max(0, rr * rr - dy * dy));
      for (let x = Math.ceil(cx - dxm); x <= Math.floor(cx + dxm); x++) {
        put(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        put(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      disk(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, fn);
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = 2, thick = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - thick), x1 = Math.min(S - 7, bx1 + thick);
    const y0 = Math.max(6, by0 - thick), y1 = Math.min(S - 7, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const ny = y + dy, nx = x + dx;
            if (ny >= by0 && ny <= by1 && nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true; break;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // すりガラス調シーグラス欠片 (kind: 0=白, 1=青=中間網点, 2=緑=濃め斜線)
  function drawGlass(cx, cy, rx, ry, kind) {
    part(() => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        // 柔らかなすりガラスの光沢
        if (u < -0.15 && v < -0.25 && (u * u + v * v) < 0.55) return 1;
        if (kind === 0) return bm(x, y) < clamp(v * 0.25 + 0.06, 0, 0.28) ? 2 : 1;
        if (kind === 1) return bm(x, y) < clamp(0.28 + v * 0.2 + (((x + y) % 6 === 0) ? 0.1 : 0), 0.16, 0.6) ? 2 : 1;
        const hatch = ((x - y + 200) % 4 === 0) ? 0.22 : 0;
        return bm(x, y) < clamp(0.46 + v * 0.2 + hatch, 0.28, 0.85) ? 2 : 1;
      });
    }, 2, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const p = (t / N) * Math.PI * 2;
    const walkX = Math.sin(p) * 8;
    const bob = Math.abs(Math.sin(p * 2)) * 2.4;
    const cx = 78 + walkX;
    const cy = 92 - bob;

    // 浜辺の落ち影（砂の点描楕円）
    for (let y = 114; y <= 125; y++) {
      for (let x = 24; x <= 132; x++) {
        const dx = (x - cx) / 48, dy = (y - 119.5) / 5.5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.42 * (1 - dx * dx)) put(x, y, 2);
      }
    }
    // 浜辺の砂粒アクセント
    for (let i = 0; i < 18; i++) {
      const sx = 18 + (i * 7) % 120;
      const sy = 123 + (i % 3) * 2;
      put(sx, sy, 2);
    }

    // 節足6本（交互にわきわき横歩き）
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const step = Math.sin(p * 4 + i * 2.1 + (side > 0 ? 0 : Math.PI)) * 4;
        const hipX = cx + side * (20 + i * 3.5);
        const hipY = cy + 6 + i * 4;
        const kneeX = cx + side * (32 + i * 6);
        const kneeY = cy + 12 + i * 3 + step * 0.6;
        const footX = cx + side * (37 + i * 6.5) + step * 0.5;
        const footY = 118 + (i % 2) * 2;
        part(() => {
          seg(hipX, hipY, kneeX, kneeY, 2.2, (x, y) => (bm(x, y) < 0.2 ? 2 : 1));
          seg(kneeX, kneeY, footX, footY, 1.8, (x, y) => (bm(x, y) < 0.34 ? 2 : 1));
        }, 2, 1);
      }
    }

    // 左右のハサミ（交互にぱちぱち鳴る！）
    const snapL = Math.max(0, Math.sin(p * 2)) * 1;
    const snapR = Math.max(0, Math.sin(p * 2 + Math.PI)) * 1;
    for (const [side, snap] of [[-1, snapL], [1, snapR]]) {
      const ax = cx + side * 32;
      const ay = cy - 4 - snap * 7;
      part(() => {
        seg(cx + side * 20, cy + 2, ax, ay, 3.0, 1);
        const clawCx = ax + side * 6;
        const clawCy = ay - 10;
        // 下の挟み
        disk(clawCx, clawCy, 10.5, (x, y) => (y > clawCy + 3 ? (bm(x, y) < 0.3 ? 2 : 1) : 1));
        // 上の可動指（ぱちんと開閉）
        const openGap = (1 - snap) * 7;
        poly([
          [clawCx - side * 8, clawCy - 2],
          [clawCx + side * 12, clawCy - 8 - openGap],
          [clawCx + side * 8, clawCy + 1 - openGap * 0.5]
        ], 1);
      }, 2, 2);
      // ぱちっ！の小さな音線
      if (snap > 0.72) {
        const px = ax + side * 14, py = ay - 20;
        seg(px, py, px + side * 5, py - 5, 0.8, 2);
        seg(px + side * 3, py + 4, px + side * 9, py + 2, 0.8, 2);
      }
    }

    // 背中に積まれた色ガラス（シーグラス欠片の宝石塚！）
    drawGlass(cx - 12, cy - 18, 13, 11, 1); // 左・青
    drawGlass(cx + 12, cy - 19, 12, 10, 2); // 右・緑
    drawGlass(cx, cy - 30, 11, 9.5, 0);     // 上・白
    drawGlass(cx + 2, cy - 16, 10, 8, 2);   // 中・緑

    // 小さな白いカニの本体甲羅
    part(() => {
      oval(cx, cy + 4, 24, 15, (x, y) => {
        const v = (y - (cy + 4)) / 15;
        return bm(x, y) < clamp(v * 0.25 + 0.04, 0, 0.28) ? 2 : 1;
      });
    }, 2, 3);

    // 愛嬌のある目（柄つきの丸目）
    for (const side of [-1, 1]) {
      const ex = cx + side * 11;
      const ey = cy - 4;
      seg(ex, cy - 1, ex, ey - 3, 1.5, 2);
      disk(ex, ey - 4, 3.6, 1);
      disk(ex, ey - 4, 2.0, 2);
      put(Math.round(ex - 1), Math.round(ey - 5), 1);
    }
    // ちょこんと笑う口
    seg(cx - 4, cy + 7, cx + 4, cy + 7, 0.8, 2);

    // 精霊らしい小さな光の粒がガラスからふわり上昇
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 12) % N) / N;
      const sx = cx + (i - 1) * 16 + Math.sin(k * 6.28 + i) * 4;
      const sy = cy - 36 - k * 24;
      if (sy > 16) {
        const r = Math.round(Math.sin(k * Math.PI) * 5);
        if (r >= 2) {
          for (let j = -r; j <= r; j++) { put(sx + j, sy, 2); put(sx, sy + j, 2); }
          put(sx, sy, 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_glass_crab_spirit_mono;
},
function(){
const titration_conical_drop_mono = (() => {
  // 色が変わる中和滴定フラスコ　12fps・40コマ
  const S = 156;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const buf = new Uint8Array(S * S);

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    buf[yi * S + xi] = v;
  }
  function disk(cx, cy, r, fn) {
    const rr = r + 0.35;
    for (let y = Math.ceil(cy - rr); y <= Math.floor(cy + rr); y++) {
      for (let x = Math.ceil(cx - rr); x <= Math.floor(cx + rr); x++) {
        if (Math.hypot(x - cx, y - cy) <= rr) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function rect(x, y, w, h, fn) {
    for (let py = Math.round(y); py < Math.round(y + h); py++) {
      for (let px = Math.round(x); px < Math.round(x + w); px++) {
        put(px, py, typeof fn === "function" ? fn(px, py) : fn);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);

    const cx = 78;
    const p = (t / N) * Math.PI * 2;
    // 雫の落下サイクル（20コマごとに1滴落ち、着水時に桃色と透明を往復）
    const sub = t % 20;
    const dropU = sub < 10 ? sub / 10 : -1;
    // 桃色度（0=透明, 1=淡い桃色網点が広がる）
    const pinkBase = Math.sin(p) * 0.5 + 0.5;
    const splashPulse = sub >= 10 && sub < 18 ? Math.sin(((sub - 10) / 8) * Math.PI) : 0;

    // 地面の落ち影
    for (let y = 134; y <= 141; y++) {
      for (let x = 36; x <= 120; x++) {
        const dx = (x - cx) / 40, dy = (y - 137.5) / 3.5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.42 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // 三角フラスコ内の座標幅関数
    function flaskHalfW(y) {
      if (y < 66) return 12;
      if (y < 78) return 12 + ((y - 66) / 12) * 1;
      if (y <= 130) return 13 + ((y - 78) / 52) * 28;
      return 0;
    }

    // 三角フラスコ本体と中の液体（淡い桃色⇄透明）
    const liquidLevel = 104 + Math.sin(p * 2) * 1.4;
    for (let y = 64; y <= 136; y++) {
      let hw = flaskHalfW(y);
      if (y > 130) {
        // 丸底カーブ
        const d = (y - 130) / 6;
        hw = d <= 1 ? 41 * Math.sqrt(1 - d * d) : 0;
      }
      if (hw <= 0) continue;
      for (let x = Math.round(cx - hw - 3); x <= Math.round(cx + hw + 3); x++) {
        const adx = Math.abs(x - cx);
        const rim = adx >= hw - 1.6 && adx <= hw + 1.6;
        const botRim = y >= 131 && adx >= hw - 2.2;
        if (rim || botRim) { put(x, y, 2); continue; }
        if (adx > hw) continue;

        const waveY = liquidLevel + Math.sin((x - cx) * 0.14 + p * 4) * (1.2 + splashPulse * 1.8);
        if (y >= waveY) {
          // 液体エリア（雫着水点から波紋のように淡い桃色が広がる）
          const distDrop = Math.hypot(x - cx, y - liquidLevel);
          const colorMix = clamp(pinkBase * 0.85 + splashPulse * (1 - distDrop / 42) * 0.45, 0, 1);
          const edgeShadow = adx > hw - 6 ? 0.16 : 0;
          const sheen = (x < cx - hw * 0.48 && x > cx - hw * 0.65 && y > 108 && y < 128);
          if (sheen) put(x, y, 1);
          else put(x, y, bm(x, y) < (0.04 + colorMix * 0.36 + edgeShadow) ? 2 : 1);
          // 液面メニスカス線
          if (Math.abs(y - waveY) < 1.2) put(x, y, 2);
        } else {
          // ガラスの透明空間と鋭い白ハイライト
          const hi = (x > cx - hw + 5 && x < cx - hw + 8 && y > 82 && y < 124);
          put(x, y, hi ? 1 : (bm(x, y) < 0.05 ? 2 : 1));
        }
      }
    }
    // フラスコ口のリップリング
    rect(cx - 15, 62, 30, 5, (x, y) => (y === 62 || y === 66 ? 2 : 1));
    rect(cx - 15, 62, 2, 5, 2);
    rect(cx + 13, 62, 2, 5, 2);

    // 滴下中の雫
    if (dropU >= 0) {
      const dy = 56 + dropU * dropU * 48;
      if (dy < liquidLevel - 1) {
        disk(cx, dy, 3.0, (x, y) => (y < dy ? 1 : bm(x, y) < 0.25 ? 2 : 1));
        put(cx, Math.round(dy - 4), 2);
        put(cx, Math.round(dy - 5), 2);
        // 雫の黒縁
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          put(Math.round(cx + Math.cos(ang) * 3.4), Math.round(dy + Math.sin(ang) * 3.4), 2);
        }
      }
    }
    // 着水時の小さな跳ね水滴
    if (splashPulse > 0.3) {
      const sh = splashPulse * 6;
      disk(cx - 6, liquidLevel - sh, 1.3, 2);
      disk(cx + 6, liquidLevel - sh * 0.9, 1.3, 2);
    }

    // 上の細いガラスビュレット管（目盛り付き）
    for (let y = 14; y <= 46; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const edge = x === cx - 6 || x === cx + 6 || x === cx - 5 || x === cx + 5;
        if (edge) put(x, y, 2);
        else if (y > 20) put(x, y, bm(x, y) < (x < cx - 1 ? 0.08 : 0.24) ? 2 : 1);
        else put(x, y, 1);
      }
      // 細かい目盛り線
      if (y >= 18 && y <= 42 && y % 4 === 0) {
        put(cx - 4, y, 2); put(cx - 3, y, 2); put(cx - 2, y, 2);
      }
    }
    // 先端の細いノズル
    for (let y = 47; y <= 55; y++) {
      const hw = Math.max(1, Math.round(6 - (y - 46) * 0.5));
      put(cx - hw, y, 2);
      put(cx + hw, y, 2);
      for (let x = cx - hw + 1; x < cx + hw; x++) put(x, y, 1);
    }
    // 活栓コック（横向きレバー）
    rect(cx - 14, 42, 28, 6, (x, y) => (y === 42 || y === 47 ? 2 : bm(x, y) < 0.58 ? 2 : 1));
    rect(cx - 14, 42, 2, 6, 2);
    rect(cx + 12, 42, 2, 6, 2);
    // 左側への小さな固定クランプアーム
    rect(cx - 28, 26, 22, 5, (x, y) => (y === 26 || y === 30 ? 2 : bm(x, y) < 0.7 ? 2 : 1));
    rect(cx - 28, 23, 5, 11, 2);

    // 淡い桃色へ変化した瞬間の小さなきらめき星（フラスコ横）
    if (pinkBase > 0.65) {
      const sr = Math.round((pinkBase - 0.65) * 14);
      if (sr >= 2) {
        for (const [sx, sy] of [[116, 102], [38, 112]]) {
          for (let i = -sr; i <= sr; i++) { put(sx + i, sy, 2); put(sx, sy + i, 2); }
          put(sx, sy, 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return titration_conical_drop_mono;
},
function(){
const electric_wine_opener_mono = (() => {
  // コルクを抜く電動ワイン開栓機　12fps・32コマ
  const S = 156;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  const buf = new Uint8Array(S * S);

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    buf[yi * S + xi] = v;
  }
  function disk(cx, cy, r, fn) {
    const rr = r + 0.35;
    for (let y = Math.ceil(cy - rr); y <= Math.floor(cy + rr); y++) {
      for (let x = Math.ceil(cx - rr); x <= Math.floor(cx + rr); x++) {
        if (Math.hypot(x - cx, y - cy) <= rr) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);

    const cx = 78;
    const w = 23;
    const p = (t / N) * Math.PI * 2;
    const glow = (Math.sin(p * 2) + 1) * 0.5;
    // コルクの上下引き上げ動き
    const corkY = 114 - Math.round((Math.sin(p) * 0.5 + 0.5) * 8);

    // 地面の落ち影
    for (let y = 135; y <= 142; y++) {
      for (let x = 44; x <= 112; x++) {
        const dx = (x - cx) / 32, dy = (y - 138.5) / 3.5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.44 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // ── 洗練された円筒ボディ（黒＋金＋下部透明窓）──
    const yTop = 18;
    const yBot = 136;

    for (let y = yTop; y <= yBot; y++) {
      const taper = y < 28 ? (28 - y) * 0.3 : 0;
      const hw = Math.round(w - taper);
      for (let x = cx - hw - 2; x <= cx + hw + 2; x++) {
        const adx = Math.abs(x - cx);
        if (adx > hw + 2) continue;
        // 濃い黒アウトライン
        if (adx >= hw || y <= yTop + 1 || y >= yBot - 1) { put(x, y, 2); continue; }

        const u = (x - (cx - hw)) / (hw * 2); // 0..1

        // 金色のトップキャップ & 装飾バンド
        const isGold = (y <= 30) || (y >= 82 && y <= 87) || (y >= 130);
        if (isGold) {
          if (u > 0.14 && u < 0.3) put(x, y, 1);
          else if (u > 0.7) put(x, y, bm(x, y) < 0.62 ? 2 : 1);
          else put(x, y, bm(x, y) < 0.22 ? 2 : 1);
          continue;
        }

        // 下部の透明窓エリア（コルクと回転スクリューがくっきり見える）
        if (y >= 88 && y <= 129 && adx <= hw - 6) {
          const wEdge = adx >= hw - 7;
          if (wEdge) { put(x, y, 2); continue; }
          put(x, y, 1); // 透明ガラス背景は明るい白
          continue;
        }

        // 洗練された漆黒円筒ボディ（艶やかな垂直白ハイライト2本）
        if (u > 0.13 && u < 0.22) {
          put(x, y, 1);
        } else if (u > 0.26 && u < 0.29) {
          put(x, y, 1);
        } else if (u > 0.78) {
          put(x, y, 2);
        } else {
          const ch = ((x + y) % 5 === 0) || ((x - y + 200) % 6 === 0);
          put(x, y, (ch || bm(x, y) < 0.82) ? 2 : 1);
        }
      }
    }

    // ── 透明窓内のコルク栓とくるくる回る銀スクリュー ──
    // コルク栓（下部・温かな粒模様）
    for (let y = corkY; y <= 129; y++) {
      for (let x = cx - 10; x <= cx + 10; x++) {
        if (x === cx - 10 || x === cx + 10 || y === corkY) { put(x, y, 2); continue; }
        const g = hash(Math.floor(x / 2), Math.floor((y - corkY) / 2));
        const d = g > 0.8 ? 0.68 : g < 0.2 ? 0.16 : 0.38;
        put(x, y, bm(x, y) < d ? 2 : 1);
      }
    }
    // くるくる回転する螺旋スクリュー
    const phaseShift = (t / N) * Math.PI * 6;
    for (let y = 90; y <= corkY + 4; y++) {
      const wave = Math.sin(y * 0.62 - phaseShift);
      const sx = cx + wave * 6.5;
      for (let dx = -2; dx <= 2; dx++) {
        const px = Math.round(sx + dx);
        if (Math.abs(px - cx) < 15) {
          put(px, y, dx === 0 ? 1 : 2);
        }
      }
    }
    // 透明窓を斜めに横切るシャープなガラス反射線
    for (let i = 0; i < 24; i++) {
      const gx = cx - 12 + i;
      const gy = 114 - i * 0.9;
      if (gx > cx - 15 && gx < cx + 15 && gy > 89 && gy < 128) put(Math.round(gx), Math.round(gy), 1);
    }

    // ── 正面のロッカースイッチ & 青い動作灯 ──
    for (let y = 48; y <= 74; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        const edge = Math.abs(x - cx) === 8 || y === 48 || y === 74 || y === 61;
        if (edge) { put(x, y, 2); continue; }
        put(x, y, bm(x, y) < 0.3 ? 2 : 1);
      }
    }
    // スイッチ矢印（▲/▼）
    put(cx, 53, 2); put(cx - 1, 54, 2); put(cx + 1, 54, 2);
    put(cx, 69, 2); put(cx - 1, 68, 2); put(cx + 1, 68, 2);

    // 青い動作灯（ボディ上部に白く光るLEDリングと小さな放射光）
    const ledY = 39;
    disk(cx, ledY, 4.4, 2);
    disk(cx, ledY, glow > 0.35 ? 3.2 : 2.1, 1);
    if (glow > 0.5) {
      for (const [dx, dy] of [[-7, 0], [7, 0], [-5, -5], [5, -5], [-5, 5], [5, 5]]) {
        put(cx + dx, ledY + dy, 1);
      }
    }

    // 本体の右外側に回転を示す小さな矢印インジケーター（優雅なアクセント）
    const aR = 104 + Math.round(Math.sin(p) * 3);
    for (let a = -1; a <= 1; a += 0.25) {
      put(Math.round(cx + 30 + Math.cos(a) * 4), Math.round(aR + Math.sin(a) * 7), 2);
    }
    put(cx + 32, aR + 7, 2); put(cx + 30, aR + 8, 2);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_wine_opener_mono;
},
function(){
const celestial_bell_mace_mono = (() => {
  // 澄んだ鈴が鳴る星の聖杖メイス　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const bm = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7 || !v) return;
    cur[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function disk(cx, cy, r, fn) {
    const rr = r + 0.35;
    for (let y = Math.ceil(cy - rr); y <= Math.floor(cy + rr); y++) {
      const dy = y - cy;
      const dxm = Math.sqrt(Math.max(0, rr * rr - dy * dy));
      for (let x = Math.ceil(cx - dxm); x <= Math.floor(cx + dxm); x++) {
        put(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      disk(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, fn);
    }
  }
  function part(fn, edge = 2, thick = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - thick), x1 = Math.min(S - 7, bx1 + thick);
    const y0 = Math.max(6, by0 - thick), y1 = Math.min(S - 7, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const ny = y + dy, nx = x + dx;
            if (ny >= by0 && ny <= by1 && nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true; break;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function rotPt(lx, ly, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [px + lx * c - ly * s, py + lx * s + ly * c];
  }

  function drawStar(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    part(() => {
      for (let i = -ri; i <= ri; i++) { put(cx + i, cy, 1); put(cx, cy + i, 1); }
      disk(cx, cy, Math.max(1.2, r * 0.34), 1);
    }, 2, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);

    const p = (t / N) * Math.PI * 2;
    // 全体が軽く振られて鈴が澄んで鳴るスイング
    const swing = Math.sin(p) * 0.14;
    const pivotX = 36, pivotY = 122;
    const toW = (lx, ly) => rotPt(lx, ly, pivotX, pivotY, swing);

    const endP = toW(62, -62);
    const midP = toW(30, -30);
    const gripEnd = toW(0, 0);
    const pommelP = toW(-9, 9);

    // 地面に落ちる細い斜め影
    for (let y = 132; y <= 138; y++) {
      for (let x = 22; x <= 68; x++) {
        const dx = (x - 44) / 22, dy = (y - 135) / 3;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.34 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // 柄と革巻きグリップ（左下〜中央）
    part(() => {
      seg(gripEnd[0], gripEnd[1], endP[0], endP[1], 3.4, (x, y) => {
        const hi = ((x - y + 200) % 7 === 0);
        return bm(x, y) < (hi ? 0.08 : 0.34) ? 2 : 1;
      });
      // 革巻きグリップ
      seg(gripEnd[0], gripEnd[1], midP[0], midP[1], 4.4, (x, y) => {
        const wrap = ((x + y) % 6 < 2);
        return bm(x, y) < (wrap ? 0.78 : 0.42) ? 2 : 1;
      });
      // 石突き（金の丸飾り）
      disk(pommelP[0], pommelP[1], 6.4, (x, y) => (y < pommelP[1] ? 1 : bm(x, y) < 0.56 ? 2 : 1));
    }, 2, 2);

    // 鍔の黄金装飾リング
    const guardP = toW(34, -34);
    part(() => {
      disk(guardP[0], guardP[1], 8.2, (x, y) => {
        const l = -((x - guardP[0]) * 0.5 + (y - guardP[1]) * 0.5) / 8 + 0.5;
        return bm(x, y) < (l > 0.7 ? 0.06 : 0.52) ? 2 : 1;
      });
    }, 2, 2);

    // 先端の黄金の透かし球体メイスヘッド
    const headC = toW(67, -67);
    const hx = headC[0], hy = headC[1];
    const hr = 22;

    // 球体の奥で光る聖なる星コア
    disk(hx, hy, 10, (x, y) => {
      const d = Math.hypot(x - hx, y - hy);
      return bm(x, y) < (d < 6 ? 0.02 : 0.25) ? 2 : 1;
    });
    drawStar(hx, hy, 7);

    // 透かし球体の黄金リング格子（緯線・経線）
    part(() => {
      // 外周リング
      for (let a = 0; a < 90; a++) {
        const th = (a / 90) * Math.PI * 2;
        const rx = hx + Math.cos(th) * hr;
        const ry = hy + Math.sin(th) * hr;
        disk(rx, ry, 2.2, (x, y) => (y < hy ? 1 : bm(x, y) < 0.36 ? 2 : 1));
      }
      // 経線・緯線アーチ
      for (let a = 0; a < 60; a++) {
        const th = (a / 60) * Math.PI * 2;
        disk(hx + Math.cos(th) * hr * 0.56, hy + Math.sin(th) * hr, 1.5, 1);
        disk(hx + Math.cos(th) * hr, hy + Math.sin(th) * hr * 0.45, 1.5, 1);
      }
    }, 2, 2);

    // 四つの小さな銀鈴（揺れに合わせてわずかに遅れてチリンと揺れる）
    const bellLag = Math.sin(p - 0.5) * 3.5;
    const bellOffsets = [
      [0, -29], [29, 0], [-27, 4], [4, 27]
    ];
    for (let i = 0; i < bellOffsets.length; i++) {
      const [ox, oy] = bellOffsets[i];
      const bp = toW(67 + ox, -67 + oy);
      const bx = bp[0] + bellLag * (i % 2 === 0 ? 1 : -0.6);
      const by = bp[1] + Math.abs(bellLag) * 0.35;
      part(() => {
        disk(bx, by, 6.2, (x, y) => {
          const l = -((x - bx) * 0.5 + (y - by) * 0.5) / 6 + 0.5;
          return bm(x, y) < (l > 0.65 ? 0.04 : 0.42) ? 2 : 1;
        });
      }, 2, 2);
      // 鈴の切れ込み穴
      disk(bx + 1.5, by + 2.2, 1.5, 2);
      seg(bx - 1, by + 2, bx + 2, by + 2, 0.7, 2);
    }

    // 鈴から弾け飛ぶ白い聖光の粒と音波リング
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 9) % N) / N;
      const ang = -0.8 + i * 1.55;
      const dist = 28 + k * 24;
      const sx = hx + Math.cos(ang) * dist;
      const sy = hy + Math.sin(ang) * dist;
      if (sx > 14 && sx < 142 && sy > 14 && sy < 142) {
        const sr = Math.sin(k * Math.PI) * 7.5;
        if (sr >= 2.2) drawStar(sx, sy, sr);
      }
    }

    // 澄んだ音色の小さな弧状波紋
    const wv = (t % 18) / 18;
    if (wv < 0.72) {
      const wr = 31 + wv * 14;
      for (let a = -0.5; a <= 0.5; a += 0.14) {
        put(Math.round(hx + Math.cos(a) * wr), Math.round(hy + Math.sin(a) * wr), 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return celestial_bell_mace_mono;
},
function(){
const hot_black_bean_milk_mono = (() => {
  // 泡がふっくら黒豆きな粉ミルク　12fps・36コマ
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
  function line(ax, ay, bx, by, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= steps; i++) {
      const x = ax + (bx - ax) * i / steps;
      const y = ay + (by - ay) * i / steps;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const steps = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let lx = cx + Math.cos(a0) * rx, ly = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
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
    const minY = Math.max(7, y0 - t), maxY = Math.min(N - 8, y1 + t);
    const minX = Math.max(7, x0 - t), maxX = Math.min(N - 8, x1 + t);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= N) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 1) continue;
            const xx = x + dx;
            if (xx >= 0 && xx < N && tmp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // 静的な和風マグ本体・取っ手・影を焼き込む
  function mugHalfWidth(y) {
    if (y < 68 || y > 134) return 0;
    const v = (y - 68) / 66;
    return 40 + Math.sin(v * Math.PI * 0.88) * 10 - v * v * 11;
  }

  // 接地影（網点）
  for (let y = 128; y <= 142; y++) {
    for (let x = 28; x <= 116; x++) {
      const dx = (x - 72) / 42, dy = (y - 135) / 6.5;
      const r2 = dx * dx + dy * dy;
      if (r2 < 1 && bayer(x, y) < (1 - r2) * 0.55) main[y * N + x] = K;
    }
  }

  // マグの丸い取っ手（右側）
  part(() => {
    for (let i = 0; i <= 40; i++) {
      const a = -1.32 + i / 40 * 2.66;
      const hx = 104 + Math.cos(a) * 23;
      const hy = 98 + Math.sin(a) * 21;
      oval(hx, hy, 5.2, 5.2, (x, y) => {
        const shade = (hx - 100) / 30 * 0.35 + (hy - 84) / 42 * 0.45 + ((y - hy) > 1.2 ? 0.35 : 0);
        return bayer(x, y) < shade ? K : W;
      });
    }
  }, 3);

  // 和風マグの胴体（ろくろの段差と陶器の斑点）
  part(() => {
    for (let y = 68; y <= 133; y++) {
      const hw = mugHalfWidth(y);
      const v = (y - 68) / 65;
      const rib = Math.sin(v * Math.PI * 9) * 0.08;
      for (let x = Math.round(70 - hw); x <= Math.round(70 + hw); x++) {
        const u = (x - 70) / hw;
        let lum = 0.16 + Math.pow(Math.max(0, u + 0.38), 1.45) * 0.62;
        lum += rib;
        if (v > 0.72) lum += (v - 0.72) * 1.1; // 底部は濃い釉薬の影
        if (v < 0.14) lum += 0.12;
        if (u < -0.58 && u > -0.78 && v > 0.16 && v < 0.76) lum = 0.02; // 左ハイライト帯
        // 斜線ハッチングを右の暗部へ重ねる
        const hatchHit = u > 0.32 && ((((x + y) % 5) + 5) % 5 === 0);
        const crossHit = u > 0.62 && v > 0.4 && ((((x - y) % 6) + 6) % 6 === 0);
        const speck = hash(x >> 1, y >> 1) > 0.94 && u > -0.55;
        let black = bayer(x, y) < Math.min(0.88, Math.max(0, lum));
        if (hatchHit && u > 0.46) black = true;
        if (crossHit) black = true;
        if (speck && hash(x, y) > 0.55) black = true;
        px(x, y, black ? K : W);
      }
    }
    // 縁の厚い帯模様（土物の掛け分け）
    arc(70, 121, 35.5, 6.2, 0.12, Math.PI - 0.12, K, 2);
  }, 3);

  // マグの底の輪郭補強
  arc(70, 130, 29, 4.2, 0.15, Math.PI - 0.15, K, 2);

  // 口縁の楕円リング（内側の縁）
  part(() => {
    oval(70, 68, 41.5, 13.5, (x, y) => bayer(x, y) < 0.12 ? K : W);
  }, 2);
  oval(70, 68, 37.5, 10.6, (x, y) => {
    const u = (x - 70) / 37.5, v = (y - 68) / 10.6;
    const d = 0.25 + (1 - v) * 0.2 + u * 0.15;
    return bayer(x, y) < Math.max(0.08, d) ? K : W;
  });

  // 静的な層を保存
  base.set(main);

  function drawBean(cx, cy, tilt) {
    part(() => {
      for (let y = Math.floor(cy - 9); y <= Math.ceil(cy + 9); y++) {
        for (let x = Math.floor(cx - 11); x <= Math.ceil(cx + 11); x++) {
          const dx = x - cx, dy = y - cy;
          const rx = dx * Math.cos(tilt) + dy * Math.sin(tilt);
          const ry = -dx * Math.sin(tilt) + dy * Math.cos(tilt);
          const r2 = (rx / 8.8) * (rx / 8.8) + (ry / 6.3) * (ry / 6.3);
          if (r2 <= 1) {
            // 黒豆のつややかな黒に白い反射
            const glint = (rx + 2.7) * (rx + 2.7) / 6.5 + (ry + 2.0) * (ry + 2.0) / 3.8;
            const rim = r2 > 0.72 && ry > 1.0 && bayer(x, y) > 0.45;
            px(x, y, (glint < 0.9 || rim) ? W : K);
          }
        }
      }
      // 豆のへそ筋
      px(cx + 4, cy + 1, W);
      px(cx + 5, cy + 0, W);
    }, 1);
  }

  function drawSteam(baseX, ph, hMax, amp, phaseShift) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const life = (f + ph) % 1;
      const fade = Math.sin(life * Math.PI);
      if (fade < 0.14) continue;
      const sy = 56 - life * hMax;
      const sx = baseX + Math.sin(life * Math.PI * 2.2 + phaseShift) * amp * (0.4 + life * 0.7);
      const r = 1.6 + fade * 2.7;
      if (sy < 11) continue;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r - 0.6) px(sx + dx, sy + dy, W);
          else if (d <= r + 0.55) {
            if (life < 0.78 || bayer(Math.round(sx + dx), Math.round(sy + dy)) < fade * 1.15) {
              px(sx + dx, sy + dy, K);
            }
          }
        }
      }
    }
  }

  // ふっくら泡塊
  const foamPuffs = [
    [-25, 0, 12.5, 8.2, 0.0],
    [-12, -4, 15.0, 9.8, 1.1],
    [2, -5, 16.5, 10.6, 2.2],
    [16, -3, 14.5, 9.2, 3.4],
    [27, 1, 11.2, 7.6, 4.3],
    [-18, 4, 13.5, 7.2, 5.1],
    [8, 4, 15.0, 7.8, 1.7]
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ang = t / 36 * Math.PI * 2;
    main.set(base);
    cur = main;

    // 温かい泡の輪郭をひとつの層として描く
    part(() => {
      for (const [ox, oy, rx, ry, ph] of foamPuffs) {
        const dy = Math.sin(ang + ph) * 1.3;
        const dx = Math.cos(ang + ph * 0.7) * 0.6;
        oval(70 + ox + dx, 63 + oy + dy, rx, ry, (x, y) => {
          const v = (y - (63 + oy + dy)) / ry;
          const u = (x - (70 + ox + dx)) / rx;
          const d = Math.max(0, v * 0.36 + u * 0.14 - 0.08);
          return bayer(x, y) < d ? K : W;
        });
      }
    }, 2);

    // 泡のくぼみ弧と細かなきな粉点
    for (let i = 0; i < foamPuffs.length; i++) {
      const [ox, oy, rx, ry, ph] = foamPuffs[i];
      const dy = Math.sin(ang + ph) * 1.3;
      if (i % 2 === 0) arc(70 + ox, 63 + oy + dy, rx - 3, ry - 2.5, 0.55, 2.2, K, 1);
      else px(70 + ox - 4, 60 + oy + dy, K);
    }
    // きな粉の粒
    for (const [kx, ky] of [[52, 62], [58, 59], [82, 60], [89, 64], [61, 67], [79, 68], [46, 65], [93, 61]]) {
      px(kx, ky + Math.sin(ang + kx * 0.2) * 0.9, K);
    }

    // 中央にぷかっと浮かぶ黒豆
    drawBean(70 + Math.sin(ang) * 1.0, 62 + Math.cos(ang) * 1.1, -0.18 + Math.sin(ang) * 0.05);

    // 湯気（3本のうねるリボン）
    drawSteam(56, t / 36, 40, 5.5, 0.0);
    drawSteam(72, (t / 36 + 0.36) % 1, 44, 6.2, 2.1);
    drawSteam(87, (t / 36 + 0.68) % 1, 37, 4.8, 4.2);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_black_bean_milk_mono;
}
]);
