window.pixelBatch("8091-hi",[
function(){
const iron_forge_tuyere_nozzle_hi = (() => {
// 炉へ風を送り込む鍛冶屋の送風口筒　12fps・48コマ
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
const IRON = ramp("08080c 14141c 262630 3c3c48 585866 84848e c0bcbc");
const BRICK = ramp("2a0c06 4e1a0e 782a16 a04020 c46034 e08c54");
const COAL = ramp("08060a 160e10 2a1c1c 443030 685048");
const FIRE = ramp("4a0600 901400 d63204 fa660a ffa416 ffd640 fff8b8");
const AIR = [rgb("12509c"), rgb("2484dc"), rgb("56bcff"), rgb("b8ecff"), rgb("ffffff")];
const OUT = rgb("050408");
const soot = (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.22 + (hash(x, y) > 0.93 ? 0.12 : hash(x, y) < 0.06 ? -0.14 : 0) + (noise(x * 0.4, y * 0.4) > 0.72 ? -0.1 : 0);
const rust = ramp("1c0a06 381608 5a260c 843c12 aa5a20");
const stand = bake(() => {
  disc(81, 148, 70, 6, rgb("7c7484"));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const w = 24, x = 12 + c * (w + 1) + (r & 1) * 9, y = 109 + r * 13;
    if (x + w > 108) continue;
    part(() => {
      poly([[x, y], [x + w, y], [x + w, y + 11], [x, y + 11]], BRICK, (a, b) => 0.56 - (b - y) / 40 - (a - 20) / 420, (a, b) => (noise(a * 0.3, b * 0.3) - 0.5) * 0.34 + (hash(a, b) - 0.5) * 0.14);
    }, OUT);
    line(x + 1, y + 1, x + w - 2, y + 1, BRICK[12], 1);
  }
});
const pipe = bake(() => {
  part(() => {
    tube(42, 79.5, 86, 82, 21.6, 21, IRON, soot);
    poly([[18, 56], [43, 57.5], [43, 101], [18, 100]], IRON, (x, y) => {
      const n = (y - 78.5 - (x - 18) * 0.06) / 22.3, k = Math.max(0, -n * 0.62 + 0.62 * Math.sqrt(Math.max(0, 1 - n * n)));
      return 0.14 + 0.72 * k + 0.2 * k ** 6;
    }, soot);
  }, OUT);
  part(() => ball(18, 78, 9, 23, IRON, soot, -0.06), OUT);
  ball(17, 78, 5, 16, ramp("000000 060408 140e14"), null, -0.06);
  for (const [x, r] of [[36, 25.5], [70, 24.5]]) {
    const y = 78 + (x - 18) * 0.059;
    part(() => tube(x, y - r + 5, x + 0.4, y + r - 5, 6, 6, IRON, soot), OUT);
    for (const k of [-17, -6, 6, 17]) {
      part(() => ball(x, y + k, 3, 3, IRON), OUT);
      px(x - 1, y + k - 1, IRON[18]);
    }
  }
  part(() => {
    for (let x = 86; x <= 112; x++) {
      const t = (x - 86) / 26, w = 21 - t * 9;
      for (let y = Math.round(82 + t - w); y <= 82 + t + w; y++) {
        const n = (y - 82 - t) / w, nz = Math.sqrt(Math.max(0, 1 - n * n));
        const k = Math.max(0, -n * 0.7 + nz * 0.6);
        const hot = Math.max(0, t - 0.5) * 2 + soot(x, y) * 0.5;
        px(x, y, hot > 0.45 ? tone(rust, 0.3 + k * 0.6 + (hot - 0.45) * 0.4, x, y) : tone(IRON, 0.14 + k * 0.6 + k ** 8 * 0.3 + soot(x, y), x, y));
      }
    }
  }, OUT);
  part(() => ball(113, 83, 5.5, 14.5, IRON, soot), OUT);
  ball(114, 83, 3.5, 10, FIRE, (x, y, u, v) => -0.55 + v * 0.14);
  part(() => poly([[42, 99], [66, 101], [72, 112], [36, 112]], IRON, (x, y) => 0.42 - (x - 40) / 100, soot), OUT);
});
const coals = [];
for (const [x, y, r] of [[108, 138, 9], [123, 134, 10], [138, 139, 10], [116, 146, 8], [133, 147, 9], [144, 147, 5], [103, 148, 6], [130, 124, 8], [140, 128, 7], [117, 128, 7]]) coals.push([x, y, r]);
const heap = bake(() => {
  coals.forEach(([x, y, r], i) => {
    part(() => {
      const p = [];
      for (let k = 0; k < 7; k++) { const a = k * 0.9 + i, q = r * (0.8 + hash(i, k) * 0.4); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8]); }
      poly(p, COAL, (a, b) => 0.5 - (a - x + (b - y) * 1.5) / (r * 4), (a, b) => (noise(a * 0.45, b * 0.45) - 0.5) * 0.6);
    }, OUT);
  });
});
function draw(f) {
  const t = f * Math.PI / 24;
  blit(stand);
  blit(pipe);
  for (let y = 104; y < 156; y++) for (let x = 96; x < 154; x++) {
    const d = Math.hypot((x - 124) / 28, (y - 142) / 24) + (noise(x * 0.14, y * 0.14 + Math.sin(t * 2) * 1.5) - 0.5) * 0.5;
    if (d < 0.9 && (d < 0.72 || ((x + y) & 1))) px(x, y, tone(FIRE, 0.7 - d * 0.6 + Math.sin(t * 4) * 0.05, x, y));
  }
  blit(heap);
  coals.forEach(([x, y, r], i) => {
    const g = 0.5 + Math.sin(t * 4 + i * 1.9) * 0.5;
    path([[x - r * 0.6, y + 2], [x - 1, y - 1], [x + r * 0.5, y + 1]], FIRE[6 + Math.round(g * 9)], 1);
    path([[x - 1, y - 1], [x + 1, y - r * 0.6]], FIRE[4 + Math.round(g * 8)], 1);
  });
  for (let i = 0; i < 6; i++) {
    const bx = 107 + i * 7, h = 16 + Math.sin(t * 6 + i * 2.3) * 6 + (i === 2 || i === 3 ? 8 : 0);
    const by = 134 - (i === 2 || i === 3 ? 8 : 0);
    for (let j = 0; j <= h; j++) {
      const k = j / h, w = 5.5 * Math.sin(Math.PI * (0.3 + 0.7 * k));
      const mid = bx + Math.sin(k * 5 - t * 8 + i * 1.7) * 3.4 * k + k * 3;
      for (let x = Math.round(mid - w); x <= mid + w; x++) {
        const u = Math.abs(x - mid) / (w + 0.5);
        px(x, by - j, tone(FIRE, 0.95 - u * 0.4 - k * 0.45, x, j));
      }
    }
  }
  for (let k = 0; k < 7; k++) {
    const off = (k - 3) / 3, len = 26 + hash(k, 3) * 12;
    for (let j = 0; j < 3; j++) {
      const p = (f / 16 + hash(k, 8) + j / 3) % 1;
      const s = p * (46 - len * 0.4);
      for (let i = 0; i < len * (1 - p * 0.5); i++) {
        const d = s + i, x = 117 + d, y = 83 + off * (6 + d * 0.38) + Math.sin(d * 0.14 - t * 6 + k) * 2.2;
        if (x > 152) break;
        const head = i / (len * (1 - p * 0.5));
        const c = AIR[head > 0.82 ? 3 : head > 0.55 ? 2 : head > 0.25 ? 1 : 0];
        px(x, y, c);
        if (Math.abs(off) < 0.5 && head > 0.3) px(x, y + 1, AIR[head > 0.7 ? 2 : 1]);
      }
    }
  }
  for (let i = 0; i < 18; i++) {
    const p = (f / 24 + hash(i, 5)) % 1;
    const x = 112 + hash(i, 6) * 26 + p * (hash(i, 7) * 34 - 6), y = 118 - p * (26 + hash(i, 8) * 62) + p * p * 22;
    if (p > 0.88 || x > 151) continue;
    px(x, y, FIRE[p < 0.35 ? 17 : p < 0.65 ? 12 : 7]);
    px(x + 1, y + 1, FIRE[p < 0.35 ? 11 : 6]);
    if (i % 4 === 0 && p < 0.5) glint(x, y, 3, FIRE[18], FIRE[11]);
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
return iron_forge_tuyere_nozzle_hi;
},
function(){
const char_piano_tuner_hammer_hi = (() => {
// 調律ハンマーでピアノ線を整える調律師　12fps・48コマ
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
const SKIN = ramp("7c3c28 a85a3c cc805a eaa87c fccca0 ffe8cc");
const HAIR = ramp("160806 2e140c 4a2414 6c3a1e 945a30 bc8450");
const VEST = ramp("2a0814 4c1020 741c30 9c2c40 c04c54 e07c74");
const SHIRT = ramp("8890b0 b4bcd4 dce2ee f6f8fc ffffff");
const PANTS = ramp("10121e 1c2032 2c3248 444c66 646e8c");
const SHOE = ramp("0c0604 2a140a 4c2810 784420 b07040");
const STEEL = ramp("2e3448 586078 8c96ac c4ccdc f0f4ff ffffff");
const WOOD = ramp("2a0c06 521c0c 7c3014 a84c22 d07838 f0a860");
const BLACK = ramp("050508 0e0e16 1a1a26 2c2c3c 484860 787898");
const OUT = rgb("1c0c14");
const NOTE = [rgb("1c5ca8"), rgb("38a0e8"), rgb("98dcff"), rgb("ffffff")];
const cloth = (x, y) => (((x + y) & 3) === 0 ? -0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.12;
function figure(tilt) {
  const hx = 76 + tilt, hy = 43 + Math.round(Math.abs(tilt) * 0.5);
  part(() => tube(69, 108, 63, 141, 9, 7.5, PANTS, cloth), OUT);
  part(() => tube(87, 108, 93, 141, 9, 7.5, PANTS, cloth), OUT);
  line(66, 118, 63, 137, PANTS[9], 1); line(90, 118, 93, 137, PANTS[9], 1);
  part(() => ball(58, 146, 12, 6.5, SHOE), OUT);
  part(() => ball(99, 146, 12, 6.5, SHOE), OUT);
  disc(54, 143, 2, 1, SHOE[13]); disc(101, 143, 2, 1, SHOE[13]);
  part(() => tube(hx - 1, hy + 18, 77, 70, 6, 7, SKIN), OUT);
  part(() => poly([[62, 66], [72, 63], [84, 63], [94, 66], [99, 76], [95, 112], [61, 112], [57, 76]], SHIRT, (x, y) => 0.76 - (x - 60) / 150, cloth), OUT);
  part(() => poly([[62, 68], [69, 65], [78, 87], [87, 65], [94, 68], [95, 112], [86, 116], [78, 110], [70, 116], [61, 112]], VEST, (x, y) => 0.62 - (x - 58) / 100 - (y - 66) / 240, cloth), OUT);
  line(69, 66, 77, 87, VEST[13], 1); line(87, 66, 79, 87, VEST[5], 1);
  line(78, 88, 78, 109, VEST[2], 1);
  for (const y of [92, 99, 106]) { disc(80.5, y, 1.6, 1.6, rgb("f4cc50")); px(80, y - 1, rgb("fff8c8")); }
  line(64, 98, 72, 97, VEST[3], 1); line(84, 97, 92, 98, VEST[3], 1);
  path([[81, 99], [86, 104], [90, 98]], rgb("e8b830"), 1);
  part(() => { poly([[68, 63], [78, 69], [73, 74]], SHIRT, 0.95); poly([[88, 63], [78, 69], [83, 74]], SHIRT, 0.8); }, SHIRT[0]);
  part(() => {
    poly([[77, 70], [67, 65], [66, 76], [77, 72]], BLACK, 0.34);
    poly([[79, 70], [89, 65], [90, 76], [79, 72]], BLACK, 0.3);
    disc(78, 71, 2.6, 3, BLACK[7]);
  }, OUT);
  line(69, 68, 74, 70, BLACK[12], 1); line(87, 68, 82, 70, BLACK[10], 1);
  part(() => ball(hx - 21, hy + 4, 5, 7, SKIN), OUT);
  part(() => ball(hx + 21, hy + 4, 5, 7, SKIN), OUT);
  disc(hx - 21, hy + 4, 1.6, 3, SKIN[5]); disc(hx + 21, hy + 4, 1.6, 3, SKIN[5]);
  part(() => ball(hx, hy, 21, 23, SKIN, (x, y) => 0.04), OUT);
  const strands = (x, y, u, v) => (noise((x - hx) * 0.55 - (y - hy) * 0.2, (y - hy) * 0.12) - 0.5) * 0.36;
  part(() => {
    ball(hx, hy - 6, 24, 21, HAIR, strands, 0, (x, y) => y < hy - 11 + Math.max(0, x - hx + 4) * 0.12 || Math.abs(x - hx) > 18.5 && y < hy + 1);
    ball(hx - 6, hy - 23, 14, 7, HAIR, strands, -0.25);
    ball(hx + 11, hy - 22, 10, 6, HAIR, strands, 0.3);
  }, OUT);
  path([[hx - 14, hy - 14], [hx - 4, hy - 23], [hx + 8, hy - 24]], HAIR[13], 1);
  path([[hx - 13, hy - 6], [hx - 6, hy - 5]], HAIR[3], 2);
  path([[hx + 5, hy - 5], [hx + 12, hy - 7]], HAIR[3], 2);
  for (const ex of [hx - 9, hx + 9]) {
    disc(ex, hy + 2, 2.4, 3, OUT);
    px(ex - 1, hy, rgb("ffffff")); px(ex, hy, rgb("ffffff"));
    px(ex + 1, hy + 4, HAIR[11]);
    ring(ex, hy + 2, 7, 7, rgb("8c6420"));
    ring(ex, hy + 2, 6, 6, rgb("f0c860"), 2.8, 4.7);
  }
  line(hx - 2, hy + 1, hx + 2, hy + 1, rgb("8c6420"), 1);
  line(hx + 16, hy + 1, hx + 21, hy + 2, rgb("8c6420"), 1); line(hx - 16, hy + 1, hx - 21, hy + 2, rgb("8c6420"), 1);
  path([[hx, hy + 5], [hx - 1, hy + 9], [hx + 2, hy + 10]], SKIN[5], 1);
  line(hx - 4, hy + 15, hx + 3, hy + 15, rgb("7c2c28"), 1); line(hx - 2, hy + 16, hx + 2, hy + 16, SKIN[14], 1);
  disc(hx - 14, hy + 10, 3, 1.6, rgb("f49c80")); disc(hx + 14, hy + 10, 3, 1.6, rgb("f49c80"));
}
function draw(f) {
  const s = Math.sin(f * Math.PI / 24), turn = Math.round(Math.sin(f * Math.PI / 12) * 2);
  const vib = f % 2 ? 1 : -1;
  disc(79, 152, 46, 4, rgb("9ca0b8"));
  figure(-2 - Math.round((s + 1)));
  part(() => { tube(94, 72, 112, 90, 8.5, 6.5, SHIRT, cloth); tube(112, 90, 122, 78, 6.5, 5.5, SHIRT, cloth); }, OUT);
  line(119, 78, 125, 84, VEST[9], 2);
  const bx = 125, by = 74, a = -1.95 + turn * 0.06;
  const ex = bx + Math.cos(a) * 34, ey = by + Math.sin(a) * 34;
  part(() => tube(bx + 2, by + 18, bx, by - 2, 4, 3.4, WOOD, (x, y, t, p) => (noise(p, t * 0.1) - 0.5) * 0.24), OUT);
  part(() => tube(bx, by - 2, ex, ey, 2.4, 2.4, STEEL), OUT);
  part(() => tube(ex, ey, ex + 13, ey - 5 + turn * 0.3, 3.2, 3.2, STEEL), OUT);
  part(() => tube(ex + 12, ey - 8, ex + 14, ey - 1, 3.6, 3.6, STEEL), OUT);
  part(() => ball(bx + 1, by + 6, 7.5, 7, SKIN), OUT);
  line(bx - 4, by + 4, bx + 6, by + 3, SKIN[5], 1); line(bx - 4, by + 8, bx + 6, by + 7, SKIN[5], 1);
  part(() => { tube(62, 72, 45, 90, 8.5, 6.5, SHIRT, cloth); tube(45, 90, 37, 70, 6.5, 5.5, SHIRT, cloth); }, OUT);
  line(32, 72, 40, 69, VEST[9], 2);
  const fx = 35, fy = 62;
  part(() => {
    tube(fx, fy + 8, fx - 1, fy - 8, 2.2, 2.2, STEEL);
    tube(fx - 1, fy - 8, fx - 7 - vib, fy - 16, 2.2, 2.2, STEEL);
    tube(fx - 7 - vib, fy - 16, fx - 8 - vib, fy - 40, 2.2, 1.8, STEEL);
    tube(fx - 1, fy - 8, fx + 5 + vib, fy - 16, 2.2, 2.2, STEEL);
    tube(fx + 5 + vib, fy - 16, fx + 5 + vib, fy - 40, 2.2, 1.8, STEEL);
  }, OUT);
  part(() => ball(fx + 1, fy + 5, 7, 7, SKIN), OUT);
  line(fx - 3, fy + 3, fx + 6, fy + 2, SKIN[5], 1); line(fx - 3, fy + 7, fx + 6, fy + 6, SKIN[5], 1);
  for (let k = 0; k < 2; k++) {
    const p = ((f + k * 8) % 16) / 16;
    ring(fx - 1, fy - 34, 12 + p * 9, 10 + p * 8, NOTE[p < 0.5 ? 1 : 2], 2.65, 3.5);
    ring(fx - 1, fy - 34, 12 + p * 9, 10 + p * 8, NOTE[p < 0.5 ? 1 : 2], -0.36, 0.5);
  }
  for (let k = 0; k < 3; k++) {
    const p = ((f + k * 16) % 48) / 48;
    const x = 18 - p * 6 + Math.sin(p * 8 + k) * 4, y = 52 - p * 40;
    if (p > 0.9) continue;
    part(() => { disc(x, y + 4, 2.6, 2, NOTE[1]); line(x + 3, y - 4, x + 3, y + 4, NOTE[1], 1); path([[x + 3, y - 4], [x + 6, y - 2], [x + 6, y + 1]], NOTE[1], 1); }, NOTE[0]);
    px(x - 1, y + 3, NOTE[3]);
  }
  const p = f % 24;
  if (p < 8) glint(ex + 13, ey - 6, [2, 3, 5, 6, 4, 3, 2, 1][p], rgb("ffffff"), STEEL[9]);
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return char_piano_tuner_hammer_hi;
},
function(){
const coconut_shy_carnival_hi = (() => {
// ヤシの実を狙う縁日の球投げ台　12fps・48コマ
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
function spin(s, cx, cy, ang, dx, dy) {
  dx = dx || 0; dy = dy || 0;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const R = Math.ceil(Math.max(
    Math.hypot(s.x0 - cx, s.y0 - cy), Math.hypot(s.x1 - cx, s.y0 - cy),
    Math.hypot(s.x0 - cx, s.y1 - cy), Math.hypot(s.x1 - cx, s.y1 - cy)));
  for (let y = -R; y <= R; y++) {
    const ty = cy + y + dy;
    if (ty < 2 || ty > N - 3) continue;
    for (let x = -R; x <= R; x++) {
      const tx = cx + x + dx;
      if (tx < 2 || tx > N - 3) continue;
      const u = Math.round(cx + x * ca + y * sa), v = Math.round(cy - x * sa + y * ca);
      if (u < s.x0 || u > s.x1 || v < s.y0 || v > s.y1) continue;
      const c = s.buf[v * N + u];
      if (c) dst[ty * N + tx] = c;
    }
  }
}
const RED = ramp("4c040c 7c0a14 b4161e e43430 ff6c54");
const CREAM = ramp("9c8c74 c8bc9c e8e0c4 fbf6e2 ffffff");
const WOOD = ramp("2c1406 4e280e 764416 a06424 c88c3c ecb864");
const NUT = ramp("1c0c04 361a08 542c0e 784418 9e6428 c89048");
const IRON = ramp("10121c 282c3c 464c60 707890 a8b0c4 e8ecf8");
const GOLD = ramp("5a3804 946408 d09c14 f8d038 fff2a0");
const BALL = ramp("6c6c8c a4a4bc d4d4e0 f4f4f8 ffffff");
const OUT = rgb("160806");
const booth = bake(() => {
  part(() => {
    for (let y = 30; y <= 120; y++) for (let x = 20; x <= 144; x++) {
      const stripe = Math.floor((x - 20) / 14), pleat = Math.sin((x - 20) / 14 * Math.PI * 2 + y * 0.015);
      const l = 0.52 + pleat * 0.18 - (y < 40 ? (40 - y) / 30 : 0) - (y - 30) / 500;
      px(x, y, tone(stripe % 2 ? CREAM : RED, stripe % 2 ? l * 0.9 : l, x, y));
    }
  }, OUT);
  for (const x of [15, 149]) {
    part(() => tube(x, 20, x, 146, 4.5, 4.5, WOOD, (a, b, t, s) => (noise(s, t * 0.08) - 0.5) * 0.3), OUT);
    part(() => ball(x, 17, 6, 6, GOLD), OUT);
  }
  part(() => {
    for (let k = 0; k < 9; k++) {
      const x0 = 18 + k * 14.3, x1 = x0 + 14.3, pal = k % 2 ? CREAM : RED;
      const p = [[x0, 20], [x1, 20], [x1, 34]];
      for (let i = 1; i <= 7; i++) p.push([x1 - i * 2.04, 34 + Math.sin(i / 8 * Math.PI) * 8]);
      p.push([x0, 34]);
      poly(p, pal, (x, y) => 0.72 - Math.abs(x - x0 - 5) / 22 - (y - 20) / 70);
    }
  }, OUT);
  for (let k = 0; k <= 9; k++) { disc(18 + k * 14.3, 35, 2, 2, GOLD[9]); px(17 + k * 14.3, 34, GOLD[12]); }
  part(() => poly([[18, 17], [146, 17], [146, 22], [18, 22]], WOOD, (x, y) => 0.75 - (y - 17) / 10), OUT);
});
const counter = bake(() => {
  disc(82, 151, 74, 5, rgb("9c8c94"));
  part(() => poly([[18, 118], [146, 118], [154, 128], [10, 128]], WOOD, (x, y) => 0.82 - (y - 118) / 60 - (x - 20) / 600, (x, y) => (noise(x * 0.07, y * 0.6) - 0.5) * 0.3), OUT);
  part(() => poly([[11, 128], [153, 128], [151, 150], [13, 150]], WOOD, (x, y) => 0.5 - (y - 128) / 90 - (x - 20) / 700, (x, y) => (noise(x * 0.6, y * 0.06) - 0.5) * 0.36), OUT);
  for (let x = 31; x < 150; x += 20) { line(x, 129, x, 149, WOOD[2], 1); line(x + 1, 129, x + 1, 149, WOOD[11], 1); }
  line(12, 129, 152, 129, WOOD[15], 1);
  part(() => ball(82, 140, 8, 8, RED), OUT);
  disc(82, 140, 4, 4, CREAM[9]); disc(82, 140, 1.6, 1.6, RED[7]);
});
const posts = bake(() => {
  for (const x of [44, 82, 120]) {
    part(() => ball(x, 121, 11, 4, IRON), OUT);
    part(() => tube(x, 119, x, 84, 3, 2.6, IRON), OUT);
    for (const y of [98, 110]) part(() => ball(x, y, 4.2, 2, IRON), OUT);
    ring(x, 82, 11, 4, OUT, 3.14, 6.28); ring(x, 81, 11, 4, IRON[8], 3.14, 6.28);
  }
});
const nut = bake(() => {
  part(() => {
    ball(82, 66, 15, 17, NUT, (x, y) => (noise(x * 0.8 + y * 0.3, y * 0.22) - 0.5) * 0.4 + (hash(x, y) > 0.9 ? 0.2 : 0));
  }, OUT);
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * Math.PI * 2, x = 82 + Math.cos(a) * 14, y = 66 + Math.sin(a) * 16;
    line(x, y, x + Math.cos(a + 0.9) * 3, y + Math.sin(a + 0.9) * 3, NUT[hash(i, 3) > 0.5 ? 11 : 5], 1);
  }
  for (const [x, y] of [[78, 57], [86, 57], [82, 62]]) { disc(x, y, 2, 2.2, NUT[1]); px(x - 1, y - 2, NUT[12]); }
  path([[74, 52], [78, 46], [81, 51], [85, 46], [88, 52]], NUT[13], 1);
});
function ringFront(x) {
  ring(x, 82, 11, 4, OUT, 0, Math.PI);
  ring(x, 81, 11, 4, IRON[12], 0, Math.PI); ring(x, 80, 11, 4, IRON[6], 0.3, Math.PI - 0.3);
  px(x - 6, 84, IRON[15]); px(x - 5, 84, IRON[15]);
}
function ball2(x, y, r) {
  part(() => ball(x, y, r, r, BALL), rgb("3c3c5c"));
  ring(x + r * 0.9, y, r * 1.1, r * 0.85, rgb("d04848"), 2.4, 3.9);
}
const HIT = 20;
function draw(f) {
  blit(booth);
  blit(counter);
  blit(posts);
  const u = f - HIT;
  let ang = 0, lift = 0;
  if (u >= 0 && u < 24) {
    const d = 1 - u / 24;
    ang = Math.sin(u * 0.62) * 0.55 * d * d;
    lift = u < 6 ? [3, 6, 7, 6, 4, 1][u] : 0;
  }
  spin(nut, 82, 80, 0, -38, 0);
  spin(nut, 82, 80, 0, 38, 0);
  spin(nut, 82, 80, ang, Math.round(ang * 4), -lift);
  for (const x of [44, 82, 120]) ringFront(x);
  if (f >= 6 && f < HIT) {
    const t = (f - 6) / (HIT - 6);
    const at = p => [24 + p * 45, 128 - p * 66 - Math.sin(p * Math.PI) * 14, 9.5 - p * 2];
    for (let k = 3; k >= 1; k--) {
      const q = at(Math.max(0, t - k * 0.09));
      disc(q[0], q[1], q[2] - k * 2, q[2] - k * 2, BALL[k < 2 ? 8 : 4]);
    }
    const q = at(t);
    ball2(q[0], q[1], q[2]);
  } else if (f >= HIT && f < HIT + 14) {
    const t = (f - HIT) / 14;
    ball2(69 - t * 32, 62 - Math.sin(t * Math.PI * 0.7) * 18 + t * t * 52, 7.5 + t * 1.5);
  }
  if (u >= 0 && u < 7) {
    glint(70, 61, [8, 12, 10, 8, 6, 4, 2][u], rgb("ffffff"), GOLD[10]);
    for (let i = 0; i < 7; i++) {
      const a = 2 + i * 0.55, r = 8 + u * 3.4;
      line(70 + Math.cos(a) * r, 61 + Math.sin(a) * r, 70 + Math.cos(a) * (r + 4), 61 + Math.sin(a) * (r + 4), GOLD[u < 4 ? 10 : 7], 1);
    }
  }
  ball2(30, 115, 8.5); ball2(134, 115, 8.5); ball2(146, 119, 7);
  if (f < 4 || f >= 36) ball2(24, 126 + (f % 24 < 12 ? 0 : -1), 9);
  for (let k = 0; k <= 8; k++) {
    const on = (Math.floor(f / 4) + k) % 3 === 0, x = 25 + k * 14.3;
    disc(x, 26, 2.4, 2.4, on ? rgb("fff8a0") : rgb("c88810"));
    if (on) { px(x, 26, rgb("ffffff")); ring(x, 26, 3.4, 3.4, GOLD[9]); }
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
return coconut_shy_carnival_hi;
},
function(){
const electric_chestnut_roaster_hi = (() => {
// ドラムが回る卓上の焼き栗焙煎機　12fps・48コマ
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
const RED = ramp("40040a 74080e ac1216 da2420 fa4c34 ff8864 ffd0b8");
const STEEL = ramp("262a3a 4a5064 767e94 aab2c4 dce2ee ffffff");
const WIRE = ramp("060608 14141c 282834 424252 686878 a0a0b0");
const NUT = ramp("200800 421404 6a2808 964010 c06420 e89440 ffd488");
const TAN = ramp("8a5a24 b88440 dcae64 f4d490");
const GLOW = ramp("2a0804 4c1004 7c2004 b03808 e06010");
const OUT = rgb("100408");
const X0 = 36, X1 = 128, CY = 68, R = 38;
const base = bake(() => {
  disc(82, 151, 68, 5, rgb("9890a8"));
  for (const x of [36, 128]) part(() => ball(x, 147, 9, 5, STEEL), OUT);
  part(() => {
    poly([[30, 108], [134, 108], [144, 122], [148, 144], [142, 148], [22, 148], [16, 144], [20, 122]], RED, (x, y) => {
      const u = (x - 82) / 66;
      return 0.6 - u * 0.2 - u * u * u * u * 0.3 + (Math.abs(u + 0.55) < 0.07 ? 0.3 : 0) - Math.max(0, y - 136) / 50 + (y < 113 ? 0.18 : 0);
    });
  }, OUT);
  line(19, 138, 145, 138, STEEL[13], 1); line(19, 139, 145, 139, STEEL[5], 1);
  for (const x of [52, 112]) {
    part(() => ball(x, 127, 9, 9, STEEL), OUT);
    part(() => ball(x, 127, 6, 6, WIRE), OUT);
    line(x, 127, x + (x < 82 ? -4 : 4), 123, STEEL[15], 2);
    for (let i = 0; i < 7; i++) { const a = 2.6 + i * 0.7; px(x + Math.cos(a) * 12, 127 + Math.sin(a) * 12, rgb("ffe0c0")); }
  }
  part(() => poly([[68, 119], [96, 119], [96, 134], [68, 134]], WIRE, 0.14), STEEL[9]);
  part(() => poly([[38, 103], [126, 103], [128, 110], [36, 110]], WIRE, (x, y) => 0.3), OUT);
});
const posts = bake(() => {
  for (const [x, d] of [[25, -1], [139, 1]]) {
    part(() => { tube(x - d * 5, 116, x, 68, 6.5, 5.5, RED); }, OUT);
  }
});
const inside = bake(() => {
  ball((X0 + X1) / 2, CY, 46, R, ramp("140c10 241418 382024 50302c"), null, 0, (x, y) => true);
  poly([[X0, CY - R], [X1, CY - R], [X1, CY + R], [X0, CY + R]], ramp("140a0e 221216 341c20 4c2c28"), (x, y) => 0.25 + (y - CY) / 110);
});
function chestnut(x, y, ang, s) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const m = (u, v) => [x + (u * ca - v * sa) * s, y + (u * sa + v * ca) * s];
  part(() => {
    const p = [m(0, -12), m(5, -8), m(10, -4), m(11, 2), m(8, 7), m(3, 9), m(-3, 9), m(-8, 7), m(-11, 2), m(-10, -4), m(-5, -8)];
    poly(p, NUT, (a, b) => 0.66 - ((a - x) * 0.55 + (b - y) * 0.75) / 24, (a, b) => (noise((a - x) * ca * 0.7 + (b - y) * sa * 0.7 + 9, ((b - y) * ca - (a - x) * sa) * 0.12) - 0.5) * 0.22);
  }, OUT);
  const h = [m(-9, 4), m(-4, 2), m(3, 2), m(9, 4), m(5, 8), m(0, 9), m(-5, 8)];
  poly(h, TAN, (a, b) => 0.7 - ((a - x) + (b - y)) / 30, (a, b) => (hash(a, b) - 0.5) * 0.24);
  path([m(-2, -6), m(1, 0), m(0, 5)], rgb("ffdc80"), 1);
  path([m(-1, -6), m(3, -1)], rgb("200800"), 1);
  disc(m(-5, -4)[0], m(-5, -4)[1], 1.4, 1.4, NUT[18]);
}
const nuts = [[52, 0, 0.0], [70, 9, 0.42], [86, 2, 0.83], [103, 11, 0.2], [114, 3, 0.65], [61, 6, 0.6], [94, 8, 0.95]];
function mesh(f) {
  const off = f * Math.PI / 48;
  for (let k = 0; k < 12; k++) {
    const a = off * 1 + k * Math.PI / 6, z = Math.cos(a);
    if (z <= 0.05) continue;
    const y = Math.round(CY + Math.sin(a) * R);
    line(X0, y, X1, y, WIRE[z > 0.75 ? 9 : 5], 1);
    if (z > 0.5) line(X0, y + 1, X1, y + 1, WIRE[2], 1);
    for (let x = X0 + 8; x < X1; x += 15) px(x, y, WIRE[15]);
  }
  for (let x = X0 + 15; x < X1 - 8; x += 15) {
    line(x, CY - R, x, CY + R, WIRE[6], 1);
    line(x + 1, CY - R + 2, x + 1, CY + R - 2, WIRE[2], 1);
  }
  line(X0, CY - R, X1, CY - R, STEEL[9], 2); line(X0, CY + R - 1, X1, CY + R - 1, STEEL[4], 2);
}
function draw(f) {
  const t = f * Math.PI / 24;
  blit(base);
  blit(posts);
  blit(inside);
  for (let y = 88; y <= 105; y++) for (let x = X0 + 2; x < X1 - 1; x++) {
    const l = (y - 88) / 17 + (noise(x * 0.14, y * 0.2 + Math.sin(t * 2)) - 0.5) * 0.7;
    if (l > 0.35) px(x, y, tone(GLOW, l - 0.15 + Math.sin(t * 4) * 0.05, x, y));
  }
  line(X0 + 6, 103, X1 - 6, 103, rgb("ff9020"), 2); line(X0 + 6, 103, X1 - 6, 103, rgb("ffd860"), 1);
  nuts.forEach(([x, dy, ph], i) => {
    const p = (f / 48 * 2 + ph) % 1;
    let lift;
    if (p < 0.55) lift = p / 0.55;
    else { const q = (p - 0.55) / 0.45; lift = 1 - q * q; }
    const y = 92 - lift * (26 + (i % 3) * 8) - (i % 2) * 3;
    const xx = x + Math.sin(p * Math.PI * 2 + i) * 4;
    chestnut(xx, y, p * Math.PI * 2 * (i % 2 ? 1 : -1) + i, 0.92);
  });
  mesh(f);
  for (const [x, d] of [[X0, -1], [X1, 1]]) {
    part(() => ball(x, CY, 8, R + 3, STEEL), OUT);
    ball(x + d, CY, 4.5, R - 5, ramp("262a3a 4a5064 767e94 aab2c4"));
    part(() => ball(x + d * 2, CY, 6, 8, STEEL), OUT);
    for (let k = 0; k < 4; k++) {
      const a = f * Math.PI / 24 + k * Math.PI / 2;
      if (Math.cos(a) > 0) disc(x + d, CY + Math.sin(a) * (R - 8), 1.8, 1.8, WIRE[4]);
    }
  }
  part(() => ball(147, CY, 6, 9, WIRE), OUT);
  part(() => tube(147, CY, 152, CY + Math.sin(f * Math.PI / 12) * 9, 2.4, 3.2, RED), OUT);
  for (let k = 0; k < 4; k++) {
    const p = ((f + k * 12) % 48) / 48, x0 = 50 + k * 22;
    const top = 32 - p * 18;
    for (let i = 0; i < 16; i++) {
      const y = top + i, x = x0 + Math.sin(i * 0.36 + p * 9 + k) * 4;
      const w = i > 3 && i < 12 ? 3 : 2;
      if (p > 0.82 && (i & 1)) continue;
      if (p < 0.1 && i < 8) continue;
      px(x - 1, y, rgb("9c94ac"));
      for (let j = 0; j < w; j++) px(x + j, y, rgb(j ? "f0ecf8" : "cac4d8"));
    }
  }
  for (let i = 0; i < 8; i++) {
    const p = (f / 24 + hash(i, 2)) % 1, x = 36 + hash(i, 3) * 92 + Math.sin(p * 7 + i) * 4, y = 30 - p * 20;
    if (p < 0.8) glint(x, y, p < 0.4 ? 2 : 1, rgb("ffd870"), rgb("e89420"));
  }
  if (f % 24 < 12) { disc(82, 126, 4, 4, rgb("ff9020")); disc(81, 125, 2, 2, rgb("fff0a0")); }
  else { disc(82, 126, 4, 4, rgb("903808")); px(80, 124, rgb("ffb060")); }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return electric_chestnut_roaster_hi;
},
function(){
const rotary_pattern_stamp_hi = (() => {
// 十二種の絵柄が回る回転イラスト印　12fps・48コマ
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
function spin(s, cx, cy, ang, dx, dy) {
  dx = dx || 0; dy = dy || 0;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const R = Math.ceil(Math.max(
    Math.hypot(s.x0 - cx, s.y0 - cy), Math.hypot(s.x1 - cx, s.y0 - cy),
    Math.hypot(s.x0 - cx, s.y1 - cy), Math.hypot(s.x1 - cx, s.y1 - cy)));
  for (let y = -R; y <= R; y++) {
    const ty = cy + y + dy;
    if (ty < 2 || ty > N - 3) continue;
    for (let x = -R; x <= R; x++) {
      const tx = cx + x + dx;
      if (tx < 2 || tx > N - 3) continue;
      const u = Math.round(cx + x * ca + y * sa), v = Math.round(cy - x * sa + y * ca);
      if (u < s.x0 || u > s.x1 || v < s.y0 || v > s.y1) continue;
      const c = s.buf[v * N + u];
      if (c) dst[ty * N + tx] = c;
    }
  }
}
const WHT = ramp("74789c a4a8c4 ccd0e2 eaedf6 fbfcff ffffff");
const STEEL = ramp("22263a 464c66 727a96 a6aec4 d8deec ffffff");
const RUB = ramp("050508 101016 1e1e28 323240 50505e 7c7c8c");
const PAPER = ramp("b0a488 d4cab0 ece6d2 fbf8ec ffffff");
const BRASS = ramp("5a3404 905c08 c8920e eec62c ffea80");
const OUT = rgb("14101c");
const INKS = ["d8243c", "e88a00", "d8366c", "5c48c8", "188a44", "1c70c8", "3894d0", "e86410", "8c4a20", "b88600", "1488a4", "24943c"].map(rgb);
function motif(n, u, v) {
  const r = Math.hypot(u, v), a = Math.atan2(v, u);
  switch (n) {
    case 0: return r < 0.3 || (r < 0.62 + 0.36 * Math.cos(a * 5 + 1.57) && r > 0.42);
    case 1: return r < 0.5 + 0.5 * Math.pow(Math.abs(Math.cos((a + Math.PI / 2) * 2.5)), 4);
    case 2: { const x = u * 1.15, y = -v * 1.1 + 0.2; const q = x * x + y * y - 0.72; return q * q * q - x * x * y * y * y <= 0; }
    case 3: return r < 0.95 && Math.hypot(u - 0.42, v + 0.28) > 0.72;
    case 4: return (Math.abs(u - v * 0.7) < 0.62 * Math.sqrt(Math.max(0, 1 - (u * 0.7 + v) ** 2 * 0.6)) * (r < 1 ? 1 : 0) && Math.abs(u * 0.7 + v) < 1.1 && Math.abs(u + v * 0.9) > 0.09);
    case 5: return Math.hypot(u + 0.42, (v - 0.55) * 1.4) < 0.42 || Math.hypot(u - 0.5, (v - 0.32) * 1.4) < 0.42 || (Math.abs(u + 0.12) < 0.14 && v < 0.55 && v > -0.75) || (Math.abs(u - 0.8) < 0.14 && v < 0.32 && v > -0.95) || (u > -0.26 && u < 0.94 && Math.abs(v + 0.7 + (u - 0.35) * 0.2) < 0.18);
    case 6: return Math.hypot(u, v + 0.1) < 0.56 || Math.hypot(u + 0.55, v - 0.2) < 0.4 || Math.hypot(u - 0.55, v - 0.2) < 0.4 || (Math.abs(u) < 0.6 && v > 0.1 && v < 0.6);
    case 7: return r < 0.46 || (r > 0.62 && r < 1.04 && Math.cos(a * 8) > 0.55);
    case 8: return Math.hypot(u, (v - 0.38) * 1.25) < 0.52 || Math.hypot(u + 0.68, v + 0.14) < 0.25 || Math.hypot(u + 0.26, v + 0.6) < 0.27 || Math.hypot(u - 0.26, v + 0.6) < 0.27 || Math.hypot(u - 0.68, v + 0.14) < 0.25;
    case 9: return Math.abs(u) < 0.9 && v < 0.7 && v > -0.75 && (v > 0.15 || Math.abs(u) > 0.9 - (0.15 - v) * 0.75 || Math.abs(u) < (v + 0.75) * 0.45);
    case 10: return Math.hypot(u, v - 0.3) < 0.62 || (v < 0.3 && v > -0.95 && Math.abs(u) < (v + 0.95) * 0.46);
    default: return Math.hypot(u, v + 0.46) < 0.4 || Math.hypot(u + 0.46, v - 0.14) < 0.4 || Math.hypot(u - 0.46, v - 0.14) < 0.4 || (Math.abs(u - (v - 0.3) * 0.3) < 0.11 && v > 0 && v < 0.98);
  }
}
function stampAt(n, cx, cy, rx, ry, c, hi) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if (!motif(n, x / rx, y / ry)) continue;
    px(cx + x, cy + y, c);
    if (hi && !motif(n, (x - 1) / rx, (y - 1) / ry)) px(cx + x, cy + y, hi);
  }
}
const body = bake(() => {
  part(() => {
    ball(66, 24, 22, 17, WHT);
    poly([[55, 34], [77, 34], [82, 52], [50, 52]], WHT, (x, y) => 0.8 - (x - 52) / 56, (x, y) => (y > 40 && y % 3 === 0 ? -0.06 : 0));
    ball(66, 52, 24, 6, WHT);
  }, OUT);
  disc(57, 18, 5, 3, rgb("ffffff"));
  ring(66, 33, 17, 4, WHT[5], 0.3, 2.8);
  part(() => poly([[30, 56], [102, 56], [106, 62], [106, 112], [96, 112], [96, 66], [36, 66], [36, 112], [26, 112], [26, 62]], STEEL, (x, y) => 0.66 - (x - 26) / 220 - (y - 56) / 240, (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.14), OUT);
  line(31, 57, 101, 57, STEEL[15], 1); line(27, 63, 27, 110, STEEL[13], 1);
  for (const x of [34, 98]) { part(() => ball(x, 60, 3, 3, STEEL), OUT); line(x - 2, 60, x + 2, 60, STEEL[2], 1); }
  part(() => poly([[37, 67], [95, 67], [95, 110], [37, 110]], STEEL, 0.14), OUT);
});
const gear = bake(() => {
  part(() => {
    const p = [];
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = (i % 4 < 2) ? 17 : 13; p.push([66 + Math.cos(a) * r, 80 + Math.sin(a) * r]); }
    poly(p, STEEL, (x, y) => 0.68 - (x - 66 + y - 80) / 60);
    ball(66, 80, 10, 10, STEEL);
  }, OUT);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; disc(66 + Math.cos(a) * 7, 80 + Math.sin(a) * 7, 1.2, 1.2, STEEL[2]); }
  disc(66, 80, 4, 4, STEEL[3]);
  disc(66, 80, 2.6, 2.6, BRASS[9]); px(65, 79, BRASS[12]);
});
function draw(f) {
  const n = Math.floor(f / 4) % 12, sub = f % 4;
  const snap = [0, 0, 0, -0.45][sub];
  disc(70, 148, 62, 5, rgb("9ca0bc"));
  blit(body);
  spin(gear, 66, 80, -(n - snap) * Math.PI / 6);
  part(() => {
    poly([[38, 96], [94, 96], [96, 101], [96, 126], [90, 132], [42, 132], [36, 126], [36, 101]], RUB, (x, y) => {
      const u = (x - 66) / 30;
      return 0.4 - u * 0.2 - u * u * u * u * 0.2 + (y < 101 ? 0.3 : 0);
    });
  }, OUT);
  const scroll = Math.round((n - snap) * 24);
  for (let k = -2; k <= 2; k++) {
    const cx = 66 + k * 24 - (scroll - n * 24);
    const num = (n + k + 12) % 12;
    if (cx < 46 || cx > 86) continue;
    part(() => poly([[cx - 10, 104], [cx + 10, 104], [cx + 10, 125], [cx - 10, 125]], RUB, Math.abs(cx - 66) < 12 ? 0.54 : 0.34), RUB[0]);
    stampAt(num, Math.round(cx), 115, 8, 8, Math.abs(cx - 66) < 12 ? INKS[num] : RUB[10], Math.abs(cx - 66) < 12 ? rgb("ffc8c0") : RUB[14]);
  }
  for (let x = 40; x < 94; x += 5) { const xx = x + (scroll % 5); line(xx, 97, xx - 1, 101, RUB[2], 1); px(xx + 1, 98, RUB[13]); line(xx, 127, xx, 130, RUB[9], 1); }
  part(() => tube(101, 80, 112, 80, 4, 4, STEEL), OUT);
  part(() => {
    ball(122, 80, 12, 23, RUB);
    ball(117, 80, 9, 23, BRASS);
  }, OUT);
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8 - (n - snap) * Math.PI / 24;
    if (Math.cos(a) < 0.12) continue;
    const y = 80 + Math.sin(a) * 22;
    line(122, y, 132, y, RUB[Math.cos(a) > 0.7 ? 13 : 8], 1);
    line(122, y + 1, 131, y + 1, RUB[1], 1);
  }
  part(() => ball(117, 80, 5, 11, STEEL), OUT);
  line(115, 80, 119, 80 - 7 + sub * 2, STEEL[1], 2);
  part(() => poly([[138, 76], [146, 72], [146, 84], [138, 80]], ramp("80060c c41c24 f85848"), 0.6), OUT);
  if (sub < 2) for (const [dx, dy] of [[138, 57], [141, 100]]) path([[dx - 4, dy + (dy < 80 ? 4 : -4)], [dx, dy], [dx + 5, dy - (dy < 80 ? 1 : -1)]], rgb("58628c"), 2);
  part(() => poly([[104, 118], [150, 122], [146, 152], [100, 147]], PAPER, (x, y) => 0.82 - (x - 100) / 160 - (y - 118) / 140, (x, y) => (hash(x, y) - 0.5) * 0.14), OUT);
  poly([[150, 122], [141, 122], [148, 130]], PAPER, 0.3);
  stampAt(n, 125, 135, 11, 11, INKS[n], 0);
  if (sub < 3) {
    glint(137, 127, [4, 6, 3][sub], rgb("ffffff"), BRASS[10]);
  }
  for (let k = 0; k < 3; k++) {
    const p = ((f + k * 16) % 48) / 48;
    stampAt((n + k * 4 + 3) % 12, 20 + Math.round(Math.sin(p * 6.28 + k) * 3), 34 + k * 30, 5, 5, INKS[(n + k * 4 + 3) % 12], 0);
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
return rotary_pattern_stamp_hi;
},
function(){
const midcentury_slat_credenza_hi = (() => {
// 縦格子引き戸の北欧サイドボード　12fps・48コマ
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
const TEAK = ramp("2a0e04 4a1c08 6e300e 94481a b86428 d8883c f0b060 ffd896");
const LEG = ramp("1c0a04 341408 562410 7c3a18 a45828 cc8040");
const BRASS = ramp("5a3804 946408 d09c14 f8d038 fff2a0");
const CER = ramp("0c3440 145664 208088 38aca8 74d4c4 c4f4e4");
const LEAF = ramp("123c14 20621e 368c2c 5cb83c 96dc58");
const SHADE = ramp("a08458 c8ac78 e8d09c faecc4 fffbe8");
const OUT = rgb("1c0803");
const grain = seed => (x, y) => (noise(x * 0.04 + noise(x * 0.02, y * 0.08) * 3 + seed, y * 0.42) - 0.5) * 0.34 + (noise(x * 0.3, y * 1.6 + seed) - 0.5) * 0.1;
const back = bake(() => {
  disc(82, 148, 72, 4, rgb("9c94a8"));
  for (const [x, d] of [[30, -1], [134, 1], [52, -1], [112, 1]]) {
    const far = x === 52 || x === 112;
    part(() => tube(x, 116, x + d * (far ? 5 : 11), far ? 141 : 149, far ? 3.4 : 5, far ? 1.8 : 2.4, far ? ramp("140603 281006 42200e 5c3014") : LEG), OUT);
    if (!far) { line(x + d * 10, 147, x + d * 11, 150, BRASS[9], 2); }
  }
  part(() => poly([[13, 61], [151, 61], [155, 68], [9, 68]], TEAK, (x, y) => 0.74 - (x - 20) / 520, grain(2)), OUT);
  part(() => poly([[9, 68], [155, 68], [155, 119], [152, 122], [12, 122], [9, 119]], TEAK, (x, y) => 0.5 - (y - 68) / 260, grain(5)), OUT);
  line(10, 68, 154, 68, TEAK[19], 1); line(10, 69, 154, 69, TEAK[11], 1);
  poly([[15, 74], [149, 74], [149, 116], [15, 116]], ramp("1c0a04 2e1208 461e0c"), (x, y) => (y - 74) / 60);
  line(14, 73, 150, 73, TEAK[2], 1); line(14, 117, 150, 117, TEAK[16], 1);
});
function slats(x0, seed) {
  const w = 45;
  part(() => {
    poly([[x0, 74], [x0 + w - 1, 74], [x0 + w - 1, 116], [x0, 116]], TEAK, 0.16);
    for (let i = 0; i < 9; i++) {
      const sx = x0 + 1 + i * 4.8;
      for (let y = 77; y <= 113; y++) {
        const g = grain(seed + i * 7)(y * 1.0, sx + i * 3) * 0.6;
        for (let k = 0; k < 4; k++) px(Math.round(sx) + k, y, tone(TEAK, [0.82, 0.66, 0.52, 0.34][k] + g - (y - 77) / 280, Math.round(sx) + k, y));
      }
      px(Math.round(sx) + 1, 76, TEAK[17]); px(Math.round(sx) + 2, 76, TEAK[14]); px(Math.round(sx) + 1, 114, TEAK[9]); px(Math.round(sx) + 2, 114, TEAK[7]);
    }
    line(x0, 74, x0 + w - 1, 74, TEAK[13], 1); line(x0, 75, x0 + w - 1, 75, TEAK[8], 1);
    line(x0, 115, x0 + w - 1, 115, TEAK[11], 1);
  }, OUT);
}
const left = bake(() => slats(15, 11));
const mid = bake(() => slats(60, 23));
const right = bake(() => slats(105, 37));
const inner = bake(() => {
  line(105, 96, 148, 96, TEAK[11], 2); line(105, 98, 148, 98, OUT, 1);
  const cols = ["c83c3c", "e8a828", "2c8c9c", "e8e0c8", "4c6cb4", "68a048", "d86c30", "c83c3c"].map(rgb);
  let x = 108;
  cols.forEach((c, i) => {
    const h = 15 + ((hash(i, 4) * 6) | 0), w = 3 + (i % 2);
    part(() => { poly([[x, 95 - h], [x + w, 95 - h], [x + w, 95], [x, 95]], c); line(x, 98 - h, x + w, 98 - h, rgb("fff4d8"), 1); }, OUT);
    x += w + 2;
  });
  for (let k = 0; k < 9; k++) {
    part(() => poly([[109 + k * 3, 101 + (k % 3)], [111 + k * 3, 101 + (k % 3)], [111 + k * 3, 115], [109 + k * 3, 115]], cols[(k * 3) % 8]), OUT);
  }
});
const decor = bake(() => {
  part(() => { ball(34, 49, 10, 12, CER, (x, y) => (y % 5 === 0 ? -0.12 : 0)); tube(34, 40, 34, 33, 3.4, 4.4, CER); }, rgb("06202a"));
  path([[34, 33], [33, 24], [27, 17]], LEG[9], 1); path([[34, 32], [39, 24], [46, 20]], LEG[9], 1); path([[33, 25], [34, 15]], LEG[9], 1);
  part(() => {
    for (const [x, y, a] of [[26, 17, 0.7], [30, 22, -0.5], [46, 20, -0.6], [40, 22, 0.5], [34, 14, 1.5], [38, 28, 0.2], [27, 28, 0.4]]) ball(x, y, 6, 3, LEAF, null, a);
  }, rgb("0a2408"));
  const book = (x0, x1, y, p) => part(() => {
    poly([[x0, y], [x1, y], [x1, y + 5], [x0, y + 5]], ramp(p), (x, yy) => 0.75 - (yy - y) / 10);
    line(x1 - 5, y + 2, x1 - 1, y + 2, rgb("f8f0dc"), 2);
  }, OUT);
  book(60, 88, 55, "5c0c10 a42024 e04840 ff8c78");
  book(63, 85, 49, "0c2c54 184c8c 2c78c4 70b4ec");
  book(61, 82, 43, "6c4804 b07c0c e8b428 ffe47c");
  part(() => ball(122, 59, 13, 3.4, BRASS), OUT);
  part(() => tube(122, 57, 122, 40, 2, 2, BRASS), OUT);
  part(() => {
    poly([[110, 20], [134, 20], [143, 42], [101, 42]], SHADE, (x, y) => 0.8 - Math.abs(x - 115) / 60 + (y - 20) / 140, (x, y) => (x % 4 === 0 ? -0.08 : 0));
  }, rgb("4c3414"));
  line(102, 41, 142, 41, rgb("c87c30"), 1); line(111, 21, 133, 21, rgb("c87c30"), 1);
});
function draw(f) {
  const t = f % 48;
  let e = 0;
  if (t >= 6 && t < 18) e = (t - 6) / 12; else if (t >= 18 && t < 32) e = 1; else if (t >= 32 && t < 44) e = 1 - (t - 32) / 12;
  e = e * e * (3 - 2 * e);
  const slide = Math.round(e * 32);
  blit(back);
  blit(inner);
  blit(left);
  blit(right, -slide);
  blit(mid);
  if (slide > 0) {
    line(105 - slide + 45, 75, 105 - slide + 45, 115, OUT, 1);
    blit(right, -slide);
  }
  for (const x of [56, 101, 146 - slide]) {
    part(() => poly([[x - 1, 89], [x + 1, 89], [x + 1, 101], [x - 1, 101]], BRASS, 0.7), OUT);
    px(x - 1, 90, BRASS[12]);
  }
  blit(decor);
  disc(122, 45, 16, 2, rgb("fff0b0"));
  disc(122, 44, 9, 1, rgb("ffffff"));
  for (let k = 0; k < 8; k++) {
    const p = (f / 48 + hash(k, 8)) % 1;
    px(104 + hash(k, 9) * 36, 47 + p * 11, rgb(p < 0.5 ? "ffdc78" : "e8b448"));
  }
  for (const [x, y, k] of [[20, 71, 0], [146, 71, 24], [29, 46, 36]]) {
    const p = (f + k) % 48;
    if (p < 8) glint(x, y, [1, 2, 4, 5, 4, 3, 2, 1][p], rgb("ffffff"), TEAK[20]);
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
return midcentury_slat_credenza_hi;
},
function(){
const handheld_vane_anemometer_hi = (() => {
// 小さな羽根が回る携帯デジタル風速計　12fps・48コマ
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
const YEL = ramp("5c3000 8c5400 c48600 f0b400 ffd61c ffec68 fffcc8");
const BLK = ramp("050508 101018 20202c 343444 52526a 8484a0 c0c0d8");
const STL = ramp("2a3044 525a74 868ea8 bcc4d8 eef2fc");
const LCD = ramp("4c6c48 749860 9cbc7c c4dc9c e4f4bc");
const WIND = [rgb("1458a8"), rgb("2c90e4"), rgb("6cc8ff"), rgb("d0f2ff")];
const OUT = rgb("14100c");
const HX = 82, HY = 46;
const bodyS = bake(() => {
  disc(84, 152, 34, 4, rgb("9498b4"));
  part(() => tube(82, 72, 82, 86, 9, 11, BLK), OUT);
  for (const y of [77, 81]) line(72, y, 92, y, BLK[13], 1);
  part(() => {
    for (let y = 84; y <= 150; y++) {
      const t = (y - 84) / 66;
      let w = t < 0.42 ? 27 - t * 5 : t < 0.62 ? 25 - (t - 0.42) * 30 : 19 + (t - 0.62) * 8;
      if (y < 91) w -= (91 - y) ** 2 / 5;
      if (y > 143) w -= (y - 143) ** 2 / 5;
      for (let x = Math.round(82 - w); x <= 82 + w; x++) {
        const u = (x - 82) / (w || 1);
        px(x, y, tone(YEL, 0.64 - u * 0.2 - u * u * u * u * 0.3 + (Math.abs(u + 0.62) < 0.09 ? 0.24 : 0) - (y > 144 ? 0.18 : 0), x, y));
      }
    }
  }, OUT);
  part(() => {
    poly([[57, 118], [63, 124], [65, 144], [68, 149], [61, 147], [59, 140]], BLK, 0.3);
    poly([[107, 118], [101, 124], [99, 144], [96, 149], [103, 147], [105, 140]], BLK, 0.2);
  }, OUT);
  for (let y = 128; y <= 142; y += 4) { line(60, y, 64, y + 1, BLK[11], 1); line(100, y + 1, 104, y, BLK[8], 1); }
  part(() => poly([[62, 89], [102, 89], [104, 91], [104, 116], [102, 118], [62, 118], [60, 116], [60, 91]], BLK, (x, y) => 0.34 - (y - 89) / 160), OUT);
  poly([[64, 93], [100, 93], [100, 114], [64, 114]], LCD, (x, y) => 0.78 - (y - 93) / 80 + (x + y - 170 < 0 ? 0.14 : 0));
  line(64, 93, 100, 93, LCD[2], 1); line(64, 93, 64, 114, LCD[3], 1);
  for (const [x, c] of [[70, "383848"], [82, "c82c24"], [94, "383848"]]) {
    part(() => ball(x, 128, 5, 4.4, ramp(c === "c82c24" ? "5c0808 98181c d8382c ff7c60" : "101018 282838 484860 7c7c98")), OUT);
  }
  part(() => ball(82, 139, 7, 3, BLK), OUT);
});
const guard = bake(() => {
  part(() => {
    for (let y = -34; y <= 34; y++) for (let x = -34; x <= 34; x++) {
      const d = Math.hypot(x, y);
      if (d > 34.3 || d < 27) continue;
      const bevel = Math.sin((d - 27) / 7.3 * Math.PI);
      px(HX + x, HY + y, tone(YEL, 0.36 + bevel * 0.3 - (x + y) / 150 + (d > 31 && x + y < -30 ? 0.16 : 0), HX + x, HY + y));
    }
  }, OUT);
  ring(HX, HY, 27, 27, OUT);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, x = HX + Math.cos(a) * 30.5, y = HY + Math.sin(a) * 30.5;
    disc(x, y, 1.8, 1.8, BLK[4]); px(x - 1, y - 1, STL[12]);
  }
});
function blade(a) {
  const p = (ang, r) => [HX + Math.cos(a + ang) * r, HY + Math.sin(a + ang) * r];
  part(() => poly([p(-0.18, 6), p(-0.34, 15), p(-0.22, 23), p(0.06, 25), p(0.34, 22), p(0.42, 14), p(0.3, 6)], BLK, (x, y) => 0.5 - ((x - HX) + (y - HY)) / 90), BLK[0]);
  const q = p(-0.28, 15), r = p(-0.17, 22), s = p(0.05, 24);
  path([p(-0.14, 7), q, r, s], BLK[14], 1);
}
function draw(f) {
  const t = f * Math.PI / 24;
  const flow = (y, ph, len, behind) => {
    for (let k = 0; k < 2; k++) {
      const head = ((f * 4 + ph + k * 96) % 192) - 12;
      for (let i = 0; i < len; i++) {
        const x = head - i + 8;
        if (x < 9 || x > 155) continue;
        const yy = y + Math.sin(x * 0.07 + ph) * 3.4;
        const c = WIND[i < 4 ? 3 : i < len * 0.35 ? 2 : i < len * 0.7 ? 1 : 0];
        if (i > len * 0.8 && (i & 1)) continue;
        px(x, yy, c);
        if (i < len * 0.6) px(x, yy + 1, WIND[i < len * 0.3 ? 1 : 0]);
      }
    }
  };
  flow(16, 0, 34); flow(46, 70, 40); flow(74, 130, 30);
  blit(bodyS);
  disc(HX, HY, 27, 27, rgb("dee6f2"));
  ring(HX, HY, 18, 18, rgb("b8c4da")); ring(HX, HY, 23, 23, rgb("c8d2e6"));
  for (let i = 0; i < 3; i++) line(HX, HY, HX + Math.cos(i * 2.094 + 0.52) * 27, HY + Math.sin(i * 2.094 + 0.52) * 27, STL[5], 2);
  const rot = f * Math.PI / 10 * (5 / 4);
  for (let i = 0; i < 5; i++) {
    for (let k = 1; k <= 3; k++) {
      const a = rot + i * Math.PI * 2 / 5 - 0.42 - k * 0.11;
      for (let r = 9; r <= 24; r += (k === 1 ? 1 : 2)) px(HX + Math.cos(a - r * 0.004) * r, HY + Math.sin(a - r * 0.004) * r, rgb(["787c94", "9498b0", "b0b6cc"][k - 1]));
    }
    blade(rot + i * Math.PI * 2 / 5);
  }
  part(() => ball(HX, HY, 7.5, 7.5, STL), OUT);
  disc(HX, HY, 2, 2, YEL[9]);
  blit(guard);
  for (let i = 0; i < 24; i++) {
    const x = 67 + i * 1.3, y = 101 - Math.sin(i * 0.55 - t * 3) * 3 - Math.sin(i * 0.21 + t * 2) * 2;
    px(x, y, rgb("1c3418")); px(x, y + 1, rgb("1c3418"));
  }
  const bars = 4 + Math.round(Math.sin(t * 2) * 2 + Math.sin(t * 5));
  for (let i = 0; i < 8; i++) {
    const h = 2 + (i >> 1);
    for (let x = 0; x < 3; x++) line(68 + i * 4 + x, 112 - (i < bars ? h : 0), 68 + i * 4 + x, 112, rgb("24401c"), 1);
  }
  for (const [x, y] of [[96, 96], [97, 96], [96, 97], [97, 97]]) px(x, y, f % 12 < 6 ? rgb("c02818") : LCD[6]);
  flow(58, 20, 16);
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return handheld_vane_anemometer_hi;
},
function(){
const street_bike_repair_stand_hi = (() => {
// 工具が鎖で下がる街角の自転車修理柱　12fps・48コマ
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
const BLUE = ramp("04184c 0a2c7c 1048b0 1c6cdc 3c96fc 80c2ff d8efff");
const STL = ramp("22283a 464e66 727c96 a6b0c6 dae2f0 ffffff");
const BLK = ramp("08080c 16161e 2a2a34 444452 666678");
const RED = ramp("580408 940c14 d0202a fc5048 ff9480");
const YEL = ramp("7c5000 b88000 f0b808 ffe048 fff6b0");
const GRN = ramp("0a3c1c 12642c 1c9444 38c060 90e8a0");
const STONE = ramp("3c3a44 5a5864 7c7a86 a09ea8 c4c2cc e4e2ea");
const OUT = rgb("08081a");
const stand = bake(() => {
  disc(82, 148, 70, 8, rgb("8c8a9c"));
  part(() => ball(82, 145, 50, 9, STONE, (x, y) => -0.1 + (hash(x, y) - 0.5) * 0.24), OUT);
  part(() => ball(82, 141, 26, 6, STL), OUT);
  for (const [x, y] of [[62, 141], [102, 141], [72, 145], [92, 145]]) { disc(x, y, 2, 1.4, STL[2]); px(x - 1, y - 1, STL[14]); }
  part(() => tube(82, 140, 82, 38, 9, 9, BLUE, (x, y) => (hash(x, y) > 0.97 ? 0.1 : 0)), OUT);
  part(() => ball(82, 37, 11, 8, BLUE), OUT);
  part(() => ball(82, 31, 5, 4, STL), OUT);
  for (const y of [66, 112]) {
    part(() => tube(72, y, 92, y, 4, 4, STL), OUT);
    for (const x of [75, 89]) { disc(x, y, 1.4, 1.4, STL[2]); px(x - 1, y - 1, STL[15]); }
  }
  for (const [x0, y0, x1, y1] of [[88, 42, 122, 30], [88, 56, 122, 44]]) {
    part(() => tube(x0, y0, x1, y1, 4.6, 4.2, BLUE), OUT);
    part(() => tube(x1, y1, x1 + 24, y1, 5.2, 5.2, BLK, (x) => (x % 4 === 0 ? -0.2 : 0.04)), OUT);
    part(() => ball(x1 + 25, y1, 3, 6.5, RED), OUT);
    part(() => ball(x1, y1, 5, 5.4, STL), OUT);
  }
  part(() => tube(78, 52, 27, 52, 3.6, 3.6, BLUE), OUT);
  part(() => ball(26, 52, 5, 5, BLUE), OUT);
  part(() => tube(76, 90, 58, 90, 3, 3, BLUE), OUT);
  part(() => {
    for (let i = 0; i <= 70; i++) {
      const u = i / 70, m = 1 - u;
      const x = m * m * m * 108 + 3 * m * m * u * 134 + 3 * m * u * u * 130 + u * u * u * 113;
      const y = m * m * m * 136 + 3 * m * m * u * 146 + 3 * m * u * u * 70 + u * u * u * 80;
      ball(x, y, 2.4, 2.4, BLK);
    }
  }, OUT);
  part(() => tube(108, 84, 108, 134, 7, 7, RED), OUT);
  part(() => tube(108, 84, 108, 72, 2.4, 2.4, STL), OUT);
  part(() => tube(96, 72, 120, 72, 3.4, 3.4, BLK), OUT);
  part(() => ball(108, 85, 9, 4, STL), OUT);
  part(() => tube(97, 136, 119, 136, 3.6, 3.6, STL), OUT);
  part(() => ball(108, 102, 5.5, 5.5, STL), OUT);
  disc(108, 102, 4, 4, rgb("f8f8ff")); line(108, 102, 111, 99, RED[6], 1); px(108, 102, OUT);
  for (const y of [92, 122]) part(() => tube(91, y, 108, y, 2.4, 2.4, STL), OUT);
  part(() => { poly([[58, 60], [72, 60], [72, 79], [58, 79]], STL, (x, y) => 0.8 - (x - 58 + y - 60) / 60); }, OUT);
  disc(65, 69, 5.4, 5.4, BLUE[9]);
  ring(62, 72, 2.4, 2.4, rgb("ffffff")); ring(69, 72, 2.4, 2.4, rgb("ffffff"));
  path([[62, 72], [64, 66], [68, 66], [69, 72], [65, 72], [64, 66]], rgb("ffffff"), 1);
});
function chain(x0, y0, x1, y1) {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4.2));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    part(() => {
      if (i % 2) line(x, y - 2, x, y + 2, STL[11], 2);
      else { ring(x, y, 2.2, 3, STL[12]); px(x - 1, y - 2, STL[15]); }
    }, OUT);
  }
}
function tool(kind, ax, ay, len, ang) {
  const sx = Math.sin(ang), sy = Math.cos(ang);
  const P = (d, s) => [ax + sx * d + sy * (s || 0), ay + sy * d - sx * (s || 0)];
  const T = (a, b, r0, r1, pal) => part(() => tube(a[0], a[1], b[0], b[1], r0, r1, pal), OUT);
  part(() => ring(ax, ay, 4, 5, STL[10]), OUT);
  const e = P(len);
  chain(ax, ay + 3, e[0], e[1]);
  if (kind === 0) {
    T(P(len + 4), P(len + 30), 3, 3.4, STL);
    part(() => ball(P(len + 4)[0], P(len + 4)[1], 7, 7, STL), OUT);
    const m = P(len - 1);
    disc(m[0], m[1], 3, 3, OUT);
    part(() => ball(P(len + 34)[0], P(len + 34)[1], 7.5, 7.5, STL), OUT);
    const j = P(len + 38), k = P(len + 44);
    line(j[0], j[1], k[0], k[1], OUT, 4);
    disc(j[0], j[1], 2.4, 2.4, OUT);
    line(P(len + 10, 1)[0], P(len + 10, 1)[1], P(len + 27, 1)[0], P(len + 27, 1)[1], STL[15], 1);
  } else if (kind === 1) {
    T(P(len), P(len + 17), 4.6, 4.6, YEL);
    T(P(len + 17), P(len + 21), 3, 3, BLK);
    T(P(len + 21), P(len + 36), 1.8, 1.6, STL);
    line(P(len + 2, 1.5)[0], P(len + 2, 1.5)[1], P(len + 15, 1.5)[0], P(len + 15, 1.5)[1], YEL[3], 1);
    T(P(len + 36), P(len + 38), 2.4, 2, STL);
  } else {
    T(P(len), P(len + 24, -6), 2.4, 2.6, GRN);
    T(P(len), P(len + 24, 6), 2.4, 2.6, GRN);
    part(() => ball(P(len + 2)[0], P(len + 2)[1], 4, 4, STL), OUT);
    T(P(len + 2), P(len - 2), 3, 1.4, STL);
  }
}
function draw(f) {
  const t = f * Math.PI / 24;
  blit(stand);
  tool(2, 66, 92, 14, Math.sin(t * 2 + 2) * 0.09);
  tool(1, 52, 55, 24, Math.sin(t * 2 + 1) * 0.11);
  tool(0, 31, 55, 30, Math.sin(t) * 0.18);
  for (let k = 0; k < 3; k++) {
    const p = (f / 48 + k / 3) % 1, x = 145 - p * 90, y = 92 + k * 8 + Math.sin(p * 10 + k) * 5;
    if (k === 0 && x > 140) continue;
    const c = ramp("5c3410 a86418 e0a028");
    if (x > 120 || x < 40) { poly([[x - 4, y], [x, y - 3], [x + 4, y], [x, y + 2]], c, 0.7 + Math.sin(p * 30) * 0.3); px(x + 5, y + 1, c[0]); }
  }
  for (const [x, y, k] of [[82, 30, 0], [134, 28, 16], [108, 84, 32]]) {
    const p = (f + k) % 48;
    if (p < 9) glint(x - 1, y - 1, [1, 2, 4, 5, 5, 4, 3, 2, 1][p], rgb("ffffff"), BLUE[15]);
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
return street_bike_repair_stand_hi;
},
function(){
const stroboscope_wheel_illusion_hi = (() => {
// 点滅光で車輪が止まるストロボ実験　12fps・48コマ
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
const STL = ramp("14182a 30364c 565e78 868ea8 c0c8da f0f4ff");
const BLUE = ramp("06145c 0c2c98 1450d0 2880fc 60b4ff b0e4ff ffffff");
const WHT = ramp("8c90a8 b8bcd0 dcdeea f8f8fc ffffff");
const BLK = ramp("040408 0c0c14 1a1a26 2e2e3c 484858");
const WOOD = ramp("2c1406 4e280e 764416 a06424 c88c3c ecb864");
const OUT = rgb("08081c");
const CX = 63, CY = 74, R = 45;
const stage = bake(() => {
  disc(82, 147, 70, 6, rgb("8c90ac"));
  part(() => poly([[16, 132], [148, 132], [152, 140], [12, 140]], WOOD, (x, y) => 0.8 - (x - 20) / 500, (x, y) => (noise(x * 0.08, y * 0.7) - 0.5) * 0.3), OUT);
  part(() => poly([[12, 140], [152, 140], [150, 149], [14, 149]], WOOD, (x, y) => 0.45 - (y - 140) / 40, (x, y) => (noise(x * 0.08, y * 0.7) - 0.5) * 0.3), OUT);
  part(() => ball(CX, 134, 26, 6, STL), OUT);
  part(() => tube(CX, 132, CX, 112, 8, 7, STL), OUT);
  part(() => ball(127, 134, 18, 5, BLK), OUT);
  part(() => tube(127, 133, 129, 84, 3.6, 3.6, STL), OUT);
  part(() => ball(CX, CY, R + 6, R + 6, STL), OUT);
});
const rimDots = bake(() => {
  ring(CX, CY, R + 1, R + 1, OUT); ring(CX, CY, R + 2, R + 2, STL[2]);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.39, x = CX + Math.cos(a) * (R + 3.6), y = CY + Math.sin(a) * (R + 3.6);
    disc(x, y, 1, 1, STL[2]); px(x - 1, y - 1, STL[15]);
  }
});
const radius = new Float32Array(N * N), angle = new Float32Array(N * N), cells = [];
for (let y = CY - R; y <= CY + R; y++) for (let x = CX - R; x <= CX + R; x++) {
  const r = Math.hypot(x - CX, y - CY);
  if (r > R + 0.3) continue;
  radius[y * N + x] = r;
  angle[y * N + x] = Math.atan2(y - CY, x - CX) / (Math.PI * 2) + 1;
  cells.push(x, y);
}
function wheel(rot, mode) {
  for (let i = 0; i < cells.length; i += 2) {
    const x = cells[i], y = cells[i + 1], k = y * N + x, r = radius[k];
    const shade = -((x - CX) + (y - CY)) / (R * 6);
    const band = r > 31 ? 16 : r > 17 ? 8 : 4;
    const twist = r > 31 ? 0 : r > 17 ? 0.03 : 0;
    const a = angle[k] - rot - twist;
    if (mode) {
      const s = (a * band % 1 + 1) % 1;
      const edge = Math.abs(r - 31) < 1.2 || Math.abs(r - 17) < 1.2;
      if (edge) dst[k] = BLUE[mode > 1 ? 6 : 4];
      else if (s < 0.5) dst[k] = tone(BLK, 0.2 + shade, x, y);
      else dst[k] = mode > 1 ? tone(BLUE, 0.92 + shade, x, y) : tone(BLUE, 0.78 + shade, x, y);
    } else {
      const smear = Math.sin((a * 5 + r * 0.012) * Math.PI * 2) * 0.14 + (hash(r | 0, 3) - 0.5) * 0.36;
      dst[k] = tone(WHT, 0.2 + smear + shade + (Math.abs(r - 31) < 1 || Math.abs(r - 17) < 1 ? -0.3 : 0), x, y);
    }
  }
}
function lamp(on) {
  part(() => tube(131, 66, 141, 66, 17, 13, STL), OUT);
  part(() => ball(142, 66, 7, 13, STL), OUT);
  part(() => tube(123, 66, 132, 66, 19, 18, BLK), OUT);
  part(() => ball(122, 66, 8, 19, on ? BLUE : STL, (x, y, u, v) => on ? 0.5 - (u * u + v * v) * 0.4 : -0.24 + (Math.abs(u * u + v * v - 0.4) < 0.08 ? 0.2 : 0)), OUT);
  if (!on) { ball(122, 66, 4.5, 12, BLUE, () => -0.25); px(119, 57, rgb("ffffff")); px(120, 56, rgb("ffffff")); }
  for (const x of [134, 138]) line(x, 55, x, 77, STL[3], 1);
  part(() => ball(129, 86, 5, 5, STL), OUT);
  part(() => poly([[129, 45], [139, 45], [137, 51], [131, 51]], ramp("5c0808 a81818 f04030 ff9880"), on ? 0.9 : 0.4), OUT);
}
function draw(f) {
  const ph = f % 8, on = ph < 2, after = ph === 2;
  blit(stage);
  if (on) wheel(0, ph === 0 ? 2 : 1);
  else {
    wheel(ph * 0.083, 0);
    if (after) for (let i = 0; i < cells.length; i += 2) {
      const x = cells[i], y = cells[i + 1], k = y * N + x, r = radius[k];
      const s = (angle[k] - (r > 31 ? 0 : r > 17 ? 0.03 : 0)) * (r > 31 ? 16 : r > 17 ? 8 : 4) % 1;
      if (((x + y) & 1) === 0 && s < 0.5) dst[k] = BLK[9];
    }
  }
  blit(rimDots);
  part(() => ball(CX, CY, 8, 8, STL), OUT);
  part(() => ball(CX, CY, 3, 3, ramp("5c3804 d09c14 fff2a0")), OUT);
  if (on) {
    for (let y = 26; y <= 122; y++) {
      const v = Math.abs(y - 66);
      for (let x = CX + 20; x < 117; x++) {
        const spread = 10 + (117 - x) * 0.72;
        if (v > spread) continue;
        const edge = spread - v < 3;
        if (edge ? ((x + y) & 1) === 0 : ((x + y * 2) % (ph === 0 ? 5 : 8)) === 0) px(x, y, BLUE[edge ? 13 : 10]);
      }
    }
    ring(CX, CY, R + 7, R + 7, BLUE[ph === 0 ? 14 : 10], -1.2, 1.2);
    ring(CX, CY, R + 8, R + 8, BLUE[9], -0.9, 0.9);
  } else {
    for (let k = 0; k < 3; k++) {
      const a = ph * 0.52 + k * 2.094;
      ring(CX, CY, R + 9, R + 9, rgb("6c74a0"), a, a + 0.55);
      const x = CX + Math.cos(a + 0.55) * (R + 9), y = CY + Math.sin(a + 0.55) * (R + 9);
      disc(x, y, 1.6, 1.6, rgb("4c5484"));
    }
  }
  lamp(on);
  if (on) glint(116, 66, ph === 0 ? 11 : 7, rgb("ffffff"), BLUE[13]);
  path([[142, 78], [146, 100], [141, 122], [136, 133]], BLK[6], 2);
  for (let i = 0; i < 8; i++) disc(84 + i * 5, 144, 1.4, 1.4, BLUE[i <= (f % 48) / 6 ? 13 : 3]);
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return stroboscope_wheel_illusion_hi;
},
function(){
const glacial_erratic_boulder_hi = (() => {
// 草原にぽつんと乗る巨大な氷河迷子石　12fps・48コマ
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
const GRASS = ramp("14380e 24581a 388024 58a830 86cc40 bce85c e8fc98");
const SOIL = ramp("1e0e06 381c0c 542c12 72401c 945a2a b87c40");
const ROCK = ramp("44465a 666a7e 8c90a2 b0b4c2 d2d6de ecEef2 ffffff".toLowerCase());
const OUT = rgb("14140c");
const soil = (x, y) => (noise(x * 0.2, y * 0.3) - 0.5) * 0.36 + (hash(x, y) > 0.94 ? 0.2 : hash(x, y) < 0.05 ? -0.2 : 0);
const tile = bake(() => {
  part(() => {
    poly([[10, 112], [82, 140], [82, 155], [10, 127]], SOIL, (x, y) => 0.66 - (y - 112 - (x - 8) * 0.38) / 46, soil);
    poly([[82, 140], [154, 112], [154, 127], [82, 155]], SOIL, (x, y) => 0.38 - (y - 140 + (x - 82) * 0.38) / 50, soil);
  }, OUT);
  for (const [x, y, r] of [[22, 126, 3], [46, 136, 4], [68, 145, 2.6], [104, 141, 3.4], [132, 130, 3], [147, 123, 2]]) part(() => ball(x, y, r, r * 0.75, ROCK, () => -0.2), SOIL[1]);
  part(() => poly([[82, 84], [154, 112], [82, 140], [10, 112]], GRASS, (x, y) => 0.6 - (x - 82) / 500 - (y - 112) / 260, (x, y) => (noise(x * 0.14, y * 0.22) - 0.5) * 0.3 + (noise(x * 0.6, y * 0.5) - 0.5) * 0.2), OUT);
  for (let x = 11; x < 153; x += 2) {
    const y = x <= 82 ? 112 + (x - 10) * 0.388 : 140 - (x - 82) * 0.388;
    const l = 2 + hash(x, 3) * 5;
    line(x, y - 1, x, y + l, GRASS[x <= 82 ? 9 : 5], 1);
    line(x + 1, y - 1, x + 1, y + l * 0.5, GRASS[x <= 82 ? 7 : 3], 1);
  }
  for (let i = 0; i < 150; i++) {
    const u = hash(i, 1), v = hash(i, 2), x = 82 + (u - v) * 68, y = 87 + (u + v) * 25;
    line(x, y, x + (i % 3) - 1, y - 2 - (i % 2), GRASS[i % 4 === 0 ? 16 : i % 3 ? 12 : 5], 1);
  }
  for (const [x, y, c] of [[24, 111, "fff4f8"], [34, 120, "ffe048"], [132, 108, "fff4f8"], [122, 122, "ffe048"], [58, 133, "ff9cc0"], [142, 113, "ff9cc0"]]) {
    for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + a, y + b, rgb(c));
    px(x, y, rgb("e88c00"));
  }
  disc(86, 119, 52, 12, GRASS[3]);
});
const rockPix = [];
const rock = bake(() => {
  const stone = (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.16 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.1 : hash(x, y) < 0.08 ? -0.13 : 0);
  const A = [34, 98], B = [30, 68], C = [46, 42], D = [72, 24], E = [100, 28], F = [122, 46], G = [136, 76], H = [132, 108], I = [110, 123], J = [74, 127], K = [44, 116];
  const m = [64, 56], n = [96, 62], o = [78, 92], p = [114, 88];
  part(() => {
    const face = (pts, l) => {
      poly(pts, ROCK, (x, y) => l + (60 - y) / 420 - (x - 80) / 600, stone);
    };
    face([A, B, C, D, E, F, G, H, I, J, K], 0.5);
    face([C, D, E, n, m], 0.88);
    face([B, C, m, o, A], 0.66);
    face([E, F, G, p, n], 0.54);
    face([m, n, p, o], 0.68);
    face([A, o, J, K], 0.44);
    face([o, p, H, I, J], 0.42);
    face([p, G, H], 0.24);
  }, rgb("22222e"));
  for (const [s, t] of [[C, m], [m, n], [n, E]]) line(s[0], s[1] + 1, t[0], t[1] + 1, ROCK[17], 1);
  line(m[0], m[1], o[0], o[1], ROCK[13], 1); line(n[0], n[1], p[0], p[1], ROCK[11], 1); line(o[0], o[1], p[0], p[1], ROCK[14], 1);
  path([[72, 25], [76, 36], [72, 45], [78, 55], [76, 60]], ROCK[3], 1);
  path([[73, 25], [77, 36], [73, 45], [79, 55]], ROCK[15], 1);
  path([[114, 88], [108, 98], [112, 106], [106, 121]], ROCK[1], 1);
  path([[34, 80], [44, 84], [48, 92]], ROCK[4], 1);
  const lichen = (cx, cy, rx, ry, pal) => {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      if ((x / rx) ** 2 + (y / ry) ** 2 + noise((cx + x) * 0.45, (cy + y) * 0.45) > 1.25) continue;
      px(cx + x, cy + y, pal[hash(cx + x, cy + y) > 0.55 ? 1 : 0]);
    }
  };
  lichen(52, 74, 9, 6, [rgb("8c9c64"), rgb("aebc7c")]);
  lichen(103, 44, 7, 5, [rgb("b8a058"), rgb("d8c478")]);
  lichen(96, 108, 8, 5, [rgb("7c8c5c"), rgb("98a870")]);
  lichen(122, 74, 4, 4, [rgb("9c8844"), rgb("bca85c")]);
});
for (let y = rock.y0; y <= rock.y1; y++) for (let x = rock.x0; x <= rock.x1; x++) {
  const c = rock.buf[y * N + x];
  if (!c) continue;
  const r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
  rockPix.push(x, y, (0xff000000 | (Math.round(b * 0.8) << 16) | (Math.round(g * 0.68) << 8) | Math.round(r * 0.62)) >>> 0);
}
const tufts = [[31, 110, 13], [41, 119, 15], [52, 124, 11], [66, 129, 9], [88, 130, 12], [101, 127, 9], [119, 122, 14], [131, 114, 12], [138, 105, 9], [22, 107, 8], [78, 137, 8], [146, 115, 8]];
function tuft(x, y, h, f) {
  part(() => {
    for (let i = -3; i <= 3; i++) {
      const l = h * 0.78 * (1 - Math.abs(i) * 0.16) + hash(x + i, y) * 2.5;
      const sway = Math.sin(f * Math.PI / 24 + x * 0.06 + i * 0.3) * h * 0.22;
      const tx = x + i * 2.3 + sway, ty = y - l;
      tube(x + i * 1.2, y, tx, ty, 1.3, 0.3, GRASS, () => 0.12 + (i < 0 ? 0.14 : -0.06));
    }
  }, GRASS[1]);
}
function draw(f) {
  blit(tile);
  blit(rock);
  const pos = -54 + (f % 48) * 5.2;
  for (let i = 0; i < rockPix.length; i += 3) {
    const x = rockPix[i], y = rockPix[i + 1];
    const d = Math.hypot((x - pos - (y - 70) * 0.35) / 24, (y - 64 + Math.sin(x * 0.11) * 8) / 60) + (noise((x - pos) * 0.09, y * 0.09) - 0.5) * 0.5;
    if (d < 0.86 || (d < 1.06 && ((x + y) & 1))) dst[y * N + x] = rockPix[i + 2];
  }
  for (const [x, y, h] of tufts) tuft(x, y, h, f);
  for (const [x, y, k] of [[66, 36, 8], [44, 56, 30]]) {
    const p = (f + k) % 48;
    if (p < 8) glint(x, y, [1, 2, 3, 4, 4, 3, 2, 1][p], rgb("ffffff"), rgb("ecf4ff"));
  }
  const bx = 24 + Math.sin(f * Math.PI / 24) * 5, by = 46 + Math.sin(f * Math.PI / 12) * 5, w = f % 4 < 2 ? 5 : 2;
  part(() => { ball(bx - w * 0.6, by, w, 4, ramp("c46000 ffa418 ffe070"), null, 0.5); ball(bx + w * 0.6, by, w, 4, ramp("c46000 ffa418 ffe070"), null, -0.5); }, rgb("3c1c00"));
  line(bx, by - 2, bx, by + 3, rgb("2c1400"), 1);
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return glacial_erratic_boulder_hi;
}
]);
