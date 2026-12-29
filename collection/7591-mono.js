window.pixelBatch("7591-mono",[
function(){
const fx_stained_glass_burst_mono = (() => {
  // 色とりどりのステンド片が放射状に弾ける光　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 78, CY = 78;
  function tone(kind) {
    if (kind === 0) return 0.14;
    if (kind === 1) return hatch(4, 1, 1, 0, 1, 2);
    if (kind === 2) return (x, y) => (mod(x, 4) === 0 && mod(y, 4) === 0 ? 0 : 1);
    return 0.5;
  }
  function shard(x, y, size, a, kind, sides) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const k = a + i / sides * TAU + (i % 2) * 0.35;
      const r = size * (i === 0 ? 1.45 : i % 2 ? 0.72 : 1);
      pts.push([x + Math.cos(k) * r, y + Math.sin(k) * r]);
    }
    poly(pts, tone(kind), 2);
    if (size > 5) {
      const p = pts[0], q = pts[1];
      line(x + (p[0] - x) * 0.55, y + (p[1] - y) * 0.55, x + (q[0] - x) * 0.55, y + (q[1] - y) * 0.55, kind === 2 ? 0 : 1, 1.6);
    }
  }
  const art = t => {
    // 外へ走る光の輪
    for (const lag of [0, 24]) {
      const s = mod(t + lag, 48) / 48;
      const r = 16 + s * 44;
      for (let i = 0; i < 90; i++) {
        if (i % 3 === 0 || (s > 0.6 && i % 3 === 1)) continue;
        const a = i / 90 * TAU;
        seg(CX + Math.cos(a) * r, CY + Math.sin(a) * r, CX + Math.cos(a) * r, CY + Math.sin(a) * r, 1, 1);
      }
      done(1, 1);
    }
    const list = [];
    for (let i = 0; i < 24; i++) {
      const s = mod(t / 48 + (i % 3) / 3 + (i >> 1) * 0.013, 1);
      list.push({ s, i });
    }
    list.sort((a, b) => a.s - b.s);
    for (const { s, i } of list) {
      const a = i * TAU / 24 + (i % 3) * 0.09;
      const r = 12 + (1 - Math.pow(1 - s, 1.7)) * 50;
      const size = s < 0.55 ? 3 + s * 12 : 9.6 - (s - 0.55) * 15;
      shard(CX + Math.cos(a) * r, CY + Math.sin(a) * r, size * (i % 2 ? 0.8 : 1.05), a + s * TAU * (i % 2 ? 1 : -1), mod(i, 4), 4 + i % 3);
    }
    // 中心の閃光
    const beat = (t % 16) / 16;
    const star = [];
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU + t * TAU / 192;
      const r = i % 4 === 0 ? (i % 8 === 0 ? 36 - beat * 8 : 23 + beat * 6) : i % 2 ? 9 : 11;
      star.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]);
    }
    poly(star, 1, 2);
    ell(CX, CY, 9 + (1 - beat) * 3, 9 + (1 - beat) * 3, (x, y) => (Math.hypot(x - CX, y - CY) > 6 ? 0.7 : 1), 0);
    for (const [x, y, at] of [[34, 40, 4], [122, 50, 16], [112, 118, 28], [40, 112, 40]]) twinkle(t, at, x, y, 7);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_stained_glass_burst_mono;
},
function(){
const porcupine_quill_fan_mono = (() => {
  // 縞模様に逆立つヤマアラシの針　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const BX = 78, BY = 128;
  function quill(a, len, w, bands, phase) {
    const s = Math.sin(a), c = -Math.cos(a);
    const x1 = BX + s * len, y1 = BY + c * len;
    const x0 = BX + s * 8, y0 = BY + c * 8;
    const L = len - 8;
    const P = (u, v) => [x0 + s * u - c * v, y0 + c * u + s * v];
    poly([P(0, -w * 0.5), P(L * 0.45, -w), P(L * 0.75, -w * 0.7), [x1, y1], P(L * 0.75, w * 0.7), P(L * 0.45, w), P(0, w * 0.5)], (x, y) => {
      const u = (x - x0) * s + (y - y0) * c, v = -(x - x0) * c + (y - y0) * s;
      const band = mod(u / L * bands + phase, 1);
      const black = u < L - 8 ? band < 0.48 : u < L - 3;
      if (black) return v < -w * 0.35 ? 0.45 : 0;
      return v > w * 0.35 ? 0.55 : 1;
    }, 1.5);
  }
  function mound() {
    ell(78, 139, 58, 7, hatch(3, 1, 1, 0, 0.35), 0);
    const pts = bez([22, 136], [34, 106], [58, 108], [78, 108], 16).concat(bez([78, 108], [100, 108], [124, 108], [136, 136], 16), [[112, 142], [78, 139], [48, 142]]);
    poly(pts, ball(60, 114, 74, 38, 0.02, 0.5), 2);
    for (let i = 0; i < 90; i++) {
      const x = 30 + (i * 47) % 97, y = 114 + (i * 31) % 26;
      if (!g[y * S + x]) continue;
      const dx = (x - 78) * 0.09;
      line(x, y, x + dx, y - 4 - (i % 3), i % 3 === 0 ? 1 : i % 3 === 1 ? 0.6 : 0, 1.3);
    }
  }
  const art = t => {
    bake("mound", mound);
    const raise = d => {
      const s = (t - 4 - d * 2.4);
      if (s < 0) return 0;
      if (s < 4) return s / 4 * 1.12;
      if (s < 7) return 1.12 - (s - 4) * 0.04;
      if (t < 34) return 1;
      return Math.max(0, 1 - (t - 34) / 12);
    };
    const quiver = t >= 18 && t < 34 ? (t % 2 ? 0.014 : -0.014) * (1 - (t - 18) / 18) : 0;
    const rows = [
      { n: 15, len: 98, spread: 1.34, w: 3.4, bands: 3.5, ph: 0.1 },
      { n: 12, len: 76, spread: 1.24, w: 3.2, bands: 3, ph: 0.55 },
      { n: 9, len: 52, spread: 1.12, w: 3, bands: 2.4, ph: 0.3 }
    ];
    rows.forEach((row, k) => {
      const order = [];
      for (let i = 0; i < row.n; i++) order.push(i);
      order.sort((a, b) => Math.abs(b - (row.n - 1) / 2) - Math.abs(a - (row.n - 1) / 2));
      for (const i of order) {
        const u = i / (row.n - 1) * 2 - 1;
        const up = raise((1 - Math.abs(u)) * 4 + k);
        const a = u * row.spread * (0.88 + up * 0.1) + quiver * (i % 2 ? 1 : -1) * (1 + k);
        const len = row.len * (1 - 0.34 * u * u) * (0.82 + up * 0.17) + ((i * 7) % 5) - 2;
        quill(a, len, row.w, row.bands, row.ph + (i % 3) * 0.07);
      }
    });
    // 根元の毛
    for (let i = 0; i < 21; i++) {
      const x = 50 + i * 2.8, h = 10 + (i * 5) % 9;
      path([[x, 131], [x + (x - 78) * 0.25, 131 - h]], 3, i % 3 === 0 ? 0.9 : 0.15, 1, 1);
    }
    ell(78, 132, 36, 7, ball(68, 128, 44, 12, 0, 0.55), 1);
    for (let i = 0; i < 24; i++) {
      const x = 48 + (i * 23) % 61, y = 128 + (i * 5) % 9;
      line(x, y, x + (x - 78) * 0.08, y - 3, i % 2 ? 1 : 0.7, 1.2);
    }
    if (t >= 6 && t < 18) {
      const s = t - 6;
      for (const side of [-1, 1]) {
        path(bez([78 + side * (39 + s), 40 - s], [78 + side * (48 + s), 49 - s], [78 + side * (55 + s * 0.4), 60], [78 + side * (57 + s * 0.3), 70], 8), 2.4, 1, 1.5);
      }
    }
    twinkle(t, 16, 60, 40, 5);
    twinkle(t, 24, 112, 54, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcupine_quill_fan_mono;
},
function(){
const dental_scaler_ultrasonic_mono = (() => {
  // 水しぶきで歯石を取る超音波清掃器　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function tooth() {
    ell(52, 142, 40, 4.5, hatch(3, 1, 1, 0, 0.35), 0);
    poly([[12, 134], [20, 126], [34, 123], [48, 128], [66, 124], [84, 130], [92, 140], [78, 144], [24, 144], [12, 141]], ball(36, 126, 56, 24, 0.25, 0.8), 2);
    const crown = [[20, 100], [24, 90], [33, 87], [44, 93], [54, 87], [66, 88], [73, 96], [72, 112], [66, 124], [62, 134], [54, 133], [50, 120], [44, 119], [39, 133], [31, 134], [27, 122], [21, 112]];
    poly(crown, ball(34, 98, 46, 40, 0.55, 1.3), 2);
    path(bez([30, 94], [38, 100], [44, 101], [46, 95]), 1.6, 0);
    path([[54, 92], [58, 99], [66, 95]], 1.4, 0);
    line(25, 100, 27, 112, 1, 3);
  }
  function tartar(t) {
    const clean = t / 48;
    [[60, 116, 6], [66, 108, 5], [56, 123, 4], [69, 101, 4], [27, 118, 4]].forEach(([x, y, r], i) => {
      const k = i === 4 ? 1 : clamp(1.2 - Math.sin(clean * Math.PI) * (1.1 - i * 0.18));
      if (k < 0.2) return;
      ell(x, y, r * k, r * k * 0.8, (px, py) => (hash(px, py) > 0.65 ? 0.9 : 0.15), 1.5);
    });
  }
  function piece(j) {
    const o = p => p.map(q => [q[0] + j, q[1] - j]);
    // ホース
    path(o(bez([130, 26], [149, 38], [132, 62], [141, 92])), 8, hatch(4, 0, 1, 0, 0.6), 2);
    path(o([[132, 24], [88, 68]]), 18, (x, y) => {
      const across = ((x - j - 110) + (y + j - 46)) / 12.7;
      const along = ((x - j - 110) - (y + j - 46)) / 1.414;
      if (along < 6 && along > -20 && mod(along, 4) < 1.4) return 0.1;
      if (along > 17) return 0.45 - across * 0.3;
      return across < -0.35 ? 1 : across < 0.2 ? 0.85 : 0.45;
    }, 2);
    path(o([[131, 22], [116, 37]]), 2.4, 1);
    path(o([[91, 65], [78, 78]]), 13, (x, y) => (((x - j) + (y + j) - 156) < -3 ? 1 : 0.35), 2, 8);
    line(83 + j, 66 - j, 94 + j, 77 - j, 0, 2);
    // 曲がった先端チップ
    path(o(bez([80, 76], [66, 89], [62, 92], [62, 99]).concat(bez([62, 99], [63, 106], [70, 107], [73, 103]))), 6.4, ball(64, 84, 26, 30, 0.6, 1.3), 2, 1.6);
  }
  const art = t => {
    const j = t % 2;
    bake("tooth", tooth);
    tartar(t);
    piece(j);
    // 超音波の波
    for (let k = 0; k < 3; k++) {
      const s = mod(t + k * 4, 12), r = 9 + s * 2;
      for (const [a0, a1] of [[-0.6, 0.5], [1.5, 2.4]]) {
        const pts = [];
        for (let i = 0; i <= 6; i++) {
          const a = a0 + (a1 - a0) * i / 6;
          pts.push([72 + Math.cos(a) * r, 103 + Math.sin(a) * r]);
        }
        path(pts, s < 7 ? 2 : 1.2, 1, 1);
      }
    }
    // 水ミスト
    for (let i = 0; i < 34; i++) {
      const s = mod(t + i * 5, 16) / 16;
      const a = -2.9 + (i * 0.618 % 1) * 3.9;
      const d = 5 + s * (20 + (i % 5) * 6);
      const x = 72 + Math.cos(a) * d, y = 102 + Math.sin(a) * d + s * s * 12;
      const r = s < 0.3 ? 2.2 : s < 0.7 ? 1.5 : 0.8;
      ell(x, y, r, r, 1, 1);
    }
    twinkle(t, 4, 36, 104, 7);
    twinkle(t, 20, 120, 34, 6);
    twinkle(t, 34, 50, 97, 7);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_scaler_ultrasonic_mono;
},
function(){
const animal_margay_branch_mono = (() => {
  // 大きな瞳と長い尾で枝を渡る美しいマーゲイ猫　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const fur = (x, y) => clamp(0.9 - (y - 60) * 0.004 - (x - 80) * 0.0022 - (hash(x, y >> 1) > 0.85 ? 0.3 : 0));
  function rosette(x, y, r, a) {
    ell(x, y, r, r * 0.75, 0, 0, a);
    ell(x + Math.cos(a), y + Math.sin(a), r * 0.52, r * 0.34, 0.45, 0, a);
    line(x + r * 0.3, y - r, x + r, y - r * 0.2, 0.9, 1.4);
  }
  function branch() {
    path([[18, 120], [50, 114], [100, 116], [140, 107]], 15, (x, y) => {
      const bark = Math.sin(x * 0.5 + Math.sin(y * 0.6) * 2);
      const top = y - (116 - (x > 100 ? (x - 100) * 0.22 : 0));
      return bark > 0.75 ? 0.05 : clamp(0.55 - top * 0.05);
    }, 2, 10);
    path([[34, 117], [24, 131], [16, 135]], 6, 0.35, 2, 3);
    ell(28, 118, 4, 2.6, 0.8, 1.5);
    for (const [x, y, a] of [[20, 138, 0.5], [31, 137, -0.6], [134, 99, -0.8], [137, 117, 0.6]]) {
      ell(x, y - 2, 8, 4, ball(x - 2, y - 4, 10, 6, 0.2, 1.1), 2, a);
      line(x - 6 * Math.cos(a), y - 2 - 6 * Math.sin(a), x + 6 * Math.cos(a), y - 2 + 6 * Math.sin(a), 0, 1);
    }
  }
  function body() {
    ell(90, 92, 37, 23, fur, 2, -0.08);
    ell(115, 93, 18, 20, fur, 2);
    for (const [x, y, r, a] of [[84, 80, 4.4, 0.3], [97, 78, 4.8, -0.2], [110, 82, 4.6, 0.5], [88, 93, 4, 1], [101, 91, 4.6, 0.1], [121, 92, 4.2, -0.7], [113, 101, 4.4, 0.8], [93, 104, 3.6, 0.2], [74, 82, 3.6, -0.4], [124, 103, 3, 0.4]]) rosette(x, y, r, a);
    // 垂れる後脚と前脚
    path([[118, 103], [106, 112], [96, 113]], 11, fur, 2, 8);
    path([[72, 94], [66, 108], [56, 111]], 11, fur, 2, 9);
    path([[58, 98], [46, 108], [38, 111]], 10, fur, 2, 9);
    ell(72, 101, 2.6, 2, 0, 0); ell(66, 105, 2, 1.6, 0, 0); ell(112, 107, 2.6, 2, 0, 0);
    for (const [x, y] of [[55, 112], [37, 112], [95, 114]]) {
      ell(x, y, 7, 4.4, 1, 2);
      line(x - 3, y + 1, x - 3, y + 4, 0, 1); line(x, y + 1, x, y + 4, 0, 1);
    }
  }
  function head(t) {
    const flick = t >= 20 && t < 24 ? 3 : 0;
    for (const s of [-1, 1]) {
      const X = v => 54 + s * v, f = s > 0 ? flick : 0;
      poly([[X(10), 39], [X(27 + f), 25 + f], [X(30), 52]], fur, 2);
      poly([[X(15), 40], [X(24 + f), 31 + f], [X(25), 47]], 0.15, 1);
      line(X(17), 43, X(23), 36, 1, 1.2);
    }
    ell(54, 62, 31, 27, ball(46, 52, 42, 40, 0.75, 1.15), 2);
    poly([[24, 66], [18, 75], [28, 75], [25, 83], [38, 84], [54, 89], [70, 84], [83, 83], [80, 75], [90, 75], [84, 66]], 1, 1);
    ell(54, 74, 21, 14, 1, 0);
    for (const [a, b, c, d] of [[47, 37, 50, 49], [54, 36, 54, 47], [61, 37, 58, 49], [41, 39, 42, 45], [67, 39, 66, 45]]) line(a, b, c, d, 0, 2.4);
    const blink = t >= 36 && t < 40;
    for (const s of [-1, 1]) {
      const x = 54 + s * 13;
      if (blink) {
        path([[x - 9, 59], [x, 63], [x + 9, 59]], 2.6, 0);
      } else {
        ell(x, 60, 10, 10, 0, 0, s * 0.25);
        ell(x, 60, 8, 8, ball(x + 3, 65, 11, 11, 0.45, 1.1), 0);
        ell(x, 60, 4, 7.4, 0, 0);
        ell(x - 2.6, 56, 2.8, 2.8, 1, 0);
        dot(x + 3, 64, 1); dot(x + 2, 64, 1);
      }
      line(x + s * 9, 62, x + s * 17, 66, 0, 2);
      line(x - s * 5, 48, x - s * 3, 45, 0, 1.6);
    }
    poly([[49, 71], [59, 71], [54, 77]], 0.1, 1);
    dot(51, 72, 1); dot(52, 72, 1);
    path([[47, 80], [51, 82], [54, 79], [57, 82], [61, 80]], 1.6, 0);
    line(54, 76, 54, 79, 0, 1.4);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        dot(54 + s * (8 + k * 3), 76 + k % 2 * 2, 0);
        path([[54 + s * 14, 76 + k * 3], [54 + s * 27, 73 + k * 5], [54 + s * 38, 74 + k * 6]], 1, 0);
      }
    }
  }
  function tail(t) {
    const sw = Math.sin(t * TAU / 24);
    const pts = bez([126, 94], [150 - sw * 3, 100], [126 + sw * 16, 131], [116 + sw * 22, 134], 24)
      .concat(bez([116 + sw * 22, 134], [106 + sw * 28, 138], [98 + sw * 28, 130], [102 + sw * 26, 124], 8).slice(1));
    path(pts, 13, fur, 2, 9);
    for (let i = 5; i < 30; i += 4) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      line(p[0] - dy / L * 5, p[1] + dx / L * 5, p[0] + dy / L * 5, p[1] - dx / L * 5, 0, 3);
    }
    const e = pts[pts.length - 1];
    ell(e[0], e[1], 4.6, 4.6, 0, 1);
  }
  const art = t => {
    bake("branch", branch);
    bake("body", body);
    tail(t);
    head(t);
    twinkle(t, 10, 78, 36, 5);
    twinkle(t, 28, 134, 66, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_margay_branch_mono;
},
function(){
const food_masala_dosa_cone_mono = (() => {
  // 黄金色にパリッと巻いた円錐形の南印ドーサ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function plate() {
    ell(78, 133, 67, 13, 0, 1);
    ell(78, 128, 67, 14, ball(54, 120, 96, 24, 0.3, 1.1), 2);
    ell(78, 127, 57, 10, hatch(4, 1, 2, 0.35, 0.85, 1), 1);
    ell(78, 128, 52, 8.6, ball(92, 134, 70, 14, 0.55, 1.1), 0);
  }
  function cone() {
    const apex = [80, 36];
    const pts = [apex].concat(bez([113, 112], [110, 128], [50, 132], [40, 114], 24));
    poly(pts, (x, y) => {
      const dy = y - apex[1], u = (x - apex[0]) / (dy + 1);
      let v = 0.9 - Math.abs(u + 0.18) * 0.75 - dy * 0.0012;
      // 焼き色のむらと薄皮の泡
      const n = hash(x >> 2, y >> 2), m = hash(x, y);
      if (n > 0.8) v -= 0.24;
      else if (n < 0.1) v += 0.2;
      if (m > 0.95) v -= 0.35;
      return clamp(v);
    }, 2);
    // 巻き目
    path(bez(apex, [78, 60], [66, 92], [50, 122], 20), 2, 0);
    path(bez([80, 38], [81, 62], [71, 94], [56, 124], 20), 1.4, 1);
    path(bez([82, 44], [88, 74], [90, 96], [84, 125], 20), 1.2, 0);
    path(bez([44, 108], [58, 116], [88, 112], [108, 98], 16), 1.6, 0);
    path(bez([45, 111], [60, 119], [90, 115], [109, 101], 16), 1.2, 1);
    for (const [x, y, r] of [[68, 92, 4], [88, 80, 3], [94, 106, 4.5], [74, 70, 2.4], [78, 108, 3]]) {
      ell(x, y, r, r * 0.75, hatch(2, 1, 1, 0.1, 0.6), 0);
      path([[x - r, y - 1], [x, y - r], [x + r, y - 1]], 1.2, 1);
    }
  }
  function katori(x, y, kind) {
    poly(bez([x - 21, y], [x - 19, y + 18], [x + 19, y + 18], [x + 21, y], 16), cyl(x - 21, x + 21, 0.2, 1.1), 2);
    ell(x, y, 21, 8, 1, 2);
    ell(x, y + 1, 17, 5.6, kind ? 0.94 : 0.2, 1);
    for (let i = 0; i < 16; i++) {
      const px = x - 13 + (i * 11) % 27, py = y - 2 + (i * 5) % 7;
      if (kind) { dot(px, py, 0); if (i % 5 === 0) line(px - 1, py, px + 2, py - 1, 0, 1.4); }
      else { dot(px, py, 1); if (i % 4 === 0) dot(px + 1, py, 1); }
    }
    path(bez([x - 12, y + 1], [x - 6, y - 4], [x + 2, y - 4], [x + 6, y - 2], 8), 1.6, kind ? 0.5 : 1);
  }
  const art = t => {
    bake("plate", plate);
    bake("cone", cone);
    katori(31, 124, 0);
    katori(124, 122, 1);
    ell(31 + Math.round(Math.sin(t * TAU / 24) * 6), 123, 2.2, 1.2, 1, 0);
    steam(78, 32, 20, t, 0);
    steam(90, 40, 18, t, 1.4);
    steam(68, 46, 16, t, 2.7);
    twinkle(t, 4, 70, 74, 6);
    twinkle(t, 20, 91, 92, 6);
    twinkle(t, 34, 134, 102, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_masala_dosa_cone_mono;
},
function(){
const toy_sewing_machine_mini_mono = (() => {
  // ハンドルで針が上下する子ども用ミニミシン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const pink = ball(62, 48, 100, 90, 0.42, 0.98);
  function machine() {
    ell(78, 144, 62, 3, 0.25, 0);
    // ベッドと足
    for (const x of [24, 118]) poly([[x, 134], [x + 16, 134], [x + 14, 143], [x + 2, 143]], cyl(x, x + 16, 0, 0.7), 2);
    poly([[16, 118], [21, 112], [136, 112], [141, 118], [141, 136], [16, 136]], (x, y) => (y < 119 ? 0.92 : cyl(16, 141, 0.3, 0.62)(x, y)), 2);
    line(18, 119, 139, 119, 0, 1.6);
    for (let x = 30; x < 132; x += 14) {
      path([[x - 3, 127], [x, 124], [x + 3, 127], [x, 130], [x - 3, 127]], 1.4, 1);
    }
    // 支柱とアーム
    const body = [[34, 46], [46, 40], [70, 46], [96, 44], [116, 44], [126, 54], [128, 112], [98, 112], [100, 78], [92, 70], [58, 70], [54, 74], [54, 90], [30, 90], [28, 56]];
    poly(body, pink, 2);
    path(bez([36, 50], [50, 44], [68, 54], [96, 50]), 3, 1);
    line(105, 76, 104, 106, 1, 2.4);
    path(bez([60, 70], [70, 62], [94, 64], [100, 80]), 1.6, 0);
    ell(76, 59, 9, 7, 1, 2);
    path([[76, 63], [70, 58], [72, 55], [76, 57], [80, 55], [82, 58], [76, 63]], 2, 0);
    poly([[30, 90], [54, 90], [51, 96], [33, 96]], grad(90, 96, 0.8, 0.2), 2);
    // 糸巻き台
    line(92, 26, 92, 44, 0, 3.4);
    poly([[80, 24], [104, 24], [104, 29], [80, 29]], cyl(80, 104, 0.5, 1.2), 2);
    poly([[83, 29], [101, 29], [101, 39], [83, 39]], (x, y) => (mod(y + (x >> 2), 3) === 0 ? 0.55 : cyl(83, 101, 0, 0.3)(x, y)), 1.5);
    poly([[79, 39], [105, 39], [105, 44], [79, 44]], cyl(79, 105, 0.5, 1.2), 2);
    ell(92, 24, 12, 3, 0.9, 1.5);
  }
  function wheel(t) {
    const a = t * TAU / 16;
    ell(128, 70, 16, 19, ball(122, 62, 22, 26, 0.25, 1.1), 2);
    ell(128, 70, 11, 14, 0, 0);
    ell(128, 70, 9, 12, ball(125, 66, 14, 16, 0.55, 1.2), 0);
    for (let k = 0; k < 3; k++) {
      const b = a + k * TAU / 3;
      line(128, 70, 128 + Math.cos(b) * 9, 70 + Math.sin(b) * 12, 0, 2.6);
    }
    const hx = 128 + Math.cos(a) * 10, hy = 70 + Math.sin(a) * 13;
    line(128, 70, hx, hy, 0, 5); line(128, 70, hx, hy, 1, 2);
    ell(hx, hy, 6, 6, ball(hx - 2, hy - 2, 8, 8, 0.55, 1.4), 2);
    ell(hx, hy, 1.6, 1.6, 0, 0);
    ell(128, 70, 3, 3, 0, 0);
  }
  const art = t => {
    bake("machine", machine);
    wheel(t);
    const dip = Math.round((1 - Math.cos(t * TAU / 8)) * 4.5);
    // 糸
    path([[88, 32], [62, 44 + 0], [44, 58 + dip], [38, 82], [42, 96 + dip]], 1.2, 0);
    // 針棒と針
    poly([[39, 94 + dip], [47, 94 + dip], [47, 98 + dip], [39, 98 + dip]], 0.7, 1.5);
    line(42, 98, 42, 100 + dip, 0, 3);
    line(42, 99 + dip, 42, 109 + dip, 0, 3); line(42, 99 + dip, 42, 108 + dip, 1, 1);
    poly([[33, 106], [37, 106], [37, 111], [48, 111], [48, 106], [51, 106], [51, 113], [33, 113]], 0.8, 1.5);
    // 流れる布と縫い目
    const move = (t * 1.5) % 12;
    poly([[9, 110], [30, 108], [68, 113], [82, 118], [62, 120], [24, 117], [11, 121]], (x, y) => (mod(x - move, 6) < 2 && mod(y, 6) < 2 ? 0.1 : 0.96), 1.5);
    for (let x = 14 + move; x < 40; x += 6) line(x, 113, x + 3, 113, 0, 1.4);
    if (dip > 6) for (const s of [-1, 1]) line(42 + s * 8, 104, 42 + s * 13, 101, 0, 2);
    twinkle(t, 6, 40, 52, 6);
    twinkle(t, 26, 114, 60, 5);
    twinkle(t, 38, 130, 126, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_sewing_machine_mini_mono;
},
function(){
const gymnastics_springboard_mono = (() => {
  // バネがしなる跳馬用の木製ロイター踏み板　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const woodTone = (x, y) => (mod(y * 1.2 + Math.sin(x * 0.07) * 3, 6) < 1.3 ? 0.1 : 0.58 - (x - 10) * 0.0016);
  function base() {
    ell(78, 141, 68, 5, hatch(3, 1, 1, 0, 0.35), 0);
    poly([[12, 122], [136, 122], [146, 112], [22, 112]], 0.82, 2);
    poly([[12, 122], [136, 122], [136, 138], [12, 138]], woodTone, 2);
    poly([[136, 122], [146, 112], [146, 128], [136, 138]], 0.18, 2);
    line(14, 124, 134, 124, 1, 1.4);
    for (const x of [20, 128]) { ell(x, 130, 2.8, 2.8, 1, 1); line(x - 2, 130, x + 2, 130, 0, 1); }
    poly([[18, 138], [34, 138], [32, 142], [20, 142]], 0, 1);
    poly([[114, 138], [130, 138], [128, 142], [116, 142]], 0, 1);
  }
  function coil(x, y0, y1) {
    const turns = 3, pts = [];
    for (let i = 0; i <= turns * 16; i++) {
      const u = i / (turns * 16), a = u * turns * TAU;
      pts.push([x + Math.cos(a) * 11, y0 + (y1 - y0) * u + Math.sin(a) * 3.4]);
    }
    ell(x, y1 + 1, 14, 4.4, 0.6, 1.5);
    path(pts, 3.6, cyl(x - 13, x + 13, 0.55, 1.2), 1.5);
    ell(x, y0, 13, 3.6, 0.85, 1.5);
  }
  function board(d) {
    const L = [10, 100 + d * 0.3], R = [134, 58 + d];
    const P = (u, off, lift) => [L[0] + (R[0] - L[0]) * u + off, L[1] + (R[1] - L[1]) * u - lift - Math.sin(u * Math.PI) * d * -0.12];
    const top = [], edge = [], low = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      top.push(P(u, 0, 0));
      edge.push(P(u, 12, 14));
      low.push(P(u, 0, -12));
    }
    poly(top.concat(low.slice().reverse()), (x, y) => woodTone(x, y + Math.round((x - 10) * 0.33)), 2);
    // 赤いフェルト面
    poly(top.concat(edge.slice().reverse()), (x, y) => {
      const n = hash(x, y);
      return n > 0.88 ? 0.75 : n < 0.2 ? 0.02 : 0.27;
    }, 2);
    path(top, 1.6, 1);
    for (let i = 1; i < 10; i += 2) line(top[i][0] + 2, top[i][1] - 3, edge[i][0] - 2, edge[i][1] + 3, 0.6, 1.4);
    poly([P(1, 0, 0), P(1, 12, 14), P(1, 12, 2), P(1, 0, -12)], 0.12, 2);
    return P;
  }
  const art = t => {
    let d;
    if (t < 12) d = 0;
    else if (t < 22) d = Math.pow(Math.sin((t - 12) / 10 * Math.PI / 2), 2) * 18;
    else if (t < 25) d = 18;
    else if (t < 29) d = 18 - (t - 24) * 6.5;
    else d = -8 * Math.cos((t - 28) * 0.8) * Math.exp(-(t - 28) * 0.16);
    d = Math.round(d);
    bake("base", base);
    coil(78, 84 + d * 0.72, 114);
    coil(112, 73 + d * 0.9, 114);
    const P = board(d);
    if (t >= 26 && t < 34) {
      const s = t - 26;
      for (const u of [0.55, 0.75, 0.93]) {
        const p = P(u, 4, 20 + s * 1.6);
        line(p[0], p[1], p[0] - 3, p[1] - 11 + s, 1, 3, 1.5);
      }
    }
    if (t >= 16 && t < 25) {
      const s = t - 16;
      for (const s2 of [-1, 1]) line(95 + s2 * (32 + s), 104, 95 + s2 * (37 + s), 101 - s * 0.4, 1, 2.4, 1.5);
    }
    twinkle(t, 2, 60, 74, 6);
    twinkle(t, 32, 132, 44, 7);
    twinkle(t, 40, 30, 130, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gymnastics_springboard_mono;
},
function(){
const fleece_zip_pullover_mono = (() => {
  // 胸ポケット付きの暖かいバイカラーフリース　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const boa = (x, y) => {
    const row = Math.floor(y / 6), px = mod(x + (row % 2) * 3.5, 7) - 3.5, py = mod(y, 6) - 3;
    const r = Math.hypot(px, py);
    let v = clamp(1.04 - (x - 30) * 0.0024 - (y - 40) * 0.0012);
    if (r > 1.6 && r < 2.9 && py > -0.5) v -= 0.5;
    else if (hash(x, y) > 0.93) v -= 0.3;
    return v;
  };
  function fuzzy(pts) {
    const p = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = Math.max(1, Math.round(L / 3));
      for (let k = 0; k < n; k++) {
        const bump = k % 2 ? 1.2 : -0.3;
        p.push([a[0] + dx * k / n + dy / L * bump, a[1] + dy * k / n - dx / L * bump]);
      }
    }
    poly(p, boa, 2);
  }
  const navy = (x, y) => (mod(x, 4) === 0 && mod(y, 2) === 0 ? 0.9 : 0.1);
  const rib = (x, y) => (mod(x, 5) < 1.5 ? 0.85 : 0.12);
  function coat() {
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      const sleeve = [[X(26), 38], [X(46), 46], [X(56), 62], [X(65), 116], [X(45), 120], [X(34), 74], [X(26), 66]];
      fuzzy(s > 0 ? sleeve : sleeve.slice().reverse());
      poly([[X(45), 118], [X(65), 114], [X(66), 130], [X(48), 134]], rib, 2);
      path(bez([X(31), 68], [X(36), 58], [X(36), 50], [X(30), 42]), 1.6, 0);
      path([[X(44), 84], [X(52), 96]], 1.4, 0);
    }
    fuzzy([[52, 36], [62, 30], [94, 30], [104, 36], [112, 48], [112, 130], [44, 130], [44, 48]]);
    poly([[43, 128], [113, 128], [112, 143], [44, 143]], rib, 2);
    line(45, 131, 111, 131, 1, 1);
    // 紺の襟
    poly([[57, 34], [60, 15], [78, 12], [96, 15], [99, 34], [78, 40]], navy, 2);
    ell(78, 21, 15, 6, 0, 0);
    path(bez([63, 22], [70, 28], [86, 28], [93, 22]), 1.6, 1);
    poly([[57, 30], [78, 40], [68, 52], [52, 36]], navy, 2);
    poly([[99, 30], [78, 40], [88, 52], [104, 36]], navy, 2);
    path([[55, 36], [68, 48]], 1.2, 1);
    path([[101, 36], [88, 48]], 1.2, 1);
    line(78, 38, 78, 80, 0, 5);
    for (let y = 40; y < 80; y += 3) { dot(77, y, 1); dot(79, y + 1, 1); }
    // 胸ポケット
    poly([[83, 66], [107, 66], [107, 96], [103, 100], [87, 100], [83, 96]], (x, y) => (mod(x + y, 4) < 2 ? 0.08 : 0.55), 2);
    path([[85, 68], [105, 68], [105, 95], [102, 98], [88, 98], [85, 95], [85, 68]], 1, 1);
    line(86, 73, 104, 73, 0, 5);
    for (let x = 87; x < 104; x += 3) dot(x, 73, 1);
  }
  function pull(x, y, a, len) {
    const R = p => turn(p, x, y, a);
    const tab = R([[x - 2.4, y + 4], [x + 2.4, y + 4], [x + 3.6, y + len], [x, y + len + 3], [x - 3.6, y + len]]);
    path(R([[x, y], [x, y + 5]]), 3.6, 1, 1.5);
    poly(tab, 1, 2);
    const h = R([[x, y + len - 6], [x, y + len - 2]]);
    line(h[0][0], h[0][1], h[1][0], h[1][1], 0, 2.4);
  }
  function heat(x, y, t, ph) {
    const rise = mod(t + ph, 24);
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const v = y - rise - i * 2.2;
      pts.push([x + Math.sin(v * 0.3) * 3, v]);
    }
    path(pts, rise < 4 || rise > 20 ? 1.6 : 3, 1, 1.5);
  }
  const art = t => {
    bake("coat", coat);
    const sw = Math.sin(t * TAU / 24);
    pull(97, 73, sw * 0.45, 18);
    pull(78, 80, -sw * 0.25, 13);
    heat(17, 60, t, 0);
    heat(139, 60, t, 12);
    heat(22, 54, t, 14);
    heat(134, 54, t, 2);
    twinkle(t, 6, 99, 86, 7);
    twinkle(t, 22, 60, 62, 5);
    twinkle(t, 34, 120, 108, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fleece_zip_pullover_mono;
},
function(){
const mazagran_iced_lemon_mono = (() => {
  // 珈琲とレモンが涼やかに香るマザグラン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const GL = [[47, 40], [105, 40], [99, 134], [94, 138], [58, 138], [53, 134]];
  function mat() {
    ell(76, 140, 46, 7, 0, 1);
    ell(76, 138, 45, 6, ball(62, 134, 56, 12, 0.3, 1), 1);
  }
  function coffee(t) {
    const surf = 55;
    poly(GL, (x, y) => {
      if (y < surf) return 1;
      if (y > 130) return y > 133 ? 0.75 : 0.35;
      const u = (x - 76) / (29 - (y - 40) * 0.06);
      const amber = clamp((y - 92) / 40) * 0.34;
      return clamp(0.06 + amber + (Math.abs(u + 0.62) < 0.14 ? 0.5 : 0) + (u > 0.72 ? 0.28 : 0));
    }, 2);
    ell(76, surf, 27, 4, 0.6, 1.5);
  }
  function ice(x, y, a, r) {
    const R = p => turn(p, x, y, a);
    const out1 = R([[x - r, y - r * 0.6], [x - r * 0.4, y - r], [x + r * 0.9, y - r * 0.85], [x + r, y + r * 0.5], [x + r * 0.5, y + r], [x - r * 0.85, y + r * 0.85]]);
    poly(out1, (px, py) => (mod(px + py, 4) === 0 ? 0.2 : 0.78), 2);
    const face = R([[x - r * 0.75, y - r * 0.55], [x + r * 0.6, y - r * 0.65], [x + r * 0.45, y + r * 0.1], [x - r * 0.65, y + r * 0.2]]);
    poly(face, 1, 0);
    const e = R([[x + r * 0.6, y - r * 0.65], [x + r * 0.45, y + r * 0.1], [x - r * 0.65, y + r * 0.2], [x + r * 0.55, y + r * 0.8]]);
    line(e[0][0], e[0][1], e[1][0], e[1][1], 0, 1.4);
    line(e[1][0], e[1][1], e[2][0], e[2][1], 0, 1.4);
    line(e[1][0], e[1][1], e[3][0], e[3][1], 0, 1.4);
  }
  function lemon(x, y, t) {
    ell(x, y, 23, 23, hatch(3, 1, 1, 0.55, 0.95), 2);
    ell(x, y, 19, 19, 1, 0);
    ell(x, y, 16.5, 16.5, 0, 0);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.2;
      const pts = [[x + Math.cos(a + 0.39) * 3, y + Math.sin(a + 0.39) * 3]];
      for (let i = 0; i <= 4; i++) {
        const b = a + 0.1 + i / 4 * (TAU / 8 - 0.2);
        pts.push([x + Math.cos(b) * 15, y + Math.sin(b) * 15]);
      }
      poly(pts, ball(x - 6, y - 7, 26, 26, 0.55, 1.2), 0);
    }
    ell(x, y, 2.4, 2.4, 1, 0);
  }
  const art = t => {
    bake("mat", mat);
    // ストロー
    line(52, 14, 66, 52, 0, 9);
    line(52, 14, 66, 52, 1, 5);
    for (let i = 1; i < 7; i++) line(52 + i * 2 - 2.6, 14 + i * 5.4 + 1, 52 + i * 2 + 2.6, 14 + i * 5.4 - 1, 0, 2);
    coffee(t);
    const b = k => Math.sin(t * TAU / 24 + k) * 3;
    ice(66, 66 + b(0), -0.3 + b(0) * 0.03, 13);
    ice(86, 75 + b(2.1), 0.35 + b(2.1) * 0.03, 12);
    ice(70, 94 + b(4.2), 0.15 - b(4.2) * 0.04, 11);
    line(66, 52, 82, 122, 1, 2);
    line(53, 46, 58, 128, 1, 3.4);
    line(99, 46, 96, 108, 1, 1.4);
    ell(76, 40, 30, 5, () => -1, 0);
    path(bez([47, 40], [52, 47], [100, 47], [105, 40], 24), 4, 0);
    path(bez([48, 40], [53, 46], [99, 46], [104, 40], 24), 1.6, 1);
    // ミントの葉
    for (const [x, y, a] of [[74, 33, -0.7], [86, 34, 0.35], [80, 25, -1.55]]) {
      ell(x, y, 10, 5.6, ball(x - 2, y - 2, 12, 8, 0.2, 1), 2, a);
      line(x - Math.cos(a) * 8, y - Math.sin(a) * 8, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 0, 1);
    }
    lemon(110, 39, t);
    // 水滴
    for (const [x, y, lag] of [[57, 84, 0], [92, 102, 17], [62, 112, 31], [88, 58, 40]]) {
      const s = mod(t + lag, 48);
      const yy = y + (s < 30 ? 0 : (s - 30) * (s - 30) * 0.06);
      if (yy > 128) continue;
      ell(x, yy + 1, 2.8, 3.6, 1, 1.5);
      line(x, yy - 3, x, yy - 6, 1, 1.6, 1);
      dot(x + 1, yy + 2, 0);
    }
    twinkle(t, 8, 99, 30, 7);
    twinkle(t, 24, 60, 63, 7);
    twinkle(t, 38, 99, 118, 6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mazagran_iced_lemon_mono;
},
function(){
const ceramic_tulip_vase_mono = (() => {
  // 多数の口から花を挿すオランダ青白花瓶　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const glaze = (x, y) => ball(68, 98, 52, 46, 0.62, 1.35)(x, y);
  function bloom(x, y, r, size, pale) {
    const R = p => turn(p, x, y, r);
    const P = (u, v) => [x + u * size, y + v * size];
    const cup = [P(-10, -15), P(-5, -9), P(0, -18), P(5, -9), P(10, -15), P(11, -4), P(8, 3), P(0, 6), P(-8, 3), P(-11, -4)];
    poly(R(cup), (px, py) => {
      const v = (px - x) / (12 * size);
      if (pale) return clamp(0.95 - v * 0.4);
      return mod(px + py, 4) === 0 ? 0.9 : clamp(0.2 - v * 0.3);
    }, 2);
    const petal = R([P(-6, -8), P(0, 6), P(6, -8)]);
    path(petal, 1.4, pale ? 0 : 1);
  }
  function stem(a, b, c, sway, size, pale) {
    const tip = [c[0] + sway, c[1] + Math.abs(sway) * 0.2];
    const pts = bez(a, b, [tip[0] - sway * 0.3, tip[1] + 14], tip, 14);
    path(pts, 3.4, 0.55, 1.5);
    const m = pts[7];
    const side = a[0] < 78 ? -1 : 1;
    poly([[m[0], m[1] + 6], [m[0] + side * 8, m[1] - 1], [m[0] + side * 9 + sway * 0.4, m[1] - 12], [m[0] + side * 2, m[1] - 5]], hatch(3, 1, 1, 0.2, 0.8), 1.5);
    bloom(tip[0], tip[1] - 4, sway * 0.07, size, pale);
  }
  function spout(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    path([[x0, y0], [x1, y1]], 14, glaze, 2, 8);
    line(x0 + ux * L * 0.55 - uy * 4, y0 + uy * L * 0.55 + ux * 4, x0 + ux * L * 0.55 + uy * 4, y0 + uy * L * 0.55 - ux * 4, 0, 2.6);
    ell(x1, y1, 6.4, 3, 1, 1.5, Math.atan2(uy, ux) + TAU / 4);
    ell(x1, y1, 3.4, 1.2, 0, 0, Math.atan2(uy, ux) + TAU / 4);
  }
  function flower(x, y, r) {
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, r * 0.46, 0, 0, a);
      dot(x + Math.cos(a) * r, y + Math.sin(a) * r, 1);
    }
    ell(x, y, r * 0.42, r * 0.42, 0, 0);
    dot(x, y, 1);
  }
  function vase() {
    ell(78, 143, 34, 3, 0.25, 0);
    poly([[60, 130], [96, 130], [102, 143], [54, 143]], glaze, 2);
    line(58, 138, 98, 138, 0, 3);
    poly([[68, 76], [88, 76], [86, 92], [70, 92]], cyl(68, 88, 0.55, 1.3), 2);
    ell(78, 110, 37, 27, glaze, 2);
    path(bez([48, 95], [62, 101], [94, 101], [108, 95], 20), 3.4, 0);
    path(bez([48, 126], [62, 134], [94, 134], [108, 126], 20), 3.4, 0);
    for (let x = 54; x <= 102; x += 8) {
      const y = 100 - Math.pow((x - 78) / 30, 2) * 4;
      path([[x - 3, y], [x, y + 4], [x + 3, y]], 1.8, 0);
      dot(x, 128 - Math.pow((x - 78) / 30, 2) * 4, 0); dot(x + 1, 128 - Math.pow((x - 78) / 30, 2) * 4, 0);
    }
    flower(78, 115, 7);
    for (const s of [-1, 1]) {
      path(bez([78 + s * 11, 118], [78 + s * 20, 126], [78 + s * 30, 116], [78 + s * 24, 110], 16), 1.8, 0);
      for (const [u, v, a] of [[16, 123, 0.9], [27, 120, -0.3], [21, 107, -0.9]]) ell(78 + s * u, v, 4.4, 2, 0, 0, s * a);
      flower(78 + s * 28, 108, 3.4);
    }
    ell(78, 76, 14, 4, 1, 2);
    path(bez([70, 82], [74, 85], [82, 85], [86, 82], 10), 2.4, 0);
    line(58, 96, 52, 108, 1, 3.4);
  }
  const art = t => {
    const s = k => Math.sin(t * TAU / 24 + k) * 3;
    // 茎と花（注ぎ口より奥）
    stem([51, 90], [40, 80], [27, 62], s(0), 1, false);
    stem([105, 90], [116, 80], [129, 62], s(2.2), 1, true);
    stem([62, 76], [54, 64], [47, 39], s(1.1), 1.05, true);
    stem([94, 76], [102, 64], [109, 39], s(3.3), 1.05, false);
    stem([78, 68], [78, 56], [78, 33], s(4.4), 1.15, false);
    bake("vase", vase);
    spout(52, 100, 37, 82);
    spout(104, 100, 119, 82);
    spout(64, 90, 54, 68);
    spout(92, 90, 102, 68);
    spout(78, 76, 78, 61);
    twinkle(t, 8, 58, 101, 6);
    twinkle(t, 30, 100, 118, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_tulip_vase_mono;
}
]);
