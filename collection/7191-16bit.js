window.pixelBatch("7191-16bit",[
function(){
const red_laterite_cracked_bed_16bit = (() => {
  // 赤土のひび割れ乾季タイル 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    D0: "#361211", D1: "#592017", D2: "#82311f",
    T0: "#782616", T1: "#ad3e22", T2: "#d45e31", T3: "#eb8349", T4: "#f7ad6a", T5: "#ffd199",
    S0: "#174f20", S1: "#2d8f2f", S2: "#60cf44", S3: "#b4f576", S4: "#ecffd1",
    Y0: "#ffe382", Y1: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.25) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function poly(p, fn) {
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const TR = [C.T0, C.T1, C.T2, C.T3, C.T4, C.T5];
  const DR = [C.D0, C.D1, C.D2];
  const SR = [C.S0, C.S1, C.S2, C.S3, C.S4];

  // ひび割れプレートの種座標（乾燥赤土の多角形亀裂網）
  const SEEDS = [
    [22, 23], [36, 20], [49, 25],
    [16, 33], [30, 31], [44, 33], [54, 34],
    [24, 42], [38, 41]
  ];
  function cellInfo(x, y) {
    let d1 = 999, d2 = 999, idx = 0;
    for (let i = 0; i < SEEDS.length; i++) {
      const dx = x - SEEDS[i][0], dy = (y - SEEDS[i][1]) * 1.45;
      const d = Math.hypot(dx, dy);
      if (d < d1) { d2 = d1; d1 = d; idx = i; }
      else if (d < d2) d2 = d;
    }
    return { gap: d2 - d1, idx, d1 };
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const shimmer = (t / P) * 68 - 10;

    // 1. タイル土台（立体的で分厚い赤土ブロック：斜め俯瞰ダイヤ型）
    const top = [[34, 15], [60, 30], [34, 45], [8, 30]];
    const leftSide = [[8, 30], [34, 45], [34, 58], [8, 43]];
    const rightSide = [[34, 45], [60, 30], [60, 43], [34, 58]];

    part(() => {
      // 左側面（日の当たる赤褐色の地層断面）
      poly(leftSide, (x, y) => {
        const yRel = y - (30 + (x - 8) * 15 / 26);
        const strata = Math.sin(yRel * 0.9 + Math.sin(x * 0.35) * 0.6);
        const rock = ((x * 13 + y * 29) % 17 === 0) ? -0.22 : 0;
        if (yRel < 2.2) return pick(TR, 0.52 + rock, x, y, 0.18);
        if (yRel > 10.5) return pick(DR, 0.25, x, y, 0.18);
        if (strata > 0.35) return pick(TR, 0.36 + rock, x, y, 0.22);
        return pick(DR, 0.68 + rock, x, y, 0.22);
      });
      // 右側面（濃い陰になる赤茶断面）
      poly(rightSide, (x, y) => {
        const yRel = y - (45 - (x - 34) * 15 / 26);
        const strata = Math.sin(yRel * 0.9 + Math.cos(x * 0.3) * 0.6);
        if (yRel < 2.0) return pick(TR, 0.28, x, y, 0.18);
        if (yRel > 10.0) return C.D0;
        return pick(DR, strata > 0.3 ? 0.42 : 0.22, x, y, 0.2);
      });
      // 側面に食い込む縦割れ溝
      line(18, 36, 17, 45, C.D0, 1);
      line(27, 41, 28, 52, C.D0, 1);
      line(45, 39, 44, 49, C.D0, 1);
      line(53, 35, 53, 42, C.D0, 1);
      // 断面内の小石粒
      px(14, 40, C.T3); px(22, 46, C.T2); px(40, 48, C.T1); px(50, 41, C.T1);

      // 2. 上面（太陽に焼かれた乾燥赤土プレートと深い亀裂網）
      poly(top, (x, y) => {
        const c = cellInfo(x, y);
        const grain = (((x * 7 + y * 13) ^ (x * 3)) % 11) === 0 ? -0.08 : 0;
        const sunSweep = Math.abs((x + y * 0.8) - shimmer) < 3.6 ? 0.18 : 0;
        // 深いひび割れ溝（奥まで割れた暗色）
        if (c.gap < 1.35) return c.gap < 0.72 ? C.D0 : C.D1;
        // 割れたプレートの縁の反り上がり（左上光→下・右の縁に明暗ベベル）
        if (c.gap < 2.65) {
          const sx = SEEDS[c.idx][0], sy = SEEDS[c.idx][1];
          const bevel = (x < sx || y < sy) ? 0.22 : -0.22;
          return pick(TR, Math.max(0.08, Math.min(0.95, 0.52 + bevel + grain + sunSweep)), x, y, 0.18);
        }
        const tilt = 0.56 - (x - 34) * 0.008 - (y - 30) * 0.012 + (c.idx % 3 - 1) * 0.07;
        return pick(TR, Math.max(0.12, Math.min(0.95, tilt + grain + sunSweep)), x, y, 0.24);
      });
      // 手前角に太陽光のくっきりエッジハイライト
      line(9, 30, 34, 44, C.T4, 1);
      line(34, 44, 59, 30, C.T2, 1);
      // 乾燥赤土の小さな砂粒・小石
      px(21, 25, C.T5); px(22, 26, C.T0);
      px(39, 38, C.T4); px(40, 39, C.T1);
      px(29, 39, C.T5); px(52, 31, C.T4);
    }, C.K, 1);

    // 3. 亀裂の隅からぴょこんと揺れる若緑の新芽！
    const bx = 42, by = 24;
    part(() => {
      // 根元の濃い割れ目影
      oval(bx, by + 2, 3.2, 1.4, () => C.D0);
      // しなやかな茎（ぴょこんと左右に揺れる）
      for (let i = 0; i <= 11; i++) {
        const u = i / 11;
        const sx = bx + sway * u * u;
        const sy = by + 1 - i;
        px(sx, sy, u > 0.5 ? C.S2 : C.S1);
        if (i < 5) px(sx + 1, sy, C.S0);
      }
      const tx = bx + sway;
      const ty = by - 10;
      // 左の若葉（艶のある明るい双葉）
      oval(tx - 4.8, ty - 1.2 + sway * 0.15, 4.8, 2.7, (x, y, u, v) => {
        const l = 0.52 - 0.35 * v - 0.22 * u + (Math.abs(v) < 0.18 ? -0.15 : 0);
        return pick(SR, l, x, y, 0.16);
      });
      // 右の若葉（少し小さめで跳ねる向き）
      oval(tx + 4.4, ty - 2.6 - sway * 0.15, 4.2, 2.4, (x, y, u, v) => {
        const l = 0.58 - 0.35 * v - 0.15 * u + (Math.abs(v) < 0.18 ? -0.15 : 0);
        return pick(SR, l, x, y, 0.16);
      });
      // 葉のつやハイライト
      px(tx - 6, ty - 2, C.S4);
      px(tx + 3, ty - 4, C.S4);
    }, C.K, 1);

    // 4. 乾いた陽光チリ＆新芽のきらめき
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % P) / P;
      const dx = 18 + i * 14 + Math.sin(k * Math.PI * 2 + i) * 3;
      const dy = 26 - k * 14;
      if (k > 0.15 && k < 0.85) {
        px(dx, dy, k < 0.45 ? C.Y1 : C.Y0);
      }
    }
    const sp = Math.max(0, Math.sin((t - 10) / 14 * Math.PI));
    if (t >= 10 && t <= 24) {
      const sx = bx + sway - 7, sy = by - 16;
      const r = Math.round(sp * 3);
      if (r > 0) {
        part(() => {
          for (let i = -r; i <= r; i++) {
            px(sx + i, sy, Math.abs(i) < r ? C.Y1 : C.Y0);
            px(sx, sy + i, Math.abs(i) < r ? C.Y1 : C.Y0);
          }
        }, C.K, 1);
      }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return red_laterite_cracked_bed_16bit;
},
function(){
const wooden_balancing_acrobats_16bit = (() => {
  // 積み上げる曲芸師の木製人形 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    W0: "#59311b", W1: "#8c542e", W2: "#c2874d", W3: "#e8bb82", W4: "#fce4bd",
    R0: "#691224", R1: "#ab1d30", R2: "#e03e47", R3: "#ff877d",
    B0: "#122663", B1: "#1f4ca8", B2: "#3b84eb", B3: "#8ac8ff",
    Y0: "#8c4c0c", Y1: "#cc8014", Y2: "#f7be2a", Y3: "#fff085",
    G1: "#ffe866", G2: "#ffffff",
    P0: "#f08c92"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) {
          const l = Math.max(0.08, Math.min(0.96, 0.52 - 0.45 * (ex / w) - 0.4 * (ey / w)));
          px(x, y, fn(x, y, s, l));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WR = [C.W0, C.W1, C.W2, C.W3, C.W4];
  const RR = [C.R0, C.R1, C.R2, C.R3];
  const BR = [C.B0, C.B1, C.B2, C.B3];
  const YR = [C.Y0, C.Y1, C.Y2, C.Y3];

  function rot(ox, oy, ang, x, y) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [ox + x * ca - y * sa, oy + x * sa + y * ca];
  }

  function drawAcrobat(ox, oy, ang, ramp, scale, hasPole, armTilt) {
    const T = (x, y) => rot(ox, oy, ang, x * scale, y * scale);
    part(() => {
      // 最上段のバランス棒（両端に金球飾り）
      if (hasPole) {
        const p0 = T(-20, -10.5 + armTilt * 2.2);
        const p1 = T(20, -10.5 - armTilt * 2.2);
        cap(p0[0], p0[1], p1[0], p1[1], 1.2, 1.2, (x, y, s, l) => pick(WR, l + 0.14, x, y, 0.1));
        oval(p0[0], p0[1], 2.3, 2.3, (x, y, u, v) => pick(YR, 0.58 - 0.3 * u - 0.35 * v, x, y, 0.1));
        oval(p1[0], p1[1], 2.3, 2.3, (x, y, u, v) => pick(YR, 0.58 - 0.3 * u - 0.35 * v, x, y, 0.1));
      }
      // しっかり踏ん張る2本脚
      const lFoot = T(-4.0, -0.5), lHip = T(-2.6, -4.5);
      const rFoot = T(4.0, -0.5), rHip = T(2.6, -4.5);
      cap(lFoot[0], lFoot[1], lHip[0], lHip[1], 2.0 * scale, 2.1 * scale, (x, y, s, l) => pick(WR, l + 0.05, x, y, 0.12));
      cap(rFoot[0], rFoot[1], rHip[0], rHip[1], 2.0 * scale, 2.1 * scale, (x, y, s, l) => pick(WR, l + 0.05, x, y, 0.12));
      // 広げてバランスを取る両腕（色衣装で視認性アップ）
      const lSh = T(-4.8, -10.0), rSh = T(4.8, -10.0);
      const lHand = hasPole ? T(-11.5, -10.5 + armTilt * 1.4) : T(-10.8, -12.8 + armTilt * 2.0);
      const rHand = hasPole ? T(11.5, -10.5 - armTilt * 1.4) : T(10.8, -12.8 - armTilt * 2.0);
      cap(lSh[0], lSh[1], lHand[0], lHand[1], 2.0 * scale, 1.7 * scale, (x, y, s, l) => pick(ramp, l + 0.12, x, y, 0.14));
      cap(rSh[0], rSh[1], rHand[0], rHand[1], 2.0 * scale, 1.7 * scale, (x, y, s, l) => pick(ramp, l + 0.12, x, y, 0.14));
      oval(lHand[0], lHand[1], 1.8 * scale, 1.8 * scale, () => C.W4);
      oval(rHand[0], rHand[1], 1.8 * scale, 1.8 * scale, () => C.W4);
      // 衣装チュニック胴体（赤・青・黄の鮮やかな塗装）
      const bot = T(0, -4.5), top = T(0, -11.0);
      cap(bot[0], bot[1], top[0], top[1], 4.6 * scale, 5.6 * scale, (x, y, s, l) => {
        if (s > 0.8) return C.W4;
        if (s < 0.18) return C.W0;
        return pick(ramp, l + 0.12, x, y, 0.16);
      });
      const btn = T(0, -7.8);
      px(btn[0], btn[1], C.G1);
      // 大きく可愛らしい木製こけし頭
      const hd = T(0, -14.8);
      oval(hd[0], hd[1], 4.3 * scale, 3.8 * scale, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(WR, 0.48 + 0.5 * (-0.3 * u - 0.4 * v + 0.65 * z), x, y, 0.1);
      });
      const eL = T(-1.7, -14.7), eR = T(1.7, -14.7);
      px(eL[0], eL[1], C.K); px(eR[0], eR[1], C.K);
      const cL = T(-2.7, -13.6), cR = T(2.7, -13.6);
      px(cL[0], cL[1], C.P0); px(cR[0], cR[1], C.P0);
      // とんがり塗装帽子（鮮やかな色アクセント）
      const hB = T(0, -17.4), hT = T(0, -20.5);
      cap(hB[0], hB[1], hT[0], hT[1], 3.8 * scale, 1.2 * scale, (x, y, s, l) => pick(ramp, l + 0.16, x, y, 0.12));
    }, C.K, 1);
    return T(0, -12.6);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const tiltBase = Math.sin(ph) * 0.08;
    const tiltMid = Math.sin(ph - 0.35) * 0.12;
    const tiltTop = Math.sin(ph - 0.7) * 0.16;

    // 1. ろくろ挽きの木製台座
    part(() => {
      oval(34, 59, 15.5, 3.2, (x, y, u, v) => pick(WR, 0.28 + 0.24 * (1 - v) - 0.2 * u, x, y, 0.16));
      cap(22, 56, 46, 56, 2.7, 2.7, (x, y, s, l) => pick(WR, l + 0.1, x, y, 0.16));
      rect(21, 56, 27, 1, C.G1);
    }, C.K, 1);

    // 2. 下段：赤い衣装の曲芸師
    const p1 = drawAcrobat(34, 56, tiltBase, RR, 1.04, false, Math.sin(ph) * 0.7);
    // 3. 中段：青い衣装の曲芸師
    const p2 = drawAcrobat(p1[0], p1[1] - 0.8, tiltMid, BR, 0.94, false, -Math.sin(ph - 0.3) * 1.0);
    // 4. 上段：黄色い衣装の曲芸師（バランス棒付き）
    const topPos = drawAcrobat(p2[0], p2[1] - 0.8, tiltTop, YR, 0.84, true, Math.sin(ph - 0.65) * 1.1);

    // 揺れ頂点のきらめき
    if (Math.abs(Math.sin(ph)) > 0.78) {
      const side = Math.sin(ph) > 0 ? 1 : -1;
      const sx = topPos[0] + side * 14, sy = topPos[1] - 4;
      part(() => {
        px(sx, sy, C.G2);
        px(sx - 1, sy, C.G1); px(sx + 1, sy, C.G1);
        px(sx, sy - 1, C.G1); px(sx, sy + 1, C.G1);
      }, C.K, 1);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_balancing_acrobats_16bit;
},
function(){
const merchant_haggle_scale_16bit = (() => {
  // 売買交渉の金貨天秤アイコンUI 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    B0: "#0e1c47", B1: "#19367a", B2: "#2a56b8", B3: "#4c88e8", B4: "#8ec4ff", B5: "#d9f0ff",
    G0: "#61360a", G1: "#9e5f12", G2: "#d9961c", G3: "#f7c83b", G4: "#fff08a", G5: "#ffffff",
    R0: "#690c30", R1: "#ad184a", R2: "#eb3f76", R3: "#ff99bc", R4: "#ffe3ed"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) {
          const l = Math.max(0.08, Math.min(0.96, 0.52 - 0.45 * (ex / w) - 0.4 * (ey / w)));
          px(x, y, fn(x, y, s, l));
        }
      }
    }
  }
  function poly(p, fn) {
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BR = [C.B0, C.B1, C.B2, C.B3, C.B4, C.B5];
  const GR = [C.G0, C.G1, C.G2, C.G3, C.G4, C.G5];
  const RR = [C.R0, C.R1, C.R2, C.R3, C.R4];

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.24; // 左右が交互にゆらりと傾く
    const sheenPos = (t / P) * 86 - 16;

    // 1. 青い丸バッジ（外周に金縁ベゼル付きゲームUIメダル）
    part(() => {
      oval(34, 34, 26.5, 26.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        // 外縁の厚い金リム
        if (r > 0.89) {
          const lit = 0.55 - 0.45 * u - 0.52 * v + (Math.abs(x + y - 34 - sheenPos * 0.7) < 3.0 ? 0.25 : 0);
          return pick(GR, Math.max(0.1, Math.min(0.98, lit)), x, y, 0.16);
        }
        if (r > 0.84) return C.B0;
        // 深い青エナメルの放射光沢
        const ang = Math.atan2(v, u);
        const rays = Math.sin(ang * 8) * 0.04;
        const sheen = Math.abs((x + y) - (20 + sheenPos)) < 4.5 ? 0.18 : 0;
        const lit = 0.54 - 0.36 * r - 0.18 * v + rays + sheen;
        return pick(BR, Math.max(0.05, Math.min(0.96, lit)), x, y, 0.2);
      });
      // 金リム上の4点鋲飾り
      for (const [bx, by] of [[34, 9], [34, 59], [9, 34], [59, 34]]) {
        px(bx, by, C.G4);
      }
    }, C.K, 1);

    // 2. 中央の黄金天秤スタンド（支柱・台座・王冠飾りの支点）
    part(() => {
      cap(25, 50, 43, 50, 2.2, 2.2, (x, y, s, l) => pick(GR, l + 0.1, x, y, 0.15));
      cap(29, 47, 39, 47, 1.6, 1.6, (x, y, s, l) => pick(GR, l + 0.18, x, y, 0.15));
      cap(34, 47, 34, 21, 1.9, 1.4, (x, y, s, l) => pick(GR, l + 0.15, x, y, 0.15));
      oval(34, 19, 2.4, 2.4, (x, y, u, v) => pick(GR, 0.65 - 0.3 * u - 0.35 * v, x, y, 0.1));
      px(33, 18, C.G5);
    }, C.K, 1);

    // 3. 傾く天秤の横棒と二皿（左＝金貨の山、右＝ルビー宝石）
    const arm = 13.8;
    const lx = 34 - Math.cos(tilt) * arm, ly = 24 - Math.sin(tilt) * arm;
    const rx = 34 + Math.cos(tilt) * arm, ry = 24 + Math.sin(tilt) * arm;
    const drop = 14.5;

    // 細い吊り鎖（常に鉛直下向き）
    for (const [ax, ay] of [[lx, ly], [rx, ry]]) {
      line(ax, ay, ax - 5, ay + drop, C.G3);
      line(ax, ay, ax + 5, ay + drop, C.G2);
    }

    // 傾く天秤バー
    part(() => {
      cap(lx, ly, rx, ry, 1.8, 1.8, (x, y, s, l) => pick(GR, l + 0.2, x, y, 0.15));
      oval(lx, ly, 2.0, 2.0, () => C.G4);
      oval(rx, ry, 2.0, 2.0, () => C.G4);
      oval(34, 24, 2.8, 2.8, (x, y, u, v) => pick(GR, 0.65 - 0.35 * u - 0.35 * v, x, y, 0.1));
    }, C.K, 1);

    // 左の皿＋輝く金貨の積み山
    const lpy = ly + drop;
    part(() => {
      // 重ねた丸い金貨コインの束（縁の陰影でコイン感を明確に）
      oval(lx - 2.6, lpy - 1.2, 2.6, 1.6, (x, y, u, v) => v > 0.3 ? C.G0 : pick(GR, 0.68 - 0.3 * u - 0.3 * v, x, y, 0.08));
      oval(lx + 2.4, lpy - 1.2, 2.6, 1.6, (x, y, u, v) => v > 0.3 ? C.G0 : pick(GR, 0.64 - 0.3 * u - 0.3 * v, x, y, 0.08));
      oval(lx - 2.2, lpy - 3.0, 2.5, 1.5, (x, y, u, v) => v > 0.35 ? C.G1 : pick(GR, 0.78 - 0.3 * u - 0.3 * v, x, y, 0.08));
      oval(lx + 1.8, lpy - 2.9, 2.5, 1.5, (x, y, u, v) => v > 0.35 ? C.G1 : pick(GR, 0.74 - 0.3 * u - 0.3 * v, x, y, 0.08));
      oval(lx, lpy - 4.8, 2.5, 1.5, (x, y, u, v) => pick(GR, 0.86 - 0.25 * u - 0.25 * v, x, y, 0.08));
      px(lx - 1, lpy - 5, C.G5);
      // 黄金の受け皿
      oval(lx, lpy + 1.2, 6.0, 2.1, (x, y, u, v) => pick(GR, 0.56 - 0.35 * v - 0.25 * u, x, y, 0.15));
    }, C.K, 1);

    // 右の皿＋カットが光るルビー宝石
    const rpy = ry + drop;
    part(() => {
      // 宝石（多面カットのひし形ルビー）
      const gem = [[rx, rpy - 7.8], [rx + 4.4, rpy - 3.6], [rx + 2.8, rpy + 0.4], [rx - 2.8, rpy + 0.4], [rx - 4.4, rpy - 3.6]];
      poly(gem, (x, y) => {
        const dx = x - rx, dy = y - (rpy - 3.6);
        if (dx < 0 && dy < 0) return C.R3;
        if (dx >= 0 && dy < 0) return C.R2;
        if (dx < 0 && dy >= 0) return C.R1;
        return C.R0;
      });
      px(rx - 1, rpy - 5, C.R4);
      // 黄金の受け皿
      oval(rx, rpy + 1.2, 6.2, 2.3, (x, y, u, v) => pick(GR, 0.56 - 0.35 * v - 0.25 * u, x, y, 0.15));
    }, C.K, 1);

    // 金貨＆宝石のきらめき星
    const sp = (at, x, y, col) => {
      const k = (t - at + P) % P;
      if (k < 10) {
        const r = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][k];
        if (r > 0) {
          part(() => {
            for (let i = -r; i <= r; i++) {
              px(x + i, y, Math.abs(i) < r ? C.G5 : col);
              px(x, y + i, Math.abs(i) < r ? C.G5 : col);
            }
          }, C.K, 1);
        }
      }
    };
    sp(6, lx - 3, lpy - 7, C.G4);
    sp(28, rx + 2, rpy - 9, C.R3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return merchant_haggle_scale_16bit;
},
function(){
const smart_aroma_nebulizer_16bit = (() => {
  // 水なし噴霧のガラス芳香器 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    W0: "#422414", W1: "#6b3c20", W2: "#9c5e34", W3: "#cc8c54", W4: "#ebba82",
    B0: "#6e4614", B1: "#b88225", B2: "#f0c84d", B3: "#fff3a6",
    G0: "#597599", G1: "#95b8d9", G2: "#d2ebfa", G3: "#f5fbff", G4: "#ffffff",
    O0: "#7548a8", O1: "#a870e0", O2: "#d4abfa", O3: "#f2e3ff",
    M0: "#9170bd", M1: "#b596de", M2: "#dac4fa", M3: "#f2e8ff", M4: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WR = [C.W0, C.W1, C.W2, C.W3, C.W4];
  const BR = [C.B0, C.B1, C.B2, C.B3];
  const GR = [C.G0, C.G1, C.G2, C.G3, C.G4];
  const OR = [C.O0, C.O1, C.O2, C.O3];

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // 1. 立ち昇るラベンダー色の細かな香りミスト（淡い紫の繊細な粒とS字のゆらぎ）
    part(() => {
      for (let i = 0; i < 16; i++) {
        const u = ((t / P) + i / 16) % 1;
        const y = 25 - u * 19;
        const drift = Math.sin(u * 5.8 - ph + i * 0.5) * (1.2 + u * 4.8);
        const x = 34 + drift;
        const rad = u < 0.25 ? 1.5 + u * 2.5 : (u < 0.75 ? 2.1 - (u - 0.25) * 1.6 : 1.1 * (1 - (u - 0.75) / 0.25));
        if (rad > 0.45) {
          oval(x, y, rad, rad * 0.85, (px0, py0, ux, vy) => {
            if (u < 0.35) return Math.hypot(ux, vy) < 0.55 ? C.M4 : C.M3;
            return Math.hypot(ux, vy) < 0.45 ? C.M3 : C.M2;
          });
        }
      }
      for (let i = 0; i < 6; i++) {
        const u = ((t / P) * 2 + i / 6) % 1;
        const mx = 34 + Math.sin(u * 6.28 + i * 1.6) * (3.5 + u * 6);
        const my = 23 - u * 17;
        px(mx, my, u < 0.5 ? C.M4 : C.M2);
      }
    }, C.M0, 1);

    // 2. 直立する丸いガラス瓶＋噴霧ノズル
    part(() => {
      // 上部のガラス噴霧口（細くすぼまった首と斜めカット口）
      rect(31, 25, 7, 5, (x, y) => pick(GR, 0.58 - (x - 31) * 0.12 + (x === 32 ? 0.32 : 0), x, y, 0.12));
      rect(30, 24, 9, 2, (x, y) => pick(GR, 0.72 - Math.abs(x - 33) * 0.12, x, y, 0.1));
      // 丸いガラスフラスコ本体
      oval(34, 38, 12.2, 10.6, (x, y, u, v) => {
        const d2 = u * u + v * v;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // 中のアロマオイル溜まり（ほんのりラベンダー色＆波打ち）
        const oilLvl = 0.28 + Math.sin(u * 4.5 + ph * 2) * 0.05;
        if (v > oilLvl && d2 < 0.85) {
          if (v < oilLvl + 0.14) return C.O3;
          return pick(OR, 0.42 - 0.35 * u + 0.3 * z, x, y, 0.2);
        }
        // 内側で霧がうずまく白〜薄紫の輝き
        const swirl = Math.sin(v * 6 + u * 4 - ph * 2) > 0.35 && d2 < 0.55;
        if (swirl) return C.M3;
        return pick(GR, 0.35 - 0.42 * u - 0.38 * v + 0.38 * z + (d2 > 0.78 ? 0.18 : 0), x, y, 0.18);
      });
      // 内蔵ガラスの繊細な噴霧細管
      for (let y = 29; y <= 46; y++) {
        const sx = 34 + Math.sin((y - 29) * 0.28) * 1.4;
        px(sx, y, y < 38 ? C.G4 : C.O3);
      }
      // ガラス両脇の美しい曲面ハイライト
      px(26, 33, C.G4); px(25, 34, C.G4); px(25, 35, C.G4); px(26, 36, C.G4);
      px(27, 42, C.G3); px(28, 43, C.G3);
      px(41, 34, C.G2); px(42, 35, C.G2);
    }, C.K, 1);

    // 3. 木製台座（真鍮リング＋木目＋光るタッチ電源ボタン）
    part(() => {
      // 真鍮ネックリング
      oval(34, 47.5, 13.0, 2.6, (x, y, u, v) => pick(BR, 0.56 - 0.35 * u - 0.25 * v, x, y, 0.14));
      // 円筒の木製台座本体
      rect(19, 49, 31, 9, (x, y) => {
        const u = (x - 34) / 15.5;
        const grain = Math.sin(x * 0.9 + Math.sin(y * 0.5) * 0.6) * 0.08;
        return pick(WR, 0.5 - 0.36 * u - (y - 53) * 0.04 + grain, x, y, 0.2);
      });
      // 台座の丸みのある底面
      oval(34, 58, 15.2, 3.2, (x, y, u, v) => pick(WR, 0.38 - 0.32 * u - 0.25 * v, x, y, 0.18));
      // 前面タッチボタン（呼吸するラベンダーLED）
      oval(34, 54, 2.6, 2.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.72) return C.B2;
        return glow > 0.5 ? C.M4 : C.O2;
      });
      // 木製の光沢筋
      px(24, 50, C.W4); px(24, 51, C.W4); px(25, 50, C.W4);
    }, C.K, 1);

    // 4. ミスト上端の繊細きらめき
    const sp = Math.max(0, Math.sin((t - 12) / 14 * Math.PI));
    if (t >= 12 && t <= 26) {
      const r = Math.round(sp * 2.5);
      if (r > 0) {
        part(() => {
          for (let i = -r; i <= r; i++) {
            px(42 + i, 12, C.M4);
            px(42, 12 + i, C.M4);
          }
        }, C.M0, 1);
      }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return smart_aroma_nebulizer_16bit;
},
function(){
const agility_ladder_floor_16bit = (() => {
  // ステップを刻む黄色いラダー 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    Y0: "#784909", Y1: "#b87a10", Y2: "#ebae1e", Y3: "#ffd842", Y4: "#fff59e",
    S0: "#362516", S1: "#5e3e1c",
    F0: "#54b8ed", F1: "#9ee6ff", F2: "#e0f8ff", F3: "#ffffff",
    E0: "#ffe054", E1: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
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
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const YR = [C.Y0, C.Y1, C.Y2, C.Y3, C.Y4];

  // 左下から右上へ透視感をもって敷かれた4マス分のラダー座標
  const A0 = [9, 43], A1 = [47, 13];
  const B0 = [21, 55], B1 = [59, 24];
  function pt(u, v) {
    // u: 0..1 長さ方向, v: 0..1 幅方向
    const lx = A0[0] + (A1[0] - A0[0]) * u;
    const ly = A0[1] + (A1[1] - A0[1]) * u;
    const rx = B0[0] + (B1[0] - B0[0]) * u;
    const ry = B0[1] + (B1[1] - B0[1]) * u;
    return [lx + (rx - lx) * v, ly + (ry - ly) * v];
  }

  function footprint(cx, cy, side, bright, scale) {
    // スニーカーの足跡型（前足部＋かかと部）
    const off = side * 0.9;
    const c1 = bright === 2 ? C.F3 : (bright === 1 ? C.F2 : C.F1);
    const c0 = bright === 2 ? C.F1 : C.F0;
    part(() => {
      // かかと
      oval(cx - 1.6 * scale, cy + 1.4 * scale + off * 0.5, 2.0 * scale, 1.4 * scale, () => c1);
      // つま先
      oval(cx + 1.8 * scale, cy - 1.5 * scale - off * 0.5, 2.7 * scale, 1.8 * scale, (x, y, u, v) => (u < 0 && v < 0) ? C.F3 : c1);
    }, c0, 1);
  }

  const art = (t) => {
    // 1. 黄色い4マス分のトレーニング梯子（厚み影付きでしっかり立体表示）
    part(() => {
      // 接地影（下面エッジの濃い黄色茶）
      for (let i = 0; i <= 4; i++) {
        const u = i / 4;
        const p0 = pt(u, 0), p1 = pt(u, 1);
        cap(p0[0], p0[1] + 2, p1[0], p1[1] + 2, 1.7, 1.7, () => C.Y0);
      }
      cap(A0[0], A0[1] + 2, A1[0], A1[1] + 2, 1.5, 1.5, () => C.Y0);
      cap(B0[0], B0[1] + 2, B1[0], B1[1] + 2, 1.5, 1.5, () => C.Y0);

      // 2本のサイドベルト
      cap(A0[0], A0[1], A1[0], A1[1], 1.7, 1.5, (x, y, s, ux, uy) => pick(YR, 0.58 - uy * 0.25 + (s < 0.2 ? 0.1 : 0), x, y, 0.15));
      cap(B0[0], B0[1], B1[0], B1[1], 1.7, 1.5, (x, y, s, ux, uy) => pick(YR, 0.58 - uy * 0.25, x, y, 0.15));

      // 5本の平らな黄色い横桟（4つの正方形セル）
      for (let i = 0; i <= 4; i++) {
        const u = i / 4;
        const p0 = pt(u, 0), p1 = pt(u, 1);
        const w = 2.0 - u * 0.35;
        cap(p0[0], p0[1], p1[0], p1[1], w, w, (x, y, s, ux, uy) => {
          return pick(YR, 0.68 - uy * 0.22 - ux * 0.1, x, y, 0.14);
        });
        // 桟とベルトの接続バックル金具風アクセント
        oval(p0[0], p0[1], 1.3, 1.3, () => C.Y4);
        oval(p1[0], p1[1], 1.3, 1.3, () => C.Y4);
      }
    }, C.K, 1);

    // 2. マスの中を白い足跡の光がテンポよく交互に跳び進む（48コマ＝8ステップ往復リズム）
    const stepLen = 6;
    const stepIdx = Math.floor(t / stepLen); // 0..7
    const local = (t % stepLen) / stepLen;
    const SEQ = [0, 1, 2, 3, 3, 2, 1, 0];
    const SIDE = [-1, 1, -1, 1, -1, 1, -1, 1];
    const cellNow = SEQ[stepIdx % 8];
    const sideNow = SIDE[stepIdx % 8];
    const prevIdx = (stepIdx + 7) % 8;
    const cellPrev = SEQ[prevIdx];
    const sidePrev = SIDE[prevIdx];

    // 残像足跡（ひとつ前のマスで小さく光る）
    if (local < 0.72) {
      const pu = (cellPrev + 0.5) / 4;
      const pv = 0.5 + sidePrev * 0.18;
      const pp = pt(pu, pv);
      footprint(pp[0], pp[1], sidePrev, 0, 0.8 * (1 - local * 0.35));
    }

    // 現在のアクティブ足跡（跳ね着地の波紋＋明るい白光）
    const cu = (cellNow + 0.5) / 4;
    const cv = 0.5 + sideNow * 0.18;
    const cp = pt(cu, cv);
    const hop = Math.sin(local * Math.PI) * 3.5;

    // 着地リング波紋
    const ringR = 3.5 + local * 5.2;
    arc(cp[0], cp[1] + 0.5, ringR, ringR * 0.55, 0, Math.PI * 2, local < 0.45 ? C.E1 : C.F0);

    // 跳ねる白い足跡本体
    footprint(cp[0], cp[1] - hop, sideNow, 2, 1.05 + (local < 0.25 ? 0.18 : 0));

    // スピード線・小さな弾け火花
    if (local < 0.55) {
      px(cp[0] - 5, cp[1] - 4, C.E0);
      px(cp[0] + 5, cp[1] - 3, C.E1);
    }
    // 次のマスへの小さな誘導閃光
    const nextCell = (cellNow + 1) % 4;
    const np = pt((nextCell + 0.5) / 4, 0.5 - sideNow * 0.18);
    if (local > 0.65) {
      px(np[0], np[1], C.F2);
      px(np[0] + 1, np[1], C.F1);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return agility_ladder_floor_16bit;
},
function(){
const vinyl_listening_console_16bit = (() => {
  // 脚付きレトロな音楽キャビネット 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    W0: "#422112", W1: "#6e381a", W2: "#a3582a", W3: "#d18040", W4: "#f0b06e",
    F0: "#6b5942", F1: "#998265", F2: "#c7b18e", F3: "#ebe0c7", F4: "#fff8eb",
    B0: "#6e4612", B1: "#b57e22", B2: "#f0c243", B3: "#fff09e",
    V0: "#171626", V1: "#2e2b45", V2: "#504b70",
    R0: "#d63848", T0: "#2da8a8", Y0: "#f0c438",
    N0: "#36b8e8", N1: "#9ee8ff", N2: "#ffffff",
    A0: "#ff9e38", A1: "#fff29e"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn);
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) {
          const l = Math.max(0.08, Math.min(0.95, 0.5 - 0.45 * (ex / w) - 0.3 * (ey / w)));
          px(x, y, fn(x, y, s, l));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function poly(p, fn) {
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn);
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WR = [C.W0, C.W1, C.W2, C.W3, C.W4];
  const FR = [C.F0, C.F1, C.F2, C.F3, C.F4];
  const BR = [C.B0, C.B1, C.B2, C.B3];

  function drawNote(x, y, col) {
    part(() => {
      oval(x, y, 2.2, 1.8, () => col);
      rect(x + 1, y - 6, 1, 6, col);
      rect(x + 1, y - 6, 4, 2, col);
      px(x + 4, y - 4, col);
      px(x - 1, y - 1, C.N2);
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const beat = Math.pow(Math.max(0, Math.sin(ph * 2)), 2); // 心地よいリズム脈動
    const lamp = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. 細身の斜め木脚（真鍮キャップ付き・ミッドセンチュリー家具）
    part(() => {
      // 奥脚（少し暗め）
      cap(18, 46, 14, 57, 1.7, 1.1, (x, y, s, l) => pick(WR, l - 0.16, x, y, 0.1));
      cap(50, 46, 54, 57, 1.7, 1.1, (x, y, s, l) => pick(WR, l - 0.16, x, y, 0.1));
      // 手前脚（斜めに張り出して端正）
      cap(14, 46, 9, 59, 2.1, 1.3, (x, y, s, l) => s > 0.78 ? pick(BR, l + 0.15, x, y, 0.1) : pick(WR, l + 0.08, x, y, 0.12));
      cap(54, 46, 59, 59, 2.1, 1.3, (x, y, s, l) => s > 0.78 ? pick(BR, l + 0.15, x, y, 0.1) : pick(WR, l + 0.08, x, y, 0.12));
    }, C.K, 1);

    // 2. 天板の上のレコードプレーヤー（回転する黒盤と淡いアーム）
    part(() => {
      // 天板（少し3/4角度で見えるウォールナット上面）
      poly([[11, 20], [57, 20], [59, 26], [9, 26]], (x, y) => {
        const grain = Math.sin(y * 1.4 + Math.sin(x * 0.2) * 0.8) * 0.08;
        return pick(WR, 0.68 - (x - 10) * 0.004 + grain, x, y, 0.18);
      });
      // レコード盤ターンテーブル（中央左寄り）
      oval(28, 21.5, 10.5, 2.8, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.26) return C.R0;
        const spin = Math.abs(Math.sin(Math.atan2(v, u) * 2 + ph * 2));
        if (spin > 0.85) return C.V2;
        return r > 0.7 ? C.V1 : C.V0;
      });
      // 控えめなトーンアーム
      cap(40, 19, 31, 21, 0.9, 0.7, () => C.F3);
      rect(39, 18, 3, 2, C.B2);
      // 立て掛けたレコードジャケット端
      poly([[46, 13], [54, 13], [55, 21], [45, 21]], (x, y) => {
        if (x < 48) return C.R0;
        if (y < 16) return C.Y0;
        return C.T0;
      });
      px(48, 15, C.F4); px(49, 16, C.F4);
    }, C.K, 1);

    // 3. レトロな音楽キャビネット本体（前面パネル構成）
    part(() => {
      rect(8, 25, 52, 22, (x, y) => {
        const grain = Math.sin(y * 0.9 + Math.sin(x * 0.22) * 0.5) * 0.07;
        const edge = (x === 8 || x === 59 || y === 25 || y === 46) ? 0.16 : 0;
        return pick(WR, 0.52 - (y - 25) * 0.012 + grain + edge, x, y, 0.2);
      });
      // 下縁の影ライン
      rect(9, 45, 50, 1, C.W0);

      // 左側：布張りスピーカー格子（音に合わせてわずかに弾む織目）
      const pulse = beat > 0.45 ? 0.09 : 0;
      rect(11, 28, 23, 16, (x, y) => {
        const weave = ((x + y) % 2 === 0 ? 0.12 : -0.1) + ((y % 4 === 0) ? -0.06 : 0);
        const cx = (x - 22.5) / 11.5, cy = (y - 36) / 8;
        const cone = Math.hypot(cx, cy) < 0.65 ? (0.08 + pulse) : 0;
        return pick(FR, 0.55 + weave - Math.hypot(cx, cy) * 0.14 + cone, x, y, 0.16);
      });
      // スピーカーの真鍮エンブレム飾り
      rect(20, 41, 5, 1, C.B2);

      // 右上：ダイヤル操作パネル（真鍮ノブ＆光るパイロットランプ）
      rect(36, 28, 21, 5, C.W0);
      oval(40, 30.5, 1.8, 1.8, (x, y, u, v) => pick(BR, 0.6 - u * 0.2 - v * 0.3, x, y, 0.1));
      oval(46, 30.5, 1.8, 1.8, (x, y, u, v) => pick(BR, 0.6 - u * 0.2 - v * 0.3, x, y, 0.1));
      // チューナースケール線（文字なし）
      rect(50, 30, 5, 1, C.F3);
      px(52, 30, C.R0);
      px(55, 29, lamp > 0.45 ? C.A1 : C.A0);

      // 右下：レコード収納棚（色とりどりのレコード背表紙が並ぶ）
      rect(36, 35, 21, 9, C.V0);
      const spines = [
        [37, C.R0], [39, C.F3], [41, C.T0], [43, C.Y0],
        [46, C.F2], [48, C.R0], [50, C.B2], [53, C.T0], [55, C.F3]
      ];
      for (const [sx, sc] of spines) {
        rect(sx, 36, 2, 8, sc);
        px(sx, 36, C.F4);
      }
      // 天板エッジにきらっと光るハイライト
      rect(10, 25, 48, 1, C.W4);
    }, C.K, 1);

    // 4. スピーカー布からふわりと広がる振動波と音符
    for (let i = 0; i < 2; i++) {
      const k = ((t / P) * 2 + i * 0.5) % 1;
      const rx = 3 + k * 9.5;
      const ry = 2.5 + k * 7.5;
      if (k < 0.88) {
        arc(20 - k * 3, 35 - k * 2, rx, ry, 2.35, 3.9, k < 0.45 ? C.N2 : C.N1);
      }
    }
    // 音符1・音符2（スピーカー上部からふわりと浮かび上がって揺れる）
    for (let i = 0; i < 2; i++) {
      const k = ((t / P) + i * 0.5) % 1;
      if (k < 0.85) {
        const nx = 14 + i * 8 + Math.sin(k * Math.PI * 3) * 2.5 - k * 3;
        const ny = 24 - k * 15;
        drawNote(nx, ny, i === 0 ? C.N1 : C.B3);
      }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vinyl_listening_console_16bit;
},
function(){
const glazed_azulejo_tile_16bit = (() => {
  // 青白幾何学の彩釉陶器タイル 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    T0: "#59281a", T1: "#8f4529", T2: "#c26c42", T3: "#e39464",
    W0: "#adc2db", W1: "#d6e4f5", W2: "#eff5fc", W3: "#ffffff",
    B0: "#0d1f59", B1: "#183b94", B2: "#285ec9", B3: "#4f8ded", B4: "#8ec4ff", B5: "#d9f0ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const TR = [C.T0, C.T1, C.T2, C.T3];
  const WR = [C.W0, C.W1, C.W2, C.W3];
  const BR = [C.B0, C.B1, C.B2, C.B3, C.B4];

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    // 斜めに滑る艶やかな釉薬ホワイトハイライト（主帯＋追従細帯）
    const glide = (t / P) * 110 - 24;
    const glide2 = glide - 11;

    part(() => {
      const x0 = 10, y0 = 9, size = 46;
      const cx = x0 + size / 2, cy = y0 + size / 2;

      // 1. 厚みのある素焼きテラコッタ側面（右下へ覗く立体の焼き物感）
      for (let y = y0 + 2; y <= y0 + size + 3; y++) {
        for (let x = x0 + 2; x <= x0 + size + 3; x++) {
          const inRight = x > x0 + size - 1 && y >= y0 + 3;
          const inBottom = y > y0 + size - 1 && x >= x0 + 3;
          if (!inRight && !inBottom) continue;
          const grit = ((x * 11 + y * 19) % 13 === 0) ? -0.15 : 0;
          const l = (inBottom && !inRight) ? 0.34 : 0.48;
          px(x, y, pick(TR, l + grit, x, y, 0.22));
        }
      }

      // 2. 真っ白な正方形の陶器面（コバルトブルーの伝統星花アズレージョ文様）
      for (let y = y0; y < y0 + size; y++) {
        for (let x = x0; x < x0 + size; x++) {
          const lx = x - x0, ly = y - y0;
          // わずかに丸めたタイルの四隅
          if ((lx === 0 || lx === size - 1) && (ly === 0 || ly === size - 1)) continue;

          const u = (x - cx) / (size / 2); // -1..1
          const v = (y - cy) / (size / 2);
          const au = Math.abs(u), av = Math.abs(v);
          const r = Math.hypot(u, v);
          const ang = Math.atan2(v, u);

          // 釉薬の上を斜めに滑る白ハイライト判定
          const diag = (lx + ly);
          const mainSheen = Math.abs(diag - glide) < 4.5;
          const thinSheen = Math.abs(diag - glide2) < 1.6;
          const sheenBoost = mainSheen ? 0.42 : (thinSheen ? 0.32 : 0);

          // 4辺の伝統枠ボーダーと四隅アラベスク
          const borderEdge = au > 0.89 || av > 0.89;
          const dotBorder = (Math.abs(au - 0.81) < 0.045 || Math.abs(av - 0.81) < 0.045) && (((lx + ly) % 3) === 0);
          const cornerArc = Math.hypot(au - 1.0, av - 1.0);
          const cornerMotif = cornerArc > 0.24 && cornerArc < 0.36;
          const cornerDot = cornerArc < 0.16;

          // 中央の8弁コバルト星花メダリオン
          const petal8 = 0.56 + 0.21 * Math.cos(ang * 8);
          const starOuter = r < petal8 && r > 0.34;
          const starCore = r < 0.22 + 0.09 * Math.cos(ang * 4 + Math.PI / 4);
          const innerRing = Math.abs(r - 0.32) < 0.045;
          // 4方向の菱形花びら
          const crossPetal = Math.min(au, av) < 0.15 * (1 - Math.max(au, av) * 0.45) && r > 0.34 && r < 0.80;
          // 4斜め方向の矢尻リーフ
          const diagLeaf = Math.abs(au - av) < 0.10 * (1 - r * 0.4) && r > 0.34 && r < 0.82;

          // 陶器釉薬の丸み陰影
          const dome = 0.65 - 0.22 * u - 0.22 * v - 0.12 * r * r;
          let col;
          if (mainSheen && (au < 0.92 && av < 0.92)) {
            col = C.W3;
          } else if (thinSheen && (au < 0.94 && av < 0.94)) {
            col = C.B5;
          } else if (borderEdge || cornerMotif || innerRing) {
            col = pick(BR, dome * 0.8 + sheenBoost, x, y, 0.18);
          } else if (cornerDot || starCore) {
            // 中央星花の芯を明るい水色〜濃紺で美しく塗り分け
            if (r < 0.08) col = C.W3;
            else if (r < 0.16) col = pick(BR, 0.85, x, y, 0.1);
            else col = pick(BR, 0.35 + sheenBoost, x, y, 0.16);
          } else if (dotBorder || crossPetal || diagLeaf) {
            const vein = Math.min(au, av) < 0.04 || Math.abs(au - av) < 0.03;
            col = vein ? C.B4 : pick(BR, 0.48 + sheenBoost - r * 0.15, x, y, 0.18);
          } else if (starOuter) {
            // 花弁の縁を濃紺・内側を鮮やかなコバルトブルー
            const rim = petal8 - r < 0.065;
            col = rim ? C.B0 : pick(BR, 0.56 + (petal8 - r) * 1.4 + sheenBoost, x, y, 0.18);
          } else {
            // 艶やかな白磁面
            col = pick(WR, dome + 0.14 + sheenBoost, x, y, 0.18);
          }
          px(x, y, col);
        }
      }
      // 縁の艶やかな左上リムハイライト
      for (let i = x0 + 2; i < x0 + size - 3; i++) px(i, y0, C.W3);
      for (let j = y0 + 2; j < y0 + size - 3; j++) px(x0, j, C.W3);
    }, C.K, 1);

    // 釉薬の上で交互にきらめく星光
    const sp = (at, x, y) => {
      const k = (t - at + P) % P;
      if (k < 10) {
        const r = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][k];
        if (r > 0) {
          part(() => {
            for (let i = -r; i <= r; i++) {
              px(x + i, y, Math.abs(i) < r ? C.W3 : C.B4);
              px(x, y + i, Math.abs(i) < r ? C.W3 : C.B4);
            }
          }, C.K, 1);
        }
      }
    };
    sp(8, 22, 19);
    sp(30, 44, 42);
    // わずかな周期サイン波で縁に微小きらめき
    if (Math.sin(ph) > 0.7) px(12, 11, C.W3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glazed_azulejo_tile_16bit;
},
function(){
const riverside_boatbuilder_shed_16bit = (() => {
  // 木舟が覗く川辺の造船小屋 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    R0: "#1f2b3d", R1: "#334966", R2: "#4f6f91", R3: "#7ca0c4", R4: "#b5d2ed",
    W0: "#3d2417", W1: "#664028", W2: "#91603b", W3: "#bd8958", W4: "#e3b784",
    B0: "#54260d", B1: "#8c4514", B2: "#cc701f", B3: "#f5a642", B4: "#ffe08c",
    S0: "#363c4a", S1: "#5e677a", S2: "#8f98ab", S3: "#c7ced9",
    A0: "#1d5d7a", A1: "#3694ba", A2: "#82d4f0",
    G0: "#f08a1d", G1: "#ffc947", G2: "#fff09c", G3: "#ffffff",
    D0: "#1c1317",
    M0: "#386b2b", M1: "#60a63a"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn);
  }
  function poly(p, fn) {
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const RR = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const WR = [C.W0, C.W1, C.W2, C.W3, C.W4];
  const BR = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const SR = [C.S0, C.S1, C.S2, C.S3];

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const vaneCos = Math.cos(ph); // 屋根の風見がくるりと回転

    // 1. 川辺の石積みの土台とわずかな水面きらめき
    part(() => {
      // 小屋の下を囲う石積み基礎
      rect(12, 51, 44, 7, (x, y) => {
        const brick = (y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0) ? -0.32 : 0;
        const moss = (y === 51 && (x < 17 || x > 50)) ? 1 : 0;
        if (moss) return (x % 2) ? C.M1 : C.M0;
        return pick(SR, 0.54 - (y - 51) * 0.06 + brick, x, y, 0.2);
      });
      // 手前の小さな桟橋スロープ＆川波ライン（背景ではなく建物足元の細部）
      poly([[22, 54], [46, 54], [49, 60], [19, 60]], (x, y) => pick(WR, 0.58 - (y - 54) * 0.06 + ((y % 2) ? 0.06 : -0.05), x, y, 0.16));
      for (let x = 14; x <= 54; x++) {
        if (x > 20 && x < 48) continue;
        const wave = Math.sin(x * 0.6 + ph * 2) > 0.35;
        px(x, 58, wave ? C.A2 : C.A1);
        px(x, 59, C.A0);
      }
    }, C.K, 1);

    // 2. 板張りの作業小屋本体＋大きな開き戸＋内部の暗がり
    part(() => {
      // 小屋壁面（縦板張りの温かい木壁）
      poly([[15, 29], [53, 29], [53, 52], [15, 52]], (x, y) => {
        const seam = (x % 4 === 0) ? -0.22 : 0.04;
        const eave = (y < 32) ? -0.2 : 0;
        return pick(WR, 0.56 + seam + eave - (x - 15) * 0.004, x, y, 0.2);
      });
      // 三角の切妻上部
      poly([[34, 16], [53, 30], [15, 30]], (x, y) => {
        const seam = (x % 4 === 0) ? -0.2 : 0.05;
        return pick(WR, 0.54 + seam, x, y, 0.18);
      });
      // 大きく開いた作業戸口（奥は温かく灯る暗い作業空間）
      rect(22, 33, 24, 19, (x, y) => {
        const d = Math.hypot((x - 34) / 14, (y - 36) / 16);
        if (d < 0.72 + glow * 0.12) return pick([C.B0, C.B1, C.B2], (1 - d) * (0.55 + glow * 0.25), x, y, 0.2);
        return C.D0;
      });
      // 左右に大きく開かれた木製の両開き扉（斜め外向き＋X筋交い）
      // 左扉
      poly([[13, 34], [22, 33], [22, 52], [13, 51]], (x, y) => {
        const frame = x <= 14 || x >= 21 || y <= 34 || y >= 51;
        return pick(WR, frame ? 0.36 : 0.62 - (x % 3 === 0 ? 0.15 : 0), x, y, 0.16);
      });
      line(14, 35, 21, 50, C.W0);
      // 右扉
      poly([[46, 33], [55, 34], [55, 51], [46, 52]], (x, y) => {
        const frame = x <= 47 || x >= 54 || y <= 34 || y >= 51;
        return pick(WR, frame ? 0.32 : 0.54 - (x % 3 === 0 ? 0.15 : 0), x, y, 0.16);
      });
      line(54, 35, 47, 50, C.W0);
      // 扉の小さな鉄ヒンジ金具
      px(21, 37, C.S2); px(21, 47, C.S2);
      px(47, 37, C.S2); px(47, 47, C.S2);
    }, C.K, 1);

    // 3. 戸口から顔を覗かせる作りかけの飴色木舟！
    part(() => {
      // 木製作業台（船支え架台）
      rect(24, 51, 3, 4, C.W0);
      rect(41, 51, 3, 4, C.W0);
      // 大きく丸みのある飴色木舟の側面と船縁（手前へ迫る立体カーブ）
      poly([[23, 43], [45, 43], [43, 52], [34, 55], [25, 52]], (x, y) => {
        const u = (x - 34) / 11;
        const plank = (y % 2 === 0) ? 0.1 : -0.06;
        // 船の内側（暗い木胴＆横肋骨）
        if (y < 46 + (1 - Math.abs(u)) * 1.5) {
          const rib = Math.abs(x - 34) === 4 || Math.abs(x - 34) === 8;
          return rib ? C.B2 : C.B0;
        }
        const lit = 0.68 - Math.abs(u) * 0.25 + glow * 0.12 - (y - 46) * 0.04 + plank;
        return pick(BR, Math.max(0.18, Math.min(0.98, lit)), x, y, 0.16);
      });
      // 手前中央に突き出す鮮やかな木舟の舳先（船首材）
      poly([[34, 39], [37, 45], [34, 55], [31, 45]], (x, y) => {
        const lit = x <= 34 ? 0.78 + glow * 0.12 : 0.42;
        return pick(BR, Math.min(0.98, lit - (y - 39) * 0.02), x, y, 0.1);
      });
      // 船縁の手摺ガンネルハイライト
      line(23, 43, 34, 39, C.B4);
      line(45, 43, 34, 39, C.B3);
      line(34, 40, 34, 54, C.B4);
      // 船側へ当たる作業灯の温かな光筋
      px(30, 47, C.G2); px(31, 48, C.G2);
      px(38, 47, C.G1);
    }, C.K, 1);

    // 4. 青灰色の傾斜スレート板屋根（重なり瓦の立体質感）
    part(() => {
      poly([[34, 13], [59, 30], [56, 33], [34, 18], [12, 33], [9, 30]], (x, y) => {
        const dist = Math.abs(x - 34) / 25;
        const row = Math.floor((y - 13) / 3);
        const shingle = ((y - 13) % 3 === 2 || (x + row * 3) % 6 === 0) ? -0.22 : 0.08;
        const leftLit = x < 34 ? 0.16 : -0.1;
        return pick(RR, 0.56 + leftLit + shingle - dist * 0.1, x, y, 0.18);
      });
      // 棟の笠木キャップと左上ハイライト
      line(10, 30, 34, 13, C.R4);
      oval(34, 14, 2.2, 1.5, () => C.R3);
      // 切妻の小丸窓（作業明かりがぽっと灯る）
      oval(34, 23, 2.8, 2.8, (x, y, u, v) => Math.hypot(u, v) < 0.72 ? (glow > 0.45 ? C.G2 : C.G1) : C.W0);
    }, C.K, 1);

    // 5. 軒先に吊るされた温かな作業灯（小さく揺れて光輪を放つ）
    const swing = Math.round(Math.sin(ph) * 1.1);
    const lx = 34 + swing, ly = 32;
    part(() => {
      line(34, 28, lx, ly - 2, C.S0);
      oval(lx, ly + 1, 3.2 + glow * 0.6, 3.2 + glow * 0.6, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.45) return C.G3;
        if (d < 0.75) return C.G2;
        return C.G1;
      });
      rect(lx - 1, ly - 2, 3, 1, C.S1);
    }, C.K, 1);

    // 6. 屋根頂の風見（くるりと向きが変わる金属矢）
    part(() => {
      line(34, 12, 34, 8, C.S2);
      const half = Math.max(1, Math.round(Math.abs(vaneCos) * 6.5));
      line(34 - half, 9, 34 + half, 9, C.B3);
      if (vaneCos >= 0) {
        px(34 + half, 8, C.G2); px(34 + half, 10, C.G2);
        px(34 - half, 8, C.S3);
      } else {
        px(34 - half, 8, C.G2); px(34 - half, 10, C.G2);
        px(34 + half, 8, C.S3);
      }
      oval(34, 8, 1.2, 1.2, () => C.G2);
    }, C.K, 1);

    // 戸口の脇の木くず＆ロープ巻き
    part(() => {
      oval(20, 52, 2.2, 1.4, () => C.W4);
      oval(48, 52, 2.4, 1.5, () => C.W3);
    }, C.K, 1);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return riverside_boatbuilder_shed_16bit;
},
function(){
const mercury_liquid_splash_fx_16bit = (() => {
  // 銀の水滴が王冠状に弾ける金属波 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    M0: "#242d42", M1: "#3e4e6e", M2: "#63789c", M3: "#8ea6c7", M4: "#bacfe8", M5: "#dfecfc", M6: "#ffffff",
    C0: "#7fc2f7", C1: "#c7bdff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const MR = [C.M0, C.M1, C.M2, C.M3, C.M4, C.M5, C.M6];

  function drawDrop(x, y, r) {
    if (r < 0.75) return;
    part(() => {
      oval(x, y, r, r * 1.05, (px0, py0, u, v) => {
        const d2 = u * u + v * v;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const horizon = Math.abs(v - 0.12) < 0.2 ? -0.32 : 0;
        const lit = 0.44 + 0.56 * (-0.42 * u - 0.52 * v + 0.65 * z) + horizon;
        if (u < -0.1 && v < -0.15 && d2 < 0.5) return C.M6;
        if (v > 0.35 && u > 0.1) return C.C0;
        return pick(MR, Math.max(0.06, Math.min(0.98, lit)), px0, py0, 0.14);
      });
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const flare = 1.0 + Math.sin(ph) * 0.12;
    const cx = 34, baseY = 48;

    // 1. 広がる鏡銀の水たまり＋同心波紋
    part(() => {
      oval(cx, baseY + 1, 22.5 * flare, 7.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        const ring = Math.sin(r * 13 - ph * 2);
        const horizon = v < -0.15 ? 0.14 : -0.12;
        const lit = 0.52 + ring * 0.24 - u * 0.15 + horizon;
        if (r > 0.86 && v > 0.12) return C.M0;
        if (ring > 0.7 && r < 0.82) return v < 0 ? C.M6 : C.C0;
        return pick(MR, Math.max(0.06, Math.min(0.98, lit)), x, y, 0.16);
      });
    }, C.K, 1);

    // 2. 王冠の内壁（凹んだ鏡のボウル奥面：濃い鋼色＆波打つ外広がりの縁）
    part(() => {
      for (let y = 26; y <= baseY - 2; y++) {
        const h = (baseY - 2 - y) / 20; // 0(底)..1(上縁)
        const halfW = (11.5 + Math.pow(h, 1.35) * 12.0) * flare;
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const u = (x - cx) / halfW; // -1..1
          const backArc = Math.sin(u * Math.PI * 0.5);
          // 奥の王冠リムが滑らかな弧を描いて尖る
          const wave = Math.pow(Math.abs(Math.sin(u * 4.5 + ph * 0.25)), 1.6);
          const rimY = 30.5 - wave * 8.5 + backArc * backArc * 0.5 + (1 - Math.cos(u * 1.4)) * 2.5;
          if (y < rimY) continue;
          const rimDist = y - rimY;
          const lit = 0.18 + 0.34 * (1 - h * 0.3) - u * 0.2 + (rimDist < 2.2 ? 0.38 : 0);
          if (rimDist < 1.6) px(x, y, u < 0 ? C.M6 : C.M4);
          else px(x, y, pick(MR, Math.max(0.05, Math.min(0.86, lit)), x, y, 0.18));
        }
      }
    }, C.K, 1);

    // 3. 王冠の外壁・手前の連続した金属冠（外へ優美に反り返るスカラップ冠）
    part(() => {
      for (let y = 24; y <= baseY + 4; y++) {
        const h = Math.max(0, (baseY + 4 - y) / 26); // 0(下)..1(上)
        const halfW = (14.0 + Math.pow(h, 1.55) * 11.5) * flare;
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const u = (x - cx) / halfW;
          // 5つの滑らかな王冠の谷と反り返る鋭い峰（手前側は中心が少し低くて内が見える！）
          const spike = Math.pow(Math.abs(Math.cos(u * Math.PI * 2.0)), 2.2);
          const dip = Math.cos(u * 1.35) * 3.8; // 中央が低く左右が高く外へ跳ねる！
          const rimY = 34.5 + dip - spike * 11.5 * flare + Math.sin(ph + u * 3) * 0.8;
          if (y < rimY) continue;
          const edge = y - rimY;
          // 鏡面クローム特有のシャープな明暗バンド（空白＋濃い地平線＋銀灰反射）
          const band = Math.sin((y - 36) * 0.34 - u * 1.1) * 0.26;
          const curve = Math.cos(u * 1.35);
          const lit = 0.56 + 0.32 * curve + band - u * 0.14;
          if (edge < 1.8) px(x, y, C.M6);
          else if (u > -0.45 && u < -0.1 && edge < 9) px(x, y, C.M6);
          else if (u > 0.38 && y > 38) px(x, y, C.C0);
          else if (u < -0.58 && y > 39) px(x, y, C.C1);
          else if (Math.abs(y - (40 + u * 2.5)) < 1.7) px(x, y, C.M1); // 鏡の地平反射帯
          else px(x, y, pick(MR, Math.max(0.08, Math.min(0.98, lit)), x, y, 0.16));
        }
      }
      // 冠の先端にぷっくり結ぶ銀の水玉
      const tips = [
        [-21.5, 25], [-12.0, 23.5], [0, 27], [12.0, 23.5], [21.5, 25]
      ];
      for (let i = 0; i < tips.length; i++) {
        const [tx, ty] = tips[i];
        const wobble = Math.sin(ph + i * 1.1) * 0.8;
        oval(cx + tx * flare, ty + wobble, 2.2, 2.2, (x, y, u, v) => (u < 0 && v < 0) ? C.M6 : C.M4);
      }
    }, C.K, 1);

    // 4. 王冠の外側・上空へ弾け飛ぶ鏡の銀滴
    const drops = [
      { bx: -20, by: 23, vx: -6, vy: -10, r: 3.0, off: 0 },
      { bx: -12, by: 20, vx: -4, vy: -13, r: 3.2, off: 12 },
      { bx: 0,   by: 19, vx: 0,  vy: -12, r: 3.5, off: 24 },
      { bx: 12,  by: 20, vx: 4,  vy: -13, r: 3.2, off: 36 },
      { bx: 20,  by: 23, vx: 6,  vy: -10, r: 3.0, off: 18 },
      { bx: -6,  by: 17, vx: -3, vy: -9,  r: 2.3, off: 30 },
      { bx: 6,   by: 17, vx: 3,  vy: -9,  r: 2.3, off: 6 }
    ];
    for (const d of drops) {
      const k = ((t + d.off) % P) / P;
      const dx = cx + d.bx * flare + d.vx * k;
      const dy = d.by + d.vy * k + 15 * k * k;
      const rad = d.r * (1 - k * 0.55);
      if (dy > 8 && dy < 40) drawDrop(dx, dy, rad);
    }

    // 5. 鏡の銀光を放つ星キラッ
    const sp = (at, x, y) => {
      const k = (t - at + P) % P;
      if (k < 10) {
        const r = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][k];
        if (r > 0) {
          part(() => {
            for (let i = -r; i <= r; i++) {
              px(x + i, y, Math.abs(i) < r ? C.M6 : C.C0);
              px(x, y + i, Math.abs(i) < r ? C.M6 : C.C0);
            }
          }, C.K, 1);
        }
      }
    };
    sp(4, 18, 22);
    sp(22, 48, 20);
    sp(38, 34, 43);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mercury_liquid_splash_fx_16bit;
},
function(){
const crystal_lattice_cube_16bit = (() => {
  // 球と棒で組んだ食塩の結晶格子 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    V0: "#36125c", V1: "#63229e", V2: "#9945d9", V3: "#cf87ff", V4: "#f3dbff",
    G0: "#0d4727", G1: "#1a8042", G2: "#39c25b", G3: "#8af28c", G4: "#dbffda",
    S0: "#364459", S1: "#697e9c", S2: "#a8bdd6", S3: "#edf5ff",
    Y0: "#ffe866", Y1: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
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
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const VR = [C.V0, C.V1, C.V2, C.V3, C.V4];
  const GR = [C.G0, C.G1, C.G2, C.G3, C.G4];
  const SR = [C.S0, C.S1, C.S2, C.S3];

  // 食塩結晶の交互立方体ノード（紫と緑がすべての辺で交互に並ぶ8球＋12棒）
  const NODES = [];
  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        const kind = ((x + 1) / 2 + (y + 1) / 2 + (z + 1) / 2) % 2; // 0: 紫, 1: 緑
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
    // 結晶格子全体がゆっくり傾き、奥行きのある光沢が巡る
    const yaw = 0.62 + Math.sin(ph) * 0.42;
    const pitch = 0.48 + Math.cos(ph) * 0.24;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    // 光源も緩やかに巡らせて玉ごとの光沢移動を強調
    const lx = -0.45 + Math.cos(ph) * 0.28;
    const ly = -0.58 + Math.sin(ph) * 0.14;
    const lz = 0.68;

    const half = 12.1;
    const pts = NODES.map((n) => {
      const x0 = n.x * half, y0 = n.y * half, z0 = n.z * half;
      const x1 = x0 * cy - z0 * sy;
      const z1 = x0 * sy + z0 * cy;
      const y2 = y0 * cp - z1 * sp;
      const z2 = y0 * sp + z1 * cp;
      const persp = 112 / (112 - z2 * 0.85);
      return {
        sx: 34 + x1 * persp,
        sy: 34 + y2 * persp,
        z: z2,
        persp,
        kind: n.kind
      };
    });

    // 棒と球をすべて奥から手前へ Z ソートして立体描画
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
        const depthDim = Math.max(-0.22, Math.min(0.18, it.z / 26 * 0.22));
        const r = 1.9 * ((a.persp + b.persp) / 2);
        part(() => {
          cap(a.sx, a.sy, b.sx, b.sy, r, r, (x, y, s, ux, uy, nz) => {
            const lit = 0.42 + 0.45 * nz - 0.35 * ux - 0.35 * uy + depthDim;
            return pick(SR, Math.max(0.08, Math.min(0.98, lit)), x, y, 0.14);
          });
        }, C.K, 1);
      } else {
        const p = pts[it.i];
        const ramp = p.kind === 0 ? VR : GR;
        const baseR = p.kind === 0 ? 5.7 : 6.5; // Cl-（緑）と Na+（紫）の気持ちいいサイズ差
        const rad = baseR * p.persp;
        const depthDim = Math.max(-0.2, Math.min(0.16, p.z / 24 * 0.18));
        part(() => {
          oval(p.sx, p.sy, rad, rad, (x, y, u, v) => {
            const d2 = u * u + v * v;
            const z = Math.sqrt(Math.max(0, 1 - d2));
            const ndotl = Math.max(0, u * lx + v * ly + z * lz);
            const lit = 0.22 + 0.78 * ndotl + depthDim;
            // つややかな分子モデルの玉ハイライト
            const hx = u - lx * 0.65, hy = v - ly * 0.65;
            if (hx * hx + hy * hy < 0.085 && z > 0.5) return ramp[4];
            return pick(ramp, Math.max(0.06, Math.min(0.98, lit)), x, y, 0.18);
          });
          // 反対側リムのわずかな照り返し
          px(p.sx + rad * 0.45, p.sy + rad * 0.45, ramp[3]);
        }, C.K, 1);
      }
    }

    // 巡る光沢の小さな結晶きらめき星
    const spark = (at, nodeIdx) => {
      const k = (t - at + P) % P;
      if (k < 10) {
        const r = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][k];
        if (r > 0) {
          const sx = pts[nodeIdx].sx - 3, sy = pts[nodeIdx].sy - 3;
          part(() => {
            for (let i = -r; i <= r; i++) {
              px(sx + i, sy, Math.abs(i) < r ? C.Y1 : C.Y0);
              px(sx, sy + i, Math.abs(i) < r ? C.Y1 : C.Y0);
            }
          }, C.K, 1);
        }
      }
    };
    spark(6, 0);
    spark(28, 7);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crystal_lattice_cube_16bit;
}
]);
