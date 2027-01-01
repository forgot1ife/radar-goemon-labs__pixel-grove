window.pixelBatch("9911-mono",[
function(){
const stat_black_pen_mono = (() => {
  // 黒いゲルペン　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const R2 = Math.SQRT1_2;
  // u は軸方向(ペン先→尻)、v は軸に直角(正が右下)
  const P = (u, v) => [22 + (u + v) * R2, 136 + (v - u) * R2];
  const Q = (...q) => q.map(p => P(p[0], p[1]));
  const U = (x, y) => ((x - 22) - (y - 136)) * R2;
  const V = (x, y) => ((x - 22) + (y - 136)) * R2;
  const pen = layer(() => {
    // 金属の口金とペン先
    shape(Q([3, -2.5], [24, -9.5], [24, 9.5], [3, 2.5]), (x, y) => {
      const v = V(x, y);
      return v < -2 ? W : v < 3 ? dz(x, y, 0.28) : dz(x, y, 0.7);
    }, 3);
    line(Q([0, 0], [6, 0]), K, 3);
    line(Q([15, -6.5], [15, 6.5]), K, 2);
    // ラバーグリップ
    shape(Q([23, -11.5], [63, -12.5], [63, 12.5], [23, 11.5]), (x, y) => {
      const u = Math.round(U(x, y)), v = V(x, y);
      if (v < -6 && v > -9) return dz(x, y, 0.2);
      return u % 5 < 2 && Math.round(v + 30) % 5 < 2 ? W : K;
    }, 3);
    for (let u = 29; u < 60; u += 7) line(Q([u, 4], [u + 3, 11]), W, 1);
    // 胴軸（黒い艶）
    shape(Q([69, -11.5], [140, -11.5], [140, 11.5], [69, 11.5]), (x, y) => {
      const v = V(x, y);
      if (v >= -7 && v < -3.5) return W;
      if (v >= -3.5 && v < -1.5) return dz(x, y, 0.55);
      if (v > 6 && v < 9) return dz(x, y, 0.6);
      return K;
    }, 3);
    // 銀のリング
    shape(Q([62, -13], [70, -13], [70, 13], [62, 13]), (x, y) => {
      const v = V(x, y);
      return v < 1 ? W : dz(x, y, 0.3 + v / 30);
    }, 2);
    line(Q([66, -11], [66, 11]), K, 1);
    shape(Q([138, -10.5], [153, -10.5], [153, 10.5], [138, 10.5]), (x, y) => dz(x, y, 0.5 + V(x, y) / 22), 3);
    for (const u of [142, 146, 150]) line(Q([u, -10], [u, 10]), K, 1);
    shape(Q([153, -6], [161, -5], [163, 0], [161, 5], [153, 6]), puff(0.15, 0.7), 2, 4);
    // 銀のクリップ
    shape(Q([136, -11], [149, -11], [149, -20], [136, -20]), puff(0.2, 0.5), 2, 4);
    shape(Q([88, -19], [92, -21], [145, -21], [149, -17], [145, -14], [95, -15], [91, -13]), (x, y) => (V(x, y) < -17 ? W : dz(x, y, 0.38)), 2);
    shape(ell(...P(92, -16), 3.6, 3.6), puff(0.15, 0.7), 2, 3);
  });

  function scene(f, a) {
    const k = Math.sin(a * 2) * 0.04;
    put(pen, (x, y) => -(y - 80) * k, (x, y) => (x - 78) * k);
    // 胴軸を滑るハイライト
    const u = 72 + (f % 24) * 3.2;
    if (u < 134) {
      const dx = -(P(u, -5)[1] - 80) * k, dy = (P(u, -5)[0] - 78) * k;
      spark(P(u, -5)[0] + dx, P(u, -5)[1] + dy, 4);
    }
    const t = P(3, 0);
    twinkle(f, 2, t[0] - (t[1] - 80) * k + 1, t[1] + (t[0] - 78) * k - 1, 10);
    twinkle(f, 26, t[0] - (t[1] - 80) * k + 1, t[1] + (t[0] - 78) * k - 1, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_black_pen_mono;
},
function(){
const stat_pencil_yellow_mono = (() => {
  // 黄色い六角鉛筆　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const R2 = Math.SQRT1_2;
  // u は軸方向(芯→消しゴム、左上向き)、v は軸に直角(正が右上)
  const P = (u, v) => [136 + (v - u) * R2, 136 - (u + v) * R2];
  const Q = (...q) => q.map(p => P(p[0], p[1]));
  const U = (x, y) => (-(x - 136) - (y - 136)) * R2;
  const V = (x, y) => ((x - 136) - (y - 136)) * R2;
  const pencil = layer(() => {
    // 木の削り口と六角の塗装（塗装の境目は波形）
    shape(Q([10, -4.5], [38, -13.5], [128, -13.5], [128, 13.5], [38, 13.5], [10, 4.5]), (x, y) => {
      const u = U(x, y), v = V(x, y);
      const edge = 36 + 7 * Math.abs(Math.sin(v * Math.PI / 9 + Math.PI / 2));
      if (u < edge) {
        if (u > edge - 1.6) return K;
        const grain = Math.abs(v - (u - 10) * 0.2) < 0.7 || Math.abs(v + (u - 10) * 0.14) < 0.6;
        return grain ? K : dz(x, y, v < -3 ? 0.4 : 0.1);
      }
      if (u < edge + 1.6) return K;
      if (Math.abs(Math.abs(v) - 4.5) < 0.8) return K;
      if (v > 4.5) return v > 8 && v < 10.5 ? W : dz(x, y, 0.06);
      if (v > -4.5) return dz(x, y, 0.25);
      return dz(x, y, v < -11 ? 0.35 : 0.58);
    }, 3);
    shape(Q([0, 0], [14, -5.6], [12, 0], [14, 5.6]), K, 2);
    line(Q([4, 1], [11, 3]), W, 1);
    // 銀の金具
    shape(Q([128, -14.5], [145, -14.5], [145, 14.5], [128, 14.5]), (x, y) => {
      const u = U(x, y), v = V(x, y);
      if ((u > 131 && u < 133) || (u > 140 && u < 142)) return K;
      return v > 4 && v < 10 ? W : dz(x, y, v > -4 ? 0.22 : 0.62);
    }, 3);
    // ピンクの消しゴム
    shape(Q([145, -13], [157, -13], [163, -9], [165, 0], [163, 9], [157, 13], [145, 13]), (x, y, d, l) => {
      const v = V(x, y);
      return dz(x, y, 0.34 - l * 0.45 - v / 60 + (hash(x, y) > 0.9 ? 0.25 : 0));
    }, 3, 7);
    line(Q([149, 8], [156, 8]), W, 2);
  });

  function scene(f, a) {
    const k = Math.sin(a * 2) * 0.045;
    const dx = (x, y) => -(y - 78) * k, dy = (x, y) => (x - 78) * k;
    put(pencil, dx, dy);
    const at = (u, v) => { const p = P(u, v); return [p[0] - (p[1] - 78) * k, p[1] + (p[0] - 78) * k]; };
    twinkle(f, 4, ...at(6, 2), 9);
    twinkle(f, 28, ...at(6, 2), 7);
    twinkle(f, 16, ...at(137, 7), 7);
    twinkle(f, 40, ...at(80, 9), 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_pencil_yellow_mono;
},
function(){
const stat_white_eraser_mono = (() => {
  // 白い消しゴム　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const block = layer(() => {
    // 消しゴム本体（左端は角を丸く）
    shape([[20, 72], [24, 68], [58, 40], [65, 39], [136, 55], [136, 102], [100, 131], [26, 115], [20, 110]], W, 3);
    shape([[22, 69], [58, 41], [96, 49], [60, 78]], (x, y) => dz(x, y, hash(x, y) > 0.93 ? 0.35 : 0.03), 1);
    shape([[21, 72], [25, 69], [60, 77], [60, 122], [26, 114], [21, 110]], (x, y, d, l) => dz(x, y, 0.16 - l * 0.35 + clamp((y - 92) / 40) * 0.22), 1, 7);
    line([[25, 72], [57, 79]], W, 2);
    // 紙スリーブ
    const band = h => (h > 14 && h < 20) || (h > 24 && h < 27);
    shape([[50, 73], [101, 84], [101, 133], [50, 122]], (x, y) => {
      const h = y - (73 + (x - 50) * 0.22);
      if (band(h)) return W;
      return dz(x, y, 0.66 + clamp((h - 30) / 24) * 0.18);
    }, 2);
    shape([[50, 73], [86, 44], [138, 56], [101, 84]], (x, y, d) => {
      if (d < 2.6 && d >= 1.2) return W;
      return dz(x, y, 0.34 + clamp((x - 80) / 60) * 0.2);
    }, 2);
    shape([[101, 84], [138, 56], [138, 103], [101, 133]], (x, y) => {
      const h = y - (84 - (x - 101) * 0.76);
      if (band(h)) return dz(x, y, 0.22);
      return dz(x, y, 0.86);
    }, 2);
    line([[51, 75], [100, 86], [135, 59]], W, 1);
    line([[55, 70], [86, 46]], W, 1, 2, 2);
  });
  const crumbs = layer(() => {
    for (const q of [[27, 132, 6, 3.4], [43, 139, 4, 2.8], [18, 124, 3, 2.4], [58, 137, 2.4, 2]]) shape(ell(...q), puff(0.1, 0.6), 2, 3);
  });

  function scene(f, a) {
    const k = Math.sin(a * 2) * 0.055;
    const dx = (x, y) => -(y - 128) * k, dy = (x, y) => (x - 78) * k * 0.6;
    put(block, dx, dy);
    put(crumbs);
    const at = (x, y) => [x - (y - 128) * k, y + (x - 78) * k * 0.6];
    twinkle(f, 2, ...at(60, 42), 9);
    twinkle(f, 18, ...at(134, 58), 8);
    twinkle(f, 32, ...at(101, 86), 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_white_eraser_mono;
},
function(){
const stat_glue_bottle_mono = (() => {
  // 液体のりボトル　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const BODY = [[60, 58, 1], [96, 58, 1], [108, 64], [115, 76], [116, 128], [110, 139], [98, 143], [58, 143], [46, 139], [40, 128], [41, 76], [48, 64]];
  const INNER = [[63, 63, 1], [93, 63, 1], [104, 68], [109, 79], [110, 126], [105, 134], [96, 137], [60, 137], [51, 134], [46, 126], [47, 79], [52, 68]];
  const glass = layer(() => {
    shape(sm(BODY), (x, y, d, l) => (d < 6 ? dz(x, y, 0.2 - l * 0.45) : W), 3, 9);
    line(sm(INNER).concat([[63, 63]]), K, 1);
  });
  const inside = layer(() => shape(sm(INNER), W, 0));
  const cap = layer(() => {
    // 首
    shape(rr(63, 49, 30, 12, 3), puff(0.12, 0.5), 2, 5);
    // スポンジ
    shape(sm([[62, 36, 1], [59, 25], [65, 16], [78, 12], [91, 16], [97, 25], [94, 36, 1]]), (x, y, d, l) => {
      const h = hash(x >> 1, y >> 1);
      if (h > 0.8) return K;
      if (h < 0.14) return W;
      return dz(x, y, 0.38 - l * 0.45);
    }, 3, 9);
    shape(rr(55, 34, 46, 17, 4), (x, y) => {
      const u = (x - 78) / 23, n = clamp(0.28 + (u + 0.3) * 0.5);
      return x % 5 === 0 ? K : x % 5 === 1 && u < 0.3 ? W : dz(x, y, n);
    }, 3);
    line([[57, 36], [99, 36]], W, 2);
    line([[57, 48], [99, 48]], K, 2);
  });

  function scene(f, a) {
    put(glass);
    const surf = x => 84 + Math.sin(x * 0.085 + a * 2) * 2.8 + (x - 78) * 0.09 * Math.sin(a * 2 - 1);
    put(inside, 0, 0, (x, y) => {
      const s = surf(x);
      if (y < s - 4) return 0;
      if (y < s) return dz(x, y, 0.12);
      if (y < s + 2) return K;
      if (y < s + 4.5) return W;
      const u = (x - 78) / 32;
      return dz(x, y, 0.24 + clamp(u + 0.2) * 0.32 + clamp((y - 112) / 26) * 0.26);
    });
    // 気泡
    for (const [x, off, r] of [[70, 0, 3.4], [92, 17, 2.6], [81, 33, 2]]) {
      const t = (f + off) % 48;
      const y = 131 - t * 0.82;
      if (y > surf(x) + 7) {
        shape(ell(x + Math.sin(t * Math.PI / 8) * 2, y, r, r), W, 1);
        dot(x + Math.sin(t * Math.PI / 8) * 2, y, dz(x, y, 0.4));
      }
    }
    // ガラスの反射
    cord([[49, 76], [48, 100], [49, 122]], 3);
    line([[55, 72], [55, 88]], W, 2);
    line([[108, 96], [108, 124]], W, 2);
    line([[56, 140], [99, 140]], K, 1);
    put(cap);
    twinkle(f, 8, 53, 70, 8);
    twinkle(f, 30, 100, 132, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_glue_bottle_mono;
},
function(){
const stat_notebook_pink_mono = (() => {
  // ピンクの手帳　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  // 縦方向を少し詰めて栞の揺れる余白を作る
  const fit = p => p.map(q => [q[0], 14 + (q[1] - 10) * 0.91, q[2]]);
  const back = layer(() => {
    shape(fit(sm([[46, 24, 1], [114, 17, 1], [120, 20], [124, 123], [121, 127, 1], [50, 134, 1]])), puff(0.62, 0.4), 3, 6);
    // 小口の紙
    shape(fit([[44, 22], [114, 15], [119, 123], [49, 130]]), W, 2);
    for (const q of [1.8, 4]) {
      line(fit([[112 + q, 20], [117 + q * 0.4, 121]]), K, 1);
      line(fit([[50, 123.5 + q], [116, 117 + q]]), K, 1);
    }
  });
  const COVER = fit([[34, 20], [37, 17], [106, 11], [110, 14], [115, 115], [111, 119], [43, 126], [39, 123]]);
  const front = layer(() => shape(COVER, (x, y, d, l) => dz(x, y, 0.3 - l * 0.4 + (hash(x >> 1, y >> 1) > 0.9 ? 0.2 : 0) + clamp((y - 80) / 60) * 0.16), 3, 7));
  const shine = layer(() => shape(COVER, W, 0));
  const deco = layer(() => {
    // 背表紙
    shape(fit([[35, 20], [45, 17], [52, 124], [41, 125]]), (x, y, d, l) => dz(x, y, 0.58 - l * 0.35), 1, 5);
    line(fit([[47, 17], [54, 124]]), K, 1);
    // ステッチ
    line(fit([[53, 22], [104, 17], [109, 112], [59, 117], [53, 22]]), K, 1, 3, 3);
    // ゴムバンド
    shape(fit([[87, 11], [97, 10], [104, 121], [94, 122]]), (x, y) => (y % 4 === 0 ? dz(x, y, 0.5) : K), 2);
    line(fit([[89, 13], [96, 119]]), W, 1);
    // 金のハート
    const heart = sm([[69, 54, 1], [75, 48], [83, 50], [84, 60], [79, 68], [71, 76, 1], [62, 70], [55, 62], [55, 53], [62, 50]]);
    shape(fit(heart), puff(0.16, 0.7), 3, 8);
    line(fit([[60, 57], [61, 54], [64, 53]]), W, 2);
    line(fit(sm([[69, 58, 1], [75, 53], [80, 56], [77, 64], [70, 71, 1], [63, 65], [59, 58], [63, 54]]).concat([[69, 58]])), K, 1, 2, 2);
  });

  function scene(f, a) {
    const bob = Math.round(Math.sin(a * 2));
    put(back, 0, bob);
    put(front, 0, bob);
    gloss(shine, 0, bob, (f % 48) * 9 - 20, 10);
    put(deco, 0, bob);
    // そよ風に揺れる栞ひも
    const s = Math.sin(a * 2), s2 = Math.sin(a * 2 - 1);
    const y = 117 + bob;
    const tail = [[64, y], [75, y - 1], [76 + s * 3, y + 12], [82 + s2 * 6, y + 25], [75 + s2 * 6, y + 21], [68 + s2 * 6, y + 26], [65 + s * 3, y + 12]];
    shape(tail, (x, yy) => dz(x, yy, ((x - Math.round(s * 2)) % 5 < 2) ? 0.55 : 0.08), 2);
    twinkle(f, 12, 77, 54 + bob, 8);
    twinkle(f, 34, 40, 27 + bob, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_notebook_pink_mono;
},
function(){
const stat_binder_blue_mono = (() => {
  // 青いリングファイル　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const cover = (n, amp = 0.4) => (x, y, d, l) => dz(x, y, n - l * amp + (hash(x, y) > 0.93 ? -0.25 : 0));
  const binder = layer(() => {
    // 裏表紙と右の見出しタブ
    shape([[60, 24], [64, 21], [129, 17], [133, 20], [141, 124], [137, 128], [70, 137], [66, 133]], cover(0.72), 3, 7);
    for (const [y, n] of [[38, 0.04], [60, 0.28], [82, 0.52]]) {
      const x = 128 + (y - 38) * 0.06;
      shape([[x - 6, y], [x + 11, y - 1], [x + 14, y + 3], [x + 15, y + 14], [x - 5, y + 16]], flat(n), 2);
      line([[x + 3, y + 7], [x + 10, y + 6]], n > 0.4 ? W : K, 1, 2, 1);
    }
    // 重なった用紙
    shape([[66, 28], [128, 23], [134, 117], [71, 127]], W, 2);
    line([[71, 124], [133, 114]], K, 1);
    line([[70, 121], [133, 111]], K, 1);
    shape([[66, 26], [125, 21], [131, 108], [70, 118]], (x, y) => (x > 118 ? dz(x, y, clamp((x - 118) / 40)) : W), 2);
    for (let y = 37; y < 104; y += 9) line([[82, y + 1], [124, y - 2.6]], K, 1, 2, 1);
    line([[86, 28], [91, 112]], K, 1, 1, 1);
    line([[91, 31], [112, 29]], K, 3);
    // 開きかけの表紙
    shape([[19, 35], [22, 31], [55, 22], [60, 25], [68, 134], [64, 138], [29, 124], [25, 121]], cover(0.56, 0.45), 3, 8);
    shape([[27, 82], [60, 86], [62, 122], [31, 111]], cover(0.34, 0.35), 1, 6);
    line([[29, 85], [58, 89]], W, 1, 3, 2);
    shape([[29, 43], [50, 39], [52, 58], [31, 61]], W, 2);
    line([[33, 47], [47, 45]], K, 2);
    line([[34, 53], [48, 51]], K, 1, 2, 2);
    // 背
    shape([[56, 23], [67, 24], [76, 136], [65, 137]], (x, y, d, l) => dz(x, y, 0.84 - l * 0.5), 2, 5);
    line([[61, 28], [69, 132]], W, 1);
    // 金属リング
    for (const y of [46, 76, 106]) {
      const x = 66 + (y - 46) * 0.08;
      shape(ell(x + 13, y + 2, 3, 2.6), K, 0);
      const arc = ell(x + 2, y + 2, 12, 7, -Math.PI * 1.02, 0.04, 20);
      line(arc, K, 6);
      line(arc, W, 2);
    }
    // 角の金具
    shape([[19, 35], [22, 31], [32, 29], [21, 45]], puff(0.1, 0.6), 2, 3);
    shape([[137, 114], [141, 124], [137, 128], [126, 130]], puff(0.1, 0.6), 2, 3);
  });

  function scene(f, a) {
    put(binder);
    // 右下の紙の端がめくれる
    const c = 11 + (1 - Math.cos(a * 2)) * 7;
    const p = [131, 108], q = [131 - c * 0.987, 108 + c * 0.16], r = [131 - c * 0.07, 108 - c];
    const tip = [q[0] + r[0] - p[0], q[1] + r[1] - p[1]];
    shape([q, [p[0] + 1, p[1] + 1], r], (x, y) => dz(x, y, 0.42), 1);
    shape(sm([[q[0], q[1], 1], [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], [r[0], r[1], 1], [tip[0] + 1, (tip[1] + r[1]) / 2], [tip[0], tip[1], 1], [(tip[0] + q[0]) / 2, tip[1] + 1]]),
      (x, y, d) => dz(x, y, clamp(((x - tip[0]) + (y - tip[1])) / (c * 2.4))), 2);
    twinkle(f, 10, tip[0] + 1, tip[1] + 1, 7);
    twinkle(f, 30, 45, 31, 7);
    twinkle(f, 40, 80, 45, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_binder_blue_mono;
},
function(){
const stat_calculator_mini_mono = (() => {
  // 小さな電卓　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const COL = [45, 62, 79, 96], ROW = [68, 82, 96, 110, 124];
  function button(x, y, kind) {
    shape(rr(x, y + 2, 14, 10, 3), K, 1);
    const n = kind === 2 ? 0.8 : kind === 1 ? 0.46 : 0.03;
    shape(rr(x, y, 14, 10, 3), (xx, yy, d, l) => dz(xx, yy, n - l * 0.4), 1, 3);
    line([[x + 3, y + 2], [x + 8, y + 2]], W, 1);
  }
  const body = layer(() => {
    shape(rr(40, 17, 85, 128, 12), flat(0.9), 3);
    shape(rr(35, 12, 84, 128, 12), (x, y, d, l) => {
      if (d >= 3.5 && d < 4.8 && l > 0) return W;
      return dz(x, y, 0.28 - l * 0.45 + clamp((x - 35) / 84) * 0.16);
    }, 3, 8);
    shape(rr(42, 19, 70, 35, 5), flat(0.88), 2);
    // ソーラーパネル
    shape(rr(78, 57, 32, 7, 1), (x, y) => (x % 8 === 0 ? W : dz(x, y, 0.82)), 1);
    line([[45, 59], [62, 59]], K, 2);
    line([[45, 62], [62, 62]], W, 1);
    ROW.forEach((y, r) => COL.forEach((x, c) => button(x, y, r === 0 ? 1 : c === 3 ? 2 : 0)));
  });

  function scene(f, a) {
    put(body);
    const step = (f / 12) | 0, t = f % 12;
    // 液晶（押した直後は反転して瞬く）
    const flash = t < 2;
    shape(rr(47, 25, 60, 23, 2), flash ? K : (x, y, d) => dz(x, y, d < 3 ? 0.34 : 0.1), 1);
    const ink = flash ? W : K;
    for (let i = 0; i <= step; i++) {
      const x = 97 - i * 10;
      shape([[x, 32], [x + 7, 32], [x + 7, 43], [x, 43]], ink, 0);
      if (!flash) line([[x + 1, 37], [x + 5, 37]], W, 1);
    }
    if (t % 6 < 3) line([[51, 43], [58, 43]], ink, 2);
    line([[51, 30], [62, 30]], ink, 1, 2, 2);
    // 順番にボタンがぽんと光る
    const [c, r] = [[1, 2], [3, 3], [0, 1], [2, 4]][step];
    const x = COL[c], y = ROW[r];
    if (t < 8) {
      const down = t < 2 ? 2 : 0, grow = t >= 2 && t < 6 ? 2 : 0;
      shape(rr(x - grow, y - grow + down, 14 + grow * 2, 10 + grow * 2, 3), W, 2);
      line([[x + 4, y + 4 + down], [x + 9, y + 4 + down]], K, 2);
      if (t >= 2) {
        const o = 5 + Math.min(t - 2, 3);
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const ax = x + 7 + sx * (4 + o), ay = y + 5 + sy * (2 + o);
          cord([[ax, ay], [ax + sx * 3, ay + sy * 3]], 1);
        }
      }
    }
    twinkle(f, 20, 113, 18, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_calculator_mini_mono;
},
function(){
const stat_envelope_white_mono = (() => {
  // 白い長封筒　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  // 封筒の座標系: u は横、v は縦
  const P = (u, v) => [50 + u * 0.989 - v * 0.121, 24 + u * 0.151 + v * 0.912];
  const Q = (...q) => q.map(p => P(p[0], p[1]));
  const paper = layer(() => {
    // 開きかけのふた
    shape(Q([2, 2], [12, -10], [54, -10], [64, 2]), (x, y) => dz(x, y, 0.2), 3);
    line(Q([14, -6], [52, -6]), K, 1, 3, 2);
    shape(Q([0, 0], [66, 0], [66, 114], [63, 117], [3, 117], [0, 114]), (x, y, d, l) => {
      const u = (x - 50) + (y - 24) * 0.131, v = (y - 24) - u * 0.151;
      return dz(x, y, 0.07 - l * 0.35 + clamp(u / 66) * 0.14 + clamp(v / 116) * 0.14);
    }, 3, 8);
  });
  const face = layer(() => shape(Q([2, 2], [64, 2], [64, 113], [61, 115], [5, 115], [2, 113]), W, 0));
  const deco = layer(() => {
    // 切手風の飾り
    shape(Q([6, 8], [30, 8], [30, 38], [6, 38]), W, 1);
    for (let v = 10; v < 38; v += 4) { shape(ell(...P(6, v), 1.2, 1.2), K, 0); shape(ell(...P(30, v), 1.2, 1.2), K, 0); }
    for (let u = 8; u < 30; u += 4) { shape(ell(...P(u, 8), 1.2, 1.2), K, 0); shape(ell(...P(u, 38), 1.2, 1.2), K, 0); }
    shape(Q([9, 11], [27, 11], [27, 35], [9, 35]), (x, y) => dz(x, y, 0.62 - clamp((y - 32) / 30) * 0.2), 1);
    shape(ell(...P(22, 17), 3.4, 3.4), W, 1);
    shape(Q([10, 34], [16, 22], [20, 28], [23, 25], [26, 34]), W, 1);
    shape(Q([10, 34], [26, 34], [26, 31], [18, 29], [10, 31]), flat(0.4), 0);
    // 郵便番号の枠
    for (let i = 0; i < 7; i++) {
      const u = 35 + i * 4 + (i > 2 ? 1.5 : 0);
      line(Q([u, 7], [u + 3, 7], [u + 3, 13], [u, 13], [u, 7]), K, 1);
    }
    // 右端の青いライン
    shape(Q([54, 44], [58, 44], [58, 100], [54, 100]), flat(0.55), 1);
    line(Q([60.5, 44], [60.5, 100]), K, 1, 4, 3);
    // 下の折り返し
    line(Q([2, 104], [33, 108], [64, 104]), K, 1, 2, 2);
  });

  function scene(f, a) {
    const float = Math.sin(a * 2) * 2.6;
    const dx = (x, y) => Math.sin(a * 2 - 1.2) * (y - 80) * 0.035, dy = Math.round(float);
    put(paper, dx, dy);
    // 斜めに滑る光沢（影の縁で白い紙の上でも見える）
    const pos = (f % 48) * 7 - 10;
    put(face, dx, dy, (x, y) => {
      const v = x + y * 0.7 - pos;
      if (Math.abs(v) < 7) return W;
      if ((v >= 7 && v < 12) || (v <= -10 && v > -13)) return dz(x, y, 0.42);
      return 0;
    });
    put(deco, dx, dy);
    twinkle(f, 14, 111, 104 + dy, 7);
    twinkle(f, 34, 52, 100 + dy, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_envelope_white_mono;
},
function(){
const stat_ink_stamp_pad_mono = (() => {
  // 赤いスタンプ台　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const lids = [];
  // 蓋は開き具合ごとに一度だけ描いて使い回す
  function lid(o) {
    return lids[o] || (lids[o] = layer(() => {
      const top = 25 + o, s = o * 0.25;
      shape([[34 + s, top], [38 + s, top - 3], [118 - s, top - 3], [122 - s, top], [128, 79], [28, 79]],
        (x, y, d, l) => (d >= 2 && d < 3.5 && l > 0 ? W : dz(x, y, 0.95 - Math.max(0, l) * 0.5)), 3, 7);
      shape([[40 + s, top + 6], [116 - s, top + 6], [120, 73], [36, 73]], (x, y) => {
        const v = x + y * 0.9;
        if ((v > 99 && v < 108) || (v > 113 && v < 116)) return dz(x, y, 0.42);
        return dz(x, y, 0.76);
      }, 1);
      line([[42 + s, top + 7], [114 - s, top + 7]], K, 2);
      // 蓋の裏に残ったインクのかすれ
      for (let i = 0; i < 26; i++) {
        const x = 78 + Math.round(hash(i, 3) * 36) - 6, y = 56 + Math.round(hash(i, 9) * 13);
        line([[x, y], [x + 2, y]], K, 2);
      }
    }));
  }
  const base = layer(() => {
    shape([[34, 80], [122, 80], [139, 118], [17, 118]], (x, y, d, l) => (d >= 2 && d < 3.5 && l > 0 ? W : dz(x, y, 0.86 - l * 0.4)), 3, 7);
    shape([[17, 118], [139, 118], [137, 136], [132, 141], [24, 141], [19, 136]], (x, y, d, l) => {
      if (y < 121) return W;
      return dz(x, y, 0.93 - Math.max(0, l) * 0.5 - (y > 131 && y < 134 ? 0.35 : 0));
    }, 3, 6);
    line([[20, 127], [62, 127]], W, 1);
    shape(rr(66, 120, 24, 9, 3), puff(0.35, 0.6), 2, 4);
    line([[71, 124], [84, 124]], K, 1);
    // インクパッドの枠と側面
    shape([[40, 85], [116, 85], [129, 113], [27, 113]], W, 1);
    shape([[32, 108], [124, 108], [124, 113], [32, 113]], flat(0.8), 1);
    for (const x of [45, 111]) {
      shape(rr(x - 9, 76, 18, 7, 3), (xx, y, d, l) => dz(xx, y, 0.35 - l * 0.6), 2, 3);
      line([[x - 2, 77], [x - 2, 81]], K, 1);
    }
  });
  const PAD = [[42, 87], [114, 87], [124, 108], [32, 108]];
  const pad = layer(() => shape(PAD, (x, y, d, l) => {
    if (d < 2) return K;
    const weave = (x % 3 === 0 && y % 3 === 0) ? 0.4 : 0;
    return dz(x, y, 0.5 + weave - l * 0.3 + clamp((y - 96) / 24) * 0.12);
  }, 2, 6));
  const wet = layer(() => shape([[45, 89], [111, 89], [120, 106], [36, 106]], W, 0));

  function scene(f, a) {
    const o = Math.round((1 - Math.cos(a * 2)) * 6);
    put(lid(o));
    put(base);
    put(pad);
    // 濡れたインクの艶
    const pos = 80 + (f % 24) * 9;
    put(wet, 0, 0, (x, y) => {
      const v = x + y * 0.9 - pos;
      if (v > -4 && v < 3) return (x + y) & 1 || (v > -2 && v < 1) ? W : 0;
      return v > 8 && v < 11 && ((x + y) & 1) ? W : 0;
    });
    line([[48, 91], [66, 91]], W, 2);
    line([[45, 95], [50, 91]], W, 1);
    twinkle(f, 6, 55, 97, 7);
    twinkle(f, 28, 104, 101, 6);
    twinkle(f, 40, 117, 33 + o, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_ink_stamp_pad_mono;
},
function(){
const stat_desk_organizer_mono = (() => {
  // ペン立てカップ　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const scr = new Uint8Array(N), msk = new Uint8Array(N), dist = new Float32Array(N);
  let tgt = scr;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // n は黒の割合。4x4 の網点で白黒だけの階調を作る
  const dz = (x, y, n) => (n * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const flat = n => (x, y) => dz(x, y, n);
  const puff = (n, amp) => (x, y, d, l) => dz(x, y, n - l * amp);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 36) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rr = (x, y, w, h, r) => [
    ...ell(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5),
    ...ell(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5),
    ...ell(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5),
    ...ell(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5)
  ];
  const mirror = p => p.map(q => [156 - q[0], q[1], q[2]]);

  // 閉じた輪郭を滑らかにする。[x, y, 1] の点は角のまま残す
  function sm(p) {
    const r = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const p1 = p[i], p2 = p[(i + 1) % n];
      const a = p1[2] ? p1 : p[(i + n - 1) % n], b = p2[2] ? p2 : p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - a[j]) * t + (2 * a[j] - 5 * p1[j] + 4 * p2[j] - b[j]) * t2 +
          (3 * p1[j] - a[j] - 3 * p2[j] + b[j]) * t3);
        r.push([f(0), f(1)]);
      }
    }
    return r;
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) tgt[y * S + x] = c;
  }

  // 面を塗って黒い輪郭を付ける。tone(x, y, 端からの距離, 面の明るさ -1..1)
  function shape(p, tone, lw = 2, bevel = 10) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(S - 5, Math.ceil(x1)); y1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [], yy = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(x1, Math.floor(xs[k + 1]));
        for (let x = Math.max(x0, Math.ceil(xs[k])); x <= e; x++) { msk[y * S + x] = 1; dist[y * S + x] = 99; }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let i = y * S + x0, e = y * S + x1; i <= e; i++) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let i = y * S + x1, e = y * S + x0; i >= e; i--) {
        if (msk[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S - 1] + 1.4, dist[i + S + 1] + 1.4);
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!msk[i]) continue;
        const d = dist[i];
        let l = 0;
        if (d < bevel) {
          const gx = dist[i + 1] - dist[i - 1], gy = dist[i + S] - dist[i - S];
          const m = Math.sqrt(gx * gx + gy * gy);
          if (m) l = (0.6 * gx + 0.8 * gy) / m * (1 - (d - 1) / bevel);
        }
        const c = typeof tone === "number" ? tone : tone(x, y, d, l);
        if (c) tgt[i] = c;
        if (lw && d <= 1) {
          for (let b = -lw; b <= lw; b++) {
            for (let a = -lw; a <= lw; a++) {
              if (a * a + b * b <= lw * lw + 1 && !msk[i + b * S + a]) tgt[i + b * S + a] = K;
            }
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) { msk.fill(0, y * S + x0, y * S + x1 + 1); dist.fill(0, y * S + x0, y * S + x1 + 1); }
  }

  // 折れ線。on/off を指定するとステッチ風の破線になる
  function line(p, c, w = 1, on = 1, off = 0) {
    const h = (w - 1) / 2;
    let s = 0;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], bx = p[k][0], by = p[k][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++, s++) {
        if (off && s % (on + off) >= on) continue;
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if ((u - h) * (u - h) + (v - h) * (v - h) <= w * w / 4 + 0.3) dot(x - h + u, y - h + v, c);
          }
        }
      }
    }
  }
  const cord = (p, w, c = W) => { line(p, K, w + 3); line(p, c, w); };

  function layer(fn) {
    const d = new Uint8Array(N), prev = tgt;
    tgt = d; fn(); tgt = prev;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { d, x0, y0, x1, y1 };
  }
  // 層を重ねる。dx, dy は数値か (x, y) => ずれ量。fx は色の差し替え
  function put(L, dx = 0, dy = 0, fx) {
    const fa = typeof dx === "function", fb = typeof dy === "function", m = 12;
    if (!fa) dx = Math.round(dx);
    if (!fb) dy = Math.round(dy);
    const xa = Math.max(2, L.x0 - m + (fa ? 0 : dx)), xb = Math.min(S - 3, L.x1 + m + (fa ? 0 : dx));
    const ya = Math.max(2, L.y0 - m + (fb ? 0 : dy)), yb = Math.min(S - 3, L.y1 + m + (fb ? 0 : dy));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - (fa ? Math.round(dx(x, y)) : dx), sy = y - (fb ? Math.round(dy(x, y)) : dy);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        let c = L.d[sy * S + sx];
        if (c && fx) c = fx(sx, sy, c);
        if (c) tgt[y * S + x] = c;
      }
    }
  }
  // 斜めに走る白い光沢
  function gloss(mask, dx, dy, pos, w) {
    put(mask, dx, dy, (x, y) => {
      const v = Math.abs(x + y * 0.7 - pos);
      return v < w * 0.5 || (v < w && ((x + y) & 1)) ? W : 0;
    });
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.floor(r / 3), p = [];
    for (let i = -r; i <= r; i++) p.push([i, 0], [0, i]);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) p.push([i, j]);
    for (const [i, j] of p) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(x + i + a, y + j + b, K);
    for (const [i, j] of p) dot(x + i, y + j, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.7, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  // 机上の文具はそれぞれ別の層にして少しずつ揺らす
  const ruler = layer(() => {
    shape([[54, 20], [69, 16], [82, 98], [67, 100]], (x, y, d, l) => dz(x, y, 0.5 - l * 0.35), 3, 5);
    for (let i = 0; i < 15; i++) {
      const y = 24 + i * 5, x = 55.5 + i * 0.82;
      line([[x, y], [x + (i % 3 === 0 ? 8 : 4), y - (i % 3 === 0 ? 1.6 : 0.8)]], W, 1);
    }
    line([[67, 20], [79, 95]], W, 2);
  });
  const pencil = layer(() => {
    shape([[34, 38], [46, 31], [76, 96], [63, 102]], (x, y) => {
      const v = (x - 34) * 0.88 - (y - 38) * 0.47;
      return v < 3.5 ? W : v < 8 ? dz(x, y, 0.18) : dz(x, y, 0.5);
    }, 3);
    line([[38, 37], [67, 99]], K, 1);
    line([[42, 35], [72, 98]], K, 1);
    shape([[34, 38], [31, 18], [46, 31], [42, 31], [40, 36], [37, 34]], (x, y) => dz(x, y, x > 38 ? 0.35 : 0.08), 2);
    shape([[31, 18], [36.5, 22.5], [34, 24], [32.5, 26]], K, 2);
    dot(33, 22, W);
  });
  const pen = layer(() => {
    shape([[82, 27], [94, 29], [84, 100], [72, 98]], (x, y) => {
      const v = (x - 82) + (y - 27) * 0.14;
      return v > 2 && v < 4.5 ? W : dz(x, y, v < 2 ? 0.5 : 0.72);
    }, 3);
    shape([[83, 14], [89, 11], [95, 16], [95, 30], [82, 28]], puff(0.72, 0.6), 3, 4);
    shape([[81.5, 28], [94.5, 30], [94, 34], [81, 32]], W, 1);
    cord([[94, 19], [97, 23], [92, 54]], 2);
  });
  const scissors = layer(() => {
    // 刃（下へ）と持ち手への軸が支点で交差する
    for (const q of [[[108, 44], [103, 70], [90, 100]], [[121, 62], [103, 70], [82, 96]]]) {
      cord([q[0], q[1]], 4);
      shape([[q[1][0] - 3, q[1][1] - 2], [q[1][0] + 4, q[1][1]], [q[2][0] + 1, q[2][1]]], puff(0.14, 0.4), 2, 3);
    }
    for (const [cx, cy] of [[112, 36], [126, 59]]) {
      shape(ell(cx, cy, 11.5, 12.5), (x, y, d, l) => dz(x, y, 0.72 - l * 0.7), 3, 5);
    }
    shape(ell(103, 70, 4, 4), puff(0.1, 0.6), 2, 3);
    dot(103, 70, K);
  });
  // 持ち手の穴は背景を抜く
  for (const [cx, cy] of [[112, 36], [126, 59]]) {
    for (let y = -7; y <= 8; y++) {
      for (let x = -6; x <= 7; x++) {
        const u = (x - 0.5) / 5.5, v = (y - 0.5) / 6.5, r = u * u + v * v;
        const i = (cy + y) * S + cx + x;
        if (r <= 0.62) scissors.d[i] = 0;
        else if (r <= 1.15) scissors.d[i] = K;
      }
    }
  }
  const mouth = layer(() => {
    shape(ell(76, 87, 39, 12), puff(0.2, 0.45), 3, 5);
    shape(ell(76, 87, 33, 8.5), (x, y) => dz(x, y, y < 86 ? 0.96 : 0.8), 1);
  });
  const cup = layer(() => {
    const front = ell(76, 87, 39, 12, Math.PI, 0, 24);
    shape(front.concat([[113, 132]], ell(76, 132, 36, 12, 0, Math.PI, 24), [[39, 132]]), (x, y) => {
      const u = (x - 76) / 39;
      const grain = ((x + Math.sin(y * 0.09) * 3.2 + Math.sin(y * 0.031 + x * 0.05) * 4) | 0) % 9;
      const n = 0.08 + clamp(u + 0.3) * clamp(u + 0.3) * 0.5 + clamp(-u - 0.72) * 1.2;
      if (grain === 0 && hash(x >> 1, y >> 3) > 0.18) return dz(x, y, n + 0.62);
      return dz(x, y, n);
    }, 3);
    // 節目
    line(ell(57, 117, 4.5, 7), K, 1);
    line(ell(57, 117, 1.6, 3), K, 2);
    // 飲み口の縁と底の帯
    line(front, K, 7);
    line(front, W, 3);
    line(ell(76, 128, 37, 12, Math.PI, 0, 24), K, 2);
    line(ell(76, 131, 37, 12, Math.PI, 0, 24), W, 1);
    line([[45, 100], [44, 124]], W, 2);
  });

  function scene(f, a) {
    const tilt = (item, ph, amp) => put(item, (x, y) => Math.sin(a * 2 + ph) * amp * clamp((94 - y) / 72), 0);
    put(mouth);
    tilt(ruler, 1.4, 2.6);
    tilt(pencil, 0, 3.4);
    tilt(pen, 2.6, 3.2);
    tilt(scissors, 3.9, 2.8);
    put(cup);
    twinkle(f, 6, 35 + Math.sin(a * 2) * 3, 22, 7);
    twinkle(f, 26, 118, 30, 7);
    twinkle(f, 38, 89, 17, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scr.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) {
      const c = scr[i];
      const rim = !c && i >= S && i < N - S && (scr[i - 1] | scr[i + 1] | scr[i - S] | scr[i + S]);
      out[i] = c === W ? 0xfffbffff : c === K || rim ? 0xff1a1010 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_desk_organizer_mono;
}
]);
