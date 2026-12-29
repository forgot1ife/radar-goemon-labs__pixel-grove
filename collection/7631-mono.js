window.pixelBatch("7631-mono",[
function(){
const plinko_peg_board_mono = (() => {
  // 釘の三角盤をチップが落ちる抽選板　1bit 12fps 48コマ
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
    const pegX = (row, k) => 78 + (k - row / 2) * 17, pegY = row => 38 + row * 13;
    put("board", () => {
      // 脚
      cap(30, 137, 26, 141, 2, 2, 0.8, 2); cap(126, 137, 130, 141, 2, 2, 0.8, 2);
      poly([[50, 15], [106, 15], [135, 132], [135, 138], [21, 138], [21, 132]], hatch(4, 1, -1, 1, 0.9, 0.45), 3);
      poly([[55, 19], [101, 19], [129, 130], [129, 135], [27, 135], [27, 130]], (x, y) => ((x % 8 === 0 && y % 8 === 0) ? 0.9 : 0.04 + 0.12 * clamp((x - 60) / 70)), 2);
      stroke([[50, 17], [23, 128]], 0, 2);
      stroke([[23, 137], [133, 137]], 0, 1);
      // 受け口
      const fill = [0.85, (x, y) => ((x + y) % 4 < 2 ? 1 : 0), 0.3, 0.6, 0.3, (x, y) => (y % 3 === 0 ? 1 : 0), 0.85];
      for (let i = 0; i < 6; i++) rect(27 + i * 17, 122, 17, 13, fill[i], 1);
      for (let i = 0; i <= 6; i++) rect(26 + i * 17 + (i === 6 ? -1 : 0), 116, 3, 20, 0, 1);
    });
    // チップの道筋（列0から5まで左右に弾む）
    const way = [[78, 20]];
    const turn = [0, 0, 1, 1, 2, 3];
    for (let row = 0; row < 6; row++) way.push([pegX(row, turn[row]), pegY(row) - 9]);
    way.push([95.5, 117], [95.5, 128]);
    const at = u => {
      if (u >= 40) return [95.5, 128 - Math.abs(Math.sin((u - 40) * 0.8)) * Math.max(0, 6 - (u - 40))];
      const s = u / 40 * (way.length - 2), i = Math.floor(s), f = s - i;
      const a = way[i], b = way[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f * f - Math.sin(f * Math.PI) * 6];
    };
    const u = (t + 14) % 48;
    for (let row = 0; row < 6; row++) {
      for (let k = 0; k <= row; k++) {
        const x = Math.round(pegX(row, k)), y = pegY(row);
        const hit = Math.abs(u - (row + 1) * 40 / 7) < 2.4 && k === turn[row];
        ell(x, y + 2, 3, 2, 0.55, 0);
        ell(x, y, 2.6, 2.6, hit ? 0 : 0.95, 1);
        px(x - 1, y - 1, 0);
        if (hit) for (let n = 0; n < 6; n++) { const a = n / 6 * TAU; wire([[x + Math.cos(a) * 6, y + Math.sin(a) * 6], [x + Math.cos(a) * 9, y + Math.sin(a) * 9]], 1, 0); }
      }
    }
    for (let k = 3; k >= 1; k--) {
      const v = u - k * 1.3;
      if (v > 0 && v < 40) { const q = at(v); ell(q[0], q[1], 4 - k, 4 - k, 0.45, 1); }
    }
    const [x, y] = at(u).map(Math.round);
    ell(x, y, 8, 8, sph(x, y, 8, 8, 0.45, 1), 2);
    stroke(arc(x, y, 5, 5, 0, TAU), 0, 1);
    ell(x, y, 2, 2, 0.8, 0);
    px(x - 4, y - 5, 0); px(x - 5, y - 4, 0);
    if (u > 38) { twinkle(u, 39, 95, 106, 6); }
    twinkle(t, 20, 116, 24, 5);
    twinkle(t, 2, 30, 56, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return plinko_peg_board_mono;
},
function(){
const electric_foot_spa_tub_mono = (() => {
  // 泡と温水が湧く電気フットバス桶　1bit 12fps 48コマ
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
    put("tub", () => {
      // 胴体
      ell(30, 130, 10, 8, 0.8, 2); ell(126, 130, 10, 8, 0.8, 2);
      poly([[14, 82], [142, 82], [137, 112], [128, 130], [106, 139], [78, 141], [50, 139], [28, 130], [19, 112]], cylX(14, 142, 0, 0.75), 2);
      // 水色の帯
      poly([[18, 106], [40, 114], [78, 118], [116, 114], [138, 106], [134, 118], [115, 126], [78, 130], [41, 126], [22, 118]], (x, y) => ((x + y) % 4 === 0 || (x > 108 && (x - y + 200) % 4 === 0) ? 1 : 0.1), 1);
      // 操作つまみ
      ell(78, 130, 17, 6, 0, 1);
      ell(70, 130, 3.4, 3.4, sph(70, 130, 3.4, 3.4, 0.4, 1), 1);
      for (const x of [78, 85]) ell(x, 130, 2, 2, 0.6, 1);
      // ふち
      ell(78, 82, 66, 26, grad(30, 60, 130, 108, 0, 0.4), 2);
      ell(78, 82, 57, 20, 0.75, 2);
    });
    // 水面
    ell(78, 85, 54, 17, (x, y) => {
      const r = Math.hypot((x - 78) / 54, (y - 85) / 17);
      const w = Math.sin(r * 18 - p * 3);
      if (w > 0.86 && r > 0.25) return 0;
      return clamp(0.42 - (y - 70) / 70 + (x - 78) / 300);
    }, 1);
    // 底の突起
    for (const [x, y] of [[48, 86], [62, 93], [78, 96], [94, 93], [108, 86], [62, 80], [94, 80], [78, 83]]) {
      const dx = Math.round(Math.sin(p * 2 + y * 0.3) * 1.1);
      ell(x + dx, y, 5, 3.4, sph(x + dx, y, 5, 3.4, 0.3, 1), 1);
      px(x + dx - 2, y - 1, 0); px(x + dx - 1, y - 2, 0);
    }
    stroke(arc(78, 82, 62, 23, Math.PI * 1.08, Math.PI * 1.5, 24), 0, 2);
    // 泡
    for (let i = 0; i < 26; i++) {
      const u = ((t * (1 + i % 2) + i * 11) % 24) / 24;
      const x = 40 + (i * 29) % 78, base = 78 + (i * 13) % 20;
      const y = base - u * 9, r = 1 + u * (1.2 + i % 3 * 0.9);
      ell(x + Math.sin(u * 5 + i) * 1.5, y, r, r, 0, 1);
      if (r > 2.3) px(x + 1, y + 1, 1);
    }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const x0 = 46 + k * 32;
      const s = [];
      for (let y = 0; y <= 40; y += 3) {
        const phase = (y - t * 1.0 + k * 9 + 96) % 24;
        if (phase < 17) s.push([x0 + Math.sin(y * 0.16 - p * 2 + k * 2) * 6, 58 - y - (k === 1 ? 6 : 0)]);
        else { if (s.length > 1) wire(s.splice(0), 2, 0); s.length = 0; }
      }
      if (s.length > 1) wire(s, 2, 0);
    }
    twinkle(t, 12, 130, 58, 6);
    twinkle(t, 36, 26, 66, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return electric_foot_spa_tub_mono;
},
function(){
const carpenter_flat_pencil_mono = (() => {
  // 転がらない平たい赤い大工鉛筆　1bit 12fps 48コマ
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
    const m = Math.sin(p * 2) * 5;
    const ux = 0.7071, uy = -0.7071;
    // 軸方向 a と横方向 b の座標
    const at = (a, b) => [30 + m * ux + a * ux - b * uy, 124 + m * uy + a * uy + b * ux];
    // 引いた線
    const trace = [];
    const reach = 46 + Math.sin(p * 2) * 5;
    for (let x = 16; x <= reach + 20; x += 3) trace.push([x, 138 + Math.sin(x * 0.11) * 1.6]);
    stroke(trace, 1, 5);
    stroke([[20, 144], [52, 144]], (x, y) => (x % 3 ? 1 : 0), 1);
    const face = (b0, b1, a0, a1, tone, lw) => poly([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], tone, lw);
    // 削った木部と芯
    poly([at(12, -7), at(36, -19), at(36, 19), at(12, 7)], (x, y) => {
      const b = (x - at(0, 0)[0]) * 0.7071 + (y - at(0, 0)[1]) * 0.7071;
      const a = (x - at(0, 0)[0]) * ux + (y - at(0, 0)[1]) * uy;
      if (Math.abs(((b + a * b * 0.012 + 60) % 6) - 3) < 0.6) return 0.6;
      return clamp(0.08 + b / 40);
    }, 2);
    poly([at(0, -3), at(3, -6), at(13, -8), at(13, 8), at(3, 6), at(0, 3)], (x, y) => ((x - y + 500) % 9 < 1 ? 0.2 : 1), 2);
    stroke([at(3, -4), at(12, -5)], 0, 1);
    // 赤い軸（面ごとの濃さで立体に）
    face(-19, -8, 36, 132, 0.28, 2);
    face(-8, 9, 36, 132, 0.55, 1);
    face(9, 19, 36, 132, 0.88, 1);
    stroke([at(40, -9), at(130, -9)], 0, 2);
    stroke([at(40, -16), at(96, -16)], 0, 1);
    stroke([at(38, 9), at(131, 9)], 1, 1);
    // 削り際の波形
    for (const [b0, b1, tone] of [[-19, -8, 0.28], [-8, 9, 0.55], [9, 19, 0.88]]) {
      const bm = (b0 + b1) / 2;
      poly([at(36, b0), at(36, b1), at(43, bm)], 0.08, 1);
      stroke([at(36, b0), at(43, bm), at(36, b1)], 1, 1);
    }
    // 尻の白帯と端面
    face(-19, 19, 118, 124, 0, 2);
    stroke([at(121, -18), at(121, 18)], 1, 1);
    face(-19, 19, 132, 137, 0.9, 2);
    stroke([at(134, -17), at(134, -3)], 0, 1);
    // 刻印風の札
    face(-4, 5, 64, 98, 0, 1);
    for (let a = 68; a < 96; a += 5) stroke([at(a, -2), at(a + 2, 3)], 1, 2);
    // 勢いの線
    for (let k = 0; k < 3; k++) {
      const d = ((t + k * 8) % 24) / 24;
      const a = 96 - d * 40;
      if (d < 0.7) wire([at(a, -28 - k * 5), at(a + 18, -28 - k * 5)], 1, 0);
    }
    for (let k = 0; k < 4; k++) {
      const d = ((t + k * 6) % 24) / 24;
      ell(reach + 22 + d * 26, 134 - Math.sin(d * Math.PI) * (8 + k * 3), 1.6 - d, 1.6 - d, 0.8, 1);
    }
    twinkle(t, 10, 128, 112, 6);
    twinkle(t, 34, 36, 40, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return carpenter_flat_pencil_mono;
},
function(){
const plant_terrarium_table_mono = (() => {
  // ガラス天板の下に苔が育つ温室ロー卓　1bit 12fps 48コマ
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
    put("case", () => {
      // 脚
      for (const [x, y0, y1] of [[34, 70, 124], [122, 70, 124]]) rect(x - 4, y0, 8, y1 - y0, hatch(3, 1, 0, 1, 1, 0.55), 2);
      // 箱の内側
      poly([[30, 52], [126, 52], [140, 82], [140, 110], [16, 110], [16, 82]], 0.04, 2);
      poly([[31, 55], [125, 55], [125, 88], [31, 88]], grad(78, 55, 78, 88, 0.2, 0.04), 1);
      for (let x = 44; x < 120; x += 34) stroke([[x, 57], [x, 70]], 0.3, 1);
    });
    // 苔の丸み
    put("moss", () => {
      const mound = [[36, 98, 16, 10], [62, 94, 17, 9], [96, 96, 20, 11], [122, 99, 15, 9], [50, 104, 20, 8], [80, 105, 23, 8], [112, 106, 22, 7]];
      for (const [x, y, rx, ry] of mound) {
        ell(x, y, rx, ry, (X, Y) => {
          const s = sph(x, y, rx, ry, 0.1, 0.95)(X, Y);
          const h = hash(X >> 1, Y >> 1);
          return h > 0.8 ? 1 : h < 0.14 ? 0 : s;
        }, 1);
      }
      for (const [x, y] of [[44, 108], [72, 101], [100, 108], [130, 107]]) { ell(x, y, 5, 3, sph(x, y, 5, 3, 0, 0.6), 1); }
      // きのこ
      for (const [x, y] of [[70, 92], [77, 97]]) { rect(x - 1, y, 3, 8, 0, 1); ell(x, y, 5, 3, 0.2, 1); px(x - 2, y - 1, 1); px(x + 2, y, 1); }
    });
    // 天板越しに見える奥の苔
    for (const [x, y, rx, ry] of [[46, 80, 14, 6], [64, 78, 11, 5], [90, 79, 14, 6], [109, 81, 12, 5]]) {
      ell(x, y, rx, ry, (X, Y) => (hash(X >> 1, Y >> 1) > 0.72 ? 1 : sph(x, y, rx, ry, 0.15, 0.85)(X, Y)), 1);
    }
    // シダ
    const frond = (x, y, a, len, ph) => {
      const bend = Math.sin(p + ph) * 0.12;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10, ang = a + bend * u + (a < -Math.PI / 2 ? -1 : 1) * u * u * 0.9;
        const prev = pts.length ? pts[pts.length - 1] : [x, y];
        pts.push(i ? [prev[0] + Math.cos(ang) * len / 10, prev[1] + Math.sin(ang) * len / 10] : [x, y]);
      }
      for (let i = 2; i < 10; i++) {
        const q = pts[i], n = pts[i + 1], dir = Math.atan2(n[1] - q[1], n[0] - q[0]), l = 9 * (1 - i / 13);
        for (const k of [-1, 1]) {
          const b = dir + k * 0.95, e = [q[0] + Math.cos(b) * l, q[1] + Math.sin(b) * l];
          stroke([q, e], 1, 1);
          stroke([q, [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2]], 1, 2);
        }
      }
      stroke(pts, 1, 2);
    };
    frond(48, 98, -1.85, 46, 0); frond(48, 99, -0.95, 40, 1.4); frond(40, 102, -2.55, 26, 2.6);
    frond(104, 98, -1.3, 46, 3); frond(104, 100, -2.2, 38, 4.2); frond(114, 102, -0.55, 28, 5);
    frond(76, 80, -1.75, 25, 2); frond(78, 80, -1.15, 20, 4); frond(56, 80, -2.0, 18, 1);
    put("glass", () => {
      // 木枠
      poly([[16, 107], [140, 107], [140, 119], [16, 119]], cylY(107, 122, 0.25, 0.9), 2);
      for (const x of [16, 134]) rect(x, 82, 7, 26, cylX(x, x + 7, 0.2, 0.9), 1);
      stroke(bez([22, 113], [50, 109], [90, 118], [134, 112]), 1, 1);
      for (const x of [20, 136]) rect(x - 6, 119, 12, 22, cylX(x - 6, x + 6, 0.2, 0.95), 2);
      for (const x of [20, 136]) rect(x - 6, 137, 12, 5, 0.9, 2);
      // ガラス天板の厚みと縁
      poly([[12, 80], [144, 80], [144, 86], [12, 86]], (x, y) => (y === 83 ? 0 : (x + y) % 3 === 0 ? 1 : 0.1), 2);
      stroke([[28, 46], [128, 46], [144, 80], [12, 80], [28, 46]], 1, 4);
      stroke([[28, 46], [128, 46], [144, 80], [12, 80], [28, 46]], 0, 2);
      for (const [x, y] of [[29, 50], [127, 50], [138, 76], [18, 76]]) ell(x, y, 3, 2, 0.7, 1);
    });
    // ガラスのきらめき
    const gx = -30 + ((t % 48) / 48) * 220;
    for (const [off, w] of [[0, 3], [9, 1]]) {
      for (let y = 49; y < 79; y++) {
        const x = gx + off + (78 - y) * 0.9;
        const half = 100 + (y - 46) * 16 / 34;
        for (let k = 0; k < w; k++) {
          const X = x + k;
          if (X > 134 - half + 26 && X < half + 24 && (y + k) % 4 !== 0) px(X, y, 0);
        }
      }
    }
    stroke([[34, 62], [46, 50]], 0, 2); stroke([[36, 70], [54, 52]], 0, 1);
    twinkle(t, 8, 126, 50, 6);
    twinkle(t, 30, 30, 76, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return plant_terrarium_table_mono;
},
function(){
const logic_analyzer_probes_mono = (() => {
  // 虹色のクリップ線が並ぶ信号解析ユニット　1bit 12fps 48コマ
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
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const styles = [
      s => wire(s, 3, 0), s => wire(s, 3, 1), (s) => wire(s, 3, (x, y) => ((x + y) % 2 ? 1 : 0)),
      s => wire(s, 3, (x, y) => ((y % 6) < 3 ? 1 : 0)), s => wire(s, 3, 0.3), s => wire(s, 3, (x, y) => ((x + y) % 7 < 3 ? 1 : 0)),
      s => wire(s, 3, 0.75), s => wire(s, 3, 0)
    ];
    const ends = [[28, 66], [38, 46], [54, 32], [70, 25], [88, 25], [104, 32], [119, 46], [128, 66]];
    for (let i = 0; i < 8; i++) {
      const sw = Math.sin(p + i * 0.8) * 2.5;
      const ex = ends[i][0] + sw, ey = ends[i][1] + Math.cos(p + i * 0.8) * 1.2;
      const ox = 50 + i * 8;
      const s = bez([ox, 106], [ox, 78], [ex + (78 - ex) * 0.2, ey + 46], [ex, ey + 14], 26);
      styles[i](s);
      // フッククリップ
      let dx = (ex - 78) * 0.0065, dy = -1;
      const L = Math.hypot(dx, dy); dx /= L; dy /= L;
      const q = (a, b) => [ex + dx * a - dy * b, ey + 14 * 1 + dy * a + dx * b];
      poly([q(-3, -3), q(12, -4.5), q(15, -2), q(15, 2), q(12, 4.5), q(-3, 3)], i % 2 ? 0.15 : 0.85, 2);
      stroke([q(2, -3), q(2, 3)], i % 2 ? 1 : 0, 2);
      stroke([q(6, -3), q(6, 3)], i % 2 ? 1 : 0, 1);
      const hook = [q(15, 0), q(20, 0), q(23, 2), q(22, 5), q(19, 5)];
      stroke(hook, 1, 2);
    }
    // 本体
    poly([[42, 98], [114, 98], [122, 106], [34, 106]], hatch(3, 1, 1, 1, 0.8, 0.15), 2);
    rect(34, 106, 89, 36, (x, y) => (y < 108 || x < 36 ? 0.4 : (x > 112 ? 1 : 0.94)), 2);
    for (let i = 0; i < 8; i++) { rect(47 + i * 8, 99, 6, 5, 1, 1); px(49 + i * 8, 100, 0); }
    stroke([[38, 110], [112, 110]], 0, 1);
    // 液晶の波形
    rect(41, 115, 50, 21, 1, 0);
    stroke([[40, 114], [92, 114], [92, 137], [40, 137], [40, 114]], 0, 1);
    for (let row = 0; row < 3; row++) {
      let prev = null;
      const s = [];
      for (let x = 43; x <= 89; x++) {
        const k = Math.floor((x + t * (1 + row % 2) * (row === 2 ? 0.5 : 1)) / (row === 2 ? 4 : 6));
        const hi = hash(((k % 8) + 8) % 8, row + 2) > 0.5;
        const y = 120 + row * 6 - (hi ? 3 : 0);
        if (prev !== null && prev !== y) s.push([x, prev]);
        s.push([x, y]); prev = y;
      }
      stroke(s, 0, 1);
    }
    // 点滅ランプ
    for (let i = 0; i < 3; i++) {
      const y = 118 + i * 8, on = Math.floor((t + i * 2) / (i + 2)) % 2 === 0;
      ell(102, y, 3, 3, on ? 0 : 0.6, 1);
      stroke(arc(102, y, 4.6, 4.6, 0, TAU), 0, 1);
      if (on) for (let n = 0; n < 4; n++) { const a = n * TAU / 4; px(102 + Math.cos(a) * 6.6, y + Math.sin(a) * 6.6, 0); px(102 + Math.cos(a) * 7.6, y + Math.sin(a) * 7.6, 0); }
    }
    for (let y = 116; y < 136; y += 4) stroke([[112, y], [119, y]], 0.1, 1);
    twinkle(t, 6, 136, 30, 6);
    twinkle(t, 30, 22, 34, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return logic_analyzer_probes_mono;
},
function(){
const marangoni_soap_boat_mono = (() => {
  // 石鹸一滴で水面を走る表面張力小舟　1bit 12fps 48コマ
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
    put("basin", () => {
      // 水盤
      poly([[11, 72], [145, 72], [137, 104], [118, 124], [78, 133], [38, 124], [19, 104]], cylX(11, 145, 0.05, 0.9), 3);
      stroke(bez([18, 96], [40, 126], [116, 126], [138, 96]), 1, 2);
      stroke(bez([20, 99], [42, 129], [114, 129], [136, 99]), 0, 1);
      cap(56, 135, 100, 135, 5, 5, cylY(130, 140, 0.2, 0.9), 2);
      ell(78, 72, 67, 40, grad(30, 40, 130, 105, 0, 0.5), 2);
      ell(78, 72, 60, 34, 0.9, 2);
      ell(78, 74, 58, 31, grad(78, 43, 78, 105, 0.42, 0.1), 1);
    });
    stroke(arc(78, 72, 63.5, 37, Math.PI * 1.05, Math.PI * 1.5, 24), 0, 2);
    // 小舟は水盤を一周する
    const pos = a => [78 + Math.cos(a) * 33, 73 + Math.sin(a) * 15];
    // 後ろに広がる石鹸膜（点の模様を変えて虹色を表す）
    const film = [
      (x, y) => ((x + y) % 2 ? 1 : 0), 0, (x, y) => (y % 3 === 0 ? 1 : 0), 0.15, (x, y) => ((x - y + 300) % 4 === 0 ? 1 : 0), 0.6, 0
    ];
    for (let k = 13; k >= 1; k--) {
      const q = pos(p - k * 0.3);
      const r = 3 + k * 1.05 + Math.sin(p * 3 + k) * 0.8;
      ell(q[0], q[1], r, r * 0.52, film[(k + Math.floor(t / 4)) % film.length], 0);
      if (k % 2) stroke(arc(q[0], q[1], r, r * 0.52, 0, TAU, 28), k % 4 === 1 ? 1 : 0, 1);
    }
    // 小さな波
    for (const [x, y, ph] of [[40, 64, 0], [112, 66, 2], [70, 96, 4], [98, 56, 1], [52, 90, 3]]) {
      const w = 6 + Math.sin(p + ph) * 3;
      wire(bez([x - w, y], [x - w / 3, y - 3], [x + w / 3, y + 2], [x + w, y], 8), 1, 0);
    }
    // 紙の小舟
    const [bx, by] = pos(p).map(Math.round);
    let hx = -Math.sin(p) * 33, hy = Math.cos(p) * 15;
    const L = Math.hypot(hx, hy); hx /= L; hy /= L;
    const q = (a, b, z = 0) => [bx + hx * a - hy * b, by + (hy * a + hx * b) * 0.7 - z];
    const hull = [q(24, 0), q(8, 13), q(-17, 12), q(-20, 5), q(-9, 0), q(-20, -5), q(-17, -12), q(8, -13)];
    poly(hull.map(v => [v[0] + 2, v[1] + 5]), 1, 1);
    poly(hull, 0.18, 2);
    poly([q(19, 0), q(6, 8), q(-12, 8), q(-5, 0), q(-12, -8), q(6, -8)], 0.55, 1);
    poly([q(9, 0, 2), q(-4, 6, 2), q(-4, 0, 20), q(-4, -6, 2)], (x, y) => (x < bx ? 0 : 0.3), 2);
    stroke([q(9, 0, 2), q(-4, 0, 20)], 0, 1);
    stroke([q(23, 0), q(8, -12), q(-15, -11)], 0, 1);
    // 切り欠きから落ちる石鹸
    const s = q(-13, 0);
    ell(s[0], s[1], 2.6, 2.2, 0, 1);
    twinkle(t, 5, 22, 36, 6);
    twinkle(t, 21, 132, 42, 7);
    twinkle(t, 36, 84, 118, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return marangoni_soap_boat_mono;
},
function(){
const walrus_ivory_tusks_mono = (() => {
  // 白く長いセイウチの二本牙　1bit 12fps 48コマ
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
    const tw = (i) => Math.sin(p * 4 + i * 1.7) * 1.3;
    // 顔の上部
    put("head", () => {
      ell(78, 49, 55, 35, sph(78, 49, 55, 35, 0.3, 0.92), 3);
      for (const x of [43, 113]) {
        ell(x, 34, 8, 6, 0.95, 1);
        ell(x, 34, 4.5, 3.5, 1, 0); px(x - 2, 32, 0); px(x - 1, 32, 0); px(x - 2, 33, 0);
        stroke(bez([x - 12, 28], [x - 6, 22], [x + 6, 22], [x + 12, 28]), 1, 2);
      }
      for (let i = 0; i < 4; i++) stroke(bez([60 - i * 3, 18 + i * 5], [72, 14 + i * 5], [84, 14 + i * 5], [96 + i * 3, 18 + i * 5]), hatch(3, 1, 0, 2, 1, 0), 1);
    });
    // 牙
    const tusk = (k) => {
      const a = [78 + k * 18, 72], b = [78 + k * 34, 98], c = [78 + k * 32, 121], d = [78 + k * 14, 138];
      const spine = bez(a, b, c, d, 24);
      const left = [], right = [];
      for (let i = 0; i < spine.length; i++) {
        const q = spine[i], n = spine[Math.min(i + 1, spine.length - 1)], m = spine[Math.max(i - 1, 0)];
        let dx = n[0] - m[0], dy = n[1] - m[1];
        const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
        const w = 10.5 * Math.pow(1 - i / 25.5, 0.62);
        left.push([q[0] - dy * w, q[1] + dx * w]); right.push([q[0] + dy * w, q[1] - dx * w]);
      }
      const centre = y => {
        let best = spine[0];
        for (const q of spine) if (Math.abs(q[1] - y) < Math.abs(best[1] - y)) best = q;
        return best[0];
      };
      const cs = [];
      for (let y = 0; y < S; y++) cs.push(centre(y));
      const gy = 70 + ((t + (k > 0 ? 6 : 0)) % 48) * 2.6;
      poly(left.concat(right.reverse()), (x, y) => {
        const u = (x - cs[y]) / (10.5 * Math.max(0.3, 1 - (y - 72) / 90));
        if (Math.abs(y - gy + (x - cs[y]) * 0.8) < 2.5) return 0;
        let d2 = clamp((u + 0.1) * 0.55);
        if (y < 86) d2 += (86 - y) / 22;
        return d2;
      }, 3);
      stroke(spine.slice(3, 20).map(q => [q[0] - 4, q[1]]), 0, 2);
      stroke(spine.slice(7, 18).map(q => [q[0] + 3, q[1]]), hatch(5, 0, 1, 2, 0.9, 0), 1);
    };
    tusk(-1); tusk(1);
    // ひげの生えた口元
    for (const k of [-1, 1]) {
      const cx = 78 + k * 24, cy = 64;
      ell(cx, cy, 27, 19, sph(cx, cy, 27, 19, 0.05, 0.7), 3);
      for (let r = 0; r < 3; r++) {
        for (let i = 0; i < 6 - r; i++) {
          const x = cx - 17 + i * 7 + r * 3.5, y = cy - 8 + r * 7;
          ell(x, y, 1.3, 1.3, 1, 0); px(x - 1, y - 2, 0);
        }
      }
      // 剛毛
      for (let i = 0; i < 13; i++) {
        const u = i / 12;
        const a = k > 0 ? -0.35 + u * 2.3 : Math.PI + 0.35 - u * 2.3;
        const x0 = cx + Math.cos(a) * 19, y0 = cy + Math.sin(a) * 12;
        const len = 14 + (i % 3) * 4 - Math.max(0, u - 0.6) * 10;
        const w = tw(i + k * 5);
        const s = bez([x0, y0], [x0 + Math.cos(a) * len * 0.5, y0 + Math.sin(a) * len * 0.4], [x0 + Math.cos(a) * len * 0.8, y0 + Math.sin(a) * len * 0.5 + 3], [x0 + Math.cos(a) * len + w * 0.5, y0 + Math.sin(a) * len * 0.6 + 9 + w], 10);
        wire(s, 1, 0);
      }
    }
    // 鼻
    poly([[66, 44], [72, 39], [84, 39], [90, 44], [87, 52], [78, 57], [69, 52]], sph(78, 46, 14, 11, 0.3, 1), 2);
    ell(72, 47, 2, 3.2, 1, 0, 0.6); ell(84, 47, 2, 3.2, 1, 0, -0.6);
    stroke([[72, 42], [77, 41]], 0, 1);
    stroke([[78, 57], [78, 74]], 1, 2);
    twinkle(t, 6, 45, 108, 7);
    twinkle(t, 24, 111, 122, 6);
    twinkle(t, 38, 62, 130, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return walrus_ivory_tusks_mono;
},
function(){
const medicine_dropper_amber_mono = (() => {
  // 目盛りスポイト付きの茶色遮光薬瓶　1bit 12fps 48コマ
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
    put("bottle", () => {
      // 瓶
      const body = [[42, 62], [62, 62], [62, 70], [78, 80], [84, 90], [84, 135], [79, 142], [25, 142], [20, 135], [20, 90], [26, 80], [42, 70]];
      poly(body, (x, y) => {
        const u = (x - 52) / 32;
        let d = 0.62 + 0.38 * clamp(Math.abs(u + 0.25));
        if (u > -0.78 && u < -0.6 && y > 86) d = 0.05;
        if (u > -0.54 && u < -0.47 && y > 86) d = 0.3;
        if (u > 0.82) d = 0.45;
        return d;
      }, 3);
      stroke(bez([25, 88], [30, 78], [40, 76], [44, 70]), 0, 2);
      stroke([[24, 136], [80, 136]], 0.4, 1);
      // 首のねじ山
      rect(40, 52, 25, 11, cylX(40, 65, 0.2, 0.9), 2);
      for (let y = 55; y < 62; y += 3) stroke([[41, y], [63, y - 1]], 1, 1);
      ell(52, 52, 12, 3, 0.9, 2);
      stroke(arc(52, 52, 12, 3, 0, Math.PI), 0, 1);
      // ラベル
      rect(27, 96, 51, 32, cylX(27, 78, 0, 0.45), 2);
      rect(33, 106, 15, 5, 1, 0); rect(38, 101, 5, 15, 1, 0);
      for (let i = 0; i < 4; i++) stroke([[54, 103 + i * 5], [72 - (i % 2) * 6, 103 + i * 5]], 1, i ? 1 : 2);
      stroke([[31, 121], [74, 121]], 1, 1);
      // スポイト
      cap(115, 22, 115, 30, 11, 10, sph(115, 24, 13, 15, 0.45, 1), 2);
      ell(110, 19, 2.6, 4.5, 0, 0, 0.5);
      stroke([[116, 37], [120, 33]], 0, 1);
      rect(101, 38, 29, 14, cylX(101, 130, 0.2, 0.95), 2);
      for (let x = 105; x < 128; x += 4) stroke([[x, 41], [x, 49]], 1, 1);
      poly([[108, 53], [122, 53], [122, 84], [118, 96], [117, 101], [113, 101], [112, 96], [108, 84]], cylX(108, 122, 0, 0.45), 2);
      for (let y = 60, i = 0; y <= 84; y += 4, i++) stroke([[115 + (i % 3 ? 3 : 0), y], [121, y]], 1, 1);
      stroke([[111, 56], [111, 84]], 0, 2);
      // 受け皿
      ell(115, 138, 24, 6, sph(112, 136, 24, 8, 0.1, 0.8), 2);
      ell(115, 137, 17, 3.5, 0.55, 1);
    });
    const u = t % 48;
    // 管の中の薬液
    const level = 76 + Math.min(1, u / 30) * 8 - (u > 36 ? (u - 36) * 0.66 : 0);
    for (let y = Math.round(level); y < 96; y++) stroke([[111 + (y > 88 ? 2 : 0), y], [113, y]], 0.5, 1);
    stroke([[110, level], [114, level]], 1, 1);
    // 膨らんで落ちる一滴
    const drop = (x, y, r) => {
      if (r < 1) return;
      poly([[x - r * 0.75, y - r * 0.4], [x, y - r * 2], [x + r * 0.75, y - r * 0.4]], 0.15, 2);
      ell(x, y, r, r, sph(x, y, r, r, 0, 0.6), 2);
      ell(x, y - r * 0.3, r * 0.6, r * 0.6, sph(x, y, r, r, 0, 0.5), "in");
      px(x - r * 0.4, y - r * 0.3, 0); px(x - r * 0.4 + 1, y - r * 0.3, 0);
    };
    if (u < 26) drop(115, 103 + Math.min(u, 24) * 0.17, 1 + Math.min(u, 24) * 0.23);
    else if (u < 35) { const v = u - 26; drop(115, 108 + v * v * 0.38, 6.2); }
    else {
      const v = u - 35;
      for (let k = 0; k < 2; k++) {
        const r = 6 + v * 1.6 - k * 7;
        if (r > 3 && v < 11) wire(arc(115, 136, r, r * 0.3, 0, TAU, 28), 1, 0);
      }
      if (v < 9) for (const k of [-1, 1]) ell(115 + k * (6 + v * 2), 130 - Math.sin(v / 9 * Math.PI) * 14, 2, 2, 0, 1);
      drop(115, 102, Math.max(0, v - 8) * 0.3);
    }
    const gy = 84 + (t % 24) * 2;
    if (t < 24) for (let k = 0; k < 4; k++) stroke([[22 + k, gy + k * 2], [25 + k, gy - 4 + k * 2]], 0, 1);
    twinkle(t, 8, 76, 82, 6);
    twinkle(t, 28, 136, 62, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return medicine_dropper_amber_mono;
},
function(){
const tram_ticket_punch_box_mono = (() => {
  // 路面電車の停留所に立つ黄色い切符刻印機　1bit 12fps 48コマ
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
    const u = t % 48;
    const click = u >= 20 && u < 24 ? 2 : 0;
    put("stand", () => {
      // 歩道の台座
      poly([[34, 134], [122, 134], [134, 143], [22, 143]], hatch(9, 1, 1, 1, 0.9, 0.15), 2);
      ell(78, 137, 20, 5, sph(72, 134, 24, 9, 0.2, 1), 2);
      rect(71, 98, 15, 38, cylX(71, 85, 0.35, 1), 2);
      stroke([[74, 101], [74, 132]], 0, 2);
      rect(67, 98, 23, 7, cylX(67, 90, 0.2, 0.9), 2);
      // 箱
      poly([[46, 26], [56, 16], [100, 16], [110, 26], [112, 92], [104, 100], [52, 100], [44, 92]], cylX(44, 112, 0, 0.55), 3);
      // 上の電車マーク
      poly([[52, 24], [58, 20], [98, 20], [104, 24], [104, 46], [52, 46]], 0.92, 2);
      rect(65, 27, 27, 13, 0, 1);
      for (const x of [68, 76, 84]) rect(x, 29, 6, 5, 1, 0);
      stroke([[70, 26], [78, 22], [86, 26]], 0, 1);
      for (const x of [70, 86]) ell(x, 41, 2.4, 2.4, 0, 1);
      stroke([[58, 44], [99, 44]], 0, 1);
      // 投入口の枠
      poly([[54, 52], [102, 52], [105, 56], [105, 76], [102, 80], [54, 80], [51, 76], [51, 56]], 0.3, 2);
      for (const [x, y] of [[50, 30], [106, 30], [50, 90], [106, 90]]) { ell(x, y, 2.4, 2.4, 0, 1); stroke([[x - 1, y + 1], [x + 1, y - 1]], 1, 1); }
      for (let i = 0; i < 4; i++) stroke([[62, 86 + i * 3], [94, 86 + i * 3]], 1, i === 3 ? 1 : 2);
      stroke([[47, 94], [53, 99], [103, 99]], 0.6, 1);
    });
    // 緑に光る口
    const glow = Math.floor(t / 6) % 2;
    rect(57, 58, 43, 16, 1, 1);
    rect(60, 61, 37, 10, (x, y) => ((x + y * 2 + (glow ? 2 : 0)) % 4 === 0 ? 0 : (y === 61 || y === 70 ? 0.6 : 1)), 0);
    stroke([[58, 59], [98, 59]], 0, 1);
    // 切符
    const out = u < 20 ? 4 + u * 0.5 : u < 34 ? 14 : 14 - (u - 34) * 0.72;
    const tx = 78 + click, y0 = 66 + click, h = Math.round(out);
    const paper = [[tx - 12, y0], [tx + 12, y0], [tx + 13, y0 + h + 12]];
    for (let i = 1; i <= 6; i++) paper.push([tx + 13 - i * 26 / 6, y0 + h + 12 - (i % 2) * 3]);
    poly(paper, (x, y) => (y < y0 + 3 ? 0.5 : x > tx + 7 ? 0.15 : 0), 2);
    stroke([[tx - 8, y0 + h + 1], [tx + 4, y0 + h + 1]], 1, 2);
    stroke([[tx - 8, y0 + h + 5], [tx + 8, y0 + h + 5]], hatch(3, 1, 0, 2, 1, 0), 2);
    if (u >= 24) ell(tx + 8, y0 + h, 2.4, 2.4, 1, 0);
    rect(56, 56, 45, 10, 1, 1);
    stroke([[60, 59], [96, 59]], (x) => ((x + t) % 6 < 3 ? 0 : 1), 2);
    // 刻印の衝撃
    if (u >= 20 && u < 30) {
      const r = (u - 20) * 1.4;
      for (const k of [-1, 1]) {
        for (let n = -1; n <= 1; n++) {
          const x = 78 + k * (40 + r), y = 66 + n * (10 + r * 0.7);
          wire([[x, y], [x + k * 7, y + n * 3]], 1, 0);
        }
      }
    }
    twinkle(t, 10, 122, 24, 6);
    twinkle(t, 34, 32, 108, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return tram_ticket_punch_box_mono;
},
function(){
const waterfall_plunge_ledge_mono = (() => {
  // 滝の裏側に歩いて入れる秘密の岩棚通路　1bit 12fps 48コマ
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
    put("cliff", () => {
      const rock = [[15, 126], [16, 70], [21, 46], [30, 40], [36, 26], [52, 22], [64, 16], [96, 18], [110, 24], [126, 26], [131, 45], [140, 57], [138, 96], [141, 128], [128, 136], [28, 136]];
      poly(rock, (x, y) => {
        const c = hash(x >> 3, (y + (x >> 2)) >> 3);
        return 0.62 + c * 0.34 - (x < 50 && y < 70 ? 0.18 : 0);
      }, 3);
      // 岩の割れ目と稜線
      const cracks = [[[14, 74], [30, 68], [34, 52], [46, 44]], [[12, 100], [26, 96], [30, 84]], [[144, 70], [128, 74], [122, 58]], [[142, 104], [130, 108], [132, 122]], [[36, 26], [44, 34], [56, 32]], [[104, 20], [108, 34], [124, 40]], [[16, 118], [28, 114]]];
      for (const c of cracks) { stroke(c, 1, 3); stroke(c.map(q => [q[0], q[1] + 3]), 0.25, 1); }
      // 苔
      for (const [x, y, rx] of [[30, 42, 12], [50, 23, 14], [112, 26, 16], [130, 52, 8], [22, 68, 6], [86, 17, 14]]) {
        for (let k = -rx; k <= rx; k += 4) ell(x + k, y + 2 + Math.abs(k) * 0.2 + hash(x + k, y) * 3, 3.6, 3 + hash(k, x) * 2, hash(k, y) > 0.5 ? 0.12 : 0.4, 1);
      }
      // 奥の空洞
      poly([[32, 116], [34, 76], [44, 60], [62, 52], [96, 52], [114, 62], [124, 80], [126, 116]], grad(78, 52, 78, 116, 1, 0.78), 2);
      // 隠れ岩棚の道
      poly([[22, 108], [42, 100], [116, 100], [136, 108], [130, 115], [28, 115]], grad(20, 100, 136, 115, 0, 0.35), 2);
      poly([[28, 115], [130, 115], [126, 123], [34, 123]], 0.6, 2);
      for (let x = 34; x < 128; x += 14) stroke([[x, 115], [x - 3, 122]], 1, 1);
      for (let x = 30; x < 130; x += 17) stroke([[x, 108], [x + 7, 104]], 1, 1);
      // 奥の壁の石積み
      for (let y = 62, r = 0; y < 100; y += 12, r++) {
        for (let x = 38 + (r % 2) * 8; x < 58; x += 16) stroke(arc(x + 4, y + 6, 8, 6, Math.PI * 1.05, Math.PI * 1.95, 8), 0.4, 1);
      }
    });
    // 滝の水幕（縞の隙間から奥が透ける）
    const x0 = 59, x1 = 113;
    for (let x = x0; x <= x1; x++) {
      const col = x - x0;
      const wav = Math.round(Math.sin(p * 2 + col * 0.21));
      const solid = hash(col >> 1, 7);
      for (let y = 20; y < 128; y++) {
        const spread = Math.max(0, y - 60) * 0.06;
        const X = Math.round(x + (x - 86) * spread / 27) + (y > 36 ? wav : 0);
        const v = (y - t * 4 + (col >> 1) * 29 + 960) % 48;
        let c = null;
        if (y < 30) c = v % 12 < 8 ? 0 : 0.15;
        else if (solid > 0.62) c = v < 34 ? 0 : v < 40 ? 0.35 : null;
        else if (solid > 0.3) c = v < 20 ? 0 : v < 23 ? 1 : null;
        else c = v < 9 ? 0.1 : null;
        if (col < 3 || col > x1 - x0 - 3) c = v < 36 ? 0 : 1;
        if (c !== null) px(X, y, c);
      }
    }
    // 落ち口
    const lip = [];
    for (let x = 57; x <= 115; x += 4) lip.push([x, 22 + Math.sin(p * 2 + x * 0.3) * 1.5]);
    poly(lip.concat([[115, 30], [57, 30]]), (x, y) => (y > 27 && x % 4 < 2 ? 0.6 : 0), 1);
    stroke(lip, 1, 2);
    // 滝つぼ
    ell(86, 132, 49, 9, (x, y) => (Math.sin(Math.hypot((x - 86) / 52, (y - 134) / 9) * 16 - p * 3) > 0.5 ? 0 : 0.55), 2);
    for (let i = 0; i < 11; i++) {
      const x = 53 + i * 6.6, r = 6 + Math.sin(p * 2 + i * 1.9) * 2;
      ell(x, 126 + (i % 2) * 4, r, r * 0.8, sph(x, 126 + (i % 2) * 4, r, r, 0, 0.35), 1);
    }
    for (let i = 0; i < 12; i++) {
      const v = ((t + i * 4) % 24) / 24, k = i % 2 ? 1 : -1;
      const x = 86 + k * (14 + (i * 7) % 30) + k * v * 8, y = 126 - Math.sin(v * Math.PI) * (10 + i % 4 * 3);
      ell(x, y, 1.4, 1.4, 0, 1);
    }
    twinkle(t, 9, 128, 34, 5);
    twinkle(t, 31, 26, 88, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return waterfall_plunge_ledge_mono;
}
]);
