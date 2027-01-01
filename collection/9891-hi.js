window.pixelBatch("9891-hi",[
function(){
const daily_toothpaste_brush_hi = (() => {
  // 歯磨きセット　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  // 形は「外側で正になる距離」と外接範囲で表す
  function box(x, y, w, h, r = 0) {
    const cx = x + w / 2, cy = y + h / 2, hx = w / 2 - r, hy = h / 2 - r;
    return { b: [x, y, x + w, y + h], d: (px, py) => {
      const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function tube(pts, r0, r1 = r0) {
    const m = Math.max(r0, r1), n = pts.length - 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return { b: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (px, py) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay;
        let k = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const d = Math.hypot(px - ax - dx * k, py - ay - dy * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (d < best) best = d;
      }
      return best;
    } };
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (px, py) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        let k = ((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        best = Math.min(best, Math.hypot(px - xi - dx * k, py - yi - dy * k));
        if ((yi > py) !== (p[j][1] > py) && px < dx * (py - yi) / dy + xi) inside = !inside;
      }
      return inside ? -best : best;
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  // 立体塗り：縁から bevel 画素は左上を明るく、右下を暗くする
  function paint(s, r, o = {}) {
    const base = o.base === undefined ? 0.58 : o.base;
    const bv = o.bevel === undefined ? 7 : o.bevel, amp = o.amp === undefined ? 0.34 : o.amp;
    scan(s, (x, y, v) => {
      let t = typeof base === "function" ? base(x, y) : base;
      if (bv && v > -bv) {
        const px = x + 0.5, py = y + 0.5;
        const nx = s.d(px + 0.7, py) - s.d(px - 0.7, py), ny = s.d(px, py + 0.7) - s.d(px, py - 0.7);
        t += (-0.55 * nx - 0.83 * ny) / (Math.hypot(nx, ny) || 1) * (1 + v / bv) * amp;
      }
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  // 球の陰影
  function ball(cx, cy, rx, ry, r, o = {}) {
    scan(oval(cx, cy, rx, ry), (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      let t = 0.16 + 0.72 * Math.max(0, l) + (l > 0.93 ? (l - 0.93) * 5 : 0) + (v > 0.6 && z < 0.55 ? 0.08 : 0);
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function spline(p, steps = 6) {
    const res = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const MINT = ramp("#0c4c50 #147c74 #24ac94 #4cd4b0 #8cf0cc #c8fce4 #f2fff8");
  const WH = ramp("#6d709a #969cbe #bcc3dc #d9deef #eef1fa #fbfcff #ffffff");
  const BLUE = ramp("#0c286c #1448a4 #1c74d4 #38a4f0 #74d0ff #c4f0ff");
  const FOAM = ramp("#8cb4dc #bcdcf4 #e4f6ff #ffffff");

  const tubeShape = poly([[29, 27], [79, 27], [78, 52], [74, 88], [70, 116], [64, 124], [44, 124], [38, 116], [34, 88], [30, 52]]);
  const paste = still(() => {
    part(() => {
      paint(tubeShape, MINT, { base: (x, y) => {
        const half = y < 52 ? 25 : 25 - (y - 52) * 0.13, u = (x - 54) / Math.max(12, half);
        const swoosh = y - 96 - Math.sin((x - 30) / 16) * 7;
        let l = 0.62 - 0.3 * u - 0.2 * u * u * u * u + (Math.abs(u + 0.5) < 0.12 ? 0.22 : 0);
        if (swoosh > 0 && swoosh < 8) l += 0.28;
        if (swoosh > 11 && swoosh < 14) l += 0.2;
        if (y < 40) l -= (y % 5 < 2 ? 0.07 : 0);
        return l;
      }, bevel: 3, amp: 0.2 });
    }, "#08343c");
    part(() => paint(box(28, 17, 52, 11, 2), MINT, {
      base: (x, y) => 0.6 - (x - 54) * 0.005 + (x % 4 < 2 ? 0.17 : -0.1), bevel: 2
    }), "#08343c", true);
    part(() => paint(box(44, 123, 20, 7, 2), WH, { base: 0.5, bevel: 2 }), "#3c3c68", true);
    part(() => paint(box(38, 128, 32, 23, 5), WH, {
      base: (x, y) => 0.76 - (x - 38) * 0.008 + (x % 5 < 2 && y > 132 && y < 148 ? -0.16 : 0), bevel: 4
    }), "#3c3c68", true);
    // 歯の印
    part(() => {
      paint(oval(54, 68, 18, 19), WH, { base: 0.88, bevel: 5, amp: 0.2 });
    }, "#0c5c5c", true);
    part(() => {
      for (const s of [oval(49.5, 63, 7, 7), oval(58.5, 63, 7, 7), poly([[43, 64], [65, 64], [62, 74], [61, 80], [57, 81], [54, 73], [51, 81], [47, 80], [46, 74]])]) {
        scan(s, (x, y) => dot(x, y, tone(MINT, 0.94 - (x - 43) * 0.008 - (y - 56) * 0.004, x, y)));
      }
      line(47, 61, 49, 59, WHITE, 2);
    }, "#14706c");
  });

  const handle = still(() => {
    const S2 = s => s;
    // 柄
    part(() => paint(S2(tube(spline([[118, 146], [121, 122], [117, 98], [115, 82], [119, 64], [120, 48]], 4), 7.4, 4.6)), BLUE, {
      base: x => 0.6 - (x - 118) * 0.028, bevel: 4, amp: 0.4
    }), "#0a1c48", true);
    part(() => paint(S2(tube(spline([[119, 138], [120, 124], [118, 110]], 5), 3)), WH, {
      base: (x, y) => (y % 5 < 2 ? 0.5 : 0.86), bevel: 2
    }), "#1c3c84");
    part(() => paint(S2(box(112, 22, 14, 44, 6)), BLUE, { base: x => 0.68 - (x - 112) * 0.028, bevel: 4 }), "#0a1c48", true);
    // 毛束
    part(() => {
      for (let i = 0; i < 6; i++) {
        const y0 = 26 + i * 6;
        scan(S2(box(94, y0, 19, 5, 2)), (x, y) => {
          const r = i % 2 ? BLUE : WH;
          let l = 0.86 - (y - y0) * 0.08 - (x > 108 ? 0.18 : 0);
          if (i % 2) l = 0.92 - (y - y0) * 0.07;
          dot(x, y, tone(r, l, x, y));
        });
        line(96, y0 + 2, 109, y0 + 2, i % 2 ? BLUE[15] : WH[18]);
      }
    }, "#28407c", true);
  });
  function brush(t) {
    const sway = Math.sin(t / 48 * TAU) * 3.2;
    const lean = y => sway * Math.max(0, (148 - y) / 128);
    for (let y = 14; y < 158; y++) {
      const e = Math.round(lean(y));
      for (let x = 84; x < 134; x++) if (handle[y * S + x]) fb[y * S + x + e] = handle[y * S + x];
    }
    // 泡
    const wob = Math.sin(t / 24 * TAU);
    const blobs = [[98, 28, 8], [92, 37, 6.5], [99, 43, 5.5], [103, 22, 5.5], [92, 27, 4.5], [106, 31, 4]];
    part(() => {
      blobs.forEach(([x, y, r], i) => {
        ball(x + lean(y), y, r + wob * (i % 2 ? 0.6 : -0.6), r + wob * (i % 2 ? 0.4 : -0.4), FOAM);
      });
      for (const [x, y] of [[95, 25], [90, 36], [101, 20]]) { dot(x + lean(y), y, WHITE); dot(x + lean(y) + 1, y, WHITE); }
    }, "#3c74b8", true);
  }
  function scene(t) {
    fb.set(paste);
    brush(t);
  }
  function bubble(t, off, x, y) {
    const p = (t + off) % 48;
    if (p > 36) return;
    const r = Math.min(4.2, 1.5 + p * 0.14), by = y - p * 0.35;
    part(() => {
      scan(oval(x, by, r, r), (i, j, d) => {
        if (d > -1.5) dot(i, j, FOAM[2]);
        else if ((i + j) & 1 || i + j < x + by - r) dot(i, j, FOAM[8]);
      });
      dot(x - 1, by - 1, WHITE);
    }, "#3c74b8");
  }
  function effects(t) {
    twinkle(t, 2, 91, 24, 7, "#c4ecff", "#3c74b8");
    twinkle(t, 24, 100, 45, 5, "#c4ecff", "#3c74b8");
    twinkle(t, 14, 66, 55, 5, "#c8fce4", "#14706c");
    twinkle(t, 36, 37, 106, 4, "#c8fce4", "#14706c");
    bubble(t, 0, 87, 52);
    bubble(t, 24, 135, 34);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_toothpaste_brush_hi;
},
function(){
const daily_shampoo_pump_hi = (() => {
  // 青いシャンプー瓶　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  // 形は「外側で正になる距離」と外接範囲で表す
  function box(x, y, w, h, r = 0) {
    const cx = x + w / 2, cy = y + h / 2, hx = w / 2 - r, hy = h / 2 - r;
    return { b: [x, y, x + w, y + h], d: (px, py) => {
      const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (px, py) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        let k = ((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        best = Math.min(best, Math.hypot(px - xi - dx * k, py - yi - dy * k));
        if ((yi > py) !== (p[j][1] > py) && px < dx * (py - yi) / dy + xi) inside = !inside;
      }
      return inside ? -best : best;
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  // 立体塗り：縁から bevel 画素は左上を明るく、右下を暗くする
  function paint(s, r, o = {}) {
    const base = o.base === undefined ? 0.58 : o.base;
    const bv = o.bevel === undefined ? 7 : o.bevel, amp = o.amp === undefined ? 0.34 : o.amp;
    scan(s, (x, y, v) => {
      let t = typeof base === "function" ? base(x, y) : base;
      if (bv && v > -bv) {
        const px = x + 0.5, py = y + 0.5;
        const nx = s.d(px + 0.7, py) - s.d(px - 0.7, py), ny = s.d(px, py + 0.7) - s.d(px, py - 0.7);
        t += (-0.55 * nx - 0.83 * ny) / (Math.hypot(nx, ny) || 1) * (1 + v / bv) * amp;
      }
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  // 球の陰影
  function ball(cx, cy, rx, ry, r, o = {}) {
    scan(oval(cx, cy, rx, ry), (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      let t = 0.16 + 0.72 * Math.max(0, l) + (l > 0.93 ? (l - 0.93) * 5 : 0) + (v > 0.6 && z < 0.55 ? 0.08 : 0);
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps = 6) {
    const res = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const AQUA = ramp("#08386c #0c649c #1498c4 #34c4dc #74e4ec #b8f8f4 #f0ffff");
  const WH = ramp("#6d709a #969cbe #bcc3dc #d9deef #eef1fa #fbfcff #ffffff");
  const FOAM = ramp("#90b8e4 #c0def8 #e6f6ff #ffffff");

  const bottle = box(44, 66, 76, 86, 27);
  const body = still(() => {
    part(() => {
      paint(bottle, AQUA, { base: (x, y) => {
        const u = (x - 82) / 38;
        let l = 0.6 - 0.24 * u - 0.24 * u * u * u * u - (y - 66) * 0.0012;
        if (y < 84 + Math.sin(x * 0.13) * 1.5) l += 0.14;
        else if (y < 86 + Math.sin(x * 0.13) * 1.5) l += 0.3;
        if (u > 0.74 && u < 0.88) l += 0.2;
        return l;
      }, bevel: 8, amp: 0.26 });
      path(spline([[60, 76], [53, 86], [52, 106], [52, 128], [56, 141]]), AQUA[17], 4);
      path(spline([[52, 98], [52, 124]]), WHITE, 2);
      line(59, 145, 61, 146, AQUA[15], 2);
    }, "#062448");
    part(() => paint(box(68, 58, 28, 12, 4), AQUA, { base: x => 0.54 - (x - 82) * 0.012, bevel: 4 }), "#062448", true);
    part(() => paint(box(64, 48, 36, 13, 4), WH, {
      base: x => 0.72 - (x - 82) * 0.012 + (x % 5 < 2 ? -0.18 : 0.04), bevel: 3
    }), "#34345a", true);
    // ラベル
    part(() => paint(oval(83, 114, 27, 28), WH, { base: (x, y) => 0.86 - (x - 56) * 0.0036 - (y - 86) * 0.0016, bevel: 6, amp: 0.2 }), "#0c649c", true);
    part(() => {
      const drop = [oval(83, 114, 11, 11), poly([[83, 93], [92.6, 108.5], [73.4, 108.5]])];
      for (const s of drop) scan(s, (x, y) => dot(x, y, tone(AQUA, 0.66 - (x - 83) * 0.02 - (y - 108) * 0.014, x, y)));
      path(spline([[77, 113], [78, 118], [83, 121]]), WHITE, 2);
      dot(81, 103, WHITE); dot(81, 104, WHITE);
    }, "#08386c");
    part(() => {
      path(spline([[65, 131], [71, 128], [77, 131], [83, 134], [89, 131], [95, 128], [101, 131]]), AQUA[9], 2);
      path(spline([[71, 137], [77, 136], [83, 139], [89, 136], [95, 137]]), AQUA[13], 2);
    });
  });

  function pump(t) {
    const k = t % 24;
    const press = k < 5 ? k / 5 : k < 11 ? 1 : k < 17 ? 1 - (k - 11) / 6 : 0;
    const dy = Math.round(press * 7);
    part(() => paint(box(76, 33 + dy, 13, 17 - dy, 2), WH, { base: x => 0.86 - (x - 76) * 0.04, bevel: 2 }), "#34345a", true);
    part(() => paint(box(71, 44, 23, 7, 3), WH, { base: 0.62, bevel: 3 }), "#34345a", true);
    // ノズル
    part(() => {
      paint(poly([[44, 22 + dy], [72, 20 + dy], [72, 31 + dy], [52, 31 + dy], [52, 40 + dy], [44, 40 + dy], [42, 34 + dy], [42, 26 + dy]]), WH, {
        base: (x, y) => 0.8 - (y - 22 - dy) * 0.018, bevel: 4
      });
    }, "#34345a", true);
    part(() => paint(box(68, 17 + dy, 30, 18, 7), WH, { base: (x, y) => 0.82 - (x - 68) * 0.007 - (y - 17 - dy) * 0.01, bevel: 5 }), "#34345a", true);
    // しずく
    if (k >= 5 && k < 19) {
      const fall = k - 5, y = 44 + dy + fall * fall * 0.22;
      part(() => { ball(47, y, 2.8, 3.6, FOAM); dot(46, y - 4, FOAM[6]); dot(46, y - 1, WHITE); }, "#3474bc");
    }
  }
  function scene(t) {
    fb.set(body);
    pump(t);
  }
  function bubble(t, off, x, y, size) {
    const p = (t + off) % 48, by = y - p * 0.45, wx = x + Math.sin(p / 48 * TAU * 2 + off) * 2.4;
    if (p < 42) {
      const r = Math.min(size, 2.5 + p * 0.35);
      part(() => {
        scan(oval(wx, by, r, r), (i, j, d) => {
          const lx = i + 0.5 - wx, ly = j + 0.5 - by;
          if (d > -2.2) dot(i, j, lx + ly > r * 0.4 ? FOAM[3] : FOAM[6]);
          else dot(i, j, lx + ly < -r * 0.3 ? FOAM[9] : FOAM[7]);
        });
        dot(wx - r * 0.4, by - r * 0.4, WHITE); dot(wx - r * 0.4 + 1, by - r * 0.4, WHITE); dot(wx - r * 0.4, by - r * 0.4 + 1, WHITE);
        if (r > 6) line(wx + r * 0.3, by + r * 0.55, wx + r * 0.55, by + r * 0.3, WHITE);
      }, "#3474bc");
    } else {
      const d = p - 39;
      part(() => { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(wx + a * d, by + b * d, WHITE); }, "#3474bc");
    }
  }
  function effects(t) {
    bubble(t, 0, 31, 108, 9);
    bubble(t, 16, 27, 84, 6);
    bubble(t, 32, 35, 70, 5);
    bubble(t, 8, 133, 128, 10);
    bubble(t, 26, 135, 86, 7);
    bubble(t, 38, 124, 58, 5);
    // 足元の泡
    part(() => {
      for (const [x, y, r] of [[38, 145, 9], [48, 148, 6], [29, 149, 5], [124, 147, 7], [134, 149, 5], [43, 137, 5]]) ball(x, y, r, r * 0.82, FOAM);
      for (const [x, y] of [[35, 141], [121, 143], [46, 145]]) { dot(x, y, WHITE); dot(x + 1, y, WHITE); }
    }, "#3474bc");
    twinkle(t, 10, 112, 74, 6, "#b8f8f4", "#0c649c");
    twinkle(t, 34, 110, 26, 5, "#b8f8f4", "#3474bc");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_shampoo_pump_hi;
},
function(){
const daily_paper_rolls_pair_hi = (() => {
  // 予備の紙ロール二巻　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const PAPER = ramp("#68689c #9494c0 #bcc0de #d8dcf0 #ecf0fa #fbfcff #ffffff");
  const CARD = ramp("#4c2418 #7c4424 #ac6c38 #d49854 #f0c480");

  function drum(cx, top, rx, ry, h) {
    return { b: [cx - rx, top - ry, cx + rx, top + h + ry], d: (px, py) => {
      const u = (px - cx) / rx;
      if (Math.abs(u) > 1) return (Math.abs(u) - 1) * rx;
      const e = Math.sqrt(1 - u * u) * ry;
      return Math.max(top - e - py, py - top - h - e);
    } };
  }
  function roll(cx, top, rx, ry, h, core = true) {
    part(() => scan(drum(cx, top, rx, ry, h), (x, y) => {
      const u = (x + 0.5 - cx) / rx, e = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
      const v = y - top - e;
      let l = 0.76 - 0.28 * u - 0.28 * u * u * u * u + (u > 0.84 ? 0.14 : 0);
      // 型押し模様
      const col = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) + 2) * rx / 7.5);
      const ax = ((Math.asin(Math.max(-1, Math.min(1, u))) + 2) * rx) % 7.5, ay = (v + (col & 1) * 4 + 80) % 8;
      if (ax > 2.5 && ax < 5 && ay > 2.5 && ay < 4.6) l -= 0.15;
      else if (ax > 2.5 && ax < 5 && ay >= 4.6 && ay < 6) l += 0.12;
      if (v > h - 4) l -= 0.1;
      dot(x, y, tone(PAPER, l, x, y));
    }), "#3c3868", true);
    part(() => scan(oval(cx, top, rx, ry), (x, y, d) => {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - top) / ry, r = Math.hypot(dx, dy);
      let l = 0.92 - dx * 0.07 - dy * 0.03;
      if ((r * 13 + noise(x * 0.2, y * 0.2) * 0.7) % 2 < 0.55 && r > 0.4) l -= 0.14;
      if (d > -2) l = dy < 0 ? 0.72 : 1;
      dot(x, y, tone(PAPER, l, x, y));
    }), "#6c6c9c");
    if (core) part(() => scan(oval(cx, top, rx * 0.34, ry * 0.4), (x, y) => {
      const dx = (x + 0.5 - cx) / (rx * 0.34), dy = (y + 0.5 - top) / (ry * 0.4), r = Math.hypot(dx, dy);
      let l;
      if (r > 0.74) l = 0.86 - dx * 0.16 - dy * 0.2;
      else if (dy < -0.05) l = 0.4 - dx * 0.2;
      else l = 0.08;
      dot(x, y, tone(CARD, l, x, y));
    }), "#4c2418");
  }
  const base = still(() => {
    roll(92, 95, 49, 19, 37, false);
    scan(drum(76, 42, 47, 18, 44), (x, y) => { const i = y * S + x; if (g[i]) g[i] = mix(g[i], SHADOW, 0.2); });
    roll(72, 36, 47, 18, 44);
  });

  function flap(t) {
    const ph = t / 48 * TAU * 2;
    part(() => {
      for (let y = 40; y <= 122; y++) {
        const k = Math.max(0, (y - 44) / 72);
        const wave = Math.sin(y * 0.09 - ph) * 5 * k + 5 * k;
        const left = Math.round(91 + 10 * k * k + wave), w = 27;
        const roundTop = y < 47 ? Math.round((47 - y) * 1.6) : 0;
        for (let x = left + roundTop; x < left + w; x++) {
          const u = (x - left) / w;
          const tooth = (x + 300) % 6;
          if (y > 111 + Math.round(Math.sin(y * 0.09 - ph) * 2 + u * 7) + (tooth < 3 ? tooth : 6 - tooth)) continue;
          let l = 0.86 - u * 0.22 + Math.cos(y * 0.09 - ph) * 0.14 * k;
          if (u < 0.08) l += 0.12;
          if (u > 0.9) l -= 0.18;
          const ax = (x - left) % 7, ay = (y + (Math.floor((x - left) / 7) & 1) * 4) % 8;
          if (ax > 2 && ax < 5 && ay > 2 && ay < 5) l -= 0.12;
          if ((y === 78 || y === 79) && (x - left) % 5 < 3) l = y === 78 ? 0.42 : 1;
          dot(x, y, tone(PAPER, l, x, y));
        }
      }
    }, "#3c3868", true);
  }
  function scene(t) {
    fb.set(base);
    flap(t);
  }
  function breeze(t, off, x, y) {
    const p = (t + off) % 24;
    if (p > 18) return;
    const x0 = x + p * 0.5, len = p < 6 ? p * 2 + 2 : p > 12 ? (19 - p) * 2 : 14;
    part(() => {
      const pts = [];
      for (let i = 0; i <= len; i++) pts.push([x0 + i, y - Math.sin((i + p) * 0.35) * 2]);
      path(pts, rgb("#c8e8ff"), 2);
    }, "#5c8cc4");
  }
  function effects(t) {
    breeze(t, 0, 131, 56);
    breeze(t, 12, 134, 72);
    twinkle(t, 4, 30, 24, 7, "#c4ecff", "#5c6ca8");
    twinkle(t, 20, 141, 34, 5, "#c4ecff", "#5c6ca8");
    twinkle(t, 34, 27, 88, 5, "#c4ecff", "#5c6ca8");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_paper_rolls_pair_hi;
},
function(){
const daily_tissue_box_blue_hi = (() => {
  // 青いティッシュ箱　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  // 形は「外側で正になる距離」と外接範囲で表す
  function box(x, y, w, h, r = 0) {
    const cx = x + w / 2, cy = y + h / 2, hx = w / 2 - r, hy = h / 2 - r;
    return { b: [x, y, x + w, y + h], d: (px, py) => {
      const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (px, py) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        let k = ((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        best = Math.min(best, Math.hypot(px - xi - dx * k, py - yi - dy * k));
        if ((yi > py) !== (p[j][1] > py) && px < dx * (py - yi) / dy + xi) inside = !inside;
      }
      return inside ? -best : best;
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  // 立体塗り：縁から bevel 画素は左上を明るく、右下を暗くする
  function paint(s, r, o = {}) {
    const base = o.base === undefined ? 0.58 : o.base;
    const bv = o.bevel === undefined ? 7 : o.bevel, amp = o.amp === undefined ? 0.34 : o.amp;
    scan(s, (x, y, v) => {
      let t = typeof base === "function" ? base(x, y) : base;
      if (bv && v > -bv) {
        const px = x + 0.5, py = y + 0.5;
        const nx = s.d(px + 0.7, py) - s.d(px - 0.7, py), ny = s.d(px, py + 0.7) - s.d(px, py - 0.7);
        t += (-0.55 * nx - 0.83 * ny) / (Math.hypot(nx, ny) || 1) * (1 + v / bv) * amp;
      }
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  // 球の陰影
  function ball(cx, cy, rx, ry, r, o = {}) {
    scan(oval(cx, cy, rx, ry), (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      let t = 0.16 + 0.72 * Math.max(0, l) + (l > 0.93 ? (l - 0.93) * 5 : 0) + (v > 0.6 && z < 0.55 ? 0.08 : 0);
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps = 6) {
    const res = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const SKY = ramp("#1c3c78 #2c609c #4488c4 #68b0e4 #94d4f8 #c4ecff #eefbff");
  const WH = ramp("#6d709a #969cbe #bcc3dc #d9deef #eef1fa #fbfcff #ffffff");
  const PINK = ramp("#a8346c #e25890 #ff86b0 #ffb8cf #ffe4ee");
  const GOLD = ramp("#b8741c #eeb02c #ffd850 #fff4b8");
  const LEAF = ramp("#1c6c5c #2c9c7c #64cc98 #b4ecc0");

  function flower(x, y, r, petal, squash = 1) {
    part(() => {
      for (const s of [-1, 1]) paint(oval(x + s * r * 1.5, y + r * 0.9 * squash - s * r * 0.35, r * 0.85, r * 0.42 * squash, -s * 0.5), LEAF, { base: 0.62, bevel: 2 });
    }, "#1c4c6c");
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5;
        ball(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82 * squash, r * 0.64, r * 0.64 * squash, petal);
      }
    }, "#2c609c");
    part(() => ball(x, y, r * 0.45, r * 0.45 * squash, GOLD), "#8a5420");
  }
  const carton = still(() => {
    part(() => paint(poly([[118, 93], [147, 70], [147, 126], [118, 149]]), SKY, {
      base: (x, y) => 0.42 - (x - 118) * 0.003 - (y - 80) * 0.0008, bevel: 3
    }), "#14285c");
    part(() => paint(poly([[17, 93], [46, 70], [147, 70], [118, 93]]), SKY, {
      base: (x, y) => 0.82 - (x - 17) * 0.0012 - (y - 70) * 0.003, bevel: 3
    }), "#14285c");
    part(() => paint(box(16, 92, 103, 58, 4), SKY, {
      base: (x, y) => 0.68 - (x - 16) * 0.0014 - (y - 92) * 0.0022 + ((x - y + 200) % 18 < 2 ? 0.07 : 0), bevel: 4
    }), "#14285c");
    part(() => {
      line(19, 93, 117, 93, SKY[17], 1);
      // 裾の波模様
      for (let x = 19; x <= 116; x++) {
        const y = 139 + Math.round(Math.sin(x * 0.28) * 2.5);
        for (let k = y; k <= 146; k++) dot(x, k, tone(WH, 0.92 - (k - y) * 0.02 - (x - 19) * 0.0018, x, k));
      }
      for (let x = 120; x <= 144; x++) {
        const y = Math.round(139 - (x - 118) * 0.79 + Math.sin(x * 0.4) * 1.6);
        for (let k = y; k <= y + 6 && k < 148 - (x - 118) * 0.79; k++) dot(x, k, tone(WH, 0.5, x, k));
      }
    });
    flower(36, 112, 8, WH);
    flower(66, 127, 7, PINK);
    flower(94, 109, 8, WH);
    flower(108, 130, 5, PINK);
    flower(62, 103, 4, PINK);
    flower(134, 99, 5.5, WH, 1.1);
    for (const [x, y] of [[50, 103], [80, 118], [30, 131], [50, 130], [79, 101], [111, 116], [127, 122], [141, 84]]) {
      fill(box(x - 1, y - 2, 2, 5), WHITE); fill(box(x - 2, y - 1, 4, 3), WHITE); dot(x, y, SKY[12]);
    }
    // 取り出し口
    part(() => paint(oval(82, 81, 36, 9), SKY, { base: 0.94, bevel: 3, amp: -0.4 }), "#2c609c");
    part(() => scan(oval(82, 81, 29, 5.6), (x, y) => dot(x, y, tone(SKY, 0.08 + (y - 76) * 0.03, x, y))), "#14285c");
  });

  const sheet = still(() => {
    const soft = p => poly(spline(p, 5));
    // 奥の面
    part(() => paint(soft([[76, 82], [79, 50], [90, 24], [98, 14], [102, 30], [113, 37], [110, 50], [104, 64], [106, 82]]), WH, {
      base: (x, y) => 0.55 + Math.sin((x - 80) * 0.25 - y * 0.05) * 0.14 + (y < 40 ? 0.12 : 0), bevel: 4
    }), "#585884", true);
    part(() => paint(soft([[60, 82], [61, 66], [53, 52], [54, 42], [64, 34], [68, 19], [76, 24], [82, 31], [91, 28], [88, 44], [95, 60], [98, 82]]), WH, {
      base: (x, y) => 0.84 - (x - 50) * 0.0042 + Math.sin(x * 0.2 + y * 0.075) * 0.12, bevel: 5, amp: 0.28
    }), "#585884", true);
    // しわ
    part(() => {
      for (const [p, c, w] of [[[[70, 79], [71, 64], [64, 50], [68, 30]], 10, 2], [[[81, 79], [77, 61], [80, 48], [88, 33]], 9, 2], [[[90, 79], [88, 66], [81, 56]], 8, 2], [[[62, 52], [68, 56], [72, 68]], 13, 1], [[[92, 66], [96, 54], [104, 42]], 10, 1]]) {
        path(spline(p), WH[c], w);
      }
      path(spline([[66, 37], [69, 26], [71, 24]]), WHITE, 2);
    });
  });
  function tissue(t) {
    const ph = t / 48 * TAU;
    for (let y = 8; y <= 86; y++) {
      const h = Math.max(0, (82 - y) / 66);
      const e = Math.round(Math.sin(ph) * 6 * Math.pow(h, 1.4) + Math.sin(ph * 2 - y * 0.09) * 1.6 * h);
      for (let x = 44; x < 122; x++) if (sheet[y * S + x]) fb[y * S + x + e] = sheet[y * S + x];
    }
    // 口の手前の縁
    part(() => {
      const p = [];
      for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.1 + 0.8 * i / 14); p.push([82 + Math.cos(a) * 31, 81 + Math.sin(a) * 6.8]); }
      path(p, SKY[15], 3);
      path(p.map(([x, y]) => [x, y + 3]), SKY[10], 1);
    });
  }
  function scene(t) {
    fb.set(carton);
    tissue(t);
  }
  function effects(t) {
    twinkle(t, 2, 38, 44, 8, "#c4ecff", "#2c609c");
    twinkle(t, 18, 131, 30, 6, "#c4ecff", "#2c609c");
    twinkle(t, 30, 38, 66, 4, "#c4ecff", "#2c609c");
    twinkle(t, 38, 136, 57, 4, "#c4ecff", "#2c609c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_tissue_box_blue_hi;
},
function(){
const daily_pillow_white_hi = (() => {
  // ふわふわ白枕　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps = 6) {
    const res = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const WH = ramp("#585890 #8488b8 #aeb4d8 #ced6ee #e6ecfa #f8faff #ffffff");
  const GOLD = ramp("#9a5414 #d48c1c #ffc434 #ffe474 #fffbd0");
  const CX = 82;

  const grit = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = i % S, y = i / S | 0;
    grit[i] = (noise(x * 0.55, y * 0.55) - 0.5) * 0.08 + ((x + y) % 4 === 0 ? -0.025 : 0);
  }
  function pillow(s) {
    const a = 67 - s * 1.8, b = 41 + s * 3.2, cy = 141 - b;
    const limU = v => 0.99 - 0.055 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, Math.abs(v)), 1.4)), 2);
    const limV = u => 0.99 - 0.115 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, Math.abs(u)), 1.5)), 2);
    part(() => {
      const rim = [];
      for (let x = CX - 68; x <= CX + 68; x++) rim[x] = limV((x + 0.5 - CX) / a);
      for (let y = Math.floor(cy - b); y <= cy + b + 1; y++) {
        const wide = limU((y + 0.5 - cy) / b);
        for (let x = CX - 68; x <= CX + 68; x++) {
          const u = (x + 0.5 - CX) / a, v = (y + 0.5 - cy) / b;
          if (Math.abs(u) > 1 || Math.abs(v) > 1) continue;
          const nu = Math.abs(u) / wide, nv = Math.abs(v) / rim[x];
          if (nu > 1 || nv > 1) continue;
          const edge = Math.max(nu, nv);
          // ふくらみの陰影
          let l = 0.62 - u * 0.17 - v * 0.3 + (1 - nu * nu) * (1 - nv * nv) * 0.12 - Math.max(0, v - 0.45) * 0.22;
          l -= Math.pow(nu, 6) * (u > 0 ? 0.24 : 0.06) + Math.pow(nv, 5) * (v > 0 ? 0.26 : -0.1);
          // 中央のくぼみ
          const dent = Math.hypot((u + 0.04) / 0.52, (v - 0.04) / 0.42);
          if (dent < 1) l += (v + u * 0.4) * (1 - dent) * 0.8 - (1 - dent) * 0.09;
          // 角から寄るしわ
          const au = Math.abs(u), av = Math.abs(v);
          if (au > 0.5 && av > 0.38) {
            const ang = Math.atan2(1.02 - av, 1.02 - au), far = Math.hypot(1 - au, 1 - av);
            if (far > 0.08 && far < 0.52) l += Math.sin(ang * 9) * 0.12 * (1 - far / 0.52);
          }
          // 縁の縫い目
          if (edge > 0.86 && edge < 0.895) l -= 0.2;
          else if (edge > 0.895 && edge < 0.93) l += 0.16;
          l += grit[y * S + x];
          dot(x, y, tone(WH, l, x, y));
        }
      }
    }, "#3c3870", true);
    // しわの線
    const at = (u, v) => [CX + u * a, cy + v * b];
    part(() => {
      for (const [pts, c] of [
        [[[-0.86, -0.78], [-0.7, -0.62], [-0.54, -0.56]], 8], [[[0.86, -0.78], [0.72, -0.6], [0.55, -0.53]], 8],
        [[[-0.86, 0.78], [-0.68, 0.64], [-0.5, 0.6]], 9], [[[0.86, 0.78], [0.7, 0.6], [0.6, 0.44]], 7],
        [[[-0.34, 0.34], [-0.1, 0.43], [0.18, 0.4]], 9]
      ]) path(spline(pts.map(p => at(p[0], p[1]))), WH[c], 1);
      path(spline([at(-0.74, -0.42), at(-0.5, -0.6), at(-0.18, -0.66)]), WHITE, 2);
    });
  }
  function moon() {
    part(() => {
      const inner = oval(140, 31, 14, 14);
      scan(oval(130, 38, 18, 18), (x, y) => {
        if (inner.d(x + 0.5, y + 0.5) <= 0) return;
        dot(x, y, tone(GOLD, 0.76 - (x - 112) * 0.012 - (y - 20) * 0.01, x, y));
      });
    }, "#7c4410");
  }
  // 枕の形は沈み具合 s だけで決まるので、同じ形のコマは描いた絵を使い回す
  const shots = new Map();
  function scene(t) {
    const s = Math.round(Math.sin(t / 24 * TAU) * 1000) / 1000;
    const shot = shots.get(s);
    if (shot) return fb.set(shot);
    fb.fill(0);
    pillow(s);
    moon();
    shots.set(s, fb.slice());
  }
  function effects(t) {
    twinkle(t, 0, 34, 33, 9);
    twinkle(t, 12, 66, 21, 5);
    twinkle(t, 22, 103, 46, 6);
    twinkle(t, 32, 21, 53, 4);
    twinkle(t, 40, 148, 63, 5);
    // いつも瞬く小さな星
    for (const [x, y, o] of [[52, 45, 0], [88, 34, 16], [118, 17, 32]]) spark(x, y, (t + o) % 24 < 12 ? 2 : 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_pillow_white_hi;
},
function(){
const daily_blanket_folded_hi = (() => {
  // たたんだ毛布　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  // 形は「外側で正になる距離」と外接範囲で表す
  function box(x, y, w, h, r = 0) {
    const cx = x + w / 2, cy = y + h / 2, hx = w / 2 - r, hy = h / 2 - r;
    return { b: [x, y, x + w, y + h], d: (px, py) => {
      const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (px, py) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        let k = ((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        best = Math.min(best, Math.hypot(px - xi - dx * k, py - yi - dy * k));
        if ((yi > py) !== (p[j][1] > py) && px < dx * (py - yi) / dy + xi) inside = !inside;
      }
      return inside ? -best : best;
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  // 立体塗り：縁から bevel 画素は左上を明るく、右下を暗くする
  function paint(s, r, o = {}) {
    const base = o.base === undefined ? 0.58 : o.base;
    const bv = o.bevel === undefined ? 7 : o.bevel, amp = o.amp === undefined ? 0.34 : o.amp;
    scan(s, (x, y, v) => {
      let t = typeof base === "function" ? base(x, y) : base;
      if (bv && v > -bv) {
        const px = x + 0.5, py = y + 0.5;
        const nx = s.d(px + 0.7, py) - s.d(px - 0.7, py), ny = s.d(px, py + 0.7) - s.d(px, py - 0.7);
        t += (-0.55 * nx - 0.83 * ny) / (Math.hypot(nx, ny) || 1) * (1 + v / bv) * amp;
      }
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps = 6) {
    const res = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const ORG = ramp("#5c1c14 #8c3010 #bc4c10 #e47018 #ff982c #ffbc54 #ffdc90");
  const CREAM = ramp("#a07050 #d4ac7c #f4dcac #fff2d4 #fffcf0");
  const ROSE = ramp("#a82c54 #e4547c #ff8ca8 #ffd0dc");

  // 起毛：輪郭をざらつかせる
  const fuzz = s => ({ b: [s.b[0] - 2, s.b[1] - 2, s.b[2] + 2, s.b[3] + 2], d: (x, y) => s.d(x, y) + (noise(x * 0.75, y * 0.75) - 0.5) * 2.8 });
  const nap = (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.42) - 0.5) * 0.24 + (noise(x * 0.18, y * 0.18) - 0.5) * 0.12 + (hash(x, y) > 0.9 ? 0.1 : 0);

  function cloth(s, r, base, bevel = 9) {
    paint(fuzz(s), r, { base, bevel, amp: 0.32, tex: nap });
  }
  // 折り山が丸く見える一段
  function fold(x, y, w, h) {
    // 右の側面
    part(() => cloth(poly([[x + w - 12, y + 2], [x + w + 14, y - 21], [x + w + 23, y - 17], [x + w + 24, y + h - 30], [x + w + 18, y + h - 22], [x + w - 10, y + h]]), ORG,
      (px, py) => 0.36 - (px - x - w) * 0.004 + (Math.abs(py - (y + h * 0.5) + (px - x - w) * 0.85) < 1.2 ? -0.2 : 0), 5), "#4c1408");
    part(() => {
      cloth(box(x, y, w, h, h * 0.46), ORG, (px, py) => {
        const v = (py - y) / h;
        return 0.76 - v * 0.34 - (px - x) * 0.0016;
      });
    }, "#4c1408", true);
    // 段を横切る織りの帯
    part(() => {
      const face = fuzz(box(x, y, w, h, h * 0.46));
      scan(box(45, y - 1, 19, h + 2), (px, py) => {
        if (face.d(px + 0.5, py + 0.5) > -1) return;
        let l = 0.76 - (py - y) / h * 0.4 + nap(px, py) * 0.6;
        if (px === 47 || px === 61) l -= 0.3;
        dot(px, py, tone(CREAM, l, px, py));
      });
    });
    // 折り目の影
    part(() => {
      const p = spline([[x + w - 3, y + h * 0.52], [x + w - 22, y + h * 0.58], [x + w * 0.55, y + h * 0.55], [68, y + h * 0.6]]);
      path(p, ORG[5], 2);
      path(p.map(([a, b]) => [a, b + 2]), ORG[14], 1);
    });
    // 縁のステッチ
    part(() => {
      for (let px = x + 12; px < x + w - 10; px++) {
        if ((px - x) % 7 > 3) continue;
        const py = y + h - 7 + Math.round(Math.pow(Math.abs(px - x - w / 2) / (w / 2), 6) * -3);
        dot(px, py, CREAM[9]); dot(px, py + 1, ORG[3]);
      }
    });
  }
  const bottom = still(() => fold(17, 116, 109, 34));
  const middle = still(() => fold(19, 89, 106, 31));
  const top = still(() => {
    part(() => cloth(poly([[19, 87], [46, 58], [58, 54], [138, 54], [148, 62], [147, 68], [123, 91], [112, 95], [30, 95]]), ORG,
      (x, y) => 0.8 - (x - 20) * 0.0014 - (y - 54) * 0.0022 + Math.sin(x * 0.07 + y * 0.12) * 0.05, 6), "#4c1408", true);
    // 飾り帯
    part(() => {
      cloth(poly([[45, 92], [73, 56], [93, 56], [64, 93]]), CREAM, (x, y) => 0.76 - (y - 55) * 0.003, 3);
      line(48, 91, 76, 56, CREAM[3]); line(61, 91, 89, 56, CREAM[3]);
    });
    // 手前の丸い折り端
    part(() => path(spline([[25, 88], [36, 91], [41, 91]]), ORG[17], 2));
    part(() => path(spline([[68, 91], [92, 91], [116, 89]]), ORG[17], 2));
    part(() => path(spline([[25, 84], [47, 61], [58, 57]]), ORG[17], 2));
    part(() => path(spline([[96, 58], [120, 59], [140, 58]]), ORG[16], 1));
  });
  // 値札のような小さなタグ
  const tag = still(() => {
    part(() => path([[97, 93], [99, 100], [103, 104]], CREAM[5], 2), "#6c2c14");
    part(() => paint(poly([[94, 103], [112, 101], [114, 127], [96, 129]]), CREAM, { base: 0.82, bevel: 3 }), "#6c2c14", true);
    part(() => {
      paint(oval(101, 112, 3.6, 3.6), ROSE, { base: 0.62, bevel: 2 });
      paint(oval(107, 111.4, 3.6, 3.6), ROSE, { base: 0.58, bevel: 2 });
      paint(poly([[97.5, 113], [110.7, 112], [104.6, 120]]), ROSE, { base: 0.55, bevel: 2 });
      dot(100, 110, WHITE); dot(101, 110, WHITE);
    }, "#7c1c38");
    line(100, 124, 109, 123, CREAM[3]);
  });

  function blit(layer, dy) {
    const o = dy * S;
    for (let i = 20 * S; i < N - 4 * S; i++) if (layer[i]) fb[i + o] = layer[i];
  }
  function scene(t) {
    const s = Math.sin(t / 24 * TAU), c = Math.sin(t / 24 * TAU - 0.9);
    const up = Math.round(-1.6 * s), mid = Math.round(-1.1 * c);
    fb.fill(0);
    blit(bottom, 0);
    blit(middle, mid);
    blit(top, up + mid);
    blit(tag, up + mid);
    // 起毛のきらめきがなでるように流れる
    const pos = (t / 48) * 230 - 10;
    for (let y = 40; y < 152; y++) for (let x = 15; x < 150; x++) {
      const i = y * S + x, v = x + y * 0.6 - pos;
      if (fb[i] && v > -11 && v < 11) fb[i] = mix(fb[i], rgb("#fff0b0"), (1 - Math.abs(v) / 11) * 0.3);
    }
  }
  function warmth(t, off, x, y) {
    const p = (t + off) % 48;
    if (p > 38) return;
    const len = p < 10 ? 3 + (p >> 1) : p > 28 ? Math.max(3, 38 - p) : 9;
    part(() => {
      const pts = [];
      for (let i = 0; i < len; i++) pts.push([x + Math.sin(i * 0.85 - t / 48 * TAU * 3 + off) * 3, y - p * 0.55 - i * 2]);
      path(spline(pts, 3), rgb(p < 22 ? "#ff9430" : "#ffc668"), p < 30 ? 2 : 1);
    }, "#b4481c");
  }
  function effects(t) {
    warmth(t, 0, 66, 46);
    warmth(t, 16, 96, 45);
    warmth(t, 32, 124, 47);
    twinkle(t, 6, 30, 48, 7);
    twinkle(t, 24, 144, 36, 5);
    twinkle(t, 40, 44, 30, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_blanket_folded_hi;
},
function(){
const daily_mirror_hand_hi = (() => {
  // ピンクの手鏡　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  // 形は「外側で正になる距離」と外接範囲で表す
  function box(x, y, w, h, r = 0) {
    const cx = x + w / 2, cy = y + h / 2, hx = w / 2 - r, hy = h / 2 - r;
    return { b: [x, y, x + w, y + h], d: (px, py) => {
      const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function tube(pts, r0, r1 = r0) {
    const m = Math.max(r0, r1), n = pts.length - 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return { b: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (px, py) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay;
        let k = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const d = Math.hypot(px - ax - dx * k, py - ay - dy * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (d < best) best = d;
      }
      return best;
    } };
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (px, py) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        let k = ((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        best = Math.min(best, Math.hypot(px - xi - dx * k, py - yi - dy * k));
        if ((yi > py) !== (p[j][1] > py) && px < dx * (py - yi) / dy + xi) inside = !inside;
      }
      return inside ? -best : best;
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  // 立体塗り：縁から bevel 画素は左上を明るく、右下を暗くする
  function paint(s, r, o = {}) {
    const base = o.base === undefined ? 0.58 : o.base;
    const bv = o.bevel === undefined ? 7 : o.bevel, amp = o.amp === undefined ? 0.34 : o.amp;
    scan(s, (x, y, v) => {
      let t = typeof base === "function" ? base(x, y) : base;
      if (bv && v > -bv) {
        const px = x + 0.5, py = y + 0.5;
        const nx = s.d(px + 0.7, py) - s.d(px - 0.7, py), ny = s.d(px, py + 0.7) - s.d(px, py - 0.7);
        t += (-0.55 * nx - 0.83 * ny) / (Math.hypot(nx, ny) || 1) * (1 + v / bv) * amp;
      }
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  // 球の陰影
  function ball(cx, cy, rx, ry, r, o = {}) {
    scan(oval(cx, cy, rx, ry), (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      let t = 0.16 + 0.72 * Math.max(0, l) + (l > 0.93 ? (l - 0.93) * 5 : 0) + (v > 0.6 && z < 0.55 ? 0.08 : 0);
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps = 6) {
    const res = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function maskOf(...shapes) {
    const set = new Set();
    for (const s of shapes) scan(s, (x, y, v) => { if (v < -1) set.add(y * S + x); });
    return Int32Array.from(set);
  }
  // 斜めの光の帯
  function sweep(mask, pos, w = 7) {
    for (let k = 0; k < mask.length; k++) {
      const i = mask[k];
      if (!g[i]) continue;
      const v = (i % S) + (i / S | 0) * 0.6 - pos;
      if (v > -w && v < w) g[i] = mix(g[i], WHITE, v > -w * 0.45 && v < w * 0.25 ? 0.66 : 0.32);
      else if (v > w + 4 && v < w + 7) g[i] = mix(g[i], WHITE, 0.42);
    }
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const PINK = ramp("#6c1c50 #a43478 #d85c98 #f884b0 #ffaccc #ffd4e4 #fff2f8");
  const GLASS = ramp("#5c6ca8 #7c94c4 #a0bcdc #c0dcee #dcf0fa #f4fcff");
  const PEARL = ramp("#9c7c9c #d0b4c8 #f4e0e8 #ffffff");
  const ROSE = ramp("#6c0c40 #a81c5c #e03c7c #ff6c9c #ffa8c4");
  const GOLD = ramp("#8c4c14 #c88420 #f4bc3c #ffe47c #fff8d0");
  const CX = 82, CY = 63;

  const base = still(() => {
    // 柄
    part(() => paint(tube(spline([[82, 106], [82, 116], [82, 126], [82, 134], [82, 140]], 3), 9, 6.6), PINK, {
      base: x => 0.68 - (x - 82) * 0.04 + (Math.abs(x - 79) < 2 ? 0.16 : 0), bevel: 4
    }), "#521240", true);
    part(() => ball(82, 143, 11, 9.5, PINK), "#521240", true);
    part(() => paint(box(73, 133, 18, 5, 2), GOLD, { base: x => 0.74 - (x - 82) * 0.04, bevel: 2 }), "#5c2c10", true);
    // 花形の枠
    part(() => scan(oval(CX, CY, 49, 49), (x, y) => {
      const dx = x + 0.5 - CX, dy = y + 0.5 - CY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const rim = 46 + 2.6 * Math.abs(Math.sin(a * 8));
      if (r > rim) return;
      const v = Math.max(-1, Math.min(1, (r - 41.5) / 6.5)), nz = Math.sqrt(1 - v * v);
      const l = -0.5 * Math.cos(a) * v - 0.66 * Math.sin(a) * v + 0.56 * nz;
      dot(x, y, tone(PINK, 0.24 + 0.62 * Math.max(0, l) + (l > 0.88 ? (l - 0.88) * 2.2 : 0), x, y));
    }), "#521240", true);
    part(() => scan(oval(CX, CY, 36, 36), (x, y) => {
      const r = Math.hypot(x + 0.5 - CX, y + 0.5 - CY);
      if (r > 33) dot(x, y, tone(GOLD, 0.6 + (x - CX + y - CY) / 130, x, y));
    }), "#8c3c58");
    // 鏡面
    part(() => {
      scan(oval(CX, CY, 33, 33), (x, y) => {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy) / 33;
        let l = 0.74 - (dx * 0.55 + dy * 0.85) / 105;
        if (dy > 9 + Math.sin(dx * 0.13) * 6) l -= 0.14;
        if (r > 0.86 && dx + dy < 0) l -= 0.24;
        if (r > 0.88 && dx + dy > 18) l += 0.18;
        dot(x, y, tone(GLASS, l, x, y));
      });
      for (const [r, a0, a1, w] of [[27, 3.4, 4.35, 3], [22, 3.55, 3.95, 2], [27, 4.52, 4.66, 3], [28, 0.4, 0.95, 1]]) {
        const p = [];
        for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; p.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]); }
        path(p, WHITE, w);
      }
    });
    // 真珠
    for (let k = 0; k < 12; k++) {
      const a = -Math.PI / 2 + (k + 0.5) * TAU / 12;
      const x = Math.round(CX + Math.cos(a) * 41), y = Math.round(CY + Math.sin(a) * 41);
      part(() => { ball(x, y, 3.4, 3.4, PEARL); dot(x - 1, y - 1, WHITE); }, "#8c2c68", true);
    }
    // 頂のハート
    part(() => {
      paint(oval(77.5, 15.5, 5.5, 5.5), ROSE, { base: 0.66, bevel: 3 });
      paint(oval(86.5, 15.5, 5.5, 5.5), ROSE, { base: 0.58, bevel: 3 });
      paint(poly([[72.5, 17], [91.5, 17], [82, 26]]), ROSE, { base: 0.56, bevel: 3 });
      dot(75, 13, WHITE); dot(76, 13, WHITE); dot(75, 14, WHITE);
    }, "#521240", true);
  });
  const glass = maskOf(oval(CX, CY, 32, 32));

  function ribbon(t) {
    const w = Math.sin(t / 24 * TAU) * 1.8;
    const end = (s, k) => [82 + s * (17 + w * s * k), 135 + k * 3];
    // 垂れた端
    for (const s of [-1, 1]) {
      part(() => paint(poly([[82 + s * 2, 111], [82 + s * 8, 112], end(s, 0), [82 + s * (14 + w * s), 130], [82 + s * (8 + w * s), 134]]), ROSE, {
        base: (x, y) => 0.6 - (y - 111) * 0.008 - s * 0.06, bevel: 3
      }), "#3c0828", true);
    }
    for (let i = 0; i < N; i++) if (bows[i]) fb[i] = bows[i];
  }
  const bows = still(() => {
    for (const s of [-1, 1]) {
      part(() => {
        paint(poly(spline([[82 + s * 3, 109], [82 + s * 14, 99], [82 + s * 25, 100], [82 + s * 27, 110], [82 + s * 22, 118], [82 + s * 12, 117], [82 + s * 3, 111], [82 + s * 3, 109]], 4)), ROSE, {
          base: (x, y) => 0.7 - (y - 99) * 0.014 - s * 0.05, bevel: 5, amp: 0.4
        });
        path([[82 + s * 6, 109], [82 + s * 17, 106], [82 + s * 22, 104]], ROSE[2], 2);
        path([[82 + s * 6, 111], [82 + s * 16, 113]], ROSE[2], 1);
      }, "#3c0828", true);
    }
    part(() => paint(box(75, 104, 14, 13, 5), ROSE, { base: 0.62, bevel: 5, amp: 0.4 }), "#3c0828", true);
  });
  function scene(t) {
    fb.set(base);
    const p = (t + 4) % 48;
    sweep(glass, 55 + p * 4.4, 6);
    ribbon(t);
  }
  function effects(t) {
    twinkle(t, 0, 66, 49, 7, "#d8f4ff", "#5c6ca8");
    twinkle(t, 14, 132, 30, 8, "#ffc0dc", "#a43478");
    twinkle(t, 24, 31, 98, 6, "#ffc0dc", "#a43478");
    twinkle(t, 34, 127, 128, 6, "#ffe880", "#a4641c");
    twinkle(t, 40, 37, 27, 5, "#ffe880", "#a4641c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_mirror_hand_hi;
},
function(){
const daily_comb_hair_hi = (() => {
  // 青いヘアくし　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  // 球の陰影
  function ball(cx, cy, rx, ry, r, o = {}) {
    scan(oval(cx, cy, rx, ry), (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      let t = 0.16 + 0.72 * Math.max(0, l) + (l > 0.93 ? (l - 0.93) * 5 : 0) + (v > 0.6 && z < 0.55 ? 0.08 : 0);
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const AQUA = ramp("#0c2c6c #14509c #2080c8 #3cb0e8 #74d8fc #b4f0ff #f0fdff");
  const OX = 20, OY = 128, C = Math.cos(0.7), Sn = Math.sin(0.7);
  // 背に沿った位置aと、歯の向きへの距離b
  const at = (a, b) => [OX + a * C + b * Sn, OY - a * Sn + b * C];
  const along = (x, y) => [(x - OX) * C - (y - OY) * Sn, (x - OX) * Sn + (y - OY) * C];

  function comb() {
    part(() => {
      for (let y = 8; y < 156; y++) for (let x = 6; x < 158; x++) {
        const [a, b] = along(x + 0.5, y + 0.5);
        let l = null;
        if (a >= 62 && a <= 155 && b >= -14 && b <= 31) {
          if (b <= 1) {
            // 背
            const round = a > 146 ? Math.hypot(a - 146, b + 5) : 0;
            if (round <= 9.4) {
              l = 0.6 - (b + 6) * 0.028;
              if (b < -10.5) l += 0.24;
              if (b > -7 && b < -4.6) l -= 0.2;
              if (b > -4.6 && b < -3) l += 0.22;
            }
          } else {
            // 歯
            const k = Math.floor((a - 63) / 6.6), m = a - 63 - k * 6.6;
            const guard = k >= 13;
            const len = guard ? 29 : 28, w = guard ? 6.4 : 3.8;
            if (k >= 0 && k <= 13 && m < w) {
              const taper = Math.max(0, b - (len - 5)) * (w / 12);
              if (b <= len && m >= taper * 0.8 && m <= w - taper * 0.8) {
                l = 0.64 - (m - w * 0.35) * 0.11 - b * 0.004;
                if (m < 1.1) l += 0.22;
                if (b < 4) l -= 0.18;
              }
            } else if (b < 3 && k >= 0) l = 0.34;
          }
        }
        // 持ち手
        if (a < 68) {
          const h = a < 10 ? Math.hypot(a - 10, b + 3) : Math.abs(b + 3 - (a > 46 ? (a - 46) * -0.14 : 0));
          const half = a > 46 ? 9 + (a - 46) * 0.09 : 9;
          const hole = Math.hypot(a - 13, b + 3);
          if (h <= half && hole > 4.2) {
            const v = (b + 3) / half;
            l = 0.6 - v * 0.3 - v * v * v * v * 0.14 + (Math.abs(v + 0.45) < 0.14 ? 0.24 : 0);
            if (hole < 5.8) l = v < 0 ? 0.3 : 0.86;
          }
        }
        if (l !== null) dot(x, y, tone(AQUA, l, x, y));
      }
    }, "#08184c");
    // 持ち手の滑り止め
    part(() => {
      for (let a = 25; a <= 53; a += 7) {
        const [x, y] = at(a, -1);
        ball(x, y, 2.4, 2.4, AQUA);
        dot(x - 1, y - 1, WHITE);
      }
    }, "#14509c", true);
  }
  const base = still(comb);
  const solid = [], axis = [];
  for (let i = 0; i < N; i++) if (base[i]) {
    const p = along(i % S + 0.5, (i / S | 0) + 0.5);
    solid.push(i); axis.push(p[0] + p[1] * 0.28);
  }

  function scene(t) {
    fb.set(base);
    const pos = -16 + ((t + 6) % 48) * 5;
    for (let k = 0; k < solid.length; k++) {
      const v = axis[k] - pos;
      if (v > -7 && v < 7) fb[solid[k]] = mix(fb[solid[k]], WHITE, v > -3 && v < 2 ? 0.72 : 0.34);
      else if (v > 11 && v < 14) fb[solid[k]] = mix(fb[solid[k]], WHITE, 0.45);
    }
  }
  function effects(t) {
    // 光が通った歯先がきらっと光る
    const pos = -16 + ((t + 6) % 48) * 5;
    for (let k = 0; k <= 12; k += 3) {
      const a = 65 + k * 6.6, d = Math.abs(a + 7 - pos);
      if (d < 17) { const [x, y] = at(a, 32); spark(Math.round(x), Math.round(y), Math.round((17 - d) / 3.5), "#b4f0ff", "#2080c8"); }
    }
    twinkle(t, 3, 40, 52, 8, "#b4f0ff", "#14509c");
    twinkle(t, 19, 70, 30, 5, "#b4f0ff", "#14509c");
    twinkle(t, 29, 124, 126, 7);
    twinkle(t, 40, 55, 140, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_comb_hair_hi;
},
function(){
const daily_bucket_blue_hi = (() => {
  // 青い掃除バケツ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  // 形は「外側で正になる距離」と外接範囲で表す
  function box(x, y, w, h, r = 0) {
    const cx = x + w / 2, cy = y + h / 2, hx = w / 2 - r, hy = h / 2 - r;
    return { b: [x, y, x + w, y + h], d: (px, py) => {
      const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (px, py) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        let k = ((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        best = Math.min(best, Math.hypot(px - xi - dx * k, py - yi - dy * k));
        if ((yi > py) !== (p[j][1] > py) && px < dx * (py - yi) / dy + xi) inside = !inside;
      }
      return inside ? -best : best;
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  // 立体塗り：縁から bevel 画素は左上を明るく、右下を暗くする
  function paint(s, r, o = {}) {
    const base = o.base === undefined ? 0.58 : o.base;
    const bv = o.bevel === undefined ? 7 : o.bevel, amp = o.amp === undefined ? 0.34 : o.amp;
    scan(s, (x, y, v) => {
      let t = typeof base === "function" ? base(x, y) : base;
      if (bv && v > -bv) {
        const px = x + 0.5, py = y + 0.5;
        const nx = s.d(px + 0.7, py) - s.d(px - 0.7, py), ny = s.d(px, py + 0.7) - s.d(px, py - 0.7);
        t += (-0.55 * nx - 0.83 * ny) / (Math.hypot(nx, ny) || 1) * (1 + v / bv) * amp;
      }
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  // 球の陰影
  function ball(cx, cy, rx, ry, r, o = {}) {
    scan(oval(cx, cy, rx, ry), (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      let t = 0.16 + 0.72 * Math.max(0, l) + (l > 0.93 ? (l - 0.93) * 5 : 0) + (v > 0.6 && z < 0.55 ? 0.08 : 0);
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps = 6) {
    const res = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const BLUE = ramp("#0a1c68 #10389c #175cc8 #2484ec #4cacff #8cd4ff #d4f2ff");
  const STEEL = ramp("#3c405c #666c8c #9ba2bd #cfd5e6 #ffffff");
  const YEL = ramp("#8c4c0c #c07c10 #e8ac18 #ffd434 #ffea74 #fff8c0");
  const FOAM = ramp("#8cacd8 #bcd8f0 #e0f2ff #ffffff");
  const CX = 82, TOP = 68;

  const pail = { b: [27, TOP - 19, 137, 152], d: (px, py) => {
    const k = Math.max(0, Math.min(1, (py - TOP) / 71)), w = 54 - 12 * k;
    const u = (px - CX) / w;
    if (Math.abs(u) > 1) return (Math.abs(u) - 1) * w;
    return Math.max(TOP - py, py - 139 - Math.sqrt(1 - u * u) * 12);
  } };
  const back = still(() => {
    // 持ち手
    part(() => path(spline([[29, 67], [33, 42], [50, 21], [82, 14], [114, 21], [131, 42], [135, 67]], 10), STEEL[7], 3), "#1c1c40");
    part(() => path(spline([[30, 62], [35, 42], [52, 22], [82, 15], [112, 22]], 10), STEEL[12], 1));
    part(() => paint(box(64, 8, 36, 13, 6), STEEL, { base: (x, y) => 0.74 - (y - 8) * 0.028 + (x % 6 < 2 && x > 69 && x < 96 ? -0.2 : 0), bevel: 4 }), "#2a2848", true);
    // 胴
    part(() => scan(pail, (x, y) => {
      const k = Math.max(0, Math.min(1, (y - TOP) / 71)), w = 54 - 12 * k, u = (x + 0.5 - CX) / w;
      const bow = Math.sqrt(Math.max(0, 1 - u * u));
      let l = 0.64 - 0.28 * u - 0.24 * u * u * u * u + (Math.abs(u + 0.55) < 0.08 ? 0.24 : 0) + (u > 0.86 ? 0.12 : 0);
      for (const yy of [98, 131]) {
        const h = y - yy - bow * (yy < 120 ? 15 : 13);
        if (h >= -3 && h < 0) l += 0.2;
        else if (h >= 0 && h < 3) l -= 0.18;
      }
      if (y < TOP + 22 + bow * 4 && y - TOP < bow * 18 + 5) l -= 0.14;
      dot(x, y, tone(BLUE, l, x, y));
    }), "#06103c");
    // 縁と内側
    part(() => paint(oval(CX, TOP, 58, 21), BLUE, { base: (x, y) => 0.7 + (y - TOP) * 0.005 - (x - CX) * 0.002, bevel: 4, amp: 0.4 }), "#06103c", true);
    part(() => scan(oval(CX, TOP, 51, 16), (x, y) => dot(x, y, tone(BLUE, 0.2 + (y - TOP) * 0.012 + (x - CX) * 0.001, x, y))), "#06103c");
  });

  function water(t) {
    const ph = t / 48 * TAU;
    scan(oval(CX, TOP + 3, 49, 13.4), (x, y) => {
      if (oval(CX, TOP, 51, 16).d(x + 0.5, y + 0.5) > 0) return;
      const r = Math.hypot((x - CX) / 49, (y - TOP - 3) / 13.4);
      const s = Math.sin(r * 15 - ph * 3) + Math.sin(x * 0.18 + y * 0.35 + ph * 2);
      dot(x, y, s > 1.15 ? WHITE : tone(FOAM, 0.42 + s * 0.14, x, y));
    });
  }
  const suds = [[50, 68, 7], [60, 62, 9], [73, 66, 8], [86, 60, 10], [101, 64, 9], [113, 69, 7], [94, 71, 6], [78, 74, 5.5], [108, 76, 4.5], [66, 74, 4.5], [121, 72, 4], [42, 72, 4.5]];
  function foam(t) {
    const ph = t / 24 * TAU;
    for (let i = 0; i < suds.length; i++) {
      const [x, y, r] = suds[i], dy = Math.round(Math.sin(ph + i * 1.9) * 1.4), rr = r + Math.sin(ph + i * 1.9 + 1.5) * 0.5;
      part(() => {
        ball(x, y + dy, rr, rr * 0.86, FOAM);
        dot(x - rr * 0.4, y + dy - rr * 0.4, WHITE); dot(x - rr * 0.4 + 1, y + dy - rr * 0.4, WHITE);
      }, "#4c7cbc", true);
    }
  }
  const rag = still(() => {
    part(() => paint(poly([[36, 66], [52, 69], [67, 78], [70, 86], [68, 100], [70, 114], [60, 110], [53, 122], [45, 112], [34, 116], [32, 98], [29, 82], [30, 72]]), YEL, {
      base: (x, y) => 0.7 - (y - 66) * 0.002 + Math.sin((x - y * 0.16) * 0.36) * 0.17 - (y > 84 && y < 88 ? 0.16 : 0),
      bevel: 4,
      tex: (x, y) => (x % 5 === 0 || y % 5 === 0 ? -0.1 : (x % 5 === 2 && y % 5 === 2 ? 0.1 : 0))
    }), "#6c3808", true);
    part(() => paint(poly([[31, 73], [40, 66], [54, 69], [68, 79], [69, 86], [54, 82], [42, 80], [31, 84]]), YEL, {
      base: (x, y) => 0.88 - (y - 66) * 0.018, bevel: 4,
      tex: (x, y) => ((x + y) % 4 === 0 ? -0.08 : 0)
    }), "#6c3808", true);
    part(() => {
      path(spline([[34, 112], [45, 108], [53, 117], [60, 106], [68, 110]]), YEL[4], 1);
      path(spline([[42, 85], [44, 98], [41, 110]]), YEL[5], 2);
      path(spline([[57, 85], [60, 96], [58, 105]]), YEL[5], 2);
      path(spline([[49, 87], [51, 100], [50, 114]]), YEL[14], 1);
    });
  });
  const ears = still(() => {
    for (const x of [27, 137]) part(() => {
      ball(x, 68, 6, 7, BLUE);
      ball(x, 68, 2.4, 2.4, STEEL);
    }, "#06103c", true);
  });

  function scene(t) {
    fb.set(back);
    part(() => water(t));
    foam(t);
    for (let i = 0; i < N; i++) if (ears[i]) fb[i] = ears[i];
    const sway = Math.sin(t / 48 * TAU * 2);
    // 雑巾の端が揺れる
    for (let y = 56; y <= 128; y++) {
      const e = Math.round(sway * 3.6 * Math.pow(Math.max(0, (y - 82) / 40), 1.3));
      for (let x = 24; x <= 76; x++) if (rag[y * S + x]) fb[y * S + x + e] = rag[y * S + x];
    }
  }
  function bubble(t, off, x, y, size) {
    const p = (t + off) % 48, by = y - p * 0.55, wx = x + Math.sin(p / 48 * TAU * 2 + off) * 2.5;
    const r = Math.min(size, 2 + p * 0.25);
    if (p < 40) {
      part(() => {
        scan(oval(wx, by, r, r), (i, j, d) => {
          const lx = i + 0.5 - wx, ly = j + 0.5 - by;
          if (d > -1.8) dot(i, j, FOAM[3]);
          else if (lx + ly < -r * 0.4) dot(i, j, FOAM[9]);
          else if ((i + j) & 1) dot(i, j, FOAM[6]);
        });
        dot(wx - r * 0.4, by - r * 0.4, WHITE);
      }, "#2c6cb4");
    } else {
      const d = p - 37;
      part(() => { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(wx + a * d, by + b * d, WHITE); }, "#2c6cb4");
    }
  }
  function effects(t) {
    bubble(t, 0, 58, 50, 5);
    bubble(t, 16, 103, 46, 6);
    bubble(t, 32, 82, 44, 4);
    bubble(t, 25, 144, 56, 5);
    bubble(t, 40, 19, 52, 4);
    twinkle(t, 8, 122, 100, 7, "#a8e4ff", "#175cc8");
    twinkle(t, 28, 146, 30, 5, "#a8e4ff", "#175cc8");
    twinkle(t, 38, 22, 134, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_bucket_blue_hi;
},
function(){
const daily_spray_bottle_hi = (() => {
  // 霧吹きスプレー瓶　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = rgb("#ffffff"), SHADOW = rgb("#2a1a46");
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色を補間して多段階の階調にする
  function ramp(list) {
    const src = list.split(" ").map(rgb), res = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) res.push(mix(src[i], src[i + 1], k / 3));
    res.push(src[src.length - 1]);
    return res;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1;
    const i = Math.floor(t * n + 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 27);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  // 形は「外側で正になる距離」と外接範囲で表す
  function box(x, y, w, h, r = 0) {
    const cx = x + w / 2, cy = y + h / 2, hx = w / 2 - r, hy = h / 2 - r;
    return { b: [x, y, x + w, y + h], d: (px, py) => {
      const qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function oval(cx, cy, rx, ry = rx, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { b: [cx - m, cy - m, cx + m, cy + m], d: (px, py) => {
      const dx = px - cx, dy = py - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * Math.min(rx, ry);
    } };
  }
  function tube(pts, r0, r1 = r0) {
    const m = Math.max(r0, r1), n = pts.length - 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return { b: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (px, py) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay;
        let k = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const d = Math.hypot(px - ax - dx * k, py - ay - dy * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (d < best) best = d;
      }
      return best;
    } };
  }
  function poly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (px, py) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        let k = ((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        best = Math.min(best, Math.hypot(px - xi - dx * k, py - yi - dy * k));
        if ((yi > py) !== (p[j][1] > py) && px < dx * (py - yi) / dy + xi) inside = !inside;
      }
      return inside ? -best : best;
    } };
  }
  function scan(s, fn) {
    const b = s.b;
    for (let y = Math.floor(b[1]) - 1; y <= b[3] + 1; y++) {
      for (let x = Math.floor(b[0]) - 1; x <= b[2] + 1; x++) {
        const v = s.d(x + 0.5, y + 0.5);
        if (v <= 0) fn(x, y, v);
      }
    }
  }
  function fill(s, c) { scan(s, (x, y) => dot(x, y, c)); }
  // 立体塗り：縁から bevel 画素は左上を明るく、右下を暗くする
  function paint(s, r, o = {}) {
    const base = o.base === undefined ? 0.58 : o.base;
    const bv = o.bevel === undefined ? 7 : o.bevel, amp = o.amp === undefined ? 0.34 : o.amp;
    scan(s, (x, y, v) => {
      let t = typeof base === "function" ? base(x, y) : base;
      if (bv && v > -bv) {
        const px = x + 0.5, py = y + 0.5;
        const nx = s.d(px + 0.7, py) - s.d(px - 0.7, py), ny = s.d(px, py + 0.7) - s.d(px, py - 0.7);
        t += (-0.55 * nx - 0.83 * ny) / (Math.hypot(nx, ny) || 1) * (1 + v / bv) * amp;
      }
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  // 球の陰影
  function ball(cx, cy, rx, ry, r, o = {}) {
    scan(oval(cx, cy, rx, ry), (x, y) => {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = -0.45 * u - 0.6 * v + 0.66 * z;
      let t = 0.16 + 0.72 * Math.max(0, l) + (l > 0.93 ? (l - 0.93) * 5 : 0) + (v > 0.6 && z < 0.55 ? 0.08 : 0);
      if (o.tex) t += o.tex(x, y);
      dot(x, y, tone(r, t, x, y));
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps = 6) {
    const res = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 部品を別の板に描き、輪郭と下への落ち影を付けて重ねる
  function part(draw, edge = 0, shade = false) {
    const keep = g;
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = keep;
    if (bx1 < bx0) return;
    const ink = edge ? rgb(edge) : 0, air = g === screen, ex = shade ? 3 : 1;
    for (let y = by0 - 1; y <= by1 + ex; y++) {
      for (let x = bx0 - 1; x <= bx1 + ex; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (ink && (g[i] || air) && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) g[i] = ink;
        else if (shade && g[i] && (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1])) g[i] = mix(g[i], SHADOW, 0.3);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(draw) {
    const keep = g, buf = new Uint32Array(N);
    g = buf; draw(); g = keep;
    return buf;
  }
  function spark(x, y, r, glow = "#ffe45c", edge = "#a4641c") {
    if (r < 1) return;
    const c = rgb(glow);
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) <= r * 0.5 ? WHITE : c;
        dot(x + k, y, col); dot(x, y + k, col);
      }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, c);
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a / 2, y + b / 2, WHITE);
    }, edge);
  }
  function twinkle(t, at, x, y, size, glow, edge) {
    const k = (t - at + 48) % 48;
    if (k < 14) spark(x, y, Math.round(size * Math.sin(Math.PI * (k + 0.5) / 14)), glow, edge);
  }
  function flush() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        if (n) c = (0xff000000 | ((34 + (n >> 16 & 255) * 0.2) << 16) | ((12 + (n >> 8 & 255) * 0.13) << 8) | (24 + (n & 255) * 0.2)) >>> 0;
      }
      screen[i] = c;
    }
  }

  const CLEAR = ramp("#1c5c94 #3488bc #5cb4dc #8cd8f0 #bcf0fc #e4fcff #ffffff");
  const WATER = ramp("#0c4c90 #1474bc #24a0dc #4cc8f0 #94e8fc");
  const TEAL = ramp("#08384c #0c6474 #1494a0 #2cc4c4 #6ce8dc #c0fcf0");
  const WH = ramp("#6d709a #969cbe #bcc3dc #d9deef #eef1fa #fbfcff #ffffff");
  const LEAF = ramp("#1c5c3a #2f9048 #5cc456 #a8ec74 #e0ffc0");

  const flask = poly(spline([[96, 66], [113, 66], [117, 74], [130, 84], [137, 96], [137, 122], [137, 142], [131, 150], [106, 151], [82, 150], [75, 142], [75, 120], [75, 96], [81, 85], [92, 74], [96, 66]], 3));
  const cells = [];
  scan(flask, (x, y, d) => cells.push([x, y, (x - 106) / 31, d > -2.6]));

  function body(t) {
    const ph = t / 48 * TAU * 2;
    const shot = t % 24 < 14 ? Math.sin((t % 24) / 14 * Math.PI) : 0;
    part(() => {
      for (const [x, y, u, rim] of cells) {
        const level = 99 + Math.sin(x * 0.16 + ph) * (1.2 + shot * 1.8) + u * shot * 2;
        let l, r = CLEAR;
        if (y < level) l = 0.76 - u * 0.16;
        else if (y < level + 3) { r = WATER; l = 0.96; }
        else { r = WATER; l = 0.64 - u * 0.26 - (y - 100) * 0.003; }
        if (rim) { r = CLEAR; l = u < 0 ? 0.86 : 0.24; }
        else if (u > 0.66 && u < 0.8) l += 0.18;
        dot(x, y, tone(r, l, x, y));
      }
    }, "#082c54");
    // 吸い上げ管
    part(() => {
      const p = spline([[105, 68], [104, 95], [102, 120], [94, 144]], 10);
      path(p, CLEAR[15], 2);
      path(p.map(([x, y]) => [x + 2, y]), WATER[5], 1);
    });
    part(() => {
      path(spline([[84, 90], [80, 100], [80, 128], [82, 142]]), WHITE, 3);
      path(spline([[87, 85], [92, 80]]), WHITE, 2);
      line(131, 100, 131, 118, CLEAR[13], 2);
    });
    // 泡粒
    for (let k = 0; k < 6; k++) {
      const p = (t + k * 8) % 48, x = 86 + (k * 17) % 42, y = 145 - p * 0.9;
      if (y > 103) part(() => { dot(x, y, WHITE); dot(x + 1, y, CLEAR[12]); dot(x, y + 1, CLEAR[12]); if (k % 2) dot(x + 1, y + 1, CLEAR[12]); });
    }
  }
  const label = still(() => {
    part(() => paint(box(88, 108, 40, 33, 10), WH, { base: (x, y) => 0.86 - (x - 88) * 0.005 - (y - 108) * 0.002, bevel: 6, amp: 0.22 }), "#0c4c90", true);
    part(() => {
      paint(poly(spline([[97, 133], [97, 121], [105, 115], [119, 113], [118, 126], [111, 134], [102, 135], [97, 133]], 4)), LEAF, { base: (x, y) => 0.72 - (x - 97 + y - 113) * 0.008, bevel: 4 });
      path(spline([[95, 137], [101, 130], [108, 124], [115, 117]]), LEAF[12], 1);
      for (const [a, b] of [[[104, 127], [104, 121]], [[109, 123], [115, 123]], [[103, 128], [109, 130]]]) line(a[0], a[1], b[0], b[1], LEAF[11]);
    }, "#1c5c3a");
  });
  const head = still(() => {
    part(() => paint(box(91, 55, 27, 15, 4), TEAL, { base: x => 0.66 - (x - 104) * 0.018 + (x % 5 < 2 ? -0.2 : 0.04), bevel: 3 }), "#04242c", true);
    part(() => paint(poly(spline([[60, 22], [82, 17], [108, 14], [122, 21], [127, 34], [124, 46], [115, 57], [94, 57], [91, 44], [76, 39], [60, 39], [60, 22]], 3)), TEAL, {
      base: (x, y) => 0.74 - (y - 14) * 0.009 - (x - 60) * 0.0012, bevel: 8, amp: 0.34
    }), "#04242c", true);
    part(() => {
      path(spline([[66, 25], [90, 20], [108, 19], [117, 24]]), TEAL[15], 2);
      path(spline([[96, 33], [108, 31], [120, 35]]), TEAL[5], 2);
    });
    part(() => paint(box(47, 20, 15, 23, 3), WH, { base: (x, y) => 0.86 - (y - 20) * 0.018 + (x % 4 === 0 ? -0.16 : 0), bevel: 3 }), "#34345a", true);
    part(() => paint(box(43, 25, 6, 13, 2), TEAL, { base: 0.5, bevel: 2 }), "#04242c", true);
  });

  const poses = new Map();
  function trigger(pull) {
    const key = Math.round(pull * 12);
    let pose = poses.get(key);
    if (!pose) {
      const dx = key / 12 * 7;
      const buf = still(() => {
        part(() => paint(tube(spline([[93, 52], [84 + dx * 0.35, 63], [74 + dx * 0.8, 73], [68 + dx, 86]], 4), 5, 3.4), TEAL, {
          base: 0.64, bevel: 4, amp: 0.42
        }), "#04242c", true);
      });
      pose = [];
      for (let i = 0; i < N; i++) if (buf[i]) pose.push(i, buf[i]);
      poses.set(key, pose);
    }
    for (let i = 0; i < pose.length; i += 2) g[pose[i]] = pose[i + 1];
  }
  function scene(t) {
    fb.fill(0);
    const k = t % 24;
    const pull = k < 4 ? k / 4 : k < 11 ? 1 : k < 17 ? 1 - (k - 11) / 6 : 0;
    body(t);
    for (let i = 0; i < N; i++) if (label[i]) fb[i] = label[i];
    trigger(pull);
    for (let i = 0; i < N; i++) if (head[i]) fb[i] = head[i];
    part(() => ball(96, 50, 4.6, 4.6, WH), "#34345a", true);
    // 全体を右へ寄せて霧の広がる場所を空ける
    for (let y = 0; y < S; y++) {
      const o = y * S;
      for (let x = S - 1; x >= 0; x--) fb[o + x] = x >= 9 ? fb[o + x - 9] : 0;
    }
  }
  function effects(t) {
    // 霧
    for (const start of [3, 27]) {
      const age = (t - start + 48) % 48;
      if (age > 23) continue;
      // 噴き出し口の勢い線
      if (age < 7) {
        part(() => {
          for (const ang of [-0.5, 0, 0.5]) line(50 - Math.cos(ang) * (2 + age * 2), 31 + Math.sin(ang) * (2 + age * 2), 50 - Math.cos(ang) * (9 + age * 2.4), 31 + Math.sin(ang) * (9 + age * 2.4), WHITE);
        }, "#4c94cc");
      }
      // 広がりながら薄まる細かな霧
      part(() => {
        for (let i = 0; i < 70; i++) {
          const born = i % 11, p = age - born;
          if (p < 1 || p > 17) continue;
          const ang = (hash(i, start) - 0.5) * 1.3;
          const dist = 2 + (1 - Math.exp(-p * 0.17)) * (17 + hash(i, 9) * 23);
          const x = Math.round(50 - Math.cos(ang) * dist), y = Math.round(31 + Math.sin(ang) * dist + p * p * 0.05);
          if (p > 4 && p < 10 && i % 6 === 0) { fill(box(x - 1, y - 1, 3, 3), FOAM_W); dot(x - 1, y - 1, WHITE); }
          else if (p > 2 && (p < 11 || i % 2)) { dot(x, y, WHITE); dot(x + 1, y, FOAM_W); dot(x, y + 1, FOAM_W); }
          else dot(x, y, FOAM_W);
        }
      }, "#5ca4d8");
    }
    twinkle(t, 6, 144, 66, 5, "#c0f4ff", "#1c5c94");
    twinkle(t, 18, 40, 108, 8);
    twinkle(t, 32, 61, 138, 5, "#c0f4ff", "#1c5c94");
    twinkle(t, 42, 70, 14, 5, "#c0f4ff", "#1c5c94");
  }
  const FOAM_W = rgb("#dcf6ff");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g = fb;
    scene(t);
    flush();
    g = screen;
    effects(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_spray_bottle_hi;
}
]);
