window.pixelBatch("8621-mono",[
function(){
const sci_bernoulli_ball_funnel_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }

  const draw = t => {
    const ph = t / 48 * TAU;
    // 息を送る管
    L([[24, 62], [24, 34], [30, 20], [44, 12], [62, 11], [76, 17], [78, 30]], 11, 1);
    L([[24, 62], [24, 34], [30, 20], [44, 12], [62, 11], [76, 17], [78, 30]], 6, 0);
    L([[27, 58], [27, 36], [33, 24]], 1.4, 1);
    R(16, 60, 16, 14, cyl(16, 32, 0.2, 0.9), 2, 3);
    // 漏斗(ガラス)
    const funnel = [[70, 28], [86, 28], [86, 50], [126, 82], [30, 82], [70, 50]];
    P(funnel, (x, y) => {
      const w = y < 50 ? 8 : 8 + (y - 50) * 1.25, u = (x - 78) / w;
      return u > 0.6 ? 0.42 : u > 0.35 ? 0.18 : u < -0.8 ? 0.25 : 0;
    }, 3);
    R(67, 26, 22, 6, cyl(67, 89, 0.05, 0.7), 2, 2);
    L([[73, 36], [73, 51], [44, 75]], 1.4, 1); L([[78, 36], [78, 48]], 1.2, 1);
    A(78, 82, 48, 7, 0, TAU, 2.4, 1);
    // 中を下る気流
    for (let i = 0; i < 4; i++) {
      const q = ((t + i * 12) % 24) / 24, y = 32 + q * 22;
      L([[75, y], [78, y + 3], [81, y]], 1.6, 1);
    }
    // 吸い付く白い球
    const jx = Math.round(Math.sin(ph * 6) * 1.6), jy = Math.round(Math.sin(ph * 2) * 3 + Math.cos(ph * 8));
    const bx = 78 + jx, by = 98 + jy;
    E(bx, by, 29, 29, sph(bx - 3, by - 5, 33, 33, 0, 0.75), 3);
    A(bx, by, 22, 22, 0.35, 1.5, 2, 0);
    E(bx - 10, by - 10, 5, 4, 0, 0, -0.7);
    A(78, 82, 48, 7, 0.45, 2.7, 2.4, 1);
    // 漏斗の縁から流れ出る気流
    for (const s of [-1, 1]) {
      const flow = [[78 + s * 40, 92], [78 + s * 52, 100], [78 + s * 56, 114], [78 + s * 52, 128]];
      const q = (t % 16) / 16;
      for (let i = 0; i < 3; i++) {
        const a = flow[i], b = flow[i + 1];
        L([[a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], [a[0] + (b[0] - a[0]) * (q + 0.55), a[1] + (b[1] - a[1]) * (q + 0.55)]], 3, 1, 1);
      }
      const p = [];
      for (let k = 0; k <= 8; k++) p.push([78 + s * (36 + k * 0.5 + Math.sin(k + ph * 4) * 2), 106 + k * 4]);
      L(p, 1.8, 1, 1);
    }
    // 下から支える風
    for (const x of [62, 78, 94]) {
      const q = (t + x) % 16, y = 147 - q * 0.8;
      L([[x - 5, y], [x, y - 5], [x + 5, y]], 2.4, 1, 1);
    }
    spark(110, 46, 8 * flash(t, 10)); spark(130, 30, 6 * flash(t, 28)); spark(bx - 12, by - 12, 7 * flash(t, 36));
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.96);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_bernoulli_ball_funnel_mono;
},
function(){
const terr_tufa_moss_waterfall_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };

  let base = null;
  const still = () => {
    // 石灰の岩壁
    const rock = [[18, 138], [16, 100], [28, 92], [26, 62], [44, 52], [46, 26], [70, 14], [100, 18], [112, 40], [128, 48], [132, 80], [142, 90], [140, 138]];
    P(rock, (x, y) => {
      const n = hash(x >> 2, y >> 3);
      return clamp(0.34 + (x - 70) / 220 + (n - 0.5) * 0.4 + ((y + (x >> 3)) % 9 < 2 ? 0.25 : 0));
    }, 3);
    // 濡れて黒い段の壁
    [[72, 30, 25, 24], [56, 66, 24, 26], [104, 60, 23, 24], [42, 102, 24, 34], [106, 96, 31, 40], [74, 108, 14, 28]].forEach(([cx, y, rx, h]) => {
      R(cx - rx, y, rx * 2, h, (u, v) => clamp(0.74 + ((u >> 2) % 3 === 0 ? 0.2 : 0) + (v % 8 < 1 ? -0.3 : 0)), 1, 5);
    });
    // 段を覆うビロードの苔
    const moss = (cx, cy, rx, ry) => {
      const hump = x => ry * (0.75 + 0.25 * Math.abs(Math.sin((x - cx) / 6.5 + cy)));
      shape(cx - rx, cy - ry - 2, cx + rx, cy + ry + 4, (x, y) => {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) return false;
        const k = Math.sqrt(1 - u * u * u * u), d = y - cy;
        return d >= -hump(x) * k && d <= (ry * 0.35 + 3 * Math.max(0, Math.sin(x / 2.3))) * k;
      }, (u, v, x, y) => {
        const lit = clamp((cy - v) / ry * 0.8 + 0.35 - (u - cx) / rx * 0.25);
        const h = hash(x, y);
        return clamp(0.78 - lit * 0.7 + (h < 0.18 ? 0.35 : h > 0.86 ? -0.4 : 0));
      }, 2);
    };
    moss(72, 27, 30, 13);
    moss(56, 62, 28, 13); moss(104, 56, 27, 12);
    moss(42, 98, 28, 13); moss(106, 92, 35, 13); moss(74, 106, 17, 9);
  };
  const art = t => {
    if (!base) { still(); base = g.slice(); }
    g.set(base);
    // 細い白糸の水
    const water = (x, y0, y1, o) => {
      const bend = y => x + Math.sin(y / 7 + o) * 1.2;
      L([[x, y0], [bend((y0 + y1) / 2), (y0 + y1) / 2], [bend(y1), y1]], 1.2, 0);
      const q = (t + o * 5) % 12;
      for (let y = y0 + q; y < y1 - 2; y += 12) L([[bend(y), y], [bend(y + 3), y + 3]], 2.6, 0);
    };
    [54, 61, 70, 77, 85, 92].forEach((x, i) => water(x, 33, 50, i * 2.1));
    [34, 43, 50, 60, 68, 75].forEach((x, i) => water(x, 68, 85, i * 3.7 + 1));
    [87, 95, 101, 110, 119].forEach((x, i) => water(x, 62, 79, i * 2.9 + 2));
    [23, 31, 38, 47, 55, 61].forEach((x, i) => water(x, 104, 134, i * 1.9 + 3));
    [66, 73, 80].forEach((x, i) => water(x, 112, 134, i * 4.3));
    [84, 91, 101, 108, 117, 127].forEach((x, i) => water(x, 98, 134, i * 2.3 + 5));
    // 滝つぼ
    E(78, 137, 66, 10, (x, y) => (((y + Math.round(Math.sin(x / 7 + t / 48 * TAU) * 1.6)) % 4) < 1.4 ? 0.85 : 0.12), 2);
    for (let i = 0; i < 9; i++) {
      const q = ((t + i * 11) % 24) / 24, x = 30 + i * 12.4;
      E(x + Math.sin(i) * 3, 135 - Math.sin(q * Math.PI) * 8, 3.6 * (1 - q) + 1, 3 * (1 - q) + 1, 0, 1);
    }
    spark(32, 46, 9 * flash(t, 5)); spark(132, 34, 8 * flash(t, 21)); spark(26, 80, 6 * flash(t, 37));
  };

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_tufa_moss_waterfall_mono;
},
function(){
const bg_stained_glass_workshop_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };
  function cyl(x0, x1, lo = 0, hi = 0.8) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8);
    };
  }

  const draw = t => {
    const ph = t / 48 * TAU;
    // 壁
    R(8, 10, 140, 136, (x, y) => ((y % 10) < 1 || (x + Math.floor(y / 10) * 9) % 18 < 1 ? 0.95 : 0.7), 3, 8);
    // 高い窓と朝日
    shape(36, 14, 120, 66, (x, y) => (y >= 40 ? Math.abs(x - 78) <= 42 : ((x - 78) / 42) ** 2 + ((y - 40) / 25) ** 2 <= 1), (x, y) => {
      const d = Math.hypot(x - 108, y - 22);
      return clamp((d - 22) / 130);
    }, 3);
    E(106, 27, 8, 8, 0, 1);
    for (const x of [57, 78, 99]) L([[x, x === 78 ? 16 : 20], [x, 66]], 2.4, 1);
    L([[38, 40], [118, 40]], 2.4, 1);
    // 縦に並ぶ板ガラス
    const panes = [[20, 50, 0.82, 0], [33, 40, 0.3, 1], [46, 46, 0.6, 2], [60, 36, 0.12, 3], [73, 44, 0.72, 0], [86, 39, 0.4, 1], [99, 48, 0.9, 2], [112, 42, 0.2, 3], [125, 52, 0.55, 1]];
    panes.forEach(([x, y, k, pat], i) => {
      R(x, y, 11, 94 - y, (u, v) => {
        if (pat === 1 && (v + u) % 9 < 2) return clamp(k + 0.35);
        if (pat === 2 && hash(u >> 1, v >> 1) < 0.2) return clamp(k - 0.4);
        if (pat === 3 && v % 8 < 2) return k + 0.3;
        return k;
      }, 2, 1);
      L([[x + 2, y + 3], [x + 2, 90]], 1.4, 0);
      const s = y + ((t + i * 13) % 48) * 1.6;
      if (s < 84) L([[x + 2, s + 7], [x + 9, s]], 2, 0);
    });
    // 棚板と作業台
    R(14, 93, 128, 7, (x, y) => (y < 95 ? 0.05 : 0.6), 2);
    P([[20, 108], [136, 108], [146, 128], [10, 128]], (x, y) => 0.24 + ((y % 5) < 1 ? 0.3 : 0) + (hash(x >> 3, y) < 0.1 ? 0.2 : 0), 3);
    R(10, 128, 136, 7, 0.8, 2);
    for (const x of [20, 126]) R(x, 135, 10, 11, cyl(x, x + 10, 0.3, 0.9), 2);
    // ゆれる色影
    [[44, 0.85], [66, 0.04], [90, 0.55]].forEach(([x, k], i) => {
      const o = Math.sin(ph + i * 2) * 5;
      P([[x + o, 110], [x + 15 + o, 110], [x + 8 + o * 1.6, 126], [x - 8 + o * 1.6, 126]], (u, v) => (((u + v) & 1) ? k : k * 0.55), k < 0.3 ? 1 : 0);
    });
    // 工具
    L([[110, 122], [128, 112]], 4, 1); L([[111, 121], [122, 115]], 1.4, 0);
    E(129, 111, 3, 3, 0, 2);
    L([[20, 122], [34, 115]], 3, 1); L([[24, 114], [34, 123]], 2, 0, 1);
    // 埃粒
    for (let i = 0; i < 14; i++) {
      const q = ((t + i * 17) % 48) / 48;
      const x = 30 + (i * 37) % 100 + Math.sin(q * TAU + i) * 4, y = 32 + (i * 23) % 76 - q * 14;
      const r = Math.sin(q * Math.PI);
      if (r > 0.35) E(x, y, 1.8 * r, 1.8 * r, 0, 1);
    }
    spark(108, 28, 11 * flash(t, 6, 20)); spark(64, 56, 7 * flash(t, 24)); spark(116, 70, 6 * flash(t, 36));
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.94);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_stained_glass_workshop_mono;
},
function(){
const sport_baseball_home_plate_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }

  const draw = t => {
    // 球場の土
    E(78, 112, 68, 34, (x, y) => {
      const n = hash(x, y);
      return clamp(0.4 + (y - 100) / 130 + (n < 0.14 ? 0.45 : n > 0.9 ? -0.35 : 0));
    }, 3);
    A(78, 112, 58, 28, 0.2, 2.9, 1.4, 1); A(78, 112, 54, 25, 3.5, 4.6, 1.4, 0);
    const q = t % 48, land = 20;
    const sink = q >= land && q < land + 6 ? Math.round(3 * (1 - (q - land) / 6)) : 0;
    at(0, sink, 0, () => {
      // 黒い縁枠と五角形
      P([[30, 96], [126, 96], [132, 117], [78, 142], [24, 117]], 0.95, 2);
      P([[37, 95], [119, 95], [123, 113], [78, 134], [33, 113]], (x, y) => (x > 98 && y > 104 ? 0.14 : y > 122 ? 0.14 : 0), 2);
      L([[41, 99], [115, 99], [118, 111], [78, 130], [38, 111], [41, 99]], 1, 1);
      for (const [x, y] of [[54, 108], [61, 116], [100, 104], [86, 121], [96, 114]]) E(x, y, 1.3, 1, 1, 0);
    });
    // 落ちて弾む白球
    let y;
    if (q < land) y = 24 + 66 * (q / land) ** 2;
    else if (q < 34) y = 90 - Math.sin((q - land) / 14 * Math.PI) * 26;
    else y = 90 - 66 * Math.sin((q - 34) / 14 * Math.PI / 2);
    const squash = q >= land && q < land + 3 ? 0.82 : 1;
    const h = clamp((90 - y) / 66);
    E(80, 105, 20 - h * 9, 6 - h * 3, 0.75, 0);
    at(78, y, q / 48 * TAU, () => {
      E(0, 0, 19, 19, sph(-3, -4, 23, 23, 0, 0.6), 3);
      for (const s of [-1, 1]) {
        L(arcPts(s * 24, 0, 15, 22, s > 0 ? 2.45 : -0.7, s > 0 ? 3.83 : 0.7, 12), 1.2, 1);
        for (let i = -3; i <= 3; i++) {
          const a = i * 0.19, x = s * (24 - Math.cos(a) * 15), yy = Math.sin(a) * 22;
          L([[x - 3, yy - s * i * 0.6], [x + 3, yy + s * i * 0.6]], 1.6, 1);
        }
      }
    }, 1 / squash, squash);
    if (q < land && q > 8) for (const x of [66, 78, 90]) L([[x, y - 24], [x, y - 24 - (x === 78 ? 16 : 9)]], 2, 1, 1);
    // 土煙
    if (q >= land && q < land + 18) {
      const p = (q - land) / 18;
      for (let i = 0; i < 10; i++) {
        const s = i % 2 ? 1 : -1, k = (i >> 1);
        const x = 78 + s * (22 + p * (18 + k * 9)), yy = 104 + k * 3 - Math.sin(p * Math.PI) * (6 + k * 3);
        const r = (8 - k) * (1 - p) + 1.5;
        E(x, yy, r, r * 0.85, sph(x, yy, r, r, 0, 0.5), 2);
      }
    }
    spark(46, 106 + sink, 9 * flash(t, 36)); spark(110, 100 + sink, 8 * flash(t, 2)); spark(130, 40, 7 * flash(t, 14));
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.91);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_baseball_home_plate_mono;
},
function(){
const cloth_scottish_tam_glengarry_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N), list = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let M = [1, 0, 0, 1, 0, 0];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 移動・回転・拡縮をまとめてかけた座標系で描く
  function at(x, y, rot, fn, sx = 1, sy = sx) {
    const p = M, c = Math.cos(rot), s = Math.sin(rot);
    const a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
    M = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * d + p[2] * e, p[1] * d + p[3] * e,
      p[0] * x + p[2] * y + p[4], p[1] * x + p[3] * y + p[5]];
    fn();
    M = p;
  }
  // tone は黒の割合(0=白, 1=黒)または (u,v,x,y) の関数。null は塗らない
  function shape(x0, y0, x1, y1, hit, tone, ol = 2, oc = 1) {
    const [a, b, c, d, e, f] = M;
    const xs = [a * x0 + c * y0 + e, a * x1 + c * y0 + e, a * x0 + c * y1 + e, a * x1 + c * y1 + e];
    const ys = [b * x0 + d * y0 + f, b * x1 + d * y0 + f, b * x0 + d * y1 + f, b * x1 + d * y1 + f];
    const xa = Math.max(2, Math.floor(Math.min(...xs))), xb = Math.min(S - 3, Math.ceil(Math.max(...xs)));
    const ya = Math.max(2, Math.floor(Math.min(...ys))), yb = Math.min(S - 3, Math.ceil(Math.max(...ys)));
    const det = a * d - b * c, fn = typeof tone === "function";
    const ia = a / det, ib = b / det, ic = c / det, id = d / det;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = id * (x - e) - ic * (y - f), v = ia * (y - f) - ib * (x - e);
        if (!hit(u, v)) continue;
        const k = fn ? tone(u, v, x, y) : tone;
        if (k === null) continue;
        const i = y * S + x;
        list[n] = i; msk[i] = 1; n++;
        val[i] = k >= 1 || k * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
      }
    }
    if (ol > 0) {
      const r2 = ol * ol + 0.5 * ol;
      for (let j = 0; j < n; j++) {
        const i = list[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = -ol; q <= ol; q++) {
          for (let p = -ol; p <= ol; p++) {
            const X = x + p, Y = y + q;
            if (p * p + q * q <= r2 && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = oc;
          }
        }
      }
    }
    for (let j = 0; j < n; j++) { const i = list[j]; g[i] = val[i]; msk[i] = 0; }
  }
  function E(cx, cy, rx, ry, tone, ol, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function P(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inPoly(p, x, y), tone, ol);
  }
  function R(x, y, w, h, tone, ol, r = 0) {
    shape(x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      if (!r) return true;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }, tone, ol);
  }
  // 折れ線。ink は 1=黒 0=白、edge を指定すると反対色のふちが付く
  function L(p, w, ink = 1, edge = 0) {
    const pass = (h, c) => {
      const h2 = h * h + 0.12;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i], ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
        shape(Math.min(x0, x1) - h - 1, Math.min(y0, y1) - h - 1, Math.max(x0, x1) + h + 1, Math.max(y0, y1) + h + 1, (x, y) => {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          return ex * ex + ey * ey <= h2;
        }, c, 0);
      }
    };
    if (edge) pass(w / 2 + edge, ink ? 0 : 1);
    pass(w / 2, ink);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function A(cx, cy, rx, ry, a0, a1, w, ink, edge) { L(arcPts(cx, cy, rx, ry, a0, a1), w, ink, edge); }
  // きらめき
  function spark(x, y, r) {
    if (r < 2) return;
    const k = r * 0.22;
    P([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k], [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 0, 2);
  }
  const flash = (t, a, len = 14) => { const q = ((t - a) % 48 + 48) % 48; return q < len ? Math.sin(q / len * Math.PI) : 0; };
  // 左上から光が当たる球面と円柱の陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return clamp(hi - (hi - lo) * l * 1.3);
    };
  }

  const draw = t => {
    const ph = t / 48 * TAU;
    // 後ろに垂れる二本の黒リボン
    const ribbon = (x, y, o, len) => {
      const L1 = [], R1 = [];
      for (let i = 0; i <= 10; i++) {
        const s = i / 10, cx = x + s * len + Math.sin(ph * 2 - s * 4 + o) * 4 * s, cy = y + s * 40 + Math.sin(ph * 2 - s * 5 + o) * 7 * s;
        L1.push([cx + 4, cy - 2]); R1.push([cx - 4, cy + 2]);
      }
      const tip = [(L1[10][0] + R1[10][0]) / 2 - 3, (L1[10][1] + R1[10][1]) / 2 - 6];
      P(L1.concat([tip], R1.reverse()), 0.93, 2);
      L(L1.slice(1, 9).map(([a, b]) => [a - 2, b + 1]), 1.2, 0);
    };
    ribbon(127, 88, 0, 18); ribbon(104, 96, 1.8, 4);
    // 船形の本体
    const body = [[12, 98], [16, 66], [28, 42], [46, 32], [66, 42], [92, 34], [118, 40], [134, 62], [138, 92], [110, 96], [70, 102]];
    P(body, (x, y) => {
      let k = 0.74;
      const l = ((x - 46) ** 2) / 900 + ((y - 50) ** 2) / 260;
      if (l < 1) k = 0.42 + l * 0.3;
      if (x > 116) k = 0.9;
      return hash(x, y) < 0.08 ? k - 0.3 : k;
    }, 3);
    // 天の折り目
    L([[30, 45], [50, 49], [70, 51], [96, 45], [118, 43]], 2.4, 0, 1);
    L([[20, 72], [30, 50]], 1.4, 0); L([[100, 40], [122, 56], [130, 76]], 1.4, 0);
    // 赤白の市松帯
    P([[12, 82], [70, 86], [138, 76], [138, 94], [70, 105], [12, 100]], (x, y) => {
      const base = x < 70 ? 82 + (x - 12) * 0.07 : 86 - (x - 70) * 0.147;
      const row = Math.floor((y - base) / 6.2), col = Math.floor((x + 3) / 8);
      return (row + col) % 2 === 0 ? (row === 1 ? 0.55 : 0.92) : 0.02;
    }, 2);
    L([[12, 81], [70, 85], [138, 75]], 3, 0, 1);
    L([[12, 102], [70, 107], [138, 96]], 4, 1);
    // 左側の徽章と赤い房
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      P([[38 + Math.cos(a - 0.22) * 12, 68 + Math.sin(a - 0.22) * 12], [38 + Math.cos(a) * 18, 68 + Math.sin(a) * 18], [38 + Math.cos(a + 0.22) * 12, 68 + Math.sin(a + 0.22) * 12]], 0.1, 2);
    }
    E(38, 68, 13, 13, sph(38, 68, 13, 13, 0, 0.75), 2);
    A(38, 68, 8, 8, 0, TAU, 1.6, 1);
    E(38, 68, 3.5, 3.5, 0.8, 1);
    const bob = Math.sin(ph * 2) * 1.5;
    E(66, 31 + bob, 13, 11, (x, y) => {
      const k = sph(62, 27 + bob, 15, 13, 0.25, 0.9)(x, y), h = hash(x, y);
      return h < 0.2 ? k + 0.4 : h > 0.86 ? k - 0.45 : k;
    }, 2);
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU;
      L([[66 + Math.cos(a) * 11, 31 + bob + Math.sin(a) * 9], [66 + Math.cos(a) * 15, 31 + bob + Math.sin(a) * 13]], 1.8, 1);
    }
    spark(38, 50, 9 * flash(t, 6)); spark(104, 62, 8 * flash(t, 22)); spark(20, 126, 7 * flash(t, 34));
    // 風の線
    for (let i = 0; i < 2; i++) {
      const q = ((t + i * 24) % 48) / 48, x = 20 + q * 36, y = 118 + i * 15;
      L([[x, y], [x + 12, y - 2], [x + 24, y + 1]], 2 * Math.sin(q * Math.PI) + 0.6, 1, 1);
    }
  };
  const art = t => at(78, 78, 0, () => at(-78, -78, 0, () => draw(t)), 0.95);

  return function(frame = 0) {
    g.fill(0);
    art(((frame % 48) + 48) % 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_scottish_tam_glengarry_mono;
},
function(){
const drink_thai_pink_nom_yen_mono = (() => {
  // 鮮やかな桃色が愛らしいタイの甘い冷乳杯　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const side = y => 36 + (y - 48) * 0.14; // グラス左端
  function bg() {
    // 赤いストロー（奥）
    tube([[104, 16], [84, 66]], 6, 6, hatch(8, 1, -1, 0.2, W), 2);
    seg(102, 17, 85, 58, W, 2);
    const glass = [[36, 48], [120, 48], [107, 138], [100, 143], [56, 143], [49, 138]];
    poly(glass, 0.94, 3);
  }
  function fg(t) {
    // 桃色ミルク：練乳の白い筋が流れる
    for (let y = 58; y <= 135; y++) {
      const l = Math.round(side(y)) + 6, r = 156 - l;
      for (let x = l; x <= r; x++) {
        const w1 = y - 76 - 7 * Math.sin(x / 13 + t / 48 * TAU);
        const w2 = y - 101 - 9 * Math.sin(x / 17 - t / 48 * TAU + 2);
        let v = 0.66 - 0.34 * clamp((x - 58) / 60) - 0.12 * clamp((y - 96) / 40);
        if (y > 122 + 3 * Math.sin(x / 9)) v = 0.22;
        if (Math.abs(w1) < 4 || Math.abs(w2) < 3) v = 0.94;
        if (Math.abs(w1 - 7) < 1.5 || Math.abs(w2 + 6) < 1.5) v = 0.85;
        dot(x, y, v);
      }
    }
    // ストローの液中部分
    path([[86, 62], [72, 98]], K, 2);
    path([[93, 64], [80, 98]], K, 1);
    // 砕き氷
    const ice = [[46, 50, 13, -0.3], [66, 54, 12, 0.5], [105, 52, 12, 0.2], [52, 36, 11, 0.6], [74, 38, 14, -0.1], [96, 37, 10, -0.6], [64, 24, 10, 0.2], [84, 24, 9, 0.8], [91, 57, 10, -0.4]];
    ice.forEach(([x, y, r, a], i) => {
      const p = [];
      for (let k = 0; k < 5; k++) {
        const q = a + k / 5 * TAU, rr = r * (0.82 + 0.3 * hash(i, k));
        p.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr]);
      }
      poly(p, 0.93, 2);
      poly([p[0], p[1], p[2], [x, y]], 0.62, 0);
      path([p[3], [x, y], p[0]], K);
      seg(x - 4, y - 5, x + 1, y - 7, W, 2);
    });
    // ストロー上部を氷の手前に
    tube([[104, 16], [94, 41]], 6, 6, hatch(8, 1, -1, 0.2, W), 2);
    seg(101, 18, 93, 37, W, 2);
    // グラスの縁と反射
    path(arc(78, 49, 42, 8, 0.12, Math.PI - 0.12), K, 2);
    path(arc(78, 52, 39, 7, 0.3, Math.PI - 0.3), W, 2);
    seg(45, 66, 53, 130, W, 3);
    seg(52, 68, 56, 98, W, 1);
    seg(108, 70, 101, 126, W, 2);
    box(56, 139, 45, 3, hatch(4, 1, 0, W), 0);
    // 水滴が滑り落ちる
    for (const [x, y0, o] of [[106, 68, 0], [55, 88, 24]]) {
      const k = (t + o) % 48, y = y0 + Math.round(k * k * 0.016);
      ell(x - Math.round(k * 0.06), y, 2, 3, W, 1);
    }
    // 冷気
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48, x = i % 2 ? 128 : 26, y = 104 - k * 1.5 + (i > 1 ? 10 : 0);
      const r = 9 * Math.sin(k / 48 * Math.PI);
      if (r > 2) {
        const p = [];
        for (let j = -7; j <= 7; j++) p.push([x + Math.round(3 * Math.sin((j + k) / 3.5)), y + j * r / 8]);
        tube(p, 1, 1, W, 1.5);
      }
    }
    star(48, 30, 10 * pulse(t, 6, 8));
    star(110, 42, 9 * pulse(t, 22, 8));
    star(74, 21, 8 * pulse(t, 38, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_thai_pink_nom_yen_mono;
},
function(){
const toy_windup_tin_train_oval_mono = (() => {
  // 楕円レールを回る小さなブリキのぜんまい汽車　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const CX = 78, CY = 96, TX = 49, TY = 34;
  function bg() {
    // 銀の楕円レール
    ell(CX, CY, 65, 44, W, 2);
    ell(CX, CY, 43, 24, W, 2);
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * TAU;
      seg(CX + Math.cos(a) * 62, CY + Math.sin(a) * 41, CX + Math.cos(a) * 46, CY + Math.sin(a) * 27, 0.35, 2);
    }
    for (const [rx, ry] of [[59, 38], [49, 30]]) {
      path(arc(CX, CY, rx, ry, 0, TAU, 0, 90), K, 2);
    }
    ell(CX, CY, 41, 22, (x, y) => (hash(x, y) > 0.9 ? 0.2 : 0.88), 1);
  }
  function scenery() {
    // 緑の木と小さな駅（線路の内側）
    box(59, 87, 5, 12, 0.2, 2);
    for (const [x, y, r] of [[55, 82, 9], [68, 81, 8], [61, 69, 12]]) ell(x, y, r, r, ball(x, y, r, r, 0.05, 0.7), 2);
    for (let i = 0; i < 9; i++) {
      const x = 52 + Math.floor(hash(i, 1) * 17), y = 63 + Math.floor(hash(i, 2) * 20);
      path([[x, y + 2], [x + 2, y], [x + 4, y + 2]], hash(i, 3) > 0.5 ? W : K);
    }
    box(81, 83, 26, 18, W, 2);
    poly([[77, 84], [94, 69], [111, 84]], hatch(4, 1, 1, 0.2, W), 2);
    box(85, 90, 7, 11, 0.12, 1);
    box(95, 89, 9, 7, W, 1);
    seg(99, 89, 99, 95, K); seg(95, 92, 103, 92, K);
    ell(94, 79, 3, 3, W, 1); seg(94, 79, 94, 77, K); seg(94, 79, 96, 79, K);
  }
  const place = a => [Math.round(CX + Math.cos(a) * TX), Math.round(CY + Math.sin(a) * TY) + 3];
  function wheel(x, y, r, q) {
    ell(x, y, r, r, 0.08, 1.5);
    ell(x, y, r - 2, r - 2, W, 0);
    dot(x + Math.cos(q) * (r - 2), y + Math.sin(q) * (r - 2), K);
    dot(x, y, K);
  }
  function loco(a, t) {
    const [x, y] = place(a);
    const d = Math.sin(a) > 0 ? -1 : 1, X = u => x + u * d, q = t / 48 * TAU * 6 * d;
    box(x - 13, y - 6, 27, 4, W, 2);
    // ボイラー
    tube([[X(0), y - 11], [X(10), y - 11]], 5, 5, grad(y - 16, y - 6, 0.6, 0), 2);
    seg(X(3), y - 16, X(3), y - 6, W);
    ell(X(14), y - 11, 2, 5, W, 1.5);
    // 煙突と運転室
    poly([[X(8), y - 16], [X(6), y - 24], [X(14), y - 24], [X(12), y - 16]], 0.12, 1.5);
    poly([[X(-13), y - 22], [X(-2), y - 22], [X(-2), y - 6], [X(-13), y - 6]], 0.22, 2);
    box(x - 8 * d - 8, y - 26, 16, 4, W, 1.5);
    box(x - 8 * d - 3, y - 19, 7, 7, W, 1);
    poly([[X(12), y - 5], [X(18), y], [X(12), y]], W, 1.5);
    wheel(X(-7), y, 5, q); wheel(X(4), y + 1, 4, q); wheel(X(12), y + 1, 4, q);
  }
  function wagon(a, t) {
    const [x, y] = place(a), q = t / 48 * TAU * 6;
    box(x - 9, y - 16, 19, 14, (px, py) => ((px - x + 30) % 5 === 0 ? W : 0.3), 2);
    box(x - 11, y - 19, 23, 4, W, 1.5);
    box(x - 6, y - 13, 5, 6, W, 1); box(x + 2, y - 13, 5, 6, W, 1);
    wheel(x - 5, y, 4, q); wheel(x + 5, y, 4, q);
  }
  function fg(t) {
    const a = t / 48 * TAU + 1.1, c = a - 0.85;
    const items = [[place(a)[1], () => loco(a, t)], [place(c)[1], () => wagon(c, t)], [99, scenery]];
    items.sort((p, q) => p[0] - q[0]);
    for (const it of items) it[1]();
    // 煙
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 4) % 12, b = a - k / 48 * TAU, p = place(b);
      const r = 2 + k * 0.3;
      ell(p[0] + (Math.sin(b) > 0 ? -10 : 10), p[1] - 29 - k, r, r, k < 8 ? W : 0.65, 1.5);
    }
    star(24, 44, 8 * pulse(t, 8, 8));
    star(132, 50, 8 * pulse(t, 32, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_windup_tin_train_oval_mono;
},
function(){
const deco_glass_jellyfish_paperweight_mono = (() => {
  // 透明な硝子球の中で青いクラゲが舞う置物　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const CX = 78, CY = 72;
  function bg() {
    // 硝子の台座
    ell(CX, 130, 50, 13, grad(118, 142, 0.95, 0.45), 2);
    path(arc(CX, 130, 43, 8, 0.2, Math.PI - 0.2), W, 2);
    path(arc(CX, 133, 45, 8, 0.4, Math.PI - 0.4), K, 1);
    ell(CX, CY, 60, 60, 0.95, 3);
    // 深い水の色
    ell(CX, CY, 54, 54, (x, y) => {
      const d = Math.hypot(x - CX, y - 58) / 70;
      return clamp(0.36 - d * 0.42) + (y > 110 ? 0.12 : 0);
    }, 1);
  }
  function fg(t) {
    const p = wave(t, 24), bob = Math.round(wave(t, 48) * 4);
    const top = 34 + bob, hw = 28 + p * 4, h = 30 - p * 3;
    // 触手
    for (let i = 0; i < 9; i++) {
      const x0 = CX - hw + 5 + i * (hw * 2 - 10) / 8, q = [];
      const len = 34 + (i % 3) * 8;
      for (let k = 0; k <= len; k += 2) {
        q.push([x0 + Math.sin(k / 7 - t / 24 * TAU + i * 1.7) * (1 + k / 14) + (i - 4) * k / 22, top + h - 2 + k]);
      }
      path(q, i % 2 ? 0.72 : W, i % 3 === 1 ? 2 : 1);
    }
    // 口腕
    for (const s of [-1, 0, 1]) {
      const q = [];
      for (let k = 0; k <= 26; k += 2) q.push([CX + s * 8 + Math.sin(k / 4 - t / 24 * TAU + s * 2) * 3, top + h - 3 + k]);
      tube(q, 3, 1, hatch(3, 0, 1, 0.9), 1);
    }
    // 傘
    const dome = arc(CX, top + h, hw, h, Math.PI, TAU, 0, 30);
    for (let i = 6; i >= -6; i--) dome.push([CX + i * hw / 6, top + h + (i & 1 ? 5 : 0)]);
    poly(dome, ball(CX, top + h, hw, h, 0.35, 1.15), 2);
    for (let i = -2; i <= 2; i++) path(bez([CX + i * 2, top + 3], [CX + i * 7, top + 6], [CX + i * 10, top + h * 0.6], [CX + i * 11, top + h]), i ? 0.3 : 0.55);
    for (const [dx, dy] of [[-7, 13], [7, 13], [0, 9], [0, 18]]) { ell(CX + dx, top + dy, 4, 3, 0.45, 1); dot(CX + dx - 1, top + dy - 1, W); }
    seg(CX - 17, top + 10, CX - 10, top + 4, W, 3);
    // 小泡
    for (const [x, o, r] of [[40, 0, 3], [50, 30, 2], [112, 15, 4], [118, 39, 2]]) {
      const y = 106 - ((t + o) % 48) * 1.4;
      ell(x + Math.round(wave(t + o, 16) * 2), y, r, r, W, 0);
      if (r > 2) ell(x + Math.round(wave(t + o, 16) * 2), y, r - 1.5, r - 1.5, 0.15, 0);
    }
    // ガラスの光沢
    tube(arc(CX, CY, 49, 49, 3.45, 4.35), 2, 2, W, 0);
    tube(arc(CX, CY, 49, 49, 4.52, 4.66, 0, 6), 2, 2, W, 0);
    path(arc(CX, CY, 50, 50, 0.3, 1.0), W, 1);
    star(34, 42, 10 * pulse(t, 10, 10));
    star(113, 98, 9 * pulse(t, 34, 10));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_glass_jellyfish_paperweight_mono;
},
function(){
const mat_raw_amazonite_block_mono = (() => {
  // 白い縞が走る爽やかな青緑の天河石原石　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const A = [24, 52], B = [56, 24], C = [118, 30], D = [94, 56], E = [26, 122], F = [90, 138], G = [120, 104];
  // 石の模様は一度だけ計算して使い回す
  const stone = [];
  function crystal(p, base, sweep, seed) {
    const memo = stone[seed] || (stone[seed] = []);
    return (x, y) => {
      let v = memo[y * S + x];
      if (v === undefined) {
        const u = x + y * 0.55, q = x * 0.4 - y;
        v = base + (hash(x >> 2, y >> 2) - 0.5) * 0.12;
        // 白い格子状の縞
        const m = ((u + 5 * Math.sin(y / 11 + seed) + seed * 7) % 19 + 19) % 19;
        const n = ((q + 4 * Math.sin(x / 9 + seed) + seed * 3) % 23 + 23) % 23;
        if (m < 2.2 && hash((u / 19) | 0, y >> 3) > 0.2) v = base + 0.45;
        if (n < 1.6 && hash((q / 23) | 0, x >> 3) > 0.35) v = base + 0.38;
        memo[y * S + x] = v;
      }
      const d = x + y * 0.7 - sweep;
      return clamp(d > 0 && d < 13 ? v + 0.38 : d > 17 && d < 21 ? v + 0.3 : v);
    };
  }
  function bg() {}
  function fg(t) {
    const sw = -30 + t * 7;
    poly([A, B, C, D], crystal(0, 0.76, sw, 1), 3);
    poly([A, D, F, E], crystal(0, 0.5, sw, 2), 3);
    poly([D, C, G, F], crystal(0, 0.2, sw, 3), 3);
    // 稜線の光
    path([[A[0] + 3, A[1] + 1], [D[0] - 2, D[1] - 1], [C[0] - 3, C[1] + 2]], W, 2);
    path([[D[0], D[1] + 3], [F[0], F[1] - 3]], W, 2);
    path([[26, 56], [28, 119]], W, 1);
    // 欠けと段差
    poly([[56, 24], [66, 37], [84, 34], [78, 26]], 0.92, 1);
    path([[60, 27], [68, 35], [80, 33]], K);
    poly([[26, 122], [46, 110], [52, 128]], 0.34, 1);
    path([[28, 121], [45, 112]], W);
    // 小さな欠片
    poly([[108, 118], [122, 108], [138, 114], [126, 124]], crystal(0, 0.8, sw, 4), 2);
    poly([[108, 118], [126, 124], [124, 141], [110, 135]], crystal(0, 0.52, sw, 5), 2);
    poly([[126, 124], [138, 114], [136, 131], [124, 141]], crystal(0, 0.22, sw, 6), 2);
    path([[110, 119], [126, 124], [136, 116]], W);
    star(56, 46, 12 * pulse(t, 8, 9));
    star(96, 62, 10 * pulse(t, 22, 9));
    star(40, 98, 9 * pulse(t, 36, 9));
    star(130, 62, 8 * pulse(t, 44, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_raw_amazonite_block_mono;
},
function(){
const inst_persian_tar_hourglass_mono = (() => {
  // ひょうたん二重胴が美しいペルシャ弦楽器タール　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const HEAD = [112, 44], TIP = [132, 22];
  function bg() {
    // 長い黒檀の棹
    tube([[76, 80], [116, 40]], 7, 5.5, 0.1, 2);
    path([[73, 73], [110, 37]], W, 1);
    for (let i = 0; i < 11; i++) {
      const u = i / 11 + 0.03, x = 78 + 36 * u, y = 78 - 36 * u;
      seg(x - 4, y - 4, x + 4, y + 4, W);
    }
    // 糸倉と糸巻き
    tube([[113, 43], [131, 25]], 6, 6, hatch(4, 1, 1, 0.3, W), 2);
    for (const [x, y, dx, dy] of [[117, 39, -1, -1], [126, 30, -1, -1], [121, 35, 1, 1]]) {
      tube([[x, y], [x + dx * 10, y + dy * 10]], 1.5, 1.5, 0.6, 1.5);
      ell(x + dx * 13, y + dy * 13, 5, 5, ball(x + dx * 13, y + dy * 13, 5, 5, 0.3, 1), 2);
      dot(x + dx * 13, y + dy * 13, K);
    }
    ell(135, 20, 5, 5, 0.85, 2);
    // 八の字の胴（桑の木）
    const wood = hatch(5, 1, 2, 0.28, K);
    ell(48, 108, 33, 30, wood, 3, -0.8);
    ell(73, 83, 21, 19, wood, 3, -0.8);
    ell(64, 93, 12, 12, wood, 0);
    // 白い羊皮
    ell(46, 110, 26, 24, ball(46, 110, 36, 34, 0.55, 1.1), 2, -0.8);
    ell(74, 82, 15, 13, ball(74, 82, 22, 20, 0.55, 1.1), 2, -0.8);
    path(arc(48, 108, 30, 27, 2.6, 4.6, -0.8), W, 1);
    // 駒と緒留め
    tube([[36, 110], [47, 121]], 2.5, 2.5, 0.15, 1);
    poly([[23, 125], [31, 119], [37, 128], [29, 134]], 0.2, 2);
    for (const [x, y] of [[58, 104], [52, 98], [64, 110]]) ell(x, y, 1.5, 1.5, 0.2, 0);
  }
  function fg(t) {
    // 震える弦
    for (let i = -1; i <= 1; i++) {
      const q = [], amp = 2.6 * Math.max(0, Math.sin((t % 24) / 24 * Math.PI)) ;
      for (let k = 0; k <= 20; k++) {
        const u = k / 20, x = 31 + (116 - 31) * u + i * 4 * (1 - u * 0.4), y = 125 + (38 - 125) * u + i * 4 * (1 - u * 0.4);
        const w = Math.sin(u * Math.PI) * amp * Math.sin(t * 2.1 + i * 2);
        q.push([x + w * 0.7, y + w * 0.7]);
      }
      path(q, K, 1);
      path(q.slice(8, 19).map(p => [p[0] + 1, p[1]]), W, 1);
    }
    // 音の波紋
    for (let j = 0; j < 2; j++) {
      const k = (t + j * 24) % 48, r = 36 + k * 0.45;
      if (k < 40) {
        tube(arc(56, 98, r, r, 0.38, 1.12, 0, 20), k < 24 ? 1.6 : 0.8, k < 24 ? 1.6 : 0.8, W, 1.5);
      }
    }
    const ny = Math.round(wave(t, 24) * 3);
    ell(122, 88 + ny, 5, 4, 0.1, 1, -0.4);
    seg(126, 87 + ny, 126, 70 + ny, K, 2); path([[127, 70 + ny], [133, 74 + ny], [134, 80 + ny]], K, 2);
    ell(28, 62 - ny, 4, 3, 0.1, 1, -0.4); ell(42, 59 - ny, 4, 3, 0.1, 1, -0.4);
    seg(31, 61 - ny, 31, 46 - ny, K, 2); seg(45, 58 - ny, 45, 43 - ny, K, 2); seg(31, 46 - ny, 46, 43 - ny, K, 3);
    star(37, 92, 8 * pulse(t, 12, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_persian_tar_hourglass_mono;
}
]);
