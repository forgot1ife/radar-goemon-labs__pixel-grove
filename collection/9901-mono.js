window.pixelBatch("9901-mono",[
function(){
const cloth_yellow_hoodie_mono = (() => {
  // 黄色いパーカー　12fps・48コマ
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

  const coat = layer(() => {
    // フードと内側の影
    shape(sm([[47, 56], [42, 36], [52, 19], [78, 11], [104, 19], [114, 36], [109, 56], [78, 66]]), puff(0.16, 0.6), 3, 14);
    line([[78, 12], [78, 22]], K, 2);
    line([[49, 34], [56, 23], [68, 16]], W, 2);
    shape(sm([[58, 48], [57, 34], [65, 25], [78, 22], [91, 25], [99, 34], [98, 48], [78, 63, 1]]),
      (x, y, d) => dz(x, y, d < 3.5 ? 0.3 : 0.98 - (y - 24) / 62), 2);
    for (const s of [-1, 1]) {
      const m = p => (s < 0 ? p : mirror(p));
      const X = x => (s < 0 ? x : 156 - x);
      shape(sm(m([[54, 50, 1], [36, 58], [26, 76], [20, 100], [17, 116, 1], [37, 121, 1], [41, 100], [47, 82], [55, 70, 1]])),
        puff(s < 0 ? 0.12 : 0.24, 0.6), 3, 13);
      line([[X(33), 66], [X(29), 78], [X(30), 88]], K, 1);
      line([[X(22), 103], [X(30), 109], [X(37), 110]], K, 1);
      line([[X(24), 97], [X(31), 101]], K, 1);
      shape(m([[17, 117], [37, 122], [35, 134], [31, 136], [20, 133], [17, 128]]),
        (x, y) => (x % 4 === 0 ? K : dz(x, y, s < 0 ? 0.18 : 0.32)), 2);
    }
    // 身ごろ
    shape([[50, 52], [62, 45], [78, 63], [94, 45], [106, 52], [111, 76], [109, 130], [47, 130], [45, 76]],
      (x, y, d, l) => dz(x, y, 0.1 - l * 0.55 + clamp((x - 92) / 18) * 0.28), 2, 12);
    line([[53, 72], [55, 88], [52, 100]], K, 1);
    line([[103, 72], [101, 88], [104, 102]], K, 1);
    shape(rr(46, 128, 64, 14, 4), (x, y) => (x % 4 === 0 ? K : dz(x, y, 0.14 + clamp((x - 86) / 24) * 0.35)), 2);
    // カンガルーポケット
    shape([[61, 93], [95, 93], [107, 115], [107, 126], [49, 126], [49, 115]], puff(0.2, 0.55), 2, 9);
    line([[61, 94], [50, 115]], K, 3);
    line([[95, 94], [106, 115]], K, 3);
    line([[64, 97], [55, 115], [54, 122], [102, 122], [101, 115], [92, 97], [64, 97]], K, 1, 3, 3);
    // 襟元の合わせ
    const flap = [[52, 51, 1], [62, 44], [71, 54], [80, 65, 1], [74, 71], [61, 63]];
    shape(sm(flap), puff(0.08, 0.5), 2, 7);
    shape(sm(mirror(flap)), puff(0.22, 0.5), 2, 7);
    for (const x of [69, 87]) { shape(ell(x, 61, 3, 3), K, 1); dot(x, 61, W); }
  });

  function scene(f, a) {
    const bob = Math.round(Math.sin(a * 2));
    put(coat, 0, bob);
    for (const s of [-1, 1]) {
      const sw = Math.sin(a * 2 + (s < 0 ? 0 : -1.2));
      const x0 = 78 + s * 9, y0 = 62 + bob, len = s < 0 ? 37 : 31;
      const x2 = x0 + sw * 8 + s * 2, y2 = y0 + len - Math.abs(sw) * 2;
      cord([[x0, y0], [x0 + sw * 2.5 + s * 2, y0 + len * 0.5], [x2, y2]], 3);
      shape(rr(x2 - 3, y2 - 1, 7, 10, 2), (x, y) => (x < x2 ? W : dz(x, y, 0.45)), 2);
      line([[x2 - 2, y2 + 2], [x2 + 3, y2 + 2]], K, 1);
    }
    twinkle(f, 6, 55, 30, 7);
    twinkle(f, 30, 99, 106, 6);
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
return cloth_yellow_hoodie_mono;
},
function(){
const cloth_green_jacket_mono = (() => {
  // 緑のマウンテンパーカー　12fps・48コマ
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

  const hood = layer(() => {
    shape(sm([[52, 54], [46, 36], [55, 19], [78, 11], [101, 19], [110, 36], [104, 54], [78, 60]]), puff(0.52, 0.55), 3, 12);
    shape(sm([[59, 47], [60, 31], [78, 22], [96, 31], [97, 47], [78, 55]]), puff(0.94, 0.2), 2, 6);
    line([[78, 12], [78, 21]], K, 2);
    line([[52, 35], [59, 23], [72, 15]], W, 2);
    line([[56, 45], [55, 33], [64, 24], [78, 18], [92, 24], [101, 33], [100, 45]], W, 1, 3, 3);
  });
  const coat = layer(() => {
    for (const s of [-1, 1]) {
      const m = p => (s < 0 ? p : mirror(p));
      const X = x => (s < 0 ? x : 156 - x);
      shape(sm(m([[55, 49, 1], [38, 55], [28, 72], [21, 110, 1], [20, 118, 1], [41, 122, 1], [44, 100], [51, 78, 1]])),
        puff(s < 0 ? 0.44 : 0.58, 0.55), 3, 11);
      line([[X(35), 66], [X(31), 82], [X(33), 92]], K, 2);
      line([[X(36), 66], [X(33), 78]], W, 1);
      line([[X(25), 100], [X(36), 106]], K, 1);
      shape(m([[20, 113], [42, 118], [40, 130], [20, 126]]), puff(0.8, 0.4), 2, 4);
      shape(m([[27, 118], [40, 121], [39, 126], [26, 123]]), puff(0.15, 0.3), 1, 3);
    }
    shape([[55, 49], [66, 44], [90, 44], [101, 49], [108, 70], [111, 137], [106, 141], [50, 141], [45, 137], [48, 70]],
      puff(0.46, 0.55), 3, 11);
    // 肩の切り替え
    shape([[55, 49], [66, 45], [90, 45], [101, 49], [106, 68], [78, 77], [50, 68]], puff(0.72, 0.4), 1, 8);
    line([[52, 69], [78, 79], [104, 69]], W, 1, 3, 2);
    shape(sm([[59, 42], [78, 49], [97, 42], [101, 58], [78, 66], [55, 58]]), puff(0.52, 0.55), 2, 8);
    line([[59, 55], [78, 62], [97, 55]], W, 1, 2, 2);
    // 白いジッパー
    shape(rr(74, 52, 9, 88, 2), W, 2);
    for (let y = 55; y < 138; y += 4) {
      line([[74, y], [77, y]], K, 1);
      line([[79, y + 2], [82, y + 2]], K, 1);
    }
    line([[78, 54], [78, 138]], K, 1, 1, 1);
    shape([[76, 56], [81, 56], [84, 73], [73, 73]], puff(0.08, 0.4), 2, 4);
    shape(rr(76, 65, 5, 5, 1), K, 0);
    for (const s of [-1, 1]) {
      const X = x => (s < 0 ? x : 156 - x);
      cord([[X(57), 81], [X(66), 99]], 2);
      cord([[X(57), 81], [X(56), 88]], 1);
      shape(s < 0 ? [[52, 110], [70, 110], [69, 119], [61, 123], [53, 119]] : mirror([[52, 110], [70, 110], [69, 119], [61, 123], [53, 119]]),
        puff(0.58, 0.5), 2, 5);
      line([[X(53), 113], [X(69), 113]], W, 1, 2, 2);
      shape(ell(X(61), 118, 2.4, 2.4), W, 1);
    }
    line([[49, 131], [72, 132]], W, 1, 4, 2);
    line([[85, 132], [108, 131]], W, 1, 4, 2);
  });

  function scene(f, a) {
    const s = Math.sin(a * 2);
    const wind = (x, y) => Math.sin(a * 2 - (y - 60) * 0.045) * 3.4 * clamp((y - 74) / 60);
    put(hood, (x, y) => s * 3.4 * clamp((56 - y) / 40), 0);
    put(coat, wind, (x, y) => Math.sin(a * 2 - x * 0.07) * 1.6 * clamp((y - 120) / 20));
    // 裾の引きひも
    for (const side of [-1, 1]) {
      const x0 = 78 + side * 14 + Math.round(wind(0, 128));
      const x1 = x0 + Math.sin(a * 2 + side) * 3.5;
      cord([[x0, 127], [x0 + side, 132], [x1 + side * 2, 138]], 1);
      shape(rr(x1 + side * 2 - 2, 136, 4, 6, 1), W, 1);
    }
    twinkle(f, 10, 79, 57, 6);
    twinkle(f, 34, 51, 58, 6);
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
return cloth_green_jacket_mono;
},
function(){
const cloth_denim_overalls_mono = (() => {
  // 青いオーバーオール　12fps・48コマ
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

  const denim = (n, amp = 0.45) => (x, y, d, l) => dz(x, y, n - l * amp - (((x + y) & 3) === 0 ? 0.24 : 0));
  const pants = layer(() => {
    for (const s of [-1, 1]) {
      const m = p => (s < 0 ? p : mirror(p));
      const X = x => (s < 0 ? x : 156 - x);
      shape(m([[52, 14], [55, 11], [63, 11], [65, 14], [70, 60], [58, 61]]), denim(s < 0 ? 0.56 : 0.68), 3, 5);
      line([[X(55), 15], [X(61), 52]], W, 1, 3, 2);
      line([[X(62), 14], [X(67), 52]], W, 1, 3, 2);
    }
    shape([[50, 74], [106, 74], [112, 100], [116, 143], [85, 143], [81, 110], [78, 106], [75, 110], [71, 143], [40, 143], [44, 100]],
      denim(0.62), 3, 14);
    shape([[54, 52], [102, 52], [105, 81], [51, 81]], denim(0.56), 3, 9);
    line([[57, 56], [99, 56], [101, 77], [55, 77], [57, 56]], W, 1, 3, 2);
    shape([[66, 59], [90, 59], [90, 71], [78, 77], [66, 71]], denim(0.4), 2, 6);
    line([[68, 62], [88, 62]], W, 1, 2, 2);
    line([[68, 70], [78, 74], [88, 70]], W, 1, 2, 2);
    shape([[49, 78], [107, 78], [108, 86], [48, 86]], denim(0.5), 2, 4);
    line([[51, 82], [105, 82]], W, 1, 3, 2);
    for (const s of [-1, 1]) {
      const X = x => (s < 0 ? x : 156 - x);
      line([[X(66), 87], [X(63), 96], [X(55), 101], [X(47), 101]], K, 2);
      line([[X(68), 88], [X(65), 98], [X(56), 103], [X(47), 104]], W, 1, 2, 2);
      line([[X(52), 105], [X(49), 128]], W, 1, 3, 3);
      line([[X(68), 112], [X(66), 128]], K, 1);
      line([[X(52), 118], [X(62), 122]], K, 1);
      // 折り返した裾
      shape(s < 0 ? [[40, 130], [73, 129], [72, 143], [39, 143]] : mirror([[40, 130], [73, 129], [72, 143], [39, 143]]),
        puff(0.18, 0.45), 2, 5);
      line([[X(42), 139], [X(70), 139]], K, 1, 3, 2);
      shape(ell(X(53), 82, 3.4, 3.4), puff(0.1, 0.6), 2, 3);
    }
    line([[78, 87], [78, 104]], K, 2);
    line([[81, 87], [81, 100], [78, 104]], W, 1, 2, 2);
    // 金具
    for (const x of [63, 93]) {
      shape(rr(x - 7, 46, 14, 17, 2), puff(0.1, 0.5), 2, 4);
      shape([[x - 4, 49], [x + 4, 49], [x + 4, 54], [x - 4, 54]], flat(0.6), 1);
      line([[x, 48], [x, 57]], K, 3);
      line([[x, 48], [x, 56]], W, 1);
      shape(ell(x, 59, 2.6, 2.6), flat(0.15), 1);
    }
  });

  function scene(f, a) {
    put(pants, (x, y) => Math.sin(a * 2 - (y - 96) * 0.03) * 3 * clamp((y - 96) / 44), 0);
    twinkle(f, 2, 58, 49, 8);
    twinkle(f, 20, 98, 49, 8);
    twinkle(f, 34, 63, 59, 5);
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
return cloth_denim_overalls_mono;
},
function(){
const cloth_white_blouse_mono = (() => {
  // 白いフリルブラウス　12fps・48コマ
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

  function makeSleeve(s) {
    return layer(() => {
      const m = p => (s < 0 ? p : mirror(p));
      const X = x => (s < 0 ? x : 156 - x);
      const base = s < 0 ? 0.04 : 0.13;
      for (const q of [[21, 114], [27, 117], [33, 119], [39, 118]]) shape(ell(X(q[0]), q[1], 4.6, 6), puff(base + 0.06, 0.45), 2, 4);
      shape(sm(m([[59, 36, 1], [45, 40], [33, 56], [24, 82], [18, 106, 1], [41, 113, 1], [46, 92], [55, 66, 1]])),
        puff(base, 0.46), 3, 13);
      line([[X(44), 50], [X(37), 66], [X(35), 76]], K, 1);
      line([[X(30), 74], [X(36), 84], [X(44), 86]], K, 1);
      for (const q of [[23, 103, 27, 89], [29, 105, 31, 94], [35, 107, 38, 93]]) line([[X(q[0]), q[1]], [X(q[2]), q[3]]], K, 1);
      shape(m([[19, 104], [42, 110], [40, 117], [17, 111]]), puff(base + 0.08, 0.4), 2, 4);
      line([[X(20), 108], [X(39), 113]], K, 1, 2, 2);
      shape(ell(X(37), 111, 2, 2), K, 0);
    });
  }
  const armL = makeSleeve(-1), armR = makeSleeve(1);
  const body = layer(() => {
    for (let i = 0; i < 7; i++) shape(ell(52 + i * 8.7, 135, 5, 6), puff(0.1, 0.45), 2, 4);
    shape(sm([[58, 36], [68, 30], [78, 38, 1], [88, 30], [98, 36], [105, 52], [101, 82], [104, 108], [109, 134, 1], [47, 134, 1], [52, 108], [55, 82], [51, 52]]),
      (x, y, d, l) => dz(x, y, 0.03 - l * 0.45 + clamp((x - 90) / 18) * 0.2), 3, 12);
    line([[49, 131], [107, 131]], K, 1, 3, 2);
    line([[58, 82], [98, 82]], K, 1);
    for (const q of [[62, 85, 58, 108], [68, 85, 66, 122], [90, 85, 93, 120], [96, 85, 101, 106]]) {
      line([[q[0], q[1]], [q[2], q[3]]], K, 1);
      line([[q[0] + 2, q[1] + 4], [q[2] + 2, q[3] - 4]], K, 1, 1, 1);
    }
    line([[73, 55], [73, 129]], K, 1);
    line([[83, 55], [83, 129]], K, 1);
    line([[85, 58], [85, 127]], K, 1, 1, 1);
    for (const y of [78, 94, 110, 124]) {
      shape(ell(78, y, 3, 3), puff(0.08, 0.6), 1, 3);
      dot(77, y, K); dot(79, y, K);
    }
    // フリルの襟
    shape([[66, 28], [90, 28], [78, 42]], flat(0.82), 2);
    for (const s of [-1, 1]) {
      const X = x => (s < 0 ? x : 156 - x);
      for (const q of [[59, 36], [60, 43], [65, 48], [71, 50]]) shape(ell(X(q[0]), q[1], 4.6, 4.6), puff(0.06, 0.5), 2, 4);
      const c = [[65, 28], [78, 41], [76, 47], [66, 45], [59, 36]];
      shape(s < 0 ? c : mirror(c), puff(s < 0 ? 0.02 : 0.12, 0.35), 1, 5);
      line([[X(63), 33], [X(66), 42], [X(74), 45]], K, 1, 2, 2);
    }
  });
  const bow = layer(() => {
    const loop = [[76, 53, 1], [68, 46], [60, 46], [59, 55], [63, 61], [70, 59]];
    shape(sm(loop), puff(0.58, 0.6), 2, 7);
    shape(sm(mirror(loop)), puff(0.7, 0.55), 2, 7);
    line([[64, 51], [72, 54]], K, 1);
    line([[92, 51], [84, 54]], K, 1);
    shape(rr(73, 49, 11, 11, 4), puff(0.45, 0.7), 2, 5);
  });

  function scene(f, a) {
    const sway = ph => (x, y) => Math.sin(a * 2 + ph - y * 0.02) * 3.6 * clamp((y - 58) / 56);
    put(armL, sway(1.6), 0);
    put(armR, sway(0.6), 0);
    put(body);
    for (const s of [-1, 1]) {
      const w = Math.sin(a * 2 + (s < 0 ? 0 : -1)) * 4;
      const x = 78 + s * 2, t = [[x - 3, 57], [x + 3, 57], [x + s * 6 + w * 0.6 + 3, 70], [x + s * 9 + w + 4, 84], [x + s * 9 + w, 80], [x + s * 9 + w - 4, 85], [x + s * 5 + w * 0.6 - 3, 70]];
      shape(t, puff(s < 0 ? 0.55 : 0.68, 0.5), 2, 4);
      line([[x - 1, 60], [x + s * 6 + w * 0.6 - 1, 71], [x + s * 8 + w - 1, 78]], W, 1);
    }
    put(bow);
    twinkle(f, 8, 97, 62, 7);
    twinkle(f, 30, 58, 94, 6);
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
return cloth_white_blouse_mono;
},
function(){
const cloth_black_pants_mono = (() => {
  // 黒いスラックス　12fps・48コマ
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

  const wool = (x, y, d, l) => (d >= 1.8 && d < 3.2 && l > 0.25 ? W : dz(x, y, 0.97 - Math.max(0, l) * 0.6));
  const slacks = layer(() => {
    shape([[52, 28], [104, 28], [110, 50], [112, 92], [111, 143], [84, 143], [81, 92], [78, 66], [75, 92], [72, 143], [45, 143], [44, 92], [46, 50]],
      wool, 3, 13);
    for (const s of [-1, 1]) {
      const X = x => (s < 0 ? x : 156 - x);
      // 折り目の光
      line([[X(62), 44], [X(60), 90], [X(58), 136]], W, 1);
      line([[X(63), 46], [X(61), 90], [X(59), 134]], W, 1, 1, 1);
      line([[X(64), 60], [X(62), 110]], W, 1, 1, 3);
      line([[X(53), 33], [X(48), 45], [X(47), 56]], W, 2);
      line([[X(50), 96], [X(57), 100]], W, 1, 2, 1);
      line([[X(64), 100], [X(70), 97]], W, 1, 2, 1);
      line([[X(47), 137], [X(71), 137]], W, 1, 2, 2);
    }
    line([[83, 34], [84, 53], [79, 63]], W, 1, 2, 2);
    line([[77, 34], [77, 62]], W, 1);
    shape([[52, 15], [104, 15], [105, 33], [51, 33]], wool, 3, 5);
    shape([[51, 19], [105, 19], [105, 30], [51, 30]], (x, y, d, l) => dz(x, y, 0.38 - l * 0.35 + (hash(x >> 1, y) > 0.86 ? 0.25 : 0)), 2, 4);
    line([[52, 21], [104, 21]], K, 1, 3, 2);
    line([[52, 28], [104, 28]], K, 1, 3, 2);
    for (const x of [93, 97]) { shape(rr(x - 1, 23, 3, 3, 1), K, 0); }
    for (const x of [56, 100]) {
      shape(rr(x - 2, 14, 5, 21, 1), wool, 1, 3);
      line([[x - 1, 16], [x - 1, 32]], W, 1);
    }
    shape(rr(68, 14, 20, 21, 4), puff(0.06, 0.55), 2, 5);
    shape(rr(73, 19, 10, 11, 2), flat(0.4), 1);
    cord([[72, 24], [84, 24]], 2);
  });

  function scene(f, a) {
    put(slacks, (x, y) => Math.sin(a * 2 - (y - 50) * 0.02) * 3 * clamp((y - 46) / 96), 0);
    twinkle(f, 4, 71, 17, 9);
    twinkle(f, 20, 86, 31, 7);
    twinkle(f, 36, 78, 15, 5);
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
return cloth_black_pants_mono;
},
function(){
const cloth_red_dress_mono = (() => {
  // 赤いワンピース　12fps・48コマ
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

  // ウエストから放射状に落ちるプリーツ
  const pleat = (x, y, d, l) => {
    const u = Math.sin((x - 78) / (y - 34) * 14 + 0.6);
    if (d >= 2.5 && d < 4 && y > 124) return W;
    if (u > 0.93) return dz(x, y, 0.08);
    return dz(x, y, 0.56 - u * 0.36 - l * 0.3 + clamp((x - 96) / 40) * 0.12);
  };
  const skirt = layer(() => {
    shape([[60, 67], [96, 67], [104, 86], [117, 110], [136, 133], [126, 141], [111, 135], [96, 143], [80, 136], [64, 143], [49, 135], [33, 141], [20, 133], [39, 110], [52, 86]],
      pleat, 3, 9);
    for (const x of [40, 62, 94, 116]) line([[78 + (x - 78) * 0.32, 76], [x, 134]], K, 1);
  });
  const satin = (x, y, d, l) => dz(x, y, 0.56 - l * 0.52);
  const top = layer(() => {
    shape(sm([[59, 19, 1], [67, 17, 1], [71, 30], [78, 37], [85, 30], [89, 17, 1], [97, 19, 1], [94, 35], [99, 46], [95, 66, 1], [61, 66, 1], [57, 46], [62, 35]]),
      satin, 3, 12);
    line([[65, 20], [68, 32], [78, 41], [88, 32], [91, 20]], W, 1, 3, 2);
    line([[67, 46], [69, 60]], K, 2);
    line([[89, 46], [87, 60]], K, 2);
    line([[63, 40], [62, 47], [65, 55]], W, 2);
    line([[73, 45], [76, 49], [80, 49], [83, 45]], K, 1);
    shape([[59, 62], [97, 62], [99, 73], [57, 73]], puff(0.02, 0.35), 2, 5);
    line([[61, 65], [95, 65]], K, 1, 1, 2);
    line([[60, 70], [96, 70]], K, 1, 1, 2);
    shape(rr(71, 60, 14, 15, 3), puff(0.22, 0.6), 2, 4);
    shape(rr(75, 64, 6, 7, 1), W, 1);
    line([[75, 67], [80, 67]], K, 2);
  });

  function scene(f, a) {
    put(skirt,
      (x, y) => Math.sin(a * 2 - (y - 60) * 0.05) * 4 * clamp((y - 72) / 64),
      (x, y) => Math.sin(x * 0.085 - a * 2) * 3 * clamp((y - 92) / 44));
    put(top);
    twinkle(f, 6, 73, 61, 7);
    twinkle(f, 22, 48, 118, 6);
    twinkle(f, 38, 65, 40, 5);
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
return cloth_red_dress_mono;
},
function(){
const cloth_blue_cap_mono = (() => {
  // 青いキャップ帽　12fps・48コマ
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

  const twill = (x, y) => {
    const u = (x - 68) / 54, v = (y - 70) / 42;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const lit = clamp(-0.48 * u - 0.62 * v + 0.62 * z);
    return dz(x, y, 0.94 - lit * 0.78);
  };
  const cap = layer(() => {
    shape(sm([[22, 97, 1], [21, 77], [29, 55], [46, 40], [71, 33], [96, 39], [113, 54], [121, 74], [123, 93, 1], [98, 96], [70, 101], [44, 103]]), twill, 3, 8);
    // 縫い目
    for (const q of [[[72, 36], [56, 50], [47, 70], [46, 100]], [[72, 36], [90, 50], [101, 70], [104, 93]], [[72, 36], [46, 46], [31, 64], [26, 88]]]) {
      line(q, K, 2);
      line(q.map(p => [p[0] + 3, p[1] + 1]), W, 1, 2, 3);
    }
    shape(ell(72, 33, 8, 4.5), puff(0.4, 0.6), 2, 4);
    for (const q of [[39, 66], [60, 49], [91, 50]]) { shape(ell(q[0], q[1], 2.2, 2.2), K, 0); dot(q[0] - 1, q[1] - 1, W); }
    // 正面のワッペン
    shape(ell(75, 70, 15, 15), puff(0.02, 0.35), 2, 6);
    line(ell(75, 70, 11.5, 11.5), K, 1, 2, 2);
    shape([[65, 77], [72, 64], [76, 71], [80, 66], [86, 77]], flat(0.88), 1);
    line([[70, 68], [72, 65], [74, 69]], W, 1);
    shape(ell(81, 63, 2.5, 2.5), K, 0);
    // 後ろのアジャスター
    shape(sm([[25, 99, 1], [27, 87], [36, 81], [46, 86], [49, 101, 1]]), flat(0.96), 2);
    shape([[23, 93], [50, 96], [49, 103], [23, 100]], puff(0.14, 0.4), 2, 3);
    for (const x of [29, 35, 41]) shape(rr(x, 96, 3, 3, 1), K, 0);
    // つばの厚みと本体
    shape(sm([[66, 101, 1], [90, 107], [116, 112], [141, 101, 1], [137, 113], [120, 121], [96, 118], [78, 110]]), flat(0.88), 2, 4);
    const brim = sm([[63, 100, 1], [86, 89], [114, 86], [133, 91], [143, 101], [134, 110], [115, 115], [90, 110]]);
    shape(brim, (x, y, d, l) => dz(x, y, 0.55 - l * 0.5 + clamp((y - 100) / 20) * 0.18), 3, 8);
    line([[74, 100], [94, 103], [115, 106], [132, 101]], K, 6);
    line([[74, 100], [94, 103], [115, 106], [132, 101]], W, 3);
    line([[78, 95], [96, 94], [116, 94], [133, 98]], W, 1, 3, 2);
    line([[25, 93], [44, 99], [63, 99]], K, 2);
  });

  function scene(f, a) {
    const k = Math.sin(a * 2) * 0.065;
    const hop = Math.round(Math.abs(Math.sin(a * 2)) * -2);
    put(cap, (x, y) => -(y - 76) * k - 4, (x, y) => (x - 78) * k + 3 + hop);
    twinkle(f, 4, 43, 53, 8);
    twinkle(f, 20, 124, 95, 7);
    twinkle(f, 34, 93, 48, 6);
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
return cloth_blue_cap_mono;
},
function(){
const cloth_white_sneakers_mono = (() => {
  // 白いスニーカー　12fps・48コマ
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

  function makeShoe(ox, oy) {
    const P = p => p.map(q => [ox + q[0], oy + q[1], q[2]]);
    return layer(() => {
      // 舌と履き口
      shape(sm(P([[27, 16, 1], [33, 1], [45, 3], [52, 15, 1], [40, 20]])), puff(0.14, 0.5), 2, 6);
      // アッパー
      shape(sm(P([[6, 39, 1], [4, 19], [9, 9], [21, 6, 1], [29, 13], [39, 16], [48, 11], [58, 15], [72, 24], [89, 28], [98, 34], [99, 41, 1]])),
        puff(0.05, 0.5), 3, 10);
      shape(sm(P([[10, 10], [21, 6, 1], [29, 13], [20, 15]])), flat(0.85), 1);
      // かかと・つま先
      shape(sm(P([[6, 39, 1], [4, 20], [8, 13], [18, 22], [23, 39, 1]])), puff(0.26, 0.5), 2, 6);
      shape(sm(P([[74, 40, 1], [80, 31], [90, 29], [98, 34], [99, 41, 1]])), puff(0.14, 0.5), 2, 6);
      for (const q of [[83, 33], [87, 32], [91, 33], [85, 36], [89, 36]]) dot(ox + q[0], oy + q[1], K);
      // 水色ライン
      shape(sm(P([[21, 30], [36, 31], [52, 28], [70, 24, 1], [62, 33], [46, 37], [22, 37]])), (x, y) => dz(x, y, 0.36), 1);
      line(P([[24, 33], [44, 34], [60, 30]]), W, 1);
      // 靴ひも
      line(P([[34, 19], [48, 14], [66, 24], [52, 29], [34, 19]]), K, 1);
      for (const q of [[37, 24, 47, 14], [44, 27, 54, 17], [51, 29, 61, 20], [39, 17, 50, 27]]) {
        cord(P([[q[0], q[1]], [q[2], q[3]]]), 2);
      }
      for (const q of [[37, 25], [45, 28], [53, 30], [47, 13], [55, 16], [63, 21]]) shape(ell(ox + q[0], oy + q[1], 1.5, 1.5), K, 0);
      line(P([[27, 25], [52, 35], [76, 30]]), K, 1, 2, 2);
      // ソール
      shape(P([[2, 39], [10, 38], [40, 40], [74, 40], [100, 39], [103, 43], [100, 50], [93, 53], [10, 53], [3, 49]]),
        (x, y) => (y - oy > 49 ? dz(x, y, 0.22) : W), 3);
      line(P([[5, 46], [99, 45]]), K, 1, 4, 2);
      shape(P([[5, 51], [99, 49], [94, 55], [10, 55]]), K, 1);
      for (let x = 13; x < 92; x += 7) line(P([[x, 53], [x + 2, 53]]), W, 1);
    });
  }
  const rear = makeShoe(17, 22), front = makeShoe(38, 82);

  function scene(f, a) {
    // 左右交互にトントン。つま先ほど高く上がる
    const upA = Math.max(0, Math.sin(a * 2)), upB = Math.max(0, -Math.sin(a * 2));
    put(rear, 0, x => -(upA * 5 + upA * 7 * clamp((x - 17) / 100)));
    put(front, 0, x => -(upB * 5 + upB * 7 * clamp((x - 38) / 100)));
    const dust = (phase, x, y) => {
      const t = (f + phase) % 24;
      if (t > 5) return;
      const m = x - (t >> 1);
      line([[m, y - 5], [m - 4, y - 7]], K, 2);
      line([[m - 1, y + 1], [m - 6, y + 2]], K, 2);
    };
    dust(12, 19, 73);
    dust(0, 40, 133);
    twinkle(f, 14, 103, 55, 6);
    twinkle(f, 32, 126, 116, 7);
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
return cloth_white_sneakers_mono;
},
function(){
const cloth_brown_boots_mono = (() => {
  // 茶色のショートブーツ　12fps・48コマ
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

  function makeBoot(ox, oy) {
    const P = p => p.map(q => [ox + q[0], oy + q[1], q[2]]);
    const skin = sm(P([[6, 7, 1], [40, 4, 1], [40, 28], [45, 45], [57, 53], [73, 59], [82, 69], [82, 78, 1], [5, 78, 1], [9, 57], [7, 32]]));
    const leather = (x, y, d, l) => dz(x, y, 0.6 - l * 0.55 + (hash(x >> 1, y >> 1) > 0.87 ? 0.2 : 0));
    const base = layer(() => shape(skin, leather, 3, 13));
    const mask = layer(() => shape(skin, W, 0));
    const trim = layer(() => {
      // 履き口
      shape(P([[5, 5], [41, 2], [41, 13], [7, 16]]), puff(0.34, 0.55), 2, 5);
      shape(ell(ox + 23, oy + 5, 16, 4), flat(0.9), 2);
      line(P([[8, 12], [40, 9]]), W, 1, 2, 2);
      // かかと・つま先の切り替え
      line(P([[9, 51], [21, 56], [27, 66], [27, 76]]), K, 2);
      line(P([[10, 55], [19, 59], [23, 68], [23, 76]]), W, 1, 3, 2);
      line(P([[62, 55], [60, 65], [63, 76]]), K, 2);
      line(P([[66, 59], [64, 66], [67, 75]]), W, 1, 3, 2);
      // ひもの当て革
      shape(sm(P([[27, 14, 1], [40, 11, 1], [41, 30], [46, 45], [59, 54], [52, 60], [38, 51], [31, 34]])), puff(0.34, 0.5), 2, 5);
      const L = [[30, 18], [31, 27], [34, 36], [39, 44], [47, 51]], R = [[38, 16], [39, 25], [41, 34], [46, 43], [55, 51]];
      for (let i = 0; i < 4; i++) {
        cord(P([L[i], R[i + 1]]), 2);
        cord(P([R[i], L[i + 1]]), 2);
      }
      for (const q of L.concat(R)) {
        shape(ell(ox + q[0], oy + q[1], 2.2, 2.2), W, 1);
        dot(ox + q[0], oy + q[1], K);
      }
      // 蝶結び
      cord(P([[34, 16], [24, 11], [22, 18], [33, 17]]), 2);
      cord(P([[35, 16], [45, 8], [49, 15], [36, 17]]), 2);
      cord(P([[34, 17], [29, 29]]), 2);
      cord(P([[35, 17], [45, 26]]), 2);
      shape(ell(ox + 35, oy + 16, 3, 3), puff(0.2, 0.5), 1);
      // コバと靴底
      shape(P([[3, 76], [83, 76], [84, 82], [3, 82]]), puff(0.05, 0.4), 2, 3);
      line(P([[6, 79], [82, 79]]), K, 1, 3, 2);
      shape(P([[4, 83], [83, 83], [79, 89], [52, 89], [47, 86], [31, 86], [29, 92], [5, 92]]), flat(0.95), 2);
      for (let x = 9; x < 27; x += 6) line(P([[x, 89], [x + 2, 89]]), W, 1);
      for (let x = 54; x < 78; x += 6) line(P([[x, 86], [x + 2, 86]]), W, 1);
    });
    return { base, mask, trim, foot: oy + 92 };
  }
  const rear = makeBoot(15, 17), front = makeBoot(58, 47);

  function scene(f, a) {
    const pos = 15 + (f % 24) * 13;
    [rear, front].forEach((b, i) => {
      const k = Math.sin(a * 2 + i * 1.3) * 0.04;
      const dx = (x, y) => (b.foot - y) * k;
      put(b.base, dx, 0);
      gloss(b.mask, dx, 0, pos, 9);
      put(b.trim, dx, 0);
    });
    twinkle(f, 12, 76, 75, 6);
    twinkle(f, 32, 132, 110, 7);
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
return cloth_brown_boots_mono;
},
function(){
const cloth_yellow_socks_mono = (() => {
  // 黄色い靴下　12fps・48コマ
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

  function makeSock(ox, oy, shade) {
    const P = p => p.map(q => [ox + q[0], oy + q[1], q[2]]);
    // 縦リブと小さな編み目
    const knit = (x, y, d, l) => {
      const cx = (x - ox + 60) % 6, cy = (y - oy + 60) % 4;
      if (d > 2 && ((cx === 2 && cy === 1) || (cx === 3 && cy === 2) || (cx === 4 && cy === 1))) return K;
      return dz(x, y, shade - l * 0.5 + (cx === 0 ? 0.35 : 0));
    };
    return layer(() => {
      const skin = sm(P([[8, 5, 1], [44, 5, 1], [43, 32], [42, 53], [48, 65], [62, 73], [76, 81], [80, 93], [72, 103], [58, 104], [37, 98], [19, 90], [9, 78], [8, 57], [9, 30]]));
      shape(skin, knit, 3, 12);
      // かかととつま先の切り替え
      const patch = (x, y, d, l) => dz(x, y, 0.52 - l * 0.4);
      shape(sm(P([[9, 63], [22, 68], [31, 80], [30, 94], [18, 89], [9, 78]])), patch, 1, 8);
      line(P([[11, 61], [24, 66], [34, 80], [33, 93]]), K, 1, 2, 2);
      shape(sm(P([[65, 75], [76, 81], [80, 93], [72, 103], [60, 104], [57, 90]])), patch, 1, 8);
      line(P([[63, 73], [54, 90], [57, 102]]), K, 1, 2, 2);
      // 履き口と白い二本線
      shape(P([[7, 4], [45, 4], [44, 29], [8, 29]]), (x, y, d, l) => dz(x, y, shade + 0.1 - l * 0.45 + ((x - ox) % 4 === 0 ? 0.55 : 0)), 2, 8);
      for (const y of [10, 19]) {
        shape(P([[8, y], [44, y], [44, y + 5], [8, y + 5]]), W, 1);
        for (let x = 12; x < 43; x += 4) dot(ox + x, oy + y + 4, K);
      }
      shape(ell(ox + 26, oy + 5, 18, 3.6), flat(0.86), 2);
      line(P([[11, 3], [19, 1], [33, 1], [41, 3]]), W, 1);
    });
  }
  const rear = makeSock(18, 13, 0.3), front = makeSock(54, 34, 0.14);

  function scene(f, a) {
    const s = Math.sin(a * 2);
    const wiggle = (sock, ox, up) => put(sock,
      (x, y) => up * 2 * clamp((y - 60) / 60),
      x => -(up * 4 + up * 9 * clamp((x - ox - 30) / 48)));
    wiggle(rear, 18, Math.max(0, s));
    wiggle(front, 54, Math.max(0, -s));
    twinkle(f, 10, 104, 41, 6);
    twinkle(f, 30, 34, 33, 6);
    twinkle(f, 40, 122, 118, 5);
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
return cloth_yellow_socks_mono;
}
]);
