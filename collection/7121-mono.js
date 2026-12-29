window.pixelBatch("7121-mono",[
function(){
const finger_cot_protector_mono = (() => {
  // 指先を守る白い医療用指サック　12fps・36コマ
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

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const bounce = Math.sin(ph) * 4.2;
    const gleamV = (t / 36);
    main.fill(0);

    // 柔らかい接地影
    oval(78, 134, 42 - bounce * 0.6, 7.5, (x, y) => (bayer(x, y) < 0.36 ? K : 0));

    // 斜めではなく堂々と中央に立つ、丸みたっぷりの医療用指サック
    // （ロール縁の奥→開口部の影→立体円筒＆丸ドーム胴体→手前ロール縁）
    const cx = 78;
    const baseY = 112 + bounce;
    const tipY = 48 + bounce;
    const rBase = 33;
    const rTip = 27.5;

    // 1. 奥側ロール縁と内側の暗い穴（開口部が見える少し仰ぎ角度）
    part(() => {
      oval(cx, baseY + 6, rBase + 7, 16, (x, y) => {
        const u = (x - cx) / (rBase + 7);
        return bayer(x, y) < 0.42 + u * 0.35 ? K : W;
      });
      // 内側の空洞（深い網点＋斜線）
      oval(cx, baseY + 9, rBase - 3, 10, (x, y) => {
        const h = ((x + y) % 4 === 0) ? 0.22 : 0;
        return bayer(x, y) < 0.72 + h ? K : W;
      });
    }, 3);

    // 2. 指サック本体（乳白色ゴムの強い丸み立体陰影：網点＋斜線＋リムライト）
    part(() => {
      // 上端ドームから下端胴体まで1ピクセルずつ法線ベースでシェーディング
      const x0 = cx - rBase - 2, x1 = cx + rBase + 2;
      const y0 = tipY - rTip - 2, y1 = baseY + 12;
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          let inside = false;
          let nx = 0, ny = 0, nz = 0;
          let vNorm = 0; // 0=先端, 1=根元
          if (y < tipY) {
            const u = (x - cx) / rTip;
            const v = (y - tipY) / rTip;
            const r2 = u * u + v * v;
            if (r2 <= 1) {
              inside = true;
              nx = u; ny = v; nz = Math.sqrt(Math.max(0, 1 - r2));
              vNorm = 0;
            }
          } else if (y <= baseY + 4) {
            const f = (y - tipY) / (baseY + 4 - tipY);
            const rw = rTip + (rBase - rTip) * f;
            const u = (x - cx) / rw;
            if (Math.abs(u) <= 1) {
              inside = true;
              nx = u; ny = 0; nz = Math.sqrt(Math.max(0, 1 - u * u));
              vNorm = f;
            }
          }
          if (!inside) continue;

          // 左上からの強い照明＋右下の反射光（ゴムらしいもちっとした立体感）
          const lit = -0.56 * nx - 0.36 * ny + 0.74 * nz;
          // 曲線に沿って走る清潔な光沢キラメキ帯
          const specSweep = Math.abs(vNorm - gleamV);
          const isSweep = (nx > -0.62 && nx < -0.22 && specSweep < 0.1);

          // 1) 主ハイライト（くっきり白抜き）
          if (isSweep || (nx > -0.58 && nx < -0.26 && nz > 0.75)) {
            px(x, y, W);
            continue;
          }
          // 2) 右縁のごく細い反射光（リムライトで輪郭の丸みが際立つ）
          if (nx > 0.8 && nx < 0.94 && y > tipY - 12 && y < baseY) {
            px(x, y, bayer(x, y) < 0.22 ? K : W);
            continue;
          }
          // 3) 右側〜下側の深い陰影（はっきりした網点＋斜線ハッチ＋クロスハッチ）
          if (nx > 0.22 || lit < 0.42) {
            const dark = Math.min(0.88, Math.max(0.18, 0.72 - lit * 0.72));
            const h1 = (((x + y) % 5) === 0);
            const h2 = (((x - y + 300) % 7) === 0 && nx > 0.55);
            if (h2) px(x, y, K);
            else if (h1 && dark > 0.32) px(x, y, K);
            else px(x, y, bayer(x, y) < dark ? K : W);
            continue;
          }
          // 4) 中間トーン（なめらかなBayer網点でゴムの丸みを接続）
          const mid = Math.max(0, 0.38 - lit * 0.42);
          px(x, y, bayer(x, y) < mid ? K : W);
        }
      }
      // くるりと厚く巻かれた前面のロール縁リング（丸み陰影付き）
      for (let i = 0; i <= 40; i++) {
        const a = i / 40 * Math.PI; // 手前半円弧
        const rx = rBase + 5;
        const ry = 13.5;
        const px0 = cx + Math.cos(a) * rx;
        const py0 = baseY + 1 + Math.sin(a) * ry;
        const u = Math.cos(a);
        dot(px0, py0, 6.2, (x, y) => {
          const dy = (y - py0) / 6.2;
          // チューブの断面：上側白抜き、下側斜線＆網点
          if (dy < -0.22 && u < 0.35) return W;
          const h = (((x + y) % 4 === 0) && (dy > 0.2 || u > 0.3)) ? 0.3 : 0;
          return bayer(x, y) < 0.22 + Math.max(0, dy) * 0.46 + Math.max(0, u) * 0.28 + h ? K : W;
        });
      }
      // ロール縁上のくっきりした白ツヤ弧線
      for (let i = 6; i < 20; i++) {
        const a = i / 40 * Math.PI;
        px(cx + Math.cos(a) * (rBase + 5), baseY - 2 + Math.sin(a) * 13.5, W);
        px(cx + Math.cos(a) * (rBase + 5), baseY - 1 + Math.sin(a) * 13.5, W);
      }
      // 胴体とロール縁の境目（食い込みの濃い影線）
      for (let i = 4; i < 36; i++) {
        const a = i / 40 * Math.PI;
        px(cx + Math.cos(a) * (rBase + 1), baseY - 4 + Math.sin(a) * 11, K);
      }
    }, 3);

    // 3. 清潔感のある十字キラ星（曲線に沿って順々にきらめく）
    const sy = tipY + 4 + gleamV * (baseY - tipY - 12);
    star(cx - 16, sy - 6, 6 + Math.sin(gleamV * Math.PI) * 5);
    star(cx + 30, 32 + bounce * 0.5, 5 + Math.sin(ph) * 2.5);
    if (Math.sin(ph + 1.8) > 0.2) {
      star(cx - 34, 48 + bounce * 0.4, 5 * Math.sin(ph + 1.8));
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return finger_cot_protector_mono;
},
function(){
const convection_tank_loop_mono = (() => {
  // 赤青の水が巡る対流実験水槽　12fps・36コマ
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
  // 循環ループ上の座標（時計回り：左下温→左上上昇→右上移動→右下沈降→左下戻る）
  function loopPos(u) {
    u = ((u % 1) + 1) % 1;
    const xL = 42, xR = 114, yT = 56, yB = 104;
    if (u < 0.25) {
      const k = u / 0.25;
      return [xL + Math.sin(k * Math.PI) * -4, yB - k * (yB - yT), 0, -1];
    } else if (u < 0.5) {
      const k = (u - 0.25) / 0.25;
      return [xL + k * (xR - xL), yT + Math.sin(k * Math.PI) * -4, 1, 0];
    } else if (u < 0.75) {
      const k = (u - 0.5) / 0.25;
      return [xR + Math.sin(k * Math.PI) * 4, yT + k * (yB - yT), 0, 1];
    } else {
      const k = (u - 0.75) / 0.25;
      return [xR - k * (xR - xL), yB + Math.sin(k * Math.PI) * 4, -1, 0];
    }
  }

  // 静的な水槽外枠・台座を焼き込み＋内部の渦角テーブルで高速化
  const tankBase = new Uint32Array(N * N);
  const swirlMap = new Float32Array(N * N);
  {
    main.fill(0);
    part(() => {
      poly([[16, 120], [140, 120], [136, 132], [20, 132]], (x, y) => bayer(x, y) < 0.56 ? K : W);
      poly([[28, 120], [56, 120], [54, 128], [30, 128]], (x, y) => ((x + y) % 4 === 0) ? K : W);
      poly([[100, 120], [128, 120], [126, 128], [102, 128]], (x, y) => bayer(x, y) < 0.76 ? K : W);
    }, 2);
    part(() => {
      poly([[22, 34], [134, 34], [134, 120], [22, 120]], W);
      line(24, 36, 24, 118, W, 2.6);
      line(132, 36, 132, 118, W, 2.6);
      line(24, 118, 132, 118, W, 2.6);
      line(27, 38, 27, 114, K, 1.2);
      line(129, 38, 129, 114, K, 1.2);
    }, 3);
    tankBase.set(main);
    for (let y = 42; y <= 116; y++) {
      for (let x = 28; x <= 128; x++) {
        const u = (x - 78) / 52, v = (y - 80) / 36;
        swirlMap[y * N + x] = Math.atan2(v, u) * 2 + Math.hypot(u, v) * 4.5;
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const flow = t / 36;
    main.set(tankBase);

    // 2. 水槽内部の対流（左上昇の温流＝斜線＆粒／右沈降の冷流＝濃網点＆渦）
    const ph2 = ph * 2;
    for (let x = 28; x <= 128; x++) {
      const surf = Math.round(44 + Math.sin(x * 0.14 + ph) * 1.6);
      const u = (x - 78) / 52;
      for (let y = 37; y <= 116; y++) {
        const idx = y * N + x;
        if (y < surf - 1) { main[idx] = bayer(x, y) < 0.06 ? K : W; continue; }
        if (y === surf - 1) { main[idx] = W; continue; }
        if (y === surf) { main[idx] = K; continue; }
        const swirl = Math.sin(swirlMap[idx] + ph2) > 0.3;
        if (u < -0.15) {
          const hatch = (((x - y + 200) % 5) === 0) ? 0.25 : 0;
          main[idx] = bayer(x, y) < 0.12 + hatch + (swirl ? 0.18 : 0) ? K : W;
        } else if (u > 0.15) {
          main[idx] = bayer(x, y) < 0.42 + (swirl ? 0.22 : 0) ? K : W;
        } else {
          main[idx] = bayer(x, y) < (swirl ? 0.35 : 0.08) ? K : W;
        }
      }
    }

    // 3. 左下の温水パックと右下の冷水パック
    dot(42, 108, 9.5, (x, y) => (((x - y + 200) % 4 === 0) ? K : W));
    dot(114, 108, 9.5, (x, y) => bayer(x, y) < 0.72 ? K : W);

    // 4. 滑らかに回り続ける対流矢印と泡・温度トレーサー球（時計回り8個）
    for (let i = 0; i < 8; i++) {
      const u = (flow + i / 8) % 1;
      const [px0, py0, dx, dy] = loopPos(u);
      const isWarm = u < 0.5;
      part(() => {
        const tipX = px0 + dx * 6.5, tipY = py0 + dy * 6.5;
        const nx = -dy, ny = dx;
        poly([
          [tipX, tipY],
          [px0 - dx * 4 + nx * 4.8, py0 - dy * 4 + ny * 4.8],
          [px0 - dx * 4 - nx * 4.8, py0 - dy * 4 - ny * 4.8]
        ], isWarm ? W : K);
      }, 1);
      const [tx, ty] = loopPos(u - 0.04);
      dot(tx, ty, isWarm ? 2.5 : 2.2, isWarm ? W : K);
    }

    // 5. 水槽中央のガラス反射線（斜めの白いキラ線）
    line(34, 48, 34, 96, W, 1.8);
    line(122, 48, 122, 74, W, 1.5);

    // 6. 上部から昇る湯気・熱気（36コマ全体周期）
    const stY = 26 - (t / 36) * 14;
    if (stY > 12) {
      part(() => {
        line(40, stY + 7, 43, stY + 3, K, 1.6);
        line(43, stY + 3, 39, stY, K, 1.6);
      }, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return convection_tank_loop_mono;
},
function(){
const bicycle_courier_youth_mono = (() => {
  // 赤い配達鞄の自転車メッセンジャー　12fps・36コマ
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
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    // 元気よく小さく2回弾む
    const hop = Math.abs(Math.sin(ph)) * -5.2;
    // 帽子つばをきゅっと直す手の上下スナップ
    const fix = Math.max(0, Math.sin(ph - 0.6));
    const headTilt = fix * 2.5;
    main.fill(0);

    const hy = 58 + hop;

    // 1. 後ろに背負い気味に見える赤い防水メッセンジャーバッグの肩上端
    part(() => {
      poly([[34, 86 + hop], [62, 82 + hop], [64, 134 + hop], [26, 134 + hop]], (x, y) => {
        const hatch = ((x + y) % 5 === 0) ? 0.24 : 0;
        return bayer(x, y) < 0.6 + hatch ? K : W;
      });
      // 防水フラップの反射白ライン
      line(31, 114 + hop, 58, 112 + hop, W, 3.0);
    }, 3);

    // 2. 上半身（ジャージ）
    part(() => {
      poly([[42, 86 + hop], [108, 86 + hop], [116, 136 + hop], [38, 136 + hop]], (x, y) => {
        const u = (x - 76) / 36;
        // 胸の中央は明るく、脇側は爽やかな網点
        if (Math.abs(u) < 0.35) return bayer(x, y) < 0.08 ? K : W;
        return bayer(x, y) < 0.24 + Math.max(0, u) * 0.26 ? K : W;
      });
      // 襟元のジッパーライン
      line(76, 86 + hop, 76, 108 + hop, K, 2.0);
      // 左胸の斜めメッセンジャーベルト＋バックル金具
      poly([[50, 86 + hop], [64, 86 + hop], [110, 134 + hop], [94, 134 + hop]], (x, y) => {
        return bayer(x, y) < 0.72 ? K : W;
      });
      poly([[72, 104 + hop], [86, 104 + hop], [86, 118 + hop], [72, 118 + hop]], W);
      poly([[75, 107 + hop], [83, 107 + hop], [83, 115 + hop], [75, 115 + hop]], K);
    }, 3);

    // 3. 右脇前にある赤い配達鞄のメインフラップ
    part(() => {
      poly([[84, 108 + hop], [128, 102 + hop], [134, 136 + hop], [88, 138 + hop]], (x, y) => {
        const h = ((x - y + 200) % 5 === 0) ? 0.25 : 0;
        // 左上に少し明るい光面
        if (y < 118 + hop && x < 104) return bayer(x, y) < 0.44 ? K : W;
        return bayer(x, y) < 0.62 + h ? K : W;
      });
      // 反射ストライプ白帯
      line(91, 127 + hop, 130, 122 + hop, W, 3.2);
      // フラップ留め金具
      dot(106, 122 + hop, 3.5, W);
    }, 3);

    // 4. 首とさわやかな笑顔の顔
    part(() => {
      poly([[66, 74 + hop], [86, 74 + hop], [86, 89 + hop], [66, 89 + hop]],
        (x, y) => bayer(x, y) < 0.14 ? K : W);
      oval(76, hy + 2, 23, 21, (x, y) => {
        const u = (x - 76) / 23, v = (y - (hy + 2)) / 21;
        // 顎と右頬に繊細な網点
        return bayer(x, y) < (u * 0.18 + v * 0.14 > 0.16 ? 0.14 : 0.02) ? K : W;
      });
      // 耳
      dot(53, hy + 3, 5.2, W);
      // 明るいぱっちり目と眉
      dot(69, hy + 1, 3.1, K);
      dot(86, hy + 1, 3.1, K);
      px(68, hy, W);
      px(85, hy, W);
      line(64, hy - 5, 72, hy - 6, K, 1.8);
      line(82, hy - 6, 90, hy - 5, K, 1.8);
      // にっこり元気な口元
      line(71, hy + 12, 76, hy + 15, K, 2.0);
      line(76, hy + 15, 83, hy + 11, K, 2.0);
      // 頬のほのかな網点
      dot(63, hy + 8, 3.0, (x, y) => bayer(x, y) < 0.3 ? K : W);
      dot(91, hy + 8, 3.0, (x, y) => bayer(x, y) < 0.3 ? K : W);
    }, 3);

    // 5. 後ろ髪＋黄色いサイクルヘルメット（ツヤ帯と通気スリット）
    part(() => {
      // 後ろ髪のはね
      poly([[49, hy - 6], [42, hy + 8], [52, hy + 10], [56, hy - 2]], K);
      // ヘルメットドーム
      oval(76, hy - 14 + headTilt * 0.4, 27, 20, (x, y) => {
        const u = (x - 76) / 27, v = (y - (hy - 14)) / 20;
        if (u > -0.6 && u < -0.2 && v < 0.1) return W;
        return bayer(x, y) < 0.14 + Math.max(0, u) * 0.25 + Math.max(0, v) * 0.12 ? K : W;
      });
      // 通気スリット3本
      for (const sx of [64, 76, 88]) {
        poly([[sx - 2, hy - 26 + headTilt * 0.4], [sx + 3, hy - 26 + headTilt * 0.4],
              [sx + 2, hy - 16 + headTilt * 0.4], [sx - 2, hy - 16 + headTilt * 0.4]], K);
      }
      // 前つば（バイザー）
      poly([[56, hy - 8 + headTilt], [104, hy - 9 + headTilt],
            [110, hy - 2 + headTilt], [62, hy - 2 + headTilt]], (x, y) => {
        return bayer(x, y) < 0.42 ? K : W;
      });
      line(64, hy - 7 + headTilt, 102, hy - 8 + headTilt, W, 1.5);
      // あご紐ストラップ
      line(56, hy + 4, 68, hy + 21, K, 1.6);
      line(96, hy + 4, 84, hy + 21, K, 1.6);
    }, 3);

    // 6. 帽子つばをきゅっと直す手（グローブ付き）
    part(() => {
      const hyHand = hy - 2 + headTilt - fix * 2;
      // 腕
      poly([[102, 88 + hop], [116, 86 + hop], [122, hyHand + 8], [110, hyHand + 10]],
        (x, y) => bayer(x, y) < 0.18 ? K : W);
      // グローブ（濃い網点＋指の白ハイライト）
      oval(108, hyHand + 2, 9, 7.5, (x, y) => bayer(x, y) < 0.52 ? K : W);
      dot(103, hyHand, 4.2, W);
    }, 2);

    // 7. さわやかなスピード線とキラリ
    if (fix > 0.4) {
      part(() => {
        line(118, hy - 12, 127, hy - 18, K, 2.0);
        line(122, hy - 2, 132, hy - 4, K, 2.0);
      }, 1);
      star(120, 32 + hop, 5);
    }
    const wind = (t % 18) / 18;
    part(() => {
      line(18 + wind * 8, 66, 28 + wind * 8, 66, W, 1.5);
      line(14 + wind * 8, 80, 26 + wind * 8, 80, W, 1.5);
    }, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bicycle_courier_youth_mono;
},
function(){
const cotton_grass_tuffets_mono = (() => {
  // 白い綿毛が揺れるワタスゲの穂　12fps・36コマ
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
  // ふわふわの白い綿玉（放射毛の柔らかシルエット＋下縁の繊細な網点）
  function drawFluff(cx, cy, r, sway) {
    part(() => {
      const n = 18;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        const lean = Math.cos(a) * sway * 0.4;
        const pr = r * (0.76 + (i % 3) * 0.14);
        const fx = cx + Math.cos(a) * pr * 0.65 + lean;
        const fy = cy + Math.sin(a) * pr * 0.62;
        dot(fx, fy, r * 0.36, (x, y) => {
          const u = (x - cx) / r, v = (y - cy) / r;
          return (v > 0.35 && u > -0.2) ? (bayer(x, y) < 0.24 ? K : W) : W;
        });
      }
      // 中央のふっくら白い芯
      dot(cx, cy - 1, r * 0.78, (x, y) => {
        const v = (y - cy) / r;
        if (v < 0.25) return W;
        return bayer(x, y) < (v - 0.25) * 0.36 ? K : W;
      });
      // 繊細な放射毛ライン（少しだけ風に流す）
      for (let i = 0; i < 6; i++) {
        const a = -0.3 + i * 0.55;
        line(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3,
             cx + Math.cos(a) * r * 0.92 + sway * 0.35, cy + Math.sin(a) * r * 0.92, K, 0.9);
      }
      // 穂の付け根の小さなガク（苞片）
      poly([[cx - 4.5, cy + r * 0.55], [cx + 4.5, cy + r * 0.55], [cx, cy + r * 1.1]],
        (x, y) => bayer(x, y) < 0.68 ? K : W);
    }, 2);
  }
  function drawStem(bx, by, tx, ty, bend) {
    const mx = (bx + tx) * 0.5 + bend;
    const my = (by + ty) * 0.5;
    part(() => {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, m = 1 - u;
        const x = m * m * bx + 2 * m * u * mx + u * u * tx;
        const y = m * m * by + 2 * m * u * my + u * u * ty;
        dot(x, y, 2.2 - u * 0.6, (x0, y0) => bayer(x0, y0) < 0.36 ? K : W);
      }
    }, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const wind = Math.sin(ph) * 14;
    const wind2 = Math.sin(ph - 0.5) * 12;
    const wind3 = Math.sin(ph + 0.4) * 11;
    main.fill(0);

    // 1. 湿原の小さな土株ベース（控えめで落ち着いた接地）
    part(() => {
      poly([[48, 128], [62, 118], [94, 118], [108, 128], [96, 132], [60, 132]], (x, y) => {
        const v = (y - 118) / 14;
        return bayer(x, y) < 0.44 + v * 0.32 ? K : W;
      });
    }, 2);

    // 2. 細く揺れる湿原の草葉（根元から放射状に広がる）
    const blades = [
      [62, 122, 34 + wind * 0.25, 96, -7],
      [68, 120, 48 + wind * 0.3, 86, -4],
      [88, 120, 110 + wind * 0.3, 92, 6],
      [94, 122, 122 + wind * 0.25, 106, 8]
    ];
    for (const [bx, by, tx, ty, b] of blades) {
      drawStem(bx, by, tx, ty, b);
    }

    // 3. 3本の主茎（風に合わせて大きくしなる）
    const t1 = [48 + wind2, 69 + Math.abs(wind2) * 0.18];
    const t2 = [76 + wind, 46 + Math.abs(wind) * 0.2];
    const t3 = [106 + wind3, 66 + Math.abs(wind3) * 0.18];
    drawStem(66, 122, t1[0], t1[1], -7 + wind2 * 0.18);
    drawStem(78, 122, t2[0], t2[1], -3 + wind * 0.18);
    drawStem(90, 122, t3[0], t3[1], 6 + wind3 * 0.18);

    // 4. 3つの真っ白なふわふわ綿玉（奥→中央の順に重ねて立体感）
    drawFluff(t1[0], t1[1], 17, wind2);
    drawFluff(t3[0], t3[1], 16, wind3);
    drawFluff(t2[0], t2[1], 20, wind);

    // 5. 涼風の流れる細い曲線と漂う綿毛粒
    const u1 = (t / 36);
    const fx = 34 + u1 * 88;
    const fy = 46 + Math.sin(u1 * Math.PI * 2) * 8;
    part(() => {
      line(fx - 10, fy, fx + 3, fy - 2, W, 1.4);
      dot(fx + 8, fy + 6, 2.8, W);
    }, 1);
    const u2 = ((t + 18) % 36) / 36;
    const fx2 = 38 + u2 * 80;
    const fy2 = 88 + Math.cos(u2 * Math.PI * 2) * 7;
    part(() => {
      dot(fx2, fy2, 2.4, W);
    }, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cotton_grass_tuffets_mono;
},
function(){
const patch_bay_modular_synth_mono = (() => {
  // 色ケーブルが交差するモジュラー盤　12fps・32コマ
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
  // 銀ジャック端子（黒パネル上でくっきり映える六角ナット＋白リング＋黒穴）
  function drawJack(cx, cy) {
    const hex = [];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      hex.push([cx + Math.cos(a) * 6.0, cy + Math.sin(a) * 6.0]);
    }
    poly(hex, W);
    dot(cx, cy, 4.1, K);
    dot(cx, cy, 3.2, (x, y) => ((x - cx) + (y - cy) < 0 ? W : (bayer(x, y) < 0.45 ? K : W)));
    dot(cx, cy, 1.9, K);
  }
  // 回転ツマミ（目盛り弧＋白指針）
  function drawKnob(cx, cy, r, ang) {
    // 周囲の白い目盛り点
    for (let i = -3; i <= 3; i++) {
      const a = -1.57 + i * 0.65;
      px(Math.round(cx + Math.cos(a) * (r + 3.5)), Math.round(cy + Math.sin(a) * (r + 3.5)), W);
    }
    dot(cx, cy, r, W);
    dot(cx, cy, r - 1.5, (x, y) => {
      const u = (x - cx) / r, v = (y - cy) / r;
      return (u + v < -0.2) ? (bayer(x, y) < 0.45 ? K : W) : K;
    });
    line(cx, cy, cx + Math.cos(ang) * (r - 1.5), cy + Math.sin(ang) * (r - 1.5), W, 1.8);
  }
  // 立体交差パッチケーブル（黒縁抜き＋3種類の編み込みディザで色分け表現）
  function drawCable(p0, p1, p2, p3, style) {
    part(() => {
      const segs = 44;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, m = 1 - u;
        const x = m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0];
        const y = m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1];
        const r = 3.8;
        dot(x, y, r, (px0, py0) => {
          const dy = (py0 - y) / r;
          // ケーブル3種の明瞭な編み込み・ディザ質感（赤・青・黄の識別性）
          if (style === 0) {
            // 赤ケーブル相当：太めの斜めストライプ編みディザ
            const stripe = ((Math.floor(i * 0.7) + ((px0 + py0) >> 1)) % 3 === 0);
            return stripe ? K : W;
          } else if (style === 1) {
            // 青ケーブル相当：細かいクロス編み市松ディザ
            const mesh = (((px0 ^ py0) & 1) === 0);
            return (dy < -0.25) ? W : (mesh ? K : W);
          } else {
            // 黄ケーブル相当：明るい白抜きハイライト中心＋細縁ディザ
            return (Math.abs(dy) < 0.45 || bayer(px0, py0) < 0.16) ? W : K;
          }
        });
      }
      // 両端の金属プラグキャップ
      for (const p of [p0, p3]) {
        dot(p[0], p[1], 5.6, (x, y) => ((x - p[0]) + (y - p[1]) < 0 ? W : (bayer(x, y) < 0.55 ? K : W)));
        dot(p[0], p[1], 2.5, W);
      }
    }, 2);
  }

  // 静的な黒モジュラー盤（銀ジャック・ツマミ・モジュール仕切り）を焼き込み
  const panelBase = new Uint32Array(N * N);
  const jacks = [
    [36, 74], [58, 74], [98, 74], [120, 74],
    [36, 98], [58, 98], [98, 98], [120, 98],
    [78, 86]
  ];
  const leds = [
    [36, 36], [58, 36], [78, 36], [98, 36], [120, 36],
    [78, 108]
  ];
  {
    main.fill(0);
    // 外枠（左右の木製ラックフレーム＋濃い黒パネル本体）
    part(() => {
      // 木製サイドパネル
      poly([[14, 20], [22, 20], [22, 128], [14, 128]], (x, y) => {
        const g = (y % 6 === 0) ? 0.2 : 0;
        return bayer(x, y) < 0.34 + g ? K : W;
      });
      poly([[134, 20], [142, 20], [142, 128], [134, 128]], (x, y) => {
        const g = (y % 6 === 0) ? 0.2 : 0;
        return bayer(x, y) < 0.44 + g ? K : W;
      });
      // 黒いメインパネル（わずかなヘアライン質感）
      poly([[22, 20], [134, 20], [134, 128], [22, 128]], (x, y) => {
        const topRim = y < 23 ? 0.45 : 0;
        return bayer(x, y) < 0.94 - topRim * 0.4 ? K : W;
      });
      // 上下レール白枠とモジュール縦区切り線
      line(22, 24, 134, 24, W, 1.4);
      line(22, 124, 134, 124, W, 1.4);
      line(69, 25, 69, 123, W, 1.0);
      line(87, 25, 87, 123, W, 1.0);
      // 四隅の十字ラックネジ
      for (const [sx, sy] of [[27, 27], [129, 27], [27, 121], [129, 121]]) {
        dot(sx, sy, 2.2, W);
        px(sx, sy, K);
      }
      // ツマミ配列
      drawKnob(36, 54, 7.2, -2.2);
      drawKnob(58, 54, 7.2, -0.8);
      drawKnob(98, 54, 7.2, -1.9);
      drawKnob(120, 54, 7.2, -0.5);
      drawKnob(78, 58, 8.8, -1.2);
      // 銀ジャック群（くっきり高コントラスト）
      for (const [jx, jy] of jacks) drawJack(jx, jy);
    }, 2);

    panelBase.set(main);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = t / 32 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.8;
    main.set(panelBase);

    // 1. リズムよく交互に点滅するLED群（白い発光リング＋消灯時は暗い丸）
    const activeIdx = Math.floor(t / 4) % 5;
    for (let i = 0; i < leds.length; i++) {
      const [lx, ly] = leds[i];
      const on = (i === activeIdx) || (i === 5 && (t % 8 < 4)) || (i === ((activeIdx + 2) % 5) && (t % 4 < 2));
      if (on) {
        dot(lx, ly, 4.2, W);
        // さりげないLED十字グロー
        px(lx - 6, ly, W); px(lx + 6, ly, W);
        px(lx, ly - 6, W); px(lx, ly + 6, W);
      } else {
        dot(lx, ly, 3.2, W);
        dot(lx, ly, 2.1, K);
      }
    }

    // 2. 手前に垂れて立体交差する3本のパッチケーブル（各2px黒縁抜きで交差くっきり）
    // 赤相当（太ストライプ編み）：左中→右下
    drawCable([36, 74], [38, 128 + sway], [116, 134 - sway * 0.6], [120, 98], 0);
    // 青相当（クロス市松編み）：右上→左下（赤の上を跨ぐ）
    drawCable([98, 74], [108, 130 - sway * 0.8], [46, 132 + sway], [36, 98], 1);
    // 黄相当（白抜き光沢）：中央→右上ジャック（一番手前をくっきり横断）
    drawCable([58, 98], [62, 122 + sway * 0.7], [84, 118 - sway * 0.5], [98, 98], 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return patch_bay_modular_synth_mono;
},
function(){
const iced_jasmine_flower_tea_mono = (() => {
  // 白い花が浮かぶ冷たいジャスミン茶　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
        if (d > 1.02) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const nx = cx + Math.cos(a) * rx, ny = cy + Math.sin(a) * ry;
      seg(qx, qy, nx, ny, c, w);
      qx = nx; qy = ny;
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const r2 = e * e + 0.5;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  function star(cx, cy, r, onLight) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    if (onLight) {
      part(() => {
        for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
        const k = Math.max(1, Math.floor(r * 0.35));
        for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }, K, 1);
    } else {
      for (let i = -r - 1; i <= r + 1; i++) {
        px(cx + i, cy - 1, K); px(cx + i, cy + 1, K);
        px(cx - 1, cy + i, K); px(cx + 1, cy + i, K);
      }
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      px(cx - 1, cy - 1, W); px(cx + 1, cy + 1, W);
    }
  }

  const CX = 69;
  const TOP_Y = 27;
  const BOT_Y = 132;
  const LIQ_Y = 60;
  const LIQ_BOT = 123;

  function halfW(y) {
    if (y < TOP_Y || y > BOT_Y) return 0;
    if (y < 49) {
      const t = (y - TOP_Y) / 22;
      return 34.5 - t * 6.5;
    }
    if (y < 97) {
      const t = (y - 49) / 48;
      return 28 + Math.sin(t * Math.PI * 0.5) * 16.5;
    }
    const t = (y - 97) / 35;
    return 44.5 * Math.sqrt(Math.max(0.14, 1 - t * t * 0.86));
  }

  // Bake static shadow, glass handle, pitcher silhouette, interior glass backdrop
  const staticBuf = new Uint32Array(N * N);
  cur = main;
  // Ground hatched ellipse shadow
  for (let y = 131; y <= 141; y++) {
    for (let x = CX - 36; x <= CX + 38; x++) {
      const u = (x - (CX + 2)) / 35;
      const v = (y - 135.5) / 5.2;
      const d = u * u + v * v;
      if (d > 1) continue;
      if (d < 0.42 || hatch(x, y, 4, 0, 1, 2) || (d < 0.78 && bayer(x, y) < 0.6)) {
        px(x, y, K);
      }
    }
  }
  // Right curved glass handle
  part(() => {
    arc(CX + 38, 82, 23, 28, -1.24, 1.32, W, 10);
    arc(CX + 38.5, 82, 23, 27.5, -1.16, 1.24, (x, y) => {
      if (y > 95) return (hatch(x, y, 4, 1, 1, 2) || bayer(x, y) < 0.45) ? K : W;
      return (x > CX + 57 && bayer(x, y) < 0.55) ? K : W;
    }, 6);
    arc(CX + 36.5, 81, 20.5, 25.5, -1.1, 0.85, W, 2);
    arc(CX + 41.5, 82, 25.5, 30.5, -0.9, 1.15, K, 1);
    seg(CX + 40, 104, CX + 53, 98, W, 2);
  }, K, 3);

  // Pitcher outer glass wall & left spout
  part(() => {
    for (let y = TOP_Y; y <= BOT_Y; y++) {
      const hw = halfW(y);
      const spout = y < 44 ? Math.max(0, (44 - y) * 0.92) : 0;
      const x0 = Math.round(CX - hw - spout);
      const x1 = Math.round(CX + hw);
      for (let x = x0; x <= x1; x++) {
        const edgeL = x - x0, edgeR = x1 - x;
        const u = (x - CX) / (hw || 1);
        let c = W;
        if (y < LIQ_Y) {
          // Empty upper glass neck with fine woodcut vertical sheen lines
          if (edgeR < 4.5 && !hatch(x, y, 3, 1, 0, 1)) c = K;
          else if (edgeR < 10 && bayer(x, y) < 0.25) c = K;
          else if (edgeL < 3 && y > 35) c = K;
          else if (Math.abs(u - 0.55) < 0.08 && y > 34) c = hatch(x, y, 4, 0, 1, 1) ? K : W;
          else if (edgeL >= 3 && edgeL < 9 && u < -0.5) c = W;
        } else {
          if (edgeR < 3 || edgeL < 3) c = K;
        }
        px(x, y, c);
      }
    }
    // Spout underside engraved shading
    seg(CX - 46, 33, CX - 32, 41, K, 2);
    seg(CX - 42, 30, CX - 28, 36, W, 3);
  }, K, 3);

  // Clear interior upper back ellipse rim line
  arc(CX, 28, 33.5, 8.2, Math.PI + 0.08, Math.PI * 2 - 0.08, K, 2);
  // Subtle curved back-wall hatching behind liquid mouth
  for (let y = 30; y < LIQ_Y - 2; y++) {
    const hw = halfW(y) - 3;
    for (let x = Math.round(CX + hw * 0.35); x <= Math.round(CX + hw); x++) {
      const d = (x - (CX + hw * 0.35)) / (hw * 0.65);
      if (d > 0.1 && bayer(x, y) < d * 0.42 && hatch(x, y, 4, 1, 1, 1)) {
        px(x, y, K);
      }
    }
  }
  staticBuf.set(main);

  function drawTeaLeaf(cx, cy, ang, sc) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = -8; i <= 8; i++) {
      const t = i / 8;
      const hw = (1 - t * t) * 3.1 * sc;
      const lx = cx + i * ca * sc;
      const ly = cy + i * sa * sc * 0.58;
      for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
        const pxX = lx - s * sa;
        const pxY = ly + s * ca;
        px(pxX, pxY, Math.abs(s) < 0.7 ? W : K);
      }
    }
  }

  function drawIceCube(cx, cy, rot, s) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    part(() => {
      for (let dy = -s - 2; dy <= s + 2; dy++) {
        for (let dx = -s - 2; dx <= s + 2; dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (Math.abs(u) <= s * 0.76 && Math.abs(v) <= s * 0.60) {
            let c = W;
            if (v > s * 0.08) {
              // Shaded submerged side facet of ice cube
              c = (u > 0.5 ? (hatch(Math.round(cx + dx), Math.round(cy + dy), 3, 1, 1, 1) || bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.55) : bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.28) ? K : W;
            } else if (u > s * 0.24) {
              c = bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.22 ? K : W;
            }
            px(cx + dx, cy + dy, c);
          }
        }
      }
      // Crisp top facet corner lines
      const tl = [cx + (-s * 0.7) * ca - (-s * 0.52) * sa, cy + (-s * 0.7) * sa + (-s * 0.52) * ca];
      const tr = [cx + (s * 0.7) * ca - (-s * 0.52) * sa, cy + (s * 0.7) * sa + (-s * 0.52) * ca];
      const ml = [cx + (-s * 0.7) * ca - (s * 0.04) * sa, cy + (-s * 0.7) * sa + (s * 0.04) * ca];
      const mr = [cx + (s * 0.7) * ca - (s * 0.04) * sa, cy + (s * 0.7) * sa + (s * 0.04) * ca];
      seg(ml[0], ml[1], mr[0], mr[1], K, 1);
      seg(tl[0], tl[1], tr[0], tr[1], W, 1);
    }, K, 2);
  }

  function drawFlower(cx, cy, ang, sc) {
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = ang + i * (Math.PI * 2 / 5);
        const fx = cx + Math.cos(a) * sc * 7.8;
        const fy = cy + Math.sin(a) * sc * 4.8;
        ell(fx, fy, sc * 4.9, sc * 3.5, (x, y, u, v, d) => {
          if (d > 0.76 && Math.sin(a) > 0.1 && bayer(x, y) < 0.35) return K;
          if (d < 0.3 && Math.abs(v) < 0.25 && u > -0.2 && u < 0.3) return K;
          return W;
        }, a * 0.25);
      }
      // Subtle center ink cup & stippled stamen dots
      ell(cx, cy, sc * 2.8, sc * 2.1, (x, y, u, v, d) => {
        if (d > 0.55) return K;
        return (Math.abs(u) < 0.32 && Math.abs(v) < 0.32) ? K : W;
      });
    }, K, 2);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    main.set(staticBuf);

    // Rich engraved golden tea liquid inside pitcher (darker toward right & base, crisp lit left patch)
    for (let y = LIQ_Y; y <= LIQ_BOT; y++) {
      const hw = Math.max(8, halfW(y) - 4.5);
      const v = (y - LIQ_Y) / (LIQ_BOT - LIQ_Y);
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        // Classic copperplate dark-liquid lighting: bright clear reflection pocket left-center, deep rich crosshatched right & bottom
        let dens = 0.28 + v * 0.36 + (u + 0.15) * 0.42;
        if (y > 110) dens += 0.24;
        if (u > 0.62) dens -= 0.18; // glass caustic rim glow on right edge
        if (u < -0.68) dens -= 0.22; // bright back-scatter on left
        // Wave shading lines near surface
        if (y < LIQ_Y + 9) dens += Math.sin(ph * 2 + u * 6) * 0.06;

        let c = W;
        if (dens > 0.84) c = K;
        else if (dens > 0.66) c = (hatch(x, y, 4, 0, 1, 1) || hatch(x, y, 5, 1, 1, 1) || bayer(x, y) < (dens - 0.52) * 1.4) ? K : W;
        else if (dens > 0.44) c = (bayer(x, y) < (dens - 0.14) || hatch(x, y, 5, 0, 1, 1) && grain(x >> 1, y >> 1) > 0.35) ? K : W;
        else if (dens > 0.16) c = bayer(x, y) < dens * 0.9 ? K : W;
        px(x, y, c);
      }
    }

    // Submerged curved tea leaves at the bottom
    drawTeaLeaf(CX - 15, 108 + Math.round(Math.sin(ph) * 1.6), 0.32 + Math.sin(ph) * 0.12, 1.0);
    drawTeaLeaf(CX + 12, 112 + Math.round(Math.cos(ph) * 1.6), -0.45 - Math.sin(ph) * 0.1, 0.95);
    drawTeaLeaf(CX - 2, 117, 0.08, 0.85);

    // Rising delicate fizz/tea bubbles with black outlines
    for (let i = 0; i < 8; i++) {
      const by = 118 - ((f * 1.45 + i * 16.5) % 52);
      const bx = CX - 22 + ((i * 19) % 44) + Math.sin(ph * 2 + i * 1.3) * 3.0;
      if (by > LIQ_Y + 7) {
        const br = i % 3 === 0 ? 2.6 : 1.7;
        part(() => ell(bx, by, br, br, W), K, 1);
      }
    }

    // Thick clear glass base refraction layer
    for (let y = 122; y <= 130; y++) {
      const hw = Math.max(8, halfW(y) - 3.5);
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        const u = (x - CX) / hw;
        if (y === 123 || y === 127) {
          px(x, y, Math.abs(u) < 0.72 ? W : K);
        } else if (y === 122) {
          px(x, y, K);
        } else {
          const dark = Math.abs(u) > 0.62 || (y === 129 && bayer(x, y) < 0.55) || hatch(x, y, 5, 1, 0, 1);
          px(x, y, dark ? K : W);
        }
      }
    }
    seg(CX - 21, 125, CX + 13, 125, W, 2);

    // Crisp liquid surface ellipse with light stippled ripples
    const surfRx = 29.5, surfRy = 9.0;
    ell(CX, LIQ_Y, surfRx + 2.2, surfRy + 1.8, K);
    ell(CX, LIQ_Y, surfRx, surfRy, (x, y, u, v) => {
      const rip = Math.sin(ph * 2 + Math.hypot(u * 1.1, v) * 8.5);
      if (rip > 0.72) return K;
      return bayer(x, y) < (0.10 + Math.max(0, u * 0.14) + Math.max(0, -v * 0.08)) ? K : W;
    });

    // Expanding concentric ripple ring
    const rp = (f % 24) / 24;
    arc(CX, LIQ_Y, 7 + rp * 18, 2.2 + rp * 5.2, 0.25, 2.9, K, 1);

    // Rotating floating ice cubes & white jasmine flowers on water surface
    const floaters = [
      { kind: "ice", a: ph, r: 16.5, s: 9.2, rot: ph * 0.5 },
      { kind: "ice", a: ph + Math.PI * 0.94, r: 14.5, s: 8.2, rot: -ph * 0.5 + 0.45 },
      { kind: "flower", a: ph + Math.PI * 0.36, r: 13.5, sc: 1.05, spin: ph },
      { kind: "flower", a: ph + Math.PI * 1.48, r: 15.8, sc: 0.92, spin: -ph * 0.5 + 1.1 },
      { kind: "petal", a: ph + Math.PI * 1.84, r: 19.5 }
    ];
    for (const it of floaters) {
      it.x = CX + Math.cos(it.a) * it.r;
      it.y = LIQ_Y + Math.sin(it.a) * (it.r * 0.32) + Math.sin(ph * 2 + it.a) * 1.4;
    }
    floaters.sort((a, b) => a.y - b.y);
    for (const it of floaters) {
      if (it.kind === "ice") {
        drawIceCube(it.x, it.y - 2, it.rot, it.s);
      } else if (it.kind === "flower") {
        drawFlower(it.x, it.y - 3, it.spin, it.sc);
      } else {
        part(() => ell(it.x, it.y, 4.2, 2.5, W, it.a * 0.5), K, 1);
      }
    }

    // Crisp front glass mouth rim & pouring spout lip
    arc(CX, 31.5, 32.5, 8.6, 0.08, Math.PI - 0.08, K, 4);
    arc(CX, 30.0, 32.5, 8.4, 0.1, Math.PI - 0.1, W, 2);
    seg(CX - 46, 26, CX - 29, 34, K, 4);
    seg(CX - 44, 25.5, CX - 29, 32.5, W, 2);

    // Engraved glass front reflections (strong vertical bold white streak left side + thin rim streak right side)
    const sh = Math.sin(ph) * 1.2;
    seg(CX - 25 + sh * 0.3, 62, CX - 30 + sh * 0.3, 108, K, 6);
    seg(CX - 25 + sh * 0.3, 62, CX - 30 + sh * 0.3, 108, W, 3);
    seg(CX - 20, 74, CX - 23, 93, W, 2);
    seg(CX + 28, 70, CX + 31, 106, W, 2);

    // Condensation droplets with specular dot & bottom shadow
    for (const [dx, dy, dr] of [[CX + 22, 85, 3.0], [CX + 26, 98, 2.4], [CX - 16, 99, 2.8]]) {
      part(() => {
        ell(dx, dy, dr * 0.85, dr * 1.15, (x, y, u, v) => (v > 0.28 || u > 0.3) ? K : W);
        px(dx - 1, dy - 1, W);
      }, K, 1);
    }

    // Crisp diamond sparkles
    const k1 = f % 48;
    if (k1 >= 3 && k1 < 15) {
      const r = [0, 2, 4, 6, 7, 6, 5, 4, 3, 2, 1, 0][k1 - 3];
      star(CX - 34, 46, r, true);
    }
    const k2 = (f + 22) % 48;
    if (k2 >= 3 && k2 < 15) {
      const r = [0, 2, 4, 6, 6, 5, 4, 3, 2, 1, 1, 0][k2 - 3];
      star(CX + 30, 74, r, false);
    }
    // Floating cool vapor droplets drifting upward above pitcher mouth
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const vy = 22 - p * 12;
      const vx = CX - 18 + i * 18 + Math.sin(ph + i * 2.1) * 3.5;
      if (vy > 9 && p < 0.85) {
        part(() => ell(vx, vy, p < 0.4 ? 1.8 : 1.1, p < 0.4 ? 1.8 : 1.1, W), K, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_jasmine_flower_tea_mono;
},
function(){
const airport_baggage_tug_mono = (() => {
  // 荷台を連ねる小さな空港牽引車　12fps・48コマ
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const rx = Math.round(x + i), ry = Math.round(y + j);
      const c = typeof fn === "function" ? fn(rx, ry, i, j) : fn;
      if (c) px(rx, ry, c);
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const r2 = e * e + 0.5;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }

  function drawWheel(cx, cy, r, ang) {
    part(() => {
      ell(cx, cy, r, r, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.56) {
          // Deep black rubber tire with subtle diagonal tread marks on lit top-left
          if (d > 0.78 && d < 0.94 && u < 0.25 && v < 0.25 && ((Math.round(Math.atan2(v, u) * 5)) & 1)) {
            return W;
          }
          return (u < -0.25 && v < -0.35 && bayer(x, y) < 0.35) ? W : K;
        }
        if (d < 0.20) return K;
        return bayer(x, y) < (0.14 + (u + v) * 0.14) ? K : W;
      });
      // Spinning rim spokes & lug bolts
      for (let i = 0; i < 4; i++) {
        const a = ang + i * Math.PI * 0.5;
        const x1 = cx + Math.cos(a) * (r * 0.24);
        const y1 = cy + Math.sin(a) * (r * 0.24);
        const x2 = cx + Math.cos(a) * (r * 0.54);
        const y2 = cy + Math.sin(a) * (r * 0.54);
        seg(x1, y1, x2, y2, K, 2);
        // Tire sidewall white glint dot spinning around
        px(cx + Math.cos(a + 0.35) * (r * 0.76), cy + Math.sin(a + 0.35) * (r * 0.76), W);
      }
      ell(cx - r * 0.14, cy - r * 0.14, 1.4, 1.4, W);
    }, K, 2);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bounceTug = (f % 8 < 4) ? 0 : -2;
    const bounceCart = ((f + 4) % 8 < 4) ? 0 : -2;
    const wAng = -f / 12 * Math.PI * 2;

    // Ground shadows under tug and cart + scrolling runway dashes
    for (let y = 115; y <= 125; y++) {
      for (let x = 16; x <= 142; x++) {
        const d1 = ((x - 47) / 31) ** 2 + ((y - 119.5) / 4.8) ** 2;
        const d2 = ((x - 114) / 29) ** 2 + ((y - 119.5) / 4.5) ** 2;
        if (d1 <= 1 || d2 <= 1) {
          if (Math.min(d1, d2) < 0.45 || hatch(x, y, 4, 0, 1, 2) || bayer(x, y) < 0.5) px(x, y, K);
        }
      }
    }
    // Scrolling tarmac lane markings
    for (let i = 0; i < 4; i++) {
      const lx = 14 + ((i * 34 + f * 6) % 128);
      if (lx + 12 < 143) {
        rect(lx, 127, 13, 3, K);
        rect(lx + 1, 128, 11, 1, W);
      }
    }

    // Trailing comic-ink exhaust puffs behind tug
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 24) / 24;
      if (p < 0.88) {
        const ex = 76 + p * 18;
        const ey = 104 - p * 14 + Math.sin(p * 6.5) * 2.5;
        const er = p < 0.35 ? 4.2 : p < 0.7 ? 5.6 : 2.8;
        part(() => ell(ex, ey, er, er * 0.82, (x, y, u, v) => (v > 0.35 && bayer(x, y) < 0.45) ? K : W), K, 1);
      }
    }

    // Coupler drawbar linking tug to baggage cart
    part(() => {
      seg(71, 101 + bounceTug, 87, 101 + bounceCart, K, 6);
      seg(71, 99.5 + bounceTug, 87, 99.5 + bounceCart, W, 2);
      ell(79, 101 + bounceTug, 3, 3, W);
      px(79, 101 + bounceTug, K);
    }, K, 2);

    // === Baggage Cart (Right) ===
    const cy = bounceCart;
    part(() => {
      // Back tubular metal frame bars
      rect(88, 63 + cy, 5, 36, (x, y) => (x < 90 ? W : K));
      rect(134, 63 + cy, 5, 36, (x, y) => (x < 136 ? W : K));
      rect(90, 65 + cy, 46, 4, (x, y) => (y === 65 + cy ? W : K));

      // Red lower-left suitcase (bold vertical hatch with bright leather straps)
      rect(94, 77 + cy, 24, 18, (x, y, i, j) => {
        if (i >= 4 && i <= 6 || i >= 17 && i <= 19) return (i === 5 || i === 18) ? W : K;
        if (j === 0) return W;
        return (hatch(x, y, 4, 1, 0, 1) && (j > 2 || bayer(x, y) < 0.6)) ? K : W;
      });
      rect(94, 77 + cy, 24, 1, K);
      rect(94, 94 + cy, 24, 1, K);
      rect(103, 72 + cy, 6, 4, W);
      rect(104, 73 + cy, 4, 3, K);
      rect(105, 74 + cy, 2, 2, W);

      // Teal lower-right vertical suitcase (cross-hatched dark tone with white stripe)
      rect(118, 74 + cy, 17, 21, (x, y, i, j) => {
        if (i >= 4 && i <= 6) return W;
        if (j === 0) return W;
        return (hatch(x, y, 4, 1, 1, 1) || (i > 12 && hatch(x, y, 4, -1, 1, 1))) ? K : W;
      });
      rect(118, 74 + cy, 1, 21, K);
      rect(118, 74 + cy, 17, 1, K);

      // Top brown leather steamer trunk (dense stipple/dot shading + metal corner brackets & travel sticker)
      rect(101, 58 + cy, 24, 18, (x, y, i, j) => {
        // Brass corner guards
        if ((i < 4 || i >= 20) && (j < 4 || j >= 14)) return (i === 0 || j === 0) ? W : K;
        // Blank travel sticker label (no text)
        if (i >= 7 && i <= 14 && j >= 7 && j <= 11) {
          if (i === 7 || i === 14 || j === 7 || j === 11) return K;
          return W;
        }
        return (bayer(x, y) < 0.52 + j * 0.025 || (j > 12 && hatch(x, y, 3, 0, 1, 1))) ? K : W;
      });
      rect(101, 58 + cy, 24, 2, K);
      rect(102, 59 + cy, 22, 1, W);
      rect(110, 53 + cy, 7, 5, K);
      rect(112, 55 + cy, 3, 3, W);

      // Cart chassis deck (dark cross-hatched industrial steel with bright white hazard ticks)
      rect(86, 94 + cy, 55, 11, (x, y, i, j) => {
        if (j === 0 || j === 1) return W;
        if (j >= 5 && j <= 7 && (Math.floor(i / 6) & 1) === 0 && i > 4 && i < 50) return W;
        return (j > 8 || bayer(x, y) < 0.65 || hatch(x, y, 3, 1, 1, 1)) ? K : W;
      });
      // Front side rail bars
      rect(88, 94 + cy, 51, 2, K);
      rect(89, 84 + cy, 48, 3, W);
      rect(89, 86 + cy, 48, 1, K);
      rect(89, 71 + cy, 3, 24, W);
      rect(133, 71 + cy, 3, 24, W);
      seg(91, 71 + cy, 91, 94 + cy, K, 1);
      seg(135, 71 + cy, 135, 94 + cy, K, 1);
    }, K, 3);

    // === Compact Yellow Airport Tug (Left) ===
    const ty = bounceTug;
    part(() => {
      // Cab interior backdrop & seat + steering wheel
      rect(39, 55 + ty, 24, 23, K);
      rect(52, 62 + ty, 9, 13, (x, y) => hatch(x, y, 3, 1, 1, 1) ? K : W);
      // Driver silhouette in white safety helmet
      ell(53, 57 + ty, 5.2, 5.0, (x, y, u, v) => (v > 0.25 && u > 0) ? K : W);
      ell(53, 57 + ty, 5.4, 5.0, (x, y, u, v) => (Math.abs(u * u + v * v - 0.85) < 0.35 ? K : null));
      rect(49, 62 + ty, 8, 9, (x, y) => hatch(x, y, 4, 1, -1, 1) ? K : W);
      // Steering column
      seg(41, 74 + ty, 47, 65 + ty, W, 3);
      seg(46, 64 + ty, 49, 67 + ty, K, 2);

      // Sloped windshield glass & cab pillars
      seg(33, 77 + ty, 39, 44 + ty, K, 5);
      seg(34, 75 + ty, 40, 46 + ty, W, 2);
      seg(37, 66 + ty, 39, 53 + ty, W, 1);
      // Rear roof pillar
      seg(63, 45 + ty, 66, 77 + ty, W, 4);
      seg(64.5, 45 + ty, 67.5, 77 + ty, K, 2);
      // Cab roof (crisp white lit top)
      rect(35, 39 + ty, 33, 6, (x, y, i, j) => {
        if (j === 0) return W;
        if (j >= 4) return K;
        return (j === 3 && bayer(x, y) < 0.35) ? K : W;
      });

      // Rounded bright tug hood & body (clean white sunlit upper hood, subtle halftone underside, bold black hazard stripes!)
      for (let y = 74; y <= 103; y++) {
        const x0 = y < 78 ? 22 : (y > 99 ? 20 : 18);
        const x1 = y < 78 ? 69 : 71;
        for (let x = x0; x <= x1; x++) {
          const j = y - 74;
          let c = W;
          if (j < 2) c = W;
          else if (j > 21) c = (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < 0.5) ? K : W;
          else if (j > 14) c = bayer(x, y) < ((j - 14) * 0.08 + (x > 52 ? 0.14 : 0)) ? K : W;
          else if (x > 64) c = bayer(x, y) < 0.35 ? K : W;
          px(x, y + ty, c);
        }
      }
      // Hood ventilation louvers (clean engraved horizontal slots)
      for (let k = 0; k < 3; k++) {
        rect(22, 82 + k * 4 + ty, 10, 2, K);
        rect(23, 81 + k * 4 + ty, 8, 1, W);
      }
      // Diagonal industrial safety hazard chevron band on side panel
      for (let x = 44; x < 67; x++) {
        for (let y = 89; y < 95; y++) {
          if (Math.floor((x + y) / 4) % 2 === 0) px(x, y + ty, K);
        }
      }
      rect(44, 88 + ty, 23, 1, K);
      rect(44, 95 + ty, 23, 1, K);

      // Heavy front & rear steel bumpers (solid black with white bevel edge)
      rect(13, 90 + ty, 6, 12, K);
      rect(14, 91 + ty, 3, 2, W);
      rect(14, 95 + ty, 1, 5, W);
      rect(69, 92 + ty, 6, 10, K);
      rect(71, 93 + ty, 2, 1, W);

      // Glowing bright headlight
      rect(17, 78 + ty, 5, 7, K);
      rect(18, 79 + ty, 3, 5, W);
      // Tail lamp
      rect(68, 79 + ty, 3, 5, K);
      px(69, 81 + ty, W);

      // Dark wheel well cutouts
      ell(31, 103 + ty, 11.5, 10.2, K);
      ell(60, 103 + ty, 11.5, 10.2, K);
    }, K, 3);

    // === Top Flashing Amber Beacon Light ===
    const flash = Math.sin(ph * 4);
    const bright = flash > 0.1;
    const bx = 51, by = 32 + ty;
    part(() => {
      rect(bx - 7, by + 4, 15, 5, (x, y) => (y === by + 4 ? W : K));
      ell(bx, by, 6.2, 6.5, (x, y, u, v) => {
        if (bright) return (v > 0.45 && bayer(x, y) < 0.45) ? K : W;
        return (u < -0.15 && v < 0.2) ? W : (hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.5 ? K : W);
      });
    }, K, 2);
    if (flash > 0.05) {
      const len = flash > 0.65 ? 14 : 9;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [-0.75, -0.7], [0.75, -0.7]]) {
        const x0 = bx + dx * 8.5, y0 = by + dy * 8.5;
        const x1 = bx + dx * (8.5 + len), y1 = by + dy * (8.5 + len);
        seg(x0, y0, x1, y1, K, 4);
        seg(x0, y0, x1, y1, W, 2);
      }
    }

    // === Spinning Wheels ===
    drawWheel(31, 106, 9.6, wAng);
    drawWheel(60, 106, 9.6, wAng);
    drawWheel(98, 106, 8.0, wAng * 1.2);
    drawWheel(127, 106, 8.0, wAng * 1.2);

    // Headlight beam rays flickering slightly forward
    const pulse = (f % 6 < 3) ? 10 : 7;
    seg(12, 80 + ty, 12 - pulse * 0.4, 78 + ty, K, 2);
    seg(12, 83 + ty, 12 - pulse * 0.4, 84 + ty, K, 2);
    seg(12, 81 + ty, 12 - pulse * 0.4, 81 + ty, W, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airport_baggage_tug_mono;
},
function(){
const obsidian_feather_vortex_mono = (() => {
  // 漆黒の羽根が旋回する影の渦　12fps・48コマ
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const r2 = e * e + 0.5;
    for (let y = Math.max(5, by0 - e); y <= Math.min(N - 6, by1 + e); y++) {
      for (let x = Math.max(5, bx0 - e); x <= Math.min(N - 6, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }

  // Sharp engraved obsidian feather: deep black vane, crisp white rim edge, curved white quill, deep barb notches
  function drawFeather(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Double rim: thin white halo outside first so obsidian feathers pop crisply against dark wind ribbons!
    part(() => {
      // Base quill shaft protruding from root
      for (let i = -7; i <= 1; i++) {
        const along = -len * 0.5 + i;
        px(cx + along * ca, cy + along * sa, K);
        px(cx + along * ca - sa, cy + along * sa + ca, W);
      }
      const steps = Math.max(24, Math.round(len * 2.2));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const along = (t - 0.5) * len;
        const curve = Math.sin(t * Math.PI) * 4.4;
        let prof;
        if (t < 0.26) prof = (t / 0.26) * wid * 0.92;
        else prof = Math.pow(1 - (t - 0.26) / 0.74, 0.72) * wid;
        const notch = ((t > 0.28 && t < 0.80) && (Math.abs(t - 0.41) < 0.035 || Math.abs(t - 0.64) < 0.032)) ? 0.36 : 1.0;
        const hw = prof * notch;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w += 0.7) {
          const x = cx + along * ca - (w + curve) * sa;
          const y = cy + along * sa + (w + curve) * ca;
          if (Math.abs(w) <= 0.72) {
            px(x, y, W); // crisp white rachis vein down the middle
          } else if (w < -hw + 1.35) {
            px(x, y, W); // bright carved top edge highlight
          } else if (w < 0) {
            // Subtle engraved barb sheen stripes on lit half of black feather
            const barb = (Math.floor(t * 22 + w * 0.35) % 4 === 0) && bayer(Math.round(x), Math.round(y)) < 0.48;
            px(x, y, barb ? W : K);
          } else {
            px(x, y, K); // solid obsidian shadow side
          }
        }
      }
      // Crisp tip spark
      px(cx + len * 0.48 * ca, cy + len * 0.48 * sa, W);
    }, K, 2);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const CX = 78, CY = 78;

    // 1. Subtle swirling woodcut vortex halftone background bands (strictly bounded radius <= 61)
    for (let y = 16; y <= 140; y++) {
      for (let x = 16; x <= 140; x++) {
        const dx = x - CX, dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > 61 || r < 8) continue;
        const a = Math.atan2(dy, dx);
        const sp = Math.sin(a * 4 + r * 0.145 - ph * 2);
        if (sp > 0.62) {
          const fade = Math.min(1, (61 - r) / 14);
          const dens = (0.28 + (sp - 0.62) * 1.45) * fade;
          if (bayer(x, y) < dens) px(x, y, K);
          else if (sp > 0.85 && fade > 0.5) px(x, y, W);
        }
      }
    }

    // 2. Four flowing manga-style spiral wind ribbons (inked black edge + crisp white ribbon core)
    for (let arm = 0; arm < 4; arm++) {
      const baseA = arm * Math.PI * 0.5 - ph * 2;
      for (let k = 0; k <= 58; k++) {
        const t = k / 58;
        const r = 60 - t * 48;
        const a = baseA + t * 2.55;
        const x = CX + Math.cos(a) * r;
        const y = CY + Math.sin(a) * r;
        const rad = t > 0.18 && t < 0.72 ? 3.2 : 1.7;
        ell(x, y, rad, rad, K);
      }
    }
    for (let arm = 0; arm < 4; arm++) {
      const baseA = arm * Math.PI * 0.5 - ph * 2;
      for (let k = 4; k <= 54; k++) {
        const t = k / 58;
        const r = 60 - t * 48;
        const a = baseA + t * 2.55;
        const x = CX + Math.cos(a) * r;
        const y = CY + Math.sin(a) * r;
        if (k % 2 === 0 || (t > 0.25 && t < 0.75)) {
          ell(x, y, t > 0.22 && t < 0.72 ? 1.35 : 0.8, t > 0.22 && t < 0.72 ? 1.35 : 0.8, W);
        }
      }
    }

    // 3. Swirling shadow embers / wind flecks drawn toward center
    for (let i = 0; i < 16; i++) {
      const t = (f / 48 + i / 16) % 1;
      const r = 56 * (1 - t * 0.78);
      const a = i * 1.9 + t * 4.2 - ph * 2;
      const ex = CX + Math.cos(a) * r;
      const ey = CY + Math.sin(a) * r;
      if (i % 2 === 0) part(() => ell(ex, ey, 1.8, 1.8, W), K, 1);
      else ell(ex, ey, 2.0, 2.0, K);
    }

    // 4. Six razor-sharp obsidian feathers spiraling inward
    const feathers = [
      { off: 0.0, r: 41, len: 39, wid: 7.4, tilt: 0.34 },
      { off: 1.05, r: 34, len: 34, wid: 6.6, tilt: 0.44 },
      { off: 2.10, r: 44, len: 37, wid: 7.1, tilt: 0.30 },
      { off: 3.15, r: 30, len: 32, wid: 6.2, tilt: 0.48 },
      { off: 4.20, r: 42, len: 37, wid: 7.0, tilt: 0.33 },
      { off: 5.25, r: 33, len: 30, wid: 6.0, tilt: 0.44 }
    ];
    for (const fe of feathers) {
      const a = fe.off - ph;
      const rr = fe.r + Math.sin(ph * 2 + fe.off) * 3.4;
      const fx = CX + Math.cos(a) * rr;
      const fy = CY + Math.sin(a) * rr;
      drawFeather(fx, fy, a - Math.PI * 0.5 + fe.tilt, fe.len, fe.wid);
    }

    // 5. Dense spinning core ring with white rim contrast
    part(() => {
      ell(CX, CY, 14.5, 14.5, W);
      ell(CX, CY, 12.2, 12.2, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.36) return W;
        if (d < 0.62 && bayer(x, y) < 0.42) return W;
        return K;
      });
    }, K, 2);

    // 6. Crackling jagged white-inked lightning forks inside the dark eye
    const sparkPhase = f % 12;
    const baseZ = Math.floor(f / 12) * 1.57;
    if (sparkPhase < 9) {
      const len = sparkPhase < 3 ? 16 : sparkPhase < 6 ? 21 : 13;
      for (let b = 0; b < 3; b++) {
        const ba = baseZ + b * 2.09 + (sparkPhase % 2) * 0.25;
        let zx = CX, zy = CY;
        for (let s = 1; s <= 3; s++) {
          const jag = (s % 2 ? 1 : -1) * 4.5;
          const rr = s * (len / 3);
          const nx = CX + Math.cos(ba) * rr - Math.sin(ba) * jag;
          const ny = CY + Math.sin(ba) * rr + Math.cos(ba) * jag;
          seg(zx, zy, nx, ny, K, 4);
          seg(zx, zy, nx, ny, W, 2);
          zx = nx; zy = ny;
        }
      }
      ell(CX, CY, sparkPhase < 4 ? 5.2 : 3.4, sparkPhase < 4 ? 5.2 : 3.4, W);
    } else {
      ell(CX, CY, 3.2, 3.2, W);
      px(CX, CY, K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_feather_vortex_mono;
},
function(){
const floating_market_dawn_mono = (() => {
  // 朝霧に賑わう運河の水上市場　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  const X0 = 16, Y0 = 16, X1 = 139, Y1 = 139, RAD = 24;
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      let inside = true;
      if (x < X0 + RAD && y < Y0 + RAD) inside = (x - (X0 + RAD)) ** 2 + (y - (Y0 + RAD)) ** 2 <= RAD ** 2;
      else if (x > X1 - RAD && y < Y0 + RAD) inside = (x - (X1 - RAD)) ** 2 + (y - (Y0 + RAD)) ** 2 <= RAD ** 2;
      else if (x < X0 + RAD && y > Y1 - RAD) inside = (x - (X0 + RAD)) ** 2 + (y - (Y1 - RAD)) ** 2 <= RAD ** 2;
      else if (x > X1 - RAD && y > Y1 - RAD) inside = (x - (X1 - RAD)) ** 2 + (y - (Y1 - RAD)) ** 2 <= RAD ** 2;
      if (inside) mask[y * N + x] = 1;
    }
  }

  function px(x, y, c, clip = true) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const i = y * N + x;
    if (clip && !mask[i]) return;
    main[i] = c;
  }
  function rect(x, y, w, h, fn, clip = true) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const rx = Math.round(x + i), ry = Math.round(y + j);
      const c = typeof fn === "function" ? fn(rx, ry, i, j) : fn;
      if (c) px(rx, ry, c, clip);
    }
  }
  function ell(cx, cy, rx, ry, fn, clip = true) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c, clip);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1, clip = true) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c, clip);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c, clip);
    }
  }

  // Pre-compute ornate woodcut rounded vignette frame
  const frameBuf = new Uint32Array(N * N);
  const frameMask = new Uint8Array(N * N);
  for (let y = Y0 - 5; y <= Y1 + 5; y++) {
    for (let x = X0 - 5; x <= X1 + 5; x++) {
      if (x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x]) continue;
      let md = 99;
      for (let dy = -5; dy <= 5; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= N) continue;
        for (let dx = -5; dx <= 5; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < N && mask[ny * N + nx]) {
            const d = Math.hypot(dx, dy);
            if (d < md) md = d;
          }
        }
      }
      if (md <= 4.6) {
        frameMask[y * N + x] = 1;
        if (md > 2.2) frameBuf[y * N + x] = K;
        else if (md > 1.1) frameBuf[y * N + x] = W;
        else frameBuf[y * N + x] = K;
      }
    }
  }

  const HORIZON = 71;

  // Bake static sky, distant trees & stilt houses (river & mist & boats animate over this)
  const bgBuf = new Uint32Array(N * N);
  for (let y = Y0; y < HORIZON; y++) {
    const t = (y - Y0) / (HORIZON - Y0);
    for (let x = X0; x <= X1; x++) {
      if (!mask[y * N + x]) continue;
      const dSun = Math.hypot(x - 80, y - 62);
      let dens = (1 - t) * 0.56;
      if (dSun < 22) dens = 0;
      else if (dSun < 36) dens *= (dSun - 22) / 14;
      px(x, y, bayer(x, y) < dens ? K : W);
    }
  }
  // Crisp engraved sunrise disc & halo rays
  ell(80, 62, 10.5, 10.5, W);
  for (let a = Math.PI + 0.12; a < Math.PI * 2 - 0.12; a += 0.28) {
    seg(80 + Math.cos(a) * 14, 62 + Math.sin(a) * 14, 80 + Math.cos(a) * 23, 62 + Math.sin(a) * 23, W, 1);
  }
  // Distant bank foliage silhouettes (dark woodcut treetops with sunlit edge)
  for (let x = X0; x <= X1; x++) {
    const edge = Math.min(x - X0, X1 - x);
    const bushH = edge < 34 ? 19 + Math.round(Math.sin(x * 0.2) * 5 + Math.cos(x * 0.45) * 2) : 7 + Math.round(Math.sin(x * 0.35) * 3);
    for (let y = HORIZON - bushH; y < HORIZON + 2; y++) {
      if (!mask[y * N + x]) continue;
      const v = (HORIZON - y) / (bushH + 1);
      px(x, y, (v > 0.85 && bayer(x, y) < 0.45) ? W : (hatch(x, y, 3, 1, 1, 2) || bayer(x, y) < 0.82 ? K : W));
    }
  }
  // Left stilt wooden house with sloped shingle roof & lit pane
  rect(23, 50, 23, 21, (x, y) => (hatch(x, y, 3, 0, 1, 2) || bayer(x, y) < 0.7 ? K : W));
  for (let i = 0; i < 10; i++) {
    rect(19 + i, 42 + (9 - i), 31 - i * 2, 2, (x, y) => (i === 0 ? W : K));
  }
  rect(30, 56, 6, 6, K);
  rect(31, 57, 4, 4, W);
  // Right stilt wooden house
  rect(109, 53, 21, 18, (x, y) => (hatch(x, y, 3, 0, 1, 2) || bayer(x, y) < 0.78 ? K : W));
  for (let i = 0; i < 9; i++) {
    rect(105 + i, 46 + (8 - i), 29 - i * 2, 2, (x, y) => (i === 0 ? W : K));
  }
  rect(116, 59, 6, 6, K);
  rect(117, 60, 4, 4, W);
  bgBuf.set(main);

  function drawBoat(cx, cy, sc, flip, bob, cargo) {
    const dir = flip ? -1 : 1;
    const y0 = Math.round(cy + bob);
    // Dark reflection shadow on canal surface
    ell(cx, y0 + Math.round(10 * sc), 29 * sc, 5.2 * sc, (x, y) => (hatch(x, y, 3, 0, 1, 2) ? K : W));

    // Piled fruit baskets inside boat
    if (cargo === 1) {
      ell(cx - 5 * dir * sc, y0 - 6 * sc, 9 * sc, 6.2 * sc, (x, y, u, v) => (v > 0.35 && bayer(x, y) < 0.5) ? K : W);
      ell(cx + 6 * dir * sc, y0 - 5 * sc, 8.2 * sc, 5.8 * sc, (x, y, u, v) => (u > 0.25 && hatch(x, y, 3, 1, 1, 1)) ? K : W);
      ell(cx, y0 - 9.5 * sc, 6.2 * sc, 4.4 * sc, W);
      ell(cx - 5 * dir * sc, y0 - 6 * sc, 9.4 * sc, 6.6 * sc, (x, y, u, v) => (Math.abs(u * u + v * v - 0.92) < 0.24 ? K : null));
      ell(cx + 6 * dir * sc, y0 - 5 * sc, 8.6 * sc, 6.2 * sc, (x, y, u, v) => (Math.abs(u * u + v * v - 0.92) < 0.24 ? K : null));
      ell(cx, y0 - 9.5 * sc, 6.6 * sc, 4.8 * sc, (x, y, u, v) => (Math.abs(u * u + v * v - 0.92) < 0.26 ? K : null));
    } else if (cargo === 2) {
      ell(cx - 6 * dir * sc, y0 - 5.5 * sc, 8 * sc, 5.8 * sc, (x, y) => (hatch(x, y, 4, 1, 0, 1) ? K : W));
      ell(cx + 6 * dir * sc, y0 - 5 * sc, 8.8 * sc, 5.5 * sc, (x, y, u, v) => (v > 0.2 && bayer(x, y) < 0.55) ? K : W);
      ell(cx, y0 - 9 * sc, 6.8 * sc, 4.2 * sc, W);
      ell(cx - 6 * dir * sc, y0 - 5.5 * sc, 8.4 * sc, 6.2 * sc, (x, y, u, v) => (Math.abs(u * u + v * v - 0.92) < 0.25 ? K : null));
      ell(cx + 6 * dir * sc, y0 - 5 * sc, 9.2 * sc, 5.9 * sc, (x, y, u, v) => (Math.abs(u * u + v * v - 0.92) < 0.25 ? K : null));
      ell(cx, y0 - 9 * sc, 7.2 * sc, 4.6 * sc, (x, y, u, v) => (Math.abs(u * u + v * v - 0.92) < 0.25 ? K : null));
    } else {
      ell(cx, y0 - 4.5 * sc, 7.5 * sc, 4.2 * sc, W);
      ell(cx, y0 - 4.5 * sc, 7.9 * sc, 4.6 * sc, (x, y, u, v) => (Math.abs(u * u + v * v - 0.9) < 0.3 ? K : null));
    }

    // Boatman in conical woven bamboo hat
    const vx = cx - 16 * dir * sc;
    rect(vx - 3.5 * sc, y0 - 12 * sc, Math.max(4, Math.round(7 * sc)), Math.max(6, Math.round(12 * sc)), K);
    const hatY = y0 - 18 * sc;
    for (let j = 0; j < Math.round(8.5 * sc); j++) {
      const hw = j * 1.45 + 1.2;
      seg(vx - hw, hatY + j, vx + hw, hatY + j, (j < 2 || (j % 2 === 0 && sc > 0.7)) ? W : K, 1);
    }
    seg(vx - 9.5 * sc, hatY + 8.5 * sc, vx + 9.5 * sc, hatY + 8.5 * sc, K, 2);

    // Curved wooden sampan hull with woodcut planking lines & dark gunwale
    const hw = 30 * sc;
    for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
      const u = dx / hw;
      const lift = u * u * 8.5 * sc;
      const topY = Math.round(y0 - lift);
      const botY = Math.round(y0 + (1 - u * u * 0.7) * 9.0 * sc);
      for (let y = topY; y <= botY; y++) {
        let c = K;
        if (y >= topY + 2 && y <= topY + 3 && Math.abs(u) < 0.85) c = W; // crisp sunlit plank rim
        else if (y > topY + 3 && y < botY - 2 && hatch(cx + dx, y, 4, 0, 1, 1) && u < 0.5) c = W;
        px(cx + dx, y, c);
      }
      px(cx + dx, topY - 1, K);
      px(cx + dx, botY + 1, K);
    }
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    main.set(bgBuf);

    // Subtle drifting morning clouds across sunrise sky
    for (const [cx, cy, rw] of [[42, 36, 17], [110, 32, 20], [65, 48, 14]]) {
      const mx = cx + Math.sin(ph) * 3.5;
      ell(mx, cy, rw, 4.4, (x, y, u, v) => (v > 0.35 && bayer(x, y) < 0.38) ? K : W);
    }

    // Horizontal engraved canal water surface
    for (let y = HORIZON; y <= Y1; y++) {
      const t = (y - HORIZON) / (Y1 - HORIZON);
      for (let x = X0; x <= X1; x++) {
        if (!mask[y * N + x]) continue;
        const dx = Math.abs(x - 80);
        const sunPath = Math.max(0, 1 - dx / (16 + t * 30));
        let dens = 0.25 + t * 0.54 - sunPath * 0.38;
        const ripple = hatch(x, y, 4, 0, 1, 1);
        const c = (dens > 0.68 || (ripple && dens > 0.14) || bayer(x, y) < dens * 0.85) ? K : W;
        px(x, y, c);
      }
    }

    // Sparkling shimmering sunrise reflection lane
    for (let y = HORIZON + 3; y < Y1 - 4; y += 4) {
      const spread = 6 + (y - HORIZON) * 0.42;
      const sx = 80 + Math.sin(ph * 2 + y * 0.28) * 5.0;
      const len = 7 + ((y * 5 + f * 6) % 13);
      for (let dx = -len; dx <= len; dx++) {
        if (Math.abs(dx) < spread && ((dx + f) & 1) === 0) px(sx + dx, y, W);
      }
    }

    // Drifting dappled dawn mist band across mid-horizon
    const mistOff = f * 2.1;
    for (let y = 60; y <= 79; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!mask[y * N + x]) continue;
        const w = Math.sin((x - mistOff) * 0.08 + y * 0.18) + Math.sin((x - mistOff * 0.5) * 0.045);
        if (w > 0.72 && bayer(x, y) < 0.66) px(x, y, W);
      }
    }

    // Three floating market boats (back -> front)
    drawBoat(80, 82, 0.55, false, Math.sin(ph + 1.2) * 1.1, 3);
    drawBoat(50, 105, 0.94, false, Math.sin(ph) * 2.0, 1);
    drawBoat(105, 117, 1.0, true, Math.sin(ph + 2.1) * 2.0, 2);

    // Thin foreground mist wisps
    const mist2 = f * 2.6;
    for (let y = 88; y <= 96; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!mask[y * N + x]) continue;
        const w = Math.sin((x - mist2) * 0.068 + y * 0.3);
        if (w > 0.86 && ((x + y) & 1) === 0) px(x, y, W);
      }
    }

    // Crisp white glint diamonds on canal ripples
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 12) % 48;
      if (k < 6) {
        const sx = 63 + (i * 19) % 42;
        const sy = 79 + (i * 13) % 34;
        px(sx, sy, W);
        if (k >= 1 && k <= 4) {
          px(sx - 1, sy, W); px(sx + 1, sy, W);
          px(sx - 2, sy, W); px(sx + 2, sy, W);
          px(sx, sy - 1, W); px(sx, sy + 1, W);
        }
      }
    }

    // Apply crisp double-inked woodcut vignette border
    for (let i = 0; i < N * N; i++) {
      if (frameMask[i]) main[i] = frameBuf[i];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_market_dawn_mono;
},
function(){
const park_outdoor_chess_table_mono = (() => {
  // 石盤が埋め込まれた公園対局机　12fps・48コマ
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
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
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const r2 = e * e + 0.5;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }

  function boardPt(u, v) {
    const topY = 39, botY = 86;
    const y = topY + (botY - topY) * v;
    const halfW = 35.5 + v * 15.0;
    return [78 + (u * 2 - 1) * halfW, y];
  }

  // Bake static carved stone pedestal, tabletop & inlaid 4x4 chess board
  const baseBuf = new Uint32Array(N * N);
  // Cast ground shadow ellipse
  for (let y = 127; y <= 143; y++) {
    for (let x = 36; x <= 122; x++) {
      const d = ((x - 80) / 42) ** 2 + ((y - 135) / 7.2) ** 2;
      if (d <= 1 && (d < 0.42 || hatch(x, y, 4, 0, 1, 2) || bayer(x, y) < 0.45)) px(x, y, K);
    }
  }
  // Fluted round stone pedestal & stepped base
  part(() => {
    ell(78, 127, 30.5, 11.5, (x, y, u, v) => {
      const dens = 0.25 + (u + 0.3) * 0.42 + (v > 0.2 ? 0.25 : 0) + (grain(x >> 1, y >> 1) > 0.86 ? 0.28 : 0);
      return (dens > 0.72 || bayer(x, y) < dens || (u > 0.1 && hatch(x, y, 4, 1, 1, 1))) ? K : W;
    });
    ell(78, 120, 26.5, 9.2, (x, y, u, v) => {
      const dens = 0.14 + Math.max(0, u) * 0.38;
      return bayer(x, y) < dens ? K : W;
    });
    // Cylindrical column shaft with crisp vertical fluting & under-table shadow
    for (let y = 90; y <= 121; y++) {
      for (let x = 60; x <= 96; x++) {
        const u = (x - 78) / 18;
        const under = y < 100 ? (100 - y) * 0.08 : 0;
        const flute = (Math.abs(u) < 0.9 && (Math.round(x - 60) % 7 === 0)) ? 0.32 : 0;
        const dens = 0.16 + (u + 0.4) * 0.48 + under + flute;
        const speck = grain(x >> 1, y >> 1) > 0.9 ? 0.25 : 0;
        px(x, y, (dens + speck > 0.76 || (u > 0.15 && hatch(x, y, 3, 1, 0, 1)) || bayer(x, y) < dens) ? K : W);
      }
    }
    // Small base moss tufts (inked clusters)
    for (const [mx, my] of [[63, 122], [65, 124], [91, 125], [93, 123]]) {
      ell(mx, my, 2.5, 1.8, (x, y) => hatch(x, y, 2, 1, 1, 1) ? K : W);
    }
  }, K, 3);

  // Thick carved stone tabletop
  part(() => {
    for (let j = 15; j >= 0; j--) {
      ell(78, 63 + j, 62, 30.5, (x, y, u) => {
        const dens = 0.24 + (u + 0.25) * 0.48 + (j > 9 ? 0.25 : 0);
        return (dens > 0.75 || hatch(x, y, 4, 1, 1, 1) && u > -0.15 || bayer(x, y) < dens) ? K : W;
      });
    }
    ell(78, 63, 62, 30.5, (x, y, u, v) => {
      const speck = grain(x >> 1, y >> 1) > 0.88 ? 0.26 : 0;
      const dens = 0.08 + Math.max(0, u + 0.1) * 0.24 + Math.max(0, v) * 0.14 + speck;
      return bayer(x, y) < dens ? K : W;
    });
    // Crisp bright beveled rim arc along front lip
    for (let a = 0.08; a < Math.PI - 0.08; a += 0.025) {
      px(78 + Math.cos(a) * 60.5, 63 + Math.sin(a) * 29.5, K);
      px(78 + Math.cos(a) * 59.0, 63 + Math.sin(a) * 28.2, W);
      px(78 + Math.cos(a) * 59.0, 64 + Math.sin(a) * 28.2, W);
    }
  }, K, 3);

  // Inlaid 4x4 checkerboard stone frame
  part(() => {
    poly([boardPt(-0.04, -0.05), boardPt(1.04, -0.05), boardPt(1.04, 1.05), boardPt(-0.04, 1.05)], K);
  }, K, 2);

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const pts = [boardPt(c / 4, r / 4), boardPt((c + 1) / 4, r / 4), boardPt((c + 1) / 4, (r + 1) / 4), boardPt(c / 4, (r + 1) / 4)];
      const isWhite = (r + c) % 2 === 0;
      poly(pts, (x, y) => {
        if (isWhite) {
          return (grain(x >> 1, y >> 1) > 0.92 && bayer(x, y) < 0.25) ? K : W;
        }
        return (hatch(x, y, 4, 1, 1, 2) || hatch(x, y, 4, -1, 1, 1) || bayer(x, y) < 0.72) ? K : W;
      });
    }
  }
  baseBuf.set(main);

  function drawPiece(cx, cy, isDark, sqX, sqY, isJump) {
    // Contact shadow on board square
    ell(sqX, sqY + 3, isJump ? 7.2 : 9.8, isJump ? 3.2 : 4.6, (x, y) => (hatch(x, y, 2, 1, 0, 1) || bayer(x, y) < 0.6) ? K : W);

    part(() => {
      // Turned pedestal base
      ell(cx, cy, 9.6, 5.0, (x, y, u, v) => {
        if (isDark) return (u < -0.35 && v < 0.1) ? W : K;
        return (u > 0.25 || v > 0.35) && bayer(x, y) < 0.52 ? K : W;
      });
      // Sculpted waisted pawn body
      for (let j = 2; j <= 18; j++) {
        const w = j < 6 ? 7.6 : j < 13 ? 4.8 : j < 16 ? 7.2 : 4.2;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const u = dx / w;
          let c = isDark ? K : W;
          if (isDark) {
            if (u < -0.45 && u > -0.82 && j > 2 && j < 17) c = W;
            else if (j === 14 && u < 0.2) c = W;
          } else {
            if (u > 0.25) c = (hatch(Math.round(cx + dx), Math.round(cy - j), 3, 1, 1, 1) || bayer(Math.round(cx + dx), Math.round(cy - j)) < 0.55) ? K : W;
            else if (j === 13) c = K;
          }
          px(cx + dx, cy - j, c);
        }
      }
      // Spherical finial head & crown bead
      ell(cx, cy - 23, 6.0, 6.0, (x, y, u, v) => {
        if (isDark) return (u < -0.25 && v < -0.25 && Math.hypot(u + 0.38, v + 0.38) < 0.45) ? W : K;
        return (u > 0.22 || v > 0.35) && (bayer(x, y) < 0.45 + u * 0.35) ? K : W;
      });
      ell(cx, cy - 29.5, 2.0, 2.0, isDark ? K : W);
    }, K, 2);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    main.set(baseBuf);

    // Subtle swaying grass blades beside pedestal base
    const sw = Math.round(Math.sin(ph) * 2.0);
    seg(41, 128, 37 + sw, 118, K, 2);
    seg(44, 129, 43 + sw, 121, K, 2);
    seg(113, 129, 116 + sw, 120, K, 2);
    seg(110, 129, 111 + sw, 122, K, 2);

    // Diagonal glint sweeping across board squares
    const gl = f % 48;
    if (gl >= 8 && gl < 19) {
      const p = gl - 8;
      const gx = 54 + p * 6.5;
      const gy = 45 + p * 3.2;
      seg(gx - 3, gy, gx + 3, gy, W, 2);
      seg(gx, gy - 3, gx, gy + 3, W, 2);
    }

    // Back dark wooden piece (fixed)
    const bPos = boardPt(0.625, 0.375);
    drawPiece(bPos[0], bPos[1], true, bPos[0], bPos[1], false);

    // Front bright ivory piece hopping right one square and hopping back
    let tMove = 0, arcH = 0;
    if (f >= 10 && f < 22) {
      const p = (f - 10) / 12;
      tMove = p;
      arcH = Math.sin(p * Math.PI) * 24;
    } else if (f >= 22 && f < 34) {
      tMove = 1;
    } else if (f >= 34 && f < 46) {
      const p = (f - 34) / 12;
      tMove = 1 - p;
      arcH = Math.sin(p * Math.PI) * 24;
    }
    const wPos = boardPt(0.375 + tMove * 0.25, 0.625);
    drawPiece(wPos[0], wPos[1] - arcH, false, wPos[0], wPos[1], arcH > 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_outdoor_chess_table_mono;
}
]);
