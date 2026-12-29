window.pixelBatch("7641-mono",[
function(){
const bg_cranberry_harvest_bog_mono = (() => {
  // 真っ赤な実が一面に浮かぶ秋の収穫湿地　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  const rect = (x, y, w, h, tone, lw = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function grad(ax, ay, bx, by, t0, t1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const hatch = (gap, dx, dy, w = 1, on = 1, off = 0) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? on : off);
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const frame = [[21, 26], [135, 26], [141, 34], [141, 126], [133, 134], [23, 134], [15, 126], [15, 34]];
    put("scene", () => {
      // 空と雲
      poly(frame, grad(78, 24, 78, 66, 0.28, 0), 3);
      for (const [x, y, r] of [[34, 40, 7], [43, 37, 9], [53, 41, 6], [104, 35, 6], [113, 33, 8], [121, 36, 5]]) ell(x, y, r + 1, r * 0.62, 0, 0);
      // 紅葉の林
      const styles = [
        (x, y, r) => sph(x, y, r, r, 0.45, 1), (x, y, r) => sph(x, y, r, r, 0, 0.55),
        (x, y, r) => (X, Y) => ((X + Y) % 4 === 0 || (X - x + Y - y > r * 0.5 && X % 2 === 0) ? 1 : 0.06), (x, y, r) => sph(x, y, r, r, 0.2, 0.8)
      ];
      for (let i = 0; i < 18; i++) {
        const x = 21 + i * 6.6 + (i % 3), r = 6 + hash(i, 5) * 6, y = 66 - r * 0.6 - hash(i, 2) * 4;
        rect(x, Math.round(y), 2, Math.round(70 - y), 1, 0);
        ell(x, y, r * 0.85, r, styles[i % 4](x, y, r), 1);
      }
      // 遠くの納屋
      poly([[68, 57], [78, 50], [88, 57], [88, 68], [68, 68]], 0.04, 2);
      poly([[65, 57], [78, 48], [91, 57]], 0.85, 1);
      rect(75, 60, 7, 8, 1, 0);
      // 岸
      poly([[17, 68], [40, 65], [78, 68], [118, 65], [139, 68], [139, 73], [17, 73]], hatch(3, 1, 1, 1, 1, 0.35), 1);
      // 水面
      poly([[17, 73], [139, 73], [139, 125], [132, 132], [24, 132], [17, 125]], grad(78, 73, 78, 134, 0.14, 0.04), 1);
    });
    // 映り込みと波
    for (let i = 0; i < 24; i++) {
      const x = 20 + (i * 37) % 112, y = 76 + (i * 13) % 18;
      const w = 4 + (i % 4) * 2, d = Math.round(Math.sin(p + i) * 3);
      stroke([[x + d, y], [Math.min(137, x + d + w), y]], i % 3 ? 1 : 0, 1);
    }
    // 収穫の囲い綱
    const boom = [];
    for (let x = 18; x <= 138; x += 5) boom.push([x, 86 + Math.sin((x - 18) / 120 * Math.PI) * -8 + Math.sin(p + x * 0.09) * 1.4]);
    wire(boom, 2, 0);
    // 浮かぶ実（手前ほど大きい）
    let n = 0;
    for (let row = 0; row < 5; row++) {
      const y0 = 93 + row * 7.5 + row * row * 0.7, r = 2.5 + row * 0.6;
      const step = r * 2 + 5.5;
      for (let x0 = 22 + (row % 2) * step / 2; x0 < 136 - r; x0 += step) {
        n++;
        const x = Math.round(x0 + Math.sin(p + row * 0.9) * 1.6 + hash(n, 9) * 2);
        const y = Math.round(Math.min(127, y0 + Math.sin(p * 2 - x0 * 0.11 + row) * 1.7 + hash(n, 3) * 2));
        stroke([[x - r - 1, y + r + 2], [x + r + 1, y + r + 2]], n % 2 ? 1 : 0.5, 1);
        ell(x, y, r, r * 0.92, hash(n, 4) > 0.75 ? sph(x, y, r, r, 0.15, 0.8) : sph(x, y, r, r, 0.7, 1), 1);
        px(x - 1, y - 1, 0);
        if (r > 3.2) { px(x - 2, y - 1, 0); px(x - 1, y - 2, 0); px(x - 2, y - 2, 0); }
      }
    }
    // 舞い落ちる葉
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const x = 30 + i * 30 + Math.sin(u * TAU * 2 + i) * 6, y = 30 + u * 46;
      ell(x, y, 3.6, 2, 0.8, 1, Math.sin(u * TAU * 3 + i));
    }
    stroke(frame.concat([frame[0]]), 1, 3);
    twinkle(t, 7, 128, 92, 5);
    twinkle(t, 25, 40, 112, 6);
    twinkle(t, 39, 100, 122, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return bg_cranberry_harvest_bog_mono;
},
function(){
const person_snow_globe_artisan_mono = (() => {
  // 小さな雪球に粉雪を封じる笑顔の硝子細工師　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  const rect = (x, y, w, h, tone, lw = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clip = lw === "in";
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.85);
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const bob = Math.round(Math.sin(p * 2) * 1.4), shake = Math.round(Math.sin(p * 4) * 1.6);
    put("body", () => {
      // 肩とシャツ
      poly([[58, 62], [98, 62], [122, 72], [134, 98], [137, 142], [19, 142], [22, 98], [34, 72]], cylX(19, 137, 0, 0.55), 3);
      stroke([[38, 90], [34, 142]], 1, 2); stroke([[118, 90], [122, 142]], 1, 2);
      // 青いエプロン
      poly([[56, 68], [100, 68], [106, 90], [116, 142], [40, 142], [50, 90]], (x, y) => ((x + y) % 4 === 0 || (x > 94 && (x - y + 300) % 4 === 0) ? 1 : 0.08), 2);
      wire([[57, 68], [66, 58]], 3, 0); wire([[99, 68], [90, 58]], 3, 0);
      for (const x of [60, 96]) ell(x, 72, 2.4, 2.4, 0, 1);
      rect(69, 59, 19, 10, 0.1, 1);
      poly([[68, 61], [78, 70], [72, 73]], 0, 1); poly([[88, 61], [78, 70], [84, 73]], 0, 1);
    });
    // 頭
    put("head", () => {
      ell(78, 37, 25, 24, sph(78, 37, 25, 24, 0.6, 1), 2);
      ell(78, 17, 10, 7, sph(76, 16, 11, 8, 0.4, 1), 2);
      for (const x of [56, 100]) ell(x, 44, 4, 6, 0.1, 2);
      ell(78, 43, 21, 21, sph(72, 38, 30, 30, 0, 0.2), 2);
      poly([[55, 40], [57, 26], [68, 19], [84, 18], [97, 24], [102, 40], [95, 33], [86, 29], [82, 33], [74, 29], [66, 34], [61, 32]], (x, y) => ((x * 2 + y) % 7 === 0 && y < 30 ? 0.2 : 1), 1);
      // にっこり
      for (const x of [69, 87]) stroke(bez([x - 5, 46], [x - 2, 40], [x + 2, 40], [x + 5, 46], 10), 1, 2);
      for (const x of [62, 94]) for (let i = 0; i < 3; i++) stroke([[x + i * 3 - 3, 50], [x + i * 3 - 4, 53]], 1, 1);
      poly([[70, 52], [86, 52], [83, 58], [78, 60], [73, 58]], 1, 1);
      stroke([[73, 53], [83, 53]], 0, 2);
      stroke([[77, 47], [79, 49], [77, 49]], 1, 1);
      // 丸めがね
      for (const x of [69, 87]) stroke(arc(x, 44, 8, 7.5, 0, TAU, 24), 0.75, 1);
      stroke([[77, 43], [79, 43]], 1, 1);
    }, 0, bob);
    const gx = 78 + shake, gy = 101;
    // 腕
    for (const k of [-1, 1]) {
      const m = x => 78 + k * x;
      cap(m(42), 80, m(52), 113, 10, 9, cylX(m(49) - 11, m(49) + 11, 0.05, 0.75), 2);
      cap(m(52), 115, m(36) + shake, 126, 9, 7, k < 0 ? 0.08 : 0.3, 2);
      stroke([[m(47), 110], [m(56), 106]], 1, 1);
      stroke([[m(40) + shake, 118], [m(44) + shake, 131]], 1, 2);
    }
    // 台座
    poly([[gx - 20, 122], [gx + 20, 122], [gx + 24, 137], [gx - 24, 137]], cylX(gx - 24, gx + 24, 0.25, 1), 2);
    stroke([[gx - 21, 127], [gx + 21, 127]], 0, 1);
    rect(gx - 8, 130, 17, 5, 0, 1);
    // ドーム
    ell(gx, gy, 27, 27, (x, y) => clamp(0.95 - (y - gy + 27) / 150), 3);
    stroke(arc(gx, gy, 26, 26, 0, TAU, 48), 0, 2);
    // 雪原と小さな家
    ell(gx, gy + 19, 22, 6, 0, 1);
    poly([[gx - 9, gy + 3], [gx + 7, gy + 3], [gx + 7, gy + 18], [gx - 9, gy + 18]], 0.08, 1);
    poly([[gx - 13, gy + 4], [gx - 1, gy - 8], [gx + 11, gy + 4]], 1, 1);
    stroke([[gx - 11, gy + 2], [gx - 1, gy - 7], [gx + 9, gy + 2]], 0, 2);
    rect(gx - 6, gy + 9, 5, 9, 1, 0); rect(gx + 1, gy + 7, 5, 5, 1, 0); px(gx + 3, gy + 9, 0);
    poly([[gx + 12, gy + 17], [gx + 17, gy + 2], [gx + 21, gy + 17]], 0.85, 1);
    // 粉雪
    for (let i = 0; i < 30; i++) {
      const u = ((t + i * 13) % 48) / 48;
      const a = (hash(i, 1) - 0.5) * 44, y = gy - 23 + u * 42 + (i % 3);
      const x = gx + a + Math.sin(u * TAU * 2 + i) * 4;
      if (Math.hypot(x - gx, y - gy) > 23) continue;
      px(x, y, 0);
      if (i % 3 === 0) { px(x + 1, y, 0); px(x, y + 1, 0); px(x + 1, y + 1, 0); px(x - 1, y - 1, 1); }
    }
    stroke(arc(gx, gy, 22, 22, Math.PI * 1.07, Math.PI * 1.42, 14), 0, 3);
    stroke(arc(gx, gy, 22, 22, Math.PI * 0.16, Math.PI * 0.3, 8), 0, 1);
    // 両手（下から包む指）
    for (const k of [-1, 1]) {
      const m = x => 78 + shake + k * x, tone = k < 0 ? 0.02 : 0.16;
      poly([[m(34), 108], [m(40), 118], [m(38), 128], [m(28), 133], [m(18), 130], [m(24), 120], [m(27), 110]], tone, 2);
      cap(m(30), 109, m(25), 99, 4, 3.2, tone, 2);
      for (let i = 0; i < 3; i++) cap(m(31 - i * 3), 116 + i * 6, m(19 - i * 2), 115 + i * 6, 3, 2.6, tone, 1);
    }
    for (const k of [-1, 1]) if (Math.floor(t / 6) % 2 === (k > 0 ? 1 : 0)) wire(arc(78, 101, 38, 36, k > 0 ? -0.7 : Math.PI + 0.3, k > 0 ? -0.3 : Math.PI + 0.7, 8), 1, 0);
    twinkle(t, 6, 130, 30, 7);
    twinkle(t, 28, 28, 44, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return person_snow_globe_artisan_mono;
},
function(){
const wooden_spaghetti_measure_mono = (() => {
  // 一人前から四人前を測る穴あきパスタ計り板　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const hatch = (gap, dx, dy, w = 1, on = 1, off = 0) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? on : off);
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const sway = Math.sin(p);
    const holes = [[40, 75, 5.5], [58, 75, 8], [81, 75, 11], [112, 75, 14.5]];
    // 麺の束（穴の奥側と手前側）
    const strands = [];
    for (let i = 0; i < 37; i++) {
      const a = i * 2.4, r = Math.sqrt(i / 37) * 9;
      strands.push([Math.cos(a) * r, Math.sin(a) * r * 0.45, i]);
    }
    strands.sort((u, v) => u[1] - v[1]);
    const top = (dx, dy, i) => [81 + dx * 1.45 + sway * 7 + (hash(i, 2) - 0.5) * 3, 15 + dy + hash(i, 4) * 6];
    const bottom = (dx, dy, i) => [81 + dx * 1.35 - sway * 5 + (hash(i, 6) - 0.5) * 3, 137 + dy - hash(i, 8) * 6];
    for (const [dx, dy, i] of strands) wire([[81 + dx, 75 + dy], bottom(dx, dy, i)], 1, i % 3 ? 0 : 0.45);
    put("board", () => {
      const outline = [[24, 56], [33, 49], [120, 46], [136, 52], [142, 66], [142, 86], [136, 98], [120, 104], [34, 101], [24, 93], [18, 86], [12, 84], [12, 66], [18, 64]];
      const grain = (x, y) => {
        const v = y + Math.sin(x * 0.055) * 3.5 + Math.sin(x * 0.13 + y * 0.09) * 1.5;
        if ((Math.round(v) % 9 + 9) % 9 === 0 && hash(x >> 3, Math.round(v / 9)) > 0.25) return 0.85;
        return 0.04 + 0.22 * clamp((y - 74) / 30) + 0.1 * clamp((x - 90) / 60);
      };
      // 板の厚み
      poly(outline.map(q => [q[0], q[1] + 7]), hatch(3, 1, 0, 1, 1, 0.45), 2);
      poly(outline, grain, 2);
      stroke([[25, 58], [34, 51], [119, 49], [134, 54]], 0, 2);
      ell(19, 75, 3.5, 3.5, 1, 1);
      // 穴（内側に板の断面が見える）
      for (const [x, y, r] of holes) {
        ell(x, y, r, r * 0.95, 0.9, 2);
        ell(x, y + 2, r - 2, r * 0.95 - 2, 1, 0);
        stroke(arc(x, y, r - 1, r * 0.95 - 1, 0.25, Math.PI - 0.25, 14), 0.4, 2);
        stroke(arc(x, y, r + 3, r + 3, 0.3, Math.PI - 0.3, 14), 0, 1);
      }
      // 人数の目印
      holes.forEach(([x, y, r], k) => {
        for (let i = 0; i <= k; i++) ell(x + (i - k / 2) * 5, 96, 1.5, 1.5, 1, 0);
      });
    });
    ell(81, 75, 10, 9.5, 0.85, 0);
    for (const [dx, dy, i] of strands) {
      const a = [81 + dx, 75 + dy], b = top(dx, dy, i);
      wire([b, a], 1, i % 3 ? 0 : 0.45);
    }
    stroke(arc(81, 75, 11.5, 11, 0.15, Math.PI - 0.15, 18), 1, 3);
    stroke(arc(81, 76, 13, 12.5, 0.3, Math.PI - 0.3, 18), 0, 1);
    // 抜き出した数本
    for (let k = 0; k < 3; k++) wire([[22 + k * 3, 133 - k * 5 + sway], [62 + k * 4, 121 - k * 3 - sway]], 1, k === 1 ? 0.45 : 0);
    twinkle(t, 8, 128, 56, 6);
    twinkle(t, 26, 46, 28, 6);
    twinkle(t, 40, 122, 126, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return wooden_spaghetti_measure_mono;
},
function(){
const fx_honey_splash_drop_mono = (() => {
  // 黄金の蜂蜜がとろりと王冠状に跳ねる甘味飛沫　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clip = lw === "in";
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.85);
  };
  function grad(ax, ay, bx, by, t0, t1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const u = (t + 22) % 48;
    const hit = clamp((u - 14) / 20);
    // 蜂蜜の濃淡：上と縁が明るい
    const honey = (cx, cy, rx, ry) => sph(cx, cy, rx, ry, 0.08, 0.82);
    const glob = (x, y, rx, ry) => {
      ell(x, y, rx, ry, honey(x, y, rx, ry), 2);
      if (rx > 3) ell(x - rx * 0.4, y - ry * 0.4, rx * 0.22, ry * 0.2, 0, 0);
      else px(x - 1, y - 1, 0);
    };
    // たまった蜜と波紋
    ell(78, 116, 58, 21, (x, y) => {
      const r = Math.hypot((x - 78) / 58, (y - 116) / 21);
      const w = Math.sin(r * 17 - p * 2);
      if (r > 0.92) return 0.85;
      if (w > 0.82) return 0;
      if (w < -0.55) return 0.8;
      return 0.3 + r * 0.25;
    }, 3);
    stroke(arc(78, 116, 52, 17, Math.PI * 0.95, Math.PI * 1.35, 20), 0, 2);
    stroke(arc(78, 117, 51, 17, Math.PI * 0.18, Math.PI * 0.38, 12), 0, 2);
    // 王冠
    const rise = u < 14 ? 0.12 : Math.sin(Math.PI * clamp((u - 13) / 32)) * 0.95 + 0.12 * (1 - hit);
    const R = 20 + hit * 18, H = 5 + rise * 40;
    const crown = front => {
      const a0 = front ? 0 : Math.PI, top = [], base = [], tips = [];
      const at = a => {
        const bx = 78 + Math.cos(a) * R, by = 113 + Math.sin(a) * R * 0.34;
        const k = Math.pow(Math.abs(Math.sin(a * 4 + Math.PI / 2 * 0.6)), 2.4);
        const h = H * (0.3 + 0.7 * k) * (front ? 0.82 : 1);
        return [bx + Math.cos(a) * h * 0.34, by - h, bx, by, k, h];
      };
      for (let i = 0; i <= 56; i++) {
        const q = at(a0 + Math.PI * i / 56);
        top.push([q[0], q[1]]); base.push([q[2], q[3]]);
        const l = at(a0 + Math.PI * (i - 1) / 56), n = at(a0 + Math.PI * (i + 1) / 56);
        if (q[4] > 0.85 && q[4] >= l[4] && q[4] > n[4]) tips.push(q);
      }
      const shade = (x, y) => {
        const u = (x - 78) / (R + 8);
        let d = 0.2 + 0.45 * clamp(u + 0.4) + 0.2 * clamp((y - 100) / 16);
        if (((Math.round(x - (113 - y) * u * 0.4) % 11) + 11) % 11 < 2 && y < 108) d = 0.02;
        return front ? d : d + 0.22;
      };
      poly(top.concat(base.reverse()), shade, 2);
      stroke(top.map(q => [q[0], q[1] + 2]), 0, 1);
      for (const q of tips) {
        const r = 2 + rise * 2.6;
        cap(q[0], q[1] + 2, q[0], q[1] - r, 1.2, 1.2, 0.3, 1);
        glob(q[0], q[1] - r - 2, r, r);
      }
    };
    crown(false);
    ell(78, 113, R - 3, (R - 3) * 0.32, (x, y) => (y < 112 ? 0.75 : 0.45), 1);
    // 中央の盛り上がり
    if (u >= 24) {
      const v = clamp((u - 24) / 20), h = Math.sin(v * Math.PI) * 30;
      cap(78, 114, 78, 114 - h, 9 - v * 3, 3, cylX(68, 90, 0, 0.8), 2);
      glob(78, 111 - h, 5 + Math.sin(v * Math.PI) * 2, 5 + Math.sin(v * Math.PI) * 2);
    }
    crown(true);
    stroke(arc(78, 113, R, R * 0.34, 0.2, Math.PI - 0.2, 24), 0, 2);
    // 落ちてくる雫
    if (u < 15) {
      const y = 36 + u * u * 0.33;
      const stretch = 1 + u / 40;
      poly([[68, y - 3], [74, y - 14], [78, y - 26 * stretch], [82, y - 14], [88, y - 3]], grad(70, y, 88, y, 0.05, 0.7), 2);
      glob(78, y, 11, 11);
      ell(78, y - 9, 6, 6, grad(72, y, 86, y, 0.05, 0.6), "in");
      stroke([[74, y - 12], [77, y - 20]], 0, 2);
      glob(78, y - 30 * stretch - 3, 2.6, 3);
    }
    // 飛び散る粒
    if (u >= 15 && u < 44) {
      const v = (u - 15) / 28;
      for (let i = 0; i < 8; i++) {
        const k = i < 4 ? -1 : 1, j = i % 4;
        const x = 78 + k * (14 + v * (12 + j * 10)), y = 100 - Math.sin(v * Math.PI) * (74 - j * 14) + v * 12;
        const r = (4.6 - j * 0.6) * (1 - v * 0.35);
        glob(x, y, r, r * 1.1);
      }
    }
    twinkle(u, 18, 124, 56, 7);
    twinkle(u, 30, 34, 48, 6);
    twinkle(u, 2, 112, 118, 5);
    twinkle(u, 24, 46, 122, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return fx_honey_splash_drop_mono;
},
function(){
const ui_game_bounty_stars_mono = (() => {
  // 手配度を示す五連の輝く黄金警戒星UI　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  const rect = (x, y, w, h, tone, lw = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  const cylX = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.85);
  };
  const hatch = (gap, dx, dy, w = 1, on = 1, off = 0) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? on : off);
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const xs = [32, 55, 78, 101, 124], cy = 76;
    put("ribbon", () => {
      // 両端の尾
      for (const k of [-1, 1]) {
        const m = x => 78 + k * x;
        poly([[m(50), 82], [m(63), 82], [m(58), 93], [m(64), 108], [m(46), 104], [m(44), 94]], hatch(3, k, 1, 1, 1, 0.45), 2);
      }
      // 本体
      poly([[18, 52], [138, 52], [142, 58], [142, 94], [138, 100], [18, 100], [14, 94], [14, 58]], 0.55, 3);
      rect(19, 57, 119, 39, 1, 0);
      stroke([[20, 58], [136, 58], [136, 94], [20, 94], [20, 58]], (x, y) => ((x + y) % 2 ? 0 : 1), 1);
      stroke([[18, 55], [137, 55]], 0, 1); stroke([[18, 97], [137, 97]], 0, 1);
      for (const x of [17, 139]) for (const y of [58, 94]) { ell(x, y, 2.2, 2.2, 0, 1); px(x + 1, y + 1, 1); }
      // 中央上の紋章
      poly([[62, 52], [66, 39], [72, 44], [78, 34], [84, 44], [90, 39], [94, 52]], cylX(62, 94, 0, 0.6), 2);
      for (const [x, y] of [[66, 38], [78, 33], [90, 38]]) ell(x, y, 2.4, 2.4, 0, 1);
      ell(78, 47, 3, 3, 1, 0);
      // 下の飾り
      poly([[58, 100], [98, 100], [90, 110], [78, 115], [66, 110]], 0.3, 2);
      ell(78, 106, 4, 4, 0, 1); ell(78, 106, 1.5, 1.5, 1, 0);
    });
    const star = (cx, y, R, r, rot = 0) => {
      const q = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5 + rot, d = i % 2 ? r : R;
        q.push([cx + Math.cos(a) * d, y + Math.sin(a) * d]);
      }
      return q;
    };
    // 6コマごとに左から順に点灯し、最後に全点灯で脈打つ
    const lit = t < 36 ? Math.floor((t + 18) / 6) % 7 : 5;
    xs.forEach((x, i) => {
      const on = i < Math.min(5, lit);
      const fresh = on && i === Math.min(5, lit) - 1 && t < 36;
      const R = 11.3 + (fresh ? [2, 3, 2, 1, 1, 0][t % 6] : 0) + (t >= 36 ? Math.round(Math.sin((t - 36) / 6 * Math.PI - i * 0.7) * 1.2) : 0);
      const q = star(x, cy, R, R * 0.47);
      if (on) {
        poly(star(x, cy, R + 1, R * 0.47 + 1), 0, 1);
        poly(q, 0, 1);
        // 面ごとの明暗で立体に
        for (let k = 0; k < 5; k++) {
          const a = q[k * 2], n = q[(k * 2 + 1) % 10];
          poly([[x, cy], a, n], k < 2 ? 0.45 : k === 2 ? 0.7 : 0.15, "in");
        }
        stroke(q.concat([q[0]]), 1, 1);
        stroke([[x, cy], q[0]], 1, 1);
        px(x - 3, cy - 3, 0); px(x - 4, cy - 2, 0);
      } else {
        poly(q, (X, Y) => ((X % 4 === 0 && Y % 4 === 0) || (X % 4 === 2 && Y % 4 === 2) ? 0 : 1), 0);
        stroke(q.concat([q[0]]), 0, 1);
      }
      if (fresh) {
        for (let n = 0; n < 4; n++) {
          const a = (n + 0.5) * TAU / 4, d = 16 + (t % 6) * 0.6;
          const sx = x + Math.cos(a) * d * 0.75, sy = cy + Math.sin(a) * d;
          wire([[sx, sy], [sx + Math.cos(a) * 2, sy + Math.sin(a) * 3]], 1, 0);
        }
      }
    });
    // 光の帯
    if (t >= 36) {
      const gx = 8 + (t - 36) * 13;
      for (let y = 58; y < 96; y++) for (let k = 0; k < 5; k++) {
        const x = gx + k + (76 - y) * 0.5;
        if (x > 19 && x < 137 && (x + y) % 2 === 0) px(x, y, 0);
      }
    }
    twinkle(t, 37, 28, 34, 7);
    twinkle(t, 42, 128, 36, 7);
    twinkle(t, 14, 122, 122, 5);
    twinkle(t, 26, 32, 120, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return ui_game_bounty_stars_mono;
},
function(){
const concrete_pump_boom_truck_mono = (() => {
  // 折り畳み腕が高く伸びるコンクリート圧送車　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  const rect = (x, y, w, h, tone, lw = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clip = lw === "in";
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.85);
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => {
    const f = cylX(y0, y1, lo, hi);
    return (x, y) => f(y);
  };
  function grad(ax, ay, bx, by, t0, t1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const hatch = (gap, dx, dy, w = 1, on = 1, off = 0) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? on : off);
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const lift = Math.sin(p) * 4.5, sag = Math.sin(p - 0.9) * 7;
    put("truck", () => {
      // 張り出し脚
      for (const [x0, x1] of [[52, 34], [120, 138]]) {
        wire([[x0, 112], [x1, 122]], 5, 0.3);
        rect(x1 - 3, 122, 7, 14, cylX(x1 - 3, x1 + 3, 0, 0.8), 2);
        poly([[x1 - 8, 136], [x1 + 8, 136], [x1 + 10, 141], [x1 - 10, 141]], 0.85, 1);
      }
      // 車台
      rect(18, 108, 120, 14, cylY(108, 126, 0.3, 1), 2);
      // 荷台の機械とホッパー
      rect(56, 90, 62, 19, hatch(4, 1, 1, 1, 1, 0.1), 2);
      poly([[116, 92], [138, 92], [135, 112], [120, 112]], cylX(116, 138, 0, 0.8), 2);
      stroke([[118, 97], [136, 97]], 1, 1);
      rect(60, 84, 50, 8, cylY(84, 93, 0, 0.6), 2);
      // 運転席
      poly([[16, 112], [16, 90], [22, 76], [28, 72], [52, 72], [52, 112]], grad(16, 72, 52, 112, 0, 0.3), 2);
      poly([[21, 90], [26, 79], [31, 77], [33, 90]], (x, y) => ((x - y + 300) % 9 < 2 ? 0 : 0.75), 1);
      rect(37, 77, 11, 14, (x, y) => ((x - y + 300) % 9 < 2 ? 0 : 0.75), 1);
      stroke([[35, 74], [35, 108]], 1, 1); rect(38, 95, 5, 2, 1, 0);
      rect(15, 100, 6, 5, 0, 1); rect(15, 108, 12, 6, 0.9, 1);
      rect(26, 68, 10, 4, hatch(2, 1, 0, 1, 1, 0), 1);
      // タイヤ
      for (const x of [31, 76, 100]) {
        ell(x, 123, 13, 13, 1, 1);
        stroke(arc(x, 123, 10.5, 10.5, Math.PI * 1.05, Math.PI * 1.6, 10), 0.4, 1);
        ell(x, 123, 7, 7, sph(x, 123, 7, 7, 0, 0.7), 1);
        ell(x, 123, 2, 2, 1, 0);
        for (let n = 0; n < 6; n++) px(x + Math.cos(n * TAU / 6) * 4.6, 123 + Math.sin(n * TAU / 6) * 4.6, 1);
      }
      // 旋回台
      ell(90, 82, 14, 6, 0.7, 2);
      rect(82, 68, 17, 15, cylX(82, 99, 0.1, 0.9), 2);
    });
    // Z字の圧送ブーム
    const a = [90, 72], b = [122, 36 + lift * 0.4], c = [58, 30 + lift], d = [24, 20 + lift + sag];
    const beam = (s, e, r0, r1) => {
      cap(s[0], s[1], e[0], e[1], r0, r1, 0.14, 2);
      const dx = e[0] - s[0], dy = e[1] - s[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      const k = ny < 0 ? -1 : 1;
      stroke([[s[0] + nx * k * r0 * 0.55, s[1] + ny * k * r0 * 0.55], [e[0] + nx * k * r1 * 0.55, e[1] + ny * k * r1 * 0.55]], hatch(2, 1, 0, 1, 1, 0.3), 2);
      stroke([[s[0] - nx * k * (r0 + 3), s[1] - ny * k * (r0 + 3)], [e[0] - nx * k * (r1 + 3), e[1] - ny * k * (r1 + 3)]], 1, 2);
    };
    beam(a, b, 6.5, 5.5);
    beam(b, c, 5.5, 4.5);
    beam(c, d, 4.5, 3.5);
    wire([[96, 74], [110, 56 + lift * 0.3]], 3, 0.5);
    for (const [q, r] of [[a, 5], [b, 6.5], [c, 5.5], [d, 4]]) {
      ell(q[0], q[1], r, r, sph(q[0], q[1], r, r, 0.1, 0.9), 2);
      ell(q[0], q[1], 1.6, 1.6, 1, 0);
    }
    // 先端ホースと流れ出る生コン
    const hx = d[0] - 6 + Math.sin(p - 1.8) * 4;
    const hose = bez([d[0], d[1] + 3], [d[0] - 6, d[1] + 12], [hx, d[1] + 22], [hx, d[1] + 38], 14);
    wire(hose, 4, 1);
    for (let i = 2; i < 14; i += 3) stroke([[hose[i][0] - 2, hose[i][1]], [hose[i][0] + 2, hose[i][1]]], 0, 1);
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 6) % 24) / 24;
      const y = d[1] + 41 + u * 30;
      if (y < 67) ell(hx + Math.sin(i * 2) * 2, y, 2.6 - u, 3 - u, 0.4, 1);
    }
    // 回転灯
    const on = t % 12 < 6;
    if (on) for (const [x, y] of [[20, 62], [31, 59], [42, 62]]) wire([[x, y], [x + (x - 31) * 0.25, y - 4]], 1, 0);
    twinkle(t, 8, 124, 18, 6);
    twinkle(t, 30, 138, 66, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return concrete_pump_boom_truck_mono;
},
function(){
const lighthouse_foghorn_station_mono = (() => {
  // 巨大な真鍮ラッパが突き出た岬の霧笛舎　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  const rect = (x, y, w, h, tone, lw = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clip = lw === "in";
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.85);
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => {
    const f = cylX(y0, y1, lo, hi);
    return (x, y) => f(y);
  };
  const hatch = (gap, dx, dy, w = 1, on = 1, off = 0) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? on : off);
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const u = t % 24, blow = u < 6 ? [2, 3, 3, 2, 1, 1][u] : 0;
    put("house", () => {
      // 岬の岩
      poly([[10, 143], [14, 124], [26, 116], [44, 112], [80, 114], [96, 122], [112, 128], [118, 143]], (x, y) => 0.45 + hash((x + y) >> 3, y >> 3) * 0.45, 3);
      for (const q of [[[18, 130], [32, 126], [36, 134]], [[50, 120], [60, 130], [74, 128]], [[88, 126], [92, 138]]]) stroke(q, 1, 2);
      stroke([[16, 123], [27, 117], [44, 114], [78, 116]], 0, 2);
      // 煙突
      rect(24, 32, 9, 22, cylX(24, 33, 0.1, 0.9), 2);
      rect(22, 29, 13, 5, 0.9, 1);
      // 白壁
      rect(19, 66, 48, 49, 0.02, 2);
      poly([[67, 66], [84, 58], [84, 106], [67, 114]], hatch(3, 0, 1, 1, 1, 0.2), 2);
      for (let y = 74; y < 112; y += 8) for (let x = 21 + (y % 16 ? 6 : 0); x < 64; x += 14) stroke([[x, y], [x + 4, y]], 1, 1);
      // 扉と窓
      poly([[25, 115], [25, 94], [29, 90], [35, 90], [39, 94], [39, 115]], hatch(3, 1, 0, 1, 1, 0.45), 2);
      px(36, 104, 0); px(35, 104, 0);
      ell(53, 85, 8, 8, 0, 2); ell(53, 85, 6, 6, 0.7, 1);
      stroke([[47, 85], [59, 85]], 0, 1); stroke([[53, 79], [53, 91]], 0, 1);
      // 赤い屋根
      poly([[12, 68], [34, 44], [72, 44], [92, 58], [84, 62], [68, 68]], (x, y) => ((y % 5 === 0) || ((x + (Math.floor(y / 5) % 2) * 4) % 8 === 0) ? 1 : 0.55 + 0.2 * clamp((x - 50) / 40)), 3);
      stroke([[34, 46], [70, 46]], 0, 2);
      stroke([[13, 68], [67, 68]], 0, 1);
      // 海面の岩影
      stroke([[118, 143], [146, 143]], 1, 1);
    });
    // 二連の大ラッパ
    const horn = (y, len, mouth, k) => {
      const x0 = 70, x1 = x0 + len + blow * k;
      const top = bez([x0, y - 3.5], [x0 + len * 0.55, y - 4], [x1 - 9, y - 6], [x1, y - mouth - blow * 0.5], 14);
      const bot = bez([x1, y + mouth + blow * 0.5], [x1 - 9, y + 6], [x0 + len * 0.55, y + 4], [x0, y + 3.5], 14);
      poly(top.concat(bot), (X, Y) => {
        const v = (Y - y) / (4 + mouth * Math.pow(clamp((X - x0) / len), 3));
        if (v > -0.62 && v < -0.34) return 0;
        return clamp(0.22 + v * 0.62 + (v > 0.8 ? -0.25 : 0));
      }, 2);
      ell(x1, y, 4.6 + blow * 0.3, mouth + blow * 0.5, sph(x1, y, 8, mouth + 2, 0.05, 0.6), 2);
      ell(x1 + 0.5, y, 2.6, mouth - 3.5, 1, 1);
      for (const d of [8, 22]) cap(x0 + d, y - 5.2, x0 + d, y + 5.2, 1.6, 1.6, cylY(y - 6, y + 6, 0, 0.8), 1);
    };
    wire([[74, 78], [74, 110]], 3, 0.7);
    horn(80, 36, 13, 1);
    horn(104, 30, 11, 0.6);
    // 音の輪
    for (let i = 0; i < 2; i++) {
      const v = ((t + i * 12) % 24) / 24;
      const x = 116 + v * 24, ry = 13 + v * 24;
      const s = arc(x - ry * 0.45, 87, ry * 0.45 + 4, ry, -1.15, 1.15, 24);
      if (x < 139) { wire(s, v < 0.55 ? 3 : 1, 0); }
    }
    // 煙
    for (let i = 0; i < 3; i++) {
      const v = ((t + i * 16) % 48) / 48;
      const r = 3 + v * 5;
      ell(29 + v * 26 + Math.sin(v * TAU) * 2, 24 - v * 10 + r * 0.2, r, r * 0.8, v > 0.6 ? 0.25 : 0, 1);
    }
    // 波
    for (let i = 0; i < 4; i++) {
      const x = 118 + (i % 2) * 8, y = 126 + i * 5, d = Math.sin(p + i * 1.7) * 4;
      wire(bez([x + d, y], [x + d + 5, y - 4], [x + d + 9, y - 1], [x + d + 14, y], 8), 2, 0);
    }
    twinkle(t, 6, 108, 34, 6);
    twinkle(t, 30, 14, 92, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return lighthouse_foghorn_station_mono;
},
function(){
const stained_glass_prism_sword_mono = (() => {
  // 刀身に色ガラスが嵌め込まれた教会の彩光剣　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const ux = 0.7071, uy = -0.7071;
    // 柄頭から切っ先へ a、横方向 b
    const at = (a, b) => [19 + a * ux - b * uy, 137 + a * uy + b * ux];
    const loc = (x, y) => [(x - 19) * ux + (y - 137) * uy, -(x - 19) * uy + (y - 137) * ux];
    const P = list => list.map(q => at(q[0], q[1]));
    put("sword", () => {
      // 刃（銀の縁）
      poly(P([[50, -15], [139, -13], [168, 0], [139, 13], [50, 15]]), (x, y) => (loc(x, y)[1] > 0 ? 0.32 : 0), 3);
      // 色ガラス（市松・縞・点で色を表す）
      const glass = [
        (x, y) => ((x + y) % 2 ? 1 : 0.0), (x, y) => ((x % 3 === 0 && y % 3 === 0) ? 1 : 0.0),
        (x, y) => ((x - y + 600) % 4 < 2 ? 1 : 0.0), 0.82, (x, y) => (y % 3 === 0 ? 1 : 0.0)
      ];
      const inner = P([[54, -9], [137, -8], [156, 0], [137, 8], [54, 9]]);
      poly(inner, 0.2, 1);
      const cuts = [54, 70, 86, 102, 118, 134, 156];
      for (let i = 0; i < cuts.length - 1; i++) {
        const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2;
        const half = x => (x <= 137 ? 9 - (x - 54) / 83 : 8 * (156 - x) / 19);
        poly(P([[a, 0], [m, -half(m)], [b, 0]]), glass[(i * 2) % 5], 1);
        poly(P([[a, 0], [m, half(m)], [b, 0]]), glass[(i * 2 + 3) % 5], 1);
        poly(P([[a, 0], [a, -half(a)], [m, -half(m)]]), glass[(i * 2 + 1) % 5], 1);
        poly(P([[a, 0], [a, half(a)], [m, half(m)]]), glass[(i * 2 + 4) % 5], 1);
      }
      stroke(P([[54, -9], [137, -8], [156, 0], [137, 8], [54, 9], [54, -9]]), 1, 2);
      // 握りと柄頭
      poly(P([[13, -5], [42, -5], [42, 5], [13, 5]]), (x, y) => {
        const [a, b] = loc(x, y);
        return ((a + b * 0.8 + 100) % 6) < 2.4 ? 0.1 : 0.95;
      }, 2);
      const k = at(8, 0);
      ell(k[0], k[1], 9, 9, sph(k[0], k[1], 9, 9, 0, 0.8), 2);
      ell(k[0], k[1], 4.5, 4.5, sph(k[0], k[1], 4.5, 4.5, 0.4, 1), 1);
      px(k[0] - 2, k[1] - 2, 0); px(k[0] - 1, k[1] - 2, 0);
      // 鍔の細工
      for (const s of [-1, 1]) {
        const curl = bez(at(46, s * 8), at(43, s * 22), at(46, s * 31), at(58, s * 31), 16);
        stroke(curl, 1, 8);
        stroke(curl, 0, 4);
        const e = at(58, s * 29);
        ell(e[0], e[1], 4.5, 4.5, sph(e[0], e[1], 4.5, 4.5, 0, 0.7), 2);
        stroke(curl.slice(2, 11), 0.35, 1);
      }
      poly(P([[38, 0], [46, -13], [58, 0], [46, 13]]), (x, y) => (loc(x, y)[1] > 0 ? 0.35 : 0), 2);
      const c = at(47, 0);
      ell(c[0], c[1], 5, 5, 1, 1);
      ell(c[0], c[1], 3, 3, sph(c[0], c[1], 3, 3, 0, 0.7), 0);
    });
    // 下から切っ先へ走る七色の光
    const head = 52 + ((t % 32) / 24) * 118;
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        if (!g[y * S + x]) continue;
        const [a, b] = loc(x, y);
        if (a < 55 || a > 160 || Math.abs(b) > 8) continue;
        const d = head - a - Math.abs(b) * 0.7;
        if (d >= 0 && d < 5) g[y * S + x] = 2;
        else if (d >= 7 && d < 9 && (x + y) % 2 === 0) g[y * S + x] = 2;
      }
    }
    // 切っ先からの光条
    const tip = at(168, 0);
    if (t >= 22 && t < 36) {
      const r = Math.sin((t - 22) / 14 * Math.PI);
      spark(tip[0] - 4, tip[1] + 4, 3 + r * 6);
    }
    for (let i = 0; i < 5; i++) {
      const v = ((t + i * 10) % 48) / 48;
      const q = at(66 + i * 21, (i % 2 ? 1 : -1) * (21 + v * 9));
      if (v < 0.7) {
        const r = v < 0.35 ? 2.4 : 1.4;
        poly([[q[0], q[1] - r * 1.8], [q[0] + r, q[1]], [q[0], q[1] + r * 1.8], [q[0] - r, q[1]]], i % 2 ? 0 : 0.5, 1);
      }
    }
    twinkle(t, 4, 56, 56, 6);
    twinkle(t, 18, 122, 92, 6);
    twinkle(t, 40, 88, 30, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return stained_glass_prism_sword_mono;
},
function(){
const hair_ice_frost_twig_mono = (() => {
  // 枯れ枝から絹糸のように伸びる幻想の氷の花髪　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clip = lw === "in";
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  const hatch = (gap, dx, dy, w = 1, on = 1, off = 0) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? on : off);
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const spine = bez([20, 138], [56, 118], [88, 84], [136, 26], 40);
    // 氷の繊維の束
    const tuft = (i, dx, dy, len, curl, n, spread) => {
      const q = spine[i], sway = Math.sin(p + i * 0.21) * 0.11;
      const base = Math.atan2(dy, dx), strands = [];
      for (let k = 0; k < n; k++) {
        const u = k / (n - 1) - 0.5;
        const sx = q[0] + u * spread * 0.72, sy = q[1] - u * spread * 0.7;
        const l = len * (0.78 + hash(i, k) * 0.34);
        const pts = [[sx, sy]];
        let x = sx, y = sy, a = base + u * 0.55 + sway;
        for (let s = 1; s <= 16; s++) {
          a += curl * Math.pow(s / 16, 2.2) * 0.42 + Math.sin(p * 2 + k + s * 0.3) * 0.006;
          x += Math.cos(a) * l / 16; y += Math.sin(a) * l / 16;
          pts.push([x, y]);
        }
        strands.push(pts);
      }
      // 一本ずつ黒ふち→白芯の順に重ね、絹糸の筋を残す
      strands.forEach((s, k) => {
        stroke(s, 1, k % 2 ? 3 : 4);
        stroke(s, 0, k % 2 ? 1 : 2);
      });
      stroke(strands[n >> 1].slice(1, 9), 0, 3);
    };
    // 上側の束（左上へ）
    tuft(14, -0.75, -0.75, 46, -1.25, 6, 24);
    tuft(24, -0.82, -0.62, 52, -1.15, 7, 28);
    tuft(34, -0.9, -0.35, 44, -1.3, 5, 19);
    // 下側の束（右下へ）
    tuft(11, 0.62, 0.62, 36, 1.3, 5, 19);
    tuft(22, 0.75, 0.55, 50, 1.15, 7, 26);
    tuft(33, 0.85, 0.3, 38, 1.35, 5, 18);
    // 枯れ枝
    put("twig", () => {
      const bark = (x, y) => (hash((x + y) >> 2, (x - y) >> 1) > 0.72 ? 0.35 : 0.92);
      for (let i = 0; i < 40; i++) {
        const a = spine[i], b = spine[i + 1], r = 7 - i * 0.11;
        cap(a[0], a[1], b[0], b[1], r, r - 0.11, 1, 1);
      }
      for (let i = 0; i < 40; i++) {
        const a = spine[i], b = spine[i + 1], r = 7 - i * 0.11;
        cap(a[0], a[1], b[0], b[1], r - 1.4, r - 1.5, bark, 0);
      }
      stroke(spine.slice(1, 38).map(q => [q[0] - 2, q[1] - 2]), hatch(4, 1, 1, 2, 0.7, 0), 1);
      cap(114, 50, 140, 52, 3.5, 2, 0.9, 2);
      cap(62, 112, 54, 94, 3.5, 2, 0.9, 2);
      cap(136, 26, 141, 14, 3, 1.6, 0.9, 2);
      for (const [x, y] of [[20, 138], [140, 52], [54, 94]]) { ell(x, y, 2.4, 2.4, 0.1, 1); px(x, y, 1); }
    });
    // 舞う氷の粒
    for (let i = 0; i < 7; i++) {
      const v = ((t + i * 7) % 48) / 48;
      const x = 18 + hash(i, 1) * 112 + Math.sin(v * TAU + i) * 4, y = 100 + hash(i, 2) * 20 + v * 18;
      if (x < 70 && y > 96) ell(x + 62, y, 1.2, 1.2, 0, 1);
    }
    twinkle(t, 2, 34, 52, 6);
    twinkle(t, 14, 118, 112, 6);
    twinkle(t, 26, 66, 38, 7);
    twinkle(t, 38, 96, 132, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return hair_ice_frost_twig_mono;
},
function(){
const claw_capsule_arm_mono = (() => {
  // 景品を掴んで運ぶ三本爪のUFOアーム　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  const rect = (x, y, w, h, tone, lw = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clip = lw === "in";
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.85);
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => {
    const f = cylX(y0, y1, lo, hi);
    return (x, y) => f(y);
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    // 閉じる → 持ち上げる → 揺れる → 下ろす
    const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
    const grip = t < 10 ? ease(t / 10) : t < 40 ? 1 : 1 - ease((t - 40) / 8);
    const lift = ease((t - 9) / 11) - ease((t - 31) / 10);
    const swing = t > 14 && t < 38 ? Math.sin((t - 14) / 24 * TAU * 1.5) * 4 * lift : 0;
    const cx = Math.round(78 + swing), hy = Math.round(58 - lift * 13), capY = Math.round(108 - lift * 13 * (grip > 0.9 ? 1 : 0));
    // 天井レールとケーブル
    rect(40, 12, 77, 9, cylY(12, 22, 0, 0.85), 2);
    for (const x of [46, 110]) ell(x, 16, 2, 2, 1, 0);
    rect(68, 20, 21, 7, 0.75, 2);
    const cable = bez([78, 27], [78, 34], [cx, hy - 22], [cx, hy - 12], 16);
    wire(cable, 4, 0.2);
    for (let i = 1; i < 16; i += 2) stroke([[cable[i][0] - 2, cable[i][1] + 1], [cable[i][0] + 1, cable[i][1] - 1]], 1, 1);
    const open = (1 - grip) * 17;
    // 爪の形
    const claw = (s, tone) => {
      const a = [cx + s * 13, hy + 6];
      const b = [cx + s * (33 + open), hy + 27 - open * 0.3];
      const c = [cx + s * (29 + open), capY + 8];
      const d = [cx + s * (13 + open * 1.2), capY + 29 - open * 0.4];
      cap(a[0], a[1], b[0], b[1], 5, 4.6, tone, 2);
      const curve = bez(b, [b[0] + s * 5, b[1] + 16], c, d, 14);
      for (let i = 0; i < 14; i++) cap(curve[i][0], curve[i][1], curve[i + 1][0], curve[i + 1][1], 4.6 - i * 0.2, 4.4 - i * 0.2, 1, 2);
      for (let i = 0; i < 14; i++) cap(curve[i][0], curve[i][1], curve[i + 1][0], curve[i + 1][1], 3.4 - i * 0.16, 3.2 - i * 0.16, tone, 0);
      stroke(curve.slice(1, 11).map(q => [q[0] - 1, q[1] - 1]), 0, 1);
      stroke([[a[0], a[1] - 2], [b[0] - s * 1, b[1] - 2]], 0, 1);
      ell(b[0], b[1], 3.6, 3.6, sph(b[0], b[1], 3.6, 3.6, 0, 0.7), 1);
    };
    // 奥の爪
    cap(cx, hy + 8, cx, capY - 22, 4, 4, 0.9, 2);
    // 透明カプセル
    const R = 27;
    ell(cx, capY, R, R, (x, y) => {
      if (y < capY + 2) return Math.hypot(x - cx, y - capY) > R - 4 ? 0.22 : 0;
      return sph(cx, capY, R, R, 0.3, 0.95)(x, y);
    }, 2);
    // 中の景品（小さな星の子）
    const by = capY - 3;
    ell(cx - 10, by - 10, 4.5, 4.5, 0.75, 1); ell(cx + 10, by - 10, 4.5, 4.5, 0.75, 1);
    ell(cx, by - 2, 13, 11, sph(cx, by - 2, 13, 11, 0, 0.55), 2);
    for (const s of [-1, 1]) { ell(cx + s * 5, by - 4, 1.8, 2.4, 1, 0); px(cx + s * 5 - 1, by - 5, 0); }
    ell(cx, by + 2, 3.4, 2.4, 0, 1); px(cx, by + 1, 1); px(cx - 1, by + 1, 1); px(cx + 1, by + 1, 1);
    // 合わせ目とつや
    rect(cx - R, capY + 7, R * 2 + 1, 4, (x, y) => (y === capY + 8 ? 0 : 1), 0);
    stroke(arc(cx, capY, R - 5, R - 5, Math.PI * 1.08, Math.PI * 1.4, 10), 0.6, 4);
    stroke(arc(cx, capY, R - 5, R - 5, Math.PI * 1.09, Math.PI * 1.39, 10), 0, 2);
    stroke(arc(cx, capY, R - 4, R - 4, Math.PI * 0.14, Math.PI * 0.34, 8), 0, 2);
    claw(-1, sph(cx - 30, hy + 30, 26, 60, 0.15, 0.8));
    claw(1, 0.72);
    // 本体
    poly([[cx - 9, hy - 13], [cx + 9, hy - 13], [cx + 17, hy - 2], [cx + 17, hy + 9], [cx - 17, hy + 9], [cx - 17, hy - 2]], cylX(cx - 17, cx + 17, 0, 0.8), 2);
    rect(cx - 19, hy + 2, 39, 5, cylX(cx - 19, cx + 19, 0.4, 1), 1);
    for (let i = -2; i <= 2; i++) px(cx + i * 7, hy + 4, 0);
    ell(cx, hy - 6, 4, 4, t % 12 < 6 ? 0 : 0.8, 1);
    // 掴んだ合図
    if (t >= 9 && t < 17) {
      const r = (t - 9) * 1.5;
      for (const s of [-1, 1]) for (let n = -1; n <= 1; n++) {
        const x = cx + s * (42 + r), y = capY + n * (11 + r * 0.4);
        wire([[x, y], [x + s * 6, y + n * 2]], 1, 0);
      }
    }
    twinkle(t, 20, 128, 44, 6);
    twinkle(t, 34, 28, 58, 6);
    twinkle(t, 2, 122, 130, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return claw_capsule_arm_mono;
}
]);
