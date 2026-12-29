window.pixelBatch("7051-mono",[
function(){
const rail_inspection_velocipede_mono = (() => {
  // 三輪のレトロな線路点検自転車　12fps・32コマ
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // レイヤーバッファ (0=透明, 1=白, 2=黒)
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
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= len; i++) {
      const u = i / len;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      if (r <= 0.8) put(Math.round(x), Math.round(y), typeof fn === "function" ? fn(Math.round(x), Math.round(y)) : fn);
      else disk(x, y, r, fn);
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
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
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - thick), x1 = Math.min(S - 7, bx1 + thick);
    const y0 = Math.max(6, by0 - thick), y1 = Math.min(S - 7, by1 + thick);
    const r2 = thick * thick + 0.5;
    for (let y = y0; y <= y1; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = rowOff + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        if (thick === 1) {
          hit = (tmp[i - 1] | tmp[i + 1] | tmp[i - S] | tmp[i + S]) !== 0;
        } else {
          for (let dy = -thick; dy <= thick && !hit; dy++) {
            const ny = y + dy;
            if (ny < by0 || ny > by1) continue;
            const nRow = ny * S;
            for (let dx = -thick; dx <= thick; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx >= bx0 && nx <= bx1 && tmp[nRow + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // 質感パターン
  const redFrame = (x, y) => {
    const h = ((x + y) & 3) === 0;
    return bm(x, y) < (h ? 0.62 : 0.42) ? 2 : 1;
  };
  const ironRim = (x, y) => {
    const cross = ((x + y) % 5 === 0) || ((x - y + 200) % 7 === 0);
    return (cross || bm(x, y) < 0.36) ? 2 : 1;
  };
  const woodDark = (x, y) => {
    const grain = Math.sin(x * 0.22 + Math.sin(y * 0.45) * 1.1) > 0.55;
    return (grain || bm(x, y) < 0.44) ? 2 : 1;
  };
  const leather = (x, y) => {
    const cross = ((x + y) % 4 === 0) && ((x - y + 200) % 4 === 0);
    return (cross || bm(x, y) < 0.64) ? 2 : 1;
  };

  function drawWheel(cx, cy, rOuter, rInner, spokeCount, ang, isFar) {
    // スポーク（奥行きで線幅を変える）
    for (let i = 0; i < spokeCount; i++) {
      const a = ang + (i * Math.PI * 2) / spokeCount;
      const x1 = cx + Math.cos(a) * (rInner - 1);
      const y1 = cy + Math.sin(a) * (rInner - 1);
      seg(cx, cy, x1, y1, isFar ? 0.7 : 1.0, 2);
      if (!isFar) seg(cx, cy, x1, y1, 0.5, 1);
    }
    // 鉄製リムとフランジ（輪郭も直接描画して高速化）
    const rOut2 = (rOuter + 1.8) * (rOuter + 1.8);
    const rO2 = rOuter * rOuter;
    const rI2 = rInner * rInner;
    const rIn2 = (rInner - 1.5) * (rInner - 1.5);
    const y0 = Math.floor(cy - rOuter - 2), y1 = Math.ceil(cy + rOuter + 2);
    const x0 = Math.floor(cx - rOuter - 2), x1 = Math.ceil(cx + rOuter + 2);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > rOut2 || d2 < rIn2) continue;
        if (d2 > rO2 || d2 < rI2) { put(x, y, 2); continue; }
        const d = Math.sqrt(d2);
        const flange = d < rInner + 2.0;
        const hi = dx * -0.55 + dy * -0.75 > rOuter * 0.42;
        if (flange) put(x, y, bm(x, y) < 0.65 ? 2 : 1);
        else if (hi && d > rInner + 2.3) put(x, y, 1);
        else put(x, y, ironRim(x, y));
      }
    }
    // ハブ
    const hr = isFar ? 3.8 : 5.2;
    disk(cx, cy, hr + 1.1, 2);
    disk(cx, cy, hr, (x, y) => {
      const l = -((x - cx) * 0.4 + (y - cy) * 0.5) / 5 + 0.5;
      return bm(x, y) < (l > 0.72 ? 0.1 : 0.62) ? 2 : 1;
    });
    disk(cx - 1, cy - 1, isFar ? 1.1 : 1.6, 1);
  }

  function drawRails(scroll) {
    // 奥のレールと枕木（幅18..137pxに収め占有率約77%〜81%を確保）
    const tieStep = 24;
    const off = ((scroll % tieStep) + tieStep) % tieStep;
    for (let tx = 22 - off; tx <= 134; tx += tieStep) {
      const topX = Math.max(20, Math.min(130, tx + 5));
      const botX = Math.max(18, Math.min(130, tx - 2));
      if (tx < 18 || tx > 134) continue;
      poly([
        [topX - 4, 100],
        [topX + 6, 100],
        [botX + 8, 129],
        [botX - 5, 129]
      ], 2);
      poly([
        [topX - 3, 101],
        [topX + 5, 101],
        [botX + 6, 128],
        [botX - 3, 128]
      ], (x, y) => (y > 123 ? (bm(x, y) < 0.78 ? 2 : 1) : woodDark(x, y)));
    }
    // 奥レール（第三輪側）
    poly([[18, 101], [137, 101], [137, 107], [18, 107]], 2);
    poly([[19, 102], [136, 102], [136, 106], [19, 106]], (x, y) => (y === 103 ? 1 : bm(x, y) < 0.52 ? 2 : 1));
    // 手前レール（主輪側）
    poly([[18, 117], [137, 117], [137, 130], [18, 130]], 2);
    poly([[19, 118], [136, 118], [136, 124], [19, 124]], (x, y) => {
      if (y === 119 || y === 120) return bm(x, y) < 0.12 ? 2 : 1;
      if (y === 121) return 2;
      return bm(x, y) < 0.62 ? 2 : 1;
    });
    poly([[19, 124], [136, 124], [136, 128], [19, 128]], (x, y) => (bm(x, y) < 0.72 ? 2 : 1));
    // 砂利（バラスト）点描
    for (let i = 0; i < 34; i++) {
      const gx = 20 + (((i * 29 - Math.round(scroll)) % 114) + 114) % 114;
      const gy = 131 + Math.floor(hash(i, 7) * 4);
      put(gx, gy, 2);
      put(gx + 1, gy, hash(i, 3) > 0.4 ? 2 : 1);
    }
  }

  function renderFrame(t) {
    buf.fill(0);
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.sin(phase * 2) * 1.2;
    const scroll = (t / N) * 48;
    const angBig = -phase * 2;
    const angSmall = -phase * 3;

    // 走行スピード線（奥に控えめ）
    for (let i = 0; i < 3; i++) {
      const sy = 56 + i * 16;
      const sx = 122 - (((t * 5 + i * 13) % 18));
      const len = 6 + (i % 2) * 4;
      seg(sx, sy, sx + len, sy, 0.7, 2);
    }

    // 線路と枕木
    drawRails(scroll);

    // 落ち影（手前レール上〜枕木に網点影）
    for (let y = 114; y <= 118; y++) {
      for (let x = 24; x <= 128; x++) {
        const dx = (x - 74) / 52;
        if (dx * dx < 1 && bm(x, y) < 0.45 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // 奥の第三輪（ガイド車輪）
    const fx = 108, fy = 91 + bounce * 0.6;
    drawWheel(fx, fy, 11.5, 8.2, 6, angSmall, true);

    // アウトリガーアーム（奥へ伸びる赤い補助フレーム）
    part(() => {
      seg(58, 86 + bounce, fx, fy, 2.2, redFrame);
      seg(90, 94 + bounce, fx, fy, 1.8, redFrame);
    }, 2, 1);

    // 後輪・小（右）
    const rx = 114, ry = 102 + bounce;
    drawWheel(rx, ry, 16, 12.2, 8, angSmall, false);

    // 前輪・大（左）
    const lx = 43, ly = 96 + bounce;
    drawWheel(lx, ly, 22, 17.5, 10, angBig, false);

    // メインの赤い細フレーム
    const seatTopX = 76, seatTopY = 58 + bounce;
    const crankX = 74, crankY = 95 + bounce;
    const headTopX = 48, headTopY = 53 + bounce;
    const headBotX = 46, headBotY = 66 + bounce;

    part(() => {
      // メイントライアングル
      seg(headTopX, headTopY, seatTopX, seatTopY, 2.5, redFrame);
      seg(headBotX, headBotY, crankX, crankY, 2.6, redFrame);
      seg(seatTopX, seatTopY, crankX, crankY, 2.5, redFrame);
      // リアステー
      seg(seatTopX, seatTopY + 3, rx, ry, 2.1, redFrame);
      seg(crankX, crankY, rx, ry, 2.1, redFrame);
      // フロントフォーク
      seg(headTopX, headTopY - 2, headBotX, headBotY, 2.8, (x, y) => (bm(x, y) < 0.25 ? 2 : 1));
      seg(headBotX, headBotY, lx, ly, 2.3, redFrame);
      // 工具ボックス（フレーム中間のレトロ箱）
      poly([
        [84, 77 + bounce],
        [102, 77 + bounce],
        [101, 88 + bounce],
        [83, 88 + bounce]
      ], (x, y) => {
        if (y < 79 + bounce) return 1;
        return bm(x, y) < 0.56 ? 2 : 1;
      });
    }, 2, 2);

    // 工具箱の留め具ディテール
    put(92, 81 + bounce, 1);
    put(93, 81 + bounce, 1);
    put(92, 82 + bounce, 1);
    put(93, 82 + bounce, 1);

    // 前照灯（ハンドル前に付いたレトロな丸ランプ）
    part(() => {
      poly([
        [27, 50 + bounce],
        [38, 49 + bounce],
        [40, 59 + bounce],
        [28, 60 + bounce]
      ], (x, y) => {
        if (y < 52 + bounce) return 1;
        return bm(x, y) < 0.5 ? 2 : 1;
      });
      oval(27, 55 + bounce, 2.2, 4.8, 1);
    }, 2, 2);
    // ランプの淡い光芒線
    if (t % 16 < 10) {
      seg(24, 52 + bounce, 19, 49 + bounce, 0.7, 2);
      seg(24, 56 + bounce, 19, 57 + bounce, 0.7, 2);
    }

    // ハンドルバー & レトロな前グリップ
    part(() => {
      seg(headTopX, headTopY - 2, 51, 38 + bounce, 2.1, (x, y) => (bm(x, y) < 0.2 ? 2 : 1));
      seg(48, 39 + bounce, 61, 41 + bounce, 2.2, (x, y) => (bm(x, y) < 0.22 ? 2 : 1));
      oval(61, 41 + bounce, 3.8, 2.4, leather);
      // ベル
      disk(48, 35 + bounce, 3.2, (x, y) => (y < 34 + bounce ? 1 : 2));
    }, 2, 2);

    // 革サドル & スプリング
    part(() => {
      seg(seatTopX, seatTopY, seatTopX + 2, 49 + bounce, 1.8, (x, y) => (bm(x, y) < 0.35 ? 2 : 1));
      // コイルばね
      for (let i = 0; i < 3; i++) {
        seg(seatTopX - 5, 51 + bounce + i * 2.1, seatTopX + 5, 50 + bounce + i * 2.1, 0.7, 2);
      }
      poly([
        [seatTopX - 11, 44 + bounce],
        [seatTopX + 10, 42 + bounce],
        [seatTopX + 14, 46 + bounce],
        [seatTopX + 6, 49 + bounce],
        [seatTopX - 9, 48 + bounce]
      ], (x, y) => {
        if (y < 45 + bounce) return bm(x, y) < 0.14 ? 2 : 1;
        return leather(x, y);
      });
    }, 2, 2);

    // チェーンガード & クランク・回転ペダル
    part(() => {
      oval(crankX, crankY, 8.5, 8.5, (x, y) => {
        const d = Math.hypot(x - crankX, y - crankY);
        if (d > 5.8) return bm(x, y) < 0.6 ? 2 : 1;
        return ((x + y) & 1) ? 1 : 2;
      });
    }, 2, 2);
    // チェーン上下
    seg(crankX, crankY - 7, rx, ry - 4, 0.8, 2);
    seg(crankX, crankY + 7, rx, ry + 4, 0.8, 2);

    // 回転ペダル（2本逆位相）
    const pAng = -phase * 2;
    for (const dir of [Math.PI, 0]) {
      const a = pAng + dir;
      const px = crankX + Math.cos(a) * 11;
      const py = crankY + Math.sin(a) * 11;
      part(() => {
        seg(crankX, crankY, px, py, 1.4, dir === 0 ? 1 : (x, y) => (bm(x, y) < 0.4 ? 2 : 1));
        poly([
          [px - 4.5, py - 1.8],
          [px + 4.5, py - 1.8],
          [px + 4.5, py + 1.8],
          [px - 4.5, py + 1.8]
        ], dir === 0 ? 1 : 2);
      }, 2, 1);
    }

    // 出力変換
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
return rail_inspection_velocipede_mono;
},
function(){
const espadrille_rope_shoe_mono = (() => {
  // 麻紐ソールの夏色エスパドリーユ　12fps・32コマ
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
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      if (r <= 0.7) put(Math.round(x), Math.round(y), typeof fn === "function" ? fn(Math.round(x), Math.round(y)) : fn);
      else disk(x, y, r, fn);
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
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
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - thick), x1 = Math.min(S - 7, bx1 + thick);
    const y0 = Math.max(6, by0 - thick), y1 = Math.min(S - 7, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const ny = y + dy, nx = x + dx;
            if (ny >= by0 && ny <= by1 && nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // ローカル座標で靴本体を描き、回転して配置
  function rotPt(lx, ly, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [px + lx * c - ly * s, py + lx * s + ly * c];
  }

  // 編んだ麻縄（ジュート）ソール模様
  function jutePattern(x, y, localY) {
    const row = Math.floor(localY / 4.2);
    const ry = localY - row * 4.2;
    const dir = (row & 1) ? 1 : -1;
    const twist = (((x * dir + Math.floor(ry * 1.6)) % 7) + 7) % 7;
    if (ry < 0.75) return 2;
    if (twist === 0 || twist === 1) return 2;
    const shade = localY > 6 ? 0.42 : 0.24;
    return bm(x, y) < shade ? 2 : 1;
  }

  // 帆布の青白ストライプ織地
  function canvasStripe(x, y, lx, ly) {
    // 爽やかな斜めストライプ
    const band = Math.floor((lx * 0.85 + ly * 0.28 + 300) / 8);
    const weave = ((x & 1) === 0 && (y & 1) === 0) ? 0.08 : 0;
    const lowerShade = clamp((ly + 14) / 30, 0, 1) * 0.22;
    if (band % 2 === 0) {
      // 青ストライプ側（中〜やや濃い網点＋斜線）
      const hatch = ((x + y) % 5 === 0) ? 0.15 : 0;
      const d = 0.46 + lowerShade + weave + hatch;
      return bm(x, y) < d ? 2 : 1;
    } else {
      // 白ストライプ側（明るい地＋わずかな織り目）
      const d = 0.04 + lowerShade * 0.65 + weave * 0.7;
      return bm(x, y) < d ? 2 : 1;
    }
  }

  function renderFrame(t) {
    buf.fill(0);
    const p = (t / N) * Math.PI * 2;
    // つま先を軸にかかとが軽快に浮いて弾む動き
    const lift = Math.max(0, Math.sin(p));
    const bounce = Math.sin(p * 2) * 1.5;
    const ang = -lift * 0.16; // かかと側（左）が少し持ち上がる
    const pivotX = 122;
    const pivotY = 104 - lift * 2 + bounce;

    // 地面の落ち影（網点楕円）
    const shY = 117;
    const shRx = 52 - lift * 7;
    const shRy = 9 - lift * 1.6;
    const shCx = 76 + lift * 4;
    for (let y = Math.floor(shY - shRy); y <= Math.ceil(shY + shRy); y++) {
      for (let x = Math.floor(shCx - shRx); x <= Math.ceil(shCx + shRx); x++) {
        const dx = (x - shCx) / shRx, dy = (y - shY) / shRy;
        const r2 = dx * dx + dy * dy;
        if (r2 < 1 && bm(x, y) < (0.58 - lift * 0.16) * (1 - r2 * 0.85)) put(x, y, 2);
      }
    }

    // 軽やかな夏風の飾りライン・足元の跳ね線
    if (lift > 0.28) {
      const a = lift;
      seg(22, 108, 22 - a * 8, 108 + a * 3, 0.8, 2);
      seg(26, 114, 26 - a * 9, 116 + a * 2, 0.8, 2);
      // 上部にきらめく夏の陽射し星
      const sx = 122, sy = 42 - Math.round(lift * 4);
      const sr = Math.round(4 + lift * 5);
      part(() => {
        for (let i = -sr; i <= sr; i++) { put(sx + i, sy, 1); put(sx, sy + i, 1); }
        disk(sx, sy, 1.8, 1);
      }, 2, 1);
    }

    // 靴本体をローカル座標で回転させて描画
    const toWorld = (lx, ly) => rotPt(lx, ly, pivotX, pivotY, ang);
    const invLocal = (wx, wy) => {
      const dx = wx - pivotX, dy = wy - pivotY;
      const c = Math.cos(-ang), s = Math.sin(-ang);
      return [dx * c - dy * s, dx * s + dy * c];
    };

    // 履き口の内側（インソールと奥の壁）
    const innerPts = [
      [-98, -28], [-82, -32], [-56, -29], [-36, -20], [-30, -10], [-65, -4], [-96, -12]
    ].map(q => toWorld(q[0], q[1]));
    part(() => {
      poly(innerPts, (x, y) => {
        const [lx, ly] = invLocal(x, y);
        const shade = clamp((-ly - 8) / 26, 0, 1);
        const hatch = ((x - y + 200) % 4 === 0) ? 0.25 : 0;
        return bm(x, y) < 0.56 + shade * 0.26 + hatch ? 2 : 1;
      });
    }, 2, 2);

    // アッパー（青白ストライプ帆布）
    const upperPts = [
      [-103, -2], [-104, -18], [-98, -32], [-86, -34],
      [-74, -22], [-58, -17], [-42, -19], [-24, -21],
      [-6, -15], [6, -6], [7, -1], [-103, -1]
    ].map(q => toWorld(q[0], q[1]));

    part(() => {
      poly(upperPts, (x, y) => {
        const [lx, ly] = invLocal(x, y);
        // つま先の丸みキャップは白めの補強布
        if (lx > -16) {
          const rib = ((lx + 16) % 4 < 1) ? 0.22 : 0;
          return bm(x, y) < 0.14 + rib + clamp((ly + 14) / 24, 0, 1) * 0.25 ? 2 : 1;
        }
        // かかとの当て布
        if (lx < -88 && ly > -24) {
          const d = 0.58 + (((x - y + 200) % 4 === 0) ? 0.2 : 0);
          return bm(x, y) < d ? 2 : 1;
        }
        return canvasStripe(x, y, lx, ly);
      });
    }, 2, 3);

    // 履き口の白いトリム縁 & ステッチ
    const trimPts = [
      [-98, -32], [-86, -34], [-74, -22], [-58, -17], [-42, -19], [-24, -21]
    ].map(q => toWorld(q[0], q[1]));
    for (let i = 1; i < trimPts.length; i++) {
      seg(trimPts[i - 1][0], trimPts[i - 1][1], trimPts[i][0], trimPts[i][1], 1.6, 1);
      seg(trimPts[i - 1][0], trimPts[i - 1][1] - 1.5, trimPts[i][0], trimPts[i][1] - 1.5, 0.7, 2);
    }

    // 帆布のつま先ステッチ線
    const stitchA = toWorld(-18, -18), stitchB = toWorld(-14, -2);
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      const sx = stitchA[0] + (stitchB[0] - stitchA[0]) * u;
      const sy = stitchA[1] + (stitchB[1] - stitchA[1]) * u;
      disk(sx, sy, 0.9, 2);
    }

    // 麻縄（ジュート）ソール
    const solePts = [
      [-105, -2], [8, -2], [11, 3], [8, 10], [-100, 11], [-106, 6]
    ].map(q => toWorld(q[0], q[1]));

    part(() => {
      poly(solePts, (x, y) => {
        const [, ly] = invLocal(x, y);
        if (ly > 8.6) return 2; // 薄ゴム底の濃い輪郭線
        return jutePattern(x, y, ly + 2);
      });
    }, 2, 2);

    // 帆布と麻底をつなぐハンドステッチ（かがり縫い）
    for (let lx = -99; lx <= 2; lx += 6.5) {
      const p1 = toWorld(lx, -3.5);
      const p2 = toWorld(lx + 1.5, 0.2);
      seg(p1[0], p1[1], p2[0], p2[1], 0.7, 2);
    }

    // つま先側の小さなリボン/ブランドタグ
    const tag1 = toWorld(-68, -14), tag2 = toWorld(-60, -14);
    part(() => {
      seg(tag1[0], tag1[1], tag2[0], tag2[1], 2.0, 1);
    }, 2, 1);

    // 出力変換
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
return espadrille_rope_shoe_mono;
},
function(){
const cold_spray_can_med_mono = (() => {
  // 患部を冷やす冷却スプレー缶　12fps・36コマ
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
  function part(fn, edge = 2, thick = 2) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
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

  function drawSnowflake(cx, cy, r, col) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x1 = cx + Math.cos(a) * r;
      const y1 = cy + Math.sin(a) * r;
      const steps = Math.ceil(r);
      for (let s = 0; s <= steps; s++) {
        put(Math.round(cx + (x1 - cx) * (s / steps)), Math.round(cy + (y1 - cy) * (s / steps)), col);
      }
      if (r >= 5) {
        const mx = cx + Math.cos(a) * (r * 0.62);
        const my = cy + Math.sin(a) * (r * 0.62);
        for (const da of [-0.6, 0.6]) {
          put(Math.round(mx + Math.cos(a + da) * 2.5), Math.round(my + Math.sin(a + da) * 2.5), col);
        }
      }
    }
  }

  // 静的な缶本体（わずかな揺れオフセットだけ動的に加えるため関数化）
  function drawCan(ox, oy, press) {
    const cx = 56 + ox;
    const w = 24;
    const yTop = 58 + oy;
    const yBot = 132 + oy;

    // 底部リムと接地影
    for (let y = yBot + 2; y <= yBot + 8; y++) {
      for (let x = cx - w - 6; x <= cx + w + 8; x++) {
        const dx = (x - (cx + 2)) / (w + 6);
        const dy = (y - (yBot + 5)) / 3.5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.42 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // 缶ボディ
    part(() => {
      for (let y = yTop; y <= yBot; y++) {
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - (cx - w)) / (w * 2); // 0..1
          const shade = u < 0.24 ? 0.04
            : u < 0.42 ? 0.14
            : u < 0.62 ? 0.28
            : u < 0.8 ? 0.52
            : 0.72;
          // 清潔感ある水色バンド（上部と下部）
          const isBand = (y > yTop + 44 && y < yTop + 60) || (y > yTop + 1 && y < yTop + 9);
          const isCrossStripe = y >= yTop + 60 && y < yTop + 64;
          if (isCrossStripe) {
            put(x, y, 1);
          } else if (isBand) {
            const d = clamp(shade + 0.22 + (((x + y) % 6 === 0) ? 0.12 : 0), 0.15, 0.9);
            put(x, y, bm(x, y) < d ? 2 : 1);
          } else {
            // 白ベース＋丸みの右影
            const edgeShade = u > 0.72 ? shade * 0.85 : u < 0.28 ? 0.0 : shade * 0.25;
            const hatch = u > 0.82 && ((x - y + 200) % 4 === 0) ? 0.2 : 0;
            put(x, y, bm(x, y) < edgeShade + hatch ? 2 : 1);
          }
        }
      }
      // 下端カシメ縁
      for (let y = yBot - 3; y <= yBot + 1; y++) {
        for (let x = cx - w - 1; x <= cx + w + 1; x++) {
          const u = (x - (cx - w)) / (w * 2);
          put(x, y, bm(x, y) < (u < 0.35 ? 0.18 : 0.68) ? 2 : 1);
        }
      }
      // 上部肩ドーム（金属の滑らかなカーブ）
      for (let y = yTop - 16; y < yTop; y++) {
        const v = (y - (yTop - 16)) / 16;
        const hw = Math.round(12 + (w - 12) * Math.sqrt(clamp(v, 0, 1)));
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - (cx - hw)) / Math.max(1, hw * 2);
          const gloss = u > 0.15 && u < 0.3 ? 0 : u > 0.68 ? 0.64 : 0.26;
          put(x, y, bm(x, y) < gloss ? 2 : 1);
        }
      }
      // 肩リング縁
      for (let x = cx - w - 1; x <= cx + w + 1; x++) {
        const u = (x - (cx - w)) / (w * 2);
        put(x, yTop, bm(x, yTop) < (u < 0.4 ? 0.2 : 0.72) ? 2 : 1);
        put(x, yTop + 1, 2);
      }
    }, 2, 3);

    // ラベルの医療十字マーク & 雪結晶
    const crossY = yTop + 26;
    part(() => {
      for (let y = crossY - 7; y <= crossY + 7; y++) {
        for (let x = cx - 9; x <= cx - 1; x++) {
          if (Math.abs(x - (cx - 5)) <= 2.3 || Math.abs(y - crossY) <= 2.3) {
            put(x, y, bm(x, y) < 0.78 ? 2 : 1);
          }
        }
      }
    }, 1, 1);
    drawSnowflake(cx + 8, crossY + 1, 6, 2);
    // ラベル内の極細文字風ライン
    seg(cx - 14, yTop + 50, cx + 10, yTop + 50, 0.7, 1);
    seg(cx - 12, yTop + 54, cx + 6, yTop + 54, 0.7, 1);

    // 上部ノズル座と押される青いノズル
    const ny = yTop - 28 + press * 3;
    part(() => {
      // マウントカップ
      for (let y = yTop - 22; y <= yTop - 15; y++) {
        for (let x = cx - 11; x <= cx + 11; x++) {
          const u = (x - (cx - 11)) / 22;
          put(x, y, bm(x, y) < (u < 0.3 ? 0.1 : 0.56) ? 2 : 1);
        }
      }
      // 青いキャップボタン
      for (let y = ny; y <= ny + 12; y++) {
        for (let x = cx - 9; x <= cx + 11; x++) {
          const u = (x - (cx - 9)) / 20;
          if (y === ny && u > 0.15 && u < 0.55) put(x, y, 1);
          else put(x, y, bm(x, y) < (u > 0.65 ? 0.78 : u < 0.2 ? 0.26 : 0.52) ? 2 : 1);
        }
      }
      // 噴射口チップ（右向き）
      for (let y = ny + 3; y <= ny + 8; y++) {
        put(cx + 11, y, 1);
        put(cx + 12, y, 2);
      }
    }, 2, 2);
  }

  function renderFrame(t) {
    buf.fill(0);
    const phase = (t / N) * Math.PI * 2;
    // 2回リズミカルに「しゅっ！」と吹き出すサイクル
    const cyc = (t % 18) / 18; // 0..1
    const spraying = cyc < 0.68;
    const press = cyc < 0.52 ? Math.sin(clamp(cyc / 0.52, 0, 1) * Math.PI) : 0;
    const recoil = -press * 1.6;

    drawCan(recoil, Math.sin(phase) * 0.6, press);

    // 吹き出す冷気ミスト（真っ白な雲＋細かい黒縁と結晶）
    const nozzleX = 69 + recoil;
    const nozzleY = 36 + press * 3;
    const puffs = [
      { d: 0.0, oy: -4, r: 6 },
      { d: 0.14, oy: -9, r: 10 },
      { d: 0.28, oy: -2, r: 12 },
      { d: 0.42, oy: -14, r: 13 },
      { d: 0.56, oy: 4, r: 11 },
      { d: 0.70, oy: -7, r: 10 }
    ];

    // 噴射勢い線
    if (spraying && cyc > 0.05 && cyc < 0.58) {
      seg(nozzleX + 2, nozzleY - 1, nozzleX + 18, nozzleY - 7, 0.7, 2);
      seg(nozzleX + 3, nozzleY + 2, nozzleX + 22, nozzleY + 1, 0.7, 2);
    }

    part(() => {
      for (let i = 0; i < puffs.length; i++) {
        const pf = puffs[i];
        const age = (cyc - pf.d * 0.65);
        if (age < 0 || age > 0.78) continue;
        const u = age / 0.78; // 0..1
        const px = nozzleX + 8 + u * 54 + i * 2;
        const py = nozzleY + pf.oy * (0.4 + u * 1.2) + Math.sin(u * Math.PI * 2 + i) * 3;
        const rad = pf.r * (0.45 + Math.sin(u * Math.PI) * 0.72);
        if (rad < 2.2) continue;
        // 外側が薄れて消える白ミスト
        disk(px, py, rad, (x, y) => {
          const dist = Math.hypot(x - px, y - py) / rad;
          if (u > 0.62 && bm(x, y) < (u - 0.62) * 2.2) return 0;
          if (dist > 0.82 && bm(x, y) < 0.16) return 2;
          return 1;
        });
      }
    }, 2, 1);

    // 舞う結晶と冷気スパークル
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 9) % 36) / 36;
      const fx = 84 + k * 54;
      const fy = 22 + (i % 3) * 14 + Math.sin(k * 6.28 + i) * 6;
      const r = Math.sin(k * Math.PI) * 6.5;
      if (r >= 2.6 && fx < 144 && fy > 12 && fy < 138) {
        drawSnowflake(fx, fy, r, 2);
      }
    }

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
return cold_spray_can_med_mono;
},
function(){
const urban_vertical_planter_mono = (() => {
  // 街灯柱に巻かれた立体花壇タワー　12fps・40コマ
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
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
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
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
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

  // 花の種類 (0=黄=明るい白地, 1=桃=中間網点, 2=赤=濃いめクロスハッチ)
  function drawFlower(cx, cy, r, kind, sway) {
    const fx = cx + sway;
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2 + sway * 0.04;
        const px = fx + Math.cos(a) * (r * 0.68);
        const py = cy + Math.sin(a) * (r * 0.68);
        disk(px, py, r * 0.56, (x, y) => {
          if (kind === 0) return bm(x, y) < 0.08 ? 2 : 1; // 黄（白亮）
          if (kind === 1) return bm(x, y) < 0.34 ? 2 : 1; // 桃（繊細網点）
          const ch = ((x + y) % 4 === 0) || ((x - y + 200) % 5 === 0);
          return (ch || bm(x, y) < 0.62) ? 2 : 1;        // 赤（濃）
        });
      }
    }, 2, 1);
    disk(fx, cy, Math.max(1.5, r * 0.3), kind === 0 ? 2 : 1);
  }

  function drawLeaf(cx, cy, ang, len, wid) {
    const tx = cx + Math.cos(ang) * len;
    const ty = cy + Math.sin(ang) * len;
    const nx = -Math.sin(ang) * wid;
    const ny = Math.cos(ang) * wid;
    part(() => {
      poly([
        [cx, cy],
        [cx + Math.cos(ang) * len * 0.45 + nx, cy + Math.sin(ang) * len * 0.45 + ny],
        [tx, ty],
        [cx + Math.cos(ang) * len * 0.45 - nx, cy + Math.sin(ang) * len * 0.45 - ny]
      ], (x, y) => {
        const hatch = ((x - y + 200) % 4 === 0) ? 0.25 : 0;
        return bm(x, y) < 0.44 + hatch ? 2 : 1;
      });
    }, 2, 1);
    seg(cx, cy, tx, ty, 0.5, 2);
  }

  function drawBowl(cx, cy, rx, h) {
    part(() => {
      poly([
        [cx - rx, cy],
        [cx + rx, cy],
        [cx + rx * 0.72, cy + h],
        [cx - rx * 0.72, cy + h]
      ], (x, y) => {
        const u = (x - (cx - rx)) / (rx * 2);
        const rib = (Math.floor(u * 10) % 2 === 0) ? 0.14 : 0;
        const shade = u > 0.68 ? 0.66 : u > 0.4 ? 0.38 : 0.16;
        return bm(x, y) < shade + rib ? 2 : 1;
      });
      // 上縁リム
      oval(cx, cy, rx + 2, 5.5, (x, y) => {
        const u = (x - (cx - rx)) / (rx * 2);
        return bm(x, y) < (y < cy ? 0.1 : 0.52 + u * 0.22) ? 2 : 1;
      });
    }, 2, 2);
  }

  function renderFrame(t) {
    buf.fill(0);
    const p = (t / N) * Math.PI * 2;
    const sway1 = Math.sin(p) * 2.2;
    const sway2 = Math.sin(p + 0.9) * 2.8;
    const sway3 = Math.sin(p + 1.8) * 3.2;

    // 地面の落ち影
    for (let y = 136; y <= 143; y++) {
      for (let x = 52; x <= 104; x++) {
        const dx = (x - 78) / 26, dy = (y - 139.5) / 3.5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.44 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // 街灯の支柱と鋳鉄ベース
    part(() => {
      for (let y = 16; y <= 136; y++) {
        const w = y > 120 ? 5 + (y - 120) * 0.45 : y < 28 ? 3.5 : 4;
        for (let x = Math.round(78 - w); x <= Math.round(78 + w); x++) {
          const u = (x - (78 - w)) / (w * 2);
          put(x, y, bm(x, y) < (u < 0.28 ? 0.12 : u > 0.65 ? 0.78 : 0.48) ? 2 : 1);
        }
      }
      // ベース台座
      poly([[60, 134], [96, 134], [98, 139], [58, 139]], (x, y) => bm(x, y) < 0.7 ? 2 : 1);
      // 頂部の街灯フィニアル飾り
      oval(78, 22, 8.5, 9.5, (x, y) => {
        const u = (x - 70) / 17;
        return bm(x, y) < (u < 0.35 ? 0.04 : u > 0.7 ? 0.48 : 0.16) ? 2 : 1;
      });
      poly([[67, 17], [89, 17], [78, 10]], (x, y) => bm(x, y) < 0.68 ? 2 : 1);
    }, 2, 2);

    // 三段の丸鉢（下→中→上）
    // 下段
    drawBowl(78, 103, 38, 16);
    drawLeaf(44, 103, 2.7, 15, 5);
    drawLeaf(112, 103, 0.4, 15, 5);
    drawLeaf(56, 107, 2.1, 13, 4.5);
    drawLeaf(98, 107, 1.0, 13, 4.5);
    drawFlower(46, 98, 7.5, 2, sway1 * 0.8);
    drawFlower(62, 95, 8.2, 0, sway1);
    drawFlower(78, 99, 8.5, 1, sway1);
    drawFlower(95, 94, 8.0, 2, sway1 * 0.9);
    drawFlower(110, 99, 7.2, 0, sway1 * 0.85);

    // 中段
    drawBowl(78, 74, 30, 14);
    drawLeaf(50, 74, 2.8, 14, 4.5);
    drawLeaf(106, 74, 0.35, 14, 4.5);
    drawLeaf(66, 78, 2.3, 12, 4);
    drawLeaf(90, 78, 0.9, 12, 4);
    drawFlower(53, 69, 7.2, 1, sway2 * 0.9);
    drawFlower(69, 66, 7.8, 2, sway2);
    drawFlower(86, 68, 7.6, 0, sway2);
    drawFlower(103, 70, 7.0, 1, sway2 * 0.95);

    // 上段
    drawBowl(78, 48, 22, 12);
    drawLeaf(58, 48, 2.9, 12, 4);
    drawLeaf(98, 48, 0.25, 12, 4);
    drawFlower(63, 43, 6.8, 0, sway3);
    drawFlower(78, 41, 7.4, 2, sway3 * 1.1);
    drawFlower(93, 44, 6.6, 1, sway3);

    // そよ風に舞う花びら3枚
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 13) % N) / N;
      const px = 114 + k * 24 + Math.sin(k * Math.PI * 3 + i) * 5;
      const py = 46 + i * 24 + k * 28;
      if (px > 12 && px < 143 && py > 12 && py < 138) {
        part(() => {
          oval(px, py, 3.2, 1.8, i === 0 ? 1 : (x, y) => (bm(x, y) < 0.35 ? 2 : 1));
        }, 2, 1);
      }
    }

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
return urban_vertical_planter_mono;
},
function(){
const irish_uilleann_pipes_mono = (() => {
  // ふいごで吹く緑のイリアンパイプ　12fps・36コマ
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
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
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
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - thick), x1 = Math.min(S - 7, bx1 + thick);
    const y0 = Math.max(6, by0 - thick), y1 = Math.min(S - 7, by1 + thick);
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

  function drawPipe(x0, y0, x1, y1, r, rings) {
    part(() => {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      seg(x0, y0, x1, y1, r, (x, y) => {
        const rel = ((x - x0) * nx + (y - y0) * ny) / r;
        const wood = rel > 0.3 ? 0.72 : rel > -0.25 ? 0.52 : 0.28;
        const grain = ((x * 2 + y) % 7 === 0) ? 0.14 : 0;
        return bm(x, y) < wood + grain ? 2 : 1;
      });
      // 真鍮の装飾リング
      for (const u of rings) {
        const rx = x0 + dx * u, ry = y0 + dy * u;
        seg(rx - nx * (r + 1.1), ry - ny * (r + 1.1), rx + nx * (r + 1.1), ry + ny * (r + 1.1), 1.7, 1);
        seg(rx - nx * (r + 0.6), ry - ny * (r + 0.6), rx + nx * (r + 0.6), ry + ny * (r + 0.6), 0.7, 2);
      }
    }, 2, 2);
  }

  function drawNote(cx, cy, doubleNote) {
    part(() => {
      oval(cx, cy, 3.6, 2.7, 2);
      seg(cx + 2.8, cy, cx + 2.8, cy - 11, 0.9, 2);
      if (doubleNote) {
        oval(cx + 9, cy - 2, 3.4, 2.5, 2);
        seg(cx + 11.8, cy - 2, cx + 11.8, cy - 13, 0.9, 2);
        seg(cx + 2.8, cy - 11, cx + 11.8, cy - 13, 1.5, 2);
      } else {
        seg(cx + 2.8, cy - 11, cx + 8.5, cy - 7.5, 1.2, 2);
      }
    }, 1, 1);
  }

  function renderFrame(t) {
    buf.fill(0);
    const p = (t / N) * Math.PI * 2;
    const swell = Math.sin(p) * 3.5; // 布袋の膨らみ
    const bellowsOpen = (1 - Math.cos(p)) * 0.5; // ふいごの開閉

    // 手押しふいご（左側）
    const bx = 25, by = 92;
    const topY = by - 12 - bellowsOpen * 10;
    const botY = by + 16 + bellowsOpen * 4;
    // 蛇腹
    part(() => {
      poly([
        [bx - 8, topY + 4],
        [bx + 26, by + 2],
        [bx + 26, by + 10],
        [bx - 8, botY - 4]
      ], (x, y) => {
        const pleat = ((x + Math.floor(y * 0.6)) % 6 < 2) ? 0.85 : 0.25;
        return bm(x, y) < pleat ? 2 : 1;
      });
    }, 2, 2);
    // ふいご上下木板
    part(() => {
      poly([[bx - 11, topY], [bx + 28, by - 1], [bx + 28, by + 4], [bx - 11, topY + 6]], (x, y) => bm(x, y) < 0.34 ? 2 : 1);
      poly([[bx - 11, botY - 4], [bx + 28, by + 8], [bx + 28, by + 13], [bx - 11, botY + 2]], (x, y) => bm(x, y) < 0.66 ? 2 : 1);
    }, 2, 2);

    // 接続革チューブ
    part(() => {
      seg(51, 96, 62, 92, 3.0, (x, y) => bm(x, y) < 0.6 ? 2 : 1);
    }, 2, 1);

    // 三本の真鍮装飾ドローン管（右斜め上へ）
    drawPipe(84, 70, 126, 22, 3.2, [0.22, 0.56, 0.88]);
    drawPipe(92, 76, 134, 34, 3.0, [0.28, 0.62, 0.9]);
    drawPipe(97, 84, 138, 49, 2.7, [0.25, 0.58, 0.86]);

    // チャンター管（右斜め下へ・指穴あり）
    drawPipe(82, 102, 118, 136, 3.5, [0.16, 0.82]);
    // 指穴ドット
    for (let i = 0; i < 5; i++) {
      const u = 0.28 + i * 0.1;
      disk(82 + 36 * u, 102 + 34 * u, 1.5, 2);
    }

    // 深い緑の布袋（メインの織物質感）
    part(() => {
      oval(76, 90, 26 + swell * 0.85, 22 + swell * 0.6, (x, y) => {
        const u = (x - 76) / (26 + swell * 0.85);
        const v = (y - 90) / (22 + swell * 0.6);
        const shade = clamp(0.45 + u * 0.28 + v * 0.34, 0.18, 0.88);
        // 織り地（斜線クロス＋微細な布目）
        const weave = ((x + y) % 4 === 0) ? 0.18 : ((x - y + 200) % 5 === 0) ? 0.12 : 0;
        const seam = Math.abs(v - 0.15) < 0.08 && Math.abs(u) < 0.85;
        if (seam) return ((x >> 1) & 1) ? 1 : 2;
        return bm(x, y) < shade + weave ? 2 : 1;
      });
      // 左上のふっくら光ハイライト
      oval(67, 79, 8, 5, (x, y) => (bm(x, y) < 0.12 ? 2 : 1));
    }, 2, 3);

    // 管の付け根の真鍮ストック
    part(() => {
      poly([[78, 66], [103, 81], [98, 89], [73, 73]], (x, y) => (bm(x, y) < 0.28 ? 2 : 1));
    }, 2, 2);

    // 袋に巻く飾りコード（タッセル紐）
    seg(62, 104, 72, 118, 1.2, 2);
    part(() => {
      poly([[68, 118], [76, 118], [78, 128], [66, 128]], (x, y) => ((x % 2 === 0) ? 2 : 1));
    }, 2, 1);

    // 管先から舞い上がる音符
    for (let i = 0; i < 2; i++) {
      const k = ((t + i * 18) % N) / N;
      const nx = 114 + i * 12 + Math.sin(k * Math.PI * 2 + i) * 7;
      const ny = 28 + i * 4 - k * 14;
      if (nx < 138 && ny > 18) drawNote(nx, ny, i === 1);
    }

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
return irish_uilleann_pipes_mono;
},
function(){
const mudskipper_fin_walk_mono = (() => {
  // 胸びれで歩く干潟のトビハゼ　12fps・32コマ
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
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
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
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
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

  function renderFrame(t) {
    buf.fill(0);
    const p = (t / N) * Math.PI * 2;
    const hop = Math.abs(Math.sin(p));
    const lift = hop * 6;
    const finSwing = Math.sin(p) * 8;
    const tailWag = Math.sin(p * 2) * 3.5;
    const dorsalRaise = 4 + Math.max(0, Math.sin(p - 0.5)) * 10;

    // ぬかるむ干潟の泥面
    part(() => {
      oval(78, 118, 60, 14, (x, y) => {
        const dx = (x - 78) / 60, dy = (y - 118) / 14;
        const r2 = dx * dx + dy * dy;
        const ripple = Math.sin((y - 110) * 1.4 + Math.sin(x * 0.14) * 1.8) > 0.6;
        const pebble = hash(x >> 1, y >> 1) > 0.92;
        if (ripple) return 2;
        if (pebble) return 1;
        return bm(x, y) < 0.24 + r2 * 0.34 ? 2 : 1;
      });
    }, 2, 2);

    // 落ち影
    for (let y = 109; y <= 118; y++) {
      for (let x = 28; x <= 122; x++) {
        const dx = (x - 74) / (44 - lift * 0.7), dy = (y - 114) / 4;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.56 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // 奥の胸びれ（やや暗く）
    const by = 92 - lift;
    part(() => {
      poly([
        [52, by + 2],
        [44 - finSwing * 0.6, by + 18],
        [36 - finSwing * 0.6, by + 22],
        [39 - finSwing * 0.6, by + 10]
      ], (x, y) => (bm(x, y) < 0.62 ? 2 : 1));
    }, 2, 1);

    // 大きく立つ背びれ（棘＋網点膜）
    part(() => {
      poly([
        [62, by - 10],
        [66, by - 24 - dorsalRaise],
        [76, by - 27 - dorsalRaise],
        [86, by - 21 - dorsalRaise * 0.8],
        [94, by - 10]
      ], (x, y) => {
        const ray = Math.abs(Math.sin((x - 62) * 0.42)) > 0.9;
        return (ray || bm(x, y) < 0.38) ? 2 : 1;
      });
      // 第二背びれ
      poly([
        [95, by - 5],
        [102, by - 14 - dorsalRaise * 0.3],
        [114, by - 9],
        [118, by - 2]
      ], (x, y) => (bm(x, y) < 0.32 ? 2 : 1));
    }, 2, 2);

    // 尾びれ（少し上下に振れる）
    part(() => {
      poly([
        [118, by + 3],
        [136, by - 8 + tailWag],
        [141, by + 4 + tailWag],
        [135, by + 15 + tailWag],
        [118, by + 10]
      ], (x, y) => {
        const ray = ((y - by) % 4 === 0);
        return (ray || bm(x, y) < 0.42) ? 2 : 1;
      });
    }, 2, 2);

    // 魚本体（灰褐色：背中濃め、お腹白、水色の斑点を白抜き丸ドットで！）
    part(() => {
      // 胴体〜尾柄
      poly([
        [24, by + 4],
        [30, by - 12],
        [52, by - 15],
        [82, by - 10],
        [119, by + 1],
        [119, by + 12],
        [84, by + 16],
        [46, by + 16],
        [26, by + 11]
      ], (x, y) => {
        const v = clamp((y - (by - 15)) / 31, 0, 1);
        const shade = v < 0.32 ? 0.56 : v < 0.65 ? 0.36 : 0.14;
        const hatch = v < 0.5 && ((x + y) % 5 === 0) ? 0.16 : 0;
        return bm(x, y) < shade + hatch ? 2 : 1;
      });
    }, 2, 3);

    // 体の水色斑点（白抜き＋黒縁）
    const spots = [
      [58, by - 4, 2.3], [70, by - 1, 2.5], [82, by + 2, 2.2],
      [94, by + 5, 2.0], [105, by + 6, 1.8], [64, by + 6, 1.8], [46, by + 3, 2.2]
    ];
    for (const [sx, sy, sr] of spots) {
      part(() => disk(sx, sy, sr, 1), 2, 1);
    }

    // 愛嬌のある口とえら蓋ライン
    seg(25, by + 8, 39, by + 9, 1.2, 2);
    seg(51, by - 8, 53, by + 9, 1.0, 2);

    // 頭頂に飛び出た大きな丸目2つ
    for (const [ex, ey, r] of [[42, by - 16, 7.2], [32, by - 15, 6.2]]) {
      part(() => {
        disk(ex, ey, r, (x, y) => (y > ey + 2 ? (bm(x, y) < 0.25 ? 2 : 1) : 1));
      }, 2, 2);
      disk(ex - 1, ey - 1, r * 0.48, 2);
      disk(ex - 2.3, ey - 2.6, 1.4, 1);
    }

    // 手前のたくましい胸びれ（腕のように干潟を押して跳ね歩く）
    const ffx = 58 + finSwing;
    const ffy = by + 18;
    part(() => {
      poly([
        [52, by + 4],
        [63, by + 4],
        [ffx + 12, ffy],
        [ffx + 10, ffy + 6],
        [ffx - 6, ffy + 6],
        [ffx - 9, ffy + 1]
      ], (x, y) => {
        const ray = ((x - ffx) % 4 === 0) && y > by + 10;
        return (ray || bm(x, y) < 0.34) ? 2 : 1;
      });
    }, 2, 2);

    // 着地瞬間の泥の小さな飛沫
    if (hop < 0.25) {
      for (const [dx, dy] of [[-12, -3], [14, -4], [-4, -7], [8, -6]]) {
        disk(58 + dx, 111 + dy, 1.6, 2);
      }
    }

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
return mudskipper_fin_walk_mono;
},
function(){
const obsidian_mirror_pool_mono = (() => {
  // 空を映す黒曜石の鏡面水盤　12fps・48コマ
  const S = 156;
  const N = 48;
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

  // 静的な黒曜石プレートを事前焼き込み
  const base = new Uint8Array(S * S);

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const u = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * u), py - (ay + dy * u));
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      d = Math.min(d, distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]));
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // 角張った漆黒の黒曜石の外形（占有率 約83%：幅130px）
  const topPoly = [
    [78, 30], [116, 36], [140, 58], [134, 86],
    [104, 104], [62, 108], [24, 92], [16, 66], [36, 40]
  ];
  const outerPoly = [
    [78, 30], [116, 36], [140, 58], [142, 76],
    [134, 100], [104, 118], [62, 122], [24, 106],
    [14, 82], [16, 66], [36, 40]
  ];

  // 鏡面水盤の中心と半径
  const px = 78, py = 69, prx = 40, pry = 21;

  for (let y = 6; y < S - 6; y++) {
    for (let x = 6; x < S - 6; x++) {
      const dOut = polyDist(x, y, outerPoly);
      if (dOut < 0) continue;
      const idx = y * S + x;
      if (dOut < 2.8) { base[idx] = 2; continue; }

      const dTop = polyDist(x, y, topPoly);
      if (dTop < 0) {
        // 側面（貝殻状断口の艶やかな漆黒と鋭い白ハイライト）
        const facet = ((x * 2 - y) % 19 === 0) || ((x + y) % 17 === 0);
        const glint = (x > 26 && x < 42 && y > 96 && y < 109) || (x > 112 && x < 126 && y > 92 && y < 104);
        if (glint) base[idx] = 1;
        else if (facet && bm(x, y) < 0.72) base[idx] = 1;
        else base[idx] = bm(x, y) < 0.86 ? 2 : 1;
        continue;
      }

      // 水面の楕円距離
      const ex = (x - px) / prx;
      const ey = (y - py) / pry;
      const er = Math.sqrt(ex * ex + ey * ey);

      if (er > 1.0) {
        // 黒曜石の天面（漆黒の艶面＋鋭いガラス質の白い反射線）
        const rim = er < 1.1;
        if (rim) {
          base[idx] = y < py ? 1 : (bm(x, y) < 0.82 ? 2 : 1);
        } else {
          const gloss = Math.abs((x * 0.65 + y) - 102) < 2.5 || Math.abs((x * 0.5 + y) - 128) < 1.8;
          const hatch = ((x + y) % 6 === 0) || ((x - y + 200) % 7 === 0);
          if (gloss && x < 72 && y < 65) base[idx] = 1;
          else if (dTop < 4.5 && y < 58) base[idx] = 1; // 鋭い上縁ハイライト
          else base[idx] = (hatch || bm(x, y) < 0.78) ? 2 : 1;
        }
      } else {
        // 鏡面水盤（空の雲と微かな星が映る澄んだ明るい水面）
        const cloud1 = Math.hypot((x - 64) / 17, (y - 62) / 5.5);
        const cloud2 = Math.hypot((x - 94) / 14, (y - 72) / 4.5);
        const depth = clamp(ey * 0.25 + 0.14, 0.04, 0.36);
        let d = depth;
        if (cloud1 < 1 || cloud2 < 1) d = 0.03; // 空の白い雲映り
        else if (((x - y + 200) % 8 === 0) && y > 68) d += 0.14;
        // 水際の薄い影
        if (er > 0.9 && y < py) d += 0.42;
        base[idx] = bm(x, y) < d ? 2 : 1;
      }
    }
  }

  // 映り込む小さな星の輝き
  const stars = [[52, 74], [100, 58], [82, 60]];

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    out[yi * S + xi] = v === 2 ? K : W;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // 静かに輝く空の星の反射
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const on = ((t + i * 16) % 48) < 20;
      if (on) {
        put(sx, sy, 1); put(sx - 1, sy, 2); put(sx + 1, sy, 2);
        put(sx, sy - 1, 2); put(sx, sy + 1, 2);
      }
    }

    // 中心から外へ静かに広がる3本の銀色波紋
    for (let w = 0; w < 3; w++) {
      const u = ((t + w * 16) % N) / N; // 0..1
      const rx = 3 + u * (prx - 4);
      const ry = 1.6 + u * (pry - 2.2);
      const steps = Math.max(40, Math.ceil(rx * 5.2));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = Math.round(px + Math.cos(a) * rx);
        const y = Math.round(py + Math.sin(a) * ry);
        // 終盤は点線状にふわりと薄れて消える
        if (u > 0.72 && (i & 1)) continue;
        // 水面内側だけ描画
        const ex = (x - px) / prx, ey = (y - py) / pry;
        if (ex * ex + ey * ey >= 0.96) continue;
        put(x, y, 1);
        put(x, y + 1, 2); // 銀波紋をくっきり浮かせる細い影線
      }
    }

    // 雫が落ちた直後の中央ハイライト
    const drop = t % 16;
    if (drop < 4) {
      put(px, py, 1); put(px - 1, py, 1); put(px + 1, py, 1);
      put(px, py - 1, 1); put(px, py + 1, 2);
    }

    // 上縁を流れる艶やかな光沢スウィープ
    const glintX = 24 + (t / N) * 100;
    for (let dx = -3; dx <= 3; dx++) {
      const gx = Math.round(glintX + dx);
      if (gx > 38 && gx < 114 && Math.abs(dx) < 3) {
        put(gx, 36 + Math.round((gx - 78) * 0.1), 1);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_mirror_pool_mono;
},
function(){
const tin_sparking_raygun_mono = (() => {
  // 火花が散るレトロなブリキ光線銃　12fps・32コマ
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

  // 金属のブリキ塗装（赤い面：濃いめ網点＋艶やかな白反射筋）
  function redTin(x, y, cy, ry) {
    const v = (y - cy) / ry;
    if (v > -0.68 && v < -0.44) return 1; // エナメル艶ハイライト
    if (v < -0.22) return bm(x, y) < 0.28 ? 2 : 1;
    if (v > 0.35) {
      const ch = ((x + y) % 4 === 0) || ((x - y + 200) % 5 === 0);
      return (ch || bm(x, y) < 0.72) ? 2 : 1;
    }
    return bm(x, y) < 0.52 + (((x + y) % 6 === 0) ? 0.14 : 0) ? 2 : 1;
  }
  function silverTin(x, y, cy, ry) {
    const v = (y - cy) / ry;
    if (v < -0.3) return 1;
    if (v > 0.45) return bm(x, y) < 0.58 ? 2 : 1;
    return bm(x, y) < 0.16 + (((x - y + 200) % 7 === 0) ? 0.16 : 0) ? 2 : 1;
  }

  function renderFrame(t) {
    buf.fill(0);
    const phase = (t / N) * Math.PI * 2;
    const kick = Math.sin(phase * 4) * 1.1; // トリガー連続振動
    const oy = kick * 0.4;

    // 地面への薄い落ち影
    for (let y = 123; y <= 130; y++) {
      for (let x = 22; x <= 118; x++) {
        const dx = (x - 68) / 48, dy = (y - 126.5) / 3.5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.32 * (1 - dx * dx)) put(x, y, 2);
      }
    }

    // グリップ（斜めチェッカー模様のレトロ柄）
    part(() => {
      poly([
        [34, 80 + oy],
        [56, 80 + oy],
        [44, 121 + oy],
        [23, 121 + oy],
        [21, 114 + oy]
      ], (x, y) => {
        const c1 = ((x + y) % 6 < 2);
        const c2 = ((x - y + 200) % 6 < 2);
        if (x < 28 && y < 110 + oy) return bm(x, y) < 0.2 ? 2 : 1;
        return (c1 || c2 || bm(x, y) < 0.38) ? 2 : 1;
      });
    }, 2, 3);

    // トリガーガードと引き金（リズミカルに動く）
    const pull = (Math.sin(phase * 4) + 1) * 0.5 * 3.5;
    part(() => {
      seg(55, 80 + oy, 64, 96 + oy, 2.0, (x, y) => silverTin(x, y, 88, 12));
      seg(64, 96 + oy, 50, 98 + oy, 2.0, (x, y) => silverTin(x, y, 94, 8));
      // 引き金
      seg(59 - pull, 80 + oy, 56 - pull, 92 + oy, 2.4, 2);
    }, 2, 1);

    // 銀色の銃身と冷却フィン3枚（右へ伸びるSFデザイン）
    part(() => {
      poly([
        [86, 55 + oy],
        [128, 59 + oy],
        [128, 69 + oy],
        [86, 73 + oy]
      ], (x, y) => silverTin(x, y, 64 + oy, 9));
      // 冷却リングフィン
      for (const fx of [98, 108, 118]) {
        oval(fx, 64 + oy, 3.6, 12.5 - (fx - 98) * 0.14, (x, y) => silverTin(x, y, 64 + oy, 12));
      }
      // 銃口先端の丸アンテナ玉
      seg(126, 64 + oy, 134, 64 + oy, 2.3, (x, y) => silverTin(x, y, 64 + oy, 3));
      disk(133, 64 + oy, 4.8, (x, y) => {
        const l = -((x - 133) * 0.4 + (y - (64 + oy)) * 0.5) / 5 + 0.5;
        return bm(x, y) < (l > 0.65 ? 0.05 : 0.64) ? 2 : 1;
      });
    }, 2, 2);

    // 銃口まわりの小さなレトロ電波リング
    const pulse = (t % 8) / 8;
    if (pulse < 0.7) {
      const rr = 6 + pulse * 4;
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.28;
        put(Math.round(135 + Math.cos(a) * rr), Math.round(64 + oy + Math.sin(a) * rr), 2);
      }
    }

    // 背中のブリキ装飾ヒレ（レトロSFの象徴）
    part(() => {
      poly([
        [24, 48 + oy],
        [44, 34 + oy],
        [56, 36 + oy],
        [48, 48 + oy]
      ], (x, y) => silverTin(x, y, 42 + oy, 9));
    }, 2, 2);

    // 丸みある赤いメインボディ
    part(() => {
      oval(56, 64 + oy, 36, 20, (x, y) => redTin(x, y, 64 + oy, 20));
      // 後ろの丸キャップ（銀）
      oval(22, 64 + oy, 8, 13, (x, y) => silverTin(x, y, 64 + oy, 13));
      // リベット鋲
      for (const [rx, ry] of [[34, 52], [34, 76], [76, 51], [76, 77]]) {
        disk(rx, ry + oy, 1.5, 1);
      }
    }, 2, 3);

    // 側面の透明な火花窓（黒の窓枠＋内側で橙色の火花がぱちぱち弾ける！）
    const wx = 58, wy = 64 + oy;
    part(() => {
      oval(wx, wy, 19, 10.5, (x, y) => {
        const u = (x - wx) / 19, v = (y - wy) / 10.5;
        return bm(x, y) < (v > 0.35 ? 0.85 : u < -0.5 ? 0.65 : 0.78) ? 2 : 1;
      });
    }, 2, 2);
    // 窓枠ガラス反射斜線
    seg(wx - 11, wy - 6, wx - 5, wy + 5, 0.7, 1);
    seg(wx - 7, wy - 6, wx - 1, wy + 5, 0.6, 1);

    // 窓内部の連続火花（白い星形＆飛び散る閃光粒）
    for (let i = 0; i < 6; i++) {
      const k = (t * 3 + i * 7) % 16;
      const sx = wx - 11 + ((i * 7 + t * 5) % 23);
      const sy = wy - 5 + ((i * 5 + t * 3) % 11);
      const dx = (sx - wx) / 16.5, dy = (sy - wy) / 8.5;
      if (dx * dx + dy * dy > 1) continue;
      if (k < 6) {
        // 大きく弾ける火花スター
        const r = k < 3 ? 4 : 3;
        for (let j = -r; j <= r; j++) {
          put(sx + j, sy, 1);
          put(sx, sy + j, 1);
        }
        put(sx - 1, sy - 1, 1); put(sx + 1, sy + 1, 1);
        put(sx + 1, sy - 1, 1); put(sx - 1, sy + 1, 1);
      } else if (k < 12) {
        put(sx, sy, 1); put(sx + 1, sy, 1); put(sx, sy + 1, 1);
      }
    }

    // 銃身の先からぴょこっと出た小さな照準
    part(() => {
      poly([[84, 44 + oy], [90, 44 + oy], [88, 52 + oy], [84, 52 + oy]], 1);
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
return tin_sparking_raygun_mono;
},
function(){
const baseball_pitching_rubber_mono = (() => {
  // 白線の張られた投手板と白球　12fps・32コマ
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // 静的な赤土マウンドと投手板を焼き込み
  const base = new Uint8Array(S * S);

  function putB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    base[yi * S + xi] = v;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const u = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * u), py - (ay + dy * u));
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      d = Math.min(d, distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]));
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // 赤土マウンド（幅128px：占有率約82%）
  const mx = 78, my = 104, mrx = 63, mry = 25;
  for (let y = 76; y <= 132; y++) {
    for (let x = 12; x <= 144; x++) {
      const dx = (x - mx) / mrx, dy = (y - my) / mry;
      const r2 = dx * dx + dy * dy;
      if (r2 > 1.0) continue;
      if (r2 > 0.9) { putB(x, y, 2); continue; }
      const n = hash(x >> 1, y >> 1);
      // 手前斜面は濃めハッチ、中央頂面はやや明るい赤土トーン
      const slope = clamp(dy * 0.45 + 0.36 + r2 * 0.22, 0.22, 0.8);
      const grain = n > 0.88 ? 0.24 : n < 0.1 ? -0.18 : 0;
      const hatch = dy > 0.15 && ((x + y) % 5 === 0) ? 0.16 : 0;
      putB(x, y, bm(x, y) < slope + grain + hatch ? 2 : 1);
    }
  }

  // マウンド側面の小さな芝草アクセント
  const grass = [[23, 100], [31, 92], [126, 94], [133, 102], [44, 118], [116, 118]];
  for (const [gx, gy] of grass) {
    for (let k = -2; k <= 2; k++) {
      const h = 4 + (k === 0 ? 2 : 0);
      for (let s = 0; s < h; s++) putB(gx + k * 2 + (s >> 1) * Math.sign(k), gy - s, 2);
    }
  }

  // マウンドに埋まった白い長方形投手板（手前パース＋厚み）
  const plateTop = [[40, 88], [116, 88], [124, 103], [32, 103]];
  const plateSide = [[32, 103], [124, 103], [124, 111], [32, 111]];
  for (let y = 85; y <= 114; y++) {
    for (let x = 29; x <= 127; x++) {
      const dTop = polyDist(x, y, plateTop);
      const dSide = polyDist(x, y, plateSide);
      if (dTop >= -2.0 && dTop < 0.5) putB(x, y, 2);
      else if (dTop >= 0.5) {
        // 白線ラインを思わせるクリーンな白面＋わずかな土ホコリ
        const scuff = hash(x, y) > 0.96;
        putB(x, y, scuff ? 2 : 1);
      } else if (dSide >= -2.0 && dSide < 0.5) putB(x, y, 2);
      else if (dSide >= 0.5) {
        putB(x, y, bm(x, y) < 0.44 ? 2 : 1);
      }
    }
  }

  // 白い白線ライン（板の両端から伸びる短いセットライン）
  for (let x = 18; x <= 31; x++) {
    putB(x, 96, 1); putB(x, 97, 1); putB(x, 98, 2);
  }
  for (let x = 125; x <= 138; x++) {
    putB(x, 96, 1); putB(x, 97, 1); putB(x, 98, 2);
  }

  // 球面上の座標で野球ボールの赤い縫い目距離を判定
  function seamDist(nx, ny, nz) {
    // 野球ボールの典型的なカーブシーム (cos/sin 球面曲線)
    const u = Math.acos(clamp(ny, -1, 1));
    const v = Math.atan2(nx, nz);
    const curve1 = Math.abs(Math.sin(v) * 0.62 - Math.cos(u) * 0.95);
    const curve2 = Math.abs(Math.sin(v + Math.PI) * 0.62 - Math.cos(u) * 0.95);
    return Math.min(curve1, curve2);
  }

  function putF(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 6 || yi < 6 || xi > S - 7 || yi > S - 7) return;
    out[yi * S + xi] = v === 2 ? K : W;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2) * 2.5;
    const bcx = 78;
    const bcy = 55 + bounce;
    const br = 28;

    // 投手板の上に落ちるボールの影
    for (let y = 90; y <= 101; y++) {
      for (let x = 52; x <= 104; x++) {
        const dx = (x - bcx) / 22, dy = (y - 95.5) / 5;
        if (dx * dx + dy * dy < 1 && bm(x, y) < 0.42 * (1 - dx * dx)) putF(x, y, 2);
      }
    }

    // スピン時のスピードライン（左右に力強い勢い線）
    for (let i = 0; i < 4; i++) {
      const side = i < 2 ? -1 : 1;
      const sy = 40 + (i % 2) * 24 + Math.round(bounce * 0.5);
      const off = ((t * 3 + i * 7) % 10);
      const x0 = bcx + side * (br + 6 + off * 0.6);
      const x1 = x0 + side * 8;
      for (let s = 0; s <= 8; s++) putF(x0 + (x1 - x0) * (s / 8), sy, 2);
    }

    // 手前へ力強くトップスピンする白球
    const spinAng = -p * 2; // 手前へ回る角度
    const cosS = Math.cos(spinAng), sinS = Math.sin(spinAng);
    // わずかな傾きで立体感を強調
    const tilt = 0.28;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);

    for (let y = Math.floor(bcy - br - 3); y <= Math.ceil(bcy + br + 3); y++) {
      for (let x = Math.floor(bcx - br - 3); x <= Math.ceil(bcx + br + 3); x++) {
        const dx = (x - bcx) / br;
        const dy = (y - bcy) / br;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1.2) continue;
        if (r2 > 1.0) {
          if (Math.hypot(x - bcx, y - bcy) <= br + 2.6) putF(x, y, 2);
          continue;
        }
        const dz = Math.sqrt(Math.max(0, 1 - r2));
        // 光源（左上）による白球の美しい陰影
        const light = clamp(-0.48 * dx - 0.58 * dy + 0.66 * dz, 0, 1);
        let shade = (1 - light) * 0.52;
        if (light > 0.85) shade = 0.0; // ツヤの白ハイライト
        else if (r2 > 0.85 && dy > 0.1) shade += 0.24;

        // 回転させた球面座標で赤い縫い目（ステッチ）を描く
        const ry = dy * cosS - dz * sinS;
        const rz = dy * sinS + dz * cosS;
        const nx = dx * cosT - ry * sinT;
        const ny = dx * sinT + ry * cosT;
        const sd = seamDist(nx, ny, rz);

        // 主縫い目と細かいクロスステッチV字
        if (sd < 0.065) {
          putF(x, y, 2);
        } else if (sd < 0.13) {
          const stitch = ((Math.round((nx + ny + rz) * 14) & 1) === 0);
          putF(x, y, stitch ? 2 : (bm(x, y) < shade ? 2 : 1));
        } else {
          // 皮革の微細シボ質感
          const grain = hash(x >> 1, y >> 1) > 0.9 ? 0.12 : 0;
          putF(x, y, bm(x, y) < shade + grain ? 2 : 1);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baseball_pitching_rubber_mono;
},
function(){
const pressed_cork_tile_set_mono = (() => {
  // 粒模様が温かなコルク板二枚　12fps・36コマ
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
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const u = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * u), py - (ay + dy * u));
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      d = Math.min(d, distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]));
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // 温かな天然コルク圧縮粒テクスチャ（face: 0=上面, 1=左側面, 2=右側面）
  function corkPixel(x, y, face, seed) {
    const g1 = hash(Math.floor(x / 3) + seed * 17, Math.floor(y / 3) + seed * 13);
    const g2 = hash(Math.floor((x + 1) / 2) + seed * 7, Math.floor(y / 2) + seed * 19);
    const fine = hash(x + seed, y);
    let baseShade = face === 0 ? 0.24 : face === 1 ? 0.44 : 0.64;
    if (g1 > 0.84) baseShade += 0.36;
    else if (g1 < 0.16) baseShade -= 0.2;
    else if (g2 > 0.86) baseShade += 0.25;
    else if (g2 < 0.14) baseShade -= 0.16;
    if (face === 2 && ((x + y) % 5 === 0)) baseShade += 0.1;
    if (fine > 0.94 && face === 0) return 2;
    return bm(x, y) < clamp(baseShade, 0.04, 0.92) ? 2 : 1;
  }

  function buildTile(target, cy, thick, seed) {
    const cx = 78;
    const hw = 54, hh = 26;
    const T = [cx, cy - hh];
    const R = [cx + hw, cy];
    const F = [cx, cy + hh];
    const L = [cx - hw, cy];
    const LB = [L[0], L[1] + thick];
    const FB = [F[0], F[1] + thick];
    const RB = [R[0], R[1] + thick];

    const topPoly = [T, R, F, L];
    const leftPoly = [L, F, FB, LB];
    const rightPoly = [F, R, RB, FB];
    const outerPoly = [T, R, RB, FB, LB, L];

    const y0 = Math.max(0, Math.floor(cy - hh - 3));
    const y1 = Math.min(S - 1, Math.ceil(cy + hh + thick + 3));
    const x0 = Math.max(0, Math.floor(cx - hw - 3));
    const x1 = Math.min(S - 1, Math.ceil(cx + hw + 3));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dOut = polyDist(x, y, outerPoly);
        if (dOut < 0) continue;
        const idx = y * S + x;
        if (dOut < 2.6) { target[idx] = 2; continue; }

        const dTop = polyDist(x, y, topPoly);
        const dLeft = polyDist(x, y, leftPoly);
        const dRight = polyDist(x, y, rightPoly);

        const dEdgeL = distSeg(x, y, L[0], L[1], F[0], F[1]);
        const dEdgeR = distSeg(x, y, F[0], F[1], R[0], R[1]);
        const dEdgeV = distSeg(x, y, F[0], F[1], FB[0], FB[1]);

        if (dTop > -0.4 && dTop >= dLeft && dTop >= dRight) {
          if (dEdgeL < 2.2 || dEdgeR < 2.2) target[idx] = 1;
          else if (dTop < 1.2) target[idx] = 2;
          else target[idx] = corkPixel(x, y, 0, seed);
        } else if (dLeft >= dRight) {
          if (dEdgeL < 1.2) target[idx] = 2;
          else if (dEdgeV < 2.0) target[idx] = 1;
          else target[idx] = corkPixel(x, y, 1, seed);
        } else {
          if (dEdgeR < 1.2 || dEdgeV < 1.2) target[idx] = 2;
          else target[idx] = corkPixel(x, y, 2, seed);
        }
      }
    }
    return { x0, x1, y0, y1 };
  }

  // 下段・上段をともに初期化時に1回だけ焼き込んで高速化
  const bottomBuf = new Uint8Array(S * S);
  for (let y = 114; y <= 134; y++) {
    for (let x = 22; x <= 136; x++) {
      const dx = (x - 78) / 56, dy = (y - 124) / 10;
      if (dx * dx + dy * dy < 1 && bm(x, y) < 0.36 * (1 - dx * dx)) {
        bottomBuf[y * S + x] = 2;
      }
    }
  }
  buildTile(bottomBuf, 92, 16, 1);

  const topBaseY = 60;
  const topBuf = new Uint8Array(S * S);
  const tb = buildTile(topBuf, topBaseY, 15, 2);

  // Uint32 事前変換済みで高速コピー
  const bottom32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) {
    bottom32[i] = bottomBuf[i] === 2 ? K : bottomBuf[i] === 1 ? W : 0;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(bottom32);

    const p = (t / N) * Math.PI * 2;
    const lift = 14 + Math.sin(p) * 8 + Math.sin(p * 2) * 1.5;
    const dyShift = Math.round(74 - lift) - topBaseY;
    const topCy = topBaseY + dyShift;

    // 上板から下板天面へ落ちる柔らかな影
    const shScale = clamp(1.0 - (lift - 6) / 30, 0.55, 0.95);
    const invRx = 1 / (52 * shScale);
    const invRy = 1 / (24 * shScale);
    for (let y = 66; y <= 116; y++) {
      const row = y * S;
      const dy = Math.abs(y - 92) * invRy;
      if (dy >= 1) continue;
      for (let x = 26; x <= 130; x++) {
        const dx = Math.abs(x - 78) * invRx;
        const d = dx + dy;
        if (d < 1.0 && bottomBuf[row + x] !== 0) {
          if (bm(x, y) < 0.52 * shScale * (1 - d * 0.2)) out[row + x] = K;
        }
      }
    }

    // 弾む動きを伝える反発線（最高点近く）
    if (lift > 17) {
      for (let k = 0; k < 5; k++) {
        const ly = topCy + 8 + k;
        out[ly * S + 19] = K;
        out[ly * S + 137] = K;
      }
    }

    // 事前焼き込み済みの上板を平行移動転送
    for (let y = tb.y0; y <= tb.y1; y++) {
      const dstY = y + dyShift;
      if (dstY < 6 || dstY > S - 7) continue;
      const srcRow = y * S;
      const dstRow = dstY * S;
      for (let x = tb.x0; x <= tb.x1; x++) {
        const v = topBuf[srcRow + x];
        if (v) out[dstRow + x] = v === 2 ? K : W;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pressed_cork_tile_set_mono;
}
]);
