window.pixelBatch("8421-hi",[
function(){
const japanese_binzasara_hi = (() => {
  // 薄い竹板が波打つように鳴るびんざさら　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const woodH = (x, y) => { const w = (y + noise(x / 22, y / 9) * 9) % 6; return (w < 1.2 ? -0.17 : w < 2.2 ? 0.07 : 0) + (noise(x / 9, y / 1.5) - 0.5) * 0.14; };
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }

  const HINOKI = R("6c3c14 9c6428 c89048 e8bc74 fcdca4 fff4d4"), LACQ = R("480410 7c0c18 bc1c20 ec4430 ff8c6c");
  const CORDR = R("6c0c14 c42028 f86050"), CORDW = R("8c8ca8 d8d8e8 ffffff"), NOTE1 = R("8c1858 e8489c ffa0d0"), NOTE2 = R("143c8c 3c80e0 a0d0ff");
  function slat(i, n, f) {
    const t = i / (n - 1), ang = Math.PI * (1.02 + 0.96 * t);
    const phase = f / 48 * TAU * 2 - t * TAU;
    const wave = Math.pow(Math.max(0, Math.sin(phase)), 2);
    const rad = 45 + wave * 9, cx = 82 + Math.cos(ang) * rad, cy = 96 + Math.sin(ang) * rad;
    const c = Math.cos(ang), s = Math.sin(ang), h = 14, w = 3.4;
    const at = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
    still("slat" + i + "_" + (f % 24), () => {
      poly([at(-h, -w), at(h, -w), at(h, w), at(-h, w)], (x, y) => {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        return tone(HINOKI, 0.6 + u / h * 0.14 - v / w * 0.16 + wave * 0.2 + (noise(u / 9 + i * 7, v / 1.3) - 0.5) * 0.28, x, y);
      });
      line(...at(h - 1, -w + 1), ...at(h - 1, w - 1), "#fff4d4");
      for (const u of [-6, 7]) { const p = at(u, 0); ell(p[0], p[1], 1.4, 1.4, "#6c3c14"); }
    }, "#341a04");
    return [at(-6, 0), at(7, 0)];
  }
  function handle(x, y, s) {
    still("handle" + s, () => {
      tube([[x, y - 4], [x + s * 3, y + 42]], 10, 9, LACQ);
      ell(x, y - 6, 11, 6, sph(x, y - 6, 12, 7, HINOKI, woodH));
      for (const k of [6, 34]) tube([[x + s * k / 14 - 9, y + k], [x + s * k / 14 + 9, y + k]], 2.6, 2.6, R("6c4408 c89020 f8d860 fffcd0"));
      line(x - 5, y + 11, x - 5 + s * 2, y + 30, "#ff8c6c", 2);
      ell(x + s * 3, y + 43, 9, 4, sph(x + s * 3, y + 43, 10, 5, LACQ));
    }, "#20040a");
  }
  function note(x, y, ramp, dbl) {
    still("note" + x + "_" + y, () => {
      ell(x, y, 4.5, 3.4, sph(x, y, 5, 4, ramp), -0.4);
      rect(x + 3, y - 15, 2, 15, ramp[2]);
      if (dbl) { ell(x + 13, y - 3, 4.5, 3.4, sph(x + 13, y - 3, 5, 4, ramp), -0.4); rect(x + 16, y - 18, 2, 15, ramp[2]); line(x + 4, y - 14, x + 17, y - 17, ramp[2], 3); }
      else curve([[x + 4, y - 15], [x + 10, y - 11], [x + 9, y - 5]], ramp[3], 2);
    }, "#20102c", false);
  }
  function scene(f, a) {
    const n = 19, left = [36, 101], right = [128, 101];
    handle(left[0], left[1], -1);
    handle(right[0], right[1], 1);
    const top = [], low = [];
    for (let i = 0; i < n; i++) { const h = slat(i, n, f); low.push(h[0]); top.push(h[1]); }
    // 紅白の紐
    for (const [pts, x0, x1] of [[low, left, right], [top, left, right]]) {
      const all = [[x0[0], x0[1] - 8], ...pts, [x1[0], x1[1] - 8]];
      for (let i = 1; i < all.length; i++) line(all[i - 1][0], all[i - 1][1], all[i][0], all[i][1], i % 2 ? "#e8343c" : "#ffffff", 2);
    }
    for (const [x, s] of [[36, -1], [128, 1]]) {
      const sw = Math.sin(a * 2 + s) * 3;
      still("cord" + s + "_" + (f % 24), () => {
        tube(spline([[x, 97], [x - s * 10, 104], [x - s * 14 + sw, 118], [x - s * 12 + sw * 1.5, 130]], 8), 2.2, 2.2, CORDR, (i, j) => ((j % 6) < 3 ? 0.2 : -0.1));
        tube(spline([[x, 97], [x - s * 17, 100], [x - s * 21 - sw, 112], [x - s * 21 - sw, 122]], 8), 2.2, 2.2, CORDW);
        ell(x, 96, 5, 4, sph(x, 96, 6, 5, CORDR));
      }, "#2c0810", false);
    }
    const b = k => Math.round(Math.sin(a * 2 + k) * 4);
    note(62, 116 + b(0), NOTE1, false); note(88, 134 + b(2), NOTE2, true); note(74, 84 + b(4), NOTE2, false); note(96, 98 + b(1), NOTE1, false);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_binzasara_hi;
},
function(){
const boxing_ring_turnbuckle_hi = (() => {
  // 四隅を締める赤白青のリング金具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.16 : hash(x, y) < 0.08 ? -0.14 : 0);
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
  const stone = (x, y) => (noise(x / 4, y / 4) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.15 : hash(x, y) < 0.07 ? -0.15 : 0);
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylH(y0, y1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  function flat(r, l, tex = none) { return (x, y) => tone(r, l + tex(x, y), x, y); }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const POST = R("1c2034 3c4460 646e8c 929cb8 c4ccde f0f4ff"), PRED = R("4c040c 8c0c14 cc1c20 f44434 ff8c74");
  const PWHT = R("646888 989cb8 ccd0e0 f0f2fa ffffff"), PBLU = R("08104c 122080 1c3cc0 3c6cec 8cb4ff");
  function scene(f, a) {
    const k = f < 20 ? Math.sin(f / 20 * Math.PI / 2) : Math.cos((f - 20) / 28 * TAU * 2) * Math.exp(-(f - 20) / 10);
    const pull = Math.round(k * 7);
    still("post", () => {
      part(() => {
        poly([[70, 16], [94, 16], [94, 140], [70, 140]], cylV(70, 94, POST, brushed));
        ell(82, 16, 12, 5, sph(82, 14, 14, 7, POST));
        for (const y of [22, 62, 102, 134]) { rect(72, y, 21, 2, "#1c2034"); rect(72, y + 2, 21, 1, "#c4ccde"); }
      }, "#0c0e1c");
      part(() => {
        poly([[54, 138], [110, 138], [120, 147], [44, 147]], lin(60, 134, 80, 156, POST, stone));
        poly([[44, 147], [120, 147], [120, 153], [44, 153]], flat(POST, 0.22, speck));
        for (const x of [54, 70, 94, 110]) ell(x, 143, 2.5, 1.8, "#f0f4ff");
      }, "#0c0e1c");
    }, null, false);
    [[42, PRED], [82, PWHT], [122, PBLU]].forEach(([y, pad], i) => {
      for (const s of [-1, 1]) {
        const jx = 82 + s * (32 - pull), jy = y + Math.round(pull * 0.2);
        const ex = 82 + s * 66, ey = y + 9;
        // ロープ
        still("rope" + i + s + "_" + pull, () => {
          const mid = [(jx + s * 26 + ex) / 2, (jy + ey) / 2 + (1 - pull / 7) * 2];
          tube(spline([[jx + s * 24, jy + 1], mid, [ex, ey]], 6), 5.5, 5.5, pad, (x, yy) => ((((x + yy * s) % 7) + 7) % 7 < 2 ? -0.22 : 0.04));
        }, "#14101c");
        // ねじ式の締め金具
        still("fit" + i + s + "_" + pull, () => {
          tube([[82 + s * 10, jy], [jx + s * 6, jy]], 2.6, 2.6, POST, (x) => ((x % 3) === 0 ? -0.3 : 0.1));
          poly([[jx + s * 8, jy - 7], [jx + s * 20, jy - 7], [jx + s * 20, jy + 7], [jx + s * 8, jy + 7]], cylH(jy - 7, jy + 7, POST, brushed));
          for (const d of [8, 20]) rect(jx + s * d - 1, jy - 8, 3, 17, cylH(jy - 8, jy + 8, POST));
          ell(jx + s * 27, jy + 1, 5, 7, sph(jx + s * 27, jy + 1, 6, 8, POST));
          ell(jx + s * 27, jy + 1, 2, 3, "#1c2034");
        }, "#0c0e1c");
      }
      still("pad" + i + "_" + pull, () => {
        const w = 19 - pull * 0.5, h = 15 + Math.max(0, -pull) * 0.3;
        const p = [[82 - w, y - h + 4], [82 - w + 5, y - h], [82 + w - 5, y - h], [82 + w, y - h + 4], [82 + w, y + h - 4], [82 + w - 5, y + h], [82 - w + 5, y + h], [82 - w, y + h - 4]];
        poly(p, cylV(82 - w - 2, 82 + w + 2, pad, soft));
        for (let x = 82 - w + 4; x < 82 + w - 3; x += 4) { px(x, y - h + 4, pad[pad.length - 1]); px(x, y + h - 4, pad[1]); }
        rect(82 - w + 1, y - 2, 2 * w - 1, 5, cylV(82 - w, 82 + w, pad.slice(0, 6)));
        line(82 - w + 6, y - h + 7, 82 - w + 6, y - 6, "#ffffff", 2);
        for (const d of [-8, 8]) { ell(82 + d, y, 2.6, 2.6, sph(82 + d, y, 3, 3, POST)); }
      }, "#14040c");
    });
    if (f >= 18 && f < 30) {
      const r = 1 - (f - 18) / 12;
      for (const s of [-1, 1]) for (const y of [24, 62, 104]) line(82 + s * (30 + (1 - r) * 8), y, 82 + s * (36 + (1 - r) * 14), y - 5, "#ffd840", 2);
    }
    twink(f, 34, 72, 34, 7, "#ffe0c8", "#8c0c14"); twink(f, 2, 92, 114, 6, "#c0d8ff", "#122080");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boxing_ring_turnbuckle_hi;
},
function(){
const japanese_maekake_apron_hi = (() => {
  // 紺帆布に赤紐を結ぶ老舗の商店前掛け　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const weave = (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.04) + (noise(x / 7, y / 7) - 0.5) * 0.12;
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylH(y0, y1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const AI = R("04081c 0a1438 122258 1c347c 2c4c9c 4c70bc"), WH = R("7c80a0 b4b8d0 e4e6f2 ffffff");
  const CRED = R("500810 8c1018 c82028 f44c40 ffa080"), KIN = R("8c5c10 d89c2c ffd868");
  function scene(f, a) {
    const sway = Math.sin(a * 2);
    const off = () => 0;
    // 腰紐の垂れ
    for (const [x, s] of [[36, -1], [128, 1]]) {
      const q = Math.round(Math.sin(a * 2 + s) * 3);
      still("strap" + s + "_" + q, () => {
        const pts = spline([[x, 34], [x + s * 14, 48], [x + s * 16 + q * 0.5, 70], [x + s * 13 + q, 94]], 8);
        tube(pts, 6, 5, CRED);
        for (let i = 2; i < pts.length - 2; i += 4) tube([[pts[i][0] - 4, pts[i][1] - 3], [pts[i][0] + 4, pts[i][1] + 2]], 2, 2, WH);
        const e = pts[pts.length - 1];
        for (let k = -5; k <= 5; k += 2) line(e[0] + k * 0.5, e[1] + 3, e[0] + k + q * 0.4, e[1] + 16 + (k & 2), k % 4 ? "#f44c40" : "#ffffff");
        ell(e[0], e[1] + 3, 6, 3.5, sph(e[0], e[1] + 3, 7, 5, KIN));
      }, "#28040a");
    }
    // 帆布
    still("cloth", () => {
      for (let y = 40; y <= 128; y++) {
        const o = off(82, y), half = 50 + (y - 40) * 0.09;
        for (let x = Math.round(82 - half); x <= 82 + half; x++) {
          const fold = Math.sin((x - 82) / 13) * 0.16 * ((y - 36) / 90);
          px(x + o, y, tone(AI, 0.6 - (x - 82) / 190 - (y - 40) / 420 + fold + weave(x, y) * 0.8, x + o, y));
        }
      }
      for (let x = 36; x <= 128; x += 5) { px(x + off(82, 45), 45, "#8ca8e0"); px(x + 1 + off(82, 45), 45, "#8ca8e0"); px(x + off(82, 123), 123, "#8ca8e0"); px(x + 1 + off(82, 123), 123, "#8ca8e0"); }
      // 丸に波の紋
      const cy = 82, ox = off(82, cy);
      for (let y = cy - 30; y <= cy + 30; y++) for (let x = 52; x <= 112; x++) {
        const dx = x - 82, dy = y - cy, d = Math.hypot(dx, dy);
        let on = d > 23 && d < 29;
        if (d < 19) {
          for (const [wx, wy] of [[-10, 9], [10, 9], [0, 0], [-20, 0], [20, 0], [-10, -9], [10, -9]]) {
            const r = Math.hypot(dx - wx, dy - wy - 4);
            if (dy - wy - 4 <= 0 && r < 11) on = r % 4 < 2;
          }
        }
        if (on) px(x + ox, y, tone(WH, 0.85 - (dx + dy) / 130 + weave(x, y) * 0.6, x + ox, y));
      }
    }, "#02040c");
    // 白い房
    part(() => {
      for (let i = 0; i < 17; i++) {
        const x = 31 + i * 6.3, o = off(82, 128);
        const q = Math.sin(a * 2 - i * 0.22) * 4.5;
        const end = 148 + (i % 2) * 2;
        for (let y = 129; y <= end; y++) {
          const cx = Math.round(x + o + q * ((y - 129) / 19) ** 1.4);
          for (let k = -2; k <= 2; k++) px(cx + k, y, tone(WH, 0.66 - k * 0.19 - ((y + i) % 5 === 0 ? 0.22 : 0), cx + k, y));
        }
      }
      const o = off(82, 128);
      rect(28 + o, 127, 109, 4, cylH(127, 131, WH));
    }, "#20243c");
    // 紅白のねじり紐と結び目
    still("belt", () => {
      const belt = spline([[19, 30], [34, 36], [56, 39], [82, 40], [108, 39], [130, 36], [145, 30]], 10);
      tube(belt, 6.5, 6.5, CRED);
      for (let i = 3; i < belt.length - 3; i += 5) tube([[belt[i][0] - 3, belt[i][1] - 5], [belt[i][0] + 3, belt[i][1] + 5]], 2.2, 2.2, WH);
    }, "#28040a");
    const y = 34 + Math.round(sway);
    still("knot" + y, () => {
      for (const s of [-1, 1]) {
        tube(spline([[82, y], [82 + s * 16, y - 18], [82 + s * 27, y - 11], [82 + s * 18, y - 1], [82, y + 2]], 8), 5.5, 5.5, s < 0 ? CRED : WH, (x, j) => (((x + j) % 8) < 3 ? -0.18 : 0.06));
      }
      ell(82, y, 9, 8, sph(82, y, 10, 9, CRED)); curve([[76, y - 4], [82, y], [87, y + 5]], "#ffffff", 3);
    }, "#28040a");
    twink(f, 6, 52, 60, 5, "#c0d8ff", "#1c347c"); twink(f, 30, 116, 104, 5, "#c0d8ff", "#1c347c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_maekake_apron_hi;
},
function(){
const thai_pandan_iced_tea_hi = (() => {
  // 結んだ緑のパンダン葉が香る翡翠茶杯　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const speck = (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.16 : hash(x, y) < 0.08 ? -0.14 : 0);
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const stone = (x, y) => (noise(x / 4, y / 4) - 0.5) * 0.22 + (hash(x, y) > 0.94 ? 0.15 : hash(x, y) < 0.07 ? -0.15 : 0);
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
  }
  function flat(r, l, tex = none) { return (x, y) => tone(r, l + tex(x, y), x, y); }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  function tube(p, r0, r1, r, tex = none) {
    const lens = [0];
    for (let i = 1; i < p.length; i++) lens.push(lens[i - 1] + (Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) || 0.001));
    const total = lens[p.length - 1], m = Math.max(r0, r1) + 1, hit = new Map();
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = lens[i] - lens[i - 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
          let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (L * L);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, w = r0 + (r1 - r0) * (lens[i - 1] + t * L) / total + 0.3, k = (ex * ex + ey * ey) / (w * w);
          if (k > 1) continue;
          const key = y * 1024 + x, old = hit.get(key);
          if (!old || k < old[0]) hit.set(key, [k, ex / w, ey / w, x, y]);
        }
      }
    }
    for (const [k, nx, ny, x, y] of hit.values()) {
      const l = 0.12 + 0.84 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * Math.sqrt(1 - k));
      px(x, y, tone(r, l + tex(x, y), x, y));
    }
  }
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const PANDA = R("0a2c10 14501c 28782c 48a434 7ccc40 bcec70"), TEAG = R("2c6c1c 4c9c28 7cc434 aede4c d4f478 f4ffb8");
  const GLS = R("5c8ca0 90bcc8 c4e4e8 ecfcfc ffffff"), ICE = R("8cc0b0 bce4d4 e4f8ec ffffff");
  const CORK = R("2c1408 542c12 805020 ac7834 d4a454");
  const gx = y => 41 + (y - 46) * 0.12;
  function blade(key, p, w, tipW) {
    still(key, () => {
      const q = spline(p, 14);
      const L = [], Rr = [];
      q.forEach((pt, i) => {
        const n = q[Math.min(q.length - 1, i + 1)], m = q[Math.max(0, i - 1)];
        const dx = n[0] - m[0], dy = n[1] - m[1], l = Math.hypot(dx, dy) || 1, s = i / (q.length - 1);
        const hw = w * Math.min(1, (1 - s) / tipW + 0.04);
        L.push([pt[0] - dy / l * hw, pt[1] + dx / l * hw]); Rr.push([pt[0] + dy / l * hw, pt[1] - dx / l * hw]);
      });
      poly(L.concat(q.slice().reverse()), lin(40, 10, 130, 80, PANDA.slice(3), (x, y) => (noise((x + y) / 2, (x - y) / 14) - 0.5) * 0.22));
      poly(q.concat(Rr.slice().reverse()), lin(40, 10, 130, 80, PANDA.slice(0, 8), soft));
      path(q, "#bcec70");
    }, "#061c08");
  }
  function cube(cx, cy, s, ang) {
    const c = Math.cos(ang), n = Math.sin(ang);
    const P = (u, v) => [cx + u * c - v * n, cy + u * n + v * c];
    part(() => {
      poly([P(-s, -s * 0.6), P(0, -s), P(s, -s * 0.6), P(0, -s * 0.15)], flat(ICE, 0.95));
      poly([P(-s, -s * 0.6), P(0, -s * 0.15), P(0, s), P(-s, s * 0.55)], lin(cx - s, cy - s, cx + s, cy + s, ICE));
      poly([P(0, -s * 0.15), P(s, -s * 0.6), P(s, s * 0.55), P(0, s)], flat(ICE, 0.3, soft));
      line(...P(-s + 3, -s * 0.3), ...P(-s + 3, s * 0.3), "#ffffff", 2);
    }, "#4c9c74", false);
  }
  function scene(f, a) {
    still("coaster", () => {
      part(() => {
        ell(82, 145, 58, 9, cylV(24, 140, CORK, speck));
        ell(82, 141, 58, 9, lin(40, 132, 110, 154, CORK, stone));
        ell(82, 141, 46, 6, flat(CORK, 0.4, stone));
      }, "#1c0c04");
    }, null, false);
    const bob = Math.sin(a) * 2.2, tilt = Math.sin(a * 2) * 0.07;
    still("back", () => {
      ell(82, 46, 42, 10, flat(GLS, 0.6));
      ell(82, 46, 37, 7, flat(GLS, 0.2));
    }, "#24485c", false);
    still("tea", () => {
      for (let y = 58; y <= 134; y++) for (let x = Math.round(gx(y) + 4); x <= 164 - gx(y) - 4; x++) {
        const u = (x - 82) / (82 - gx(y) - 4);
        px(x, y, tone(TEAG, 0.78 - (y - 58) / 150 - u * u * 0.3 + (u < -0.55 ? 0.14 : 0) + soft(x, y), x, y));
      }
      ell(82, 134, 82 - gx(134) - 4, 6, flat(TEAG, 0.34));
    }, null, false);
    cube(64, Math.round(73 + bob), 14, -0.22 + tilt);
    cube(100, Math.round(78 - bob), 13, 0.3 - tilt);
    cube(80, Math.round(101 + bob * 0.6), 12, 0.1 + tilt);
    // 液面
    const ys = 60;
    for (let x = Math.round(gx(ys) + 4); x <= 164 - gx(ys) - 4; x++) {
      const y = ys + Math.round(Math.sin(x / 9 + a * 2) * 1.6);
      px(x, y, "#f4ffb8"); px(x, y + 1, "#f4ffb8"); px(x, y + 2, "#aede4c");
      if (Math.sin(x / 5 - a * 3) > 0.7) px(x, y - 1, "#ffffff");
    }
    // パンダンの葉と結び目
    const lean = Math.round(Math.sin(a) * 2);
    blade("a" + lean, [[86, 112], [92, 70], [100, 42], [116 + lean, 22], [142 + lean, 18]], 9, 0.45);
    blade("b" + lean, [[86, 90], [90, 50], [82 + lean, 26], [62 + lean, 14], [40 + lean, 18]], 8, 0.4);
    blade("c" + lean, [[94, 58], [112, 46], [128 + lean, 48], [144 + lean, 62]], 7, 0.5);
    still("knot", () => {
      tube(spline([[84, 44], [98, 32], [108, 40], [100, 52], [88, 46], [94, 36], [110, 34]], 10), 4.5, 4.5, PANDA, (x, y) => (((x - y) % 6) === 0 ? 0.2 : 0));
      ell(97, 42, 6, 5, sph(97, 42, 7, 6, PANDA)); curve([[93, 40], [98, 42], [101, 46]], "#bcec70");
    }, "#061c08");
    // 前面のガラス
    still("front", () => {
      part(() => {
        for (const s of [-1, 1]) {
          const X = y => (s < 0 ? gx(y) : 164 - gx(y));
          poly([[X(46), 46], [X(46) - s * 3, 46], [X(137) - s * 3, 137], [X(137), 137]], flat(GLS, s < 0 ? 0.8 : 0.45));
        }
        for (let i = 0; i < 180; i++) {
          const t = i / 179 * Math.PI, x = 82 + Math.cos(t) * (82 - gx(137)), y = 137 + Math.sin(t) * 7;
          rect(x - 1, y - 1, 3, 3, flat(GLS, 0.55 - Math.cos(t) * 0.35));
          rect(82 + Math.cos(t) * 41 - 1, 46 + Math.sin(t) * 10 - 1, 3, 3, flat(GLS, 0.75 - Math.cos(t) * 0.25));
        }
      }, "#24485c", false);
      line(48, 66, 54, 124, "#ffffff", 3); line(55, 66, 56, 80, "#ecfcfc", 2); line(112, 108, 110, 130, "#d4f478", 2);
    }, null, false);
    for (const [x, y, o] of [[50, 96, 0], [112, 76, 16], [106, 120, 30], [61, 116, 40]]) {
      const s = ((f + o) % 48) / 48, dy = s > 0.7 ? Math.round((s - 0.7) * 26) : 0;
      part(() => { ell(x, y + dy, 2.2, 2.8, sph(x, y + dy, 3, 4, GLS)); px(x - 1, y + dy - 1, "#ffffff"); }, "#3c7c60", false);
    }
    twink(f, 8, 58, 62, 7, "#f4ffb8", "#48a434"); twink(f, 24, 116, 94, 6, "#ecfcfc", "#3c7c8c"); twink(f, 38, 72, 92, 5, "#ecfcfc", "#3c7c60");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thai_pandan_iced_tea_hi;
},
function(){
const mini_wooden_loom_toy_hi = (() => {
  // 虹色毛糸を通す子ども用の小さな織り機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N), pool = [];
  let tgt = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorMemo = {}, partMemo = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = colorMemo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colorMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function R(s) {
    const c = s.split(" ").map(h => C("#" + h)), r = [c[0]];
    for (let i = 1; i < c.length; i++) r.push(mix(c[i - 1], c[i], 0.5), c[i]);
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * s + (c - a) * t + (a - b - c + d) * s * t;
  }
  // 質感（明るさの増減）
  const woodH = (x, y) => { const w = (y + noise(x / 22, y / 9) * 9) % 6; return (w < 1.2 ? -0.17 : w < 2.2 ? 0.07 : 0) + (noise(x / 9, y / 1.5) - 0.5) * 0.14; };
  const woodV = (x, y) => woodH(y, x);
  const none = () => 0;
  // 塗り方
  function sph(cx, cy, rx, ry, r, tex = none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.1 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * u + v * v > 0.7 && u + v > 0.6) l += 0.14;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylV(x0, x1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  function cylH(y0, y1, r, tex = none) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1)), z = Math.sqrt(1 - u * u);
      let l = 0.12 + 0.84 * Math.max(0, -0.55 * u + 0.74 * z);
      if (u > 0.82) l += 0.16;
      return tone(r, l + tex(x, y), x, y);
    };
  }
  // 図形（整数画素のみ）
  function px(x, y, f) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const c = typeof f === "function" ? f(x, y) : C(f);
    if (!c) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, f);
  }
  function ell(cx, cy, rx, ry, f, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, f);
      }
    }
  }
  function poly(p, f) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.4); y <= Math.floor(hi + 0.4); y++) {
      const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, f);
    }
  }
  function line(x0, y0, x1, y1, f, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, f); else rect(x - o, y - o, w, w, f);
    }
  }
  function path(p, f, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], f, w); }
  function spline(p, n = 10) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, f, w = 1) { path(spline(p), f, w); }
  // 折れ線に沿った丸い管（半径 r0→r1）
  // 部品：一時層に描き、輪郭と落ち影を付けて重ねる
  function build(draw) {
    const prev = tgt, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    tgt = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 2); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
        else if (y > 3 && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) sh.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    tgt = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function mark(i) {
    const x = i % N, y = (i - x) / N;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function blit(L, edge, shadow) {
    if (shadow) for (const i of L.sh) { const c = tgt[i]; if (c) tgt[i] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    if (edge) { const e = C(edge); for (const i of L.ol) { tgt[i] = e; mark(i); } }
    for (let k = 0; k < L.idx.length; k++) { tgt[L.idx[k]] = L.col[k]; mark(L.idx[k]); }
  }
  function part(draw, edge = "#2a1830", shadow = true) { blit(build(draw), edge, shadow); }
  function still(key, draw, edge = "#2a1830", shadow = true) { blit(partMemo[key] || (partMemo[key] = build(draw)), edge, shadow); }
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const PINE = R("6c4420 a87440 d4a468 f0cc94 fce8c0 fffaea"), WARP = R("8c90ac c8cce0 ffffff");
  const YARN = ["5c0c1c c42438 f4606c", "7c3404 e0780c ffb048", "7c5c04 e4b810 ffe868", "0c4c1c 24a040 74e078", "08487c 1c90d8 70d0ff", "1c1868 4444c8 8c90ff", "4c1068 9838c0 dc8cf0"].map(R);
  function weft(y, x0, x1, ramp, phase) {
    for (let x = x0; x <= x1; x++) {
      const over = (((x - 44) / 8 | 0) + phase) & 1, u = ((x - 44) % 8) / 8;
      for (let k = 0; k < 7; k++) px(x, y + k + (over ? 0 : 1), tone(ramp, 0.62 - Math.abs(k - 2) * 0.11 + (over ? 0.2 : -0.12) * Math.sin(u * Math.PI) + (hash(x, k) - 0.5) * 0.16, x, y + k));
    }
  }
  function frame() {
    for (const x of [22, 126]) part(() => {
      poly([[x, 18], [x + 16, 18], [x + 16, 150], [x, 150]], cylV(x - 3, x + 19, PINE, woodV));
    }, "#2c1808");
    for (const y of [20, 130]) part(() => {
      poly([[14, y], [150, y], [150, y + 16], [14, y + 16]], cylH(y - 3, y + 19, PINE, woodH));
      for (const x of [14, 148]) rect(x, y + 1, 3, 14, "#a87440");
    }, "#2c1808");
    for (const x of [30, 134]) for (const y of [28, 138]) part(() => {
      ell(x, y, 5, 5, sph(x, y, 6, 6, PINE)); ell(x, y, 2, 2, "#6c4420"); px(x - 1, y - 1, "#fffaea");
    }, "#2c1808");
    for (let x = 45; x <= 120; x += 8) for (const y of [36, 130]) part(() => { rect(x - 1, y - 3, 3, 6, cylV(x - 1, x + 2, PINE)); }, "#2c1808", false);
  }
  function scene(f, a) {
    still("frame", frame, null, false);
    still("warp", () => {
      for (let x = 45; x <= 120; x += 8) for (let y = 36; y <= 130; y++) { px(x, y, "#ffffff"); px(x + 1, y, "#c8cce0"); px(x + 2, y, "#8c90ac"); }
    }, null, false);
    const pass = f < 24 ? 0 : 1, t = (f % 24) / 24;
    const e = Math.max(0, Math.min(1, (t - 0.1) / 0.7)), k = e * e * (3 - 2 * e);
    const dir = pass ? -1 : 1;
    const sx = Math.round(pass ? 112 - k * 60 : 52 + k * 60);
    const done = 4 + pass;
    for (let i = 0; i < done; i++) still("row" + i, () => weft(120 - i * 8, 41, 124, YARN[i], i), "#24102c", false);
    // 通りかけの段
    const ry = 120 - done * 8;
    const reach = dir > 0 ? [41, Math.min(124, sx)] : [Math.max(41, sx), 124];
    const puffy = t > 0.8 ? Math.round(Math.sin((t - 0.8) / 0.2 * Math.PI) * 2) : 0;
    if (reach[1] - reach[0] > 2) part(() => weft(ry - puffy, reach[0], reach[1], YARN[done], done), "#24102c", false);
    // 木のシャトル
    const sy = ry + 2;
    part(() => {
      poly([[sx - 26, sy], [sx - 15, sy - 9], [sx + 15, sy - 9], [sx + 26, sy], [sx + 15, sy + 9], [sx - 15, sy + 9]], cylH(sy - 11, sy + 11, PINE, woodH));
      ell(sx, sy, 14, 5.5, "#6c4420");
      for (let x = -11; x <= 11; x++) for (let y = -5; y <= 5; y++) if ((x / 12) ** 2 + (y / 5) ** 2 <= 1) {
        const band = Math.floor((x + y + 40) / 4) % 7;
        px(sx + x, sy + y, tone(YARN[band], 0.62 - y / 12, sx + x, sy + y));
      }
      for (const s of [-1, 1]) ell(sx + s * 19, sy, 2, 2, "#6c4420");
      line(sx - 15, sy - 7, sx + 15, sy - 7, "#fffaea");
    }, "#2c1808");
    curve([[sx - dir * 24, sy + 1], [sx - dir * 34, sy + 8], [sx - dir * 40, sy + 4]], YARN[done][2], 2);
    twink(f, 20, sx, ry - 4, 7, "#fff2a0", "#8c6410"); twink(f, 44, sx, ry - 4, 7, "#fff2a0", "#8c6410");
    twink(f, 8, 70, 112, 4, "#ffffff", "#6c4420");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); tgt = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_wooden_loom_toy_hi;
},
function(){
const moving_sand_art_frame_hi = (() => {
  // 色砂が山を描く砂絵のガラス額飾り　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = M("3a1c10 5c2f17 824622 a9622f ca8442 e6aa62 f6cd8a", TX.soft, 0.6);
  const BRASS = M("6a4310 a5731c d8a834 f6d66a fff3b4", TX.brushed, 1);
  const CX = 82, CY = 76, RO = 64, RI = 50;
  function frame() {
    // 足
    for (const s of [-1, 1]) {
      poly([[CX + s * 24, 130], [CX + s * 44, 122], [CX + s * 54, 148], [CX + s * 34, 150]], WOOD, 0.48);
      line(CX + s * 34, 132, CX + s * 43, 146, "#5c2f17", 1);
      ell(CX + s * 44, 149, 13, 4, WOOD);
    }
    // 丸い木枠（断面が丸い輪）と年輪の木目
    area(CX - RO, CY - RO, CX + RO, CY + RO, WOOD, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (r > RO || r < RI) return null;
      const u = (r - (RO + RI) / 2) / ((RO - RI) / 2), a = Math.atan2(dy, dx);
      const nx = Math.cos(a) * u * 0.85, ny = Math.sin(a) * u * 0.85;
      const grain = r * 0.55 + noise(a * 5, r * 0.08) * 4.5;
      return lit(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), WOOD.spec) + (grain - Math.floor(grain) < 0.2 ? -0.13 : 0.02);
    });
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4, x = CX + Math.cos(a) * 57, y = CY + Math.sin(a) * 57;
      ell(x, y, 4, 4, BRASS);
      line(x - 2, y + 2, x + 2, y - 2, "#6a4310", 1);
    }
  }
  const skyRamp = ["#d9f3fb", "#c6eaf8", "#b0dff4", "#9ad2ee"].map(C);
  function inGlass(x, y) { return (x - CX) * (x - CX) + (y - CY) * (y - CY) < RI * RI; }
  function ridge(x, peaks) {
    let h = 999;
    for (const [px, py, k] of peaks) h = Math.min(h, py + Math.abs(x - px) * k);
    return h + (noise(x * 0.3, 2) - 0.5) * 4;
  }
  const BLUE = M("173a6e 22569a 2f78c4 4f9ce0 8cc4f0", TX.speck);
  const DEEP = M("101f4a 182e66 23428a 355cae", TX.speck);
  const GOLD = M("8a5412 bd7c1c e3a62c f6c948 ffe58a", TX.speck);
  const SNOW = M("a9bcd6 cfdced eef5fc ffffff", TX.speck);
  // 液と砂の層（砂丘の高さ grow ごとに一度だけ描く）
  function sand(grow) {
    for (let y = CY - RI; y <= CY + RI; y++) for (let x = CX - RI; x <= CX + RI; x++) {
      if (!inGlass(x, y)) continue;
      const v = (y - (CY - RI)) / (RI * 2) * 4 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5);
      let c = skyRamp[Math.max(0, Math.min(3, Math.floor(v)))];
      const back = ridge(x, [[56, 72, 0.9], [100, 66, 0.85], [128, 84, 0.7]]);
      const mid = ridge(x, [[45, 92, 0.6], [80, 80 - grow * 3, 0.75], [114, 94, 0.55]]);
      const front = 112 - grow * 8 + Math.abs(x - 78) * 0.16 + Math.sin(x * 0.11) * 3 + (noise(x * 0.25, 7) - 0.5) * 3;
      if (y > back) c = shade(DEEP, 0.62 - (y - back) * 0.008, x, y);
      if (y > back && y < back + 7 + noise(x * 0.5, 3) * 5) c = shade(SNOW, x < 56 || (x > 70 && x < 100) ? 0.85 : 0.5, x, y);
      if (y > mid) {
        const band = (y - mid + noise(x * 0.12, y * 0.2) * 5) % 9;
        c = shade(band < 2 ? SNOW : BLUE, band < 2 ? 0.55 : 0.72 - (y - mid) * 0.01, x, y);
      }
      if (y > front) {
        const band = (y - front + Math.sin(x * 0.09) * 3 + 30) % 11;
        c = shade(band > 8.5 ? SNOW : GOLD, band > 8.5 ? 0.7 : 0.85 - (y - front) * 0.018 - band * 0.02, x, y);
      }
      put(x, y, c);
    }
  }
  function scene(t, a) {
    P("frame", frame);
    const step = Math.round((1 - Math.cos(a)) * 3);
    P("sand" + step, () => sand(step / 6), 0, 0, true);
    // 流れ落ちる砂の筋
    const cols = [["#2f78c4", "#8cc4f0"], ["#e3a62c", "#ffe58a"], ["#ffffff", "#cfdced"]];
    for (let s = 0; s < 3; s++) {
      const sx = [66, 82, 98][s], end = [86, 102, 82][s];
      for (let i = 0; i < 26; i++) {
        const y = 46 + ((i * 7 + t * 3 + s * 5) % 72);
        const x = sx + Math.round(Math.sin(y * 0.14 + s * 2) * 2 + (hash(i, s) - 0.5) * 5);
        if (y < end && inGlass(x, y)) { rect(x, y, 1, 3, cols[s][0]); put(x + 1, y, C(cols[s][1])); }
      }
      ell(sx, end + 1, 4 + ((t + s * 4) % 8) / 3, 2, s === 0 ? BLUE : s === 1 ? GOLD : SNOW);
    }
    // 気泡の帯
    for (let i = 0; i < 15; i++) {
      const x = 46 + i * 5.2 + (hash(i, 9) - 0.5) * 3;
      const y = 44 + Math.abs(x - CX) * 0.12 + Math.sin(a * 2 + i * 1.7) * 1.6;
      const r = 1.6 + hash(3, i) * 2.6;
      if (!inGlass(x, y - r)) continue;
      ell(x, y, r, r, "#f4fdff");
      dot(x + 0.7, y + 0.7, "#8fd0ea", r * 0.5);
      put(Math.round(x - r * 0.4), Math.round(y - r * 0.4), C("#ffffff"));
    }
    // ガラスの反射と内縁
    for (let k = 0; k < 90; k++) {
      const q = Math.PI * 1.05 + k / 90 * 1.0;
      if (k < 52 || k > 62) dot(CX + Math.cos(q) * 44, CY + Math.sin(q) * 44, "#ffffff", k > 12 && k < 46 ? 1 : 0.5);
    }
    for (let k = 0; k < 420; k++) {
      const q = k / 420 * TAU;
      dot(CX + Math.cos(q) * RI, CY + Math.sin(q) * RI, Math.sin(q) + Math.cos(q) < 0 ? "#3a1c10" : "#f6cd8a", 1);
    }
    twinkle(t, 6, 40, 28, 8);
    twinkle(t, 28, 128, 66, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return moving_sand_art_frame_hi;
},
function(){
const raw_walnut_burl_slab_hi = (() => {
  // 渦巻く瘤杢が美しい胡桃の銘木板　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const TOP = M("2a120b 421d10 5e2b15 7b3c1c 985126 b56b33 d08a48 e6ac68", TX.soft);
  const SIDE = M("1e0d09 34170e 4d2414 68341b 844726", TX.woodV);
  const BARK = M("1a0c0a 2d160f 452418 5f3522 7c4b30", TX.stone);
  const SAP = M("8a562c b98048 d9a866 eecb8e", TX.speck);
  // 耳つきの外形
  const edge = [];
  for (let i = 0; i < 72; i++) {
    const q = i / 72 * TAU, c = Math.cos(q), s = Math.sin(q);
    const sq = Math.pow(Math.pow(Math.abs(c), 2.8) + Math.pow(Math.abs(s), 2.8), -1 / 2.8);
    const k = 1 + (noise(i * 0.34, 1) - 0.5) * 0.2 + (noise(i * 1.1, 5) - 0.5) * 0.08;
    edge.push([82 + c * sq * 66 * k, 74 + s * sq * 46 * k - c * 6]);
  }
  const eyes = [[46, 62, 17], [80, 52, 13], [112, 68, 20], [66, 90, 18], [99, 96, 12], [124, 46, 10], [36, 92, 10]];
  let mask;
  function slab() {
    // 厚み
    for (let d = 20; d > 0; d--) {
      const m = d > 17 ? BARK : SIDE;
      for (const i of mask) {
        const x = i % N, y = ((i / N) | 0) + d;
        put(x, y, shade(m, d > 17 ? 0.35 : 0.5 - (x - 30) * 0.0022 - d * 0.006, x, y));
      }
    }
    area(8, 18, 156, 130, TOP, (x, y) => {
      if (!g[y * N + x] || !inside(edge, x, y)) return null;
      const wx = x + (noise(x * 0.07, y * 0.07) - 0.5) * 13, wy = y + (noise(x * 0.07 + 9, y * 0.07) - 0.5) * 13;
      let best = 9, bi = 0;
      for (let i = 0; i < eyes.length; i++) {
        const e = eyes[i], d = Math.hypot(wx - e[0], (wy - e[1]) * 1.18) / e[2];
        if (d < best) { best = d; bi = i; }
      }
      const e = eyes[bi], ang = Math.atan2(wy - e[1], wx - e[0]), r = Math.hypot(wx - e[0], (wy - e[1]) * 1.18);
      let t = 0.58 - (x - 20) * 0.0012 - (y - 30) * 0.0016;
      if (best < 1.15) {
        const sp = r / 6.2 - ang / TAU * (bi & 1 ? -1 : 1) + bi, f = sp - Math.floor(sp);
        t += f < 0.26 ? -0.28 : f < 0.4 ? -0.1 : f > 0.72 ? 0.16 : 0.02;
        if (r < 3) t = 0.05;
      } else {
        const l = wy / 5.4 + noise(wx * 0.05, wy * 0.11) * 3.2, f = l - Math.floor(l);
        t += f < 0.18 ? -0.2 : f > 0.8 ? 0.11 : 0;
      }
      // 小さな瘤の目
      const bx = Math.floor(wx / 6), by = Math.floor(wy / 6);
      if (hash(bx, by) > 0.66) {
        const dd = Math.hypot(wx - bx * 6 - 3, wy - by * 6 - 3);
        if (dd < 1.3) t = 0.08; else if (dd < 2.4) t += 0.18;
      }
      return t + (noise(x * 0.8, y * 0.8) - 0.5) * 0.12;
    });
    // 耳（樹皮と白太）
    for (let i = 0; i < edge.length; i++) {
      const p = edge[i], q = edge[(i + 1) % edge.length];
      const side = p[0] < 46 || p[0] > 118;
      if (side) {
        const ux = (82 - p[0]) * 0.09, uy = (74 - p[1]) * 0.09;
        cap(p[0] + ux, p[1] + uy, q[0] + ux, q[1] + uy, 1.8, 1.8, SAP);
      }
      cap(p[0], p[1], q[0], q[1], side ? 3 : 1.6, side ? 3 : 1.6, side ? BARK : TOP, side ? 0 : 0.2);
    }
    // 割れと節
    curve([[24, 70], [34, 74], [39, 80], [50, 82]], "#1e0d09", 2);
    curve([[126, 90], [118, 93], [112, 101]], "#1e0d09", 1);
  }
  const GLEAM = C("#ffe9bd");
  function scene(t, a) {
    if (!mask) {
      mask = [];
      for (let y = 18; y < 130; y++) for (let x = 8; x < 156; x++) if (inside(edge, x, y)) mask.push(y * N + x);
    }
    P("slab", slab);
    const s = -36 + t * 5.4;
    for (const i of mask) {
      const x = i % N, y = (i / N) | 0, d = x + y * 0.6 - s;
      const k = d > 0 && d < 16 ? 0.34 - Math.abs(d - 8) * 0.03 : d > 22 && d < 27 ? 0.18 : 0;
      if (k > 0 && g[i]) g[i] = mix(g[i], GLEAM, k + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.08);
    }
    twinkle(t, 12, 62, 44, 8, "#ffd98a");
    twinkle(t, 30, 108, 66, 7, "#ffd98a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return raw_walnut_burl_slab_hi;
},
function(){
const wax_hand_dip_carnival_hi = (() => {
  // 溶けた色蝋に浸す縁日の蝋手形　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rr(x, y, w, h, r) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const [cx, cy, q] of cs) for (let i = 0; i <= 5; i++) { const a = (q + i / 5) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function steam(x, y, h, t, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - t + seed * 7) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - t * TAU / 24 + seed) * 4, y - k, 0.8 + 1.7 * Math.sin((ph + 0.5) / 18 * Math.PI) * (k > h - 8 ? 0.6 : 1));
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const HUES = [
    M("6e0f2a a3172f d62c38 f4594e ff9a82"), M("8a3208 bd5410 ea7f14 fca82e ffd276"),
    M("8a640a c49410 f0c41c ffe04c fff4a6"), M("0d5436 14804a 24ac58 55d172 a8efa8"),
    M("0b4478 1064ac 1c8cd6 4ab6ee a2e2fc"), M("2c1c72 432c9e 6144c4 8a6ee0 bca8f6")
  ];
  const TRAY = M("2e1c4a 45296a 61408c 8260ae a98ccc d0bbe8", TX.soft, 0.8);
  const WAXR = M("7d1029 b81f34 e63c3c ff7a5e", TX.soft, 1);
  const WAXB = M("0e3f80 1764bc 2a90e4 6cc4f8", TX.soft, 1);
  const WAXY = M("9a6c08 d69e10 f8cc20 ffee78", TX.soft, 1);
  // 手の形（指・掌・手首を丸い棒の集まりで）
  const bones = [
    [62, 66, 40, 50, 9, 6.5], [68, 58, 59, 22, 8, 7], [82, 56, 82, 14, 8.2, 7.4], [95, 58, 101, 22, 8, 7],
    [105, 66, 120, 38, 7, 5.6], [72, 68, 96, 70, 16, 15], [68, 76, 80, 84, 13, 14], [84, 70, 82, 96, 19, 12.5], [82, 92, 82, 112, 12, 12.5]
  ];
  function hand() {
    for (let y = 6; y < 120; y++) for (let x = 28; x < 134; x++) {
      let best = 2, nx = 0, ny = 0;
      for (const b of bones) {
        const dx = b[2] - b[0], dy = b[3] - b[1];
        let s = ((x - b[0]) * dx + (y - b[1]) * dy) / (dx * dx + dy * dy);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - b[0] - s * dx, ey = y - b[1] - s * dy, w = b[4] + (b[5] - b[4]) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d < best) { best = d; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) continue;
      const band = (y + Math.sin(x * 0.09) * 5 + (noise(x * 0.1, y * 0.1) - 0.5) * 6 - 10) / 17.5;
      const i = Math.max(0, Math.min(5, Math.floor(band)));
      const frac = band - Math.floor(band);
      const j = frac > 0.8 && B4[(y & 3) * 4 + (x & 3)] < (frac - 0.8) * 80 ? Math.min(5, i + 1) : i;
      let t = lit(nx, ny, Math.sqrt(1 - best), 1);
      if (nx > -0.62 && nx < -0.36 && ny < 0.3) t += 0.2;
      put(x, y, shade(HUES[j], t, x, y));
    }
    // 指の股と手のひらのしわ
    for (const [x0, y0, x1, y1] of [[70, 38, 73, 58], [91, 36, 90, 56], [107, 46, 102, 62]]) line(x0, y0, x1, y1, "#57203c", 1);
    curve([[64, 68], [76, 74], [90, 72], [104, 70]], "#7a3a30", 1);
    curve([[68, 62], [74, 78], [72, 90]], "#7a3a30", 1);
    // 艶
    for (const [x0, y0, x1, y1] of [[79, 18, 78, 40], [57, 26, 62, 44], [98, 26, 94, 44], [43, 52, 50, 57], [117, 41, 112, 50], [70, 82, 72, 96]]) {
      line(x0, y0, x1, y1, "#fff4ec", 2);
    }
    dot(80, 14, "#ffffff", 2);
  }
  function tray() {
    // 上面の縁と三つの槽
    poly([[30, 106], [134, 106], [148, 122], [16, 122]], TRAY, 0.78);
    const cells = [[24, 61, WAXR], [64, 100, WAXB], [103, 140, WAXY]];
    for (const [a, b, m] of cells) {
      poly([[a + 10, 108], [b - 4, 108], [b, 120], [a, 120]], TRAY, 0.2, true);
      poly([[a + 10, 111], [b - 4, 111], [b - 1, 120], [a + 3, 120]], m, 0.62);
      line(a + 12, 113, a + 24, 113, "#ffffff", 1);
    }
    poly([[16, 122], [148, 122], [145, 148], [19, 148]], TRAY, 0.52);
    rect(19, 125, 126, 2, "#d0bbe8");
    rect(21, 143, 122, 2, "#45296a");
    for (const [x, m] of [[42, WAXR], [82, WAXB], [122, WAXY]]) {
      poly(rr(x - 13, 129, 26, 11, 4), m, 0.6);
      line(x - 8, 132, x + 4, 132, "#ffffff", 1);
    }
    for (const x of [23, 62, 102, 141]) { ell(x, 135, 2, 2, "#e8d9ff"); put(x, 136, C("#61408c")); }
  }
  function scene(t, a) {
    P("hand", hand, 0, Math.round(Math.sin(a) * 1.5));
    P("tray", tray);
    // 波紋
    const r = 9 + (t % 24) / 2;
    for (let k = 0; k < 80; k++) {
      const q = k / 80 * TAU;
      if (Math.sin(q) > -0.2) put(Math.round(82 + Math.cos(q) * r), Math.round(114 + Math.sin(q) * r * 0.26), C("#a2e2fc"));
    }
    // 手首から垂れる蝋
    for (const [x, off, i] of [[73, 0, 3], [91, 24, 4]]) {
      const k = (t + off) % 48, y = 86 + Math.round(k < 20 ? k / 4 : 5 + (k - 20) * (k - 20) / 34);
      if (y < 113) { D(() => { cap(x, y - 3, x, y, 1.4, 3, HUES[i]); put(x - 1, y - 1, C("#ffffff")); }); }
      else ell(x, 113, 5, 1.6, HUES[i]);
    }
    steam(31, 100, 52, t, 0);
    steam(135, 100, 46, t, 2);
    twinkle(t, 4, 60, 30, 7);
    twinkle(t, 26, 104, 72, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return wax_hand_dip_carnival_hi;
},
function(){
const electric_turkish_coffee_pot_hi = (() => {
  // 泡を検知して止める電動トルコ珈琲鍋　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function steam(x, y, h, t, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - t + seed * 7) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - t * TAU / 24 + seed) * 4, y - k, 0.8 + 1.7 * Math.sin((ph + 0.5) / 18 * Math.PI) * (k > h - 8 ? 0.6 : 1));
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const COPPER = M("3c140e 66231a 923c22 bc5c2c de8240 f6a85e ffd096 fff0d4", TX.soft, 1);
  const BASE = M("120f1c 1f1b2c 302b41 474160 66608a 8e89b2", TX.soft, 0.8);
  const BLACK = M("0d0b14 1b1826 2e2a3e 4a455e 75708c", TX.soft, 1);
  const COFFEE = M("241008 3c1a0c 5a2a12 7a3e1a", TX.speck);
  const FOAM = M("9c6432 bd8448 d9a666 ecc58a f9dfb0", TX.speck);
  // 丸い胴のくびれた回転体
  const prof = [[56, 30], [63, 25], [72, 27], [84, 37], [96, 44], [108, 46], [118, 42], [125, 34]];
  function half(y) {
    for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) {
      const [y0, w0] = prof[i - 1], [y1, w1] = prof[i];
      const k = (y - y0) / (y1 - y0);
      return w0 + (w1 - w0) * k * k * (3 - 2 * k) * 0.5 + (w1 - w0) * k * 0.5;
    }
    return 34;
  }
  const CX = 74;
  function base() {
    ell(CX, 138, 56, 13, BASE, 0, -0.2);
    poly([[CX - 56, 128], [CX + 56, 128], [CX + 56, 139], [CX - 56, 139]], BASE, 0.35, true);
    ell(CX, 128, 56, 13, BASE, 0, 0.05);
    ell(CX, 126, 44, 8, "#1b1826");
    rect(CX - 20, 142, 40, 5, "#120f1c");
    for (let i = 0; i < 4; i++) rect(CX - 16 + i * 9, 143, 5, 2, i < 2 ? "#5ce8a0" : "#474160");
    ell(CX + 44, 140, 5, 3.6, BLACK);
    ell(CX - 44, 140, 3, 2.4, "#ff5a48");
  }
  function pot() {
    area(CX - 48, 56, CX + 48, 128, COPPER, (x, y) => {
      const w = half(y), u = (x - CX) / w;
      if (Math.abs(u) > 1 || y > 126 - u * u * 4) return null;
      const z = Math.sqrt(1 - u * u);
      let t = lit(u * 0.95, y > 110 ? (y - 110) / 22 : y < 72 ? 0.3 : -0.15, z, 0.4);
      if (u > -0.6 && u < -0.44) t += 0.24;
      if (u > -0.36 && u < -0.3) t += 0.12;
      if (u > 0.8 && u < 0.9) t += 0.14;
      // 槌目
      const row = Math.floor((y - 56) / 9), hx = (x + (row & 1) * 5) % 10 - 5, hy = (y - 56) % 9 - 4;
      if (y > 86 && y < 116) { const d = hx * hx + hy * hy; if (d < 12) t += (hx + hy < 0 ? -0.07 : 0.08); }
      return t;
    });
    // 帯の飾り
    for (const [yy, c] of [[81, "#ffd096"], [83, "#66231a"], [119, "#ffd096"], [121, "#66231a"]]) {
      const w = half(yy);
      for (let x = -w + 1; x < w; x++) put(Math.round(CX + x), Math.round(yy + 3 * (1 - (x / w) * (x / w))), C(c));
    }
    // 口と中の珈琲
    ell(CX, 55, 33, 9.5, COPPER, 0, 0.18);
    ell(CX, 55, 28, 7, COFFEE, 0, 0);
    poly([[CX - 31, 52], [CX - 43, 46], [CX - 27, 60]], COPPER, 0.68);
    // 持ち手の金具と黒い柄
    poly([[CX + 30, 68], [CX + 46, 62], [CX + 50, 72], [CX + 36, 80]], COPPER, 0.55);
    cap(CX + 45, 68, CX + 70, 49, 6, 8, BLACK);
    line(CX + 50, 61, CX + 67, 47, "#a7a2bc", 1);
    ell(CX + 47, 67, 3, 7, COPPER, -0.6);
    ell(CX + 71, 48, 3, 3, COPPER);
    dot(CX + 38, 70, "#fff0d4", 2); dot(CX + 41, 76, "#66231a", 1.5);
  }
  function scene(t, a) {
    P("base", base);
    // 赤く灯る電源の輪
    const glow = t % 16 < 8 ? ["#ff4438", "#ffb09a"] : ["#d82c30", "#ff6a52"];
    for (let k = 0; k < 240; k++) {
      const q = k / 240 * TAU, x = CX + Math.cos(q) * 49, y = 128 + Math.sin(q) * 10.5;
      dot(x, y, glow[0], 1.3);
      if (Math.sin(q) > 0.3) put(Math.round(x), Math.round(y - 1), C(glow[1]));
    }
    P("pot", pot);
    // 盛り上がって止まる泡
    const rise = t < 30 ? Math.sin(t / 30 * Math.PI / 2) : t < 38 ? 1 : (48 - t) / 10;
    D(() => {
      ell(CX, 54 - rise * 3, 27, 6 + rise * 5, FOAM);
      for (let i = 0; i < 22; i++) {
        const u = hash(i, 1) * 2 - 1, x = CX + u * 23;
        const boil = Math.sin(a * 4 + i * 2.3);
        const y = 54 - rise * (11 - u * u * 8) + hash(2, i) * 7 - 1;
        const r = 1.6 + hash(i, i) * 2.8 * (0.5 + rise * 0.5) + boil * 0.6;
        ell(x, y, r, r * 0.85, FOAM, 0, 0.05);
        put(Math.round(x - r * 0.4), Math.round(y - r * 0.4), C("#fff6dc"));
      }
    });
    steam(CX - 12, 40 - rise * 6, 18, t, 0);
    steam(CX + 12, 38 - rise * 6, 16, t, 3);
    twinkle(t, 10, CX - 24, 96, 8);
    twinkle(t, 32, CX + 66, 46, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return electric_turkish_coffee_pot_hi;
},
function(){
const fixative_mouth_atomizer_hi = (() => {
  // 息で定着液を霧にする銀の吹き管　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rr(x, y, w, h, r) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const [cx, cy, q] of cs) for (let i = 0; i <= 5; i++) { const a = (q + i / 5) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const SILVER = M("2c3048 4a5170 6e7896 98a2bc c2cbdc e6ecf6 ffffff", TX.brushed, 1);
  const GLASS = M("7a9cb8 a4c4da cbe2f0 ebf7fd", TX.soft, 1);
  const AMBER = M("6e3206 a35408 d67e10 f2a626 ffd060", TX.soft, 1);
  const CORK = M("5c3418 87532a ae7440 cf9a5e e8c088", TX.speck);
  function bottle() {
    poly(rr(34, 92, 62, 56, 15), GLASS, 0.66);
    poly(rr(48, 82, 34, 16, 4), GLASS, 0.62);
    // 中の定着液
    poly(rr(39, 112, 52, 31, 11), AMBER, 0.56);
    ell(65, 113, 26, 4, AMBER, 0, 0.18);
    line(44, 112, 86, 112, "#ffd060", 1);
    for (const [x, y, r] of [[48, 132, 2.2], [80, 124, 1.6], [76, 136, 2.6], [54, 122, 1.2]]) { ell(x, y, r, r, "#ffd060"); put(x - 1, y - 1, C("#ffffff")); }
    // 胴の反射
    line(39, 100, 39, 138, "#ffffff", 3);
    line(44, 102, 44, 118, "#ebf7fd", 1);
    line(90, 101, 90, 134, "#ebf7fd", 2);
    line(48, 145, 80, 145, "#cbe2f0", 1);
    // 紙ラベル
    poly(rr(52, 118, 28, 17, 2), M("c9bc98 e4d9b8 f8f0d6", TX.speck), 0.7);
    for (let i = 0; i < 3; i++) line(56, 122 + i * 4, 76 - i * 5, 122 + i * 4, "#8a7a5c", 1);
  }
  function neck() {
    poly(rr(45, 74, 40, 10, 3), CORK, 0.55);
    rect(46, 80, 38, 2, "#5c3418");
    ell(65, 75, 19, 3.5, CORK, 0, 0.2);
  }
  function pipes() {
    // 縦の吸い上げ管と横の吹き管
    cap(65, 48, 65, 108, 4.6, 4.6, SILVER);
    cap(16, 40, 62, 40, 6, 5, SILVER);
    cap(14, 40, 24, 40, 8, 7, SILVER);
    ell(13, 40, 3, 6.5, "#2c3048");
    for (const x of [28, 32]) { line(x, 35, x, 45, "#4a5170", 2); line(x + 2, 35, x + 2, 44, "#ffffff", 1); }
    cap(60, 40, 72, 39, 3.4, 2.2, SILVER);
    cap(65, 50, 65, 43, 3, 2.2, SILVER);
    // 蝶番
    cap(44, 42, 65, 62, 2, 2, SILVER);
    ell(43, 43, 3.6, 3.6, SILVER);
    ell(65, 63, 7, 5, SILVER);
    ell(65, 63, 2.4, 2.4, "#4a5170"); put(64, 62, C("#ffffff"));
    cap(65, 70, 65, 73, 6.5, 6.5, SILVER);
    line(63, 50, 63, 104, "#ffffff", 1);
    line(20, 37, 56, 37, "#ffffff", 1);
  }
  function scene(t, a) {
    P("bottle", bottle);
    P("pipes", pipes);
    P("neck", neck);
    // 吸い上がる液の粒
    for (let i = 0; i < 4; i++) {
      const y = 106 - ((i * 12 + t) % 48);
      rect(64, y, 3, 4, "#f2a626"); put(64, y, C("#ffd060"));
    }
    // 霧
    for (let i = 0; i < 70; i++) {
      const k = ((t + i * 11.3) % 24) / 24;
      const spread = (hash(i, 4) - 0.5) * 2;
      const x = 75 + k * (40 + hash(i, 6) * 28);
      const y = 39 + spread * (4 + k * 28) + k * k * 9;
      const r = 0.8 + hash(8, i) * 1.4 + k * 1.6 - (k > 0.82 ? (k - 0.82) * 12 : 0);
      if (r > 0.7) puff(x, y, r);
    }
    for (let i = 0; i < 24; i++) {
      const k = ((t * 2 + i * 7) % 48) / 48;
      const x = 76 + k * 68, y = 39 + (hash(i, 12) - 0.5) * k * 56 + k * k * 8;
      post.push(Math.round(x), Math.round(y), C(i % 3 ? "#8d93b8" : "#f2a626"));
      post.push(Math.round(x) + 1, Math.round(y), C("#8d93b8"));
    }
    twinkle(t, 8, 22, 36, 7, "#bfe4ff");
    twinkle(t, 30, 42, 104, 8, "#bfe4ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return fixative_mouth_atomizer_hi;
}
]);
