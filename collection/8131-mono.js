window.pixelBatch("8131-mono",[
function(){
const floating_sauna_raft_mono = (() => {
  // 煙突から湯気が立つ湖上のサウナ舟　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function art(t) {
    const bob = Math.round(wave(t, 48) * 2.5);
    OY = bob;
    // 煙突
    part(() => rect(92, 32, 11, 34, roll(92, 102, 0.55, 1)));
    part(() => { rect(89, 30, 17, 4, tone(0.8)); rect(91, 26, 13, 2, tone(0.8)); });
    // 小屋の壁
    part(() => rect(32, 66, 72, 43, (x, y) => ((x - 32) % 8 === 0 ? K : y < 72 ? dit(x, y, 0.55) : dit(x, y, x > 92 ? 0.45 : 0.14 + (grain(x >> 2, y >> 3) < 0.2 ? 0.2 : 0)))));
    part(() => poly([[32, 68], [68, 42], [104, 68]], (x, y) => ((y % 6 === 0) ? K : dit(x, y, 0.2))));
    part(() => poly([[68, 34], [114, 66], [112, 72], [68, 43], [24, 72], [22, 66]], (x, y) => (y < 34 + Math.abs(x - 68) * 0.69 + 2 ? W : (x + 200) % 6 === 0 ? W : dit(x, y, 0.85))), 2);
    part(() => oval(68, 58, 5, 5, W));
    line(64, 58, 72, 58, K); line(68, 54, 68, 62, K);
    // 灯りの丸窓と扉
    part(() => rect(38, 76, 28, 21, tone(0.85)), 1);
    rect(41, 79, 22, 15, (x, y) => dit(x, y, Math.max(0, Math.hypot(x - 52, y - 86) / 26 - 0.12 + wave(t, 16) * 0.05)));
    line(52, 79, 52, 93, K, 2); line(41, 86, 62, 86, K, 2);
    part(() => rect(36, 97, 32, 3, W), 1);
    part(() => rect(76, 75, 20, 34, (x, y) => ((x - 76) % 5 === 0 ? K : dit(x, y, 0.55))), 2);
    part(() => rect(81, 80, 10, 8, W), 1);
    part(() => oval(91, 94, 2, 2, W), 1);
    // 手すりと桶
    part(() => { for (const x of [108, 122, 136]) rect(x, 90, 3, 20, W); rect(106, 90, 35, 3, W); }, 1);
    part(() => poly([[111, 96], [131, 96], [128, 110], [114, 110]], (x, y) => ((y === 100 || y === 106) ? K : (x % 5 === 0 ? K : dit(x, y, x > 123 ? 0.5 : 0.15)))));
    part(() => oval(121, 96, 10, 3, tone(0.6)), 1);
    // 甲板と丸太
    part(() => rect(16, 109, 126, 8, (x, y) => (y < 112 ? W : (x % 13 === 0 ? K : dit(x, y, 0.35)))));
    for (let i = 0; i < 8; i++) {
      const cx = 23 + i * 16;
      part(() => {
        oval(cx, 125, 8, 8, orb(cx, 125, 8, 8, 0.25, 0.9));
        oval(cx - 1, 124, 5.5, 5.5, W);
      });
      arc(cx - 1, 124, 3, 3, 0, 6.3, K);
      px(cx - 1, 124, K);
    }
    line(18, 119, 140, 119, K);
    OY = 0;
    // 水面
    part(() => {
      const p = [];
      for (let x = 10; x <= 146; x += 4) p.push([x, 131 + bob * 0.4 + Math.sin(x * 0.17 + t / 48 * Math.PI * 4) * 2]);
      p.push([138, 140], [120, 145], [40, 145], [18, 140]);
      poly(p, (x, y) => {
        const s = Math.sin((x + t * 2) * Math.PI / 12 + (y > 139 ? 2 : 0));
        return (y === 136 || y === 141) && s > 0.2 ? W : y < 133 ? W : dit(x, y, 0.7);
      });
    });
    // 立ちのぼる白煙
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const x = 98 + p * 26 + Math.sin(p * 7) * 4, y = 25 + bob - p * 10, r = 3 + p * 6 - Math.max(0, p - 0.8) * 22;
      if (r < 1.5) continue;
      part(() => {
        oval(x, y, r, r * 0.85, orb(x, y, r, r, 0, 0.45));
        oval(x - r * 0.7, y + r * 0.2, r * 0.6, r * 0.55, W);
      }, 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return floating_sauna_raft_mono;
},
function(){
const medical_vial_crimper_mono = (() => {
  // 薬瓶の銀蓋を締める医療クリンパ　12fps・36コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function art(t) {
    const q = ease(pulse(t, 6, 14, 22, 32));
    // 薬瓶
    part(() => {
      rect(42, 66, 24, 14, roll(42, 66, 0, 0.6));
      poly([[42, 76], [66, 76], [78, 88], [78, 136], [72, 143], [36, 143], [30, 136], [30, 88]], (x, y) => {
        if (y > 100) return dit(x, y, (x < 36 || x > 71) ? 0.75 : x < 41 ? 0.05 : 0.4);
        return dit(x, y, x > 71 ? 0.45 : x < 34 ? 0.3 : 0);
      });
    }, 3);
    line(33, 99, 75, 99, K); line(36, 89, 36, 130, W, 3);
    part(() => rect(32, 104, 44, 27, (x, y) => dit(x, y, x > 68 ? 0.25 : 0)), 1);
    rect(50, 108, 8, 19, K); rect(45, 113, 18, 9, K);
    line(36, 110, 36, 124, K, 2); line(71, 110, 71, 124, K);
    // 銀蓋
    part(() => rect(38, 56, 32, 14, roll(38, 70, 0, 0.75)), 2);
    for (let x = 40; x <= 68; x += 4) line(x, 66 - q * 2, x, 69, K);
    line(38, 62, 70, 62, K);
    // 柄
    const handle = (dir) => {
      const ey = 54 + dir * (38 - q * 15);
      part(() => cap(84, 52 - dir * 2, 100, 52 + dir * (14 - q * 5), 5, 4.5, (x, y) => dit(x, y, 0.2)));
      part(() => cap(100, 52 + dir * (14 - q * 5), 138, ey, 6.5, 7, (x, y) => dit(x, y, 0.82)));
      line(105, 52 + dir * (17 - q * 6) - 3, 134, ey - 3, W, 2);
      part(() => cap(101, 52 + dir * (14 - q * 5), 104, 52 + dir * (16 - q * 6), 7, 7, W), 1);
    };
    handle(-1); handle(1);
    // 圧着ヘッド
    part(() => {
      poly([[32, 38], [76, 38], [92, 46], [92, 59], [78, 62], [74, 54], [34, 54], [32, 62 + q], [27, 60 + q], [28, 44]], (x, y) => (y < 42 ? W : dit(x, y, y > 49 ? 0.5 : 0.18)));
      poly([[72, 52], [80, 52], [78, 66 - q], [70 + (1 - q) * 3, 66 - q]], tone(0.3));
      poly([[34, 52], [28, 52], [30, 66 - q], [38 - (1 - q) * 3, 66 - q]], tone(0.3));
    }, 3);
    part(() => rect(44, 29, 20, 10, roll(44, 64, 0, 0.7)), 2);
    part(() => oval(88, 52, 7, 7, orb(88, 52, 7, 7, 0, 0.7)));
    line(85, 55, 91, 49, K, 2);
    if (q > 0.85) {
      for (const [a, b, c, d] of [[22, 68, 14, 70], [24, 76, 18, 82], [84, 68, 92, 72], [80, 76, 86, 83]]) {
        part(() => line(a, b, c, d, W, 2), 1);
      }
    }
    star(46, 60, 10 * pulse(t, 14, 18, 20, 27));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 36) + 36) % 36);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_vial_crimper_mono;
},
function(){
const baseball_bat_weight_ring_mono = (() => {
  // 素振り用にバットへ通す重りリング　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function art(t) {
    const swing = wave(t, 48) * 0.13;
    const a = -Math.PI / 4 + swing, ux = Math.cos(a), uy = Math.sin(a);
    const gx = 30, gy = 128;
    const L = 134;
    const P = (u, v) => [gx + ux * u - uy * v, gy + uy * u + ux * v];
    const local = (x, y) => [(x - gx) * ux + (y - gy) * uy, -(x - gx) * uy + (y - gy) * ux];
    const rad = u => u < 34 ? 4.5 : u < 92 ? 4.5 + ease((u - 34) / 58) * 9.5 : 14;
    // 風切り線
    const v = Math.cos(t / 48 * Math.PI * 2);
    if (Math.abs(v) > 0.45) {
      const s = v > 0 ? 1 : -1;
      for (const [u0, off, len] of [[112, 24, 0.22], [86, 30, 0.16], [130, 20, 0.14]]) {
        const r = Math.hypot(u0, off), b = a + Math.atan2(off * s, u0);
        part(() => arc(gx, gy, r, r, b, b + s * len * Math.abs(v), W, 2), 1);
      }
    }
    part(() => {
      for (let y = 3; y < 153; y++) for (let x = 3; x < 153; x++) {
        const [u, w] = local(x, y);
        if (u < 2 || u > L + 4) continue;
        let r = rad(u);
        if (u > L - 8) r = 14 * Math.sqrt(Math.max(0, 1 - ((u - L + 8) / 12) ** 2));
        if (Math.abs(w) > r) continue;
        const s = w / r;
        let c;
        if (u < 36) c = ((u + w * 1.6 + 400) % 6 < 2) ? W : dit(x, y, 0.9);
        else {
          const wood = Math.abs(w - 3 - Math.sin(u * 0.07) * 3) < 0.6 || Math.abs(w + 5 - Math.sin(u * 0.05 + 2) * 2) < 0.6;
          c = s > 0.15 ? dit(x, y, (s - 0.15) * 0.95) : W;
          if (wood && u > 56) c = K;
          if (s < -0.5 && s > -0.72) c = W;
        }
        px(x, y, c);
      }
    }, 3);
    part(() => cap(...P(1, -5), ...P(1, 5), 4, 4, tone(0.3)), 2);
    // 重りリング
    part(() => {
      for (let y = 3; y < 153; y++) for (let x = 3; x < 153; x++) {
        const [u, w] = local(x, y);
        const m = u - 84, e = Math.max(0, 1 - (w / 23) ** 2);
        if (Math.abs(w) > 23 || Math.abs(m) > 8 + Math.sqrt(e) * 4) continue;
        const s = w / 23;
        let c = dit(x, y, s < -0.45 ? 0.45 : s > 0.4 ? 0.95 : 0.72);
        if (s > -0.78 && s < -0.55) c = W;
        if (Math.abs(m - 7 - Math.sqrt(e) * 2) < 0.8) c = W;
        if (Math.abs(m + 7 - Math.sqrt(e) * 2) < 0.7) c = K;
        px(x, y, c);
      }
    }, 3);
    const g = P(84, -14);
    star(g[0], g[1], 12 * pulse((t + 4) % 24, 0, 4, 6, 12));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return baseball_bat_weight_ring_mono;
},
function(){
const victorian_spats_gaiters_mono = (() => {
  // ボタンが並ぶクラシックな足首カバー　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function art(t) {
    const sway = wave(t, 48) * 3.5;
    const S = p => p.map(([x, y]) => [x + sway * Math.max(0, (112 - y) / 96), y]);
    const felt = (x, y) => (grain(x - Math.round(sway * Math.max(0, (112 - y) / 96)), y) < 0.045 ? K : W);
    // 靴
    part(() => poly([[46, 108], [104, 104], [132, 118], [144, 126], [143, 135], [128, 138], [98, 138], [92, 132], [70, 132], [68, 140], [46, 140], [42, 124]], (x, y) => (y > 133 ? dit(x, y, 0.8) : dit(x, y, 0.95))), 3);
    arc(126, 130, 12, 8, 3.6, 4.9, W, 2);
    line(45, 134, 66, 134, W); line(99, 133, 140, 132, W);
    // 布地
    part(() => poly(S([[40, 16], [62, 20], [90, 15], [88, 40], [84, 68], [90, 88], [108, 104], [128, 116], [130, 124], [112, 125], [96, 120], [70, 118], [44, 120], [42, 100], [48, 78], [44, 48]]), (x, y) => {
      const s = x - sway * Math.max(0, (112 - y) / 96);
      const edge = s < 50 + Math.max(0, 30 - Math.abs(y - 78)) * 0.1 ? 0.34 : s > 100 ? 0.18 : 0;
      return edge > 0 ? dit(x, y, edge) : felt(x, y);
    }), 3);
    const stitch = p => { const q = S(p); for (let i = 1; i < q.length; i++) {
      const [a, b] = [q[i - 1], q[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
      for (let k = 0; k <= n; k++) if (k % 5 < 3) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, K);
    } };
    path(S([[40, 24], [62, 28], [89, 22]]), K, 2);
    stitch([[42, 28], [62, 32], [87, 26]]);
    path(S([[77, 24], [73, 46], [71, 68], [77, 90], [94, 110], [96, 120]]), K, 2);
    stitch([[81, 25], [78, 46], [76, 68], [82, 88], [99, 108], [112, 118]]);
    stitch([[45, 115], [70, 112], [96, 114], [126, 120]]);
    path(S([[52, 36], [56, 62], [52, 90]]), tone(0.5));
    path(S([[62, 96], [78, 102], [88, 112]]), tone(0.45));
    // 黒ボタン四つ
    const btn = S([[67, 37], [64, 55], [63, 73], [70, 90]]);
    btn.forEach(([x, y], i) => {
      part(() => oval(x, y, 6, 6, K), 1);
      arc(x, y, 3.5, 3.5, 3.4, 4.6, W, 2);
      path(S([[68 + (i === 3 ? 4 : 0), y], [76 + (i === 3 ? 8 : 0), y - 1]]), K);
    });
    btn.forEach(([x, y], i) => star(x - 2, y - 2, 9 * pulse((t - i * 8 + 48) % 48, 0, 3, 4, 9)));
    // 靴底を通る紐と尾錠
    const dip = wave(t, 48, 1) * 1.5;
    part(() => path([[72, 119], [74, 134], [80, 144 + dip], [90, 143], [95, 119]], W, 5), 2);
    path([[75, 130], [80, 141 + dip], [89, 140], [92, 130]], K);
    part(() => rect(85, 126, 14, 11, (x, y) => (x < 88 || x > 95 || y < 129 || y > 133 ? dit(x, y, 0.15) : K)), 2);
    line(88, 131, 97, 131, W, 2);
    star(130, 40, 7 * pulse(t, 30, 35, 37, 44));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return victorian_spats_gaiters_mono;
},
function(){
const nordic_glogg_mug_mono = (() => {
  // 干し葡萄とアーモンドが沈む北欧温酒　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function flake(x, y, r) {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + Math.PI / 2, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
      line(x, y, ex, ey, K, r > 7 ? 2 : 1);
      for (const s of [-0.8, 0.8]) line(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, x + Math.cos(a) * r * 0.55 + Math.cos(a + s) * r * 0.38, y + Math.sin(a) * r * 0.55 + Math.sin(a + s) * r * 0.38, K);
    }
  }
  const mug = bake(() => {
    part(() => {
      arc(110, 96, 25, 21, -1.6, 1.6, (x, y) => dit(x, y, y > 100 ? 0.45 : 0.08), 11);
    }, 3);
    part(() => {
      rect(30, 68, 82, 58, roll(30, 112, 0, 0.62));
      oval(71, 126, 41, 16, roll(30, 112, 0, 0.62));
    }, 3);
    flake(62, 107, 14);
    flake(35, 93, 6); flake(94, 94, 7); flake(91, 122, 5); flake(37, 119, 5);
    for (let x = 35; x <= 108; x += 7) { const u = (x - 71) / 41; rect(x, 78 + Math.round(Math.sqrt(1 - u * u) * 8), 3, 3, K); }
    arc(71, 126, 37, 13, 0.25, 2.9, K, 2);
    part(() => oval(71, 68, 41, 15, (x, y) => dit(x, y, y < 64 ? 0.25 : 0)), 2);
  });
  function art(t) {
    main.set(mug);
    part(() => oval(71, 70, 35, 11, (x, y) => dit(x, y, y < 65 ? 0.97 : 0.82)), 1);
    arc(71, 70, 28, 8, 0.4, 1.7, W);
    // シナモン棒
    part(() => cap(84, 68, 116, 30, 4.5, 4.5, (x, y) => ((x * 5 + y * 4) % 19 < 4 ? K : dit(x, y, 0.4))), 2);
    part(() => oval(116, 30, 4.5, 4.5, W), 1);
    arc(116, 30, 2, 2, 0, 5, K);
    // 干し葡萄とアーモンド
    for (const [x, y, ph] of [[46, 70, 0], [72, 77, 2], [92, 71, 4]]) {
      const by = y + wave(t, 24, ph) * 1.2;
      part(() => oval(x, by, 4, 3, K), 1, W);
    }
    for (const [x, y, a, ph] of [[57, 67, 0.4, 1], [76, 66, -0.5, 3], [59, 76, -0.2, 5]]) {
      const ax = x + wave(t, 48, ph) * 2.5, ay = y + wave(t, 24, ph) * 1.2;
      part(() => oval(ax, ay, 6.5, 3.2, (i, j) => (j > ay + 1 ? dit(i, j, 0.35) : W), a + wave(t, 48, ph) * 0.2), 2);
      line(ax - 3, ay - a * 3, ax + 2, ay + a * 2, K);
    }
    // 湯気
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48, bx = [44, 66, 86][i];
      const y1 = 53 - p * 18, len = 8 + Math.sin(p * Math.PI) * 17, w = 1 + Math.sin(p * Math.PI) * 3.5;
      const q = [];
      for (let k = 0; k <= 8; k++) q.push([bx + Math.sin(k * 0.8 - t / 48 * Math.PI * 4 + i) * 4, y1 - k / 8 * len]);
      part(() => path(q, W, w), 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nordic_glogg_mug_mono;
},
function(){
const wooden_marble_xylophone_mono = (() => {
  // 玉が音板を転がり落ちる木琴坂玩具　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const BX = i => 15 + i * 18, BY = i => 54 + i * 11;
  const stand = bake(() => {
    part(() => poly([[18, 62], [138, 134], [138, 142], [18, 142]], (x, y) => {
      if ((y + Math.round(Math.sin(x * 0.08) * 2)) % 9 === 0) return K;
      return dit(x, y, 0.22);
    }), 3);
    for (const [x, y, r] of [[34, 112, 11], [68, 126, 9], [98, 133, 5]]) {
      part(() => oval(x, y, r, r, tone(0.85)), 2);
      arc(x, y, r - 3, r - 3, 0.2, 2.4, W);
    }
  });
  const skins = [
    (x, y) => dit(x, y, 0.85), (x, y) => ((x + y) % 5 < 2 ? K : W), (x, y) => W,
    (x, y) => dit(x, y, 0.5), (x, y) => ((x % 4 < 2 && y % 4 < 2) ? K : W),
    (x, y) => ((x - y + 300) % 4 < 2 ? K : dit(x, y, 0.3)), (x, y) => dit(x, y, 0.7)
  ];
  function note(x, y) {
    part(() => { oval(x, y, 3.5, 2.8, W, -0.4); line(x + 3, y, x + 3, y - 12, W, 2); line(x + 3, y - 12, x + 8, y - 8, W, 2); }, 2);
  }
  function art(t) {
    main.set(stand);
    const seg = Math.floor(t / 6), f = (t % 6) / 6;
    for (let i = 0; i < 7; i++) {
      const since = (t - i * 6 + 48) % 48;
      const d = since < 4 ? [3, 2, 1, 1][since] : 0;
      const x = BX(i), y = BY(i) + d;
      part(() => rect(x, y + 7, 17, 6, (a, b) => dit(a, b, 0.9)), 2);
      part(() => rect(x, y, 17, 8, (a, b) => (b < y + 2 ? W : skins[i](a, b))), 2);
      oval(x + 3, y + 4, 1.6, 1.6, W); oval(x + 13, y + 4, 1.6, 1.6, W);
      px(x + 3, y + 4, K); px(x + 13, y + 4, K);
      if (since < 10) note(x + 12, y - 20 - since * 1.5);
    }
    let mx, my;
    const at = i => [BX(i) + 8, BY(i) - 9];
    if (seg < 6) {
      const a = at(seg), b = at(seg + 1);
      mx = a[0] + (b[0] - a[0]) * f; my = a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * 17;
    } else if (seg === 6) {
      const a = at(6);
      mx = a[0] + f * 8; my = a[1] - Math.sin(f * Math.PI) * 14 + f * 6;
    } else {
      const a = at(0);
      mx = a[0]; my = 22 + (a[1] - 22) * f * f;
    }
    if (!(seg === 6 && t % 6 > 3)) {
      part(() => oval(mx, my, 9, 9, orb(mx, my, 9, 9, 0.45, 1)), 2);
      oval(mx - 3, my - 3, 2.5, 2, W);
      arc(mx, my, 6, 6, 0.3, 1.3, W);
    } else {
      star(mx + 4, my, 9);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_marble_xylophone_mono;
},
function(){
const kimekomi_brocade_ball_mono = (() => {
  // 金襴布を嵌めた雅な木目込み鞠飾り　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const CX = 78, CY = 67, R = 47, TAU = Math.PI * 2;
  function art(t) {
    const spin = t / 48 * (TAU / 2);
    // 吊り紐
    part(() => arc(CX, 17, 5, 6, 0, TAU, (x, y) => ((x + y) % 3 ? W : K), 3), 2);
    part(() => {
      for (let y = CY - R; y <= CY + R; y++) for (let x = CX - R; x <= CX + R; x++) {
        const u = (x - CX) / R, v = (y - CY) / R, rr = u * u + v * v;
        if (rr > 1.005) continue;
        const z = Math.sqrt(Math.max(0, 1 - rr));
        const lat = Math.asin(Math.max(-1, Math.min(1, v)));
        const lon = Math.atan2(u, z) + spin;
        const g = ((lon / (TAU / 6)) % 6 + 6) % 6, gi = Math.floor(g), gf = g - gi;
        const kind = gi % 3;
        const s = gf * 34, h = lat * 30 + 100;
        const belt = Math.abs(lat + Math.sin(g * Math.PI) * 0.34);
        let c;
        if (kind === 0) {
          const dx = ((s + 1) % 12) - 6, dy = ((h + (Math.floor((s + 1) / 12) % 2) * 6) % 12) - 6;
          const petal = Math.abs(dx) + Math.abs(dy);
          c = petal < 4 && petal > 1 ? W : K;
          if (c === K && bayer(x, y) < 0.14) c = W;
        } else if (kind === 1) {
          const row = Math.floor(h / 7), dx = ((s + (row % 2) * 6) % 12) - 6, dy = h - row * 7 - 7;
          const d = Math.hypot(dx, dy);
          c = (d % 3 < 1.1) ? K : W;
        } else {
          const d = Math.abs((s % 10) - 5) + Math.abs((h % 10) - 5);
          c = d < 2 ? W : d < 3.2 ? K : dit(x, y, 0.5);
        }
        const groove = Math.min(gf, 1 - gf) * z * (TAU / 6) * R * Math.max(0.25, Math.cos(lat));
        if (groove < 2.6) c = groove < 0.9 ? W : K;
        if (belt < 0.075) c = belt < 0.035 ? W : K;
        const light = -0.5 * u - 0.6 * v + 0.62 * z;
        if (light < 0.22 && bayer(x, y) < (0.22 - light) * 1.8) c = K;
        if (light > 0.94 && bayer(x, y) < 0.6) c = W;
        px(x, y, c);
      }
    }, 3);
    arc(CX, CY, R - 8, R - 8, 3.6, 4.35, W, 3);
    // 金の飾り座
    part(() => { oval(CX, CY - R + 1, 12, 5, (x, y) => dit(x, y, x > CX + 4 ? 0.5 : 0.05)); oval(CX, CY - R - 3, 5, 3, W); }, 2);
    part(() => oval(CX, CY + R, 11, 4, tone(0.15)), 2);
    // 房
    const s = wave(t, 48) * 5;
    part(() => poly([[CX - 5, 121], [CX + 5, 121], [CX + 14 + s, 142], [CX - 14 + s, 142]], (x, y) => {
      const k = (x - CX - s * (y - 121) / 23) / (0.4 + (y - 121) / 40);
      return ((k + 100) % 4 < 1.2) ? K : x > CX + 5 + s ? dit(x, y, 0.3) : W;
    }), 2);
    part(() => oval(CX, 119, 6, 5, orb(CX, 119, 6, 5, 0.1, 0.8)), 2);
    line(CX - 7, 124, CX + 7, 124, K, 3);
    twinkle(t, 48, [[52, 44, 0, 9], [103, 56, 16, 7], [70, 96, 32, 7], [128, 26, 24, 6], [24, 108, 40, 5]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kimekomi_brocade_ball_mono;
},
function(){
const raw_opalized_wood_slice_mono = (() => {
  // 虹色に輝くオパール化した珪化木輪切り　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const CX = 77, CY = 68;
  const edge = a => 1 + Math.sin(a * 5 + 1) * 0.035 + Math.sin(a * 11) * 0.022 + Math.sin(a * 2 + 2) * 0.03;
  const opal = new Uint8Array(N * N);
  const slab = bake(() => {
    // 樹皮の側面
    part(() => {
      for (let d = 18; d >= 1; d--) {
        for (let k = 0; k < 360; k++) {
          const a = k / 360 * Math.PI * 2, e = edge(a);
          const x = CX + Math.cos(a) * 61 * e, y = CY + Math.sin(a) * 48 * e + d;
          const g = (Math.sin(a * 37) + Math.sin(a * 61 + 2)) * 0.5;
          rect(x - 1, y - 1, 3, 2, (i, j) => (g > 0.45 ? W : g < -0.3 ? K : dit(i, j, 0.75)));
        }
      }
    }, 3);
    part(() => {
      for (let y = 8; y < 130; y++) for (let x = 5; x < 150; x++) {
        const u = (x - CX) / 61, v = (y - CY) / 48, a = Math.atan2(v, u), r = Math.hypot(u, v) / edge(a);
        if (r > 1) continue;
        let c;
        if (r > 0.86) c = dit(x, y, r > 0.93 ? 0.9 : 0.55);
        else {
          const rr = Math.hypot(u + 0.07, v + 0.05) + Math.sin(a * 3) * 0.022 + Math.sin(a * 7 + r * 9) * 0.012;
          const ring = (rr * 9.2) % 1, band = Math.floor(rr * 9.2);
          const patch = Math.sin(u * 7 + Math.sin(v * 5) * 2) + Math.sin(v * 8 - u * 3);
          if (ring < 0.2) c = K;
          else if (patch > 0.55) { c = dit(x, y, band % 2 ? 0.5 : 0.28); opal[y * N + x] = 1; }
          else if (patch < -0.9) c = dit(x, y, 0.75);
          else c = ring > 0.82 ? dit(x, y, 0.35) : W;
          const crack = Math.abs(a - 0.5 - Math.sin(rr * 17) * 0.05);
          if (crack < 0.05 * (1.1 - rr) && rr > 0.2) c = K;
        }
        px(x, y, c);
      }
    }, 1);
    oval(72, 65, 4, 3, K); px(72, 64, W);
  });
  function art(t) {
    main.set(slab);
    const sweep = t / 48 * 190 - 30;
    for (let y = 16; y < 122; y++) for (let x = 12; x < 143; x++) {
      const i = y * N + x;
      if (!opal[i]) continue;
      const d = x + (y - 68) * 0.7 - sweep;
      const d2 = d + 95;
      if (Math.abs(d) < 12 || Math.abs(d2) < 12) main[i] = ((x + y * 2) % 5 === 0 || (x - y + 200) % 7 === 0) ? K : W;
      else if (grain(x >> 1, y >> 1) < 0.07 && ((t >> 2) + (grain(y, x) * 12 | 0)) % 6 === 0) main[i] = W;
    }
    twinkle(t, 48, [[46, 48, 0, 10], [106, 52, 10, 8], [96, 96, 20, 11], [52, 90, 30, 8], [80, 36, 40, 7], [122, 76, 16, 6]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_opalized_wood_slice_mono;
},
function(){
const japanese_shoko_gong_mono = (() => {
  // 火炎の装飾枠に吊るされた雅楽の鉦鼓　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const CX = 78, CY = 68;
  const flame = bake(() => {
    // 台座と支柱
    part(() => rect(72, 108, 12, 24, roll(72, 83, 0.3, 1)), 2);
    part(() => poly([[52, 130], [104, 130], [110, 137], [46, 137]], (x, y) => (y < 132 ? W : dit(x, y, 0.85))), 2);
    part(() => rect(38, 137, 80, 7, (x, y) => (y === 139 ? W : dit(x, y, 0.9))), 2);
    // 火焔の枠。下から上へ巻き上がる炎の舌を左右対称に重ねる
    const tongue = (s, pts, w, d) => {
      const at = f => {
        const u = 1 - f, [a, b, c] = pts;
        const wig = Math.sin(f * Math.PI * 2) * 4.5;
        return [CX + s * (u * u * a[0] + 2 * u * f * b[0] + f * f * c[0] + wig), u * u * a[1] + 2 * u * f * b[1] + f * f * c[1]];
      };
      part(() => {
        for (let k = 0; k < 16; k++) {
          const p = at(k / 16), q = at((k + 1) / 16);
          cap(p[0], p[1], q[0], q[1], w * (1 - k / 17), w * (1 - (k + 1) / 17), tone(d));
        }
      }, 2);
      const core = [];
      for (let k = 0; k <= 9; k++) core.push(at(k / 16));
      path(core, W, 2);
      const m = at(0.42);
      part(() => { cap(m[0], m[1], m[0] + s * 7, m[1] - 5, w * 0.45, 2, tone(d)); cap(m[0] + s * 7, m[1] - 5, m[0] + s * 6, m[1] - 14, 2, 0.5, tone(d)); }, 1);
    };
    for (const s of [-1, 1]) {
      tongue(s, [[22, 102], [56, 108], [53, 80]], 9, 0.42);
      tongue(s, [[34, 88], [62, 80], [50, 54]], 9, 0.18);
      tongue(s, [[36, 66], [58, 52], [42, 30]], 9, 0.42);
      tongue(s, [[28, 46], [46, 32], [24, 14]], 8, 0.18);
      tongue(s, [[12, 34], [24, 26], [5, 19]], 6, 0.42);
    }
    part(() => {
      for (let y = CY - 40; y <= CY + 40; y++) for (let x = CX - 40; x <= CX + 40; x++) {
        const r = Math.hypot(x - CX, y - CY);
        if (r <= 39 && r >= 33) px(x, y, r > 37.5 ? K : r < 34.3 ? K : dit(x, y, (x - CX + y - CY) > 0 ? 0.5 : 0.05));
      }
    }, 1);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + 0.26;
      oval(CX + Math.cos(a) * 36, CY + Math.sin(a) * 36, 1.2, 1.2, K);
    }
    part(() => { poly([[CX - 7, 30], [CX - 8, 22], [CX - 2, 13], [CX, 7], [CX + 6, 17], [CX + 8, 24], [CX + 6, 30]], tone(0.12)); }, 2);
    part(() => oval(CX, 24, 4, 5, orb(CX, 24, 4, 5, 0.1, 0.8)), 2);
  });
  function art(t) {
    main.set(flame);
    const q = Math.max(pulse(t, 0, 1, 6, 22), 0);
    const jx = Math.round(Math.sin(t * Math.PI / 2) * 1.6 * q);
    const x = CX + jx, y = CY + 2;
    // 赤い紐
    for (const s of [-1, 1]) {
      part(() => path([[CX + s * 20, CY - 28], [x + s * 13, y - 19]], (i, j) => ((i + j) % 4 < 2 ? K : W), 4), 1);
      part(() => oval(CX + s * 20, CY - 28, 3, 3, K), 1, W);
    }
    // 皿鐘
    part(() => oval(x, y, 24, 24, (i, j) => {
      const r = Math.hypot(i - x, j - y), lit = -(i - x) * 0.6 - (j - y) * 0.8;
      if (r > 20) return lit > 8 ? W : dit(i, j, lit < -8 ? 0.85 : 0.5);
      if (r > 18) return K;
      if (r > 11) return dit(i, j, 0.45 - lit / 45);
      if (r > 9) return lit > 0 ? W : K;
      return dit(i, j, 0.55 - lit / 14);
    }), 2);
    for (const s of [-1, 1]) oval(x + s * 13, y - 17, 2, 2, K);
    // 音の輪
    for (let i = 0; i < 3; i++) {
      const p = ((t - i * 7 + 48) % 48) / 30;
      if (p >= 1) continue;
      const r = 27 + p * 40;
      part(() => {
        for (const c of [0, Math.PI]) {
          const span = 0.75 * (1 - p * 0.5);
          arc(x, y, r, r, c - span, c + span, W, p < 0.55 ? 3 : 2);
        }
      }, 1);
    }
    twinkle(t, 48, [[68, 60, 2, 9], [126, 24, 24, 7], [28, 116, 34, 6]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_shoko_gong_mono;
},
function(){
const tatami_curved_needle_mono = (() => {
  // 畳縁を縫う長い曲がり針と革の押し当て　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const mat = bake(() => {
    // 畳表と縁
    part(() => poly([[24, 108], [145, 108], [136, 130], [10, 130]], (x, y) => {
      const c = ((x + (y >> 2) * 3) % 6);
      return c === 0 ? K : (y % 4 === 0) ? dit(x, y, 0.5) : dit(x, y, 0.1);
    }), 2);
    part(() => poly([[17, 119], [141, 119], [137, 129], [12, 129]], (x, y) => {
      const d = Math.abs((x % 12) - 6) + Math.abs(y - 124) * 1.4;
      return (y === 121 || y === 127) ? W : d < 4 && d > 2 ? W : d <= 2 ? dit(x, y, 0.4) : K;
    }), 1);
    part(() => poly([[10, 130], [136, 130], [136, 144], [10, 144]], (x, y) => (y % 3 === 0 ? K : (x + y) % 5 === 0 ? K : dit(x, y, 0.3))), 2);
    part(() => poly([[136, 130], [145, 108], [145, 122], [136, 144]], tone(0.8)), 2);
    for (let x = 18; x < 132; x += 11) line(x, 132, x + 3, 132, W, 2);
    // 手のひら当て
    part(() => path([[72, 66], [62, 80], [66, 100], [84, 108]], (x, y) => dit(x, y, 0.55), 9), 2);
    part(() => path([[112, 70], [124, 84], [120, 100], [102, 108]], (x, y) => dit(x, y, 0.75), 9), 2);
    part(() => oval(92, 86, 27, 25, orb(92, 86, 27, 25, 0.35, 0.95)), 3);
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2;
      line(92 + Math.cos(a) * 21, 86 + Math.sin(a) * 19.5, 92 + Math.cos(a + 0.11) * 21, 86 + Math.sin(a + 0.11) * 19.5, W, 1);
    }
    part(() => oval(92, 85, 12, 11, orb(92, 85, 12, 11, 0, 0.65)), 2);
    for (const [x, y] of [[89, 81], [95, 81], [86, 86], [92, 86], [98, 86], [89, 91], [95, 91]]) { oval(x, y, 1.3, 1.3, K); px(x + 1, y + 1, W); }
  });
  function art(t) {
    main.set(mat);
    const sh = wave(t, 48) * 0.17;
    const cx = 84, cy = 92, R = 66;
    const a0 = Math.PI * 1.04 + sh, a1 = Math.PI * 1.69 + sh;
    const at = (f, o = 0) => [cx + Math.cos(a0 + (a1 - a0) * f) * (R + o), cy + Math.sin(a0 + (a1 - a0) * f) * (R + o)];
    const wd = f => Math.min(5.8, 0.4 + f * 14);
    // 糸
    const eye = at(0.94);
    const q = [eye];
    for (let i = 1; i <= 16; i++) {
      const f = i / 16;
      q.push([eye[0] + f * 18 + Math.sin(f * 7 - t / 48 * Math.PI * 4) * 4 * f, eye[1] + f * 52]);
    }
    part(() => path(q, W, 3), 1);
    // 針
    part(() => {
      for (let i = 0; i < 40; i++) {
        const f = i / 40, g = (i + 1) / 40;
        const p = at(f), s = at(g);
        cap(p[0], p[1], s[0], s[1], wd(f), wd(g), W);
      }
      const end = at(1);
      oval(end[0], end[1], 6, 6, W);
    }, 3);
    for (let i = 4; i < 88; i++) {
      const p = at(i / 100, -wd(i / 100) * 0.45);
      rect(p[0], p[1], 2, 2, tone(0.55));
    }
    path([at(0.9), at(0.98)], K, 4);
    const g = at(((t % 24) / 24) * 0.9 + 0.05, 2);
    star(g[0], g[1], 9 * Math.sin((t % 24) / 24 * Math.PI));
    star(at(0)[0], at(0)[1], 8 * pulse(t, 30, 34, 36, 42));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tatami_curved_needle_mono;
}
]);
