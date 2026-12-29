window.pixelBatch("7191-mono",[
function(){
const red_laterite_cracked_bed_mono = (() => {
  // 赤土のひび割れ乾季タイル 12fps・48コマ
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
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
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

  // 乾燥赤土の多角形亀裂シード
  const SEEDS = [
    [50, 56], [82, 48], [112, 60],
    [36, 76], [68, 72], [100, 76], [126, 79],
    [55, 97], [88, 95]
  ];
  function cellInfo(x, y) {
    let d1 = 999, d2 = 999, idx = 0;
    for (let i = 0; i < SEEDS.length; i++) {
      const dx = x - SEEDS[i][0], dy = (y - SEEDS[i][1]) * 1.48;
      const d = Math.hypot(dx, dy);
      if (d < d1) { d2 = d1; d1 = d; idx = i; }
      else if (d < d2) d2 = d;
    }
    return { gap: d2 - d1, idx };
  }

  const topPts = [[78, 36], [139, 71], [78, 106], [17, 71]];
  const leftSidePts = [[17, 71], [78, 106], [78, 136], [17, 101]];
  const rightSidePts = [[78, 106], [139, 71], [139, 101], [78, 136]];

  // 静止したひび割れ土台ブロックと上面亀裂マスクを事前キャッシュ
  const slabBuf = new Uint32Array(N * N);
  const topMask = new Uint8Array(N * N);
  {
    main.fill(0);
    part(() => {
      poly(leftSidePts, (x, y) => {
        const yRel = y - (71 + (x - 17) * 35 / 61);
        const strata = Math.sin(yRel * 0.42 + Math.sin(x * 0.16) * 0.6);
        const pebble = (((x * 13 + y * 29) & 63) === 0);
        if (pebble && yRel > 4 && yRel < 26) return W;
        if (yRel < 4.5) return bayer(x, y) < 0.2 ? K : W;
        if (yRel > 25) return K;
        if (strata > 0.25) return hatch(x, y, 4, 0, 1, 1) || bayer(x, y) < 0.25 ? K : W;
        return (hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.58) ? K : W;
      });
      poly(rightSidePts, (x, y) => {
        const yRel = y - (106 - (x - 78) * 35 / 61);
        const strata = Math.sin(yRel * 0.42 + Math.cos(x * 0.14) * 0.5);
        if (yRel < 3.5) return bayer(x, y) < 0.6 ? K : W;
        if (yRel > 23.5) return K;
        if (strata > 0.35 && bayer(x, y) > 0.52) return W;
        return (xhatch(x, y, 3) || bayer(x, y) < 0.78) ? K : W;
      });
      line(38, 84, 36, 108, K, 3);
      line(60, 96, 62, 124, K, 3);
      line(101, 93, 99, 118, K, 3);
      line(122, 81, 121, 101, K, 2);
      oval(30, 94, 2.2, 1.5, W);
      oval(49, 108, 2.6, 1.7, W);
      oval(91, 113, 1.9, 1.3, W);
      oval(113, 96, 1.8, 1.2, W);

      poly(topPts, (x, y) => {
        const c = cellInfo(x, y);
        const grit = (((x * 7 + y * 13) ^ (x * 3)) % 19) === 0;
        if (c.gap < 2.8) return K;
        if (c.gap < 5.6) {
          const sx = SEEDS[c.idx][0], sy = SEEDS[c.idx][1];
          if (x < sx + 3 && y < sy + 2) return W;
          return (xhatch(x, y, 4) || bayer(x, y) < 0.65) ? K : W;
        }
        topMask[y * N + x] = grit ? 0 : 1;
        const tone = 0.14 + (x - 35) * 0.0028 + (y - 45) * 0.0038 + ((c.idx % 3) - 1) * 0.09;
        if (grit && tone > 0.1) return K;
        if (tone > 0.42 && hatch(x, y, 6, 1, -1, 1) && bayer(x, y) < 0.5) return K;
        return bayer(x, y) < Math.max(0.03, Math.min(0.55, tone)) ? K : W;
      });
      line(19, 71, 78, 105, W, 3);
      line(78, 105, 137, 71, K, 2);
      oval(48, 60, 1.8, 1.2, K);
      oval(66, 91, 2.0, 1.3, W);
      oval(105, 71, 2.0, 1.4, K);
      oval(94, 88, 1.8, 1.2, W);
    }, K, 3);
    slabBuf.set(main);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const sway = Math.sin(ph) * 5.2;
    const shimmer = (t / P) * 180 - 24;

    // 1. キャッシュ済みブロックをコピー＋移動する陽光スイープのみ加算
    main.set(slabBuf);
    for (let y = 37; y <= 104; y++) {
      const row = y * N;
      for (let x = 18; x <= 138; x++) {
        if (topMask[row + x] && Math.abs((x + y * 0.85) - shimmer) < 8.0) {
          main[row + x] = bayer(x, y) < 0.06 ? K : W;
        }
      }
    }

    // 2. 亀裂の隅からぴょこんと揺れる若緑の新芽！
    const bx = 96, by = 56;
    part(() => {
      // 根元の深い割れ目影
      oval(bx, by + 4, 8.5, 3.6, K);
      // しなやかな茎
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const sx = bx + sway * u * u;
        const sy = by + 3 - i;
        oval(sx, sy, 2.2 - u * 0.5, 2.0, W);
        if (i < 13) px(sx + 2, sy, K);
      }
      const tx = bx + sway;
      const ty = by - 23;
      // 左の若葉（ぱっと明るい白葉＋細葉脈）
      oval(tx - 11.5, ty - 2 + sway * 0.16, 11.5, 6.4, (x, y, u, v) => {
        if (Math.abs(v - u * 0.15) < 0.12 && u > -0.75) return K;
        if (v > 0.45 && bayer(x, y) < 0.45) return K;
        return W;
      });
      // 右の若葉
      oval(tx + 10.5, ty - 5.5 - sway * 0.16, 10.2, 5.6, (x, y, u, v) => {
        if (Math.abs(v + u * 0.18) < 0.12 && u < 0.75) return K;
        if (v > 0.48 && bayer(x, y) < 0.42) return K;
        return W;
      });
      // つやハイライト
      line(tx - 17, ty - 4, tx - 10, ty - 6, W, 2);
      line(tx + 6, ty - 8, tx + 13, ty - 9, W, 2);
    }, K, 3);

    // 3. 乾いた陽光チリと新芽のきらめき
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % P) / P;
      const dx = 42 + i * 32 + Math.sin(k * Math.PI * 2 + i) * 7;
      const dy = 62 - k * 32;
      if (k > 0.15 && k < 0.85) {
        part(() => { oval(dx, dy, 1.9, 1.9, W); }, K, 1);
      }
    }
    const sp = Math.max(0, Math.sin((t - 10) / 14 * Math.PI));
    if (t >= 10 && t <= 24) star(bx + sway - 18, by - 36, Math.round(sp * 7.5));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_laterite_cracked_bed_mono;
},
function(){
const wooden_balancing_acrobats_mono = (() => {
  // 積み上げる曲芸師の木製人形 12fps・48コマ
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
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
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
  function rot(ox, oy, ang, x, y) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [ox + x * ca - y * sa, oy + x * sa + y * ca];
  }

  // toneMode: 0=赤(中濃斜線ハッチ), 1=青(濃密黒・白模様), 2=黄(明るい白地・繊細点描)
  function tunicShade(x, y, s, l, toneMode) {
    if (s > 0.82) return W;
    if (s < 0.16) return K;
    if (toneMode === 0) {
      if (l > 0.78) return W;
      return (hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < (0.68 - l * 0.45)) ? K : W;
    }
    if (toneMode === 1) {
      if (l > 0.85) return W;
      if (Math.abs(s - 0.5) < 0.08 && (x % 6 < 2)) return W;
      return (xhatch(x, y, 3) || bayer(x, y) < (0.86 - l * 0.28)) ? K : W;
    }
    return bayer(x, y) < Math.max(0.0, 0.34 - l * 0.35) ? K : W;
  }

  function drawAcrobat(ox, oy, ang, toneMode, scale, hasPole, armTilt) {
    const T = (x, y) => rot(ox, oy, ang, x * scale, y * scale);
    part(() => {
      // 最上段のバランス棒（両端に光沢のある金球）
      if (hasPole) {
        const p0 = T(-54, -24 + armTilt * 4.5);
        const p1 = T(54, -24 - armTilt * 4.5);
        cap(p0[0], p0[1], p1[0], p1[1], 2.8, 2.8, (x, y, s, l) => l > 0.42 ? W : K);
        for (const pt of [p0, p1]) {
          oval(pt[0], pt[1], 6.4, 6.4, (x, y, u, v) => {
            const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            const lit = 0.25 + 0.75 * Math.max(0, -0.4 * u - 0.5 * v + 0.6 * z);
            if (lit > 0.68) return W;
            if (lit < 0.34) return K;
            return bayer(x, y) < 0.48 ? K : W;
          });
          oval(pt[0] - 2.0, pt[1] - 2.0, 1.5, 1.5, W);
        }
      }

      // 踏ん張る二本の木製脚（下の帽子の両脇から肩へしっかり乗せる）
      const lFoot = T(-12.0, -1.0), lHip = T(-6.8, -11.5);
      const rFoot = T(12.0, -1.0), rHip = T(6.8, -11.5);
      cap(lFoot[0], lFoot[1], lHip[0], lHip[1], 3.8, 4.4, (x, y, s, l) => l < 0.24 ? K : W);
      cap(rFoot[0], rFoot[1], rHip[0], rHip[1], 3.8, 4.4, (x, y, s, l) => l < 0.24 ? K : W);

      // 大きく広げる両腕と白い木手
      const lSh = T(-11.5, -23.0), rSh = T(11.5, -23.0);
      const lHand = hasPole ? T(-31, -24 + armTilt * 3.0) : T(-28.0, -29.0 + armTilt * 4.2);
      const rHand = hasPole ? T(31, -24 - armTilt * 3.0) : T(28.0, -29.0 - armTilt * 4.2);
      cap(lSh[0], lSh[1], lHand[0], lHand[1], 4.0, 3.4, (x, y, s, l) => tunicShade(x, y, 0.5, l, toneMode));
      cap(rSh[0], rSh[1], rHand[0], rHand[1], 4.0, 3.4, (x, y, s, l) => tunicShade(x, y, 0.5, l, toneMode));
      oval(lHand[0], lHand[1], 3.8 * scale, 3.8 * scale, W);
      oval(rHand[0], rHand[1], 3.8 * scale, 3.8 * scale, W);

      // チュニック胴体（スリムに引き締めて顔を際立たせる）
      const bot = T(0, -10.5), top = T(0, -24.5);
      cap(bot[0], bot[1], top[0], top[1], 9.2, 11.4, (x, y, s, l) => tunicShade(x, y, s, l, toneMode));
      const btn = T(0, -17.5);
      oval(btn[0], btn[1], 1.6 * scale, 1.6 * scale, toneMode === 2 ? K : W);

      // とんがり塗装帽子（頭にしっかり乗るすっきり三角帽）
      const hL = T(-8.8, -40.5), hR = T(8.8, -40.5), hT = T(0, -51.5);
      poly([hL, hR, hT], (x, y) => {
        const u = (x - hT[0]) / (8.8 * scale + 0.1);
        return tunicShade(x, y, 0.52, 0.62 - u * 0.35, toneMode);
      });
      line(hL[0], hL[1], hR[0], hR[1], K, 1);

      // すっきり大きく読みやすい白木こけし頭（3人全員の顔がくっきり見える！）
      const hd = T(0, -33.5);
      oval(hd[0], hd[1], 10.6 * scale, 9.2 * scale, (x, y, u, v) => {
        if (u > 0.68 && bayer(x, y) < 0.25) return K;
        return W;
      });
      // つば縁の引き締め
      line(hL[0], hL[1], hR[0], hR[1], K, 1);
      const eL = T(-4.0, -34.2), eR = T(4.0, -34.2);
      oval(eL[0], eL[1], 1.5, 1.8, K);
      oval(eR[0], eR[1], 1.5, 1.8, K);
      const mo = T(0, -29.8);
      line(mo[0] - 2, mo[1], mo[0] + 2, mo[1], K, 1);
    }, K, 2);
    // 次の人形の足がちょうど帽子の先端・頭上に収まるように返す
    return T(0, -47.0);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const tiltBase = Math.sin(ph) * 0.08;
    const tiltMid = Math.sin(ph - 0.35) * 0.11;
    const tiltTop = Math.sin(ph - 0.7) * 0.14;

    // 1. ろくろ挽きの木製台座
    part(() => {
      oval(78, 134, 36.0, 7.6, (x, y, u, v) => {
        if (v < -0.25) return W;
        if (v > 0.35) return K;
        return hatch(x, y, 3, 0, 1, 1) || bayer(x, y) < (0.35 + u * 0.35) ? K : W;
      });
      cap(50, 127, 106, 127, 6.2, 6.2, (x, y, s, l) => {
        if (Math.abs(l - 0.58) < 0.08) return W;
        if (l < 0.32) return K;
        return hatch(x, y, 4, 0, 1, 1) && bayer(x, y) < 0.55 ? K : W;
      });
      line(49, 125, 107, 125, W, 2);
      line(48, 128, 108, 128, K, 1);
    }, K, 3);

    // 2. 三人の曲芸師を積み上げる
    const p1 = drawAcrobat(78, 129, tiltBase, 0, 0.78, false, Math.sin(ph) * 0.7);
    const p2 = drawAcrobat(p1[0], p1[1] + 2.0, tiltMid, 1, 0.70, false, -Math.sin(ph - 0.3) * 0.95);
    const topPos = drawAcrobat(p2[0], p2[1] + 2.0, tiltTop, 2, 0.62, true, Math.sin(ph - 0.65) * 1.05);

    // 3. 揺れの頂点のきらめき星
    const peak = Math.abs(Math.sin(ph));
    if (peak > 0.72) {
      const side = Math.sin(ph) > 0 ? 1 : -1;
      const sx = topPos[0] + side * 34;
      const sy = topPos[1] - 12;
      star(sx, sy, Math.round((peak - 0.72) / 0.28 * 8));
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
return wooden_balancing_acrobats_mono;
},
function(){
const merchant_haggle_scale_mono = (() => {
  // 売買交渉の金貨天秤アイコンUI 12fps・48コマ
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
          const l = Math.max(0, Math.min(1, 0.56 - 0.45 * (ex / w) - 0.4 * (ey / w)));
          px(x, y, fn(x, y, s, l));
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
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

  // 静止したバッジ本体と光沢マスクを事前キャッシュして高速化
  const badgeBuf = new Uint32Array(N * N);
  const enamelMask = new Uint8Array(N * N);
  const bezelMask = new Uint8Array(N * N);
  {
    main.fill(0);
    part(() => {
      oval(78, 78, 60.5, 60.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.87) {
          bezelMask[y * N + x] = 1;
          const lit = 0.52 - 0.45 * u - 0.48 * v;
          if (lit > 0.76) return W;
          if (lit < 0.26) return K;
          return hatch(x, y, 3, 1, -1, 1) && bayer(x, y) < 0.7 ? K : W;
        }
        if (r > 0.83) return K;
        if (r > 0.79) return W;
        if (r > 0.76) return K;
        enamelMask[y * N + x] = 1;
        const ang = Math.atan2(v, u);
        const ray = Math.cos(ang * 12) > 0.65 && r > 0.26 && r < 0.74;
        if (ray) return bayer(x, y) < 0.76 ? K : W;
        const dark = 0.78 + r * 0.16 + v * 0.08;
        return bayer(x, y) < Math.min(0.95, dark) ? K : W;
      });
      for (const [bx, by] of [[78, 22], [78, 134], [22, 78], [134, 78]]) {
        oval(bx, by, 3.0, 3.0, W);
        px(bx + 1, by + 1, K);
      }
    }, K, 3);
    part(() => {
      cap(56, 114, 100, 114, 5.2, 5.2, (x, y, s, l) => l > 0.35 ? W : K);
      cap(66, 107, 90, 107, 3.8, 3.8, (x, y, s, l) => l > 0.38 ? W : K);
      cap(78, 107, 78, 49, 4.4, 3.2, (x, y, s, l) => l > 0.34 ? W : K);
      oval(78, 44, 5.6, 5.6, W);
      line(78, 52, 78, 104, K, 1);
    }, K, 3);
    badgeBuf.set(main);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.23;
    const sheen = (t / P) * 200 - 40;

    main.set(badgeBuf);
    const sDiag = 52 + sheen;
    const bDiag = 78 + sheen * 0.7;
    for (let y = 17; y <= 139; y++) {
      const row = y * N;
      for (let x = 17; x <= 139; x++) {
        const i = row + x;
        if (enamelMask[i] && Math.abs((x + y) - sDiag) < 8.5) {
          main[i] = bayer(x, y) < 0.35 ? K : W;
        } else if (bezelMask[i] && Math.abs((x + y) - bDiag) < 6.0) {
          main[i] = W;
        }
      }
    }

    // 3. 傾く二皿天秤（左＝金貨山、右＝ルビー宝石）
    const arm = 31.5;
    const lx = 78 - Math.cos(tilt) * arm, ly = 56 - Math.sin(tilt) * arm;
    const rx = 78 + Math.cos(tilt) * arm, ry = 56 + Math.sin(tilt) * arm;
    const drop = 33.0;

    // 吊り鎖（鉛直下向き・シャープな白線）
    for (const [ax, ay] of [[lx, ly], [rx, ry]]) {
      line(ax, ay, ax - 11.5, ay + drop, W, 1);
      line(ax, ay, ax + 11.5, ay + drop, W, 1);
    }

    // 横棒
    part(() => {
      cap(lx, ly, rx, ry, 4.2, 4.2, (x, y, s, l) => l > 0.32 ? W : K);
      oval(lx, ly, 4.6, 4.6, W);
      oval(rx, ry, 4.6, 4.6, W);
      oval(78, 56, 6.4, 6.4, (x, y, u, v) => Math.hypot(u, v) < 0.42 ? K : W);
    }, K, 3);

    // 左の皿＋重なる金貨の山
    const lpy = ly + drop;
    part(() => {
      const coins = [
        [lx - 6.0, lpy - 2.6], [lx + 5.6, lpy - 2.6],
        [lx - 5.2, lpy - 6.8], [lx + 4.4, lpy - 6.4],
        [lx, lpy - 11.0]
      ];
      for (const [cx, cy] of coins) {
        oval(cx, cy, 6.0, 3.6, (x, y, u, v) => {
          if (v > 0.35) return K;
          if (Math.hypot(u, v) > 0.72) return K;
          return W;
        });
      }
      oval(lx, lpy + 2.8, 13.8, 4.8, (x, y, u, v) => (v > 0.32 || (v > 0.08 && bayer(x, y) < 0.5)) ? K : W);
    }, K, 3);

    // 右の皿＋鋭くカットされた宝石
    const rpy = ry + drop;
    part(() => {
      const gem = [[rx, rpy - 18.0], [rx + 10.5, rpy - 8.2], [rx + 6.4, rpy + 0.8], [rx - 6.4, rpy + 0.8], [rx - 10.5, rpy - 8.2]];
      poly(gem, (x, y) => {
        const dx = x - rx, dy = y - (rpy - 8.2);
        if (dx < 0 && dy < 0) return W;
        if (dx >= 0 && dy < 0) return hatch(x, y, 3, 1, -1, 1) ? K : W;
        if (dx < 0 && dy >= 0) return bayer(x, y) < 0.62 ? K : W;
        return K;
      });
      line(rx - 10.5, rpy - 8.2, rx + 10.5, rpy - 8.2, K, 1);
      line(rx, rpy - 18.0, rx, rpy + 0.8, K, 1);
      oval(rx, rpy + 2.8, 14.2, 5.2, (x, y, u, v) => (v > 0.32 || (v > 0.08 && bayer(x, y) < 0.5)) ? K : W);
    }, K, 3);

    // 4. きらめく星光
    const blink = (at, x, y) => {
      const k = (t - at + P) % P;
      if (k < 10) star(x, y, [0, 3, 6, 8, 6, 4, 2, 0, 0, 0][k]);
    };
    blink(6, lx - 6, lpy - 16);
    blink(28, rx + 5, rpy - 21);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return merchant_haggle_scale_mono;
},
function(){
const smart_aroma_nebulizer_mono = (() => {
  // 水なし噴霧のガラス芳香器 12fps・48コマ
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

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // 1. すっと高く立ち昇る繊細な香りミスト（白い雲粒と柔らかな点描影）
    part(() => {
      for (let i = 0; i < 16; i++) {
        const u = ((t / P) + i / 16) % 1;
        const y = 58 - u * 41;
        const drift = Math.sin(u * 5.6 - ph + i * 0.45) * (3 + u * 11.5);
        const x = 78 + drift;
        const rad = u < 0.25 ? 3.5 + u * 5.5 : (u < 0.78 ? 5.0 - (u - 0.25) * 3.0 : 2.8 * (1 - (u - 0.78) / 0.22));
        if (rad > 1.0) {
          oval(x, y, rad, rad * 0.88, (px0, py0, ux, vy) => {
            if (vy > 0.45 && ux > 0.1 && bayer(px0, py0) < 0.35) return K;
            return W;
          });
        }
      }
    }, K, 1);

    // 周囲に漂う小さな香り粒
    for (let i = 0; i < 6; i++) {
      const u = ((t / P) * 2 + i / 6) % 1;
      const mx = 78 + Math.sin(u * 6.28 + i * 1.6) * (8 + u * 16);
      const my = 52 - u * 35;
      if (my > 14 && my < 54) {
        part(() => { oval(mx, my, 1.5, 1.5, W); }, K, 1);
      }
    }

    // 2. 直立する丸いガラス瓶＋噴霧ノズル
    part(() => {
      // 上端のガラス噴霧口と首
      rect(71, 57, 15, 11, (x, y) => {
        if (x === 73 || x === 74) return W;
        if (x >= 82) return K;
        return bayer(x, y) < 0.18 ? K : W;
      });
      rect(69, 54, 19, 5, (x, y) => {
        if (y === 55 && x < 81) return W;
        return x > 82 ? K : (bayer(x, y) < 0.22 ? K : W);
      });

      // 丸いガラスフラスコ（上はすっきり白、底のアロマオイルは濃いディザ＋白波面）
      oval(78, 88, 28.0, 24.5, (x, y, u, v) => {
        const d2 = u * u + v * v;
        if (d2 > 0.87) return (u < -0.25 && v < -0.25) ? W : K;
        const oilLvl = 0.34 + Math.sin(u * 4.5 + ph * 2) * 0.05;
        if (v > oilLvl && d2 < 0.84) {
          if (v < oilLvl + 0.12) return W;
          if (v < oilLvl + 0.2) return K;
          const depth = (v - oilLvl);
          if (u < -0.22 && v > 0.52 && bayer(x, y) > 0.45) return W;
          return (hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < (0.72 + depth * 0.35 + u * 0.25)) ? K : W;
        }
        // 内部の霧うずまき表現（繊細な点描曲線）
        const swirl = Math.abs(Math.sin(v * 5.2 + u * 3.8 - ph * 2)) < 0.22 && d2 < 0.54;
        if (swirl && bayer(x, y) < 0.32) return K;
        if (u > 0.62 && bayer(x, y) < 0.42) return K;
        return bayer(x, y) < 0.05 ? K : W;
      });

      // 内蔵の繊細なガラス噴霧細管
      for (let y = 66; y <= 106; y++) {
        const sx = 78 + Math.sin((y - 66) * 0.15) * 3.2;
        oval(sx, y, 1.5, 1.0, y < 89 ? K : W);
      }

      // ガラス両脇の美しい曲面ハイライト
      line(60, 76, 57, 84, W, 4);
      line(57, 84, 59, 90, W, 3);
      oval(63, 98, 2.5, 2.5, W);
      line(96, 80, 98, 86, K, 2);
    }, K, 3);

    // 3. 木製台座（真鍮ネックリング＋木目縦線＋呼吸するタッチボタン）
    part(() => {
      // 真鍮ネックリング
      oval(78, 109, 29.8, 6.2, (x, y, u, v) => {
        if (v < -0.2) return W;
        if (u > 0.35) return K;
        return bayer(x, y) < (0.35 + u * 0.35) ? K : W;
      });
      // 円筒の木製台座本体
      rect(43, 113, 71, 20, (x, y) => {
        const u = (x - 78) / 35.5;
        const grain = Math.sin(x * 0.45 + Math.sin(y * 0.24) * 0.6);
        if (grain > 0.85 && u < 0.4) return K;
        if (u > 0.38) return (xhatch(x, y, 4) || bayer(x, y) < (0.58 + u * 0.4)) ? K : W;
        if (u > 0.05) return (hatch(x, y, 4, 0, 1, 1) && bayer(x, y) < 0.65) || bayer(x, y) < 0.28 ? K : W;
        return bayer(x, y) < 0.08 ? K : W;
      });
      // 丸みのある底面
      oval(78, 133, 35.0, 7.6, (x, y, u, v) => {
        if (v < -0.15) return bayer(x, y) < (0.28 + u * 0.45) ? K : W;
        return K;
      });
      // 前面の丸タッチ電源ボタン（呼吸するLEDリング）
      oval(78, 124, 6.2, 5.2, K);
      oval(78, 124, glow > 0.45 ? 4.2 : 3.2, glow > 0.45 ? 3.5 : 2.6, W);
      if (glow <= 0.45) oval(78, 124, 1.5, 1.3, K);

      // 木台左側の艶ハイライト筋
      line(54, 115, 54, 125, W, 3);
    }, K, 3);

    // 4. ミスト上端のきらめき星
    const sp = Math.max(0, Math.sin((t - 12) / 14 * Math.PI));
    if (t >= 12 && t <= 26) star(99, 28, Math.round(sp * 7.0));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_aroma_nebulizer_mono;
},
function(){
const agility_ladder_floor_mono = (() => {
  // ステップを刻む黄色いラダー 12fps・48コマ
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
          px(x, y, fn(x, y, s, ex / w, ey / w));
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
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

  // 左下から右上へ透視感をもって敷かれた4マス分のラダー
  const A0 = [20, 99], A1 = [108, 30];
  const B0 = [48, 126], B1 = [136, 55];
  function pt(u, v) {
    const lx = A0[0] + (A1[0] - A0[0]) * u;
    const ly = A0[1] + (A1[1] - A0[1]) * u;
    const rx = B0[0] + (B1[0] - B0[0]) * u;
    const ry = B0[1] + (B1[1] - B0[1]) * u;
    return [lx + (rx - lx) * v, ly + (ry - ly) * v];
  }

  function footprint(cx, cy, side, isActive, scale) {
    const off = side * 2.0;
    part(() => {
      // かかと部
      oval(cx - 3.8 * scale, cy + 3.2 * scale + off * 0.5, 4.6 * scale, 3.3 * scale, (x, y) => {
        if (!isActive) return bayer(x, y) < 0.35 ? K : W;
        return W;
      });
      // つま先部（スニーカー底の横溝トレッド入り）
      oval(cx + 4.2 * scale, cy - 3.4 * scale - off * 0.5, 6.2 * scale, 4.2 * scale, (x, y) => {
        if (!isActive) return bayer(x, y) < 0.35 ? K : W;
        if (Math.abs((x + y) % 5) === 0 && scale > 0.9) return bayer(x, y) < 0.25 ? K : W;
        return W;
      });
    }, K, isActive ? 2 : 1);
  }

  const art = (t) => {
    // 1. 黄色い4マス分のトレーニング梯子（接地影をしっかり黒く落として浮かせる）
    for (let i = 0; i <= 4; i++) {
      const u = i / 4;
      const p0 = pt(u, 0), p1 = pt(u, 1);
      cap(p0[0] + 1, p0[1] + 5, p1[0] + 1, p1[1] + 5, 4.2, 4.2, () => K);
    }
    cap(A0[0] + 1, A0[1] + 5, A1[0] + 1, A1[1] + 5, 3.8, 3.8, () => K);
    cap(B0[0] + 1, B0[1] + 5, B1[0] + 1, B1[1] + 5, 3.8, 3.8, () => K);

    part(() => {
      // 2本のサイドベルト（上縁白ハイライト＋斜め織目ディザ）
      cap(A0[0], A0[1], A1[0], A1[1], 4.0, 3.4, (x, y, s, ux, uy) => {
        if (uy < -0.35) return W;
        return hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.48 ? K : W;
      });
      cap(B0[0], B0[1], B1[0], B1[1], 4.0, 3.4, (x, y, s, ux, uy) => {
        if (uy < -0.35) return W;
        return hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.54 ? K : W;
      });

      // 5本の平らな横桟（黄色らしさを軽快な明るい白面＋繊細な下縁点描で表現）
      for (let i = 0; i <= 4; i++) {
        const u = i / 4;
        const p0 = pt(u, 0), p1 = pt(u, 1);
        const w = 4.6 - u * 0.7;
        cap(p0[0], p0[1], p1[0], p1[1], w, w, (x, y, s, ux, uy) => {
          if (uy > 0.42) return bayer(x, y) < 0.48 ? K : W;
          if (uy < -0.3) return W;
          return bayer(x, y) < 0.08 ? K : W;
        });
        // 桟とベルトの接続金具
        oval(p0[0], p0[1], 3.0, 3.0, W);
        oval(p0[0], p0[1], 1.2, 1.2, K);
        oval(p1[0], p1[1], 3.0, 3.0, W);
        oval(p1[0], p1[1], 1.2, 1.2, K);
      }
    }, K, 3);

    // 2. マスの中を白い足跡の光がテンポよく交互に跳び進む
    const stepLen = 6;
    const stepIdx = Math.floor(t / stepLen);
    const local = (t % stepLen) / stepLen;
    const SEQ = [0, 1, 2, 3, 3, 2, 1, 0];
    const SIDE = [-1, 1, -1, 1, -1, 1, -1, 1];
    const cellNow = SEQ[stepIdx % 8];
    const sideNow = SIDE[stepIdx % 8];
    const prevIdx = (stepIdx + 7) % 8;
    const cellPrev = SEQ[prevIdx];
    const sidePrev = SIDE[prevIdx];

    // 残像足跡（ひとつ前のマスで淡い点描）
    if (local < 0.78) {
      const pp = pt((cellPrev + 0.5) / 4, 0.5 + sidePrev * 0.18);
      footprint(pp[0], pp[1], sidePrev, false, 0.82 * (1 - local * 0.25));
    }

    // 現在のアクティブ足跡＋波紋
    const cp = pt((cellNow + 0.5) / 4, 0.5 + sideNow * 0.18);
    const hop = Math.sin(local * Math.PI) * 8.0;
    const ringR = 8.0 + local * 12.0;
    part(() => {
      arc(cp[0], cp[1] + 1, ringR, ringR * 0.55, 0, Math.PI * 2, W, 2);
    }, K, 1);
    footprint(cp[0], cp[1] - hop, sideNow, true, 1.08 + (local < 0.25 ? 0.18 : 0));

    // スピード弾けペン線
    if (local < 0.58) {
      line(cp[0] - 11, cp[1] - 9, cp[0] - 15, cp[1] - 12, K, 2);
      line(cp[0] + 11, cp[1] - 7, cp[0] + 15, cp[1] - 10, K, 2);
    }
    // 次のマスへの小さな誘導点
    const nextCell = (cellNow + 1) % 4;
    const np = pt((nextCell + 0.5) / 4, 0.5 - sideNow * 0.18);
    if (local > 0.62) {
      part(() => { oval(np[0], np[1], 2.4, 2.4, W); }, K, 1);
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
return agility_ladder_floor_mono;
},
function(){
const vinyl_listening_console_mono = (() => {
  // 脚付きレトロな音楽キャビネット 12fps・48コマ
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
        if (ex * ex + ey * ey <= w * w) {
          const l = Math.max(0, Math.min(1, 0.56 - 0.45 * (ex / w) - 0.3 * (ey / w)));
          px(x, y, fn(x, y, s, l));
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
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

  function drawNote(x, y) {
    part(() => {
      oval(x, y, 5.2, 4.2, K);
      oval(x - 1.5, y - 1.0, 1.5, 1.1, W);
      rect(x + 2, y - 14, 3, 14, K);
      rect(x + 2, y - 14, 9, 4, K);
      rect(x + 8, y - 10, 3, 4, K);
    }, W, 2);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const beat = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
    const lamp = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. 細身の斜め木脚（奥脚は濃く、手前脚は明るい木肌＋真鍮キャップ）
    part(() => {
      cap(41, 106, 32, 130, 3.8, 2.5, (x, y) => xhatch(x, y, 3) ? K : W);
      cap(115, 106, 124, 130, 3.8, 2.5, (x, y) => xhatch(x, y, 3) ? K : W);
      cap(32, 106, 21, 135, 4.8, 3.0, (x, y, s, l) => s > 0.78 ? (l > 0.5 ? W : K) : (l < 0.35 ? K : W));
      cap(124, 106, 135, 135, 4.8, 3.0, (x, y, s, l) => s > 0.78 ? (l > 0.5 ? W : K) : (l < 0.35 ? K : W));
    }, K, 3);

    // 2. 天板の上のレコードプレーヤー（回転黒盤・アーム・レコードジャケット）
    part(() => {
      poly([[25, 46], [131, 46], [136, 60], [20, 60]], (x, y) => {
        const grain = Math.sin(y * 0.75 + Math.sin(x * 0.08) * 0.8);
        if (grain > 0.82) return K;
        return bayer(x, y) < 0.14 ? K : W;
      });
      // レコード盤（黒地に回転する白い艶クサビ＋白ラベル）
      oval(64, 49, 24.5, 6.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.28) return W;
        if (r < 0.32) return K;
        const spin = Math.abs(Math.sin(Math.atan2(v, u) * 2 + ph * 2));
        if (spin > 0.86 && r > 0.4) return W;
        return K;
      });
      oval(64, 49, 2.0, 0.8, K);
      // トーンアーム
      cap(92, 43, 72, 48, 2.0, 1.5, () => W);
      rect(89, 41, 7, 5, (x, y) => y === 41 ? W : K);
      // 立て掛けレコードジャケット（幾何学斜めストライプ表紙）
      poly([[106, 30], [124, 30], [126, 48], [104, 48]], (x, y) => {
        const diag = x + y;
        if (x < 110) return K;
        if (diag % 12 < 4) return hatch(x, y, 3, 1, 1, 1) ? K : W;
        return W;
      });
      oval(116, 39, 3.8, 3.8, K);
      oval(116, 39, 1.6, 1.6, W);
    }, K, 3);

    // 3. レトロなキャビネット本体（木目ハッチ・布スピーカー・ダイヤル・レコード棚）
    part(() => {
      rect(18, 58, 120, 50, (x, y) => {
        const grain = Math.sin(y * 0.42 + Math.sin(x * 0.08) * 0.6);
        const rim = (y < 60);
        if (rim) return W;
        if (y > 104) return K;
        if (grain > 0.85) return K;
        return bayer(x, y) < 0.22 ? K : W;
      });
      // 左側：布張りスピーカー格子（明るい織り布＋鼓動するコーン影）
      rect(24, 65, 53, 37, (x, y) => {
        const u = (x - 50.5) / 26.5, v = (y - 83.5) / 18.5;
        const r = Math.hypot(u, v);
        const weave = ((x + y) % 4 < 2 && (x - y + 200) % 4 < 2);
        const conePulse = beat > 0.4 ? 0.14 : 0.0;
        const border = (x <= 26 || x >= 74 || y <= 67 || y >= 99);
        if (border) return K;
        if (r < 0.56 + conePulse * 0.2) return (weave && bayer(x, y) < 0.36) ? K : W;
        return (weave && bayer(x, y) < 0.62) ? K : W;
      });
      // スピーカー下中央の小さな真鍮エンブレム飾り
      rect(45, 94, 12, 3, K);
      line(46, 95, 55, 95, W, 1);

      // 右上：操作ダイヤルパネル（暗い窓＋光る金属ノブ＋チューナー目盛り）
      rect(83, 65, 49, 12, K);
      for (const kx of [92, 106]) {
        oval(kx, 71, 4.2, 4.2, W);
        line(kx, 68, kx + 2, 71, K, 1);
      }
      // チューナーバー（文字なし）
      rect(114, 70, 13, 2, W);
      rect(119, 68, 2, 6, W);
      oval(129, 68, lamp > 0.45 ? 2.1 : 1.5, lamp > 0.45 ? 2.1 : 1.5, W);

      // 右下：レコード収納棚（交互の背表紙パターン）
      rect(83, 81, 49, 21, K);
      const spines = [
        [85, 0], [90, 1], [95, 2], [100, 0],
        [106, 1], [111, 2], [116, 0], [122, 1], [127, 2]
      ];
      for (const [sx, st] of spines) {
        rect(sx, 83, 4, 18, (x, y) => {
          if (y === 83) return W;
          if (st === 0) return W;
          if (st === 1) return (hatch(x, y, 3, 1, 1, 1) ? K : W);
          return bayer(x, y) < 0.5 ? K : W;
        });
      }
      // 天板エッジにきらっと走る白ハイライト
      line(21, 59, 135, 59, W, 2);
    }, K, 3);

    // 4. スピーカーからふわりと広がる振動波と音符
    for (let i = 0; i < 2; i++) {
      const k = ((t / P) * 2 + i * 0.5) % 1;
      const rx = 7 + k * 21;
      const ry = 6 + k * 17;
      if (k < 0.88) {
        part(() => {
          arc(45 - k * 8, 82 - k * 4, rx, ry, 2.38, 3.88, W, 3);
        }, K, 1);
      }
    }
    for (let i = 0; i < 2; i++) {
      const k = ((t / P) + i * 0.5) % 1;
      if (k < 0.85) {
        const nx = 32 + i * 19 + Math.sin(k * Math.PI * 3) * 6 - k * 7;
        const ny = 56 - k * 34;
        drawNote(nx, ny);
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
return vinyl_listening_console_mono;
},
function(){
const glazed_azulejo_tile_mono = (() => {
  // 青白幾何学の彩釉陶器タイル 12fps・48コマ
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
  function oval(cx, cy, rx, ry, fn) {
    const rxi = Math.ceil(rx + 1), ryi = Math.ceil(ry + 1);
    for (let y = Math.floor(cy - ryi); y <= Math.ceil(cy + ryi); y++) {
      for (let x = Math.floor(cx - rxi); x <= Math.ceil(cx + rxi); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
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

  const x0T = 19, y0T = 18, szT = 112;
  const tileBuf = new Uint32Array(N * N);
  const faceMask = new Uint8Array(N * N);
  {
    main.fill(0);
    const cx = x0T + szT / 2, cy = y0T + szT / 2;
    part(() => {
      for (let y = y0T + 5; y <= y0T + szT + 8; y++) {
        for (let x = x0T + 5; x <= x0T + szT + 8; x++) {
          const inRight = x > x0T + szT - 1 && y >= y0T + 6;
          const inBottom = y > y0T + szT - 1 && x >= x0T + 6;
          if (!inRight && !inBottom) continue;
          const grit = ((x * 11 + y * 19) % 17 === 0);
          if (inBottom && !inRight) px(x, y, grit ? W : (xhatch(x, y, 3) || bayer(x, y) < 0.72 ? K : W));
          else px(x, y, grit ? K : (hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.48 ? K : W));
        }
      }
      for (let y = y0T; y < y0T + szT; y++) {
        for (let x = x0T; x < x0T + szT; x++) {
          const lx = x - x0T, ly = y - y0T;
          if ((lx < 2 || lx >= szT - 2) && (ly < 2 || ly >= szT - 2)) continue;
          const u = (x - cx) / (szT / 2);
          const v = (y - cy) / (szT / 2);
          const au = Math.abs(u), av = Math.abs(v);
          const r = Math.hypot(u, v);
          const ang = Math.atan2(v, u);
          if (au < 0.94 && av < 0.94) faceMask[y * N + x] = 1;

          const outerBand = au > 0.89 || av > 0.89;
          const innerRule = (Math.abs(au - 0.83) < 0.018 || Math.abs(av - 0.83) < 0.018) && (au <= 0.84 && av <= 0.84);
          const dotFrame = (Math.abs(au - 0.78) < 0.036 || Math.abs(av - 0.78) < 0.036) && (au <= 0.8 && av <= 0.8) && (((lx + ly) % 7) < 3);
          const cornerArc = Math.hypot(au - 1.0, av - 1.0);
          const cornerBand = cornerArc > 0.25 && cornerArc < 0.36;
          const cornerEdge = cornerArc > 0.23 && cornerArc < 0.25;
          const cornerDot = cornerArc < 0.16;

          const petal8 = 0.56 + 0.21 * Math.cos(ang * 8);
          const starOuter = r < petal8 && r > 0.34;
          const starRim = starOuter && (petal8 - r < 0.048);
          const starCore = r < 0.22 + 0.09 * Math.cos(ang * 4 + Math.PI / 4);
          const innerRing = Math.abs(r - 0.31) < 0.042;
          const crossPetal = Math.min(au, av) < 0.145 * (1 - Math.max(au, av) * 0.42) && r > 0.34 && r < 0.78;
          const diagLeaf = Math.abs(au - av) < 0.095 * (1 - r * 0.38) && r > 0.34 && r < 0.79;

          let col = W;
          if (outerBand || cornerEdge || cornerDot) {
            col = (outerBand && (au > 0.955 || av > 0.955)) ? K : (hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < 0.74 ? K : W);
          } else if (cornerBand || innerRule || innerRing) {
            col = K;
          } else if (starCore) {
            if (r < 0.085) col = W;
            else if (r < 0.14) col = K;
            else col = hatch(x, y, 3, 1, 1, 1) ? K : W;
          } else if (dotFrame) {
            col = K;
          } else if (crossPetal || diagLeaf) {
            const vein = Math.min(au, av) < 0.025 || Math.abs(au - av) < 0.02;
            col = vein ? W : (xhatch(x, y, 4) || bayer(x, y) < 0.56 ? K : W);
          } else if (starOuter) {
            if (starRim) col = K;
            else if (Math.abs(Math.sin(ang * 8)) < 0.18 && r > 0.39) col = W;
            else col = (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < (0.45 + (r - 0.34) * 0.9)) ? K : W;
          } else {
            const edgeShade = Math.max(0, (u + v) * 0.08);
            col = bayer(x, y) < edgeShade ? K : W;
          }
          px(x, y, col);
        }
      }
      for (let i = x0T + 3; i < x0T + szT - 4; i++) { px(i, y0T + 1, W); px(i, y0T + 2, W); }
      for (let j = y0T + 3; j < y0T + szT - 4; j++) { px(x0T + 1, j, W); px(x0T + 2, j, W); }
    }, K, 3);
    tileBuf.set(main);
  }

  const art = (t) => {
    // 48コマすべてで釉薬ハイライト帯がタイル上を滑って全フレーム変化させる
    const glide = (t / (P - 1)) * 212 + 6;
    const glide2 = (glide - 28 + 224) % 224;

    main.set(tileBuf);
    for (let y = y0T; y < y0T + szT; y++) {
      const ly = y - y0T;
      const row = y * N;
      for (let x = x0T; x < x0T + szT; x++) {
        const i = row + x;
        if (!faceMask[i]) continue;
        const diag = (x - x0T) + ly;
        if (Math.abs(diag - glide) < 9.5 || Math.abs(diag - glide2) < 3.6) {
          main[i] = W;
        }
      }
    }

    // 釉薬上できらめく星光
    const blink = (at, x, y) => {
      const k = (t - at + P) % P;
      if (k < 10) star(x, y, [0, 3, 6, 8, 6, 4, 2, 0, 0, 0][k]);
    };
    blink(8, 48, 42);
    blink(30, 104, 98);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glazed_azulejo_tile_mono;
},
function(){
const riverside_boatbuilder_shed_mono = (() => {
  // 木舟が覗く川辺の造船小屋 12fps・48コマ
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
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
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

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const vaneCos = Math.cos(ph);

    // 1. 川辺の石積み基礎・桟橋スロープ・足元だけの川波ライン
    part(() => {
      rect(27, 117, 102, 16, (x, y) => {
        const row = Math.floor((y - 117) / 8);
        const mortar = ((y - 117) % 8 === 0) || ((x + row * 8) % 16 === 0);
        if (mortar) return K;
        return bayer(x, y) < (0.28 + (y - 117) * 0.025) ? K : W;
      });
      // 手前スロープ桟橋（白ベースの横板線）
      poly([[50, 124], [106, 124], [113, 138], [43, 138]], (x, y) => {
        if ((y - 124) % 4 === 0) return K;
        return bayer(x, y) < 0.14 ? K : W;
      });
      // 左右足元のささやかな川波
      for (let x = 30; x <= 126; x++) {
        if (x > 42 && x < 114) continue;
        const wave = Math.sin(x * 0.3 + ph * 2) > 0.25;
        px(x, 134, wave ? W : K);
        px(x, 135, wave ? K : W);
        px(x, 137, K);
      }
    }, K, 3);

    // 2. 板張りの作業小屋本体・両開き戸・暗い内部
    part(() => {
      // 縦板壁面
      poly([[34, 67], [122, 67], [122, 119], [34, 119]], (x, y) => {
        const seam = ((x - 34) % 9 === 0);
        const eaveShadow = y < 74;
        if (seam) return K;
        if (eaveShadow) return hatch(x, y, 3, 1, 1, 1) ? K : W;
        return bayer(x, y) < (0.08 + (x - 34) * 0.002) ? K : W;
      });
      // 切妻三角壁
      poly([[78, 36], [122, 69], [34, 69]], (x, y) => {
        if ((x - 34) % 9 === 0) return K;
        return bayer(x, y) < 0.14 ? K : W;
      });
      // 大きく開いた作業戸口（奥は深い黒影＋灯りの柔らかな網点）
      rect(50, 75, 56, 44, (x, y) => {
        const d = Math.hypot((x - 78) / 30, (y - 82) / 34);
        if (d < 0.62 + glow * 0.12) return bayer(x, y) < (0.45 + d * 0.55) ? K : W;
        return K;
      });
      // 左の開き扉（斜め外向き＋X筋交い）
      poly([[29, 78], [50, 75], [50, 119], [29, 116]], (x, y) => {
        const frame = x <= 32 || x >= 47 || y <= 78 || y >= 115;
        if (frame) return hatch(x, y, 4, 1, 1, 1) ? K : W;
        if ((x - 30) % 5 === 0) return K;
        return W;
      });
      line(31, 79, 48, 114, K, 2);
      line(48, 78, 31, 115, K, 2);
      // 右の開き扉
      poly([[106, 75], [127, 78], [127, 116], [106, 119]], (x, y) => {
        const frame = x <= 109 || x >= 124 || y <= 78 || y >= 115;
        if (frame) return xhatch(x, y, 4) ? K : W;
        if ((x - 106) % 5 === 0) return K;
        return bayer(x, y) < 0.25 ? K : W;
      });
      line(125, 79, 108, 114, K, 2);
      line(108, 78, 125, 115, K, 2);
      // ヒンジ金具
      oval(48, 86, 2.0, 2.0, W); oval(48, 108, 2.0, 2.0, W);
      oval(108, 86, 2.0, 2.0, W); oval(108, 108, 2.0, 2.0, W);
    }, K, 3);

    // 3. 戸口から顔を覗かせる作りかけの木舟！
    part(() => {
      // 架台ブロック
      rect(55, 117, 7, 9, K);
      rect(94, 117, 7, 9, K);
      // 木舟の胴体と内部肋骨
      poly([[52, 99], [104, 99], [99, 119], [78, 126], [57, 119]], (x, y) => {
        const u = (x - 78) / 26;
        if (y < 106 + (1 - Math.abs(u)) * 3) {
          const rib = Math.abs(x - 78) === 9 || Math.abs(x - 78) === 18;
          return rib ? W : K;
        }
        if ((y - 106) % 4 === 0) return K;
        return u < 0.08 ? W : (hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.3 ? K : W);
      });
      // 手前中央へ張り出す木舟の舳先（船首材）
      poly([[78, 90], [85, 104], [78, 126], [71, 104]], (x, y) => {
        return x <= 78 ? W : (bayer(x, y) < 0.45 ? K : W);
      });
      // ガンネル白縁ハイライト
      line(52, 99, 78, 90, W, 2);
      line(104, 99, 78, 90, W, 2);
      line(78, 92, 78, 123, W, 2);
    }, K, 3);

    // 4. 青灰色の傾斜スレート瓦屋根（左は明るく白寄り、右は濃い斜線瓦）
    part(() => {
      poly([[78, 29], [136, 68], [129, 75], [78, 41], [27, 75], [20, 68]], (x, y) => {
        const row = Math.floor((y - 29) / 7);
        const course = ((y - 29) % 7 === 6) || ((x + row * 7) % 14 === 0);
        if (course) return K;
        if (x < 78) return bayer(x, y) < 0.24 ? K : W;
        return (hatch(x, y, 3, 1, -1, 1) || bayer(x, y) < 0.56) ? K : W;
      });
      line(22, 68, 78, 29, W, 3);
      oval(78, 32, 4.8, 3.4, W);
      // 切妻の小丸窓（作業明かりがぽっと白く灯る）
      oval(78, 53, 6.8, 6.8, K);
      oval(78, 53, glow > 0.4 ? 4.4 : 3.6, glow > 0.4 ? 4.4 : 3.6, W);
    }, K, 3);

    // 5. 軒先に吊るされた作業灯
    const swing = Math.round(Math.sin(ph) * 2.5);
    const lx = 78 + swing, ly = 73;
    part(() => {
      line(78, 64, lx, ly - 5, K, 2);
      oval(lx, ly + 2, 7.2 + glow * 1.4, 7.2 + glow * 1.4, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.72) return W;
        return bayer(x, y) < 0.28 ? K : W;
      });
      rect(lx - 3, ly - 5, 7, 3, K);
    }, K, 2);

    // 6. 屋根頂の風見（くるりと回る金属矢）
    part(() => {
      line(78, 27, 78, 18, K, 2);
      const half = Math.max(2, Math.round(Math.abs(vaneCos) * 15));
      line(78 - half, 20, 78 + half, 20, W, 2);
      if (vaneCos >= 0) {
        line(78 + half - 3, 17, 78 + half, 20, W, 2);
        line(78 + half - 3, 23, 78 + half, 20, W, 2);
      } else {
        line(78 - half + 3, 17, 78 - half, 20, W, 2);
        line(78 - half + 3, 23, 78 - half, 20, W, 2);
      }
      oval(78, 18, 2.5, 2.5, W);
    }, K, 2);

    // 戸口脇の木くず＆ロープ巻き
    part(() => {
      oval(45, 119, 4.8, 3.0, W);
      oval(111, 119, 5.2, 3.2, (x, y) => hatch(x, y, 3, 1, 0, 1) ? K : W);
    }, K, 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return riverside_boatbuilder_shed_mono;
},
function(){
const mercury_liquid_splash_fx_mono = (() => {
  // 銀の水滴が王冠状に弾ける金属波 12fps・48コマ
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

  function drawDrop(x, y, r) {
    if (r < 1.8) return;
    part(() => {
      oval(x, y, r, r * 1.05, (px0, py0, u, v) => {
        const d2 = u * u + v * v;
        // 鏡銀滴：くっきり白＋鋭い黒の地平線帯＋下部の反射白
        if (u < -0.05 && v < -0.05 && d2 < 0.65) return W;
        if (Math.abs(v - 0.14) < 0.24) return K;
        if (v > 0.45 && d2 < 0.62) return W;
        return bayer(px0, py0) < (0.42 + u * 0.28) ? K : W;
      });
    }, K, 2);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const flare = 1.0 + Math.sin(ph) * 0.08;
    const cx = 78, baseY = 112;

    // 1. 鏡銀の広がる水たまり＋同心波紋（高コントラスト金属リング）
    part(() => {
      oval(cx, baseY + 2, 44.5 * flare, 15.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        const ring = Math.sin(r * 13.5 - ph * 2);
        if (r > 0.88 && v > 0.1) return K;
        if (ring > 0.38) return W;
        if (ring < -0.35) return K;
        return bayer(x, y) < (0.46 + u * 0.15) ? K : W;
      });
    }, K, 3);

    // 2. 王冠の内壁（凹んだ鏡ボウル奥面：深い黒＋尖る白エッジ）
    part(() => {
      for (let y = 58; y <= baseY - 4; y++) {
        const h = (baseY - 4 - y) / 48;
        const halfW = (23.0 + Math.pow(h, 1.35) * 23.0) * flare;
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const u = (x - cx) / halfW;
          const wave = Math.pow(Math.abs(Math.sin(u * 4.5 + ph * 0.25)), 1.6);
          const rimY = 70 - wave * 19 + (1 - Math.cos(u * 1.4)) * 6;
          if (y < rimY) continue;
          const rimDist = y - rimY;
          if (rimDist < 3.6) px(x, y, W);
          else if (rimDist < 6.5 && u < -0.2) px(x, y, bayer(x, y) < 0.35 ? K : W);
          else px(x, y, bayer(x, y) < (0.86 - rimDist * 0.006) ? K : W);
        }
      }
    }, K, 3);

    // 3. 王冠の外壁・手前の連続した金属冠（鋭い白黒の鏡面バンド！）
    part(() => {
      for (let y = 54; y <= baseY + 10; y++) {
        const h = Math.max(0, (baseY + 10 - y) / 60);
        const halfW = (27.5 + Math.pow(h, 1.55) * 22.0) * flare;
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const u = (x - cx) / halfW;
          const spike = Math.pow(Math.abs(Math.cos(u * Math.PI * 2.0)), 2.2);
          const dip = Math.cos(u * 1.35) * 8.4;
          const rimY = 79 + dip - spike * 25.0 * flare + Math.sin(ph + u * 3) * 1.6;
          if (y < rimY) continue;
          const edge = y - rimY;
          if (edge < 4.0) { px(x, y, W); continue; }
          if (u > -0.45 && u < -0.14 && edge < 24) { px(x, y, W); continue; }
          if (Math.abs(y - (92 + u * 6.0)) < 3.8) { px(x, y, K); continue; }
          if (u > 0.25 && u < 0.44 && y > 86 && y < 110) { px(x, y, W); continue; }
          const curve = Math.cos(u * 1.35);
          const shade = 0.56 - curve * 0.35 + u * 0.14 + Math.sin((y - 84) * 0.16) * 0.18;
          px(x, y, bayer(x, y) < Math.max(0.06, Math.min(0.88, shade)) ? K : W);
        }
      }
      // 冠の先端に結ぶ丸い銀の水玉
      const tips = [
        [-42.0, 58], [-23.5, 55], [0, 62], [23.5, 55], [42.0, 58]
      ];
      for (let i = 0; i < tips.length; i++) {
        const [tx, ty] = tips[i];
        const wobble = Math.sin(ph + i * 1.1) * 1.6;
        oval(cx + tx * flare, ty + wobble, 5.0, 5.0, (x, y, u, v) => (u < 0.1 && v < 0.1) ? W : K);
      }
    }, K, 3);

    // 4. 王冠から宙へ弾け飛ぶ銀の雫
    const drops = [
      { bx: -38, by: 54, vx: -10, vy: -20, r: 6.4, off: 0 },
      { bx: -22, by: 47, vx: -7,  vy: -25, r: 7.0, off: 12 },
      { bx: 0,   by: 45, vx: 0,   vy: -24, r: 7.6, off: 24 },
      { bx: 22,  by: 47, vx: 7,   vy: -25, r: 7.0, off: 36 },
      { bx: 38,  by: 54, vx: 10,  vy: -20, r: 6.4, off: 18 },
      { bx: -12, by: 41, vx: -5,  vy: -18, r: 5.0, off: 30 },
      { bx: 12,  by: 41, vx: 5,   vy: -18, r: 5.0, off: 6 }
    ];
    for (const d of drops) {
      const k = ((t + d.off) % P) / P;
      const dx = cx + d.bx * flare + d.vx * k;
      const dy = d.by + d.vy * k + 34 * k * k;
      const rad = d.r * (1 - k * 0.52);
      if (dy > 16 && dy < 92) drawDrop(dx, dy, rad);
    }

    // 5. 鏡光を放つ4点きらめき星
    const blink = (at, x, y) => {
      const k = (t - at + P) % P;
      if (k < 10) star(x, y, [0, 3, 6, 8, 6, 4, 2, 0, 0, 0][k]);
    };
    blink(4, 38, 48);
    blink(22, 112, 44);
    blink(38, 78, 98);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mercury_liquid_splash_fx_mono;
},
function(){
const crystal_lattice_cube_mono = (() => {
  // 球と棒で組んだ食塩の結晶格子 12fps・48コマ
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
          px(x, y, fn(x, y, s, ex / w, ey / w, nz));
        }
      }
    }
  }
  function part(draw, edge, thick) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? (thick || 1) : 0;
    const yLo = Math.max(4, by0 - e), yHi = Math.min(N - 5, by1 + e);
    const xLo = Math.max(4, bx0 - e), xHi = Math.min(N - 5, bx1 + e);
    const r2 = e * e + 0.5;
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx < 0 || xx >= N) continue;
            if (temp[yy * N + xx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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

  // 紫(0)と緑(1)が交互に立方体へ組まれた8球＋12棒
  const NODES = [];
  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        const kind = ((x + 1) / 2 + (y + 1) / 2 + (z + 1) / 2) % 2;
        NODES.push({ x, y, z, kind });
      }
    }
  }
  const EDGES = [];
  for (let i = 0; i < NODES.length; i++) {
    for (let j = i + 1; j < NODES.length; j++) {
      const d = Math.abs(NODES[i].x - NODES[j].x) + Math.abs(NODES[i].y - NODES[j].y) + Math.abs(NODES[i].z - NODES[j].z);
      if (d === 2) EDGES.push([i, j]);
    }
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const yaw = 0.62 + Math.sin(ph) * 0.4;
    const pitch = 0.48 + Math.cos(ph) * 0.22;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const lx = -0.46 + Math.cos(ph) * 0.26;
    const ly = -0.56 + Math.sin(ph) * 0.14;
    const lz = 0.68;

    const half = 31.0;
    const pts = NODES.map((n) => {
      const x0 = n.x * half, y0 = n.y * half, z0 = n.z * half;
      const x1 = x0 * cy - z0 * sy;
      const z1 = x0 * sy + z0 * cy;
      const y2 = y0 * cp - z1 * sp;
      const z2 = y0 * sp + z1 * cp;
      const persp = 260 / (260 - z2 * 0.85);
      return {
        sx: 78 + x1 * persp,
        sy: 78 + y2 * persp,
        z: z2,
        persp,
        kind: n.kind
      };
    });

    const items = [];
    for (const [i, j] of EDGES) {
      items.push({ type: 0, i, j, z: (pts[i].z + pts[j].z) / 2 });
    }
    for (let i = 0; i < pts.length; i++) {
      items.push({ type: 1, i, z: pts[i].z });
    }
    items.sort((a, b) => a.z - b.z);

    for (const it of items) {
      if (it.type === 0) {
        const a = pts[it.i], b = pts[it.j];
        const depthBack = it.z < -4;
        const r = 4.4 * ((a.persp + b.persp) / 2);
        part(() => {
          cap(a.sx, a.sy, b.sx, b.sy, r, r, (x, y, s, ux, uy, nz) => {
            const lit = 0.42 + 0.44 * nz - 0.35 * ux - 0.35 * uy;
            if (depthBack) return bayer(x, y) < (0.62 - lit * 0.32) ? K : W;
            if (lit > 0.56) return W;
            if (lit < 0.28) return K;
            return bayer(x, y) < 0.45 ? K : W;
          });
        }, K, 2);
      } else {
        const p = pts[it.i];
        const baseR = p.kind === 0 ? 13.8 : 15.8;
        const rad = baseR * p.persp;
        part(() => {
          oval(p.sx, p.sy, rad, rad, (x, y, u, v) => {
            const d2 = u * u + v * v;
            const z = Math.sqrt(Math.max(0, 1 - d2));
            const ndotl = Math.max(0, u * lx + v * ly + z * lz);
            const hx = u - lx * 0.65, hy = v - ly * 0.65;
            if (p.kind === 0) {
              // 紫の球：重厚な光沢黒玉＋鋭い白ハイライト楕円＋右下白点照り返し
              if (hx * hx + hy * hy < 0.14 && z > 0.48) return W;
              if (ndotl > 0.88) return W;
              if (ndotl > 0.62) return hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < 0.66 ? K : W;
              return bayer(x, y) < 0.96 ? K : W;
            } else {
              // 緑の球：明るく抜けのよい白玉＋滑らかな左下網点シャドウ
              if (ndotl > 0.62) return W;
              if (ndotl > 0.32) return bayer(x, y) < (0.62 - ndotl) * 1.45 ? K : W;
              return (hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < 0.64) ? K : W;
            }
          });
          // 右下リムの小さな照り返し光点
          oval(p.sx + rad * 0.45, p.sy + rad * 0.45, 2.0, 2.0, W);
        }, K, 3);
      }
    }

    // 巡る光沢の結晶きらめき星
    const spark = (at, nodeIdx) => {
      const k = (t - at + P) % P;
      if (k < 10) star(pts[nodeIdx].sx - 7, pts[nodeIdx].sy - 7, [0, 3, 6, 8, 6, 4, 2, 0, 0, 0][k]);
    };
    spark(6, 0);
    spark(28, 7);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_lattice_cube_mono;
}
]);
