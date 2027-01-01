window.pixelBatch("9811-hi",[
function(){
const gui_skull_danger_hi = (() => {
  // 危険ドクロ警告　12fps・24コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function ell(cx, cy, rx, ry, a = 0) {
    const m = Math.min(rx, ry), ca = Math.cos(a), sa = Math.sin(a), q = Math.max(rx, ry);
    const ex = a ? q : rx, ey = a ? q : ry;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * m;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.max(r0, r1);
    return shape((x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      return Math.hypot(x - x0 - s * dx, y - y0 - s * dy) - r0 - (r1 - r0) * s;
    }, Math.min(x0, x1) - q, Math.min(y0, y1) - q, Math.max(x0, x1) + q, Math.max(y0, y1) + q);
  }
  function uni(...list) {
    return shape((x, y) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) d = Math.min(d, list[i].f(x, y));
      return d;
    }, Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])), Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3])));
  }
  const grow = (a, k) => shape((x, y) => a.f(x, y) - k, a.b[0] - k, a.b[1] - k, a.b[2] + k, a.b[3] + k);
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#25040c");
  const red = R("#3a0410 #5c0814 #85101c #b21a22 #dc2a28 #f84634 #ff7248 #ffa870 #ffd8a8");
  const maroon = R("#14020a #220410 #340818 #4a0c20 #621228 #7c1a30");
  const bone = R("#4a3a52 #6e5c6c #94827e #baa994 #d8cbac #ece4c6 #faf6e2 #ffffff");

  const octagon = r => {
    const p = [];
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * Math.PI / 4;
      p.push([81.5 + Math.cos(a) * r, 81.5 + Math.sin(a) * r]);
    }
    return poly(p);
  };

  // level は点滅の明るさ段階
  function frame(level) {
    const up = level * 0.1;
    paint(grow(octagon(71), 1), lit(red, 9, (x, y) => 0.42 + up - (x + y - 163) / 520, 0.34, (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.12 + (hash(x, y) > 0.95 ? -0.1 : 0)), LINE, 2.8);
    paint(octagon(61), LINE);
    paint(octagon(59), red[6 + level]);
    paint(octagon(56.5), LINE);
    paint(octagon(55), (x, y, d) => {
      const r = Math.hypot(x - 81.5, y - 74);
      let v = 0.78 - r / 100 + level * 0.14;
      if (((x - y + 328) % 22) < 9) v -= 0.12;
      if (d < 7 && x + y < 158) v -= 0.22;
      return pick(maroon, v, x, y);
    });
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * Math.PI / 4, x = 81.5 + Math.cos(a) * 65, y = 81.5 + Math.sin(a) * 65;
      paint(circ(x, y, 3.4), lit(bone, 3.4, 0.4 + up, 0.46), LINE, 1.4);
      stroke([[x - 1.4, y + 1.4], [x + 1.4, y - 1.4]], bone[1], 0);
    }
  }

  function bones() {
    for (const m of [1, -1]) {
      const X = x => 81.5 + m * (x - 81.5);
      const ax = X(43), ay = 92, bx = X(120), by = 130;
      const ends = uni(cap(ax, ay, bx, by, 5.4), circ(X(39), 96, 6.4), circ(X(45), 86, 6.4), circ(X(118), 136, 6.4), circ(X(124), 126, 6.4));
      paint(ends, lit(bone, 5.5, (x, y) => 0.6 - (y - 92) / 190, 0.34, (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1), LINE, 2.4);
      stroke([[X(52), 95], [X(108), 123]], bone[6], 0.6);
    }
  }

  function skull() {
    const head = uni(ell(81.5, 64, 38, 34), box(81.5, 85, 31, 11, 9), box(81.5, 101, 22, 13, 8));
    paint(head, lit(bone, 13, (x, y) => 0.72 - (x - 70) / 260 - (y - 50) / 230, 0.3, (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? -0.12 : 0)), LINE, 2.8);
    paint(ell(64, 45, 12, 7, -0.6), (x, y) => (x + y) % 2 ? bone[7] : bone[6]);
    // こめかみと頬の窪み
    stroke([[49, 70], [53, 82], [60, 88]], bone[2], 1.2);
    stroke([[114, 70], [110, 82], [103, 88]], bone[1], 1.4);
    for (const m of [1, -1]) {
      const X = x => 81.5 + m * (x - 81.5);
      const socket = poly([[X(53), 67], [X(60), 62], [X(76), 70], [X(75), 81], [X(68), 86], [X(57), 84], [X(52), 77]], 1.5);
      paint(grow(socket, 2.4), bone[3]);
      paint(socket, (x, y, d) => pick(maroon, 0.04 + Math.max(0, y - 76) / 40 + (d < 2 ? 0.16 : 0), x, y), LINE, 1.4);
      stroke([[X(52), 61], [X(60), 58], [X(76), 66]], bone[6], 1);
    }
    paint(poly([[81.5, 82], [88, 94], [85, 97], [81.5, 93], [78, 97], [75, 94]], 0.5), maroon[0], bone[2], 1.6);
    // 歯
    paint(box(81.5, 106, 19, 7.4, 3), LINE);
    for (let k = 0; k < 6; k++) {
      const x = 65.5 + k * 6.4;
      paint(box(x, 103, 2.4, 3.6, 1.4), lit(bone, 2.4, 0.76 - k * 0.03, 0.26));
      paint(box(x, 110, 2.4, 2.6, 1.4), lit(bone, 2, 0.6 - k * 0.03, 0.26));
    }
    stroke([[62, 99], [74, 100], [89, 100], [101, 99]], bone[2], 0.6);
    // ひび
    stroke([[90, 31], [86, 40], [93, 47], [89, 55], [92, 59]], bone[0], 0.8);
    stroke([[93, 47], [101, 50], [104, 56]], bone[0], 0);
    stroke([[91, 31], [88, 40], [95, 47]], bone[7], 0);
    stroke([[46, 57], [52, 54], [55, 47]], bone[2], 0);
  }

  function scene(f) {
    const wave = 0.5 - 0.5 * Math.cos(f / 12 * TAU);
    const level = wave > 0.72 ? 2 : wave > 0.28 ? 1 : 0;
    stamp(layer("frame" + level, () => frame(level)));
    const bob = Math.round(Math.sin(f / 24 * TAU) * 3);
    stamp(layer("bones", bones), 0, Math.round(bob / 3));
    stamp(layer("skull", skull), 0, bob);
    // 眼窩の赤い光
    const flick = [0, 0, 1, 1, 2, 2, 1, 1][f % 8];
    for (const x of [65, 98]) {
      const y = 76 + bob;
      disc(x, y, 4 + flick * 0.5, red[2]);
      disc(x, y, 2.6 + flick * 0.35, red[4]);
      disc(x, y, 1.4 + flick * 0.2, red[7]);
      put(x - 1, y - 1, bone[7]);
    }
    // 警戒の放射線
    if (level === 2) {
      for (const [x, y, dx, dy] of [[25, 25, -1, -1], [138, 25, 1, -1], [25, 138, -1, 1], [138, 138, 1, 1]]) {
        const p = [[x + dx * 2, y + dy * 2], [x + dx * 9, y + dy * 9]];
        stroke(p, LINE, 2.8);
        stroke(p, red[7], 1.3);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_skull_danger_hi;
},
function(){
const gui_arrow_up_buff_hi = (() => {
  // ステータス上昇印　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#08301a");
  const ramps = [
    R("#06402a #0a5c34 #10803c #18a446 #28c452 #4ade62 #7ef084 #bcffb4 #eaffe0"),
    R("#2c5a08 #447c0a #62a00e #86c214 #aadc1e #caee34 #e4fa62 #f4ffa6 #fdffe2")
  ];
  const HW = 59, DEPTH = 9;

  // (cx, y) を頂点とする山形。s は大きさ
  function chevron(y0, s, ramp) {
    if (s < 0.08) return;
    const cx = 81.5, mid = y0 + 32;
    const hw = HW * s;
    const topAt = u => mid + (-32 + u * 38) * s;
    const botAt = u => mid + (-4 + u * 36) * s;
    const x0 = Math.ceil(cx - hw), x1 = Math.floor(cx + hw);
    const dep = Math.round(DEPTH * s);
    for (let x = x0 - 2; x <= x1 + 2; x++) {
      const u = Math.min(1, Math.abs(x - cx) / hw);
      const a = Math.round(topAt(u)), b = Math.round(botAt(u)) + dep;
      const side = x < x0 || x > x1;
      for (let y = a - (side ? 1 : 2); y <= b + (side ? 1 : 2); y++) put(x, y, LINE);
    }
    for (let x = x0; x <= x1; x++) {
      const u = Math.abs(x - cx) / hw, left = x < cx;
      const a = Math.round(topAt(u)), b = Math.round(botAt(u));
      for (let y = a; y <= b; y++) {
        const h = (y - a) / (b - a || 1);
        let v = (left ? 0.6 : 0.43) - h * 0.14 - (left ? 0 : u * 0.06) + (left ? (1 - u) * 0.07 : 0);
        if (y - a < 2) v = left ? 0.94 : 0.8;
        else if (y - a < 6 * s) v += 0.2;
        else if (b - y < 5 * s) v -= 0.17;
        // 面の斜め反射
        const q = (x + (y - a) * 1.1 + 200) % 58;
        if (q < 7 && y - a >= 6 * s && b - y >= 5 * s) v += 0.1;
        if (x === x0 || x === x1) v -= 0.15;
        v += (hash(x, y - a) - 0.5) * 0.04;
        put(x, y, pick(ramp, v, x, y, 0.4));
      }
      put(x, b + 1, LINE);
      for (let y = b + 2; y <= b + dep; y++) {
        const v = (left ? 0.24 : 0.12) - (y - b) * 0.006 + (y === b + 2 ? 0.12 : 0);
        put(x, y, pick(ramp, v, x, y, 0.35));
      }
    }
    const p = Math.round(cx);
    for (let y = Math.round(topAt(0)) + 1; y <= Math.round(botAt(0)); y++) { put(p - 1, y, ramp[7]); put(p, y, ramp[2]); }
    // 内側の刻み線
    for (const side of [-1, 1]) {
      stroke([[cx + side * 5 * s, mid - 15 * s], [cx + side * 50 * s, mid + 14 * s]], ramp[side < 0 ? 7 : 5], 0);
    }
  }

  function plus(x, y, r, c) {
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -2; j <= 2; j++) { if (Math.abs(i) <= r || Math.abs(j) <= 1) { put(x + i, y + j, LINE); put(x + j, y + i, LINE); } }
    for (let i = -r; i <= r; i++) for (let j = -1; j <= 0; j++) { put(x + i, y + j, c); put(x + j, y + i, c); }
  }

  const store = [];
  function render(f) {
    const step = (f % 24) / 24, odd = f >= 24 ? 1 : 0;
    const eased = step * step * (3 - 2 * step) * 0.65 + step * 0.35;
    // 下の段から順に描き、上の段を手前にする
    for (let k = -1; k <= 2; k++) {
      const p = k + eased;
      const y = 68 - p * 46;
      const s = p < 0 ? p + 1 : p > 1 ? 2 - p : 1;
      chevron(Math.round(y), s, ramps[(k + odd + 2) % 2]);
    }
  }

  function scene(f) {
    if (!store[f]) {
      const buf = new Uint32Array(N * N), prev = g;
      g = buf; render(f); g = prev;
      store[f] = buf;
    }
    screen.set(store[f]);
    for (const [x, d, r] of [[22, 0, 5], [141, 11, 4], [30, 25, 3], [134, 33, 5], [17, 37, 3], [146, 45, 3]]) {
      const q = (f * 1 + d) % 24, y = 128 - q * 4.4;
      if (y > 30) plus(x, Math.round(y), q < 18 ? r : Math.max(2, r - 2), ramps[d % 2 ? 1 : 0][q < 12 ? 7 : 5]);
    }
    for (const [x, d] of [[46, 5], [118, 17], [60, 13], [103, 1]]) {
      const q = (f + d) % 24, y = 149 - q * 1.1;
      if (q < 10) { stroke([[x, y], [x, y - 7 + q * 0.5]], LINE, 2.3); stroke([[x, y], [x, y - 7 + q * 0.5]], ramps[0][6], 0.8); }
    }
    const t = (f + 6) % 24;
    if (t < 10) sparkle(27, 33, [2, 4, 7, 9, 10, 8, 6, 4, 3, 2][t], LINE, ramps[1][7]);
    const u = (f + 18) % 24;
    if (u < 9) sparkle(137, 50, [2, 4, 6, 7, 7, 6, 4, 3, 2][u], LINE, ramps[1][7]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_arrow_up_buff_hi;
},
function(){
const gui_arrow_down_debuff_hi = (() => {
  // ステータス低下印　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#1c0524");
  const ramps = [
    R("#240840 #360e5e #4a167e #63209e #7e30ba #9c48d2 #bc6ee6 #dca2f4 #f4d8ff"),
    R("#3a0420 #56082a #760c34 #98123a #ba1c40 #d83048 #ee5662 #ff8c90 #ffc8c4")
  ];
  const HW = 57, DEPTH = 8;

  function chevron(y0, s, ramp, seed) {
    if (s < 0.08) return;
    const cx = 81.5, mid = y0 + 32;
    const hw = HW * s;
    // 両端は棘のように尖り、中央は下へ鋭く伸びる
    const topAt = u => mid + (-32 + (1 - u) * 34 - (u > 0.86 ? (u - 0.86) * 52 : 0)) * s;
    const botAt = u => mid + (-8 + (1 - u) * 40 + (u > 0.74 && u < 0.87 ? (0.065 - Math.abs(u - 0.805)) * 120 : 0)) * s;
    const x0 = Math.ceil(cx - hw), x1 = Math.floor(cx + hw), dep = Math.round(DEPTH * s);
    for (let x = x0 - 2; x <= x1 + 2; x++) {
      const u = Math.min(1, Math.abs(x - cx) / hw);
      const a = Math.round(topAt(u)), b = Math.max(a, Math.round(botAt(u))) + dep;
      const side = x < x0 || x > x1;
      for (let y = a - (side ? 1 : 2); y <= b + (side ? 1 : 2); y++) put(x, y, LINE);
    }
    for (let x = x0; x <= x1; x++) {
      const u = Math.abs(x - cx) / hw, left = x < cx;
      const a = Math.round(topAt(u)), b = Math.max(a, Math.round(botAt(u)));
      for (let y = a; y <= b; y++) {
        const h = (y - a) / (b - a || 1);
        let v = (left ? 0.54 : 0.38) - h * 0.2 + (noise(x * 0.16 + seed, (y - a) * 0.16) - 0.5) * 0.22;
        if (y - a < 2) v = left ? 0.88 : 0.72;
        else if (y - a < 6 * s) v += 0.16;
        else if (b - y < 5 * s) v -= 0.14;
        if (x === x0 || x === x1) v -= 0.15;
        put(x, y, pick(ramp, v, x, y, 0.45));
      }
      put(x, b + 1, LINE);
      for (let y = b + 2; y <= b + dep; y++) put(x, y, pick(ramp, (left ? 0.2 : 0.08) + (y === b + 2 ? 0.14 : 0), x, y, 0.35));
    }
    // 稲妻状のひび
    for (const side of [-1, 1]) {
      const px = cx + side * (side < 0 ? 31 : 22) * s, py = topAt(Math.abs(px - cx) / hw) + 2;
      const p = [[px, py], [px + 5 * s, py + 8 * s], [px - 1 * s, py + 13 * s], [px + 3 * s, py + 21 * s]];
      stroke(p, LINE, 0.8);
      stroke(p.map(q => [q[0] + 2, q[1]]), ramp[6], 0);
    }
    const p = Math.round(cx);
    for (let y = Math.round(topAt(0)) + 1; y <= Math.round(botAt(0)); y++) { put(p - 1, y, ramp[6]); put(p, y, ramp[1]); }
  }

  function drop(x, y, r, ramp) {
    if (r < 1) return;
    const shape = (k, c) => {
      disc(x, y, r + k, c);
      for (let i = 0; i <= r * 2 + k; i++) {
        const w = Math.max(0, (r + k) * (1 - i / (r * 2 + k)));
        for (let dx = -Math.round(w); dx <= Math.round(w); dx++) put(x + dx, y - i, c);
      }
    };
    shape(1.6, LINE);
    shape(0, ramp[5]);
    put(x - 1, y - 1, ramp[8]);
  }

  const store = [];
  function render(f) {
    const step = (f % 24) / 24, odd = f >= 24 ? 1 : 0;
    const eased = step * step * (3 - 2 * step) * 0.5 + step * 0.5;
    // 下へ流れる二段。上の段を手前に重ねる
    for (let k = 2; k >= -1; k--) {
      const p = k - 1 + eased + 0;
      const y = 22 + p * 46;
      const s = p < 0 ? p + 1 : p > 1 ? 2 - p : 1;
      const id = (k - odd + 4) % 2;
      chevron(Math.round(y), s, ramps[id], id * 9.3);
    }
  }

  function scene(f) {
    // 背後に漂う瘴気
    for (const [x, d, r] of [[24, 0, 6], [139, 19, 6], [19, 31, 4], [143, 40, 5], [34, 12, 4], [130, 7, 4]]) {
      const q = (f + d) % 48, y = 134 - q * 2;
      const rr = r * Math.sin((q + 1) / 49 * Math.PI), xx = x + Math.sin(q * 0.26 + d) * 4;
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const m = i * i + j * j;
          if (m <= rr * rr && (m < rr * rr * 0.35 || (i + j) & 1)) put(xx + i, y + j, m < rr * rr * 0.35 ? ramps[0][4] : ramps[0][2]);
        }
      }
    }
    if (!store[f]) {
      const buf = new Uint32Array(N * N), prev = g;
      g = buf; render(f); g = prev;
      store[f] = buf;
    }
    const b = store[f];
    for (let i = 0; i < N * N; i++) if (b[i]) g[i] = b[i];
    // したたる雫
    for (const [x, y0, d, id] of [[81, 134, 0, 0], [31, 98, 13, 1], [131, 98, 28, 0], [62, 128, 36, 1], [103, 126, 20, 1]]) {
      const q = (f + d) % 48;
      if (q < 20) drop(x, y0 + Math.round(q * q * 0.03), Math.min(3.4, 1 + q * 0.18), ramps[id]);
      else if (q < 26) { const s = q - 19; for (const m of [-1, 1]) { disc(x + m * s * 1.6, y0 + 12 - s * 0.6, 1.8, LINE); disc(x + m * s * 1.6, y0 + 12 - s * 0.6, 0.8, ramps[id][6]); } }
    }
    const t = (f + 4) % 24;
    if (t < 8) sparkle(22, 38, [2, 4, 6, 7, 6, 4, 3, 2][t], LINE, ramps[0][6], ramps[0][8]);
    const u = (f + 16) % 24;
    if (u < 8) sparkle(141, 58, [2, 3, 5, 6, 5, 4, 3, 2][u], LINE, ramps[1][6], ramps[1][8]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_arrow_down_debuff_hi;
},
function(){
const gui_mail_gift_box_hi = (() => {
  // プレゼント受信箱　12fps・32コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function ell(cx, cy, rx, ry, a = 0) {
    const m = Math.min(rx, ry), ca = Math.cos(a), sa = Math.sin(a), q = Math.max(rx, ry);
    const ex = a ? q : rx, ey = a ? q : ry;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * m;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  // (ax, ay) を固定して伸縮しながら貼る
  function stretch(L, ax, ay, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0.02 || sy <= 0.02) return;
    const b = L.b;
    const X0 = Math.max(1, Math.floor(ax + (b[0] - ax) * sx + dx)), X1 = Math.min(N - 2, Math.ceil(ax + (b[2] - ax) * sx + dx));
    const Y0 = Math.max(1, Math.floor(ay + (b[1] - ay) * sy + dy)), Y1 = Math.min(N - 2, Math.ceil(ay + (b[3] - ay) * sy + dy));
    for (let y = Y0; y <= Y1; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= N) continue;
      for (let x = X0; x <= X1; x++) {
        const u = Math.round(ax + (x - dx - ax) / sx);
        if (u < 0 || u >= N) continue;
        const c = L.buf[v * N + u];
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 斜めの光帯。輪郭の暗い画素は光らせない
  function sheen(L, pos, w, amt = 0.55, dx = 0, dy = 0) {
    const at = L.at;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N, y = (i / N) | 0, q = x + y * 0.65 - pos;
      if (q < 0 || q >= w + 7) continue;
      if (q >= w && q < w + 4) continue;
      const j = i + dy * N + dx, c = g[j];
      if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 190) g[j] = mix(c, 0xffffffff, q < w * 0.65 ? amt : amt * 0.55);
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }
  function bez(a, c, b, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
    return out;
  }

  const LINE = rgb("#2c1438");
  const DARK = rgb("#4a0418");
  const white = R("#6a5a92 #8a7cae #aba0c8 #c9c0de #e2dcf0 #f3eefb #fdfbff #ffffff");
  const red = R("#4e0418 #72081f #9c0e28 #c61632 #e8263a #fb4448 #ff7460 #ffa888");

  // 紙の地紋（小さな星点）
  const paper = (x, y) => (x % 13 === 3 && y % 11 === 4) || (x % 13 === 9 && y % 11 === 9) ? -0.2 : (hash(x, y) - 0.5) * 0.05;

  function present() {
    // 本体の正面と側面
    paint(poly([[27, 84], [111, 84], [111, 145], [27, 145]], 1.5), (x, y) => {
      let v = 0.76 - (x - 27) / 330 - (y - 84) / 380 + paper(x, y);
      if (y < 95) v -= 0.28 - (y - 84) * 0.018;
      if (x < 31) v += 0.16;
      if (y > 141) v -= 0.2;
      return pick(white, v, x, y);
    }, LINE, 2.4);
    paint(poly([[112, 84], [135, 73], [135, 133], [112, 145]], 0.5), (x, y) => {
      let v = 0.38 - (y - 84) / 500 + paper(x, y);
      if (y < 96 - (x - 112) * 0.5) v -= 0.18;
      return pick(white, v, x, y);
    }, LINE, 2.2);
    // リボン（正面・側面）
    paint(box(69, 115, 10.5, 30, 0), (x, y) => {
      const u = (x - 58.5) / 21;
      let v = 0.62 - u * 0.2 + (u > 0.16 && u < 0.3 ? 0.24 : 0) - (y < 95 ? 0.24 : 0) + (u > 0.82 ? -0.14 : 0);
      return pick(red, v, x, y);
    }, DARK, 1.8);
    paint(poly([[120, 80.5], [128, 76.5], [128, 137], [120, 141]]), (x, y) => pick(red, 0.34 - (y - 80) / 420 + (x === 121 ? 0.2 : 0), x, y), DARK, 1.6);
    // ふた
    paint(poly([[20, 68], [43, 55], [143, 55], [120, 68]]), (x, y) => pick(white, 0.94 - (x - 60) / 700 + (y - 62) / 110 + paper(x, y), x, y), LINE, 2.2);
    paint(poly([[120, 68], [143, 55], [143, 72], [120, 85]], 0.5), (x, y) => pick(white, 0.46 - (y - 62) / 200, x, y), LINE, 2.2);
    paint(box(70, 76.5, 50, 8.5, 1.5), (x, y) => {
      let v = 0.82 - (x - 20) / 330 + paper(x, y);
      if (y < 71) v += 0.2;
      if (y > 82) v -= 0.22;
      return pick(white, v, x, y);
    }, LINE, 2.4);
    // ふたの上と側面のリボン
    paint(poly([[59, 68], [82, 55], [102, 55], [80, 68]]), (x, y) => pick(red, 0.72 - (x - 60) / 200 + (y - 62) / 100, x, y), DARK, 1.6);
    paint(poly([[34, 63], [40, 59.5], [140, 59.5], [134, 63]]), (x, y) => pick(red, 0.66 - (x - 40) / 420, x, y), DARK, 1.2);
    paint(box(69, 76.5, 10.5, 8.5, 0), (x, y) => {
      const u = (x - 58.5) / 21;
      return pick(red, 0.72 - u * 0.2 + (u > 0.16 && u < 0.3 ? 0.22 : 0) - (y > 82 ? 0.2 : 0), x, y);
    }, DARK, 1.8);
    paint(poly([[129, 63], [136, 59.5], [136, 76], [129, 80]]), red[2], DARK, 1.4);

    // 蝶結びの垂れ
    for (const m of [1, -1]) {
      const X = x => 78 + m * (x - 78);
      paint(poly([[X(74), 55], [X(64), 57], [X(46), 70], [X(54), 70], [X(57), 76], [X(76), 61]], 0.8), lit(red, 4, (x, y) => 0.5 - (y - 55) / 80, 0.24), DARK, 2);
    }
    // 蝶結びの輪
    for (const m of [1, -1]) {
      const X = x => 78 + m * (x - 78);
      const loop = poly([].concat(bez([X(75), 50], [X(52), 18], [X(38), 30], 10), bez([X(38), 30], [X(28), 46], [X(50), 57], 10).slice(1), bez([X(50), 57], [X(64), 60], [X(75), 55], 6).slice(1)), 1);
      paint(loop, lit(red, 8, (x, y) => 0.6 - (y - 36) / 90 - (x - 78) / 300, 0.32), DARK, 2.4);
      const hole = poly([].concat(bez([X(70), 49], [X(54), 31], [X(45), 37], 8), bez([X(45), 37], [X(41), 48], [X(70), 51], 8).slice(1)), 0.5);
      paint(hole, (x, y) => pick(red, 0.12 + (y - 36) / 60, x, y), red[1], 1.4);
      stroke(bez([X(68), 38], [X(51), 24], [X(40), 35], 10), m > 0 ? red[7] : red[6], 0.6);
      stroke([[X(60), 55], [X(71), 53]], red[1], 0.6);
    }
    paint(box(78, 52, 9, 9.5, 5), lit(red, 6, 0.62, 0.36), DARK, 2.4);
    disc(74.5, 48, 1.8, red[7]);
  }

  const badgeRed = R("#6a0418 #a00a24 #d81830 #fa3a40 #ff6c5c #ffb0a0 #ffe4dc");
  function badge(r) {
    paint(circ(135, 40, r + 3.2), white[7], DARK, 2.2);
    paint(circ(135, 40, r), (x, y) => pick(badgeRed, 0.74 - Math.hypot(x - 131, y - 35) / (r * 2.4), x, y));
    paint(ell(130.5, 35.5, r * 0.3, r * 0.2, -0.7), badgeRed[6]);
    put(134, 33, badgeRed[6]);
  }

  function scene(f) {
    let sx = 1, sy = 1, hop = 0;
    const seq = [[1.04, 0.95, 0], [1.07, 0.91, 0], [0.96, 1.05, -3], [0.94, 1.07, -8], [0.96, 1.04, -11], [1, 1, -12], [0.99, 1.01, -10], [0.97, 1.03, -5], [1.07, 0.92, 0], [1.05, 0.94, 0], [0.99, 1.02, -2], [1, 1, 0], [1.02, 0.98, 0]];
    if (f >= 4 && f < 4 + seq.length) [sx, sy, hop] = seq[f - 4];
    const L = layer("box", present);
    // 足元の影
    const w = 55 + hop * 1.4;
    paint(ell(81.5, 150, w, 4.6), (x, y) => (x + y) % 2 ? rgb("#8a80a8") : rgb("#6e648c"));
    stretch(L, 81.5, 146, sx, sy, 0, hop);
    if (f >= 19 && f < 31) sheen(L, (f - 19) * 16 - 2, 14, 0.6);
    const beat = [0, 1.6, 2.4, 1.4, 0, -0.6, 0, 0][(f >> 0) % 16 % 8] * (f % 16 < 8 ? 1 : 0);
    badge(13 + Math.round(beat));
    const a = (f + 12) % 32;
    if (a < 12) sparkle(51, 34, [2, 4, 7, 9, 11, 10, 8, 6, 5, 4, 3, 2][a], DARK);
    const b = (f + 26) % 32;
    if (b < 10) sparkle(147, 112, [2, 3, 5, 7, 7, 6, 4, 3, 2, 2][b], LINE);
    const c = (f + 2) % 32;
    if (c < 10) sparkle(16, 52, [2, 3, 5, 6, 6, 5, 4, 3, 2, 2][c], LINE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_mail_gift_box_hi;
},
function(){
const gui_retry_loop_hi = (() => {
  // リトライやり直し　12fps・36コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function ell(cx, cy, rx, ry, a = 0) {
    const m = Math.min(rx, ry), ca = Math.cos(a), sa = Math.sin(a), q = Math.max(rx, ry);
    const ex = a ? q : rx, ey = a ? q : ry;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * m;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  function uni(...list) {
    return shape((x, y) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) d = Math.min(d, list[i].f(x, y));
      return d;
    }, Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])), Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3])));
  }
  const cut = (a, c) => shape((x, y) => Math.max(a.f(x, y), -c.f(x, y)), a.b[0], a.b[1], a.b[2], a.b[3]);
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // 斜めの光帯。輪郭の暗い画素は光らせない
  function sheen(L, pos, w, amt = 0.55, dx = 0, dy = 0) {
    const at = L.at;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N, y = (i / N) | 0, q = x + y * 0.65 - pos;
      if (q < 0 || q >= w + 7) continue;
      if (q >= w && q < w + 4) continue;
      const j = i + dy * N + dx, c = g[j];
      if (c && (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 190) g[j] = mix(c, 0xffffffff, q < w * 0.65 ? amt : amt * 0.55);
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#4a1604");
  const DARK = rgb("#7a2a04");
  const orange = R("#6e2204 #8e3204 #ae4406 #cc5a08 #e8720a #fb8c12 #ffa826 #ffc448 #ffdc78 #fff0b4");
  const white = R("#c8927a #ddb6a0 #efd8c8 #fbeee4 #fffaf4 #ffffff");

  function side() {
    paint(uni(circ(81.5, 86, 64), box(81.5, 81.5, 64, 4.5, 0)), (x, y) => {
      let v = 0.26 - (x - 81) / 330;
      if (y > 141) v += 0.08;
      const u = (x - 17.5) / 128;
      if (u > 0.08 && u < 0.2) v += 0.2;
      return pick(orange, v, x, y);
    }, LINE, 2.6);
  }

  function top() {
    paint(circ(81.5, 77, 64), lit(orange, 7, (x, y) => 0.82 - (x + y - 158) / 500, 0.24), LINE, 2.4);
    paint(circ(81.5, 77, 55), orange[2]);
    paint(circ(81.5, 78, 53), orange[8]);
    paint(circ(81.5, 77, 52.5), (x, y) => {
      const r = Math.hypot(x - 81.5, y - 77), a = Math.atan2(y - 77, x - 81.5);
      let v = 0.64 - (y - 77) / 200 - (x - 81) / 420 + Math.pow(r / 52.5, 3) * -0.1;
      v += (noise(a * 40, r * 0.22) - 0.5) * 0.09;
      return pick(orange, v, x, y);
    });
    // 上側の艶
    paint(cut(circ(81.5, 77, 48.5), circ(83, 89, 49)), (x, y) => y < 50 ? orange[9] : orange[8]);
    paint(ell(47, 60, 4, 2.4, -1), white[5]);
  }

  const SPAN = 112, field = new Float32Array(SPAN * SPAN);

  // 回転する矢印。turn は回転角
  function arrow(turn, cy) {
    const cx = 81.5, R0 = 31, HALF = 8.6;
    const start = -0.35 + turn, sweep = 5.0;
    const end = start + sweep;
    const pt = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    const e0 = pt(start, R0), e1 = pt(end, R0);
    const ring = shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      let a = Math.atan2(dy, dx) - start;
      a -= Math.floor(a / TAU) * TAU;
      if (a <= sweep) return Math.abs(Math.sqrt(dx * dx + dy * dy) - R0) - HALF;
      return Math.min(Math.hypot(x - e0[0], y - e0[1]), Math.hypot(x - e1[0], y - e1[1]) + 3) - HALF;
    }, cx - 42, cy - 42, cx + 42, cy + 42);
    const head = poly([pt(end - 0.04, R0 + 19), pt(end + 0.68, R0 - 1), pt(end - 0.04, R0 - 19)], 1.5);
    const ox = Math.round(cx) - 55, oy = Math.round(cy) - 55;
    for (let j = 0; j < SPAN; j++) {
      for (let i = 0; i < SPAN; i++) {
        const x = ox + i, y = oy + j, far = Math.abs(Math.hypot(x - cx, y - cy) - R0) > 24;
        field[j * SPAN + i] = far ? 99 : Math.min(ring.f(x, y), head.f(x, y));
      }
    }
    // 落ち影
    for (let j = 5; j < SPAN; j++) {
      for (let i = 2; i < SPAN; i++) if (field[(j - 5) * SPAN + i - 2] <= 0) put(ox + i, oy + j, DARK);
    }
    for (let j = 1; j < SPAN - 1; j++) {
      for (let i = 1; i < SPAN - 1; i++) {
        const k = j * SPAN + i, d = field[k], x = ox + i, y = oy + j;
        if (d > 2.2) continue;
        if (d > 0) { put(x, y, LINE); continue; }
        let v = 0.88 - (y - cy) / 260;
        if (d > -6) {
          const gx = field[k + 1] - field[k - 1], gy = field[k + SPAN] - field[k - SPAN];
          v -= (gx * 0.6 + gy * 0.8) / (Math.hypot(gx, gy) || 1) * 0.34 * (1 + 0.55 * d / 6);
        }
        put(x, y, pick(white, v, x, y));
      }
    }
  }

  function scene(f) {
    let turn = 0, press = 0;
    if (f >= 3 && f < 23) {
      const p = (f - 3) / 20;
      turn = (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2) * TAU;
    } else if (f >= 23 && f < 31) turn = [0.16, 0.22, 0.14, 0.04, -0.06, -0.07, -0.03, 0][f - 23];
    press = [0, 2, 4, 5, 4, 2, 0, -1, -1, 0][f] || 0;
    if (f >= 22 && f < 30) press = [0, 2, 4, 3, 0, -2, -1, 0][f - 22];
    stamp(layer("side", side));
    stamp(layer("top", top), 0, press);
    arrow(turn, 77 + press);
    // 回転の風
    if (f >= 8 && f < 19) {
      for (const off of [0, Math.PI]) {
        const p = [];
        for (let k = 0; k <= 8; k++) {
          const a = turn + off - 1.5 + k * 0.1;
          p.push([81.5 + Math.cos(a) * 47, 77 + press + Math.sin(a) * 47]);
        }
        stroke(p, orange[9], 0, 1.6);
      }
    }
    if (f >= 25 && f < 33) sheen(layer("top"), (f - 25) * 22, 18, 0.5, 0, press);
    const a = (f + 10) % 36;
    if (a < 12) sparkle(132, 26, [3, 5, 8, 10, 12, 11, 9, 7, 5, 4, 3, 2][a], LINE);
    const b = (f + 28) % 36;
    if (b < 10) sparkle(24, 128, [2, 4, 5, 7, 7, 5, 4, 3, 2, 2][b], LINE);
    const c = (f + 18) % 36;
    if (c < 8) sparkle(21, 32, [2, 3, 5, 6, 5, 4, 3, 2][c], LINE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_retry_loop_hi;
},
function(){
const gui_home_castle_hi = (() => {
  // 拠点へ戻る城印　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  const circ = (cx, cy, r) => shape((x, y) => Math.hypot(x - cx, y - cy) - r, cx - r, cy - r, cx + r, cy + r);
  function ell(cx, cy, rx, ry, a = 0) {
    const m = Math.min(rx, ry), ca = Math.cos(a), sa = Math.sin(a), q = Math.max(rx, ry);
    const ex = a ? q : rx, ey = a ? q : ry;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      return (Math.hypot((dx * ca + dy * sa) / rx, (dy * ca - dx * sa) / ry) - 1) * m;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  function uni(...list) {
    return shape((x, y) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) d = Math.min(d, list[i].f(x, y));
      return d;
    }, Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])), Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3])));
  }
  const both = (a, c) => shape((x, y) => Math.max(a.f(x, y), c.f(x, y)), a.b[0], a.b[1], a.b[2], a.b[3]);
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const LINE = rgb("#0c1448");
  const DARK = rgb("#16246a");
  const rim = R("#28407c #3c5c9c #5880bc #7ea8da #aacdf0 #d4eaff #f4fbff");
  const blue = R("#0e1e72 #142c92 #1a3eae #2354c8 #2f70dc #4592ec #68b4f6 #98d4fc");
  const stone = R("#5c6ca8 #8290c4 #a8b6dc #c8d4ee #e2eafa #f4f8ff #ffffff");
  const roof = R("#5c78b8 #7c9ad2 #a0bcea #c4dafa #e4f0ff #ffffff");
  const gold = R("#8a4c08 #c47c0c #f0ae18 #ffd840 #fff4a0");

  function button() {
    paint(circ(81.5, 81.5, 68), lit(rim, 9, (x, y) => 0.66 - (x + y - 163) / 440, 0.34, (x, y) => (noise(x * 0.06, y * 0.06) - 0.5) * 0.08), LINE, 2.8);
    paint(circ(81.5, 81.5, 58.5), LINE);
    paint(circ(81.5, 81.5, 56.5), (x, y, d) => {
      const r = Math.hypot(x - 81.5, y - 66);
      let v = 0.72 - r / 125 + (y > 116 ? (y - 116) / 90 : 0);
      if (d < 6 && x + y < 158) v -= 0.22;
      return pick(blue, v, x, y);
    });
    // 夜空の小星
    for (const [x, y, r] of [[44, 58, 2], [118, 52, 1], [126, 80, 2], [36, 84, 1], [58, 38, 1], [106, 36, 2], [132, 99, 1], [31, 101, 1]]) {
      disc(x, y, r > 1 ? 1 : 0, rim[5]);
      if (r > 1) for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) put(x + i, y + j, rim[3]);
    }
    // 丘
    const hill = both(ell(81.5, 142, 66, 25), circ(81.5, 81.5, 56.5));
    paint(hill, lit(blue, 5, (x, y) => 0.22 - (y - 120) / 150, 0.34, (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14));
  }

  function brick(x, y) {
    const row = Math.floor(y / 6), off = (row & 1) * 5;
    return (y % 6 === 0 || (x + off) % 10 === 0) ? -0.15 : (hash(Math.floor((x + off) / 10), row) - 0.5) * 0.13;
  }

  function wall(x0, y0, x1, y1, tone) {
    paint(box((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, 0.5), (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let v = tone - u * 0.26 + brick(x, y);
      if (x - x0 < 2) v += 0.2;
      if (y - y0 < 4) v -= 0.22;
      return pick(stone, v, x, y, 0.4);
    }, LINE, 1.8);
  }

  function merlons(x0, x1, y, n, tone) {
    const step = (x1 - x0) / (n * 2 - 1);
    for (let k = 0; k < n; k++) {
      const x = x0 + k * 2 * step;
      paint(box(x + step / 2, y - 3, step / 2, 4, 0.5), (px, py) => pick(stone, tone - (px - x0) / (x1 - x0) * 0.24 + (py < y - 5 ? 0.18 : 0), px, py), LINE, 1.6);
    }
    paint(box((x0 + x1) / 2, y + 2.5, (x1 - x0) / 2 + 2, 2.6, 0.5), (px, py) => pick(stone, py < y + 2 ? tone + 0.12 : tone - 0.28, px, py), LINE, 1.6);
  }

  function cone(cx, y, w, h) {
    paint(poly([[cx - w, y], [cx - w * 0.52, y - h * 0.42], [cx, y - h], [cx + w * 0.52, y - h * 0.42], [cx + w, y]], 0.5), (x, py) => {
      const u = (x - cx) / w;
      let v = 0.7 - u * 0.42;
      if ((py + Math.abs(x - cx) / 3 | 0) % 5 === 0) v -= 0.17;
      return pick(roof, v, x, py, 0.4);
    }, LINE, 2);
    disc(cx, y - h - 1, 2.6, LINE);
    disc(cx, y - h - 1, 1.2, gold[3]);
  }

  function arch(cx, y0, y1, w, fill, edge) {
    paint(uni(box(cx, (y0 + y1) / 2, w, (y1 - y0) / 2, 0), circ(cx, y0, w)), fill, edge, 1.8);
  }

  function castle() {
    // 奥の塔
    wall(63, 60, 100, 100, 0.84);
    cone(81.5, 61, 22, 27);
    arch(81.5, 71, 78, 4, (x, y) => pick(blue, 0.12 + (y - 67) / 30, x, y), stone[1]);
    put(81, 69, gold[3]); put(82, 69, gold[3]);
    // 城壁
    wall(50, 92, 113, 127, 0.86);
    merlons(52, 111, 91, 6, 0.9);
    // 左右の塔
    for (const m of [-1, 1]) {
      const cx = 81.5 + m * 34;
      wall(cx - 11, 76, cx + 11, 127, m < 0 ? 0.96 : 0.76);
      paint(box(cx, 76, 14, 3, 1), (x, y) => pick(stone, y < 76 ? 0.84 : 0.46, x, y), LINE, 1.8);
      cone(cx, 72, 15, 24);
      arch(cx, 89, 97, 3.4, (x, y) => pick(blue, 0.14 + (y - 86) / 40, x, y), stone[1]);
      stroke([[cx - 3, 93], [cx + 3, 93]], stone[3], 0);
      arch(cx, 110, 115, 2.4, DARK, stone[1]);
    }
    // 城門
    arch(81.5, 111, 127, 12.5, stone[2], LINE);
    arch(81.5, 112, 127, 9.5, (x, y) => {
      let v = 0.04 + (y - 102) / 110;
      if ((x - 72) % 5 === 0 || (y - 104) % 6 === 0) v += 0.2;
      return pick(blue, v, x, y);
    }, LINE);
    for (let a = Math.PI; a <= TAU + 0.01; a += Math.PI / 6) stroke([[81.5 + Math.cos(a) * 10.5, 111 + Math.sin(a) * 10.5], [81.5 + Math.cos(a) * 12.5, 111 + Math.sin(a) * 12.5]], stone[0], 0);
    for (const x of [63, 100]) arch(x, 103, 109, 2.6, DARK, stone[2]);
    // 石段
    paint(box(81.5, 130, 38, 3, 1), (x, y) => pick(stone, y < 130 ? 0.82 : 0.48, x, y), LINE, 1.8);
    paint(box(81.5, 134.5, 20, 2, 1), (x, y) => pick(stone, y < 135 ? 0.66 : 0.34, x, y), LINE, 1.6);
  }

  function flag(x, y, len, f, ph) {
    stroke([[x, y + 10], [x, y - 4]], LINE, 2);
    stroke([[x, y + 10], [x, y - 4]], stone[5], 0.6);
    const cols = [];
    for (let i = 1; i <= len; i++) {
      const u = i / len, w = (u * 1.1 - f / 16) * TAU + ph;
      const off = Math.sin(w) * 2.8 * u;
      cols.push([x + i, Math.round(y - 4 + off + u * 1.5), Math.round(y + 7 + off - u * 3.5), Math.cos(w)]);
    }
    for (const [cx, a, b] of cols) for (let py = a - 2; py <= b + 2; py++) put(cx + 1, py, LINE);
    for (const [cx, a, b, s] of cols) for (let py = a; py <= b; py++) put(cx, py, pick(gold, 0.66 - s * 0.24 - (py - a) / (b - a + 1) * 0.16, cx, py));
  }

  function scene(f) {
    const glow = 0.5 - 0.5 * Math.cos(f / 24 * TAU);
    stamp(layer("button", button));
    // 城の後ろの光輪
    for (let y = 27; y < 137; y++) {
      for (let x = 27; x < 137; x++) {
        const r = Math.hypot(x - 81.5, y - 81.5), q = r - 44 - glow * 6;
        if (q > 0 && q < 7 && r < 55 && (q < 3 || (x + y) % 2 === 0)) g[y * N + x] = mix(g[y * N + x], rgb("#a8e4ff"), 0.18 + glow * 0.2);
      }
    }
    // 枠の光
    const L = layer("button"), head = f / 48 * TAU - 2.35;
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], x = i % N - 81.5, y = ((i / N) | 0) - 81.5;
      if (x * x + y * y < 3600 || g[i] === LINE) continue;
      let d = Math.atan2(y, x) - head;
      d = Math.abs(d - Math.round(d / TAU) * TAU);
      if (d < 0.5) g[i] = mix(g[i], 0xffffffff, d < 0.2 ? 0.7 : 0.38);
      else if (glow > 0.7) g[i] = mix(g[i], 0xffffffff, 0.18);
    }
    stamp(layer("castle", castle));
    flag(81.5, 29, 16, f, 0);
    flag(47, 43, 13, f, 2);
    flag(115, 43, 13, f, 4);
    const a = (f + 6) % 24;
    if (a < 10) sparkle(f < 18 || f >= 42 ? 42 : 122, f < 18 || f >= 42 ? 62 : 66, [2, 3, 5, 7, 7, 6, 4, 3, 2, 2][a], 0, rim[4]);
    const b = (f + 38) % 48;
    if (b < 12) sparkle(35, 33, [2, 4, 7, 9, 10, 9, 7, 6, 5, 4, 3, 2][b], LINE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_home_castle_hi;
},
function(){
const fx_spark_electric_hi = (() => {
  // 青い電撃火花　12fps・24コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }

  const NAVY = rgb("#0a1660");
  const BLUE = rgb("#1746c8");
  const AZURE = rgb("#1e8cf0");
  const CYAN = rgb("#52dcff");
  const PALE = rgb("#b8f6ff");
  const WHITE = rgb("#ffffff");
  const CX = 81.5, CY = 81.5;

  // 状態ごとの稲妻の折れ線を作る
  function bolts(state) {
    const list = [];
    const rnd = (a, b) => hash(a * 31 + state * 97 + 5, b * 57 + 11) - 0.5;
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * TAU - 1.35 + rnd(k, 1) * 0.42;
      const len = (k % 2 ? 60 : 68) + rnd(k, 2) * 8;
      const ux = Math.cos(a), uy = Math.sin(a), pts = [[CX + ux * 9, CY + uy * 9]];
      for (let s = 1; s <= 4; s++) {
        const d = 9 + (len - 9) * (s === 4 ? 1 : s / 4 + rnd(k, 40 + s) * 0.14);
        const j = s === 4 ? rnd(k, 20) * 8 : ((s + k) % 2 ? 1 : -1) * (5 + (rnd(k, 3 + s) + 0.5) * 8);
        pts.push([CX + ux * d - uy * j, CY + uy * d + ux * j]);
      }
      list.push({ pts, w: 1 });
      // 枝分かれ
      const from = pts[2 + (k % 2)], side = rnd(k, 30) > 0 ? 1 : -1, ba = a + side * (0.55 + rnd(k, 31) * 0.3);
      const bl = 17 + rnd(k, 32) * 8;
      const mid = [from[0] + Math.cos(ba) * bl * 0.55 - Math.sin(ba) * side * 4, from[1] + Math.sin(ba) * bl * 0.55 + Math.cos(ba) * side * 4];
      const end = [from[0] + Math.cos(ba) * bl, from[1] + Math.sin(ba) * bl];
      list.push({ pts: [from, mid, end], w: 0.55 });
    }
    return list;
  }

  function render(state) {
    const list = bolts(state);
    const pass = (c, r0, r1) => { for (const b of list) stroke(b.pts, c, r0 * b.w + 0.2, r1 * b.w); };
    pass(NAVY, 6.2, 1.9);
    pass(BLUE, 4.7, 1.1);
    pass(AZURE, 3.4, 0.6);
    pass(CYAN, 2.1, 0.2);
    pass(WHITE, 0.9, 0);
    // 中心の放電球
    const spin = state * 1.7;
    for (let y = 56; y <= 107; y++) {
      for (let x = 56; x <= 107; x++) {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        const spike = Math.pow(Math.abs(Math.sin(a * 4 + spin)), 6) * 7 + (noise(a * 5 + state * 3.1, state) - 0.5) * 5;
        const q = r - spike;
        if (q > 19) continue;
        const c = q > 17 ? NAVY : q > 14.5 ? BLUE : q > 12 ? AZURE : q > 9.5 ? CYAN : q > 7 ? PALE : WHITE;
        g[y * N + x] = c;
      }
    }
    // 球の表面を走る細い放電
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + state * 2.3;
      const p = [];
      for (let s = 0; s <= 4; s++) {
        const q = a + s * 0.45, r = 9 + (hash(state + s, k * 7) - 0.5) * 8;
        p.push([CX + Math.cos(q) * r, CY + Math.sin(q) * r]);
      }
      stroke(p, CYAN, 0.6);
    }
  }

  // 周囲を跳ねる放電の弧と火花
  function extras(f) {
    const state = f >> 1;
    for (let k = 0; k < 3; k++) {
      const a = hash(state, k * 13 + 3) * TAU, r = 40 + hash(k, state * 5 + 1) * 18;
      const p = [];
      for (let s = 0; s <= 4; s++) {
        const q = a + s * 0.12, rr = r + (s % 2 ? 5 : -2);
        p.push([CX + Math.cos(q) * rr, CY + Math.sin(q) * rr]);
      }
      stroke(p, BLUE, 1.9);
      stroke(p, PALE, 0.6);
    }
    for (let k = 0; k < 10; k++) {
      const q = (f + k * 5) % 12, a = k * 2.4 + 0.3 + Math.floor((f + k * 5) / 12) % 2 * 0.5;
      const r = 24 + q * 4.1 + (k % 3) * 2, x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r;
      const s = q < 5 ? 3 : q < 9 ? 2 : 1;
      for (let j = -s - 1; j <= s + 1; j++) for (let i = -s - 1; i <= s + 1; i++) {
        const m = Math.abs(i) + Math.abs(j);
        if (m <= s + 1) put(x + i, y + j, m <= s - 2 ? WHITE : m <= s - 1 ? PALE : m <= s ? AZURE : NAVY);
      }
    }
  }

  const store = [];
  function scene(f) {
    const state = f >> 1;
    if (!store[state]) {
      const buf = new Uint32Array(N * N), prev = g;
      g = buf; render(state); g = prev;
      store[state] = buf;
    }
    extras(f);
    const b = store[state];
    for (let i = 0; i < N * N; i++) if (b[i]) g[i] = b[i];
    // 奇数コマは芯を明滅させる
    if (f & 1) {
      for (let i = 0; i < N * N; i++) {
        if (g[i] === CYAN) g[i] = PALE;
        else if (g[i] === AZURE && ((i % N) + ((i / N) | 0)) % 2 === 0) g[i] = CYAN;
      }
    }
    const t = f % 12;
    if (t < 7) sparkle(Math.floor(f / 12) ? 131 : 34, Math.floor(f / 12) ? 38 : 128, [2, 4, 7, 8, 6, 4, 2][t], NAVY, PALE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_spark_electric_hi;
},
function(){
const fx_fire_ball_spin_hi = (() => {
  // 燃える火球　12fps・24コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  // 描き終えた絵の外周に輪郭を足す
  function outline(c, passes = 2) {
    for (let p = 0; p < passes; p++) {
      const add = [];
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
          if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
        }
      }
      for (let k = 0; k < add.length; k++) g[add[k]] = c;
    }
  }

  const LINE = rgb("#3a0408");
  const fire = R("#6e0a10 #98120e #c4200c #e83c08 #fa6008 #ff860c #ffaa18 #ffcc2c #ffe652 #fff696 #ffffe0");
  const HX = 102, HY = 62, RAD = 35;
  const DX = -0.74, DY = 0.673;
  // 尾の筋：[横位置, 長さ, 太さ]
  const TONGUES = [[0, 104, 24], [-21, 76, 12], [20, 86, 13]];

  // 横方向に周期 px で繰り返すノイズ
  function loopNoise(x, y, px) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i0 = ((xi % px) + px) % px, i1 = (i0 + 1) % px;
    const a = hash(i0, yi), b = hash(i1, yi), c = hash(i0, yi + 1), d = hash(i1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function render(f) {
    const t = f / 24;
    for (let y = 10; y <= 154; y++) {
      for (let x = 8; x <= 150; x++) {
        const dx = x - HX, dy = y - HY, r = Math.hypot(dx, dy);
        const along = dx * DX + dy * DY, across = dx * -DY + dy * DX;
        if (r > 48 && (along < 0 || Math.abs(across) > 44)) continue;
        let heat = -1;
        // 尾：後ろへ尖って流れる三筋の炎
        if (along > 0) {
          const flow = loopNoise(along * 0.085 - t * 8, across * 0.11 + 7, 8);
          const fine = loopNoise(along * 0.17 - t * 16, across * 0.21 + 31, 16);
          for (let n = 0; n < 3; n++) {
            const len = TONGUES[n][1], k = along / len;
            if (k >= 1) continue;
            const c = TONGUES[n][0] * (1 - k * 0.25) + Math.sin(along * 0.1 - t * TAU * 2 + n * 2.1) * 7.5 * k;
            const w = TONGUES[n][2] * Math.pow(1 - k, 0.8) + (flow - 0.5) * 9 * (1 - k);
            const u = Math.abs(across - c) / w;
            if (w < 0.8 || u > 1) continue;
            const h = 0.16 + (1 - u) * 0.62 * (1 - k * 0.6) + (fine - 0.5) * 0.3 + (1 - k) * 0.12 - k * 0.08;
            if (h > heat) heat = h;
          }
        }
        // 頭：渦を巻く火球
        const a = Math.atan2(dy, dx);
        const turb = loopNoise((a / TAU + 0.5) * 12 - t * 12, r * 0.13, 12);
        const edge = RAD + (turb - 0.5) * 10 * (1 - Math.max(0, -along) / RAD * 0.6);
        if (r < edge) {
          const q = r / edge;
          const swirl = Math.sin(a * 2 + r * 0.27 - t * TAU * 3);
          const core = Math.hypot(x - HX - 5, y - HY + 4);
          let h = 0.86 - q * 0.48 + swirl * 0.25 * Math.min(1, q * 2.2) + (turb - 0.5) * 0.12;
          if (core < 14) h += (14 - core) / 24;
          if (q > 0.9) h += 0.1;
          heat = Math.max(heat, h);
        }
        if (heat > 0.07) g[y * N + x] = pick(fire, (heat - 0.07) * 0.98, x, y, 0.35);
      }
    }
    outline(LINE, 2);
  }

  function embers(f) {
    for (let k = 0; k < 16; k++) {
      const q = (f + k * 7) % 24, p = q / 24;
      const along = 24 + p * (60 + (k % 4) * 9);
      const across = ((k * 37) % 61 - 30) * (0.55 + p * 0.75) + Math.sin(q * 0.5 + k) * 3;
      const x = HX + DX * along - DY * across, y = HY + DY * along + DX * across;
      if (x < 14 || x > 150 || y > 150 || y < 14) continue;
      const r = (1 - p) * (k % 3 === 0 ? 3.6 : 2.4) + 0.6;
      for (let j = -5; j <= 5; j++) {
        for (let i = -5; i <= 5; i++) {
          const m = Math.abs(i) + Math.abs(j);
          if (m <= r + 1.2) put(x + i, y + j, m <= r - 1.2 ? fire[9] : m <= r ? fire[p < 0.5 ? 6 : 4] : LINE);
        }
      }
    }
  }

  const store = [];
  function scene(f) {
    if (!store[f]) {
      const buf = new Uint32Array(N * N), prev = g;
      g = buf; embers(f); render(f); g = prev;
      store[f] = buf;
    }
    screen.set(store[f]);
    // 中心の閃き
    const t = (f + 2) % 12;
    if (t < 8) sparkle(HX + 9, HY - 8, [3, 5, 8, 10, 9, 7, 5, 3][t], 0, fire[9]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_fire_ball_spin_hi;
},
function(){
const fx_ice_freeze_ring_hi = (() => {
  // 氷結の輪　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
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
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  function poly(p, r = 0) {
    const n = p.length, xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[j][0] - ax, ey = p[j][1] - ay, wx = x - ax, wy = y - ay;
        let t = (wx * ex + wy * ey) / (ex * ex + ey * ey || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const bx = wx - ex * t, by = wy - ey * t, dd = bx * bx + by * by;
        if (dd < d) d = dd;
        const c1 = y >= ay, c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(d) - r;
    }, Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r);
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }
  function stroke(pts, c, r0, r1 = r0) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= m; i++) {
        const t = i / m, u = (k + t) / n;
        disc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r0 + (r1 - r0) * u, c);
      }
    }
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const smooth = p => { const q = clamp(p); return q * q * (3 - 2 * q); };
  const back = p => { const q = clamp(p) - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; };

  const LINE = rgb("#0e2a66");
  const ice = R("#154290 #1c60b4 #2a84d2 #46a8e8 #70c8f4 #9ee2fc #c8f2ff #e8fbff #ffffff");
  const CX = 81.5, CY = 81.5;

  // 放射状に伸びる氷柱。左右の面と稜線で立体にする
  function crystal(a, r0, r1, w, tone) {
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const P = (s, t) => [CX + ux * s + vx * t, CY + uy * s + vy * t];
    const mid = r0 + (r1 - r0) * 0.62;
    const body = poly([P(r0, -w * 0.4), P(mid, -w), P(r1, 0), P(mid, w), P(r0, w * 0.4)]);
    const lightSide = vx * -0.6 + vy * -0.8 > 0 ? 1 : -1;
    paint(body, (x, y, d) => {
      const s = (x - CX) * ux + (y - CY) * uy, t = (x - CX) * vx + (y - CY) * vy;
      const lit0 = t * lightSide > 0;
      let v = tone + (lit0 ? 0.18 : -0.2) + (s - r0) / (r1 - r0) * 0.16;
      if (d < 1.4) v += lit0 ? 0.24 : 0.08;
      if (Math.abs(t) < 0.75) v = 0.98;
      // 内部の結晶面
      if ((s + Math.abs(t) * 1.6) % 13 < 2.2 && Math.abs(t) > 1) v += lit0 ? 0.13 : 0.18;
      return pick(ice, v, x, y, 0.35);
    }, LINE, 2.2);
  }

  function snowflake(scale, spin) {
    const arms = [], L = 27 * scale;
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 - Math.PI / 2 + spin;
      const P = (s, t) => [CX + Math.cos(a) * s - Math.sin(a) * t, CY + Math.sin(a) * s + Math.cos(a) * t];
      arms.push([P(0, 0), P(L, 0)]);
      for (const [at, len] of [[0.46, 9], [0.72, 6.5]]) {
        arms.push([P(L * at, 0), P(L * at + len * 0.65, len * 0.75)]);
        arms.push([P(L * at, 0), P(L * at + len * 0.65, -len * 0.75)]);
      }
    }
    for (const p of arms) stroke(p, LINE, 3.4);
    for (const p of arms) stroke(p, ice[5], 1.6);
    for (const p of arms) stroke(p, ice[8], 0.5);
    const hex = [], inner = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 - Math.PI / 2 + spin;
      hex.push([CX + Math.cos(a) * 9.5 * scale, CY + Math.sin(a) * 9.5 * scale]);
      inner.push([CX + Math.cos(a) * 4.5 * scale, CY + Math.sin(a) * 4.5 * scale]);
    }
    paint(poly(hex), lit(ice, 5, (x, y) => 0.68 - (x - CX + y - CY) / 60, 0.28), LINE, 2);
    paint(poly(inner), ice[7], ice[3], 1.2);
  }

  // 凍った地面の輪
  function frost(radius, f) {
    for (let y = 30; y <= 133; y++) {
      for (let x = 30; x <= 133; x++) {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
        if (r < radius - 9 || r > radius + 9) continue;
        const a = Math.atan2(dy, dx);
        const bump = (noise((a + Math.PI) * 11, 2.5) - 0.5) * 5;
        const d = Math.abs(r - radius - bump * 0.4);
        const w = 4.2 + bump * 0.5;
        if (d < w) {
          let v = 0.4 - (r - radius) / 13 - (dx + dy) / 260 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.42;
          let q = a / TAU * 3 - f / 48;
          q -= Math.floor(q);
          if (q < 0.12) v += 0.3;
          g[y * N + x] = pick(ice, v, x, y);
        } else if (d < w + 1.8) g[y * N + x] = LINE;
      }
    }
  }

  function render(f) {
    let grow0 = 1;
    if (f >= 30 && f < 37) grow0 = 1 - 0.46 * smooth((f - 30) / 7);
    else if (f >= 37) grow0 = 0.54 + 0.46 * back((f - 37) / 11);
    const R0 = 27 + 12 * grow0;
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU - Math.PI / 2 + Math.PI / 6;
      crystal(a, R0 - 4, R0 + 19 * grow0, 7.4 * Math.min(1, grow0 * 1.1), 0.52);
    }
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU - Math.PI / 2;
      for (const m of [-1, 1]) crystal(a + m * 0.23, R0 - 2, R0 + 14 * grow0, 4.4 * grow0, 0.56);
      crystal(a, R0 - 5, R0 + 29 * grow0, 8.2 * Math.min(1, grow0 * 1.15), 0.6);
    }
    frost(R0, f);
    snowflake(0.78 + 0.22 * grow0, f < 30 ? 0 : smooth((f - 30) / 17) * Math.PI / 3);
  }

  const store = [];
  function scene(f) {
    if (!store[f]) {
      const buf = new Uint32Array(N * N), prev = g;
      // 静止している区間は同じ形を使い、光だけ変える
      g = buf; render(f < 30 ? Math.floor(f / 6) * 6 : f); g = prev;
      store[f] = buf;
    }
    screen.set(store[f]);
    // 外へ抜ける冷気の波
    for (let n = 0; n < 2; n++) {
      const q = ((f + n * 12) % 24) / 24, r = 46 + q * 27;
      for (let k = 0; k < 18; k++) {
        const a = (k + n * 0.5) / 18 * TAU + 0.09;
        const x = Math.round(CX + Math.cos(a) * r), y = Math.round(CY + Math.sin(a) * r);
        const s = q < 0.35 ? 2 : q < 0.75 ? 1 : 0;
        if (x < 5 || y < 5 || x > 158 || y > 158 || g[y * N + x]) continue;
        for (let j = -s - 1; j <= s + 1; j++) for (let i = -s - 1; i <= s + 1; i++) {
          const m = Math.abs(i) + Math.abs(j);
          if (m <= s + 1) put(x + i, y + j, m <= s - 1 ? ice[8] : m <= s ? ice[4] : ice[1]);
        }
      }
    }
    for (const [x, y, r, d] of [[27, 31, 10, 0], [137, 44, 8, 9], [130, 133, 10, 19], [31, 125, 7, 29], [81, 63, 7, 37], [142, 92, 6, 43], [20, 74, 6, 14]]) {
      const a = (f - d + 48) % 48;
      if (a < 14) sparkle(x, y, r * Math.sin((a + 0.5) / 14 * Math.PI), LINE, ice[6]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_ice_freeze_ring_hi;
},
function(){
const fx_heal_plus_green_hi = (() => {
  // 緑の回復プラス　12fps・36コマ
  const N = 164, TAU = Math.PI * 2, PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  let g = screen;

  const memo = new Map();
  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.replace("#", ""), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  const R = s => s.split(" ").map(rgb);
  function mix(a, b, t) {
    const r = a & 255, gg = (a >>> 8) & 255, bb = (a >>> 16) & 255;
    return (0xff000000 | ((bb + (((b >>> 16) & 255) - bb) * t) << 16) | ((gg + (((b >>> 8) & 255) - gg) * t) << 8) | (r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(v * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  // 形は「外側が正の距離関数」と外接枠で表す
  function shape(f, x0, y0, x1, y1) { return { f, b: [x0, y0, x1, y1] }; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.abs(ca) * hw + Math.abs(sa) * hh, ey = Math.abs(sa) * hw + Math.abs(ca) * hh;
    return shape((x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }, cx - ex, cy - ey, cx + ex, cy + ey);
  }
  function uni(...list) {
    return shape((x, y) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) d = Math.min(d, list[i].f(x, y));
      return d;
    }, Math.min(...list.map(s => s.b[0])), Math.min(...list.map(s => s.b[1])), Math.max(...list.map(s => s.b[2])), Math.max(...list.map(s => s.b[3])));
  }
  // fill は色か (x, y, 内側の深さ, 形) => 色。edge があれば lw 幅の輪郭を付ける
  function paint(s, fill, edge, lw = 1.6) {
    const pad = edge ? lw : 0;
    const x0 = Math.max(1, Math.floor(s.b[0] - pad)), y0 = Math.max(1, Math.floor(s.b[1] - pad));
    const x1 = Math.min(N - 2, Math.ceil(s.b[2] + pad)), y1 = Math.min(N - 2, Math.ceil(s.b[3] + pad));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = s.f(x, y);
        if (d <= 0) {
          const c = typeof fill === "function" ? fill(x, y, -d, s) : fill;
          if (c) g[y * N + x] = c;
        } else if (d <= pad) g[y * N + x] = edge;
      }
    }
  }
  // 左上光源の面取り陰影。w=面取り幅 base=地の明るさ amp=陰影の強さ
  function lit(ramp, w, base, amp = 0.34, tex) {
    return (x, y, d, s) => {
      let v = typeof base === "function" ? base(x, y) : base;
      if (d < w) {
        const gx = s.f(x + 0.7, y) - s.f(x - 0.7, y), gy = s.f(x, y + 0.7) - s.f(x, y - 0.7);
        const l = Math.hypot(gx, gy) || 1;
        v -= (gx * 0.6 + gy * 0.8) / l * amp * (1 - 0.55 * d / w);
      }
      if (tex) v += tex(x, y);
      return pick(ramp, v, x, y);
    };
  }
  const cache = new Map();
  // 一度だけ描いて使い回す部品
  function layer(key, draw) {
    let L = cache.get(key);
    if (L) return L;
    const buf = new Uint32Array(N * N), prev = g;
    g = buf; draw(); g = prev;
    const at = [];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      at.push(i);
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    L = { buf, at: Int32Array.from(at), b: [x0, y0, x1, y1] };
    cache.set(key, L);
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    const at = L.at, buf = L.buf;
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % N + dx, y = ((i / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = buf[i];
    }
  }
  // 四方に尖る星光
  function sparkle(x, y, r, edge, tip = rgb("#fff3a6"), core = rgb("#ffffff")) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const lim = Math.pow(r + 0.35, 0.62);
    const inside = (i, j) => Math.pow(Math.abs(i), 0.62) + Math.pow(Math.abs(j), 0.62) <= lim;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (inside(i, j)) put(x + i, y + j, Math.abs(i) + Math.abs(j) <= r * 0.5 ? core : tip);
        else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(x + i, y + j, edge);
      }
    }
  }
  function disc(x, y, r, c) {
    const a = Math.round(x), b = Math.round(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(a + i, b + j, c);
  }

  const LINE = rgb("#063a2c");
  const green = R("#055038 #087048 #0c9054 #12b060 #22cc6c #44e27e #76f298 #aefcb8 #dcffe0 #ffffff");
  const CX = 81.5;

  function plusShape(x, y, r, w) {
    return uni(box(x, y, r, w, Math.min(5, w * 0.5)), box(x, y, w, r, Math.min(5, w * 0.5)));
  }

  // 大きさ r の立体十字を置く
  function cross(x, y, size, big) {
    const r = Math.round(size);
    if (r < 3) return;
    stamp(layer((big ? "big" : "small") + r, () => crossShape(81, 81, r, big)), Math.round(x) - 81, Math.round(y) - 81);
  }

  function crossShape(x, y, r, big) {
    const w = r * 0.38;
    const s = plusShape(x, y, r, w);
    paint(s, lit(green, Math.max(2, r * 0.17), (px, py) => 0.6 - (px - x + py - y) / (r * 5.5), 0.34), LINE, big ? 2.8 : 2);
    if (r < 6) { paint(plusShape(x, y, r * 0.5, 0.9), green[9]); return; }
    paint(plusShape(x, y, r * 0.68, w * 0.5), (px, py) => pick(green, 0.99 - Math.max(0, py - y + (px - x) * 0.6) / (r * 2.4), px, py), green[5], big ? 2.2 : 1);
    disc(x - w + 2, y - r + 3, big ? 1.8 : 0.8, green[9]);
  }

  function ringBand(cy, rx, ry, w, color, dash, phase) {
    for (let y = Math.floor(cy - ry - w); y <= cy + ry + w; y++) {
      for (let x = Math.floor(CX - rx - w); x <= CX + rx + w; x++) {
        const u = (x - CX) / rx, v = (y - cy) / ry, q = Math.sqrt(u * u + v * v);
        const d = Math.abs(q - 1) * q / (Math.hypot(u / rx, v / ry) || 1);
        if (d > w + 1.5) continue;
        if (dash) {
          let a = Math.atan2(v, u) / TAU * dash + phase;
          if (a - Math.floor(a) > 0.62) continue;
        }
        put(x, y, d <= w ? color : LINE);
      }
    }
  }

  function floor(f) {
    const pulse = 0.5 - 0.5 * Math.cos(f / 18 * TAU);
    // 床の光だまり
    for (let y = 124; y <= 152; y++) {
      for (let x = 18; x <= 146; x++) {
        const q = Math.hypot((x - CX) / 58, (y - 137) / 13);
        if (q > 1) continue;
        if (q < 0.82) g[y * N + x] = pick(green, 0.92 - q * 0.46 + pulse * 0.12, x, y);
      }
    }
    ringBand(137, 61, 14, 1.4, green[4], 0, 0);
    ringBand(137, 50, 11, 0.9, green[7], 14, -f / 36 * 2);
    // 外へ広がる波紋
    const q = (f % 18) / 18;
    ringBand(137, 22 + q * 36, 5 + q * 9, 0.6, green[8], q > 0.55 ? 18 : 0, 0);
  }

  function beams(f) {
    for (const [x, h, d, w] of [[34, 58, 0, 2], [52, 84, 13, 1], [66, 40, 25, 2], [99, 48, 7, 1], [113, 88, 20, 2], [130, 56, 31, 1], [43, 34, 18, 1], [122, 32, 3, 1]]) {
      const q = (f + d) % 36, y0 = 138 - q * 2.2, len = h * Math.sin((q + 1) / 37 * Math.PI) * 0.6;
      for (let y = Math.round(y0 - len); y <= y0; y++) {
        if (y < 12) continue;
        const head = (y - (y0 - len)) / (len || 1);
        if (head < 0.4 && y % 2) continue;
        for (let i = 0; i < w; i++) put(x + i, y, head > 0.75 ? green[5] : green[6]);
        put(x - 1, y, green[3]);
        put(x + w, y, green[3]);
      }
    }
  }

  function scene(f) {
    const t = f / 36;
    floor(f);
    beams(f);
    const motes = [[32, 0, 11], [128, 5, 13], [57, 11, 7], [111, 17, 9], [22, 22, 7], [141, 27, 7], [46, 29, 9], [119, 32, 6]];
    const draw = front => {
      motes.forEach(([x, d, r], k) => {
        if ((k % 2 === 0) !== front) return;
        const q = ((f + d) % 36) / 36;
        const y = 134 - q * 112;
        const size = r * Math.min(1, q * 4.5, (1 - q) * 3.4);
        cross(x + Math.sin(q * TAU + k) * 4, Math.max(r + 6, y), size, false);
      });
    };
    draw(false);
    // 中央の大きな回復印
    const bob = Math.round(Math.sin(t * TAU) * 4), cy = 70 + bob;
    const beat = 0.5 - 0.5 * Math.cos(t * TAU * 2);
    for (let y = 25; y <= 119; y++) {
      for (let x = 37; x <= 126; x++) {
        const dx = x - CX, dy = y - cy, r = Math.hypot(dx, dy);
        if (r > 37 && r < 44 + beat * 4) {
          const a = Math.atan2(dy, dx) / TAU * 8 - t * 2, q = Math.abs(a - Math.floor(a) - 0.5) * r * TAU / 8;
          if (q < 1.4) g[y * N + x] = green[6];
          else if (q < 2.8 && r > 38) g[y * N + x] = green[2];
        }
      }
    }
    cross(CX, cy, 33 + beat * 1.5, true);
    draw(true);
    if (f % 36 < 18) sheenCross(f % 36, cy);
    for (const [x, y, r, d] of [[108, 38, 11, 0], [46, 96, 8, 12], [120, 103, 7, 24], [50, 30, 6, 30]]) {
      const a = (f - d + 36) % 36;
      if (a < 12) sparkle(x, y, r * Math.sin((a + 0.5) / 12 * Math.PI), LINE, green[7]);
    }
  }

  // 大きな十字を斜めに走る光
  function sheenCross(k, cy) {
    const pos = k * 9 - 60, area = plusShape(CX, cy, 31, 10.5);
    for (let y = cy - 30; y <= cy + 30; y++) {
      for (let x = 50; x <= 113; x++) {
        const q = (x - CX) + (y - cy) * 0.7 - pos, i = y * N + x;
        if (q >= 0 && q < 9 && g[i] && g[i] !== LINE && area.f(x, y) <= 0) g[i] = mix(g[i], 0xffffffff, 0.55);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    g = screen;
    screen.fill(0);
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_heal_plus_green_hi;
}
]);
