window.pixelBatch("7431-hi",[
function(){
const enamel_badge_compass_rose_hi = (() => {
  // 八芒星が輝く七宝羅針盤バッジ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#151124"), outG: rgb("#422b0b"),
    W: rgb("#ffffff"),
    gold: R("#3d2508", "#613e0d", "#875a16", "#b07921", "#d49d31", "#ecc14f", "#fae07e", "#fff2b3", "#fffce0"),
    navy: R("#070f29", "#0c183d", "#122457", "#193373", "#244794", "#3661b5", "#5182d6", "#7aa8f0"),
    enam: R("#8f9bb8", "#b3bdd6", "#d2daeb", "#e8edf7", "#f7f9fc", "#fffdf5"),
    ruby: R("#590f1e", "#871729", "#b82438", "#de3c4b", "#f5676c", "#ffa6a6")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.22) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), c);
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD, edgeL) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = temp[i - N] ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    if (r >= 4) {
      px(cx - 1, cy - 1, col); px(cx + 1, cy - 1, col);
      px(cx - 1, cy + 1, col); px(cx + 1, cy + 1, col);
    }
    endPart(P.outD, P.outG);
  }

  const CX = 82, CY = 80;
  const R_OUT = 63.0, R_BEZ = 55.2, R_FIL1 = 52.0, R_TICK = 47.0, R_FIL2 = 44.5;

  // 外側の金ベゼル厚み・刻みリング・白七宝目盛りリングをキャッシュ
  const staticRim = new Uint32Array(N * N);
  const dialMask = new Uint8Array(N * N);
  {
    main.fill(0);
    beginPart();
    // バッジ下側の立体厚み
    for (let y = 14; y <= 152; y++) {
      for (let x = 14; x <= 150; x++) {
        const dx = x - CX, dy = y - (CY + 5.2);
        const d = Math.hypot(dx, dy);
        if (d <= R_OUT && d >= 40) {
          const ang = Math.atan2(y - CY, dx);
          const l = 0.22 + 0.36 * Math.cos(ang - 2.35);
          px(x, y, pick(P.gold, l, x, y, 0.22));
        }
      }
    }
    // メインの金ベゼル＆白七宝目盛りリング
    for (let y = 14; y <= 148; y++) {
      for (let x = 14; x <= 148; x++) {
        const dx = x - CX, dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d > R_OUT) continue;
        const ang = Math.atan2(dy, dx);
        const light = 0.48 - 0.34 * (dx / R_OUT) - 0.36 * (dy / R_OUT);
        if (d > R_BEZ) {
          // 精密なコインエッジ刻み模様
          const milled = Math.sin(ang * 36) > 0.25 ? 0.10 : -0.10;
          const dome = Math.sin(((d - R_BEZ) / (R_OUT - R_BEZ)) * Math.PI) * 0.16;
          const rimDark = d > R_OUT - 1.8 ? -0.22 : 0;
          px(x, y, pick(P.gold, light + milled + dome + rimDark, x, y, 0.22));
        } else if (d > R_FIL1) {
          px(x, y, d > R_FIL1 + 1.4 ? P.gold[1] : P.gold[4]);
        } else if (d > R_TICK) {
          // 白七宝の目盛りリング（32分割ティック＋4方位ゴールド）
          const fine = Math.abs(Math.sin(ang * 16)) < 0.09;
          const major = Math.abs(Math.sin(ang * 4)) < 0.11;
          const card = Math.abs(Math.sin(ang * 2)) < 0.06;
          if (card) px(x, y, P.gold[5]);
          else if (major) px(x, y, P.navy[1]);
          else if (fine && d > R_TICK + 1.6) px(x, y, P.navy[2]);
          else px(x, y, pick(P.enam, 0.62 - (dx + dy) * 0.006, x, y, 0.2));
        } else if (d > R_FIL2) {
          px(x, y, pick(P.gold, light + 0.14, x, y, 0.18));
        } else {
          dialMask[y * N + x] = 1;
          px(x, y, P.navy[1]);
        }
      }
    }
    // 北の赤い七宝三角形
    poly([[CX, CY - 55.2], [CX - 7.8, CY - 46.8], [CX + 7.8, CY - 46.8]], (x, y) => {
      return pick(P.ruby, 0.72 - (x - CX) * 0.05 - (y - (CY - 55)) * 0.03, x, y, 0.15);
    });
    line(CX, CY - 55.2, CX - 7.8, CY - 46.8, P.gold[6]);
    line(CX, CY - 55.2, CX + 7.8, CY - 46.8, P.gold[5]);
    // 東西南の小さな金鋲ドット
    for (const [bx, by] of [[CX + 49.5, CY], [CX, CY + 49.5], [CX - 49.5, CY]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) {
          px(Math.round(bx + dx), Math.round(by + dy), dx + dy < -1 ? P.gold[8] : dx + dy > 1 ? P.gold[1] : P.gold[5]);
        }
      }
    }
    // 金縁上左の鋭い光沢アーク
    for (let i = 0; i < 42; i++) {
      const a = Math.PI * 1.03 + i * 0.025;
      const rx = CX + Math.cos(a) * 59.0, ry = CY + Math.sin(a) * 59.0;
      px(Math.round(rx), Math.round(ry), i < 30 ? P.gold[8] : P.gold[6]);
      px(Math.round(rx), Math.round(ry + 1), P.gold[6]);
    }
    endPart(P.outD, P.outG);
    staticRim.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sweep = -72 + (f / 48) * 168;

    main.set(staticRim);
    cur = main;

    // 深い紺色の七宝盤面（艶やかな光沢の帯＋同心円金線）
    for (let y = 34; y <= 126; y++) {
      for (let x = 36; x <= 128; x++) {
        const i = y * N + x;
        if (!dialMask[i]) continue;
        const dx = x - CX, dy = y - CY;
        const d = Math.hypot(dx, dy);
        const radDome = (1 - d / R_FIL2) * 0.28;
        const diag = dx * 0.78 + dy * 0.62;
        const gloss = Math.exp(-Math.pow((diag - sweep) / 9.5, 2)) * 0.44;
        const gloss2 = Math.exp(-Math.pow((diag - sweep + 44) / 6.0, 2)) * 0.16;
        let col = pick(P.navy, 0.14 + radDome + gloss + gloss2, x, y, 0.28);
        if (Math.abs(d - 34.5) < 0.75 || Math.abs(d - 22.0) < 0.6) {
          col = P.gold[3 + (gloss > 0.2 ? 3 : 0)];
        }
        main[i] = col;
      }
    }

    // 八芒星・4本の斜め小星（金切子 NE, SE, SW, NW）
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      const tipX = CX + Math.cos(a) * 35.5, tipY = CY + Math.sin(a) * 35.5;
      const s1X = CX + Math.cos(a - Math.PI / 4) * 9.0, s1Y = CY + Math.sin(a - Math.PI / 4) * 9.0;
      const s2X = CX + Math.cos(a + Math.PI / 4) * 9.0, s2Y = CY + Math.sin(a + Math.PI / 4) * 9.0;
      poly([[CX, CY], [tipX, tipY], [s1X, s1Y]], (x, y) => {
        const d = Math.hypot(x - CX, y - CY) / 35.5;
        return pick(P.gold, 0.78 - d * 0.16, x, y, 0.15);
      });
      poly([[CX, CY], [tipX, tipY], [s2X, s2Y]], (x, y) => {
        const d = Math.hypot(x - CX, y - CY) / 35.5;
        return pick(P.gold, 0.42 - d * 0.14, x, y, 0.15);
      });
      line(CX, CY, tipX, tipY, P.gold[7]);
    }

    // 八芒星・4本の大星（N, E, S, W 白七宝×ロイヤルブルー切子）
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 2;
      const tipX = CX + Math.cos(a) * 44.0, tipY = CY + Math.sin(a) * 44.0;
      const s1X = CX + Math.cos(a - Math.PI / 4) * 11.8, s1Y = CY + Math.sin(a - Math.PI / 4) * 11.8;
      const s2X = CX + Math.cos(a + Math.PI / 4) * 11.8, s2Y = CY + Math.sin(a + Math.PI / 4) * 11.8;
      poly([[CX, CY], [tipX, tipY], [s1X, s1Y]], (x, y) => {
        const d = Math.hypot(x - CX, y - CY) / 44.0;
        return pick(P.enam, (i === 0 ? 0.96 : 0.84) - d * 0.22, x, y, 0.18);
      });
      poly([[CX, CY], [tipX, tipY], [s2X, s2Y]], (x, y) => {
        const d = Math.hypot(x - CX, y - CY) / 44.0;
        return pick(P.navy, 0.62 - d * 0.22, x, y, 0.22);
      });
      // 繊細な七宝仕切りの金線
      line(CX, CY, tipX, tipY, P.gold[6]);
      line(s1X, s1Y, tipX, tipY, P.gold[5]);
      line(s2X, s2Y, tipX, tipY, P.gold[3]);
    }

    // 左右へ揺れる黄金＆ルビーの羅針盤針
    const na = -Math.PI / 2 + Math.sin(ph) * 0.24 + Math.sin(ph * 3) * 0.045;
    const nx = Math.cos(na), ny = Math.sin(na);
    const pxv = -ny, pyv = nx;
    // 北半針（艶やかな赤七宝×明るい金）
    poly([[CX + nx * 39.0, CY + ny * 39.0], [CX + pxv * 7.2, CY + pyv * 7.2], [CX, CY]], (x, y) => {
      const d = Math.hypot(x - CX, y - CY) / 39.0;
      return pick(P.ruby, 0.68 - d * 0.14, x, y, 0.15);
    });
    poly([[CX + nx * 39.0, CY + ny * 39.0], [CX - pxv * 7.2, CY - pyv * 7.2], [CX, CY]], (x, y) => {
      const d = Math.hypot(x - CX, y - CY) / 39.0;
      return pick(P.gold, 0.86 - d * 0.16, x, y, 0.15);
    });
    // 南半針（アンティーク金二面）
    poly([[CX - nx * 34.0, CY - ny * 34.0], [CX + pxv * 6.8, CY + pyv * 6.8], [CX, CY]], P.gold[3]);
    poly([[CX - nx * 34.0, CY - ny * 34.0], [CX - pxv * 6.8, CY - pyv * 6.8], [CX, CY]], P.gold[6]);
    // 針の稜線ハイライト
    line(CX - nx * 34.0, CY - ny * 34.0, CX + nx * 39.0, CY + ny * 39.0, P.gold[8]);

    // 中央のドーム金鋲ピン
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 7.2) {
          const z = Math.sqrt(Math.max(0, 1 - (d / 7.2) * (d / 7.2)));
          px(CX + dx, CY + dy, pick(P.gold, 0.16 + 0.72 * z - 0.25 * (dx / 7.2) - 0.25 * (dy / 7.2), CX + dx, CY + dy, 0.15));
        }
      }
    }
    px(CX - 2, CY - 2, P.W);
    px(CX - 1, CY - 2, P.gold[8]);

    // 八芒星の先端が順番にきらめく
    const active = Math.floor(f / 6) % 8;
    const sub = f % 6;
    const rads = [0, 3, 6, 5, 3, 0][sub];
    if (rads > 0) {
      const a = -Math.PI / 2 + active * Math.PI / 4;
      const len = active % 2 === 0 ? 44.0 : 35.5;
      sparkle(CX + Math.cos(a) * len, CY + Math.sin(a) * len, rads, P.gold[7]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return enamel_badge_compass_rose_hi;
},
function(){
const harbor_net_mending_loft_hi = (() => {
  // 漁網が干された港の赤い網小屋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#1e1421"), outN: rgb("#0f2b24"),
    W: rgb("#fffdf2"),
    red: R("#4a1216", "#66191e", "#872326", "#a82d2d", "#c43b37", "#dc5146", "#ee6f5d"),
    trim: R("#8c96ab", "#b5bfd4", "#d9e0f0", "#f2f6ff", "#ffffff"),
    slate: R("#171c2b", "#232a40", "#313b57", "#425073", "#586a94", "#7487b3"),
    glow: R("#364566", "#d9982b", "#f2bb44", "#ffdd70", "#fff4b0"),
    wood: R("#2b1912", "#42271b", "#5c3825", "#7a4d33", "#9c6745", "#bf855c"),
    net: R("#0b2620", "#123d32", "#1a5946", "#25785c", "#359c75", "#4fc293", "#7ce0b2", "#b3f5d4"),
    cork: R("#8c3f14", "#ba5c20", "#e38332", "#ffb457", "#ffe099"),
    rope: R("#9c7c4e", "#c2a16e", "#e0c594", "#f5e3be")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.24) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = x + i, yy = y + j;
      px(xx, yy, typeof fn === "function" ? fn(xx, yy, i, j) : fn);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, thick = 1) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const xx = Math.round(x0 + (x1 - x0) * t), yy = Math.round(y0 + (y1 - y0) * t);
      if (thick <= 1) px(xx, yy, c);
      else rect(xx, yy, thick, thick, c);
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 静的な桟橋・赤い港小屋・木製乾燥枠をキャッシュ
  const staticHouse = new Uint32Array(N * N);
  {
    main.fill(0);
    // 桟橋と木杭
    beginPart();
    rect(15, 128, 132, 7, (x, y, i, j) => {
      const seam = (i % 14 === 0) ? -0.18 : 0;
      const lit = j === 0 ? 0.92 : j === 1 ? 0.72 : j > 5 ? 0.14 : 0.48;
      return pick(P.wood, lit + seam + (hash2(x, y) - 0.5) * 0.06, x, y, 0.22);
    });
    for (const px0 of [24, 53, 82, 111, 136]) {
      rect(px0, 135, 7, 10, (x, y, i, j) => {
        const l = i < 2 ? 0.62 : i > 4 ? 0.12 : 0.36;
        return pick(P.wood, l - j * 0.02 + (hash2(x, y) - 0.5) * 0.05, x, y, 0.2);
      });
    }
    endPart(P.outD);

    // 赤い木造2階建て港小屋
    beginPart();
    // 正面の赤い板壁（縦張り羽目板の陰影と風合い）
    poly([[24, 58], [59, 25], [94, 58], [94, 128], [24, 128]], (x, y) => {
      const board = (x % 7 === 0);
      const grain = (hash2(x, y >> 2) - 0.5) * 0.08;
      let lum = 0.58 - (x - 24) * 0.0042 - (y > 95 ? 0.06 : 0) + grain;
      if (y < 52) lum += 0.08;
      if (board) lum -= 0.26;
      else if (x % 7 === 1) lum += 0.09;
      return pick(P.red, lum, x, y, 0.22);
    });
    // 白い縦コーナーボード・横帯トリム
    rect(24, 58, 5, 70, (x, y, i) => pick(P.trim, 0.88 - i * 0.09, x, y, 0.15));
    rect(89, 58, 5, 70, (x, y, i) => pick(P.trim, 0.52 - i * 0.07, x, y, 0.15));
    rect(24, 89, 70, 5, (x, y, i, j) => pick(P.trim, j === 0 ? 0.96 : j === 4 ? 0.28 : 0.68, x, y, 0.15));
    // 2階床下のわずかな落ち影
    rect(29, 94, 60, 2, P.red[0]);

    // 切妻スレート屋根（重なる瓦の段と左右の色差）
    poly([[14, 60], [59, 19], [104, 60], [97, 63], [59, 28], [21, 63]], (x, y) => {
      const row = Math.floor(y / 6);
      const localY = y % 6;
      const offset = (row & 1) * 4;
      const tileEdge = ((x + offset) % 9 === 0) ? -0.14 : 0;
      let lum = (x < 59 ? 0.66 : 0.34) + tileEdge + (hash2(x, row) - 0.5) * 0.06;
      if (localY === 0) lum -= 0.28;
      else if (localY === 1) lum += 0.14;
      return pick(P.slate, lum, x, y, 0.2);
    });
    // 白い破風板（斜めエッジ）
    line(19, 62, 59, 25, P.trim[4], 2);
    line(21, 63, 59, 28, P.trim[2], 1);
    line(98, 62, 59, 25, P.trim[3], 2);
    line(96, 63, 59, 28, P.trim[1], 1);
    // 棟梁キャップ
    rect(57, 19, 5, 4, P.slate[5]);
    // 煙突フラグポール
    rect(82, 23, 3, 18, (x, y, i) => pick(P.wood, 0.65 - i * 0.2, x, y, 0.1));

    // 2階の白い積み出し扉＆温かい灯り窓
    rect(47, 54, 24, 28, (x, y, i, j) => pick(P.trim, i < 3 || j < 2 ? 0.92 : 0.64, x, y, 0.15));
    rect(50, 57, 18, 22, P.red[1]);
    rect(52, 59, 14, 18, (x, y, i, j) => pick(P.glow, 0.85 - (i * 0.02 + j * 0.028), x, y, 0.2));
    // 格子枠
    rect(58, 59, 2, 18, P.trim[3]);
    rect(52, 67, 14, 2, P.trim[3]);
    // 1階の木製扉（左）と灯り窓（右）
    rect(34, 99, 21, 29, (x, y, i, j) => pick(P.trim, i < 2 || j < 2 ? 0.88 : 0.56, x, y, 0.12));
    rect(37, 102, 15, 26, (x, y, i, j) => {
      const seam = (i % 5 === 0) ? -0.22 : 0;
      return pick(P.wood, 0.52 - j * 0.008 + seam, x, y, 0.2);
    });
    // ドアノブ＆金具
    rect(48, 114, 2, 3, P.cork[3]);
    px(48, 114, P.W);
    // 1階の格子窓
    rect(63, 101, 20, 17, (x, y, i, j) => pick(P.trim, i < 2 || j < 2 ? 0.95 : 0.60, x, y, 0.12));
    rect(66, 104, 14, 11, (x, y, i, j) => pick(P.glow, 0.92 - (i * 0.025 + j * 0.03), x, y, 0.2));
    rect(72, 104, 2, 11, P.trim[3]);
    rect(66, 109, 14, 2, P.trim[3]);
    // 窓台
    rect(61, 118, 24, 3, (x, y, i, j) => pick(P.trim, j === 0 ? 0.92 : 0.35, x, y, 0.1));

    // 小屋脇に巻いたロープ（左端アクセント）
    rect(16, 118, 9, 10, (x, y, i, j) => {
      const coil = (j % 3 === 0) ? -0.22 : 0.15;
      return pick(P.rope, 0.55 - i * 0.03 + coil, x, y, 0.2);
    });
    endPart(P.outD);

    // 漁網干し木枠
    beginPart();
    rect(94, 62, 46, 5, (x, y, i, j) => pick(P.wood, j === 0 ? 0.90 : j === 4 ? 0.18 : 0.56, x, y, 0.18));
    rect(135, 62, 5, 66, (x, y, i) => pick(P.wood, i === 0 ? 0.72 : i === 4 ? 0.15 : 0.42, x, y, 0.18));
    line(94, 80, 108, 66, P.wood[2], 3);
    line(94, 79, 108, 65, P.wood[4], 1);
    endPart(P.outD);

    staticHouse.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(staticHouse);

    // 軒先滑車の揺れるロープ
    beginPart();
    rect(57, 36, 5, 6, P.wood[2]);
    const sw = Math.sin(ph) * 2.4;
    line(59, 42, 59 + sw, 51, P.rope[2], 2);
    px(Math.round(59 + sw), 52, P.rope[3]);
    endPart(P.outD);

    // 屋根の上でたなびく赤い風向旗
    beginPart();
    for (let dx = 0; dx <= 12; dx++) {
      const t = dx / 12;
      const fy = 24 + Math.sin(ph * 2.0 - t * 3.0) * (1.0 + t * 2.5);
      const h = Math.max(1, Math.round(5 - t * 3.5));
      for (let j = 0; j < h; j++) {
        px(85 + dx, Math.round(fy + j), pick(P.red, 0.75 - j * 0.18 + Math.sin(t * 5 - ph * 2) * 0.15, dx, j, 0.15));
      }
    }
    endPart(P.outD);

    // 海風に吹かれて大きくふわりと揺れる緑の漁網！
    beginPart();
    const topY = 67, netH = 51;
    for (let row = 0; row <= netH; row++) {
      const t = row / netH;
      const billow = Math.sin(ph - t * 2.2) * (2.6 + t * 11.5) + t * 4.5;
      const leftX = 95.0 + billow * 0.60;
      const rightX = 136.5 + billow * 0.85 - t * 3.2;
      const y = topY + row;
      const span = Math.max(10, rightX - leftX);
      const fold = Math.sin(t * 5.2 - ph);
      for (let x = Math.round(leftX); x <= Math.round(rightX); x++) {
        const u = (x - leftX) / span;
        const shiftedX = x - billow * 0.72;
        const cell1 = Math.abs((((shiftedX + row) % 8) + 8) % 8);
        const cell2 = Math.abs((((shiftedX - row) % 8) + 8) % 8);
        const isBorder = (row === 0 || row === 1 || row >= netH - 1 || x <= leftX + 1.2 || x >= rightX - 1.2);
        const isKnot = (cell1 <= 1 && cell2 <= 1);
        const isThread = (cell1 < 1.2 || cell2 < 1.2);
        if (isBorder || isKnot || isThread) {
          const lit = 0.56 + 0.30 * Math.sin(u * Math.PI * 3.0 + ph) - t * 0.18 + fold * 0.14;
          if (isBorder && row <= 1) px(x, y, P.rope[row === 0 ? 3 : 1]);
          else if (isBorder) px(x, y, P.net[1]);
          else if (isKnot) px(x, y, pick(P.net, lit + 0.25, x, y, 0.15));
          else px(x, y, pick(P.net, lit, x, y, 0.2));
        } else if ((row + x) % 2 === 0 && t > 0.08 && t < 0.94) {
          // 網の重なり奥影（立体的なひだ）
          if (Math.sin(u * Math.PI * 2.5 + ph - 0.5) > 0.32) px(x, y, P.net[0]);
        }
      }
    }
    // 上ロープのオレンジ色コルク浮き（4個）
    for (const fx of [102, 112, 122, 132]) {
      const fy = 67 + Math.sin(ph + fx * 0.12) * 0.8;
      rect(fx - 2, Math.round(fy - 1), 5, 3, (x, y, i, j) => {
        return pick(P.cork, 0.88 - j * 0.28 - i * 0.08, x, y, 0.15);
      });
    }
    endPart(P.outN);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_net_mending_loft_hi;
},
function(){
const domino_bridge_cascade_hi = (() => {
  // アーチ橋を渡る虹色ドミノ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#211424"),
    W: rgb("#ffffff"),
    wood: R("#2b170e", "#452516", "#66381f", "#8a4e28", "#ab6635", "#cc8248", "#e3a164", "#f5c488"),
    stone: R("#2e3040", "#45495e", "#5e647d", "#7a819e", "#9aa1bd", "#bfc5db")
  };
  const RAINBOW = [
    R("#6b1124", "#9e1e36", "#d93246", "#f25763", "#ff9ca1"), // 赤
    R("#782808", "#ad4411", "#e86c1e", "#fa9638", "#ffcb85"), // 橙
    R("#7a5505", "#ad7f0a", "#e6b41c", "#fadc43", "#fff49e"), // 黄
    R("#134f24", "#1d7a36", "#30ad4f", "#5fd674", "#a8f7b2"), // 緑
    R("#094359", "#106c8c", "#1ba0cc", "#57cdf0", "#a6ebff"), // 水色
    R("#122163", "#1e3799", "#3459d9", "#698cf5", "#afc4ff"), // 青
    R("#381261", "#5b2199", "#873ede", "#b574f5", "#deb8ff")  // 紫
  ];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.22) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = x + i, yy = y + j;
      px(xx, yy, typeof fn === "function" ? fn(xx, yy, i, j) : fn);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bridgeY(x) {
    const u = (x - 82) / 56;
    return 82 + u * u * 25.0;
  }
  function bridgeSlope(x) {
    return (2 * (x - 82) / (56 * 56)) * 25.0;
  }
  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }
  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    endPart(P.outD);
  }

  // 木製の小さなアーチ橋と石台橋脚を事前描画してキャッシュ
  const staticBridge = new Uint32Array(N * N);
  {
    main.fill(0);
    beginPart();
    // 左右の石台橋脚（切石の目地付き）
    for (const [bx, isLeft] of [[21, true], [126, false]]) {
      rect(bx, 106, 17, 27, (x, y, i, j) => {
        const row = Math.floor(j / 7);
        const mortY = (j % 7 === 0);
        const mortX = ((i + (row & 1) * 5) % 9 === 0);
        let l = isLeft ? (0.68 - i * 0.025) : (0.52 - i * 0.03);
        if (j < 4) l += 0.25;
        if (mortY || mortX) l -= 0.34;
        return pick(P.stone, l, x, y, 0.22);
      });
    }
    // 橋下の木製縦格子サポート（抜け感と奥行き）
    for (let x = 40; x <= 124; x += 14) {
      const ty = bridgeY(x) + 7;
      const u = (x - 82) / 56;
      const by = 99 + u * u * 36;
      for (let y = Math.round(ty); y <= Math.round(by); y++) {
        px(x, y, P.wood[1]);
        px(x + 1, y, P.wood[3]);
        px(x + 2, y, P.wood[4]);
        px(x + 3, y, P.wood[2]);
      }
    }
    // アーチ橋の側面デッキ
    for (let x = 23; x <= 141; x++) {
      const topY = bridgeY(x);
      const u = (x - 82) / 56;
      const archBot = 99 + u * u * 36;
      const botY = (x < 36 || x > 128) ? 116 : archBot;
      for (let y = Math.round(topY); y <= Math.min(132, Math.round(botY)); y++) {
        const dy = y - topY;
        const grain = Math.sin(x * 0.14 + dy * 0.4) * 0.05;
        const seam = (x % 11 === 0 && dy > 4) ? -0.18 : 0;
        let lum = 0.62 - dy * 0.022 + grain + seam;
        if (dy < 3.0) lum = 0.92 - dy * 0.08;
        else if (y > botY - 4.0) lum = 0.18;
        px(x, y, pick(P.wood, lum, x, y, 0.2));
      }
    }
    // 左右の擬宝珠手すりポスト
    for (const px0 of [25, 138]) {
      const py0 = Math.round(bridgeY(px0));
      rect(px0 - 3, py0 - 12, 7, 13, (x, y, i) => pick(P.wood, i < 2 ? 0.78 : i > 4 ? 0.20 : 0.48, x, y, 0.15));
      rect(px0 - 4, py0 - 15, 9, 4, (x, y, i, j) => pick(P.wood, j === 0 ? 0.96 : 0.56, x, y, 0.15));
      px(px0 - 1, py0 - 17, P.wood[7]);
      px(px0, py0 - 17, P.wood[7]);
      px(px0 + 1, py0 - 17, P.wood[6]);
      px(px0, py0 - 18, P.wood[7]);
    }
    endPart(P.outD);
    staticBridge.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // 7枚の虹色ドミノ牌（左から右へパタパタ倒れ波→起き上がり波）
    for (let i = 0; i < 7; i++) {
      const dx = 41 + i * 13.6;
      const by = bridgeY(dx);
      const slopeAng = Math.atan(bridgeSlope(dx));

      const fallStart = i * 3.1;
      const riseStart = 30 + i * 1.9;
      let tilt = 0, glow = 0;
      if (f >= fallStart && f < riseStart) {
        const k = (f - fallStart) / 6.0;
        tilt = easeOutCubic(k) * 0.94;
        if (k < 1.2) glow = 1 - Math.abs(k - 0.5) / 0.7;
      } else if (f >= riseStart) {
        const k = (f - riseStart) / 5.0;
        tilt = (1 - easeOutCubic(k)) * 0.94;
      }
      if (i === 6 && tilt > 0.85) tilt = 1.0;

      const ang = slopeAng * 0.4 + tilt;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const rot = (u, v) => [dx + u * ca - v * sa, by - 2 + u * sa + v * ca];
      const pal = RAINBOW[i];

      beginPart();
      const h = 34, w = 9.8, sideW = 3.6;
      // 側面厚み（立体）
      poly([rot(-w * 0.5 - sideW, 0), rot(-w * 0.5, 0), rot(-w * 0.5, -h), rot(-w * 0.5 - sideW, -h)], (x, y) => {
        return pick(pal, 0.20, x, y, 0.15);
      });
      // 正面ドミノ牌面（つややかな光沢グラデ）
      poly([rot(-w * 0.5, 0), rot(w * 0.5, 0), rot(w * 0.5, -h), rot(-w * 0.5, -h)], (x, y) => {
        const dx0 = (x - dx) * ca + (y - by) * sa;
        const dy0 = -(x - dx) * sa + (y - by) * ca;
        const lit = 0.54 + (-dy0 / h) * 0.22 - (dx0 / w) * 0.18 + (glow > 0.35 ? 0.28 : 0);
        return pick(pal, lit, x, y, 0.18);
      });
      // 上縁の艶ハイライト面
      poly([rot(-w * 0.5, -h), rot(w * 0.5, -h), rot(w * 0.5, -h + 4.8), rot(-w * 0.5, -h + 4.8)], glow > 0.35 ? P.W : pal[4]);
      // ドミノの白い区切り線＆目（くっきり丸く）
      const midL = rot(-w * 0.34, -h * 0.5), midR = rot(w * 0.34, -h * 0.5);
      px(Math.round(midL[0]), Math.round(midL[1]), P.W);
      px(Math.round(midR[0]), Math.round(midR[1]), P.W);
      px(Math.round((midL[0] + midR[0]) * 0.5), Math.round((midL[1] + midR[1]) * 0.5), P.W);
      for (const pipY of [-h * 0.74, -h * 0.26]) {
        const pp = rot(0, pipY);
        const px0 = Math.round(pp[0]), py0 = Math.round(pp[1]);
        px(px0, py0, P.W); px(px0 + 1, py0, P.W);
        px(px0, py0 + 1, P.W); px(px0 + 1, py0 + 1, pal[4]);
      }
      endPart(P.outD);

      // 倒れた瞬間に虹色の光の粒子が弾ける！
      if (glow > 0.2) {
        const sp = rot(0, -h - 6 - glow * 5);
        sparkle(sp[0], sp[1], 3 + glow * 3, pal[4]);
      }
    }

    // 橋本体を手前に合成（ドミノの足元が綺麗に接地）
    for (let i = 0; i < N * N; i++) {
      if (staticBridge[i]) main[i] = staticBridge[i];
    }

    // 橋を渡る虹色の光の波
    if (f < 32) {
      const waveX = 34 + (f / 32) * 96;
      const ci = clamp(Math.floor((waveX - 34) / 14), 0, 6);
      const wy = bridgeY(waveX) - 44;
      sparkle(waveX, wy, 4, RAINBOW[ci][4]);
      px(Math.round(waveX - 6), Math.round(wy + 3), RAINBOW[ci][3]);
      px(Math.round(waveX + 6), Math.round(wy + 3), RAINBOW[ci][3]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return domino_bridge_cascade_hi;
},
function(){
const optical_fiber_bend_lab_hi = (() => {
  // 曲がった管を光が進む全反射実験　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#131221"), outG: rgb("#1e2e47"),
    W: rgb("#ffffff"),
    metal: R("#1b1f2e", "#2b3147", "#3f4763", "#586385", "#7682a6", "#9aa6c7", "#c4cde6", "#ebf0fc"),
    glass: R("#2b496b", "#466e96", "#6898c2", "#8fbfe3", "#b8dff7", "#dbf2ff", "#f2fbff"),
    laser: R("#590b1d", "#941430", "#d12142", "#f53b57", "#ff6b7d", "#ffa8b0", "#ffe0e3")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.22) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = x + i, yy = y + j;
      px(xx, yy, typeof fn === "function" ? fn(xx, yy, i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, c, rad = 1) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = x0 + (x1 - x0) * t, fy = y0 + (y1 - y0) * t;
      if (rad <= 0.6) px(Math.round(fx), Math.round(fy), c);
      else {
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) px(Math.round(fx + dx), Math.round(fy + dy), c);
        }
      }
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    endPart(P.outD);
  }

  // 大きな透明アクリル管の幾何（アーチ中心 82,110 / 内半径 36 / 外半径 63）
  const CX = 82, CY = 110, RIN = 36, ROUT = 63;
  // 管内壁をジグザグ全反射する7回バウンス経路
  const bouncePts = [
    [32.5, 110],
    [24.5, 84.8],
    [53.0, 86.2],
    [56.5, 52.8],
    [82.0, 73.5],
    [107.5, 52.8],
    [111.0, 86.2],
    [139.5, 84.8],
    [131.5, 110]
  ];
  const segLens = [];
  let totalLen = 0;
  for (let i = 0; i < bouncePts.length - 1; i++) {
    const L = Math.hypot(bouncePts[i + 1][0] - bouncePts[i][0], bouncePts[i + 1][1] - bouncePts[i][1]);
    segLens.push(L);
    totalLen += L;
  }
  function samplePath(s) {
    let rem = s;
    for (let i = 0; i < segLens.length; i++) {
      if (rem <= segLens[i] || i === segLens.length - 1) {
        const t = clamp(rem / segLens[i], 0, 1);
        return [
          bouncePts[i][0] + (bouncePts[i + 1][0] - bouncePts[i][0]) * t,
          bouncePts[i][1] + (bouncePts[i + 1][1] - bouncePts[i][1]) * t
        ];
      }
      rem -= segLens[i];
    }
    return bouncePts[0];
  }

  // 実験台ベース＋透明アクリル管＋常時ガイドビームを初期化時にキャッシュ
  const staticApparatus = new Uint32Array(N * N);
  {
    main.fill(0);
    // 金属ベース＆光源・受光器
    beginPart();
    rect(15, 127, 134, 9, (x, y, i, j) => {
      const bolt = ((i === 8 || i === 126) && j >= 3 && j <= 5) ? 0.25 : 0;
      const lit = j === 0 ? 0.90 : j === 1 ? 0.72 : j > 6 ? 0.14 : 0.36;
      return pick(P.metal, lit + bolt, x, y, 0.2);
    });
    // 左：レーザー光源ボックス
    rect(17, 105, 34, 22, (x, y, i, j) => {
      let l = j === 0 ? 0.92 : j === 1 ? 0.76 : j > 17 ? 0.18 : 0.44;
      if (i < 2) l += 0.15;
      if (i > 31) l -= 0.18;
      return pick(P.metal, l, x, y, 0.18);
    });
    // 赤い電源LEDと放熱スリット
    rect(23, 112, 7, 7, (x, y, i, j) => pick(P.laser, 0.85 - i * 0.08 - j * 0.08, x, y, 0.1));
    px(24, 113, P.W);
    for (let k = 0; k < 3; k++) rect(35, 111 + k * 4, 10, 2, P.metal[0]);
    // 右：受光ディテクタボックス
    rect(113, 105, 34, 22, (x, y, i, j) => {
      let l = j === 0 ? 0.92 : j === 1 ? 0.76 : j > 17 ? 0.18 : 0.44;
      if (i < 2) l += 0.14;
      if (i > 31) l -= 0.18;
      return pick(P.metal, l, x, y, 0.18);
    });
    rect(120, 112, 20, 7, P.metal[0]);
    endPart(P.outD);

    // 大きく弧を描く透明アクリル管
    beginPart();
    for (let y = 44; y <= 110; y++) {
      for (let x = 16; x <= 148; x++) {
        const d = Math.hypot(x - CX, y - CY);
        if (d < RIN || d > ROUT) continue;
        const u = (d - RIN) / (ROUT - RIN);
        let lum = 0.25;
        if (u < 0.10 || u > 0.90) lum = 0.76;
        else if (u > 0.68 && u < 0.81) lum = 0.96;
        else if (u < 0.24) lum = 0.54;
        else if (y < 68 && Math.abs(x - CX) < 28 && u > 0.40 && u < 0.58) lum = 0.52;
        else lum = 0.18 + Math.sin(u * Math.PI) * 0.14;
        px(x, y, pick(P.glass, lum, x, y, 0.2));
      }
    }
    // 管を支える金属クランプカラー2箇所
    for (const ang of [Math.PI * 1.18, Math.PI * 1.82]) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let r = RIN - 2; r <= ROUT + 2; r += 0.5) {
        for (let w = -2.2; w <= 2.2; w += 0.6) {
          const rx = Math.round(CX + ca * r - sa * w);
          const ry = Math.round(CY + sa * r + ca * w);
          px(rx, ry, pick(P.metal, w < 0 ? 0.82 : 0.34, rx, ry, 0.15));
        }
      }
    }
    // 外壁上縁の鋭い白いガラス艶アーク
    for (let a = 192; a <= 348; a += 1.5) {
      if (a > 246 && a < 294) continue;
      const rad = a * Math.PI / 180;
      px(Math.round(CX + Math.cos(rad) * (ROUT - 3.0)), Math.round(CY + Math.sin(rad) * (ROUT - 3.0)), P.W);
      px(Math.round(CX + Math.cos(rad) * (ROUT - 4.0)), Math.round(CY + Math.sin(rad) * (ROUT - 4.0)), P.glass[5]);
    }
    // 常時灯る赤いジグザグ全反射ビーム
    for (let i = 0; i < bouncePts.length - 1; i++) {
      line(bouncePts[i][0], bouncePts[i][1], bouncePts[i + 1][0], bouncePts[i + 1][1], P.laser[2], 2.2);
      line(bouncePts[i][0], bouncePts[i][1], bouncePts[i + 1][0], bouncePts[i + 1][1], P.laser[4], 0.9);
    }
    endPart(P.outD);

    staticApparatus.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const prog = (f / 48) * (totalLen + 48);
    main.set(staticApparatus);
    cur = main;

    // 駆け抜ける高輝度フォトン粒子＆光の尾
    for (let k = 0; k < 44; k++) {
      const sp = prog - k * 1.45;
      if (sp < 0 || sp > totalLen) continue;
      const [gx, gy] = samplePath(sp);
      if (k < 5) {
        line(gx, gy, gx, gy, P.laser[5], 3.2);
        line(gx, gy, gx, gy, P.W, 1.8);
      } else if (k < 16) {
        line(gx, gy, gx, gy, P.laser[4], 2.2);
        px(Math.round(gx), Math.round(gy), P.laser[6]);
      } else if (k < 30) {
        line(gx, gy, gx, gy, P.laser[3], 1.4);
      } else {
        px(Math.round(gx), Math.round(gy), P.laser[2]);
      }
    }

    // 各全反射ポイントで光が当たった瞬間の閃光
    let acc = 0;
    for (let i = 1; i < bouncePts.length - 1; i++) {
      acc += segLens[i - 1];
      const dist = Math.abs(prog - acc);
      if (dist < 18) {
        const [bx, by] = bouncePts[i];
        const r = dist < 7 ? 6 : 3;
        for (let k = -r; k <= r; k++) {
          px(Math.round(bx + k), Math.round(by), Math.abs(k) <= 1 ? P.W : P.laser[5]);
          px(Math.round(bx), Math.round(by + k), Math.abs(k) <= 1 ? P.W : P.laser[5]);
        }
      }
    }

    // 受光器のレベルメーターが到達時に点灯
    const lit = (prog > totalLen - 14 && prog < totalLen + 26);
    rect(122, 114, 16, 3, lit ? P.laser[4] : P.laser[0]);
    if (lit) rect(124, 114, 12, 1, P.W);

    // 入射口＆出射口の発光
    px(32, 108, P.laser[6]); px(33, 108, P.W);
    if (prog > totalLen - 10 && prog < totalLen + 28) {
      sparkle(131, 108, 6, P.laser[4]);
    }

    // アクリル上空の小さな閃き
    const tStar = (f + 12) % 48;
    if (tStar < 10) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][tStar];
      if (r > 0) sparkle(82, 40, r, P.glass[6]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return optical_fiber_bend_lab_hi;
},
function(){
const lighthouse_lens_polisher_hi = (() => {
  // 水晶レンズを磨く白服の灯台技師　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#1b1729"),
    W: rgb("#ffffff"),
    crys: R("#21577a", "#3278a1", "#4b9ec7", "#73c2e6", "#a3e0fa", "#ccf2ff", "#e8fbff", "#fffef2"),
    brass: R("#422a0a", "#6b4712", "#99691c", "#c7912c", "#e8ba48", "#fae078", "#fff5b8"),
    unif: R("#7c8aa6", "#a1b0cc", "#c7d3eb", "#e3eaf7", "#f5f8ff", "#ffffff"),
    navy: R("#101933", "#192952", "#263d75", "#3b599e"),
    skin: R("#ba7a63", "#d9987d", "#f0b79c", "#fad0b9", "#ffe6d4"),
    pink: rgb("#f58b99"),
    hair: R("#291b17", "#422d26", "#614438"),
    cloth: R("#2a6ea1", "#4694c9", "#72bce8", "#abe0fc", "#dcf5ff")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.22) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = x + i, yy = y + j;
      px(xx, yy, typeof fn === "function" ? fn(xx, yy, i, j) : fn);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    if (r >= 5) {
      px(cx - 1, cy - 1, P.W); px(cx + 1, cy - 1, P.W);
      px(cx - 1, cy + 1, col); px(cx + 1, cy + 1, col);
    }
    endPart(P.outD);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const rub = Math.sin(ph * 2.0);
    const clothY = 74 + rub * 16.0;
    const clothX = 87 + Math.cos(ph * 2.0) * 3.4;
    const lean = Math.round(rub * 1.8);
    const blink = (f >= 40 && f <= 42);
    main.fill(0);

    // 大きな段々水晶レンズ（フレネルプリズム光学部）
    beginPart();
    const LCX = 115;
    // 真鍮の回転台座と冠
    rect(90, 120, 50, 11, (x, y, i, j) => pick(P.brass, (j < 2 ? 0.92 : j > 8 ? 0.20 : 0.56) - (i - 16) * 0.008, x, y, 0.2));
    rect(85, 131, 60, 12, (x, y, i, j) => pick(P.brass, (j < 3 ? 0.78 : j > 9 ? 0.14 : 0.42) - (i - 18) * 0.008, x, y, 0.2));
    for (const rx of [90, 102, 115, 128, 140]) px(rx, 136, P.brass[6]);
    oval(LCX, 27, 17, 6.2, (x, y, u, v) => pick(P.brass, 0.62 - v * 0.35 - u * 0.25, x, y, 0.18));
    rect(112, 18, 6, 8, (x, y, i) => pick(P.brass, 0.85 - i * 0.14, x, y, 0.15));

    // 段々水晶フレネルプリズム（上下8段＋ブルズアイ中央環）
    for (let y = 30; y <= 120; y++) {
      const t = (y - 30) / 90;
      const hw = 18.0 + Math.sin(t * Math.PI) * 12.6;
      const near = Math.exp(-Math.pow((y - clothY) / 10.5, 2));
      const ring = ((y - 30) % 11);
      for (let x = Math.round(LCX - hw); x <= Math.round(LCX + hw); x++) {
        const u = (x - LCX) / hw;
        const isStrut = (Math.abs(u) < 0.075 || Math.abs(Math.abs(u) - 0.60) < 0.055);
        if (isStrut && y > 33 && y < 117) {
          px(x, y, pick(P.brass, u < 0 ? 0.82 : 0.36, x, y, 0.15));
        } else {
          let lum = 0.44 - u * 0.24;
          if (ring < 2) lum += 0.34;
          else if (ring < 4) lum += 0.14;
          else if (ring >= 9) lum -= 0.26;
          if (near > 0.42 && u < 0.55) lum += near * 0.52;
          const bull = Math.hypot((x - LCX) * 0.88, y - 75);
          if (bull < 11.0) {
            lum = 0.86 + near * 0.2 - bull * 0.015;
          } else if (Math.abs(bull - 14.2) < 1.7) {
            lum = 0.82;
          } else if (Math.abs(bull - 17.5) < 1.2) {
            lum = 0.22;
          }
          px(x, y, pick(P.crys, lum, x, y, 0.2));
        }
      }
    }
    // 左面の鋭い水晶ハイライト縦筋
    for (let y = 38; y <= 112; y++) {
      const t = (y - 30) / 90;
      const hw = 18.0 + Math.sin(t * Math.PI) * 12.6;
      if ((y - 30) % 11 < 8) {
        const hx = Math.round(LCX - hw + 5.2);
        px(hx, y, P.W);
        px(hx + 1, y, P.crys[6]);
      }
    }
    endPart(P.outD);

    // 白服の灯台技師（左側）
    beginPart();
    // 紺ズボン＆黒靴
    rect(34, 117, 13, 19, (x, y, i) => pick(P.navy, 0.62 - i * 0.04, x, y, 0.18));
    rect(50, 117, 13, 19, (x, y, i) => pick(P.navy, 0.34 - i * 0.03, x, y, 0.18));
    rect(31, 136, 17, 7, (x, y, i, j) => j < 2 ? P.navy[1] : P.outD);
    rect(50, 136, 17, 7, (x, y, i, j) => j < 2 ? P.navy[0] : P.outD);
    px(35, 138, P.navy[3]); px(36, 138, P.navy[3]);

    // 白い制服ジャケット（立体的な陰影・前傾）
    const bx = 49 + lean * 0.5;
    oval(bx, 94, 19.5, 24.0, (x, y, u, v) => {
      return pick(P.unif, 0.78 - u * 0.36 - v * 0.16, x, y, 0.22);
    });
    rect(Math.round(bx - 15), 108, 30, 11, (x, y, i) => pick(P.unif, 0.72 - i * 0.015, x, y, 0.18));
    // 制服ベルトと真鍮バックル
    rect(Math.round(bx - 15), 114, 30, 4, (x, y, i, j) => pick(P.navy, j === 0 ? 0.55 : 0.16, x, y, 0.12));
    rect(Math.round(bx + 1), 114, 5, 4, (x, y, i, j) => (i === 0 || j === 0) ? P.brass[6] : P.brass[3]);
    // 紺の肩章（エポレット）＆金ライン
    rect(Math.round(bx - 17), 75, 10, 5, (x, y, i, j) => j === 0 ? P.brass[5] : P.navy[2]);
    rect(Math.round(bx + 4), 75, 10, 5, (x, y, i, j) => j === 0 ? P.brass[4] : P.navy[1]);
    // 襟元タイ＆前立て金ボタン
    for (const by of [85, 95, 105]) {
      rect(Math.round(bx + 2), by, 3, 3, (x, y, i, j) => i + j === 0 ? P.brass[6] : P.brass[4]);
    }
    // 顔（笑顔の横向き）
    const hx = 51 + lean;
    oval(hx, 58, 14.8, 14.0, (x, y, u, v) => {
      return pick(P.skin, 0.74 - u * 0.12 - v * 0.28 + (u < -0.4 ? -0.18 : 0), x, y, 0.22);
    });
    // 茶髪のもみあげ
    oval(hx - 12, 54, 4.8, 8.2, (x, y, u, v) => pick(P.hair, 0.55 - v * 0.25 - u * 0.2, x, y, 0.18));
    // 目（まばたき対応）・ほっぺ・笑顔口
    if (blink) {
      rect(hx + 4, 58, 7, 2, P.outD);
    } else {
      rect(hx + 6, 53, 5, 7, P.outD);
      rect(hx + 6, 53, 2, 2, P.W);
      px(hx + 9, 58, P.unif[1]);
    }
    oval(hx + 4, 63, 3.6, 2.0, P.pink);
    px(hx + 9, 65, P.skin[0]); px(hx + 10, 65, P.skin[0]); px(hx + 11, 64, P.skin[0]);

    // 白い制帽・紺の鉢巻・金帽章・つば
    oval(hx - 1, 40, 18.2, 9.2, (x, y, u, v) => pick(P.unif, 0.88 - v * 0.36 - u * 0.22, x, y, 0.2));
    rect(hx - 15, 45, 31, 5, (x, y, i) => pick(P.navy, 0.65 - i * 0.015, x, y, 0.15));
    rect(hx - 5, 45, 9, 3, (x, y, i, j) => j === 0 ? P.brass[6] : P.brass[4]);
    oval(hx + 9, 49, 12, 3.2, (x, y, u, v) => pick(P.navy, 0.35 - v * 0.35, x, y, 0.15));
    endPart(P.outD);

    // レンズへ伸びる白い袖腕と柔らかな水色の磨き布
    beginPart();
    for (let t = 0; t <= 18; t++) {
      const k = t / 18;
      const ax = 58 + (clothX - 62) * k;
      const ay = 83 + (clothY - 83) * k;
      oval(ax, ay, 6.4, 5.8, (x, y, u, v) => pick(P.unif, 0.82 - v * 0.32, x, y, 0.18));
    }
    oval(clothX - 4, clothY, 5.4, 4.8, (x, y, u, v) => pick(P.skin, 0.72 - v * 0.28, x, y, 0.18));
    // ふわりと丸まった水色の磨き布
    oval(clothX + 4, clothY, 9.5, 7.8, (x, y, u, v) => {
      const fold = Math.sin(u * 4.5 + v * 3.0) * 0.08;
      return pick(P.cloth, 0.64 - u * 0.22 - v * 0.32 + fold, x, y, 0.2);
    });
    px(Math.round(clothX + 2), Math.round(clothY - 3), P.W);
    endPart(P.outD);

    // 磨くたびに水晶レンズがまぶしくきらりと輝く！
    const s1 = (f + 4) % 24;
    if (s1 < 10) {
      const r = [0, 3, 6, 9, 7, 5, 3, 2, 0, 0][s1];
      if (r > 0) sparkle(114, Math.round(clothY - 6), r, P.brass[6]);
    }
    const s2 = (f + 16) % 24;
    if (s2 < 9) {
      const r = [0, 2, 5, 7, 5, 3, 2, 0, 0][s2];
      if (r > 0) sparkle(132, 52 + (f < 24 ? 0 : 28), r, P.crys[6]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lighthouse_lens_polisher_hi;
},
function(){
const sailor_peacoat_double_hi = (() => {
  // 金ボタン二列の紺色ピーコート　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#0d0d1c"), outN: rgb("#161f3d"),
    W: rgb("#ffffff"),
    wool: R("#0c1229", "#131e40", "#1b2b59", "#243a73", "#304b8f", "#3e5fa8", "#5076c4", "#6b91db"),
    lin: R("#171524", "#27243b", "#393554"),
    shirt: R("#adb6cc", "#d3daeb", "#f0f4fc", "#ffffff"),
    gold: R("#3d2508", "#613d0e", "#8a5a17", "#b87d21", "#e0a932", "#f5cd58", "#ffea8f", "#fffbe0")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.25) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function woolTex(x, y, base) {
    // 重厚なメルトンウール斜め織り（ツイル感）
    const twill = (((x + y) % 4) === 0 ? 0.045 : -0.02);
    return pick(P.wool, base + twill, x, y, 0.34);
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), c);
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 彫り込み錨モチーフ付きの黄金ボタン
  function anchorButton(cx, cy, lit) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.3) continue;
        let l = 0.52 - (dx * 0.08 + dy * 0.08) + lit * 0.42;
        if (d > 4.2) l -= 0.24;
        else if (d > 3.1 && d <= 4.2 && dx + dy < 0) l += 0.18;
        px(cx + dx, cy + dy, pick(P.gold, l, cx + dx, cy + dy, 0.12));
      }
    }
    // 浮き彫り錨（シャンク・横棒・弧状フック）
    if (lit < 0.72) {
      for (let k = -2; k <= 2; k++) px(cx, cy + k, P.gold[1]);
      px(cx - 1, cy - 1, P.gold[1]); px(cx + 1, cy - 1, P.gold[1]);
      px(cx - 2, cy + 1, P.gold[2]); px(cx - 1, cy + 2, P.gold[2]);
      px(cx + 2, cy + 1, P.gold[2]); px(cx + 1, cy + 2, P.gold[2]);
      px(cx - 2, cy - 2, P.gold[7]);
    } else {
      px(cx - 1, cy - 1, P.W); px(cx, cy - 1, P.W);
      px(cx - 1, cy, P.W);
    }
  }

  function sparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : P.gold[6]);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : P.gold[6]);
    }
    endPart(P.outD);
  }

  const BTN_ROWS = [74, 91, 108, 125];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.5;
    const sheenX = 28 + (f / 48) * 124;
    main.fill(0);

    // 左右の厚手ウール袖
    beginPart();
    // 左袖
    poly([[46, 36], [30, 50], [17, 109], [36, 114], [50, 64]], (x, y) => {
      const s = (x - 20) / 28;
      const sh = Math.exp(-Math.pow((x - sheenX) / 14, 2)) * 0.22;
      return woolTex(x, y, 0.56 - s * 0.20 - (y > 95 ? 0.10 : 0) + sh);
    });
    // 左袖口カフス＆金飾りボタン
    poly([[19, 101], [38, 106], [36, 114], [17, 109]], (x, y) => woolTex(x, y, y < 107 ? 0.64 : 0.26));
    px(25, 106, P.gold[6]); px(26, 106, P.gold[5]); px(25, 107, P.gold[3]);
    px(32, 108, P.gold[5]); px(33, 108, P.gold[4]);

    // 右袖
    poly([[118, 36], [134, 50], [147, 109], [128, 114], [114, 64]], (x, y) => {
      const s = (144 - x) / 28;
      const sh = Math.exp(-Math.pow((x - sheenX) / 14, 2)) * 0.16;
      return woolTex(x, y, 0.36 - (1 - s) * 0.20 + (y < 68 ? 0.12 : 0) + sh);
    });
    // 右袖口カフス＆金ボタン
    poly([[126, 106], [145, 101], [147, 109], [128, 114]], (x, y) => woolTex(x, y, y < 107 ? 0.44 : 0.16));
    px(133, 108, P.gold[4]); px(139, 106, P.gold[3]);
    endPart(P.outD);

    // コート胴体
    beginPart();
    // 首元の内側サテン裏地と白シャツの覗き
    poly([[60, 19], [104, 19], [102, 42], [62, 42]], P.lin[0]);
    poly([[65, 24], [99, 24], [82, 65]], (x, y) => y < 34 ? P.lin[2] : P.lin[1]);
    poly([[70, 31], [94, 31], [82, 55]], (x, y) => pick(P.shirt, x < 82 ? 0.90 : 0.56, x, y, 0.15));

    // メインの身頃（ウエストが緩やかに締まり裾が広がる堂々シルエット）
    poly([
      [46, 34], [118, 34],
      [113, 66], [116 + sway * 0.5, 102], [122 + sway, 139],
      [82 + sway * 0.4, 144],
      [42 + sway, 139], [48 + sway * 0.5, 102], [51, 66]
    ], (x, y) => {
      const foldL = Math.exp(-Math.pow((x - 58) / 8.0, 2)) * 0.16;
      const foldR = Math.exp(-Math.pow((x - 106) / 8.0, 2)) * -0.12;
      const hemDark = (x < 50 || x > 114 || y > 134) ? -0.16 : 0;
      const sh = Math.exp(-Math.pow((x - sheenX) / 13.5, 2)) * 0.20;
      const lit = 0.50 - (x - 48) * 0.0042 - (y - 38) * 0.0018 + foldL + foldR + hemDark + sh;
      return woolTex(x, y, lit);
    });

    // 中央の合わせ縁ステッチ
    for (let y = 62; y <= 143; y++) {
      const ox = sway * ((y - 62) / 81) * 0.4;
      px(Math.round(82 + ox), y, P.wool[0]);
      px(Math.round(80 + ox), y, P.wool[5]);
    }
    // 両脇の縦スラントマフポケット
    for (const side of [-1, 1]) {
      const bx = 82 + side * 27;
      for (let i = 0; i < 19; i++) {
        const px0 = bx + side * i * 0.34, py0 = 89 + i;
        px(Math.round(px0), py0, P.wool[0]);
        px(Math.round(px0 + side), py0, P.wool[1]);
        px(Math.round(px0 - side * 2), py0, side < 0 ? P.wool[5] : P.wool[4]);
      }
    }

    // 大きく凛々しい立ち襟＆ピークドラペル
    poly([[60, 19], [104, 19], [109, 32], [55, 32]], (x, y) => woolTex(x, y, y < 25 ? 0.72 : 0.40));
    // 左ラペル
    poly([[60, 21], [38, 41], [50, 50], [45, 61], [79, 70], [74, 46]], (x, y) => {
      const rim = (x <= 44 || y >= 57) ? 0.14 : 0;
      return woolTex(x, y, 0.56 + rim - (y - 22) * 0.004);
    });
    // 右ラペル
    poly([[104, 21], [126, 41], [114, 50], [119, 61], [85, 70], [90, 46]], (x, y) => {
      const rim = (x >= 120 || y >= 57) ? -0.10 : 0;
      return woolTex(x, y, 0.44 + rim - (y - 22) * 0.004);
    });
    // ラペル縁取りの繊細なステッチハイライト
    line(45, 61, 79, 70, P.wool[6]);
    line(119, 61, 85, 70, P.wool[5]);
    line(39, 41, 60, 22, P.wool[7]);
    line(125, 41, 104, 22, P.wool[5]);

    // 金の錨ボタン二列（4段×2列＝8個が順にきらめく！）
    const waveIdx = (f / 48) * 10;
    for (let r = 0; r < BTN_ROWS.length; r++) {
      const by = BTN_ROWS[r];
      const ox = sway * ((by - 62) / 81) * 0.4;
      const litL = Math.max(0, 1 - Math.abs(((waveIdx - r * 2 + 10) % 10) - 0.5) * 1.1);
      const litR = Math.max(0, 1 - Math.abs(((waveIdx - (r * 2 + 1) + 10) % 10) - 0.5) * 1.1);
      anchorButton(70 + ox, by, litL);
      anchorButton(94 + ox, by, litR);
    }
    endPart(P.outD);

    // 光るボタンのきらめきスター
    const active = Math.floor((f / 48) * 8) % 8;
    const sub = f % 6;
    const sr = [0, 3, 6, 5, 3, 0][sub];
    if (sr > 0) {
      const r = Math.floor(active / 2);
      const isR = active % 2 === 1;
      const by = BTN_ROWS[r];
      const bx = (isR ? 94 : 70) + sway * ((by - 62) / 81) * 0.4;
      sparkle(bx + (isR ? 5 : -5), by - 5, sr);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sailor_peacoat_double_hi;
},
function(){
const spanish_bandurria_lute_hi = (() => {
  // 十二弦の洋梨型バンドゥリア　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#21121a"),
    W: rgb("#ffffff"),
    spruce: R("#5e2e10", "#82451a", "#a85f24", "#c97d32", "#e09d46", "#f0bb65", "#f8d486", "#ffebb5"),
    rose: R("#240e0e", "#3b1815", "#57241c", "#783526", "#9c4a33"),
    ebony: R("#140b0e", "#241418", "#382022", "#523230"),
    hole: rgb("#120709"),
    ivory: rgb("#fff2cc"),
    rosette: [rgb("#d93d38"), rgb("#f5ca4a"), rgb("#26a89b")],
    gold: R("#7a5514", "#b8872a", "#e6b845", "#fae078", "#fff7c2"),
    wire: R("#9ea8bd", "#ced6e6", "#eef2fa", "#ffffff")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.22) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), c);
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r, col, edge = P.outD) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    endPart(edge);
  }

  const OX = 65, OY = 98;
  const ANG = -Math.PI * 0.25;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  function toW(u, v) { return [OX + u * CA - v * SA, OY + u * SA + v * CA]; }

  // 静的なバンドゥリア本体（木胴・側板・寄木ロゼッタ・指板・ヘッド・12糸巻き）をキャッシュ
  const staticBody = new Uint32Array(N * N);
  {
    main.fill(0);
    beginPart();
    // 1) ローズウッドの側板厚み＋ふっくら涙型スプルース表板
    for (let pass = 0; pass < 2; pass++) {
      const shX = pass === 0 ? 6.4 : 0;
      const shY = pass === 0 ? 6.4 : 0;
      for (let u = -46; u <= 29; u += 0.5) {
        const k = (u + 46) / 75;
        let hw;
        if (k < 0.36) {
          hw = 41.0 * Math.sqrt(Math.max(0, 1 - Math.pow((0.36 - k) / 0.36, 2)));
        } else {
          hw = 41.0 * Math.pow(1 - (k - 0.36) / 0.64, 0.74) + 5.6 * (1 - k);
        }
        for (let v = -hw; v <= hw; v += 0.5) {
          const [wx, wy] = toW(u, v);
          if (pass === 0) {
            px(Math.round(wx + shX), Math.round(wy + shY), pick(P.rose, v > 0 ? 0.20 : 0.62, Math.round(wx), Math.round(wy), 0.18));
          } else {
            const edge = Math.max(Math.abs(v) - (hw - 3.0), -43.0 - u);
            if (edge > 0) {
              if (edge > 1.4) px(Math.round(wx), Math.round(wy), P.rose[2]);
              else px(Math.round(wx), Math.round(wy), P.ivory);
            } else {
              // 縦のスプルース細木目＋立体サンバースト
              const grain = Math.sin(v * 0.95) * 0.055 + Math.sin(v * 2.1 + u * 0.05) * 0.03;
              const sheen = Math.exp(-Math.pow((v + 20) / 14, 2)) * 0.14;
              const lit = 0.62 - v / (hw * 2.1) + (u > -18 ? 0.08 : -0.14) + grain + sheen;
              px(Math.round(wx), Math.round(wy), pick(P.spruce, lit, Math.round(wx), Math.round(wy), 0.22));
            }
          }
        }
      }
    }

    // 2) 宝石モザイク寄木のロゼッタ円環と深い円孔（サウンドホール）
    for (let du = -17.5; du <= 17.5; du += 0.45) {
      for (let dv = -17.5; dv <= 17.5; dv += 0.45) {
        const d = Math.hypot(du, dv);
        if (d > 16.6) continue;
        const [wx, wy] = toW(du - 1.5, dv);
        if (d <= 10.4) px(Math.round(wx), Math.round(wy), P.hole);
        else if (d <= 11.9 || d >= 15.6) px(Math.round(wx), Math.round(wy), P.ivory);
        else {
          const a = Math.atan2(dv, du);
          const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 18);
          const ring = d < 13.7 ? 0 : 1;
          px(Math.round(wx), Math.round(wy), P.rosette[(seg + ring) % 3]);
        }
      }
    }

    // 3) 装飾ブリッジ＆象牙サドル
    for (let v = -17.5; v <= 17.5; v += 0.5) {
      for (let u = -33.0; u <= -27.2; u += 0.5) {
        const [wx, wy] = toW(u, v);
        px(Math.round(wx), Math.round(wy), u > -29.0 ? P.ivory : (v < 0 ? P.ebony[2] : P.ebony[0]));
      }
    }

    // 4) 短い黒檀の指板（u: 19..58）＋輝く真鍮フレット
    for (let u = 19; u <= 58; u += 0.5) {
      const hw = 8.6 - ((u - 19) / 39) * 1.0;
      for (let v = -hw; v <= hw; v += 0.5) {
        const [wx, wy] = toW(u, v);
        px(Math.round(wx), Math.round(wy), v < -hw + 2.2 ? P.ebony[3] : v < 0 ? P.ebony[2] : P.ebony[0]);
      }
    }
    for (let f = 0; f < 6; f++) {
      const fu = 23 + f * 6.0;
      const hw = 8.6 - ((fu - 19) / 39) * 1.0;
      const [x0, y0] = toW(fu, -hw + 0.5);
      const [x1, y1] = toW(fu, hw - 0.5);
      line(x0, y0, x1, y1, P.gold[3]);
    }

    // 5) ヘッドストック＆両側6本ずつ＝12本の真鍮糸巻きペグ
    for (let u = 58; u <= 86; u += 0.5) {
      const t = (u - 58) / 28;
      const hw = 9.0 + t * 4.5 - (t > 0.82 ? (t - 0.82) * 18.0 : 0);
      for (let v = -hw; v <= hw; v += 0.5) {
        const [wx, wy] = toW(u, v);
        if (Math.abs(v) > hw - 1.8 || u > 84.0) px(Math.round(wx), Math.round(wy), P.spruce[3]);
        else px(Math.round(wx), Math.round(wy), pick(P.rose, v < 0 ? 0.72 : 0.25, Math.round(wx), Math.round(wy), 0.18));
      }
    }
    for (let i = 0; i < 6; i++) {
      const pu = 61.5 + i * 3.9;
      for (const side of [-1, 1]) {
        const [bx, by] = toW(pu, side * 14.2);
        const [hx, hy] = toW(pu, side * 18.2);
        line(bx, by, hx, hy, P.gold[1]);
        const gx = Math.round(hx), gy = Math.round(hy);
        px(gx, gy, P.gold[4]);
        px(gx + 1, gy, P.gold[2]);
        px(gx, gy + 1, P.gold[2]);
        px(gx - 1, gy, P.gold[3]);
      }
    }
    endPart(P.outD);

    staticBody.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const vib = Math.sin(ph * 6.0);
    main.set(staticBody);
    cur = main;

    // 本物の十二弦（6組の複弦×2本＝12本が円孔の上で一斉にきらりと震える！）
    for (let c = 0; c < 6; c++) {
      const vBase0 = -6.8 + c * 2.72;
      const vBase1 = -5.2 + c * 2.08;
      for (let sub = 0; sub < 2; sub++) {
        const off = sub === 0 ? -0.45 : 0.45;
        const v0 = vBase0 + off, v1 = vBase1 + off;
        const dv = (((f + c + sub) % 2 === 0) ? 1 : -1) * (Math.abs(vib) > 0.28 ? 1.1 : 0.35);
        const glow = Math.sin(ph * 4.0 - c * 0.55 - sub * 0.25);
        const col = glow > 0.55 ? P.W : glow > 0.05 ? P.wire[2] : (c >= 4 ? P.gold[3] : P.wire[0]);
        const [sx, sy] = toW(-28.5, v0);
        const [mx, my] = toW(-1.5, (v0 + v1) * 0.5 + dv);
        const [ex, ey] = toW(59.0, v1);
        line(sx, sy, mx, my, col);
        line(mx, my, ex, ey, col);
      }
    }

    // 音の閃き（円孔の外縁とヘッド脇）
    const t1 = (f + 4) % 24;
    if (t1 < 9) {
      const r = [0, 2, 4, 6, 5, 3, 2, 0, 0][t1];
      if (r > 0) sparkle(40, 86, r, P.gold[4], P.spruce[1]);
    }
    const t2 = (f + 16) % 24;
    if (t2 < 9) {
      const r = [0, 2, 4, 5, 4, 2, 1, 0, 0][t2];
      if (r > 0) sparkle(114, 46, r, P.W);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spanish_bandurria_lute_hi;
},
function(){
const patagonian_mara_rest_hi = (() => {
  // 長い耳と脚の草原のマーラ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#21151e"), outW: rgb("#422b26"),
    W: rgb("#ffffff"),
    fur: R("#3d2417", "#573421", "#73462c", "#915b38", "#b07248", "#cc8c5c", "#e0a978", "#f0c89c"),
    rump: rgb("#2e1c16"),
    belly: R("#b0b5c7", "#cdd2e0", "#e6e9f2", "#fffdf9"),
    earIn: R("#a35956", "#cc7d78", "#ebada7"),
    grass: R("#2d5221", "#477832", "#6ea649", "#9ed46e")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.25) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawEar(bx, by, ang, len, inner) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [bx + u * ca - v * sa, by + u * sa + v * ca];
    beginPart();
    for (let t = 0; t <= len; t += 0.5) {
      const k = t / len;
      const hw = Math.sin(Math.pow(k, 0.72) * Math.PI) * 9.0 + (k < 0.2 ? 4.8 : 0.8);
      for (let w = -hw; w <= hw; w += 0.5) {
        const [wx, wy] = rot(w, -t);
        const ix = Math.round(wx), iy = Math.round(wy);
        if (inner && Math.abs(w) < hw * 0.56 && k > 0.14 && k < 0.86) {
          px(ix, iy, pick(P.earIn, 0.65 - (w / hw) * 0.55 - (hash2(ix, iy) - 0.5) * 0.08, ix, iy, 0.2));
        } else {
          const grain = (hash2(ix, iy) - 0.5) * 0.08;
          px(ix, iy, pick(P.fur, 0.52 - (w / hw) * 0.34 + grain, ix, iy, 0.25));
        }
      }
    }
    endPart(P.outD);
  }
  function drawGrassBlade(x0, y0, dx, h, sw) {
    for (let i = 0; i <= h; i++) {
      const t = i / h;
      const bx = x0 + dx * t * t + sw * t;
      const by = y0 - i;
      px(Math.round(bx), Math.round(by), pick(P.grass, 0.25 + t * 0.72, Math.round(bx), Math.round(by), 0.15));
      if (t < 0.6) px(Math.round(bx + 1), Math.round(by), P.grass[1]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const breath = Math.sin(ph) * 1.5;
    const earL = -0.32 + Math.pow(Math.max(0, Math.sin(ph)), 2) * 0.38;
    const earR = 0.08 + Math.pow(Math.max(0, Math.sin(ph + Math.PI)), 2) * 0.35;
    const blink = (f >= 34 && f <= 36);
    const twitch = (f >= 18 && f <= 21) ? -1.4 : 0;
    main.fill(0);

    // 奥の長い前脚
    beginPart();
    poly([[96, 98], [108, 98], [113, 136], [103, 138]], (x, y) => pick(P.fur, 0.34 - (x - 96) * 0.015, x, y, 0.2));
    oval(112, 137, 7.2, 4.2, P.fur[0]);
    endPart(P.outD);

    // 奥の長い耳
    drawEar(106, 51, earR, 34.0, false);

    // 胴体・首・頭（継ぎ目のない優雅な曲線シルエット＋アグーチ毛並み）
    beginPart();
    // 胴体
    oval(68, 95 + breath * 0.4, 40.0, 27.0, (x, y, u, v) => {
      const rumpCurve = u + v * 0.42;
      const furTex = Math.sin(x * 0.9 + Math.sin(y * 0.3) * 1.4) * 0.05 + (hash2(x, y) - 0.5) * 0.09;
      if (rumpCurve < -0.52 && v > -0.18 && v < 0.72) {
        if (v > 0.24 - (u + 0.65) * 0.32) return pick(P.belly, 0.88 - v * 0.16, x, y, 0.2);
        const soft = (-0.52 - rumpCurve) * 4.0 + (bayer(x, y) - 0.5) * 0.35;
        if (soft > 0.25) return P.rump;
      }
      if (v > 0.38 + u * 0.14) return pick(P.belly, 0.86 - v * 0.42, x, y, 0.24);
      return pick(P.fur, 0.58 - v * 0.46 + u * 0.16 + furTex, x, y, 0.3);
    });
    // 白いちょぼ尾
    oval(27, 101 + breath * 0.4, 5.6, 4.4, (x, y, u, v) => pick(P.belly, 0.78 - v * 0.28, x, y, 0.18));

    // 首〜胸を滑らかにつなぐ曲線
    oval(94, 83 + breath * 0.3, 20.0, 23.0, (x, y, u, v) => {
      if (u > 0.14 && v > 0.08) return pick(P.belly, 0.74 + u * 0.22 - v * 0.16, x, y, 0.22);
      const furTex = (hash2(x, y) - 0.5) * 0.08;
      return pick(P.fur, 0.56 - v * 0.30 + u * 0.20 + furTex, x, y, 0.28);
    });

    // 鹿とウサギを合わせた上品な頭部
    oval(111, 64 + breath * 0.3, 20.4, 15.0, (x, y, u, v) => {
      if (v > 0.46) return pick(P.belly, 0.82 - v * 0.2, x, y, 0.2);
      const furTex = (hash2(x, y) - 0.5) * 0.07;
      return pick(P.fur, 0.62 - v * 0.36 - u * 0.12 + furTex, x, y, 0.25);
    });
    // マズル・鼻先
    oval(130, 70 + breath * 0.3 + twitch, 12.6, 8.8, (x, y, u, v) => {
      if (v > 0.34) return pick(P.belly, 0.80, x, y, 0.18);
      return pick(P.fur, 0.56 - v * 0.26, x, y, 0.22);
    });
    oval(118, 76.5 + breath * 0.3, 11.2, 5.4, P.belly[3]);
    // 鼻の頭（濃い艶あり）
    oval(139, 67.5 + breath * 0.3 + twitch, 3.6, 2.5, (x, y, u, v) => v < -0.2 ? P.rump : P.outD);
    px(138, 66 + Math.round(breath * 0.3 + twitch), P.belly[2]);
    // つぶらな瞳（ハイライト＆まばたき）
    if (blink) {
      for (let k = 0; k < 7; k++) px(112 + k, 63 + Math.round(breath * 0.3), P.outD);
    } else {
      oval(115.5, 62 + breath * 0.3, 3.4, 3.8, P.outD);
      px(114, 60 + Math.round(breath * 0.3), P.W);
      px(115, 60 + Math.round(breath * 0.3), P.W);
      px(114, 61 + Math.round(breath * 0.3), P.belly[2]);
    }
    // 優しい口元
    px(133, 75 + Math.round(breath * 0.3), P.fur[0]);
    px(135, 74 + Math.round(breath * 0.3), P.fur[0]);
    px(136, 73 + Math.round(breath * 0.3), P.fur[0]);
    endPart(P.outD);

    // 折りたたんだ長い後ろ脚
    beginPart();
    oval(56, 110, 21.0, 14.0, (x, y, u, v) => {
      const furTex = (hash2(x, y) - 0.5) * 0.08;
      return pick(P.fur, 0.56 - v * 0.36 - u * 0.14 + furTex, x, y, 0.25);
    });
    oval(38, 110, 7.6, 9.4, (x, y, u, v) => pick(P.belly, 0.78 - v * 0.38, x, y, 0.2));
    poly([[38, 128], [86, 128], [89, 138], [36, 138]], (x, y) => pick(P.fur, 0.56 - (y - 128) * 0.048, x, y, 0.22));
    oval(86, 134, 7.8, 4.8, (x, y, u, v) => pick(P.fur, 0.48 - v * 0.28, x, y, 0.18));
    endPart(P.outD);

    // 手前のすらっと長い前脚
    beginPart();
    poly([[86, 95], [98, 95], [103, 136], [93, 138]], (x, y) => pick(P.fur, 0.62 - (x - 86) * 0.025, x, y, 0.22));
    oval(101, 137, 8.2, 4.8, (x, y, u, v) => pick(P.fur, 0.52 - v * 0.28, x, y, 0.18));
    oval(95, 93 + breath * 0.4, 9.2, 10.2, (x, y, u) => pick(P.belly, 0.72 + u * 0.22, x, y, 0.2));
    endPart(P.outD);

    // 手前のぴんと立った長い耳（交互に揺れる）
    drawEar(95, 52 + breath * 0.3, earL, 36.5, true);

    // 足元の小さな草原の芽
    beginPart();
    const gsw = Math.sin(ph) * 1.6;
    drawGrassBlade(24, 138, -5, 11, gsw);
    drawGrassBlade(29, 138, 3, 8, gsw * 0.8);
    drawGrassBlade(126, 139, 5, 11, gsw);
    drawGrassBlade(132, 139, -3, 7, gsw * 0.6);
    endPart(P.outD);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return patagonian_mara_rest_hi;
},
function(){
const wax_crayons_melting_tin_hi = (() => {
  // 再生クレヨンの星型シリコン型　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#1d1826"),
    W: rgb("#ffffff"),
    sili: R("#2d313d", "#414757", "#596175", "#767e94", "#969eb5", "#b7bfd4", "#d3daeb"),
    cav: R("#171924", "#242836", "#313647"),
    rbD: [rgb("#b32238"), rgb("#c45c14"), rgb("#c9a014"), rgb("#1e9145"), rgb("#1675b0"), rgb("#632db5")],
    rbM: [rgb("#e63950"), rgb("#f78328"), rgb("#ffd93b"), rgb("#38c768"), rgb("#2ca6e8"), rgb("#8f4ee6")],
    rbH: [rgb("#ff8a98"), rgb("#ffc080"), rgb("#fff49c"), rgb("#94f2b0"), rgb("#91e0ff"), rgb("#cfa8ff")]
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.22) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), c);
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function starPts(cx, cy, rOut, rIn, sx, sy, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + i * Math.PI / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r * sy]);
    }
    return pts;
  }
  function drawMarbleStar(cx, cy, rOut, rIn, sx, sy, seed, lifted, glowIdx) {
    const rot = lifted ? Math.sin(seed * 0.4) * 0.08 : 0;
    const thick = lifted ? 10.0 : 5.2;
    const botPts = starPts(cx, cy + thick, rOut, rIn, sx, sy, rot);
    const topPts = starPts(cx, cy, rOut, rIn, sx, sy, rot);
    const render = () => {
      // 厚み側面（マーブル帯）
      poly(botPts, (x, y) => {
        const sw = (x - cx) * 0.14 + (y - cy) * 0.09 + Math.sin((x - cx) * 0.10 + seed) * 0.8 + seed * 1.4;
        const idx = ((Math.floor((sw + 20) / 2.2)) % 6 + 6) % 6;
        return (x - cx) > 0 ? P.rbD[idx] : P.rbM[idx];
      });
      // 上面の鮮やかな虹色マーブル＆ワックスの艶
      poly(topPts, (x, y) => {
        const swirl = (x - cx) * 0.13 + (y - cy) * 0.18 + Math.sin((x - cx) * 0.11 + seed * 1.3) * 1.2 + Math.cos((y - cy) * 0.14 - seed) * 0.8;
        const idx = ((Math.floor((swirl + 20) / 2.3) + seed) % 6 + 6) % 6;
        if (lifted && glowIdx === idx) return P.W;
        const hi = ((y - cy) < -rOut * sy * 0.24 || (x - cx) < -rOut * sx * 0.24);
        const shade = ((y - cy) > rOut * sy * 0.36 && (x - cx) > rOut * sx * 0.15);
        return hi ? P.rbH[idx] : shade ? P.rbD[idx] : P.rbM[idx];
      });
      // 中央ワックス艶ハイライト
      px(Math.round(cx - 2), Math.round(cy - 3), P.W);
      px(Math.round(cx - 1), Math.round(cy - 3), P.W);
      px(Math.round(cx - 2), Math.round(cy - 2), P.rbH[(seed + 2) % 6]);
    };
    if (lifted) {
      beginPart();
      render();
      endPart(P.outD);
    } else render();
  }
  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    endPart(P.outD);
  }

  // 静的な灰色のシリコン型トレイ＋収まった星型クレヨン3個をキャッシュ
  const staticTray = new Uint32Array(N * N);
  {
    main.fill(0);
    beginPart();
    // 外壁側面（手前2面）
    poly([[16, 87], [82, 129], [148, 87], [148, 104], [82, 145], [16, 104]], (x, y) => {
      const matte = (hash2(x, y) - 0.5) * 0.04;
      const base = x < 82 ? (0.48 - (y - 90) * 0.008) : (0.28 - (y - 90) * 0.008);
      return pick(P.sili, base + matte, x, y, 0.2);
    });
    // 上面のシリコンプレート（ひし形パース）
    poly([[16, 87], [82, 44], [148, 87], [82, 129]], (x, y) => {
      const matte = (hash2(x, y) - 0.5) * 0.045;
      const edgeDist = Math.min(
        Math.abs((y - 44) - Math.abs(x - 82) * 0.65),
        Math.abs((129 - y) - Math.abs(x - 82) * 0.64)
      );
      const l = edgeDist < 3.5 ? 0.88 : 0.72 - (y - 44) * 0.0018;
      return pick(P.sili, l + matte, x, y, 0.22);
    });
    // 奥側の上縁ハイライトリム
    line(16, 87, 82, 44, P.sili[6]);
    line(82, 44, 148, 87, P.sili[6]);
    line(16, 87, 82, 129, P.sili[5]);

    // 4つの星型くぼみ（上・左・右・中央手前）
    const slots = [
      [82, 65, 0],
      [48, 87, 2],
      [116, 87, 4],
      [82, 106, 1]
    ];
    for (let i = 0; i < slots.length; i++) {
      const [sx, sy, seed] = slots[i];
      poly(starPts(sx, sy, 21.0, 10.6, 1.08, 0.72, 0), (x, y) => {
        return pick(P.cav, y < sy ? 0.15 : 0.68, x, y, 0.2);
      });
      if (i < 3) {
        drawMarbleStar(sx, sy - 2.0, 18.2, 9.2, 1.06, 0.70, seed, false, -1);
      } else {
        poly(starPts(sx, sy + 1.5, 17.5, 8.8, 1.04, 0.66, 0), P.cav[0]);
      }
    }
    endPart(P.outD);
    staticTray.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const liftT = 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(ph - 0.8));
    const lift = liftT * 31.0;
    const glowIdx = Math.floor(f / 4) % 6;

    main.set(staticTray);

    // ぽんと浮き上がって七色にきらりと輝く中央の星形クレヨン！
    const bobX = Math.sin(ph * 2.0) * 1.4;
    drawMarbleStar(82 + bobX, 94 - lift, 21.2, 10.8, 1.08, 0.82, 3, true, lift > 7 ? glowIdx : -1);

    // 浮いた星を彩る七色のきらめき
    if (lift > 6.0) {
      const s1 = f % 12;
      const r1 = [0, 2, 5, 7, 5, 3, 0, 2, 4, 2, 0, 0][s1];
      if (r1 > 0) sparkle(52, 62 - lift * 0.4, r1, P.rbH[glowIdx]);
      const s2 = (f + 6) % 12;
      const r2 = [0, 2, 5, 7, 5, 3, 0, 2, 4, 2, 0, 0][s2];
      if (r2 > 0) sparkle(112, 66 - lift * 0.4, r2, P.rbH[(glowIdx + 3) % 6]);
    }
    const sTop = (f + 3) % 24;
    if (sTop < 10) {
      const rt = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][sTop];
      if (rt > 0) sparkle(82, 34 + (lift > 12 ? 0 : 9), rt, P.rbH[(glowIdx + 1) % 6]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wax_crayons_melting_tin_hi;
},
function(){
const geothermal_sulfur_vent_hi = (() => {
  // 黄色い硫黄が結晶する噴気岩　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const P = {
    outD: rgb("#1a1721"), outS: rgb("#5c6c87"),
    W: rgb("#ffffff"),
    rock: R("#1b1d26", "#292c38", "#3b4052", "#50566b", "#68708a", "#858ea8", "#a4adc7"),
    sulf: R("#5c4405", "#8a6809", "#bd9510", "#e3c019", "#fae02f", "#fff566", "#ffffb3"),
    vent: R("#140b0e", "#4d2808", "#9e590e", "#e69b1a", "#ffd466"),
    steam: R("#8ca4c2", "#abc0d9", "#c8d9ed", "#e3eef7", "#f4f9ff", "#ffffff")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, d = 0.24) {
    const k = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.floor(k + 0.5), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.05, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const xx = Math.round(x0 + (x1 - x0) * t), yy = Math.round(y0 + (y1 - y0) * t);
      for (let dx = 0; dx < w; dx++) px(xx + dx, yy, c);
    }
  }
  function beginPart() { cur = temp; bx0 = by0 = N; bx1 = by1 = 0; }
  function endPart(edgeD) {
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = edgeD;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function crystal(bx, by, tx, ty, w, bright) {
    const dx = tx - bx, dy = ty - by;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * w, ny = dx / L * w;
    // 左（明るい面）
    poly([[bx, by], [bx + nx, by + ny], [tx, ty]], (x, y) => {
      const d = Math.hypot(x - bx, y - by) / L;
      return pick(P.sulf, (bright ? 0.72 : 0.60) + d * 0.30, x, y, 0.16);
    });
    // 右（陰影面）
    poly([[bx, by], [bx - nx, by - ny], [tx, ty]], (x, y) => {
      const d = Math.hypot(x - bx, y - by) / L;
      return pick(P.sulf, 0.18 + d * 0.24, x, y, 0.16);
    });
    // 尖端と稜線の鋭い光
    line(bx, by, tx, ty, bright ? P.sulf[6] : P.sulf[5], 1);
    px(Math.round(tx), Math.round(ty), P.W);
  }
  function sparkle(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    beginPart();
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
      px(cx, cy + i, Math.abs(i) < Math.max(1, r >> 1) ? P.W : col);
    }
    endPart(P.outD);
  }

  // 暗い灰色の火山噴気岩ベースをキャッシュ
  const staticRock = new Uint32Array(N * N);
  {
    main.fill(0);
    beginPart();
    poly([
      [17, 134], [24, 105], [41, 87], [63, 80], [82, 82],
      [104, 77], [126, 91], [142, 111], [147, 135], [128, 143], [38, 143]
    ], (x, y) => {
      const grain = (hash2(x, y) - 0.5) * 0.10;
      let lum = 0.42 - (x - 82) * 0.0045 - (y > 125 ? 0.18 : 0) + grain;
      if (y < 92 && x < 76) lum += 0.22;
      return pick(P.rock, lum, x, y, 0.28);
    });
    // 左の明るい岩稜面
    poly([[24, 108], [43, 89], [60, 82], [58, 115], [32, 127]], (x, y) => {
      return pick(P.rock, 0.78 - (y - 82) * 0.007 + (hash2(x, y) - 0.5) * 0.09, x, y, 0.25);
    });
    // 右の暗い玄武岩面
    poly([[102, 79], [124, 93], [140, 113], [136, 135], [104, 133]], (x, y) => {
      return pick(P.rock, 0.34 - (y - 79) * 0.005 + (hash2(x, y) - 0.5) * 0.09, x, y, 0.25);
    });
    // くっきりした岩の割れ目クラック
    const cracks = [
      [[51, 94], [60, 111], [53, 133]],
      [[111, 94], [102, 111], [109, 133]],
      [[82, 91], [79, 118], [84, 137]]
    ];
    for (const pts of cracks) {
      for (let i = 0; i < pts.length - 1; i++) {
        line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], P.rock[0], 3);
      }
    }
    endPart(P.outD);
    staticRock.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const heat = 0.5 + 0.5 * Math.sin(ph * 2.0);
    main.fill(0);

    // 噴気穴からもくもく立ち昇る真っ白な湯気の煙（青灰色のやわらかい輪郭）
    beginPart();
    for (let i = 0; i < 10; i++) {
      const life = ((f / 48) + i / 10) % 1;
      const py = 82 - life * 60.0;
      const sway = (i & 1 ? 1 : -1) * (4.0 + life * 9.5);
      const drift = Math.sin(life * 4.8 - ph) * (3.0 + life * 6.5) + life * 6.0 + sway * 0.65;
      const px0 = 82 + drift;
      const rad = life < 0.70 ? (8.2 + life * 14.5) : (18.8 * (1 - (life - 0.70) * 2.6));
      if (rad < 2.8) continue;
      oval(px0, py, rad * 1.12, rad * 0.90, (x, y, u, v) => {
        const lum = 0.66 - v * 0.54 - u * 0.18 + (Math.hypot(u, v) < 0.6 ? 0.14 : 0);
        return pick(P.steam, lum, x, y, 0.24);
      });
    }
    // 脇へふわりと離れる小さな湯気の房
    for (const [dir, off, yScale] of [[-1, 0.22, 48], [1, 0.58, 52]]) {
      const wl = ((f / 48) + off) % 1;
      if (wl > 0.08 && wl < 0.92) {
        oval(82 + dir * (11 + wl * 19) + Math.sin(ph + off * 6) * 2.5, 76 - wl * yScale, 7.5 + wl * 4.5, 6.4 + wl * 3.0, (x, y, u, v) => {
          return pick(P.steam, 0.64 - v * 0.52 - u * 0.16, x, y, 0.22);
        });
      }
    }
    endPart(P.outS);

    // 暗い灰色の火山噴気岩を重ねる
    for (let i = 0; i < N * N; i++) {
      if (staticRock[i]) main[i] = staticRock[i];
    }

    // 噴気穴の奥熱＆鮮やかな檸檬色の硫黄結晶クラスター
    beginPart();
    oval(82, 82, 15.5, 6.8, P.vent[0]);
    oval(82, 83.2, 9.8, 3.6, (x, y, u, v) => pick(P.vent, 0.42 + heat * 0.44 - Math.hypot(u, v) * 0.25, x, y, 0.18));

    // 噴気口縁の厚い硫黄クラスト
    for (let x = 53; x <= 111; x++) {
      const y = 82 + Math.sin(x * 0.29) * 3.6;
      const top = Math.round(y);
      px(x, top, (x % 5 === 0) ? P.sulf[6] : P.sulf[4]);
      px(x, top + 1, P.sulf[5]);
      px(x, top + 2, P.sulf[4]);
      px(x, top + 3, (x % 3 === 0) ? P.sulf[3] : P.sulf[2]);
      px(x, top + 4, P.sulf[1]);
    }
    // 大きくシャープな檸檬色硫黄結晶の群生
    crystal(53, 114, 36, 92, 6.8, heat > 0.55);
    crystal(60, 119, 51, 84, 6.2, false);
    crystal(46, 128, 29, 111, 5.5, false);
    crystal(68, 89, 58, 65, 6.0, true);
    crystal(96, 89, 106, 68, 5.8, false);
    crystal(109, 114, 128, 92, 7.0, heat > 0.40);
    crystal(102, 119, 111, 87, 5.8, false);
    crystal(116, 128, 133, 111, 5.5, false);
    crystal(79, 128, 72, 101, 5.8, false);
    crystal(87, 130, 97, 106, 5.0, heat > 0.65);
    endPart(P.outD);

    // 結晶先端の鋭いきらめき
    const gl = f % 24;
    if (gl < 10) {
      const r = [0, 2, 4, 6, 5, 3, 2, 1, 0, 0][gl];
      const pt = f < 24 ? [58, 65] : [128, 92];
      if (r > 0) sparkle(pt[0], pt[1], r, P.sulf[6]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return geothermal_sulfur_vent_hi;
}
]);
