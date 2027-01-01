window.pixelBatch("9791-iso",[
function(){
const ui_close_circle_iso = (() => {
  // 赤い閉じる丸　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const red = ramp("#e5252f", 0.55), lip = ramp("#ff5a55", 0.45), white = ramp("#f3f0fa", 0.34);
  function build(t, S) {
    const k = t % N, pop = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1.5, -2, 2, 3.5, 2.5, 0.5, -1, 0, 0.5, 0][k];
    const hop = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, -1, 2, 4, 4, 2, 0, 0, 0, 0][k];
    S.view(40, 40);
    S.at([0, 0, hop], mul(Rz(-0.26), Rx(0.14)), () => {
      const R = 23.5 + pop * 0.6;
      S.cyl([0, 0, 0], 1, R, 5.6, 3.6, red, 1);
      S.torus([0, 5, 0], R - 4.6, 1.5, lip, 1);
      S.part(() => {
        for (const a of [-0.97, 0.76]) S.at([0, 7, 0], Ry(a), () => S.box([0, 0, 0], [(a < 0 ? 13 : 14.5) + pop * 0.5, 2.6, 3.9], 2.2, white, 3));
      });
      S.glint(t, 2, [-9, 11, 10], WHITE);
      S.glint(t, 15, [18, 8, -14]);
    });
    S.sheen(0 + t * 5.5, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_close_circle_iso;
},
function(){
const ui_plus_circle_iso = (() => {
  // 緑の追加プラス　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const green = ramp("#16b866", 0.55), lip = ramp("#48dc8a", 0.45), white = ramp("#f4faf6", 0.3), lit = ramp("#fffbd0", 0.22);
  function build(t, S) {
    const k = t % N, j = 1 + 0.13 * Math.sin(k * 0.95) * Math.exp(-k / 6.5);
    const rx = 23 * j, rz = 23 / j, glow = k >= 4 && k < 13;
    S.view(40, 40);
    S.at([0, 0, (rz - 23) * 0.8], mul(Rz(-0.26), Rx(0.14)), () => {
      const disc = (R0, h, rnd, y) => (x, yy, z) => round2((hy(x / (rx * R0), z / (rz * R0)) - 1) * Math.min(rx, rz) * R0 + rnd, Math.abs(yy) - h + rnd, rnd);
      S.sdf([0, 0, 0], [rx, 5.6, rz], disc(1, 5.6, 3.6), green, 1);
      S.sdf([0, 5.2, 0], [rx, 1.6, rz], disc(0.82, 1.6, 1.4), lip, 1);
      S.part(() => {
        S.box([0, 7.4, 0], [13.6 * j, 2.4, 4], 2, glow ? lit : white, 3);
        S.box([0, 7.4, 0], [4, 2.4, 13.6 / j], 2, glow ? lit : white, 3);
      });
      const c = [1, 2, 3, 4, 4, 3, 2, 1];
      if (k >= 4 && k < 12) { S.spark([-22, 4, 20], c[k - 4], GOLD); S.spark([24, 4, -17], c[k - 4], GOLD); }
      if (k >= 14 && k < 22) { S.spark([20, 4, 22], c[k - 14] - 1, hex("#8affc0")); S.spark([-23, 4, -18], c[k - 14] - 1, hex("#8affc0")); }
    });
    S.sheen(-4 + t * 5.5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_plus_circle_iso;
},
function(){
const ui_edit_pencil_iso = (() => {
  // 鉛筆の編集印　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const paper = ramp("#eef0f8", 0.3), side = ramp("#b9bfd6"), rule = flat("#c3cbe0"), ink = flat("#2366d8"), inkLit = flat("#8fd4ff");
  const blue = ramp("#2b80ee", 0.55), blueL = ramp("#69b4ff", 0.45), wood = ramp("#f0c384"), lead = ramp("#4a4058"), metal = ramp("#c9d2e4", 0.5), rubber = ramp("#f57a96");
  const L = 39, u = [0.43, -0.64, 0.636];
  function build(t, S) {
    const w = TAU * t / N, tx = Math.sin(w) * 7, lift = Math.abs(Math.sin(w * 3)) * 0.8;
    S.view(39, 49, 0.94);
    S.box([0, 0, -2.5], [17, 17, 2.2], 0.8, (x, y, z, nx, ny, nz) => {
      if (nz < 0.6) return side;
      if (Math.abs(y - 11) < 1.5 && Math.abs(x) < 12.6) {
        const d = x + 14 - t * 1.35;
        return d > 0 && d < 5 ? inkLit : ink;
      }
      if (x < 10 && x > -12 && (Math.abs(y + 9) < 0.6 || Math.abs(y + 2.5) < 0.6 || Math.abs(y - 4) < 0.6)) return rule;
      return paper;
    });
    const tip = [tx - 3, 9.6, 0.8 + lift], mid = [tip[0] + u[0] * L / 2, tip[1] + u[1] * L / 2, tip[2] + u[2] * L / 2];
    const along = (x, y, z) => x * u[0] + y * u[1] + z * u[2] + L / 2;
    S.sdf(mid, [u[0] * L / 2 + 4, -u[1] * L / 2 + 4, u[2] * L / 2 + 4], (x, y, z) => {
      const a = along(x, y, z), k = a - L / 2, r = hy(x - u[0] * k, y - u[1] * k, z - u[2] * k);
      const R = a < 10 ? 0.5 + a * 0.43 : 4.8;
      return Math.max(r - R, -a, a - L) * 0.8;
    }, (x, y, z, nx, ny, nz) => {
      const a = along(x, y, z);
      if (a < 3.4) return lead;
      if (a < 9.6 + Math.sin((x + z) * 1.9) * 0.6) return wood;
      if (a > 33.6) return rubber;
      if (a > 29) return Math.floor(a * 1.25) % 2 ? metal : side;
      return nz * 0.8 + ny * 0.3 > 0.62 ? blueL : blue;
    }, 3);
    S.glint(t, 2, [tx + 5, 11, 1], WHITE);
    S.glint(t, 14, [-13, 11, 1], GOLD);
    S.sheen(6 + t * 5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_edit_pencil_iso;
},
function(){
const ui_trash_can_red_iso = (() => {
  // 赤い削除ゴミ箱　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const red = ramp("#e0282e", 0.55), lip = ramp("#f8544c", 0.48), rib = ramp("#a4141f", 0.55), inside = ramp("#6d1424", 0.5), dim = flat("#3d0c1e");
  const angles = [0.62, 0.72, 0.6, 0.55, 0.42, 0.26, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.12, 0.34, 0.56, 0.68, 0.62, 0.6];
  function build(t, S) {
    const open = angles[t % N];
    S.view(40, 47, 0.91);
    const rad = z => 14.5 + (z + 19) * 0.13;
    S.sdf([0, 0, -2], [20, 20, 17], (x, y, z) => {
      const zz = z - 2, r = hy(x, y);
      const outer = round2(r - rad(zz) + 2, Math.abs(z) - 17 + 2, 2);
      return Math.max(outer, -Math.max(r - rad(zz) + 2.6, -11 - zz)) * 0.9;
    }, (x, y, z, nx, ny, nz) => {
      const r = hy(x, y), zz = z - 2;
      if (r < rad(zz) - 1.4 && zz > -12) return nz > 0.5 ? dim : inside;
      const a = Math.atan2(y, x);
      if (zz > -14 && zz < 7 && (Math.abs(a - 0.08) < 0.1 || Math.abs(a - 0.78) < 0.105 || Math.abs(a - 1.48) < 0.1)) return rib;
      return red;
    }, 1);
    S.at([0, 0, 14], Rx(Math.PI / 2), () => S.torus([0, 0, 0], 17.6, 1.9, lip, 3));
    S.at([-13.4, -13.4, 16], turn([1, -1, 0], open), () => {
      S.part(() => {
        S.cyl([13.4, 13.4, 2.4], 2, 19.6, 2.4, 1.8, lip, 3);
        S.cyl([13.4, 13.4, 5.2], 2, 13, 1.4, 1.2, red, 1);
      });
      S.part(() => {
        const u = [4.6, -4.6];
        S.cap([13.4 - u[0], 13.4 - u[1], 6], [13.4 - u[0], 13.4 - u[1], 10], 1.9, 1.9, red, 3);
        S.cap([13.4 + u[0], 13.4 + u[1], 6], [13.4 + u[0], 13.4 + u[1], 10], 1.9, 1.9, red, 3);
        S.cap([13.4 - u[0], 13.4 - u[1], 10], [13.4 + u[0], 13.4 + u[1], 10], 2.1, 2.1, red, 3);
      });
      S.glint(t, 1, [24, 16, 8], WHITE);
      S.glint(t, 20, [3, 27, 6], GOLD);
    });
    S.sheen(-2 + t * 5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_trash_can_red_iso;
},
function(){
const ui_bell_muted_iso = (() => {
  // 通知オフのベル　12fps・18コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 18, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const gray = ramp("#aab2c8", 0.55), lip = ramp("#c8cee0", 0.5), dark = ramp("#808aa6", 0.55), red = ramp("#e42a34", 0.55);
  const profile = [[-1, -15], [20.5, -15], [20, -12], [15.8, -7], [14, 1], [13, 10], [10.6, 16], [6.2, 19.6], [-1, 20.8]];
  function build(t, S) {
    const w = TAU * t / N, swing = Math.sin(w) * 0.085;
    S.view(40, 40, 0.94);
    S.at([0, 0, 18], turn([1, 1, 1], swing), () => S.at([0, 0, -18], null, () => {
      S.ball([2, 2, -19], 5.6, dark, 2);
      S.sdf([0, 0, 2], [22, 22, 19], (x, y, z) => {
        const q = hy(x, y), far = q - 22;
        return far > 1 ? far : polyDist(profile, q, z + 2) - 0.5;
      }, gray, 1);
      S.cyl([0, 0, -13.5], 2, 22, 2.4, 2.3, lip, 3);
      S.ball([0, 0, 23], 4.2, lip, 2);
    }));
    const a = S.cam(-24, -24, 31), b = S.cam(24, 23, 31);
    // 斜線は線の向きに座標を合わせて置き、計算する範囲を細長く絞る
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], el = hy(e[0], e[1], e[2]), x1 = e.map(v => v / el);
    const yl = hy(x1[0], x1[1]), y1 = [-x1[1] / yl, x1[0] / yl, 0];
    const z1 = [x1[1] * y1[2] - x1[2] * y1[1], x1[2] * y1[0] - x1[0] * y1[2], x1[0] * y1[1] - x1[1] * y1[0]];
    S.at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [x1[0], y1[0], z1[0], x1[1], y1[1], z1[1], x1[2], y1[2], z1[2]], () => {
      S.cap([-el / 2, 0, 0], [el / 2, 0, 0], 3.7, 3.7, red, 3);
    });
    const k = t % 9;
    if (k < 9) {
      const q = k / 8;
      S.spark([a[0] + (b[0] - a[0]) * q + 3, a[1] + (b[1] - a[1]) * q + 3, a[2] + 3], [1, 2, 2, 3, 3, 3, 2, 2, 1][k], WHITE);
    }
    S.sheen(-6 + t * 7, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_bell_muted_iso;
},
function(){
const ui_cloud_save_iso = (() => {
  // クラウド保存雲　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const sky = ramp("#5ab8f6", 0.48), white = ramp("#f6f9ff", 0.32), dotc = ramp("#3f9cf0", 0.5);
  const puffs = [[-18, -5, 11], [-5, 4.5, 16.5], [12, 2, 13.5], [21, -7, 9.5], [2, -8, 12]];
  const arrow = [[0, 13.5], [12, 1], [4.8, 1], [4.8, -11], [-4.8, -11], [-4.8, 1], [-12, 1]];
  function build(t, S) {
    const w = TAU * t / N, p = ((t + 11) % N) / N, bob = Math.sin(w) * 1.5;
    S.view(39, 38, 0.89);
    S.at([0, 0, bob], Rz(-0.3), () => {
      S.sdf([1, 0, 2], [31, 12, 20], (x, y, z) => {
        let d = 99;
        for (const c of puffs) {
          const q = hy(x + 1 - c[0], y * 1.5, z + 2 - c[1]) - c[2];
          const h = Math.max(3.5 - Math.abs(d - q), 0) / 3.5;
          d = Math.min(d, q) - h * h * 0.9;
        }
        return Math.max(d, -(z + 2) - 15) * 0.62;
      }, sky, 1);
      let z = 0, y = 13;
      if (p < 0.34) z = -16 + 15 * (1 - (1 - p / 0.34) ** 2);
      else if (p < 0.72) z = -1;
      else { const q = (p - 0.72) / 0.2; z = -1 + q * 12; y = 13 - q * 12; }
      if (p < 0.92) S.plate(arrow, [0, y, z], 2.4, 0.8, white, 3);
      for (let i = 0; i < 3; i++) {
        const q = ((t + i * 8) % N) / N;
        if (q < 0.75) S.ball([(i - 1) * 9 + 1, 6, -27 + q * 14], 2.5 - Math.abs(q - 0.4) * 1.6, dotc, 2);
      }
      S.glint(t, 3, [5, 17, 8], GOLD);
      S.glint(t, 14, [-19, 9, 6], WHITE);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_cloud_save_iso;
},
function(){
const ui_link_chain_iso = (() => {
  // リンク鎖マーク　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const blue = ramp("#2a84f0", 0.6), blue2 = ramp("#1f6cd8", 0.6);
  const a = [0.6, 0, 0.8], b = [0.8, 0, -0.6], n = [0, -1, 0];
  function frame(turnBy) {
    const c = Math.cos(turnBy), s = Math.sin(turnBy), bb = [0, 1, 2].map(i => b[i] * c + n[i] * s), nn = [0, 1, 2].map(i => n[i] * c - b[i] * s);
    return [bb[0], a[0], nn[0], bb[1], a[1], nn[1], bb[2], a[2], nn[2]];
  }
  const m1 = frame(0.52), m2 = frame(-0.62);
  const link = (x, y, z) => hy(hy(x, Math.max(Math.abs(y) - 7.5, 0)) - 9.4, z) - 3.7;
  function build(t, S) {
    const w = TAU * t / N, part = Math.max(0, Math.sin(w * 2)) * 0.8;
    S.view(40, 40, 1.08);
    S.at([0, 0, Math.sin(w) * 2], Rz(-0.22), () => {
      [[-1, m1, blue], [1, m2, blue2]].forEach(([s, m, mat]) => {
        const d = s * (9.8 + part);
        S.at([a[0] * d, 0, a[2] * d], m, () => S.sdf([0, 0, 0], [13.2, 20.8, 3.8], link, mat, 3));
      });
      S.glint(t, 2, [1, 9, 2], WHITE);
      S.glint(t, 12, [-19, 7, -11], GOLD);
      S.glint(t, 18, [12, 7, 27], GOLD);
    });
    S.sheen(-6 + t * 5.5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_link_chain_iso;
},
function(){
const ui_pin_location_iso = (() => {
  // 赤い地図ピン　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const red = ramp("#e62630", 0.58), white = ramp("#f8f6ff", 0.3), ring = ramp("#9c1020", 0.5), shade = flat("#6c6690"), shade2 = flat("#8a86ac");
  const hole = [0.52, 0.76, 0.39];
  function build(t, S) {
    const p = (t % N) / N, hop = p < 0.75 ? Math.sin(Math.PI * p / 0.75) * 7 : 0, land = p >= 0.75 ? Math.sin(Math.PI * (p - 0.75) / 0.25) : 0;
    S.view(40, 41, 0.92);
    const sr = 12.5 - hop * 0.6;
    S.cyl([0, 0, -29], 2, sr, 0.8, 0.5, (x, y) => (hy(x, y) < sr * 0.55 ? shade : shade2));
    const r1 = 1, r2 = 18 + land * 1.2, h = 31 - land * 3, k = (r1 - r2) / h, c = Math.sqrt(1 - k * k);
    S.at([0, 0, -22 + hop], null, () => {
      S.sdf([0, 0, (h + r2 - r1) / 2], [r2, r2, (h + r2 + r1) / 2], (x, y, z) => {
        const zz = z + (h + r2 - r1) / 2, q = hy(x, y), s = q * -k + zz * c;
        if (s < 0) return hy(q, zz) - r1;
        if (s > c * h) return hy(q, zz - h) - r2;
        return q * c + zz * k - r1;
      }, (x, y, z, nx, ny, nz) => {
        const zz = z + (h + r2 - r1) / 2 - h;
        const l = hy(x, y, zz) || 1, d = (x * hole[0] + y * hole[1] + zz * hole[2]) / l;
        if (zz > -12 && d > 0.915) return white;
        if (zz > -12 && d > 0.86) return ring;
        return red;
      }, 1);
      S.glint(t, 5, [-8, 9, h + 11], WHITE);
      S.glint(t, 17, [17, -6, h + 10], GOLD);
    });
    S.sheen(-6 + t * 5.5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_pin_location_iso;
},
function(){
const ui_calendar_month_iso = (() => {
  // 月間カレンダー　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const white = ramp("#f4f2f8", 0.3), edge = ramp("#c6cade"), red = ramp("#e4303a", 0.55), chrome = ramp("#bcc6dc", 0.55);
  const cell = flat("#b4bcd4"), sunday = flat("#f0959c"), blue = ramp("#2384ee", 0.5), holeC = flat("#5c1424"), glowC = flat("#c8ecff");
  const picks = [[1, 1], [3, 1], [2, 2], [4, 2], [0, 3], [2, 3], [3, 0], [1, 2]];
  function build(t, S) {
    const w = TAU * t / N, pick = picks[Math.floor(t / 3) % 8];
    S.view(39, 43);
    S.at([0, 0, Math.sin(w) * 1.5], mul(Rz(-0.28), Rx(0.12)), () => {
      S.box([0, 0, -1], [23, 4.6, 22], 3, (x, y, z, nx, ny) => {
        const zz = z - 1;
        if (zz > 9) {
          if (ny > 0.6 && Math.abs(Math.abs(x) - 11.5) < 2.4 && Math.abs(zz - 16) < 2.2) return holeC;
          return red;
        }
        if (ny < 0.6) return edge;
        const i = Math.round((x + 16) / 8), j = Math.round((3.6 - zz) / 7);
        if (i >= 0 && i < 5 && j >= 0 && j < 4) {
          const dx = Math.abs(x + 16 - i * 8), dz = Math.abs(zz - 3.6 + j * 7);
          if (i === pick[0] && j === pick[1]) {
            if (dx < 3.6 && dz < 3.2) return dx < 1.6 && dz < 1.2 && t % 3 === 1 ? glowC : blue;
          } else if (dx < 2.6 && dz < 2.1) return i === 0 ? sunday : cell;
        }
        return white;
      }, 1);
      for (const x of [-11.5, 11.5]) {
        S.at([x, 1.4, 20], Rz(Math.PI / 2), () => S.torus([0, 0, 0], 5.2, 1.9, chrome, 3));
      }
      const k = t % 3, p = [-16 + pick[0] * 8 + 3.5, 6, 3.6 - pick[1] * 7 + 4];
      S.spark(p, k + 1, WHITE);
    });
    S.sheen(-6 + t * 5.5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_calendar_month_iso;
},
function(){
const ui_clock_time_iso = (() => {
  // 青い時計アイコン　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 24, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(len), buf = new Uint32Array(len), dep = new Float32Array(len);
  const oid = new Int16Array(len), lvl = new Uint8Array(len), flag = new Uint8Array(len);
  const rampAt = new Array(len), cache = [];
  let OX = 40, OY = 40, K = 1, prims = [], overs = [], sheens = [], M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0], group = 0, nid = 0;

  function hy(a, b, c = 0) { return Math.sqrt(a * a + b * b + c * c); }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (to, k) => pack(...b.map((v, i) => Math.round(v + (to[i] - v) * k)));
    const D = [48, 14, 66], L = [255, 249, 228];
    return [mix(D, dk), mix(D, dk * 0.5), mix(D, 0), mix(L, 0.28), mix(L, 0.64)];
  }
  const flat = h => Array(5).fill(hex(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), GOLD = hex("#ffd84a");

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function turn(axis, a) { // 任意軸まわりの回転
    const l = hy(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const Rx = a => turn([1, 0, 0], a), Ry = a => turn([0, 1, 0], a), Rz = a => turn([0, 0, 1], a);
  function world(p) { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function project(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }

  // 距離関数（負なら内側）
  function round2(a, b, r) { return hy(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }
  function polyDist(pts, x, z) {
    let d = 1e9, inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1];
      const h = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, (wx - ex * h) ** 2 + (wz - ez * h) ** 2);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * ex / ez) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  }

  const S = {
    view(x, y, k = 1) { OX = x; OY = y; K = k; },
    // 位置posと向きrotを持つ座標系の中で部品を置く
    at(pos, rot, fn) {
      const m = M, t = T;
      T = world(pos); M = rot ? mul(m, rot) : m;
      fn();
      M = m; T = t;
    },
    part(fn) { const g = group; group = g || ++nid; fn(); group = g; },
    // c:中心 half:外接箱の半分 f:距離関数 mat:色の階段か(x,y,z,nx,ny,nz)=>色の階段 o:1=つや 2=手前の輪郭
    sdf(c, half, f, mat, o = 0) { const t = world(c); prims.push({ M, t, h: half, f, mat, o, id: group || ++nid, near: t[0] + t[1] + t[2] + half[0] + half[1] + half[2] }); },
    box(c, h, r, mat, o) {
      S.sdf(c, h, (x, y, z) => {
        const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, d = Math.abs(z) - h[2] + r;
        return hy(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r;
      }, mat, o);
    },
    cyl(c, axis, R, h, r, mat, o) { // 角を丸めた円柱
      const half = axis === 0 ? [h, R, R] : axis === 1 ? [R, h, R] : [R, R, h];
      S.sdf(c, half, (x, y, z) => {
        const q = axis === 0 ? hy(y, z) : axis === 1 ? hy(x, z) : hy(x, y);
        const w = axis === 0 ? x : axis === 1 ? y : z;
        return round2(q - R + r, Math.abs(w) - h + r, r);
      }, mat, o);
    },
    ell(c, rx, ry, rz, mat, o) {
      S.sdf(c, [rx, ry, rz], (x, y, z) => {
        const k0 = hy(x / rx, y / ry, z / rz), k1 = hy(x / (rx * rx), y / (ry * ry), z / (rz * rz));
        return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
      }, mat, o);
    },
    ball(c, r, mat, o) { S.sdf(c, [r, r, r], (x, y, z) => hy(x, y, z) - r, mat, o); },
    torus(c, R, r, mat, o) { S.sdf(c, [R + r, r, R + r], (x, y, z) => hy(hy(x, z) - R, y) - r, mat, o); },
    cap(a, b, r0, r1, mat, o) { // 太さが変わる棒
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(r0, r1);
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
      S.sdf(c, [Math.abs(e[0]) / 2 + R, Math.abs(e[1]) / 2 + R, Math.abs(e[2]) / 2 + R], (x, y, z) => {
        const wx = x + e[0] / 2, wy = y + e[1] / 2, wz = z + e[2] / 2;
        const k = Math.max(0, Math.min(1, (wx * e[0] + wy * e[1] + wz * e[2]) / l2));
        return hy(wx - e[0] * k, wy - e[1] * k, wz - e[2] * k) - r0 - (r1 - r0) * k;
      }, mat, o);
    },
    // xz平面の多角形に厚みhを付けた板
    plate(pts, c, h, r, mat, o) {
      let w = 0, t = 0;
      for (const p of pts) { w = Math.max(w, Math.abs(p[0])); t = Math.max(t, Math.abs(p[1])); }
      S.sdf(c, [w + r, h, t + r], (x, y, z) => round2(polyDist(pts, x, z), Math.abs(y) - h + r, r), mat, o);
    },
    // カメラ側へ s だけ寄せた、画面位置(sx,sy)にあたる3D座標
    cam(sx, sy, s) { return [sy + sx / 2 + s, sy - sx / 2 + s, s]; },
    dot(p, c, tol = 3) { const q = project(world(p)); overs.push({ k: 0, a: q, c, tol }); },
    line(p, q, c, tol = 3) { overs.push({ k: 1, a: project(world(p)), b: project(world(q)), c, tol }); },
    spark(p, r, c = GOLD) { if (r > 0) overs.push({ k: 2, a: project(world(p)), r, c }); },
    glint(t, at, p, c) { const k = (t - at + N) % N; if (k < 9) S.spark(p, [1, 2, 3, 4, 4, 3, 2, 1, 1][k], c); },
    // つや部品の上を斜めの光の帯が通る
    sheen(pos, width) { sheens.push([pos, width]); }
  };

  const LX = -0.253, LY = 0.505, LZ = 0.825;
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function trace(p) {
    const m = p.M, t = p.t, h = p.h, f = p.f;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (let i = 0; i < 8; i++) {
      const q = apply(m, [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]]);
      const x = OX + K * (q[0] + t[0] - q[1] - t[1]), y = OY + K * ((q[0] + t[0] + q[1] + t[1]) / 2 - q[2] - t[2]);
      xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y);
    }
    xa = Math.max(2, Math.floor(xa)); xb = Math.min(size - 3, Math.ceil(xb));
    ya = Math.max(2, Math.floor(ya)); yb = Math.min(size - 3, Math.ceil(yb));
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8], ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X = sy + sx / 2, Y = sy - sx / 2, ax = X - t[0], ay = Y - t[1], az = -t[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
        let lo = -1e9, hi = 1e9;
        if (dx > 1e-6 || dx < -1e-6) { const u = (-h[0] - ox) * ix, v = (h[0] - ox) * ix; lo = u < v ? u : v; hi = u < v ? v : u; }
        else if (ox > h[0] || ox < -h[0]) continue;
        if (dy > 1e-6 || dy < -1e-6) { const u = (-h[1] - oy) * iy, v = (h[1] - oy) * iy; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oy > h[1] || oy < -h[1]) continue;
        if (dz > 1e-6 || dz < -1e-6) { const u = (-h[2] - oz) * iz, v = (h[2] - oz) * iz; lo = Math.max(lo, u < v ? u : v); hi = Math.min(hi, u < v ? v : u); }
        else if (oz > h[2] || oz < -h[2]) continue;
        if (hi < lo || X + Y + 3 * hi <= dep[i]) continue;
        let s = hi, hit = false;
        for (let n = 0; n < 40; n++) {
          const d = f(ox + s * dx, oy + s * dy, oz + s * dz);
          if (d < 0.12) { hit = true; break; }
          s -= d * 0.577;
          if (s < lo) break;
        }
        const depth = X + Y + 3 * s;
        if (!hit || depth <= dep[i]) continue;
        const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz, e = 0.35;
        const a = f(px + e, py - e, pz - e), b = f(px - e, py - e, pz + e), c = f(px - e, py + e, pz - e), d = f(px + e, py + e, pz + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
        const nl = hy(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const r = typeof p.mat === "function" ? p.mat(px, py, pz, nx, ny, nz) : p.mat;
        if (!r) continue;
        const l = (m[0] * nx + m[1] * ny + m[2] * nz) * LX + (m[3] * nx + m[4] * ny + m[5] * nz) * LY + (m[6] * nx + m[7] * ny + m[8] * nz) * LZ;
        dep[i] = depth; oid[i] = p.id; flag[i] = p.o; rampAt[i] = r;
        lvl[i] = l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.35 ? 1 : 0;
        col[i] = 1;
      }
    }
  }

  function render(t) {
    prims = []; overs = []; sheens = []; nid = 0; group = 0; OX = 40; OY = 40; K = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); flag.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) trace(p);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let v = lvl[i];
        if (flag[i] & 1) for (const s of sheens) { const d = x + y * 0.6 - s[0]; if (d >= 0 && d < s[1]) v = Math.min(4, v + 2); }
        buf[i] = rampAt[i][v];
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (flag[j] & 2 ? 0.5 : 6)) { buf[i] = rampAt[i][0]; break; }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of overs) {
      const a = q.a;
      if (q.k === 2) {
        const pts = [];
        for (let k = -q.r; k <= q.r; k++) {
          const c = Math.abs(k) < q.r - 1 || !k ? WHITE : q.c;
          pts.push([a[0] + k, a[1], c], [a[0], a[1] + k, c]);
        }
        if (q.r > 2) for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push([a[0] + d[0], a[1] + d[1], q.c]);
        for (const s of pts) for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = s[0] + d[0], y = s[1] + d[1];
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
        for (const s of pts) put(s[0], s[1], s[2]);
        continue;
      }
      const b = q.b || a, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= (q.k ? n : 0); k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + q.tol) put(x, y, q.c);
      }
    }
  }

  const blue = ramp("#2576ea", 0.58), lip = ramp("#55a8ff", 0.45), face = ramp("#f7f7fc", 0.24), ink = flat("#241a3a"), acc = flat("#2576ea"), soft = flat("#a9b3d0");
  function seg(x, z, a, r0, r1) {
    const sx = Math.sin(a), sz = Math.cos(a), k = Math.max(r0, Math.min(r1, x * sx + z * sz));
    return hy(x - sx * k, z - sz * k);
  }
  function build(t, S) {
    const w = TAU * t / N;
    S.view(40, 40);
    S.at([0, 0, Math.sin(w) * 1.5], mul(Rz(-0.26), Rx(0.14)), () => {
      S.cyl([0, -0.5, 0], 1, 25.5, 5.6, 3.4, blue, 1);
      S.cyl([0, 4.8, 0], 1, 20, 1, 0.5, (x, y, z) => {
        const r = hy(x, z), a = Math.atan2(x, z), q = TAU / 4, h = TAU / 12;
        if (seg(x, z, -TAU / 6, -2, 9.5) < 1.6) return ink;
        if (seg(x, z, w, -3, 15.4) < 1.15) return ink;
        if (r > 13 && r < 17.4 && Math.abs(a - Math.round(a / q) * q) * r < 1.1) return acc;
        if (r > 14.8 && r < 16.8 && Math.abs(a - Math.round(a / h) * h) * r < 0.85) return soft;
        return face;
      }, 1);
      S.torus([0, 5.4, 0], 21.6, 2.7, lip, 3);
      S.ball([0, 6.4, 0], 2.5, blue, 2);
      S.glint(t, 3, [-16, 10, 16], WHITE);
      S.glint(t, 15, [21, 8, -12], GOLD);
    });
    S.sheen(-6 + t * 5.5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_clock_time_iso;
}
]);
