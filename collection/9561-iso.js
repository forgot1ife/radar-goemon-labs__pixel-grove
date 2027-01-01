window.pixelBatch("9561-iso",[
function(){
const terr_frozen_lake_iso = (() => {
  // 凍った氷の湖　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  OY = 45;
  const snow = ramp("#d9e8fb", 0.34), drift = ramp("#c4daf5", 0.36), rock = ramp("#5a7198"), rock2 = ramp("#7b96ba");
  const ice = ramp("#72cbea", 0.4), deep = ramp("#45a3d6", 0.45), shallow = ramp("#a5e4f4", 0.35), crack = ramp("#e4fbff", 0.2), shade = ramp("#3884bd");
  const pine = ramp("#2e736f"), cap = ramp("#eef6ff", 0.3), bark = ramp("#6d4830");
  const A = 19;
  const lake = (x, y) => Math.pow((x - 2.5) / 13, 2) + Math.pow((y - 3) / 12, 2) + 0.1 * Math.sin(x * 0.55) * Math.cos(y * 0.45);
  const mound = (x, y, px, py, r, h) => h * Math.exp(-((x - px) * (x - px) + (y - py) * (y - py)) / (r * r));
  const height = (x, y) => {
    if (Math.pow(x / A, 4) + Math.pow(y / A, 4) > 1) return null;
    if (lake(x, y) < 1) return 1.5;
    return 4.2 + mound(x, y, -13, -11, 7, 3) + mound(x, y, 13, -12, 5, 2) + mound(x, y, -12, 13, 4, 1.6);
  };
  const cracks = [[-6, 2, 0, 5], [0, 5, 6, 2], [0, 5, -1, 11], [6, 2, 12, 5], [6, 2, 7, -4], [-1, 11, 4, 13]];
  const onCrack = (x, y) => cracks.some(([x0, y0, x1, y1]) => {
    const dx = x1 - x0, dy = y1 - y0, k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - x0 - dx * k, y - y0 - dy * k) < 0.55;
  });
  function tree(x, y, s, base) {
    group(() => {
      cyl(x, y, base - 2, base + 3, 1.3, 1.3, bark);
      for (let k = 0; k < 3; k++) {
        const z0 = base + 2 + k * 4 * s, r = (5.6 - k * 1.3) * s, h = 6.5 * s;
        cyl(x, y, z0, z0 + h, r, 0.3, (px, py, pz) => pz > z0 + h * 0.48 + noise(px * 1.3, py * 1.3) * 1.6 || pz < z0 + 0.9 && noise(px, py) > 0.55 ? cap : pine);
      }
    }, 1);
  }
  function build() {
    field(-A, -A, -7, A, A, 10, height, (x, y, z, nx, ny, nz) => {
      const l = lake(x, y);
      if (nz > 0.5 && z < 2.2 && l < 1.05) {
        if (onCrack(x, y)) return crack;
        if (onCrack(x - 0.9, y - 0.9)) return shade;
        return l > 0.76 ? shallow : l < 0.26 + 0.12 * Math.sin(x * 0.9 + y * 0.5) ? deep : ice;
      }
      if (nz > 0.5) return noise(x / 2, y / 2) > 0.86 ? drift : snow;
      if (l < 1.12) return z > 2.6 ? snow : shallow;
      const drip = 0.8 - noise((x - y) / 2.4, 3) * 2.6;
      if (z > drip) return snow;
      if (z > drip - 1) return drift;
      return mod(z + noise((x - y) / 5, 9) * 2.5, 3.6) < 1.1 ? rock2 : rock;
    });
    tree(-12, -8, 1.05, 6);
    tree(-4, -14, 0.82, 5);
    tree(13, -10, 0.72, 5);
    for (const [x, y, r] of [[-6, 16, 2.3], [-14, 8, 2.2], [-15, 3, 1.5]]) {
      ell(x, y, 4.6, r, r, r * 0.9, (px, py, pz, nx, ny, nz) => nz > 0.55 ? cap : rock, 3.5);
    }
  }
  function tint(t, c, x, y, z, f) {
    if (f !== 1 || z > 2.2 || z < 1 || lake(x, y) >= 1) return c;
    const b = x - y * 0.45 - (-27 + t * 54 / 48);
    if (Math.abs(b) < 1.5) return lift(c, 0.82);
    if (Math.abs(b) < 2.6 || Math.abs(b + 5.5) < 0.8) return lift(c, 0.45);
    return c;
  }
  function fx(t) {
    const spots = [[-4, 6, 1.5, 4], [8, 0, 1.5, 17], [4, 11, 1.5, 29], [11, 6, 1.5, 39]];
    for (const [x, y, z, at] of spots) {
      const p = proj(x, y, z);
      twinkle(t, at, p[0], p[1], hx("#c8f4ff"), p[2]);
    }
    for (let i = 0; i < 9; i++) {
      const u = mod(t + i * 37, 48) / 48, x = -14 + noise(i, 2) * 30 + Math.sin(u * TAU + i) * 2, y = -12 + noise(i, 5) * 22;
      const p = proj(x, y, 30 - u * 25);
      dot(p[0], p[1], WHITE, p[2]);
      dot(p[0] + 1, p[1] + 1, hx("#a9c8ee"), p[2]);
    }
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_frozen_lake_iso;
},
function(){
const terr_flower_meadow_iso = (() => {
  // お花畑の草原　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  OY = 41;
  const grass = ramp("#62c140"), grass2 = ramp("#7fd34c"), grass3 = ramp("#4aab3a"), soil = ramp("#8f5530"), soil2 = ramp("#a96a39"), pebble = ramp("#c99a68");
  const A = 19;
  const height = (x, y) => {
    if (Math.pow(x / A, 4) + Math.pow(y / A, 4) > 1) return null;
    return 3.4 + 1.6 * Math.sin(x * 0.22 + 1) * Math.cos(y * 0.2 - 0.4);
  };
  function build() {
    field(-A, -A, -8, A, A, 8, height, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const n = noise(x / 2, y / 2), m = Math.sin(x * 0.3 - y * 0.24) + Math.sin(y * 0.41 + 2);
        return n > 0.8 ? grass3 : m > 0.55 ? grass2 : n < 0.12 ? grass2 : grass;
      }
      const top = height(x - 1.2, y - 1.2), lip = (top === null ? 3 : top) - 1.4 - noise((x - y) / 1.7, 1) * 2.4;
      if (z > lip) return grass;
      if (z > lip - 0.9) return grass3;
      if (noise((x - y) / 1.6, z / 1.6) > 0.9) return pebble;
      return z < -3.5 ? soil : soil2;
    });
  }
  const kinds = [
    ["#ff4d5e", "#b3233f", "#ffe66b"], ["#ffd62e", "#d88a12", "#ff8a1f"],
    ["#ffffff", "#b7c4e6", "#ffc928"], ["#ff8fd0", "#cc4f9a", "#fff3a6"]
  ].map(k => ({ p: hx(k[0]), q: hx(k[1]), m: hx(k[2]) }));
  const flowers = [];
  for (let gy = -3; gy <= 3; gy++) {
    for (let gx = -3; gx <= 3; gx++) {
      const x = gx * 5.3 + (noise(gx, gy) - 0.5) * 3.6, y = gy * 5.3 + (noise(gy + 9, gx) - 0.5) * 3.6;
      if (Math.pow(x / 17.5, 4) + Math.pow(y / 17.5, 4) > 1) continue;
      flowers.push({ x, y, k: mod(gx * 3 + gy * 2 + (noise(gx, gy + 4) > 0.7 ? 1 : 0), 4), h: 2 + Math.floor(noise(gx + 3, gy) * 3), big: noise(gx, gy + 7) > 0.34 });
    }
  }
  flowers.sort((a, b) => a.x + a.y - b.x - b.y);
  const stem = hx("#2c7a2e"), leaf = hx("#a8ea63"), blade = hx("#3c9a34");
  function fx(t) {
    for (let i = 0; i < 46; i++) {
      const x = noise(i, 11) * 32 - 16, y = noise(i, 23) * 32 - 16, p = proj(x, y, height(x, y));
      const s = Math.round(Math.sin(t / 24 * TAU - (x - y) * 0.2));
      dot(p[0], p[1], blade, p[2]);
      dot(p[0] + s, p[1] - 1, i % 3 ? blade : leaf, p[2] + 2);
      dot(p[0] - 2, p[1], blade, p[2]);
      dot(p[0] - 2 + s, p[1] - 1, leaf, p[2] + 2);
    }
    for (const f of flowers) {
      const p = proj(f.x, f.y, height(f.x, f.y)), c = kinds[f.k], d = p[2] + 4;
      const s = Math.round(Math.sin(t / 24 * TAU - (f.x - f.y) * 0.2) * 1.1);
      for (let k = 0; k < f.h; k++) dot(p[0] + (k >= f.h - 1 ? s : 0), p[1] - k, stem, d);
      dot(p[0] + 1, p[1] - 1, leaf, d);
      const x = p[0] + s, y = p[1] - f.h;
      dot(x - 1, y, c.p, d); dot(x + 1, y, c.p, d); dot(x, y - 1, c.p, d); dot(x, y + 1, c.q, d); dot(x, y, c.m, d);
      if (f.big) {
        dot(x - 1, y - 1, c.p, d); dot(x + 1, y - 1, c.p, d); dot(x - 1, y + 1, c.q, d); dot(x + 1, y + 1, c.q, d);
        dot(x - 2, y, c.p, d); dot(x + 2, y, c.q, d); dot(x, y - 2, c.p, d); dot(x, y + 2, stem, d);
      }
    }
    // 花の上を一周するちょうちょ
    const a = t / 48 * TAU, p = proj(Math.cos(a) * 9, Math.sin(a) * 9, 17 + Math.sin(a * 3) * 2);
    const open = t % 6 < 3, W = hx("#ffb02e"), E = hx("#d7641a"), B = hx("#3a2233");
    stamp(p[0] - 3, p[1] - 2, open ? ["WW...WW", "EWW.WWE", ".EWBWE.", "..EBE.."] : ["..W.W..", "..WBW..", "..EBE..", "...B..."], { W, E, B });
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_flower_meadow_iso;
},
function(){
const terr_wooden_fence_farm_iso = (() => {
  // 牧場の柵と草地　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  OY = 46;
  const grass = ramp("#72c847"), grass2 = ramp("#93d957"), grass3 = ramp("#55ad3c"), soil = ramp("#8a5130"), soil2 = ramp("#a4663a"), dirt = ramp("#c8a064", 0.4);
  const wood = ramp("#e9e4ee", 0.42), hay = ramp("#e6b33c"), hay2 = ramp("#c78a22"), straw = ramp("#f8da70", 0.4), twine = ramp("#8a5a22");
  const metal = ramp("#8d9dc2"), milk = ramp("#5b7ec0");
  const A = 19, hy = 3, hz = 9.6, hr = 7;
  const height = (x, y) => Math.pow(x / A, 6) + Math.pow(y / A, 6) > 1 ? null : 3;
  function post(x, y) {
    box(x - 1.2, y - 1.2, 3, x + 1.2, y + 1.2, 13.5, wood);
    cyl(x, y, 13.5, 16, 1.6, 0.2, wood);
  }
  function build() {
    field(-A, -A, -7, A, A, 3, height, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const path = Math.hypot((x - 9) / 7, (y - 10) / 8) + noise(x, y) * 0.18;
        if (path < 0.95) return dirt;
        const n = noise(x / 2, y / 2);
        return n > 0.82 ? grass3 : Math.sin((x + y) * 0.42) > 0.55 || n < 0.1 ? grass2 : grass;
      }
      const lip = 1.4 - noise((x - y) / 1.7, 4) * 2.4;
      return z > lip ? grass : z > lip - 0.9 ? grass3 : noise((x - y) / 2, z / 2) > 0.88 || z < -3.5 ? soil : soil2;
    });
    group(() => {
      for (let v = -14; v <= 14; v += 7) post(v, -15);
      for (let v = -8; v <= 13; v += 7) post(-15, v);
      for (const z of [6, 10.5]) {
        box(-15, -15.6, z, 15, -14.4, z + 2, wood);
        box(-15.6, -15, z, -14.4, 13, z + 2, wood);
      }
    }, 1);
    // 横向きの干し草ロール（断面は渦巻き）
    const pl = [1, 0, 0, 8, -1, 0, 0, 5];
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU, c = Math.cos(a), s = Math.sin(a);
      pl.push(0, c, s, hr + c * hy + s * hz);
    }
    solid(pl, [-5, hy - hr, hz - hr, 8, hy + hr, hz + hr], (x, y, z, nx) => {
      if (nx > 0.9) {
        const u = y - hy, v = z - hz, r = Math.hypot(u, v);
        return r > hr - 1.1 ? hay : mod(r - Math.atan2(v, u) / TAU * 2.6, 2.6) < 1 ? hay2 : straw;
      }
      if (Math.abs(x + 1.5) < 0.6 || Math.abs(x - 4.5) < 0.6) return twine;
      const n = noise(x / 3 + Math.floor(z) * 1.7, z * 1.3 + y);
      return n > 0.72 ? straw : n < 0.18 ? hay2 : hay;
    });
    group(() => {
      cyl(-4, 12, 3, 10, 3, 3, (x, y, z) => z > 5 && z < 6.4 ? milk : metal);
      cyl(-4, 12, 10, 12, 3, 1.7, metal);
      cyl(-4, 12, 12, 14.5, 1.7, 2, metal);
    }, 1);
  }
  function tint(t, c, x, y, z) {
    if (x < -5.2 || x > 8.2 || y < hy - hr - 0.3 || y > hy + hr + 0.3 || z < 3.2) return c;
    const b = x - y * 0.5 + z - (-12 + t * 1.25);
    return Math.abs(b) < 1.2 ? lift(c, 0.62, 0xffd8f8ff) : c;
  }
  const tuft = [[14, -4], [15, 3], [11, -9], [4, 14], [-4, 15], [-11, 4], [-10, -7], [2, -9], [8, -11], [16, 9], [-2, 10], [13, 14]];
  const g0 = hx("#2f8a30"), g1 = hx("#b9ec62"), seed = hx("#ffe58a"), seed2 = hx("#d6a634");
  function fx(t) {
    tuft.forEach(([x, y], i) => {
      const p = proj(x, y, 3), s = Math.sin(t / 24 * TAU - (x - y) * 0.17), h = 4 + i % 3, d = p[2] + 3;
      for (let k = 0; k < h; k++) {
        const dx = Math.round(s * k / h * 1.8);
        dot(p[0] + dx, p[1] - k, g0, d);
        if (k < h - 1) { dot(p[0] - 2 + Math.round(dx * 0.6), p[1] - k + 1, g1, d); dot(p[0] + 2 + Math.round(dx * 0.6), p[1] - k + 1, g0, d); }
      }
      const tx = p[0] + Math.round(s * 1.8), ty = p[1] - h;
      dot(tx, ty, seed, d); dot(tx, ty - 1, seed, d); dot(tx + 1, ty, seed2, d);
    });
    for (const [x, y, z, at] of [[8, 0, 14, 10], [2, 6, 16, 27], [8, 7, 9, 40]]) {
      const p = proj(x, y, z);
      twinkle(t, at, p[0], p[1], hx("#fff0a0"));
    }
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_wooden_fence_farm_iso;
},
function(){
const terr_island_palm_iso = (() => {
  // ヤシの木の小島　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  OY = 47;
  const sea = ramp("#259bd0", 0.45), sea2 = ramp("#41bfdc", 0.4), sea3 = ramp("#8be4e4", 0.3), deep = ramp("#1a6ca6"), abyss = ramp("#154a82");
  const sand = ramp("#f2cd72", 0.4), sand2 = ramp("#dfae55", 0.4), wet = ramp("#cf9a4e");
  const trunkA = ramp("#a96b37"), trunkB = ramp("#7e4a27"), leafA = ramp("#3aa63c"), leafB = ramp("#279046"), nut = ramp("#8a5428");
  const chest = ramp("#b4502a"), chest2 = ramp("#8a3520"), gold = ramp("#f2c234", 0.45);
  const R = 22;
  function build() {
    cyl(0, 0, -7, 0, R, R, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz > 0.9) return r < 15 ? sea3 : r < 17.5 ? sea2 : sea;
      const w = z + Math.sin((x - y) * 0.45) * 0.9;
      return w > -1.4 ? sea2 : w > -4 ? deep : abyss;
    });
    ell(0, 0, -4, 13.6, 13.6, 8.4, (x, y, z) => z < 0.9 ? wet : noise(x, y) > 0.84 ? sand2 : sand, 0);
    group(() => {
      for (let i = 0; i < 9; i++) {
        const k = i / 9, x = -4 + k * k * 5, y = -2 - k * k * 3;
        cyl(x, y, 3 + i * 2.6, 3 + (i + 1) * 2.6 + 0.3, 2.5 - k * 0.8, 2.2 - k * 0.8, i % 2 ? trunkA : trunkB);
      }
    }, 1);
    // 宝箱（かまぼこ形のふた）
    const banded = base => (x, y) => Math.abs(x - 4.4) < 0.8 || Math.abs(x - 10.4) < 0.8 ? gold : base;
    group(() => {
      box(3.5, 3, 2.5, 11.3, 8.6, 7, (x, y, z, nx, ny) => z > 6 ? gold : ny > 0.9 && Math.abs(x - 7.4) < 1.3 && z > 4.2 ? gold : banded(chest)(x, y));
      const pl = [1, 0, 0, 11.3, -1, 0, 0, -3.5, 0, 0, -1, -7];
      for (let i = 0; i <= 6; i++) {
        const a = i / 6 * Math.PI, c = Math.cos(a), s = Math.sin(a);
        pl.push(0, c, s, 2.9 + c * 5.8 + s * 7);
      }
      solid(pl, [3.5, 3, 7, 11.3, 8.6, 10], banded(chest2));
    }, 1);
  }
  const top = [1, -5, 27];
  function move(t) {
    const a = t / 48 * TAU;
    [0.15, 1.25, 2.3, 3.35, 4.3, 5.35].forEach((dir, n) => {
      group(() => {
        const sway = Math.sin(a + n * 1.1);
        for (let i = 1; i <= 15; i++) {
          const k = i / 15, len = 14.5 * k, w = 0.7 + Math.sin(Math.min(1, k * 1.05) * Math.PI) * 2.4;
          const x = top[0] + Math.cos(dir + sway * 0.07 * k) * len, y = top[1] + Math.sin(dir + sway * 0.07 * k) * len;
          const z = top[2] + Math.sin(k * 2.6) * 6 - k * k * 7 + sway * 1.3 * k;
          ell(x, y, z, w, w, 1.15, n % 2 ? leafA : leafB);
        }
      }, 1);
    });
    for (const [x, y, z] of [[2.6, -3, 25], [-0.6, -3.6, 24.6], [1.6, -5.6, 24.4]]) ell(x, y, z, 2.1, 2.1, 2.1, nut);
  }
  function tint(t, c, x, y, z, f) {
    if (z < -0.1 || z > 0.1 || f !== 1) return c;
    const r = Math.hypot(x, y) + Math.sin(Math.atan2(y, x) * 6) * 0.45;
    if (r > 12.4 && r < 13.7 + Math.sin(t / 24 * TAU) * 0.6) return lift(c, 0.85);
    if (r > 14.5 && r < 21 && mod(r - t * 0.25, 6) < 1) return lift(c, 0.55 - (r - 14.5) * 0.04);
    return c;
  }
  function fx(t) {
    const rib = hx("#c6f27a");
    const a = t / 48 * TAU;
    [0.15, 1.25, 2.3, 3.35, 4.3, 5.35].forEach((dir, n) => {
      const sway = Math.sin(a + n * 1.1);
      for (let i = 2; i <= 12; i++) {
        const k = i / 15, len = 14.5 * k;
        const x = top[0] + Math.cos(dir + sway * 0.07 * k) * len, y = top[1] + Math.sin(dir + sway * 0.07 * k) * len;
        const p = proj(x, y, top[2] + Math.sin(k * 2.6) * 6 - k * k * 7 + sway * 1.3 * k + 1.2);
        dot(p[0], p[1], rib, p[2] + 2);
      }
    });
    const g = proj(7.4, 8.6, 6);
    dot(g[0], g[1], OUT);
    twinkle(t, 12, g[0] - 2, g[1] - 4, hx("#ffe56a"));
    twinkle(t, 33, g[0] + 4, g[1] - 1, hx("#ffe56a"));
    for (const [x, y, at] of [[-17, 6, 0], [8, 17, 19], [18, -6, 30], [-6, 19, 40]]) {
      const p = proj(x, y, 0);
      twinkle(t, at, p[0], p[1], hx("#c4f6ff"), p[2]);
    }
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    move(t);
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_island_palm_iso;
},
function(){
const bg_morning_sunrise_iso = (() => {
  // 朝焼けの空と丘　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  // 台座と奥の2枚の壁。wall(u, z, left, x, y) は壁の絵柄を返す（u は画面の横位置）
  let wallId = 0;
  function room(a, H, floor, side, wall, frame) {
    box(-a, -a, -5, a, a, 0, (x, y, z, nx, ny, nz) => nz > 0.5 ? floor(x, y, z) : side(x, y, z));
    wallId = nid + 1;
    group(() => {
      box(-a, -a, 0, 2 - a, a, H, (x, y, z, nx) => nx > 0.5 ? wall(x - y, z, true, x, y) : frame);
      box(2 - a, -a, 0, a, 2 - a, H, (x, y, z, nx, ny) => ny > 0.5 ? wall(x - y, z, false, x, y) : frame);
    }, 1);
  }
  OY = 52;
  const sky = ["#ffd772", "#ffc06e", "#ffa584", "#f893a8", "#d490c6", "#a187d0", "#7f79c4"].map(c => ramp(c, 0.2));
  const frame = ramp("#7a5a86"), earth = ramp("#7a4a3a"), earth2 = ramp("#935a3e");
  const far = ramp("#8d78b4"), mid = ramp("#4f9a80"), near = ramp("#6cbc54"), front = ramp("#98d455"), path = ramp("#efd093", 0.35);
  const leaf = ramp("#3f8a52"), leaf2 = ramp("#58a94e"), bark = ramp("#6d4830");
  // 丘は [中心x, 中心y, 半径, 高さ, 色]
  const hills = [[-12, 2, 10, 11, far], [2, -13, 9, 9, far], [-3, -3, 7.5, 5.5, mid], [-6, 11, 7, 4.6, near], [11, -3, 6.5, 4.2, near]];
  const hill = (x, y) => hills.reduce((m, [px, py, r, h]) => {
    const q = 1 - ((x - px) * (x - px) + (y - py) * (y - py)) / (r * r);
    return q > 0 ? Math.max(m, h * Math.sqrt(q)) : m;
  }, 0);
  const trail = y => 6 + Math.sin(y * 0.3) * 3.4;
  function build() {
    room(16, 30, () => mid, (x, y, z) => z > -1.5 ? near : noise((x - y) / 2, z) > 0.8 ? earth2 : earth,
      (u, z, left, x, y) => band(sky, (z - 4) / 3.7, x, y, z), frame);
    box(-14, -14, 0, 16, 16, 0.4, (x, y) => Math.abs(x - trail(y)) < 1.2 + (y + 14) * 0.04 ? path : noise(x / 2, y / 2) > 0.82 ? near : front);
    for (const [px, py, r, h, m] of hills) {
      group(() => ell(px, py, 0, r, r, h, (x, y, z) => mod(z + Math.sin((x - y) * 0.35) * 1.3, 4.2) < 0.8 && noise(x, y) > 0.3 ? (m === far ? mid : m === mid ? near : front) : m, 0), 1);
    }
    for (const [x, y, s] of [[-10, 5, 1], [-8, 11, 0.75], [5, -10, 0.9], [11, -6, 0.7]]) {
      group(() => {
        const z = hill(x, y);
        cyl(x, y, z - 1, z + 3, 0.9, 0.9, bark);
        ell(x, y, z + 6 * s, 3.2 * s, 3.2 * s, 4.2 * s, (px, py, pz) => noise(px * 1.4, pz * 1.4) > 0.7 ? leaf2 : leaf);
      }, 1);
    }
  }
  function cloud(u, z, t) {
    for (const [base, cz, s] of [[-24, 25, 1], [8, 25, 1], [-9, 18, 0.7], [23, 18, 0.7]]) {
      const du = u - (mod(base + t * 2 / 3 + 32, 64) - 32), dz = z - cz;
      const v = Math.min(Math.hypot(du / 1.7, dz) - 2.3 * s, Math.hypot((du + 5 * s) / 1.8, dz + 1) - 1.6 * s, Math.hypot((du - 5 * s) / 1.9, dz + 0.8) - 1.7 * s);
      if (v < 0 && dz > -2.2) return dz < -0.8 ? 2 : 1;
    }
    return 0;
  }
  function tint(t, c, x, y, z, f, id) {
    if (id !== wallId) return c;
    const left = x < -13.5, u = x - y, du = u, dz = z - (13 + Math.sin(t / 48 * TAU) * 1.2), r = Math.hypot(du, dz);
    const cl = cloud(u, z, t);
    if (cl) return hx(cl === 1 ? "#fff0e4" : "#f7b9bd");
    if (r < 7) return hx(r < 4.6 ? "#fffbe0" : "#ffec94");
    if (r < 8.6 + Math.sin(t / 12 * TAU) * 0.6) return lift(c, 0.6, 0xff8cecff);
    const beam = mod(Math.atan2(dz, du) * 14 / TAU, 1);
    if (beam < 0.42) {
      const k = mod(r - t * 0.25, 12) < 6 ? 0.42 : 0.24;
      return lift(c, Math.max(0, k - (r - 9) * 0.008), 0xffb8f2ff);
    }
    return left ? lift(c, 0.04, 0xff704060) : c;
  }
  function bird(x, y, up, c) {
    stamp(x, y, up ? ["#...#", ".#.#.", "..#.."] : [".....", "##.##", "..#.."], { "#": c });
  }
  function fx(t) {
    const c = hx("#4a3355");
    const bx = Math.round(Math.sin(t / 48 * TAU) * 3), by = Math.round(Math.cos(t / 48 * TAU) * 1.5);
    bird(17 + bx, 22 + by, t % 8 < 4, c);
    bird(25 + bx, 17 - by, (t + 3) % 8 < 4, c);
    for (const [x, y, at] of [[-2, 4, 3], [9, 9, 18], [-7, 10, 27], [12, -2, 38]]) {
      const p = proj(x, y, hill(x, y) + 1);
      twinkle(t, at, p[0], p[1], hx("#fff3a6"), p[2]);
    }
    for (let i = 0; i < 12; i++) {
      const x = noise(i, 31) * 26 - 11, y = noise(i, 47) * 26 - 11, p = proj(x, y, hill(x, y));
      dot(p[0], p[1], hx(i % 2 ? "#fff6d8" : "#ffc3d9"), p[2] + 2);
    }
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_morning_sunrise_iso;
},
function(){
const bg_twilight_town_iso = (() => {
  // 夕暮れの街並み　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  // 台座と奥の2枚の壁。wall(u, z, left, x, y) は壁の絵柄を返す（u は画面の横位置）
  let wallId = 0;
  function room(a, H, floor, side, wall, frame) {
    box(-a, -a, -5, a, a, 0, (x, y, z, nx, ny, nz) => nz > 0.5 ? floor(x, y, z) : side(x, y, z));
    wallId = nid + 1;
    group(() => {
      box(-a, -a, 0, 2 - a, a, H, (x, y, z, nx) => nx > 0.5 ? wall(x - y, z, true, x, y) : frame);
      box(2 - a, -a, 0, a, 2 - a, H, (x, y, z, nx, ny) => ny > 0.5 ? wall(x - y, z, false, x, y) : frame);
    }, 1);
  }
  OY = 52;
  const sky = ["#ffd35c", "#ffa944", "#f97a45", "#dc5a62", "#a54a78", "#6b3f7e", "#453472"].map(c => ramp(c, 0.2));
  const frame = ramp("#4c3560"), stone = ramp("#8d7696"), stone2 = ramp("#a38aa4"), mortar = ramp("#6c5878"), under = ramp("#5c4158");
  const wallA = ramp("#c88a78"), wallB = ramp("#d9a870"), wallC = ramp("#a77a9e"), roofA = ramp("#a8445a"), roofB = ramp("#5a4c8c"), roofC = ramp("#8a4a48");
  const trim = ramp("#4a2e46"), pole = ramp("#5a3a3a"), lamp = ramp("#ffd969", 0.3);
  const panes = [];
  const darkPane = ramp("#3b2a52");
  // 家：壁の窓は face（"x" は右面、"y" は左面）と横位置・高さで指定する
  function house(x0, y0, x1, y1, h, wall, roof, alongX, wins) {
    const own = wins.map(([face, u, z, wd, ht]) => ({ face, plane: face === "x" ? x1 : y1, u, z, wd: wd || 1.7, ht: ht || 3 }));
    panes.push(...own);
    const paint = (x, y, z, nx, ny) => {
      const face = nx > 0.9 ? "x" : ny > 0.9 ? "y" : "";
      for (const p of own) {
        if (p.face !== face) continue;
        const du = Math.abs((face === "x" ? y : x) - p.u), dz = Math.abs(z - p.z);
        if (du < p.wd && dz < p.ht / 2 + 0.2) return darkPane;
        if (du < p.wd + 0.9 && dz < p.ht / 2 + 1) return trim;
      }
      return z < 1 ? mortar : wall;
    };
    group(() => {
      box(x0, y0, 0, x1, y1, h, paint);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (alongX ? y1 - y0 : x1 - x0) / 2 + 1.4, rh = hw * 0.85;
      const tiles = (x, y, z, nx, ny) => {
        if ((alongX ? nx : ny) > 0.9) return paint(x, y, z, 0, 0);
        return mod(z, 2.4) < 0.7 ? trim : roof;
      };
      const pl = alongX
        ? [0, rh, hw, rh * hw + rh * cy + hw * h, 0, -rh, hw, rh * hw - rh * cy + hw * h, 1, 0, 0, x1 + 0.8, -1, 0, 0, 0.8 - x0, 0, 0, -1, -h]
        : [rh, 0, hw, rh * hw + rh * cx + hw * h, -rh, 0, hw, rh * hw - rh * cx + hw * h, 0, 1, 0, y1 + 0.8, 0, -1, 0, 0.8 - y0, 0, 0, -1, -h];
      solid(pl, alongX ? [x0 - 1, cy - hw, h, x1 + 1, cy + hw, h + rh] : [cx - hw, y0 - 1, h, cx + hw, y1 + 1, h + rh], tiles);
    }, 1);
  }
  function build() {
    room(16, 30, (x, y) => {
      const ox = mod(Math.floor(y / 3), 2) * 2;
      if (mod(y, 3) < 0.6 || mod(x + ox, 4) < 0.6) return mortar;
      return noise((x + ox) / 4, y / 3) > 0.6 ? stone2 : stone;
    }, (x, y, z) => z > -1.5 ? mortar : under,
      (u, z, left, x, y) => band(sky, (z - 6) / 3.6, x, y, z), frame);
    house(-14, -12, -5, 0, 13, wallA, roofA, false, [["x", -8.5, 9], ["x", -3.5, 9], ["x", -8.5, 3.5], ["x", -3, 2.6, 1.4, 5], ["y", -12, 9], ["y", -7.5, 9], ["y", -10, 3.5]]);
    house(-2, -14, 9, -6, 9, wallB, roofB, true, [["y", 0.5, 5.5], ["y", 6, 5.5], ["y", 3.3, 2, 1.3, 4], ["x", -10, 5]]);
    house(-13, 4, -4, 13, 7, wallC, roofC, true, [["x", 6.5, 3.8], ["x", 10.5, 3.8], ["y", -10.5, 3.8], ["y", -6.5, 3.8]]);
    cyl(11, -10, 0, 26, 0.9, 0.9, pole);
    group(() => {
      box(10.4, -13, 23, 11.6, -7, 24.2, pole);
      box(10.4, -12, 20, 11.6, -8, 21, pole);
    }, 1);
    cyl(8, 8, 0, 11, 0.8, 0.8, trim);
    cyl(8, 8, 11, 15, 1.6, 2.3, lamp);
    cyl(8, 8, 15, 17, 2.8, 0.3, trim);
  }
  function cloud(u, z, t) {
    for (const [base, cz, s] of [[-26, 24, 1], [6, 24, 1], [-12, 17, 0.75], [20, 17, 0.75]]) {
      const du = u - (mod(base + t * 2 / 3 + 32, 64) - 32), dz = z - cz;
      const v = Math.min(Math.hypot(du / 3, dz) - 1.8 * s, Math.hypot((du - 5) / 3, dz - 1) - 1.3 * s);
      if (v < 0) return dz < -0.4 ? 2 : 1;
    }
    return 0;
  }
  const lit = (i, t) => i % 6 === 4 ? mod(t - i * 3, 48) < 20 : mod(t - i * 7, 48) < 42;
  function tint(t, c, x, y, z, f, id) {
    if (id === wallId) {
      const u = x - y, cl = cloud(u, z, t);
      if (cl) return hx(cl === 1 ? "#f08a78" : "#a2527c");
      const r = Math.hypot(u - 12, z - 9);
      if (r < 6) return hx(r < 4 ? "#fff6c0" : "#ffdc6a");
      if (r < 8.5) return lift(c, 0.35, 0xff70d8ff);
      if (z > 23 && noise(u, z) > 0.965 && mod(t + u * 5, 24) < 14) return hx("#ffe9d0");
      return c;
    }
    if (f === 2 || f === 3) {
      for (let i = 0; i < panes.length; i++) {
        const p = panes[i], on = f === (p.face === "x" ? 3 : 2);
        if (!on || Math.abs((f === 3 ? x : y) - p.plane) > 0.3) continue;
        const du = (f === 3 ? y : x) - p.u, dz = z - p.z;
        if (Math.abs(du) >= p.wd || Math.abs(dz) >= p.ht / 2 + 0.2) continue;
        if (!lit(i, t)) return c;
        if (Math.abs(du) < 0.45 && p.ht < 4) return hx("#c9713a");
        return hx(dz > 0 ? "#fff3a0" : "#ffc44a");
      }
    }
    if (f === 1 && z < 0.1) {
      const g = Math.hypot(x - 8, y - 8);
      if (g < 6.5 + Math.sin(t / 12 * TAU) * 0.5) return lift(c, g < 3.5 ? 0.45 : 0.25, 0xff6ed8ff);
    }
    return c;
  }
  function fx(t) {
    const wire = hx("#3a2440");
    for (const [y0, z] of [[-12.5, 25], [-7.5, 25]]) {
      for (let k = 0; k <= 26; k++) {
        const u = k / 26, p = proj(11 - u * 24, y0 + u * (y0 + 28), z - Math.sin(u * Math.PI) * 3 + u * 2);
        dot(p[0], p[1], wire, p[2] + 1);
      }
    }
    for (const [ox, oy, ph] of [[46, 13, 0], [55, 19, 3]]) {
      const x = ox + Math.round(Math.sin(t / 48 * TAU + ph) * 3);
      stamp(x, oy, mod(t + ph, 8) < 4 ? ["#...#", ".#.#.", "..#.."] : [".....", "##.##", "..#.."], { "#": wire });
    }
    const g = proj(8, 8, 13);
    if (mod(t, 24) < 16) star(g[0], g[1], 2, hx("#fff0a0"));
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_twilight_town_iso;
},
function(){
const bg_mystic_forest_iso = (() => {
  // 光さす深い森　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  // 台座と奥の2枚の壁。wall(u, z, left, x, y) は壁の絵柄を返す（u は画面の横位置）
  let wallId = 0;
  function room(a, H, floor, side, wall, frame) {
    box(-a, -a, -5, a, a, 0, (x, y, z, nx, ny, nz) => nz > 0.5 ? floor(x, y, z) : side(x, y, z));
    wallId = nid + 1;
    group(() => {
      box(-a, -a, 0, 2 - a, a, H, (x, y, z, nx) => nx > 0.5 ? wall(x - y, z, true, x, y) : frame);
      box(2 - a, -a, 0, a, 2 - a, H, (x, y, z, nx, ny) => ny > 0.5 ? wall(x - y, z, false, x, y) : frame);
    }, 1);
  }
  OY = 53;
  const air = ["#4f9a78", "#38806e", "#286668", "#1f4f5c", "#1a3b4e", "#162c42"].map(c => ramp(c, 0.2));
  const distant = ramp("#1c4650", 0.3), distant2 = ramp("#275b5a", 0.3), frame = ramp("#27434a");
  const moss = ramp("#4e9a48"), moss2 = ramp("#73b84e"), moss3 = ramp("#357a46"), earth = ramp("#5a3d38"), earth2 = ramp("#735046");
  const bark = ramp("#8a5c3a"), bark2 = ramp("#6a4232"), leafA = ramp("#2f8a50"), leafB = ramp("#48a852"), leafC = ramp("#1f6a4c");
  const rock = ramp("#7f95a0"), cap = ramp("#e2504a"), stalk = ramp("#f4e6cc", 0.3), glow = ramp("#58d8e8", 0.3), pool = ramp("#3ab4c8", 0.35);
  function trunk(x, y, r, h) {
    group(() => {
      cyl(x, y, 0, h, r + 0.3, r - 0.6, (px, py, pz) => noise((px - py) * 1.1, pz / 5) > 0.62 ? bark2 : pz < 4 && noise(px, py + pz) > 0.6 ? moss3 : bark);
      cyl(x, y, 0, 3.5, r + 2.2, r, bark2);
      for (const a of [0.2, 1.4, 2.5]) rod([x, y, 1.5], [x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4), 0.3], 1.4, 0.7, bark);
    }, 1);
  }
  function crown(list) {
    for (const [x, y, z, r, m] of list) {
      ell(x, y, z, r, r, r * 0.72, (px, py, pz) => {
        const n = noise((px - py) / 1.6, pz / 1.6 + (px + py) / 4);
        return n > 0.82 ? leafB : n < 0.2 ? leafC : m;
      });
    }
  }
  function shroom(x, y, s, m) {
    group(() => {
      cyl(x, y, 0, 3 * s, 1.1 * s, 0.9 * s, stalk);
      ell(x, y, 3 * s, 3 * s, 3 * s, 2.6 * s, (px, py, pz) => m === cap && noise(px * 0.9, py * 0.9 + pz) > 0.76 ? stalk : m, 3 * s);
    }, 1);
  }
  function build() {
    room(16, 31, (x, y) => {
      if (Math.hypot((x - 7) / 6, (y - 7) / 5) < 1) return Math.hypot((x - 7) / 6, (y - 7) / 5) > 0.78 ? rock : pool;
      const n = noise(x / 2, y / 2);
      return n > 0.75 ? moss2 : n < 0.25 ? moss3 : moss;
    }, (x, y, z) => z > -1.6 ? moss3 : noise((x - y) / 2, z) > 0.75 ? earth2 : earth,
      (u, z, left, x, y) => {
        const s = mod(u + 2, 13), s2 = mod(u + 7, 9);
        if (z > 25 + noise(u / 3, 2) * 4) return leafC;
        if (s < 2.6 + Math.max(0, 6 - z) * 0.4) return distant;
        if (s2 < 1.4) return distant2;
        return band(air, (z - 3) / 4.6, x, y, z);
      }, frame);
    trunk(-10, 5, 3.3, 29);
    trunk(5, -10, 3.8, 29);
    crown([[-11, 2, 29, 5, leafA], [-10, 9, 27, 4.4, leafC], [-12, -5, 30, 4.6, leafC], [2, -11, 29, 5, leafA], [9, -10, 27, 4.6, leafC], [-4, -12, 31, 4.4, leafC]]);
    shroom(-6, 12, 1.25, cap);
    shroom(-10, 13, 0.8, cap);
    shroom(12, -6, 1.1, cap);
    shroom(-7, -8, 0.9, glow);
    shroom(-4, -10, 0.65, glow);
    for (const [x, y, r] of [[13, 1, 2.2], [1, 13, 1.8], [-3, -2, 1.3]]) {
      ell(x, y, 0.3, r, r, r * 0.8, (px, py, pz, nx, ny, nz) => nz > 0.75 ? moss : rock, 0);
    }
  }
  function tint(t, c, x, y, z, f) {
    const sx = x - y, sy = (x + y) / 2 - z, b = sx - sy * 0.62, sw = Math.sin(t / 48 * TAU);
    const beam = (at, wd) => Math.abs(b - at) - wd;
    const d = Math.min(beam(-3 + sw * 1.6, 2.6 + Math.sin(t / 24 * TAU) * 0.5), beam(11 - sw * 1.2, 1.7), beam(22 + sw, 1.1));
    const pool7 = Math.hypot((x - 7) / 6, (y - 7) / 5) < 0.78 && z < 0.1 && f === 1;
    if (pool7 && mod(Math.hypot(x - 7, y - 7) - t / 8, 3) < 0.6) return lift(c, 0.55);
    if (d < 0) return lift(c, 0.34, 0xffc8ffe4);
    if (d < 1.2 && dith(x, y, z) < 0.5) return lift(c, 0.22, 0xffc8ffe4);
    return c;
  }
  function fx(t) {
    for (let i = 0; i < 15; i++) {
      const u = mod(t / 48 + noise(i, 3), 1), x = noise(i, 8) * 24 - 10 + Math.sin(u * TAU * 2 + i) * 1.2, y = noise(i, 17) * 24 - 10;
      const p = proj(x, y, 1 + u * 23), big = u > 0.15 && u < 0.8 && i % 3 === 0;
      dot(p[0], p[1], hx("#e6ffff"), p[2] + 8);
      if (big) {
        const k = hx("#5ad6ff");
        dot(p[0] - 1, p[1], k, p[2] + 8); dot(p[0] + 1, p[1], k, p[2] + 8); dot(p[0], p[1] - 1, k, p[2] + 8); dot(p[0], p[1] + 1, k, p[2] + 8);
      } else dot(p[0], p[1] + 1, hx("#48b8e8"), p[2] + 8);
    }
    const g = proj(-7, -8, 6);
    twinkle(t, 9, g[0], g[1], hx("#8ef0ff"), g[2] + 6);
    twinkle(t, 34, g[0] + 6, g[1] - 1, hx("#8ef0ff"), g[2] + 6);
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_mystic_forest_iso;
},
function(){
const bg_snowy_mountains_iso = (() => {
  // 雪山の銀世界　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  // 台座と奥の2枚の壁。wall(u, z, left, x, y) は壁の絵柄を返す（u は画面の横位置）
  let wallId = 0;
  function room(a, H, floor, side, wall, frame) {
    box(-a, -a, -5, a, a, 0, (x, y, z, nx, ny, nz) => nz > 0.5 ? floor(x, y, z) : side(x, y, z));
    wallId = nid + 1;
    group(() => {
      box(-a, -a, 0, 2 - a, a, H, (x, y, z, nx) => nx > 0.5 ? wall(x - y, z, true, x, y) : frame);
      box(2 - a, -a, 0, a, 2 - a, H, (x, y, z, nx, ny) => ny > 0.5 ? wall(x - y, z, false, x, y) : frame);
    }, 1);
  }
  OY = 52;
  const sky = ["#cfeafc", "#acd8f8", "#86c0f2", "#64a6e8", "#4a8ad6", "#3870bc"].map(c => ramp(c, 0.2));
  const frame = ramp("#47689e"), snow = ramp("#dceafd", 0.34), snow2 = ramp("#c2d8f6", 0.36), rock = ramp("#6c84b4"), rock2 = ramp("#56699c");
  const under = ramp("#5a6c94"), pine = ramp("#245f66"), pine2 = ramp("#2f7670"), bark = ramp("#644434"), ice = ramp("#90d4ee", 0.4);
  function peak(mx, my, b, h, turn) {
    const pl = [0, 0, -1, 0], n = 6;
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU + turn, c = Math.cos(a), s = Math.sin(a);
      pl.push(h * c, h * s, b, b * h + h * (c * mx + s * my));
    }
    const R = b * 1.2;
    solid(pl, [mx - R, my - R, 0, mx + R, my + R, h], (x, y, z, nx, ny) => {
      const a = Math.atan2(y - my, x - mx), jag = h * 0.52 + Math.abs(mod(a * 2.4, 2) - 1) * h * 0.2 - h * 0.08;
      if (z > jag) return snow;
      if (mod(a * 3.3 + 0.4, 2.1) < 0.35 && z > h * 0.2) return snow2;
      return noise(x / 2 + z, y / 2) > 0.7 ? rock2 : rock;
    });
  }
  function pineTree(x, y, s) {
    cyl(x, y, 0, 3 * s, 0.9 * s, 0.9 * s, bark);
    for (let k = 0; k < 3; k++) {
      const z0 = (2 + k * 2.9) * s, ht = 5 * s;
      group(() => cyl(x, y, z0, z0 + ht, (4.2 - k * 0.9) * s, 0.2,
        (px, py, pz) => pz < z0 + 1.1 && noise(px * 1.4, py * 1.4) > 0.3 || k === 2 && pz > z0 + ht * 0.5 ? snow : k % 2 ? pine2 : pine), 1);
    }
  }
  function build() {
    room(16, 31, (x, y) => Math.hypot((x - 9) / 6, (y - 9) / 5) < 1 ? ice : Math.sin(x * 0.5 + Math.sin(y * 0.4) * 2) > 0.8 ? snow2 : snow,
      (x, y, z) => z > -1.6 + noise((x - y) / 2, 5) ? snow : under,
      (u, z, left, x, y) => band(sky, (z - 8) / 4.4, x, y, z), frame);
    peak(-6, -6, 10.5, 29, 0.3);
    peak(6, -9, 8, 19, 0.75);
    peak(-9, 7, 7, 17, 0.1);
    for (const [x, y, s] of [[-11, 14, 0.8], [-6, 3, 0.9], [-2, -1, 1.15], [4, -2, 0.85], [13, -11, 0.95], [13, -4, 1.1], [-12, 0, 0.8], [1, 12, 0.95], [-4, 10, 0.75]]) pineTree(x, y, s);
    for (const [x, y] of [[6, 4], [12, 3], [-1, 6]]) ell(x, y, 0, 2.6, 2.6, 1.3, snow, 0);
  }
  function tint(t, c, x, y, z, f, id) {
    if (id === wallId) {
      const u = x - y;
      for (const [base, cz] of [[-20, 24], [12, 24], [-6, 16], [26, 16]]) {
        const du = u - (mod(base + t * 2 / 3 + 32, 64) - 32), dz = z - cz;
        if (Math.min(Math.hypot(du / 2.6, dz) - 1.5, Math.hypot((du - 4) / 2, dz - 1) - 1.4) < 0) return hx(dz < -0.3 ? "#d4e8fc" : "#f6fbff");
      }
    }
    if (f === 1 && z < 0.1 && Math.hypot((x - 9) / 6, (y - 9) / 5) < 0.95) {
      const b = x - y * 0.4 - (-8 + t * 0.8);
      if (Math.abs(b) < 1.2) return lift(c, 0.7);
    }
    return c;
  }
  function fx(t) {
    for (let i = 0; i < 44; i++) {
      const fall = mod(noise(i, 2) * 60 + t * 60 / 48, 60);
      const sx = mod(noise(i, 7) * 68 + fall * 0.4 + Math.sin(t / 24 * TAU + i) * 1.2, 68) + 6, sy = fall + 8;
      const x = Math.round(sx), y = Math.round(sy);
      if (x < 1 || x > 78 || y < 1 || y > 78 || !col[y * N + x]) continue;
      dot(x, y, WHITE);
      if (i % 4 === 0) { dot(x - 1, y, hx("#d8eafc")); dot(x, y + 1, hx("#b4d0f4")); dot(x + 1, y, hx("#d8eafc")); dot(x, y - 1, hx("#d8eafc")); }
    }
    for (const [x, y, z, at] of [[-6, -6, 29, 6], [6, -9, 19, 22], [-9, 7, 17, 37]]) {
      const p = proj(x, y, z);
      twinkle(t, at, p[0], p[1], hx("#fff6c4"));
    }
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_snowy_mountains_iso;
},
function(){
const bg_classroom_sunny_iso = (() => {
  // 晴れた教室の窓　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  // 台座と奥の2枚の壁。wall(u, z, left, x, y) は壁の絵柄を返す（u は画面の横位置）
  let wallId = 0;
  function room(a, H, floor, side, wall, frame) {
    box(-a, -a, -5, a, a, 0, (x, y, z, nx, ny, nz) => nz > 0.5 ? floor(x, y, z) : side(x, y, z));
    wallId = nid + 1;
    group(() => {
      box(-a, -a, 0, 2 - a, a, H, (x, y, z, nx) => nx > 0.5 ? wall(x - y, z, true, x, y) : frame);
      box(2 - a, -a, 0, a, 2 - a, H, (x, y, z, nx, ny) => ny > 0.5 ? wall(x - y, z, false, x, y) : frame);
    }, 1);
  }
  OY = 52;
  const wallIn = ramp("#f4e3b8", 0.3), skirt = ramp("#c9a270"), frame = ramp("#8a6248"), wood = ramp("#c98a4b"), woodDk = ramp("#9c6434"), woodLt = ramp("#e0a862");
  const sash = ramp("#fbf6ee", 0.3), board = ramp("#2f6e58", 0.35), chalk = ramp("#e8f4e8", 0.2), skies = ["#d9f2ff", "#a9dcfa", "#7cc2f4", "#5aa6e8"].map(c => ramp(c, 0.2));
  const tree = ramp("#4fa05a"), metal = ramp("#8c95ae"), book = ramp("#4a7fd0"), paper = ramp("#fdfaf0", 0.25), apple = ramp("#e0403c"), face = ramp("#fdfdfd", 0.2);
  function wall(u, z, left, x, y) {
    if (z < 3.5) return skirt;
    if (left) {
      if (y > -10 && y < 12 && z > 8.5 && z < 27) {
        if (y < -8.8 || y > 10.8 || z < 10 || z > 25.6 || Math.abs(y - 1) < 0.7 || Math.abs(z - 20) < 0.6) return sash;
        if (z < 14 + Math.sin(y * 0.8) * 1.4 + noise(y, z) * 1.5) return tree;
        return band(skies, (z - 12) / 3.6, x, y, z);
      }
      return wallIn;
    }
    if (x > -10.5 && x < 10.5 && z > 8 && z < 22.5) {
      if (x < -9.2 || x > 9.2 || z < 9.3 || z > 21.2) return woodDk;
      const row = (at, x0, x1) => Math.abs(z - at) < 0.55 && x > x0 && x < x1 && noise(x * 1.3, at) > 0.22;
      if (row(18.6, -7.5, -1) || row(16, -7.5, 1) || row(13.4, -7.5, -2.5)) return chalk;
      if (Math.abs(Math.hypot(x - 5, z - 15) - 3) < 0.55) return chalk;
      if (Math.abs(x - 5 - (z - 15) * 0.9) < 0.5 && z > 15 && z < 17.6) return chalk;
      return board;
    }
    const r = Math.hypot(x - 3, z - 26.5);
    if (r < 3.2) return r > 2.2 ? frame : Math.abs(x - 3) < 0.6 && z > 26 && z < 28.4 || Math.abs(z - 26.4) < 0.6 && x > 3 && x < 4.8 ? frame : face;
    return wallIn;
  }
  function desk(x, y) {
    // 天板・脚・いす
    group(() => {
      for (const [a, b] of [[-4.2, -3], [3.2, -3], [-4.2, 2], [3.2, 2]]) box(x + a, y + b, 0, x + a + 1, y + b + 1, 9, metal);
      box(x - 4, y - 2.5, 6.5, x + 4, y + 2.5, 8, woodDk);
    }, 1);
    box(x - 5, y - 3.6, 9, x + 5, y + 3.6, 10.8, (px, py, pz, nx, ny, nz) => nz > 0.9 && mod(py, 2.4) < 0.5 ? wood : nz > 0.9 ? woodLt : woodDk);
    group(() => {
      for (const [a, b] of [[-3, 5], [2, 5], [-3, 8.4], [2, 8.4]]) box(x + a, y + b, 0, x + a + 1, y + b + 1, 5.5, metal);
      box(x - 3.2, y + 5, 5.5, x + 3.2, y + 9.6, 7, wood);
      box(x - 3.2, y + 8.6, 10, x + 3.2, y + 9.8, 14, wood);
      box(x - 3, y + 8.8, 7, x - 2, y + 9.6, 10, metal);
      box(x + 2, y + 8.8, 7, x + 3, y + 9.6, 10, metal);
    }, 1);
  }
  function build() {
    room(16, 30, (x, y) => {
      const k = Math.floor((y + 16) / 3.2);
      if (mod(y + 16, 3.2) < 0.6 || mod(x + k * 5, 11) < 0.6) return woodDk;
      return noise((x + k * 5) / 11, k) > 0.55 ? woodLt : wood;
    }, (x, y, z) => z > -1.5 ? woodDk : frame, wall, frame);
    box(-14, -9.5, 7.6, -12.8, 11.5, 8.8, sash);
    box(-10, -14, 7.4, 10, -12.6, 8.4, woodDk);
    box(-6, -13.8, 8.4, -3.5, -13, 9.4, paper);
    desk(-6, -3);
    desk(6, -4);
    box(-9, -4.5, 10.8, -5, -1.2, 11.8, (x, y, z, nx, ny, nz) => nz > 0.9 ? (Math.abs(x + 7) < 1.2 && Math.abs(y + 3) < 0.6 ? paper : book) : paper);
    ell(8.5, -5, 12.6, 2, 2, 1.9, apple);
    cyl(8.5, -5, 14, 16, 0.55, 0.55, woodDk);
  }
  function tint(t, c, x, y, z, f, id) {
    const left = id === wallId && x < -13.5;
    if (left) {
      const sway = Math.sin(z * 0.28 - t / 24 * TAU) * (1.6 * Math.max(0, (27 - z) / 18) + 0.3);
      const tie = y > 1 ? y - (8.4 + sway - (z < 14 ? (14 - z) * 0.1 : 0)) : -6.8 - sway * 0.7 - y;
      if (z > 6.5 && z < 27.8 && tie > 0 && Math.abs(y - 1) < 13.6) {
        const fold = mod(y * 0.85 + sway * 0.8, 2.6);
        return hx(tie < 0.9 ? "#b9c4e4" : fold < 0.8 ? "#c9d3ee" : fold < 1.8 ? "#ffffff" : "#e9eefb");
      }
      if (y > -8.8 && y < 10.8 && z > 14.5 && z < 25.6) {
        for (const [base, cz] of [[-6, 22], [10, 22], [2, 17.5], [18, 17.5]]) {
          const du = y - (mod(base + t * 2 / 3 + 16, 32) - 16), dz = z - cz;
          if (Math.min(Math.hypot(du / 2, dz) - 1.4, Math.hypot((du - 2.6) / 1.6, dz - 0.7) - 1.2) < 0 && Math.abs(y - 1) > 0.7 && Math.abs(z - 20) > 0.6) return WHITE;
        }
      }
      return c;
    }
    if (f === 1 && z < 0.1) {
      const p = y + (x + 14) * -0.34;
      if (x < 8 && p > -10 && p < 8 && Math.abs(p + 1) > 0.7 && Math.abs(x + 4) > 0.6) return lift(c, 0.3 + 0.1 * Math.sin(t / 48 * TAU), 0xff9ceeff);
    }
    return c;
  }
  function fx(t) {
    for (let i = 0; i < 9; i++) {
      const u = mod(t / 48 + noise(i, 5), 1), x = -11 + noise(i, 9) * 14 + u * 4, y = -6 + noise(i, 13) * 12;
      const p = proj(x, y, 22 - u * 18);
      if (Math.sin(u * Math.PI) > 0.45) dot(p[0], p[1], hx("#fffbe0"), p[2]);
    }
    const g = proj(-13.5, 2.5, 23);
    twinkle(t, 14, g[0], g[1], hx("#fff2a8"));
    const a = proj(8.5, -5, 13);
    twinkle(t, 36, a[0] - 1, a[1] - 1, hx("#ffd0d0"));
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_classroom_sunny_iso;
},
function(){
const bg_cafe_interior_iso = (() => {
  // 温かなカフェ店内　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ立体描画：画面の各点から視線(1,1,1)を飛ばし、立体との交点で面と明暗を決める
  // 画面座標 sx = OX + x - y、sy = OY + (x + y) / 2 - z
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), hil = new Uint32Array(LEN), fin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), gap = new Float32Array(LEN);
  const WX = new Float32Array(LEN), WY = new Float32Array(LEN), WZ = new Float32Array(LEN);
  const oid = new Int16Array(LEN), fac = new Uint8Array(LEN);
  const layers = [col, lin, hil, dep, gap, WX, WY, WZ, oid, fac];
  let OX = 40, OY = 48, nid = 0, gid = 0, edge = 3, NX = 0, NY = 0, NZ = 0;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  // 基準色から5段階（線・右面・左面・上面・光）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const tone = (t, k) => (0xff000000 | (Math.round(b[2] + (t[2] - b[2]) * k) << 16) | (Math.round(b[1] + (t[1] - b[1]) * k) << 8) | Math.round(b[0] + (t[0] - b[0]) * k)) >>> 0;
    const D = [48, 18, 66], L = [255, 249, 228];
    return [tone(D, dk), tone(D, dk * 0.45), tone(b, 0), tone(L, 0.24), tone(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function lift(c, k, to = 0xfff0fbff) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((b + (((to >> 16) & 255) - b) * k) << 16) | ((g + (((to >> 8) & 255) - g) * k) << 8) | (r + ((to & 255) - r) * k)) >>> 0;
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  function noise(x, y) {
    const n = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const mod = (a, m) => ((a % m) + m) % m;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, z) => (BAYER[(Math.floor((x + y) / 2 - z + 512) & 3) * 4 + (Math.floor(x - y + 512) & 3)] + 0.5) / 16;
  // 段階色の境目を網点でなじませて選ぶ
  const band = (list, v, x, y, z) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v + dith(x, y, z) - 0.5)))];

  // 共通の塗り込み。hit は視線と立体の交点の高さを返し、面の向きを NX,NY,NZ に入れる
  function prim(x0, y0, z0, x1, y1, z1, hit, mat) {
    const xa = Math.max(2, Math.floor(OX + x0 - y1)), xb = Math.min(N - 3, Math.ceil(OX + x1 - y0));
    const ya = Math.max(2, Math.floor(OY + (x0 + y0) / 2 - z1)), yb = Math.min(N - 3, Math.ceil(OY + (x1 + y1) / 2 - z0));
    const id = gid || ++nid;
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
        const s = hit(X, Y);
        if (s === null) continue;
        const i = py * N + px, d = X + Y + 3 * s;
        if (d <= dep[i]) continue;
        const r = typeof mat === "function" ? mat(X + s, Y + s, s, NX, NY, NZ) : mat;
        if (!r) continue;
        const l = -0.256 * NX + 0.512 * NY + 0.82 * NZ;
        col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.3 ? 2 : l > -0.42 ? 1 : 0];
        lin[i] = r[0]; hil[i] = r[4]; dep[i] = d; oid[i] = id; gap[i] = edge;
        fac[i] = NZ > 0.9 ? 1 : NY > 0.9 ? 2 : NX > 0.9 ? 3 : 0;
        WX[i] = X + s; WY[i] = Y + s; WZ[i] = s;
      }
    }
  }
  function box(x0, y0, z0, x1, y1, z1, mat) {
    prim(x0, y0, z0, x1, y1, z1, (X, Y) => {
      let s = z1, f = 2;
      if (x1 - X < s) { s = x1 - X; f = 0; }
      if (y1 - Y < s) { s = y1 - Y; f = 1; }
      if (s < z0 || s < x0 - X || s < y0 - Y) return null;
      NX = f === 0 ? 1 : 0; NY = f === 1 ? 1 : 0; NZ = f === 2 ? 1 : 0;
      return s;
    }, mat);
  }
  // 凸多面体。pl は [a,b,c,d, ...]（ax+by+cz<=d）
  function solid(pl, bb, mat) {
    prim(bb[0], bb[1], bb[2], bb[3], bb[4], bb[5], (X, Y) => {
      let lo = -999, hi = 999, at = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - pl[i] * X - pl[i + 1] * Y;
        if (den > 1e-6) { if (num / den < hi) { hi = num / den; at = i; } }
        else if (den < -1e-6) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return null;
      }
      if (hi < lo || at < 0) return null;
      const m = Math.hypot(pl[at], pl[at + 1], pl[at + 2]);
      NX = pl[at] / m; NY = pl[at + 1] / m; NZ = pl[at + 2] / m;
      return hi;
    }, mat);
  }
  // 縦軸の円柱・円すい台（下の半径 r0、上の半径 r1）
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    const k = (r1 - r0) / (z1 - z0), w = r0 - k * z0, R = Math.max(r0, r1), A = 2 - k * k;
    prim(cx - R, cy - R, z0, cx + R, cy + R, z1, (X, Y) => {
      const u = X - cx, v = Y - cy, B = u + v - k * w, D = B * B - A * (u * u + v * v - w * w);
      if (D < 0) return null;
      const q = Math.sqrt(D), lo = Math.max((-B - q) / A, z0), far = (-B + q) / A;
      if (far >= z1) {
        if (z1 < lo) return null;
        NX = 0; NY = 0; NZ = 1;
        return z1;
      }
      if (far < lo) return null;
      const a = u + far, b = v + far, c = -k * (w + k * far), m = Math.hypot(a, b, c) || 1;
      NX = a / m; NY = b / m; NZ = c / m;
      return far;
    }, mat);
  }
  // 楕円体。zl〜zh で水平に切れる
  function ell(cx, cy, cz, rx, ry, rz, mat, zl = -999, zh = 999) {
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz, A = ex * ex + ey * ey + ez * ez;
    prim(cx - rx, cy - ry, Math.max(zl, cz - rz), cx + rx, cy + ry, Math.min(zh, cz + rz), (X, Y) => {
      const a = (X - cx) * ex, b = (Y - cy) * ey, c = -cz * ez, B = a * ex + b * ey + c * ez;
      const D = B * B - A * (a * a + b * b + c * c - 1);
      if (D < 0) return null;
      const q = Math.sqrt(D);
      let s = (-B + q) / A;
      if (s > zh) {
        if ((-B - q) / A > zh) return null;
        NX = 0; NY = 0; NZ = 1;
        return zh;
      }
      if (s < zl) return null;
      const u = (a + s * ex) * ex, v = (b + s * ey) * ey, t = (c + s * ez) * ez, m = Math.hypot(u, v, t) || 1;
      NX = u / m; NY = v / m; NZ = t / m;
      return s;
    }, mat);
  }
  // 高さの地形。h(x,y) は高さ、範囲外は null
  function field(x0, y0, zb, x1, y1, zt, h, mat) {
    prim(x0, y0, zb, x1, y1, zt, (X, Y) => {
      const hi = Math.min(zt, x1 - X, y1 - Y), lo = Math.max(zb, x0 - X, y0 - Y);
      for (let s = hi; s >= lo; s -= 0.4) {
        const x = X + s, y = Y + s, z = h(x, y);
        if (z === null || s > z) continue;
        if (z - s < 0.75) {
          const l = h(x - 1, y), r = h(x + 1, y), u = h(x, y - 1), d = h(x, y + 1);
          let gx = l === null || r === null ? 0 : (r - l) / 2, gy = u === null || d === null ? 0 : (d - u) / 2;
          if (Math.abs(gx) > 1.3) gx = 0;
          if (Math.abs(gy) > 1.3) gy = 0;
          const m = Math.hypot(gx, gy, 1);
          NX = -gx / m; NY = -gy / m; NZ = 1 / m;
        } else {
          const e = h(x + 0.7, y);
          NX = e === null || e < s ? 1 : 0; NY = 1 - NX; NZ = 0;
        }
        return s;
      }
      return null;
    }, mat);
  }
  // 中心 c と3本の半径ベクトルで決まる傾いた直方体
  function slant(c, u, v, w, mat) {
    const pl = [], bb = [0, 0, 0, 0, 0, 0];
    for (const h of [u, v, w]) {
      const m = Math.hypot(h[0], h[1], h[2]), n = [h[0] / m, h[1] / m, h[2] / m];
      const d = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      pl.push(n[0], n[1], n[2], d + m, -n[0], -n[1], -n[2], m - d);
    }
    for (let i = 0; i < 3; i++) {
      const r = Math.abs(u[i]) + Math.abs(v[i]) + Math.abs(w[i]);
      bb[i] = c[i] - r; bb[i + 3] = c[i] + r;
    }
    solid(pl, bb, mat);
  }
  function group(fn, line = 3) {
    const g = gid, e = edge;
    gid = g || ++nid; edge = line;
    fn();
    gid = g; edge = e;
  }
  // 球を並べた丸い棒（太さは r0 から r1 へ）
  function rod(p, q, r0, r1, mat) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, r, r, r, mat);
      }
    }, edge);
  }
  function proj(x, y, z) {
    return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z), x + y + z];
  }
  // 仕上げ画面への点打ち。d を指定すると手前の立体に隠れる
  function dot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d !== undefined && col[i] && dep[i] > d + 1) return;
    fin[i] = c;
  }
  function stamp(x, y, rows, pal, d) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") dot(x + i, y + j, pal[rows[j][i]], d);
      }
    }
  }
  function star(x, y, r, c, d) {
    if (r < 1) return;
    dot(x, y, WHITE, d);
    for (let k = 1; k <= r; k++) {
      const v = k === r && r > 1 ? c : WHITE;
      dot(x - k, y, v, d); dot(x + k, y, v, d); dot(x, y - k, v, d); dot(x, y + k, v, d);
    }
  }
  function twinkle(t, at, x, y, c, d) {
    const k = mod(t - at, 48);
    if (k < 8) star(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c, d);
  }

  // 台座と奥の2枚の壁。wall(u, z, left, x, y) は壁の絵柄を返す（u は画面の横位置）
  let wallId = 0;
  function room(a, H, floor, side, wall, frame) {
    box(-a, -a, -5, a, a, 0, (x, y, z, nx, ny, nz) => nz > 0.5 ? floor(x, y, z) : side(x, y, z));
    wallId = nid + 1;
    group(() => {
      box(-a, -a, 0, 2 - a, a, H, (x, y, z, nx) => nx > 0.5 ? wall(x - y, z, true, x, y) : frame);
      box(2 - a, -a, 0, a, 2 - a, H, (x, y, z, nx, ny) => ny > 0.5 ? wall(x - y, z, false, x, y) : frame);
    }, 1);
  }
  OY = 52;
  const brick = ramp("#b05a44"), brick2 = ramp("#c46c50"), brick3 = ramp("#98493c"), mortar = ramp("#d8b49a"), frame = ramp("#5a3430");
  const wood = ramp("#a8673a"), woodDk = ramp("#7c4628"), woodLt = ramp("#cf8c50"), tileA = ramp("#c99462"), tileB = ramp("#a97048");
  const slate = ramp("#2f3f42", 0.35), chalk = ramp("#f4ecd8", 0.2), cream = ramp("#fdf2de", 0.3), red = ramp("#cf3e38"), steel = ramp("#b8c2d4");
  const dark = ramp("#3a2a34"), shade = ramp("#3f7a6c"), jar = ramp("#e8b458"), jar2 = ramp("#8cc4c8"), cake = ramp("#f6d99a", 0.35), berry = ramp("#e8486a");
  const lamps = [[-8, 6, 24], [-1, -6, 26], [8, -9, 24]];
  function wall(u, z, left, x, y) {
    const a = left ? y : x, row = Math.floor(z / 3.2), off = mod(row, 2) * 3;
    if (left && y > -4 && y < 9 && z > 12 && z < 24) {
      if (y < -2.8 || y > 7.8 || z < 13.2 || z > 22.8) return woodLt;
      if (z > 19.5 && z < 21 && y > -1 && y < 6) return chalk;
      if ((Math.abs(z - 17.5) < 0.55 || Math.abs(z - 15.2) < 0.55) && y > -1.5 && y < 6.5 && noise(y * 1.7, z) > 0.3) return chalk;
      return slate;
    }
    if (mod(z, 3.2) < 0.6 || mod(a + off, 6) < 0.6) return mortar;
    const n = noise((a + off) / 6, row);
    return n > 0.7 ? brick2 : n < 0.25 ? brick3 : brick;
  }
  function cup(x, y, z, body) {
    group(() => {
      cyl(x, y, z, z + 0.7, 2.4, 2.4, cream);
      cyl(x, y, z + 0.7, z + 3.6, 1.3, 1.7, (px, py, pz, nx, ny, nz) => nz > 0.9 ? (Math.hypot(px - x, py - y) < 1.1 ? woodDk : cream) : body);
      ell(x + 1.5, y - 1.2, z + 2.2, 0.9, 0.9, 1.1, body);
    }, 1);
  }
  function build() {
    room(16, 30, (x, y) => (Math.floor(x / 4) + Math.floor(y / 4)) & 1 ? tileA : tileB, (x, y, z) => z > -1.5 ? woodDk : frame, wall, frame);
    for (const z of [15, 22]) {
      box(-3, -14, z, 12, -11.4, z + 1.2, woodLt);
      for (let i = 0; i < 5; i++) {
        const x = -1.2 + i * 3.1, m = [jar, jar2, cream, red, jar][(i + (z > 20 ? 2 : 0)) % 5];
        group(() => {
          cyl(x, -12.6, z + 1.2, z + 3.6 + (i % 2), 1.2, 1.2, m);
          cyl(x, -12.6, z + 3.6 + (i % 2), z + 4.4 + (i % 2), 0.9, 0.9, woodDk);
        }, 1);
      }
    }
    // カウンター（前面は縦板張り）
    box(-12, -4, 0, 9, 2, 10, (x, y, z, nx, ny) => ny > 0.9 && (mod(x, 3.5) < 0.7 || z < 1.2 || z > 8.6) ? woodDk : wood);
    box(-13, -4.6, 10, 10, 3, 12, (x, y, z, nx, ny, nz) => nz > 0.9 ? woodLt : wood);
    group(() => {
      box(-11.5, -3.6, 12, -5, 0.6, 19, (x, y, z, nx, ny) => ny > 0.9 && z < 16 && Math.abs(x + 8.2) < 2.4 ? dark : ny > 0.9 && Math.abs(z - 17.4) < 0.7 && mod(x, 2) < 1 ? cream : red);
      box(-11.8, -3.8, 19, -4.7, 0.8, 20.2, steel);
      box(-9, 0.6, 14.8, -7.4, 1.8, 15.8, steel);
      cyl(-8.2, 0, 12, 13.8, 1.1, 1.3, cream);
    }, 1);
    cup(-0.8, 0, 12, cream);
    group(() => {
      cyl(6, -1, 12, 13, 3.4, 3.4, cream);
      cyl(6, -1, 13, 16, 2.6, 2.6, (x, y, z, nx, ny, nz) => z > 15.2 || nz > 0.9 ? cream : mod(z, 1.6) < 0.5 ? berry : cake);
      ell(6, -1, 17, 0.9, 0.9, 0.9, berry);
    }, 1);
    for (const [x, y] of [[-5, 9], [5, 10]]) {
      group(() => {
        cyl(x, y, 0, 1, 2.6, 2.4, dark);
        cyl(x, y, 1, 7, 0.8, 0.8, dark);
        cyl(x, y, 7, 9.4, 3, 3, (px, py, pz, nx, ny, nz) => nz > 0.9 ? red : woodDk);
      }, 1);
    }
  }
  const bulbs = lamps.map(([x, y, z]) => proj(x, y, z - 1));
  function move(t) {
    for (const [x, y, z] of lamps) {
      group(() => {
        cyl(x, y, z, z + 3.4, 3.6, 1.2, shade);
        cyl(x, y, z + 3.4, z + 4.6, 0.9, 0.9, dark);
      }, 1);
    }
  }
  function tint(t, c, x, y, z, f, id) {
    const sx = x - y, sy = (x + y) / 2 - z;
    let g = 0;
    for (let i = 0; i < bulbs.length; i++) {
      const r = 8.6 + Math.sin(t / 48 * TAU * (i + 2) + i * 2) * 1.1 + Math.sin(t / 8 * TAU + i) * 0.35;
      g = Math.max(g, 1 - Math.hypot(sx - (bulbs[i][0] - OX), (sy - (bulbs[i][1] - OY) - 2) * 1.1) / r);
    }
    if (g <= 0) return c;
    return lift(c, g > 0.55 ? 0.34 : g > 0.25 ? 0.22 : dith(x, y, z) < 0.6 ? 0.13 : 0, 0xff74d4ff);
  }
  function fx(t) {
    lamps.forEach(([x, y, z], i) => {
      const top = proj(x, y, z + 4.6), end = proj(x, y, 33), p = bulbs[i];
      for (let k = end[1]; k < top[1]; k++) dot(top[0], k, hx("#2c1c28"), top[2] + 3);
      const glow = hx(mod(t + i * 11, 24) < 12 ? "#fffbe0" : "#ffe98a");
      for (let k = -1; k <= 1; k++) dot(p[0] + k, p[1] + 1, glow);
      dot(p[0], p[1] + 2, hx("#ffd257"));
    });
    for (const [x, y, z, ph] of [[-0.8, 0, 17, 0], [-8.2, 0, 15, 2]]) {
      const p = proj(x, y, z);
      for (let k = 0; k < 7; k++) {
        if (mod(k - t / 2 + ph, 6) >= 4) continue;
        const sx = p[0] + Math.round(Math.sin(k * 0.8 - t / 12 * TAU + ph));
        dot(sx, p[1] - k, hx("#fdf6ee"), p[2] + 2);
      }
    }
  }

  function nearer(i, j) { return col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]; }
  function compose(t) {
    fin.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (fac[i] === 1 && oid[i + N] === oid[i] && fac[i + N] > 1) c = hil[i];
          c = tint(t, c, WX[i], WY[i], WZ[i], fac[i], oid[i]);
          if (nearer(i, i - 1) || nearer(i, i + 1) || nearer(i, i - N) || nearer(i, i + N)) c = lin[i];
          fin[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) fin[i] = OUT;
      }
    }
  }

  dep.fill(-999);
  build();
  const snapshot = layers.map(a => a.slice()), firstId = nid;

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    for (let k = 0; k < layers.length; k++) layers[k].set(snapshot[k]);
    nid = firstId; gid = 0; edge = 3;
    move(t);
    compose(t);
    fx(t);
    screen.set(fin);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cafe_interior_iso;
}
]);
