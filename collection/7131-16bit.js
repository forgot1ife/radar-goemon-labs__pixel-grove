window.pixelBatch("7131-16bit",[
function(){
const ceramic_sleeping_cat_pot_16bit = (() => {
  // 眠る白猫型の小さな多肉鉢飾り　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1.04) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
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
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CER = ["#9aa4b8", "#c2cad9", "#e0e5ef", "#f4f6fa", "#ffffff"];
  const EAR_P = ["#d99aa8", "#f2c2cc"];
  const SOIL = ["#3b241c", "#543426", "#6e4633"];
  const LEAF_A = ["#28593d", "#3d8256", "#64ad6e", "#98d487", "#e098a8"];
  const LEAF_B = ["#24524a", "#3a7a6a", "#5aa88d", "#90d1b0", "#f0b4bc"];

  function drawLeaf(ox, oy, ang, len, wid, ramp) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let i = 0; i <= len * 2; i++) {
        const t = i / (len * 2);
        const along = t * len;
        const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
        for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
          const x = ox + along * ca - s * sa;
          const y = oy + along * sa + s * ca;
          if (t > 0.84) {
            px(x, y, ramp[4]); // 先端のほのかな桃色
          } else {
            const l = 0.25 + (1 - Math.abs(s) / (w + 0.5)) * 0.5 + (t * 0.22);
            px(x, y, pick(ramp.slice(0, 4), l, Math.round(x), Math.round(y), 0.35));
          }
        }
      }
      // 葉脈の艶ハイライト
      for (let i = 3; i < len - 2; i += 2) {
        px(ox + i * ca - 0.6 * sa, oy + i * sa + 0.6 * ca, "#d9f5d0");
      }
    }, "#1c382c", 1);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const breath = Math.sin(ph);

    // 接地シャドウ
    ell(34, 57, 23, 3.6, "#586278");

    // 1. 奥側の背中の穴・培養土
    part(() => {
      ell(40, 32, 13.5, 5.2, (x, y) => pick(CER, 0.65 - (y - 32) * 0.08, x, y, 0.3));
      ell(40, 32, 11.2, 4.0, (x, y) => pick(SOIL, ((x * 11 + y * 19) % 7) / 7 * 0.9, x, y, 0.3));
    }, K, 1);

    // 2. 鉢の中の多肉植物（呼吸するようにふわり揺れるロゼット＋脇の芽）
    const sw = breath * 0.08;
    const lift = breath * 0.7;
    // 奥の葉
    drawLeaf(36, 30, -2.1 + sw, 14, 4.2, LEAF_B);
    drawLeaf(44, 30, -0.95 - sw, 14, 4.2, LEAF_B);
    drawLeaf(40, 29, -1.55 + sw * 0.6, 15, 4.5, LEAF_A);
    // 手前の中央ロゼット葉
    drawLeaf(38, 31 - lift * 0.4, -2.45 + sw * 1.1, 13, 3.9, LEAF_A);
    drawLeaf(42, 31 - lift * 0.4, -0.62 - sw * 1.1, 13, 3.9, LEAF_A);
    drawLeaf(39, 31 - lift * 0.6, -1.9 + sw * 0.8, 12, 3.8, LEAF_B);
    drawLeaf(41, 31 - lift * 0.6, -1.2 - sw * 0.8, 12, 3.8, LEAF_B);
    // 小さな中心芽
    part(() => {
      ell(40, 28 - lift * 0.8, 3.4, 2.8, (x, y, u, v) => pick(LEAF_A.slice(0, 4), 0.75 - v * 0.3, x, y, 0.3));
      px(39, 27 - lift * 0.8, "#f0ffd9");
      px(40, 26 - lift * 0.8, "#f2b8c4");
    }, "#1c382c", 1);

    // 3. 白磁の猫鉢ボディ（手前側が穴を包み込むように丸く伏せる）
    part(() => {
      // 丸い胴体・おしり（右側）
      ell(39, 44, 18.5, 11.8, (x, y, u, v, d) => {
        const l = 0.86 - u * 0.25 - v * 0.32 + (1 - d) * 0.16;
        return pick(CER, l, x, y, 0.45);
      });
      // 底の平らな接地感
      for (let y = 51; y <= 55; y++) {
        for (let x = 18; x <= 54; x++) {
          const l = y === 55 ? 0.15 : (x < 34 ? 0.48 : 0.32);
          px(x, y, pick(CER, l, x, y, 0.3));
        }
      }
      // 背中の縁（穴の手前リム）
      for (let dx = -12; dx <= 12; dx++) {
        const rimY = 33 + Math.sqrt(Math.max(0, 1 - (dx / 12.8) ** 2)) * 2.8;
        px(40 + dx, rimY, CER[4]);
        px(40 + dx, rimY + 1, CER[2]);
      }
      // 白磁らしい右上の艶ハイライト
      seg(47, 38, 52, 42, "#ffffff", 2);
      px(53, 44, "#ffffff");
    }, K, 1);

    // 4. ぐるっと巻くしっぽ（右から手前へ）
    part(() => {
      seg(55, 48, 57, 52, CER[1], 4);
      seg(57, 52, 49, 55, CER[2], 4);
      seg(49, 55, 44, 54, CER[3], 3);
      px(54, 50, "#ffffff");
      px(51, 54, "#ffffff");
    }, K, 1);

    // 5. 白猫の頭（左側・耳がぴょこん）
    part(() => {
      // 奥の右耳
      poly([[22, 32], [26, 22], [30, 31]], (x, y) => pick(CER, 0.72 - (x - 22) * 0.04, x, y, 0.3));
      poly([[24, 30], [26, 25], [28, 30]], EAR_P[1]);
      // 左耳
      poly([[11, 35], [13, 24], [20, 32]], (x, y) => pick(CER, 0.88 - (y - 24) * 0.03, x, y, 0.3));
      poly([[13, 33], [14, 27], [18, 32]], EAR_P[0]);
      px(14, 27, EAR_P[1]);
      // 丸い顔
      ell(20, 40, 11.2, 9.8, (x, y, u, v, d) => {
        const l = 0.88 - u * 0.24 - v * 0.3 + (1 - d) * 0.14;
        return pick(CER, l, x, y, 0.4);
      });
      // 白磁の艶
      ell(16, 35, 3.0, 1.8, "#ffffff", -0.4);
    }, K, 1);

    // 眠っている愛らしい顔（閉じたU字のまつ毛目・桃色の鼻・頬）
    // 左目（U字）
    seg(12, 40, 13, 41, "#50465e", 1);
    seg(13, 41, 16, 41, "#50465e", 1);
    px(16, 40, "#50465e");
    // 右目（U字）
    seg(20, 40, 21, 41, "#50465e", 1);
    seg(21, 41, 24, 41, "#50465e", 1);
    px(24, 40, "#50465e");
    // 頬のほのかなピンク
    ell(12, 43, 2.0, 1.2, "#f7cad4");
    ell(24, 43, 2.0, 1.2, "#f7cad4");
    // 小さな鼻と微笑みの口
    px(18, 42, "#e88da0");
    px(17, 44, "#6e627a"); px(18, 43, "#6e627a"); px(19, 44, "#6e627a");

    // 6. 丸くしまった前足（左下にそっと添える）
    part(() => {
      ell(21, 52, 5.2, 3.1, (x, y, u, v) => pick(CER, 0.86 - v * 0.32 - u * 0.14, x, y, 0.25));
      px(19, 53, "#7a7e94"); px(22, 53, "#7a7e94");
      px(19, 51, "#ffffff");
    }, K, 1);

    // 7. 葉の上の露ときらめき＋ちっちゃな眠り粒
    const dew = f % 48;
    if (dew >= 8 && dew < 16) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][dew - 8];
      const dx = 35, dy = 21 - Math.round(lift);
      px(dx, dy, "#ffffff");
      if (r >= 1) { px(dx - 1, dy, "#d9ffe0"); px(dx + 1, dy, "#d9ffe0"); px(dx, dy - 1, "#d9ffe0"); px(dx, dy + 1, "#d9ffe0"); }
    }
    const g2 = (f + 24) % 48;
    if (g2 >= 4 && g2 < 12) {
      px(17, 34, "#ffffff");
      if (g2 >= 6 && g2 <= 9) { px(16, 34, "#e8f0ff"); px(18, 34, "#e8f0ff"); px(17, 33, "#e8f0ff"); px(17, 35, "#e8f0ff"); }
    }
    // 頭の上をふわり昇る穏やかな眠気の光粒（白〜淡藍）
    const p1 = (f / 48);
    const zy1 = Math.round(23 - p1 * 12);
    const zx1 = Math.round(26 + Math.sin(ph * 2) * 1.8);
    if (zy1 > 10) px(zx1, zy1, p1 < 0.7 ? "#d9e4f5" : "#eef4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_sleeping_cat_pot_16bit;
},
function(){
const beekeeping_hive_tool_16bit = (() => {
  // 巣枠を起こす赤い養蜂用金属へら　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i === r ? c : "#ffffff";
      px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
    }
  }

  const RED = ["#69111c", "#9e1c28", "#d43335", "#f05c4e", "#ff967d"];
  const STL = ["#434e61", "#6c7a91", "#9eadc2", "#d4dfeb", "#ffffff"];
  const WAX = ["#a35d0c", "#d68c1c", "#f5be36", "#ffe87d"];

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    // てこのように小さく上下する回転角（支点は中央やや左下寄り）
    const ang = -0.66 + Math.sin(ph) * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 33, pivY = 36;
    const shinePos = (f % 24) / 24 * 20 - 2;

    // 下の木台影（てこの支点の接地感をさりげなく）
    ell(31, 56, 15, 2.2, "#596073");

    // 回転座標の補助関数
    function tr(u, v) {
      return [pivX + u * ca - v * sa, pivY + u * sa + v * ca];
    }

    part(() => {
      // 平たい鋼鉄製養蜂へら本体（u: -23..+21、occ≈84%に収める）
      // 厚み（側面）＋上面
      for (let layer = 2; layer >= 0; layer--) {
        const thickOff = layer * 1.45;
        for (let u = -23; u <= 21; u += 0.45) {
          let hw = 5.0;
          if (u < -10) hw = 5.8 + ((-10 - u) / 13) * 2.0;
          else if (u < 13) hw = 4.9 + Math.sin((u + 10) / 23 * Math.PI) * 0.8;
          else hw = 4.8;

          for (let v = -hw; v <= hw; v += 0.45) {
            const p = tr(u, v);
            const sx = p[0], sy = p[1] + thickOff;
            if ((u - 7) ** 2 + v ** 2 < 2.1 ** 2 && layer === 0) continue;
            if ((u - 7) ** 2 + v ** 2 < 2.1 ** 2 && layer > 0) {
              px(sx, sy, "#2c1b29");
              continue;
            }
            const isSteel = u < -11 || u > 16;
            if (layer > 0) {
              px(sx, sy, isSteel ? STL[0] : RED[0]);
              continue;
            }
            if (isSteel) {
              let l = 0.62 - v * 0.08 + (u < -19 ? 0.25 : 0);
              if (u < -10) {
                const distSh = Math.abs((u + 23) - shinePos);
                if (distSh < 1.8) l = 0.98;
                else if (distSh < 3.2) l += 0.22;
              }
              px(sx, sy, pick(STL, l, Math.round(sx), Math.round(sy), 0.35));
            } else {
              let l = 0.72 - v * 0.095 - (u * 0.008);
              if (v < -hw + 1.0) l = 0.92;
              else if (v > hw - 1.1) l = 0.22;
              if (Math.abs(u + 11) < 0.7 && Math.abs(v) > 2.9) {
                px(sx, sy, STL[2]);
              } else {
                px(sx, sy, pick(RED, l, Math.round(sx), Math.round(sy), 0.4));
              }
            }
          }
        }
      }

      // 吊り穴まわりの赤い内縁
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        const p = tr(7 + Math.cos(a) * 2.4, Math.sin(a) * 2.4);
        px(p[0], p[1], RED[0]);
      }

      // 右端の大きく曲がったJ字フック（巣枠を起こす鉤部）
      for (let k = 0; k <= 12.5; k += 0.45) {
        const hookU = 20.5 + k * 0.22;
        const hookV = 3.8 + k * 0.96;
        for (let w = -4.6; w <= 4.6; w += 0.45) {
          const p = tr(hookU - w * 0.14, hookV);
          const ox = p[0] + w * (-sa);
          const oy = p[1] + w * ca * 0.44;
          const l = 0.65 - (k / 12.5) * 0.18 + (k > 9.5 ? 0.28 : 0) - w * 0.05;
          px(ox, oy, pick(STL, l, Math.round(ox), Math.round(oy), 0.3));
        }
      }

      // 先端の銀刃に付着した蜜蝋（黄金のツヤだまり）
      const waxPts = [[-20.0, -2.2], [-19.2, 0.8], [-17.8, 3.0], [-20.8, -0.8]];
      for (const [wu, wv] of waxPts) {
        const wp = tr(wu, wv);
        ell(wp[0], wp[1], 2.2, 1.5, WAX[1]);
        px(wp[0] - 0.5, wp[1] - 0.5, WAX[3]);
      }
      // 蜜蝋の小さな雫
      const drop = tr(-24.2, 1.5);
      px(drop[0], drop[1], WAX[2]);
      px(drop[0], drop[1] - 0.5, WAX[3]);

      // 赤塗装の小さな丸リベット/エンボス線（文字なし）
      for (const ru of [-6, 0]) {
        const p1 = tr(ru, -2.8), p2 = tr(ru, 2.8);
        px(p1[0], p1[1], RED[4]);
        px(p2[0], p2[1], RED[0]);
      }
    }, K, 1);

    // てこの上下に合わせて輝く銀刃のスパークと蜜蝋の艶
    const sp1 = tr(-24, -4);
    const k1 = f % 48;
    if (k1 >= 4 && k1 < 14) star(sp1[0] - 1, sp1[1] - 1, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][k1 - 4], "#d4eaff");
    const sp2 = tr(-21, 1.5);
    const k2 = (f + 22) % 48;
    if (k2 >= 2 && k2 < 12) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][k2 - 2], "#fff29e");
    // 鉤の先の光
    const sp3 = tr(25, 13);
    const k3 = (f + 36) % 48;
    if (k3 < 8) star(sp3[0], sp3[1], [0, 1, 2, 2, 1, 1, 0, 0][k3], "#ffffff");

    // 動作を示す小さなてこ弧線（控えめに1〜2px）
    const pTip = tr(-27, 0);
    if (Math.cos(ph) > 0.35) px(pTip[0] - 2, pTip[1] - 3, "#ffe48f");
    if (Math.cos(ph) < -0.35) px(pTip[0] - 2, pTip[1] + 3, "#ffe48f");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beekeeping_hive_tool_16bit;
},
function(){
const embroidered_obi_sash_16bit = (() => {
  // 金糸の丸帯と赤い帯締め　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i === r ? c : "#ffffff";
      px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
    }
  }

  const VERM = ["#6b111a", "#a31e24", "#d63b2d", "#f05c40"];
  const GOLD = ["#8c5d14", "#c78d24", "#f0be40", "#ffe678", "#fffbe0"];
  const CORD = ["#520d1c", "#8c1528", "#c92438", "#f04854", "#ff8c8c"];

  // 青海波パターン：同心半円の重なり距離を返す（金糸か地色か）
  function seigaiha(x, y) {
    const rw = 14, rh = 7;
    let ringHit = false;
    // 手前の行から順に判定して重なりを表現
    for (let row = 8; row >= 0; row--) {
      const cy = 14 + row * rh;
      const off = (row % 2) * (rw / 2);
      for (let colI = -1; colI <= 6; colI++) {
        const cx = 4 + off + colI * rw;
        const dx = x - cx, dy = y - cy;
        if (dy > 0) continue;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= 7.2) {
          // 扇の内側：3重の金糸同心弧
          if (Math.abs(d - 6.6) < 0.72 || Math.abs(d - 4.4) < 0.62 || Math.abs(d - 2.2) < 0.58) {
            ringHit = true;
          } else {
            ringHit = false;
          }
          return ringHit;
        }
      }
    }
    return false;
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const waveX = (f / 48) * 68;

    // 帯の後ろにわずかに見える折り返し厚み影
    ell(34, 52, 24, 2.2, "#4a2433");

    // 1. 丸帯本体（中央がやや前に張った立体カーブ）
    part(() => {
      for (let x = 6; x <= 61; x++) {
        const u = (x - 33.5) / 27.5;
        const bend = Math.round((1 - u * u) * 2.2);
        const y0 = 19 - bend;
        const y1 = 49 - bend * 0.4;
        for (let y = Math.round(y0); y <= Math.round(y1); y++) {
          const v = (y - y0) / (y1 - y0);
          // 帯の端・丸みのシェーディング
          const cylShade = 0.85 - Math.abs(u) * 0.42 - Math.abs(v - 0.35) * 0.28;
          // 上下の金縁パイピング
          if (y <= Math.round(y0) + 1 || y >= Math.round(y1) - 1) {
            const distW = Math.sin((x - waveX) * 0.16);
            px(x, y, pick(GOLD, cylShade + 0.15 + distW * 0.28, x, y, 0.3));
            continue;
          }
          // 青海波の金糸織り
          if (seigaiha(x, y + Math.round(u * u * 1.5))) {
            // 左から右へ波のようにきらめく光沢
            const dWave = Math.sin(((x - waveX * 1.0) / 68) * Math.PI * 2 * 2 - v * 1.2);
            const gShade = cylShade + 0.12 + (dWave > 0 ? dWave * 0.48 : dWave * 0.12);
            px(x, y, pick(GOLD, gShade, x, y, 0.35));
          } else {
            // 朱色の絹織地（横糸のわずかな凹凸）
            const silk = (y % 2 === 0) ? 0.05 : -0.05;
            px(x, y, pick(VERM, cylShade + silk, x, y, 0.4));
          }
        }
      }
      // 帯の左右端の折り返し丸み（裏地の暗金）
      for (let y = 20; y <= 48; y++) {
        px(6, y, GOLD[1]);
        px(61, y, GOLD[0]);
      }
      // 帯の上にそっと覗く赤い帯揚げ（上部中央）
      for (let x = 18; x <= 49; x++) {
        const u = (x - 33.5) / 16;
        const h = Math.round((1 - u * u) * 2.5);
        for (let j = 0; j <= h; j++) {
          px(x, 16 - j, j === h ? "#ffe3e8" : "#f2a4b0");
        }
      }
    }, K, 1);

    // 2. 中央の赤い帯締め（組紐の帯＋しっかり結んだ中央結び）
    part(() => {
      for (let x = 6; x <= 61; x++) {
        const u = (x - 33.5) / 27.5;
        const cy = 34 - Math.round((1 - u * u) * 1.2);
        for (let dy = -2; dy <= 2; dy++) {
          const braid = ((x + dy * 2) % 4 === 0) ? 0.16 : -0.08;
          const l = 0.72 - Math.abs(dy) * 0.22 - Math.abs(u) * 0.25 + braid;
          px(x, cy + dy, pick(CORD, l, x, yOf(cy + dy), 0.25));
        }
      }
      // 帯締めの平打ち結び（中央のクロス＆縦留め）
      ell(34, 33, 6.2, 4.3, (x, y) => {
        const braid = ((x - y) % 3 === 0) ? 0.18 : 0;
        const l = 0.78 - (y - 33) * 0.12 - Math.abs(x - 34) * 0.05 + braid;
        return pick(CORD, l, x, y, 0.25);
      });
      // 結び目の金糸アクセント細帯
      for (let dy = -3; dy <= 3; dy++) {
        px(31, 33 + dy, GOLD[3]);
        px(37, 33 + dy, GOLD[2]);
      }
      // 中央の芯
      for (let x = 32; x <= 36; x++) {
        for (let y = 30; y <= 36; y++) {
          const l = 0.85 - (y - 30) * 0.11;
          px(x, y, pick(CORD, l, x, y, 0.2));
        }
      }
    }, K, 1);

    // 3. 帯締めから下がる金留めと房（フリンジがわずかに揺れる）
    const sway = Math.sin(ph) * 0.9;
    part(() => {
      // 左房（帯の下へしっかり垂れて華やかに揺れる）
      const lx = 24 + sway * 0.6;
      for (let j = 0; j < 16; j++) {
        const wx = lx - j * 0.35;
        const wy = 36 + j;
        px(wx, wy, j < 2 ? GOLD[2] : CORD[2]);
        px(wx + 1, wy, j < 2 ? GOLD[3] : CORD[3]);
        if (j >= 5) {
          px(wx - 1, wy, CORD[1]);
          px(wx + 2, wy, CORD[1]);
        }
      }
      px(lx - 5, 51, GOLD[3]); px(lx - 4, 51, GOLD[2]); px(lx - 3, 51, CORD[2]);

      // 右房
      const rx = 43 + sway * 0.6;
      for (let j = 0; j < 16; j++) {
        const wx = rx + j * 0.35;
        const wy = 36 + j;
        px(wx, wy, j < 2 ? GOLD[2] : CORD[2]);
        px(wx + 1, wy, j < 2 ? GOLD[3] : CORD[3]);
        if (j >= 5) {
          px(wx - 1, wy, CORD[1]);
          px(wx + 2, wy, CORD[1]);
        }
      }
      px(rx + 4, 51, GOLD[3]); px(rx + 5, 51, GOLD[2]); px(rx + 3, 51, CORD[2]);
    }, K, 1);

    // 4. 金糸模様の上を左→右へ走るきらめき星
    const spots = [[15, 25], [27, 42], [43, 23], [53, 40], [22, 40], [49, 28]];
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      const trig = Math.floor(i * 8);
      const t = (f - trig + 48) % 48;
      if (t < 8) {
        star(s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], "#fff08c");
      }
    }
  }

  function yOf(v) { return Math.round(v); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return embroidered_obi_sash_16bit;
},
function(){
const fortune_stick_shaker_play_16bit = (() => {
  // シャカシャカ振る六角おみくじ遊び　12fps・48コマ（文字なし）
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i === r ? c : "#ffffff";
      px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
    }
  }

  const VERM = ["#6b121c", "#a31e28", "#d93832", "#f56856"];
  const BLK = ["#181420", "#292236", "#423852", "#625678"];
  const GOLD = ["#8c6216", "#c99626", "#f2c646", "#ffeb85"];
  const BAMB = ["#9e7634", "#cc9e4b", "#f0c973", "#ffeaad"];

  function scene(f) {
    // 0..23: シャカシャカ振る（3回の小気味いい揺れ）
    // 24..39: 傾けて竹の棒がすっと飛び出す
    // 40..47: 棒が引っ込み元へ戻る
    let tilt = 0.28, shakeX = 0, shakeY = 0, stickOut = 5.5, showLines = false;
    if (f < 24) {
      const s = Math.sin(f / 4 * Math.PI);
      tilt = 0.28 + s * 0.14;
      shakeX = s * 1.4;
      shakeY = Math.sin(f / 4 * Math.PI * 2) * 2.6;
      stickOut = 5.5 + Math.max(0, Math.sin(f / 4 * Math.PI * 2)) * 1.2;
      showLines = Math.abs(Math.cos(f / 4 * Math.PI)) > 0.35;
    } else if (f < 31) {
      const p = (f - 24) / 7;
      const ease = 1 - (1 - p) * (1 - p);
      tilt = 0.28 + ease * 0.2;
      shakeY = -ease * 1.2;
      stickOut = 5.5 + ease * 9.5;
    } else if (f < 41) {
      tilt = 0.48;
      shakeY = -1.2;
      stickOut = 15.0;
    } else {
      const p = (f - 41) / 7;
      tilt = 0.48 - p * 0.2;
      shakeY = -1.2 * (1 - p);
      stickOut = 15.0 - p * 9.5;
    }

    const cx = 31 + shakeX, cy = 40 + shakeY;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function tr(u, v) {
      return [cx + u * ca - v * sa, cy + u * sa + v * ca];
    }

    // 1. 飛び出す細い竹の棒（奥に描くが、上蓋の穴から伸びる位置に）
    // 上面穴の位置：v = -17
    if (stickOut > 0.5) {
      part(() => {
        const vTop = -17 - stickOut;
        const vBot = -16.5;
        for (let v = vTop; v <= vBot; v += 0.4) {
          for (let u = -1.8; u <= 1.8; u += 0.4) {
            const p = tr(u, v);
            const isTipRed = v < vTop + 3.2;
            if (isTipRed) {
              px(p[0], p[1], u < 0 ? VERM[3] : VERM[2]);
            } else {
              px(p[0], p[1], pick(BAMB, 0.72 - u * 0.16, Math.round(p[0]), Math.round(p[1]), 0.2));
            }
          }
        }
        // 棒の先に細い金帯（文字なし）
        for (let u = -1.8; u <= 1.8; u += 0.5) {
          const p = tr(u, vTop + 3.8);
          px(p[0], p[1], GOLD[2]);
        }
      }, K, 1);
    }

    // 2. 六角木筒本体（3つの見える面：左朱色・中央黒・右朱色）
    part(() => {
      const topV = -17, botV = 18;
      // 六角形の見えている横幅
      for (let v = topV; v <= botV; v += 0.45) {
        for (let u = -12.5; u <= 12.5; u += 0.45) {
          // 六角形の面パース：上下にわずかな丸みカーブ
          let curveV = 0;
          if (u < -5) curveV = ((-5 - u) / 7.5) * 2.4;
          else if (u > 5) curveV = ((u - 5) / 7.5) * 2.4;
          const p = tr(u, v - curveV);

          const isCap = v < topV + 3.8 || v > botV - 3.8;
          const isGoldBand = Math.abs(v - (topV + 4.4)) < 0.85 || Math.abs(v - (botV - 4.4)) < 0.85;
          const isEdge = Math.abs(u + 5) < 0.65 || Math.abs(u - 5) < 0.65;

          if (isCap) {
            // 上下の漆黒口金
            const l = u < -5 ? 0.55 : u < 5 ? 0.72 : 0.28;
            px(p[0], p[1], pick(BLK, l, Math.round(p[0]), Math.round(p[1]), 0.3));
          } else if (isGoldBand) {
            px(p[0], p[1], pick(GOLD, u < 0 ? 0.85 : 0.48, Math.round(p[0]), Math.round(p[1]), 0.2));
          } else if (isEdge) {
            px(p[0], p[1], GOLD[1]);
          } else if (u < -5) {
            // 左面：明るい朱色（光を受ける）
            const l = 0.86 - (v - topV) * 0.008;
            px(p[0], p[1], pick(VERM, l, Math.round(p[0]), Math.round(p[1]), 0.35));
          } else if (u <= 5) {
            // 中央面：深い漆黒＋金の紋様（花菱・文字一切なし）
            const dDiam = Math.abs(u) + Math.abs(v) * 0.7;
            const inDiam = (Math.abs(dDiam - 5.2) < 0.85) || (Math.abs(u) < 1.1 && Math.abs(v) < 1.1);
            const inLine = Math.abs(u) > 3.1 && Math.abs(u) < 3.9 && Math.abs(v) < 9.5;
            if (inDiam || inLine) {
              px(p[0], p[1], pick(GOLD, 0.72 - u * 0.04 - v * 0.015, Math.round(p[0]), Math.round(p[1]), 0.2));
            } else {
              px(p[0], p[1], pick(BLK, 0.52 - u * 0.05 - (v - topV) * 0.006, Math.round(p[0]), Math.round(p[1]), 0.3));
            }
          } else {
            // 右面：影の朱色
            const l = 0.38 - (u - 5) * 0.025;
            px(p[0], p[1], pick(VERM, l, Math.round(p[0]), Math.round(p[1]), 0.35));
          }
        }
      }

      // 六角形の上面フタ（3/4パースで見える黒漆＋金の六角縁＋中央丸穴）
      for (let u = -12.5; u <= 12.5; u += 0.45) {
        const hwV = Math.max(0, 5.2 - Math.abs(u) * 0.22);
        for (let vv = -hwV; vv <= hwV; vv += 0.45) {
          const p = tr(u, topV - 1.2 + vv);
          const distHole = Math.sqrt(u * u + (vv * 1.6) ** 2);
          if (distHole < 2.3) {
            px(p[0], p[1], "#0d0912"); // 穴の奥
          } else if (distHole < 3.1) {
            px(p[0], p[1], GOLD[2]); // 穴の金縁
          } else {
            px(p[0], p[1], pick(BLK, 0.85 - vv * 0.06, Math.round(p[0]), Math.round(p[1]), 0.25));
          }
        }
      }
      // 漆の鋭い縦光沢ハイライト
      const hl0 = tr(-8.2, topV + 6), hl1 = tr(-8.2, botV - 6);
      seg(hl0[0], hl0[1], hl1[0], hl1[1], "#ff9a85", 1);
    }, K, 1);

    // 3. シャカシャカの動き弧線（振っているとき）
    if (showLines) {
      const m1 = tr(-17, -4), m2 = tr(-16, 5);
      seg(m1[0], m1[1], m2[0], m2[1], "#fff0b0", 1);
      const m3 = tr(17, -2), m4 = tr(16, 7);
      seg(m3[0], m3[1], m4[0], m4[1], "#fff0b0", 1);
      const m5 = tr(-20, -1), m6 = tr(-19, 3);
      seg(m5[0], m5[1], m6[0], m6[1], "#f2c646", 1);
    }

    // 4. 棒が飛び出た瞬間の小さな金色きらめき
    if (f >= 29 && f < 41) {
      const tip = tr(0, -18 - stickOut);
      const t = f - 29;
      const r1 = [0, 1, 2, 3, 2, 1, 1, 2, 2, 1, 0, 0][t];
      star(tip[0] + 5, tip[1] + 1, r1, "#ffeb85");
      if (t >= 3 && t < 10) star(tip[0] - 5, tip[1] + 5, [0, 1, 2, 2, 1, 1, 0][t - 3], "#ff9e7d");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fortune_stick_shaker_play_16bit;
},
function(){
const beetle_rhinoceros_horn_16bit = (() => {
  // 光沢のあるカブトの頭角　12fps・48コマ
  const N = 68;
  const K = "#140b14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i === r ? c : "#ffffff";
      px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 深い赤茶〜漆黒〜キチン質の艶
  const SHELL = ["#1b0f14", "#331a18", "#542a21", "#7a3f2d", "#a65e3e"];
  const RIM = ["#3d2a42", "#6e527a", "#b096c4"];

  // カプセル鎖で太さが変わる角を描く（稜線沿いハイライト＋走る白光）
  function drawHornSeg(pts, pivX, pivY, ca, sa, sweepPos) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const steps = Math.max(8, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.2));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const ux = a[0] + (b[0] - a[0]) * t;
        const uy = a[1] + (b[1] - a[1]) * t;
        const r = a[2] + (b[2] - a[2]) * t;
        const sx = pivX + ux * ca - uy * sa;
        const sy = pivY + ux * sa + uy * ca;
        const R = Math.ceil(r + 0.5);
        for (let dy = -R; dy <= R; dy++) {
          for (let dx = -R; dx <= R; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > r * r) continue;
            const nx = dx / (r || 1), ny = dy / (r || 1);
            const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
            // 光源：左上斜め前
            let l = -0.58 * nx - 0.52 * ny + 0.62 * nz;
            // 右下エッジにわずかな青紫環境光（漆黒に奥行きを出す）
            if (nx > 0.52 && ny > 0.15) {
              px(sx + dx, sy + dy, pick(RIM, 0.35 + nx * 0.4, Math.round(sx + dx), Math.round(sy + dy), 0.3));
              continue;
            }
            // 角の稜線に沿って鋭く走る白い光沢バンド（常時うっすら細い稜線＋走る白光）
            const ridgeDist = Math.abs(nx + 0.34);
            const sweepDist = Math.abs((uy + 22) - sweepPos);
            if (ridgeDist < 0.22 && sweepDist < 5.5) {
              px(sx + dx, sy + dy, sweepDist < 2.6 ? "#ffffff" : "#ffe8c2");
            } else if (ridgeDist < 0.14 && uy < 14 && uy > -27) {
              px(sx + dx, sy + dy, "#e8b48a");
            } else {
              px(sx + dx, sy + dy, pick(SHELL, l * 0.92 + 0.12, Math.round(sx + dx), Math.round(sy + dy), 0.4));
            }
          }
        }
      }
    }
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    // 堂々と少し傾く回転
    const ang = Math.sin(ph) * 0.095;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 34, pivY = 39;
    // 角の稜線に沿って上下に走る鋭い白光
    const sweepPos = ((Math.sin(ph - 0.4) * 0.5 + 0.5) * 44) - 2;

    // 付け根の小さな丸い台影
    const shX = 34 + Math.sin(ph) * 1.2;
    for (let dx = -12; dx <= 12; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if ((dx / 12) ** 2 + (dy / 2.2) ** 2 <= 1) px(shX + dx, 58 + dy, "#4a3f54");
      }
    }

    part(() => {
      // 1. 頭殻の丸い付け根（少し引き締めた土台）
      drawHornSeg([
        [-6, 15, 6.2],
        [0, 14, 7.8],
        [6, 15, 6.2]
      ], pivX, pivY, ca, sa, -99);

      // 2. 太い主幹（力強く反り上がる）
      drawHornSeg([
        [-1, 14, 6.8],
        [0, 6, 5.1],
        [1, -2, 4.3],
        [1, -10, 4.0]
      ], pivX, pivY, ca, sa, sweepPos);

      // 3. Y字の大股・左枝（大きく鋭く開く）
      drawHornSeg([
        [0, -9, 3.8],
        [-8, -16, 3.1],
        [-15, -24, 2.1],
        [-18, -28, 1.2]
      ], pivX, pivY, ca, sa, sweepPos);
      // 左枝の内小爪
      drawHornSeg([
        [-11, -20, 1.9],
        [-7, -27, 1.1]
      ], pivX, pivY, ca, sa, sweepPos);

      // 4. Y字の大股・右枝（大きく鋭く開く）
      drawHornSeg([
        [2, -9, 3.8],
        [10, -16, 3.1],
        [16, -24, 2.1],
        [19, -28, 1.2]
      ], pivX, pivY, ca, sa, sweepPos);
      // 右枝の内小爪
      drawHornSeg([
        [12, -20, 1.9],
        [8, -27, 1.1]
      ], pivX, pivY, ca, sa, sweepPos);

      // 5. 頭角中腹にある小突起（兜らしさを決めるキチン質の棘）
      drawHornSeg([
        [3, 1, 2.4],
        [7, -2, 1.3]
      ], pivX, pivY, ca, sa, sweepPos);

      // 付け根の溝（甲虫の顔の縁の段差）
      for (let u = -9; u <= 9; u += 0.7) {
        const sx = pivX + u * ca - 15 * sa;
        const sy = pivY + u * sa + 15 * ca;
        px(sx, sy + 1, SHELL[0]);
      }
      // 付け根ハイライトの小さな弧
      for (let u = -6; u <= 2; u += 0.6) {
        const sx = pivX + u * ca - 11 * sa;
        const sy = pivY + u * sa + 11 * ca;
        px(sx, sy, SHELL[4]);
      }
    }, K, 1);

    // 鋭い白いきらめき（Y字先端と中腹の稜線）
    const pL = [pivX - 16 * ca + 28 * sa, pivY - 16 * sa - 28 * ca];
    const pR = [pivX + 17 * ca + 28 * sa, pivY + 17 * sa - 28 * ca];
    const pM = [pivX - 1 * ca + 4 * sa, pivY - 1 * sa - 4 * ca];
    const t1 = f % 48;
    if (t1 >= 6 && t1 < 16) star(pL[0], pL[1], [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][t1 - 6], "#ffe8c2");
    const t2 = (f + 22) % 48;
    if (t2 >= 4 && t2 < 14) star(pR[0], pR[1], [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t2 - 4], "#e0c8ff");
    const t3 = (f + 36) % 48;
    if (t3 < 10) star(pM[0] - 2, pM[1], [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t3], "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beetle_rhinoceros_horn_16bit;
},
function(){
const sleigh_bells_leather_strap_16bit = (() => {
  // 革帯に並ぶ冬のそり鈴打楽器　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(3, by0 - t); y <= Math.min(N - 4, by1 + t); y++) {
      for (let x = Math.max(3, bx0 - t); x <= Math.min(N - 4, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i === r ? c : "#ffffff";
      px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
    }
  }

  const LTH = ["#59111c", "#8f1b2b", "#c4303a", "#e85d56", "#ff998a"];
  const GOLD = ["#7a480d", "#b57419", "#e6ab2e", "#ffdd64", "#fff9bd"];
  const MET = ["#5e6678", "#939eb3", "#cfd9eb"];

  function drawBell(cx, cy, r, glintLevel) {
    part(() => {
      ell(cx, cy - r + 0.3, 1.4, 1.2, MET[1]);
      px(cx, cy - r, MET[2]);
      ell(cx, cy, r, r, (x, y) => {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const l = 0.16 + 0.84 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.7 * z) + glintLevel * 0.25;
        return pick(GOLD, l, x, y, 0.35);
      });
      for (let dx = -Math.round(r); dx <= Math.round(r); dx++) {
        const ry = cy + Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * 0.5;
        if (Math.abs(dx) < r - 0.4) px(cx + dx, ry, GOLD[0]);
      }
      seg(cx - 2.0, cy + 2.0, cx + 2.0, cy + 2.0, "#3b2007", 1);
      px(cx, cy + 1.3, "#3b2007");
      px(cx, cy + 2.7, "#3b2007");
      px(cx - 1.8, cy - 1.8, "#ffffff");
      px(cx - 1, cy - 2.2, "#fff8bd");
    }, K, 1);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const swing = Math.sin(ph * 2) * 0.14;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const pivX = 34, pivY = 14;
    function tr(u, v) {
      return [pivX + u * ca - v * sa, pivY + u * sa + v * ca];
    }

    // 1. 持ち手ループ（すっきり横広の赤い革ハンドル・自然に整ったループ）
    part(() => {
      for (let a = 0; a <= Math.PI * 2; a += 0.08) {
        const u = Math.cos(a) * 14.0;
        const v = 7.5 + Math.sin(a) * 6.5;
        const p = tr(u, v);
        const l = 0.7 - Math.sin(a) * 0.25 - Math.cos(a) * 0.1;
        ell(p[0], p[1], 2.2, 2.2, pick(LTH, l, Math.round(p[0]), Math.round(p[1]), 0.25));
      }
      for (let a = 0.2; a < Math.PI * 2; a += 0.48) {
        const p = tr(Math.cos(a) * 14.0, 7.5 + Math.sin(a) * 6.5);
        px(p[0], p[1], "#ffe6c4");
      }
    }, K, 1);

    // 2. 横並びの赤い革帯アーチ＋縦の留め革ベルト＋真鍮金具
    part(() => {
      for (let u = -21; u <= 21; u += 0.5) {
        const norm = u / 21;
        const vCenter = 20.5 + (1 - norm * norm) * 4.2;
        for (let dv = -3.8; dv <= 3.8; dv += 0.5) {
          const p = tr(u, vCenter + dv);
          const l = 0.78 - dv * 0.1 - Math.abs(norm) * 0.18;
          if (Math.abs(dv) > 2.3 && Math.abs(dv) < 3.1 && (Math.round(u) % 4 === 0)) {
            px(p[0], p[1], "#ffddb0");
          } else {
            px(p[0], p[1], pick(LTH, l, Math.round(p[0]), Math.round(p[1]), 0.35));
          }
        }
      }
      // 中央を縦に締める細革ベルト＋上下の金具（顔っぽく見えない自然なデザイン）
      for (let v = 13.5; v <= 26.5; v += 0.5) {
        for (let u = -3.2; u <= 3.2; u += 0.5) {
          const p = tr(u, v);
          px(p[0], p[1], pick(LTH, 0.74 - Math.abs(u) * 0.08, Math.round(p[0]), Math.round(p[1]), 0.3));
        }
      }
      for (const rv of [16.0, 22.8]) {
        const rp = tr(0, rv);
        ell(rp[0], rp[1], 1.4, 1.4, GOLD[2]);
        px(rp[0] - 0.5, rp[1] - 0.5, "#fff8bd");
      }
    }, K, 1);

    // 3. 整然と並ぶ5つの黄金色の丸鈴（左→右にきらめき）
    const bellUs = [-17.5, -8.8, 0, 8.8, 17.5];
    const bellPhase = (f / 48) * 10;
    for (let i = 0; i < 5; i++) {
      const bu = bellUs[i];
      const norm = bu / 21;
      const bv = 30.8 + (1 - norm * norm) * 5.2;
      const bellLag = Math.sin(ph * 2 - i * 0.3) * 0.9;
      const bp = tr(bu + bellLag, bv);
      const waveDist = Math.abs((bellPhase % 5) - i);
      const glint = Math.max(0, 1 - waveDist * 0.9);
      const r = i === 2 ? 5.1 : (i === 1 || i === 3 ? 4.8 : 4.5);
      drawBell(bp[0], bp[1], r, glint);
    }

    // 4. きらめき星
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 9 + 48) % 48;
      if (t < 8) {
        const bu = bellUs[i];
        const norm = bu / 21;
        const bv = 30.8 + (1 - norm * norm) * 5.2;
        const sp = tr(bu - 1, bv - 1.5);
        star(sp[0], sp[1], [0, 1, 2, 3, 2, 1, 1, 0][t], "#ffe875");
      }
    }

    // 5. シャランと鳴る音弧線
    const spd = Math.abs(Math.cos(ph * 2));
    if (spd > 0.55) {
      const sDir = Math.cos(ph * 2) > 0 ? 1 : -1;
      const w1 = tr(sDir * 24, 28), w2 = tr(sDir * 25, 35);
      seg(w1[0], w1[1], w2[0], w2[1], "#fff0b0", 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sleigh_bells_leather_strap_16bit;
},
function(){
const peat_bog_hummock_isle_16bit = (() => {
  // 水苔が盛り上がる湿原の小島　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BOG = ["#291914", "#45291c", "#663c26", "#875332", "#ad784c"];
  const MOSS_G = ["#2b4a26", "#4b7530", "#7ba63e", "#aad154", "#d6ed82"];
  const MOSS_R = ["#52221c", "#7d3524", "#ab4d31", "#cf6e46"];
  const PEAT = ["#2e1b14", "#4d2f22", "#6e432f"];
  const BERRY = ["#8c182c", "#d62e42", "#ff707d"];

  function drawMossLump(cx, cy, rx, ry, redMix) {
    ell(cx, cy, rx, ry, (x, y, u, v) => {
      const n = Math.sin(x * 0.9 + y * 0.6) * 0.14 + Math.cos(x * 0.5 - y * 1.1) * 0.1;
      const d = u * u + v * v;
      const l = 0.72 - u * 0.25 - v * 0.42 + n + (1 - d) * 0.12;
      // 縁や一部に赤茶色のミズゴケ斑
      const useRed = (redMix && (u > 0.25 || v > 0.25 || ((x * 7 + y * 13) % 11 < 3)));
      return pick(useRed ? MOSS_R : MOSS_G, l, x, y, 0.55);
    });
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.sin(ph) * 0.85;

    // 1. 深い茶色の湿原水面（ピートウォーターの楕円プール）
    part(() => {
      // 水面の厚み側面（わずかな浮島感）
      ell(34, 48, 28, 12.2, (x, y, u, v) => {
        const l = 0.28 - v * 0.2 - Math.abs(u) * 0.12;
        return pick(BOG, l, x, y, 0.5);
      });
      // 上の茶色い水面
      ell(34, 45.5, 28, 11.2, (x, y, u, v) => {
        const r = Math.sqrt(u * u + v * v);
        // そっと広がる波紋の輪
        const rip = Math.sin(r * 14 - ph * 2);
        const l = 0.48 - v * 0.26 - Math.abs(u) * 0.15 + (rip > 0.72 ? 0.22 : 0);
        return pick(BOG, l, x, y, 0.55);
      });
      // 水面の細い光沢スジ
      const wx = 12 + Math.sin(ph) * 2;
      seg(wx, 48, wx + 8, 48, BOG[4], 1);
      seg(46 - Math.sin(ph) * 2, 51, 52 - Math.sin(ph) * 2, 51, BOG[4], 1);
      seg(22 + Math.cos(ph) * 1.5, 53, 30 + Math.cos(ph) * 1.5, 53, BOG[3], 1);
    }, K, 1);

    // 2. 泥炭の湿った土台（水ぎわの影と島縁）
    const iy = Math.round(bob);
    part(() => {
      ell(34, 41 + iy, 19.5, 7.2, (x, y, u, v) => {
        return pick(PEAT, 0.65 - v * 0.4 - Math.abs(u) * 0.2, x, y, 0.5);
      });
    }, K, 1);

    // 3. ふっくらと盛り上がる水苔マウンド（黄緑と赤茶の重なり）
    part(() => {
      // 奥側の赤茶系マウンド
      drawMossLump(24, 35 + iy, 9.5, 7.2, true);
      drawMossLump(44, 35 + iy, 9.2, 7.0, true);
      // 左手前・右手前のふっくらした黄緑水苔
      drawMossLump(22, 38 + iy, 8.2, 6.2, false);
      drawMossLump(46, 38 + iy, 7.8, 5.8, false);
      // 中央の大きく盛り上がったメインのハモック（黄緑＋一部赤茶）
      drawMossLump(34, 31 + iy, 12.8, 9.5, false);
      // 裾に混じる赤茶ミズゴケの塊
      drawMossLump(30, 39 + iy, 7.5, 5.2, true);
      drawMossLump(40, 39 + iy, 7.0, 5.0, false);
      // てっぺんの細かい粒状モコモコ感（明るいハイライト粒）
      for (const [mx, my] of [[28, 26], [33, 24], [38, 26], [23, 33], [45, 34], [35, 31], [31, 30]]) {
        px(mx, my + iy, MOSS_G[4]);
        px(mx + 1, my + iy, MOSS_G[3]);
      }
      // 小さなツルコケモモ（赤い湿原の実）
      for (const [bx, by] of [[26, 36], [37, 37], [43, 35]]) {
        ell(bx, by + iy, 1.4, 1.4, BERRY[1]);
        px(bx - 0.4, by - 0.4 + iy, BERRY[2]);
        px(bx + 0.5, by + 0.5 + iy, BERRY[0]);
      }
    }, "#1f2e1c", 1);

    // 4. 小島のてっぺんの細い湿原草・ふわっとした白いワタスゲ（風にそよそよ揺れる）
    const sw = Math.sin(ph) * 2.0;
    part(() => {
      // ワタスゲ2本（目玉に見えない柔らかな斜め綿毛＆淡い穂輪郭）
      seg(31, 24 + iy, 28 + sw, 17 + iy, MOSS_G[1], 1);
      ell(28 + sw, 16 + iy, 2.8, 1.8, "#f0f5ea");
      px(27 + sw, 15 + iy, "#ffffff");
      px(29 + sw, 17 + iy, "#dce6d5");
      seg(37, 25 + iy, 42 + sw * 0.85, 19 + iy, MOSS_G[1], 1);
      ell(42 + sw * 0.85, 18 + iy, 2.4, 1.6, "#f0f5ea");
      px(41 + sw * 0.85, 17 + iy, "#ffffff");
      // 細いスゲの葉
      seg(27, 27 + iy, 22 + sw * 0.7, 21 + iy, MOSS_G[2], 1);
      seg(41, 28 + iy, 47 + sw * 0.7, 23 + iy, MOSS_G[2], 1);
    }, "#42594a", 1);

    // 5. 丸い水苔の表面と水面にきらめく朝露
    const dews = [[29, 27], [36, 29], [21, 35], [44, 37], [32, 37]];
    for (let i = 0; i < dews.length; i++) {
      const [dx, dy] = dews[i];
      const t = (f + i * 9) % 48;
      // 基本の小さな露玉
      px(dx, dy + iy, "#cfeef2");
      if (t < 8) {
        px(dx, dy + iy, "#ffffff");
        if (t >= 2 && t <= 5) {
          px(dx - 1, dy + iy, "#e8fff0");
          px(dx + 1, dy + iy, "#e8fff0");
          px(dx, dy - 1 + iy, "#e8fff0");
          px(dx, dy + 1 + iy, "#e8fff0");
        }
      }
    }
    // 浮遊する水際の小さな波紋ハイライト
    const rp = (f % 24) / 24;
    if (rp < 0.85) {
      const rw = 19 + rp * 7;
      px(34 - rw, 43, BOG[4]);
      px(34 + rw, 43, BOG[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peat_bog_hummock_isle_16bit;
},
function(){
const foam_glider_shark_16bit = (() => {
  // 手投げで飛ぶサメ型の軽飛行機　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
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
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BLU = ["#1b4d8a", "#2b74c2", "#4aa0e8", "#80c9ff", "#c7e9ff"];
  const WHT = ["#9fb1c9", "#ccd7e6", "#e8eef7", "#ffffff"];

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    // 波打つように滑空する上下軌道＆傾き（左向きに飛行）
    const dy = Math.sin(ph) * 4.5;
    const pitch = -Math.cos(ph) * 0.14;
    const roll = Math.sin(ph) * 0.8;
    const ca = Math.cos(pitch), sa = Math.sin(pitch);
    const pivX = 33, pivY = 34 + dy;

    function tr(u, v) {
      return [pivX + u * ca - v * sa, pivY + u * sa + v * ca];
    }

    // 1. 滑空する後ろの気流トレイル（白い風リボン＋粒）
    for (let i = 0; i < 16; i++) {
      const k = (i + f * 0.6) % 16;
      const rx = 55 + k * 0.5;
      const waveY = 34 + Math.sin(ph - i * 0.25) * 4.0;
      if (i % 3 !== 2 && rx < 63) {
        px(38 + i * 1.4, waveY - 3, i < 8 ? "#ffffff" : "#cce8ff");
      }
      if (i % 4 === 1 && rx < 63) {
        px(42 + i * 1.2, waveY + 5, "#d9f0ff");
      }
    }

    // 2. 奥の主翼（傾いて上奥へ覗く・背びれと離して両方くっきり）
    part(() => {
      const p0 = tr(-1, -4), p1 = tr(9, -13 - roll * 1.5);
      const p2 = tr(16, -12 - roll * 1.5), p3 = tr(10, -2);
      poly([p0, p1, p2, p3], (x, y) => pick(BLU, 0.45 - (y - pivY) * 0.03, x, y, 0.35));
      poly([tr(6, -8), tr(10, -11), tr(12, -10), tr(8, -7)], WHT[2]);
    }, K, 1);

    // 3. サメの尾びれ（三日月型の発泡フィン）
    part(() => {
      poly([
        tr(16, -2),
        tr(25, -12),
        tr(23, -3),
        tr(26, 7),
        tr(17, 1)
      ], (x, y) => {
        const foam = ((x * 7 + y * 13) % 17 === 0) ? -0.14 : 0;
        const l = 0.72 - (y - pivY) * 0.04 + foam;
        return pick(BLU, l, x, y, 0.35);
      });
      const t0 = tr(19, -4), t1 = tr(24, -10);
      px(t0[0], t0[1], WHT[3]); px(t1[0], t1[1], WHT[3]);
    }, K, 1);

    // 4. サメ型の背びれ（前寄りにずらして主翼と重ならずくっきり）
    part(() => {
      poly([
        tr(-9, -6),
        tr(-2, -18),
        tr(4, -16),
        tr(2, -5)
      ], (x, y) => {
        const l = 0.85 - (y - (pivY - 18)) * 0.035;
        return pick(BLU, l, x, y, 0.35);
      });
      const s0 = tr(-6, -6), s1 = tr(1, -6);
      px(s0[0], s0[1], WHT[2]); px(s1[0], s1[1], WHT[2]);
    }, K, 1);

    // 5. サメ顔の軽飛行機ボディ（上半分：青フォーム、お腹：白フォーム）
    part(() => {
      for (let u = -25; u <= 20; u += 0.45) {
        const norm = (u + 2) / 23;
        // 胴体の丸み高さ（鼻先は少し丸く、尾へ細くなる）
        let topV, botV;
        if (u < -14) {
          const t = (u + 25) / 11;
          topV = -Math.sin(t * Math.PI * 0.5) * 8.2;
          botV = Math.sin(t * Math.PI * 0.5) * 6.8;
        } else {
          const t = (u + 14) / 34;
          topV = -8.2 + t * 5.8;
          botV = 6.8 - t * 5.6;
        }
        for (let v = topV; v <= botV; v += 0.45) {
          const p = tr(u, v);
          const foam = ((Math.round(p[0]) * 11 + Math.round(p[1]) * 19) % 23 === 0) ? 0.09 : 0;
          // 上の境界：波打つ青白の二色分割
          const splitV = u < -8 ? 2.6 : 1.0 - (u + 8) * 0.08;
          if (v < splitV) {
            const l = 0.85 - (v - topV) / ((botV - topV) || 1) * 0.55 - norm * 0.1 + foam;
            px(p[0], p[1], pick(BLU, l, Math.round(p[0]), Math.round(p[1]), 0.4));
          } else {
            const l = 0.92 - (v - splitV) * 0.09 + foam;
            px(p[0], p[1], pick(WHT, l, Math.round(p[0]), Math.round(p[1]), 0.35));
          }
        }
      }
      // 可愛らしいサメの目（丸く黒い＋白ハイライト）
      const eye = tr(-16, -2.5);
      ell(eye[0], eye[1], 2.0, 2.0, K);
      px(eye[0] - 0.6, eye[1] - 0.6, "#ffffff");

      // にっこり開いたサメ口とギザギザの白い歯
      for (let u = -21; u <= -12; u += 0.6) {
        const mv = 3.2 - (u + 16.5) ** 2 * 0.03;
        const p = tr(u, mv);
        px(p[0], p[1], "#2a2038");
        px(p[0], p[1] + 1, "#d95770");
      }
      for (const tu of [-19, -16.5, -14]) {
        const tp = tr(tu, 3.0);
        px(tp[0], tp[1] - 0.5, "#ffffff");
      }

      // 側面の3本のエラ線
      for (let g = 0; g < 3; g++) {
        const gu = -8 + g * 2.8;
        for (let gv = -2; gv <= 2; gv += 0.6) {
          const gp = tr(gu, gv);
          px(gp[0], gp[1], BLU[0]);
        }
      }

      // 鼻先の小さな白い発泡クッション保護キャップ
      const nose = tr(-24.5, 0);
      ell(nose[0], nose[1], 2.0, 2.8, "#f0f7ff");
      px(nose[0] - 0.5, nose[1] - 1, "#ffffff");
    }, K, 1);

    // 6. 手前の主翼（青と白の発泡ボード・ワイドに張り出して傾く）
    part(() => {
      const p0 = tr(-7, 0), p1 = tr(8, 14 + roll * 2.5);
      const p2 = tr(16, 12 + roll * 2.5), p3 = tr(8, -1);
      poly([p0, p1, p2, p3], (x, y) => {
        const foam = ((x * 9 + y * 15) % 19 === 0) ? 0.08 : 0;
        const l = 0.88 - (y - pivY) * 0.025 + foam;
        return pick(BLU, l, x, y, 0.35);
      });
      // 主翼の白い発泡エッジとストライプ
      poly([tr(0, 3), tr(7, 10 + roll * 1.5), tr(12, 8.5 + roll * 1.5), tr(5, 2)], WHT[3]);
    }, K, 1);

    // 7. 飛行きらめき（翼端と鼻先）
    const k = f % 24;
    if (k < 6) {
      const sp = tr(-22, -4);
      px(sp[0], sp[1], "#ffffff");
      if (k >= 2 && k <= 3) {
        px(sp[0] - 1, sp[1], "#cceeff"); px(sp[0] + 1, sp[1], "#cceeff");
        px(sp[0], sp[1] - 1, "#cceeff"); px(sp[0], sp[1] + 1, "#cceeff");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foam_glider_shark_16bit;
},
function(){
const calligraphy_dip_nib_set_16bit = (() => {
  // 交換用の真鍮ペン先丸缶　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, "#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i === r ? c : "#ffffff";
      px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
    }
  }

  const TIN = ["#181824", "#2c2e40", "#494d66", "#737a99", "#b5bed6"];
  const VEL = ["#11101a", "#1e1a29", "#2e273d"];
  const BRASS = ["#6b4510", "#a6701c", "#d9a232", "#f7d45c", "#fff5b5"];

  // 繊細な黄金色のつけペン先（Gペンシルエット＋丸穴＋スリット）
  function drawNib(ox, oy, ang, sweepDist) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      const len = 26;
      for (let t = 0; t <= len * 2; t++) {
        const u = t / 2; // 0 = 根元、30 = 尖った先端
        const s = u / len;
        // つけペン先特有のプロフィール：円筒根元→くびれ→広い肩→鋭く尖る先端
        let hw;
        if (s < 0.35) hw = 2.6 - s * 1.4;
        else if (s < 0.56) hw = 2.1 + Math.sin((s - 0.35) / 0.21 * Math.PI * 0.5) * 2.2;
        else hw = 4.3 * Math.pow(1 - (s - 0.56) / 0.44, 0.85);

        for (let v = -Math.ceil(hw + 0.5); v <= Math.ceil(hw + 0.5); v += 0.5) {
          if (Math.abs(v) > hw + 0.1) continue;
          const x = ox + v * ca + u * sa;
          const y = oy + v * sa - u * ca;

          // 中央の丸穴（ブリーザーホール）
          if ((u - 16.0) ** 2 + v ** 2 < 1.25 ** 2) {
            px(x, y, "#1b1421");
            continue;
          }
          // 先端へ走る繊細なスリット切り込み
          if (u >= 17.0 && u <= len - 1 && Math.abs(v) < 0.45) {
            px(x, y, sweepDist < 2.5 ? "#ffffff" : "#402407");
            continue;
          }
          // 真鍮の曲面光沢＋左→右へ走る鋭い光沢バンド
          let l = 0.72 - (v / (hw + 0.5)) * 0.48 + (s > 0.6 ? 0.14 : 0);
          if (sweepDist < 5.5) l += (1 - sweepDist / 5.5) * 0.65;
          px(x, y, pick(BRASS, l, Math.round(x), Math.round(y), 0.3));
        }
      }
      // 先端のシャープなハイライト
      const tipX = ox + len * sa, tipY = oy - len * ca;
      px(tipX, tipY, "#fffbe0");
    }, K, 1);
  }

  function scene(f) {
    const cx = 34, cy = 41;
    // 左→右へ走る鋭い光沢の位置（0..68）
    const shineX = ((f % 36) / 36) * 58 + 6;

    // 接地シャドウ
    ell(34, 58, 25, 4.2, "#464b5e");

    // 1. 黒い丸缶の側面（厚み）
    part(() => {
      for (let j = 7; j >= 0; j--) {
        ell(cx, cy + j, 25.5, 13.8, (x, y, u) => {
          const l = 0.42 - u * 0.36 - j * 0.04;
          return pick(TIN, l, x, y, 0.4);
        });
      }
      // 缶の外リム（金属の丸い折り返し縁）
      ell(cx, cy, 25.5, 13.8, (x, y, u, v) => {
        const l = 0.76 - u * 0.25 - v * 0.35;
        return pick(TIN, l, x, y, 0.3);
      });
      // 内側の窪み＆黒いビロード敷きクッション
      ell(cx, cy + 0.5, 22.8, 11.4, (x, y, u, v) => {
        const l = 0.55 - v * 0.35 - u * 0.15;
        return pick(VEL, l, x, y, 0.45);
      });
    }, K, 1);

    // 2. 扇状に並ぶ5本の繊細な黄金色つけペン先（occ≈82%で美しく収める）
    const angles = [-0.62, -0.31, 0.0, 0.31, 0.62];
    const basePts = [
      [25, 45],
      [29, 46],
      [34, 46],
      [39, 46],
      [43, 45]
    ];
    for (let i = 0; i < 5; i++) {
      const bp = basePts[i];
      const ang = angles[i];
      const nibCenterX = bp[0] + Math.sin(ang) * 18;
      const sweepDist = Math.abs(nibCenterX - shineX);
      drawNib(bp[0], bp[1], ang, sweepDist);
    }

    // 3. 手前の丸缶リムをわずかに被せて「缶の中に収まっている」立体感
    for (let a = 0.2; a <= Math.PI - 0.2; a += 0.03) {
      const rx = cx + Math.cos(a) * 24.4;
      const ry = cy + Math.sin(a) * 12.6;
      const rxi = cx + Math.cos(a) * 22.4;
      const ryi = cy + Math.sin(a) * 10.6;
      const l = 0.85 - Math.cos(a) * 0.28;
      px(rx, ry, pick(TIN, l, Math.round(rx), Math.round(ry), 0.2));
      px(rxi, ryi + 1, TIN[2]);
    }
    // 缶前面の金属艶バンド
    const gx = 16 + ((f * 0.6) % 36);
    if (Math.abs(gx - 34) < 18) {
      const u = (gx - 34) / 25.5;
      const gy = cy + Math.sqrt(Math.max(0, 1 - u * u)) * 13.8 + 3;
      px(gx, gy, TIN[4]);
      px(gx + 1, gy, "#ffffff");
    }

    // 4. 繊細なスリット先端を左→右へ順番に走る鋭い星きらめき
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 7 + 48) % 48;
      if (t < 8) {
        const bp = basePts[i];
        const ang = angles[i];
        const sx = bp[0] + Math.sin(ang) * 22;
        const sy = bp[1] - Math.cos(ang) * 22;
        star(sx, sy, [0, 1, 2, 3, 2, 1, 1, 0][t], "#ffe87a");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_dip_nib_set_16bit;
},
function(){
const swim_pull_buoy_foam_16bit = (() => {
  // 泳ぎを鍛える青白プルブイ　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      cache[h] = v;
    }
    return v;
  }

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const idx = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = Math.max(2, by0 - t); y <= Math.min(N - 3, by1 + t); y++) {
      for (let x = Math.max(2, bx0 - t); x <= Math.min(N - 3, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if ((x >= k && tmp[i - k]) || (x + k < N && tmp[i + k]) ||
              (y >= k && tmp[i - k * N]) || (y + k < N && tmp[i + k * N])) {
            base[i] = e;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // はっきり鮮やかなコバルトブルーと清潔な白の二層フォーム
  const BLU = ["#0d2e69", "#1752ad", "#2578de", "#52a8ff", "#a8dcff"];
  const WHT = ["#8c9eb8", "#b9c8db", "#e2ebf5", "#ffffff"];
  const WAT = ["#1a6196", "#3191cc", "#72c9f0", "#d4f5ff", "#ffffff"];

  // くっきり絞ったひょうたん（8の字）断面判定
  function peanutDist(dx, dy) {
    const topD = (dx / 10.6) ** 2 + ((dy + 9.2) / 8.8) ** 2;
    const botD = (dx / 9.8) ** 2 + ((dy - 9.4) / 8.2) ** 2;
    const neck = (dx / 5.2) ** 2 + (dy / 5.8) ** 2;
    return Math.min(topD, botD, neck);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const tilt = Math.sin(ph - 0.5) * 0.06;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const frontX = 25, frontY = 33 + bob;

    // 1. 奥側の水面の波紋リング
    const rip = (f % 24) / 24;
    const rLen = 19 + rip * 6.5;
    part(() => {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const wx = 34 + Math.cos(a) * rLen;
        const wy = 49 + Math.sin(a) * (4.2 + rip * 1.2);
        if (Math.sin(a) < 0.25) px(wx, wy, rip < 0.5 ? WAT[2] : WAT[1]);
      }
      ell(34, 48.5, 22.5, 5.8, (x, y, u, v) => {
        const l = 0.42 - v * 0.28 + Math.sin(ph * 2 + u * 5) * 0.14;
        return pick(WAT, l, x, y, 0.5);
      });
    }, "#14486e", 1);

    // 2. 青と白の二層フォーム製ひょうたん型プルブイ（高速・滑らかな押し出し）
    part(() => {
      const slices = 16;
      for (let s = slices; s >= 0; s--) {
        const t = s / slices;
        const scX = frontX + t * 20;
        const scY = frontY - t * 8.5;
        const isFront = s === 0;
        const isBack = s === slices;
        const step = isFront ? 0.8 : 1.0;

        for (let dy = -19; dy <= 19; dy += step) {
          for (let dx = -12; dx <= 12; dx += step) {
            const pd = peanutDist(dx, dy);
            if (pd > 1.0) continue;
            const rx = dx * ca - dy * sa;
            const ry = dx * sa + dy * ca;
            const pxX = scX + rx, pxY = scY + ry;
            const foamGrain = ((Math.round(pxX) * 11 + Math.round(pxY) * 19) % 21 === 0) ? -0.1 : 0;

            // 青フォーム（上バルーン）と白フォーム（下バルーン）の二層
            const isTopBlue = dy < 0.0;
            const ramp = isTopBlue ? BLU : WHT;

            if (isFront) {
              if (pd > 0.78) {
                px(pxX, pxY, isTopBlue ? BLU[0] : "#4f607a");
                continue;
              }
              if (Math.abs(dy) < 0.9) {
                px(pxX, pxY, "#1e3a6e");
                continue;
              }
              const l = (isTopBlue ? 0.78 : 0.88) - (dy * 0.015) - (dx * 0.016) + foamGrain;
              px(pxX, pxY, pick(ramp, l, Math.round(pxX), Math.round(pxY), 0.35));
            } else if (isBack) {
              px(pxX, pxY, isTopBlue ? BLU[0] : WHT[0]);
            } else {
              if (Math.abs(dy) < 0.95) {
                px(pxX, pxY, "#1c386b");
                continue;
              }
              const l = 0.7 - (dy / 19) * 0.38 - t * 0.14 + foamGrain;
              px(pxX, pxY, pick(ramp, l, Math.round(pxX), Math.round(pxY), 0.35));
            }
          }
        }
      }
      // 手前断面の青フォーム丸み光沢
      for (let a = Math.PI * 1.0; a < Math.PI * 1.85; a += 0.14) {
        px(frontX + Math.cos(a) * 8.2, frontY - 9.2 + Math.sin(a) * 6.5, BLU[4]);
      }
      // 上端稜線のハイライト
      seg(frontX + 2, frontY - 17, frontX + 18, frontY - 24, "#a8dcff", 1);
    }, K, 1);

    // 3. 手前の水しぶき・波頭
    const waveOff = Math.sin(ph * 2) * 1.4;
    part(() => {
      ell(17 + waveOff * 0.4, 48, 6.2, 2.4, (x, y, u, v) => pick(WAT, 0.74 - v * 0.35, x, y, 0.3));
      ell(47 - waveOff * 0.4, 46, 6.8, 2.3, (x, y, u, v) => pick(WAT, 0.7 - v * 0.35, x, y, 0.3));
      seg(13, 47, 21, 48, "#ffffff", 1);
      seg(43, 45, 51, 46, "#ffffff", 1);
    }, "#14486e", 1);

    // 4. ぷかぷか揺れてぴょんと弾ける小さな水しぶき粒
    const drops = [
      { bx: 12, by: 42, vx: -4.5, vy: -9.5, off: 0 },
      { bx: 15, by: 40, vx: -2, vy: -11, off: 12 },
      { bx: 52, by: 41, vx: 4.5, vy: -9, off: 20 },
      { bx: 54, by: 43, vx: 3, vy: -7, off: 34 }
    ];
    for (const d of drops) {
      const t = ((f + d.off) % 24) / 24;
      if (t < 0.72) {
        const p = t / 0.72;
        const dx = d.bx + d.vx * p;
        const dy = d.by + d.vy * p + 12 * p * p;
        px(dx, dy, "#ffffff");
        if (p < 0.5) px(dx, dy + 1, WAT[2]);
      }
    }

    // 5. 青フォームのきらめき
    const sp = f % 36;
    if (sp < 8) {
      const sx = frontX + 6, sy = frontY - 12;
      px(sx, sy, "#ffffff");
      if (sp >= 2 && sp <= 5) {
        px(sx - 1, sy, "#c4ebff"); px(sx + 1, sy, "#c4ebff");
        px(sx, sy - 1, "#c4ebff"); px(sx, sy + 1, "#c4ebff");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f);
    outBuf.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swim_pull_buoy_foam_16bit;
}
]);
