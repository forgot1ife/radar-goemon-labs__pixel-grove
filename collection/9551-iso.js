window.pixelBatch("9551-iso",[
function(){
const nat_morning_glory_iso = (() => {
  // 青い朝顔　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  function bez(a, b, c, d) {
    return t => {
      const s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      return [0, 1, 2].map(i => a[i] * k0 + b[i] * k1 + c[i] * k2 + d[i] * k3);
    };
  }

  // path(t) に沿った管。radius は数値か t の関数
  function tube(path, radius, mat, o = {}) {
    const n = o.n || 16, m = o.m || 8, frames = [];
    for (let j = 0; j <= n; j++) {
      const t = j / n, p = path(t), a = path(Math.max(0, t - 0.01)), b = path(Math.min(1, t + 0.01));
      const T = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const e1 = unit(cross(Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], T));
      frames.push([p, e1, cross(T, e1), typeof radius === "function" ? radius(t) : radius]);
    }
    surf((u, v) => {
      const [p, e1, e2, r] = frames[Math.round(v * n)], c = Math.cos(u * TAU) * r, s = Math.sin(u * TAU) * r;
      return [p[0] + e1[0] * c + e2[0] * s, p[1] + e1[1] * c + e2[1] * s, p[2] + e1[2] * c + e2[2] * s];
    }, m, n, mat, Object.assign({ wrap: true }, o));
  }

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 法線 n を向いた面の座標系。(a, b, h) → 中心 + 右a + 上b + 法線h
  function basis(c, n, spin = 0) {
    const w = unit(n), r = unit(cross([0, 0, 1], w)), s = cross(w, r);
    const cs = Math.cos(spin), sn = Math.sin(spin);
    const e1 = [0, 1, 2].map(i => r[i] * cs + s[i] * sn), e2 = [0, 1, 2].map(i => s[i] * cs - r[i] * sn);
    return (a, b, h = 0) => [c[0] + e1[0] * a + e2[0] * b + w[0] * h, c[1] + e1[1] * a + e2[1] * b + w[1] * h, c[2] + e1[2] * a + e2[2] * b + w[2] * h];
  }

  // 1px（w=2で2px）の立体線。奥行き判定と輪郭の対象
  function stroke(pts, color, o = {}) {
    const id = curId || ++ids, w = o.w || 1;
    for (let k = 1; k < pts.length; k++) {
      const a = scr(pts[k - 1]), b = scr(pts[k]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * s / n), y = Math.floor(a[1] + (b[1] - a[1]) * s / n);
        const d = a[2] + (b[2] - a[2]) * s / n + (o.lift || 0);
        for (let q = 0; q < w; q++) {
          const xx = x + q, i = y * size + xx;
          if (xx < 1 || y < 1 || xx > size - 2 || y > size - 2 || d <= dep[i]) continue;
          dep[i] = d; col[i] = color; ink[i] = o.ink || color; oid[i] = id; gap[i] = o.line === undefined ? 2.6 : o.line;
          rim[i] = o.rim === undefined ? OUT : o.rim;
        }
      }
    }
  }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function hash(a, b = 0, c = 0) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 40.4; OY = 60.3; Z = 0.93;
  const blue = ramp("#2464ee", 0.48, 0.4), blueD = ramp("#1c48c0", 0.48, 0.4), blueL = ramp("#78b0fc", 0.4, 0.4), pale = ramp("#d0e2ff", 0.3, 0.5), back = ramp("#6492ea", 0.5, 0.4);
  const core = ["#c9c2de", "#eae6f6", "#fffdf2", "#ffffff", "#ffffff"].map(hx), eye = ramp("#fff0a0", 0.3);
  const vine = ramp("#4a9a3c"), leafC = ramp("#3f9c44"), leafL = ramp("#8ed05c", 0.4), bamboo = ramp("#c9a262"), node = ramp("#8a6a3c");
  const soil = ramp("#8a6248"), moss = ramp("#6aa84a"), dew = hx("#8fd8ff");

  // ラッパ形の花。中心が白く、5本の白い筋が伸びる
  function trumpet(C, n, R, spin, t) {
    const F = basis(C, n, spin);
    const rimAt = a => R * (1 + 0.06 * Math.cos(a * 5) + 0.012 * Math.sin(a * 10 + t * 2));
    surf((u, v) => {
      const a = u * TAU, r = 1.4 + (rimAt(a) - 1.4) * Math.pow(v, 1.25);
      const h = R * (0.72 * Math.pow(v, 0.55) - 0.68) + Math.sin(t * 2 + a * 2) * 0.6 * v * v;
      return F(Math.cos(a) * r, Math.sin(a) * r, h);
    }, 60, 16, (u, v, x, y, z, isBack) => {
      const m = (u * 5) % 1, d = Math.min(m, 1 - m) / 5 * TAU * v * R;
      if (v < 0.09) return eye;
      if (v < 0.3) return core;
      if (d < 2.7 * (1 - v) + 0.35) return v < 0.62 ? core : pale;
      if (v < 0.42) return pale;
      if (v < 0.5) return blueL;
      if (v > 0.91) return blueL;
      return isBack ? back : (v > 0.8 ? blueD : blue);
    }, { wrap: true });
  }

  // 3裂の葉
  function leaf(c, n, s, spin) {
    const F = basis(c, n, spin);
    surf((u, v) => {
      const a = u * TAU - Math.PI;
      const lobe = 0.44 + 0.56 * Math.pow(Math.max(0, Math.cos(a)), 3) + 0.42 * Math.exp(-Math.pow((Math.abs(a) - 1.75) / 0.42, 2)) + 0.16 * Math.exp(-Math.pow((Math.abs(a) - 2.75) / 0.3, 2));
      const r = s * lobe * v;
      return F(Math.sin(a) * r, Math.cos(a) * r, Math.pow(Math.abs(Math.sin(a)) * v, 2) * s * 0.18);
    }, 48, 6, (u, v) => {
      const a = u * TAU - Math.PI;
      if (v < 0.78 && [0, 1.75, -1.75].some(k => Math.abs(a - k) * v * s < 0.75)) return leafL;
      return leafC;
    }, { wrap: true });
  }

  function curl(from, dir, turns, r, color) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const s = i / 24, a = s * turns * TAU, k = r * (1 - s * 0.65);
      pts.push([from[0] + dir[0] * s + Math.cos(a) * k - r, from[1] + dir[1] * s - (Math.cos(a) * k - r), from[2] + dir[2] * s + Math.sin(a) * k]);
    }
    stroke(pts, color);
  }

  function build(f, t) {
    const sway = Math.sin(t);
    ball(-4, -4, -1, 11, 11, 3.2, (u, v, x, y) => (hash(Math.floor(x / 2), Math.floor(y / 2)) > 0.62 ? moss : soil));
    // 支柱の竹
    tube(u => [-15, -3, u * 46], 1.5, (u, v) => (Math.abs(((v * 4) % 1) - 0.5) < 0.06 ? node : bamboo), { n: 40 });
    ball(-15, -3, 46, 1.5, 1.5, 1.2, node);
    // 巻き付くつる
    tube(u => {
      const a = u * TAU * 3.2 + 0.6;
      return [-15 + Math.cos(a) * 2.6, -3 + Math.sin(a) * 2.6, 1 + u * 40];
    }, 1, vine, { n: 90, m: 6 });

    move(p => {
      const k = Math.pow(Math.max(0, p[2]) / 36, 2);
      return [p[0] + sway * 1.3 * k, p[1] - sway * 1.3 * k, p[2]];
    }, () => {
      tube(bez([-15, -1, 12], [-8, 2, 12], [0, 1, 15], [0, 0, 20]), 1.1, vine, { n: 16 });
      tube(bez([-15, -2, 33], [-6, -8, 40], [6, -14, 36], [10, -15, 38]), 0.9, vine, { n: 16 });
      leaf([-10, 11, 15], [0.3, 0.5, 0.8], 14, 2.1 + sway * 0.08);
      leaf([10, -11, 15], [0.5, 0.3, 0.8], 12.5, -2.2 - sway * 0.08);
      leaf([-17, 2, 31], [0.4, 0.6, 0.7], 10.5, 1 + sway * 0.1);
      leaf([13, 9, 5], [0.2, 0.2, 0.95], 9, -2.8);

      ball(0, 0, 20, 3.4, 3.4, 4, vine);
      trumpet([3, 3, 27], [0.42, 0.52, 0.74], 16.5, 1.25 + sway * 0.04, t);
      const F = basis([3, 3, 27], [0.42, 0.52, 0.74], 0);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1;
        stroke([F(0, 0, -11), F(Math.cos(a) * 2, Math.sin(a) * 2, -5)], hx("#ffd84a"), { lift: 8, rim: 0, line: 0 });
      }

      // ねじれたつぼみ
      ball(10, -15, 38, 2.2, 2.2, 2.2, vine);
      tube(bez([10, -15, 38], [11, -15.5, 41], [11.5, -16, 45], [12, -16.5, 50]), u => 0.6 + 3 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)),
        (u, v) => (v < 0.16 ? vine : (u * 3 + v * 2.2) % 1 < 0.28 ? pale : blueD), { n: 18, m: 18 });
      curl([-15, -3, 41], [-6, 2, 3], 1.8, 3.4, hx("#5fae46"));
      curl([10, -14, 36], [8, -4, -2], 1.6, 3, hx("#5fae46"));
    });

    twinkle(f, 6, [-6 + sway, 17, 38], dew);
    twinkle(f, 30, [-10 + sway, 9, 17], dew);
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 + k / 3) % 1;
      const x = 10 + p * 16 + k * 14, y = 66 - k * 20 + Math.sin(p * TAU) * 2 - (k === 2 ? -8 : 0);
      if (p > 0.15 && p < 0.85 && k !== 1) for (let j = 0; j < 4; j++) dot(x + j - 2 + (k ? 12 : 4), y - Math.round(j / 2), hx("#9fc4ee"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_morning_glory_iso;
},
function(){
const nat_green_fern_iso = (() => {
  // 緑のシダ葉　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  function bez(a, b, c, d) {
    return t => {
      const s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      return [0, 1, 2].map(i => a[i] * k0 + b[i] * k1 + c[i] * k2 + d[i] * k3);
    };
  }

  // path(t) に沿った管。radius は数値か t の関数
  function tube(path, radius, mat, o = {}) {
    const n = o.n || 16, m = o.m || 8, frames = [];
    for (let j = 0; j <= n; j++) {
      const t = j / n, p = path(t), a = path(Math.max(0, t - 0.01)), b = path(Math.min(1, t + 0.01));
      const T = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const e1 = unit(cross(Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], T));
      frames.push([p, e1, cross(T, e1), typeof radius === "function" ? radius(t) : radius]);
    }
    surf((u, v) => {
      const [p, e1, e2, r] = frames[Math.round(v * n)], c = Math.cos(u * TAU) * r, s = Math.sin(u * TAU) * r;
      return [p[0] + e1[0] * c + e2[0] * s, p[1] + e1[1] * c + e2[1] * s, p[2] + e1[2] * c + e2[2] * s];
    }, m, n, mat, Object.assign({ wrap: true }, o));
  }

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function hash(a, b = 0, c = 0) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 40; OY = 55; Z = 0.87;
  const greens = [ramp("#23834a", 0.55, 0.5), ramp("#35a046", 0.52, 0.6), ramp("#5cbe40", 0.48, 0.7)];
  const veins = [ramp("#5cb466", 0.4, 0.5), ramp("#82cc62", 0.4, 0.5), ramp("#b4e66a", 0.35, 0.5)];
  const soil = ramp("#80583e"), moss = ramp("#63a242"), stone = ramp("#a2a0b4"), curl = ramp("#9ed255", 0.4), gold = hx("#d8f858"), dew = hx("#9fe8ff");

  // 羽根状の葉。中軸の左右に先細りの小葉を並べる
  function frond(az, reach, rise, end, tone, t, phase) {
    const c = Math.cos(az), s = Math.sin(az), wave = Math.sin(t + phase);
    const sx = -s * wave * 2.2, sy = c * wave * 2.2, lift = Math.sin(t + phase + 1.4) * 1.6;
    const path = bez([0, 0, 3], [c * reach * 0.12, s * reach * 0.12, rise * 0.8],
      [c * reach * 0.58 + sx * 0.5, s * reach * 0.58 + sy * 0.5, rise * 1.1 + lift * 0.5],
      [c * reach + sx, s * reach + sy, end + lift]);
    tube(path, u => 0.95 - u * 0.4, veins[tone], { n: 22, m: 6, line: 2 });
    const count = 9;
    for (let i = 0; i < count; i++) {
      const q = 0.2 + i * 0.083, p = path(q), a = path(Math.min(1, q + 0.02)), b = path(q - 0.02);
      const T = unit([a[0] - b[0], a[1] - b[1], a[2] - b[2]]);
      const side = unit(cross(T, [0, 0, 1]));
      const L = 9.6 * (1 - q * 0.68) * (0.6 + Math.min(1, q * 2.2) * 0.4);
      for (const k of [-1, 1]) {
        const dir = unit([side[0] * k + T[0] * 0.62, side[1] * k + T[1] * 0.62, side[2] * k + T[2] * 0.62]);
        surf((u, v) => {
          const wd = 2 * (1 - q * 0.45) * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.1)) * (u * 2 - 1);
          return [p[0] + dir[0] * v * L + T[0] * wd, p[1] + dir[1] * v * L + T[1] * wd,
            p[2] + dir[2] * v * L + T[2] * wd - v * v * L * 0.22 + Math.abs(u * 2 - 1) * 0.5];
        }, 2, 5, (u, v) => (Math.abs(u - 0.5) < 0.12 && v < 0.7 ? veins[tone] : greens[tone]), { line: 2.2 });
      }
    }
    const tip = path(1), near = path(0.93);
    ball(tip[0], tip[1], tip[2], 1.2, 1.2, 1.2, greens[tone]);
    tube(u => [0, 1, 2].map(i => near[i] + (tip[i] - near[i]) * u), 0.8, greens[tone], { n: 3, m: 6 });
  }

  function build(f, t) {
    ball(0, 0, -1, 12, 12, 5, (u, v, x, y, z) => {
      const n = hash(Math.floor(x / 2.2), Math.floor(y / 2.2), 4);
      return z > 1.5 && n > 0.45 ? moss : soil;
    });
    for (const [x, y, r] of [[11, 6, 2.8], [4, 12, 2], [-4, 12.5, 2.4]]) ball(x, y, 0.6, r, r, r * 0.7, stone);

    // 奥の葉から順に配置
    frond(3.93, 17, 37, 30, 0, t, 0);
    frond(3.0, 25, 33, 17, 0, t, 1.2);
    frond(4.9, 25, 33, 17, 0, t, 2.4);
    frond(2.3, 26, 24, 10, 1, t, 3.6);
    frond(-0.72, 26, 24, 10, 1, t, 4.8);
    frond(1.38, 21, 19, 7, 2, t, 2);
    frond(0.2, 21, 19, 7, 2, t, 0.8);

    // 中央の巻いた若芽
    tube(u => {
      const a = u * TAU * 1.35, r = 4.2 * (1 - u * 0.75);
      const h = u < 0.001 ? 0 : 1;
      return [1.5 + (1 - Math.cos(a)) * 1.4 * h + Math.sin(a) * r * 0.3, 1.5 - (1 - Math.cos(a)) * 1.4 * h, 20 + Math.sin(a) * r + (u < 0.3 ? (u - 0.3) * 34 : 0)];
    }, u => 1.25 - u * 0.4, curl, { n: 30, m: 8 });

    twinkle(f, 4, [-14, 8, 30], gold);
    twinkle(f, 20, [10, -16, 28], gold);
    twinkle(f, 34, [14, 10, 13], dew);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_green_fern_iso;
},
function(){
const nat_acorn_leaf_iso = (() => {
  // どんぐりと樫葉　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  function bez(a, b, c, d) {
    return t => {
      const s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      return [0, 1, 2].map(i => a[i] * k0 + b[i] * k1 + c[i] * k2 + d[i] * k3);
    };
  }

  // path(t) に沿った管。radius は数値か t の関数
  function tube(path, radius, mat, o = {}) {
    const n = o.n || 16, m = o.m || 8, frames = [];
    for (let j = 0; j <= n; j++) {
      const t = j / n, p = path(t), a = path(Math.max(0, t - 0.01)), b = path(Math.min(1, t + 0.01));
      const T = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const e1 = unit(cross(Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], T));
      frames.push([p, e1, cross(T, e1), typeof radius === "function" ? radius(t) : radius]);
    }
    surf((u, v) => {
      const [p, e1, e2, r] = frames[Math.round(v * n)], c = Math.cos(u * TAU) * r, s = Math.sin(u * TAU) * r;
      return [p[0] + e1[0] * c + e2[0] * s, p[1] + e1[1] * c + e2[1] * s, p[2] + e1[2] * c + e2[2] * s];
    }, m, n, mat, Object.assign({ wrap: true }, o));
  }

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 1px（w=2で2px）の立体線。奥行き判定と輪郭の対象
  function stroke(pts, color, o = {}) {
    const id = curId || ++ids, w = o.w || 1;
    for (let k = 1; k < pts.length; k++) {
      const a = scr(pts[k - 1]), b = scr(pts[k]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * s / n), y = Math.floor(a[1] + (b[1] - a[1]) * s / n);
        const d = a[2] + (b[2] - a[2]) * s / n + (o.lift || 0);
        for (let q = 0; q < w; q++) {
          const xx = x + q, i = y * size + xx;
          if (xx < 1 || y < 1 || xx > size - 2 || y > size - 2 || d <= dep[i]) continue;
          dep[i] = d; col[i] = color; ink[i] = o.ink || color; oid[i] = id; gap[i] = o.line === undefined ? 2.6 : o.line;
          rim[i] = o.rim === undefined ? OUT : o.rim;
        }
      }
    }
  }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function hash(a, b = 0, c = 0) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 41.7; OY = 54; Z = 0.89;
  const nut = ramp("#b06a26", 0.56), nutD = ramp("#7c4218", 0.55), nutL = ramp("#e09a44", 0.4);
  const cap = ramp("#a88254", 0.5), capD = ramp("#6e4e30", 0.5), capL = ramp("#cfaa74", 0.4), stemC = ramp("#7a5232");
  const leafC = ramp("#6fae2e", 0.5, 0.6), leafE = ramp("#4a8a24", 0.5, 0.5), vein = ramp("#c4dc62", 0.35, 0.5), autumn = ramp("#d89a2a", 0.45, 0.6), shade = hx("#3f7a26");

  function rotate(p, c, axis, a) {
    const k = unit(axis), v = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    const x = cross(k, v), d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2], cs = Math.cos(a), sn = Math.sin(a);
    return [0, 1, 2].map(i => c[i] + v[i] * cs + x[i] * sn + k[i] * d * (1 - cs));
  }

  // 樫の葉。波打つ切れ込みと網目の葉脈
  function oakLeaf(t) {
    const d = unit([0.8, -0.6, 0]), e = [0.6, 0.8, 0], L = 47, start = [-10, 22, 1];
    const width = v => 16 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.02)), 0.75) * (0.66 + 0.34 * Math.pow(Math.abs(Math.sin(v * Math.PI * 4 + 0.35)), 0.55)) * (0.72 + 0.35 * v) + 0.5;
    surf((u, v) => {
      const s = u * 2 - 1, w = s * width(v);
      return [start[0] + d[0] * v * L + e[0] * w - 3 * Math.sin(v * Math.PI), start[1] + d[1] * v * L + e[1] * w - 3 * Math.sin(v * Math.PI),
        start[2] + s * s * 3.2 + Math.sin(v * Math.PI) * 1.6 + Math.pow(v, 6) * (3 + Math.sin(t) * 1.2)];
    }, 12, 40, (u, v) => {
      const s = u * 2 - 1, q = Math.abs(s);
      if (q * width(v) < 0.95 && v < 0.93) return vein;
      const lobe = (v * 4 - q * 0.9 + 10.1) % 1;
      if (lobe < 0.11 && q < 0.82 && v > 0.08) return vein;
      if (hash(Math.floor(u * 10), Math.floor(v * 24), 2) > 0.9) return autumn;
      if (v > 0.84 || (q > 0.86 && v > 0.55)) return autumn;
      return q > 0.8 || s > 0.45 ? leafE : leafC;
    });
    stroke([[start[0], start[1], 1.5], [start[0] - 2.5, start[1] + 1.5, 2], [start[0] - 3.5, start[1] + 4, 3.5]], hx("#8a6a30"), { w: 2 });
  }

  // どんぐり。原点が実の先端、軸は +z
  function acorn(size) {
    const S = size;
    const R = s => 8.4 * S * Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.6 + 0.012)), 0.62);
    surf((u, v) => {
      const a = u * TAU;
      return [Math.cos(a) * R(v), Math.sin(a) * R(v), 1.5 * S + v * 21 * S];
    }, 28, 14, (u, v, x, y, z) => {
      if ((u * 16) % 1 < 0.18 && v > 0.2) return nutD;
      const gl = Math.abs(((u - 0.28 + 1) % 1) - 0);
      if (gl < 0.045 && v > 0.3 && v < 0.82) return nutL;
      return nut;
    }, { wrap: true, solid: true });
    ball(0, 0, 1.4 * S, 1.3 * S, 1.3 * S, 2 * S, nutD);
    // うろこ状の帽子
    surf((u, v) => {
      const a = u * TAU, r = 9.2 * S * Math.pow(Math.max(0, Math.cos(v * Math.PI / 2)), 0.62) + 0.15;
      const bump = 1 + 0.04 * Math.abs(Math.sin((u * 13 + v * 3.5) * Math.PI)) * Math.abs(Math.sin((u * 13 - v * 3.5) * Math.PI));
      return [Math.cos(a) * r * bump, Math.sin(a) * r * bump, (19 + 8 * Math.pow(Math.sin(v * Math.PI / 2), 0.9)) * S];
    }, 40, 11, (u, v) => {
      const a = (u * 13 + v * 3.5) % 1, b = (u * 13 - v * 3.5 + 20) % 1;
      if (v < 0.07) return capL;
      if (a < 0.2 || b < 0.2) return capD;
      return a > 0.55 && b > 0.55 ? capL : cap;
    }, { wrap: true, solid: true });
    surf((u, v) => {
      const a = u * TAU, r = 9.2 * S * (1 - v * 0.15);
      return [Math.cos(a) * r, Math.sin(a) * r, 19 * S - v * 0.8];
    }, 28, 1, capD, { wrap: true });
    tube(bez([0, 0, 26.5 * S], [0, 0, 30 * S], [1, -0.5, 31 * S], [2.8 * S, -1.5 * S, 32 * S]), 1.25 * S, stemC, { n: 8, m: 8 });
  }

  function build(f, t) {
    oakLeaf(t);
    const rock = Math.sin(t) * 0.17, rock2 = Math.sin(t * 2 + 1.3) * 0.1;
    for (const [x, y, rx] of [[-6, 3, 9], [8, -12, 8]]) {
      surf((u, v) => [x + Math.cos(u * TAU) * rx * v, y + Math.sin(u * TAU) * rx * v * 0.8, 4.4], 24, 1, shade, { wrap: true, rim: 0 });
    }
    // 横に寝たどんぐり（右奥）
    move(p => {
      const lying = rotate(p, [0, 0, 12], [1, 1, 0.1], -1.5 + rock2);
      return [lying[0] + 5, lying[1] - 13, lying[2] - 1];
    }, () => acorn(0.82));
    // 立ったどんぐり（左）
    move(p => {
      const q = rotate(rotate(p, [0, 0, 8], [1, -1, 0], 0.55), [0, 0, 8], [1, 1, 0], rock - 0.3);
      return [q[0] - 7, q[1] + 3, q[2] + 3];
    }, () => acorn(0.96));

    twinkle(f, 6, [18, -9, 6], hx("#f4ff8a"));
    twinkle(f, 22, [-9, 9, 24], hx("#ffd23c"));
    twinkle(f, 36, [-6, 20, 6], hx("#f4ff8a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_acorn_leaf_iso;
},
function(){
const nat_pine_cone_brown_iso = (() => {
  // 茶色の松ぼっくり　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  function bez(a, b, c, d) {
    return t => {
      const s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      return [0, 1, 2].map(i => a[i] * k0 + b[i] * k1 + c[i] * k2 + d[i] * k3);
    };
  }

  // path(t) に沿った管。radius は数値か t の関数
  function tube(path, radius, mat, o = {}) {
    const n = o.n || 16, m = o.m || 8, frames = [];
    for (let j = 0; j <= n; j++) {
      const t = j / n, p = path(t), a = path(Math.max(0, t - 0.01)), b = path(Math.min(1, t + 0.01));
      const T = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const e1 = unit(cross(Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], T));
      frames.push([p, e1, cross(T, e1), typeof radius === "function" ? radius(t) : radius]);
    }
    surf((u, v) => {
      const [p, e1, e2, r] = frames[Math.round(v * n)], c = Math.cos(u * TAU) * r, s = Math.sin(u * TAU) * r;
      return [p[0] + e1[0] * c + e2[0] * s, p[1] + e1[1] * c + e2[1] * s, p[2] + e1[2] * c + e2[2] * s];
    }, m, n, mat, Object.assign({ wrap: true }, o));
  }

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 1px（w=2で2px）の立体線。奥行き判定と輪郭の対象
  function stroke(pts, color, o = {}) {
    const id = curId || ++ids, w = o.w || 1;
    for (let k = 1; k < pts.length; k++) {
      const a = scr(pts[k - 1]), b = scr(pts[k]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * s / n), y = Math.floor(a[1] + (b[1] - a[1]) * s / n);
        const d = a[2] + (b[2] - a[2]) * s / n + (o.lift || 0);
        for (let q = 0; q < w; q++) {
          const xx = x + q, i = y * size + xx;
          if (xx < 1 || y < 1 || xx > size - 2 || y > size - 2 || d <= dep[i]) continue;
          dep[i] = d; col[i] = color; ink[i] = o.ink || color; oid[i] = id; gap[i] = o.line === undefined ? 2.6 : o.line;
          rim[i] = o.rim === undefined ? OUT : o.rim;
        }
      }
    }
  }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 41.7; OY = 56; Z = 0.94;
  const base = ramp("#9c5c2e", 0.55, 0.7), baseD = ramp("#6c3a1e", 0.55, 0.6), boss = ramp("#d99a54", 0.48, 0.7), ridge = ramp("#f0bc74", 0.4, 0.7);
  const core = ramp("#4a2818", 0.55), twig = ramp("#80502e"), warm = ramp("#ffc668", 0.35), gold = hx("#ffc62c");
  const needleA = hx("#2f8a4a"), needleB = hx("#62b848"), needleC = hx("#1d6540");

  function needles(o, az, spread, len, t, phase) {
    const sway = Math.sin(t + phase) * 0.09;
    for (let k = 0; k < 11; k++) {
      const q = k / 10 - 0.5, a = az + q * spread + sway;
      const l = len * (1 - Math.abs(q) * 0.35 - (k % 3) * 0.06);
      const mid = [o[0] + Math.cos(a) * l * 0.55, o[1] + Math.sin(a) * l * 0.55, o[2] + 2.6 - (k % 2)];
      const tip = [o[0] + Math.cos(a) * l, o[1] + Math.sin(a) * l, o[2] + 0.6 - (k % 3) * 0.8];
      stroke([o, mid, tip], [needleA, needleB, needleC][k % 3], { w: 2, ink: needleC, line: 2 });
    }
  }

  function build(f, t) {
    // 小枝と松葉
    tube(bez([0, 0, 6], [5, 2, 2], [10, 3, 3], [15, 2, 4]), 1.6, twig, { n: 10, m: 8 });
    needles([9, 3, 3], 0.05, 1.5, 22, t, 0);
    needles([2, 9, 2], 1.95, 1.6, 22, t, 2);
    needles([-6, 2, 3], 2.9, 1.3, 19, t, 4);

    const lean = 0.09;
    move(p => [p[0] + (p[2] - 6) * lean * 0.7, p[1] - (p[2] - 6) * lean * 0.7, p[2]], () => {
      ball(0, 0, 22, 9.5, 9.5, 17, core);
      const n = 56;
      for (let i = 0; i < n; i++) {
        const q = i / (n - 1), a = i * 2.39996 + 0.4;
        const R = 16 * Math.pow(Math.sin(Math.PI * (0.16 + 0.78 * q)), 0.8);
        const z = 6 + 33 * q, c = Math.cos(a), s = Math.sin(a);
        const wide = Math.max(2.3, R * 0.34);
        const glow = (i * 7 + 3) % n === Math.floor(f / 48 * n);
        surf((u, v) => {
          const side = u * 2 - 1;
          const r = R * (0.42 + 0.62 * v) - side * side * v * v * R * 0.14;
          const w = side * wide * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, v * 0.82))) ;
          return [c * r - s * w, s * r + c * w, z - 2.4 * (1 - v) + 4.4 * v * v - side * side * 1.6];
        }, 6, 5, (u, v) => {
          const side = Math.abs(u * 2 - 1);
          if (v > 0.74 && side < 0.62) return glow ? warm : (side < 0.22 && v > 0.82 ? ridge : boss);
          if (v > 0.8) return glow ? warm : base;
          if (v < 0.4 || side > 0.74) return baseD;
          return base;
        }, { line: 1.7 });
      }
      ball(0, 0, 39.5, 3, 3, 3.4, base);
      ball(0.4, -0.4, 42.4, 1.4, 1.4, 2, boss);
    });

    twinkle(f, 3, [11, 8, 22], gold);
    twinkle(f, 18, [-2, -1, 45], gold);
    twinkle(f, 33, [2, 14, 16], gold);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_pine_cone_brown_iso;
},
function(){
const nat_seashell_pink_iso = (() => {
  // 桃色のホタテ貝　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function hash(a, b = 0, c = 0) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 40.4; OY = 55.3; Z = 0.885;
  const pink = ramp("#ff9cae", 0.45, 0.8), pinkL = ramp("#ffc4c8", 0.4, 0.8), pinkD = ramp("#ee7292", 0.48, 0.7), rose = ramp("#d85880", 0.48, 0.6);
  const lip = ramp("#ffe6dc", 0.4), sand = ramp("#efd39a", 0.42), grain = ramp("#d4ae72", 0.42), pearl = ramp("#e8e4f8", 0.42);
  const stone = ramp("#b8aec4"), foam = hx("#e8fbff"), aqua = hx("#5fd0ee"), gold = hx("#ffb81c");

  function build(f, t) {
    // 濡れた砂
    group(() => {
      surf((u, v) => {
        const a = u * TAU, k = v * (1 + 0.07 * Math.sin(a * 5));
        return [3 + Math.cos(a) * 17 * k, 3 + Math.sin(a) * 17 * k, -1 + 4 * (1 - v * v)];
      }, 48, 8, (u, v, x, y) => (hash(Math.floor(x / 1.6), Math.floor(y / 1.6)) > 0.8 ? grain : sand), { wrap: true });
    });

    const H = [-3, -3, 4];
    const e1 = [0.7071, -0.7071, 0], up = unit([-0.42, -0.42, 0.8]), nm = unit([0.57, 0.57, 0.59]);
    const rock = Math.sin(t) * 0.045;
    const at = (x, y, z) => [0, 1, 2].map(i => H[i] + e1[i] * x + up[i] * y + nm[i] * z);
    const SPAN = 1.22, RIBS = 9;
    const sweep = -1.4 + (f % 48) / 48 * 4.2;

    surf((u, v) => {
      const th = (u * 2 - 1) * SPAN + rock, ph = u * RIBS, k = Math.pow((u * 2 - 1), 2);
      const R = 31 * (1 - 0.17 * k) * (1 + 0.052 * Math.pow(Math.sin((ph % 1) * Math.PI), 0.7));
      const r = 1.5 + v * R;
      const dome = 7.5 * Math.sin(Math.PI * Math.min(1, v * 0.86)) * (1 - 0.5 * k);
      const rib = 2 * Math.pow(Math.sin((ph % 1) * Math.PI), 0.8) * Math.min(1, v * 1.6);
      return at(r * Math.sin(th), r * Math.cos(th), dome + rib - 2);
    }, RIBS * 8, 20, (u, v) => {
      const ph = (u * RIBS) % 1, th = (u * 2 - 1) * SPAN;
      const band = v * Math.sin(th) + v * Math.cos(th) * 0.7 - sweep;
      if (band >= 0 && band < 0.13) return lip;
      if (v > 0.93) return lip;
      if (ph < 0.14 || ph > 0.9) return v < 0.3 ? rose : pinkD;
      if (Math.abs(v - 0.52) < 0.022 || Math.abs(v - 0.76) < 0.022) return pinkD;
      if (v < 0.2) return pinkD;
      return ph > 0.32 && ph < 0.62 ? pinkL : pink;
    });
    // ちょうつがいの耳
    for (const s of [-1, 1]) {
      surf((u, v) => at(s * v * (9.5 - u * 5), -1 + u * (8 - v * 2) + v * v * 2.4, 1.8 - v), 6, 8,
        (u, v) => ((u * 3) % 1 < 0.28 ? pinkD : v > 0.82 ? lip : pink));
    }
    ball(at(0, 0.6, 2)[0], at(0, 0.6, 2)[1], at(0, 0.6, 2)[2], 2.6, 2.6, 2.4, pinkD);

    // 真珠と小石
    ball(14, 7, 5.4, 4.6, 4.6, 4.6, pearl, { nu: 20, nv: 14 });
    const ps = scr([12.6, 8.4, 8.2]);
    dot(ps[0], ps[1], WHITE); dot(ps[0] + 1, ps[1], WHITE); dot(ps[0], ps[1] + 1, WHITE);
    ball(1, 17, 2.4, 2.8, 2.4, 1.6, stone);
    ball(-6, 14, 2.2, 1.8, 1.8, 1.2, pinkL);

    // 潮のきらめき
    twinkle(f, 2, at(-22, 20, 5), aqua);
    twinkle(f, 14, at(4, 33, 4), gold);
    twinkle(f, 28, at(23, 17, 5), aqua);
    twinkle(f, 40, [14, 7, 10], gold);
    for (let k = 0; k < 4; k++) {
      const p = (f / 48 + k / 4) % 1;
      if (p > 0.8) continue;
      const x = [9, 70, 16, 66][k], y = 52 - k * 4 - p * 16;
      dot(x, y, aqua); dot(x + 1, y, aqua); dot(x, y - 1, aqua); dot(x + 1, y - 1, foam);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_seashell_pink_iso;
},
function(){
const nat_snow_crystal_blue_iso = (() => {
  // 青い雪の結晶　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 法線 n を向いた面の座標系。(a, b, h) → 中心 + 右a + 上b + 法線h
  function basis(c, n, spin = 0) {
    const w = unit(n), r = unit(cross([0, 0, 1], w)), s = cross(w, r);
    const cs = Math.cos(spin), sn = Math.sin(spin);
    const e1 = [0, 1, 2].map(i => r[i] * cs + s[i] * sn), e2 = [0, 1, 2].map(i => s[i] * cs - r[i] * sn);
    return (a, b, h = 0) => [c[0] + e1[0] * a + e2[0] * b + w[0] * h, c[1] + e1[1] * a + e2[1] * b + w[1] * h, c[2] + e1[2] * a + e2[2] * b + w[2] * h];
  }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 40; OY = 40; Z = 0.9;
  const snow = hx("#ffffff"), ice = hx("#d4f4ff"), sky = hx("#96dcff"), blue = hx("#5cb8f4"), side = ramp("#4a9ae8", 0.55, 0.6), navy = hx("#1e2c66");
  const tipC = hx("#38c8ff"), fleck = hx("#7ac8f8");
  const HEX_A = TAU / 6;

  function build(f, t) {
    const spin = (f / 48) * HEX_A;
    const F = basis([0, 0, Math.sin(t) * 1.2], [0.5, 0.56, 0.66], 0);
    // 多角形を厚みのある氷の板にする
    const slab = (pts, z0, z1, top) => {
      const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
      const at = u => pts[Math.round(u * n) % n];
      surf((u, v) => { const p = at(u); return F(p[0] + (cx - p[0]) * v, p[1] + (cy - p[1]) * v, z1); }, n, 1, top, { flat: true, rim: navy, line: 1.4 });
      surf((u, v) => { const p = at(u); return F(p[0], p[1], z0 + (z1 - z0) * v); }, n, 1, side, { flat: true, rim: navy, line: 1.4 });
    };

    group(() => {
      for (let k = 0; k < 6; k++) {
        const a = k * HEX_A + spin + 0.12, c = Math.cos(a), s = Math.sin(a);
        const P = (r, w) => [c * r - s * w, s * r + c * w];
        // 主軸
        slab([P(4, -2.1), P(20, -1.8), P(24.5, 0), P(20, 1.8), P(4, 2.1)], -2.2, 1.6,
          (u, v, x, y, z) => (v > 0.45 ? snow : ice));
        // 枝
        for (const [r0, len, w] of [[10, 9, 1.7], [16.5, 6, 1.5]]) {
          for (const q of [-1, 1]) {
            const dx = Math.cos(1.02), dy = Math.sin(1.02) * q;
            const B = (d, o) => P(r0 + dx * d - dy * o, dy * d + dx * o);
            slab([B(0, -w), B(len - 1.6, -w * 0.85), B(len, 0), B(len - 1.6, w * 0.85), B(0, w)], -2, 1.2,
              (u, v) => (v > 0.45 ? ice : sky));
          }
        }
        // 先端の菱形
        slab([P(21, 0), P(23.6, -2.6), P(26, 0), P(23.6, 2.6)], -2.2, 2, (u, v) => (v > 0.5 ? snow : sky));
      }
    });
    const hexagon = (r, off) => [0, 1, 2, 3, 4, 5].map(k => [Math.cos(k * HEX_A + spin + off) * r, Math.sin(k * HEX_A + spin + off) * r]);
    slab(hexagon(9, 0.12 + HEX_A / 2), -2.2, 2.6, (u, v) => {
      if (v < 0.16) return blue;
      if ((u * 6 + 0.5) % 1 < 0.14) return sky;
      return ice;
    });
    slab(hexagon(4.4, 0.12), 2.6, 4.2, (u, v) => (v > 0.5 ? snow : v < 0.2 ? blue : ice));

    // 先端の瞬き（順に巡る）
    for (let k = 0; k < 6; k++) {
      const a = k * HEX_A + spin + 0.12;
      twinkle(f, k * 8, F(Math.cos(a) * 25.5, Math.sin(a) * 25.5, 2), tipC);
    }
    // 漂う氷の粒
    const bits = [[13, 16, 0], [66, 14, 14], [69, 59, 27], [14, 63, 38], [40, 9, 20], [10, 40, 8], [71, 36, 32], [44, 70, 44]];
    for (const [x, y, at] of bits) {
      const p = (f - at + 48) % 48, yy = y + Math.round(Math.sin(t + at) * 1.5);
      if (p < 12) spark(x, yy, p > 3 && p < 8 ? 2 : 1, tipC);
      else if (p < 32) dot(x, yy, fleck);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_snow_crystal_blue_iso;
},
function(){
const terr_green_hill_path_iso = (() => {
  // 緑の丘の小道　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function box(x0, x1, y0, y1, z0, z1, mat, o = {}) {
    const f = Object.assign({ flat: true }, o), dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    group(() => {
      surf((u, v) => [x0 + u * dx, y0 + v * dy, z1], 1, 1, o.top || mat, f);
      surf((u, v) => [x1 - u * dx, y1, z0 + v * dz], 1, 1, o.left || mat, f);
      surf((u, v) => [x1, y0 + u * dy, z0 + v * dz], 1, 1, o.right || mat, f);
      surf((u, v) => [x0, y1 - u * dy, z0 + v * dz], 1, 1, mat, f);
      surf((u, v) => [x0 + u * dx, y0, z0 + v * dz], 1, 1, mat, f);
      surf((u, v) => [x0 + u * dx, y1 - v * dy, z0], 1, 1, mat, f);
    });
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  function cyl(cx, cy, z0, z1, r0, r1, mat, o = {}) {
    const n = o.nu || Math.max(10, Math.ceil(Math.max(r0, r1) * 2.2));
    group(() => {
      surf((u, v) => {
        const a = u * TAU, r = r0 + (r1 - r0) * v;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z0 + (z1 - z0) * v];
      }, n, 1, mat, Object.assign({ wrap: true }, o));
      surf((u, v) => {
        const a = u * TAU, r = r1 * (1 - v);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z1];
      }, n, 1, o.cap || mat, Object.assign({}, o, { flat: true }));
    });
  }

  // 1px（w=2で2px）の立体線。奥行き判定と輪郭の対象
  function stroke(pts, color, o = {}) {
    const id = curId || ++ids, w = o.w || 1;
    for (let k = 1; k < pts.length; k++) {
      const a = scr(pts[k - 1]), b = scr(pts[k]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * s / n), y = Math.floor(a[1] + (b[1] - a[1]) * s / n);
        const d = a[2] + (b[2] - a[2]) * s / n + (o.lift || 0);
        for (let q = 0; q < w; q++) {
          const xx = x + q, i = y * size + xx;
          if (xx < 1 || y < 1 || xx > size - 2 || y > size - 2 || d <= dep[i]) continue;
          dep[i] = d; col[i] = color; ink[i] = o.ink || color; oid[i] = id; gap[i] = o.line === undefined ? 2.6 : o.line;
          rim[i] = o.rim === undefined ? OUT : o.rim;
        }
      }
    }
  }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function hash(a, b = 0, c = 0) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 40; OY = 42.5;
  const S = 16.6, DEPTH = 9;
  const grass = ramp("#7cc83a", 0.45, 0.6), grassL = ramp("#a4de4a", 0.42, 0.6), grassD = ramp("#56a834", 0.48, 0.5), lip = ramp("#479430", 0.5, 0.5);
  const path = ramp("#e2b46c", 0.42, 0.6), pathD = ramp("#b8854a", 0.45, 0.5), soil = ramp("#9c6440", 0.5, 0.6), soilD = ramp("#724330", 0.5, 0.5), rock = ramp("#aaa2ae");
  const leafA = ramp("#3c9a48", 0.55, 0.6), leafB = ramp("#62ba48", 0.5, 0.6), trunk = ramp("#8a5a36"), board = ramp("#f2d29a", 0.45, 0.6), ink2 = ramp("#6a4428"), white = hx("#ffffff"), petal = hx("#f2f0ff"), yolk = hx("#ffcc22");

  const gauss = (x, y, cx, cy, r) => Math.exp(-((x - cx) * (x - cx) + (y - cy) * (y - cy)) / (r * r));
  const hill = (x, y) => 1 + 12 * gauss(x, y, -9, 9, 8.5) + 15 * gauss(x, y, 8, -10, 8.5);
  // 手前の角から奥の角へくねる土の道
  const road = (x, y) => ({ d: Math.abs(y - x - 7.5 * Math.sin((x + y) * 0.17)) / 1.414, w: 3.3 + (x + y) / 24 });

  function build(f, t) {
    const glow = -44 + (f % 48) * 2;
    group(() => {
      surf((u, v) => {
        const x = -S + u * 2 * S, y = -S + v * 2 * S;
        return [x, y, hill(x, y)];
      }, 34, 34, (u, v, x, y, z) => {
        const r = road(x, y);
        if (r.d < r.w) {
          if (r.d > r.w - 0.9) return pathD;
          return hash(Math.floor(x), Math.floor(y), 3) > 0.9 ? pathD : path;
        }
        const band = x - y * 0.35 - glow;
        const lit = band >= 0 && band < 6;
        const n = hash(Math.floor(x / 1.7), Math.floor(y / 1.7), 1);
        if (r.d < r.w + 0.9) return grassD;
        if (lit) return n > 0.5 ? grassL : grass[4];
        if (n > 0.92) return grassL;
        if (n < 0.07) return grassD;
        return z > 8.5 ? grassL : grass;
      });
      // 土の断面
      const wall = (u, v, x, y, z) => {
        const top = hill(x, y), depth = top - z;
        if (depth < 1.5 + 1.6 * hash(Math.floor((x + y) / 1.6), 0, 7)) return lip;
        const r = road(x, y);
        if (r.d < r.w && depth < 3) return pathD;
        if (hash(Math.floor((x - y) / 2), Math.floor(z / 2), 5) > 0.9) return rock;
        return z < -DEPTH + 3.6 + Math.sin((x - y) * 0.6) ? soilD : soil;
      };
      surf((u, v) => { const x = -S + u * 2 * S; return [x, S, -DEPTH + v * (hill(x, S) + DEPTH)]; }, 34, 6, wall, { flat: true });
      surf((u, v) => { const y = -S + u * 2 * S; return [S, y, -DEPTH + v * (hill(S, y) + DEPTH)]; }, 34, 6, wall, { flat: true });
    });

    // 丸い木
    const sway = Math.sin(t) * 0.7;
    const tree = (x, y, size) => {
      const z = hill(x, y);
      cyl(x, y, z - 1, z + 6 * size, 1.5 * size, 1.1 * size, trunk);
      group(() => {
        [[0, 0, 10, 5.2], [-3, 1, 8, 3.6], [3, -1, 8, 3.6], [1, 2, 7.5, 3.4], [0, 0, 13.5, 3.4]].forEach(([dx, dy, dz, r]) => {
          ball(x + dx * size + sway * dz / 13, y + dy * size - sway * dz / 13, z + dz * size, r * size, r * size, r * size * 0.92,
            (u, v, a, b, c) => (hash(Math.floor(a / 1.5), Math.floor(b / 1.5), Math.floor(c / 1.5)) > 0.66 ? leafB : leafA));
        });
      });
    };
    tree(-11, -9, 1);

    // 道しるべ
    const pz = hill(11, 3);
    cyl(11, 3, pz - 1, pz + 6.5, 0.9, 0.9, trunk);
    box(7.5, 14.5, 3.6, 4.8, pz + 4.5, pz + 9.5, (u, v, x, y, z) => {
      const zr = z - pz - 4.5;
      return y > 4.6 && x > 8.6 && x < 13.4 && (Math.abs(zr - 1.6) < 0.5 || Math.abs(zr - 3.4) < 0.5) ? ink2 : board;
    });

    for (const [x, y, r] of [[-13, 4, 1.9], [13, -3, 1.5], [3, 13, 1.7]]) ball(x, y, hill(x, y), r, r, r * 0.75, rock, { nu: 10, nv: 6 });

    // そよぐ白い花
    const flowers = [[-12, 11], [-6, 13], [-10, 3], [-3, 8], [-13, -1], [12, -12], [6, -12], [13, -7], [2, -10], [12, 7], [8, 13], [-6, -13], [14, 2], [-2, 14]];
    flowers.forEach(([x, y], i) => {
      const z = hill(x, y), s = Math.round(Math.sin(t * 2 + i * 1.7) * 0.8);
      stroke([[x, y, z], [x, y, z + 1.6]], lip[2], { rim: 0, line: 0, lift: 1 });
      const p = scr([x, y, z + 2.6]), px = Math.floor(p[0]) + s, py = Math.floor(p[1]);
      for (const [dx, dy, c] of [[0, -1, white], [-1, 0, white], [1, 0, petal], [0, 1, petal], [0, 0, yolk]]) dot(px + dx, py + dy, c);
    });
    // 草の束
    for (const [x, y] of [[-14, 14], [-1, 4], [10, -6], [15, 11], [-8, -6]]) {
      const z = hill(x, y), s = Math.sin(t * 2 + x) * 0.8;
      for (const d of [-1.6, 0, 1.6]) stroke([[x, y, z], [x + d * 0.5 + s * 0.4, y - d * 0.5, z + 3 - Math.abs(d) * 0.4]], lip[1], { lift: 1, rim: 0, line: 0 });
    }
    twinkle(f, 10, [-7, 10, 16], hx("#fff06a"));
    twinkle(f, 32, [10, -10, 17], hx("#fff06a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_green_hill_path_iso;
},
function(){
const terr_river_bend_iso = (() => {
  // 曲がりくねる小川　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  function cyl(cx, cy, z0, z1, r0, r1, mat, o = {}) {
    const n = o.nu || Math.max(10, Math.ceil(Math.max(r0, r1) * 2.2));
    group(() => {
      surf((u, v) => {
        const a = u * TAU, r = r0 + (r1 - r0) * v;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z0 + (z1 - z0) * v];
      }, n, 1, mat, Object.assign({ wrap: true }, o));
      surf((u, v) => {
        const a = u * TAU, r = r1 * (1 - v);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z1];
      }, n, 1, o.cap || mat, Object.assign({}, o, { flat: true }));
    });
  }

  // 1px（w=2で2px）の立体線。奥行き判定と輪郭の対象
  function stroke(pts, color, o = {}) {
    const id = curId || ++ids, w = o.w || 1;
    for (let k = 1; k < pts.length; k++) {
      const a = scr(pts[k - 1]), b = scr(pts[k]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * s / n), y = Math.floor(a[1] + (b[1] - a[1]) * s / n);
        const d = a[2] + (b[2] - a[2]) * s / n + (o.lift || 0);
        for (let q = 0; q < w; q++) {
          const xx = x + q, i = y * size + xx;
          if (xx < 1 || y < 1 || xx > size - 2 || y > size - 2 || d <= dep[i]) continue;
          dep[i] = d; col[i] = color; ink[i] = o.ink || color; oid[i] = id; gap[i] = o.line === undefined ? 2.6 : o.line;
          rim[i] = o.rim === undefined ? OUT : o.rim;
        }
      }
    }
  }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function hash(a, b = 0, c = 0) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 40; OY = 39;
  const S = 16.6, DEPTH = 10, WL = -1.4;
  const grass = ramp("#74c23c", 0.45, 0.6), grassL = ramp("#9cda4c", 0.42, 0.6), grassD = ramp("#509e34", 0.48, 0.5), lip = ramp("#428c30", 0.5, 0.5);
  const sand = ramp("#dcc184", 0.42, 0.5), bed = ramp("#8a7a58"), soil = ramp("#9c6440", 0.5, 0.6), soilD = ramp("#724330", 0.5, 0.5);
  const pebbles = [ramp("#c2bcca", 0.45, 0.6), ramp("#9c96aa", 0.45, 0.6), ramp("#d8bfa0", 0.45, 0.6)];
  const water = hx("#48b4ee"), waterD = hx("#2a86d0"), waterL = hx("#8adcfa"), foam = hx("#f4fcff"), deep = hx("#1c5c9c"), deepD = hx("#17477e");
  const leafA = ramp("#3c9a48", 0.55, 0.6), leafB = ramp("#62ba48", 0.5, 0.6), trunk = ramp("#8a5a36"), pad = ramp("#4aa850", 0.45, 0.6), head = ramp("#94562e");

  // 奥の角から手前へS字に蛇行する川。s は流れの向き、p は横方向
  const R2 = Math.SQRT1_2;
  const course = s => 6.4 * Math.sin(s * 0.19 + 0.25);
  const dist = (x, y) => {
    const s = (x + y) * R2, p = (x - y) * R2;
    return Math.abs(p - course(s)) / Math.hypot(1, 6.4 * 0.19 * Math.cos(s * 0.19 + 0.25));
  };
  const ground = (x, y) => {
    const d = dist(x, y);
    if (d < 3.1) return -3.4;
    if (d < 4.8) return -3.4 + (d - 3.1) / 1.7 * 4;
    return 0.6 + Math.sin(x * 0.33 + 1) * Math.sin(y * 0.29) * 0.9 + Math.min(1, (d - 4.8) / 5) * 1.2;
  };
  // 流れの座標から地面の座標へ
  const point = (s, p) => [(s + p) * R2, (s - p) * R2];

  function build(f, t) {
    group(() => {
      surf((u, v) => {
        const x = -S + u * 2 * S, y = -S + v * 2 * S;
        return [x, y, ground(x, y)];
      }, 40, 40, (u, v, x, y) => {
        const d = dist(x, y), n = hash(Math.floor(x / 1.7), Math.floor(y / 1.7), 8);
        if (d < 3.7) return bed;
        if (d < 5.1) return sand;
        if (d < 5.9) return grassD;
        if (n > 0.83) return grassL;
        return n < 0.14 ? grassD : grass;
      });
      const top = (x, y) => (dist(x, y) < 4.3 ? Math.max(ground(x, y), WL) : ground(x, y));
      const wall = (u, v, x, y, z) => {
        const g = ground(x, y), depth = g - z;
        if (depth < 0) return z > WL - 0.9 ? waterL : water;
        if (dist(x, y) > 4 && depth < 1.5 + 1.6 * hash(Math.floor((x + y) / 1.6), 0, 2)) return lip;
        if (depth < 1.6) return sand;
        if (hash(Math.floor((x - y) / 2), Math.floor(z / 2), 9) > 0.9) return pebbles[1];
        return z < -DEPTH + 3.8 + Math.sin((x - y) * 0.6) ? soilD : soil;
      };
      surf((u, v) => { const x = -S + u * 2 * S; return [x, S, -DEPTH + v * (top(x, S) + DEPTH)]; }, 48, 10, wall, { flat: true });
      surf((u, v) => { const y = -S + u * 2 * S; return [S, y, -DEPTH + v * (top(S, y) + DEPTH)]; }, 48, 10, wall, { flat: true });
    });

    // 水面と流れる光の筋
    surf((u, v) => {
      const s = -23.5 + u * 47, q = point(s, course(s) + (v * 2 - 1) * 5);
      return [q[0], q[1], WL];
    }, 60, 6, (u, v, x, y) => {
      if (Math.abs(x) > S || Math.abs(y) > S || dist(x, y) > 4.1) return null;
      const along = (x + y) * R2, across = (x - y) * R2 - course(along);
      for (const [lane, off, len] of [[-1.9, 0, 4.5], [0.3, 5, 5.5], [2.2, 9, 3.5]]) {
        const m = (along - f * 0.5 + off + 120) % 12;
        if (Math.abs(across - lane) < 0.65 && m < len) return m < len - 1.6 ? waterL : foam;
      }
      if (dist(x, y) > 3.3) return waterL;
      return Math.abs(across + 0.8) < 1.4 ? waterD : water;
    }, { line: 0, rim: 0 });

    // 岸辺の丸い小石
    const stones = [[-18, 1, 1.8], [-14, -1, 1.5], [-9, 1, 2.1], [-4, -1, 1.7], [1, 1, 1.6], [5, -1, 2.2], [10, 1, 1.8], [13, -1, 1.5], [17, 1, 1.4], [-11, -1, 1.3], [8, -1, 1.3]];
    stones.forEach(([s, side, r], i) => {
      const [x, y] = point(s, course(s) + side * (4.6 + (i % 3) * 0.45));
      if (Math.abs(x) > S - 1 || Math.abs(y) > S - 1) return;
      ball(x, y, ground(x, y) + r * 0.35, r, r, r * 0.72, pebbles[i % 3], { nu: 12, nv: 7 });
    });

    // 木と茂み
    const sway = Math.sin(t) * 0.6;
    const leafy = (u, v, a, b, c) => (hash(Math.floor(a / 1.5), Math.floor(b / 1.5), Math.floor(c / 1.5)) > 0.66 ? leafB : leafA);
    const bush = (x, y, k) => group(() => {
      const z = ground(x, y);
      ball(x, y, z + 2 * k, 3 * k, 3 * k, 2.8 * k, leafy);
      ball(x + 2.4 * k, y - 0.6, z + 1.2 * k, 2.1 * k, 2.1 * k, 2 * k, leafy);
      ball(x - 1, y + 2.2 * k, z + 1.2 * k, 2 * k, 2 * k, 1.8 * k, leafy);
    });
    const tx = -12, ty = 8, tz = ground(tx, ty);
    cyl(tx, ty, tz - 1, tz + 8, 1.5, 1.1, trunk);
    group(() => {
      [[0, 0, 11.5, 5.2], [-2.6, 1.5, 9, 3.6], [2.8, -1, 9.4, 3.6], [0, 0, 15.6, 3.4]].forEach(([dx, dy, dz, r]) =>
        ball(tx + dx + sway * dz / 16, ty + dy - sway * dz / 16, tz + dz, r, r, r * 0.92, leafy));
    });
    bush(7, -12, 1);
    bush(13, -5, 0.75);

    // 葦（がまの穂）
    for (const [s, side] of [[-3, 1], [9, -1]]) {
      const [x, y] = point(s, course(s) + side * 6.2), z = ground(x, y);
      for (let k = -1; k <= 1; k++) {
        const bend = Math.sin(t * 2 + k + s) * 0.8;
        const tip = [x + k * 2.4 + bend, y - k * 2.4 - bend, z + 6.5 - Math.abs(k) * 2];
        stroke([[x + k * 0.8, y - k * 0.8, z], tip], lip[1], { lift: 1, rim: 0, line: 0 });
        stroke([tip, [tip[0], tip[1], tip[2] + 1.6]], k ? grassL[3] : head[2], { lift: 2, rim: 0, line: 0 });
      }
    }
    // 睡蓮の葉と小花
    const [lx, ly] = point(6 + Math.sin(t) * 0.8, course(6) + 1.6);
    ball(lx, ly, WL + 0.2, 2.2, 2.2, 0.5, pad, { nu: 12, nv: 5 });
    ball(lx - 0.3, ly - 0.3, WL + 1.2, 0.9, 0.9, 0.9, (u, v) => hx("#ff9ac0"), { nu: 8, nv: 5 });
    for (const [x, y, c] of [[-13, -6, "#ffffff"], [13, 8, "#fff06a"], [-3, 13, "#ffffff"], [-14, -12, "#ffa8c0"], [12, -12, "#ffffff"], [-9, 13, "#fff06a"], [14, 2, "#ffa8c0"], [2, -13, "#ffffff"]]) {
      if (dist(x, y) < 5.5) continue;
      const q = scr([x, y, ground(x, y) + 1.4]), sx = Math.floor(q[0]), sy = Math.floor(q[1]);
      dot(sx, sy - 1, hx(c)); dot(sx - 1, sy, hx(c)); dot(sx + 1, sy, hx(c)); dot(sx, sy, hx("#ffc020"));
    }
    const g = -16 + (f % 24) * 1.4, [gx, gy] = point(g, course(g));
    if (f % 24 < 16) twinkle(f % 24, 0, [gx, gy, WL + 1], hx("#8fe4ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_river_bend_iso;
},
function(){
const terr_rocky_mountain_iso = (() => {
  // ゴツゴツ岩山　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  // 1px（w=2で2px）の立体線。奥行き判定と輪郭の対象
  function stroke(pts, color, o = {}) {
    const id = curId || ++ids, w = o.w || 1;
    for (let k = 1; k < pts.length; k++) {
      const a = scr(pts[k - 1]), b = scr(pts[k]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * s / n), y = Math.floor(a[1] + (b[1] - a[1]) * s / n);
        const d = a[2] + (b[2] - a[2]) * s / n + (o.lift || 0);
        for (let q = 0; q < w; q++) {
          const xx = x + q, i = y * size + xx;
          if (xx < 1 || y < 1 || xx > size - 2 || y > size - 2 || d <= dep[i]) continue;
          dep[i] = d; col[i] = color; ink[i] = o.ink || color; oid[i] = id; gap[i] = o.line === undefined ? 2.6 : o.line;
          rim[i] = o.rim === undefined ? OUT : o.rim;
        }
      }
    }
  }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function spark(x, y, r, tip) {
    dot(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    if (r >= 3) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x + i, y + j, tip);
  }

  // 開始コマ at から8コマだけ光る
  function twinkle(f, at, p, tip) {
    const t = (f - at + N) % N;
    if (t < 8) {
      const s = scr(p);
      spark(Math.floor(s[0]), Math.floor(s[1]), [1, 1, 2, 3, 3, 2, 1, 1][t], tip);
    }
  }

  function hash(a, b = 0, c = 0) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 40; OY = 49.5;
  const S = 16.6, DEPTH = 7;
  const strata = [ramp("#8c5238", 0.55, 0.6), ramp("#ac7650", 0.52, 0.6), ramp("#7e7686", 0.55, 0.6), ramp("#b68a64", 0.52, 0.6), ramp("#968c9a", 0.55, 0.6)];
  const boulder = [ramp("#8a7466", 0.55, 0.5), ramp("#77707e", 0.55, 0.5)];
  const crest = ramp("#d8cecc", 0.46, 0.7), groundC = ramp("#c89a62", 0.45, 0.6), groundD = ramp("#aa7c4c", 0.45, 0.5), soil = ramp("#865238", 0.5, 0.5), soilD = ramp("#623830", 0.5, 0.5);
  const glint = ramp("#ffe4b0", 0.3), dust = ramp("#e2c090", 0.3, 0.5), dustRim = hx("#b08c64"), straw = hx("#c9962c"), strawL = hx("#f0c850"), strawD = hx("#8a6420");

  // [x, y, 高さ, 傾き]
  const peaks = [[-5, -6, 36, 3.2], [9, -9, 27, 3.3], [-10, 8, 22, 3.2], [6, 3, 15, 2.7]];
  const CELL = 2 * S / 14;
  function height(x, y) {
    let h = 0;
    for (const [px, py, top, k] of peaks) {
      const a = Math.atan2(y - py, x - px);
      h = Math.max(h, top - Math.hypot(x - px, y - py) * k * (1 + 0.32 * Math.sin(a * 3 + px) + 0.14 * Math.sin(a * 7)));
    }
    const i = Math.round((x + S) / CELL), j = Math.round((y + S) / CELL);
    if (h <= 0 || i <= 0 || j <= 0 || i >= 14 || j >= 14) return Math.max(0, h);
    return Math.max(0, h + (hash(i, j, 4) - 0.5) * (h > 28 ? 2.5 : 6.5));
  }

  function build(f, t) {
    const sweep = -46 + (f % 48) * 2.6;
    group(() => {
      surf((u, v) => {
        const i = Math.round(u * 14), j = Math.round(v * 14), edge = i === 0 || j === 0 || i === 14 || j === 14;
        const x = -S + i * CELL + (edge ? 0 : (hash(i, j, 1) - 0.5) * 1.8), y = -S + j * CELL + (edge ? 0 : (hash(i, j, 2) - 0.5) * 1.8);
        return [x, y, height(x, y)];
      }, 14, 14, (u, v, x, y, z) => {
        if (z < 1.4) return hash(Math.floor(x / 1.5), Math.floor(y / 1.5), 6) > 0.82 ? groundD : groundC;
        const band = x - y + z * 0.7 - sweep;
        if (band >= 0 && band < 2.6 && z > 9) return glint;
        if (z > 27 + Math.sin(x * 1.3) * 1.5) return crest;
        return strata[Math.floor((z + 1.6 * Math.sin((x + y) * 0.45)) / 4.6) % strata.length];
      }, { flat: true, line: 4 });
      const wall = (u, v, x, y, z) => {
        if (z > -1.6 + 0.6 * Math.sin((x + y) * 1.4)) return groundD;
        if (hash(Math.floor((x - y) / 2), Math.floor(z / 2), 9) > 0.88) return strata[2];
        return z < -DEPTH + 2.8 + Math.sin((x - y) * 0.55) ? soilD : soil;
      };
      surf((u, v) => { const x = -S + u * 2 * S; return [x, S, -DEPTH + v * (height(x, S) + DEPTH)]; }, 14, 3, wall, { flat: true });
      surf((u, v) => { const y = -S + u * 2 * S; return [S, y, -DEPTH + v * (height(S, y) + DEPTH)]; }, 14, 3, wall, { flat: true });
    });

    // 転がる岩
    for (const [x, y, r, k] of [[11, 11, 3.6, 1], [2, 14, 2.2, 0], [14, -1, 2.2, 0], [13, 5, 1.5, 1]]) {
      ball(x, y, height(x, y) + r * 0.45, r, r * 0.9, r * 0.85, boulder[k], { flat: true, nu: 6, nv: 4 });
    }
    // 乾いた草
    for (const [x, y] of [[7, 14], [-9, 14], [15, 8], [-1, 11], [15, -9]]) {
      const z = height(x, y), s = Math.sin(t * 2 + x + y) * 0.8;
      [-3.2, -1.2, 0.8, 2.8].forEach((d, k) => {
        const tip = [x + d * 0.8 + s * 0.5, y - d * 0.8 - s * 0.5, z + 5.2 - Math.abs(d) * 0.75];
        stroke([[x + d * 0.15, y - d * 0.15, z], tip], [straw, strawD, strawL][k % 3], { lift: 2, ink: strawD, rim: 0, line: 0 });
      });
    }
    // 小さく舞う砂ぼこり
    for (let k = 0; k < 5; k++) {
      const p = (f / 24 + k / 5) % 1;
      const r = p < 0.5 ? 0.5 + p * 2.4 : 1.7 * (1 - p) / 0.5 + 0.3;
      const [x, y] = [[-14, 17], [2, 18], [18, 9], [18, -5], [-4, 18]][k];
      ball(x + p * 4, y - p * 1.5, 1.5 + p * 5, r, r, r * 0.75, dust, { rim: dustRim, nu: 9, nv: 6 });
    }
    twinkle(f, 5, [-4, -5, height(-4, -5) + 1], hx("#ffd86a"));
    twinkle(f, 24, [-10, 6, height(-10, 6) + 1], hx("#ffd86a"));
    twinkle(f, 37, [7, -10, height(7, -10) + 1], hx("#ffd86a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_rocky_mountain_iso;
},
function(){
const terr_autumn_hill_iso = (() => {
  // 紅葉の丘　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影の立体描画。sx = OX + x - y, sy = OY + (x + y) / 2 - z、視線は (1,1,1)
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), ink = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Int16Array(area);
  const cache = [];

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5, lt = 1) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, dk), mix(D, dk * 0.48), mix(D, 0), mix(L, 0.24 * lt), mix(L, 0.55 * lt)];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let OX = 40, OY = 50, Z = 1;
  let ids = 0, curId = 0, xf = null, marks = [], fx = [];

  function scr(p) {
    const w = xf ? xf(p) : p;
    return [OX + (w[0] - w[1]) * Z, OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z, w[0] + w[1] + w[2]];
  }
  // 座標変換を重ねる（揺れ・回転・傾き）
  function move(fn, body) {
    const prev = xf;
    xf = prev ? p => prev(fn(p)) : fn;
    body();
    xf = prev;
  }
  // まとめた部品の間には境界線を引かない
  function group(body) {
    const prev = curId;
    curId = prev || ++ids;
    body();
    curId = prev;
  }

  const VS = 14;
  let V = new Float64Array(VS * 4096);
  function vert(k, p, u, v) {
    const w = xf ? xf(p) : p, i = k * VS;
    V[i] = OX + (w[0] - w[1]) * Z;
    V[i + 1] = OY + ((w[0] + w[1]) * 0.5 - w[2]) * Z;
    V[i + 2] = w[0] + w[1] + w[2];
    V[i + 3] = w[0]; V[i + 4] = w[1]; V[i + 5] = w[2];
    V[i + 6] = u; V[i + 7] = v;
    V[i + 8] = p[0]; V[i + 9] = p[1]; V[i + 10] = p[2];
  }

  function tri(a, b, c, mat, id, o, flatN) {
    a *= VS; b *= VS; c *= VS;
    const x0 = V[a], y0 = V[a + 1], x1 = V[b], y1 = V[b + 1], x2 = V[c], y2 = V[c + 1];
    const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(den) < 1e-7 || (o.solid && den < 0)) return; // 閉じた立体は裏面を省く
    const inv = 1 / den;
    let fnx = 0, fny = 0, fnz = 0;
    if (flatN) {
      const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
      const bx = V[c + 3] - V[a + 3], by = V[c + 4] - V[a + 4], bz = V[c + 5] - V[a + 5];
      fnx = ay * bz - az * by; fny = az * bx - ax * bz; fnz = ax * by - ay * bx;
    }
    const xa = Math.max(1, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(size - 2, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(size - 2, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const line = o.line === undefined ? 2.6 : o.line, edge = o.rim === undefined ? OUT : o.rim;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
        const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const d = w0 * V[a + 2] + w1 * V[b + 2] + w2 * V[c + 2] + (o.lift || 0);
        const i = y * size + x;
        if (d <= dep[i]) continue;
        let nx = fnx, ny = fny, nz = fnz;
        if (!flatN) {
          nx = w0 * V[a + 11] + w1 * V[b + 11] + w2 * V[c + 11];
          ny = w0 * V[a + 12] + w1 * V[b + 12] + w2 * V[c + 12];
          nz = w0 * V[a + 13] + w1 * V[b + 13] + w2 * V[c + 13];
        }
        let r = mat;
        const back = nx + ny + nz < 0;
        if (typeof mat === "function") {
          r = mat(
            w0 * V[a + 6] + w1 * V[b + 6] + w2 * V[c + 6], w0 * V[a + 7] + w1 * V[b + 7] + w2 * V[c + 7],
            w0 * V[a + 8] + w1 * V[b + 8] + w2 * V[c + 8], w0 * V[a + 9] + w1 * V[b + 9] + w2 * V[c + 9],
            w0 * V[a + 10] + w1 * V[b + 10] + w2 * V[c + 10], back);
          if (!r) continue;
        }
        let color = r, dark = OUT;
        if (typeof r !== "number") {
          const l = (back ? -1 : 1) * (-0.256 * nx + 0.512 * ny + 0.82 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          color = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.3 ? 1 : 0];
          dark = r[0];
        }
        dep[i] = d; col[i] = color; ink[i] = dark; oid[i] = id; rim[i] = edge; gap[i] = line;
      }
    }
  }

  // fn(u, v) が返す曲面を三角形に分けて描く
  function surf(fn, nu, nv, mat, o = {}) {
    const W = nu + 1, count = W * (nv + 1);
    if (V.length < count * VS) V = new Float64Array(count * VS);
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) vert(j * W + i, fn(i / nu, j / nv), i / nu, j / nv);
    }
    const flatN = !!o.flat;
    if (!flatN) {
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          let row = j, nx = 0, ny = 0, nz = 0;
          for (let tries = 0; tries < 2; tries++) {
            const a = (row * W + (i > 0 ? i - 1 : o.wrap ? nu - 1 : 0)) * VS;
            const b = (row * W + (i < nu ? i + 1 : o.wrap ? 1 : nu)) * VS;
            const c = ((j > 0 ? j - 1 : j) * W + i) * VS, d = ((j < nv ? j + 1 : j) * W + i) * VS;
            const ax = V[b + 3] - V[a + 3], ay = V[b + 4] - V[a + 4], az = V[b + 5] - V[a + 5];
            const bx = V[d + 3] - V[c + 3], by = V[d + 4] - V[c + 4], bz = V[d + 5] - V[c + 5];
            nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
            if (nx * nx + ny * ny + nz * nz > 1e-8) break;
            row = j === 0 ? 1 : j === nv ? nv - 1 : j;
          }
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, k = (j * W + i) * VS;
          V[k + 11] = nx / l; V[k + 12] = ny / l; V[k + 13] = nz / l;
        }
      }
    }
    const id = curId || ++ids;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * W + i;
        tri(k, k + 1, k + W + 1, mat, id, o, flatN);
        tri(k, k + W + 1, k + W, mat, id, o, flatN);
      }
    }
  }

  function ball(cx, cy, cz, rx, ry, rz, mat, o = {}) {
    const nu = o.nu || Math.max(9, Math.ceil(Math.max(rx, ry) * 1.6)), nv = o.nv || Math.max(6, Math.ceil(Math.max(rz, rx, ry)));
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.cos(b);
      return [cx + Math.cos(a) * c * rx, cy + Math.sin(a) * c * ry, cz + Math.sin(b) * rz];
    }, nu, nv, mat, Object.assign({ wrap: true, solid: true }, o));
  }

  function cyl(cx, cy, z0, z1, r0, r1, mat, o = {}) {
    const n = o.nu || Math.max(10, Math.ceil(Math.max(r0, r1) * 2.2));
    group(() => {
      surf((u, v) => {
        const a = u * TAU, r = r0 + (r1 - r0) * v;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z0 + (z1 - z0) * v];
      }, n, 1, mat, Object.assign({ wrap: true }, o));
      surf((u, v) => {
        const a = u * TAU, r = r1 * (1 - v);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z1];
      }, n, 1, o.cap || mat, Object.assign({}, o, { flat: true }));
    });
  }

  function bez(a, b, c, d) {
    return t => {
      const s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      return [0, 1, 2].map(i => a[i] * k0 + b[i] * k1 + c[i] * k2 + d[i] * k3);
    };
  }

  // path(t) に沿った管。radius は数値か t の関数
  function tube(path, radius, mat, o = {}) {
    const n = o.n || 16, m = o.m || 8, frames = [];
    for (let j = 0; j <= n; j++) {
      const t = j / n, p = path(t), a = path(Math.max(0, t - 0.01)), b = path(Math.min(1, t + 0.01));
      const T = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const e1 = unit(cross(Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], T));
      frames.push([p, e1, cross(T, e1), typeof radius === "function" ? radius(t) : radius]);
    }
    surf((u, v) => {
      const [p, e1, e2, r] = frames[Math.round(v * n)], c = Math.cos(u * TAU) * r, s = Math.sin(u * TAU) * r;
      return [p[0] + e1[0] * c + e2[0] * s, p[1] + e1[1] * c + e2[1] * s, p[2] + e1[2] * c + e2[2] * s];
    }, m, n, mat, Object.assign({ wrap: true }, o));
  }

  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  function dot(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }

  function hash(a, b = 0, c = 0) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    ids = 0; curId = 0; xf = null; marks = []; fx = [];
    build(f, f / N * TAU);
    // 手前の部品との境目に、その部品の濃色で線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && gap[j] > 0 && dep[j] - dep[i] > (oid[j] !== oid[i] ? gap[j] : gap[j] * 3.2)) { c = ink[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0, best = -1e9;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if ((k === 0 && x === 0) || (k === 1 && x === size - 1) || j < 0 || j >= area) continue;
          if (col[j] && rim[j] && dep[j] > best) { best = dep[j]; c = rim[j]; }
        }
        buf[i] = c;
      }
    }
    for (const [sx, sy, d, rows, pal] of marks) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
          if (ch !== "." && x > 0 && y > 0 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= d) buf[i] = pal[ch];
        }
      }
    }
    for (const [x, y, c] of fx) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  OX = 40; OY = 47;
  const S = 16.6, DEPTH = 9;
  const grass = ramp("#c9a838", 0.48, 0.55), grassL = ramp("#e0c450", 0.45, 0.55), grassD = ramp("#9c8a30", 0.5, 0.5), lip = ramp("#8a7628", 0.5, 0.5);
  const soil = ramp("#94583a", 0.5, 0.6), soilD = ramp("#6c3c30", 0.5, 0.5), rock = ramp("#a89eac"), stalk = ramp("#fbeedc", 0.4);
  const red = ramp("#d83a2a", 0.55, 0.45), redL = ramp("#f26234", 0.45, 0.45), redD = ramp("#a8222c", 0.55, 0.4);
  const yel = ramp("#f2b01e", 0.5, 0.55), yelL = ramp("#ffd23c", 0.42, 0.5), yelD = ramp("#dc7c1a", 0.52, 0.45);
  const trunk = ramp("#7c4c34", 0.52, 0.5), fallen = [hx("#d8382a"), hx("#f07822"), hx("#ffc928"), hx("#a82a28")];

  const hill = (x, y) => 1 + 7.5 * Math.exp(-((x + 2) * (x + 2) + (y + 2) * (y + 2)) / 120);

  function build(f, t) {
    group(() => {
      surf((u, v) => {
        const x = -S + u * 2 * S, y = -S + v * 2 * S;
        return [x, y, hill(x, y)];
      }, 34, 34, (u, v, x, y) => {
        // 落ち葉の吹きだまり（木の根元ほど多い）
        const near = Math.min(Math.hypot(x + 8, y - 4), Math.hypot(x - 4, y + 8));
        const k = hash(Math.floor(x / 1.5), Math.floor(y / 1.5), 12);
        if (k > (near < 9 ? 0.7 : 0.9)) return fallen[Math.floor(hash(Math.floor(x / 1.5), Math.floor(y / 1.5), 13) * 4)];
        const n = hash(Math.floor(x / 2.6), Math.floor(y / 2.6), 1);
        return n > 0.72 ? grassL : n < 0.22 ? grassD : grass;
      });
      const wall = (u, v, x, y, z) => {
        const depth = hill(x, y) - z;
        const cell = hash(Math.floor((x + y) / 1.6), 0, 7);
        if (depth < 1.5 + 1.6 * cell) return cell > 0.8 && depth > 1.2 ? fallen[1] : lip;
        if (hash(Math.floor((x - y) / 2), Math.floor(z / 2), 5) > 0.9) return rock;
        return z < -DEPTH + 3.6 + Math.sin((x - y) * 0.6) ? soilD : soil;
      };
      surf((u, v) => { const x = -S + u * 2 * S; return [x, S, -DEPTH + v * (hill(x, S) + DEPTH)]; }, 34, 6, wall, { flat: true });
      surf((u, v) => { const y = -S + u * 2 * S; return [S, y, -DEPTH + v * (hill(S, y) + DEPTH)]; }, 34, 6, wall, { flat: true });
    });

    const tree = (x, y, height, size, mats, phase) => {
      const z = hill(x, y), sway = Math.sin(t + phase) * 1.1;
      group(() => {
        tube(bez([x, y, z - 1.5], [x + 0.6, y, z + height * 0.3], [x - 0.6, y, z + height * 0.6], [x, y, z + height]), u => (2.3 - u * 1.2) * size, trunk, { n: 12, m: 10 });
        for (const [dx, dy] of [[-4, 3], [4, -3]]) tube(bez([x, y, z + height * 0.45], [x + dx * 0.3, y + dy * 0.3, z + height * 0.55], [x + dx * 0.7, y + dy * 0.7, z + height * 0.65], [x + dx, y + dy, z + height * 0.85]), 0.9, trunk, { n: 8, m: 6 });
        for (const [rx, ry] of [[2.4, 2], [-2.2, 2.6]]) tube(u => [x + rx * u, y + ry * u, z + 2.4 * (1 - u) * (1 - u) - 0.4], u => 1.3 - u, trunk, { n: 5, m: 6 });
      });
      const blobs = [[0, 0, 4, 6.2], [-5, 2.5, 0.5, 4.6], [5, -2.5, 1, 4.6], [1.5, 4, -0.5, 4], [-1.5, -4, 3, 4], [0, 0, 9, 4.2]];
      blobs.forEach(([dx, dy, dz, r], i) => {
        const k = (height + dz) / height;
        const cx = x + dx * size + sway * k, cy = y + dy * size - sway * k, cz = z + height + dz * size;
        ball(cx, cy, cz, r * size, r * size, r * size * 0.86, (u, v, a, b, c) => {
          const n = hash(Math.floor((a - cx) / 1.6 + i * 7), Math.floor((b - cy) / 1.6), Math.floor((c - cz) / 1.6));
          return n > 0.72 ? mats[1] : n < 0.22 ? mats[2] : mats[0];
        }, { line: 2 });
      });
    };
    tree(4, -9, 17, 1, [yel, yelL, yelD], 1.4);
    tree(-8, 4, 14, 0.95, [red, redL, redD], 0);

    for (const [x, y, r] of [[11, 7, 2], [13, 10, 1.3], [-2, 13, 1.5]]) ball(x, y, hill(x, y) + 0.3, r, r, r * 0.75, rock, { nu: 10, nv: 6 });
    // きのこ
    for (const [x, y, k] of [[8, 11, 1], [-13, -9, 0.9]]) {
      const z = hill(x, y);
      cyl(x, y, z - 0.5, z + 3.8 * k, 1.2 * k, 0.9 * k, stalk);
      ball(x, y, z + 4.2 * k, 2.8 * k, 2.8 * k, 1.5 * k, red, { nu: 14, nv: 7 });
      const s = scr([x, y, z + 5.8 * k]);
      dot(s[0], s[1], WHITE);
    }
    // ひらひら舞う落ち葉
    const leaves = [[-12, 8, 20, 0, 0], [-3, 10, 19, 0.45, 1], [-12, -2, 22, 0.7, 3], [10, -6, 27, 0.2, 2], [2, -2, 25, 0.58, 1], [11, -13, 22, 0.86, 0], [-6, 12, 24, 0.3, 3], [13, 3, 23, 0.95, 0]];
    leaves.forEach(([x, y, z, ph, c], i) => {
      const p = (f / 48 + ph) % 1, sw = Math.sin(p * TAU * 2 + i) * 2.6;
      const px = x + sw + p * 2, py = y - sw * 0.6 + p * 3, pz = z * (1 - p) + (hill(px, py) + 1) * p;
      const flip = Math.sin(p * TAU * 4 + i) > 0;
      const q = scr([px, py, pz]), sx = Math.floor(q[0]), sy = Math.floor(q[1]);
      const col2 = fallen[c];
      for (const [dx, dy] of flip ? [[0, 0], [1, 0], [-1, 1], [0, 1]] : [[0, 0], [1, 1], [1, 0], [-1, -1]]) dot(sx + dx, sy + dy, col2);
      dot(sx + (flip ? 1 : 0), sy + 1, OUT);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) {
      render(f);
      cache[f] = buf.slice();
    }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_autumn_hill_iso;
}
]);
