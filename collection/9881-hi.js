window.pixelBatch("9881-hi",[
function(){
const furn_curtain_blue_hi = (() => {
  // 水色の窓カーテン　12fps・48コマ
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

  const BLUE = ramp("#34487e #4a6aa6 #6792c8 #86b8e4 #a8d6f4 #cbebfd #eefaff");
  const ROD = ramp("#75789c #a9aeca #d6dbec #f3f5fc #ffffff");
  const GOLD = ramp("#7c3f14 #b56c1a #e3a32c #ffd45c #fff4bc");

  const weave = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = i % S, y = i / S | 0;
    weave[i] = ((x + y * 2) % 5 === 0 ? -0.04 : 0) + (noise(x * 0.7, y * 0.14) - 0.5) * 0.07;
  }
  function drape(t, side, from, to) {
    const ph = t / 48 * TAU, wind = Math.sin(ph + (side > 0 ? 1.7 : 0));
    for (let y = from; y <= to; y++) {
      let inner, outer;
      if (y < 95) {
        const k = (y - 29) / 66;
        inner = 2 + 40 * Math.pow(k, 1.9);
        outer = 62 - 6 * Math.pow(k, 2.5);
      } else {
        const k = Math.min(1, (y - 95) / 50);
        inner = 42 - 25 * Math.sin(k * 1.5);
        outer = 56 + 7.5 * Math.sin(k * 1.4);
      }
      const k = y < 97 ? 0 : (y - 97) / 54;
      const dx = Math.round(wind * 5 * k * k);
      const a = 82 - outer, b = 82 - inner;
      for (let x = Math.round(a); x <= Math.round(b); x++) {
        const u = (x - a) / Math.max(1, b - a);
        const hem = 144 + 3.4 * Math.sin(u * 16 - ph * 2 + (side > 0 ? 2 : 0)) + 1.6 * Math.sin(u * 5 + ph);
        if (y > hem) continue;
        const flow = y < 95 ? 0 : wind * k * 2.4;
        const fold = Math.sin(u * 27 + flow + Math.sin(y * 0.045) * 0.5);
        let l = 0.6 + 0.22 * fold + 0.07 * Math.sin(u * 63 + y * 0.025 + flow) - 0.1 * (side < 0 ? u : 1 - u);
        if (y < 42) l -= (42 - y) * 0.014;
        if (Math.abs(y - 94) < 10) l -= 0.2 * (1 - Math.abs(y - 94) / 10);
        if (y > hem - 9) l += y > hem - 3 ? 0.16 : y > hem - 5 ? -0.18 : 0.04;
        const row = Math.floor((y - 31) / 13), ox = (x + row * 7 + 196) % 14, oy = (y - 31) % 13;
        if (oy > 4 && oy < 8 && ox > 4 && ox < 8 && (oy === 6 || ox === 6)) l += 0.2;
        l += weave[y * S + x];
        dot((side < 0 ? x : 164 - x) + dx, y, tone(BLUE, l, x, y));
      }
    }
  }
  function tieback(t, side) {
    const m = x => side < 0 ? x : 164 - x;
    const sway = Math.sin(t / 48 * TAU * 2 + (side > 0 ? 1 : 0)) * 2.2;
    part(() => {
      for (let y = 101; y <= 120; y++) {
        const k = (y - 101) / 19, cx = m(26) + sway * k, w = 2.5 + 3.2 * k;
        for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
          if (y > 117 && (x & 1)) continue;
          dot(x, y, tone(GOLD, 0.62 + ((x & 1) ? 0.18 : -0.12) - (x - cx) * 0.06, x, y));
        }
      }
      line(m(26) - 3, 103, m(26) + 3, 103, GOLD[1]);
    }, "#5c2c14", true);
    part(() => ball(m(26), 97, 5, 5, GOLD), "#5c2c14", true);
  }
  const rail = still(() => {
    part(() => paint(box(16, 18, 132, 8, 4), ROD, { base: (x, y) => 0.95 - (y - 18) * 0.085, bevel: 2 }), "#4c4a72", true);
    for (const x of [20, 144]) {
      part(() => ball(x, 22, 7.5, 7.5, ROD), "#4c4a72", true);
      part(() => paint(box(x < 80 ? 25 : 134, 16, 5, 12, 2), GOLD, { base: 0.6, bevel: 2 }), "#5c2c14");
      part(() => ball(x, 13, 2.4, 2.4, GOLD), "#5c2c14");
    }
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
      const cx = side < 0 ? 30 + i * 12 : 134 - i * 12;
      part(() => {
        paint(box(cx - 3, 16, 6, 14, 3), GOLD, { base: 0.6, bevel: 2, amp: 0.4 });
        scan(box(cx - 1, 19, 2, 7, 1), (px, py) => dot(px, py, tone(ROD, 0.9 - (py - 19) * 0.1, px, py)));
      }, "#5c2c14");
      part(() => ball(cx, 31, 2.5, 3, BLUE), "#2d3c70");
    }
  });

  const bands = [-1, 1].map(side => still(() => {
    const m = x => side < 0 ? x : 164 - x;
    part(() => paint(tube(spline([[m(24), 89], [m(31), 97], [m(42), 96]]), 3.6), GOLD, {
      base: (x, y) => 0.62 + ((x + y * side + 164) % 5 < 2 ? 0.16 : -0.08), bevel: 3, amp: 0.3
    }), "#5c2c14");
  }));

  // 束ねより上は風で動かないので一度だけ描く
  const upper = still(() => { drape(0, -1, 29, 96); drape(0, 1, 29, 96); });
  function scene(t) {
    fb.set(upper);
    drape(t, -1, 97, 151);
    drape(t, 1, 97, 151);
    for (let i = 0; i < N; i++) if (rail[i]) fb[i] = rail[i];
    for (const band of bands) for (let i = 80 * S; i < 106 * S; i++) if (band[i]) fb[i] = band[i];
    tieback(t, -1); tieback(t, 1);
  }
  function effects(t) {
    twinkle(t, 4, 82, 52, 5, "#bfe8ff", "#4a6aa6");
    twinkle(t, 20, 74, 110, 4, "#bfe8ff", "#4a6aa6");
    twinkle(t, 34, 92, 134, 4, "#bfe8ff", "#4a6aa6");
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
return furn_curtain_blue_hi;
},
function(){
const furn_wall_mirror_round_hi = (() => {
  // 丸い壁掛け鏡　12fps・48コマ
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

  const GOLD = ramp("#5e2c12 #8f4e14 #c47f1e #eab234 #ffda64 #fff2ae #fffdec");
  const GLASS = ramp("#4d6d9c #6d93bd #8fb6d8 #b2d5ea #d3ecf7 #eefbff");
  const STRAP = ramp("#3c1c22 #66342c #8f5236 #b87849");
  const CX = 82, CY = 91;

  function ring() {
    scan(oval(CX, CY, 61, 61), (x, y) => {
      const dx = x + 0.5 - CX, dy = y + 0.5 - CY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (r < 49) return;
      const v = Math.max(-1, Math.min(1, (r - 55) / 6)), nz = Math.sqrt(1 - v * v);
      const l = -0.5 * Math.cos(a) * v - 0.66 * Math.sin(a) * v + 0.56 * nz;
      let tv = 0.12 + 0.68 * Math.max(0, l) + (l > 0.86 ? (l - 0.86) * 2.6 : 0);
      if (Math.abs(r - 55) < 2.4) tv += Math.sin(a * 44 + r * 1.1) * 0.13;
      if (v > 0.55 && l < 0.2) tv += 0.16;
      dot(x, y, tone(GOLD, tv, x, y));
    });
  }
  const glassShape = oval(CX, CY, 49, 49);
  const base = still(() => {
    part(() => {
      paint(tube([[51, 44], [82, 15]], 2.6), STRAP, { base: (x, y) => 0.55 + ((x + y) % 6 < 2 ? 0.14 : 0), bevel: 2 });
      paint(tube([[113, 44], [82, 15]], 2.6), STRAP, { base: (x, y) => 0.45 + ((x - y + 164) % 6 < 2 ? 0.14 : 0), bevel: 2 });
    }, "#2a121c");
    part(() => ball(82, 14, 6, 6, GOLD), "#4a1e12", true);
    part(ring, "#4a1e12");
    part(() => {
      scan(glassShape, (x, y) => {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy) / 49;
        let tv = 0.72 - (dx * 0.5 + dy * 0.8) / 150;
        if (dy > 18 + 7 * Math.sin((dx + 40) / 17)) tv -= 0.2;
        if (dy > 31 + 3 * Math.sin(dx / 6)) tv -= 0.1;
        if (r > 0.9 && dx + dy < 10) tv -= 0.22;
        if (r > 0.92 && dx + dy > 24) tv += 0.16;
        tv += (noise(x * 0.09, y * 0.09) - 0.5) * 0.08;
        dot(x, y, tone(GLASS, tv, x, y));
      });
      // 映り込んだ小さな鉢植え
      paint(poly([[98, 112], [114, 112], [111, 126], [101, 126]]), GLASS, { base: 0.24, bevel: 3 });
      for (const [x, y, a] of [[100, 105, -0.8], [106, 101, -1.55], [113, 106, -2.35], [104, 108, -1.1], [110, 109, -2]]) {
        paint(oval(x, y, 7, 3, -a), GLASS, { base: 0.18, bevel: 2, amp: 0.2 });
      }
      for (const [r, a0, a1, w] of [[41, 3.35, 4.35, 3], [35, 3.5, 3.95, 2], [41, 4.5, 4.65, 3], [43, 0.35, 0.95, 1]]) {
        const p = [];
        for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; p.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]); }
        path(p, WHITE, w);
      }
    });
    part(() => scan(oval(CX, CY, 50.5, 50.5), (x, y) => {
      const r = Math.hypot(x + 0.5 - CX, y + 0.5 - CY);
      if (r >= 48) dot(x, y, tone(GOLD, 0.52 + (x - CX + y - CY) / 190, x, y));
    }), "#6a3414");
    part(() => {
      ball(82, 31, 7, 7, GOLD);
      ball(72, 33, 4, 4, GOLD); ball(92, 33, 4, 4, GOLD);
      ball(65, 36, 2.6, 2.6, GOLD); ball(99, 36, 2.6, 2.6, GOLD);
    }, "#4a1e12", true);
    part(() => ball(82, 147, 5, 5, ramp("#1c4a80 #2d78b8 #55b0e0 #b0e8ff #ffffff")), "#4a1e12", true);
  });
  const glass = maskOf(oval(CX, CY, 48, 48));

  function scene(t) {
    fb.set(base);
    sweep(glass, 40 + ((t + 8) % 48) * 6.2, 8);
  }
  function effects(t) {
    twinkle(t, 2, 40, 53, 7);
    twinkle(t, 18, 132, 118, 5);
    twinkle(t, 30, 101, 70, 5, "#c8f0ff", "#4d6d9c");
    twinkle(t, 38, 33, 118, 4);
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
return furn_wall_mirror_round_hi;
},
function(){
const app_fridge_white_hi = (() => {
  // 白い大型冷蔵庫　12fps・48コマ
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

  const WH = ramp("#6d709a #969cbe #bcc3dc #d9deef #eef1fa #fbfcff #ffffff");
  const STEEL = ramp("#454a6c #71789a #a4abc6 #d3d9ea #ffffff");
  const PAPER = ramp("#c98f2c #eebc48 #ffdd72 #fff0a4 #fffbd8");
  const RED = ramp("#7e1432 #bc2440 #ea4652 #ff7e74 #ffc4b0");
  const PINK = ramp("#a8346c #e25890 #ff86b0 #ffb8cf #ffe4ee");
  const LEAF = ramp("#1c5c3a #2f9048 #5cc456 #a8ec74");
  const SKY = ramp("#3c74c0 #64a8e4 #9cd4f8 #d8f2ff");

  const base = still(() => {
    part(() => paint(poly([[40, 25], [60, 12], [129, 12], [109, 25]]), WH, { base: (x, y) => 0.92 - (y - 12) * 0.008, bevel: 3 }), "#55557e");
    part(() => paint(poly([[108, 25], [130, 12], [130, 131], [108, 144]]), WH, {
      base: (x, y) => 0.46 - (y - 20) * 0.0016 - (x - 108) * 0.004, bevel: 3, amp: 0.2
    }), "#55557e");
    part(() => { for (let i = 0; i < 6; i++) line(114, 112 + i * 4, 124, 106 + i * 4, WH[3], 1); });
    for (const x of [38, 92]) part(() => paint(box(x, 142, 14, 9, 2), STEEL, { base: 0.25, bevel: 3 }), "#2a2440");
    part(() => paint(box(118, 130, 9, 9, 2), STEEL, { base: 0.18, bevel: 3 }), "#2a2440");
    part(() => paint(box(34, 23, 76, 123, 6), STEEL, { base: 0.4, bevel: 3 }), "#3c3a62");
    for (const [y, h] of [[25, 62], [90, 24], [117, 27]]) {
      part(() => paint(box(36, y, 72, h, 5), WH, {
        base: (x, py) => 0.8 - (x - 36) * 0.0028 - (py - y) * 0.0012 + (x > 44 && x < 50 ? 0.14 : 0), bevel: 5, amp: 0.26
      }), "#6a6a94");
    }
    // 取っ手
    part(() => {
      paint(box(95, 46, 9, 5, 2), STEEL, { base: 0.4, bevel: 2 });
      paint(box(95, 76, 9, 5, 2), STEEL, { base: 0.4, bevel: 2 });
      paint(box(97, 43, 7, 41, 3), STEEL, { base: x => 0.95 - (x - 97) * 0.11, bevel: 2 });
    }, "#34345a", true);
    for (const y of [95, 122]) part(() => {
      paint(box(52, y, 40, 7, 3), STEEL, { base: (x, py) => 0.95 - (py - y) * 0.1, bevel: 2 });
      line(56, y + 8, 88, y + 8, WH[3]);
    }, "#34345a", true);
    // 温度表示
    part(() => paint(box(68, 29, 24, 8, 2), ramp("#1c2444 #2c3c66 #46609a"), { base: 0.4, bevel: 2 }), "#8088b0");
    // メモと磁石
    part(() => {
      paint(poly([[42, 44], [68, 41], [71, 72], [45, 75]]), PAPER, { base: (x, y) => 0.78 - (y - 42) * 0.004, bevel: 3 });
      for (let i = 0; i < 4; i++) path([[48, 53 + i * 5], [55, 52 + i * 5], [60, 52.5 + i * 5], [i === 3 ? 58 : 65, 51 + i * 5]], PAPER[1]);
      paint(poly([[65, 68], [71, 68], [71, 72], [66, 72.5]]), PAPER, { base: 0.35, bevel: 1 });
    }, "#8a5c28", true);
    part(() => ball(55, 44, 5.5, 5.5, RED), "#4c0c28", true);
    part(() => {
      paint(box(72, 58, 19, 22, 2), WH, { base: 0.92, bevel: 2 });
      scan(box(74, 60, 15, 15), (x, y) => dot(x, y, tone(SKY, 0.35 + (y - 60) / 22, x, y)));
      scan(oval(78, 77, 9, 7), (x, y) => { if (y < 75) dot(x, y, tone(LEAF, 0.6, x, y)); });
      scan(oval(87, 78, 8, 8), (x, y) => { if (y < 75 && x < 89) dot(x, y, tone(LEAF, 0.4, x, y)); });
      ball(84, 65, 2.6, 2.6, PAPER);
    }, "#5c5c86", true);
    part(() => ball(82, 59, 3.6, 3.6, SKY), "#1c3c74", true);
    part(() => {
      paint(oval(76, 45, 5.5, 5.5), PINK, { base: 0.6, bevel: 3 });
      paint(oval(84, 45, 5.5, 5.5), PINK, { base: 0.55, bevel: 3 });
      paint(poly([[70.5, 47], [89.5, 47], [80, 56]]), PINK, { base: 0.5, bevel: 3 });
      dot(73, 43, WHITE); dot(74, 42, WHITE);
    }, "#7a1c50", true);
    part(() => {
      ball(52, 80, 6.5, 5.5, LEAF);
      ball(48.5, 75.5, 2.6, 2.6, LEAF); ball(55.5, 75.5, 2.6, 2.6, LEAF);
      dot(48, 75, rgb("#251728")); dot(56, 75, rgb("#251728"));
      line(50, 82, 54, 82, rgb("#14402c"));
    }, "#14402c", true);
  });
  const doors = maskOf(box(36, 25, 72, 62, 5), box(36, 90, 72, 24, 5), box(36, 117, 72, 27, 5));

  function scene(t) {
    fb.set(base);
    sweep(doors, 20 + ((t + 6) % 48) * 5.4, 7);
    for (let i = 0; i < 4; i++) {
      const on = i <= Math.floor(t / 12);
      for (let k = 0; k < 4; k++) fb[(32 + (k >> 1)) * S + 71 + i * 5 + (k & 1)] = rgb(on ? "#7ef4ff" : "#4a6490");
    }
  }
  function effects(t) {
    twinkle(t, 3, 42, 31, 6, "#c4ecff", "#5c6ca8");
    twinkle(t, 19, 104, 92, 6, "#c4ecff", "#5c6ca8");
    twinkle(t, 31, 26, 104, 5, "#c4ecff", "#5c6ca8");
    twinkle(t, 40, 142, 30, 5, "#c4ecff", "#5c6ca8");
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
return app_fridge_white_hi;
},
function(){
const app_washer_top_hi = (() => {
  // 縦型洗濯機　12fps・48コマ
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

  const WH = ramp("#6d709a #969cbe #bcc3dc #d9deef #eef1fa #fbfcff #ffffff");
  const STEEL = ramp("#454a6c #71789a #a4abc6 #d3d9ea #ffffff");
  const SEA = ramp("#123c7c #1c5cac #2c86d4 #48b0ec #86d8fa #c4f2ff #ffffff");
  const NAVY = ramp("#101830 #1c2a4c #30467a");
  const LX = 82, LY = 58;

  const base = still(() => {
    part(() => {
      paint(tube(spline([[133, 112], [145, 118], [146, 132], [142, 142], [147, 148]]), 4), STEEL, {
        base: (x, y) => 0.5 + (y % 4 < 2 ? 0.16 : -0.1), bevel: 4, amp: 0.3
      });
    }, "#2a2848");
    part(() => paint(box(34, 11, 96, 30, 11), WH, { base: (x, y) => 0.9 - (y - 11) * 0.01 - (x - 34) * 0.0016, bevel: 7 }), "#4c4c78");
    part(() => paint(poly([[36, 35], [128, 35], [139, 82], [25, 82]]), WH, {
      base: (x, y) => 0.74 + (y - 35) * 0.003 - (x - 25) * 0.0016, bevel: 4, amp: 0.26
    }), "#55557e");
    part(() => paint(box(25, 80, 114, 67, 10), WH, {
      base: (x, y) => 0.76 - (x - 25) * 0.003 - (y - 80) * 0.0022 + (x > 34 && x < 42 ? 0.13 : 0), bevel: 9, amp: 0.34
    }), "#55557e");
    part(() => {
      scan(box(27, 92, 110, 6), (x, y) => dot(x, y, tone(SEA, y < 94 ? 0.72 : 0.5 - (x - 27) * 0.001, x, y)));
      line(27, 101, 136, 101, SEA[14]);
    });
    part(() => ball(82, 118, 13, 13, STEEL), "#5c6090");
    part(() => {
      ball(82, 118, 8, 8, SEA);
      paint(poly([[82, 110], [86, 118], [78, 118]]), SEA, { base: 0.86, bevel: 2 });
    }, "#1c3c74");
    for (let i = 0; i < 5; i++) part(() => paint(box(36 + i * 6, 130, 3, 10, 1.5), STEEL, { base: 0.3, bevel: 1 }));
    part(() => paint(box(108, 132, 20, 7, 3), STEEL, { base: 0.6, bevel: 3 }), "#5c6090");
    for (const x of [34, 110]) part(() => paint(box(x, 145, 20, 7, 2), STEEL, { base: 0.2, bevel: 2 }), "#2a2440");
    // 操作パネル
    part(() => paint(box(44, 17, 34, 13, 3), NAVY, { base: 0.4, bevel: 2 }), "#8088b0");
    const keys = [["#a8346c #e25890 #ff86b0 #ffd4e4", 87], ["#1c5cac #2c86d4 #48b0ec #c4f2ff", 99], ["#b8741c #eeb02c #ffd850 #fff4b8", 111]];
    for (const [c, x] of keys) part(() => ball(x, 23, 4.6, 4.6, ramp(c)), "#4c4c78", true);
    part(() => ball(122, 23, 3, 3, STEEL), "#4c4c78");
    part(() => paint(box(44, 32, 76, 3, 1), STEEL, { base: 0.7, bevel: 1 }));
    part(() => paint(oval(LX, LY, 52, 22), STEEL, { base: (x, y) => 0.7 - (y - LY) * 0.004, bevel: 5, amp: 0.4 }), "#3c3a68", true);
  });

  function water(t) {
    const spin = t / 48 * TAU;
    scan(oval(LX, LY, 46, 18), (x, y, d) => {
      const u = (x + 0.5 - LX) / 46, v = (y + 0.5 - LY) / 18, r = Math.hypot(u, v);
      const a = Math.atan2(v, u);
      const s = Math.sin(3 * a + r * 10 - spin * 3) + (noise(u * 8 + Math.cos(spin) * 2, v * 8 + Math.sin(spin) * 2) - 0.5) * 0.9;
      let l = 0.42 + 0.22 * s + r * 0.14;
      if (s > 0.86 && r > 0.18) l = 0.96;
      if (r < 0.2) l -= (0.2 - r) * 1.7;
      if (v < -0.45) l -= (-0.45 - v) * 0.6;
      if (d > -2.5) l = v < 0 ? 0.12 : 0.74;
      dot(x, y, tone(SEA, l, x, y));
    });
  }
  function foam(x, y, r) {
    part(() => {
      scan(oval(x, y, r, r), (i, j) => dot(i, j, (i - x) + (j - y) > r * 0.5 ? SEA[13] : (i - x) + (j - y) < -r * 0.4 ? WHITE : SEA[16]));
    }, "#2c6cb4");
  }

  function scene(t) {
    fb.set(base);
    const spin = t / 48 * TAU;
    part(() => water(t), "#1c4c8c");
    for (let k = 0; k < 11; k++) {
      const a = k * 2.4 + spin, r = 0.28 + hash(k, 3) * 0.55;
      const pop = Math.sin(spin * 2 + k * 1.9);
      foam(Math.round(LX + Math.cos(a) * r * 41), Math.round(LY + Math.sin(a) * r * 15), 1.6 + hash(k, 7) * 2.2 + pop * 0.8);
    }
    // 蓋のガラス反射と取っ手
    part(() => {
      path(spline([[46, 53], [55, 46], [68, 43], [79, 42]]), WHITE, 2);
      line(43, 58, 43, 59, WHITE, 2);
      path(spline([[106, 70], [116, 66], [121, 61]]), SEA[16], 1);
    });
    part(() => paint(box(68, 76, 28, 6, 3), SEA, { base: 0.62, bevel: 3 }), "#1c3c74", true);
    const step = Math.floor(t / 12);
    for (let i = 0; i < 4; i++) {
      part(() => fill(box(48 + i * 7, 21, 4, 5, 1), rgb(i <= step ? "#6cf4d0" : "#3c5880")));
    }
  }
  function bubble(t, off, x, y, size) {
    const k = (t + off) % 24, by = y - Math.round(k * 0.7);
    if (k < 19) {
      const r = Math.min(size, 2 + k * 0.5);
      part(() => {
        scan(oval(x, by, r, r), (i, j, d) => {
          if (d > -1.8) dot(i, j, SEA[14]);
          else if ((i - x) + (j - by) < -r * 0.5) dot(i, j, WHITE);
          else if ((i + j) & 1) dot(i, j, SEA[17]);
        });
        dot(x - r * 0.4, by - r * 0.4, WHITE);
      }, "#2c6cb4");
    } else {
      const d = k - 16;
      part(() => { dot(x - d, by, WHITE); dot(x + d, by, WHITE); dot(x, by - d, WHITE); dot(x, by + d, WHITE); }, "#2c6cb4");
    }
  }
  function effects(t) {
    bubble(t, 0, 19, 74, 6);
    bubble(t, 11, 23, 50, 5);
    bubble(t, 17, 147, 72, 5);
    bubble(t, 5, 142, 44, 6);
    twinkle(t, 10, 21, 26, 6, "#a8ecff", "#2c6cb4");
    twinkle(t, 32, 144, 96, 5, "#a8ecff", "#2c6cb4");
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
return app_washer_top_hi;
},
function(){
const app_microwave_black_hi = (() => {
  // 黒い電子レンジ　12fps・48コマ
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

  const BK = ramp("#100e1c #1d1a2e #2d2a42 #444058 #635f7a #8c88a4 #c4c2d8");
  const STEEL = ramp("#3c405c #666c8c #9ba2bd #cfd5e6 #ffffff");
  const GLOW = ramp("#5c1c14 #96330f #cc5a12 #f28a1c #ffb636 #ffdc6c #fff6c0");
  const CHEESE = ramp("#9c3c0c #d07014 #f2a424 #ffd04a #ffec8c #fffbd0");
  const DISH = ramp("#7c7090 #b4a8c0 #e4dce8 #ffffff");
  const LEAF = ramp("#123c20 #22702c #46a836 #92dc54");
  const SHRIMP = ramp("#a02c24 #e2583a #ff8c58 #ffc49c");

  const base = still(() => {
    part(() => paint(poly([[16, 50], [31, 34], [150, 34], [135, 50]]), BK, { base: (x, y) => 0.64 - (x - 16) * 0.0016, bevel: 3 }), "#0c0a16");
    part(() => {
      paint(poly([[134, 50], [150, 34], [150, 112], [134, 128]]), BK, { base: (x, y) => 0.22 - (y - 40) * 0.0008, bevel: 3, amp: 0.2 });
      for (let i = 0; i < 8; i++) line(138, 70 + i * 5, 146, 62 + i * 5, BK[2]);
    }, "#0c0a16");
    for (const x of [21, 113]) part(() => paint(box(x, 127, 17, 9, 3), STEEL, { base: 0.18, bevel: 3 }), "#0c0a16");
    part(() => paint(box(13, 48, 123, 81, 7), BK, {
      base: (x, y) => 0.42 - (y - 48) * 0.0018 - (x - 13) * 0.0009, bevel: 5, amp: 0.38, tex: (x, y) => hash(x, y) > 0.93 ? 0.07 : 0
    }), "#0c0a16");
    part(() => paint(box(19, 55, 88, 67, 7), BK, { base: 0.16, bevel: 4, amp: -0.3 }), "#57536e");
    part(() => paint(box(112, 55, 19, 67, 4), BK, { base: 0.22, bevel: 3 }), "#57536e");
    // 操作部
    part(() => paint(box(114, 58, 15, 14, 2), ramp("#08140f #0f241c #1c3a2c"), { base: 0.45, bevel: 2 }), "#6c688c");
    for (const y of [97, 106]) for (const x of [114, 122]) {
      part(() => paint(box(x, y, 7, 6, 2), STEEL, { base: 0.55, bevel: 3 }), "#0c0a16", true);
    }
    part(() => paint(box(114, 115, 15, 5, 2), SHRIMP, { base: 0.5, bevel: 2 }), "#0c0a16", true);
    part(() => ball(121.5, 85, 8.5, 8.5, STEEL), "#0c0a16", true);
    part(() => {
      paint(box(103, 62, 7, 7, 2), STEEL, { base: 0.4, bevel: 2 });
      paint(box(103, 108, 7, 7, 2), STEEL, { base: 0.4, bevel: 2 });
    }, "#0c0a16");
  });
  const handle = still(() => {
    part(() => paint(box(103, 60, 8, 57, 4), STEEL, { base: x => 0.92 - (x - 103) * 0.1, bevel: 2 }), "#1a172a", true);
  });
  const handleAt = [...handle.keys()].filter(i => handle[i]);

  // 同じ姿勢は一度だけ描いて使い回す
  const kept = new Map();
  function keep(key, draw) {
    let list = kept.get(key);
    if (!list) {
      const buf = still(draw);
      list = [];
      for (let i = 0; i < N; i++) if (buf[i]) list.push(i, buf[i]);
      kept.set(key, list);
    }
    for (let i = 0; i < list.length; i += 2) g[list[i]] = list[i + 1];
  }
  function cavity(pulse) {
    scan(box(25, 61, 74, 55, 4), (x, y, d) => {
      const r = Math.hypot((x - 61) / 48, (y - 88) / 36);
      let l = 0.86 - r * 0.42 + pulse * 0.07;
      if (y > 103) l -= 0.16;
      else if (x % 11 < 1 || y % 11 < 1) l -= 0.05;
      if (y < 68 && Math.abs(x - 62) < 13) l = y < 65 ? 0.98 : l + 0.16;
      if (d > -2) l -= 0.22;
      dot(x, y, tone(GLOW, l, x, y));
    });
  }
  function floret(x, y) {
    paint(box(x - 2, y, 4, 5, 1), LEAF, { base: 0.75, bevel: 1 });
    ball(x - 3, y - 1, 3.4, 3, LEAF); ball(x + 3, y - 1, 3.4, 3, LEAF); ball(x, y - 3, 3.8, 3.4, LEAF);
  }
  function shrimp(x, y) {
    paint(tube([[x - 4, y + 1], [x - 2, y - 2], [x + 2, y - 2], [x + 4, y + 1]], 2.6, 1.6), SHRIMP, { base: (a, b) => (a % 3 === 0 ? 0.42 : 0.66), bevel: 2 });
  }
  // 具と取っ手は一度だけ描いて位置を移して使う
  const sprite = draw => {
    const buf = still(() => part(draw[0], draw[1], true));
    const list = [];
    for (let i = 0; i < N; i++) if (buf[i]) list.push(i - 60 * S - 60, buf[i]);
    return list;
  };
  const blit = (list, x, y) => {
    const o = Math.round(y) * S + Math.round(x);
    for (let i = 0; i < list.length; i += 2) g[list[i] + o] = list[i + 1];
  };
  const SHRIMP_BIT = sprite([() => shrimp(60, 60), "#6c1c14"]);
  const FLORET_BIT = sprite([() => floret(60, 60), "#0c3018"]);
  function meal(t) {
    const spin = t / 48 * TAU;
    // 回る皿
    part(() => {
      paint(oval(62, 108, 33, 7), ramp("#a8601c #e09838 #ffd078 #fff2c0"), { base: 0.5, bevel: 2, amp: 0.5 });
      for (let k = 0; k < 6; k++) {
        const a = spin + k * TAU / 6;
        const x = 62 + Math.cos(a) * 29, y = 108 + Math.sin(a) * 5.4;
        line(x - 1, y, x + 1, y, WHITE);
      }
    }, "#7c3410");
    const knobs = [0, Math.PI].map(o => [62 + Math.cos(spin + o) * 27, 95 + Math.sin(spin + o) * 7]);
    const knob = ([x, y]) => part(() => ball(x, y + 1, 5, 3.6, DISH), "#5c2c3c", true);
    for (const k of knobs) if (k[1] < 95) knob(k);
    keep('dish', () => {
    part(() => paint(poly([[38, 95], [86, 95], [81, 106], [73, 109], [51, 109], [43, 106]]), DISH, {
      base: x => 0.86 - (x - 38) * 0.008, bevel: 4
    }), "#5c2c3c", true);
    part(() => paint(oval(62, 95, 25, 9), DISH, { base: 0.82, bevel: 3, amp: 0.4 }), "#5c2c3c");
    });
    part(() => scan(oval(62, 94.5, 21, 7), (x, y) => {
      const n = noise((x - 62) * 0.22 + Math.cos(spin) * 1.5, (y - 95) * 0.5 + Math.sin(spin) * 1.5);
      dot(x, y, tone(CHEESE, 0.66 - (y - 95) * 0.03 + (n - 0.5) * 0.8, x, y));
    }), "#a85414");
    const food = [];
    for (let k = 0; k < 5; k++) {
      const a = spin + k * TAU / 5;
      food.push([62 + Math.cos(a) * 13, 92 + Math.sin(a) * 4, k]);
    }
    food.sort((p, q) => p[1] - q[1]);
    for (const [x, y, k] of food) {
      blit(k % 2 ? SHRIMP_BIT : FLORET_BIT, x, y);
    }
    for (const k of knobs) if (k[1] >= 95) knob(k);
  }
  function scene(t) {
    fb.set(base);
    const level = Math.round(2 + 2 * Math.sin(t / 24 * TAU));
    keep('glow' + level, () => part(() => cavity(level / 4), "#3c1408"));
    meal(t);
    // 庫内の湯気
    for (let k = 0; k < 3; k++) {
      const p = (t + k * 16) % 48, x = 50 + k * 12, y = 86 - p * 0.45;
      const pts = [];
      for (let i = 0; i < 6; i++) pts.push([x + Math.sin(i * 1.3 - t / 48 * TAU * 2 + k) * 2.2, y - i * 2]);
      if (p < 38) path(pts, GLOW[p < 24 ? 17 : 15], p < 12 ? 2 : 1);
    }
    // ガラスの反射
    for (let y = 63; y < 114; y++) {
      for (const [o, w, k] of [[112, 5, 0.22], [121, 2, 0.18]]) {
        const x0 = o - Math.round(y * 0.62);
        for (let x = x0; x < x0 + w; x++) if (x > 26 && x < 98) fb[y * S + x] = mix(fb[y * S + x], WHITE, k);
      }
    }
    for (const i of handleAt) fb[i] = handle[i];
    const n = 1 + Math.floor(t / 8) % 4;
    for (let i = 0; i < 4; i++) {
      fill(box(116 + i * 3, 61, 2, 3), rgb(i < n ? "#6cffa8" : "#1f5a40"));
      fill(box(116 + i * 3, 66, 2, 3), rgb((t + i * 12) % 48 < 30 ? "#6cffa8" : "#1f5a40"));
    }
    const a = -Math.PI / 2 + Math.sin(t / 48 * TAU) * 0.9;
    line(121, 84, 121 + Math.cos(a) * 6, 84 + Math.sin(a) * 6, BK[2], 2);
  }
  function effects(t) {
    // 天面から立つ熱
    for (let k = 0; k < 3; k++) {
      const p = (t + k * 16) % 48, x = 60 + k * 22, y = 32 - p * 0.25;
      if (p > 40) continue;
      part(() => {
        const pts = [];
        for (let i = 0; i < 7; i++) pts.push([x + Math.sin(i * 1.15 - t / 48 * TAU * 2) * 3, y - i * 2.2]);
        path(spline(pts, 3), rgb(p < 26 ? "#ff9a3c" : "#ffc878"), 2);
      }, "#a4481c");
    }
    twinkle(t, 8, 30, 58, 5);
    twinkle(t, 30, 130, 44, 5);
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
return app_microwave_black_hi;
},
function(){
const app_coffee_drip_hi = (() => {
  // ドリップコーヒー機　12fps・48コマ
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

  const RED = ramp("#4c0a26 #7e102c #b41c30 #e0343a #ff6450 #ffa084 #ffe0d0");
  const STEEL = ramp("#3c405c #666c8c #9ba2bd #cfd5e6 #ffffff");
  const BK = ramp("#100c1a #221c30 #3a324a #5c5270 #8c84a4");
  const COFFEE = ramp("#1c0a0c #3a140c #5e240e #8a3e12 #b8641c #e09838");
  const GLASS = ramp("#6c8cb4 #96b8d8 #c0dcee #e2f2fb #ffffff");

  const base = still(() => {
    // 背面の柱とタンク
    part(() => paint(box(98, 42, 35, 94, 8), RED, { base: x => 0.62 - (x - 98) * 0.009, bevel: 6 }), "#380820");
    part(() => {
      paint(box(109, 64, 14, 54, 6), STEEL, { base: 0.7, bevel: 2 });
      scan(box(111, 66, 10, 50, 4), (x, y) => dot(x, y, tone(GLASS, 0.72 - (x - 111) * 0.03, x, y)));
    }, "#380820");
    // 台座
    part(() => paint(box(40, 128, 95, 21, 8), RED, { base: (x, y) => 0.64 - (x - 40) * 0.0022 - (y - 128) * 0.01, bevel: 6 }), "#380820", true);
    part(() => paint(box(44, 138, 87, 3, 1), STEEL, { base: 0.72, bevel: 1 }), "#6c1830");
    for (const x of [46, 116]) part(() => paint(box(x, 148, 13, 6, 2), BK, { base: 0.3, bevel: 2 }), "#100c1a");
    part(() => paint(oval(72, 130, 31, 6), STEEL, { base: 0.36, bevel: 3, amp: 0.5 }), "#380820");
    // 抽出部
    part(() => paint(box(54, 11, 68, 13, 5), RED, { base: 0.42, bevel: 4 }), "#380820");
    part(() => paint(box(44, 19, 89, 37, 13), RED, {
      base: (x, y) => 0.66 - (x - 44) * 0.0028 - (y - 19) * 0.006 + (x > 54 && x < 61 && y < 44 ? 0.16 : 0), bevel: 9, amp: 0.34
    }), "#380820", true);
    part(() => paint(box(44, 47, 89, 6, 2), STEEL, { base: (x, y) => 0.9 - (y - 47) * 0.1, bevel: 1 }), "#4c2038");
    part(() => {
      ball(112, 34, 10, 10, STEEL);
      paint(oval(112, 34, 7, 7), GLASS, { base: 0.92, bevel: 2 });
      for (let k = 0; k < 8; k++) dot(112 + Math.cos(k * TAU / 8) * 5.5, 34 + Math.sin(k * TAU / 8) * 5.5, BK[6]);
    }, "#380820", true);
    part(() => paint(poly([[52, 57], [96, 57], [87, 72], [61, 72]]), BK, { base: x => 0.62 - (x - 52) * 0.01, bevel: 4 }), "#100c1a", true);
    part(() => paint(box(68, 71, 12, 6, 2), STEEL, { base: 0.5, bevel: 2 }), "#100c1a");
    // 取っ手
    part(() => paint(tube(spline([[52, 85], [38, 86], [31, 94], [31, 107], [37, 116], [50, 118]]), 4.6), BK, { base: 0.42, bevel: 4, amp: 0.45 }), "#100c1a", true);
  });
  const carafe = poly([[58, 82], [87, 82], [89, 91], [97, 99], [100, 108], [98, 120], [91, 127], [82, 129], [62, 129], [53, 127], [46, 120], [44, 108], [47, 99], [55, 91]]);
  const pot = still(() => {
    part(() => {
      paint(box(55, 76, 35, 8, 3), BK, { base: 0.45, bevel: 3 });
      paint(poly([[57, 77], [47, 78], [55, 85]]), BK, { base: 0.5, bevel: 2 });
    }, "#100c1a", true);
    part(() => paint(box(54, 90, 37, 4, 2), RED, { base: 0.55, bevel: 2 }), "#380820");
  });

  const cells = [];
  scan(carafe, (x, y, d) => cells.push([x, y, d]));
  function liquid(t, hit) {
    const ph = t / 48 * TAU;
    part(() => {
      for (const [x, y, d] of cells) {
        const u = (x - 72) / 28;
        const ripple = hit > 0 ? Math.sin(Math.abs(x - 73) * 0.4 - hit * 1.3) * Math.max(0, 1.1 - Math.abs(x - 73) / 22) : 0;
        const surface = 104 + Math.sin(x * 0.17 + ph * 2) * 0.9 + ripple;
        if (y < surface) {
          dot(x, y, d > -2 ? GLASS[3] : tone(GLASS, 0.82 - u * 0.2, x, y));
        } else if (y < surface + 3) {
          dot(x, y, tone(COFFEE, 0.82 - u * 0.16, x, y));
        } else {
          let l = 0.4 - u * 0.18 - (y - 107) * 0.007;
          if (d > -3) l += u < 0 ? 0.3 : 0.18;
          dot(x, y, tone(COFFEE, l, x, y));
        }
      }
      path(spline([[55, 96], [49, 104], [49, 117], [55, 123]]), WHITE, 3);
      line(59, 95, 61, 93, WHITE, 2);
      path(spline([[94, 104], [95, 114], [90, 122]]), GLASS[12], 1);
    }, "#46587c", true);
  }
  function scene(t) {
    fb.set(base);
    const level = 80 + Math.round(Math.sin(t / 48 * TAU) * 2);
    scan(box(111, level, 10, 116 - level, 3), (x, y) => dot(x, y, tone(ramp("#2468b4 #3c98dc #6cc8f4 #c4f0ff"), y < level + 2 ? 0.96 : 0.6 - (x - 111) * 0.04, x, y)));
    for (let y = 72; y < 112; y += 8) line(115, y, 119, y, STEEL[3]);
    const k = t % 16;
    liquid(t, k >= 8 ? k - 7 : 0);
    for (let i = 0; i < N; i++) if (pot[i]) fb[i] = pot[i];
    // 一滴ずつ落ちる珈琲
    const dy = k < 9 ? 78 + Math.round(k * k * 0.4) : 0;
    if (dy) {
      part(() => {
        ball(73.5, dy, 2.4, k < 2 ? 2.4 : 3.6, COFFEE);
        dot(73, dy - 1, COFFEE[15]);
      }, "#2a0e0a");
    } else if (k < 12) {
      const d = k - 7;
      for (const s of [-1, 1]) dot(73 + s * (d + 1), 102 - d + (d > 2 ? 2 : 0), COFFEE[10]);
    }
    fill(box(117, 142, 6, 4, 2), rgb(t % 24 < 16 ? "#ffd24c" : "#c8641c"));
    dot(118, 143, WHITE);
  }
  function wisp(t, off, x0, y0, rise) {
    const p = (t + off) % 48;
    const y = y0 - p * rise, len = p < 8 ? 3 + p : p > 36 ? 48 - p : 11;
    if (len < 3) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const yy = y - i * 2, x = x0 + Math.sin(yy * 0.17 + t / 48 * TAU * 2 + off) * 4;
        const w = i < 2 || i > len - 3 ? 2 : 5;
        for (let a = 0; a < w; a++) {
          const c = a < 2 ? WHITE : rgb("#c9d0ee");
          dot(x + a - 2, yy, c); dot(x + a - 2, yy - 1, c);
        }
      }
    }, "#8c90b8");
  }
  function effects(t) {
    wisp(t, 0, 33, 76, 0.8);
    wisp(t, 24, 25, 72, 0.85);
    wisp(t, 12, 39, 58, 0.5);
    twinkle(t, 6, 62, 27, 6);
    twinkle(t, 28, 123, 129, 5);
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
return app_coffee_drip_hi;
},
function(){
const app_rice_cooker_red_hi = (() => {
  // 赤い炊飯器　12fps・48コマ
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

  const RED = ramp("#480826 #76102c #ac1a2e #d82c34 #f8504a #ff8e78 #ffd8cc");
  const STEEL = ramp("#3c405c #666c8c #9ba2bd #cfd5e6 #ffffff");
  const CREAM = ramp("#8c7c90 #bcb0bc #e2dad8 #f8f4ec #ffffff");
  const BK = ramp("#14101e #282234 #443c54 #6a6280 #9c96b4");
  const LCD = ramp("#2c6450 #6cac84 #a8dcae #d8f6d4");

  function squircle(cx, cy, a, b, n) {
    return { b: [cx - a, cy - b, cx + a, cy + b], d: (px, py) => {
      const u = Math.abs(px - cx) / a, v = Math.abs(py - cy) / b;
      return (Math.pow(Math.pow(u, n) + Math.pow(v, n), 1 / n) - 1) * Math.min(a, b);
    } };
  }
  const body = squircle(80, 105, 58, 41, 2.9);
  const seam = x => 91 + 5 * (1 - Math.pow((x - 80) / 58, 2));

  const base = still(() => {
    part(() => paint(tube(spline([[130, 130], [145, 130], [149, 140], [142, 147], [148, 151]]), 2.6), BK, { base: 0.35, bevel: 2 }), "#14101e");
    for (const x of [39, 103]) part(() => paint(box(x, 140, 19, 11, 3), BK, { base: 0.32, bevel: 3 }), "#14101e");
    part(() => {
      scan(body, (x, y) => {
        const u = (x + 0.5 - 80) / 58, v = (y + 0.5 - 105) / 41;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.9 - v * v * 0.8));
        const lid = y < seam(x);
        let l = -0.48 * u - 0.5 * v + 0.6 * z;
        let tv = 0.18 + 0.62 * Math.max(0, l);
        if (lid) tv += 0.05;
        const gl = Math.hypot((u + 0.48) / 0.13, (v + (lid ? 0.55 : -0.02)) / (lid ? 0.17 : 0.34));
        if (gl < 1) tv += (1 - gl) * 0.52;
        if (u > 0.7 && v > -0.1 && z < 0.6) tv += 0.08;
        if (!lid && y < seam(x) + 6) tv -= 0.14;
        dot(x, y, tone(RED, tv, x, y));
      });
    }, "#3a0620");
    // 蓋の合わせ目
    part(() => {
      for (let x = 23; x <= 137; x++) {
        const y = Math.round(seam(x));
        const s = 0.95 - Math.abs(x - 62) / 110;
        for (let k = -2; k <= 2; k++) dot(x, y + k, tone(STEEL, s - k * 0.14, x, y + k));
      }
    }, "#3a0620", true);
    part(() => paint(box(70, 82, 21, 12, 5), STEEL, { base: 0.66, bevel: 5 }), "#3a0620", true);
    part(() => line(75, 88, 85, 88, STEEL[3], 2));
    // 蒸気口
    part(() => paint(oval(80, 66, 21, 6), STEEL, { base: 0.62, bevel: 3 }), "#3a0620", true);
    part(() => paint(box(66, 55, 28, 13, 5), BK, { base: x => 0.62 - (x - 66) * 0.014, bevel: 4 }), "#14101e", true);
    part(() => {
      paint(oval(80, 56, 12, 4), BK, { base: 0.52, bevel: 2 });
      for (const x of [74, 80, 86]) fill(box(x - 2, 55, 4, 2, 1), BK[0]);
    }, "#14101e");
    // 操作部
    part(() => paint(box(52, 101, 57, 35, 10), CREAM, { base: (x, y) => 0.82 - (y - 101) * 0.007 - (x - 52) * 0.0018, bevel: 5 }), "#4c0c28", true);
    part(() => paint(box(60, 106, 41, 14, 3), LCD, { base: (x, y) => 0.8 - (y - 106) * 0.012, bevel: 2, amp: -0.25 }), "#3c5c5c");
    part(() => ball(88, 128, 4.4, 4.4, STEEL), "#5c4c68", true);
    part(() => ball(100, 127, 3.6, 3.6, ramp("#2c4c9c #4c84d4 #8cc4f4 #e0f4ff")), "#2c2c58", true);
    part(() => paint(box(72, 125, 10, 6, 2), ramp("#a85818 #e89024 #ffc440 #fff0a0"), { base: 0.6, bevel: 2 }), "#5c3014", true);
  });

  function scene(t) {
    fb.set(base);
    const on = t % 24 < 14;
    part(() => {
      if (on) fill(oval(62, 127, 5.5, 5.5), rgb("#ffb0a0"));
      ball(62, 127, 3.8, 3.8, ramp(on ? "#c01c24 #ff4438 #ff8870 #fff0e0" : "#4c1020 #7c1828 #a82c38 #d06068"));
    }, "#5c1424");
    const ink = rgb("#1c4438");
    // 炊飯の進み具合（ご飯茶碗と目盛り）
    path([[65, 112], [66, 109], [69, 107], [73, 107], [76, 109], [77, 112]], ink);
    fill(poly([[64, 112], [79, 112], [75, 116.6], [68, 116.6]]), ink);
    fill(box(69, 117, 5, 1), ink);
    fill(box(68, 110, 1, 1), ink); fill(box(72, 109, 1, 1), ink); fill(box(74, 111, 1, 1), ink);
    for (let i = 0; i < 5; i++) {
      const h = 3 + i;
      fill(box(81 + i * 4, 117 - h, 3, h), i <= Math.floor(t / 9.6) ? ink : LCD[3]);
    }
  }
  function cloud(x, y, r) {
    const lobes = [oval(x, y, r, r * 0.9), oval(x - r * 0.75, y + r * 0.28, r * 0.62), oval(x + r * 0.78, y + r * 0.2, r * 0.66), oval(x + r * 0.15, y - r * 0.55, r * 0.6)];
    part(() => {
      for (const s of lobes) scan(s, (i, j) => dot(i, j, (j - y) * 1.1 + (i - x) * 0.5 > r * 0.55 ? rgb("#d4d6f2") : (j - y) + (i - x) < -r * 0.5 ? WHITE : rgb("#f3f4ff")));
    }, "#8488b4");
  }
  function effects(t) {
    for (let k = 2; k >= 0; k--) {
      const p = (t + k * 16) % 48;
      const grow = p < 28 ? 5 + p * 0.22 : 11.2 - (p - 28) * 0.42;
      if (grow < 3) continue;
      cloud(80 + Math.sin(p * 0.15 + k * 2) * 10 * (p / 48), 48 - p * 0.7, grow);
    }
    twinkle(t, 4, 38, 82, 7);
    twinkle(t, 26, 126, 118, 5);
    twinkle(t, 38, 27, 125, 4);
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
return app_rice_cooker_red_hi;
},
function(){
const app_curling_iron_hi = (() => {
  // カールアイロン　12fps・48コマ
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

  const PINK = ramp("#6c1c58 #a8347a #dc5c98 #f888b4 #ffb0cc #ffd8e6 #fff4f8");
  const STEEL = ramp("#3a3c60 #5c648c #8890b0 #bcc4da #e8eef8 #ffffff");
  const ROSE = ramp("#7c3448 #b8646c #e89c94 #ffd0bc #fff4ea");
  const BK = ramp("#160e22 #2c2040 #48385c #6c5c80");
  const HOT = rgb("#ff9a4c");
  const OX = 30, OY = 134, C = Math.SQRT1_2;

  // 軸方向a・横方向bの座標で描く
  const at = (a, b) => [OX + (a + b) * C, OY + (b - a) * C];
  function rod(a0, a1, half, r, shadeFn) {
    const p = [at(a0, -half), at(a1, -half), at(a1, half), at(a0, half)];
    scan(poly(p), (x, y) => {
      const dx = x + 0.5 - OX, dy = y + 0.5 - OY;
      const a = (dx - dy) * C, b = (dx + dy) * C, u = b / half;
      let l = 0.56 - 0.34 * u - 0.18 * u * u * u * u + (Math.abs(u + 0.42) < 0.17 ? 0.26 : 0) + (u > 0.76 ? 0.14 : 0);
      if (shadeFn) l += shadeFn(a, u);
      dot(x, y, tone(r, l, x, y));
    });
  }
  const base = still(() => {
    part(() => paint(tube(spline([[32, 134], [21, 137], [17, 145], [25, 151], [41, 147], [53, 145], [64, 151]]), 2.8), BK, { base: 0.5, bevel: 2 }), "#160e22");
    part(() => {
      paint(tube([at(2, 0), at(12, 0)], 8), BK, { base: 0.5, bevel: 5 });
      paint(tube([at(-3, 0), at(3, 0)], 4), BK, { base: 0.4, bevel: 3 });
    }, "#160e22");
    part(() => {
      rod(10, 70, 12, PINK, (a, u) => (a > 16 && a < 40 && Math.floor(a) % 5 < 2 ? -0.13 : 0));
    }, "#4c1044", true);
    part(() => {
      for (const a of [49, 60]) {
        const [x, y] = at(a, 1);
        ball(x, y, 4, 4, STEEL);
      }
    }, "#6c1c58", true);
    part(() => rod(68, 79, 13.5, ROSE, a => (a < 70 || a > 77 ? -0.14 : 0)), "#4c1830", true);
  });
  // 同じ姿勢は一度だけ描いて使い回す
  const kept = new Map();
  function keep(key, draw) {
    let list = kept.get(key);
    if (!list) {
      const buf = still(draw);
      list = [];
      for (let i = 0; i < N; i++) if (buf[i]) list.push(i, buf[i]);
      kept.set(key, list);
    }
    for (let i = 0; i < list.length; i += 2) g[list[i]] = list[i + 1];
  }
  const warm = [];
  scan(poly([at(84, -9), at(143, -9), at(143, 9), at(84, 9)]), (x, y) => {
    const a = (x - OX - y + OY) * C, k = Math.max(0, 1 - Math.abs(a - 114) / 32);
    if (k > 0) warm.push(y * S + x, k);
  });
  function barrel(t) {
    const heat = 0.5 + 0.5 * Math.sin(t / 48 * TAU * 2);
    keep('rod', () => part(() => rod(79, 148, 9.6, STEEL, (a, u) => (Math.floor(a) % 9 === 0 ? -0.12 : 0) + (noise(a * 0.15, u * 9) - 0.5) * 0.1), "#28264c", true));
    // 熱を帯びた赤み
    for (let i = 0; i < warm.length; i += 2) fb[warm[i]] = mix(fb[warm[i]], HOT, warm[i + 1] * (0.22 + 0.3 * heat));
    keep('tip', () => part(() => {
      paint(tube([at(149, 0), at(157, 0)], 8.5, 6), BK, { base: 0.5, bevel: 5 });
      paint(tube([at(147, -6), at(147, 6)], 2.4), ROSE, { base: 0.6, bevel: 2 });
    }, "#160e22", true));
  }
  function clip(t) {
    const step = Math.round(Math.pow(Math.max(0, Math.sin(t / 24 * TAU)), 1.5) * 8), open = step / 8 * 0.17;
    const pt = (a, b) => at(a, b - (a - 78) * Math.tan(open));
    keep('clip' + step, () => {
    part(() => {
      paint(tube([pt(80, -15), pt(104, -15), pt(142, -13.5)], 4.2, 3), STEEL, { base: 0.62, bevel: 3, amp: 0.4 });
      paint(tube([pt(90, -16), pt(134, -15)], 1.4), PINK, { base: 0.62, bevel: 1 });
    }, "#28264c", true);
    part(() => paint(tube([pt(78, -14), pt(66, -19), pt(55, -19)], 4, 5), PINK, { base: 0.56, bevel: 4 }), "#4c1044", true);
    part(() => {
      const [x, y] = at(78, -12);
      ball(x, y, 4.6, 4.6, ROSE);
      dot(x, y, BK[2]); dot(x - 1, y, BK[2]);
    }, "#4c1830", true);
    });
  }
  function scene(t) {
    fb.set(base);
    barrel(t);
    clip(t);
    const on = t % 24 < 16;
    part(() => {
      const [x, y] = at(28, 1);
      ball(x, y, 3.2, 3.2, ramp(on ? "#1c9c6c #4cf0a8 #d4ffe8" : "#185044 #24705c #3c9478"));
    }, "#4c1044");
  }
  function heatLine(t, off, a, b, dir) {
    const p = (t + off) % 24, d = b + dir * p * 0.5;
    if (p > 20) return;
    part(() => {
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push(at(a + i * 2.4, d + dir * Math.sin(i * 1.35 - t / 24 * TAU) * 2.2));
      path(spline(pts, 3), rgb(p < 12 ? "#ff8a34" : "#ffc470"), p < 15 ? 2 : 1);
    }, "#b4441c");
  }
  function effects(t) {
    heatLine(t, 0, 92, -29, -1);
    heatLine(t, 12, 120, -27, -1);
    heatLine(t, 8, 90, 18, 1);
    heatLine(t, 20, 118, 17, 1);
    twinkle(t, 5, 113, 50, 6, "#ffd0a0", "#a4542c");
    twinkle(t, 29, 134, 30, 5, "#ffd0a0", "#a4542c");
    twinkle(t, 40, 52, 101, 5, "#ffb8d8", "#8c2c68");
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
return app_curling_iron_hi;
},
function(){
const app_electric_blanket_hi = (() => {
  // あったか電気毛布　12fps・48コマ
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

  const CREAM = ramp("#8c6468 #bc9484 #e4c8a4 #f8e6c4 #fff6e0 #fffdf4");
  const TAN = ramp("#5c2c2c #884c34 #b47844 #d4a060 #ecc488 #fbe0b0");
  const BROWN = ramp("#2c1020 #481c24 #6c3028 #90482c #b46c3c #d49860");
  const STEEL = ramp("#3c405c #666c8c #9ba2bd #cfd5e6 #ffffff");
  const A = [40, 50], B = [150, 62], D = [12, 108], E = [124, 128];

  function surface(u, v) {
    const x = A[0] + (B[0] - A[0]) * u + (D[0] - A[0]) * v + (A[0] - B[0] + E[0] - D[0]) * u * v;
    const y = A[1] + (B[1] - A[1]) * u + (D[1] - A[1]) * v + (A[1] - B[1] + E[1] - D[1]) * u * v;
    const fold = Math.sin(u * 8.5 + v * 2.2) * 3.2 * (0.4 + v * 0.6) + Math.sin(u * 3 - v * 7) * 1.8;
    return [x, y - fold];
  }
  const uAt = new Float32Array(N).fill(-1);
  const base = still(() => {
    // 厚みと縁取り
    part(() => {
      for (let i = 0; i <= 420; i++) {
        const u = i / 420, [x, y] = surface(u, 1);
        for (let k = 0; k < 11; k++) dot(x, y + k, tone(k > 6 ? BROWN : CREAM, k > 6 ? 0.62 - (k - 7) * 0.08 : 0.5 - k * 0.04 + (Math.floor(u * 70) % 2 ? 0.07 : 0), x | 0, y + k | 0));
      }
      for (let i = 0; i <= 260; i++) {
        const v = i / 260, [x, y] = surface(1, v);
        for (let k = 0; k < 9; k++) dot(x, y + k, tone(k > 5 ? BROWN : TAN, 0.34 - k * 0.02, x | 0, y + k | 0));
      }
    }, "#3c1420");
    part(() => {
      for (let i = 0; i <= 270; i++) {
        for (let j = 0; j <= 200; j++) {
          const u = i / 270, v = j / 200;
          const p = surface(u, v), x = Math.round(p[0]), y = Math.round(p[1]);
          const cu = (u * 7) % 2 < 1, cv = (v * 5) % 2 < 1;
          const r = cu && cv ? BROWN : cu || cv ? TAN : CREAM;
          let l = r === BROWN ? 0.66 : r === TAN ? 0.62 : 0.7;
          l += 0.15 * Math.cos(u * 8.5 + v * 2.2) - 0.06 * Math.cos(u * 3 - v * 7) - 0.07 * u;
          const lu = (u * 7 + 0.5) % 2, lv = (v * 5 + 0.5) % 2;
          let col = r;
          if (Math.abs(lu - 1) < 0.06 || Math.abs(lv - 1) < 0.065) { col = cu && cv ? TAN : BROWN; l = cu || cv ? 0.72 : 0.9; }
          l += ((x + y) % 3 === 0 ? -0.06 : 0) + (noise(x * 0.8, y * 0.8) - 0.5) * 0.1;
          if (u < 0.025 || u > 0.975 || v < 0.035 || v > 0.965) { col = BROWN; l = 0.72 - u * 0.15 + ((x + y) % 4 < 2 ? 0.1 : 0); }
          dot(x, y, tone(col, l, x, y));
          uAt[y * S + x] = u;
        }
      }
    }, "#3c1420");
    // 角を切り取って裏地を折り返す
    for (let y = 90; y < 150; y++) for (let x = 90; x < 160; x++) {
      if (39.5 * (y - 123) + 21.2 * (x - 95) > 0) g[y * S + x] = 0;
    }
    part(() => paint(poly([[95, 123], [100, 108], [105, 97], [109, 96], [121, 99], [135, 102]]), CREAM, {
      base: (x, y) => 0.74 - (x - 95) * 0.004 - (y - 96) * 0.002 - Math.max(0, 12 - (39.5 * (123 - y) - 21.2 * (x - 95)) / 45) * 0.014, bevel: 4,
      tex: (x, y) => (noise(x * 0.75, y * 0.75) - 0.5) * 0.3
    }), "#4c2428", true);
    part(() => {
      paint(tube(spline([[96, 121], [100, 108], [106, 97], [119, 98], [133, 101]]), 2.2), BROWN, {
        base: (x, y) => ((x + y) % 4 < 2 ? 0.78 : 0.56), bevel: 2
      });
    }, "#3c1420");
    part(() => paint(tube([[95, 123], [113, 114], [135, 102]], 3), TAN, { base: 0.6, bevel: 3, amp: 0.5 }), "#3c1420");
    // コントローラーとコード
    part(() => paint(tube(spline([[60, 122], [57, 137], [68, 147], [84, 145], [92, 135], [104, 135]]), 2.8), BROWN, { base: 0.55, bevel: 2 }), "#2c1020", true);
    part(() => paint(box(54, 117, 12, 11, 3), BROWN, { base: 0.5, bevel: 3 }), "#2c1020", true);
    part(() => paint(box(99, 128, 48, 23, 9), CREAM, { base: (x, y) => 0.78 - (y - 128) * 0.01 - (x - 99) * 0.002, bevel: 6 }), "#4c2428", true);
    part(() => {
      ball(113, 139, 7.5, 7.5, STEEL);
      for (let k = 0; k < 5; k++) dot(113 + Math.cos(Math.PI * (0.9 + k * 0.3)) * 9.5, 139 + Math.sin(Math.PI * (0.9 + k * 0.3)) * 9.5, BROWN[6]);
    }, "#5c3434", true);
    part(() => paint(box(124, 133, 18, 13, 3), BROWN, { base: 0.3, bevel: 2 }), "#8c6468");
  });

  function scene(t) {
    fb.set(base);
    const wave = (t / 48) * 1.5 - 0.25;
    for (let i = 0; i < N; i++) {
      if (uAt[i] < 0 || !base[i]) continue;
      const k = 1 - Math.abs(uAt[i] - wave) / 0.17;
      if (k > 0) fb[i] = mix(fb[i], rgb("#ffb450"), k * 0.5);
    }
    const a = -Math.PI / 2 + Math.sin(t / 48 * TAU) * 0.8;
    line(113, 139, 113 + Math.cos(a) * 5, 139 + Math.sin(a) * 5, BROWN[3], 2);
    const level = Math.floor(t / 12) % 3;
    for (let i = 0; i < 3; i++) fill(box(127 + i * 4, 142 - i * 3, 3, 3 + i * 3), rgb(i <= level ? "#ffb02c" : "#7c4830"));
    fill(box(127, 135, 3, 3, 1), rgb(t % 16 < 10 ? "#ff5c34" : "#a83424"));
  }
  function heat(t, off, x, y) {
    const p = (t + off) % 48;
    if (p > 40) return;
    const top = y - p * 0.6, len = p < 10 ? 3 + (p >> 1) : p > 30 ? Math.max(3, (40 - p) * 0.8) : 8;
    part(() => {
      const pts = [];
      for (let i = 0; i < len; i++) pts.push([x + Math.sin(i * 0.9 - t / 48 * TAU * 3 + off) * 3.2, top - i * 2]);
      path(spline(pts, 3), rgb(p < 24 ? "#ff8c30" : "#ffc264"), p < 30 ? 2 : 1);
    }, "#b4481c");
  }
  function mote(t, off, x, y) {
    const p = (t + off) % 24;
    spark(x + Math.round(Math.sin(p * 0.3 + off) * 2), y - p, p < 4 ? 1 : p < 18 ? 3 : 1, "#ffd860", "#c46c1c");
  }
  function effects(t) {
    heat(t, 0, 66, 44);
    heat(t, 16, 94, 47);
    heat(t, 32, 122, 50);
    mote(t, 0, 48, 42);
    mote(t, 8, 108, 36);
    mote(t, 16, 141, 46);
    mote(t, 5, 22, 82);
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
return app_electric_blanket_hi;
},
function(){
const app_robot_mop_hi = (() => {
  // 白いお掃除ロボット　12fps・48コマ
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

  const WH = ramp("#62668e #8c92b4 #b4bcd6 #d6ddee #edf1fa #fbfcff #ffffff");
  const GRAY = ramp("#2a2c48 #464a6c #6c7294 #9aa2bc #ccd4e4");
  const MOP = ramp("#2c4870 #4870a0 #74a0c8 #a8ccE4 #d8eefa");
  const BLUE = ramp("#123c84 #1c6cc4 #34a8ec #78daff #ccf6ff #ffffff");
  const CX = 90, CY = 76, RX = 55, RY = 30;

  function drum(cy0, cy1, rx, ry) {
    return { b: [CX - rx, cy0 - ry, CX + rx, cy1 + ry], d: (px, py) => {
      const u = (px - CX) / rx;
      if (Math.abs(u) > 1) return (Math.abs(u) - 1) * rx;
      const e = Math.sqrt(1 - u * u) * ry;
      return Math.max(cy0 - e - py, py - cy1 - e);
    } };
  }
  const robot = still(() => {
    // モップ布の房
    part(() => {
      scan(drum(CY + 24, CY + 32, RX - 4, RY - 4), (x, y) => {
        const u = (x - CX) / RX;
        const edge = CY + 32 + Math.sqrt(Math.max(0, 1 - u * u * 1.15)) * (RY - 4);
        if (y > edge - (x % 5 < 2 ? 3 : 0)) return;
        dot(x, y, tone(MOP, 0.66 - u * 0.24 + (x % 5 < 2 ? -0.16 : 0.08) + (noise(x * 0.9, y * 0.4) - 0.5) * 0.3, x, y));
      });
    }, "#1c2c50");
    part(() => scan(drum(CY, CY + 22, RX, RY), (x, y) => {
      const u = (x + 0.5 - CX) / RX, e = Math.sqrt(Math.max(0, 1 - u * u)) * RY;
      let l = 0.72 - 0.34 * u - 0.24 * u * u * u * u + (Math.abs(u + 0.55) < 0.09 ? 0.2 : 0);
      const h = y - (CY + e);
      if (h > 17) l -= 0.2;
      dot(x, y, tone(WH, l, x, y));
    }), "#3c3c68", true);
    // 前面のバンパーとセンサー
    part(() => scan(drum(CY + 7, CY + 14, RX, RY), (x, y) => {
      const u = (x + 0.5 - CX) / RX, e = Math.sqrt(Math.max(0, 1 - u * u)) * RY;
      if (y < CY + 7 + e) return;
      dot(x, y, tone(GRAY, 0.66 - 0.4 * u - (y - CY - 7 - e) * 0.035, x, y));
    }), "#2a2848");
    part(() => {
      for (let x = CX - 22; x <= CX + 22; x++) {
        const e = Math.sqrt(1 - Math.pow((x - CX) / RX, 2)) * RY;
        for (let k = 7; k <= 14; k++) dot(x, CY + e + k, tone(GRAY, 0.12 + (k < 9 ? 0.16 : 0), x, k));
      }
    }, "#8c92b4");
    part(() => paint(oval(CX, CY, RX, RY), WH, {
      base: (x, y) => 0.86 - (x - CX) * 0.0022 - (y - CY) * 0.0045, bevel: 6, amp: 0.3
    }), "#55557e", true);
    part(() => scan(oval(CX, CY, RX - 10, RY - 6), (x, y) => {
      const r = Math.hypot((x + 0.5 - CX) / (RX - 10), (y + 0.5 - CY) / (RY - 6));
      if (r > 0.94) dot(x, y, tone(WH, y < CY ? 0.4 : 0.98, x, y));
    }));
    // 上部の円塔
    part(() => scan({ b: [CX - 21, CY - 27, CX + 21, CY + 6], d: (px, py) => {
      const u = (px - CX) / 21;
      if (Math.abs(u) > 1) return 1;
      const e = Math.sqrt(1 - u * u) * 11;
      return Math.max(CY - 13 - e - py, py - CY + 5 - e);
    } }, (x, y) => dot(x, y, tone(WH, 0.66 - (x - CX) * 0.016, x, y))), "#55557e", true);
    part(() => paint(oval(CX, CY - 13, 21, 11), WH, { base: 0.86, bevel: 4 }), "#55557e");
    for (const x of [CX - 22, CX + 22]) part(() => ball(x, CY + 12, 5, 3.6, GRAY), "#2a2848", true);
  });
  const trail = [[[70, 140], [48, 141], [28, 135], [14, 124]], [[62, 150], [44, 151], [30, 148]], [[38, 122], [24, 114], [15, 102]]];

  function scene(t) {
    const ph = t / 48 * TAU;
    const dx = Math.round(Math.sin(ph * 2) * 2), dy = Math.round(Math.sin(ph * 4) * 0.8);
    fb.fill(0);
    for (let i = 0; i < N; i++) if (robot[i]) fb[i + dy * S + dx] = robot[i];
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const x = CX + dx, y = CY - 14 + dy;
    part(() => {
      paint(oval(x, y, 14, 7), GRAY, { base: 0.4, bevel: 2 });
      scan(oval(x, y - 1, 11, 5), (i, j) => {
        const r = Math.hypot((i + 0.5 - x) / 11, (j + 0.5 - y + 1) / 5);
        dot(i, j, tone(BLUE, 0.4 + glow * 0.5 - r * 0.24 + (i < x - 2 && j < y - 1 ? 0.22 : 0), i, j));
      });
    }, "#1c3c74");
    if (glow > 0.55) {
      part(() => scan(oval(x, y, 18, 9.4), (i, j) => {
        const r = Math.hypot((i + 0.5 - x) / 18, (j + 0.5 - y) / 9.4);
        if (r > 0.84) dot(i, j, BLUE[glow > 0.85 ? 10 : 8]);
      }));
    }
    for (const s of [-1, 1]) {
      const ex = CX + s * 11 + dx, ey = CY + 39 + dy;
      part(() => {
        ball(ex, ey, 4, 3.2, BLUE);
        dot(ex - 1, ey - 1, WHITE);
      }, "#0c1c44");
    }
    part(() => {
      ball(CX - 7 + dx, CY + 12 + dy, 3, 2, WH);
      ball(CX + 7 + dx, CY + 12 + dy, 3, 2, ramp((t % 24) < 12 ? "#1c8c64 #3ce0a0 #c8ffe4" : "#285c54 #3c8474 #7cb4a4"));
    }, "#6c7098");
  }
  function floor(t) {
    // 拭いた跡（艶の上を光が流れる）。本体に重ねないよう空いた所だけに描く
    trail.forEach((p, n) => {
      const pts = spline(p, 34);
      part(() => {
        for (let i = 0; i < pts.length; i++) {
          const x = Math.round(pts[i][0]), y = Math.round(pts[i][1]), k = i / (pts.length - 1);
          const w = Math.max(1, Math.round((n === 0 ? 5.5 : 4) * (1 - k) + 0.6));
          const shine = (i - t * 2 + n * 11 + 960) % 24 < 7;
          for (let j = 0; j < w; j++) if (!screen[(y + j) * S + x]) dot(x, y + j, shine ? (j < w - 1 ? WHITE : BLUE[12]) : BLUE[j === 0 ? 13 : j < w - 1 ? 11 : 10]);
        }
      }, "#5c9cd4");
    });
  }
  function effects(t) {
    floor(t);
    twinkle(t, 0, 22, 126, 7, "#a8ecff", "#2c74bc");
    twinkle(t, 12, 48, 147, 5, "#a8ecff", "#2c74bc");
    twinkle(t, 24, 18, 96, 5, "#a8ecff", "#2c74bc");
    twinkle(t, 36, 34, 118, 6, "#a8ecff", "#2c74bc");
    twinkle(t, 18, 50, 55, 5, "#c8f0ff", "#6c80b4");
    twinkle(t, 40, 138, 50, 5, "#c8f0ff", "#6c80b4");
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
return app_robot_mop_hi;
}
]);
