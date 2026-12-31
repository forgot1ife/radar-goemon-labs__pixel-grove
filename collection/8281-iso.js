window.pixelBatch("8281-iso",[
function(){
const raffia_sun_wall_mirror_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 32;
const K = 0.93; // 立体の縮尺
const RAFFIA = ["#80532e", "#a8763c", "#cd9d52", "#e8c274", "#fbe3a2"];
const RAFFIA2 = ["#6c4428", "#8f6334", "#b58746", "#d3ab64", "#ebcd8c"];
const RIM = ["#5a341f", "#7d4d29", "#a26b35", "#c48c48", "#e0b266"];
function scene(p) {
  const U = [1, 0, 0], V = [0, 0, 1];
  const rays = (a, b) => {
    const r = Math.hypot(a, b), ang = Math.atan2(b, a);
    if (r < 15) return null;
    const idx = Math.round(ang / TAU * 20);
    const sway = 0.045 * Math.sin(p * TAU + idx * 1.7) * (r - 15) / 14;
    const da = ang - idx / 20 * TAU - sway;
    const long = (idx & 1) === 0, len = long ? 31 : 25.5;
    const half = (long ? 3.3 : 2.4) * (1 - Math.pow((r - 15) / (len - 15), 2) * 0.82);
    const off = da * r;
    if (r > len || Math.abs(off) > half) return null;
    if (Math.abs(off) < 0.55) return long ? "#8f6334" : "#a8763c";
    if (((r + Math.abs(off) * 1.3) % 3.4) < 0.9) return RAFFIA2;
    return long ? RAFFIA : ["#94663a", "#bb8c4c", "#ddb468", "#f3d68c", "#fff0bc"];
  };
  face([0, -1.6, 0], U, V, -32, 32, -32, 32, (a, b) => rays(a, b) ? "#6c4428" : null, 1);
  face([0, -0.4, 0], U, V, -32, 32, -32, 32, rays, 2);
  // 編み込みの輪
  for (let k = 0; k <= 3; k++) {
    face([0, k * 0.9, 0], U, V, -18, 18, -18, 18, (a, b) => {
      const r = Math.hypot(a, b), ang = Math.atan2(b, a);
      if (r > 17.5 || r < 11) return null;
      if (k < 3) return RIM;
      const weave = (Math.floor(ang / TAU * 36 + (r > 14.2 ? 0.5 : 0)) & 1);
      if (Math.abs(r - 14.2) < 0.55) return "#7d4d29";
      return weave ? RAFFIA : RIM;
    }, 3);
  }
  const sweep = -26 + p * 52;
  for (let k = 0; k <= 2; k++) {
    face([0, 1.4 + k * 0.9, 0], U, V, -13, 13, -13, 13, (a, b) => {
      const r = Math.hypot(a, b);
      if (r > 12) return null;
      if (k < 2 || r > 10.4) return r > 10.4 && b - a > 4 ? "#ffe9a8" : "#b9853c";
      const g = a + b * 0.8 - sweep;
      if (Math.abs(g) < 1.9) return "#ffffff";
      if (Math.abs(g - 5.5) < 0.9) return "#eefbff";
      if (b - a * 0.5 > 4) return "#cdefff";
      if (b - a * 0.5 > -3) return "#9bd0ee";
      if (b - a * 0.5 > -8) return "#76afd8";
      return "#5b8cbc";
    }, 4);
  }
  // 吊り紐
  wire([-4, 0, 28], [0, 0, 36], "#8f6334");
  wire([4, 0, 28], [0, 0, 36], "#8f6334");
  ball(0, 0, 36, 1.5, 1.5, 1.5, RIM);
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return raffia_sun_wall_mirror_iso;
},
function(){
const raw_damascus_steel_billet_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 32;
const K = 1; // 立体の縮尺
const BRIGHT = ["#59617a", "#7f89a0", "#a9b4c6", "#cfd9e6", "#f1f6fc"];
const DARK = ["#14141f", "#22232f", "#343646", "#4a4d60", "#64687c"];
const MID = ["#33374a", "#494e63", "#666c82", "#868da2", "#a9b0c2"];
function scene(p) {
  const sweep = -44 + p * 88;
  const planes = [
    [1, 0, 0, 24], [-1, 0, 0, 24], [0, 1, 0, 11], [0, -1, 0, 11], [0, 0, 1, 15], [0, 0, -1, 0],
    [0, 0.707, 0.707, 17.2], [0.707, 0, 0.707, 26.4], [0.707, 0.707, 0, 23.4], [-0.707, 0.707, 0, 23.4], [0.707, -0.707, 0, 23.4]
  ];
  const steel = (x, y, z, nx, ny, nz) => {
    let v;
    if (nz > 0.9) {
      const eye = 5 * Math.exp(-((x + 8) * (x + 8) + (y - 1) * (y - 1)) / 30) - 5 * Math.exp(-((x - 11) * (x - 11) + (y + 2) * (y + 2)) / 26);
      v = y + 3.2 * Math.sin(x * 0.23) + 1.6 * Math.sin(x * 0.55 + y * 0.3) + eye;
    } else {
      v = z + 1.3 * Math.sin((x + y) * 0.33) + 0.8 * Math.sin((x - y) * 0.71);
    }
    const band = ((v % 4.6) + 4.6) % 4.6;
    let ramp = band < 1.9 ? BRIGHT : band < 2.5 || band > 4 ? MID : DARK;
    if (nz > 0.45 && nz < 0.9) ramp = BRIGHT;
    const g = x - y * 0.6 + z * 0.4 - sweep;
    if (Math.abs(g) < 2.4) return ramp === DARK ? "#8d9bbd" : "#ffffff";
    if (Math.abs(g) < 4.4 || Math.abs(g + 9) < 0.9) return ramp === DARK ? "#56607c" : "#dce9fa";
    return ramp;
  };
  convex(planes, corners(-24, -11, 0, 24, 11, 15), steel);
  const f = Math.floor(p * 32);
  if (f >= 6 && f < 14) spark([-20, 8, 17], f < 10 ? 2 : 1, "#ffffff", "#aecbff");
  if (f >= 20 && f < 28) spark([22, -7, 17], f < 24 ? 3 : 1, "#ffffff", "#aecbff");
  if (f >= 26) spark([24, 11, 4], 1, "#ffffff");
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return raw_damascus_steel_billet_iso;
},
function(){
const turkish_saz_baglama_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 24;
const K = 1; // 立体の縮尺
const WOOD_A = ["#4c2018", "#72321f", "#9c4a26", "#c0672f", "#dc8a44"];
const WOOD_B = ["#8a5428", "#b57a38", "#dca452", "#f2c776", "#ffe4a4"];
const TOP = ["#a86c34", "#c98d44", "#e5ae5c", "#f6cc7c", "#ffe6a6"];
const NECK = ["#3b1b1c", "#5a2a22", "#7d3d29", "#a25532", "#c47440"];
const norm = v => { const L = Math.hypot(...v); return [v[0] / L, v[1] / L, v[2] / L]; };
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function scene(p) {
  const A = norm([0.36, -0.36, 0.86]);
  const f0 = [0.55, 0.84, 0], k = dot3(f0, A);
  const F = norm([f0[0] - A[0] * k, f0[1] - A[1] * k, f0[2] - A[2] * k]);
  const B = [A[1] * F[2] - A[2] * F[1], A[2] * F[0] - A[0] * F[2], A[0] * F[1] - A[1] * F[0]];
  const at = (s, b, f) => [A[0] * s + B[0] * b + F[0] * f, A[1] * s + B[1] * b + F[1] * f, A[2] * s + B[2] * b + F[2] * f];
  const radius = s => s < 0 ? 13.5 * Math.sqrt(Math.max(0, 1 - (s / 13.5) * (s / 13.5))) : s < 18 ? 13.5 - 11.2 * Math.pow(s / 18, 1.35) : 0;
  const body = (x, y, z) => {
    const s = x * A[0] + y * A[1] + z * A[2], b = x * B[0] + y * B[1] + z * B[2], f = x * F[0] + y * F[1] + z * F[2];
    if (s < -13.5 || s > 18) return 5;
    return Math.max(Math.hypot(b, f * 1.15) - radius(s), f - 2.5);
  };
  solid(body, -22, -20, -16, 22, 20, 26, (x, y, z) => {
    const s = x * A[0] + y * A[1] + z * A[2], b = x * B[0] + y * B[1] + z * B[2], f = x * F[0] + y * F[1] + z * F[2];
    if (f > 2.1) {
      const hole = Math.hypot(b, s - 3);
      if (hole < 2.5) return "#2a1214";
      if (hole < 3.8) return (Math.floor(Math.atan2(b, s - 3) * 3) & 1) ? "#6a2c20" : "#fff0c4";
      if (Math.hypot(b, f * 1.15) > radius(s) - 1.5) return "#5a2a22";
      if (Math.abs(s + 7) < 0.9 && Math.abs(b) < 4.5) return "#3b1b1c";
      return (Math.floor(b * 0.9 + 20) % 4 === 0) ? ["#97602f", "#b57a3a", "#d2974c", "#e6b366", "#f6cc86"] : TOP;
    }
    return (Math.floor((Math.atan2(f, b) + Math.PI) / TAU * 18) & 1) ? WOOD_A : WOOD_B;
  });
  obox(at(30, 0, 0.4), A, B, F, 16.5, 1.9, 1.6, (x, y, z) => {
    const s = x * A[0] + y * A[1] + z * A[2], f = x * F[0] + y * F[1] + z * F[2];
    if (f > 1.6 && s > 16 && (s % 3.2) < 0.8) return "#d9c29a";
    return NECK;
  });
  obox(at(50, 0, 0.2), A, B, F, 4.5, 2.4, 1.7, NECK);
  for (const [s, d] of [[48, -1], [52, -1], [50, 1]]) {
    rod(at(s, d * 2, 0), at(s, d * 5, 0), 0.8, WOOD_B);
    ball(...at(s, d * 6, 0), 1.7, 1.7, 1.7, ["#2a1214", "#3b1b1c", "#5a2a22", "#7d3d29", "#a25532"]);
  }
  for (let n = -1; n <= 1; n += 2) {
    let prev = at(-7, n * 1.5, 3);
    for (let j = 1; j <= 16; j++) {
      const u = j / 16;
      const vib = Math.sin(u * Math.PI) * Math.sin(p * TAU * 4 + n * 2) * 0.7 * (u < 0.55 ? 1 : 0.3);
      const q = at(-7 + 57 * u, n * (1.5 - u * 0.4) + vib, 3 - u * 0.5);
      wire(prev, q, n < 0 ? "#f4f7ff" : "#8c92ac");
      prev = q;
    }
  }
  for (let i = 0; i < 5; i++) {
    const u = (p + i / 5) % 1;
    const side = i % 2 ? 1 : -1;
    const q = at(3 + Math.sin(i * 2.1) * 7 + u * 8, side * (6 + u * 13), 5 + u * 4);
    const s = scr(q), c = ["#ffd45a", "#ff8a5c", "#66d8d0"][i % 3];
    if (u > 0.85) { dot(s[0], s[1], c); continue; }
    dot(s[0], s[1], c); dot(s[0] + 1, s[1], c); dot(s[0], s[1] + 1, c); dot(s[0] + 1, s[1] + 1, c);
    if (u > 0.2 && u < 0.65) { dot(s[0] + 1, s[1] - 1, c); dot(s[0] + 1, s[1] - 2, c); dot(s[0] + 2, s[1] - 2, c); }
  }
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return turkish_saz_baglama_iso;
},
function(){
const brass_tofu_skimmer_net_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 24;
const K = 0.86; // 立体の縮尺
const BRASS = ["#6e3f1e", "#9c6524", "#cc9230", "#efbe44", "#ffe98c"];
const BAMBOO = ["#6f5426", "#97782f", "#c2a144", "#e2c766", "#f8e89a"];
const TOFU = ["#9a8f9e", "#c2b8b4", "#e8dfcc", "#fbf5e2", "#ffffff"];
function scene(p) {
  const R = 17, D = 9, Z = 16;
  const bowl = (x, y) => Z - D * (1 - (x * x + y * y) / (R * R));
  // 網目
  for (let g = -13.5; g <= 13.5; g += 4.5) {
    const e = Math.sqrt(R * R - g * g);
    let a = null, b = null;
    for (let k = 0; k <= 14; k++) {
      const s = -e + 2 * e * k / 14;
      const q = [g, s, bowl(g, s)], w = [s, g, bowl(s, g)];
      if (a) { wire(a, q, "#8c5420"); wire(b, w, "#b87c28"); }
      a = q; b = w;
    }
  }
  for (let k = 0; k < 90; k++) {
    const a = k / 90 * TAU;
    ball(Math.cos(a) * R, Math.sin(a) * R, Z, 1.3, 1.3, 1.3, BRASS, 5);
  }
  const hx = 0.5, hy = -0.866;
  rod([hx * R, hy * R, Z], [hx * 22, hy * 22, Z + 3], 1.2, BRASS, 6);
  rod([hx * 22, hy * 22, Z + 3], [hx * 36, hy * 36, Z + 17], 2.2, (x, y, z) => {
    const s = x * hx + y * hy;
    if (s < 24.5) return BRASS;
    if (Math.abs(s - 31) < 0.6 || Math.abs(s - 37) < 0.6) return "#6f5426";
    return BAMBOO;
  }, 7);
  // ぷるんと揺れる豆腐
  const w = Math.sin(p * TAU * 2), lean = w * 0.13, z0 = 8.5, h = 11 - w * 0.9, z1 = z0 + h;
  const half = 6 + w * 0.35;
  convex([
    [1, 0, -lean, half - lean * z0], [-1, 0, lean, half + lean * z0],
    [0, 1, lean * 0.7, half + lean * 0.7 * z0], [0, -1, -lean * 0.7, half - lean * 0.7 * z0],
    [0, 0, 1, z1], [0, 0, -1, -z0], [0.577, 0.577, 0.577, (half * 2 - 1.6 + z1) * 0.577],
    [0.707, 0.707, 0, (half * 2 - 1.4) * 0.707], [-0.707, 0.707, 0, (half * 2 - 1.4) * 0.707], [0.707, -0.707, 0, (half * 2 - 1.4) * 0.707]
  ], corners(-half - 3, -half - 3, z0, half + 3, half + 3, z1), TOFU, 8);
  for (let strand = 0; strand < 3; strand++) {
    const u = (p + strand / 3) % 1;
    for (let k = 0; k < 7; k++) {
      const z = z1 + 3 + u * 9 + k;
      const s = scr([(strand - 1) * 5, (1 - strand) * 5, z]);
      const x = s[0] + Math.round(Math.sin(k * 0.8 - p * TAU * 2 + strand * 2) * 1.6);
      if (u > 0.75 && k % 2) continue;
      dot(x, s[1], u > 0.5 ? "#b4b9d4" : "#dde0ee");
    }
  }
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return brass_tofu_skimmer_net_iso;
},
function(){
const fx_ocean_biolum_ripple_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 24;
const K = 1; // 立体の縮尺
function scene(p) {
  const rings = [0, 1, 2].map(k => {
    const u = (p + k) / 3;
    return { r: 3 + u * 19, amp: 6.2 * (1 - u * 0.7) };
  });
  const wave = r => {
    let h = 0, g = 0;
    for (const q of rings) {
      const d = Math.abs(r - q.r);
      if (d < 3.4) {
        const b = 0.5 + 0.5 * Math.cos(d / 3.4 * Math.PI);
        h = Math.max(h, b * q.amp);
        g = Math.max(g, b * (q.r > 19 ? 0.72 : 1));
      }
    }
    return [h + Math.max(0, 1 - r / 6) * 3 * Math.abs(Math.sin(p * Math.PI * 1)), g];
  };
  const water = (x, y, z) => {
    const r = Math.hypot(x, y);
    return Math.max(z - 3 - wave(r)[0], r - 23, -z);
  };
  solid(water, -28, -28, 0, 28, 28, 14, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y), g = wave(r)[1];
    if (z < 2.4 && r > 22) return "#0d1440";
    if (g > 0.92) return "#e8ffff";
    if (g > 0.72) return "#7af2ff";
    if (g > 0.45) return "#22c4ec";
    if (g > 0.18) return "#1678c4";
    if (r > 21.6) return "#10205c";
    if (r < 4) return "#2ab8e8";
    return nx + ny < -0.15 ? "#142a70" : ((Math.floor(x * 0.5 + 40) + Math.floor(y * 0.5 + 40)) % 7 === 0 ? "#22428e" : "#193280");
  });
  // 星屑の粒
  for (let i = 0; i < 18; i++) {
    const u = (p * (i % 3 === 0 ? 2 : 1) + i * 0.381) % 1;
    const a = i * 2.399, r = 6 + (i % 5) * 2.5 + u * 6;
    const q = [Math.cos(a) * r, Math.sin(a) * r, 6 + u * 17 + (i % 4)];
    if (u < 0.12 || u > 0.9) spark(q, 0, "#3fd8f4");
    else if (u > 0.4 && u < 0.62) spark(q, i % 4 === 0 ? 2 : 1, "#ffffff", "#3fd8f4");
    else spark(q, 0, "#aefaff");
  }
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return fx_ocean_biolum_ripple_iso;
},
function(){
const seahorse_prehensile_tail_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 32;
const K = 1; // 立体の縮尺
const GOLD = ["#7a3b1e", "#ab5f22", "#db8d2a", "#f6bc3e", "#ffe586"];
const GOLD2 = ["#602c1c", "#8a461e", "#b46c24", "#da9a32", "#f6cc5e"];
const SPINE = ["#8a461e", "#c97f2a", "#f1b84a", "#ffe08a", "#fff6c4"];
function scene(p) {
  const curl = Math.sin(p * TAU);
  const U = [0.73, -0.68, 0];
  const turnMax = Math.PI * (3.1 + curl * 0.35);
  const path = [];
  // 付け根から下へ伸びる部分
  for (let i = 0; i < 12; i++) {
    const s = i / 12;
    path.push([-15 + Math.sin(s * Math.PI) * -2.5 + s * s * curl * 0.6, 44 - s * 29]);
  }
  // 先端の渦巻き
  for (let a = 0; a <= turnMax; ) {
    const rad = 17 * Math.exp(-0.175 * a);
    path.push([2 - Math.cos(a) * rad, 15 - Math.sin(a) * rad]);
    a += Math.max(0.9, 2.5 - a * 0.19) / rad;
  }
  const last = path.length - 1;
  const at = (x, z, d) => [U[0] * x - U[1] * d, U[1] * x + U[0] * d, z];
  // 付け根の薄いひれ
  face(at(-15, 40, 0), [-U[0], -U[1], 0], [0, 0, 1], 0, 14, -9, 9, (a, b) => {
    const r = Math.hypot(a, b), an = Math.atan2(b, a);
    if (r > 12.5 + Math.sin(an * 9 + p * TAU) * 0.9 || r < 3) return null;
    return (Math.floor(an * 6 + 20 + Math.sin(p * TAU) * 0.6) & 1) ? "#ffd86a" : "#fff2b8";
  }, 5);
  for (let i = last; i >= 0; i--) {
    const s = i / last;
    const r = (6.2 * Math.pow(1 - s, 0.75) + 1.25) * Math.min(1, 0.62 + s * 3.2);
    const c = at(path[i][0], path[i][1], 0);
    const a = path[Math.max(0, i - 1)], b = path[Math.min(last, i + 1)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L;
    const seg = Math.floor(i / 3), groove = i % 3 === 0;
    if (i % 3 === 1 && i < last - 6) {
      const tip = at(path[i][0] + nx * (r + 2.8), path[i][1] + nz * (r + 2.8), 0);
      rod(c, tip, 1, SPINE, 120 + seg);
      ball(tip[0], tip[1], tip[2], 1.2, 1.2, 1.2, SPINE, 120 + seg);
    }
    const rr = groove ? r * 0.82 : r;
    ball(c[0], c[1], c[2], rr, rr, rr, groove ? GOLD2 : GOLD, 20 + seg);
    if (i % 3 === 1 && r > 2.4) {
      const d = r * 0.6;
      ball(c[0] + d, c[1] + d, c[2] + r * 0.4, 1.1, 1.1, 1.1, SPINE, 20 + seg);
    }
  }
  const f = Math.floor(p * 32);
  if (f < 8) spark([10, -8, 40], f < 4 ? 2 : 1, "#ffffff", "#9fe8ff");
  if (f > 15 && f < 24) spark([-12, 10, 6], f < 20 ? 2 : 1, "#ffffff", "#9fe8ff");
  for (let i = 0; i < 3; i++) {
    const u = (p + i / 3) % 1;
    const s = scr(at(9 + i * 3 + Math.sin(u * TAU + i) * 2, 28 + u * 20, 0));
    dot(s[0], s[1], "#7fc4e8"); dot(s[0] + 1, s[1], "#c4efff");
    if (i === 1) { dot(s[0], s[1] + 1, "#c4efff"); dot(s[0] + 1, s[1] + 1, "#7fc4e8"); }
  }
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return seahorse_prehensile_tail_iso;
},
function(){
const watch_mainspring_winder_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 24;
const K = 0.85; // 立体の縮尺
const BRASS = ["#6a3b1e", "#976022", "#c58d2e", "#eabb42", "#ffe890"];
const BRASS2 = ["#553018", "#7c4c1e", "#a87428", "#d29e36", "#f2cc62"];
const STEEL = ["#444a66", "#6a718e", "#99a2ba", "#c8d2e2", "#f4f8ff"];
const EBONY = ["#241620", "#3b2328", "#573433", "#764a3e", "#96634c"];
function scene(p) {
  const zc = 16, turn = -p * TAU;
  const axisCyl = (x0, x1, R, mat, id) => solid((x, y, z) => Math.max(Math.hypot(y, z - zc) - R, x0 - x, x - x1),
    x0, -R - 1, zc - R - 1, x1, R + 1, zc + R + 1, mat, id);
  // 左端のハンドル
  const knobAt = [-25, Math.cos(turn) * 13, zc + Math.sin(turn) * 13];
  axisCyl(-25, -14, 2.2, STEEL, 3);
  rod([-24, 0, zc], knobAt, 1.8, STEEL, 4);
  ball(-24, 0, zc, 3, 3, 3, BRASS, 5);
  rod(knobAt, [-32, knobAt[1], knobAt[2]], 2.8, EBONY, 6);
  ball(-33, knobAt[1], knobAt[2], 2.4, 2.4, 2.4, BRASS, 7);
  // 真鍮の筒
  axisCyl(-16, -12, 8, BRASS2, 8);
  axisCyl(-12, 9, 11.5, (x, y, z) => {
    if (x < -9.5 || x > 6.5) return BRASS2;
    if (Math.abs(x + 6) < 0.6 || Math.abs(x - 3) < 0.6) return BRASS2;
    const a = Math.atan2(z - zc, y);
    if (Math.abs(a - 1.05) < 0.11) return "#fff6c8";
    if (x > -4 && x < 1) return ((Math.floor((x + y) * 0.9) + Math.floor((x - z) * 0.9)) & 1) ? BRASS2 : BRASS;
    return BRASS;
  }, 9);
  axisCyl(9, 12, 12.6, BRASS, 10);
  // 開口部の渦巻きぜんまい
  const turns = 3.1 + 0.8 * Math.sin(p * TAU - Math.PI / 2);
  face([12.3, 0, zc], [0, 1, 0], [0, 0, 1], -12, 12, -12, 12, (a, b) => {
    const r = Math.hypot(a, b);
    if (r > 11) return null;
    if (r > 9.6) return "#eabb42";
    if (r < 1.8) return "#f4f8ff";
    const ang = ((Math.atan2(b, a) - turn) / TAU + 4) % 1;
    const k = (r - 1.6) / 8 * turns - ang;
    const d = k - Math.floor(k);
    if (d < 0.22) return "#f4f8ff";
    if (d < 0.46) return "#99a2ba";
    return "#2a1c30";
  }, 11);
  // 巻き鉤
  axisCyl(12, 23, 1.5, STEEL, 12);
  rod([23, 0, zc], [25, -Math.sin(turn) * 3.5, zc + Math.cos(turn) * 3.5], 1.2, STEEL, 12);
  rod([25, -Math.sin(turn) * 3.5, zc + Math.cos(turn) * 3.5], [22.5, -Math.sin(turn) * 4.5, zc + Math.cos(turn) * 4.5], 0.9, STEEL, 12);
  // はみ出したぜんまいの端
  let prev = [12.5, 9, zc - 4];
  for (let k = 1; k <= 14; k++) {
    const u = k / 14;
    const q = [12.5 + u * 9, 9 + Math.sin(u * 2.4) * 8, zc - 4 - u * 11 + Math.sin(u * Math.PI) * Math.sin(p * TAU) * 1.5];
    rod(prev, q, 0.75, STEEL, 13);
    prev = q;
  }
  const f = Math.floor(p * 24);
  if (f < 6) spark([0, 6, zc + 13], f < 3 ? 2 : 1, "#ffffff", "#ffe890");
  if (f > 11 && f < 18) spark([15, -4, zc + 13], f < 15 ? 2 : 1, "#ffffff", "#ffe890");
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return watch_mainspring_winder_iso;
},
function(){
const char_gold_leaf_beater_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 24;
const K = 1; // 立体の縮尺
const SKIN = ["#8e4c3c", "#bb7052", "#e09a70", "#f6c090", "#ffdcb0"];
const INDIGO = ["#18203f", "#242f5e", "#2f427e", "#42599e", "#6079bc"];
const WHITE = ["#83849f", "#acadc4", "#d3d4e2", "#eeeef5", "#ffffff"];
const HAIR = ["#17121c", "#261c2a", "#3b2a38", "#55404c", "#715866"];
const WOOD = ["#5c3422", "#86502a", "#b07436", "#d49c4c", "#f0c272"];
const STONE = ["#3c3c50", "#57586e", "#777a8e", "#999daf", "#c2c6d2"];
const GOLD = ["#8a5616", "#c08a1c", "#eab82a", "#ffdc46", "#fff6a6"];
function scene(p) {
  // 打ち下ろし：ゆっくり振り上げて素早く打つ
  const u = p < 0.55 ? Math.sin(p / 0.55 * Math.PI / 2) : p < 0.72 ? Math.cos((p - 0.55) / 0.17 * Math.PI / 2) : 0;
  const hit = p >= 0.72;
  const bob = hit && p < 0.82 ? -1 : 0;
  // 敷物と打ち台
  prism([[-20, -13], [23, -13], [23, 13], [-20, 13]], 0, 1.5, ["#6c3038", "#8c3d40", "#ac4c46", "#c6604e", "#dc7c5c"], 2);
  box(7, -10, 1.5, 23, 10, 11, STONE, 3);
  box(9, -8, 11, 21, 8, 13, WHITE, 4);
  box(10.5, -6.5, 13, 19.5, 6.5, 14, GOLD, 5);
  box(10.5, -6.5, 14, 16.5, 3, 15, WHITE, 6);
  // 正座した脚と胴
  ball(-6, -5, 6, 11, 5.5, 5, INDIGO, 7);
  ball(-6, 5, 6, 11, 5.5, 5, INDIGO, 8);
  ball(-15, 3, 4, 3.4, 3.4, 3, WHITE, 9);
  cyl(-7, 0, 8, 26 + bob, 8.5, 6.6, (x, y, z) => {
    if (z < 12) return "#dcc48c";
    if (x > -4 && Math.abs(Math.abs(y) - (z - 14) * 0.34) < 0.9) return WHITE;
    return INDIGO;
  }, 10);
  // 頭
  const hz = 34 + bob;
  ball(-5, 0, hz, 9, 9, 9, (x, y, z) => {
    const fx = x + 5, fz = z - hz;
    if (fz > 4.5 || (fx < -0.5 && fz > -5) || fx < -4) return HAIR;
    return SKIN;
  }, 11);
  cyl(-5, 0, hz + 3, hz + 5.6, 8.9, 7.8, WHITE, 12);
  rod([-13, -3, hz + 3], [-18, -6, hz + 1 + Math.sin(p * TAU)], 1.3, WHITE, 13);
  rod([-13, -2, hz + 3], [-17, -1, hz - 2 + Math.sin(p * TAU + 1)], 1.3, WHITE, 13);
  ball(-5, 0, hz + 8, 4, 4, 3, HAIR, 14);
  ball(-6, 0, hz + 11.5, 2.2, 2.2, 2.2, HAIR, 24);
  // 顔
  for (const [dx, dy] of [[8.2, -1.2], [5.4, 6.2]]) {
    const s = scr([-5 + dx, dy, hz - 0.5]);
    dot(s[0], s[1], "#2a1520"); dot(s[0], s[1] + 1, "#2a1520");
  }
  const mouth = scr([2.6, 3.6, hz - 4.6]);
  dot(mouth[0], mouth[1], "#a8434a"); dot(mouth[0] + 1, mouth[1], "#a8434a");
  const cheek = scr([0.6, 7.6, hz - 2.8]);
  dot(cheek[0], cheek[1], "#ee8a80"); dot(cheek[0] + 1, cheek[1], "#ee8a80");
  // 押さえる手と振る腕
  rod([-6, -7, 22], [2, -9, 17], 2.4, INDIGO, 15);
  rod([2, -9, 17], [9, -7, 16], 1.8, SKIN, 16);
  ball(9.5, -6.5, 16, 2.4, 2.4, 2, SKIN, 16);
  const ang = -0.15 + u * 1.75;
  const hand = [3 + Math.cos(ang) * 3 - u * 4, 11 + u * 6, 19 + u * 11];
  rod([-6, 7.5, 22 + bob], [-2, 12 + u * 2, 18 + u * 6], 2.5, INDIGO, 17);
  rod([-2, 12 + u * 2, 18 + u * 6], hand, 1.9, SKIN, 18);
  const head = [hand[0] + Math.cos(ang) * 12, hand[1] - 9 * (1 - u), hand[2] + Math.sin(ang) * 12];
  rod(hand, head, 1.3, WOOD, 19);
  ball(hand[0], hand[1], hand[2], 2.6, 2.6, 2.6, SKIN, 20);
  cyl(head[0], head[1], head[2] - 4, head[2] + 4, 4.6, 4.6, (x, y, z) => Math.abs(z - head[2]) > 2.6 ? "#5c3422" : WOOD, 21);
  if (hit) {
    const v = (p - 0.72) / 0.28;
    for (let k = 0; k < 9; k++) {
      const a = -0.9 + k * 0.62, r = 5 + v * 12;
      const q = [15 + Math.cos(a) * r, Math.sin(a) * r, 16 + Math.sin(v * Math.PI) * (5 + (k % 3) * 4)];
      spark(q, v < 0.55 && k % 3 === 0 ? 2 : v < 0.75 ? 1 : 0, k % 2 ? "#fff6a6" : "#ffffff", "#eab82a");
    }
  } else if (p < 0.2) spark([21, 2, 18], 1, "#fff6a6", "#eab82a");
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return char_gold_leaf_beater_iso;
},
function(){
const chalk_flint_band_cliff_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 24;
const K = 1; // 立体の縮尺
const CHALK = ["#9397b0", "#bcbfd0", "#dddee6", "#f2f1ee", "#ffffff"];
const FLINT = ["#181822", "#282a37", "#40434f", "#5c606e", "#878c9a"];
const GRASS = ["#23552e", "#307534", "#479a39", "#6cbc42", "#a2dc58"];
const SEA = ["#1a4a7c", "#21669c", "#2b86bc", "#46acd4", "#86d8ea"];
const SAND = ["#8c7258", "#b09474", "#d0b68e", "#e8d2a6", "#f8e8c0"];
function scene(p) {
  box(-18, -16, 0, 19, 16, 4, (x, y, z, nx, ny, nz) => {
    const shore = Math.max(x - 8, y - 6);
    if (nz > 0.7) {
      if (shore < 0) return SAND;
      const surf = shore - 1.8 - 1.2 * Math.sin((x - y) * 0.35 + p * TAU);
      if (surf < 0) return "#f2fdff";
      if (Math.sin((x + y) * 0.55 - p * TAU * 2) > 0.86) return "#86d8ea";
      return SEA;
    }
    if (shore < 0) return SAND;
    return z > 3 ? SEA : ["#123456", "#163f68", "#1a4a7c", "#21669c", "#2b86bc"];
  }, 2);
  const rough = (x, y, z) => Math.sin(x * 0.75 + Math.sin(z * 0.21) * 1.4) * 0.9 + Math.sin(y * 0.83 + z * 0.09) * 0.8;
  const cliff = (x, y, z) => {
    const lean = (z - 4) * 0.09;
    return Math.max(x - (7 - lean + rough(0, y, z) * 1.1), y - (5 - lean + rough(x, 0, z) * 1.1), -17 - x, -15 - y, z - 34, 3 - z);
  };
  solid(cliff, -18, -16, 3, 11, 9, 35, (x, y, z, nx, ny, nz) => {
    const s = x - y;
    if (z > 33) return GRASS;
    if (Math.abs(z - 11.5 - Math.sin(s * 0.2)) < 0.55 || Math.abs(z - 28 + Math.sin(s * 0.16)) < 0.55) return "#c3c4d2";
    const crack = Math.sin(s * 0.62 + Math.sin(z * 0.27) * 2.2);
    if (crack > 0.965) return "#aeb1c6";
    return CHALK;
  }, 3);
  // 火打石の帯
  for (let k = 0; k < 6; k++) {
    const z = 19 + Math.sin(k * 2.3) * 0.9;
    const x = -13.5 + k * 3.7, y = -11.5 + k * 3.1;
    const lean = (z - 4) * 0.09;
    const rx = 1.9 + (k % 3) * 0.35;
    ball(x, 5 - lean + rough(x, 0, z) * 1.1, z, rx, 1.5, 1.8, FLINT, 30 + k);
    if (y < 3) ball(7 - lean + rough(0, y, z) * 1.1, y, z, 1.5, rx * 0.85, 1.8, FLINT, 40 + k);
  }
  // 崖上の芝草
  box(-17.5, -15.5, 33, 5, 3, 36, (x, y, z, nx, ny, nz) => nz > 0.7 && ((Math.floor(x / 3) + Math.floor(y / 3)) & 1) ? ["#2c6630", "#3c8836", "#58ac3c", "#80c846", "#b2e260"] : GRASS, 4);
  for (let k = 0; k < 17; k++) {
    const x = k < 10 ? -15.5 + k * 2.2 : 4.2, y = k < 10 ? 2.4 : -13 + (k - 10) * 2.3;
    const wind = Math.sin(p * TAU + k * 0.55) * 2.2;
    wire([x, y, 35], [x + wind * 0.7, y - wind * 0.7, 39 + (k % 3)], k % 2 ? "#6cbc42" : "#479a39");
    if (k % 4 === 1) wire([x - 4, y - 4, 35], [x - 4 + wind * 0.5, y - 4 - wind * 0.5, 40], "#a2dc58");
  }
  for (const [x, y, r] of [[-11, 11, 2.6], [1, 10, 1.7], [12, -9, 1.8], [11, 2, 1.6]]) ball(x, y, 4.5, r, r, r * 0.7, r > 2 ? CHALK : FLINT);
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return chalk_flint_band_cliff_iso;
},
function(){
const bg_clockmaker_attic_window_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 48;
const K = 0.8; // 立体の縮尺
const BRICK = ["#46242c", "#653234", "#87463c", "#a55c46", "#c47856"];
const WOOD = ["#3f241f", "#5d362a", "#7e4c33", "#a0663e", "#bf854e"];
const BRASS = ["#5e3a1c", "#8c5e22", "#ba872c", "#e2b33e", "#ffe080"];
const BRONZE = ["#4a2a1e", "#6e4022", "#965c28", "#bd8034", "#dda850"];
function scene(p) {
  const R = 16.5, cz = 25;
  const turn = p * TAU;
  // 窓の外の夕景
  face([0, -3, cz], [1, 0, 0], [0, 0, 1], -25, 23, -25, 23, (a0, b0) => {
    const a = a0 + 4, b = b0 + 4;
    const s1 = [-8, -5, -9, -3, -7, -10, -4, -8, -6, -9, -3, -7, -5, -8];
    const far = s1[((Math.floor((a + 40) / 4)) % s1.length)];
    const col5 = Math.floor((a + 43) / 6);
    const near = -9 + (col5 % 3) * 1.6 - Math.abs(((a + 43) % 6) - 3) * 0.9;
    if (b < near) {
      if (((Math.floor(a + 40) % 6) === 2) && Math.abs(b - near + 3) < 0.9) return "#ffd45a";
      return b > near - 1.2 ? "#8a3550" : "#3c1d40";
    }
    if (b < far) return b > far - 1 ? "#b4506a" : "#7a3466";
    if (Math.hypot(a - 5, b + 1) < 4.2) return "#fff0b0";
    for (const [y0, x0, w, sp] of [[7, -6, 8, 1], [1, 12, 6, 2], [11, 14, 5, 1]]) {
      const x = ((a - x0 - p * 40 * sp + 2000) % 40) - 20;
      if (Math.abs(b - y0) < 1.8 && Math.abs(x) < w - Math.abs(b - y0) * 2) return b > y0 ? "#ffc4a0" : "#d8688a";
    }
    return b > 10 ? "#6a4a92" : b > 5 ? "#a8588e" : b > 0 ? "#e26c70" : b > -5 ? "#f6925a" : "#ffbc5c";
  }, 2);
  // 壁と丸窓の穴
  for (let k = 0; k <= 3; k++) {
    face([0, -2 + k, cz], [1, 0, 0], [0, 0, 1], -22, 22, -25, 19, (a, b) => {
      const r = Math.hypot(a, b);
      if (r < R) return null;
      if (r < R + 2.6) return k < 3 ? "#5e3a1c" : (b - a > 0 ? "#e2b33e" : "#ba872c");
      if (k < 3) return "#2e1822";
      const row = Math.floor((b + 30) / 3.4);
      if (((b + 30) % 3.4) < 0.9 || ((a + 40 + (row & 1) * 4) % 8) < 0.9) return "#54303a";
      return (row * 3 + Math.floor((a + 40 + (row & 1) * 4) / 8)) % 4 === 0 ? "#a55c46" : "#87463c";
    }, 3);
  }
  box(-23, -3.5, 43, 23, 3, 46.5, WOOD, 4);
  box(-23, -3.5, 0, -19.5, 3, 43, WOOD, 5);
  // 透かし文字盤
  face([0, 1.8, cz], [1, 0, 0], [0, 0, 1], -R, R, -R, R, (a, b) => {
    const r = Math.hypot(a, b), an = Math.atan2(b, a);
    if (r > R) return null;
    if (r > R - 1.3) return "#3a2430";
    if (Math.abs(r - 11.4) < 0.6) return "#3a2430";
    const q = an / TAU * 12;
    if (r > 11.4 && Math.abs(q - Math.round(q)) * r < (Math.round(q) % 3 === 0 ? 2 : 1)) return "#3a2430";
    return null;
  }, 6);
  const hand = (ang, len, w) => {
    face([0, 2.6, cz], [Math.cos(ang), 0, Math.sin(ang)], [-Math.sin(ang), 0, Math.cos(ang)], -3, len, -w, w, (a, b) => Math.abs(b) < w * (1 - a / len * 0.6) ? "#2c1a28" : null, 7);
  };
  hand(Math.PI / 2 - turn, 13, 1.3);
  hand(Math.PI * 0.86 - turn / 12, 9, 1.8);
  ball(0, 3, cz, 2, 2, 2, BRASS, 8);
  // 床板
  box(-23, -3.5, -4, 23, 13, 0, (x, y, z, nx, ny, nz) => (nz > 0.7 && ((y + 40) % 5) < 1) || (nz > 0.7 && ((x + Math.floor((y + 40) / 5) * 9 + 60) % 17) < 1) ? "#5d362a" : WOOD, 9);
  const gear = (o, U, V, r, teeth, spin, ramp, id) => {
    const W = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
    const sign = W[0] + W[1] + W[2] < 0 ? -1 : 1;
    for (let k = 0; k <= 2; k++) {
      const c = [o[0] + W[0] * sign * k, o[1] + W[1] * sign * k, o[2] + W[2] * sign * k];
      face(c, U, V, -r, r, -r, r, (a, b) => {
        const d = Math.hypot(a, b), an = Math.atan2(b, a) - spin;
        if (d > (Math.cos(an * teeth) > 0 ? r : r - 2)) return null;
        if (k < 2) return ramp[1];
        if (d < 1.6) return ramp[0];
        if (d < 3.2) return ramp[4];
        if (d < r - 3.8 && Math.cos(an * 4) < 0.55) return null;
        return d > r - 2.6 ? ramp[3] : ramp[2];
      }, id);
    }
  };
  gear([17, 5, 9], [1, 0, 0], [0, 0, 1], 9.5, 10, turn / 5, BRASS, 10);
  gear([-13, 7, 5], [1, 0, 0], [0, 0, 1], 7, 8, -turn / 4, BRONZE, 11);
  gear([4, 6, 1], [1, 0, 0], [0, 1, 0], 6, 8, turn / 4, BRONZE, 12);
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return bg_clockmaker_attic_window_iso;
}
]);
