window.pixelBatch("8081-hi",[
function(){
const mantis_raptorial_claw_hi = (() => {
// 鋭い棘が並ぶカマキリの鎌前脚　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const GRN = ramp("0e3812 1e5e18 37881e 5cb428 8ed83a c0f25c eaffa8");
const DARK = ramp("0c2c14 184c1c 2a6c22 448c2a 66aa34");
const PALE = ramp("8a9468 bcc694 e2eabc f8fce0 ffffff");
const BARK = ramp("2a160a 4a2a12 6e4420 966432 c08c4c e4b878");
const OUT = rgb("082008");
const vein = (x, y, a, s) => (Math.abs(s) < 0.7 ? 0.14 : 0) + (noise(a * 0.3, s * 0.45) > 0.68 ? 0.11 : 0) + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14;
function seg(x0, y0, x1, y1, r0, rm, r1, pal) {
  const mx = x0 + (x1 - x0) * 0.4, my = y0 + (y1 - y0) * 0.4;
  part(() => { tube(x0, y0, mx, my, r0, rm, pal || GRN, vein); tube(mx, my, x1, y1, rm, r1, pal || GRN, vein); }, OUT);
}
function joint(x, y, r) {
  part(() => ball(x, y, r, r, GRN, (a, b, u, v) => { const q = u * u + v * v; return q > 0.3 && q < 0.45 ? -0.2 : 0; }), OUT);
}
function spine(x, y, nx, ny, len, w) {
  const tx = -ny, ty = nx;
  part(() => poly([[x + tx * w, y + ty * w], [x + nx * len + tx * 1.5, y + ny * len + ty * 1.5], [x - tx * w, y - ty * w]], PALE, (a, b) => 0.82 - ((a - x) * tx + (b - y) * ty) * 0.09), rgb("34501c"));
  px(x + nx * (len - 1) + tx * 1.5, y + ny * (len - 1) + ty * 1.5, rgb("8a3c14"));
}
function row(x0, y0, x1, y1, side, r, n, len) {
  const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * side, ny = (x1 - x0) / l * side;
  for (let i = 0; i < n; i++) {
    const t = 0.16 + 0.7 * i / (n - 1);
    spine(x0 + (x1 - x0) * t + nx * (r - 2), y0 + (y1 - y0) * t + ny * (r - 2), nx, ny, len * (i % 2 ? 0.68 : 1), i % 2 ? 2.2 : 3);
  }
}
const twig = bake(() => {
  part(() => {
    tube(20, 144, 60, 138, 7, 6, BARK, (x, y, a, s) => (noise(a * 0.1, s * 0.8) - 0.5) * 0.4);
    tube(60, 138, 124, 146, 6, 4, BARK, (x, y, a, s) => (noise(a * 0.1, s * 0.8) - 0.5) * 0.4);
    tube(44, 140, 54, 153, 3, 1.5, BARK);
  }, rgb("1c0c04"));
  part(() => ball(96, 136, 15, 6, DARK, null, -0.45), OUT);
  line(84, 141, 106, 130, DARK[11], 1);
});
function draw(f) {
  let e = 0;
  if (f >= 20 && f < 24) e = [0.3, 0.75, 1.06, 1.03][f - 20];
  else if (f >= 24 && f < 31) e = 1;
  else if (f >= 31 && f < 46) { const t = (f - 31) / 15; e = 1 - t * t * (3 - 2 * t); }
  const br = Math.round(Math.sin(f * Math.PI / 12) * 1.5) * (e ? 0 : 1);
  const coxX = 52 + e * 2, coxY = 112 - e * 4;
  const kx = 99 + e * 3, ky = 76 - e * 8 + br;
  const fold = -2.62, ext = -0.5, ang = fold + (ext - fold) * e;
  const tl = 46;
  const tx = kx + Math.cos(ang) * tl, ty = ky + Math.sin(ang) * tl;
  blit(twig, 0, -9);
  seg(27, 40, coxX, coxY, 11, 10, 9);
  seg(22, 30, 31, 46, 5, 12, 8, DARK);
  joint(coxX, coxY, 12);
  if (f >= 21 && f < 25) for (let i = 0; i < 4; i++) {
    const a = ang - 0.22 - i * 0.14, r0 = 24 + i * 5;
    for (let j = 0; j < 14; j++) {
      const b = a - j * 0.04;
      px(kx + Math.cos(b) * (r0 + 10), ky + Math.sin(b) * (r0 + 10), rgb(j < 5 ? "5c8c50" : "94b890"));
    }
  }
  row(coxX, coxY, kx, ky, -1, 14, 9, 13);
  seg(coxX, coxY, kx, ky, 11, 17, 9);
  line(coxX + 8, coxY + 2, kx - 4, ky + 11, GRN[5], 1);
  row(kx, ky, tx, ty, -1, 8, 7, 9);
  seg(kx, ky, tx, ty, 8, 9.5, 5);
  joint(kx, ky, 10.5);
  const hx = tx + Math.cos(ang - 1.1) * 12, hy = ty + Math.sin(ang - 1.1) * 12;
  const hx2 = hx + Math.cos(ang - 2.1) * 8, hy2 = hy + Math.sin(ang - 2.1) * 8;
  part(() => {
    tube(tx, ty, hx, hy, 4.4, 2.8, BARK);
    tube(hx, hy, hx2, hy2, 2.8, 0.6, BARK);
  }, OUT);
  const ta = ang + 0.55 + e * 0.9 + Math.sin(f * Math.PI / 8) * 0.12;
  let px0 = tx, py0 = ty;
  for (let i = 0; i < 4; i++) {
    const a = ta + i * 0.22, x = px0 + Math.cos(a) * 7, y = py0 + Math.sin(a) * 7;
    part(() => tube(px0, py0, x, y, 2.9 - i * 0.4, 2 - i * 0.3, GRN), OUT);
    px0 = x; py0 = y;
  }
  part(() => { tube(px0, py0, px0 + 4, py0 - 1, 1, 0.4, BARK); tube(px0, py0, px0 + 1, py0 + 4, 1, 0.4, BARK); }, OUT);
  joint(tx, ty, 5.5);
  if (f >= 23 && f < 30) glint(hx2, hy2, [3, 7, 8, 6, 5, 3, 2][f - 23], rgb("ffffff"), rgb("c0f25c"));
  for (const [x, y, k] of [[86, 70, 2], [40, 76, 12]]) {
    const p = (f + k) % 48;
    if (p < 7) glint(x, y, [1, 2, 4, 5, 3, 2, 1][p], rgb("ffffff"), rgb("eaffa8"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return mantis_raptorial_claw_hi;
},
function(){
const fx_origami_star_confetti_hi = (() => {
// 立体星折り紙が舞うカラフル祝福効果　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
const PALS = [
  ramp("6c0a1c a81428 dc2636 f84c50 ff847c ffc4b4"),
  ramp("8a5800 c48a00 f0ba0a ffdc30 ffee78 fffbd0"),
  ramp("0c4a86 1670b8 2a9ce0 58c2f4 98e0ff e0f8ff"),
  ramp("8c2060 c03880 e85ca4 fc88c0 ffb4da ffe4f2")
];
function star(cx, cy, R, rot, tilt, pal, seed) {
  if (R < 3) return;
  const ca = Math.cos(tilt), sa = Math.sin(tilt), sx = 0.55 + 0.45 * Math.abs(Math.cos(rot * 2 + seed));
  const map = (a, r) => {
    const x = Math.cos(a) * r * sx, y = Math.sin(a) * r;
    return [cx + x * ca - y * sa, cy + x * sa + y * ca];
  };
  const pts = [];
  for (let i = 0; i < 10; i++) pts.push(map(rot + i * Math.PI / 5, i % 2 ? R * 0.53 : R));
  const hub = [cx - R * 0.06, cy - R * 0.1];
  part(() => {
    for (let i = 0; i < 10; i++) {
      const a = pts[i], b = pts[(i + 1) % 10];
      const tip = i % 2 ? b : a, inner = i % 2 ? a : b;
      const mx = (tip[0] + inner[0]) / 2 - cx, my = (tip[1] + inner[1]) / 2 - cy, m = Math.hypot(mx, my) || 1;
      const lit = (-0.55 * mx - 0.83 * my) / m;
      const base = 0.52 + lit * 0.24 + (i % 2 ? -0.09 : 0.09);
      poly([hub, a, b], pal, (x, y) => base + Math.max(0, 0.16 - Math.hypot(x - cx, y - cy) / (R * 6)), (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.07);
    }
    for (let i = 0; i < 10; i += 2) {
      line(hub[0], hub[1], pts[i][0] * 0.82 + hub[0] * 0.18, pts[i][1] * 0.82 + hub[1] * 0.18, pal[12], 1);
      line(hub[0], hub[1], pts[i + 1][0], pts[i + 1][1], pal[4], 1);
    }
    disc(hub[0] - R * 0.18, hub[1] - R * 0.22, R * 0.1, R * 0.08, pal[15]);
  }, pal[0]);
}
const flyers = [];
for (let i = 0; i < 12; i++) flyers.push({ a: i * Math.PI * 2 / 12 + (i % 3) * 0.09, p: ((i * 5) % 12) / 12, c: i % 4, R: 13 + (i % 3) * 2.5 });
function draw(f) {
  const T = f / 48, cx = 82, cy = 86;
  const list = flyers.map((s, i) => {
    const p = (T + s.p) % 1, e = 1 - (1 - p) * (1 - p);
    return { p, i, s, x: cx + Math.cos(s.a) * e * 56, y: cy + Math.sin(s.a) * e * 54 - Math.sin(p * Math.PI) * 9 + p * p * 7 };
  }).sort((a, b) => a.p - b.p);
  for (let i = 0; i < 26; i++) {
    const p = (T * 2 + hash(i, 7)) % 1, a = hash(i, 3) * Math.PI * 2, r = 10 + p * 58;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.96 + p * p * 8;
    const c = PALS[i % 4], fl = Math.sin(T * Math.PI * 8 + i);
    if (p > 0.93) continue;
    poly([[x - 3, y - 1], [x + 1, y - 3 * fl], [x + 3, y + 1], [x - 1, y + 3 * fl]], fl > 0 ? c[11] : c[6]);
  }
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8 + 0.2, p = (T * 4 + (i % 2) * 0.5) % 1;
    for (let r = 14 + p * 20; r < 22 + p * 24; r++) px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, PALS[1][p < 0.5 ? 13 : 9]);
  }
  for (const it of list) {
    const grow = Math.min(1, 0.35 + it.p * 3.2) * (it.p > 0.82 ? 1 - (it.p - 0.82) * 3.6 : 1);
    star(it.x, it.y, it.s.R * grow, it.s.a + it.p * Math.PI * 2 * (it.i % 2 ? 1 : -1), Math.sin(it.p * 7 + it.i) * 0.3, PALS[it.s.c], it.i);
  }
  const pulse = 1 + Math.sin(T * Math.PI * 8) * 0.09;
  star(cx, cy, 23 * pulse, -Math.PI / 2 + Math.sin(T * Math.PI * 2) * 0.3, 0, PALS[1], -Math.PI / 4 + Math.PI);
  for (const [x, y, k] of [[34, 40, 0], [134, 52, 12], [122, 138, 24], [36, 126, 36], [84, 24, 6], [84, 144, 30]]) {
    const p = (f + k) % 24;
    if (p < 9) glint(x, y, [1, 2, 4, 6, 5, 4, 3, 2, 1][p], rgb("fff6b0"), rgb("f0ba0a"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return fx_origami_star_confetti_hi;
},
function(){
const glass_ointment_slab_hi = (() => {
// 軟膏を練るガラスの調剤練板　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const GLS = ramp("2e6e74 4c949a 74bcbe a4dcda cdf0ee ecfcfa ffffff");
const EDGE = ramp("0c3c3c 155c58 228478 3caa96 70d0b8 b0f0da");
const CREAM = ramp("8e806a b8ac94 dcd2bc f2ecdc fffcf2 ffffff");
const STEEL = ramp("20242e 424a5a 6c7688 9ea8b8 ced6e2 f4f8ff ffffff");
const WOOD = ramp("24100a 421e10 66301a 8c4826 b46a38 da9456");
const OUT = rgb("123438");
const slab = bake(() => {
  disc(86, 137, 68, 9, rgb("8c98b4"));
  part(() => {
    poly([[28, 70], [138, 70], [154, 122], [12, 122]], GLS, (x, y) => 0.68 - (x - 82) / 420 - (y - 96) / 260,
      (x, y) => { const d = (x + y * 1.25 + 400) % 74; return (d < 9 ? 0.17 : d > 14 && d < 17 ? 0.14 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.06; });
    poly([[12, 122], [154, 122], [152, 136], [14, 136]], EDGE, (x, y) => 0.62 - (y - 122) / 30 - Math.abs(x - 40) / 500, (x, y) => (noise(x * 0.12, y * 0.6) - 0.5) * 0.24);
  }, OUT);
  line(29, 71, 137, 71, GLS[18], 1); line(29, 72, 13, 121, GLS[17], 1); line(137, 72, 152, 121, GLS[7], 1);
  line(13, 122, 153, 122, rgb("ffffff"), 1); line(13, 123, 153, 123, EDGE[13], 1);
  line(15, 135, 151, 135, EDGE[11], 1); line(16, 132, 150, 132, EDGE[3], 1);
  line(34, 76, 132, 76, GLS[9], 1); line(34, 77, 22, 116, GLS[9], 1); line(132, 77, 143, 116, GLS[15], 1); line(22, 117, 143, 117, GLS[16], 1);
  for (let x = 24; x < 146; x += 31) line(x, 125, x + 9, 125, EDGE[15], 1);
});
const paste = bake(() => {
  const top = x => 92 + Math.sin(x * 0.07) * 4 + Math.sin(x * 0.19 + 1) * 1.6;
  const bot = x => 109 + Math.sin(x * 0.06 + 2) * 4 + Math.sin(x * 0.23) * 1.4;
  part(() => {
    for (let x = 28; x <= 134; x++) {
      const taper = Math.min(1, (x - 27) / 14, (135 - x) / 12), m = (top(x) + bot(x)) / 2, h = (bot(x) - top(x)) / 2 * Math.sqrt(taper);
      for (let y = Math.round(m - h); y <= m + h; y++) {
        const v = (y - m) / (h || 1);
        px(x, y, tone(CREAM, 0.72 - v * 0.24 - (v > 0.7 ? 0.2 : 0) + Math.sin(y * 0.8 + noise(x * 0.06, y * 0.1) * 7) * 0.09, x, y));
      }
    }
  }, rgb("786a52"));
  part(() => {
    ball(44, 84, 12, 5, CREAM);
    ball(45, 80, 7, 4, CREAM);
    tube(46, 79, 52, 74, 3, 0.6, CREAM);
  }, rgb("786a52"));
  path([[38, 83], [44, 86], [52, 84], [51, 81], [45, 80], [42, 82]], CREAM[5], 1);
});
function draw(f) {
  const s = Math.sin(f * Math.PI / 24), dir = Math.cos(f * Math.PI / 24);
  const bx = Math.round(74 + s * 26);
  blit(slab);
  blit(paste);
  for (let k = 0; k < 4; k++) {
    const y = 95 + k * 4;
    for (let x = 36; x < 130; x++) {
      const d = (x - bx) * (dir > 0 ? -1 : 1);
      if (d > 0 && d < 44 - k * 5 && (d < 26 || (x & 1))) {
        px(x, y + Math.round(Math.sin(x * 0.07) * 3), CREAM[15]);
        px(x, y + 1 + Math.round(Math.sin(x * 0.07) * 3), CREAM[5]);
      }
    }
  }
  disc(bx + 4, 106, 17, 4, CREAM[4]);
  part(() => {
    poly([[bx - 13, 101], [bx - 9, 94], [bx + 3, 89], [bx + 30, 66], [bx + 39, 74], [bx + 14, 98], [bx + 8, 105], [bx - 1, 107], [bx - 9, 106]], STEEL,
      (x, y) => 0.55 + ((x - bx) + (y - 92) > 6 ? -0.2 : 0.14), (x, y) => (noise((x - y) * 0.04, (x + y) * 0.5) - 0.5) * 0.24);
  }, rgb("181c28"));
  line(bx - 9, 95, bx + 2, 90, STEEL[18], 1); line(bx + 2, 90, bx + 29, 67, STEEL[18], 1);
  line(bx - 4, 102, bx + 30, 72, STEEL[14], 1);
  part(() => tube(bx + 33, 71, bx + 40, 65, 6, 6, STEEL), rgb("181c28"));
  part(() => tube(bx + 40, 65, Math.min(145, bx + 58), 47, 6.5, 8, WOOD, (x, y, a, c) => (noise(a * 0.1, c * 0.9) - 0.5) * 0.3), rgb("180804"));
  for (const k of [4, 13]) { const x = bx + 40 + k * 0.74, y = 65 - k * 0.67; disc(x, y, 2, 2, STEEL[12]); px(x - 1, y - 1, STEEL[18]); }
  line(bx - 12, 103, bx - 17, 104, CREAM[15], 2);
  disc(bx - 3, 104, 5, 2, CREAM[12]);
  for (const [x, y, k] of [[38, 74, 0], [130, 113, 20], [26, 127, 34]]) {
    const p = (f + k) % 48;
    if (p < 10) glint(x, y, [1, 2, 4, 5, 6, 5, 3, 2, 1, 1][p], rgb("ffffff"), rgb("cdf0ee"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return glass_ointment_slab_hi;
},
function(){
const ceramic_katakuchi_bowl_hi = (() => {
// 注ぎ口が付いた黒釉の片口抹茶鉢　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function ring(cx, cy, rx, ry, c, a0, a1) {
  const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
  const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 1;
  for (let i = 0; i <= n; i++) {
    const a = s + (e - s) * i / n;
    px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const GLZ = ramp("0a0606 1c100e 30201a 4a322a 6c4c3e 9a7a68 d8c4b4");
const RUST = ramp("2c1006 582408 8a3e0e b86418 e09434");
const TEA = ramp("2c5206 44780a 64a012 8cc420 b4de3c dcf276 f4ffc0");
const BAM = ramp("5a3a10 8a6222 b88e38 dcb658 f4da84 fff2be");
const CLAY = ramp("5a3a28 84583a ac7c52 cc9e70");
const OUT = rgb("070304");
const CX = 70, CY = 72;
const bowl = bake(() => {
  disc(72, 140, 56, 8, rgb("9098b2"));
  part(() => {
    poly([[CX - 30, 130], [CX + 30, 130], [CX + 27, 140], [CX - 27, 140]], CLAY, (x, y) => 0.7 - (x - CX + 20) / 90, (x, y) => (hash(x, y) - 0.5) * 0.3);
  }, OUT);
  part(() => {
    for (let y = CY; y <= 134; y++) {
      const t = (y - CY) / 63, hw = 52 * Math.sqrt(Math.max(0, 1 - t * t * 0.78));
      for (let x = Math.round(CX - hw); x <= CX + hw; x++) {
        const u = (x - CX) / hw, nz = Math.sqrt(Math.max(0, 1 - u * u));
        const k = Math.max(0, -u * 0.62 + nz * 0.62 - t * 0.2);
        let l = 0.1 + 0.46 * k + 0.5 * k ** 14 + (u > 0.8 ? 0.18 : 0);
        l += (noise(x * 0.11, y * 0.11) - 0.5) * 0.16;
        const drip = CY + 16 + noise(x * 0.13, 3) * 26 + noise(x * 0.4, 9) * 7;
        if (y < drip) {
          const rust = drip - y < 5 || hash(x, y) > 0.94;
          px(x, y, rust ? tone(RUST, l * 1.3 + 0.12, x, y) : tone(GLZ, l, x, y));
        } else px(x, y, tone(GLZ, l * 0.86, x, y));
      }
    }
    poly([[CX - 42, CY - 10], [9, 61], [10, 65], [16, 69], [CX - 42, CY + 14]], GLZ, (x, y) => 0.62 - (y - 62) / 36, (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2);
    ball(CX, CY, 52, 20, GLZ, (x, y) => -0.1);
  }, OUT);
  ring(CX, CY, 51, 19, GLZ[14], 3.3, 5.0);
  ring(CX, CY, 51, 19, GLZ[10], 0, Math.PI * 2);
  ring(CX, CY, 50, 18, RUST[7], 0.1, 3.0);
  line(11, 61, 28, 62, GLZ[15], 1); line(12, 64, 24, 68, RUST[6], 1);
  disc(CX, CY + 1, 46, 16, GLZ[2]);
  poly([[CX - 45, CY - 3], [14, 62], [CX - 43, CY + 6]], GLZ, 0.1);
  line(17, 63, 27, 66, TEA[8], 2);
  for (let y = CY - 13; y <= CY + 18; y++) for (let x = CX - 45; x <= CX + 45; x++) {
    const u = (x - CX) / 44, v = (y - CY - 3) / 14, d = u * u + v * v;
    if (d > 1 || ((x - CX) / 46) ** 2 + ((y - CY - 1) / 16) ** 2 > 1) continue;
    const l = 0.6 - v * 0.12 - u * 0.08 + (noise(x * 0.22, y * 0.3) - 0.5) * 0.34 + (hash(x, y) > 0.9 ? 0.14 : 0) - (d > 0.82 ? 0.16 : 0) + (v < -0.62 ? -0.2 : 0);
    px(x, y, tone(TEA, l, x, y));
  }
  ring(CX, CY, 47, 17, GLZ[6], 3.4, 6.0);
  part(() => {
    tube(CX - 30, 98, CX - 34, 108, 3, 1.5, GLZ);
  }, 0);
});
const chasen = bake(() => {
  part(() => tube(134, 139, 134, 116, 9, 9, BAM, (x, y, a, s) => (noise(s * 0.9, a * 0.04) - 0.5) * 0.24), rgb("2c1a04"));
  ball(134, 140, 9, 3, BAM);
  line(126, 126, 142, 126, BAM[3], 1); line(126, 127, 142, 127, BAM[13], 1);
  for (let i = -8; i <= 8; i++) {
    const c = Math.abs(i) / 8;
    const x0 = 134 + i * 1.02, x1 = 134 + i * 2.1, x2 = 134 + i * 1.35;
    const pts = [[x0, 115], [x1, 98 + c * 5], [x1 - i * 0.25, 85 + c * 8], [x2, 77 + c * 9]];
    path(pts, i % 2 ? BAM[7] : BAM[12], 1);
    path(pts.map(p => [p[0] + 1, p[1]]), i % 2 ? BAM[3] : BAM[6], 1);
    px(x2, 76 + c * 9, BAM[14]);
  }
  for (let i = -4; i <= 4; i++) line(134 + i * 1.3, 114, 134 + i * 1.1, 84 + Math.abs(i), i % 2 ? BAM[11] : BAM[9], 1);
  part(() => tube(125, 112, 143, 112, 3, 3, GLZ, (x, y) => ((x + y) % 3 ? 0.1 : -0.1)), OUT);
});
const bubbles = [];
for (let i = 0; i < 46; i++) {
  const a = hash(i, 11) * Math.PI * 2, r = Math.sqrt(hash(i, 23)) * 0.82;
  bubbles.push([CX + Math.cos(a) * r * 42, CY + 3 + Math.sin(a) * r * 12, 1 + hash(i, 5) * 2.4, hash(i, 31)]);
}
function draw(f) {
  blit(bowl);
  for (const [x, y, r, ph] of bubbles) {
    const p = (f / 48 + ph) % 1;
    const sz = r * (p < 0.8 ? 0.55 + p * 0.8 : 1.2);
    if (p > 0.93) { ring(x, y, sz + 1, sz * 0.7 + 1, TEA[14]); continue; }
    disc(x, y + 1, sz, sz * 0.72, TEA[6]);
    disc(x, y, sz * 0.85, sz * 0.6, TEA[13]);
    px(x - sz * 0.4, y - sz * 0.3, TEA[18]);
    if (sz > 2) px(x - sz * 0.4 + 1, y - sz * 0.3, rgb("ffffff"));
  }
  for (let k = 0; k < 2; k++) {
    const off = Math.round(Math.sin(f * Math.PI / 24 + k * 2) * 7);
    ring(CX + off * 0.6, CY + 3, 26 + k * 10, 6 + k * 4, TEA[15], 3.5 + k * 0.4, 4.6 + k * 0.4);
  }
  blit(chasen);
  for (let k = 0; k < 3; k++) {
    const p = ((f + k * 16) % 48) / 48, x0 = 52 + k * 20;
    for (let i = 0; i < 18; i++) {
      const y = 62 - p * 30 - i, x = x0 + Math.sin(i * 0.3 + p * 7 + k) * 4;
      if (y > 14 && (i + f) % 6 < 4 && i < 18 * Math.sin(p * Math.PI)) { px(x, y, rgb("cfd8c4")); px(x + 1, y, rgb("eef4e4")); }
    }
  }
  for (const [x, y, k] of [[30, 92, 4], [104, 104, 26]]) {
    const p = (f + k) % 48;
    if (p < 8) glint(x, y, [1, 2, 4, 5, 4, 3, 2, 1][p], rgb("ffffff"), GLZ[16]);
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return ceramic_katakuchi_bowl_hi;
},
function(){
const japanese_tatara_iron_hut_hi = (() => {
// 火花が舞う日本古来のたたら製鉄小屋　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const STRAW = ramp("24160a 46300f 6c4c18 947024 bc9836 dcc058 f4e490");
const WOOD = ramp("180a04 30180a 4c2a12 6e421e 92602e b88446");
const WALL = ramp("2c1a10 4c301c 70492a 946a40 b48a58 d0aa76");
const STONE = ramp("222028 3c3a44 5c5a66 82808c a8a6b0 cccbd2");
const CLAY = ramp("2a1008 54200e 80361a ac5428 d07a3c");
const FIRE = ramp("5a0800 a81a00 e8420a ff7c10 ffb41c ffe250 fffbc8");
const OUT = rgb("140a06");
const thatch = (x, y) => {
  const run = x + (x < 82 ? y : -y) * 0.3;
  return (noise(run * 0.8, y * 0.09) - 0.5) * 0.55 + (noise(run * 0.3, y * 0.3) - 0.5) * 0.16;
};
function courses(y0, y1, step, xa, xb, spread) {
  for (let y = y0; y <= y1; y += step) {
    const g = (y - y0) * spread;
    for (let x = xa - g; x <= xb + g; x++) {
      const j = Math.round(hash(x >> 1, y) * 3);
      px(x, y + j, STRAW[2]); px(x, y + j - 1, STRAW[hash(x, y) > 0.5 ? 14 : 8]);
      if (hash(x, y + 1) > 0.6) px(x, y + j + 1, STRAW[4]);
    }
  }
}
const house = bake(() => {
  part(() => {
    poly([[26, 100], [140, 100], [140, 140], [26, 140]], WALL, (x, y) => 0.56 - (x - 30) / 500 - (y < 110 ? 0.24 : 0), (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.3 + (hash(x, y) - 0.5) * 0.16);
  }, OUT);
  path([[34, 112], [38, 120], [36, 126]], WALL[3], 1); path([[131, 108], [126, 117], [129, 124]], WALL[3], 1);
  for (const x of [28, 50, 112, 134]) part(() => tube(x + 2, 100, x + 2, 141, 3.6, 3.6, WOOD, (a, b, t, s) => (noise(s, t * 0.07) - 0.5) * 0.3), OUT);
  for (const [a, b] of [[34, 47], [117, 131]]) {
    part(() => poly([[a, 108], [b, 108], [b, 122], [a, 122]], WOOD, 0.14), OUT);
    for (let x = a + 3; x < b; x += 4) line(x, 108, x, 122, WOOD[9], 1);
    line(a, 115, b, 115, WOOD[8], 1);
  }
  part(() => poly([[57, 103], [108, 103], [108, 141], [57, 141]], ramp("0c0404 1c0a08 34120a"), (x, y) => (y - 103) / 70), OUT);
  part(() => tube(56, 104, 109, 104, 3, 3, WOOD), OUT);
  part(() => {
    poly([[10, 104], [50, 58], [114, 58], [154, 104], [145, 108], [20, 108]], STRAW, (x, y) => 0.66 - (x - 82) / 260 - (y - 58) / 260, thatch);
  }, OUT);
  courses(71, 96, 12, 41, 123, 0.9);
  for (let x = 12; x <= 152; x++) {
    const l = 3 + hash(x, 2) * 4;
    const y0 = x < 20 ? 104 + (x - 8) * 0.34 : x > 146 ? 108 - (x - 146) * 0.4 : 108;
    line(x, y0 - 2, x, y0 - 2 + l, STRAW[4 + ((hash(x, 8) * 12) | 0)], 1);
    px(x, y0 - 1 + l, OUT);
  }
  part(() => tube(46, 59, 118, 59, 5.5, 5.5, STRAW, (x, y, a, s) => (noise(a, s * 0.2) - 0.5) * 0.4), OUT);
  for (let x = 52; x <= 112; x += 12) part(() => { tube(x - 4, 52, x + 4, 66, 1.8, 1.8, WOOD); tube(x + 4, 52, x - 4, 66, 1.8, 1.8, WOOD); }, OUT);
  part(() => poly([[64, 38], [100, 38], [100, 56], [64, 56]], WOOD, 0.4), OUT);
  for (let x = 69; x <= 96; x += 7) { poly([[x, 41], [x + 3, 41], [x + 3, 53], [x, 53]], rgb("0c0402")); line(x + 4, 41, x + 4, 53, WOOD[11], 1); }
  part(() => poly([[52, 41], [72, 27], [92, 27], [112, 41], [106, 44], [58, 44]], STRAW, (x, y) => 0.68 - (x - 82) / 130 - (y - 27) / 70, thatch), OUT);
  part(() => tube(70, 27, 94, 27, 3, 3, WOOD), OUT);
  for (let x = 58; x <= 106; x += 2) line(x, 43, x, 45 + hash(x, 4) * 3, STRAW[5 + ((hash(x, 6) * 9) | 0)], 1);
});
const ground = bake(() => {
  disc(82, 148, 71, 7, rgb("5a4634"));
  disc(82, 146, 68, 6, rgb("785e44"));
  for (let i = 0; i < 17; i++) {
    const x = 16 + i * 8.3, y = 144 + hash(i, 1) * 5;
    if (x > 56 && x < 108) continue;
    part(() => ball(x, y, 5 + hash(i, 2) * 2.5, 3.5 + hash(i, 3) * 1.5, STONE, (a, b) => (noise(a * 0.5, b * 0.5) - 0.5) * 0.3), OUT);
  }
  for (const [x, y] of [[20, 137], [25, 140], [19, 143]]) part(() => tube(x - 6, y, x + 7, y - 2, 2.4, 2.4, WOOD), OUT);
  part(() => { ball(143, 137, 9, 6, ramp("08080c 16161c 2a2a34 484854 70707e"), (a, b) => (noise(a * 0.4, b * 0.4) - 0.5) * 0.6); ball(136, 141, 6, 4, ramp("08080c 1c1c24 343440 5c5c6a"), (a, b) => (hash(a, b) - 0.5) * 0.3); }, OUT);
});
const furnace = bake(() => {
  part(() => poly([[65, 120], [100, 120], [103, 144], [62, 144]], CLAY, (x, y) => 0.6 - (x - 66) / 90, (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.34), OUT);
  part(() => tube(63, 120, 102, 120, 3, 3, CLAY), OUT);
  line(64, 137, 101, 137, CLAY[2], 1);
  disc(82.5, 133, 9, 7, rgb("1c0602"));
});
function draw(f) {
  const t = f * Math.PI / 24, fl = k => hash(f % 48, k);
  blit(house);
  for (let y = 104; y < 140; y++) for (let x = 58; x < 108; x++) {
    const d = Math.hypot((x - 82) / 25, (y - 128) / 22) + noise(x * 0.2, y * 0.2 + Math.sin(t * 2)) * 0.2 - Math.sin(t * 4) * 0.04;
    if (d < 1.02) { const c = tone(FIRE, Math.max(0, 0.62 - d * 0.56), x, y); if (d < 0.9 || ((x + y) & 1)) px(x, y, c); }
  }
  blit(ground);
  blit(furnace);
  for (let i = -3; i <= 3; i++) {
    const h = 9 + Math.sin(t * 6 + i * 2.1) * 4 - Math.abs(i) * 1.4;
    tube(82.5 + i * 2.4, 138, 82.5 + i * 2.1 + Math.sin(t * 4 + i) * 2, 138 - h, 2.4, 0.5, FIRE, () => 0.3 - Math.abs(i) * 0.08);
  }
  for (let i = -4; i <= 4; i++) {
    const h = 5 + Math.sin(t * 8 + i * 1.7) * 3 + 4 - Math.abs(i);
    tube(82 + i * 3.4, 119, 82 + i * 3 + Math.sin(t * 6 + i) * 2, 119 - h, 2.6, 0.5, FIRE, () => 0.12 - Math.abs(i) * 0.05);
  }
  line(72, 144, 93, 144, FIRE[fl(1) > 0.5 ? 9 : 7], 1);
  for (let k = 0; k < 4; k++) {
    const p = ((f + k * 12) % 48) / 48;
    const x = 80 + Math.sin(p * 5 + 1) * 6 + p * p * 38, y = 30 - p * 16;
    const r = (3 + p * 11) * (p > 0.75 ? 1 - (p - 0.75) * 2.6 : 1);
    part(() => {
      ball(x, y, r, r * 0.76, ramp("8a8694 a8a6b2 c8c6d0 e4e4ea fafafc"), (a, b) => (noise(a * 0.22 - p * 9, b * 0.22) - 0.5) * 0.4);
      ball(x - r * 0.7, y + r * 0.3, r * 0.6, r * 0.5, ramp("8a8694 a8a6b2 c8c6d0 e4e4ea"));
    }, rgb("6e6a7c"));
  }
  for (let i = 0; i < 16; i++) {
    const p = ((f + i * 3) % 24) / 24, side = i % 2 ? 1 : -1;
    const x = 82 + side * (6 + hash(i, 9) * 34) * p + Math.sin(p * 9 + i) * 3, y = 38 - p * (16 + hash(i, 4) * 22) + p * p * 8;
    if (p > 0.9) continue;
    px(x, y, FIRE[p < 0.4 ? 15 : p < 0.7 ? 9 : 4]);
    px(x + 1, y, FIRE[p < 0.4 ? 9 : 4]); px(x, y + 1, FIRE[4]);
    if (p < 0.25) { px(x - 1, y, FIRE[10]); px(x, y - 1, FIRE[18]); }
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return japanese_tatara_iron_hut_hi;
},
function(){
const coral_pearl_buckler_hi = (() => {
// 紅珊瑚と白真珠が映える海の騎士丸盾　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function ring(cx, cy, rx, ry, c, a0, a1) {
  const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
  const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 1;
  for (let i = 0; i <= n; i++) {
    const a = s + (e - s) * i / n;
    px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const PEARL = ramp("6c6486 9c94b4 c8c2da ece8f4 ffffff");
const SEA = ramp("04163c 082c60 0e4a86 1a6ea8 2c94c0 5cc0d4");
const CORAL = ramp("5a0610 8c0c18 c01c20 ea382c ff6c4c ffa480 ffd8c0");
const GOLD = ramp("4a2c04 805408 b8860e e6b828 ffe468 fffac8");
const BUB = [rgb("2a7ec0"), rgb("62b8ea"), rgb("b8e8fc"), rgb("ffffff")];
const CX = 82, CY = 84;
const shield = bake(() => {
  part(() => ball(CX, CY, 63, 63, GOLD, (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1), rgb("241404"));
  part(() => ball(CX, CY, 58, 58, SEA, (x, y) => -0.22), GOLD[1]);
  part(() => ball(CX, CY, 49, 49, GOLD), rgb("241404"));
  part(() => ball(CX, CY, 45.5, 45.5, SEA, (x, y) => {
    const d = Math.hypot(x - CX, y - CY);
    const wave = Math.sin(y * 0.36 + Math.sin(x * 0.17) * 2.2);
    return (wave > 0.86 ? 0.13 : 0) + (d > 40 ? -0.12 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1;
  }), GOLD[0]);
});
const coral = bake(() => {
  part(() => {
    function branch(x, y, a, len, w, depth, seed) {
      const bend = (hash(seed, 1) - 0.5) * 0.5;
      const mx = x + Math.cos(a) * len * 0.55, my = y + Math.sin(a) * len * 0.55;
      const ex = mx + Math.cos(a + bend) * len * 0.45, ey = my + Math.sin(a + bend) * len * 0.45;
      const knobs = (p, q) => (hash(p >> 1, q >> 1) > 0.82 ? 0.17 : 0) + (noise(p * 0.4, q * 0.4) - 0.5) * 0.16;
      tube(x, y, mx, my, w, w * 0.85, CORAL, knobs);
      tube(mx, my, ex, ey, w * 0.85, w * 0.66, CORAL, knobs);
      if (depth > 0) {
        branch(ex, ey, a - 0.48 - hash(seed, 2) * 0.2, len * 0.72, w * 0.68, depth - 1, seed * 2 + 1);
        branch(ex, ey, a + 0.42 + hash(seed, 3) * 0.2, len * 0.76, w * 0.68, depth - 1, seed * 2 + 2);
        branch(mx, my, a + (hash(seed, 4) > 0.5 ? 0.95 : -0.95), len * 0.42, w * 0.5, 0, seed * 3);
      } else ball(ex, ey, w * 0.85, w * 0.85, CORAL);
    }
    branch(82, 120, -1.57, 21, 6.4, 2, 5);
    branch(78, 118, -2.5, 18, 4.6, 1, 9);
    branch(86, 118, -0.66, 18, 4.6, 1, 14);
  }, rgb("300208"));
  for (const [x, y, r, p] of [[70, 121, 7, 0], [82, 124, 8.5, 0], [95, 121, 7, 0]]) {
    part(() => ball(x, y, r, r * 0.7, GOLD, (a, b) => Math.abs((a - x) % 4) < 1 ? -0.12 : 0), rgb("241404"));
  }
  for (const [x, y, r] of [[58, 98, 3], [108, 102, 3.4], [106, 62, 2.2], [57, 66, 2]]) part(() => ball(x, y, r, r, PEARL), rgb("06183c"));
});
const pearls = [];
for (let i = 0; i < 22; i++) {
  const a = i * Math.PI * 2 / 22 - Math.PI / 2;
  pearls.push([Math.round(CX + Math.cos(a) * 53.5), Math.round(CY + Math.sin(a) * 53.5)]);
}
const rim = bake(() => {
  for (const [x, y] of pearls) {
    part(() => ball(x, y, 5.8, 5.8, PEARL, (a, b, u, v) => u > 0.2 && v > 0.3 ? 0.1 : 0), rgb("0a1c40"));
    disc(x - 2, y - 2.5, 1, 1, PEARL[12]);
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8, x = CX + Math.cos(a) * 60.5, y = CY + Math.sin(a) * 60.5;
    disc(x, y, 2, 2, GOLD[2]); px(x - 1, y - 1, GOLD[15]);
  }
});
function bubble(x, y, r) {
  if (r < 2) { disc(x, y, 1, 1, BUB[1]); px(x, y - 1, BUB[2]); return; }
  disc(x, y, r, r, BUB[2]);
  ring(x, y, r, r, BUB[0]);
  ring(x, y, r - 1, r - 1, BUB[1], 0, 2.4);
  disc(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.22, BUB[3]);
}
function draw(f) {
  blit(shield);
  blit(coral);
  blit(rim);
  const i = Math.floor(f * 22 / 48), sub = (f * 22 / 48) % 1;
  for (let k = 0; k < 2; k++) {
    const [x, y] = pearls[(i + k * 11) % 22];
    disc(x, y, 3.6, 3.6, PEARL[11]);
    glint(x - 1, y - 1, sub < 0.5 ? 8 : 6, rgb("ffffff"), rgb("c8f4ff"));
    const [px1, py1] = pearls[(i + k * 11 + 21) % 22];
    glint(px1 - 1, py1 - 1, 3, rgb("ffffff"), rgb("c8c2da"));
  }
  const xs = [17, 23, 16, 146, 141, 145, 30, 134], rs = [4, 2.5, 1.2, 4.5, 1.2, 2.8, 1.5, 3];
  for (let k = 0; k < 8; k++) {
    const p = (f / 48 + hash(k, 77)) % 1;
    const y = 148 - p * 130, x = xs[k] + Math.sin(p * 12.56 + k) * 3;
    if (p > 0.95) { ring(x, y, 5, 5, BUB[2], 0, 0.8); ring(x, y, 5, 5, BUB[2], 3.1, 3.9); continue; }
    bubble(x, y, rs[k]);
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return coral_pearl_buckler_hi;
},
function(){
const glass_gem_rainbow_corn_hi = (() => {
// 七色の宝石粒が輝く虹色玉蜀黍の穂　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const GEMS = [
  ramp("5a0414 9c0c24 d81e34 fc4c54 ff9490 ffe4dc"),
  ramp("0a2472 1442b0 2470e0 4c9cfc 94ccff e4f4ff"),
  ramp("380c6c 5c1ca0 8a38d0 b460f0 d8a4ff f4e4ff"),
  ramp("8a4c00 c87c00 f4ae08 ffd430 ffec84 fffce0"),
  ramp("04482c 087444 14a45c 34cc74 84ec9c e0ffe4"),
  ramp("8a2c00 c44c00 f47410 ff9c38 ffc880 ffeed8")
];
const HUSK = ramp("5c3e1c 8c682e b89450 dcbc7a f2daa0 fff0c8");
const OUT = rgb("2c1808");
const kern = [];
const cob = bake(() => {
  const cx = 82;
  const half = y => {
    const t = (y - 14) / 112;
    return t < 0.34 ? 30 * Math.sqrt(Math.max(0, 1 - ((0.34 - t) / 0.35) ** 2)) + 1.5 : 31.5 - (t - 0.34) * 9;
  };
  part(() => {
    for (let y = 14; y <= 126; y++) {
      const w = half(y);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = Math.max(-1, Math.min(1, (x - cx) / w)), th = Math.asin(u) * 6.4 / (Math.PI / 2) * 0.66;
        const col = Math.floor(th + 100.5), yy = y + u * u * 5 + (col & 1) * 4.5;
        const row = Math.floor(yy / 9.2);
        const a = (th + 100.5 - col) * 2 - 1, b = (yy / 9.2 - row) * 2 - 1;
        const edge = a * a * a * a + b * b * b * b;
        const shade = Math.sqrt(Math.max(0, 1 - u * u)) * 0.3 - u * 0.2 - 0.12;
        const h = hash(col * 7 + 3, row * 13 + 1);
        const pal = GEMS[(h * 6) | 0];
        if (edge > 0.9) { px(x, y, edge > 1.35 ? rgb("241008") : pal[1]); continue; }
        const d = -(a * 0.55 + b * 0.75);
        let l = 0.45 + shade + d * 0.2 + (a * a + b * b < 0.3 ? 0.06 : 0) - edge * 0.08;
        if ((a + 0.4) ** 2 + (b + 0.45) ** 2 < 0.09) l = 1;
        else if ((a - 0.35) ** 2 + (b - 0.45) ** 2 < 0.1) l += 0.22;
        px(x, y, tone(pal, l, x, y));
        kern.push(x, y, pal[Math.max(0, Math.min(15, Math.round((l + 0.34) * 15)))]);
      }
    }
  }, OUT);
});
function leaf(pts, lit, seed) {
  const L = [], R = [], mid = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, m = 1 - t;
    const x = m * m * pts[0] + 2 * m * t * pts[2] + t * t * pts[4], y = m * m * pts[1] + 2 * m * t * pts[3] + t * t * pts[5];
    const dx = 2 * m * (pts[2] - pts[0]) + 2 * t * (pts[4] - pts[2]), dy = 2 * m * (pts[3] - pts[1]) + 2 * t * (pts[5] - pts[3]);
    const n = Math.hypot(dx, dy) || 1, w = pts[6] * Math.sin(Math.PI * (0.16 + t * 0.84)) + 0.3;
    L.push([x - dy / n * w, y + dx / n * w]);
    R.push([x + dy / n * w, y - dx / n * w]);
    mid.push([x, y]);
  }
  const vein = (x, y) => (noise((x - y * seed) * 0.55, y * 0.05) - 0.5) * 0.4;
  part(() => {
    poly(L.concat(mid.slice().reverse()), HUSK, (x, y) => lit + 0.12 - (y - 90) / 500, vein);
    poly(mid.concat(R.slice().reverse()), HUSK, (x, y) => lit - 0.1 - (y - 90) / 500, vein);
  }, OUT);
  for (let i = 1; i < 16; i++) line(mid[i - 1][0], mid[i - 1][1], mid[i][0], mid[i][1], HUSK[lit > 0.5 ? 14 : 10], 1);
}
const backHusk = bake(() => {
  leaf([74, 126, 30, 90, 26, 34, 12], 0.34, 0.5);
  leaf([90, 126, 136, 90, 136, 30, 12], 0.3, -0.5);
});
const husk = bake(() => {
  part(() => tube(82, 132, 85, 151, 7, 5.5, HUSK, (x, y, a, s) => (noise(s * 0.8, a * 0.1) - 0.5) * 0.4), OUT);
  ball(85, 151, 5.5, 2.5, HUSK);
  leaf([78, 136, 34, 138, 12, 96, 13], 0.62, 0.9);
  leaf([86, 136, 126, 140, 153, 94, 13], 0.5, -0.9);
  leaf([75, 138, 48, 112, 46, 66, 12], 0.72, 0.3);
  leaf([90, 138, 120, 116, 118, 68, 11], 0.55, -0.3);
  leaf([82, 140, 66, 126, 78, 98, 10], 0.66, 0.1);
});
function draw(f) {
  blit(backHusk);
  blit(cob);
  const pos = -20 + (f % 48) * 5.4;
  for (let i = 0; i < kern.length; i += 3) {
    const x = kern[i], y = kern[i + 1], d = x * 0.75 + y - pos - 40;
    if (d > -9 && d < 9) {
      if (d > -3 && d < 3) dst[y * N + x] = kern[i + 2] === 0 ? rgb("ffffff") : kern[i + 2];
      else if ((x + y) & 1) dst[y * N + x] = kern[i + 2];
    }
  }
  blit(husk);
  for (const [x, y, k] of [[68, 36, 0], [96, 54, 9], [72, 72, 18], [90, 88, 27], [76, 24, 36], [100, 32, 42]]) {
    const p = (f + k) % 48;
    if (p < 9) glint(x, y, [1, 3, 5, 6, 5, 4, 3, 2, 1][p], rgb("ffffff"), rgb("fff6c0"));
  }
  for (const [x, y, k] of [[28, 24, 6], [138, 56, 22], [22, 70, 34]]) {
    const p = (f + k) % 48;
    if (p < 8) glint(x, y, [1, 2, 3, 4, 4, 3, 2, 1][p], rgb("f4ae08"), rgb("ffd430"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return glass_gem_rainbow_corn_hi;
},
function(){
const mon_snowglobe_penguin_hi = (() => {
// 雪玉ドームの中に住む氷のペンギン精　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function ring(cx, cy, rx, ry, c, a0, a1) {
  const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
  const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 1;
  for (let i = 0; i <= n; i++) {
    const a = s + (e - s) * i / n;
    px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const SKY = ramp("22386c 345a96 4e82bc 74aad8 a4d0ee d6f0fc ffffff");
const SNOW = ramp("7c94c4 a8c0e4 cfe0f6 eef6ff ffffff");
const BODY = ramp("081438 10245c 1c3c88 2c5cb0 4a86d4 84bcf0");
const BELLY = ramp("8c9cc4 b8c8e4 dce8f8 f8fcff ffffff");
const RED = ramp("5a0614 940c20 cc1c2c f4403c ff8470");
const ORG = ramp("8a3a00 c46000 f48c08 ffb830 ffe07c");
const WOOD = ramp("230e06 3e1c0c 603014 86461e ac642c cc8a48 eab478");
const GOLD = ramp("5a3804 946408 cc9a14 f4cc38 ffee8c");
const ICE = ramp("2c6ca8 54a4d8 8cd4f4 c8f4ff ffffff");
const OUT = rgb("10142c");
const CX = 82, CY = 68, R = 56;
const globe = bake(() => {
  part(() => {
    disc(CX, CY, R, R, SKY[9]);
    for (let y = CY - R; y <= CY + R; y++) for (let x = CX - R; x <= CX + R; x++) {
      const d = Math.hypot(x - CX, y - CY) / R;
      if (d > 1) continue;
      px(x, y, tone(SKY, 0.34 + (y - CY + R) / (R * 2) * 0.46 + d * d * d * d * 0.22, x, y));
    }
  }, rgb("1c2c54"));
  for (const [x, h] of [[44, 20], [56, 30], [111, 26], [123, 17]]) {
    for (let k = 0; k < 3; k++) {
      const y = 100 - h + k * h * 0.27, w = 5 + k * 3;
      part(() => poly([[x, y - 4], [x + w, y + h * 0.33], [x - w, y + h * 0.33]], SKY, (a, b) => 0.3 - (a - x) / 50), 0);
      line(x, y - 4, x - w * 0.8, y + h * 0.25, SKY[13], 1);
    }
  }
  const inside = (x, y) => Math.hypot(x - CX, y - CY) < R - 1;
  ball(CX, 126, 60, 29, SNOW, (x, y) => (noise(x * 0.2, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.2 : 0), 0, inside);
  for (let x = 36; x < 130; x += 3) if (inside(x, 108)) px(x, 104 + noise(x * 0.3, 1) * 12, SNOW[12]);
});
const base = bake(() => {
  disc(82, 148, 58, 7, rgb("8c96b4"));
  const grain = (x, y) => (noise(x * 0.07 + noise(x * 0.03, y * 0.1) * 2, y * 0.6) - 0.5) * 0.36;
  const band = (top, bot, hw, hw2) => {
    part(() => {
      for (let y = top; y <= bot + 7; y++) {
        const w = hw + (hw2 - hw) * Math.min(1, (y - top) / (bot - top));
        for (let x = Math.round(CX - w); x <= CX + w; x++) {
          const u = (x - CX) / w, curve = Math.sqrt(Math.max(0, 1 - u * u)) * 7;
          if (y < top + curve - 2 || y > bot + curve) continue;
          px(x, y, tone(WOOD, 0.56 - u * 0.24 - u * u * u * u * 0.28 + Math.max(0, 0.2 - Math.abs(u + 0.45)) + grain(x, y - curve), x, y));
        }
      }
    }, OUT);
  };
  band(122, 141, 47, 53);
  band(113, 122, 41, 44);
  ring(CX, 125, 45, 7, GOLD[7], 0.1, Math.PI - 0.1); ring(CX, 126, 45, 7, GOLD[3], 0.1, Math.PI - 0.1);
  ring(CX, 140, 52, 7, GOLD[9], 0.12, Math.PI - 0.12);
  part(() => poly([[68, 135], [96, 135], [96, 144], [68, 144]], GOLD, (x, y) => 0.8 - (x - 68) / 60 - (y - 135) / 30), rgb("341c02"));
  line(72, 139, 92, 139, GOLD[2], 1);
  for (const x of [70, 94]) { px(x, 137, GOLD[12]); px(x, 142, GOLD[1]); }
});
function penguin(f) {
  const t = f % 24;
  const hop = [0, 0, 0, 2, 5, 8, 10, 11, 10, 8, 5, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
  const y = -hop, x = 82;
  const wave = Math.sin(f * Math.PI / 4);
  disc(x, 110, 20 - hop * 0.6, 3, SNOW[2]);
  part(() => { ball(x - 9, 108 + y, 8, 4, ORG); ball(x + 10, 108 + y, 8, 4, ORG); }, OUT);
  part(() => tube(x - 17, 82 + y, x - 27, 96 + y, 6, 2.5, BODY), OUT);
  part(() => ball(x, 87 + y, 21, 23, BODY, (a, b) => (noise(a * 0.5, b * 0.5) - 0.5) * 0.08), OUT);
  ball(x + 1, 92 + y, 15, 17, BELLY);
  ball(x - 6, 75 + y, 8, 8, BELLY); ball(x + 8, 75 + y, 8, 8, BELLY);
  const blink = f > 40 && f < 44;
  for (const ex of [x - 6, x + 8]) {
    if (blink) line(ex - 2, 75 + y, ex + 2, 75 + y, OUT, 1);
    else { disc(ex, 75 + y, 2.6, 3.4, OUT); disc(ex - 1, 73.5 + y, 1, 1, rgb("ffffff")); px(ex + 1, 77 + y, BODY[10]); }
  }
  disc(x - 11, 81 + y, 3, 2, rgb("ff9cb4")); disc(x + 14, 81 + y, 3, 2, rgb("ff9cb4"));
  part(() => poly([[x - 4, 79 + y], [x + 1, 77 + y], [x + 7, 79 + y], [x + 1, 85 + y]], ORG, (a, b) => 0.82 - (b - 78 - y) / 9), rgb("5a2400"));
  const sw = Math.round(Math.sin(f * Math.PI / 6) * 2);
  part(() => {
    tube(x - 17, 90 + y, x, 95 + y, 3.6, 4, RED, (a, b, s) => ((s / 4) | 0) % 2 ? -0.1 : 0.04);
    tube(x, 95 + y, x + 18, 88 + y, 4, 3.6, RED, (a, b, s) => ((s / 4) | 0) % 2 ? -0.1 : 0.04);
  }, rgb("38040c"));
  part(() => tube(x + 9, 95 + y, x + 16 + sw, 107 + y - (hop ? 3 : 0), 3.4, 4, RED, (a, b, s) => ((s / 3) | 0) % 2 ? -0.14 : 0.04), rgb("38040c"));
  const hx = x + 29 + wave * 3, hy = 68 + y - Math.abs(wave) * 2 + 2;
  part(() => { tube(x + 17, 84 + y, x + 24, 78 + y, 5.5, 5, BODY); tube(x + 24, 78 + y, hx, hy, 5, 2.8, BODY); }, OUT);
  for (const [dx, h, w] of [[-6, 7, 3], [1, 11, 3.6], [8, 8, 3]]) {
    part(() => poly([[x + dx - w, 66 + y], [x + dx + (dx - 1) * 0.3, 66 + y - h], [x + dx + w, 66 + y]], ICE, (a, b) => 0.8 - (a - x - dx + w) / 10), rgb("123c68"));
  }
}
const flakes = [];
for (let i = 0; i < 46; i++) flakes.push([hash(i, 1), hash(i, 2), hash(i, 3)]);
function draw(f) {
  blit(globe);
  penguin(f);
  for (let i = 0; i < flakes.length; i++) {
    const [a, b, c] = flakes[i];
    const p = (b + f / 48) % 1;
    const rad = 16 + a * 36, ang = c * Math.PI * 2 + f * Math.PI / 24 * (i % 3 === 0 ? 2 : 1);
    const x = CX + Math.cos(ang) * rad, y = CY - 48 + p * 92 + Math.sin(ang) * 6;
    if (Math.hypot(x - CX, y - CY) > R - 4) continue;
    if (i % 7 === 0) glint(x, y, 2, rgb("ffffff"), SNOW[6]);
    else if (i % 3 === 0) disc(x, y, 1.3, 1.3, rgb("ffffff"));
    else { px(x, y, SNOW[12]); px(x + 1, y, SNOW[9]); }
  }
  ring(CX, CY, R - 1, R - 1, SKY[16], 1.9, 4.5);
  ring(CX, CY, R - 4, R - 4, rgb("ffffff"), 3.45, 4.35);
  ring(CX, CY, R - 5, R - 5, SKY[17], 3.55, 4.25);
  ring(CX, CY, R - 6, R - 6, SKY[15], 3.7, 4.1);
  ring(CX, CY, R - 4, R - 4, rgb("ffffff"), 4.5, 4.62);
  ring(CX, CY, R - 4, R - 4, SKY[15], 0.3, 1.0);
  ring(CX, CY, R, R, rgb("1c2c54"));
  disc(CX + 36, CY - 30, 2.5, 3.5, rgb("ffffff"));
  blit(base);
  for (const [x, y, k] of [[20, 30, 0], [144, 44, 16], [142, 108, 32]]) {
    const p = (f + k) % 48;
    if (p < 10) glint(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1, 1][p], rgb("8cd4f4"), rgb("54a4d8"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return mon_snowglobe_penguin_hi;
},
function(){
const ui_party_formation_grid_hi = (() => {
// 前衛と後衛を丸駒で示す隊列配置UI　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function ring(cx, cy, rx, ry, c, a0, a1) {
  const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
  const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 1;
  for (let i = 0; i <= n; i++) {
    const a = s + (e - s) * i / n;
    px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const NAVY = ramp("070a1c 0e1434 18224e 24346c 34508e 5478b4");
const GOLD = ramp("4a2c06 7c500c b48416 e4b82c ffe266 fff8c4");
const RED = ramp("4c0410 860a1a c01826 ee3834 ff7860 ffc4b0");
const BLUE = ramp("06215c 0c3c96 1a66d0 3894f4 7cc4ff d4f0ff");
const STEEL = ramp("3a4260 6c7694 a4aec8 d8e0f0 ffffff");
const WOOD = ramp("3a1c08 6a3a12 9a5c20 c88838 ecb868");
const OUT = rgb("05060f");
const xs = [44, 82, 120], ys = [42, 80, 118];
function rr(x0, y0, x1, y1, r, pal, lv, tex) {
  poly([[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]], pal, lv, tex);
}
const panel = bake(() => {
  part(() => rr(18, 20, 146, 148, 9, NAVY, 0.1), OUT);
  part(() => rr(16, 14, 148, 143, 9, GOLD, (x, y) => 0.72 - (x + y - 160) / 260, (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.14), OUT);
  part(() => rr(21, 19, 143, 138, 6, NAVY, (x, y) => 0.36 - (y - 19) / 500, (x, y) => ((x + y) % 6 === 0 ? 0.07 : 0)), GOLD[2]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = xs[c], y = ys[r], front = r === 0, back = r === 2;
    const pal = front ? ramp("1c0a1c 34102a 501c38 6c2c48") : back ? ramp("08163c 102458 1a3674 264a90") : NAVY;
    part(() => rr(x - 17, y - 17, x + 17, y + 17, 5, pal, (a, b) => 0.54 - (b - y) / 80 - (a - x) / 130), OUT);
    line(x - 12, y - 16, x + 12, y - 16, pal[0], 2);
    line(x - 12, y + 16, x + 12, y + 16, NAVY[15], 1);
    line(x + 16, y - 11, x + 16, y + 11, NAVY[12], 1);
    for (const [a, b] of [[-12, -11], [12, -11], [-12, 11], [12, 11]]) px(x + a, y + b, NAVY[13]);
    ring(x, y + 5, 13, 7, NAVY[11]);
  }
  for (const x of [23, 141]) for (const [y, pal] of [[42, RED], [118, BLUE]]) {
    for (let k = 0; k < 2; k++) path([[x - 2, y - 7 + k * 8], [x + (x < 80 ? 2 : -2), y - 3 + k * 8], [x - 2, y + 1 + k * 8]], pal[10], 2);
  }
  for (const [x, y] of [[22, 20], [142, 20], [22, 137], [142, 137]]) {
    part(() => ball(x, y, 6, 6, GOLD), OUT);
    part(() => ball(x, y, 2.6, 2.6, x < 80 ? RED : BLUE), OUT);
  }
  part(() => poly([[66, 14], [74, 6], [90, 6], [98, 14], [90, 22], [74, 22]], GOLD, (x, y) => 0.84 - (y - 6) / 24), OUT);
  part(() => ball(82, 14, 7, 6, ramp("2a0c5c 4c1ca0 7c3cd8 b478ff ecd4ff")), OUT);
});
function token(x, y, kind, lift) {
  const pal = kind ? BLUE : RED;
  disc(x, y + 9, 13 - lift * 0.35, 5, rgb("03040c"));
  y -= lift;
  part(() => { disc(x, y + 4, 14, 11, pal[2]); disc(x, y + 1, 14, 11, pal[5]); }, OUT);
  line(x - 9, y + 11, x + 3, y + 13, pal[7], 1);
  part(() => ball(x, y - 1, 14, 11.5, pal), pal[1]);
  ring(x, y - 1, 11.5, 9, GOLD[lift > 3 ? 15 : 10]);
  ring(x, y - 1, 10.5, 8, pal[2], 0, Math.PI);
  if (!kind) {
    part(() => poly([[x - 7, y - 9], [x + 7, y - 9], [x + 7, y - 1], [x, y + 7], [x - 7, y - 1]], STEEL, (a, b) => 0.8 - (a - x + 7) / 24), OUT);
    poly([[x - 4, y - 6], [x + 4, y - 6], [x + 4, y - 1], [x, y + 3], [x - 4, y - 1]], RED, (a, b) => 0.75 - (a - x + 4) / 14);
    line(x, y - 6, x, y + 2, GOLD[13], 1); line(x - 3, y - 3, x + 3, y - 3, GOLD[13], 1);
  } else {
    part(() => tube(x - 6, y + 6, x + 3, y - 6, 1.8, 1.8, WOOD), OUT);
    part(() => ring(x + 4, y - 8, 5.5, 5.5, GOLD[11], 2.2, 7.4), OUT);
    part(() => ball(x + 4, y - 8, 3.6, 3.6, ramp("0c6c8c 20bcd8 84f4ff ffffff")), OUT);
    disc(x - 6, y + 6, 1.6, 1.6, GOLD[9]);
    glint(x - 5, y - 6, 2, rgb("ffffff"), BLUE[13]);
  }
}
const units = [[0, 0, 0], [2, 0, 0], [0, 2, 1], [2, 2, 1]];
function draw(f) {
  blit(panel);
  const order = [0, 1, 2, 3];
  for (const i of order) {
    const [c, r, kind] = units[i];
    const p = (f - i * 12 + 48) % 48;
    const lift = p < 12 ? [0, 3, 6, 8, 8, 7, 5, 3, 1, 0, 1, 0][p] : 0;
    const x = xs[c], y = ys[r], pal = kind ? BLUE : RED;
    if (p < 12) {
      poly([[x - 14, y - 16], [x + 14, y - 16], [x + 16, y - 14], [x + 16, y + 14], [x + 14, y + 16], [x - 14, y + 16], [x - 16, y + 14], [x - 16, y - 14]], pal, (a, b) => Math.max(0.1, 0.6 - Math.hypot(a - x, b - y) / 40 - p * 0.03));
      const s = 17 + Math.min(3, p >> 1);
      if (p < 9) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        line(x + a * s, y + b * s, x + a * (s - 6), y + b * s, pal[p < 5 ? 15 : 12], 2);
        line(x + a * s, y + b * s, x + a * s, y + b * (s - 6), pal[p < 5 ? 15 : 12], 2);
      }
    }
    token(x, y - 2, kind, lift);
    if (p > 1 && p < 7) glint(x - 10, y - 12 - lift, [3, 5, 6, 4, 2][p - 2], rgb("ffffff"), pal[13]);
  }
  const link = Math.floor(f / 3) % 8;
  for (let k = 0; k < 8; k++) {
    const y = 60 + k * 6;
    if (y > 100) break;
    px(63, y, NAVY[k === 7 - link ? 15 : 8]); px(101, y, NAVY[k === 7 - link ? 15 : 8]);
  }
  if (f % 24 < 5) glint(82, 14, f % 24 < 3 ? 5 : 3, rgb("ffffff"), rgb("b478ff"));
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return ui_party_formation_grid_hi;
},
function(){
const rail_sail_draisine_hi = (() => {
// 帆を張って線路を走る風力トロッコ　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const WOOD = ramp("2c1406 4e280e 744016 9c5e22 c47e34 e4a456 fcce88");
const IRON = ramp("0c0e16 20242e 3a404e 586070 848c9c b8c0ce eef2fa");
const SAIL = ramp("7c7898 a8a4bc cecadc eae8f0 fbfaf8 ffffff");
const RED = ramp("580610 940c1c cc1c28 f4403c ff8874");
const STONE = ramp("3c3430 5c524a 80746a a49888 c8bcaa");
const ROPE = rgb("8a6a38");
const OUT = rgb("0c0804");
function wheel(cx, cy, r, ang, far) {
  const p = far ? ramp("0c0e16 181c26 2a303c 404856 586070") : IRON;
  part(() => {
    for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 0.4 || d < r - 4) continue;
      px(cx + x, cy + y, tone(p, 0.5 - (x + y) / (r * 4) + (d > r - 1.2 ? 0.2 : d < r - 3 ? -0.2 : 0), cx + x, cy + y));
    }
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      tube(cx, cy, cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), 1.9, 1.5, p);
    }
    ball(cx, cy, 4.5, 4.5, p);
  }, OUT);
  disc(cx, cy, 1.5, 1.5, p[far ? 8 : 16]);
}
const planks = bake(() => {
  part(() => poly([[20, 108], [144, 108], [146, 119], [18, 119]], WOOD, (x, y) => 0.6 - (y - 108) / 50 - (x - 20) / 600, (x, y) => (noise(x * 0.07, y * 0.7) - 0.5) * 0.34), OUT);
  part(() => poly([[24, 102], [140, 102], [144, 108], [20, 108]], WOOD, (x, y) => 0.78 - (x - 20) / 500, (x, y) => (noise(x * 0.5, y * 0.1) - 0.5) * 0.26), OUT);
  for (let x = 34; x < 140; x += 13) line(x, 102, x - 2 + (x > 82 ? 4 : 0), 107, WOOD[3], 1);
  line(19, 108, 145, 108, WOOD[16], 1);
  for (const x of [30, 74, 90, 134]) {
    part(() => poly([[x - 3, 108], [x + 3, 108], [x + 3, 120], [x - 3, 120]], IRON, (a, b) => 0.5 - (a - x) / 14), OUT);
    for (const y of [111, 116]) { px(x, y, IRON[16]); px(x + 1, y + 1, OUT); }
  }
  for (const [x0, x1] of [[26, 36], [138, 128]]) part(() => tube(x0, 102, x1, 88, 2, 2, IRON), OUT);
  part(() => tube(36, 88, 26, 86, 2.6, 2.6, WOOD), OUT);
  part(() => { poly([[108, 84], [132, 84], [132, 103], [108, 103]], WOOD, (x, y) => 0.55 - (x - 108) / 100, (x, y) => (noise(x * 0.6, y * 0.08) - 0.5) * 0.3); }, OUT);
  line(108, 89, 132, 89, IRON[6], 2); line(108, 98, 132, 98, IRON[6], 2); line(109, 84, 132, 103, WOOD[5], 2); line(109, 84, 131, 84, WOOD[16], 1);
  part(() => ball(44, 95, 9, 9, ramp("5a4420 8a6c34 b8964c dcc074 f4e0a0"), (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.24), OUT);
  line(38, 91, 50, 91, ROPE, 1); path([[44, 86], [41, 82], [46, 83], [44, 86]], ROPE, 1);
});
const mast = bake(() => {
  part(() => tube(74, 103, 74, 18, 3.4, 2.4, WOOD, (x, y, a, s) => (noise(s, a * 0.1) - 0.5) * 0.25), OUT);
  part(() => ball(74, 103, 6, 4, IRON), OUT);
});
function draw(f) {
  const t = f * Math.PI / 24, sh = (f * 4) % 24;
  const jolt = f % 12 === 5 || f % 12 === 6 ? -1 : 0;
  for (let i = -1; i < 7; i++) {
    const x = 8 + i * 24 - sh + 20;
    if (x < 13 || x > 143) continue;
    part(() => poly([[x, 141], [x + 11, 141], [x + 9, 152], [x - 2, 152]], WOOD, (a, b) => 0.36 - (b - 141) / 60, (a, b) => (noise(a * 0.3, b) - 0.5) * 0.2), OUT);
  }
  for (let i = 0; i < 60; i++) {
    const x = 12 + ((hash(i, 1) * 140 - f * 4 + 4800) % 140);
    disc(x, 150 + hash(i, 2) * 3, 1.6, 1, STONE[((hash(i, 3) * 4) | 0) * 3]);
  }
  wheel(56, 125 + jolt, 13, f * Math.PI / 12, true);
  wheel(122, 125, 13, f * Math.PI / 12, true);
  part(() => poly([[11, 135], [153, 135], [153, 137], [11, 137]], IRON, 0.56), 0);
  blit(planks, 0, jolt);
  const b = 15 + Math.sin(t * 2) * 4 + Math.sin(t * 4) * 1.5;
  const luff = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    luff.push([77 + u * 54 + Math.sin(u * Math.PI) * b * 0.72, 22 + u * 68 - Math.sin(u * Math.PI) * b * 0.45 + jolt]);
  }
  blit(mast, 0, jolt);
  part(() => {
    poly([[77, 22 + jolt]].concat(luff.slice(1), [[77, 90 + jolt]]), SAIL, (x, y) => {
      const u = (x - 77) / 66, v = (y - 22) / 68;
      return 0.5 + Math.sin((u * 1.5 + (1 - v) * 0.4) * 3.1 + 0.3) * 0.34 + Math.sin(u * 9 - v * 6 + t * 2) * 0.05;
    }, (x, y) => (((x + y) & 3) === 0 ? -0.04 : 0));
  }, rgb("34304c"));
  for (const u of [0.34, 0.58, 0.8]) {
    const y = 22 + u * 68 + jolt;
    for (let i = 0; i <= 24; i++) {
      const k = i / 24, x = 77 + k * (u * 54 + Math.sin(u * Math.PI) * b * 0.72 - 1);
      px(x, y + Math.sin(k * Math.PI) * b * 0.28 - k * Math.sin(u * Math.PI) * b * 0.45, SAIL[4]);
    }
  }
  part(() => { poly([[104, 56 + jolt], [115, 57 + jolt], [112, 67 + jolt], [103, 66 + jolt]], RED, 0.6); }, RED[0]);
  part(() => tube(74, 90 + jolt, 134, 90 + jolt, 2.4, 2, WOOD), OUT);
  line(74, 19 + jolt, 22, 104 + jolt, ROPE, 1); line(132, 90 + jolt, 142, 103 + jolt, ROPE, 1);
  const flag = [], low = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8, w = Math.sin(u * 6 - t * 4) * 2.6 * u;
    flag.push([72 - u * -30 + 4, 10 + u * 4 + w + jolt]);
    low.push([76 + u * 30, 21 - u * 5 + w + jolt]);
  }
  part(() => poly(flag.concat(low.reverse()), RED, (x, y) => 0.6 + Math.sin((x - 76) * 0.2 - t * 4) * 0.24), RED[0]);
  part(() => ball(74, 14 + jolt, 3.4, 3.4, ramp("7c500c c89418 ffd840 fff8c4")), OUT);
  wheel(40, 126 + jolt, 14, f * Math.PI / 12 + 0.4);
  wheel(106, 126, 14, f * Math.PI / 12 + 0.4);
  part(() => poly([[11, 140], [153, 140], [153, 143], [11, 143]], IRON, (x, y) => 0.8 - (y - 140) / 7), OUT);
  for (let k = 0; k < 5; k++) {
    const p = (f / 24 + k * 0.2) % 1, x = 62 - p * 56, y = 34 + k * 13;
    if (x < 12) continue;
    for (let i = 0; i < 14 - p * 6; i++) { px(x + i, y + Math.sin((i + x) * 0.2) * 1.5, rgb(i < 5 ? "a8c4e0" : "7c9cc8")); }
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return rail_sail_draisine_hi;
}
]);
