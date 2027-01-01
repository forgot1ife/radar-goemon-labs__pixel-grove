window.pixelBatch("9571-iso",[
function(){
const bg_harbor_sea_iso = (() => {
  // 青い港と水平線　12fps・48コマ（アイソメ立体）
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
  const sky = ["#d5f1ff", "#a6dcfb", "#78c2f5", "#52a3ea", "#3a86d8"].map(c => ramp(c, 0.2));
  const offing = ramp("#2a86c4", 0.3), offing2 = ramp("#3ca2d4", 0.3), cliff = ramp("#5fa07c"), frame = ramp("#3f6f9e");
  const sea = ramp("#2aa0d2", 0.4), sea2 = ramp("#1f88c0", 0.4), deep = ramp("#19649c"), abyss = ramp("#164c80");
  const rock = ramp("#8d90a8"), rock2 = ramp("#a9a8b8"), white = ramp("#f6f4f2", 0.34), red = ramp("#dc4438"), dark = ramp("#3d3c58");
  const lamp = ramp("#ffe26a", 0.25), wood = ramp("#b47c48"), woodDk = ramp("#835430"), hull = ramp("#d8503c"), sail = ramp("#fdf8ee", 0.25), rope = ramp("#e8d09a");
  function build() {
    room(16, 30, (x, y) => noise(x / 3, y / 3) > 0.62 ? sea2 : sea, (x, y, z) => {
      const w = z + Math.sin((x - y) * 0.5) * 0.8;
      return w > -1.2 ? sea : w > -3.2 ? deep : abyss;
    }, (u, z, left, x, y) => {
      if (z < 9) return mod(z, 2.4) < 0.7 && noise(u / 3, z) > 0.55 ? offing2 : offing;
      if (left && z < 9 + Math.max(0, 4.5 - Math.abs(y - 6) * 0.55)) return cliff;
      return band(sky, (z - 10) / 4.4, x, y, z);
    }, frame);
    // 岩場と灯台
    for (const [x, y, r, h] of [[8, -9, 6.6, 4.5], [3, -11, 3.6, 3], [11, -4, 3.4, 2.6]]) {
      ell(x, y, 0, r, r, h, (px, py, pz) => noise(px / 1.7, py / 1.7 + pz) > 0.6 ? rock2 : rock, 0);
    }
    cyl(8, -9, 3, 19, 3.6, 2.5, (x, y, z) => z > 7 && z < 10 || z > 13.5 && z < 16.5 ? red : Math.abs(x - y - 17) < 1 && z < 7 ? dark : white);
    cyl(8, -9, 19, 20.4, 4, 4, dark);
    cyl(8, -9, 20.4, 24, 2.3, 2.3, (x, y) => mod(x - y, 2.2) < 0.7 ? dark : lamp);
    cyl(8, -9, 24, 28, 3.4, 0.3, red);
    // 桟橋
    box(-14, 4, 2.6, 2, 12, 4.4, (x, y, z, nx, ny, nz) => nz > 0.9 ? (mod(x, 3) < 0.8 ? woodDk : wood) : woodDk);
    for (const [x, y] of [[-12, 11.4], [-5.5, 11.4], [1, 11.4], [1, 4.6]]) {
      cyl(x, y, 0, 6.4, 1.1, 1.1, (px, py, pz) => pz > 5.2 ? rope : woodDk);
    }
    group(() => {
      cyl(-8, 6.8, 4.4, 8, 1.9, 1.9, (x, y, z) => Math.abs(z - 5.6) < 0.45 || Math.abs(z - 7) < 0.45 ? dark : wood);
    }, 1);
  }
  const boatX = 9, boatY = 2.5;
  function move(t) {
    const bob = Math.sin(t / 24 * TAU) * 0.8, x = boatX, y = boatY;
    group(() => {
      solid([0, 1, -0.45, y + 2.6, 0, -1, -0.45, -(y - 2.6), 1, 0, -0.8, x + 4, -1, 0.0, -0.8, 5 - x, 1, 1, 0, x + y + 5.4, 1, -1, 0, x - y + 5.4, 0, 0, 1, 3.4 + bob, 0, 0, -1, -bob],
        [x - 8, y - 5, bob, x + 8, y + 5, 3.4 + bob], (px, py, pz, nx, ny, nz) => nz > 0.9 ? rope : pz > 2 + bob ? white : hull);
    }, 1);
    cyl(x - 0.5, y, 3.4 + bob, 17 + bob, 0.6, 0.6, woodDk);
    solid([0, 1, 0, y + 0.5, 0, -1, 0, -(y - 0.5), 1, 0, 0.55, x - 1.2 + 0.55 * (16.5 + bob), -1, 0, 0, 7.5 - x, 0, 0, -1, -(5 + bob)],
      [x - 8, y - 0.5, 5 + bob, x - 1, y + 0.5, 17 + bob], sail);
    group(() => box(x - 0.5, y - 0.3, 17 + bob, x + 2.6, y + 0.3, 18.8 + bob, red), 1);
  }
  function tint(t, c, x, y, z, f, id) {
    if (id === wallId) {
      const u = x - y;
      if (z > 11) {
        for (const [base, cz, s] of [[-26, 23, 1], [6, 23, 1], [-10, 16, 0.75], [22, 16, 0.75]]) {
          const du = u - (mod(base + t * 2 / 3 + 32, 64) - 32), dz = z - cz;
          const v = Math.min(Math.hypot(du / 1.6, dz) - 2.4 * s, Math.hypot((du + 5 * s) / 1.6, dz + 0.6) - 1.7 * s, Math.hypot((du - 5 * s) / 1.8, dz + 0.8) - 1.6 * s);
          if (v < 0 && dz > -1.8 * s) return hx(dz < -0.5 ? "#d3e6fb" : "#ffffff");
        }
      } else if (z < 8.6 && noise(u, Math.floor(z / 1.4)) > 0.9 && mod(t + u * 7 + z * 11, 24) < 9) return hx("#d8f8ff");
      return c;
    }
    if (f === 1 && z < 0.1) {
      const k = Math.floor((x + y) / 3);
      if (mod(x + y, 3) < 0.9 && mod(x - y + k * 5 + Math.sin(t / 48 * TAU) * 2.5 + k, 11) < 4) return lift(c, 0.4);
      if (noise(x, y) > 0.95 && mod(t + noise(y, x) * 48, 24) < 5) return WHITE;
      const d = Math.hypot(x - boatX, y - boatY);
      if (d > 4.5 && d < 6 + Math.sin(t / 24 * TAU) * 0.8) return lift(c, 0.5);
    }
    return c;
  }
  function fx(t) {
    const a = t / 48 * TAU;
    [[21, 17, 0], [33, 11, 2.4]].forEach(([bx, by, ph], i) => {
      const x = bx + Math.round(Math.cos(a + ph) * 3), y = by + Math.round(Math.sin(a + ph) * 2), up = mod(t + i * 4, 12) < 6;
      stamp(x, y, up ? ["W.....W", "WW...WW", ".GW.WG.", "...W..."] : [".......", "..W.W..", "WWGWGWW", "G..W..G"], { W: WHITE, G: hx("#47587c") });
    });
    if (mod(t, 24) < 12) {
      const p = proj(8, -9, 22);
      star(p[0] - 1, p[1], 3, hx("#fff2a0"));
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
return bg_harbor_sea_iso;
},
function(){
const bg_festival_night_iso = (() => {
  // 夏祭りの提灯通り　12fps・48コマ（アイソメ立体）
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
  const night = ["#5a3a78", "#43316e", "#322a62", "#252354", "#1b1c46", "#14163a"].map(c => ramp(c, 0.2));
  const frame = ramp("#3b2c5c"), stone = ramp("#6d6488"), stone2 = ramp("#8a7c9c"), joint = ramp("#48406a"), under = ramp("#3a2a4e");
  const wood = ramp("#a4663c"), woodDk = ramp("#6e3e2e"), red = ramp("#dc3c3a"), blue = ramp("#3c78cc"), white = ramp("#fbf2e2", 0.3);
  const lampR = ramp("#ff5640", 0.3), lampW = ramp("#ffeec4", 0.2), black = ramp("#31243a"), gold = ramp("#ffc844"), candy = ramp("#ff5a82"), mint = ramp("#64d0a0");
  const skin = ramp("#f2bc96"), hair = ramp("#46304a"), yukata = ramp("#4a5ab8"), yukata2 = ramp("#e27aa0"), obi = ramp("#ffd45c");
  function stripes(a, m) { return mod(a, 4) < 2 ? m : white; }
  function stall(x0, y0, x1, y1, alongY, color, goods) {
    // alongY が真なら客側は +x 面、偽なら +y 面
    box(x0, y0, 0, x1, y1, 8, (x, y, z, nx, ny, nz) => nz > 0.9 ? wood : z > 5.2 ? stripes(alongY ? y : x, color) : mod(alongY ? y : x, 3.4) < 0.7 ? woodDk : wood);
    group(() => {
      for (const [x, y] of [[x0 + 0.7, y0 + 0.7], [x1 - 0.7, y0 + 0.7], [x0 + 0.7, y1 - 0.7], [x1 - 0.7, y1 - 0.7]]) cyl(x, y, 8, 14.5, 0.55, 0.55, woodDk);
    }, 1);
    for (let i = 0; i < 3; i++) {
      const k = (i + 0.5) / 3, x = alongY ? x1 - 2.2 : x0 + (x1 - x0) * k, y = alongY ? y0 + (y1 - y0) * k : y1 - 2.2;
      group(() => {
        cyl(x, y, 8, 9, 1.2, 1.2, woodDk);
        ell(x, y, 10.2, 1.5, 1.5, 1.6, goods[i]);
      }, 1);
    }
    const xa = x0 - 1, xb = x1 + 1, ya = y0 - 1, yb = y1 + 1;
    const pl = alongY ? [0.45, 0, 1, 16 + 0.45 * xa, -0.45, 0, -1, -(14 + 0.45 * xa)] : [0, 0.45, 1, 16 + 0.45 * ya, 0, -0.45, -1, -(14 + 0.45 * ya)];
    pl.push(1, 0, 0, xb, -1, 0, 0, -xa, 0, 1, 0, yb, 0, -1, 0, -ya);
    solid(pl, [xa, ya, 9, xb, yb, 17], (x, y) => stripes(alongY ? y : x, color));
  }
  function person(x, y, robe) {
    group(() => {
      cyl(x, y, 0, 6.5, 2.2, 1.4, (px, py, pz) => Math.abs(pz - 4) < 0.8 ? obi : noise(px * 1.6, py + pz * 1.6) > 0.82 ? white : robe);
      ell(x, y, 8.6, 2.1, 2.1, 2.2, (px, py, pz, nx, ny) => pz > 9 || ny < 0.2 && nx < 0.6 ? hair : skin);
      ell(x - 0.6, y - 0.6, 11, 1.1, 1.1, 1, hair);
    }, 1);
  }
  function build() {
    room(16, 31, (x, y) => {
      const path = Math.abs(x - y) < 8;
      if (path && (mod(x, 4) < 0.6 || mod(y, 4) < 0.6)) return joint;
      return path ? (noise(x / 4, y / 4) > 0.6 ? stone2 : stone) : noise(x, y) > 0.9 ? stone : joint;
    }, (x, y, z) => z > -1.5 ? joint : under,
      (u, z, left, x, y) => band(night, (z - 6) / 4.4, x, y, z), frame);
    stall(-13, 0, -6, 12, true, red, [candy, gold, red]);
    stall(0, -13, 12, -6, false, blue, [mint, gold, candy]);
  }
  const strings = [[[-13, 13], [-13, -13], 30.5], [[-13, -13], [13, -13], 30.5]];
  const lanterns = [];
  strings.forEach(([p, q, z], s) => {
    for (let i = s ? 1 : 0; i < 5; i++) {
      const k = i / 4;
      lanterns.push({ x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, z: z - 4 - Math.sin(k * Math.PI) * 2.4, s, n: i + s * 4 });
    }
  });
  function move(t) {
    for (const l of lanterns) {
      const sw = Math.sin(t / 24 * TAU + l.n * 0.9) * 0.9, x = l.x + (l.s ? sw : 0), y = l.y + (l.s ? 0 : sw);
      const m = l.n % 2 ? lampW : lampR;
      group(() => {
        ell(x, y, l.z, 2.2, 2.2, 2.7, (px, py, pz) => Math.abs(pz - l.z) < 0.5 ? (m === lampR ? red : gold) : m);
        cyl(x, y, l.z + 2.2, l.z + 3.3, 1.2, 1.2, black);
        cyl(x, y, l.z - 3.3, l.z - 2.2, 1.1, 1.1, black);
      }, 1);
    }
    person(2, 7, yukata);
    person(7, 2 + Math.sin(t / 48 * TAU) * 0.6, yukata2);
  }
  const works = [[1, 18, 10, "#ff6a9a", 44], [-5, 15, 8, "#6ae0ff", 14], [6, 17, 8, "#ffe066", 28]];
  function tint(t, c, x, y, z, f, id) {
    if (id === wallId) {
      const u = x - y;
      for (const [cu, cz, R, color, at] of works) {
        const k = mod(t - at, 48);
        if (k > 24) continue;
        const du = u - cu, dz = z - cz + (k > 12 ? (k - 12) * 0.2 : 0), r = Math.hypot(du, dz), rr = R * Math.sin(Math.min(1, k / 14) * Math.PI / 2);
        const spoke = Math.abs(mod(Math.atan2(dz, du) * 12 / TAU + 0.5, 1) - 0.5) * r * TAU / 12;
        if (spoke < 0.6 && r <= rr && r > rr - 3) return r > rr - 1.2 ? WHITE : hx(color);
        if (k < 6 && r < 2) return WHITE;
        if (k < 18 && spoke < 0.6 && r < rr - 4 && r > rr - 6) return hx(color);
      }
      if (z > 17 && noise(u, z * 1.3) > 0.955 && mod(t + u * 9, 24) < 16) return hx("#f4ecff");
      return c;
    }
    if (f === 1 && z < 0.1) {
      const g = Math.min(Math.hypot(x + 6, y - 6), Math.hypot(x - 6, y + 6));
      if (g < 8 + Math.sin(t / 12 * TAU) * 0.6) return lift(c, g < 5 ? 0.3 : 0.16, 0xff5aa8ff);
    }
    return c;
  }
  function fx(t) {
    const wire = hx("#d8c4a0");
    for (const [p, q, z] of strings) {
      for (let k = 0; k <= 36; k++) {
        const u = k / 36, s = proj(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, z - Math.sin(u * Math.PI) * 2.4);
        dot(s[0], s[1], wire, s[2] + 1);
      }
    }
    for (const l of lanterns) {
      const sw = Math.sin(t / 24 * TAU + l.n * 0.9) * 0.9, p = proj(l.x + (l.s ? sw : 0), l.y + (l.s ? 0 : sw), l.z);
      dot(p[0] - 1, p[1] - 1, l.n % 2 ? WHITE : hx("#ffc6a0"), p[2] + 8);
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
return bg_festival_night_iso;
},
function(){
const furn_wooden_chair_iso = (() => {
  // 木のダイニング椅子　12fps・48コマ（アイソメ立体）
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

  OY = 62;
  const wood = ramp("#d99a4e"), grain = ramp("#c07f38"), light = ramp("#edb866"), dark = ramp("#a86a30"), hole = ramp("#5a321e", 0.4);
  let lift3 = 0;
  const timber = (x, y, z) => {
    const n = noise((x + y) / 7 + Math.floor((z - lift3) / 2.3) * 5.1, (z - lift3) / 2.3);
    return n > 0.74 ? grain : n < 0.16 ? light : wood;
  };
  function build() {}
  function move(t) {
    const h = Math.round(Math.max(0, Math.sin(t / 24 * TAU)) * 3);
    lift3 = h;
    for (const [x, y] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) {
      group(() => {
        cyl(x, y, h, h + 2, 1.7, 1.9, dark);
        cyl(x, y, h + 2, h + 18, 1.9, 2.5, timber);
      }, 1);
    }
    group(() => {
      box(-10.8, -10, h + 6, -9.2, 10, h + 8, dark);
      box(9.2, -10, h + 6, 10.8, 10, h + 8, dark);
      box(-10, -0.8, h + 6, 10, 0.8, h + 8, dark);
    }, 1);
    // 座面（角を丸めた厚板）
    group(() => box(-11, -11, h + 14.6, 11, 11, h + 17, dark), 1);
    const pl = [0, 0, 1, h + 21, 0, 0, -1, -(h + 17)];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, c = Math.cos(a), s = Math.sin(a), sq = 12.6 * Math.pow(Math.pow(Math.abs(c), 1.3) + Math.pow(Math.abs(s), 1.3), 1 / 1.3);
      pl.push(c, s, 0, sq);
    }
    group(() => solid(pl, [-13.5, -13.5, h + 17, 13.5, 13.5, h + 21], (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z > h + 19.6 ? light : wood;
      if (Math.abs(mod(x + 4.2, 8.4) - 4.2) > 3.8) return dark;
      return noise(x / 8.4 + 9, y / 6 + Math.floor((x + 12) / 8.4) * 3) > 0.66 ? wood : mod(y + Math.sin(x * 0.7) * 1.4, 5.5) < 0.8 ? wood : light;
    }), 1);
    for (const x of [-10.5, 10.5]) group(() => cyl(x, -10.5, h + 21, h + 39, 2, 1.8, timber), 1);
    for (const x of [-4.6, 0, 4.6]) group(() => box(x - 1.3, -11.4, h + 21, x + 1.3, -10, h + 37, timber), 1);
    // 丸みのある笠木とハートの透かし
    const arch = [0, 1, 0, -9.2, 0, -1, 0, 12.2, 1, 0, 0, 13, -1, 0, 0, 13, 0, 0, -1, -(h + 35)];
    for (let i = -3; i <= 3; i++) {
      const a = Math.PI / 2 + i * 0.3, c = Math.cos(a), s = Math.sin(a);
      arch.push(c * 0.55, 0, s, s * (h + 46) + c * c * 2);
    }
    group(() => solid(arch, [-13, -12.2, h + 35, 13, -9.2, h + 47], (x, y, z, nx, ny, nz) => {
      if (ny > 0.9) {
        const rows = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
        const u = Math.floor(x + 3.5), v = Math.floor(h + 43.6 - z);
        if (rows[v] && rows[v][u] === "#") return hole;
        if (z < h + 36.4) return dark;
      }
      return nz > 0.6 ? light : timber(x, y, z);
    }), 1);
  }
  function tint(t, c, x, y, z) {
    const b = x - y + (z - lift3) * 0.8 - (-34 + t * 2.3);
    return Math.abs(b) < 2.2 ? lift(c, 0.36, 0xff9ce8ff) : c;
  }
  function fx(t) {
    for (const [x, y, z, at] of [[-10.5, -9, 40, 8], [11, 11, 21, 30]]) {
      const p = proj(x, y, z + lift3);
      twinkle(t, at, p[0], p[1], hx("#ffe9a0"));
    }
    if (mod(t, 24) >= 12 && mod(t, 24) < 17) {
      const k = mod(t, 24) - 12, c = hx("#c9975c");
      for (const s of [-1, 1]) {
        const p = proj(s > 0 ? 14 : -10, s > 0 ? -8 : 15, 1);
        dot(p[0] + s * k, p[1], c); dot(p[0] + s * (k + 1), p[1] - 1, c);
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
return furn_wooden_chair_iso;
},
function(){
const furn_study_lamp_iso = (() => {
  // 白いデスクライト　12fps・48コマ（アイソメ立体）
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

  OY = 60;
  const white = ramp("#e4e8f4", 0.4), white2 = ramp("#f8f9fe", 0.3), joint = ramp("#8c96b4"), dark = ramp("#4a4c6a"), bulb = ramp("#ffe878", 0.2), glowRim = ramp("#ffdc66", 0.25);
  const page = ramp("#fbf4de", 0.3), cover = ramp("#4a72c8"), ink = ramp("#8a8298", 0.3), mark = ramp("#e2504a");
  const base = [-8, 8], elbow = [-14, 8, 30], head = [8, -5, 38];
  function build() {
    group(() => {
      box(-1, -11, 0.6, 17, 2, 1.8, cover);
      box(0, -10, 1.8, 7.7, 1, 3.6, (x, y, z, nx, ny, nz) => nz > 0.9 && mod(y, 2.4) < 0.8 && x > 1.4 && x < 6.6 && y > -8.5 && y < -0.5 ? ink : page);
      box(8.3, -10, 1.8, 16, 1, 3.6, (x, y, z, nx, ny, nz) => nz > 0.9 && mod(y, 2.4) < 0.8 && x > 9.4 && x < 14.6 && y > -8.5 && y < -0.5 ? ink : page);
      box(7.6, -10, 1.8, 8.4, 1, 2.8, mark);
    }, 1);
    group(() => {
      cyl(base[0], base[1], 0, 3.4, 10.5, 10.5, (x, y, z, nx, ny, nz) => z < 1 ? joint : white);
      cyl(base[0], base[1], 3.4, 4.6, 8, 6.5, white2);
    }, 1);
    cyl(base[0] + 3.5, base[1] + 3.5, 4.6, 5.6, 1.5, 1.5, joint);
    cyl(base[0] - 1, base[1] - 1, 4.6, 8, 2.4, 2.4, joint);
    rod([base[0] - 1, base[1] - 1, 7], elbow, 1.7, 1.7, white);
  }
  function move(t) {
    const nod = Math.sin(t / 48 * TAU), h = [head[0], head[1], head[2] + nod];
    rod(elbow, [h[0] - 1, h[1] + 1, h[2] + 7], 1.7, 1.7, white);
    ell(elbow[0], elbow[1], elbow[2], 3, 3, 3, joint);
    ell(h[0], h[1], h[2] - 4.6, 5.4, 5.4, 4.6, bulb);
    group(() => {
      cyl(h[0], h[1], h[2] - 4, h[2] - 2.6, 12.6, 12.4, glowRim);
      cyl(h[0], h[1], h[2] - 2.6, h[2] + 5, 12.4, 6, (x, y, z) => z > h[2] + 4.2 ? white2 : white);
      ell(h[0], h[1], h[2] + 5, 6, 6, 4, white2, h[2] + 5);
    }, 1);
    cyl(h[0] - 1, h[1] + 1, h[2] + 6, h[2] + 10, 2.4, 2.4, joint);
  }
  function tint(t, c, x, y, z) {
    if (z > 4 || Math.hypot(x - 8, y + 5) > 16) return c;
    return lift(c, mod(Math.hypot(x - 8, y + 5) - t * 0.5, 8) < 2.2 ? 0.34 : 0.1, 0xff98f2ff);
  }
  function fx(t) {
    const nod = Math.sin(t / 48 * TAU), top = proj(head[0], head[1], head[2] - 4 + nod), bottom = proj(8, -5, 1);
    const a = hx("#ffe47a"), b = hx("#fff6c0");
    for (let y = top[1] + 2; y <= bottom[1]; y++) {
      const k = (y - top[1]) / (bottom[1] - top[1]), half = Math.round(16 + k * 5);
      for (let x = top[0] - half; x <= top[0] + half; x++) {
        const i = y * N + x;
        if (x < 2 || x > N - 3 || fin[i]) continue;
        const wave = mod(k * 24 - t / 2, 6) < 2.4, edge2 = half - Math.abs(x - top[0]) < 2;
        if (wave && mod(x + y * 2, 4) === 0) dot(x, y, a);
        else if (edge2 && mod(x + y, 2) === 0) dot(x, y, b);
        else if (mod(x - y * 2, 8) === 0 && mod(y, 2) === 0) dot(x, y, b);
      }
    }
    // 机に落ちる光の輪（透明な場所にだけ置くので縁取りが付かない）
    const spread = 14 + Math.sin(t / 24 * TAU) * 0.8;
    for (let y = bottom[1] - 12; y <= bottom[1] + 12; y++) {
      for (let x = bottom[0] - 24; x <= bottom[0] + 24; x++) {
        if (x < 2 || x > N - 3 || y < 2 || y > N - 3 || fin[y * N + x]) continue;
        const r = Math.hypot((x - bottom[0]) / 1.41, (y - bottom[1]) / 0.71);
        if (r < spread - 4) dot(x, y, hx("#fff3b4"));
        else if (r < spread && mod(x + y, 2) === 0) dot(x, y, a);
      }
    }
    const g = proj(head[0] - 2, head[1] + 7, head[2] + 2 + nod);
    twinkle(t, 16, g[0], g[1], hx("#fff0a0"));
    twinkle(t, 40, bottom[0] + 9, bottom[1] - 5, hx("#ffe45c"));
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
return furn_study_lamp_iso;
},
function(){
const furn_rug_round_iso = (() => {
  // 丸い編みラグ　12fps・48コマ（アイソメ立体）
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

  OY = 40;
  const beige = ramp("#e8c795", 0.42), blue = ramp("#8ecbea", 0.42), white = ramp("#fbf4e6", 0.34), coral = ramp("#f09a86", 0.4), gold = ramp("#f2c860", 0.4), beigeD = ramp("#d3a872", 0.4);
  const R = 21;
  const rings = [coral, gold, white, blue, beige, white, blue];
  const height = (x, y) => {
    const r = Math.hypot(x, y);
    if (r > R) return null;
    const braid = Math.sin(mod(r, 3.2) / 3.2 * Math.PI);
    return 2.2 + braid * 1.5 + (r < 3.2 ? 1 : 0);
  };
  function build() {
    field(-R, -R, 0, R, R, 5, height, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y), k = Math.min(6, Math.floor(r / 3.2)), a = Math.atan2(y, x);
      const m = rings[k];
      if (z < 1.6) return beigeD;
      if (mod(r, 3.2) < 0.55 && r > 2) return m === white ? beige : m === beige ? beigeD : m === blue ? ramp.deepBlue : m === coral ? coral : beigeD;
      if (k > 0 && mod(a * (k * 3.2 + 1.6) / 2.6 + mod(r, 3.2) * 0.45 + k, 2) < 0.55) return m === white ? beige : m === beige ? beigeD : m === blue ? ramp.deepBlue : m === gold ? beigeD : white;
      return m;
    });
  }
  ramp.deepBlue = ramp("#66a8d4", 0.42);
  function move(t) {
    const a = t / 24 * TAU;
    for (let i = 0; i < 30; i++) {
      const g = i / 30 * TAU, wave = Math.sin(g * 3 - a), r = R + 1 + wave * 0.45;
      const m = [white, blue, beige][i % 3];
      ell(Math.cos(g) * r, Math.sin(g) * r, 1.7 + wave * 0.7, 2.3, 2.3, 2, (x, y, z) => noise(x * 2.1, y * 2.1 + z) > 0.82 ? white : m);
    }
  }
  function tint(t, c, x, y, z, f) {
    const r = Math.hypot(x, y);
    if (r > R - 0.2) return c;
    const d = mod(Math.atan2(y, x) - t / 48 * TAU, TAU);
    if (d < 0.75) return lift(c, d < 0.5 && d > 0.18 ? 0.3 : 0.15, 0xffd4f4ff);
    if (noise(x * 1.7, y * 1.7) > 0.93) return lift(c, 0.22);
    return c;
  }
  function fx(t) {
    for (const [x, y, z, at] of [[-13, 4, 4, 4], [8, -10, 4, 20], [6, 11, 4, 34]]) {
      const p = proj(x, y, z);
      twinkle(t, at, p[0], p[1], hx("#ffe8b0"));
    }
    // ふわりと舞う綿ぼこり
    for (let i = 0; i < 4; i++) {
      const u = mod(t / 48 + i / 4, 1), p = proj(noise(i, 3) * 22 - 11, noise(i, 5) * 22 - 11, 6 + u * 12);
      if (u > 0.15 && u < 0.75) { dot(p[0], p[1], WHITE); dot(p[0] + 1, p[1], hx("#f3dcae")); }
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
return furn_rug_round_iso;
},
function(){
const furn_wall_shelf_iso = (() => {
  // 壁掛け木製棚　12fps・48コマ（アイソメ立体）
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

  OY = 49;
  const wood = ramp("#c9884a"), grain = ramp("#ac6e36"), light = ramp("#dda062"), bracket = ramp("#5c5474"), screw = ramp("#c8d0e4");
  const terra = ramp("#d97848"), terraD = ramp("#b85a36"), soil = ramp("#5c3a2c"), leaf = ramp("#63b888", 0.45), leaf2 = ramp("#8ad4a0", 0.4), tip = ramp("#f08ca0", 0.3);
  const red = ramp("#cf4650"), blue = ramp("#4672c4"), paper = ramp("#fbf1d8", 0.3), gold = ramp("#f4cb52"), mug = ramp("#f4f4fa", 0.34), coffee = ramp("#7a4628"), heart = ramp("#ee5a7c");
  function build() {
    for (const x of [-15, 15]) {
      solid([1, 0, 0, x + 1.5, -1, 0, 0, 1.5 - x, 0, -1, 0, 7, 0, 0, 1, 1, 0, 18, -14.5, 120.5], [x - 1.5, -7, -17, x + 1.5, 7.5, 1], bracket);
    }
    group(() => box(-23, -7.5, 1, 23, 7.5, 4, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return noise(x / 9, Math.floor(y / 2.4) * 3.1) > 0.66 ? wood : light;
      if (nx > 0.9) return Math.hypot(y, (z - 2) * 2) % 2.6 < 1 ? grain : wood;
      return noise(x / 7, z / 1.4) > 0.7 ? grain : wood;
    }), 1);
    for (const x of [-15, 15]) box(x - 0.6, 7.5, 2, x + 0.6, 7.9, 3, screw);
    group(() => {
      cyl(-15, 0, 4, 10, 4.2, 5.4, terra);
      cyl(-15, 0, 10, 12.4, 6, 6, (x, y, z, nx, ny, nz) => nz > 0.9 && Math.hypot(x + 15, y) < 4.8 ? soil : terraD);
    }, 1);
    // 赤い本（立てる）と青い本（少し傾ける）
    group(() => box(-5.5, -5, 4, -1, 5, 22, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return x < -4.6 || x > -1.9 || y < -4 ? red : paper;
      if (ny > 0.9) return Math.abs(z - 18.5) < 0.7 || Math.abs(z - 7.5) < 0.7 ? gold : Math.abs(z - 13) < 2 && Math.abs(x + 3.2) < 1.1 ? paper : red;
      return red;
    }), 1);
    const c = [3.2, 0, 12.3], s = 0.13, co = 0.99;
    group(() => slant(c, [2.2 * co, 0, 2.2 * s], [0, 4.6, 0], [-8 * s, 0, 8 * co], (x, y, z, nx, ny, nz) => {
      const u = (x - c[0]) * co + (z - c[2]) * s, v = (z - c[2]) * co - (x - c[0]) * s;
      if (nz > 0.8) return Math.abs(u) > 1.4 || y < -3.6 ? blue : paper;
      if (ny > 0.9) return Math.abs(v - 4.6) < 0.7 || Math.abs(v + 4.6) < 0.7 ? gold : blue;
      return blue;
    }), 1);
    group(() => {
      cyl(14, 0, 4, 14.5, 4.8, 5.2, (x, y, z, nx, ny, nz) => {
        if (nz > 0.9) return Math.hypot(x - 14, y) < 4 ? coffee : mug;
        return z < 5 ? screw : mug;
      });
      for (let i = 0; i <= 10; i++) {
        const a = -Math.PI / 2 + i / 10 * Math.PI, r = 5 + Math.cos(a) * 3.6;
        ell(14 + r * 0.82, -r * 0.57, 9.4 + Math.sin(a) * 3.4, 1.1, 1.1, 1.1, mug);
      }
    }, 1);
  }
  function move(t) {
    const a = t / 48 * TAU;
    // 放射状に開くぷっくりした葉（外葉の先だけ桃色）
    const leaves = [];
    for (let i = 0; i < 5; i++) leaves.push([i / 5 * TAU + 0.5, 6.4, 3.4, i]);
    for (let i = 0; i < 3; i++) leaves.push([i / 3 * TAU + 1.5, 3, 7.4, i + 5]);
    for (const [dir, out, up, n] of leaves) {
      const sw = Math.sin(a * 2 + n * 1.3) * 0.9;
      group(() => {
        for (let i = 0; i <= 4; i++) {
          const k = i / 4, w = 2.9 - Math.abs(k - 0.35) * 2.6;
          ell(-15 + Math.cos(dir) * out * k + sw * k * k, Math.sin(dir) * out * k - sw * k * k * 0.5, 12 + up * k * k + k, w, w, w, i === 4 && n < 5 ? tip : n % 2 ? leaf2 : leaf);
        }
      }, 1);
    }
  }
  function fx(t) {
    const m = proj(17.6, 3.6, 9);
    stamp(m[0] - 3, m[1] - 3, [".##.##.", "#o#####", "#######", ".#####.", "..###..", "...#..."], { "#": hx("#ee5a7c"), o: hx("#ffc0ce") }, m[2] + 3);
    for (let j = 0; j < 2; j++) {
      const p = proj(13 + j * 3, -j * 1.5, 17);
      for (let k = 0; k < 13; k++) {
        if (mod(k - t / 2 + j * 4, 12) >= 8) continue;
        const x = p[0] + Math.round(Math.sin(k * 0.55 - t / 12 * TAU + j * 2) * 1.5), y = p[1] - k;
        dot(x, y, WHITE);
        dot(x + 1, y, hx("#b8b4d8"));
      }
    }
    for (const [x, y, z, at] of [[-2, 5, 21, 7], [16, 4, 14, 24], [20, 7.5, 4, 38]]) {
      const p = proj(x, y, z);
      twinkle(t, at, p[0], p[1], hx("#ffeaa0"));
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
return furn_wall_shelf_iso;
},
function(){
const furn_floor_cushion_mint_iso = (() => {
  // ミントの大クッション　12fps・48コマ（アイソメ立体）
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
  const mint = ["#3f8a82", "#57a896", "#72c4a9", "#8edcbc", "#a9eccd", "#c4f6dd", "#e2fdee"].map(flat);
  const seam = ["#2f6e6e", "#3f8a82", "#57a896", "#68b9a1", "#7fcfb2", "#98e2c4", "#b6f0d6"].map(flat);
  const tag = ramp("#fdf6ea", 0.3), heart = ramp("#f27d96"), thread = ramp("#e6fff2", 0.2);
  function build() {}
  let q = 0;
  function cloth(x, y, z, nx, ny, nz) {
    const l = -0.34 * nx + 0.46 * ny + 0.82 * nz, a = Math.atan2(y, x), r = Math.hypot(x, y);
    const v = 0.7 + l * 5.1 + (noise(x * 1.9, y * 1.9 + z * 2.3) > 0.9 ? 0.6 : 0);
    const gore = Math.abs(mod(a * 6 / TAU + 0.27, 1) - 0.5) * r * TAU / 6;
    if (nz > 0.6 && r > 3.3 && r < 5.4) return band(seam, v + 0.4, x, y, z);
    if (r > 2.5 && gore < 0.62) return band(seam, v, x, y, z);
    if (Math.abs(z - (6.2 - q * 0.8)) < 0.6) return band(seam, v, x, y, z);
    return band(mint, v - (r > 2.5 && gore < 2 ? 0.7 : 0), x, y, z);
  }
  function move(t) {
    q = Math.sin(t / 24 * TAU);
    const r = 20.5 + q * 1.2, h = 13 - q * 2, hop = Math.max(0, -q) * 1.2;
    ell(0, 0, 7.5 - q * 0.9 + hop, r, r, h, cloth, 0);
    const top = 7.5 - q * 0.9 + hop + h;
    group(() => ell(0, 0, top - 0.7, 3.4, 3.4, 2.1, (x, y, z, nx, ny, nz) => nz > 0.75 ? mint[5] : seam[3]), 1);
    // 側面のタグ
    const tx = r * 0.93, ty = r * 0.36, tz = 3.6 + hop;
    group(() => box(tx - 0.6, ty - 2.4, tz, tx + 1.3, ty + 2.4, tz + 6 - q * 0.6, (x, y, z, nx) => nx > 0.9 && Math.abs(y - ty) < 1.1 && Math.abs(z - tz - 3) < 1.1 ? heart : tag), 1);
  }
  function fx(t) {
    for (const [x, y, z, at] of [[-6, 8, 18, 6], [12, -6, 16, 30]]) {
      const p = proj(x, y, z - q * 2);
      twinkle(t, at, p[0], p[1], hx("#d8fff0"));
    }
    // 弾んだ瞬間の「ぽよん」線
    const k = mod(t - 6, 24);
    if (k < 6) {
      const c = hx("#57a896");
      for (const s of [-1, 1]) {
        const x = 40 + s * (31 + Math.min(k, 2)), y = OY + 1;
        dot(x, y - 4, c); dot(x + s, y - 5, c); dot(x + s, y, c); dot(x + s * 2, y, c); dot(x, y + 4, c); dot(x + s, y + 5, c);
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
return furn_floor_cushion_mint_iso;
},
function(){
const furn_kitchen_cabinet_iso = (() => {
  // 白い食器棚　12fps・48コマ（アイソメ立体）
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

  OY = 61;
  const white = ramp("#e9ecf6", 0.36), trim = ramp("#ffffff", 0.3), line = ramp("#a7aecb"), deep = ramp("#7f86a8"), foot = ramp("#b7bdd8");
  const top = ramp("#d99a5a"), topD = ramp("#b87838"), brass = ramp("#f2c44a"), inside = ramp("#566a94", 0.35), inside2 = ramp("#43547c", 0.35), shelf = ramp("#f4ecde", 0.3);
  const plate = ramp("#fbfcff", 0.2), red = ramp("#e5524e"), yellow = ramp("#f7c83c"), green = ramp("#52b47c"), blue = ramp("#4a86d8"), pink = ramp("#f282a6");
  const mugs = [[-11, red], [-4.8, yellow], [4.8, green], [11, blue]];
  function glass(u, v) {
    if (Math.abs(u) > 14.2 || v < 23 || v > 38.4 || Math.abs(u) < 1.3) return Math.abs(Math.abs(u) - 1.9) < 0.5 && Math.abs(v - 30) < 1.8 ? brass : trim;
    if (Math.abs(u) > 13.2 || v > 37.4 || Math.abs(u) < 2.3) return deep;
    if (v >= 30 && v < 31.3) return shelf;
    if (v > 31) {
      for (const at of [-10.2, -5, 5, 10.2]) {
        const r = Math.hypot(u - at, v - 34.3);
        if (r < 2.7) return r > 1 && r < 1.7 ? line : plate;
      }
    } else {
      for (const [at, m] of mugs) {
        const du = u - at;
        if (Math.abs(du) < 1.9 && v > 23.4 && v < 27.8) return v > 26.8 ? trim : Math.abs(du) < 0.7 && v > 24.8 && v < 26.2 ? trim : m;
        if (Math.abs(du - 2.5) < 0.6 && v > 24.2 && v < 26.8) return m;
      }
    }
    return v > 35.5 || v > 28 && v < 30 ? inside2 : inside;
  }
  function doors(u, v) {
    if (Math.abs(u) < 0.6 && v < 14.6) return line;
    if (Math.abs(v - 14.6) < 0.55) return line;
    if (v > 15.2) {
      if (Math.abs(Math.abs(u) - 7.5) < 2 && Math.abs(v - 17) < 0.6) return brass;
      return Math.abs(u) < 0.6 ? line : white;
    }
    if (Math.abs(Math.abs(u) - 2.6) < 1 && Math.abs(v - 10) < 1.3) return brass;
    const au = Math.abs(u), inset = au > 4.4 && au < 13.6 && v > 5.2 && v < 12.6;
    if (inset && (au < 5.4 || au > 12.6 || v < 6.2 || v > 11.6)) return line;
    return inset ? trim : white;
  }
  function build() {
    for (const [x, y] of [[-15, -6], [13, -6], [-15, 5], [13, 5]]) box(x, y, 0, x + 2.4, y + 2.4, 3, foot);
    box(-16, -7, 3, 16, 7, 19, (x, y, z, nx, ny, nz) => ny > 0.9 ? doors(x, z) : nx > 0.9 && Math.abs(Math.abs(y) - 5) < 0.6 && z > 5 && z < 17 ? line : white);
    box(-17.5, -8, 19, 17.5, 8.5, 21.5, (x, y, z, nx, ny, nz) => nz > 0.9 ? (mod(y + noise(x / 6, 1) * 2, 3.4) < 0.7 ? topD : top) : topD);
    box(-16, -7, 21.5, 16, 3, 40, (x, y, z, nx, ny, nz) => ny > 0.9 ? glass(x, z) : nx > 0.9 && y > -5 && y < 1 && z > 24 && z < 37.5 ? (y < -4 || y > 0 || z < 25 || z > 36.5 ? line : inside2) : white);
    box(-17, -8, 40, 17, 4, 41.4, line);
    box(-18, -8.5, 41.4, 18, 4.8, 43.4, trim);
  }
  function tint(t, c, x, y, z, f) {
    if (f !== 2 || Math.abs(y - 3) > 0.2 || Math.abs(x) > 13.2 || z < 23 || z > 37.4) return c;
    const b = x + (z - 30) * 0.9 - (-27 + t * 54 / 48);
    if (Math.abs(b) < 1.7) return lift(c, 0.75);
    if (Math.abs(b - 4.6) < 0.7) return lift(c, 0.55);
    const s = x + (z - 30) * 0.9;
    return Math.abs(mod(s + 6, 15) - 2) < 0.8 ? lift(c, 0.28) : c;
  }
  function fx(t) {
    for (const [x, y, z, at] of [[-10, 3, 36, 5], [11, 3, 27, 21], [7.5, 7, 17, 35], [-14, 8.5, 21.5, 44]]) {
      const p = proj(x, y, z);
      twinkle(t, at, p[0], p[1], hx("#cfe8ff"));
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
return furn_kitchen_cabinet_iso;
},
function(){
const furn_mirror_vanity_iso = (() => {
  // 小さなドレッサー　12fps・48コマ（アイソメ立体）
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

  OY = 60;
  const white = ramp("#f4eef4", 0.36), trim = ramp("#ffffff", 0.3), line = ramp("#c3acc6"), gold = ramp("#f0c14c"), pink = ramp("#f58cb4"), pinkL = ramp("#ffb3d0", 0.35), rose = ramp("#d65a8c");
  const glass = ["#6f9fd8", "#8dbdea", "#addaf6", "#cdeefc", "#eefaff"].map(flat);
  const lilac = ramp("#a684e0"), amber = ramp("#f2a84a"), aqua = ramp("#6ccad8"), cap = ramp("#fbe38a", 0.3);
  const MZ = 34.5, MR = 13;
  function build() {
    for (const [x, y] of [[-15, -7], [15, -7], [-15, 3], [15, 3]]) {
      group(() => {
        cyl(x, y, 0, 2, 1.5, 1.2, gold);
        cyl(x, y, 2, 13, 0.9, 1.8, white);
      }, 1);
    }
    box(-17, -9, 12.5, 17, 4.6, 18.4, (x, y, z, nx, ny) => {
      if (ny > 0.9) {
        if (Math.abs(Math.abs(x) - 5.6) < 0.55 || Math.abs(x) > 15.6 || z < 13.3) return line;
        if (Math.abs(Math.abs(x) - 10.6) < 1.5 && Math.abs(z - 15.6) < 1 || Math.abs(x) < 1.2 && Math.abs(z - 15.6) < 1) return gold;
      }
      return white;
    });
    box(-18, -10, 18.4, 18, 5.8, 21, (x, y, z, nx, ny, nz) => nz > 0.9 ? trim : z < 19.4 ? gold : white);
    // 丸い鏡（正面は左手前向き）
    const pl = [0, 1, 0, -5, 0, -1, 0, 7.6];
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, c = Math.cos(a), s = Math.sin(a);
      pl.push(c, 0, s, s * MZ + MR);
    }
    group(() => solid(pl, [-MR, -7.6, MZ - MR, MR, -5, MZ + MR], (x, y, z, nx, ny) => {
      if (ny < 0.9) return gold;
      const r = Math.hypot(x, z - MZ);
      if (r > MR - 2.2) return r > MR - 1.1 ? gold : cap;
      return band(glass, 0.6 + (z - MZ + MR) / 7 - x / 16, x, y, z);
    }), 1);
    // 香水瓶と小物
    group(() => {
      cyl(-13, -3, 21, 26.5, 2.8, 2.8, (x, y, z) => z > 23.2 && z < 24.6 ? trim : pink);
      cyl(-13, -3, 26.5, 28, 1, 1, gold);
      ell(-13, -3, 29.2, 1.8, 1.8, 1.6, pinkL);
    }, 1);
    group(() => {
      box(-6.4, -1.6, 21, -2.6, 1.8, 24.6, (x, y, z) => z < 22 ? aqua : Math.abs(z - 23.2) < 0.6 ? trim : aqua);
      box(-5.2, -0.6, 24.6, -3.8, 0.8, 26.6, cap);
    }, 1);
    group(() => {
      ell(12.5, -3, 24, 3, 3, 3.4, lilac, 21);
      cyl(12.5, -3, 27, 29, 0.9, 0.9, gold);
      ell(12.5, -3, 30, 1.5, 1.5, 1.4, cap);
    }, 1);
    group(() => {
      cyl(8.5, 2, 21, 23.6, 2.4, 2.4, amber);
      cyl(8.5, 2, 23.6, 24.8, 2.6, 2.6, trim);
    }, 1);
    // ピンクの丸いす
    for (const [x, y] of [[-4, 11], [4, 11], [-4, 18], [4, 18]]) cyl(x, y, 0, 7, 0.8, 1.3, gold);
    group(() => {
      cyl(0, 14.5, 6.5, 9, 6.8, 6.8, (x, y, z) => z < 7.4 ? rose : mod(x - y, 3) < 0.8 ? pinkL : pink);
      ell(0, 14.5, 9, 6.8, 6.8, 2.6, (x, y) => Math.hypot(x, y - 14.5) < 1.1 ? rose : pinkL, 9);
    }, 1);
  }
  function move() {
    // 鏡の上のリボン
    group(() => {
      for (const s of [-1, 1]) {
        ell(s * 3.2, -6, MZ + MR + 1.2, 3, 1.6, 2.2, pink);
        rod([s * 1, -5.6, MZ + MR], [s * 4, -4.6, MZ + MR - 4], 1.1, 0.8, rose);
      }
      ell(0, -5.4, MZ + MR + 0.8, 1.7, 1.7, 1.8, rose);
    }, 1);
  }
  function tint(t, c, x, y, z, f) {
    if (f !== 2 || Math.abs(y + 5) > 0.2 || Math.hypot(x, z - MZ) > MR - 2.3) return c;
    const b = x + (z - MZ) * 0.8 - (-24 + t);
    if (Math.abs(b) < 1.8) return WHITE;
    if (Math.abs(b - 4.4) < 0.8) return lift(c, 0.75);
    return Math.abs(x + (z - MZ) * 0.8 + 6) < 1 ? lift(c, 0.6) : c;
  }
  function fx(t) {
    for (const [x, y, z, at] of [[5, -5, MZ + 6, 10], [-13, -0.5, 27, 22], [12.5, 0, 27, 34], [-3, 2, 24, 44]]) {
      const p = proj(x, y, z);
      twinkle(t, at, p[0], p[1], hx("#ffd6ee"));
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
return furn_mirror_vanity_iso;
},
function(){
const furn_umbrella_stand_iso = (() => {
  // 傘立てスタンド　12fps・48コマ（アイソメ立体）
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

  OY = 63;
  const white = ramp("#eef0f8", 0.4), lip = ramp("#ffffff", 0.3), band1 = ramp("#8fb4dc"), dark = ramp("#4a4668"), darker = ramp("#2f2a48"), foot = ramp("#b4bad6");
  const red = ramp("#e04448"), redL = ramp("#f26a60"), blue = ramp("#3a74d0"), blueL = ramp("#5596e6"), gold = ramp("#f2c84e"), wood = ramp("#b8763e"), metal = ramp("#c4cade");
  const R = 12.5;
  function build() {
    cyl(0, 0, 0, 2.2, R + 1, R + 1, foot);
  }
  // 傘の布。折り目は軸に沿い、中ほどに留め帯を巻く。zmin より下は描かない
  function cloth(tip, head, m, m2, zmin) {
    const d = [head[0] - tip[0], head[1] - tip[1], head[2] - tip[2]];
    const len = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], slope = (d[0] - d[1]) / d[2];
    return (x, y, z) => {
      if (z < zmin) return null;
      const k = ((x - tip[0]) * d[0] + (y - tip[1]) * d[1] + (z - tip[2]) * d[2]) / len;
      if (Math.abs(k - 0.53) < 0.035) return gold;
      const u = x - y - (tip[0] - tip[1]) - slope * (z - tip[2]), w = 0.55 + Math.max(0, k) * 0.6;
      return mod(u / (w * 4.6) + 0.1, 1) < 0.5 ? m : m2;
    };
  }
  function canopy(tip, head, paint, zmin) {
    group(() => {
      for (let i = 0; i <= 20; i++) {
        const k = i / 20 * 0.8, r = k < 0.66 ? 1.4 + k / 0.66 * 3.6 : 5 - (k - 0.66) / 0.14 * 3.4;
        const z = tip[2] + (head[2] - tip[2]) * k;
        if (z > zmin) ell(tip[0] + (head[0] - tip[0]) * k, tip[1] + (head[1] - tip[1]) * k, z, r, r, r, paint);
      }
    }, 1);
  }
  // 傘：tip（下の先）から head（持ち手の根元）へ
  function umbrella(tip, head, m, m2) {
    const at = k => [tip[0] + (head[0] - tip[0]) * k, tip[1] + (head[1] - tip[1]) * k, tip[2] + (head[2] - tip[2]) * k];
    canopy(tip, head, cloth(tip, head, m, m2, 0), 0);
    rod(at(0.8), at(0.88), 1.5, 1.5, metal);
    // J字の持ち手
    group(() => {
      const top = at(1);
      rod(at(0.87), top, 1.4, 1.4, wood);
      const s = head[0] - head[1] < 0 ? -1 : 1;
      for (let i = 0; i <= 14; i++) {
        const a = i / 14 * Math.PI * 1.15, e = (1 - Math.cos(a)) * 2.9 * s;
        ell(top[0] + e * 0.75, top[1] - e * 0.75, top[2] + Math.sin(a) * 3.8, 1.4, 1.4, 1.4, wood);
      }
    }, 1);
  }
  function move(t) {
    const sw = Math.sin(t / 48 * TAU) * 1.2, sw2 = Math.sin(t / 48 * TAU + 1.9) * 1.2;
    umbrella([1.5, -3, 16], [-9.5 + sw, 6 - sw, 49], red, redL);
    umbrella([-1.5, 3, 16], [7.5 + sw2, -8.5 - sw2, 50], blue, blueL);
    // 筒（手前半分を傘の上に重ねる）
    cyl(0, 0, 2.2, 24, R, R, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) {
        const r = Math.hypot(x, y);
        return r < R - 2 ? (x + y < -3 ? dark : darker) : lip;
      }
      if (z > 22.2) return lip;
      if (z > 16.5 && z < 19.5 || z > 6 && z < 7.6) return band1;
      return white;
    });
    // 口から出ている傘の部分を筒の上に描き直す
    for (const [tip, head, m, m2] of [[[1.5, -3, 16], [-9.5 + sw, 6 - sw, 49], red, redL], [[-1.5, 3, 16], [7.5 + sw2, -8.5 - sw2, 50], blue, blueL]]) {
      canopy(tip, head, cloth(tip, head, m, m2, 24), 23);
    }
  }
  function tint(t, c, x, y, z) {
    const b = x - y + z * 0.45 - (-30 + t * 1.6);
    if (Math.abs(b) < 1.3) return lift(c, 0.55);
    return Math.abs(b - 4) < 0.6 ? lift(c, 0.3) : c;
  }
  function fx(t) {
    const p = proj(0, 0, 12);
    stamp(p[0] - 3, p[1] + 7, [".#...#.", "###.###", ".#####.", "..###..", "...#..."], { "#": hx("#6f97c8") }, p[2] + 24);
    for (const [x, y, z, at] of [[-6, 3, 38, 9], [5, -5, 39, 27], [3, 12, 21, 41]]) {
      const q = proj(x, y, z);
      twinkle(t, at, q[0], q[1], hx("#d8ecff"));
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
return furn_umbrella_stand_iso;
}
]);
