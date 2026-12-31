window.pixelBatch("8291-iso",[
function(){
const fortune_teller_automaton_iso = (() => {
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
const N = 36;
const K = 0.77; // 立体の縮尺
const RED = ["#54142a", "#7e2033", "#ad2f3b", "#d24a44", "#ee7658"];
const GOLD = ["#71421e", "#a46e22", "#d29e2e", "#f2c848", "#ffee9a"];
const PURPLE = ["#2e1650", "#462272", "#63329a", "#854ac0", "#ac72de"];
const SKIN = ["#8e4c3c", "#bb7052", "#e09a70", "#f6c090", "#ffdcb0"];
const VELVET = ["#1c0e22", "#2c1430", "#40193c", "#58224a", "#6e2c56"];
function scene(p) {
  const nod = Math.max(0, Math.sin(p * TAU * 2 - 0.4));
  const glow = 0.5 - 0.5 * Math.cos(p * TAU * 2);
  box(-15, -13, 0, 15, 13, 3, GOLD, 2);
  box(-13.5, -11.5, 3, 13.5, 11.5, 18, (x, y, z, nx, ny, nz) => {
    const a = ny > 0.7 ? x : y;
    if (nz < 0.7 && (Math.abs(a) > (ny > 0.7 ? 11.6 : 9.6) || z < 4.4 || z > 16.6)) return GOLD;
    if (nx > 0.7 && Math.abs(Math.abs(y) + Math.abs(z - 10.5) * 1.1 - 5.5) < 0.8) return GOLD;
    return RED;
  }, 3);
  // 札の出口と覗く札
  const slide = 2 + glow * 4;
  box(-7, 11.5, 9.5, 7, 12.3, 12, "#231020", 4);
  face([0, 12.6, 10.5], [1, 0, 0], [0, slide, -slide * 0.9], -4.5, 4.5, 0, 1, (a, b) => Math.abs(a) > 3.6 || b > 0.85 ? "#c9a45e" : Math.abs(a) + Math.abs(b - 0.5) * 6 < 1.8 ? "#d24a44" : "#fff6da", 5);
  box(-15, -13, 18, 15, 13, 20.5, GOLD, 6);
  // ガラス箱の奥壁と柱
  box(-13, -11, 20.5, -12, 11, 54, (x, y, z) => ((Math.floor(y / 3) + Math.floor(z / 4)) & 1) ? VELVET : ["#27102a", "#3a1838", "#521f46", "#6a2a54", "#823660"], 7);
  box(-12, -11, 20.5, 13, -10, 54, VELVET, 8);
  for (const [x, y] of [[-12.5, -10.5], [-12.5, 10.5], [12.5, -10.5], [12.5, 10.5]]) rod([x, y, 20], [x, y, 54], x > 0 && y > 0 ? 0.8 : 1.2, GOLD, 9);
  // 人形（正面の柱を避けて左手前へ寄せる）
  const ox = -1, oy = 4;
  cyl(-3 + ox, -1 + oy, 20.5, 31, 7.5, 3.8, (x, y, z) => Math.abs(y + 1 - oy - (31 - z) * 0.05) < 1.1 && x > ox ? GOLD : PURPLE, 10);
  const hx = -1 + ox + nod * 2.2, hz = 35.5 - nod * 1.8;
  ball(hx, -1 + oy, hz, 4.8, 4.8, 4.8, SKIN, 11);
  ball(hx - 0.8, -1 + oy, hz + 3.8, 5.8, 5.8, 3.6, (x, y, z) => (Math.floor((x + y) * 0.45 + z * 0.9) & 1) ? PURPLE : ["#3a1a66", "#57288c", "#7a3cb4", "#a05cd6", "#c88cf0"], 12);
  ball(hx + 4.4, -0.5 + oy, hz + 3.2, 1.4, 1.4, 1.4, "#5ae8f0", 13);
  rod([hx - 1, -1 + oy, hz + 7], [hx - 2.5, -2 + oy, hz + 9.5], 0.9, GOLD, 13);
  for (const [dx, dy] of [[4.6, -1.2], [2.6, 3.9]]) {
    const s = scr([hx + dx, -1 + oy + dy, hz]);
    dot(s[0], s[1], "#2a1024"); if (nod < 0.5) dot(s[0], s[1] - 1, "#2a1024");
  }
  const m = scr([hx + 4.2, 1.4 + oy, hz - 2.8]);
  dot(m[0], m[1], "#8a3444"); dot(m[0] + 1, m[1], "#8a3444");
  // 水晶玉と手
  cyl(7 + ox, 1 + oy, 20.5, 23.5, 4.4, 3, GOLD, 14);
  ball(7 + ox, 1 + oy, 27, 4.6, 4.6, 4.6, (x, y, z, nx, ny, nz, l) => {
    if (l > 0.9) return "#ffffff";
    if (glow > 0.65) return l > 0.5 ? "#d4fbff" : l > 0.1 ? "#6ee0ff" : "#2c9ce6";
    if (glow > 0.3) return l > 0.5 ? "#9ce8ff" : l > 0.1 ? "#3eaee8" : "#2266c0";
    return l > 0.5 ? "#62b4e4" : l > 0.1 ? "#2c74bc" : "#1c4288";
  }, 15);
  const wave = Math.sin(p * TAU * 2) * 1.2;
  for (const side of [-1, 1]) {
    const hand = [6 + ox + side * wave * 0.4, 1 + oy + side * 6.4, 29 + side * wave * 0.5];
    rod([-2 + ox, -1 + oy + side * 4, 29], [2 + ox, 1 + oy + side * 7, 26], 1.8, PURPLE, 16 + side);
    rod([2 + ox, 1 + oy + side * 7, 26], hand, 1.2, SKIN, 19 + side);
    ball(hand[0], hand[1], hand[2], 1.6, 1.6, 1.3, SKIN, 19 + side);
  }
  // 屋根
  box(-14.5, -12.5, 54, 14.5, 12.5, 57, GOLD, 24);
  convex([[0.55, 0, 0.83, 56.5], [-0.55, 0, 0.83, 56.5], [0, 0.6, 0.8, 54.5], [0, -0.6, 0.8, 54.5], [0, 0, -1, -57], [0, 0, 1, 64]], corners(-14, -12, 57, 14, 12, 64), RED, 25);
  ball(0, 0, 65, 2.2, 2.2, 2.2, GOLD, 26);
  // ガラスの反射
  for (const [x, z, n] of [[-9, 34, 7], [-6, 36, 4], [6, 33, 5]]) {
    for (let k = 0; k < n; k++) {
      const s = scr([x, 11, z]);
      dot(s[0] + k, s[1] - k, "#cfeaff");
    }
  }
  if (glow > 0.7) {
    spark([10, 3, 34], 1, "#ffffff", "#7ae4ff");
    spark([7, 9, 24], glow > 0.92 ? 2 : 1, "#ffffff", "#7ae4ff");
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
return fortune_teller_automaton_iso;
},
function(){
const electric_glove_dryer_twin_iso = (() => {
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
const K = 0.82; // 立体の縮尺
const SHELL = ["#777c9e", "#a0a6c2", "#c9cee0", "#e8ebf4", "#ffffff"];
const BLUE = ["#1c2a6c", "#27459e", "#3469cc", "#4d94ea", "#86c6fa"];
const RED = ["#64152e", "#952438", "#c83842", "#e8584e", "#fb8a70"];
const TEAL = ["#0f4a4e", "#17706a", "#219a84", "#3cc29c", "#82e6bc"];
const CREAM = ["#8e7c86", "#bbaaa6", "#e0d2bc", "#f6ecd4", "#ffffff"];
function scene(p) {
  prism([[-15, -19], [15, -19], [19, -15], [19, 15], [15, 19], [-15, 19], [-19, 15], [-19, -15]], 0, 3, ["#3e4364", "#585f82", "#7a82a2", "#9ea6c0", "#c4cbdc"], 2);
  prism([[-14, -18], [14, -18], [18, -14], [18, 14], [14, 18], [-14, 18], [-18, 14], [-18, -14]], 3, 9, SHELL, 3);
  // 前面の通気口と電源灯
  for (let k = -2; k <= 2; k++) box(k * 3.4 - 0.8, 17.6, 4.5, k * 3.4 + 0.8, 18.2, 7.5, "#4a5076", 4);
  ball(18, 6, 6, 1.6, 1.6, 1.6, Math.floor(p * 4) & 1 ? "#ffcf4a" : "#ff7a3a", 5);
  const glove = (x, y, z, ramp, side, ph) => {
    const id = 40 + Math.round(x * 3 + y);
    const sway = Math.sin(p * TAU + ph);
    const at = (a, h) => [x + a * 0.707 + sway * h * 0.09 * 0.707, y - a * 0.707 - sway * h * 0.09 * 0.707, z + h];
    cyl(x, y, z - 1, z + 4.5, 4.3, 4.6, (px, py, pz) => (Math.floor(Math.atan2(py - y, px - x) * 4.2) & 1) ? CREAM : ramp, id);
    for (let h = 5; h <= 11; h += 1.5) {
      ball(...at(-1.4, h), 3.6, 3.6, 3, (px, py, pz) => Math.abs(pz - z - 8.5) < 1.1 ? CREAM : ramp, id);
      ball(...at(1.4, h), 3.6, 3.6, 3, (px, py, pz) => Math.abs(pz - z - 8.5) < 1.1 ? CREAM : ramp, id);
    }
    [-4.5, -1.5, 1.5, 4.5].forEach((a, i) => {
      const tip = [15.5, 18.5, 19.5, 16.5][side > 0 ? i : 3 - i];
      rod(at(a, 11), at(a * 1.14, tip), 1.15, ramp, id + 1 + (i & 1));
    });
    rod(at(side * 3.5, 6.5), at(side * 8.2, 11.5), 1.5, ramp, id + 3);
  };
  const posts = [[-10, -10, 26, TEAL, -1, 0], [-11, 10, 19, RED, -1, 1.6], [10, -11, 19, RED, 1, 3.1], [11, 11, 12, TEAL, 1, 4.7]];
  posts.forEach(([x, y, h, ramp, side, ph], k) => {
    cyl(x, y, 9, 10.5, 4.6, 4.2, SHELL, 10 + k);
    cyl(x, y, 10.5, 9 + h * 0.5, 3, 3, BLUE, 14 + k);
    cyl(x, y, 9 + h * 0.5, 10.5 + h * 0.5, 3.4, 3.4, "#9ed2fa", 18 + k);
    cyl(x, y, 10.5 + h * 0.5, 9 + h, 2.4, 2.4, BLUE, 22 + k);
    glove(x, y, 10 + h, ramp, side, ph);
  });
  // 温風の筋
  posts.forEach(([x, y, h], k) => {
    for (let n = 0; n < 2; n++) {
      const u = (p * 2 + n * 0.5 + k * 0.27) % 1;
      const side = n ? 1 : -1;
      for (let j = 0; j < 5; j++) {
        const s = scr([x + side * 5.2, y - side * 5.2, 9 + h + u * 9 + j]);
        dot(s[0] + Math.round(Math.sin((j + u * 8) * 0.9) * 1.2), s[1], j > 2 ? "#ffc46a" : "#ff8a4a");
      }
    }
  });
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
return electric_glove_dryer_twin_iso;
},
function(){
const brass_desk_calendar_flip_iso = (() => {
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
const K = 0.86; // 立体の縮尺
const WOOD = ["#2e1618", "#48241e", "#663426", "#874a30", "#aa6840"];
const BRASS = ["#71431e", "#a26c22", "#d09c30", "#f0c648", "#ffee98"];
function scene(p) {
  box(-18, -14, 0, 18, 14, 3, WOOD, 2);
  box(-16, -12, 3, 16, 12, 8, (x, y, z, nx, ny, nz) => (ny > 0.7 && Math.abs(x) < 8 && z > 4 && z < 7) ? (Math.abs(x) > 7 || z > 6 || z < 5 ? "#8a5a22" : BRASS) : WOOD, 3);
  const H = 34, L = 21;
  const card = (theta, red, id, lift) => {
    const down = [0, Math.sin(theta), -Math.cos(theta)];
    face([0, down[1] * lift, H + down[2] * lift], [1, 0, 0], down, -10, 10, 1, L, (a, b) => {
      if (Math.abs(a) > 9.1 || b > L - 0.9 || b < 1.9) return red ? "#7e1e32" : "#9a92a0";
      if (b < 4.5 && Math.abs(Math.abs(a) - 5.5) < 1.3) return "#4a2a26";
      if (red) {
        const d = Math.hypot(a, b - 13);
        if (d < 3 || Math.abs(d - 5.4) < 0.9) return "#fff4e0";
        return ["#8c1f31", "#ae2c38", "#d03c3e", "#e65248", "#f87660"];
      }
      if (Math.abs(a) + Math.abs(b - 12) < 5.5) return "#d8404a";
      if (Math.abs(b - 19) < 0.8 && Math.abs(a) < 6) return "#6a6478";
      return ["#b0a8b0", "#cfc7c4", "#e8e0d4", "#fbf4e4", "#ffffff"];
    }, id);
  };
  // 前後に重なる札の束
  for (let k = 3; k >= 1; k--) {
    card(0.4 - k * 0.035, k % 2 === 0, 10 + k, 0);
    card(-0.4 + k * 0.035, k % 2 === 1, 20 + k, 0);
  }
  const half = p < 0.5 ? 0 : 1;
  const u = (p * 2) % 1;
  const t = u < 0.2 ? 0 : u > 0.85 ? 1 : (u - 0.2) / 0.65;
  const e = t * t * (3 - 2 * t);
  const movingRed = half === 0;
  card(0.4, !movingRed, 30, 0);
  card(-0.4, half === 0 ? false : true, 31, 0);
  card(0.43 + e * (TAU - 0.86), movingRed, 32, 0.4);
  // 二本の真鍮アーチ輪
  for (const x of [-5.5, 5.5]) {
    const id = x < 0 ? 40 : 41;
    let prev = [x, 8, 8];
    for (let k = 0; k <= 16; k++) {
      const a = k / 16 * Math.PI;
      const q = [x, Math.cos(a) * 4.5, H - 1 + Math.sin(a) * 5];
      if (k === 0) rod(prev, q, 0.9, BRASS, id);
      else rod(prev, q, 1.1, BRASS, id);
      prev = q;
    }
    rod(prev, [x, -8, 8], 0.9, BRASS, id);
  }
  for (const x of [-12.5, 12.5]) {
    rod([x, 0, 8], [x, 0, H], 1.2, BRASS, 42);
    ball(x, 0, H + 1.5, 2.2, 2.2, 2.2, BRASS, 43);
  }
  rod([-12.5, 0, H], [12.5, 0, H], 0.8, BRASS, 44);
  if (u > 0.82 || u < 0.08) spark([13, 4, H + 4], u > 0.9 ? 1 : 2, "#ffffff", "#ffe27a");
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
return brass_desk_calendar_flip_iso;
},
function(){
const curved_diner_banquette_iso = (() => {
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
const K = 0.88; // 立体の縮尺
const VINYL = ["#5c0f28", "#8c1a32", "#be2a3a", "#e24444", "#ff7462"];
const CHROME = ["#3c4260", "#656e8c", "#949eb6", "#c6cfde", "#f4f8ff"];
const DARK = ["#1f1626", "#30222f", "#45303c", "#5c424a", "#76585a"];
function scene(p) {
  const mid = -Math.PI * 0.75, span = 1.95;
  const gloss = -1.8 + p * 3.6;
  const rel = (x, y) => {
    let a = Math.atan2(y, x) - mid;
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a;
  };
  const arc = (r0, r1, z0, z1, round) => (x, y, z) => {
    const r = Math.sqrt(x * x + y * y);
    if (z > z1 || r < r0 || r > r1) return 1;
    const a = rel(x, y), c = (r0 + r1) / 2, hw = (r1 - r0) / 2;
    const dr = Math.max(Math.abs(r - c) - (hw - round), 0), dz = Math.max(z - (z1 - round), 0);
    return Math.max(Math.hypot(dr, dz) - round, z0 - z, (Math.abs(a) - span) * r);
  };
  const tuft = (ramp, seat) => (x, y, z, nx, ny, nz, l) => {
    const a = rel(x, y), r = Math.hypot(x, y);
    const q = (a + span) / (span * 2) * 11;
    const seam = Math.abs(q - Math.round(q)) * r * span * 2 / 11;
    if (seam < 0.6 && Math.round(q) > 0 && Math.round(q) < 11) return ["#3c0a1e", "#5c0f28", "#7a152e", "#981e34", "#b0283a"];
    if (Math.abs(a - gloss) < 0.09) return "#ffc8b8";
    if (Math.abs(a - gloss + 0.24) < 0.045) return "#ff9a86";
    if (!seat && Math.abs(z - 29) < 0.8) return "#ffa894";
    return ramp;
  };
  solid(arc(11, 23, 0, 4, 0.2), -27, -27, 0, 20, 20, 5, DARK, 2);
  solid(arc(10.5, 24, 4, 6, 0.3), -27, -27, 4, 20, 20, 7, CHROME, 3);
  solid(arc(10, 21, 6, 13, 3), -26, -26, 6, 18, 18, 14, tuft(VINYL, true), 4);
  solid(arc(19, 27, 6, 32, 3.6), -29, -29, 6, 22, 22, 33, tuft(VINYL, false), 5);
  // 両端の銀の縁取りと鋲
  for (const s of [-1, 1]) {
    const a = mid + s * span;
    rod([Math.cos(a) * 23, Math.sin(a) * 23, 6], [Math.cos(a) * 23, Math.sin(a) * 23, 29], 1, CHROME, 6 + s);
    ball(Math.cos(a) * 23, Math.sin(a) * 23, 31, 1.8, 1.8, 1.8, CHROME, 6 + s);
  }
  const f = Math.floor(p * 32);
  if (f >= 4 && f < 12) spark([-12, -19, 32], f < 8 ? 2 : 1, "#ffffff", "#ffc8b8");
  if (f >= 20 && f < 28) spark([14, -12, 10], f < 24 ? 2 : 1, "#ffffff", "#ffc8b8");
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
return curved_diner_banquette_iso;
},
function(){
const electronic_drum_octapad_iso = (() => {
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
const K = 0.77; // 立体の縮尺
const BODY = ["#14121f", "#201e2e", "#302e42", "#46445a", "#615f78"];
const RUBBER = ["#1a1a26", "#262634", "#343446", "#424258", "#54546c"];
const RIM = ["#122a78", "#1a44a8", "#2468d2", "#368eee", "#6cc0ff"];
const FLASH = ["#2486d8", "#3cb6f0", "#62dcfa", "#a6f4ff", "#ffffff"];
function scene(p) {
  const oct = R => Array.from({ length: 8 }, (_, k) => {
    const a = (k + 0.5) / 8 * TAU;
    return [Math.cos(a) * R, Math.sin(a) * R];
  });
  const hit = p < 0.5 ? Math.sin(Math.min(1, p / 0.22) * Math.PI / 2) * Math.max(0, 1 - Math.max(0, p - 0.22) / 0.28) : 0;
  const boing = p >= 0.5 && p < 0.75 ? Math.sin((p - 0.5) / 0.25 * Math.PI) * 0.7 : 0;
  const lit = hit > 0.45;
  prism(oct(27), 0, 5, BODY, 2);
  prism(oct(25.5), 5, 9, lit ? FLASH : RIM, 3);
  prism(oct(21), 9, 9.6, BODY, 4);
  const inside = (x, y, R) => {
    let m = -1e9;
    for (let k = 0; k < 8; k++) m = Math.max(m, x * Math.cos(k / 8 * TAU) + y * Math.sin(k / 8 * TAU) - R * 0.924);
    return m;
  };
  const top = (x, y) => 11.5 - (hit * 2.4 - boing * 2) * Math.max(0, 1 - (x * x + y * y) / 225);
  solid((x, y, z) => Math.max(inside(x, y, 19.5), z - top(x, y), 9 - z), -20, -20, 9, 20, 20, 15, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y);
    if (hit > 0.15 && Math.abs(r - (3 + p * 28)) < 0.8) return "#7ae4ff";
    if (Math.abs(r - 10) < 0.6) return hit > 0.3 ? "#368eee" : "#6c6c88";
    if (r < 1.8) return hit > 0.3 ? "#ffffff" : "#8a8aa6";
    if (inside(x, y, 17.6) > 0) return "#6a6a84";
    if (hit > 0.3 && r < 10 * hit) return ["#20305c", "#2a4478", "#385c98", "#4a7ab8", "#6a9cd8"];
    return ((Math.floor(x * 0.7 + 40) + Math.floor(y * 0.7 + 40)) & 1) ? RUBBER : ["#1e1e2a", "#2a2a3a", "#3a3a4c", "#4a4a60", "#5c5c74"];
  }, 5);
  // 隅の赤ランプ
  const red = p % 0.25 < 0.17;
  ball(21.3, -7.5, 9.8, 1.9, 1.9, 1.6, red ? "#ff4050" : "#a81c38", 6);
  const l = scr([21.3, -7.5, 11.5]);
  dot(l[0], l[1], red ? "#ffd8c8" : "#e8606a");
  // 叩いた瞬間の発光
  if (lit) {
    for (let k = 0; k < 8; k++) {
      const a = (k + 0.5) / 8 * TAU, d = 28 + (p < 0.2 ? 1 : 3);
      wire([Math.cos(a) * d, Math.sin(a) * d, 9], [Math.cos(a) * (d + 3), Math.sin(a) * (d + 3), 11], k % 2 ? "#3cb6f0" : "#62dcfa");
    }
    spark([0, 0, 16 + (p * 24)], 2, "#ffffff", "#62dcfa");
  }
  if (p > 0.2 && p < 0.5) {
    for (const [x, y] of [[-9, 4], [5, -9], [8, 7]]) spark([x, y, 13 + p * 26], p < 0.35 ? 1 : 0, "#a6f4ff", "#368eee");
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
return electronic_drum_octapad_iso;
},
function(){
const avalanche_beacon_check_iso = (() => {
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
const N = 36;
const K = 0.93; // 立体の縮尺
const SNOW = ["#7c87b4", "#a6b2d4", "#cdd7ec", "#ecf2fc", "#ffffff"];
const YELLOW = ["#8c5618", "#bc8416", "#e8b41e", "#ffd838", "#fff184"];
const BLACK = ["#15131e", "#211f2d", "#322f41", "#474458", "#605d74"];
const PINE = ["#123a34", "#1a5240", "#246c4a", "#388a56", "#64ac6a"];
function scene(p) {
  const arrive = p > 0.56 && p < 0.92;
  solid((x, y, z) => Math.max((Math.hypot(x / 21, y / 18, z / 6.5) - 1) * 6 + Math.sin(x * 0.5) * Math.sin(y * 0.6) * 0.35, -z), -22, -19, 0, 22, 19, 8, SNOW, 2);
  // 後ろの小さな針葉樹
  cyl(-12, -8, 3, 10, 1.6, 1.6, ["#3c241e", "#5a3628", "#784a32", "#976240", "#b47e52"], 3);
  [[8, 18, 8], [15, 25, 6.4], [22, 32, 4.8]].forEach(([a, b, r], k) => {
    cyl(-12, -8, a, b, r, 0.5, (x, y, z) => z < a + 2.2 && Math.sin(Math.atan2(y + 8, x + 12) * 7) > 0.2 ? SNOW : PINE, 4 + k);
  });
  // 黄と黒の点検ポール
  cyl(2, 2, 4, 8, 5.5, 4.5, BLACK, 10);
  cyl(2, 2, 8, 31, 3.3, 3.3, (x, y, z) => ((Math.floor((z + (x - y) * 0.55) / 4.4)) & 1) ? BLACK : YELLOW, 11);
  box(-7, -1, 31, 11, 6, 51, (x, y, z, nx, ny, nz) => {
    if (ny > 0.7) {
      const a = x - 2, b = z - 41;
      if (Math.abs(a) > 7.4 || Math.abs(b) > 8.4) return BLACK;
      // 発信器の電波マーク
      const q = Math.abs(a), v = Math.abs(b + 5);
      if (q < 1.2 && v < 1.2) return "#211f2d";
      if ((Math.abs(q - 3) < 0.55 && v < 1.6) || (Math.abs(q - 5) < 0.55 && v < 2.6)) return "#322f41";
      return YELLOW;
    }
    if (nx > 0.7) return Math.abs(y - 2.5) > 2.4 || Math.abs(z - 41) > 8.4 ? BLACK : YELLOW;
    return YELLOW;
  }, 12);
  box(-8, -2, 51, 12, 7, 53, BLACK, 13);
  ball(2, 2, 54.5, 5.5, 4, 3, SNOW, 14);
  // 緑の確認ランプ
  ball(2, 6.4, 44, 3.6, 2.4, 3.6, (x, y, z, nx, ny, nz, l) => {
    if (arrive) return l > 0.75 ? "#ffffff" : l > 0.3 ? "#9cffb0" : "#2ee066";
    return l > 0.85 ? "#b8f0c0" : l > 0.3 ? "#2c9c54" : "#17663e";
  }, 15);
  if (arrive) {
    const s = scr([2, 8.8, 44]);
    const far = p < 0.74 ? 7 : 6;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const m = dx && dy ? 4 : far;
      dot(s[0] + dx * m, s[1] + dy * m, "#5cf08a");
      dot(s[0] + dx * (m - 1), s[1] + dy * (m - 1), "#b8ffc8");
    }
  }
  // 左から届いてくる青い電波
  const lamp = scr([2, 8.8, 44]);
  for (let k = 0; k < 3; k++) {
    const u = p * 1.6 - k * 0.14;
    if (u > 0.95 || u < 0) continue;
    const dist = Math.round(25 - u * 17);
    const half = Math.round(8 - u * 3);
    for (let j = -half; j <= half; j++) {
      const x = lamp[0] - dist + Math.round((j * j) / (half * 1.6));
      dot(x, lamp[1] + j, k === 1 ? "#62c8ff" : "#2a82e8");
      dot(x + 1, lamp[1] + j, "#2a82e8");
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
return avalanche_beacon_check_iso;
},
function(){
const barlow_copper_wheel_iso = (() => {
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
const RED = ["#5c1228", "#8c2034", "#bc303a", "#e24c44", "#fc7c60"];
const BLUE = ["#182462", "#22408e", "#2e62bc", "#428ade", "#7abcf4"];
const COPPER = ["#5e2a20", "#8c4228", "#bc6232", "#e28a48", "#ffbe7c"];
const STEEL = ["#444a66", "#6a718e", "#99a2ba", "#c8d2e2", "#f4f8ff"];
const WOOD = ["#3a2020", "#573024", "#77442c", "#985e38", "#bc7e4a"];
const BRASS = ["#71431e", "#a26c22", "#d09c30", "#f0c648", "#ffee98"];
function scene(p) {
  const turn = p * TAU / 4;
  const cz = 28, R = 17;
  box(-25, -15, 0, 22, 17, 4, WOOD, 2);
  // U字磁石
  box(-21, -12, 4, -13, 13, 11, (x, y) => y > 0.5 ? RED : y < -0.5 ? BLUE : STEEL, 3);
  box(-13, 6, 4, 13, 13, 11, (x) => x > 8.5 ? STEEL : RED, 4);
  box(-13, -12, 4, 13, -5, 11, (x) => x > 8.5 ? STEEL : BLUE, 5);
  // 後ろの支柱と軸
  box(-2.5, -9.5, 11, 2.5, -5.5, cz + 3, BRASS, 6);
  // 水銀の皿
  cyl(0, 0.5, 4, 10, 4.6, 5.4, (x, y, z, nx, ny, nz) => {
    if (nz > 0.7) {
      const r = Math.hypot(x, y - 0.5);
      if (r > 4.4) return "#3c4260";
      return Math.abs(r - 1.2 - (p * 4 % 1) * 3) < 0.55 ? "#ffffff" : x < 0 ? "#c8d2e2" : "#99a2ba";
    }
    return ["#343a54", "#4a506c", "#656c88", "#848ca6", "#aab2c8"];
  }, 7);
  // 銅の歯車
  for (let k = 0; k <= 3; k++) {
    face([0, -1.5 + k, cz], [1, 0, 0], [0, 0, 1], -R - 1, R + 1, -R - 1, R + 1, (a, b) => {
      const r = Math.hypot(a, b), an = Math.atan2(b, a) - turn;
      const tooth = ((an / TAU * 12) % 1 + 1) % 1;
      if (r > R - 3.6 + 3.8 * (1 - Math.abs(tooth - 0.5) * 2)) return null;
      const spoke = Math.cos(an * 4);
      if (r > 5 && r < R - 6 && spoke < 0.72) return null;
      if (k < 3) return "#7a3826";
      if (r < 2) return "#ffee98";
      if (r < 4) return "#8c4228";
      if (Math.abs(r - (R - 4.8)) < 0.6) return "#ffbe7c";
      return (b - a > 6) ? "#f29c56" : (a - b > 8) ? "#b45c30" : "#da7e42";
    }, 8);
  }
  rod([0, -6, cz], [0, 3.5, cz], 1.4, STEEL, 9);
  ball(0, 4, cz, 2.2, 2.2, 2.2, BRASS, 10);
  // 端子と導線
  for (const [x, y] of [[17, -9], [17, 9]]) {
    cyl(x, y, 4, 8, 2.6, 2.6, BRASS, 11 + (y > 0 ? 1 : 0));
    ball(x, y, 9, 1.8, 1.8, 1.8, y > 0 ? RED : BLUE, 13);
  }
  let prev = [17, 9, 8];
  for (let k = 1; k <= 14; k++) {
    const u = k / 14;
    const q = [17 - u * 12.5, 9 - u * 7 + Math.sin(u * Math.PI) * 3, 8 - u * 1 + Math.sin(u * Math.PI) * 6];
    wire(prev, q, "#e24c44");
    prev = q;
  }
  prev = [17, -9, 8];
  for (let k = 1; k <= 18; k++) {
    const u = k / 18;
    const q = [17 - u * 16, -9 + u * 1.5, 8 + u * u * (cz - 8) + Math.sin(u * Math.PI) * -2];
    wire(prev, q, "#2a2438");
    prev = q;
  }
  // 接点の蒼い火花
  const f = Math.floor(p * 24);
  if (f % 4 < 2) {
    const s = scr([1, 4, 12]);
    const dir = f % 8 < 4 ? 1 : -1;
    for (const [dx, dy, c] of [[0, 0, "#ffffff"], [1, -1, "#aef4ff"], [2, -1, "#3cc8ff"], [3, -2, "#3cc8ff"], [-1, -1, "#aef4ff"], [-2, -2, "#3cc8ff"], [0, -2, "#aef4ff"], [1, -3, "#3cc8ff"], [-3, 0, "#3cc8ff"], [3, 1, "#3cc8ff"]]) dot(s[0] + dx * dir, s[1] + dy, c);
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
return barlow_copper_wheel_iso;
},
function(){
const medical_dermoscope_loupe_iso = (() => {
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
const K = 0.79; // 立体の縮尺
const GRIP = ["#14121e", "#22202f", "#343246", "#4c4a62", "#6c6a84"];
const HEAD = ["#2a2c42", "#40445e", "#5c627e", "#8088a2", "#aeb6cc"];
const STEEL = ["#444a66", "#6a718e", "#99a2ba", "#c8d2e2", "#f4f8ff"];
const norm = v => { const L = Math.hypot(...v); return [v[0] / L, v[1] / L, v[2] / L]; };
function scene(p) {
  const F = norm([0.52, 0.74, 0.43]);
  const k = F[2], V = norm([-F[0] * k, -F[1] * k, 1 - F[2] * k]);
  const U = [V[1] * F[2] - V[2] * F[1], V[2] * F[0] - V[0] * F[2], V[0] * F[1] - V[1] * F[0]];
  const at = (a, b, d) => [U[0] * a + V[0] * b + F[0] * d, U[1] * a + V[1] * b + F[1] * d, 36 + U[2] * a + V[2] * b + F[2] * d];
  // 握り手
  rod(at(0, -17, -1), at(0, -22, -1), 3.4, STEEL, 3);
  rod(at(0, -24, -1), at(0, -44, -1), 5, (x, y, z) => {
    const s = x * V[0] + y * V[1] + (z - 36) * V[2];
    if (s < -31 && s > -41 && ((s % 2.6) + 2.6) % 2.6 < 0.9) return ["#08070e", "#14121e", "#22202f", "#2e2c40", "#44425a"];
    if (s > -28.5 && s < -27) return STEEL;
    return GRIP;
  }, 4);
  ball(...at(2.5, -28.5, 3.4), 1.6, 1.6, 1.6, "#4cf0c0", 5);
  // 観察ヘッドの厚み
  for (let d = -5; d <= 1; d++) {
    face(at(0, 0, d), U, V, -19, 19, -19, 19, (a, b) => {
      const r = Math.hypot(a, b);
      if (r > 18.5) return null;
      return d < -3 ? "#22202f" : Math.abs(d + 2) < 0.5 ? "#8088a2" : "#40445e";
    }, 6);
  }
  const step = Math.floor(p * 16) % 8;
  face(at(0, 0, 2), U, V, -19, 19, -19, 19, (a, b) => {
    const r = Math.hypot(a, b), an = Math.atan2(b, a);
    if (r > 18.5) return null;
    if (r > 16.8) return b > a ? "#aeb6cc" : "#5c627e";
    if (r > 12) {
      const q = ((an / TAU * 8) + 8) % 8, idx = Math.floor(q);
      const d = Math.hypot((q - idx - 0.5) * TAU / 8 * 14.4, r - 14.4);
      const lag = (step - idx + 8) % 8;
      if (d < 2.1) return lag === 0 ? "#ffffff" : lag < 3 ? "#e8fbff" : "#7a86a4";
      if (d < 3.1 && lag === 0) return "#9ce8ff";
      return "#262438";
    }
    if (r > 10.6) return b > a ? "#f4f8ff" : "#6a718e";
    // 拡大された肌のきめとほくろ
    const mole = Math.hypot((a - 0.6) * 1.05, b + 0.4) - 3.6 - Math.sin(an * 3) * 0.6;
    if (b - a > 9.5 && r < 9.6) return "#ffffff";
    if (b - a > 6.3 && b - a < 7.6 && r < 9.4) return "#fff0ec";
    if (mole < -1.8) return "#4a2226";
    if (mole < 0) return (Math.floor(a + 20) + Math.floor(b + 20)) % 3 === 0 ? "#5c2c2a" : "#8a4634";
    if (mole < 1.1) return "#c47a5c";
    const gx = a * 0.8 + b * 0.5 + Math.sin(b * 0.7), gy = b * 0.8 - a * 0.45 + Math.sin(a * 0.6);
    if (Math.abs(((gx % 4.2) + 4.2) % 4.2 - 2) < 0.35 || Math.abs(((gy % 4.2) + 4.2) % 4.2 - 2) < 0.35) return "#dc9478";
    return r > 9 ? "#e4a284" : "#f6bc9a";
  }, 7);
  // 光輪から漏れる光
  const a = (step / 8 + 0.0625) * TAU;
  spark(at(Math.cos(a) * 14.4, Math.sin(a) * 14.4, 3), 2, "#ffffff", "#8ce4ff");
  for (let i = 0; i < 3; i++) {
    const u = (p + i / 3) % 1, b = a - 0.5 + i * 0.5;
    spark(at(Math.cos(b) * (20 + u * 4), Math.sin(b) * (20 + u * 4), 3), u < 0.5 ? 1 : 0, "#62d0ff", "#62d0ff");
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
return medical_dermoscope_loupe_iso;
},
function(){
const ui_boss_stagger_break_iso = (() => {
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
const K = 0.82; // 立体の縮尺
const IRON = ["#1c1b2b", "#2e2e44", "#494b64", "#6c708a", "#9ca2ba"];
const YELLOW = ["#a05a10", "#d08812", "#f4b81a", "#ffdc34", "#fff27c"];
const EMPTY = ["#24101c", "#361826", "#4a2030", "#5e2a38", "#723640"];
function scene(p, t) {
  const amp = [1, -1, 1, -1, 0, 0, 1, -1, 0, 0, 0, 0][t % 12];
  const burst = (p * 2) % 1;
  const hot = burst < 0.35;
  const L = 27;
  const zig = z => {
    const k = ((z / 4.5) % 2 + 2) % 2;
    return (k < 1 ? k : 2 - k) * 6 - 3;
  };
  const off = [amp, 0, amp];
  const at = (x, y, z) => [x + off[0], y, z + amp];
  // 鉄枠
  box(-L - 1 + amp, -6, amp, L + 1 + amp, 6, 4 + amp, IRON, 2);
  box(-L - 1 + amp, -6, 15 + amp, L + 1 + amp, -3, 19 + amp, IRON, 2);
  box(-L - 1 + amp, -6, 4 + amp, L + 1 + amp, -4, 15 + amp, IRON, 3);
  // ゲージ本体（左の約七割が黄色）
  box(-L + amp, -4, 4 + amp, L + amp, 4, 15 + amp, (x, y, z, nx, ny, nz) => {
    const a = x - amp, b = z - amp;
    const c = a - zig(nz > 0.7 ? y * 2 + 14 : b) ;
    if (Math.abs(c) < (hot ? 1.8 : 1.1)) return "#ffffff";
    if (Math.abs(c) < (hot ? 3.4 : 2.4)) return hot ? "#fff6a0" : "#8a4a14";
    if (Math.abs(a + 11 - (b - 9) * 0.9) < 0.6 && b > 6) return "#fff6c0";
    if (a > 14) return EMPTY;
    if (nz < 0.7 && b > 11.5) return "#fff27c";
    if (nz < 0.7 && b < 6.5) return "#d08812";
    return YELLOW;
  }, 4);
  // 端の鋭い鉄金具
  for (const s of [-1, 1]) {
    const x = s * (L + 2) + amp;
    box(x - 3, -7, -1 + amp, x + 3, 7, 21 + amp, (px, py, pz, nx, ny, nz) => (ny > 0.7 && Math.abs(px - x) < 1.3 && Math.abs(Math.abs(pz - 10 - amp) - 6) < 1.3) ? "#c8cede" : IRON, 5);
    const tip = [x + s * 10, 0, 10 + amp];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      ball(x + s * (3 + u * 7), 0, 10 + amp, 1.4, 4.6 * (1 - u) + 0.4, 6.5 * (1 - u) + 0.5, IRON, 6);
    }
    spark(tip, 0, "#c8cede");
    ball(x, 0, 23 + amp, 2.2, 2.2, 2.8, IRON, 7);
  }
  // 稲妻の亀裂（枠の外まで走る）
  const crack = [[2, 6.6, 30], [-3, 6.6, 23], [2, 6.6, 20], [-1, 6.6, 15]];
  const crack2 = [[1, 6.6, 4], [4, 6.6, -1], [-1, 6.6, -3], [2, 6.6, -9]];
  for (const line of [crack, crack2]) {
    for (let i = 1; i < line.length; i++) {
      const a = at(...line[i - 1]), b = at(...line[i]);
      wire(a, b, "#ffffff");
      wire([a[0] + 1, a[1], a[2]], [b[0] + 1, b[1], b[2]], hot ? "#fff27c" : "#f4b81a");
    }
  }
  // 星形の閃光
  const s = scr(at(0, 7, 24));
  const r = hot ? 9 - Math.floor(burst * 10) : burst < 0.65 ? 3 : 2;
  for (let k = -r; k <= r; k++) {
    const c = Math.abs(k) < r * 0.45 ? "#ffffff" : "#ffdc34";
    dot(s[0] + k, s[1], c); dot(s[0], s[1] + k, c);
    if (Math.abs(k) <= r * 0.55) { dot(s[0] + k, s[1] + k, c); dot(s[0] + k, s[1] - k, c); }
  }
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) dot(s[0] + dx, s[1] + dy, "#ffffff");
  // 飛び散る破片
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 - 0.4;
    const d = 6 + burst * 15;
    const q = at(Math.cos(a * 2.3) * d * 0.9, 5 + (i % 3) * 2, 10 + Math.sin(a * 2.3) * d + (i % 2) * 3);
    if (burst < 0.8) spark(q, i % 3 === 0 && burst < 0.5 ? 1 : 0, i % 2 ? "#ffdc34" : "#ffffff", "#f4b81a");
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
return ui_boss_stagger_break_iso;
},
function(){
const vintage_milk_rail_car_iso = (() => {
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
const K = 0.82; // 立体の縮尺
const SILVER = ["#3a4262", "#66708e", "#a2aec4", "#d4deec", "#ffffff"];
const WHITE = ["#76789c", "#9ea2bc", "#c8cad8", "#e9e9ee", "#ffffff"];
const IRON = ["#1a1826", "#29283a", "#3d3d52", "#57586e", "#777a90"];
const RUST = ["#3c1e20", "#59302a", "#7a4634", "#9c6042", "#bc7e54"];
function scene(p) {
  const turn = p * TAU / 3;
  const sweep = -40 + p * 80;
  const wheel = (x, y) => {
    for (let k = -1; k <= 1; k++) {
      face([x, y + k, 6], [1, 0, 0], [0, 0, 1], -5.5, 5.5, -5.5, 5.5, (a, b) => {
        const r = Math.hypot(a, b);
        if (r > 5.4) return null;
        if (k < 1) return "#29283a";
        if (r > 4) return "#8c90a8";
        if (r < 1.5) return "#ffd85a";
        return Math.cos((Math.atan2(b, a) + turn) * 3) > 0.4 ? "#d4deec" : "#3d3d52";
      }, 30 + (x > 0 ? 1 : 0) + (x * x > 200 ? 2 : 0) + (y > 0 ? 4 : 0));
    }
  };
  // 線路
  for (let k = -3; k <= 3; k++) box(k * 9 - 2, -12, -3, k * 9 + 2, 12, -1, RUST, 2);
  for (const y of [-8.5, 8.5]) box(-30, y - 1, -1, 30, y + 1, 0.8, SILVER, 3);
  for (const x of [-20, -9, 9, 20]) wheel(x, -8.5);
  box(-23, -6, 5, 23, 6, 9, IRON, 4);
  // 白い木造の台枠
  box(-26, -11, 9, 26, 11, 13.5, (x, y, z, nx, ny, nz) => {
    if (nz > 0.7) return ((x + 40) % 4) < 0.9 ? "#b4b6c8" : WHITE;
    if (z < 10.2) return "#9ea2bc";
    return Math.abs(((x + 40) % 8) - 4) < 0.6 && z > 11 && z < 12.6 ? IRON : WHITE;
  }, 5);
  for (const x of [-20, -9, 9, 20]) wheel(x, 9);
  for (const x of [-14.5, 14.5]) box(x - 9, 9.5, 4.5, x + 9, 11.5, 7, IRON, 6);
  for (const x of [-27, 27]) {
    rod([x - Math.sign(x), 0, 9.5], [x + Math.sign(x) * 3, 0, 9.5], 1.4, IRON, 7);
    for (const y of [-7, 7]) ball(x - Math.sign(x), y, 11, 1.6, 2, 2, IRON, 8);
  }
  // 二基の銀色タンク
  [-12.5, 12.5].forEach((cx, k) => {
    for (const dx of [-6.5, 6.5]) box(cx + dx - 1.6, -8, 13.5, cx + dx + 1.6, 8, 18, WHITE, 10 + k);
    solid((x, y, z) => {
      const a = Math.max(Math.abs(x - cx) - 7.5, 0), r = Math.hypot(y, z - 24);
      return Math.hypot(a * 2.6, r) - 10;
    }, cx - 12, -11, 13, cx + 12, 11, 35, (x, y, z, nx, ny, nz, l) => {
      if (Math.abs(Math.abs(x - cx) - 4.8) < 0.7) return ["#1a1826", "#29283a", "#3d3d52", "#57586e", "#9ca2ba"];
      const g = x + y * 0.3 - z * 0.45 - sweep + 10;
      if (Math.abs(g) < 1.5) return "#ffffff";
      if (Math.abs(g - 4) < 0.6) return "#f2f8ff";
      const an = Math.atan2(z - 24, y);
      if (nx < 0.7) {
        if (an > 1.12 && an < 1.38) return "#ffffff";
        if (an > 0.1 && an < 0.34) return "#56608a";
        if (an < -0.1) return "#8c9ab8";
      }
      return SILVER;
    }, 12 + k);
    cyl(cx, 0, 33, 36.5, 4, 3.8, SILVER, 14 + k);
    cyl(cx, 0, 36.5, 38, 4.6, 4.6, IRON, 16 + k);
  });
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
return vintage_milk_rail_car_iso;
}
]);
