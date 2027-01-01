window.pixelBatch("9781-iso",[
function(){
const tool_map_open_iso = (() => {
  // 広げた世界地図　12fps・24コマ（アイソメトリック立体）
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

  const paper = ramp("#e6c57e", 0.42), tan = ramp("#bd8a48"), sea = ramp("#2a8fc8", 0.45), land = ramp("#4f9c2c"), coast = ramp("#1f6a3a");
  const red = ramp("#c22a1e"), gold = ramp("#d89a1c"), cream = ramp("#f4e2b0", 0.3), ink = flat("#6a3a24"), foam = ramp("#8fd0ea", 0.3);
  const blobs = [[-10, -5, 8, 6.5], [-12, 3, 4, 5], [4, -7, 8.5, 5], [10, -2, 4.5, 4.5], [-2, 8, 5.5, 3.6]];
  const route = [[-10, -4], [-5, 4], [3, 2], [11, -6]];
  function along(x, y) {
    let s = 0;
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1], b = route[i], ex = b[0] - a[0], ey = b[1] - a[1], l = hy(ex, ey);
      const k = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (l * l)));
      if (hy(x - a[0] - ex * k, y - a[1] - ey * k) < 0.85) return s + l * k;
      s += l;
    }
    return -1;
  }
  function build(t, S) {
    const a = 20, b = 15, w = TAU * t / N;
    S.view(40, 40);
    const wave = [0, 1.7, 3.1, 4.8].map(q => 4.5 * Math.sin(w + q));
    const height = (x, y) => {
      const u = (x + a) / (2 * a) * 3, fold = 1 - Math.abs((((u % 2) + 2) % 2) - 1);
      const p = x * x / (a * a), q = y * y / (b * b), corner = p * p * q * q;
      return fold * 6.5 - 3 - y * 0.2 + corner * wave[(x > 0 ? 1 : 0) + (y > 0 ? 2 : 0)];
    };
    const skin = (x, y, z, nx, ny, nz) => {
      if (nz < 0.45) return tan;
      const edge = Math.max(Math.abs(x) - a, Math.abs(y) - b);
      if (edge > -1.1) return tan;
      const cx = x - 11, cy = y - 6.5, r = hy(cx, cy);
      if (r < 5.6) {
        if ((Math.abs(cx) < 0.9 && Math.abs(cy) < 5) || (Math.abs(cy) < 0.9 && Math.abs(cx) < 5)) return cy < -1.4 ? red : gold;
        if (Math.abs(cx) + Math.abs(cy) < 2.4) return red;
        return r > 4.4 ? ink : cream;
      }
      if (edge > -3) return paper;
      if (edge > -3.9) return ink;
      const mx = x - 11, my = y + 6;
      if (Math.abs(mx) < 3 && Math.abs(my) < 3 && Math.abs(Math.abs(mx) - Math.abs(my)) < 0.9) return red;
      const s = along(x, y);
      if (s >= 0 && s % 3.8 < 2.2) return red;
      const n = 0.2 * Math.sin(x * 1.25 + y * 0.6) + 0.15 * Math.sin(y * 1.8 - x * 0.55);
      let v = 9;
      for (const q of blobs) v = Math.min(v, hy((x - q[0]) / q[2], (y - q[1]) / q[3]) + n);
      if (v < 0.78) return land;
      if (v < 1.08) return coast;
      return (Math.round(x * 0.5 + y) % 6 === 0 && Math.round(x - y * 0.4) % 7 < 3) ? foam : sea;
    };
    S.sdf([0, 0, 0], [a, b, 10.5], (x, y, z) => {
      const out = Math.max(Math.abs(x) - a, Math.abs(y) - b);
      return out > 1 ? out * 0.72 : Math.max(Math.abs(z - height(x, y)) - 1.1, out) * 0.72;
    }, skin, 1);
    S.sheen(-6 + t * 7, 4);
    S.glint(t, 3, [11, 6.5, height(11, 6.5) + 2], WHITE);
    S.glint(t, 15, [-17, -12, height(-17, -12) + 2]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_map_open_iso;
},
function(){
const tool_sleeping_bag_iso = (() => {
  // 丸めた寝袋　12fps・24コマ（アイソメトリック立体）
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

  const orange = ramp("#f27c1e"), blue = ramp("#2c7ad4"), strap = [hex("#1e1430"), hex("#261b38"), hex("#312544"), hex("#42355a"), hex("#5e5078")], metal = ramp("#cbd5e6");
  const dark = flat("#3a1f38"), seam = flat("#8a3618"), seamB = flat("#1d3f86"), lining = ramp("#ffc85c");
  function build(t, S) {
    const p = (t % 24) / 24, hop = Math.round(5 * Math.sin(Math.PI * p)), land = Math.max(0, 1 - Math.min(p, 1 - p) * 8);
    const R = 14.5, L = 17, rx = R * (1 + 0.07 * land), rz = R * (1 - 0.1 * land);
    S.view(40, 43);
    const skin = (x, y, z, nx, ny, nz) => {
      const ay = Math.abs(y), th = Math.atan2(z / rz, x / rx);
      if (ny > 0.65) { // 巻き口の渦
        const r = hy(x, z), k = r - th / TAU * 5.4 + 10.8, f = k % 5.4;
        if (r < 2.4) return dark;
        if (f < 1.2) return dark;
        return Math.floor(k / 5.4) & 1 ? blue : orange;
      }
      if (Math.abs(ay - 8.5) < 3.1 && Math.abs(th - 1.15) < 0.24) return Math.abs(ay - 8.5) < 1.2 && Math.abs(th - 1.15) < 0.1 ? strap : metal;
      if (Math.abs(ay - 8.5) < 2) return strap;
      const mid = ay < 6.5;
      if (Math.abs(th - 0.22) < 0.09) return mid ? seamB : seam;
      if (th > 0.02 && th < 0.13) return lining;
      if (Math.abs(ay - 13.6) < 0.55) return seam;
      return mid ? blue : orange;
    };
    S.at([0, 0, hop - R * 0.1 * land], null, () => {
      S.sdf([0, 0, 0], [rx, L, rz], (x, y, z) => {
        const ay = Math.abs(y), q = hy(x / rx, z / rz);
        const full = 1 - 0.13 * Math.exp(-(((ay - 8.5) / 2) ** 2));
        return round2((q - full) * R + 4, ay - L + 4, 4) * 0.8;
      }, skin, 1);
      S.glint(t, 4, [4, -3, rz + 2], WHITE);
      S.glint(t, 16, [rx, -13, 4]);
    });
    S.sheen(0 + t * 6, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_sleeping_bag_iso;
},
function(){
const tool_axe_woodcutter_iso = (() => {
  // 薪割り斧　12fps・24コマ（アイソメトリック立体）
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

  const wood = ramp("#c9853c"), grain = ramp("#a4632a"), iron = ramp("#55556c", 0.6), steel = ramp("#c4cddd", 0.5), wedge = ramp("#e8c07a");
  const blade = [[-8, 24], [-3, 25], [3, 23.5], [8, 26], [13.5, 29.5], [16.5, 24.5], [17.5, 18], [16, 11], [12, 6.5], [8, 12], [3, 13.5], [-3, 13], [-8, 13]];
  const lip = [[13.5, 29.5], [16.5, 24.5], [17.5, 18], [16, 11], [12, 6.5]];
  const haft = [[-4, -31], [-1, -23], [1.6, -13], [1.4, -2], [-0.3, 8], [0, 18], [0, 26]];
  function nearLip(x, z) {
    let d = 99;
    for (let i = 1; i < lip.length; i++) {
      const a = lip[i - 1], b = lip[i], ex = b[0] - a[0], ez = b[1] - a[1];
      const k = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, hy(x - a[0] - ex * k, z - a[1] - ez * k));
    }
    return d;
  }
  function build(t, S) {
    const w = TAU * t / N, lean = 0.56 + 0.09 * Math.sin(w);
    S.view(39, 39, 0.92);
    S.at([0, 0, Math.sin(w) * 1.2], mul(Rz(-0.3), Ry(lean)), () => {
      const skin = (x, y, z) => ((x * 1.4 + z * 0.22 + 40) % 3.2 < 0.8 ? grain : wood);
      for (let i = 1; i < haft.length; i++) {
        const a = haft[i - 1], b = haft[i];
        S.part(() => S.cap([a[0], 0, a[1]], [b[0], 0, b[1]], i === 1 ? 4.1 : 3.2, 3.2, skin));
      }
      S.ell([-4.3, 0, -32], 4.6, 3.6, 3.6, grain, 2);
      S.ell([0, 0, 27], 2.4, 2.2, 1.4, wedge);
      S.plate(blade, [0, 0, 0], 3.8, 1.4, (x, y, z) => {
        const d = nearLip(x, z);
        if (d < 3.6) return steel;
        if (d < 4.6) return flat("#2c2540");
        return iron;
      }, 3);
      for (const q of [[-4, 19], [4, 19]]) S.ball([q[0], 3.6, q[1]], 1.2, steel, 2);
      S.glint(t, 2, [16, 5, 23], WHITE);
      S.glint(t, 14, [17, 5, 13], WHITE);
    });
    S.sheen(22 + t * 6, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_axe_woodcutter_iso;
},
function(){
const tool_handsaw_wood_iso = (() => {
  // 大工ののこぎり　12fps・24コマ（アイソメトリック立体）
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

  const steel = ramp("#c9d3e2", 0.5), shine = ramp("#eef4ff", 0.4), wood = ramp("#cf8a3e"), grain = ramp("#a8652a"), brass = ramp("#f0c24a"), rim = ramp("#e8a650");
  const sheet = [[13, 10], [-33, 3], [-33, -3]];
  for (let x = -33; x < 11; x += 5.5) sheet.push([x + 1, -5 - (x + 33) * 0.1], [x + 5, -11 - (x + 33) * 0.1]);
  sheet.push([13, -10]);
  const grip = [[9, 10], [15, 15], [26, 14.5], [32, 7], [31.5, -5], [26, -13], [17, -14.5], [10, -10.5]];
  function build(t, S) {
    const w = TAU * t / N, push = Math.sin(w) * 3;
    const rot = mul(Rz(-0.3), Ry(-0.62));
    S.view(41, 38, 0.86);
    S.at([push * 0.73, -push * 0.22, push * 0.56], rot, () => {
      S.plate(sheet, [0, 0, 0], 1.5, 0.4, (x, y, z) => {
        if (z > 5.4 + x * 0.15) return brass;
        if (z < -3.4 - (x + 33) * 0.1) return shine;
        const d = (x + z * 0.9 - (t * 4.8 - 46));
        return d > 0 && d < 4 ? shine : steel;
      }, 1);
      S.sdf([20.5, 0, 0.5], [12, 2.8, 15.5], (x, y, z) => {
        const px = x + 20.5, pz = z + 0.5;
        const hole = (hy((px - 21.5) / 6, (pz - 0.5) / 8) - 1) * 6;
        return Math.max(round2(polyDist(grip, px, pz) + 1.4, Math.abs(y) - 2.8 + 1.4, 1.4), -hole) * 0.9;
      }, (x, y, z, nx, ny) => {
        if (ny < 0.55) return grain;
        const px = x + 20.5, pz = z + 0.5;
        if (hy((px - 21.5) / 6, (pz - 0.5) / 8) < 1.28) return rim;
        return (z * 1.3 + x * 0.35 + 60) % 4.6 < 1 ? grain : wood;
      }, 3);
      for (const q of [[12.5, 6], [13, -6], [20, 11.5]]) S.ball([q[0], 2.8, q[1]], 1.5, brass, 2);
      const k = t % 24;
      if (k < 10) S.spark([-30 + k * 4, 2, -10 - k * 0.4], [1, 2, 2, 3, 3, 3, 2, 2, 1, 1][k], WHITE);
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
return tool_handsaw_wood_iso;
},
function(){
const tool_magnifying_blue_iso = (() => {
  // 青い虫眼鏡　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画面の各点から視線(1,1,1)で立体を探り、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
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

  const frame = ramp("#2a6fe0"), glass = ramp("#aee3f8", 0.28), bright = flat("#ffffff"), pale = flat("#dff6ff"), white = ramp("#eef0f8", 0.34), metal = ramp("#aab6cc");
  function build(t, S) {
    const w = TAU * t / N;
    S.view(46, 36, 0.95);
    S.at([0, 0, Math.sin(w) * 2], mul(Rz(-0.3), mul(Rx(0.25), Ry(Math.sin(w) * 0.07))), () => {
      S.cyl([0, -0.5, 0], 1, 15.5, 1.4, 0.6, (x, y, z) => {
        const r = hy(x, z), a = Math.atan2(z, x);
        if (r > 9.6 && r < 12.4 && a > 1.7 && a < 2.9) return bright;
        if (r > 9.6 && r < 12 && a > -1.25 && a < -0.75) return pale;
        const d = x + z * 0.85 + 30 - t * 1.25;
        if (d > 0 && d < 4.5) return bright;
        if (d > 6.5 && d < 8.2) return pale;
        return (z - x) > 7 ? pale : glass;
      });
      S.torus([0, 0, 0], 17.5, 3.9, frame, 3);
      const u = [-0.68, -0.735], at = (r) => [u[0] * r, 0, u[1] * r];
      S.cap(at(20.5), at(26), 2.9, 2.9, metal, 2);
      S.cap(at(27), at(37), 3.6, 4.2, white, 2);
      S.ball(at(39.5), 3.9, frame, 2);
      S.glint(t, 14, [-9, 5, 15], WHITE);
      S.glint(t, 36, [16, 5, -7]);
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
return tool_magnifying_blue_iso;
},
function(){
const tool_brass_candlestick_iso = (() => {
  // 真鍮の燭台灯り　12fps・24コマ（アイソメトリック立体）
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

  const brass = ramp("#e4ac2e", 0.55), pale = ramp("#ffd766"), candle = ramp("#f4ecd6", 0.36), wax = ramp("#fff9ea", 0.3), wick = flat("#3a2430");
  const fCore = flat("#fffbe0"), fMid = flat("#ffd83c"), fOut = flat("#ff8c1c"), fTip = flat("#ee4f1c");
  function build(t, S) {
    const w = TAU * t / N;
    const sway = 2.2 * Math.sin(w) + 0.9 * Math.sin(w * 3 + 1), tall = 13 + 1.8 * Math.sin(w * 2 + 0.7);
    S.view(37, 58);
    const R = 19;
    S.sdf([0, 0, 3.5], [R, R, 3.5], (x, y, z) => {
      const q = hy(x, y), zz = z + 3.5;
      const outer = round2(q - (R - 2.5 + zz * 0.36), Math.abs(z) - 3.5, 1);
      const inner = Math.max(q - (R - 3 + (zz - 3) * 0.3), 3 - zz);
      return Math.max(outer, -inner) * 0.9;
    }, (x, y, z, nx, ny, nz) => {
      const q = hy(x, y);
      if (nz > 0.6 && z < 0.5) return Math.abs(q - 12.5) < 0.8 ? pale : brass;
      return nz > 0.6 ? pale : brass;
    }, 1);
    S.at([0, 0, 3], Rz(-Math.PI / 4), () => {
      S.torus([R + 4.5, 0, 3], 5.6, 2.1, brass, 2);
      S.ell([R + 3, 0, 9.6], 4.6, 3.4, 1.4, pale, 2);
    });
    S.cyl([0, 0, 6.5], 2, 9.4, 3.8, 1.2, brass, 3);
    S.cyl([0, 0, 10.6], 2, 8.4, 1, 0.6, pale, 2);
    S.cyl([0, 0, 21.5], 2, 6.6, 11, 1.6, candle, 2);
    S.part(() => {
      S.cyl([0, 0, 32.3], 2, 6.9, 1, 0.8, wax);
      S.cap([5.6, 2.6, 32], [5.9, 2.8, 24], 1.5, 1.9, wax);
      S.cap([0.5, 6.2, 32], [0.5, 6.4, 27.5], 1.4, 1.6, wax);
      S.cap([6.3, -2.4, 32], [6.3, -2.4, 29], 1.3, 1.4, wax);
    });
    S.cap([0, 0, 33], [sway * 0.1, -sway * 0.1, 36], 0.8, 0.8, wick, 2);
    const z0 = 38.5;
    S.sdf([0, 0, z0 + 4], [9, 9, 12], (x, y, z) => {
      const dz = z + 4, h = Math.max(0, Math.min(1, dz / tall)), off = sway * h * h * 0.72;
      const r = 5.2 * Math.pow(1 - h, 0.72) + 0.25;
      return hy(x - off, y + off, dz - h * tall) - r < 0 ? -0.01 : (hy(x - off, y + off, dz - h * tall) - r) * 0.55;
    }, (x, y, z) => {
      const dz = z + 4, h = Math.max(0, Math.min(1, dz / tall)), q = Math.abs((x - y) - 2 * sway * h * h * 0.72);
      if (h < 0.36 && q < 3.2) return dz < -1.5 && q < 2 ? flat("#fff3b0") : fCore;
      if (h < 0.6 && q < 5) return fMid;
      return h > 0.82 ? fTip : fOut;
    }, 2);
    const up = (dx, dz) => [dx * 0.5, -dx * 0.5, z0 + dz];
    S.glint(t, 1, up(-13, 8), GOLD);
    S.glint(t, 9, up(13, 3), fOut[0]);
    S.glint(t, 16, up(10, 13), GOLD);
    S.sheen(20 + t * 5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_brass_candlestick_iso;
},
function(){
const tool_stopwatch_red_iso = (() => {
  // 赤いタイマー　12fps・24コマ（アイソメトリック立体）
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

  const red = ramp("#e32f34", 0.5), face = ramp("#f8f6f2", 0.22), chrome = ramp("#c3cce0", 0.45), ink = flat("#2b1c34"), hand = flat("#1e1428"), acc = flat("#e0303a"), soft = flat("#b8bfd2");
  function seg(x, z, a, r0, r1) {
    const sx = Math.sin(a), sz = Math.cos(a), k = Math.max(r0, Math.min(r1, x * sx + z * sz));
    return hy(x - sx * k, z - sz * k);
  }
  function build(t, S) {
    const step = Math.floor(t / 2), ang = (step - (t % 2 === 0 ? 0.3 : 0)) * TAU / 12;
    const press = t % 24 < 5 ? [1, 2.5, 3, 2, 1][t % 24] : 0;
    S.view(40, 44);
    S.at([0, 0, press > 1 ? -1 : 0], mul(Rz(-0.3), Rx(0.12)), () => {
      S.cap([0, 0, 22], [0, 0, 29], 3.2, 3.2, chrome, 2);
      S.cyl([0, 0, 31 - press], 2, 6.4, 2.8, 1.4, red, 3);
      for (const s of [-1, 1]) {
        const u = [s * 0.68, 0.735];
        S.cap([u[0] * 22, 0, u[1] * 22], [u[0] * 26.5, 0, u[1] * 26.5], 2.3, 2.3, chrome, 2);
        S.ball([u[0] * 27.5, 0, u[1] * 27.5], 3.4, red, 2);
      }
      S.cyl([0, 0, 0], 1, 23, 6, 3.4, red, 3);
      S.cyl([0, 5.4, 0], 1, 17.6, 1.2, 0.5, (x, y, z, nx, ny) => {
        if (ny < 0.6) return chrome;
        const r = hy(x, z), a = Math.atan2(x, z);
        if (r < 2.1) return acc;
        if (seg(x, z, ang, 0, 14.5) < 0.95) return hand;
        if (seg(x, z, ang + Math.PI, 0, 5) < 1.2) return hand;
        const m = Math.abs(((a / (TAU / 4)) % 1 + 1.5) % 1 - 0.5) * (TAU / 4) * r;
        if (r > 12 && r < 16 && m < 0.95) return ink;
        const n = Math.abs(((a / (TAU / 12)) % 1 + 1.5) % 1 - 0.5) * (TAU / 12) * r;
        if (r > 13.6 && r < 15.8 && n < 0.75) return soft;
        const zz = z + 7.5, q = hy(x, zz);
        if (q < 4.6) {
          if (seg(x, zz, -t * TAU / 24, 0, 3.4) < 0.7) return acc;
          return q > 3.6 ? soft : face;
        }
        if (x + z * 0.4 < -10 && r < 14) return flat("#ffffff");
        return face;
      }, 1);
      S.torus([0, 6.2, 0], 18.6, 1.5, chrome, 3);
      S.glint(t, 5, [-12, 9, 14], WHITE);
      S.glint(t, 16, [17, 9, -11]);
    });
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
return tool_stopwatch_red_iso;
},
function(){
const tool_mail_letter_iso = (() => {
  // 赤い封蝋の手紙　12fps・24コマ（アイソメトリック立体）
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

  const body = ramp("#efdcae", 0.4), flap = ramp("#fbecc4", 0.36), fold = flat("#b98e58"), rim = flat("#cfab72"), wax = ramp("#d42c2e", 0.55), waxD = ramp("#a81c2c"), waxL = ramp("#f4655a");
  function lineDist(x, z, ax, az, bx, bz) {
    const ex = bx - ax, ez = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)));
    return hy(x - ax - ex * k, z - az - ez * k);
  }
  function build(t, S) {
    const w = TAU * t / N;
    S.view(39, 40);
    S.at([0, 0, Math.sin(w) * 3], mul(Rz(-0.3), mul(Rx(0.16), Ry(Math.sin(w + 1.3) * 0.08))), () => {
      S.box([0, 0, 0], [24, 2.8, 17], 1.4, (x, y, z, nx, ny) => {
        if (ny < 0.6) return rim;
        if (Math.min(lineDist(x, z, -24, -17, -4, 0), lineDist(x, z, 24, -17, 4, 0)) < 0.7) return fold;
        if (z < -14.5) return flap;
        return body;
      });
      S.plate([[-23.4, 16.6], [23.4, 16.6], [2.5, -3.6], [-2.5, -3.6]], [0, 3.2, 0], 0.9, 0.3, (x, y, z) => {
        if (Math.min(lineDist(x, z, -23.4, 16.6, -2.5, -3.6), lineDist(x, z, 23.4, 16.6, 2.5, -3.6), lineDist(x, z, -2.5, -3.6, 2.5, -3.6)) < 1) return fold;
        return flap;
      }, 2);
      S.sdf([0, 5, -3], [10, 2, 10], (x, y, z) => {
        const R = 8.4 + 0.85 * Math.sin(Math.atan2(z, x) * 7 + 1);
        return round2(hy(x, z) - R + 1.2, Math.abs(y) - 2 + 1.2, 1.2) * 0.8;
      }, wax, 3);
      S.cyl([0, 7, -3], 1, 5.6, 1, 0.7, (x, y, z, nx, ny) => {
        const r = hy(x, z), a = Math.atan2(x, z);
        const star = 2.4 + 1.8 * Math.pow(Math.abs(Math.cos(a * 2.5)), 3);
        if (ny > 0.6 && r < star) return waxL;
        return r > 4.5 ? wax : waxD;
      }, 3);
      S.glint(t, 4, [-5, 10, 2], WHITE);
      S.glint(t, 15, [20, 5, 14]);
    });
    S.sheen(0 + t * 5, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_mail_letter_iso;
},
function(){
const ui_search_blue_iso = (() => {
  // 青い虫眼鏡検索　12fps・24コマ（アイソメトリック立体）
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

  const blue = ramp("#2585f2", 0.55), deep = ramp("#1a5cc8", 0.55), lens = ramp("#c4ecff", 0.22), beam = flat("#ffffff"), beam2 = flat("#eafaff");
  const grip = [[12.6, -15], [15, -12.6], [27.4, -25], [27.4, -26.4], [26.4, -27.4], [25, -27.4]];
  function build(t, S) {
    const w = TAU * t / N;
    S.view(36, 36, 0.98);
    S.at([0, 0, Math.sin(w) * 2.2], mul(Rz(-0.24), Rx(0.1)), () => {
      S.cyl([0, -0.6, 0], 1, 15, 2, 0.6, (x, y, z) => {
        const d = x + z * 0.8 + 24 - t * 2.4;
        if (d > 0 && d < 4.4) return beam;
        if (d > 6.6 && d < 8.6) return beam;
        return z - x > 9 ? beam2 : lens;
      });
      S.sdf([0, 0, 0], [22, 5.5, 22], (x, y, z) => round2(Math.abs(hy(x, z) - 17.2) - 4.3 + 2.6, Math.abs(y) - 5.2 + 2.6, 2.6), blue, 3);
      S.plate(grip, [0, 0, 0], 4.8, 3.2, deep, 1);
      S.glint(t, 3, [-13, 7, 13], WHITE);
      S.glint(t, 15, [23, 7, -22]);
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
return ui_search_blue_iso;
},
function(){
const ui_menu_hamburger_iso = (() => {
  // 三本線メニュー　12fps・24コマ（アイソメトリック立体）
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

  const blue = ramp("#2a82ee", 0.55), hot = ramp("#63b6ff", 0.4), shine = flat("#eaf8ff");
  function build(t, S) {
    S.view(40, 39);
    for (let i = 0; i < 3; i++) {
      const k = (t - i * 5 + 21) % N, pop = k < 7 ? [1, 3, 5, 5, 3, 2, 1][k] : 0;
      const mat = (x, y, z, nx, ny, nz) => {
        const front = ny * 0.5 + nz * 0.8;
        if (front > 0.9 && x > -19 && x < (pop > 2 ? 11 : 1)) return shine;
        return pop > 2 ? hot : blue;
      };
      S.at([0, pop * 0.9, 18 - i * 18 + pop * 0.4], Rz(-0.24), () => {
        S.cap([-18.5, 0, 0], [18.5, 0, 0], 5.5 + (pop > 2 ? 0.5 : 0), 5.5 + (pop > 2 ? 0.5 : 0), mat, 2);
        if (k >= 2 && k < 8) S.spark([23, 5, 6], [2, 3, 4, 3, 2, 1][k - 2], GOLD);
      });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_menu_hamburger_iso;
}
]);
