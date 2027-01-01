window.pixelBatch("9721-mono",[
function(){
const drink_blue_hawaii_soda_mono = (() => {
  // 青いクリームソーダ　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  const glass = P([[34, 64], [118, 64], [114, 82], [106, 97], [94, 108], [84, 113], [68, 113], [58, 108], [46, 97], [38, 82]]);
  const ice = SU(5, E(75, 48, 27, 24), E(53, 61, 11, 9), E(68, 65, 13, 8), E(87, 64, 12, 9), E(99, 58, 9, 9));

  function back() {
    const foot = E(76, 136, 29, 7);
    put(foot, lit(foot, 7, [0.25, 0.5, 0.875, 1]));
    curve(56, 138, 76, 143, 96, 138, K, 1);
    const stem = P([[69, 111], [83, 111], [80, 122], [81, 131], [87, 136], [65, 136], [71, 131], [72, 122]]);
    put(stem, (x) => (x < 73 ? 0.625 : x < 76 ? 1 : x < 80 ? 0.5 : 0.25));
    put(glass, (x, y) => {
      if (y < 67) return 1;
      const v = y < 76 ? 0.75 : y < 87 ? 0.5 : y < 99 ? 0.375 : 0.25;
      const u = (x - 76) / (42 - (y - 64) * 0.5);
      return u > 0.82 ? v + 0.25 : u > 0.45 ? v - 0.125 : v;
    });
    for (const [x, y, a] of [[52, 78, 0.35], [92, 82, -0.3], [73, 92, 0.15]]) {
      const cube = P([[-8, -7], [7, -8], [8, 7], [-7, 8]].map(p => turn(x + p[0], y + p[1], a, x, y)));
      put(cube, (X, Y) => ((X - x) + (Y - y) < -5 ? 1 : (X - x) + (Y - y) > 7 ? 0.25 : 0.625), 1);
      const q = turn(x - 5, y - 5, a, x, y), r = turn(x + 5, y - 5, a, x, y), s = turn(x - 5, y + 4, a, x, y);
      line(q[0], q[1], r[0], r[1], W);
      line(q[0], q[1], s[0], s[1], W);
    }
    curve(42, 70, 45, 92, 62, 106, W, 3);
    curve(49, 70, 50, 80, 53, 86, W, 1);
    curve(111, 70, 108, 86, 99, 98, W, 1);
  }

  function top(dy) {
    bake("ice", () => {
      put(ice, lit(ice, 17, [0.625, 0.75, 0.875, 1, 1]));
      curve(55, 53, 62, 40, 76, 44, K, 1);
      curve(79, 57, 90, 49, 100, 57, K, 1);
      curve(58, 62, 66, 56, 74, 61, K, 1);
      for (const [x, y] of [[66, 33], [93, 45], [84, 38], [62, 50], [78, 55], [95, 62], [70, 66], [48, 61]]) {
        dot(x, y, K); dot(x + 1, y, K);
      }
    }, 0, dy);
    curve(36, 66, 76, 82, 116, 66, K, 4);
    curve(36, 66, 76, 82, 116, 66, W, 2);
  }

  function cherry(dy) {
    bake("cherry", () => {
      const c = E(66, 26, 11, 10.5);
      put(c, lit(c, 9, [0, 0.125, 0.25, 0.375, 0.625]));
      put(E(62, 22, 3, 2.2, -0.6), 1, 0);
      dot(70, 30, W); dot(71, 29, W);
      curve(68, 17, 71, 8, 84, 11, K, 4);
      curve(68, 17, 71, 9, 83, 11, W, 1);
    }, 0, dy);
  }

  function scene(t) {
    const dy = Math.round(Math.sin(t / 24 * TAU) * 1.2);
    bake("straw", () => {
      const straw = C(101, 72, 126, 20, 4);
      put(straw, (x, y) => ((x + y * 2) % 14 < 7 ? 0.25 : 1));
      put(E(126, 20, 3, 2, 0.45), 0.25, 1);
    });
    bake("back", back);
    for (let i = 0; i < 9; i++) {
      const rise = (t * 40 / 48 + i * 13) % 40;
      const y = 108 - rise, x = 57 + (i * 29) % 40 + Math.round(Math.sin((t / 12 + i) * Math.PI));
      if (glass(x, y) > -4) continue;
      if (i % 3) { dot(x, y, W); dot(x + 1, y, W); dot(x, y + 1, W); dot(x + 1, y + 1, W); }
      else put(E(x, y, 2.6, 2.6), 1, 1);
    }
    top(dy);
    cherry(dy);
    for (let i = 0; i < 3; i++) {
      const s = (t + i * 16) % 24;
      if (s < 14) put(E(31 - i * 2 + (i === 2 ? 96 : 0), 58 - s - (i % 2) * 8, s < 9 ? 2.4 : 1.4, s < 9 ? 2.4 : 1.4), 1, 1);
    }
    twinkle(t, 4, 56, 40 + dy, 5);
    twinkle(t, 20, 99, 89, 6);
    twinkle(t, 34, 122, 46, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_blue_hawaii_soda_mono;
},
function(){
const drink_milk_bottle_white_mono = (() => {
  // 瓶入り牛乳　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  const bottle = SU(7,
    P([[62, 28], [94, 28], [94, 42], [62, 42]]),
    P([[63, 38], [93, 38], [111, 66], [45, 66]]),
    P([[47, 60], [109, 60], [110, 134], [103, 142], [53, 142], [46, 134]]));

  function body() {
    put(bottle, (x, y) => {
      const u = (x - 78) / 32;
      if (bottle(x, y) > -3.5) return u < -0.3 ? 1 : 0.5;
      return u > 0.82 ? 0.5 : u > 0.62 ? 0.75 : u > 0.45 ? 0.875 : 1;
    });
    curve(52, 66, 50, 100, 52, 134, K, 1, bottle);
    curve(66, 36, 66, 48, 54, 62, K, 1, bottle);
    curve(64, 37, 78, 40, 92, 37, K, 1);
    curve(65, 43, 78, 46, 91, 43, K, 1);
    curve(54, 136, 78, 141, 102, 136, K, 1);

    const band = P([[46, 82], [110, 82], [110, 112], [46, 112]]);
    put(AND(band, bottle), (x) => (x < 54 ? 0.625 : x < 92 ? 0.375 : x < 102 ? 0.25 : 0.125), 1);
    for (let x = 48; x <= 108; x++) {
      const y = Math.round(97 + Math.sin((x - 48) / 6) * 5);
      for (let j = -3; j <= 2; j++) dot(x, y + j, W);
      dot(x, y - 4, K); dot(x, y + 3, K);
    }
    for (let x = 49; x < 108; x += 2) { dot(x, 85, W); dot(x, 109, W); }

    const lid = P([[63, 16], [93, 16], [96, 22], [98, 31], [58, 31], [60, 22]]);
    put(lid, (x) => (x < 68 ? 0.375 : x < 72 ? 0.875 : x < 86 ? 0.25 : 0.125));
    for (let x = 62; x <= 96; x += 5) line(x, 25, x - (x < 78 ? 1 : -1), 30, K, 1);
    curve(58, 31, 78, 37, 98, 31, K, 3);
    const cap = E(78, 17, 15, 4);
    put(cap, (x) => (x < 74 ? 0.5 : 0.375), 1);
    curve(67, 16, 74, 13, 84, 14, W, 1);
  }

  function drop(x, y, r) {
    const f = SU(2, E(x, y, r, r), P([[x - r * 0.6, y - r * 0.4], [x, y - r * 2.1], [x + r * 0.6, y - r * 0.4]]));
    put(f, (X, Y) => (X + Y - x - y > r * 0.5 ? 0.5 : 1), 1);
    dot(x - 1, y - 1, W);
  }

  function scene(t) {
    bake("body", body);
    bake("drops", () => {
      drop(56, 74, 3); drop(101, 72, 2.4); drop(63, 124, 3.4); drop(95, 130, 2.6); drop(53, 119, 2); drop(102, 119, 2);
    });
    const run = t < 34 ? Math.floor(t * t / 34) : 34;
    if (t < 42) {
      for (let y = 66; y < 66 + run * 1.6; y += 2) dot(92, y, K);
      drop(92, 66 + run * 1.6, t < 38 ? 3.2 : 2);
    }
    const sweep = (t - 6) * 7;
    if (t >= 6 && t < 26) {
      for (let y = 20; y < 138; y++) {
        const x = Math.round(30 + sweep - (y - 20) * 0.35);
        if (bottle(x, y) > -5 && y > 31) continue;
        if (y < 14 || (y < 31 && (x < 62 || x > 94))) continue;
        for (let k = 0; k < 4; k++) if ((y < 31 || (y > 82 && y < 112))) dot(x + k, y, W);
      }
    }
    twinkle(t, 14, 58, 52, 6);
    twinkle(t, 26, 102, 88, 5);
    twinkle(t, 40, 90, 18, 4);
    twinkle(t, 2, 122, 62, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_milk_bottle_white_mono;
},
function(){
const drink_coffee_milk_bottle_mono = (() => {
  // 瓶入りコーヒー牛乳　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  const bottle = SU(12,
    P([[60, 28], [96, 28], [96, 52], [60, 52]]),
    P([[52, 52], [104, 52], [115, 70], [116, 132], [106, 143], [50, 143], [40, 132], [41, 70]]));

  function glassBody() {
    const shade = lit(bottle, 24, [0.25, 0.375, 0.5, 0.625, 0.625]);
    put(bottle, (x, y) => {
      const rim = bottle(x, y) > -3;
      if (y < 47) return rim ? (x < 70 ? 1 : 0.625) : 1;
      return rim ? (x < 66 ? 0.875 : 0.25) : shade(x, y);
    });
  }

  let neck;
  function liquid(t, sway) {
    if (!neck) {
      neck = [];
      for (let y = 42; y < 54; y++) for (let x = 40; x < 116; x++) if (bottle(x, y) <= -3) neck.push([x, y]);
    }
    const phase = t / LOOP * TAU * 2, shade = lit(bottle, 24, [0.25, 0.375, 0.5, 0.625, 0.625]);
    for (const [x, y] of neck) {
      const d = y - Math.round(47 + Math.sin(x * 0.11 + phase) * 2.6);
      const c = d < -1 || d === 1 || d === 2 ? W : d <= 0 ? K : y < 47 ? tone(shade(x, y), x, y) : 0;
      if (c) dot(x + sway, y, c);
    }
  }

  function front() {
    curve(48, 76, 45, 102, 49, 131, W, 4);
    curve(55, 72, 54, 80, 54, 85, W, 2);
    curve(108, 78, 110, 104, 107, 128, W, 1);
    curve(52, 137, 78, 144, 104, 137, K, 1);
    curve(63, 33, 78, 37, 93, 33, K, 1);

    const ring = E(78, 100, 24, 24);
    put(ring, lit(ring, 30, [0.75, 0.875, 1, 1, 1]));
    for (let a = 0; a < 48; a++) dot(78 + Math.cos(a / 48 * TAU) * 20, 100 + Math.sin(a / 48 * TAU) * 20, K);
    const bean = E(78, 100, 10, 14, 0.55);
    put(bean, lit(bean, 9, [0, 0, 0.125, 0.25, 0.5]), 1);
    curve(85, 89, 74, 96, 78, 101, W, 2);
    curve(78, 101, 82, 106, 71, 111, W, 2);
    for (const [x, y] of [[62, 100], [94, 100]]) { dot(x, y, K); dot(x + 1, y, K); dot(x, y + 1, K); dot(x + 1, y + 1, K); }

    const lid = P([[61, 15], [95, 15], [99, 22], [100, 32], [56, 32], [57, 22]]);
    put(lid, (x) => (x < 66 ? 0.75 : x < 72 ? 1 : x < 86 ? 0.75 : 0.5));
    for (let x = 60; x <= 98; x += 5) line(x, 25, x, 31, K, 1);
    curve(56, 32, 78, 38, 100, 32, K, 3);
    const cap = E(78, 16, 17, 4.5);
    put(cap, (x) => (x < 80 ? 1 : 0.875), 1);
    curve(66, 17, 78, 21, 90, 17, K, 1);
  }

  function drop(x, y, r) {
    put(SU(2, E(x, y, r, r), P([[x - r * 0.6, y - r * 0.4], [x, y - r * 2.2], [x + r * 0.6, y - r * 0.4]])),
      (X, Y) => (X + Y - x - y > r * 0.6 ? 0.625 : 1), 1);
  }

  function scene(t) {
    const sway = Math.round(Math.sin(t / LOOP * TAU) * 2);
    bake("glass", glassBody, sway);
    liquid(t, sway);
    bake("front", front, sway);
    for (const [x, y, r, lag] of [[60, 66, 2.6, 0], [97, 122, 3, 0], [57, 128, 2.2, 0], [101, 70, 2, 0], [68, 134, 2, 0]]) {
      drop(x + sway, y + lag, r);
    }
    for (const [x, start, off] of [[101, 82, 0], [57, 96, 24]]) {
      const s = (t + off) % LOOP;
      if (s > 36) continue;
      const fall = Math.min(34, s * s / 26);
      for (let y = start; y < start + fall - 6; y += 3) dot(x + sway, y, W);
      drop(x + sway, start + fall, s < 32 ? 3 : 2);
    }
    twinkle(t, 6, 53 + sway, 66, 6);
    twinkle(t, 21, 105 + sway, 112, 5);
    twinkle(t, 34, 92 + sway, 17, 4);
    twinkle(t, 40, 126, 58, 5);
    twinkle(t, 14, 28, 100, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_coffee_milk_bottle_mono;
},
function(){
const drink_calpis_glass_mono = (() => {
  // 白い乳酸菌ドリンク　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  const cup = SU(5, P([[41, 46], [111, 46], [104, 122], [48, 122]]), E(76, 121, 28, 12));

  function coaster() {
    const side = U(E(76, 133, 52, 11), E(76, 129, 52, 11));
    put(side, (x) => (x < 56 ? 0.5 : x < 100 ? 0.25 : 0.125));
    const top = E(76, 129, 52, 11);
    put(top, lit(top, 8, [0.25, 0.375, 0.5, 0.625, 0.75]), 1);
    curve(34, 129, 50, 120, 76, 121, K, 1);
    curve(84, 138, 108, 137, 118, 129, K, 1);
    curve(44, 134, 60, 140, 80, 138, W, 1);
  }

  function glassBody() {
    put(cup, (x, y) => {
      const u = (x - 76) / 34;
      if (y > 121) return u < -0.35 ? 1 : u > 0.4 ? 0.5 : 0.75;
      return u > 0.82 ? 0.5 : u > 0.6 ? 0.75 : u > 0.4 ? 0.875 : 1;
    });
    const rows = [[74, [-24, -6, 12, 28]], [89, [-33, -15, 3, 21]], [104, [-23, -5, 13, 28]], [117, [-13, 6, 21]]];
    for (const [y, xs] of rows) {
      for (const dx of xs) {
        const side = Math.abs(dx) / 34, x = 76 + dx;
        const d = E(x, y, 6 * (1 - side * side * 0.6), 6);
        put(AND(d, shape((X, Y) => cup(X, Y) + 2, ...cup.box)), dx > 16 ? 0.25 : 0.375, 0);
        dot(x - 2, y - 2, W); dot(x - 1, y - 3, W); dot(x - 2, y - 3, W);
      }
    }
    curve(48, 54, 50, 90, 54, 116, W, 3);
    curve(52, 126, 76, 135, 100, 126, K, 1);
  }

  function cube(x, y, a, size) {
    const h = size / 2;
    const f = P([[-h, -h + 2], [-h + 2, -h], [h - 2, -h], [h, -h + 2], [h, h - 2], [h - 2, h], [-h + 2, h], [-h, h - 2]]
      .map(p => turn(x + p[0], y + p[1], a, x, y)));
    put(f, (X, Y) => {
      const q = turn(X, Y, -a, x, y), u = q[0] - x, v = q[1] - y;
      if (u > h - 6 && v > -h + 5) return 0.5;
      if (v > h - 6) return 0.625;
      return v < -h + 6 ? 1 : 0.875;
    });
    const p = [[-h + 1, -h + 6], [h - 6, -h + 6], [h - 6, h - 1], [h - 1, -h + 1]].map(q => turn(x + q[0], y + q[1], a, x, y));
    line(p[0][0], p[0][1], p[1][0], p[1][1], K);
    line(p[1][0], p[1][1], p[2][0], p[2][1], K);
    line(p[1][0], p[1][1], p[3][0], p[3][1], K);
  }

  function scene(t) {
    const w = t / LOOP * TAU;
    bake("coaster", coaster);
    bake("straw", () => {
      const s = C(88, 68, 112, 14, 4.5);
      put(s, (x, y) => ((x * 2 + y * 3 + 300) % 24 < 10 ? 0.25 : 1));
      put(E(112, 14, 3.4, 2.2, 0.45), 0.25, 1);
    });
    const bob = [Math.round(Math.sin(w) * 2), Math.round(Math.sin(w + 2.1) * 2), Math.round(Math.sin(w + 4.2) * 2)];
    cube(90, 40 + bob[1], 0.3 + Math.sin(w + 2.1) * 0.07, 24);
    bake("glass", glassBody);
    cube(58, 46 + bob[0], -0.25 + Math.sin(w) * 0.08, 25);
    cube(76, 37 + bob[2], 0.08 + Math.sin(w + 4.2) * 0.07, 23);
    cube(92, 52 + bob[1], -0.15 - Math.sin(w + 2.1) * 0.05, 18);
    curve(41, 49, 76, 70, 111, 49, K, 4);
    curve(41, 49, 76, 70, 111, 49, W, 2);
    for (const [x, y, r] of [[47, 80, 2.4], [103, 96, 2.8], [58, 110, 2], [97, 68, 2]]) {
      put(E(x, y, r, r * 1.2), (X, Y) => (X + Y > x + y + 1 ? 0.5 : 1), 1);
    }
    if (t < 36) {
      const y = 62 + Math.floor(t * t / 26);
      if (y < 112) put(E(104 - Math.floor((y - 62) / 14), y, 2.6, 3.4), 1, 1);
    }
    twinkle(t, 3, 54, 37, 6);
    twinkle(t, 19, 101, 78, 5);
    twinkle(t, 33, 36, 72, 6);
    twinkle(t, 41, 122, 40, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_calpis_glass_mono;
},
function(){
const drink_canned_soda_red_mono = (() => {
  // 赤い炭酸缶　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  const can = P([[59, 61], [97, 61], [106, 70], [106, 134], [98, 142], [58, 142], [50, 134], [50, 70]]);

  function tin() {
    put(can, (x, y) => {
      const u = (x - 50) / 56;
      const v = u < 0.08 ? 0.25 : u < 0.17 ? 0.5 : u < 0.25 ? 0.875 : u < 0.34 ? 0.5 : u < 0.68 ? 0.25 : u < 0.86 ? 0.125 : 0.375;
      return y < 70 || y > 134 ? Math.min(1, v + 0.375) : v;
    });
    for (let x = 51; x <= 105; x++) {
      const y = Math.round(104 - Math.sin((x - 50) / 56 * Math.PI * 1.7) * 11);
      const v = x > 95 ? 0.625 : 1;
      for (let j = -6; j <= 5; j++) dot(x, y + j, tone(v, x, y + j));
      dot(x, y - 7, K); dot(x, y + 6, K);
      for (let j = 10; j <= 12; j++) dot(x, y + j, tone(v, x, y + j));
    }
    for (const [x, y, r] of [[65, 82, 3], [74, 77, 1.8], [89, 124, 2.6], [81, 129, 1.6]]) put(E(x, y, r, r), 1, 1);
    curve(50, 71, 78, 76, 106, 71, K, 2);
    curve(50, 133, 78, 139, 106, 133, K, 2);
    const lip = E(78, 60, 22, 7.5);
    put(lip, (x) => (x < 68 ? 1 : x < 90 ? 0.75 : 0.5));
    const lid = E(78, 59, 17, 4.6);
    put(lid, (x, y) => (y < 58 ? 0.375 : x < 80 ? 0.875 : 0.625), 1);
    put(E(71, 60, 7, 2.6), 0, 0);
  }

  function tab() {
    const t = C(86, 57, 101, 40, 3.6, 6.4);
    put(t, lit(t, 5, [0.25, 0.5, 0.75, 0.875, 1]));
    put(C(96, 46, 101, 40, 2), 0, 0);
    const rivet = E(85, 58, 3, 2.2);
    put(rivet, 1, 1);
    dot(85, 58, K);
  }

  function foam(s) {
    const grow = s < 4 ? 0.45 + s * 0.14 : s < 9 ? 1.02 + (s - 4) * 0.02 : 1.1 - (s - 9) * 0.035;
    const balls = [[68, 50, 8], [58, 42, 10], [63, 31, 12], [48, 32, 8], [77, 27, 8], [56, 22, 7]];
    const fs = balls.map(([x, y, r]) => E(70 + (x - 70) * grow, 59 + (y - 59) * grow, r * grow, r * grow));
    const mass = SU(3, C(71, 60, 68, 46, 4, 7), ...fs);
    put(mass, lit(mass, 9, [0.5, 0.75, 1, 1, 1]));
    for (let i = 0; i < balls.length; i++) {
      const [x, y, r] = balls[i], X = 70 + (x - 70) * grow, Y = 59 + (y - 59) * grow, R = r * grow - 3;
      curve(X + R, Y - 1, X + R, Y + R, X - 1, Y + R, K, 1);
      if (i % 2 === 0) dot(X - 2, Y - 2, K);
    }
  }

  const jets = [[-2.9, 4.6], [-2.1, 5.2], [-1.2, 5.0], [0.5, 5.4], [1.7, 4.7], [2.8, 4.1], [-3.2, 2.8], [2.4, 3.0], [-0.5, 5.2], [1.1, 3.6]];

  function scene(t) {
    bake("tin", tin);
    bake("tab", tab);
    const s = t % 24;
    const key = s < 16 ? s : 16 - ((s - 16) >> 2);
    bake("foam" + key, () => foam(key));
    for (let i = 0; i < jets.length; i++) {
      const [vx, vy] = jets[i], a = (t + i * 2) % 24;
      if (a > 17) continue;
      const x = 71 + vx * a * 1.05, y = 46 - vy * a + 0.27 * a * a;
      const r = a < 4 ? 3 : a < 12 ? 2.6 - (i % 3) * 0.5 : 1.4;
      put(E(x, y, r, r), 1, 1);
    }
    for (const [x, y] of [[58, 89], [98, 124], [60, 125]]) {
      put(SU(2, E(x, y, 2.4, 2.4), P([[x - 1.6, y - 1], [x, y - 5], [x + 1.6, y - 1]])), 1, 1);
    }
    const run = t < 40 ? Math.floor(t * t / 56) : 28;
    put(E(95, 80 + run, 2.2, 3), 1, 1);
    twinkle(t, 2, 61, 80, 6);
    twinkle(t, 17, 116, 30, 6);
    twinkle(t, 29, 98, 68, 5);
    twinkle(t, 38, 33, 74, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_canned_soda_red_mono;
},
function(){
const ani_shiba_puppy_mono = (() => {
  // 豆柴の子犬　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  const head = SU(7, E(76, 59, 34, 28), E(58, 70, 17, 14), E(94, 70, 17, 14));
  const body = SU(10, E(76, 107, 29, 25), E(76, 93, 24, 18));
  const coat = [0.25, 0.375, 0.5, 0.625, 0.625];
  const cream = [0.75, 0.875, 1, 1, 1];

  function tail(sw) {
    const cx = 114 + sw * 6, cy = 89 - Math.abs(sw) * 2;
    const stem = C(96, 114, cx, cy + 10, 10, 9);
    put(stem, lit(stem, 8, coat));
    const curl = E(cx, cy, 18, 18);
    put(curl, lit(curl, 15, coat));
    put(E(cx - 1, cy + 3, 9, 8.5), lit(E(cx - 1, cy + 3, 9, 8.5), 6, cream), 0);
    curve(cx - 10, cy + 4, cx - 9, cy - 10, cx + 4, cy - 8, K, 1);
    curve(cx + 4, cy - 8, cx + 12, cy - 2, cx + 6, cy + 5, K, 1);
    curve(cx + 6, cy + 5, cx, cy + 9, cx - 3, cy + 3, K, 1);
  }

  function torso() {
    for (const x of [50, 102]) {
      const f = E(x, 130, 14, 9.5);
      put(f, lit(f, 7, coat));
      const toe = E(x + (x < 76 ? -3 : 3), 134, 9, 5);
      put(toe, lit(toe, 4, cream), 1);
    }
    put(body, lit(body, 18, coat));
    fur(body, 7, (x) => Math.PI / 2 + (x - 76) * 0.02, K, 3, 3, 4);
    const bib = AND(body, E(76, 108, 18, 25));
    put(bib, lit(body, 20, cream), 0);
    fur(bib, 8, Math.PI / 2, K, 2, 9, 3);
  }

  function leg(x, lift) {
    const f = C(x, 108, x, 133 - lift, 9.5, 8.5);
    const shade = lit(f, 9, cream), fawn = lit(f, 9, coat);
    put(f, (X, Y) => (Y > 119 - lift + Math.abs(X - x) * 0.4 ? shade(X, Y) : fawn(X, Y)));
    line(x - 3, 137 - lift, x - 3, 141 - lift, K);
    line(x + 3, 137 - lift, x + 3, 141 - lift, K);
  }

  function face() {
    for (const [ear, inner] of [
      [P([[43, 52], [45, 15], [73, 36]]), P([[49, 43], [49, 25], [65, 36]])],
      [P([[109, 52], [107, 15], [79, 36]]), P([[103, 43], [103, 25], [87, 36]])]
    ]) {
      put(ear, lit(ear, 9, coat));
      put(inner, (x, y) => (y < 33 ? 0.625 : 0.875), 1);
      fur(inner, 4, -Math.PI / 2, K, 3, 5, 1);
    }
    put(head, lit(head, 24, coat));
    fur(head, 7, (x, y) => Math.atan2(y - 66, x - 76), K, 3, 11, 4);
    const muzzle = AND(head, SU(8, E(76, 76, 19, 13), E(57, 76, 14, 10), E(95, 76, 14, 10)));
    put(muzzle, lit(head, 14, cream), 0);
    for (const x of [62, 90]) {
      put(E(x, 46, 6.5, 4.2, x < 76 ? -0.2 : 0.2), 1, 1);
      put(E(x, 58, 7.5, 8), 0.875, 0);
    }
    curve(72, 40, 76, 50, 74, 62, K, 1);
    curve(80, 40, 76, 50, 78, 62, K, 1);
    put(E(76, 68, 7, 4.8), 0, 0);
    dot(73, 66, W); dot(74, 66, W); dot(73, 67, W);
    line(76, 72, 76, 76, K, 2);
    curve(76, 76, 71, 82, 65, 76, K, 2);
    curve(76, 76, 81, 82, 87, 76, K, 2);
    for (const [x, y] of [[62, 73], [58, 77], [90, 73], [94, 77]]) dot(x, y, K);
    for (const x of [50, 102]) {
      for (let i = -3; i <= 3; i += 3) line(x + i + 1, 66, x + i - 1, 70, K);
    }
  }

  function scene(t) {
    const phase = t % 12;
    bake("tail" + phase, () => tail(Math.sin(phase / 12 * TAU)));
    bake("torso", torso);
    const s = Math.sin(t / 24 * TAU);
    const left = Math.round(Math.max(0, s) * 6), right = Math.round(Math.max(0, -s) * 6);
    bake("legL" + left, () => leg(63, left));
    bake("legR" + right, () => leg(89, right));
    const bob = Math.round(Math.abs(s) * 2);
    bake("face", face, 0, -bob);
    const shut = t === 31 || t === 32 || t === 33;
    eye(62, 59 - bob, 4.5, shut);
    eye(90, 59 - bob, 4.5, shut);
    const len = Math.round(5 + Math.abs(Math.sin(t / 12 * Math.PI)) * 3);
    const tongue = E(76, 80 - bob + len / 2, 5.4, 1.5 + len / 2);
    put(tongue, (x) => (x < 77 ? 0.875 : 0.625), 2);
    line(76, 81 - bob, 76, 78 - bob + len, K);
    curve(70, 79 - bob, 76, 82 - bob, 82, 79 - bob, K, 2);
    if (t % 12 < 6) {
      line(136, 70, 141, 66, K, 2);
      line(137, 82, 143, 81, K, 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_shiba_puppy_mono;
},
function(){
const ani_calico_kitten_mono = (() => {
  // 子三毛猫　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  const head = SU(6, E(72, 60, 36, 29), E(54, 70, 17, 13), E(90, 70, 17, 13));
  const body = SU(10, E(74, 112, 29, 28), E(74, 94, 21, 18));
  const white = [0.625, 0.75, 0.875, 1, 1];
  const orange = [0.25, 0.375, 0.5, 0.625, 0.75];
  const black = [0, 0, 0, 0.125, 0.25];

  function patch(f, base, ramp, streak, seed) {
    const p = AND(base, f);
    put(p, lit(base, 22, ramp), 0);
    fur(p, 6, (x, y) => Math.atan2(y - 64, x - 72), streak, 3, seed, 2);
  }

  function tail(sw) {
    const path = [[96, 130, 9], [116, 134, 9], [130, 122, 9], [132 + sw * 2, 106, 9], [127 + sw * 6, 91, 8.5], [118 + sw * 9, 84, 7]];
    const f = tube(path);
    put(f, lit(f, 9, white));
    patch(E(124, 134, 13, 12), f, orange, K, 4);
    patch(E(134, 108, 12, 9), f, black, W, 8);
    patch(E(120 + sw * 8, 86, 13, 11), f, orange, K, 2);
  }

  function torso() {
    for (const x of [49, 101]) {
      const f = E(x, 132, 14, 9.5);
      put(f, lit(f, 8, white));
      line(x + (x < 74 ? -7 : 2), 135, x + (x < 74 ? -7 : 2), 140, K);
      line(x + (x < 74 ? -2 : 7), 136, x + (x < 74 ? -2 : 7), 141, K);
    }
    put(body, lit(body, 20, white));
    fur(body, 9, Math.PI / 2, K, 3, 1, 5);
    patch(E(103, 106, 19, 23), body, black, W, 6);
    patch(E(51, 124, 17, 17), body, orange, K, 3);
    const leg = C(87, 104, 87, 134, 9, 8.5);
    put(leg, lit(leg, 9, white));
    line(84, 137, 84, 142, K); line(90, 137, 90, 142, K);
    curve(72, 112, 70, 126, 74, 140, K, 1);
  }

  function paw(lift) {
    const x = 50 - lift * 0.3, y = 101 - lift;
    const arm = C(66, 110, x, y + 3, 9, 8);
    put(arm, lit(arm, 9, white));
    const pad = E(x, y, 10.5, 10);
    put(pad, lit(pad, 9, white));
    put(E(x, y + 3, 4.4, 3.6), 0.375, 1);
    for (const [u, v] of [[-5.5, -3], [0, -6], [5.5, -3]]) put(E(x + u, y + v, 2, 2), 0.375, 1);
  }

  function face() {
    const ears = [[P([[38, 52], [38, 14], [66, 36]]), P([[44, 42], [43, 24], [59, 35]]), orange],
      [P([[106, 52], [106, 14], [78, 36]]), P([[100, 42], [101, 24], [85, 35]]), black]];
    for (const [ear, inner, ramp] of ears) {
      put(ear, lit(ear, 8, ramp));
      put(inner, (x, y) => (y < 31 ? 0.625 : 0.875), 1);
      fur(inner, 4, -Math.PI / 2, K, 3, 13, 1);
    }
    put(head, lit(head, 24, white));
    patch(SU(6, E(44, 42, 25, 22), E(34, 60, 10, 12)), head, orange, K, 21);
    patch(SU(6, E(103, 43, 24, 24), E(112, 62, 9, 10)), head, black, W, 25);
    for (const x of [55, 89]) put(E(x, 62, 10, 10.5), 1, 0);
    put(P([[68, 72], [77, 72], [73, 77], [72, 77]]), 0.25, 1);
    curve(72, 77, 70, 83, 64, 79, K, 2);
    curve(72, 77, 75, 83, 81, 79, K, 2);
    curve(48, 73, 36, 69, 26, 71, K, 1);
    curve(48, 77, 36, 78, 28, 83, K, 1);
    curve(96, 73, 108, 69, 118, 71, K, 1);
    curve(96, 77, 108, 78, 116, 83, K, 1);
    for (const [x, y] of [[55, 76], [59, 79], [89, 76], [85, 79]]) dot(x, y, K);
  }

  function iris(x, y, shut) {
    if (shut) { curve(x - 7, y, x, y + 6, x + 7, y, K, 2); return; }
    put(E(x, y, 7.5, 8.5), (X, Y) => (Y < y - 2 ? 0.25 : 0.625), 2);
    put(E(x + 0.5, y + 0.5, 3.6, 6), 0, 0);
    put(E(x - 2.5, y - 3, 2.6, 2.6), 1, 0);
    dot(x + 3, y + 4, W); dot(x + 4, y + 4, W);
  }

  function scene(t) {
    const step = Math.round(Math.sin(t / 24 * TAU) * 4);
    bake("tail" + step, () => tail(step / 4));
    bake("torso", torso);
    const lift = Math.round((1 - Math.cos(t / 24 * TAU)) * 3);
    const nod = t % 24 < 12 ? 0 : 1;
    bake("face", face, 0, nod);
    const shut = t >= 34 && t <= 36;
    iris(55, 62 + nod, shut);
    iris(89, 62 + nod, shut);
    bake("paw" + lift, () => paw(lift));
    twinkle(t, 6, 122, 34, 6);
    twinkle(t, 28, 24, 46, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_calico_kitten_mono;
},
function(){
const ani_persian_cat_mono = (() => {
  // ペルシャ猫　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  // 輪郭を毛束でふくらませる
  function fluff(f, cx, cy, n, amp) {
    const [a, b, c, d] = f.box;
    return shape((x, y) => f(x, y) - amp * Math.abs(Math.sin(Math.atan2(y - cy, x - cx) * n / 2 + 0.4)),
      a - amp, b - amp, c + amp, d + amp);
  }
  const head = fluff(SU(10, E(64, 60, 33, 27), E(45, 72, 16, 13), E(83, 72, 16, 13)), 64, 62, 24, 3.6);
  const body = fluff(SU(14, E(68, 111, 40, 27), E(66, 92, 27, 18)), 68, 100, 26, 4.5);
  const snow = [0.625, 0.75, 0.875, 1, 1];

  function tail(sw) {
    const spine = tube([[94, 126, 11], [116, 128, 13], [128, 112, 15], [126 + sw * 3, 92, 15], [116 + sw * 7, 78, 13], [106 + sw * 10, 74, 7]]);
    const f = fluff(spine, 108, 104, 30, 4.5);
    put(f, lit(f, 15, [0.5, 0.625, 0.75, 0.875, 1]));
    curve(104, 132, 126, 126, 130, 106, K, 1, f);
    curve(122, 116, 134, 100, 126 + sw * 4, 86, K, 1, f);
    curve(130, 98, 126 + sw * 4, 80, 112 + sw * 9, 76, K, 1, f);
    fur(f, 8, (x, y) => Math.atan2(y - 108, x - 100) + 1.2, K, 4, 7, 3);
  }

  function torso() {
    put(body, lit(body, 24, snow));
    for (const [x, y, x2, y2] of [[40, 100, 36, 118], [47, 108, 46, 126], [96, 100, 101, 118], [90, 112, 92, 128], [54, 118, 50, 128]]) {
      curve(x, y, (x + x2) / 2 - 3, (y + y2) / 2, x2, y2, K, 1);
    }
    const ruff = fluff(E(64, 94, 24, 15), 64, 84, 18, 5);
    put(ruff, lit(ruff, 14, [0.75, 0.875, 1, 1, 1]), 1);
    for (const x of [50, 58, 66, 74, 80]) curve(x, 96, x - 1, 101, x + (x < 64 ? -3 : 3), 107, K, 1);
    for (const x of [52, 80]) {
      const paw = E(x, 136, 12, 8);
      put(paw, lit(paw, 8, snow));
      line(x - 4, 138, x - 4, 143, K); line(x + 3, 138, x + 3, 143, K);
    }
  }

  function face() {
    const ears = [[P([[32, 48], [34, 22], [56, 36]]), P([[37, 42], [38, 29], [50, 36]])],
      [P([[96, 48], [94, 22], [72, 36]]), P([[91, 42], [90, 29], [78, 36]])]];
    for (const [ear, inner] of ears) {
      put(ear, lit(ear, 7, snow));
      put(inner, 0.625, 1);
    }
    put(head, lit(head, 24, snow));
    for (const [x, y, x2, y2] of [[58, 37, 54, 44], [64, 36, 64, 45], [70, 37, 74, 44], [34, 66, 42, 72], [33, 74, 42, 78], [94, 66, 86, 72], [95, 74, 86, 78]]) {
      line(x, y, x2, y2, K);
    }
    put(P([[60, 69], [68, 69], [65, 73], [63, 73]]), 0.25, 1);
    line(64, 73, 64, 76, K);
    curve(64, 76, 61, 80, 55, 76, K, 2);
    curve(64, 76, 67, 80, 73, 76, K, 2);
    curve(50, 72, 46, 80, 54, 84, K, 1);
    curve(78, 72, 82, 80, 74, 84, K, 1);
    curve(46, 74, 32, 72, 24, 76, K, 1);
    curve(46, 78, 34, 80, 27, 87, K, 1);
    curve(82, 74, 96, 72, 104, 76, K, 1);
    curve(82, 78, 94, 80, 101, 87, K, 1);
  }

  function blueEye(x, y, lid) {
    if (lid >= 2) { curve(x - 8, y + 1, x, y + 6, x + 8, y + 1, K, 2); line(x + (x < 64 ? -8 : 8), y + 1, x + (x < 64 ? -10 : 10), y - 1, K); return; }
    const ball = E(x, y, 8, 7.6);
    put(ball, (X, Y) => (Y < y - 2 ? 0.375 : Y < y + 3 ? 0.625 : 0.875), 2);
    put(E(x, y + 0.5, 3.4, 4.8), 0, 0);
    put(E(x - 2.6, y - 2.4, 2.3, 2.3), 1, 0);
    dot(x + 3, y + 3, W);
    if (lid) put(AND(E(x, y, 9, 9), P([[x - 10, y - 10], [x + 10, y - 10], [x + 10, y], [x - 10, y]])), 1, 1);
    curve(x - 9, y - 3 + lid * 3, x, y - 10 + lid * 8, x + 9, y - 3 + lid * 3, K, 2);
  }

  function scene(t) {
    const step = Math.round(Math.sin(t / LOOP * TAU) * 5);
    bake("tail" + step, () => tail(step / 5));
    bake("torso", torso);
    const breathe = t % 24 < 12 ? 0 : 1;
    bake("face", face, 0, breathe);
    const lid = t >= 28 && t < 39 ? (t < 31 || t >= 36 ? 1 : 2) : 0;
    blueEye(50, 61 + breathe, lid);
    blueEye(78, 61 + breathe, lid);
    twinkle(t, 4, 118, 36, 6);
    twinkle(t, 18, 134, 56, 4);
    twinkle(t, 36, 22, 36, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_persian_cat_mono;
},
function(){
const ani_border_collie_mono = (() => {
  // ボーダーコリー　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  const body = SU(12, E(96, 94, 33, 21), E(72, 95, 23, 24));
  const neck = C(74, 92, 58, 68, 19, 17);
  const head = SU(5, E(55, 56, 25, 23), C(50, 66, 31, 73, 14, 9.5));
  const black = [0, 0, 0, 0.125, 0.375];
  const white = [0.625, 0.75, 0.875, 1, 1];

  function limb(parts, ramp, sock) {
    const f = tube(parts);
    const dark = lit(f, 8, ramp), light = lit(f, 8, white);
    put(f, (x, y) => (y > sock + ((x + y) % 5 < 2 ? 3 : 0) ? light(x, y) : dark(x, y)));
  }

  function foot(x) {
    const f = E(x, 136, 10.5, 6.5);
    put(f, lit(f, 6, white));
    line(x - 5, 137, x - 5, 141, K); line(x, 138, x, 142, K);
  }

  function legs() {
    limb([[112, 100, 10], [123, 118, 6], [122, 134, 5]], black, 124);
    foot(120);
    limb([[84, 104, 8], [89, 120, 5.5], [89, 134, 5]], black, 122);
    foot(87);
  }

  function frontLegs() {
    const thigh = SU(5, E(106, 101, 15, 14), C(110, 108, 114, 119, 8, 5.5));
    put(thigh, lit(thigh, 12, black));
    curve(93, 104, 93, 88, 110, 88, W, 2);
    fur(thigh, 6, 1.2, W, 3, 14, 4);
    limb([[113, 117, 6], [106, 134, 6]], black, 123);
    foot(103);
    limb([[67, 108, 8.5], [65, 122, 6.5], [65, 134, 6]], black, 115);
    curve(75, 105, 76, 114, 72, 122, W, 1);
    foot(62);
  }

  function tail(sw) {
    const f = tube([[122, 90, 8], [132, 78, 10], [135 + sw * 2, 62, 10], [130 + sw * 6, 48, 8], [122 + sw * 9, 41, 4]]);
    const dark = lit(f, 9, black), light = lit(f, 9, white);
    put(f, (x, y) => (y < 57 + ((x * 3 + y) % 7 < 3 ? 4 : 0) ? light(x, y) : dark(x, y)));
    curve(126, 82, 136, 72, 132 + sw * 3, 60, W, 1, f);
  }

  function upper() {
    const coat = SU(14, body, neck);
    put(coat, lit(coat, 22, black));
    fur(coat, 7, (x) => 0.15 + (x - 96) * 0.012, W, 3, 2, 5);
    curve(84, 80, 100, 74, 118, 82, W, 1, coat);
    const bib = AND(U(neck, body), SU(8, E(62, 96, 16, 25), E(76, 80, 9, 18, 0.7)));
    put(bib, lit(bib, 14, white), 0);
    fur(bib, 7, Math.PI / 2 + 0.2, K, 4, 5, 2);
    curve(84, 66, 80, 92, 66, 120, K, 1);
  }

  function face() {
    const ears = [[P([[34, 50], [30, 16], [55, 37]]), P([[37, 41], [35, 25], [47, 36]])],
      [P([[61, 36], [88, 17], [81, 54]]), P([[68, 37], [81, 27], [77, 45]])]];
    for (const [ear, inner] of ears) {
      put(ear, lit(ear, 7, black));
      put(inner, 0.625, 1);
    }
    put(head, lit(head, 22, black));
    fur(head, 7, (x, y) => Math.atan2(y - 66, x - 40), W, 3, 8, 5);
    const blaze = AND(head, P([[50, 30], [57, 30], [55, 52], [58, 65], [66, 88], [20, 92], [22, 62], [44, 60], [51, 48]]));
    put(blaze, lit(head, 16, white), 0);
    for (const [x, y] of [[36, 74], [41, 75], [38, 79]]) dot(x, y, K);
    const nose = E(29, 70, 7, 5.4);
    put(nose, 0, 1);
    put(E(27, 68, 2.4, 1.6), 1, 0);
    curve(29, 76, 36, 85, 53, 79, K, 2);
  }

  function collieEye(x, y, shut) {
    if (shut) { curve(x - 6, y, x, y + 5, x + 6, y, W, 2); return; }
    put(E(x, y, 5.4, 5.4), 1, 1);
    put(E(x - 0.3, y + 0.3, 3.6, 4.2), 0, 0);
    put(E(x - 2, y - 1.5, 1.6, 1.6), 1, 0);
  }

  function scene(t) {
    const s = Math.abs(Math.sin(t / 24 * TAU));
    const bob = -Math.round(s * 3);
    const step = Math.round(Math.sin(t / 12 * TAU) * 3);
    bake("tail" + step, () => tail(step / 3), 0, bob);
    bake("legs", legs);
    bake("upper", upper, 0, bob);
    bake("front", frontLegs);
    bake("face", face, 0, bob);
    const shut = t === 20 || t === 21;
    collieEye(45, 55 + bob, shut);
    collieEye(67, 55 + bob, shut);
    const len = Math.round(4 + Math.sin(t / 12 * TAU) * 1.6);
    const tongue = SU(2, E(41, 83 + bob + len / 2, 5, len / 2 + 2), E(42, 81 + bob, 5, 3));
    put(tongue, (x) => (x < 41 ? 0.75 : 0.5), 1);
    line(41, 82 + bob, 41, 83 + bob + len, K);
    twinkle(t, 8, 106, 44, 6);
    twinkle(t, 30, 18, 38, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_border_collie_mono;
},
function(){
const ani_french_poodle_mono = (() => {
  // 白いプードル　1bit 12fps
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (v, x, y) => (v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? W : K);
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 図形は距離関数（内側が負）。box は描画範囲
  function shape(f, x0, y0, x1, y1) { f.box = [x0, y0, x1, y1]; return f; }
  function E(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    return shape((x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const k0 = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
      const k1 = Math.sqrt((u / (rx * rx)) ** 2 + (v / (ry * ry)) ** 2);
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    }, cx - R, cy - R, cx + R, cy + R);
  }
  function C(x0, y0, x1, y1, r0, r1 = r0) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    return shape((x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      return Math.sqrt((x - x0 - t * ax) ** 2 + (y - y0 - t * ay) ** 2) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function P(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return shape((x, y) => {
      let d = Infinity, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], bx = p[i][0], by = p[i][1], ex = bx - ax, ey = by - ay;
        const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
        d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2);
        if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) inside = !inside;
      }
      return inside ? -Math.sqrt(d) : Math.sqrt(d);
    }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  }
  const span = (fs, m) => [
    Math.min(...fs.map(f => f.box[0])) - m, Math.min(...fs.map(f => f.box[1])) - m,
    Math.max(...fs.map(f => f.box[2])) + m, Math.max(...fs.map(f => f.box[3])) + m
  ];
  function U(...fs) {
    return shape((x, y) => { let d = Infinity; for (const f of fs) d = Math.min(d, f(x, y)); return d; }, ...span(fs, 0));
  }
  // なめらかにつなぐ
  function SU(k, ...fs) {
    return shape((x, y) => {
      let d = fs[0](x, y);
      for (let i = 1; i < fs.length; i++) {
        const e = fs[i](x, y), h = clamp(0.5 + 0.5 * (e - d) / k);
        d = e + (d - e) * h - k * h * (1 - h);
      }
      return d;
    }, ...span(fs, k / 2));
  }
  const AND = (a, b) => shape((x, y) => Math.max(a(x, y), b(x, y)), ...a.box);
  const SUB = (a, b) => shape((x, y) => Math.max(a(x, y), -b(x, y)), ...a.box);
  // 点列 [x, y, r] をつないだ太さの変わる管
  function tube(p) {
    const s = [];
    for (let i = 1; i < p.length; i++) s.push(C(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], p[i - 1][2], p[i][2]));
    return U(...s);
  }
  function bez(x0, y0, cx, cy, x1, y1, t) {
    const s = 1 - t;
    return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
  }
  function turn(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function rot(f, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a), [x0, y0, x1, y1] = f.box;
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(p => turn(p[0], p[1], a, cx, cy));
    return shape((x, y) => f(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c),
      Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])),
      Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])));
  }

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 形を塗って外側に黒い輪郭を付ける。paint は白の割合（数値か関数）
  function put(f, paint, rim = 2) {
    const [a, b, c, d] = f.box;
    const x0 = Math.max(1, Math.floor(a) - 1), x1 = Math.min(S - 2, Math.ceil(c) + 1);
    const y0 = Math.max(1, Math.floor(b) - 1), y1 = Math.min(S - 2, Math.ceil(d) + 1);
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (f(x, y) <= 0) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    if (rim) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -rim; v <= rim; v++) {
          for (let u = -rim; u <= rim; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v <= rim * rim + 0.5 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    for (const i of idx) {
      const x = i % S, y = (i / S) | 0;
      const v = typeof paint === "function" ? paint(x, y) : paint;
      if (v !== null) g[i] = tone(v, x, y);
      msk[i] = 0;
    }
  }
  // 左上光源の立体陰影。R は丸みの幅、ramp は暗い順の白の割合
  function lit(f, R, ramp) {
    return (x, y) => {
      const d = f(x, y), k = 1 - clamp(-d / R);
      const gx = f(x + 1, y) - d, gy = f(x, y + 1) - d;
      const m = k / (Math.sqrt(gx * gx + gy * gy) || 1), nx = gx * m, ny = gy * m;
      const l = -0.55 * nx - 0.65 * ny + 0.52 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return ramp[Math.min(ramp.length - 1, (clamp((l + 0.45) / 1.45) * ramp.length) | 0)];
    };
  }
  function pen(x, y, c, w, clip) {
    x = Math.round(x); y = Math.round(y);
    const h = w >> 1, m = (w - 1) / 2;
    for (let v = 0; v < w; v++) {
      for (let u = 0; u < w; u++) {
        if (w > 3 && (u - m) ** 2 + (v - m) ** 2 > w * w / 4) continue;
        if (!clip || clip(x + u - h, y + v - h) <= -1) dot(x + u - h, y + v - h, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1, clip) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) pen(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w, clip);
  }
  function curve(x0, y0, cx, cy, x1, y1, c = K, w = 1, clip) {
    const n = Math.ceil(Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) || 1;
    for (let i = 0; i <= n; i++) {
      const q = bez(x0, y0, cx, cy, x1, y1, i / n);
      pen(q[0], q[1], c, w, clip);
    }
  }
  // 面の内側だけに短い毛筋や粒をまく
  function fur(f, step, angle, c, len, seed = 0, deep = 3) {
    const [a, b, cc, d] = f.box;
    for (let y = b; y < d; y += step) {
      for (let x = a; x < cc; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i, j + seed) * step, py = y + rnd(j + seed, i + 7) * step;
        if (f(px, py) > -deep) continue;
        const t = typeof angle === "function" ? angle(px, py) : angle;
        line(px, py, px + Math.cos(t) * len, py + Math.sin(t) * len, c, 1, f);
      }
    }
  }
  // つぶらな瞳。shut で閉じ目
  function eye(x, y, r, shut) {
    if (shut) { curve(x - r, y, x, y + r, x + r, y, K, 2); return; }
    put(E(x, y, r, r * 1.15), 0, 0);
    put(E(x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.4), 1, 0);
    dot(x + r * 0.35, y + r * 0.55, W);
  }
  // 黒ふち付きの十字のきらめき
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u, y + v, W);
  }
  function twinkle(t, at, x, y, R = 5) {
    const s = (t - at + LOOP) % LOOP;
    if (s < 8) spark(x, y, Math.round(R * [0.4, 0.7, 1, 1, 0.85, 0.65, 0.45, 0.3][s]));
  }
  // 一度だけ描いて使い回す層。ox, oy はずらし量
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = [Int32Array.from(idx), Uint8Array.from(idx, i => g[i])];
      g = prev;
    }
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let k = 0; k < L[0].length; k++) dot((L[0][k] % S) + dx, ((L[0][k] / S) | 0) + dy, L[1][k]);
  }

  const LOOP = 48;
  // もこもこの丸い毛玉
  function puff(cx, cy, rx, ry, n) {
    const f = E(cx, cy, rx, ry), amp = 3;
    return shape((x, y) => f(x, y) - amp * Math.abs(Math.sin(Math.atan2((y - cy) / ry, (x - cx) / rx) * n / 2)),
      cx - rx - amp, cy - ry - amp, cx + rx + amp, cy + ry + amp);
  }
  const snow = [0.5, 0.75, 0.875, 1, 1];

  function wool(f, seed, step = 9) {
    put(f, lit(f, 16, snow));
    const [a, b, c, d] = f.box;
    for (let y = b + 4; y < d; y += step) {
      for (let x = a + 4; x < c; x += step) {
        const i = Math.round(x), j = Math.round(y);
        const px = x + rnd(i + seed, j) * 4, py = y + rnd(j, i + seed) * 4;
        if (f(px, py) > -4.5) continue;
        const s = rnd(i, j + seed) * TAU;
        for (let k = 0; k <= 8; k++) dot(px + Math.cos(s + k * 0.45) * 2.6, py + Math.sin(s + k * 0.45) * 2.6, K);
      }
    }
  }

  function leg(hx, hy, fx, lift, far) {
    const fy = 134 - lift;
    const f = C(hx, hy, fx, fy, far ? 5.5 : 7, 4.5);
    put(f, lit(f, 6, far ? [0.25, 0.375, 0.5, 0.625, 0.75] : snow));
    const foot = E(fx - 2, fy + 4, 8, 5);
    put(foot, lit(foot, 5, far ? [0.375, 0.5, 0.625, 0.75, 0.875] : snow));
    line(fx - 6, fy + 5, fx - 6, fy + 9, K);
    const ball = puff(fx, fy - 4, 8, 6, 9);
    put(ball, lit(ball, 7, far ? [0.25, 0.5, 0.625, 0.75, 0.875] : snow));
  }

  function tail(a) {
    const tip = turn(127, 57, a, 110, 85);
    const stem = C(108, 87, tip[0], tip[1], 5, 3.5);
    put(stem, lit(stem, 4, snow));
    wool(puff(tip[0] + 2, tip[1] - 4, 14, 13.5, 11), 5, 8);
  }

  function torso() {
    wool(puff(94, 90, 26, 17, 15), 1);
    wool(puff(68, 87, 21, 20, 13), 2);
    const neck = C(66, 80, 56, 58, 12, 10);
    put(neck, lit(neck, 10, snow));
    curve(61, 70, 66, 75, 73, 72, K, 1);
  }

  function face() {
    const skull = E(52, 57, 18, 16);
    put(skull, lit(skull, 14, snow));
    const muzzle = C(46, 61, 27, 66, 10, 7);
    put(muzzle, lit(muzzle, 8, snow));
    put(E(22, 63, 5, 4.6), 0, 1);
    dot(20, 61, W); dot(21, 61, W);
    curve(23, 70, 33, 76, 45, 68, K, 2);
    wool(puff(56, 35, 19, 15, 11), 3, 8);
    wool(puff(70, 64, 12, 20, 11), 4, 8);
    const loopA = P([[73, 44], [61, 33], [57, 40], [60, 49]]);
    const loopB = P([[73, 44], [84, 32], [90, 39], [86, 50]]);
    const tailA = P([[72, 46], [68, 58], [74, 55], [76, 46]]);
    for (const f of [tailA, loopA, loopB]) put(f, lit(f, 5, [0, 0.125, 0.25, 0.375, 0.625]));
    put(E(73, 44, 4.5, 5), 0.25, 2);
    dot(72, 42, W); dot(71, 43, W);
    line(64, 38, 68, 41, W); line(83, 38, 79, 41, W);
  }

  function scene(t) {
    const s = Math.sin(t / 24 * TAU);
    const liftA = Math.round(Math.max(0, s) * 6), liftB = Math.round(Math.max(0, -s) * 6);
    const bob = -Math.round(Math.abs(s) * 2);
    const step = Math.round(Math.sin(t / 8 * TAU) * 3);
    bake("tail" + step, () => tail(step * 0.08), 0, bob);
    bake("farA" + liftB, () => leg(96, 96, 97, liftB, true));
    bake("farB" + liftA, () => leg(78, 96, 80, liftA, true));
    bake("nearA" + liftA, () => leg(106, 94, 118, liftA, false));
    bake("nearB" + liftB, () => leg(66, 94, 57, liftB, false));
    bake("torso", torso, 0, bob);
    bake("face", face, 0, bob - 4);
    eye(45, 50 + bob, 3.8, t === 34 || t === 35);
    curve(40, 45 + bob, 45, 42 + bob, 50, 45 + bob, K, 1);
    twinkle(t, 5, 106, 40, 6);
    twinkle(t, 22, 26, 34, 5);
    twinkle(t, 37, 138, 92, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_french_poodle_mono;
}
]);
