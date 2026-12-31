window.pixelBatch("8411-hi",[
function(){
const ui_coop_revive_heart_hi = (() => {
  // 倒れた仲間を助ける回転蘇生リングUI　12fps・48コマ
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
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const HEART = R("5c0c34 96184c d02c68 f44c84 ff7ca4 ffacc4 ffe0ea"), GREEN = R("0c4c28 148c34 34c83c 7cec4c c8ff7c f4ffd0");
  const PLATE = R("12102a 201c42 343060 4c4884 6c68a8"), SILV = R("4a4c74 7c82a8 b4bcd8 e4eaf8 ffffff");
  function ring(r0, r1, a0, a1, fill) {
    for (let y = 82 - r1 - 1; y <= 82 + r1 + 1; y++) for (let x = 82 - r1 - 1; x <= 82 + r1 + 1; x++) {
      const d = Math.hypot(x - 82, y - 82);
      if (d < r0 || d > r1) continue;
      const t = ((Math.atan2(x - 82, 82 - y) / TAU) % 1 + 1) % 1;
      if (t < a0 || t > a1) continue;
      const c = fill((d - r0) / (r1 - r0), t, x, y);
      if (c) px(x, y, c);
    }
  }
  function heartShape(cx, cy, s, fill) {
    for (let y = Math.floor(cy - 40 * s); y <= cy + 40 * s; y++) for (let x = Math.floor(cx - 42 * s); x <= cx + 42 * s; x++) {
      const u = (x - cx) / (34 * s), v = -(y - cy) / (33 * s) + 0.1;
      const q = u * u + v * v - 1;
      if (q * q * q - u * u * v * v * v <= 0) px(x, y, fill(u, v, x, y));
    }
  }
  function scene(f, a) {
    still("track", () => {
      ring(52, 71, 0, 1, (k, t, x, y) => tone(PLATE, 0.55 - (x + y - 164) / 300 + (k < 0.12 || k > 0.88 ? 0.34 : 0) + soft(x, y), x, y));
      for (let i = 0; i < 24; i++) { const t = i / 24 * TAU; ell(82 + Math.sin(t) * 61.5, 82 - Math.cos(t) * 61.5, 1.6, 1.6, "#6c68a8"); }
    }, "#0a0818");
    const prog = Math.max(0.04, Math.min(1, (f + 2) / 36));
    const flash = f >= 34 && f < 40;
    part(() => {
      ring(54, 69, 0, prog, (k, t, x, y) => {
        let l = 0.3 + (1 - Math.abs(k - 0.35) * 1.5) * 0.5 + (flash ? 0.25 : 0);
        if (Math.abs(k - 0.22) < 0.07) l += 0.2;
        if (((t * 24 - f / 6) % 1 + 1) % 1 < 0.18) l += 0.12;
        return tone(GREEN, l, x, y);
      });
    }, "#083818", false);
    const tipA = prog * TAU, tx = 82 + Math.sin(tipA) * 61.5, ty = 82 - Math.cos(tipA) * 61.5;
    if (prog < 1) part(() => { ell(tx, ty, 9, 9, sph(tx, ty, 10, 10, GREEN)); ell(tx - 2, ty - 2, 3, 3, "#ffffff"); }, "#148c34", false);
    const beat = pulse(f, 34, 37, 38, 46), small = f < 34 ? Math.max(0, Math.sin(a * 4)) * 0.04 : 0;
    const s = Math.round((0.98 + small + beat * 0.2) * 50) / 50, hop = Math.round(beat * 4), cy = 84 - hop;
    still("heart" + s + "_" + cy, () => {
      heartShape(82, cy, s, (u, v, x, y) => {
        const z = Math.sqrt(Math.max(0, 1.25 - u * u - v * v));
        return tone(HEART, 0.1 + 0.72 * Math.max(0, -0.4 * u + 0.5 * v + 0.62 * z) + (u > 0.55 && v < 0.1 ? 0.14 : 0), x, y);
      });
      curve([[82 - 25 * s, cy - 3 * s], [82 - 23 * s, cy - 17 * s], [82 - 13 * s, cy - 21 * s]], "#ffe0ea", 3);
      ell(82 - 24 * s, cy + 5 * s, 2, 2, "#ffe0ea");
    }, "#3c0424");
    part(() => {
      const w = Math.round(5 * s), L = Math.round(13 * s), y = cy - 1;
      rect(82 - w, y - L, w * 2 + 1, L * 2 + 1, cylV(70, 96, SILV));
      rect(82 - L, y - w, L * 2 + 1, w * 2 + 1, cylH(y - 8, y + 8, SILV));
    }, "#96184c");
    if (f >= 34) {
      const k = (f - 34) / 14;
      for (let i = 0; i < 8; i++) {
        const t = i / 8 * TAU + 0.4, d = 30 + k * 44;
        spark(82 + Math.cos(t) * d, 82 + Math.sin(t) * d, 6 * (1 - k), "#ffe066", "#a0400c");
      }
    }
    twink(f, 8, 40, 38, 5, "#c8ff7c", "#148c34"); twink(f, 20, 126, 126, 5, "#ffacc4", "#96184c");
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
return ui_coop_revive_heart_hi;
},
function(){
const airport_follow_me_car_hi = (() => {
  // 市松模様の屋根灯が光る空港先導車　12fps・48コマ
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
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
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

  const YEL = R("7a3c04 b86c08 eca40c ffc81c ffe45c fff8bc"), BLK = R("08060e 16121e 2a2636 46425a 6c6884");
  const GLASS = R("0c2c58 1c5890 3c94c8 7cccea d0f4ff"), RIM = R("3c4260 6c7494 a8b0c8 e0e6f4 ffffff");
  const BEAC = R("0c1c78 1844c8 2c84f8 7cc4ff e8faff"), AMBER = R("8c4c04 e08c0c ffc830 fff4a0");
  function wheel(cx, cy, r, rot) {
    part(() => {
      ell(cx, cy, r, r, sph(cx, cy, r, r, BLK));
      for (let i = 0; i < 24; i++) { const t = i / 24 * TAU + rot; line(cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3), cx + Math.cos(t) * r, cy + Math.sin(t) * r, "#08060e"); }
      ell(cx, cy, r * 0.56, r * 0.56, sph(cx, cy, r * 0.6, r * 0.6, RIM));
      for (let i = 0; i < 5; i++) { const t = i / 5 * TAU + rot; ell(cx + Math.cos(t) * r * 0.33, cy + Math.sin(t) * r * 0.33, 2.2, 2.2, "#3c4260"); }
      ell(cx, cy, 2.5, 2.5, sph(cx, cy, 3, 3, RIM));
    }, "#06040c");
  }
  function bodyShell() {
    part(() => {
      poly([[46, 60], [50, 56], [112, 56], [116, 60], [130, 86], [30, 86]], lin(50, 50, 100, 100, YEL));
      poly([[50, 63], [78, 63], [78, 83], [39, 83]], lin(40, 60, 76, 90, GLASS));
      poly([[84, 63], [110, 63], [122, 83], [84, 83]], lin(84, 60, 122, 90, GLASS));
      for (const x of [52, 94]) { line(x, 80, x + 12, 66, "#e8fcff", 2); line(x + 8, 80, x + 15, 72, "#a8e4f8"); }
    }, "#2a1404");
    part(() => {
      poly([[14, 92], [28, 84], [134, 84], [152, 94], [150, 124], [142, 128], [20, 128], [12, 120]], (x, y) => tone(YEL, 0.82 - (y - 84) / 90 + (y < 88 ? 0.2 : 0), x, y));
      for (let y = 100; y < 116; y++) for (let x = 13; x <= 151; x++) {
        const on = (Math.floor((x - 13) / 8) + Math.floor((y - 100) / 8)) & 1;
        if (on) px(x, y, tone(BLK, 0.45 - (y - 100) / 60, x, y)); else px(x, y, tone(YEL, 0.84 - (y - 100) / 50, x, y));
      }
      rect(13, 99, 139, 1, "#fff8bc"); rect(13, 116, 139, 1, "#7a3c04");
      line(80, 86, 80, 126, "#7a3c04"); rect(70, 92, 7, 2, "#2a2636"); rect(116, 92, 7, 2, "#2a2636");
      ell(145, 94, 5, 4, sph(145, 94, 5, 5, R("a0a8c0 e8f0ff ffffff"))); ell(17, 95, 4, 4, sph(17, 95, 4, 4, R("7c0c14 d82c24 ff8060")));
      poly([[10, 120], [34, 120], [34, 130], [12, 130]], cylH(118, 132, RIM));
      poly([[130, 120], [154, 120], [152, 130], [130, 130]], cylH(118, 132, RIM));
    }, "#2a1404");
    for (const x of [44, 120]) part(() => { ell(x, 128, 23, 22, (i, j) => (j <= 128 ? C("#16121e") : 0)); }, "#2a1404", false);
  }
  function scene(f, a) {
    still("body", bodyShell, null, false);
    const rot = a * 2;
    wheel(44, 130, 20, rot); wheel(120, 130, 20, rot);
    still("sign", () => {
      for (const x of [58, 102]) rect(x, 46, 4, 11, cylV(x, x + 4, RIM));
      poly([[42, 30], [122, 30], [124, 49], [40, 49]], lin(50, 28, 60, 56, BLK));
      poly([[46, 33], [118, 33], [120, 46], [44, 46]], "#08060e");
    }, "#06040c");
    for (let k = 0; k < 6; k++) {
      const x = 49 + k * 12, lit = (k - Math.floor(f / 4) + 60) % 6;
      const col = lit === 0 ? "#fff4a0" : lit === 5 ? "#ffc830" : "#8c4c04";
      path([[x, 35], [x + 5, 39], [x, 44]], col, 3);
    }
    still("beaconBase", () => { poly([[68, 24], [96, 24], [98, 30], [66, 30]], cylV(66, 98, RIM, brushed)); }, "#161a30");
    part(() => {
      const sweep = Math.cos(a * 4);
      for (let y = 10; y <= 23; y++) for (let x = 71; x <= 93; x++) {
        const u = (x - 82) / 11.3, v = (y - 23) / 13.3;
        if (u * u + v * v > 1) continue;
        const d = Math.abs(u - Math.sin(a * 4) * 0.8);
        px(x, y, tone(BEAC, 0.38 - u * 0.14 + (sweep > -0.3 && d < 0.3 ? 0.5 : d < 0.5 ? 0.2 : 0), x, y));
      }
      line(75, 19, 78, 14, "#e8faff", 2);
    }, "#08104c");
    const s = Math.sin(a * 4), c = Math.cos(a * 4);
    if (c > -0.4) for (const dir of [-1, 1]) {
      const reach = 14 + Math.abs(c) * 14;
      for (let k = -1; k <= 1; k++) part(() => line(82 + dir * 16, 17 + k * 4 + s, 82 + dir * (16 + reach * (k ? 0.6 : 1)), 17 + k * 9 + s, "#7cc4ff", 2), "#1844c8", false);
    }
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 5) % 24) / 24;
      rect(16 - t * 4 + i, 144 + (i % 3) * 3, 8 - t * 5, 2, "#8088a8");
    }
    twink(f, 10, 132, 90, 6, "#fff8bc"); twink(f, 34, 56, 68, 5, "#d0f4ff");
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
return airport_follow_me_car_hi;
},
function(){
const portuguese_azulejo_chapel_hi = (() => {
  // 青白タイルで壁一面を飾る小さな礼拝堂　12fps・48コマ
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
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const woodH = (x, y) => { const w = (y + noise(x / 22, y / 9) * 9) % 6; return (w < 1.2 ? -0.17 : w < 2.2 ? 0.07 : 0) + (noise(x / 9, y / 1.5) - 0.5) * 0.14; };
  const woodV = (x, y) => woodH(y, x);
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

  const PLASTER = R("8c90b0 b8bcd4 dce0ee f4f6fc ffffff"), COBALT = R("0c1458 182c94 2450c8 5088ec a0c8ff");
  const TILE = R("9cb0d8 c8d8f0 eef4ff ffffff"), TERRA = R("58180c 8c2c14 bc4820 e07030 f8a058");
  const DOOR = R("2a1408 4c2810 744418 9c6428 c48c40"), BRASS = R("6c4408 b07c14 e8b838 ffe880 fffcd8");
  function tiles(x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = (x - x0) % 13, j = (y - y0) % 13, u = Math.abs(i - 6), v = Math.abs(j - 6);
      const shadeK = (y < y0 + 4 ? -0.18 : 0) - (x - x0) / 260;
      let c;
      if (i === 12 || j === 12) c = tone(TILE, 0.1, x, y);
      else if (u + v <= 1) c = tone(TILE, 0.95, x, y);
      else if (u + v <= 3) c = tone(COBALT, 0.55 + shadeK, x, y);
      else if ((u <= 1 && v <= 5) || (v <= 1 && u <= 5)) c = tone(COBALT, 0.3 + shadeK, x, y);
      else if (Math.hypot(6 - u, 6 - v) < 4.3) c = tone(COBALT, Math.hypot(6 - u, 6 - v) < 2.4 ? 0.2 : 0.72 + shadeK, x, y);
      else c = tone(TILE, 0.72 + shadeK, x, y);
      px(x, y, c);
    }
  }
  function chapel() {
    part(() => {
      poly([[24, 74], [140, 74], [140, 142], [24, 142]], lin(30, 70, 130, 170, PLASTER, soft));
      tiles(34, 83, 59, 134); tiles(104, 83, 129, 134);
      for (const x of [34, 104]) { path([[x - 2, 81], [x + 27, 81], [x + 27, 136], [x - 2, 136], [x - 2, 81]], "#e8b838", 2); }
    }, "#1c1c40");
    part(() => {
      poly([[64, 142], [64, 100], [68, 92], [75, 87], [82, 85], [89, 87], [96, 92], [100, 100], [100, 142]], lin(60, 80, 100, 150, PLASTER));
      poly([[68, 142], [68, 101], [72, 95], [77, 91], [82, 90], [87, 91], [92, 95], [96, 101], [96, 142]], (x, y) => tone(DOOR, 0.78 - (x - 68) / 60 + ((x - 68) % 7 === 0 ? -0.3 : 0) + woodV(x, y), x, y));
      rect(82, 91, 1, 51, "#2a1408");
      for (const y of [106, 128]) { rect(69, y, 12, 2, "#2a2636"); rect(84, y, 12, 2, "#2a2636"); }
      ell(78, 119, 1.8, 1.8, "#ffe880"); ell(86, 119, 1.8, 1.8, "#ffe880");
    }, "#1c0c08");
    part(() => { ell(82, 80, 6, 6, sph(82, 80, 7, 7, BRASS)); ell(82, 80, 3, 3, "#2450c8"); px(81, 79, "#a0c8ff"); }, "#3a2408", false);
    part(() => {
      poly([[18, 142], [146, 142], [150, 152], [14, 152]], lin(30, 138, 40, 160, PLASTER, stone));
      rect(16, 146, 133, 1, "#8c90b0");
      for (let x = 30; x < 140; x += 22) rect(x, 147, 1, 5, "#8c90b0");
    }, "#1c1c40");
    part(() => {
      poly([[38, 54], [126, 54], [148, 75], [16, 75]], (x, y) => {
        const skew = (x - 82) * (y - 40) / 140, col = (((x - skew) % 8) + 8) % 8;
        return tone(TERRA, 0.66 - (x - 82) / 300 + (col < 1.6 ? -0.34 : col < 3.6 ? 0.2 : 0) + ((y - 54) % 7 === 6 ? -0.28 : 0), x, y);
      });
      for (let x = 19; x < 148; x += 8) ell(x, 76, 3, 2.6, sph(x, 76, 4, 3, TERRA));
      rect(37, 52, 91, 3, cylH(52, 55, TERRA));
    }, "#2c0c08");
    part(() => {
      poly([[62, 54], [62, 30], [68, 24], [96, 24], [102, 30], [102, 54]], lin(62, 20, 104, 70, PLASTER));
      poly([[70, 52], [70, 36], [74, 31], [82, 29], [90, 31], [94, 36], [94, 52]], "#1c2450");
      rect(66, 27, 32, 2, "#2450c8"); rect(58, 52, 48, 4, cylH(52, 56, PLASTER));
      for (const x of [64, 98]) for (let y = 32; y < 50; y += 5) rect(x, y, 3, 3, "#2450c8");
    }, "#1c1c40");
    part(() => {
      poly([[58, 26], [82, 17], [106, 26], [104, 29], [82, 22], [60, 29]], lin(70, 14, 90, 34, TERRA));
      rect(80, 8, 5, 11, cylV(79, 86, BRASS)); rect(76, 11, 13, 3, cylH(11, 14, BRASS));
      ell(82, 18, 3, 3, sph(82, 18, 3, 3, BRASS));
    }, "#2c1408");
  }
  function scene(f, a) {
    still("chapel", chapel, null, false);
    const sw = Math.sin(a) * 0.32;
    const at = (d, o) => [82 + Math.sin(sw) * d + Math.cos(sw) * o, 33 + Math.cos(sw) * d - Math.sin(sw) * o];
    part(() => {
      line(82, 30, ...at(5, 0), "#e8b838", 2);
      poly([at(4, -3), at(4, 3), at(8, 5), at(14, 6), at(16, 9), at(16, -9), at(14, -6), at(8, -5)], cylV(73, 92, BRASS));
      ell(...at(18, -Math.sin(a) * 3), 2.4, 2.4, "#b07c14");
    }, "#2c1808", false);
    const s = f * 6 - 40;
    for (let y = 83; y <= 134; y++) for (const [x0, x1] of [[34, 59], [104, 129]]) for (let x = x0; x <= x1; x++) {
      const d = x + y * 0.6 - 70 - s, i = y * N + x;
      if (d > 0 && d < 9) fb[i] = mix(fb[i], C("#ffffff"), d < 3 || d > 6 ? 0.25 : 0.55);
    }
    twink(f, 4, 40, 90, 6, "#c8e0ff"); twink(f, 20, 122, 112, 6, "#c8e0ff"); twink(f, 36, 47, 121, 5, "#c8e0ff"); twink(f, 28, 115, 89, 4, "#c8e0ff");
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
return portuguese_azulejo_chapel_hi;
},
function(){
const spore_moss_blowgun_hi = (() => {
  // 発光胞子を放つ苔むした森人の吹き筒　12fps・48コマ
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
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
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

  const BAMB = R("3c2408 6c4410 9c6c1c c49830 e4c050 fce890"), MOSS = R("0c2c0c 1c5014 347c1c 5cac24 96d438 d8f878");
  const BERRY = R("500818 8c1020 cc2430 f45848 ffa890"), JADE = R("06443c 0c7464 18ac8c 48dcb0 a8ffdc f0fff8");
  const CORD = R("3c1810 743420 ac5830 d88c50");
  const A = [24, 140], B = [115, 49];
  const on = (s, o = 0) => [A[0] + (B[0] - A[0]) * s + o * 0.707, A[1] + (B[1] - A[1]) * s + o * 0.707];
  function mossClump(s, o, r, seed) {
    const c = on(s, o);
    part(() => {
      for (let i = 0; i < 26; i++) {
        const t = i * 2.4, d = Math.sqrt(i / 26) * r;
        const x = c[0] + Math.cos(t) * d * 1.1, y = c[1] + Math.sin(t) * d * 0.9;
        const rr = 2.2 + hash(i, seed) * 2;
        ell(x, y, rr, rr, sph(x, y, rr + 1, rr + 1, (x - c[0]) + (y - c[1]) > r * 0.5 ? MOSS.slice(0, 7) : MOSS));
      }
      for (let i = 0; i < 16; i++) px(c[0] + (hash(seed, i) - 0.6) * r * 1.6, c[1] + (hash(i + 3, seed) - 0.7) * r * 1.4, "#d8f878");
    }, "#08200a");
  }
  function scene(f, a) {
    still("gun", () => {
      part(() => {
        tube([on(0), on(1)], 8, 8.5, BAMB, (x, y) => (noise((x + y) * 0.9, (x - y) / 14) - 0.5) * 0.24);
        for (const s of [0.06, 0.32, 0.58, 0.84]) { tube([on(s, -9), on(s, 9)], 2.6, 2.6, BAMB.slice(2)); line(...on(s - 0.022, -8), ...on(s - 0.022, 8), "#3c2408"); }
        line(...on(0.1, -5), ...on(0.28, -5), "#fce890"); line(...on(0.62, -5), ...on(0.8, -5), "#fce890");
      }, "#241404");
      part(() => { tube([on(-0.03), on(0.07)], 10.5, 10, CORD); for (let k = 0; k < 4; k++) line(...on(-0.02 + k * 0.025, -10), ...on(-0.02 + k * 0.025, 10), "#3c1810"); }, "#1c0804");
      part(() => {
        tube([on(0.93), on(1.02)], 10, 10.5, CORD);
        const m = on(1.04);
        ell(m[0], m[1], 5, 11, cylH(m[1] - 11, m[1] + 11, BAMB), 0.79);
        ell(m[0], m[1], 2.6, 7, "#1c1004", 0.79);
      }, "#1c0804");
      const vine = spline([on(0.08, 8), on(0.2, -10), on(0.34, 10), on(0.48, -10), on(0.62, 10), on(0.76, -9), on(0.88, 7)], 12);
      part(() => path(vine, (x, y) => tone(MOSS, 0.6 + hash(x, y) * 0.3, x, y), 2), "#08200a", false);
      mossClump(0.2, -5, 12, 1); mossClump(0.46, 6, 13, 2); mossClump(0.71, -5, 11, 3);
      for (const [s, o, r] of [[0.14, 9, 4.5], [0.28, -11, 4], [0.32, -7, 3.4], [0.52, 14, 4.5], [0.58, 11, 3.4], [0.75, -11, 4], [0.64, -6, 3.5]]) {
        const c = on(s, o);
        part(() => { ell(c[0], c[1], r, r, sph(c[0], c[1], r, r, BERRY)); px(c[0] - 1, c[1] - 2, "#ffffff"); }, "#2c0410");
      }
    }, null, false);
    // 翡翠の矢羽
    const flut = Math.sin(a * 3) * 2;
    const root = on(0.9, 9);
    part(() => {
      line(...on(0.94, 7), root[0] + 6, root[1] + 8, "#743420", 2);
      for (const [ex, ey, w] of [[22 + flut, 24, 7], [7 - flut, 31, 6], [31, 9 + flut, 6]]) {
        const x0 = root[0] + 5, y0 = root[1] + 6, x1 = x0 + ex, y1 = y0 + ey;
        const L = Math.hypot(ex, ey), nx = -ey / L * w, ny = ex / L * w;
        poly([[x0, y0], [x0 + ex * 0.4 + nx, y0 + ey * 0.4 + ny], [x1, y1], [x0 + ex * 0.55 - nx, y0 + ey * 0.55 - ny]], lin(x0, y0 - 6, x1 + 4, y1 + 6, JADE));
        line(x0, y0, x1, y1, "#a8ffdc");
        for (let k = 0.3; k < 0.8; k += 0.17) line(x0 + ex * k, y0 + ey * k, x0 + ex * (k + 0.1) + nx * 0.7, y0 + ey * (k + 0.1) + ny * 0.7, "#0c7464");
      }
      ell(root[0] + 5, root[1] + 6, 4, 4, sph(root[0] + 5, root[1] + 6, 4, 4, JADE));
    }, "#043028");
    // 胞子
    const m = on(1.06);
    for (let i = 0; i < 3; i++) {
      const s = ((f - i * 8 + 48) % 48) / 32;
      if (s > 1) continue;
      const x = m[0] + s * 22 + Math.sin(s * 7 + i * 2) * 4, y = m[1] - s * 19 - (i - 1) * 8 * s;
      const r = 2.5 + Math.sin(s * Math.PI) * 3.5;
      part(() => {
        ell(x, y, r, r, sph(x, y, r + 1, r + 1, R("48b848 8cec6c c8ff9c f4ffe0")));
        if (r > 4) for (let k = 0; k < 4; k++) { const t = k * TAU / 4 + s * 4; px(x + Math.cos(t) * (r + 3), y + Math.sin(t) * (r + 3), "#8cec6c"); }
      }, "#248030", false);
    }
    twink(f, 6, 44, 112, 6, "#d8f878", "#347c1c"); twink(f, 30, 88, 92, 5, "#d8f878", "#347c1c");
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
return spore_moss_blowgun_hi;
},
function(){
const star_moss_dew_cushion_hi = (() => {
  // 星形の極小葉が絨毯のように光る苔塊　12fps・48コマ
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

  const LEAVES = R("0a2410 144418 26701c 44a024 74cc30 aeee4c e8ff98"), SOIL = R("1c0c08 341c10 543018 7c4c28 a47444");
  const DEW = R("0c5478 1c8cb4 4cc4e0 a0ecf8 e8ffff ffffff"), STALK = R("5c2c0c a0581c d89030 ffc860");
  function starLeaf(x, y, r, l, rot) {
    const ramp = LEAVES;
    for (let k = 0; k < 6; k++) {
      const t = rot + k * TAU / 6, ex = x + Math.cos(t) * r, ey = y + Math.sin(t) * r * 0.85;
      const lit = l + (-Math.cos(t) - Math.sin(t)) * 0.09;
      const nx = -Math.sin(t) * 1.8, ny = Math.cos(t) * 1.8;
      poly([[x + nx, y + ny], [ex, ey], [x - nx, y - ny]], (i, j) => tone(ramp, lit + (Math.hypot(i - x, j - y) > r * 0.65 ? 0.16 : 0), i, j));
    }
    px(x, y, tone(ramp, l + 0.3, x, y));
  }
  function cushion() {
    part(() => {
      ell(82, 130, 66, 20, (x, y) => (y >= 126 ? tone(SOIL, 0.62 - (y - 126) / 40 - (x - 82) / 220 + stone(x, y), x, y) : 0));
      for (let i = 0; i < 16; i++) { const x = 24 + hash(i, 31) * 116, y = 137 + hash(31, i) * 8; ell(x, y, 2.6, 1.8, sph(x, y, 3, 2, R("4c4854 8c8694 c8c2cc"))); }
    }, "#140804");
    part(() => {
      ell(82, 126, 68, 14, flat(LEAVES, 0.22, speck));
      ell(82, 104, 62, 34, sph(70, 90, 86, 60, LEAVES.slice(0, 7), speck));
      ell(52, 112, 34, 24, sph(46, 102, 44, 34, LEAVES.slice(0, 7), speck));
      ell(114, 114, 34, 22, sph(108, 104, 44, 34, LEAVES.slice(0, 7), speck));
    }, "#06180a");
    const pts = [];
    for (let i = 0; i < 190; i++) {
      const t = i * 2.39996, d = Math.sqrt((i + 0.5) / 190);
      pts.push([82 + Math.cos(t) * d * 66, 108 + Math.sin(t) * d * 33, i]);
    }
    pts.sort((p, q) => p[1] - q[1]);
    for (const [x, y, i] of pts) {
      const l = Math.max(0.16, Math.min(0.82, 0.62 - (x - 82) / 190 - (y - 104) / 80 + (hash(i, 8) - 0.5) * 0.26));
      part(() => starLeaf(Math.round(x), Math.round(y), 5 + hash(i, 2) * 2.4, l, hash(2, i) * TAU), i % 3 ? null : "#0a2410", false);
    }
  }
  function scene(f, a) {
    still("cushion", cushion, null, false);
    for (const [x, y, h, k] of [[48, 86, 34, 1], [86, 76, 40, -1], [120, 92, 34, 1], [68, 80, 26, -1]]) {
      const tip = [x + Math.sin(a + x) * 2.4 + k * 5, y - h];
      part(() => {
        curve([[x, y], [x + k, y - h * 0.55], tip], "#a0581c", 2);
        ell(tip[0], tip[1] - 3, 3, 6, sph(tip[0], tip[1] - 3, 4, 7, STALK), k * 0.35);
        px(tip[0] + k * 2, tip[1] - 10, "#ffc860");
      }, "#2c1404", false);
    }
    [[44, 103, 13, 0], [86, 94, 16, 16], [122, 110, 12, 32]].forEach(([x, y, r, o]) => {
      const t = (f - o + 48) % 48, wob = t < 16 ? Math.sin(t / 16 * TAU * 2) * (1 - t / 16) : 0;
      const rx = r * (1 + wob * 0.14), ry = r * (1 - wob * 0.14), cy = y + r - ry;
      part(() => {
        ell(x, cy, rx, ry, (i, j) => {
          const u = (i - x) / rx, v = (j - cy) / ry, q = u * u + v * v;
          let l = 0.34 + Math.max(0, u * 0.5 + v * 0.62) * 0.55 - (q > 0.78 ? 0.26 : 0);
          if (q < 0.62 && ((Math.floor((i - x + j - cy) / 3) & 1) === 0) && v > 0.1) l += 0.08;
          return tone(DEW, l, i, j);
        });
        ell(x - rx * 0.38, cy - ry * 0.4, rx * 0.24, ry * 0.2, "#ffffff", -0.6);
        ell(x + rx * 0.4, cy + ry * 0.45, 1.5, 1.2, "#ffffff");
      }, "#08384c");
      if (t < 12) spark(x - r * 0.4, cy - r * 0.5, 9 * Math.sin((t + 0.5) / 12 * Math.PI), "#c8f8ff", "#1c8cb4");
    });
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
return star_moss_dew_cushion_hi;
},
function(){
const mon_hourglass_sand_cat_hi = (() => {
  // さらさらの金砂でできた砂漠の子猫精　12fps・48コマ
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
  const soft = (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.1;
  const fur = (x, y) => (noise(x / 1.3 + y / 5, y / 3.2) - 0.5) * 0.3;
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
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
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
  function spark(x, y, r, c = "#fff2a0", edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const draw = () => {
      for (let k = -r; k <= r; k++) { const col = Math.abs(k) > r / 2 ? c : "#ffffff"; px(x + k, y, col); px(x, y + k, col); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, "#ffffff");
    };
    if (edge) part(draw, edge, false); else draw();
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const SAND = R("5c3008 8c5410 bc8018 e4ac28 ffd048 ffe880 fff8c8"), INNER = R("943c28 c86844 f09870 ffc4a0");
  const TEAL = R("043c3c 0c7c70 1cc4a4 6cf8d0 e0fff4");
  const grain = (x, y) => (hash(x, y) - 0.5) * 0.3 + (noise(x / 4, y / 4) - 0.5) * 0.14 + (hash(x + 9, y) > 0.95 ? 0.22 : 0);
  function sandPile() {
    part(() => {
      poly([[16, 150], [34, 141], [56, 136], [82, 138], [112, 134], [134, 141], [150, 150]], lin(40, 128, 70, 160, SAND.slice(0, 10), grain));
      for (let i = 0; i < 3; i++) curve([[30 + i * 34, 147 - i], [44 + i * 34, 143 - i], [58 + i * 34, 147 - i]], "#fff8c8");
    }, "#3c1c04");
  }
  function scene(f, a) {
    still("pile", sandPile);
    // 尻尾
    const sway = Math.sin(a) * 4;
    const q = Math.round(sway);
    still("tail" + q, () => tube(spline([[96, 128], [128, 130], [142 + q * 0.5, 112], [134 + q, 92], [124 + q, 84]], 8), 10, 5, SAND, grain), "#4a2404");
    still("body", () => {
      part(() => {
        ell(72, 112, 30, 30, sph(68, 104, 36, 36, SAND, grain));
        ell(52, 124, 18, 17, sph(50, 120, 20, 20, SAND, grain));
        ell(96, 124, 18, 17, sph(94, 120, 20, 20, SAND, grain));
      }, "#4a2404");
      part(() => {
        ell(72, 108, 16, 20, sph(70, 100, 22, 26, SAND.slice(4), fur));
        for (let k = 0; k < 4; k++) curve([[60 + k, 96 + k * 8], [72, 101 + k * 8], [84 - k, 96 + k * 8]], "#e4ac28");
      }, null, false);
      for (const x of [62, 83]) part(() => {
        tube([[x, 108], [x, 134]], 8, 8.5, SAND, grain);
        ell(x, 137, 10, 7, sph(x, 137, 11, 8, SAND, grain));
        for (const k of [-3, 3]) rect(x + k, 138, 1, 5, "#8c5410");
      }, "#4a2404");
    }, null, false);
    const flick = pulse(f, 6, 9, 10, 13) + pulse(f, 14, 17, 18, 21) + pulse(f, 32, 35, 36, 40);
    const twitch = Math.round(flick * 3) / 3;
    for (const s of [-1, 1]) {
      const tip = [72 + s * (40 + twitch * 4), 12 + twitch * (s > 0 ? 9 : 4)];
      still("ear" + s + "_" + twitch, () => {
        poly([[72 + s * 8, 42], [72 + s * 24, 22], tip, [72 + s * 38, 34], [72 + s * 34, 60]], lin(72 - 30, 16, 72 + 40, 70, SAND, grain));
        poly([[72 + s * 16, 42], [tip[0] - s * 5, tip[1] + 8], [72 + s * 30, 52]], lin(tip[0] - s * 6, tip[1], 72 + s * 20, 54, INNER, soft));
        for (let k = 0; k < 4; k++) line(72 + s * (16 + k * 3), 46 + k * 2, 72 + s * (23 + k * 3), 37 + k * 3, "#ffe880");
      }, "#4a2404");
    }
    still("head", () => {
      part(() => {
        ell(72, 62, 34, 28, sph(66, 54, 40, 34, SAND, grain));
        for (const s of [-1, 1]) poly([[72 + s * 26, 56], [72 + s * 42, 70], [72 + s * 30, 72], [72 + s * 38, 80], [72 + s * 16, 84]], lin(40, 56, 110, 92, SAND, grain));
      }, "#4a2404");
      part(() => {
        ell(65, 76, 10, 8, sph(63, 72, 13, 11, SAND.slice(6), fur)); ell(79, 76, 10, 8, sph(77, 72, 13, 11, SAND.slice(6), fur));
      }, "#bc8018", false);
      poly([[68, 70], [77, 70], [72, 75]], "#c84c48"); px(70, 71, "#ffb4a0");
      path([[72, 75], [72, 79], [68, 81]], "#5c3008"); path([[72, 79], [76, 81]], "#5c3008");
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) curve([[72 + s * 18, 74 + k * 3], [72 + s * 30, 72 + k * 5], [72 + s * 45, 72 + k * 7]], "#fff8c8");
      part(() => { poly([[72, 36], [77, 43], [72, 52], [67, 43]], lin(66, 36, 80, 52, TEAL)); px(70, 42, "#ffffff"); }, "#7c4c08");
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) curve([[72 + s * 8, 42 + k * 5], [72 + s * 16, 40 + k * 6], [72 + s * 24, 44 + k * 7]], "#bc8018", 2);
    }, null, false);
    const blink = f >= 24 && f < 27;
    for (const s of [-1, 1]) {
      const x = 72 + s * 15, y = 62;
      if (blink) { curve([[x - 8, y], [x, y + 4], [x + 8, y]], "#4a2404", 2); continue; }
      part(() => {
        ell(x, y, 8.5, 9.5, (i, j) => tone(TEAL, 0.42 + (j - y) / 17, i, j));
        ell(x, y, 3, 7.5, "#062028");
        ell(x - 3, y - 4, 2.6, 2.6, "#ffffff"); ell(x + 3, y + 4, 1.2, 1.2, "#e0fff4");
      }, "#3c1c04", false);
      curve([[x - 10, y - 7], [x, y - 12], [x + 10, y - 7]], "#8c5410", 2);
    }
    // 尻尾の先で渦を巻く金砂
    const tx = 122 + sway, ty = 80;
    for (let i = 0; i < 46; i++) {
      const s = ((i / 46 + f / 48) % 1), t = s * TAU * 2 + (i % 3) * TAU / 3 + a;
      const r = 3 + s * 17;
      const x = tx + Math.cos(t) * r, y = ty + Math.sin(t) * r * 0.55 - s * 34;
      const big = i % 4 === 0 && s < 0.8;
      if (big) { rect(x - 2, y - 1, 5, 3, "#8c5410"); rect(x - 1, y - 2, 3, 5, "#8c5410"); rect(x - 1, y - 1, 3, 3, i % 8 ? "#ffd048" : "#fff8c8"); }
      else { rect(x, y, 2, 2, i % 3 ? "#e4ac28" : "#bc8018"); }
    }
    for (let i = 0; i < 8; i++) {
      const s = ((f + i * 6) % 24) / 24, x = 130 + sway + (hash(i, 40) - 0.5) * 26, y = 96 + s * 40;
      rect(x, y, 2, 3, i % 2 ? "#e4ac28" : "#bc8018");
    }
    twink(f, 2, 40, 96, 6, "#fff8c8", "#8c5410"); twink(f, 20, 100, 44, 5, "#fff8c8", "#8c5410"); twink(f, 38, 46, 50, 5, "#fff8c8", "#8c5410");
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
return mon_hourglass_sand_cat_hi;
},
function(){
const japanese_shichirin_grill_hi = (() => {
  // 珪藻土の丸い七輪炭火コンロと焼き網　12fps・48コマ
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
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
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

  const CLAY = R("6c4c38 9c7854 c8a87c e8cc9c f8e4bc fff6dc"), BRASS = R("4c2c04 8c5c0c c4901c eccc48 fff098 fffce0");
  const WIRE = R("30344c 5c647c 98a2b8 d4dceb ffffff"), COAL = R("0a080c 1a1418 2e2428 4a3c40");
  const EMBER = R("5c0804 a81804 e83c04 ff7c0c ffb82c ffec80 fffce0");
  function scene(f, a) {
    const glow = Math.sin(a * 2) * 0.1;
    still("pot", () => {
      for (const x of [34, 116]) poly([[x, 134], [x + 16, 136], [x + 14, 150], [x + 2, 150]], cylV(x, x + 16, CLAY, speck));
      for (let x = 16; x <= 148; x++) {
        const u = (x - 82) / 66, w = Math.sqrt(Math.max(0, 1 - u * u));
        for (let y = 62; y <= Math.round(120 + 22 * w); y++) {
          const inset = Math.max(0, (y - 90) / 52) * 6;
          if (x < 16 + inset || x > 148 - inset) continue;
          px(x, y, cylV(16, 148, CLAY, (i, j) => speck(i, j) * 0.8 + (noise(i / 9, j / 13) - 0.5) * 0.12));
        }
      }
      for (const [y0, h] of [[78, 7], [122, 7]]) for (let x = 17; x <= 147; x++) {
        const u = (x - 82) / 66, y = Math.round(y0 + 15 * Math.sqrt(Math.max(0, 1 - u * u)));
        if (y0 > 100 && (x < 23 || x > 141)) continue;
        for (let k = 0; k < h; k++) px(x, y + k - 6, tone(BRASS, 0.5 - u * 0.3 + (k === 1 ? 0.35 : k > 4 ? -0.2 : 0) + (noise(x / 8, k / 1.5) - 0.5) * 0.14, x, y + k));
        if (x % 17 === 4) { px(x, y - 3, "#fffce0"); px(x + 1, y - 2, "#4c2c04"); }
      }
    }, "#2c180c");
    still("ventFrame", () => {
      poly([[60, 104], [104, 104], [104, 128], [60, 128]], lin(60, 102, 100, 134, BRASS, brushed));
      poly([[64, 108], [100, 108], [100, 124], [64, 124]], "#1a0804");
      ell(104, 116, 3, 3, sph(104, 116, 3, 3, BRASS));
    }, "#2c180c");
    for (const [x, y, rx, ry, o] of [[72, 120, 8, 5, 0], [86, 119, 9, 6, 2], [95, 121, 5, 4, 4], [79, 122, 6, 3, 1]]) {
      ell(x, y, rx, ry, (i, j) => tone(EMBER, 0.55 + glow * 1.6 + (noise(i / 3 + o, j / 3 - f % 12 / 12) - 0.5) * 0.7 - (j - y) / 20, i, j));
    }
    for (const x of [76, 88]) rect(x, 108, 2, 16, cylV(x, x + 2, BRASS));
    still("mouth", () => {
      part(() => {
        ell(82, 62, 66, 24, lin(30, 36, 130, 90, CLAY, speck));
        ell(82, 61, 66, 23, lin(30, 36, 130, 90, CLAY.slice(2), speck));
        ell(82, 62, 55, 18, "#24100c");
        ell(82, 64, 52, 15, flat(EMBER, 0.12, speck));
      }, "#2c180c");
    }, null, false);
    // 赤く熾った炭
    const coals = [[52, 62, 18, -0.2], [76, 55, 20, 0.15], [103, 57, 17, -0.1], [66, 70, 19, 0.1], [95, 69, 21, -0.18], [117, 65, 12, 0.3]];
    coals.forEach(([x, y, len, ang], k) => {
      part(() => {
        const p0 = [x - Math.cos(ang) * len * 0.6, y - Math.sin(ang) * len * 0.6], p1 = [x + Math.cos(ang) * len * 0.6, y + Math.sin(ang) * len * 0.6];
        tube([p0, p1], 6, 6, COAL, (i, j) => (noise(i / 2.4, j / 2.4) - 0.5) * 0.4);
        for (let j = y - 7; j <= y + 7; j++) for (let i = Math.floor(x - len); i <= x + len; i++) {
          const q = j * N + i;
          if (!tgt[q]) continue;
          const n = noise(i / 5 + k * 3, j / 3.5) + (j - y) / 22 + Math.sin(a * 2 + k) * 0.08;
          if (n > 0.6) px(i, j, tone(EMBER, (n - 0.6) * 2.3 + 0.2, i, j));
        }
        ell(p1[0], p1[1], 3, 5, sph(p1[0], p1[1], 4, 6, EMBER.slice(2)), ang);
      }, "#14080a", false);
    });
    still("net", () => {
      const inside = (x, y) => ((x - 82) / 60) ** 2 + ((y - 54) / 20) ** 2 < 0.96;
      part(() => {
        for (let y = 34; y <= 74; y++) for (let x = 22; x <= 142; x++) {
          if (!inside(x, y)) continue;
          const gx = (((x - 82) * (1 + (y - 54) / 140)) % 11 + 11) % 11, gy = (y - 34) % 8;
          if (gx < 1.7 || gy < 2) px(x, y, gy === 0 || gx < 0.9 ? "#d4dceb" : "#5c647c");
        }
        for (let i = 0; i < 360; i++) {
          const t = i / 360 * TAU, x = 82 + Math.cos(t) * 60, y = 54 + Math.sin(t) * 20;
          ell(x, y, 1.6, 1.6, tone(WIRE, 0.6 - Math.cos(t) * 0.25 - Math.sin(t) * 0.25, Math.round(x), Math.round(y)));
        }
        for (const s of [-1, 1]) curve([[82 + s * 59, 50], [82 + s * 70, 48], [82 + s * 70, 60], [82 + s * 59, 58]], "#98a2b8", 3);
      }, "#1c1e30", false);
    }, null, false);
    // 火の粉
    for (let i = 0; i < 9; i++) {
      const s = ((f + i * 16 / 3 + hash(i, 50) * 6) % 48) / 48;
      const x = 50 + hash(50, i) * 64 + Math.sin(s * 9 + i) * 5, y = 52 - s * 42;
      const big = s < 0.45;
      part(() => rect(x, y, big ? 3 : 2, big ? 3 : 2, s < 0.3 ? "#ffec80" : s < 0.65 ? "#ff7c0c" : "#e83c04"), big ? "#a81804" : null, false);
    }
    twink(f, 8, 42, 100, 5, "#fff098"); twink(f, 32, 124, 134, 5, "#fff098");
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
return japanese_shichirin_grill_hi;
},
function(){
const fx_peacock_feather_fan_hi = (() => {
  // 孔雀色の七色羽根が扇状に広がる幻惑　12fps・48コマ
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
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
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

  const BARB = R("043830 08604c 10906c 2cbc7c 74e48c c8fca8"), BARB2 = R("06284c 0c4c74 1478a0 30accc 80e4e8");
  const EYE = R("7c4c04 c48c0c f0c424 ffe868 fffcc8"), PUPIL = R("0c0838 1c146c 2c34b0 5468e8 a0b4ff");
  const GOLDQ = R("8c5c0c d8a420 ffe060");
  function feather(i, spread, f) {
    const k = i - 3, ang = -Math.PI / 2 + k * 0.36 * spread, len = 117 - Math.abs(k) * 18;
    const bx = 82, by = 142, c = Math.cos(ang), s = Math.sin(ang);
    const bend = k * 1.6;
    const at = (t, o = 0) => [bx + c * len * t - s * (o + bend * t * t), by + s * len * t + c * (o + bend * t * t)];
    const ramp = i % 2 ? BARB2 : BARB;
    const vane = () => {
      for (let t = 0.16; t < 0.92; t += 0.019) {
        const w = 4 + 13 * Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.72);
        for (const side of [-1, 1]) {
          const p = at(t), q = at(t + 0.09, side * w);
          const l = 0.36 + (side < 0 ? 0.18 : 0) + t * 0.24 + ((Math.round(t * 59) % 3) === 0 ? -0.24 : 0.08);
          line(p[0], p[1], q[0], q[1], (x, y) => tone(ramp, l, x, y), 2);
        }
      }
      curve([at(0), at(0.3), at(0.55), at(0.72)], (x, y) => tone(GOLDQ, x < bx ? 0.9 : 0.55, x, y), 2);
    };
    if (spread === 1) still("vane" + i, vane, "#041c24"); else part(vane, "#041c24");
    part(() => {
      const e = at(0.82);
      const shift = (f / 6 + i * 1.3) % 4;
      const halo = shift < 1 ? "#d85ccc" : shift < 2 ? "#e88c2c" : shift < 3 ? "#d8e040" : "#48e0c0";
      ell(e[0], e[1], 15, 12.5, (x, y) => (hash(x, y) > 0.25 ? tone(BARB, 0.55 + (hash(y, x) - 0.5) * 0.4, x, y) : 0), ang);
      ell(e[0], e[1], 12, 10, halo, ang);
      ell(e[0], e[1], 10, 8.5, sph(e[0], e[1], 12, 11, EYE), ang);
      ell(e[0] - c * 1.5, e[1] - s * 1.5, 6.5, 5.6, sph(e[0], e[1], 8, 7, BARB2), ang);
      ell(e[0] - c * 2.5, e[1] - s * 2.5, 4, 3.8, sph(e[0] - 1, e[1] - 1, 5, 5, PUPIL), ang);
      px(e[0] - 2, e[1] - 2, "#ffffff"); px(e[0] - 1, e[1] - 2, "#ffffff");
    }, "#041c24", false);
  }
  function scene(f, a) {
    const spread = f < 10 ? 1 - Math.sin(f / 10 * Math.PI) * 0.34 : 1;
    for (const i of [0, 6, 1, 5, 2, 4, 3]) feather(i, spread, f);
    still("grip", () => {
      part(() => {
        poly([[74, 132], [90, 132], [86, 152], [78, 152]], cylV(74, 90, EYE, brushed));
        ell(82, 136, 14, 9, sph(82, 136, 14, 10, EYE));
        ell(82, 136, 6, 5, sph(82, 136, 7, 6, BARB2)); px(80, 134, "#ffffff");
        for (const y of [145, 149]) rect(78, y, 9, 2, "#7c4c04");
      }, "#2c1804");
    }, null, false);
    for (let i = 0; i < 26; i++) {
      const s = ((f / 48) + hash(i, 61)) % 1;
      const x = 16 + hash(61, i) * 132 + Math.sin(s * TAU + i) * 4, y = 14 + ((hash(i, 62) * 104 - s * 26 + 130) % 112);
      const k = Math.sin(s * Math.PI);
      if (i % 4 === 0) spark(x, y, 5 * k, ["#ffe868", "#80e4e8", "#f094e0"][i % 3], "#7c4c9c");
      else if (k > 0.3) rect(x, y, 2, 2, ["#f0c424", "#30accc", "#d85ccc", "#2cbc7c"][i % 4]);
    }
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
return fx_peacock_feather_fan_hi;
},
function(){
const medical_suture_scissors_hi = (() => {
  // 糸を掬う小さな鉤付き抜糸ばさみ　12fps・48コマ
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
  const brushed = (x, y) => (noise(x / 14, y / 1.2) - 0.5) * 0.18;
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
  function lin(x0, y0, x1, y1, r, tex = none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) + tex(x, y), x, y);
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const STEEL = R("262c44 4a5474 76829e a4b0c8 d0d8e8 f0f4fc ffffff"), THREAD = R("0c1c64 1c40b0 3878e8 80c0ff");
  const PIV = [78, 80];
  function arm(ang, ringSide, hook) {
    const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
    const at = (d, o = 0) => [PIV[0] + c * d + nx * o, PIV[1] + s * d + ny * o];
    // 刃（d>0 は刃先側）と持ち手（d<0 側）
    part(() => {
      const o = -ringSide;
      tube(spline([at(-6, 0), at(-22, o * 2), at(-36, o * 8), at(-43, o * 11)], 6), 6, 4.5, STEEL, brushed);
      const r = at(-55, o * 14);
      for (let y = r[1] - 21; y <= r[1] + 21; y++) for (let x = r[0] - 21; x <= r[0] + 21; x++) {
        const dx = x - r[0], dy = y - r[1], u = dx * c + dy * s, v = dy * c - dx * s;
        const d = Math.hypot(u / 17, v / 14);
        if (d > 1 || d < 0.6) continue;
        const k = (d - 0.8) / 0.2, len = Math.hypot(dx, dy) || 1;
        px(x, y, tone(STEEL, 0.55 - k * (dx + dy * 1.2) / len * 0.3 + (1 - k * k) * 0.14, Math.round(x), Math.round(y)));
      }
      const tip = hook ? 62 : 68;
      poly([at(-8, -8), at(16, -8), at(tip, -2), at(tip + 3, 0), at(tip, 2), at(16, 8), at(-8, 8)], (x, y) => {
        const d = (x - PIV[0]) * c + (y - PIV[1]) * s, o2 = (x - PIV[0]) * nx + (y - PIV[1]) * ny;
        return tone(STEEL, 0.62 - o2 * 0.05 * (nx + ny > 0 ? 1 : -1) + (d > 20 && Math.abs(o2) < 1 ? 0.3 : 0) + brushed(Math.round(d), Math.round(o2 * 3)), x, y);
      });
      line(...at(6, -ringSide * 2), ...at(56, 0), "#ffffff");
      if (hook) {
        // 糸を掬う三日月くぼみ
        poly([at(54, ringSide), at(70, ringSide * 2), at(72, ringSide * 9), at(65, ringSide * 13), at(61, ringSide * 10), at(65, ringSide * 8), at(64, ringSide * 5), at(54, ringSide * 4)], lin(...at(54), ...at(74, ringSide * 12), STEEL.slice(3)));
      }
    }, "#14182c");
  }
  function scene(f, a) {
    const raw = f < 12 ? 1 : f < 18 ? 1 - (f - 12) / 6 * 0.84 : f < 26 ? 0.16 : f < 38 ? 0.16 + (f - 26) / 12 * 0.84 : 1;
    const open = Math.round(raw * 6) / 6;
    const base = -Math.PI / 4, half = 0.05 + open * 0.3;
    const a1 = base - half, a2 = base + half;
    // 掬われた青い縫合糸
    const hx = PIV[0] + Math.cos(a2) * 63 + Math.sin(a2) * -7, hy = PIV[1] + Math.sin(a2) * 63 + Math.cos(a2) * 7;
    const wig = Math.sin(a * 2) * 3;
    still("armA" + open, () => arm(a1, -1, false), null, false);
    still("armB" + open, () => arm(a2, 1, true), null, false);
    part(() => {
      tube(spline([[148, 120 + wig], [132, 112 - wig], [120, 92 + wig], [hx + 6, hy + 12], [hx, hy], [hx - 9, hy + 10], [112, 118 - wig], [96, 140], [112, 150 + wig * 0.5]], 8), 2.4, 1.8, THREAD, (x, y) => (((x + y) % 5) < 2 ? -0.2 : 0.08));
    }, "#08103c", false);
    part(() => {
      ell(PIV[0], PIV[1], 7, 7, sph(PIV[0], PIV[1], 8, 8, STEEL));
      ell(PIV[0], PIV[1], 3.5, 3.5, "#4a5474");
      const t = base + open * 0.6;
      line(PIV[0] - Math.cos(t) * 3, PIV[1] - Math.sin(t) * 3, PIV[0] + Math.cos(t) * 3, PIV[1] + Math.sin(t) * 3, "#f0f4fc");
    }, "#14182c");
    const snap = pulse(f, 17, 19, 22, 27);
    if (snap > 0) spark(PIV[0] + Math.cos(base) * 66, PIV[1] + Math.sin(base) * 66, 13 * snap, "#a0d8ff", "#2450b8");
    twink(f, 34, hx, hy - 2, 9, "#fff2a0", "#8c6410"); twink(f, 4, 104, 54, 5, "#a0d8ff", "#2450b8");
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
return medical_suture_scissors_hi;
},
function(){
const camel_cushioned_foot_hi = (() => {
  // 砂に沈まないラクダの広い足裏　12fps・48コマ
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
  const fur = (x, y) => (noise(x / 1.3 + y / 5, y / 3.2) - 0.5) * 0.3;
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function twink(f, at, x, y, r, c, edge) { const t = (f - at + 48) % 48; if (t < 10) spark(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge); }

  const HIDE = R("4c2408 7c4410 ac6c1c d49834 ecc060 fce094 fff4c8"), NAIL = R("24100c 4c2818 7c4c2c b4845c");
  const PADC = R("3c1c14 6c3c28 9c6448 c48c68 e4b494"), DUNE = R("945c1c c48c34 e8b854 fcdc84 fff4bc");
  function scene(f, a) {
    const land = Math.round(pulse(f, 8, 16, 24, 38) * 5) / 5, lift = f < 8 ? Math.round(Math.sin(f / 8 * Math.PI / 2) * 5) : Math.round(5 * (1 - Math.min(1, (f - 8) / 7))) + (f > 36 ? 0 : 0);
    const w = 1 + land * 0.12, sink = Math.round(land * 5);
    still("sand", () => {
      part(() => {
        poly([[10, 150], [26, 138], [52, 132], [112, 132], [138, 138], [154, 150]], lin(40, 124, 60, 164, DUNE, speck));
        for (let i = 0; i < 4; i++) curve([[18 + i * 8, 146 - i], [56 + i * 16, 140 + i * 2], [90 + i * 16, 145]], "#945c1c");
      }, "#4c2c08");
    }, null, false);
    const dy = sink - lift + (f > 40 ? Math.round((f - 40) / 8 * 0) : 0);
    const Y = v => v + dy, X = v => 82 + (v - 82) * w;
    still("foot" + dy + "_" + land, () => {
    // 脚
    part(() => {
      poly([[62, 10], [102, 10], [98, Y(36)], [96, Y(58)], [102, Y(78)], [104, Y(90)], [60, Y(90)], [63, Y(76)], [68, Y(56)], [66, Y(34)]], cylV(58, 108, HIDE, fur));
      ell(82, Y(60), 19, 13, sph(78, Y(56), 24, 18, HIDE, fur));
      for (let i = 0; i < 46; i++) {
        const x = 65 + hash(i, 71) * 34, y = 14 + hash(71, i) * 68;
        line(x, y, x - 1, y + 4 + hash(i, i) * 3, i % 2 ? "#fce094" : "#7c4410");
      }
    }, "#2c1404");
    // 肉厚クッション
    part(() => {
      ell(82, Y(128), 56 * w, 12 - land * 2, lin(40, Y(116), 60, Y(146), PADC, speck));
      ell(82, Y(125), 53 * w, 9, flat(PADC, 0.62, speck));
    }, "#24100c");
    for (const s of [-1, 1]) part(() => {
      const cx = 82 + s * 25 * w, cy = Y(108);
      ell(cx, cy, 27 * w, 20 - land * 2, sph(cx - 6, cy - 6, 34 * w, 27, HIDE, fur), s * 0.16);
      ell(cx + s * 4, cy + 14, 24 * w, 8, sph(cx, cy + 8, 30 * w, 14, HIDE.slice(0, 11), fur));
      for (let i = 0; i < 24; i++) {
        const x = cx - 20 + hash(i, s + 80) * 40, y = cy - 15 + hash(s + 81, i) * 24;
        line(x, y, x + s * 2, y + 4, i % 3 ? "#fce094" : "#ac6c1c");
      }
    }, "#2c1404");
    for (const s of [-1, 1]) part(() => {
      const cx = 82 + s * 27 * w, cy = Y(127);
      poly([[cx - 10, cy - 5], [cx + 10, cy - 5], [cx + 8 + s * 3, cy + 3], [cx + s * 5, cy + 10], [cx - 8 + s * 3, cy + 3]], lin(cx - 8, cy - 6, cx + 8, cy + 10, NAIL.concat(C("#e4c8a0"))));
      line(cx - 6, cy - 3, cx + 4, cy - 3, "#f4dcb4");
      line(cx + s * 2, cy, cx + s * 4, cy + 6, "#4c2818");
    }, "#2c1404");
    part(() => {
      curve([[82, Y(94)], [80, Y(106)], [82, Y(122)]], "#4c2408", 3);
      for (let i = 0; i < 18; i++) line(64 + i * 2, Y(88) + (i % 3), 63 + i * 2 + (i - 9) * 0.2, Y(96) + (i % 4), i % 2 ? "#ecc060" : "#d49834");
    }, null, false);
    }, null, false);
    // 着地の砂ぼこり
    const k = f >= 14 && f < 38 ? (f - 14) / 24 : -1;
    if (k >= 0) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = 82 + s * (52 + k * (10 + i * 3) + i * 2), y = 140 - k * (6 + i * 9) - (i % 2) * 4;
      const r = (6 - i) * (1 - k) + 1;
      if (r > 1.2) ell(x - s * 5, y, r, r * 0.8, (i2, j2) => (((i2 + j2) & 1) ? 0 : tone(DUNE, 0.55, i2, j2)));
    }
    if (land > 0.5) for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) line(82 + s * (64 + land * 3), Y(114) + i * 9, 82 + s * (70 + land * 3), Y(111) + i * 11, "#8c5c2c", 2);
    }
    twink(f, 40, 46, 104, 6, "#fff4bc", "#8c5c1c"); twink(f, 2, 122, 110, 5, "#fff4bc", "#8c5c1c");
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
return camel_cushioned_foot_hi;
}
]);
