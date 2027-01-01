window.pixelBatch("9541-iso",[
function(){
const veh_bullet_train_white_iso = (() => {
  // 白い新幹線　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 52; Z = 0.94;
  const white = ramp("#eef3fc", 0.42), shine = ramp("#ffffff", 0.14), blue = ramp("#2a74ea"), sky = ramp("#6fb6ff", 0.35), navy = ramp("#173f9a");
  const glass = ramp("#28446e", 0.45), glint = hx("#a9e4ff"), gray = ramp("#9aa6bf"), dark = ramp("#475069"), steel = ramp("#c2cbdc"), tie = ramp("#77606a");
  const lamp = hx("#ffe566"), wind = hx("#8fb8f2"), windL = hx("#c4dcff");

  // 車体の断面。x が大きいほど長い鼻先
  function sec(x) {
    const s = Math.max(0, Math.min(1, x / 28));
    const hw = 7.2 * Math.sqrt(Math.max(0, 1 - Math.pow(s, 2.8)));
    const low = 5 + 3.2 * s * s * s;
    const bump = 1.5 * Math.exp(-Math.pow((s - 0.3) / 0.14, 2));
    const high = Math.max(low + 0.2, 21 - 12.4 * Math.pow(s, 1.3) + bump - 0.4 * Math.pow(s, 8));
    return { hw, low, h: high - low, s };
  }
  const pow = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);

  function build(f, t) {
    const shake = f % 8 < 4 ? 0 : 0.7;
    const sweep = -46 + (f % 24) * 4.4;

    // 線路
    const roll = (f * 1.5) % 6;
    for (let x = -25; x < 27; x += 6) box(x - roll, x - roll + 2.6, -7, 7, -2, -0.6, tie);
    for (const y of [-5.2, 4]) box(-29, 27, y, y + 1.2, -0.8, 1, steel);

    // 台車
    for (const [a, b] of [[-24, -13], [1, 12]]) {
      box(a, b, -5.6, 5.6, 2.4, 6.5, dark);
      for (const wx of [a + 2.8, b - 2.8]) {
        surf((u, v) => [wx + Math.cos(u * TAU) * 2.7 * v, 6.4, 3.6 + Math.sin(u * TAU) * 2.7 * v], 12, 2, (u, v) => {
          if (v < 0.45) return steel;
          return (u * 3 + f / 4) % 1 < 0.3 ? gray : dark;
        }, { wrap: true });
      }
    }

    move(p => [p[0], p[1], p[2] + shake], () => {
      const body = (u, v, x, y, z) => {
        const q = sec(x), zr = (z - q.low) / (1 - 0.34 * q.s);
        const d = x + (z - q.low) * 0.9 - sweep, lit = d >= 0 && d < 3.6;
        if (x > 4.5 && x < 13.5 && z - q.low > q.h - 4.4) {
          if (Math.abs(y) < 0.6) return steel;
          return lit || (x + z > 26.6 && x + z < 28.2) ? glint : glass;
        }
        if (x > 21 && x < 24 && zr > 6.8 && zr < 8.6 && Math.abs(y) > q.hw * 0.4) return lamp;
        if (zr < 1.6) return gray;
        if (zr >= 3.6 && zr < 6.6) return lit ? sky : blue;
        if (zr >= 7.6 && zr < 8.8 && x < 17) return lit ? blue : navy;
        if (x < -3 && zr >= 10 && zr < 13.6) {
          const m = (x + 40) % 5.4;
          if (m > 1.5 && m < 4.6) return lit || (zr > 12.4 && m < 2.8) ? glint : glass;
        }
        if (zr < 14 && (Math.abs(x + 2) < 0.55 || Math.abs(x + 25) < 0.55)) return gray;
        return lit ? shine : white;
      };
      surf((u, v) => {
        const x = 28 - 56 * Math.pow(1 - v, 1.35), q = sec(x), a = u * TAU;
        return [x, q.hw * pow(Math.cos(a), 0.55), q.low + q.h / 2 + q.h / 2 * pow(Math.sin(a), 0.55)];
      }, 36, 44, body, { wrap: true });
      // 後端の断面
      surf((u, v) => {
        const q = sec(-28), a = u * TAU;
        return [-28, q.hw * pow(Math.cos(a), 0.55) * (1 - v), q.low + q.h / 2 + q.h / 2 * pow(Math.sin(a), 0.55) * (1 - v)];
      }, 24, 1, gray, { flat: true });
      // 屋根の機器とパンタグラフ
      box(-13, -5, -3.4, 3.4, 20.6, 22.4, steel);
      stroke([[-24, 0, 21], [-19.5, 0, 25], [-22.5, 0, 28.4]], hx("#59627c"));
      stroke([[-22.5, -4.5, 28.4], [-22.5, 4.5, 28.4]], hx("#8b97b0"));
    });
    if (f % 16 < 6) {
      const s = scr([-22.5, -4.5, 28.6 + shake]);
      spark(Math.floor(s[0]), Math.floor(s[1]), f % 16 < 3 ? 2 : 1, lamp);
    }

    // 進行方向と平行な風切り線
    const streaks = [[49, 16, 8, 0], [56, 25, 7, 5], [63, 36, 6, 9], [18, 51, 6, 3], [27, 62, 8, 7]];
    for (const [x, y, len, ph] of streaks) {
      const off = (f * 2 + ph * 2) % 12 - 6;
      for (let k = 0; k < len * 2; k++) dot(x - off + k - len, y - Math.round(off / 2) + Math.floor((k - len) / 2), k > len ? wind : windL);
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
return veh_bullet_train_white_iso;
},
function(){
const veh_cruise_ship_mini_iso = (() => {
  // 白い大型客船　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40.5; OY = 55; Z = 0.93;
  const white = ramp("#f2f5fd", 0.42), red = ramp("#e23f3d"), navy = ramp("#24396b"), deckW = ramp("#dcb983"), gold = ramp("#f2bd3c");
  const glass = ramp("#2f6fb8", 0.45), pane = hx("#8fd8ff"), orange = ramp("#f08a2e"), dark = ramp("#3a3550"), smoke = ramp("#f1f2fb", 0.3);
  const seaD = hx("#2468b8"), sea = hx("#358bd9"), seaL = hx("#74bff2"), foam = hx("#f3fbff"), sideA = hx("#1f5598"), sideB = hx("#173f76"), smokeRim = hx("#7d83ad");
  const pow = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);

  function halfW(x) {
    if (x < -18) return 9 * Math.sqrt(Math.max(0, 1 - Math.pow((-18 - x) / 8.6, 2)));
    if (x > 5) return 9 * Math.max(0, 1 - Math.pow((x - 5) / 23, 2.2));
    return 9;
  }
  const rail = x => 10.5 + (x > 5 ? 3.2 * Math.pow((x - 5) / 23, 2) : 0);

  // 角の丸い甲板室
  function house(x0, x1, hw, z0, z1) {
    const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2;
    const shape = a => [cx + rx * pow(Math.cos(a), Math.cos(a) > 0 ? 0.75 : 0.35), hw * pow(Math.sin(a), 0.4)];
    group(() => {
      surf((u, v) => { const p = shape(u * TAU); return [p[0], p[1], z0 + (z1 - z0) * v]; }, 36, 3, (u, v, x, y, z) => {
        const zr = z - z0;
        if (zr > z1 - z0 - 1.1) return white;
        if (zr > 1.3 && zr < 3.5 && (x + y + 60) % 3.4 < 2.2) return zr > 2.5 ? pane : glass;
        return white;
      }, { wrap: true });
      surf((u, v) => { const p = shape(u * TAU); return [cx + (p[0] - cx) * (1 - v), p[1] * (1 - v), z1]; }, 36, 1, white, { flat: true });
    });
  }

  function build(f, t) {
    const bob = Math.sin(t) * 0.8;
    const wave = (x, y) => 1.6 + 0.9 * Math.sin(x * 0.36 + y * 0.14 + t * 2);

    // 海面と断面（外周は波の形にうねる）
    const RX = 30, RY = 16.5;
    const edge = a => 1 + 0.05 * Math.sin(a * 9 - t * 2);
    group(() => {
      surf((u, v) => {
        const k = v * edge(u * TAU), x = Math.cos(u * TAU) * RX * k, y = Math.sin(u * TAU) * RY * k;
        return [x, y, wave(x, y)];
      }, 56, 10, (u, v, x, y) => {
        const hw = x > -24 && x < 25 ? halfW(x / 0.88) * 0.8 : 0;
        if (hw && Math.abs(y) - hw < 1.4 + Math.sin(x * 0.9 + t * 4) * 0.8) return foam;
        if (x < -22 && Math.abs(Math.abs(y) - (-22 - x) * 0.8 - 3) < 1.1 && (x + 60 + f * 0.5) % 4 < 3) return foam;
        if (v > 0.93) return seaL;
        const row = Math.floor((y + 40) / 4.4), m = (x + 60 + row * 5.5 + f * (row % 2 ? 0.25 : 0.5)) % 12;
        if ((y + 40) % 4.4 < 1.5 && m < 5) return m < 3.6 ? seaL : sea;
        return Math.sin(x * 0.2 + y * 0.25 - t) < -0.4 ? seaD : sea;
      }, { wrap: true });
      surf((u, v) => {
        const k = edge(u * TAU), x = Math.cos(u * TAU) * RX * k, y = Math.sin(u * TAU) * RY * k;
        return [x, y, -2.4 + (wave(x, y) + 2.4) * v];
      }, 56, 1, (u, v) => (v > 0.5 ? sideA : sideB), { wrap: true });
    });

    move(p => [p[0] * 0.88, p[1] * 0.8, p[2] * 0.96 + bob + 0.6], () => {
      // 船体
      surf((u, v) => {
        const x = -26.4 + 54.4 * u, a = v * Math.PI, top = rail(x), s = Math.pow(Math.sin(a), 0.6);
        const z = top - (top + 1) * s;
        return [x - (x > 20 ? (top - z) * 0.45 : 0), halfW(x) * pow(Math.cos(a), 0.45), z];
      }, 40, 16, (u, v, x, y, z) => {
        const top = rail(x + (x > 17 ? 2 : 0));
        if (z < 3.8) return red;
        if (z < 5) return navy;
        if (z > rail(x) - 1.3) return gold;
        const m = (x + 40.5) % 4.4;
        if (z > 6.3 && z < 8.8 && m < 2.2 && x < 17) return z > 7.6 && m < 1.1 ? pane : glass;
        return z > top - 0.6 ? gold : white;
      });
      surf((u, v) => {
        const x = -26.4 + 54.4 * u;
        return [x, halfW(x) * (v * 2 - 1), rail(x) - 0.3];
      }, 40, 2, (u, v) => (v < 0.09 || v > 0.91 ? white : deckW));

      house(-20, 13, 7.6, 10.2, 15.6);
      house(-17, 8, 6.2, 15.6, 20);
      house(0, 10.5, 7.2, 20, 23.6);

      // 救命ボート
      for (const x of [-12, -3, 6]) ball(x, 8, 16.4, 2.8, 1.4, 1.5, (u, v, a, b, z) => (z > 17 ? white : orange));

      // 赤い煙突（後ろへ傾ける）
      for (const [fx0, r, top] of [[-12, 3.6, 28.5], [-3, 3.1, 27]]) {
        move(p => [p[0] - (p[2] - 20) * 0.24, p[1], p[2]], () => {
          cyl(fx0, 0, 19.6, top, r, r - 0.3, (u, v, x, y, z) => {
            if (z > top - 2) return dark;
            return z > top - 4 && z < top - 2.6 ? white : red;
          }, { cap: dark });
        });
      }
      // 前部マスト
      stroke([[6, 0, 23.6], [6, 0, 30.5]], hx("#59627c"));
      stroke([[6, -3, 27.5], [6, 3, 27.5]], hx("#8b97b0"));
      const flap = Math.round(Math.sin(t * 4));
      stroke([[5.6, 0, 30.5], [2.4, 0, 30 + flap * 0.6]], hx("#ff5a4f"), { w: 2 });
    });

    // ぽふっと昇る白い丸煙
    for (const [bx, bz, n, ph, sz] of [[-12.3, 28, 3, 0, 1], [-4.2, 26.5, 2, 0.21, 0.7]]) {
      for (let k = 0; k < n; k++) {
        const p = (f / 24 + k / n + ph) % 1;
        const r = (p < 0.72 ? 1.7 + p * 3 : 3.8 * (1 - p) / 0.28 + 0.5) * sz;
        ball(bx - p * 11, 0, bz + 2 + p * 7 + bob, r, r, r * 0.9, smoke, { rim: smokeRim });
      }
    }
    // 舳先のしぶき
    for (let k = 0; k < 5; k++) {
      const p = (f / 12 + k / 5) % 1;
      const s = scr([26 - p * 5 + (k % 2), (k % 2 ? 1 : -1) * p * 7, 3 + Math.sin(p * Math.PI) * 4]);
      dot(s[0], s[1], foam);
      if (p < 0.5) dot(s[0] + 1, s[1], seaL);
    }
    twinkle(f, 8, [20, 12, 2.5], WHITE);
    twinkle(f, 32, [-6, 14, 2.5], WHITE);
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
return veh_cruise_ship_mini_iso;
},
function(){
const veh_yellow_submarine_iso = (() => {
  // 黄色い小型潜水艦　12fps・48コマ（2:1アイソメ立体）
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

  OX = 47.5; OY = 66; Z = 0.94;
  const yellow = ramp("#ffd21c", 0.46), amber = ramp("#e89a14"), red = ramp("#e0453c"), brass = ramp("#d69a32"), steel = ramp("#aab6cc"), dark = ramp("#3b3652");
  const glass = ramp("#2a86c8", 0.45), pane = hx("#8fe4ff"), paneW = hx("#eefcff"), deep = hx("#1d5a94"), lamp = ramp("#fff0a0", 0.3);
  const bubble = hx("#bdeeff"), bubbleW = hx("#ffffff"), bubbleRim = hx("#2f7fb0");

  // 丸窓。中心との距離で真ちゅうの枠とガラスを塗り分ける
  function port(a, b, r, f) {
    const d = Math.hypot(a, b);
    if (d < r) {
      if (a - b < -r * 0.7) return paneW;
      const sweep = (f % 24) * 0.8 - 8;
      if (Math.abs(a + b - sweep) < 0.8) return pane;
      return a - b < r * 0.3 ? glass : deep;
    }
    return d < r + 1.7 ? brass : null;
  }

  function build(f, t) {
    const bob = Math.sin(t) * 1.6;
    move(p => [p[0], p[1], p[2] + bob], () => {
      // 推進器（幅の広い3枚羽根）
      const spin = (f % 12) * TAU / 12 + 0.5;
      for (let k = 0; k < 3; k++) {
        const a = spin + k * TAU / 3, c = Math.cos(a), s = Math.sin(a);
        surf((u, v) => {
          const r = 2 + u * 10, w = (v * 2 - 1) * 4.6 * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08))));
          return [-30.5 + (v - 0.5) * 2, r * c - w * s, 17 + r * s + w * c];
        }, 10, 6, (u, v) => (u > 0.78 || v > 0.78 ? amber : brass));
      }
      tube(u => [-28 + u * 12, 0, 17], u => 1.8 + 6.5 * u * u, yellow, { n: 12, m: 16 });
      ball(-31.5, 0, 17, 2.6, 2.6, 2.6, steel);

      // 尾びれ
      const fin = (pts, mat) => surf((u, v) => [0, 1, 2].map(i =>
        (pts[0][i] * (1 - u) + pts[1][i] * u) * (1 - v) + (pts[3][i] * (1 - u) + pts[2][i] * u) * v), 6, 6, mat);
      fin([[-15, 0, 24], [-21, 0, 34], [-14, 0, 34], [-7, 0, 28]], red);
      for (const s of [-1, 1]) fin([[-16, s * 7, 14], [-22, s * 13, 14], [-17, s * 13, 14], [-9, s * 10, 14]], red);

      // 船体
      ball(1, 0, 17, 22.5, 12.6, 12.8, (u, v, x, y, z) => {
        if (z < 11.4) return z < 7 ? dark : red;
        if (z < 12.6) return steel;
        if (y > 3) {
          const hole = port(x + 8, z - 19, 3.6, f) || port(x - 4, z - 19, 3.6, f) || port(x - 15, z - 18.4, 2.6, f);
          if (hole) return hole;
        }
        if (Math.abs(x + 15) < 0.65) return amber;
        if (Math.abs(z - 14) < 0.55 && (x + 40) % 3.4 < 1.1) return amber;
        return yellow;
      }, { nu: 44, nv: 28 });

      // 司令塔
      surf((u, v) => [Math.cos(u * TAU) * 7.6, Math.sin(u * TAU) * 5.6, 26 + v * 8.6], 32, 8, (u, v, x, y, z) => {
        if (z > 32) return z > 33.4 ? yellow : red;
        if (y > 2) {
          const hole = port(x + 0.5, z - 29, 1.7, f);
          if (hole) return hole;
        }
        return yellow;
      }, { wrap: true });
      surf((u, v) => [Math.cos(u * TAU) * 7.6 * (1 - v), Math.sin(u * TAU) * 5.6 * (1 - v), 34.6 + 1.2 * v], 32, 2, amber, { wrap: true });
      // 潜望鏡
      tube(bez([-1, 0, 34], [-1, 0, 46], [-1, 0, 46], [7, 0, 45]), 1.5, steel, { n: 18 });
      ball(7.6, 0, 45, 1.6, 2.5, 2.5, (u, v, x) => (x > 8.2 ? pane : dark));
      // 前の灯り
      ball(22.8, 0, 14.6, 2.2, 3.8, 3.8, (u, v, x, y, z) => (x > 23.6 ? lamp : steel));
    });

    // 昇る白い気泡
    for (let k = 0; k < 5; k++) {
      const p = (f / 48 + k / 5) % 1, r = 0.9 + (k % 3) * 0.55;
      if (p > 0.92) continue;
      const x = -32 + p * 7 + Math.sin(p * 11 + k) * 1.6, y = (k % 3 - 1) * 3, z = 30 + p * 16;
      ball(x, y, z, r, r, r, (u, v, a, b, c) => (c > z + r * 0.25 && a < x ? bubbleW : bubble), { rim: bubbleRim, nu: 10, nv: 7 });
    }
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k / 2) % 1;
      ball(14 + p * 6 + Math.sin(p * 9) * 1.2, 0, 43 + bob + p * 9, 1.3, 1.3, 1.3, bubble, { rim: bubbleRim, nu: 8, nv: 6 });
    }
    twinkle(f, 6, [27, 2, 15 + bob], hx("#ffe566"));
    twinkle(f, 22, [-6, 12, 27 + bob], hx("#ffe566"));
    twinkle(f, 38, [27, 2, 15 + bob], hx("#ffe566"));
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
return veh_yellow_submarine_iso;
},
function(){
const veh_camping_van_iso = (() => {
  // キャンピングバン　12fps・48コマ（2:1アイソメ立体）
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

  OX = 42.5; OY = 56; Z = 0.94;
  const cream = ramp("#fdf0cc", 0.42), aqua = ramp("#6fc6e2", 0.46), chrome = ramp("#e4ebf6", 0.45), dark = ramp("#3f3a56"), tire = ramp("#453c55", 0.5);
  const glass = ramp("#34648f", 0.45), pane = hx("#bfeaff"), orange = ramp("#f08c34"), brown = ramp("#a8673a"), leather = ramp("#d99a52"), green = ramp("#6db561");
  const lamp = hx("#fff3a0"), lampD = hx("#ffc23c"), shade = hx("#8c85a8"), puff = ramp("#eeeef8", 0.3), puffRim = hx("#8d8fb4"), tail = hx("#ff5a48");
  const pow = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);

  function side(x, z) {
    for (const [a, b, curtain] of [[-16.5, -8.5, false], [-5.5, 2.5, true], [5.5, 14, true]]) {
      if (x > a - 0.9 && x < b + 0.9 && z > 17.8 && z < 25.2) {
        if (x < a || x > b || z < 18.7 || z > 24.3) return chrome;
        if (curtain && x > b - 2.6 + (z < 21 ? 1 : 0)) return orange;
        const d = x - a + z - 18.7;
        return d > 5.4 && d < 7 ? pane : glass;
      }
    }
    return null;
  }

  function build(f, t) {
    const bounce = Math.round(Math.abs(Math.sin(t * 2)) * 1.4);

    // 地面の影
    surf((u, v) => [Math.cos(u * TAU) * 23 * v, Math.sin(u * TAU) * 13.5 * v, -0.5], 36, 1, shade, { wrap: true, rim: 0 });

    // タイヤ
    const spin = (f % 8) / 8;
    for (const x of [-12.5, 12.5]) {
      for (const y0 of [-12.6, 8]) {
        group(() => {
          surf((u, v) => [x + Math.cos(u * TAU) * 6.2, y0 + v * 4.6, 6 + Math.sin(u * TAU) * 6.2], 22, 1, tire, { wrap: true });
          surf((u, v) => [x + Math.cos(u * TAU) * 6.2 * v, y0 + 4.6, 6 + Math.sin(u * TAU) * 6.2 * v], 22, 5, (u, v) => {
            if (v > 0.62) return tire;
            if (v < 0.2) return dark;
            return (u * 3 + spin * 3) % 1 < 0.42 ? chrome : dark;
          }, { wrap: true });
        });
      }
    }

    move(p => [p[0] - (p[0] > 8 ? Math.max(0, p[2] - 16) * 0.24 * Math.min(1, (p[0] - 8) / 10) : 0), p[1], p[2] + bounce], () => {
      // 丸みのある箱型の車体
      surf((u, v) => {
        const a = u * TAU, b = (v - 0.5) * Math.PI, c = pow(Math.cos(b), 0.28);
        return [20.5 * c * pow(Math.cos(a), 0.22), 11.6 * c * pow(Math.sin(a), 0.22), 17 + 11 * pow(Math.sin(b), 0.34)];
      }, 56, 32, (u, v, x, y, z) => {
        const front = x > 18.6, left = y > 9.4;
        if (left && (Math.hypot(x - 12.5, z - 6) < 7.8 || Math.hypot(x + 12.5, z - 6) < 7.8)) return dark;
        if (front) {
          if (z > 18.6 && z < 25.4 && Math.abs(y) < 9.4) {
            if (Math.abs(y) < 0.65) return chrome;
            const d = z + y * 0.7;
            return d > 22.5 && d < 25 ? pane : glass;
          }
          const d = Math.hypot(Math.abs(y) - 7, z - 11.6);
          if (d < 2.1) return z > 12 ? lamp : lampD;
          if (d < 3.3) return chrome;
          if (z <= 15.2 && z > 9 + Math.abs(y) * 0.85) return cream;
        }
        if (left) {
          const w = side(x, z);
          if (w) return w;
          if (z < 14.6 && (Math.abs(x - 4) < 0.55 || Math.abs(x - 15) < 0.55)) return dark;
          if (z > 12.4 && z < 13.8 && x > 5.5 && x < 8.5) return chrome;
        }
        if (x < -19 && z > 10 && z < 14 && Math.abs(y - 8) < 2) return tail;
        if (z < 15) return aqua;
        return z < 16.8 ? chrome : cream;
      }, { wrap: true, solid: true });
      box(19.6, 22.6, -10.5, 10.5, 6.6, 9.2, chrome);
      box(-22.4, -19.6, -10.5, 10.5, 6.6, 9.2, chrome);

      // 屋根の荷台と荷物
      for (const x of [-14, 0, 10]) for (const y of [-7.5, 7.5]) stroke([[x, y, 27.5], [x, y, 30]], hx("#5b5570"), { w: 2 });
      for (const y of [-7.5, 7.5]) stroke([[-15, y, 30], [11, y, 30]], hx("#8a5a36"), { w: 2 });
      const hop = Math.round(Math.abs(Math.sin(t * 2 - 0.8)));
      move(p => [p[0], p[1], p[2] + hop * 0.8], () => {
        box(-13, -2, -5.5, 5.5, 29.4, 35, (u, v, x, y, z) => (Math.abs(x + 10) < 0.9 || Math.abs(x + 5) < 0.9 ? brown : leather));
        stroke([[-9, 0, 35.2], [-9, 0, 37], [-6, 0, 37], [-6, 0, 35.2]], hx("#6a3d22"));
        tube(u => [2.4, -7 + u * 14, 32], 3, (u, v) => (Math.abs(v - 0.3) < 0.06 || Math.abs(v - 0.7) < 0.06 ? cream : orange), { n: 14, m: 12 });
        for (const y of [-7, 7]) ball(2.4, y, 32, 0.8, 0.8, 3, orange);
        box(6.5, 11.5, -4.5, 4.5, 29.4, 33, green);
      });
    });

    // 後ろの排気
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k / 2) % 1;
      const r = p < 0.65 ? 1.3 + p * 2.8 : 3.1 * (1 - p) / 0.35 + 0.4;
      ball(-23 - p * 6, 6, 6 + p * 9, r, r, r, puff, { rim: puffRim });
    }
    if (f % 12 < 6) {
      const s = scr([21.5, 8, 11.6 + bounce]);
      spark(Math.floor(s[0]) + 1, Math.floor(s[1]), f % 12 < 3 ? 2 : 1, lampD);
    }
    twinkle(f, 28, [-4, 12, 27 + bounce], hx("#8fd8ff"));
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
return veh_camping_van_iso;
},
function(){
const veh_wooden_wagon_iso = (() => {
  // 木の荷馬車　12fps・48コマ（2:1アイソメ立体）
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

  OX = 43.3; OY = 55.3; Z = 0.955;
  const wood = ramp("#b8743c"), woodL = ramp("#d99c5a"), woodD = ramp("#80492a"), cloth = ramp("#f6e9cc", 0.45), clothD = ramp("#d8c49c"), iron = ramp("#69728a");
  const inside = ramp("#4a2a22", 0.6), hoop = ramp("#8d97ae"), glow = hx("#fff2a0"), glowD = hx("#ffb430"), shade = hx("#8c85a8"), dust = ramp("#e2cda8", 0.35), dustRim = hx("#9a7d68");
  const pow = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);

  // 車輪。鉄の外周・木の輪・回る輻
  function wheel(x, y, r, a) {
    group(() => {
      tube(u => [x + Math.cos(u * TAU) * r, y, r + Math.sin(u * TAU) * r], 1.6, (u, v, px, py, pz) => ((px - x) * (px - x) + (pz - r) * (pz - r) > (r + 0.6) * (r + 0.6) ? iron : wood), { n: 28, m: 8, solid: true });
      for (let k = 0; k < 8; k++) {
        const b = a + k * TAU / 8;
        tube(u => [x + Math.cos(b) * r * u, y, r + Math.sin(b) * r * u], 0.85, woodL, { n: 2, m: 5, solid: true });
      }
      ball(x, y + 0.8, r, 2.6, 2.2, 2.6, woodD);
      ball(x, y + 2.8, r, 1.1, 0.8, 1.1, hoop);
    });
  }

  function build(f, t) {
    const turn = -(f / 48) * TAU / 4;
    const jolt = Math.sin(t * 4) > 0.5 ? 0.8 : 0;
    surf((u, v) => [-2 + Math.cos(u * TAU) * 22 * v, Math.sin(u * TAU) * 13 * v, -1], 36, 1, shade, { wrap: true, rim: 0 });

    wheel(-11, -12, 10, turn + 0.3);
    wheel(9, -12, 8.2, turn + 0.7);

    move(p => [p[0], p[1], p[2] + jolt], () => {
      // 引き手の長柄
      for (const y of [-5.5, 5.5]) tube(u => [13 + u * 13.5, y * (1 - u * 0.2), 13 - u * 3.5], 1.15, wood, { n: 8, m: 8 });
      tube(u => [23.5, -5 + u * 10, 10.6], 0.9, woodD, { n: 4, m: 6 });

      // 荷台
      box(-18, 13, -10.2, 10.2, 11, 18.4, (u, v, x, y, z) => {
        for (const b of [-17, -6.5, 4, 12]) if (Math.abs(x - b) < 0.75) return z > 16 || z < 13 ? hoop : iron;
        if (z > 17.2) return woodL;
        if (Math.abs(z - 14.6) < 0.55) return woodD;
        return (x * 3 + z * 11 + 90) % 13 < 1.2 ? woodD : wood;
      });
      box(12.5, 17, -8.5, 8.5, 17, 18.8, woodL);

      // 幌（骨の間がふくらむ）
      move(p => [p[0], p[1] + Math.sin(t * 2) * 0.7 * Math.max(0, p[2] - 18) / 16, p[2]], () => {
        const arch = (a, x, k = 1) => {
          const rib = Math.pow(Math.abs(Math.sin((x + 17) / 7 * Math.PI)), 0.6);
          const s = (0.93 + 0.09 * rib) * k;
          return [x, 11 * s * pow(Math.cos(a), 0.85), 18 + 16.5 * s * pow(Math.sin(a), 0.75)];
        };
        surf((u, v) => arch(u * Math.PI, -17 + 28 * v), 18, 34, (u, v, x, y, z) => {
          const rib = Math.abs(Math.sin((x + 17) / 7 * Math.PI));
          if (rib < 0.2) return clothD;
          if (u < 0.085 || u > 0.915) return (x + 30) % 4 < 1.3 ? woodD : clothD;
          if (x > -9 && x < -4.5 && z > 22 && z < 27 && y > 0) return clothD;
          return cloth;
        });
        // 後ろの絞り布
        surf((u, v) => { const p = arch(u * Math.PI, -17); return [-17 - v * 2.5, p[1] * (1 - v * 0.9), 23 + (p[2] - 23) * (1 - v * 0.9)]; }, 24, 3,
          (u, v) => ((u * 12) % 1 < 0.25 ? clothD : cloth));
        // 前の開口部
        surf((u, v) => { const p = arch(u * Math.PI, 11, 0.95); return [9.6, p[1] * v, 18 + (p[2] - 18) * v]; }, 24, 3, inside);
        tube(u => arch(u * Math.PI, 11.2), 1.2, cloth, { n: 26, m: 8 });
      });

      // 積み荷の樽と麻袋
      cyl(11.4, -3.2, 18, 26, 3.2, 3.2, (u, v, x, y, z) => (z < 19.4 || Math.abs(z - 23.4) < 0.8 ? iron : wood), { cap: woodL });
      ball(11.6, 4, 21, 2.6, 3.4, 3.2, clothD);
      ball(11.6, 4, 24.6, 1.2, 1.4, 1.2, woodD);

      // 揺れるランタン
      const sw = Math.sin(t * 2 + 1) * 1.1;
      stroke([[12, 11, 26], [14.5, 11.4, 25], [14.5 + sw * 0.4, 11.4, 22.6]], hx("#3f3a56"));
      box(13.2 + sw * 0.6, 16 + sw * 0.6, 10.2, 13, 18.6, 22.6, (u, v, x, y, z) => (z > 21.6 || z < 19.4 ? iron : (f % 8 < 4 ? glow : glowD)));
    });

    wheel(-11, 13, 10, turn);
    wheel(9, 13, 8.2, turn + 0.4);

    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      const r = p < 0.6 ? 0.9 + p * 3 : 2.7 * (1 - p) / 0.4 + 0.3;
      ball(-20 - p * 6, 10 - k * 2, 1.5 + p * 5, r, r, r * 0.85, dust, { rim: dustRim });
    }
    twinkle(f, 12, [15, 13, 21], glowD);
    twinkle(f, 34, [-4, 9, 30], glowD);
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
return veh_wooden_wagon_iso;
},
function(){
const veh_magic_broom_iso = (() => {
  // 空飛ぶ魔法ほうき　12fps・48コマ（2:1アイソメ立体）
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

  OX = 35; OY = 51.3; Z = 0.955;
  const wood = ramp("#a86433"), woodD = ramp("#73401f"), woodL = ramp("#c98a4c"), straw = ramp("#f4c440"), strawL = ramp("#ffdf74", 0.4), strawD = ramp("#cc8a22"), tip = ramp("#a8641c");
  const rope = ramp("#d8a864"), red = ramp("#e0303c"), redD = ramp("#a81c38");
  const starY = hx("#ffb818"), starP = hx("#ff6fa8"), starC = hx("#3fb4f0"), dustY = hx("#f0a91c");

  const B = [1, 0, 17.6], D = unit([22, 0, -9]), side = [0, 1, 0], up = cross(D, side);
  const LEN = 25;
  const radius = s => 2.6 + 9 * Math.pow(s, 0.8);
  // 穂の軸まわりの点。s は根元0→先端1
  function around(s, a, k = 1) {
    const r = radius(s) * k, c = Math.cos(a) * r * 1.12, n = Math.sin(a) * r * 0.86;
    return [0, 1, 2].map(i => B[i] + D[i] * s * LEN + side[i] * c + up[i] * n);
  }

  function build(f, t) {
    const hover = Math.sin(t) * 2.2;
    move(p => [p[0], p[1], p[2] + hover], () => {
      // 木の柄
      const handle = bez([-25, 0, 29], [-18, 0, 30], [-9, 0, 19], [3, 0, 17.4]);
      tube(handle, u => 1.7 + Math.sin(u * Math.PI * 3) * 0.2, (u, v) => {
        if (Math.abs(v - 0.44) < 0.035) return woodD;
        return Math.sin(v * 38 + Math.sin(u * TAU) * 2.4) > 0.72 ? woodD : (u > 0.55 && u < 0.72 ? woodL : wood);
      }, { n: 30, m: 12 });
      ball(-25, 0, 29, 2.1, 2.1, 2.1, woodL);
      tube(bez([-16, 0, 27], [-17, 1, 30], [-16, 2, 32], [-14, 3, 33]), 0.85, wood, { n: 8, m: 6 });

      // 穂
      const STR = 26;
      const len = a => 1 - 0.15 * hash(Math.floor(a * STR / TAU) % STR, 3);
      surf((u, v) => {
        const a = u * TAU, s = v * len(a), p = around(s, a);
        p[2] += Math.sin(t * 2 + a * 2) * 1.1 * v * v;
        return p;
      }, STR * 3, 18, (u, v) => {
        const k = u * STR, i = Math.floor(k) % STR;
        if (v > 0.9) return tip;
        if (k % 1 < 0.3 && v > 0.2) return strawD;
        if (v > 0.62 + hash(i, 9) * 0.25) return strawD;
        return hash(i, 5) > 0.55 ? strawL : straw;
      }, { wrap: true });
      surf((u, v) => {
        const a = u * TAU, p = around(len(a), a, 1 - v), c = around(0.66, 0, 0);
        p[2] += Math.sin(t * 2 + a * 2) * 1.1 * (1 - v);
        return [0, 1, 2].map(i => p[i] * (1 - v) + c[i] * v);
      }, STR * 3, 2, (u) => ((u * STR) % 1 < 0.5 ? strawD : tip), { wrap: true });

      // 結び紐と赤いリボン
      for (const s of [0.03, 0.25]) tube(u => around(s, u * TAU, 1.06), 1.15, rope, { n: 30, m: 8 });
      tube(u => around(0.13, u * TAU, 1.1), 1.7, red, { n: 30, m: 8 });
      const knot = around(0.13, Math.PI * 0.42, 1.28);
      for (const [dx, dy] of [[-4.6, 1.5], [3.2, 4.6]]) {
        tube(u => {
          const a = u * TAU, w = (1 - Math.cos(a)) / 2;
          return [knot[0] + dx * w + Math.sin(a) * dy * 0.22, knot[1] + dy * w - Math.sin(a) * dx * 0.22, knot[2] + 4.2 * w + Math.sin(a) * 1.8];
        }, 1.35, red, { n: 18, m: 8 });
      }
      for (const [ex, ey, ez, ph] of [[14, 6, 7, 0], [9, 9, 0, 1.7]]) {
        surf((u, v) => {
          const wave = Math.sin(v * 6 - t * 3 + ph) * 2.1 * v, w = (u - 0.5) * (2.4 + v * 1.8) * (1 - Math.max(0, v - 0.82) * 4 * (1 - Math.abs(u - 0.5) * 2));
          return [knot[0] + ex * v + w * 0.4, knot[1] + ey * v + w * 0.5, knot[2] + ez * v + wave + w * 0.8];
        }, 4, 16, (u, v) => (Math.sin(v * 6 - t * 3 + ph) > 0.2 ? redD : red));
      }
      ball(knot[0], knot[1], knot[2], 2.1, 2.1, 2.1, red);
    });

    // 穂先からこぼれる星粒
    const trail = [[20, 4, 14, starY], [24, -8, 12, starP], [16, 10, 3, starC], [10, 4, 0, starY], [20, -6, 24, starC], [-14, -4, 14, starY], [-4, 8, 35, starP], [13, -10, 27, starY]];
    trail.forEach(([x, y, z, c], k) => {
      const p = (f / 48 * 2 + k * 0.37) % 1;
      const s = scr([x + p * 7, y, z - p * 3 + hover * 0.5]);
      const r = [0, 1, 2, 3, 2, 1, 1, 0][Math.floor(p * 8)];
      if (r > 0) spark(Math.round(s[0]), Math.round(s[1]), r, c);
      else dot(s[0], s[1], c);
    });
    for (let k = 0; k < 10; k++) {
      const p = (f / 48 * 2 + k / 10) % 1;
      if ((f + k) % 4 === 0) continue;
      const s = scr([22 + p * 9, Math.sin(k * 2.3) * 9, 6 + Math.cos(k * 1.7) * 7 - p * 3 + hover]);
      dot(s[0], s[1], dustY);
      if (k % 3 === 0) dot(s[0] + 1, s[1], dustY);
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
return veh_magic_broom_iso;
},
function(){
const nat_blue_bellflower_iso = (() => {
  // 青いキキョウ　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 62;
  const violet = ramp("#5448e6", 0.5, 0.5), violetD = ramp("#3c32b4", 0.5, 0.5), lilac = ramp("#9288fa", 0.42, 0.5), throat = ramp("#e9e6ff", 0.3), veinC = ramp("#3b33a8");
  const stemC = ramp("#4f9a48"), leafC = ramp("#48a04a"), leafL = ramp("#8fd068", 0.4), budC = ramp("#7068e8", 0.5, 0.7), budG = ramp("#9ac488");
  const pollen = hx("#fff08a"), cream = hx("#fffbe8"), soil = ramp("#8a6248"), moss = ramp("#6aa84a");

  // 星形の5弁花。cup は椀の深さ
  function bloom(C, n, R, spin, t) {
    const F = basis(C, n, spin);
    for (let k = 0; k < 5; k++) {
      const flut = Math.sin(t * 2 + k * 1.3) * R * 0.04;
      surf((u, v) => {
        const s = u * 2 - 1;
        const ang = k * TAU / 5 + s * TAU / 10 * (1 - 0.14 * v * v);
        const r = R * v * (1 - 0.34 * Math.pow(Math.abs(s), 1.25) * v);
        const h = R * (0.52 * Math.pow(v, 0.75) - 0.42 + 0.09 * Math.abs(s) * v - 0.16 * Math.pow(v, 5)) + flut * v * v;
        return F(Math.cos(ang) * r, Math.sin(ang) * r, h);
      }, 8, 9, (u, v) => {
        const s = Math.abs(u * 2 - 1);
        if (v < 0.2) return throat;
        if (v < 0.34 && s < 0.6) return lilac;
        if (s < 0.09 && v < 0.82) return veinC;
        if (Math.abs(s - 0.52) < 0.085 && v < 0.66) return violetD;
        return s > 0.86 || v > 0.93 ? lilac : violet;
      });
    }
    // 雄しべと星形の柱頭
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 + 0.62;
      stroke([F(0, 0, -R * 0.2), F(Math.cos(a) * R * 0.16, Math.sin(a) * R * 0.16, R * 0.18)], cream, { lift: 1, line: 0, rim: 0 });
    }
    const top = F(0, 0, R * 0.22);
    stroke([F(0, 0, -R * 0.28), top], cream, { w: 2, lift: 2, line: 0, rim: 0 });
    ball(top[0], top[1], top[2], R * 0.08, R * 0.08, R * 0.08, (u, v) => pollen, { lift: 3, nu: 8, nv: 5 });
  }

  function leaf(from, to, w, fold) {
    const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], side = unit(cross([0, 0, 1], d));
    surf((u, v) => {
      const s = u * 2 - 1, wd = w * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.04)), 0.9) * (1 - v * v * 0.35);
      return [from[0] + d[0] * v + side[0] * s * wd, from[1] + d[1] * v + side[1] * s * wd,
        from[2] + d[2] * v + Math.abs(s) * fold + Math.sin(v * Math.PI) * 3];
    }, 4, 10, (u, v) => {
      const s = Math.abs(u * 2 - 1);
      if (s < 0.1 && v < 0.85) return leafL;
      return Math.abs((v * 4.2 - s * 1.1) % 1) < 0.14 && s < 0.75 ? leafL : leafC;
    });
  }

  function build(f, t) {
    const sway = Math.sin(t);
    // 株元の土
    ball(0, 0, -1, 10, 10, 3.2, (u, v, x, y, z) => (hash(Math.floor(x / 2), Math.floor(y / 2)) > 0.62 ? moss : soil));

    move(p => {
      const k = Math.pow(Math.max(0, p[2]) / 34, 2);
      return [p[0] + sway * 1.9 * k, p[1] - sway * 1.9 * k, p[2]];
    }, () => {
      tube(bez([0, 0, 0], [4, 1, 12], [-3, -1, 24], [-1, 0, 32]), 1.25, stemC, { n: 24 });
      tube(bez([0, 0, 6], [-6, 4, 10], [-11, 7, 13], [-11, 8, 18]), 0.95, stemC, { n: 16 });
      tube(bez([0, 0, 14], [6, -2, 20], [13, -6, 23], [14, -8, 30]), 0.9, stemC, { n: 16 });
      tube(bez([1, 0, 9], [6, 4, 14], [11, 7, 14], [12, 9, 17]), 0.8, stemC, { n: 10 });

      leaf([0, 1, 5], [-5, 19, 6], 5.2, 2);
      leaf([1, 0, 7], [19, -3, 8], 5, 2);
      leaf([0, 0, 17], [-17, -2, 22], 4.2, 1.6);
      leaf([0, -1, 19], [3, -17, 24], 4, 1.6);

      bloom([1, 3, 36], [0.34, 0.46, 0.82], 19.5, 0.32 + sway * 0.04, t);
      ball(-1, 0, 31, 3, 3, 3.4, budG);
      bloom([-12, 9, 20], [0.02, 0.72, 0.7], 9.5, 1.1 - sway * 0.05, t + 2);

      // 風船形のつぼみ
      const bud = (x, y, z, r, mat) => {
        surf((u, v) => {
          const a = u * TAU, b = (v - 0.5) * Math.PI, k = r * (1 + 0.11 * Math.cos(a * 5)) * Math.cos(b);
          return [x + Math.cos(a) * k, y + Math.sin(a) * k, z + Math.sin(b) * r * 0.92 + Math.pow(v, 6) * r * 0.55];
        }, 40, 14, (u, v) => (v < 0.2 ? budG : Math.abs(((u * 5) % 1) - 0.5) < 0.08 ? veinC : mat), { wrap: true });
        ball(x, y, z - r * 0.85, r * 0.5, r * 0.5, r * 0.45, stemC);
      };
      bud(14, -8, 33, 5.6, budC);
      bud(12, 9, 19, 3.4, lilac);
    });

    twinkle(f, 4, [13 + sway, 3, 45], hx("#8fc8ff"));
    twinkle(f, 26, [-12 + sway, 4, 37], hx("#8fc8ff"));
    // 涼風の粒
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 + k / 3) % 1;
      const x = 8 + p * 24 + k * 9, y = 20 + k * 11 + Math.sin(p * TAU * 2) * 2;
      if (p > 0.1 && p < 0.9) {
        for (let j = 0; j < 4; j++) dot(x + j - 2, y - Math.round(j / 2), hx("#9fc4ee"));
      }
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
return nat_blue_bellflower_iso;
},
function(){
const nat_orange_marigold_iso = (() => {
  // 橙のマリーゴールド　12fps・48コマ（2:1アイソメ立体）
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

  OX = 36.5; OY = 59; Z = 0.91;
  const layers = [
    [ramp("#ee6410", 0.48), ramp("#ff9a1c", 0.42)],
    [ramp("#f57a10", 0.46), ramp("#ffac22", 0.4)],
    [ramp("#fb8c12", 0.44), ramp("#ffbe30", 0.38)],
    [ramp("#ff9e14", 0.42), ramp("#ffd044", 0.36)],
    [ramp("#ffae1a", 0.4), ramp("#ffdc58", 0.34)]
  ];
  const deep = ramp("#c84a0c", 0.5), stemC = ramp("#4c9440"), leafC = ramp("#3f9246"), leafL = ramp("#76bc52", 0.4);
  const soil = ramp("#8a6248"), moss = ramp("#6aa84a"), gold = hx("#ffc61a");

  // 切れ込みの深い葉
  function frond(from, to, w) {
    const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], side = unit(cross([0, 0, 1], d));
    surf((u, v) => {
      const s = u * 2 - 1;
      const tooth = 0.45 + 0.55 * Math.pow(Math.abs(Math.sin(v * Math.PI * 4)), 0.6);
      const wd = w * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.07)) * (Math.abs(s) > 0.3 ? tooth : 1);
      const fwd = Math.abs(s) * 0.08;
      return [from[0] + d[0] * (v + fwd) + side[0] * s * wd, from[1] + d[1] * (v + fwd) + side[1] * s * wd,
        from[2] + d[2] * v + Math.sin(v * Math.PI) * 4 - Math.abs(s) * 1.5];
    }, 6, 24, (u, v) => {
      const s = Math.abs(u * 2 - 1);
      return s < 0.14 || Math.abs((v * 4 - s * 0.55) % 1 - 0.55) < 0.09 ? leafL : leafC;
    });
  }

  function build(f, t) {
    const sway = Math.sin(t);
    ball(0, 0, -1, 10, 10, 3.2, (u, v, x, y) => (hash(Math.floor(x / 2), Math.floor(y / 2)) > 0.62 ? moss : soil));

    move(p => {
      const k = Math.pow(Math.max(0, p[2]) / 30, 2);
      return [p[0] + sway * 2.2 * k, p[1] - sway * 2.2 * k, p[2]];
    }, () => {
      tube(bez([0, 0, 0], [3, 0, 9], [-3, -1, 18], [0, 0, 28]), 1.6, stemC, { n: 22 });
      frond([0, 1, 7], [-8, 22, 7], 6.2);
      frond([1, 0, 6], [23, -6, 6], 6.2);
      frond([0, -1, 14], [-18, -8, 17], 5);
      frond([1, 1, 3], [13, 13, 2], 4.6);

      const F = basis([0, 0, 30], [0.26, 0.34, 0.9], 0.2 + sway * 0.05);
      ball(0, 0, 27, 5.5, 5.5, 4.5, stemC);
      // [枚数, 長さ, 持ち上がり, 垂れ, 基準高さ, ずれ]
      const rings = [[13, 20.5, 5, 6, -3, 0], [12, 16.5, 8.5, 4.5, -1, 0.5], [10, 13, 11, 3, 0.5, 0.2], [8, 9.5, 12, 2, 2, 0.65], [6, 6, 11, 0.5, 4, 0.1]];
      rings.forEach(([n, len, lift, droop, z0, ph], i) => {
        const [main, light] = layers[i];
        for (let k = 0; k < n; k++) {
          const base = (k + ph) * TAU / n;
          const wob = Math.sin(t * 2 + k * 2.1 + i) * 0.35;
          surf((u, v) => {
            const s = u * 2 - 1;
            const ang = base + s * Math.PI / n * 1.18;
            const r = 0.8 + v * len * (1 - 0.2 * Math.pow(Math.abs(s), 3) * v + 0.04 * Math.cos(s * 3 * Math.PI) * v);
            const h = z0 + lift * Math.pow(v, 0.75) - droop * v * v * v + Math.sin(s * 2.5 * Math.PI + k) * v * v * 1.1 - Math.abs(s) * 0.9 + wob * v;
            return F(Math.cos(ang) * r, Math.sin(ang) * r, h);
          }, 5, 5, (u, v) => {
            const s = Math.abs(u * 2 - 1);
            if (v > 0.84 || (s > 0.8 && v > 0.45)) return light;
            return v < 0.46 ? deep : main;
          });
        }
      });
      // 中心の細かい花びら
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4, r = Math.sqrt(k) * 1.25, p = F(Math.cos(a) * r, Math.sin(a) * r, 13 - r * 0.6);
        ball(p[0], p[1], p[2], 1.7, 1.7, 1.7, layers[4][k % 2], { nu: 8, nv: 6 });
      }
    });

    twinkle(f, 8, [-8 + sway, 8, 45], gold);
    twinkle(f, 30, [12 + sway, -9, 42], gold);
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 + k / 3) % 1;
      const s = scr([17 - k * 14 + p * 7, -14 + k * 12 - p * 5, 20 + k * 6 + Math.sin(p * TAU) * 4]);
      if (p > 0.15 && p < 0.85) { dot(s[0], s[1], gold); dot(s[0] + 1, s[1], hx("#fff0a0")); }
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
return nat_orange_marigold_iso;
},
function(){
const nat_white_lily_iso = (() => {
  // 白いユリの花　12fps・48コマ（2:1アイソメ立体）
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

  OX = 39.2; OY = 61.5; Z = 0.9;
  const petal = ["#8f84ac", "#bcb4d6", "#e2dff0", "#f8f6fd", "#ffffff"].map(hx);
  const inner = ["#968bb0", "#c6bedc", "#e9e6f4", "#fdfcff", "#ffffff"].map(hx);
  const throat = ramp("#d6e878", 0.4), rib = ramp("#cfe0b8", 0.4), freck = ramp("#e0c858");
  const stemC = ramp("#4d9a48"), leafC = ramp("#3d9050"), leafL = ramp("#8cc868", 0.4), soil = ramp("#8a6248"), moss = ramp("#6aa84a");
  const filament = hx("#a6cc5c"), anther = ramp("#f29a12"), gold = hx("#ffcc22");

  function blade(a, b, c, d, w) {
    const path = bez(a, b, c, d);
    const side = unit(cross([0, 0, 1], [d[0] - a[0], d[1] - a[1], 0]));
    surf((u, v) => {
      const p = path(v), s = u * 2 - 1, wd = w * Math.sin(Math.PI * Math.min(1, v * 0.88 + 0.1));
      return [p[0] + side[0] * s * wd, p[1] + side[1] * s * wd, p[2] + Math.abs(s) * 2];
    }, 4, 14, (u) => (Math.abs(u - 0.5) < 0.07 ? leafL : Math.abs(Math.abs(u - 0.5) - 0.27) < 0.05 ? leafL : leafC));
  }

  function build(f, t) {
    const sway = Math.sin(t);
    ball(0, 0, -1, 10, 10, 3, (u, v, x, y) => (hash(Math.floor(x / 2), Math.floor(y / 2)) > 0.62 ? moss : soil));

    move(p => {
      const k = Math.pow(Math.max(0, p[2]) / 34, 2);
      return [p[0] + sway * 2 * k, p[1] - sway * 2 * k, p[2]];
    }, () => {
      const n = unit([0.36, 0.46, 0.8]), C = [1, 2, 33];
      const base = [C[0] - n[0] * 7, C[1] - n[1] * 7, C[2] - n[2] * 7];
      tube(bez([0, 0, 0], [-5, -2, 12], [-6, -5, 22], base), 1.5, stemC, { n: 24 });
      blade([0, 0, 4], [-4, 10, 18], [-8, 18, 20], [-10, 25, 12], 4);
      blade([0, 0, 6], [10, -5, 20], [19, -9, 21], [27, -13, 13], 4);
      blade([0, 0, 2], [5, 7, 9], [11, 14, 9], [15, 17, 4], 3);

      // つぼみ
      tube(bez([-4, -3, 16], [-9, -2, 22], [-13, 3, 24], [-14, 4, 28]), 1, stemC, { n: 12 });
      const budPath = bez([-14, 4, 28], [-15, 4, 32], [-17, 5, 36], [-18, 5, 41]);
      tube(budPath, u => 0.9 + 2.9 * Math.sin(Math.PI * Math.min(1, u * 0.93 + 0.03)), (u, v) => (v < 0.24 ? rib : (u * 3) % 1 < 0.14 ? rib : petal), { n: 18, m: 18 });

      // 6枚の花びら（内側3枚を幅広く手前に重ねる）
      const F = basis(C, n, 0.2 + sway * 0.04);
      for (let k = 0; k < 6; k++) {
        const wide = k % 2, a0 = k * TAU / 6 + 0.12, flut = Math.sin(t * 2 + k * 1.7) * 0.7;
        surf((u, v) => {
          const s = u * 2 - 1;
          const r = 1.6 + 22 * Math.pow(v, 1.05) - 2.4 * v * v * v;
          const w = (wide ? 7.6 : 5.8) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(v, 0.82))), 0.85) + 1.3 * (1 - v);
          const h = -7 + 16 * Math.pow(v, 0.55) - 8.5 * Math.pow(v, 3) + 2.4 * s * s * Math.sin(Math.PI * v) + flut * v * v + (wide ? 0.5 : -0.8);
          return F(Math.cos(a0) * r - Math.sin(a0) * s * w, Math.sin(a0) * r + Math.cos(a0) * s * w, h);
        }, 10, 14, (u, v) => {
          const s = Math.abs(u * 2 - 1);
          if (v < 0.24) return throat;
          if (s < 0.1 && v < 0.74) return v < 0.45 ? throat : rib;
          if (wide && v > 0.27 && v < 0.45 && s < 0.5 && hash(Math.floor(u * 9), Math.floor(v * 16), k) > 0.82) return freck;
          return wide ? inner : petal;
        });
      }
      // 雄しべと雌しべ
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + 0.65, tip = F(Math.cos(a) * 8, Math.sin(a) * 8, 11 + (k % 2) * 2);
        stroke([F(0, 0, 0), F(Math.cos(a) * 3, Math.sin(a) * 3, 8), tip], filament, { lift: 4, rim: 0, line: 0 });
        ball(tip[0], tip[1], tip[2], 1.55, 1.55, 1.25, anther, { lift: 6, nu: 8, nv: 6, line: 1 });
      }
      const top = F(0.5, 1.5, 17);
      stroke([F(0, 0, 0), top], filament, { w: 2, lift: 5, rim: 0, line: 0 });
      ball(top[0], top[1], top[2], 1.7, 1.7, 1.5, throat, { lift: 7, nu: 8, nv: 6 });
    });

    twinkle(f, 3, [-7 + sway, 14, 46], gold);
    twinkle(f, 20, [17 + sway, -8, 44], gold);
    twinkle(f, 34, [12 + sway, 14, 36], hx("#8fd0ff"));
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
return nat_white_lily_iso;
},
function(){
const nat_red_camellia_iso = (() => {
  // 赤い椿の花　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40.5; OY = 57; Z = 0.955;
  const red = ramp("#de1a2c", 0.52, 0.35), redD = ramp("#a80e2c", 0.52, 0.35), redL = ramp("#f8484a", 0.4, 0.3), heart = ramp("#8c0c2c", 0.5, 0.3);
  const leafC = ramp("#1a7042", 0.55, 0.4), leafD = ramp("#125638", 0.55, 0.4), leafL = ramp("#56ac60", 0.4, 0.5), gloss = ramp("#8ad48a", 0.4, 0.6);
  const white = hx("#fff4d8"), whiteD = hx("#e8cfa0"), yellow = ramp("#ffd21e"), wood = ramp("#7a5038");
  const dew = ramp("#bfeaff", 0.35), dewRim = hx("#2e6e8a");

  // 光沢のある葉。先がとがり、中央で軽く折れる
  function leaf(a, len, w, z0, z1, mat) {
    const d = [Math.cos(a), Math.sin(a), 0], side = [-d[1], d[0], 0];
    surf((u, v) => {
      const s = u * 2 - 1;
      const wd = w * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.06)), 0.8) * (1 - Math.pow(v, 5) * 0.55) * (1 + 0.06 * Math.abs(Math.sin(v * 30)));
      const r = 4 + len * v;
      return [d[0] * r + side[0] * s * wd, d[1] * r + side[1] * s * wd, z0 + (z1 - z0) * v + Math.sin(v * Math.PI) * 4 + Math.abs(s) * 2.6];
    }, 8, 18, (u, v) => {
      const s = u * 2 - 1, q = Math.abs(s);
      if (q < 0.09 && v < 0.86) return leafL;
      if (Math.abs((v * 4.5 - q * 1.2) % 1) < 0.13 && q < 0.7) return leafL;
      if (s < -0.34 && s > -0.66 && v > 0.3 && v < 0.62) return gloss;
      return mat;
    });
  }

  // 丸い花びら。先端に小さな切れ込み
  function petals(F, n, R, cup, offset, t, spread, mats) {
    for (let k = 0; k < n; k++) {
      const a0 = k * TAU / n + offset, flut = Math.sin(t * 2 + k * 2.3) * 0.55, mat = mats[k % mats.length];
      surf((u, v) => {
        const s = u * 2 - 1;
        const ang = a0 + s * spread * Math.min(1, 0.35 + v * 1.1);
        const notch = 1 - 0.11 * Math.exp(-s * s / 0.035) * v * v;
        const r = R * v * (1 - 0.24 * s * s * s * s) * notch;
        const h = cup * Math.pow(v, 1.7) + s * 0.9 * v + flut * v * v + (k % 2) * 0.6 * v;
        return F(Math.cos(ang) * r, Math.sin(ang) * r, h);
      }, 12, 9, (u, v) => {
        const s = Math.abs(u * 2 - 1);
        if (v < 0.3) return heart;
        if (v > 0.9 || (s > 0.86 && v > 0.55)) return redL;
        if (v < 0.66 && (Math.abs(s - 0.34) < 0.06 || s < 0.04)) return redD;
        return mat;
      });
    }
  }

  function build(f, t) {
    const sway = Math.sin(t);
    tube(bez([-1, 0, 0], [3, 1, 5], [-2, 0, 9], [0, 0, 15]), 1.8, wood, { n: 12 });
    tube(bez([0, 0, 5], [-6, 3, 6], [-9, 6, 6], [-13, 10, 5]), 1.1, wood, { n: 8 });

    move(p => [p[0] + sway * 0.6, p[1] - sway * 0.6, p[2]], () => {
      leaf(2.42, 20, 9.4, 10, 12, leafC);
      leaf(-0.74, 20, 9.4, 10, 14, leafC);
      leaf(3.5, 22, 9, 14, 30, leafD);
      leaf(4.8, 21, 8.4, 14, 32, leafD);
      leaf(0.95, 22, 8.6, 8, 3, leafC);
    });

    move(p => [p[0] + sway * 1.1, p[1] - sway * 1.1, p[2]], () => {
      const F = basis([1, 1, 22], [0.36, 0.46, 0.8], 0.25 + sway * 0.04);
      ball(0, 0, 17, 5, 5, 4, leafD);
      petals(F, 5, 16, 7.5, 0, t, 0.86, [red, red]);
      petals(F, 4, 10.8, 9.5, 0.75, t + 1.2, 0.95, [redD, red]);
      // 筒状の雄しべ
      for (let k = 0; k < 16; k++) {
        const a = k * TAU / 16, ring = k % 2 ? 3.1 : 4.6;
        const tip = F(Math.cos(a) * ring, Math.sin(a) * ring, 12 + (k % 3) * 0.8);
        stroke([F(Math.cos(a) * 1.8, Math.sin(a) * 1.8, 2), tip], k % 3 ? white : whiteD, { lift: 3, rim: 0, line: 0 });
        ball(tip[0], tip[1], tip[2], 1.05, 1.05, 1.05, yellow, { lift: 4, nu: 7, nv: 5, line: 1 });
      }
      for (let k = 0; k < 4; k++) {
        const a = k * TAU / 4 + 0.5, p = F(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 12.6);
        ball(p[0], p[1], p[2], 1.1, 1.1, 1.1, yellow, { lift: 5, nu: 7, nv: 5, line: 1 });
      }
    });

    // 葉の朝露
    const drops = [[-15, 14.5, 16], [16, -12.5, 18.5], [12, 16, 12.5]];
    drops.forEach(([x, y, z], i) => {
      ball(x + sway * 0.6, y - sway * 0.6, z, 1.7, 1.7, 1.7, (u, v, a, b, c) => (c > z + 0.5 && a < x + 0.6 ? WHITE : dew), { rim: dewRim, lift: 3, nu: 10, nv: 7 });
      twinkle(f, i * 16 + 2, [x + sway * 0.6 - 1, y, z + 2], hx("#7fd4ff"));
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
return nat_red_camellia_iso;
}
]);
