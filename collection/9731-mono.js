window.pixelBatch("9731-mono",[
function(){
const ani_hedgehog_cute_mono = (() => {
  // 丸いハリネズミ　1bit 12fps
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
  // 背中の輪郭をとげとげにする
  function spiky(f, cx, cy, n, amp) {
    const [a, b, c, d] = f.box;
    return shape((x, y) => {
      const u = Math.atan2(y - cy, x - cx) * n / TAU;
      return f(x, y) - amp * (1 - Math.abs((u - Math.floor(u)) * 2 - 1));
    }, a - amp, b - amp, c + amp, d + amp);
  }
  const back = AND(spiky(E(89, 88, 46, 38), 80, 100, 38, 7), P([[20, 20], [150, 20], [150, 119], [20, 119]]));
  const face = SU(10, E(53, 101, 22, 19), C(48, 104, 24, 110, 12, 4.5));
  const cream = [0.625, 0.75, 0.875, 1, 1];

  function quills() {
    put(back, lit(back, 30, [0.125, 0.25, 0.375, 0.5, 0.625]));
    const out_ = (x, y) => Math.atan2(y - 114, x - 72);
    fur(back, 6, out_, K, 7, 3, 2);
    fur(back, 7, out_, W, 5, 17, 4);
    fur(back, 9, out_, K, 4, 29, 2);
    const rump = E(118, 112, 17, 9);
    put(AND(rump, back), 0.75, 0);
    curve(104, 112, 116, 106, 134, 110, K, 1, back);
  }

  function paw(x, y, far) {
    const leg = C(x + 2, y - 10, x, y, 7, 6);
    put(leg, lit(leg, 6, far ? [0.25, 0.375, 0.5, 0.625, 0.75] : cream));
    line(x - 3, y + 1, x - 3, y + 5, K);
    line(x + 1, y + 2, x + 1, y + 6, K);
  }

  function head() {
    put(face, lit(face, 18, cream));
    for (let i = 0; i < 9; i++) {
      const x = 54 + i * 3, y = 80 + i * i * 0.34 + (i % 2) * 3;
      line(x - 8, y + 6, x, y - 4, K, 2);
      line(x - 5, y + 7, x + 1, y, W);
    }
    const ear = E(62, 85, 8.5, 9.5, 0.4);
    put(ear, lit(ear, 7, cream));
    put(E(62, 86, 4.4, 5.4, 0.4), 0.5, 1);
    put(E(55, 109, 6, 3.8), 0.625, 0);
    curve(26, 116, 34, 121, 43, 116, K, 1);
    curve(36, 110, 24, 104, 13, 102, K, 1);
    curve(36, 113, 24, 116, 14, 121, K, 1);
  }

  function scene(t) {
    const s = Math.sin(t / 16 * TAU);
    const a = Math.round(Math.max(0, s) * 5), b = Math.round(Math.max(0, -s) * 5);
    const bob = -Math.round(Math.abs(s) * 2);
    bake("farA" + b, () => paw(68, 122 - b, true));
    bake("farB" + a, () => paw(114, 122 - a, true));
    bake("quills", quills, 0, bob);
    bake("nearA" + a, () => paw(47, 126 - a, false));
    bake("nearB" + b, () => paw(98, 127 - b, false));
    bake("head", head, 0, bob);
    eye(44, 97 + bob, 4.6, t === 26 || t === 27);
    const sniff = [0, -2, 0, 1][(t >> 1) % 4];
    const nose = E(22, 109 + bob + sniff, 5.6, 5);
    put(nose, 0, 1);
    dot(20, 107 + bob + sniff, W); dot(21, 107 + bob + sniff, W); dot(20, 108 + bob + sniff, W);
    if ((t >> 2) % 3 === 0) {
      curve(12, 96, 9, 100, 10, 106, K, 1);
      curve(17, 93, 15, 95, 15, 98, K, 1);
    }
    twinkle(t, 10, 122, 40, 5);
    twinkle(t, 34, 34, 60, 5);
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
return ani_hedgehog_cute_mono;
},
function(){
const ani_ferret_playful_mono = (() => {
  // 白いフェレット　1bit 12fps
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
  const snow = [0.5, 0.75, 0.875, 1, 1];
  const shade = [0.25, 0.375, 0.5, 0.625, 0.75];

  function limb(x0, y0, x1, y1, ramp) {
    const f = C(x0, y0, x1, y1, 8.5, 5);
    put(f, lit(f, 7, ramp));
    const paw = E(x1 - 3, y1 + 1, 8, 5.4);
    put(paw, lit(paw, 5, ramp));
    line(x1 - 7, y1 + 2, x1 - 7, y1 + 5, K);
    line(x1 - 3, y1 + 3, x1 - 3, y1 + 6, K);
  }

  // b: 0=着地 1=跳躍の頂点
  function body(b) {
    const cx = 86, cy = 88 - b * 40, pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, q = bez(54, 90, cx, cy, 108, 111, u);
      pts.push([q[0], q[1], 12 + Math.sin(u * Math.PI) * 3]);
    }
    limb(78, 100, 76 - b * 10, 122 - b * 6, shade);
    limb(106, 110, 102 + b * 14, 124 - b * 3, shade);

    const sw = b * 8;
    const tail = tube([[110, 108, 9], [126, 111 - sw * 0.5, 9.5], [137, 102 - sw, 9], [140, 88 - sw * 1.6, 7.5], [134, 78 - sw * 2, 4]]);
    put(tail, lit(tail, 9, snow));
    curve(122, 113 - sw * 0.5, 138, 108 - sw, 139, 90 - sw * 1.6, K, 1, tail);
    fur(tail, 6, -0.7, K, 4, 6, 2);

    const trunk = tube(pts);
    put(trunk, lit(trunk, 15, snow));
    for (const d of [-7, 3]) {
      curve(62, 90 + d, cx, cy + d + 4, 102, 108 + d, K, 1, (x, y) => (rnd(x >> 2, y >> 2) > 0.45 ? trunk(x, y) : 1));
    }
    fur(trunk, 9, 0.5, K, 3, 4, 4);

    const haunch = E(107, 111, 13, 13);
    put(haunch, lit(haunch, 13, snow));
    limb(110, 114, 108 + b * 18, 128 - b * 5, snow);
    limb(60, 100, 55 - b * 14, 126 - b * 8, snow);
  }

  function head() {
    for (const [x, y] of [[30, 59], [56, 59]]) {
      const ear = E(x, y, 8, 8.5);
      put(ear, lit(ear, 7, snow));
      put(E(x, y + 1, 4, 4.4), 0.5, 1);
    }
    const skull = SU(9, E(43, 74, 20, 17), E(30, 80, 12, 9));
    put(skull, lit(skull, 19, snow));
    put(E(20, 77, 3.8, 3), 0.25, 1);
    dot(18, 76, W); dot(19, 76, W);
    line(22, 81, 22, 84, K);
    curve(22, 84, 26, 88, 31, 85, K, 1);
    curve(22, 84, 19, 87, 17, 84, K, 1);
    curve(27, 82, 20, 88, 11, 90, K, 1);
    curve(33, 82, 34, 90, 30, 96, K, 1);
    put(E(48, 80, 5, 3), 0.75, 0);
    curve(43, 60, 41, 64, 44, 68, K, 1);
  }

  function scene(t) {
    const step = (t % 24) >> 1;
    const b = Math.sin(step / 12 * Math.PI);
    const up = -Math.round(b * 14);
    bake("body" + step, () => body(b), 0, up);
    const nod = up + Math.round(b * 2);
    bake("head", head, 0, nod);
    const shut = t >= 38 && t <= 39;
    eye(32, 71 + nod, 3.8, shut);
    eye(48, 71 + nod, 3.8, shut);
    if (step < 2 || step > 10) {
      for (const [x, y, dx] of [[30, 138, -7], [62, 139, -5], [120, 139, 6]]) {
        line(x, y, x + dx, y - 3, K, 2);
        line(x + dx * 1.4, y - 6, x + dx * 2, y - 8, K, 2);
      }
    }
    twinkle(t, 9, 92, 32, 6);
    twinkle(t, 14, 112, 46, 4);
    twinkle(t, 33, 18, 46, 5);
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
return ani_ferret_playful_mono;
},
function(){
const ani_guinea_pig_tri_mono = (() => {
  // 三色モルモット　1bit 12fps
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
  const body = SU(16, E(92, 89, 45, 36), E(60, 84, 30, 30));
  const snow = [0.625, 0.75, 0.875, 1, 1];
  const brown = [0.25, 0.375, 0.5, 0.625, 0.75];
  const black = [0, 0, 0, 0.125, 0.375];
  const hair = (x, y) => Math.atan2(y - 90, x - 38);

  function patch(f, ramp, streak, seed) {
    const jag = shape((x, y) => f(x, y) - 2.2 * Math.abs(Math.sin((x + y * 1.9) * 0.55)), ...f.box);
    const p = AND(body, jag);
    put(p, lit(body, 28, ramp), 0);
    fur(p, 6, hair, streak, 4, seed, 1);
  }

  function coat() {
    const farEar = E(62, 53, 10, 8, -0.5);
    put(farEar, lit(farEar, 6, brown));
    put(body, lit(body, 28, snow));
    patch(SU(8, E(62, 62, 27, 25), E(44, 78, 13, 15)), brown, K, 2);
    patch(E(127, 88, 29, 40), black, W, 9);
    patch(E(103, 57, 14, 13), brown, K, 14);
    fur(body, 9, hair, K, 3, 31, 5);
    for (const [x, y, x2, y2] of [[128, 112, 134, 108], [120, 118, 126, 116], [80, 122, 86, 124]]) line(x, y, x2, y2, W);
    const ear = P([[66, 60], [76, 57], [87, 62], [94, 73], [92, 81], [86, 80], [79, 71], [70, 68]]);
    put(ear, lit(ear, 7, [0.25, 0.5, 0.625, 0.75, 0.875]));
    curve(72, 63, 84, 64, 89, 76, K, 1);
    for (const [x, rx] of [[75, 9], [113, 13]]) {
      const foot = E(x, 125, rx, 6.5);
      put(foot, lit(foot, 6, snow));
      line(x - 4, 127, x - 4, 130, K);
      line(x + 1, 128, x + 1, 131, K);
    }
  }

  function snout(chew) {
    const muzzle = SU(6, E(40, 90, 15, 13), E(38, 99 + chew, 11, 7));
    put(muzzle, lit(muzzle, 10, [0.75, 0.875, 1, 1, 1]), 1);
  }

  function leaf(sw) {
    const a = sw * 0.07;
    const pts = [[49, 103], [37, 97], [23, 100], [13, 110], [8, 126], [23, 125], [37, 120], [47, 112]].map(p => turn(p[0], p[1], a, 40, 106));
    const f = P(pts);
    put(f, lit(f, 9, [0.375, 0.5, 0.625, 0.75, 0.875]));
    const vein = (x0, y0, x1, y1) => {
      const p = turn(x0, y0, a, 40, 106), q = turn(x1, y1, a, 40, 106);
      line(p[0], p[1], q[0], q[1], K, 1, f);
    };
    vein(47, 106, 12, 122); vein(47, 107, 13, 123); vein(37, 110, 31, 100); vein(28, 114, 19, 106); vein(36, 111, 36, 119); vein(27, 115, 25, 124);
  }

  function scene(t) {
    const chew = t % 8 < 4 ? 0 : 2;
    bake("coat", coat);
    const sniff = t % 6 < 3 ? 0 : -1;
    bake("snout" + chew, () => snout(chew));
    put(E(49, 78, 8.4, 9), 1, 1);
    eye(49, 78, 5.8, t === 30 || t === 31);
    put(P([[27, 87 + sniff], [36, 87 + sniff], [32, 92 + sniff], [31, 92 + sniff]]), 0.25, 1);
    line(31, 93 + sniff, 31, 97, K);
    curve(31, 97, 35, 100 + chew, 40, 96, K, 2);
    curve(38, 90, 52, 86, 62, 89, K, 1);
    curve(39, 93, 52, 95, 60, 102, K, 1);
    curve(26, 90, 18, 86, 11, 89, K, 1);
    put(E(52, 94, 6, 3.6), 0.625, 0);
    const sway = Math.round(Math.sin(t / 8 * TAU));
    bake("leaf" + sway, () => leaf(sway));
    const hand = E(52, 118 - chew / 2, 9, 7);
    put(hand, lit(hand, 6, snow));
    line(48, 119 - chew / 2, 48, 124 - chew / 2, K);
    line(53, 120 - chew / 2, 53, 125 - chew / 2, K);
    if (chew) {
      for (const [x, y] of [[18, 96], [22, 134], [50, 133]]) put(E(x + (t % 4), y, 1.8, 1.8), 0.5, 1);
    }
    twinkle(t, 7, 124, 42, 6);
    twinkle(t, 29, 30, 50, 5);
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
return ani_guinea_pig_tri_mono;
},
function(){
const ani_parakeet_yellow_mono = (() => {
  // 黄色いインコ　1bit 12fps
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
  const lemon = [0.625, 0.75, 0.875, 1, 1];
  const pinion = [0.375, 0.625, 0.75, 0.875, 1];
  const body = E(80, 87, 29, 36, -0.22);

  function perch() {
    const bough = C(21, 126, 134, 118, 6.5, 5.5);
    put(bough, lit(bough, 6, [0.125, 0.25, 0.375, 0.5, 0.75]));
    curve(28, 126, 50, 122, 64, 124, K, 1);
    curve(96, 122, 112, 118, 130, 119, K, 1);
    put(E(40, 125, 3, 2), 0.25, 1);
    const stem = C(128, 118, 133, 106, 2, 1.5);
    put(stem, 0.375, 1);
    const leaf = E(136, 101, 11, 6, -0.7);
    put(leaf, lit(leaf, 5, [0.25, 0.375, 0.5, 0.625, 0.75]));
    line(130, 107, 143, 95, W);
  }

  function torso() {
    for (const [pts, v] of [[[[92, 104], [106, 102], [128, 145], [120, 147]], 0.375], [[[84, 106], [98, 110], [110, 145], [102, 144]], 0.75]]) {
      const f = P(pts);
      put(f, v);
      line(pts[0][0] + 6, pts[0][1] + 4, pts[2][0] - 3, pts[2][1] - 4, K);
    }
    put(body, lit(body, 24, lemon));
    for (let y = 84; y < 116; y += 8) {
      for (let x = 60; x < 84; x += 9) {
        const ox = (y / 8 | 0) % 2 * 4;
        curve(x + ox - 3, y, x + ox, y + 4, x + ox + 3, y, K, 1, body);
      }
    }
  }

  function wing(flap) {
    const a = -flap * 0.2;
    const f = rot(SU(8, E(97, 89, 17, 26, -0.35), C(100, 100, 112, 118, 8, 2.5)), a, 90, 68);
    put(f, lit(f, 13, pinion));
    const arc = (x0, y0, cx, cy, x1, y1) => {
      const p = turn(x0, y0, a, 90, 68), q = turn(cx, cy, a, 90, 68), r = turn(x1, y1, a, 90, 68);
      curve(p[0], p[1], q[0], q[1], r[0], r[1], K, 1, f);
    };
    for (const [y, x0, n] of [[74, 88, 3], [83, 85, 4], [92, 90, 3]]) {
      for (let i = 0; i < n; i++) {
        const x = x0 + i * 8;
        arc(x - 3, y - 1, x + 1, y + 6, x + 6, y - 2);
      }
    }
    arc(94, 99, 102, 108, 111, 117);
    arc(102, 98, 108, 104, 114, 112);
    arc(90, 103, 96, 110, 104, 114);
  }

  function feet() {
    for (const x of [68, 90]) {
      const y = x === 68 ? 119 : 117;
      for (const [dx, bend] of [[0, -2], [8, 1]]) {
        const toe = tube([[x + dx, y - 2, 3], [x + dx + bend, y + 1, 3.2], [x + dx + bend - 1, y + 5, 2.2]]);
        put(toe, lit(toe, 3, [0.375, 0.5, 0.625, 0.75, 0.875]), 1);
      }
    }
  }

  function head(a) {
    const at = (x, y) => turn(x, y, a, 78, 72);
    const oval = (x, y, rx, ry) => { const p = at(x, y); return E(p[0], p[1], rx, ry, a); };
    const stroke = (x0, y0, cx, cy, x1, y1, c, w) => {
      const p = at(x0, y0), q = at(cx, cy), r = at(x1, y1);
      curve(p[0], p[1], q[0], q[1], r[0], r[1], c, w);
    };
    const skull = oval(74, 50, 28, 25);
    put(skull, lit(skull, 20, lemon));
    stroke(73, 27, 71, 19, 80, 19, K, 3);
    stroke(73, 27, 71, 19, 80, 19, W, 1);
    for (const y of [37, 45, 53, 61]) stroke(91, y + 2, 96, y - 2, 101, y + 3, K, 1);
    for (const y of [32, 38]) stroke(66, y, 74, y - 3, 82, y, K, 1);
    for (const x of [57, 89]) put(oval(x, 60, 8, 7), 1, 1);
    for (const x of [62, 72, 84]) { const p = at(x, 71); put(E(p[0], p[1], 2.2, 2.2), 0, 0); }
    const cere = oval(72, 49, 10, 5.5);
    put(cere, lit(cere, 5, [0.125, 0.25, 0.375, 0.5, 0.75]), 1);
    for (const x of [68, 76]) { const p = at(x, 49); dot(p[0], p[1], K); dot(p[0] + 1, p[1], K); }
    const beak = P([at(64, 53), at(80, 53), at(78, 61), at(73, 68), at(70, 65), at(66, 61)]);
    put(beak, lit(beak, 6, [0.25, 0.5, 0.625, 0.75, 1]));
    stroke(68, 62, 73, 59, 77, 62, K, 1);
  }

  function scene(t) {
    const flap = t < 24 ? Math.round(Math.abs(Math.sin(t / 12 * Math.PI)) * 3) : 0;
    const lean = t < 24 ? 0 : Math.round(Math.sin((t - 24) / 24 * Math.PI) * 4);
    const a = lean * 0.07;
    bake("perch", perch);
    bake("torso", torso);
    bake("wing" + flap, () => wing(flap));
    bake("feet", feet);
    bake("head" + lean, () => head(a));
    const shut = t === 14 || t === 15;
    for (const x of [57, 88]) {
      const p = turn(x, 45, a, 78, 72);
      eye(p[0], p[1], 4.6, shut);
    }
    twinkle(t, 3, 118, 34, 6);
    twinkle(t, 18, 32, 76, 5);
    twinkle(t, 34, 130, 62, 5);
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
return ani_parakeet_yellow_mono;
},
function(){
const ani_java_sparrow_white_mono = (() => {
  // 白文鳥　1bit 12fps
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
  const snow = [0.625, 0.75, 0.875, 1, 1];
  const red = [0.25, 0.375, 0.5, 0.625, 0.875];

  function plumage(s) {
    const tail = P([[108, 92], [126, 100], [144, 115], [140, 119], [142, 123], [134, 124], [104, 116]]);
    put(tail, lit(tail, 9, snow));
    curve(112, 104, 128, 110, 138, 117, K, 1);
    curve(110, 111, 124, 116, 133, 121, K, 1);
    const body = SU(20, E(69, 66, 29 + s / 2, 28 + s / 2), E(83, 92, 40 + s, 33 + s / 2));
    put(body, lit(body, 30, snow));
    const wing = SU(7, E(94, 90, 24 + s / 2, 18, 0.35), C(100, 96, 124 + s, 112, 11, 3));
    put(wing, lit(wing, 13, snow), 0);
    curve(70, 84, 84 - s, 62, 112 + s, 86, K, 2);
    curve(70, 84, 76, 110, 124 + s, 112, K, 1);
    curve(86, 96, 98, 108, 116 + s, 109, K, 1);
    curve(96, 90, 108, 100, 118 + s, 104, K, 1);
    curve(106, 86, 114, 92, 118 + s, 96, K, 1);
    for (const [x, y] of [[56, 100], [64, 108], [76, 114], [58, 90]]) curve(x - 4, y, x, y + 4, x + 4, y + 1, K, 1);
    curve(63, 40, 74, 37, 82, 42, K, 1);
  }

  function legs() {
    for (const x of [66, 92]) {
      const shank = C(x + 2, 118, x, 133, 3.4, 3);
      put(shank, lit(shank, 3, [0.375, 0.5, 0.625, 0.75, 0.875]));
      for (const [dx, dy] of [[-10, 6], [-2, 8], [8, 6]]) {
        const toe = C(x, 133, x + dx, 133 + dy, 2.6, 1.8);
        put(toe, 0.625, 1);
        dot(x + dx + Math.sign(dx), 134 + dy, K);
      }
    }
  }

  function beak(open) {
    const lower = P([[31, 71], [56, 68], [52, 80 + open], [43, 81 + open], [36, 77 + open]]);
    put(lower, lit(lower, 7, red));
    const upper = P([[55, 49], [41, 50], [30, 59], [17, 72], [33, 73], [56, 70], [61, 59]]);
    put(upper, lit(upper, 13, red));
    curve(24, 69, 33, 56, 49, 53, W, 3);
    curve(46, 60, 48, 58, 52, 59, K, 2);
  }

  function scene(t) {
    const s = Math.round((1 - Math.cos(t / 24 * TAU)) * 1.6);
    const jig = t % 6 < 3 ? 0 : 1;
    const hop = t >= 36 && t < 44 ? -Math.round(Math.sin((t - 36) / 8 * Math.PI) * 6) : 0;
    bake("legs", legs, 0, hop);
    bake("plumage" + s, () => plumage(s), jig, hop);
    const open = (t >= 10 && t < 14) || (t >= 18 && t < 22) ? 3 : 0;
    bake("beak" + open, () => beak(open), jig, hop);
    const x = 69 + jig, y = 54 + hop;
    put(E(x, y, 9, 9), 0.25, 1);
    put(E(x, y, 6, 6), 1, 0);
    eye(x, y, 4.8, t === 28 || t === 29);
    put(E(70 + jig, 72 + hop, 8, 4.6), 0.75, 0);
    if (open) {
      line(20, 52, 12, 46, K, 2);
      line(14, 62, 8, 60, K, 2);
    }
    twinkle(t, 2, 112, 44, 6);
    twinkle(t, 25, 132, 72, 5);
    twinkle(t, 40, 28, 104, 5);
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
return ani_java_sparrow_white_mono;
},
function(){
const ani_goldfish_ryukin_mono = (() => {
  // 赤い金魚　1bit 12fps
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
  const body = SU(13, E(71, 80, 37, 35), E(47, 87, 27, 22), C(90, 84, 104, 82, 16, 9));

  // 角をなめらかな曲線にした輪郭点
  function soft(p) {
    const q = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (let s = 0; s < 3; s++) {
        const u = s / 3;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)));
      }
    }
    return q;
  }

  // ひれ1枚。付け根ほど網を濃くして、筋を通す
  function fin(pts, rx, ry, rays) {
    const f = P(soft(pts));
    put(f, (x, y) => {
      const d = Math.hypot(x - rx, y - ry);
      return d < 20 ? 0.5 : d < 31 ? 0.75 : d < 43 ? 0.875 : 1;
    });
    for (const [x, y] of rays) curve(rx, ry, (rx + x) / 2 + (y - ry) * 0.1, (ry + y) / 2 - (x - rx) * 0.1, x, y, K, 1, f);
  }

  function fins(k) {
    const w = i => Math.round(Math.sin(k / 8 * TAU + i * 1.2) * 5);
    fin([[94, 76], [108, 54 + w(0)], [126, 36 + w(1)], [141, 34 + w(2)], [138, 52 + w(2)], [128, 66 + w(3)], [122, 80],
      [134 + w(2) / 2, 92], [144, 112 + w(3)], [138, 134 + w(4)], [126, 122 + w(4)], [112, 126 + w(5)], [102, 106], [93, 92]],
      94, 84, [[136, 38 + w(2)], [134, 52 + w(2)], [122, 50 + w(1)], [140, 110 + w(3)], [136, 128 + w(4)], [118, 120 + w(5)]]);
    fin([[52, 54], [60, 34 + w(2) / 2], [78, 24 + w(3) / 2], [98, 30 + w(4)], [96, 42], [108, 46 + w(5)], [100, 66]],
      76, 60, [[62, 36], [76, 27 + w(3) / 2], [92, 30 + w(4)], [102, 46]]);
    fin([[58, 108], [52, 124 + w(1)], [58, 134 + w(2) / 2], [68, 126], [80, 130 + w(3) / 2], [84, 108]],
      70, 106, [[55, 128], [64, 126], [78, 126]]);
  }

  function torso() {
    const shade = lit(body, 30, [0.125, 0.25, 0.25, 0.375, 0.625]);
    put(body, (x, y) => (y > 98 ? Math.min(1, shade(x, y) + 0.375) : x < 56 ? Math.min(1, shade(x, y) + 0.125) : shade(x, y)));
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 6; col++) {
        const x = 66 + col * 9 + (row % 2) * 4, y = 56 + row * 8;
        if (body(x, y) > -6) continue;
        curve(x, y - 4, x + 7, y, x, y + 4, row > 4 ? K : W, 1, body);
      }
    }
    curve(59, 55, 77, 80, 60, 106, K, 2, body);
    curve(62, 57, 79, 80, 63, 104, W, 1, body);
  }

  function face(open) {
    const ball = E(45, 74, 11.5, 11.5);
    put(ball, lit(ball, 7, [0.75, 0.875, 1, 1, 1]));
    put(E(43, 74, 6.4, 7), 0, 0);
    put(E(40.5, 71, 2.6, 2.6), 1, 0);
    dot(46, 78, W); dot(47, 78, W);
    const lips = E(24, 91, 5, 4 + open);
    put(lips, 0.875);
    put(E(23, 91, 2.2, 1.2 + open), 0, 0);
    curve(30, 101, 38, 105, 46, 103, K, 1);
  }

  function scene(t) {
    const step = (t % 16) >> 1;
    const bob = Math.round(Math.sin(t / 24 * TAU) * 2);
    bake("fins" + step, () => fins(step), 0, bob);
    bake("torso", torso, 0, bob);
    const open = t % 16 < 8 ? 0 : 2;
    bake("face" + open, () => face(open), 0, bob);
    const flap = Math.round(Math.sin(t / 8 * TAU) * 4);
    bake("pec" + flap, () => fin([[68, 90], [86, 94 + flap], [98, 106 + flap], [88, 114 + flap], [74, 108]],
      70, 94, [[96, 106 + flap], [88, 112 + flap], [80, 109 + flap / 2]]), 0, bob);
    for (const [off, x, r] of [[0, 18, 4], [16, 26, 3], [32, 15, 2.4]]) {
      const s = (t + off) % LOOP;
      const bx = x + Math.round(Math.sin(s / 6) * 2), by = 80 - s * 1.2;
      if (by < 24) continue;
      put(E(bx, by, r, r), 1, 2);
      dot(bx + 1, by + 1, K);
    }
    twinkle(t, 6, 112, 22, 6);
    twinkle(t, 27, 30, 45, 5);
    twinkle(t, 40, 108, 138, 4);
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
return ani_goldfish_ryukin_mono;
},
function(){
const ani_killer_whale_jump_mono = (() => {
  // 跳ねるシャチ　1bit 12fps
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
  const gloss = [0, 0, 0, 0.125, 0.375];
  const ivory = [0.625, 0.75, 0.875, 1, 1];
  const spot = s => bez(23, 73, 65, 9, 122, 99, s);
  // 曲線の内側（腹側）を向く法線
  function side(s) {
    const a = spot(s - 0.01), b = spot(s + 0.01), dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy);
    return [-dy / m, dx / m];
  }
  const off = (s, d) => { const p = spot(s), n = side(s); return [p[0] + n[0] * d, p[1] + n[1] * d]; };

  // a: 体の傾き
  function whale(a) {
    const R = f => rot(f, a, 72, 62), T = (x, y) => turn(x, y, a, 72, 62);
    const stroke = (p, q, r, c, w, clip) => {
      const m = T(p[0], p[1]), n = T(q[0], q[1]), o = T(r[0], r[1]);
      curve(m[0], m[1], n[0], n[1], o[0], o[1], c, w, clip);
    };
    const dorsal = R(P([[57, 34], [70, 22], [82, 16], [95, 13], [89, 22], [87, 33], [91, 45]]));
    put(dorsal, lit(dorsal, 9, gloss));
    stroke([65, 30], [76, 20], [90, 16], W, 1);

    const fluke = R(SU(4, C(113, 90, 125, 103, 7, 5), P([[121, 101], [134, 98], [146, 90], [142, 102], [133, 108], [138, 118], [137, 129], [128, 119], [121, 108]])));
    put(fluke, lit(fluke, 8, gloss));
    stroke([127, 101], [136, 100], [142, 94], W, 1);
    stroke([126, 108], [132, 114], [135, 123], W, 1);

    const radii = [8, 15, 19, 22, 23, 22, 19, 13, 9, 6];
    const at = [0, 0.07, 0.15, 0.25, 0.37, 0.5, 0.62, 0.74, 0.86, 1];
    const body = R(tube(at.map((s, i) => [spot(s)[0], spot(s)[1], radii[i]])));
    put(body, lit(body, 20, gloss));
    const under = R(tube([0.02, 0.1, 0.2, 0.33, 0.47, 0.6, 0.7].map((s, i) => {
      const p = off(s, [5, 11, 15, 18, 19, 15, 9][i]);
      return [p[0], p[1], [4, 7, 9, 10, 9, 6, 2][i]];
    })));
    const flank = off(0.66, 6);
    const white = U(under, R(E(flank[0], flank[1], 15, 6.5, 0.25)));
    put(AND(white, body), lit(body, 17, ivory), 0);
    for (const s of [0.2, 0.28, 0.36]) stroke(off(s, 9), off(s + 0.02, 14), off(s + 0.05, 18), K, 1, body);

    const patch = off(0.23, -7);
    put(R(E(patch[0], patch[1], 10, 5.4, -0.55)), 1, 0);
    const look = off(0.12, -1), e = T(look[0], look[1]);
    put(E(e[0], e[1], 4, 4), 1, 0);
    put(E(e[0] - 0.3, e[1] + 0.3, 2.8, 2.8), 0, 0);
    dot(e[0] - 1, e[1] - 1, W);
    stroke(off(0.0, 2), off(0.09, 8), off(0.19, 7), K, 2);
    stroke(off(0.07, -10), off(0.34, -22), off(0.52, -18), W, 2);
    stroke(off(0.56, -15), off(0.72, -10), off(0.86, -5), W, 1);

    const fin = R(SU(5, P([[52, 61], [66, 64], [68, 76], [56, 73]]), E(58, 84, 10, 18, 0.55)));
    put(fin, 1, 2);
    const core = shape((x, y) => fin(x, y) + 1, ...fin.box);
    put(core, lit(fin, 9, gloss), 0);
    stroke([60, 70], [58, 82], [52, 93], W, 1);
  }

  function sea(k) {
    const crest = x => 123 + Math.sin(x * 0.17 + k / 12 * TAU) * 3.4;
    const pool = E(78, 123, 63, 18);
    const f = shape((x, y) => Math.max(pool(x, y), crest(x) - y), ...pool.box);
    put(f, (x, y) => (y < crest(x) + 3 ? 1 : y < crest(x) + 8 ? 0.625 : y < 135 ? 0.5 : 0.25));
    for (const [x, y, len] of [[32, 132, 16], [62, 136, 20], [96, 133, 18], [50, 128, 8], [112, 129, 9]]) {
      const s = x + (k % 12) - 6;
      curve(s, y, s + len / 2, y - 3, s + len, y, W, 1, f);
      curve(s + 1, y + 2, s + len / 2, y - 1, s + len - 1, y + 2, K, 1, f);
    }
    for (const [x, h, w] of [[104, 17, 6], [132, 12, 5], [44, 9, 4], [118, 9, 4]]) {
      const tall = h + Math.round(Math.sin(k / 12 * TAU + x) * 3), base = crest(x) + 2;
      const drop = P([[x - w, base], [x - w * 0.5, base - tall * 0.55], [x + (x > 110 ? 4 : -4), base - tall], [x + w * 0.4, base - tall * 0.5], [x + w, base]]);
      put(drop, (X, Y) => (Y > base - 3 ? 1 : X > x + 1 ? 0.625 : 1), 1);
    }
  }

  const spray = [[-1.8, 3.6], [-0.7, 4.6], [0.6, 4.2], [1.5, 3.2], [-2.4, 2.4], [2.2, 2.2], [0.1, 3.0]];

  function scene(t) {
    const phase = t / LOOP * TAU;
    const lean = Math.round(Math.sin(phase) * 1.4);
    const lift = Math.round(Math.cos(phase) * 4);
    bake("whale" + lean, () => whale(lean * 0.05), 0, lift);
    const k = (t % 12) >> 1;
    bake("sea" + k, () => sea(k * 2));
    for (let i = 0; i < spray.length; i++) {
      for (const [x0, lag] of [[112, 0], [34, 12]]) {
        const s = (t + i * 2 + lag) % 24;
        if (s > 15) continue;
        const x = x0 + spray[i][0] * s * 0.6, y = 122 - spray[i][1] * s + 0.27 * s * s;
        const r = s < 9 ? 2.6 - (i % 3) * 0.4 : 1.4;
        if (y < 132) put(E(x, y, r, r), 1, 1);
      }
    }
    twinkle(t, 5, 126, 46, 6);
    twinkle(t, 24, 30, 30, 5);
    twinkle(t, 38, 130, 72, 4);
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
return ani_killer_whale_jump_mono;
},
function(){
const ani_emperor_penguin_mono = (() => {
  // 皇帝ペンギン　1bit 12fps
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
  const body = SU(18, E(78, 43, 25, 24), E(78, 97, 36, 42));
  const coal = [0, 0, 0, 0.125, 0.375];
  const snow = [0.625, 0.75, 0.875, 1, 1];
  // 首もとの色づきは上が濃く、下へ白く抜ける
  const glow = (y0, y1) => (x, y) => [0.375, 0.5, 0.625, 0.75, 0.875, 1][Math.max(0, Math.min(5, ((y - y0) / (y1 - y0) * 6) | 0))];

  function figure(a) {
    const R = f => rot(f, a, 78, 138), T = (x, y) => turn(x, y, a, 78, 138);
    const stroke = (p, q, r, c, w, clip) => {
      const m = T(p[0], p[1]), n = T(q[0], q[1]), o = T(r[0], r[1]);
      curve(m[0], m[1], n[0], n[1], o[0], o[1], c, w, clip);
    };
    const coat = R(body);
    put(coat, lit(coat, 24, coal));
    const belly = R(AND(body, SU(8, E(78, 104, 27, 37), E(78, 72, 20, 20))));
    put(belly, lit(belly, 19, snow), 0);
    const chest = R(E(78, 68, 23, 22));
    put(AND(chest, belly), (x, y) => {
      const p = turn(x, y, -a, 78, 138);
      return glow(66, 90)(p[0], p[1]);
    }, 0);
    const skull = R(E(78, 41, 25, 21));
    put(skull, lit(skull, 18, coal), 0);
    stroke([53, 46], [53, 64], [68, 68], K, 2);
    stroke([103, 46], [103, 64], [88, 68], K, 2);
    for (const [x, tilt] of [[59, 0.6], [97, -0.6]]) {
      const ear = R(E(x, 54, 7, 12, tilt));
      put(AND(ear, coat), (X, Y) => {
        const p = turn(X, Y, -a, 78, 138);
        return glow(44, 66)(p[0], p[1]);
      }, 1);
    }
    stroke([62, 31], [68, 22], [80, 22], W, 2);
    stroke([48, 90], [46, 106], [52, 122], W, 1);
    stroke([108, 90], [110, 106], [104, 122], W, 1);
    const beak = R(P([[70, 44], [84, 43], [85, 48], [77, 54], [63, 60], [67, 51]]));
    put(beak, 1, 3);
    put(shape((x, y) => beak(x, y) + 1, ...beak.box), 0.125, 0);
    stroke([82, 48], [74, 53], [65, 59], W, 2);
    stroke([72, 46], [69, 50], [67, 55], W, 1);
  }

  // flap: 翼の開き
  function wings(flap, a) {
    for (const dir of [-1, 1]) {
      const x = 78 + dir * 30;
      let f = tube([[x, 74, 7], [x + dir * 10, 92, 9], [x + dir * 15, 112, 4]]);
      f = rot(rot(f, -dir * flap, x, 74), a, 78, 138);
      put(f, 1, 3);
      put(shape((X, Y) => f(X, Y) + 1, ...f.box), lit(f, 8, [0, 0, 0.125, 0.25, 0.5]), 1);
    }
  }

  function foot(x, lift) {
    const f = SU(4, E(x, 138 - lift, 13, 6), E(x + (x < 78 ? -6 : 6), 141 - lift, 8, 4.6));
    put(f, lit(f, 6, [0.125, 0.25, 0.375, 0.5, 0.625]));
    for (const d of [-6, 0, 6]) line(x + d, 141 - lift, x + d, 145 - lift, K);
    line(x - 8, 135 - lift, x + 4, 134 - lift, W);
  }

  function scene(t) {
    const sway = Math.round(Math.sin(t / 24 * TAU) * 2);
    const a = sway * 0.038;
    const left = sway > 0 ? sway + 1 : 0, right = sway < 0 ? 1 - sway : 0;
    bake("footL" + left, () => foot(62, left));
    bake("footR" + right, () => foot(94, right));
    bake("figure" + sway, () => figure(a));
    const beat = Math.round(Math.abs(Math.sin(t / 12 * Math.PI)) * 2);
    bake("wings" + sway + "_" + beat, () => wings(beat * 0.22, a));
    for (const x of [67, 89]) {
      const p = turn(x, 39, a, 78, 138);
      if (t === 33 || t === 34) { curve(p[0] - 4, p[1], p[0], p[1] + 3, p[0] + 4, p[1], W, 2); continue; }
      put(E(p[0], p[1], 4.6, 4.8), 1, 1);
      put(E(p[0] - 0.4, p[1] + 0.3, 3, 3.4), 0, 0);
      dot(p[0] - 2, p[1] - 1, W); dot(p[0] - 1, p[1] - 2, W);
    }
    twinkle(t, 4, 122, 34, 6);
    twinkle(t, 22, 28, 48, 5);
    twinkle(t, 38, 130, 62, 4);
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
return ani_emperor_penguin_mono;
},
function(){
const ani_stag_beetle_mini_mono = (() => {
  // コクワガタ　1bit 12fps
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
  const lacquer = [0.125, 0.125, 0.25, 0.375, 0.625];
  const shellTop = P([[55, 82], [66, 79], [90, 79], [101, 82], [104, 104], [99, 123], [89, 137], [79, 141], [77, 141], [67, 137], [57, 123], [52, 104]]);

  // 1本の脚。pts: 付け根・ひざ・足首・爪先
  function leg(pts) {
    const f = tube([[pts[0][0], pts[0][1], 5.5], [pts[1][0], pts[1][1], 4.4], [pts[2][0], pts[2][1], 3.2], [pts[3][0], pts[3][1], 2]]);
    put(f, lit(f, 4, [0, 0.125, 0.25, 0.375, 0.625]));
    const [a, b, c] = pts;
    line(a[0] + (b[0] - a[0]) * 0.4, a[1] + (b[1] - a[1]) * 0.4 - 1, b[0], b[1] - 1, W);
    line(c[0], c[1], c[0] + (c[0] < 78 ? -6 : 6), c[1] + 1, K, 2);
    line(b[0], b[1], b[0] + (b[0] < 78 ? -4 : 4), b[1] - 2, K, 2);
  }

  function legs(k) {
    const s = Math.round(Math.sin(k / 12 * TAU) * 5);
    const set = [
      [[[62, 72], [41, 63], [35, 50], [28, 41]], 1],
      [[[60, 90], [39, 89], [30, 100], [22, 107]], -1],
      [[[64, 108], [46, 118], [40, 129], [33, 137]], 1]
    ];
    for (const [pts, group] of set) {
      for (const dir of [1, -1]) {
        const d = s * group * dir;
        leg(pts.map((p, i) => [dir > 0 ? p[0] : 156 - p[0], p[1] + Math.round(d * i / 3)]));
      }
    }
  }

  // open: アゴの開き
  function jaws(open) {
    for (const dir of [1, -1]) {
      const m = (x, y) => {
        const p = turn(x, y, -open, 66, 46);
        return [dir > 0 ? p[0] : 156 - p[0], p[1]];
      };
      const jaw = U(tube([[66, 46, 7], [56, 36, 6], [56, 25, 5], [62, 18, 3.6], [71, 15, 1.6]].map(p => [...m(p[0], p[1]), p[2]])),
        tube([[57, 27, 4], [68, 27, 1.2]].map(p => [...m(p[0], p[1]), p[2]])));
      put(jaw, lit(jaw, 6, lacquer));
      const a = m(59, 37), b = m(53, 25), c = m(60, 16);
      curve(a[0], a[1], b[0], b[1], c[0], c[1], W, 1);
    }
  }

  function feelers(k) {
    const w = Math.round(Math.sin(k / 12 * TAU) * 3);
    for (const dir of [1, -1]) {
      const x = v => (dir > 0 ? v : 156 - v);
      line(x(62), 50, x(44), 45 + w, K, 3);
      line(x(44), 45 + w, x(36), 30 + w * dir, K, 2);
      for (const [u, v] of [[36, 29], [32, 27], [35, 24]]) put(E(x(u), v + w * dir, 2.4, 2.4), 0.25, 1);
      line(x(59), 48, x(48), 45 + w, W);
    }
  }

  function shell() {
    const head = P([[62, 43], [72, 40], [84, 40], [94, 43], [100, 52], [94, 61], [62, 61], [56, 52]]);
    put(head, lit(head, 10, lacquer));
    curve(65, 47, 70, 43, 78, 44, W, 2);
    curve(71, 55, 78, 58, 85, 55, K, 2);
    for (const x of [57, 99]) {
      put(E(x, 51, 4.6, 5.6), 0);
      dot(x - 2, 49, W); dot(x - 1, 49, W); dot(x - 2, 50, W);
    }
    const chest = P([[62, 60], [94, 60], [103, 66], [101, 77], [92, 81], [64, 81], [55, 77], [53, 66]]);
    put(chest, lit(chest, 12, lacquer));
    curve(60, 68, 63, 63, 74, 63, W, 2);
    line(78, 64, 78, 78, K);
    put(shellTop, lit(shellTop, 22, lacquer));
    line(78, 81, 78, 140, K, 2);
    line(79, 84, 79, 136, W);
    curve(60, 89, 56, 106, 66, 126, W, 3);
    curve(66, 87, 64, 92, 65, 97, W, 2);
    for (const x of [68, 72, 86, 91, 96]) {
      for (let y = 90 + (x % 3); y < 132; y += 4) if (shellTop(x, y) < -5) dot(x, y, x < 78 ? K : W);
    }
    curve(99, 96, 98, 114, 90, 128, W, 1);
    put(P([[73, 81], [83, 81], [78, 90]]), 0, 1);
  }

  function scene(t) {
    const k = t % 12;
    const sway = [0, 1, 1, 0, -1, -1][(t >> 1) % 6];
    bake("legs" + k, () => legs(k));
    bake("feelers" + k, () => feelers(k), sway);
    const snap = t % 24 < 12 ? Math.round(Math.abs(Math.sin(t % 12 / 6 * Math.PI)) * 3) : 0;
    bake("jaws" + snap, () => jaws(0.13 - snap * 0.085), sway);
    bake("shell", shell, sway);
    if (snap === 3) {
      line(78, 17, 78, 12, K, 2);
      line(73, 20, 70, 16, K, 2);
      line(83, 20, 86, 16, K, 2);
    }
    twinkle(t, 6, 66 + sway, 100, 6);
    twinkle(t, 30, 92 + sway, 68, 5);
    twinkle(t, 42, 132, 36, 4);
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
return ani_stag_beetle_mini_mono;
},
function(){
const ani_seven_spot_ladybug_mono = (() => {
  // ナナホシテントウ　1bit 12fps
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
  const dome = E(78, 94, 47, 48);
  const scarlet = [0.25, 0.375, 0.5, 0.625, 0.875];

  function leg(a, b, c) {
    const f = tube([[a[0], a[1], 5.5], [b[0], b[1], 4.2], [c[0], c[1], 2.6]]);
    put(f, 0);
    line(a[0] + (b[0] - a[0]) * 0.5, a[1] + (b[1] - a[1]) * 0.5 - 1, b[0], b[1] - 1, W);
    line(c[0], c[1], c[0] + (c[0] < 78 ? -6 : 6), c[1] + 2, K, 2);
  }

  function legs(k) {
    const s = Math.round(Math.sin(k / 12 * TAU) * 5);
    const set = [
      [[52, 66], [31, 54], [27, 42], 1],
      [[42, 92], [24, 91], [18, 103], -1],
      [[50, 116], [33, 125], [30, 137], 1]
    ];
    for (const [a, b, c, group] of set) {
      for (const dir of [1, -1]) {
        const m = (p, i) => [dir > 0 ? p[0] : 156 - p[0], p[1] + Math.round(s * group * dir * i / 2)];
        leg(m(a, 0), m(b, 1), m(c, 2));
      }
    }
  }

  function under() {
    const belly = E(78, 94, 37, 44);
    put(belly, lit(belly, 18, [0, 0, 0, 0.125, 0.25]));
    for (let y = 104; y < 136; y += 7) curve(58, y - 2, 78, y + 5, 98, y - 2, W, 1, belly);
    for (const dir of [-1, 1]) {
      const wing = E(78 + dir * 7, 114, 7, 27, -dir * 0.14);
      put(wing, (x, y) => ((x + y) % 4 === 0 ? 1 : 0.625), 1);
      line(78 + dir * 4, 96, 78 + dir * 11, 132, K, 1, wing);
    }
  }

  // side: -1=左の上翅 1=右の上翅
  function elytron(side, open) {
    const a = -side * open, T = (x, y) => turn(x, y, a, 78, 52);
    const half = P(side < 0 ? [[20, 40], [78, 40], [78, 150], [20, 150]] : [[78, 40], [136, 40], [136, 150], [78, 150]]);
    const f = rot(AND(dome, half), a, 78, 52), round = rot(dome, a, 78, 52);
    const shade = lit(round, 34, scarlet);
    put(f, shade);
    const clip = shape((x, y) => f(x, y) + 2, ...f.box);
    const spots = [[78, 69, 9.5], [78 + side * 22, 79, 9], [78 + side * 31, 104, 9.5], [78 + side * 15, 122, 8.5]];
    for (const [x, y, r] of spots) {
      const p = T(x, y);
      put(AND(E(p[0], p[1], r, r), clip), 0, 0);
      dot(p[0] - r * 0.45, p[1] - r * 0.45, W); dot(p[0] - r * 0.45 + 1, p[1] - r * 0.45 - 1, W);
    }
    const arc = (x0, y0, cx, cy, x1, y1, w) => {
      const p = T(x0, y0), q = T(cx, cy), r = T(x1, y1);
      curve(p[0], p[1], q[0], q[1], r[0], r[1], W, w, f);
    };
    if (side < 0) {
      arc(40, 92, 42, 68, 62, 58, 4);
      arc(37, 100, 37, 103, 38, 106, 3);
    } else {
      arc(96, 58, 106, 62, 111, 69, 2);
      arc(120, 108, 114, 128, 98, 137, 1);
    }
  }

  function fore(k) {
    const w = Math.round(Math.sin(k / 12 * TAU) * 3);
    for (const dir of [1, -1]) {
      const x = v => (dir > 0 ? v : 156 - v);
      line(x(68), 28, x(56), 18 + w, K, 3);
      line(x(56), 18 + w, x(47), 19 + w * dir, K, 2);
      put(E(x(46), 19 + w * dir, 3.6, 3.2), 0.125, 1);
    }
    const head = E(78, 34, 17, 12);
    put(head, lit(head, 8, [0, 0, 0, 0.125, 0.375]));
    for (const x of [68, 88]) put(E(x, 33, 3.6, 4), 1, 1);
    const collar = SU(6, E(78, 50, 27, 13), E(78, 56, 30, 9));
    put(collar, lit(collar, 12, [0, 0, 0, 0.125, 0.5]));
    for (const dir of [-1, 1]) {
      const mark = E(78 + dir * 20, 50, 6.5, 7, dir * 0.5);
      put(AND(mark, shape((x, y) => collar(x, y) + 2, ...collar.box)), 1, 0);
    }
    curve(64, 44, 72, 40, 84, 41, W, 1);
  }

  function scene(t) {
    const k = t % 12;
    const wob = [0, 1, 1, 0, -1, -1][(t >> 1) % 6];
    const flutter = t >= 24 && t < 44 ? Math.round(Math.abs(Math.sin((t - 24) / 10 * Math.PI)) * 3) : 0;
    const open = 0.02 + flutter * 0.055;
    bake("legs" + k, () => legs(k));
    bake("under", under, wob);
    bake("left" + flutter, () => elytron(-1, open), wob);
    bake("right" + flutter, () => elytron(1, open), wob);
    bake("fore" + k, () => fore(k), wob);
    twinkle(t, 5, 56 + wob, 66, 6);
    twinkle(t, 20, 130, 44, 5);
    twinkle(t, 40, 24, 68, 4);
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
return ani_seven_spot_ladybug_mono;
}
]);
